/* NOAH_COMMUNITY_AUTH:START */
;(function (root, factory) {
  'use strict';
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = factory(root);
  } else if (typeof define === 'function' && define.amd) {
    define(function () { return factory(root); });
  } else {
    factory(root);
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : this), function (root) {
  'use strict';

  var AUTH_VERSION = '1.0.0';
  var GLOBAL_NAME = 'NoahCommunityAuth';
  var DEFAULT_STORAGE_KEY = 'nj_community_auth_v1';
  var DEFAULT_CLOCK_SKEW_SEC = 30;
  var EVENT_CHANGED = 'auth:changed';

  var EVENTS = {
    CHANGED: EVENT_CHANGED,
    LOGIN: 'auth:login',
    LOGOUT: 'auth:logout',
    ERROR: 'auth:error',
    CONFIG: 'auth:config'
  };

  var DEFAULT_SERVERS = {
    dc: {
      id: 'dc',
      name: 'Discord 社区服',
      label: 'Discord',
      authUrl: '',
      callbackParam: 'noah_auth_token',
      serverParam: 'noah_auth_server',
      stateParam: 'state',
      redirectParam: 'redirect_uri',
      issuer: 'noah-dc-community',
      enabled: true,
      secret: '',
      requireSignature: false,
      headerName: 'X-Noah-Community-Token',
      serverHeaderName: 'X-Noah-Community-Server'
    },
    ln: {
      id: 'ln',
      name: 'LN 社区服',
      label: 'LN',
      authUrl: '',
      callbackParam: 'noah_auth_token',
      serverParam: 'noah_auth_server',
      stateParam: 'state',
      redirectParam: 'redirect_uri',
      issuer: 'noah-ln-community',
      enabled: true,
      secret: '',
      requireSignature: false,
      headerName: 'X-Noah-Community-Token',
      serverHeaderName: 'X-Noah-Community-Server'
    }
  };

  var hasOwn = Object.prototype.hasOwnProperty;

  function isFunction(v) {
    return typeof v === 'function';
  }

  function isObject(v) {
    return !!v && typeof v === 'object' && Object.prototype.toString.call(v) === '[object Object]';
  }

  function isArray(v) {
    return Object.prototype.toString.call(v) === '[object Array]';
  }

  function trimStr(v) {
    return String(v == null ? '' : v).replace(/^\s+|\s+$/g, '');
  }

  function cloneShallow(obj) {
    var out = {};
    var k;
    if (!obj || typeof obj !== 'object') return out;
    for (k in obj) {
      if (hasOwn.call(obj, k)) out[k] = obj[k];
    }
    return out;
  }

  function cloneDeep(val) {
    var out, i, k;
    if (val == null || typeof val !== 'object') return val;
    if (isArray(val)) {
      out = [];
      for (i = 0; i < val.length; i++) out.push(cloneDeep(val[i]));
      return out;
    }
    out = {};
    for (k in val) {
      if (hasOwn.call(val, k)) out[k] = cloneDeep(val[k]);
    }
    return out;
  }

  function collectHostCandidates(baseRoot) {
    var list = [];
    function pushUnique(obj) {
      var i;
      if (!obj || typeof obj !== 'object') return;
      try {
        if (!obj.Object) return;
      } catch (_) {
        return;
      }
      for (i = 0; i < list.length; i++) {
        if (list[i] === obj) return;
      }
      list.push(obj);
    }
    try { if (typeof window !== 'undefined' && window.top) pushUnique(window.top); } catch (_) {}
    try { if (typeof window !== 'undefined' && window.parent) pushUnique(window.parent); } catch (_) {}
    try { if (typeof window !== 'undefined') pushUnique(window); } catch (_) {}
    try { if (typeof globalThis !== 'undefined') pushUnique(globalThis); } catch (_) {}
    try { if (baseRoot) pushUnique(baseRoot); } catch (_) {}
    return list;
  }

  function resolveHost(baseRoot) {
    var candidates = collectHostCandidates(baseRoot);
    if (candidates.length > 0) return candidates[0];
    return baseRoot || {};
  }

  function syncHostMirrors(baseRoot, instance) {
    var candidates = collectHostCandidates(baseRoot);
    var i;
    for (i = 0; i < candidates.length; i++) {
      try {
        candidates[i][GLOBAL_NAME] = instance;
      } catch (_) {}
    }
  }

  /* ---- Pure ES5 UTF-8 / Base64URL / SHA-256 / HMAC-SHA256 ---- */

  function utf8ToBytes(str) {
    var s = String(str == null ? '' : str);
    var bytes = [];
    var i, code, next, full;
    for (i = 0; i < s.length; i++) {
      code = s.charCodeAt(i);
      if (code < 0x80) {
        bytes.push(code);
      } else if (code < 0x800) {
        bytes.push(0xc0 | (code >> 6), 0x80 | (code & 0x3f));
      } else if (code >= 0xd800 && code <= 0xdbff && i + 1 < s.length) {
        next = s.charCodeAt(i + 1);
        if (next >= 0xdc00 && next <= 0xdfff) {
          full = ((code - 0xd800) << 10) + (next - 0xdc00) + 0x10000;
          bytes.push(
            0xf0 | (full >> 18),
            0x80 | ((full >> 12) & 0x3f),
            0x80 | ((full >> 6) & 0x3f),
            0x80 | (full & 0x3f)
          );
          i++;
        } else {
          bytes.push(0xef, 0xbf, 0xbd);
        }
      } else {
        bytes.push(
          0xe0 | (code >> 12),
          0x80 | ((code >> 6) & 0x3f),
          0x80 | (code & 0x3f)
        );
      }
    }
    return bytes;
  }

  function bytesToUtf8(bytes) {
    var out = '';
    var i = 0;
    var len = bytes.length;
    var b0, b1, b2, b3, cp;
    while (i < len) {
      b0 = bytes[i++] & 0xff;
      if (b0 < 0x80) {
        out += String.fromCharCode(b0);
      } else if ((b0 & 0xe0) === 0xc0 && i < len) {
        b1 = bytes[i++] & 0x3f;
        out += String.fromCharCode(((b0 & 0x1f) << 6) | b1);
      } else if ((b0 & 0xf0) === 0xe0 && i + 1 < len) {
        b1 = bytes[i++] & 0x3f;
        b2 = bytes[i++] & 0x3f;
        out += String.fromCharCode(((b0 & 0x0f) << 12) | (b1 << 6) | b2);
      } else if ((b0 & 0xf8) === 0xf0 && i + 2 < len) {
        b1 = bytes[i++] & 0x3f;
        b2 = bytes[i++] & 0x3f;
        b3 = bytes[i++] & 0x3f;
        cp = (((b0 & 0x07) << 18) | (b1 << 12) | (b2 << 6) | b3) - 0x10000;
        out += String.fromCharCode(0xd800 + (cp >> 10), 0xdc00 + (cp & 0x3ff));
      } else {
        out += '\ufffd';
      }
    }
    return out;
  }

  var B64_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

  function bytesToBase64Url(bytes) {
    var out = '';
    var i, a, b, c, triple;
    for (i = 0; i < bytes.length; i += 3) {
      a = bytes[i] & 0xff;
      b = i + 1 < bytes.length ? (bytes[i + 1] & 0xff) : 0;
      c = i + 2 < bytes.length ? (bytes[i + 2] & 0xff) : 0;
      triple = (a << 16) | (b << 8) | c;
      out += B64_CHARS.charAt((triple >> 18) & 63);
      out += B64_CHARS.charAt((triple >> 12) & 63);
      if (i + 1 < bytes.length) out += B64_CHARS.charAt((triple >> 6) & 63);
      if (i + 2 < bytes.length) out += B64_CHARS.charAt(triple & 63);
    }
    return out.replace(/\+/g, '-').replace(/\//g, '_');
  }

  function base64UrlToBytes(input) {
    var s = trimStr(input).replace(/-/g, '+').replace(/_/g, '/');
    var pad, i, c0, c1, c2, c3, n;
    var bytes = [];
    if (!s || /[^A-Za-z0-9+/=]/.test(s)) return null;
    pad = s.length % 4;
    if (pad === 1) return null;
    if (pad === 2) s += '==';
    else if (pad === 3) s += '=';
    for (i = 0; i < s.length; i += 4) {
      c0 = B64_CHARS.indexOf(s.charAt(i));
      c1 = B64_CHARS.indexOf(s.charAt(i + 1));
      c2 = s.charAt(i + 2) === '=' ? -1 : B64_CHARS.indexOf(s.charAt(i + 2));
      c3 = s.charAt(i + 3) === '=' ? -1 : B64_CHARS.indexOf(s.charAt(i + 3));
      if (c0 < 0 || c1 < 0 || (c2 < 0 && s.charAt(i + 2) !== '=') || (c3 < 0 && s.charAt(i + 3) !== '=')) {
        return null;
      }
      n = (c0 << 18) | (c1 << 12) | ((c2 < 0 ? 0 : c2) << 6) | (c3 < 0 ? 0 : c3);
      bytes.push((n >> 16) & 0xff);
      if (c2 >= 0) bytes.push((n >> 8) & 0xff);
      if (c3 >= 0) bytes.push(n & 0xff);
    }
    return bytes;
  }

  function encodeBase64UrlString(str) {
    return bytesToBase64Url(utf8ToBytes(str));
  }

  function decodeBase64UrlString(b64u) {
    var bytes = base64UrlToBytes(b64u);
    if (!bytes) return null;
    return bytesToUtf8(bytes);
  }

  function bytesToHex(bytes) {
    var hex = '';
    var i, v;
    for (i = 0; i < bytes.length; i++) {
      v = (bytes[i] & 0xff).toString(16);
      hex += v.length === 1 ? ('0' + v) : v;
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

  function rotr(x, n) {
    return (x >>> n) | (x << (32 - n));
  }

  function sha256Bytes(msgBytes) {
    var h0 = 0x6a09e667;
    var h1 = 0xbb67ae85;
    var h2 = 0x3c6ef372;
    var h3 = 0xa54ff53a;
    var h4 = 0x510e527f;
    var h5 = 0x9b05688c;
    var h6 = 0x1f83d9ab;
    var h7 = 0x5be0cd19;

    var bytes = msgBytes.slice(0);
    var bitLenHi = Math.floor((bytes.length * 8) / 4294967296);
    var bitLenLo = (bytes.length * 8) >>> 0;
    bytes.push(0x80);
    while ((bytes.length % 64) !== 56) bytes.push(0x00);
    bytes.push(
      (bitLenHi >>> 24) & 0xff, (bitLenHi >>> 16) & 0xff, (bitLenHi >>> 8) & 0xff, bitLenHi & 0xff,
      (bitLenLo >>> 24) & 0xff, (bitLenLo >>> 16) & 0xff, (bitLenLo >>> 8) & 0xff, bitLenLo & 0xff
    );

    var w = new Array(64);
    var offset, i, a, b, c, d, e, f, g, h, s0, s1, ch, maj, t1, t2;

    for (offset = 0; offset < bytes.length; offset += 64) {
      for (i = 0; i < 16; i++) {
        w[i] = (
          ((bytes[offset + i * 4] & 0xff) << 24) |
          ((bytes[offset + i * 4 + 1] & 0xff) << 16) |
          ((bytes[offset + i * 4 + 2] & 0xff) << 8) |
          (bytes[offset + i * 4 + 3] & 0xff)
        ) >>> 0;
      }
      for (i = 16; i < 64; i++) {
        s0 = (rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3)) >>> 0;
        s1 = (rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10)) >>> 0;
        w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
      }

      a = h0; b = h1; c = h2; d = h3;
      e = h4; f = h5; g = h6; h = h7;

      for (i = 0; i < 64; i++) {
        s1 = (rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25)) >>> 0;
        ch = ((e & f) ^ ((~e) & g)) >>> 0;
        t1 = (h + s1 + ch + SHA256_K[i] + w[i]) >>> 0;
        s0 = (rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22)) >>> 0;
        maj = ((a & b) ^ (a & c) ^ (b & c)) >>> 0;
        t2 = (s0 + maj) >>> 0;

        h = g;
        g = f;
        f = e;
        e = (d + t1) >>> 0;
        d = c;
        c = b;
        b = a;
        a = (t1 + t2) >>> 0;
      }

      h0 = (h0 + a) >>> 0;
      h1 = (h1 + b) >>> 0;
      h2 = (h2 + c) >>> 0;
      h3 = (h3 + d) >>> 0;
      h4 = (h4 + e) >>> 0;
      h5 = (h5 + f) >>> 0;
      h6 = (h6 + g) >>> 0;
      h7 = (h7 + h) >>> 0;
    }

    var words = [h0, h1, h2, h3, h4, h5, h6, h7];
    var out = [];
    for (i = 0; i < words.length; i++) {
      out.push(
        (words[i] >>> 24) & 0xff,
        (words[i] >>> 16) & 0xff,
        (words[i] >>> 8) & 0xff,
        words[i] & 0xff
      );
    }
    return out;
  }

  function hmacSha256Bytes(keyStr, messageStr) {
    var keyBytes = utf8ToBytes(keyStr);
    var msgBytes = utf8ToBytes(messageStr);
    var blockSize = 64;
    var i;
    if (keyBytes.length > blockSize) keyBytes = sha256Bytes(keyBytes);
    while (keyBytes.length < blockSize) keyBytes.push(0x00);

    var oPad = [];
    var iPad = [];
    for (i = 0; i < blockSize; i++) {
      oPad.push(keyBytes[i] ^ 0x5c);
      iPad.push(keyBytes[i] ^ 0x36);
    }
    var inner = sha256Bytes(iPad.concat(msgBytes));
    return sha256Bytes(oPad.concat(inner));
  }

  function timingSafeEqual(a, b) {
    var sa = String(a == null ? '' : a);
    var sb = String(b == null ? '' : b);
    var diff = sa.length ^ sb.length;
    var len = Math.max(sa.length, sb.length);
    var i;
    for (i = 0; i < len; i++) {
      diff |= (sa.charCodeAt(i) || 0) ^ (sb.charCodeAt(i) || 0);
    }
    return diff === 0;
  }

  /* ---- URL / Query / Hash Parsing (Pure ES5) ---- */

  function safeDecodeURIComponent(str) {
    try {
      return decodeURIComponent(String(str || '').replace(/\+/g, ' '));
    } catch (_) {
      return String(str || '');
    }
  }

  function parseQuerySegment(seg) {
    var params = {};
    var clean = String(seg || '').replace(/^[?#]+/, '');
    var pairs, i, idx, k, v;
    if (!clean) return params;
    pairs = clean.split('&');
    for (i = 0; i < pairs.length; i++) {
      if (!pairs[i]) continue;
      idx = pairs[i].indexOf('=');
      if (idx < 0) {
        k = safeDecodeURIComponent(pairs[i]);
        v = '';
      } else {
        k = safeDecodeURIComponent(pairs[i].slice(0, idx));
        v = safeDecodeURIComponent(pairs[i].slice(idx + 1));
      }
      if (k) params[k] = v;
    }
    return params;
  }

  function appendQueryParams(baseUrl, additions) {
    var url = trimStr(baseUrl);
    var hashIdx, hashPart, beforeHash, qIdx, pathPart, existingQuery;
    var merged, k, parts;
    if (!url) return '';
    hashIdx = url.indexOf('#');
    if (hashIdx >= 0) {
      hashPart = url.slice(hashIdx);
      beforeHash = url.slice(0, hashIdx);
    } else {
      hashPart = '';
      beforeHash = url;
    }
    qIdx = beforeHash.indexOf('?');
    if (qIdx >= 0) {
      pathPart = beforeHash.slice(0, qIdx);
      existingQuery = parseQuerySegment(beforeHash.slice(qIdx + 1));
    } else {
      pathPart = beforeHash;
      existingQuery = {};
    }
    merged = cloneShallow(existingQuery);
    for (k in additions) {
      if (hasOwn.call(additions, k) && additions[k] != null && additions[k] !== '') {
        merged[k] = String(additions[k]);
      }
    }
    parts = [];
    for (k in merged) {
      if (hasOwn.call(merged, k)) {
        parts.push(encodeURIComponent(k) + '=' + encodeURIComponent(merged[k]));
      }
    }
    return pathPart + (parts.length ? ('?' + parts.join('&')) : '') + hashPart;
  }

  function normalizeTimestampMs(raw) {
    var num, parsed;
    if (raw == null || raw === '') return NaN;
    if (typeof raw === 'number') {
      if (!isFinite(raw) || raw <= 0) return NaN;
      return raw < 1000000000000 ? Math.floor(raw * 1000) : Math.floor(raw);
    }
    if (typeof raw === 'string') {
      num = Number(trimStr(raw));
      if (isFinite(num) && num > 0) {
        return num < 1000000000000 ? Math.floor(num * 1000) : Math.floor(num);
      }
      parsed = Date.parse(raw);
      return isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : NaN;
    }
    return NaN;
  }

  function generateNonce() {
    var rnd = '';
    var i;
    for (i = 0; i < 4; i++) {
      rnd += Math.floor(Math.random() * 0x100000000).toString(36);
    }
    return 'st_' + (new Date().getTime()).toString(36) + '_' + rnd.slice(0, 16);
  }

  /* ---- Core Instance Factory ---- */

  function createCommunityAuth(initOptions) {
    var opts = isObject(initOptions) ? initOptions : {};
    var host = opts.host || resolveHost(root);
    var storageKey = trimStr(opts.storageKey) || DEFAULT_STORAGE_KEY;
    var clockSkewSec = typeof opts.clockSkewSec === 'number' && isFinite(opts.clockSkewSec)
      ? Math.max(0, opts.clockSkewSec)
      : DEFAULT_CLOCK_SKEW_SEC;
    var nowProvider = isFunction(opts.now) ? opts.now : function () { return new Date().getTime(); };
    var globalVerifier = isFunction(opts.verifier) ? opts.verifier : null;

    var servers = cloneDeep(DEFAULT_SERVERS);
    var listeners = {};
    var pendingStates = {};
    var memoryStore = {
      version: 1,
      updatedAt: 0,
      sessions: {}
    };
    var storageMode = 'memory';

    function getNowMs() {
      var v = nowProvider();
      return (typeof v === 'number' && isFinite(v)) ? v : new Date().getTime();
    }

    function normalizeServerId(raw) {
      return trimStr(raw).toLowerCase();
    }

    function isKnownServer(serverId) {
      var id = normalizeServerId(serverId);
      return !!(id && hasOwn.call(servers, id));
    }

    function isServerEnabled(serverId) {
      var id = normalizeServerId(serverId);
      return isKnownServer(id) && servers[id].enabled !== false;
    }

    function resolveLocalStorage() {
      var candidates = [];
      var i, st, probeKey;
      try { if (host && host.localStorage) candidates.push(host.localStorage); } catch (_) {}
      try { if (typeof window !== 'undefined' && window.localStorage) candidates.push(window.localStorage); } catch (_) {}
      try { if (typeof globalThis !== 'undefined' && globalThis.localStorage) candidates.push(globalThis.localStorage); } catch (_) {}
      try { if (typeof localStorage !== 'undefined') candidates.push(localStorage); } catch (_) {}

      probeKey = '__nj_ca_probe__';
      for (i = 0; i < candidates.length; i++) {
        st = candidates[i];
        if (!st || !isFunction(st.getItem) || !isFunction(st.setItem)) continue;
        try {
          st.setItem(probeKey, '1');
          st.removeItem(probeKey);
          return st;
        } catch (_) {}
      }
      return null;
    }

    function loadStore() {
      var st = resolveLocalStorage();
      var raw, parsed;
      if (st) {
        storageMode = 'localStorage';
        try {
          raw = st.getItem(storageKey);
          if (raw) {
            parsed = JSON.parse(raw);
            if (isObject(parsed) && isObject(parsed.sessions)) {
              memoryStore = {
                version: parsed.version || 1,
                updatedAt: typeof parsed.updatedAt === 'number' ? parsed.updatedAt : 0,
                sessions: cloneDeep(parsed.sessions)
              };
              return memoryStore;
            }
          }
        } catch (_) {}
        return memoryStore;
      }
      storageMode = 'memory';
      return memoryStore;
    }

    function saveStore(store) {
      var st = resolveLocalStorage();
      memoryStore = {
        version: 1,
        updatedAt: getNowMs(),
        sessions: cloneDeep(store && store.sessions ? store.sessions : {})
      };
      if (st) {
        try {
          st.setItem(storageKey, JSON.stringify(memoryStore));
          storageMode = 'localStorage';
          return true;
        } catch (_) {
          storageMode = 'memory';
        }
      } else {
        storageMode = 'memory';
      }
      return false;
    }

    function removeStore() {
      var st = resolveLocalStorage();
      memoryStore = {
        version: 1,
        updatedAt: getNowMs(),
        sessions: {}
      };
      if (st) {
        try {
          st.removeItem(storageKey);
          storageMode = 'localStorage';
        } catch (_) {
          storageMode = 'memory';
        }
      }
    }

    /* ---- Event Bus ---- */

    function on(eventName, handler) {
      var name = trimStr(eventName);
      if (!name || !isFunction(handler)) return function () {};
      if (!listeners[name]) listeners[name] = [];
      if (listeners[name].indexOf(handler) < 0) listeners[name].push(handler);
      return function () {
        off(name, handler);
      };
    }

    function off(eventName, handler) {
      var name = trimStr(eventName);
      var arr, idx;
      if (!name || !listeners[name]) return;
      if (!handler) {
        listeners[name] = [];
        return;
      }
      arr = listeners[name];
      idx = arr.indexOf(handler);
      if (idx >= 0) arr.splice(idx, 1);
    }

    function emit(eventName, payload) {
      var name = trimStr(eventName);
      var arr, i, snapshot;
      if (!name) return payload;
      arr = listeners[name] ? listeners[name].slice(0) : [];
      for (i = 0; i < arr.length; i++) {
        try {
          arr[i](payload);
        } catch (_) {}
      }
      try {
        if (host && isFunction(host.dispatchEvent) && isFunction(host.CustomEvent)) {
          snapshot = cloneDeep(payload);
          host.dispatchEvent(new host.CustomEvent('noah-community-' + name, { detail: snapshot }));
        }
      } catch (_) {}
      return payload;
    }

    function emitAuthChanged(reason, extra) {
      var status = getStatus();
      var detail = cloneShallow(extra);
      detail.event = EVENT_CHANGED;
      detail.reason = reason || 'update';
      detail.ts = getNowMs();
      detail.status = status;
      detail.verified = status.verified;
      detail.authorized = status.authorized;
      detail.activeServer = status.activeServer;
      detail.verifiedServers = status.verifiedServers.slice(0);
      emit(EVENT_CHANGED, detail);
      return detail;
    }

    /* ---- Token Signing & Verification ---- */

    function signToken(payload, secret, header) {
      var hdr = isObject(header) ? cloneShallow(header) : {};
      var bdy = isObject(payload) ? cloneDeep(payload) : {};
      var hStr, pStr, signingInput, sig;
      if (!hdr.alg) hdr.alg = 'HS256';
      if (!hdr.typ) hdr.typ = 'NOAH_AUTH';
      hStr = encodeBase64UrlString(JSON.stringify(hdr));
      pStr = encodeBase64UrlString(JSON.stringify(bdy));
      signingInput = hStr + '.' + pStr;
      sig = bytesToBase64Url(hmacSha256Bytes(String(secret == null ? '' : secret), signingInput));
      return signingInput + '.' + sig;
    }

    function inferServerIdFromPayload(payload) {
      var direct, iss, k;
      if (!isObject(payload)) return '';
      direct = normalizeServerId(payload.serverId || payload.server || payload.srv || payload.provider);
      if (direct) return direct;
      iss = trimStr(payload.iss || payload.issuer);
      if (iss) {
        for (k in servers) {
          if (hasOwn.call(servers, k) && servers[k].issuer && servers[k].issuer === iss) {
            return k;
          }
        }
      }
      return '';
    }

    function failVerify(reason, partial) {
      var out = cloneShallow(partial);
      out.valid = false;
      out.reason = reason || 'invalid_token';
      if (!hasOwn.call(out, 'serverId')) out.serverId = '';
      if (!hasOwn.call(out, 'payload')) out.payload = null;
      if (!hasOwn.call(out, 'header')) out.header = null;
      if (!hasOwn.call(out, 'expiresAt')) out.expiresAt = 0;
      if (!hasOwn.call(out, 'remainingMs')) out.remainingMs = 0;
      if (!hasOwn.call(out, 'signatureVerified')) out.signatureVerified = false;
      if (!hasOwn.call(out, 'verificationMode')) out.verificationMode = 'none';
      return out;
    }

    function verifyToken(token, verifyOptions) {
      var vOpts = isObject(verifyOptions) ? verifyOptions : {};
      var rawToken = typeof token === 'string' ? trimStr(token) : '';
      var parts, headerStr, payloadStr, headerObj, payloadObj, signingInput, sigPart;
      var expectedServerId, inferredServerId, serverId, srvCfg;
      var nowMs, skewMs, expRaw, expMs, nbfRaw, nbfMs, payloadIss;
      var verifierFn, verifierRes, secret, expectedSigB64, expectedSigHex, sigOk, alg;

      if (!rawToken) return failVerify('empty_token');
      parts = rawToken.split('.');
      if (parts.length !== 2 && parts.length !== 3) {
        return failVerify('invalid_format');
      }

      if (parts.length === 3) {
        headerStr = decodeBase64UrlString(parts[0]);
        payloadStr = decodeBase64UrlString(parts[1]);
        sigPart = parts[2];
        signingInput = parts[0] + '.' + parts[1];
        if (!headerStr || !payloadStr || !sigPart) return failVerify('invalid_encoding');
        try {
          headerObj = JSON.parse(headerStr);
          payloadObj = JSON.parse(payloadStr);
        } catch (_) {
          return failVerify('invalid_json');
        }
        if (!isObject(headerObj) || !isObject(payloadObj)) return failVerify('invalid_payload');
        alg = trimStr(headerObj.alg).toLowerCase();
        if (alg === 'none') return failVerify('unsigned_alg_rejected', { header: headerObj, payload: payloadObj });
      } else {
        headerObj = { alg: 'HS256', typ: 'NOAH_COMPACT' };
        payloadStr = decodeBase64UrlString(parts[0]);
        sigPart = parts[1];
        signingInput = parts[0];
        if (!payloadStr || !sigPart) return failVerify('invalid_encoding');
        try {
          payloadObj = JSON.parse(payloadStr);
        } catch (_) {
          return failVerify('invalid_json');
        }
        if (!isObject(payloadObj)) return failVerify('invalid_payload');
      }

      if (!/^[A-Za-z0-9_-]{8,}$/.test(sigPart)) {
        return failVerify('invalid_signature_format', { header: headerObj, payload: payloadObj });
      }

      expectedServerId = normalizeServerId(vOpts.serverId);
      inferredServerId = inferServerIdFromPayload(payloadObj);
      serverId = expectedServerId || inferredServerId;

      if (expectedServerId && inferredServerId && expectedServerId !== inferredServerId) {
        return failVerify('server_mismatch', {
          serverId: expectedServerId,
          header: headerObj,
          payload: payloadObj
        });
      }

      if (!isKnownServer(serverId)) {
        return failVerify('unknown_server', {
          serverId: serverId,
          header: headerObj,
          payload: payloadObj
        });
      }

      srvCfg = servers[serverId];
      if (srvCfg.enabled === false) {
        return failVerify('server_disabled', {
          serverId: serverId,
          header: headerObj,
          payload: payloadObj
        });
      }

      payloadIss = trimStr(payloadObj.iss || payloadObj.issuer);
      if (srvCfg.issuer && payloadIss && payloadIss !== srvCfg.issuer) {
        return failVerify('issuer_mismatch', {
          serverId: serverId,
          header: headerObj,
          payload: payloadObj
        });
      }

      nowMs = typeof vOpts.nowMs === 'number' && isFinite(vOpts.nowMs) ? vOpts.nowMs : getNowMs();
      skewMs = (typeof vOpts.clockSkewSec === 'number' && isFinite(vOpts.clockSkewSec)
        ? Math.max(0, vOpts.clockSkewSec)
        : clockSkewSec) * 1000;

      expRaw = hasOwn.call(payloadObj, 'expiresAt') ? payloadObj.expiresAt : payloadObj.exp;
      expMs = normalizeTimestampMs(expRaw);
      if (!isFinite(expMs)) {
        return failVerify('missing_expiration', {
          serverId: serverId,
          header: headerObj,
          payload: payloadObj
        });
      }
      if (nowMs >= expMs + skewMs) {
        return failVerify('token_expired', {
          serverId: serverId,
          header: headerObj,
          payload: payloadObj,
          expiresAt: expMs,
          remainingMs: 0
        });
      }

      nbfRaw = hasOwn.call(payloadObj, 'nbf') ? payloadObj.nbf : payloadObj.notBefore;
      if (nbfRaw != null && nbfRaw !== '') {
        nbfMs = normalizeTimestampMs(nbfRaw);
        if (isFinite(nbfMs) && (nowMs + skewMs) < nbfMs) {
          return failVerify('token_not_yet_valid', {
            serverId: serverId,
            header: headerObj,
            payload: payloadObj,
            expiresAt: expMs,
            remainingMs: Math.max(0, expMs - nowMs)
          });
        }
      }

      verifierFn = isFunction(vOpts.verifier)
        ? vOpts.verifier
        : (isFunction(srvCfg.verifier) ? srvCfg.verifier : globalVerifier);

      if (verifierFn) {
        try {
          verifierRes = verifierFn({
            token: rawToken,
            rawParts: parts.slice(0),
            signingInput: signingInput,
            signature: sigPart,
            header: cloneDeep(headerObj),
            payload: cloneDeep(payloadObj),
            serverId: serverId,
            serverConfig: cloneShallow(srvCfg),
            nowMs: nowMs
          });
        } catch (err) {
          return failVerify('verifier_error', {
            serverId: serverId,
            header: headerObj,
            payload: payloadObj,
            expiresAt: expMs,
            error: err && err.message ? err.message : String(err)
          });
        }
        if (verifierRes === false || (isObject(verifierRes) && verifierRes.valid === false)) {
          return failVerify(
            (isObject(verifierRes) && verifierRes.reason) ? verifierRes.reason : 'verifier_rejected',
            {
              serverId: serverId,
              header: headerObj,
              payload: payloadObj,
              expiresAt: expMs
            }
          );
        }
        return {
          valid: true,
          reason: 'ok',
          serverId: serverId,
          header: headerObj,
          payload: (isObject(verifierRes) && isObject(verifierRes.payload)) ? verifierRes.payload : payloadObj,
          expiresAt: expMs,
          remainingMs: Math.max(0, expMs - nowMs),
          signatureVerified: true,
          verificationMode: 'custom_verifier'
        };
      }

      secret = trimStr(vOpts.secret != null ? vOpts.secret : srvCfg.secret);
      if (secret) {
        var digest = hmacSha256Bytes(secret, signingInput);
        expectedSigB64 = bytesToBase64Url(digest);
        expectedSigHex = bytesToHex(digest);
        sigOk = timingSafeEqual(sigPart, expectedSigB64) || timingSafeEqual(sigPart.toLowerCase(), expectedSigHex);
        if (!sigOk) {
          return failVerify('invalid_signature', {
            serverId: serverId,
            header: headerObj,
            payload: payloadObj,
            expiresAt: expMs
          });
        }
        return {
          valid: true,
          reason: 'ok',
          serverId: serverId,
          header: headerObj,
          payload: payloadObj,
          expiresAt: expMs,
          remainingMs: Math.max(0, expMs - nowMs),
          signatureVerified: true,
          verificationMode: 'hmac_sha256'
        };
      }

      if (vOpts.requireSignature === true || srvCfg.requireSignature === true) {
        return failVerify('signature_verifier_required', {
          serverId: serverId,
          header: headerObj,
          payload: payloadObj,
          expiresAt: expMs
        });
      }

      return {
        valid: true,
        reason: 'ok',
        serverId: serverId,
        header: headerObj,
        payload: payloadObj,
        expiresAt: expMs,
        remainingMs: Math.max(0, expMs - nowMs),
        signatureVerified: false,
        verificationMode: 'structural'
      };
    }

    /* ---- Session Prune & Inspection ---- */

    function isSessionValid(serverId, session, nowMs) {
      var id = normalizeServerId(serverId);
      var expMs, check;
      if (!isServerEnabled(id)) return false;
      if (!isObject(session) || typeof session.token !== 'string' || !session.token) return false;
      expMs = normalizeTimestampMs(session.expiresAt);
      if (!isFinite(expMs) || nowMs >= expMs + (clockSkewSec * 1000)) return false;
      check = verifyToken(session.token, { serverId: id, nowMs: nowMs });
      return !!(check && check.valid);
    }

    function readCleanSessions(emitOnPrune) {
      var store = loadStore();
      var nowMs = getNowMs();
      var cleaned = {};
      var changed = false;
      var k, sess;

      for (k in store.sessions) {
        if (!hasOwn.call(store.sessions, k)) continue;
        sess = store.sessions[k];
        if (isSessionValid(k, sess, nowMs)) {
          cleaned[k] = sess;
        } else {
          changed = true;
        }
      }

      if (changed) {
        saveStore({ sessions: cleaned });
        if (emitOnPrune) {
          emitAuthChanged('expired_pruned', {});
        }
      }
      return cleaned;
    }

    function getVerifiedServers() {
      var sessions = readCleanSessions(false);
      var list = [];
      var k;
      for (k in servers) {
        if (hasOwn.call(servers, k) && hasOwn.call(sessions, k)) {
          list.push(k);
        }
      }
      return list;
    }

    function selectActiveServer(sessions) {
      var bestId = null;
      var bestScore = -1;
      var k, s, score;
      for (k in sessions) {
        if (!hasOwn.call(sessions, k)) continue;
        s = sessions[k];
        score = typeof s.verifiedAt === 'number' ? s.verifiedAt : (s.expiresAt || 0);
        if (score >= bestScore) {
          bestScore = score;
          bestId = k;
        }
      }
      return bestId;
    }

    /* ---- Public API Methods ---- */

    function configure(arg1, arg2) {
      var k, srvPatch, targetId, patch;
      if (typeof arg1 === 'string' && isObject(arg2)) {
        targetId = normalizeServerId(arg1);
        if (!isKnownServer(targetId)) {
          return { ok: false, reason: 'unknown_server', serverId: targetId };
        }
        patch = arg2;
        for (k in patch) {
          if (hasOwn.call(patch, k) && k !== 'id') {
            servers[targetId][k] = patch[k];
          }
        }
        emit(EVENTS.CONFIG, { serverId: targetId, config: getServerConfig(targetId) });
        emitAuthChanged('configure', { serverId: targetId });
        return { ok: true, serverId: targetId, config: getServerConfig(targetId) };
      }

      if (!isObject(arg1)) return { ok: false, reason: 'invalid_config' };

      if (typeof arg1.storageKey === 'string' && trimStr(arg1.storageKey)) {
        storageKey = trimStr(arg1.storageKey);
      }
      if (typeof arg1.clockSkewSec === 'number' && isFinite(arg1.clockSkewSec)) {
        clockSkewSec = Math.max(0, arg1.clockSkewSec);
      }
      if (isFunction(arg1.now)) {
        nowProvider = arg1.now;
      }
      if (hasOwn.call(arg1, 'verifier')) {
        globalVerifier = isFunction(arg1.verifier) ? arg1.verifier : null;
      }

      if (isObject(arg1.servers)) {
        for (k in arg1.servers) {
          if (!hasOwn.call(arg1.servers, k)) continue;
          targetId = normalizeServerId(k);
          srvPatch = arg1.servers[k];
          if (!isKnownServer(targetId) || !isObject(srvPatch)) continue;
          var field;
          for (field in srvPatch) {
            if (hasOwn.call(srvPatch, field) && field !== 'id') {
              servers[targetId][field] = srvPatch[field];
            }
          }
        }
      }

      emit(EVENTS.CONFIG, { config: getConfig() });
      emitAuthChanged('configure', {});
      return { ok: true, config: getConfig() };
    }

    function sanitizeServerConfig(cfg) {
      var copy = cloneShallow(cfg);
      copy.hasSecret = !!(copy.secret && trimStr(copy.secret));
      delete copy.secret;
      copy.hasVerifier = isFunction(copy.verifier);
      delete copy.verifier;
      return copy;
    }

    function getServerConfig(serverId) {
      var id = normalizeServerId(serverId);
      if (!isKnownServer(id)) return null;
      return sanitizeServerConfig(servers[id]);
    }

    function listServers() {
      var out = [];
      var k;
      for (k in servers) {
        if (hasOwn.call(servers, k)) out.push(sanitizeServerConfig(servers[k]));
      }
      return out;
    }

    function getConfig() {
      var srvMap = {};
      var k;
      for (k in servers) {
        if (hasOwn.call(servers, k)) srvMap[k] = sanitizeServerConfig(servers[k]);
      }
      return {
        version: AUTH_VERSION,
        policy: 'OR',
        storageKey: storageKey,
        storageMode: storageMode,
        clockSkewSec: clockSkewSec,
        hasGlobalVerifier: isFunction(globalVerifier),
        servers: srvMap
      };
    }

    function buildAuthUrl(serverId, buildOptions) {
      var id = normalizeServerId(serverId);
      var bOpts = isObject(buildOptions) ? buildOptions : {};
      var srvCfg, baseUrl, state, redirectUri, params, k;

      if (!isServerEnabled(id)) return '';
      srvCfg = servers[id];
      baseUrl = trimStr(bOpts.authUrl || srvCfg.authUrl);
      if (!baseUrl) return '';

      state = trimStr(bOpts.state) || generateNonce();
      pendingStates[state] = {
        serverId: id,
        createdAt: getNowMs()
      };

      redirectUri = trimStr(bOpts.redirectUri || bOpts.redirectUrl);
      if (!redirectUri) {
        try {
          if (host && host.location && host.location.href) {
            redirectUri = String(host.location.href).split('#')[0];
          }
        } catch (_) {}
      }

      params = {};
      params[srvCfg.serverParam || 'noah_auth_server'] = id;
      params[srvCfg.stateParam || 'state'] = state;
      params.callback_param = srvCfg.callbackParam || 'noah_auth_token';
      if (redirectUri) params[srvCfg.redirectParam || 'redirect_uri'] = redirectUri;
      if (srvCfg.issuer) params.issuer = srvCfg.issuer;

      if (isObject(bOpts.extraParams)) {
        for (k in bOpts.extraParams) {
          if (hasOwn.call(bOpts.extraParams, k)) params[k] = bOpts.extraParams[k];
        }
      }

      return appendQueryParams(baseUrl, params);
    }

    function parseCallback(inputUrl) {
      var raw = '';
      var queryPart = '';
      var hashPart = '';
      var hashQueryPart = '';
      var qIdx, hIdx, hqIdx;
      var qParams, hParams, merged, k;
      var token = '';
      var serverId = '';
      var state = '';
      var error = '';
      var errorDescription = '';
      var source = 'none';
      var tokenKeys = ['noah_auth_token', 'token', 'auth_token', 'access_token', 'noah_token'];
      var serverKeys = ['noah_auth_server', 'server', 'serverId', 'provider'];
      var i, srv, cp, sp;

      for (k in servers) {
        if (!hasOwn.call(servers, k)) continue;
        srv = servers[k];
        cp = trimStr(srv.callbackParam);
        sp = trimStr(srv.serverParam);
        if (cp && tokenKeys.indexOf(cp) < 0) tokenKeys.unshift(cp);
        if (sp && serverKeys.indexOf(sp) < 0) serverKeys.unshift(sp);
      }

      if (typeof inputUrl === 'string') {
        raw = trimStr(inputUrl);
      } else {
        try {
          if (host && host.location && host.location.href) {
            raw = String(host.location.href);
          } else if (typeof window !== 'undefined' && window.location && window.location.href) {
            raw = String(window.location.href);
          }
        } catch (_) {}
      }

      if (raw) {
        hIdx = raw.indexOf('#');
        if (hIdx >= 0) {
          hashPart = raw.slice(hIdx + 1);
          raw = raw.slice(0, hIdx);
        }
        qIdx = raw.indexOf('?');
        if (qIdx >= 0) {
          queryPart = raw.slice(qIdx + 1);
        } else if (!hIdx && raw.indexOf('=') >= 0 && raw.indexOf('://') < 0) {
          queryPart = raw;
        }
        if (hashPart) {
          hqIdx = hashPart.indexOf('?');
          if (hqIdx >= 0) {
            hashQueryPart = hashPart.slice(hqIdx + 1);
          } else if (hashPart.indexOf('=') >= 0) {
            hashQueryPart = hashPart;
          }
        }
      }

      qParams = parseQuerySegment(queryPart);
      hParams = parseQuerySegment(hashQueryPart);

      var hasQ = Object.keys(qParams).length > 0;
      var hasH = Object.keys(hParams).length > 0;
      if (hasQ && hasH) source = 'both';
      else if (hasQ) source = 'query';
      else if (hasH) source = 'hash';

      merged = cloneShallow(qParams);
      for (k in hParams) {
        if (hasOwn.call(hParams, k) && !hasOwn.call(merged, k)) {
          merged[k] = hParams[k];
        }
      }

      for (i = 0; i < tokenKeys.length; i++) {
        if (merged[tokenKeys[i]]) {
          token = trimStr(merged[tokenKeys[i]]);
          break;
        }
      }
      for (i = 0; i < serverKeys.length; i++) {
        if (merged[serverKeys[i]]) {
          serverId = normalizeServerId(merged[serverKeys[i]]);
          break;
        }
      }

      state = trimStr(merged.state);
      error = trimStr(merged.error);
      errorDescription = trimStr(merged.error_description || merged.errorDescription);

      if (!serverId && state && pendingStates[state]) {
        serverId = pendingStates[state].serverId;
      }

      if (!serverId && token) {
        var tokenParts = token.split('.');
        var pRaw = tokenParts.length === 3 ? decodeBase64UrlString(tokenParts[1])
          : (tokenParts.length === 2 ? decodeBase64UrlString(tokenParts[0]) : null);
        if (pRaw) {
          try {
            serverId = inferServerIdFromPayload(JSON.parse(pRaw));
          } catch (_) {}
        }
      }

      return {
        found: !!(token || error),
        token: token,
        serverId: serverId,
        state: state,
        error: error,
        errorDescription: errorDescription,
        params: merged,
        source: source
      };
    }

    function extractUserProfile(payload) {
      if (!isObject(payload)) return {};
      return {
        id: trimStr(payload.sub || payload.uid || payload.userId || payload.id),
        name: trimStr(payload.name || payload.username || payload.displayName || payload.nick),
        guildId: trimStr(payload.guildId || payload.guild_id || payload.communityId),
        roles: isArray(payload.roles) ? payload.roles.slice(0) : []
      };
    }

    function loginWithToken(arg1, arg2, arg3) {
      var serverId = '';
      var token = '';
      var loginOpts = {};
      var verified, store, session;

      if (typeof arg2 === 'string') {
        serverId = normalizeServerId(arg1);
        token = arg2;
        loginOpts = isObject(arg3) ? cloneShallow(arg3) : {};
      } else {
        token = typeof arg1 === 'string' ? arg1 : '';
        loginOpts = isObject(arg2) ? cloneShallow(arg2) : {};
        serverId = normalizeServerId(loginOpts.serverId);
      }

      if (serverId) loginOpts.serverId = serverId;
      verified = verifyToken(token, loginOpts);

      if (!verified.valid) {
        emit(EVENTS.ERROR, {
          stage: 'loginWithToken',
          serverId: verified.serverId || serverId,
          reason: verified.reason
        });
        return {
          ok: false,
          reason: verified.reason,
          serverId: verified.serverId || serverId,
          verification: verified
        };
      }

      store = loadStore();
      session = {
        serverId: verified.serverId,
        token: trimStr(token),
        payload: cloneDeep(verified.payload),
        user: extractUserProfile(verified.payload),
        verifiedAt: getNowMs(),
        expiresAt: verified.expiresAt,
        signatureVerified: verified.signatureVerified,
        verificationMode: verified.verificationMode
      };

      store.sessions[verified.serverId] = session;
      saveStore(store);

      emit(EVENTS.LOGIN, { serverId: verified.serverId, session: cloneDeep(session) });
      emitAuthChanged('login', { serverId: verified.serverId });

      return {
        ok: true,
        reason: 'ok',
        serverId: verified.serverId,
        session: cloneDeep(session),
        verification: verified,
        status: getStatus()
      };
    }

    function handleCallback(inputUrl, cbOptions) {
      var optsObj = isObject(cbOptions) ? cbOptions : {};
      var parsed = parseCallback(inputUrl);
      var loginRes;

      if (!parsed.found) {
        return { ok: false, reason: 'no_callback_params', parsed: parsed };
      }
      if (parsed.error) {
        emit(EVENTS.ERROR, {
          stage: 'handleCallback',
          serverId: parsed.serverId,
          reason: parsed.error,
          errorDescription: parsed.errorDescription
        });
        return {
          ok: false,
          reason: parsed.error,
          errorDescription: parsed.errorDescription,
          serverId: parsed.serverId,
          parsed: parsed
        };
      }

      if (optsObj.requireState === true) {
        if (!parsed.state || !pendingStates[parsed.state]) {
          emit(EVENTS.ERROR, {
            stage: 'handleCallback',
            serverId: parsed.serverId,
            reason: 'invalid_state'
          });
          return { ok: false, reason: 'invalid_state', serverId: parsed.serverId, parsed: parsed };
        }
      }

      if (parsed.state && pendingStates[parsed.state]) {
        delete pendingStates[parsed.state];
      }

      loginRes = loginWithToken(
        parsed.serverId || optsObj.serverId || '',
        parsed.token,
        optsObj
      );
      loginRes.parsed = parsed;
      return loginRes;
    }

    function isVerified(serverId) {
      var sessions = readCleanSessions(false);
      var id;
      if (serverId != null && trimStr(serverId) !== '') {
        id = normalizeServerId(serverId);
        return !!(isServerEnabled(id) && hasOwn.call(sessions, id));
      }
      return getVerifiedServers().length > 0;
    }

    function isAuthorized(serverId) {
      return isVerified(serverId);
    }

    function getStatus() {
      var sessions = readCleanSessions(false);
      var nowMs = getNowMs();
      var verifiedServers = [];
      var serverStatus = {};
      var k, srv, sess, activeId;

      for (k in servers) {
        if (!hasOwn.call(servers, k)) continue;
        srv = servers[k];
        sess = hasOwn.call(sessions, k) ? sessions[k] : null;
        if (sess) verifiedServers.push(k);
        serverStatus[k] = {
          id: k,
          name: srv.name,
          label: srv.label,
          enabled: srv.enabled !== false,
          configured: !!trimStr(srv.authUrl),
          verified: !!sess,
          expiresAt: sess ? sess.expiresAt : 0,
          remainingMs: sess ? Math.max(0, sess.expiresAt - nowMs) : 0,
          verifiedAt: sess ? sess.verifiedAt : 0,
          signatureVerified: sess ? !!sess.signatureVerified : false,
          verificationMode: sess ? sess.verificationMode : 'none',
          user: sess ? cloneDeep(sess.user) : null
        };
      }

      activeId = selectActiveServer(sessions);

      return {
        version: AUTH_VERSION,
        policy: 'OR',
        verified: verifiedServers.length > 0,
        authorized: verifiedServers.length > 0,
        activeServer: activeId,
        verifiedServers: verifiedServers,
        servers: serverStatus,
        storageMode: storageMode,
        updatedAt: memoryStore.updatedAt || 0
      };
    }

    function getAuthHeaders(serverId) {
      var sessions = readCleanSessions(false);
      var targetId = serverId ? normalizeServerId(serverId) : selectActiveServer(sessions);
      var sess, srv, headers;

      if (!targetId || !hasOwn.call(sessions, targetId)) return {};
      sess = sessions[targetId];
      srv = servers[targetId];
      headers = {
        Authorization: 'Bearer ' + sess.token
      };
      headers[srv.headerName || 'X-Noah-Community-Token'] = sess.token;
      headers[srv.serverHeaderName || 'X-Noah-Community-Server'] = targetId;
      return headers;
    }

    function logout(serverId) {
      var id, store, existed;
      if (serverId == null || trimStr(serverId) === '') {
        return clearAll();
      }
      id = normalizeServerId(serverId);
      if (!isKnownServer(id)) {
        return { ok: false, reason: 'unknown_server', serverId: id };
      }
      store = loadStore();
      existed = hasOwn.call(store.sessions, id);
      if (existed) {
        delete store.sessions[id];
        saveStore(store);
      }
      emit(EVENTS.LOGOUT, { serverId: id, existed: existed });
      emitAuthChanged('logout', { serverId: id });
      return { ok: true, serverId: id, existed: existed, status: getStatus() };
    }

    function clearAll() {
      removeStore();
      pendingStates = {};
      emit(EVENTS.LOGOUT, { serverId: 'all', all: true });
      emitAuthChanged('clear_all', { all: true });
      return { ok: true, status: getStatus() };
    }

    if (isObject(opts.servers) || isFunction(opts.verifier)) {
      configure(opts);
    }

    return {
      version: AUTH_VERSION,
      EVENTS: EVENTS,
      configure: configure,
      getConfig: getConfig,
      getServerConfig: getServerConfig,
      listServers: listServers,
      buildAuthUrl: buildAuthUrl,
      parseCallback: parseCallback,
      verifyToken: verifyToken,
      signToken: signToken,
      loginWithToken: loginWithToken,
      handleCallback: handleCallback,
      isVerified: isVerified,
      isAuthorized: isAuthorized,
      getVerifiedServers: getVerifiedServers,
      getStatus: getStatus,
      getAuthHeaders: getAuthHeaders,
      logout: logout,
      clearAll: clearAll,
      on: on,
      off: off,
      emit: emit,
      createInstance: createCommunityAuth
    };
  }

  var host = resolveHost(root);
  var singleton = (host[GLOBAL_NAME] && host[GLOBAL_NAME].version === AUTH_VERSION)
    ? host[GLOBAL_NAME]
    : createCommunityAuth({ host: host });

  syncHostMirrors(root, singleton);

  return singleton;
});
/* NOAH_COMMUNITY_AUTH:END */
