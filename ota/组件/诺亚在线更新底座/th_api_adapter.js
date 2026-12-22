;(function (root) {
  'use strict';

  var ADAPTER_VERSION = '2.2.0';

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

  function hasOwn(obj, key) {
    return Object.prototype.hasOwnProperty.call(obj, key);
  }

  function isPlainObject(x) {
    return Boolean(x) && typeof x === 'object' && !Array.isArray(x);
  }

  function createSameRealmObject(src) {
    if (src && typeof src === 'object' && typeof Object.getPrototypeOf === 'function') {
      try {
        return Object.create(Object.getPrototypeOf(src));
      } catch (_) {}
    }
    return {};
  }

  function deepClone(val) {
    if (val === null || val === undefined || typeof val !== 'object') {
      return val;
    }
    if (Array.isArray(val)) {
      var arr = (typeof val.slice === 'function') ? val.slice(0, 0) : [];
      for (var i = 0; i < val.length; i++) {
        arr.push(deepClone(val[i]));
      }
      return arr;
    }
    var out = createSameRealmObject(val);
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
    if (Array.isArray(entry.secondary_keys)) keySources.push(entry.secondary_keys);
    if (isPlainObject(entry.strategy)) {
      if (Array.isArray(entry.strategy.keys)) keySources.push(entry.strategy.keys);
      if (Array.isArray(entry.strategy.secondary_keys)) keySources.push(entry.strategy.secondary_keys);
      if (isPlainObject(entry.strategy.keys_secondary) && Array.isArray(entry.strategy.keys_secondary.keys)) {
        keySources.push(entry.strategy.keys_secondary.keys);
      }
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
    var uid = '';
    if (entry) {
      if (entry.uid !== undefined && entry.uid !== null && String(entry.uid) !== '') {
        uid = String(entry.uid);
      } else if (entry.id !== undefined && entry.id !== null && String(entry.id) !== '') {
        uid = String(entry.id);
      }
    }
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
  // 4.5 世界书与正则 v4 <-> raw 双向自适应转换（保留未知扩展字段）
  // =========================================================================

  var WB_V4_MAPPED_KEYS = {
    id: true,
    name: true,
    keys: true,
    secondary_keys: true,
    enabled: true,
    strategy: true,
    position: true
  };

  var WB_RAW_MAPPED_KEYS = {
    id: true,
    comment: true,
    key: true,
    keys: true,
    keysecondary: true,
    secondary_keys: true,
    disable: true,
    constant: true,
    selective: true,
    vectorized: true,
    selectiveLogic: true,
    position: true,
    depth: true,
    order: true,
    role: true,
    strategy: true
  };

  var RX_V4_MAPPED_KEYS = {
    uid: true,
    script_name: true,
    name: true,
    find_regex: true,
    replace_string: true,
    enabled: true,
    source: true,
    destination: true,
    min_depth: true,
    max_depth: true,
    run_on_edit: true,
    trim_strings: true,
    substitute_regex: true
  };

  var RX_RAW_MAPPED_KEYS = {
    uid: true,
    scriptName: true,
    name: true,
    findRegex: true,
    replaceString: true,
    disabled: true,
    placement: true,
    markdownOnly: true,
    promptOnly: true,
    minDepth: true,
    maxDepth: true,
    runOnEdit: true,
    trimStrings: true,
    substituteRegex: true
  };

  function detectWorldbookSchema(list) {
    var arr = Array.isArray(list) ? list : (isPlainObject(list) ? [list] : []);
    var v4Score = 0;
    var rawScore = 0;

    for (var i = 0; i < arr.length; i++) {
      var e = arr[i];
      if (!isPlainObject(e)) continue;

      if (isPlainObject(e.strategy)) v4Score += 3;
      if (isPlainObject(e.position)) v4Score += 3;
      if (typeof e.enabled === 'boolean' && typeof e.disable !== 'boolean') v4Score += 2;
      if (hasOwn(e, 'name') && !hasOwn(e, 'comment')) v4Score += 1;
      if (Array.isArray(e.keys) && !Array.isArray(e.key)) v4Score += 2;
      if (Array.isArray(e.secondary_keys) && !Array.isArray(e.keysecondary)) v4Score += 2;

      if (typeof e.disable === 'boolean' && typeof e.enabled !== 'boolean') rawScore += 2;
      if (hasOwn(e, 'comment') && !hasOwn(e, 'name')) rawScore += 2;
      if (Array.isArray(e.key) && !Array.isArray(e.keys)) rawScore += 2;
      if (Array.isArray(e.keysecondary) && !Array.isArray(e.secondary_keys)) rawScore += 2;
      if ((typeof e.constant === 'boolean' || typeof e.selective === 'boolean') && !isPlainObject(e.strategy)) rawScore += 2;
      if (hasOwn(e, 'position') && !isPlainObject(e.position)) rawScore += 2;
      if ((hasOwn(e, 'depth') || hasOwn(e, 'order')) && !isPlainObject(e.position)) rawScore += 1;
    }

    if (v4Score === 0 && rawScore === 0) return 'unknown';
    return v4Score > rawScore ? 'v4' : 'raw';
  }

  function normalizeWorldbookToRaw(entry) {
    if (!isPlainObject(entry)) return deepClone(entry);
    var out = createSameRealmObject(entry);
    var keys = Object.keys(entry);
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      if (!WB_V4_MAPPED_KEYS[k]) {
        out[k] = deepClone(entry[k]);
      }
    }

    if (!hasOwn(out, 'uid') && hasOwn(entry, 'id')) {
      out.uid = deepClone(entry.id);
    }
    if (!hasOwn(out, 'comment') && hasOwn(entry, 'name')) {
      out.comment = entry.name == null ? '' : String(entry.name);
    }
    if (hasOwn(entry, 'content')) {
      out.content = entry.content == null ? '' : String(entry.content);
    }
    if (typeof out.disable !== 'boolean' && typeof entry.enabled === 'boolean') {
      out.disable = !entry.enabled;
    }

    if (!Array.isArray(out.key)) {
      if (Array.isArray(entry.keys)) {
        out.key = deepClone(entry.keys);
      } else if (isPlainObject(entry.strategy) && Array.isArray(entry.strategy.keys)) {
        out.key = deepClone(entry.strategy.keys);
      }
    }

    if (!Array.isArray(out.keysecondary)) {
      if (Array.isArray(entry.secondary_keys)) {
        out.keysecondary = deepClone(entry.secondary_keys);
      } else if (isPlainObject(entry.strategy)) {
        if (isPlainObject(entry.strategy.keys_secondary) && Array.isArray(entry.strategy.keys_secondary.keys)) {
          out.keysecondary = deepClone(entry.strategy.keys_secondary.keys);
        } else if (Array.isArray(entry.strategy.secondary_keys)) {
          out.keysecondary = deepClone(entry.strategy.secondary_keys);
        }
      }
    }

    if (isPlainObject(entry.strategy)) {
      var stType = entry.strategy.type;
      if (typeof stType === 'string') {
        if (typeof out.constant !== 'boolean') out.constant = (stType === 'constant');
        if (typeof out.selective !== 'boolean') out.selective = (stType === 'selective');
        if (stType === 'vectorized' && typeof out.vectorized !== 'boolean') out.vectorized = true;
      }
      if (isPlainObject(entry.strategy.keys_secondary) && entry.strategy.keys_secondary.logic !== undefined && out.selectiveLogic === undefined) {
        out.selectiveLogic = deepClone(entry.strategy.keys_secondary.logic);
      }
    }

    if (isPlainObject(entry.position)) {
      if (entry.position.type !== undefined) {
        out.position = deepClone(entry.position.type);
      } else if (entry.position.position !== undefined) {
        out.position = deepClone(entry.position.position);
      }
      if (entry.position.depth !== undefined && out.depth === undefined) {
        out.depth = deepClone(entry.position.depth);
      }
      if (entry.position.order !== undefined && out.order === undefined) {
        out.order = deepClone(entry.position.order);
      }
      if (entry.position.role !== undefined && out.role === undefined) {
        out.role = deepClone(entry.position.role);
      }
    } else if (hasOwn(entry, 'position')) {
      out.position = deepClone(entry.position);
    }

    return out;
  }

  function normalizeWorldbookToV4(entry) {
    if (!isPlainObject(entry)) return deepClone(entry);
    var out = createSameRealmObject(entry);
    var keys = Object.keys(entry);
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      if (!WB_RAW_MAPPED_KEYS[k]) {
        out[k] = deepClone(entry[k]);
      }
    }

    if (!hasOwn(out, 'uid') && hasOwn(entry, 'id')) {
      out.uid = deepClone(entry.id);
    }
    if (!hasOwn(out, 'name') && hasOwn(entry, 'comment')) {
      out.name = entry.comment == null ? '' : String(entry.comment);
    }
    if (hasOwn(entry, 'content')) {
      out.content = entry.content == null ? '' : String(entry.content);
    }
    if (typeof out.enabled !== 'boolean' && typeof entry.disable === 'boolean') {
      out.enabled = !entry.disable;
    }

    var hasStrategyInfo = isPlainObject(entry.strategy) ||
      Array.isArray(entry.key) || Array.isArray(entry.keys) ||
      Array.isArray(entry.keysecondary) || Array.isArray(entry.secondary_keys) ||
      typeof entry.constant === 'boolean' || typeof entry.selective === 'boolean' ||
      typeof entry.vectorized === 'boolean' || entry.selectiveLogic !== undefined;

    if (hasStrategyInfo) {
      var strat = isPlainObject(entry.strategy) ? deepClone(entry.strategy) : {};
      if (strat.type === undefined) {
        if (entry.constant === true) {
          strat.type = 'constant';
        } else if (entry.vectorized === true) {
          strat.type = 'vectorized';
        } else if (entry.selective === true || typeof entry.constant === 'boolean' || typeof entry.selective === 'boolean' || Array.isArray(entry.key) || Array.isArray(entry.keys)) {
          strat.type = 'selective';
        }
      }
      if (!Array.isArray(strat.keys)) {
        if (Array.isArray(entry.keys)) {
          strat.keys = deepClone(entry.keys);
        } else if (Array.isArray(entry.key)) {
          strat.keys = deepClone(entry.key);
        }
      }
      var secKeys = null;
      if (isPlainObject(strat.keys_secondary) && Array.isArray(strat.keys_secondary.keys)) {
        secKeys = strat.keys_secondary.keys;
      } else if (Array.isArray(strat.secondary_keys)) {
        secKeys = strat.secondary_keys;
      } else if (Array.isArray(entry.secondary_keys)) {
        secKeys = entry.secondary_keys;
      } else if (Array.isArray(entry.keysecondary)) {
        secKeys = entry.keysecondary;
      }
      var secLogic = (isPlainObject(strat.keys_secondary) && strat.keys_secondary.logic !== undefined)
        ? strat.keys_secondary.logic
        : entry.selectiveLogic;

      if (secKeys !== null || secLogic !== undefined) {
        var ks = isPlainObject(strat.keys_secondary) ? deepClone(strat.keys_secondary) : {};
        if (secKeys !== null) ks.keys = deepClone(secKeys);
        if (secLogic !== undefined) ks.logic = deepClone(secLogic);
        strat.keys_secondary = ks;
        delete strat.secondary_keys;
      }
      out.strategy = strat;
    }

    var hasPositionInfo = hasOwn(entry, 'position') ||
      entry.depth !== undefined || entry.order !== undefined || entry.role !== undefined;

    if (hasPositionInfo) {
      var pos = isPlainObject(entry.position) ? deepClone(entry.position) : {};
      if (!isPlainObject(entry.position) && entry.position !== undefined) {
        pos.type = deepClone(entry.position);
      }
      if (pos.depth === undefined && entry.depth !== undefined) {
        pos.depth = deepClone(entry.depth);
      }
      if (pos.order === undefined && entry.order !== undefined) {
        pos.order = deepClone(entry.order);
      }
      if (pos.role === undefined && entry.role !== undefined) {
        pos.role = deepClone(entry.role);
      }
      out.position = pos;
    }

    return out;
  }

  function detectRegexSchema(list) {
    var arr = Array.isArray(list) ? list : (isPlainObject(list) ? [list] : []);
    var v4Score = 0;
    var rawScore = 0;

    for (var i = 0; i < arr.length; i++) {
      var e = arr[i];
      if (!isPlainObject(e)) continue;

      if (hasOwn(e, 'script_name')) v4Score += 2;
      if (hasOwn(e, 'find_regex')) v4Score += 2;
      if (hasOwn(e, 'replace_string')) v4Score += 2;
      if (typeof e.enabled === 'boolean' && typeof e.disabled !== 'boolean') v4Score += 2;
      if (isPlainObject(e.source)) v4Score += 3;
      if (isPlainObject(e.destination)) v4Score += 3;
      if (hasOwn(e, 'min_depth') || hasOwn(e, 'max_depth')) v4Score += 2;
      if (hasOwn(e, 'scope') && !Array.isArray(e.placement)) v4Score += 1;

      if (hasOwn(e, 'scriptName')) rawScore += 2;
      if (hasOwn(e, 'findRegex')) rawScore += 2;
      if (hasOwn(e, 'replaceString')) rawScore += 2;
      if (typeof e.disabled === 'boolean' && typeof e.enabled !== 'boolean') rawScore += 2;
      if (Array.isArray(e.placement)) rawScore += 3;
      if (hasOwn(e, 'markdownOnly') || hasOwn(e, 'promptOnly')) rawScore += 2;
      if (hasOwn(e, 'minDepth') || hasOwn(e, 'maxDepth')) rawScore += 2;
    }

    if (v4Score === 0 && rawScore === 0) return 'unknown';
    return v4Score > rawScore ? 'v4' : 'raw';
  }

  function normalizeRegexToRaw(script) {
    if (!isPlainObject(script)) return deepClone(script);
    var out = createSameRealmObject(script);
    var keys = Object.keys(script);
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      if (!RX_V4_MAPPED_KEYS[k]) {
        out[k] = deepClone(script[k]);
      }
    }

    if (!hasOwn(out, 'id') && hasOwn(script, 'uid')) {
      out.id = deepClone(script.uid);
    }
    if (!hasOwn(out, 'scriptName')) {
      if (hasOwn(script, 'script_name')) {
        out.scriptName = script.script_name == null ? '' : String(script.script_name);
      } else if (hasOwn(script, 'name')) {
        out.scriptName = script.name == null ? '' : String(script.name);
      }
    }
    if (!hasOwn(out, 'findRegex') && hasOwn(script, 'find_regex')) {
      out.findRegex = script.find_regex == null ? '' : String(script.find_regex);
    }
    if (!hasOwn(out, 'replaceString') && hasOwn(script, 'replace_string')) {
      out.replaceString = script.replace_string == null ? '' : String(script.replace_string);
    }
    if (typeof out.disabled !== 'boolean' && typeof script.enabled === 'boolean') {
      out.disabled = !script.enabled;
    }

    if (!Array.isArray(out.placement) && isPlainObject(script.source)) {
      var placement = [];
      if (script.source.user_input) placement.push(1);
      if (script.source.ai_output) placement.push(2);
      if (script.source.slash_command) placement.push(3);
      if (script.source.world_info) placement.push(5);
      if (script.source.reasoning) placement.push(6);
      out.placement = placement;
    }

    if (isPlainObject(script.destination)) {
      var disp = script.destination.display !== false;
      var prmt = script.destination.prompt !== false;
      if (typeof out.markdownOnly !== 'boolean') out.markdownOnly = Boolean(disp && !prmt);
      if (typeof out.promptOnly !== 'boolean') out.promptOnly = Boolean(!disp && prmt);
    }

    if (!hasOwn(out, 'minDepth') && hasOwn(script, 'min_depth')) {
      out.minDepth = deepClone(script.min_depth);
    }
    if (!hasOwn(out, 'maxDepth') && hasOwn(script, 'max_depth')) {
      out.maxDepth = deepClone(script.max_depth);
    }
    if (!hasOwn(out, 'runOnEdit') && hasOwn(script, 'run_on_edit')) {
      out.runOnEdit = deepClone(script.run_on_edit);
    }
    if (!hasOwn(out, 'trimStrings') && hasOwn(script, 'trim_strings')) {
      out.trimStrings = deepClone(script.trim_strings);
    }
    if (!hasOwn(out, 'substituteRegex') && hasOwn(script, 'substitute_regex')) {
      out.substituteRegex = deepClone(script.substitute_regex);
    }

    return out;
  }

  function normalizeRegexToV4(script) {
    if (!isPlainObject(script)) return deepClone(script);
    var out = createSameRealmObject(script);
    var keys = Object.keys(script);
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      if (!RX_RAW_MAPPED_KEYS[k]) {
        out[k] = deepClone(script[k]);
      }
    }

    if (!hasOwn(out, 'id') && hasOwn(script, 'uid')) {
      out.id = deepClone(script.uid);
    }
    if (!hasOwn(out, 'script_name')) {
      if (hasOwn(script, 'scriptName')) {
        out.script_name = script.scriptName == null ? '' : String(script.scriptName);
      } else if (hasOwn(script, 'name')) {
        out.script_name = script.name == null ? '' : String(script.name);
      }
    }
    if (!hasOwn(out, 'find_regex') && hasOwn(script, 'findRegex')) {
      out.find_regex = script.findRegex == null ? '' : String(script.findRegex);
    }
    if (!hasOwn(out, 'replace_string') && hasOwn(script, 'replaceString')) {
      out.replace_string = script.replaceString == null ? '' : String(script.replaceString);
    }
    if (typeof out.enabled !== 'boolean' && typeof script.disabled === 'boolean') {
      out.enabled = !script.disabled;
    }

    if (!isPlainObject(out.source) && Array.isArray(script.placement)) {
      out.source = {
        user_input: script.placement.indexOf(1) >= 0,
        ai_output: script.placement.indexOf(2) >= 0,
        slash_command: script.placement.indexOf(3) >= 0,
        world_info: script.placement.indexOf(5) >= 0,
        reasoning: script.placement.indexOf(6) >= 0
      };
    }

    if (!isPlainObject(out.destination) && (typeof script.markdownOnly === 'boolean' || typeof script.promptOnly === 'boolean')) {
      if (script.markdownOnly === true && !script.promptOnly) {
        out.destination = { display: true, prompt: false };
      } else if (script.promptOnly === true && !script.markdownOnly) {
        out.destination = { display: false, prompt: true };
      } else {
        out.destination = { display: true, prompt: true };
      }
    }

    if (!hasOwn(out, 'min_depth') && hasOwn(script, 'minDepth')) {
      out.min_depth = deepClone(script.minDepth);
    }
    if (!hasOwn(out, 'max_depth') && hasOwn(script, 'maxDepth')) {
      out.max_depth = deepClone(script.maxDepth);
    }
    if (!hasOwn(out, 'run_on_edit') && hasOwn(script, 'runOnEdit')) {
      out.run_on_edit = deepClone(script.runOnEdit);
    }
    if (!hasOwn(out, 'trim_strings') && hasOwn(script, 'trimStrings')) {
      out.trim_strings = deepClone(script.trimStrings);
    }
    if (!hasOwn(out, 'substitute_regex') && hasOwn(script, 'substituteRegex')) {
      out.substitute_regex = deepClone(script.substituteRegex);
    }

    return out;
  }

  function normalizeListToSchema(kind, list, targetSchema) {
    var arr = Array.isArray(list) ? list : [];
    var out = [];
    var fn = null;
    if (kind === 'worldbook') {
      fn = targetSchema === 'v4' ? normalizeWorldbookToV4 : (targetSchema === 'raw' ? normalizeWorldbookToRaw : null);
    } else if (kind === 'regex') {
      fn = targetSchema === 'v4' ? normalizeRegexToV4 : (targetSchema === 'raw' ? normalizeRegexToRaw : null);
    }
    for (var i = 0; i < arr.length; i++) {
      out.push(fn ? fn(arr[i]) : deepClone(arr[i]));
    }
    return out;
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
          var hostSchema = detectWorldbookSchema(list);
          var remoteSchema = detectWorldbookSchema(opts.remoteEntries);
          var compareSchema = (opts.compareSchema === 'v4' || opts.compareSchema === 'raw')
            ? opts.compareSchema
            : ((hostSchema === 'v4' && remoteSchema === 'v4') ? 'v4' : 'raw');
          var restoreSchema = (hostSchema === 'v4' || hostSchema === 'raw')
            ? hostSchema
            : ((remoteSchema === 'v4' || remoteSchema === 'raw') ? remoteSchema : compareSchema);

          var normLocal = normalizeListToSchema('worldbook', list, compareSchema);
          var normRemote = normalizeListToSchema('worldbook', opts.remoteEntries, compareSchema);

          return mergeWorldbookThreeWay(normLocal, opts.baseManifest, normRemote, opts).then(function (mergeRes) {
            var restoredMerged = normalizeListToSchema('worldbook', mergeRes.merged, restoreSchema);
            if (isDryRun) {
              return {
                ok: true,
                applied: false,
                dryRun: true,
                worldbookName: targetName,
                schema: hostSchema,
                writeSchema: restoreSchema,
                merged: restoredMerged,
                stats: mergeRes.stats,
                conflicts: mergeRes.conflicts,
                initVarProtected: mergeRes.initVarProtected,
                reason: '当前处于安全演练模式（dryRun=true），未执行写入；如需应用请显式传入 dryRun: false。'
              };
            }

            var writeList = [];
            for (var i = 0; i < restoredMerged.length; i++) {
              writeList.push(opts.keepInternalMeta === true ? restoredMerged[i] : stripInternalMeta(restoredMerged[i]));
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
                schema: hostSchema,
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
                schema: hostSchema,
                writeSchema: restoreSchema,
                merged: restoredMerged,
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
    // 正则 API 三层参数签名降级重试（读取 / 写入）
    // -----------------------------------------------------------------------
    function shouldDegradeRegexCall(err) {
      if (!err) return true;
      if (err.noFallback === true || err.fatal === true) return false;
      var msg = toErrorMessage(err);
      if (msg.indexOf('TH_API_MISSING:') === 0) return false;
      if (/PERMISSION_DENIED|USER_CANCELLED|ABORTED/i.test(msg)) return false;
      return true;
    }

    function callRegexReadWithFallback(filter, callOpts) {
      var opts = callOpts || {};
      if (!getApiBinding('getTavernRegexes', opts)) {
        return Promise.reject(new Error('TH_API_MISSING:getTavernRegexes'));
      }

      var primaryFilter = filter !== undefined ? filter : { type: 'character' };
      var tier2Scope = 'character';
      if (typeof primaryFilter === 'string' && primaryFilter) {
        tier2Scope = primaryFilter;
      } else if (isPlainObject(primaryFilter)) {
        if (typeof primaryFilter.type === 'string' && primaryFilter.type) {
          tier2Scope = primaryFilter.type;
        } else if (typeof primaryFilter.scope === 'string' && primaryFilter.scope) {
          tier2Scope = primaryFilter.scope;
        }
      }

      var tiers = [
        { tier: 1, args: [primaryFilter] },
        { tier: 2, args: [tier2Scope] },
        { tier: 3, args: [] }
      ];
      var attempts = [];

      function tryTier(idx) {
        if (idx >= tiers.length) {
          var lastErr = attempts.length ? attempts[attempts.length - 1].error : '正则读取三层签名均失败';
          return Promise.reject(new Error('REGEX_READ_FALLBACK_EXHAUSTED:' + lastErr));
        }
        var current = tiers[idx];
        return callApi('getTavernRegexes', current.args, opts).then(function (res) {
          if (Array.isArray(res)) {
            return {
              ok: true,
              data: res,
              signatureTier: current.tier,
              schema: detectRegexSchema(res),
              attempts: attempts
            };
          }
          attempts.push({ tier: current.tier, error: 'NON_ARRAY_RESULT' });
          return tryTier(idx + 1);
        }, function (err) {
          if (!shouldDegradeRegexCall(err)) {
            return Promise.reject(err);
          }
          attempts.push({ tier: current.tier, error: toErrorMessage(err) });
          return tryTier(idx + 1);
        });
      }

      return tryTier(0);
    }

    function callRegexWriteWithFallback(apiName, list, writeOption, callOpts) {
      var opts = callOpts || {};
      var targetApi = apiName || 'replaceTavernRegexes';
      if (!getApiBinding(targetApi, opts)) {
        return Promise.reject(new Error('TH_API_MISSING:' + targetApi));
      }

      var payloadArg = (targetApi === 'updateTavernRegexesWith' && !isFunction(list))
        ? function () { return list; }
        : list;
      var opt1 = writeOption !== undefined ? writeOption : { scope: 'character' };
      var opt2;
      if (isPlainObject(opt1)) {
        var scopeStr = (typeof opt1.scope === 'string' && opt1.scope)
          ? opt1.scope
          : ((typeof opt1.type === 'string' && opt1.type) ? opt1.type : 'character');
        opt2 = scopeStr;
      } else {
        opt2 = { scope: (typeof opt1 === 'string' && opt1) ? opt1 : 'character' };
      }

      var tiers = [
        { tier: 1, args: [payloadArg, opt1] },
        { tier: 2, args: [payloadArg, opt2] },
        { tier: 3, args: [payloadArg] }
      ];
      var attempts = [];
      var listSchema = detectRegexSchema(Array.isArray(list) ? list : []);

      function tryTier(idx) {
        if (idx >= tiers.length) {
          var lastErr = attempts.length ? attempts[attempts.length - 1].error : '正则写入三层签名均失败';
          return Promise.reject(new Error('REGEX_WRITE_FALLBACK_EXHAUSTED:' + lastErr));
        }
        var current = tiers[idx];
        return callApi(targetApi, current.args, opts).then(function (res) {
          var abnormalReturn = (res === false) || (isPlainObject(res) && res.ok === false);
          if (abnormalReturn) {
            attempts.push({ tier: current.tier, error: 'ABNORMAL_WRITE_RESULT' });
            return tryTier(idx + 1);
          }
          return {
            ok: true,
            apiName: targetApi,
            result: res,
            signatureTier: current.tier,
            schema: listSchema,
            attempts: attempts
          };
        }, function (err) {
          if (!shouldDegradeRegexCall(err)) {
            return Promise.reject(err);
          }
          attempts.push({ tier: current.tier, error: toErrorMessage(err) });
          return tryTier(idx + 1);
        });
      }

      return tryTier(0);
    }

    // -----------------------------------------------------------------------
    // applyRegexMerge(opts) — 门控 + dryRun 防静默强写 + 三层签名降级 + 双向 schema 自适应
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

      return callRegexReadWithFallback(readFilter, opts).then(function (readRes) {
        var list = Array.isArray(readRes.data) ? readRes.data : [];
        var readTier = readRes.signatureTier;
        var hostSchema = readRes.schema || detectRegexSchema(list);
        var remoteSchema = detectRegexSchema(opts.remoteRegexes);
        var compareSchema = (opts.compareSchema === 'v4' || opts.compareSchema === 'raw')
          ? opts.compareSchema
          : ((hostSchema === 'v4' && remoteSchema === 'v4') ? 'v4' : 'raw');
        var restoreSchema = (hostSchema === 'v4' || hostSchema === 'raw')
          ? hostSchema
          : ((remoteSchema === 'v4' || remoteSchema === 'raw') ? remoteSchema : compareSchema);

        var normLocal = normalizeListToSchema('regex', list, compareSchema);
        var normRemote = normalizeListToSchema('regex', opts.remoteRegexes, compareSchema);

        return mergeRegexThreeWay(normLocal, opts.baseManifest, normRemote, opts).then(function (mergeRes) {
          var restoredMerged = normalizeListToSchema('regex', mergeRes.merged, restoreSchema);
          if (isDryRun) {
            return {
              ok: true,
              applied: false,
              dryRun: true,
              signatureTier: readTier,
              readSignatureTier: readTier,
              schema: hostSchema,
              writeSchema: restoreSchema,
              merged: restoredMerged,
              stats: mergeRes.stats,
              conflicts: mergeRes.conflicts,
              reason: '当前处于安全演练模式（dryRun=true），未执行写入；如需应用请显式传入 dryRun: false。'
            };
          }

          var writeList = [];
          for (var i = 0; i < restoredMerged.length; i++) {
            writeList.push(opts.keepInternalMeta === true ? restoredMerged[i] : stripInternalMeta(restoredMerged[i]));
          }

          var writeMethod = '';
          if (getApiBinding('replaceTavernRegexes', opts)) {
            writeMethod = 'replaceTavernRegexes';
          } else if (getApiBinding('updateTavernRegexesWith', opts)) {
            writeMethod = 'updateTavernRegexesWith';
          } else {
            return {
              ok: false,
              applied: false,
              dryRun: false,
              gated: true,
              degraded: 'read_only',
              signatureTier: readTier,
              readSignatureTier: readTier,
              schema: hostSchema,
              reason: '当前酒馆助手缺少正则写入接口，无法应用更新。'
            };
          }

          return callRegexWriteWithFallback(writeMethod, writeList, writeOption, opts).then(function (writeRes) {
            return {
              ok: true,
              applied: true,
              dryRun: false,
              writeMethod: writeMethod,
              signatureTier: writeRes.signatureTier,
              readSignatureTier: readTier,
              writeSignatureTier: writeRes.signatureTier,
              schema: hostSchema,
              writeSchema: restoreSchema,
              merged: restoredMerged,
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
      detectWorldbookSchema: detectWorldbookSchema,
      detectRegexSchema: detectRegexSchema,
      normalizeWorldbookToRaw: normalizeWorldbookToRaw,
      normalizeWorldbookToV4: normalizeWorldbookToV4,
      normalizeRegexToRaw: normalizeRegexToRaw,
      normalizeRegexToV4: normalizeRegexToV4,
      callRegexReadWithFallback: callRegexReadWithFallback,
      callRegexWriteWithFallback: callRegexWriteWithFallback,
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
