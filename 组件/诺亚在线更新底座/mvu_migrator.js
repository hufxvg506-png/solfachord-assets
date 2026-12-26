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
