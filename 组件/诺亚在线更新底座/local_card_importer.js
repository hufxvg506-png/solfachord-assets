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
