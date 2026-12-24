// @chord-script order=18 enabled=true
// ============================================================================
// 诺亚在线更新 · 热更中心 —— 单文件自包含内联产物（由 工具/sync_ota_runtime.py 自动生成）
// bundle_sha256: b104336d8dd00e99
//   - [auth] community_auth.js (sha256=2c3d1eb031c8, bytes=87891)
//   - [th] th_api_adapter.js (sha256=3e747dbea69f, bytes=70413)
//   - [mvu] mvu_migrator.js (sha256=12e0b1d88f49, bytes=27430)
//   - [importer] local_card_importer.js (sha256=1ae57ccf052e, bytes=36786)
//   - [core] updater_core.js (sha256=381041cc5e77, bytes=131849)
//   - [ui] updater_ui.js (sha256=88f39f658e6e, bytes=213395)
// 警告：请勿直接手改本文件，源码位于 组件/诺亚在线更新底座/
// ============================================================================

// === [MODULE:AUTH] community_auth.js ===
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

  var AUTH_VERSION = '1.1.0';
  var GLOBAL_NAME = 'NoahCommunityAuth';
  var DEFAULT_STORAGE_KEY = 'nj_community_auth_v1';
  var DEFAULT_CLOCK_SKEW_SEC = 30;
  var EVENT_CHANGED = 'auth:changed';
  var DEFAULT_DISCORD_OAUTH_URL = 'https://discord.com/oauth2/authorize';
  var DEFAULT_DISCORD_API_BASE = 'https://discord.com/api/v10';
  var DEFAULT_POPUP_FEATURES = 'width=600,height=800,scrollbars=yes,resizable=yes';
  var DEFAULT_OAUTH_EXPIRES_IN_SEC = 604800;
  var MSG_CHANNEL_WORKSHOP = 'creative-workshop:auth';
  var MSG_CHANNEL_NOAH = 'noah:community-auth';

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
      authUrl: 'https://discord.com/oauth2/authorize',
      oauthAuthorizeUrl: DEFAULT_DISCORD_OAUTH_URL,
      apiBaseUrl: DEFAULT_DISCORD_API_BASE,
      clientId: '1584797775961268246',
      redirectUri: 'https://hufxvg506-png.github.io/solfachord-assets/oauth/callback.html',
      responseType: 'token',
      scope: 'identify guilds',
      requiredGuildIds: ['1134557553011998840'],
      popupName: 'discord_login',
      popupFeatures: DEFAULT_POPUP_FEATURES,
      allowedOrigins: [],
      defaultExpiresInSec: DEFAULT_OAUTH_EXPIRES_IN_SEC,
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
      oauthAuthorizeUrl: '',
      apiBaseUrl: '',
      clientId: '',
      redirectUri: '',
      responseType: 'token',
      scope: '',
      requiredGuildIds: [],
      popupName: 'ln_login',
      popupFeatures: DEFAULT_POPUP_FEATURES,
      allowedOrigins: [],
      defaultExpiresInSec: DEFAULT_OAUTH_EXPIRES_IN_SEC,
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
    var globalFetch = isFunction(opts.fetch) ? opts.fetch : null;

    var servers = cloneDeep(DEFAULT_SERVERS);
    var listeners = {};
    var pendingStates = {};
    var activePopups = {};
    var pendingPopupLogins = {};
    var messageTargets = [];
    var messageListening = false;
    var memoryStore = {
      version: 1,
      updatedAt: 0,
      sessions: {}
    };
    var storageMode = 'memory';

    function normalizeStringList(raw) {
      var out = [];
      var i, item;
      if (typeof raw === 'string') {
        raw = raw.split(/[,\s]+/);
      }
      if (!isArray(raw)) return out;
      for (i = 0; i < raw.length; i++) {
        item = trimStr(raw[i]);
        if (item && out.indexOf(item) < 0) out.push(item);
      }
      return out;
    }

    function resolveFetchFn(overrideFetch, srvCfg) {
      if (isFunction(overrideFetch)) return overrideFetch;
      if (srvCfg && isFunction(srvCfg.fetch)) return srvCfg.fetch;
      if (isFunction(globalFetch)) return globalFetch;
      try { if (host && isFunction(host.fetch)) return function (u, o) { return host.fetch(u, o); }; } catch (_) {}
      try { if (typeof window !== 'undefined' && isFunction(window.fetch)) return function (u, o) { return window.fetch(u, o); }; } catch (_) {}
      try { if (typeof globalThis !== 'undefined' && isFunction(globalThis.fetch)) return function (u, o) { return globalThis.fetch(u, o); }; } catch (_) {}
      try { if (typeof fetch === 'function') return function (u, o) { return fetch(u, o); }; } catch (_) {}
      return null;
    }

    function parseBase64UrlJsonObject(segment) {
      var decoded, parsed;
      if (!segment || !/^[A-Za-z0-9_-]+$/.test(segment)) return null;
      decoded = decodeBase64UrlString(segment);
      if (!decoded) return null;
      try {
        parsed = JSON.parse(decoded);
      } catch (_) {
        return null;
      }
      return isObject(parsed) ? parsed : null;
    }

    function looksLikeSignedToken(raw) {
      var s = trimStr(raw);
      var parts, headerObj, payloadObj, sigPart;
      if (!s) return false;
      parts = s.split('.');
      if (parts.length === 3) {
        headerObj = parseBase64UrlJsonObject(parts[0]);
        payloadObj = parseBase64UrlJsonObject(parts[1]);
        sigPart = parts[2];
        return !!(headerObj && payloadObj && /^[A-Za-z0-9_-]{8,}$/.test(sigPart));
      }
      if (parts.length === 2) {
        payloadObj = parseBase64UrlJsonObject(parts[0]);
        sigPart = parts[1];
        return !!(payloadObj && /^[A-Za-z0-9_-]{8,}$/.test(sigPart));
      }
      return false;
    }

    function checkGuildMembership(guildIds, requiredIds) {
      var req = normalizeStringList(requiredIds);
      var owned = normalizeStringList(guildIds);
      var i;
      if (req.length === 0) return { ok: true, matchedGuildId: owned.length > 0 ? owned[0] : '' };
      for (i = 0; i < req.length; i++) {
        if (owned.indexOf(req[i]) >= 0) {
          return { ok: true, matchedGuildId: req[i] };
        }
      }
      return { ok: false, matchedGuildId: '' };
    }

    function isOriginAllowed(origin, srvCfg) {
      var allowed = srvCfg ? normalizeStringList(srvCfg.allowedOrigins) : [];
      var normOrigin = trimStr(origin);
      if (allowed.length === 0) return true;
      if (!normOrigin) return false;
      return allowed.indexOf(normOrigin) >= 0;
    }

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
      var expMs, check, srvCfg, reqGuilds, ownedGuilds;
      if (!isServerEnabled(id)) return false;
      if (!isObject(session) || typeof session.token !== 'string' || !session.token) return false;
      expMs = normalizeTimestampMs(session.expiresAt);
      if (!isFinite(expMs) || nowMs >= expMs + (clockSkewSec * 1000)) return false;
      if (
        session.tokenType === 'discord_oauth2' ||
        session.tokenType === 'oauth2_access_token' ||
        session.verificationMode === 'discord_oauth2' ||
        session.verificationMode === 'oauth2_access_token'
      ) {
        srvCfg = servers[id];
        reqGuilds = normalizeStringList(
          (srvCfg && srvCfg.requiredGuildIds && srvCfg.requiredGuildIds.length)
            ? srvCfg.requiredGuildIds
            : (srvCfg && srvCfg.guildId ? [srvCfg.guildId] : [])
        );
        if (reqGuilds.length > 0) {
          ownedGuilds = (session.user && isArray(session.user.guildIds))
            ? session.user.guildIds
            : (session.user && session.user.guildId ? [session.user.guildId] : []);
          if (!checkGuildMembership(ownedGuilds, reqGuilds).ok) return false;
        }
        return true;
      }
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
        if (hasOwn.call(patch, 'guildId') && !hasOwn.call(patch, 'requiredGuildIds')) {
          servers[targetId].requiredGuildIds = patch.guildId ? [patch.guildId] : [];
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
      if (hasOwn.call(arg1, 'fetch')) {
        globalFetch = isFunction(arg1.fetch) ? arg1.fetch : null;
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
          if (hasOwn.call(srvPatch, 'guildId') && !hasOwn.call(srvPatch, 'requiredGuildIds')) {
            servers[targetId].requiredGuildIds = srvPatch.guildId ? [srvPatch.guildId] : [];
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

    function buildDiscordAuthUrl(buildOptions) {
      var bOpts = isObject(buildOptions) ? buildOptions : {};
      var srvCfg = servers.dc;
      var customUrl, baseUrl, clientId, redirectUri, responseType, scope, state, params, k;

      if (!isServerEnabled('dc')) return '';
      customUrl = trimStr(bOpts.authUrl || (bOpts.useDirectOAuth ? '' : srvCfg.authUrl));
      state = trimStr(bOpts.state) || generateNonce();
      pendingStates[state] = {
        serverId: 'dc',
        createdAt: getNowMs()
      };

      redirectUri = trimStr(bOpts.redirectUri || bOpts.redirectUrl || srvCfg.redirectUri);
      if (!redirectUri) {
        try {
          if (host && host.location && host.location.href) {
            redirectUri = String(host.location.href).split('#')[0];
          }
        } catch (_) {}
      }

      if (customUrl) {
        params = {};
        if (bOpts.includeNoahsParams !== false && customUrl.indexOf('discord.com/oauth2/authorize') < 0) {
          params[srvCfg.serverParam || 'noah_auth_server'] = 'dc';
          params.callback_param = srvCfg.callbackParam || 'noah_auth_token';
          if (srvCfg.issuer) params.issuer = srvCfg.issuer;
        }
        params[srvCfg.stateParam || 'state'] = state;
        if (redirectUri && customUrl.indexOf('redirect_uri=') < 0) {
          params[srvCfg.redirectParam || 'redirect_uri'] = redirectUri;
        }
        if (customUrl.indexOf('discord.com/oauth2/authorize') >= 0) {
          clientId = trimStr(bOpts.clientId || srvCfg.clientId);
          if (clientId && customUrl.indexOf('client_id=') < 0) params.client_id = clientId;
          if (customUrl.indexOf('response_type=') < 0) params.response_type = trimStr(bOpts.responseType || srvCfg.responseType || 'token');
          if (customUrl.indexOf('scope=') < 0) params.scope = trimStr(bOpts.scope || srvCfg.scope || 'identify guilds');
        }
        if (isObject(bOpts.extraParams)) {
          for (k in bOpts.extraParams) {
            if (hasOwn.call(bOpts.extraParams, k)) params[k] = bOpts.extraParams[k];
          }
        }
        return appendQueryParams(customUrl, params);
      }

      baseUrl = trimStr(bOpts.oauthAuthorizeUrl || srvCfg.oauthAuthorizeUrl || DEFAULT_DISCORD_OAUTH_URL);
      clientId = trimStr(bOpts.clientId || srvCfg.clientId);
      if (!baseUrl || !clientId) return '';

      responseType = trimStr(bOpts.responseType || srvCfg.responseType || 'token');
      scope = trimStr(bOpts.scope || srvCfg.scope || 'identify guilds');

      params = {
        client_id: clientId,
        response_type: responseType,
        scope: scope,
        state: state
      };
      if (redirectUri) params.redirect_uri = redirectUri;
      if (bOpts.prompt) params.prompt = trimStr(bOpts.prompt);
      if (isObject(bOpts.extraParams)) {
        for (k in bOpts.extraParams) {
          if (hasOwn.call(bOpts.extraParams, k)) params[k] = bOpts.extraParams[k];
        }
      }
      return appendQueryParams(baseUrl, params);
    }

    function buildAuthUrl(serverId, buildOptions) {
      var id = normalizeServerId(serverId);
      var bOpts = isObject(buildOptions) ? buildOptions : {};
      var srvCfg, baseUrl, state, redirectUri, params, k;

      if (!isServerEnabled(id)) return '';
      srvCfg = servers[id];
      baseUrl = trimStr(bOpts.authUrl || srvCfg.authUrl);
      if (!baseUrl) {
        if (id === 'dc' && trimStr(bOpts.clientId || srvCfg.clientId)) {
          return buildDiscordAuthUrl(bOpts);
        }
        if (trimStr(bOpts.oauthAuthorizeUrl || srvCfg.oauthAuthorizeUrl) && trimStr(bOpts.clientId || srvCfg.clientId)) {
          baseUrl = trimStr(bOpts.oauthAuthorizeUrl || srvCfg.oauthAuthorizeUrl);
        } else {
          return '';
        }
      }

      if (id === 'dc' && baseUrl.indexOf('discord.com/oauth2/authorize') >= 0) {
        var dcOpts = cloneShallow(bOpts);
        dcOpts.authUrl = baseUrl;
        return buildDiscordAuthUrl(dcOpts);
      }

      state = trimStr(bOpts.state) || generateNonce();
      pendingStates[state] = {
        serverId: id,
        createdAt: getNowMs()
      };

      redirectUri = trimStr(bOpts.redirectUri || bOpts.redirectUrl || srvCfg.redirectUri);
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
      if (trimStr(bOpts.clientId || srvCfg.clientId)) params.client_id = trimStr(bOpts.clientId || srvCfg.clientId);
      if (trimStr(bOpts.scope || srvCfg.scope)) params.scope = trimStr(bOpts.scope || srvCfg.scope);
      if (trimStr(bOpts.responseType || (baseUrl === srvCfg.oauthAuthorizeUrl ? srvCfg.responseType : ''))) {
        params.response_type = trimStr(bOpts.responseType || srvCfg.responseType);
      }

      if (isObject(bOpts.extraParams)) {
        for (k in bOpts.extraParams) {
          if (hasOwn.call(bOpts.extraParams, k)) params[k] = bOpts.extraParams[k];
        }
      }

      return appendQueryParams(baseUrl, params);
    }

    function closeActivePopup(serverId) {
      var id = normalizeServerId(serverId || 'dc');
      if (activePopups[id]) {
        try {
          if (isFunction(activePopups[id].close) && !activePopups[id].closed) {
            activePopups[id].close();
          }
        } catch (_) {}
        delete activePopups[id];
      }
    }

    function settlePendingPopupLogin(serverId, result) {
      var id = normalizeServerId(serverId || 'dc');
      var entry = pendingPopupLogins[id];
      if (!entry || entry.settled) return;
      entry.settled = true;
      delete pendingPopupLogins[id];
      if (entry.timeoutId) {
        try { clearTimeout(entry.timeoutId); } catch (_) {}
        entry.timeoutId = 0;
      }
      if (result && result.ok) {
        if (isFunction(entry.onSuccess)) {
          try { entry.onSuccess(result); } catch (_) {}
        }
      } else if (isFunction(entry.onError)) {
        try { entry.onError(result); } catch (_) {}
      }
      if (isFunction(entry.onComplete)) {
        try { entry.onComplete(result); } catch (_) {}
      }
      if (isFunction(entry.resolve)) {
        try { entry.resolve(result); } catch (_) {}
      }
    }

    function openLoginPopup(serverId, popupOptions) {
      var id = normalizeServerId(serverId || 'dc');
      var pOpts = isObject(popupOptions) ? popupOptions : {};
      var srvCfg, url, win, popupName, popupFeatures, popup, completionPromise, resolveCompletion, timeoutMs;

      if (!isKnownServer(id)) {
        return { ok: false, blocked: false, reason: 'unknown_server', serverId: id, message: '未知社区服务器：' + id };
      }
      if (!isServerEnabled(id)) {
        return { ok: false, blocked: false, reason: 'server_disabled', serverId: id, message: '该社区服务器已被禁用' };
      }

      srvCfg = servers[id];
      url = trimStr(pOpts.url);
      if (!url) {
        url = id === 'dc' ? buildDiscordAuthUrl(pOpts) : buildAuthUrl(id, pOpts);
      }
      if (!url) {
        emit(EVENTS.ERROR, { stage: 'openLoginPopup', serverId: id, reason: 'auth_url_not_configured' });
        return {
          ok: false,
          blocked: false,
          reason: 'auth_url_not_configured',
          serverId: id,
          message: id === 'dc'
            ? '未配置 Discord OAuth2 authUrl 或 clientId，无法打开登录弹窗。'
            : '未配置 ' + (srvCfg.label || id) + ' 服务器登录地址，无法打开登录弹窗。'
        };
      }

      win = pOpts.win || host || (typeof window !== 'undefined' ? window : null);
      startMessageListener(win);

      popupName = trimStr(pOpts.popupName || srvCfg.popupName || (id === 'dc' ? 'discord_login' : (id + '_login')));
      popupFeatures = trimStr(pOpts.popupFeatures || srvCfg.popupFeatures || DEFAULT_POPUP_FEATURES);

      if (!win || !isFunction(win.open)) {
        emit(EVENTS.ERROR, { stage: 'openLoginPopup', serverId: id, reason: 'popup_unavailable' });
        return {
          ok: false,
          blocked: true,
          reason: 'popup_unavailable',
          serverId: id,
          url: url,
          message: '当前运行环境不支持弹窗登录（window.open 不可用），请复制授权链接手动打开。'
        };
      }

      closeActivePopup(id);
      if (pendingPopupLogins[id]) {
        settlePendingPopupLogin(id, { ok: false, reason: 'superseded', serverId: id });
      }

      try {
        popup = win.open(url, popupName, popupFeatures);
      } catch (err) {
        emit(EVENTS.ERROR, {
          stage: 'openLoginPopup',
          serverId: id,
          reason: 'popup_blocked',
          error: err && err.message ? err.message : String(err)
        });
        return {
          ok: false,
          blocked: true,
          reason: 'popup_blocked',
          serverId: id,
          url: url,
          message: '登录弹窗被浏览器拦截或打开失败，请允许本站弹出窗口后重试，或点击授权链接手动登录。'
        };
      }

      if (!popup || popup.closed === true) {
        emit(EVENTS.ERROR, { stage: 'openLoginPopup', serverId: id, reason: 'popup_blocked' });
        return {
          ok: false,
          blocked: true,
          reason: 'popup_blocked',
          serverId: id,
          url: url,
          message: '登录弹窗被浏览器拦截，请允许本站弹出窗口后重试，或直接打开授权链接完成登录。'
        };
      }

      try {
        if (isFunction(popup.focus)) popup.focus();
      } catch (_) {}

      activePopups[id] = popup;
      completionPromise = new Promise(function (resolve) {
        resolveCompletion = resolve;
      });
      var pendingEntry = {
        serverId: id,
        settled: false,
        resolve: resolveCompletion,
        onComplete: isFunction(pOpts.onComplete) ? pOpts.onComplete : null,
        onSuccess: isFunction(pOpts.onSuccess) ? pOpts.onSuccess : null,
        onError: isFunction(pOpts.onError) ? pOpts.onError : null,
        fetch: isFunction(pOpts.fetch) ? pOpts.fetch : null,
        requiredGuildIds: hasOwn.call(pOpts, 'requiredGuildIds') ? pOpts.requiredGuildIds : undefined,
        timeoutId: 0
      };
      timeoutMs = typeof pOpts.timeoutMs === 'number' && isFinite(pOpts.timeoutMs) && pOpts.timeoutMs > 0
        ? Math.floor(pOpts.timeoutMs)
        : 0;
      if (timeoutMs > 0) {
        pendingEntry.timeoutId = setTimeout(function () {
          closeActivePopup(id);
          settlePendingPopupLogin(id, { ok: false, reason: 'popup_timeout', serverId: id });
        }, timeoutMs);
      }
      pendingPopupLogins[id] = pendingEntry;

      return {
        ok: true,
        blocked: false,
        reason: 'ok',
        serverId: id,
        url: url,
        popup: popup,
        popupName: popupName,
        popupFeatures: popupFeatures,
        promise: completionPromise,
        completion: completionPromise
      };
    }

    function startDiscordOAuth(oauthOptions) {
      return openLoginPopup('dc', oauthOptions);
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
        } else if (hIdx < 0 && raw.indexOf('=') >= 0 && raw.indexOf('://') < 0) {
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

      var accessToken = trimStr(merged.access_token || merged.accessToken);
      var expiresInRaw = merged.expires_in != null ? merged.expires_in : merged.expiresIn;
      var expiresInNum = Number(expiresInRaw);
      var expiresIn = (isFinite(expiresInNum) && expiresInNum > 0) ? Math.floor(expiresInNum) : 0;
      var tokenType = trimStr(merged.token_type || merged.tokenType);
      var scope = trimStr(merged.scope);

      return {
        found: !!(token || accessToken || error),
        token: token || accessToken,
        accessToken: accessToken,
        expiresIn: expiresIn,
        tokenType: tokenType,
        scope: scope,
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

    function verifyDiscordAccessToken(accessToken, verifyOptions) {
      var vOpts = isObject(verifyOptions) ? verifyOptions : {};
      var serverId = normalizeServerId(vOpts.serverId || 'dc');
      var srvCfg = isKnownServer(serverId) ? servers[serverId] : servers.dc;
      var rawToken = trimStr(accessToken);
      var fetchFn = resolveFetchFn(vOpts.fetch, srvCfg);
      var apiBase = trimStr(vOpts.apiBaseUrl || (srvCfg && srvCfg.apiBaseUrl) || DEFAULT_DISCORD_API_BASE).replace(/\/+$/, '');
      var requiredGuildIds = normalizeStringList(
        hasOwn.call(vOpts, 'requiredGuildIds')
          ? vOpts.requiredGuildIds
          : (hasOwn.call(vOpts, 'guildId') && vOpts.guildId
              ? [vOpts.guildId]
              : ((srvCfg && srvCfg.requiredGuildIds && srvCfg.requiredGuildIds.length)
                  ? srvCfg.requiredGuildIds
                  : (srvCfg && srvCfg.guildId ? [srvCfg.guildId] : [])))
      );
      var nowMs = typeof vOpts.nowMs === 'number' && isFinite(vOpts.nowMs) ? vOpts.nowMs : getNowMs();
      var expiresInSec = Number(vOpts.expiresIn != null ? vOpts.expiresIn : vOpts.expires_in);
      var expMs = normalizeTimestampMs(vOpts.expiresAt);
      if (!isFinite(expMs)) {
        if (!isFinite(expiresInSec) || expiresInSec <= 0) {
          expiresInSec = (srvCfg && typeof srvCfg.defaultExpiresInSec === 'number' && srvCfg.defaultExpiresInSec > 0)
            ? srvCfg.defaultExpiresInSec
            : DEFAULT_OAUTH_EXPIRES_IN_SEC;
        }
        expMs = nowMs + Math.floor(expiresInSec * 1000);
      }

      if (!rawToken) {
        return Promise.resolve(failVerify('empty_token', { serverId: serverId }));
      }
      if (!isServerEnabled(serverId)) {
        return Promise.resolve(failVerify('server_disabled', { serverId: serverId }));
      }
      if (!fetchFn) {
        return Promise.resolve(failVerify('fetch_unavailable', { serverId: serverId }));
      }

      var headers = { Authorization: 'Bearer ' + rawToken };
      var userObj = null;

      return Promise.resolve().then(function () {
        return fetchFn(apiBase + '/users/@me', { method: 'GET', headers: headers });
      }).then(function (userRes) {
        if (!userRes || !userRes.ok) {
          return failVerify('discord_user_fetch_failed', {
            serverId: serverId,
            httpStatus: userRes ? userRes.status : 0
          });
        }
        return Promise.resolve(userRes.json()).then(function (uJson) {
          if (!isObject(uJson) || !trimStr(uJson.id)) {
            return failVerify('discord_invalid_user', { serverId: serverId });
          }
          userObj = uJson;
          if (vOpts.fetchGuilds === false && requiredGuildIds.length === 0) {
            return { ok: true, guilds: [] };
          }
          return Promise.resolve(fetchFn(apiBase + '/users/@me/guilds', { method: 'GET', headers: headers }))
            .then(function (gRes) {
              if (!gRes || !gRes.ok) {
                if (requiredGuildIds.length > 0) {
                  return {
                    ok: false,
                    reason: 'discord_guilds_fetch_failed',
                    httpStatus: gRes ? gRes.status : 0
                  };
                }
                return { ok: true, guilds: [] };
              }
              return Promise.resolve(gRes.json()).then(function (gJson) {
                return { ok: true, guilds: isArray(gJson) ? gJson : [] };
              });
            }, function (gErr) {
              if (requiredGuildIds.length > 0) {
                return {
                  ok: false,
                  reason: 'discord_guilds_fetch_error',
                  error: gErr && gErr.message ? gErr.message : String(gErr)
                };
              }
              return { ok: true, guilds: [] };
            });
        }).then(function (guildStep) {
          if (guildStep && guildStep.valid === false) return guildStep;
          if (!guildStep || guildStep.ok === false) {
            return failVerify((guildStep && guildStep.reason) || 'discord_guilds_fetch_failed', {
              serverId: serverId,
              httpStatus: guildStep ? guildStep.httpStatus : 0,
              error: guildStep ? guildStep.error : ''
            });
          }

          var guilds = isArray(guildStep.guilds) ? guildStep.guilds : [];
          var guildIds = [];
          var i, gid, membership, userProfile;
          for (i = 0; i < guilds.length; i++) {
            gid = guilds[i] && trimStr(guilds[i].id);
            if (gid && guildIds.indexOf(gid) < 0) guildIds.push(gid);
          }

          membership = checkGuildMembership(guildIds, requiredGuildIds);
          userProfile = {
            id: trimStr(userObj.id),
            name: trimStr(userObj.global_name || userObj.username || userObj.name),
            username: trimStr(userObj.username),
            globalName: trimStr(userObj.global_name),
            avatar: trimStr(userObj.avatar),
            guildId: membership.matchedGuildId,
            guildIds: guildIds,
            roles: []
          };

          if (!membership.ok) {
            return failVerify('guild_membership_required', {
              serverId: serverId,
              user: userProfile,
              requiredGuildIds: requiredGuildIds.slice(0),
              guildIds: guildIds
            });
          }

          return {
            valid: true,
            reason: 'ok',
            serverId: serverId,
            tokenType: 'discord_oauth2',
            verificationMode: 'discord_oauth2',
            signatureVerified: true,
            expiresAt: expMs,
            remainingMs: Math.max(0, expMs - nowMs),
            user: userProfile,
            guilds: guilds,
            payload: {
              sub: userProfile.id,
              username: userProfile.username,
              name: userProfile.name,
              guildId: userProfile.guildId,
              guildIds: guildIds,
              serverId: serverId,
              expiresAt: expMs
            }
          };
        });
      }).catch(function (err) {
        return failVerify('discord_verify_error', {
          serverId: serverId,
          error: err && err.message ? err.message : String(err)
        });
      });
    }

    function commitOAuthSession(serverId, rawToken, verified) {
      var store = loadStore();
      var session = {
        serverId: serverId,
        token: trimStr(rawToken),
        tokenType: verified.tokenType || 'oauth2_access_token',
        payload: cloneDeep(verified.payload || {}),
        user: cloneDeep(verified.user || {}),
        verifiedAt: getNowMs(),
        expiresAt: verified.expiresAt,
        signatureVerified: !!verified.signatureVerified,
        verificationMode: verified.verificationMode || 'oauth2_access_token'
      };
      store.sessions[serverId] = session;
      saveStore(store);

      if (activePopups[serverId]) {
        try { activePopups[serverId].close(); } catch (_) {}
        delete activePopups[serverId];
      }

      emit(EVENTS.LOGIN, { serverId: serverId, session: cloneDeep(session) });
      emitAuthChanged('oauth_login', { serverId: serverId });

      return {
        ok: true,
        reason: 'ok',
        serverId: serverId,
        session: cloneDeep(session),
        verification: verified,
        status: getStatus()
      };
    }

    function loginWithDiscordAccessToken(accessToken, loginOptions) {
      var lOpts = isObject(loginOptions) ? cloneShallow(loginOptions) : {};
      var serverId = normalizeServerId(lOpts.serverId || 'dc');
      lOpts.serverId = serverId;
      return verifyDiscordAccessToken(accessToken, lOpts).then(function (verified) {
        if (!verified || !verified.valid) {
          emit(EVENTS.ERROR, {
            stage: 'loginWithDiscordAccessToken',
            serverId: serverId,
            reason: (verified && verified.reason) || 'discord_verify_failed'
          });
          return {
            ok: false,
            reason: (verified && verified.reason) || 'discord_verify_failed',
            serverId: serverId,
            verification: verified
          };
        }
        return commitOAuthSession(serverId, accessToken, verified);
      });
    }

    function loginWithOAuthToken(serverId, accessToken, loginOptions) {
      var id = normalizeServerId(serverId || 'dc');
      var lOpts = isObject(loginOptions) ? cloneShallow(loginOptions) : {};
      var rawToken = trimStr(accessToken);
      var srvCfg, nowMs, expiresInSec, expMs, userProfile, verified;

      if (!isKnownServer(id)) {
        return Promise.resolve({ ok: false, reason: 'unknown_server', serverId: id });
      }
      if (!isServerEnabled(id)) {
        return Promise.resolve({ ok: false, reason: 'server_disabled', serverId: id });
      }
      if (!rawToken) {
        return Promise.resolve({ ok: false, reason: 'empty_token', serverId: id });
      }
      if (id === 'dc') {
        lOpts.serverId = 'dc';
        return loginWithDiscordAccessToken(rawToken, lOpts);
      }

      srvCfg = servers[id];
      if (looksLikeSignedToken(rawToken)) {
        return Promise.resolve(loginWithToken(id, rawToken, lOpts));
      }

      nowMs = typeof lOpts.nowMs === 'number' && isFinite(lOpts.nowMs) ? lOpts.nowMs : getNowMs();
      expiresInSec = Number(lOpts.expiresIn != null ? lOpts.expiresIn : lOpts.expires_in);
      expMs = normalizeTimestampMs(lOpts.expiresAt);
      if (!isFinite(expMs)) {
        if (!isFinite(expiresInSec) || expiresInSec <= 0) {
          expiresInSec = (srvCfg && typeof srvCfg.defaultExpiresInSec === 'number' && srvCfg.defaultExpiresInSec > 0)
            ? srvCfg.defaultExpiresInSec
            : DEFAULT_OAUTH_EXPIRES_IN_SEC;
        }
        expMs = nowMs + Math.floor(expiresInSec * 1000);
      }

      if (srvCfg.requireSignature === true && !isFunction(lOpts.verifier) && !isFunction(srvCfg.verifier)) {
        emit(EVENTS.ERROR, { stage: 'loginWithOAuthToken', serverId: id, reason: 'signature_verifier_required' });
        return Promise.resolve({ ok: false, reason: 'signature_verifier_required', serverId: id });
      }

      userProfile = isObject(lOpts.user) ? cloneDeep(lOpts.user) : {};
      verified = {
        valid: true,
        reason: 'ok',
        serverId: id,
        tokenType: 'oauth2_access_token',
        verificationMode: 'oauth2_access_token',
        signatureVerified: false,
        expiresAt: expMs,
        remainingMs: Math.max(0, expMs - nowMs),
        user: userProfile,
        payload: {
          sub: trimStr(userProfile.id || userProfile.sub),
          name: trimStr(userProfile.name || userProfile.username),
          serverId: id,
          expiresAt: expMs
        }
      };
      return Promise.resolve(commitOAuthSession(id, rawToken, verified));
    }

    function handleWindowMessage(event) {
      var data = event && event.data;
      var channel, msgType, serverId, srvCfg, rawUrl, parsed, accessToken, signedToken, expiresIn, errReason, errMsg;

      if (!isObject(data)) return null;
      channel = trimStr(data.channel || data.source || (data.type === MSG_CHANNEL_WORKSHOP || data.type === MSG_CHANNEL_NOAH ? data.type : ''));
      msgType = trimStr(data.action || data.event || data.status || (data.type !== channel ? data.type : ''));

      if (channel !== MSG_CHANNEL_WORKSHOP && channel !== MSG_CHANNEL_NOAH && msgType !== MSG_CHANNEL_NOAH && msgType !== MSG_CHANNEL_WORKSHOP) {
        return null;
      }

      serverId = normalizeServerId(data.serverId || data.server || (channel === MSG_CHANNEL_WORKSHOP ? 'dc' : 'dc'));
      if (!isKnownServer(serverId)) serverId = 'dc';
      srvCfg = servers[serverId];

      if (event && typeof event.origin === 'string' && !isOriginAllowed(event.origin, srvCfg)) {
        return null;
      }

      if (msgType === 'openDiscordLogin' || msgType === 'openLogin' || msgType === 'openPopup') {
        var popOpts = isObject(data.options) ? cloneShallow(data.options) : (isObject(data.opts) ? cloneShallow(data.opts) : {});
        if (data.authUrl && !popOpts.authUrl) popOpts.authUrl = data.authUrl;
        if (data.url && !popOpts.url) popOpts.url = data.url;
        if (data.clientId && !popOpts.clientId) popOpts.clientId = data.clientId;
        if (data.redirectUri && !popOpts.redirectUri) popOpts.redirectUri = data.redirectUri;
        return openLoginPopup(msgType === 'openDiscordLogin' ? 'dc' : serverId, popOpts);
      }

      if (msgType === 'discordLoginError' || msgType === 'loginError' || msgType === 'authError' || msgType === 'error') {
        errReason = trimStr(data.reason || data.error || 'oauth_login_error');
        errMsg = trimStr(data.message || data.errorDescription || data.error_description || errReason);
        closeActivePopup(serverId);
        emit(EVENTS.ERROR, {
          stage: 'message',
          channel: channel || msgType,
          serverId: serverId,
          reason: errReason,
          message: errMsg
        });
        var errResult = { ok: false, reason: errReason, message: errMsg, serverId: serverId };
        settlePendingPopupLogin(serverId, errResult);
        return errResult;
      }

      if (
        msgType === 'discordLoginSuccess' ||
        msgType === 'loginSuccess' ||
        msgType === 'authSuccess' ||
        msgType === 'success' ||
        msgType === 'callback' ||
        data.access_token ||
        data.accessToken ||
        data.token ||
        data.hash ||
        data.url ||
        data.callbackUrl
      ) {
        rawUrl = trimStr(data.callbackUrl || data.url || data.hash);
        parsed = rawUrl ? parseCallback(rawUrl) : null;
        if (parsed && parsed.error) {
          var parsedSrv = parsed.serverId || serverId;
          closeActivePopup(parsedSrv);
          emit(EVENTS.ERROR, {
            stage: 'message',
            channel: channel || msgType,
            serverId: parsedSrv,
            reason: parsed.error,
            message: parsed.errorDescription || parsed.error
          });
          var parsedErrRes = { ok: false, reason: parsed.error, errorDescription: parsed.errorDescription, serverId: parsedSrv };
          settlePendingPopupLogin(parsedSrv, parsedErrRes);
          return parsedErrRes;
        }
        if (parsed && parsed.serverId && isKnownServer(parsed.serverId)) {
          serverId = parsed.serverId;
        }
        accessToken = trimStr(data.access_token || data.accessToken || (parsed ? parsed.accessToken : ''));
        signedToken = trimStr(data.token || (parsed ? parsed.token : ''));
        expiresIn = Number(
          data.expires_in != null ? data.expires_in
            : (data.expiresIn != null ? data.expiresIn : (parsed ? parsed.expiresIn : 0))
        );
        if (!isFinite(expiresIn) || expiresIn < 0) expiresIn = 0;

        var isExplicitOAuthMsg = !!(
          accessToken &&
          (/^bearer$/i.test(trimStr(data.token_type || data.tokenType || (parsed ? parsed.tokenType : ''))) ||
            expiresIn > 0 ||
            !!trimStr(data.scope || (parsed ? parsed.scope : '')) ||
            data.type === 'discordLoginSuccess' ||
            data.action === 'discordLoginSuccess')
        );
        if (!isExplicitOAuthMsg && signedToken && looksLikeSignedToken(signedToken)) {
          var signedRes = loginWithToken(serverId, signedToken, isObject(data.options) ? data.options : {});
          closeActivePopup(serverId);
          settlePendingPopupLogin(serverId, signedRes);
          return signedRes;
        }
        if (accessToken || signedToken) {
          var oauthOpts = isObject(data.options) ? cloneShallow(data.options) : {};
          var pendingForSrv = pendingPopupLogins[serverId];
          if (expiresIn > 0) oauthOpts.expiresIn = expiresIn;
          if (data.expiresAt != null) oauthOpts.expiresAt = data.expiresAt;
          if (isObject(data.user)) oauthOpts.user = data.user;
          if (isFunction(data.fetch)) {
            oauthOpts.fetch = data.fetch;
          } else if (pendingForSrv && isFunction(pendingForSrv.fetch) && !isFunction(oauthOpts.fetch)) {
            oauthOpts.fetch = pendingForSrv.fetch;
          }
          if (hasOwn.call(data, 'requiredGuildIds')) {
            oauthOpts.requiredGuildIds = data.requiredGuildIds;
          } else if (pendingForSrv && pendingForSrv.requiredGuildIds !== undefined && !hasOwn.call(oauthOpts, 'requiredGuildIds')) {
            oauthOpts.requiredGuildIds = pendingForSrv.requiredGuildIds;
          }
          return loginWithOAuthToken(serverId, accessToken || signedToken, oauthOpts).then(function (res) {
            closeActivePopup(serverId);
            settlePendingPopupLogin(serverId, res);
            return res;
          }, function (err) {
            closeActivePopup(serverId);
            var failRes = {
              ok: false,
              reason: 'oauth_message_error',
              serverId: serverId,
              error: err && err.message ? err.message : String(err)
            };
            settlePendingPopupLogin(serverId, failRes);
            return failRes;
          });
        }
      }

      return null;
    }

    var BRIDGE_IFRAME_ID = 'nj-dc-oauth-bridge';
    var DEFAULT_DC_BRIDGE_URL = 'https://hufxvg506-png.github.io/solfachord-assets/oauth/bridge.html';

    function resolveOAuthBridgeUrl() {
      var dcCfg = servers.dc || {};
      var redir = trimStr(dcCfg.redirectUri);
      if (/^https?:\/\/[^/]+\/.+\/callback\.html$/i.test(redir)) {
        return redir.replace(/callback\.html$/i, 'bridge.html');
      }
      return DEFAULT_DC_BRIDGE_URL;
    }

    function getBridgeDoc() {
      var candidates = [host];
      try { if (host && host.top) candidates.unshift(host.top); } catch (_) {}
      try { if (host && host.parent) candidates.push(host.parent); } catch (_) {}
      for (var i = 0; i < candidates.length; i++) {
        try {
          var w = candidates[i];
          if (w && w.document && w.document.body && isFunction(w.document.createElement)) {
            return w.document;
          }
        } catch (_) {}
      }
      return null;
    }

    function ensureOAuthBridgeIframe() {
      var doc = getBridgeDoc();
      var el, url;
      if (!doc) return null;
      try {
        el = doc.getElementById(BRIDGE_IFRAME_ID);
        if (el) return el;
        url = resolveOAuthBridgeUrl();
        if (!/^https?:\/\//i.test(url)) return null;
        el = doc.createElement('iframe');
        el.id = BRIDGE_IFRAME_ID;
        el.src = url;
        el.setAttribute('aria-hidden', 'true');
        el.style.cssText = 'display:none;width:0;height:0;border:0;position:fixed;left:-9999px;top:-9999px;';
        doc.body.appendChild(el);
        return el;
      } catch (_) {
        return null;
      }
    }

    function removeOAuthBridgeIframe() {
      var doc = getBridgeDoc();
      var el;
      if (!doc) return;
      try {
        el = doc.getElementById(BRIDGE_IFRAME_ID);
        if (el && el.parentNode) el.parentNode.removeChild(el);
      } catch (_) {}
    }

    function startMessageListener(extraWin) {
      var candidates = [];
      var baseList, i, win;
      function pushWin(w) {
        if (!w || typeof w !== 'object' || !isFunction(w.addEventListener)) return;
        if (candidates.indexOf(w) < 0 && messageTargets.indexOf(w) < 0) candidates.push(w);
      }
      if (extraWin) pushWin(extraWin);
      if (!messageListening) {
        try { if (host && host.top) pushWin(host.top); } catch (_) {}
        try { if (host && host.parent) pushWin(host.parent); } catch (_) {}
        pushWin(host);
        baseList = collectHostCandidates(root);
        for (i = 0; i < baseList.length; i++) pushWin(baseList[i]);
      }
      for (i = 0; i < candidates.length; i++) {
        win = candidates[i];
        try {
          win.addEventListener('message', handleWindowMessage);
          messageTargets.push(win);
        } catch (_) {}
      }
      messageListening = messageTargets.length > 0;
      ensureOAuthBridgeIframe();
      return messageListening;
    }

    function stopMessageListener() {
      var i, win;
      for (i = 0; i < messageTargets.length; i++) {
        win = messageTargets[i];
        try {
          if (win && isFunction(win.removeEventListener)) {
            win.removeEventListener('message', handleWindowMessage);
          }
        } catch (_) {}
      }
      messageTargets = [];
      messageListening = false;
    }

    function destroy() {
      var k;
      stopMessageListener();
      removeOAuthBridgeIframe();
      for (k in pendingPopupLogins) {
        if (hasOwn.call(pendingPopupLogins, k)) {
          settlePendingPopupLogin(k, { ok: false, reason: 'destroyed', serverId: k });
        }
      }
      pendingPopupLogins = {};
      for (k in activePopups) {
        if (hasOwn.call(activePopups, k)) {
          try { if (activePopups[k] && isFunction(activePopups[k].close)) activePopups[k].close(); } catch (_) {}
        }
      }
      activePopups = {};
      listeners = {};
      pendingStates = {};
    }

    function handleCallback(inputUrl, cbOptions) {
      var optsObj = isObject(cbOptions) ? cloneShallow(cbOptions) : {};
      var parsed = parseCallback(inputUrl);
      var targetServerId, loginRes;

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

      var isDiscordOAuthCb = !!(
        parsed.accessToken &&
        (/discord\.com|oauth\/callback\.html/i.test(String(inputUrl || '')) ||
          /\bidentify\b|\bguilds\b/i.test(String(parsed.scope || '')) ||
          /^bearer$/i.test(String(parsed.tokenType || '')))
      );
      var isExplicitOAuthCb = !!(
        parsed.accessToken &&
        (isDiscordOAuthCb ||
          /^bearer$/i.test(String(parsed.tokenType || '')) ||
          parsed.expiresIn > 0 ||
          !!trimStr(parsed.scope))
      );
      targetServerId = parsed.serverId || (isDiscordOAuthCb ? 'dc' : '') || normalizeServerId(optsObj.serverId) || (parsed.accessToken ? 'dc' : '');

      if (isExplicitOAuthCb || (parsed.accessToken && !looksLikeSignedToken(parsed.token))) {
        if (parsed.expiresIn > 0 && optsObj.expiresIn == null) {
          optsObj.expiresIn = parsed.expiresIn;
        }
        return loginWithOAuthToken(targetServerId || 'dc', parsed.accessToken, optsObj).then(function (oauthRes) {
          oauthRes.parsed = parsed;
          return oauthRes;
        });
      }

      loginRes = loginWithToken(
        targetServerId,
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
          configured: !!(trimStr(srv.authUrl) || (trimStr(srv.oauthAuthorizeUrl) && trimStr(srv.clientId))),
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

    if (isObject(opts.servers) || isFunction(opts.verifier) || isFunction(opts.fetch)) {
      configure(opts);
    }

    if (opts.autoListenMessage !== false) {
      startMessageListener();
    }

    return {
      version: AUTH_VERSION,
      EVENTS: EVENTS,
      configure: configure,
      getConfig: getConfig,
      getServerConfig: getServerConfig,
      listServers: listServers,
      buildAuthUrl: buildAuthUrl,
      buildDiscordAuthUrl: buildDiscordAuthUrl,
      startDiscordOAuth: startDiscordOAuth,
      openLoginPopup: openLoginPopup,
      parseCallback: parseCallback,
      verifyToken: verifyToken,
      verifyDiscordAccessToken: verifyDiscordAccessToken,
      signToken: signToken,
      loginWithToken: loginWithToken,
      loginWithDiscordAccessToken: loginWithDiscordAccessToken,
      loginWithOAuthToken: loginWithOAuthToken,
      handleCallback: handleCallback,
      handleWindowMessage: handleWindowMessage,
      startMessageListener: startMessageListener,
      stopMessageListener: stopMessageListener,
      destroy: destroy,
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

// === [MODULE:TH] th_api_adapter.js ===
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

// === [MODULE:MVU] mvu_migrator.js ===
;(function (root) {
  'use strict';

  var MIGRATOR_VERSION = '1.2.0';
  var DEFAULT_DB_NAME = 'NoahOTA_DB';
  var DEFAULT_DB_VERSION = 2;
  var DEFAULT_MAX_BACKUPS = 3;
  var FORBIDDEN_KEYS = Object.freeze({ __proto__: true, constructor: true, prototype: true });

  // 12 大受保护用户数据白名单集合（默认基线，支持配置动态扩展）
  var DEFAULT_PROTECTED_CATEGORIES = Object.freeze([
    {
      id: 'player_profile',
      label: '玩家档案',
      keys: ['玩家档案', '玩家', '主角', 'player', 'playerProfile', 'userProfile', 'protagonist', '姓名', '昵称', '性别', '外貌', '称号', '简历']
    },
    {
      id: 'character_settings',
      label: '角色设定',
      keys: ['角色设定', '角色档案', '角色卡', '角色', 'characters', 'characterSettings', 'companions', 'heroines', '人物设定', '人设', '立绘']
    },
    {
      id: 'relationships',
      label: '关系好感',
      keys: ['关系好感', '好感度', '好感', '关系', '羁绊', '亲密度', 'affection', 'affinity', 'favor', 'favorability', 'relationships', 'bonds', 'trust']
    },
    {
      id: 'inventory',
      label: '背包物品',
      keys: ['背包物品', '背包', '物品', '道具', '装备', '仓库', '遗物', 'inventory', 'items', 'bag', 'equipment', 'gear', 'relics']
    },
    {
      id: 'currency_resources',
      label: '货币资源',
      keys: ['货币资源', '货币', '金币', '金钱', '资金', '信用点', '资源', '体力', '点数', 'currency', 'currencies', 'gold', 'money', 'credits', 'resources', 'wallet']
    },
    {
      id: 'story_progress',
      label: '剧情进度',
      keys: ['剧情进度', '主线进度', '支线进度', '任务', '章节', '结局', '标志位', 'story', 'storyProgress', 'quests', 'missions', 'chapter', 'progress', 'flags', 'timeline']
    },
    {
      id: 'memory_archive',
      label: '记忆档案',
      keys: ['记忆档案', '记忆', '回忆', '日记', '事件记录', '相册', '图鉴', 'memory', 'memories', 'memoryArchive', 'diary', 'journal', 'history', 'logs', 'codex']
    },
    {
      id: 'worldbook_custom',
      label: '世界书自定义',
      keys: ['世界书自定义', '自定义世界书', '用户世界书', 'worldbookCustom', 'customWorldbook', 'userWorldbook', 'lorebookCustom', 'userEntries']
    },
    {
      id: 'regex_custom',
      label: '正则自定义',
      keys: ['正则自定义', '自定义正则', '用户正则', 'regexCustom', 'customRegex', 'userRegex', 'regexScriptsCustom']
    },
    {
      id: 'ui_preferences',
      label: '界面偏好',
      keys: ['界面偏好', '界面设置', 'UI偏好', '主题', '布局', '字体', '沉浸', 'uiPreferences', 'uiPrefs', 'uiSettings', 'theme', 'layout', 'display']
    },
    {
      id: 'audio_preferences',
      label: '音频偏好',
      keys: ['音频偏好', '音频设置', '音量', 'BGM', '音效', '语音', 'audioPreferences', 'audioPrefs', 'audioSettings', 'sound', 'volume', 'bgm', 'tts']
    },
    {
      id: 'save_snapshots',
      label: '存档快照',
      keys: ['存档快照', '存档', '快照', '备份', 'checkpoints', 'saves', 'saveSnapshots', 'snapshots', 'backups', 'rollback']
    }
  ]);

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

  function hasOwn(obj, key) {
    return Object.prototype.hasOwnProperty.call(obj, key);
  }

  function isPlainObject(val) {
    if (!val || typeof val !== 'object' || Array.isArray(val)) return false;
    if (Object.prototype.toString.call(val) !== '[object Object]') return false;
    var proto = Object.getPrototypeOf(val);
    return proto === null || Object.getPrototypeOf(proto) === null;
  }

  function deepClone(value, seen) {
    if (value === null || typeof value !== 'object') return value;
    var list = seen || [];
    for (var s = 0; s < list.length; s++) {
      if (list[s].src === value) return list[s].dst;
    }
    if (Array.isArray(value)) {
      var arr = [];
      list.push({ src: value, dst: arr });
      for (var i = 0; i < value.length; i++) {
        arr[i] = deepClone(value[i], list);
      }
      return arr;
    }
    if (value instanceof Date) return new Date(value.getTime());
    if (value instanceof RegExp) return new RegExp(value.source, value.flags);
    if (!isPlainObject(value)) return value;
    var out = {};
    list.push({ src: value, dst: out });
    var keys = Object.keys(value);
    for (var k = 0; k < keys.length; k++) {
      var key = keys[k];
      if (FORBIDDEN_KEYS[key]) continue;
      out[key] = deepClone(value[key], list);
    }
    return out;
  }

  function createFallbackMemoryStorage() {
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
        return Promise.resolve(rec ? deepClone(rec) : null);
      },
      put: function (store, value) {
        if (!stores[store]) stores[store] = Object.create(null);
        stores[store][value.id] = deepClone(value);
        return Promise.resolve(deepClone(value));
      },
      del: function (store, key) {
        if (stores[store]) delete stores[store][key];
        return Promise.resolve();
      },
      getAll: function (store) {
        var bucket = stores[store] || {};
        var keys = Object.keys(bucket);
        var list = [];
        for (var i = 0; i < keys.length; i++) list.push(deepClone(bucket[keys[i]]));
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

  function createFallbackIdbStorage(host, dbName, dbVersion) {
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
            var names = ['slots', 'meta', 'manifests', 'backups'];
            for (var i = 0; i < names.length; i++) {
              if (!db.objectStoreNames.contains(names[i])) {
                db.createObjectStore(names[i], { keyPath: 'id' });
              }
            }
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
        return Promise.all(['slots', 'meta', 'manifests', 'backups'].map(function (st) {
          return runTx(st, 'readwrite', function (s) { return s.clear(); }).catch(function () {});
        }));
      }
    };
  }

  function createMigrator(initOpts) {
    var opts = initOpts || {};
    var host = opts.host || resolveHost();
    var dbName = opts.dbName || DEFAULT_DB_NAME;
    var dbVersion = opts.dbVersion || DEFAULT_DB_VERSION;
    var maxBackupsDefault = Math.max(1, Number(opts.maxBackups) || DEFAULT_MAX_BACKUPS);

    var customStorage = opts.storage || null;
    var localStorageFallback = null;

    // 受保护白名单注册表（可扩展）
    var categories = [];
    var exactKeyMap = Object.create(null);
    var lowerKeyMap = Object.create(null);
    var patternList = [];

    function addKeyToken(token) {
      if (token instanceof RegExp) {
        patternList.push(token);
        return;
      }
      var s = String(token || '').trim();
      if (!s) return;
      exactKeyMap[s] = true;
      lowerKeyMap[s.toLowerCase()] = true;
    }

    function registerProtectedCategory(categoryId, spec) {
      var id = String(categoryId || '').trim();
      if (!id) return false;
      var label = (spec && spec.label) ? String(spec.label) : id;
      var keys = Array.isArray(spec) ? spec : (spec && Array.isArray(spec.keys) ? spec.keys : []);
      var existing = null;
      for (var i = 0; i < categories.length; i++) {
        if (categories[i].id === id) {
          existing = categories[i];
          break;
        }
      }
      if (!existing) {
        existing = { id: id, label: label, keys: [] };
        categories.push(existing);
      } else if (spec && spec.label) {
        existing.label = label;
      }
      addKeyToken(id);
      addKeyToken(label);
      for (var j = 0; j < keys.length; j++) {
        var k = keys[j];
        if (k instanceof RegExp) {
          patternList.push(k);
        } else {
          var ks = String(k || '').trim();
          if (ks && existing.keys.indexOf(ks) < 0) existing.keys.push(ks);
          addKeyToken(ks);
        }
      }
      return true;
    }

    function extendProtectedWhitelist(extra) {
      if (!extra) return getProtectedWhitelist();
      if (Array.isArray(extra)) {
        registerProtectedCategory('custom_extended', { label: '自定义扩展保护', keys: extra });
      } else if (typeof extra === 'object') {
        var ids = Object.keys(extra);
        for (var i = 0; i < ids.length; i++) {
          registerProtectedCategory(ids[i], extra[ids[i]]);
        }
      }
      return getProtectedWhitelist();
    }

    // 初始化 12 大默认受保护白名单
    for (var c = 0; c < DEFAULT_PROTECTED_CATEGORIES.length; c++) {
      registerProtectedCategory(DEFAULT_PROTECTED_CATEGORIES[c].id, DEFAULT_PROTECTED_CATEGORIES[c]);
    }
    if (opts.protectedWhitelist || opts.extraProtectedKeys) {
      extendProtectedWhitelist(opts.protectedWhitelist || opts.extraProtectedKeys);
    }

    function getProtectedWhitelist() {
      return {
        count: categories.length,
        categories: categories.map(function (cat) {
          return { id: cat.id, label: cat.label, keys: cat.keys.slice() };
        }),
        keys: Object.keys(exactKeyMap)
      };
    }

    function buildPerCallProtectedMatcher(callOpts) {
      var extraExact = Object.create(null);
      var extraLower = Object.create(null);
      var extraPatterns = [];
      var lists = [];
      if (callOpts) {
        if (Array.isArray(callOpts.protectedKeys)) lists.push(callOpts.protectedKeys);
        if (Array.isArray(callOpts.extraProtectedKeys)) lists.push(callOpts.extraProtectedKeys);
        if (Array.isArray(callOpts.protectedPaths)) lists.push(callOpts.protectedPaths);
      }
      for (var i = 0; i < lists.length; i++) {
        for (var j = 0; j < lists[i].length; j++) {
          var item = lists[i][j];
          if (item instanceof RegExp) {
            extraPatterns.push(item);
          } else {
            var s = String(item || '').trim();
            if (s) {
              extraExact[s] = true;
              extraLower[s.toLowerCase()] = true;
            }
          }
        }
      }
      var customFn = (callOpts && typeof callOpts.isProtected === 'function') ? callOpts.isProtected : null;
      return function isProtected(key, fullPath) {
        if (customFn && customFn(key, fullPath) === true) return true;
        var kStr = String(key || '');
        var pStr = String(fullPath || kStr);
        var kLow = kStr.toLowerCase();
        var pLow = pStr.toLowerCase();
        if (exactKeyMap[kStr] || exactKeyMap[pStr] || lowerKeyMap[kLow] || lowerKeyMap[pLow]) return true;
        if (extraExact[kStr] || extraExact[pStr] || extraLower[kLow] || extraLower[pLow]) return true;
        for (var a = 0; a < patternList.length; a++) {
          if (patternList[a].test(kStr) || patternList[a].test(pStr)) return true;
        }
        for (var b = 0; b < extraPatterns.length; b++) {
          if (extraPatterns[b].test(kStr) || extraPatterns[b].test(pStr)) return true;
        }
        return false;
      };
    }

    function isNonEmptyValue(val) {
      if (val === undefined || val === null) return false;
      if (typeof val === 'string') return val.length > 0;
      return true;
    }

    /**
     * deepFillMissing(target, defaults, opts)
     * 递归仅补齐目标缺失字段（undefined 或 opts.fillNull 时的 null / 缺失键）
     * 数组、玩家已改值、12 大白名单受保护键 100% 保留；支持 dryRun。
     */
    function deepFillMissing(target, defaults, callOpts) {
      var o = callOpts || {};
      var dryRun = o.dryRun === true;
      var fillNull = o.fillNull === true;
      var protectWholeSubtree = o.fillInsideProtectedObjects !== true;
      var skipMissingProtected = o.skipMissingProtected === true;
      var isProtected = buildPerCallProtectedMatcher(o);

      var filledPaths = [];
      var skippedProtected = [];
      var preservedPaths = [];

      if (!isPlainObject(defaults)) {
        return {
          ok: true,
          dryRun: dryRun,
          target: target,
          preview: dryRun ? deepClone(target) : target,
          filledPaths: filledPaths,
          skippedProtected: skippedProtected,
          preservedPaths: preservedPaths,
          changed: false
        };
      }

      var baseTarget = isPlainObject(target) ? target : {};
      var workTarget = dryRun ? deepClone(baseTarget) : baseTarget;
      var visitedDefaults = [];

      function walk(currTarget, currDefaults, prefix) {
        if (!isPlainObject(currDefaults)) return;
        if (visitedDefaults.indexOf(currDefaults) >= 0) return;
        visitedDefaults.push(currDefaults);

        var keys = Object.keys(currDefaults);
        for (var i = 0; i < keys.length; i++) {
          var key = keys[i];
          if (FORBIDDEN_KEYS[key]) continue;
          var path = prefix ? (prefix + '.' + key) : key;
          var defVal = currDefaults[key];
          if (defVal === undefined) continue;

          var exists = hasOwn(currTarget, key);
          var curVal = exists ? currTarget[key] : undefined;
          var protectedHit = isProtected(key, path);

          // 1) 白名单受保护键：绝不覆写玩家已有值
          if (protectedHit) {
            if (exists && curVal !== undefined) {
              if (protectWholeSubtree || !isPlainObject(curVal) || !isPlainObject(defVal)) {
                skippedProtected.push(path);
                preservedPaths.push(path);
                continue;
              }
              // 仅在显式开启 fillInsideProtectedObjects 时允许递归补齐内部缺失键，但已有非空值仍 100% 保留
              walk(curVal, defVal, path);
              continue;
            }
            if (skipMissingProtected) {
              skippedProtected.push(path);
              continue;
            }
          }

          // 2) 目标缺失（键不存在、值为 undefined，或非受保护键为 null 且 fillNull:true）
          var isMissing = (!exists) || curVal === undefined || (fillNull && curVal === null && !protectedHit);
          if (isMissing) {
            currTarget[key] = deepClone(defVal);
            filledPaths.push(path);
            continue;
          }

          // 3) 数组：100% 保留玩家数组，永不合并或覆写
          if (Array.isArray(curVal)) {
            preservedPaths.push(path);
            continue;
          }

          // 4) 双方均为普通对象：递归补齐缺失子字段
          if (isPlainObject(curVal) && isPlainObject(defVal)) {
            walk(curVal, defVal, path);
            continue;
          }

          // 5) 其他已有玩家值（含原始类型、空串、0、false、或类型不同的自定义值）：100% 保留
          if (isNonEmptyValue(curVal) || curVal === '' || curVal === null) {
            preservedPaths.push(path);
          }
        }
      }

      walk(workTarget, defaults, '');

      return {
        ok: true,
        dryRun: dryRun,
        target: baseTarget,
        preview: dryRun ? workTarget : baseTarget,
        filledPaths: filledPaths,
        skippedProtected: skippedProtected,
        preservedPaths: preservedPaths,
        changed: filledPaths.length > 0
      };
    }

    // 串行提交队列（优先复用 P.ChordHost.mvu.commit，无则按内部 Promise 链降级）
    var commitChain = Promise.resolve();
    var pendingCount = 0;
    var activeCommit = false;

    function resolveHostMvuCommit(callOpts) {
      if (callOpts && typeof callOpts.mvuCommit === 'function') {
        return { fn: callOpts.mvuCommit, ctx: callOpts.mvuCtx || null };
      }
      try {
        var h = (callOpts && callOpts.host) || host;
        if (h && h.ChordHost && h.ChordHost.mvu && typeof h.ChordHost.mvu.commit === 'function') {
          return { fn: h.ChordHost.mvu.commit, ctx: h.ChordHost.mvu };
        }
      } catch (_) {}
      return null;
    }

    function enqueueCommit(mutator, callOpts) {
      var o = callOpts || {};
      var throwOnError = o.throwOnError === true;
      pendingCount++;

      var task = commitChain.then(function () {
        activeCommit = true;
        var hostCommit = resolveHostMvuCommit(o);
        var mode = hostCommit ? 'host_mvu_commit' : 'local_queue_fallback';
        var degraded = !hostCommit;

        return Promise.resolve().then(function () {
          if (hostCommit) {
            return hostCommit.fn.call(hostCommit.ctx, mutator, o);
          }
          if (typeof mutator === 'function') {
            return mutator(o.state, o);
          }
          return mutator;
        }).then(function (res) {
          var out = {
            ok: true,
            mode: mode,
            degraded: degraded,
            result: res,
            ts: Date.now()
          };
          if (degraded) out.reason = 'HOST_MVU_COMMIT_UNAVAILABLE';
          return out;
        }, function (err) {
          if (throwOnError) throw err;
          var outErr = {
            ok: false,
            mode: mode,
            degraded: degraded,
            error: err && err.message ? err.message : String(err),
            ts: Date.now()
          };
          if (degraded) outErr.reason = 'HOST_MVU_COMMIT_UNAVAILABLE';
          return outErr;
        }).then(function (finalOut) {
          activeCommit = false;
          pendingCount = Math.max(0, pendingCount - 1);
          return finalOut;
        }, function (err) {
          activeCommit = false;
          pendingCount = Math.max(0, pendingCount - 1);
          throw err;
        });
      });

      // 保持队列不断链
      commitChain = task.then(function () {}, function () {});
      return task;
    }

    function getQueueStatus() {
      return {
        pending: pendingCount,
        active: activeCommit,
        hasHostCommit: Boolean(resolveHostMvuCommit())
      };
    }

    // 快照备份管理器（NoahOTA_DB v2 backups store，自动滚动保留最多 3 份）
    var lastBackupTs = 0;
    var backupSeq = 0;

    function getStorage(overrideStorage) {
      if (overrideStorage) return overrideStorage;
      if (customStorage) return customStorage;
      try {
        if (host && host.NoahOTA && typeof host.NoahOTA.getStorage === 'function') {
          var coreSt = host.NoahOTA.getStorage();
          if (coreSt) return coreSt;
        }
      } catch (_) {}
      if (!localStorageFallback) {
        var hasIdb = false;
        try { hasIdb = Boolean(host.indexedDB || (typeof indexedDB !== 'undefined' && indexedDB)); } catch (_) {}
        localStorageFallback = hasIdb
          ? createFallbackIdbStorage(host, dbName, dbVersion)
          : createFallbackMemoryStorage();
      }
      return localStorageFallback;
    }

    function setStorage(st) {
      customStorage = st || null;
    }

    function nextBackupTs() {
      var now = Date.now();
      if (now <= lastBackupTs) now = lastBackupTs + 1;
      lastBackupTs = now;
      return now;
    }

    function listBackups(cardId, callOpts) {
      var st = getStorage(callOpts && callOpts.storage);
      return st.getAll('backups').then(function (all) {
        var list = Array.isArray(all) ? all : [];
        if (cardId) {
          var cid = String(cardId);
          list = list.filter(function (b) { return b && b.cardId === cid; });
        }
        list.sort(function (a, b) { return (b.ts || 0) - (a.ts || 0); });
        return list.map(function (b) { return deepClone(b); });
      });
    }

    function pruneBackups(cardId, maxKeep, callOpts) {
      var cid = String(cardId || 'default_card');
      var limit = Math.max(1, Number(maxKeep) || maxBackupsDefault);
      var st = getStorage(callOpts && callOpts.storage);
      return listBackups(cid, callOpts).then(function (sorted) {
        if (sorted.length <= limit) {
          return { ok: true, cardId: cid, kept: sorted.length, deletedIds: [] };
        }
        var toDelete = sorted.slice(limit);
        var deletedIds = toDelete.map(function (b) { return b.id; });
        return Promise.all(deletedIds.map(function (id) {
          return st.del('backups', id);
        })).then(function () {
          return { ok: true, cardId: cid, kept: limit, deletedIds: deletedIds };
        });
      });
    }

    function saveBackup(cardId, payload, reason, callOpts) {
      var o = callOpts || {};
      var cid = String(cardId || 'default_card');
      var ts = typeof o.ts === 'number' ? o.ts : nextBackupTs();
      var seq = ++backupSeq;
      var id = o.id || (cid + '::' + ts + '::' + seq);
      var clonedPayload = deepClone(payload);
      var size = 0;
      try { size = JSON.stringify(clonedPayload).length; } catch (_) {}

      var rec = {
        id: id,
        cardId: cid,
        ts: ts,
        reason: String(reason || 'manual'),
        version: String(o.version || ''),
        size: size,
        payload: clonedPayload
      };

      var st = getStorage(o.storage);
      var limit = Math.max(1, Number(o.maxBackups) || maxBackupsDefault);
      return st.put('backups', rec).then(function () {
        return pruneBackups(cid, limit, o).then(function (pruneRes) {
          return {
            ok: true,
            backup: deepClone(rec),
            prunedIds: pruneRes.deletedIds,
            total: pruneRes.kept,
            maxBackups: limit
          };
        });
      });
    }

    function restoreBackup(cardId, backupId, callOpts) {
      var o = callOpts || {};
      var cid = cardId ? String(cardId) : '';
      var st = getStorage(o.storage);

      var fetchPromise = backupId
        ? st.get('backups', String(backupId))
        : listBackups(cid, o).then(function (list) { return list.length ? list[0] : null; });

      return fetchPromise.then(function (rec) {
        if (!rec || (cid && rec.cardId !== cid)) {
          return {
            ok: false,
            cardId: cid,
            backupId: backupId || '',
            reason: 'BACKUP_NOT_FOUND'
          };
        }
        var restoredPayload = deepClone(rec.payload);
        if (typeof o.apply === 'function') {
          return enqueueCommit(function () {
            return o.apply(restoredPayload, deepClone(rec));
          }, o).then(function (commitRes) {
            return {
              ok: Boolean(commitRes && commitRes.ok),
              cardId: rec.cardId,
              backupId: rec.id,
              ts: rec.ts,
              reason: rec.reason,
              version: rec.version || '',
              payload: restoredPayload,
              commit: commitRes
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
          payload: restoredPayload
        };
      });
    }

    var api = {
      version: MIGRATOR_VERSION,
      DEFAULT_PROTECTED_CATEGORIES: DEFAULT_PROTECTED_CATEGORIES,
      DEFAULT_MAX_BACKUPS: DEFAULT_MAX_BACKUPS,
      getProtectedWhitelist: getProtectedWhitelist,
      registerProtectedCategory: registerProtectedCategory,
      extendProtectedWhitelist: extendProtectedWhitelist,
      deepFillMissing: deepFillMissing,
      enqueueCommit: enqueueCommit,
      getQueueStatus: getQueueStatus,
      saveBackup: saveBackup,
      listBackups: listBackups,
      restoreBackup: restoreBackup,
      pruneBackups: pruneBackups,
      setStorage: setStorage,
      getStorage: getStorage,
      createInstance: createMigrator,
      createMemoryStorage: createFallbackMemoryStorage
    };

    return api;
  }

  var host = resolveHost();
  var singleton = (host.NoahOTAMigrator && host.NoahOTAMigrator.version === MIGRATOR_VERSION)
    ? host.NoahOTAMigrator
    : createMigrator({ host: host });

  try { host.NoahOTAMigrator = singleton; } catch (_) {}
  try {
    if (host.NoahOTA && typeof host.NoahOTA.attachMigrator === 'function') {
      host.NoahOTA.attachMigrator(singleton);
    }
  } catch (_) {}

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = singleton;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : this));

// === [MODULE:IMPORTER] local_card_importer.js ===
;(function (root) {
  'use strict';

  var IMPORTER_VERSION = '1.0.0';
  var PNG_SIGNATURE = [0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A];
  var B64_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  var B64_LOOKUP = (function () {
    var table = Object.create(null);
    for (var i = 0; i < B64_ALPHABET.length; i++) {
      table[B64_ALPHABET.charAt(i)] = i;
    }
    return table;
  })();

  // =========================================================================
  // 1. 宿主机探测链（不触碰 DOM/IndexedDB）
  // =========================================================================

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

  // =========================================================================
  // 2. 基础工具函数（纯 ES5，无外部依赖）
  // =========================================================================

  function hasOwn(obj, key) {
    return Object.prototype.hasOwnProperty.call(obj, key);
  }

  function isPlainObject(val) {
    if (!val || typeof val !== 'object' || Array.isArray(val)) return false;
    return Object.prototype.toString.call(val) === '[object Object]';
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

  function makeCodedError(message, reason) {
    var err = new Error(message);
    err.reason = reason;
    return err;
  }

  function toUint8Array(input) {
    if (!input) return null;
    if (input instanceof Uint8Array) {
      return new Uint8Array(input.buffer, input.byteOffset, input.byteLength);
    }
    if (typeof ArrayBuffer !== 'undefined') {
      if (input instanceof ArrayBuffer) {
        return new Uint8Array(input);
      }
      if (ArrayBuffer.isView && ArrayBuffer.isView(input)) {
        return new Uint8Array(input.buffer, input.byteOffset, input.byteLength);
      }
    }
    if (typeof Buffer !== 'undefined' && Buffer.isBuffer && Buffer.isBuffer(input)) {
      return new Uint8Array(input.buffer, input.byteOffset, input.byteLength);
    }
    return null;
  }

  function hasPngSignature(bytes) {
    if (!bytes || bytes.length < 8) return false;
    for (var i = 0; i < 8; i++) {
      if (bytes[i] !== PNG_SIGNATURE[i]) return false;
    }
    return true;
  }

  function readUint32BE(bytes, offset) {
    return (
      ((bytes[offset] << 24) |
        (bytes[offset + 1] << 16) |
        (bytes[offset + 2] << 8) |
        bytes[offset + 3]) >>> 0
    );
  }

  function bytesToLatin1(bytes) {
    var parts = [];
    var chunkSize = 8192;
    for (var i = 0; i < bytes.length; i += chunkSize) {
      var end = Math.min(i + chunkSize, bytes.length);
      var sub = [];
      for (var j = i; j < end; j++) {
        sub.push(bytes[j]);
      }
      parts.push(String.fromCharCode.apply(null, sub));
    }
    return parts.join('');
  }

  function decodeUtf8PureJs(bytes) {
    var out = [];
    var i = 0;
    var len = bytes.length;
    while (i < len) {
      var b1 = bytes[i++];
      if (b1 < 0x80) {
        out.push(String.fromCharCode(b1));
      } else if ((b1 & 0xE0) === 0xC0) {
        if (i >= len) {
          out.push('\uFFFD');
          break;
        }
        var b2 = bytes[i++];
        if ((b2 & 0xC0) !== 0x80) {
          out.push('\uFFFD');
          i--;
          continue;
        }
        var cp2 = ((b1 & 0x1F) << 6) | (b2 & 0x3F);
        out.push(cp2 < 0x80 ? '\uFFFD' : String.fromCharCode(cp2));
      } else if ((b1 & 0xF0) === 0xE0) {
        if (i + 1 >= len) {
          out.push('\uFFFD');
          break;
        }
        var c2 = bytes[i++];
        var c3 = bytes[i++];
        if ((c2 & 0xC0) !== 0x80 || (c3 & 0xC0) !== 0x80) {
          out.push('\uFFFD');
          i -= 2;
          continue;
        }
        var cp3 = ((b1 & 0x0F) << 12) | ((c2 & 0x3F) << 6) | (c3 & 0x3F);
        if (cp3 < 0x800 || (cp3 >= 0xD800 && cp3 <= 0xDFFF)) {
          out.push('\uFFFD');
        } else {
          out.push(String.fromCharCode(cp3));
        }
      } else if ((b1 & 0xF8) === 0xF0) {
        if (i + 2 >= len) {
          out.push('\uFFFD');
          break;
        }
        var d2 = bytes[i++];
        var d3 = bytes[i++];
        var d4 = bytes[i++];
        if ((d2 & 0xC0) !== 0x80 || (d3 & 0xC0) !== 0x80 || (d4 & 0xC0) !== 0x80) {
          out.push('\uFFFD');
          i -= 3;
          continue;
        }
        var cp4 = ((b1 & 0x07) << 18) | ((d2 & 0x3F) << 12) | ((d3 & 0x3F) << 6) | (d4 & 0x3F);
        if (cp4 < 0x10000 || cp4 > 0x10FFFF) {
          out.push('\uFFFD');
        } else {
          cp4 -= 0x10000;
          out.push(
            String.fromCharCode(0xD800 + (cp4 >> 10)),
            String.fromCharCode(0xDC00 + (cp4 & 0x3FF))
          );
        }
      } else {
        out.push('\uFFFD');
      }
    }
    return out.join('');
  }

  function decodeUtf8Bytes(bytes) {
    if (typeof TextDecoder === 'function') {
      try {
        return new TextDecoder('utf-8', { fatal: false }).decode(bytes);
      } catch (_) {}
    }
    return decodeUtf8PureJs(bytes);
  }

  function decodeTextBytesSmart(bytes) {
    if (!bytes || bytes.length === 0) return '';
    if (typeof TextDecoder === 'function') {
      try {
        return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
      } catch (_) {
        return bytesToLatin1(bytes);
      }
    }
    var utf8 = decodeUtf8PureJs(bytes);
    if (utf8.indexOf('\uFFFD') !== -1) {
      return bytesToLatin1(bytes);
    }
    return utf8;
  }

  function stripBom(str) {
    if (typeof str === 'string' && str.length > 0 && str.charCodeAt(0) === 0xFEFF) {
      return str.slice(1);
    }
    return str;
  }

  // =========================================================================
  // 3. Base64 -> UTF-8 解码（支持 atob 与纯 JS 兜底）
  // =========================================================================

  function decodeBase64ToBytesPureJs(cleaned) {
    var len = cleaned.length;
    var pad = 0;
    if (len >= 1 && cleaned.charAt(len - 1) === '=') pad++;
    if (len >= 2 && cleaned.charAt(len - 2) === '=') pad++;
    var outLen = ((len * 3) >> 2) - pad;
    var bytes = new Uint8Array(outLen);
    var pos = 0;
    for (var i = 0; i < len; i += 4) {
      var c1 = cleaned.charAt(i);
      var c2 = cleaned.charAt(i + 1);
      var c3 = cleaned.charAt(i + 2);
      var c4 = cleaned.charAt(i + 3);
      var n1 = B64_LOOKUP[c1];
      var n2 = B64_LOOKUP[c2];
      var n3 = c3 === '=' ? 0 : B64_LOOKUP[c3];
      var n4 = c4 === '=' ? 0 : B64_LOOKUP[c4];
      if (n1 === undefined || n2 === undefined || n3 === undefined || n4 === undefined) {
        throw makeCodedError('Base64 包含非法字符', 'INVALID_BASE64');
      }
      var triple = (n1 << 18) | (n2 << 12) | (n3 << 6) | n4;
      if (pos < outLen) bytes[pos++] = (triple >> 16) & 0xFF;
      if (pos < outLen) bytes[pos++] = (triple >> 8) & 0xFF;
      if (pos < outLen) bytes[pos++] = triple & 0xFF;
    }
    return bytes;
  }

  function decodeBase64Utf8(b64, opts) {
    if (typeof b64 !== 'string') {
      throw makeCodedError('Base64 输入必须为字符串', 'INVALID_BASE64');
    }
    var cleaned = b64.replace(/\s+/g, '').replace(/-/g, '+').replace(/_/g, '/');
    if (cleaned.length === 0) return '';
    if (cleaned.length % 4 === 1) {
      throw makeCodedError('Base64 长度非法', 'INVALID_BASE64');
    }
    while (cleaned.length % 4 !== 0) {
      cleaned += '=';
    }
    if (!/^[A-Za-z0-9+/]*={0,2}$/.test(cleaned)) {
      throw makeCodedError('Base64 格式损坏或包含非法字符', 'INVALID_BASE64');
    }

    var forcePureJs = Boolean(opts && opts.forcePureJs);
    var bytes = null;
    if (!forcePureJs && typeof atob === 'function') {
      try {
        var bin = atob(cleaned);
        bytes = new Uint8Array(bin.length);
        for (var i = 0; i < bin.length; i++) {
          bytes[i] = bin.charCodeAt(i) & 0xFF;
        }
      } catch (_) {
        throw makeCodedError('atob 解码 Base64 失败', 'INVALID_BASE64');
      }
    } else {
      bytes = decodeBase64ToBytesPureJs(cleaned);
    }
    return stripBom(decodeUtf8Bytes(bytes));
  }

  // =========================================================================
  // 4. PNG Chunk 大端序遍历、CRC32 校验与 tEXt 提取
  // =========================================================================

  var CRC32_TABLE = (function () {
    var table = new Uint32Array(256);
    for (var n = 0; n < 256; n++) {
      var c = n;
      for (var k = 0; k < 8; k++) {
        c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
      }
      table[n] = c >>> 0;
    }
    return table;
  })();

  function computeCrc32(bytes, start, end) {
    var crc = 0xFFFFFFFF;
    for (var i = start; i < end; i++) {
      crc = CRC32_TABLE[(crc ^ bytes[i]) & 0xFF] ^ (crc >>> 8);
    }
    return (crc ^ 0xFFFFFFFF) >>> 0;
  }

  function extractChunks(input) {
    var bytes = toUint8Array(input);
    if (!bytes) {
      throw makeCodedError('输入不是有效的二进制字节流（ArrayBuffer/Uint8Array/Buffer）', 'INVALID_INPUT');
    }
    if (!hasPngSignature(bytes)) {
      throw makeCodedError('文件头不匹配 PNG 8 字节魔数', 'INVALID_PNG_MAGIC');
    }

    var chunks = [];
    var offset = 8;
    var len = bytes.length;
    var foundIend = false;

    while (offset < len) {
      if (offset + 8 > len) {
        throw makeCodedError('PNG chunk 头部截断（偏移 ' + offset + '）', 'MALFORMED_PNG');
      }
      var chunkLen = readUint32BE(bytes, offset);
      var type = String.fromCharCode(
        bytes[offset + 4],
        bytes[offset + 5],
        bytes[offset + 6],
        bytes[offset + 7]
      );
      var dataStart = offset + 8;
      var dataEnd = dataStart + chunkLen;
      var crcEnd = dataEnd + 4;
      if (dataEnd < dataStart || crcEnd > len) {
        throw makeCodedError('PNG chunk 数据越界：' + type, 'MALFORMED_PNG');
      }

      var data = bytes.subarray(dataStart, dataEnd);
      var crc = readUint32BE(bytes, dataEnd);
      var computedCrc = computeCrc32(bytes, offset + 4, dataEnd);
      if (computedCrc !== crc) {
        throw makeCodedError('PNG chunk CRC32 校验失败：' + type, 'MALFORMED_PNG');
      }
      var chunk = {
        type: type,
        length: chunkLen,
        offset: offset,
        data: data,
        crc: crc
      };

      if (type === 'tEXt') {
        var nullIdx = -1;
        for (var i = 0; i < data.length; i++) {
          if (data[i] === 0) {
            nullIdx = i;
            break;
          }
        }
        if (nullIdx !== -1) {
          chunk.keyword = bytesToLatin1(data.subarray(0, nullIdx));
          chunk.text = decodeTextBytesSmart(data.subarray(nullIdx + 1));
        } else {
          chunk.keyword = '';
          chunk.text = decodeTextBytesSmart(data);
        }
      }

      chunks.push(chunk);
      offset = crcEnd;

      if (type === 'IEND') {
        foundIend = true;
        break;
      }
    }

    if (!foundIend) {
      throw makeCodedError('PNG 缺少 IEND 结束块', 'MALFORMED_PNG');
    }

    return chunks;
  }

  // =========================================================================
  // 5. 世界书与正则脚本无损归一化
  // =========================================================================

  function toStringArray(val) {
    if (Array.isArray(val)) {
      var out = [];
      for (var i = 0; i < val.length; i++) {
        if (val[i] !== null && val[i] !== undefined) {
          out.push(String(val[i]));
        }
      }
      return out;
    }
    if (typeof val === 'string' && val.length > 0) {
      return [val];
    }
    return [];
  }

  function looksLikeWorldbookEntry(item) {
    if (!isPlainObject(item)) return false;
    return (
      hasOwn(item, 'content') ||
      hasOwn(item, 'keys') ||
      hasOwn(item, 'key') ||
      hasOwn(item, 'comment') ||
      hasOwn(item, 'insertion_order') ||
      hasOwn(item, 'strategy') ||
      hasOwn(item, 'constant') ||
      hasOwn(item, 'selective') ||
      hasOwn(item, 'keysecondary')
    );
  }

  function looksLikeRegexScript(item) {
    if (!isPlainObject(item)) return false;
    return (
      hasOwn(item, 'findRegex') ||
      hasOwn(item, 'find_regex') ||
      hasOwn(item, 'replaceString') ||
      hasOwn(item, 'replace_string') ||
      hasOwn(item, 'scriptName') ||
      hasOwn(item, 'script_name')
    );
  }

  function sortObjectMapKeys(keys) {
    var allNumeric = keys.length > 0;
    for (var i = 0; i < keys.length; i++) {
      if (!/^\d+$/.test(keys[i])) {
        allNumeric = false;
        break;
      }
    }
    var copy = keys.slice();
    if (allNumeric) {
      copy.sort(function (a, b) {
        return parseInt(a, 10) - parseInt(b, 10);
      });
    }
    return copy;
  }

  function normalizeOneWorldbookEntry(item, fallbackKey, index) {
    var out = deepClone(item);
    if (out.uid === undefined || out.uid === null || out.uid === '') {
      if (out.id !== undefined && out.id !== null && out.id !== '') {
        out.uid = out.id;
      } else if (fallbackKey !== undefined && fallbackKey !== null && fallbackKey !== '') {
        out.uid = /^\d+$/.test(String(fallbackKey)) ? parseInt(String(fallbackKey), 10) : String(fallbackKey);
      } else {
        out.uid = index;
      }
    }

    var hasName = out.name !== undefined && out.name !== null && String(out.name) !== '';
    var hasComment = out.comment !== undefined && out.comment !== null && String(out.comment) !== '';
    if (!hasName && hasComment) {
      out.name = String(out.comment);
    } else if (!hasComment && hasName) {
      out.comment = String(out.name);
    } else if (!hasName && !hasComment) {
      out.name = '';
      out.comment = '';
    }

    if (out.keys !== undefined && out.key === undefined) {
      out.keys = toStringArray(out.keys);
      out.key = out.keys.slice();
    } else if (out.key !== undefined && out.keys === undefined) {
      out.key = toStringArray(out.key);
      out.keys = out.key.slice();
    } else if (out.keys !== undefined && out.key !== undefined) {
      out.keys = toStringArray(out.keys);
      out.key = toStringArray(out.key);
    } else {
      out.keys = [];
      out.key = [];
    }

    if (out.content === undefined || out.content === null) {
      out.content = '';
    } else if (typeof out.content !== 'string') {
      out.content = String(out.content);
    }

    if (typeof out.enabled !== 'boolean') {
      if (typeof out.disable === 'boolean') {
        out.enabled = !out.disable;
      } else {
        out.enabled = true;
      }
    }

    return out;
  }

  function normalizeWorldbookEntries(raw) {
    if (!raw) return [];
    var source = raw;
    if (isPlainObject(source)) {
      if (isPlainObject(source.data) && source.data.character_book) {
        source = source.data.character_book;
      } else if (source.character_book) {
        source = source.character_book;
      }
      if (isPlainObject(source) && hasOwn(source, 'entries') && source.entries !== undefined) {
        source = source.entries;
      } else if (isPlainObject(source) && hasOwn(source, 'worldbook') && source.worldbook !== undefined) {
        source = source.worldbook;
        if (isPlainObject(source) && hasOwn(source, 'entries')) {
          source = source.entries;
        }
      } else if (isPlainObject(source) && hasOwn(source, 'worldbookEntries') && source.worldbookEntries !== undefined) {
        source = source.worldbookEntries;
      }
    }

    var result = [];
    if (Array.isArray(source)) {
      for (var i = 0; i < source.length; i++) {
        if (isPlainObject(source[i])) {
          result.push(normalizeOneWorldbookEntry(source[i], null, result.length));
        }
      }
      return result;
    }

    if (isPlainObject(source)) {
      if (looksLikeWorldbookEntry(source) && !hasOwn(source, 'entries')) {
        result.push(normalizeOneWorldbookEntry(source, null, 0));
        return result;
      }
      var keys = sortObjectMapKeys(Object.keys(source));
      for (var j = 0; j < keys.length; j++) {
        var k = keys[j];
        if (isPlainObject(source[k])) {
          result.push(normalizeOneWorldbookEntry(source[k], k, result.length));
        }
      }
    }

    return result;
  }

  function normalizeOneRegexScript(item, fallbackKey, index) {
    var out = deepClone(item);
    if (out.id === undefined || out.id === null || out.id === '') {
      if (out.uid !== undefined && out.uid !== null && out.uid !== '') {
        out.id = String(out.uid);
      } else if (fallbackKey !== undefined && fallbackKey !== null && fallbackKey !== '') {
        out.id = String(fallbackKey);
      } else {
        out.id = 'rx_' + index;
      }
    } else {
      out.id = String(out.id);
    }

    var name = '';
    if (out.scriptName !== undefined && out.scriptName !== null && String(out.scriptName) !== '') {
      name = String(out.scriptName);
    } else if (out.script_name !== undefined && out.script_name !== null && String(out.script_name) !== '') {
      name = String(out.script_name);
    } else if (out.name !== undefined && out.name !== null && String(out.name) !== '') {
      name = String(out.name);
    }
    out.scriptName = name;
    out.script_name = name;

    var findRe = '';
    if (out.findRegex !== undefined && out.findRegex !== null) {
      findRe = String(out.findRegex);
    } else if (out.find_regex !== undefined && out.find_regex !== null) {
      findRe = String(out.find_regex);
    }
    out.findRegex = findRe;
    out.find_regex = findRe;

    var replaceStr = '';
    if (out.replaceString !== undefined && out.replaceString !== null) {
      replaceStr = String(out.replaceString);
    } else if (out.replace_string !== undefined && out.replace_string !== null) {
      replaceStr = String(out.replace_string);
    }
    out.replaceString = replaceStr;
    out.replace_string = replaceStr;

    if (typeof out.disabled !== 'boolean') {
      if (typeof out.enabled === 'boolean') {
        out.disabled = !out.enabled;
      } else {
        out.disabled = false;
      }
    }

    return out;
  }

  function normalizeRegexScripts(raw) {
    if (!raw) return [];
    var source = raw;
    if (isPlainObject(source)) {
      if (isPlainObject(source.data) && isPlainObject(source.data.extensions) && source.data.extensions.regex_scripts) {
        source = source.data.extensions.regex_scripts;
      } else if (isPlainObject(source.extensions) && source.extensions.regex_scripts) {
        source = source.extensions.regex_scripts;
      } else if (source.regex_scripts !== undefined) {
        source = source.regex_scripts;
      } else if (source.regexScripts !== undefined) {
        source = source.regexScripts;
      } else if (source.regexes !== undefined) {
        source = source.regexes;
      } else if (source.regex !== undefined) {
        source = source.regex;
      }
    }

    var result = [];
    if (Array.isArray(source)) {
      for (var i = 0; i < source.length; i++) {
        if (isPlainObject(source[i])) {
          result.push(normalizeOneRegexScript(source[i], null, result.length));
        }
      }
      return result;
    }

    if (isPlainObject(source)) {
      if (looksLikeRegexScript(source)) {
        result.push(normalizeOneRegexScript(source, null, 0));
        return result;
      }
      var keys = sortObjectMapKeys(Object.keys(source));
      for (var j = 0; j < keys.length; j++) {
        var k = keys[j];
        if (isPlainObject(source[k]) && looksLikeRegexScript(source[k])) {
          result.push(normalizeOneRegexScript(source[k], k, result.length));
        }
      }
    }

    return result;
  }

  // =========================================================================
  // 6. 四类 JSON 格式识别与统一归一化
  // =========================================================================

  function detectFormat(obj) {
    if (Array.isArray(obj)) {
      for (var i = 0; i < obj.length; i++) {
        var item = obj[i];
        if (!isPlainObject(item)) continue;
        if (looksLikeRegexScript(item)) return 'regex';
        if (looksLikeWorldbookEntry(item)) return 'worldbook';
      }
      return 'unknown';
    }

    if (!isPlainObject(obj)) return 'unknown';

    // (a) 显式 spec 字段的角色卡
    if (typeof obj.spec === 'string') {
      var specLower = obj.spec.toLowerCase();
      if (specLower === 'chara_card_v3') return 'chara_card_v3';
      if (specLower === 'chara_card_v2') return 'chara_card_v2';
    }

    // (d) OTA 更新包特征
    var hasOtaKeys = (
      hasOwn(obj, 'schema_version') ||
      hasOwn(obj, 'schemaVersion') ||
      hasOwn(obj, 'sysWbManifest') ||
      hasOwn(obj, 'sysRxManifest') ||
      hasOwn(obj, 'baseManifest') ||
      hasOwn(obj, 'assets') ||
      hasOwn(obj, 'worldbook') ||
      hasOwn(obj, 'regex') ||
      hasOwn(obj, 'worldbookEntries') ||
      hasOwn(obj, 'regexScripts')
    );
    if (hasOtaKeys && !hasOwn(obj, 'character_book') && !(isPlainObject(obj.data) && hasOwn(obj.data, 'character_book'))) {
      return 'ota_package';
    }

    // (a) 隐式 V2/V3 角色卡特征（顶层或 data 内含 character_book / extensions.regex_scripts / 标准角色卡字段）
    var dataObj = isPlainObject(obj.data) ? obj.data : null;
    var hasCardBook = hasOwn(obj, 'character_book') || (dataObj && hasOwn(dataObj, 'character_book'));
    var hasCardExtRegex = (
      (isPlainObject(obj.extensions) && hasOwn(obj.extensions, 'regex_scripts')) ||
      (dataObj && isPlainObject(dataObj.extensions) && hasOwn(dataObj.extensions, 'regex_scripts'))
    );
    var hasCardCoreFields = Boolean(
      (dataObj && (hasOwn(dataObj, 'description') || hasOwn(dataObj, 'first_mes') || hasOwn(dataObj, 'personality'))) ||
      (hasOwn(obj, 'name') && (hasOwn(obj, 'description') || hasOwn(obj, 'first_mes') || hasOwn(obj, 'personality')))
    );
    if (hasCardBook || hasCardExtRegex || hasCardCoreFields) {
      if (obj.spec_version && String(obj.spec_version).indexOf('3') === 0) {
        return 'chara_card_v3';
      }
      return 'chara_card_v2';
    }

    // (c) 独立正则脚本（对象容器或单条对象）
    if (
      hasOwn(obj, 'regex_scripts') ||
      hasOwn(obj, 'regexes') ||
      looksLikeRegexScript(obj)
    ) {
      return 'regex';
    }

    // (b) 独立世界书（含 entries 对象或数组，或单条世界书对象）
    if (hasOwn(obj, 'entries') && (Array.isArray(obj.entries) || isPlainObject(obj.entries))) {
      return 'worldbook';
    }
    if (looksLikeWorldbookEntry(obj)) {
      return 'worldbook';
    }

    return 'unknown';
  }

  function extractBaseManifest(obj) {
    if (!isPlainObject(obj)) return null;
    if (isPlainObject(obj.baseManifest)) {
      return deepClone(obj.baseManifest);
    }
    var hasWb = isPlainObject(obj.sysWbManifest);
    var hasRx = isPlainObject(obj.sysRxManifest);
    if (hasWb || hasRx) {
      var out = {};
      if (hasWb) out.sysWbManifest = deepClone(obj.sysWbManifest);
      if (hasRx) out.sysRxManifest = deepClone(obj.sysRxManifest);
      return out;
    }
    var ext = isPlainObject(obj.data) && isPlainObject(obj.data.extensions)
      ? obj.data.extensions
      : (isPlainObject(obj.extensions) ? obj.extensions : null);
    if (ext && isPlainObject(ext.noah_ota)) {
      return extractBaseManifest(ext.noah_ota);
    }
    return null;
  }

  function extractCardWorldbook(obj) {
    if (!isPlainObject(obj)) return [];
    if (isPlainObject(obj.data) && obj.data.character_book) {
      return normalizeWorldbookEntries(obj.data.character_book);
    }
    if (obj.character_book) {
      return normalizeWorldbookEntries(obj.character_book);
    }
    return [];
  }

  function extractCardRegex(obj) {
    if (!isPlainObject(obj)) return [];
    if (isPlainObject(obj.data) && isPlainObject(obj.data.extensions) && obj.data.extensions.regex_scripts) {
      return normalizeRegexScripts(obj.data.extensions.regex_scripts);
    }
    if (isPlainObject(obj.extensions) && obj.extensions.regex_scripts) {
      return normalizeRegexScripts(obj.extensions.regex_scripts);
    }
    if (isPlainObject(obj.data) && obj.data.regex_scripts) {
      return normalizeRegexScripts(obj.data.regex_scripts);
    }
    if (obj.regex_scripts) {
      return normalizeRegexScripts(obj.regex_scripts);
    }
    return [];
  }

  function buildNormalizedPayload(obj, format) {
    var kind = format;
    var name = '';
    var version = '';
    var worldbookEntries = [];
    var regexScripts = [];
    var baseManifest = null;
    var defaults = null;
    var changelog = '';

    if (format === 'chara_card_v2' || format === 'chara_card_v3') {
      var dataObj = isPlainObject(obj.data) ? obj.data : obj;
      name = String(dataObj.name || obj.name || '');
      version = String(
        dataObj.character_version ||
        obj.character_version ||
        dataObj.version ||
        obj.version ||
        ''
      );
      worldbookEntries = extractCardWorldbook(obj);
      regexScripts = extractCardRegex(obj);
      baseManifest = extractBaseManifest(obj);
      var extOta = (isPlainObject(dataObj.extensions) && isPlainObject(dataObj.extensions.noah_ota))
        ? dataObj.extensions.noah_ota
        : ((isPlainObject(obj.extensions) && isPlainObject(obj.extensions.noah_ota)) ? obj.extensions.noah_ota : null);
      if (extOta) {
        if (isPlainObject(extOta.defaults)) defaults = deepClone(extOta.defaults);
        if (extOta.changelog !== undefined && extOta.changelog !== null) changelog = String(extOta.changelog);
      }
    } else if (format === 'worldbook') {
      name = isPlainObject(obj) ? String(obj.name || obj.title || '') : '';
      version = isPlainObject(obj) ? String(obj.version || '') : '';
      worldbookEntries = normalizeWorldbookEntries(obj);
    } else if (format === 'regex') {
      name = isPlainObject(obj) ? String(obj.name || obj.scriptName || obj.script_name || '') : '';
      version = isPlainObject(obj) ? String(obj.version || '') : '';
      regexScripts = normalizeRegexScripts(obj);
    } else if (format === 'ota_package') {
      name = String(obj.name || obj.cardName || obj.cardId || '');
      version = String(obj.version || obj.latestVersion || '');
      if (obj.worldbookEntries !== undefined) {
        worldbookEntries = normalizeWorldbookEntries(obj.worldbookEntries);
      } else if (obj.worldbook !== undefined) {
        worldbookEntries = normalizeWorldbookEntries(obj.worldbook);
      } else if (obj.character_book !== undefined) {
        worldbookEntries = normalizeWorldbookEntries(obj.character_book);
      }
      if (obj.regexScripts !== undefined) {
        regexScripts = normalizeRegexScripts(obj.regexScripts);
      } else if (obj.regex !== undefined) {
        regexScripts = normalizeRegexScripts(obj.regex);
      } else if (obj.regex_scripts !== undefined) {
        regexScripts = normalizeRegexScripts(obj.regex_scripts);
      } else if (obj.regexes !== undefined) {
        regexScripts = normalizeRegexScripts(obj.regexes);
      }
      baseManifest = extractBaseManifest(obj);
      if (isPlainObject(obj.defaults)) {
        defaults = deepClone(obj.defaults);
      } else if (isPlainObject(obj.mvu) && isPlainObject(obj.mvu.defaults)) {
        defaults = deepClone(obj.mvu.defaults);
      }
      if (obj.changelog !== undefined && obj.changelog !== null) {
        changelog = typeof obj.changelog === 'string' ? obj.changelog : JSON.stringify(obj.changelog);
      } else if (obj.plainNotes !== undefined && obj.plainNotes !== null) {
        changelog = typeof obj.plainNotes === 'string' ? obj.plainNotes : JSON.stringify(obj.plainNotes);
      } else if (obj.releaseNotes !== undefined && obj.releaseNotes !== null) {
        changelog = typeof obj.releaseNotes === 'string' ? obj.releaseNotes : JSON.stringify(obj.releaseNotes);
      }
    }

    return {
      ok: true,
      kind: kind,
      version: version,
      name: name,
      worldbookEntries: worldbookEntries,
      regexScripts: regexScripts,
      baseManifest: baseManifest,
      defaults: defaults,
      changelog: changelog,
      raw: obj
    };
  }

  function parseJsonPayload(rawJson) {
    var parsed = rawJson;
    if (typeof rawJson === 'string') {
      var trimmed = stripBom(rawJson).trim();
      if (!trimmed) {
        return {
          ok: false,
          error: 'JSON 内容为空',
          reason: 'INVALID_JSON'
        };
      }
      try {
        parsed = JSON.parse(trimmed);
      } catch (err) {
        return {
          ok: false,
          error: 'JSON 解析失败：' + (err && err.message ? err.message : String(err)),
          reason: 'INVALID_JSON'
        };
      }
    }

    if (parsed === null || parsed === undefined || typeof parsed !== 'object') {
      return {
        ok: false,
        error: '不支持的 JSON 载荷类型，需为对象或数组',
        reason: 'UNSUPPORTED_FORMAT'
      };
    }

    var format = detectFormat(parsed);
    if (format === 'unknown') {
      return {
        ok: false,
        error: '无法识别的本地 JSON 格式（非角色卡/世界书/正则脚本/OTA 更新包）',
        reason: 'UNSUPPORTED_FORMAT'
      };
    }

    return buildNormalizedPayload(parsed, format);
  }

  // =========================================================================
  // 7. PNG 角色卡解析入口（ccv3 优先，chara 兜底）
  // =========================================================================

  function parsePngCard(input) {
    var chunks;
    try {
      chunks = extractChunks(input);
    } catch (err) {
      return {
        ok: false,
        error: err && err.message ? err.message : String(err),
        reason: (err && err.reason) || 'INVALID_PNG_MAGIC'
      };
    }

    var ccv3Chunk = null;
    var charaChunk = null;
    for (var i = 0; i < chunks.length; i++) {
      var ch = chunks[i];
      if (ch.type !== 'tEXt' || typeof ch.keyword !== 'string') continue;
      var kw = ch.keyword.toLowerCase();
      if (kw === 'ccv3' && ch.text && ch.text.trim().length > 0 && !ccv3Chunk) {
        ccv3Chunk = ch;
      } else if (kw === 'chara' && ch.text && ch.text.trim().length > 0 && !charaChunk) {
        charaChunk = ch;
      }
    }

    var selected = ccv3Chunk || charaChunk;
    var sourceChunk = ccv3Chunk ? 'ccv3' : (charaChunk ? 'chara' : '');
    if (!selected) {
      return {
        ok: false,
        error: 'PNG 中未找到有效的 ccv3 或 chara tEXt 元数据块',
        reason: 'NO_CARD_CHUNK'
      };
    }

    var decodedText;
    try {
      decodedText = decodeBase64Utf8(selected.text);
    } catch (b64Err) {
      return {
        ok: false,
        error: 'PNG ' + sourceChunk + ' 块 Base64 解码失败：' + (b64Err && b64Err.message ? b64Err.message : String(b64Err)),
        reason: 'INVALID_BASE64'
      };
    }

    var card;
    try {
      card = JSON.parse(stripBom(decodedText));
    } catch (jsonErr) {
      return {
        ok: false,
        error: 'PNG ' + sourceChunk + ' 块 JSON 解析失败：' + (jsonErr && jsonErr.message ? jsonErr.message : String(jsonErr)),
        reason: 'INVALID_JSON'
      };
    }

    if (!isPlainObject(card)) {
      return {
        ok: false,
        error: 'PNG ' + sourceChunk + ' 块 JSON 根节点不是有效对象',
        reason: 'INVALID_JSON'
      };
    }

    var format = detectFormat(card);
    if (format === 'unknown') {
      format = sourceChunk === 'ccv3' ? 'chara_card_v3' : 'chara_card_v2';
    }

    var normalized = buildNormalizedPayload(card, format);
    var dataObj = isPlainObject(card.data) ? card.data : card;
    var meta = {
      name: normalized.name,
      version: normalized.version,
      spec: String(card.spec || (sourceChunk === 'ccv3' ? 'chara_card_v3' : 'chara_card_v2')),
      specVersion: String(card.spec_version || ''),
      creator: String(dataObj.creator || card.creator || ''),
      sourceChunk: sourceChunk,
      chunkCount: chunks.length,
      worldbookCount: normalized.worldbookEntries.length,
      regexCount: normalized.regexScripts.length
    };

    return {
      ok: true,
      format: format,
      sourceChunk: sourceChunk,
      card: card,
      worldbookEntries: normalized.worldbookEntries,
      regexScripts: normalized.regexScripts,
      meta: meta,
      raw: card
    };
  }

  // =========================================================================
  // 8. 统一本地输入解析入口（PNG 二进制 / JSON 二进制 / JSON 文本 / JS 对象）
  // =========================================================================

  function parseLocalInput(input, opts) {
    var options = isPlainObject(opts) ? opts : {};
    if (input === null || input === undefined) {
      return {
        ok: false,
        error: '本地输入为空',
        reason: 'INVALID_INPUT'
      };
    }

    // 二进制输入：优先识别 PNG，非 PNG 时兼容 UTF-8 JSON 字节流
    var bytes = toUint8Array(input);
    if (bytes) {
      if (hasPngSignature(bytes)) {
        var pngRes = parsePngCard(bytes);
        if (!pngRes.ok) return pngRes;
        var norm = buildNormalizedPayload(pngRes.card, pngRes.format);
        return {
          ok: true,
          kind: norm.kind,
          format: pngRes.format,
          sourceChunk: pngRes.sourceChunk,
          version: norm.version,
          name: norm.name,
          card: pngRes.card,
          meta: pngRes.meta,
          worldbookEntries: norm.worldbookEntries,
          regexScripts: norm.regexScripts,
          baseManifest: norm.baseManifest,
          defaults: norm.defaults,
          changelog: norm.changelog,
          raw: pngRes.raw
        };
      }

      var fileHint = String(options.filename || options.fileName || '').toLowerCase();
      var looksPngHint = fileHint.slice(-4) === '.png' || options.type === 'image/png';
      if (!looksPngHint) {
        var textCandidate = stripBom(decodeUtf8Bytes(bytes)).trim();
        if (textCandidate.length > 0 && (textCandidate.charAt(0) === '{' || textCandidate.charAt(0) === '[')) {
          return parseJsonPayload(textCandidate);
        }
      }

      return {
        ok: false,
        error: '二进制文件既不是有效 PNG 角色卡，也不是有效 UTF-8 JSON',
        reason: 'INVALID_PNG_MAGIC'
      };
    }

    // 字符串或已解析对象/数组
    if (typeof input === 'string' || typeof input === 'object') {
      return parseJsonPayload(input);
    }

    return {
      ok: false,
      error: '不支持的本地输入类型：' + typeof input,
      reason: 'INVALID_INPUT'
    };
  }

  // =========================================================================
  // 9. UMD 导出（浏览器挂载 host.NoahLocalCardImporter + CommonJS module.exports）
  // =========================================================================

  var api = {
    version: IMPORTER_VERSION,
    PNG_SIGNATURE: PNG_SIGNATURE.slice(),
    resolveHost: resolveHost,
    extractChunks: extractChunks,
    decodeBase64Utf8: decodeBase64Utf8,
    detectFormat: detectFormat,
    normalizeWorldbookEntries: normalizeWorldbookEntries,
    normalizeRegexScripts: normalizeRegexScripts,
    parsePngCard: parsePngCard,
    parseJsonPayload: parseJsonPayload,
    parseLocalInput: parseLocalInput
  };

  var host = resolveHost();
  try { host.NoahLocalCardImporter = api; } catch (_) {}

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : this));

// === [MODULE:CORE] updater_core.js ===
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

// === [MODULE:UI] updater_ui.js ===
// @chord-script name="诺亚在线更新底座 · UI交互层" order=9 enabled=true info="解耦式在线更新 UI 交互层：悬浮球金色圆点适配、小手机设置页版本卡挂载、PC弹窗/手机BottomSheet自适应面板、三模式切换、四步进度条、大白话更新说明与存档安全保障、全屏静默与AI流式保护、一键回滚与安全模式恢复"
(() => {
  'use strict';

  // =========================================================================
  // 1. 宿主窗口探测（兼容所有 Tavern Helper 版本）
  // =========================================================================
  const P = (() => {
    try { if (window.top && window.top.document && window.top.document.documentElement) return window.top; } catch (_) {}
    try { if (window.parent && window.parent.document && window.parent.document.documentElement) return window.parent; } catch (_) {}
    return window;
  })();
  const doc = P && P.document;
  if (!doc || !doc.documentElement) return;

  // 若旧实例仍在，先幂等清理防止重复挂载与内存泄漏
  try {
    if (typeof P.__njOtaUiCleanup === 'function') P.__njOtaUiCleanup();
  } catch (_) {}

  // =========================================================================
  // 2. 常量与状态定义
  // =========================================================================
  const UI_VERSION = '2.1.0';
  const RELOAD_COUNTDOWN_MS = 1800;
  const RELOAD_COUNTDOWN_TICK_MS = 100;
  const STYLE_ID = 'nj-ota-ui-style';
  const BACKDROP_ID = 'nj-ota-panel-backdrop';
  const TOAST_ID = 'nj-ota-toast-banner';
  const PHONE_CARD_ID = 'nj-ota-phone-card';
  const DOCK_ITEM_ID = 'noah-ota';
  const MODE_STORAGE_KEY = 'noah_ota_update_mode';
  const CORE_MODE_STORAGE_KEY = 'nj_card_updater_v1';
  const SAFE_MODE_STORAGE_KEY = 'noah_ota_safe_mode';
  const CRASH_COUNT_STORAGE_KEY = 'noah_ota_crash_count';
  const DEFAULT_MODE = 'notify';
  const VALID_MODES = ['notify', 'auto', 'off'];
  const LEGACY_AUTO_NOTICE_TEXT = '第二期起需手动确认更新，避免误改存档与自定义内容';
  const SAFE_MERGE_GUARANTEE_TEXT = '绝不丢当前存档、聊天记录与自定义世界书/正则（世界书/正则三方无损合并，玩家自建与已改官方条目 100% 保留，MVU 仅补缺失字段并自动备份最多 3 份快照）';
  const INCREMENTAL_UPDATE_HINT_TEXT = '仅增量更新变更资产，自动跳过整卡 PNG 与未改动文件（只下载变动脚本与条目，不覆写自定义内容）';
  const MODE_META = {
    notify: {
      label: '仅提示手动更新（默认）',
      short: '仅提示手动',
      desc: '发现新版本时亮起金色小圆点提示，由你阅读更新内容并点击「确认更新」后再下载应用'
    },
    auto: {
      label: '仅自动检查提示（仍需点击确认）',
      short: '仅自动检查提示',
      desc: '仅自动检查提示，应用前仍需点击确认'
    },
    off: {
      label: '关闭自动更新',
      short: '已关闭自动',
      desc: '不执行自动检查，仅在手动点击「检查更新」时触发'
    }
  };
  const CAPABILITY_LABELS = {
    worldbook: '世界书读写',
    lorebook: '世界书读写',
    world_info: '世界书读写',
    regex: '正则脚本读写',
    regexes: '正则脚本读写',
    mvu: 'MVU 变量合并',
    variables: '变量读写',
    chatVariables: '聊天变量读写',
    scripts: '常驻脚本管理',
    script: '常驻脚本管理',
    card: '角色卡元数据',
    storage: '本地缓存槽位',
    idb: '本地缓存槽位',
    events: '事件总线',
    toast: '通知提示',
    reload: '页面刷新'
  };
  const STEPS = [
    { id: 1, key: 'check', label: '检查清单' },
    { id: 2, key: 'download', label: '下载资产' },
    { id: 3, key: 'verify', label: 'SHA-256 校验' },
    { id: 4, key: 'ready', label: '写入槽位就绪' }
  ];
  const DOCK_BADGE_SELECTORS = [
    '#nj-dock-root .njd-orb',
    '#nj-phone-fab',
    '#chord-game-dock .cgd-btn',
    '[data-nj-phone-fab]',
    '[data-ota-badge-target]'
  ];

  function readStorage(key, fallback) {
    try {
      const v = P.localStorage && P.localStorage.getItem(key);
      if (v !== null && v !== undefined) return v;
    } catch (_) {}
    try {
      const v = window.localStorage && window.localStorage.getItem(key);
      if (v !== null && v !== undefined) return v;
    } catch (_) {}
    return fallback;
  }

  function writeStorage(key, val) {
    try {
      if (P.localStorage) {
        if (val === null) P.localStorage.removeItem(key);
        else P.localStorage.setItem(key, String(val));
        return true;
      }
    } catch (_) {}
    try {
      if (window.localStorage) {
        if (val === null) window.localStorage.removeItem(key);
        else window.localStorage.setItem(key, String(val));
        return true;
      }
    } catch (_) {}
    return false;
  }

  let legacyAutoDetected = false;

  function readCorePersistedMode() {
    const raw = String(readStorage(CORE_MODE_STORAGE_KEY, '') || '').trim();
    if (!raw) return '';
    if (raw.charAt(0) === '{') {
      try {
        const parsed = JSON.parse(raw);
        return String((parsed && parsed.mode) || '').trim().toLowerCase();
      } catch (_) {
        return '';
      }
    }
    return raw.toLowerCase();
  }

  function loadPersistedMode() {
    const raw = String(readStorage(MODE_STORAGE_KEY, '') || '').trim().toLowerCase();
    const coreRaw = readCorePersistedMode();
    if (raw === 'auto' || (!raw && coreRaw === 'auto')) {
      legacyAutoDetected = true;
      writeStorage(MODE_STORAGE_KEY, DEFAULT_MODE);
      return DEFAULT_MODE;
    }
    // 第二期起彻底禁止默认全自动更新：默认与启动加载锁定为 'notify'（仅提示手动更新）
    if (raw === 'off' || raw === 'lock') return 'off';
    return DEFAULT_MODE;
  }

  function detectSafeModeFallback() {
    try {
      if (readStorage(SAFE_MODE_STORAGE_KEY, '') === '1') return true;
      const search = String((P.location && P.location.search) || '');
      if (/(?:^|[?&])(?:noah_ota_safe|ota_safe|safe_mode)=(?:1|true|yes)(?:&|$)/i.test(search)) return true;
    } catch (_) {}
    return false;
  }

  const state = {
    cleaned: false,
    panelOpen: false,
    isMobileSheet: false,
    mode: loadPersistedMode(),
    legacyAutoNotice: legacyAutoDetected,
    capabilities: null,
    cardId: '',
    assetId: '',
    assets: [],
    totalAssetCount: 0,
    pendingUpdates: [],
    currentVersion: '内置版',
    latestVersion: '',
    channel: 'stable',
    slot: 'A',
    prevSlot: '',
    safeMode: detectSafeModeFallback(),
    crashCount: Number(readStorage(CRASH_COUNT_STORAGE_KEY, '0')) || 0,
    hasUpdate: false,
    updateCount: 0,
    readyToReload: false,
    toastDismissed: false,
    busy: false,
    step: 0,           // 0=空闲, 1..4=四步进度
    stepState: 'idle', // 'idle' | 'running' | 'done' | 'error'
    progressPct: 0,
    statusText: '尚未检查更新',
    changelog: '',
    changelogItems: [],
    errorInfo: null,   // { code, stage, message, detail, time }
    errorExpanded: false,
    lastCheckAt: 0,
    coreBound: false,
    dockRegistered: false,
    phoneHookRegistered: false,
    aiGenerating: false,
    aiGenUpdatedAt: 0,
    deferredReloadPrompt: false,
    backupsOpen: false,
    backupsLoading: false,
    backupsRestoringId: '',
    backups: [],
    backupConfirmId: '',
    backupFeedback: null, // { kind: 'ok' | 'err' | 'info', message, time }
    localImportOpen: false,
    localImportText: '',
    localImportFileName: '',
    localImportFileSize: 0,
    localImportPreview: null,
    localImportBusy: false,
    localImportFeedback: null, // { kind: 'ok' | 'err' | 'info', message, time }
    reloadCountdownActive: false,
    reloadCountdownMs: 0,
    reloadCountdownCancelled: false,
    reloadCountdownPausedByGuard: false,
    reloadCountdownReason: '',
    authBound: false,
    authState: null,
    authTokenOpen: false,
    authTokenServer: 'dc',
    authTokenInput: '',
    authClientIdInput: '',
    authOauthUrlInput: '',
    authConfigLoadedFor: '',
    authPendingUrl: null,
    authFeedback: null,
    authGuidanceVisible: false,
    lastEventSig: '',
    lastEventTs: 0
  };

  // 资源与句柄追踪，确保 cleanup 零泄漏
  const timers = new Set();
  const intervals = new Set();
  const coreUnsubs = [];
  const authUnsubs = [];
  const tavernUnsubs = [];
  const domListeners = [];
  const observers = [];
  let backdropEl = null;
  let sheetEl = null;
  let toastEl = null;
  let touchDrag = null;
  let phoneRenderTimer = 0;
  let localImportFileBytes = null;
  let reloadCountdownIntervalId = 0;
  let reloadCountdownTimeoutId = 0;
  let reloadCountdownEndAt = 0;
  let authPopupWindow = null;
  let authWaitingForLogin = false;
  let authSubmitInFlight = false;
  let authClipboardLastSeen = '';
  let authClipboardWatchTimer = 0;
  const authClipboardUnsubs = [];

  function addManagedTimeout(fn, ms) {
    if (state.cleaned) return 0;
    const id = P.setTimeout(() => {
      timers.delete(id);
      if (state.cleaned) return;
      try { fn(); } catch (_) {}
    }, ms);
    timers.add(id);
    return id;
  }

  function addManagedInterval(fn, ms) {
    if (state.cleaned) return 0;
    const id = P.setInterval(() => {
      if (state.cleaned) return;
      try { fn(); } catch (_) {}
    }, ms);
    intervals.add(id);
    return id;
  }

  function bindEvent(target, type, fn, opts) {
    if (!target || typeof target.addEventListener !== 'function') return;
    try {
      target.addEventListener(type, fn, opts);
      domListeners.push([target, type, fn, opts]);
    } catch (_) {}
  }

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatTime(ts) {
    if (!ts) return '';
    try {
      const d = new Date(ts);
      const pad = n => String(n).padStart(2, '0');
      return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
    } catch (_) {
      return '';
    }
  }

  function formatDateTime(ts) {
    if (!ts) return '未知时间';
    try {
      const d = new Date(Number(ts) || ts);
      if (Number.isNaN(d.getTime())) return '未知时间';
      const pad = n => String(n).padStart(2, '0');
      return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
    } catch (_) {
      return '未知时间';
    }
  }

  function formatBackupSize(size) {
    const n = Number(size);
    if (!Number.isFinite(n) || n <= 0) return '';
    if (n >= 1024 * 1024) return `${(n / (1024 * 1024)).toFixed(2)} MB`;
    if (n >= 1024) return `${(n / 1024).toFixed(1)} KB`;
    return `${Math.round(n)} B`;
  }

  function humanizeBackupReason(reason) {
    const raw = String(reason || '').trim();
    if (!raw) return '自动备份快照';
    const lower = raw.toLowerCase();
    if (/pre[_-]?update|before[_-]?update/.test(lower)) return '更新前自动备份';
    if (/pre[_-]?migrat|before[_-]?migrat/.test(lower)) return 'MVU 迁移前自动备份';
    if (/rollback/.test(lower)) return '回滚前自动备份';
    if (/manual/.test(lower)) return '手动创建的快照';
    if (/auto/.test(lower)) return '系统自动备份';
    return raw;
  }

  function humanizeOtaError(rawCode, rawMessage, rawDetail) {
    const codeStr = String(rawCode || '').trim();
    const msgStr = String(rawMessage || '').trim();
    const detailStr = String(rawDetail || '').trim();
    const joined = `${codeStr} ${msgStr} ${detailStr}`;
    const isCardArtifact = /card_artifact|\.png\b/i.test(joined);
    const has403 = /HTTP[_\s-]?403|\b403\b/i.test(joined);
    const has404 = /HTTP[_\s-]?404|\b404\b/i.test(joined);
    const hasAllFailed = /ALL_SOURCES_FAILED/i.test(joined);
    const hasApplyFailed = /APPLY_FAILED/i.test(joined);

    if (has403 && isCardArtifact) {
      return {
        matched: true,
        title: '整卡大文件被 CDN 拦截（HTTP 403）',
        message: '检测到旧清单包含整卡 PNG（card_artifact），因超出免费 CDN 单文件体积上限被拦截（403）。热更仅增量更新变更脚本与条目、会自动跳过整卡 PNG；请点击「检查更新」刷新清单，或切换更新源 / 使用下方「本地更新包导入」。'
      };
    }
    if (has403) {
      return {
        matched: true,
        title: 'CDN 单文件超限或网络拦截（HTTP 403）',
        message: 'CDN 单文件超限或当前网络节点拦截了该请求（HTTP 403），已保留当前版本不影响游玩。建议切换更新源、检查代理后重试，或使用下方「本地更新包导入」。'
      };
    }
    if (has404) {
      return {
        matched: true,
        title: '远端更新文件暂未同步（HTTP 404）',
        message: '当前镜像节点尚未同步该更新文件或路径已变更（HTTP 404），已保留当前版本。建议等待 1～3 分钟后点击「检查更新」重试，或切换更新源。'
      };
    }
    if (hasAllFailed) {
      return {
        matched: true,
        title: '全部更新镜像源连接失败',
        message: '多条更新源均未能拉取变更资产（可能为网络波动、CDN 限流或代理拦截），已保留当前版本不影响游玩。建议切换更新源或稍后重试，也可使用下方「本地更新包导入」。'
      };
    }
    if (hasApplyFailed) {
      return {
        matched: true,
        title: '增量更新应用失败',
        message: '下载或写入变更资产时遇到异常，已自动保留当前版本与存档。建议点击「检查更新」重试或切换更新源，可展开「错误详情」查看原始日志。'
      };
    }
    return {
      matched: false,
      title: '',
      message: msgStr || '更新过程发生异常'
    };
  }

  function getViewportWidth() {
    try {
      if (P.visualViewport && Number(P.visualViewport.width) > 0) return Number(P.visualViewport.width);
    } catch (_) {}
    return Number(P.innerWidth || (doc.documentElement && doc.documentElement.clientWidth) || 1024);
  }

  function computeIsMobileSheet() {
    const w = getViewportWidth();
    if (w <= 640) return true;
    try {
      if (w <= 768 && P.matchMedia && P.matchMedia('(pointer: coarse)').matches) return true;
    } catch (_) {}
    return false;
  }

  function detectDarkTheme() {
    try {
      const sh = doc.getElementById('nj-phone-shell');
      if (sh) {
        const t = sh.getAttribute('data-theme');
        if (t === 'dark') return true;
        if (t === 'light') return false;
      }
      if (P.matchMedia && P.matchMedia('(prefers-color-scheme: dark)').matches) return true;
    } catch (_) {}
    return true;
  }

  // =========================================================================
  // 2.5 战斗 / 剧场全屏静默探测与 AI 生成 / 流式输出保护
  // =========================================================================
  function isElementVisiblyShown(el, hiddenCls) {
    if (!el || !el.isConnected) return false;
    try {
      if (hiddenCls && el.classList && el.classList.contains(hiddenCls)) return false;
      if (el.classList && (el.classList.contains('displayNone') || el.classList.contains('nj-hidden'))) return false;
      if (el.style && el.style.display === 'none') return false;
      const cs = P.getComputedStyle ? P.getComputedStyle(el) : null;
      if (cs && (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) === 0)) return false;
      if (typeof el.getBoundingClientRect === 'function') {
        const rect = el.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return false;
      }
      return true;
    } catch (_) {
      return false;
    }
  }

  function isFullscreenImmersiveActive() {
    try {
      if (doc.fullscreenElement || doc.webkitFullscreenElement) return true;
    } catch (_) {}
    try {
      if (P.__NJ_THEATER_OPEN__ === true || P.__NJ_BATTLE_ACTIVE__ === true) return true;
      const ch = P.ChordHost;
      if (ch) {
        if (ch.theater && (ch.theater.isOpen === true || (typeof ch.theater.isActive === 'function' && ch.theater.isActive()))) return true;
        if (ch.battle && (ch.battle.isOpen === true || ch.battle.isFullscreen === true)) return true;
      }
    } catch (_) {}
    try {
      const theaterEl = doc.getElementById('nj-theater-overlay');
      if (isElementVisiblyShown(theaterEl)) return true;
      const battleEl = doc.getElementById('nj-battle-overlay');
      if (isElementVisiblyShown(battleEl)) return true;
      if (isElementVisiblyShown(doc.getElementById('njb-fx-composer-modal'))) return true;
      if (isElementVisiblyShown(doc.getElementById('njb-custom-enc-modal'), 'nj-hidden')) return true;
      const extra = doc.querySelector('[data-nj-battle-active="1"], [data-nj-theater-active="1"], .nj-battle-fullscreen.is-open, .nj-theater-fullscreen.is-open');
      if (isElementVisiblyShown(extra)) return true;
    } catch (_) {}
    return false;
  }

  function isAiGeneratingNow() {
    // 1) SillyTavern 上下文与流式处理器探测
    try {
      const st = P.SillyTavern || window.SillyTavern;
      const ctx = st && typeof st.getContext === 'function' ? st.getContext() : null;
      if (ctx) {
        const sp = ctx.streamingProcessor;
        if (sp && !sp.isFinished && !sp.isStopped) return true;
        if (ctx.is_send_press === true || ctx.isGenerating === true) return true;
      }
    } catch (_) {}
    try {
      if (P.is_send_press === true || P.is_generating === true || window.is_send_press === true) return true;
    } catch (_) {}
    // 2) DOM 实时探测（#mes_stop 可见或正在流式输出的消息节点）
    try {
      const stopBtn = doc.getElementById('mes_stop');
      if (stopBtn && isElementVisiblyShown(stopBtn, 'displayNone')) return true;
      const streamingNode = doc.querySelector('.mes.is_generating, [data-streaming="true"], .nj-theater-streaming');
      if (streamingNode) return true;
    } catch (_) {}
    // 3) 事件总线记录（5 分钟兜底过期，防极端异常卡死）
    if (state.aiGenerating) {
      if (state.aiGenUpdatedAt && (Date.now() - state.aiGenUpdatedAt) > 300000) {
        state.aiGenerating = false;
      } else {
        return true;
      }
    }
    return false;
  }

  function shouldSuppressPopup() {
    return isAiGeneratingNow() || isFullscreenImmersiveActive();
  }

  function bindTavernGenerationEvents() {
    const onStart = () => {
      state.aiGenerating = true;
      state.aiGenUpdatedAt = Date.now();
      if (state.reloadCountdownActive) {
        cancelReloadCountdown('guard');
        state.deferredReloadPrompt = true;
      }
      if (toastEl) toastEl.classList.remove('is-show');
      if (state.panelOpen) renderPanel();
    };
    const onEnd = () => {
      state.aiGenerating = false;
      state.aiGenUpdatedAt = 0;
      if (state.deferredReloadPrompt && !shouldSuppressPopup()) {
        state.deferredReloadPrompt = false;
      }
      refreshAllViews();
    };
    const bindPairs = [
      ['GENERATION_STARTED', onStart],
      ['GENERATION_AFTER_COMMANDS', onStart],
      ['STREAM_TOKEN_RECEIVED', onStart],
      ['GENERATION_ENDED', onEnd],
      ['GENERATION_STOPPED', onEnd],
      ['GENERATION_FAILED', onEnd]
    ];
    try {
      const st = P.SillyTavern || window.SillyTavern;
      const ctx = st && typeof st.getContext === 'function' ? st.getContext() : null;
      const evTypes = (ctx && ctx.eventTypes) || P.event_types || (typeof event_types !== 'undefined' ? event_types : null) || {};
      const onFn = (typeof eventOn === 'function')
        ? eventOn
        : (P && typeof P.eventOn === 'function' ? P.eventOn : null);
      const offFn = (typeof eventRemoveListener === 'function')
        ? eventRemoveListener
        : (P && typeof P.eventRemoveListener === 'function' ? P.eventRemoveListener : null);
      const es = (ctx && ctx.eventSource) || P.eventSource;

      bindPairs.forEach(([key, handler]) => {
        const evName = evTypes[key] || key.toLowerCase();
        if (onFn) {
          try {
            const ret = onFn(evName, handler);
            if (typeof ret === 'function') tavernUnsubs.push(ret);
            else if (offFn) tavernUnsubs.push(() => { try { offFn(evName, handler); } catch (_) {} });
          } catch (_) {}
        } else if (es && typeof es.on === 'function') {
          try {
            es.on(evName, handler);
            if (typeof es.removeListener === 'function') {
              tavernUnsubs.push(() => { try { es.removeListener(evName, handler); } catch (_) {} });
            } else if (typeof es.off === 'function') {
              tavernUnsubs.push(() => { try { es.off(evName, handler); } catch (_) {} });
            }
          } catch (_) {}
        }
      });
    } catch (_) {}
  }

  function parsePlainChangelog(raw) {
    if (!raw) return [];
    let list = [];
    if (Array.isArray(raw)) {
      list = raw.map(item => {
        if (typeof item === 'string') return item;
        if (item && typeof item === 'object') return item.text || item.summary || item.title || item.desc || item.note || '';
        return '';
      });
    } else if (typeof raw === 'string') {
      list = raw.split(/\r?\n|；|;/);
    } else if (typeof raw === 'object') {
      const candidate = raw.plainNotes || raw.plain_notes || raw.changelog || raw.highlights || raw.releaseNotes || raw.release_notes || raw.notes || raw.summary;
      if (candidate && candidate !== raw) return parsePlainChangelog(candidate);
      if (raw.manifest && raw.manifest !== raw) return parsePlainChangelog(raw.manifest);
      return [];
    }
    const cleaned = [];
    for (let i = 0; i < list.length && cleaned.length < 8; i++) {
      const line = String(list[i] || '')
        .replace(/^\s*(?:[-*•·]+|\d+[.)、])\s*/, '')
        .replace(/[#`*_~]+/g, '')
        .replace(/\s+/g, ' ')
        .trim();
      if (line && cleaned.indexOf(line) < 0) cleaned.push(line);
    }
    return cleaned.slice(0, 8);
  }

  function extractChangelogFromObject(obj) {
    if (!obj || typeof obj !== 'object') return [];
    const direct = obj.plainNotes || obj.plain_notes || obj.changelog || obj.highlights || obj.releaseNotes || obj.release_notes || obj.notes || obj.summary;
    let parsed = parsePlainChangelog(direct);
    if (parsed.length) return parsed;
    if (obj.manifest && typeof obj.manifest === 'object') {
      parsed = extractChangelogFromObject(obj.manifest);
      if (parsed.length) return parsed;
    }
    if (Array.isArray(obj.updates) && obj.updates.length) {
      const merged = [];
      for (let i = 0; i < obj.updates.length && merged.length < 8; i++) {
        const sub = extractChangelogFromObject(obj.updates[i]);
        for (let j = 0; j < sub.length && merged.length < 8; j++) {
          if (merged.indexOf(sub[j]) < 0) merged.push(sub[j]);
        }
      }
      if (merged.length) return merged;
    }
    return [];
  }

  // =========================================================================
  // 2.8 TH API 版本与接口门控探测（P.NoahOTAAdapter.detectCapabilities）
  // =========================================================================
  function getAdapter() {
    try {
      if (P.NoahOTAAdapter && typeof P.NoahOTAAdapter === 'object') return P.NoahOTAAdapter;
    } catch (_) {}
    try {
      if (window.top && window.top.NoahOTAAdapter && typeof window.top.NoahOTAAdapter === 'object') return window.top.NoahOTAAdapter;
    } catch (_) {}
    try {
      if (window.NoahOTAAdapter && typeof window.NoahOTAAdapter === 'object') return window.NoahOTAAdapter;
    } catch (_) {}
    try {
      const core = getCore();
      if (core && core.adapter && typeof core.adapter === 'object') return core.adapter;
    } catch (_) {}
    return null;
  }

  function humanizeApiKey(key) {
    const raw = String(key || '').trim();
    if (!raw) return '';
    if (CAPABILITY_LABELS[raw]) return CAPABILITY_LABELS[raw];
    const lower = raw.toLowerCase();
    if (CAPABILITY_LABELS[lower]) return CAPABILITY_LABELS[lower];
    return raw;
  }

  function pushUniqueLabel(arr, item) {
    const text = typeof item === 'string'
      ? humanizeApiKey(item)
      : (item && typeof item === 'object' ? humanizeApiKey(item.label || item.name || item.api || item.key || '') : '');
    if (text && arr.indexOf(text) < 0) arr.push(text);
  }

  function normalizeCapabilities(raw) {
    if (!raw || typeof raw !== 'object') {
      return {
        detected: false,
        thVersion: '',
        status: 'unmounted',
        availableList: [],
        degradedList: [],
        missingList: [],
        writeBlocked: false,
        reason: '未检测到 TH 适配器（P.NoahOTAAdapter），将以基础槽位模式运行'
      };
    }

    const thVersion = String(
      raw.thVersion || raw.tavernHelperVersion || raw.thApiVersion || raw.apiVersion || raw.version || ''
    ).trim();
    const stVersion = String(raw.stVersion || '').trim();

    const availableList = [];
    const degradedList = [];
    const missingList = [];

    const addList = (src, target) => {
      if (Array.isArray(src)) {
        src.forEach(item => pushUniqueLabel(target, item));
      } else if (src && typeof src === 'object') {
        Object.keys(src).forEach(k => {
          if (src[k]) pushUniqueLabel(target, k);
        });
      }
    };

    addList(raw.available || raw.availableApis || raw.supported || raw.readyApis, availableList);
    addList(raw.degradedApis || raw.limited || raw.limitedApis || raw.warnings, degradedList);
    addList(raw.missing || raw.missingApis || raw.unavailable || raw.unsupported, missingList);

    // 兼容 th_api_adapter.js 的 worldbookGate / regexGate（'full' | 'read_only' | 'manual_only'）
    const applyGateField = (gateVal, label) => {
      const g = String(gateVal || '').toLowerCase();
      if (!g) return;
      if (g === 'full' || g === 'ok') pushUniqueLabel(availableList, label);
      else if (g === 'read_only' || g === 'readonly' || g === 'degraded' || g === 'partial') pushUniqueLabel(degradedList, `${label}（仅只读预览）`);
      else if (g === 'manual_only' || g === 'missing' || g === 'unavailable') pushUniqueLabel(missingList, `${label}（仅手动导入）`);
    };
    applyGateField(raw.worldbookGate, '世界书三方合并');
    applyGateField(raw.regexGate, '正则三方合并');

    const mapSource = raw.capabilities || raw.apis || raw.features || raw.gates;
    if (mapSource && typeof mapSource === 'object' && !Array.isArray(mapSource)) {
      Object.keys(mapSource).forEach(k => {
        const v = mapSource[k];
        if (v === true || v === 'ok' || v === 'available' || v === 'ready' || v === 'full') {
          pushUniqueLabel(availableList, k);
        } else if (v === 'degraded' || v === 'partial' || v === 'readonly' || v === 'read_only' || v === 'limited') {
          pushUniqueLabel(degradedList, k);
        } else if (v === false || v === 'missing' || v === 'manual_only' || v === 'unavailable' || v === 'unsupported') {
          pushUniqueLabel(missingList, k);
        } else if (v && typeof v === 'object') {
          const st = String(v.status || v.level || v.state || '').toLowerCase();
          if (v.degraded === true || v.readOnly === true || v.writable === false || /degrad|partial|read.?only|limit/.test(st)) {
            pushUniqueLabel(degradedList, v.label || k);
          } else if (v.available === false || v.supported === false || v.missing === true || /missing|manual.?only|unavail|unsupport/.test(st)) {
            pushUniqueLabel(missingList, v.label || k);
          } else if (v.available === true || v.supported === true || v.ok === true || /ok|ready|full|avail/.test(st)) {
            pushUniqueLabel(availableList, v.label || k);
          }
        }
      });
    }

    const rawStatus = String(raw.status || raw.level || raw.tier || raw.gateState || '').toLowerCase();
    const rawDegradedStr = typeof raw.degraded === 'string' ? raw.degraded.trim().toLowerCase() : '';
    const explicitCanWrite = typeof raw.canWrite === 'boolean'
      ? raw.canWrite
      : (typeof raw.writable === 'boolean'
        ? raw.writable
        : (typeof raw.allowWrite === 'boolean'
          ? raw.allowWrite
          : (typeof raw.ok === 'boolean' ? raw.ok : null)));
    const explicitDegraded = raw.degraded === true
      || raw.isDegraded === true
      || raw.readOnly === true
      || (rawDegradedStr !== '' && rawDegradedStr !== 'none' && rawDegradedStr !== 'false' && rawDegradedStr !== 'ok');
    const gateDegraded = (raw.worldbookGate && raw.worldbookGate !== 'full')
      || (raw.regexGate && raw.regexGate !== 'full');
    const statusDegraded = /degrad|partial|read.?only|manual.?only|block|unsupport|missing|fail|denied/.test(rawStatus);

    const writeBlocked = Boolean(
      explicitCanWrite === false
      || explicitDegraded
      || gateDegraded
      || statusDegraded
      || ((degradedList.length > 0 || missingList.length > 0) && explicitCanWrite !== true)
    );

    const status = writeBlocked
      ? ((rawDegradedStr === 'manual_only' || (missingList.length > 0 && availableList.length === 0)) ? 'missing' : 'degraded')
      : 'ok';

    const customReason = String(raw.safeReason || raw.degradeReason || raw.reason || raw.message || '').trim();
    const reason = writeBlocked
      ? (customReason || '当前酒馆助手（TH）部分写入接口降级或缺失，为避免写入残缺破坏世界书、正则或存档，已禁用强制写入按钮；请升级 Tavern Helper 或待接口完整后再更新。')
      : (customReason || 'TH API 接口探测正常，支持世界书/正则三方无损合并与 MVU 安全增量更新。');

    return {
      detected: true,
      thVersion,
      stVersion,
      status,
      availableList,
      degradedList,
      missingList,
      writeBlocked,
      reason
    };
  }

  function probeAdapterCapabilities() {
    const adapter = getAdapter();
    if (!adapter || typeof adapter.detectCapabilities !== 'function') {
      state.capabilities = normalizeCapabilities(null);
      return state.capabilities;
    }
    try {
      const res = adapter.detectCapabilities();
      if (res && typeof res.then === 'function') {
        res.then(resolved => {
          if (state.cleaned) return;
          state.capabilities = normalizeCapabilities(resolved);
          if (state.panelOpen) renderPanel();
        }).catch(() => {
          if (state.cleaned) return;
          state.capabilities = {
            detected: true,
            thVersion: '',
            status: 'degraded',
            availableList: [],
            degradedList: ['TH 接口探测'],
            missingList: [],
            writeBlocked: true,
            reason: 'TH API 接口探测异常，为保护存档与自定义内容安全，已临时禁用强制写入按钮。'
          };
          if (state.panelOpen) renderPanel();
        });
        if (!state.capabilities) state.capabilities = normalizeCapabilities(null);
        return state.capabilities;
      }
      state.capabilities = normalizeCapabilities(res);
      return state.capabilities;
    } catch (_) {
      state.capabilities = {
        detected: true,
        thVersion: '',
        status: 'degraded',
        availableList: [],
        degradedList: ['TH 接口探测'],
        missingList: [],
        writeBlocked: true,
        reason: 'TH API 接口探测抛错，为保护存档与自定义内容安全，已临时禁用强制写入按钮。'
      };
      return state.capabilities;
    }
  }

  // =========================================================================
  // 2.9 Discord 登录验证（P.NoahCommunityAuth：一键弹窗登录与实时订阅）
  // =========================================================================
  const AUTH_SERVER_LABELS = {
    dc: 'Discord'
  };

  function getCommunityAuth() {
    try {
      if (P.NoahCommunityAuth && typeof P.NoahCommunityAuth === 'object') return P.NoahCommunityAuth;
    } catch (_) {}
    try {
      if (window.top && window.top.NoahCommunityAuth && typeof window.top.NoahCommunityAuth === 'object') return window.top.NoahCommunityAuth;
    } catch (_) {}
    try {
      if (window.NoahCommunityAuth && typeof window.NoahCommunityAuth === 'object') return window.NoahCommunityAuth;
    } catch (_) {}
    try {
      const core = getCore();
      if (core && core.auth && typeof core.auth === 'object') return core.auth;
    } catch (_) {}
    return null;
  }

  function normalizeServerAuthEntry(id, raw) {
    const label = AUTH_SERVER_LABELS[id] || id.toUpperCase();
    if (!raw || typeof raw !== 'object') {
      return {
        id,
        label,
        verified: false,
        expired: false,
        enabled: true,
        account: '',
        expiresAt: 0,
        authUrlConfigured: false
      };
    }
    const expiresAt = Number(raw.expiresAt || raw.exp || 0) || 0;
    const expired = Boolean(raw.expired === true || (expiresAt > 0 && Date.now() >= expiresAt));
    const verified = !expired && Boolean(
      raw.verified === true ||
      raw.authorized === true ||
      raw.loggedIn === true ||
      raw.valid === true ||
      raw.authenticated === true
    );
    const account = String(
      raw.username || raw.user || raw.account || raw.sub || raw.subject || raw.uid || raw.displayName || ''
    ).trim();
    return {
      id,
      label: String(raw.label || raw.name || label),
      verified,
      expired,
      enabled: raw.enabled !== false,
      account,
      expiresAt,
      authUrlConfigured: Boolean(raw.authUrl || raw.loginUrl)
    };
  }

  function readCommunityAuthState() {
    const auth = getCommunityAuth();
    if (!auth) {
      const fallback = {
        mounted: false,
        authorized: true,
        activeServers: [],
        servers: {
          dc: normalizeServerAuthEntry('dc', null),
          ln: normalizeServerAuthEntry('ln', null)
        }
      };
      state.authState = fallback;
      return fallback;
    }

    let rawStatus = null;
    try {
      if (typeof auth.getStatus === 'function') rawStatus = auth.getStatus();
    } catch (_) {}

    const rawServers = (rawStatus && rawStatus.servers) || {};
    let rawDc = rawServers.dc || null;
    let rawLn = rawServers.ln || null;
    if (Array.isArray(rawServers)) {
      rawServers.forEach(item => {
        if (!item || typeof item !== 'object') return;
        const sid = String(item.id || item.serverId || '').toLowerCase();
        if (sid === 'dc') rawDc = item;
        else if (sid === 'ln') rawLn = item;
      });
    }

    const dc = normalizeServerAuthEntry('dc', rawDc);
    const ln = normalizeServerAuthEntry('ln', rawLn);

    let authorized = Boolean(dc.verified || ln.verified);
    try {
      if (typeof auth.isAuthorized === 'function') authorized = Boolean(auth.isAuthorized());
      else if (typeof auth.isVerified === 'function') authorized = Boolean(auth.isVerified());
      else if (rawStatus && (rawStatus.authorized === true || rawStatus.verified === true)) authorized = true;
    } catch (_) {}

    const activeServers = [];
    if (dc.verified) activeServers.push('dc');
    if (ln.verified) activeServers.push('ln');

    const snapshot = {
      mounted: true,
      authorized,
      activeServers,
      servers: { dc, ln }
    };
    state.authState = snapshot;
    if (authorized) {
      state.authGuidanceVisible = false;
    }
    return snapshot;
  }

  function syncCommunityAuthState() {
    return readCommunityAuthState();
  }

  function bindCommunityAuth() {
    if (state.authBound || state.cleaned) return false;
    const auth = getCommunityAuth();
    if (!auth) return false;
    state.authBound = true;
    if (typeof auth.on === 'function') {
      const onAuthChanged = () => {
        if (state.cleaned) return;
        syncCommunityAuthState();
        refreshAllViews();
      };
      ['auth:changed', 'changed', 'status'].forEach(evName => {
        try {
          const unsub = auth.on(evName, onAuthChanged);
          if (typeof unsub === 'function') {
            authUnsubs.push(unsub);
          } else if (typeof auth.off === 'function') {
            authUnsubs.push(() => { try { auth.off(evName, onAuthChanged); } catch (_) {} });
          }
        } catch (_) {}
      });
    }
    syncCommunityAuthState();
    return true;
  }

  function closeAuthPopupSoon() {
    addManagedTimeout(() => {
      try {
        if (authPopupWindow && !authPopupWindow.closed) {
          authPopupWindow.close();
        }
      } catch (_) {}
      authPopupWindow = null;
    }, 200);
  }

  function extractCallbackInput(raw) {
    const s = String(raw || '').trim();
    if (!s) return '';
    const urlMatch = s.match(/https?:\/\/[^\s"'<>]+/i);
    if (urlMatch && urlMatch[0]) return urlMatch[0];
    return s;
  }

  function isOAuthCallbackPayload(raw) {
    const s = extractCallbackInput(raw);
    if (!s) return false;
    return (
      /^https?:\/\//i.test(s) ||
      s.charAt(0) === '?' ||
      s.charAt(0) === '#' ||
      /oauth\/callback/i.test(s) ||
      /(?:^|[?&#])(access_token|token_type|token|code|auth|noah_auth|sig)=/i.test(s)
    );
  }

  function extractClipboardAccessTokenCallback(text) {
    const s = String(text || '').trim();
    if (!s || !/access_token=/i.test(s)) return '';
    const urlMatch = s.match(/https?:\/\/[^\s"'<>]*access_token=[^\s"'<>]+/i);
    if (urlMatch && urlMatch[0]) return urlMatch[0];
    const hashMatch = s.match(/[#?][^\s"'<>]*access_token=[^\s"'<>]+/i);
    if (hashMatch && hashMatch[0]) return hashMatch[0];
    if (/(?:^|&)access_token=[^\s"'<>]+/i.test(s)) return '#' + s.replace(/^#+/, '');
    return '';
  }

  function stopAuthClipboardWatch() {
    authWaitingForLogin = false;
    if (authClipboardWatchTimer) {
      try { P.clearTimeout(authClipboardWatchTimer); } catch (_) {}
      timers.delete(authClipboardWatchTimer);
      authClipboardWatchTimer = 0;
    }
    while (authClipboardUnsubs.length) {
      const fn = authClipboardUnsubs.pop();
      try { if (typeof fn === 'function') fn(); } catch (_) {}
    }
  }

  async function tryAutoFillCallbackFromClipboard() {
    if (state.cleaned || !authWaitingForLogin || authSubmitInFlight) return;
    try {
      if (doc && doc.visibilityState === 'hidden') return;
    } catch (_) {}
    const snap = syncCommunityAuthState();
    if (snap.authorized) {
      stopAuthClipboardWatch();
      return;
    }
    let clipText = '';
    try {
      const nav = (P && P.navigator) || (typeof navigator !== 'undefined' ? navigator : null);
      if (!nav || !nav.clipboard || typeof nav.clipboard.readText !== 'function') return;
      clipText = await nav.clipboard.readText();
    } catch (_) {
      return;
    }
    if (state.cleaned || !authWaitingForLogin || authSubmitInFlight) return;
    const cbUrl = extractClipboardAccessTokenCallback(clipText);
    if (!cbUrl || cbUrl === authClipboardLastSeen) return;
    authClipboardLastSeen = cbUrl;
    state.authTokenInput = cbUrl;
    state.authTokenOpen = true;
    state.authFeedback = {
      kind: 'info',
      message: '已从剪贴板检测到 Discord 回调链接，正在自动验证登录…',
      time: formatTime(Date.now())
    };
    refreshAllViews();
    await triggerAuthSubmitToken(cbUrl);
  }

  function startAuthClipboardWatch() {
    if (state.cleaned) return;
    stopAuthClipboardWatch();
    authWaitingForLogin = true;
    const onResume = () => {
      tryAutoFillCallbackFromClipboard();
    };
    const onVisibility = () => {
      try {
        if ((doc && doc.visibilityState === 'visible') || (typeof document !== 'undefined' && document.visibilityState === 'visible')) {
          tryAutoFillCallbackFromClipboard();
        }
      } catch (_) {}
    };
    const bindTemp = (target, type, fn) => {
      if (!target || typeof target.addEventListener !== 'function') return;
      try {
        target.addEventListener(type, fn, false);
        authClipboardUnsubs.push(() => {
          try { target.removeEventListener(type, fn, false); } catch (_) {}
        });
      } catch (_) {}
    };
    bindTemp(P, 'focus', onResume);
    if (typeof window !== 'undefined' && window !== P) bindTemp(window, 'focus', onResume);
    bindTemp(doc, 'visibilitychange', onVisibility);
    if (typeof document !== 'undefined' && document !== doc) bindTemp(document, 'visibilitychange', onVisibility);
    authClipboardWatchTimer = addManagedTimeout(() => {
      authClipboardWatchTimer = 0;
      stopAuthClipboardWatch();
    }, 300000);
  }

  function loadAuthConfigDraft(serverId, force) {
    const sid = String(serverId || 'dc').toLowerCase() === 'ln' ? 'ln' : 'dc';
    if (!force && state.authConfigLoadedFor === sid) return;
    state.authConfigLoadedFor = sid;
    const auth = getCommunityAuth();
    let cfg = null;
    if (auth) {
      try {
        if (typeof auth.getServerConfig === 'function') {
          cfg = auth.getServerConfig(sid);
        } else if (typeof auth.getConfig === 'function') {
          const fullCfg = auth.getConfig();
          if (fullCfg && fullCfg.servers && fullCfg.servers[sid]) {
            cfg = fullCfg.servers[sid];
          }
        }
      } catch (_) {}
    }
    state.authClientIdInput = (cfg && typeof cfg.clientId === 'string') ? cfg.clientId : '';
    state.authOauthUrlInput = (cfg && typeof cfg.authUrl === 'string') ? cfg.authUrl : '';
  }

  async function handleAuthPopupMessage(event) {
    if (state.cleaned || !event || !event.data || typeof event.data !== 'object') return;
    const data = event.data;
    const action = String(data.action || data.type || '');
    if (action !== 'discordLoginSuccess' && action !== 'discordLoginComplete' && action !== 'discordLoginError' && action !== 'auth:changed') {
      return;
    }
    if (action === 'discordLoginError') {
      try {
        if (authPopupWindow && !authPopupWindow.closed) authPopupWindow.close();
      } catch (_) {}
      authPopupWindow = null;
      const errText = String(data.errorDescription || data.error || data.reason || '登录失败');
      state.authFeedback = {
        kind: 'err',
        message: `社区登录失败：${errText}`,
        time: formatTime(Date.now())
      };
      refreshAllViews();
      return;
    }
    if (action === 'auth:changed') {
      const snap = syncCommunityAuthState();
      if (snap.authorized) {
        stopAuthClipboardWatch();
        state.authGuidanceVisible = false;
        state.authPendingUrl = null;
      }
      refreshAllViews();
      return;
    }
    // discordLoginSuccess / discordLoginComplete
    closeAuthPopupSoon();
    const sid = String(data.serverId || data.server || state.authTokenServer || 'dc').toLowerCase() === 'ln' ? 'ln' : 'dc';
    const payloadStr = String(data.url || data.hash || data.token || '').trim();
    const auth = getCommunityAuth();
    let snap = syncCommunityAuthState();
    if (!snap.authorized && auth && payloadStr) {
      try {
        if (isOAuthCallbackPayload(payloadStr)) {
          if (typeof auth.handleCallback === 'function') {
            await auth.handleCallback(extractCallbackInput(payloadStr), { serverId: sid });
          }
        } else if (typeof auth.loginWithToken === 'function') {
          await auth.loginWithToken(sid, payloadStr);
        }
      } catch (_) {}
      if (state.cleaned) return;
      snap = syncCommunityAuthState();
    }
    if (snap.authorized) {
      stopAuthClipboardWatch();
      state.authGuidanceVisible = false;
      state.authPendingUrl = null;
      state.errorInfo = null;
      state.authFeedback = {
        kind: 'ok',
        message: 'Discord 登录成功！已自动解锁在线检查与更新。',
        time: formatTime(Date.now())
      };
    }
    refreshAllViews();
  }

  function showCommunityAuthGuidance(actionLabel) {
    syncCommunityAuthState();
    state.busy = false;
    state.stepState = 'idle';
    state.authGuidanceVisible = true;
    const label = actionLabel ? `「${actionLabel}」` : '在线更新';
    state.statusText = `${label}需要先完成 Discord 登录验证（本地更新包离线导入不受限制）`;
    state.authFeedback = {
      kind: 'warn',
      message: `在线${label}需先完成 Discord 登录；若处于离线状态，可直接展开下方「本地 .png / 粘贴 JSON 无损更新」导入更新包。`,
      time: formatTime(Date.now())
    };
    refreshAllViews();
  }

  function triggerAuthRetryPopup() {
    const pending = state.authPendingUrl;
    const url = pending && typeof pending.url === 'string' ? pending.url.trim() : '';
    if (!url || !/^https?:\/\//i.test(url)) {
      triggerAuthLogin('dc');
      return;
    }
    try {
      if (authPopupWindow && !authPopupWindow.closed) authPopupWindow.close();
    } catch (_) {}
    let win = null;
    try {
      const opener = (P && typeof P.open === 'function') ? P : window;
      win = opener.open(
        url,
        'discord_login',
        'width=600,height=800,scrollbars=yes,resizable=yes'
      );
    } catch (_) {}
    if (!win) {
      startAuthClipboardWatch();
      state.authPendingUrl = { serverId: 'dc', url, blocked: true };
      state.authFeedback = {
        kind: 'warn',
        message: '登录弹窗仍被浏览器拦截，请允许当前站点弹出窗口后再次点击下方「重新弹出 Discord 授权窗口」按钮。',
        time: formatTime(Date.now())
      };
      refreshAllViews();
      return;
    }
    authPopupWindow = win;
    startAuthClipboardWatch();
    state.authPendingUrl = null;
    state.authFeedback = {
      kind: 'info',
      message: '请在弹出窗口中完成 Discord 登录，验证通过后将自动刷新状态并解锁在线更新。',
      time: formatTime(Date.now())
    };
    syncCommunityAuthState();
    refreshAllViews();
  }

  function triggerAuthLogin() {
    const sid = 'dc';
    const label = 'Discord';
    const auth = getCommunityAuth();
    state.authTokenServer = sid;
    loadAuthConfigDraft(sid, false);
    if (!auth) {
      state.authPendingUrl = null;
      state.authTokenOpen = true;
      state.authFeedback = {
        kind: 'err',
        message: '未检测到登录验证模块（P.NoahCommunityAuth），请确认 community_auth.js 已加载。',
        time: formatTime(Date.now())
      };
      refreshAllViews();
      return;
    }

    const popupOpts = {
      serverId: sid,
      windowFeatures: 'width=600,height=800,scrollbars=yes,resizable=yes',
      width: 600,
      height: 800
    };
    if (state.authClientIdInput && state.authClientIdInput.trim()) {
      popupOpts.clientId = state.authClientIdInput.trim();
    }
    if (state.authOauthUrlInput && state.authOauthUrlInput.trim()) {
      popupOpts.authUrl = state.authOauthUrlInput.trim();
    }

    const applyPopupOutcome = res => {
      if (state.cleaned) return;
      const rawUrl = (res && typeof res === 'object') ? String(res.url || res.authUrl || '').trim() : '';
      const safeUrl = /^https?:\/\//i.test(rawUrl) ? rawUrl : '';
      const popupWin = (res && typeof res === 'object' && res.popup && typeof res.popup.close === 'function')
        ? res.popup
        : ((res && typeof res === 'object' && res.window && typeof res.window.close === 'function') ? res.window : null);
      if (popupWin) authPopupWindow = popupWin;

      const blocked = Boolean(
        res === false ||
        (res && typeof res === 'object' && (
          res.popupBlocked === true ||
          res.blocked === true ||
          res.reason === 'popup_blocked' ||
          res.code === 'popup_blocked'
        ))
      );
      if (blocked) {
        startAuthClipboardWatch();
        state.authPendingUrl = safeUrl ? { serverId: sid, url: safeUrl, blocked: true } : null;
        state.authFeedback = {
          kind: 'warn',
          message: `登录弹窗被浏览器拦截，请允许弹出窗口${safeUrl ? '，或点击下方「重新弹出 Discord 授权窗口」按钮重试。' : '后重试。'}`,
          time: formatTime(Date.now())
        };
        syncCommunityAuthState();
        refreshAllViews();
        return;
      }

      if (res && typeof res === 'object' && res.ok === false) {
        state.authPendingUrl = null;
        state.authTokenOpen = true;
        const reasonStr = String(res.message || res.reason || res.error || '');
        state.authFeedback = {
          kind: 'info',
          message: reasonStr
            ? `${label} 暂未就绪：${reasonStr}（可展开下方手动兜底区填写配置或粘贴回调链接）`
            : `${label} 尚未配置 OAuth 跳转地址，请展开下方手动兜底区填写配置或粘贴回调链接。`,
          time: formatTime(Date.now())
        };
        syncCommunityAuthState();
        refreshAllViews();
        return;
      }

      startAuthClipboardWatch();
      state.authPendingUrl = null;
      state.authFeedback = {
        kind: 'info',
        message: `请在弹出窗口中完成 ${label} 登录，验证通过后将自动刷新状态并解锁在线更新。`,
        time: formatTime(Date.now())
      };
      syncCommunityAuthState();
      refreshAllViews();
    };

    let invoked = false;
    try {
      if (typeof auth.openLoginPopup === 'function') {
        invoked = true;
        const openRes = auth.openLoginPopup(sid, popupOpts);
        if (openRes && typeof openRes.then === 'function') {
          openRes.then(applyPopupOutcome, err => {
            if (state.cleaned) return;
            state.authFeedback = {
              kind: 'err',
              message: `打开 ${label} 登录弹窗失败：${(err && err.message) ? err.message : String(err)}`,
              time: formatTime(Date.now())
            };
            refreshAllViews();
          });
          return;
        }
        applyPopupOutcome(openRes);
        return;
      }
      if (sid === 'dc' && typeof auth.startDiscordOAuth === 'function') {
        invoked = true;
        const dcRes = auth.startDiscordOAuth(popupOpts);
        if (dcRes && typeof dcRes.then === 'function') {
          dcRes.then(applyPopupOutcome, err => {
            if (state.cleaned) return;
            state.authFeedback = {
              kind: 'err',
              message: `启动 Discord OAuth 失败：${(err && err.message) ? err.message : String(err)}`,
              time: formatTime(Date.now())
            };
            refreshAllViews();
          });
          return;
        }
        applyPopupOutcome(dcRes);
        return;
      }
    } catch (err) {
      if (invoked) {
        state.authFeedback = {
          kind: 'err',
          message: `启动 ${label} 登录弹窗异常：${(err && err.message) ? err.message : String(err)}`,
          time: formatTime(Date.now())
        };
        refreshAllViews();
        return;
      }
    }

    let url = '';
    try {
      if (typeof auth.buildAuthUrl === 'function') {
        const built = auth.buildAuthUrl(sid);
        if (typeof built === 'string') url = built.trim();
        else if (built && typeof built === 'object' && built.url) url = String(built.url).trim();
      }
    } catch (_) {}

    if (url && /^https?:\/\//i.test(url)) {
      try {
        if (authPopupWindow && !authPopupWindow.closed) authPopupWindow.close();
      } catch (_) {}
      let win = null;
      try {
        const opener = (P && typeof P.open === 'function') ? P : window;
        win = opener.open(
          url,
          'discord_login',
          'width=600,height=800,scrollbars=yes,resizable=yes'
        );
      } catch (_) {}
      if (!win) {
        applyPopupOutcome({ ok: false, popupBlocked: true, url });
        return;
      }
      authPopupWindow = win;
      applyPopupOutcome({ ok: true, url, popup: win });
    } else {
      applyPopupOutcome({ ok: false, reason: '' });
    }
  }

  function triggerAuthSaveConfig() {
    const auth = getCommunityAuth();
    if (!auth || typeof auth.configure !== 'function') {
      state.authFeedback = {
        kind: 'warn',
        message: '当前社区验证模块不支持动态保存 OAuth 配置。',
        time: formatTime(Date.now())
      };
      refreshAllViews();
      return;
    }
    const sid = 'dc';
    const label = 'Discord';
    const clientId = String(state.authClientIdInput || '').trim();
    const authUrl = String(state.authOauthUrlInput || '').trim();
    if (authUrl && !/^https?:\/\//i.test(authUrl)) {
      state.authFeedback = {
        kind: 'err',
        message: 'OAuth URL 必须是以 https:// 或 http:// 开头的有效地址。',
        time: formatTime(Date.now())
      };
      refreshAllViews();
      return;
    }
    const patch = { clientId, authUrl };
    try {
      let res = auth.configure(sid, patch);
      if (res && res.ok === false) {
        res = auth.configure({ servers: { [sid]: patch } });
      }
      state.authFeedback = {
        kind: 'ok',
        message: `已保存 ${label} OAuth 配置，可直接点击上方一键登录按钮完成验证。`,
        time: formatTime(Date.now())
      };
      syncCommunityAuthState();
    } catch (err) {
      state.authFeedback = {
        kind: 'err',
        message: `保存 OAuth 配置失败：${(err && err.message) ? err.message : String(err)}`,
        time: formatTime(Date.now())
      };
    }
    refreshAllViews();
  }

  async function triggerAuthSubmitToken(overrideRaw) {
    if (authSubmitInFlight) return;
    const auth = getCommunityAuth();
    if (!auth) {
      state.authFeedback = {
        kind: 'err',
        message: '未检测到社区验证模块（P.NoahCommunityAuth），无法验证凭证。',
        time: formatTime(Date.now())
      };
      refreshAllViews();
      return;
    }
    const raw = String(typeof overrideRaw === 'string' ? overrideRaw : (state.authTokenInput || '')).trim();
    if (!raw) {
      state.authFeedback = {
        kind: 'warn',
        message: '请先粘贴签名凭证、回调链接或选择凭证文件。',
        time: formatTime(Date.now())
      };
      refreshAllViews();
      return;
    }

    const sid = 'dc';
    authSubmitInFlight = true;
    try {
      let res = null;
      const callbackInput = extractCallbackInput(raw);
      const looksLikeCallback = isOAuthCallbackPayload(raw);
      if (looksLikeCallback) {
        // 回调链接 / OAuth2 参数强制走 handleCallback，严禁误回退到 loginWithToken()
        if (typeof auth.handleCallback === 'function') {
          res = await auth.handleCallback(callbackInput, { serverId: sid });
        } else {
          res = { ok: false, error: '当前社区验证模块不支持 OAuth2 回调解析（handleCallback）' };
        }
      } else if (raw.charAt(0) === '{' && typeof auth.loginWithToken === 'function') {
        let obj = null;
        try { obj = JSON.parse(raw); } catch (_) {}
        if (obj && typeof obj === 'object') {
          const targetSid = String(obj.serverId || obj.server || sid).toLowerCase();
          const tokenVal = obj.token || obj.credential || raw;
          res = await auth.loginWithToken(targetSid, tokenVal, obj);
        } else {
          res = await auth.loginWithToken(sid, raw);
        }
      } else if (typeof auth.loginWithToken === 'function') {
        res = await auth.loginWithToken(sid, raw);
      } else {
        res = { ok: false, error: '当前社区验证模块不支持 loginWithToken' };
      }

      if (state.cleaned) return;
      const snap = syncCommunityAuthState();
      const ok = Boolean((res && res.ok !== false && !res.error) || snap.authorized);
      if (ok) {
        stopAuthClipboardWatch();
        authClipboardLastSeen = '';
        state.authTokenInput = '';
        state.authGuidanceVisible = false;
        state.authPendingUrl = null;
        state.errorInfo = null;
        state.authFeedback = {
          kind: 'ok',
          message: 'Discord 登录验证通过！已解锁在线检查与更新。',
          time: formatTime(Date.now())
        };
      } else {
        state.authFeedback = {
          kind: 'err',
          message: `凭证验证失败：${String((res && (res.message || res.reason || res.error)) || '凭证格式无效或已过期')}`,
          time: formatTime(Date.now())
        };
      }
    } catch (err) {
      if (state.cleaned) return;
      state.authFeedback = {
        kind: 'err',
        message: `凭证验证异常：${(err && err.message) ? err.message : String(err)}`,
        time: formatTime(Date.now())
      };
    } finally {
      authSubmitInFlight = false;
    }
    refreshAllViews();
  }

  function handleAuthFileSelected(file) {
    if (!file || typeof FileReader === 'undefined') return;
    try {
      const reader = new FileReader();
      reader.onload = () => {
        if (state.cleaned) return;
        state.authTokenInput = String(reader.result || '').trim();
        state.authTokenOpen = true;
        state.authFeedback = {
          kind: 'info',
          message: `已载入凭证文件「${file.name || 'credential'}」，请点击「验证并登录」完成校验。`,
          time: formatTime(Date.now())
        };
        refreshAllViews();
      };
      reader.onerror = () => {
        if (state.cleaned) return;
        state.authFeedback = {
          kind: 'err',
          message: '读取凭证文件失败，请重试或直接粘贴凭证文本。',
          time: formatTime(Date.now())
        };
        refreshAllViews();
      };
      reader.readAsText(file);
    } catch (_) {}
  }

  function triggerAuthLogout() {
    const auth = getCommunityAuth();
    if (!auth) return;
    try {
      if (typeof auth.clearAll === 'function') {
        auth.clearAll();
      } else if (typeof auth.logout === 'function') {
        auth.logout('dc');
      }
    } catch (_) {}
    state.authPendingUrl = null;
    syncCommunityAuthState();
    state.authFeedback = {
      kind: 'info',
      message: '已退出 Discord 登录。离线本地更新包导入仍可正常使用。',
      time: formatTime(Date.now())
    };
    refreshAllViews();
  }

  function jumpToLocalImportSection() {
    state.localImportOpen = true;
    renderPanel();
    addManagedTimeout(() => {
      try {
        if (!sheetEl) return;
        const sec = sheetEl.querySelector('[data-ota-section="local-import"]');
        if (sec && typeof sec.scrollIntoView === 'function') {
          sec.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      } catch (_) {}
    }, 30);
  }

  // =========================================================================
  // 3. 底座解耦交互层（P.NoahOTA 公开方法 + 事件总线 / CustomEvent 回退）
  // =========================================================================
  function getCore() {
    try {
      if (P.NoahOTA && typeof P.NoahOTA === 'object') return P.NoahOTA;
    } catch (_) {}
    try {
      if (window.NoahOTA && typeof window.NoahOTA === 'object') return window.NoahOTA;
    } catch (_) {}
    return null;
  }

  function normalizeUiMode(raw) {
    const m = String(raw || '').trim().toLowerCase();
    if (m === 'prompt') return 'notify';
    if (m === 'lock') return 'off';
    return VALID_MODES.indexOf(m) >= 0 ? m : '';
  }

  function normalizeSafeModeValue(val) {
    if (typeof val === 'boolean') return val;
    if (val && typeof val === 'object') {
      if (typeof val.active === 'boolean') return val.active;
      if (typeof val.safeMode === 'boolean') return val.safeMode;
      if (typeof val.enabled === 'boolean') return val.enabled;
    }
    return null;
  }

  function resolveCardContext() {
    const core = getCore();
    let cardId = state.cardId || '';
    let assetId = state.assetId || '';

    if (!cardId && core) {
      try {
        if (typeof core.getConfig === 'function') {
          const cfg = core.getConfig();
          if (cfg && cfg.cardId) cardId = String(cfg.cardId);
        }
      } catch (_) {}
      try {
        if (!cardId && typeof core.getBadgeState === 'function') {
          const b = core.getBadgeState();
          if (b && b.cardId) cardId = String(b.cardId);
        }
      } catch (_) {}
    }

    if ((!cardId || !assetId) && Array.isArray(state.assets) && state.assets.length) {
      const primary = state.assets.find(a => a && (a.rollbackSlot || a.prevSlot || a.activeSlot)) || state.assets[0];
      if (primary) {
        if (!cardId && primary.cardId) cardId = String(primary.cardId);
        if (!assetId && primary.assetId) assetId = String(primary.assetId);
      }
    }

    if ((!cardId || !assetId) && P.__NOAH_OTA_SHELLS__ && typeof P.__NOAH_OTA_SHELLS__ === 'object') {
      try {
        const keys = Object.keys(P.__NOAH_OTA_SHELLS__);
        for (let i = 0; i < keys.length; i++) {
          const rec = P.__NOAH_OTA_SHELLS__[keys[i]];
          if (rec && typeof rec === 'object') {
            if (!cardId && rec.cardId) cardId = String(rec.cardId);
            if (!assetId && rec.assetId) assetId = String(rec.assetId);
            if (cardId && assetId) break;
          }
        }
      } catch (_) {}
    }

    if (!cardId) {
      try {
        const bootCfg = P.NoahOTABoot && P.NoahOTABoot.DEFAULT_CFG;
        if (bootCfg && bootCfg.cardId && bootCfg.cardId !== 'default_card') cardId = String(bootCfg.cardId);
      } catch (_) {}
    }

    if (!assetId && Array.isArray(state.pendingUpdates) && state.pendingUpdates.length && state.pendingUpdates[0].assetId) {
      assetId = String(state.pendingUpdates[0].assetId);
    }

    return {
      cardId: cardId || 'noah-chord',
      assetId: assetId || 'main'
    };
  }

  function dispatchHostEvent(name, detail) {
    try {
      const Ctor = P.CustomEvent || CustomEvent;
      P.dispatchEvent(new Ctor(name, { detail: detail || {} }));
    } catch (_) {}
  }

  function syncModeToCore(mode, silentEvent) {
    // 第二期硬门控：向核心同步时绝不下发 'auto'，'auto' 在核心侧等价于 'notify'（仅检查提示，应用前仍需玩家手动确认）
    const coreSafeMode = mode === 'off' ? 'off' : 'notify';
    const core = getCore();
    if (core) {
      try {
        let ret = null;
        if (typeof core.setMode === 'function') ret = core.setMode(coreSafeMode);
        else if (typeof core.setUpdateMode === 'function') ret = core.setUpdateMode(coreSafeMode);
        else if (typeof core.configure === 'function') ret = core.configure({ mode: coreSafeMode });
        else if (typeof core.setConfig === 'function') ret = core.setConfig({ mode: coreSafeMode, updateMode: coreSafeMode });
        if (ret && typeof ret.then === 'function') ret.catch(() => {});
      } catch (_) {}
    }
    if (!silentEvent) {
      dispatchHostEvent('noah-ota:mode-changed', { mode, coreMode: coreSafeMode, fromUi: true });
    }
  }

  function applyCoreSnapshot(snap) {
    if (!snap || typeof snap !== 'object') return;

    if (snap.cardId) state.cardId = String(snap.cardId);
    if (snap.assetId) state.assetId = String(snap.assetId);

    // 1) 解包 badge
    const badge = (snap.badge && typeof snap.badge === 'object') ? snap.badge : null;
    if (badge) {
      if (badge.cardId && !state.cardId) state.cardId = String(badge.cardId);
      if (typeof badge.hasUpdate === 'boolean') state.hasUpdate = badge.hasUpdate;
      if (badge.count != null && Number.isFinite(Number(badge.count))) state.updateCount = Number(badge.count);
      if (badge.latestVersion) state.latestVersion = String(badge.latestVersion);
      const bSafe = normalizeSafeModeValue(badge.safeMode);
      if (bSafe !== null) state.safeMode = bSafe;
    }

    // 2) 解包 assets 数组（优先提取主资产的 activeVersion / activeSlot / prevSlot）
    if (Array.isArray(snap.assets)) {
      state.assets = snap.assets.slice();
      state.totalAssetCount = snap.assets.length;
      const primary = snap.assets.find(a => a && state.assetId && a.assetId === state.assetId)
        || snap.assets.find(a => a && (a.activeSlot || a.activeVersion || a.rollbackSlot || a.prevSlot))
        || snap.assets[0];
      if (primary && typeof primary === 'object') {
        if (primary.cardId && !state.cardId) state.cardId = String(primary.cardId);
        if (primary.assetId && !state.assetId) state.assetId = String(primary.assetId);
        if (primary.activeVersion || primary.version) {
          state.currentVersion = String(primary.activeVersion || primary.version);
        }
        if (primary.activeSlot || primary.slot) {
          state.slot = String(primary.activeSlot || primary.slot);
        }
        if (primary.prevSlot || primary.rollbackSlot || primary.prev) {
          state.prevSlot = String(primary.prevSlot || primary.rollbackSlot || primary.prev);
        }
        if (primary.channel) state.channel = String(primary.channel);
        if (primary.crashCount != null && Number.isFinite(Number(primary.crashCount))) {
          state.crashCount = Number(primary.crashCount);
        }
      }
    }

    // 3) 解包单资产 meta（如 getStatus(cardId, assetId) 返回）
    if (snap.meta && typeof snap.meta === 'object') {
      const m = snap.meta;
      if (m.cardId && !state.cardId) state.cardId = String(m.cardId);
      if (m.assetId && !state.assetId) state.assetId = String(m.assetId);
      if (m.activeVersion) state.currentVersion = String(m.activeVersion);
      if (m.activeSlot) state.slot = String(m.activeSlot);
      if (m.prevSlot || m.rollbackSlot) state.prevSlot = String(m.prevSlot || m.rollbackSlot);
      if (m.channel) state.channel = String(m.channel);
      if (m.crashCount != null && Number.isFinite(Number(m.crashCount))) state.crashCount = Number(m.crashCount);
      const mSafe = normalizeSafeModeValue(m.safeMode);
      if (mSafe !== null) state.safeMode = mSafe;
    }

    // 4) 顶层字段覆盖
    if (snap.activeVersion || snap.currentVersion || snap.version) {
      state.currentVersion = String(snap.activeVersion || snap.currentVersion || snap.version);
    }
    if (snap.latestVersion || snap.remoteVersion || snap.nextVersion) {
      state.latestVersion = String(snap.latestVersion || snap.remoteVersion || snap.nextVersion);
    }
    if (snap.channel) state.channel = String(snap.channel);
    if (snap.activeSlot || snap.slot || snap.active) {
      state.slot = String(snap.activeSlot || snap.slot || snap.active);
    }
    if (snap.prevSlot || snap.rollbackSlot || snap.prev) {
      state.prevSlot = String(snap.prevSlot || snap.rollbackSlot || snap.prev);
    }
    const topSafe = normalizeSafeModeValue(snap.safeMode !== undefined ? snap.safeMode : snap.isSafeMode);
    if (topSafe !== null) state.safeMode = topSafe;
    if (snap.crashCount != null && Number.isFinite(Number(snap.crashCount))) {
      state.crashCount = Number(snap.crashCount);
    }
    if (snap.manifest && Array.isArray(snap.manifest.assets) && !Array.isArray(snap.assets)) {
      state.totalAssetCount = snap.manifest.assets.length;
    } else if (snap.manifest && snap.manifest.assets && typeof snap.manifest.assets === 'object' && !Array.isArray(snap.assets)) {
      state.totalAssetCount = Object.keys(snap.manifest.assets).length;
    } else if (snap.totalAssets != null && Number.isFinite(Number(snap.totalAssets)) && Number(snap.totalAssets) > 0) {
      state.totalAssetCount = Number(snap.totalAssets);
    }
    if (typeof snap.hasUpdate === 'boolean') state.hasUpdate = snap.hasUpdate;
    if (snap.count != null && Number.isFinite(Number(snap.count))) state.updateCount = Number(snap.count);
    if (typeof snap.readyToReload === 'boolean') state.readyToReload = snap.readyToReload;
    if (Array.isArray(snap.updates)) {
      state.pendingUpdates = snap.updates.slice();
      state.updateCount = snap.updates.length;
    }
    const mappedMode = normalizeUiMode(snap.mode !== undefined ? snap.mode : snap.updateMode);
    if (mappedMode) {
      if (mappedMode === 'auto') {
        // 核心侧若残留旧 'auto'，强制收敛为 'notify' 并提示第二期手动确认策略
        state.legacyAutoNotice = true;
        state.mode = DEFAULT_MODE;
        writeStorage(MODE_STORAGE_KEY, DEFAULT_MODE);
        syncModeToCore(DEFAULT_MODE, true);
      } else if (mappedMode === 'off' || state.mode !== 'auto') {
        state.mode = mappedMode;
        writeStorage(MODE_STORAGE_KEY, state.mode);
      }
    }

    // 5) 解析大白话更新说明（优先 plainNotes/changelog/highlights/releaseNotes）
    const parsedNotes = extractChangelogFromObject(snap);
    if (parsedNotes.length) {
      state.changelogItems = parsedNotes;
      state.changelog = parsedNotes.join('\n');
    }
  }

  async function pullCoreState() {
    const core = getCore();
    if (!core) {
      state.safeMode = detectSafeModeFallback();
      return;
    }
    const { cardId, assetId } = resolveCardContext();
    try {
      // 1) 优先通过同步安全模式 API 立即更新（绝不对 Promise 用 Boolean()）
      if (typeof core.isSafeModeSync === 'function') {
        const syncSm = normalizeSafeModeValue(core.isSafeModeSync(cardId, assetId));
        if (syncSm !== null) state.safeMode = syncSm;
      }

      // 2) 拉取 getStatus() / getState() 并解包 activeVersion/activeSlot/prevSlot/badge/assets/safeMode
      let snap = null;
      if (typeof core.getStatus === 'function') snap = core.getStatus(cardId || undefined);
      else if (typeof core.getState === 'function') snap = core.getState();
      else if (typeof core.getInfo === 'function') snap = core.getInfo();
      else if (typeof core.snapshot === 'function') snap = core.snapshot();

      if (snap && typeof snap.then === 'function') {
        try {
          const res = await snap;
          if (state.cleaned) return;
          applyCoreSnapshot(res);
        } catch (_) {}
      } else if (snap) {
        applyCoreSnapshot(snap);
      }

      // 3) 若存在异步 isSafeMode()，正确 await 并解析 .active / boolean
      if (typeof core.isSafeMode === 'function') {
        try {
          const smRaw = core.isSafeMode(cardId, assetId);
          const smRes = (smRaw && typeof smRaw.then === 'function') ? await smRaw : smRaw;
          if (state.cleaned) return;
          const smBool = normalizeSafeModeValue(smRes);
          if (smBool !== null) state.safeMode = smBool;
        } catch (_) {}
      }

      refreshAllViews();
    } catch (_) {}
  }

  function isDupEvent(tag, payload) {
    const now = Date.now();
    let sig = tag;
    try {
      sig = tag + ':' + JSON.stringify(payload || {});
    } catch (_) {}
    if (sig === state.lastEventSig && (now - state.lastEventTs) < 60) return true;
    state.lastEventSig = sig;
    state.lastEventTs = now;
    return false;
  }

  function normalizeStepFromPayload(kind, p) {
    const rawStage = String((p && (p.stage || p.stepName || p.phase || p.status)) || kind || '').toLowerCase();
    const rawStepNum = p && Number(p.step);
    if (Number.isFinite(rawStepNum) && rawStepNum >= 1 && rawStepNum <= 4) return rawStepNum;
    if (/check|manifest/.test(rawStage)) return 1;
    if (/download|fetch|pull/.test(rawStage)) return 2;
    if (/verify|hash|sha|sign/.test(rawStage)) return 3;
    if (/switch|apply|write|slot|ready|done|complete|reload/.test(rawStage)) return 4;
    return state.step || 1;
  }

  function getIncrementalCounts(source) {
    const src = (source && typeof source === 'object') ? source : null;
    let total = 0;
    if (src) {
      if (Array.isArray(src.assets)) total = src.assets.length;
      else if (src.manifest && Array.isArray(src.manifest.assets)) total = src.manifest.assets.length;
      else if (src.manifest && src.manifest.assets && typeof src.manifest.assets === 'object') total = Object.keys(src.manifest.assets).length;
      else if (src.totalAssets != null && Number.isFinite(Number(src.totalAssets)) && Number(src.totalAssets) > 0) total = Number(src.totalAssets);
    }
    if (!total) {
      if (Array.isArray(state.assets) && state.assets.length) total = state.assets.length;
      else if (state.totalAssetCount > 0) total = state.totalAssetCount;
    }

    let toDownload = null;
    if (src) {
      if (Array.isArray(src.updates)) toDownload = src.updates.length;
      else if (src.count != null && Number.isFinite(Number(src.count))) toDownload = Math.max(0, Number(src.count));
    }
    if (toDownload === null) {
      if (Array.isArray(state.pendingUpdates) && (state.pendingUpdates.length > 0 || !state.hasUpdate)) {
        toDownload = state.pendingUpdates.length;
      } else if (state.updateCount > 0) {
        toDownload = state.updateCount;
      } else {
        toDownload = 0;
      }
    }
    if (total < toDownload) total = toDownload;
    const skipped = Math.max(0, total - toDownload);
    return { total, skipped, toDownload };
  }

  function formatIncrementalCountText(source) {
    const { total, skipped, toDownload } = getIncrementalCounts(source);
    if (total > 0 && toDownload > 0) {
      return `共 ${total} 项，已自动跳过 ${skipped} 项未改动文件，仅需下载 ${toDownload} 项更新`;
    }
    if (total > 0 && toDownload === 0) {
      return `共 ${total} 项，已自动跳过 ${total} 项未改动文件，无需下载`;
    }
    if (toDownload > 0) {
      return `仅需下载 ${toDownload} 项更新（已自动跳过整卡 PNG 与未改动文件）`;
    }
    return INCREMENTAL_UPDATE_HINT_TEXT;
  }

  function handleOtaEvent(rawName, payload) {
    if (state.cleaned) return;
    const p = (payload && typeof payload === 'object') ? payload : {};
    const effectiveRaw = (rawName === 'noah-ota:event' || rawName === 'event')
      ? (p.event || p.type || 'status')
      : rawName;
    const name = String(effectiveRaw || '').toLowerCase().replace(/^(?:noah-ota:|ota:)/, '');

    if (name === 'open-panel' || name === 'open_panel') {
      openPanel({ userInitiated: Boolean(p.userInitiated || p.manual) });
      return;
    }
    if (name === 'open-modal' || name === 'open_modal' || name === 'open-update-modal' || name === 'open_update_modal') {
      openUpdateModal(p);
      return;
    }
    if (name === 'close-panel' || name === 'close_panel') { closePanel(); return; }
    if (name === 'toggle-panel' || name === 'toggle_panel') { togglePanel(); return; }

    if (isDupEvent(name, p)) return;

    applyCoreSnapshot(p);

    if (name === 'ready' && !p.version && !p.to && !p.toSlot && !p.slot && !p.readyToReload && p.phase !== 'ready') {
      bindCoreBus();
      pullCoreState().then(() => {
        if (!state.cleaned) syncModeToCore(state.mode, true);
      });
      refreshAllViews();
      return;
    }

    if (name === 'mode-changed' || name === 'mode_changed') {
      const m = normalizeUiMode(p.mode || p.updateMode);
      if (m) {
        if (m === 'auto' && !p.fromUi) {
          state.legacyAutoNotice = true;
          state.mode = DEFAULT_MODE;
          writeStorage(MODE_STORAGE_KEY, DEFAULT_MODE);
          syncModeToCore(DEFAULT_MODE, true);
        } else {
          state.mode = m;
          writeStorage(MODE_STORAGE_KEY, m === 'off' ? 'off' : DEFAULT_MODE);
        }
      }
      refreshAllViews();
      return;
    }

    // 1) ota:check（区分 start / done / offline）
    if (name === 'checking' || name === 'check' || name === 'check_start') {
      const stage = String(p.stage || '').toLowerCase();
      if (stage === 'done') {
        if (Array.isArray(p.assets)) {
          state.assets = p.assets.slice();
          state.totalAssetCount = p.assets.length;
        }
        if (Array.isArray(p.updates)) {
          state.pendingUpdates = p.updates.slice();
          state.updateCount = p.updates.length;
        }
        state.busy = false;
        state.step = 1;
        state.stepState = 'done';
        state.errorInfo = null;
        if (p.hasUpdate) {
          state.hasUpdate = true;
          if (p.latestVersion || p.version) state.latestVersion = String(p.latestVersion || p.version);
          state.progressPct = 25;
          state.statusText = `发现新版本 ${state.latestVersion || ''}（${formatIncrementalCountText(p)}），可随时下载更新`.trim();
        } else {
          state.hasUpdate = false;
          state.progressPct = 100;
          const c = getIncrementalCounts(p);
          state.statusText = String(p.message || (c.total > 0 ? `当前已是最新版本（共 ${c.total} 项，已自动跳过 ${c.total} 项未改动文件，无需下载）` : '当前已是最新版本'));
        }
        refreshAllViews();
        return;
      }
      if (stage === 'offline') {
        state.busy = false;
        state.step = 1;
        state.stepState = 'error';
        const offlineCode = String(p.error || p.code || 'OFFLINE');
        const offlineDetail = String(p.detail || p.error || '');
        const friendlyOffline = humanizeOtaError(offlineCode, '当前处于离线状态或更新源暂不可达，不影响正常游玩', offlineDetail);
        state.statusText = friendlyOffline.matched ? friendlyOffline.message : '当前处于离线状态或更新源暂不可达，不影响正常游玩';
        state.errorInfo = {
          code: offlineCode,
          stage: '检查清单',
          friendlyTitle: friendlyOffline.title,
          message: state.statusText,
          rawMessage: String(p.message || p.error || ''),
          detail: offlineDetail,
          time: formatTime(Date.now())
        };
        refreshAllViews();
        return;
      }
      state.busy = true;
      state.step = 1;
      state.stepState = 'running';
      state.progressPct = Number.isFinite(Number(p.percent)) ? Number(p.percent) : 15;
      state.statusText = String(p.message || '正在检查远程更新清单（仅增量更新变更资产，自动跳过整卡 PNG 与未改动文件）…');
      state.errorInfo = null;
      state.lastCheckAt = Date.now();
      refreshAllViews();
      return;
    }

    if (name === 'available' || name === 'update-available' || name === 'update_available') {
      if (Array.isArray(p.assets)) {
        state.assets = p.assets.slice();
        state.totalAssetCount = p.assets.length;
      }
      if (Array.isArray(p.updates)) {
        state.pendingUpdates = p.updates.slice();
        state.updateCount = p.updates.length;
      }
      state.busy = false;
      state.hasUpdate = true;
      if (p.version || p.latestVersion || p.remoteVersion) {
        state.latestVersion = String(p.version || p.latestVersion || p.remoteVersion);
      }
      state.step = 1;
      state.stepState = 'done';
      state.progressPct = 25;
      state.statusText = `发现新版本 ${state.latestVersion || ''}（${formatIncrementalCountText(p)}），等待下载应用`.trim();
      state.errorInfo = null;
      refreshAllViews();
      return;
    }

    if (name === 'up-to-date' || name === 'up_to_date' || name === 'no-update' || name === 'no_update') {
      state.busy = false;
      state.hasUpdate = false;
      state.step = 1;
      state.stepState = 'done';
      state.progressPct = 100;
      state.statusText = String(p.message || '当前已是最新版本');
      state.errorInfo = null;
      refreshAllViews();
      return;
    }

    // 2) ota:download（区分 start / done / failed）
    if (name === 'downloading' || name === 'download') {
      const stage = String(p.stage || '').toLowerCase();
      if (stage === 'failed') {
        state.busy = false;
        state.step = 2;
        state.stepState = 'error';
        const dlCode = String(p.code || p.error || 'DOWNLOAD_FAILED');
        const dlRawMsg = String(p.message || p.error || '下载更新资产失败，已保留当前版本');
        const dlDetail = [
          p.detail ? String(p.detail) : '',
          p.assetId ? `asset=${p.assetId}` : '',
          p.httpStatus ? `HTTP_${p.httpStatus}` : ''
        ].filter(Boolean).join(' | ');
        const friendlyDl = humanizeOtaError(dlCode, dlRawMsg, dlDetail);
        state.statusText = friendlyDl.message;
        state.errorInfo = {
          code: dlCode,
          stage: '下载资产',
          friendlyTitle: friendlyDl.title,
          message: friendlyDl.message,
          rawMessage: dlRawMsg,
          detail: dlDetail,
          time: formatTime(Date.now())
        };
        refreshAllViews();
        return;
      }
      if (stage === 'done') {
        state.busy = true;
        state.step = 2;
        state.stepState = 'done';
        state.progressPct = 70;
        state.statusText = String(p.message || (p.assetId ? `资产 ${p.assetId} 下载完成，正在校验…` : '更新资产下载完成，准备校验…'));
        state.errorInfo = null;
        refreshAllViews();
        return;
      }
      state.busy = true;
      state.step = 2;
      state.stepState = 'running';
      const pct = Number(p.percent != null ? p.percent : p.progress);
      state.progressPct = Number.isFinite(pct) ? Math.max(25, Math.min(70, Math.round(25 + pct * 0.45))) : 45;
      state.statusText = String(p.message || (p.assetId ? `正在下载资产：${p.assetId}` : '正在四路竞速下载更新资产…'));
      state.errorInfo = null;
      refreshAllViews();
      return;
    }

    // 3) ota:verify（区分 ok=true / ok=false / running）
    if (name === 'verifying' || name === 'verify') {
      if (p.ok === false) {
        state.busy = false;
        state.step = 3;
        state.stepState = 'error';
        const code = String(p.reason || p.code || 'SHA256_VERIFY_FAILED');
        const msg = String(p.message || 'SHA-256 完整性校验未通过，已保留原槽位');
        state.statusText = msg;
        state.errorInfo = {
          code,
          stage: 'SHA-256 校验',
          message: msg,
          detail: [p.assetId ? `asset=${p.assetId}` : '', p.expected ? `expected=${p.expected}` : '', p.actual ? `actual=${p.actual}` : ''].filter(Boolean).join('\n'),
          time: formatTime(Date.now())
        };
        refreshAllViews();
        return;
      }
      if (p.ok === true) {
        state.busy = true;
        state.step = 3;
        state.stepState = 'done';
        state.progressPct = 88;
        state.statusText = String(p.message || 'SHA-256 校验通过，正在写入新槽位…');
        state.errorInfo = null;
        refreshAllViews();
        return;
      }
      state.busy = true;
      state.step = 3;
      state.stepState = 'running';
      state.progressPct = 78;
      state.statusText = String(p.message || '正在执行 SHA-256 完整性与签名校验…');
      state.errorInfo = null;
      refreshAllViews();
      return;
    }

    if (name === 'progress') {
      state.busy = p.done ? false : true;
      state.step = normalizeStepFromPayload(name, p);
      state.stepState = p.error ? 'error' : (p.done ? 'done' : 'running');
      if (Number.isFinite(Number(p.percent))) {
        state.progressPct = Math.max(0, Math.min(100, Math.round(Number(p.percent))));
      } else {
        state.progressPct = Math.min(100, state.step * 25);
      }
      if (p.message) state.statusText = String(p.message);
      if (state.step === 4 && (p.done || p.readyToReload)) {
        const wasReady = state.readyToReload;
        state.busy = false;
        state.readyToReload = true;
        state.toastDismissed = false;
        state.hasUpdate = true;
        if (shouldSuppressPopup()) {
          state.deferredReloadPrompt = true;
        } else if (!wasReady && !state.reloadCountdownActive && !state.reloadCountdownCancelled) {
          startReloadCountdown({ source: 'online-update' });
          return;
        }
      }
      refreshAllViews();
      return;
    }

    // 4) ota:switch（补全 switch 标准事件名）
    if (name === 'switch' || name === 'switched' || name === 'applied' || name === 'ready-to-reload' || name === 'ready_to_reload' || name === 'ready' || name === 'installed') {
      state.busy = false;
      state.step = 4;
      state.stepState = 'done';
      state.progressPct = 100;
      if (p.toSlot || p.to || p.slot || p.activeSlot) state.slot = String(p.toSlot || p.to || p.slot || p.activeSlot);
      if (p.fromSlot || p.from || p.prevSlot) state.prevSlot = String(p.fromSlot || p.from || p.prevSlot);
      if (p.version || p.activeVersion) state.latestVersion = String(p.version || p.activeVersion);
      state.hasUpdate = true;
      state.readyToReload = true;
      state.toastDismissed = false;
      state.errorInfo = null;
      state.statusText = `新版本 ${state.latestVersion || ''} 已写入槽位 ${state.slot}，点击刷新应用`.replace(/\s+/g, ' ').trim();
      startReloadCountdown({ source: 'online-update' });
      return;
    }

    // 5) ota:rollback
    if (name === 'rollback') {
      state.busy = false;
      if (p.ok === false) {
        state.stepState = 'error';
        const msg = String(p.message || (p.reason === 'NO_ROLLBACK_SLOT' ? '当前没有可回滚的上一槽位' : '槽位回滚失败'));
        state.statusText = msg;
        state.errorInfo = {
          code: String(p.reason || 'ROLLBACK_FAILED'),
          stage: '槽位回滚',
          message: msg,
          detail: String(p.detail || (p.assetId ? `asset=${p.assetId}` : '')),
          time: formatTime(Date.now())
        };
        refreshAllViews();
        return;
      }
      if (p.toSlot || p.to || p.slot) state.slot = String(p.toSlot || p.to || p.slot);
      if (p.fromSlot || p.from) state.prevSlot = String(p.fromSlot || p.from);
      if (p.version) state.currentVersion = String(p.version);
      state.readyToReload = true;
      state.toastDismissed = false;
      state.stepState = 'done';
      state.errorInfo = null;
      if (shouldSuppressPopup()) state.deferredReloadPrompt = true;
      state.statusText = `已回滚至槽位 ${state.slot}${p.reason ? `（${p.reason}）` : ''}，刷新后生效`;
      refreshAllViews();
      return;
    }

    // 6) ota:safe_mode（补全 safe_mode 标准事件名）
    if (name === 'safe_mode' || name === 'safe_mode_entered' || name === 'safe-mode-entered' || name === 'safe-mode') {
      const nextSafe = normalizeSafeModeValue(p.active !== undefined ? p.active : (p.enabled !== undefined ? p.enabled : (p.safeMode !== undefined ? p.safeMode : true)));
      state.safeMode = nextSafe !== null ? nextSafe : true;
      if (p.crashCount != null && Number.isFinite(Number(p.crashCount))) {
        state.crashCount = Number(p.crashCount);
      } else if (!state.safeMode) {
        state.crashCount = 0;
      }
      state.statusText = state.safeMode
        ? '已触发安全模式：当前跳过热更并直跑内置版本'
        : '已退出安全模式，可重新检查或应用在线更新';
      refreshAllViews();
      return;
    }

    if (name === 'safe_mode_exited' || name === 'safe-mode-exited') {
      state.safeMode = false;
      state.crashCount = 0;
      state.statusText = '已退出安全模式，可重新检查或应用在线更新';
      refreshAllViews();
      return;
    }

    if (name === 'safe_mode_skip' || name === 'safe-mode-skip') {
      state.safeMode = true;
      state.statusText = '安全模式生效中：已跳过热更缓存直跑内置代码';
      refreshAllViews();
      return;
    }

    // 7) ota:badge（补全 badge 标准事件名）
    if (name === 'badge') {
      if (typeof p.hasUpdate === 'boolean') state.hasUpdate = p.hasUpdate;
      if (p.count != null && Number.isFinite(Number(p.count))) state.updateCount = Number(p.count);
      const bSafe = normalizeSafeModeValue(p.safeMode);
      if (bSafe !== null) state.safeMode = bSafe;
      if (p.latestVersion) state.latestVersion = String(p.latestVersion);
      if (p.cardId) state.cardId = String(p.cardId);
      if (p.status === 'updated') {
        state.readyToReload = true;
        state.hasUpdate = true;
      }
      refreshAllViews();
      return;
    }

    if (p.authRequired === true || p.reason === 'COMMUNITY_AUTH_REQUIRED' || p.code === 'COMMUNITY_AUTH_REQUIRED' || p.stage === 'auth_required') {
      showCommunityAuthGuidance('');
      return;
    }

    if (name === 'verify_failed' || name === 'verify-failed' || name === 'error') {
      state.busy = false;
      state.step = name.indexOf('verify') >= 0 ? 3 : normalizeStepFromPayload(name, p);
      state.stepState = 'error';
      const code = String(p.code || p.reason || (name.indexOf('verify') >= 0 ? 'SHA256_VERIFY_FAILED' : 'OTA_ERROR'));
      const rawMsg = String(p.message || p.error || (name.indexOf('verify') >= 0 ? 'SHA-256 或签名校验未通过，已保留原槽位' : '更新过程发生异常'));
      const detailText = [
        p.detail ? String(p.detail) : '',
        p.stack ? String(p.stack) : '',
        p.assetId ? `asset=${p.assetId}` : '',
        p.httpStatus ? `HTTP_${p.httpStatus}` : ''
      ].filter(Boolean).join('\n');
      const friendlyErr = humanizeOtaError(code, rawMsg, detailText);
      state.statusText = friendlyErr.message;
      state.errorInfo = {
        code,
        stage: (STEPS[state.step - 1] && STEPS[state.step - 1].label) || '更新流程',
        friendlyTitle: friendlyErr.title,
        message: friendlyErr.message,
        rawMessage: rawMsg,
        detail: detailText,
        time: formatTime(Date.now())
      };
      refreshAllViews();
      return;
    }

    // 8) ota:status 与兜底同步
    if (name === 'status') {
      if (p.stage === 'switch' && p.ok) {
        state.busy = false;
        state.step = 4;
        state.stepState = 'done';
        state.progressPct = 100;
        state.readyToReload = true;
        state.toastDismissed = false;
        if (p.message) state.statusText = String(p.message);
        startReloadCountdown({ source: 'online-update' });
        return;
      } else if (p.stage === 'safe_mode') {
        const sVal = normalizeSafeModeValue(p.safeMode);
        if (sVal !== null) state.safeMode = sVal;
      }
    }
    if (p.message) state.statusText = String(p.message);
    refreshAllViews();
  }

  function bindCoreBus() {
    if (state.coreBound || state.cleaned) return false;
    const core = getCore();
    if (!core || typeof core.on !== 'function') return false;
    state.coreBound = true;

    const events = [
      // 标准核心事件（updater_core.js EVENTS）
      'ota:check', 'ota:download', 'ota:verify', 'ota:switch',
      'ota:rollback', 'ota:safe_mode', 'ota:badge', 'ota:status', 'ota:error',
      // 兼容扩展事件名
      'ota:checking', 'ota:available', 'ota:update_available', 'ota:up_to_date',
      'ota:progress', 'ota:downloading', 'ota:verifying', 'ota:verify_failed',
      'ota:switched', 'ota:applied', 'ota:ready',
      'ota:safe_mode_entered', 'ota:safe_mode_exited', 'ota:safe_mode_skip',
      'ota:mode_changed',
      'check', 'download', 'verify', 'switch', 'rollback', 'safe_mode', 'badge',
      'status', 'checking', 'available', 'up_to_date', 'progress', 'downloading',
      'verifying', 'verify_failed', 'switched', 'applied', 'ready',
      'safe_mode_entered', 'safe_mode_exited', 'safe_mode_skip', 'error', 'mode_changed'
    ];
    events.forEach(ev => {
      try {
        const fn = payload => handleOtaEvent(ev, payload);
        const unsub = core.on(ev, fn);
        if (typeof unsub === 'function') {
          coreUnsubs.push(unsub);
        } else if (typeof core.off === 'function') {
          coreUnsubs.push(() => { try { core.off(ev, fn); } catch (_) {} });
        }
      } catch (_) {}
    });

    // 挂载轻量 UI 句柄在底座命名空间内（不污染额外全局名）
    try {
      if (!core.ui || core.ui.__njOtaUiManaged) {
        core.ui = uiHandle;
      }
    } catch (_) {}

    pullCoreState().then(() => {
      if (!state.cleaned) syncModeToCore(state.mode, true);
    });
    return true;
  }

  function bindWindowCustomEvents() {
    // 统一监听 updater_core.js 派发的标准总线事件 noah-ota:event
    bindEvent(P, 'noah-ota:event', e => {
      const detail = (e && e.detail && typeof e.detail === 'object') ? e.detail : {};
      handleOtaEvent(detail.event || detail.type || 'ota:status', detail);
    });

    const names = [
      'noah-ota:ready',
      'noah-ota:status',
      'noah-ota:checking',
      'noah-ota:check',
      'noah-ota:available',
      'noah-ota:update-available',
      'noah-ota:up-to-date',
      'noah-ota:progress',
      'noah-ota:download',
      'noah-ota:downloading',
      'noah-ota:verify',
      'noah-ota:verifying',
      'noah-ota:verify-failed',
      'noah-ota:verify_failed',
      'noah-ota:switch',
      'noah-ota:switched',
      'noah-ota:applied',
      'noah-ota:ready-to-reload',
      'noah-ota:rollback',
      'noah-ota:badge',
      'noah-ota:safe_mode',
      'noah-ota:safe-mode',
      'noah-ota:safe_mode_entered',
      'noah-ota:safe_mode_exited',
      'noah-ota:safe_mode_skip',
      'noah-ota:error',
      'noah-ota:mode-changed',
      'noah-ota:open-panel',
      'noah-ota:open-modal',
      'noah-ota:open-update-modal',
      'noah-ota:close-panel',
      'noah-ota:toggle-panel'
    ];
    names.forEach(evName => {
      bindEvent(P, evName, e => {
        handleOtaEvent(evName, e && e.detail ? e.detail : {});
      });
    });

    ['auth:changed', 'noah-community-auth:changed'].forEach(evName => {
      bindEvent(P, evName, () => {
        if (state.cleaned) return;
        syncCommunityAuthState();
        refreshAllViews();
      });
    });
  }

  // =========================================================================
  // 4. 用户动作触发（解耦调用 P.NoahOTA 公开方法）
  // =========================================================================
  async function triggerCheckUpdate() {
    if (state.busy) return;
    const authInfo = readCommunityAuthState();
    if (authInfo.mounted && !authInfo.authorized) {
      showCommunityAuthGuidance('检查更新');
      return {
        ok: false,
        blocked: true,
        authRequired: true,
        reason: 'COMMUNITY_AUTH_REQUIRED',
        servers: ['dc', 'ln']
      };
    }
    handleOtaEvent('ota:check', { stage: 'start', message: '正在向多源镜像检查最新清单…' });
    const core = getCore();
    const { cardId } = resolveCardContext();
    const opts = { manual: true, mode: state.mode, channel: state.channel };
    const fn = core && (core.checkUpdate || core.checkForUpdates || core.check || core.checkNow);
    if (typeof fn === 'function') {
      try {
        const res = await fn.call(core, cardId, opts);
        if (state.cleaned) return;
        if (res && typeof res === 'object') {
          if (res.authRequired || res.reason === 'COMMUNITY_AUTH_REQUIRED') {
            showCommunityAuthGuidance('检查更新');
            return res;
          }
          applyCoreSnapshot(res);
          if (res.offline) {
            handleOtaEvent('ota:check', { stage: 'offline', cardId, error: res.error || 'OFFLINE' });
          } else if (res.error) {
            handleOtaEvent('ota:error', { code: res.code || 'CHECK_FAILED', stage: 'check', message: String(res.error) });
          } else if (res.hasUpdate || res.available || (res.latestVersion && res.latestVersion !== state.currentVersion)) {
            handleOtaEvent('ota:check', Object.assign({ stage: 'done', hasUpdate: true, cardId }, res));
          } else if (state.step === 1 && state.stepState === 'running') {
            handleOtaEvent('ota:check', Object.assign({ stage: 'done', hasUpdate: false, cardId }, res));
          }
        } else if (state.step === 1 && state.stepState === 'running') {
          handleOtaEvent('ota:check', { stage: 'done', hasUpdate: false, cardId });
        }
      } catch (err) {
        handleOtaEvent('ota:error', {
          code: 'CHECK_EXCEPTION',
          stage: 'check',
          message: (err && err.message) ? err.message : String(err)
        });
      }
      return;
    }
    dispatchHostEvent('noah-ota:request-check', { cardId, manual: true, mode: state.mode, channel: state.channel });
    addManagedTimeout(() => {
      if (state.busy && state.step === 1 && state.stepState === 'running' && !getCore()) {
        handleOtaEvent('ota:error', {
          code: 'CORE_NOT_READY',
          stage: 'check',
          message: '未检测到在线更新核心（P.NoahOTA），请确认 updater_core.js 已启用'
        });
      }
    }, 1500);
  }

  async function triggerApplyUpdate(actionOpts) {
    // 第二期强制门控：严禁无玩家明确点击「确认更新」按钮时自动触发 downloadAndApply / updateCard
    if (!actionOpts || actionOpts.userConfirmed !== true) {
      state.statusText = '更新已由手动确认门控拦截：请阅读更新内容后点击「确认更新」按钮';
      refreshAllViews();
      return { ok: false, blocked: true, reason: 'MANUAL_CONFIRM_REQUIRED' };
    }
    if (state.busy) return { ok: false, blocked: true, reason: 'BUSY' };
    const authInfo = readCommunityAuthState();
    if (authInfo.mounted && !authInfo.authorized) {
      showCommunityAuthGuidance('确认更新');
      return {
        ok: false,
        blocked: true,
        authRequired: true,
        reason: 'COMMUNITY_AUTH_REQUIRED',
        servers: ['dc', 'ln']
      };
    }
    // TH API 接口门控检查：降级/缺失时禁用强制写入并给出安全原因
    const cap = probeAdapterCapabilities();
    if (cap && cap.writeBlocked) {
      state.statusText = cap.reason || '当前 TH API 接口降级，已禁用强制写入以保护存档与自定义内容';
      state.errorInfo = {
        code: 'TH_API_DEGRADED_WRITE_BLOCKED',
        stage: 'TH 接口门控',
        message: state.statusText,
        detail: [
          cap.thVersion ? `TH 版本: ${cap.thVersion}` : '',
          cap.degradedList.length ? `降级接口: ${cap.degradedList.join('、')}` : '',
          cap.missingList.length ? `缺失接口: ${cap.missingList.join('、')}` : ''
        ].filter(Boolean).join('\n'),
        time: formatTime(Date.now())
      };
      refreshAllViews();
      return { ok: false, blocked: true, reason: 'TH_API_DEGRADED_WRITE_BLOCKED' };
    }
    const dlCounts = getIncrementalCounts();
    const dlStartMsg = (dlCounts.total > 0 && dlCounts.toDownload > 0)
      ? `已收到手动确认，正在启动增量下载（${formatIncrementalCountText()}）…`
      : '已收到手动确认，正在启动资产下载与双槽写入…';
    handleOtaEvent('ota:download', { stage: 'start', message: dlStartMsg });
    const core = getCore();
    const { cardId, assetId } = resolveCardContext();
    const updates = Array.isArray(state.pendingUpdates) ? state.pendingUpdates.slice() : [];
    const singleUpd = updates.length === 1 ? updates[0] : null;
    const opts = {
      manual: true,
      userConfirmed: true,
      mode: state.mode === 'off' ? 'off' : DEFAULT_MODE,
      channel: state.channel,
      updates
    };
    // 仅单项可更新资产时传入 assetId；多项（或整卡）时不传 assetId 以命中 Core 整卡 updateCard 分支
    if (singleUpd) {
      opts.assetId = singleUpd.assetId || assetId;
      if (singleUpd.remoteVersion || state.latestVersion) opts.version = singleUpd.remoteVersion || state.latestVersion;
      if (singleUpd.sha256) opts.sha256 = singleUpd.sha256;
      if (singleUpd.path) opts.path = singleUpd.path;
    }
    const fn = core && (core.downloadAndApply || core.updateCard || core.applyUpdate || core.downloadAndInstall || core.update || core.install || core.installUpdate);
    if (typeof fn === 'function') {
      try {
        let res = await fn.call(core, cardId, opts);
        if (state.cleaned) return;
        // 若旧版核心的 downloadAndApply 需要 3 参且存在 updateCard，自动平滑回退整卡更新
        if (res && res.ok === false && fn === core.downloadAndApply && typeof core.updateCard === 'function' && /NO_SOURCES|MISSING|INVALID|EMPTY/i.test(String(res.error || ''))) {
          res = await core.updateCard(cardId, opts);
          if (state.cleaned) return;
        }
        if (res && typeof res === 'object') {
          if (res.authRequired || res.reason === 'COMMUNITY_AUTH_REQUIRED') {
            showCommunityAuthGuidance('确认更新');
            return res;
          }
          applyCoreSnapshot(res);
          if (res.ok === false || res.error) {
            handleOtaEvent('ota:error', {
              code: res.reason || res.code || 'APPLY_FAILED',
              stage: 'download',
              assetId: res.failedAssetId || res.assetId || '',
              httpStatus: res.httpStatus || 0,
              detail: res.reason || res.detail || '',
              message: String(res.message || res.error || '更新应用失败')
            });
          } else if (state.stepState === 'running' || !state.readyToReload) {
            handleOtaEvent('ota:switch', res);
          }
        }
      } catch (err) {
        handleOtaEvent('ota:error', {
          code: 'APPLY_EXCEPTION',
          stage: 'download',
          message: (err && err.message) ? err.message : String(err)
        });
      }
      return;
    }
    dispatchHostEvent('noah-ota:request-update', { cardId, opts, manual: true, mode: state.mode });
  }

  async function triggerRollback() {
    if (state.busy) return;
    const core = getCore();
    const { cardId, assetId } = resolveCardContext();
    const reason = 'manual_ui_rollback';
    const opts = { manual: true };
    const fn = core && (core.rollback || core.rollbackActive || core.rollbackAll);
    if (typeof fn === 'function') {
      try {
        state.busy = true;
        state.statusText = '正在执行槽位回滚…';
        refreshAllViews();
        const res = await fn.call(core, cardId, assetId, reason, opts);
        if (state.cleaned) return;
        state.busy = false;
        if (res && res.ok === false) {
          handleOtaEvent('ota:rollback', res);
        } else {
          handleOtaEvent('ota:rollback', Object.assign({ ok: true, reason: '用户手动回滚' }, res && typeof res === 'object' ? res : {}));
        }
      } catch (err) {
        state.busy = false;
        handleOtaEvent('ota:error', {
          code: 'ROLLBACK_EXCEPTION',
          stage: 'rollback',
          message: (err && err.message) ? err.message : String(err)
        });
      }
      return;
    }
    dispatchHostEvent('noah-ota:request-rollback', { cardId, assetId, reason, manual: true });
    state.statusText = '已发送回滚请求（等待核心响应）';
    refreshAllViews();
  }

  async function triggerExitSafeMode() {
    const core = getCore();
    const fn = core && (core.exitSafeMode || core.clearSafeMode || core.disableSafeMode);
    if (typeof fn === 'function') {
      try {
        await fn.call(core);
      } catch (_) {}
    } else {
      writeStorage(SAFE_MODE_STORAGE_KEY, null);
      writeStorage(CRASH_COUNT_STORAGE_KEY, '0');
      dispatchHostEvent('noah-ota:request-exit-safe-mode', { manual: true });
    }
    handleOtaEvent('ota:safe_mode', { active: false, reason: 'recovered' });
  }

  function getBackupsApi() {
    const core = getCore();
    if (core && core.backups && typeof core.backups === 'object') return core.backups;
    try {
      if (P.NoahOTA && P.NoahOTA.backups && typeof P.NoahOTA.backups === 'object') return P.NoahOTA.backups;
    } catch (_) {}
    try {
      if (window.NoahOTA && window.NoahOTA.backups && typeof window.NoahOTA.backups === 'object') return window.NoahOTA.backups;
    } catch (_) {}
    return null;
  }

  async function loadBackups(opts) {
    if (state.cleaned) return [];
    const o = (opts && typeof opts === 'object') ? opts : {};
    const backupsApi = getBackupsApi();
    const { cardId } = resolveCardContext();
    if (!backupsApi || typeof backupsApi.list !== 'function') {
      state.backups = [];
      state.backupsLoading = false;
      state.backupConfirmId = '';
      state.backupFeedback = {
        kind: 'err',
        message: '暂未检测到快照存储接口（P.NoahOTA.backups.list），请确认更新底座 updater_core.js 已启用。',
        time: formatTime(Date.now())
      };
      if (state.panelOpen) renderPanel();
      return [];
    }
    state.backupsLoading = true;
    state.backupConfirmId = '';
    if (!o.keepFeedback) state.backupFeedback = null;
    if (state.panelOpen) renderPanel();
    try {
      const raw = await backupsApi.list(cardId);
      if (state.cleaned) return [];
      const list = Array.isArray(raw)
        ? raw
        : (raw && Array.isArray(raw.list)
          ? raw.list
          : (raw && Array.isArray(raw.backups)
            ? raw.backups
            : (raw && Array.isArray(raw.items) ? raw.items : [])));
      state.backups = list.filter(item => item && item.id).slice(0, 10);
      state.backupsLoading = false;
      if (!o.keepFeedback && !state.backups.length) {
        state.backupFeedback = {
          kind: 'info',
          message: '当前还没有可恢复的老存档快照；每次执行在线更新或迁移前，系统会自动为你保留最多 3 份快照。',
          time: formatTime(Date.now())
        };
      }
      if (state.panelOpen) renderPanel();
      return state.backups.slice();
    } catch (err) {
      if (state.cleaned) return [];
      state.backupsLoading = false;
      const errMsg = (err && err.message) ? err.message : String(err || '未知错误');
      state.backupFeedback = {
        kind: 'err',
        message: `读取老存档快照列表失败（${errMsg}），你的当前存档未受任何影响。`,
        time: formatTime(Date.now())
      };
      if (state.panelOpen) renderPanel();
      return [];
    }
  }

  function toggleBackupsSection(forceOpen) {
    const nextOpen = typeof forceOpen === 'boolean' ? forceOpen : !state.backupsOpen;
    state.backupsOpen = nextOpen;
    state.backupConfirmId = '';
    if (state.panelOpen) renderPanel();
    if (nextOpen) {
      loadBackups({ keepFeedback: false });
    }
  }

  async function triggerRestoreBackup(backupId, actionOpts) {
    if (state.cleaned) return { ok: false, reason: 'CLEANED' };
    const targetId = String(backupId || '').trim();
    if (!targetId) return { ok: false, reason: 'MISSING_BACKUP_ID' };
    if (!actionOpts || actionOpts.confirmed !== true) {
      state.backupConfirmId = targetId;
      if (state.panelOpen) renderPanel();
      return { ok: false, blocked: true, reason: 'CONFIRM_REQUIRED' };
    }
    if (state.busy || state.backupsRestoringId) {
      return { ok: false, blocked: true, reason: 'BUSY' };
    }
    const backupsApi = getBackupsApi();
    const { cardId } = resolveCardContext();
    if (!backupsApi || typeof backupsApi.restore !== 'function') {
      state.backupConfirmId = '';
      const msg = '暂未检测到快照恢复接口（P.NoahOTA.backups.restore），已保持当前存档不变。';
      state.backupFeedback = { kind: 'err', message: msg, time: formatTime(Date.now()) };
      state.statusText = msg;
      refreshAllViews();
      return { ok: false, reason: 'RESTORE_API_UNAVAILABLE' };
    }
    state.backupsRestoringId = targetId;
    state.backupConfirmId = '';
    state.backupFeedback = {
      kind: 'info',
      message: '正在恢复选中的老存档快照，请稍候…',
      time: formatTime(Date.now())
    };
    state.statusText = '正在恢复老存档快照…';
    if (state.panelOpen) renderPanel();
    try {
      const res = await backupsApi.restore(cardId, targetId);
      if (state.cleaned) return { ok: false, reason: 'CLEANED' };
      state.backupsRestoringId = '';
      if (res && res.ok === false) {
        const reasonCode = String(res.reason || res.error || 'RESTORE_FAILED');
        const plainReason = reasonCode === 'BACKUP_NOT_FOUND'
          ? '未找到这份老存档快照（可能已被滚动清理）'
          : (res.message || reasonCode);
        const msg = `老存档快照恢复失败：${plainReason}。你的当前存档、聊天记录与自定义世界书/正则均保持不变。`;
        state.backupFeedback = { kind: 'err', message: msg, time: formatTime(Date.now()) };
        state.statusText = msg;
        refreshAllViews();
        return res;
      }
      const matched = state.backups.find(b => b && String(b.id) === targetId);
      const tsText = formatDateTime((res && res.ts) || (matched && matched.ts));
      const verText = (res && res.version) || (matched && matched.version) || '';
      const label = verText ? `${tsText}（${verText}）` : tsText;
      const okMsg = `已成功恢复 ${label} 的老存档快照！你的聊天记录与自定义世界书/正则均完整保留，如界面变量未立即同步，可刷新页面生效。`;
      state.backupFeedback = { kind: 'ok', message: okMsg, time: formatTime(Date.now()) };
      state.statusText = `老存档快照已恢复（${label}）`;
      refreshAllViews();
      return res || { ok: true, cardId, backupId: targetId };
    } catch (err) {
      if (state.cleaned) return { ok: false, reason: 'CLEANED' };
      state.backupsRestoringId = '';
      const errMsg = (err && err.message) ? err.message : String(err || '未知错误');
      const msg = `老存档快照恢复出错：${errMsg}。已中止操作并保留当前存档与聊天记录。`;
      state.backupFeedback = { kind: 'err', message: msg, time: formatTime(Date.now()) };
      state.statusText = msg;
      refreshAllViews();
      return { ok: false, reason: 'RESTORE_EXCEPTION', message: errMsg };
    }
  }

  // =========================================================================
  // 4.5 本地 .png / 粘贴 JSON 无损更新（解析预览 + 手动确认无损合入）
  // =========================================================================
  function getLocalImporter() {
    try {
      if (P.NoahLocalCardImporter && typeof P.NoahLocalCardImporter === 'object') return P.NoahLocalCardImporter;
    } catch (_) {}
    try {
      if (window.top && window.top.NoahLocalCardImporter && typeof window.top.NoahLocalCardImporter === 'object') {
        return window.top.NoahLocalCardImporter;
      }
    } catch (_) {}
    try {
      if (window.NoahLocalCardImporter && typeof window.NoahLocalCardImporter === 'object') return window.NoahLocalCardImporter;
    } catch (_) {}
    return null;
  }

  function isPngBytes(bytes) {
    if (!bytes) return false;
    const view = bytes instanceof Uint8Array
      ? bytes
      : (bytes instanceof ArrayBuffer ? new Uint8Array(bytes) : null);
    if (!view || view.length < 8) return false;
    return view[0] === 0x89 && view[1] === 0x50 && view[2] === 0x4e && view[3] === 0x47
      && view[4] === 0x0d && view[5] === 0x0a && view[6] === 0x1a && view[7] === 0x0a;
  }

  function readFileAsArrayBuffer(file) {
    if (!file) return Promise.reject(new Error('未选择文件'));
    if (typeof file.arrayBuffer === 'function') {
      return file.arrayBuffer();
    }
    return new Promise((resolve, reject) => {
      try {
        const Reader = P.FileReader || FileReader;
        const fr = new Reader();
        fr.onload = () => resolve(fr.result);
        fr.onerror = () => reject(fr.error || new Error('读取文件二进制失败'));
        fr.readAsArrayBuffer(file);
      } catch (err) {
        reject(err);
      }
    });
  }

  function readFileAsText(file) {
    if (!file) return Promise.reject(new Error('未选择文件'));
    if (typeof file.text === 'function') {
      return file.text();
    }
    return new Promise((resolve, reject) => {
      try {
        const Reader = P.FileReader || FileReader;
        const fr = new Reader();
        fr.onload = () => resolve(String(fr.result || ''));
        fr.onerror = () => reject(fr.error || new Error('读取文本文件失败'));
        fr.readAsText(file, 'utf-8');
      } catch (err) {
        reject(err);
      }
    });
  }

  function humanizeLocalFormat(kind, sourceChunk) {
    const raw = String(kind || '').trim().toLowerCase();
    const chunkTag = sourceChunk ? ` (${sourceChunk})` : '';
    if (raw === 'chara_card_v3' || raw === 'v3' || raw === 'card_v3' || raw === 'png_v3') return `V3 角色卡${chunkTag}`;
    if (raw === 'chara_card_v2' || raw === 'v2' || raw === 'card_v2' || raw === 'png_v2') return `V2 角色卡${chunkTag}`;
    if (raw === 'card' || raw === 'character_card' || raw === 'png') return `角色卡${chunkTag}`;
    if (raw === 'worldbook' || raw === 'lorebook' || raw === 'world_info') return '独立世界书';
    if (raw === 'regex' || raw === 'regex_scripts' || raw === 'regexes') return '独立正则脚本';
    if (raw === 'ota_package' || raw === 'ota' || raw === 'package' || raw === 'manifest') return '诺亚 OTA 更新包';
    return raw ? `${kind}${chunkTag}` : `已识别本地更新包${chunkTag}`;
  }

  function normalizeLocalPreview(res, meta) {
    const m = (meta && typeof meta === 'object') ? meta : {};
    const parsed = (res && typeof res === 'object')
      ? (res.parsed || res.preview || res.package || (res.data && typeof res.data === 'object' && !res.worldbookEntries && !res.regexScripts ? res.data : null) || res)
      : {};
    const kind = String(parsed.kind || parsed.format || (res && (res.kind || res.format)) || '').trim();
    const sourceChunk = String(parsed.sourceChunk || (res && res.sourceChunk) || '').trim();
    const cardObj = parsed.card && typeof parsed.card === 'object' ? parsed.card : null;
    const cardData = cardObj && cardObj.data && typeof cardObj.data === 'object' ? cardObj.data : cardObj;
    const name = String(
      parsed.name
      || (parsed.meta && parsed.meta.name)
      || (cardData && cardData.name)
      || (res && res.name)
      || m.fileName
      || ''
    ).trim();
    const version = String(
      parsed.version
      || (parsed.meta && parsed.meta.version)
      || (cardData && cardData.character_version)
      || (res && res.version)
      || ''
    ).trim();

    let worldbookCount = 0;
    if (res && Number.isFinite(Number(res.worldbookCount))) worldbookCount = Number(res.worldbookCount);
    else if (Number.isFinite(Number(parsed.worldbookCount))) worldbookCount = Number(parsed.worldbookCount);
    else if (Array.isArray(parsed.worldbookEntries)) worldbookCount = parsed.worldbookEntries.length;
    else if (res && Array.isArray(res.worldbookEntries)) worldbookCount = res.worldbookEntries.length;

    let regexCount = 0;
    if (res && Number.isFinite(Number(res.regexCount))) regexCount = Number(res.regexCount);
    else if (Number.isFinite(Number(parsed.regexCount))) regexCount = Number(parsed.regexCount);
    else if (Array.isArray(parsed.regexScripts)) regexCount = parsed.regexScripts.length;
    else if (res && Array.isArray(res.regexScripts)) regexCount = res.regexScripts.length;

    const changelog = parsePlainChangelog(
      parsed.changelog || (res && res.changelog) || parsed.notes || (res && res.notes) || ''
    );

    return {
      ok: true,
      kind: kind || 'unknown',
      formatLabel: humanizeLocalFormat(kind, sourceChunk),
      sourceChunk,
      name: name || '未命名本地包',
      version: version || '未标注版本',
      worldbookCount,
      regexCount,
      changelog,
      fileName: m.fileName || '',
      safeNote: '安全无损说明：合入前自动备份老存档快照，世界书与正则按三方无损合并，玩家自建/已改条目与聊天记录 100% 保留。'
    };
  }

  function resolveLocalImportPayload() {
    if (localImportFileBytes && localImportFileBytes.byteLength > 0) {
      if (isPngBytes(localImportFileBytes) || /\.png$/i.test(state.localImportFileName || '')) {
        return { kind: 'binary', payload: localImportFileBytes, fileName: state.localImportFileName || 'local_card.png' };
      }
      if (state.localImportText && state.localImportText.trim()) {
        return { kind: 'text', payload: state.localImportText.trim(), fileName: state.localImportFileName || 'pasted.json' };
      }
      return { kind: 'binary', payload: localImportFileBytes, fileName: state.localImportFileName || 'local_package.json' };
    }
    const trimmed = String(state.localImportText || '').trim();
    if (trimmed) {
      return { kind: 'text', payload: trimmed, fileName: state.localImportFileName || 'pasted.json' };
    }
    return null;
  }

  async function handleLocalFileSelected(file) {
    if (state.cleaned || !file) return false;
    const fileName = String(file.name || '').trim();
    const fileSize = Number(file.size) || 0;
    state.localImportBusy = true;
    state.localImportPreview = null;
    state.localImportFeedback = {
      kind: 'info',
      message: `正在读取本地文件 ${fileName || '(未命名)'}…`,
      time: formatTime(Date.now())
    };
    if (state.panelOpen) renderPanel();

    try {
      const buf = await readFileAsArrayBuffer(file);
      if (state.cleaned) return false;
      const bytes = buf instanceof Uint8Array ? buf : new Uint8Array(buf || 0);
      localImportFileBytes = bytes;
      state.localImportFileName = fileName;
      state.localImportFileSize = fileSize || bytes.byteLength;

      if (!isPngBytes(bytes) && /\.json$/i.test(fileName)) {
        try {
          const text = await readFileAsText(file);
          if (!state.cleaned) state.localImportText = text;
        } catch (_) {}
      }

      state.localImportBusy = false;
      state.localImportFeedback = {
        kind: 'info',
        message: `已读取 ${fileName || '本地文件'}（${formatBackupSize(state.localImportFileSize) || `${bytes.byteLength} B`}），请点击「解析预览」检查内容后再确认无损合入。`,
        time: formatTime(Date.now())
      };
      if (state.panelOpen) renderPanel();
      return true;
    } catch (err) {
      if (state.cleaned) return false;
      localImportFileBytes = null;
      state.localImportFileName = '';
      state.localImportFileSize = 0;
      state.localImportBusy = false;
      const errMsg = (err && err.message) ? err.message : String(err || '未知错误');
      state.localImportFeedback = {
        kind: 'err',
        message: `读取本地文件失败：${errMsg}。你的当前存档与聊天记录未受任何影响。`,
        time: formatTime(Date.now())
      };
      if (state.panelOpen) renderPanel();
      return false;
    }
  }

  function toggleLocalImportSection(forceOpen) {
    const nextOpen = typeof forceOpen === 'boolean' ? forceOpen : !state.localImportOpen;
    state.localImportOpen = nextOpen;
    if (state.panelOpen) renderPanel();
  }

  function clearLocalImport() {
    localImportFileBytes = null;
    state.localImportText = '';
    state.localImportFileName = '';
    state.localImportFileSize = 0;
    state.localImportPreview = null;
    state.localImportBusy = false;
    state.localImportFeedback = null;
    if (state.panelOpen) renderPanel();
  }

  async function parseLocalImport() {
    if (state.cleaned) return { ok: false, reason: 'CLEANED' };
    if (state.localImportBusy || state.busy) return { ok: false, blocked: true, reason: 'BUSY' };

    const resolved = resolveLocalImportPayload();
    if (!resolved) {
      state.localImportPreview = null;
      state.localImportFeedback = {
        kind: 'err',
        message: '请先选择本地 .png / .json 文件，或在下方粘贴 JSON 文本后再点击「解析预览」。',
        time: formatTime(Date.now())
      };
      if (state.panelOpen) renderPanel();
      return { ok: false, reason: 'EMPTY_INPUT' };
    }

    const core = getCore();
    const importer = getLocalImporter();
    const { cardId } = resolveCardContext();

    if (!importer && (!core || typeof core.applyLocalPackage !== 'function')) {
      state.localImportPreview = null;
      state.localImportFeedback = {
        kind: 'err',
        message: '暂未检测到本地解析器（P.NoahLocalCardImporter）或底座合入接口（P.NoahOTA.applyLocalPackage），当前存档未受任何影响。',
        time: formatTime(Date.now())
      };
      if (state.panelOpen) renderPanel();
      return { ok: false, reason: 'LOCAL_IMPORTER_UNAVAILABLE' };
    }

    state.localImportBusy = true;
    state.localImportPreview = null;
    state.localImportFeedback = {
      kind: 'info',
      message: '正在解析本地更新包并生成无损预览，请稍候…',
      time: formatTime(Date.now())
    };
    if (state.panelOpen) renderPanel();

    try {
      let res = null;
      if (core && typeof core.applyLocalPackage === 'function') {
        res = await core.applyLocalPackage(resolved.payload, {
          dryRun: true,
          manualConfirm: false,
          userConfirmed: false,
          cardId,
          fileName: resolved.fileName,
          importer: importer || undefined
        });
      } else if (importer) {
        if (typeof importer.parseLocalInput === 'function') {
          res = await importer.parseLocalInput(resolved.payload, { fileName: resolved.fileName });
        } else if (resolved.kind === 'binary' && typeof importer.parsePngCard === 'function') {
          res = await importer.parsePngCard(resolved.payload);
        } else if (typeof importer.parseJsonPayload === 'function') {
          res = await importer.parseJsonPayload(resolved.payload);
        }
      }

      if (state.cleaned) return { ok: false, reason: 'CLEANED' };
      state.localImportBusy = false;

      if (!res || res.ok === false || res.error) {
        const plainReason = String((res && (res.message || res.error || res.reason)) || '无法识别该文件或 JSON 格式');
        state.localImportPreview = null;
        state.localImportFeedback = {
          kind: 'err',
          message: `本地更新包解析失败：${plainReason}。你的当前存档、聊天记录与自定义世界书/正则未受任何影响。`,
          time: formatTime(Date.now())
        };
        if (state.panelOpen) renderPanel();
        return res || { ok: false, reason: 'PARSE_FAILED' };
      }

      const preview = normalizeLocalPreview(res, { fileName: resolved.fileName });
      state.localImportPreview = preview;
      state.localImportFeedback = {
        kind: 'ok',
        message: `解析成功：识别为「${preview.formatLabel}」（版本 ${preview.version}，世界书 ${preview.worldbookCount} 条，正则 ${preview.regexCount} 条）。核对无误后点击「确认无损合入」。`,
        time: formatTime(Date.now())
      };
      if (state.panelOpen) renderPanel();
      return { ok: true, preview };
    } catch (err) {
      if (state.cleaned) return { ok: false, reason: 'CLEANED' };
      state.localImportBusy = false;
      state.localImportPreview = null;
      const errMsg = (err && err.message) ? err.message : String(err || '未知错误');
      state.localImportFeedback = {
        kind: 'err',
        message: `解析过程出错：${errMsg}。已安全中止，当前存档与聊天记录均未受损。`,
        time: formatTime(Date.now())
      };
      if (state.panelOpen) renderPanel();
      return { ok: false, reason: 'PARSE_EXCEPTION', message: errMsg };
    }
  }

  async function triggerApplyLocalImport(actionOpts) {
    if (state.cleaned) return { ok: false, reason: 'CLEANED' };
    if (!actionOpts || actionOpts.manualConfirm !== true || actionOpts.userConfirmed !== true) {
      state.localImportFeedback = {
        kind: 'err',
        message: '本地无损合入已由手动确认门控拦截：请先解析预览并显式点击「确认无损合入」按钮。',
        time: formatTime(Date.now())
      };
      if (state.panelOpen) renderPanel();
      return { ok: false, blocked: true, reason: 'MANUAL_CONFIRM_REQUIRED' };
    }
    if (state.busy || state.localImportBusy) {
      return { ok: false, blocked: true, reason: 'BUSY' };
    }

    const cap = probeAdapterCapabilities();
    if (cap && cap.writeBlocked) {
      const msg = cap.reason || '当前 TH API 接口处于降级状态，为保护存档与自定义内容，已禁用本地强制写入。';
      state.localImportFeedback = { kind: 'err', message: msg, time: formatTime(Date.now()) };
      state.statusText = msg;
      refreshAllViews();
      return { ok: false, blocked: true, reason: 'TH_API_DEGRADED_WRITE_BLOCKED' };
    }

    const resolved = resolveLocalImportPayload();
    if (!resolved) {
      state.localImportFeedback = {
        kind: 'err',
        message: '当前没有可合入的本地文件或 JSON 内容，请先选择文件或粘贴 JSON 并解析预览。',
        time: formatTime(Date.now())
      };
      if (state.panelOpen) renderPanel();
      return { ok: false, reason: 'EMPTY_INPUT' };
    }

    const core = getCore();
    if (!core || typeof core.applyLocalPackage !== 'function') {
      state.localImportFeedback = {
        kind: 'err',
        message: '暂未检测到更新底座本地合入接口（P.NoahOTA.applyLocalPackage），已中止写入并保留当前存档。',
        time: formatTime(Date.now())
      };
      if (state.panelOpen) renderPanel();
      return { ok: false, reason: 'APPLY_LOCAL_API_UNAVAILABLE' };
    }

    const { cardId } = resolveCardContext();
    const importer = getLocalImporter();
    state.localImportBusy = true;
    state.localImportFeedback = {
      kind: 'info',
      message: '正在备份当前存档并执行本地三方无损合入，请稍候…',
      time: formatTime(Date.now())
    };
    state.statusText = '正在执行本地更新包无损合入…';
    if (state.panelOpen) renderPanel();

    try {
      const res = await core.applyLocalPackage(resolved.payload, {
        dryRun: false,
        manualConfirm: true,
        userConfirmed: true,
        cardId,
        fileName: resolved.fileName,
        importer: importer || undefined
      });
      if (state.cleaned) return { ok: false, reason: 'CLEANED' };
      state.localImportBusy = false;

      if (!res || res.ok === false || res.error) {
        const plainReason = String((res && (res.message || res.error || res.reason)) || '本地合入未成功');
        state.localImportFeedback = {
          kind: 'err',
          message: `本地无损合入失败：${plainReason}。已中止操作，你的当前存档、聊天记录与自定义世界书/正则均保持完好。`,
          time: formatTime(Date.now())
        };
        state.statusText = `本地更新包合入失败：${plainReason}`;
        refreshAllViews();
        return res || { ok: false, reason: 'APPLY_LOCAL_FAILED' };
      }

      const ver = String(
        (res && res.version)
        || (state.localImportPreview && state.localImportPreview.version !== '未标注版本' ? state.localImportPreview.version : '')
        || ''
      ).trim();
      if (ver) state.latestVersion = ver;
      state.step = 4;
      state.stepState = 'done';
      state.progressPct = 100;
      state.hasUpdate = true;
      state.readyToReload = true;
      state.toastDismissed = false;
      state.errorInfo = null;
      state.localImportFeedback = {
        kind: 'ok',
        message: `本地更新包无损合入完成${ver ? `（${ver}）` : ''}！你的存档、聊天记录与自定义条目已完整保留。`,
        time: formatTime(Date.now())
      };
      state.statusText = `本地更新包${ver ? ` ${ver}` : ''}已无损合入，准备刷新应用`;
      startReloadCountdown({ source: 'local-import' });
      return res;
    } catch (err) {
      if (state.cleaned) return { ok: false, reason: 'CLEANED' };
      state.localImportBusy = false;
      const errMsg = (err && err.message) ? err.message : String(err || '未知错误');
      state.localImportFeedback = {
        kind: 'err',
        message: `本地无损合入出错：${errMsg}。已中止写入，你的当前存档与聊天记录均未受损。`,
        time: formatTime(Date.now())
      };
      state.statusText = `本地更新包合入出错：${errMsg}`;
      refreshAllViews();
      return { ok: false, reason: 'APPLY_LOCAL_EXCEPTION', message: errMsg };
    }
  }

  function getLocalImportState() {
    return {
      open: state.localImportOpen,
      hasFile: Boolean(localImportFileBytes && localImportFileBytes.byteLength > 0),
      fileName: state.localImportFileName,
      fileSize: state.localImportFileSize,
      textLength: state.localImportText.length,
      busy: state.localImportBusy,
      preview: state.localImportPreview ? Object.assign({}, state.localImportPreview, {
        changelog: Array.isArray(state.localImportPreview.changelog) ? state.localImportPreview.changelog.slice() : []
      }) : null,
      feedback: state.localImportFeedback ? Object.assign({}, state.localImportFeedback) : null
    };
  }

  // =========================================================================
  // 4.8 更新成功后 1.8s 可取消倒计时刷新（带 AI 流式 / 全屏硬守卫）
  // =========================================================================
  function formatCountdownSec(ms) {
    const clamped = Math.max(0, Number(ms) || 0);
    return (clamped / 1000).toFixed(1);
  }

  function clearReloadCountdownTimers() {
    if (reloadCountdownIntervalId) {
      try { P.clearInterval(reloadCountdownIntervalId); } catch (_) {}
      intervals.delete(reloadCountdownIntervalId);
      reloadCountdownIntervalId = 0;
    }
    if (reloadCountdownTimeoutId) {
      try { P.clearTimeout(reloadCountdownTimeoutId); } catch (_) {}
      timers.delete(reloadCountdownTimeoutId);
      reloadCountdownTimeoutId = 0;
    }
    reloadCountdownEndAt = 0;
  }

  function updateCountdownDomText() {
    const secText = `${formatCountdownSec(state.reloadCountdownMs)}s 后自动刷新应用…`;
    if (toastEl && toastEl.isConnected) {
      const msgEl = toastEl.querySelector('.nj-ota-toast-msg');
      if (msgEl) msgEl.textContent = secText;
    }
    if (sheetEl && sheetEl.isConnected && state.panelOpen) {
      const cdEl = sheetEl.querySelector('[data-ota-countdown-text="1"]');
      if (cdEl) cdEl.textContent = secText;
    }
  }

  function cancelReloadCountdown(reason) {
    clearReloadCountdownTimers();
    const r = String(reason || 'user');
    const wasActive = state.reloadCountdownActive;
    state.reloadCountdownActive = false;
    state.reloadCountdownMs = 0;
    const isGuard = (r === 'guard' || r === 'guard-silent' || r === 'ai_generating' || r === 'fullscreen');
    state.reloadCountdownPausedByGuard = isGuard;
    if (!isGuard && r !== 'cleanup' && r !== 'reload') {
      state.reloadCountdownCancelled = true;
      if (wasActive && state.readyToReload && r !== 'silent') {
        state.statusText = '已取消自动刷新，可随时点击「立即刷新」应用新版本';
      }
    }
    if (!state.cleaned && r !== 'cleanup' && r !== 'guard-silent' && r !== 'reload') {
      refreshAllViews();
    }
    return true;
  }

  function startReloadCountdown(opts) {
    if (state.cleaned) return false;
    const o = (opts && typeof opts === 'object') ? opts : {};
    const durationMs = Number.isFinite(Number(o.durationMs)) && Number(o.durationMs) > 0
      ? Math.round(Number(o.durationMs))
      : RELOAD_COUNTDOWN_MS;
    const tickMs = Number.isFinite(Number(o.tickMs)) && Number(o.tickMs) >= 20
      ? Math.round(Number(o.tickMs))
      : RELOAD_COUNTDOWN_TICK_MS;

    clearReloadCountdownTimers();
    state.readyToReload = true;

    // 硬性守卫：AI 流式输出或战斗/剧场全屏期间，绝不启动倒计时，待结束后仅保留温和提示/手动刷新
    if (isAiGeneratingNow() || shouldSuppressPopup()) {
      state.reloadCountdownActive = false;
      state.reloadCountdownMs = 0;
      state.reloadCountdownPausedByGuard = true;
      state.deferredReloadPrompt = true;
      refreshAllViews();
      return false;
    }

    state.toastDismissed = false;
    state.reloadCountdownActive = true;
    state.reloadCountdownCancelled = false;
    state.reloadCountdownPausedByGuard = false;
    state.reloadCountdownMs = durationMs;
    state.reloadCountdownReason = String(o.source || 'update');
    reloadCountdownEndAt = Date.now() + durationMs;

    const executeAutoReload = () => {
      if (state.cleaned || !state.reloadCountdownActive) return;
      if (isAiGeneratingNow() || shouldSuppressPopup()) {
        cancelReloadCountdown('guard');
        state.deferredReloadPrompt = true;
        return;
      }
      clearReloadCountdownTimers();
      state.reloadCountdownActive = false;
      state.reloadCountdownMs = 0;
      triggerReload();
    };

    reloadCountdownIntervalId = addManagedInterval(() => {
      if (!state.reloadCountdownActive) {
        clearReloadCountdownTimers();
        return;
      }
      if (isAiGeneratingNow() || shouldSuppressPopup()) {
        cancelReloadCountdown('guard');
        state.deferredReloadPrompt = true;
        return;
      }
      const remain = Math.max(0, reloadCountdownEndAt - Date.now());
      state.reloadCountdownMs = remain;
      updateCountdownDomText();
      if (remain <= 0) {
        executeAutoReload();
      }
    }, tickMs);

    reloadCountdownTimeoutId = addManagedTimeout(() => {
      executeAutoReload();
    }, durationMs + 50);

    refreshAllViews();
    return true;
  }

  function setMode(mode) {
    const m = normalizeUiMode(mode);
    if (!m || VALID_MODES.indexOf(m) < 0) return state.mode;
    state.mode = m;
    // 持久化仍锁定非 'off' 模式为 'notify'，防止下次启动自动回落为全自动写入
    writeStorage(MODE_STORAGE_KEY, m === 'off' ? 'off' : DEFAULT_MODE);
    if (m === 'notify' || m === 'off') {
      state.legacyAutoNotice = false;
    }
    syncModeToCore(m, false);
    refreshAllViews();
    return state.mode;
  }

  function triggerReload() {
    cancelReloadCountdown('reload');
    // AI 生成 / 流式输出期间绝不触发页面刷新，保护正在输出的对话
    if (isAiGeneratingNow()) {
      state.deferredReloadPrompt = true;
      state.statusText = 'AI 正在生成回复，已拦截刷新以保护当前对话，请等生成完成后再刷新';
      refreshAllViews();
      return false;
    }
    try {
      if (P.location && typeof P.location.reload === 'function') {
        P.location.reload();
        return true;
      }
    } catch (_) {}
    try {
      window.location.reload();
      return true;
    } catch (_) {}
    return false;
  }

  // =========================================================================
  // 5. 样式注入（自适应 PC 居中弹窗 / 手机 Bottom Sheet + 金色圆点 + 版本卡 + Toast）
  // =========================================================================
  function injectStyles() {
    const old = doc.getElementById(STYLE_ID);
    if (old && old.parentNode) old.parentNode.removeChild(old);
    const st = doc.createElement('style');
    st.id = STYLE_ID;
    st.textContent = `
/* 悬浮球/悬浮坞角标金色圆点（#f59e0b / #eab308） */
.nj-ota-golddot,
.nj-ota-reddot {
  position: absolute;
  top: -3px;
  right: -3px;
  width: 11px;
  height: 11px;
  border-radius: 50%;
  background: linear-gradient(135deg, #eab308 0%, #f59e0b 100%);
  border: 2px solid #fff;
  box-shadow: 0 0 0 2px rgba(245, 158, 11, 0.34), 0 2px 6px rgba(0, 0, 0, 0.35);
  z-index: 20;
  pointer-events: auto;
  cursor: pointer;
  animation: njOtaPulse 2s infinite;
}
.nj-ota-golddot.is-safe,
.nj-ota-reddot.is-safe {
  background: #f59e0b;
  box-shadow: 0 0 0 2px rgba(234, 179, 8, 0.38), 0 2px 6px rgba(0, 0, 0, 0.35);
}
@keyframes njOtaPulse {
  0%, 100% { transform: scale(1); opacity: 1; }
  50% { transform: scale(1.16); opacity: 0.88; }
}

/* 自适应更新面板（PC 居中弹窗 + 手机 Bottom Sheet） */
#${BACKDROP_ID} {
  --ota-bg: #171c28;
  --ota-card: #1f2636;
  --ota-card-alt: rgba(255, 255, 255, 0.05);
  --ota-ink: #f3f5f9;
  --ota-muted: #9aa4b8;
  --ota-line: rgba(255, 255, 255, 0.12);
  --ota-pri: #3b82f6;
  --ota-pri-ink: #ffffff;
  --ota-ok: #22c55e;
  --ota-warn: #f59e0b;
  --ota-err: #ef4444;
  position: fixed;
  inset: 0;
  z-index: 2147483000;
  background: rgba(8, 11, 18, 0.56);
  backdrop-filter: blur(4px);
  -webkit-backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  box-sizing: border-box;
  font-family: "PingFang SC", "Noto Sans SC", "Microsoft YaHei", system-ui, sans-serif;
  font-size: 13px;
  line-height: 1.5;
  color: var(--ota-ink);
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.2s ease;
}
#${BACKDROP_ID}[data-theme="light"] {
  --ota-bg: #fafbfd;
  --ota-card: #ffffff;
  --ota-card-alt: #f1f5f9;
  --ota-ink: #111827;
  --ota-muted: #64748b;
  --ota-line: rgba(15, 23, 42, 0.12);
  --ota-pri: #2563eb;
  --ota-pri-ink: #ffffff;
}
#${BACKDROP_ID}.is-open {
  opacity: 1;
  pointer-events: auto;
}
#${BACKDROP_ID}[data-layout="sheet"] {
  align-items: flex-end;
  padding: 0;
}
#${BACKDROP_ID} * { box-sizing: border-box; }

.nj-ota-sheet {
  width: 100%;
  max-width: 480px;
  max-height: 86vh;
  max-height: 86dvh;
  background: var(--ota-bg);
  border: 1px solid var(--ota-line);
  border-radius: 16px;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.42);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  transform: translateY(14px) scale(0.98);
  transition: transform 0.22s cubic-bezier(0.22, 1, 0.36, 1);
}
#${BACKDROP_ID}.is-open .nj-ota-sheet {
  transform: translateY(0) scale(1);
}
#${BACKDROP_ID}[data-layout="sheet"] .nj-ota-sheet {
  max-width: 100%;
  border-radius: 18px 18px 0 0;
  border-bottom: none;
  padding-bottom: env(safe-area-inset-bottom, 0px);
  transform: translateY(100%);
}
#${BACKDROP_ID}[data-layout="sheet"].is-open .nj-ota-sheet {
  transform: translateY(0);
}
.nj-ota-sheet.is-dragging {
  transition: none !important;
}

.nj-ota-drag-zone {
  display: none;
  padding: 10px 0 4px;
  justify-content: center;
  touch-action: none;
  cursor: grab;
}
#${BACKDROP_ID}[data-layout="sheet"] .nj-ota-drag-zone {
  display: flex;
}
.nj-ota-drag-bar {
  width: 40px;
  height: 4px;
  border-radius: 99px;
  background: var(--ota-muted);
  opacity: 0.45;
}

.nj-ota-hd {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 14px 16px 12px;
  border-bottom: 1px solid var(--ota-line);
}
#${BACKDROP_ID}[data-layout="sheet"] .nj-ota-hd {
  padding-top: 6px;
}
.nj-ota-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 15px;
  font-weight: 700;
}
.nj-ota-close {
  width: 30px;
  height: 30px;
  border-radius: 8px;
  border: 1px solid var(--ota-line);
  background: var(--ota-card-alt);
  color: var(--ota-ink);
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
}
.nj-ota-close:hover { opacity: 0.85; }

.nj-ota-body {
  padding: 14px 16px 18px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 12px;
  -webkit-overflow-scrolling: touch;
}

.nj-ota-meta-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}
.nj-ota-meta-item {
  background: var(--ota-card);
  border: 1px solid var(--ota-line);
  border-radius: 10px;
  padding: 8px 10px;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.nj-ota-meta-k {
  font-size: 11px;
  color: var(--ota-muted);
}
.nj-ota-meta-v {
  font-size: 13px;
  font-weight: 700;
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}

.nj-ota-pill {
  display: inline-flex;
  align-items: center;
  padding: 1px 7px;
  border-radius: 99px;
  font-size: 11px;
  font-weight: 600;
  background: var(--ota-card-alt);
  color: var(--ota-muted);
  border: 1px solid var(--ota-line);
}
.nj-ota-pill.ok { color: var(--ota-ok); border-color: rgba(34, 197, 94, 0.4); background: rgba(34, 197, 94, 0.12); }
.nj-ota-pill.warn { color: var(--ota-warn); border-color: rgba(245, 158, 11, 0.45); background: rgba(245, 158, 11, 0.14); }
.nj-ota-pill.err { color: var(--ota-err); border-color: rgba(239, 68, 68, 0.45); background: rgba(239, 68, 68, 0.14); }
.nj-ota-pill.pri { color: var(--ota-pri); border-color: rgba(59, 130, 246, 0.45); background: rgba(59, 130, 246, 0.14); }

.nj-ota-sec {
  background: var(--ota-card);
  border: 1px solid var(--ota-line);
  border-radius: 12px;
  padding: 11px 12px;
  display: flex;
  flex-direction: column;
  gap: 9px;
}
.nj-ota-sec-hd {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 12px;
  font-weight: 700;
  color: var(--ota-ink);
}

/* 四步进度条 */
.nj-ota-steps {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 6px;
}
.nj-ota-step {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 4px;
  font-size: 11px;
  color: var(--ota-muted);
}
.nj-ota-step-dot {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  border: 1.5px solid var(--ota-line);
  background: var(--ota-card-alt);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  font-weight: 700;
}
.nj-ota-step.is-done { color: var(--ota-ok); }
.nj-ota-step.is-done .nj-ota-step-dot {
  border-color: var(--ota-ok);
  background: rgba(34, 197, 94, 0.18);
  color: var(--ota-ok);
}
.nj-ota-step.is-active { color: var(--ota-pri); font-weight: 600; }
.nj-ota-step.is-active .nj-ota-step-dot {
  border-color: var(--ota-pri);
  background: rgba(59, 130, 246, 0.18);
  color: var(--ota-pri);
}
.nj-ota-step.is-error { color: var(--ota-err); font-weight: 600; }
.nj-ota-step.is-error .nj-ota-step-dot {
  border-color: var(--ota-err);
  background: rgba(239, 68, 68, 0.18);
  color: var(--ota-err);
}

.nj-ota-bar-track {
  width: 100%;
  height: 6px;
  border-radius: 99px;
  background: var(--ota-card-alt);
  overflow: hidden;
}
.nj-ota-bar-fill {
  height: 100%;
  border-radius: 99px;
  background: var(--ota-pri);
  transition: width 0.25s ease;
}
.nj-ota-bar-fill.is-done { background: var(--ota-ok); }
.nj-ota-bar-fill.is-error { background: var(--ota-err); }
.nj-ota-status-line {
  font-size: 12px;
  color: var(--ota-muted);
  word-break: break-word;
}

/* 大白话更新说明与存档安全保障 */
.nj-ota-safe-banner {
  border: 1px solid rgba(34, 197, 94, 0.36);
  background: rgba(34, 197, 94, 0.1);
  border-radius: 10px;
  padding: 8px 10px;
  font-size: 12px;
  color: var(--ota-ink);
  display: flex;
  align-items: flex-start;
  gap: 7px;
  line-height: 1.45;
}
.nj-ota-guard-banner {
  border: 1px solid rgba(245, 158, 11, 0.42);
  background: rgba(245, 158, 11, 0.12);
  border-radius: 10px;
  padding: 8px 10px;
  font-size: 12px;
  color: var(--ota-warn);
  line-height: 1.45;
}
.nj-ota-notes-list {
  margin: 0;
  padding-left: 18px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 12px;
  color: var(--ota-ink);
}
.nj-ota-notes-list li {
  line-height: 1.45;
  word-break: break-word;
}
.nj-ota-notes-empty {
  font-size: 12px;
  color: var(--ota-muted);
  background: var(--ota-card-alt);
  border: 1px dashed var(--ota-line);
  border-radius: 8px;
  padding: 8px 10px;
  line-height: 1.5;
}
.nj-ota-legacy-banner {
  border: 1px solid rgba(59, 130, 246, 0.42);
  background: rgba(59, 130, 246, 0.12);
  border-radius: 10px;
  padding: 8px 10px;
  font-size: 12px;
  color: var(--ota-ink);
  display: flex;
  align-items: flex-start;
  gap: 7px;
  line-height: 1.48;
}
.nj-ota-cap-banner {
  border: 1px solid var(--ota-line);
  background: var(--ota-card-alt);
  border-radius: 10px;
  padding: 9px 10px;
  font-size: 12px;
  color: var(--ota-ink);
  display: flex;
  flex-direction: column;
  gap: 6px;
  line-height: 1.45;
}
.nj-ota-cap-banner.is-ok {
  border-color: rgba(34, 197, 94, 0.36);
  background: rgba(34, 197, 94, 0.08);
}
.nj-ota-cap-banner.is-degraded {
  border-color: rgba(245, 158, 11, 0.5);
  background: rgba(245, 158, 11, 0.12);
}
.nj-ota-cap-banner.is-missing {
  border-color: rgba(239, 68, 68, 0.48);
  background: rgba(239, 68, 68, 0.11);
}
.nj-ota-cap-hd {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  flex-wrap: wrap;
  font-weight: 700;
}
.nj-ota-cap-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}
.nj-ota-cap-reason {
  font-size: 11.5px;
  color: var(--ota-muted);
}
.nj-ota-cap-banner.is-degraded .nj-ota-cap-reason,
.nj-ota-cap-banner.is-missing .nj-ota-cap-reason {
  color: var(--ota-warn);
  font-weight: 600;
}

/* 错误详情盒子 */
.nj-ota-err-box {
  border: 1px solid rgba(239, 68, 68, 0.4);
  background: rgba(239, 68, 68, 0.09);
  border-radius: 10px;
  padding: 9px 10px;
  font-size: 12px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.nj-ota-err-hd {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  color: var(--ota-err);
  font-weight: 700;
}
.nj-ota-err-pre {
  margin: 0;
  padding: 7px 8px;
  border-radius: 6px;
  background: rgba(0, 0, 0, 0.22);
  color: var(--ota-ink);
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 11px;
  white-space: pre-wrap;
  word-break: break-all;
}

/* 三模式切换 */
.nj-ota-modes {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.nj-ota-mode-btn {
  width: 100%;
  text-align: left;
  padding: 9px 10px;
  border-radius: 10px;
  border: 1px solid var(--ota-line);
  background: var(--ota-card-alt);
  color: var(--ota-ink);
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 2px;
  transition: border-color 0.15s, background 0.15s;
}
.nj-ota-mode-btn.is-on {
  border-color: var(--ota-pri);
  background: rgba(59, 130, 246, 0.14);
}
.nj-ota-mode-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 12.5px;
  font-weight: 700;
}
.nj-ota-mode-desc {
  font-size: 11px;
  color: var(--ota-muted);
}

/* 老存档快照恢复区 */
.nj-ota-backup-list {
  display: flex;
  flex-direction: column;
  gap: 7px;
}
.nj-ota-backup-item {
  border: 1px solid var(--ota-line);
  background: var(--ota-card-alt);
  border-radius: 10px;
  padding: 8px 10px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.nj-ota-backup-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.nj-ota-backup-info {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.nj-ota-backup-title {
  font-size: 12px;
  font-weight: 700;
  color: var(--ota-ink);
  word-break: break-word;
}
.nj-ota-backup-meta {
  font-size: 11px;
  color: var(--ota-muted);
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.nj-ota-backup-confirm {
  border: 1px solid rgba(245, 158, 11, 0.5);
  background: rgba(245, 158, 11, 0.12);
  border-radius: 8px;
  padding: 7px 9px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 11.5px;
  color: var(--ota-ink);
  line-height: 1.45;
}
.nj-ota-backup-confirm-acts {
  display: flex;
  justify-content: flex-end;
  gap: 6px;
}
.nj-ota-backup-fb {
  border-radius: 9px;
  padding: 8px 10px;
  font-size: 12px;
  line-height: 1.45;
  border: 1px solid var(--ota-line);
  background: var(--ota-card-alt);
  color: var(--ota-ink);
  word-break: break-word;
}
.nj-ota-backup-fb.is-ok {
  border-color: rgba(34, 197, 94, 0.45);
  background: rgba(34, 197, 94, 0.12);
}
.nj-ota-backup-fb.is-err {
  border-color: rgba(239, 68, 68, 0.45);
  background: rgba(239, 68, 68, 0.11);
  color: var(--ota-err);
}
.nj-ota-backup-fb.is-info {
  border-color: rgba(59, 130, 246, 0.36);
  background: rgba(59, 130, 246, 0.1);
}

/* 本地 .png / 粘贴 JSON 无损更新区 */
.nj-ota-local-file-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}
.nj-ota-local-file-input {
  width: 100%;
  font-size: 11.5px;
  color: var(--ota-ink);
  background: var(--ota-card-alt);
  border: 1px dashed var(--ota-line);
  border-radius: 8px;
  padding: 6px 8px;
  cursor: pointer;
}
.nj-ota-local-textarea {
  width: 100%;
  min-height: 76px;
  max-height: 180px;
  resize: vertical;
  padding: 8px 9px;
  border-radius: 8px;
  border: 1px solid var(--ota-line);
  background: var(--ota-card-alt);
  color: var(--ota-ink);
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 11.5px;
  line-height: 1.45;
}
.nj-ota-local-preview {
  border: 1px solid rgba(59, 130, 246, 0.36);
  background: rgba(59, 130, 246, 0.08);
  border-radius: 9px;
  padding: 8px 10px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 11.5px;
  line-height: 1.45;
}
.nj-ota-local-preview-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 6px;
}
.nj-ota-local-preview-kv {
  background: var(--ota-card);
  border: 1px solid var(--ota-line);
  border-radius: 7px;
  padding: 5px 8px;
  display: flex;
  flex-direction: column;
  gap: 1px;
}
.nj-ota-countdown-banner {
  border: 1px solid rgba(34, 197, 94, 0.45);
  background: rgba(34, 197, 94, 0.12);
  border-radius: 10px;
  padding: 8px 10px;
  font-size: 12px;
  color: var(--ota-ink);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}
.nj-ota-countdown-acts {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}

/* 按钮组 */
.nj-ota-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.nj-ota-btn {
  flex: 1 1 auto;
  min-height: 36px;
  padding: 7px 12px;
  border-radius: 9px;
  border: 1px solid var(--ota-line);
  background: var(--ota-card-alt);
  color: var(--ota-ink);
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
}
.nj-ota-btn:disabled { opacity: 0.52; cursor: not-allowed; }
.nj-ota-btn.pri { background: var(--ota-pri); border-color: var(--ota-pri); color: var(--ota-pri-ink); }
.nj-ota-btn.warn { background: rgba(245, 158, 11, 0.16); border-color: rgba(245, 158, 11, 0.5); color: var(--ota-warn); }
.nj-ota-btn.ok { background: var(--ota-ok); border-color: var(--ota-ok); color: #052e16; }
.nj-ota-btn.sm { min-height: 28px; padding: 4px 9px; font-size: 11.5px; flex: 0 0 auto; }

/* 轻量非阻塞刷新提示条（Toast / Banner） */
#${TOAST_ID} {
  position: fixed;
  left: 50%;
  bottom: calc(18px + env(safe-area-inset-bottom, 0px));
  transform: translate(-50%, 16px);
  z-index: 2147482900;
  max-width: calc(100vw - 24px);
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px 10px 14px;
  border-radius: 999px;
  background: rgba(20, 27, 42, 0.94);
  color: #f8fafc;
  border: 1px solid rgba(59, 130, 246, 0.55);
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.36);
  font-family: "PingFang SC", "Noto Sans SC", "Microsoft YaHei", system-ui, sans-serif;
  font-size: 12.5px;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.2s ease, transform 0.2s ease;
}
#${TOAST_ID}.is-show {
  opacity: 1;
  transform: translate(-50%, 0);
  pointer-events: auto;
}
.nj-ota-toast-msg {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 260px;
}
.nj-ota-toast-cancel {
  border: 1px solid rgba(255, 255, 255, 0.25);
  border-radius: 999px;
  padding: 4px 10px;
  background: rgba(255, 255, 255, 0.1);
  color: #f8fafc;
  font-size: 11.5px;
  font-weight: 600;
  cursor: pointer;
  flex: 0 0 auto;
}
.nj-ota-toast-cancel.is-hidden {
  display: none;
}
.nj-ota-toast-act {
  border: none;
  border-radius: 999px;
  padding: 5px 11px;
  background: #3b82f6;
  color: #fff;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  flex: 0 0 auto;
}
.nj-ota-toast-x {
  border: none;
  background: transparent;
  color: #94a3b8;
  cursor: pointer;
  font-size: 14px;
  padding: 2px 4px;
  line-height: 1;
  flex: 0 0 auto;
}

/* 小手机设置页版本卡 */
#${PHONE_CARD_ID} {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
#${PHONE_CARD_ID} .nj-ota-pc-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 6px;
  font-size: 11.5px;
}
#${PHONE_CARD_ID} .nj-ota-pc-kv {
  padding: 6px 8px;
  border-radius: 8px;
  background: var(--nj-chip, rgba(127,127,127,0.1));
  display: flex;
  flex-direction: column;
  gap: 1px;
}
#${PHONE_CARD_ID} .nj-ota-pc-k {
  font-size: 10.5px;
  color: var(--nj-muted, #6b7280);
}
#${PHONE_CARD_ID} .nj-ota-pc-v {
  font-weight: 700;
  color: var(--nj-ink, inherit);
}
#${PHONE_CARD_ID} .nj-ota-pc-acts {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

/* Discord 登录验证区 */
.nj-ota-auth-card {
  border: 1px solid var(--ota-line);
  background: var(--ota-card-alt);
  border-radius: 10px;
  padding: 9px 10px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.nj-ota-auth-card.is-ok {
  border-color: rgba(34, 197, 94, 0.45);
  background: rgba(34, 197, 94, 0.08);
}
.nj-ota-auth-card-hd {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  font-size: 12.5px;
  font-weight: 700;
}
.nj-ota-auth-card-meta {
  font-size: 11px;
  color: var(--ota-muted);
  line-height: 1.4;
  min-height: 16px;
}
.nj-ota-auth-guide {
  border: 1px solid rgba(245, 158, 11, 0.45);
  background: rgba(245, 158, 11, 0.12);
  border-radius: 10px;
  padding: 9px 10px;
  font-size: 12px;
  line-height: 1.5;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.nj-ota-auth-token-box {
  border-top: 1px dashed var(--ota-line);
  padding-top: 8px;
  display: flex;
  flex-direction: column;
  gap: 7px;
}
.nj-ota-auth-advanced {
  border: 1px dashed var(--ota-line);
  border-radius: 10px;
  background: var(--ota-card-alt);
  padding: 7px 10px;
}
.nj-ota-auth-advanced > summary {
  cursor: pointer;
  font-size: 11.5px;
  color: var(--ota-muted);
  user-select: none;
  list-style: none;
  display: flex;
  align-items: center;
  gap: 6px;
}
.nj-ota-auth-advanced > summary::-webkit-details-marker {
  display: none;
}
.nj-ota-auth-advanced > summary::before {
  content: '▸';
  font-size: 11px;
}
.nj-ota-auth-advanced[open] > summary::before {
  content: '▾';
}
.nj-ota-auth-advanced-body {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 8px;
}
.nj-ota-auth-cfg-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 6px;
}
@media (max-width: 520px) {
  .nj-ota-auth-cfg-grid {
    grid-template-columns: 1fr;
  }
}
.nj-ota-auth-input {
  width: 100%;
  box-sizing: border-box;
  border: 1px solid var(--ota-line);
  background: var(--ota-card);
  color: var(--ota-ink);
  border-radius: 8px;
  padding: 6px 9px;
  font-size: 12px;
}
.nj-ota-auth-srv-tabs {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
}
`;
    (doc.head || doc.documentElement).appendChild(st);
  }

  // =========================================================================
  // 6. 功能 1：悬浮球金色圆点提示适配器
  // =========================================================================
  function shouldShowUpdateDot() {
    return Boolean(state.hasUpdate || state.readyToReload || state.safeMode);
  }

  function syncDockIntegration() {
    if (state.cleaned) return;
    const needDot = shouldShowUpdateDot();

    // 1) 若存在诺亚悬浮坞公开注册接口，注册「在线更新」条目
    try {
      if (P.NoahDock && typeof P.NoahDock.register === 'function') {
        if (!state.dockRegistered) {
          state.dockRegistered = true;
          P.NoahDock.register(DOCK_ITEM_ID, {
            id: DOCK_ITEM_ID,
            label: '在线更新',
            icon: '⬆',
            order: 92,
            sub: () => state.safeMode
              ? '安全模式 · 点击管理'
              : (state.readyToReload
                ? '新版本已就绪 · 点击刷新'
                : (state.hasUpdate ? `发现新版本 ${state.latestVersion || ''}`.trim() : `${state.currentVersion} · 槽位 ${state.slot}`)),
            badge: () => state.safeMode ? '安全' : (state.readyToReload ? '就绪' : (state.hasUpdate ? '新' : '')),
            alert: needDot,
            onClick: () => openPanel({ userInitiated: true })
          });
        } else if (typeof P.NoahDock.refresh === 'function') {
          P.NoahDock.refresh();
        }
      }
    } catch (_) {}

    // 2) 自动探测悬浮坞主控球 / 小手机悬浮球 / 通用悬浮球入口并安全挂接或移除金色小圆点
    let matchedAny = false;
    DOCK_BADGE_SELECTORS.forEach(sel => {
      let nodes = [];
      try { nodes = Array.from(doc.querySelectorAll(sel)); } catch (_) { nodes = []; }
      nodes.forEach(host => {
        if (!host || !host.querySelector) return;
        matchedAny = true;
        const existing = host.querySelector('[data-nj-ota-dot="1"]');
        if (!needDot) {
          if (existing && existing.parentNode) existing.parentNode.removeChild(existing);
          return;
        }
        if (existing) {
          existing.classList.add('nj-ota-golddot');
          existing.classList.toggle('is-safe', state.safeMode && !state.hasUpdate && !state.readyToReload);
          existing.title = state.safeMode
            ? '在线更新处于安全模式，点击查看'
            : (state.readyToReload ? '新版本已就绪，点击刷新应用' : '发现新版本，点击打开更新面板');
          return;
        }
        try {
          const cs = P.getComputedStyle ? P.getComputedStyle(host) : null;
          if (cs && cs.position === 'static') {
            host.style.position = 'relative';
          }
        } catch (_) {}
        const dot = doc.createElement('span');
        dot.className = 'nj-ota-golddot' + (state.safeMode && !state.hasUpdate && !state.readyToReload ? ' is-safe' : '');
        dot.setAttribute('data-nj-ota-dot', '1');
        dot.setAttribute('role', 'button');
        dot.setAttribute('aria-label', '在线更新金色提示');
        dot.title = state.safeMode
          ? '在线更新处于安全模式，点击查看'
          : (state.readyToReload ? '新版本已就绪，点击刷新应用' : '发现新版本，点击打开更新面板');
        dot.addEventListener('click', ev => {
          ev.stopPropagation();
          ev.preventDefault();
          openPanel({ userInitiated: true });
        });
        host.appendChild(dot);
      });
    });
    return matchedAny;
  }

  function removeAllUpdateDots() {
    try {
      const dots = doc.querySelectorAll('[data-nj-ota-dot="1"]');
      dots.forEach(el => { if (el.parentNode) el.parentNode.removeChild(el); });
    } catch (_) {}
  }

  // =========================================================================
  // 7. 功能 2：小手机设置页版本卡挂载器
  // =========================================================================
  function buildPhoneCardHtml() {
    const modeInfo = MODE_META[state.mode] || MODE_META.notify;
    const safeLabel = state.safeMode ? '安全模式（跳过热更）' : '正常运行';
    const statusBadge = state.safeMode
      ? '安全模式'
      : (state.readyToReload ? '待刷新生效' : (state.hasUpdate ? '有新版本' : '已就绪'));
    return `
      <div class="njp-row" style="margin-bottom:2px">
        <span style="font-weight:700;color:var(--nj-ink)">🔄 在线更新 / 版本卡</span>
        <span class="njp-status-pill${state.safeMode ? '' : ' ok'}">${esc(statusBadge)}</span>
      </div>
      <div class="nj-ota-pc-grid">
        <div class="nj-ota-pc-kv">
          <span class="nj-ota-pc-k">当前版本</span>
          <span class="nj-ota-pc-v">${esc(state.currentVersion)}${state.latestVersion && state.latestVersion !== state.currentVersion ? ` → ${esc(state.latestVersion)}` : ''}</span>
        </div>
        <div class="nj-ota-pc-kv">
          <span class="nj-ota-pc-k">更新通道</span>
          <span class="nj-ota-pc-v">${esc(state.channel)}</span>
        </div>
        <div class="nj-ota-pc-kv">
          <span class="nj-ota-pc-k">活跃槽位 A/B</span>
          <span class="nj-ota-pc-v">槽位 ${esc(state.slot)}${state.prevSlot ? `（备槽 ${esc(state.prevSlot)}）` : ''}</span>
        </div>
        <div class="nj-ota-pc-kv">
          <span class="nj-ota-pc-k">安全模式 / 模式</span>
          <span class="nj-ota-pc-v">${esc(safeLabel)} · ${esc(modeInfo.short)}</span>
        </div>
      </div>
      <div class="njp-muted" style="font-size:11.5px">${esc(state.statusText)}</div>
      <div class="nj-ota-pc-acts">
        <button type="button" class="njp-btn sm pri" data-ota-pc-act="check"${state.busy ? ' disabled' : ''}>${state.busy ? '检查中…' : '检查更新'}</button>
        <button type="button" class="njp-btn sm" data-ota-pc-act="open-panel">打开更新面板</button>
        ${state.safeMode ? '<button type="button" class="njp-btn sm" data-ota-pc-act="exit-safe">退出安全模式</button>' : ''}
        ${state.readyToReload ? '<button type="button" class="njp-btn sm pri" data-ota-pc-act="reload">立即刷新</button>' : ''}
      </div>
    `;
  }

  function isPhoneSettingsActive(shell) {
    if (!shell) return false;
    const titleEl = shell.querySelector('.njp-top-title');
    if (titleEl && /设置/.test(String(titleEl.textContent || ''))) return true;
    const bodyEl = shell.querySelector('.njp-body');
    if (!bodyEl) return false;
    if (bodyEl.querySelector('details[data-njp-det="api"]')) return true;
    const backBtn = bodyEl.querySelector('[data-njp="settings-toggle"]');
    if (backBtn && /返回终端/.test(String(backBtn.textContent || ''))) return true;
    return false;
  }

  function mountPhoneSettingsCard() {
    if (state.cleaned) return false;

    // 优先尝试 P.ChordPhone 开放插件总线（若未来或当前版本暴露设置卡钩子）
    try {
      const phone = P.ChordPhone || (P.ChordHost && P.ChordHost.phone);
      if (phone && !state.phoneHookRegistered) {
        const regFn = phone.registerSettingsCard || phone.registerSettingsSection;
        if (typeof regFn === 'function') {
          state.phoneHookRegistered = true;
          regFn.call(phone, 'noah-ota-version-card', {
            title: '在线更新 / 版本卡',
            order: 15,
            render: () => `<div class="njp-card" id="${PHONE_CARD_ID}">${buildPhoneCardHtml()}</div>`
          });
        }
      }
    } catch (_) {}

    const shell = doc.getElementById('nj-phone-shell');
    if (!shell) return false;
    const bodyEl = shell.querySelector('.njp-body');
    if (!bodyEl) return false;

    const existing = doc.getElementById(PHONE_CARD_ID);
    if (!isPhoneSettingsActive(shell)) {
      if (existing && existing.parentNode) existing.parentNode.removeChild(existing);
      return false;
    }

    let card = existing;
    if (!card || card.parentNode !== bodyEl) {
      if (card && card.parentNode) card.parentNode.removeChild(card);
      card = doc.createElement('div');
      card.id = PHONE_CARD_ID;
      card.className = 'njp-card';
      card.addEventListener('click', ev => {
        const btn = ev.target && ev.target.closest ? ev.target.closest('[data-ota-pc-act]') : null;
        if (!btn) return;
        ev.stopPropagation();
        const act = btn.getAttribute('data-ota-pc-act');
        if (act === 'check') triggerCheckUpdate();
        else if (act === 'open-panel') openPanel({ userInitiated: true });
        else if (act === 'exit-safe') triggerExitSafeMode();
        else if (act === 'reload') triggerReload();
      });
      const firstRow = bodyEl.querySelector('.njp-row');
      if (firstRow && firstRow.nextSibling) {
        bodyEl.insertBefore(card, firstRow.nextSibling);
      } else {
        bodyEl.appendChild(card);
      }
    }
    card.innerHTML = buildPhoneCardHtml();
    return true;
  }

  function schedulePhoneCardSync() {
    if (state.cleaned || phoneRenderTimer) return;
    phoneRenderTimer = addManagedTimeout(() => {
      phoneRenderTimer = 0;
      mountPhoneSettingsCard();
    }, 50);
  }

  // =========================================================================
  // 8. 功能 3 / 4 / 5：自适应更新面板（PC 弹窗 / 手机 Bottom Sheet）
  // =========================================================================
  function ensurePanelDom() {
    if (backdropEl && backdropEl.isConnected) return;
    const old = doc.getElementById(BACKDROP_ID);
    if (old && old.parentNode) old.parentNode.removeChild(old);

    backdropEl = doc.createElement('div');
    backdropEl.id = BACKDROP_ID;
    backdropEl.setAttribute('role', 'dialog');
    backdropEl.setAttribute('aria-modal', 'true');
    backdropEl.setAttribute('aria-label', '诺亚在线更新面板');
    backdropEl.innerHTML = `<div class="nj-ota-sheet" data-ota-sheet="1"></div>`;
    sheetEl = backdropEl.querySelector('.nj-ota-sheet');

    backdropEl.addEventListener('click', ev => {
      if (ev.target === backdropEl) closePanel();
    });

    sheetEl.addEventListener('click', ev => {
      const btn = ev.target && ev.target.closest ? ev.target.closest('[data-ota-act]') : null;
      if (!btn) return;
      const act = btn.getAttribute('data-ota-act');
      if (act === 'close') closePanel();
      else if (act === 'check') triggerCheckUpdate();
      else if (act === 'apply') triggerApplyUpdate({ userConfirmed: true });
      else if (act === 'rollback') triggerRollback();
      else if (act === 'exit-safe') triggerExitSafeMode();
      else if (act === 'reload') triggerReload();
      else if (act === 'toggle-err') {
        state.errorExpanded = !state.errorExpanded;
        renderPanel();
      } else if (act === 'mode') {
        setMode(btn.getAttribute('data-mode'));
      } else if (act === 'toggle-backups') {
        toggleBackupsSection();
      } else if (act === 'refresh-backups') {
        state.backupsOpen = true;
        loadBackups({ keepFeedback: false });
      } else if (act === 'backup-ask') {
        const bid = btn.getAttribute('data-backup-id') || '';
        state.backupConfirmId = (state.backupConfirmId === bid) ? '' : bid;
        renderPanel();
      } else if (act === 'backup-cancel') {
        state.backupConfirmId = '';
        renderPanel();
      } else if (act === 'backup-confirm') {
        const bid = btn.getAttribute('data-backup-id') || '';
        triggerRestoreBackup(bid, { confirmed: true });
      } else if (act === 'toggle-local-import') {
        toggleLocalImportSection();
      } else if (act === 'parse-local-import') {
        parseLocalImport();
      } else if (act === 'apply-local-import') {
        triggerApplyLocalImport({ manualConfirm: true, userConfirmed: true });
      } else if (act === 'clear-local-import') {
        clearLocalImport();
      } else if (act === 'cancel-reload-countdown') {
        cancelReloadCountdown('user');
      } else if (act === 'auth-login') {
        triggerAuthLogin();
      } else if (act === 'auth-retry-popup') {
        triggerAuthRetryPopup();
      } else if (act === 'auth-logout') {
        triggerAuthLogout();
      } else if (act === 'auth-toggle-token') {
        state.authTokenOpen = !state.authTokenOpen;
        renderPanel();
      } else if (act === 'auth-save-config') {
        triggerAuthSaveConfig();
      } else if (act === 'auth-submit-token') {
        triggerAuthSubmitToken();
      } else if (act === 'auth-clear-token') {
        state.authTokenInput = '';
        state.authFeedback = null;
        renderPanel();
      } else if (act === 'jump-local-import') {
        jumpToLocalImportSection();
      }
    });

    sheetEl.addEventListener('change', ev => {
      const target = ev && ev.target;
      if (!target || !target.getAttribute) return;
      if (target.getAttribute('data-ota-local-file') === '1') {
        const f = target.files && target.files[0];
        if (f) handleLocalFileSelected(f);
      } else if (target.getAttribute('data-ota-auth-file') === '1') {
        const af = target.files && target.files[0];
        if (af) handleAuthFileSelected(af);
      }
    });

    sheetEl.addEventListener('input', ev => {
      const target = ev && ev.target;
      if (!target || !target.getAttribute) return;
      if (target.getAttribute('data-ota-local-text') === '1') {
        state.localImportText = String(target.value || '');
      } else if (target.getAttribute('data-ota-auth-token') === '1') {
        state.authTokenInput = String(target.value || '');
      } else if (target.getAttribute('data-ota-auth-client-id') === '1') {
        state.authClientIdInput = String(target.value || '');
      } else if (target.getAttribute('data-ota-auth-oauth-url') === '1') {
        state.authOauthUrlInput = String(target.value || '');
      }
    });

    sheetEl.addEventListener('toggle', ev => {
      const target = ev && ev.target;
      if (!target || !target.getAttribute) return;
      if (target.getAttribute('data-role') === 'auth-advanced-details') {
        state.authTokenOpen = Boolean(target.open);
      }
    }, true);

    // 移动端 Bottom Sheet 触摸下滑关闭
    sheetEl.addEventListener('touchstart', ev => {
      if (!state.isMobileSheet || !ev.touches || ev.touches.length !== 1) return;
      const body = sheetEl.querySelector('.nj-ota-body');
      const onHandle = Boolean(ev.target && ev.target.closest && ev.target.closest('.nj-ota-drag-zone, .nj-ota-hd'));
      if (!onHandle && body && body.scrollTop > 2) return;
      touchDrag = {
        startY: ev.touches[0].clientY,
        curY: ev.touches[0].clientY,
        startAt: Date.now(),
        moved: false
      };
      sheetEl.classList.add('is-dragging');
    }, { passive: true });

    sheetEl.addEventListener('touchmove', ev => {
      if (!touchDrag || !ev.touches || ev.touches.length !== 1) return;
      const dy = ev.touches[0].clientY - touchDrag.startY;
      if (dy <= 0) {
        sheetEl.style.transform = '';
        return;
      }
      touchDrag.curY = ev.touches[0].clientY;
      touchDrag.moved = true;
      sheetEl.style.transform = `translateY(${Math.round(dy)}px)`;
    }, { passive: true });

    const finishTouchDrag = () => {
      if (!touchDrag) return;
      const dy = touchDrag.curY - touchDrag.startY;
      const dt = Math.max(1, Date.now() - touchDrag.startAt);
      const velocity = dy / dt;
      sheetEl.classList.remove('is-dragging');
      sheetEl.style.transform = '';
      const shouldClose = touchDrag.moved && (dy >= 72 || (dy >= 32 && velocity > 0.45));
      touchDrag = null;
      if (shouldClose) closePanel();
    };
    sheetEl.addEventListener('touchend', finishTouchDrag, { passive: true });
    sheetEl.addEventListener('touchcancel', finishTouchDrag, { passive: true });

    doc.body.appendChild(backdropEl);
  }

  function renderPanel() {
    if (!backdropEl || !sheetEl) return;
    state.isMobileSheet = computeIsMobileSheet();
    backdropEl.setAttribute('data-layout', state.isMobileSheet ? 'sheet' : 'modal');
    backdropEl.setAttribute('data-theme', detectDarkTheme() ? 'dark' : 'light');
    backdropEl.classList.toggle('is-open', state.panelOpen);

    if (!state.panelOpen) return;

    const stepsHtml = STEPS.map(s => {
      let cls = 'nj-ota-step';
      let mark = String(s.id);
      if (state.stepState === 'error' && state.step === s.id) {
        cls += ' is-error';
        mark = '!';
      } else if (state.step > s.id || (state.step === s.id && state.stepState === 'done')) {
        cls += ' is-done';
        mark = '✓';
      } else if (state.step === s.id && state.stepState === 'running') {
        cls += ' is-active';
      }
      return `<div class="${cls}"><span class="nj-ota-step-dot">${mark}</span><span>${esc(s.label)}</span></div>`;
    }).join('');

    const barCls = state.stepState === 'error'
      ? 'nj-ota-bar-fill is-error'
      : (state.stepState === 'done' && state.progressPct >= 100 ? 'nj-ota-bar-fill is-done' : 'nj-ota-bar-fill');

    const errHtml = state.errorInfo ? `
      <div class="nj-ota-err-box">
        <div class="nj-ota-err-hd">
          <span>⚠ ${esc(state.errorInfo.friendlyTitle || `${state.errorInfo.stage}失败（${state.errorInfo.code}）`)}</span>
          <button type="button" class="nj-ota-btn sm" data-ota-act="toggle-err">${state.errorExpanded ? '收起详情' : '错误详情'}</button>
        </div>
        <div>${esc(state.errorInfo.message)}</div>
        ${state.errorExpanded ? `<pre class="nj-ota-err-pre">${esc([
          `时间: ${state.errorInfo.time}`,
          `阶段: ${state.errorInfo.stage}`,
          `错误码: ${state.errorInfo.code}`,
          state.errorInfo.rawMessage && state.errorInfo.rawMessage !== state.errorInfo.message ? `原始信息: ${state.errorInfo.rawMessage}` : '',
          state.errorInfo.detail ? `详情: ${state.errorInfo.detail}` : ''
        ].filter(Boolean).join('\n'))}</pre>` : ''}
      </div>
    ` : '';

    const modesHtml = VALID_MODES.map(m => {
      const info = MODE_META[m];
      const on = state.mode === m;
      return `
        <button type="button" class="nj-ota-mode-btn${on ? ' is-on' : ''}" data-ota-act="mode" data-mode="${m}" aria-pressed="${on ? 'true' : 'false'}">
          <span class="nj-ota-mode-top">
            <span>${esc(info.label)}</span>
            <span class="nj-ota-pill${on ? ' pri' : ''}">${on ? '当前模式' : '切换'}</span>
          </span>
          <span class="nj-ota-mode-desc">${esc(info.desc)}</span>
        </button>
      `;
    }).join('');

    const aiGenerating = isAiGeneratingNow();
    const cap = probeAdapterCapabilities();
    const writeBlocked = Boolean(cap && cap.writeBlocked);
    const notesList = (Array.isArray(state.changelogItems) && state.changelogItems.length)
      ? state.changelogItems.slice(0, 8)
      : [];

    const notesBodyHtml = notesList.length
      ? `<ul class="nj-ota-notes-list">${notesList.map(item => `<li>${esc(item)}</li>`).join('')}</ul>`
      : `<div class="nj-ota-notes-empty">${esc(
        (state.hasUpdate || state.readyToReload)
          ? '暂未附带详细更新条目：本次包含常规功能优化与问题修复，请核对版本与下方安全门控状态后点击「确认更新」。'
          : '暂无待展示的新版本更新说明；点击下方「检查更新」后，将自动列出本次更新的大白话内容清单。'
      )}</div>`;

    const notesHtml = `
      <div class="nj-ota-sec" data-ota-section="changelog">
        <div class="nj-ota-sec-hd">
          <span>本次更新内容（大白话）</span>
          <span class="nj-ota-pill${notesList.length ? ' pri' : ''}">${notesList.length ? `共 ${notesList.length} 条` : '等待拉取'}</span>
        </div>
        ${notesBodyHtml}
      </div>
    `;

    const legacyAutoHtml = state.legacyAutoNotice ? `
      <div class="nj-ota-legacy-banner" data-ota-banner="legacy-auto">
        <span>ℹ️</span>
        <span><strong>${esc(LEGACY_AUTO_NOTICE_TEXT)}</strong>。系统已自动切换为手动确认模式，请核对本次更新内容后点击下方「确认更新」按钮应用更新。</span>
      </div>
    ` : (state.mode === 'auto' ? `
      <div class="nj-ota-legacy-banner" data-ota-banner="auto-gate">
        <span>ℹ️</span>
        <span>当前处于「仅自动检查提示」模式：后台仅检测并亮起金色提示点，<strong>应用前仍需点击「确认更新」按钮</strong>。</span>
      </div>
    ` : '');

    const capStatusCls = cap && cap.detected
      ? (cap.status === 'missing' ? 'is-missing' : (cap.writeBlocked ? 'is-degraded' : 'is-ok'))
      : '';
    const capStatusBadge = !cap || !cap.detected
      ? '<span class="nj-ota-pill">未挂载适配器</span>'
      : (cap.writeBlocked
        ? '<span class="nj-ota-pill warn">已降级 · 禁用强制写入</span>'
        : '<span class="nj-ota-pill ok">接口完整</span>');
    const capVersionBadge = cap && cap.thVersion
      ? `<span class="nj-ota-pill pri">TH ${esc(cap.thVersion)}</span>`
      : '';
    const capTags = [];
    if (cap && cap.detected) {
      cap.availableList.forEach(name => capTags.push(`<span class="nj-ota-pill ok">可用：${esc(name)}</span>`));
      cap.degradedList.forEach(name => capTags.push(`<span class="nj-ota-pill warn">降级：${esc(name)}</span>`));
      cap.missingList.forEach(name => capTags.push(`<span class="nj-ota-pill err">缺失：${esc(name)}</span>`));
    }
    const capHtml = `
      <div class="nj-ota-cap-banner ${capStatusCls}" data-ota-banner="th-api-gate">
        <div class="nj-ota-cap-hd">
          <span>🔌 TH API 版本与接口门控</span>
          <span style="display:inline-flex;gap:5px;flex-wrap:wrap">${capVersionBadge}${capStatusBadge}</span>
        </div>
        ${capTags.length ? `<div class="nj-ota-cap-tags">${capTags.join('')}</div>` : ''}
        <div class="nj-ota-cap-reason">${esc((cap && cap.reason) || '未检测到 TH 适配器（P.NoahOTAAdapter），将以基础槽位模式运行。')}</div>
      </div>
    `;

    const guardHtml = aiGenerating ? `
      <div class="nj-ota-guard-banner">
        ⏳ 检测到 AI 正在生成回复或流式输出：已自动暂停弹窗打断与页面刷新，请等本轮输出结束后再刷新应用。
      </div>
    ` : '';

    const applyDisabled = state.busy || writeBlocked;
    const applyBtnLabel = writeBlocked
      ? '接口降级 · 已禁用写入'
      : '确认更新';
    const applyBtnTitle = writeBlocked
      ? ((cap && cap.reason) || 'TH API 接口处于降级状态，为保护存档已禁用强制写入')
      : '点击确认后才开始下载并应用本次更新';

    const backupFeedbackHtml = state.backupFeedback ? `
      <div class="nj-ota-backup-fb is-${esc(state.backupFeedback.kind || 'info')}" data-ota-backup-feedback="${esc(state.backupFeedback.kind || 'info')}">
        ${esc(state.backupFeedback.message)}
      </div>
    ` : '';

    const backupItemsHtml = state.backupsLoading
      ? '<div class="nj-ota-notes-empty">正在读取本地老存档快照列表…</div>'
      : (state.backups.length
        ? `<div class="nj-ota-backup-list">${state.backups.map((bk, idx) => {
          const bid = String(bk.id || '');
          const isConfirming = state.backupConfirmId === bid;
          const isRestoring = state.backupsRestoringId === bid;
          const sizeLabel = formatBackupSize(bk.size);
          const metaParts = [
            bk.version ? `版本 ${bk.version}` : '',
            humanizeBackupReason(bk.reason),
            sizeLabel
          ].filter(Boolean);
          return `
            <div class="nj-ota-backup-item" data-backup-item="${esc(bid)}">
              <div class="nj-ota-backup-row">
                <div class="nj-ota-backup-info">
                  <span class="nj-ota-backup-title">#${idx + 1} · ${esc(formatDateTime(bk.ts))}</span>
                  <span class="nj-ota-backup-meta">${metaParts.map(p => `<span>${esc(p)}</span>`).join('')}</span>
                </div>
                <button type="button" class="nj-ota-btn sm ${isConfirming ? 'warn' : ''}" data-ota-act="backup-ask" data-backup-id="${esc(bid)}"${state.busy || Boolean(state.backupsRestoringId) ? ' disabled' : ''}>${isRestoring ? '恢复中…' : (isConfirming ? '待确认' : '恢复此快照')}</button>
              </div>
              ${isConfirming ? `
                <div class="nj-ota-backup-confirm" data-ota-backup-confirm="${esc(bid)}">
                  <span>⚠️ 二次确认：确定要将存档变量恢复到 <strong>${esc(formatDateTime(bk.ts))}</strong> 这份快照吗？（聊天记录与自定义世界书/正则不会被删改）</span>
                  <div class="nj-ota-backup-confirm-acts">
                    <button type="button" class="nj-ota-btn sm" data-ota-act="backup-cancel">取消</button>
                    <button type="button" class="nj-ota-btn sm warn" data-ota-act="backup-confirm" data-backup-id="${esc(bid)}">确认恢复</button>
                  </div>
                </div>
              ` : ''}
            </div>
          `;
        }).join('')}</div>`
        : (!state.backupFeedback
          ? '<div class="nj-ota-notes-empty">暂无可恢复的老存档快照（执行在线更新前会自动保存最多 3 份历史快照）。</div>'
          : ''));

    const backupsSectionHtml = `
      <div class="nj-ota-sec" data-ota-section="backups">
        <div class="nj-ota-sec-hd">
          <span>🗂️ 老存档快照恢复</span>
          <span style="display:inline-flex;align-items:center;gap:6px">
            <span class="nj-ota-pill${state.backups.length ? ' pri' : ''}">${state.backupsLoading ? '读取中…' : (state.backupsOpen ? `共 ${state.backups.length} 份` : '最多 3 份')}</span>
            ${state.backupsOpen ? `<button type="button" class="nj-ota-btn sm" data-ota-act="refresh-backups"${state.backupsLoading || Boolean(state.backupsRestoringId) ? ' disabled' : ''}>刷新</button>` : ''}
            <button type="button" class="nj-ota-btn sm" data-ota-act="toggle-backups">${state.backupsOpen ? '收起' : '查看列表'}</button>
          </span>
        </div>
        ${state.backupsOpen ? `${backupFeedbackHtml}${backupItemsHtml}` : '<div class="nj-ota-status-line">更新前会自动备份最多 3 份老存档快照；如更新后变量异常，可随时展开列表一键恢复。</div>'}
      </div>
    `;

    const localImportFeedbackHtml = state.localImportFeedback ? `
      <div class="nj-ota-backup-fb is-${esc(state.localImportFeedback.kind || 'info')}" data-ota-local-feedback="${esc(state.localImportFeedback.kind || 'info')}">
        ${esc(state.localImportFeedback.message)}
      </div>
    ` : '';

    const localPreview = state.localImportPreview;
    const localImportPreviewHtml = (localPreview && localPreview.ok) ? `
      <div class="nj-ota-local-preview" data-ota-local-preview="1">
        <div class="nj-ota-local-preview-grid">
          <div class="nj-ota-local-preview-kv">
            <span class="nj-ota-meta-k">识别格式</span>
            <span class="nj-ota-meta-v">${esc(localPreview.formatLabel)}</span>
          </div>
          <div class="nj-ota-local-preview-kv">
            <span class="nj-ota-meta-k">版本 / 名称</span>
            <span class="nj-ota-meta-v">${esc(localPreview.version)}${localPreview.name ? ` · ${esc(localPreview.name)}` : ''}</span>
          </div>
          <div class="nj-ota-local-preview-kv">
            <span class="nj-ota-meta-k">世界书条数</span>
            <span class="nj-ota-meta-v">${esc(String(localPreview.worldbookCount))} 条</span>
          </div>
          <div class="nj-ota-local-preview-kv">
            <span class="nj-ota-meta-k">正则条数</span>
            <span class="nj-ota-meta-v">${esc(String(localPreview.regexCount))} 条</span>
          </div>
        </div>
        ${Array.isArray(localPreview.changelog) && localPreview.changelog.length ? `<ul class="nj-ota-notes-list">${localPreview.changelog.map(line => `<li>${esc(line)}</li>`).join('')}</ul>` : ''}
        <div class="nj-ota-status-line">🛡️ ${esc(localPreview.safeNote)}</div>
      </div>
    ` : '';

    const localApplyDisabled = state.busy || state.localImportBusy || writeBlocked || !(localPreview && localPreview.ok);
    const localApplyLabel = writeBlocked
      ? '接口降级 · 已禁用写入'
      : (state.localImportBusy ? '处理中…' : '确认无损合入');

    const localImportSectionHtml = `
      <div class="nj-ota-sec" data-ota-section="local-import">
        <div class="nj-ota-sec-hd">
          <span>📦 本地 .png / 粘贴 JSON 无损更新</span>
          <span style="display:inline-flex;align-items:center;gap:6px">
            <span class="nj-ota-pill${localPreview && localPreview.ok ? ' ok' : ''}">${state.localImportBusy ? '处理中…' : (localPreview && localPreview.ok ? '已预览就绪' : '离线无损')}</span>
            <button type="button" class="nj-ota-btn sm" data-ota-act="toggle-local-import">${state.localImportOpen ? '收起' : '展开导入'}</button>
          </span>
        </div>
        ${state.localImportOpen ? `
          <div class="nj-ota-local-file-row">
            <input type="file" class="nj-ota-local-file-input" accept=".png,.json,image/png,application/json" data-ota-local-file="1"${state.busy || state.localImportBusy ? ' disabled' : ''} />
            ${state.localImportFileName ? `<span class="nj-ota-pill pri">已选：${esc(state.localImportFileName)}${state.localImportFileSize ? ` (${esc(formatBackupSize(state.localImportFileSize))})` : ''}</span>` : ''}
          </div>
          <textarea class="nj-ota-local-textarea" data-ota-local-text="1" placeholder="或直接粘贴角色卡 JSON / 独立世界书 JSON / 独立正则 JSON / OTA 更新包 JSON…"${state.busy || state.localImportBusy ? ' disabled' : ''}>${esc(state.localImportText)}</textarea>
          ${localImportFeedbackHtml}
          ${localImportPreviewHtml}
          <div class="nj-ota-actions">
            <button type="button" class="nj-ota-btn" data-ota-act="parse-local-import"${state.busy || state.localImportBusy ? ' disabled' : ''}>${state.localImportBusy ? '解析中…' : '解析预览'}</button>
            <button type="button" class="nj-ota-btn ${writeBlocked ? 'warn' : 'pri'}" data-ota-act="apply-local-import" data-ota-write-blocked="${writeBlocked ? '1' : '0'}" title="${esc(applyBtnTitle)}"${localApplyDisabled ? ' disabled' : ''}>${esc(localApplyLabel)}</button>
            <button type="button" class="nj-ota-btn sm" data-ota-act="clear-local-import"${state.busy || state.localImportBusy ? ' disabled' : ''}>清空</button>
          </div>
        ` : '<div class="nj-ota-status-line">支持选择本地角色卡 .png / .json 或粘贴 JSON，先解析预览再无损合入，绝不破坏当前存档与聊天记录。</div>'}
      </div>
    `;

    const reloadCountdownHtml = (state.readyToReload && state.reloadCountdownActive && !aiGenerating) ? `
      <div class="nj-ota-countdown-banner" data-ota-banner="reload-countdown">
        <span>✅ 更新已就绪，<strong data-ota-countdown-text="1">${esc(formatCountdownSec(state.reloadCountdownMs))}s 后自动刷新应用…</strong></span>
        <span class="nj-ota-countdown-acts">
          <button type="button" class="nj-ota-btn sm" data-ota-act="cancel-reload-countdown">取消自动刷新</button>
          <button type="button" class="nj-ota-btn sm ok" data-ota-act="reload">立即刷新</button>
        </span>
      </div>
    ` : '';

    const authInfo = readCommunityAuthState();
    const dcSrv = authInfo.servers.dc;
    loadAuthConfigDraft('dc', false);
    const authLoggedIn = Boolean(authInfo.authorized || dcSrv.verified);
    const authDisplayAccount = dcSrv.account || (authInfo.servers.ln && authInfo.servers.ln.account) || '';
    const authStatusPill = !authInfo.mounted
      ? '<span class="nj-ota-pill">未加载验证模块</span>'
      : (authLoggedIn
        ? '<span class="nj-ota-pill ok">已登录</span>'
        : (dcSrv.expired ? '<span class="nj-ota-pill warn">已过期</span>' : '<span class="nj-ota-pill warn">未登录 · 在线更新受限</span>'));
    const authCardMeta = authLoggedIn
      ? [authDisplayAccount ? `账号：${authDisplayAccount}` : 'Discord 验证已通过', dcSrv.expiresAt ? `有效至 ${formatDateTime(dcSrv.expiresAt)}` : ''].filter(Boolean).join(' · ')
      : (dcSrv.expired ? '原登录状态已过期，请重新点击下方按钮登录 Discord' : '登录后即可在线检查与拉取最新热更包');
    const authRetryPopupBtnHtml = (state.authPendingUrl && state.authPendingUrl.blocked === true && state.authPendingUrl.url && /^https?:\/\//i.test(state.authPendingUrl.url))
      ? '<button type="button" class="nj-ota-btn sm" data-ota-act="auth-retry-popup">重新弹出 Discord 授权窗口</button>'
      : '';
    const authFeedbackHtml = state.authFeedback ? `
      <div class="nj-ota-backup-fb is-${esc(state.authFeedback.kind || 'info')}" data-ota-auth-feedback="${esc(state.authFeedback.kind || 'info')}">
        ${esc(state.authFeedback.message)}
      </div>
    ` : '';
    const authGuidanceHtml = (authInfo.mounted && !authLoggedIn && state.authGuidanceVisible) ? `
      <div class="nj-ota-auth-guide" data-ota-banner="auth-guidance">
        <div>🔒 <strong>需要 Discord 登录：</strong>在线检查与拉取更新需先完成 Discord 账号登录。若当前处于离线环境，可直接使用下方本地更新包无损导入（无需登录）。</div>
        <div class="nj-ota-actions">
          <button type="button" class="nj-ota-btn sm pri" data-ota-act="auth-login">使用 Discord 登录</button>
          <button type="button" class="nj-ota-btn sm" data-ota-act="jump-local-import">跳转本地更新包导入</button>
        </div>
      </div>
    ` : '';
    const authAdvancedDetailsHtml = `
      <details class="nj-ota-auth-advanced" data-role="auth-advanced-details"${state.authTokenOpen ? ' open' : ''}>
        <summary>手动粘贴回调链接兜底与 OAuth 配置</summary>
        <div class="nj-ota-auth-advanced-body" data-ota-auth-token-box="1">
          <div class="nj-ota-auth-cfg-grid">
            <input type="text" class="nj-ota-auth-input" data-ota-auth-client-id="1" placeholder="Discord Client ID（可选）" value="${esc(state.authClientIdInput)}"${!authInfo.mounted ? ' disabled' : ''} />
            <input type="text" class="nj-ota-auth-input" data-ota-auth-oauth-url="1" placeholder="OAuth URL（https://...，可选）" value="${esc(state.authOauthUrlInput)}"${!authInfo.mounted ? ' disabled' : ''} />
          </div>
          <div class="nj-ota-actions">
            <button type="button" class="nj-ota-btn sm" data-ota-act="auth-save-config"${!authInfo.mounted ? ' disabled' : ''}>保存 OAuth 配置</button>
          </div>
          <div class="nj-ota-auth-token-box">
            <div class="nj-ota-local-file-row">
              <input type="file" class="nj-ota-local-file-input" accept=".json,.txt,application/json,text/plain" data-ota-auth-file="1"${!authInfo.mounted ? ' disabled' : ''} />
            </div>
            <textarea class="nj-ota-local-textarea" data-ota-auth-token="1" placeholder="手动粘贴 Discord OAuth 回调链接（#access_token=... / ?token=...）、Token 或凭证 JSON…"${!authInfo.mounted ? ' disabled' : ''}>${esc(state.authTokenInput)}</textarea>
            <div class="nj-ota-actions">
              <button type="button" class="nj-ota-btn sm pri" data-ota-act="auth-submit-token"${!authInfo.mounted ? ' disabled' : ''}>验证并登录</button>
              <button type="button" class="nj-ota-btn sm" data-ota-act="auth-clear-token">清空</button>
            </div>
          </div>
        </div>
      </details>
    `;
    const communityAuthSectionHtml = `
      <div class="nj-ota-sec" data-ota-section="community-auth" data-role="auth-card">
        <div class="nj-ota-sec-hd">
          <span>🔐 Discord 账号登录</span>
          ${authStatusPill}
        </div>
        ${authGuidanceHtml}
        <div class="nj-ota-auth-card${authLoggedIn ? ' is-ok' : ''}" data-ota-auth-server="dc">
          <div class="nj-ota-auth-card-hd">
            <span>${authLoggedIn ? esc(authDisplayAccount || 'Discord 已登录') : 'Discord 社区账号'}</span>
            ${authLoggedIn ? '<span class="nj-ota-pill ok">已验证</span>' : '<span class="nj-ota-pill">未登录</span>'}
          </div>
          <div class="nj-ota-auth-card-meta">${esc(authCardMeta)}</div>
          <div class="nj-ota-actions">
            ${authLoggedIn
              ? '<button type="button" class="nj-ota-btn sm" data-ota-act="auth-logout">退出登录</button>'
              : `<button type="button" class="nj-ota-btn sm pri" data-ota-act="auth-login"${!authInfo.mounted ? ' disabled' : ''}>使用 Discord 登录</button>`}
            ${authRetryPopupBtnHtml}
          </div>
        </div>
        ${authFeedbackHtml}
        ${authAdvancedDetailsHtml}
      </div>
    `;

    sheetEl.innerHTML = `
      <div class="nj-ota-drag-zone" aria-hidden="true"><span class="nj-ota-drag-bar"></span></div>
      <div class="nj-ota-hd">
        <div class="nj-ota-title">
          <span>⬆ 诺亚在线更新</span>
          ${state.safeMode ? '<span class="nj-ota-pill warn">安全模式</span>' : '<span class="nj-ota-pill ok">正常</span>'}
        </div>
        <button type="button" class="nj-ota-close" data-ota-act="close" title="关闭面板" aria-label="关闭面板">✕</button>
      </div>
      <div class="nj-ota-body">
        ${legacyAutoHtml}
        <div class="nj-ota-safe-banner" data-ota-banner="save-guarantee">
          <span>🛡️</span>
          <span><strong>安全保障：</strong>${esc(SAFE_MERGE_GUARANTEE_TEXT)}</span>
        </div>
        ${capHtml}
        ${guardHtml}
        ${reloadCountdownHtml}
        ${communityAuthSectionHtml}
        <div class="nj-ota-meta-grid">
          <div class="nj-ota-meta-item">
            <span class="nj-ota-meta-k">当前版本 / 目标版本</span>
            <span class="nj-ota-meta-v">${esc(state.currentVersion)}${state.latestVersion && state.latestVersion !== state.currentVersion ? `<span class="nj-ota-pill pri">→ ${esc(state.latestVersion)}</span>` : ''}</span>
          </div>
          <div class="nj-ota-meta-item">
            <span class="nj-ota-meta-k">通道 / 活跃槽位</span>
            <span class="nj-ota-meta-v">${esc(state.channel)} · 槽位 ${esc(state.slot)}${state.prevSlot ? `（备槽 ${esc(state.prevSlot)}）` : ''}</span>
          </div>
        </div>

        ${notesHtml}

        <div class="nj-ota-sec">
          <div class="nj-ota-sec-hd">
            <span>更新进度</span>
            <span class="nj-ota-pill${state.stepState === 'error' ? ' err' : (state.readyToReload ? ' ok' : '')}">${state.progressPct}%</span>
          </div>
          <div class="nj-ota-steps">${stepsHtml}</div>
          <div class="nj-ota-bar-track"><div class="${barCls}" style="width:${state.progressPct}%"></div></div>
          <div class="nj-ota-status-line">${esc(state.statusText)}</div>
          <div class="nj-ota-status-line" data-ota-hint="incremental-skip">⚡ ${esc(formatIncrementalCountText())}</div>
          ${errHtml}
        </div>

        <div class="nj-ota-sec">
          <div class="nj-ota-sec-hd">
            <span>更新策略（手动确认门控）</span>
            <span class="nj-ota-pill">${esc((MODE_META[state.mode] || MODE_META.notify).short)}</span>
          </div>
          <div class="nj-ota-modes">${modesHtml}</div>
        </div>

        ${localImportSectionHtml}

        ${backupsSectionHtml}

        <div class="nj-ota-actions">
          <button type="button" class="nj-ota-btn pri" data-ota-act="check"${state.busy ? ' disabled' : ''}>${state.busy ? '处理中…' : '检查更新'}</button>
          ${state.hasUpdate && !state.readyToReload ? `<button type="button" class="nj-ota-btn ${writeBlocked ? 'warn' : 'pri'}" data-ota-act="apply" data-ota-write-blocked="${writeBlocked ? '1' : '0'}" title="${esc(applyBtnTitle)}"${applyDisabled ? ' disabled' : ''}>${esc(applyBtnLabel)}</button>` : ''}
          ${state.readyToReload ? `<button type="button" class="nj-ota-btn ok" data-ota-act="reload"${aiGenerating ? ' disabled' : ''}>${aiGenerating ? 'AI 输出中，暂不可刷新' : '刷新应用新版本'}</button>` : ''}
          <button type="button" class="nj-ota-btn" data-ota-act="toggle-backups"${state.busy ? ' disabled' : ''}>${state.backupsOpen ? '收起快照恢复' : '老存档快照恢复'}</button>
          <button type="button" class="nj-ota-btn" data-ota-act="rollback"${state.busy ? ' disabled' : ''}>一键回滚</button>
          ${state.safeMode ? '<button type="button" class="nj-ota-btn warn" data-ota-act="exit-safe">退出安全模式</button>' : ''}
        </div>
      </div>
    `;
  }

  function openPanel(opts) {
    if (state.cleaned) return false;
    const o = (opts && typeof opts === 'object') ? opts : {};
    const userInitiated = Boolean(o.userInitiated);
    // 战斗/剧场全屏静默或 AI 生成/流式输出期间：非用户主动点击时绝不弹窗打断（只亮金色小圆点）
    if (!userInitiated && shouldSuppressPopup()) {
      state.deferredReloadPrompt = true;
      syncDockIntegration();
      return false;
    }
    probeAdapterCapabilities();
    bindCommunityAuth();
    syncCommunityAuthState();
    if (!o.skipPull) pullCoreState();
    ensurePanelDom();
    state.panelOpen = true;
    state.backupConfirmId = '';
    renderPanel();
    if (state.backupsOpen) loadBackups({ keepFeedback: true });
    return true;
  }

  function openUpdateModal(opts) {
    if (state.cleaned) return false;
    const o = (opts && typeof opts === 'object') ? opts : {};
    const userInitiated = o.userInitiated !== undefined ? Boolean(o.userInitiated) : true;
    if (o.cardId) state.cardId = String(o.cardId);
    if (o.assetId) state.assetId = String(o.assetId);
    if (o.manifest && typeof o.manifest === 'object') {
      const m = o.manifest;
      applyCoreSnapshot({
        cardId: o.cardId || m.cardId,
        latestVersion: m.version || m.latestVersion || o.latestVersion,
        channel: m.channel || o.channel,
        manifest: m,
        assets: Array.isArray(o.assets) ? o.assets : (Array.isArray(m.assets) ? m.assets : undefined),
        updates: Array.isArray(o.updates) ? o.updates : (Array.isArray(m.updates) ? m.updates : undefined),
        hasUpdate: o.hasUpdate !== undefined ? Boolean(o.hasUpdate) : true
      });
    }
    if (o.changelog !== undefined) {
      const parsed = parsePlainChangelog(o.changelog);
      if (parsed.length) {
        state.changelogItems = parsed;
        state.changelog = parsed.join('\n');
      }
    }
    if (o.latestVersion) state.latestVersion = String(o.latestVersion);
    if (o.currentVersion) state.currentVersion = String(o.currentVersion);
    if (typeof o.hasUpdate === 'boolean') {
      state.hasUpdate = o.hasUpdate;
    } else if (o.manifest || o.changelog || o.latestVersion) {
      state.hasUpdate = true;
    }
    return openPanel({ userInitiated, skipPull: Boolean(o.manifest || o.changelog) });
  }

  function closePanel() {
    stopAuthClipboardWatch();
    if (state.reloadCountdownActive) {
      cancelReloadCountdown('user');
    }
    if (!state.panelOpen) return;
    state.panelOpen = false;
    renderPanel();
  }

  function togglePanel(opts) {
    if (state.panelOpen) closePanel();
    else openPanel(opts || { userInitiated: true });
  }

  // =========================================================================
  // 9. 功能 6：轻量非阻塞刷新提示条（Toast / Banner）
  // =========================================================================
  function renderToastBanner() {
    if (state.cleaned) return;
    // 全屏战斗/剧场或 AI 生成/流式输出期间绝不弹出刷新提示条，并立即暂停倒计时（只保留悬浮球金色小圆点）
    if (shouldSuppressPopup()) {
      if (state.reloadCountdownActive) {
        cancelReloadCountdown('guard-silent');
      }
      if (state.readyToReload && !state.toastDismissed) state.deferredReloadPrompt = true;
      if (toastEl) toastEl.classList.remove('is-show');
      return;
    }
    const show = Boolean(state.readyToReload && !state.toastDismissed);
    if (!show) {
      if (toastEl) toastEl.classList.remove('is-show');
      return;
    }
    if (!toastEl || !toastEl.isConnected) {
      const old = doc.getElementById(TOAST_ID);
      if (old && old.parentNode) old.parentNode.removeChild(old);
      toastEl = doc.createElement('div');
      toastEl.id = TOAST_ID;
      toastEl.setAttribute('role', 'status');
      toastEl.setAttribute('aria-live', 'polite');
      toastEl.innerHTML = `
        <span class="nj-ota-toast-msg">新版本已就绪，点击刷新应用</span>
        <button type="button" class="nj-ota-toast-cancel is-hidden" data-ota-toast="cancel-countdown">取消自动刷新</button>
        <button type="button" class="nj-ota-toast-act" data-ota-toast="reload">立即刷新</button>
        <button type="button" class="nj-ota-toast-x" data-ota-toast="dismiss" title="稍后刷新" aria-label="稍后刷新">✕</button>
      `;
      toastEl.addEventListener('click', ev => {
        const btn = ev.target && ev.target.closest ? ev.target.closest('[data-ota-toast]') : null;
        if (!btn) return;
        const act = btn.getAttribute('data-ota-toast');
        if (act === 'reload') triggerReload();
        else if (act === 'cancel-countdown') {
          cancelReloadCountdown('user');
        } else if (act === 'dismiss') {
          cancelReloadCountdown('silent');
          state.toastDismissed = true;
          renderToastBanner();
        }
      });
      doc.body.appendChild(toastEl);
    }
    const msgEl = toastEl.querySelector('.nj-ota-toast-msg');
    const cancelBtn = toastEl.querySelector('.nj-ota-toast-cancel');
    if (cancelBtn) {
      cancelBtn.classList.toggle('is-hidden', !state.reloadCountdownActive);
    }
    if (msgEl) {
      if (state.reloadCountdownActive) {
        msgEl.textContent = `${formatCountdownSec(state.reloadCountdownMs)}s 后自动刷新应用…`;
      } else {
        msgEl.textContent = state.latestVersion
          ? `新版本 ${state.latestVersion} 已就绪，点击刷新应用`
          : '新版本已就绪，点击刷新应用';
      }
    }
    toastEl.classList.add('is-show');
  }

  function refreshAllViews() {
    if (state.cleaned) return;
    syncDockIntegration();
    mountPhoneSettingsCard();
    if (state.panelOpen) renderPanel();
    renderToastBanner();
  }

  // =========================================================================
  // 10. 容器延迟监听与视口自适应
  // =========================================================================
  function startObservers() {
    if (typeof MutationObserver !== 'function' || !doc.body) return;
    try {
      const mo = new MutationObserver(muts => {
        if (state.cleaned) return;
        let needPhone = false;
        let needDock = false;
        let needToastCheck = false;
        for (let i = 0; i < muts.length; i++) {
          const t = muts[i].target;
          if (!t) continue;
          const id = t.id || '';
          const cls = typeof t.className === 'string' ? t.className : '';
          if (id === 'nj-phone-shell' || cls.indexOf('njp-') >= 0) needPhone = true;
          if (id === 'nj-dock-root' || id === 'nj-phone-fab' || cls.indexOf('njd-') >= 0) needDock = true;
          if (id === 'nj-theater-overlay' || id === 'nj-battle-overlay' || id === 'mes_stop') needToastCheck = true;
          if (t === doc.body && muts[i].addedNodes && muts[i].addedNodes.length) {
            for (let j = 0; j < muts[i].addedNodes.length; j++) {
              const n = muts[i].addedNodes[j];
              if (n && n.id === 'nj-phone-shell') needPhone = true;
              if (n && (n.id === 'nj-dock-root' || n.id === 'nj-phone-fab' || n.id === 'chord-game-dock')) needDock = true;
              if (n && (n.id === 'nj-theater-overlay' || n.id === 'nj-battle-overlay')) needToastCheck = true;
            }
          }
          if (t === doc.body && muts[i].removedNodes && muts[i].removedNodes.length) {
            for (let j = 0; j < muts[i].removedNodes.length; j++) {
              const n = muts[i].removedNodes[j];
              if (n && (n.id === 'nj-theater-overlay' || n.id === 'nj-battle-overlay')) needToastCheck = true;
            }
          }
        }
        if (needPhone) schedulePhoneCardSync();
        if (needDock) syncDockIntegration();
        if (needToastCheck) renderToastBanner();
      });
      mo.observe(doc.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'style'] });
      observers.push(mo);
    } catch (_) {}
  }

  function onViewportResize() {
    if (state.cleaned || !state.panelOpen) return;
    const nextMobile = computeIsMobileSheet();
    if (nextMobile !== state.isMobileSheet) renderPanel();
  }

  function onDocKeydown(ev) {
    if (state.panelOpen && ev && ev.key === 'Escape') {
      closePanel();
    }
  }

  function onDocClick(ev) {
    if (state.cleaned) return;
    const t = ev && ev.target && ev.target.closest ? ev.target.closest('[data-njp="settings-toggle"]') : null;
    if (t) schedulePhoneCardSync();
  }

  // =========================================================================
  // 11. 公开 UI 句柄（window.top.NoahOTAUI / P.NoahOTAUI / P.NoahOTA.ui）与幂等清理
  // =========================================================================
  function getState() {
    const cap = state.capabilities || probeAdapterCapabilities();
    return {
      version: UI_VERSION,
      cleaned: state.cleaned,
      panelOpen: state.panelOpen,
      isMobileSheet: state.isMobileSheet,
      mode: state.mode,
      legacyAutoNotice: state.legacyAutoNotice,
      cardId: state.cardId,
      assetId: state.assetId,
      currentVersion: state.currentVersion,
      latestVersion: state.latestVersion,
      channel: state.channel,
      slot: state.slot,
      prevSlot: state.prevSlot,
      safeMode: state.safeMode,
      crashCount: state.crashCount,
      hasUpdate: state.hasUpdate,
      updateCount: state.updateCount,
      readyToReload: state.readyToReload,
      busy: state.busy,
      step: state.step,
      stepState: state.stepState,
      progressPct: state.progressPct,
      statusText: state.statusText,
      changelog: state.changelog,
      changelogItems: state.changelogItems.slice(),
      capabilities: cap ? Object.assign({}, cap, {
        availableList: Array.isArray(cap.availableList) ? cap.availableList.slice() : [],
        degradedList: Array.isArray(cap.degradedList) ? cap.degradedList.slice() : [],
        missingList: Array.isArray(cap.missingList) ? cap.missingList.slice() : []
      }) : null,
      aiGenerating: isAiGeneratingNow(),
      fullscreenImmersive: isFullscreenImmersiveActive(),
      backupsOpen: state.backupsOpen,
      backupsCount: state.backups.length,
      backupFeedback: state.backupFeedback ? Object.assign({}, state.backupFeedback) : null,
      localImportOpen: state.localImportOpen,
      localImportBusy: state.localImportBusy,
      localImportFileName: state.localImportFileName,
      localImportPreview: state.localImportPreview ? Object.assign({}, state.localImportPreview) : null,
      localImportFeedback: state.localImportFeedback ? Object.assign({}, state.localImportFeedback) : null,
      reloadCountdownActive: state.reloadCountdownActive,
      reloadCountdownMs: state.reloadCountdownMs,
      reloadCountdownCancelled: state.reloadCountdownCancelled,
      reloadCountdownPausedByGuard: state.reloadCountdownPausedByGuard,
      communityAuth: readCommunityAuthState()
    };
  }

  const uiHandle = {
    __njOtaUiManaged: true,
    version: UI_VERSION,
    openUpdateModal,
    open: opts => openPanel(opts || { userInitiated: true }),
    close: closePanel,
    toggle: togglePanel,
    getMode: () => state.mode,
    setMode,
    refresh: () => {
      probeAdapterCapabilities();
      bindCommunityAuth();
      syncCommunityAuthState();
      refreshAllViews();
    },
    getState,
    isFullscreenImmersive: isFullscreenImmersiveActive,
    isAiGenerating: isAiGeneratingNow,
    cancelReloadCountdown,
    startReloadCountdown,
    getLocalImportState
  };

  function cleanup() {
    if (state.cleaned) return;
    state.cleaned = true;

    cancelReloadCountdown('cleanup');
    stopAuthClipboardWatch();
    authSubmitInFlight = false;
    authClipboardLastSeen = '';
    localImportFileBytes = null;
    state.localImportOpen = false;
    state.localImportText = '';
    state.localImportFileName = '';
    state.localImportFileSize = 0;
    state.localImportPreview = null;
    state.localImportBusy = false;
    state.localImportFeedback = null;
    state.authTokenOpen = false;
    state.authTokenInput = '';
    state.authFeedback = null;
    state.authGuidanceVisible = false;

    timers.forEach(id => { try { P.clearTimeout(id); } catch (_) {} });
    timers.clear();
    intervals.forEach(id => { try { P.clearInterval(id); } catch (_) {} });
    intervals.clear();
    observers.forEach(mo => { try { mo.disconnect(); } catch (_) {} });
    observers.length = 0;

    coreUnsubs.forEach(fn => { try { if (typeof fn === 'function') fn(); } catch (_) {} });
    coreUnsubs.length = 0;

    authUnsubs.forEach(fn => { try { if (typeof fn === 'function') fn(); } catch (_) {} });
    authUnsubs.length = 0;
    try {
      if (authPopupWindow && !authPopupWindow.closed) authPopupWindow.close();
    } catch (_) {}
    authPopupWindow = null;

    tavernUnsubs.forEach(fn => { try { if (typeof fn === 'function') fn(); } catch (_) {} });
    tavernUnsubs.length = 0;

    domListeners.forEach(([target, type, fn, opts]) => {
      try { target.removeEventListener(type, fn, opts); } catch (_) {}
    });
    domListeners.length = 0;

    try {
      if (state.dockRegistered && P.NoahDock && typeof P.NoahDock.unregister === 'function') {
        P.NoahDock.unregister(DOCK_ITEM_ID);
      }
    } catch (_) {}
    state.dockRegistered = false;

    try {
      const phone = P.ChordPhone || (P.ChordHost && P.ChordHost.phone);
      if (state.phoneHookRegistered && phone && typeof phone.unregisterSettingsCard === 'function') {
        phone.unregisterSettingsCard('noah-ota-version-card');
      }
    } catch (_) {}
    state.phoneHookRegistered = false;

    removeAllUpdateDots();
    [BACKDROP_ID, TOAST_ID, PHONE_CARD_ID, STYLE_ID].forEach(id => {
      try {
        const el = doc.getElementById(id);
        if (el && el.parentNode) el.parentNode.removeChild(el);
      } catch (_) {}
    });
    backdropEl = null;
    sheetEl = null;
    toastEl = null;
    touchDrag = null;

    try {
      const core = getCore();
      if (core && core.ui === uiHandle) delete core.ui;
    } catch (_) {}

    try {
      if (P.NoahOTAUI === uiHandle) delete P.NoahOTAUI;
    } catch (_) {
      try { if (P.NoahOTAUI === uiHandle) P.NoahOTAUI = null; } catch (__) {}
    }

    try {
      if (window.top && window.top !== P && window.top.NoahOTAUI === uiHandle) {
        delete window.top.NoahOTAUI;
      }
    } catch (_) {
      try { if (window.top && window.top !== P && window.top.NoahOTAUI === uiHandle) window.top.NoahOTAUI = null; } catch (__) {}
    }

    if (P.__njOtaUiCleanup === cleanup) {
      try { P.__njOtaUiCleanup = null; } catch (_) {}
    }
  }

  // =========================================================================
  // 12. 启动初始化
  // =========================================================================
  P.__njOtaUiCleanup = cleanup;
  try { P.NoahOTAUI = uiHandle; } catch (_) {}
  try { if (window.top && window.top !== P) window.top.NoahOTAUI = uiHandle; } catch (_) {}
  probeAdapterCapabilities();
  injectStyles();
  bindWindowCustomEvents();
  bindTavernGenerationEvents();
  bindCoreBus();
  bindCommunityAuth();

  // 若底座或社区验证延迟注入，有限次轮询绑定 P.NoahOTA / P.NoahCommunityAuth（最多 15 秒后自动停止）
  if (!state.coreBound || !state.authBound) {
    let retries = 0;
    const pollId = addManagedInterval(() => {
      retries += 1;
      const coreOk = state.coreBound || bindCoreBus();
      const authOk = state.authBound || bindCommunityAuth();
      if ((coreOk && authOk) || retries >= 30) {
        P.clearInterval(pollId);
        intervals.delete(pollId);
        refreshAllViews();
      }
    }, 500);
  }

  bindEvent(P, 'nj:dock-ready', () => { state.dockRegistered = false; syncDockIntegration(); });
  bindEvent(P, 'nj:dock-unmount', () => { state.dockRegistered = false; syncDockIntegration(); });
  bindEvent(P, 'nj:phone-ready', schedulePhoneCardSync);
  bindEvent(P, 'chord-phone:ready', schedulePhoneCardSync);
  bindEvent(P, 'message', handleAuthPopupMessage);
  if (typeof window !== 'undefined' && window && window !== P) {
    bindEvent(window, 'message', handleAuthPopupMessage);
  }
  bindEvent(P, 'resize', onViewportResize);
  bindEvent(P, 'orientationchange', onViewportResize);
  if (P.visualViewport) bindEvent(P.visualViewport, 'resize', onViewportResize);
  bindEvent(doc, 'fullscreenchange', renderToastBanner);
  bindEvent(doc, 'webkitfullscreenchange', renderToastBanner);
  bindEvent(doc, 'keydown', onDocKeydown);
  bindEvent(doc, 'click', onDocClick, true);
  bindEvent(window, 'pagehide', cleanup);
  bindEvent(window, 'beforeunload', cleanup);

  startObservers();
  refreshAllViews();
})();

// === [POST-INIT] 统一暴露全局实例并配置默认 GitHub 镜像 ===
;(function () {
  'use strict';
  var g = typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : this);
  var targets = [g];
  try { if (g && g.top && targets.indexOf(g.top) < 0) targets.push(g.top); } catch (_) {}
  try { if (g && g.parent && targets.indexOf(g.parent) < 0) targets.push(g.parent); } catch (_) {}

  var authRef = null;
  var otaRef = null;
  var uiRef = null;
  var importerRef = null;
  for (var i = 0; i < targets.length; i++) {
    try {
      if (!authRef && targets[i] && targets[i].NoahCommunityAuth) authRef = targets[i].NoahCommunityAuth;
      if (!otaRef && targets[i] && targets[i].NoahOTA) otaRef = targets[i].NoahOTA;
      if (!uiRef && targets[i] && targets[i].NoahOTAUI) uiRef = targets[i].NoahOTAUI;
      if (!importerRef && targets[i] && targets[i].NoahLocalImporter) importerRef = targets[i].NoahLocalImporter;
    } catch (_) {}
  }
  for (var j = 0; j < targets.length; j++) {
    try {
      if (!targets[j]) continue;
      if (authRef && !targets[j].NoahCommunityAuth) targets[j].NoahCommunityAuth = authRef;
      if (otaRef && !targets[j].NoahOTA) targets[j].NoahOTA = otaRef;
      if (uiRef && !targets[j].NoahOTAUI) targets[j].NoahOTAUI = uiRef;
      if (importerRef && !targets[j].NoahLocalImporter) targets[j].NoahLocalImporter = importerRef;
    } catch (_) {}
  }
  if (otaRef && typeof otaRef.configure === 'function') {
    try {
      // 注入单卡唯一 ASCII cardId 与出厂 LF 归一化哈希表（剔除热更中心自身防自指），不覆盖已有用户自定义 sources
      otaRef.configure({ cardId: 'noah_chord', builtinHashes: {"regex_html:主角人设归档美化": "3d039124029bbe5b28fedf66ed01a1bc35764d45202b1ae39dd0c0ba5e42e702", "regex_html:修罗场对峙美化": "a4e24bc1852e66a8c27f165f4c7d8648269835396fe25041a566f864de5b5c46", "regex_html:原创人物归档美化": "17556cbc11d61ac5e4e8fdb85d331e1471a2a905829e83bb6507ba7be409d956", "regex_html:变量更新中美化": "a86c4230807964820c2c3acff8984af7b0460ebed83dbad9a585f232da52873d", "regex_html:变量更新美化": "f531e8b182190b5cd0ab1ba11f1cf33bd3fc959ed69b8ef6bdf747e59534863a", "regex_html:大招奥义美化": "dcd8733669e5f7759803c50cd85bbf9069ae7b3e90ac963bb9d5588a3df85a4c", "regex_html:开局表单界面": "b6f8dc6f5d9f4e477d3a951a21457c9763275c5eec71423d3050aaca28ec09b6", "regex_html:正文对话美化": "8607b9450a2689b187d6ca5f98d4680f98fc7c39647837e86aff52a6a3e657fa", "regex_html:正文时辰解包美化": "babff1a20a92577e92e9d4117844fd6d28e388b95fa7dcffe38ff23528d9e087", "regex_html:状态栏界面": "f8dd483bff1b0a903b9ca563e4fa203c21b2aa1e44827863dc6b829dbe4674d0", "regex_html:羁绊突破美化": "0eaf72afb69b86a56bd8a41d90a6925a6b5200dd499e988b09628e8548af1044", "regex_html:自定义世界观归档美化": "43d157e757463dc21a8f6c64c84678c3ff1489d5a91439cb416cb79ba5a13970", "script:主角人设归档_写世界书": "afa7bd67f58c343a8af456c34d3dc291dbab25c288624460b9030da47a84cab5", "script:人物生成与调试器 · 人物捏调": "eec2492fd7f37e478b1cdeb0de89165d7cf9bd4a96833228daf891072b10958c", "script:全局氛围音乐 · 留声机": "a1481f77cdd109d45baae5fadb6ec114938accd29d1b5f53754be1c2c1ad2874", "script:判定_卡片动画": "5e9ea402c401a350f94373fda162acdfd65f079895ca5b442fedf1b286139c20", "script:和弦交互战斗 · 调律战盘": "85dd0c6841d3dc5b499842224c78ce2193579c2c358c91fb66f930577ef73146", "script:和弦运行时守护 · 机械账结算": "8ff508e86126444a2e158a08603996e13099f24ca1593f62a692d1b9e00f9bd0", "script:大区 · 极乐霓虹界": "9a45f8fce325107280d132b3145482ce55a65c974f55390318199742418efa8b", "script:大区 · 高天神原区": "f061230060b8d756d9b1203120f80b951b31c61f66fcc1292ee0d4f613fbbf39", "script:开局调律舱 · 核心引擎": "edabe1a236d4fc948d37a566adad3576f6285832e135d9c3d81c8239b3d87af3", "script:渲染瘦身守护（防卡顿）": "37118e9aecbae38d38d402557831308df3783e830be05da28a45cbf0817e794c", "script:演出卡片共享样式 · 十区换皮": "2d520a4bca5b58d852fc975f136bbe70eaeada31c0bc0f9805eb5e16096310a9", "script:诺亚创意工坊 · 联网工坊": "59126a9fcafb604dd7d2a38ed0f02783b9c47b99cca7ea687ab5ee5e2446e9bf", "script:诺亚剧院 · 正文沉浸全屏壳": "9b38d224c3616496ebe26acae83815d8b4cb5e4ae43c4848511f27debbff9de0", "script:诺亚悬浮坞 · 统一入口收纳": "9f77b20097c23f6b056e09fd1034664641fdf1f89491cb88daa690a8db8be06f", "script:诺亚终端 · 随身小手机": "9f142e844fb25d781ef4a767da4af46d95042e21137c750bed8c188fe2583e6e", "script:调律大本营 · 双页操作台": "b827483bebda97a057d7276c7ad3ddd6fb4d932c7a7a0f31be311262869da17f"} });
    } catch (_) {}
  }
})();
