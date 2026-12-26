// 和弦运行时守护 · 机械账结算（MVU 管线内注入：VARIABLE_UPDATE_ENDED）
// 托管 6 项纯机械联动：1) 工坊订单跨日倒计时 2) 升阶派生同步 3) 在册入/离队自动补全与清理本命装 4) 战后战盘归零 5) 背包键名防错 6) 虚回廊离场归零兜底
(() => {
  'use strict';
  const P = (() => {
    try { if (window.top && window.top.document) return window.top; } catch (e) {}
    try { if (window.parent && window.parent.document) return window.parent; } catch (e) {}
    return window;
  })();
  if (typeof P.__njGuardianCleanup === 'function') {
    try { P.__njGuardianCleanup(); } catch (e) {}
  }
  if (P.__njRuntimeGuardBooted) return;
  P.__njRuntimeGuardBooted = true;
  let cleaned = false;
  const boundListeners = [];

  function isTrue(v) {
    return typeof v === 'string' ? /^(true|1|开启|是|on)$/i.test(v.trim()) : (v === true || v === 1);
  }
  function isWorldIsolated(sd) {
    try {
      let cur = sd;
      if (!cur && HOST && HOST.mvu && typeof HOST.mvu.readLatest === 'function') {
        cur = HOST.mvu.readLatest();
      }
      const w = (cur && typeof cur === 'object') ? (cur.世界 || cur.world || (Object.prototype.hasOwnProperty.call(cur, '世界观隔离') ? cur : null)) : null;
      if (w && typeof w === 'object') {
        const raw = w.世界观隔离 != null ? w.世界观隔离 : w.worldIsolated;
        if (raw != null) return isTrue(raw);
      }
    } catch (e) {}
    return false;
  }

  function ensureChordHost(root) {
    if (!root) return null;
    const h = (root.ChordHost && typeof root.ChordHost === 'object') ? root.ChordHost : (root.ChordHost = { __v: 1, _q: [], ready: false, use(fn) { if (typeof fn === 'function') this.ready ? fn(this) : this._q.push(fn); } });
    if (!Array.isArray(h._guards)) h._guards = [];
    if (!Array.isArray(h._migrations)) h._migrations = [];
    if (typeof h.isWorldIsolated !== 'function') h.isWorldIsolated = isWorldIsolated;
    return h;
  }
  const HOST = ensureChordHost(P);
  function getHostMvu() {
    const h = (P.ChordHost && typeof P.ChordHost === 'object') ? P.ChordHost : HOST;
    return (h && h.mvu && typeof h.mvu.commit === 'function') ? h.mvu : null;
  }
  function getHostChatToken() {
    try {
      const mvuBus = getHostMvu();
      if (mvuBus && typeof mvuBus.getChatToken === 'function') return mvuBus.getChatToken();
      const h = (P.ChordHost && typeof P.ChordHost === 'object') ? P.ChordHost : HOST;
      if (h && typeof h.getChatToken === 'function') return h.getChatToken();
    } catch (e) {}
    return undefined;
  }
  function cloneStatSafe(obj) {
    if (obj == null || typeof obj !== 'object') return obj;
    if (typeof structuredClone === 'function') {
      try { return structuredClone(obj); } catch (e) {}
    }
    try { return JSON.parse(JSON.stringify(obj)); } catch (e) { return obj; }
  }
  async function fallbackReplaceMvuData(vars, mvuObj, replFn) {
    const M = mvuObj || getMvu();
    const replVars = typeof replFn === 'function'
      ? replFn
      : ((typeof replaceVariables === 'function')
        ? replaceVariables
        : (P.replaceVariables || (P.TavernHelper && P.TavernHelper.replaceVariables)));
    if (P.ChordHost) P.ChordHost._inCommit = true;
    try {
      if (M && typeof M.replaceMvuData === 'function') {
        await Promise.resolve(M.replaceMvuData(vars, { type: 'message', message_id: 'latest' }));
        return true;
      }
      if (typeof replVars === 'function') {
        await Promise.resolve(replVars(vars, { type: 'message', message_id: 'latest' }));
        return true;
      }
      return false;
    } finally {
      if (P.ChordHost) P.ChordHost._inCommit = false;
    }
  }
  function getDefaultZone(sd) {
    const w = sd && sd.世界 && typeof sd.世界 === 'object' ? sd.世界 : null;
    const cur = w ? String(w.当前大区 || '').trim() : '';
    if (cur && !cur.includes('虚回廊')) return cur;
    const visited = (sd && sd.记录 && Array.isArray(sd.记录.已踏足大区))
      ? sd.记录.已踏足大区.map(d => String(d || '').trim()).filter(d => d && !d.includes('虚回廊'))
      : [];
    if (visited.length) return visited[visited.length - 1];
    if (isWorldIsolated(sd)) return '自定义大区';
    const prof = (P.ChordProfile && typeof P.ChordProfile === 'object') ? P.ChordProfile : null;
    if (prof && prof.defaultZone) return String(prof.defaultZone);
    if (prof && Array.isArray(prof.activeZones) && prof.activeZones.length) return String(prof.activeZones[0]);
    return '千夏学园都';
  }
  const DEFAULT_REGION_ALIASES = {
    '极乐霓虹界': { '当前频段': '频道状态', '主角声望': '当前声望', '曝光度': '当前曝光度' },
    '高天神原区': { '愿力': '当前愿力', '区域愿力': '当前愿力', '香火': '当前愿力', '罚单': '神域罚单', '御守': '御守阶位' },
  };
  function migrateRegionAliases(sd) {
    if (!sd || typeof sd !== 'object' || !sd.区域机制 || typeof sd.区域机制 !== 'object') return 0;
    let changed = 0;
    const regMap = Object.assign({}, DEFAULT_REGION_ALIASES, (HOST && HOST._regionAliases && typeof HOST._regionAliases === 'object') ? HOST._regionAliases : {});
    Object.keys(regMap).forEach(rName => {
      const box = sd.区域机制[rName];
      const aliases = regMap[rName];
      if (!box || typeof box !== 'object' || !aliases || typeof aliases !== 'object') return;
      Object.keys(aliases).forEach(oldKey => {
        const stdKey = aliases[oldKey];
        if (!Object.prototype.hasOwnProperty.call(box, oldKey)) return;
        const oldVal = box[oldKey];
        if (box[stdKey] === undefined || box[stdKey] === null || box[stdKey] === '') {
          box[stdKey] = oldVal;
        }
        delete box[oldKey];
        changed++;
      });
    });
    return changed;
  }

  const LOG = (...a) => { try { console.log('[和弦运行时守护]', ...a); } catch (e) {} };
  const DM = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
  const RANK_MAP = {
    '一阶·凡俗': 1, '凡俗': 1, '一阶': 1,
    '二阶·初醒': 2, '二阶': 2,
    '三阶·锐锋': 3, '三阶': 3,
    '四阶·破军': 4, '四阶': 4,
    '五阶·镇域': 5, '五阶': 5,
    '六阶·裂霄': 6, '六阶': 6,
    '七阶·霸主': 7, '七阶': 7,
    '八阶·半神': 8, '八阶': 8,
    '九阶·冠冕': 9, '九阶': 9,
    '十阶·超验': 10, '十阶': 10,
  };
  const CH_NUM = { '一': 1, '二': 2, '三': 3, '四': 4, '五': 5, '六': 6, '七': 7, '八': 8, '九': 9, '十': 10 };

  function parseRankNum(raw) {
    const s = String(raw || '').trim();
    if (RANK_MAP[s]) return RANK_MAP[s];
    const m = /^([一二三四五六七八九十])阶/.exec(s);
    return m ? (CH_NUM[m[1]] || 0) : 0;
  }

  /*__CALENDAR_CORE_START__*/
  var ChordCalendarCore = (function () {
    var DEFAULT_WINDOW_DAYS = 3;
    var DEFAULT_GRACE_DAYS = 2;
    var DEFAULT_MONTH_ALIASES = {
      '正月': 1, '元月': 1, '端月': 1,
      '冬月': 11, '仲冬': 11,
      '腊月': 12, '季冬': 12
    };
    var CAL_SPOILER_KEYS = [
      '真相', '切口', '企图', '幕后', '黑手', '底牌',
      '真实意图', '结局', '内幕', '真凶', '阴谋',
      'unlockedTruth', 'aftermath', '余波', '落幕余波', 'L2当日真相', 'L3落幕余波'
    ];
    var CAL_SPOILER_KEY_RE = /(真相|幕后|黑手|真实意图|结局|暗线|内幕|真凶|阴谋|隐藏|剧透|secret|truth|spoiler|behind|mastermind|hidden|ending|twist)/i;

    // A层零内容核心：具体世界公开大事件由 B 层 data_world.py 通过 registerPublicPack / ChordCalendarPacks 注入
    var BUILTIN_PUBLIC_EVENTS = [];

    var REGION_ALIAS_MAP = {
      '残页黑森林': '琉璃绘本庭'
    };

    function normalizeRegionName(name) {
      var s = String(name || '').trim();
      if (!s) return '';
      if (Object.prototype.hasOwnProperty.call(REGION_ALIAS_MAP, s)) return REGION_ALIAS_MAP[s];
      var keys = Object.keys(REGION_ALIAS_MAP);
      for (var i = 0; i < keys.length; i++) {
        if (s.indexOf(keys[i]) >= 0) s = s.split(keys[i]).join(REGION_ALIAS_MAP[keys[i]]);
      }
      return s;
    }

    function _shortHash(str) {
      var s = String(str || '');
      var h = 2166136261 >>> 0;
      for (var i = 0; i < s.length; i++) {
        h ^= s.charCodeAt(i);
        h = Math.imul(h, 16777619) >>> 0;
      }
      return (h >>> 0).toString(16);
    }

    function makeMemId(kind, idOrObj) {
      var k = String(kind || '').trim().toLowerCase();
      if (k === 'node' || k === 'wcal') {
        var nid = (idOrObj && typeof idOrObj === 'object')
          ? String(_unVal(idOrObj.id, '') || _unVal(idOrObj['公开名目'], '') || _unVal(idOrObj['标题'], '') || _unVal(idOrObj.title, '')).trim()
          : String(idOrObj || '').trim();
        return nid ? ('cal:node:' + nid) : '';
      }
      if (k === 'ev' || k === 'event' || k === 'pub') {
        var eid = (idOrObj && typeof idOrObj === 'object')
          ? String(_unVal(idOrObj.id, '') || _unVal(idOrObj['名'], '') || _unVal(idOrObj['公开名目'], '') || _unVal(idOrObj.title, '')).trim()
          : String(idOrObj || '').trim();
        return eid ? ('cal:ev:' + eid) : '';
      }
      if (k === 'oa' || k === 'orig') {
        var oid = (idOrObj && typeof idOrObj === 'object')
          ? String(_unVal(idOrObj.id, '') || _unVal(idOrObj['名'], '') || _unVal(idOrObj['标题'], '')).trim()
          : String(idOrObj || '').trim();
        return oid ? ('cal:oa:' + oid) : '';
      }
      if (k === 'arc') {
        var aid = (idOrObj && typeof idOrObj === 'object')
          ? String(_unVal(idOrObj.id, '') || _unVal(idOrObj['名'], '') || _unVal(idOrObj['标题'], '')).trim()
          : String(idOrObj || '').trim();
        return aid ? ('cal:arc:' + aid) : '';
      }
      if (k === 'sched' || k === 'sc') {
        if (idOrObj && typeof idOrObj === 'object') {
          var explicitId = String(_unVal(idOrObj.id, '') || _unVal(idOrObj.memId, '')).trim();
          if (explicitId) {
            return explicitId.indexOf('cal:sched:') === 0 ? explicitId : ('cal:sched:' + explicitId);
          }
          var sDate = String(_unVal(idOrObj['目标日'], '') || _unVal(idOrObj['日期'], '') || _unVal(idOrObj.date, '') || '').trim();
          var sTitle = String(_unVal(idOrObj['公开名目'], '') || _unVal(idOrObj['标题'], '') || _unVal(idOrObj.title, '') || '').trim();
          var base = (sDate ? (sDate + '_') : '') + _shortHash(sTitle || 'sched');
          return 'cal:sched:' + base;
        }
        var sid = String(idOrObj || '').trim();
        if (!sid) return '';
        return sid.indexOf('cal:sched:') === 0 ? sid : ('cal:sched:' + sid);
      }
      var raw = String(idOrObj || '').trim();
      return raw ? ('cal:' + (k || 'item') + ':' + raw) : '';
    }

    function isBattleRisk(bt) {
      bt = (bt && typeof bt === 'object') ? _unVal(bt, {}) : {};
      if (!bt || typeof bt !== 'object') return false;
      var st = String(_unVal(bt['状态'] != null ? bt['状态'] : (bt.status != null ? bt.status : (bt.state != null ? bt.state : '')), '')).trim();
      if (st && (/^(?:胜利|大胜|完胜|获胜|击败|击破|败北|战败|落败|失败|撤退|脱战|逃离|休战|结束|已结束|完结|已完结|终止|撕卡|和解|和平解决|victory|win|won|defeat|defeated|lost|retreat|fled|ended|finished|over|resolved)$/i.test(st) || /已结束|已完结|胜利|败北|战败|撤退|脱战|撕卡/.test(st))) {
        return false;
      }
      var isActSt = Boolean(st && (/^(?:进行中|战斗中|交战中|激战中|开战|已开战|遇敌|接敌|迎战|对战中|作战中|active|in_progress|ongoing|battle|combat|fighting|engaged)$/i.test(st) || /进行中|交战中|激战中|战斗中|作战中|已开战/.test(st)));
      var hasEnemies = false;
      var hasEnemyKey = false;
      var eKeys = ['敌方', '敌人', '对手', 'enemies', 'foes'];
      var hpKeys = ['血量', '生命', '生命值', '当前血量', '耐久', '当前耐久', 'hp', 'HP', 'curHp'];
      var emptyRe = /^(?:无|暂无|空|none|null|undefined|-|—|已击败|已阵亡|阵亡|死亡|倒下|撤退|败北|退场|消散|dead|defeated|down|fled|removed)$/i;
      var deadRe = /^(?:已击败|击败|击破|已阵亡|阵亡|死亡|倒下|战败|退场|撤退|消散|dead|defeated|down|fled|removed)$/i;
      for (var ei = 0; ei < eKeys.length && !hasEnemies; ei++) {
        if (Object.prototype.hasOwnProperty.call(bt, eKeys[ei]) && _unVal(bt[eKeys[ei]], null) != null) {
          hasEnemyKey = true;
        }
        var grp = _unVal(bt[eKeys[ei]], null);
        if (!grp || typeof grp !== 'object') continue;
        var entries = Array.isArray(grp)
          ? grp
          : Object.keys(grp).map(function (k) { return (!k || k === '$meta' || k === '__meta' || emptyRe.test(String(k).trim())) ? null : grp[k]; });
        for (var ji = 0; ji < entries.length; ji++) {
          var ev = _unVal(entries[ji], null);
          if (ev == null || ev === false || ev === '') continue;
          if (typeof ev === 'string') {
            if (ev.trim() && !emptyRe.test(ev.trim())) { hasEnemies = true; break; }
            continue;
          }
          if (typeof ev !== 'object' || Array.isArray(ev)) continue;
          var ks = Object.keys(ev).filter(function (k) { return k && k !== '$meta' && k !== '__meta'; });
          if (!ks.length) continue;
          var est = String(_unVal(ev['状态'] != null ? ev['状态'] : (ev.status != null ? ev.status : (ev['伤势'] != null ? ev['伤势'] : ev.wound)), '')).trim();
          if (est && deadRe.test(est)) continue;
          var dead = false;
          for (var hi = 0; hi < hpKeys.length; hi++) {
            var hv = _unVal(ev[hpKeys[hi]], null);
            if (hv != null && hv !== '') {
              var hm = /^(-?\d+(?:\.\d+)?)/.exec(String(hv).trim());
              if (hm && Number(hm[1]) <= 0) { dead = true; break; }
            }
          }
          if (!dead) { hasEnemies = true; break; }
        }
      }
      var round = Number(_unVal(bt['回合'] != null ? bt['回合'] : (bt.round != null ? bt.round : (bt.turn != null ? bt.turn : 0)), 0));
      if (!isFinite(round)) round = 0;
      if (isActSt && !hasEnemies && (round <= 0 || hasEnemyKey)) return false;
      return isActSt || hasEnemies;
    }

    function isInRiskState(sd) {
      sd = (sd && typeof sd === 'object') ? sd : {};
      var w = (sd['世界'] || sd.world || {}) || {};
      var bt = (sd['战斗'] || sd.combat || sd.battle || {}) || {};
      var cr = (sd['回廊'] || sd.corridor || sd.dungeon || {}) || {};
      var curDist = String(_unVal(w['当前大区'] != null ? w['当前大区'] : w.region, '') || '').trim();
      var sitStr = String(_unVal(w['处境'] != null ? w['处境'] : w.situation, '') || '').trim();
      var crType = String(_unVal(cr['类型'] != null ? cr['类型'] : cr.type, '') || '').trim();
      var inCorridor = /虚回廊/.test(curDist) || Boolean(crType && !/^(无|none)$/i.test(crType));
      return isBattleRisk(bt) || inCorridor || sitStr === '临险';
    }

    var _customAdapters = {};
    var _customPacks = [];

    function _unVal(v, d) {
      if (Array.isArray(v) && v.length === 2 && typeof v[1] === 'string') return v[0];
      return v == null ? d : v;
    }

    function _cnToInt(str) {
      var s = String(str || '').trim();
      if (!s) return NaN;
      if (/^\d+$/.test(s)) return parseInt(s, 10);
      if (s === '元') return 1;
      var dig = { '零': 0, '〇': 0, '一': 1, '二': 2, '两': 2, '三': 3, '四': 4, '五': 5, '六': 6, '七': 7, '八': 8, '九': 9 };
      if (/^初[一二三四五六七八九十]$/.test(s)) return s.charAt(1) === '十' ? 10 : dig[s.charAt(1)];
      if (/^廿[一二三四五六七八九]?$/.test(s)) return 20 + (s.length > 1 ? dig[s.charAt(1)] : 0);
      if (/^卅一?$/.test(s)) return 30 + (s.length > 1 ? 1 : 0);
      if (/^[零〇一二两三四五六七八九]+$/.test(s)) {
        var acc = 0;
        for (var k = 0; k < s.length; k++) acc = acc * 10 + dig[s.charAt(k)];
        return acc;
      }
      var unit = { '十': 10, '百': 100, '千': 1000 };
      var total = 0, cur = 0, hasUnit = false;
      for (var i = 0; i < s.length; i++) {
        var ch = s.charAt(i);
        if (ch in dig) cur = cur * 10 + dig[ch];
        else if (ch in unit) { hasUnit = true; total += (cur || 1) * unit[ch]; cur = 0; }
        else return NaN;
      }
      return hasUnit ? (total + cur) : (cur || NaN);
    }

    function _resolveMonthTable(y, calCfg) {
      var cfg = (calCfg && typeof calCfg === 'object') ? calCfg : null;
      if (cfg && Array.isArray(cfg.monthDays) && cfg.monthDays.length > 0) {
        return cfg.monthDays.map(function (n) { return Math.max(1, Math.floor(Number(n) || 30)); });
      }
      if (cfg && Number(cfg.monthsPerYear) > 0 && Number(cfg.daysPerMonth) > 0) {
        var mCnt = Math.min(36, Math.max(1, Math.floor(Number(cfg.monthsPerYear))));
        var dCnt = Math.min(100, Math.max(1, Math.floor(Number(cfg.daysPerMonth))));
        var arr = [];
        for (var i = 0; i < mCnt; i++) arr.push(dCnt);
        return arr;
      }
      var rule = cfg && cfg.leapRule ? String(cfg.leapRule).toLowerCase() : 'gregorian';
      var leap = false;
      if (rule === 'every4') leap = (y % 4 === 0);
      else if (rule !== 'none') leap = (y % 4 === 0 && y % 100 !== 0) || (y % 400 === 0);
      return [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    }

    function _daysInYear(y, calCfg) {
      var md = _resolveMonthTable(y, calCfg);
      var sum = 0;
      for (var i = 0; i < md.length; i++) sum += md[i];
      return sum;
    }

    function _ymdToAbsDay(y, mo, d, calCfg) {
      if (!isFinite(y) || !isFinite(mo) || !isFinite(d)) return null;
      y = Math.floor(y); mo = Math.floor(mo); d = Math.floor(d);
      var md = _resolveMonthTable(y, calCfg);
      if (mo < 1 || mo > md.length || d < 1 || d > md[mo - 1]) return null;
      var cfg = (calCfg && typeof calCfg === 'object') ? calCfg : null;
      var hasCustomShape = Boolean(cfg && ((Array.isArray(cfg.monthDays) && cfg.monthDays.length > 0) || (Number(cfg.monthsPerYear) > 0 && Number(cfg.daysPerMonth) > 0)));
      var y0 = y - 1;
      var daysBeforeY;
      if (hasCustomShape) {
        daysBeforeY = y0 * _daysInYear(y, calCfg);
      } else {
        var rule = cfg && cfg.leapRule ? String(cfg.leapRule).toLowerCase() : 'gregorian';
        if (rule === 'none') daysBeforeY = y0 * 365;
        else if (rule === 'every4') daysBeforeY = y0 * 365 + Math.floor(y0 / 4);
        else daysBeforeY = y0 * 365 + Math.floor(y0 / 4) - Math.floor(y0 / 100) + Math.floor(y0 / 400);
      }
      var sum = 0;
      for (var i = 0; i < mo - 1; i++) sum += md[i];
      return daysBeforeY + sum + d;
    }

    function _normEra(raw) {
      return String(raw || '').trim().replace(/^[于在至到自截至从每约定为前过后]+/, '').trim();
    }

    function _erasCompatible(e1, e2) {
      if (!e1 || !e2) return true;
      if (e1 === e2) return true;
      return e1.indexOf(e2) >= 0 || e2.indexOf(e1) >= 0;
    }

    function _parseMonthToken(tok, calCfg) {
      var s = String(tok || '').trim();
      if (!s) return NaN;
      var cfgAliases = (calCfg && calCfg.monthAliases && typeof calCfg.monthAliases === 'object') ? calCfg.monthAliases : null;
      if (cfgAliases && Object.prototype.hasOwnProperty.call(cfgAliases, s)) return Number(cfgAliases[s]);
      if (cfgAliases && Object.prototype.hasOwnProperty.call(cfgAliases, s + '月')) return Number(cfgAliases[s + '月']);
      if (Object.prototype.hasOwnProperty.call(DEFAULT_MONTH_ALIASES, s)) return DEFAULT_MONTH_ALIASES[s];
      if (Object.prototype.hasOwnProperty.call(DEFAULT_MONTH_ALIASES, s + '月')) return DEFAULT_MONTH_ALIASES[s + '月'];
      return _cnToInt(s.replace(/月$/, ''));
    }

    function _replaceMonthAliases(txt, calCfg) {
      var out = String(txt || '');
      var merged = Object.assign({}, DEFAULT_MONTH_ALIASES, (calCfg && calCfg.monthAliases && typeof calCfg.monthAliases === 'object') ? calCfg.monthAliases : {});
      var keys = Object.keys(merged).sort(function (a, b) { return b.length - a.length; });
      for (var i = 0; i < keys.length; i++) {
        var k = keys[i];
        if (!k || out.indexOf(k) < 0) continue;
        var num = Number(merged[k]);
        if (isFinite(num) && num >= 1) {
          out = out.split(k).join(String(Math.floor(num)) + '月');
        }
      }
      return out;
    }

    function registerCalendarAdapter(id, adapter) {
      var cid = String(id || '').trim();
      if (!cid || !adapter || (typeof adapter.parseInfo !== 'function' && typeof adapter.parseDay !== 'function')) return false;
      _customAdapters[cid] = adapter;
      return true;
    }

    function unregisterCalendarAdapter(id) {
      var cid = String(id || '').trim();
      if (!cid || !_customAdapters[cid]) return false;
      delete _customAdapters[cid];
      return true;
    }

    function listCalendarAdapters() {
      return Object.keys(_customAdapters);
    }

    function parseCalInfo(s, ref, calCfg) {
      var rawTxt = String(s || '').trim();
      if (!rawTxt) return null;
      var adKeys = Object.keys(_customAdapters);
      for (var ai = 0; ai < adKeys.length; ai++) {
        var ad = _customAdapters[adKeys[ai]];
        try {
          if (typeof ad.parseInfo === 'function') {
            var ci = ad.parseInfo(rawTxt, ref, calCfg);
            if (ci && isFinite(ci.day)) return ci;
          } else if (typeof ad.parseDay === 'function') {
            var cd = ad.parseDay(rawTxt, ref, calCfg);
            if (cd !== null && cd !== undefined && isFinite(cd)) {
              return { scale: ad.scale || ('custom:' + adKeys[ai]), era: ad.era || '', y: 0, m: 0, d: cd, day: cd };
            }
          }
        } catch (e) {}
      }
      var txt = _replaceMonthAliases(rawTxt, calCfg);
      var mIso = /(?:^|[^\d])(\d{1,4})[-\/.](\d{1,2})[-\/.](\d{1,2})(?!\d)/.exec(txt);
      if (mIso) {
        var y0 = parseInt(mIso[1], 10), mo0 = parseInt(mIso[2], 10), d0 = parseInt(mIso[3], 10);
        var abs0 = _ymdToAbsDay(y0, mo0, d0, calCfg);
        return abs0 !== null ? { scale: 'ymd', era: '', y: y0, m: mo0, d: d0, day: abs0, fmt: 'iso' } : null;
      }
      var mZh = /([^\s\d，,。；;：:、()（）\[\]【】]{0,8}?)\s*([0-9零〇一二两三四五六七八九十百千元]+)\s*年\s*([0-9零〇一二两三四五六七八九十]+)\s*月\s*(初[一二三四五六七八九十]|廿[一二三四五六七八九]?|卅一?|[0-9零〇一二两三四五六七八九十]+)\s*[日号]?/.exec(txt);
      if (mZh) {
        var y1 = _cnToInt(mZh[2]), mo1 = _parseMonthToken(mZh[3], calCfg), d1 = _cnToInt(mZh[4]);
        var abs1 = _ymdToAbsDay(y1, mo1, d1, calCfg);
        return abs1 !== null ? { scale: 'ymd', era: _normEra(mZh[1]), y: y1, m: mo1, d: d1, day: abs1, fmt: 'zh' } : null;
      }
      var mMd = /([0-9零〇一二两三四五六七八九十]+)\s*月\s*(初[一二三四五六七八九十]|廿[一二三四五六七八九]?|卅一?|[0-9零〇一二两三四五六七八九十]+)\s*[日号]?/.exec(txt);
      if (mMd) {
        var refY = (ref && ref.scale === 'ymd' && isFinite(ref.y)) ? ref.y : 304;
        var mo2 = _parseMonthToken(mMd[1], calCfg), d2 = _cnToInt(mMd[2]);
        var abs2 = _ymdToAbsDay(refY, mo2, d2, calCfg);
        return abs2 !== null ? { scale: 'ymd', era: (ref && ref.era) ? ref.era : '', y: refY, m: mo2, d: d2, day: abs2, yearless: true, fmt: 'zh' } : null;
      }
      var mDay = /(?:第\s*([0-9零〇一二两三四五六七八九十百千]+)\s*[天日]|(?:^|[^A-Za-z0-9_])(?:Day\s*(\d+)|D\s*(\d+))(?![A-Za-z0-9_\u4e00-\u9fff]))/i.exec(txt);
      if (mDay) {
        var dn = mDay[1] ? _cnToInt(mDay[1]) : parseInt(mDay[2] || mDay[3], 10);
        if (isFinite(dn)) return { scale: 'day', era: '', y: 0, m: 0, d: dn, day: dn, fmt: mDay[1] ? 'zh_day' : 'day' };
      }
      return null;
    }

    function _parseRepeatSpec(rep) {
      var s = String(rep || '').trim().toLowerCase();
      if (!s || s === 'none' || s === 'once' || s === '单次' || s === '无') return null;
      if (s === 'yearly' || s === 'annual' || s === '每年' || s === '年度') return { kind: 'yearly' };
      if (s === 'seasonal' || s === 'quarterly' || s === '每季' || s === '季度') return { kind: 'seasonal' };
      if (s === 'monthly' || s === '每月' || s === '月度') return { kind: 'monthly' };
      if (s === 'weekly' || s === '每周') return { kind: 'every', step: 7 };
      var mEvery = /^(?:every\s*[:：]?\s*(\d+)|每\s*(\d+)\s*[天日])$/.exec(s);
      if (mEvery) {
        var st = parseInt(mEvery[1] || mEvery[2], 10);
        if (isFinite(st) && st >= 1) return { kind: 'every', step: st };
      }
      return null;
    }

    function diffCalDays(targetStr, curStr, calCfg, repeatSpec, graceDays) {
      var c = parseCalInfo(curStr, null, calCfg);
      if (!c) return null;
      var t = parseCalInfo(targetStr, c, calCfg);
      if (!t || t.scale !== c.scale) return null;
      if (!_erasCompatible(t.era, c.era)) return null;
      var baseDelta = t.day - c.day;
      var rep = _parseRepeatSpec(repeatSpec);
      var gWin = (graceDays != null && isFinite(Number(graceDays))) ? Math.max(0, Math.min(14, Math.floor(Number(graceDays)))) : null;
      if (!rep) {
        // 无年份日期（如「1月2日」）跨年最近邻折算：避免12月30日将次年1月2日误判为当年过期(-362)
        if (t.yearless && c.scale === 'ymd') {
          var bestNear = baseDelta;
          for (var ny0 = -1; ny0 <= 1; ny0++) {
            var candY = c.y + ny0;
            var mdCand = _resolveMonthTable(candY, calCfg);
            var absCand = _ymdToAbsDay(candY, t.m, Math.min(t.d, mdCand[t.m - 1] || t.d), calCfg);
            if (absCand === null) continue;
            var dCand = absCand - c.day;
            if (Math.abs(dCand) < Math.abs(bestNear) || (Math.abs(dCand) === Math.abs(bestNear) && dCand > bestNear)) {
              bestNear = dCand;
            }
          }
          return bestNear;
        }
        return baseDelta;
      }
      if (rep.kind === 'every') {
        if (baseDelta >= 0) return baseDelta;
        var rem = ((baseDelta % rep.step) + rep.step) % rep.step;
        if (rem === 0) return 0;
        var prevDelta = rem - rep.step;
        var backE = Math.min(gWin !== null ? gWin : 3, Math.max(0, rep.step - 1));
        if (prevDelta >= -backE) return prevDelta;
        return rem;
      }
      if (c.scale !== 'ymd') return baseDelta;
      if (rep.kind === 'yearly') {
        var backY = gWin !== null ? gWin : 7;
        var best = null;
        for (var dy = -1; dy <= 1; dy++) {
          var ty = c.y + dy;
          var mdY = _resolveMonthTable(ty, calCfg);
          var clampedD = Math.min(t.d, mdY[t.m - 1] || t.d);
          var absY = _ymdToAbsDay(ty, t.m, clampedD, calCfg);
          if (absY === null) continue;
          var dd = absY - c.day;
          if (dd >= -backY && (best === null || dd < best)) best = dd;
        }
        return best !== null ? best : baseDelta;
      }
      if (rep.kind === 'seasonal') {
        var backS = gWin !== null ? gWin : 5;
        var bestS = null;
        for (var sy = -1; sy <= 1; sy++) {
          var sty = c.y + sy;
          var mdS = _resolveMonthTable(sty, calCfg);
          var mLenS = mdS.length || 12;
          var stepM = Math.max(1, Math.round(mLenS / 4));
          for (var qk = 0; qk < 4; qk++) {
            var sm = ((t.m - 1 + qk * stepM) % mLenS) + 1;
            var absS = _ymdToAbsDay(sty, sm, Math.min(t.d, mdS[sm - 1] || t.d), calCfg);
            if (absS === null) continue;
            var ds = absS - c.day;
            if (ds >= -backS && (bestS === null || ds < bestS)) bestS = ds;
          }
        }
        return bestS !== null ? bestS : baseDelta;
      }
      if (rep.kind === 'monthly') {
        var backM = gWin !== null ? gWin : 3;
        var mdCur = _resolveMonthTable(c.y, calCfg);
        var mCount = mdCur.length;
        var bestM = null;
        for (var dm = -1; dm <= 1; dm++) {
          var nm = c.m + dm, ny = c.y;
          if (nm < 1) { ny -= 1; nm = _resolveMonthTable(ny, calCfg).length; }
          else if (nm > mCount) { ny += 1; nm = 1; }
          var mdN = _resolveMonthTable(ny, calCfg);
          var absM = _ymdToAbsDay(ny, nm, Math.min(t.d, mdN[nm - 1] || t.d), calCfg);
          if (absM === null) continue;
          var dmVal = absM - c.day;
          if (dmVal >= -backM && (bestM === null || dmVal < bestM)) bestM = dmVal;
        }
        return bestM !== null ? bestM : baseDelta;
      }
      return baseDelta;
    }

    function addCalDays(dateStr, offsetDays, calCfg) {
      var info = parseCalInfo(dateStr, null, calCfg);
      if (!info) return '';
      var off = Math.floor(Number(offsetDays) || 0);
      if (info.scale === 'day') {
        var nd = Math.max(1, info.day + off);
        return info.fmt === 'zh_day' ? ('第' + nd + '天') : ('Day ' + nd);
      }
      if (info.scale !== 'ymd') return String(dateStr || '');
      var y = info.y, m = info.m, d = info.d + off;
      while (d > 0) {
        var mdPos = _resolveMonthTable(y, calCfg);
        if (d <= mdPos[m - 1]) break;
        d -= mdPos[m - 1];
        m += 1;
        if (m > mdPos.length) { m = 1; y += 1; }
      }
      while (d < 1) {
        m -= 1;
        if (m < 1) { y -= 1; m = _resolveMonthTable(y, calCfg).length; }
        d += _resolveMonthTable(y, calCfg)[m - 1];
      }
      var mm = (m < 10 ? '0' : '') + m;
      var dd = (d < 10 ? '0' : '') + d;
      if (info.fmt === 'iso') return String(y) + '-' + mm + '-' + dd;
      return (info.era ? info.era : '') + String(y) + '年 ' + mm + '月' + dd + '日';
    }

    function parseDayNum(s, calCfg) {
      var info = parseCalInfo(s, null, calCfg);
      return info ? info.day : null;
    }

    function resolveWindowDays(itemWin, worldObj, fallback) {
      var fb = (typeof fallback === 'number' && isFinite(fallback)) ? Math.floor(fallback) : DEFAULT_WINDOW_DAYS;
      var raw = itemWin;
      if (raw === null || raw === undefined || raw === '') {
        if (worldObj && typeof worldObj === 'object') {
          raw = _unVal(worldObj['日历预警天数'], _unVal(worldObj.calendarWindowDays, undefined));
        }
      }
      if (raw === null || raw === undefined || raw === '') return fb;
      var n = Number(raw);
      if (!isFinite(n)) return fb;
      return Math.max(0, Math.min(30, Math.floor(n)));
    }

    function getGameDayKey(sd) {
      var w = (sd && sd['世界']) || {};
      var dateStr = String(_unVal(w['纪年日期'], '') || _unVal(w['日期'], '') || _unVal(w['当前日期'], '') || '').trim();
      if (dateStr) return dateStr;
      var dayNum = _unVal(w['天数'], null);
      if (dayNum == null) dayNum = _unVal(w['第几天'], null);
      if (dayNum != null && String(dayNum).trim() !== '') return 'D' + String(dayNum).trim();
      var timeStr = String(_unVal(w['时间'], '') || '').trim();
      var m = timeStr.match(/第?\s*(\d+)\s*天|(\d{1,4}[-\/年]\d{1,2}[-\/月]\d{1,2})/);
      if (m) return m[2] || ('D' + m[1]);
      return 'D0';
    }

    function sanitizeCalText(txt) {
      var s = String(txt || '').trim();
      if (!s) return '';
      return s
        .replace(/[【\[（(][^】\]）)]*(?:真相|幕后|黑手|内幕|剧透|阴谋|隐藏|真实意图|结局|spoiler|truth|secret|mastermind)[^】\]）)]*[】\]）)]/gi, '')
        .replace(/(?:^|[；;。\n])\s*(?:真相|幕后|黑手|真实意图|结局|暗线|内幕|真凶|阴谋|剧透|secret|truth|spoiler|mastermind)\s*[：:=][^；;。\n]*/gi, '')
        .replace(/\s{2,}/g, ' ')
        .trim();
    }

    function scrubCalendarSpoilers(obj) {
      if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return obj;
      var cp = Object.assign({}, obj);
      for (var i = 0; i < CAL_SPOILER_KEYS.length; i++) {
        if (CAL_SPOILER_KEYS[i] in cp) delete cp[CAL_SPOILER_KEYS[i]];
      }
      return cp;
    }

    function isItemRevealed(obj) {
      if (!obj || typeof obj !== 'object') return false;
      if (_unVal(obj['已揭示'], false) === true || _unVal(obj.revealed, false) === true) return true;
      var lv = String(_unVal(obj['揭示层级'], _unVal(obj.revealStage, '')) || '').trim().toUpperCase();
      if (lv === 'L2' || lv === 'L3' || lv === 'C2' || lv === 'C3') return true;
      var kn = String(_unVal(obj['已知'], '') || '').trim();
      return kn === '获知全貌' || kn === '深查' || kn === '已揭晓';
    }

    function classifyCalStage(item, curDateStr, calCfg, worldObj) {
      var it = (item && typeof item === 'object') ? item : {};
      var dateStr = String(_unVal(it['目标日'], '') || _unVal(it.date, '') || _unVal(it['日期'], '') || _unVal(it['下次日'], '') || '').trim();
      var rep = String(_unVal(it['周期'], '') || _unVal(it.repeat, '') || '').trim();
      var win = resolveWindowDays(it['预警天数'] != null ? it['预警天数'] : it.windowDays, worldObj, DEFAULT_WINDOW_DAYS);
      var rawGrace = it['宽限天数'] != null ? it['宽限天数'] : (it.graceDays != null ? it.graceDays : DEFAULT_GRACE_DAYS);
      var grace = Math.max(0, Math.min(14, isFinite(Number(rawGrace)) ? Math.floor(Number(rawGrace)) : DEFAULT_GRACE_DAYS));
      var mandatory = Boolean(_unVal(it['必发'], false) === true || _unVal(it.mandatory, false) === true || String(_unVal(it['级别'], '') || '') === '必发');
      var status = String(_unVal(it['状态'], '') || _unVal(it.status, '') || '').trim();
      var attitude = String(_unVal(it['玩家态度'], '') || _unVal(it.playerChoice, '') || _unVal(it['玩家响应'], '') || _unVal(it['玩家处理'], '') || '').trim();
      var postponeUntil = String(_unVal(it['延期至'], '') || _unVal(it.postponeUntil, '') || _unVal(it['延后至日'], '') || '').trim();
      var revealed = isItemRevealed(it);
      var delta = dateStr ? diffCalDays(dateStr, curDateStr, calCfg, rep, grace) : null;

      var isAttitudeSkipped = /^(婉拒|旁观|已委托|已处理|已忽略|已跳过|不参与)$/.test(attitude);
      var postponed = false;
      var pDelta = null;
      if (postponeUntil && curDateStr) {
        pDelta = diffCalDays(postponeUntil, curDateStr, calCfg, null);
        if (pDelta !== null && pDelta > 0) postponed = true;
      }
      var isPostponeDue = (pDelta !== null && pDelta === 0);
      var isPostponeGrace = (mandatory && pDelta !== null && pDelta < 0 && pDelta >= -grace);
      var isClosedStatus = /^(已落幕|已结案|已结束|已完成|已取消|已过期|已了结|已失效)$/.test(status);
      var isDeferred = status === '临险顺延';

      var stage = 'C0';
      if (isClosedStatus) {
        stage = 'C3';
      } else if (postponed) {
        stage = (pDelta !== null && pDelta >= 1 && pDelta <= win) ? 'C1' : 'C0';
      } else if (isDeferred || revealed || isPostponeDue || isPostponeGrace || delta === 0 || (mandatory && delta !== null && delta < 0 && delta >= -grace)) {
        stage = 'C2';
      } else if (delta !== null && delta >= 1 && delta <= win) {
        stage = 'C1';
      } else if (delta !== null && delta < 0) {
        stage = 'C3';
      } else {
        stage = 'C0';
      }

      var reason = isClosedStatus ? 'closed'
        : (postponed ? 'postponed'
          : (isDeferred ? 'postponed_risk'
            : (revealed ? 'revealed'
              : (isPostponeDue ? 'postpone_due'
                : (delta === 0 ? 'on_day'
                  : ((isPostponeGrace || (mandatory && delta !== null && delta < 0 && delta >= -grace)) ? 'grace_window' : ''))))));

      return {
        stage: stage,
        delta: delta,
        windowDays: win,
        graceDays: grace,
        mandatory: mandatory,
        deferred: isDeferred,
        reason: reason,
        revealed: revealed,
        status: status,
        attitude: attitude,
        skipped: isAttitudeSkipped,
        postponed: postponed,
        postponeUntil: postponeUntil
      };
    }

    function sanitizePublicCalEvent(raw) {
      if (!raw || typeof raw !== 'object') return null;
      var safe = {
        id: String(raw.id || raw['公开名目'] || raw.title || raw['标题'] || '').trim(),
        district: normalizeRegionName(sanitizeCalText(raw['大区'] || raw.district || raw['区域'] || '')),
        date: String(raw['目标日'] || raw.date || raw['日期'] || '').trim(),
        title: sanitizeCalText(raw['公开名目'] || raw.title || raw['公开标题'] || raw['标题'] || ''),
        teaser: sanitizeCalText(raw['预告'] || raw.teaser || raw['公开预告'] || raw['表层简介'] || ''),
        rumor: sanitizeCalText(raw.rumor || raw['风声传闻'] || raw['风声'] || raw['表层风声'] || ''),
        windowDays: raw['预警天数'] != null ? raw['预警天数'] : raw.windowDays,
        graceDays: raw['宽限天数'] != null ? raw['宽限天数'] : raw.graceDays,
        mandatory: Boolean(raw['必发'] === true || raw.mandatory === true),
        entryMode: String(raw['入口方式'] || raw.entryMode || '').trim(),
        actorRole: String(raw['发起方角色'] || raw.actorRole || '').trim(),
        repeat: String(raw['周期'] || raw.repeat || '').trim()
      };
      if (!safe.title) return null;
      if (!safe.id) safe.id = safe.title;
      safe.memId = makeMemId('ev', safe.id);
      return safe;
    }

    function _upsertCustomEvent(evObj, packId) {
      if (!evObj || typeof evObj !== 'object') return false;
      var eid = String(evObj.id || evObj['公开名目'] || evObj.title || evObj['标题'] || '').trim();
      if (!eid) return false;
      var copy = Object.assign({}, evObj, { id: eid });
      if (packId) copy._packId = packId;
      var idx = -1;
      for (var i = 0; i < _customPacks.length; i++) {
        if (_customPacks[i].id === eid) { idx = i; break; }
      }
      if (idx >= 0) _customPacks[idx] = copy;
      else _customPacks.push(copy);
      return true;
    }

    function registerPublicPack(pack) {
      if (!pack || typeof pack !== 'object') return false;
      if (Array.isArray(pack)) {
        var anyArr = false;
        for (var ai = 0; ai < pack.length; ai++) {
          if (_upsertCustomEvent(pack[ai], '')) anyArr = true;
        }
        return anyArr;
      }
      if (Array.isArray(pack.events)) {
        var pid = String(pack.id || pack.packId || '').trim();
        if (pid) {
          for (var ri = _customPacks.length - 1; ri >= 0; ri--) {
            if (_customPacks[ri] && _customPacks[ri]._packId === pid) _customPacks.splice(ri, 1);
          }
        }
        var added = 0;
        for (var ei = 0; ei < pack.events.length; ei++) {
          if (_upsertCustomEvent(pack.events[ei], pid)) added++;
        }
        return added > 0 || pack.events.length === 0;
      }
      return _upsertCustomEvent(pack, '');
    }

    function unregisterPublicPack(id) {
      var pid = String(id || '').trim();
      if (!pid) return false;
      var removed = false;
      for (var i = _customPacks.length - 1; i >= 0; i--) {
        if (_customPacks[i] && (_customPacks[i].id === pid || _customPacks[i]._packId === pid)) {
          _customPacks.splice(i, 1);
          removed = true;
        }
      }
      return removed;
    }

    function listPublicCalEvents(opts) {
      var o = (opts && typeof opts === 'object') ? opts : {};
      var includeRouter = Boolean(o.includeRouterFields);
      var host = o.globalObj || (typeof globalThis !== 'undefined' ? globalThis : null);
      var rawSrc = BUILTIN_PUBLIC_EVENTS.slice().concat(_customPacks);
      try {
        ['ChordCalendarPacks', 'ChordCalendarPublicPacks'].forEach(function (pkName) {
          if (host && Array.isArray(host[pkName])) rawSrc = rawSrc.concat(host[pkName]);
        });
      } catch (e) {}
      var rawList = [];
      for (var fi = 0; fi < rawSrc.length; fi++) {
        var item = rawSrc[fi];
        if (!item || typeof item !== 'object') continue;
        if (Array.isArray(item.events)) {
          for (var fj = 0; fj < item.events.length; fj++) {
            if (item.events[fj] && typeof item.events[fj] === 'object') rawList.push(item.events[fj]);
          }
        } else {
          rawList.push(item);
        }
      }
      var out = [];
      var seen = {};
      for (var i = 0; i < rawList.length; i++) {
        var p = rawList[i];
        if (!p || typeof p !== 'object') continue;
        var sp = sanitizePublicCalEvent(p);
        if (!sp || seen[sp.id]) continue;
        seen[sp.id] = 1;
        if (includeRouter) {
          out.push({
            id: sp.id,
            memId: sp.memId,
            district: sp.district,
            date: sp.date,
            title: sp.title,
            windowDays: sp.windowDays,
            graceDays: sp.graceDays,
            mandatory: sp.mandatory,
            entryMode: sp.entryMode,
            actorRole: sp.actorRole,
            repeat: sp.repeat,
            teaser: sp.teaser,
            rumor: sp.rumor,
            foreshadow: String(p.foreshadow || p['表层风声'] || p['预告'] || sp.rumor || sp.teaser || ''),
            truth: String(p.truth || p.unlockedTruth || p['真相'] || p['当日真相'] || sp.teaser || ''),
            past: String(p.past || p.aftermath || p['余波'] || p['落幕余波'] || '')
          });
        } else {
          out.push(sp);
        }
      }
      return out;
    }

    function buildSchedMemIds(schedList) {
      var seen = {};
      var arr = Array.isArray(schedList) ? schedList : [];
      var out = [];
      for (var i = 0; i < arr.length; i++) {
        var sc = arr[i];
        var baseId = makeMemId('sched', (sc && typeof sc === 'object') ? sc : ('sched_' + _shortHash(String(sc || ''))));
        seen[baseId] = (seen[baseId] || 0) + 1;
        out.push(baseId + (seen[baseId] > 1 ? ('#' + seen[baseId]) : ''));
      }
      return out;
    }

    function collectStatCalFlags(rec) {
      var pinned = {}, handled = {};
      var pArr = (rec && Array.isArray(rec['日历置顶'])) ? rec['日历置顶'] : [];
      var hArr = (rec && Array.isArray(rec['日历已处理'])) ? rec['日历已处理'] : [];
      for (var i = 0; i < pArr.length; i++) { var s1 = String(pArr[i] || '').trim(); if (s1) pinned[s1] = 1; }
      for (var j = 0; j < hArr.length; j++) { var s2 = String(hArr[j] || '').trim(); if (s2) handled[s2] = 1; }
      return { pinned: pinned, handled: handled };
    }

    function listWorldCalNodesPublic(w) {
      var arr = (w && Array.isArray(w['日历节点'])) ? w['日历节点'] : [];
      var out = [];
      for (var idx = 0; idx < arr.length; idx++) {
        var cn = arr[idx];
        if (!cn || typeof cn !== 'object') continue;
        var title = sanitizeCalText(cn['公开名目'] || cn.title || cn['标题'] || '');
        if (!title) continue;
        var id = String(cn.id || ('wcal_' + _shortHash(title + '|' + String(cn['目标日'] || cn.date || cn['日期'] || '')))).trim();
        var memId = String(cn.memId || makeMemId('node', id)).trim();
        out.push({
          id: id,
          memId: memId,
          district: normalizeRegionName(sanitizeCalText(cn['大区'] || cn.district || cn['区域'] || '')),
          date: String(cn['目标日'] || cn.date || cn['日期'] || '').trim(),
          title: title,
          mandatory: Boolean(cn['必发'] === true || cn.mandatory === true),
          status: String(cn['状态'] || cn.status || '').trim(),
          attitude: String(cn['玩家态度'] || cn.playerChoice || cn['玩家响应'] || '').trim(),
          postponeUntil: String(cn['延期至'] || cn.postponeUntil || cn['延后至日'] || '').trim(),
          entryMode: String(cn['入口方式'] || cn.entryMode || '').trim(),
          actorRole: String(cn['发起方角色'] || cn.actorRole || '').trim(),
          teaser: sanitizeCalText(cn['预告'] || cn.teaser || cn['公开预告'] || '自定义世界公开日程节点'),
          rumor: sanitizeCalText(cn['预告'] || cn.surfaceWhisper || cn['表层风声'] || cn['风声'] || ''),
          windowDays: cn['预警天数'] != null ? cn['预警天数'] : cn.windowDays,
          graceDays: cn['宽限天数'] != null ? cn['宽限天数'] : cn.graceDays,
          repeat: String(cn['周期'] || cn.repeat || '').trim()
        });
      }
      return out;
    }

    var ChordCalendarCore = {
      DEFAULT_WINDOW_DAYS: DEFAULT_WINDOW_DAYS,
      DEFAULT_GRACE_DAYS: DEFAULT_GRACE_DAYS,
      CAL_SPOILER_KEYS: CAL_SPOILER_KEYS,
      CAL_SPOILER_KEY_RE: CAL_SPOILER_KEY_RE,
      BUILTIN_PUBLIC_EVENTS: BUILTIN_PUBLIC_EVENTS,
      normalizeRegionName: normalizeRegionName,
      makeMemId: makeMemId,
      isBattleRisk: isBattleRisk,
      isInRiskState: isInRiskState,
      classifyCalStage: classifyCalStage,
      registerCalendarAdapter: registerCalendarAdapter,
      unregisterCalendarAdapter: unregisterCalendarAdapter,
      listCalendarAdapters: listCalendarAdapters,
      registerPublicPack: registerPublicPack,
      unregisterPublicPack: unregisterPublicPack,
      parseCalInfo: parseCalInfo,
      diffCalDays: diffCalDays,
      addCalDays: addCalDays,
      parseDayNum: parseDayNum,
      resolveWindowDays: resolveWindowDays,
      getGameDayKey: getGameDayKey,
      sanitizeCalText: sanitizeCalText,
      scrubCalendarSpoilers: scrubCalendarSpoilers,
      isItemRevealed: isItemRevealed,
      sanitizePublicCalEvent: sanitizePublicCalEvent,
      listPublicCalEvents: listPublicCalEvents,
      buildSchedMemIds: buildSchedMemIds,
      collectStatCalFlags: collectStatCalFlags,
      listWorldCalNodesPublic: listWorldCalNodesPublic
    };
    return ChordCalendarCore;
  })();
  /*__CALENDAR_CORE_END__*/

  function parseDayNum(raw, calCfg) {
    return ChordCalendarCore.parseDayNum(raw, calCfg);
  }

  function expCapByRank(r) {
    if (r <= 3) return 3;
    if (r <= 6) return 5;
    if (r <= 8) return 8;
    return 10;
  }

  function qualityByRank(r) {
    if (r <= 2) return '绿';
    if (r <= 4) return '蓝';
    if (r <= 6) return '紫';
    if (r <= 8) return '橙';
    return '红';
  }

  function getMvu() {
    try { if (P && P.Mvu && typeof P.Mvu.getMvuData === 'function') return P.Mvu; } catch (e) {}
    try { if (typeof Mvu !== 'undefined' && Mvu && typeof Mvu.getMvuData === 'function') return Mvu; } catch (e) {}
    return null;
  }

  function getRoster() {
    try { if (P && P.__njRoster && typeof P.__njRoster === 'object') return P.__njRoster; } catch (e) {}
    return {};
  }

  function hasAnyKey(obj) {
    if (!obj || typeof obj !== 'object') return false;
    for (const k in obj) {
      if (Object.prototype.hasOwnProperty.call(obj, k)) return true;
    }
    return false;
  }

  function getLatestFloorId() {
    try {
      if (typeof getLastMessageId === 'function') return String(getLastMessageId());
      const ctx = P.SillyTavern && P.SillyTavern.getContext ? P.SillyTavern.getContext() : null;
      if (ctx && Array.isArray(ctx.chat)) return String(ctx.chat.length - 1);
    } catch (e) {}
    return 'latest';
  }

  function buildStatFingerprint(sd) {
    if (!sd || typeof sd !== 'object') return '';
    const w = sd.世界 || {}, h = sd.主角 || {}, bt = sd.战斗 || {}, cr = sd.回廊 || {};
    const team = sd.队伍 && typeof sd.队伍 === 'object' ? sd.队伍 : {};
    const bag = sd.背包 && typeof sd.背包 === 'object' ? sd.背包 : {};
    const orders = Array.isArray(sd.工坊订单) ? sd.工坊订单 : [];
    const tasks = sd.任务 && typeof sd.任务 === 'object' ? sd.任务 : {};
    const present = sd.在场角色 && typeof sd.在场角色 === 'object' ? sd.在场角色 : {};
    const reg = sd.区域机制 && typeof sd.区域机制 === 'object' ? sd.区域机制 : {};
    const rec = sd.记录 && typeof sd.记录 === 'object' ? sd.记录 : {};
    const ev = sd.事件 && typeof sd.事件 === 'object' ? sd.事件 : {};
    const oa = sd.原创剧情 && typeof sd.原创剧情 === 'object' ? sd.原创剧情 : {};
    const teamSig = Object.keys(team).map(k => {
      const u = team[k] || {};
      return k + ':' + String(u.阶位 || '') + ':' + String(u.谐能 ?? '') + ':' + String(u.谐能上限 ?? '') + ':' + String(u.在队 ?? '') + ':' + (Array.isArray(u.招式) ? u.招式.length : 0);
    }).join(',');
    const bagKeys = Object.keys(bag);
    const taskKeys = Object.keys(tasks);
    const evSig = Object.keys(ev).map(k => k + ':' + String((ev[k] || {}).阶段 || '') + ':' + String((ev[k] || {}).上次 || '')).join(',');
    const oaSig = Object.keys(oa).map(k => k + ':' + String((oa[k] || {}).阶段 ?? '') + ':' + String((oa[k] || {}).上次推进 || '')).join(',');
    const regSig = Object.keys(reg).map(rk => rk + ':' + (reg[rk] && typeof reg[rk] === 'object' ? Object.keys(reg[rk]).length : 0)).join(',');
    const chainRaw = rec.因果链;
    const chainLen = Array.isArray(chainRaw) ? chainRaw.length : (chainRaw && typeof chainRaw === 'object' ? Object.keys(chainRaw).length : 0);
    const btLivingCount = typeof countLivingEnemies === 'function' ? countLivingEnemies(bt) : 0;
    const bagSig = bagKeys.slice().sort().map(k => {
      const it = bag[k];
      if (!it || typeof it !== 'object') return k + '=' + String(it ?? '');
      return k + '=' + String(unVal(it.数量, '') ?? '') + '/' + String(it.装备者 || '') + '/' + String(it.校准 || '');
    }).join(',');
    const orderSig = orders.length + ':' + orders.map(o => String(o || '')).join(';');
    const promiseSig = Array.isArray(rec.承诺账) ? rec.承诺账.map(x => String(x || '')).join(';') : '';
    let boardSig = '';
    try {
      boardSig = bt.战盘 && typeof bt.战盘 === 'object' ? JSON.stringify(bt.战盘) : String(bt.战盘 || '');
    } catch (e) { boardSig = String(bt.战盘 || ''); }
    return [
      String(w.纪年日期 || ''), String(w.当前大区 || ''),
      Array.isArray(w.激活大区) ? w.激活大区.join(',') : '',
      String(h.阶位 || ''), String(h.待分配升格 ?? ''), String(h.成长架构 || ''), String(h.封印招式槽数 ?? ''),
      String(unVal(h.弦币, '') ?? ''), String(unVal(h.理智, '') ?? ''),
      String(unVal(bt.状态, '') || '') + ':' + btLivingCount + ':' + boardSig, String(cr.类型 || ''),
      teamSig, bagKeys.length + ':' + bagSig,
      orderSig,
      taskKeys.length + ':' + taskKeys.slice(-2).join(','),
      evSig, oaSig, String(rec.休整锚点 || ''), promiseSig,
      Object.keys(present).length, regSig, chainLen
    ].join('|');
  }

  let lastPrevFloorId = null;
  let lastPrevStat = null;
  function getPrevStat(curFloorId) {
    const M = getMvu();
    if (!M) return null;
    const fid = curFloorId || getLatestFloorId();
    if (fid && fid === lastPrevFloorId && lastPrevStat) return lastPrevStat;
    try {
      const ctx = P.SillyTavern && P.SillyTavern.getContext ? P.SillyTavern.getContext() : null;
      const len = ctx && Array.isArray(ctx.chat) ? ctx.chat.length : 0;
      for (let f = len - 2; f >= 0 && f >= len - 6; f--) {
        const d = M.getMvuData({ type: 'message', message_id: f });
        if (d && d.stat_data && typeof d.stat_data === 'object') {
          lastPrevFloorId = fid;
          lastPrevStat = d.stat_data;
          return d.stat_data;
        }
      }
    } catch (e) {}
    return null;
  }

  function settleWorkshopOrders(sd, prevSd) {
    if (!Array.isArray(sd.工坊订单) || !sd.工坊订单.length) return 0;
    const calCfg = (sd.世界 && sd.世界.历法配置) || null;
    const curDay = parseDayNum(sd.世界 && sd.世界.纪年日期, calCfg);
    const prevDay = parseDayNum(prevSd && prevSd.世界 && prevSd.世界.纪年日期, calCfg);
    const delta = (curDay !== null && prevDay !== null && curDay > prevDay) ? (curDay - prevDay) : 0;
    let changed = 0;
    const dayRe = /剩余?\s*(\d+(?:\.\d+)?)(?:\s*\/\s*(\d+(?:\.\d+)?))?\s*天/;
    sd.工坊订单 = sd.工坊订单.map(raw => {
      const s = String(raw || '').trim();
      if (!s || /\[可取货\]/.test(s)) return s;
      const m = s.match(dayRe);
      if (!m) return s;
      const left = Number(m[1]);
      const total = m[2] !== undefined ? m[2] : null;
      if (!Number.isFinite(left)) return s;
      if (left <= 0) {
        changed++;
        return s + ' [可取货]';
      }
      if (delta <= 0) return s;
      const nextRaw = Math.max(0, Math.round((left - delta) * 10) / 10);
      const repl = total !== null ? ('剩 ' + nextRaw + '/' + total + ' 天') : ('剩 ' + nextRaw + ' 天');
      let out = s.replace(dayRe, repl);
      if (nextRaw === 0 && !/\[可取货\]/.test(out)) {
        out = out + ' [可取货]';
      }
      changed++;
      return out;
    });
    return changed;
  }

  function syncRankAndEnergy(sd, prevSd) {
    let changed = 0;
    const hero = sd.主角;
    const team = sd.队伍 && typeof sd.队伍 === 'object' ? sd.队伍 : (sd.队伍 = {});
    const prevHeroRank = parseRankNum(unVal(prevSd && prevSd.主角 && prevSd.主角.阶位, ''));
    const curHeroRank = parseRankNum(unVal(hero && hero.阶位, ''));

    if (hero && curHeroRank > 0) {
      const hu = team.主角 && typeof team.主角 === 'object' ? team.主角 : (team.主角 = {});
      const targetMax = curHeroRank + 2;
      const heroRankVal = unVal(hero.阶位, '');
      if (unVal(hu.阶位, '') !== heroRankVal) { hu.阶位 = heroRankVal; changed++; }
      if (Number(unVal(hu.谐能上限, NaN)) !== targetMax) { hu.谐能上限 = targetMax; changed++; }
      if (prevHeroRank > 0 && curHeroRank > prevHeroRank) {
        const gain = curHeroRank - prevHeroRank;
        hu.谐能 = targetMax;
        if (!Array.isArray(hu.招式)) hu.招式 = [];
        while (hu.招式.length < curHeroRank) hu.招式.push('【空槽·待谱写】');
        hero.历练 = '0/' + expCapByRank(curHeroRank);
        hero.本阶属性微调 = '0/4';
        hero.待分配升格 = Math.max(0, Number(unVal(hero.待分配升格, 0)) || 0) + gain;
        changed++;
      } else {
        const curEn = Number(unVal(hu.谐能, NaN));
        if (Number.isFinite(curEn)) {
          const clampedEn = Math.max(0, Math.min(targetMax, curEn));
          if (hu.谐能 !== clampedEn) { hu.谐能 = clampedEn; changed++; }
        }
      }
    }

    const prevTeam = (prevSd && prevSd.队伍 && typeof prevSd.队伍 === 'object') ? prevSd.队伍 : {};
    Object.keys(team).forEach(name => {
      if (name === '主角') return;
      const u = team[name];
      if (!u || typeof u !== 'object') return;
      const r = parseRankNum(unVal(u.阶位, ''));
      if (r <= 0) return;
      const targetMax = r + 2;
      if (Number(unVal(u.谐能上限, NaN)) !== targetMax) { u.谐能上限 = targetMax; changed++; }
      const pr = parseRankNum(unVal(prevTeam[name] && prevTeam[name].阶位, ''));
      if (pr > 0 && r > pr) {
        u.谐能 = targetMax;
        if (!Array.isArray(u.招式)) u.招式 = [];
        while (u.招式.length < r) u.招式.push('【空槽·待谱写】');
        if (u.历练 !== undefined) u.历练 = '0/' + expCapByRank(r);
        changed++;
      } else {
        const curEn = Number(unVal(u.谐能, NaN));
        if (Number.isFinite(curEn)) {
          const clampedEn = Math.max(0, Math.min(targetMax, curEn));
          if (u.谐能 !== clampedEn) { u.谐能 = clampedEn; changed++; }
        }
      }
    });
    return changed;
  }

  function syncRosterJoinLeave(sd, prevSd) {
    let changed = 0;
    const isIsolated = isWorldIsolated(sd);
    const team = sd.队伍 && typeof sd.队伍 === 'object' ? sd.队伍 : {};
    const prevTeam = (prevSd && prevSd.队伍 && typeof prevSd.队伍 === 'object') ? prevSd.队伍 : {};
    const bag = sd.背包 && typeof sd.背包 === 'object' ? sd.背包 : (sd.背包 = {});
    const roster = getRoster();

    // 1. Newly joined roster members（世界观隔离模式绝不注入原版诺亚和弦内置花名册，但保留 1.5 自建队友武装同步与 2 离队清理）
    const rosterReady = hasAnyKey(roster);
    let deferredRoster = false;
    const moveHeadKey = (raw) => String(raw || '').trim().split(/[（(|｜:：]/)[0].replace(/\s+/g, '').trim();
    if (!isIsolated) {
    Object.keys(team).forEach(name => {
      if (name === '主角') return;
      const uRaw = team[name];
      if (!rosterReady) {
        const needsInitEarly = !prevTeam[name] || (uRaw && typeof uRaw === 'object' && (!uRaw.阶位 || uRaw.谐能上限 === undefined || !Array.isArray(uRaw.招式) || uRaw.招式.length < 5));
        if (needsInitEarly) deferredRoster = true;
        return;
      }
      const rec = roster[name];
      if (!Array.isArray(rec)) return;
      const rosterMoves = Array.isArray(rec[3]) ? rec[3] : [];
      const curMoves = (uRaw && Array.isArray(uRaw.招式)) ? uRaw.招式 : [];
      const hasCompiled = curMoves.some(mv => /[|｜]|效果\[/.test(String(mv || '')));
      const isIsolated = !!(sd.世界 && isTrue(sd.世界.世界观隔离));
      // 方案A懒加载编译保护 + 世界观隔离保护：AI已编译完整契约招式或处于隔离世界观时，绝不以花名册旧短名追加/合流
      const allowRosterMoves = !isIsolated && !hasCompiled;
      const needsMoveUnion = allowRosterMoves && rosterMoves.length > 0 && curMoves.length < rosterMoves.length;
      const needsInit = !prevTeam[name] || (uRaw && typeof uRaw === 'object' && (!uRaw.阶位 || uRaw.谐能上限 === undefined));
      if (!needsInit && !needsMoveUnion) return;
      const u = (team[name] && typeof team[name] === 'object') ? team[name] : (team[name] = {});
      const rankStr = u.阶位 || rec[0] || '三阶·锐锋';
      const rNum = parseRankNum(rankStr) || 3;
      const maxEn = rNum + 2;
      if (!u.阶位) { u.阶位 = rankStr; changed++; }
      if (!u.相位 && rec[1]) { u.相位 = rec[1]; changed++; }
      if (!u.伤势) { u.伤势 = '完好'; changed++; }
      if (u.谐能上限 === undefined) { u.谐能上限 = maxEn; changed++; }
      if (u.谐能 === undefined) { u.谐能 = maxEn; changed++; }
      if (u.在队 === undefined) { u.在队 = true; changed++; }
      if (!u.历练) { u.历练 = '0/' + expCapByRank(rNum); changed++; }
      if (!Array.isArray(u.招式)) { u.招式 = []; changed++; }
      if (allowRosterMoves && rosterMoves.length > 0 && u.招式.length < rosterMoves.length) {
        const seenHeads = new Set(u.招式.map(moveHeadKey).filter(Boolean));
        rosterMoves.forEach(rm => {
          const hk = moveHeadKey(rm);
          if (hk && !seenHeads.has(hk)) {
            u.招式.push(rm);
            seenHeads.add(hk);
            changed++;
          }
        });
      }
      if (!u.职业 && Array.isArray(rec[5]) && rec[5].length >= 5 && rec[5][0] && rec[5][2]) {
        const j = rec[5];
        const jTierDef = rNum >= 9 ? '宗师' : (rNum >= 7 ? '大师' : (rNum >= 5 ? '专精' : (rNum >= 3 ? '熟练' : '见习')));
        const parseJT = raw => {
          const st = String(raw || '').trim();
          const mt = st.match(/[（(](见习|熟练|熟手|进阶|专精|大师|宗师)[）)]/);
          const rawTier = mt ? mt[1] : jTierDef;
          const tier = (rawTier === '进阶' || rawTier === '熟手') ? '熟练' : rawTier;
          return { name: mt ? st.replace(/\s*[（(](见习|熟练|熟手|进阶|专精|大师|宗师)[）)]\s*/g, '').trim() : st, tier };
        };
        const cb = parseJT(j[0]), lf = parseJT(j[2]);
        u.职业 = '战·' + cb.name + '(' + cb.tier + ')[' + j[1] + '] / 生·' + lf.name + '(' + lf.tier + ')[' + j[3] + '｜' + j[4] + ']';
        changed++;
      }

      const gear = rec[4];
      if (Array.isArray(gear) && gear[0]) {
        const gName = String(gear[0]).trim();
        if (gName && !bag[gName]) {
          bag[gName] = {
            类别: '装备',
            数量: 1,
            品质: gear[2] || qualityByRank(rNum),
            效果: '绑定本命武装；' + String(gear[3] || (name + '随身本命武装')),
            部位: gear[1] || '武器',
            装备者: name,
            校准: '',
          };
          changed++;
        }
      }
    });
    }

    // 1.5 Sync equipped bag items -> team[name].随身武装 (covers both roster and custom/isolated allies)
    Object.keys(team).forEach(name => {
      if (name === '主角') return;
      const u = team[name];
      if (!u || typeof u !== 'object') return;
      const owned = [];
      Object.keys(bag).forEach(itemName => {
        const it = bag[itemName];
        if (!it || typeof it !== 'object') return;
        if (String(it.装备者 || '').trim() !== name) return;
        owned.push({
          名称: itemName,
          品质: String(it.品质 || '蓝').trim() || '蓝',
          类型: String(it.部位 || '武器').trim() || '武器',
          说明: String(it.效果 || '').trim()
        });
      });
      if (!owned.length) return;
      if (!Array.isArray(u.随身武装)) { u.随身武装 = []; changed++; }
      const existingNames = new Set(u.随身武装.map(x => String((x && typeof x === 'object') ? (x.名称 || x.name || '') : x).trim()).filter(Boolean));
      owned.forEach(eq => {
        if (!existingNames.has(eq.名称)) {
          u.随身武装.push(eq);
          existingNames.add(eq.名称);
          changed++;
        }
      });
    });

    // 2. Removed members -> clean bound gear, unequip normal gear (单区卡缺席外区角色保留原档装备绝不清空)
    Object.keys(prevTeam).forEach(name => {
      if (name === '主角' || team[name]) return;
      if (!isIsolated && rosterReady && !Array.isArray(roster[name])) return;
      Object.keys(bag).forEach(itemName => {
        const item = bag[itemName];
        if (!item || typeof item !== 'object') return;
        if (String(item.装备者 || '').trim() !== name) return;
        if (String(item.效果 || '').startsWith('绑定本命武装；')) {
          delete bag[itemName];
          changed++;
        } else {
          item.装备者 = '';
          changed++;
        }
      });
    });

    if (deferredRoster) scheduleRosterRetry();
    return changed;
  }

  let rosterRetryTimer = null;
  let rosterRetryCount = 0;
  function scheduleRosterRetry() {
    if (rosterRetryTimer || rosterRetryCount >= 3) return;
    rosterRetryCount++;
    const retryToken = getHostChatToken();
    LOG('花名册 P.__njRoster 尚未就绪，排期第 ' + rosterRetryCount + ' 次延迟补齐');
    rosterRetryTimer = setTimeout(async () => {
      rosterRetryTimer = null;
      if (cleaned) return;
      const roster = getRoster();
      if (!hasAnyKey(roster)) {
        if (rosterRetryCount < 3) scheduleRosterRetry();
        else LOG('告警：花名册 P.__njRoster 仍未加载（请检查「调律大本营 · 双页操作台」是否启用）');
        return;
      }
      try {
        const mvuBus = getHostMvu();
        if (mvuBus) {
          let synced = 0;
          const res = await mvuBus.commit((sd) => {
            const n = syncRosterJoinLeave(sd, {});
            if (n <= 0) return false;
            synced = n;
            lastSettledFloorId = getLatestFloorId();
            lastSettledFp = buildStatFingerprint(sd);
          }, { runGuard: false, chatToken: retryToken || getHostChatToken(), source: 'guardian.roster_retry' });
          if (res && res.ok && synced > 0) {
            LOG('延迟补齐完成：已同步 ' + synced + ' 处入队字段与绑定本命装');
          }
          rosterRetryCount = 0;
          return;
        }
        const M = getMvu();
        if (!M || typeof M.getMvuData !== 'function') return;
        const cur = M.getMvuData({ type: 'message', message_id: 'latest' });
        if (!cur || !cur.stat_data) return;
        const n = syncRosterJoinLeave(cur.stat_data, {});
        if (n > 0) {
          lastSettledFloorId = getLatestFloorId();
          lastSettledFp = buildStatFingerprint(cur.stat_data);
          if (await fallbackReplaceMvuData(cur, M)) {
            LOG('延迟补齐完成：已同步 ' + n + ' 处入队字段与绑定本命装');
          }
        }
        rosterRetryCount = 0;
      } catch (e) {
        LOG('延迟补齐异常', e);
      }
    }, 1500);
  }

  function unVal(v, d = '') {
    let cur = v;
    for (let i = 0; i < 4; i++) {
      if (Array.isArray(cur) && cur.length === 2 && typeof cur[1] === 'string' && (cur[0] == null || typeof cur[0] !== 'function')) {
        cur = cur[0];
      } else break;
    }
    return cur == null ? d : cur;
  }

  const BATTLE_ACTIVE_RE = /^(?:进行中|战斗中|交战中|交战|开战|开战中|已开战|开打|激战|激战中|接敌|接敌中|交火|交火中|交锋中|交锋|对峙中|备战|备战中|演武中|切磋中|进行|第\s*\d+\s*回合|active|in_progress|ongoing|combat)(?:[\s·・:：\-—(（\[【].*)?$/i;
  const BATTLE_END_RE = /^(?:无|已结束|结束|胜利|战败|败北|撤退|休战|完结|已完结|已结算|和平|非战斗|停止|none|ended|idle|closed|victory|defeat|retreat)(?:[\s·・:：\-—(（\[【].*)?$/i;
  const BATTLE_EXPLICIT_END_RE = /^(?:已结束|结束|胜利|战败|败北|撤退|休战|完结|已完结|已结算|停止|ended|closed|victory|defeat|retreat)(?:[\s·・:：\-—(（\[【].*)?$/i;
  const EMPTY_PLACEHOLDER_RE = /^(?:无|空|暂无|没有|已清空|已清除|已击败|已消灭|全部击败|全灭|none|null|empty|n\/a|—|-|－|~)$/i;
  const META_ENEMY_KEYS_RE = /^(?:说明|描述|备注|注释|_comment|\$)/i;
  const DEAD_UNIT_STATUS_RE = /^(?:阵亡|死亡|已阵亡|已死亡|已击败|已消灭|已清除|已击破|撤退|败北|dead|defeated)$/i;

  function normBattleStatus(raw) {
    const s = String(unVal(raw, '无') ?? '无').trim();
    if (!s || BATTLE_END_RE.test(s)) return '无';
    if (BATTLE_ACTIVE_RE.test(s)) return '进行中';
    return s;
  }

  function isLivingEnemyEntry(entry) {
    if (entry === null || entry === undefined) return false;
    const v = (Array.isArray(entry) && entry.length === 2 && typeof entry[1] === 'string' && entry[0] && typeof entry[0] === 'object') ? entry[0] : unVal(entry, null);
    if (typeof v === 'string') {
      const s = v.trim();
      return !!s && !EMPTY_PLACEHOLDER_RE.test(s);
    }
    if (!v || typeof v !== 'object') return false;
    if (Array.isArray(v)) return v.some(isLivingEnemyEntry);
    const meaningfulKeys = Object.keys(v).filter(k => k && !META_ENEMY_KEYS_RE.test(String(k)));
    if (!meaningfulKeys.length) return false;
    if (v.已阵亡 === true || v.阵亡 === true || v.dead === true || v.defeated === true || v.已制服 === true) return false;
    const uSt = String(unVal(v.状态 !== undefined ? v.状态 : v.status, '') || '').trim();
    if (uSt && DEAD_UNIT_STATUS_RE.test(uSt)) return false;
    const hpRaw = v.血量 !== undefined ? v.血量 : (v.当前血量 !== undefined ? v.当前血量 : (v.hp !== undefined ? v.hp : (v.HP !== undefined ? v.HP : v.生命)));
    if (hpRaw !== undefined && hpRaw !== null && hpRaw !== '') {
      const hpU = unVal(hpRaw, hpRaw);
      if (typeof hpU === 'string' && /^\s*0\s*(?:\/|$)/.test(hpU)) return false;
      const hpN = Number(hpU);
      if (Number.isFinite(hpN) && hpN <= 0) return false;
    }
    return true;
  }

  function countLivingInEnemySource(raw) {
    if (!raw) return 0;
    const v = (Array.isArray(raw) && raw.length === 2 && typeof raw[1] === 'string' && raw[0] && typeof raw[0] === 'object') ? raw[0] : raw;
    if (typeof v === 'string') {
      return v.split(/[,，、\n;；]/).map(s => s.trim()).filter(s => s && !EMPTY_PLACEHOLDER_RE.test(s)).length;
    }
    if (Array.isArray(v)) {
      return v.reduce((acc, it) => acc + (isLivingEnemyEntry(it) ? 1 : 0), 0);
    }
    if (typeof v === 'object') {
      if (Array.isArray(v.列表)) return v.列表.reduce((acc, it) => acc + (isLivingEnemyEntry(it) ? 1 : 0), 0);
      if (Array.isArray(v.enemies)) return v.enemies.reduce((acc, it) => acc + (isLivingEnemyEntry(it) ? 1 : 0), 0);
      if (Array.isArray(v.foes)) return v.foes.reduce((acc, it) => acc + (isLivingEnemyEntry(it) ? 1 : 0), 0);
      let cnt = 0;
      Object.keys(v).forEach(k => {
        if (!k || META_ENEMY_KEYS_RE.test(String(k)) || EMPTY_PLACEHOLDER_RE.test(String(k).trim())) return;
        const item = v[k];
        if (item === null || item === undefined || item === false) return;
        if (typeof item === 'string') { if (item.trim() && !EMPTY_PLACEHOLDER_RE.test(item.trim())) cnt++; return; }
        if (typeof item === 'number') { if (item > 0) cnt++; return; }
        if (typeof item === 'object' && isLivingEnemyEntry(item)) cnt++;
      });
      return cnt;
    }
    return 0;
  }

  function countLivingEnemies(bt) {
    if (!bt || typeof bt !== 'object') return 0;
    const keys = ['敌方', '敌人', '对手', 'enemies', 'foes'];
    let total = 0;
    for (let i = 0; i < keys.length; i++) {
      if (keys[i] in bt) total += countLivingInEnemySource(bt[keys[i]]);
    }
    return total;
  }

  function mergeEnemyAliasesIntoMain(bt) {
    if (!bt || typeof bt !== 'object') return 0;
    let moved = 0;
    const toMap = (src) => {
      const out = {};
      const v = (Array.isArray(src) && src.length === 2 && typeof src[1] === 'string' && src[0] && typeof src[0] === 'object') ? src[0] : src;
      if (!v) return out;
      if (typeof v === 'string') {
        v.split(/[,，、\n;；]/).map(s => s.trim()).filter(s => s && !EMPTY_PLACEHOLDER_RE.test(s)).forEach(nm => { out[nm] = {}; });
      } else if (Array.isArray(v)) {
        v.forEach((it, idx) => {
          if (it && typeof it === 'object' && !Array.isArray(it)) {
            const nm = String(it.名称 || it.名字 || it.name || ('敌方' + (idx + 1))).trim();
            if (nm && !EMPTY_PLACEHOLDER_RE.test(nm)) {
              const cp = Object.assign({}, it);
              delete cp.名称; delete cp.名字; delete cp.name;
              out[nm] = cp;
            }
          } else if (typeof it === 'string' && it.trim() && !EMPTY_PLACEHOLDER_RE.test(it.trim())) {
            out[it.trim()] = {};
          }
        });
      } else if (typeof v === 'object') {
        Object.keys(v).forEach(k => {
          if (!k || META_ENEMY_KEYS_RE.test(String(k)) || EMPTY_PLACEHOLDER_RE.test(String(k).trim())) return;
          const val = v[k];
          if (val && typeof val === 'object' && !Array.isArray(val)) out[k] = val;
          else if (typeof val === 'string' && val.trim() && !EMPTY_PLACEHOLDER_RE.test(val.trim())) out[k] = { 说明: val.trim() };
        });
      }
      return out;
    };
    const aliases = ['敌人', '对手', 'enemies', 'foes'];
    aliases.forEach(ak => {
      if (!(ak in bt)) return;
      const mapped = toMap(bt[ak]);
      if (Object.keys(mapped).length > 0) {
        if (!bt.敌方 || typeof bt.敌方 !== 'object' || Array.isArray(bt.敌方)) bt.敌方 = toMap(bt.敌方);
        Object.keys(mapped).forEach(k => { if (!(k in bt.敌方)) bt.敌方[k] = mapped[k]; });
      }
      delete bt[ak];
      moved++;
    });
    return moved;
  }

  function hasBattleResiduals(bt) {
    if (!bt || typeof bt !== 'object') return false;
    const isNonEmptyObj = (o) => o && typeof o === 'object' && (Array.isArray(o) ? o.length > 0 : Object.keys(o).length > 0);
    if (isNonEmptyObj(bt.敌方) || isNonEmptyObj(bt.友方) || isNonEmptyObj(bt.第三方) || isNonEmptyObj(bt.地形) || isNonEmptyObj(bt.友方快照) || isNonEmptyObj(bt.定义) || isNonEmptyObj(bt.战盘) || (typeof bt.战盘 === 'string' && bt.战盘.trim())) return true;
    if ('敌人' in bt || '对手' in bt || 'enemies' in bt || 'foes' in bt || '场所' in bt || '地点' in bt || '模式' in bt) return true;
    if (Number(unVal(bt.回合, 0)) > 0) return true;
    if (String(unVal(bt.场景, '')).trim() || String(unVal(bt.目标, '')).trim() || String(unVal(bt.开局模式, '')).trim() || String(unVal(bt.致命模式, '')).trim()) return true;
    return false;
  }

  function settleBattleEnd(sd, prevSd) {
    const curBt = sd.战斗;
    const prevBt = prevSd && prevSd.战斗;
    if (!curBt || typeof curBt !== 'object') return 0;
    let changed = 0;
    const rawTrackLen = Number(unVal(curBt.轨长, 0));
    if (!Number.isFinite(rawTrackLen) || rawTrackLen <= 0) {
      curBt.轨长 = 9;
      changed++;
    }
    const rawStr = String(unVal(curBt.状态, '无') ?? '无').trim();
    const normSt = normBattleStatus(curBt.状态);

    // 1. 进行中同义词归一（防止战盘检测漏判）
    if (normSt === '进行中') {
      if (curBt.状态 !== '进行中') {
        curBt.状态 = '进行中';
        changed++;
      }
      changed += mergeEnemyAliasesIntoMain(curBt);
      return changed;
    }

    const wasActive = Boolean(prevBt && normBattleStatus(prevBt.状态) === '进行中');
    const curLiving = countLivingEnemies(curBt);
    const prevLiving = countLivingEnemies(prevBt);

    // 1.5 [P0-1 防误杀] 新战漏写状态（状态仍为无/空，上楼未开战且本楼新出现存活敌方）-> 自动升格进行中，严禁清场！
    if (!wasActive && (!rawStr || rawStr === '无') && curLiving > 0 && prevLiving === 0) {
      curBt.状态 = '进行中';
      changed++;
      changed += mergeEnemyAliasesIntoMain(curBt);
      return changed;
    }

    // 2. 任意终态（无/已结束/结束/胜利/败北/撤退/休战等）：仅在刚离战、显式终态词或无活敌且有残留时清场
    const isExplicitEnd = Boolean(rawStr && BATTLE_EXPLICIT_END_RE.test(rawStr));
    const isTerminal = !rawStr || BATTLE_END_RE.test(rawStr);
    if (!isTerminal) return changed;
    if (!wasActive && !isExplicitEnd && curLiving > 0) return changed;
    if (curBt.状态 !== '无') {
      curBt.状态 = '无';
      changed++;
    }
    const hasResid = hasBattleResiduals(curBt);
    const inCorridor = Boolean(sd.回廊 && String(unVal(sd.回廊.类型, '无')).trim() !== '无') || String(unVal(sd.世界 && sd.世界.当前大区, '')).includes('虚回廊');
    const needSitReset = Boolean(!inCorridor && sd.世界 && typeof sd.世界 === 'object' && String(unVal(sd.世界.处境, '')).trim() === '临险');
    if (!wasActive && !isExplicitEnd && !hasResid && !needSitReset) return changed;

    curBt.回合 = 0;
    curBt.场景 = '';
    curBt.目标 = '';
    curBt.环境 = '';
    if ('大区法则' in curBt) curBt.大区法则 = '';
    if ('天气' in curBt) curBt.天气 = '';
    curBt.拍势 = '均势';
    curBt.主契同伴 = '';
    curBt.已合奏 = [];
    curBt.地形 = {};
    curBt.轨长 = 9;
    curBt.战盘 = {};
    curBt.开局模式 = '';
    curBt.致命模式 = '';
    curBt.战场演变 = '';
    curBt.命运骰 = false;
    curBt.友方 = {};
    curBt.敌方 = {};
    curBt.第三方 = {};
    curBt.定义 = {};
    curBt.终局奇胜 = [];
    curBt.终局奇败 = [];
    if ('特殊胜利' in curBt) delete curBt['特殊胜利'];
    if ('特殊战败' in curBt) delete curBt['特殊战败'];
    if ('场景机关' in curBt) curBt.场景机关 = [];
    if ('剧本事件' in curBt) curBt.剧本事件 = [];
    if ('环境词条' in curBt) curBt.环境词条 = [];
    if ('队友羁绊' in curBt) curBt.队友羁绊 = [];
    if ('友方快照' in curBt) curBt.友方快照 = {};
    ['敌人', '对手', 'enemies', 'foes', '场所', '地点', '模式'].forEach((ak) => {
      if (ak in curBt) delete curBt[ak];
    });
    if (sd.队伍 && typeof sd.队伍 === 'object') {
      Object.keys(sd.队伍).forEach(k => {
        const u = sd.队伍[k];
        if (u && typeof u === 'object' && u.解放剩余回合 !== undefined) delete u.解放剩余回合;
      });
    }
    if (sd.主角职业系统 && sd.主角职业系统.生活职业 && sd.主角职业系统.生活职业.当前战前整备 !== '无') {
      sd.主角职业系统.生活职业.当前战前整备 = '无';
    }
    if (needSitReset) {
      sd.世界.处境 = '安顿';
    }
    return Math.max(changed, 1);
  }

  function settleCorridorEnd(sd) {
    const cr = sd.回廊;
    if (!cr || typeof cr !== 'object') return 0;
    if (String(cr.类型 || '无') !== '无') return 0;
    let changed = 0;
    ['心主', '剧目', '幕次', '法则', '明暗牌', '刻度'].forEach(k => {
      if (String(cr[k] || '') !== '') { cr[k] = ''; changed++; }
    });
    if (Array.isArray(cr.秘言) && cr.秘言.length > 0) { cr.秘言 = []; changed++; }
    if (!isWorldIsolated(sd) && Number(cr.共鸣) !== 20) { cr.共鸣 = 20; changed++; }
    if (sd.世界 && typeof sd.世界 === 'object' && String(sd.世界.当前大区 || '').includes('虚回廊')) {
      const visited = (sd.记录 && Array.isArray(sd.记录.已踏足大区)) ? sd.记录.已踏足大区.filter(d => d && !String(d).includes('虚回廊')) : [];
      sd.世界.当前大区 = visited.length ? visited[visited.length - 1] : getDefaultZone(sd);
      if ((!sd.战斗 || sd.战斗.状态 !== '进行中') && sd.世界.处境 === '临险') sd.世界.处境 = '安顿';
      changed++;
    }
    if (sd.在场角色 && typeof sd.在场角色 === 'object') {
      Object.keys(sd.在场角色).forEach(n => {
        const p = sd.在场角色[n];
        if (p && typeof p === 'object' && /^(身份签|失忆滞留|回廊签)$/.test(String(p.特殊状态 || '').trim())) {
          p.特殊状态 = '常态';
          changed++;
        }
      });
    }
    return changed;
  }

  function normalizeLegacyBagString(rawVal) {
    return { 类别: '消耗', 数量: 1, 品质: '白', 效果: rawVal.trim(), 部位: '', 装备者: '', 校准: '' };
  }

  function resolveBagItemCalibration(item, extractedCal) {
    const cat = String(unVal(item.类别, '') || '');
    const qual = String(unVal(item.品质, '') || '');
    const eff = String(unVal(item.效果, '') || '');
    const isHighGear = cat === '装备' && /^(紫|橙|金|红)$/.test(qual);
    const isBound = eff.indexOf('绑定本命武装；') === 0;
    const curCal = String(unVal(item.校准, '') || '').trim();
    return {
      curCal,
      nextCal: curCal || extractedCal || (isHighGear && !isBound ? '3/3' : '')
    };
  }

  // 承接原 schema.ts 背包 .transform() 的 4 项清洗，同时保护 $meta/__meta 不被误删
  function sanitizeBagKeys(sd) {
    const bag = sd.背包;
    if (!bag || typeof bag !== 'object' || Array.isArray(bag)) return 0;
    let changed = 0;
    const re = /\s*[\[【(（]校(\d+\/3(?:·[^\s\]】)）]+)?)[\]】)）]\s*$/;
    Object.keys(bag).forEach(rawKey => {
      if (rawKey === '$meta' || rawKey === '__meta') return;
      let item = bag[rawKey];
      if (typeof item === 'string') {
        item = normalizeLegacyBagString(item);
        bag[rawKey] = item;
        changed++;
      }
      if (!item || typeof item !== 'object' || Array.isArray(item)) {
        delete bag[rawKey];
        changed++;
        return;
      }
      const rawQty = Number(unVal(item.数量, NaN));
      const qty = Number.isFinite(rawQty) ? Math.round(rawQty) : NaN;
      if (!Number.isFinite(qty) || qty <= 0) {
        delete bag[rawKey];
        changed++;
        return;
      }
      const m = rawKey.match(re);
      const cleanKey = m ? (rawKey.replace(re, '').trim() || rawKey) : rawKey;
      const extractedCal = m ? m[1] : '';
      const calInfo = resolveBagItemCalibration(item, extractedCal);
      if (calInfo.nextCal !== calInfo.curCal) {
        item.校准 = calInfo.nextCal;
        changed++;
      }
      if (cleanKey !== rawKey) {
        const rawPrev = bag[cleanKey];
        const prevObj = typeof rawPrev === 'string'
          ? normalizeLegacyBagString(rawPrev)
          : (rawPrev && typeof rawPrev === 'object' && !Array.isArray(rawPrev) ? rawPrev : null);
        if (prevObj) {
          const baseQty = Number(unVal(prevObj.数量, 0));
          const mergedQty = (Number.isFinite(baseQty) ? Math.round(baseQty) : 0) + qty;
          const prevCal = String(unVal(prevObj.校准, '') || '').trim();
          bag[cleanKey] = Object.assign({}, prevObj, item, {
            数量: mergedQty,
            校准: calInfo.nextCal || prevCal
          });
        } else {
          bag[cleanKey] = item;
        }
        delete bag[rawKey];
        changed++;
      }
    });
    return changed;
  }

  function syncPhase2Fields(sd, prevSd) {
    const hero = sd.主角;
    if (!hero || typeof hero !== 'object') return 0;
    let changed = 0;
    const parsedRank = parseRankNum(unVal(hero.阶位, ''));
    const rawSeal = Math.max(0, Math.round(Number(unVal(hero.封印招式槽数, 0)) || 0));
    const curSeal = parsedRank > 0 ? Math.min(Math.max(0, parsedRank - 2), rawSeal) : rawSeal;
    if (hero.封印招式槽数 !== undefined && Number(unVal(hero.封印招式槽数, NaN)) !== curSeal) {
      hero.封印招式槽数 = curSeal;
      changed++;
    }
    const prevHero = prevSd && prevSd.主角 && typeof prevSd.主角 === 'object' ? prevSd.主角 : null;
    if (prevHero) {
      const prevRank = parseRankNum(unVal(prevHero.阶位, ''));
      const rankGain = (prevRank > 0 && parsedRank > prevRank) ? (parsedRank - prevRank) : 0;
      const prevSeal = Math.max(0, Math.round(Number(unVal(prevHero.封印招式槽数, 0)) || 0));
      const prevAsc = Math.max(0, Math.round(Number(unVal(prevHero.待分配升格, 0)) || 0));
      const curAsc = Math.max(0, Math.round(Number(unVal(hero.待分配升格, 0)) || 0));
      if (curSeal > prevSeal && curAsc === prevAsc + rankGain) {
        hero.待分配升格 = curAsc + (curSeal - prevSeal);
        changed++;
      }
    }
    if (Array.isArray(hero.个人戒律) && hero.个人戒律.length > 2) {
      hero.个人戒律 = hero.个人戒律.map(x => String(x || '').trim()).filter(Boolean).slice(0, 2);
      changed++;
    }
    if (hero.能力生态印记 && typeof hero.能力生态印记 === 'object' && !Array.isArray(hero.能力生态印记)) {
      const entries = Object.entries(hero.能力生态印记)
        .map(([k, v]) => [String(k || '').trim(), Math.round(Number(v) || 0)])
        .filter(([k, v]) => k && v > 0)
        .sort((a, b) => b[1] - a[1]);
      const top3 = entries.slice(0, 3);
      const oldKeys = Object.keys(hero.能力生态印记);
      const needsTrim = oldKeys.length !== top3.length || top3.some(([k, v]) => Number(hero.能力生态印记[k]) !== v);
      if (needsTrim) {
        const nextObj = {};
        top3.forEach(([k, v]) => { nextObj[k] = v; });
        hero.能力生态印记 = nextObj;
        changed++;
      }
    }
    return changed;
  }

  const extStatHooks = [];
  function registerStatHook(id, fn, opts) {
    const hid = String(id || '').trim();
    if (!hid || typeof fn !== 'function') return false;
    const pri = (opts && typeof opts.priority === 'number' && Number.isFinite(opts.priority)) ? opts.priority : 50;
    const entry = { id: hid, fn, priority: pri };
    const idx = extStatHooks.findIndex(x => x.id === hid);
    if (idx >= 0) extStatHooks[idx] = entry;
    else extStatHooks.push(entry);
    extStatHooks.sort((a, b) => a.priority - b.priority);
    return true;
  }

  function unregisterStatHook(id) {
    const hid = String(id || '').trim();
    const idx = extStatHooks.findIndex(x => x.id === hid);
    if (idx < 0) return false;
    extStatHooks.splice(idx, 1);
    return true;
  }

  function guardCausalChain(sd) {
    if (!sd || typeof sd !== 'object' || !sd.记录 || typeof sd.记录 !== 'object') return 0;
    const raw = sd.记录.因果链;
    if (raw == null) return 0;
    let changed = 0;
    let list;
    if (Array.isArray(raw)) {
      list = raw;
    } else if (typeof raw === 'object') {
      list = Object.entries(raw).map(([k, v]) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.assign({ 键: k }, v) : null));
      changed++;
    } else {
      sd.记录.因果链 = [];
      return 1;
    }
    if (list.length === 0) {
      if (changed > 0) sd.记录.因果链 = [];
      return changed;
    }
    const deduped = [];
    const keyIndex = new Map();
    for (let i = 0; i < list.length; i++) {
      const it = list[i];
      if (!it || typeof it !== 'object' || Array.isArray(it)) { changed++; continue; }
      const next = Object.assign({}, it);
      const normKey = String(next.键 != null ? next.键 : (next.名 != null ? next.名 : (next.名称 != null ? next.名称 : (next.标题 != null ? next.标题 : '')))).trim();
      if (next.键 !== normKey) { next.键 = normKey; changed++; }
      const rawStage = next.阶 != null ? next.阶 : (next.阶段 != null ? next.阶段 : next.状态);
      const stgStr = String(rawStage == null ? '' : rawStage).trim();
      const isClosed = /^(结|已结|已闭环|完结|已完结)$/.test(stgStr);
      if (isClosed) {
        if (next.阶 !== '结') { next.阶 = '结'; changed++; }
      } else {
        const n = Math.max(1, Math.min(3, Math.round(Number(rawStage) || 1)));
        if (next.阶 !== n) { next.阶 = n; changed++; }
      }
      const rawHintSrc = next.伏笔 != null ? next.伏笔 : (next.当前 != null ? next.当前 : (next.描述 != null ? next.描述 : ''));
      const rawHint = String(rawHintSrc).trim();
      const clipped = rawHint.length > 30 ? rawHint.slice(0, 30) : rawHint;
      if (next.伏笔 !== clipped) { next.伏笔 = clipped; changed++; }
      const rawNextDay = next.下次日 != null ? next.下次日 : (next.上次 != null ? next.上次 : '');
      const normNextDay = String(rawNextDay).trim();
      if (next.下次日 !== normNextDay) { next.下次日 = normNextDay; changed++; }
      if (normKey) {
        if (keyIndex.has(normKey)) {
          const prevPos = keyIndex.get(normKey);
          deduped[prevPos] = null;
          changed++;
        }
        keyIndex.set(normKey, deduped.length);
      }
      deduped.push(next);
    }
    const active = [];
    const closed = [];
    for (let i = 0; i < deduped.length; i++) {
      const it = deduped[i];
      if (!it) continue;
      if (it.阶 === '结') closed.push(it);
      else active.push(it);
    }
    const keptActive = active.slice(-6);
    const remClosed = 6 - keptActive.length;
    const keptClosed = remClosed > 0 ? closed.slice(-remClosed) : [];
    if (keptActive.length !== active.length || keptClosed.length !== closed.length) changed++;
    const merged = keptActive.concat(keptClosed);
    let orderChanged = !Array.isArray(raw) || merged.length !== raw.length;
    if (!orderChanged) {
      for (let i = 0; i < merged.length; i++) {
        const orig = raw[i];
        const cur = merged[i];
        if (!orig || orig.键 !== cur.键 || orig.阶 !== cur.阶 || orig.伏笔 !== cur.伏笔 || orig.下次日 !== cur.下次日) {
          orderChanged = true;
          break;
        }
      }
    }
    if (changed > 0 || orderChanged) {
      sd.记录.因果链 = merged;
      changed = Math.max(changed, 1);
    }
    return changed;
  }

  function guardSmallTasks(sd) {
    if (!sd || typeof sd !== 'object' || !sd.任务 || typeof sd.任务 !== 'object' || Array.isArray(sd.任务)) return 0;
    const tasks = sd.任务;
    const keys = Object.keys(tasks);
    if (!keys.length) return 0;
    const curDist = String((sd.世界 && sd.世界.当前大区) || getDefaultZone(sd)).trim();
    const curDate = String((sd.世界 && sd.世界.纪年日期) || '').trim();
    let changed = 0;

    const ordered = [];
    for (let i = 0; i < keys.length; i++) {
      const rawKey = keys[i];
      let val = tasks[rawKey];
      const cleanKey = String(rawKey || '').replace(/[\/\\]+/g, '·').trim();
      if (!cleanKey) { changed++; continue; }
      if (cleanKey !== rawKey) changed++;

      if (typeof val === 'string') {
        val = { 状态: '进行中', 目标与线索: val.trim(), 报酬或后果: '', 大区: '', 接取日: '' };
        changed++;
      } else if (!val || typeof val !== 'object' || Array.isArray(val)) {
        changed++;
        continue;
      } else {
        val = Object.assign({}, val);
      }

      const rawSt = String(val.状态 || '').trim();
      let stdSt = '进行中';
      if (/^(已完成|完成|已结|已结清|结案|已完结|达成|成功)$/.test(rawSt)) stdSt = '已完成';
      else if (/^(已失败|失败|未达成|超时|告吹)$/.test(rawSt)) stdSt = '已失败';
      else if (/^(已放弃|放弃|取消|撤单|拒接|作废)$/.test(rawSt)) stdSt = '已放弃';
      else if (rawSt && /^(进行中|未完成|待办|接取|追踪中|办理中|开展中)$/.test(rawSt)) stdSt = '进行中';
      if (val.状态 !== stdSt) { val.状态 = stdSt; changed++; }

      if (!String(val.大区 || '').trim() && curDist) { val.大区 = curDist; changed++; }
      if (!String(val.接取日 || '').trim() && curDate) { val.接取日 = curDate; changed++; }

      const existIdx = ordered.findIndex(x => x.k === cleanKey);
      if (existIdx >= 0) {
        ordered[existIdx].v = val;
        changed++;
      } else {
        ordered.push({ k: cleanKey, v: val });
      }
    }

    const active = ordered.filter(x => x.v.状态 === '进行中');
    const closed = ordered.filter(x => x.v.状态 !== '进行中');
    const keptActive = active;
    const keptClosed = closed.length > 3 ? closed.slice(-3) : closed;
    if (keptClosed.length !== closed.length) changed++;

    if (changed > 0) {
      const nextTasks = {};
      keptActive.concat(keptClosed).forEach(x => { nextTasks[x.k] = x.v; });
      sd.任务 = nextTasks;
    }
    return changed;
  }

  function getWorldAliveCore() {
    try { if (P && P.WorldAliveCore && typeof P.WorldAliveCore._waQueue === 'function') return P.WorldAliveCore; } catch (e) {}
    try { if (HOST && HOST.worldAlive && typeof HOST.worldAlive._waQueue === 'function') return HOST.worldAlive; } catch (e) {}
    try { if (typeof WorldAliveCore !== 'undefined' && WorldAliveCore && typeof WorldAliveCore._waQueue === 'function') return WorldAliveCore; } catch (e) {}
    return null;
  }

  function parseOrigStage(raw) {
    if (typeof raw === 'number' && Number.isFinite(raw)) return Math.max(0, Math.min(5, Math.round(raw)));
    const s = String(raw == null ? '' : raw).trim();
    if (!s) return 1;
    if (/^(已收束|收束|完结|已完结|结案|已结案|结束|终章)$/.test(s)) return 5;
    const dm = s.match(/(\d+)/);
    if (dm) return Math.max(0, Math.min(5, Number(dm[1])));
    const cm = s.match(/[零〇一二三四五]/);
    if (cm) return ({ 零: 0, 〇: 0, 一: 1, 二: 2, 三: 3, 四: 4, 五: 5 })[cm[0]] ?? 1;
    return 1;
  }

  function guardOriginalArcs(sd) {
    if (!sd || typeof sd !== 'object' || !sd.原创剧情 || typeof sd.原创剧情 !== 'object' || Array.isArray(sd.原创剧情)) return 0;
    const oa = sd.原创剧情;
    const keys = Object.keys(oa);
    if (!keys.length) return 0;
    const curDist = String((sd.世界 && sd.世界.当前大区) || getDefaultZone(sd)).trim();
    const curDate = String((sd.世界 && sd.世界.纪年日期) || '').trim();
    const rec = (sd.记录 && typeof sd.记录 === 'object') ? sd.记录 : (sd.记录 = {});
    let changed = 0;

    const closedList = [];
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i];
      const v = oa[k];
      if (!v || typeof v !== 'object' || Array.isArray(v)) {
        delete oa[k];
        changed++;
        continue;
      }
      const normStg = parseOrigStage(v.阶段);
      if (v.阶段 !== normStg) { v.阶段 = normStg; changed++; }
      if (!String(v.大区 || '').trim() && curDist) { v.大区 = curDist; changed++; }
      if (!String(v.点亮日 || '').trim() && curDate) { v.点亮日 = curDate; changed++; }
      if (!String(v.上次推进 || '').trim()) {
        const fbDate = String(v.点亮日 || curDate || '').trim();
        if (fbDate) { v.上次推进 = fbDate; changed++; }
      }
      if (typeof v.类型 !== 'string') { v.类型 = String(v.类型 || ''); changed++; }
      if (!String(v.规模 || '').trim()) { v.规模 = '小'; changed++; }
      if (!Array.isArray(v.人物)) {
        v.人物 = typeof v.人物 === 'string' && v.人物.trim() ? v.人物.split(/[,，、]+/).map(s => s.trim()).filter(Boolean) : [];
        changed++;
      }
      if (typeof v.梗概 !== 'string') { v.梗概 = String(v.梗概 || ''); changed++; }
      if (typeof v.大纲 !== 'string') { v.大纲 = String(v.大纲 || ''); changed++; }
      if (!String(v.介入 || '').trim()) { v.介入 = '未涉及'; changed++; }
      if (typeof v.当前局面 !== 'string') { v.当前局面 = String(v.当前局面 || ''); changed++; }
      if (typeof v.推进条件 !== 'string') { v.推进条件 = String(v.推进条件 || ''); changed++; }
      if (typeof v.走向 !== 'string') { v.走向 = String(v.走向 || ''); changed++; }
      if (!String(v.来源 || '').trim()) { v.来源 = '词库'; changed++; }
      const rawCtrl = String(v.控制 != null ? v.控制 : (v.状态控制 != null ? v.状态控制 : '自动')).trim();
      const ctrlMap = { focus: '聚焦', pause: '暂缓', close: '收束', auto: '自动' };
      const normCtrl = ctrlMap[rawCtrl.toLowerCase()] || rawCtrl || '自动';
      if (v.控制 !== normCtrl) { v.控制 = normCtrl; changed++; }
      if (v.状态控制 !== undefined) { delete v.状态控制; changed++; }
      if (v.阶段 === 5) {
        const calCfg = (sd.世界 && sd.世界.历法配置) || null;
        const dNum = parseDayNum(v.上次推进, calCfg) ?? parseDayNum(v.点亮日, calCfg) ?? i;
        closedList.push({ k, dNum, idx: i });
      }
    }

    if (closedList.length > 3) {
      closedList.sort((a, b) => (a.dNum - b.dNum) || (a.idx - b.idx));
      const toTrim = closedList.slice(0, closedList.length - 3);
      if (!Array.isArray(rec.已了结)) rec.已了结 = [];
      for (let i = 0; i < toTrim.length; i++) {
        const tk = toTrim[i].k;
        if (rec.已了结.indexOf(tk) < 0) rec.已了结.push(tk);
        delete oa[tk];
        changed++;
      }
    }
    return changed;
  }

  function settleWorldAlive(sd, prevSd) {
    if (!sd || typeof sd !== 'object') return 0;
    const w = (sd.世界 && typeof sd.世界 === 'object') ? sd.世界 : {};
    const rec = (sd.记录 && typeof sd.记录 === 'object') ? sd.记录 : (sd.记录 = {});
    const ev = (sd.事件 && typeof sd.事件 === 'object' && !Array.isArray(sd.事件)) ? sd.事件 : {};
    const oa = (sd.原创剧情 && typeof sd.原创剧情 === 'object' && !Array.isArray(sd.原创剧情)) ? sd.原创剧情 : {};
    const bt = (sd.战斗 && typeof sd.战斗 === 'object') ? sd.战斗 : {};
    const cr = (sd.回廊 && typeof sd.回廊 === 'object') ? sd.回廊 : {};
    const curDate = String(w.纪年日期 || '').trim();
    const curDist = String(w.当前大区 || getDefaultZone(sd)).trim();
    const calCfg = (w && w.历法配置) || null;
    const waCore = getWorldAliveCore();
    const dayFn = (waCore && typeof waCore._day === 'function') ? waCore._day : parseDayNum;
    const today = dayFn(curDate, calCfg);
    const prevDay = dayFn(prevSd && prevSd.世界 && prevSd.世界.纪年日期, calCfg);
    const dayDelta = (today !== null && prevDay !== null) ? (today - prevDay) : 0;
    const isRisk = (bt.状态 === '进行中') || Boolean(cr.类型 && cr.类型 !== '无');

    const waveMode = String(w.节奏档位 || '标准').trim() || '标准';
    const fallbackCfg = waveMode === '风暴'
      ? { restDays: [1, 2], evIdleDays: 5, evActiveDays: 10, origIdleDays: 5, origActiveDays: 10, autoSpawn: true, autoOrig: true }
      : (waveMode === '静默'
        ? { restDays: [0, 0], evIdleDays: 999, evActiveDays: 999, origIdleDays: 999, origActiveDays: 999, autoSpawn: false, autoOrig: false }
        : (waveMode === '缓慢'
          ? { restDays: [6, 8], evIdleDays: 12, evActiveDays: 20, origIdleDays: 10, origActiveDays: 18, autoSpawn: true, autoOrig: true }
          : { restDays: [4, 5], evIdleDays: 8, evActiveDays: 15, origIdleDays: 7, origActiveDays: 14, autoSpawn: true, autoOrig: true }));
    const cfg = (waCore && typeof waCore.getWaveCfg === 'function')
      ? waCore.getWaveCfg(w).cfg
      : ((waCore && waCore.WAVE_CFG && waCore.WAVE_CFG[waveMode]) ? waCore.WAVE_CFG[waveMode] : fallbackCfg);
    const allowAutoSpawn = (waveMode !== '静默') && (cfg.autoSpawn !== false);
    const allowAutoOrig = (waveMode !== '静默') && (cfg.autoOrig !== false);
    const restState = (waCore && typeof waCore.getRestState === 'function')
      ? waCore.getRestState(w, rec, bt, cr)
      : (() => {
          const anchor = dayFn(rec.休整锚点, calCfg);
          if (today === null || anchor === null) return { inRest: false };
          const span = cfg.restDays[0];
          const el = today - anchor;
          return { inRest: !isRisk && el >= 0 && el < span };
        })();
    const activeRegs = (waCore && typeof waCore.getActiveRegions === 'function')
      ? waCore.getActiveRegions(w.激活大区)
      : (Array.isArray(w.激活大区) && w.激活大区.length ? w.激活大区 : null);

    let changed = 0;
    const prevEv = (prevSd && prevSd.事件 && typeof prevSd.事件 === 'object') ? prevSd.事件 : {};
    const prevOa = (prevSd && prevSd.原创剧情 && typeof prevSd.原创剧情 === 'object') ? prevSd.原创剧情 : {};

    // 1. 逆流窗次轮自动归档 -> 已结案 + 写已了结/余波 + 写休整锚点
    Object.keys(ev).forEach(name => {
      const e = ev[name];
      if (!e || typeof e !== 'object') return;
      const prevStg = String((prevEv[name] || {}).阶段 || '');
      const curStg = String(e.阶段 || '');
      if (prevStg === '逆流窗' && curStg === '逆流窗') {
        e.阶段 = '已结案';
        if (!String(e.结果 || '').trim()) e.结果 = '坏';
        if (curDate) e.结案日 = curDate;
        if (!Array.isArray(rec.已了结)) rec.已了结 = [];
        if (rec.已了结.indexOf(name) < 0) rec.已了结.push(name);
        if (!Array.isArray(rec.余波)) rec.余波 = [];
        const afText = String(e.大区 || curDist || '') + '·' + name + '恶化余波';
        if (rec.余波.indexOf(afText) < 0) {
          rec.余波.push(afText);
          if (rec.余波.length > 6) rec.余波 = rec.余波.slice(-6);
        }
        if (curDate) rec.休整锚点 = curDate;
        changed++;
      } else if (curStg === '已结案' && prevStg && prevStg !== '已结案') {
        if (!String(e.结案日 || '').trim() && curDate) { e.结案日 = curDate; changed++; }
        if (!Array.isArray(rec.已了结)) rec.已了结 = [];
        if (rec.已了结.indexOf(name) < 0) { rec.已了结.push(name); changed++; }
        if (curDate && rec.休整锚点 !== curDate) { rec.休整锚点 = curDate; changed++; }
      }
    });

    // 2. 原创剧情刚收束（阶段 -> 5）或手动标「收束」自动写休整锚点
    Object.keys(oa).forEach(name => {
      const a = oa[name];
      if (!a || typeof a !== 'object') return;
      const ctrl = String(a.控制 || a.状态控制 || '自动').trim();
      const curStg = parseOrigStage(a.阶段);
      const prevStg = prevOa[name] ? parseOrigStage(prevOa[name].阶段) : 0;
      if ((ctrl === '收束' || ctrl === 'close') && curStg > 0 && curStg < 5) {
        a.阶段 = 5;
        if (curDate) {
          a.上次推进 = curDate;
          rec.休整锚点 = curDate;
        }
        changed++;
      } else if (curStg === 5 && prevStg > 0 && prevStg < 5) {
        if (curDate && rec.休整锚点 !== curDate) { rec.休整锚点 = curDate; changed++; }
      }
    });

    // 3. 跨日满期机械推进（尊重 静默 档与单条原创 暂缓/聚焦 标记；爆发保留给结案骰）
    if (dayDelta > 0 && !isRisk && today !== null) {
      if (allowAutoSpawn) {
        Object.keys(ev).forEach(name => {
          const e = ev[name];
          if (!e || typeof e !== 'object') return;
          const stg = String(e.阶段 || '酝酿');
          if (stg !== '酝酿' && stg !== '剑拔弩张') return;
          const dist = String(e.大区 || '');
          if (activeRegs && dist && activeRegs.indexOf(dist) < 0 && String(e.介入 || '未涉及') === '未涉及') return;
          const isMajor = (e.类型 === '主线' || e.主线 === true || e.限时 === true || /^势力交战·|^局势失控·/.test(name));
          if (restState.inRest && !isMajor) return;
          const last = dayFn(e.上次, calCfg) ?? dayFn(e.起日, calCfg);
          if (last === null) return;
          const lim = (String(e.介入 || '未涉及') === '介入中') ? cfg.evActiveDays : cfg.evIdleDays;
          if ((today - last) >= lim) {
            e.阶段 = (stg === '酝酿') ? '剑拔弩张' : '爆发';
            if (curDate) e.上次 = curDate;
            changed++;
          }
        });
      }

      if (allowAutoOrig) {
        Object.keys(oa).forEach(name => {
          const a = oa[name];
          if (!a || typeof a !== 'object') return;
          const ctrl = String(a.控制 || a.状态控制 || '自动').trim();
          if (ctrl === '暂缓' || ctrl === 'pause') return;
          if (restState.inRest && ctrl !== '聚焦' && ctrl !== 'focus') return;
          const stg = parseOrigStage(a.阶段);
          if (stg < 1 || stg > 4) return;
          const last = dayFn(a.上次推进, calCfg) ?? dayFn(a.点亮日, calCfg);
          if (last === null) return;
          const lim = (String(a.介入 || '未涉及') === '介入中') ? cfg.origActiveDays : cfg.origIdleDays;
          const idle = today - last;
          if (stg < 4 && idle >= lim) {
            a.阶段 = stg + 1;
            if (curDate) a.上次推进 = curDate;
            changed++;
          } else if (stg === 4 && idle >= lim + 3) {
            a.阶段 = 5;
            if (curDate) {
              a.上次推进 = curDate;
              rec.休整锚点 = curDate;
            }
            changed++;
          }
        });
      }
    }

    // 4. 逾期承诺自动标 [已过期] 防队列死锁（逾期 >= 3 天仍未清理则自动标过期）
    if (today !== null && Array.isArray(rec.承诺账) && rec.承诺账.length) {
      rec.承诺账 = rec.承诺账.map(raw => {
        const ps = String(raw || '').trim();
        if (!ps || /\[(已过期|已了结|已失效)\]/.test(ps)) return ps;
        const pd = dayFn(ps, calCfg);
        if (pd !== null && (today - pd) >= 3) {
          changed++;
          return ps + ' [已过期]';
        }
        return ps;
      });
    }

    return changed;
  }

  function syncActiveDistrict(sd) {
    if (!sd || typeof sd !== 'object' || !sd.世界 || typeof sd.世界 !== 'object') return 0;
    const cur = String(sd.世界.当前大区 || '').trim();
    if (!cur || cur === '自由大区' || cur.includes('虚回廊')) return 0;
    const prevList = Array.isArray(sd.世界.激活大区)
      ? sd.世界.激活大区.map(x => String(x || '').trim()).filter(Boolean)
      : (typeof sd.世界.激活大区 === 'string' && sd.世界.激活大区.trim()
        ? sd.世界.激活大区.split(/[,，、|｜/]+/).map(s => s.trim()).filter(Boolean)
        : []);
    if (isTrue(sd.世界.世界观隔离)) {
      let c = 0;
      const want = [cur];
      if (!(prevList.length === 1 && prevList[0] === cur)) {
        sd.世界.激活大区 = want;
        c++;
      }
      const BUILTIN_DISTRICTS = ['千夏学园都', '高天神原区', '岁时画境', '黄金蜃楼集', '白银迷宫领', '琉璃绘本庭', '残页黑森林', '绯月魔宴都', '沧溟珊瑚国', '极乐霓虹界', '巨神汤屋'];
      if (Array.isArray(sd.区域机制)) {
        const nextReg = sd.区域机制.filter(x => {
          const s = String(x || '').trim();
          return s && (s === cur || BUILTIN_DISTRICTS.indexOf(s) < 0);
        });
        if (nextReg.length !== sd.区域机制.length) {
          sd.区域机制 = nextReg;
          c++;
        }
      } else if (sd.区域机制 && typeof sd.区域机制 === 'object') {
        BUILTIN_DISTRICTS.forEach(dk => {
          if (dk !== cur && Object.prototype.hasOwnProperty.call(sd.区域机制, dk)) {
            delete sd.区域机制[dk];
            c++;
          }
        });
      }
      return c;
    }
    if (prevList.includes(cur)) return 0;
    sd.世界.激活大区 = prevList.concat([cur]);
    return 1;
  }

  let _inRunOnStat = false;
  function runOnStat(sd, prevSd) {
    if (!sd || typeof sd !== 'object' || _inRunOnStat) return 0;
    _inRunOnStat = true;
    try {
      const prevBattleState = normBattleStatus(prevSd && prevSd.战斗 && prevSd.战斗.状态);
      const beforeBattleState = normBattleStatus(sd.战斗 && sd.战斗.状态);
      let n = 0;
      try { n += syncActiveDistrict(sd); } catch (e) { LOG('激活大区同步异常', e); }
      try { n += migrateRegionAliases(sd); } catch (e) { LOG('区机制旧键迁移异常', e); }
      try { n += settleWorkshopOrders(sd, prevSd); } catch (e) { LOG('工坊结算异常', e); }
      try { n += syncRankAndEnergy(sd, prevSd); } catch (e) { LOG('升阶同步异常', e); }
      try { n += syncRosterJoinLeave(sd, prevSd); } catch (e) { LOG('入离队同步异常', e); }
      try { n += settleBattleEnd(sd, prevSd); } catch (e) { LOG('战后归零异常', e); }
      const prevCrType = String((prevSd && prevSd.回廊 && prevSd.回廊.类型) || '无').trim();
      const curCrType = String((sd.回廊 && sd.回廊.类型) || '无').trim();
      const curDistBefore = String((sd.世界 && sd.世界.当前大区) || '').trim();
      const justExitedCorridor = (prevCrType !== '无' && curCrType === '无') || (curCrType === '无' && curDistBefore.includes('虚回廊'));
      try { n += settleCorridorEnd(sd); } catch (e) { LOG('回廊退场归零异常', e); }
      try { n += sanitizeBagKeys(sd); } catch (e) { LOG('背包键名清洗异常', e); }
      try { n += syncPhase2Fields(sd, prevSd); } catch (e) { LOG('Phase2规则同步异常', e); }
      try { n += guardCausalChain(sd); } catch (e) { LOG('因果链护栏异常', e); }
      try { n += guardSmallTasks(sd); } catch (e) { LOG('小任务护栏异常', e); }
      try { n += guardOriginalArcs(sd); } catch (e) { LOG('原创剧情护栏异常', e); }
      try { n += settleWorldAlive(sd, prevSd); } catch (e) { LOG('世界活化机械推进异常', e); }
      const holdCorridorFlag = !!(justExitedCorridor && sd.回廊 && typeof sd.回廊 === 'object');
      const savedCrType = holdCorridorFlag ? sd.回廊.类型 : null;
      if (holdCorridorFlag) {
        sd.回廊.类型 = (prevCrType && prevCrType !== '无') ? prevCrType : '心象';
      }
      try {
        if (HOST && Array.isArray(HOST._guards)) {
          for (let i = 0; i < HOST._guards.length; i++) {
            const g = HOST._guards[i];
            if (!g || typeof g.fn !== 'function') continue;
            try {
              const r = g.fn(sd, prevSd);
              if (typeof r === 'number' && !isNaN(r) && r > 0) n += r;
            } catch (e) { LOG('插件守护异常[' + g.id + ']', e); }
          }
        }
        for (let i = 0; i < extStatHooks.length; i++) {
          const hk = extStatHooks[i];
          try {
            const r = hk.fn(sd, prevSd);
            if (typeof r === 'number' && Number.isFinite(r) && r > 0) n += r;
          } catch (e) { LOG('扩展守护钩子异常[' + hk.id + ']', e); }
        }
      } finally {
        if (holdCorridorFlag) {
          sd.回廊.类型 = savedCrType;
        }
      }
      const afterBattleState = normBattleStatus(sd.战斗 && sd.战斗.状态);
      const battleChanged = (afterBattleState !== prevBattleState || afterBattleState !== beforeBattleState);
      const inHostCommit = Boolean(P.ChordHost && P.ChordHost._inCommit);
      const deferEmit = (typeof queueMicrotask === 'function') ? queueMicrotask : (fn => Promise.resolve().then(fn));
      if (n > 0) {
        LOG('管线内已自动结算 ' + n + ' 处机械账');
      }
      if (n > 0 || battleChanged) {
        deferEmit(() => {
          if (cleaned) return;
          try {
            if (P.ChordHost && P.ChordHost.events && typeof P.ChordHost.events.emit === 'function') {
              if (n > 0) P.ChordHost.events.emit('stat:settled', { count: n, stat: sd, prev: prevSd });
              if (battleChanged) P.ChordHost.events.emit('battle:state-changed', { state: afterBattleState, prev: prevBattleState, stat: sd });
            }
          } catch (e) {}
          if (n > 0 && !inHostCommit) {
            scheduleStatUpdatedEmit(sd);
          }
        });
      }
      return n;
    } finally {
      _inRunOnStat = false;
    }
  }

  try {
    const gApi = { registerStatHook, unregisterStatHook, listHooks: () => extStatHooks.map(h => h.id), runDirect: runOnStat };
    const hObj = (P.ChordHost && typeof P.ChordHost === 'object') ? P.ChordHost : HOST;
    if (hObj) {
      const pending = Array.isArray(hObj._pendingGuardian) ? hObj._pendingGuardian.splice(0) : [];
      hObj.guardian = gApi;
      pending.forEach(item => {
        try {
          if (Array.isArray(item) && typeof item[0] === 'string' && Array.isArray(item[1]) && typeof gApi[item[0]] === 'function') {
            gApi[item[0]].apply(null, item[1]);
          } else if (Array.isArray(item)) {
            registerStatHook(item[0], item[1], item[2]);
          }
        } catch (e) {}
      });
    }
  } catch (e) {}

  function bindEvent(evName, handler) {
    const onFn = (typeof eventOn === 'function') ? eventOn : (P.eventOn || (P.TavernHelper && P.TavernHelper.eventOn));
    if (typeof onFn !== 'function') return false;
    const wrapped = (...args) => {
      if (cleaned) return;
      return handler(...args);
    };
    const handle = onFn(evName, wrapped);
    boundListeners.push({ evName, wrapped, handle });
    return true;
  }

  let hooked = false;
  let lastSettledFloorId = null;
  let lastSettledFp = '';
  function tryHook() {
    if (cleaned || hooked) return;
    const M = getMvu();
    const evName = (M && M.events && M.events.VARIABLE_UPDATE_ENDED) || 'mag_variable_update_ended';
    try {
      const ok = bindEvent(evName, (variables) => {
        if (P.ChordHost && P.ChordHost._inCommit) return;
        if (!variables || !variables.stat_data || typeof variables.stat_data !== 'object') return;
        const floorId = getLatestFloorId();
        const fp = buildStatFingerprint(variables.stat_data);
        if (floorId === lastSettledFloorId && fp && fp === lastSettledFp) return;
        const prevSd = getPrevStat(floorId);
        const settled = runOnStat(variables.stat_data, prevSd);
        const afterFp = settled > 0 ? buildStatFingerprint(variables.stat_data) : fp;
        lastSettledFloorId = floorId;
        lastSettledFp = afterFp;
        if (settled > 0) {
          const snapVars = variables;
          const snapStat = cloneStatSafe(variables.stat_data);
          const targetFp = afterFp;
          const persistToken = getHostChatToken();
          const deferPersist = (typeof queueMicrotask === 'function') ? queueMicrotask : (fn => Promise.resolve().then(fn));
          deferPersist(async () => {
            if (cleaned) return;
            try {
              const M2 = getMvu();
              const curLatest = (M2 && typeof M2.getMvuData === 'function')
                ? M2.getMvuData({ type: 'message', message_id: 'latest' })
                : null;
              if (curLatest && curLatest.stat_data && buildStatFingerprint(curLatest.stat_data) === targetFp) return;
              const mvuBus = getHostMvu();
              if (mvuBus) {
                await mvuBus.commit((sd) => {
                  if (!sd || typeof sd !== 'object') return false;
                  if (buildStatFingerprint(sd) === targetFp) return false;
                  if (snapStat && typeof snapStat === 'object') {
                    const nextSnap = cloneStatSafe(snapStat);
                    const prevBag = (sd['背包'] && typeof sd['背包'] === 'object' && !Array.isArray(sd['背包'])) ? sd['背包'] : null;
                    Object.keys(sd).forEach(k => {
                      if (k === '背包') return;
                      if (!Object.prototype.hasOwnProperty.call(nextSnap, k)) delete sd[k];
                    });
                    Object.assign(sd, nextSnap);
                    if (!sd['背包'] || typeof sd['背包'] !== 'object' || Array.isArray(sd['背包'])) {
                      sd['背包'] = prevBag || {};
                    }
                  }
                }, { runGuard: false, chatToken: persistToken || getHostChatToken(), source: 'guardian.persist_fallback' });
              } else {
                await fallbackReplaceMvuData(snapVars, M2);
              }
            } catch (e) { LOG('守护回写兜底异常', e); }
          });
        }
      });
      if (!ok) return;
      hooked = true;
      LOG('已挂钩 ' + evName);
    } catch (e) {
      LOG('挂钩失败', e);
    }
  }

  let migrateTimer = null;
  let lastMigratedChatKey = '';
  async function runMigrationsOnChatChanged() {
    migrateTimer = null;
    if (!HOST || !Array.isArray(HOST._migrations) || !HOST._migrations.length) return;
    try {
      const ctx0 = P.SillyTavern && P.SillyTavern.getContext ? P.SillyTavern.getContext() : null;
      const chatKey = String((ctx0 && ctx0.chatId) || '') + '|' + getLatestFloorId() + '|' + HOST._migrations.length;
      if (chatKey && chatKey === lastMigratedChatKey) return;
      const list = HOST._migrations.slice().sort((a, b) => String(a.ver).localeCompare(String(b.ver)));
      const applyMigrations = (sd) => {
        let c = 0;
        for (let i = 0; i < list.length; i++) {
          const m = list[i];
          if (!m || typeof m.fn !== 'function') continue;
          try {
            const r = m.fn(sd, m.ver);
            if (r === true || (typeof r === 'number' && !isNaN(r) && r > 0)) c++;
          } catch (e) { LOG('旧档迁移异常[' + m.ver + ']', e); }
        }
        return c;
      };
      const mvuBus = getHostMvu();
      if (mvuBus) {
        const migToken = getHostChatToken();
        let changed = 0;
        const res = await mvuBus.commit((sd) => {
          changed = applyMigrations(sd);
          if (changed <= 0) return false;
          lastSettledFloorId = getLatestFloorId();
          lastSettledFp = buildStatFingerprint(sd);
        }, { runGuard: false, chatToken: migToken, source: 'guardian.chat_migration' });
        if (res && res.reason === 'chat_changed') return;
        lastMigratedChatKey = chatKey;
        if (res && res.ok && changed > 0) {
          LOG('CHAT_CHANGED 旧档迁移完成：生效 ' + changed + ' 项');
        }
        return;
      }
      const M = getMvu();
      const getVars = (typeof getVariables === 'function') ? getVariables : (P.getVariables || (P.TavernHelper && P.TavernHelper.getVariables));
      const replVars = (typeof replaceVariables === 'function') ? replaceVariables : (P.replaceVariables || (P.TavernHelper && P.TavernHelper.replaceVariables));
      let vars = null;
      if (M && typeof M.getMvuData === 'function') {
        vars = M.getMvuData({ type: 'message', message_id: 'latest' });
      } else if (typeof getVars === 'function') {
        vars = getVars({ type: 'message', message_id: 'latest' });
      }
      if (!vars || !vars.stat_data || typeof vars.stat_data !== 'object') return;
      const changed = applyMigrations(vars.stat_data);
      lastMigratedChatKey = chatKey;
      if (changed > 0) {
        lastSettledFloorId = getLatestFloorId();
        lastSettledFp = buildStatFingerprint(vars.stat_data);
        if (await fallbackReplaceMvuData(vars, M, replVars)) {
          LOG('CHAT_CHANGED 旧档迁移完成：生效 ' + changed + ' 项');
        }
      }
    } catch (e) {
      LOG('CHAT_CHANGED 迁移调度异常', e);
    }
  }
  function isOwnCard() {
    if (typeof P.__njIsCurrentCardOwned === 'function') return P.__njIsCurrentCardOwned();
    try {
      const cfg = P.__njCardOwnerConfig;
      const names = (cfg && Array.isArray(cfg.cardNames) && cfg.cardNames.length) ? cfg.cardNames : [];
      if (!names.length) return true;
      const st = P && P.SillyTavern;
      if (!st || typeof st.getContext !== 'function') return true;
      const ctx = st.getContext();
      if (!ctx || typeof ctx !== 'object') return true;
      const ch = (Array.isArray(ctx.characters) && ctx.characterId != null) ? ctx.characters[ctx.characterId] : null;
      const cands = [ch && ch.name, ch && ch.avatar && String(ch.avatar).replace(/\.[^.]+$/, ''), ctx.name2].filter(Boolean);
      if (!cands.length) return !(('characterId' in ctx || 'characters' in ctx) && ctx.characterId == null && !ctx.groupId);
      return cands.some(c => names.some(k => String(c).indexOf(k) >= 0));
    } catch (e) { return true; }
  }
  function scheduleMigration() {
    if (cleaned) return;
    if (!isOwnCard()) { cleanup(); return; }
    lastSettledFloorId = null;
    lastSettledFp = '';
    lastPrevFloorId = null;
    lastPrevStat = null;
    if (!HOST || !Array.isArray(HOST._migrations) || !HOST._migrations.length) return;
    if (migrateTimer) clearTimeout(migrateTimer);
    migrateTimer = setTimeout(runMigrationsOnChatChanged, 300);
  }

  let bootTimer = null;
  let statUpdatedTimer = null;
  let pendingStatUpdatedSd = null;
  function scheduleStatUpdatedEmit(sd) {
    pendingStatUpdatedSd = sd;
    if (statUpdatedTimer) clearTimeout(statUpdatedTimer);
    statUpdatedTimer = setTimeout(() => {
      statUpdatedTimer = null;
      const detail = pendingStatUpdatedSd;
      pendingStatUpdatedSd = null;
      if (cleaned) return;
      try {
        const CE = P.CustomEvent || (typeof CustomEvent === 'function' ? CustomEvent : null);
        if (CE && typeof P.dispatchEvent === 'function') {
          P.dispatchEvent(new CE('nj:stat-updated', { detail }));
        }
      } catch (e) {}
    }, 0);
  }
  function cleanup() {
    if (cleaned) return;
    cleaned = true;
    if (rosterRetryTimer) { clearTimeout(rosterRetryTimer); rosterRetryTimer = null; }
    if (migrateTimer) { clearTimeout(migrateTimer); migrateTimer = null; }
    if (bootTimer) { clearTimeout(bootTimer); bootTimer = null; }
    if (statUpdatedTimer) { clearTimeout(statUpdatedTimer); statUpdatedTimer = null; }
    pendingStatUpdatedSd = null;
    const offFn = (typeof eventRemoveListener === 'function') ? eventRemoveListener
      : (P.eventRemoveListener || (P.TavernHelper && P.TavernHelper.eventRemoveListener)
        || (typeof eventOff === 'function' ? eventOff : (P.eventOff || (P.TavernHelper && P.TavernHelper.eventOff))));
    while (boundListeners.length) {
      const item = boundListeners.pop();
      try {
        if (item.handle && typeof item.handle.stop === 'function') item.handle.stop();
        else if (typeof offFn === 'function') offFn(item.evName, item.wrapped);
      } catch (e) {}
    }
    try { window.removeEventListener('pagehide', cleanup); } catch (e) {}
    try { window.removeEventListener('beforeunload', cleanup); } catch (e) {}
    try {
      if (P.__njGuardianCleanup === cleanup) delete P.__njGuardianCleanup;
      P.__njRuntimeGuardBooted = false;
    } catch (e) {}
  }

  try {
    P.__njGuardianCleanup = cleanup;
    P.__njRuntimeGuard = { runOnStat, syncActiveDistrict, guardOriginalArcs, settleWorldAlive, parseDayNum, parseRankNum, runMigrationsOnChatChanged, registerStatHook, unregisterStatHook, cleanup };
  } catch (e) {}
  try { window.addEventListener('pagehide', cleanup); } catch (e) {}
  try { window.addEventListener('beforeunload', cleanup); } catch (e) {}

  tryHook();
  try {
    bindEvent('global_Mvu_initialized', tryHook);
    bindEvent('mag_variable_initialized', tryHook);
    const chatEv = (typeof tavern_events !== 'undefined' && tavern_events && tavern_events.CHAT_CHANGED) || (P.tavern_events && P.tavern_events.CHAT_CHANGED) || 'chat_id_changed';
    bindEvent(chatEv, scheduleMigration);
  } catch (e) {}
  if (!hooked) bootTimer = setTimeout(() => { bootTimer = null; tryHook(); }, 1500);
})();
