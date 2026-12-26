;(function (root) {
  'use strict';

  var ADAPTER_VERSION = '2.1.0';

  var WB_READ_APIS = ['getCharWorldbookNames', 'getWorldbook'];
  var WB_WRITE_APIS = ['replaceWorldbook', 'updateWorldbookWith', 'createWorldbookEntries'];
  var RX_READ_APIS = ['getTavernRegexes'];
  var RX_WRITE_APIS = ['replaceTavernRegexes', 'updateTavernRegexesWith'];
  var ALL_PROBE_APIS = WB_READ_APIS.concat(WB_WRITE_APIS, RX_READ_APIS, RX_WRITE_APIS);

  var INTERNAL_META_KEYS = {
    initVarProtected: true,
    orphanModified: true,
    __otaMeta: true
  };

  // =========================================================================
  // 1. 宿主机探测链（window.top -> window.parent -> window -> globalThis）
  // =========================================================================

  function collectHostChain(explicitHost) {
    var list = [];
    function pushUnique(obj) {
      if (!obj || typeof obj !== 'object') return;
      for (var i = 0; i < list.length; i++) {
        if (list[i] === obj) return;
      }
      list.push(obj);
    }
    if (explicitHost) pushUnique(explicitHost);
    try { if (typeof window !== 'undefined' && window.top) pushUnique(window.top); } catch (_) {}
    try { if (typeof window !== 'undefined' && window.parent) pushUnique(window.parent); } catch (_) {}
    try { if (typeof window !== 'undefined') pushUnique(window); } catch (_) {}
    if (typeof globalThis !== 'undefined') pushUnique(globalThis);
    if (root) pushUnique(root);
    return list;
  }

  function resolveHost(explicitHost) {
    var chain = collectHostChain(explicitHost);
    for (var i = 0; i < chain.length; i++) {
      try {
        if (chain[i] && typeof chain[i] === 'object' && chain[i].Object) {
          return chain[i];
        }
      } catch (_) {}
    }
    return explicitHost || root || {};
  }

  // =========================================================================
  // 2. 基础工具函数（纯 ES5）
  // =========================================================================

  function isFunction(x) {
    return typeof x === 'function';
  }

  function isPlainObject(x) {
    return Boolean(x) && typeof x === 'object' && !Array.isArray(x);
  }

  function deepClone(val) {
    if (val === null || val === undefined || typeof val !== 'object') {
      return val;
    }
    if (Array.isArray(val)) {
      var arr = [];
      for (var i = 0; i < val.length; i++) {
        arr.push(deepClone(val[i]));
      }
      return arr;
    }
    var out = {};
    var keys = Object.keys(val);
    for (var j = 0; j < keys.length; j++) {
      var k = keys[j];
      out[k] = deepClone(val[k]);
    }
    return out;
  }

  function stripInternalMeta(entry) {
    if (!isPlainObject(entry)) return entry;
    var out = {};
    var keys = Object.keys(entry);
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      if (!INTERNAL_META_KEYS[k]) {
        out[k] = deepClone(entry[k]);
      }
    }
    return out;
  }

  function stableStringify(val) {
    if (val === null) return 'null';
    var t = typeof val;
    if (t === 'number') return isFinite(val) ? String(val) : 'null';
    if (t === 'boolean') return val ? 'true' : 'false';
    if (t === 'string') return JSON.stringify(val);
    if (t === 'undefined' || t === 'function') return 'null';
    if (Array.isArray(val)) {
      var items = [];
      for (var i = 0; i < val.length; i++) {
        items.push(stableStringify(val[i]));
      }
      return '[' + items.join(',') + ']';
    }
    var keys = Object.keys(val).sort();
    var pairs = [];
    for (var j = 0; j < keys.length; j++) {
      var k = keys[j];
      if (INTERNAL_META_KEYS[k]) continue;
      if (val[k] === undefined || typeof val[k] === 'function') continue;
      pairs.push(JSON.stringify(k) + ':' + stableStringify(val[k]));
    }
    return '{' + pairs.join(',') + '}';
  }

  function toErrorMessage(err) {
    if (!err) return '未知错误';
    if (typeof err === 'string') return err;
    if (err.message) return String(err.message);
    return String(err);
  }

  // =========================================================================
  // 3. SHA-256（优先注入 hashFn -> P.NoahOTA.sha256 -> 内置纯 JS SHA-256）
  // =========================================================================

  function toUtf8Bytes(input) {
    if (typeof Uint8Array !== 'undefined' && input instanceof Uint8Array) return input;
    if (typeof ArrayBuffer !== 'undefined' && input instanceof ArrayBuffer) return new Uint8Array(input);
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
    return typeof Uint8Array !== 'undefined' ? new Uint8Array(bytes) : bytes;
  }

  function bytesToHex(bytes) {
    var hex = '';
    for (var i = 0; i < bytes.length; i++) {
      var h = (bytes[i] & 0xff).toString(16);
      hex += h.length === 1 ? '0' + h : h;
    }
    return hex;
  }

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

  function sha256PureJs(input) {
    var bytes = toUtf8Bytes(input);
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

  function normalizeHash(val) {
    return String(val == null ? '' : val).toLowerCase().trim();
  }

  // =========================================================================
  // 4. [InitVar] 硬保护检测 & 条目身份识别
  // =========================================================================

  function containsInitVarToken(text) {
    if (text == null) return false;
    return /\[initvar\]/i.test(String(text));
  }

  function isInitVarEntry(entry) {
    if (!isPlainObject(entry)) return false;
    if (containsInitVarToken(entry.name) || containsInitVarToken(entry.comment)) {
      return true;
    }
    var keySources = [];
    if (Array.isArray(entry.keys)) keySources.push(entry.keys);
    if (Array.isArray(entry.key)) keySources.push(entry.key);
    if (Array.isArray(entry.keysecondary)) keySources.push(entry.keysecondary);
    if (isPlainObject(entry.strategy) && Array.isArray(entry.strategy.keys)) {
      keySources.push(entry.strategy.keys);
    }
    for (var i = 0; i < keySources.length; i++) {
      var arr = keySources[i];
      for (var j = 0; j < arr.length; j++) {
        if (containsInitVarToken(arr[j])) return true;
      }
    }
    return false;
  }

  function getWorldbookEntryIdentity(entry) {
    var uid = (entry && entry.uid !== undefined && entry.uid !== null && String(entry.uid) !== '')
      ? String(entry.uid)
      : '';
    var name = '';
    if (entry) {
      if (entry.name !== undefined && entry.name !== null && String(entry.name) !== '') {
        name = String(entry.name);
      } else if (entry.comment !== undefined && entry.comment !== null && String(entry.comment) !== '') {
        name = String(entry.comment);
      }
    }
    return {
      uid: uid,
      name: name,
      primaryKey: uid || name
    };
  }

  function getRegexEntryIdentity(entry) {
    var id = '';
    if (entry) {
      if (entry.id !== undefined && entry.id !== null && String(entry.id) !== '') {
        id = String(entry.id);
      } else if (entry.uid !== undefined && entry.uid !== null && String(entry.uid) !== '') {
        id = String(entry.uid);
      }
    }
    var name = '';
    if (entry) {
      if (entry.script_name !== undefined && entry.script_name !== null && String(entry.script_name) !== '') {
        name = String(entry.script_name);
      } else if (entry.scriptName !== undefined && entry.scriptName !== null && String(entry.scriptName) !== '') {
        name = String(entry.scriptName);
      } else if (entry.name !== undefined && entry.name !== null && String(entry.name) !== '') {
        name = String(entry.name);
      }
    }
    return {
      uid: id,
      name: name,
      primaryKey: id || name
    };
  }

  function extractManifestMap(baseManifest, kind) {
    var raw = baseManifest;
    if (!isPlainObject(raw)) return Object.create(null);
    if (kind === 'worldbook' && isPlainObject(raw.sysWbManifest)) {
      raw = raw.sysWbManifest;
    } else if (kind === 'regex' && isPlainObject(raw.sysRxManifest)) {
      raw = raw.sysRxManifest;
    } else if (isPlainObject(raw.entries)) {
      raw = raw.entries;
    }
    var map = Object.create(null);
    var keys = Object.keys(raw);
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      var v = raw[k];
      if (typeof v === 'string') {
        map[k] = normalizeHash(v);
      } else if (isPlainObject(v) && typeof v.sha256 === 'string') {
        map[k] = normalizeHash(v.sha256);
      }
    }
    return map;
  }

  function lookupManifestHash(manifestMap, ident) {
    if (!manifestMap || !ident) return '';
    var candidates = [];
    if (ident.uid) {
      candidates.push(ident.uid);
      candidates.push('uid:' + ident.uid);
      candidates.push('id:' + ident.uid);
    }
    if (ident.name) {
      candidates.push(ident.name);
      candidates.push('name:' + ident.name);
    }
    for (var i = 0; i < candidates.length; i++) {
      var h = manifestMap[candidates[i]];
      if (h) return h;
    }
    return '';
  }

  // =========================================================================
  // 5. 适配器工厂
  // =========================================================================

  function createAdapter(initOpts) {
    var baseOpts = initOpts || {};

    function getHost(callOpts) {
      return resolveHost((callOpts && callOpts.host) || baseOpts.host);
    }

    function getApiBinding(apiName, callOpts) {
      var cOpts = callOpts || {};
      var explicitApi = cOpts.thApi || baseOpts.thApi;
      if (explicitApi && isFunction(explicitApi[apiName])) {
        return { fn: explicitApi[apiName], ctx: explicitApi };
      }
      var chain = collectHostChain(cOpts.host || baseOpts.host);
      for (var i = 0; i < chain.length; i++) {
        var h = chain[i];
        try {
          if (h.TavernHelper && isFunction(h.TavernHelper[apiName])) {
            return { fn: h.TavernHelper[apiName], ctx: h.TavernHelper };
          }
        } catch (_) {}
        try {
          if (isFunction(h[apiName])) {
            return { fn: h[apiName], ctx: h };
          }
        } catch (_) {}
      }
      return null;
    }

    function callApi(apiName, args, callOpts) {
      var binding = getApiBinding(apiName, callOpts);
      if (!binding) {
        return Promise.reject(new Error('TH_API_MISSING:' + apiName));
      }
      try {
        return Promise.resolve(binding.fn.apply(binding.ctx, args || []));
      } catch (err) {
        return Promise.reject(err);
      }
    }

    function probeVersions(callOpts) {
      var thVersion = '';
      var stVersion = '';
      var cOpts = callOpts || {};
      var explicitApi = cOpts.thApi || baseOpts.thApi;

      function tryExtractThVer(thObj) {
        if (!thObj || typeof thObj !== 'object') return '';
        try {
          if (isFunction(thObj.getTavernHelperVersion)) {
            var v = thObj.getTavernHelperVersion();
            if (typeof v === 'string' && v) return v;
            if (v && typeof v === 'object' && v.version) return String(v.version);
          }
        } catch (_) {}
        try {
          if (typeof thObj.version === 'string' && thObj.version) return thObj.version;
        } catch (_) {}
        return '';
      }

      if (explicitApi) {
        thVersion = tryExtractThVer(explicitApi);
      }

      var chain = collectHostChain(cOpts.host || baseOpts.host);
      for (var i = 0; i < chain.length; i++) {
        var h = chain[i];
        if (!thVersion) {
          try { thVersion = tryExtractThVer(h.TavernHelper); } catch (_) {}
        }
        if (!thVersion) {
          try {
            if (typeof h.TAVERN_HELPER_VERSION === 'string' && h.TAVERN_HELPER_VERSION) {
              thVersion = h.TAVERN_HELPER_VERSION;
            }
          } catch (_) {}
        }
        if (!stVersion) {
          try {
            if (h.SillyTavern) {
              if (typeof h.SillyTavern.version === 'string' && h.SillyTavern.version) {
                stVersion = h.SillyTavern.version;
              } else if (isFunction(h.SillyTavern.getContext)) {
                var ctx = h.SillyTavern.getContext();
                if (ctx && typeof ctx.version === 'string') stVersion = ctx.version;
              }
            }
          } catch (_) {}
        }
      }

      return { thVersion: thVersion, stVersion: stVersion };
    }

    // -----------------------------------------------------------------------
    // detectCapabilities()
    // -----------------------------------------------------------------------
    function detectCapabilities(callOpts) {
      try {
        var available = [];
        var missing = [];
        var hasMap = Object.create(null);

        for (var i = 0; i < ALL_PROBE_APIS.length; i++) {
          var name = ALL_PROBE_APIS[i];
          var found = Boolean(getApiBinding(name, callOpts));
          hasMap[name] = found;
          if (found) available.push(name);
          else missing.push(name);
        }

        var vers = probeVersions(callOpts);
        var wbCanRead = Boolean(hasMap.getCharWorldbookNames && hasMap.getWorldbook);
        var wbCanWrite = Boolean(hasMap.replaceWorldbook || hasMap.updateWorldbookWith || hasMap.createWorldbookEntries);
        var rxCanRead = Boolean(hasMap.getTavernRegexes);
        var rxCanWrite = Boolean(hasMap.replaceTavernRegexes || hasMap.updateTavernRegexesWith);

        var worldbookGate = !wbCanRead ? 'manual_only' : (wbCanWrite ? 'full' : 'read_only');
        var regexGate = !rxCanRead ? 'manual_only' : (rxCanWrite ? 'full' : 'read_only');

        var ok = (worldbookGate === 'full' && regexGate === 'full');
        var degraded = 'none';
        var reason = '';

        if (ok) {
          degraded = 'none';
          reason = '已检测到完整的酒馆助手世界书与正则读写接口，支持安全三方无损合并。';
        } else if (!wbCanRead && !rxCanRead) {
          degraded = 'manual_only';
          reason = '当前环境未检测到酒馆助手（TavernHelper）的世界书与正则读取接口，已降级为「仅手动导入」模式，请手动下载并导入更新包。';
        } else if (worldbookGate === 'manual_only' || regexGate === 'manual_only') {
          degraded = 'manual_only';
          var lackingRead = [];
          if (worldbookGate === 'manual_only') lackingRead.push('世界书读取接口');
          if (regexGate === 'manual_only') lackingRead.push('正则读取接口');
          reason = '当前酒馆助手缺少' + lackingRead.join('与') + '，部分能力已降级为「仅手动导入」模式；建议升级酒馆助手或改为手动更新。';
        } else {
          degraded = 'read_only';
          var lackingWrite = [];
          if (worldbookGate === 'read_only') lackingWrite.push('世界书写入接口（replaceWorldbook/updateWorldbookWith）');
          if (regexGate === 'read_only') lackingWrite.push('正则写入接口（replaceTavernRegexes/updateTavernRegexesWith）');
          reason = '当前酒馆助手版本较旧，缺少' + lackingWrite.join('与') + '，已安全降级为「只读预览」模式；可查看变更差异但不会自动写入，建议升级酒馆助手或手动导入。';
        }

        return {
          ok: ok,
          thVersion: vers.thVersion,
          stVersion: vers.stVersion,
          available: available,
          missing: missing,
          degraded: degraded,
          worldbookGate: worldbookGate,
          regexGate: regexGate,
          reason: reason
        };
      } catch (err) {
        return {
          ok: false,
          thVersion: '',
          stVersion: '',
          available: [],
          missing: ALL_PROBE_APIS.slice(),
          degraded: 'manual_only',
          worldbookGate: 'manual_only',
          regexGate: 'manual_only',
          reason: '探测酒馆助手接口时发生异常，已安全降级为「仅手动导入」模式：' + toErrorMessage(err)
        };
      }
    }

    // -----------------------------------------------------------------------
    // 哈希计算（支持注入 hashFn / 复用 P.NoahOTA.sha256 / 内置纯 JS 回退）
    // -----------------------------------------------------------------------
    function computeSha256(input, callOpts) {
      var cOpts = callOpts || {};
      var text = typeof input === 'string' ? input : stableStringify(input);
      var injected = cOpts.hashFn || baseOpts.hashFn;
      if (isFunction(injected)) {
        try {
          return Promise.resolve(injected(text)).then(normalizeHash);
        } catch (err) {
          return Promise.reject(err);
        }
      }
      var h = getHost(cOpts);
      try {
        if (h && h.NoahOTA && isFunction(h.NoahOTA.sha256)) {
          return Promise.resolve(h.NoahOTA.sha256(text)).then(normalizeHash, function () {
            return sha256PureJs(text);
          });
        }
      } catch (_) {}
      return Promise.resolve(sha256PureJs(text));
    }

    function canonicalizeItem(item, callOpts) {
      if (callOpts && isFunction(callOpts.canonicalizeEntry)) {
        return callOpts.canonicalizeEntry(item);
      }
      return stableStringify(item);
    }

    function hashEntryList(list, callOpts) {
      var arr = Array.isArray(list) ? list : [];
      var promises = [];
      for (var i = 0; i < arr.length; i++) {
        promises.push(computeSha256(canonicalizeItem(arr[i], callOpts), callOpts));
      }
      return Promise.all(promises);
    }

    // -----------------------------------------------------------------------
    // 核心三方无损合并引擎（世界书 / 正则共用核心状态机）
    // -----------------------------------------------------------------------
    function runThreeWayMerge(kind, localList, baseManifest, remoteList, callOpts) {
      var opts = callOpts || {};
      var locals = Array.isArray(localList) ? localList : [];
      var remotes = Array.isArray(remoteList) ? remoteList : [];
      var manifestMap = extractManifestMap(baseManifest, kind);
      var getIdentity = kind === 'worldbook' ? getWorldbookEntryIdentity : getRegexEntryIdentity;
      var syncInitVarTemplate = opts.syncInitVarTemplate === true;
      var preserveLocalUid = opts.preserveLocalUid !== false;

      return Promise.all([
        hashEntryList(locals, opts),
        hashEntryList(remotes, opts)
      ]).then(function (hashPair) {
        var localHashes = hashPair[0];
        var remoteHashes = hashPair[1];

        var remoteByUid = Object.create(null);
        var remoteByName = Object.create(null);
        var remoteUsed = [];
        var usedUids = Object.create(null);
        var i;

        for (i = 0; i < remotes.length; i++) {
          remoteUsed.push(false);
          var rIdent = getIdentity(remotes[i]);
          if (rIdent.uid && remoteByUid[rIdent.uid] === undefined) {
            remoteByUid[rIdent.uid] = i;
          }
          if (rIdent.name && remoteByName[rIdent.name] === undefined) {
            remoteByName[rIdent.name] = i;
          }
        }

        function findMatchingRemoteIndex(ident) {
          if (ident.uid && remoteByUid[ident.uid] !== undefined && !remoteUsed[remoteByUid[ident.uid]]) {
            return remoteByUid[ident.uid];
          }
          if (ident.name && remoteByName[ident.name] !== undefined && !remoteUsed[remoteByName[ident.name]]) {
            return remoteByName[ident.name];
          }
          return -1;
        }

        var merged = [];
        var conflicts = [];
        var stats = {
          updated: 0,
          added: 0,
          keptCustom: 0,
          keptModified: 0,
          conflicts: 0,
          skippedInitVar: 0
        };
        var anyInitVarProtected = false;

        function recordUid(entry) {
          var idt = getIdentity(entry);
          if (idt.uid) usedUids[idt.uid] = true;
        }

        // 第一遍：遍历本地条目
        for (i = 0; i < locals.length; i++) {
          var localEntry = locals[i];
          var localHash = localHashes[i];
          var ident = getIdentity(localEntry);
          var baseHash = lookupManifestHash(manifestMap, ident);
          var rIdx = findMatchingRemoteIndex(ident);
          var remoteEntry = rIdx >= 0 ? remotes[rIdx] : null;
          var remoteHash = rIdx >= 0 ? remoteHashes[rIdx] : '';
          var isInitVar = (kind === 'worldbook') && (isInitVarEntry(localEntry) || (remoteEntry && isInitVarEntry(remoteEntry)));

          if (rIdx >= 0) {
            remoteUsed[rIdx] = true;
          }

          // (a) 玩家自建 / 不在官方基线清单中 -> 100% 保留玩家版本
          if (!baseHash) {
            var customCopy = deepClone(localEntry);
            if (isInitVar) {
              customCopy.initVarProtected = true;
              anyInitVarProtected = true;
            }
            merged.push(customCopy);
            recordUid(customCopy);
            stats.keptCustom++;

            if (remoteEntry && remoteHash !== localHash) {
              stats.conflicts++;
              conflicts.push({
                kind: kind,
                uid: ident.uid,
                name: ident.name,
                reason: 'custom_collision',
                resolution: 'kept_local',
                initVarProtected: isInitVar,
                baseHash: '',
                localHash: localHash,
                remoteHash: remoteHash,
                localEntry: deepClone(localEntry),
                remoteEntry: deepClone(remoteEntry)
              });
            }
            continue;
          }

          // 以下均在官方基线清单（baseHash 存在）中
          var localModified = (localHash !== baseHash);

          // 情况 1：远端已删除该官方条目
          if (!remoteEntry) {
            if (isInitVar) {
              var keptInitOrphan = deepClone(localEntry);
              keptInitOrphan.initVarProtected = true;
              if (localModified) keptInitOrphan.orphanModified = true;
              anyInitVarProtected = true;
              merged.push(keptInitOrphan);
              recordUid(keptInitOrphan);
              if (localModified) stats.keptModified++;
              else stats.skippedInitVar++;
            } else if (localModified) {
              // (e) 官方删除但玩家已改 -> 100% 保留并标记 orphanModified
              var orphanCopy = deepClone(localEntry);
              orphanCopy.orphanModified = true;
              merged.push(orphanCopy);
              recordUid(orphanCopy);
              stats.keptModified++;
            }
            // 官方删除且玩家未改 -> 安全随官方移除
            continue;
          }

          // 情况 2：远端仍存在该官方条目
          var remoteModified = (remoteHash !== baseHash);

          // [InitVar] 硬保护分支：绝不触发变量重置，默认保留本地，按需同步模板且标记 initVarProtected=true
          if (isInitVar) {
            anyInitVarProtected = true;
            if (!remoteModified) {
              var initSame = deepClone(localEntry);
              initSame.initVarProtected = true;
              merged.push(initSame);
              recordUid(initSame);
              if (localModified) stats.keptModified++;
              continue;
            }
            if (!syncInitVarTemplate) {
              var initSkipped = deepClone(localEntry);
              initSkipped.initVarProtected = true;
              merged.push(initSkipped);
              recordUid(initSkipped);
              stats.skippedInitVar++;
              if (localModified) {
                stats.keptModified++;
                stats.conflicts++;
                conflicts.push({
                  kind: kind,
                  uid: ident.uid,
                  name: ident.name,
                  reason: 'initvar_protected_conflict',
                  resolution: 'kept_local',
                  initVarProtected: true,
                  baseHash: baseHash,
                  localHash: localHash,
                  remoteHash: remoteHash,
                  localEntry: deepClone(localEntry),
                  remoteEntry: deepClone(remoteEntry)
                });
              }
              continue;
            }
            // 按需同步模板定义（syncInitVarTemplate === true）
            if (!localModified) {
              var initSynced = deepClone(remoteEntry);
              if (preserveLocalUid && localEntry.uid !== undefined && localEntry.uid !== null) {
                initSynced.uid = localEntry.uid;
              }
              initSynced.initVarProtected = true;
              merged.push(initSynced);
              recordUid(initSynced);
              stats.updated++;
              continue;
            }
            // 玩家已改 [InitVar] -> 仍 100% 保留玩家版本并记入 conflicts
            var initModKept = deepClone(localEntry);
            initModKept.initVarProtected = true;
            merged.push(initModKept);
            recordUid(initModKept);
            stats.keptModified++;
            if (localHash !== remoteHash) {
              stats.conflicts++;
              conflicts.push({
                kind: kind,
                uid: ident.uid,
                name: ident.name,
                reason: 'both_modified',
                resolution: 'kept_local',
                initVarProtected: true,
                baseHash: baseHash,
                localHash: localHash,
                remoteHash: remoteHash,
                localEntry: deepClone(localEntry),
                remoteEntry: deepClone(remoteEntry)
              });
            }
            continue;
          }

          // 普通官方条目比对
          if (!localModified && remoteModified) {
            // (c) 本地 SHA == base SHA 且 remote SHA != base SHA -> 安全更新为远端新版本
            var updatedCopy = deepClone(remoteEntry);
            if (kind === 'worldbook' && preserveLocalUid && localEntry.uid !== undefined && localEntry.uid !== null) {
              updatedCopy.uid = localEntry.uid;
            }
            merged.push(updatedCopy);
            recordUid(updatedCopy);
            stats.updated++;
          } else if (localModified && remoteModified) {
            // (b) 本地 SHA != base SHA 且 remote SHA != base SHA -> 100% 保留玩家版本并记入 conflicts
            var keptConflictCopy = deepClone(localEntry);
            merged.push(keptConflictCopy);
            recordUid(keptConflictCopy);
            stats.keptModified++;
            if (localHash !== remoteHash) {
              stats.conflicts++;
              conflicts.push({
                kind: kind,
                uid: ident.uid,
                name: ident.name,
                reason: 'both_modified',
                resolution: 'kept_local',
                initVarProtected: false,
                baseHash: baseHash,
                localHash: localHash,
                remoteHash: remoteHash,
                localEntry: deepClone(localEntry),
                remoteEntry: deepClone(remoteEntry)
              });
            }
          } else if (localModified && !remoteModified) {
            // 玩家改过但远端未改 -> 保留玩家版本，无冲突
            var keptLocalMod = deepClone(localEntry);
            merged.push(keptLocalMod);
            recordUid(keptLocalMod);
            stats.keptModified++;
          } else {
            // 双方均未改 -> 保持本地版本
            var unchangedCopy = deepClone(localEntry);
            merged.push(unchangedCopy);
            recordUid(unchangedCopy);
          }
        }

        // 第二遍：(d) 远端新增条目安全追加
        var maxNumericUid = 0;
        if (kind === 'worldbook') {
          var existingKeys = Object.keys(usedUids);
          for (i = 0; i < existingKeys.length; i++) {
            var parsedNum = parseInt(existingKeys[i], 10);
            if (!isNaN(parsedNum) && parsedNum > maxNumericUid) {
              maxNumericUid = parsedNum;
            }
          }
        }

        for (i = 0; i < remotes.length; i++) {
          if (remoteUsed[i]) continue;
          var addEntry = remotes[i];
          var addIsInitVar = (kind === 'worldbook') && isInitVarEntry(addEntry);

          if (addIsInitVar) {
            anyInitVarProtected = true;
            if (!syncInitVarTemplate) {
              stats.skippedInitVar++;
              continue;
            }
          }

          var addCopy = deepClone(addEntry);
          if (addIsInitVar) {
            addCopy.initVarProtected = true;
          }
          if (kind === 'worldbook') {
            var addIdent = getIdentity(addCopy);
            if (addIdent.uid && usedUids[addIdent.uid]) {
              maxNumericUid += 1;
              addCopy.uid = maxNumericUid;
            }
          }
          merged.push(addCopy);
          recordUid(addCopy);
          stats.added++;
        }

        var result = {
          merged: merged,
          stats: stats,
          conflicts: conflicts
        };
        if (kind === 'worldbook') {
          result.initVarProtected = anyInitVarProtected;
        }
        return result;
      });
    }

    function mergeWorldbookThreeWay(localEntries, baseManifest, remoteEntries, opts) {
      return runThreeWayMerge('worldbook', localEntries, baseManifest, remoteEntries, opts);
    }

    function mergeRegexThreeWay(localRegexes, baseManifest, remoteRegexes, opts) {
      return runThreeWayMerge('regex', localRegexes, baseManifest, remoteRegexes, opts);
    }

    // -----------------------------------------------------------------------
    // 角色卡绑定世界书解析（严禁触碰 getChatWorldbookName）
    // -----------------------------------------------------------------------
    function normalizeCharWorldbookList(raw) {
      var primary = '';
      var additional = [];
      var all = [];

      function addUnique(name) {
        var s = typeof name === 'string' ? name.trim() : '';
        if (!s) return;
        if (all.indexOf(s) < 0) all.push(s);
      }

      if (typeof raw === 'string') {
        primary = raw.trim();
        addUnique(primary);
      } else if (Array.isArray(raw)) {
        for (var i = 0; i < raw.length; i++) {
          addUnique(raw[i]);
        }
        if (all.length > 0) {
          primary = all[0];
          additional = all.slice(1);
        }
      } else if (isPlainObject(raw)) {
        if (typeof raw.primary === 'string' && raw.primary.trim()) {
          primary = raw.primary.trim();
          addUnique(primary);
        }
        if (Array.isArray(raw.additional)) {
          for (var j = 0; j < raw.additional.length; j++) {
            var item = typeof raw.additional[j] === 'string' ? raw.additional[j].trim() : '';
            if (item) {
              additional.push(item);
              addUnique(item);
            }
          }
        }
      }

      return { primary: primary, additional: additional, all: all };
    }

    // -----------------------------------------------------------------------
    // applyWorldbookMerge(opts) — 门控 + 角色卡世界书硬红线 + dryRun 防静默强写
    // -----------------------------------------------------------------------
    function applyWorldbookMerge(callOpts) {
      var opts = callOpts || {};
      // 默认安全演练，仅当显式传入 dryRun: false 时才允许写入，禁止静默强写
      var isDryRun = opts.dryRun !== false;
      var cap = detectCapabilities(opts);

      if (cap.worldbookGate === 'manual_only') {
        return Promise.resolve({
          ok: false,
          applied: false,
          dryRun: isDryRun,
          gated: true,
          degraded: cap.degraded,
          reason: cap.reason
        });
      }
      if (!isDryRun && cap.worldbookGate !== 'full') {
        return Promise.resolve({
          ok: false,
          applied: false,
          dryRun: false,
          gated: true,
          degraded: cap.degraded,
          reason: cap.reason
        });
      }
      if (!Array.isArray(opts.remoteEntries)) {
        return Promise.resolve({
          ok: false,
          applied: false,
          dryRun: isDryRun,
          reason: '缺少有效的 remoteEntries（远端世界书条目数组），已中止操作。'
        });
      }

      var charTarget = opts.characterTarget || 'current';
      return callApi('getCharWorldbookNames', [charTarget], opts).then(function (rawNames) {
        var bound = normalizeCharWorldbookList(rawNames);
        if (!bound.all.length) {
          return {
            ok: false,
            applied: false,
            dryRun: isDryRun,
            blocked: true,
            reason: '当前角色卡未绑定任何世界书，已中止操作（严禁读取或修改聊天专属世界书）。'
          };
        }

        var targetName = opts.worldbookName ? String(opts.worldbookName).trim() : bound.primary;
        if (!targetName || bound.all.indexOf(targetName) < 0) {
          return {
            ok: false,
            applied: false,
            dryRun: isDryRun,
            blocked: true,
            targetWorldbook: targetName,
            allowedWorldbooks: bound.all,
            reason: '目标世界书不在当前角色卡绑定世界书范围内，已拦截操作（禁止触碰聊天专属世界书或外部世界书）。'
          };
        }

        return callApi('getWorldbook', [targetName], opts).then(function (localEntries) {
          var list = Array.isArray(localEntries) ? localEntries : [];
          return mergeWorldbookThreeWay(list, opts.baseManifest, opts.remoteEntries, opts).then(function (mergeRes) {
            if (isDryRun) {
              return {
                ok: true,
                applied: false,
                dryRun: true,
                worldbookName: targetName,
                merged: mergeRes.merged,
                stats: mergeRes.stats,
                conflicts: mergeRes.conflicts,
                initVarProtected: mergeRes.initVarProtected,
                reason: '当前处于安全演练模式（dryRun=true），未执行写入；如需应用请显式传入 dryRun: false。'
              };
            }

            var writeList = [];
            for (var i = 0; i < mergeRes.merged.length; i++) {
              writeList.push(opts.keepInternalMeta === true ? mergeRes.merged[i] : stripInternalMeta(mergeRes.merged[i]));
            }

            var writePromise;
            var writeMethod = '';

            if (getApiBinding('replaceWorldbook', opts)) {
              writeMethod = 'replaceWorldbook';
              writePromise = callApi('replaceWorldbook', [targetName, writeList], opts);
            } else if (getApiBinding('updateWorldbookWith', opts)) {
              writeMethod = 'updateWorldbookWith';
              writePromise = callApi('updateWorldbookWith', [targetName, function () { return writeList; }], opts);
            } else if (getApiBinding('createWorldbookEntries', opts)) {
              writeMethod = 'createWorldbookEntries';
              var addedOnly = writeList.slice(list.length);
              writePromise = addedOnly.length
                ? callApi('createWorldbookEntries', [targetName, addedOnly], opts)
                : Promise.resolve();
            } else {
              return {
                ok: false,
                applied: false,
                dryRun: false,
                gated: true,
                degraded: 'read_only',
                reason: '当前酒馆助手缺少世界书写入接口，无法应用更新。'
              };
            }

            return writePromise.then(function () {
              return {
                ok: true,
                applied: true,
                dryRun: false,
                worldbookName: targetName,
                writeMethod: writeMethod,
                merged: mergeRes.merged,
                stats: mergeRes.stats,
                conflicts: mergeRes.conflicts,
                initVarProtected: mergeRes.initVarProtected,
                reason: '已通过 ' + writeMethod + ' 安全完成角色卡绑定世界书三方合并。'
              };
            });
          });
        });
      }).catch(function (err) {
        return {
          ok: false,
          applied: false,
          dryRun: isDryRun,
          error: toErrorMessage(err),
          reason: '执行世界书三方合并失败：' + toErrorMessage(err)
        };
      });
    }

    // -----------------------------------------------------------------------
    // applyRegexMerge(opts) — 门控 + dryRun 防静默强写
    // -----------------------------------------------------------------------
    function applyRegexMerge(callOpts) {
      var opts = callOpts || {};
      var isDryRun = opts.dryRun !== false;
      var cap = detectCapabilities(opts);

      if (cap.regexGate === 'manual_only') {
        return Promise.resolve({
          ok: false,
          applied: false,
          dryRun: isDryRun,
          gated: true,
          degraded: cap.degraded,
          reason: cap.reason
        });
      }
      if (!isDryRun && cap.regexGate !== 'full') {
        return Promise.resolve({
          ok: false,
          applied: false,
          dryRun: false,
          gated: true,
          degraded: cap.degraded,
          reason: cap.reason
        });
      }
      if (!Array.isArray(opts.remoteRegexes)) {
        return Promise.resolve({
          ok: false,
          applied: false,
          dryRun: isDryRun,
          reason: '缺少有效的 remoteRegexes（远端正则列表），已中止操作。'
        });
      }

      var readFilter = opts.regexFilter || { type: 'character' };
      var writeOption = opts.regexWriteOption || { scope: 'character' };

      return callApi('getTavernRegexes', [readFilter], opts).then(function (localRegexes) {
        var list = Array.isArray(localRegexes) ? localRegexes : [];
        return mergeRegexThreeWay(list, opts.baseManifest, opts.remoteRegexes, opts).then(function (mergeRes) {
          if (isDryRun) {
            return {
              ok: true,
              applied: false,
              dryRun: true,
              merged: mergeRes.merged,
              stats: mergeRes.stats,
              conflicts: mergeRes.conflicts,
              reason: '当前处于安全演练模式（dryRun=true），未执行写入；如需应用请显式传入 dryRun: false。'
            };
          }

          var writeList = [];
          for (var i = 0; i < mergeRes.merged.length; i++) {
            writeList.push(opts.keepInternalMeta === true ? mergeRes.merged[i] : stripInternalMeta(mergeRes.merged[i]));
          }

          var writePromise;
          var writeMethod = '';

          if (getApiBinding('replaceTavernRegexes', opts)) {
            writeMethod = 'replaceTavernRegexes';
            writePromise = callApi('replaceTavernRegexes', [writeList, writeOption], opts);
          } else if (getApiBinding('updateTavernRegexesWith', opts)) {
            writeMethod = 'updateTavernRegexesWith';
            writePromise = callApi('updateTavernRegexesWith', [function () { return writeList; }, writeOption], opts);
          } else {
            return {
              ok: false,
              applied: false,
              dryRun: false,
              gated: true,
              degraded: 'read_only',
              reason: '当前酒馆助手缺少正则写入接口，无法应用更新。'
            };
          }

          return writePromise.then(function () {
            return {
              ok: true,
              applied: true,
              dryRun: false,
              writeMethod: writeMethod,
              merged: mergeRes.merged,
              stats: mergeRes.stats,
              conflicts: mergeRes.conflicts,
              reason: '已通过 ' + writeMethod + ' 安全完成正则三方合并。'
            };
          });
        });
      }).catch(function (err) {
        return {
          ok: false,
          applied: false,
          dryRun: isDryRun,
          error: toErrorMessage(err),
          reason: '执行正则三方合并失败：' + toErrorMessage(err)
        };
      });
    }

    return {
      version: ADAPTER_VERSION,
      resolveHost: resolveHost,
      sha256: computeSha256,
      sha256PureJs: sha256PureJs,
      stableStringify: stableStringify,
      isInitVarEntry: isInitVarEntry,
      detectCapabilities: detectCapabilities,
      mergeWorldbookThreeWay: mergeWorldbookThreeWay,
      mergeRegexThreeWay: mergeRegexThreeWay,
      applyWorldbookMerge: applyWorldbookMerge,
      applyRegexMerge: applyRegexMerge,
      createAdapter: createAdapter
    };
  }

  var host = resolveHost();
  var singleton = (host.NoahOTAAdapter && host.NoahOTAAdapter.version === ADAPTER_VERSION)
    ? host.NoahOTAAdapter
    : createAdapter({ host: host });

  try { host.NoahOTAAdapter = singleton; } catch (_) {}

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = singleton;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : this));
