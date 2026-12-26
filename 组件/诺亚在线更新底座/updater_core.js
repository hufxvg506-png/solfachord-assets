;(function (root) {
  'use strict';

  var CORE_VERSION = '1.3.0';
  var DEFAULT_DB_NAME = 'NoahOTA_DB';
  var DEFAULT_DB_VERSION = 2;
  var DEFAULT_MAX_BACKUPS = 3;
  var MODE_STORAGE_KEY = 'nj_card_updater_v1';
  var VALID_MODES = ['prompt', 'auto', 'lock'];
  var DEFAULT_OTA_SOURCES = [
    'https://hufxvg506-png.github.io/solfachord-assets/ota',
    'https://raw.githubusercontent.com/hufxvg506-png/solfachord-assets/main/ota',
    'https://cdn.jsdelivr.net/gh/hufxvg506-png/solfachord-assets@main/ota'
  ];

  var EVENTS = Object.freeze({
    CHECK: 'ota:check',
    DOWNLOAD: 'ota:download',
    VERIFY: 'ota:verify',
    SWITCH: 'ota:switch',
    ROLLBACK: 'ota:rollback',
    SAFE_MODE: 'ota:safe_mode',
    BADGE: 'ota:badge',
    STATUS: 'ota:status',
    ERROR: 'ota:error'
  });

  function resolveHost() {
    var candidates = [];
    try { if (typeof window !== 'undefined' && window.top) candidates.push(window.top); } catch (_) {}
    try { if (typeof window !== 'undefined' && window.parent) candidates.push(window.parent); } catch (_) {}
    try { if (typeof window !== 'undefined') candidates.push(window); } catch (_) {}
    if (typeof globalThis !== 'undefined') candidates.push(globalThis);
    if (root) candidates.push(root);
    for (var i = 0; i < candidates.length; i++) {
      try {
        if (candidates[i] && typeof candidates[i] === 'object' && candidates[i].Object) {
          return candidates[i];
        }
      } catch (_) {}
    }
    return root || {};
  }

  function cloneShallow(obj) {
    var out = {};
    if (!obj || typeof obj !== 'object') return out;
    var keys = Object.keys(obj);
    for (var i = 0; i < keys.length; i++) out[keys[i]] = obj[keys[i]];
    return out;
  }

  function makeAssetKey(cardId, assetId, slot) {
    return slot ? (cardId + '::' + assetId + '::' + slot) : (cardId + '::' + assetId);
  }

  function makeManifestKey(cardId, channel) {
    return cardId + '::' + (channel || 'stable');
  }

  function parseSemver(v) {
    var str = String(v || '0.0.0').replace(/^v/i, '');
    var parts = str.split('-')[0].split('.');
    return [
      parseInt(parts[0], 10) || 0,
      parseInt(parts[1], 10) || 0,
      parseInt(parts[2], 10) || 0
    ];
  }

  function compareVersions(a, b) {
    var pa = parseSemver(a);
    var pb = parseSemver(b);
    for (var i = 0; i < 3; i++) {
      if (pa[i] > pb[i]) return 1;
      if (pa[i] < pb[i]) return -1;
    }
    return 0;
  }

  function toUtf8Bytes(input) {
    if (input instanceof Uint8Array) return input;
    if (input instanceof ArrayBuffer) return new Uint8Array(input);
    var str = String(input == null ? '' : input);
    if (typeof TextEncoder !== 'undefined') {
      return new TextEncoder().encode(str);
    }
    var bytes = [];
    for (var i = 0; i < str.length; i++) {
      var code = str.charCodeAt(i);
      if (code < 0x80) {
        bytes.push(code);
      } else if (code < 0x800) {
        bytes.push(0xc0 | (code >> 6), 0x80 | (code & 0x3f));
      } else if (code < 0xd800 || code >= 0xe000) {
        bytes.push(0xe0 | (code >> 12), 0x80 | ((code >> 6) & 0x3f), 0x80 | (code & 0x3f));
      } else {
        i++;
        code = 0x10000 + (((code & 0x3ff) << 10) | (str.charCodeAt(i) & 0x3ff));
        bytes.push(
          0xf0 | (code >> 18),
          0x80 | ((code >> 12) & 0x3f),
          0x80 | ((code >> 6) & 0x3f),
          0x80 | (code & 0x3f)
        );
      }
    }
    return new Uint8Array(bytes);
  }

  function bytesToHex(bytes) {
    var hex = '';
    for (var i = 0; i < bytes.length; i++) {
      var h = bytes[i].toString(16);
      hex += h.length === 1 ? '0' + h : h;
    }
    return hex;
  }

  // Pure-JS SHA-256 fallback for non-HTTPS LAN origins or runtimes without crypto.subtle
  var SHA256_K = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
  ];

  function sha256PureJs(bytes) {
    var len = bytes.length;
    var bitLenHi = Math.floor(len / 0x20000000);
    var bitLenLo = (len << 3) >>> 0;
    var padLen = ((len + 9 + 63) & ~63);
    var padded = new Uint8Array(padLen);
    padded.set(bytes);
    padded[len] = 0x80;
    var dv = new DataView(padded.buffer);
    dv.setUint32(padLen - 8, bitLenHi, false);
    dv.setUint32(padLen - 4, bitLenLo, false);

    var h0 = 0x6a09e667, h1 = 0xbb67ae85, h2 = 0x3c6ef372, h3 = 0xa54ff53a;
    var h4 = 0x510e527f, h5 = 0x9b05688c, h6 = 0x1f83d9ab, h7 = 0x5be0cd19;
    var w = new Int32Array(64);

    for (var offset = 0; offset < padLen; offset += 64) {
      var i;
      for (i = 0; i < 16; i++) w[i] = dv.getInt32(offset + i * 4, false);
      for (i = 16; i < 64; i++) {
        var s0 = ((w[i - 15] >>> 7) | (w[i - 15] << 25)) ^ ((w[i - 15] >>> 18) | (w[i - 15] << 14)) ^ (w[i - 15] >>> 3);
        var s1 = ((w[i - 2] >>> 17) | (w[i - 2] << 15)) ^ ((w[i - 2] >>> 19) | (w[i - 2] << 13)) ^ (w[i - 2] >>> 10);
        w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0;
      }
      var a = h0, b = h1, c = h2, d = h3, e = h4, f = h5, g = h6, h = h7;
      for (i = 0; i < 64; i++) {
        var S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7));
        var ch = (e & f) ^ ((~e) & g);
        var t1 = (h + S1 + ch + SHA256_K[i] + w[i]) | 0;
        var S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
        var maj = (a & b) ^ (a & c) ^ (b & c);
        var t2 = (S0 + maj) | 0;
        h = g; g = f; f = e; e = (d + t1) | 0;
        d = c; c = b; b = a; a = (t1 + t2) | 0;
      }
      h0 = (h0 + a) | 0; h1 = (h1 + b) | 0; h2 = (h2 + c) | 0; h3 = (h3 + d) | 0;
      h4 = (h4 + e) | 0; h5 = (h5 + f) | 0; h6 = (h6 + g) | 0; h7 = (h7 + h) | 0;
    }

    var out = new Uint8Array(32);
    var outDv = new DataView(out.buffer);
    outDv.setUint32(0, h0 >>> 0, false);
    outDv.setUint32(4, h1 >>> 0, false);
    outDv.setUint32(8, h2 >>> 0, false);
    outDv.setUint32(12, h3 >>> 0, false);
    outDv.setUint32(16, h4 >>> 0, false);
    outDv.setUint32(20, h5 >>> 0, false);
    outDv.setUint32(24, h6 >>> 0, false);
    outDv.setUint32(28, h7 >>> 0, false);
    return bytesToHex(out);
  }

  function createMemoryStorage() {
    var stores = {
      slots: Object.create(null),
      meta: Object.create(null),
      manifests: Object.create(null),
      backups: Object.create(null)
    };
    return {
      kind: 'memory',
      get: function (store, key) {
        var rec = stores[store] && stores[store][key];
        return Promise.resolve(rec ? JSON.parse(JSON.stringify(rec)) : null);
      },
      put: function (store, value) {
        if (!stores[store]) stores[store] = Object.create(null);
        stores[store][value.id] = JSON.parse(JSON.stringify(value));
        return Promise.resolve(value);
      },
      del: function (store, key) {
        if (stores[store]) delete stores[store][key];
        return Promise.resolve();
      },
      getAll: function (store) {
        var bucket = stores[store] || {};
        var keys = Object.keys(bucket);
        var list = [];
        for (var i = 0; i < keys.length; i++) list.push(JSON.parse(JSON.stringify(bucket[keys[i]])));
        return Promise.resolve(list);
      },
      clear: function (store) {
        if (store) {
          stores[store] = Object.create(null);
        } else {
          stores.slots = Object.create(null);
          stores.meta = Object.create(null);
          stores.manifests = Object.create(null);
          stores.backups = Object.create(null);
        }
        return Promise.resolve();
      }
    };
  }

  function createIdbStorage(host, dbName, dbVersion) {
    var dbPromise = null;
    function getDb() {
      if (dbPromise) return dbPromise;
      dbPromise = new Promise(function (resolve, reject) {
        var idb = null;
        try { idb = host.indexedDB || (typeof indexedDB !== 'undefined' ? indexedDB : null); } catch (_) {}
        if (!idb) return reject(new Error('IDB_UNAVAILABLE'));
        try {
          var req = idb.open(dbName || DEFAULT_DB_NAME, dbVersion || DEFAULT_DB_VERSION);
          req.onupgradeneeded = function (e) {
            var db = e.target.result;
            if (!db.objectStoreNames.contains('slots')) db.createObjectStore('slots', { keyPath: 'id' });
            if (!db.objectStoreNames.contains('meta')) db.createObjectStore('meta', { keyPath: 'id' });
            if (!db.objectStoreNames.contains('manifests')) db.createObjectStore('manifests', { keyPath: 'id' });
            if (!db.objectStoreNames.contains('backups')) db.createObjectStore('backups', { keyPath: 'id' });
          };
          req.onsuccess = function () { resolve(req.result); };
          req.onerror = function () { dbPromise = null; reject(req.error || new Error('IDB_OPEN_FAILED')); };
        } catch (err) {
          dbPromise = null;
          reject(err);
        }
      });
      return dbPromise;
    }

    function runTx(store, mode, fn) {
      return getDb().then(function (db) {
        return new Promise(function (resolve, reject) {
          try {
            var tx = db.transaction(store, mode);
            var req = fn(tx.objectStore(store));
            req.onsuccess = function () { resolve(req.result); };
            req.onerror = function () { reject(req.error || new Error('IDB_TX_FAILED')); };
          } catch (err) { reject(err); }
        });
      });
    }

    return {
      kind: 'indexeddb',
      get: function (store, key) {
        return runTx(store, 'readonly', function (s) { return s.get(key); }).then(function (r) { return r || null; });
      },
      put: function (store, value) {
        return runTx(store, 'readwrite', function (s) { return s.put(value); }).then(function () { return value; });
      },
      del: function (store, key) {
        return runTx(store, 'readwrite', function (s) { return s.delete(key); });
      },
      getAll: function (store) {
        return runTx(store, 'readonly', function (s) { return s.getAll(); }).then(function (r) { return r || []; });
      },
      clear: function (store) {
        if (store) return runTx(store, 'readwrite', function (s) { return s.clear(); });
        return Promise.all([
          runTx('slots', 'readwrite', function (s) { return s.clear(); }),
          runTx('meta', 'readwrite', function (s) { return s.clear(); }),
          runTx('manifests', 'readwrite', function (s) { return s.clear(); }),
          runTx('backups', 'readwrite', function (s) { return s.clear(); }).catch(function () {})
        ]);
      }
    };
  }

  function isBinaryArtifactAsset(assetId, itemOrOpts) {
    var aid = String(assetId || (itemOrOpts && itemOrOpts.assetId) || '').trim();
    if (aid === 'card_artifact') return true;
    var item = (itemOrOpts && typeof itemOrOpts === 'object') ? itemOrOpts : {};
    var type = String(item.type || '').trim().toLowerCase();
    if (type === 'artifact') return true;
    var rawPath = String(item.path || item.url || item.file || '').trim();
    var pathNoQuery = rawPath.split(/[?#]/)[0];
    if (/\.png$/i.test(pathNoQuery)) return true;
    return false;
  }

  function encodeRelPath(relPath) {
    var raw = String(relPath || '').trim();
    if (!raw || /^https?:\/\//i.test(raw)) return raw;
    var qIdx = raw.indexOf('?');
    var hIdx = raw.indexOf('#');
    var cutIdx = -1;
    if (qIdx >= 0 && hIdx >= 0) cutIdx = Math.min(qIdx, hIdx);
    else if (qIdx >= 0) cutIdx = qIdx;
    else if (hIdx >= 0) cutIdx = hIdx;
    var pathPart = cutIdx >= 0 ? raw.slice(0, cutIdx) : raw;
    var suffix = cutIdx >= 0 ? raw.slice(cutIdx) : '';
    var encoded = pathPart.split('/').map(function (seg) {
      if (!seg) return seg;
      if (/%[0-9A-Fa-f]{2}/.test(seg)) return seg;
      return encodeURIComponent(seg);
    }).join('/');
    return encoded + suffix;
  }

  function joinUrl(base, rel) {
    if (!rel) return String(base || '');
    if (/^https?:\/\//i.test(rel)) return rel;
    var b = String(base || '').replace(/\/+$/, '');
    var r = String(rel || '').replace(/^\/+/, '');
    return b ? (b + '/' + r) : r;
  }

  function parseHttpUrl(raw) {
    var str = String(raw || '').trim();
    var m = str.match(/^(https?:\/\/[^\/?#]+)([^?#]*)(\?[^#]*)?(#.*)?$/i);
    if (!m) return null;
    return {
      origin: m[1],
      pathname: m[2] || '/',
      search: m[3] || '',
      hash: m[4] || ''
    };
  }

  function rewriteUrlWithMirror(rawUrl, mirrorBase) {
    var raw = String(rawUrl || '').trim();
    var mirror = String(mirrorBase || '').trim();
    if (!raw) return mirror;
    if (!/^https?:\/\//i.test(raw)) {
      return joinUrl(mirror, raw);
    }
    var parsedMirror = parseHttpUrl(mirror);
    if (!parsedMirror) return raw;
    var parsedRaw = parseHttpUrl(raw);
    if (!parsedRaw) return raw;

    var mirrorPath = parsedMirror.pathname.replace(/\/+$/, '');
    var rawPath = parsedRaw.pathname || '/';
    if (rawPath.charAt(0) !== '/') rawPath = '/' + rawPath;

    var combinedPath;
    if (!mirrorPath || mirrorPath === '/') {
      combinedPath = rawPath;
    } else if (rawPath === mirrorPath || rawPath.indexOf(mirrorPath + '/') === 0) {
      combinedPath = rawPath;
    } else {
      combinedPath = mirrorPath + rawPath;
    }
    return parsedMirror.origin + combinedPath + parsedRaw.search + parsedRaw.hash;
  }

  function createUpdaterCore(initOpts) {
    var opts = initOpts || {};
    var host = opts.host || resolveHost();

    var config = {
      dbName: opts.dbName || DEFAULT_DB_NAME,
      dbVersion: opts.dbVersion || DEFAULT_DB_VERSION,
      cardId: opts.cardId || '',
      channel: opts.channel || opts.default_channel || 'stable',
      sources: opts.sources === undefined
        ? DEFAULT_OTA_SOURCES.slice()
        : (Array.isArray(opts.sources) ? opts.sources.slice() : []),
      maxRaceSources: opts.maxRaceSources || 4,
      requestTimeoutMs: opts.requestTimeoutMs || 8000,
      raceTimeoutMs: opts.raceTimeoutMs || 12000,
      crashThreshold: opts.crashThreshold || 3,
      requireSha256: opts.requireSha256 !== false,
      requireAuth: opts.requireAuth !== false,
      allowDowngrade: opts.allowDowngrade === true,
      allowAutoUpdateOptIn: opts.allowAutoUpdateOptIn === true,
      maxBackups: Math.max(1, Number(opts.maxBackups) || DEFAULT_MAX_BACKUPS),
      fetch: opts.fetch || null,
      cryptoAdapter: opts.cryptoAdapter || null,
      hashFn: opts.hashFn || null,
      importer: opts.importer || null,
      adapter: opts.adapter || null,
      auth: opts.auth || null,
      builtinHashes: (opts.builtinHashes && typeof opts.builtinHashes === 'object' && !Array.isArray(opts.builtinHashes))
        ? cloneShallow(opts.builtinHashes)
        : {}
    };

    var rawMode = 'prompt';
    var currentMode = 'prompt';
    var attachedMigrator = opts.migrator || null;
    var lastManifestMetaByCard = Object.create(null);

    // In-flight request controllers & timers for chat-switch abort / destroy
    var activeControllers = [];
    var activeTimers = [];
    var hostEventCleanups = [];
    var isDestroyed = false;

    function registerController(entry) {
      if (!entry) return entry;
      if (activeControllers.indexOf(entry) < 0) {
        activeControllers.push(entry);
      }
      return entry;
    }

    function unregisterController(entry) {
      if (!entry) return;
      var idx = activeControllers.indexOf(entry);
      if (idx >= 0) activeControllers.splice(idx, 1);
    }

    function registerTimer(timerId) {
      if (timerId === null || timerId === undefined) return timerId;
      if (activeTimers.indexOf(timerId) < 0) {
        activeTimers.push(timerId);
      }
      return timerId;
    }

    function unregisterTimer(timerId) {
      if (timerId === null || timerId === undefined) return;
      var idx = activeTimers.indexOf(timerId);
      if (idx >= 0) activeTimers.splice(idx, 1);
    }

    function clearTrackedTimer(timerId) {
      if (timerId === null || timerId === undefined) return;
      unregisterTimer(timerId);
      try { clearTimeout(timerId); } catch (_) {}
    }

    function safeAbortController(ctrl, reason) {
      if (!ctrl) return;
      try {
        if (typeof ctrl.abort === 'function') {
          try {
            ctrl.abort(reason);
          } catch (_) {
            ctrl.abort();
          }
        }
      } catch (_) {}
    }

    function isAbortError(err) {
      if (!err) return false;
      if (err.aborted === true) return true;
      if (err.name === 'AbortError' || err.code === 'ABORT_ERR') return true;
      var msg = err.message ? String(err.message) : String(err);
      return /abort/i.test(msg);
    }

    function extractManifestMeta(manifest) {
      var m = (manifest && typeof manifest === 'object') ? manifest : null;
      if (!m) {
        return {
          changelog: null,
          plainNotes: null,
          defaults: null,
          sysWbManifest: null,
          sysRxManifest: null
        };
      }
      return {
        changelog: m.changelog !== undefined ? m.changelog : null,
        plainNotes: m.plainNotes !== undefined ? m.plainNotes : (m.plain_notes !== undefined ? m.plain_notes : null),
        defaults: m.defaults !== undefined ? m.defaults : null,
        sysWbManifest: m.sysWbManifest !== undefined ? m.sysWbManifest : (m.sys_wb_manifest !== undefined ? m.sys_wb_manifest : null),
        sysRxManifest: m.sysRxManifest !== undefined ? m.sysRxManifest : (m.sys_rx_manifest !== undefined ? m.sys_rx_manifest : null)
      };
    }

    function normalizeMode(raw) {
      var m = String(raw || '').trim().toLowerCase();
      if (m === 'notify') m = 'prompt';
      if (m === 'off') m = 'lock';
      return VALID_MODES.indexOf(m) >= 0 ? m : '';
    }

    function isAutoUpdateAllowed(extraOpts) {
      if (extraOpts && typeof extraOpts.allowAutoUpdateOptIn === 'boolean') {
        return extraOpts.allowAutoUpdateOptIn === true;
      }
      return config.allowAutoUpdateOptIn === true;
    }

    function resolveEffectiveMode(modeCandidate, extraOpts) {
      var norm = normalizeMode(modeCandidate) || 'prompt';
      if (norm === 'auto' && !isAutoUpdateAllowed(extraOpts)) {
        return 'prompt';
      }
      return norm;
    }

    function readModeFromStorage() {
      var ls = getLocalStorage();
      if (!ls) return '';
      try {
        var raw = ls.getItem(MODE_STORAGE_KEY);
        if (!raw) return '';
        var trimmed = String(raw).trim();
        if (trimmed.charAt(0) === '{') {
          var parsed = JSON.parse(trimmed);
          return normalizeMode(parsed && parsed.mode);
        }
        return normalizeMode(trimmed);
      } catch (_) {
        return '';
      }
    }

    function writeModeToStorage(effectiveMode, requestedMode, manualConfirmRequired) {
      var ls = getLocalStorage();
      if (!ls) return false;
      try {
        var obj = {};
        var existing = ls.getItem(MODE_STORAGE_KEY);
        if (existing && String(existing).trim().charAt(0) === '{') {
          try {
            var parsed = JSON.parse(existing);
            if (parsed && typeof parsed === 'object') obj = parsed;
          } catch (_) {}
        }
        obj.mode = effectiveMode;
        obj.requestedMode = requestedMode || effectiveMode;
        obj.manualConfirmRequired = Boolean(manualConfirmRequired);
        obj.allowAutoUpdateOptIn = Boolean(config.allowAutoUpdateOptIn);
        obj.updatedAt = Date.now();
        ls.setItem(MODE_STORAGE_KEY, JSON.stringify(obj));
        return true;
      } catch (_) {
        return false;
      }
    }

    function getModeState(extraOpts) {
      var stored = readModeFromStorage();
      if (stored) rawMode = stored;
      var effective = resolveEffectiveMode(rawMode, extraOpts);
      currentMode = effective;
      var manualConfirmRequired = effective !== 'auto';
      getMode.manualConfirmRequired = manualConfirmRequired;
      setMode.manualConfirmRequired = manualConfirmRequired;
      return {
        mode: effective,
        rawMode: rawMode,
        manualConfirmRequired: manualConfirmRequired,
        allowAutoUpdateOptIn: isAutoUpdateAllowed(extraOpts)
      };
    }

    function getMode(detailOpts) {
      var st = getModeState(detailOpts && typeof detailOpts === 'object' ? detailOpts : null);
      if (detailOpts === true || (detailOpts && detailOpts.detailed === true)) {
        return st;
      }
      return st.mode;
    }

    function setMode(mode, modeOpts) {
      var mOpts = (modeOpts && typeof modeOpts === 'object') ? modeOpts : null;
      if (mOpts && typeof mOpts.allowAutoUpdateOptIn === 'boolean') {
        config.allowAutoUpdateOptIn = mOpts.allowAutoUpdateOptIn;
      }
      var normalized = normalizeMode(mode);
      if (!normalized) return getMode(modeOpts);
      rawMode = normalized;
      var effective = resolveEffectiveMode(normalized, mOpts);
      currentMode = effective;
      var manualConfirmRequired = effective !== 'auto';
      getMode.manualConfirmRequired = manualConfirmRequired;
      setMode.manualConfirmRequired = manualConfirmRequired;
      writeModeToStorage(effective, normalized, manualConfirmRequired);
      emit(EVENTS.STATUS, {
        stage: 'mode_changed',
        mode: effective,
        rawMode: normalized,
        manualConfirmRequired: manualConfirmRequired,
        allowAutoUpdateOptIn: isAutoUpdateAllowed(mOpts),
        autoUpdateBlocked: normalized === 'auto' && effective !== 'auto'
      });
      if (modeOpts === true || (mOpts && mOpts.detailed === true)) {
        return {
          mode: effective,
          rawMode: normalized,
          manualConfirmRequired: manualConfirmRequired,
          allowAutoUpdateOptIn: isAutoUpdateAllowed(mOpts)
        };
      }
      return effective;
    }

    if (opts.mode) {
      var initNorm = normalizeMode(opts.mode);
      if (initNorm) rawMode = initNorm;
    } else {
      var persistedMode = readModeFromStorage();
      if (persistedMode) rawMode = persistedMode;
    }
    currentMode = resolveEffectiveMode(rawMode);
    getMode.manualConfirmRequired = currentMode !== 'auto';
    setMode.manualConfirmRequired = currentMode !== 'auto';

    var storage = opts.storage || null;
    var fallbackStorage = null;

    function getStorage() {
      if (storage) return storage;
      var hasIdb = false;
      try { hasIdb = Boolean(host.indexedDB || (typeof indexedDB !== 'undefined' && indexedDB)); } catch (_) {}
      if (hasIdb) {
        storage = createIdbStorage(host, config.dbName, config.dbVersion);
      } else {
        if (!fallbackStorage) fallbackStorage = createMemoryStorage();
        storage = fallbackStorage;
      }
      return storage;
    }

    // Event Bus
    var listeners = Object.create(null);
    var dispatchingDepth = 0;
    var badgeState = {
      hasUpdate: false,
      count: 0,
      safeMode: false,
      status: 'idle',
      latestVersion: '',
      cardId: '',
      updatedAt: Date.now()
    };

    function notifyListeners(event, data) {
      var targets = (listeners[event] || []).slice();
      var busAll = event !== 'noah-ota:event' ? (listeners['noah-ota:event'] || []).slice() : [];
      var wild = (listeners['*'] || []).slice();
      for (var i = 0; i < targets.length; i++) {
        try { targets[i](data); } catch (_) {}
      }
      for (var k = 0; k < busAll.length; k++) {
        try { busAll[k](data); } catch (_) {}
      }
      for (var j = 0; j < wild.length; j++) {
        try { wild[j](data); } catch (_) {}
      }
    }

    function on(event, fn) {
      if (typeof fn !== 'function') return function () {};
      if (!listeners[event]) listeners[event] = [];
      if (listeners[event].indexOf(fn) < 0) listeners[event].push(fn);
      return function () { off(event, fn); };
    }

    function off(event, fn) {
      var list = listeners[event];
      if (!list) return;
      if (!fn) { delete listeners[event]; return; }
      var idx = list.indexOf(fn);
      if (idx >= 0) list.splice(idx, 1);
    }

    function once(event, fn) {
      if (typeof fn !== 'function') return function () {};
      var wrap = function (payload) {
        off(event, wrap);
        return fn(payload);
      };
      return on(event, wrap);
    }

    function emit(event, payload) {
      var data = cloneShallow(payload);
      data.event = event;
      if (!data.ts) data.ts = Date.now();
      notifyListeners(event, data);
      try {
        if (host && typeof host.dispatchEvent === 'function' && typeof host.CustomEvent === 'function') {
          dispatchingDepth++;
          try {
            host.dispatchEvent(new host.CustomEvent('noah-ota:event', { detail: data }));
            if (event && event !== 'noah-ota:event') {
              host.dispatchEvent(new host.CustomEvent(event, { detail: data }));
            }
          } finally {
            dispatchingDepth--;
          }
        }
      } catch (_) {}
      return data;
    }

    // Bridge external DOM CustomEvents (noah-ota:event and all 9 ota:* events) into internal bus
    (function bindHostCustomEvents() {
      if (!host || typeof host.addEventListener !== 'function') return;
      var bridgeNames = [
        'noah-ota:event',
        EVENTS.CHECK, EVENTS.DOWNLOAD, EVENTS.VERIFY, EVENTS.SWITCH,
        EVENTS.ROLLBACK, EVENTS.SAFE_MODE, EVENTS.BADGE, EVENTS.STATUS, EVENTS.ERROR
      ];
      for (var i = 0; i < bridgeNames.length; i++) {
        (function (evName) {
          try {
            var handler = function (e) {
              if (dispatchingDepth > 0) return;
              var detail = (e && e.detail && typeof e.detail === 'object') ? cloneShallow(e.detail) : {};
              var logicalEvent = evName === 'noah-ota:event' ? (detail.event || EVENTS.STATUS) : evName;
              detail.event = logicalEvent;
              if (!detail.ts) detail.ts = Date.now();
              notifyListeners(logicalEvent, detail);
            };
            host.addEventListener(evName, handler);
            if (typeof host.removeEventListener === 'function') {
              hostEventCleanups.push(function () {
                try { host.removeEventListener(evName, handler); } catch (_) {}
              });
            }
          } catch (_) {}
        })(bridgeNames[i]);
      }
    })();

    function abortInFlight(reason) {
      var why = String(reason || 'ABORTED');
      var timersCopy = activeTimers.slice();
      activeTimers.length = 0;
      for (var t = 0; t < timersCopy.length; t++) {
        try { clearTimeout(timersCopy[t]); } catch (_) {}
      }

      var ctrlsCopy = activeControllers.slice();
      activeControllers.length = 0;
      var abortedCount = ctrlsCopy.length;
      for (var i = 0; i < ctrlsCopy.length; i++) {
        var item = ctrlsCopy[i];
        if (!item) continue;
        if (typeof item.onAbort === 'function') {
          try { item.onAbort(why); } catch (_) {}
        }
        if (item.controller) {
          safeAbortController(item.controller, why);
        } else if (typeof item.abort === 'function') {
          safeAbortController(item, why);
        }
      }

      if (badgeState.status === 'checking' || badgeState.status === 'downloading') {
        updateBadge({ status: 'idle', cardId: config.cardId || badgeState.cardId || '' });
      }

      emit(EVENTS.STATUS, {
        stage: 'aborted',
        reason: why,
        abortedCount: abortedCount,
        cardId: config.cardId || badgeState.cardId || ''
      });

      return {
        ok: true,
        aborted: true,
        reason: why,
        abortedCount: abortedCount
      };
    }

    function bindChatChangedEvents() {
      var onChatChanged = function () {
        if (isDestroyed) return;
        abortInFlight('CHAT_CHANGED');
      };

      // 1) SillyTavern.getContext().eventSource
      try {
        var st = (host && host.SillyTavern) || (typeof SillyTavern !== 'undefined' ? SillyTavern : null);
        var ctx = (st && typeof st.getContext === 'function') ? st.getContext() : null;
        var evSrc = ctx && ctx.eventSource;
        if (evSrc && typeof evSrc.on === 'function') {
          var stNames = [];
          if (ctx.event_types && typeof ctx.event_types.CHAT_CHANGED === 'string' && ctx.event_types.CHAT_CHANGED) {
            stNames.push(ctx.event_types.CHAT_CHANGED);
          }
          if (stNames.indexOf('CHAT_CHANGED') < 0) stNames.push('CHAT_CHANGED');
          if (stNames.indexOf('chat_changed') < 0) stNames.push('chat_changed');
          for (var i = 0; i < stNames.length; i++) {
            (function (evName) {
              try {
                evSrc.on(evName, onChatChanged);
                hostEventCleanups.push(function () {
                  try {
                    if (typeof evSrc.removeListener === 'function') {
                      evSrc.removeListener(evName, onChatChanged);
                    } else if (typeof evSrc.off === 'function') {
                      evSrc.off(evName, onChatChanged);
                    }
                  } catch (_) {}
                });
              } catch (_) {}
            })(stNames[i]);
          }
        }
      } catch (_) {}

      // 2) TavernHelper / global eventOn
      try {
        var evOnFn = null;
        var evOffFn = null;
        if (host && typeof host.eventOn === 'function') {
          evOnFn = host.eventOn;
          evOffFn = typeof host.eventRemoveListener === 'function' ? host.eventRemoveListener : null;
        } else if (host && host.TavernHelper && typeof host.TavernHelper.eventOn === 'function') {
          evOnFn = host.TavernHelper.eventOn;
          evOffFn = typeof host.TavernHelper.eventRemoveListener === 'function' ? host.TavernHelper.eventRemoveListener : null;
        } else if (typeof eventOn === 'function') {
          evOnFn = eventOn;
          evOffFn = typeof eventRemoveListener === 'function' ? eventRemoveListener : null;
        }
        if (evOnFn) {
          var thNames = [];
          try {
            var te = (host && host.tavern_events) || (typeof tavern_events !== 'undefined' ? tavern_events : null);
            if (te && typeof te.CHAT_CHANGED === 'string' && te.CHAT_CHANGED) {
              thNames.push(te.CHAT_CHANGED);
            }
          } catch (_) {}
          if (thNames.indexOf('CHAT_CHANGED') < 0) thNames.push('CHAT_CHANGED');
          if (thNames.indexOf('chat_changed') < 0) thNames.push('chat_changed');
          for (var j = 0; j < thNames.length; j++) {
            (function (evName) {
              try {
                var handle = evOnFn(evName, onChatChanged);
                hostEventCleanups.push(function () {
                  try {
                    if (handle && typeof handle.stop === 'function') {
                      handle.stop();
                    } else if (typeof handle === 'function') {
                      handle();
                    } else if (evOffFn) {
                      evOffFn(evName, onChatChanged);
                    }
                  } catch (_) {}
                });
              } catch (_) {}
            })(thNames[j]);
          }
        }
      } catch (_) {}

      // 3) host.addEventListener fallback
      try {
        if (host && typeof host.addEventListener === 'function') {
          var domNames = ['CHAT_CHANGED', 'chat_changed'];
          for (var k = 0; k < domNames.length; k++) {
            (function (evName) {
              try {
                host.addEventListener(evName, onChatChanged);
                if (typeof host.removeEventListener === 'function') {
                  hostEventCleanups.push(function () {
                    try { host.removeEventListener(evName, onChatChanged); } catch (_) {}
                  });
                }
              } catch (_) {}
            })(domNames[k]);
          }
        }
      } catch (_) {}
    }

    bindChatChangedEvents();

    function destroy() {
      var alreadyDestroyed = isDestroyed;
      isDestroyed = true;
      var cleanups = hostEventCleanups.slice();
      hostEventCleanups.length = 0;
      for (var i = 0; i < cleanups.length; i++) {
        try { cleanups[i](); } catch (_) {}
      }
      if (!alreadyDestroyed || activeControllers.length > 0 || activeTimers.length > 0) {
        abortInFlight('DESTROYED');
      }
      listeners = Object.create(null);
      return { ok: true, destroyed: true };
    }

    function updateBadge(patch) {
      badgeState = cloneShallow(badgeState);
      if (patch && typeof patch === 'object') {
        var keys = Object.keys(patch);
        for (var i = 0; i < keys.length; i++) badgeState[keys[i]] = patch[keys[i]];
      }
      badgeState.updatedAt = Date.now();
      emit(EVENTS.BADGE, badgeState);
      return cloneShallow(badgeState);
    }

    // SHA-256
    function sha256(input) {
      if (typeof config.hashFn === 'function') {
        return Promise.resolve(config.hashFn(input)).then(function (h) { return String(h).toLowerCase().trim(); });
      }
      if (config.cryptoAdapter && typeof config.cryptoAdapter.sha256 === 'function') {
        return Promise.resolve(config.cryptoAdapter.sha256(input)).then(function (h) { return String(h).toLowerCase().trim(); });
      }
      var bytes = toUtf8Bytes(input);
      var subtle = null;
      try {
        var c = (config.cryptoAdapter && config.cryptoAdapter.subtle) ? config.cryptoAdapter
          : (host.crypto || (typeof crypto !== 'undefined' ? crypto : null));
        subtle = c && c.subtle ? c.subtle : null;
      } catch (_) {}
      if (subtle && typeof subtle.digest === 'function') {
        return subtle.digest('SHA-256', bytes).then(function (buf) {
          return bytesToHex(new Uint8Array(buf));
        }, function () {
          return sha256PureJs(bytes);
        });
      }
      return Promise.resolve(sha256PureJs(bytes));
    }

    function verifySha256(input, expectedHex) {
      var expected = String(expectedHex || '').toLowerCase().trim();
      if (!expected) {
        return Promise.resolve({ ok: false, expected: '', actual: '', reason: 'MISSING_EXPECTED_SHA256' });
      }
      return sha256(input).then(function (actual) {
        if (actual === expected) {
          return {
            ok: true,
            expected: expected,
            actual: actual,
            normalized: false,
            reason: ''
          };
        }
        if (typeof input === 'string') {
          var normalized = input.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
          if (normalized !== input) {
            return sha256(normalized).then(function (normActual) {
              if (normActual === expected) {
                return {
                  ok: true,
                  expected: expected,
                  actual: normActual,
                  rawActual: actual,
                  normalized: true,
                  reason: ''
                };
              }
              return {
                ok: false,
                expected: expected,
                actual: actual,
                normalizedActual: normActual,
                normalized: false,
                reason: 'SHA256_MISMATCH'
              };
            });
          }
        }
        return {
          ok: false,
          expected: expected,
          actual: actual,
          normalized: false,
          reason: 'SHA256_MISMATCH'
        };
      });
    }

    // Safe Mode
    function checkUrlSafe() {
      var wins = [];
      try { if (typeof window !== 'undefined') wins.push(window); } catch (_) {}
      if (host && wins.indexOf(host) < 0) wins.push(host);
      for (var i = 0; i < wins.length; i++) {
        try {
          var s = wins[i].location && wins[i].location.search;
          if (s && /(?:^|[?&])(?:noah_ota_safe|ota_safe|safe_mode)=(?:1|true|yes)(?:&|$)/i.test(s)) return true;
        } catch (_) {}
      }
      return false;
    }

    function getLocalStorage() {
      try { if (host && host.localStorage) return host.localStorage; } catch (_) {}
      try { if (typeof localStorage !== 'undefined') return localStorage; } catch (_) {}
      return null;
    }

    function resolveScopeArgs(cardIdOrOpts, assetId) {
      if (cardIdOrOpts && typeof cardIdOrOpts === 'object') {
        return {
          cardId: cardIdOrOpts.cardId || '',
          assetId: cardIdOrOpts.assetId || ''
        };
      }
      return {
        cardId: cardIdOrOpts || '',
        assetId: assetId || ''
      };
    }

    function getSafeModeSyncDetail(cardIdOrOpts, assetId) {
      var scope = resolveScopeArgs(cardIdOrOpts, assetId);
      var cId = scope.cardId;
      var aId = scope.assetId;
      if (checkUrlSafe()) return { active: true, reason: 'url_param' };
      try {
        var f = host.__NOAH_OTA_SAFE_MODE__;
        if (f === true) return { active: true, reason: 'host_flag' };
        if (f && typeof f === 'object') {
          if (cId && f[cId]) return { active: true, reason: 'host_flag' };
          if (cId && aId && f[makeAssetKey(cId, aId)]) return { active: true, reason: 'host_flag' };
        }
      } catch (_) {}
      var ls = getLocalStorage();
      if (ls) {
        var keys = ['noah_ota_safe_mode'];
        if (cId) keys.push('noah_ota_safe_mode:' + cId);
        if (cId && aId) keys.push('noah_ota_safe_mode:' + makeAssetKey(cId, aId));
        for (var i = 0; i < keys.length; i++) {
          try {
            var v = ls.getItem(keys[i]);
            if (v === '1' || v === 'true') return { active: true, reason: 'local_storage' };
          } catch (_) {}
        }
      }
      return { active: false, reason: '' };
    }

    function isSafeModeSync(cardIdOrOpts, assetId) {
      return Boolean(getSafeModeSyncDetail(cardIdOrOpts, assetId).active);
    }

    function isSafeMode(cardIdOrOpts, assetId) {
      var scope = resolveScopeArgs(cardIdOrOpts, assetId);
      var syncRes = getSafeModeSyncDetail(scope.cardId, scope.assetId);
      if (syncRes.active) return Promise.resolve(syncRes);
      if (!scope.cardId || !scope.assetId) return Promise.resolve(syncRes);
      return getStorage().get('meta', makeAssetKey(scope.cardId, scope.assetId)).then(function (meta) {
        if (meta && meta.safeMode === true) {
          return { active: true, reason: meta.safeModeReason || 'meta_flag', crashCount: meta.crashCount || 0 };
        }
        if (meta && (meta.crashCount || 0) >= config.crashThreshold) {
          return { active: true, reason: 'crash_threshold', crashCount: meta.crashCount };
        }
        return { active: false, reason: '', crashCount: meta ? (meta.crashCount || 0) : 0 };
      }, function () {
        return syncRes;
      });
    }

    function enterSafeMode(reason, scopeOpts) {
      var sOpts = scopeOpts || {};
      var why = reason || 'manual';
      var cardId = sOpts.cardId || '';
      var assetId = sOpts.assetId || '';
      var persist = sOpts.persist !== false;

      if (!cardId) {
        try { host.__NOAH_OTA_SAFE_MODE__ = true; } catch (_) {}
        if (persist) {
          var ls = getLocalStorage();
          try { if (ls) ls.setItem('noah_ota_safe_mode', '1'); } catch (_) {}
        }
      } else {
        var scopeKey = assetId ? makeAssetKey(cardId, assetId) : cardId;
        try {
          if (!host.__NOAH_OTA_SAFE_MODE__ || typeof host.__NOAH_OTA_SAFE_MODE__ !== 'object') {
            host.__NOAH_OTA_SAFE_MODE__ = {};
          }
          host.__NOAH_OTA_SAFE_MODE__[scopeKey] = true;
        } catch (_) {}
        if (persist) {
          var ls2 = getLocalStorage();
          try { if (ls2) ls2.setItem('noah_ota_safe_mode:' + scopeKey, '1'); } catch (_) {}
        }
      }

      var dbUpdate = Promise.resolve();
      if (cardId && assetId) {
        var key = makeAssetKey(cardId, assetId);
        dbUpdate = getStorage().get('meta', key).then(function (meta) {
          var rec = meta || { id: key, cardId: cardId, assetId: assetId, channel: config.channel };
          rec.safeMode = true;
          rec.safeModeReason = why;
          rec.updatedAt = Date.now();
          return getStorage().put('meta', rec);
        }).catch(function () {});
      }

      return dbUpdate.then(function () {
        var detail = { active: true, reason: why, cardId: cardId, assetId: assetId };
        updateBadge({ safeMode: true, status: 'safe_mode' });
        emit(EVENTS.SAFE_MODE, detail);
        emit(EVENTS.STATUS, { stage: 'safe_mode', safeMode: true, reason: why, cardId: cardId, assetId: assetId });
        return detail;
      });
    }

    function exitSafeMode(scopeOpts) {
      var sOpts = scopeOpts || {};
      var cardId = sOpts.cardId || '';
      var assetId = sOpts.assetId || '';
      var ls = getLocalStorage();

      if (!cardId) {
        try { host.__NOAH_OTA_SAFE_MODE__ = false; } catch (_) {}
        try { if (ls) ls.removeItem('noah_ota_safe_mode'); } catch (_) {}
      } else {
        var scopeKey = assetId ? makeAssetKey(cardId, assetId) : cardId;
        try {
          if (host.__NOAH_OTA_SAFE_MODE__ && typeof host.__NOAH_OTA_SAFE_MODE__ === 'object') {
            delete host.__NOAH_OTA_SAFE_MODE__[scopeKey];
          }
        } catch (_) {}
        try { if (ls) ls.removeItem('noah_ota_safe_mode:' + scopeKey); } catch (_) {}
      }

      var dbUpdate = Promise.resolve();
      if (cardId && assetId) {
        var key = makeAssetKey(cardId, assetId);
        dbUpdate = getStorage().get('meta', key).then(function (meta) {
          if (!meta) return;
          meta.safeMode = false;
          meta.safeModeReason = '';
          meta.crashCount = 0;
          meta.updatedAt = Date.now();
          return getStorage().put('meta', meta);
        }).catch(function () {});
      } else {
        dbUpdate = getStorage().getAll('meta').then(function (all) {
          return Promise.all(all.map(function (m) {
            if (!m.safeMode && !m.crashCount) return null;
            m.safeMode = false;
            m.safeModeReason = '';
            m.crashCount = 0;
            m.updatedAt = Date.now();
            return getStorage().put('meta', m);
          }));
        }).catch(function () {});
      }

      return dbUpdate.then(function () {
        var detail = { active: false, reason: 'recovered', cardId: cardId, assetId: assetId };
        updateBadge({ safeMode: false, status: 'idle' });
        emit(EVENTS.SAFE_MODE, detail);
        emit(EVENTS.STATUS, { stage: 'safe_mode', safeMode: false, cardId: cardId, assetId: assetId });
        return detail;
      });
    }

    // 4-Way Racing Fetch
    function getFetchFn() {
      if (typeof config.fetch === 'function') return config.fetch;
      if (host && typeof host.fetch === 'function') return host.fetch.bind(host);
      if (typeof fetch === 'function') return fetch;
      return null;
    }

    function normalizeSources(sourcesInput, relPath) {
      var list = Array.isArray(sourcesInput) && sourcesInput.length ? sourcesInput : config.sources;
      var safeRelPath = relPath ? encodeRelPath(relPath) : '';
      var out = [];
      for (var i = 0; i < list.length && out.length < config.maxRaceSources; i++) {
        var item = list[i];
        if (typeof item === 'string' && item.trim()) {
          out.push({
            name: 'source_' + (i + 1),
            url: safeRelPath ? rewriteUrlWithMirror(safeRelPath, item.trim()) : item.trim(),
            headers: null,
            timeoutMs: config.requestTimeoutMs
          });
        } else if (item && typeof item === 'object') {
          if (item.enabled === false) continue;
          var base = String(item.url || item.baseUrl || '').trim();
          if (!base) continue;
          out.push({
            name: item.name || item.id || ('source_' + (i + 1)),
            url: safeRelPath ? rewriteUrlWithMirror(safeRelPath, base) : base,
            headers: item.headers || null,
            timeoutMs: item.timeoutMs || config.requestTimeoutMs
          });
        }
      }
      return out;
    }

    function raceFetch(sourcesOrUrls, fetchOpts) {
      var fOpts = fetchOpts || {};
      var externalSignal = fOpts.signal || null;
      if (externalSignal && externalSignal.aborted) {
        return Promise.resolve({
          ok: false,
          offline: false,
          aborted: true,
          reason: String(externalSignal.reason || 'ABORTED'),
          error: 'ABORTED',
          errors: [],
          durationMs: 0
        });
      }

      var fetchFn = fOpts.fetch || getFetchFn();
      var candidates = normalizeSources(sourcesOrUrls, fOpts.path || '');
      if (!fetchFn) {
        return Promise.resolve({ ok: false, offline: true, error: 'FETCH_UNAVAILABLE', errors: [] });
      }
      if (!candidates.length) {
        return Promise.resolve({ ok: false, offline: true, error: 'NO_SOURCES_CONFIGURED', errors: [] });
      }

      var responseType = fOpts.responseType || 'text';
      var validate = typeof fOpts.validate === 'function' ? fOpts.validate : null;
      var raceTimeoutMs = fOpts.raceTimeoutMs || config.raceTimeoutMs;
      var startedAt = Date.now();

      return new Promise(function (resolve) {
        var settled = false;
        var pending = candidates.length;
        var errors = [];
        var controllers = [];
        var trackedEntries = [];
        var timers = [];

        function detachExternalSignal() {
          if (externalSignal && typeof externalSignal.removeEventListener === 'function') {
            try { externalSignal.removeEventListener('abort', onExternalAbort); } catch (_) {}
          }
        }

        function cleanupTracked() {
          detachExternalSignal();
          for (var e = 0; e < trackedEntries.length; e++) {
            unregisterController(trackedEntries[e]);
          }
          trackedEntries.length = 0;
          for (var t = 0; t < timers.length; t++) {
            if (timers[t] !== null && timers[t] !== undefined) {
              clearTrackedTimer(timers[t]);
            }
          }
          timers.length = 0;
        }

        function abortAll(exceptIdx, reason) {
          for (var i = 0; i < controllers.length; i++) {
            if (i !== exceptIdx && controllers[i]) {
              safeAbortController(controllers[i], reason);
            }
          }
          cleanupTracked();
        }

        function finishAborted(reason) {
          if (settled) return;
          settled = true;
          var why = String(reason || 'ABORTED');
          abortAll(-1, why);
          resolve({
            ok: false,
            offline: false,
            aborted: true,
            reason: why,
            error: 'ABORTED',
            errors: errors,
            durationMs: Date.now() - startedAt
          });
        }

        function finishFail(reason) {
          if (settled) return;
          settled = true;
          abortAll(-1);
          resolve({
            ok: false,
            offline: true,
            aborted: false,
            error: reason || 'ALL_SOURCES_FAILED',
            errors: errors,
            durationMs: Date.now() - startedAt
          });
        }

        function onExternalAbort() {
          var why = (externalSignal && externalSignal.reason) ? String(externalSignal.reason) : 'ABORTED';
          finishAborted(why);
        }

        if (externalSignal && typeof externalSignal.addEventListener === 'function') {
          try { externalSignal.addEventListener('abort', onExternalAbort); } catch (_) {}
        }

        var raceHandle = {
          controller: null,
          onAbort: function (why) {
            finishAborted(why);
          }
        };
        trackedEntries.push(registerController(raceHandle));

        var raceTimer = raceTimeoutMs > 0 ? registerTimer(setTimeout(function () {
          finishFail('RACE_TIMEOUT');
        }, raceTimeoutMs)) : null;
        if (raceTimer !== null) timers.push(raceTimer);

        candidates.forEach(function (src, idx) {
          var ctrl = (typeof AbortController !== 'undefined') ? new AbortController() : null;
          controllers[idx] = ctrl;
          if (ctrl) {
            trackedEntries.push(registerController({ controller: ctrl }));
          }
          var reqTimer = src.timeoutMs > 0 ? registerTimer(setTimeout(function () {
            if (ctrl) safeAbortController(ctrl, 'REQUEST_TIMEOUT');
          }, src.timeoutMs)) : null;
          if (reqTimer !== null) timers.push(reqTimer);

          var reqInit = { method: fOpts.method || 'GET', cache: 'no-store' };
          var mergedHeaders = null;
          if (fOpts.headers && typeof fOpts.headers === 'object') {
            mergedHeaders = cloneShallow(fOpts.headers);
          }
          if (src.headers && typeof src.headers === 'object') {
            if (!mergedHeaders) mergedHeaders = {};
            var shKeys = Object.keys(src.headers);
            for (var hi = 0; hi < shKeys.length; hi++) {
              mergedHeaders[shKeys[hi]] = src.headers[shKeys[hi]];
            }
          }
          if (mergedHeaders && Object.keys(mergedHeaders).length) {
            reqInit.headers = mergedHeaders;
          }
          if (ctrl) reqInit.signal = ctrl.signal;

          Promise.resolve().then(function () {
            if (settled) throw new Error('ABORTED');
            return fetchFn(src.url, reqInit);
          }).then(function (resp) {
            if (settled) return;
            if (!resp || (typeof resp.ok === 'boolean' && !resp.ok)) {
              var httpErr = new Error('HTTP_' + (resp ? resp.status : 'ERROR'));
              if (resp && typeof resp.status === 'number') httpErr.httpStatus = resp.status;
              throw httpErr;
            }
            return responseType === 'json' ? resp.json() : resp.text();
          }).then(function (data) {
            if (settled) return;
            if (validate && !validate(data)) {
              throw new Error('INVALID_PAYLOAD');
            }
            if (!settled) {
              settled = true;
              abortAll(idx);
              resolve({
                ok: true,
                offline: false,
                aborted: false,
                source: src.name,
                url: src.url,
                data: data,
                durationMs: Date.now() - startedAt,
                errors: errors
              });
            }
          }).catch(function (err) {
            if (settled) return;
            if (externalSignal && externalSignal.aborted) {
              finishAborted(externalSignal.reason || 'ABORTED');
              return;
            }
            errors.push({
              source: src.name,
              url: src.url,
              error: err && err.message ? err.message : String(err),
              httpStatus: (err && typeof err.httpStatus === 'number') ? err.httpStatus : 0,
              aborted: isAbortError(err)
            });
            pending--;
            if (pending <= 0 && !settled) finishFail('ALL_SOURCES_FAILED');
          });
        });
      });
    }

    // Slot & Meta Operations
    function readActiveSlot(cardId, assetId, channel) {
      var key = makeAssetKey(cardId, assetId);
      var ch = channel || config.channel;
      return getStorage().get('meta', key).then(function (meta) {
        if (!meta || !meta.activeSlot) return { meta: meta, slot: null };
        return getStorage().get('slots', makeAssetKey(cardId, assetId, meta.activeSlot)).then(function (slotRec) {
          if (!slotRec || !slotRec.verified || (ch && slotRec.channel !== ch)) {
            return { meta: meta, slot: null };
          }
          return { meta: meta, slot: slotRec };
        });
      });
    }

    function commitSlot(cardId, assetId, payload) {
      var key = makeAssetKey(cardId, assetId);
      var code = payload && payload.code;
      var version = (payload && payload.version) || '0.0.0';
      var channel = (payload && payload.channel) || config.channel;
      var expectedSha = (payload && payload.sha256) || '';

      if (typeof code !== 'string' || !code.length) {
        return Promise.reject(new Error('EMPTY_ASSET_CODE'));
      }

      var verifyPromise = expectedSha
        ? verifySha256(code, expectedSha)
        : (config.requireSha256
            ? Promise.resolve({ ok: false, expected: '', actual: '', reason: 'SHA256_REQUIRED' })
            : sha256(code).then(function (h) { return { ok: true, expected: h, actual: h, reason: '' }; }));

      return verifyPromise.then(function (vRes) {
        emit(EVENTS.VERIFY, {
          cardId: cardId, assetId: assetId, version: version, channel: channel,
          ok: vRes.ok, expected: vRes.expected, actual: vRes.actual, reason: vRes.reason
        });
        if (!vRes.ok) {
          var err = new Error(vRes.reason || 'SHA256_MISMATCH');
          emit(EVENTS.ERROR, { stage: 'verify', cardId: cardId, assetId: assetId, error: err.message });
          throw err;
        }

        return getStorage().get('meta', key).then(function (oldMeta) {
          var prevSlot = (oldMeta && oldMeta.activeSlot) || null;
          var targetSlot = prevSlot === 'A' ? 'B' : 'A';
          var now = Date.now();
          var slotRec = {
            id: makeAssetKey(cardId, assetId, targetSlot),
            cardId: cardId,
            assetId: assetId,
            slot: targetSlot,
            channel: channel,
            version: version,
            sha256: vRes.actual,
            size: code.length,
            code: code,
            verified: true,
            source: (payload && payload.source) || '',
            updatedAt: now
          };

          return getStorage().put('slots', slotRec).then(function () {
            var nextMeta = cloneShallow(oldMeta || {});
            nextMeta.id = key;
            nextMeta.cardId = cardId;
            nextMeta.assetId = assetId;
            nextMeta.channel = channel;
            nextMeta.rollbackSlot = prevSlot;
            nextMeta.rollbackVersion = (oldMeta && oldMeta.activeVersion) || '';
            nextMeta.activeSlot = targetSlot;
            nextMeta.activeVersion = version;
            nextMeta.sha256 = vRes.actual || '';
            nextMeta.crashCount = 0;
            nextMeta.safeMode = false;
            nextMeta.safeModeReason = '';
            nextMeta.lastError = '';
            nextMeta.lastSwitchAt = now;
            nextMeta.updatedAt = now;

            return getStorage().put('meta', nextMeta).then(function () {
              var result = {
                ok: true,
                cardId: cardId,
                assetId: assetId,
                channel: channel,
                fromSlot: prevSlot,
                toSlot: targetSlot,
                version: version,
                sha256: vRes.actual
              };
              emit(EVENTS.SWITCH, result);
              emit(EVENTS.STATUS, { stage: 'switch', ok: true, cardId: cardId, assetId: assetId, slot: targetSlot, version: version });
              return result;
            });
          });
        });
      });
    }

    function switchSlot(cardId, assetId, targetSlot) {
      if (targetSlot !== 'A' && targetSlot !== 'B') {
        return Promise.reject(new Error('INVALID_SLOT'));
      }
      var key = makeAssetKey(cardId, assetId);
      return Promise.all([
        getStorage().get('meta', key),
        getStorage().get('slots', makeAssetKey(cardId, assetId, targetSlot))
      ]).then(function (pair) {
        var meta = pair[0];
        var slotRec = pair[1];
        if (!slotRec || !slotRec.verified) throw new Error('TARGET_SLOT_UNVERIFIED');
        var prevSlot = (meta && meta.activeSlot) || null;
        var nextMeta = cloneShallow(meta || { id: key, cardId: cardId, assetId: assetId });
        nextMeta.rollbackSlot = prevSlot !== targetSlot ? prevSlot : nextMeta.rollbackSlot;
        nextMeta.rollbackVersion = prevSlot !== targetSlot ? ((meta && meta.activeVersion) || '') : nextMeta.rollbackVersion;
        nextMeta.activeSlot = targetSlot;
        nextMeta.activeVersion = slotRec.version || '';
        nextMeta.sha256 = slotRec.sha256 || '';
        nextMeta.channel = slotRec.channel || config.channel;
        nextMeta.crashCount = 0;
        nextMeta.lastSwitchAt = Date.now();
        nextMeta.updatedAt = Date.now();
        return getStorage().put('meta', nextMeta).then(function () {
          var res = {
            ok: true, cardId: cardId, assetId: assetId,
            fromSlot: prevSlot, toSlot: targetSlot, version: nextMeta.activeVersion
          };
          emit(EVENTS.SWITCH, res);
          emit(EVENTS.STATUS, { stage: 'switch', ok: true, cardId: cardId, assetId: assetId, slot: targetSlot, version: nextMeta.activeVersion });
          return res;
        });
      });
    }

    function rollbackSingleAsset(cardId, assetId, reason, rbOpts) {
      var rOpts = rbOpts || {};
      var key = makeAssetKey(cardId, assetId);
      return getStorage().get('meta', key).then(function (meta) {
        if (!meta || !meta.rollbackSlot) {
          var fail = { ok: false, cardId: cardId, assetId: assetId, reason: 'NO_ROLLBACK_SLOT' };
          emit(EVENTS.ROLLBACK, fail);
          return fail;
        }
        var brokenSlot = meta.activeSlot;
        var targetSlot = meta.rollbackSlot;
        return getStorage().get('slots', makeAssetKey(cardId, assetId, targetSlot)).then(function (targetRec) {
          if (!targetRec || !targetRec.verified) {
            var fail2 = { ok: false, cardId: cardId, assetId: assetId, reason: 'ROLLBACK_SLOT_UNVERIFIED' };
            emit(EVENTS.ROLLBACK, fail2);
            return fail2;
          }
          var markPromise = Promise.resolve();
          if (brokenSlot && rOpts.markCorrupt !== false) {
            var brokenKey = makeAssetKey(cardId, assetId, brokenSlot);
            markPromise = getStorage().get('slots', brokenKey).then(function (bRec) {
              if (bRec) {
                bRec.verified = false;
                bRec.corruptReason = reason || 'rollback';
                bRec.updatedAt = Date.now();
                return getStorage().put('slots', bRec);
              }
            }).catch(function () {});
          }
          return markPromise.then(function () {
            meta.activeSlot = targetSlot;
            meta.activeVersion = targetRec.version || meta.rollbackVersion || '';
            meta.sha256 = targetRec.sha256 || '';
            meta.rollbackSlot = null;
            meta.rollbackVersion = '';
            meta.lastError = reason || 'manual_rollback';
            meta.updatedAt = Date.now();
            return getStorage().put('meta', meta).then(function () {
              var res = {
                ok: true,
                cardId: cardId,
                assetId: assetId,
                fromSlot: brokenSlot,
                toSlot: targetSlot,
                version: meta.activeVersion,
                reason: reason || 'manual_rollback'
              };
              emit(EVENTS.ROLLBACK, res);
              emit(EVENTS.STATUS, { stage: 'rollback', ok: true, cardId: cardId, assetId: assetId, slot: targetSlot, version: meta.activeVersion });
              return res;
            });
          });
        });
      });
    }

    function rollback(arg1, arg2, arg3, arg4) {
      var cardId = '';
      var assetId = '';
      var reason = '';
      var rbOpts = {};
      if (arg1 && typeof arg1 === 'object') {
        rbOpts = cloneShallow(arg1);
        cardId = rbOpts.cardId || config.cardId || badgeState.cardId || '';
        assetId = rbOpts.assetId || '';
        reason = rbOpts.reason || (rbOpts.manual ? 'manual_rollback' : 'rollback');
      } else {
        cardId = arg1 ? String(arg1) : (config.cardId || badgeState.cardId || '');
        if (arg2 && typeof arg2 === 'object') {
          rbOpts = cloneShallow(arg2);
          assetId = rbOpts.assetId || '';
          reason = rbOpts.reason || (rbOpts.manual ? 'manual_rollback' : 'rollback');
        } else {
          assetId = arg2 ? String(arg2) : '';
          reason = arg3 || '';
          rbOpts = arg4 || {};
        }
      }
      if (cardId && assetId) {
        return rollbackSingleAsset(cardId, assetId, reason, rbOpts);
      }
      return getStorage().getAll('meta').then(function (all) {
        var candidates = all.filter(function (m) {
          if (!m || !m.rollbackSlot) return false;
          if (cardId && m.cardId !== cardId) return false;
          return true;
        });
        if (!candidates.length) {
          var fail = { ok: false, cardId: cardId, assetId: assetId, reason: 'NO_ROLLBACK_SLOT' };
          emit(EVENTS.ROLLBACK, fail);
          return fail;
        }
        var results = [];
        var chain = Promise.resolve();
        candidates.forEach(function (m) {
          chain = chain.then(function () {
            return rollbackSingleAsset(m.cardId, m.assetId, reason || 'manual_rollback', rbOpts).then(function (r) {
              results.push(r);
            });
          });
        });
        return chain.then(function () {
          if (results.length === 1) return results[0];
          var allOk = results.every(function (r) { return r && r.ok; });
          var firstOk = results.find(function (r) { return r && r.ok; }) || results[0];
          return {
            ok: allOk,
            cardId: cardId || (firstOk ? firstOk.cardId : ''),
            fromSlot: firstOk ? firstOk.fromSlot : '',
            toSlot: firstOk ? firstOk.toSlot : '',
            version: firstOk ? firstOk.version : '',
            results: results
          };
        });
      });
    }

    function reportBootResult(cardId, assetId, result) {
      var res = result || {};
      var key = makeAssetKey(cardId, assetId);
      return getStorage().get('meta', key).then(function (meta) {
        var rec = meta || { id: key, cardId: cardId, assetId: assetId, channel: config.channel, crashCount: 0 };
        if (res.ok) {
          if (res.handledByShell === true) {
            var shellOkOut = {
              ok: true,
              cardId: cardId,
              assetId: assetId,
              slot: res.slot || rec.activeSlot || '',
              crashCount: 0,
              safeMode: false,
              handledByShell: true
            };
            emit(EVENTS.STATUS, { stage: 'boot_ok', cardId: cardId, assetId: assetId, slot: shellOkOut.slot });
            return shellOkOut;
          }
          rec.crashCount = 0;
          rec.lastError = '';
          rec.updatedAt = Date.now();
          return getStorage().put('meta', rec).then(function () {
            var out = { ok: true, cardId: cardId, assetId: assetId, slot: res.slot || rec.activeSlot, crashCount: 0, safeMode: false };
            emit(EVENTS.STATUS, { stage: 'boot_ok', cardId: cardId, assetId: assetId, slot: out.slot });
            return out;
          });
        }
        // Prevent double-increment race when boot_shell.js already persisted crashCount/rollback
        if (res.crashRecorded === true || res.handledByShell === true) {
          var recordedCount = typeof res.crashCount === 'number' ? res.crashCount : (rec.crashCount || 0);
          var recordedSafe = Boolean(res.safeMode || rec.safeMode || recordedCount >= config.crashThreshold);
          if (recordedSafe) {
            updateBadge({ safeMode: true, status: 'safe_mode', cardId: cardId });
          }
          emit(EVENTS.STATUS, {
            stage: recordedSafe ? 'safe_mode' : 'boot_failed',
            cardId: cardId,
            assetId: assetId,
            slot: res.slot || rec.activeSlot || '',
            crashCount: recordedCount,
            safeMode: recordedSafe,
            error: res.error || rec.lastError || ''
          });
          return {
            ok: false,
            cardId: cardId,
            assetId: assetId,
            slot: res.slot || rec.activeSlot || '',
            crashCount: recordedCount,
            safeMode: recordedSafe,
            rolledBack: Boolean(res.rolledBack),
            crashRecorded: true
          };
        }
        rec.crashCount = (rec.crashCount || 0) + 1;
        rec.lastError = res.error || 'boot_failed';
        rec.updatedAt = Date.now();
        var triggerSafe = rec.crashCount >= config.crashThreshold;
        if (triggerSafe) {
          rec.safeMode = true;
          rec.safeModeReason = 'crash_threshold';
        }
        return getStorage().put('meta', rec).then(function () {
          if (triggerSafe) {
            return enterSafeMode('crash_threshold', { cardId: cardId, assetId: assetId }).then(function () {
              return { ok: false, cardId: cardId, assetId: assetId, crashCount: rec.crashCount, safeMode: true, rolledBack: false };
            });
          }
          if (rec.rollbackSlot) {
            return rollbackSingleAsset(cardId, assetId, rec.lastError).then(function (rb) {
              return { ok: false, cardId: cardId, assetId: assetId, crashCount: rec.crashCount, safeMode: false, rolledBack: Boolean(rb && rb.ok), rollback: rb };
            });
          }
          return { ok: false, cardId: cardId, assetId: assetId, crashCount: rec.crashCount, safeMode: false, rolledBack: false };
        });
      });
    }

    // Community Dual-Server Auth Gate (DC / LN OR authorization; local offline import exempted)
    var COMMUNITY_AUTH_SERVERS = ['dc', 'ln'];

    function resolveCommunityAuth(callOpts) {
      if (callOpts && Object.prototype.hasOwnProperty.call(callOpts, 'auth')) {
        if (callOpts.auth && typeof callOpts.auth === 'object') return callOpts.auth;
        if (callOpts.auth === false || callOpts.auth === null) return null;
      }
      if (config.auth && typeof config.auth === 'object') return config.auth;
      try {
        if (host && host.NoahCommunityAuth && typeof host.NoahCommunityAuth === 'object') {
          return host.NoahCommunityAuth;
        }
      } catch (_) {}
      try {
        if (typeof require === 'function') {
          var mod = require('./community_auth.js');
          if (mod && typeof mod === 'object') return mod;
        }
      } catch (_) {}
      return null;
    }

    function isRequireAuthEnabled(callOpts) {
      if (callOpts && typeof callOpts.requireAuth === 'boolean') {
        return callOpts.requireAuth;
      }
      return config.requireAuth !== false;
    }

    function isServerEntryVerified(entry) {
      if (!entry || typeof entry !== 'object') return false;
      if (entry.expired === true) return false;
      if (entry.expiresAt && Number(entry.expiresAt) > 0 && Date.now() >= Number(entry.expiresAt)) {
        return false;
      }
      return Boolean(
        entry.verified === true ||
        entry.authorized === true ||
        entry.loggedIn === true ||
        entry.valid === true ||
        entry.authenticated === true
      );
    }

    function isCommunityAuthAuthorized(auth) {
      if (!auth || typeof auth !== 'object') return true;
      try {
        if (typeof auth.isAuthorized === 'function') {
          return Boolean(auth.isAuthorized());
        }
        if (typeof auth.isVerified === 'function') {
          return Boolean(auth.isVerified());
        }
        if (typeof auth.getStatus === 'function') {
          var st = auth.getStatus();
          if (st && typeof st === 'object') {
            if (st.authorized === true || st.verified === true || st.isAuthorized === true || st.isVerified === true) {
              return true;
            }
            var svs = st.servers || {};
            if (isServerEntryVerified(svs.dc) || isServerEntryVerified(svs.ln)) {
              return true;
            }
            if (Array.isArray(svs)) {
              for (var i = 0; i < svs.length; i++) {
                var item = svs[i];
                if (!item || typeof item !== 'object') continue;
                var sid = String(item.id || item.serverId || '').toLowerCase();
                if ((sid === 'dc' || sid === 'ln') && isServerEntryVerified(item)) {
                  return true;
                }
              }
            }
          }
        }
      } catch (_) {}
      return false;
    }

    function resolveCommunityAuthHeaders(auth, callOpts) {
      var merged = {};
      if (auth && typeof auth.getAuthHeaders === 'function') {
        try {
          var ah = auth.getAuthHeaders(callOpts);
          if (ah && typeof ah === 'object') {
            var aKeys = Object.keys(ah);
            for (var i = 0; i < aKeys.length; i++) {
              var k = aKeys[i];
              if (ah[k] !== undefined && ah[k] !== null && ah[k] !== '') {
                merged[k] = String(ah[k]);
              }
            }
          }
        } catch (_) {}
      }
      if (callOpts && callOpts.headers && typeof callOpts.headers === 'object') {
        var cKeys = Object.keys(callOpts.headers);
        for (var j = 0; j < cKeys.length; j++) {
          var ck = cKeys[j];
          if (callOpts.headers[ck] !== undefined && callOpts.headers[ck] !== null) {
            merged[ck] = String(callOpts.headers[ck]);
          }
        }
      }
      return Object.keys(merged).length ? merged : null;
    }

    function guardCommunityAuth(callOpts, metaInfo) {
      var m = metaInfo || {};
      var auth = resolveCommunityAuth(callOpts);
      if (!auth || !isRequireAuthEnabled(callOpts)) {
        return {
          blocked: false,
          auth: auth,
          headers: resolveCommunityAuthHeaders(auth, callOpts)
        };
      }
      if (isCommunityAuthAuthorized(auth)) {
        return {
          blocked: false,
          auth: auth,
          headers: resolveCommunityAuthHeaders(auth, callOpts)
        };
      }
      var servers = COMMUNITY_AUTH_SERVERS.slice();
      var cardId = String(m.cardId || (callOpts && callOpts.cardId) || config.cardId || badgeState.cardId || '');
      var assetId = String(m.assetId || (callOpts && callOpts.assetId) || '');
      var stage = String(m.stage || 'auth');
      var msg = '在线更新请先点击「使用 Discord 登录」完成社区验证（本地更新包离线导入不受限制）';
      updateBadge({ status: 'auth_required', cardId: cardId });
      emit(EVENTS.STATUS, {
        stage: 'auth_required',
        cardId: cardId,
        assetId: assetId,
        blocked: true,
        authRequired: true,
        reason: 'COMMUNITY_AUTH_REQUIRED',
        servers: servers.slice(),
        message: msg
      });
      emit(EVENTS.ERROR, {
        stage: stage,
        code: 'COMMUNITY_AUTH_REQUIRED',
        cardId: cardId,
        assetId: assetId,
        blocked: true,
        authRequired: true,
        reason: 'COMMUNITY_AUTH_REQUIRED',
        error: 'COMMUNITY_AUTH_REQUIRED',
        servers: servers.slice(),
        message: msg
      });
      var blockedResult = {
        ok: false,
        blocked: true,
        authRequired: true,
        reason: 'COMMUNITY_AUTH_REQUIRED',
        servers: servers.slice(),
        error: 'COMMUNITY_AUTH_REQUIRED',
        message: msg
      };
      if (cardId) blockedResult.cardId = cardId;
      if (assetId) blockedResult.assetId = assetId;
      return {
        blocked: true,
        auth: auth,
        result: blockedResult
      };
    }

    function getAuthStatus(callOpts) {
      var auth = resolveCommunityAuth(callOpts);
      var req = isRequireAuthEnabled(callOpts);
      var rawStatus = null;
      if (auth && typeof auth.getStatus === 'function') {
        try { rawStatus = auth.getStatus(); } catch (_) {}
      }
      return {
        present: Boolean(auth),
        requireAuth: req,
        authorized: !auth ? true : isCommunityAuthAuthorized(auth),
        servers: COMMUNITY_AUTH_SERVERS.slice(),
        status: rawStatus
      };
    }

    // Check Update & Download Flow
    function fetchManifestWithFallback(sources, candidatePaths, optsForFetch) {
      var fOpts = optsForFetch || {};
      var authGate = guardCommunityAuth(fOpts, { stage: 'manifest', cardId: fOpts.cardId || '' });
      if (authGate.blocked) {
        return Promise.resolve(authGate.result);
      }
      var allErrors = [];
      var idx = 0;
      var sig = fOpts.signal ? fOpts.signal : null;
      function tryNext() {
        if (sig && sig.aborted) {
          return Promise.resolve({
            ok: false,
            offline: false,
            aborted: true,
            reason: String(sig.reason || 'ABORTED'),
            error: 'ABORTED',
            errors: allErrors
          });
        }
        var relPath = candidatePaths[idx++];
        return raceFetch(sources, {
          path: relPath,
          responseType: 'json',
          fetch: fOpts.fetch,
          headers: authGate.headers,
          raceTimeoutMs: fOpts.raceTimeoutMs,
          signal: sig,
          validate: function (m) { return Boolean(m && typeof m === 'object' && m.version); }
        }).then(function (res) {
          if (res && res.ok) return res;
          if (res && res.aborted) return res;
          if (res && Array.isArray(res.errors)) {
            allErrors = allErrors.concat(res.errors);
          }
          if (idx < candidatePaths.length) {
            return tryNext();
          }
          return {
            ok: false,
            offline: true,
            aborted: false,
            error: (res && res.error) || 'ALL_SOURCES_FAILED',
            errors: allErrors
          };
        });
      }
      return tryNext();
    }

    function checkUpdate(cardIdOrOpts, checkOpts) {
      var cOpts;
      var cardId;
      if (cardIdOrOpts && typeof cardIdOrOpts === 'object') {
        cOpts = cloneShallow(cardIdOrOpts);
        cardId = String(cOpts.cardId || config.cardId || badgeState.cardId || 'default_card');
      } else {
        cardId = String(cardIdOrOpts || config.cardId || badgeState.cardId || 'default_card');
        cOpts = cloneShallow(checkOpts || {});
      }
      if (!config.cardId && cardId) config.cardId = cardId;
      var channel = cOpts.channel || cOpts.default_channel || config.channel;
      var candidatePaths = cOpts.manifestPath
        ? [cOpts.manifestPath]
        : [cardId + '/' + channel + '/manifest.json', 'manifests/' + cardId + '/' + channel + '.json'];
      var sources = cOpts.sources || config.sources;
      var signal = cOpts.signal || null;

      if (signal && signal.aborted) {
        var preReason = String(signal.reason || 'ABORTED');
        emit(EVENTS.STATUS, { stage: 'aborted', cardId: cardId, channel: channel, reason: preReason });
        return Promise.resolve({
          ok: false,
          offline: false,
          aborted: true,
          cardId: cardId,
          channel: channel,
          reason: preReason,
          error: 'ABORTED',
          updates: []
        });
      }

      var authGate = guardCommunityAuth(cOpts, { stage: 'check', cardId: cardId });
      if (authGate.blocked) {
        return Promise.resolve(authGate.result);
      }

      emit(EVENTS.CHECK, { stage: 'start', cardId: cardId, channel: channel });
      updateBadge({ status: 'checking', cardId: cardId });

      return fetchManifestWithFallback(sources, candidatePaths, {
        cardId: cardId,
        fetch: cOpts.fetch,
        headers: authGate.headers,
        auth: cOpts.auth,
        requireAuth: cOpts.requireAuth,
        raceTimeoutMs: cOpts.raceTimeoutMs,
        signal: signal
      }).then(function (res) {
        if (res && res.authRequired) {
          return res;
        }
        if (res && res.aborted) {
          var abortReason = res.reason || 'ABORTED';
          if (badgeState.status === 'checking') {
            updateBadge({ status: 'idle', cardId: cardId });
          }
          if (signal && signal.aborted) {
            emit(EVENTS.STATUS, { stage: 'aborted', cardId: cardId, channel: channel, reason: abortReason });
          }
          return {
            ok: false,
            offline: false,
            aborted: true,
            cardId: cardId,
            channel: channel,
            reason: abortReason,
            error: 'ABORTED',
            errors: res.errors || [],
            updates: []
          };
        }
        if (!res.ok) {
          var offlineRes = { ok: false, offline: true, cardId: cardId, channel: channel, error: res.error, errors: res.errors, updates: [] };
          emit(EVENTS.CHECK, { stage: 'offline', cardId: cardId, channel: channel, error: res.error });
          updateBadge({ status: 'offline', cardId: cardId });
          return offlineRes;
        }
        var manifest = res.data;
        var manifestMeta = extractManifestMeta(manifest);
        lastManifestMetaByCard[cardId] = manifestMeta;
        var mRec = {
          id: makeManifestKey(cardId, channel),
          cardId: cardId,
          channel: channel,
          version: manifest.version,
          manifest: manifest,
          changelog: manifestMeta.changelog,
          plainNotes: manifestMeta.plainNotes,
          defaults: manifestMeta.defaults,
          sysWbManifest: manifestMeta.sysWbManifest,
          sysRxManifest: manifestMeta.sysRxManifest,
          source: res.source,
          fetchedAt: Date.now()
        };
        return getStorage().put('manifests', mRec).then(function () {
          var rawAssets = manifest.assets;
          var assetsMap = (rawAssets && typeof rawAssets === 'object' && !Array.isArray(rawAssets)) ? rawAssets : {};
          var assetIds = Object.keys(assetsMap);
          return Promise.all(assetIds.map(function (aid) {
            var item = assetsMap[aid];
            if (!item || typeof item !== 'object') return Promise.resolve(null);
            if (isBinaryArtifactAsset(aid, item)) {
              return Promise.resolve({
                assetId: aid,
                localVersion: '0.0.0',
                remoteVersion: item.version || manifest.version,
                needsUpdate: false,
                skippedReason: 'binary_artifact',
                type: item.type || 'artifact',
                sha256: item.sha256 || '',
                path: item.path || item.url || item.file || ''
              });
            }
            return getStorage().get('meta', makeAssetKey(cardId, aid)).then(function (meta) {
              var localVer = (meta && meta.activeVersion) || (cOpts.builtinVersions && cOpts.builtinVersions[aid]) || '0.0.0';
              var remoteVer = item.version || manifest.version;
              var cmp = compareVersions(remoteVer, localVer);
              var needsUpdate = cmp > 0 || (config.allowDowngrade && cmp !== 0);
              var localSha = String(
                (meta && meta.sha256) ||
                (cOpts.builtinHashes && cOpts.builtinHashes[aid]) ||
                (config.builtinHashes && config.builtinHashes[aid]) ||
                ''
              ).trim().toLowerCase();
              var remoteSha = String(item.sha256 || '').trim().toLowerCase();
              var hashMatched = Boolean(localSha && remoteSha && localSha === remoteSha);
              if (hashMatched) {
                needsUpdate = false;
              }
              return {
                assetId: aid,
                localVersion: localVer,
                remoteVersion: remoteVer,
                needsUpdate: needsUpdate,
                hashMatched: hashMatched,
                localSha256: localSha,
                sha256: item.sha256 || '',
                path: item.path || item.url || item.file || ''
              };
            });
          })).then(function (rawDiffList) {
            var diffList = rawDiffList.filter(function (d) { return Boolean(d); });
            var updates = diffList.filter(function (d) { return d.needsUpdate; });
            var modeState = getModeState(cOpts);
            var awaitingManualConfirm = Boolean(updates.length > 0 && modeState.manualConfirmRequired);
            var out = {
              ok: true,
              offline: false,
              cardId: cardId,
              channel: channel,
              source: res.source,
              latestVersion: manifest.version,
              hasUpdate: updates.length > 0,
              updates: updates,
              assets: diffList,
              manifest: manifest,
              changelog: manifestMeta.changelog,
              plainNotes: manifestMeta.plainNotes,
              defaults: manifestMeta.defaults,
              sysWbManifest: manifestMeta.sysWbManifest,
              sysRxManifest: manifestMeta.sysRxManifest,
              mode: modeState.mode,
              manualConfirmRequired: modeState.manualConfirmRequired,
              awaitingManualConfirm: awaitingManualConfirm
            };
            updateBadge({
              hasUpdate: out.hasUpdate,
              count: updates.length,
              latestVersion: manifest.version,
              status: out.hasUpdate ? 'update_available' : 'up_to_date',
              cardId: cardId
            });
            emit(EVENTS.CHECK, {
              stage: 'done', cardId: cardId, channel: channel,
              source: res.source, latestVersion: manifest.version,
              hasUpdate: out.hasUpdate, count: updates.length,
              mode: modeState.mode,
              manualConfirmRequired: modeState.manualConfirmRequired,
              awaitingManualConfirm: awaitingManualConfirm,
              changelog: manifestMeta.changelog,
              plainNotes: manifestMeta.plainNotes
            });
            return out;
          });
        });
      });
    }

    function downloadSingleAsset(cardId, assetId, dlOpts) {
      var dOpts = dlOpts || {};
      if (isBinaryArtifactAsset(assetId, dOpts)) {
        return Promise.resolve({
          ok: true,
          skipped: true,
          skippedReason: 'binary_artifact',
          cardId: cardId,
          assetId: String(assetId || '')
        });
      }
      var channel = dOpts.channel || dOpts.default_channel || config.channel;
      var version = dOpts.version || '0.0.0';
      var expectedSha = dOpts.sha256 || '';
      var sources = dOpts.sources || config.sources;
      var assetPath = dOpts.path || dOpts.url || dOpts.file || '';
      var signal = dOpts.signal || null;

      if (signal && signal.aborted) {
        var preReason = String(signal.reason || 'ABORTED');
        emit(EVENTS.STATUS, { stage: 'aborted', cardId: cardId, assetId: assetId, reason: preReason });
        return Promise.resolve({
          ok: false,
          offline: false,
          aborted: true,
          cardId: cardId,
          assetId: assetId,
          reason: preReason,
          error: 'ABORTED'
        });
      }

      var authGate = guardCommunityAuth(dOpts, { stage: 'download', cardId: cardId, assetId: assetId });
      if (authGate.blocked) {
        return Promise.resolve(authGate.result);
      }

      var effectiveSources = (Array.isArray(sources) && sources.length)
        ? sources
        : (/^https?:\/\//i.test(assetPath) ? [assetPath] : sources);
      var effectivePath = (Array.isArray(sources) && sources.length)
        ? assetPath
        : (/^https?:\/\//i.test(assetPath) ? '' : assetPath);

      emit(EVENTS.DOWNLOAD, { stage: 'start', cardId: cardId, assetId: assetId, version: version, channel: channel });
      updateBadge({ status: 'downloading', cardId: cardId });

      return raceFetch(effectiveSources, {
        path: effectivePath,
        responseType: 'text',
        fetch: dOpts.fetch,
        headers: authGate.headers,
        raceTimeoutMs: dOpts.raceTimeoutMs,
        signal: signal,
        validate: function (txt) { return typeof txt === 'string' && txt.length > 0; }
      }).then(function (res) {
        if (res && res.aborted) {
          var abortReason = res.reason || 'ABORTED';
          if (badgeState.status === 'downloading') {
            updateBadge({ status: 'idle', cardId: cardId });
          }
          if (signal && signal.aborted) {
            emit(EVENTS.STATUS, { stage: 'aborted', cardId: cardId, assetId: assetId, reason: abortReason });
          }
          return {
            ok: false,
            offline: false,
            aborted: true,
            cardId: cardId,
            assetId: assetId,
            reason: abortReason,
            error: 'ABORTED'
          };
        }
        if (!res.ok) {
          var dlSubErr = Array.isArray(res.errors) && res.errors.length ? res.errors[0] : null;
          var dlHttpStatus = (dlSubErr && typeof dlSubErr.httpStatus === 'number') ? dlSubErr.httpStatus : 0;
          var dlDetail = (dlSubErr && dlSubErr.error && dlSubErr.error !== res.error)
            ? (res.error + ' (' + dlSubErr.error + ')')
            : (res.error || 'ALL_SOURCES_FAILED');
          if (dlHttpStatus && String(dlDetail).indexOf('HTTP_' + dlHttpStatus) < 0) {
            dlDetail += ', HTTP_' + dlHttpStatus;
          }
          emit(EVENTS.DOWNLOAD, { stage: 'failed', cardId: cardId, assetId: assetId, error: res.error, httpStatus: dlHttpStatus, errors: res.errors });
          emit(EVENTS.ERROR, { stage: 'download', cardId: cardId, assetId: assetId, error: res.error, httpStatus: dlHttpStatus });
          updateBadge({ status: 'error', cardId: cardId });
          return {
            ok: false,
            offline: true,
            cardId: cardId,
            assetId: assetId,
            error: res.error,
            httpStatus: dlHttpStatus,
            errors: res.errors,
            reason: 'APPLY_FAILED [' + assetId + ']: ' + dlDetail
          };
        }
        if (signal && signal.aborted) {
          var postReason = String(signal.reason || 'ABORTED');
          if (badgeState.status === 'downloading') {
            updateBadge({ status: 'idle', cardId: cardId });
          }
          emit(EVENTS.STATUS, { stage: 'aborted', cardId: cardId, assetId: assetId, reason: postReason });
          return {
            ok: false,
            offline: false,
            aborted: true,
            cardId: cardId,
            assetId: assetId,
            reason: postReason,
            error: 'ABORTED'
          };
        }
        emit(EVENTS.DOWNLOAD, {
          stage: 'done', cardId: cardId, assetId: assetId, version: version,
          source: res.source, size: res.data.length, durationMs: res.durationMs
        });
        function appendShaCacheBust(rawUrl, shaHex) {
          var u = String(rawUrl || '').trim();
          var shortSha = String(shaHex || '').trim().toLowerCase().slice(0, 8);
          if (!u || !shortSha) return u;
          if (!/(?:@main|github\.io)/i.test(u)) return u;
          if (/[?&]sha=/i.test(u)) return u;
          var hashIdx = u.indexOf('#');
          var base = hashIdx >= 0 ? u.slice(0, hashIdx) : u;
          var hash = hashIdx >= 0 ? u.slice(hashIdx) : '';
          return base + (base.indexOf('?') >= 0 ? '&' : '?') + 'sha=' + encodeURIComponent(shortSha) + hash;
        }
        function runFallbackQueue(triedNames, triedUrls, remainingCandidates, lastErrMsg) {
          if (!remainingCandidates.length) {
            updateBadge({ status: 'error', cardId: cardId });
            return Promise.resolve({
              ok: false,
              cardId: cardId,
              assetId: assetId,
              error: lastErrMsg,
              triedSources: triedNames,
              reason: 'APPLY_FAILED [' + assetId + ']: ' + lastErrMsg + (triedNames.length > 1 ? ' (tried=' + triedNames.join(',') + ')' : '')
            });
          }
          var nextCand = remainingCandidates.shift();
          var bustUrl = appendShaCacheBust(nextCand.url, expectedSha);
          var nextSrc = {
            name: nextCand.name,
            url: bustUrl,
            headers: nextCand.headers || null,
            timeoutMs: nextCand.timeoutMs || config.requestTimeoutMs
          };
          triedNames.push(nextCand.name);
          triedUrls.push(bustUrl);
          emit(EVENTS.DOWNLOAD, {
            stage: 'retry_sha_mismatch',
            cardId: cardId,
            assetId: assetId,
            nextSource: nextCand.name,
            url: bustUrl
          });
          return raceFetch([nextSrc], {
            path: '',
            responseType: 'text',
            fetch: dOpts.fetch,
            headers: authGate.headers,
            raceTimeoutMs: dOpts.raceTimeoutMs,
            signal: signal,
            validate: function (txt) { return typeof txt === 'string' && txt.length > 0; }
          }).then(function (retryRes) {
            if (retryRes && retryRes.aborted) {
              return {
                ok: false,
                offline: false,
                aborted: true,
                cardId: cardId,
                assetId: assetId,
                reason: retryRes.reason || 'ABORTED',
                error: 'ABORTED'
              };
            }
            if (!retryRes || !retryRes.ok) {
              return runFallbackQueue(triedNames, triedUrls, remainingCandidates, lastErrMsg);
            }
            return tryCommitOrFallback(retryRes, triedNames, triedUrls, remainingCandidates, lastErrMsg);
          });
        }
        function tryCommitOrFallback(dlRes, triedNames, triedUrls, remainingCandidates, lastErrMsg) {
          return commitSlot(cardId, assetId, {
            code: dlRes.data,
            version: version,
            channel: channel,
            sha256: expectedSha,
            source: dlRes.source
          }).then(function (sw) {
            updateBadge({ status: 'updated', hasUpdate: false, count: 0, cardId: cardId, latestVersion: version });
            return sw;
          }, function (err) {
            var commitErrMsg = err && err.message ? err.message : String(err);
            var isMismatch = /SHA256_MISMATCH/i.test(commitErrMsg);
            if (!isMismatch || !remainingCandidates.length) {
              updateBadge({ status: 'error', cardId: cardId });
              return {
                ok: false,
                cardId: cardId,
                assetId: assetId,
                error: commitErrMsg,
                triedSources: triedNames,
                reason: 'APPLY_FAILED [' + assetId + ']: ' + commitErrMsg + (triedNames.length > 1 ? ' (tried=' + triedNames.join(',') + ')' : '')
              };
            }
            return runFallbackQueue(triedNames, triedUrls, remainingCandidates, lastErrMsg || commitErrMsg);
          });
        }
        var allCandidates = normalizeSources(effectiveSources, effectivePath);
        var failedName = String(res.source || '');
        var failedUrl = String(res.url || '');
        var fallbackQueue = allCandidates.filter(function (c) {
          return c && c.url !== failedUrl && !(failedName && c.name === failedName && c.url === failedUrl);
        });
        // Also retry the winning candidate once with ?sha=<8> if it's @main / github.io and no cache bust was present
        var winBustUrl = appendShaCacheBust(failedUrl, expectedSha);
        if (winBustUrl && winBustUrl !== failedUrl) {
          fallbackQueue.push({
            name: (failedName || 'source') + '#sha',
            url: winBustUrl,
            headers: null,
            timeoutMs: config.requestTimeoutMs
          });
        }
        return tryCommitOrFallback(res, failedName ? [failedName] : [], failedUrl ? [failedUrl] : [], fallbackQueue, '');
      });
    }

    function isAutoTriggeredUpdate(callOpts) {
      if (!callOpts || typeof callOpts !== 'object') return false;
      return Boolean(
        callOpts.auto === true ||
        callOpts.trigger === 'auto' ||
        callOpts.fromAutoCheck === true ||
        callOpts.manual === false
      );
    }

    function guardAutoUpdateGate(cardId, callOpts) {
      if (!isAutoTriggeredUpdate(callOpts)) return null;
      if (callOpts && callOpts.manualConfirm === true) return null;
      var modeState = getModeState(callOpts);
      if (modeState.mode === 'auto' && modeState.allowAutoUpdateOptIn === true) {
        return null;
      }
      var reason = modeState.mode === 'lock' ? 'UPDATE_MODE_LOCKED' : 'AUTO_UPDATE_OPT_IN_REQUIRED';
      updateBadge({
        hasUpdate: true,
        status: 'update_available',
        cardId: cardId
      });
      emit(EVENTS.STATUS, {
        stage: 'manual_confirm_required',
        cardId: cardId,
        mode: modeState.mode,
        manualConfirmRequired: true,
        allowAutoUpdateOptIn: modeState.allowAutoUpdateOptIn,
        reason: reason
      });
      return {
        ok: false,
        blocked: true,
        manualConfirmRequired: true,
        awaitingManualConfirm: true,
        mode: modeState.mode,
        cardId: cardId,
        reason: reason
      };
    }

    function downloadAndApply(arg1, arg2, arg3) {
      if (arg1 && typeof arg1 === 'object') {
        var o = cloneShallow(arg1);
        var cId = String(o.cardId || config.cardId || badgeState.cardId || 'default_card');
        var authGate0 = guardCommunityAuth(o, { stage: 'download', cardId: cId, assetId: o.assetId || '' });
        if (authGate0.blocked) return Promise.resolve(authGate0.result);
        var blocked0 = guardAutoUpdateGate(cId, o);
        if (blocked0) return Promise.resolve(blocked0);
        if (o.assetId && (o.path || o.url || o.file)) {
          return downloadSingleAsset(cId, String(o.assetId), o);
        }
        return updateCard(cId, o);
      }
      var cardId = String(arg1 || config.cardId || badgeState.cardId || 'default_card');
      if (typeof arg2 === 'string' && arg2) {
        var dOpts3 = arg3 || {};
        var authGate1 = guardCommunityAuth(dOpts3, { stage: 'download', cardId: cardId, assetId: arg2 });
        if (authGate1.blocked) return Promise.resolve(authGate1.result);
        var blocked1 = guardAutoUpdateGate(cardId, dOpts3);
        if (blocked1) return Promise.resolve(blocked1);
        return downloadSingleAsset(cardId, arg2, dOpts3);
      }
      var o2 = cloneShallow(arg2 || {});
      var authGate2 = guardCommunityAuth(o2, { stage: 'download', cardId: cardId, assetId: o2.assetId || '' });
      if (authGate2.blocked) return Promise.resolve(authGate2.result);
      var blocked2 = guardAutoUpdateGate(cardId, o2);
      if (blocked2) return Promise.resolve(blocked2);
      if (o2.assetId && (o2.path || o2.url || o2.file)) {
        return downloadSingleAsset(cardId, String(o2.assetId), o2);
      }
      return updateCard(cardId, o2);
    }

    function updateCard(cardIdOrOpts, uOpts) {
      var optsObj;
      var cardId;
      if (cardIdOrOpts && typeof cardIdOrOpts === 'object') {
        optsObj = cloneShallow(cardIdOrOpts);
        cardId = String(optsObj.cardId || config.cardId || badgeState.cardId || 'default_card');
      } else {
        cardId = String(cardIdOrOpts || config.cardId || badgeState.cardId || 'default_card');
        optsObj = cloneShallow(uOpts || {});
      }
      var authGate = guardCommunityAuth(optsObj, { stage: 'update', cardId: cardId });
      if (authGate.blocked) return Promise.resolve(authGate.result);
      var blocked = guardAutoUpdateGate(cardId, optsObj);
      if (blocked) return Promise.resolve(blocked);
      var signal = optsObj.signal || null;
      return checkUpdate(cardId, optsObj).then(function (checkRes) {
        if (!checkRes.ok || !checkRes.hasUpdate) return checkRes;
        var pendingUpdates = (Array.isArray(checkRes.updates) ? checkRes.updates : []).filter(function (u) {
          return Boolean(u) && !isBinaryArtifactAsset(u.assetId, u);
        });
        if (!pendingUpdates.length) {
          updateBadge({
            hasUpdate: false,
            count: 0,
            status: 'up_to_date',
            cardId: cardId,
            latestVersion: checkRes.latestVersion
          });
          return {
            ok: true,
            cardId: cardId,
            version: checkRes.latestVersion,
            skipped: true,
            skippedReason: 'binary_artifact',
            results: []
          };
        }
        var results = [];
        var abortedRes = null;
        var chain = Promise.resolve();
        pendingUpdates.forEach(function (u) {
          chain = chain.then(function () {
            if (abortedRes) return;
            if (signal && signal.aborted) {
              abortedRes = {
                ok: false,
                aborted: true,
                cardId: cardId,
                reason: String(signal.reason || 'ABORTED'),
                error: 'ABORTED',
                results: results
              };
              return;
            }
            return downloadSingleAsset(cardId, u.assetId, {
              channel: checkRes.channel,
              version: u.remoteVersion,
              sha256: u.sha256,
              path: u.path,
              sources: optsObj.sources || config.sources,
              fetch: optsObj.fetch,
              headers: optsObj.headers,
              auth: optsObj.auth,
              requireAuth: optsObj.requireAuth,
              raceTimeoutMs: optsObj.raceTimeoutMs,
              signal: signal
            }).then(function (r) {
              results.push(r);
              if (r && r.aborted) {
                abortedRes = {
                  ok: false,
                  aborted: true,
                  cardId: cardId,
                  reason: r.reason || 'ABORTED',
                  error: 'ABORTED',
                  results: results
                };
              }
            });
          });
        });
        return chain.then(function () {
          if (abortedRes) return abortedRes;
          var allOk = results.every(function (r) { return r && r.ok; });
          updateBadge({
            hasUpdate: !allOk,
            count: results.filter(function (r) { return !r || !r.ok; }).length,
            status: allOk ? 'up_to_date' : 'partial_error',
            cardId: cardId,
            latestVersion: checkRes.latestVersion
          });
          if (!allOk) {
            var firstFail = null;
            for (var fi = 0; fi < results.length; fi++) {
              if (!results[fi] || !results[fi].ok) {
                firstFail = results[fi];
                break;
              }
            }
            var failAssetId = (firstFail && firstFail.assetId) || 'unknown_asset';
            var failSubErr = (firstFail && Array.isArray(firstFail.errors) && firstFail.errors.length) ? firstFail.errors[0] : null;
            var failHttpStatus = (firstFail && firstFail.httpStatus) || (failSubErr && failSubErr.httpStatus) || 0;
            var failErrText = (firstFail && firstFail.error) || (failSubErr && failSubErr.error) || 'UNKNOWN_ERROR';
            if (firstFail && firstFail.error && failSubErr && failSubErr.error && firstFail.error !== failSubErr.error) {
              failErrText = firstFail.error + ' (' + failSubErr.error + ')';
            }
            if (failHttpStatus && String(failErrText).indexOf('HTTP_' + failHttpStatus) < 0) {
              failErrText += ', HTTP_' + failHttpStatus;
            }
            return {
              ok: false,
              cardId: cardId,
              version: checkRes.latestVersion,
              failedAssetId: failAssetId,
              httpStatus: failHttpStatus,
              error: (firstFail && firstFail.error) || 'APPLY_FAILED',
              reason: 'APPLY_FAILED [' + failAssetId + ']: ' + failErrText,
              results: results
            };
          }
          return { ok: allOk, cardId: cardId, version: checkRes.latestVersion, results: results };
        });
      });
    }

    function pickPrimaryMeta(list) {
      if (!Array.isArray(list) || !list.length) return null;
      var best = null;
      for (var i = 0; i < list.length; i++) {
        var m = list[i];
        if (!m) continue;
        if (!best) { best = m; continue; }
        var mHasActive = Boolean(m.activeSlot);
        var bHasActive = Boolean(best.activeSlot);
        if (mHasActive && !bHasActive) { best = m; continue; }
        if (mHasActive === bHasActive && (m.updatedAt || 0) > (best.updatedAt || 0)) {
          best = m;
        }
      }
      return best;
    }

    function resolveCachedManifestMeta(cardId) {
      var cid = cardId || config.cardId || badgeState.cardId || '';
      var ch = config.channel || 'stable';
      var directPromise = cid
        ? getStorage().get('manifests', makeManifestKey(cid, ch)).catch(function () { return null; })
        : Promise.resolve(null);
      return directPromise.then(function (rec) {
        if (rec) return extractManifestMeta(rec.manifest || rec);
        return getStorage().getAll('manifests').then(function (all) {
          var list = Array.isArray(all) ? all : [];
          if (cid) list = list.filter(function (m) { return m && m.cardId === cid; });
          if (!list.length) return lastManifestMetaByCard[cid] || extractManifestMeta(null);
          list.sort(function (a, b) { return (b.fetchedAt || 0) - (a.fetchedAt || 0); });
          return extractManifestMeta(list[0].manifest || list[0]);
        }).catch(function () {
          return lastManifestMetaByCard[cid] || extractManifestMeta(null);
        });
      });
    }

    function getStatus(cardIdOrOpts, assetId) {
      var scope = resolveScopeArgs(cardIdOrOpts, assetId);
      var cId = scope.cardId;
      var aId = scope.assetId;
      var modeState = getModeState();
      if (cId && aId) {
        return Promise.all([
          getStorage().get('meta', makeAssetKey(cId, aId)),
          resolveCachedManifestMeta(cId)
        ]).then(function (pair) {
          var meta = pair[0];
          var mMeta = pair[1];
          var list = meta ? [meta] : [];
          var safe = Boolean(
            isSafeModeSync(cId, aId) ||
            (meta && (meta.safeMode === true || (meta.crashCount || 0) >= config.crashThreshold))
          );
          return {
            coreVersion: CORE_VERSION,
            storageKind: getStorage().kind,
            safeMode: safe,
            mode: modeState.mode,
            manualConfirmRequired: modeState.manualConfirmRequired,
            allowAutoUpdateOptIn: modeState.allowAutoUpdateOptIn,
            badge: cloneShallow(badgeState),
            activeVersion: meta ? (meta.activeVersion || '') : '',
            activeSlot: meta ? (meta.activeSlot || '') : '',
            prevSlot: meta ? (meta.rollbackSlot || '') : '',
            assets: list,
            cardId: cId,
            assetId: aId,
            meta: meta,
            changelog: mMeta.changelog,
            plainNotes: mMeta.plainNotes,
            defaults: mMeta.defaults,
            sysWbManifest: mMeta.sysWbManifest,
            sysRxManifest: mMeta.sysRxManifest
          };
        });
      }
      return Promise.all([
        getStorage().getAll('meta'),
        resolveCachedManifestMeta(cId)
      ]).then(function (pair) {
        var list = pair[0];
        var mMeta = pair[1];
        var filtered = cId ? list.filter(function (m) { return m.cardId === cId; }) : list;
        var primary = pickPrimaryMeta(filtered);
        var metaSafe = filtered.some(function (m) {
          return Boolean(m && (m.safeMode === true || (m.crashCount || 0) >= config.crashThreshold));
        });
        return {
          coreVersion: CORE_VERSION,
          storageKind: getStorage().kind,
          safeMode: Boolean(isSafeModeSync(cId) || metaSafe),
          mode: modeState.mode,
          manualConfirmRequired: modeState.manualConfirmRequired,
          allowAutoUpdateOptIn: modeState.allowAutoUpdateOptIn,
          badge: cloneShallow(badgeState),
          activeVersion: primary ? (primary.activeVersion || '') : '',
          activeSlot: primary ? (primary.activeSlot || '') : '',
          prevSlot: primary ? (primary.rollbackSlot || '') : '',
          assets: filtered,
          changelog: mMeta.changelog,
          plainNotes: mMeta.plainNotes,
          defaults: mMeta.defaults,
          sysWbManifest: mMeta.sysWbManifest,
          sysRxManifest: mMeta.sysRxManifest
        };
      });
    }

    // Backups API (NoahOTA_DB v2 backups store, max 3 newest per cardId)
    var lastBackupTs = 0;
    var backupSeq = 0;

    function resolveMigrator() {
      if (attachedMigrator) return attachedMigrator;
      try {
        if (host && host.NoahOTAMigrator) return host.NoahOTAMigrator;
      } catch (_) {}
      return null;
    }

    function attachMigrator(migratorInstance) {
      attachedMigrator = migratorInstance || null;
      if (attachedMigrator && typeof attachedMigrator.setStorage === 'function') {
        try { attachedMigrator.setStorage(getStorage()); } catch (_) {}
      }
      return attachedMigrator;
    }

    function listBackupsInternal(cardId) {
      return getStorage().getAll('backups').then(function (all) {
        var list = Array.isArray(all) ? all : [];
        if (cardId) {
          var cid = String(cardId);
          list = list.filter(function (b) { return b && b.cardId === cid; });
        }
        list.sort(function (a, b) { return (b.ts || 0) - (a.ts || 0); });
        return list;
      });
    }

    function pruneBackupsInternal(cardId, maxKeep) {
      var cid = String(cardId || config.cardId || 'default_card');
      var limit = Math.max(1, Number(maxKeep) || config.maxBackups || DEFAULT_MAX_BACKUPS);
      return listBackupsInternal(cid).then(function (sorted) {
        if (sorted.length <= limit) {
          return { ok: true, cardId: cid, kept: sorted.length, deletedIds: [] };
        }
        var toDelete = sorted.slice(limit);
        var deletedIds = toDelete.map(function (b) { return b.id; });
        return Promise.all(deletedIds.map(function (id) {
          return getStorage().del('backups', id);
        })).then(function () {
          return { ok: true, cardId: cid, kept: limit, deletedIds: deletedIds };
        });
      });
    }

    function saveBackupInternal(cardId, payload, reason, bOpts) {
      var o = bOpts || {};
      var cid = String(cardId || config.cardId || 'default_card');
      var now = typeof o.ts === 'number' ? o.ts : Date.now();
      if (now <= lastBackupTs) now = lastBackupTs + 1;
      lastBackupTs = now;
      var id = o.id || (cid + '::' + now + '::' + (++backupSeq));
      var clonedPayload = payload;
      try { clonedPayload = JSON.parse(JSON.stringify(payload)); } catch (_) {}
      var size = 0;
      try { size = JSON.stringify(clonedPayload).length; } catch (_) {}
      var rec = {
        id: id,
        cardId: cid,
        ts: now,
        reason: String(reason || 'manual'),
        version: String(o.version || ''),
        size: size,
        payload: clonedPayload
      };
      var limit = Math.max(1, Number(o.maxBackups) || config.maxBackups || DEFAULT_MAX_BACKUPS);
      return getStorage().put('backups', rec).then(function () {
        return pruneBackupsInternal(cid, limit).then(function (pRes) {
          return {
            ok: true,
            backup: rec,
            prunedIds: pRes.deletedIds,
            total: pRes.kept,
            maxBackups: limit
          };
        });
      });
    }

    function restoreBackupInternal(cardId, backupId, rOpts) {
      var cid = cardId ? String(cardId) : '';
      var fetchP = backupId
        ? getStorage().get('backups', String(backupId))
        : listBackupsInternal(cid).then(function (list) { return list.length ? list[0] : null; });
      return fetchP.then(function (rec) {
        if (!rec || (cid && rec.cardId !== cid)) {
          return { ok: false, cardId: cid, backupId: backupId || '', reason: 'BACKUP_NOT_FOUND' };
        }
        var payloadCopy = rec.payload;
        try { payloadCopy = JSON.parse(JSON.stringify(rec.payload)); } catch (_) {}
        if (rOpts && typeof rOpts.apply === 'function') {
          var mig = resolveMigrator();
          if (mig && typeof mig.enqueueCommit === 'function') {
            return mig.enqueueCommit(function () { return rOpts.apply(payloadCopy, rec); }, rOpts).then(function (cRes) {
              return {
                ok: Boolean(cRes && cRes.ok),
                cardId: rec.cardId,
                backupId: rec.id,
                ts: rec.ts,
                reason: rec.reason,
                version: rec.version || '',
                payload: payloadCopy,
                commit: cRes
              };
            });
          }
          return Promise.resolve(rOpts.apply(payloadCopy, rec)).then(function (applied) {
            return {
              ok: true,
              cardId: rec.cardId,
              backupId: rec.id,
              ts: rec.ts,
              reason: rec.reason,
              version: rec.version || '',
              payload: payloadCopy,
              result: applied
            };
          });
        }
        return {
          ok: true,
          cardId: rec.cardId,
          backupId: rec.id,
          ts: rec.ts,
          reason: rec.reason,
          version: rec.version || '',
          payload: payloadCopy
        };
      });
    }

    var backupsApi = {
      save: function (cardId, payload, reason, bOpts) {
        var mig = resolveMigrator();
        if (mig && typeof mig.saveBackup === 'function') {
          var o = cloneShallow(bOpts || {});
          if (!o.storage) o.storage = getStorage();
          return mig.saveBackup(cardId || config.cardId || 'default_card', payload, reason, o);
        }
        return saveBackupInternal(cardId, payload, reason, bOpts);
      },
      list: function (cardId) {
        var mig = resolveMigrator();
        if (mig && typeof mig.listBackups === 'function') {
          return mig.listBackups(cardId, { storage: getStorage() });
        }
        return listBackupsInternal(cardId);
      },
      restore: function (cardId, backupId, rOpts) {
        var mig = resolveMigrator();
        if (mig && typeof mig.restoreBackup === 'function') {
          var o = cloneShallow(rOpts || {});
          if (!o.storage) o.storage = getStorage();
          return mig.restoreBackup(cardId, backupId, o);
        }
        return restoreBackupInternal(cardId, backupId, rOpts);
      },
      prune: function (cardId, maxKeep) {
        var mig = resolveMigrator();
        if (mig && typeof mig.pruneBackups === 'function') {
          return mig.pruneBackups(cardId || config.cardId || 'default_card', maxKeep || config.maxBackups, { storage: getStorage() });
        }
        return pruneBackupsInternal(cardId, maxKeep);
      }
    };

    // Local Package Importer Integration (PNG + 4 JSON formats, non-auto gate + pre-write backup)
    function resolveLocalImporter(callOpts) {
      if (callOpts && callOpts.importer) return callOpts.importer;
      if (config.importer) return config.importer;
      try {
        if (host && host.NoahLocalCardImporter) return host.NoahLocalCardImporter;
      } catch (_) {}
      try {
        if (typeof require === 'function') {
          var mod = require('./local_card_importer.js');
          if (mod) return mod;
        }
      } catch (_) {}
      return null;
    }

    function resolveOtaAdapter(callOpts) {
      if (callOpts && callOpts.adapter) return callOpts.adapter;
      if (config.adapter) return config.adapter;
      try {
        if (host && host.NoahOTAAdapter) return host.NoahOTAAdapter;
      } catch (_) {}
      try {
        if (typeof require === 'function') {
          var mod = require('./th_api_adapter.js');
          if (mod) return mod;
        }
      } catch (_) {}
      return null;
    }

    function toEntryArray(raw) {
      if (Array.isArray(raw)) return raw;
      if (raw && typeof raw === 'object') {
        if (Array.isArray(raw.entries)) return raw.entries;
        if (raw.entries && typeof raw.entries === 'object') {
          var eKeys = Object.keys(raw.entries);
          var eOut = [];
          for (var i = 0; i < eKeys.length; i++) eOut.push(raw.entries[eKeys[i]]);
          return eOut;
        }
      }
      return [];
    }

    function extractLocalPackageParts(parsed) {
      var p = (parsed && typeof parsed === 'object') ? parsed : {};
      var wbEntries = [];
      if (Array.isArray(p.worldbookEntries)) wbEntries = p.worldbookEntries;
      else if (Array.isArray(p.worldbook)) wbEntries = p.worldbook;
      else if (p.worldbook && typeof p.worldbook === 'object') wbEntries = toEntryArray(p.worldbook);
      else if (p.character_book) wbEntries = toEntryArray(p.character_book);
      else if (p.data && p.data.character_book) wbEntries = toEntryArray(p.data.character_book);
      else if (p.card && p.card.character_book) wbEntries = toEntryArray(p.card.character_book);
      else if (p.card && p.card.data && p.card.data.character_book) wbEntries = toEntryArray(p.card.data.character_book);
      else if ((p.kind === 'worldbook' || p.format === 'worldbook' || p.type === 'worldbook') && p.entries) {
        wbEntries = toEntryArray(p);
      }

      var rxEntries = [];
      if (Array.isArray(p.regexes)) rxEntries = p.regexes;
      else if (Array.isArray(p.regexScripts)) rxEntries = p.regexScripts;
      else if (Array.isArray(p.tavernRegexes)) rxEntries = p.tavernRegexes;
      else if (Array.isArray(p.regex)) rxEntries = p.regex;
      else if (p.extensions && Array.isArray(p.extensions.regex_scripts)) rxEntries = p.extensions.regex_scripts;
      else if (p.data && p.data.extensions && Array.isArray(p.data.extensions.regex_scripts)) rxEntries = p.data.extensions.regex_scripts;
      else if (p.card && p.card.extensions && Array.isArray(p.card.extensions.regex_scripts)) rxEntries = p.card.extensions.regex_scripts;
      else if (p.card && p.card.data && p.card.data.extensions && Array.isArray(p.card.data.extensions.regex_scripts)) rxEntries = p.card.data.extensions.regex_scripts;

      return {
        worldbookEntries: wbEntries,
        regexes: rxEntries,
        format: String(p.format || p.kind || p.type || 'unknown'),
        version: String(p.version || (p.meta && p.meta.version) || (p.card && p.card.data && p.card.data.character_version) || ''),
        cardId: String(p.cardId || (p.meta && p.meta.cardId) || ''),
        sysWbManifest: p.sysWbManifest || p.sys_wb_manifest || (p.baseManifest && p.baseManifest.sysWbManifest) || null,
        sysRxManifest: p.sysRxManifest || p.sys_rx_manifest || (p.baseManifest && p.baseManifest.sysRxManifest) || null,
        baseManifest: p.baseManifest || null
      };
    }

    function isBinaryInput(input) {
      if (!input) return false;
      if (typeof Uint8Array !== 'undefined' && input instanceof Uint8Array) return true;
      if (typeof ArrayBuffer !== 'undefined') {
        if (input instanceof ArrayBuffer) return true;
        if (ArrayBuffer.isView && ArrayBuffer.isView(input)) return true;
      }
      if (typeof Buffer !== 'undefined' && Buffer.isBuffer && Buffer.isBuffer(input)) return true;
      return false;
    }

    function invokeImporter(importer, input, callOpts) {
      return Promise.resolve().then(function () {
        if (typeof importer === 'function') return importer(input, callOpts);
        if (typeof importer.parseLocalInput === 'function') return importer.parseLocalInput(input, callOpts);
        if (typeof importer.parsePackage === 'function') return importer.parsePackage(input, callOpts);
        if (typeof importer.importPackage === 'function') return importer.importPackage(input, callOpts);
        if (typeof importer.parseLocalPackage === 'function') return importer.parseLocalPackage(input, callOpts);
        if (typeof importer.parseInput === 'function') return importer.parseInput(input, callOpts);
        if (typeof importer.parse === 'function') return importer.parse(input, callOpts);
        if (isBinaryInput(input)) {
          if (typeof importer.parsePngCard === 'function') return importer.parsePngCard(input, callOpts);
          if (typeof importer.parseJsonPayload === 'function') return importer.parseJsonPayload(input, callOpts);
        } else {
          if (typeof importer.parseJsonPayload === 'function') return importer.parseJsonPayload(input, callOpts);
          if (typeof importer.parsePngCard === 'function') return importer.parsePngCard(input, callOpts);
        }
        throw new Error('LOCAL_IMPORTER_INVALID_INTERFACE');
      });
    }

    function applyLocalPackage(input, callOpts) {
      var o = cloneShallow(callOpts || {});
      var isConfirmed = Boolean(o.manualConfirm === true || o.userConfirmed === true);
      var isDryRun = !isConfirmed || o.dryRun === true;
      var importer = resolveLocalImporter(o);

      if (!importer) {
        return Promise.resolve({
          ok: false,
          applied: false,
          dryRun: isDryRun,
          manualConfirmRequired: !isConfirmed,
          error: 'LOCAL_IMPORTER_UNAVAILABLE',
          reason: '未找到本地更新包解析器（NoahLocalCardImporter）'
        });
      }

      return invokeImporter(importer, input, o).then(function (parsed) {
        if (!parsed || typeof parsed !== 'object' || parsed.ok === false) {
          return {
            ok: false,
            applied: false,
            dryRun: isDryRun,
            manualConfirmRequired: !isConfirmed,
            error: (parsed && parsed.error) || 'LOCAL_PACKAGE_PARSE_FAILED',
            reason: (parsed && (parsed.reason || parsed.error)) || '本地更新包解析失败',
            parsed: parsed || null
          };
        }

        var parts = extractLocalPackageParts(parsed);
        var cardId = String(o.cardId || parts.cardId || config.cardId || badgeState.cardId || 'default_card');
        var pkgVersion = String(o.version || parts.version || '');
        var adapter = resolveOtaAdapter(o);

        return resolveCachedManifestMeta(cardId).then(function (cachedMeta) {
          var wbManifest = o.sysWbManifest || o.baseManifest || parts.sysWbManifest || parts.baseManifest || (cachedMeta && cachedMeta.sysWbManifest) || null;
          var rxManifest = o.sysRxManifest || o.baseManifest || parts.sysRxManifest || parts.baseManifest || (cachedMeta && cachedMeta.sysRxManifest) || null;

          if (isDryRun) {
            var wbPreviewP = (parts.worldbookEntries.length && adapter && typeof adapter.applyWorldbookMerge === 'function')
              ? Promise.resolve(adapter.applyWorldbookMerge({
                  host: o.host || host,
                  thApi: o.thApi,
                  characterTarget: o.characterTarget || 'current',
                  worldbookName: o.worldbookName,
                  baseManifest: wbManifest,
                  remoteEntries: parts.worldbookEntries,
                  dryRun: true
                })).catch(function (err) {
                  return { ok: false, applied: false, dryRun: true, error: err && err.message ? err.message : String(err) };
                })
              : Promise.resolve(null);

            var rxPreviewP = (parts.regexes.length && adapter && typeof adapter.applyRegexMerge === 'function')
              ? Promise.resolve(adapter.applyRegexMerge({
                  host: o.host || host,
                  thApi: o.thApi,
                  regexFilter: o.regexFilter,
                  regexWriteOption: o.regexWriteOption,
                  baseManifest: rxManifest,
                  remoteRegexes: parts.regexes,
                  dryRun: true
                })).catch(function (err) {
                  return { ok: false, applied: false, dryRun: true, error: err && err.message ? err.message : String(err) };
                })
              : Promise.resolve(null);

            return Promise.all([wbPreviewP, rxPreviewP]).then(function (pair) {
              var previewOut = {
                ok: true,
                applied: false,
                dryRun: true,
                manualConfirmRequired: !isConfirmed,
                awaitingManualConfirm: !isConfirmed,
                cardId: cardId,
                version: pkgVersion,
                format: parts.format,
                parsed: parsed,
                preview: {
                  worldbookCount: parts.worldbookEntries.length,
                  regexCount: parts.regexes.length,
                  worldbook: pair[0],
                  regex: pair[1]
                }
              };
              emit(EVENTS.STATUS, {
                stage: 'local_package_preview',
                cardId: cardId,
                version: pkgVersion,
                format: parts.format,
                dryRun: true,
                manualConfirmRequired: !isConfirmed,
                worldbookCount: parts.worldbookEntries.length,
                regexCount: parts.regexes.length
              });
              return previewOut;
            });
          }

          var snapshotPayload = o.backupPayload !== undefined ? o.backupPayload : {
            source: 'local_package',
            format: parts.format,
            version: pkgVersion,
            worldbookCount: parts.worldbookEntries.length,
            regexCount: parts.regexes.length,
            ts: Date.now()
          };

          return backupsApi.save(cardId, snapshotPayload, o.backupReason || 'pre_local_package_apply', {
            version: pkgVersion
          }).then(function (backupRes) {
            var wbApplyP = Promise.resolve(null);
            if (parts.worldbookEntries.length) {
              if (adapter && typeof adapter.applyWorldbookMerge === 'function') {
                wbApplyP = Promise.resolve(adapter.applyWorldbookMerge({
                  host: o.host || host,
                  thApi: o.thApi,
                  characterTarget: o.characterTarget || 'current',
                  worldbookName: o.worldbookName,
                  baseManifest: wbManifest,
                  remoteEntries: parts.worldbookEntries,
                  dryRun: false
                })).catch(function (err) {
                  return { ok: false, applied: false, dryRun: false, error: err && err.message ? err.message : String(err) };
                });
              } else {
                wbApplyP = Promise.resolve({ ok: false, applied: false, dryRun: false, error: 'ADAPTER_WORLDBOOK_UNAVAILABLE' });
              }
            }

            var rxApplyP = Promise.resolve(null);
            if (parts.regexes.length) {
              if (adapter && typeof adapter.applyRegexMerge === 'function') {
                rxApplyP = Promise.resolve(adapter.applyRegexMerge({
                  host: o.host || host,
                  thApi: o.thApi,
                  regexFilter: o.regexFilter,
                  regexWriteOption: o.regexWriteOption,
                  baseManifest: rxManifest,
                  remoteRegexes: parts.regexes,
                  dryRun: false
                })).catch(function (err) {
                  return { ok: false, applied: false, dryRun: false, error: err && err.message ? err.message : String(err) };
                });
              } else {
                rxApplyP = Promise.resolve({ ok: false, applied: false, dryRun: false, error: 'ADAPTER_REGEX_UNAVAILABLE' });
              }
            }

            return Promise.all([wbApplyP, rxApplyP]).then(function (pair) {
              var wbRes = pair[0];
              var rxRes = pair[1];
              var wbOk = !wbRes || Boolean(wbRes.ok);
              var rxOk = !rxRes || Boolean(rxRes.ok);
              var overallOk = wbOk && rxOk;
              var anyApplied = Boolean((wbRes && wbRes.applied) || (rxRes && rxRes.applied));

              emit(EVENTS.STATUS, {
                stage: 'local_package_applied',
                ok: overallOk,
                applied: anyApplied,
                cardId: cardId,
                version: pkgVersion,
                format: parts.format,
                backupId: (backupRes && backupRes.backup && backupRes.backup.id) || ''
              });

              return {
                ok: overallOk,
                applied: anyApplied,
                dryRun: false,
                manualConfirmRequired: false,
                cardId: cardId,
                version: pkgVersion,
                format: parts.format,
                backup: backupRes,
                worldbook: wbRes,
                regex: rxRes,
                parsed: parsed
              };
            });
          });
        });
      }, function (err) {
        return {
          ok: false,
          applied: false,
          dryRun: isDryRun,
          manualConfirmRequired: !isConfirmed,
          error: err && err.message ? err.message : String(err),
          reason: '本地更新包处理异常：' + (err && err.message ? err.message : String(err))
        };
      });
    }

    function clearCache(cardId, assetId) {
      if (!cardId) return getStorage().clear();
      if (assetId) {
        return Promise.all([
          getStorage().del('meta', makeAssetKey(cardId, assetId)),
          getStorage().del('slots', makeAssetKey(cardId, assetId, 'A')),
          getStorage().del('slots', makeAssetKey(cardId, assetId, 'B'))
        ]);
      }
      return Promise.all([
        getStorage().getAll('meta'),
        getStorage().getAll('slots'),
        getStorage().getAll('manifests')
      ]).then(function (all) {
        var tasks = [];
        all[0].forEach(function (m) { if (m.cardId === cardId) tasks.push(getStorage().del('meta', m.id)); });
        all[1].forEach(function (s) { if (s.cardId === cardId) tasks.push(getStorage().del('slots', s.id)); });
        all[2].forEach(function (mf) { if (mf.cardId === cardId) tasks.push(getStorage().del('manifests', mf.id)); });
        return Promise.all(tasks);
      });
    }

    function configure(patch) {
      if (!patch || typeof patch !== 'object') return getConfig();
      if (patch.default_channel && !patch.channel) {
        config.channel = patch.default_channel;
      }
      if (typeof patch.allowAutoUpdateOptIn === 'boolean') {
        config.allowAutoUpdateOptIn = patch.allowAutoUpdateOptIn;
      }
      if (patch.migrator) {
        attachMigrator(patch.migrator);
      }
      if (patch.mode) {
        setMode(patch.mode, { allowAutoUpdateOptIn: config.allowAutoUpdateOptIn });
      }
      var keys = Object.keys(patch);
      for (var i = 0; i < keys.length; i++) {
        var k = keys[i];
        if (k === 'sources' && Array.isArray(patch.sources)) {
          config.sources = patch.sources.slice();
        } else if (k === 'builtinHashes' && patch.builtinHashes && typeof patch.builtinHashes === 'object' && !Array.isArray(patch.builtinHashes)) {
          config.builtinHashes = cloneShallow(patch.builtinHashes);
        } else if (k === 'storage' && patch.storage) {
          storage = patch.storage;
          if (attachedMigrator && typeof attachedMigrator.setStorage === 'function') {
            try { attachedMigrator.setStorage(storage); } catch (_) {}
          }
        } else if (Object.prototype.hasOwnProperty.call(config, k)) {
          config[k] = patch[k];
        }
      }
      return getConfig();
    }

    function getConfig() {
      var modeState = getModeState();
      return {
        dbName: config.dbName,
        dbVersion: config.dbVersion,
        cardId: config.cardId,
        channel: config.channel,
        default_channel: config.channel,
        mode: modeState.mode,
        manualConfirmRequired: modeState.manualConfirmRequired,
        allowAutoUpdateOptIn: modeState.allowAutoUpdateOptIn,
        maxBackups: config.maxBackups,
        sources: config.sources.slice(),
        builtinHashes: cloneShallow(config.builtinHashes),
        maxRaceSources: config.maxRaceSources,
        requestTimeoutMs: config.requestTimeoutMs,
        raceTimeoutMs: config.raceTimeoutMs,
        crashThreshold: config.crashThreshold,
        requireSha256: config.requireSha256,
        requireAuth: config.requireAuth,
        allowDowngrade: config.allowDowngrade
      };
    }

    // Replay any pending boot_shell events buffered before core loaded
    function flushPendingEvents() {
      try {
        var pending = host.__NOAH_OTA_PENDING_EVENTS__;
        if (Array.isArray(pending) && pending.length) {
          var copy = pending.slice();
          host.__NOAH_OTA_PENDING_EVENTS__ = [];
          for (var i = 0; i < copy.length; i++) {
            emit(copy[i].event || EVENTS.STATUS, copy[i]);
          }
        }
      } catch (_) {}
    }

    var api = {
      version: CORE_VERSION,
      EVENTS: EVENTS,
      VALID_MODES: VALID_MODES.slice(),
      DEFAULT_OTA_SOURCES: DEFAULT_OTA_SOURCES.slice(),
      host: host,
      resolveHost: resolveHost,
      compareVersions: compareVersions,
      rewriteUrlWithMirror: rewriteUrlWithMirror,
      configure: configure,
      getConfig: getConfig,
      setMode: setMode,
      getMode: getMode,
      getModeState: getModeState,
      on: on,
      off: off,
      once: once,
      emit: emit,
      raceFetch: raceFetch,
      abortInFlight: abortInFlight,
      destroy: destroy,
      sha256: sha256,
      verifySha256: verifySha256,
      readActiveSlot: readActiveSlot,
      commitSlot: commitSlot,
      switchSlot: switchSlot,
      rollback: rollback,
      reportBootResult: reportBootResult,
      isSafeModeSync: isSafeModeSync,
      isSafeMode: isSafeMode,
      enterSafeMode: enterSafeMode,
      exitSafeMode: exitSafeMode,
      checkUpdate: checkUpdate,
      fetchManifestWithFallback: fetchManifestWithFallback,
      downloadAndApply: downloadAndApply,
      applyUpdate: downloadAndApply,
      updateCard: updateCard,
      applyLocalPackage: applyLocalPackage,
      getAuthStatus: getAuthStatus,
      getStatus: getStatus,
      getBadgeState: function () { return cloneShallow(badgeState); },
      listAssets: function (cardId) {
        return getStorage().getAll('meta').then(function (all) {
          return cardId ? all.filter(function (m) { return m.cardId === cardId; }) : all;
        });
      },
      clearCache: clearCache,
      flushPendingEvents: flushPendingEvents,
      backups: backupsApi,
      attachMigrator: attachMigrator,
      getStorage: getStorage,
      createInstance: createUpdaterCore,
      createMemoryStorage: createMemoryStorage
    };

    Object.defineProperty(api, 'migrator', {
      enumerable: true,
      configurable: true,
      get: function () { return resolveMigrator(); },
      set: function (val) { attachMigrator(val); }
    });

    Object.defineProperty(api, 'manualConfirmRequired', {
      enumerable: true,
      configurable: true,
      get: function () { return getModeState().manualConfirmRequired; }
    });

    Object.defineProperty(api, 'activeControllers', {
      enumerable: true,
      configurable: true,
      get: function () { return activeControllers; }
    });

    return api;
  }

  var host = resolveHost();
  var singleton = (host.NoahOTA && host.NoahOTA.version === CORE_VERSION)
    ? host.NoahOTA
    : createUpdaterCore({ host: host });

  try { host.NoahOTA = singleton; } catch (_) {}
  singleton.flushPendingEvents();

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = singleton;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : this));
