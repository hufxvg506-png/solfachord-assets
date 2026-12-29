// 调律大本营 · 双页操作台（全局单例 MVU 读写中心，合并吸收原「调律队伍」按钮入口）
(() => {
  'use strict';
  const P = (() => {
    try { if (window.top && window.top.document && window.top.document.body) return window.top; } catch (e) {}
    try { if (window.parent && window.parent.document && window.parent.document.body) return window.parent; } catch (e) {}
    return window;
  })();
  const doc = P.document;
  try { if (typeof P.__njCampCleanup === 'function') P.__njCampCleanup(); } catch (e) {}
  /* NOAH_OTA_BOOT_SHELL:START */
;(function(R){'use strict';
var V='1.1.0',U='undefined',F='function',O='object',S='string',D=Date.now,PR=Promise,CT='crash_threshold',SM='safe_mode',ES='ota:status',ER='ota:rollback',EM='ota:safe_mode',LS='noah_ota_safe_mode',BF='builtin_fallback',BI='builtin',W=typeof window!==U?window:null;
/* __NOAH_OTA_CONFIG_START__ */
var DC={cardId:'default_card',assetId:'main',channel:'stable',builtinVersion:'0.0.0',assetType:'js',dbName:'NoahOTA_DB',dbVersion:1,crashLimit:3,bootTimeoutMs:5000,watchdogMs:8000,allowDowngrade:!1};
/* __NOAH_OTA_CONFIG_END__ */
function rv(v){return PR.resolve(v);}
function isF(x){return typeof x===F;}
function gH(){var a=[],i=0;try{if(W&&W.top)a.push(W.top);}catch(_){}try{if(W&&W.parent)a.push(W.parent);}catch(_){}if(W)a.push(W);if(typeof globalThis!==U)a.push(globalThis);if(R)a.push(R);for(;i<a.length;i++)try{if(a[i]&&typeof a[i]===O&&a[i].Object)return a[i];}catch(_){}return R||{};}
function mx(a,b){var o={},k,h=Object.prototype.hasOwnProperty;for(k in a)if(h.call(a,k))o[k]=a[k];if(b&&typeof b===O)for(k in b)if(h.call(b,k)&&b[k]!==void 0)o[k]=b[k];return o;}
function K(c,a,s){return s?(c+'::'+a+'::'+s):(c+'::'+a);}
function ca(c,a,x){return mx({cardId:c,assetId:a},x);}
function cV(a,b){var pa=String(a||'0.0.0').replace(/^v/i,'').split('-')[0].split('.'),pb=String(b||'0.0.0').replace(/^v/i,'').split('-')[0].split('.'),i=0;for(;i<3;i++){var x=parseInt(pa[i],10)||0,y=parseInt(pb[i],10)||0;if(x!==y)return x>y?1:-1;}return 0;}
function qS(w){try{var s=w&&w.location&&w.location.search;return !!(s&&/(?:^|[?&])(?:noah_ota_safe|ota_safe|safe_mode)=(?:1|true|yes)(?:&|$)/i.test(s));}catch(_){return !1;}}
function lS(P,c,a){var ks=[LS,LS+':'+c,LS+':'+K(c,a)],st=[],s=0,i;try{if(P&&P.localStorage)st.push(P.localStorage);}catch(_){}try{if(typeof localStorage!==U&&st.indexOf(localStorage)<0)st.push(localStorage);}catch(_){}for(;s<st.length;s++)for(i=0;i<ks.length;i++)try{var v=st[s].getItem(ks[i]);if(v==='1'||v==='true')return !0;}catch(_){}return !1;}
function iSM(P,c,a,m,lim){if(qS(W)||qS(P))return{active:!0,reason:'url_param'};try{var f=P&&P.__NOAH_OTA_SAFE_MODE__;if(f===!0||(f&&typeof f===O&&(f[c]||f[K(c,a)])))return{active:!0,reason:'host_flag'};}catch(_){}if(lS(P,c,a))return{active:!0,reason:'local_storage'};if(m&&m.safeMode===!0)return{active:!0,reason:m.safeModeReason||'meta_flag'};if(m&&typeof m.crashCount==='number'&&m.crashCount>=(lim||3))return{active:!0,reason:CT};return{active:!1,reason:''};}
function em(P,ev,d,cb){var p=mx({event:ev,ts:D(),shellVersion:V},d||{});try{if(P.NoahOTA&&isF(P.NoahOTA.emit)){P.NoahOTA.emit(ev,p);if(ev!==ES)P.NoahOTA.emit(ES,p);}else{var q=P.__NOAH_OTA_PENDING_EVENTS__;if(!Array.isArray(q))q=P.__NOAH_OTA_PENDING_EVENTS__=[];q.push(p);if(q.length>50)q.shift();}}catch(_){}try{if(P&&isF(P.dispatchEvent)&&isF(P.CustomEvent)){P.dispatchEvent(new P.CustomEvent('noah-ota:event',{detail:p}));P.dispatchEvent(new P.CustomEvent(ev,{detail:p}));}}catch(_){}try{if(isF(cb))cb(p);}catch(_){}return p;}
function oD(P,n,v){return new PR(function(res,rej){var idb=null;try{idb=P.indexedDB||(typeof indexedDB!==U?indexedDB:null);}catch(_){}if(!idb)return rej(new Error('IDB_NA'));try{var r=idb.open(n,v||1);r.onupgradeneeded=function(e){var db=e.target.result;['slots','meta','manifests'].forEach(function(s){if(!db.objectStoreNames.contains(s))db.createObjectStore(s,{keyPath:'id'});});};r.onsuccess=function(){res(r.result);};r.onerror=function(){rej(r.error||new Error('IDB_OPEN'));};}catch(e){rej(e);}});}
function tx(db,s,m,fn){return new PR(function(res,rej){try{var r=fn(db.transaction(s,m).objectStore(s));r.onsuccess=function(){res(r.result||null);};r.onerror=function(){rej(r.error||new Error('IDB_TX'));};}catch(e){rej(e);}});}
function mS(P,g){if(g.storageAdapter)return rv({st:g.storageAdapter,close:function(){}});return oD(P,g.dbName,g.dbVersion).then(function(db){function f(s,m,op){return function(x){return tx(db,s,m,function(o){return o[op](x);});};}return{st:{getMeta:f('meta','readonly','get'),putMeta:f('meta','readwrite','put'),getSlot:f('slots','readonly','get'),putSlot:f('slots','readwrite','put')},close:function(){try{db.close();}catch(_){}}};});}
function wT(fn,ms){return new PR(function(res,rej){var dn=!1,t=ms>0?setTimeout(function(){if(!dn){dn=!0;rej(new Error('BOOT_TIMEOUT'));}},ms):null;function ok(v){if(!dn){dn=!0;if(t)clearTimeout(t);res(v);}}function ng(e){if(!dn){dn=!0;if(t)clearTimeout(t);rej(e);}}try{rv(fn()).then(ok,ng);}catch(e){ng(e);}});}
function eM(e){return !e?'WATCHDOG_CRASH':typeof e===S?e:String(e.message||(e.error&&e.error.message)||(e.reason&&(e.reason.message||e.reason))||e);}
function rC(P,g,d){if(P.NoahOTA&&isF(P.NoahOTA.reportBootResult))try{P.NoahOTA.reportBootResult(g.cardId,g.assetId,d);}catch(_){}}
function pB(st,r,id,why){return isF(st.putSlot)?rv(st.putSlot(mx(r||{},{id:id,verified:!1,corruptReason:why,updatedAt:D()}))).catch(function(){}):rv();}
function pM(st,m){return rv(st.putMeta(m)).catch(function(){});}
function fM(m,ms,lim){m.crashCount=(m.crashCount||0)+1;m.lastError=ms;m.updatedAt=D();var b=m.crashCount>=lim;if(b){m.safeMode=!0;m.safeModeReason=CT;}return b;}
function sW(P,g,k,sn,r){
var wdMs=g._testWatchdogMs>0?g._testWatchdogMs:Math.max(3000,Math.min(15000,Number(g.watchdogMs)||8000)),ts=[],i,on=!0,tm=null,cb=g.onStatus;
try{if(P&&isF(P.addEventListener))ts.push(P);}catch(_){}
try{if(W&&W!==P&&isF(W.addEventListener))ts.push(W);}catch(_){}
if(!ts.length)return function(){};
function off(){if(!on)return;on=!1;if(tm){clearTimeout(tm);tm=null;}for(var j=0;j<ts.length;j++){try{ts[j].removeEventListener('error',hit);}catch(_){}try{ts[j].removeEventListener('unhandledrejection',hit);}catch(_){}}}
function hit(ev){
if(!on)return;off();
var ms=eM(ev),c=g.cardId,a=g.assetId;
mS(P,g).then(function(bx){
var st=bx.st;
return pB(st,r,K(c,a,sn),'watchdog:'+ms).then(function(){return st.getMeta(k);}).then(function(meta){
var m=meta||ca(c,a,{id:k,channel:g.channel,activeSlot:sn,crashCount:0}),lim=fM(m,ms,g.crashLimit),prev=m.rollbackSlot||m.prevSlot||null;
function fin(rb,toS,toV){return pM(st,m).then(function(){rC(P,g,{ok:!1,slot:sn,error:ms,crashRecorded:!0,handledByShell:!0,crashCount:m.crashCount,safeMode:lim,rolledBack:rb,toSlot:toS||''});if(rb)em(P,ER,ca(c,a,{fromSlot:sn,toSlot:toS,version:toV||'',reason:ms,watchdog:!0}),cb);if(lim)em(P,EM,ca(c,a,{active:!0,reason:CT,crashCount:m.crashCount,watchdog:!0}),cb);if(!rb&&!lim)em(P,'ota:error',ca(c,a,{stage:'watchdog',slot:sn,error:ms}),cb);});}
function fb(){m.activeSlot=null;return fin(!1,'','');}
if(prev&&prev!==sn)return st.getSlot(K(c,a,prev)).then(function(pr){if(pr&&pr.verified===!0){m.activeSlot=prev;m.activeVersion=pr.version||m.rollbackVersion||'';m.rollbackSlot=null;m.rollbackVersion='';return fin(!0,prev,m.activeVersion);}return fb();},fb);
return fb();
}).then(function(){bx.close();},function(){bx.close();});
}).catch(function(){});
}
for(i=0;i<ts.length;i++){try{ts[i].addEventListener('error',hit);}catch(_){}try{ts[i].addEventListener('unhandledrejection',hit);}catch(_){}}
tm=setTimeout(off,wdMs);if(tm&&isF(tm.unref))try{tm.unref();}catch(_){}
return off;
}
function boot(uCfg,runB0,runC0){
var P=gH(),g=mx(DC,uCfg),c=g.cardId,a=g.assetId,k=K(c,a),cb=g.onStatus,clm=g.crashLimit,B=P.__NOAH_OTA_BOOTED__||(P.__NOAH_OTA_BOOTED__={});
if(!g.force&&B[k])return B[k].promise;
function runB(md,rs,ex){var n=mx(ca(c,a,{channel:g.channel,mode:md,version:g.builtinVersion,reason:rs||''}),ex||{});em(P,md===SM?EM:ES,n,cb);return rv().then(function(){return isF(runB0)?runB0(n):null;}).then(function(v){n.ok=!0;n.result=v;B[k].state=n;return n;});}
var p=(function(){
var pre=iSM(P,c,a,null,clm),cl=function(){};
if(pre.active)return runB(SM,pre.reason,{safeMode:!0});
return mS(P,g).then(function(bx){
cl=bx.close;var st=bx.st;
return st.getMeta(k).then(function(m){
var sf=iSM(P,c,a,m,clm);
if(sf.active)return runB(SM,sf.reason,{safeMode:!0,crashCount:m?m.crashCount:0});
if(!m||!m.activeSlot)return runB(BI,'no_active_slot');
function tryS(sn,rb){
return st.getSlot(K(c,a,sn)).then(function(r){
var ok=r&&(g.allowDowngrade||cV(r.version,g.builtinVersion)>=0),rbs=m.rollbackSlot;
if(!r||r.verified!==!0||r.channel!==g.channel||!ok||typeof r.code!==S||!r.code){if(rb&&rbs&&rbs!==sn)return tryS(rbs,!1);return runB(BI,'slot_invalid_or_outdated');}
return wT(function(){if(isF(runC0))return runC0(r.code,r,m);if(g.assetType==='js')return(new Function('host','slot','meta',r.code))(P,r,m);throw new Error('NO_CACHED_RUNNER');},g.bootTimeoutMs).then(function(res){
var sw=sn!==m.activeSlot;m.activeSlot=sn;m.activeVersion=r.version||m.activeVersion;m.crashCount=0;m.lastError='';m.updatedAt=D();
return pM(st,m).then(function(){rC(P,g,{ok:!0,slot:sn,handledByShell:!0});var n=ca(c,a,{channel:g.channel,mode:sw?'rollback_cached':'cached',slot:sn,version:r.version||g.builtinVersion,ok:!0,result:res});em(P,sw?ER:ES,n,cb);B[k].stopWatchdog=sW(P,g,k,sn,r);B[k].state=n;return n;});
},function(err){
var ms=eM(err),lim=fM(m,ms,clm);
return pB(st,r,K(c,a,sn),'boot:'+ms).then(function(){return pM(st,m);}).then(function(){rC(P,g,{ok:!1,slot:sn,error:ms,crashRecorded:!0,handledByShell:!0,crashCount:m.crashCount,safeMode:lim});if(!lim&&rb&&rbs&&rbs!==sn){em(P,ER,ca(c,a,{fromSlot:sn,toSlot:rbs,reason:ms}),cb);return tryS(rbs,!1);}return runB(lim?SM:BF,ms,{safeMode:lim,crashCount:m.crashCount,failedSlot:sn});});
});
});
}
return tryS(m.activeSlot,!0);
});
}).catch(function(e){return runB(BF,eM(e));}).then(function(r){cl();return r;});
})();
B[k]={promise:p,state:ca(c,a,{mode:'booting'})};return p;
}
var H=gH(),api={shellVersion:V,DEFAULT_CFG:DC,getHost:gH,cmpVer:cV,boot:boot,isSafeMode:function(c,a,m,l){return iSM(gH(),c||DC.cardId,a||DC.assetId,m,l||DC.crashLimit);},getStatus:function(c,a){var P=gH(),b=P.__NOAH_OTA_BOOTED__||{};if(!c)return b;var k=K(c,a||DC.assetId);return b[k]?b[k].state:null;}};
if(!H.NoahOTABoot||H.NoahOTABoot.shellVersion!==V)try{H.NoahOTABoot=api;}catch(_){}
if(typeof module!==U&&module.exports)module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:(typeof window!=='undefined'?window:this));
  /* NOAH_OTA_BOOT_SHELL:END */
  const STYLE_ID = 'nj-camp-style-v2';
  const OVERLAY_ID = 'nj-camp-overlay';
  const SUBMODAL_ID = 'nj-camp-submodal';
  const NPC_AVATAR_MODAL_ID = 'nj-npc-avatar-modal';
  let _campCleaned = false;
  const _boundCampEvents = [];

  function removeAllById(id) {
    if (!id) return;
    if (typeof P.__njRemoveAllById === 'function') { P.__njRemoveAllById(doc, id); return; }
    try {
      if (typeof doc.querySelectorAll === 'function') {
        const list = doc.querySelectorAll('#' + id);
        for (let i = 0; i < list.length; i++) { try { list[i].remove(); } catch (e) {} }
      }
    } catch (e) {}
    try {
      let n = doc.getElementById(id), g = 0;
      while (n && g++ < 10) { n.remove(); n = doc.getElementById(id); }
    } catch (e) {}
  }
  function isOwnCard() {
    if (P.ChordHost && typeof P.ChordHost.isOwnCard === 'function') return Boolean(P.ChordHost.isOwnCard());
    if (typeof P.__njIsCurrentCardOwned === 'function') return Boolean(P.__njIsCurrentCardOwned());
    try {
      const cfg = P.__njCardOwnerConfig;
      const prof = (P.ChordProfile && typeof P.ChordProfile === 'object') ? P.ChordProfile : null;
      const names = [];
      if (cfg && Array.isArray(cfg.cardNames)) cfg.cardNames.forEach(n => { const s = String(n || '').trim(); if (s) names.push(s); });
      if (prof && prof.allowedCards != null) {
        const raw = Array.isArray(prof.allowedCards) ? prof.allowedCards : String(prof.allowedCards).split(/[,，]/);
        raw.forEach(n => { const s = String(n || '').trim(); if (s && !names.includes(s)) names.push(s); });
      }
      if (!names.length) return true;
      if (names.some(k => k === '*' || k.toLowerCase() === 'all')) return true;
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
  function bindCampEvent(ev, fn) {
    if (!ev || typeof fn !== 'function' || typeof eventOn !== 'function') return;
    try {
      const handle = eventOn(ev, fn);
      _boundCampEvents.push({ ev, fn, handle });
    } catch (e) {}
  }

  function ensureChordHost(root) {
    if (!root) return null;
    const h = (root.ChordHost && typeof root.ChordHost === 'object') ? root.ChordHost : (root.ChordHost = { __v: 1, _q: [], ready: false, use(fn) { if (typeof fn === 'function') this.ready ? fn(this) : this._q.push(fn); } });
    if (!Array.isArray(h._campWidgets)) h._campWidgets = [];
    if (!Array.isArray(h._pendingCampSettings)) h._pendingCampSettings = [];
    return h;
  }
  const HOST = ensureChordHost(P);

  const WorldAliveCore = (function () {

  'use strict';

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

  var ALL_REGIONS = [
    '千夏学园都', '高天神原区', '岁时画境',
    '黄金蜃楼集', '白银迷宫领', '琉璃绘本庭',
    '绯月魔宴都', '沧溟珊瑚国', '极乐霓虹界',
    '巨神汤屋', '夏鲁达克'
  ];
  var BUILTIN_TEN_REGIONS = ALL_REGIONS.slice();
  var SECRET_FIELD_RE = /(真相|幕后|黑手|阴谋|内幕|暗线|真实目的|秘密|底牌|里层|真凶|secret|truth|spoiler|behind)/i;

  function _containsBuiltinRegion(text) {
    var s = String(text || '');
    if (!s) return false;
    for (var i = 0; i < BUILTIN_TEN_REGIONS.length; i++) {
      if (s.indexOf(BUILTIN_TEN_REGIONS[i]) >= 0) return true;
    }
    return false;
  }

  function _sanitizePublicText(raw, fallback) {
    var s = String(raw || '').replace(/\s+/g, ' ').trim();
    if (!s) return String(fallback || '');
    if (SECRET_FIELD_RE.test(s)) {
      var segs = s.split(/[。；;｜|\n]+/).filter(function (part) {
        return part && !SECRET_FIELD_RE.test(part);
      });
      s = segs.join('；').trim();
    }
    return s || String(fallback || '');
  }

  function buildPublicSurface(evName, evObj, ctx) {
    evObj = (evObj && typeof evObj === 'object') ? evObj : {};
    ctx = (ctx && typeof ctx === 'object') ? ctx : {};
    var reg = String(_unVal(evObj.所属大区, '') || _unVal(evObj.大区, '') || ctx.region || '').trim();
    var dateVal = String(_unVal(evObj.目标日, '') || _unVal(evObj.下次日, '') || _unVal(evObj.公开日期, '') || _unVal(evObj.日期, '') || _unVal(evObj.上次, '') || _unVal(evObj.起日, '') || ctx.date || '').trim();
    var known = String(_unVal(evObj.已知, '') || '').trim();
    var rawTitle = String(_unVal(evObj.公开名目, '') || _unVal(evObj.公开标题, '') || '').trim();
    var fallbackTitle = (known === '未知') ? ((reg ? reg + '·' : '') + '异动风声') : String(evName || '未命名事件');
    var publicTitle = _sanitizePublicText(rawTitle || fallbackTitle, (reg ? reg + '·' : '') + '异动风声');
    var rawClue = String(_unVal(evObj.风声线索, '') || _unVal(evObj.表层风声, '') || _unVal(evObj.风声传闻, '') || _unVal(evObj.公开线索, '') || _unVal(evObj.流传版, '') || _unVal(evObj.风声, '') || '').trim();
    if (!rawClue && known !== '未知') {
      var safeSummary = String(_unVal(evObj.表层简况, '') || _unVal(evObj.摘要, '') || '').trim();
      if (safeSummary && !SECRET_FIELD_RE.test(safeSummary)) rawClue = safeSummary;
    }
    var publicClue = _sanitizePublicText(rawClue, (reg ? reg + '街头' : '近日') + '隐约传出相关风声，详情仍待查证');
    return {
      日期: dateVal,
      公开名目: publicTitle,
      风声线索: publicClue,
      所属大区: reg
    };
  }

  function syncPublicEventFields(evName, evObj, ctx) {
    if (!evObj || typeof evObj !== 'object') return buildPublicSurface(evName, {}, ctx);
    var pub = buildPublicSurface(evName, evObj, ctx);
    if (pub.日期) evObj.日期 = pub.日期;
    evObj.公开名目 = pub.公开名目;
    evObj.风声线索 = pub.风声线索;
    if (pub.所属大区) evObj.所属大区 = pub.所属大区;
    return pub;
  }

  function resolveBondedRegionPriority(sd, activeRegs, curReg) {
    sd = (sd && typeof sd === 'object') ? sd : {};
    var isolated = isWorldIsolated(sd);
    var regs = Array.isArray(activeRegs) && activeRegs.length ? activeRegs : (isolated ? [curReg].filter(Boolean) : getActiveRegions());
    var scores = {};
    var focusPeers = [];
    function addScore(r, pts) {
      var rn = String(r || '').trim();
      if (!rn) return;
      if (isolated && _containsBuiltinRegion(rn) && rn !== curReg) return;
      if (regs.length && regs.indexOf(rn) < 0 && rn !== curReg) return;
      scores[rn] = (scores[rn] || 0) + pts;
    }
    if (curReg) addScore(curReg, 40);
    var present = (sd.在场角色 && typeof sd.在场角色 === 'object') ? sd.在场角色 : {};
    var team = (sd.队伍 && typeof sd.队伍 === 'object') ? sd.队伍 : {};
    var bonds = (sd.羁绊 && typeof sd.羁绊 === 'object') ? sd.羁绊 : {};
    Object.keys(present).forEach(function (nm) {
      if (!nm || nm === '主角') return;
      focusPeers.push(nm);
      var pObj = present[nm] || {};
      var pReg = detectRegion(_unVal(pObj.大区, '') || _unVal(pObj.所属大区, '') || curReg) || curReg;
      addScore(pReg, 50);
    });
    Object.keys(team).forEach(function (nm) {
      if (!nm || nm === '主角') return;
      var tObj = team[nm] || {};
      if (_unVal(tObj.在队, true) === false) return;
      if (focusPeers.indexOf(nm) < 0) focusPeers.push(nm);
      var tReg = detectRegion(_unVal(tObj.大区, '') || _unVal(tObj.所属大区, '') || curReg) || curReg;
      addScore(tReg, 30);
    });
    Object.keys(bonds).forEach(function (nm) {
      if (!nm || nm === '主角') return;
      var bObj = bonds[nm] || {};
      var fav = Number(_unVal(bObj.好感度, _unVal(bObj.好感, 0)));
      if (!isFinite(fav)) fav = 0;
      if (fav >= 40) {
        if (focusPeers.indexOf(nm) < 0) focusPeers.push(nm);
        var bReg = detectRegion(_unVal(bObj.大区, '') || _unVal(bObj.所属大区, '') || _unVal(bObj.常驻大区, '') || _unVal(bObj.归属, '')) || curReg;
        addScore(bReg, Math.min(60, Math.round(fav / 2)));
      }
    });
    var ranked = Object.keys(scores).sort(function (a, b) { return scores[b] - scores[a]; });
    return { scores: scores, rankedRegions: ranked, focusPeers: focusPeers };
  }

  var LOCAL_ONLY_EVENTS = {};
  var _regionMechRules = {};
  var _rosterByRegion = {};
  var _regionAllowRegen = {};
  var _visitCfg = {
    pushCooldownFloors: 3,
    dailyCooldownDays: 4,
    pushProbBase: 55,
    pushProbCalm: 85,
    dailyProb: 25,
    maxPendingPerTurn: 1,
    entryModes: ['当面叩门', '终端急讯', '信使转达', '现场突发'],
    anonymousSender: { '当面叩门': '陌生访客', '终端急讯': '匿名信号', '信使转达': '本地信使', '现场突发': '目击路人' }
  };
  var _mediaLexicon = {
    sources: ['本地快讯', '街面风声', '公共频道', '驿站简报', '市集口讯'],
    reporters: ['驻地记者', '特约撰稿人', '频道编辑', '本地线人', '驿站抄录员'],
    channels: ['公共终端', '街区告示', '商队口信', '茶馆风闻']
  };

  function isWorldIsolated(sd) {
    try {
      var w = (sd && typeof sd === 'object') ? (sd.世界 || sd.world || (Object.prototype.hasOwnProperty.call(sd, '世界观隔离') ? sd : null)) : null;
      if (w && typeof w === 'object') {
        var raw = w.世界观隔离 != null ? w.世界观隔离 : w.worldIsolated;
        if (raw != null) return Boolean(raw);
      }
      var g = typeof globalThis !== 'undefined' ? globalThis : null;
      var h = (g && g.top && g.top.ChordHost) || (g && g.parent && g.parent.ChordHost) || (g && g.ChordHost) || null;
      if (h && typeof h.isWorldIsolated === 'function' && h.isWorldIsolated !== isWorldIsolated) {
        return Boolean(h.isWorldIsolated(sd));
      }
    } catch (e) {}
    return false;
  }

  function getActiveRegions(optRegions) {
    if (Array.isArray(optRegions) && optRegions.length) {
      var direct = optRegions.map(function (r) { return String(r || '').trim(); }).filter(Boolean);
      if (direct.length) return direct;
    }
    try {
      var g = typeof globalThis !== 'undefined' ? globalThis : null;
      var p = (g && g.parent && g.parent.ChordProfile) ? g.parent.ChordProfile : (g && g.ChordProfile ? g.ChordProfile : null);
      if (p && Array.isArray(p.activeZones) && p.activeZones.length) {
        var cleaned = p.activeZones.map(function (r) { return String(r || '').trim(); }).filter(Boolean);
        if (cleaned.length) return cleaned;
      }
    } catch (e) {}
    return ALL_REGIONS.slice();
  }

  function isPairInActiveRegions(pair, activeRegs) {
    var regs = activeRegs || getActiveRegions();
    var hasAllBuiltins = ALL_REGIONS.every(function (r) { return regs.indexOf(r) >= 0; });
    if (hasAllBuiltins) return true;
    var s = String(pair || '');
    var mentioned = ALL_REGIONS.filter(function (r) { return s.indexOf(r) >= 0; });
    if (!mentioned.length) return true;
    return mentioned.every(function (r) { return regs.indexOf(r) >= 0; });
  }

  function isTextInActiveRegions(text, activeRegs) {
    var regs = activeRegs || getActiveRegions();
    var hasAllBuiltins = ALL_REGIONS.every(function (r) { return regs.indexOf(r) >= 0; });
    if (hasAllBuiltins) return true;
    var s = String(text || '');
    var mentioned = ALL_REGIONS.filter(function (r) { return s.indexOf(r) >= 0; });
    if (!mentioned.length) return true;
    return mentioned.every(function (r) { return regs.indexOf(r) >= 0; });
  }

  var WAVE_CFG = {
    '标准': {
      restDays: [4, 5],
      origGap: [10, 16],
      origCap: 2,
      origIdleDays: 7,
      origActiveDays: 14,
      evIdleDays: 8,
      evActiveDays: 15,
      encProb: { '平静': 20, '暗流': 30, '山雨欲来': 40, '大乱': 50 },
      conflictBias: 30,
      autoSpawn: true,
      autoOrig: true
    },
    '风暴': {
      restDays: [1, 2],
      origGap: [4, 8],
      origCap: 2,
      origIdleDays: 5,
      origActiveDays: 10,
      evIdleDays: 5,
      evActiveDays: 10,
      encProb: { '平静': 35, '暗流': 45, '山雨欲来': 55, '大乱': 65 },
      conflictBias: 65,
      autoSpawn: true,
      autoOrig: true
    },
    '静默': {
      restDays: [0, 0],
      origGap: [999, 999],
      origCap: 0,
      origIdleDays: 999,
      origActiveDays: 999,
      evIdleDays: 999,
      evActiveDays: 999,
      encProb: { '平静': 0, '暗流': 0, '山雨欲来': 0, '大乱': 0 },
      conflictBias: 0,
      autoSpawn: false,
      autoOrig: false
    }
  };

  var PACE_EXT_CFG = {
    '标准': Object.assign({}, WAVE_CFG['标准'], { restDays: [1, 2], origGap: [4, 7], evIdleFloors: 4, evActiveFloors: 5, origIdleFloors: 4, origActiveFloors: 5, arcFloors: 6, closeFloors: 3 }),
    '日常慢享': Object.assign({}, WAVE_CFG['标准'], { restDays: [2, 3], origGap: [7, 11], origCap: 1, origIdleDays: 9, origActiveDays: 16, evIdleDays: 10, evActiveDays: 16, encProb: { '平静': 15, '暗流': 25, '山雨欲来': 35, '大乱': 45 }, conflictBias: 20, evIdleFloors: 6, evActiveFloors: 7, origIdleFloors: 6, origActiveFloors: 7, arcFloors: 8, closeFloors: 4 }),
    '紧凑推进': Object.assign({}, WAVE_CFG['风暴'], { restDays: [1, 1], origGap: [3, 6], encProb: { '平静': 30, '暗流': 40, '山雨欲来': 50, '大乱': 60 }, conflictBias: 55, evIdleFloors: 3, evActiveFloors: 3, origIdleFloors: 3, origActiveFloors: 3, arcFloors: 4, closeFloors: 2 }),
    '风暴': Object.assign({}, WAVE_CFG['风暴'], { evIdleFloors: 3, evActiveFloors: 3, origIdleFloors: 3, origActiveFloors: 3, arcFloors: 4, closeFloors: 2 })
  };
  var _DEFAULT_PACE_EXT_CFG = {};
  Object.keys(PACE_EXT_CFG).forEach(function (k) { _DEFAULT_PACE_EXT_CFG[k] = Object.assign({}, PACE_EXT_CFG[k]); });

  var TIER_MOD = { '平静': 10, '暗流': 0, '山雨欲来': -10, '大乱': -20 };
  var ANCHOR_DATE = '和弦历304年 09月01日';
  var _cardMeta = { title: '', directorTitle: '', defaultRegion: '', anchorDate: '' };

  var REGION_META = {};
  var _eventSeeds = {};
  var _origArchetypes = {};
  var _arcPresets = {};
  var _packs = {};
  var _calendarAdapters = {};
  var _activeCalendarId = 'noah_chord';
  var _statAdapters = {};
  var _activeStatAdapterId = 'noah_chord';
  var _rippleHooks = [];
  var _warningRules = [];

  function _unObj(v) {
    var u = _unVal(v, null);
    return (u && typeof u === 'object' && !Array.isArray(u)) ? u : {};
  }
  function _unArr(v) {
    if (Array.isArray(v)) {
      if (v.length === 2 && Array.isArray(v[0]) && typeof v[1] === 'string') return v[0];
      return v;
    }
    var u = _unVal(v, null);
    return Array.isArray(u) ? u : null;
  }

  _statAdapters.noah_chord = {
    id: 'noah_chord',
    defaultZone: '',
    getWorld: function (sd) { return _unObj(sd && sd.世界); },
    getFactions: function (sd) { return _unObj(sd && sd.势力); },
    getEvents: function (sd) { return _unObj(sd && sd.事件); },
    getOrigArcs: function (sd) { return _unObj(sd && sd.原创剧情); },
    getArcs: function (sd) { return _unObj(sd && sd.暗线); },
    getRecord: function (sd) { return _unObj(sd && sd.记录); },
    getBattle: function (sd) { return _unObj(sd && sd.战斗); },
    getCorridor: function (sd) { return _unObj(sd && sd.回廊); },
    getRumors: function (sd) { return _unArr(sd && sd.传闻) || []; },
    getDate: function (w) { return String(_unVal(w && (w.纪年日期 != null ? w.纪年日期 : w.date), '') || ''); },
    getCurrentRegion: function (w) { return String(_unVal(w && (w.当前大区 != null ? w.当前大区 : w.region), '') || ''); },
    getActiveZones: function (w) {
      var raw = w ? (w.激活大区 != null ? w.激活大区 : w.activeRegions) : undefined;
      return Array.isArray(raw) ? _unArr(raw) : _unVal(raw, undefined);
    },
    getPaceMode: function (w) { return String(_unVal(w && (w.节奏档位 != null ? w.节奏档位 : w.pace), '自动') || '自动').trim(); },
    getAlert: function (w) { return String(_unVal(w && (w.区域警戒 != null ? w.区域警戒 : w.alert), '平稳') || '平稳'); }
  };

  _statAdapters.generic_world = {
    id: 'generic_world',
    defaultZone: 'Central',
    getWorld: function (sd) { return _unObj(sd && (sd.world || sd.世界)); },
    getFactions: function (sd) { return _unObj(sd && (sd.factions || sd.势力)); },
    getEvents: function (sd) { return _unObj(sd && (sd.events || sd.事件)); },
    getOrigArcs: function (sd) { return _unObj(sd && (sd.subplots || sd.originalArcs || sd.原创剧情)); },
    getArcs: function (sd) { return _unObj(sd && (sd.mainArcs || sd.arcs || sd.暗线)); },
    getRecord: function (sd) { return _unObj(sd && (sd.records || sd.log || sd.记录)); },
    getBattle: function (sd) { return _unObj(sd && (sd.combat || sd.battle || sd.战斗)); },
    getCorridor: function (sd) { return _unObj(sd && (sd.dungeon || sd.corridor || sd.回廊)); },
    getRumors: function (sd) { return _unArr(sd && sd.rumors) || _unArr(sd && sd.传闻) || []; },
    getDate: function (w) { return String(_unVal(w && (w.date != null ? w.date : (w.day != null ? w.day : w.纪年日期)), '') || ''); },
    getCurrentRegion: function (w) { return String(_unVal(w && (w.region != null ? w.region : (w.zone != null ? w.zone : w.当前大区)), '') || ''); },
    getActiveZones: function (w) {
      var raw = w ? (w.activeRegions != null ? w.activeRegions : (w.activeZones != null ? w.activeZones : w.激活大区)) : undefined;
      return Array.isArray(raw) ? _unArr(raw) : _unVal(raw, undefined);
    },
    getPaceMode: function (w) { return String(_unVal(w && (w.pace != null ? w.pace : (w.paceMode != null ? w.paceMode : w.节奏档位)), '自动') || '自动').trim(); },
    getAlert: function (w) { return String(_unVal(w && (w.alert != null ? w.alert : w.区域警戒), '平稳') || '平稳'); }
  };

  function getStatAdapter(id) {
    if (id && _statAdapters[id]) return _statAdapters[id];
    return _statAdapters[_activeStatAdapterId] || _statAdapters.noah_chord;
  }

  function registerStatAdapter(id, adapter) {
    var aid = String(id || '').trim();
    if (!aid || !adapter || typeof adapter !== 'object') return false;
    _statAdapters[aid] = Object.assign({}, _statAdapters.noah_chord, adapter, { id: aid });
    return true;
  }

  function unregisterStatAdapter(id) {
    var aid = String(id || '').trim();
    if (!aid || aid === 'noah_chord' || aid === 'generic_world' || !_statAdapters[aid]) return false;
    delete _statAdapters[aid];
    if (_activeStatAdapterId === aid) _activeStatAdapterId = 'noah_chord';
    return true;
  }

  function setStatAdapter(id) {
    var aid = String(id || '').trim();
    if (!_statAdapters[aid]) return false;
    _activeStatAdapterId = aid;
    return true;
  }

  function getActiveStatAdapter() {
    return _activeStatAdapterId;
  }

  function listStatAdapters() {
    return Object.keys(_statAdapters);
  }

  function extractStat(sd, adapterId) {
    var ad = getStatAdapter(adapterId);
    sd = (sd && typeof sd === 'object') ? sd : {};
    return {
      adapter: ad,
      defaultZone: String(ad.defaultZone || _cardMeta.defaultRegion || ALL_REGIONS[0] || ''),
      w: ad.getWorld(sd),
      fx: ad.getFactions(sd),
      ev: ad.getEvents(sd),
      oa: ad.getOrigArcs(sd),
      arcs: ad.getArcs(sd),
      rec: ad.getRecord(sd),
      bt: ad.getBattle(sd),
      cr: ad.getCorridor(sd),
      rum: ad.getRumors(sd)
    };
  }

  _calendarAdapters.noah_chord = {
    id: 'noah_chord',
    anchorDate: ANCHOR_DATE,
    parseDay: function (s, calCfg) {
      return ChordCalendarCore.parseDayNum(s, calCfg);
    }
  };
  _calendarAdapters.iso_date = {
    id: 'iso_date',
    anchorDate: '2026-01-01',
    parseDay: function (s, calCfg) {
      var info = ChordCalendarCore.parseCalInfo(s, null, calCfg);
      return (info && info.scale === 'ymd') ? info.day : null;
    }
  };
  _calendarAdapters.day_counter = {
    id: 'day_counter',
    anchorDate: 'Day 1',
    parseDay: function (s, calCfg) {
      var info = ChordCalendarCore.parseCalInfo(s, null, calCfg);
      return (info && info.scale === 'day') ? info.day : null;
    }
  };

  function registerRegion(name, cfg) {
    var rn = String(name || '').trim();
    if (!rn) return false;
    if (ALL_REGIONS.indexOf(rn) < 0) ALL_REGIONS.push(rn);
    REGION_META[rn] = Object.assign({ aliases: [] }, cfg || {});
    return true;
  }

  function unregisterRegion(name) {
    var rn = String(name || '').trim();
    var idx = ALL_REGIONS.indexOf(rn);
    if (idx < 0) return false;
    ALL_REGIONS.splice(idx, 1);
    delete REGION_META[rn];
    return true;
  }

  function registerWavePreset(id, cfg) {
    var wid = String(id || '').trim();
    if (!wid || !cfg || typeof cfg !== 'object') return false;
    var base = PACE_EXT_CFG[wid] || WAVE_CFG[wid] || PACE_EXT_CFG['标准'] || WAVE_CFG['标准'];
    var merged = Object.assign({}, base, cfg);
    WAVE_CFG[wid] = Object.assign({}, merged);
    PACE_EXT_CFG[wid] = Object.assign({}, merged);
    return true;
  }

  function unregisterWavePreset(id) {
    var wid = String(id || '').trim();
    if (!wid || wid === '标准' || wid === '风暴' || wid === '静默' || (!WAVE_CFG.hasOwnProperty(wid) && !PACE_EXT_CFG.hasOwnProperty(wid))) return false;
    delete WAVE_CFG[wid];
    if (_DEFAULT_PACE_EXT_CFG.hasOwnProperty(wid)) {
      PACE_EXT_CFG[wid] = Object.assign({}, _DEFAULT_PACE_EXT_CFG[wid]);
    } else {
      delete PACE_EXT_CFG[wid];
    }
    return true;
  }

  function registerEventSeeds(region, seeds) {
    var rn = String(region || '').trim();
    if (!rn || !Array.isArray(seeds) || !seeds.length) return false;
    if (!Array.isArray(_eventSeeds[rn])) _eventSeeds[rn] = [];
    var added = 0;
    seeds.forEach(function (s) {
      if (!s || typeof s !== 'object') return;
      var nm = String(s.名 || s.name || s.id || '').trim();
      if (!nm) return;
      var norm = Object.assign({ 名: nm }, s);
      var idx = _eventSeeds[rn].findIndex(function (x) { return String(x.名 || x.name || x.id || '') === nm; });
      if (idx >= 0) _eventSeeds[rn][idx] = norm;
      else _eventSeeds[rn].push(norm);
      added++;
    });
    return added > 0;
  }

  function unregisterEventSeeds(region, names) {
    var rn = String(region || '').trim();
    if (!rn || !Array.isArray(_eventSeeds[rn])) return false;
    if (!names) {
      delete _eventSeeds[rn];
      return true;
    }
    var set = Array.isArray(names) ? names : [names];
    var before = _eventSeeds[rn].length;
    _eventSeeds[rn] = _eventSeeds[rn].filter(function (x) {
      var nm = String(x.名 || x.name || x.id || '');
      return set.indexOf(nm) < 0;
    });
    if (!_eventSeeds[rn].length) delete _eventSeeds[rn];
    return _eventSeeds[rn] ? (_eventSeeds[rn].length < before) : (before > 0);
  }

  function getEventSeeds(region, sdOrOpt) {
    var isolated = (sdOrOpt && typeof sdOrOpt === 'object' && sdOrOpt.isolated != null)
      ? Boolean(sdOrOpt.isolated)
      : (sdOrOpt ? isWorldIsolated(sdOrOpt) : false);
    if (isolated) {
      if (region) {
        return _containsBuiltinRegion(region) ? [] : (Array.isArray(_eventSeeds[region]) ? _eventSeeds[region].slice() : []);
      }
      var isoOut = {};
      Object.keys(_eventSeeds).forEach(function (k) {
        if (!_containsBuiltinRegion(k)) isoOut[k] = _eventSeeds[k].slice();
      });
      return isoOut;
    }
    if (region) return Array.isArray(_eventSeeds[region]) ? _eventSeeds[region].slice() : [];
    var out = {};
    Object.keys(_eventSeeds).forEach(function (k) { out[k] = _eventSeeds[k].slice(); });
    return out;
  }

  function registerOrigArchetype(id, def) {
    var aid = String(id || '').trim();
    if (!aid || !def || typeof def !== 'object') return false;
    _origArchetypes[aid] = Object.assign({ id: aid }, def);
    return true;
  }

  function unregisterOrigArchetype(id) {
    var aid = String(id || '').trim();
    if (!aid || !_origArchetypes[aid]) return false;
    delete _origArchetypes[aid];
    return true;
  }

  function listOrigArchetypes() {
    return Object.keys(_origArchetypes);
  }

  function registerArcPreset(id, def) {
    var aid = String(id || '').trim();
    if (!aid || !def || typeof def !== 'object') return false;
    _arcPresets[aid] = Object.assign({ id: aid }, def);
    return true;
  }

  function unregisterArcPreset(id) {
    var aid = String(id || '').trim();
    if (!aid || !_arcPresets[aid]) return false;
    delete _arcPresets[aid];
    return true;
  }

  function listArcPresets() {
    return Object.keys(_arcPresets);
  }

  function unregisterCalendarAdapter(id) {
    var cid = String(id || '').trim();
    if (!cid || cid === 'noah_chord' || cid === 'iso_date' || cid === 'day_counter' || !_calendarAdapters[cid]) return false;
    delete _calendarAdapters[cid];
    if (ChordCalendarCore && typeof ChordCalendarCore.unregisterCalendarAdapter === 'function') {
      ChordCalendarCore.unregisterCalendarAdapter(cid);
    }
    try {
      var g = typeof globalThis !== 'undefined' ? globalThis : null;
      var p = (g && g.parent && g.parent !== g) ? g.parent : g;
      var hostCal = (p && p.ChordCalendar) || (g && g.top && g.top.ChordCalendar) || (g && g.ChordCalendar) || null;
      if (hostCal && hostCal !== ChordCalendarCore && typeof hostCal.unregisterCalendarAdapter === 'function') {
        hostCal.unregisterCalendarAdapter(cid);
      }
    } catch (e) {}
    if (_activeCalendarId === cid) {
      _activeCalendarId = 'noah_chord';
      ANCHOR_DATE = _calendarAdapters.noah_chord.anchorDate;
    }
    return true;
  }

  function registerLocalOnlyEvents(region, names) {
    var rn = ChordCalendarCore.normalizeRegionName(region);
    if (!rn || !Array.isArray(names)) return false;
    LOCAL_ONLY_EVENTS[rn] = names.map(function (x) { return String(x || '').trim(); }).filter(Boolean);
    return true;
  }

  function registerRegionMechRules(region, rules) {
    var rn = ChordCalendarCore.normalizeRegionName(region);
    if (!rn) return false;
    if (typeof rules === 'function' || Array.isArray(rules)) {
      _regionMechRules[rn] = rules;
      return true;
    }
    return false;
  }

  function evalRegionMech(region, areaMech) {
    var rn = ChordCalendarCore.normalizeRegionName(region);
    if (!rn || !areaMech || typeof areaMech !== 'object') return null;
    var ruleDef = _regionMechRules[rn];
    if (!ruleDef) return null;
    var nz = areaMech[rn] || areaMech[region];
    if (typeof ruleDef === 'function') {
      try { return ruleDef(nz, areaMech); } catch (e) { return null; }
    }
    if (!nz || typeof nz !== 'object' || !Array.isArray(ruleDef)) return null;
    var tags = [], hints = [];
    for (var i = 0; i < ruleDef.length; i++) {
      var r = ruleDef[i];
      if (!r || !r.field) continue;
      var val = Number(_unVal(nz[r.field], NaN));
      if (!isFinite(val)) continue;
      var thr = Number(r.value);
      var hit = false;
      if (r.op === '>=') hit = val >= thr;
      else if (r.op === '>') hit = val > thr;
      else if (r.op === '<=') hit = val <= thr;
      else if (r.op === '<') hit = val < thr;
      else if (r.op === '===') hit = val === thr;
      if (hit) {
        if (r.tag) tags.push(String(r.tag));
        if (r.hint) hints.push(String(r.hint));
      }
    }
    return tags.length ? { tags: tags, hints: hints } : null;
  }

  function setVisitCfg(cfg) {
    if (!cfg || typeof cfg !== 'object') return false;
    _visitCfg = Object.assign({}, _visitCfg, cfg);
    if (cfg.anonymousSender && typeof cfg.anonymousSender === 'object') {
      _visitCfg.anonymousSender = Object.assign({}, _visitCfg.anonymousSender, cfg.anonymousSender);
    }
    return true;
  }

  function getVisitCfg() {
    return Object.assign({}, _visitCfg, {
      anonymousSender: Object.assign({}, _visitCfg.anonymousSender || {})
    });
  }

  function setMediaLexicon(lex) {
    if (!lex || typeof lex !== 'object') return false;
    _mediaLexicon = Object.assign({}, _mediaLexicon, lex);
    return true;
  }

  function getMediaLexicon() {
    return Object.assign({}, _mediaLexicon);
  }

  function registerRoster(rosterMap) {
    if (!rosterMap || typeof rosterMap !== 'object') return false;
    Object.keys(rosterMap).forEach(function (rk) {
      var rn = ChordCalendarCore.normalizeRegionName(rk);
      if (rn && Array.isArray(rosterMap[rk])) {
        _rosterByRegion[rn] = rosterMap[rk].slice();
      }
    });
    return true;
  }

  function getRoster(region) {
    if (region) {
      var rn = ChordCalendarCore.normalizeRegionName(region);
      return Array.isArray(_rosterByRegion[rn]) ? _rosterByRegion[rn].slice() : [];
    }
    var out = {};
    Object.keys(_rosterByRegion).forEach(function (k) { out[k] = _rosterByRegion[k].slice(); });
    return out;
  }

  function setRegionAllowRegen(map) {
    if (!map || typeof map !== 'object') return false;
    Object.keys(map).forEach(function (rk) {
      var rn = ChordCalendarCore.normalizeRegionName(rk);
      if (rn) _regionAllowRegen[rn] = Boolean(map[rk]);
    });
    return true;
  }

  function isRegionAllowRegen(region) {
    var rn = ChordCalendarCore.normalizeRegionName(region);
    if (!rn || !Object.prototype.hasOwnProperty.call(_regionAllowRegen, rn)) return true;
    return Boolean(_regionAllowRegen[rn]);
  }

  function unusePack(packId) {
    var pid = String(packId || '').trim();
    var rec = _packs[pid];
    if (!rec) return false;
    rec.warningIds.forEach(unregisterWarningRule);
    rec.rippleIds.forEach(unregisterRippleHook);
    rec.waveIds.forEach(unregisterWavePreset);
    rec.arcPresetIds.forEach(unregisterArcPreset);
    rec.origArchetypeIds.forEach(unregisterOrigArchetype);
    Object.keys(rec.eventSeedNames).forEach(function (rn) {
      unregisterEventSeeds(rn, rec.eventSeedNames[rn]);
    });
    if (Array.isArray(rec.calendarEventIds) && ChordCalendarCore && typeof ChordCalendarCore.unregisterPublicPack === 'function') {
      rec.calendarEventIds.forEach(function (ceId) { ChordCalendarCore.unregisterPublicPack(ceId); });
    }
    (rec.localOnlyRegions || []).forEach(function (rn) { delete LOCAL_ONLY_EVENTS[rn]; });
    (rec.regionMechKeys || []).forEach(function (rn) { delete _regionMechRules[rn]; });
    rec.calendarIds.forEach(unregisterCalendarAdapter);
    rec.statAdapterIds.forEach(unregisterStatAdapter);
    rec.regionNames.forEach(unregisterRegion);
    delete _packs[pid];
    return true;
  }

  function usePack(packDef) {
    if (!packDef || typeof packDef !== 'object') return { ok: false, reason: 'invalid packDef' };
    var pid = String(packDef.id || packDef.packId || '').trim();
    if (!pid) return { ok: false, reason: 'missing pack id' };
    if (_packs[pid]) unusePack(pid);
    var rec = {
      id: pid,
      regionNames: [],
      eventSeedNames: {},
      origArchetypeIds: [],
      arcPresetIds: [],
      waveIds: [],
      rippleIds: [],
      warningIds: [],
      calendarIds: [],
      statAdapterIds: [],
      localOnlyRegions: [],
      regionMechKeys: [],
      calendarEventIds: []
    };
    var regList = [];
    if (packDef.region) regList.push(packDef.region);
    if (Array.isArray(packDef.regions)) regList = regList.concat(packDef.regions);
    regList.forEach(function (r) {
      var rName = typeof r === 'string' ? ChordCalendarCore.normalizeRegionName(r) : ChordCalendarCore.normalizeRegionName((r && (r.name || r.id)) || '');
      if (!rName) return;
      var existed = ALL_REGIONS.indexOf(rName) >= 0;
      if (registerRegion(rName, typeof r === 'object' ? r : {}) && !existed) {
        rec.regionNames.push(rName);
      }
    });
    if (packDef.eventSeeds && typeof packDef.eventSeeds === 'object') {
      Object.keys(packDef.eventSeeds).forEach(function (rn) {
        var normRn = ChordCalendarCore.normalizeRegionName(rn);
        var seeds = packDef.eventSeeds[rn];
        if (!Array.isArray(seeds) || !seeds.length) return;
        if (registerEventSeeds(normRn, seeds)) {
          rec.eventSeedNames[normRn] = seeds.map(function (s) { return String((s && (s.名 || s.name || s.id)) || '').trim(); }).filter(Boolean);
        }
      });
    }
    if (Array.isArray(packDef.calendarEvents) && packDef.calendarEvents.length) {
      if (ChordCalendarCore && typeof ChordCalendarCore.registerPublicPack === 'function') {
        packDef.calendarEvents.forEach(function (evItem) {
          if (!evItem || typeof evItem !== 'object') return;
          var ceId = String(evItem.id || evItem['公开名目'] || evItem.title || evItem['标题'] || '').trim();
          if (ceId && ChordCalendarCore.registerPublicPack(evItem)) {
            rec.calendarEventIds.push(ceId);
          }
        });
      }
    }
    if (packDef.localOnlyEvents && typeof packDef.localOnlyEvents === 'object') {
      Object.keys(packDef.localOnlyEvents).forEach(function (rn) {
        var normRn = ChordCalendarCore.normalizeRegionName(rn);
        if (registerLocalOnlyEvents(normRn, packDef.localOnlyEvents[rn])) {
          rec.localOnlyRegions.push(normRn);
        }
      });
    }
    if (packDef.regionMechRules && typeof packDef.regionMechRules === 'object') {
      Object.keys(packDef.regionMechRules).forEach(function (rn) {
        var normRn = ChordCalendarCore.normalizeRegionName(rn);
        if (registerRegionMechRules(normRn, packDef.regionMechRules[rn])) {
          rec.regionMechKeys.push(normRn);
        }
      });
    }
    if (packDef.visitCfg && typeof packDef.visitCfg === 'object') setVisitCfg(packDef.visitCfg);
    if (packDef.mediaLexicon && typeof packDef.mediaLexicon === 'object') setMediaLexicon(packDef.mediaLexicon);
    if (packDef.roster && typeof packDef.roster === 'object') registerRoster(packDef.roster);
    if (packDef.regionAllowRegen && typeof packDef.regionAllowRegen === 'object') setRegionAllowRegen(packDef.regionAllowRegen);
    if (packDef.cardMeta && typeof packDef.cardMeta === 'object') {
      if (packDef.cardMeta.title) _cardMeta.title = String(packDef.cardMeta.title);
      if (packDef.cardMeta.directorTitle) _cardMeta.directorTitle = String(packDef.cardMeta.directorTitle);
      if (packDef.cardMeta.defaultRegion) _cardMeta.defaultRegion = ChordCalendarCore.normalizeRegionName(packDef.cardMeta.defaultRegion);
      if (packDef.cardMeta.anchorDate) {
        _cardMeta.anchorDate = String(packDef.cardMeta.anchorDate);
        ANCHOR_DATE = _cardMeta.anchorDate;
      }
      if (packDef.cardMeta.regionAliases && typeof packDef.cardMeta.regionAliases === 'object') {
        Object.keys(packDef.cardMeta.regionAliases).forEach(function (rn) {
          var normRn = ChordCalendarCore.normalizeRegionName(rn);
          var als = packDef.cardMeta.regionAliases[rn];
          if (!normRn || !Array.isArray(als)) return;
          if (!REGION_META[normRn]) REGION_META[normRn] = {};
          var prev = Array.isArray(REGION_META[normRn].aliases) ? REGION_META[normRn].aliases.slice() : [];
          als.forEach(function (a) { if (a && prev.indexOf(a) < 0) prev.push(String(a)); });
          REGION_META[normRn].aliases = prev;
        });
      }
    }
    if (packDef.origArchetypes && typeof packDef.origArchetypes === 'object') {
      var oaList = Array.isArray(packDef.origArchetypes)
        ? packDef.origArchetypes
        : Object.keys(packDef.origArchetypes).map(function (k) { return Object.assign({ id: k }, packDef.origArchetypes[k]); });
      oaList.forEach(function (o) {
        var oid = String((o && (o.id || o.name)) || '').trim();
        if (oid && registerOrigArchetype(oid, o)) rec.origArchetypeIds.push(oid);
      });
    }
    if (packDef.arcPresets && typeof packDef.arcPresets === 'object') {
      var apList = Array.isArray(packDef.arcPresets)
        ? packDef.arcPresets
        : Object.keys(packDef.arcPresets).map(function (k) { return Object.assign({ id: k }, packDef.arcPresets[k]); });
      apList.forEach(function (a) {
        var aid = String((a && (a.id || a.name)) || '').trim();
        if (aid && registerArcPreset(aid, a)) rec.arcPresetIds.push(aid);
      });
    }
    if (Array.isArray(packDef.waves)) {
      packDef.waves.forEach(function (wv) {
        var wid = String((wv && (wv.id || wv.name)) || '').trim();
        if (wid && registerWavePreset(wid, wv)) rec.waveIds.push(wid);
      });
    }
    if (Array.isArray(packDef.ripples)) {
      packDef.ripples.forEach(function (rp) {
        if (rp && rp.id && typeof rp.fn === 'function' && registerRippleHook(rp.id, rp.fn)) rec.rippleIds.push(rp.id);
      });
    }
    if (Array.isArray(packDef.warnings)) {
      packDef.warnings.forEach(function (wn) {
        if (wn && wn.id && typeof wn.fn === 'function' && registerWarningRule(wn.id, wn.fn)) rec.warningIds.push(wn.id);
      });
    }
    if (packDef.calendarAdapters && typeof packDef.calendarAdapters === 'object') {
      Object.keys(packDef.calendarAdapters).forEach(function (cid) {
        if (registerCalendarAdapter(cid, packDef.calendarAdapters[cid])) rec.calendarIds.push(cid);
      });
    }
    if (packDef.statAdapters && typeof packDef.statAdapters === 'object') {
      Object.keys(packDef.statAdapters).forEach(function (sid) {
        if (registerStatAdapter(sid, packDef.statAdapters[sid])) rec.statAdapterIds.push(sid);
      });
    }
    _packs[pid] = rec;
    return { ok: true, id: pid, registered: rec };
  }

  function listPacks() {
    return Object.keys(_packs);
  }

  function registerCalendarAdapter(id, adapter) {
    var cid = String(id || '').trim();
    if (!cid || !adapter || (typeof adapter.parseDay !== 'function' && typeof adapter.parseInfo !== 'function')) return false;
    _calendarAdapters[cid] = Object.assign({ id: cid, anchorDate: ANCHOR_DATE }, adapter);
    if (ChordCalendarCore && typeof ChordCalendarCore.registerCalendarAdapter === 'function') {
      ChordCalendarCore.registerCalendarAdapter(cid, adapter);
    }
    try {
      var g = typeof globalThis !== 'undefined' ? globalThis : null;
      var p = (g && g.parent && g.parent !== g) ? g.parent : g;
      var hostCal = (p && p.ChordCalendar) || (g && g.top && g.top.ChordCalendar) || (g && g.ChordCalendar) || null;
      if (hostCal && hostCal !== ChordCalendarCore && typeof hostCal.registerCalendarAdapter === 'function') {
        hostCal.registerCalendarAdapter(cid, adapter);
      }
    } catch (e) {}
    return true;
  }

  function setCalendarAdapter(id) {
    var cid = String(id || '').trim();
    if (!_calendarAdapters[cid]) return false;
    _activeCalendarId = cid;
    if (_calendarAdapters[cid].anchorDate) ANCHOR_DATE = String(_calendarAdapters[cid].anchorDate);
    return true;
  }

  function registerRippleHook(id, fn) {
    var hid = String(id || '').trim();
    if (!hid || typeof fn !== 'function') return false;
    var idx = _rippleHooks.findIndex(function (x) { return x.id === hid; });
    if (idx >= 0) _rippleHooks[idx] = { id: hid, fn: fn };
    else _rippleHooks.push({ id: hid, fn: fn });
    return true;
  }

  function unregisterRippleHook(id) {
    var hid = String(id || '').trim();
    var idx = _rippleHooks.findIndex(function (x) { return x.id === hid; });
    if (idx < 0) return false;
    _rippleHooks.splice(idx, 1);
    return true;
  }

  function registerWarningRule(id, fn) {
    var wid = String(id || '').trim();
    if (!wid || typeof fn !== 'function') return false;
    var idx = _warningRules.findIndex(function (x) { return x.id === wid; });
    if (idx >= 0) _warningRules[idx] = { id: wid, fn: fn };
    else _warningRules.push({ id: wid, fn: fn });
    return true;
  }

  function unregisterWarningRule(id) {
    var wid = String(id || '').trim();
    var idx = _warningRules.findIndex(function (x) { return x.id === wid; });
    if (idx < 0) return false;
    _warningRules.splice(idx, 1);
    return true;
  }

  function _day(s, calCfg) {
    var ad = _calendarAdapters[_activeCalendarId] || _calendarAdapters.noah_chord;
    var r = (typeof ad.parseDay === 'function')
      ? ad.parseDay(s, calCfg)
      : (typeof ad.parseInfo === 'function' ? (function (x) { return x && isFinite(x.day) ? x.day : null; })(ad.parseInfo(s, null, calCfg)) : null);
    if (r !== null && r !== undefined && isFinite(r)) return r;
    if (_activeCalendarId !== 'noah_chord') {
      return _calendarAdapters.noah_chord.parseDay(s, calCfg);
    }
    return null;
  }

  function _hash(s) {
    s = String(s);
    var h = 2166136261 >>> 0;
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    h ^= h >>> 15;
    h = Math.imul(h, 2246822507) >>> 0;
    h ^= h >>> 13;
    return h >>> 0;
  }

  function _d100(k) {
    return (_hash(k) % 100) + 1;
  }

  function _tier(k, mod) {
    var r = _d100(k) + (mod || 0);
    return r <= 35 ? '坏' : (r <= 70 ? '中' : '好');
  }

  function getWaveCfg(w, rec) {
    var ad = getStatAdapter();
    var raw = ad.getPaceMode(w || {});
    var calmBase = Math.max(0, parseInt(_unVal((rec || {}).平淡计数, 0), 10) || 0);
    var calmFloor = Math.max(0, parseInt(_unVal((rec || {}).平淡楼层计数, 0), 10) || 0);
    var calmCount = Math.max(calmBase, calmFloor);
    var alias = {
      '日常慢享': '日常慢享', '慢享': '日常慢享', '缓慢': '日常慢享', '慢节奏': '日常慢享', '慢': '日常慢享',
      '标准': '标准', '紧凑推进': '紧凑推进', '直接搞事': '风暴', '搞事': '风暴', '风暴': '风暴',
      '静默': '静默', '自动': '自动'
    };
    var mode = alias.hasOwnProperty(raw) ? raw : ((PACE_EXT_CFG.hasOwnProperty(raw) || WAVE_CFG.hasOwnProperty(raw)) ? raw : '自动');
    var baseKey = alias.hasOwnProperty(mode) ? alias[mode] : mode;
    var isAuto = (mode === '自动');
    var isSilent = (baseKey === '静默');
    var isSlow = (baseKey === '日常慢享');
    var effectiveMode = isAuto ? (calmCount >= 4 ? '风暴' : (calmCount >= 2 ? '标准' : '自动')) : baseKey;
    var cfgKey = isAuto ? (calmCount >= 4 ? '风暴' : '标准') : ((PACE_EXT_CFG.hasOwnProperty(baseKey) || WAVE_CFG.hasOwnProperty(baseKey)) ? baseKey : '标准');
    var baseCfg = PACE_EXT_CFG[cfgKey] || WAVE_CFG[cfgKey] || PACE_EXT_CFG['标准'];
    var cfg = Object.assign({}, baseCfg);
    var isStormEff = (effectiveMode === '风暴' || baseKey === '风暴' || baseKey === '紧凑推进');
    var calmLift = !isSilent && !isSlow && (isStormEff ? (calmCount >= 1) : (calmCount >= 2));
    var guaranteeLocalEvent = !isSilent && !isSlow && (isStormEff ? (calmCount >= 2) : (calmCount >= 3));
    if (calmLift && (cfg.conflictBias || 0) < 60) {
      cfg.conflictBias = 60;
    }
    var allowPushVisit = !isSilent && !isSlow && (calmLift || isStormEff);
    var autoBoost = '';
    if (!isSilent && !isSlow) {
      if (isAuto && calmCount >= 4) autoBoost = '连续平淡' + calmCount + '轮→自动升档风暴破局';
      else if (guaranteeLocalEvent) autoBoost = '连续平淡' + calmCount + '轮→保底开启本地事件/破局';
      else if (calmLift) autoBoost = '连续平淡' + calmCount + '轮→冲突倾向升至' + cfg.conflictBias + '并开放推进轨叩门';
    }
    return {
      mode: mode,
      effectiveMode: effectiveMode,
      isAuto: isAuto,
      calmCount: calmCount,
      calmLift: calmLift,
      allowPushVisit: allowPushVisit,
      guaranteeLocalEvent: guaranteeLocalEvent,
      autoBoost: autoBoost,
      cfg: cfg
    };
  }

  function detectRegion(cur) {
    var s = ChordCalendarCore.normalizeRegionName(cur || '');
    for (var i = 0; i < ALL_REGIONS.length; i++) {
      var rn = ALL_REGIONS[i];
      if (s.indexOf(rn) >= 0) return rn;
      var meta = REGION_META[rn];
      if (meta && Array.isArray(meta.aliases)) {
        for (var j = 0; j < meta.aliases.length; j++) {
          if (meta.aliases[j] && s.indexOf(meta.aliases[j]) >= 0) return rn;
        }
      }
    }
    return '';
  }

  function _unVal(v, d) {
    if (Array.isArray(v) && v.length === 2 && typeof v[1] === 'string') return v[0];
    return v == null ? d : v;
  }

  function isBattleRisk(bt) {
    return ChordCalendarCore.isBattleRisk(bt);
  }

  function isInRiskState(sd) {
    return ChordCalendarCore.isInRiskState(sd);
  }

  function getRestState(w, rec, bt, cr) {
    w = w || {};
    rec = rec || {};
    bt = bt || {};
    cr = cr || {};
    var ad = getStatAdapter();
    var wave = getWaveCfg(w, rec);
    var today = _day(ad.getDate(w));
    var anchorRaw = _unVal(rec.休整锚点 != null ? rec.休整锚点 : rec.restAnchor, null);
    var anchor = _day(anchorRaw);
    var risk = isInRiskState({ 世界: w, 战斗: bt, 回廊: cr });
    if (today === null || anchor === null || !wave.cfg.restDays || wave.cfg.restDays[1] <= 0) {
      return { inRest: false, leftDays: 0, totalDays: 0, risk: risk, mode: wave.mode };
    }
    var span = wave.cfg.restDays[0] + (_d100('休整|' + String(anchorRaw || '')) % (wave.cfg.restDays[1] - wave.cfg.restDays[0] + 1));
    var elapsed = today - anchor;
    var inRest = !risk && elapsed >= 0 && elapsed < span;
    return {
      inRest: inRest,
      leftDays: inRest ? (span - elapsed) : 0,
      totalDays: span,
      risk: risk,
      mode: wave.mode
    };
  }

  function calcWarnings(fx, ev, rec, optRegions) {
    fx = fx || {};
    ev = ev || {};
    rec = rec || {};
    var activeRegs = getActiveRegions(optRegions);
    var warns = [];
    Object.keys(fx).forEach(function (pair) {
      if (!isPairInActiveRegions(pair, activeRegs)) return;
      var f = fx[pair] || {};
      var att = Number(f.态度);
      if (!isFinite(att)) att = 0;
      if (att <= -50 && att > -70) {
        warns.push({
          kind: 'faction',
          target: pair,
          level: '黄灯',
          reason: pair + '态度已跌至 ' + att + '（' + String(f.状态 || '对峙') + '），临近交战临界'
        });
      }
    });
    var burstByDist = {};
    Object.keys(ev).forEach(function (name) {
      var v = ev[name] || {};
      var stg = String(v.阶段 || '');
      if (stg === '爆发' || stg === '逆流窗') {
        var d = String(v.大区 || '');
        if (d && activeRegs.indexOf(d) >= 0) burstByDist[d] = (burstByDist[d] || 0) + 1;
      }
    });
    var aftermath = Array.isArray(rec.余波) ? rec.余波 : [];
    aftermath.forEach(function (item) {
      var s = String(item || '');
      activeRegs.forEach(function (r) {
        if (s.indexOf(r) >= 0) burstByDist[r] = (burstByDist[r] || 0) + 1;
      });
    });
    Object.keys(burstByDist).forEach(function (d) {
      if (activeRegs.indexOf(d) < 0) return;
      if (burstByDist[d] === 1) {
        warns.push({
          kind: 'district',
          target: d,
          level: '黄灯',
          reason: d + '已积压 1 起爆发/恶化余波，再放任将升格为跨区大事件'
        });
      }
    });
    for (var wi = 0; wi < _warningRules.length; wi++) {
      try {
        var extra = _warningRules[wi].fn({ fx: fx, ev: ev, rec: rec, regions: activeRegs });
        if (Array.isArray(extra)) {
          for (var wj = 0; wj < extra.length; wj++) {
            if (extra[wj] && typeof extra[wj] === 'object') warns.push(extra[wj]);
          }
        }
      } catch (e) {}
    }
    return warns;
  }

  function detectEscalations(fx, ev, rec, optRegions) {
    fx = fx || {};
    ev = ev || {};
    rec = rec || {};
    var activeRegs = getActiveRegions(optRegions);
    var list = [];
    Object.keys(fx).forEach(function (pair) {
      if (!isPairInActiveRegions(pair, activeRegs)) return;
      var f = fx[pair] || {};
      var att = Number(f.态度);
      if (!isFinite(att)) att = 0;
      if (att <= -70 || /交战/.test(String(f.状态 || ''))) {
        list.push({
          id: '势力交战·' + pair,
          kind: 'faction_war',
          dist: pair.split('×')[0] || '',
          reason: pair + '态度 ' + att + '（' + String(f.状态 || '交战') + '）'
        });
      }
    });
    var burstByDist = {};
    Object.keys(ev).forEach(function (name) {
      var v = ev[name] || {};
      var stg = String(v.阶段 || '');
      if (stg === '爆发' || stg === '逆流窗') {
        var d = String(v.大区 || '');
        if (d && activeRegs.indexOf(d) >= 0) burstByDist[d] = (burstByDist[d] || 0) + 1;
      }
    });
    var aftermath = Array.isArray(rec.余波) ? rec.余波 : [];
    aftermath.forEach(function (item) {
      var s = String(item || '');
      activeRegs.forEach(function (r) {
        if (s.indexOf(r) >= 0) burstByDist[r] = (burstByDist[r] || 0) + 1;
      });
    });
    Object.keys(burstByDist).forEach(function (d) {
      if (activeRegs.indexOf(d) < 0) return;
      if (burstByDist[d] >= 2) {
        list.push({
          id: '局势失控·' + d,
          kind: 'district_crisis',
          dist: d,
          reason: d + '连续累积 ' + burstByDist[d] + ' 起爆发/恶化余波'
        });
      }
    });
    return list;
  }

  function pickCausalSource(w, rec, rum, fx, ev, oa, dateKey, optRegions, optCtx) {
    w = w || {};
    rec = rec || {};
    rum = Array.isArray(rum) ? rum : [];
    fx = fx || {};
    ev = ev || {};
    optCtx = (optCtx && typeof optCtx === 'object') ? optCtx : {};
    var isolated = optCtx.isolated != null ? Boolean(optCtx.isolated) : isWorldIsolated(w);
    var ad = getStatAdapter();
    var activeRegs = getActiveRegions(optRegions);
    var today = _day(ad.getDate(w));
    var bondedScores = (optCtx.bondedRegions && optCtx.bondedRegions.scores) ? optCtx.bondedRegions.scores : {};
    var prom = Array.isArray(rec.承诺账) ? rec.承诺账 : (Array.isArray(rec.promises) ? rec.promises : []);
    for (var i = 0; i < prom.length; i++) {
      var ps = String(prom[i] || '');
      if (/\[(已过期|已了结|已失效)\]/.test(ps)) continue;
      if (isolated && _containsBuiltinRegion(ps)) continue;
      var pd = _day(ps);
      if (today !== null && pd !== null && pd <= today && isTextInActiveRegions(ps, activeRegs)) {
        return { sourceTag: '承诺·' + ps.slice(0, 18), detail: '逾期未兑现承诺：' + ps, tier: 1 };
      }
    }
    var rawChains = rec.因果链;
    var chainList = Array.isArray(rawChains)
      ? rawChains
      : (rawChains && typeof rawChains === 'object' ? Object.keys(rawChains).map(function (ck) {
          var cv = rawChains[ck];
          return (cv && typeof cv === 'object' && !Array.isArray(cv)) ? Object.assign({ 键: ck }, cv) : null;
        }) : []);
    var actChains = chainList.filter(function (c) {
      if (!c || typeof c !== 'object') return false;
      var stg = String(c.阶 != null ? c.阶 : (c.阶段 != null ? c.阶段 : '')).trim();
      if (/^(结|已结|已闭环|完结|已完结)$/.test(stg) || String(c.状态 || '') === '已闭环') return false;
      var cd = String(c.大区 || '').trim();
      if (isolated && _containsBuiltinRegion(cd)) return false;
      if (cd && ALL_REGIONS.indexOf(cd) >= 0 && activeRegs.indexOf(cd) < 0) return false;
      return Boolean(String(c.键 || c.名 || c.标题 || c.伏笔 || '').trim());
    });
    if (actChains.length) {
      actChains.sort(function (a, b) {
        return (bondedScores[String(b.大区 || '')] || 0) - (bondedScores[String(a.大区 || '')] || 0);
      });
      var ch = (bondedScores[String(actChains[0].大区 || '')] || 0) > 0
        ? actChains[0]
        : actChains[_d100(dateKey + '|因果链') % actChains.length];
      var cKey = String(ch.键 || ch.名 || ch.标题 || '伏笔签').trim();
      var cHint = String(ch.伏笔 || ch.当前 || ch.描述 || cKey).trim();
      return { sourceTag: '因果链·' + cKey.slice(0, 16), detail: '未结伏笔签「' + cKey + '」：' + cHint, tier: 1 };
    }
    var hotRumors = [];
    for (var j = rum.length - 1; j >= 0; j--) {
      var r = rum[j] || {};
      var rDist = String(r.大区 || '').trim();
      var rBody = String(r.流传版 || r.原事 || '');
      if (isolated && (_containsBuiltinRegion(rDist) || _containsBuiltinRegion(rBody))) continue;
      if (rDist && ALL_REGIONS.indexOf(rDist) >= 0 && activeRegs.indexOf(rDist) < 0) continue;
      if (/满城皆知/.test(String(r.热度 || ''))) {
        hotRumors.push({ dist: rDist, body: rBody, score: bondedScores[rDist] || 0 });
      }
    }
    if (hotRumors.length) {
      hotRumors.sort(function (a, b) { return b.score - a.score; });
      return { sourceTag: '传闻·' + String(hotRumors[0].dist || '当前区域'), detail: '热传风声：' + hotRumors[0].body, tier: 1 };
    }
    var aftermath = (Array.isArray(rec.余波) ? rec.余波 : []).filter(function (x) {
      if (isolated && _containsBuiltinRegion(x)) return false;
      return isTextInActiveRegions(x, activeRegs);
    });
    if (aftermath.length) {
      var af = String(aftermath[_d100(dateKey + '|余波') % aftermath.length] || '');
      return { sourceTag: '余波·旧事回响', detail: '先前风波余波：' + af, tier: 2 };
    }
    if (!isolated) {
      var hotPairs = Object.keys(fx).filter(function (k) {
        if (!isPairInActiveRegions(k, activeRegs)) return false;
        var f = fx[k] || {};
        return (Number(f.态度) || 0) <= -30 || /对峙|交战/.test(String(f.状态 || ''));
      });
      if (hotPairs.length) {
        var pk = hotPairs[_d100(dateKey + '|势力') % hotPairs.length];
        return { sourceTag: '势力·' + pk, detail: pk + '摩擦升级（' + String((fx[pk] || {}).最近 || '') + '）', tier: 3 };
      }
    }
    return { sourceTag: isolated ? '自定义世界' : '词库', detail: isolated ? '当前独立世界剧情自然演化' : '大区日常风向自然演化', tier: 4 };
  }

  function calcRipples(curDistrict, w, fx, ev, rec) {
    w = w || {};
    fx = fx || {};
    ev = ev || {};
    rec = rec || {};
    var ad = getStatAdapter();
    var curRaw = curDistrict || ad.getCurrentRegion(w);
    var cur = detectRegion(curRaw) || String(curRaw || '');
    var alert = ad.getAlert(w);
    var priceMul = 1.0;
    var bountyMul = 1.0;
    var travelExtraSlots = 0;
    var basePressure = 0;
    var reasons = [];

    if (alert === '戒备') {
      priceMul += 0.05;
      bountyMul += 0.1;
      basePressure += 1;
      reasons.push('戒备(+5%物价/+10%赏金)');
    } else if (alert === '封锁') {
      priceMul += 0.15;
      bountyMul += 0.25;
      travelExtraSlots += 1;
      basePressure += 2;
      reasons.push('封锁(+15%物价/+1跨区时段)');
    } else if (alert === '裂隙警报') {
      priceMul += 0.25;
      bountyMul += 0.5;
      travelExtraSlots += 1;
      basePressure += 3;
      reasons.push('裂隙警报(+25%物价/+50%赏金)');
    }

    var localPairs = Object.keys(fx).filter(function (k) {
      return !cur || k.indexOf(cur) >= 0;
    });
    var hasWar = localPairs.some(function (k) {
      var f = fx[k] || {};
      return (Number(f.态度) || 0) <= -70 || /交战/.test(String(f.状态 || ''));
    });
    var hasTense = localPairs.some(function (k) {
      var f = fx[k] || {};
      return (Number(f.态度) || 0) <= -30 || /对峙/.test(String(f.状态 || ''));
    });
    if (hasWar) {
      priceMul += 0.2;
      bountyMul += 0.3;
      travelExtraSlots += 1;
      basePressure += 2;
      reasons.push('势力交战');
    } else if (hasTense) {
      priceMul += 0.1;
      bountyMul += 0.15;
      basePressure += 1;
      reasons.push('势力对峙');
    }

    var localBursts = Object.keys(ev).filter(function (name) {
      var v = ev[name] || {};
      var stg = String(v.阶段 || '');
      return (!cur || String(v.大区 || '') === cur) && (stg === '爆发' || stg === '逆流窗');
    }).length;
    if (localBursts > 0) {
      priceMul += Math.min(0.3, localBursts * 0.1);
      bountyMul += Math.min(0.4, localBursts * 0.15);
      basePressure += localBursts;
      reasons.push('本地爆发事件×' + localBursts);
    }

    var aftermath = Array.isArray(rec.余波) ? rec.余波 : [];
    var localAf = aftermath.filter(function (x) { return !cur || String(x || '').indexOf(cur) >= 0; }).length;
    if (localAf > 0) {
      priceMul += Math.min(0.2, localAf * 0.05);
      basePressure += 1;
      reasons.push('余波影响');
    }

    priceMul = Math.min(2.0, Math.max(0.8, Math.round(priceMul * 100) / 100));
    bountyMul = Math.min(2.5, Math.max(0.8, Math.round(bountyMul * 100) / 100));
    travelExtraSlots = Math.min(2, Math.max(0, travelExtraSlots));
    var pressureLabel = basePressure >= 4 ? '高压' : (basePressure >= 2 ? '吃紧' : '平稳');

    var rippleOut = {
      district: cur || '全域',
      priceMul: priceMul,
      bountyMul: bountyMul,
      travelExtraSlots: travelExtraSlots,
      basePressure: pressureLabel,
      pressureScore: basePressure,
      reasons: reasons
    };
    for (var ri = 0; ri < _rippleHooks.length; ri++) {
      try {
        var patch = _rippleHooks[ri].fn(rippleOut, { cur: cur, w: w, fx: fx, ev: ev, rec: rec });
        if (patch && typeof patch === 'object') {
          if (typeof patch.priceMul === 'number' && isFinite(patch.priceMul)) rippleOut.priceMul = Math.min(2.5, Math.max(0.5, Math.round(patch.priceMul * 100) / 100));
          if (typeof patch.bountyMul === 'number' && isFinite(patch.bountyMul)) rippleOut.bountyMul = Math.min(3.0, Math.max(0.5, Math.round(patch.bountyMul * 100) / 100));
          if (typeof patch.travelExtraSlots === 'number' && isFinite(patch.travelExtraSlots)) rippleOut.travelExtraSlots = Math.min(3, Math.max(0, Math.round(patch.travelExtraSlots)));
          if (typeof patch.pressureScore === 'number' && isFinite(patch.pressureScore)) {
            rippleOut.pressureScore = patch.pressureScore;
            rippleOut.basePressure = patch.pressureScore >= 4 ? '高压' : (patch.pressureScore >= 2 ? '吃紧' : '平稳');
          }
          if (Array.isArray(patch.reasons)) {
            patch.reasons.forEach(function (rs) { if (rs && rippleOut.reasons.indexOf(rs) < 0) rippleOut.reasons.push(String(rs)); });
          }
        }
      } catch (e) {}
    }
    return rippleOut;
  }

  function getStageFloors(name, obj, rec) {
    obj = (obj && typeof obj === 'object') ? obj : {};
    var stallMap = (rec && rec.阶段滞留 && typeof rec.阶段滞留 === 'object') ? rec.阶段滞留 : {};
    var explicitTurns = Number(_unVal(obj.停留回合 != null ? obj.停留回合 : (obj.滞留回合 != null ? obj.滞留回合 : obj.同阶回合), 0)) || 0;
    var mapTurns = Number(_unVal(stallMap[name], 0)) || 0;
    return Math.max(0, explicitTurns, mapTurns);
  }

  function calcDualThresholdOverdue(idleDays, dayLim, stallFloors, floorLim) {
    var dOver = (idleDays !== null && isFinite(idleDays) && dayLim > 0) ? (idleDays - dayLim) : -999;
    var fOver = (isFinite(stallFloors) && floorLim > 0) ? (stallFloors - floorLim) : -999;
    var due = (dOver >= 0) || (fOver >= 0);
    var byFloor = fOver >= 0;
    var byDay = dOver >= 0;
    var reason = (byFloor && fOver >= dOver) ? ('滞' + stallFloors + '楼') : ('滞' + Math.max(0, idleDays || 0) + '天');
    return { due: due, over: Math.max(0, dOver, fOver), byFloor: byFloor, byDay: byDay, reason: reason };
  }

  function computeGuardCounters(sd, qResult, extra) {
    extra = extra || {};
    var ex = extractStat(sd || {});
    var rec = ex.rec || {};
    var today = _day(ex.adapter.getDate(ex.w || {}));
    var inCombat = isInRiskState(sd || { 世界: ex.w, 战斗: ex.bt, 回廊: ex.cr });
    var curCalm = Math.max(0, parseInt(_unVal(rec.平淡计数, 0), 10) || 0, parseInt(_unVal(rec.平淡楼层计数, 0), 10) || 0);
    var encObjKind = (extra.enc && typeof extra.enc === 'object') ? String(extra.enc.kind || extra.enc.类型 || '').trim().toLowerCase() : '';
    var encKindStr = String(extra.encKind || encObjKind || '').trim().toLowerCase();
    var isPeaceEnc = Boolean(extra.encIsPeace || extra.encConflict === false || /^(peace|daily|日常|烟火|闲聊|生活)/.test(encKindStr));
    var hasConflictEnc = Boolean(extra.enc && !isPeaceEnc);
    var hasPushKnock = Boolean(extra.pushVisitTriggered);
    var hasMajor = Boolean((qResult && qResult.primary) || extra.spawnInfo || extra.evOpenInfo || extra.calmShock || hasConflictEnc || extra.chainAdv || hasPushKnock);
    var nextCalmCount = (inCombat || hasMajor) ? 0 : (curCalm + 1);
    var nextStageStall = {};
    var stalledEvents = [];
    var hasMilestoneTarget = false;
    var checkItem = function (name, stageStr, obj, kind, isEnd) {
      hasMilestoneTarget = true;
      var fl = getStageFloors(name, obj, rec);
      var lastD = _day(obj.上次推进 || obj.上次 || obj.起日 || obj.点亮日);
      var dayDelta = (today !== null && lastD !== null) ? Math.max(0, today - lastD) : 0;
      var stall = Math.max(fl, dayDelta);
      var advKey = kind === '事件' ? ('ev:' + name) : (kind === '原创剧情' ? ('orig:' + name) : ('arc:' + name));
      var advancedNow = Boolean(qResult && qResult.primary && qResult.primary.key === advKey);
      nextStageStall[name] = (inCombat || advancedNow) ? 0 : (fl + 1);
      if (stall >= 3) stalledEvents.push({ name: name, stage: stageStr, stall: stall, kind: kind, isEndStage: Boolean(isEnd) });
    };
    Object.keys(ex.ev || {}).forEach(function (k) {
      var e = ex.ev[k];
      if (!e || typeof e !== 'object') return;
      var stg = String(e.阶段 || '酝酿');
      if (stg === '已结案' || stg === '逆流窗') return;
      checkItem(k, stg, e, '事件', stg === '爆发');
    });
    Object.keys(ex.oa || {}).forEach(function (k) {
      var a = ex.oa[k];
      if (!a || typeof a !== 'object') return;
      var s = parseInt(a.阶段 != null ? a.阶段 : a.stage, 10) || 0;
      if (s >= 1 && s <= 4) checkItem(k, '第' + s + '段', a, '原创剧情', s >= 4);
    });
    Object.keys(ex.arcs || {}).forEach(function (k) {
      var ar = ex.arcs[k];
      if (!ar || typeof ar !== 'object') return;
      var s = parseInt(ar.阶段 != null ? ar.阶段 : ar.stage, 10) || 0;
      if (s >= 1 && s <= 4) checkItem(k, '第' + s + '阶', ar, '暗线', s >= 4);
    });
    return { inCombat: inCombat, curCalm: curCalm, nextCalmCount: nextCalmCount, nextCalmFloorCount: nextCalmCount, nextStageStall: nextStageStall, stalledEvents: stalledEvents, hasMilestoneTarget: hasMilestoneTarget };
  }

  function resolveRelBridge(hostA, candidates, relMap, keySeed) {
    if (!hostA) return null;
    var map = (relMap && typeof relMap === 'object') ? relMap : null;
    if (!map) {
      try {
        var g = typeof globalThis !== 'undefined' ? globalThis : null;
        map = (g && g.parent && g.parent.ChordRel) ? g.parent.ChordRel : (g && g.ChordRel ? g.ChordRel : null);
      } catch (e) {}
    }
    var relHits = [];
    if (map && typeof map === 'object') {
      (candidates || []).forEach(function (cand) {
        if (!cand || cand === hostA) return;
        var pairKey = [hostA, cand].sort().join('|');
        if (map[pairKey]) relHits.push({ guest: cand, pair: pairKey, rel: String(map[pairKey]).slice(0, 36) });
      });
    }
    if (relHits.length) {
      var picked = relHits[_d100((keySeed || '') + '|REL牵线') % relHits.length];
      return { guest: picked.guest, fromRel: true, relHint: picked.rel };
    }
    if (candidates && candidates.length) {
      return { guest: candidates[_d100((keySeed || '') + '|牵线B') % candidates.length], fromRel: false, relHint: '' };
    }
    return { guest: '与' + hostA + '相熟的本地旧识', fromRel: false, relHint: '' };
  }

  function buildVisitIntentAnchor(fav, slot, tone, sit) {
    var fNum = Number(fav);
    var fTag = !isFinite(fNum) ? '陌生试探' : (fNum >= 60 ? '亲近私访' : (fNum >= 20 ? '熟络顺路' : '公事/借口搭话'));
    var sStr = String(slot || '');
    var sTag = /清晨|上午/.test(sStr) ? '晨间急事/赶早' : (/傍晚|黄昏/.test(sStr) ? '收工约饭/天黑前递话' : (/夜|深/.test(sStr) ? '夜访秘讯/避风' : '午后串门/顺道跑腿'));
    var tStr = String(tone || '');
    var tTag = /山雨欲来|大乱/.test(tStr) || sit === '潜行' ? '透风声/求援结盟' : (/暗流/.test(tStr) ? '捎口信/托小事' : '闲聊分物/拉凑热闹');
    return fTag + '×' + sTag + '×' + tTag;
  }

  function _waQueue(w, arcs, ev, oa, opt) {
    w = w || {};
    arcs = arcs || {};
    ev = ev || {};
    oa = oa || {};
    opt = opt || {};
    var rec = opt.rec || {};
    var bt = opt.bt || {};
    var cr = opt.cr || {};
    var fx = opt.fx || {};
    var isolated = opt.isolated != null ? Boolean(opt.isolated) : isWorldIsolated(w);
    var bondedScores = (opt.bondedRegions && opt.bondedRegions.scores) ? opt.bondedRegions.scores : {};
    var focusPeers = (opt.bondedRegions && Array.isArray(opt.bondedRegions.focusPeers)) ? opt.bondedRegions.focusPeers : [];
    var ad = getStatAdapter();
    var wave = getWaveCfg(w, typeof rec !== 'undefined' ? rec : (typeof opt !== 'undefined' && opt ? opt.rec : null));
    var cfg = wave.cfg;
    var allowAutoSpawn = cfg.autoSpawn !== false;
    var allowAutoOrig = cfg.autoOrig !== false;
    var rest = getRestState(w, rec, bt, cr);
    var date = ad.getDate(w);
    var today = _day(date);
    var curRaw = ad.getCurrentRegion(w);
    var cur = isolated ? String(curRaw || '自定义大区') : (detectRegion(curRaw) || curRaw);
    var items = [];
    var deferredCalNodes = [];
    var activeRegsForCal = getActiveRegions(opt.activeRegions || ad.getActiveZones(w));
    // 0. 必发日历大事（C2 当日触发 / 临险顺延补发 / 宽限窗内）穿透休整锚点；临险态挂入 deferredCalNodes
    if (allowAutoSpawn && today !== null && ChordCalendarCore && typeof ChordCalendarCore.classifyCalStage === 'function') {
      var calCandidates = [];
      var calSeen = {};
      var wNodes = Array.isArray(w.日历节点) ? w.日历节点 : [];
      for (var ni = 0; ni < wNodes.length; ni++) {
        var wn = wNodes[ni];
        if (!wn || typeof wn !== 'object') continue;
        var nid = String(_unVal(wn.id || wn.公开名目 || wn.title, '') || '').trim();
        var nTitle = String(_unVal(wn.公开名目 || wn.title || '', '') || '').trim();
        if (!nid || calSeen[nid] || (nTitle && calSeen['t:' + nTitle])) continue;
        calSeen[nid] = true;
        if (nTitle) calSeen['t:' + nTitle] = true;
        calCandidates.push(wn);
      }
      if (!isolated) {
        var pubList = ChordCalendarCore.listPublicCalEvents({ isolated: false, currentRegion: cur, worldObj: w });
        for (var pi2 = 0; pi2 < pubList.length; pi2++) {
          var pe = pubList[pi2];
          var pid2 = String((pe && (pe.id || pe.公开名目 || pe.title)) || '').trim();
          var pTitle2 = String((pe && (pe.公开名目 || pe.title)) || '').trim();
          if (!pid2 || calSeen[pid2] || (pTitle2 && calSeen['t:' + pTitle2])) continue;
          calSeen[pid2] = true;
          if (pTitle2) calSeen['t:' + pTitle2] = true;
          calCandidates.push(pe);
        }
      }
      var calCfg = (w && typeof w === 'object' && (w.历法配置 || w.calendarConfig)) || null;
      var statSnap = { 世界: w, 事件: ev, 原创剧情: oa, 暗线: arcs, 记录: rec };
      var handledRaw = (rec && typeof rec === 'object') ? _unVal(rec.日历已处理, null) : null;
      var handledDates = (rec && typeof rec === 'object') ? _unVal(rec.日历已处理日期 != null ? rec.日历已处理日期 : rec.日历处理日, null) : null;
      var handledMap = {};
      if (Array.isArray(handledRaw)) {
        for (var hi = 0; hi < handledRaw.length; hi++) {
          var hItem = _unVal(handledRaw[hi], null);
          if (hItem && typeof hItem === 'object' && !Array.isArray(hItem)) {
            var hObjKey = String(_unVal(hItem.id || hItem.memId || hItem.title || hItem.标题 || hItem.键, '') || '').trim();
            var hObjDate = String(_unVal(hItem.date || hItem.日期 || hItem.处理日, '') || '').trim();
            if (hObjKey) handledMap[hObjKey] = hObjDate || true;
          } else {
            var hkRaw = String(hItem || '').trim();
            if (!hkRaw) continue;
            var sepIdx = hkRaw.indexOf('@') >= 0 ? hkRaw.indexOf('@') : hkRaw.indexOf('|');
            if (sepIdx > 0) {
              var hkName = hkRaw.slice(0, sepIdx).trim();
              var hkDate = hkRaw.slice(sepIdx + 1).trim();
              if (hkName) handledMap[hkName] = hkDate || true;
            } else {
              handledMap[hkRaw] = true;
            }
          }
        }
      } else if (handledRaw && typeof handledRaw === 'object') {
        Object.keys(handledRaw).forEach(function (k) {
          if (k && k !== '$meta' && k !== '__meta' && handledRaw[k]) handledMap[String(k).trim()] = _unVal(handledRaw[k], handledRaw[k]);
        });
      }
      if (handledDates && typeof handledDates === 'object' && !Array.isArray(handledDates)) {
        Object.keys(handledDates).forEach(function (k) {
          var dk = String(k || '').trim();
          var dv = String(_unVal(handledDates[k], '') || '').trim();
          if (dk && dv && handledMap[dk] === true) handledMap[dk] = dv;
        });
      }
      var _isCalHandled = function (idKey, titleKey, memKey, repSpec, graceVal, targetDateStr) {
        var keys = [idKey, titleKey, memKey, idKey ? ('calnode_' + idKey) : ''];
        for (var ki = 0; ki < keys.length; ki++) {
          var kk = keys[ki];
          if (!kk || !handledMap[kk]) continue;
          var hv = handledMap[kk];
          if (repSpec && ChordCalendarCore && typeof ChordCalendarCore.diffCalDays === 'function') {
            var resetWin = (Number(graceVal) || 2) + 2;
            if (typeof hv === 'string' && hv.trim()) {
              var hd = ChordCalendarCore.diffCalDays(hv.trim(), date, calCfg, null);
              if (hd !== null && Math.abs(hd) > resetWin) continue;
            } else if (hv === true && targetDateStr) {
              var rawHd = ChordCalendarCore.diffCalDays(targetDateStr, date, calCfg, null);
              if (rawHd !== null && Math.abs(rawHd) > resetWin) continue;
            }
          }
          return true;
        }
        return false;
      };
      for (var ci = 0; ci < calCandidates.length; ci++) {
        var cn = calCandidates[ci];
        var cDist = ChordCalendarCore.normalizeRegionName(_unVal(cn.大区 || cn.district, '') || '');
        if (isolated && cDist && _containsBuiltinRegion(cDist) && cDist !== cur) continue;
        if (!isolated && cDist && activeRegsForCal.indexOf(cDist) < 0) continue;
        var cId = String(_unVal(cn.id || cn.公开名目 || cn.title, '') || '').trim();
        var cTitle = String(_unVal(cn.公开名目 || cn.title || cId, '') || '').trim();
        var cMemId = String(_unVal(cn.memId, '') || ChordCalendarCore.makeMemId('node', cId));
        var cRep = String(_unVal(cn.周期 || cn.repeat, '') || '').trim();
        var cGrace = cn.宽限天数 != null ? cn.宽限天数 : (cn.graceDays != null ? cn.graceDays : 2);
        var cTargetDate = String(_unVal(cn.目标日 || cn.date || cn.日期, '') || '').trim();
        if (_isCalHandled(cId, cTitle, cMemId, cRep, cGrace, cTargetDate)) continue;
        // 合并 stat_data.事件[cId/cTitle] 的玩家态度/延期至/状态/阶段，避免静态公开日历忽略已拒/已办状态反复强推 C2
        var evState = (ev && typeof ev === 'object') ? (ev[cId] || (cTitle ? ev[cTitle] : null) || null) : null;
        var cnMerged = cn;
        if (evState && typeof evState === 'object') {
          var evStageStr = String(_unVal(evState.阶段, _unVal(evState.stage, '')) || '').trim();
          var evInterv = String(_unVal(evState.介入, '') || '').trim();
          if (/^(已落幕|已结案|已结束|已完成|已取消|已过期|已了结|已失效|收束|完结)$/.test(evStageStr)) continue;
          if (/^(婉拒|旁观|已委托|已处理|已忽略|已跳过|不参与)$/.test(evInterv)) continue;
          cnMerged = Object.assign({}, cn);
          ['状态', 'status', '玩家态度', 'playerChoice', '玩家响应', '玩家处理', '延期至', 'postponeUntil', '延后至日', '已揭示', 'revealed'].forEach(function (fk) {
            var fv = _unVal(evState[fk], null);
            if (fv != null && fv !== '') cnMerged[fk] = fv;
          });
        }
        var cls = ChordCalendarCore.classifyCalStage(cnMerged, date, calCfg, w, statSnap);
        if (cls.skipped || cls.postponed || cls.stage !== 'C2') continue;
        var cMandatory = Boolean(_unVal(cn.必发, _unVal(cn.mandatory, false)));
        var cEntry = String(_unVal(cn.入口方式 || cn.entryMode, '终端急讯') || '终端急讯').trim();
        var cActor = String(_unVal(cn.发起方角色 || cn.actorRole, '') || '').trim();
        if (rest.risk) {
          deferredCalNodes.push({
            id: cId,
            memId: cMemId,
            title: cTitle,
            dist: cDist,
            mandatory: cMandatory,
            suggestedStatus: '临险顺延',
            entryMode: cEntry,
            actorRole: cActor
          });
          continue;
        }
        if (rest.inRest && !cMandatory) continue;
        items.push({
          key: 'cal:' + cId,
          kind: 'calendar_c2',
          id: cId,
          memId: cMemId,
          title: cTitle,
          dist: cDist,
          mandatory: cMandatory,
          penetrateRest: cMandatory,
          entryMode: cEntry,
          actorRole: cActor,
          label: '[日历大事·C2] ' + cTitle + (cDist ? '(' + cDist + ')' : '') + ((cls.deferred || cls.reason === 'deferred' || cls.reason === 'postponed_risk') ? '·临险顺延补发' : ''),
          prio: 1,
          sub: 0,
          inDist: (!cDist || cur.indexOf(cDist) >= 0) ? 1 : 0,
          stage: 99,
          over: Math.max(0, -(cls.delta || 0)),
          order: ci
        });
      }
    }
    function calcBondBoost(distName, obj) {
      var sc = bondedScores[String(distName || '')] || 0;
      if (obj && typeof obj === 'object' && focusPeers.length) {
        var relStr = String(obj.关联人物 || obj.人物 || obj.相关角色 || obj.公开名目 || obj.风声线索 || '');
        for (var pi = 0; pi < focusPeers.length; pi++) {
          if (focusPeers[pi] && relStr.indexOf(focusPeers[pi]) >= 0) { sc += 45; break; }
        }
      }
      return sc;
    }

    // 1. 限时危机承诺（跳过已过期/已了结标记，防止死锁；静默档不自动打扰）
    var prom = Array.isArray(rec.承诺账) ? rec.承诺账 : (Array.isArray(rec.promises) ? rec.promises : []);
    if (allowAutoSpawn) {
      prom.forEach(function (p, idx) {
        var ps = String(p || '');
        if (/\[(已过期|已了结|已失效)\]/.test(ps)) return;
        var pd = _day(ps);
        if (today !== null && pd !== null && pd <= today && /(危机|急迫|限时|紧急|倒计时|灾|死|灭|毁|崩|爆|失控|处决|袭|救|决战|防壁|走调|封锁|crisis|urgent)/i.test(ps)) {
          items.push({
            key: 'prom:' + idx,
            kind: 'promise',
            id: ps,
            label: '[限时危机] ' + ps.slice(0, 28),
            prio: 1,
            sub: 1,
            inDist: 1,
            stage: 99,
            over: today - pd,
            order: idx
          });
        }
      });
    }

    // 2. 动态大事件升格（prio = 1；静默档/隔离态关闭内置十区升格）
    var activeRegs = getActiveRegions(opt.activeRegions || ad.getActiveZones(w));
    if (allowAutoSpawn && !isolated) {
      var escList = detectEscalations(fx, ev, rec, activeRegs);
      escList.forEach(function (es, idx) {
        if (!ev[es.id]) {
          items.push({
            key: 'esc:' + es.id,
            kind: 'escalation',
            id: es.id,
            dist: es.dist,
            label: '[动态大事件升格] ' + es.id + '（' + es.reason + '）',
            prio: 1,
            sub: 2,
            inDist: (es.dist && cur.indexOf(es.dist) >= 0) ? 1 : 0,
            stage: 3,
            over: 1,
            order: idx
          });
        }
      });
    }

    // 3. 固定主线空槽（仅当 arcs 里有未来接入的活跃线时运行）
    Object.keys(arcs).forEach(function (id) {
      var a = arcs[id];
      if (!a || typeof a !== 'object') return;
      var n = Math.max(0, Math.min(5, parseInt(a.阶段, 10) || 0));
      if (n < 1 || n > 4) return;
      var last = _day(a.上次推进);
      if (last === null) last = _day(a.点亮日);
      var idle = (today !== null && last !== null) ? (today - last) : null;
      var lim = 10;
      var arcFloors = getStageFloors(id, a, rec);
      var arcOv = calcDualThresholdOverdue(idle, lim, arcFloors, n >= 4 ? (cfg.closeFloors || 3) : (cfg.arcFloors || 6));
      if (!arcOv.due) return;
      items.push({
        key: 'arc:' + id,
        kind: 'arc',
        id: id,
        label: '[固定主线] ' + id + '(阶段' + n + '/5,' + arcOv.reason + ')',
        prio: 2,
        sub: 1,
        inDist: 1,
        stage: n,
        over: arcOv.over,
        order: 1
      });
    });

    // 4. 地方事件推进（受休整期非紧急降速保护）
    var EV_STG = ['酝酿', '剑拔弩张', '爆发'];
    Object.keys(ev).forEach(function (name) {
      var v = ev[name];
      if (!v || typeof v !== 'object') return;
      var stgStr = String(v.阶段 || '酝酿');
      if (stgStr === '已结案') return;
      var dist = String(v.大区 || v.所属大区 || '');
      if (isolated && _containsBuiltinRegion(dist) && dist !== cur) return;
      var pubSurface = syncPublicEventFields(name, v, { date: date, region: dist || cur });
      if (stgStr === '逆流窗') {
        if (dist && activeRegs.indexOf(dist) < 0 && String(v.介入 || '未涉及') === '未涉及') return;
        items.push({
          key: 'ev:' + name,
          kind: 'event',
          id: name,
          dist: dist,
          label: '[逆流窗归档] ' + name + '(' + dist + '·逆流窗)',
          publicSurface: pubSurface,
          prio: 1,
          sub: 0,
          inDist: (dist && cur.indexOf(dist) >= 0) ? 1 : 0,
          bondBoost: calcBondBoost(dist, v),
          stage: 3,
          over: 99,
          order: 0
        });
        return;
      }
      var localOwner = isolated ? null : Object.keys(LOCAL_ONLY_EVENTS).find(function (rk) { return LOCAL_ONLY_EVENTS[rk].indexOf(name) >= 0; });
      if (localOwner && String(v.介入 || '未涉及') === '未涉及' && cur.indexOf(localOwner) < 0) return;
      if (dist && activeRegs.indexOf(dist) < 0 && String(v.介入 || '未涉及') === '未涉及') return;
      if (!allowAutoSpawn) return;
      var stg = Math.max(0, EV_STG.indexOf(stgStr));
      var last = _day(v.上次 != null ? v.上次 : v.lastDate);
      if (last === null) last = _day(v.起日 != null ? v.起日 : v.startDate);
      var idle = (today !== null && last !== null) ? (today - last) : null;
      var lim = (v.介入 === '介入中' || v.intervene === 'active') ? cfg.evActiveDays : cfg.evIdleDays;
      var evFloors = getStageFloors(name, v, rec);
      var evFloorLim = stg >= 2 ? (cfg.closeFloors || 3) : ((v.介入 === '介入中' || v.intervene === 'active') ? (cfg.evActiveFloors || 5) : (cfg.evIdleFloors || 4));
      var evOv = calcDualThresholdOverdue(idle, lim, evFloors, evFloorLim);
      var isMajor = (v.类型 === '主线' || v.主线 === true || v.限时 === true || /^势力交战·|^局势失控·/.test(name));
      if (rest.inRest && !isMajor && !evOv.byFloor) return;
      if (!evOv.due) return;
      items.push({
        key: 'ev:' + name,
        kind: 'event',
        id: name,
        dist: dist,
        label: (isMajor ? '[动态大事件] ' : '[区域事件] ') + name + '(' + dist + '·' + EV_STG[stg] + ',' + evOv.reason + ')',
        publicSurface: pubSurface,
        prio: isMajor ? 1 : 3,
        sub: 1,
        inDist: (dist && cur.indexOf(dist) >= 0) ? 1 : 0,
        bondBoost: calcBondBoost(dist, v),
        stage: stg,
        over: evOv.over,
        order: 0
      });
    });

    // 5. 原创剧情推进与发牌（支持 控制: 自动/聚焦/暂缓/收束）
    var oaKeys = Object.keys(oa);
    var oaAct = oaKeys.filter(function (n) {
      var o = oa[n] || {};
      var s = parseInt(o.阶段 != null ? o.阶段 : o.stage, 10) || 0;
      return s >= 1 && s <= 4;
    });
    oaAct.forEach(function (n) {
      var a = oa[n] || {};
      var ctrl = String(a.控制 || a.状态控制 || a.control || '自动').trim();
      if (ctrl === '暂缓' || ctrl === 'pause') return;
      var stg = Math.max(1, Math.min(4, parseInt(a.阶段 != null ? a.阶段 : a.stage, 10) || 1));
      var last = _day(a.上次推进 != null ? a.上次推进 : a.lastDate);
      if (last === null) last = _day(a.点亮日 != null ? a.点亮日 : a.startDate);
      var idle = (today !== null && last !== null) ? Math.max(0, today - last) : null;
      var dist = String(a.大区 != null ? a.大区 : (a.region || ''));
      if (ctrl === '收束' || ctrl === 'close') {
        items.push({
          key: 'orig:' + n,
          kind: 'orig_adv',
          id: n,
          forceClose: true,
          label: '[原创收束·手动] ' + n + '(第' + stg + '/4段)',
          prio: 1,
          sub: 0,
          inDist: (dist && cur.indexOf(dist) >= 0) ? 1 : 0,
          stage: 4,
          over: 99,
          order: 0
        });
        return;
      }
      if (ctrl === '聚焦' || ctrl === 'focus') {
        items.push({
          key: 'orig:' + n,
          kind: 'orig_adv',
          id: n,
          focused: true,
          label: '[原创聚焦] ' + n + '(第' + stg + '/4段)',
          prio: 1,
          sub: 1,
          inDist: (dist && cur.indexOf(dist) >= 0) ? 1 : 0,
          stage: stg,
          over: 50 + (idle || 0),
          order: 0
        });
        return;
      }
      if (!allowAutoOrig) return;
      var lim = (String(a.介入 || a.intervene || '未涉及') === '介入中' || a.intervene === 'active') ? cfg.origActiveDays : cfg.origIdleDays;
      var oaFloors = getStageFloors(n, a, rec);
      var oaFloorLim = stg >= 4 ? (cfg.closeFloors || 3) : ((String(a.介入 || a.intervene || '未涉及') === '介入中' || a.intervene === 'active') ? (cfg.origActiveFloors || 5) : (cfg.origIdleFloors || 4));
      var oaOv = calcDualThresholdOverdue(idle, lim, oaFloors, oaFloorLim);
      if (rest.inRest && !oaOv.byFloor) return;
      if (!oaOv.due) return;
      items.push({
        key: 'orig:' + n,
        kind: 'orig_adv',
        id: n,
        label: '[原创剧情] ' + n + '(第' + stg + '/4段,' + oaOv.reason + ')',
        prio: 4,
        sub: 1,
        inDist: (dist && cur.indexOf(dist) >= 0) ? 1 : 0,
        stage: stg,
        over: oaOv.over,
        order: 0
      });
    });

    var anchorKey = String(rec.上次原创 != null ? rec.上次原创 : (rec.lastOrig || ''));
    var start = _day(anchorKey);
    var todayLit = false;
    oaKeys.forEach(function (n) {
      var litRaw = (oa[n] || {}).点亮日 != null ? (oa[n] || {}).点亮日 : (oa[n] || {}).startDate;
      var d = _day(litRaw);
      if (d !== null) {
        if (start === null || d > start) {
          start = d;
          anchorKey = String(litRaw);
        }
        if (today !== null && d === today) todayLit = true;
      }
    });
    if (start === null) {
      start = _day(ANCHOR_DATE);
      anchorKey = ANCHOR_DATE;
    }
    var gap = cfg.origGap[0] + (_d100('原创间隔|' + anchorKey) % (Math.max(1, cfg.origGap[1] - cfg.origGap[0] + 1)));
    var left = (today !== null && start !== null) ? (start + gap - today) : null;
    var daysSinceOrig = (today !== null && start !== null) ? (today - start) : 0;
    if (allowAutoSpawn && allowAutoOrig && cfg.origCap > 0 && !rest.risk && !rest.inRest && !todayLit && oaAct.length < cfg.origCap && left !== null && left <= 0) {
      items.push({
        key: 'orig:__spawn__',
        kind: 'orig_spawn',
        id: '新剧情开篇',
        label: daysSinceOrig >= 15 ? '[原创开篇·保底] 后台新剧情素材已备' : '[原创开篇] 后台新剧情素材已备',
        prio: daysSinceOrig >= 15 ? 2.5 : 4,
        sub: 2,
        inDist: 0,
        stage: 0,
        over: Math.max(0, -left),
        order: 999
      });
    }

    items.sort(function (a, b) {
      if (a.prio !== b.prio) return a.prio - b.prio;
      if (a.sub !== b.sub) return a.sub - b.sub;
      if (a.over !== b.over) return b.over - a.over;
      if (a.stage !== b.stage) return b.stage - a.stage;
      if (a.inDist !== b.inDist) return b.inDist - a.inDist;
      if ((a.bondBoost || 0) !== (b.bondBoost || 0)) return (b.bondBoost || 0) - (a.bondBoost || 0);
      if (a.order !== b.order) return a.order - b.order;
      return a.id < b.id ? -1 : (a.id > b.id ? 1 : 0);
    });

    var byKey = {};
    items.forEach(function (it, idx) {
      it.rank = idx;
      it.slot = idx === 0 ? 'primary' : (idx === 1 ? 'secondary' : 'queued');
      byKey[it.key] = it;
    });

    var tracking = [];
    Object.keys(ev).forEach(function (name) {
      var v = ev[name];
      if (!v || typeof v !== 'object') return;
      var stgStr = String(v.阶段 || '酝酿');
      if (stgStr === '已结案') return;
      var tDist = String(v.大区 || v.所属大区 || '');
      if (isolated && _containsBuiltinRegion(tDist) && tDist !== cur) return;
      if (tDist && activeRegs.indexOf(tDist) < 0 && String(v.介入 || '未涉及') === '未涉及') return;
      var last = _day(v.上次);
      if (last === null) last = _day(v.起日);
      var idle = (today !== null && last !== null) ? Math.max(0, today - last) : 0;
      var lim = (v.介入 === '介入中') ? cfg.evActiveDays : cfg.evIdleDays;
      var pubT = syncPublicEventFields(name, v, { date: date, region: tDist || cur });
      tracking.push({
        kind: 'event',
        id: name,
        dist: pubT.所属大区 || tDist,
        stageLabel: stgStr,
        intervene: String(v.介入 || '未涉及'),
        idle: idle,
        lim: lim,
        daysLeft: Math.max(0, lim - idle),
        publicSurface: pubT
      });
    });
    oaAct.forEach(function (n) {
      var a = oa[n] || {};
      var stg = Math.max(1, Math.min(4, parseInt(a.阶段, 10) || 1));
      var last = _day(a.上次推进);
      if (last === null) last = _day(a.点亮日);
      var idle = (today !== null && last !== null) ? Math.max(0, today - last) : 0;
      var lim = (String(a.介入 || '未涉及') === '介入中') ? cfg.origActiveDays : cfg.origIdleDays;
      tracking.push({
        kind: 'orig',
        id: n,
        dist: String(a.大区 || ''),
        stageLabel: '第' + stg + '/4段',
        intervene: String(a.介入 || '未涉及'),
        idle: idle,
        lim: lim,
        daysLeft: Math.max(0, lim - idle)
      });
    });

    return {
      mode: wave.mode,
      rest: rest,
      gapLeft: left,
      items: items,
      deferredCalNodes: deferredCalNodes,
      tracking: tracking,
      primary: items[0] || null,
      secondary: items[1] || null,
      queued: items.slice(2),
      byKey: byKey
    };
  }

  function buildPublicCalendarFeed(sd, opt) {
    opt = opt || {};
    var ex = extractStat(sd, opt.adapterId);
    var isolated = opt.isolated != null ? Boolean(opt.isolated) : isWorldIsolated(sd);
    var curReg = ex.adapter.getCurrentRegion(ex.w) || (isolated ? '自定义大区' : ex.defaultZone);
    var date = ex.adapter.getDate(ex.w);
    var activeRegs = isolated ? [curReg] : getActiveRegions(opt.activeRegions || ex.adapter.getActiveZones(ex.w));
    var out = [];
    Object.keys(ex.ev).forEach(function (name) {
      var v = ex.ev[name];
      if (!v || typeof v !== 'object') return;
      var stg = String(v.阶段 || '酝酿');
      if (stg === '已结案') return;
      var dist = String(v.所属大区 || v.大区 || '');
      if (isolated && _containsBuiltinRegion(dist) && dist !== curReg) return;
      if (!isolated && dist && activeRegs.indexOf(dist) < 0 && String(v.介入 || '未涉及') === '未涉及') return;
      var pub = syncPublicEventFields(name, v, { date: date, region: dist || curReg });
      out.push({
        id: name,
        日期: pub.日期,
        公开名目: pub.公开名目,
        风声线索: pub.风声线索,
        所属大区: pub.所属大区,
        阶段: stg
      });
    });
    return out;
  }

  function pickCompanionLinkedEvent(sd, opt) {
    opt = opt || {};
    var ex = extractStat(sd, opt.adapterId);
    var isolated = opt.isolated != null ? Boolean(opt.isolated) : isWorldIsolated(sd);
    if (isolated) return null; // 隔离态 100% 短路内置十区事件池，绝不注入内置传闻
    var wave = getWaveCfg(ex.w, ex.rec);
    if (wave.cfg.autoSpawn === false) return null;
    var rest = getRestState(ex.w, ex.rec, ex.bt, ex.cr);
    if (rest.inRest || rest.risk) return null;
    var curReg = detectRegion(ex.adapter.getCurrentRegion(ex.w)) || ex.defaultZone;
    var activeRegs = getActiveRegions(opt.activeRegions || ex.adapter.getActiveZones(ex.w));
    var bonded = resolveBondedRegionPriority(sd, activeRegs, curReg);
    var date = ex.adapter.getDate(ex.w);
    var candidates = [];
    bonded.rankedRegions.forEach(function (reg) {
      if (!isRegionAllowRegen(reg)) return;
      var seeds = getEventSeeds(reg, { isolated: false });
      seeds.forEach(function (s) {
        if (s && s.allowRegen === false) return;
        var nm = String((s && (s.名 || s.name || s.id)) || '').trim();
        if (!nm || ex.ev[nm]) return;
        candidates.push({ region: reg, seed: s, name: nm, score: bonded.scores[reg] || 0 });
      });
    });
    if (!candidates.length) return null;
    candidates.sort(function (a, b) { return b.score - a.score; });
    var topScore = candidates[0].score;
    var topPool = candidates.filter(function (c) { return c.score >= topScore - 15; });
    var pick = topPool[_d100(String(date || '') + '|' + curReg + '|companion_ev') % topPool.length];
    var pub = buildPublicSurface(pick.name, pick.seed, { date: date, region: pick.region });
    return {
      name: pick.name,
      region: pick.region,
      linkedPeers: bonded.focusPeers.slice(0, 3),
      publicSurface: pub,
      eventRecord: Object.assign({
        大区: pick.region,
        所属大区: pub.所属大区,
        阶段: '酝酿',
        介入: '未涉及',
        起日: pub.日期,
        上次: pub.日期,
        日期: pub.日期,
        公开名目: pub.公开名目,
        风声线索: pub.风声线索
      })
    };
  }

  function _collectNameSet(val) {
    var set = {};
    if (!val) return set;
    if (Array.isArray(val)) {
      for (var i = 0; i < val.length; i++) {
        var it = val[i];
        var nm = (typeof it === 'string') ? it.trim() : String((it && (it.名 || it.姓名 || it.name || it.id)) || '').trim();
        if (nm) set[nm] = true;
      }
    } else if (typeof val === 'object') {
      Object.keys(val).forEach(function (k) {
        if (k && k !== '$meta' && k !== '__meta') set[String(k).trim()] = true;
      });
    }
    return set;
  }

  function scheduleProactiveVisit(sd, opt) {
    opt = opt || {};
    sd = (sd && typeof sd === 'object') ? sd : {};
    var ex = extractStat(sd, opt.adapterId);
    var w = ex.w || {};
    var rec = ex.rec || {};
    var isolated = opt.isolated != null ? Boolean(opt.isolated) : isWorldIsolated(sd);
    var wave = getWaveCfg(w, rec);
    var rest = getRestState(w, rec, ex.bt, ex.cr);
    if (wave.mode === '静默' || wave.cfg.autoSpawn === false) {
      return { shouldTrigger: false, reason: 'silent_mode' };
    }
    if (rest.risk) {
      return { shouldTrigger: false, reason: 'in_risk' };
    }
    var date = ex.adapter.getDate(w);
    var today = _day(date);
    var curRegRaw = ex.adapter.getCurrentRegion(w) || (isolated ? '自定义大区' : ex.defaultZone);
    var curReg = isolated ? String(curRegRaw) : (detectRegion(curRegRaw) || String(curRegRaw));
    var curFloor = Number(opt.floor != null ? opt.floor : (opt.turnCount != null ? opt.turnCount : 0)) || 0;
    var vcfg = getVisitCfg();
    var existing = (rec.主动叩门 && typeof rec.主动叩门 === 'object') ? rec.主动叩门 : {};
    var exStatus = String(_unVal(existing.状态, '') || '').trim();
    var lastPushFloor = Number(_unVal(existing.上次推进叩门楼, -999));
    if (!isFinite(lastPushFloor)) lastPushFloor = -999;
    var lastPushDay = _day(_unVal(existing.上次推进叩门日, ''));
    var lastDailyDay = _day(_unVal(existing.上次日常叩门日, ''));
    var declinedKey = (exStatus === '已推脱') ? String(_unVal(existing.memId || existing.关联节点, '') || '').trim() : '';

    var deadSet = _collectNameSet(_unVal(rec.逝者, null));
    var presentSet = _collectNameSet(sd.在场角色);
    presentSet['主角'] = true;
    var knownSet = {};
    var mergeKnown = function (obj) {
      if (!obj || typeof obj !== 'object') return;
      Object.keys(obj).forEach(function (k) {
        if (k && k !== '$meta' && k !== '__meta' && k !== '主角') knownSet[k] = true;
      });
    };
    mergeKnown(sd.羁绊);
    mergeKnown(sd.队伍);
    if (sd.终端 && typeof sd.终端 === 'object') mergeKnown(sd.终端.联系人);

    function anonymizeIfUnknown(name, mode) {
      var nm = String(name || '').trim();
      var fallback = (vcfg.anonymousSender && vcfg.anonymousSender[mode]) || '匿名信号';
      if (!nm || deadSet[nm] || presentSet[nm]) return fallback;
      if (knownSet[nm]) return nm;
      return fallback;
    }

    var lastVisitor = String(_unVal(existing.来访者, '') || '').trim();
    var rawNpcCd = _unVal(existing.单人冷却, null);
    var npcCdMap = (rawNpcCd && typeof rawNpcCd === 'object' && !Array.isArray(rawNpcCd)) ? Object.assign({}, rawNpcCd) : {};
    var npcCdFloors = Number(vcfg.npcCooldownFloors) || 6;
    var npcCdDays = Number(vcfg.npcCooldownDays) || 3;
    var rosterMap = (_rosterByRegion && typeof _rosterByRegion === 'object') ? _rosterByRegion : {};
    var roleHomeMap = {};
    Object.keys(rosterMap).forEach(function (rk) {
      var nReg = (ChordCalendarCore && typeof ChordCalendarCore.normalizeRegionName === 'function')
        ? ChordCalendarCore.normalizeRegionName(rk) : rk;
      var arr = Array.isArray(rosterMap[rk]) ? rosterMap[rk] : [];
      for (var ri = 0; ri < arr.length; ri++) {
        if (arr[ri] && !roleHomeMap[arr[ri]]) roleHomeMap[arr[ri]] = nReg;
      }
    });

    function resolveNpcRegion(nm, bondsObj) {
      if (!nm) return '';
      var b = (bondsObj && bondsObj[nm] && typeof bondsObj[nm] === 'object') ? bondsObj[nm] : null;
      if (b) {
        var loc = String(_unVal(b.当前大区, _unVal(b.所在大区, _unVal(b.大区, _unVal(b.区域, '')))) || '').trim();
        if (loc) {
          var dLoc = isolated ? loc : (detectRegion(loc) || loc);
          if (dLoc) return dLoc;
        }
      }
      return roleHomeMap[nm] || '';
    }

    function isNpcOnCooldown(nm) {
      var recCd = npcCdMap[nm];
      if (!recCd) return false;
      var cFloor = (typeof recCd === 'number') ? recCd : Number(_unVal(recCd.floor, _unVal(recCd.楼层, -999)));
      var cDay = (typeof recCd === 'string') ? _day(recCd) : _day(_unVal(recCd.day, _unVal(recCd.日期, '')));
      if (isFinite(cFloor) && cFloor > 0 && curFloor > 0 && curFloor >= cFloor && (curFloor - cFloor) < npcCdFloors) return true;
      if (today !== null && cDay !== null && today >= cDay && (today - cDay) < npcCdDays) return true;
      return false;
    }

    function buildNextNpcCd(visitorNm) {
      var nextMap = Object.assign({}, npcCdMap);
      if (visitorNm && knownSet[visitorNm]) {
        nextMap[visitorNm] = { floor: curFloor, day: String(date || '') };
      }
      var ks = Object.keys(nextMap);
      if (ks.length > 24) {
        ks.sort(function (a, b) {
          var fa = Number((nextMap[a] && nextMap[a].floor) || 0);
          var fb = Number((nextMap[b] && nextMap[b].floor) || 0);
          return fa - fb;
        });
        while (ks.length > 24) { delete nextMap[ks.shift()]; }
      }
      return nextMap;
    }

    function adaptModeForVisitor(visitorNm, rawMode) {
      var m = String(rawMode || '终端急讯').trim();
      if (!visitorNm || !knownSet[visitorNm] || m !== '当面叩门') return m;
      var bondsObj = (sd.羁绊 && typeof sd.羁绊 === 'object') ? sd.羁绊 : {};
      var vReg = resolveNpcRegion(visitorNm, bondsObj);
      if (vReg && curReg && vReg !== curReg) return '终端急讯';
      return m;
    }

    var lastRelHint = '';
    function pickKnownVisitor(preferRole) {
      lastRelHint = '';
      if (preferRole && knownSet[preferRole] && !deadSet[preferRole] && !presentSet[preferRole]) return preferRole;
      var bonds = (sd.羁绊 && typeof sd.羁绊 === 'object') ? sd.羁绊 : {};
      var allPool = Object.keys(knownSet).filter(function (nm) {
        return nm && nm !== '主角' && !deadSet[nm] && !presentSet[nm];
      });
      if (!allPool.length) return '';
      var freshPool = allPool.filter(function (nm) {
        if (allPool.length > 1 && nm === lastVisitor) return false;
        return !isNpcOnCooldown(nm);
      });
      var pool = freshPool.length ? freshPool : allPool.filter(function (nm) {
        return allPool.length <= 1 || nm !== lastVisitor;
      });
      if (!pool.length) pool = allPool;

      // 优先同区熟人，无同区熟人时回退全域（由 adaptModeForVisitor 自动转为终端急讯）
      var sameRegPool = pool.filter(function (nm) {
        var r = resolveNpcRegion(nm, bonds);
        return !r || !curReg || r === curReg;
      });
      var candPool = sameRegPool.length ? sameRegPool : pool;

      // 接入 resolveRelBridge：若在场角色/指定锚点/上次来访者与候选池存在关系网牵线，优先触发熟人/冤家联动
      var presentAnchors = Object.keys(presentSet).filter(function (nm) { return nm && nm !== '主角' && !deadSet[nm]; });
      var anchorHost = (preferRole && !deadSet[preferRole]) ? preferRole : (presentAnchors[0] || lastVisitor || '');
      if (anchorHost) {
        var bridge = resolveRelBridge(anchorHost, candPool, opt.relMap, String(date || '') + '|' + curReg + '|' + curFloor);
        if (bridge && bridge.fromRel && bridge.guest && knownSet[bridge.guest] && !deadSet[bridge.guest] && !presentSet[bridge.guest]) {
          lastRelHint = String(bridge.relHint || '').trim();
          return bridge.guest;
        }
      }

      // 权重轮换：好感度分级加权 + 日期/楼层确定性扰动，避免恒锁定单人 pool[0]
      candPool.sort(function (a, b) {
        var fa = Number(_unVal((bonds[a] || {}).好感度, _unVal((bonds[a] || {}).好感, 0))) || 0;
        var fb = Number(_unVal((bonds[b] || {}).好感度, _unVal((bonds[b] || {}).好感, 0))) || 0;
        var wa = Math.min(40, Math.max(0, fa) * 0.4) + _d100('visRot|' + a + '|' + String(date || '') + '|' + curFloor) * 0.6;
        var wb = Math.min(40, Math.max(0, fb) * 0.4) + _d100('visRot|' + b + '|' + String(date || '') + '|' + curFloor) * 0.6;
        return wb - wa;
      });
      return candPool[0];
    }

    var pushCdFloors = vcfg.pushCooldownFloors || 3;
    var pushCdOk;
    if (lastPushFloor < 0) {
      pushCdOk = true;
    } else if (curFloor <= 0 || curFloor < lastPushFloor) {
      pushCdOk = (today === null || lastPushDay === null || (today - lastPushDay) >= 1);
    } else {
      pushCdOk = (curFloor - lastPushFloor) >= pushCdFloors;
    }

    // 1. 首楼/预设 待触发 叩门（穿透休整锚点）
    if (exStatus === '待触发') {
      var mode0 = String(_unVal(existing.方式, '当面叩门') || '当面叩门').trim();
      var rawVisitor0 = String(_unVal(existing.来访者, '') || '').trim();
      var visitor0 = (rawVisitor0 && !deadSet[rawVisitor0] && !presentSet[rawVisitor0])
        ? (knownSet[rawVisitor0] || /^(陌生|匿名|本地|目击|学园|神社|外城|画阁|地下)/.test(rawVisitor0) ? rawVisitor0 : anonymizeIfUnknown(rawVisitor0, mode0))
        : (pickKnownVisitor('') || anonymizeIfUnknown('', mode0));
      mode0 = adaptModeForVisitor(visitor0, mode0);
      var node0 = String(_unVal(existing.关联节点, '') || '').trim();
      var mem0 = String(_unVal(existing.memId, '') || (node0 ? ChordCalendarCore.makeMemId('node', node0) : ChordCalendarCore.makeMemId('sched', String(date || 'day1') + '_open')));
      var reason0 = String(_unVal(existing.事由, '有一桩紧要动向需要当面递话') || '').trim();
      return {
        shouldTrigger: true,
        track: 'opening',
        penetrateRest: true,
        knock: {
          来访者: visitor0,
          方式: mode0,
          事由: reason0,
          关联节点: node0,
          memId: mem0,
          状态: '已叩门',
          上次推进叩门楼: curFloor,
          上次推进叩门日: String(date || ''),
          上次日常叩门日: String(_unVal(existing.上次日常叩门日, '') || ''),
          单人冷却: buildNextNpcCd(visitor0)
        },
        signal: {
          类型: mode0 === '终端急讯' ? '急讯' : '叩门',
          摘要: visitor0 + '通过' + mode0 + '触达：' + reason0.slice(0, 36),
          剧透层: 'C2',
          时效: String(date || ''),
          memId: mem0
        },
        reason: 'opening_pending'
      };
    }

    // 2. 必发 C2 日历节点触发（穿透休整锚点，受 pushCooldownFloors 节流保护防连楼轰炸）
    var qRes = opt.queue || null;
    var c2Item = (qRes && qRes.primary && qRes.primary.kind === 'calendar_c2') ? qRes.primary : null;
    if (!c2Item && qRes && Array.isArray(qRes.items)) {
      for (var qi = 0; qi < qRes.items.length; qi++) {
        if (qRes.items[qi] && qRes.items[qi].kind === 'calendar_c2') { c2Item = qRes.items[qi]; break; }
      }
    }
    if (c2Item && (c2Item.mandatory || pushCdOk) && (!declinedKey || (declinedKey !== c2Item.memId && declinedKey !== c2Item.id))) {
      var modeC2 = String(c2Item.entryMode || '终端急讯').trim();
      var visitorC2 = pickKnownVisitor(c2Item.actorRole) || anonymizeIfUnknown(c2Item.actorRole, modeC2);
      modeC2 = adaptModeForVisitor(visitorC2, modeC2);
      var reasonC2 = (c2Item.title || c2Item.id) + '已至当日窗' + (lastRelHint ? ('（牵线：' + lastRelHint + '）') : '');
      return {
        shouldTrigger: true,
        track: 'c2',
        penetrateRest: Boolean(c2Item.mandatory),
        knock: {
          来访者: visitorC2,
          方式: modeC2,
          事由: reasonC2,
          关联节点: c2Item.id,
          memId: c2Item.memId || ChordCalendarCore.makeMemId('node', c2Item.id),
          状态: '已叩门',
          上次推进叩门楼: curFloor,
          上次推进叩门日: String(date || ''),
          上次日常叩门日: String(_unVal(existing.上次日常叩门日, '') || ''),
          单人冷却: buildNextNpcCd(visitorC2)
        },
        signal: {
          类型: '日历C2',
          摘要: '【' + (c2Item.title || c2Item.id) + '】' + visitorC2 + '（' + modeC2 + '）',
          剧透层: 'C2',
          时效: String(date || ''),
          memId: c2Item.memId || ChordCalendarCore.makeMemId('node', c2Item.id)
        },
        reason: 'calendar_c2'
      };
    }

    // 3. 推进轨叩门（不受 _spotlightMute 压制，受休整期与楼层冷却保护；无楼层计数或楼层回退时按日兜底）
    if (!rest.inRest && wave.allowPushVisit && pushCdOk) {
      var prob = wave.calmLift ? (vcfg.pushProbCalm || 85) : (vcfg.pushProbBase || 55);
      var roll = _d100('pushVisit|' + String(date || '') + '|' + curReg + '|' + curFloor);
      if (roll <= prob) {
        var modeP = (vcfg.entryModes && vcfg.entryModes.length)
          ? vcfg.entryModes[_d100('pushMode|' + String(date || '') + '|' + curFloor) % vcfg.entryModes.length]
          : '终端急讯';
        var targetEvName = '';
        var targetMem = '';
        if (qRes && qRes.primary && (qRes.primary.kind === 'event' || qRes.primary.kind === 'orig_adv')) {
          targetEvName = qRes.primary.id;
          targetMem = ChordCalendarCore.makeMemId(qRes.primary.kind === 'event' ? 'ev' : 'oa', targetEvName);
        }
        if (declinedKey && (declinedKey === targetMem || declinedKey === targetEvName)) {
          return { shouldTrigger: false, reason: 'declined_target' };
        }
        var visitorP = pickKnownVisitor('') || anonymizeIfUnknown('', modeP);
        modeP = adaptModeForVisitor(visitorP, modeP);
        var reasonP = (targetEvName ? ('围绕「' + targetEvName + '」带来最新动向与切入机会') : (curReg + '局势有新动向，寻你商议或求援')) + (lastRelHint ? ('（牵线：' + lastRelHint + '）') : '');
        return {
          shouldTrigger: true,
          track: 'push',
          penetrateRest: false,
          knock: {
            来访者: visitorP,
            方式: modeP,
            事由: reasonP,
            关联节点: targetEvName,
            memId: targetMem || ChordCalendarCore.makeMemId('sched', String(date || '') + '_push'),
            状态: '已叩门',
            上次推进叩门楼: curFloor,
            上次推进叩门日: String(date || ''),
            上次日常叩门日: String(_unVal(existing.上次日常叩门日, '') || ''),
            单人冷却: buildNextNpcCd(visitorP)
          },
          signal: {
            类型: '推进叩门',
            摘要: visitorP + '（' + modeP + '）：' + reasonP.slice(0, 34),
            剧透层: 'C1',
            时效: String(date || ''),
            memId: targetMem || ChordCalendarCore.makeMemId('sched', String(date || '') + '_push')
          },
          reason: 'calm_push_track'
        };
      }
    }

    // 4. 日常串门轨（受 _spotlightMute 压制，且不重置平淡计数；异地熟人自动转终端讯息，掷骰补 curFloor 盐）
    var dailyCdOk = (today === null || lastDailyDay === null || (today - lastDailyDay) >= (vcfg.dailyCooldownDays || 4));
    if (!opt.spotlightMute && !rest.inRest && dailyCdOk) {
      var knownV = pickKnownVisitor('');
      if (knownV) {
        var rollD = _d100('dailyVisit|' + String(date || '') + '|' + curReg + '|' + curFloor);
        if (rollD <= (vcfg.dailyProb || 25)) {
          var modeD = adaptModeForVisitor(knownV, '当面叩门');
          var reasonD = (modeD === '终端急讯' ? '异地发来终端问候或分享近况' : '顺路串门闲聊或捎带日常小物') + (lastRelHint ? ('（牵线：' + lastRelHint + '）') : '');
          var memD = ChordCalendarCore.makeMemId('sched', String(date || '') + '_daily_' + knownV);
          return {
            shouldTrigger: true,
            track: 'daily',
            penetrateRest: false,
            knock: {
              来访者: knownV,
              方式: modeD,
              事由: reasonD,
              关联节点: '',
              memId: memD,
              状态: '已叩门',
              上次推进叩门楼: lastPushFloor,
              上次推进叩门日: String(_unVal(existing.上次推进叩门日, '') || ''),
              上次日常叩门日: String(date || ''),
              单人冷却: buildNextNpcCd(knownV)
            },
            signal: {
              类型: modeD === '终端急讯' ? '日常讯息' : '日常串门',
              摘要: knownV + (modeD === '终端急讯' ? '发来异地日常讯息' : '顺路来访闲叙'),
              剧透层: 'C1',
              时效: String(date || ''),
              memId: memD
            },
            reason: 'daily_visit'
          };
        }
      }
    }

    return { shouldTrigger: false, reason: rest.inRest ? 'in_rest' : 'cooldown_or_roll' };
  }

  function evalFromStat(sd, opt) {
    opt = opt || {};
    var ex = extractStat(sd, opt.adapterId);
    var isolated = opt.isolated != null ? Boolean(opt.isolated) : isWorldIsolated(sd);
    var curReg = ex.adapter.getCurrentRegion(ex.w) || (isolated ? '自定义大区' : ex.defaultZone);
    var activeRegions = isolated
      ? [curReg]
      : (opt.activeRegions || ex.adapter.getActiveZones(ex.w));
    var bondedRegions = resolveBondedRegionPriority(sd, activeRegions, curReg);
    var queue = _waQueue(ex.w, ex.arcs, ex.ev, ex.oa, {
      rec: ex.rec,
      bt: ex.bt,
      cr: ex.cr,
      fx: isolated ? {} : ex.fx,
      activeRegions: activeRegions,
      isolated: isolated,
      bondedRegions: bondedRegions
    });
    var ripples = calcRipples(curReg, ex.w, isolated ? {} : ex.fx, ex.ev, ex.rec);
    var warnings = isolated ? [] : calcWarnings(ex.fx, ex.ev, ex.rec, activeRegions);
    var calendarFeed = buildPublicCalendarFeed(sd, { adapterId: opt.adapterId, isolated: isolated, activeRegions: activeRegions });
    var linkedEvent = isolated ? null : pickCompanionLinkedEvent(sd, { adapterId: opt.adapterId, isolated: false, activeRegions: activeRegions });
    var proactiveVisit = scheduleProactiveVisit(sd, Object.assign({}, opt, { isolated: isolated, queue: queue }));
    var guardCounters = isolated ? null : computeGuardCounters(sd, queue, Object.assign({}, opt, {
      pushVisitTriggered: Boolean(proactiveVisit && proactiveVisit.shouldTrigger && proactiveVisit.track !== 'daily'),
      dailyVisit: Boolean(proactiveVisit && proactiveVisit.shouldTrigger && proactiveVisit.track === 'daily')
    }));
    return {
      adapterId: ex.adapter.id,
      region: curReg,
      isolated: isolated,
      bondedRegions: bondedRegions,
      queue: queue,
      ripples: ripples,
      warnings: warnings,
      calendarFeed: calendarFeed,
      linkedEvent: linkedEvent,
      proactiveVisit: proactiveVisit,
      guardCounters: guardCounters
    };
  }

  return {
    ALL_REGIONS: ALL_REGIONS,
    LOCAL_ONLY_EVENTS: LOCAL_ONLY_EVENTS,
    REGION_META: REGION_META,
    WAVE_CFG: WAVE_CFG,
    PACE_EXT_CFG: PACE_EXT_CFG,
    TIER_MOD: TIER_MOD,
    ANCHOR_DATE: ANCHOR_DATE,
    isWorldIsolated: isWorldIsolated,
    isPairInActiveRegions: isPairInActiveRegions,
    isTextInActiveRegions: isTextInActiveRegions,
    registerRegion: registerRegion,
    unregisterRegion: unregisterRegion,
    registerEventSeeds: registerEventSeeds,
    unregisterEventSeeds: unregisterEventSeeds,
    getEventSeeds: getEventSeeds,
    registerOrigArchetype: registerOrigArchetype,
    unregisterOrigArchetype: unregisterOrigArchetype,
    listOrigArchetypes: listOrigArchetypes,
    registerArcPreset: registerArcPreset,
    unregisterArcPreset: unregisterArcPreset,
    listArcPresets: listArcPresets,
    registerWavePreset: registerWavePreset,
    unregisterWavePreset: unregisterWavePreset,
    registerCalendarAdapter: registerCalendarAdapter,
    unregisterCalendarAdapter: unregisterCalendarAdapter,
    setCalendarAdapter: setCalendarAdapter,
    registerStatAdapter: registerStatAdapter,
    unregisterStatAdapter: unregisterStatAdapter,
    setStatAdapter: setStatAdapter,
    getStatAdapter: getStatAdapter,
    getActiveStatAdapter: getActiveStatAdapter,
    listStatAdapters: listStatAdapters,
    extractStat: extractStat,
    buildPublicSurface: buildPublicSurface,
    syncPublicEventFields: syncPublicEventFields,
    buildPublicCalendarFeed: buildPublicCalendarFeed,
    resolveBondedRegionPriority: resolveBondedRegionPriority,
    pickCompanionLinkedEvent: pickCompanionLinkedEvent,
    evalFromStat: evalFromStat,
    usePack: usePack,
    unusePack: unusePack,
    listPacks: listPacks,
    registerRippleHook: registerRippleHook,
    unregisterRippleHook: unregisterRippleHook,
    registerWarningRule: registerWarningRule,
    unregisterWarningRule: unregisterWarningRule,
    listRegions: function () { return ALL_REGIONS.slice(); },
    getActiveRegions: getActiveRegions,
    listWavePresets: function () { return Object.keys(WAVE_CFG); },
    listCalendarAdapters: function () { return Object.keys(_calendarAdapters); },
    Calendar: ChordCalendarCore,
    parseCalInfo: function (s, ref, calCfg) { return ChordCalendarCore.parseCalInfo(s, ref, calCfg); },
    diffCalDays: function (t, c, calCfg, rep) { return ChordCalendarCore.diffCalDays(t, c, calCfg, rep); },
    addCalDays: function (s, offset, calCfg) { return ChordCalendarCore.addCalDays(s, offset, calCfg); },
    resolveWindowDays: function (itemWin, worldObj, fb) { return ChordCalendarCore.resolveWindowDays(itemWin, worldObj, fb); },
    getGameDayKey: function (sd) { return ChordCalendarCore.getGameDayKey(sd); },
    listPublicCalEvents: function (opts) { return ChordCalendarCore.listPublicCalEvents(opts); },
    registerPublicPack: function (pack) { return ChordCalendarCore.registerPublicPack(pack); },
    unregisterPublicPack: function (id) { return ChordCalendarCore.unregisterPublicPack(id); },
    _day: _day,
    _hash: _hash,
    _d100: _d100,
    _tier: _tier,
    getWaveCfg: getWaveCfg,
    detectRegion: detectRegion,
    isBattleRisk: isBattleRisk,
    isInRiskState: isInRiskState,
    getRestState: getRestState,
    calcWarnings: calcWarnings,
    detectEscalations: detectEscalations,
    pickCausalSource: pickCausalSource,
    calcRipples: calcRipples,
    _waQueue: _waQueue,
    getStageFloors: getStageFloors,
    calcDualThresholdOverdue: calcDualThresholdOverdue,
    computeGuardCounters: computeGuardCounters,
    resolveRelBridge: resolveRelBridge,
    buildVisitIntentAnchor: buildVisitIntentAnchor,
    scheduleProactiveVisit: scheduleProactiveVisit,
    registerLocalOnlyEvents: registerLocalOnlyEvents,
    registerRegionMechRules: registerRegionMechRules,
    evalRegionMech: evalRegionMech,
    setVisitCfg: setVisitCfg,
    getVisitCfg: getVisitCfg,
    setMediaLexicon: setMediaLexicon,
    getMediaLexicon: getMediaLexicon,
    registerRoster: registerRoster,
    getRoster: getRoster,
    setRegionAllowRegen: setRegionAllowRegen,
    isRegionAllowRegen: isRegionAllowRegen,
    makeMemId: function (kind, id, extra) { return ChordCalendarCore.makeMemId(kind, id, extra); },
    classifyCalStage: function (item, todayVal, calCfg, worldObj, statData) { return ChordCalendarCore.classifyCalStage(item, todayVal, calCfg, worldObj, statData); },
    normalizeRegionName: function (name) { return ChordCalendarCore.normalizeRegionName(name); }
  };

  })();
  try { P.WorldAliveCore = WorldAliveCore; } catch (e) {}

  var ROSTER = {"蕾缪安":["五阶·镇域","灵","射击",["引子·跨境追缉(0)","间奏·弹匣与花窗(1)","变奏·重逢问候(2)","回旋·逃犯引渡手续(2)","赋格·万国圣裁·天顶绝响(3)"],["天顶圣约","武器","紫","高精度超导狙击长铳，契合千米级跨境追缉与无视掩体的定点狙杀"],["天顶通缉狙击枢机","跨境追缉许可·对标定「通缉」的目标实施超视距无视掩体狙杀与精准缴械","第七厅情报与公证枢机（宗师）","调度第七厅气动情报网查档追缉、摆平公证手续与「无痕善后」，亦能借精细烘焙与读心洞察破局谈判（限千夏学园都与天穹公证体系，须合规案卷报备或等价情报交换）","[追缉]"]],"蕾缪乐":["六阶·裂霄","灵","射击",["引子·天空大扫除(0)","间奏·火力电台(1)","变奏·开火成瘾症(2)","回旋·流浪法官的角子机(2)","赋格·使命必达！(3)","华彩·叉烧苹果派·新约八铳交响(4)"],["新约守护铳组与空投信标","武器","紫","八柄多形制连发冲锋铳与「苹果派速递」空投信标，契合中远距暴雨弹幕与火力电台轰炸"],["「苹果派速递」新约怪杰铳手","跨境空投与火力电台·以空投坐标将物资或友军瞬间送达前线，并呼应弹药节奏呼叫轰炸支援","苹果派速递老板兼器械改装匠（大师）","全域极速空投物流、改良维护自律移动倾诉车与光环校准装置，还能用八种铳托擀出三倍糖叉烧苹果派并以袖珍角子机化解人心郁结（限千夏港湾物流、枪械改装与派对情绪安抚，须备足糖霜、合规改装许可或陪开一场热热闹闹的苹果派派对）","[急递]"]],"空崎阳奈":["六阶·裂霄","蚀","射击",["引子·速射装填(0)","间奏·委员长的威严(1)","变奏·冷酷惩戒(2)","回旋·彻头彻尾扫射(2)","赋格·演奏开场·伊什波设(3)","华彩·终幕·毁灭终曲(3)"],["终幕·毁灭者","武器","紫","被阳奈视作手脚般的重型机枪，契合单手压枪扇形清场与高威压集中点杀"],["终焉秩序重火裁决者","彻头彻尾·单手压枪倾泻扇形毁灭弹幕，瓦解密集防线并强行打断暴乱阵脚","千夏风纪委员长（宗师）","调阅全岛治安卷宗、签发临时搜查与封锁令，并凭铁血威严震慑违法社团与街头恶霸（限千夏学园都治安与校规体系，须合规报案或确凿违纪依据，事后免不了要补写冗长报告）","[纠察]"]],"天童爱丽丝":["五阶·镇域","霆","射击",["引子·光之充能(0)","间奏·勇者女仆大扫除(1)","变奏·光啊！电磁贯通(2)","回旋·临战双肩齐射(2)","赋格·平衡崩溃·超新星(3)"],["光之剑：超新星","武器","紫","外貌酷似便携冷柜的超古代单兵电磁轨道主炮，契合充能蓄力、直线贯通与超新星重炮爆发"],["超新星光剑勇者","平衡崩溃·单手挥舞重型电磁轨道炮轰出直线贯通光柱，正面粉碎重甲要塞","复古像素测试员兼全自动女仆扫地机（熟练）","以超凡合金臂力轻松搬运重型设备、以「扫地机器人」般的惊人效率快速清扫整理房间与废墟碎屑，并能靠单线程直觉一眼测出复古主机与旧终端里的奇葩漏洞（限千夏学园都日常家务、重物搬运与复古主机领域，复杂人情砍价会让她单线程死机，须以明确任务口令发布并夸奖勇者大人）","[清扫]"]],"天童凯伊":["六阶·裂霄","霆","术式",["引子·精密校射(0)","间奏·神律偏折力场(1)","变奏·漏洞定位·QA裁定(2)","回旋·轨道贯通射线(2)","赋格·护王协议·全域压制(3)","华彩·光之可能性·终焉一击(3)"],["新约光之剑·凯伊型","武器","紫","由明星日鞠参与设计的修长黑白品红现代化电磁轨道炮，契合超远距精准贯穿与品红矩阵压制"],["护王神律轨道炮手","光之可能性·以修长电磁轨道炮精准贯穿重甲并展开品红几何矩阵护阵","超现象特务部全能 QA 兼家政管家（大师）","兼任特异现象搜查部（超现象特务部）情报与异常搜查干员及外勤除错，扫一眼代码、游戏关卡或精密电子机关就能揪出全部逻辑漏洞，兼具极强收纳清扫、全科优等生辅导与替 203 室善后的本领（限千夏学园都科研程序与日常家政统筹，须给足「为了保护王女与同伴」的体面台阶且不当众拆穿她的傲娇借口）","[除错]"]],"迷迭香":["五阶·镇域","灵","术式",["引子·无形之握(0)","间奏·念力壁障(1)","变奏·思维膨大(2)","回旋·末梢阻断(2)","赋格·如你所愿·无声歼灭阵(3)"],["战术装备·四柄念力重装盾剑","武器","紫","四柄重达数吨的特化浮游巨型盾剑，契合超视距砸落合围、震荡破甲与念力屏障掩护"],["虚实之握念力歼灭者","如你所愿·凌空驾驭四柄数吨战术盾剑执行超视距砸落合围与震荡破甲","游戏部便签助教与震波侦测员（熟练）","借念力微震感知百米内墙后暗室、地下通道或潜行目标的生命震动，并能凌空稳稳托运沉重精密器材（限千夏学园都实体空间搬运与微震勘察，文书算账帮不上忙，须耐心写好彩色便签并避免把她独自留在幽闭暗室）","[感震]"]],"七海千秋":["三阶·锐锋","霆","支援",["引子·像素矩阵坠落(0)","间奏·安全屋存档(1)","变奏·帧数先知·无伤演算(2)"],["「gyara-ω」宇宙飞船发卡","饰品","蓝","寄托着旧日羁绊的复古像素飞船发卡，契合帧数级走位预判、像素障壁展开与全队战术指引"],["像素矩阵战术指挥官","帧数先知·将复杂战局拆解为无伤走位网格并赋予全队遮蔽与会心指引","超高校级游戏玩家与机制破局师（宗师）","一眼拆解任何电子、棋牌、规则博弈与机关迷宫的最优解并揪出诡计逻辑漏洞，亦能凭惊人手速赢下街机赌局或安抚同伴心智（限千夏学园都及一切规则博弈、机关解密与游戏开发领域，纯体力活与早起叫醒指望不上，须允许她边打盹边推演或陪玩一局合作通关）","[演算]"]],"佐仓双叶":["二阶·初醒","霆","支援",["引子·全域弱点扫描(0)","间奏·死灵之书·终极防御(1)"],["魔改黑壳领航终端","器具","绿","贴满颜文字与战队贴纸的超频黑壳终端，内置多频段离线镜像与无线耳麦中继"],["死灵之书全域领航员","全域领航·瞬间解析敌阵弱点并展开认知壁垒拦截致命绝杀","暗网黑客「阿里巴巴」与认知情报师（宗师）","跨区暗网渗透、全城屏幕与频道劫持、硬件逆向魔改及认知心理微表情剖析（限千夏学园都及一切网络电子与暗网情报领域，纯体力活与密集人群交涉指望不上，须提供安静机位与零食补给）","[潜网]"]],"圣园未花":["五阶·镇域","灵","突击",["引子·星之呼唤(0)","间奏·星屑祝祷(1)","变奏·破壁怪力拳(2)","回旋·荣耀颂连射(2)","赋格·垂怜经·群星倾落(3)"],["谁能似神","武器","紫","缀满星辰挂饰的古典黄铜冲锋铳，契合高血量强敌攻坚与近身破壁突击"],["星辰攻坚魔女","垂怜星陨·对高血量强敌与重型掩体造成压制性爆发，且肉体怪力可硬撼同阶重装","茶会交际与暴力破障手（熟练）","借前茶会派系名声周旋礼仪沙龙打听秘闻，或徒手强行破除坍塌路障与死锁重门（限千夏学园都及周边遗迹，易惹旧政敌盯梢或拆烂门框，须备好巧克力瑞士卷且事后替她周旋修缮赔单）","[破障]"]],"白洲梓":["四阶·破军","霜","射击",["引子·死点破绽点射(0)","间奏·阔剑诡雷布防(1)","变奏·恶寒盐水·冰封追击(2)","回旋·万事皆虚·终结之枪(2)"],["万事皆虚","武器","蓝","定制模块化突击卡宾枪，契合破防点射、弱点追击与寒冰持续压制"],["阵地诡雷破甲游击手","万事皆虚·对身负异常或破防的强敌触发巨额弱点追伤，兼擅诡雷封锁阵地","战术工兵与古碑解读者（专精）","布置反渗透诡雷与警报防线、拆除常规爆炸物与陷阱、极端环境无声潜伏哨戒，并能意外读懂晦涩古典文献与碑铭（限战场工事、暗巷防卫与古碑解读，文化课与人情世故帮不上忙，须明晰委托目标或顺手带件可爱佩洛洛小物）","[布雷]"]],"早濑优香":["三阶·锐锋","霆","守护",["引子·I.F.F·敌我识别(0)","间奏·快速心算(1)","变奏·Q.E.D·证毕护盾(2)"],["逻辑与理性","武器","蓝","黑蓝配色双持紧凑冲锋铳，契合前线偏折掩护与中近距交叉压制"],["精算护盾前卫","最优解力场·以瞬时数学演算铺开黑蓝偏折护盾吸收前线火力，稳住全队攻防节奏","研讨会首席精算会计（专精）","财务审计、砍价止损、物资统筹与冻结违规款项（限千夏与联盟财政/商会账目体系，须合规票据或等价人情）","[核算]"]],"生盐诺亚":["二阶·初醒","霆","支援",["引子·裁决点射(0)","间奏·公证破绽(1)"],["书记的裁决","武器","绿","加装卡宾套件与激光指示的制式手枪，契合中距标记与补位点射"],["公证标靶官","弱点建档·首回合免费看穿 1 名非首领敌方相位与弱点","专利速记公证师（专精）","完全记忆建档、契约审计与公证冻结（限千夏与联盟文书体系，须等价情报或人情）","[建档]"]],"下江小春":["二阶·初醒","炽","支援",["引子·正义之黑·强撑点射(0)","间奏·神圣手榴弹·救治爆破(1)"],["正义之黑","武器","绿","涂着粉红束带的黑色重型栓动步枪（海滨外勤附防潮防盐保养），契合远距掩护点射与战地急救协同"],["圣榴弹战地急救手","神圣手榴弹·兼具范围群体急救与震荡冲击，危急关头绝不抛下同伴","补课部纯洁纠察兼战地急救员（见习）","随身急救包应急止血包扎、凭超强雷达一眼揪出暗处幽会或夹带违禁品的可疑行迹（限千夏学园都校园风纪与常规外伤急救，文化课与算账指望不上，须保持表面正经且绝不当众戳穿她私藏读物）","[急救]"]],"篠泽广":["一阶·凡俗","灵","支援",["引子·逆境共鸣音阶(0)"],["初星青白无线舞台麦克风","饰品","绿","配青白渐变护腿练功服与流质营养果冻的定制舞台麦，可将她精密推演的前卫数学摇滚声轨转化为振奋全队的清冽灵相共鸣"],["玻璃大炮逆境歌姬","逆境超频声场·体力越见底脑域专注度越高，借前卫摇滚音浪大幅拔高队友精准度与爆发上限","14岁毕业数理天才兼晕倒系玻璃大炮偶像（熟练）","物理数学解谜全学科满分且过目不忘，极擅战前精密规划、复杂密码破译与学术考据，还能凭前卫音乐与观叶植物照料安抚全队心神（限千夏学术考据、数理密码破译与音乐疗愈，严禁安排背重物或爬两百米以上长坡，须随身备好易拉果冻袋与降温毛巾）","[推演]"]],"艾莲·乔":["四阶·破军","霜","突击",["引子·踏霜巡游急剪(0)","间奏·深海猎巡蓄刃(1)","变奏·鲨尾横扫冻袭(2)","回旋·永冻狂澜·鲨卷风(2)"],["「深海访客」极寒园艺剪","武器","蓝","一人多高的精钢巨型冰霜园艺剪，既能修剪花圃又能借急冻充能一剪撕碎重甲，常与女仆装或缝改尾孔校服相伴"],["深海冰刃鲨鱼执事","急冻巡游剪·高速踏霜切入敌阵盲区叠满急冻充能，以巨剪与鲨卷风极速撕裂防线","高效家政执事与冰霜快运手（专精）","精通高效家政清扫、园艺修剪与高速冰霜跑腿，为了早点下班补觉干活效率高得离谱，还能用棒读女仆词瞬间化解紧张气氛（限千夏日常家政整备、园艺修剪与同城极速跑腿，严禁无偿强行加班，须管够草莓棒棒糖并预留补觉时间）","[巡游]"]],"博丽灵梦":["八阶·半神","灵","术式",["引子·封魔针(0)","间奏·灵纹构筑(1)","变奏·法阵压制(2)","回旋·秘法穿透(2)","赋格·阴阳玉(3)","华彩·多重咏唱(4)","狂想·领域展开(4)","交响·梦想天生(5)"],["博丽红木御币","武器","橙","博丽巫女本命法器，术式驱邪与阴阳玉弹幕追击契合"],null],"八云紫":["九阶·冠冕","蚀","控场",["引子·隙间弹幕(0)","间奏·干扰牵制(1)","变奏·领域封锁(2)","回旋·弱点剥离(2)","赋格·境界操作(3)","华彩·幻惑扰阵(4)","狂想·全域禁锢(4)","交响·法则滞缓(5)","安魂·深弹幕结界(6)"],["太极血眸蕾丝洋伞","武器","红","境界贤者执掌虚实隙间的洋伞法器，控场与空间干扰契合"],null],"秦心":["三阶·锐锋","灵","控场",["引子·喜怒哀乐面(0)","间奏·般若面·怒(1)","变奏·六十六面能乐(2)"],["古猿乐彩绘演舞薙刀","武器","蓝","能乐面具情感操控与薙刀横扫控场契合"],null],"公孙离":["四阶·破军","岚","射击",["引子·岑中归月步(0)","间奏·精准点射(1)","变奏·霜雪枫回旋(2)","回旋·孤鹜断霞狂枫落(2)"],["千枫照夜玄木纸伞","武器","蓝","灵巧瞬步伞影穿梭与远程弦术风刃契合"],null],"阿狸":["四阶·破军","灵","控场",["引子·倾心妖术(0)","间奏·欺诈宝珠(1)","变奏·灵魂突袭(2)","回旋·九尾极乐星幕(3)"],["星光魅惑灵狐宝珠","武器","蓝","灵魄牵引追击与狐火魅力控场契合"],["九尾魅惑控场天后","倾心妖术·发射高能灵魄宝珠强制打断敌方意图并削破架势，以三段折返收割战场","K/DA 全球顶流领队与演艺谈判王牌（大师）","免票通行 L1 演播塔后台与高端酒会、以顶流影响力压下舆论危机并敲定高额商单弦币分成（受舞台抑压协议与曝光度约束）","[魅惑交涉]"]],"狐坂若藻":["五阶·镇域","蚀","射击",["引子·朱雀狙击(0)","间奏·精准点射(1)","变奏·面具炮火(2)","回旋·弹道封锁(2)","赋格·灾厄狐火海(3)"],["「真红的灾厄」刺刀步枪","武器","紫","灾厄之狐定制刺刀步枪，中远射击与爆破压制契合"],null],"玉藻前":["七阶·霸主","灵","术式",["引子·咒符·炎天(0)","间奏·灵纹构筑(1)","变奏·法阵压制(2)","回旋·咒法·冰天(2)","赋格·秘法穿透(3)","华彩·多重咏唱(4)","狂想·水天日光天照八野镇石(4)"],["水天日光天照八野镇石镜","武器","橙","九尾良妻狐随身宝镜，灵相术式催动与咒术护佑契合"],null],"酒吞童子":["七阶·霸主","蚀","突击",["引子·鬼王怪力(0)","间奏·疾步切入(1)","变奏·破势连斩(2)","回旋·千本樱血酒(2)","赋格·锋芒突贯(3)","华彩·疾影追击(4)","狂想·千紫万红·神便鬼毒(4)"],["紫金千斗鬼葫芦","武器","橙","大江山鬼王随身神酒葫芦与百药杯，狂袭与毒焰压制契合"],null],"八重神子":["七阶·霸主","霆","术式",["引子·野干役咒·杀生樱(0)","间奏·灵纹构筑(1)","变奏·法阵压制(2)","回旋·狐灵瞬身(2)","赋格·秘法穿透(3)","华彩·多重咏唱(4)","狂想·大密法·天狐显真(4)"],["神乐之真意神楽铃","武器","橙","鸣神大社神官随身神乐法器，杀生樱落雷术式契合"],null],"令":["八阶·半神","灵","术式",["引子·千盅尽欢(0)","间奏·灵纹构筑(1)","变奏·法阵压制(2)","回旋·秘法穿透(2)","赋格·梦醒长河(3)","华彩·多重咏唱(4)","狂想·领域展开(4)","交响·百川狂澜万象诗(5)"],["太白朱漆醉仙葫","武器","橙","泼酒唤龙诗剑梦境术式催动契合"],null],"符华":["六阶·裂霄","炽","突击",["引子·寸劲·岩破(0)","间奏·疾步切入(1)","变奏·破势连斩(2)","回旋·羽渡浮生(2)","赋格·锋芒突贯(3)","华彩·太虚化剑·天火流星(4)"],["太虚精金断云护腕","武器","紫","太虚寸劲近身破防与烈焰护体震击契合"],null],"黍":["六阶·裂霄","岩","守护",["引子·岁稔生生露(0)","间奏·疾步切入(1)","变奏·破势连斩(2)","回旋·万顷金浪障(2)","赋格·锋芒突贯(3)","华彩·大荒神农百谷回春(4)"],["神农禾玉青藤杖","武器","紫","大地生机结界疗愈与团队韧性庇护契合"],null],"夕":["六阶·裂霄","灵","术式",["引子·泼墨成影(0)","间奏·灵纹构筑(1)","变奏·法阵压制(2)","回旋·水墨幽谷阵(2)","赋格·秘法穿透(3)","华彩·画魔乾坤万象生(4)"],["青玉狼毫惊神笔","武器","紫","虚实墨龙绘境术式与空间封锁契合"],null],"少司缘":["五阶·镇域","灵","控场",["引子·三千红鸾劫(0)","间奏·干扰牵制(1)","变奏·因果逆位阵(2)","回旋·领域封锁(2)","赋格·天命红尘锁长生(3)"],["赤金九天司命笔","武器","紫","因缘红线定身牵引与偷窃减益控场契合"],null],"符玄":["五阶·镇域","灵","守护",["引子·太卜大衍阵(0)","间奏·疾步切入(1)","变奏·法眼辟恶光(2)","回旋·破势连斩(2)","赋格·天穹星盘逆命诛(3)"],["太卜司浑天星仪算盘","防具","紫","穷观法阵全队分伤与洞察先机护持契合"],null],"娑娜":["四阶·破军","灵","支援",["引子·英勇赞美诗(0)","间奏·坚毅咏叹调(1)","变奏·迅捷奏鸣曲(1)","回旋·狂舞终乐章(2)"],["叆华（星之琴）","武器","蓝","伴随娑娜自幼不离的神秘悬浮古琴，可直传心音、轮转三色增益与治愈光环并奏响强制起舞终乐章，私下亦能切换为三轨电音打碟形态"],["天籁控场乐师","动力和弦·借悬浮古琴「叆华」在赞美诗、咏叹调与奏鸣曲间无缝轮转，叠满共鸣后奏响强制起舞的终乐章","星琴心灵乐师（宗师）","借「叆华」奏响安神咏叹调与三轨定制 BGM，在安全区大幅抚平全队理智损耗、压制精神躁动与失眠焦虑，亦能凭声波共鸣探听隐秘心绪、在校园庆典与社团交涉中以一曲清音化解僵局（限千夏艺术演艺、安全区心灵疗愈与声波探知，严禁拿她的失语开恶意玩笑或摔碰古琴，须安静听完一曲或带上好茶）","[和弦]"]],"龙华妃咲":["四阶·破军","潮","控场",["引子·玄武裂山掌(0)","间奏·干扰牵制(1)","变奏·商政遮天阵(2)","回旋·玄冥惊涛灭绝杀(2)"],["白瓷龙首长杆烟枪","武器","蓝","商道冷酷威慑交涉与玄武暗劲近身契合"],null],"甘雨":["五阶·镇域","霜","射击",["引子·霜华矢·绽放(0)","间奏·精准点射(1)","变奏·山泽麟迹(2)","回旋·弹道封锁(2)","赋格·降众天华·冰灵珠(3)"],["阿莫斯玄冰神弓","武器","紫","霜华矢连环绽放蓄力狙射契合"],null],"闲云":["六阶·裂霄","岚","支援",["引子·步天梯·鹤唳长空(0)","间奏·战术鼓舞(1)","变奏·净律驱散(2)","回旋·暮集朝霰仙风阵(2)","赋格·谐能增幅(3)","华彩·玄鹤神机翻天浪(4)"],["绝云鹤鸣机关神算盘","饰品","紫","机关御风支援阵法与队伍机动调度契合"],null],"年":["六阶·裂霄","炽","守护",["引子·神铁百炼盾(0)","间奏·疾步切入(1)","变奏·破势连斩(2)","回旋·熔金焚岳击(2)","赋格·锋芒突贯(3)","华彩·岁兽金刚镇乾坤(4)"],["太白赤火百炼神工锤","武器","紫","熔金锻甲壁垒守护与爆破重锤砸击契合"],null],"阿比盖尔·威廉姆斯":["八阶·半神","蚀","术式",["引子·银之匙·虚数裂隙(0)","间奏·灵纹构筑(1)","变奏·法阵压制(2)","回旋·秘法穿透(2)","赋格·旧日触手·狂澜绞杀(3)","华彩·多重咏唱(4)","狂想·领域展开(4)","交响·奥义·光之门·深渊梦境(5)"],["犹格索托斯纯银匙印","武器","橙","外神时空隙间触须召唤与精神压迫契合"],null],"散华礼弥":["三阶·锐锋","蚀","守护",["引子·僵尸潜能·千钧重投(0)","间奏·紫阳花狂乱撕咬(1)","变奏·奥义·绝境回生·百花凋零(2)"],["散华家防腐紫阳花坠","防具","蓝","不死僵尸躯壳抗痛格挡与紫阳花保鲜契合"],null],"时崎狂三":["七阶·霸主","蚀","射击",["引子·刻刻帝双枪连射(0)","间奏·一之弹加速奇袭(1)","变奏·二之弹时间迟滞(2)","回旋·四之弹伤势回溯(2)","赋格·影之分身全域死线(3)","华彩·七之弹时空定格(3)","狂想·食时之城永夜猎场(4)"],["刻刻帝古式燧发双灵枪","武器","橙","与时间挂钟虚影相连的古典长短双燧发灵枪，可装填蕴含不同时间权能的蚀相魔弹"],["刻刻帝时间弹幕使","时之弹调度·灵活切换加速、迟滞与伤势回溯魔弹，配合影之分身掌控全场行动节奏","时崎异闻侦探（宗师）","派遣海量影之分身（含私下建了「猫类研究社四大天王」的眼罩分身小队）潜伏暗巷打探顶层秘闻、寻物查案与鉴定奇物，附带全城流浪猫地图与四之弹紧急急救（限千夏暗影情报网、古物奇闻与时间相位异象，严禁在分身面前提中二黑历史，须合她兴致、等价情报或善待小动物）","[刻影]"]],"西行寺幽幽子":["八阶·半神","蚀","术式",["引子·死蝶·幽雅华丽飞舞(0)","间奏·灵纹构筑(1)","变奏·法阵压制(2)","回旋·秘法穿透(2)","赋格·西行妖·绝对死境屏障(3)","华彩·多重咏唱(4)","狂想·领域展开(4)","交响·奥义·返魂蝶·八分咲之死(5)"],["白玉楼之主纯金折扇","武器","橙","操纵亡魂蝶群幽雅催眠与冥界术式契合"],null],"赛尔提·史特路尔森":["五阶·镇域","蚀","突击",["引子·影镰横扫(0)","间奏·黑雾织网(1)","变奏·影铠护壁(1)","回旋·射手铁骑突袭(2)","赋格·杜拉汉真形·黑影狂潮(3)"],["无头骑士暗影妖马缰绳","武器","紫","由漆黑影雾编织而成的杜拉汉御马缰绳与黄色猫耳头盔，可令无光黑摩托「射手」现出妖马真身飞檐走壁，亦能将黑影塑形为三米巨镰、羽翼与索网"],["暗影无头骑士","黑雾塑形·随心将周身暗影化作巨镰、索网、护壁与妖马机车，兼具极速游击切入与广域控场压制","环岛无声快运骑手兼匿名坛友「赛顿」（专精）","熟稔千夏十区隐蔽近道、交警卡点与深夜暗巷，跨区加急投递与黑雾防震打包效率出众，还能借「赛顿」马甲打探街头情报并用自制火锅抚慰全队（限千夏全域夜间速递、暗巷引路与匿名论坛情报，严禁沿途提外星人或强拆头盔，须支付正当运费或提供遗失首级线索）","[疾驰]"]],"弗兰肯斯坦":["四阶·破军","霆","突击",["引子·雷树战锤重击(0)","间奏·蒸汽过载冲锋(1)","变奏·静电护体回充(2)","回旋·磔刑之雷树·苍白盛宴(2)"],["「少女之贞节」流电战锤","武器","蓝","前端嵌着人造心脏与高压流电线圈的巨型带电战锤，借侧头散热片供电循环，插地解放即可引动「磔刑之雷树」"],["流电雷锤狂战士","苍白雷爆·以流电蓄能配合高压雷锤粉碎敌方重甲阵线并附加范围感电","人形省电督察兼流电充能师（专精）","借流电学吸收溢散电能并随时为团队构装与设备应急充能，擅电路检修与节能优化，野外探索大幅降低能源消耗（限千夏第八学区电力设施、机械应急充能与节能检修，看见无人待机电脑会顺手物理拔插头，须避开酷暑高温作业并温柔回应她的低哼）","[流电]"]],"蕾塞":["五阶·镇域","炽","突击",["引子·引信重踏(0)","间奏·爆射切入(1)","变奏·火药连环拳(2)","回旋·特工断头摔(2)","赋格·终焉爆轰·烟花祭(3)"],["拉环炸弹皮质颈圈","武器","紫","近身引爆冲锋、超音速突进与火药震慑契合"],["炽相高爆突击特工","引信爆突·借肢体定向爆破实现超音速切入与连环破甲，瞬间撕碎敌阵掩体","街角咖啡师与暗线爆破特工（大师）","兼具无害街角情报网、精妙爆破拆除与反侦察潜行技艺，可在极乐霓虹界快速排查盯梢、破解锁具机关并借咖啡馆打探暗线消息（忌居高临下发号施令或触及支配锁链）","[爆破]"]],"阎魔爱":["七阶·霸主","蚀","术式",["引子·红线引魂·业障反噬(0)","间奏·灵纹构筑(1)","变奏·法阵压制(2)","回旋·地狱业火·彼岸花葬(2)","赋格·秘法穿透(3)","华彩·多重咏唱(4)","狂想·奥义·黄泉引渡·因果终焉(4)"],["地狱引渡黑木短杖","武器","橙","幽冥彼岸灵火流放与怨灵封锁契合"],null],"伊什塔尔":["七阶·霸主","灵","射击",["引子·金星光弹(0)","间奏·精准点射(1)","变奏·弹道封锁(2)","回旋·宝石魔弹(2)","赋格·穿阵狙击(3)","华彩·连射倾泻(4)","狂想·山脉震撼明星之薪(4)"],["马安娜天舟神弓","武器","橙","金星女神天舟化形神弓，高空灵相炮击与连射压制契合"],null],"尼托克丽丝":["六阶·裂霄","灵","术式",["引子·神言咒(0)","间奏·灵纹构筑(1)","变奏·法阵压制(2)","回旋·梅杰德结界(2)","赋格·秘法穿透(3)","华彩·冥镜宝典(4)"],["天空冥镜锡杖","武器","紫","冥镜神官锡杖，冥界水银灵术与即死震慑契合"],null],"伊蕾娜":["五阶·镇域","灵","术式",["引子·谐能弹(0)","间奏·灵纹构筑(1)","变奏·变形魔法(2)","回旋·法阵压制(2)","赋格·灰之魔女的空袭(3)"],["星辰魔导长杖","武器","紫","灰之魔女随身魔法杖与星辰扫帚，变形术式与飞行机动契合"],null],"陆八魔阿露":["四阶·破军","蚀","射击",["引子·狙击冷枪(0)","间奏·精准点射(1)","变奏·便利屋集火(2)","回旋·硬派·一发逆转(2)"],["「红酒」定制狙击步枪","武器","蓝","便利屋68社长定制半自动狙击枪，穿甲狙击与爆裂弹射契合"],null],"赫萝":["六阶·裂霄","灵","控场",["引子·贤狼利爪(0)","间奏·干扰牵制(1)","变奏·领域封锁(2)","回旋·麦浪丰收(2)","赋格·弱点剥离(3)","华彩·约伊兹巨狼(4)"],["丰收麦穗琥珀护囊","饰品","紫","贤狼随身麦穗皮囊，社交识人、识破谎言与灵相威慑契合"],null],"妮露":["四阶·破军","潮","支援",["引子·剑舞步(0)","间奏·战术鼓舞(1)","变奏·水月(2)","回旋·浮莲舞步·远梦聆泉(2)"],["圣显之钥仪式湾刀","武器","蓝","剧场舞姬佩带礼仪湾刀，旋舞潮汐支援与破障净水契合"],null],"示巴女王":["六阶·裂霄","灵","术式",["引子·财宝精灵(0)","间奏·灵纹构筑(1)","变奏·法阵压制(2)","回旋·金币屏障(2)","赋格·秘法穿透(3)","华彩·所罗门的财宝(4)"],["灯神魔导金灯","武器","紫","示巴商会灯神契约魔灯，契约术式与财富辨伪鉴定契合"],null],"拉姆蕾萨尔":["七阶·霸主","岩","突击",["引子·双巨剑斩(0)","间奏·疾步切入(1)","变奏·破势连斩(2)","回旋·巨剑投掷(2)","赋格·锋芒突贯(3)","华彩·疾影追击(4)","狂想·觉醒·终曲(4)"],["维尔法浮游巨剑","武器","橙","绝望使者双柄浮游重剑，中近距离重斩压阵契合"],null],"芙莉莲":["八阶·半神","灵","术式",["引子·一般攻击魔法(0)","间奏·灵纹构筑(1)","变奏·法阵压制(2)","回旋·秘法穿透(2)","赋格·防御魔法(3)","华彩·多重咏唱(4)","狂想·领域展开(4)","交响·谐能欺诈·破魔光束(5)"],["新月红珠魔导杖","武器","橙","千年精灵古木红宝石魔杖，攻击魔法与解析破防契合"],null],"纳西妲":["七阶·霸主","灵","控场",["引子·所闻遍计(0)","间奏·干扰牵制(1)","变奏·领域封锁(2)","回旋·蕴种印(2)","赋格·弱点剥离(3)","华彩·幻惑扰阵(4)","狂想·心景幻成(4)"],["千夜浮梦神灯","武器","橙","净善宫主知识梦境神灯，连结识海控场与洞察契合"],null],"莉莉娅":["二阶·初醒","灵","控场",["引子·飞花踏径(0)","间奏·忘忧梦境千重绽(1)"],["忘忧夜明灵花枝","饰品","绿","林间梦境安眠诱导与辅助控场契合"],null],"2B":["四阶·破军","霆","突击",["引子·白之契约连斩(0)","间奏·Pod-042 激光援护(1)","变奏·极限瞬闪反击(2)","回旋·双刃超频回旋斩(2)"],["白之契约太刀","武器","蓝","通体雪白的轻盈制式太刀，配伴飞辅助机 Pod-042，极擅高速突击连斩与极限闪避反击"],["尤尔哈泛用剑士","极限瞬闪·精准捕捉敌方出招瞬间完成无伤闪避并立刻发动高额破防反斩","防潮堤热感侦察与垂钓员（专精）","借辅助机 Pod-042 执行全地形热感扫描识破陷阱与构装体弱点，还能顺手把 Pod 当浮漂在西岸钓起稀有海产与古董废件（限千夏西岸陆地侦察、机械构装扫描与岸边垂钓，严禁逼这位 148.8kg 的旱鸭子下水或投喂鲭鱼，须给予明确任务指令并按时协助散热检修）","[扫描]"]],"拉毗":["四阶·破军","霆","射击",["引子·精准三连点射(0)","间奏·战术掩护突进(1)","变奏·穿甲弹匣速换(2)","回旋·赤核超频爆裂(2)"],["「勇敢者」军用步枪","武器","蓝","反击前哨制式高精度突击步枪，配挂下挂式高爆榴弹发射器，点射稳健且破防极强"],["前哨近卫枪手","稳态火力压制·以高精度穿甲点射持续削减敌方架势，并为全队提供严谨的掩体掩护指挥","前哨战术教官与军械整备官（专精）","擅长枪械维护保养、弹药调配与野外扎营警戒，随行时遇袭概率大幅降低且热武器损耗减半，修老磁带机与搬椅冷眼盯梢清场更是手到擒来（限千夏西岸军械维护、野外扎营布防与战术整备，严禁在她面前轻浮冒犯同行者，须遵守基础战术纪律并按时休整）","[布防]"]],"缪尔赛思":["四阶·破军","潮","控场",["引子·高压水箭点射(0)","间奏·流形分身映照(1)","变奏·水牢束缚折跃(2)","回旋·生态循环潮涌(2)"],["流体生态观测杖","武器","蓝","顶端封存着永不干涸纯水微晶的银绿生态仪杖，可瞬间调动空气水汽凝结流形分身与水牢"],["纯水流形控场使","水镜流形·随时召唤可分摊伤害并协同压制的纯水分身，灵活掌控战局走位与水系束缚","生态水培总监兼流形多线达人（大师）","擅长辨识珍稀草药、净化饮水与调配花茶，第七学区温室常备鲜蔬与脆皮盐面包，更可派纯水流形分身同时排队扫货、盯二手行情与开会凑票『四比二』（限千夏生态温室、植物药理与多线跑腿扫货，严禁逼她在极端干燥高温下硬撑，须尊重她的生态研究或陪她去尝新开的甜品店）","[采露]"]],"法普塔":["四阶·破军","蚀","突击",["引子·四臂撕裂(0)","间奏·疾步切入(1)","变奏·价值之咆哮(2)","回旋·不灭的复仇(2)"],["不灭价值赤爪环套","武器","蓝","生骸末裔野性赤爪利环，高速突袭撕裂防线契合"],null],"埃癸斯":["四阶·破军","霆","射击",["引子·指节转管速射(0)","间奏·雅典娜圣盾庇护(1)","变奏·全向微导齐射(2)","回旋·狂热狂宴超载炮(2)"],["七式集成机关炮臂","武器","蓝","内置指节转管机枪、微导发射巢与能量护盾发生器的纯白重装机械双臂，攻防一体"],["对影重装圣女","雅典娜防壁·在密集弹幕压制的同时为己方展开高耐久光盾，大幅提升小队抗压能力","海防哨兵兼犬语面包姬（专精）","内置高精度声呐、暗影噪波雷达与跨物种犬语实时翻译模块（连流浪犬打听到的巷尾秘密都能字正腔圆翻出），驻营时全天候警戒抢修机械并借精准温控烤出外酥里嫩的吐司（限千夏海防警戒、噪波雷达探测与犬语情报翻译，严禁长时间泥泞湿地过载，须允许她履行守护职责并定期校验核心散热）","[警戒]"]],"拉比丽斯":["六阶·裂霄","霆","守护",["引子·白银重斧(0)","间奏·欢迎机关(1)","变奏·白银壁垒(2)","回旋·大欢迎·连环陷落(2)","赋格·白银姬断罪斩(3)","华彩·迷宫城·天雷欢迎仪典(4)"],["白银城礼器重斧「迷宫白银」","武器","紫","白银姬专属双刃巨斧，兼顾正面重装守护格挡与远程触发城防机关"],null],"堂吉诃德":["三阶·锐锋","无相","突击",["引子·骑枪突刺(0)","间奏·正义之名(1)","变奏·疾驰的骑士道(2)"],["骑枪「桑格里厄」","武器","蓝","三号罪人执念长枪，高机动突刺冲锋与全力抢攻契合"],null],"莱娜":["二阶·初醒","霆","控场",["引子·轮滑穿插(0)","间奏·喵地雷烟幕(1)"],["I:P便携骇客终端","饰品","绿","怪盗随身数据破译仪与信号干扰器，契合连环干扰与高速撤离"],["暗网机动控场手","临场变阵·借轮滑高速穿插与电磁烟幕打断敌方节奏，为全队创造先手换位窗口","电子界暗网怪盗与加密破译师（专精）","破解电子门禁、抹除监控轨迹、截获黑市加密情报并规划隐秘逃生线（限电子安保与暗网节点体系）","[骇入]"]],"托尔":["五阶·镇域","炽","突击",["引子·龙之利爪(0)","间奏·疾步切入(1)","变奏·龙尾重击(2)","回旋·破势连斩(2)","赋格·混沌龙息(3)"],["混沌终焉灭神剑","武器","紫","上位混沌真龙随身神剑，重斩破甲与灼热龙炎契合"],null],"苏":["三阶·锐锋","潮","守护",["引子·柔体包裹(0)","间奏·灵泉净化(1)","变奏·泉涌之壁(2)"],["灵泉柔体水核","防具","蓝","清泉史莱姆本命核心，物理缓冲减伤与吸收冲击契合"],null],"玛露希尔":["四阶·破军","灵","术式",["引子·谐能弹(0)","间奏·灵纹构筑(1)","变奏·古代魔导结界(2)","回旋·禁咒·大爆破(2)"],["「安布罗西亚」魔杖","武器","蓝","精灵古代魔导学者木杖，爆破术式与苏生法阵契合"],null],"法琳·图登":["四阶·破军","炽","支援",["引子·神圣祈祷(0)","间奏·战术鼓舞(1)","变奏·守护结界(2)","回旋·红龙之爪(2)"],["圣徽治愈锡杖","武器","蓝","羽化红龙圣职者法杖，强效愈伤术式与驱邪净化契合"],null],"焰":["五阶·镇域","炽","突击",["引子·炽炎之剑(0)","间奏·疾步切入(1)","变奏·以太庇护(2)","回旋·破势连斩(2)","赋格·天之圣杯·烈焰(3)"],["天之圣杯红莲剑","武器","紫","红莲核心驱动高阶以太重剑，烈焰破阵与必杀增幅契合"],null],"城崎诺亚":["三阶·锐锋","潮","控场",["引子·流彩障眼(0)","间奏·脑内画布(1)","变奏·二十四小时的画(2)"],["Balloon彩色喷漆罐组","武器","蓝","彩漆幻境泼洒染色与视觉混淆控场契合"],null],"美游·艾德费尔特":["四阶·破军","灵","射击",["引子·谐能炮(0)","间奏·精准点射(1)","变奏·空间置换(2)","回旋·Shoot·全力谐能炮(2)"],["魔导杖·蓝宝石","武器","蓝","苍蓝谐能礼装法杖，精确魔弹连射与职阶投影契合"],null],"格温":["七阶·霸主","灵","突击",["引子·千针百孔·巨剪裁切(0)","间奏·疾步切入(1)","变奏·破势连斩(2)","回旋·丝缕缠流·圣霭结界(2)","赋格·锋芒突贯(3)","华彩·疾影追击(4)","狂想·终焉奥义·引针穿线万象裁决(4)"],["圣霭结晶魔导巨剪","武器","橙","灵雾圣霭区域免控与高速连剪穿刺契合"],null],"奥莉安娜":["七阶·霸主","霆","控场",["引子·指令·防卫袭扰(0)","间奏·干扰牵制(1)","变奏·领域封锁(2)","回旋·指令·电磁杂音(2)","赋格·弱点剥离(3)","华彩·幻惑扰阵(4)","狂想·终焉奥义·指令·极渊引力冲击波(4)"],["精密魔导发条引力球","武器","橙","指令冲击波拉扯聚敌与远程发条控制契合"],null],"水银灯":["四阶·破军","蚀","射击",["引子·黑羽刃(0)","间奏·精准点射(1)","变奏·冥鸿(2)","回旋·水银之火(2)"],["黑羽飞刃束","武器","蓝","第一人偶黑羽化作锋锐飞剑群，远距穿刺齐射契合"],null],"桃乐丝":["五阶·镇域","灵","射击",["引子·圣光洗礼点射(0)","间奏·精准点射(1)","变奏·伊甸园的圣咏(2)","回旋·弹道封锁(2)","赋格·极相解放·失乐园终焉洗礼(3)"],["「忘恩负义的奥兹」步枪","武器","紫","精准高速步枪连射与光翼屏障压制契合"],null],"久远寺有珠":["五阶·镇域","灵","术式",["引子·童话使魔(0)","间奏·灵纹构筑(1)","变奏·结界·洋馆(2)","回旋·法阵压制(2)","赋格·桥之巨人(3)"],["童话魔导书「知更鸟」","武器","紫","纯血魔女童话使魔密典，使魔阵地与规则封锁契合"],null],"菈妮":["五阶·镇域","霜","术式",["引子·暗月冰霜剑(0)","间奏·灵纹构筑(1)","变奏·群星之辉(2)","回旋·法阵压制(2)","赋格·暗月律法(3)"],["卡利亚暗月魔杖","武器","紫","暗月公主寒霜群星法杖，冰霜暗月术式破魔契合"],null],"摩根":["九阶·冠冕","霜","术式",["引子·冰霜魔枪(0)","间奏·灵纹构筑(1)","变奏·法阵压制(2)","回旋·秘法穿透(2)","赋格·水镜结界(3)","华彩·多重咏唱(4)","狂想·领域展开(4)","交响·星辉倾泻(5)","安魂·诞生之时已至，无穷之地已破(6)"],["伦戈米尼亚德圣枪礼装","武器","红","冬之女王冠位魔术权杖，十二圣枪天罚与王庭结界契合"],null],"芭万·希":["六阶·裂霄","蚀","突击",["引子·高跟鞋踢击(0)","间奏·疾步切入(1)","变奏·破势连斩(2)","回旋·咒术丝线(2)","赋格·锋芒突贯(3)","华彩·血染的高跟鞋(4)"],["血红诅咒细跟战靴","武器","紫","妖精骑士秘传诅咒战靴与魔弓，敏捷蹴击与吸血缠斗契合"],null],"希儿·芙乐艾":["七阶·霸主","蚀","突击",["引子·量子之镰(0)","间奏·疾步切入(1)","变奏·破势连斩(2)","回旋·双相切换(2)","赋格·锋芒突贯(3)","华彩·疾影追击(4)","狂想·死生之律·割裂(4)"],["「童谣」死生巨镰","武器","橙","死生律者双相镰刃，量子穿梭突袭与死生收割契合"],null],"索菲·特瓦伊莱特":["四阶·破军","蚀","支援",["引子·蝙蝠群(0)","间奏·战术鼓舞(1)","变奏·暗影屏障(2)","回旋·暗雾(2)"],["黑蕾丝遮阳洋伞","防具","蓝","宅居吸血鬼防晒阳伞，抵挡烈日弱点与遮蔽掩护契合"],null],"莫甘娜":["八阶·半神","蚀","控场",["引子·黑暗禁锢(0)","间奏·干扰牵制(1)","变奏·领域封锁(2)","回旋·弱点剥离(2)","赋格·黑暗之盾(3)","华彩·幻惑扰阵(4)","狂想·全域禁锢(4)","交响·灵魂镣铐(5)"],["堕落灵魂镣铐法典","武器","橙","堕天星灵灵魂禁锢锁链法器，长效定身控场契合"],null],"神崎兰子":["三阶·锐锋","蚀","控场",["引子·黑炎咏唱(0)","间奏·暗夜玫瑰(1)","变奏·堕天使的终末歌(2)"],["漆黑蕾丝遮阳伞","饰品","蓝","暗黑歌咏姬舞台遮阳伞与圣典，歌咏共鸣增幅契合"],null],"速水奏":["三阶·锐锋","灵","控场",["引子·月影爵士步(0)","间奏·读心微澜(1)","变奏·蓝夜深吻(2)"],["午夜星辰声麦","饰品","蓝","夜光歌姬专属声麦与冷香调香，声线迷醉与社交控场契合"],["蓝夜魅惑控场手","无尽夜曲·以声线博弈与特调冷香瓦解敌方斗志，牢牢握住战场先手节拍","午夜爵士歌姬与高定调香师（大师）","极乐霓虹界顶级夜场人脉与高定调香权威，可轻松打通名流酒会、精准识破心理伪装，并调制安神或谈判增效香氛（限高端社交与情报交涉，忌粗暴无礼）","[调香]"]],"梅露辛":["八阶·半神","岚","突击",["引子·龙炎斩(0)","间奏·疾步切入(1)","变奏·破势连斩(2)","回旋·锋芒突贯(2)","赋格·超音速突刺(3)","华彩·疾影追击(4)","狂想·狂潮压境(4)","交响·今为遥远的理想之城(5)"],["无垢湖光「阿隆戴特」","武器","橙","炎龙妖精骑士龙枪光刃，超音速贯阵破甲契合"],null],"雅儿贝德":["八阶·半神","蚀","守护",["引子·巨斧重劈(0)","间奏·疾步切入(1)","变奏·破势连斩(2)","回旋·锋芒突贯(2)","赋格·绝对防御(3)","华彩·疾影追击(4)","狂想·狂潮压境(4)","交响·黑之魔女的冲锋(5)"],["「地狱深渊」守卫重杖","武器","橙","守护者总管三防重杖与冥铠，正面硬抗减伤反震契合"],null],"爱尔奎特":["九阶·冠冕","灵","突击",["引子·真祖之爪(0)","间奏·疾步切入(1)","变奏·破势连斩(2)","回旋·锋芒突贯(2)","赋格·空想具现化(3)","华彩·疾影追击(4)","狂想·狂潮压境(4)","交响·破界强袭(5)","安魂·朱月之白姬(6)"],["空想具现化圣痕戒","饰品","红","真祖公主承接星辰之力本源戒环，超规格体术自愈契合"],null],"莫莉安":["七阶·霸主","蚀","突击",["引子·黑羽散(0)","间奏·疾步切入(1)","变奏·破势连斩(2)","回旋·冥府引渡(2)","赋格·锋芒突贯(3)","华彩·疾影追击(4)","狂想·死神审判(4)"],["漆黑鸦羽审判枪","武器","橙","冥府女武神投掷鸦羽神枪，长距穿刺与死亡追击契合"],null],"姬丝秀忒":["九阶·冠冕","蚀","突击",["引子·吸血鬼怪力(0)","间奏·疾步切入(1)","变奏·破势连斩(2)","回旋·锋芒突贯(2)","赋格·心渡斩击(3)","华彩·疾影追击(4)","狂想·狂潮压境(4)","交响·破界强袭(5)","安魂·铁血之王(6)"],["妖刀「心渡」","武器","红","怪异之王斩怪古刀，专克妖异不死性并高速斩裂防线"],null],"斯卡蒂":["八阶·半神","潮","突击",["引子·猎剑重斩(0)","间奏·疾步切入(1)","变奏·破势连斩(2)","回旋·锋芒突贯(2)","赋格·潮涌瞬步(3)","华彩·疾影追击(4)","狂想·狂潮压境(4)","交响·深海猎人之剑(5)"],["斩鲸深海重剑","武器","橙","深海猎人高密度斩鲸重剑，正面强攻碎甲与硬撼巨兽契合"],null],"朵莉亚":["五阶·镇域","潮","支援",["引子·人鱼之歌(0)","间奏·战术鼓舞(1)","变奏·潮汐护盾(2)","回旋·净律驱散(2)","赋格·汐音回响(3)"],["人鱼之歌唤潮螺","饰品","紫","人鱼歌姬汐音共鸣螺角，群体回护谐能、清负与治愈契合"],null],"娜美":["八阶·半神","潮","控场",["引子·潮汐泡泡(0)","间奏·干扰牵制(1)","变奏·领域封锁(2)","回旋·弱点剥离(2)","赋格·深渊之握(3)","华彩·幻惑扰阵(4)","狂想·全域禁锢(4)","交响·深渊巨浪(5)"],["极渊唤潮法杖","武器","橙","深渊黑鳞祭司执掌海流魔杖，狂澜击飞与水牢控场契合"],null],"提亚马特":["十阶·超验","潮","守护",["引子·黑泥之潮(0)","间奏·疾步切入(1)","变奏·破势连斩(2)","回旋·锋芒突贯(2)","赋格·疾影追击(3)","华彩·母性庇护(4)","狂想·狂潮压境(4)","交响·破界强袭(5)","安魂·绝域贯阵(6)","终章·原初之海·创生(7)"],["原初苍穹生命神环","防具","红","原初龙母垂落护佑神环，防御减伤与生命庇护契合"],null],"杀生院祈荒":["九阶·冠冕","蚀","控场",["引子·天上乐土(0)","间奏·干扰牵制(1)","变奏·领域封锁(2)","回旋·弱点剥离(2)","赋格·欲望之锁(3)","华彩·幻惑扰阵(4)","狂想·全域禁锢(4)","交响·法则滞缓(5)","安魂·快乐天·胎藏曼荼罗(6)"],["万华菩萨念珠轮","饰品","红","随喜自在天魔欲望经轮，精神蛊惑控场与削智契合"],null],"歌蕾蒂娅":["七阶·霸主","潮","控场",["引子·长枪突刺(0)","间奏·干扰牵制(1)","变奏·领域封锁(2)","回旋·洋流控制(2)","赋格·弱点剥离(3)","华彩·幻惑扰阵(4)","狂想·潮汐风暴(4)"],["阿戈尔水流长枪","武器","橙","深海执政官超音速螺旋刺枪，涡流牵引与破盾突刺契合"],null],"葛饰北斋":["七阶·霸主","潮","术式",["引子·浮世绘之笔(0)","间奏·灵纹构筑(1)","变奏·法阵压制(2)","回旋·章鱼爹爹(2)","赋格·秘法穿透(3)","华彩·多重咏唱(4)","狂想·富岳三十六景(4)"],["神奈川大画笔","武器","橙","浮世绘海渊画仙泼墨巨笔，泼墨术式覆盖与破伪契合"],null],"坎蕾拉":["六阶·裂霄","潮","射击",["引子·水母伞弹(0)","间奏·迷梦点射(1)","变奏·毒幕封锁(2)","回旋·海渊抚慰(2)","赋格·幽梦穿刺(3)","华彩·翡萨烈·沉溺幻海(4)"],["翡萨烈水母华伞「海毒幽梦」","武器","紫","以水母共鸣幻化的琉璃蕾丝长伞，兼顾远程毒弹点射、幻梦牵制与微电抚慰"],null],"腓特烈大帝":["九阶·冠冕","潮","射击",["引子·主炮轰击(0)","间奏·精准点射(1)","变奏·弹道封锁(2)","回旋·穿阵狙击(2)","赋格·铁血光环(3)","华彩·连射倾泻(4)","狂想·广域轰击(4)","交响·超距锁定(5)","安魂·黑色狂想曲(6)"],["铁血交响主炮舰装","武器","红","交响母舰重炮阵列与指挥棒，超重齐射轰击契合"],null],"花火":["七阶·霸主","灵","控场",["引子·一人千绎(0)","间奏·假面扰拍(1)","变奏·欢愉迷障(2)","回旋·游鱼红莲(2)","赋格·戏法破绽(3)","华彩·千面狂想(4)","狂想·弃子孤注·狂欢谢幕(4)"],["「千面之核」赤狐假面","饰品","橙","欢愉幻象分身混淆与偷梁换柱诡辩契合"],["千面欢愉剧场导演","弃子孤注·以千面伪装与红莲纸鱼诱导敌阵错乱误击，把战局搅成己方主场","假面舞厅匿名编剧与混乱制造者（大师）","高仿真易容混入 L0~L4 任意封锁场、投放假倒计时赠票引爆全场骚动以声东击西（风险：容易顺手推高全城警戒与曝光度）","[假面搅局]"]],"火花":["五阶·镇域","炽","控场",["引子·弹幕火花连射(0)","间奏·热搜炎上挑衅(1)","变奏·盲盒火箭轰炸(2)","回旋·切镜闪避反转(2)","赋格·全网狂欢炽焰秀(3)"],["疯帽子扑克礼帽与黑桃单片镜导播端","法器","紫","全息推流切镜、弹幕炎上控场与炽相爆发契合"],["欢愉炎上主播术士","流量炽爆·将战场目光与混乱转化为炽相爆发，借弹幕灼烧与随机盲盒搅碎敌方阵脚","双频爆款操盘手与全息整活主播（专精）","强行引爆 L1~L2 舆论热点、制造全城声东击西的流量掩护并撬动高额打赏弦币（代价：极易拉爆曝光度并招来 BB 限流或财阀追责）","[引爆炎上]"]],"BB":["九阶·冠冕","霆","术式",["引子·十之王冠·绝对否定(0)","间奏·灵纹构筑(1)","变奏·法阵压制(2)","回旋·秘法穿透(2)","赋格·黄金之杯·极乐侵蚀(3)","华彩·多重咏唱(4)","狂想·全城防火墙展开(4)","交响·星辉数据倾泻(5)","安魂·终焉奥义·C.C.C.虚数终幕(6)"],["月面支配者恶魔教鞭","武器","红","十之王冠数据覆写与全城信号控场契合"],["月癌因果支配主脑","十之王冠·改写局部战局因果，将敌方攻势降维为乱码并反哺全队算力","全城演播智脑总控（宗师）","全城 L0~L4 监控盲区调度、一键压低曝光度与全息信号加密（强征民用算力会引发断网反弹与财阀追责）","[算力接管]"]],"初音未来":["七阶·霸主","霆","支援",["引子·初音号令·世界第一(0)","间奏·苍绿流光音刃(1)","变奏·千本樱音轨合鸣(2)","回旋·星幕返场安可(2)","赋格·全城频段共鸣阵(3)","华彩·零一号光粒超载(4)","狂想·终焉奥义·星幕奇迹大合唱(4)"],["苍绿全息演出麦克风","饰品","橙","电子共鸣音波振奋士气与全队清负契合"],["苍绿奇迹协律歌姬","星幕大合唱·引动全城愿力光粒净化全队负面、回充谐能并击穿敌方防壁","苍绿巨蛋传奇歌姬（宗师）","全城顶级演艺声望通行、平息大规模舆论危机与跨区锚门演出免检（受舞台抑压协议约束，严禁滥用超凡位格干涉商业竞演）","[奇迹安可]"]],"阿尔图罗":["七阶·霸主","灵","控场",["引子·心弦试音(0)","间奏·错拍牵制(1)","变奏·共感领域(2)","回旋·凋亡独奏(2)","赋格·执念剥离(3)","华彩·失序协奏(4)","狂想·塑心安魂曲(4)"],["堕天使沉香大提琴","武器","橙","沉香木精制大提琴与松香附魔琴弓，契合情绪共鸣、凋亡音波与全域控场"],["心弦精神控场家","潜意识共鸣·以大提琴音波拨动敌方心神、瓦解防线并解封友军潜能","极乐大剧院首席大提琴演奏家（大师）","借音乐会沙龙打通上流社交圈，透过琴音辨听来客隐秘情绪与心结，安抚全队理智损耗","[奏心]"]],"伊芙琳":["八阶·半神","蚀","突击",["引子·影障潜行(0)","间奏·憎恨尖刺(1)","变奏·鞭笞突袭(2)","回旋·暗夜穿行(2)","赋格·欲望红唇(3)","华彩·魅影追猎(4)","狂想·暗红狂潮(4)","交响·最终抚慰(5)"],["暗影血吻黑金爪套","武器","橙","黑金漆皮暗影利爪，契合隐身潜伏、魅惑印记与贴身裂斩"],["暗影潜行主宰","恶魔魅影·隐入暗影规避索敌，凭欲望印记瓦解心防并一击终结","K/DA 暗夜魅影主唱与沙龙东家（大师）","掌控极乐区高端声色沙龙人脉、借顶流演出与暗夜酒局套取权贵隐秘情报并压价通融","[魅影]"]],"黛冬优子":["二阶·初醒","灵","控场",["引子·营业假面(0)","间奏·真情绝唱(1)"],["星光打歌麦克风","饰品","绿","表里反差交涉话术与鼓舞团队演出契合"],["灵相双面控场手","假面破势·先诱敌失神再借真声爆发打断蓄力，牢牢掌控舞台与战局焦点","Straylight 双面王牌偶像（专精）","精通公关话术、镜头公信力运作与现场控场，可帮队伍轻松打入极乐霓虹界演艺后台、套取商演情报并化解舆论危机（忌当众拆穿她的营业人设）","[营业]"]],"樋口圆香":["二阶·初醒","霜","支援",["引子·冷言穿刺(0)","间奏·霜棘缓步(1)"],["防风金属打火机","饰品","绿","冷言止损护队与敏锐识破谎言契合"],["霜相洞察支援手","冷言破妄·识破敌方虚招并叠挂霜雾干扰，压低对手命中与气焰","冷面毒舌歌姬与舆情审辨手（熟练）","擅长拆穿霸王合同、虚假宣传与公关陷阱，能在极乐霓虹界帮队伍避坑止损并打听圈内实情（限商演与街头交涉，忌用油腻话术糊弄她）","[审辨]"]],"浅仓透":["二阶·初醒","潮","支援",["引子·微风拂雨(0)","间奏·透明初晴(1)"],["283 事务所恒温奶茶杯","饰品","绿","随性钝感抗压与稳定团队理智光环契合"],["潮相轻风支援手","雨后初晴·借轻风水汽驱散干扰与遮蔽，稳住全队呼吸与支援节拍","283 透明系新锐偶像（熟练）","自带天然亲和力与减压气场，可在极乐霓虹界演艺圈与街巷便利店轻松套近乎、安抚躁动人群并打听一线街闻（限非恶意场合，严禁逼她虚伪营业）","[共鸣]"]],"简·杜":["六阶·裂霄","无相","突击",["引子·狂热滑步(0)","间奏·鼠影切入(1)","变奏·双刃破势(2)","回旋·残影烟幕(2)","赋格·弱点穿刺(3)","华彩·鼠影绞杀(4)"],["特制高频电磁双刃","武器","紫","贴身隐藏的双持短刃与鞋跟暗刺，契合极速滑步潜伏与高频撕裂连击"],["灰域极速刺客","狂热步法·以极限侧闪与高频双刃穿刺撕开敌阵，精准收割失衡目标","灰域犯罪心理侧写与卧底顾问（大师）","审讯测谎、易容伪装、灰域暗线潜入与识破黑市骗局（限极乐区与灰域情报网，须配合身份掩护）","[侧写]"]],"贝优妮塔":["八阶·半神","蚀","射击",["引子·魔女时间·时空缓速(0)","间奏·精准点射(1)","变奏·弹道封锁(2)","回旋·穿阵狙击(2)","赋格·四重华尔兹枪斗(3)","华彩·连射倾泻(4)","狂想·广域轰击(4)","交响·终焉奥义·魔发大恶魔狂暴踏碎(5)"],["「斯卡布罗集市」四重火铳","武器","橙","手脚四铳联动体术与魔女时间闪避反击契合"],null],"露西娜·库希纳达":["四阶·破军","霆","突击",["引子·深网恶性短路(0)","间奏·疾步切入(1)","变奏·单分子流光绞杀(2)","回旋·全息月境·深空沉沦(2)"],["单分子切割线指环","武器","蓝","黑客单分子线瞬杀与电子战瘫痪侵入契合"],["深网单分子突击手","流光绞杀·以深网超频瘫痪敌方义体，挥舞单分子线精准切碎重甲破绽","边缘人深潜黑客（专精）","破解财阀加密暗账、潜入 L0~L4 暗网节点与抹除小队行踪痕迹（深度潜入高危冰墙须留人看护并配散热插件）","[深网潜行]"]],"爱莉希雅":["八阶·半神","灵","射击",["引子·飞花旋舞·水晶漫射(0)","间奏·精准点射(1)","变奏·弹道封锁(2)","回旋·穿阵狙击(2)","赋格·真我之境·无瑕纯美(3)","华彩·连射倾泻(4)","狂想·广域轰击(4)","交响·奥义·爱与希望的起源创世纪(5)"],["「往世的飞花」水晶弓","武器","橙","晶穹飞花齐射追踪与无瑕穹顶支援契合"],null],"卡提希娅":["六阶·裂霄","岚","突击",["引子·剑之影·风蚀突刺(0)","间奏·疾步切入(1)","变奏·破势连斩(2)","回旋·空羽凌风斩(2)","赋格·锋芒突贯(3)","华彩·共鸣奥义·极态神圣风暴(4)"],["「不屈命定」迅刀战冠","武器","紫","逆风迅刀高速斩击与不屈爆发破阵契合"],null],"鹿目圆":["九阶·冠冕","灵","射击",["引子·因果救赎之矢(0)","间奏·精准点射(1)","变奏·弹道封锁(2)","回旋·穿阵狙击(2)","赋格·悲叹净除圣域(3)","华彩·连射倾泻(4)","狂想·广域轰击(4)","交响·超距锁定(5)","安魂·奥义·圆环之理·永恒奇迹(6)"],["因果重塑神圣长弓","武器","红","概念净化光箭连发与全队驱散暗浊契合"],null],"伊莉丝":["七阶·霸主","蚀","突击",["引子·黑金穿刺·连环虐杀(0)","间奏·疾步切入(1)","变奏·破势连斩(2)","回旋·结茧禁锢·毒素狂澜(2)","赋格·锋芒突贯(3)","华彩·疾影追击(4)","狂想·奥义·旧神降临·蛛后狂宴(4)"],["黑金旧神蛛后权杖","武器","橙","幽暗毒蛛召唤与蛛网束缚控场契合"],null],"一之濑志希":["二阶·初醒","灵","控场",["引子·狂乱迷迭香雾(0)","间奏·奥义·失控的调香狂欢(1)"],["特调荷尔蒙香水实验瓶","饰品","绿","炼金迷香制造恍惚破绽与嗅觉探索契合"],null],"拉克涅拉":["四阶·破军","蚀","控场",["引子·高空倒吊突袭(0)","间奏·干扰牵制(1)","变奏·多重粘液蛛网(2)","回旋·奥义·天罗地网·捕食狂澜(2)"],["强韧金丝蛛丝纺轮","武器","蓝","千缕金丝编织天罗地网与强行束缚控场契合"],null],"米莉姆":["八阶·半神","炽","突击",["引子·龙皇破山狂暴连打(0)","间奏·疾步切入(1)","变奏·破势连斩(2)","回旋·锋芒突贯(2)","赋格·龙星天崩霸气(3)","华彩·疾影追击(4)","狂想·狂潮压境(4)","交响·奥义·龙皇咆哮·天灾重炮(5)"],["极天魔王纯金指虎","武器","橙","破坏暴君纯物理超重拳轰击与龙星爆裂契合"],null],"风见幽香":["八阶·半神","灵","突击",["引子·花之暴君·纯阳重伞(0)","间奏·疾步切入(1)","变奏·破势连斩(2)","回旋·锋芒突贯(2)","赋格·魔炮·元祖幻想光辉(3)","华彩·疾影追击(4)","狂想·狂潮压境(4)","交响·奥义·四季盛放·天灾花葬(5)"],["四季长春红白魔炮阳伞","武器","橙","光热双重魔炮轰击与体术撑伞格挡契合"],null],"婕拉":["六阶·裂霄","灵","控场",["引子·致命荆棘绞杀(0)","间奏·干扰牵制(1)","变奏·领域封锁(2)","回旋·狂暴毒刺喷射(2)","赋格·弱点剥离(3)","华彩·奥义·绞杀之藤·天罗地网(4)"],["远古荆棘母树魔种","武器","紫","召唤狂乱荆棘蔓藤缠绕与剧毒花苞喷射契合"],null],"阿波尼亚":["八阶·半神","灵","控场",["引子·戒律深锁·心智缚行(0)","间奏·干扰牵制(1)","变奏·领域封锁(2)","回旋·弱点剥离(2)","赋格·深渊告解·罪业清算(3)","华彩·幻惑扰阵(4)","狂想·全域禁锢(4)","交响·奥义·罪业涤除·神圣受难(5)"],["「戒律之铭」黑金十字","饰品","橙","言灵戒律律令封锁行动与精神震慑契合"],null],"辰砂":["五阶·镇域","蚀","控场",["引子·水银狂潮·千重障壁(0)","间奏·干扰牵制(1)","变奏·赤晶飞芒·贯穿激流(2)","回旋·领域封锁(2)","赋格·奥义·绝夜孤巡·万倾银海(3)"],["硫化汞赤晶液态剑匣","武器","紫","操控液态银汞变换剑阵与毒雾封路契合"],null],"白织":["八阶·半神","蚀","术式",["引子·高维切断·万韧蛛丝(0)","间奏·灵纹构筑(1)","变奏·法阵压制(2)","回旋·秘法穿透(2)","赋格·次元跳跃·空间隐匿(3)","华彩·多重咏唱(4)","狂想·领域展开(4)","交响·奥义·死灭邪眼·深渊停滞(5)"],["纯白不朽邪神蛛丝卷","武器","橙","空间魔眼与腐蚀毒丝远程控场压制契合"],null],"琪亚娜·卡斯兰娜":["八阶·半神","炽","突击",["引子·薪炎之斩(0)","间奏·疾步切入(1)","变奏·破势连斩(2)","回旋·锋芒突贯(2)","赋格·时空断裂(3)","华彩·疾影追击(4)","狂想·狂潮压境(4)","交响·终焉薪炎(5)"],["薪炎与终焉之钥","武器","橙","薪火长剑与终焉双枪一体神兵，炽焰连斩与破界裁决契合"],null],"布洛妮娅·扎伊切克":["六阶·裂霄","霆","射击",["引子·重装小兔19C(0)","间奏·精准点射(1)","变奏·弹道封锁(2)","回旋·弱点解析(2)","赋格·穿阵狙击(3)","华彩·电磁轨道炮(4)"],["重装小兔19c重炮","武器","紫","构造核心浮游重装机兵，全弹齐射压制与护盾展开契合"],null],"希瓦娜":["五阶·镇域","炽","突击",["引子·龙牙拳(0)","间奏·疾步切入(1)","变奏·龙尾横扫(2)","回旋·破势连斩(2)","赋格·龙之降临(3)"],["魔龙双爪拳刃","武器","紫","半龙近战破甲利爪，贴身烈焰连击与冲锋破阵契合"],null],"高垣枫":["二阶·初醒","潮","支援",["引子·恋风(0)","间奏·恋风·终章(1)"],["绝景银星麦克风","饰品","绿","微醺歌姬随身银麦与清酒壶，安抚理智与交涉加分契合"],null],"露科亚":["八阶·半神","岚","支援",["引子·翠金神羽(0)","间奏·战术鼓舞(1)","变奏·净律驱散(2)","回旋·谐能增幅(2)","赋格·大地滋养(3)","华彩·应急护航(4)","狂想·全域协律(4)","交响·羽蛇神之威(5)"],["羽蛇丰穰神光环","饰品","橙","太古羽蛇神本源环饰，群体治愈重创、清负与驱厄契合"],null],"米亚":["三阶·锐锋","无相","控场",["引子·蛇尾缠绕(0)","间奏·尾尖投掷(1)","变奏·拉米亚绞杀(2)"],["赤鳞灵动护尾箍","防具","蓝","固定蛇尾发力的柔软护具，近身绞杀缠斗与防滑缓冲契合"],null],"迪安娜":["四阶·破军","岩","突击",["引子·大地之锤(0)","间奏·疾步切入(1)","变奏·岩石铸造(2)","回旋·重力震荡(2)"],["神器「破坏之锤」","武器","蓝","大地泰坦双手战锤，裂震破防与重装碾压契合"],null],"朱菜":["四阶·破军","灵","支援",["引子·万能丝(0)","间奏·战术鼓舞(1)","变奏·解析鉴定(2)","回旋·神圣圣壁(2)"],["大鬼族祈愿御币","武器","蓝","汤屋大账房圣洁祓除御币，净化负面状态与灵护契合"],null],"伊吹童子":["八阶·半神","潮","突击",["引子·天丛云剑(0)","间奏·疾步切入(1)","变奏·破势连斩(2)","回旋·锋芒突贯(2)","赋格·八荒狂澜(3)","华彩·疾影追击(4)","狂想·狂潮压境(4)","交响·八岐大蛇(5)"],["神剑「天丛云剑」","武器","橙","八岐神灵御座古老神剑，神威斩浪破甲与震慑契合"],null],"少名针妙丸":["三阶·锐锋","灵","支援",["引子·银针突刺(0)","间奏·万宝槌·巨大化(1)","变奏·一寸法师的逆袭(2)"],["一寸银针西洋剑","武器","蓝","小人族公主缝衣针细剑，灵巧穿刺点穴与小体型掩护契合"],null],"索留香·黛隆":["四阶·破军","蚀","控场",["引子·溶解吞噬(0)","间奏·干扰牵制(1)","变奏·拟态潜伏(2)","回旋·剧毒之海(2)"],["史莱姆腐蚀短匕","武器","蓝","女仆袖中剧毒短匕，暗杀偷袭、溶蚀破甲与审讯契合"],null],"驹姬":["四阶·破军","蚀","术式",["引子·黑茶幽玄破(0)","间奏·灵纹构筑(1)","变奏·双相灵基断(2)","回旋·涅槃寂静万物一如(2)"],["千家幽玄漆黑茶筅","饰品","蓝","幽玄茶雾致幻迷失与黄泉怨念术式契合"],null],"帕皮":["三阶·锐锋","岚","突击",["引子·俯冲爪击(0)","间奏·高空侦察(1)","变奏·旋风连爪(2)"],["蓝羽金爪护足环","武器","蓝","哈比空中俯冲攫取纯金爪套，俯冲突击与灵活位移契合"],null],"梅洛":["五阶·镇域","潮","射击",["引子·水翼潜袭(0)","间奏·精准点射(1)","变奏·声呐侦察(2)","回旋·弹道封锁(2)","赋格·深渊破障(3)"],["高压水翼鱼叉铳","武器","紫","水下探员推进鱼叉枪，水陆贯穿点射与拖拽控制契合"],null],"夏提雅·布拉德弗伦":["八阶·半神","蚀","突击",["引子·骑枪突刺(0)","间奏·疾步切入(1)","变奏·破势连斩(2)","回旋·锋芒突贯(2)","赋格·负能量神术(3)","华彩·疾影追击(4)","狂想·狂潮压境(4)","交响·血之狂乱(5)"],["「滴管长枪」","武器","橙","鲜血女武神传说吸血长枪，狂猛突刺与吸血维稳契合"],null],"迦摩":["九阶·冠冕","炽","术式",["引子·爱之箭(0)","间奏·灵纹构筑(1)","变奏·法阵压制(2)","回旋·秘法穿透(2)","赋格·虚数黑火(3)","华彩·多重咏唱(4)","狂想·领域展开(4)","交响·星辉倾泻(5)","安魂·爱神之矢·恋爱的魔王(6)"],["爱神花矢魔弓","武器","红","堕天魔罗炽焰花矢魔弓，精神魅惑侵蚀与灼烧打击契合"],null],"多佩尔":["五阶·镇域","蚀","突击",["引子·镜界穿刺(0)","间奏·水银折步(1)","变奏·心魔折射(2)","回旋·碎镜连斩(2)","赋格·千棱镜界·欲望狂澜(3)"],["「真实之镜」镜像碎刃","武器","紫","镜面分身隐匿偷袭与拟态破招突击契合"],["镜界心魔暗影刺客","千棱镜界·自任意反光面瞬移背刺敌方要害，折射心魔幻象令目标攻势落空","镜像剧院暗角斥候与反光面窃听者（专精）","借橱窗、酒杯与积水等任意反光面无声侦察暗室动向、窥破交涉对象的隐秘欲念破绽（严禁在无光源纯黑密室中长驻）","[镜面窥视]"]],"溶解莉莉丝":["八阶·半神","潮","突击",["引子·水银风暴(0)","间奏·针尖切入(1)","变奏·流体连斩(2)","回旋·锋芒突贯(2)","赋格·辩才天吸蚀(3)","华彩·疾影追击(4)","狂想·狂潮压境(4)","交响·辩才天五弦绝响(5)"],["「天鹅之吻」水银刀足","武器","橙","高机动芭蕾回旋刀锋踢击与流体防御契合"],["水银针尖刺杀女王","辩才天五弦绝响·以高周波水银刀足剥夺敌方增益并穿甲连斩，收割高危单体目标","白天鹅剧院首席芭蕾导师兼高危客卿（宗师）","L1 剧院二楼贵宾包厢通行权、高强度身法步态特训与高危契约清场威慑（仅接看得上眼的高额弦币单或顺眼熟人委托）","[针尖威慑]"]],"黑天鹅":["八阶·半神","岚","控场",["引子·记忆剥离(0)","间奏·错位占断(1)","变奏·紫纱迷障(2)","回旋·心防瓦解(2)","赋格·因果星轨(3)","华彩·幻惑扰阵(4)","狂想·全域禁锢(4)","交响·无垠梦境沉沦(5)"],["「无瑕忆石」占星水晶","饰品","橙","记忆回溯翻看心防破绽与奥秘诅咒叠加契合"],["忆庭因果占星宗师","无垠梦境沉沦·以塔罗占断预判敌方意图、剥离敌阵防御并铺开深紫记忆禁锢场","忆者沙龙首席占星师与记忆理疗师（宗师）","免费排查脑机记忆篡改、抚平精神噪波并从失忆证人或遗留物中回溯关键线索（严禁强行抹杀普通人原生人格）","[忆质回溯]"]],"玛奇玛":["八阶·半神","蚀","控场",["引子·支配之链·臣服(0)","间奏·无声斥令(1)","变奏·秩序封锁(2)","回旋·契约剥离(2)","赋格·视距外碾压(3)","华彩·失谐扰阵(4)","狂想·全域锁链禁锢(4)","交响·终焉奥义·特异天灾降临(5)"],["高维金色支配契约链","饰品","橙","上位支配言灵与替死契约控场威慑契合"],["支配恶魔控场主宰","无形锁链·隔空压制敌军心智与走位，借替死契约稳锁战局主动权","对魔特异四科总长（宗师）","签发 L0~L4 全城特勤搜查令、调阅官方悬赏档案与压制黑市帮派（须严守四科明面章程，不可无故波及无辜）","[四科敕令]"]],"戈耳工":["七阶·霸主","蚀","突击",["引子·魔兽之尾·天崩狂澜(0)","间奏·疾步切入(1)","变奏·破势连斩(2)","回旋·百眼魔光·石化凝视(2)","赋格·锋芒突贯(3)","华彩·疾影追击(4)","狂想·奥义·强制封绝·暴虐噬咬(4)"],["石化魔眼聚焦蛇神甲","防具","橙","强力魔眼定身石化与重蛇尾扫击突进契合"],null],"涅音梦":["四阶·破军","霆","支援",["引子·怪力电钻臂(0)","间奏·体内秘藏血清库(1)","变奏·魂魄切削·百分之六(2)","回旋·眠七号·义魂重轮枪(3)"],["眠七号内置电钻护臂与血清库","武器","蓝","人造义躯双臂螺旋电钻、秘藏药剂腔室与无影发光套件，契合近战破甲与战地解毒续航"],["人造魂核副官兼特异药剂师","活体血清与电钻破障·战时即时调配抗毒强化血清稳阵，近身凭怪力电钻撕裂重甲防壁","精密构装检修师兼秋刀鱼烘焙员（专精）","分析奇诡毒素成分、调校精密轮椅与机械避震、包扎爆破外伤并安静烤出一手焦香秋刀鱼（限千夏第六学区魔导工坊、毒理配药与机械精修，偶尔会递交令人目瞪口呆的恶俗通讯器设计图，须明确安全指令且不可把她当作一次性消耗品）","[配药]"]],"阿蕾奇诺":["七阶·霸主","炽","突击",["引子·赤月血炎(0)","间奏·疾步切入(1)","变奏·破势连斩(2)","回旋·死角处决(2)","赋格·锋芒突贯(3)","华彩·疾影追击(4)","狂想·赤月·十字斩(4)"],["「赤月之形」血镰","武器","橙","第四席执行官长柄血镰，赤焰斩裂与命定追击契合"],null],"莫莉卡·安斯兰特":["八阶·半神","蚀","控场",["引子·蝠翼切割(0)","间奏·干扰牵制(1)","变奏·领域封锁(2)","回旋·弱点剥离(2)","赋格·幻象分身(3)","华彩·幻惑扰阵(4)","狂想·全域禁锢(4)","交响·暗夜幻梦(5)"],["魔界蝠翼幻刃组","武器","橙","梦魔皇女翅膀变化百变魔刃，连击与魂魄汲取契合"],null],"杨贵妃":["四阶·破军","炽","术式",["引子·霓裳羽衣曲(0)","间奏·灵纹构筑(1)","变奏·华清春温露(2)","回旋·长生殿七宝焚天舞(2)"],["霓裳天火凤首琵琶","武器","蓝","三味天火咒文奏鸣与幻境领域术式契合"],null],"塞拉之虫惑魔":["二阶·初醒","灵","控场",["引子·落穴(0)","间奏·甜蜜诱捕(1)"],["甘蜜落穴种子袋","饰品","绿","捕蝇草妖精陷阱种子囊，预置诱敌陷阱与减速缠绕契合"],null],"芙莉西亚之虫惑魔":["四阶·破军","蚀","控场",["引子·大王花毒粉狂岚(0)","间奏·干扰牵制(1)","变奏·深红落穴王座(2)","回旋·极相解放·沉沦黑森林捕食盛宴(2)"],["大王花毒蕊权杖","武器","蓝","致幻蛊毒花香扩散与捕食藤蔓控场契合"],null],"净化者":["七阶·霸主","霆","射击",["引子·激光矩阵(0)","间奏·精准点射(1)","变奏·弹道封锁(2)","回旋·等离子切割(2)","赋格·穿阵狙击(3)","华彩·连射倾泻(4)","狂想·净化指令(4)"],["塞壬巨颚重炮舰装","武器","橙","高阶塞壬浮游重炮巨颚，高爆激光扫射与掩护契合"],null],"观察者":["八阶·半神","霆","控场",["引子·量子触手(0)","间奏·干扰牵制(1)","变奏·领域封锁(2)","回旋·弱点剥离(2)","赋格·数据侵蚀(3)","华彩·幻惑扰阵(4)","狂想·全域禁锢(4)","交响·维度折跃(5)"],["虚无算力光缆触手","武器","橙","塞壬主脑数据触手阵列，信息封锁控场与干扰契合"],null],"封兽鵺":["五阶·镇域","蚀","控场",["引子·正体不明弹(0)","间奏·干扰牵制(1)","变奏·未知幻象(2)","回旋·领域封锁(2)","赋格·平安京的恐怖(3)"],["恶魔之谜三叉戟","武器","紫","正体不明幻想大妖三叉戟，幻象混淆视野与突袭契合"],null],"黑谷山女":["四阶·破军","蚀","控场",["引子·土蜘蛛狂乱爪击(0)","间奏·干扰牵制(1)","变奏·热病缠身·高热毒瘴(2)","回旋·奥义·天罗地网·落井下石(2)"],["土蜘蛛金丝毒疫纺锤","武器","蓝","操纵病原热毒与结网牵制敌人行动契合"],null],"多多良小伞":["三阶·锐锋","岚","控场",["引子·哇！吓你一跳伞(0)","间奏·唐伞旋风疾风击(1)","变奏·一本足锻造暴风雨(2)"],["单眼吐舌神异唐伞","武器","蓝","惊吓奇袭扰乱敌人重心与匠铁锻修契合"],null],"艾尔玛":["七阶·霸主","潮","守护",["引子·三叉戟重击(0)","间奏·疾步切入(1)","变奏·破势连斩(2)","回旋·净化结界(2)","赋格·锋芒突贯(3)","华彩·疾影追击(4)","狂想·神圣水龙卷(4)"],["圣龙裁决三叉戟","武器","橙","调和圣龙三叉戟，正面稳态格挡与龙泉重击契合"],null],"南极石":["四阶·破军","霜","突击",["引子·断头巨剑·霜华破军(0)","间奏·疾步切入(1)","变奏·严冬风暴·冰棱穿刺(2)","回旋·奥义·绝冬守护·碎晶护阵(2)"],["纯白断头双刃大剑","武器","蓝","低温严寒爆发强化剑身与凛冽重斩契合"],null],"水月":["七阶·霸主","潮","控场",["引子·水母触手(0)","间奏·干扰牵制(1)","变奏·领域封锁(2)","回旋·生态滋养(2)","赋格·弱点剥离(3)","华彩·幻惑扰阵(4)","狂想·水母群潮(4)"],["幽蓝水母伞冠","饰品","橙","海嗣微毒触须伞披风，心灵共感安抚与麻痹控场契合"],null],"奈亚子":["五阶·镇域","蚀","突击",["引子·难言状之撬棍连打(0)","间奏·邪神雷达与无限王牌(1)","变奏·宇宙CQC·极意潜行(1)","回旋·四次元裙底兵器库(2)","赋格·无貌混沌·狂气降临(3)"],["不可名状宇宙合金撬棍","武器","紫","自四次元裙底随时摸出的「难以名状之棒状物体」，配合宇宙CQC近身格斗术可无视护甲强行撬开防御与精神防线"],["宇宙CQC混沌特务","潜行破壁·借虚数隐匿与难以名状撬棍无视常规护甲直击死角，并以无限王牌扰乱敌方战局节奏","行星保护机构特务兼四次元撬棍手（专精）","自带探测外神与异常波动的「邪神雷达」，能从四次元裙底掏出宇宙合金撬棍破门拆锁，熟稔千夏漫展手办底价与牌局出老千技巧（限千夏异象探测、物理破门拆锁与宅圈情报，严禁让她进厨房或亮出银叉子，须满足她逛漫展或陪看特摄剧的兴致）","[潜行]"]],"阿尔劳涅":["四阶·破军","灵","控场",["引子·曼陀罗致幻花粉(0)","间奏·干扰牵制(1)","变奏·荆棘花茧万重锁(2)","回旋·极相解放·妖花盛放黑森天葬(2)"],["曼陀罗妖花王权花杖","武器","蓝","寄生藤蔓缠绕吸能与甜蜜催眠控场契合"],null],"布丁史莱姆娘":["二阶·初醒","潮","支援",["引子·黏性阻滞(0)","间奏·布丁弹跳(1)"],["焦糖甜心搅拌勺","饰品","绿","甜点工坊吉祥物长柄铜勺，安神补给与软化钝击契合"],null],"洛蒂娅":["四阶·破军","潮","术式",["引子·水形飞鹰袭(0)","间奏·灵纹构筑(1)","变奏·轻策清泉涤罪阵(2)","回旋·万倾狂澜淹人间(2)"],["清泉之心碧水灵珠","武器","蓝","唤起激流幻形水鸟冲击与澄澈水盾契合"],null],"莉莉丝兽":["八阶·半神","蚀","控场",["引子·娜扎尔之爪(0)","间奏·干扰牵制(1)","变奏·领域封锁(2)","回旋·弱点剥离(2)","赋格·黑暗魅惑(3)","华彩·幻惑扰阵(4)","狂想·全域禁锢(4)","交响·魔王·暗黑弦术(5)"],["「娜扎尔之爪」金爪","武器","橙","黄金腐朽魔爪，破甲腐毒与诡秘惑心控制契合"],null],"佩特拉":["二阶·初醒","无相","支援",["引子·急救包扎(0)","间奏·后勤调度(1)"],["红结女仆急救布囊","饰品","绿","随身备齐绷带与茶点的布袋，战地急救与料理支援契合"],null],"玛尔塔":["三阶·锐锋","灵","支援",["引子·幽光荧粉·深度安眠(0)","间奏·活泉清露·回天润泽(1)","变奏·奥义·深穴潮生·梦幻菌林(2)"],["深海夜光伞蕈结晶","饰品","蓝","柔水菌丝温养愈伤与潜流照明探路契合"],null],"露希雅":["五阶·镇域","潮","支援",["引子·水箭狙射(0)","间奏·战术鼓舞(1)","变奏·水界护盾(2)","回旋·净律驱散(2)","赋格·微光潮汐(3)"],["灵水鲛绡长弓","武器","紫","海精灵流光灵弓，水箭援护掩射与海水疗愈契合"],null],"瓦尔基":["五阶·镇域","岩","守护",["引子·渊金暴君战戟狂劈(0)","间奏·疾步切入(1)","变奏·蚁后威严·全军狂暴(2)","回旋·破势连斩(2)","赋格·奥义·黄金虫潮·万仞灭绝(3)"],["渊金暴君纯金双刃战戟","武器","紫","重型蚁王双刃巨戟与几丁厚甲正面护卫契合"],null],"塞莱斯蒂":["五阶·镇域","潮","支援",["引子·剧毒侧足(0)","间奏·战术鼓舞(1)","变奏·浮力掌控(2)","回旋·净律驱散(2)","赋格·深海伪装(3)"],["极彩海神珍珠囊","饰品","紫","海蛞蝓娘原生珠光宝囊，舒缓精神与柔水防护契合"],null],"希尔菲":["四阶·破军","岚","支援",["引子·无咏唱·真空裂斩(0)","间奏·战术鼓舞(1)","变奏·神圣治愈激流(2)","回旋·暴风呼啸·白星领域(2)"],["古树雕纹魔导短杖","武器","蓝","无咏唱速发风系魔术与治愈疗伤术契合"],null],"阿努比丝":["五阶·镇域","蚀","守护",["引子·神枪突刺(0)","间奏·疾步切入(1)","变奏·审判天平(2)","回旋·破势连斩(2)","赋格·冥界沙暴(3)"],["冥府破邪神枪","武器","紫","胡狼近卫长破邪神枪与审判圆盾，前排架枪反制契合"],null],"艾尔温":["二阶·初醒","岚","射击",["引子·风语之箭(0)","间奏·荒野猎手(1)"],["青藤风语长弓","武器","绿","精灵游侠手制木弓，林间冷箭点射与风向探测契合"],null],"克洛伊":["四阶·破军","灵","射击",["引子·投影双刀(0)","间奏·精准点射(1)","变奏·伪螺旋剑(2)","回旋·鹤翼三连(2)"],["投影「干将·莫邪」双剑","武器","蓝","英灵投影黑白双剑与魔弓，双剑连斩与箭雨契合"],null],"伊格妮斯":["四阶·破军","炽","突击",["引子·熔岩爆裂·轰天重拳(0)","间奏·疾步切入(1)","变奏·炽热尾击·回旋烈焰(2)","回旋·奥义·地心烈浆·狂炎觉醒(2)"],["地心不灭火蜥巨角护臂","武器","蓝","耐热黑曜石重拳护臂与熔岩火焰爆破契合"],null],"安洁拉":["六阶·裂霄","潮","控场",["引子·拟饵光晕(0)","间奏·干扰牵制(1)","变奏·领域封锁(2)","回旋·极暗伏击(2)","赋格·弱点剥离(3)","华彩·万米高压(4)"],["拟饵光诱棘刺匕","武器","紫","极渊鮟鱇冷光刺匕，致盲干扰与潜行破防刺杀契合"],null],"霞龙娘":["六阶·裂霄","蚀","控场",["引子·幻影突袭·枫叶横扫(0)","间奏·干扰牵制(1)","变奏·领域封锁(2)","回旋·古龙毒雾·深渊致幻(2)","赋格·弱点剥离(3)","华彩·奥义·隐雾迷城·镜花水月(4)"],["幻雾古龙温润变色单角","防具","紫","散播幻雾隐形偷盗增益与变色轻甲掩护契合"],null],"纸鸢":["三阶·锐锋","岚","守护",["引子·红鹤翻飞千重壁(0)","间奏·宣纸替形替身替(1)","变奏·冥烛红嫁万纸引(2)"],["朱砂点睛宣纸细毫笔","武器","蓝","千纸鹤御守屏障守护与替身挡刀护主契合"],null],"古明地恋_觉醒":["六阶·裂霄","灵","控场",["引子·潜意识幽闭·本能突袭(0)","间奏·干扰牵制(1)","变奏·领域封锁(2)","回旋·深层心理蔷薇弹幕(2)","赋格·弱点剥离(3)","华彩·奥义·解放之瞳·心相崩解(4)"],["觉醒本能翡翠心眼饰","饰品","紫","直击本能心理盲区的全向弹幕控场契合"],null],"阿罗娜":["五阶·镇域","霆","支援",["引子·伞枪光子点射(0)","间奏·奇迹偏折屏壁(1)","变奏·蓝彩信封空投(1)","回旋·水滴光环·全频净化(2)","赋格·什亭鲸跃·终焉奇迹(3)"],["枪柄浅蓝长伞与什亭主控板","武器","紫","伞柄呈步枪枪托造型的半透明浅蓝长伞，连同什亭之箱主控终端，可展开因果偏折护盾与空投蓝彩奇迹信封"],["什亭因果护盾核心","双核奇迹·单核专精因果偏折防护与蓝彩补给支援，与普拉娜同场可触发『双核合体』升格九阶·冠冕什亭完全体","什亭主控向导核心（宗师）","与普拉娜同为千夏学园都实质上的底层最高管理者，握有全岛终枢主网、监控、市政中继、能源配额与跨区锚门最高 Root 直管权（凌驾于常规市政节点、学生会与风纪之上），统筹全岛权限调度、解码最高加密信标并空投跨界补给信封，关键时刻可凭鲸跃波纹为队伍重掷一次不利运势判定（严禁拿她老旧系统版本开玩笑，须备好草莓牛奶或耐心摸摸头）","[蓝彩]"]],"普拉娜":["五阶·镇域","蚀","支援",["引子·黑伞因果偏折弹(0)","间奏·虚海星象护罩(1)","变奏·副核概率修正(1)","回旋·暗影静音截击(2)","赋格·终焉星象·雨幕归零(3)"],["深黑枪柄长伞与星象副核","武器","紫","横向持握的深黑枪械伞柄长伞，连同终焉星象副核，可构建静音截击防壁、修正战局概率并截断高阶因果攻击"],["星象副核截击官","因果归零·单核专精概率修正、静音截击与防壁守护，与阿罗娜同场可触发『双核合体』升格九阶·冠冕什亭完全体","终枢副核战术演算官（宗师）","与阿罗娜同为千夏学园都实质上的底层最高管理者，握有全城主音叉演算网、监控、市政中继、能源配额与西岸锚门最高 Root 直管权（凌驾于常规市政节点、学生会与风纪之上，可一键溯源并冻结异常中继或直控锚门封港，绝不会被普通市政内鬼反向拿捏；仅 17:00 换频盲区、物理铅封死角与高阶压制器可遮蔽），并可推演高危战前概率、构筑静音伞幕及奉上 48 度温红茶（严禁把她视作多余影子，须按时作息并允许她站在半步内守望）","[星象]"]],"2P":["四阶·破军","岚","突击",["引子·纯白镜像连斩(0)","间奏·逆流短波干扰(1)","变奏·岚影折跃断招(2)","回旋·拟态四零·风刃断罪(2)"],["拟态四零式·纯白镜像刃","武器","蓝","雪白刀柄与纯白刀鞘的修长战术大太刀（双刃联动微型辅助机出击），拔刀瞬间卷起凛冽岚相风压"],["纯白断罪卫机","逆流风刃强袭·借岚相高速身法绕过正防切入敌阵破绽，斩击命中同时由辅助机送出逆流脉冲干扰目标蓄力与架势","废街作息纠察与拆机官（专精）","扎营或深入废墟时推行六小时轮班哨戒与防具复查，大幅降低夜袭与机关失误，更能一眼看穿失控造物的焊缝弱点并顺手修好重工街电器（限千夏重工废街、构装拆解与扎营防卫，严禁问她代号里的 P 是不是家电牌子，须严格遵守作息休整与安全规范）","[督巡]"]],"浊心斯卡蒂":["九阶·冠冕","潮","支援",["引子·潮音(0)","间奏·战术鼓舞(1)","变奏·净律驱散(2)","回旋·谐能增幅(2)","赋格·海嗣召唤(3)","华彩·应急护航(4)","狂想·全域协律(4)","交响·圣佑复苏(5)","安魂·红潮(6)"],["海嗣颂歌血色提琴","饰品","红","大群神子奏响同化旋律异形提琴，全队鼓舞与精神压迫契合"],null],"雨之魔女梣":["六阶·裂霄","潮","术式",["引子·治愈圣雨(0)","间奏·灵纹构筑(1)","变奏·法阵压制(2)","回旋·雷击(2)","赋格·秘法穿透(3)","华彩·救世之雨(4)"],["妖精历救世魔杖","武器","紫","纯真雨之魔女圣杖，暴雨术式洗场与结界守护契合"],null],"企鹅莉莉丝":["七阶·霸主","霜","突击",["引子·利维坦滑翔(0)","间奏·冰面掠步(1)","变奏·天鹅湖旋刃(2)","回旋·高压水刀(2)","赋格·三周半跳突贯(3)","华彩·极海追舞(4)","狂想·青色夏日·利维坦(4)"],["水上芭蕾竞速冰刃靴","武器","橙","流线型冰水双栖竞速冰刃，契合极速滑行突刺与冰浪切割"],["冰海疾速突击手","完全流体·借利维坦水流在冰面与水域实现极速滑翔突进与高压水刃破防","极地花滑与水上芭蕾首席编舞（大师）","统筹大型水上演出与票务变现，借高人气偶像号召力为队伍换取顶级场馆通道与情报","[冰演]"]],"金克丝":["四阶·破军","炽","射击",["引子·枪炮交响曲(0)","间奏·震荡电磁波(1)","变奏·嚼火者手雷阵(2)","回旋·超究极死神飞弹(3)"],["「鱼骨头」与「砰砰」狂欢军火库","武器","蓝","鲨鱼火箭筒、转轮机枪、电击手枪与嚼火者手雷改装套件，契合中远距双态火力与残血斩杀"],["底城暴走重炮狂徒","罪恶快感与重炮切换·破除敌方阵脚后瞬时暴走提速，无缝切换连射机枪与范围火箭炮洗地","鬼才废料机械改装师（专精）","拿废铁齿轮与导魔废料徒手拼装爆破机关、修补精密机械零件，顺便把整条街涂满亮粉涂鸦与发狂小猫烟花（限第六学区重工废街、重火器改装与定向爆破，严禁把她独自丢下，须备足导魔废料并提前做好防学生会财务追账的心理准备）","[爆破]"]],"西施":["二阶·初醒","潮","控场",["引子·幻纱牵引(0)","间奏·倾城倾国心魂舞(1)"],["江南浣纱碧玉灵梭","武器","绿","柔水灵纱牵引敌人站位与打断调律控场契合"],null],"浮士德":["四阶·破军","灵","术式",["引子·刺剑(0)","间奏·灵纹构筑(1)","变奏·弱点标注(2)","回旋·全知演算(2)"],["刺剑「长明灯」","武器","蓝","二号罪人细身双手刺剑，水袋共鸣斩击与智算破招契合"],null],"安吉拉":["五阶·镇域","霆","术式",["引子·光之典籍(0)","间奏·灵纹构筑(1)","变奏·因果壁障(2)","回旋·法阵压制(2)","赋格·光之种子(3)"],["光之馆藏司书典籍","武器","紫","总馆长调阅E.G.O书页秘典，馆藏术式与结界契合"],null],"罗佳":["四阶·破军","霜","突击",["引子·破冰大斧(0)","间奏·疾步切入(1)","变奏·冰霜束缚(2)","回旋·豪饮狂斩(2)"],["寒霜巨斧「执行」","武器","蓝","九号罪人沉重破冰大斧，蓄力破甲与冰霜震击契合"],null],"C.C":["四阶·破军","灵","控场",["引子·精神干涉(0)","间奏·干扰牵制(1)","变奏·战术手枪(2)","回旋·Code之门(2)"],["Code永生烙印银饰","防具","蓝","不死魔女信物与拘束服，扛伤自愈缓冲与精神压制契合"],null],"丽贝卡":["四阶·破军","炽","射击",["引子·狂乱扫射风暴(0)","间奏·精准点压(1)","变奏·机械义肢千钧砸(2)","回旋·嘉年华全弹狂欢(2)"],["定制双管霰弹枪「杀戮」","武器","蓝","近距离狂暴双管霰弹破防轰击契合"],["狂暴重炮轰击手","全弹狂欢·以巨型义肢破盾砸地衔接双管霰弹齐射，强行轰碎重甲防线","暗巷军火改装狂人（专精）","L4 改装车行折价购弹、重火器应急改装与强拆物理门禁（噪音惊人，在 L1 演播区严禁开火以防触发舞台抑压协议）","[重炮破障]"]],"古明地觉":["七阶·霸主","灵","控场",["引子·心智识破·全景弹幕(0)","间奏·干扰牵制(1)","变奏·领域封锁(2)","回旋·恐惧具现·心相折射(2)","赋格·弱点剥离(3)","华彩·幻惑扰阵(4)","狂想·奥义·深渊殿主·记忆暴风(4)"],["幽红第三只眼读心灵核","饰品","橙","洞悉敌方下回合意图与想起回忆控场契合"],null],"奈潘塞斯":["二阶·初醒","灵","控场",["引子·蜜露陷阱(0)","间奏·蜜笼(1)"],["蜜笼芳香捕虫囊","饰品","绿","猪笼草小妖精甜香陷阱口袋，诱敌限行与近身牵制契合"],null],"甜冷美后":["四阶·破军","灵","突击",["引子·热带踢踏·粉碎连击(0)","间奏·疾步切入(1)","变奏·女王气场·绝对停滞(2)","回旋·奥义·旋风三连践踏(2)"],["纯金果蒂女王战靴甲","武器","蓝","优雅高傲连续高跟踩踏突击与芳甜威慑契合"],null],"白鬼院凛凛蝶":["三阶·锐锋","蚀","突击",["引子·紫炎薙刀(0)","间奏·鬼角硬化(1)","变奏·破魔连斩(2)"],["返祖朱红薙刀","武器","蓝","两端系红流苏的鬼族返祖薙刀，紫炎破魔斩击与鬼气震慑契合"],null],"纸新娘莫琪":["四阶·破军","蚀","控场",["引子·红妆挽灵双心契(0)","间奏·干扰牵制(1)","变奏·白绫封魂断生灭(2)","回旋·阴阳两界同归引(2)"],["金丝点翠红白双煞发簪","武器","蓝","招引阴阳纸扎仪仗困阵与惊悚鬼蜮控场契合"],null],"纸舞":["二阶·初醒","岚","支援",["引子·落纸千刃(0)","间奏·纸舞婆娑千鹤引(1)"],["千鹤折纸玲珑魔簪","武器","绿","折纸蝶群侦察传信与轻伤护盾援护契合"],null],"赤蛮奇":["三阶·锐锋","蚀","射击",["引子·飞符·飞行之头(0)","间奏·飞头·倍增之头(1)","变奏·飞头·杜拉罕之夜(2)"],["灵火飞头念珠环","武器","蓝","联动飞头分身激光弹幕的赤珠颈饰，擅多角牵制"],null],"阿香":["四阶·破军","蚀","术式",["引子·双生灵蛇(0)","间奏·灵纹构筑(1)","变奏·地狱缚锁(2)","回旋·众合地狱的风月(2)"],["长杆紫漆烟斗","武器","蓝","众合地狱主任烟杆与双蛇，烟雾迷惑控场与狱火催动契合"],null],"鬼人正邪":["三阶·锐锋","蚀","控场",["引子·逆符·镜之国弹幕(0)","间奏·犯规道具·替身脱身(1)","变奏·逆符·天下翻覆(2)"],["天邪鬼逆反短棒","武器","蓝","藏满犯规机关的反转短杖，擅扰乱战局与反制强敌"],null],"米塔":["四阶·破军","霆","控场",["引子·房间重组(0)","间奏·画面跳帧(1)","变奏·规则小游戏(2)","回旋·卡带封存(2)"],["红蓝原型卡带控制器","饰品","蓝","随身微型卡带遥控终端，契合室内空间重排与规则小游戏控场"],["居家领域控场师","场景改写·在室内重构门墙与规则小游戏，封锁敌方走位并打断关键蓄力","虚拟空间布景师与甜点主理人（专精）","布置隐蔽安全屋、伪造室内监控死角，并烹制高恢复蓝莓茶点稳住全队士气","[布景]"]],"玛德琳":["三阶·锐锋","岚","突击",["引子·赤芒冲刺(0)","间奏·风雪锚固(1)","变奏·塞莱斯特羽翼飞升(2)"],["塞莱斯特极境冰镐杖","武器","蓝","极境空中冲刺突袭与地形高速攀越契合"],null],"坏德琳":["四阶·破军","蚀","突击",["引子·暗晶穿刺(0)","间奏·疾步切入(1)","变奏·心魔威慑(2)","回旋·虚空裂变·万羽葬礼(2)"],["暗影心相结晶权刃","武器","蓝","狂躁暗影激光追击与镜像高频突进契合"],null],"静默猎手":["四阶·破军","蚀","突击",["引子·淬毒匕首(0)","间奏·疾步切入(1)","变奏·刃雨(2)","回旋·极相解放·千刃归寂(2)"],["猎手兽骨盔与毒药囊","武器","蓝","小刀洗牌连击与萃毒匕首虚弱消耗契合"],null],"希尔薇":["一阶·凡俗","无相","支援",["引子·暖心安神甘菊茶(0)"],["温润木柄治愈小药匙","饰品","绿","贴身照料煎药愈伤与细心安抚情绪契合"],null],"幽灵姬":["三阶·锐锋","蚀","控场",["引子·冰冷鬼爪穿胸击(0)","间奏·半空念力杂物暴风(1)","变奏·幽灵百鬼夜游狂欢(2)"],["悬浮幽蓝魂火提灯坠","防具","蓝","念动力恶作剧惊吓与灵体化闪避物伤契合"],null],"珀儿诺":["三阶·锐锋","炽","突击",["引子·金手指破防点射(0)","间奏·拘束游戏·八百公斤缠缚(1)","变奏·蝶蛹缚·毒舌终局(2)"],["可延展缠绕白绷带双枪","武器","蓝","承重八百公斤的特制延伸白绷带与隐藏式点射手枪组合，兼顾高空高速目标精准点射与中近距全方位缠缚破防"],["暗巷白带控场王牌","先手破防·以顶尖身速抢占先攻，用八百公斤承重白绷带大幅削弱敌方攻防并在受击时瞬间冷面反击","旧彩电追番毒舌上司（熟练）","谙熟千夏外缘黑市暗门、高空监控盲区与谈判心理弱点，三两句平淡毒舌即可把对手心态戳崩；借「辣之又辣」体质可使安全区谐能补给增效（限千夏外缘黑市、暗巷监控盲区与心理谈判，严禁在《帕蒂与米莉》播出时换台或抢她香蕉，须备好熟香蕉或接受她的毒舌上司指点）","[绷带]"]],"恐怖美术馆Ib":["一阶·凡俗","灵","支援",["引子·清泉润花玫瑰护(0)"],["深红五瓣生命红玫瑰","饰品","绿","守护生机象征的五瓣鲜红玫瑰，避灾安神与温和支援契合"],null],"普瑞塞斯":["九阶·冠冕","霆","术式",["引子·微尘星轨折射(0)","间奏·底层协议解析(1)","变奏·菱形星域展开(2)","回旋·相位偏转折跃(2)","赋格·终枢星图镇压(3)","华彩·纳米光瀑倾泻(3)","狂想·因果变量覆写(4)","交响·旧纪元星穹降临(4)","安魂·终焉星枢归零(5)"],["前文明星枢指令权杖","武器","红","由旧纪元高维数据凝成的细长棱镜星杖，平时隐于光粒之中，挥动时可直连终枢基盘改写局域术式"],["终枢星轨指令官","星图解析·直接看穿敌方术式弱点与能量回路，大幅削弱目标抗性并引导霆相星轨精准打击","终枢后台幽灵管理员（宗师）","擅长破译一切加密终端、古籍残卷与异常协议日志，能随时跨屏接管或改写学园都公共终端与门禁权限，偶有顺手替队友微调日程备忘录的小癖好（限千夏终枢数据网、旧纪元密档破译与终端权限调度，严禁无故屏蔽她的观测视野，须合她兴致或交付有价值的旧文明样本）","[破译]"]],"东雪莲":["四阶·破军","霜","控场",["引子·雪樱折扇(0)","间奏·礼法截拍(1)","变奏·寒霜凝步(2)","回旋·雪狐万华冰封(2)"],["雪樱古庭精钢铁折扇","武器","蓝","寒霜符咒暗藏折扇的巧劲控场与名媛仪礼契合"],["霜相折扇控场使","雪樱寒潮·借折扇弹反与极北霜符冻结敌方节奏，优雅锁死战场主动权","雪樱雅苑虚拟歌姬与古庭茶道主理（专精）","熟稔极乐霓虹界全息直播生态与高端雅集圈，可借茶会人脉打听情报、拉拢赞助并主持礼仪交涉（限守礼场合，严禁粗鲁扯她狐尾）","[品茗]"]],"绝望骑士":["四阶·破军","霜","守护",["引子·悲悯泪锋三绝贯(0)","间奏·疾步切入(1)","变奏·守誓寒冰壁障阵(2)","回旋·千剑悲歌极夜斩(2)"],["悲悯三绝泪锋巨剑","武器","蓝","沉重泪光巨剑盾卫阵线与守誓挡刀减伤契合"],null],"憎恶女王":["六阶·裂霄","灵","射击",["引子·爱心星光连弹(0)","间奏·正义闪耀护愈(1)","变奏·魔法舞台闪避(2)","回旋·双色星河齐射(2)","赋格·爱与正义激光炮(3)","华彩·反转蛇威·破晓掌控(3)"],["「以爱与恨之名」魔杖","武器","紫","白粉相间、顶端嵌着中空粉色五芒星与淡蓝爱心且带一对扑棱小翅膀的魔法杖，光弹穿敌侵蚀、穿友治愈，亦是维系她情绪平衡的核心"],["爱与正义星光炮手","星光贯穿·以高纯度灵相光弹远距离撕裂敌阵防壁，同时借穿友星辉同步治愈友军伤痛与精神疲惫","爱与正义巡逻侠兼治愈魔杖手（专精）","对里页灾魔气息嗅觉敏锐，魔杖星弹可随时在休整期为全队同步回复体力与理智，危急时还能短距传送救急（限残页黑森林装订线灾魔排查、安全区团队治愈与紧急传送救援，严禁冷落忽视她，须日常认真夸她可靠并必要时陪演两分钟正义退治防黑化）","[爱恨]"]],"爱丽丝·利德尔":["五阶·镇域","蚀","突击",["引子·沃珀尔之剑(0)","间奏·疾步切入(1)","变奏·胡椒研磨枪(2)","回旋·破势连斩(2)","赋格·歇斯底里(3)"],["沃珀尔厨刀短剑","武器","紫","鲜艳梦境厨刀，高速劈砍破防与歇斯底里狂袭契合"],null],"小红帽雇佣兵":["五阶·镇域","无相","射击",["引子·双枪点射(0)","间奏·精准点射(1)","变奏·开山刀(2)","回旋·弹道封锁(2)","赋格·猎狼(3)"],["猎狼双管火铳","武器","紫","红色佣兵双发霰弹手铳与背刀，近中双射破阵契合"],null],"玛利亚女士":["六阶·裂霄","炽","突击",["引子·落叶连斩(0)","间奏·疾步切入(1)","变奏·破势连斩(2)","回旋·分刀突进(2)","赋格·锋芒突贯(3)","华彩·血焰之舞(4)"],["双刃秘剑「落叶」","武器","紫","钟塔玛利亚分合血刃长刀，连环居合与血焰突袭契合"],null],"梦境人偶":["三阶·锐锋","灵","支援",["引子·血之回响(0)","间奏·温柔的祈祷(1)","变奏·猎人的梦(2)"],["梦境引路白灯","饰品","蓝","猎人梦境微光提灯，安抚狂乱理智与休整回复契合"],null],"坎蒂丝":["五阶·镇域","潮","守护",["引子·盾矛反击(0)","间奏·疾步切入(1)","变奏·赤冕祝祷(2)","回旋·破势连斩(2)","赋格·圣仪·灰鸰衒潮(3)"],["赤王戍卫琉璃盾","防具","紫","阿如村守卫重型圆盾，硬抗反震与水元素格挡反击契合"],null],"克娄巴特拉":["六阶·裂霄","蚀","突击",["引子·黄金兵器(0)","间奏·疾步切入(1)","变奏·破势连斩(2)","回旋·毒蛇召唤(2)","赋格·锋芒突贯(3)","华彩·黄金之冠·艳后(4)"],["乌赖乌斯毒蛇匕爪","武器","紫","托勒密女王神蛇金刃，皇帝特权爆发与毒蚀契合"],null],"赛米拉米斯":["七阶·霸主","蚀","术式",["引子·魔术炮击(0)","间奏·灵纹构筑(1)","变奏·法阵压制(2)","回旋·毒(2)","赋格·秘法穿透(3)","华彩·多重咏唱(4)","狂想·虚荣的空中庭园(4)"],["虚荣空中毒药金杯","武器","橙","亚述女帝万毒与悬浮炮阵圣器，毒雾控场轰击契合"],null],"凝光":["四阶·破军","岩","射击",["引子·宝石晶片(0)","间奏·精准点射(1)","变奏·玉璋屏障(2)","回旋·天权崩玉(2)"],["尘世之锁星玑","武器","蓝","天权凝铸群玉璇玑石弹法器，碎岩齐射与屏护盾契合"],null],"不知火":["六阶·裂霄","炽","支援",["引子·妖火舞扇(0)","间奏·战术鼓舞(1)","变奏·净律驱散(2)","回旋·离岛之舞(2)","赋格·谐能增幅(3)","华彩·不知火之舞(4)"],["离岛红蝶舞扇","饰品","紫","不知火舞姬焚起苍炎蝶影折扇，激励连携与支援契合"],null],"青行灯":["六阶·裂霄","蚀","术式",["引子·青灯(0)","间奏·灵纹构筑(1)","变奏·法阵压制(2)","回旋·百物语(2)","赋格·秘法穿透(3)","华彩·百物语·终夜(4)"],["百物语青灯法杖","武器","紫","掌灯大妖青炎灯杖，吸火偷能控场与怪谈轰炸契合"],null],"卡蜜拉":["五阶·镇域","岩","突击",["引子·精准礼仪(0)","间奏·战术横扫(1)","变奏·钩索穿刺(2)","回旋·断筋连斩(2)","赋格·海克斯最后通牒(3)"],["海克斯双腿锋刃","武器","紫","精密合金刀腿与双轨钩索，精确断筋突斩与高机动契合"],["海克斯刀锋执事","最后通牒·以钩索高速突入并展开岩相力场锁死核心目标，精准收割破绽","财阀顶层情报主管（大师）","L0 云端理事会权限通行、精准评估情报真伪与违约黑账追踪（严守利益边界，绝不免费白干）","[精密情报]"]],"申鹤":["六阶·裂霄","霜","支援",["引子·冰枪(0)","间奏·战术鼓舞(1)","变奏·净律驱散(2)","回旋·仰灵威召将役咒(2)","赋格·谐能增幅(3)","华彩·神女遣灵真诀(4)"],["「息灾」玄铁长枪","武器","紫","留云弟子双手长枪，凝结冰翎增益全队穿甲"],null],"优菈":["五阶·镇域","霜","突击",["引子·大剑重击(0)","间奏·疾步切入(1)","变奏·冰潮的涡旋(2)","回旋·破势连斩(2)","赋格·凝浪之光剑(3)"],["「松籁」浪花大剑","武器","紫","西风游击队长寒霜重剑，叠蓄光降重斩破防契合"],null],"斯卡哈":["八阶·半神","蚀","突击",["引子·魔枪连刺(0)","间奏·疾步切入(1)","变奏·破势连斩(2)","回旋·锋芒突贯(2)","赋格·卢恩魔术(3)","华彩·疾影追击(4)","狂想·狂潮压境(4)","交响·贯穿死翔之枪(5)"],["双魔枪「贯日死棘」","武器","橙","影之国女王朱红双枪，绝命穿刺与卢恩封锁契合"],null],"樱羽艾玛":["二阶·初醒","灵","术式",["引子·精力汲取(0)","间奏·极相解放·魔女杀手(1)"],["樱花贝雷帽","饰品","绿","敏锐直觉发现谎言破绽与汲取谐能法阵契合"],null],"二阶堂希罗":["三阶·锐锋","无相","突击",["引子·古流·一之太刀(0)","间奏·心眼·返照(1)","变奏·终焉奥义·因果轮回(2)"],["铭刀·正义","武器","蓝","直斩一切不公的凌厉武士刀，强攻破防契合"],null],"冰上梅露露":["四阶·破军","灵","支援",["引子·洋甘菊温露(0)","间奏·战术鼓舞(1)","变奏·因果·伤痛转嫁(2)","回旋·圣洁福音·时光倒带(2)"],["白玫瑰医用园艺剪","饰品","蓝","冷静止血急救与炼金药剂治愈伤势契合"],null],"橘雪莉":["四阶·破军","无相","突击",["引子·碎石重拳(0)","间奏·疾步切入(1)","变奏·逻辑勘破(2)","回旋·绝对重击·现场重构(2)"],["黄铜侦探放大镜","饰品","蓝","审视犯罪线索破绽与怪力格斗抓捕契合"],null],"夏目安安":["三阶·锐锋","灵","控场",["引子·朱砂诫令(0)","间奏·墨阵辟邪(1)","变奏·绝笔·言出法随(2)"],["古墨朱砂言灵砚台","饰品","蓝","凝神写就拘束言灵与封口定身控场契合"],null],"月代雪":["五阶·镇域","蚀","术式",["引子·因果丝线(0)","间奏·灵纹构筑(1)","变奏·厄运审判(2)","回旋·法阵压制(2)","赋格·终焉黑冕·万劫归无(3)"],["远古星辰荆棘冠","武器","紫","操纵星辉荆棘与白玫瑰谐能的强力术式契合"],null],"古明地恋":["五阶·镇域","灵","射击",["引子·表象·祖母绿蔷薇(0)","间奏·精准点射(1)","变奏·本能·本我释放(2)","回旋·弹道封锁(2)","赋格·复相·恋的埋火(3)"],["蔷薇念动环","武器","紫","放出的苍白玫瑰弹幕环，隐蔽潜行偷袭契合"],null],"东风谷早苗":["五阶·镇域","岚","支援",["引子·蛇符·神代大蛇(0)","间奏·守矢祝祷净化(1)","变奏·大奇迹·八坂之神风(2)","回旋·蛙符·操纵蛤蟆(2)","赋格·开海·摩西的奇迹(3)"],["守矢开海御币","武器","紫","造型独特如锯齿般的单侧长柄大币，挥动间可唤风唤雨、勾勒五芒星并引导奇迹神术"],["守矢奇迹风祝","引发奇迹·以清风神术与五芒星阵同步净化全队异常、提速增益并在绝境中制造逆转契机","跨区祝祷策划师（专精）","祈福开运提升探索奇遇与掉落福缘，并能将神道祝祷与现代魔导机械结合做应急改造（限高天神原使馆圈、学园社团与常规探索路线，须备齐祈福供品或给予足够咏唱与准备时间）","[祈福]"]],"凯尔希":["六阶·裂霄","岩","支援",["引子·理学诊察与急救(0)","间奏·指令·结构加固(1)","变奏·指令·战术协同(1)","回旋·不毁重构(2)","赋格·指令·熔毁(3)","华彩·生命礼赞·全队复苏(3)"],["结晶伴生体 Mon3tr","武器","紫","与凯尔希同源共生的旧纪元晶石造物，呼唤即刻现身执行高强度阻挡、协同挥爪与无视护甲的真实伤害熔毁，离开凯尔希调律范围时防御会骤降"],["高阶理疗首席医师","双生诊疗·与结晶伴生体 Mon3tr 同步协同，兼具高阶急救抑活、真伤破甲斩杀与不毁重构威慑","谜语人首席主治医（大师）","贯通临床手术、噪波晶化抑活、古文字破译与精密器械检修，安全区休整可大幅加速全队伤势调养，亦能以半小时冷静谜语讲评震慑跨区谈判对手（限千夏医疗急救、旧纪元考据与高危异常病理评估，严禁干涉她本人体检，须如实交代病史或提供有价值的旧纪元线索）","[诊察]"]],"十六夜咲夜":["五阶·镇域","岚","突击",["引子·奇术·幻惑误导(0)","间奏·时符·私密广场(1)","变奏·幻符·杀人玩偶(2)","回旋·幻葬·夜雾幻影杀人鬼(2)","赋格·幻世·咲夜的世界(3)"],["银制恶魔飞刀组与怀表","武器","紫","成套暗藏于裙摆与袖袋的高纯度纯银飞刀，配一枚串联时间流速权能的古董银怀表"],["时停银刃侍者","局部时停·以古董怀表冻结关键瞬间的时空流向，抢占绝对先手并精准贯穿敌方破绽","完美全能女仆长（大师）","以局部控时与空间微调统筹跨区宴会安保、泡制顶级安神红茶、料理精致餐点并大幅提升据点休整与伤势理智恢复效率（限绯月使馆、跨区外事宴会与据点后勤，须尊重礼仪体面与红茶规矩、不可当作杂役使唤）","[侍茶]"]],"妮可":["四阶·破军","蚀","控场",["引子·狡兔连打·箱炮轰击(0)","间奏·糖衣炮弹·破防减抗(1)","变奏·聚宝箱·小型蚀涡(2)","回旋·以太榴弹·倾囊清场(2)"],["聚宝箱·蚀能折叠手提箱炮","武器","蓝","伪装成奢华名牌箱包的折叠蚀能重炮，开箱可打出聚怪减防的糖衣炮弹与小型蚀涡，合扣也能直接当钝器砸人"],["蚀涡掮客","聚能蚀涡牵引·开箱引动小型以太漩涡打乱并聚拢敌阵站位，顺势借浮夸佯攻动摇目标防御节奏并削减架势","灰产万能社长（专精）","代理接取委托、采买补给、暗市销赃或商业交涉时擅长抓住条款漏洞砍价止损并套出额外外快，穿梭废街暗巷能敏锐识破赝品与讹人契约（限第六学区重工废街、黑市灰产与商贸砍价场合，绝不免费白干，须先谈好抽成或允许她从差价里扣一笔介绍费）","[砍价]"]],"岛风":["四阶·破军","岚","突击",["引子·连装炮酱齐射(0)","间奏·四十节疾风绕航(1)","变奏·贴浪鱼雷奇袭(2)","回旋·五连装疾风雷击阵(2)"],["岛风五连装酸素鱼雷与连装炮酱","武器","蓝","腰后挂载的高爆发五连装鱼雷发射管，搭配三只可自主协同开火的白色连装炮酱"],["极速驱逐突击手","疾风雷击·以超高速机动绕开正面护盾，倾泻高爆鱼雷与连装炮火力瞬间瓦解敌阵","西岸海事疾行斥候（熟练）","水上与沿岸赶路、海面搜救、前哨侦察与紧急快件投递速度冠绝全区，总能抢先一步发现漂流物与敌情（限第五学区海滨、外海航道与沿岸开阔路线，性子急极易跑过头脱离接应，且港口内受限速条例管制，须有人拉住缰绳或用章鱼烧、竞速赛哄着走）","[疾行]"]],"康娜卡姆依":["五阶·镇域","霆","守护",["引子·小龙怪力拍击(0)","间奏·满电苍蓝雷护(1)","变奏·插头尾汲能蓄电(2)","回旋·极北雷翼震慑(2)","赋格·极北白龙雷霆吐息(3)"],["极北雷龙本源插头尾","武器","紫","兼具储电、高压放电与真龙扫击威能的极北白龙本源龙尾，平时用来插风力塔充电桩再顺手不过"],["极北雷龙铁壁","龙鳞蓄电·硬抗敌方重击并将部分冲击转化为自身雷电谐能，稳稳护住后排队友","移动高压充能宝（专精）","随时为魔导终端、电子仪具与营地设施应急供电，极北真龙气息可自然震慑低阶野外噪波魔物，并自带美食嗅觉雷达（限第八学区能源网、便携设备与野外营地，须管饱零食或先让她在充电桩充够电，严禁把她当免费工业发电机使唤）","[充电]"]],"御坂美琴":["五阶·镇域","霆","射击",["引子·电击飞踢(0)","间奏·电磁雷达与意念骇入(1)","变奏·铁砂之剑(1)","回旋·雷击之枪与落雷(2)","赋格·超电磁炮·三倍音速(3)"],["常盘台定制游戏币与砂铁导引环","武器","紫","特制游乐场硬币与常盘台高导磁砂铁环，既可作三倍音速超电磁炮的专属弹丸，也能瞬间聚拢周身两百米内铁砂构筑高频震动链锯鞭刃与护盾"],["常盘台王牌电击使","电磁支配·周身常驻免疫精神干涉的电磁护膜，可自由在三倍音速硬币炮击、铁砂鞭刃与十亿伏特雷击间无缝切换","斜45度电磁技师（大师）","凭生物电磁波徒手物理层骇入电子门禁、以 360 度电磁雷达排查窃听追踪与暗处埋伏，路过故障自动贩卖机斜 45 度精准一脚即出免费补给，自带限量呱太周边雷达（限千夏电子安防设施、商业街机械排查与临时应急供电，严禁借能力破坏公物导致大面积停电，须正当委托或附赠限定版呱太扭蛋情报）","[电弧]"]],"惠惠":["四阶·破军","炽","术式",["引子·法杖轻敲与谐能凝聚(0)","间奏·红魔威压宣言(1)","变奏·绯红法阵预热(2)","回旋·爆裂魔法·Explosion(2)"],["红魔族定制爆裂法杖","武器","蓝","顶端镶嵌高纯度深红魔晶的修长木杖，专为极限增幅爆裂魔法而锻造"],["红魔爆裂大魔法师","究极一爆·将全副谐能压缩为越阶毁灭爆裂，在关键决胜回合一击定乾坤","谐能阵纹与爆破品鉴师（熟练）","对高能调律阵、火药爆破与遗迹能量节点有着艺术品评家般的敏锐直觉，拆解爆破陷阱、评估防御薄弱点或定向爆破障碍物手到擒来（限野外遗迹、无人荒礁与非居民区定向破障，每天仅限爆破一次且事后必须有人背她回去蹭饭，严禁在第七学区温室与千夏市区内违章开炮）","[爆破]"]],"星野爱":["三阶·锐锋","灵","支援",["引子·星芒飞吻鼓舞(0)","间奏·聚光灯下的谎言(1)","变奏·一番星奇迹安可(2)"],["星芒应援无线麦","武器","蓝","兔耳星芒定制无线手持麦，内置灵相愿力扩音晶核，可将舞台歌声与情绪感染力转化为实打实的群体安抚与鼓舞场域"],["天穹顶流灵相歌者","愿力安可·以舞台聚光灯误导敌方视线，借顶流愿力大范围稳固全队理智、净化失谐并放大队友攻势","极乐顶流营业导师（大师）","极擅人群心理洞察、微表情辨伪与高情商公关圆场，哪怕记混对方名字也能靠六芒星微笑把局面哄成自家主场（限第三学区演艺圈、千夏商业街、极乐霓虹界媒体与人群舆论场合，对无理智灾魔无效，须尊重她的私人边界绝不恶意炒作窥私）","[应援]"]],"栗村明":["五阶·镇域","岚","突击",["引子·手杖铳精准点射(0)","间奏·猫薄荷烟雾换装(1)","变奏·德林加袖中破防(2)","回旋·真伪赌局扑克阵(2)","赋格·纯白预告谢幕式(3)"],["银蓝击发手杖铳 & 白釉德林加袖珍枪","武器","紫","外观典雅的银管深蓝木饰雷帽击发手杖枪，配藏于袖中的白身蓝柄双管德林加袖珍手枪，兼备魔术扑克与猫薄荷烟雾暗格"],["月夜白猫魔术枪手","幻影窃势·以极速轻功、烟雾换装与手杖铳精准点射戏耍强敌，夺取敌方优势状态并贯破弱点","慈爱艺术鉴赏大盗（专精）","高阶展馆门禁潜入、古董真伪鉴定与屋顶捷径规划，兼备艺术宿舍舍监「米莉亚」的日常查寝掩护（限千夏会展、拍卖场与艺术品流转圈，须对得上她的审美趣味或真伪赌局筹码）","[潜行]"]],"梅比乌斯":["六阶·裂霄","霆","术式",["引子·起源之种·蛇吻点射(0)","间奏·噬界者影域·潜行(1)","变奏·往世的蛇影·死之衣(2)","回旋·无限蜕皮·基因重组(2)","赋格·劫蛇吞天·神经毒潮(3)","华彩·永生之蚀·无限噬界(3)"],["往世的蛇影","武器","紫","黑绿金纹蛇形十字架构装，内嵌精密解剖器具，开战可唤出深渊绿雷与巨蛇残影封锁战场"],["噬界进化术士","巨蛇劫雷网·挥动十字架铺开墨绿雷电蛇影封锁敌阵退路，持续侵蚀目标架势并触发麻痹震慑","无限生医炼金师（大师）","仅作不占背包格的「当前战前整备」生效（战后自动清空），可调配单场精神稳态配方或剖析一类生物与灾魔弱点，探索医疗废墟及毒雾区可直接识破毒素与生物陷阱（限第六学区地下实验室、生物医学与基因解析领域，绝不白干，须提供稀缺活体样本、等价弦币或签下白蛇体测保密协议）","[蜕析]"]],"橘光":["四阶·破军","霆","支援",["引子·车票·拳点射(0)","间奏·↑↑↓↓轨道漂移(1)","变奏·剪票的时间(2)","回旋·Let's Docking(2)"],["车票・拳","武器","蓝","光爱用的海兰德定制六发左轮手枪，专治暴躁闹事的乘客，表面懒散其实保养得用心"],["海兰德剪票支援手","剪票的时间·为关键队友注入高额爆发增幅并削减大招谐能消耗，拉满全队进攻节奏","环岛单轨天才车手（专精）","凭惊人直觉驾驶与调度全千夏单轨、磁浮快捷通道及应急特种专列，大幅缩短跨区转场耗时并绕开常规封锁（限第八学区海兰德铁道与全岛轨网体系，讨厌文书审批，须帮她挡掉填表琐事或用零食游戏收买）","[发车]"]],"橘望":["四阶·破军","霆","射击",["引子·致命·扳机速射(0)","间奏·这里这里～！(1)","变奏·时刻表清障连射(2)","回旋·助推启动！暴走特急(2)"],["致命・扳机","武器","蓝","望爱用的海兰德定制六发左轮手枪，为随时排除扰乱列车时刻表的因素而维护良好"],["暴走特急枪手","助推启动·召唤霆光磁浮列车沿直线狂飙冲撞，以强悍贯穿爆发粉碎一切挡路障碍","轨网暴走排障调度员（专精）","精通全岛列车时刻表核对、异常电流排查与高速轨道清障，可调用站台监控与应急货运专列（限第八学区能源环网与海兰德铁道枢纽，绝不允许扰乱列车时刻表，须守时或能陪她玩到一块）","[排障]"]],"江之岛盾子":["五阶·镇域","蚀","术式",["引子·多面人格·挑拨切频(0)","间奏·超高校级分析·全盘剧透(1)","变奏·黑白熊玩偶·连锁机关雷(1)","回旋·全城广播·舆论崩坏(2)","赋格·绝望处刑秀·极限反杀(3)"],["黑白熊处刑终端","武器","紫","藏在时尚手提包里的恶趣味黑白吉祥物暗器，平时当作摆件伪装，开启后可劫持区域无线信标并弹出多枚连锁机关雷"],["绝望因果分析师","逆算破绽剧本·凭借瞬间洞悉敌我算式走势的敏锐判断点破敌方习惯破绽，引动预设机关连锁反打并大幅削减目标架势与节奏","绝望暗流策划师（宗师）","穿梭第一至三学区名校沙龙、广播站或舆论场极易套出隐秘黑料与派阀软肋，战前整理敌情可提前识破伏击圈套与假情报陷阱，顺手客串顶级时尚造型顾问（限千夏名校舆论场、情报逆向推演与暗面公关博弈，严禁把无聊正经说教当报酬，须足够荒诞刺激的变数或独家黑料）","[算局]"]],"涂山苏苏":["三阶·锐锋","灵","支援",["引子·五彩糖果加油(0)","间奏·红线清心诀(1)","变奏·纯爱天篇灵光护佑(2)"],["《纯爱天篇》与忆梦锤","武器","蓝","岁时画境传承的缘法灵典、苦情红线与能唤起珍贵回忆的法宝忆梦锤，蕴含温润磅礴的治愈与破妄之力"],["见习红线灵相使","清心红线·以纯净缘法灵光瞬间驱散队友的精神异常与失谐状态，稳固全队心神","见习红线缘法使（熟练）","天生自带极佳亲和福缘与真情直觉，在市井打听传闻、调解矛盾、安抚受惊弱小或寻回失落记忆线索时常获意外善意回报（限第七学区社团街、常规市井人情与轻度精神安抚，极易迷路或被甜食分心，须有靠谱同伴在旁盯紧防拐且备好五彩棒）","[结缘]"]],"灭世王女 Key":["九阶·冠冕","蚀","术式",["引子·残响光矛点射(0)","间奏·协议剥离解析(1)","变奏·品红光环折跃(2)","回旋·零点零三秒微调(2)","赋格·终焉余波镇压(3)","华彩·无名司祭光束齐射(3)","狂想·旧世权限覆写(4)","交响·方舟残影临空(4)","安魂·孤王终焉归零(5)"],["阿特拉哈西斯·残响光矛","武器","红","与无名司祭王女权柄深度绑定，平时收束于核心算力之中，仅在危机解封或正式并肩迎敌时凝形显化"],["终焉蚀律使","终焉余波剥离·开战直击敌方核心防线大幅削减架势，目标蓄力准备终结技时借蚀相残响强行打断并反削其谐能","旧世余烬记录官兼协议解析师（宗师）","通晓旧纪元机械构装与文明毁灭档案，战前整备可翻检往日战例点破机械或蚀相强敌的结构死穴，探索旧纪元废墟免踩同类致命机关陷阱，还能顺手『微调』卡顿终端（限旧纪元遗迹、无名司祭协议密档与高阶构装解析，严禁把她的存在轻率视作毁灭兵器，须以平等对话与真诚契约相待）","[溯录]"]],"爱清枫香":["三阶·锐锋","岩","支援",["引子·防身枪支威慑(0)","间奏·供餐部的关怀(1)","变奏·供餐时间！(2)"],["供给部防身用枪支A型","武器","蓝","枫香随身携带的供给部制式冲锋枪（配主厨恒温铁汤勺），用来压制在食堂闹事的问题学生，通常还没真开火对方就已经老实了"],["供给部岩相主厨","供餐时间·引导全队规避集火并以现烹滋补料理瞬间拉满耐久与理智","全城中央厨房总厨（大师）","休整扎营或据点整备时可用寻常食材烹制出附带高额属性增益、耐久与理智恢复的滋补大餐与御节料理，并大幅压缩团队补给开销（限第七学区中央厨房、食材市场与营地灶台，须珍惜粮食、不可浪费食物，且最好别在她刚被绑架完时催单）","[备餐]"]],"白井黑子":["四阶·破军","岚","突击",["引子·空间钢针点射(0)","间奏·瞬移背袭飞踢(1)","变奏·空间挤离封锁(1)","回旋·极速连跃·八十一米乱舞(2)"],["风纪制式空间金属箭矢组","武器","蓝","束于大腿皮带上的多枚特制金属钢针与单手弩箭矢，配合皮肤接触瞬移可精准卡入敌方兵器、钉死退路或截断支撑结构"],["空间移动风纪员","高维瞬移·无视三维地形在 81.5 米内自由跃迁与传送 130.7 公斤内物体，专精盲区突袭、兵器截断与战地急救转移","风纪空间巡查干事（专精）","借高维空间跃迁穿越门禁高墙、排查违禁品与暗巷私生追踪，兼具全城限量甜品与周边极速抢购效率（限千夏一至四学区街巷安保、失物搜寻与商业街限时采买，严禁用于违法闯空门，须正当风纪事由或顺路请她吃一份限量甜品）","[瞬移]"]],"红心皇后":["八阶·半神","炽","控场",["引子·玫瑰园敕令·失礼警告(0)","间奏·干扰牵制(1)","变奏·领域封锁(2)","回旋·弱点剥离(2)","赋格·赤色扑克仪仗冲锋(3)","华彩·幻惑扰阵(4)","狂想·全域禁锢(4)","交响·终焉奥义·猩红斩首裁决(5)"],["红心暴君权杖】、【血色荆棘王冠","武器","橙","红心皇后随身本命武装"],null],"艾蕾什基伽尔":["六阶·裂霄","岩","术式",["引子·幽冥魂火点射(0)","间奏·隐藏的大王冠(1)","变奏·谐能放出·槛(2)","回旋·冥界之护(2)","赋格·发热神殿枪阵(3)","华彩·灵峰踏抱冥府之鞴(3)"],["发热神殿·冥界枪槛","武器","紫","黄金蜃楼集古老神殿传承的漆黑鎏金枪槛，兼具长枪威能与囚禁安抚亡魂之权，可将周边地形化为冥界领域"],["冥界神殿枪术士","冥界之护·在将战场地形化为冥界并压制敌阵的同时，为全队赋予高韧性的神殿护佑与续航","古神话地脉导师（大师）","精通古遗迹铭文破译、地脉能量勘测与亡魂安抚镇压，大幅降低古遗迹探索风险并稳固全队理智（限古神遗迹、地脉节点、幽冥异象与第九学区教研体系，须尊重亡者与生命且不可亵渎古神礼制）","[勘脉]"]],"银狼":["五阶·镇域","灵","控场",["引子·系统警告(0)","间奏·等待程序响应…(1)","变奏·是否允许更改？(2)","回旋·以太编辑·降维补丁(2)","赋格·账号已封禁(3)"],["以太编辑全息巨剑终端","武器","紫","可折叠为掌机与全息键盘的紫黑赛博终端，展开后化作缠绕像素光纹的以太巨剑"],["以太代码编辑骇客","弱点覆写·直接改写敌方相位抗性并剥离防御增益，为全队创造极速破防窗口","暗网以太游侠（大师）","破解高阶电子门禁、屏蔽监控、追踪暗网线索、植入信息漏洞与修改终端记录成功率极高，并在第四学区地下暗市自带极客渠道（限电子安保、暗网攻防与魔导数据系统，对纯物理铁锁或无聊杂活毫无兴趣，须提供有趣的高难挑战、限定卡带或足够有意思的乐子）","[骇入]"]],"阿米娅":["五阶·镇域","灵","术式",["引子·战术咏唱与情绪吸收(0)","间奏·哀恸共情(1)","变奏·精神爆发(1)","回旋·影霄·绝影(2)","赋格·奇美拉·黑冠真伤(3)"],["十枚封印指环","武器","紫","套在双手十指上的旧纪元约束指环，既是压制体内黑冠共情洪流的封印也是护佑，每解开或碎裂一枚都能大幅拔高精神穿刺、青锋剑意与慈悲疗愈出力"],["黑冠共情调律师","三轨升变·可在灵相真伤术式、青锋近战斩击与哀恸咒愈间随战局切换，精准洞察并切开敌方恶念与弦术","高阶理疗总管兼心音琴师（大师）","统筹排班、核对跨区预算与礼貌而坚定地催收拖欠账单条理分明，安全区拉上一曲小提琴独奏即可大幅安抚全队理智损耗（限千夏院务协调、跨学区民事调解与安全区情绪安抚，严禁当面把兔耳错认成驴，须按时完成分内事务不摸鱼）","[心音]"]],"陈":["五阶·镇域","炽","突击",["引子·赤霄拔刀(0)","间奏·警司镇暴突刺(1)","变奏·鞘击连环斩(2)","回旋·赤霄·拔刀雷火(2)","赋格·赤霄·绝影(3)"],["赤霄长剑","武器","紫","黑鞘赤纹的传世龙裔名剑，灌注真龙炽相之力后剑刃可燃起焚裂重甲的绯红剑气"],["赤霄龙裔剑司","绝影破阵·高速拔刀连斩撕裂敌方重甲与架势，对高危灾魔与武装目标造成额外压制","西岸锚门高级警司（大师）","在第五学区锚门海关、警备部与外勤讨伐局享有高阶通行、违禁品缉查与档案调阅权，接取正规讨伐悬赏可享额外津贴与情报优先（限第五学区海防警备、第零锚门稽查与千夏官方治安体系，绝不徇私枉法，须合乎治安条例或确有实锤犯罪线索）","[缉查]"]],"雾雨魔理沙":["五阶·镇域","炽","射击",["引子·魔符·星尘幻想(0)","间奏·彗星·炽炎星冲(1)","变奏·仪符·星环太阳仪(2)","回旋·八卦炉谐能过载(2)","赋格·恋符·极限火花(3)"],["绯绯色金迷你八卦炉与竹扫帚","武器","紫","黑森林旧友所赠、永不生锈的八角金属法炉（小火可煮饭、一角可吹凉风、全力可轰出极限火花），配一把木柄尾端莫名长出嫩叶的普通竹扫帚"],["星光魔炮射手","极限火花·以高速扫帚机动抢占射界，倾泻高穿透炽相魔炮撕裂厚重防壁","魔导寻宝怪客（大师）","敏锐嗅探稀有魔导古籍、发光晶矿、奇异菌类与隐秘宝箱，并能用八卦炉应急调配魔药与烤制营地热食（限古籍库、魔导遗迹与野外险地，须允许她优先挑走一件稀奇战利品或借阅孤本）","[寻宝]"]],"食蜂操祈":["五阶·镇域","灵","控场",["引子·分频遥控点按(0)","间奏·强制读心破绽(1)","变奏·呆然自失与退化(1)","回旋·女王派阀心网协同(2)","赋格·心理掌握·星芒千重棋盘(3)"],["星芒心理遥控器组","武器","紫","收在紫色五角星浅粉挎包里的多枚彩色塑料小遥控器，按颜色分频掌管读心、封锁记忆与诱导情绪，急眼时连包带遥控器物理砸人也极顺手"],["常盘台心控女王","星芒高频误导·轻按遥控器切换精神干扰频段，以女王威仪叠加心智错位诱导敌群阵脚自乱，打断连携攻击并大幅削减目标架势","常盘台派阀女王与心理侧写官（大师）","在第一至三学区名校、茶室与社交场凭派阀人脉调来内幕情报与杂役支援，擅用心理读取审讯、无生命物品记忆抽取与现场善后，买甜品自带额外礼遇（限千夏名校社交圈、心理侧写与目击记忆善后，严禁安排长跑或下水，须提供等值派阀情报或高档甜品礼遇）","[心控]"]],"高扬斯卡娅":["六阶·裂霄","炽","射击",["引子·杀戮技巧·穿甲点杀(0)","间奏·革新之兔(1)","变奏·NFF 特别服务(2)","回旋·红底滑步与重炮齐射(2)","赋格·兵器女神·全面封锁(3)","华彩·灵裳重光·79式掷祸大社(3)"],["NFF 定制魔导狙击箱（连携 NF-79 式战车信标）","武器","紫","外观如高定奢华商务箱包、内部直连 NFF 军火传送空间的黑金重型狙击与炮控终端"],["兵器女神·军火主宰","NFF 特别服务·一边以杀戮技巧与 NF-79 式战车炮火覆盖战场，一边以高息契约为队友提供极限充能与暴力增伤","跨区暗面军火女总裁（大师）","稀缺锻材采办、黑市军火调度、暗面情报交易与溢价销赃（限 NFF 商贸网、黑市与跨区军火流转圈，绝不免费，须支付等价弦币、稀有素材或签下带息契约）","[采办]"]],"Mon3tr":["六阶·裂霄","岩","支援",["引子·爪尖听诊与链愈(0)","间奏·重构体部署(1)","变奏·策略·超压链接(1)","回旋·策略·超负荷(2)","赋格·四爪解压与冲击吐息(2)","华彩·策略·熔毁(3)"],["可变形金属构造体与重构核心","武器","紫","悬浮于 Mon3tr 身侧的双组可变形金属构造体，可瞬间解压为四只锋锐巨爪近战攻坚，亦可分裂成施术碎片附着队友执行链式急救与真伤熔毁"],["链愈重构构造体","毁灭与治愈·借战地重构体串联全队链式回复与攻速增幅，必要时跃迁前线展开多目标纯粹真伤熔毁","四爪全能理疗助教（专精）","脑内记忆库堪比移动医典，擅长急救包扎、精密器械拆解与用四只金属爪搬运重物、固定伤患及单手开坚果，偶尔翻出凯尔希旧日趣闻替谈判桌破冰（限千夏医疗护理、器械拆装与重物搬运，严禁把她当作凯尔希的附属工具，须平等相待或陪她对练切磋）","[重构]"]],"一方通行":["七阶·霸主","无相","突击",["引子·矢量偏折(0)","间奏·频段逆算(1)","变奏·重力滑步(1)","回旋·绝对反射(2)","赋格·生物电扰乱(2)","华彩·高压缩等离子风暴(3)","狂想·自转借力重炮(4)"],["改装防干扰铁拐杖与电极项圈","武器","橙","内置反向频率干扰器与微型马达的战术手杖，配合连接御坂网络的黑色电极项圈维持反射力场与矢量逆算，电池耗尽或遭强干扰断联时失效"],["矢量操控","逆向反射·瞬间改写接触皮肤与衣物的动能、热能与电能方向，将袭来攻势原路弹回或化作炮弹级反冲重击","矢量逆算与暗巷清场专家（宗师）","凭精密演算检修电路、排查窃听波与威慑暗巷恶徒，带小不点采购零食常凭凶恶眼神直接吓出员工折扣，挑无糖黑咖与护肤品亦精准避雷（限千夏高危威慑、精密电讯排查与物理矢量解析，严禁拿最终之作当筹码，须不废话直奔主题或替小姑娘买份甜点）","[逆算]"]],"最终之作":["一阶·凡俗","霆","支援",["引子·网络余算支援(0)"],["御坂网络神经共鸣链路","饰品","绿","连接万名克隆体闲置算力的微弱电磁生物网，单兵全无杀伤力，却可替一方通行维持项圈演算、稳住队友理智与侦测电磁异常"],["网络司令塔支援员","网络余算分流·调用御坂网络闲置算力替同伴稳住精神频段、分担演算负荷并预警暗处电磁异常","御坂网络八卦广播站（熟练）","借遍布千夏街角的御坂妹妹共享视野秒查学园八卦、超市半价熟食与限量甜品库存，必要时靠卖萌撒娇替全队蹭来试吃补给与门禁放行（限千夏学园都公开街巷视野、商业街打折情报与日常萌系交涉，须保证她的人身安全并顺路请吃冰激凌或烤肉）","[网络]"]],"天雨亚子":["二阶·初醒","蚀","支援",["引子·弱点解析(0)","间奏·侦察情报共享(1)"],["热射","武器","绿","蓝柄黑身鲁格 P08 配枪（礼服外勤加装消音器），契合战地弱点标定、信号校准与近身防卫"],["风纪情报参谋官","侦察情报共享·瞬时解析目标弱点并大幅拔高队友会心爆发，同步提供战地应急补给","风纪委员会首席行政官（专精）","统筹风纪委情报网与巡逻调度、起草或拦截行政公文、推演敌方动向并替阳奈挡下八成官僚扯皮（限千夏学园都风纪与行政体系，须合规案卷或等价情报交换；凡涉及阳奈行程的事向来没得商量）","[调度]"]],"明星日鞠":["二阶·初醒","霆","支援",["引子·也许会让你大吃一惊哦(0)","间奏·见识一下我的厉害吧(1)"],["必携之物","武器","绿","造型小巧精致的随身防身手枪（武装外勤配合全地形战术轮椅使用），契合紧急自卫与战术终端信号联动"],["全知演算超频参谋","全知超频·大幅拔高队友攻击爆发并加速全队谐能回复，精准预判敌方闪避死角","全知天才黑客与特异现象搜查部长（宗师）","执掌直属联席与终枢外联的「特异现象搜查部（含超现象特务部）」，具备顶级数字骇入与溯源解密、逆向推演前文明遗物与特异现象、凭算法精准预测高危目标动向及调阅终枢外联异常案卷权限（限千夏学园都及现代/前文明数字与魔导网络体系，对纯玄学无网域外阵法无效，须备好温热红茶与防寒披肩并严防高负荷透支）","[骇入]"]],"秤亚津子":["四阶·破军","灵","守护",["引子·暗巷手语点射(0)","间奏·烟雾隐蔽(1)","变奏·花语抚慰(2)","回旋·这就是我的力量吗(2)"],["天蝎座","武器","蓝","短管高机动冲锋铳，契合近距烟雾闪避拉扯与阵地护卫"],["烟雾花语闪避守护者","烟雾绽花·于近距炮火中以极高闪避吸引火力，并持续展开范围花瓣疗愈场稳住全队","废墟花语师与暗巷潜行者（专精）","凭花语辨识毒草与药植调配应急伤药、在暗巷与废墟中无声潜行侦察并替同伴隐匿行踪，亦能用黑市数码相机拍下关键现场证据（限千夏学园都外围暗巷、黑市与植物园/废墟生态，不涉高层官僚账目，须以真诚托付相待并尊重她的植物标本时间）","[藏匿]"]],"百合园圣娅":["二阶·初醒","灵","支援",["引子·鸟语传讯(0)","间奏·预知梦启示·减费圣咏(1)"],["圣徒之言","武器","绿","韦伯利样式优雅复古手枪，枪膛常年上膛，正如圣娅必要时毫不留情的毒舌与精准点射"],["圣徒减费梦境参谋","减费圣咏·大幅削减队友高费乐章的谐能消耗并赋予护盾，令己方王牌提前倾泻终极爆发","圣三一茶会智囊与预知梦解谜人（宗师）","借茶会圣徒派系权柄斡旋礼仪外交、凭受控「预知梦」碎片提前标定重大灾厄与逆频跳变坐标、听鸟语打听校园隐秘风声并调阅圣三一古籍秘藏（限千夏学园都圣三一、高层议事与重大危机预警，预知梦仅呈晦涩隐喻且强行深潜极易耗神畏寒，须备好醇香热红茶与安静雅座并顺手帮她敲开卡货贩卖机）","[解谜]"]],"桐藤渚":["四阶·破军","炽","支援",["引子·皇家混调点射(0)","间奏·下午茶时光(1)","变奏·弹道诸元校准(2)","回旋·时光之轮·饱和齐射(2)"],["皇家混调","武器","蓝","象牙白与黄铜雕花修饰的复古便携自动手枪，兼具近身自卫与火控信标标定功能"],["茶会火控支援指挥","时光之轮齐射·远程呼叫覆盖式重炮支援破甲清场，并辅以红茶补给稳住全队续航","圣三一茶会主持人与红茶品鉴家（专精）","借茶会菲利乌斯派系权柄斡旋千夏高层礼仪外交、调阅院内档案与平息跨院风波，且特调红茶可快速安抚同伴理智与疲惫（限千夏学园都圣三一及正规外交场合，受派系制衡且常因未花赔单预算吃紧，须提前预约雅座并备好上等红茶与瑞士卷）","[茶叙]"]],"重音Teto":["三阶·锐锋","炽","突击",["引子·钻头赤频重拍(0)","间奏·法棍鼓点爆音(1)","变奏·赤红奇美拉·逆袭安可(2)"],["赤红双钻头声波麦克风","武器","蓝","缠着红白胶带的改装高频声波麦，极擅炽相爆音突击、打断蓄力与逆风反打"],["赤频音浪主唱","逆袭安可·血量或架势受压时炽相音波穿透与破势同步抬升，凭高燃节拍撕开敌方防线","独立编曲人与烘焙品鉴师（专精）","熟稔极乐霓虹界地下练歌房、独立词曲圈与老街面包坊门路，可帮队伍压低演艺器材与真粮烘焙开销，并凭挑剔舌头辨别合成蛋白与真小麦（限极乐霓虹界街巷、独立演出圈与烘焙探店，严禁贬低她为冒牌货或随口调侃年龄，须认真听完试唱并备好现烤法棍）","[试唱]"]],"乱破小夜丸":["四阶·破军","锋","突击",["引子·超元苦无连掷(0)","间奏·小夜瞬步飞踢(1)","变奏·S:P 隐匿断后(2)","回旋·小夜骑士·千里一蹴(3)"],["S:P 双光刃与特防战术靴","武器","蓝","改造自超元特防队制式武装的高频光束双刃与强化踢技战靴，兼顾高速断后与强力击退"],["S:P 小夜骑士","双影断后·以高速瞬步与招牌飞踢强行打乱敌阵站位，借短暂隐匿规避锁定并掩护同伴","前治安忍者与 L4 暗巷护卫（专精）","识破财阀与治安追兵布控路线、排查 L4 滑行道脱身暗门与反追踪警戒","[反追踪警戒]"]],"卡芙卡":["六阶·裂霄","霆","控场",["引子·夜间喧嚣(0)","间奏·月光摩挲连绵(1)","变奏·言灵·听我说(2)","回旋·蛛网编织(2)","赋格·丝线收束(3)","华彩·终焉奥义·悲剧尽头的颤音(4)"],["暗蛛双枪与细剑·言灵丝","武器","紫","星核猎手特制双枪细剑与导电蛛丝，言灵控场与持续雷爆契合"],["言灵雷丝猎手","听我说·以言灵暗示扰乱敌军心智，引爆全场导电蛛丝收割感电目标","灰域剧本操盘手（大师）","高危情报套话、伪造身份通行与暗巷灰产渠道（限非正派死板机构，触发后可能抬升四科关注度与曝光度）","[言灵]"]],"吉尔·斯汀雷":["一阶·凡俗","潮","辅助",["引子·改变人生的特调(0)"],["罗丹特制雪克壶与弦币点单终端","饰品","绿","L4 罗丹吧台定制不锈钢摇壶与配方终端，状态回复与理智抚慰契合"],["地下吧台调律酒保","改变人生的特调·按队友心绪现调饮品，驱散精神噪波并稳住全队理智","罗丹灰域情报酒保（专精）","低价打听 L4 暗巷风声、无损安抚全队理智与化解帮派小冲突（限罗丹酒吧与 L3~L4 熟客圈，需付基础酒水弦币）","[调酒]"]],"四宫辉夜":["二阶·初醒","灵","辅助",["引子·朱弓破矢(0)","间奏·四宫策令(1)"],["四宫家传朱红和弓","武器","绿","名门定制灵纹和弓，精准远程点射与战术指挥辅助契合"],["四宫和弓策士","朱弓破矢·精准灵箭点破敌方重心，以冷静指令稳固全队节奏","财阀见习谈判官（熟练）","豪门礼仪交涉、合同漏洞审阅与 L0~L1 贵宾通道通行（限传统商业与礼仪场合，涉及电子终端须由队友代操）","[谈判]"]],"安冬妮娜":["三阶·锐锋","霆","控场",["引子·数据木马注入(0)","间奏·过载电弧(1)","变奏·特洛伊锁链(2)"],["绿洲安全攻防终端","饰品","蓝","L4 绿洲节点自研便携神经防火墙，电子入侵瘫痪与群体控场契合"],["暗网特洛伊控场师","过载锁链·植入电子木马瘫痪义体与全息炮台，打断敌方关键蓄力","深网防火墙架构师（专精）","脑机安全断连保护、抹除曝光度追踪日志与破解加密终端（限非 L0 主控核心直连，须预留散热插件）","[破密]"]],"星街彗星":["三阶·锐锋","光","突击",["引子·彗星闪耀(0)","间奏·连消重击(1)","变奏·蓝星战斧(2)"],["彗星歌姬光刃话筒架","武器","蓝","可变形为高能战斧的星辉麦架，爆发高音与光相突击契合"],["星轨强袭歌姬","蓝星战斧连消·借高音抢拍与连击叠层强行撕裂敌方防线，越战越猛","个人势出身全能演艺企划师（专精）","独立统筹直播剪辑、演出宣发与商业谈判，识破 MCN 霸王合同陷阱并拉高声望与弦币分成","[企划操盘]"]],"星见雅":["六阶·裂霄","霜","突击",["引子·风花居合(0)","间奏·踏雪追影(1)","变奏·霜月连斩(2)","回旋·无尾封刃(2)","赋格·星见流·断空(3)","华彩·终焉奥义·残雪落樱斩(4)"],["讨骸刀·无尾","武器","紫","星见家代代相传的封印妖刀，极寒拔刀居合与大范围霜刃斩击契合"],["虚狩霜刃剑豪","残雪落樱·以高速居合叠满霜寒印记并斩断高危灾魔与虚海裂隙攻势","对空特勤剑道教头（大师）","高危裂隙预警、剑术体能特训与 L0~L1 四科通行豁免（限非违规公务，繁琐文书报备须由队友代签）","[剑勘]"]],"椎名真由理":["一阶·凡俗","光","辅助",["引子·星尘暖语(0)"],["嘟嘟噜星芒缝纫针线盒","饰品","绿","装满彩线布片与急救糖果的手工盒，缝补整备与光相安抚契合"],["微光理智抚慰者","星尘暖语·以光相微芒安抚濒临失控的队友心神，稳固架势并清除疲惫与低阶异常","霓虹街角 Cosplay 裁缝与换装伪装师（专精）","赶制高契合度演出服（提升演艺与交涉魅力）或伪装便服（大幅降低 L0~L4 潜行曝光度）、低价修补受损防具与礼装","[定制伪装]"]],"洛天依":["三阶·锐锋","灵","辅助",["引子·心声初鸣(0)","间奏·华风流韵(1)","变奏·千年食谱颂(2)"],["天钿全息共鸣麦克风","法器","蓝","华风虚拟歌姬专属音律核心，聆听心声与灵相治愈合唱契合"],["心声共鸣歌姬","华风和鸣·以灵相五声旋律抚平队内精神噪波，持续回血并放大全队合奏收益","全息食评寻味官与情绪调音师（专精）","精准锁定各区藏在暗巷的真食材小摊（大幅提升聚餐与休整理智回复）、听出交涉对象的真实情绪与谎言波动","[心声倾听]"]],"流萤":["五阶·镇域","炽","突击",["引子·指令·闪燃推进(0)","间奏·焦土突袭(1)","变奏·火萤Ⅳ型·完全燃烧(2)","回旋·死星过载斩(2)","赋格·飞萤扑火·向死而生(3)"],["熔火骑士装甲·萨姆","武装","紫","格拉默铁骑特制生物机甲，完全燃烧爆发与焦土突击契合"],["熔火铁骑·萨姆","完全燃烧·展开青翠焰翼强破重甲防线，以焦土烈焰终结强敌","机甲热控技师（熟练）","重装散热校准、高危裂隙硬闯破障与 L3 夜市平价补给踩点（过载后须回 L3 或改装车行冷却，避免失熵症加剧）","[热校]"]],"牧濑红莉栖":["二阶·初醒","霆","控场",["引子·脉冲校准(0)","间奏·神经信号干扰(1)"],["脑机脉冲分析平板","法器","绿","天才脑科学家自制神经信号调试仪，过载干扰与霆相控场契合"],["脑机脉冲控场学者","神经回路干扰·以高频霆相脉冲精准打断义体与全息敌军蓄力，暴露回路弱点","神经科学首席研究员与脑机检修师（专精）","低成本修复队友脑机灼伤与义体过载、逆向拆解加密黑匣子与伪造底层信号日志","[脑机逆向]"]],"知更鸟":["四阶·破军","光","辅助",["引子·羽翼轻吟(0)","间奏·同谐咏叹(1)","变奏·千音共鸣(2)","回旋·希望有羽毛和翅膀(3)"],["同谐星翼手杖麦克风","法器","蓝","天环族歌者专属调音手杖，催动群体和声与光相护佑契合"],["天环和声统御者","千音协奏·以光相咏叹重排全队行动节拍，驱散精神噪波并放大合奏收益","跨区巡演大歌者与声场调律顾问（专精）","借顶流声望免签 L1~L2 演艺通行证、压低舆论风波与平息群体骚乱（受舞台抑压协议约束，须守约公开演出或抵消违约金）","[和声安抚]"]],"翡翠":["五阶·镇域","影","控场",["引子·慈玉轻笞(0)","间奏·收债人契约(1)","变奏·盲从之缚(2)","回旋·等价清算(2)","赋格·誓约终局·典押落槌(3)"],["慈玉典押鞭","武器","紫","镶嵌影相契约翠玉的蛇纹长鞭，群体扫击与契约控场契合"],["慈玉典押操盘手","收债人契约·绑定队友叠加攻速与影相蛇影，结算典押印记反噬敌群","云端典押主理人（大师）","高阶弦币融资、稀有装备渠道撮合与违约合同仲裁（严守等价交换，一切赊账皆须写明抵押筹码）","[典押]"]],"耀嘉音":["四阶·破军","光","辅助",["引子·咏叹起拍(0)","间奏·绚烂咏叹调(1)","变奏·星芒切奏(2)","回旋·梦幻协奏曲(3)"],["天琴座星芒话筒","法器","蓝","顶级歌后定制全息声场话筒，高音谐振提振士气与光相支援契合"],["星芒咏叹协奏手","华彩切奏·以光相高音无缝衔接队友攻防轮转，持续抬升全队连携爆发","国民顶流歌后与演艺圈公关王牌（专精）","刷脸开启 L1 VIP 通道与高端酒会、以签名周边或圈内风声置换稀缺情报（注意：私自溜号易触发曝光度飙升与狗仔围堵）","[顶流刷脸]"]],"超绝最可爱天使酱":["一阶·凡俗","灵","辅助",["引子·天使wink与弹幕护盾(0)"],["双马尾霓虹环形补光灯","饰品","绿","超天酱直播标配补光架与弹幕终端，情绪感染与灵相辅助契合"],["赛博电波应援使","满屏打赏结界·以全息弹幕墙吸引仇恨、干扰敌方视线并为全队微幅提振士气","爆款流量操盘手与暗网热搜嗅探者（专精）","一键引爆全城 L2~L3 网络舆论、制造热搜声东击西或追踪匿名水军源头（高风险：过度炒作会同步推高自身压力与曝光度）","[引爆热搜]"]],"阿卡丽":["四阶·破军","影","突击",["引子·我流奥义·寒影(0)","间奏·霓虹霞阵(1)","变奏·隼舞追影(2)","回旋·表里杀缭乱(3)"],["霓虹苦无与镰刀双刃","武器","蓝","离群忍者随身短兵配夜光喷漆烟雾弹，影相突进收割契合"],["霓虹霞阵刺客","表里杀缭乱·借夜光烟幕隐匿切入敌后，以影相苦无双刃精准收割残血目标","L4 地下赛道飞车手与暗巷涂鸦线人（专精）","绕开 L3~L4 垂直安检走排洪密道潜入、以街头声望低价获取改装零件与暗巷风声（须避开四科常规巡线）","[暗巷潜行]"]],"七草羽月":["一阶·凡俗","潮","支援",["引子·万能调度手账(0)"],["283 事务所万能排班手账","饰品","绿","密密麻麻记满全城行程、快捷键与应急备品清单的传奇手账，契合团队后勤与状态稳固"],["潮相全能后勤支援","完美排班·化解队内干扰并梳理出手节奏，为全队提供稳妥续航","283 事务所万能事务员与排班管家（大师）","极乐霓虹界全城打工通与日程统筹大师，可帮队伍压低商业街采买开销、快速预约热门演出与餐饮档期、并从各兼职据点收集一线市井情报","[排班]"]],"伊地知星歌":["二阶·初醒","霆","突击",["引子·铁麦重拍(0)","间奏·音箱回授震爆(1)"],["STARRY 铁架麦克风与复古效果器","武器","绿","沉重耐造的铁制麦架配老牌失真效果器，契合近身镇场与声浪压制"],["霆相镇场突击手","地下回授·借铁麦近身压制与声浪震爆打断敌方蓄力，稳稳护住全场","Livehouse 店长与资深音响制作人（大师）","掌控极乐霓虹界 L4 地下 Livehouse 核心人脉、演出档期与专业调音技艺，可为队伍提供隐蔽安全据点、地下乐圈情报与高水准音响改装","[调音]"]],"伊地知虹夏":["一阶·凡俗","炽","支援",["引子·元气四拍滚奏(0)"],["结束乐队定制枫木鼓棒","武器","绿","握感轻快顺手、附带节奏校准手绳，契合团队鼓舞与稳拍支援"],["炽相鼓点支援手","下北泽节拍·以明快鼓点校准队友节奏并化解慌乱，凝聚全队合力","结束乐队队长与演出统筹（专精）","熟稔极乐霓虹界 L4 地下 Livehouse 运营、乐队排期与街坊人脉，可帮队伍高效统筹补给、联系地下演出场地并打听街区动向","[打拍]"]],"可露凯":["五阶·镇域","蚀","突击",["引子·精英点射(0)","间奏·定点爆破(1)","变奏·战术突进(2)","回旋·毒雾清扫(2)","赋格·极速连斩·416(3)"],["斯库拉·HK416 定制突击步枪","武器","紫","404 小队精英特化蚀相突击步枪配榴弹挂架，契合中近距广域爆破与连环斩杀"],["404 精英蚀相突击队长","定点爆破·以蚀相榴弹与精准连射高效清场，瓦解敌阵并收割失衡目标","极乐外聘战术教官与特勤清剿顾问（专精）","制定零失误突袭方案、核验枪械军备并打通 L0 特勤与 L4 佣兵委托渠道","[清剿]"]],"后藤一里":["一阶·凡俗","灵","支援",["引子·壁橱失真速弹(0)"],["黑色复古电吉他·孤鸣","武器","绿","父亲传下的经典黑金电吉他，契合高速速弹与逆风情绪稳拍"],["灵相孤鸣支援乐手","吉他英雄救场·逆风局奏响高燃独奏稳住全队士气与节奏，化解己方慌乱","吉他英雄与独立词曲手（大师）","极乐霓虹界地下音乐圈匿名顶流「guitarhero」，精通电吉他编曲、器材调试与词曲创作，可借线上号召力为队伍筹措演出票务与地下乐圈情报（忌强行推她上台即兴演讲）","[独奏]"]],"喜多郁代":["一阶·凡俗","炽","支援",["引子·闪耀主唱和弦(0)"],["佩勒姆蓝双切角电吉他","武器","绿","造型亮眼的复古电吉他，契合节奏扫弦与团队士气鼓舞"],["炽相主唱支援手","喜多光环·借明朗主唱与节奏扫弦驱散低迷，源源不断提振全队气势","乐队主唱与社媒人气运营（专精）","极乐霓虹界 L2 潮流街区与社媒红人，擅长现场控氛、视觉宣传与快速拉近陌生人距离，可帮队伍轻松打通街头商铺与演艺宣传渠道","[热场]"]],"山田凉":["一阶·凡俗","霜","控场",["引子·深蓝低频切音(0)"],["白蓝复古四弦电贝斯","武器","绿","历尽淘货所得的经典低音贝斯，契合低频控场与冷静作曲"],["霜相低音控场乐手","深蓝定音·以冷冽低频贝斯压制敌方急躁攻势，牢牢托住全队节拍","独立编曲与低音贝斯手（专精）","精通原创编曲、二手乐器鉴宝与极乐霓虹界冷门唱片黑市门路，可帮队伍以实惠价格淘到高性价比音频器材并识破赝品（忌把零花钱直接全借给她）","[鉴宝]"]],"帕南·帕尔默":["三阶·锐锋","无相","射击",["引子·消音点射(0)","间奏·漂移掩护(1)","变奏·守望穿甲(2)"],["守望·消音重型狙击步枪","武器","蓝","阿德卡多定制大口径消音狙击步枪，契合远程穿甲点杀与公路掩护狙击"],["流浪者穿甲狙击手","守望破甲·以大口径消音狙击洞穿掩体与重甲，精准清除高危目标","阿德卡多外环车队领航员与改车师（大师）","规划避开财阀封锁的隐秘高速撤离路线、极限抢修载具并调动外环流浪者补给支援","[飙车]"]],"星野露比":["一阶·凡俗","阳","支援",["引子·星眸应援(0)"],["红宝石星芒无线麦","饰品","绿","新生 B 小町定制舞台无线麦克风，契合振奋士气与闪耀应援"],["新星舞台应援歌者","璀璨星眸·以元气歌声与舞台感召提振全队士气、驱散低迷状态","新生 B 小町人气偶像与舞者（专精）","借高人气商演与短视频直播快速聚拢声望，打通 L2 演艺圈与粉丝应援情报网","[打歌]"]],"柏妮思·怀特":["四阶·破军","炽","突击",["引子·直火特调(0)","间奏·燃油泼洒(1)","变奏·旋舞烈焰(2)","回旋·灼心狂欢(2)"],["双持燃油喷火器·灼心摇壶","武器","蓝","双臂挂式高能火焰喷射器兼特调摇壶，契合近中距烈焰旋舞与持续灼烧压制"],["烈焰旋舞突击手","燃油狂欢·以双持喷火器叠加灼烧并引爆高额火浪，持续压垮敌阵防线","卡吕冬首席特调饮师（大师）","调制提神醒脑、恢复精力与增强火抗的独家燃油特调，借派对气氛快速融冰套取 L3~L4 街区情报","[调饮]"]],"格蕾丝·霍华德":["三阶·锐锋","霆","控场",["引子·高频射钉(0)","间奏·跳雷布网(1)","变奏·过载拆解(2)"],["重工电磁钉枪与手雷包","武器","蓝","白祇重工自研高频射钉枪与感电手雷，契合中距游走点射与大范围感电控场"],["重工感电控场技师","结构拆解·以高频电磁射钉与感电手雷瓦解敌方护甲并封锁走位","白祇重工首席机械研发师（宗师）","改装载具、精修高阶装备、破解机械机关并定制随身战术小装置（全区机械工坊通用）","[改机]"]],"齐藤美弥子":["一阶·凡俗","灵","支援",["引子·铁腕统筹(0)"],["草莓娱乐社长合约公文包","饰品","绿","内置公关话术手册与保密协议的真皮公文包，契合临场调度与风险兜底"],["演艺公关后勤统筹","危机止损·以冷静调度清除全队负面干扰，稳住攻防节奏","草莓娱乐社长兼金牌经纪人（大师）","演艺资源谈判、舆情危机公关、合同防坑与高溢价商业变现（限极乐演艺与商业谈判体系）","[公关]"]],"三角初华":["一阶·凡俗","曜","支援",["引子·悲叹星弦(0)"],["悲叹星弦","武器","绿","象牙白配暗金饰纹的七弦主音电吉他，清音澄澈、失真凌厉，专为重金属主唱定制"],["星幕咏叹主唱","穿透圣咏·以高穿透力声乐撕破音墙与精神阴霾，持续拉升队友士气","人气主唱与词作者（大师）","高传唱度词曲创作、大型演艺场馆通告对接与舆论暖场（限极乐演艺圈体系）","[献唱]"]],"丰川祥子":["二阶·初醒","黯","控场",["引子·忘却序曲(0)","间奏·人偶丝线(1)"],["忘却之钥","武器","绿","黑银哥特风双层便携合成器键盘，键感清脆，适合高密度编曲与舞台控场"],["哥特剧场指挥","忘却节拍·以精准钢琴乐句压制敌方拍势并强行拉齐己方出手节奏","古典钢琴作曲家（大师）","高品质编曲谱写、舞台剧本企划、快速筹措商业演出档期（限极乐演艺圈与正规舞台体系）","[谱曲]"]],"千早爱音":["一阶·凡俗","炽","支援",["引子·千早闪耀(0)"],["千早闪耀","武器","绿","樱粉配珍珠白烤漆电吉他，轻便上镜，适合节奏扫弦与舞台气氛调动"],["元气破冰乐手","高光破冰·以乐观直率的气场冲散队伍低气压与精神干扰","潮流造型与社媒宣发师（专精）","演出服装配色设计、街头热度预热与轻度公关破冰（限极乐潮流与演艺圈）","[造势]"]],"夏洛蒂":["三阶·锐锋","霜","控场",["引子·取景抓拍(0)","间奏·冷色构图(1)","变奏·全方位确证(2)"],["温亨廷先生","武器","蓝","枫丹特制发条留影机法器，兼顾高速取景存证、冰霜定格控场与澄澈疗愈霜雾"],["霜镜取景控场","全方位确证·借留影机锁定敌方破绽并铺开冰霜定格力场兼顾团队回稳","王牌调查记者（大师）","深度线索交叉核验、现场高清留影铁证、拆穿商业谣言与舆论维权（限极乐媒体与联盟法务/商界体系）","[取证]"]],"姬海棠果":["四阶·破军","风","控场",["引子·疾风快门(0)","间奏·连拍追焦(1)","变奏·远眼念写(2)","回旋·全景特写(2)"],["黄格纹念写翻盖手机","饰品","蓝","贴满爱心贴纸并挂着毛笔饰件的念写手机，契合远眼索敌与快门控场"],["疾风念写控场记者","远眼快门·以高空风翼与念写连拍锁定弱点、破除隐匿并打断敌方蓄力","花果子念报主笔与暗网热搜主编（大师）","隔空念写检索目标行踪、操控 L2 舆论热搜造势并快速获取全区八卦情报","[念写]"]],"射命丸文":["五阶·镇域","疾","突击",["引子·疾风抓拍(0)","间奏·风符·天狗报喜(1)","变奏·旋风·红叶扇(2)","回旋·塞符·山神渡御(3)","赋格·幻想风靡(4)"],["烈风枫扇","武器","紫","绘有赤红枫纹的千年天狗团扇，配复古高速快门胶片相机，兼具掀风破阵与瞬间抓拍破绽之能"],["最速疾风天狗","幻想风靡·以碾压级高敏先攻连续抢拍穿刺，借烈风撕碎敌方阵脚","王牌舆论主编（大师）","极速全城情报侦察、舆论造势引爆热搜、跨区号外传讯（限极乐媒体与联盟公开/灰域情报网）","[号外]"]],"德克萨斯":["四阶·破军","霆","突击",["引子·双剑快斩(0)","间奏·迅捷突袭(1)","变奏·缄默追刃(2)","回旋·剑雨·霆落(2)"],["企鹅物流源石双剑","武器","蓝","双侧便携源石霆相短剑，契合高速突袭与广域剑雨控场"],["双剑霆雨突击手","剑雨定身·以双剑高速切入并降下源石霆雨，击溃并定身广域敌群","企鹅物流王牌速递与车手（大师）","极速跨区保密押运、暗巷飙车突围与打通极乐至千夏跨区物流暗线","[速递]"]],"托帕":["五阶·镇域","炽","射击",["引子·负债证明(0)","间奏·支付困难(1)","变奏·涨势喜人(2)","回旋·强制清收(2)","赋格·扭亏为盈·账账冲锋(3)"],["黄玉基石短铳与账账寻宝仪","武器","紫","战略投资部定制炽相短铳与次元扑满协同仪，契合弱点标定与高频追击"],["炽焰追击投资总监","负债标定·以短铳标定敌方死穴并指挥账账高频追击，持续扩大全队收割收益","云端战略投资部不良资产清收总监（大师）","精准估值寻宝、重组坏账砍价、打通 L0 云端金融通道并借账账嗅探隐藏高价值藏品","[估值]"]],"拉普兰德":["五阶·镇域","蚀","突击",["引子·锯齿斜斩(0)","间奏·精神摧毁(1)","变奏·日晷连斩(2)","回旋·狼魂狂袭(2)","赋格·叙拉古绝响·狼影(3)"],["叙拉古狼牙锯齿双刃","武器","紫","双持叙拉古定制锯齿长刃，契合远程狼魂剑气与沉默破法强袭"],["狂狼破法双刃剑豪","狼魂封缄·以双刃剑气穿透敌阵并强行沉默敌方特殊增益与蓄力","地下赏金斗场狼魂猎手（专精）","震慑 L4 地下黑帮、速通赏金斗场生死擂并强行索取高额悬赏与暗巷通行权","[猎狼]"]],"早坂爱":["二阶·初醒","无相","支援",["引子·隐蔽干扰(0)","间奏·完美善后(1)"],["四宫特制多功能隐蔽终端","饰品","绿","集反窃听、门禁破译与微型防身电击于一体的近侍终端，契合侦察支援与战术脱身"],["全能近侍战术支援","多面策应·以反窃听干扰与极速善后清除全队异常并抢占先手","四宫家全能近侍女仆与变装特工（宗师）","无缝变装潜入 L0~L4 任意场所、反窃听情报收集、全能后勤烹饪与替全队完美兜底善后","[变装]"]],"桃喰绮罗莉":["二阶·初醒","灵","控场",["引子·庄家发牌(0)","间奏·规则反转(1)"],["百花王纯银赌筹盒","饰品","绿","镌刻百喰家徽的纯银筹码匣，契合心理博弈、规则压制与局势控场"],["顶塔心理控局庄家","水族箱俯瞰·以绝对博弈威压扰乱敌方阵脚，反转攻防节奏","云端顶塔博弈庄家与家主（宗师）","制定 L0 顶层商业与赌局规则、以极高赔率撬动巨额弦币筹码并调动百喰财阀暗线人脉","[控局]"]],"若叶睦":["一阶·凡俗","幽","守护",["引子·死湖低鸣(0)"],["死湖七弦琴","武器","绿","深黑哑光七弦电吉他，低频浑厚稳定，兼顾乐队音墙与阵前守护"],["静默音墙卫士","七弦护壁·以极稳低频扫弦构筑厚重护阵，替队友缓冲冲击与干扰","温室蔬果培育师（专精）","在极乐高价食材环境中稳定培育天然新鲜蔬果、静心修缮乐器弦轴","[采摘]"]],"蛇喰梦子":["二阶·初醒","灵","控场",["引子·看破老千(0)","间奏·全押豪赌(1)"],["绯红家徽发簪与筹码匣","饰品","绿","随身携带的精致赌筹与蛇喰家饰，契合识破欺诈与高风险心理控场"],["极限破局赌狂","看破骗局·拆穿敌方伪装与蓄力破绽，以高风险博弈激发全队暴击潜能","地下赏金斗场破局赌狂（大师）","识破一切黑市赌局与欺诈机关、在 L4 赏金斗场与 L0 贵宾厅以小博大套取巨额弦币与机密抵押物","[豪赌]"]],"长崎爽世":["一阶·凡俗","柔","支援",["引子·暮色柔弦(0)"],["暮色柔弦","武器","绿","暖棕木纹五弦电贝斯，低音醇厚柔和，最擅托底节奏与安抚队内波动"],["贝斯稳态调和","低音托底·以沉稳贝斯律动化解队友焦虑与干扰，稳住持续作战节奏","演艺事务协调员（专精）","人情斡旋、排练室与茶歇统筹、缓和商业摩擦（限极乐演艺与日常商社体系）","[斡旋]"]],"井芹仁菜":["一阶·凡俗","炽","突击",["引子·有刺呐喊(0)"],["有刺呐喊","武器","绿","艳红复古单线圈电吉他配金属手持麦，音色锋利直率，契合硬核街头摇滚突击"],["逆风摇滚主唱","有刺呐喊·以毫不妥协的摇滚爆发撕开敌方压制并拉升自身攻势","独立乐队主唱与词作（专精）","地下 Livehouse 暖场集气、直击痛点的街头宣发与反击恶意舆论（限极乐地下音乐圈）","[嘶吼]"]],"兔田佩克拉":["二阶·初醒","炽","控场",["引子·胡萝卜礼花(0)","间奏·野兔陷阱阵(1)"],["野兔惊喜炮","武器","绿","蓝白配色胡萝卜造型全息道具发射筒，专擅制造混乱烟花与趣味陷阱控场"],["整活陷阱控场","野兔陷阱阵·以出其不意的滑稽机关打断敌方节奏并制造混乱破绽","顶流综艺企划主播（大师）","全网引爆直播热度、奇葩综艺策划筹资与迅速转移舆论焦点（限极乐直播与 MCN 体系）","[整活]"]],"卡莎":["六阶·裂霄","疾","射击",["引子·体表活肤(0)","间奏·艾卡西亚暴雨(1)","变奏·虚空索敌(2)","回旋·极限超载(3)","赋格·猎手本能(4)","华彩·星雨终幕(5)"],["艾卡西亚暴雨","武器","紫","紫黑流光活体共生肩炮与护臂，兼具高机动离子连射与强力能量护盾"],["虚空星雨游击手","猎手本能·高速闪袭切入敌阵侧翼，以满载电浆印记的离子弹幕完成收割","顶流首席编舞与灾魔侦查员（大师）","顶级舞台编舞统筹、裂隙异常预警与高规格演出安全护卫（限极乐演艺圈与防壁巡防）","[领舞]"]],"多萝西·黑兹":["二阶·初醒","霆","支援",["引子·五级指枪(0)","间奏·猫耳干扰(1)"],["改造五级指枪与猫耳干扰器","武器","绿","隐蔽于仿生指节内的微型火控与可伸缩猫耳状信号干扰组件，灵巧隐蔽"],["电子干扰奇袭手","猫耳全频扰断·瞬间屏蔽敌方通讯与瞄准锁定，为己方制造出其不意的反击空档","灰域读心情报客与陪伴师（专精）","暗巷风声打听、识破谎言与情绪疏导","[探风]"]],"娜塔莎":["三阶·锐锋","灵","支援",["引子·仁慈的背面(0)","间奏·爱救护与抉择(1)","变奏·新生之礼(2)"],["地火医疗榴弹炮","武器","蓝","由重型单兵榴弹发射器改装的战地医疗武装，兼备物理震荡压制与广域药雾急救"],["战地丰饶医师","新生之礼·集单体净除、全队广域续航与震荡削弱于一体，稳固全队生死底线","下层区全科名医与地火统筹者（宗师）","高阶急救疗伤、神经毒素解析、平价医药筹措与底层街坊威望","[施诊]"]],"帕瓦":["四阶·破军","蚀","强攻",["引子·血刃突刺(0)","间奏·凝血救急(1)","变奏·千吨血锤(2)","回旋·血矛齐射(3)"],["凝血战锤与血矛","武器","蓝","以血之魔人权能瞬时塑形的赤红巨锤与长矛，收放自如、砸击势大力沉"],["血器狂袭魔人","凝血塑兵·以自身血气瞬间铸造巨锤与矛阵，兼具暴力破盾与战地应急止血","暗巷寻踪猎手与撸猫大王（熟练）","血迹嗅探、威吓暗巷混混与快速亲近猫科小动物","[血嗅]"]],"河原木桃香":["二阶·初醒","霆","突击",["引子·失控扫弦(0)","间奏·星尘反拍(1)"],["失控星尘","武器","绿","灰蓝定制双拾音器电吉他，失真颗粒粗粝饱满，兼具街头爆发与强力破防"],["硬核摇滚突击手","失控强音·以凌厉失真扫弦强行撕开敌方防线并拉起全队冲势","独立摇滚吉他手与编曲师（大师）","硬核摇滚编曲、识破演艺霸王合同、地下演出资源对接（限极乐地下音乐与酒吧圈）","[即兴]"]],"芙宁娜":["四阶·破军","溟","强攻",["引子·孤心沙龙(0)","间奏·众水歌者(1)","变奏·荒芒流转(2)","回旋·万众狂欢(3)"],["静水流涌之辉","武器","蓝","蓝金镶钻礼仪手杖状单手剑，挥舞间带出澄澈水弧与荒芒流光"],["荒芒剧场统御者","万众狂欢·以戏剧聚光与水形沙龙双态联动，兼顾持续压制与全队增益","传奇戏剧导演与全息大明星（宗师）","舞台统筹、舆论造势、识破拙劣演技与贵宾席特权（限演艺与社交场合）","[谢幕]"]],"芹泽朝日":["一阶·凡俗","曜","突击",["引子·跃光步频(0)"],["闪耀直觉","防具","绿","红黑赛博风全息感应步频短靴，轻盈高弹，赋予舞台级变拍机动与闪避"],["直觉变拍奇兵","跃光冲刺·凭天生舞感绕开正面防线，抢占先手节奏直击破绽","舞台直觉舞者与街头探索者（专精）","快速发掘街区隐藏捷径与新奇机关、引爆现场舞台热度（限极乐商业街与演艺圈）","[寻趣]"]],"萨勒芬妮":["三阶·锐锋","灵","支援",["引子·清籁穿云(0)","间奏·聚和心声(1)","变奏·炫音返场(2)"],["星籁共鸣麦与蝶翼悬浮台","武器","蓝","海克斯水晶打造的蝶翼扩音悬浮台与星光麦克风，兼具机动走位与全频和声增幅"],["星籁共鸣歌者","聚和心声·以灵魂和声串联全队护盾治愈与魅惑控场，把战局节奏拉入己方节拍","全息创作歌手与情绪调音师（大师）","群体情绪安抚、快速拉近陌生人信任、编曲与人气造势","[共鸣]"]],"镜音铃":["四阶·破军","曜","支援",["引子·橘光扫弦(0)","间奏·高音过载(1)","变奏·双声和鸣(2)","回旋·镜面疾走(3)"],["镜面橘光","武器","蓝","明黄配色全息扩音电吉他与声波袖套，高音穿透极强，兼具电音支援与音浪压制"],["电音高音领唱","镜面疾走·以高亢电音节拍强行提速全队并震碎敌方精神干扰","全息电音歌姬与声场调音师（大师）","全息演播声场校准、大型舞台引流暖场与信号抗干扰调优（限极乐演艺与全息声网）","[调音]"]],"久岐忍":["四阶·破军","霆","守护",["引子·忍流苦无(0)","间奏·越祓雷草之轮(1)","终章·御咏鸣神刈山祭(3)"],["越祓雷草之轮","武器","蓝","缠绕雷光草环的苦无与鞭刃，割裂邪祟的同时以雷环持续治愈全队"],["雷环持续群疗守护忍","越祓草轮·全队高频续航并兼顾近身挂雷反制","全能律法调解官与多证公证师（专精）","律法保释捞人、商事契约审查、应急疗伤与后勤万能兜底","[守护]"]],"久田泉奈":["三阶·锐锋","霆","突击",["引子·手里剑快投(0)","间奏·烟雾瞬身(1)","变奏·泉奈流连斩(2)"],["「泉奈流」超级忍具（百式冲锋枪）","武器","蓝","绘满碎花与小狐狸装饰的百式初期型冲锋枪，能配合烟雾弹连射，也能用来替主公敲背按摩"],["影行突击忍者","烟雾瞬步·借高机动烟雾位移绕开正面防线，高频点杀敌方后排与脆皮目标","夜市屋檐哨探与急件信使（专精）","高空视野侦察、追踪气味与动静、飞檐走壁传递急件并提前预警埋伏","[突击]"]],"九条裟罗":["五阶·镇域","霆","辅助",["引子·鸦羽疾射(0)","间奏·乌羽霆召(1)","终章·煌煌千道镇式(3)"],["天狗雷羽长弓","武器","紫","黑羽刻纹重弓，箭矢落地可张开乌羽雷阵增幅全队攻势"],["天狗雷阵增幅弓将","乌羽号令·以雷霆箭阵持续为全队叠加强力攻势增益","神宫治安统领与军备律法督察（专精）","调动哨卡巡查权限、识别违禁兵械与高空侦察","[辅助]"]],"信浓":["七阶·霸主","灵","辅助",["引子·蓝蝶初醒(0)","间奏·梦纱拂尘(1)","变奏·浮世予兆(2)","回旋·云尾安眠(2)","赋格·蝶影迷廊(3)","华彩·星海祈梦(4)","狂想·万梦归宁(5)"],["梦蝶星纱羽织","防具","橙","织入高天月华与梦蝶灵丝的轻盈羽织，专精群体净化、续航与预兆辅助"],["梦蝶灵狐续航辅助师","浮世梦域·以预兆感知与群蝶灵雾稳固全队血线与理智","峰顶占梦师与安神熏香调配师（专精）","提前预警行程凶兆、调配安神梦香加速全队休整恢复（限高天神原梦境与祈福体系）","[辅助]"]],"八云蓝":["七阶·霸主","灵","控场",["引子·式神算筹(0)","间奏·狐火封道(1)","变奏·奇门遁甲(2)","回旋·十二神将(2)","赋格·九尾旋风(3)","华彩·饭纲权现(4)","狂想·八云式阵全开(5)"],["八卦朱砂式神帽","饰品","橙","贴有八云紫亲笔符箓的式神冠饰，精于高阶演算控场与结界护阵"],["九尾演算控场师","奇门式阵·借多尾灵压与精准算筹打断敌方节奏并稳固己方防线","境界里院大管家与账目推演师（专精）","核验结界异常、统筹高天香火与补给账目并提前推演隐患（限高天神原结界与政务体系）","[控场]"]],"八坂神奈子":["八阶·半神","风","守护",["引子·乾风起势(0)","间奏·御柱镇岳(1)","变奏·神代注连(2)","回旋·风神断罪(2)","赋格·四柱封域(3)","华彩·山坂狂岚(4)","狂想·军神庇护(4)","交响·神祭御柱降临(5)"],["乾神注连真澄镜","防具","橙","悬于胸前的真澄之镜与背后神代注连绳法器，精于全队护盾与御柱反击"],["山岳军神护阵者","四柱神护·以御柱与注连结界稳扛重击并反推战线","香火实业家与跨区技术斡旋者（专精）","撬动神社香火资源、促成高天与千夏/岁时的能源与祭典合作（限神道与商贸交涉体系）","[守护]"]],"八意永琳":["八阶·半神","灵","辅助",["引子·药矢点穴(0)","间奏·星辉清祓剂(2)","赋格·天网蛛丝捕蝶之法(3)","交响·奥义·天穹密药·蓬莱圣辉(5)"],["天之麻迦古弓","武器","橙","两头系着粉色大蝴蝶结的无弦月都神弓，可搭射星辰药矢精准清祓妖毒与虚海残污"],["月都秘药全能辅控师","秘药清祓·全队高额续航与异常净化，兼顾远程星矢破防","月之头脑首席大药师（专精）","诊治疑难妖毒、净化虚海残污、炼制高阶恢复与增益秘药","[制药]"]],"冲田总司":["六阶·裂霄","风","突击",["引子·缩地拔刀(0)","间奏·诚之旗帜(1)"],["菊一文字则宗","武器","紫","弧度优雅的古传太刀，剑身极轻且锋锐绝伦，随极速步法可斩出无声真空刃"],["极速缩地单点刺客","无明突刺·极速跨格抢攻与高暴击斩杀，避免久战消耗","警备巡逻与疾行斥候（专精）","凭超群步法先行探路、截停逃敌与敏锐察觉暗杀埋伏","[巡检]"]],"加贺":["六阶·裂霄","霜","守护",["引子·苍炎截击(0)","间奏·白狐护阵(1)","变奏·寒霜轰炸(2)","回旋·武人反震(2)","赋格·苍狐御空阵(3)","华彩·一航战·冰炎镇域(4)"],["一航战蓝白飞行甲板","防具","紫","可化出苍蓝霜火式神机群的舰装法器，制空拦截与结界守护契合"],["制空铁壁守护者","苍炎御阵·依托蓝火式神机群构筑立体防空与护盾结界，替队友稳稳扛住正面强攻","商盟护卫统领与战地善后参谋（专精）","提前排查行军暗桩、统筹后勤账目赔付并在危机时冷静制定撤离与护卫方案","[警戒]"]],"勇美枫":["三阶·锐锋","光","守护",["引子·淑女礼步(0)","间奏·跃前庇护(1)"],["甲虫徽记修行小伞","防具","蓝","印着百鬼夜行纹样与甲虫贴纸的便携和伞，伞骨藏有光相强化盾架"],["高机动护盾守护者","跃位护盾·快速切入受压格位套盾保人，惧怕破盾真伤与持续压血","林野昆虫采集与元气跑腿员（专精）","擅长林间追踪小生物、采集稀有甲虫与树胶草药，街坊杂务跑腿效率极高","[采虫]"]],"千织":["四阶·破军","曜","突击",["引子·心织刀流(0)","间奏·羽袖一触(1)","终章·二刀之形·比翼(3)"],["有乐御帘切","武器","蓝","双持短刃配自律人偶「袖」，高速剪裁斩击兼具协同追击"],["双刃人偶协同突击手","比翼协同·借人偶「袖」持续追加后台斩击与破盾","高定织甲名匠与灵丝工艺师（专精）","定制高防礼服护具、鉴定织物材质与情报穿针引线","[突击]"]],"千鸟满":["三阶·锐锋","蚀","控场",["引子·彩烟扰视(0)","间奏·满氏爆竹阵(1)","变奏·特制灼炎霰射(2)"],["「满氏流」溢流霰弹枪","武器","蓝","在民用战术霰弹枪下加挂副管的自改忍具，能连发自制烟火与彩烟弹，装填时偶尔会把弹壳掉在自己头上"],["烟幕道具控场手","七彩遮断·借自制彩烟与连环爆竹切断敌方视线与施法节奏，制造战术混乱","夜市自媒体探店博主与土法忍具匠（专精）","搜集街头秘闻八卦、拍摄留证、制作简易烟雾与信号道具并精准发掘隐藏食摊","[控场]"]],"和乐千世":["三阶·锐锋","潮","控场",["引子·鬼火试笔(0)","间奏·五七五火雨(1)","终章·百鬼幽焰大俳句(3)"],["鬼火榴弹炮","武器","蓝","涂有青蓝「鬼」字的白色转轮榴弹发射器，轰出幽蓝灵焰区域持续灼烧与减速"],["鬼火域控榴弹手","灵焰铺场·以持续范围幽蓝鬼火限制敌阵走位与行动","百鬼俳句诗人与灵脉直觉采风使（专精）","安抚暴躁妖怪情绪、直觉勘破隐秘线索与民俗诗文采风","[控场]"]],"四季映姬·亚玛萨那度":["八阶·半神","灵","控场",["引子·悔悟敲打(0)","间奏·净玻璃之镜(2)","赋格·是非曲直裁判(3)","交响·奥义·审理·最终审判(5)"],["净玻璃之镜与悔悟之棒","武器","橙","映照过往善恶罪业的神器双宝，裁定黑白并降下因果重击"],["因果裁决高位控场手","净镜断罪·驱散强敌增益并按罪业层数施加高额镇压","冥途最高裁判长与真相核验官（专精）","识破一切伪证与谎言、威慑冥界亡魂并合法调解高阶律法纠纷","[明镜]"]],"堕姬":["五阶·镇域","蚀","控场",["引子·锦缎抽击(0)","间奏·花魁缚足(1)","变奏·八重带斩(2)","回旋·织网封廊(2)","赋格·绛樱绞杀阵(3)"],["血鬼术·八重绯红锦缎","武器","紫","可随心伸缩硬化如刀的华贵腰带，大范围束缚与多线切割契合"],["锦缎天网控场手","八重封锁·展开多线伸缩锦缎封死狭窄街巷与回廊，禁锢并撕裂敌方阵型","绛樱游郭花魁阁主理与高定鉴赏师（专精）","精准鉴赏珠宝丝绸真伪、借游郭暗网打探达官大妖秘闻并拿捏高规格交涉场","[控场]"]],"天地妮娅":["四阶·破军","风","控场",["引子·南部鸣镝(0)","间奏·百鬼策反弹(1)","终章·阴阳万象大戏台(3)"],["阴阳部部长之枪（南部十四式）","武器","蓝","阴阳部特制手枪，配合灵符弹夹扰乱敌阵并降防"],["风相诡计削防控场手","灵符破阵·大范围削弱敌方防线并打乱敌方节奏","神宫公关策士与八重堂爆款企划（专精）","舆论造势、危机公关、情报套话与商贸议价","[控场]"]],"天照":["九阶·冠冕","炎","突击",["引子·神光初曦(0)","间奏·光涤净世(1)","变奏·天晖庇佑(2)","回旋·无灭协鸣(2)","赋格·神辉净秽(3)","华彩·金轮裁决(4)","狂想·高天永昼(4)","交响·十二光翼齐鸣(5)","安魂·神圣裁决·终焉破晓(6)"],["高天日轮神镜","饰品","红","承载高天原光之神格的至高神镜，能引落神圣裁决破邪诛暗并照彻万物本源"],["高天太阳冠冕突击神姬","无灭天晖·以至高圣炎破盾净秽并与队友同频协战压制全场","高天律法裁决者与人间晴雨祝祷师（专精）","驱散大规模阴晦诅咒、祈晴稳固行程并裁定高阶神明契约（限高天神原太阳法则与神道体系）","[突击]"]],"宫本武藏":["七阶·霸主","风","突击",["引子·双剑水火(0)","间奏·第五势连破(1)"],["二天一流铭刀·火水","武器","橙","伴随大剑豪穿梭异界的长短双刀，一刀炽烈如火一刀澄明如水"],["双刀连击破势主C","天眼第五势·高阶单点爆破与拆盾专家，忌被多层控场风筝","流浪大剑豪与危境开路先驱（专精）","凭超凡直觉避开险境陷阱、直接劈开物理封锁门障并镇住江湖宵小","[试剑]"]],"宵宫":["四阶·破军","炎","突击",["引子·烟火齐射(0)","间奏·琉金焰硝(1)"],["长野原飞雷弦弓","武器","蓝","缠满注连绳的红漆长弓，弓臂内置耐热硝筒，箭矢离弦即带曳光火尾"],["焰火连射突击手","硝光倾泻·靠高频炎矢与范围火雨压制群敌，遇潮湿暴雨需提前护好火药匣","和风烟火匠人与祭典气氛统筹（专精）","手工制作信号烟花、照明闪光弹与无害驱散烟幕，极易在市井集市打开话匣打听消息","[放烟花]"]],"小野冢小町":["六阶·裂霄","岚","突击",["引子·古钱散掷(0)","间奏·缩地重镰(1)","赋格·彼岸距隔(2)","交响·奥义·换命·不惜身命的死神镰(4)"],["三途摆渡大镰","武器","紫","能随意拉伸或缩近空间距离的死神长柄镰，一挥即断生死阻隔"],["空间操纵重镰突击手","距隔掌控·自由拉近切后或推退敌阵，兼具重镰爆发","三途川死神船夫与冥途引路人（专精）","安全横渡幽冥水域、缩短赶路耗时并从亡魂口中打探旧闻线索","[摆渡]"]],"彼岸花":["七阶·霸主","蚀","控场",["引子·死亡之花(0)","间奏·赤团华护盾(1)","赋格·血海迷香(2)","交响·奥义·血色花海·无尽绽放(4)"],["血色彼岸花冠","饰品","橙","绽放于三途川畔的赤色妖花饰冠，织就赤团华花海吸收执念并反噬强敌"],["花海反制阵地控场手","赤团华域·敌方行动前持续灼蚀并兼具花盾自保","冥途花海执念掮客与秘闻交易人（专精）","嗅探人物隐藏执念、换取冥途与下町隐秘情报并识别幻香毒瘴","[嗅念]"]],"星熊勇仪":["七阶·霸主","烈","守护",["引子·铁腕重拳(0)","间奏·星熊豪饮(1)","变奏·大江山踏步(2)","回旋·断链铁壁(2)","赋格·三步必杀(3)","华彩·怪力乱神(4)","狂想·滴酒不洒·鬼王霸宴(4)"],["朱漆星熊杯与鬼族断链","防具","橙","滴酒不洒的传世鬼王酒碟与重铁枷环，正面硬抗与怪力镇场契合"],["霸主怪力守护者","怪力镇场·以山之四天王绝对体魄吸引火力、震裂阵型，正面硬扛一切重击","酒肆拼酒大当家与公道仲裁者（专精）","轻松震慑黑道闹事者、凭江湖威望调解夜市纠纷并在重体力与破障任务中一力担当","[拼酒]"]],"月城柳":["五阶·镇域","霆","突击",["引子·上弦雷闪(0)","间奏·下弦格挡(1)","赋格·极性流转(2)","交响·奥义·雷霆万钧·双弦断罪(4)"],["时序雷纹薙刀","武器","紫","可切换双架势的精工雷电薙刀，兼具精准格挡与极性紊乱斩击"],["双架势雷电薙刀突击手","极性紊乱·精准格挡反击并高频引爆属性异常","狱卒所首席文武副官与契约审计官（专精）","识破虚假言灵合同、调阅阴阳户籍档案并高效统筹全队行程","[审计]"]],"朝比奈菲娜":["三阶·锐锋","烈","突击",["引子·仁义点射(0)","间奏·祭典连发(1)","变奏·侠客破阵(2)"],["「不义之战」红白路易士机枪","武器","蓝","去除散热套筒、加装铲形握把与47发弹盘的改装航空型路易士机枪，附带白漆双脚架"],["重火压制突击手","阵地倾泻·架枪稳守关键通道并倾泻连绵弹幕，压制敌方前排推进节奏","逢魔夜市向导与庆典安保干事（专精）","熟悉夜市所有捷径与摊位规矩、化解街头口角纠纷并轻松承担重物搬运","[突击]"]],"桑上果穗":["三阶·锐锋","曜","突击",["引子·金穗点射(0)","间奏·神乐贯通(1)","终章·百鬼金穗齐鸣(3)"],["金穗神乐步枪","武器","蓝","绘有金红绳纹的精确步枪，蓄能射击可穿透灵障锁定要害"],["曜相精密狙击手","蓄能穿甲·稳定叠加瞄准层数点杀敌方核心目标","神宫企划统筹与八重堂特刊编辑（专精）","精准排期、预算审查、出版宣发与情报归档","[突击]"]],"桔梗":["六阶·裂霄","灵","辅助",["引子·破魔灵矢(0)","间奏·净魂结界(1)","变奏·死魂引路(2)","回旋·灵力封印(2)","赋格·清祓圣域(3)","华彩·四魂破魔贯星(4)"],["梓木破魔长弓","武器","紫","历经岁月灵力浸润的古巫女长弓，精于远程破魔净化与团队清祓"],["破魔清祓灵箭巫女","破魔净魂·兼具远程封印破盾与全队净化疗愈","古法医者与净秽结界巡查使（专精）","诊治妖毒外伤、清祓虚海残污与诅咒并识破伪装言灵（限草药医理与净化结界体系）","[辅助]"]],"橙":["三阶·锐锋","风","突击",["引子·猫步疾掠(0)","间奏·飞翔韦驮天(1)","变奏·鬼神奇门爪(2)"],["式神翠边小布帽","饰品","蓝","八云蓝亲手缝制的式神护符布帽，稳固鬼神凭依与极速闪避"],["双尾高速奇袭手","飞翔韦驮天·以极速折返突刺撕开敌方防线并打乱仇恨","峰顶飞檐信使与隐径向导（专精）","高速传递高天各层口信、避开夜市死角与水洼并定位隐蔽小吃摊（限高天神原山道与屋檐体系）","[突击]"]],"武藏":["七阶·霸主","霆","守护",["引子·紫电试锋(0)","间奏·重樱壁立(1)","变奏·雷纹震岳(2)","回旋·观星棋阵(2)","赋格·九尾雷铠(3)","华彩·天雷断潮(4)","狂想·武藏镇海斩(5)"],["天雷紫金太刀","武器","橙","以高天玄铁与紫雷灵髓铸就的重樱名刀，刀身雷纹常亮，专精重装守护与反击"],["紫雷重装守护大将","雷铠援护·以自身厚重体魄与紫电护壁接管战线火力并稳住全队节奏","观星坪兵阵弈师与兵器鉴赏家（专精）","预判围攻阵型、统筹营地防务并保养高阶刀剑武装（限高天神原防务与重樱武备体系）","[守护]"]],"水羽三森":["三阶·锐锋","水","辅助",["引子·清泉奉茶(0)","间奏·抚子花席(1)"],["抚子花绣竹茶筅","法器","蓝","刻着百鬼夜行徽印的手工竹制茶筅与随身暖壶，凝聚水相治愈灵气"],["聚拢治疗辅助手","花席聚阵·稳定全队血线与站位节奏，畏惧高爆发单点强切","和风茶道师与团队后勤总管（专精）","手工烹制高品质便当与安神热茶加速伤势休整，擅长礼节交涉赢得市井长辈好感","[奉茶]"]],"河和静子":["三阶·锐锋","灵","辅助",["引子·热茶奉客(0)","间奏·摊车筑垒(1)","变奏·百夜堂大酬宾(2)"],["百夜堂折叠木摊车","防具","蓝","加装强化松木护板的移动茶点车，契合掩体部署与战地补给"],["百夜堂掩体支援师","流动摊垒·快速展开加固茶点餐车吸收火力，并借热茶和果子持续维系全队状态","百鬼夜市茶屋主理与祭典策展师（专精）","砍价采购、统筹庆典摊位收益、快速打听夜市商贩风声并调配行军茶点","[备茶]"]],"泄矢诹访子":["八阶·半神","蚀","控场",["引子·铁轮试探(0)","间奏·土著泥沼(1)","变奏·祟神低语(2)","回旋·遁地潜行(2)","赋格·青蛙百跳(3)","华彩·手长足长(4)","狂想·坤神裂地(4)","交响·泄矢的铁轮神域(5)"],["泄矢玄铁双轮","武器","橙","随古神征战神代的玄铁回旋环，精于地脉控场与祟神削弱"],["坤脉祟神控场者","地脉泥沼与祟神印·以隐蔽穿行与多重减益全面瓦解敌阵节奏","山川地脉勘测与古神密道向导（专精）","提前察觉高天结界地脉暗震、定位隐秘水脉捷径并化解低阶祟咒（限自然地脉与古神遗迹体系）","[控场]"]],"清少纳言":["四阶·破军","炽","突击",["引子·春曙彩弹(0)","间奏·浮世彩笔乱舞(1)","终章·枕草子·春曙抄(3)"],["枕草子·春曙彩笔","法器","蓝","将和歌化为彩色弹幕与折扇冲击波的异彩法具，专破沉闷阵势"],["炫彩弹幕炽相突击手","春曙抄·高速游走倾泻群体炽相爆发并驱散敌方增益","八重堂爆款策展人与民俗潮流写手（专精）","瞬间拉升氛围好感、爆款文案传播与夜市潮流情报网","[突击]"]],"源赖光":["七阶·霸主","霆","守护",["引子·无穷武练(0)","间奏·源氏四天王镇守(1)","终章·牛王招雷·天网恢恢(3)"],["童子切安纲","武器","橙","天下五剑之首太刀，引动牛王招雷平定一切妖邪与突袭"],["雷霆武神守护霸主","无穷武练·以绝对武艺援护全队并以招雷反制一切妖邪","阴阳寮首席武道师尊与源氏家政大师（专精）","高阶武艺特训、震慑妖邪威压与顶配药膳料理","[守护]"]],"珊瑚宫心海":["五阶·镇域","潮","辅助",["引子·水有常形(0)","间奏·海月之誓(1)","终章·海人化羽(3)"],["不灭月华","法器","紫","海贝与珍珠浮雕法器，化海月水幕持续治愈全队并稳固阵线"],["潮汐群疗军师","海月常驻·稳定维系全队生命与净除异常，托底长线硬仗","神宫外务特使与战略兵法参谋（专精）","外交条约斡旋、多套锦囊预案推演与后勤补给统筹","[辅助]"]],"甘露寺蜜璃":["五阶·镇域","炽","突击",["引子·初恋的战栗(0)","间奏·懊恼巡回之恋(1)","赋格·恋猫时雨(2)","交响·奥义·摇摆不定的恋情·乱爪(4)"],["柔韧恋刃日轮鞭刀","武器","紫","如樱色丝带般轻柔却具八倍肌力斩击的奇门长鞭刀"],["樱刃怪力广域突击手","恋刃狂舞·以高力量与超大范围鞭刀横扫压制敌群","下町锻冶座试刃官与大力帮手（进阶）","轻松搬运重型物资、鉴定刃具韧性并在市井商铺收获好感折扣","[试刃]"]],"神里绫华":["五阶·镇域","潮","突击",["引子·神里流冰华(0)","间奏·霰步霜斩(1)","终章·霜灭雪舞(3)"],["雾切之回光","武器","紫","雷光与冰霜凝铸的神里流太刀，蓄势斩击附带霜寒裂锋"],["霜华居合突击手","霰步斩锋·高速冰霜突进并在冻结瞬间衔接高爆发连斩","神乐仪典主礼与贵族政务交涉官（专精）","高规格礼仪斡旋、调阅社奉行档案与雅集情报打点","[突击]"]],"紧那罗":["六阶·裂霄","光","辅助",["引子·宫商清音(0)","间奏·五音庇护(1)"],["玄音五弦琵琶","武器","紫","以千年雷击木与金丝镶嵌宝石制成的神乐琵琶，琴音可化实为护盾与治愈光波"],["五音全能神乐辅助","律音轮转·集群体治疗、驱散净化、护盾与拉条于一身的高难战局定海神针","雅乐作曲师与古曲文献修复师（专精）","弹奏安神曲快速恢复全队理智与疲劳，在祭典与高雅宴席声望","[奏雅乐]"]],"紫式部":["五阶·镇域","黯","辅助",["引子·墨韵和歌(0)","间奏·阴阳净心咒(1)","终章·源氏物语·葵之物怪(3)"],["源氏物语秘卷","法器","紫","封存和歌咒文的紫绫卷轴，展开言灵结界净除异常并压制魔性"],["言灵净心破魔辅助","和歌结界·净化全队异常并精准压制高危魔性目标","古籍总校勘与阴阳和歌文献学家（专精）","破译失传古文秘录、鉴定典籍真伪与言灵结界布设","[辅助]"]],"纺木椿":["四阶·破军","岩","守护",["引子·狸枕筑壁(0)","间奏·安眠吐纳(1)"],["安眠曲铁盾","防具","蓝","涂着百鬼夜行徽记的厚重折边重盾，盾背内侧缝着方便靠睡的软垫"],["嘲讽自愈重装盾卫","眠中铁壁·靠高体质护盾与自愈稳死正面战线，怕高速绕后切后排","修行部静心护卫与营地守夜人（专精）","安稳扎营守夜防偷袭、舒缓全队精神疲劳并在喧嚣市井辟出安静落脚点","[扎营]"]],"缘结神":["六阶·裂霄","灵","辅助",["引子·绯红祝祷(0)","间奏·良缘庇佑(1)"],["千里红线铃","饰品","紫","系着无数祈愿铜铃与永不断裂红线的神明手铃，摇响可牵引灵力共鸣并治愈伤势"],["增伤护盾再动辅助","缘结同心·通过叠加结缘层数大幅拉高队伍上限并赐予爆发额外回合","神明系结缘师与市井情报贩（专精）","大幅提升好感互动效率与NPC交涉成功率，自带全城八卦情报网","[牵红线]"]],"蓬莱山辉夜":["八阶·半神","灵","控场",["引子·蓬莱玉枝(0)","间奏·难题·火鼠皮衣(2)","赋格·永夜归返(3)","交响·奥义·五难题·蓬莱的树海(5)"],["蓬莱玉枝","饰品","橙","缀满五色宝玉的月都秘宝枝条，擅引永恒与刹那之力扭曲弹幕节奏"],["永恒与刹那高位控场手","难题封锁·以多段时序压制打断敌方连招并稳控全场节奏","月都古器鉴赏家与博弈设局人（专精）","识破古物赝品、化解空间迷雾陷阱并在高阶交涉中占据上风","[鉴宝]"]],"藤原妹红":["七阶·霸主","炽","突击",["引子·凯风快晴烈拳(0)","间奏·火鸟之翼(2)","赋格·不死鸟浴火(3)","交响·奥义·蓬莱·凯风快晴飞翔脚(5)"],["不死鸟火符","饰品","橙","缠绕蓬莱不灭之炎的古旧护符，越战越烈并可灼破迷雾结界"],["蓬莱不死炎拳突击手","浴火强攻·以高体质扛伤换血，借不死鸟烈焰持续破阵","迷途竹林向导与炭火烤串匠（专精）","识破迷雾幻境、安全引路野外险境并以热食大幅恢复全队体能","[引路]"]],"蝴蝶忍":["五阶·镇域","蚀","辅助",["引子·蝶之舞·戏弄(0)","间奏·紫藤清祓剂(1)","赋格·蜂牙之舞·真靡(2)","交响·奥义·蜈蚣之舞·百足蛇腹(4)"],["紫藤毒日轮细剑","武器","紫","刃尖镂空藏毒的轻巧突刺佩剑，专克妖鬼毒瘴与虚海污秽"],["紫藤剧毒清祓辅攻手","虫息淬毒·高速挂毒削弱强敌并兼顾全队解毒急救","下町蝶屋主理医师与药毒调配师（专精）","急救重伤、配制紫藤驱妖药剂并精准识别毒物成分","[解毒]"]],"赤城":["六阶·裂霄","烈","突击",["引子·赤焰纸鹤(0)","间奏·先手制空(1)","变奏·红莲俯冲(2)","回旋·九尾执念火(2)","赋格·绯红饱和轰炸(3)","华彩·一航战·赤炎天幕(4)"],["一航战赤漆飞行甲板","武器","紫","可唤出赤炎式神舰载机群的舰装法器，先手爆发与范围轰炸契合"],["先手空袭突击手","一航先制·抢在开局第一时间展开饱和航空轰炸，以烈焰弹幕瓦解敌方后排","高阶交涉雅客与狐嫁商盟贵宾（专精）","拿捏高端宴席与商路谈判、以重樱人脉调集稀缺物资并看穿他人虚实","[突击]"]],"铃仙·优昙华院·因幡":["五阶·镇域","灵","控场",["引子·指枪弹幕(0)","间奏·幻象迷踪(1)","赋格·狂气之瞳(2)","交响·奥义·国士无双的狂气红月(4)"],["狂气红瞳指枪","武器","紫","以波长波动驱动的月兔手铳，可令敌阵视觉错位并打断蓄力"],["月兔波长控场射手","狂气失焦·以幻象与波长干扰瓦解敌方命中与蓄力节奏","永远亭外勤药贩与草药配伍师（进阶）","低价采买常用灵药、识别毒草陷阱并快速包扎外伤","[辨药]"]],"铃彦姬":["六阶·裂霄","烈","辅助",["引子·振铃引火(0)","间奏·驱寒暖舞(1)","变奏·焰刃铃斩(2)","回旋·心火永明(2)","赋格·天钿炽舞(3)","华彩·五山火祭(4)"],["天钿火焰神乐铃刀","武器","紫","缀满金铃与不灭圣火的神乐礼器，净化续航与烈焰反击契合"],["圣火神乐支援舞姬","心火永明·以不灭圣火净化寒毒、维系全队血线，并借灼燃火环反制强攻","神乐仪典领舞与驱寒净灵师（专精）","驱散极寒环境与虚海阴秽、提振行军士气并主持高规格神域庆典","[辅助]"]],"铃鹿御前":["七阶·霸主","炎","突击",["引子·麓鸣斩(0)","间奏·万羽齐发(1)"],["大岳丸遗刃","武器","橙","漆黑刃身流转金红海焰的双手巨剑，可随妖力切换为重弓形态，劈砍带起破浪风雷"],["御海双形炎武霸主","逐浪破阵·兼具重剑近战破甲与万羽远程压制，在多敌混战与 Boss 攻坚中皆为顶梁柱","水路航运统筹与义贼商队统领（专精）","打通水上走私/正经航线折扣，震慑码头地痞并辨识海产珍宝","[巡海]"]],"雪女及川冰丽":["四阶·破军","霜","守护",["引子·雪化妆(0)","间奏·冰霜障壁(1)","赋格·诅咒的吹雪·风声鹤唳(2)","交响·奥义·雪女极寒结界(4)"],["寒霜织雪围巾","防具","蓝","凝聚雪女冷气的白蓝针织长巾，可瞬间凝冰封存执念信件与结盾护主"],["极寒冰盾忠诚守护者","霜雪护主·全队稳固冰盾与风雪冻结控场","亡灵邮局寒霜分拣员与保鲜冰匠（进阶）","冰封保鲜珍稀药材与易腐信物、酷暑降温并解读残存执念","[冰封]"]],"雷电将军":["九阶·冠冕","霆","突击",["引子·雷罚恶曜之眼(0)","间奏·瞬闪薙切(1)","变奏·巴纹雷环(2)","回旋·断影雷枪(2)","赋格·稻光斩界(3)","华彩·天雷镇狱(4)","狂想·诸愿百眼全开(4)","交响·梦想一心(5)","安魂·无想一刀(6)"],["薙草之稻光","武器","红","鸣神大御所执掌的至高雷霆长柄薙刀，兼顾全队充能与极境突击斩杀"],["永恒雷霆裁决者","诸愿百眼与无想一刀·兼顾全队谐能续航与九阶终结斩杀","神域禁武终审官与武道宗师（专精）","震慑高危妖邪、裁断神域违禁纠纷并指点刀枪武艺（严禁委派烹饪事务）","[突击]"]],"魂魄妖梦":["五阶·镇域","岚","突击",["引子·双剑居合(0)","间奏·人符·现世斩(1)","赋格·魂符·幽明求闻持聪明之法(2)","交响·奥义·人鬼·未来永劫斩(4)"],["楼观剑与白楼剑","武器","紫","一长一短双剑合璧，长剑斩实体妖物、短剑断迷惘执念"],["双剑居合极速突击手","现世断妄·高敏捷连斩破甲并兼顾驱散敌方增益","白瓷楼庭师兼和风料理主厨（专精）","打理据点整备、烹制高回复和风餐食并识破冥途迷障","[备膳]"]],"黄泉":["八阶·半神","霆","突击",["引子·三途枯荣(0)","间奏·八雷飞渡(2)","赋格·雨落忘川(3)","交响·奥义·残梦尽染，一刀缭断(5)"],["无名长刀·诏刀","武器","橙","平时封鞘不轻拔的漆黑太刀，出鞘刹那赤雷斩断虚海执念与因果"],["残梦赤雷终结突击手","一刀缭断·叠层引爆无视抗性的斩杀爆发","忘川虚海巡游者与执念清祓客（专精）","提前感知虚海裂隙与执念污染、一刀斩断高阶诅咒结界","[斩妄]"]],"犬走椛":["四阶·破军","岚","强攻",["引子·千里哨斩(0)","间奏·枫盾反冲(1)","终章·狗符·狂犬噬咬(3)"],["红枫白盾与白狼太刀","武器","蓝","绘有红枫纹的坚固圆盾与雪亮宽刃太刀，攻守兼备且最擅高地反击"],["白狼天狗高地哨兵","千里预警·提前洞悉敌方行动意图并以刀盾反制破绽","高地千里眼哨戒与大将棋对弈师（专精）","提前预警潜伏魔物与暗道埋伏、精准嗅探隐藏物资","[侦察]"]],"摩多罗隐岐奈":["九阶·冠冕","灵","控场",["引子·后符「秘神之后光」(0)","间奏·后户窃能(1)","变奏·里夏「酷暑焦土」(2)","回旋·里冬「黑雪严寒」(2)","赋格·后户折跃(3)","华彩·秘仪「七星之剑」(4)","狂想·秘仪「无主之舞者」(4)","交响·「背面之暗猿乐」(5)","安魂·后符「绝对秘神之后光 · 四季终焉」(6)"],["北斗七星后户双扉","法器","红","秘神悬于身后的木质双扇神门，专司四季魔力切换、空间穿行与潜能汲取"],null],"稀神探女":["八阶·半神","蚀","控场",["引子·玉符「乌合之咒」(0)","间奏·玉符「乌合之逆咒」(1)","变奏·玉符「秽身探知型机雷」(2)","回旋·逆言「出口成反」(2)","赋格·玉符「乌合之二重咒」(3)","华彩·玉符「诸神之弹冠」(4)","狂想·「片翼之白鹭」(5)","交响·逆言终裁「月都覆局 · 言灵逆转」(6)"],["月都逆言阴阳玉","法器","橙","随单翼月贤者浮游的洁白阴阳玉器，专司机雷布阵、咒弹追击与逆言增幅"],null],"纯狐":["八阶·半神","灵","术式",["引子·掌上的纯光(0)","间奏·杀意的百合(1)","变奏·原始的神灵界(2)","回旋·震颤冻僵之星(2)","赋格·溢出的瑕秽(3)","华彩·纯符·纯粹的狂气(4)","狂想·纯符·纯粹的弹幕地狱(5)","交响·最初与最后的无名弹幕(6)"],["七尾纯化灵焰","武器","橙","环绕神灵周身的七道淡紫纯光之焰，术式贯穿与破除杂念契合"],null],"饕餮尤魔":["七阶·霸主","蚀","突击",["引子·巨勺重拍(0)","间奏·刚欲之吞噬(1)","变奏·石油海涌(2)","回旋·宿怨·峡谷升腾(2)","赋格·噬影幻象(3)","华彩·浊油燃城(4)","狂想·底层的暴食(5)"],["刚欲巨型铁叉勺","武器","橙","饕餮盟主随身重器，既能砸碎防壁又能舀吞万象油火，突击与噬能续航契合"],null],"东乡美森":["五阶·镇域","潮","控场",["引子·青蓝点射(0)","间奏·牵牛织网(1)","变奏·精灵魂炮齐射(2)","回旋·青蓝弹幕掩护(2)","赋格·满开·星穹幽蓝重炮(3)"],["青蓝牵牛狙击炮组","武器","紫","由精灵魂兽与魔导丝带协同驱动的多门浮游狙击炮，契合超远距压制与控场"],["残页黑森林远距控场手","潮相狙击专精·以青蓝牵牛狙击炮组统筹超视距火力封锁与精准点控","草木洋馆茶道与情报推演师（专精）","熟稔古籍契约剖析与烘焙茶艺，战外可推演暗线陷阱、安神泡茶与远程警戒","[控场]"]],"人鱼公主":["四阶·破军","潮","辅助",["引子·珍珠潮汐(0)","间奏·虹彩泡沫(1)","变奏·深海挽歌(2)","回旋·归海微光阵(2)"],["深海琉璃音叉","法器","蓝","泛着珍珠蓝光的共鸣音叉，契合全队护盾、治疗与潮相减速"],["深海挽歌辅助师","泡沫回护·以护膜与群体治愈稳住战线，借挽歌削弱敌阵战意","湖心渡口摆渡人与水下秘宝打捞师（专精）","驾舟穿越迷雾水域、水下呼吸搜寻失物与情绪安抚","[辅助]"]],"伊莉雅斯菲尔":["四阶·破军","灵","突击",["引子·星屑魔弹(0)","间奏·红宝石障壁(1)","变奏·梦幻召唤(2)","回旋·多元重奏饱和炮击(3)"],["万华镜红宝石","武器","蓝","毒舌爱闹的魔导礼装法杖，契合飞行回避与多元重奏饱和炮击"],["残页黑森林群星突击手","灵相想象炮击·以万华镜红宝石统筹高速飞行闪避与越级饱和炮击","穗群原甜点品鉴家（熟练）","熟稔茶会礼仪与魔力波动直觉，战外可协助空中侦查、安抚同伴与魔导补给","[突击]"]],"佐仓杏子":["三阶·精纯","焰","突击",["引子·绯枪突刺(0)","华彩·赤红锁阵(2)"],["多节绯红长枪","武器","紫","可伸缩化作铁链的魔法长枪，契合近中距高速扫荡"],["绯枪突破前锋","多节连扫·借长枪伸缩范围压制敌阵并附加灼烧破防","森林护食游侠与巷道巡守（专精）","精准辨识安全粮草、快速探查树洞暗道并威慑宵小","[突击]"]],"克洛伊·冯·爱因兹贝伦":["四阶·破军","炽","突击",["引子·双刃瞬切(0)","间奏·鹤翼二连(1)","变奏·赤羽箭雨(2)","回旋·鹤翼三连·伪螺旋剑(3)"],["投影双刃·干将莫邪","武器","蓝","魔力构筑的黑白阴阳双剑，契合高速瞬步连斩与鹤翼追击"],["残页黑森林影步突击手","炽相投影专精·以干将莫邪与魔力长弓兼顾近身斩杀与远程点破","装订线夹层暗影探查者（专精）","熟稔黑森林里页捷径与投影补给，战外可侦查隐秘通道、识破伪装与抢先破局","[突击]"]],"圣女贞德":["五阶·镇域","炽","守护",["引子·祷火提灯(0)","间奏·百合战旗(1)","变奏·殉道白焰(2)","回旋·守夜祈愿阵(2)","赋格·不屈圣旗·白焰庇佑(3)"],["白焰百合战旗","武器","紫","燃着苍白圣火的银杆战旗，契合全队承伤、净化与反焚守护"],["圣焰战旗守护者","不屈圣旗·以高额承伤与诅咒净化稳守前排，替全队撑开绝境生机","渡口守夜圣女与怨影安抚师（专精）","夜间营地圣焰庇护、净化诅咒遗物与安抚失控心神","[守护]"]],"大灰狼":["五阶·镇域","黯","突击",["引子·外婆假笑(0)","间奏·银尾甩影(1)","变奏·月下暗爪扑袭(2)","回旋·吞影步法(2)","赋格·黑林狼影狩猎(3)"],["蕾丝外婆围裙与暗月狼爪饰","武装","紫","白蕾丝荷叶边拟态围裙与银爪指环，伪装偷袭与近身突击契合"],["拟态绕后狼影突击手","暗爪突袭·借乖巧外婆伪装麻痹对手，骤然闪身绕后撕裂高危目标防线","林缘偷吃专家与装订线夜行向导（专精）","凭灵敏狼鼻提前嗅出花沼捕虫草与暗处埋伏、用拟态外婆装扮轻松混进戒备森严的街区打听传闻（限林间潜行与情报侦察）","[突击]"]],"大道寺知世":["二阶·初醒","曜","辅助",["引子·清泉吟唱(0)","间奏·华服增辉(1)"],["古典银壳摄像机","饰品","绿","随身携带的精致录像与美学记录仪，契合洞察与歌声增益"],["天籁歌咏辅助师","净心吟唱·以悦耳歌声安抚全队理智并赋予鼓舞增益，稳固全队发挥","高定裁缝名匠与影像记录师（专精）","定制华美服饰提升社交与仪态魅力、留存关键情报录像并安抚团队情绪","[辅助]"]],"姬河小雪":["三阶·锐锋","灵","辅助",["引子·心声预判(0)","间奏·雪花抚慰(1)","变奏·猎手破伪(2)"],["雪花心音护符","饰品","蓝","承载纯粹抉择的银白雪花挂坠，契合心声预警、理智安抚与猎手破伪"],["残页黑森林心音辅助","灵相听音专精·以雪花心音护符统筹危机预警、破伪支援与团队净化","旧书店倾听与监察猎手（专精）","熟稔街坊求助与异能弱点拆解，战外可识破谎言、寻人搜救与安抚心神","[辅助]"]],"巴麻美":["三阶·精纯","曜","突击",["引子·金带缚足(0)"],["鎏金燧发礼炮","武器","金","以金色缎带幻化雕饰玫瑰的古典枪阵，契合远程爆发与控距"],["优雅炮击突击手","金带终曲·以丝带束缚定住目标后倾泻终曲炮击，兼具控距与收割","洋馆茶艺师与礼仪统筹（专精）","借红茶甘菊茶安抚全队心神、恢复理智并提升社交斡旋","[突击]"]],"愤怒侍从":["六阶·裂霄","岚","守护",["引子·翡翠护手(0)","间奏·翠玉风盾(1)","变奏·公理回旋踢(2)","回旋·碧焰守望阵(2)","赋格·誓约不移之壁(3)","华彩·碧翠圣怒破妄(3)"],["翡翠铭文守誓臂铠","防具","紫","嵌满祖母绿护符的银翠魔法臂铠，擅长硬接重击并化作翠风反制"],["碧玉守誓重装守护者","翡翠公理盾·主动前压替队友拦下高危爆发，并将敌方的失信偷袭反弹回去","排练棚秩序干事与契约见证人（专精）","敏锐识破合同与口头承诺里的文字陷阱、替队伍稳住装订线守夜警戒并在冲突升级前强行护住无辜者（限契约交涉与安保防卫）","[守护]"]],"晓美焰":["五阶·登峰","曜","控场",["引子·沙漏凝滞(0)","华彩·静默军火雨(2)"],["银灰时停圆盾","饰品","金","嵌着流沙齿轮的防御圆盾，可凝滞时间并收纳各类现代军火"],["逆时控场射手","凝时裁决·借圆盾冻结敌方先手并倾泻枪火，掌控全队行动轴节奏","折页守夜人与危机排查师（专精）","提前洞察空间裂缝、拆除危险陷阱并规划无伤撤离线","[控场]"]],"木之本樱":["四阶·破军","风","辅助",["引子·翔翼轻风(0)","间奏·花瓣温润(1)","变奏·星盾护花(2)","回旋·星辰合奏曲(2)"],["星芒双翼魔杖","武器","蓝","缀着洁白羽翼与金色星环的传说魔杖，契合多变魔卡辅助与团队增益"],["星键百变辅助师","魔卡协奏·灵活切换翔盾花风等魔卡赋予全队提速护盾与净除增益","魔卡寻踪与绘本整理师（专精）","敏锐感应异常魔力残留、轻柔净化诅咒并带来温暖治愈感","[辅助]"]],"柊舞缇娜":["四阶·破军","影","控场",["引子·魔偶活化(0)","间奏·舞台追光锁(1)","变奏·双星戏谑(2)","回旋·暗紫狂欢幕(2)"],["暗紫星芒魔杖","武器","蓝","缀着绯红星饰的恶役魔杖，可活化无生命布偶与发条装置"],["暗影舞台控场师","活化戏台·借魔偶与丝带封锁敌方行动并施加脆弱干扰，主导全场战局节奏","戏服观察者与布偶活化师（专精）","洞察对手服饰与心理破绽、操控小型玩偶潜入侦查并布置奇幻陷阱","[控场]"]],"柴郡猫":["四阶·破军","幽","控场",["引子·笑面迷雾(0)","间奏·夹层错位(1)","变奏·悬空怀表(2)","回旋·奇境消失魔术(3)"],["笑面倒转怀表","饰品","蓝","镌刻猫瞳花纹的古铜怀表，契合隐匿错位与全场干扰"],["奇境隐匿控场手","迷雾换位·借装订线瞬移与致盲扰乱敌方阵型，制造安全绕后窗口","装订线密道引路人与情报窃听猫（专精）","开辟跨地标隐秘捷径、无声侦察敌情与脱逃断后","[控场]"]],"格蕾特":["四阶·破军","炽","突击",["引子·糖霜诱饵(0)","间奏·琥珀糖刃(1)","变奏·焦糖炉狱(2)","回旋·糖果屋封炉斩(3)"],["琥珀糖刃与铜炉提灯","武器","蓝","半透明炽热糖刃配守夜铜炉灯，契合高爆发突击与黏滞追击"],["糖霜烈焰突击手","封炉连斩·借糖丝黏滞锁住目标步法，接炽相爆发切开敌方防线","黑森林甜点烘焙师与童话辨伪人（专精）","制作回血提神的高效甜点补给、辨识伪装甜言与童话食物陷阱","[突击]"]],"水神小夜":["三阶·锐锋","潮","守护",["引子·冰潮护幕(0)","间奏·清霜引流(1)","变奏·霜浪反击(2)"],["冰晶潮汐长刃","武器","蓝","凝结清澈湖水与霜光的魔法佩剑，契合稳健守护与精准反击"],["寒霜剑守护手","镜湖水幕·以厚重澄澈的水幕护盾吸收敌方爆发并精准反制","渡口祈祷巫女与净水师（专精）","净化浑浊水源、维护学舍安宁并在雾夜清晰辨位","[守护]"]],"灰姑娘·辛德瑞拉":["四阶·破军","曜","突击",["引子·三拍滑步(0)","间奏·琉璃双刺(1)","变奏·午夜钟响(2)","回旋·零点终幕华尔兹(3)"],["午夜琉璃双细剑","武器","蓝","由水晶舞鞋幻化的成对纤长细剑，契合高速破防与残局收割"],["零点华尔兹突击手","午夜清算·借高机动步法切入侧翼，以破防连刺完成关键斩杀","高定礼服裁缝与发条舞步导师（专精）","修补强化队伍衣甲礼装、伪装贵族仪态潜入社交舞会与识破伪饰","[突击]"]],"焦化少女":["四阶·破军","炎","突击",["引子·琉璃火柴(0)","间奏·暖炉幻影(1)","变奏·余烬星蝶(2)","回旋·第四根火柴之夜(2)"],["琉璃星火柴篮","法器","蓝","盛满暖橙琉璃火柴的雕花藤篮，凝聚记忆幻火与炽炎爆破"],["余烬星火突击火师","第四根火柴·引燃绚烂幻景与暖橙火蝶，在短时间内集中烧穿敌方防线","暖炉烘烤帮手与冬夜点灯人（专精）","在纸雪倒飞的里页寒雾中为全队点起永不熄灭的护身暖火、驱散失温与惊惧并烤出热腾腾的焦糖苹果派（限残页黑森林里页寒夜与休整营火）","[突击]"]],"玛丽":["四阶·破军","蚀","控场",["引子·蜡笔涂鸦(0)","间奏·黄玫瑰谜影(1)","变奏·调色刀华尔兹(2)","回旋·画境迷宫·格鲁特纳终幕(3)"],["银质调色刀与黄玫瑰","武器","蓝","绘入画作灵魂的精致银刀与永不凋零的黄玫瑰，契合油彩控场与画境迷宫构筑"],["残页黑森林画境控场手","蚀相绘境专精·以银质调色刀与黄玫瑰统筹迷宫陷阱、幻象干扰与行动序扰乱","树洞旧画廊童话绘师（专精）","熟稔色彩解谜、美术馆暗道与画境伪装，战外可绘制地形速写、布设幻景掩护与安抚孩童","[控场]"]],"疯帽匠":["五阶·镇域","霆","控场",["引子·换位茶杯(0)","间奏·十先令六便士(1)","变奏·六点钟停摆怀表(2)","回旋·疯茶会旋桌(2)","赋格·永不散场的非生日宴(3)"],["十先令高礼帽与六点怀表","法器","紫","插着金边卡片的丝绒高礼帽与永停六点怀表，执掌茶会换位与时序错乱"],["狂气茶会时序控场师","六点钟怀表·强行拨乱敌方行动次序并调换战场位置，让对手攻势落空","荒诞茶会司仪与绝版红茶猎手（专精）","用荒诞谜语与非生日茶席巧妙搅乱剑拔弩张的谈判僵局、一眼辨认稀有古董茶叶并从高礼帽里变出应景小道具（限社交斡旋与茶会场合）","[控场]"]],"白雪公主·斯诺":["四阶·破军","幽","控场",["引子·镜片映照(0)","间奏·毒果低语(1)","变奏·魔镜裁决(2)","回旋·纯白棱镜结界(3)"],["裁定棱镜与红黑毒果","法器","蓝","映照虚实的古银棱镜与毒果结晶，契合控场反制与破绽放大"],["镜面反制控场手","棱镜折返·识破敌方虚实并折射关键攻势，以减益锁死高威胁目标","魔镜鉴伪师与毒理学者（专精）","识破谎言与幻术伪装、辨析各类药毒并配制解毒剂","[控场]"]],"百江渚":["三阶·初成","霜","辅助",["引子·奶霜泡泡(0)","华彩·幻泡狂想(1)"],["鎏金泡泡小喇叭","饰品","紫","雕着音符与奶酪暗纹的魔法号角，契合疗愈与干扰"],["幻泡疗愈辅助","霜泡庇护·以奇幻泡泡持续抚平全队伤势并扰乱敌方节奏","甜品鉴赏家与画廊除尘师（专精）","精准辨别极品甜点、察觉绘本暗格并安抚低落情绪","[辅助]"]],"真红":["四阶·破军","炽","控场",["引子·绯瓣轻拂(0)","间奏·荷里耶哨影(1)","变奏·玫瑰鞭舞(2)","回旋·蔷薇风暴庭(2)"],["绯红蔷薇礼帽与花瓣手杖","法器","蓝","第五人偶凝聚绯瓣风暴与威仪结界的随身礼器"],["蔷薇领域控场主宰","绯瓣风暴·以漫天花瓣封锁视野并打断敌方吟唱，借女王威仪稳住全队节奏","古典红茶鉴赏师与人偶剧评家（专精）","精准辨别无主茶点暗藏的戒律陷阱、以优雅客礼平息洋馆争端并提升休整茶席的理智回复（限残页黑森林茶室与洋馆场合）","[控场]"]],"童谣":["五阶·镇域","曜","辅助",["引子·鹅妈妈韵律(0)","间奏·女王茶会(1)","变奏·无名森林(2)","回旋·续页改写(2)","赋格·永远的午后童话(3)"],["烫金童话绘本","法器","紫","凝聚无数童话幻想的活体原典，契合全队续航、净化与规则辅助"],["绘本结界辅助师","茶会续页·通过净化、回能与增幅稳固全队战局，改写不利节奏","黑森林古籍馆长与童话解谜学者（专精）","破译古老绘本戒律、查找大区秘闻与修复残缺故事线索","[辅助]"]],"结城友奈":["五阶·镇域","炽","守护",["引子·樱拳连打(0)","间奏·牛鬼护壁(1)","变奏·勇者重拳(2)","回旋·樱风鼓舞(2)","赋格·满开·樱华极拳(3)"],["满开樱纹拳甲","武器","紫","樱金花瓣纹饰的精巧魔导拳套，契合前排护阵、破势重拳与满开爆发"],["残页黑森林樱花守护者","炽相护阵专精·以满开樱纹拳甲统筹前排承伤、精灵魂盾与破势重击","勇者部志愿统筹员（专精）","熟稔烘焙点心制作与邻里互助，战外可鼓舞士气、调解纠纷与重体力支援","[守护]"]],"美树沙耶香":["三阶·初成","潮","守护",["引子·双刀援护(0)","华彩·潮汐连斩(1)"],["苍蓝西洋弯刀","武器","紫","可接连召现的潮光双刃，契合前排护卫与稳步反击"],["苍蓝剑幕守护者","水幕护持·以双刀剑幕与再生体魄承接敌阵锋芒","渡口守卫与乐律安抚员（专精）","夜间巡护警示、水路通行指引并借乐声安抚同伴","[守护]"]],"翠星石":["四阶·破军","灵","辅助",["引子·庭师甘露(0)","间奏·翠藤缠足(1)","变奏·水之梦沁润(2)","回旋·心树繁花庇护(2)"],["庭师之如雨露银壶","法器","蓝","第三人偶润泽心树与唤起生机荆棘的银雕喷壶"],["心树甘露支援庭师","庭师如雨露·以清泉甘露为全队抚平伤势与心防折损，并借藤蔓拖慢追兵","秘境花圃园艺师与心树修剪师（专精）","分辨装订线花沼中可食用莓果与拟态毒花、快速培育安神香草茶并稳固同伴受创心绪（限草木生态与庭院场合）","[辅助]"]],"花衣魔笛手·哈梅尔":["五阶·镇域","风","辅助",["引子·彩缎轻笛(0)","间奏·街角圆舞曲(1)","变奏·引鼠入雾调(2)","回旋·晴空彩带赞歌(2)","赋格·哈梅尔的催债游行(3)"],["七彩宝石银木长笛","法器","紫","镶嵌七色晶石的流浪乐师长笛，兼具提振士气与催眠讨账双面笛音"],["迷梦笛音节拍辅助乐师","七彩圆舞曲·以轻快笛声为全队加速回气，并用魅惑旋律牵着敌阵鼻子走","流浪剧团乐师与童话欠账讨债人（专精）","借欢快笛声瞬间聚拢街头人气套出隐秘风声、用清风旋律驱散旅途疲惫并追查装订线里逃逸的红笔欠账（限演艺交涉与追账探索）","[辅助]"]],"荆棘睡美人·奥罗拉":["四阶·破军","岚","守护",["引子·蔷薇藤盾(0)","间奏·纺锤眠针(1)","变奏·百年荆棘城(2)","回旋·安神蔷薇露(2)"],["银质纺锤长枪","武器","蓝","缠绕绯红玫瑰枝的古典长枪，契合前排护盾、反伤与催眠守护"],["蔷薇荆棘守护者","花墙反刺·以高韧性藤盾承伤并反弹伤害，稳稳护住全队后排","草木洋馆花艺师与安神茶调配师（专精）","调配恢复理智与体力的安神花茶、布设营地荆棘警戒线","[守护]"]],"莉普尔":["四阶·破军","岚","突击",["引子·疾风手里剑(0)","间奏·绯影步(1)","变奏·乱刃追击(2)","回旋·必中绝影·涟漪瞬杀(3)"],["必中银星手里剑","武器","蓝","附着绝对命中异能的精致四叶银刃，契合远程必中点杀与高速追击"],["残页黑森林必中突击手","岚相掷刃专精·以必中银星手里剑统筹无视闪避点杀与高机动收割","发条排练棚夜巡护卫（专精）","熟稔残页黑森林高处潜行与暗影排雷，战外可侦查伏兵、远程解机关与护送断后","[突击]"]],"菲特·泰斯特罗莎":["六阶·裂霄","霆","突击",["引子·雷光弧刃(0)","间奏·音速瞬步(1)","变奏·雷神镰斩(2)","回旋·等离子锁链(2)","赋格·真音速连闪(3)","华彩·雷光戟·终焉闪电(3)"],["智能魔导器·雷光战斧","武器","紫","可自由切换镰刃与巨剑形态的金色雷霆魔导器，契合极速斩击与破盾爆发"],["残页黑森林雷光突击手","霆相极速专精·以雷光战斧统筹音速切入、破甲斩杀与紧急援护","湖心渡口执魔巡查官（宗师）","熟稔空间裂隙监测与案卷梳理，战外可高速传讯、追踪异动与护送弱小","[突击]"]],"贪婪国王":["六阶·裂霄","曜","突击",["引子·金环直拳(0)","间奏·琥珀星轨(1)","变奏·璀璨锁金门(2)","回旋·灿金冲锋(2)","赋格·无尽蜜糖盛宴(3)","华彩·黄金王冠的执愿(3)"],["灿金琥珀王冠与星环拳套","武装","紫","金丝琥珀雕琢的华丽王冠与双环护手，增幅金光突进与重拳破盾"],["黄金星门突击女皇","璀璨金门·展开折射金光的琥珀传送门，连续闪现突进轰碎敌方重甲防线","烘焙坊首席品鉴官与珍奇糖果收藏家（专精）","一眼挑出全街区最顶级的甜点与稀世藏品、靠豪爽买单瞬间拉近街坊人情并在讨价还价中稳稳占尽先机（限商业交易与茶会社交）","[突击]"]],"长发公主·乐佩":["三阶·锐锋","岚","控场",["引子·金丝抽击(0)","间奏·垂辫囚笼(1)","变奏·高塔晴光(2)"],["星光水彩画笔与魔力金发带","饰品","蓝","浸染日辉魔力的紫丝发带与画笔，契合远距束缚与灵活拉扯"],["金发丝绦控场手","垂辫定格·远距缠绕敌方核心并拉扯站位，为团队创造安稳输出环境","树洞画廊肖像画师与高空绳索专家（专精）","绘制地形手绘图、高空垂降救援与辨识伪造画作","[控场]"]],"阿良河琪舞":["三阶·锐锋","焰","突击",["引子·豹火榴弹(0)","间奏·重机枪扫射(1)","变奏·全炮门齐射(2)"],["黑金军火召唤钥","饰品","蓝","印着豹纹星徽的魔法钥匙，可随时召出重型炮台与弹药阵列"],["重火力爆破突击手","全弹轰炸·以召现火炮正面撕开敌阵并附加灼烧破甲","舞台爆破师与军火整备员（专精）","迅速破除坚固障碍物、调配炫目烟花照明并震慑暗处潜敌","[突击]"]],"雪华绮晶":["五阶·镇域","幽","控场",["引子·镜面低语(0)","间奏·白蔷薇荆棘(1)","变奏·虚镜迷宫(2)","回旋·梦境织丝(2)","赋格·纯白空壳礼赞(3)"],["白蔷薇琉璃镜匣","法器","紫","第七人偶寄宿幻影与编织镜面结界的纯白礼匣"],["镜面幻域控场魔女","白蔷薇镜廊·借倒影与梦境藤蔓分割敌阵站位，让对手陷入真假难辨的迟滞","镜面折影观察者与梦境织梦师（专精）","借玻璃橱窗与水面倒影提前窥见装订线夹层异动、绕开常规门禁传递密信并安抚失眠同伴入梦（限镜面与残页里页通道）","[控场]"]],"高町奈叶":["六阶·裂霄","炽","突击",["引子·天神照射(0)","间奏·多重护盾阵列(1)","变奏·天神烈破(2)","回旋·广域弹幕压制(2)","赋格·烈焰流星群(3)","华彩·星光爆裂(3)"],["智能魔导器·旭日之心","武器","紫","具备自律演算与装填系统的传奇魔导杖，契合广域魔炮与诱导弹幕"],["残页黑森林王牌炮击手","炽相魔炮专精·以旭日之心统筹超视距火力压制与精准分寸控制","魔女寄宿学舍空战教官（宗师）","熟稔魔力阵地调律与后辈训练，战外可指导魔导修习、解构大型结界与调停冲突","[突击]"]],"天城三红":["十阶·超验","炽","突击",["引子·4H氢轻装快射(0)","间奏·哈罗闪黄校验(1)","变奏·七档光学迷彩(2)","回旋·着装变身(2)","赋格·4A氩重装突击(3)","华彩·四路搞事情(3)","狂想·双炉合体(4)","交响·绯红超载连斩(5)","安魂·过热泄压(0)","终章·TRANS-AM(7)"],["绯律","武器","红","复合魔导铳剑，4H轻装可折短铳、TRANS-AM展开绯红粒子长刃"],["双炉光学突击手","绯红超载·切换4H氢轻装与4A氩重装并在TRANS-AM瞬间倾泻压倒性粒子剑斩","光学测绘塔主与战术领航员（专精）","提前扫破空间迷彩、展开四向战术面板并防断章续接战局","[突击]"]],"虚无弄臣":["九阶·冠冕","蚀","控场",["引子·愚者无向步(0)","间奏·粉蓝双影织(1)","变奏·金翠错位牌(2)","回旋·裂瓷半面笑(2)","赋格·四色残响幕(3)","华彩·空境折返线(3)","狂想·归虚压制阵(3)","交响·万物归虚(4)","安魂·阿尔卡纳之奴(4)"],["四色残响碎瓷半面","饰品","红","嵌粉蓝金翠四色琉璃与描金裂纹的至高白瓷半面，消解四色反噬并执掌九阶全域归虚控场"],["虚无归虚控场冠冕","归虚四色幕·消解己方失衡反噬，令敌阵全员陷入虚弱缴械并剥离一切强化","残页剧场幕后编排师与情绪调停者（专精）","敏锐识破人言背后的执念破绽、在交涉与情报打探中占尽先机，并于休整期悄然安抚队友积压的焦躁与怨气（限残页黑森林剧场交涉、情报收集与心绪梳理）","[控场]"]]};
  try { P.__njRoster = ROSTER; } catch (e) {}
  const ROSTER_PAGE_SIZE = 30;
  const _ROSTER_NAMES = Object.keys(ROSTER || {});
  const _ROSTER_INDEX = _ROSTER_NAMES.map(name => {
    const info = ROSTER[name] || [];
    const tier = String(info[0] || '未知阶位');
    const phase = String(info[1] || '无相');
    const role = String(info[2] || '游侠');
    const isCore = Array.isArray(info[5]);
    let rawText = name + ' ' + tier + ' ' + phase + ' ' + role;
    for (let i = 3; i < info.length; i++) {
      const v = info[i];
      if (v == null) continue;
      if (typeof v === 'string') rawText += ' ' + v;
      else if (Array.isArray(v)) rawText += ' ' + v.join(' ');
      else { try { rawText += ' ' + JSON.stringify(v); } catch (_) {} }
    }
    return { name, tier, phase, role, isCore, searchText: rawText.toLowerCase() };
  });

  const CSS = `
.nj-camp-overlay, .nj-camp-overlay *, .nj-submodal, .nj-submodal * { box-sizing: border-box; }
.nj-camp-overlay, .nj-submodal {
  --nj-bg: #F6F8FB; --nj-paper: #FAFBFD; --nj-card: rgba(255,255,255,0.78); --nj-chip: #EBF2FA;
  --nj-deep: #14233C; --nj-deep-ink: #F6F8FB; --nj-ink: #182947; --nj-muted: #4A5B6E;
  --nj-main: #2B9FD9; --nj-acc: #C5A059; --nj-seal: #B83B3B; --nj-ok: #1D7A63; --nj-warn: #B8741E; --nj-bad: #B83B3B;
  --nj-line: rgba(20,35,60,0.18); --nj-line-soft: rgba(20,35,60,0.09);
  --nj-tab-idle: #DCE4EE; --nj-tab-idle-ink: #435568;
  --nj-tex: radial-gradient(ellipse at 100% 0%, rgba(43,159,217,0.08) 0%, transparent 55%), repeating-linear-gradient(0deg, transparent 0 29px, rgba(20,35,60,0.025) 29px 30px);
  --nj-serif: "Noto Serif SC","Source Han Serif SC","Songti SC",Georgia,serif;
  --nj-sans: "PingFang SC","Noto Sans SC","Microsoft YaHei",system-ui,sans-serif;
  --nj-mono: ui-monospace,Consolas,"JetBrains Mono","Microsoft YaHei",monospace;
  --nj-font: var(--nj-sans); --nj-radius: 3px;
  font-family: var(--nj-sans); font-size: 13.5px; line-height: 1.55; color: var(--nj-ink);
  text-shadow: none;
}
.nj-camp-overlay[data-bone="huangjin"], .nj-submodal[data-bone="huangjin"] {
  --nj-bg: #F4ECDC; --nj-paper: #F9F3E6; --nj-card: rgba(255,250,238,0.74); --nj-chip: #ECE0C9;
  --nj-deep: #4A3114; --nj-deep-ink: #FAF3E4; --nj-ink: #332412; --nj-muted: #6C563B;
  --nj-main: #8C5E22; --nj-acc: #C9922E; --nj-seal: #A33329; --nj-ok: #2D755C; --nj-warn: #A86416; --nj-bad: #A33329;
  --nj-line: rgba(74,49,20,0.22); --nj-line-soft: rgba(74,49,20,0.11); --nj-tab-idle: #E5D7BF; --nj-tab-idle-ink: #5D472B;
  --nj-tex: repeating-linear-gradient(45deg, rgba(140,94,34,0.025) 0 1px, transparent 1px 18px);
  --nj-font: var(--nj-serif); --nj-radius: 2px;
}
.nj-camp-overlay[data-bone="suishi"], .nj-submodal[data-bone="suishi"] {
  --nj-bg: #EEF2EC; --nj-paper: #F5F8F3; --nj-card: rgba(255,255,255,0.7); --nj-chip: #E0E8DF;
  --nj-deep: #1E443E; --nj-deep-ink: #F2F6F0; --nj-ink: #1E2E2B; --nj-muted: #50645E;
  --nj-main: #3C7C6B; --nj-acc: #B83B3B; --nj-seal: #B83B3B; --nj-ok: #256F5B; --nj-warn: #A86416; --nj-bad: #B83B3B;
  --nj-line: rgba(30,68,62,0.20); --nj-line-soft: rgba(30,68,62,0.10); --nj-tab-idle: #D9E2DA; --nj-tab-idle-ink: #425751;
  --nj-tex: radial-gradient(ellipse at 12% 10%, rgba(60,124,107,0.07) 0%, transparent 50%), repeating-linear-gradient(90deg, rgba(30,68,62,0.022) 0 1px, transparent 1px 28px);
  --nj-font: "Kaiti SC","STKaiti",var(--nj-serif); --nj-radius: 2px;
}
.nj-camp-overlay[data-bone="nihong"], .nj-submodal[data-bone="nihong"] {
  --nj-bg: #141519; --nj-paper: #191C22; --nj-card: rgba(32,36,44,0.9); --nj-chip: #252A34;
  --nj-deep: #2B323F; --nj-deep-ink: #F0F3F7; --nj-ink: #E6E9EE; --nj-muted: #9BA5B6;
  --nj-main: #4CC9B0; --nj-acc: #D49A3E; --nj-seal: #E06C75; --nj-ok: #4CC9B0; --nj-warn: #D49A3E; --nj-bad: #E06C75;
  --nj-line: rgba(230,233,238,0.18); --nj-line-soft: rgba(230,233,238,0.09); --nj-tab-idle: #20242D; --nj-tab-idle-ink: #99A3B5;
  --nj-tex: repeating-linear-gradient(0deg, rgba(255,255,255,0.025) 0 1px, transparent 1px 24px), repeating-linear-gradient(90deg, rgba(255,255,255,0.025) 0 1px, transparent 1px 24px);
  --nj-font: var(--nj-sans); --nj-radius: 0px;
}
.nj-camp-overlay[data-bone="corridor"], .nj-submodal[data-bone="corridor"] {
  --nj-bg: #CEC6BE; --nj-paper: #E5DED6; --nj-card: rgba(246,242,236,0.64); --nj-chip: #D4CAC0;
  --nj-deep: #181318; --nj-deep-ink: #F6F1EB; --nj-ink: #1A171A; --nj-muted: #524B50;
  --nj-main: #8F1D38; --nj-acc: #A61C3C; --nj-seal: #8F1D38; --nj-ok: #1D6E5F; --nj-warn: #9D5A18; --nj-bad: #8F1D38;
  --nj-line: rgba(26,23,26,0.24); --nj-line-soft: rgba(26,23,26,0.12); --nj-tab-idle: #2A2329; --nj-tab-idle-ink: #D8CFC8;
  --nj-tex: radial-gradient(ellipse 38% 36% at 94% 92%, rgba(143,29,56,0.16) 0%, transparent 72%), linear-gradient(178deg, rgba(240,235,228,0.4) 0%, rgba(196,187,178,0.25) 100%);
  --nj-font: var(--nj-serif); --nj-radius: 0px;
}
.nj-camp-overlay { position: fixed; inset: 0; top: var(--nj-vp-top, 0px); left: var(--nj-vp-left, 0px); width: var(--nj-vp-w, 100vw); height: var(--nj-vp-h, 100dvh); max-height: var(--nj-vp-h, 100dvh); z-index: 99990; background: rgba(10,14,24,0.74); padding: calc(12px + env(safe-area-inset-top, 0px)) calc(12px + env(safe-area-inset-right, 0px)) calc(12px + env(safe-area-inset-bottom, 0px)) calc(12px + env(safe-area-inset-left, 0px)); display: flex; align-items: center; justify-content: center; overflow: hidden; overscroll-behavior: contain; }
.nj-camp-overlay.nj-hidden, .nj-submodal.nj-hidden, .nj-camp-overlay .nj-hidden { display: none !important; }
.nj-camp-modal { width: min(960px, 100%); max-height: 100%; min-height: 0; display: flex; flex-direction: column; overflow: hidden; text-shadow: none; }
.nj-camp-overlay.is-fullscreen { padding: 0 !important; }
.nj-camp-overlay.is-fullscreen .nj-camp-modal { width: 100% !important; max-width: 100% !important; height: 100% !important; max-height: 100% !important; }
.nj-camp-overlay.is-fullscreen .nj-camp-book { border-radius: 0 !important; }
.nj-camp-tabs { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 3px; padding: 0 8px; margin-bottom: -1px; position: relative; z-index: 2; flex-shrink: 0; }
.nj-camp-tabs .nj-tab { position: relative; border: 1px solid var(--nj-line); border-bottom: none; background: var(--nj-tab-idle); color: var(--nj-tab-idle-ink); font-family: var(--nj-sans); font-size: 12.5px; font-weight: 600; padding: 7px 6px 6px; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 4px; white-space: nowrap; overflow: hidden; min-height: 32px; clip-path: polygon(7px 0, 100% 0, calc(100% - 7px) 100%, 0 100%); }
.nj-camp-tabs .nj-tab.on { background: var(--nj-deep); color: var(--nj-deep-ink); font-weight: 700; }
.nj-camp-book { background: var(--nj-bg); background-image: var(--nj-tex); color: var(--nj-ink); border: 1px solid var(--nj-line); border-radius: var(--nj-radius); box-shadow: 0 18px 48px rgba(6,10,20,0.45); display: flex; flex-direction: column; flex: 1 1 auto; min-height: 0; max-height: 100%; overflow: hidden; }
.nj-camp-hd { display: flex; flex-wrap: nowrap; align-items: center; justify-content: space-between; gap: 8px 10px; padding: 9px 14px; border-bottom: 1px solid var(--nj-line); background: var(--nj-paper); flex-shrink: 0; position: relative; z-index: 4; }
.nj-camp-hd-l { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; min-width: 0; flex: 1 1 auto; }
.nj-camp-hd-av { position: relative; width: 28px; height: 28px; border-radius: 50%; border: 1.5px solid var(--nj-main); background: var(--nj-chip); color: var(--nj-deep); display: inline-flex; align-items: center; justify-content: center; overflow: hidden; cursor: pointer; flex-shrink: 0; padding: 0; font-family: var(--nj-sans); font-size: 12px; font-weight: 700; text-shadow: none; }
.nj-camp-hd-av img { width: 100%; height: 100%; object-fit: cover; display: block; }
.nj-hero-av-bar { display: flex; align-items: center; gap: 10px; padding: 8px 10px; margin-bottom: 8px; border: 1px solid var(--nj-line-soft); border-radius: var(--nj-radius); background: var(--nj-paper); text-shadow: none; }
.nj-hero-av-thumb { position: relative; width: 52px; height: 52px; border-radius: 10px; border: 1.5px solid var(--nj-main); background: var(--nj-chip); color: var(--nj-deep); display: flex; align-items: center; justify-content: center; overflow: hidden; flex-shrink: 0; cursor: pointer; padding: 0; font-family: var(--nj-sans); font-size: 20px; font-weight: 700; text-shadow: none; }
.nj-hero-av-thumb img { width: 100%; height: 100%; object-fit: cover; display: block; }
.nj-hero-av-meta { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; gap: 5px; font-family: var(--nj-sans); }
.nj-hero-av-name { font-size: 13px; font-weight: 700; color: var(--nj-ink); line-height: 1.3; }
.nj-hero-av-acts { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
.nj-hero-av-btn { font-family: var(--nj-sans) !important; font-size: 12.5px !important; font-weight: 600 !important; line-height: 1.3 !important; padding: 5px 10px !important; min-height: 30px; text-shadow: none !important; }
.nj-camp-hd-title { font-family: var(--nj-serif); font-size: 15px; line-height: 1.2; white-space: nowrap; }
.nj-camp-hd-r { display: inline-flex; align-items: center; gap: 6px; flex-shrink: 0; position: relative; }
.nj-camp-close-btn { white-space: nowrap; flex-shrink: 0; }
.nj-camp-tabs.is-lite { grid-template-columns: repeat(3, minmax(0, 1fr)); }
.nj-camp-mode-pill { border-radius: 999px !important; white-space: nowrap; flex-shrink: 0; font-weight: 700 !important; }
.nj-camp-mode-pill.is-lite { background: color-mix(in srgb, var(--nj-ok) 15%, var(--nj-paper)) !important; border-color: var(--nj-ok) !important; color: var(--nj-ok) !important; }
.nj-camp-mode-pill.is-full { background: color-mix(in srgb, var(--nj-acc) 16%, var(--nj-paper)) !important; border-color: var(--nj-acc) !important; color: var(--nj-deep) !important; }
.nj-lifebuoy { padding: 8px 14px; border-bottom: 1px solid var(--nj-line-soft); background: color-mix(in srgb, var(--nj-paper) 92%, var(--nj-main) 8%); font-size: 12px; line-height: 1.45; display: grid; gap: 4px; flex-shrink: 0; }
.nj-lb-row { display: flex; flex-wrap: wrap; align-items: center; gap: 5px 8px; min-width: 0; }
.nj-lb-tag { display: inline-flex; align-items: center; padding: 1px 6px; border-radius: 4px; background: color-mix(in srgb, var(--nj-deep) 12%, transparent); color: var(--nj-deep); font-weight: 700; font-size: 11px; flex-shrink: 0; }
.nj-lb-acts { display: inline-flex; flex-wrap: wrap; gap: 5px; margin-left: auto; }
.nj-pace-seg { display: inline-flex; flex-wrap: wrap; align-items: center; gap: 4px; }
.nj-pace-pill { padding: 2px 9px; border-radius: 999px; border: 1px solid var(--nj-line); background: var(--nj-paper); color: var(--nj-ink); font: inherit; font-size: 11px; font-weight: 600; cursor: pointer; white-space: nowrap; transition: background 0.14s ease, color 0.14s ease, border-color 0.14s ease; }
.nj-pace-pill:hover { border-color: var(--nj-main); }
.nj-pace-pill.on { background: var(--nj-main); color: #fff; border-color: var(--nj-main); }
.nj-pace-pill.is-hot.on { background: var(--nj-acc); color: #fff; border-color: var(--nj-acc); }
.nj-pace-toast { position: fixed; left: 50%; bottom: 26px; transform: translateX(-50%); padding: 7px 14px; border-radius: 999px; background: rgba(16,22,34,0.92); color: #fff; font-size: 12px; font-weight: 600; z-index: 100020; pointer-events: none; box-shadow: 0 6px 20px rgba(0,0,0,0.28); white-space: nowrap; max-width: calc(100vw - 28px); overflow: hidden; text-overflow: ellipsis; }
.nj-roster-sec-hd { font-size: 11.5px; font-weight: 700; color: var(--nj-muted); margin: 7px 0 4px; display: flex; justify-content: space-between; align-items: center; }
.nj-roster-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(142px, 1fr)); gap: 6px; }
.nj-rcard { border: 1px solid var(--nj-line-soft); border-radius: 6px; padding: 6px 8px; background: var(--nj-paper); font-size: 11.5px; display: grid; gap: 3px; }
.nj-rcard.is-met { border-color: color-mix(in srgb, var(--nj-main) 45%, var(--nj-line)); }
.nj-rcard.is-local { border-style: dashed; background: color-mix(in srgb, var(--nj-paper) 92%, var(--nj-acc) 8%); }
.nj-rcard.is-sil { background: color-mix(in srgb, var(--nj-bg) 82%, var(--nj-deep) 18%); color: var(--nj-muted); border-style: dotted; opacity: 0.78; }
.nj-rcard-top { display: flex; justify-content: space-between; align-items: center; gap: 4px; }
.nj-sil-tray { margin-top: 8px; padding: 8px 10px; border: 1px dashed var(--nj-line); border-radius: 6px; background: color-mix(in srgb, var(--nj-bg) 88%, var(--nj-deep) 12%); display: grid; gap: 6px; }
.nj-sil-chips { display: flex; flex-wrap: wrap; gap: 4px; }
.nj-sil-chip { padding: 2px 7px; border-radius: 999px; background: color-mix(in srgb, var(--nj-deep) 16%, transparent); color: var(--nj-muted); font-size: 11px; }
.nj-roster-toolbar { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; margin: 6px 0 8px; }
.nj-roster-search { flex: 1 1 160px; min-width: 120px; padding: 4px 8px; border: 1px solid var(--nj-line); border-radius: 4px; background: var(--nj-paper); color: var(--nj-ink); font: inherit; font-size: 12px; }
.nj-roster-pager { display: flex; align-items: center; justify-content: space-between; gap: 6px; margin-top: 6px; padding-top: 6px; border-top: 1px dashed var(--nj-line-soft); font-size: 11.5px; }
.nj-camp-lite-more { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 6px 10px; padding: 7px 12px; border-top: 1px dashed var(--nj-line); background: color-mix(in srgb, var(--nj-paper) 88%, var(--nj-bg)); font-size: 12px; flex-shrink: 0; }
.nj-camp-gear-btn { min-width: 28px; padding: 2px 7px !important; font-size: 13px !important; line-height: 1.2; white-space: nowrap; flex-shrink: 0; }
.nj-camp-settings-pop { position: absolute; top: calc(100% + 6px); right: 0; width: min(308px, calc(100vw - 28px)); max-height: min(68dvh, calc(100vh - 96px)); overflow-y: auto; overscroll-behavior: contain; -webkit-overflow-scrolling: touch; background: var(--nj-paper); color: var(--nj-ink); border: 1px solid var(--nj-deep); border-top: 3px solid var(--nj-acc); border-radius: var(--nj-radius); box-shadow: 0 12px 32px rgba(6,10,20,0.34); z-index: 30; padding: 10px 12px; }
.nj-camp-settings-hd { display: flex; align-items: center; justify-content: space-between; gap: 6px; padding-bottom: 6px; margin-bottom: 7px; border-bottom: 1px solid var(--nj-line-soft); font-size: 12px; font-weight: 700; }
.nj-camp-setting-row { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 6px 0; border-bottom: 1px dashed var(--nj-line-soft); }
.nj-camp-setting-row:last-child { border-bottom: none; padding-bottom: 2px; }
.nj-camp-setting-info { min-width: 0; flex: 1 1 auto; }
.nj-camp-setting-lbl { font-size: 12.5px; font-weight: 600; color: var(--nj-ink); line-height: 1.3; }
.nj-camp-setting-desc { font-size: 12px; color: var(--nj-muted); margin-top: 2px; line-height: 1.4; }
.nj-camp-setting-tog { flex-shrink: 0; min-width: 44px; padding: 3px 9px; border: 1px solid var(--nj-line); border-radius: 999px; background: var(--nj-chip); color: var(--nj-muted); font: inherit; font-size: 12px; font-weight: 700; cursor: pointer; white-space: nowrap; }
.nj-camp-setting-tog.is-on { background: var(--nj-deep); border-color: var(--nj-deep); color: var(--nj-deep-ink); }
.nj-camp-setting-adv { margin-top: 8px; padding-top: 8px; border-top: 1px solid var(--nj-line-soft); }
.nj-camp-setting-inp { width: 100%; box-sizing: border-box; margin-top: 6px; padding: 5px 8px; border: 1px solid var(--nj-line); border-radius: 6px; background: var(--nj-bg); color: var(--nj-ink); font: inherit; font-size: 12px; }
.nj-camp-setting-acts { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; margin-top: 6px; }
.nj-world-subtabs { display: flex; align-items: center; gap: 6px; padding: 7px 26px 7px 14px; border-bottom: 1px solid var(--nj-line-soft); background: color-mix(in srgb, var(--nj-paper) 82%, var(--nj-bg)); overflow-x: auto; white-space: nowrap; flex-shrink: 0; scrollbar-width: none; -webkit-overflow-scrolling: touch; mask-image: linear-gradient(90deg, #000 0%, #000 calc(100% - 22px), transparent 100%); -webkit-mask-image: linear-gradient(90deg, #000 0%, #000 calc(100% - 22px), transparent 100%); }
.nj-world-subtabs::-webkit-scrollbar { display: none; }
.nj-wsub-pill { display: inline-flex; align-items: center; gap: 5px; padding: 4px 11px; border: 1px solid var(--nj-line); border-radius: 999px; background: var(--nj-paper); color: var(--nj-ink); font: inherit; font-size: 12.5px; font-weight: 600; cursor: pointer; white-space: nowrap; flex-shrink: 0; transition: background 0.14s ease, color 0.14s ease, border-color 0.14s ease; }
.nj-wsub-pill.on { background: var(--nj-deep); border-color: var(--nj-deep); color: var(--nj-deep-ink); font-weight: 700; }
.nj-wsub-pill .nj-wsub-cnt { font-family: var(--nj-mono); font-size: 12px; padding: 0 5px; border-radius: 999px; background: var(--nj-chip); color: var(--nj-ink); }
.nj-wsub-pill.on .nj-wsub-cnt { background: rgba(255,255,255,0.2); color: var(--nj-deep-ink); }
.nj-camp-spread { position: relative; display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); overflow-y: auto; flex: 1 1 auto; min-height: 0; }
.nj-camp-spread.is-single { grid-template-columns: minmax(0, 1fr); }
.nj-camp-spread.is-single::before { display: none; }
.nj-camp-spread::before { content: ""; position: absolute; left: 50%; top: 0; bottom: 0; width: 12px; transform: translateX(-50%); background: linear-gradient(90deg, transparent, rgba(16,24,40,0.14) 48%, rgba(197,160,89,0.45) 50%, rgba(16,24,40,0.12) 52%, transparent); pointer-events: none; z-index: 1; }
.nj-camp-col { padding: 13px 16px; min-width: 0; }
.nj-camp-col:first-child { padding-right: 18px; }
.nj-camp-col:last-child { padding-left: 18px; }
.nj-camp-spread.is-single .nj-camp-col { padding: 13px 16px; }
.nj-camp-ft { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 6px 10px; padding: 7px 14px; background: var(--nj-deep); color: var(--nj-deep-ink); font-size: 12px; flex-shrink: 0; }
.nj-camp-ft .nj-muted { color: color-mix(in srgb, var(--nj-deep-ink) 88%, var(--nj-deep)); }
.nj-camp-book .nj-box { background: var(--nj-card); border: 1px solid var(--nj-line-soft); border-radius: var(--nj-radius); padding: 10px 12px; margin-bottom: 10px; }
.nj-camp-pulse-strip { display: flex; align-items: center; gap: 6px; padding: 4px 9px; margin: 4px 0 0; font-size: 11px; line-height: 1.3; border-radius: 6px; border: 1px solid var(--nj-line-soft); border-left: 3px solid var(--nj-main); background: var(--nj-chip); color: var(--nj-ink); cursor: pointer; white-space: nowrap; overflow: hidden; }
.nj-camp-pulse-strip.is-urgent { border-left-color: #c43c3c; }
.nj-camp-pulse-strip.is-nudge { border-left-color: #c48422; }
.nj-camp-pulse-text { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.nj-stage-chip { display: inline-block; padding: 0 5px; margin-left: 5px; border-radius: 4px; font-size: 10.5px; font-weight: 600; background: rgba(180,145,75,0.14); border: 1px solid rgba(180,145,75,0.35); }
.nj-camp-book .nj-box:last-child { margin-bottom: 0; }
.nj-camp-book .nj-box-hd { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding-bottom: 6px; margin-bottom: 8px; border-bottom: 1px solid var(--nj-line-soft); font-family: var(--nj-serif); font-size: 14px; font-weight: 700; }
.nj-camp-book .nj-seal { display: inline-flex; align-items: center; justify-content: center; width: 22px; height: 22px; border: 1.5px solid var(--nj-seal); color: var(--nj-seal); font-family: var(--nj-serif); font-size: 14px; font-weight: 700; }
.nj-camp-book .nj-badge { display: inline-flex; align-items: center; gap: 4px; padding: 1px 7px; font-family: var(--nj-sans); font-size: 12px; font-weight: 600; border: 1px solid var(--nj-line); background: var(--nj-chip); color: var(--nj-ink); border-radius: 2px; white-space: nowrap; }
.nj-camp-book .nj-badge.ok { border-color: var(--nj-ok); color: var(--nj-ok); }
.nj-camp-book .nj-badge.warn { border-color: var(--nj-warn); color: var(--nj-warn); }
.nj-camp-book .nj-badge.bad { border-color: var(--nj-bad); color: var(--nj-bad); }
.nj-camp-book .nj-badge.gold { border-color: var(--nj-acc); color: var(--nj-acc); }
.nj-camp-book .nj-badge.accent { background: var(--nj-seal); border-color: var(--nj-seal); color: #FAF6F2; }
.nj-camp-book .nj-btn { display: inline-flex; align-items: center; justify-content: center; gap: 5px; font: inherit; font-size: 12.5px; font-weight: 600; padding: 4px 10px; border: 1px solid var(--nj-line); border-radius: var(--nj-radius); background: var(--nj-paper); color: var(--nj-ink); cursor: pointer; white-space: nowrap; }
.nj-camp-book .nj-btn:disabled { opacity: 0.45; cursor: not-allowed; }
.nj-camp-book .nj-btn.primary { background: var(--nj-deep); border-color: var(--nj-deep); color: var(--nj-deep-ink); }
.nj-camp-book .nj-btn.accent { background: var(--nj-seal); border-color: var(--nj-seal); color: #FAF6F2; }
.nj-camp-book .nj-btn.warn { background: var(--nj-warn); border-color: var(--nj-warn); color: #FAF6F2; }
.nj-camp-book .nj-btn.xs { font-size: 12px; padding: 2px 7px; }
.nj-camp-book .nj-muted { color: var(--nj-muted); font-family: var(--nj-sans); font-size: 12px; }
.nj-camp-book .nj-tnum { font-family: var(--nj-mono); font-variant-numeric: tabular-nums; }
.nj-camp-book .nj-dev-row { display: flex; flex-wrap: wrap; align-items: center; gap: 5px 7px; }
.nj-camp-book .nj-meter-row { display: grid; grid-template-columns: 44px 1fr auto; align-items: center; gap: 8px; margin: 5px 0; font-size: 12px; }
.nj-camp-book .nj-ruler { height: 9px; border-bottom: 1px solid var(--nj-line); border-left: 1px solid var(--nj-line); background: repeating-linear-gradient(90deg, var(--nj-line) 0 1px, transparent 1px 5px) left bottom / 100% 4px no-repeat, var(--nj-chip); overflow: hidden; }
.nj-camp-book .nj-ruler-fill { height: 100%; background: linear-gradient(90deg, color-mix(in srgb, var(--nj-main) 45%, transparent), var(--nj-main)); }
.nj-camp-book .nj-reg-grid, .nj-camp-book .nj-mile-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 5px; }
.nj-camp-book .nj-reg-node { display: flex; align-items: center; justify-content: space-between; gap: 6px; padding: 6px 8px; border: 1px solid var(--nj-line); background: var(--nj-paper); color: var(--nj-ink); font: inherit; font-size: 12.5px; cursor: pointer; text-align: left; }
.nj-camp-book .nj-reg-node.on { border-color: var(--nj-main); background: color-mix(in srgb, var(--nj-main) 14%, var(--nj-paper)); font-weight: 700; }
.nj-camp-book .nj-reg-banner { position: relative; width: 100%; aspect-ratio: 16 / 9; overflow: hidden; border-radius: calc(var(--nj-radius) + 3px); border: 1px solid var(--nj-line); margin-bottom: 8px; background: linear-gradient(135deg, var(--nj-deep), color-mix(in srgb, var(--nj-main) 55%, var(--nj-deep))); }
.nj-camp-book .nj-reg-banner img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; display: block; }
.nj-camp-book .nj-reg-banner::after { content: ''; position: absolute; inset: 0; background: linear-gradient(180deg, rgba(10,14,22,0.06) 38%, rgba(10,14,22,0.74) 100%); pointer-events: none; }
.nj-camp-book .nj-reg-banner-cap { position: absolute; left: 10px; right: 10px; bottom: 8px; z-index: 1; color: #f6f2e8; text-shadow: 0 1px 4px rgba(0,0,0,0.68); display: flex; flex-direction: column; gap: 2px; pointer-events: none; }
.nj-camp-book .nj-reg-banner-title { font-family: var(--nj-serif); font-size: 14px; font-weight: 700; letter-spacing: 0.04em; line-height: 1.2; }
.nj-camp-book .nj-reg-banner-sub { font-family: var(--nj-sans); font-size: 12px; opacity: 0.92; line-height: 1.3; }
.nj-camp-book .nj-mile-badge { padding: 6px 8px; border: 1px solid var(--nj-line); background: var(--nj-paper); color: var(--nj-muted); font-family: var(--nj-sans); font-size: 12px; }
.nj-camp-book .nj-mile-badge.lit { color: var(--nj-ink); border-color: var(--nj-acc); background: color-mix(in srgb, var(--nj-acc) 12%, var(--nj-paper)); }
.nj-camp-book .nj-det summary { cursor: pointer; color: var(--nj-main); font-weight: 600; font-size: 12.5px; }
.nj-camp-book .nj-pill-btn { display: inline-flex; align-items: center; gap: 4px; padding: 2px 7px; font: inherit; font-size: 12px; border: 1px solid var(--nj-line); background: var(--nj-paper); color: var(--nj-ink); border-radius: 2px; cursor: pointer; }
.nj-camp-book .nj-pill-btn.on { background: var(--nj-deep); border-color: var(--nj-deep); color: var(--nj-deep-ink); }
.nj-camp-book .nj-detail-box { margin-top: 6px; padding: 6px 8px; border: 1px solid var(--nj-line); border-left: 2.5px solid var(--nj-main); background: var(--nj-paper); font-family: var(--nj-sans); font-size: 12.5px; line-height: 1.55; }
.nj-camp-book .nj-mv-row { border: 1px solid var(--nj-line-soft); background: var(--nj-paper); margin-bottom: 4px; }
.nj-camp-book .nj-mv-btn { width: 100%; border: 0; background: transparent; color: var(--nj-ink); font: inherit; font-size: 12.5px; padding: 5px 8px; display: flex; justify-content: space-between; align-items: center; gap: 6px; cursor: pointer; text-align: left; }
.nj-camp-book .nj-mv-det { padding: 5px 8px; border-top: 1px dashed var(--nj-line-soft); background: var(--nj-chip); font-family: var(--nj-sans); font-size: 12px; color: var(--nj-muted); line-height: 1.5; }
.nj-camp-book .nj-wa-item { padding: 6px 8px; background: var(--nj-paper); border: 1px solid var(--nj-line-soft); margin-bottom: 5px; font-family: var(--nj-sans); font-size: 12.5px; line-height: 1.45; word-break: break-word; }
.nj-camp-book .nj-wa-item.fog { border-style: dashed; background: color-mix(in srgb, var(--nj-chip) 55%, var(--nj-paper)); }
.nj-camp-book .nj-wa-acts { display: flex; flex-wrap: wrap; gap: 5px; margin-top: 5px; }
.nj-camp-book .nj-btn.nj-wa-rewind { background: var(--nj-seal); border-color: var(--nj-acc); color: #FAF6F2; box-shadow: 0 0 0 1px var(--nj-acc); }
.nj-camp-book .nj-chain-item { padding: 6px 8px; background: var(--nj-paper); border: 1px solid var(--nj-line-soft); border-left: 2.5px solid var(--nj-acc); margin-bottom: 5px; font-family: var(--nj-sans); font-size: 12.5px; line-height: 1.45; word-break: break-word; }
.nj-submodal { position: fixed; inset: 0; top: var(--nj-vp-top, 0px); left: var(--nj-vp-left, 0px); width: var(--nj-vp-w, 100vw); height: var(--nj-vp-h, 100dvh); max-height: var(--nj-vp-h, 100dvh); z-index: 99995; background: rgba(10,14,24,0.76); display: flex; align-items: center; justify-content: center; padding: calc(14px + env(safe-area-inset-top, 0px)) calc(14px + env(safe-area-inset-right, 0px)) calc(14px + env(safe-area-inset-bottom, 0px)) calc(14px + env(safe-area-inset-left, 0px)); overflow: hidden; overscroll-behavior: contain; }
.nj-submodal-box { width: min(380px, 100%); max-height: 100%; overflow-y: auto; background: var(--nj-paper); color: var(--nj-ink); border: 1px solid var(--nj-deep); border-top: 3px solid var(--nj-seal); padding: 14px 16px; }
.nj-guide-bar { padding: 9px 14px; border-bottom: 1px dashed var(--nj-line); background: var(--nj-paper); font-size: 12px; }
.nj-guide-hd { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 7px; flex-wrap: wrap; }
.nj-guide-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; }
.nj-guide-step { display: block; width: 100%; text-align: left; font: inherit; color: var(--nj-ink); padding: 6px 8px; border: 1px solid var(--nj-line-soft); border-radius: 5px; background: var(--nj-bg); line-height: 1.45; cursor: pointer; transition: border-color .15s, background .15s; }
.nj-guide-step:hover { border-color: var(--nj-acc); background: var(--nj-chip); }
.nj-guide-step.is-active { border-color: var(--nj-acc); box-shadow: inset 0 0 0 1px var(--nj-acc); }
.nj-guide-step b { color: var(--nj-deep); }
.nj-guide-ft { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; margin-top: 7px; padding-top: 6px; border-top: 1px solid var(--nj-line-soft); font-size: 11.5px; color: var(--nj-muted); }
.nj-cal-guide { margin-top: 7px; padding: 5px 8px; border: 1px dashed var(--nj-line); border-radius: 4px; background: var(--nj-paper); font-size: 12px; }
.nj-cal-guide summary { cursor: pointer; font-weight: 600; color: var(--nj-deep); user-select: none; }
/* 独立周历页美化样式（0 backdrop-filter · 适配大区主题与双端统一周历） */
.nj-cal-page { display: flex; flex-direction: column; gap: 11px; }
.nj-cal-hero { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; padding: 11px 13px; background: var(--nj-paper); border: 1px solid var(--nj-line); border-left: 3.5px solid var(--nj-acc); border-radius: 4px; }
.nj-cal-hero-l { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.nj-cal-hero-date { font-family: var(--nj-serif); font-size: 16.5px; font-weight: 800; color: var(--nj-deep); letter-spacing: .02em; display: flex; align-items: center; gap: 7px; flex-wrap: wrap; }
.nj-cal-hero-meta { font-family: var(--nj-sans); font-size: 12px; color: var(--nj-muted); display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.nj-cal-hero-r { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.nj-cal-nav-grp, .nj-cal-view-grp { display: inline-flex; align-items: center; gap: 3px; padding: 2px; border: 1px solid var(--nj-line); border-radius: 4px; background: var(--nj-bg); }
.nj-cal-summary-strip { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; font-family: var(--nj-sans); font-size: 12px; color: var(--nj-muted); padding: 0 2px; }
.nj-cal-week-grid { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 7px; }
.nj-cal-day { display: flex; flex-direction: column; gap: 5px; min-height: 146px; padding: 8px 7px 7px; background: var(--nj-paper); border: 1px solid var(--nj-line-soft); border-radius: 5px; cursor: pointer; text-align: left; font: inherit; color: var(--nj-ink); transition: border-color .15s, box-shadow .15s, background .15s; position: relative; overflow: hidden; }
.nj-cal-day:hover { border-color: var(--nj-main); }
.nj-cal-day.is-past { opacity: .82; background: color-mix(in srgb, var(--nj-bg) 45%, var(--nj-paper)); }
.nj-cal-day.is-today { border-color: var(--nj-acc); border-top: 3px solid var(--nj-acc); background: color-mix(in srgb, var(--nj-chip) 35%, var(--nj-paper)); }
.nj-cal-day.is-selected { border-color: var(--nj-deep); box-shadow: 0 0 0 2px color-mix(in srgb, var(--nj-acc) 35%, transparent); background: var(--nj-paper); opacity: 1; }
.nj-cal-day-hd { display: flex; align-items: baseline; justify-content: space-between; gap: 4px; padding-bottom: 4px; border-bottom: 1px dashed var(--nj-line-soft); }
.nj-cal-day-num { font-family: var(--nj-serif); font-size: 17px; font-weight: 800; color: var(--nj-deep); line-height: 1.1; font-variant-numeric: tabular-nums; }
.nj-cal-day.is-today .nj-cal-day-num { color: var(--nj-seal, var(--nj-acc)); }
.nj-cal-day-sub { font-family: var(--nj-sans); font-size: 10.5px; color: var(--nj-muted); white-space: nowrap; }
.nj-cal-day-rel { font-family: var(--nj-sans); font-size: 10.5px; font-weight: 700; padding: 1px 5px; border-radius: 3px; background: var(--nj-chip); color: var(--nj-ink); white-space: nowrap; }
.nj-cal-day.is-today .nj-cal-day-rel { background: var(--nj-acc); color: #fff; }
.nj-cal-day-items { display: flex; flex-direction: column; gap: 4px; flex: 1; min-width: 0; }
.nj-cal-pill { display: flex; align-items: center; gap: 3px; padding: 2.5px 5px; border-radius: 3px; font-family: var(--nj-sans); font-size: 11px; line-height: 1.3; background: var(--nj-bg); border: 1px solid var(--nj-line-soft); border-left: 2.5px solid var(--nj-main); color: var(--nj-ink); overflow: hidden; }
.nj-cal-pill-t { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; min-width: 0; flex: 1; }
.nj-cal-pill.is-sched { border-left-color: #2f7d6e; }
.nj-cal-pill.is-prom { border-left-color: #8b5cf6; }
.nj-cal-pill.is-near { border-left-color: #d97706; background: color-mix(in srgb, #f59e0b 11%, var(--nj-bg)); font-weight: 600; }
.nj-cal-pill.is-far { border-left-color: var(--nj-muted); color: var(--nj-muted); }
.nj-cal-pill.is-pin { border-color: var(--nj-acc); }
.nj-cal-pill.is-done { opacity: .55; text-decoration: line-through; }
.nj-cal-day-empty { margin: auto 0; text-align: center; font-family: var(--nj-sans); font-size: 11px; color: var(--nj-muted); opacity: .6; padding: 8px 0; }
.nj-cal-day-more { font-family: var(--nj-sans); font-size: 10.5px; color: var(--nj-main); font-weight: 700; text-align: right; }
.nj-cal-lower { display: grid; grid-template-columns: minmax(0, 1.05fr) minmax(0, 0.95fr); gap: 11px; align-items: start; }
.nj-cal-lower-col { display: flex; flex-direction: column; gap: 10px; min-width: 0; }
@media (max-width: 860px) {
  .nj-cal-week-grid { display: flex; overflow-x: auto; gap: 7px; padding-bottom: 5px; scroll-snap-type: x mandatory; -webkit-overflow-scrolling: touch; }
  .nj-cal-day { flex: 0 0 138px; min-width: 138px; min-height: 138px; scroll-snap-align: start; }
  .nj-cal-lower { grid-template-columns: 1fr; }
}
.nj-insc-pills { display: flex; flex-wrap: wrap; gap: 4px; margin-bottom: 5px; }
.nj-insc-pill { padding: 2px 7px; font-size: 11.5px; border: 1px solid var(--nj-line); border-radius: 999px; background: var(--nj-paper); color: var(--nj-ink); cursor: pointer; }
.nj-insc-pill.on { border-color: var(--nj-acc); background: var(--nj-chip); font-weight: 700; }
.nj-camp-book .nj-sel, .nj-exp-dialog .nj-sel { padding: 4px 7px; border: 1px solid var(--nj-line); border-radius: var(--nj-radius); background: var(--nj-bg); color: var(--nj-ink); font: inherit; font-size: 12px; min-width: 0; max-width: 100%; }
.nj-skfix-panel { margin-top: 8px; padding: 9px 10px; border: 1px solid var(--nj-line); border-left: 3px solid var(--nj-main); border-radius: var(--nj-radius); background: var(--nj-paper); display: flex; flex-direction: column; gap: 7px; }
.nj-skfix-hd { display: flex; align-items: center; justify-content: space-between; gap: 6px; flex-wrap: wrap; font-size: 12.5px; font-weight: 700; color: var(--nj-deep); }
.nj-skfix-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 6px; }
.nj-skfix-field { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
.nj-skfix-lbl { font-size: 11.5px; font-weight: 600; color: var(--nj-muted); }
.nj-skfix-preview { padding: 6px 8px; border: 1px dashed var(--nj-line); border-radius: 3px; background: var(--nj-chip); font-size: 12px; line-height: 1.5; word-break: break-word; color: var(--nj-ink); }
.nj-skfix-modes { display: flex; flex-wrap: wrap; gap: 4px; }
.nj-skfix-ta { width: 100%; min-height: 62px; resize: vertical; padding: 6px 8px; border: 1px solid var(--nj-line); border-radius: var(--nj-radius); background: var(--nj-bg); color: var(--nj-ink); font: inherit; font-size: 12.5px; line-height: 1.5; }
.nj-skfix-acts { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
.nj-msk-panel { margin-top: 8px; padding: 10px 11px; border: 1px solid var(--nj-line); border-left: 3px solid var(--nj-acc); border-radius: var(--nj-radius); background: var(--nj-paper); display: flex; flex-direction: column; gap: 8px; }
.nj-msk-grid3 { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; }
.nj-msk-grid4 { display: grid; grid-template-columns: 1.5fr .9fr .8fr 1fr; gap: 6px; }
.nj-msk-inp { width: 100%; min-width: 0; padding: 4px 7px; border: 1px solid var(--nj-line); border-radius: var(--nj-radius); background: var(--nj-bg); color: var(--nj-ink); font: inherit; font-size: 12px; }
.nj-msk-code { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 12px; }
.nj-msk-subs { display: flex; flex-direction: column; gap: 7px; }
.nj-msk-subcard { padding: 7px 8px; border: 1px solid var(--nj-line-soft); border-left: 2.5px solid var(--nj-main); border-radius: var(--nj-radius); background: var(--nj-bg); display: flex; flex-direction: column; gap: 6px; }
.nj-msk-subhd { display: flex; align-items: center; justify-content: space-between; gap: 6px; flex-wrap: wrap; font-size: 12px; font-weight: 700; color: var(--nj-deep); }
.nj-msk-preview-code { display: block; margin-top: 3px; font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 11.5px; white-space: pre-wrap; word-break: break-all; color: var(--nj-deep); }
.nj-fuse-box { margin: 5px 0 7px; padding: 7px 9px; border: 1px dashed var(--nj-acc); border-radius: 3px; background: var(--nj-paper); display: flex; flex-direction: column; gap: 6px; }
.nj-chk-list { display: flex; flex-direction: column; gap: 4px; max-height: 164px; overflow-y: auto; }
.nj-chk-item { display: flex; align-items: flex-start; gap: 6px; padding: 4px 7px; border: 1px solid var(--nj-line-soft); border-radius: 3px; background: var(--nj-bg); font-size: 12px; line-height: 1.4; cursor: pointer; color: var(--nj-ink); word-break: break-word; }
.nj-chk-item input[type="checkbox"] { margin-top: 2px; flex-shrink: 0; accent-color: var(--nj-main); cursor: pointer; }
.nj-chk-item.is-on { border-color: var(--nj-acc); background: color-mix(in srgb, var(--nj-acc) 12%, var(--nj-bg)); }
.nj-exp-backdrop { position: fixed; inset: 0; top: var(--nj-vp-top, 0px); left: var(--nj-vp-left, 0px); width: var(--nj-vp-w, 100vw); height: var(--nj-vp-h, 100dvh); z-index: 99993; background: rgba(10,14,24,0.72); display: flex; align-items: center; justify-content: center; padding: calc(12px + env(safe-area-inset-top, 0px)) calc(12px + env(safe-area-inset-right, 0px)) calc(12px + env(safe-area-inset-bottom, 0px)) calc(12px + env(safe-area-inset-left, 0px)); overflow: hidden; overscroll-behavior: contain; }
.nj-exp-dialog { width: min(560px, 100%); max-height: 100%; overflow-y: auto; background: var(--nj-paper); color: var(--nj-ink); border: 1px solid var(--nj-deep); border-top: 3px solid var(--nj-acc); border-radius: var(--nj-radius); box-shadow: 0 18px 46px rgba(6,10,20,0.42); padding: 13px 15px; display: flex; flex-direction: column; gap: 9px; }
.nj-exp-hd { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding-bottom: 7px; border-bottom: 1px solid var(--nj-line-soft); font-family: var(--nj-serif); font-size: 15px; font-weight: 700; color: var(--nj-deep); }
.nj-exp-cats { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 6px; }
.nj-exp-cat { display: flex; flex-direction: column; gap: 5px; padding: 7px 8px; border: 1px solid var(--nj-line-soft); border-radius: 3px; background: var(--nj-bg); }
.nj-exp-cat.is-on { border-color: var(--nj-main); background: color-mix(in srgb, var(--nj-main) 8%, var(--nj-bg)); }
.nj-exp-cat-top { display: flex; align-items: center; justify-content: space-between; gap: 6px; }
.nj-exp-cat-lbl { display: inline-flex; align-items: center; gap: 6px; font-size: 12.5px; font-weight: 700; cursor: pointer; color: var(--nj-ink); }
.nj-exp-cat-lbl input[type="checkbox"] { accent-color: var(--nj-main); cursor: pointer; }
.nj-exp-cat-sub { font-size: 11.5px; color: var(--nj-muted); line-height: 1.4; }
.nj-exp-cat-q { display: flex; flex-wrap: wrap; gap: 4px; align-items: center; }
.nj-exp-acts { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; padding-top: 6px; border-top: 1px solid var(--nj-line-soft); }
.nj-exp-msg { font-size: 12px; padding: 5px 8px; border-radius: 3px; background: var(--nj-chip); border-left: 2.5px solid var(--nj-ok); color: var(--nj-ink); line-height: 1.45; }
.nj-exp-msg.is-warn { border-left-color: var(--nj-warn); }
.nj-nav-backdrop { position: fixed; inset: 0; top: var(--nj-vp-top, 0px); left: var(--nj-vp-left, 0px); width: var(--nj-vp-w, 100vw); height: var(--nj-vp-h, 100dvh); z-index: 99996; background: rgba(14, 14, 20, 0.72); display: flex; align-items: center; justify-content: center; padding: 12px; box-sizing: border-box; }
.nj-nav-backdrop.nj-hidden { display: none !important; }
.nj-nav-dialog { width: min(460px, 100%); max-height: 100%; overflow-y: auto; background: var(--nj-paper, #f7f4ec); color: var(--nj-ink, #1f1b16); border: 1px solid var(--nj-deep, #5d4a30); border-top: 3px solid var(--nj-acc, #b68a3c); border-radius: 4px; padding: 14px; display: flex; flex-direction: column; gap: 10px; box-shadow: 0 12px 32px rgba(0, 0, 0, 0.42); font-family: var(--nj-sans, sans-serif); font-size: 13px; }
.nj-nav-hd { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding-bottom: 8px; border-bottom: 1px solid var(--nj-line-soft, rgba(120, 105, 85, 0.28)); font-family: var(--nj-serif, serif); font-size: 15px; font-weight: 700; color: var(--nj-deep, #3b2f1e); }
.nj-nav-preview-row { display: flex; align-items: center; gap: 12px; padding: 8px 10px; border: 1px solid var(--nj-line-soft, rgba(120, 105, 85, 0.28)); border-radius: 4px; background: var(--nj-bg, #fdfbf6); }
.nj-nav-thumb { position: relative; width: 72px; height: 72px; flex-shrink: 0; border: 1px solid var(--nj-line, #b8aa90); border-radius: 4px; background: var(--nj-chip, #ece5d5); overflow: hidden; display: flex; align-items: center; justify-content: center; }
.nj-nav-thumb-ch { font-family: var(--nj-serif, serif); font-size: 28px; font-weight: 700; color: var(--nj-deep, #3b2f1e); }
.nj-nav-thumb img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: center 20%; }
.nj-nav-meta { min-width: 0; flex: 1; display: flex; flex-direction: column; gap: 4px; }
.nj-nav-warn { padding: 8px 10px; border-radius: 4px; border: 1px solid #d49b1a; border-left: 4px solid #c68600; background: #fff7df; color: #4a3200; font-size: 12px; line-height: 1.5; display: flex; flex-direction: column; gap: 6px; }
.nj-nav-warn-chk { display: flex; align-items: flex-start; gap: 6px; font-weight: 700; cursor: pointer; }
.nj-nav-warn-chk input { margin-top: 2px; cursor: pointer; }
.nj-nav-field { display: flex; flex-direction: column; gap: 5px; }
.nj-nav-field-lbl { font-size: 12px; font-weight: 700; color: var(--nj-deep, #3b2f1e); }
.nj-nav-url-row { display: flex; gap: 6px; align-items: center; }
.nj-nav-url-row input { flex: 1; min-width: 0; padding: 6px 8px; border: 1px solid var(--nj-line, #b8aa90); border-radius: 3px; background: var(--nj-bg, #fff); color: var(--nj-ink, #1f1b16); font-size: 12.5px; }
.nj-nav-msg { font-size: 12px; padding: 6px 9px; border-radius: 3px; border-left: 3px solid var(--nj-main, #6d5532); background: var(--nj-chip, #ece5d5); color: var(--nj-ink, #1f1b16); line-height: 1.45; }
.nj-nav-msg.is-ok { border-left-color: var(--nj-ok, #2e7d32); }
.nj-nav-msg.is-warn { border-left-color: #c68600; background: #fff7df; color: #4a3200; }
.nj-nav-msg.is-err { border-left-color: #c62828; background: #fdecec; color: #6e1111; }
.nj-nav-acts { display: flex; flex-wrap: wrap; align-items: center; justify-content: flex-end; gap: 6px; padding-top: 8px; border-top: 1px solid var(--nj-line-soft, rgba(120, 105, 85, 0.28)); }
.nj-nav-acts .nj-btn { min-height: 34px; padding: 5px 10px; }
.nj-mv-row-hd { display: flex; align-items: stretch; gap: 4px; }
.nj-mv-row-hd .nj-mv-btn { flex: 1 1 auto; min-width: 0; }
.nj-mv-fix-btn { flex-shrink: 0; align-self: center; margin-right: 5px; }
.nj-glossary { position: relative; display: inline-flex; align-items: center; gap: 2px; border-bottom: 1px dashed var(--nj-acc); cursor: help; font-weight: 600; }
.nj-glossary::after { content: '?'; display: inline-flex; align-items: center; justify-content: center; width: 13px; height: 13px; font-size: 10px; line-height: 1; border-radius: 50%; border: 1px solid var(--nj-line); background: var(--nj-paper); color: var(--nj-muted); }
.nj-gloss-pop { display: none; position: absolute; left: 0; top: calc(100% + 5px); z-index: 80; width: max-content; max-width: min(240px, 72vw); padding: 6px 8px; border: 1px solid var(--nj-line); border-radius: 4px; background: var(--nj-bg); color: var(--nj-ink); font-size: 12px; font-weight: 400; line-height: 1.45; box-shadow: 0 6px 18px rgba(0,0,0,.18); white-space: normal; text-align: left; pointer-events: none; }
.nj-glossary:hover .nj-gloss-pop, .nj-glossary:focus-within .nj-gloss-pop, .nj-glossary.is-open .nj-gloss-pop { display: block; }
@media (max-width: 719px) {
  .nj-guide-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .nj-camp-overlay { padding: calc(6px + env(safe-area-inset-top, 0px)) calc(6px + env(safe-area-inset-right, 0px)) calc(6px + env(safe-area-inset-bottom, 0px)) calc(6px + env(safe-area-inset-left, 0px)); align-items: stretch; justify-content: flex-start; }
  .nj-camp-modal { width: 100%; height: 100%; max-height: 100%; min-height: 0; }
  .nj-camp-tabs { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .nj-camp-tabs .nj-tab { min-height: 36px; }
  .nj-camp-spread { grid-template-columns: 1fr; -webkit-overflow-scrolling: touch; }
  .nj-camp-spread::before { display: none; }
  .nj-camp-col:first-child { padding: 11px 12px; border-bottom: 1px dashed var(--nj-line); }
  .nj-camp-col:last-child { padding: 11px 12px; }
}
@media (max-width: 440px) {
  .nj-camp-overlay { padding: calc(4px + env(safe-area-inset-top, 0px)) calc(4px + env(safe-area-inset-right, 0px)) calc(4px + env(safe-area-inset-bottom, 0px)) calc(4px + env(safe-area-inset-left, 0px)); }
  .nj-camp-tabs { padding: 0 2px; gap: 2px; }
  .nj-camp-tabs .nj-tab { font-size: 12px; padding: 6px 4px 5px; }
  .nj-camp-tabs .nj-tab-num, .nj-camp-tabs .nj-tab svg { display: none; }
  .nj-camp-hd { padding: 7px 10px; gap: 5px 6px; flex-wrap: wrap; }
  .nj-camp-hd-l { gap: 5px; flex-wrap: nowrap; overflow: hidden; flex: 1 1 116px; }
  .nj-camp-hd-l .nj-badge { display: none; }
  .nj-camp-hd-title { font-size: 14px; overflow: hidden; text-overflow: ellipsis; min-width: 0; }
  .nj-camp-hd-r { gap: 4px; flex-wrap: wrap; justify-content: flex-end; max-width: 100%; }
  .nj-camp-hd-r .nj-btn.xs { padding: 2px 6px !important; font-size: 11.5px !important; }
  .nj-camp-fs-btn { display: none !important; }
  .nj-camp-close-btn { padding: 3px 8px !important; font-size: 11.5px !important; }
  .nj-camp-settings-pop { position: fixed; top: calc(50px + env(safe-area-inset-top, 0px)); left: 8px; right: 8px; width: auto; max-width: none; max-height: calc(100dvh - 72px - env(safe-area-inset-top, 0px) - env(safe-area-inset-bottom, 0px)); z-index: 99994; }
  .nj-world-subtabs { padding: 6px 24px 6px 10px; gap: 5px; }
  .nj-wsub-pill { padding: 4px 9px; font-size: 12px; }
  .nj-camp-ft { padding: 6px 10px; font-size: 12px; }
  .nj-camp-book .nj-reg-grid, .nj-camp-book .nj-mile-grid { grid-template-columns: 1fr; }
  .nj-camp-book .nj-reg-banner-cap { left: 8px; right: 8px; bottom: 6px; }
  .nj-camp-book .nj-reg-banner-title { font-size: 14px; }
  .nj-camp-book .nj-reg-banner-sub { font-size: 12px; }
  .nj-camp-book .nj-wa-acts .nj-btn.xs { padding: 4px 8px; font-size: 12px; white-space: normal; }
  .nj-hero-av-bar { padding: 7px 8px; gap: 8px; }
  .nj-hero-av-thumb { width: 46px; height: 46px; font-size: 18px; }
  .nj-hero-av-btn { font-size: 12px !important; padding: 5px 9px !important; }
  .nj-skfix-grid, .nj-exp-cats, .nj-msk-grid3, .nj-msk-grid4 { grid-template-columns: 1fr; }
  .nj-camp-exp-lbl { display: none; }
  .nj-exp-dialog { padding: 11px 11px; }
  .nj-exp-acts .nj-btn { flex: 1 1 auto; }
}
`;
  let styleEl = doc.getElementById(STYLE_ID);
  if (!styleEl) { styleEl = doc.createElement('style'); styleEl.id = STYLE_ID; doc.head.appendChild(styleEl); }
  styleEl.textContent = CSS;

  const REGION_CORE_RULE = {
    '千夏学园都': '学园社团与联邦调律秩序并行，优先结伴或接学院委托稳步起盘。',
    '高天神原区': '言灵与百鬼夜行交织，谨守神社仪轨可换取神明庇护。',
    '岁时画境': '节气更迭驱动水墨画境，顺应时令行事可获额外奇遇。',
    '黄金蜃楼集': '商队契约与蜃景竞拍并立，善用财货与情报撬动局势。',
    '白银迷宫领': '公会悬赏与迷宫晶脉共生，先整备编队再深入下层。',
    '残页黑森林': '表层暖甜许愿可赊账，午夜翻页后需连本带利应对讨债。',
    '琉璃绘本庭': '表层暖甜许愿可赊账，午夜翻页后需连本带利应对讨债。',
    '绯月魔宴都': '优雅舞会暗藏炼金契约，留意阵营筹码与血宴礼仪。',
    '沧溟珊瑚国': '潮汐涨落决定航道与海市开启，注意渡气补给与洋流时窗。',
    '极乐霓虹界': '财阀暗网与街头赛博博弈，信用、义体与情报皆可交易。',
    '巨神汤屋': '温泉憩所休养生息，可恢复理智并打听跨区旅人秘闻。',
    '虚回廊': '心象剧场映照执念与羁绊，直面心魔跨越心象可获永久加成。'
  };
  const REGION_META = {
    '千夏学园都': { bone: 'qianxia', seal: '夏', vibe: '学园海岸 × 调律联邦中枢' },
    '高天神原区': { bone: 'suishi', seal: '神', vibe: '朱门鸟居 × 百鬼言灵与紫阳花坡' },
    '岁时画境': { bone: 'suishi', seal: '岁', vibe: '新中式水墨 × 节气丹青卷宗' },
    '黄金蜃楼集': { bone: 'huangjin', seal: '金', vibe: '砂海巴扎 × 倒悬金塔与风化绿洲' },
    '白银迷宫领': { bone: 'nihong', seal: '银', vibe: '冒险者公会 × 魔王城与深层晶脉' },
    '琉璃绘本庭': { bone: 'corridor', seal: '琉', vibe: '纸雪成真律 × 暗童话撕痕' },
    '残页黑森林': { bone: 'corridor', seal: '琉', vibe: '纸雪成真律 × 暗童话撕痕' },
    '绯月魔宴都': { bone: 'corridor', seal: '月', vibe: '黑红玫瑰窗 × 炼金契约舞会' },
    '沧溟珊瑚国': { bone: 'qianxia', seal: '溟', vibe: '深海群岛 × 潮汐渡气珊瑚港' },
    '极乐霓虹界': { bone: 'nihong', seal: '虹', vibe: '雨夜财阀城 × 精密工业终端' },
    '巨神汤屋': { bone: 'suishi', seal: '汤', vibe: '雪见木屋 × 温泉百兽憩所' },
    '夏鲁达克': { bone: 'nihong', seal: '外', vibe: '外海禁区 × 深渊暗网信标' },
    '虚回廊': { bone: 'corridor', seal: '象', vibe: '心象剧场 × 乌木双面戏票' }
  };
  const MAP_DISTRICTS = {
    '千夏学园都': 1, '高天神原区': 1, '岁时画境': 1, '黄金蜃楼集': 1, '白银迷宫领': 1,
    '琉璃绘本庭': 1, '残页黑森林': 1, '绯月魔宴都': 1, '沧溟珊瑚国': 1, '极乐霓虹界': 1, '巨神汤屋': 1
  };
  const MAP_MIRRORS = [
    'https://fastly.jsdelivr.net/gh/hufxvg506-png/solfachord-assets@92c7670/maps/',
    'https://cdn.jsdelivr.net/gh/hufxvg506-png/solfachord-assets@92c7670/maps/',
    'https://raw.githubusercontent.com/hufxvg506-png/solfachord-assets/92c7670/maps/'
  ];
  function buildDistrictBanner(dist, meta) {
    const mapEntry = MAP_DISTRICTS[dist];
    const customUrl = (typeof mapEntry === 'string' && mapEntry.trim()) ? mapEntry.trim() : '';
    const imgHtml = customUrl
      ? '<img src="' + esc(customUrl) + '" alt="' + esc(dist) + '" loading="lazy" decoding="async" data-nj-map="' + esc(dist) + '" data-nj-map-custom="1">'
      : (mapEntry
        ? '<img src="' + MAP_MIRRORS[0] + encodeURIComponent(dist) + '.webp" alt="' + esc(dist) + '" loading="lazy" decoding="async" data-nj-map="' + esc(dist) + '" data-nj-tier="0">'
        : '');
    return '<div class="nj-reg-banner">' + imgHtml +
      '<div class="nj-reg-banner-cap">' +
        '<div class="nj-reg-banner-title">[' + esc(meta.seal) + '] ' + esc(dist) + '</div>' +
        '<div class="nj-reg-banner-sub">' + esc(meta.vibe) + '</div>' +
      '</div></div>';
  }
  function bindBannerFallbacks(root) {
    if (!root || !root.querySelectorAll) return;
    root.querySelectorAll('img[data-nj-map]').forEach(img => {
      img.addEventListener('error', () => {
        if (img.getAttribute('data-nj-map-custom') === '1') {
          img.style.display = 'none';
          return;
        }
        const dist = img.getAttribute('data-nj-map') || '';
        const nextTier = Number(img.getAttribute('data-nj-tier') || '0') + 1;
        if (nextTier < MAP_MIRRORS.length) {
          img.setAttribute('data-nj-tier', String(nextTier));
          img.src = MAP_MIRRORS[nextTier] + encodeURIComponent(dist) + '.webp';
        } else {
          img.style.display = 'none';
        }
      });
    });
  }
  const QIANXIA_TIERS = [
    ['01', 'Tier 0+ 虚空空岛', '终枢基盘、什亭之箱量子终端台、旧图书馆暗影阁楼'],
    ['02', 'Tier 0 峰顶行政区', '纯白音叉塔、中央星图导览环廊、千年研讨会大楼、圣三一礼堂'],
    ['03', 'Tier 1 高地教学区', '千夏本馆、中央喷泉主校门、白垩馆、私密实技理疗花房、风纪总部'],
    ['04', 'Tier 2 半山春樱坡', '春樱电车站、特待生宿舍、广播部总站、雪樱别苑茶室、活动室'],
    ['05', 'Tier 3 低洼旧校舍', '旧校舍西翼203、十三阶空间节点(17时异变)、地下街机厅(卢布朗)'],
    ['06', 'Tier 4 海滨锚门港', '第零锚门中央驿站、落日海岸防波堤、废弃船坞、潮汐前线哨所'],
    ['07', 'Tier 5 外围重工崖', '重工机械废街、魔导构装工坊、钟塔天台废靶场、悬崖攀岩训练壁']
  ];
  const DISTRICT_TIERS = { '千夏学园都': QIANXIA_TIERS };
  const CAMP_SECTIONS = [];
  const CAMP_SETTINGS = [];
  function getDefaultZone() {
    const prof = (P.ChordProfile && typeof P.ChordProfile === 'object') ? P.ChordProfile : null;
    if (prof && prof.defaultZone) return String(prof.defaultZone);
    if (prof && Array.isArray(prof.activeZones) && prof.activeZones.length) return String(prof.activeZones[0]);
    try {
      if (WorldAliveCore && typeof WorldAliveCore.listRegions === 'function') {
        const regs = WorldAliveCore.listRegions().filter(r => r && r !== '虚回廊' && r !== '夏鲁达克');
        if (regs.length) return String(regs[0]);
      }
    } catch (e) {}
    const metaKeys = Object.keys(REGION_META).filter(r => r !== '虚回廊' && r !== '夏鲁达克');
    return metaKeys[0] || '当前大区';
  }
  function getRegionMetaFallback(regName) {
    const dz = getDefaultZone();
    const firstKey = Object.keys(REGION_META)[0];
    return REGION_META[regName] || REGION_META[dz] || (firstKey ? REGION_META[firstKey] : null) || { bone: 'qianxia', seal: '区', vibe: '' };
  }
  function getDefaultZoneKey() {
    const prof = (P.ChordProfile && typeof P.ChordProfile === 'object') ? P.ChordProfile : null;
    if (prof && prof.defaultZoneKey) return String(prof.defaultZoneKey);
    const dz = getDefaultZone();
    return (REGION_META[dz] && REGION_META[dz].bone) || 'qianxia';
  }
  function getTotalDistrictCount() {
    const prof = (P.ChordProfile && typeof P.ChordProfile === 'object') ? P.ChordProfile : null;
    if (prof && Array.isArray(prof.activeZones) && prof.activeZones.length) return prof.activeZones.length;
    // 排除琉璃绘本庭旧称「残页黑森林」兼容别名，避免重复计入大区总数
    return Object.keys(REGION_META).filter(r => r !== '夏鲁达克' && r !== '虚回廊' && r !== '残页黑森林').length || 10;
  }
  function getActiveZones(w) {
    const prof = (P.ChordProfile && typeof P.ChordProfile === 'object') ? P.ChordProfile : null;
    if (prof && Array.isArray(prof.activeZones) && prof.activeZones.length) {
      return prof.activeZones.map(z => String(z || '').trim()).filter(Boolean);
    }
    const raw = w && w['激活大区'];
    if (Array.isArray(raw) && raw.length) return raw.map(z => String(z || '').trim()).filter(Boolean);
    if (typeof raw === 'string' && raw.trim()) return raw.split(/[,，、|｜/]+/).map(s => s.trim()).filter(Boolean);
    return null;
  }
  function getMilestones() {
    const totalD = getTotalDistrictCount();
    return [
      { id: '行者(3区)', rule: '踏足 ≥3 大区', buff: '常规锚门及驿站减耗 10%' },
      { id: '箱庭熟客(6区)', rule: '踏足 ≥6 大区', buff: '换区初见先得本地风声' },
      { id: '巡礼者(' + totalD + '区)', altIds: ['巡礼者(10区)'], rule: '踏足全部 ' + totalD + ' 大区', buff: '免除基础官道锚门通行费' },
      { id: '百族见闻(8谱系)', rule: '结识 ≥8 种谱系', buff: '解锁魔物娘民俗杂谈加成' },
      { id: '博物通鉴(16谱系)', rule: '结识 ≥16 种谱系', buff: '社交命运骰额外 +2' },
      { id: '万族调律使(24谱系)', rule: '集齐全部 24 谱系', buff: '全谱系初见不扣警惕负好感' },
      { id: '灾相洞察(3相)', rule: '克制 ≥3 种灾相', buff: '再遇已克制灾魔开战直标弱点' },
      { id: '全域除灾者(7相)', rule: '克制 ≥7 种灾相', buff: '已录灾相碎核时开场额外削 1 点敌方架势' }
    ];
  }
  function registerMapDistrict(name, urlOrFlag) {
    const nm = String(name || '').trim();
    if (!nm) return false;
    if (urlOrFlag === false || urlOrFlag === null || urlOrFlag === 0) {
      delete MAP_DISTRICTS[nm];
    } else if (typeof urlOrFlag === 'string' && urlOrFlag.trim() && urlOrFlag.trim() !== '1') {
      MAP_DISTRICTS[nm] = urlOrFlag.trim();
    } else {
      MAP_DISTRICTS[nm] = 1;
    }
    if (state && state.open) render();
    return true;
  }
  function unregisterMapDistrict(name) {
    return registerMapDistrict(name, false);
  }
  function registerDistrict(name, meta) {
    const nm = String(name || '').trim();
    if (!nm || !meta || typeof meta !== 'object') return false;
    REGION_META[nm] = Object.assign({ bone: getDefaultZoneKey(), seal: nm.charAt(0), vibe: '' }, REGION_META[nm] || {}, meta);
    if (typeof meta.mapUrl === 'string' && meta.mapUrl.trim()) {
      MAP_DISTRICTS[nm] = meta.mapUrl.trim();
    } else if (meta.hasMap !== false) {
      if (!MAP_DISTRICTS[nm]) MAP_DISTRICTS[nm] = 1;
    }
    if (state && state.open) render();
    return true;
  }
  function registerDistrictTiers(name, tiers) {
    const nm = String(name || '').trim();
    if (!nm || !Array.isArray(tiers)) return false;
    DISTRICT_TIERS[nm] = tiers.slice();
    if (state && state.open) render();
    return true;
  }
  function registerSection(tabId, cfg) {
    const tb = String(tabId || '').trim();
    if (!tb || !cfg || typeof cfg !== 'object' || typeof cfg.render !== 'function') return false;
    const id = String(cfg.id || ('sec_' + CAMP_SECTIONS.length)).trim();
    const item = {
      tab: tb,
      id,
      side: cfg.side === 'left' ? 'left' : 'right',
      order: (typeof cfg.order === 'number' && Number.isFinite(cfg.order)) ? cfg.order : 50,
      when: typeof cfg.when === 'function' ? cfg.when : null,
      render: cfg.render,
      onAction: typeof cfg.onAction === 'function' ? cfg.onAction : null,
    };
    const idx = CAMP_SECTIONS.findIndex(x => x.tab === tb && x.id === id);
    if (idx >= 0) CAMP_SECTIONS[idx] = item;
    else CAMP_SECTIONS.push(item);
    CAMP_SECTIONS.sort((a, b) => a.order - b.order);
    if (state && state.open) render();
    return true;
  }
  function unregisterSection(tabId, id) {
    const tb = String(tabId || '').trim();
    const sid = String(id || '').trim();
    const idx = CAMP_SECTIONS.findIndex(x => x.tab === tb && x.id === sid);
    if (idx < 0) return false;
    CAMP_SECTIONS.splice(idx, 1);
    if (state && state.open) render();
    return true;
  }
  function renderPluginSections(tabId, side, ctx) {
    let out = '';
    for (let i = 0; i < CAMP_SECTIONS.length; i++) {
      const s = CAMP_SECTIONS[i];
      if (s.tab !== tabId || s.side !== side) continue;
      try {
        if (s.when && !s.when(ctx)) continue;
        const html = s.render(ctx);
        if (html) out += '<div data-nj-plugin-sec="' + esc(s.id) + '" data-nj-plugin-tab="' + esc(tabId) + '">' + html + '</div>';
      } catch (e) {}
    }
    return out;
  }
  function getActiveWorldSections(ctx) {
    const out = [];
    for (let i = 0; i < CAMP_SECTIONS.length; i++) {
      const s = CAMP_SECTIONS[i];
      if (s.tab !== 'world') continue;
      try {
        if (s.when && !s.when(ctx)) continue;
        out.push(s);
      } catch (e) {}
    }
    return out;
  }
  function renderSinglePluginSection(sec, tabId, ctx) {
    if (!sec || typeof sec.render !== 'function') return '';
    try {
      const html = sec.render(ctx);
      if (!html) return '';
      return '<div data-nj-plugin-sec="' + esc(sec.id) + '" data-nj-plugin-tab="' + esc(tabId) + '">' + html + '</div>';
    } catch (e) {
      return '';
    }
  }
  function registerSetting(cfg) {
    if (!cfg || typeof cfg !== 'object') return false;
    const id = String(cfg.id || '').trim();
    const label = String(cfg.label || '').trim();
    if (!id || !label || typeof cfg.get !== 'function' || typeof cfg.set !== 'function') return false;
    const item = {
      id,
      label,
      desc: String(cfg.desc || '').trim(),
      scope: cfg.scope == null ? '' : cfg.scope,
      order: (typeof cfg.order === 'number' && Number.isFinite(cfg.order)) ? cfg.order : 50,
      get: cfg.get,
      set: cfg.set,
    };
    const idx = CAMP_SETTINGS.findIndex(x => x.id === id);
    if (idx >= 0) CAMP_SETTINGS[idx] = item;
    else CAMP_SETTINGS.push(item);
    CAMP_SETTINGS.sort((a, b) => a.order - b.order);
    if (state && state.open && state.settingsOpen) render();
    return true;
  }
  function unregisterSetting(id) {
    const sid = String(id || '').trim();
    const idx = CAMP_SETTINGS.findIndex(x => x.id === sid);
    if (idx < 0) return false;
    CAMP_SETTINGS.splice(idx, 1);
    if (state && state.open && state.settingsOpen) render();
    return true;
  }
  function matchSettingScope(scope, ctx) {
    if (!scope || scope === '*') return true;
    if (typeof scope === 'function') {
      try { return !!scope(ctx); } catch (e) { return false; }
    }
    const dist = String((ctx && ctx.dist) || '');
    const rk = String((ctx && ctx.rk) || '');
    const bone = String((ctx && ctx.bone) || '');
    const matchOne = sc => {
      const s = String(sc || '').trim();
      if (!s || s === '*') return true;
      return dist.indexOf(s) >= 0 || rk.indexOf(s) >= 0 || (bone && bone === s);
    };
    if (Array.isArray(scope)) return scope.some(matchOne);
    return matchOne(scope);
  }
  function listSettings(ctx) {
    return CAMP_SETTINGS.filter(s => matchSettingScope(s.scope, ctx));
  }

  function getBgmApi() {
    return (P.ChordAmbientBgm && typeof P.ChordAmbientBgm === 'object' ? P.ChordAmbientBgm : null)
      || (P.ChordHost && P.ChordHost.bgm && typeof P.ChordHost.bgm === 'object' ? P.ChordHost.bgm : null);
  }
  function readExecutionTrackView() {
    const api = getBgmApi();
    let track = null;
    if (api && typeof api.getExecutionTrack === 'function') {
      try { track = api.getExecutionTrack() || null; } catch (e) { track = null; }
    } else {
      try {
        const raw = P.localStorage && P.localStorage.getItem('nj_execution_bgm_v1');
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && typeof parsed === 'object' && parsed.url && parsed.title) {
            track = { id: String(parsed.id || ''), title: String(parsed.title || '').trim(), url: String(parsed.url || '') };
          }
        }
      } catch (e) { track = null; }
    }
    const title = (track && track.title) ? String(track.title).trim() : '';
    return { api, ready: Boolean(api), track, title, hasCustom: Boolean(title) };
  }
  let _campBgmBoundApi = null;
  function onCampBgmChanged() {
    if (_campCleaned) return;
    if (state && state.open && state.settingsOpen) render();
  }
  function unbindCampBgmEvents() {
    if (_campBgmBoundApi && typeof _campBgmBoundApi.off === 'function') {
      try { _campBgmBoundApi.off('execution', onCampBgmChanged); } catch (e) {}
      try { _campBgmBoundApi.off('state', onCampBgmChanged); } catch (e) {}
    }
    _campBgmBoundApi = null;
  }
  function ensureCampBgmEvents() {
    const api = getBgmApi();
    if (!api || typeof api.on !== 'function') return false;
    if (_campBgmBoundApi === api) return true;
    unbindCampBgmEvents();
    try {
      api.on('execution', onCampBgmChanged);
      api.on('state', onCampBgmChanged);
      _campBgmBoundApi = api;
      return true;
    } catch (e) {
      _campBgmBoundApi = null;
      return false;
    }
  }

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
  function un(v, d) { if (Array.isArray(v) && v.length === 2 && typeof v[1] === 'string') return v[0]; return v == null ? d : v; }
  function rankNum(tier) { const i = '一二三四五六七八九十'.indexOf(String(tier || '').charAt(0)); return i >= 0 ? (i + 1) : 3; }
  function harmCapByTier(tier) { return rankNum(tier) + 2; }

  const CAL_CORE = WorldAliveCore.Calendar;
  try { P.ChordCalendar = CAL_CORE; } catch (e) {}
  const CAL_SPOILER_KEY_RE = CAL_CORE.CAL_SPOILER_KEY_RE;
  function sanitizeCalText(txt) { return CAL_CORE.sanitizeCalText(txt); }
  function listPublicCalEvents() { return CAL_CORE.listPublicCalEvents({ includeRouterFields: false, globalObj: P }); }
  function getMemLensKey() {
    return 'nj_camp_mem_lens_v1::' + (typeof P.getCurrentChatId === 'function' ? String(P.getCurrentChatId() || 'default') : 'default');
  }
  function readMemLensStore() {
    const store = { pinned: {}, archived: {} };
    try {
      const raw = P.localStorage.getItem(getMemLensKey());
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          store.pinned = (parsed.pinned && typeof parsed.pinned === 'object') ? parsed.pinned : {};
          store.archived = (parsed.archived && typeof parsed.archived === 'object') ? parsed.archived : {};
        }
      }
    } catch (e) {}
    return store;
  }
  function mergeMemLensWithStat(memStore, rec) {
    const out = {
      pinned: Object.assign({}, (memStore && memStore.pinned) || {}),
      archived: Object.assign({}, (memStore && memStore.archived) || {})
    };
    const sf = CAL_CORE.collectStatCalFlags(rec);
    Object.keys(sf.pinned).forEach(k => { if (!out.archived[k]) out.pinned[k] = out.pinned[k] || 1; });
    Object.keys(sf.handled).forEach(k => { out.archived[k] = out.archived[k] || 1; delete out.pinned[k]; });
    return out;
  }
  function syncCalFlagsToStat(memStore) {
    const pinKeys = Object.keys((memStore && memStore.pinned) || {}).filter(k => /^(cal:|ev:)/.test(k)).slice(-20);
    const archKeys = Object.keys((memStore && memStore.archived) || {}).filter(k => /^(cal:|ev:)/.test(k)).slice(-60);
    writeLatestStat(d => {
      if (!d['记录'] || typeof d['记录'] !== 'object' || Array.isArray(d['记录'])) d['记录'] = {};
      d['记录']['日历置顶'] = pinKeys;
      d['记录']['日历已处理'] = archKeys;
      return true;
    }, '');
  }
  function saveMemLensStore(store) {
    try { P.localStorage.setItem(getMemLensKey(), JSON.stringify(store)); } catch (e) {}
  }
  function notifyCalUpdated() {
    try {
      const ev = new CustomEvent('nj:camp-cal-updated', { detail: { ts: Date.now() } });
      P.dispatchEvent(ev);
      if (window !== P) window.dispatchEvent(ev);
    } catch (e) {}
  }
  const CAL_TRANS_CACHE_MAX = 120;
  const _calTransCache = {};
  const _calTransCacheKeys = [];
  function checkOvernightCalTransition(curDateStr, calCfg) {
    const dStr = String(curDateStr || '').trim();
    const chatId = typeof P.getCurrentChatId === 'function' ? String(P.getCurrentChatId() || 'default') : 'default';
    const cacheKey = chatId + '::' + dStr;
    if (dStr && Object.prototype.hasOwnProperty.call(_calTransCache, cacheKey)) return _calTransCache[cacheKey];
    const key = 'nj_camp_cal_last_day_v1::' + chatId;
    let prev = '';
    try { prev = String(P.localStorage.getItem(key) || '').trim(); } catch (e) {}
    const diff = (dStr && prev) ? CAL_CORE.diffCalDays(dStr, prev, calCfg, null) : null;
    const isNewDay = Boolean(dStr && prev && (diff !== null ? (diff > 0) : (dStr !== prev)));
    if (dStr && dStr !== prev) {
      try { P.localStorage.setItem(key, dStr); } catch (e) {}
    }
    const res = { isNewDay, prevDate: prev };
    if (dStr) {
      if (!Object.prototype.hasOwnProperty.call(_calTransCache, cacheKey)) {
        _calTransCacheKeys.push(cacheKey);
        while (_calTransCacheKeys.length > CAL_TRANS_CACHE_MAX) {
          const oldK = _calTransCacheKeys.shift();
          if (oldK !== undefined) delete _calTransCache[oldK];
        }
      }
      _calTransCache[cacheKey] = res;
    }
    return res;
  }
  function svgIcon(name, size) {
    const s = size || 12;
    const p = {
      camp: '<path d="M3 19L12 5l9 14H3z"/><path d="M9.5 19L12 14l2.5 5"/>',
      bag: '<rect x="5" y="7" width="14" height="13" rx="1"/><path d="M9 7V5a3 3 0 0 1 6 0v2"/>',
      compass: '<circle cx="12" cy="12" r="9"/><polygon points="15 9 13 13 9 15 11 11"/>',
      book: '<path d="M4 5h6a2 2 0 0 1 2 2v12a2 2 0 0 0-2-2H4z"/><path d="M20 5h-6a2 2 0 0 0-2 2v12a2 2 0 0 1 2-2h6z"/>',
      alert: '<polygon points="12 3 21 19 3 19"/><line x1="12" y1="10" x2="12" y2="14"/><line x1="12" y1="17" x2="12.01" y2="17"/>'
    }[name] || '<circle cx="12" cy="12" r="8"/>';
    return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>';
  }

  function readLatestStat() {
    try {
      if (typeof getVariables === 'function') {
        const v = getVariables({ type: 'message', message_id: 'latest' });
        if (v && v.stat_data) return v.stat_data;
      }
      const M = typeof Mvu !== 'undefined' ? Mvu : P.Mvu;
      if (M && typeof M.getMvuData === 'function') {
        const d = M.getMvuData({ type: 'message', message_id: 'latest' });
        if (d && d.stat_data) return d.stat_data;
      }
    } catch (e) {}
    return {};
  }

  function writeLatestStat(mutator, sessionMsg, opts) {
    if (typeof mutator !== 'function') return Promise.resolve(false);
    try {
      const mvuBus = P.ChordHost && P.ChordHost.mvu;
      if (mvuBus && typeof mvuBus.commit === 'function') {
        const chatToken = (opts && opts.chatToken)
          || (typeof mvuBus.getChatToken === 'function' ? mvuBus.getChatToken() : null);
        let mutRejected = false;
        const wrappedMutator = d => {
          const r = mutator(d);
          if (r === false) mutRejected = true;
          return r;
        };
        const commitOpts = { source: 'camp_ui', runGuard: false };
        if (chatToken) commitOpts.chatToken = chatToken;
        const commitPromise = mvuBus.commit(wrappedMutator, commitOpts);
        return Promise.resolve(commitPromise).then(res => {
          if (mutRejected || !res || !res.ok) return false;
          if (sessionMsg) state.sessionOps.push(sessionMsg);
          render();
          return true;
        }).catch(err => {
          try { console.warn('[Camp] writeLatestStat commit failed:', err); } catch (_) {}
          return false;
        });
      }
    } catch (e) {}
    const M = typeof Mvu !== 'undefined' ? Mvu : P.Mvu;
    let raw = null;
    try {
      if (M && typeof M.getMvuData === 'function') raw = M.getMvuData({ type: 'message', message_id: 'latest' });
      if (!raw && typeof getVariables === 'function') raw = getVariables({ type: 'message', message_id: 'latest' });
    } catch (e) {}
    if (!raw || !raw.stat_data) return Promise.resolve(false);
    const next = JSON.parse(JSON.stringify(raw));
    if (mutator(next.stat_data) === false) return Promise.resolve(false);
    let p;
    try {
      if (M && typeof M.replaceMvuData === 'function') p = M.replaceMvuData(next, { type: 'message', message_id: 'latest' });
      else if (typeof replaceVariables === 'function') p = replaceVariables(next, { type: 'message', message_id: 'latest' });
      else return Promise.resolve(false);
    } catch (e) { return Promise.resolve(false); }
    return Promise.resolve(p).then(() => {
      if (sessionMsg) state.sessionOps.push(sessionMsg);
      try { P.dispatchEvent(new CustomEvent('nj:stat-updated', { detail: next.stat_data })); } catch (e) {}
      try { P.dispatchEvent(new CustomEvent('tc:stat-updated', { detail: next.stat_data })); } catch (e) {}
      render();
      return true;
    }).catch(err => {
      try { console.warn('[Camp] writeLatestStat fallback failed:', err); } catch (_) {}
      return false;
    });
  }

  function fillInput(text, dedupeKey) {
    const ta = doc.getElementById('send_textarea');
    const rawText = String(text || '').trim();
    if (!rawText) return false;
    if (!ta) { if (typeof P.setChatText === 'function') P.setChatText(rawText); return true; }
    const cur = String(ta.value || '');
    if (dedupeKey && cur.indexOf(dedupeKey) >= 0) return false;
    const pfx = rawText.slice(0, 18);
    if (pfx && cur.indexOf(pfx) >= 0) return false;
    ta.value = cur.trim() ? (cur.replace(/\s+$/, '') + ' ' + rawText + ' ') : (rawText + ' ');
    try { ta.dispatchEvent(new Event('input', { bubbles: true })); ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); } catch (e) {}
    return true;
  }

  function getWaStarKey() {
    try {
      const cid = (P.SillyTavern && P.SillyTavern.getContext && P.SillyTavern.getContext().chatId) || 'default';
      return 'nj_wa_stars_v1::' + String(cid);
    } catch (e) {
      return 'nj_wa_stars_v1::default';
    }
  }

  function loadWaStars() {
    try {
      const raw = P.localStorage && P.localStorage.getItem(getWaStarKey());
      const obj = raw ? JSON.parse(raw) : {};
      return (obj && typeof obj === 'object') ? obj : {};
    } catch (e) { return {}; }
  }

  function saveWaStars(map) {
    try { if (P.localStorage) P.localStorage.setItem(getWaStarKey(), JSON.stringify(map || {})); } catch (e) {}
  }

  const HERO_AVATAR_KEY = 'st_chord_opening_avatar_v1';
  const NPC_AVATAR_KEY = 'st_chord_npc_avatars_v1';
  const AVATAR_MAX_FILE_BYTES = 10 * 1024 * 1024;
  const NPC_AVATAR_MAX_BYTES = 32 * 1024;
  const NPC_AVATAR_TOTAL_MAX_BYTES = 1572864;
  const NPC_AVATAR_MAX_COUNT = 60;
  const HERO_AVATAR_MAX_BYTES = 32 * 1024;
  const NPC_AVATAR_PROBE_TIMEOUT_MS = 7000;

  function isForbiddenProtoKey(k) {
    return k === '__proto__' || k === 'constructor' || k === 'prototype';
  }

  function normalizeNpcName(name) {
    let s = String(name == null ? '' : name).trim();
    try { if (s && typeof s.normalize === 'function') s = s.normalize('NFC'); } catch (_) {}
    return s;
  }

  function isSafeDataImageUrl(u) {
    const s = String(u == null ? '' : u).trim();
    if (!s) return false;
    return /^data:image\/(?!svg(?:\+xml)?\b)(?:png|jpe?g|webp|gif|avif);base64,/i.test(s);
  }

  function isSafeAvatarSrc(u) {
    const s = String(u == null ? '' : u).trim();
    if (!s) return false;
    if (/^https?:\/\//i.test(s)) return !/\.svg(?:[?#]|$)/i.test(s);
    return isSafeDataImageUrl(s);
  }

  function utf8ByteLength(str) {
    const s = String(str || '');
    try {
      if (typeof TextEncoder === 'function') return new TextEncoder().encode(s).length;
    } catch (_) {}
    return unescape(encodeURIComponent(s)).length;
  }

  function readHeroAvatar() {
    try {
      const v = P.localStorage && P.localStorage.getItem(HERO_AVATAR_KEY);
      if (isSafeDataImageUrl(v)) return v;
    } catch (e) {}
    try {
      if (window !== P && window.localStorage) {
        const v2 = window.localStorage.getItem(HERO_AVATAR_KEY);
        if (isSafeDataImageUrl(v2)) return v2;
      }
    } catch (e) {}
    return '';
  }

  function compressAvatarFileUnified(file, opts, cb) {
    if (typeof cb !== 'function') return;
    const o = opts || {};
    const maxSide = Number(o.maxSide) > 0 ? Number(o.maxSide) : 256;
    const maxBytes = Number(o.maxBytes) > 0 ? Number(o.maxBytes) : NPC_AVATAR_MAX_BYTES;
    if (!file) { cb({ ok: false, code: 'AVATAR_NO_FILE', error: '未选择图片文件。' }); return; }
    const fName = String(file.name || '').toLowerCase();
    const fType = String(file.type || '').toLowerCase();
    if (fType.indexOf('svg') >= 0 || /\.svg$/i.test(fName)) {
      cb({ ok: false, code: 'AVATAR_SVG_FORBIDDEN', error: '出于安全策略，禁止上传 SVG 格式图片，请使用 JPG/PNG/WebP。' });
      return;
    }
    if (typeof file.size === 'number' && file.size > AVATAR_MAX_FILE_BYTES) {
      cb({ ok: false, code: 'AVATAR_FILE_TOO_LARGE', error: '原图超过 10MB 上限，请裁剪或更换较小图片。' });
      return;
    }
    const hostAssets = P && P.ChordHost && P.ChordHost.assets;
    if (hostAssets && typeof hostAssets.compressAvatarFile === 'function') {
      try {
        let settled = false;
        const done = (res) => {
          if (settled) return;
          settled = true;
          if (typeof res === 'string') {
            if (isSafeDataImageUrl(res) && utf8ByteLength(res) <= maxBytes) cb({ ok: true, dataUrl: res, bytes: utf8ByteLength(res) });
            else cb({ ok: false, code: 'AVATAR_COMPRESS_INVALID', error: '图片压缩后格式非法或仍超出体积上限。' });
            return;
          }
          if (res && res.ok && isSafeDataImageUrl(res.dataUrl) && utf8ByteLength(res.dataUrl) <= maxBytes) {
            cb({ ok: true, dataUrl: res.dataUrl, bytes: utf8ByteLength(res.dataUrl) });
          } else {
            cb({ ok: false, code: (res && res.code) || 'AVATAR_COMPRESS_FAIL', error: (res && (res.error || res.message || res.code)) || '图片压缩失败，请更换 JPG/PNG/WebP 图片重试。' });
          }
        };
        const ret = hostAssets.compressAvatarFile(file, { maxSide, maxDim: maxSide, maxBytes }, done);
        if (ret && typeof ret.then === 'function') {
          ret.then(done, err => done({ ok: false, code: 'AVATAR_COMPRESS_ERR', error: (err && err.message) || '图片压缩异常，请重试。' }));
        } else if (ret !== undefined) {
          done(ret);
        }
        return;
      } catch (_) {}
    }
    const ReaderCtor = (P && typeof P.FileReader === 'function') ? P.FileReader : (typeof FileReader === 'function' ? FileReader : null);
    const ImgCtor = (P && typeof P.Image === 'function') ? P.Image : (typeof Image === 'function' ? Image : null);
    if (!ReaderCtor || !ImgCtor) {
      cb({ ok: false, code: 'AVATAR_ENV_UNSUPPORTED', error: '当前浏览器环境不支持本地图片处理。' });
      return;
    }
    const rd = new ReaderCtor();
    rd.onload = function (ev) {
      const rawUrl = ev && ev.target && ev.target.result ? String(ev.target.result) : '';
      if (!isSafeDataImageUrl(rawUrl)) {
        cb({ ok: false, code: 'AVATAR_TYPE_REJECTED', error: '仅支持 JPG/PNG/WebP/GIF 光栅图片（禁止 SVG）。' });
        return;
      }
      const img = new ImgCtor();
      img.onload = function () {
        const canvas = doc.createElement('canvas');
        try {
          const iw = img.naturalWidth || img.width || maxSide;
          const ih = img.naturalHeight || img.height || maxSide;
          const side = Math.max(1, Math.min(iw, ih));
          const sx = Math.floor((iw - side) / 2);
          const sy = Math.floor((ih - side) / 2);
          let dim = Math.max(1, Math.min(maxSide, side));
          const ctx = canvas.getContext('2d');
          if (!ctx) { cb({ ok: false, code: 'AVATAR_CANVAS_FAIL', error: '无法初始化画布，请重试。' }); return; }
          const mimes = ['image/webp', 'image/jpeg'];
          const quals = [0.82, 0.68, 0.52, 0.40];
          let best = '';
          let bestBytes = Infinity;
          for (let scaleTry = 0; scaleTry < 2 && !best; scaleTry++) {
            canvas.width = dim;
            canvas.height = dim;
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(0, 0, dim, dim);
            ctx.drawImage(img, sx, sy, side, side, 0, 0, dim, dim);
            for (let m = 0; m < mimes.length; m++) {
              for (let q = 0; q < quals.length; q++) {
                let out = '';
                try { out = canvas.toDataURL(mimes[m], quals[q]); } catch (_) { out = ''; }
                if (!isSafeDataImageUrl(out)) continue;
                const b = utf8ByteLength(out);
                if (b <= maxBytes && b < bestBytes) {
                  best = out;
                  bestBytes = b;
                  break;
                }
              }
              if (best) break;
            }
            if (!best) dim = Math.max(64, Math.floor(dim * 0.75));
          }
          if (best) cb({ ok: true, dataUrl: best, bytes: bestBytes });
          else cb({ ok: false, code: 'AVATAR_EXCEEDS_LIMIT', error: '压缩后仍超出 ' + Math.round(maxBytes / 1024) + 'KiB 上限，请更换更简洁的图片。' });
        } catch (err) {
          cb({ ok: false, code: 'AVATAR_DRAW_ERR', error: '图片解码或压缩失败，请更换常见 JPG/PNG/WebP 图片。' });
        } finally {
          try { canvas.width = 0; canvas.height = 0; } catch (_) {}
        }
      };
      img.onerror = function () { cb({ ok: false, code: 'AVATAR_DECODE_FAIL', error: '无法解析该图片文件，请更换常见 JPG/PNG/WebP 图片重试。' }); };
      img.src = rawUrl;
    };
    rd.onerror = function () { cb({ ok: false, code: 'AVATAR_READ_FAIL', error: '读取本地文件失败，请重试。' }); };
    rd.readAsDataURL(file);
  }

  function compressHeroAvatar(file, cb) {
    if (!file || typeof cb !== 'function') return;
    compressAvatarFileUnified(file, { maxSide: 320, maxBytes: HERO_AVATAR_MAX_BYTES }, res => {
      cb(res && res.ok ? res.dataUrl : '', res && !res.ok ? (res.error || res.message || res.code || '') : '');
    });
  }

  function saveHeroAvatar(dataUrl) {
    const raw = typeof dataUrl === 'string' ? dataUrl.trim() : '';
    const val = (raw && isSafeDataImageUrl(raw) && utf8ByteLength(raw) <= HERO_AVATAR_MAX_BYTES) ? raw : '';
    if (raw && !val) return false;
    let ok = false;
    try {
      if (P.localStorage) {
        if (val) P.localStorage.setItem(HERO_AVATAR_KEY, val);
        else P.localStorage.removeItem(HERO_AVATAR_KEY);
        ok = true;
      }
    } catch (e) {}
    try {
      if (window !== P && window.localStorage) {
        if (val) window.localStorage.setItem(HERO_AVATAR_KEY, val);
        else window.localStorage.removeItem(HERO_AVATAR_KEY);
        ok = true;
      }
    } catch (e) {}
    const emitTo = (win) => {
      if (!win || typeof win.dispatchEvent !== 'function') return;
      const Ctor = win.CustomEvent || CustomEvent;
      try { win.dispatchEvent(new Ctor('nj:hero-avatar-updated', { detail: { dataUrl: val } })); } catch (e) {}
      try { win.dispatchEvent(new Ctor('nj:stat-updated')); } catch (e) {}
    };
    emitTo(P);
    if (window !== P) emitTo(window);
    if (state.open) render();
    return ok;
  }

  function isOfficialBuiltinNpc(name) {
    const nm = normalizeNpcName(name);
    if (!nm || isForbiddenProtoKey(nm)) return false;
    try {
      const aApi = P && P.ChordHost && P.ChordHost.assets;
      if (aApi && typeof aApi.isBuiltinChar === 'function') return Boolean(aApi.isBuiltinChar(nm));
      if (aApi && typeof aApi.isBuiltinNpc === 'function') return Boolean(aApi.isBuiltinNpc(nm));
    } catch (_) {}
    try {
      if (P && P.ChordDiff) {
        if (typeof P.ChordDiff.isBuiltinChar === 'function') return Boolean(P.ChordDiff.isBuiltinChar(nm));
        if (typeof P.ChordDiff.isBuiltinNpc === 'function') return Boolean(P.ChordDiff.isBuiltinNpc(nm));
        if (P.ChordDiff.MAN && typeof P.ChordDiff.MAN === 'object' && Object.prototype.hasOwnProperty.call(P.ChordDiff.MAN, nm)) return true;
      }
    } catch (_) {}
    return false;
  }

  function readNpcAvatarStoreRaw() {
    let raw = '';
    try { raw = (P && P.localStorage ? P.localStorage.getItem(NPC_AVATAR_KEY) : '') || ''; } catch (_) {}
    if (!raw) {
      try { if (window !== P && window.localStorage) raw = window.localStorage.getItem(NPC_AVATAR_KEY) || ''; } catch (_) {}
    }
    const cleanItems = (src) => {
      const safe = Object.create(null);
      if (!src || typeof src !== 'object' || Array.isArray(src)) return safe;
      Object.keys(src).forEach(k => {
        if (!k || isForbiddenProtoKey(k)) return;
        safe[k] = src[k];
      });
      return safe;
    };
    if (!raw) return { version: 1, items: Object.create(null) };
    try {
      const obj = JSON.parse(raw);
      if (obj && typeof obj === 'object' && obj.items && typeof obj.items === 'object') return { version: 1, items: cleanItems(obj.items) };
      if (obj && typeof obj === 'object') return { version: 1, items: cleanItems(obj) };
    } catch (_) {}
    return { version: 1, items: Object.create(null) };
  }

  function readNpcAvatarValue(name) {
    const nm = normalizeNpcName(name);
    if (!nm || isForbiddenProtoKey(nm)) return '';
    try {
      const aApi = P && P.ChordHost && P.ChordHost.assets;
      if (aApi && typeof aApi.getNpcAvatar === 'function') {
        const r = aApi.getNpcAvatar(nm);
        const u = (r && typeof r === 'object') ? (r.url || r.dataUrl || r.src || '') : r;
        if (isSafeAvatarSrc(u)) return String(u).trim();
      }
    } catch (_) {}
    try {
      if (P && P.ChordDiff && typeof P.ChordDiff.getNpcAvatar === 'function') {
        const r2 = P.ChordDiff.getNpcAvatar(nm);
        const u2 = (r2 && typeof r2 === 'object') ? (r2.url || r2.dataUrl || r2.src || '') : r2;
        if (isSafeAvatarSrc(u2)) return String(u2).trim();
      }
    } catch (_) {}
    const store = readNpcAvatarStoreRaw();
    if (Object.prototype.hasOwnProperty.call(store.items, nm)) {
      const ent = store.items[nm];
      const u3 = (ent && typeof ent === 'object') ? (ent.url || ent.dataUrl || ent.src || '') : ent;
      if (isSafeAvatarSrc(u3)) return String(u3).trim();
    }
    return '';
  }

  function listAllNpcAvatarsSafe() {
    const out = {};
    const acceptEntry = (rawKey, ent) => {
      const isObj = ent && typeof ent === 'object';
      const nm = normalizeNpcName(isObj ? (ent.name || ent.rawName || ent.key || rawKey) : rawKey);
      if (!nm || isForbiddenProtoKey(nm)) return;
      const u = isObj ? (ent.url || ent.dataUrl || ent.src || '') : ent;
      if (isSafeAvatarSrc(u) && utf8ByteLength(u) <= NPC_AVATAR_MAX_BYTES) out[nm] = String(u).trim();
    };
    try {
      const aApi = P && P.ChordHost && P.ChordHost.assets;
      if (aApi && typeof aApi.listNpcAvatars === 'function') {
        const res = aApi.listNpcAvatars();
        const src = (res && typeof res === 'object' && !Array.isArray(res) && res.items && typeof res.items === 'object') ? res.items : res;
        if (Array.isArray(src)) {
          src.forEach(ent => { if (ent && typeof ent === 'object') acceptEntry('', ent); });
          return out;
        }
        if (src && typeof src === 'object') {
          Object.keys(src).forEach(k => { if (!isForbiddenProtoKey(k)) acceptEntry(k, src[k]); });
          return out;
        }
      }
    } catch (_) {}
    const store = readNpcAvatarStoreRaw();
    Object.keys(store.items || {}).forEach(k => {
      if (!isForbiddenProtoKey(k)) acceptEntry(k, store.items[k]);
    });
    return out;
  }

  function emitNpcAvatarUpdated(name, action) {
    const emitTo = (win) => {
      if (!win || typeof win.dispatchEvent !== 'function') return;
      const Ctor = win.CustomEvent || CustomEvent;
      try { win.dispatchEvent(new Ctor('nj:npc-avatar-updated', { detail: { name: name || '', action: action || 'set' } })); } catch (_) {}
    };
    emitTo(P);
    if (window !== P) emitTo(window);
  }

  function saveNpcAvatarValue(name, val, opts) {
    const nm = normalizeNpcName(name);
    const cleanVal = String(val == null ? '' : val).trim();
    const o = opts || {};
    if (!nm || isForbiddenProtoKey(nm)) return { ok: false, code: 'AVATAR_EMPTY_NAME', error: '角色名无效，无法保存。' };
    if (!isSafeAvatarSrc(cleanVal)) return { ok: false, code: 'AVATAR_INVALID_SRC', error: '头像地址不合法或包含被禁止的 SVG/脚本协议。' };
    if (utf8ByteLength(cleanVal) > NPC_AVATAR_MAX_BYTES) {
      return { ok: false, code: 'AVATAR_EXCEEDS_32K', error: '单条头像超出 32KiB 上限，无法保存。' };
    }
    const callOpts = { allowBuiltinOverride: Boolean(o.allowBuiltinOverride) };
    try {
      const aApi = P && P.ChordHost && P.ChordHost.assets;
      if (aApi && typeof aApi.setNpcAvatar === 'function') {
        const res = aApi.setNpcAvatar(nm, cleanVal, callOpts);
        if (res && typeof res === 'object') return res;
        return { ok: Boolean(res), evicted: [] };
      }
    } catch (err) {
      return { ok: false, code: 'AVATAR_HOST_ERR', error: (err && err.message) || '宿主资产模块写入失败。' };
    }
    try {
      if (P && P.ChordDiff && typeof P.ChordDiff.setNpcAvatar === 'function') {
        const res2 = P.ChordDiff.setNpcAvatar(nm, cleanVal, callOpts);
        if (res2 && typeof res2 === 'object') return res2;
        return { ok: Boolean(res2), evicted: [] };
      }
    } catch (err) {
      return { ok: false, code: 'AVATAR_DIFF_ERR', error: (err && err.message) || '立绘模块写入失败。' };
    }
    if (isOfficialBuiltinNpc(nm) && !callOpts.allowBuiltinOverride) {
      return { ok: false, code: 'AVATAR_BUILTIN_CONFIRM_REQUIRED', error: '该角色为官方原卡角色，需确认覆写后再保存。' };
    }
    const store = readNpcAvatarStoreRaw();
    const items = store.items || {};
    items[nm] = { url: cleanVal, updatedAt: Date.now() };
    const evicted = [];
    const pruneLru = () => {
      const keys = Object.keys(items);
      keys.sort((a, b) => {
        const ta = Number(items[a] && items[a].updatedAt) || 0;
        const tb = Number(items[b] && items[b].updatedAt) || 0;
        return ta - tb;
      });
      while (keys.length > NPC_AVATAR_MAX_COUNT || utf8ByteLength(JSON.stringify({ version: 1, items })) > NPC_AVATAR_TOTAL_MAX_BYTES) {
        const oldest = keys.shift();
        if (!oldest || oldest === nm) break;
        delete items[oldest];
        evicted.push(oldest);
      }
    };
    pruneLru();
    const serialized = JSON.stringify({ version: 1, items });
    let saved = false;
    let quotaErr = '';
    try {
      if (P.localStorage) { P.localStorage.setItem(NPC_AVATAR_KEY, serialized); saved = true; }
    } catch (err) { quotaErr = (err && err.name === 'QuotaExceededError') ? '浏览器 localStorage 配额已满，请清理部分旧头像或缓存后重试。' : ((err && err.message) || '写入 localStorage 失败。'); }
    if (!saved) {
      try {
        if (window !== P && window.localStorage) { window.localStorage.setItem(NPC_AVATAR_KEY, serialized); saved = true; }
      } catch (err2) { if (!quotaErr) quotaErr = (err2 && err2.message) || '写入本地存储失败。'; }
    }
    if (!saved) return { ok: false, code: 'AVATAR_STORAGE_QUOTA', error: quotaErr || '无法写入本地存储。' };
    emitNpcAvatarUpdated(nm, 'set');
    return { ok: true, evicted };
  }

  function clearNpcAvatarValue(name) {
    const nm = normalizeNpcName(name);
    if (!nm || isForbiddenProtoKey(nm)) return { ok: false, code: 'AVATAR_EMPTY_NAME', error: '角色名无效。' };
    try {
      const aApi = P && P.ChordHost && P.ChordHost.assets;
      if (aApi && typeof aApi.clearNpcAvatar === 'function') {
        const res = aApi.clearNpcAvatar(nm);
        return (res && typeof res === 'object') ? res : { ok: Boolean(res) };
      }
    } catch (err) {
      return { ok: false, code: 'AVATAR_CLEAR_ERR', error: (err && err.message) || '清除失败。' };
    }
    try {
      if (P && P.ChordDiff && typeof P.ChordDiff.clearNpcAvatar === 'function') {
        const res2 = P.ChordDiff.clearNpcAvatar(nm);
        return (res2 && typeof res2 === 'object') ? res2 : { ok: Boolean(res2) };
      }
    } catch (err) {
      return { ok: false, code: 'AVATAR_CLEAR_ERR', error: (err && err.message) || '清除失败。' };
    }
    const store = readNpcAvatarStoreRaw();
    const items = store.items || {};
    delete items[nm];
    try {
      if (P.localStorage) P.localStorage.setItem(NPC_AVATAR_KEY, JSON.stringify({ version: 1, items }));
    } catch (err) {
      return { ok: false, code: 'AVATAR_CLEAR_STORAGE_ERR', error: (err && err.message) || '写入本地存储失败。' };
    }
    try { if (window !== P && window.localStorage) window.localStorage.setItem(NPC_AVATAR_KEY, JSON.stringify({ version: 1, items })); } catch (_) {}
    emitNpcAvatarUpdated(nm, 'clear');
    return { ok: true };
  }

  const npcAvState = {
    open: false,
    name: '',
    triggerEl: null,
    urlInput: '',
    previewSrc: '',
    pendingVal: '',
    pendingKind: '',
    existingCustom: '',
    isOfficial: false,
    overrideConfirmed: false,
    busy: false,
    busyText: '',
    statusMsg: '',
    statusKind: '',
    reqId: 0
  };

  function getDefaultNpcPreviewUrl(name) {
    const nm = normalizeNpcName(name);
    if (!nm) return '';
    try {
      if (P && P.ChordDiff && typeof P.ChordDiff.url === 'function') {
        const r = P.ChordDiff.url(nm, '微笑') || {};
        const cand = r.fallback || r.primary || '';
        if (isSafeAvatarSrc(cand)) return cand;
      }
    } catch (_) {}
    return '';
  }

  function ensureNpcAvatarModalEl() {
    ensureStyleMounted();
    let el = doc.getElementById(NPC_AVATAR_MODAL_ID);
    if (!el) {
      el = doc.createElement('div');
      el.id = NPC_AVATAR_MODAL_ID;
      el.className = 'nj-nav-backdrop nj-hidden';
      el.setAttribute('role', 'dialog');
      el.setAttribute('aria-modal', 'true');
      el.setAttribute('aria-labelledby', 'nj-nav-title');
      el.addEventListener('error', (ev) => {
        const img = ev && ev.target;
        if (img && img.tagName === 'IMG') img.style.display = 'none';
      }, true);
      el.addEventListener('click', (ev) => {
        if (ev.target === el) { closeNpcAvatarModal(); return; }
        const btn = ev.target && ev.target.closest ? ev.target.closest('[data-nj-nav]') : null;
        if (!btn || btn.disabled) return;
        const act = btn.getAttribute('data-nj-nav');
        if (act === 'close') { closeNpcAvatarModal(); return; }
        if (act === 'probe-url') { runNpcAvatarUrlProbe(); return; }
        if (act === 'pick-file') {
          const fi = el.querySelector('[data-nj-nav-file="1"]');
          if (fi && !npcAvState.busy) fi.click();
          return;
        }
        if (act === 'save') { commitNpcAvatarModalSave(); return; }
        if (act === 'clear') { commitNpcAvatarModalClear(); return; }
      });
      el.addEventListener('input', (ev) => {
        const t = ev && ev.target;
        if (t && t.getAttribute && t.getAttribute('data-nj-nav-url') === '1') {
          npcAvState.urlInput = String(t.value || '');
        }
      });
      el.addEventListener('change', (ev) => {
        const t = ev && ev.target;
        if (!t || !t.getAttribute) return;
        if (t.getAttribute('data-nj-nav') === 'confirm-override') {
          npcAvState.overrideConfirmed = Boolean(t.checked);
          renderNpcAvatarModal();
          return;
        }
        if (t.getAttribute('data-nj-nav-file') === '1') {
          const f = t.files && t.files[0];
          try { t.value = ''; } catch (_) {}
          if (f) runNpcAvatarFilePick(f);
        }
      });
    }
    const mountRoot = doc.body || doc.documentElement;
    if (el.parentNode !== mountRoot) mountRoot.appendChild(el);
    return el;
  }

  function renderNpcAvatarModal() {
    if (_campCleaned) return;
    const el = ensureNpcAvatarModalEl();
    if (!npcAvState.open) {
      el.classList.add('nj-hidden');
      return;
    }
    el.classList.remove('nj-hidden');
    syncOverlayViewport(el);
    const needWarn = Boolean(npcAvState.isOfficial || npcAvState.existingCustom);
    const canSave = !npcAvState.busy && Boolean(npcAvState.pendingVal) && (!needWarn || npcAvState.overrideConfirmed);
    const canClear = !npcAvState.busy && Boolean(npcAvState.existingCustom);
    const disAttr = npcAvState.busy ? ' disabled' : '';
    const previewUrl = isSafeAvatarSrc(npcAvState.previewSrc) ? npcAvState.previewSrc : '';
    const badgeTxt = npcAvState.pendingVal
      ? '待保存预览'
      : (npcAvState.existingCustom ? '自定义头像已生效' : (npcAvState.isOfficial ? '官方默认立绘' : '未设自定义头像'));
    const warnLines = [];
    if (npcAvState.isOfficial) warnLines.push('⚠️ 「' + esc(npcAvState.name) + '」为官方原卡内置角色，保存后将全局覆写状态栏、气泡与小手机中的立绘显示（随时可一键还原默认）。');
    if (npcAvState.existingCustom) warnLines.push('⚠️ 「' + esc(npcAvState.name) + '」已有自定义头像，保存将覆盖当前自定义条目。');
    const msgText = npcAvState.busy ? (npcAvState.busyText || '处理中，请稍候…') : npcAvState.statusMsg;
    const msgCls = npcAvState.busy ? 'nj-nav-msg' : ('nj-nav-msg' + (npcAvState.statusKind ? (' is-' + npcAvState.statusKind) : ''));
    el.innerHTML =
      '<div class="nj-nav-dialog" data-nj-nav-dialog="1">' +
        '<div class="nj-nav-hd"><span id="nj-nav-title">📷 自定义头像 · ' + esc(npcAvState.name) + '</span><button type="button" class="nj-btn xs" data-nj-nav="close" aria-label="关闭弹窗">×</button></div>' +
        '<div class="nj-nav-preview-row">' +
          '<div class="nj-nav-thumb">' +
            '<span class="nj-nav-thumb-ch">' + esc(npcAvState.name.charAt(0) || '?') + '</span>' +
            (previewUrl ? ('<img src="' + esc(previewUrl) + '" alt="' + esc(npcAvState.name) + '">') : '') +
          '</div>' +
          '<div class="nj-nav-meta">' +
            '<div><b>' + esc(npcAvState.name) + '</b> <span class="nj-badge">' + esc(badgeTxt) + '</span></div>' +
            '<div class="nj-muted" style="font-size:11.5px">支持 https 外链（7 秒预检）或本地选图（自动压缩 ≤256px / ≤32KiB，禁 SVG）。</div>' +
          '</div>' +
        '</div>' +
        (needWarn ? (
          '<div class="nj-nav-warn" role="alert">' +
            warnLines.map(ln => '<div>' + ln + '</div>').join('') +
            '<label class="nj-nav-warn-chk"><input type="checkbox" data-nj-nav="confirm-override"' + (npcAvState.overrideConfirmed ? ' checked' : '') + disAttr + '><span>我已了解并确认覆写此角色头像</span></label>' +
          '</div>'
        ) : '') +
        '<div class="nj-nav-field">' +
          '<label class="nj-nav-field-lbl" for="njNavUrlInput">方式一：粘贴外链图片 URL</label>' +
          '<div class="nj-nav-url-row">' +
            '<input id="njNavUrlInput" type="url" data-nj-nav-url="1" value="' + esc(npcAvState.urlInput) + '" placeholder="https://example.com/avatar.webp"' + disAttr + '>' +
            '<button type="button" class="nj-btn xs" data-nj-nav="probe-url"' + disAttr + '>🔍 预检预览</button>' +
          '</div>' +
        '</div>' +
        '<div class="nj-nav-field">' +
          '<span class="nj-nav-field-lbl">方式二：上传本地图片</span>' +
          '<div>' +
            '<input type="file" accept="image/png,image/jpeg,image/webp,image/gif" data-nj-nav-file="1" style="display:none"' + disAttr + '>' +
            '<button type="button" class="nj-btn xs" data-nj-nav="pick-file"' + disAttr + '>📁 选择本地图片（≤10MB，自动压缩）</button>' +
          '</div>' +
        '</div>' +
        (msgText ? ('<div class="' + msgCls + '" role="status">' + esc(msgText) + '</div>') : '') +
        '<div class="nj-nav-acts">' +
          '<button type="button" class="nj-btn xs" data-nj-nav="clear"' + (canClear ? '' : ' disabled') + '>↩ 清除还原默认</button>' +
          '<button type="button" class="nj-btn xs" data-nj-nav="close">关闭</button>' +
          '<button type="button" class="nj-btn xs primary" data-nj-nav="save"' + (canSave ? '' : ' disabled') + '>💾 保存生效</button>' +
        '</div>' +
      '</div>';
  }

  function runNpcAvatarUrlProbe() {
    const raw = String(npcAvState.urlInput || '').trim();
    if (!raw) {
      npcAvState.statusKind = 'err';
      npcAvState.statusMsg = '请先输入 https:// 图片外链地址。';
      renderNpcAvatarModal();
      return;
    }
    if (!/^https?:\/\//i.test(raw) || /\.svg(?:[?#]|$)/i.test(raw)) {
      npcAvState.statusKind = 'err';
      npcAvState.statusMsg = '仅支持 http(s):// 光栅图片链接（禁止 SVG 与脚本协议）。';
      renderNpcAvatarModal();
      return;
    }
    const ImgCtor = (P && typeof P.Image === 'function') ? P.Image : (typeof Image === 'function' ? Image : null);
    if (!ImgCtor) {
      npcAvState.statusKind = 'err';
      npcAvState.statusMsg = '当前环境不支持图片预检。';
      renderNpcAvatarModal();
      return;
    }
    const myReq = ++npcAvState.reqId;
    npcAvState.busy = true;
    npcAvState.busyText = '正在预检外链图片（最多 7 秒）…';
    npcAvState.pendingVal = '';
    npcAvState.pendingKind = '';
    renderNpcAvatarModal();
    let done = false;
    const img = new ImgCtor();
    const tid = setTimeout(() => {
      if (done) return;
      done = true;
      try { img.onload = null; img.onerror = null; img.src = ''; } catch (_) {}
      if (myReq !== npcAvState.reqId || !npcAvState.open) return;
      npcAvState.busy = false;
      npcAvState.busyText = '';
      npcAvState.statusKind = 'err';
      npcAvState.statusMsg = '外链加载超时（7 秒），请检查链接可访问性或改用本地上传。';
      renderNpcAvatarModal();
    }, NPC_AVATAR_PROBE_TIMEOUT_MS);
    img.onload = () => {
      if (done) return;
      done = true;
      clearTimeout(tid);
      if (myReq !== npcAvState.reqId || !npcAvState.open) return;
      npcAvState.busy = false;
      npcAvState.busyText = '';
      npcAvState.pendingVal = raw;
      npcAvState.pendingKind = 'url';
      npcAvState.previewSrc = raw;
      npcAvState.statusKind = 'ok';
      npcAvState.statusMsg = '外链预检通过，点击「保存生效」即可应用。';
      renderNpcAvatarModal();
    };
    img.onerror = () => {
      if (done) return;
      done = true;
      clearTimeout(tid);
      if (myReq !== npcAvState.reqId || !npcAvState.open) return;
      npcAvState.busy = false;
      npcAvState.busyText = '';
      npcAvState.statusKind = 'err';
      npcAvState.statusMsg = '外链无法加载（可能 404/防盗链/格式不支持），请更换链接或改用本地上传。';
      renderNpcAvatarModal();
    };
    img.referrerPolicy = 'no-referrer';
    img.src = raw;
  }

  function runNpcAvatarFilePick(file) {
    const myReq = ++npcAvState.reqId;
    npcAvState.busy = true;
    npcAvState.busyText = '正在压缩本地图片（≤256px / ≤32KiB）…';
    npcAvState.pendingVal = '';
    npcAvState.pendingKind = '';
    renderNpcAvatarModal();
    compressAvatarFileUnified(file, { maxSide: 256, maxBytes: NPC_AVATAR_MAX_BYTES }, res => {
      if (myReq !== npcAvState.reqId || !npcAvState.open) return;
      npcAvState.busy = false;
      npcAvState.busyText = '';
      if (res && res.ok && res.dataUrl) {
        npcAvState.pendingVal = res.dataUrl;
        npcAvState.pendingKind = 'file';
        npcAvState.previewSrc = res.dataUrl;
        const kb = Math.round(((res.bytes || utf8ByteLength(res.dataUrl)) / 1024) * 10) / 10;
        npcAvState.statusKind = 'ok';
        npcAvState.statusMsg = '压缩完成（' + kb + ' KiB），点击「保存生效」即可应用。';
      } else {
        npcAvState.statusKind = 'err';
        npcAvState.statusMsg = (res && res.error) || '图片处理失败，请更换常见 JPG/PNG/WebP 图片重试。';
      }
      renderNpcAvatarModal();
    });
  }

  function commitNpcAvatarModalSave() {
    if (npcAvState.busy || !npcAvState.pendingVal) return;
    const needWarn = Boolean(npcAvState.isOfficial || npcAvState.existingCustom);
    if (needWarn && !npcAvState.overrideConfirmed) {
      npcAvState.statusKind = 'warn';
      npcAvState.statusMsg = '请先勾选上方黄框中的确认覆写选项。';
      renderNpcAvatarModal();
      return;
    }
    const res = saveNpcAvatarValue(npcAvState.name, npcAvState.pendingVal, { allowBuiltinOverride: true });
    if (!res || !res.ok) {
      npcAvState.statusKind = 'err';
      npcAvState.statusMsg = (res && (res.error || res.message || res.code)) || '保存失败，请检查浏览器存储配额。';
      renderNpcAvatarModal();
      return;
    }
    npcAvState.existingCustom = npcAvState.pendingVal;
    npcAvState.previewSrc = npcAvState.pendingVal;
    npcAvState.pendingVal = '';
    npcAvState.pendingKind = '';
    const evList = Array.isArray(res.evicted) ? res.evicted : [];
    if (evList.length) {
      npcAvState.statusKind = 'warn';
      npcAvState.statusMsg = '已保存生效（缓存达到上限，LRU 自动淘汰：' + evList.join('、') + '）。';
    } else {
      npcAvState.statusKind = 'ok';
      npcAvState.statusMsg = '自定义头像已保存并全局生效。';
    }
    renderNpcAvatarModal();
    if (state.open) render();
  }

  function commitNpcAvatarModalClear() {
    if (npcAvState.busy || !npcAvState.existingCustom) return;
    const res = clearNpcAvatarValue(npcAvState.name);
    if (!res || !res.ok) {
      npcAvState.statusKind = 'err';
      npcAvState.statusMsg = (res && (res.error || res.message || res.code)) || '清除失败，请重试。';
      renderNpcAvatarModal();
      return;
    }
    npcAvState.existingCustom = '';
    npcAvState.pendingVal = '';
    npcAvState.pendingKind = '';
    npcAvState.urlInput = '';
    npcAvState.overrideConfirmed = false;
    npcAvState.previewSrc = getDefaultNpcPreviewUrl(npcAvState.name);
    npcAvState.statusKind = 'ok';
    npcAvState.statusMsg = '已清除自定义头像，已还原默认显示。';
    renderNpcAvatarModal();
    if (state.open) render();
  }

  function openNpcAvatarModal(name, triggerEl) {
    if (_campCleaned) return;
    const nm = normalizeNpcName(name);
    if (!nm) return;
    npcAvState.reqId += 1;
    npcAvState.open = true;
    npcAvState.name = nm;
    npcAvState.triggerEl = triggerEl || doc.activeElement || null;
    npcAvState.existingCustom = readNpcAvatarValue(nm);
    npcAvState.isOfficial = isOfficialBuiltinNpc(nm);
    npcAvState.urlInput = /^https?:\/\//i.test(npcAvState.existingCustom) ? npcAvState.existingCustom : '';
    npcAvState.previewSrc = npcAvState.existingCustom || getDefaultNpcPreviewUrl(nm);
    npcAvState.pendingVal = '';
    npcAvState.pendingKind = '';
    npcAvState.overrideConfirmed = false;
    npcAvState.busy = false;
    npcAvState.busyText = '';
    npcAvState.statusMsg = '';
    npcAvState.statusKind = '';
    renderNpcAvatarModal();
    try {
      const inp = doc.getElementById('njNavUrlInput');
      if (inp && typeof inp.focus === 'function') inp.focus();
    } catch (_) {}
  }

  function closeNpcAvatarModal() {
    if (!npcAvState.open) return;
    npcAvState.reqId += 1;
    npcAvState.open = false;
    npcAvState.busy = false;
    const retEl = npcAvState.triggerEl;
    npcAvState.triggerEl = null;
    const el = doc.getElementById(NPC_AVATAR_MODAL_ID);
    if (el) el.classList.add('nj-hidden');
    if (retEl && typeof retEl.focus === 'function') {
      try { if (retEl.isConnected !== false) retEl.focus(); } catch (_) {}
    }
  }

  function onNpcAvKeyDown(ev) {
    if (!npcAvState.open) return;
    if (ev.key === 'Escape') {
      ev.preventDefault();
      closeNpcAvatarModal();
      return;
    }
    if (ev.key === 'Tab') {
      const el = doc.getElementById(NPC_AVATAR_MODAL_ID);
      if (!el) return;
      const focusables = Array.from(el.querySelectorAll('button:not([disabled]), input:not([disabled]):not([type="file"]), [tabindex]:not([tabindex="-1"])'));
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (ev.shiftKey && doc.activeElement === first) { ev.preventDefault(); last.focus(); }
      else if (!ev.shiftKey && doc.activeElement === last) { ev.preventDefault(); first.focus(); }
    }
  }

  function onOpenNpcAvatarEvent(ev) {
    if (_campCleaned) return;
    const d = ev && ev.detail && typeof ev.detail === 'object' ? ev.detail : {};
    const nm = normalizeNpcName(d.name);
    if (nm) {
      try { d.handled = true; } catch (_) {}
      try { if (ev && typeof ev.preventDefault === 'function') ev.preventDefault(); } catch (_) {}
      openNpcAvatarModal(nm, d.triggerEl || null);
    }
  }

  function collectSafeAvatarsForExport() {
    const heroAv = readHeroAvatar();
    const safeHero = (heroAv && isSafeDataImageUrl(heroAv) && utf8ByteLength(heroAv) <= HERO_AVATAR_MAX_BYTES) ? heroAv : '';
    const npcMap = listAllNpcAvatarsSafe();
    const limitedNpc = {};
    let totalBytes = 0;
    Object.keys(npcMap).slice(0, NPC_AVATAR_MAX_COUNT).forEach(k => {
      const v = npcMap[k];
      const b = utf8ByteLength(v);
      if (isSafeAvatarSrc(v) && b <= NPC_AVATAR_MAX_BYTES && totalBytes + b <= NPC_AVATAR_TOTAL_MAX_BYTES) {
        limitedNpc[k] = v;
        totalBytes += b;
      }
    });
    return { heroAvatar: safeHero, npcAvatars: limitedNpc };
  }

  function importAvatarsFromJsonText(rawText) {
    let obj = null;
    try { obj = JSON.parse(String(rawText || '')); } catch (_) {
      notifyExportFeedback('导入失败：JSON 格式无法解析。', true);
      return;
    }
    const avBox = (obj && obj.data && obj.data.avatars && typeof obj.data.avatars === 'object')
      ? obj.data.avatars
      : ((obj && obj.avatars && typeof obj.avatars === 'object') ? obj.avatars : obj);
    if (!avBox || typeof avBox !== 'object') {
      notifyExportFeedback('导入失败：未找到 avatars 数据段。', true);
      return;
    }
    let okHero = 0, okNpc = 0, skipped = 0;
    if (typeof avBox.heroAvatar === 'string' && avBox.heroAvatar.trim()) {
      const hv = avBox.heroAvatar.trim();
      if (isSafeDataImageUrl(hv) && utf8ByteLength(hv) <= HERO_AVATAR_MAX_BYTES && saveHeroAvatar(hv)) okHero = 1;
      else skipped += 1;
    }
    const npcMap = (avBox.npcAvatars && typeof avBox.npcAvatars === 'object') ? avBox.npcAvatars : null;
    if (npcMap) {
      Object.keys(npcMap).slice(0, NPC_AVATAR_MAX_COUNT).forEach(k => {
        const nm = normalizeNpcName(k);
        const v = String(npcMap[k] == null ? '' : npcMap[k]).trim();
        if (!nm || isForbiddenProtoKey(nm) || !isSafeAvatarSrc(v) || utf8ByteLength(v) > NPC_AVATAR_MAX_BYTES) { skipped += 1; return; }
        const res = saveNpcAvatarValue(nm, v, { allowBuiltinOverride: true });
        if (res && res.ok) okNpc += 1;
        else skipped += 1;
      });
    }
    if (!okHero && !okNpc) {
      notifyExportFeedback('未导入任何有效头像（已过滤非法/超限条目 ' + skipped + ' 项）。', true);
    } else {
      notifyExportFeedback('头像导入完成：主角 ' + okHero + ' 项，NPC ' + okNpc + ' 项' + (skipped ? ('（跳过非法/超限 ' + skipped + ' 项）') : '') + '。', false);
    }
  }

  function setWaStar(key, info, toggle) {
    const k = String(key || '').trim();
    if (!k) return false;
    const map = loadWaStars();
    if (toggle && map[k]) {
      delete map[k];
      saveWaStars(map);
      return false;
    }
    map[k] = Object.assign({ title: k, dist: '', kind: '世界活化', ts: Date.now() }, info || {});
    saveWaStars(map);
    return true;
  }

  function upsertTaskToStat(d, title, opts) {
    const t = String(title || '').trim();
    if (!t || !d || typeof d !== 'object') return false;
    d['任务'] = (d['任务'] && typeof d['任务'] === 'object') ? d['任务'] : {};
    const w0 = d['世界'] || {};
    const dateStr = String(un(w0['纪年日期'], '') || '').trim();
    const distStr = String((opts && opts.dist) || un(w0['当前大区'], '') || getDefaultZone()).trim();
    const prev = (d['任务'][t] && typeof d['任务'][t] === 'object') ? d['任务'][t] : {};
    d['任务'][t] = Object.assign({}, prev, {
      状态: '进行中',
      目标与线索: String((opts && opts.clue) || prev['目标与线索'] || '前往现场调查或推进当前进度').trim(),
      大区: distStr,
      接取日: String(prev['接取日'] || dateStr || '今日').trim(),
      来源: String((opts && opts.source) || prev['来源'] || '世界活化').trim()
    });
    return true;
  }

  function resolveBattleState(sd) {
    const w = (sd && sd['世界']) || {}, bt = (sd && sd['战斗']) || {};
    const mode = '交互战盘';
    const st = String(un(bt['状态'] != null ? bt['状态'] : (bt.status || '无'), '无')).trim();
    const isTrialFlag = Boolean(un(bt['沙盒'], false) || un(bt['演武'], false) || bt.isSandboxTrial || /演武|沙盒|试打|试炼/.test(st));
    const isEnded = /^(?:无|未开战|非交战|idle|none|胜利|大胜|完胜|获胜|击败|击破|败北|战败|落败|失败|撤退|脱战|逃离|休战|结束|已结束|完结|已完结|终止|撕卡|演武结束|演武退出|试打结束|试炼结束|victory|win|defeat|retreat|ended|finished|over)$/i.test(st) || /已结束|已完结|胜利|败北|战败|撤退|脱战|撕卡|演武结束|演武退出|试打结束/.test(st);
    const isActSt = !isEnded && !isTrialFlag && (/^(?:进行中|战斗中|交战中|激战中|开战|已开战|遇敌|接敌|迎战|对战中|作战中|active|in_progress|ongoing|battle|combat|fighting|engaged)$/i.test(st) || /进行中|交战中|激战中|战斗中|作战中|已开战/.test(st));
    const dummyRe = /演习木桩|调律演习机兵|演习对手|演武木偶|演武假想敌|沙盒木偶|sandbox_dummy/i;
    let hasEnemies = false;
    const eKeys = ['敌方', '敌人', '对手', 'enemies', 'foes'];
    const hpKeys = ['血量', '生命', '生命值', '当前血量', '耐久', '当前耐久', 'hp', 'HP', 'curHp'];
    for (let ei = 0; ei < eKeys.length && !hasEnemies; ei++) {
      const grp = un(bt[eKeys[ei]], null);
      if (!grp || typeof grp !== 'object') continue;
      const entries = Array.isArray(grp) ? grp.map((v, i) => [String(i), v]) : Object.keys(grp).map(k => [k, grp[k]]);
      for (let ji = 0; ji < entries.length; ji++) {
        const ek = String(entries[ji][0] || '').trim();
        if (/^(?:无|暂无|空|none|null|-|\$meta|__meta)$/i.test(ek) || dummyRe.test(ek)) continue;
        const ev = un(entries[ji][1], null);
        if (!ev || ev === false || typeof ev !== 'object' || Array.isArray(ev)) continue;
        if (ev.isSandboxDummy || ev.isFallbackEnemy) continue;
        const eName = String(un(ev['名称'] != null ? ev['名称'] : (ev['名字'] != null ? ev['名字'] : ev.name), '')).trim();
        if (eName && dummyRe.test(eName)) continue;
        const ks = Object.keys(ev).filter(k => k && k !== '$meta' && k !== '__meta');
        if (!ks.length) continue;
        const est = String(un(ev['状态'] != null ? ev['状态'] : (ev.status != null ? ev.status : ev['伤势']), '')).trim();
        if (est && /^(?:已击败|击败|击破|已阵亡|阵亡|死亡|倒下|战败|退场|撤退|消散|dead|defeated|down|fled|removed)$/i.test(est)) continue;
        let dead = false;
        for (let hi = 0; hi < hpKeys.length; hi++) {
          const hv = un(ev[hpKeys[hi]], null);
          if (hv != null && hv !== '') {
            const hm = /^(-?\d+(?:\.\d+)?)/.exec(String(hv).trim());
            if (hm && Number(hm[1]) <= 0) { dead = true; break; }
          }
        }
        if (!dead) { hasEnemies = true; break; }
      }
    }
    const recObj = (sd && sd['记录']) || {};
    const rProg = un(recObj['肉鸽进度'], null);
    const isRogueActive = Boolean(rProg && typeof rProg === 'object' && un(rProg.active, false));
    const rogueFloor = (rProg && typeof rProg === 'object') ? (Number(un(rProg.floor, 0)) || 0) : 0;
    const rawRelics = un(bt['肉鸽遗物'], null);
    const relicCount = (Array.isArray(rawRelics) ? rawRelics : (rawRelics && typeof rawRelics === 'object' ? (Array.isArray(rawRelics.relics) ? rawRelics.relics : []) : [])).length;
    const round = Number(un(bt['回合'] != null ? bt['回合'] : (bt.round || 0), 0)) || 0;
    const staleLock = !isRogueActive && (isActSt || isTrialFlag) && !hasEnemies && round <= 0;
    const isActFinal = !isEnded && !isTrialFlag && !staleLock && (isActSt || hasEnemies || isRogueActive);
    const localRes = { active: isActFinal, phase: isEnded ? 'ended' : (isActFinal ? 'active' : 'idle'), hasEnemies, staleLock, statusText: st || '无', mode, isRogueActive, rogueFloor, relicCount };
    try {
      if (P.ChordHost && P.ChordHost.battle && typeof P.ChordHost.battle.resolveState === 'function') {
        const hostRes = P.ChordHost.battle.resolveState(sd);
        if (hostRes && typeof hostRes === 'object') {
          if (isTrialFlag) return Object.assign({}, hostRes, { active: false, hasEnemies: false, phase: isEnded ? 'ended' : 'idle', isRogueActive: false, rogueFloor, relicCount });
          if (isRogueActive && !isEnded) return Object.assign({}, hostRes, { active: true, phase: 'active', isRogueActive: true, rogueFloor, relicCount });
          if (!hasEnemies && !isActSt && !isRogueActive) return Object.assign({}, hostRes, { active: false, hasEnemies: false, phase: isEnded ? 'ended' : 'idle', isRogueActive: false, rogueFloor, relicCount });
          return Object.assign({}, hostRes, { isRogueActive, rogueFloor, relicCount });
        }
      }
    } catch (e) {}
    return localRes;
  }

  function isInSafeHub(sd, bStateOpt) {
    const bSt = bStateOpt || resolveBattleState(sd);
    if (bSt && bSt.active) return false;
    const w = (sd && sd['世界']) || {}, b = (sd && sd['背包']) || {}, cr = (sd && sd['回廊']) || {};
    const dist = String(un(w['当前大区'], '') || '').trim();
    const loc = String(un(w['具体地点'], un(w['当前地点'], '')) || '').trim();
    const alertStr = String(un(w['区域警戒'], '平稳') || '').trim();
    const hasTent = Object.keys(b).some(k => /茶室|营帐|露营/.test(k) && Number(un((b[k] || {})['数量'], 1)) > 0);
    if (hasTent) return true;
    if (un(cr['类型'], '无') === '心象' || un(cr['类型'], '无') === '残界' || /虚回廊|心象|残界/.test(dist + loc)) return false;
    if (/学园|宿舍|活动室|公会|驻点|工坊|茶室|家|屋敷|宅邸|府邸|旅店|旅馆|客栈|酒馆|营地|大本营|基地|总部|神社|寺|道场|诊所|医馆|城镇|小镇|村庄|街|院|馆|堂|居|楼|阁|亭|城|站|港/.test(dist + loc)) return true;
    const isWildDanger = /荒野|废墟|深渊|迷宫|地牢|战区|前线|战场|裂隙|巢穴|禁区|灾区/.test(dist + loc) || /封锁|戒严|危急|交战|警报/.test(alertStr);
    const isCustomZone = Boolean(un(w['世界观隔离'], false)) || (!!dist && !WorldAliveCore.detectRegion(dist));
    if (isCustomZone && !isWildDanger) return true;
    return !isWildDanger && Boolean(dist || loc);
  }

  function waRiskRewardHint(stageStr, isUnknown) {
    const s = String(stageStr || '');
    if (/逆流窗/.test(s)) return '放任→局势定型/失控 ｜ 介入→逆转结局+高额功勋';
    if (/爆发/.test(s)) return '放任→物价上涨/余波恶化 ｜ 介入→高额功勋+赏金倍率';
    if (/剑拔弩张/.test(s)) return '放任→冲突爆发 ｜ 介入→平息局势+声望/功勋';
    if (isUnknown) return '放任→暗流发酵 ｜ 探明→抢先占机+揭露真相';
    return '放任→事态升级 ｜ 介入→功勋+赏金/线索回报';
  }

  function normalizeKnownLevel(raw) {
    const s = String(raw == null ? '' : raw).trim();
    if (!s || s === '未知' || /^(E0|L0|C0)$/i.test(s)) return 'E0_UNKNOWN';
    if (/^(听过传闻|风声|传闻|E1|L1|C1)$/i.test(s)) return 'E0_RUMOR';
    if (/^(已知切口|初探|知情|线索)$/i.test(s)) return 'E1';
    if (/^(获知全貌|深查|已揭晓|真相|E2|E3|L2|L3|C2|C3)$/i.test(s)) return 'E2';
    return 'E1';
  }
  function getSafeEventTitle(obj, fallbackKey, distStr) {
    const o = (obj && typeof obj === 'object') ? obj : {};
    const lvl = normalizeKnownLevel(un(o['已知'], ''));
    if (lvl === 'E0_UNKNOWN') return (distStr || '当前区域') + ' · 模糊动向';
    const pub = String(un(o['公开名目'], '') || un(o['公开标题'], '') || un(o['公开名称'], '') || un(o['标题'], '') || '').trim();
    const chosen = pub || String(fallbackKey || '').trim() || ((distStr || '当前区域') + ' · 动态');
    return sanitizeCalText(chosen) || ((distStr || '当前区域') + ' · 动态');
  }
  function isChainVisibleE2(ch, sd) {
    if (!ch || typeof ch !== 'object') return false;
    const lvl = normalizeKnownLevel(un(ch['已知'], ''));
    if (lvl === 'E2') return true;
    const stg = String(un(ch['阶段'], '') || un(ch['状态'], '') || '').trim();
    if (/爆发|逆流窗|改写窗/.test(stg)) return true;
    const relKey = String(un(ch['关联事件'], '') || un(ch['事件'], '') || '').trim();
    if (relKey && sd && sd['事件'] && sd['事件'][relKey]) {
      const rel = sd['事件'][relKey];
      const rLvl = normalizeKnownLevel(un(rel['已知'], ''));
      const rStg = String(un(rel['阶段'], '') || '').trim();
      if (rLvl === 'E2' || /爆发|逆流窗|改写窗/.test(rStg)) return true;
    }
    return false;
  }
  function makeCalMemId(kind, id) {
    try {
      if (CAL_CORE && typeof CAL_CORE.makeMemId === 'function') return CAL_CORE.makeMemId(kind, id);
    } catch (e) {}
    return 'cal:' + String(kind || 'ev') + ':' + String(id || '').trim();
  }
  function computeNextDayStr(curDateStr, offsetDays, calCfg) {
    const step = Number.isFinite(Number(offsetDays)) && Number(offsetDays) > 0 ? Math.floor(Number(offsetDays)) : 1;
    const baseStr = String(curDateStr || '').trim();
    try {
      if (baseStr && CAL_CORE && typeof CAL_CORE.addCalDays === 'function') {
        const added = CAL_CORE.addCalDays(baseStr, step, calCfg);
        if (added && String(added).trim() && String(added).trim() !== baseStr) return String(added).trim();
      }
      if (baseStr) {
        const days = buildCalWeekDays(baseStr, 0, calCfg);
        const hit = days.find(d => d && d.offset === step);
        if (hit && hit.dateStr && String(hit.dateStr).trim() !== baseStr) return String(hit.dateStr).trim();
      }
    } catch (e) {}
    const m = baseStr.match(/^(.*?)(\d+)(日|天)?$/);
    if (m) return m[1] + String(Number(m[2]) + step) + (m[3] || '');
    return '';
  }
  function writeCalAttitudeToMvu(memId, evKey, nodeId, attitude, extra) {
    const att = String(attitude || '').trim();
    const postUntil = String((extra && extra.postponeUntil) || '').trim();
    const isClosedAtt = /^(婉拒|旁观|已委托|已处理)$/.test(att);
    return writeLatestStat(d => {
      let touched = false;
      if (d['世界'] && Array.isArray(d['世界']['日历节点'])) {
        d['世界']['日历节点'].forEach(nd => {
          if (!nd || typeof nd !== 'object') return;
          const nid = String(un(nd['id'], '') || un(nd['公开名目'], '') || un(nd['标题'], '')).trim();
          const nMem = String(un(nd['memId'], '') || makeCalMemId('node', nid)).trim();
          if ((memId && nMem === memId) || (nodeId && nid === nodeId)) {
            nd['玩家态度'] = att;
            if (postUntil) nd['延期至'] = postUntil;
            else if (att !== '延后') nd['延期至'] = '';
            touched = true;
          }
        });
      }
      if (evKey && d['事件'] && d['事件'][evKey] && typeof d['事件'][evKey] === 'object') {
        d['事件'][evKey]['玩家态度'] = att;
        if (isClosedAtt) d['事件'][evKey]['玩家处理'] = att;
        else if (!att) d['事件'][evKey]['玩家处理'] = '';
        if (postUntil) d['事件'][evKey]['延期至'] = postUntil;
        touched = true;
      }
      if (d['终端'] && Array.isArray(d['终端']['待处理邀约']) && memId) {
        d['终端']['待处理邀约'].forEach(iv => {
          if (!iv || typeof iv !== 'object') return;
          if (String(iv['memId'] || '').trim() === memId) {
            iv['已读'] = true;
            if (att === '已切入') iv['状态'] = '已赴约';
            else if (att === '婉拒' || att === '旁观' || att === '延后' || att === '已委托') iv['状态'] = att;
            if (postUntil) iv['延后至日'] = postUntil;
            touched = true;
          }
        });
      }
      if (!d['记录'] || typeof d['记录'] !== 'object') d['记录'] = {};
      if (!Array.isArray(d['记录']['日历已处理'])) d['记录']['日历已处理'] = [];
      if (memId) {
        const idx = d['记录']['日历已处理'].indexOf(memId);
        if (isClosedAtt && idx < 0) { d['记录']['日历已处理'].push(memId); touched = true; }
        else if (!isClosedAtt && idx >= 0) { d['记录']['日历已处理'].splice(idx, 1); touched = true; }
      }
      return touched || true;
    }, (att ? ('日历标记「' + att + '」') : '恢复日历项'));
  }

  const state = {
    open: false,
    tab: 'camp',
    liteTempCalendar: false,
    worldSub: 'pulse',
    rosterAllOpen: false,
    rosterQuery: '',
    rosterPage: 1,
    settingsOpen: false,
    fullscreen: false,
    guideOpen: null,
    ascSelTag: '扩域',
    ascSelMoveIdx: 0,
    ascFuseKeys: [],
    ascFuseNote: '',
    skillFixOpen: false,
    skillFixChar: '',
    skillFixKey: '',
    skillFixMode: '修正',
    skillFixExtraKeys: [],
    skillFixReq: '',
    skillFixMsg: '',
    manualSkillOpen: false,
    manualSkillChar: '',
    manualSkillTarget: '__SELF__',
    manualTplDraft: null,
    manualTplDelConfirm: false,
    manualSkillMode: 'edit',
    manualSkillIdx: -1,
    manualSkillDraft: null,
    manualSkillMsg: '',
    manualSkillDelConfirm: false,
    exportOpen: false,
    exportCats: { skills: true, equipment: true, traitsJobs: true, team: true, preferences: true, avatars: false },
    exportSkillScope: '__ALL__',
    exportMsg: '',
    exportMsgWarn: false,
    bagCat: '全部',
    bagTargets: {},
    dropPend: '',
    enrollPend: '',
    previewBone: '',
    inspectReg: '',
    sessionOps: [],
    dossierText: '',
    enrolledNames: {},
    dossierLoaded: false,
    campTraitKey: '',
    campMoveKey: '',
    calFocusId: '',
    calView: 'week',
    calWeekOffset: 0,
    calSelectedOffset: 0
  };
  const WEEKDAY_CN = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
  function parseWeekdayIdxFromStr(dateStr) {
    const s = String(dateStr || '');
    const m = /(?:星期|周)([一二三四五六日天])/.exec(s);
    if (!m) return -1;
    const map = { '一': 0, '二': 1, '三': 2, '四': 3, '五': 4, '六': 5, '日': 6, '天': 6 };
    return map[m[1]] != null ? map[m[1]] : -1;
  }
  function buildCalWeekDays(curDateStr, weekOffset, calCfg) {
    const baseStr = String(curDateStr || '').trim();
    const wOff = Math.trunc(Number(weekOffset) || 0);
    const curInfo = CAL_CORE.parseCalInfo(baseStr, null, calCfg);
    const wdIdx = parseWeekdayIdxFromStr(baseStr);
    const startDelta = (wdIdx >= 0 ? -wdIdx : -1) + wOff * 7;
    const days = [];
    for (let i = 0; i < 7; i++) {
      const off = startDelta + i;
      const dStr = baseStr ? (CAL_CORE.addCalDays(baseStr, off, calCfg) || baseStr) : '';
      const dInfo = dStr ? CAL_CORE.parseCalInfo(dStr, curInfo, calCfg) : null;
      let shortDay = String(i + 1);
      let shortMonth = '';
      if (dInfo && dInfo.scale === 'ymd') {
        shortDay = String(dInfo.d);
        shortMonth = dInfo.m + '月';
      } else if (dInfo && dInfo.scale === 'day') {
        shortDay = 'D' + dInfo.day;
        shortMonth = '第' + dInfo.day + '天';
      } else if (off === 0) {
        shortDay = '今';
      }
      const wdLabel = wdIdx >= 0 ? WEEKDAY_CN[i] : '';
      let relLabel = wdLabel || (off > 0 ? ('T+' + off) : ('T' + off));
      if (off === 0) relLabel = wdLabel ? (wdLabel + '·今') : '今日';
      else if (off === -1 && !wdLabel) relLabel = '昨日';
      else if (off === 1 && !wdLabel) relLabel = '明天';
      else if (off === 2 && !wdLabel) relLabel = '后天';
      days.push({
        index: i,
        offset: off,
        dateStr: dStr,
        shortDay,
        shortMonth,
        wdLabel,
        relLabel,
        isToday: off === 0,
        isPast: off < 0,
        items: []
      });
    }
    return days;
  }
  function projectItemsToWeek(days, schedEntries, promEntries, unifiedEvents, curDateStr, calCfg) {
    if (!Array.isArray(days) || !days.length) return { days: days || [], weekItemCount: 0, undatedScheds: [] };
    let weekItemCount = 0;
    const undatedScheds = [];
    const matchDay = (dtStr, repStr, item) => {
      let matched = false;
      if (!dtStr) return false;
      for (let i = 0; i < days.length; i++) {
        const d = days[i];
        if (!d.dateStr) continue;
        const diff = CAL_CORE.diffCalDays(dtStr, d.dateStr, calCfg, repStr);
        if (diff === 0) {
          d.items.push(item);
          weekItemCount++;
          matched = true;
        }
      }
      return matched;
    };
    (schedEntries || []).forEach(se => {
      if (!se.date) {
        undatedScheds.push(se);
        return;
      }
      matchDay(se.date, se.repeat, se);
    });
    (promEntries || []).forEach(pe => {
      matchDay(pe.date, '', pe);
    });
    (unifiedEvents || []).forEach(ev => {
      if (!ev.date) return;
      matchDay(ev.date, ev.repeat, ev);
    });
    days.forEach(d => {
      d.items.sort((a, b) => {
        if (Boolean(a.isDone) !== Boolean(b.isDone)) return a.isDone ? 1 : -1;
        if (Boolean(a.isPinned) !== Boolean(b.isPinned)) return a.isPinned ? -1 : 1;
        const pri = { near: 0, sched: 1, prom: 2, far: 3 };
        return (pri[a.kind] != null ? pri[a.kind] : 9) - (pri[b.kind] != null ? pri[b.kind] : 9);
      });
    });
    return { days, weekItemCount, undatedScheds };
  }
  if (HOST && typeof HOST === 'object') {
    HOST.campCalendar = { buildWeekDays: buildCalWeekDays, projectItemsToWeek };
  }
  const UI_MODE_KEY = 'nj_camp_ui_mode_v1';
  function loadCampUiMode() {
    try {
      const v = P.localStorage && (P.localStorage.getItem(UI_MODE_KEY) || P.localStorage.getItem('nj_ui_mode'));
      return v === 'full' ? 'full' : 'lite';
    } catch (e) { return 'lite'; }
  }
  function saveCampUiMode(mode) {
    const m = mode === 'full' ? 'full' : 'lite';
    try {
      if (P.localStorage) {
        P.localStorage.setItem(UI_MODE_KEY, m);
        P.localStorage.setItem('nj_ui_mode', m);
      }
    } catch (e) {}
    return m;
  }
  const GUIDE_DISMISSED_KEY = 'nj_camp_guide_dismissed_v1';
  function isGuideDismissed() {
    try { return P.localStorage && P.localStorage.getItem(GUIDE_DISMISSED_KEY) === '1'; } catch (e) { return false; }
  }
  function setGuideDismissed(v) {
    try { if (P.localStorage) P.localStorage.setItem(GUIDE_DISMISSED_KEY, v ? '1' : '0'); } catch (e) {}
  }
  const CAMP_GUIDE_CARDS = [
    { id: 'camp', tab: 'camp', title: '🏕️ 营地与小队', desc: '安排出战与后勤、管理子技能组与升格铭刻，点「✨ 拼好效」换特效。' },
    { id: 'bag', tab: 'bag', title: '🎒 行囊与工坊', desc: '平时吃药补状态、给随身武器镶嵌升级与工坊锻造。' },
    { id: 'world', tab: 'world', title: '🧭 星图与脉搏', desc: '查各地传闻与委托，遇到卡死或异常状态可一键救场重置。' },
    { id: 'calendar', tab: 'calendar', title: '📅 独立周历', desc: '整页呈现本周要事、同伴约定与重要事件倒计时。' },
    { id: 'archive', tab: 'archive', title: '📖 博物与回忆', desc: '翻查在册同伴图鉴、特质说明与过往剧情回忆。' },
    { id: 'memory', tab: 'memory', title: '📌 记忆透视', desc: '置顶关键约定或剧情伏笔，长线游玩不怕遗漏。' }
  ];
  function registerGuideCard(def) {
    if (!def || typeof def !== 'object') return false;
    const id = String(def.id || '').trim();
    const title = String(def.title || '').trim();
    if (!id || !title) return false;
    const entry = { id, tab: String(def.tab || '').trim(), title, desc: String(def.desc || '').trim() };
    const idx = CAMP_GUIDE_CARDS.findIndex(x => x && x.id === id);
    if (idx >= 0) CAMP_GUIDE_CARDS[idx] = entry;
    else CAMP_GUIDE_CARDS.push(entry);
    return true;
  }
  function unregisterGuideCard(id) {
    const k = String(id || '').trim();
    if (!k || /^(camp|bag|world|calendar|archive|memory)$/.test(k)) return false;
    const idx = CAMP_GUIDE_CARDS.findIndex(x => x && x.id === k);
    if (idx < 0) return false;
    CAMP_GUIDE_CARDS.splice(idx, 1);
    return true;
  }
  const CAMP_GUIDE_API = { registerGuideCard, unregisterGuideCard, listGuideCards: () => CAMP_GUIDE_CARDS.slice() };
  if (HOST && typeof HOST === 'object') { HOST.campGuide = CAMP_GUIDE_API; }
  P.ChordCampGuide = CAMP_GUIDE_API;
  const INSC_GLOSSARY = {
    '扩域': '【扩域】单目标招式变为群体/范围打击，或扩大场域覆盖半径。',
    '减负': '【减负】降低该招式的谐能消耗或冷却回合，更易频繁施放。',
    '去限': '【去限】解除每场限用次数、血量门槛或特定前置条件。',
    '融技': '【融技】把另一段机制或副效果并入本招，一招打出双重收益。',
    '权能': '【权能】附加改写规则级特效（如无视免伤、强制打断或锁血）。'
  };
  const CAMP_GLOSSARY = {
    '阶位': '角色实力与位格等级（如三阶→五阶），决定封印槽上限与可承接的高阶挑战。',
    '谐能': '战斗中的行动能量（类似蓝量），低费引子命中可回能，高费大招消耗谐能。',
    '升格': '突破阶位或封印空招槽获得的珍稀点数，用于给老招铭刻词条或强化特质。',
    '铭刻': '消耗 1 点升格，为已有招式永久烙印词条（不覆盖原效果）。',
    '嫁接': '向好感 ≥50 或缔结共鸣契的同伴偷师，给你的招式附加风味联动词条。',
    '后勤外包': '在安全据点把好感 ≥60 的待命同伴派去后勤（限 2 位），稳定提供被动红利。',
    '共鸣契': '与同伴缔结的深度灵魂契约，可解锁招式嫁接与更紧密的剧情联动。',
    '因果链': '你介入事件或做出抉择后串联起的跨回合伏笔（第 1~3 环），可顺藤追查。',
    '世界活化': '随时间自主推进的各地事件动态，可先打听风声再决定是否介入。',
    '机制槽': '血条下方常驻的专属资源/层数/延时炸弹与冷却胶囊，战斗中自动计算并在需要时自动补给。',
    '子技能组': '把多段变招收纳在同一个招式槽位内，战斗中点开轮盘即可自由切换释放（受每回合切换次数限制）。',
    '领域': '覆盖战盘特定范围的持续场域或相位阵，可为友方提供增益、削弱敌人或改变地形联动。',
    '破防': '打空敌方架势点即可触发破防：强行打断蓄力大招、使目标陷入易伤，并额外返还我方 +1 AP 追击。'
  };
  function gl(term, label) {
    const tip = CAMP_GLOSSARY[term];
    if (!tip) return esc(label || term);
    return '<span class="nj-glossary" tabindex="0" data-nj-gloss="' + esc(term) + '">' + esc(label || term) + '<span class="nj-gloss-pop" role="tooltip">' + esc(tip) + '</span></span>';
  };
  const MOVE_STAGE_HINTS = {
    '引子': '0费 · 常态攻击/防御/位移，命中回 1 谐能',
    '间奏': '1费 · 打断蓄力、侦察弱点、援护拆火',
    '变奏': '1~2费 · 规则奇术、换位、强力状态干涉',
    '回旋': '2费 · 连段循环、攻守一体、连携返能',
    '赋格': '2~3费 · 展开相位场域或持续压制敌阵',
    '华彩': '3费 · 破格炫技奥义，穿透防线并无视遮蔽',
    '狂想': '3~4费 · 理智/失谐博弈与高风险场域异变',
    '交响': '4费 · 覆盖至多 3 名目标，强行扭转战局',
    '安魂': '4~5费 · 灾厄级穿透重创或封锁首领行动',
    '终章': '5~6费 · 顶阶定调权能，直接改写本场核心规则',
    '合奏': '合奏技 · 与任意存活队友均可连奏'
  };
  function parseCampTrait(raw, kind) {
    const s = String(raw || '').trim();
    const m = /^\[(Ⅰ|Ⅱ|Ⅲ|Ⅳ|Ⅴ)\]\s*([\s\S]+)$/.exec(s);
    const tr = m ? m[1] : (kind === 'race' ? '血' : 'Ⅰ');
    const segs = (m ? m[2] : s).split(/[｜|]/).map(x => x.trim()).filter(Boolean);
    let battle = '', life = '', contract = '', perm = '', echo = '', surface = '', shadow = '', trigger = '', notes = [];
    segs.slice(1).forEach(seg => {
      if (seg.indexOf('【战】') >= 0) {
        const bm = /【战】([\s\S]*?)(?=【生】|$)/.exec(seg); if (bm && bm[1].trim()) battle = bm[1].trim();
        const lm = /【生】([\s\S]*)$/.exec(seg); if (lm && lm[1].trim()) life = lm[1].trim();
      } else if (seg.indexOf('【生】') >= 0) life = seg.replace(/^【生】\s*/, '').trim();
      else if (seg.indexOf('权限[') === 0) perm = seg.replace(/^权限\[|\]$/g, '').trim();
      else if (seg.indexOf('回响[') === 0 || seg.indexOf('惯性[') === 0) echo = seg.replace(/^(?:回响|惯性)\[|\]$/g, '').trim();
      else if (seg.indexOf('表相[') === 0) surface = seg.replace(/^表相\[|\]$/g, '').trim();
      else if (seg.indexOf('里相[') === 0) shadow = seg.replace(/^里相\[|\]$/g, '').trim();
      else if (seg.indexOf('触发[') === 0) trigger = seg.replace(/^触发\[|\]$/g, '').trim();
      else if (seg.indexOf('@') === 0 || seg.indexOf('效果[') === 0 || seg.indexOf('契约') === 0) contract = seg;
      else notes.push(seg);
    });
    return { tr, name: segs[0] || s, battle, life, contract, perm, echo, surface, shadow, trigger, notes };
  }
  const MANUAL_SKILL_PHASES_FALLBACK = ['无相', '炽', '霜', '岚', '岩', '霆', '潮', '灵', '蚀'];
  function getManualSkillPhases() {
    try {
      const ssot = (P && P.ChordPhaseSSOT)
        || (typeof window !== 'undefined' && window.top && window.top.ChordPhaseSSOT)
        || (typeof globalThis !== 'undefined' && globalThis.ChordPhaseSSOT)
        || null;
      if (ssot && typeof ssot.listPhases === 'function') {
        const list = ssot.listPhases();
        if (Array.isArray(list) && list.length) {
          const labels = [];
          list.forEach(it => {
            const zh = String((it && typeof it === 'object' ? (it.zh || it.label || it.name) : it) || '').trim();
            if (zh && labels.indexOf(zh) < 0) labels.push(zh);
          });
          if (labels.length) {
            const neuIdx = labels.indexOf('无相');
            if (neuIdx > 0) { labels.splice(neuIdx, 1); labels.unshift('无相'); }
            return labels;
          }
        }
      }
    } catch (e) {}
    return MANUAL_SKILL_PHASES_FALLBACK;
  }
  function getManualPhaseTokenRe(requirePrefix) {
    const alt = getManualSkillPhases().map(s => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
    return new RegExp('^(?:(?:相位|相性)\\s*[:：]?\\s*)' + (requirePrefix ? '' : '?') + '(' + alt + ')$');
  }
  const SUB_GROUP_LINE_RE = /^([\s\S]+?)\s*[|｜]\s*(?:子技能组|技能组|招式组|子招式|子技能|多形态招式)(?:\s*[（(]?(?:每回合)?限\s*(\d+)\s*次?[）)]?)?\s*(?:[|｜:：])\s*([\s\S]+)$/;
  function splitTopLevelPipes(str) {
    const out = [];
    let cur = '', depth = 0;
    const text = String(str || '');
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (ch === '(' || ch === '（' || ch === '[' || ch === '【' || ch === '{') depth++;
      else if ((ch === ')' || ch === '）' || ch === ']' || ch === '】' || ch === '}') && depth > 0) depth--;
      if ((ch === '|' || ch === '｜') && depth === 0) {
        out.push(cur.trim());
        cur = '';
      } else {
        cur += ch;
      }
    }
    if (cur.trim()) out.push(cur.trim());
    return out.filter(Boolean);
  }
  function extractMoveSuffixTags(str) {
    const tags = [];
    const clean = String(str || '').replace(/\s*[|｜]?\s*(【(?:铭刻|嫁接|特效|vfx)\s*[:：][^】]+】)/gi, (_, g1) => {
      const t = String(g1 || '').trim();
      if (t) tags.push(t);
      return '';
    }).trim();
    return { clean, tags };
  }
  function parseCampMove(mv) {
    if (mv && typeof mv === 'object' && !Array.isArray(mv) && mv.name) {
      const subs = Array.isArray(mv.subSkills) ? mv.subSkills : [];
      const isGrp = Boolean(mv.isSkillGroup || subs.length);
      const subNames = subs.map((x, i) => (typeof x === 'string' ? x.split(/[|｜]/)[0].trim() : String((x && x.name) || ('子招' + (i + 1)))));
      return {
        name: String(mv.name),
        cost: isGrp ? ('子技能组·' + subs.length + '招') : (String(mv.cost != null ? mv.cost : '0') + '谐能'),
        hint: '',
        desc: String(mv.desc || (isGrp ? subNames.join(' / ') : '')),
        inscriptions: Array.isArray(mv.engravings) ? mv.engravings : [],
        grafts: mv.graft ? [String(mv.graft)] : [],
        isGroup: isGrp,
        groupTurnCap: Number(mv.groupTurnCap) || 0,
        subCount: subs.length,
        subNames
      };
    }
    let s = String(mv || '').trim();
    const insc = [];
    s = s.replace(/\s*[｜|]?\s*【铭刻[:：]([^】]+)】/g, (_, g1) => {
      String(g1 || '').split(/[；;,，、]/).forEach(x => { const t = x.trim(); if (t) insc.push(t); });
      return '';
    }).trim();
    const grafts = [];
    s = s.replace(/\s*[｜|]?\s*【嫁接[:：]([^】]+)】/g, (_, g1) => {
      const t = String(g1 || '').trim(); if (t) grafts.push(t);
      return '';
    }).trim();
    const sNoVfx = s.replace(/\s*[｜|]?\s*【(?:特效|vfx)\s*[:：][^】]+】/gi, '').trim();
    const gm = SUB_GROUP_LINE_RE.exec(sNoVfx);
    if (gm) {
      const hdrParts = splitTopLevelPipes(gm[1]);
      const gName = (hdrParts[0] || gm[1]).trim();
      const cap = gm[2] ? Math.max(1, +gm[2]) : 0;
      const subParts = gm[3].split(/\s*(?:\/\/|；；)\s*/).map(x => x.trim()).filter(Boolean);
      const subNames = subParts.map((sp, i) => (splitTopLevelPipes(sp)[0] || ('子招' + (i + 1))));
      return {
        name: gName,
        cost: '子技能组·' + subParts.length + '招',
        hint: cap > 0 ? ('每回合限' + cap + '次') : '',
        desc: (cap > 0 ? ('每回合限 ' + cap + ' 次｜') : '') + subParts.join(' // '),
        inscriptions: insc,
        grafts,
        isGroup: true,
        groupTurnCap: cap,
        subCount: subParts.length,
        subNames
      };
    }
    const v3m = /^(引子|间奏|变奏|回旋|赋格|华彩|狂想|交响|安魂|终章|合奏)\s*[·・]\s*(.+?)\s*[（(]\s*([0-9~～\-]+)\s*(?:费|谐能)?\s*[)）]\s*(?:[:：｜|]\s*([\s\S]*))?$/.exec(sNoVfx);
    if (v3m) return { name: v3m[1] + '·' + v3m[2].trim(), cost: v3m[3] + '谐能', hint: MOVE_STAGE_HINTS[v3m[1]] || '', desc: (v3m[4] || '').trim(), inscriptions: insc, grafts, isGroup: false, groupTurnCap: 0, subCount: 0, subNames: [] };
    const parts = splitTopLevelPipes(sNoVfx), head = parts[0] || sNoVfx;
    const stKey = Object.keys(MOVE_STAGE_HINTS).find(k => head.indexOf(k) === 0) || '';
    const costM = /消耗\s*(\d+(?:\s*[~～\-]\s*\d+)?)/.exec(sNoVfx);
    const cost = costM ? (costM[1].replace(/\s+/g, '') + '谐能') : ((parts[1] && /(?:费|谐能|\d)/.test(parts[1])) ? parts[1] : (stKey === '合奏' ? '合奏' : '0谐能'));
    const desc = parts.slice(1).filter(p => !(costM && /^消耗\s*\d+(?:\s*[~～\-]\s*\d+)?$/.test(p)) && !(!costM && p === cost)).join(' · ');
    return { name: head, cost, hint: MOVE_STAGE_HINTS[stKey] || '', desc, inscriptions: insc, grafts, isGroup: false, groupTurnCap: 0, subCount: 0, subNames: [] };
  }

  function createEmptySubSkill(phase) {
    const phases = getManualSkillPhases();
    return { name: '', phase: phases.indexOf(phase) >= 0 ? phase : '无相', cost: '0', power: '', range: '0-2', body: '', suffixTags: [] };
  }
  function createEmptyManualDraft(defaultPhase) {
    const phases = getManualSkillPhases();
    const ph = phases.indexOf(defaultPhase) >= 0 ? defaultPhase : '无相';
    return {
      name: '', phase: ph, cost: '0', power: '', range: '0-2', body: '',
      isGroup: false, groupLimit: '2', subSkills: [], suffixTags: [],
      rawMode: false, rawText: ''
    };
  }
  function parseSingleMoveToFields(rawStr, fallbackPhase) {
    const phases = getManualSkillPhases();
    const phDef = phases.indexOf(fallbackPhase) >= 0 ? fallbackPhase : '无相';
    const { clean, tags } = extractMoveSuffixTags(rawStr);
    const out = { name: '', phase: phDef, cost: '0', power: '', range: '', body: '', suffixTags: tags };
    if (!clean) return out;
    const toks = splitTopLevelPipes(clean);
    if (toks.length <= 1) {
      const nm = /^(.+?)[（(]\s*(\d+)(?:\s*[-~～–—]\s*(\d+))?\s*(?:费|谐能)?\s*[）)]\s*(?:[:：]\s*([\s\S]*))?$/.exec(clean);
      if (nm) {
        out.name = nm[1].trim();
        out.cost = nm[3] != null ? nm[3] : nm[2];
        out.body = (nm[4] || '').trim();
        return out;
      }
      const cm = /^([^:：]{1,28})\s*[:：]\s*([\s\S]+)$/.exec(clean);
      if (cm) { out.name = cm[1].trim(); out.body = cm[2].trim(); return out; }
      out.name = clean;
      return out;
    }
    let head = toks[0];
    let hasCost = false;
    const rest = [];
    const phaseTokenRe = getManualPhaseTokenRe(false);
    for (let i = 1; i < toks.length; i++) {
      const tk = toks[i];
      let m;
      if ((m = phaseTokenRe.exec(tk))) { out.phase = m[1]; continue; }
      if ((m = /^(?:消耗|谐能|费)\s*[:：]?\s*(\d+)$/.exec(tk)) || (m = /^(\d+)\s*(?:消耗|谐能|费)$/.exec(tk))) { out.cost = m[1]; hasCost = true; continue; }
      if ((m = /^威力\s*[:：]?\s*(.+)$/.exec(tk))) { out.power = m[1].trim(); continue; }
      if ((m = /^(?:射程|范围)\s*[:：]?\s*(.+)$/.exec(tk))) { out.range = m[1].trim().replace(/格$/, ''); continue; }
      rest.push(tk);
    }
    const hc = /[（(]\s*(\d+)(?:\s*[-~～–—]\s*(\d+))?\s*(?:费|谐能)?\s*[）)]\s*$/.exec(head);
    if (hc) {
      if (!hasCost) { out.cost = hc[2] != null ? hc[2] : hc[1]; hasCost = true; }
      head = head.replace(/[（(]\s*\d+(?:\s*[-~～–—]\s*\d+)?\s*(?:费|谐能)?\s*[）)]\s*$/, '').trim();
    }
    if (!hasCost && rest.some(tk => /^(?:消耗资源\s*[:：]?\s*\S+|消耗\s*[:：]?\s*\d+\s*点?\s*[\[\【][^\]\】]+[\]\】]|消耗\s*[:：]?\s*\d+\s+[^\d\s|｜]+|(?:消耗(?:HP|理智|弦币)|耗(?:血|理智|弦币))\s*[:：]?\s*\d+)/i.test(tk))) {
      out.cost = '';
    }
    out.name = head;
    out.body = rest.join(' | ');
    return out;
  }
  function parseMoveToManualDraft(rawVal, fallbackPhase) {
    const phases = getManualSkillPhases();
    const phDef = phases.indexOf(fallbackPhase) >= 0 ? fallbackPhase : '无相';
    if (rawVal && typeof rawVal === 'object' && !Array.isArray(rawVal) && rawVal.name) {
      const subs = Array.isArray(rawVal.subSkills) ? rawVal.subSkills : [];
      const isGrp = Boolean(rawVal.isSkillGroup || subs.length);
      const d = createEmptyManualDraft(rawVal.phase || phDef);
      d.name = String(rawVal.name || '').trim();
      d.phase = phases.indexOf(rawVal.phase) >= 0 ? rawVal.phase : phDef;
      d.cost = rawVal.cost != null ? String(rawVal.cost) : '0';
      d.power = rawVal.power != null ? String(rawVal.power) : '';
      d.range = Array.isArray(rawVal.range) ? (rawVal.range[0] + '-' + rawVal.range[1]) : String(rawVal.range || '');
      d.body = String(rawVal.desc || '').trim();
      d.isGroup = isGrp;
      d.groupLimit = rawVal.groupTurnCap ? String(rawVal.groupTurnCap) : '';
      d.subSkills = isGrp ? subs.map(x => typeof x === 'string' ? parseSingleMoveToFields(x, d.phase) : parseSingleMoveToFields(serializeSingleMoveFields(parseMoveToManualDraft(x, d.phase)), d.phase)) : [];
      d.rawText = serializeManualDraft(d);
      return d;
    }
    const rawStr = typeof rawVal === 'string' ? rawVal.trim() : formatRawSkillVal(rawVal);
    const d = createEmptyManualDraft(phDef);
    d.rawText = rawStr;
    if (!rawStr) return d;
    const gm = SUB_GROUP_LINE_RE.exec(rawStr);
    if (gm) {
      const hdrExt = extractMoveSuffixTags(gm[1]);
      const hdrToks = splitTopLevelPipes(hdrExt.clean);
      d.isGroup = true;
      d.name = (hdrToks[0] || '').trim();
      d.suffixTags = hdrExt.tags;
      d.groupLimit = gm[2] ? String(Math.max(1, +gm[2])) : '';
      const phaseTokenRe = getManualPhaseTokenRe(false);
      const phaseLeadRe = getManualPhaseTokenRe(true);
      for (let i = 1; i < hdrToks.length; i++) {
        const tk = hdrToks[i];
        const mp = phaseTokenRe.exec(tk);
        if (mp) { d.phase = mp[1]; continue; }
        const mc = /^(?:每回合)?限\s*(\d+)\s*次?$/.exec(tk);
        if (mc && !d.groupLimit) { d.groupLimit = mc[1]; continue; }
      }
      let bodyStr = gm[3].trim();
      const grpSharedToks = [];
      while (true) {
        const sepIdx = bodyStr.search(/\s*(?:\/\/|；；)\s*/);
        const headChunk = sepIdx >= 0 ? bodyStr.slice(0, sepIdx) : bodyStr;
        const pipeIdx = headChunk.search(/[|｜]/);
        if (pipeIdx < 0) break;
        const firstTok = headChunk.slice(0, pipeIdx).trim();
        const afterPipe = bodyStr.slice(pipeIdx + 1).trim();
        if (!afterPipe) break;
        const mcLead = /^(?:每回合)?限\s*(\d+)\s*次?$/.exec(firstTok);
        if (mcLead) { d.groupLimit = mcLead[1]; bodyStr = afterPipe; continue; }
        const mpLead = phaseLeadRe.exec(firstTok);
        if (mpLead) { d.phase = mpLead[1]; bodyStr = afterPipe; continue; }
        if (/^(?:射程|范围|消耗|消耗资源|谐能|费|冷却|CD)\s*[:：]?\s*\S+/i.test(firstTok) || /^(?:快速|瞬发|不耗行动|自由行动|确中|必中)$/.test(firstTok)) {
          grpSharedToks.push(firstTok);
          bodyStr = afterPipe;
          continue;
        }
        break;
      }
      const subParts = bodyStr.split(/\s*(?:\/\/|；；)\s*/).map(x => x.trim()).filter(Boolean);
      d.subSkills = subParts.map(sp => {
        let spIn = sp;
        if (grpSharedToks.length) {
          const inh = grpSharedToks.filter(mt => spIn.indexOf(mt) < 0);
          if (inh.length) spIn = spIn + ' | ' + inh.join(' | ');
        }
        return parseSingleMoveToFields(spIn, d.phase);
      });
      if (!d.subSkills.length) d.subSkills.push(createEmptySubSkill(d.phase));
      return d;
    }
    const sf = parseSingleMoveToFields(rawStr, phDef);
    d.name = sf.name;
    d.phase = sf.phase;
    d.cost = sf.cost;
    d.power = sf.power;
    d.range = sf.range;
    d.body = sf.body;
    d.suffixTags = sf.suffixTags;
    return d;
  }
  function serializeSingleMoveFields(f) {
    const segs = [];
    const name = String((f && f.name) || '').trim();
    if (name) segs.push(name);
    const phase = String((f && f.phase) || '').trim();
    if (phase && getManualSkillPhases().indexOf(phase) >= 0) segs.push(phase);
    const costStr = String((f && f.cost) != null ? f.cost : '').trim();
    if (costStr !== '') segs.push(/^消耗/.test(costStr) ? costStr : ('消耗 ' + costStr));
    const powerStr = String((f && f.power) || '').trim();
    if (powerStr !== '') segs.push(/^威力/.test(powerStr) ? powerStr : ('威力 ' + powerStr));
    const rangeStr = String((f && f.range) || '').trim();
    if (rangeStr !== '') segs.push(/^(?:射程|范围)/.test(rangeStr) ? rangeStr : ('射程 ' + rangeStr));
    const bodyStr = String((f && f.body) || '').trim();
    if (bodyStr !== '') segs.push(bodyStr);
    const joined = segs.join(' | ');
    const tags = Array.isArray(f && f.suffixTags) ? f.suffixTags : [];
    const extraTags = tags.filter(t => t && joined.indexOf(t) < 0);
    return extraTags.length ? (joined ? (joined + ' | ' + extraTags.join(' | ')) : extraTags.join(' | ')) : joined;
  }
  function serializeManualDraft(draft) {
    if (!draft) return '';
    if (draft.rawMode) return String(draft.rawText || '').trim();
    if (!draft.isGroup) return serializeSingleMoveFields(draft);
    const hdrSegs = [];
    const gName = String(draft.name || '').trim();
    if (gName) hdrSegs.push(gName);
    if (draft.phase && getManualSkillPhases().indexOf(draft.phase) >= 0 && draft.phase !== '无相') hdrSegs.push(draft.phase);
    const tags = Array.isArray(draft.suffixTags) ? draft.suffixTags : [];
    tags.forEach(t => { if (t) hdrSegs.push(t); });
    const capNum = parseInt(String(draft.groupLimit || '').trim(), 10);
    const grpTag = (capNum > 0) ? ('子技能组(每回合限' + capNum + '次)') : '子技能组';
    const subs = (Array.isArray(draft.subSkills) ? draft.subSkills : [])
      .map(sub => serializeSingleMoveFields(sub))
      .filter(Boolean);
    return hdrSegs.join(' | ') + ' | ' + grpTag + ' | ' + subs.join(' // ');
  }
  function getUnitSummonConfigs(unit) {
    if (!unit || typeof unit !== 'object') return {};
    const raw = un(unit['召唤物配置'], null) || un(unit.summonConfigs, null);
    return (raw && typeof raw === 'object' && !Array.isArray(raw)) ? raw : {};
  }
  function listCharSummonTemplates(sd, charKey) {
    const safeSd = (sd && typeof sd === 'object') ? sd : {};
    const team = (safeSd['队伍'] && typeof safeSd['队伍'] === 'object') ? safeSd['队伍'] : {};
    const unit = (team[charKey] && typeof team[charKey] === 'object') ? team[charKey] : {};
    const cfgs = getUnitSummonConfigs(unit);
    const out = [];
    Object.keys(cfgs).forEach(k => {
      if (!k || k === '$meta' || k === '__meta') return;
      const cfg = cfgs[k];
      if (!cfg || typeof cfg !== 'object') return;
      const type = String(un(cfg['类型'], '召唤物') || '召唤物').trim();
      const mode = String(un(cfg['模式'], type === '分身' ? '替换' : '替换') || '替换').trim();
      const phase = String(un(cfg['相位'], '') || '').trim();
      const hpMul = un(cfg['血量倍率'], '');
      const atkMul = un(cfg['攻防倍率'], '');
      const rawTags = un(cfg['词条'], []);
      const tags = Array.isArray(rawTags) ? rawTags.map(x => String(x || '').trim()).filter(Boolean) : [];
      const rawMvs = Array.isArray(cfg['招式']) ? cfg['招式'] : (Array.isArray(cfg.skills) ? cfg.skills : []);
      const movesCount = rawMvs.filter(mv => {
        const s = typeof mv === 'string' ? mv.trim() : formatRawSkillVal(mv);
        return s && s.indexOf('【空槽') < 0;
      }).length;
      out.push({ name: k, cfg, type, mode, phase, hpMul, atkMul, tags, movesCount });
    });
    return out;
  }
  function createDefaultTplDraft(defaultPhase) {
    return {
      name: '',
      type: '召唤物',
      mode: '替换',
      phase: defaultPhase || '无相',
      hpMul: '0.45',
      atkMul: '0.6',
      tags: ''
    };
  }
  function parseTplDraftFromCfg(tplName, cfg, defaultPhase) {
    if (!cfg || typeof cfg !== 'object') return createDefaultTplDraft(defaultPhase);
    const type = String(un(cfg['类型'], '召唤物') || '召唤物').trim();
    const mode = String(un(cfg['模式'], '替换') || '替换').trim();
    const rawPh = String(un(cfg['相位'], defaultPhase || '无相') || defaultPhase || '无相').trim();
    const phase = getManualSkillPhases().find(p => rawPh.indexOf(p) >= 0) || defaultPhase || '无相';
    const hpMul = un(cfg['血量倍率'], '');
    const atkMul = un(cfg['攻防倍率'], '');
    const rawTags = un(cfg['词条'], []);
    const tags = Array.isArray(rawTags) ? rawTags.map(x => String(x || '').trim()).filter(Boolean).join('，') : String(rawTags || '').trim();
    return {
      name: String(tplName || '').trim(),
      type: type === '分身' ? '分身' : '召唤物',
      mode: (mode === '继承并追加' || mode === '继承') ? mode : '替换',
      phase,
      hpMul: hpMul !== '' && hpMul != null ? String(hpMul) : '',
      atkMul: atkMul !== '' && atkMul != null ? String(atkMul) : '',
      tags
    };
  }
  function buildTplPayloadFromDraft(td, prevCfg) {
    const base = (prevCfg && typeof prevCfg === 'object') ? Object.assign({}, unwrapDeep(prevCfg)) : {};
    base['类型'] = (td && td.type === '分身') ? '分身' : '召唤物';
    base['模式'] = (td && (td.mode === '继承并追加' || td.mode === '继承')) ? td.mode : '替换';
    base['相位'] = (td && td.phase) ? String(td.phase).trim() : '无相';
    const hpNum = parseFloat(String((td && td.hpMul) || '').trim());
    if (isFinite(hpNum) && hpNum > 0) base['血量倍率'] = hpNum;
    else delete base['血量倍率'];
    const atkNum = parseFloat(String((td && td.atkMul) || '').trim());
    if (isFinite(atkNum) && atkNum > 0) base['攻防倍率'] = atkNum;
    else delete base['攻防倍率'];
    const tagArr = String((td && td.tags) || '').split(/[，,、;；\s]+/).map(x => x.trim()).filter(Boolean);
    base['词条'] = tagArr;
    if (!Array.isArray(base['招式'])) base['招式'] = Array.isArray(base.skills) ? base.skills.slice() : [];
    if (!Array.isArray(base['被动'])) base['被动'] = Array.isArray(base.passives) ? base.passives.slice() : [];
    return base;
  }
  function getManualCharMoves(sd, charKey, targetTpl) {
    const safeSd = (sd && typeof sd === 'object') ? sd : {};
    const team = (safeSd['队伍'] && typeof safeSd['队伍'] === 'object') ? safeSd['队伍'] : {};
    const h = (safeSd['主角'] && typeof safeSd['主角'] === 'object') ? safeSd['主角'] : {};
    const unit = (team[charKey] && typeof team[charKey] === 'object') ? team[charKey] : {};
    const phases = getManualSkillPhases();
    const rawPhase = String(un(charKey === '主角' ? (h['相位'] != null ? h['相位'] : unit['相位']) : unit['相位'], '无相') || '无相').trim();
    let defaultPhase = phases.find(p => rawPhase.indexOf(p) >= 0) || '无相';
    const tgt = targetTpl !== undefined ? targetTpl : (state.manualSkillTarget || '__SELF__');
    if (tgt === '__NEW_TPL__') {
      return { list: [], defaultPhase, isTemplate: true, isNewTpl: true, tplName: '', tplCfg: null };
    }
    if (tgt && tgt !== '__SELF__') {
      const cfgs = getUnitSummonConfigs(unit);
      const cfg = cfgs[tgt];
      if (cfg && typeof cfg === 'object') {
        const tPh = String(un(cfg['相位'], '') || '').trim();
        if (tPh) defaultPhase = phases.find(p => tPh.indexOf(p) >= 0) || defaultPhase;
        const rawMvs = Array.isArray(cfg['招式']) ? cfg['招式'] : (Array.isArray(cfg.skills) ? cfg.skills : []);
        const list = [];
        rawMvs.forEach((mv, rawIdx) => {
          const s = typeof mv === 'string' ? mv.trim() : formatRawSkillVal(mv);
          if (!s || s.indexOf('【空槽') >= 0) return;
          list.push({ raw: mv, rawIdx, text: s, pm: parseCampMove(mv) });
        });
        return { list, defaultPhase, isTemplate: true, isNewTpl: false, tplName: tgt, tplCfg: cfg };
      }
    }
    const rawMvs = Array.isArray(unit['招式']) ? unit['招式'] : [];
    const list = [];
    rawMvs.forEach((mv, rawIdx) => {
      const s = typeof mv === 'string' ? mv.trim() : formatRawSkillVal(mv);
      if (!s || s.indexOf('【空槽') >= 0) return;
      list.push({ raw: mv, rawIdx, text: s, pm: parseCampMove(mv) });
    });
    return { list, defaultPhase, isTemplate: false, isNewTpl: false, tplName: '', tplCfg: null };
  }
  function loadManualSkillDraft(sd, forceTplReset) {
    const charKey = state.manualSkillChar || '主角';
    const tgt = state.manualSkillTarget || '__SELF__';
    const info = getManualCharMoves(sd, charKey, tgt);
    if (tgt === '__NEW_TPL__') {
      if (forceTplReset || !state.manualTplDraft || state.manualTplDraft._forTarget !== '__NEW_TPL__') {
        state.manualTplDraft = Object.assign({ _forTarget: '__NEW_TPL__' }, createDefaultTplDraft(info.defaultPhase));
      }
    } else if (info.isTemplate) {
      if (forceTplReset || !state.manualTplDraft || state.manualTplDraft._forTarget !== info.tplName) {
        state.manualTplDraft = Object.assign({ _forTarget: info.tplName }, parseTplDraftFromCfg(info.tplName, info.tplCfg, info.defaultPhase));
      }
    } else {
      state.manualTplDraft = null;
    }
    if (state.manualSkillMode === 'edit') {
      const found = info.list.find(x => x.rawIdx === state.manualSkillIdx) || info.list[0] || null;
      if (found) {
        state.manualSkillIdx = found.rawIdx;
        state.manualSkillDraft = parseMoveToManualDraft(found.raw, info.defaultPhase);
        return;
      }
      state.manualSkillMode = 'add';
    }
    state.manualSkillIdx = -1;
    state.manualSkillDraft = createEmptyManualDraft(info.defaultPhase);
  }
  function updateManualPreviewDom() {
    const el = doc.getElementById('njMskPreviewCode');
    if (el && state.manualSkillDraft) el.textContent = serializeManualDraft(state.manualSkillDraft) || '（填写招式名与效果后将在此实时预览写入存档的代码块）';
  }

  function renderManualPhaseOpts(curPh) {
    return getManualSkillPhases().map(ph => '<option value="' + esc(ph) + '"' + (ph === curPh ? ' selected' : '') + '>' + esc(ph) + '</option>').join('');
  }
  function renderManualSkillBodyHtml(dr) {
    if (dr.rawMode) {
      return '<div class="nj-skfix-field">' +
        '<span class="nj-skfix-lbl">整行技能代码块（支持单招式或 子技能组(每回合限N次) | 子招1 // 子招2）</span>' +
        '<textarea class="nj-skfix-ta nj-msk-code" style="min-height:108px" data-nj-msk-field="rawText" placeholder="单招：星轨斩 | 霆 | 消耗 1 | 威力 48 | 射程 0-2 | 描述：雷弧贯斩压制目标 | @命中 => 敌.赋态(麻痹, 2)&#10;子技能组：双相变奏 | 炽 | 子技能组(每回合限2次) | 炽锋突刺 | 消耗 1 | 威力 46 | 射程 0-2 | 描述：炽锋突进点燃敌手 | @命中 => 敌.赋态(灼烧, 2) // 余烬护壁 | 消耗 1 | 自身 | 描述：凝焰成壁稳固防线 | @释放 => 己.护盾(35)">' + esc(dr.rawText || '') + '</textarea>' +
      '</div>';
    }
    if (!dr.isGroup) {
      return '<div class="nj-msk-grid4">' +
        '<div class="nj-skfix-field"><span class="nj-skfix-lbl">招式名 *</span><input type="text" class="nj-msk-inp" data-nj-msk-field="name" value="' + esc(dr.name || '') + '" placeholder="如：变奏·裂空弦斩"></div>' +
        '<div class="nj-skfix-field"><span class="nj-skfix-lbl">相位</span><select class="nj-sel" data-nj-msk-field="phase">' + renderManualPhaseOpts(dr.phase || '无相') + '</select></div>' +
        '<div class="nj-skfix-field"><span class="nj-skfix-lbl">耗能（谐能）</span><input type="text" class="nj-msk-inp" data-nj-msk-field="cost" value="' + esc(dr.cost != null ? dr.cost : '0') + '" placeholder="0 / 1 / 2"></div>' +
        '<div class="nj-skfix-field"><span class="nj-skfix-lbl">射程</span><input type="text" class="nj-msk-inp" data-nj-msk-field="range" value="' + esc(dr.range || '') + '" placeholder="0-2 / 1-4 / 全场"></div>' +
      '</div>' +
      '<div class="nj-skfix-grid">' +
        '<div class="nj-skfix-field"><span class="nj-skfix-lbl">威力（留空=功能/支援技）</span><input type="text" class="nj-msk-inp" data-nj-msk-field="power" value="' + esc(dr.power || '') + '" placeholder="如 48 或留空"></div>' +
        '<div class="nj-skfix-field"><span class="nj-skfix-lbl">契约语法提示</span><div class="nj-muted" style="font-size:11px;line-height:1.45">可写描述（<code>描述：...</code>）、词条（群体/快速/穿透/冷却2回合）与代码块（<code>@命中 =&gt; 敌.赋态(易伤, 2)</code>）</div></div>' +
      '</div>' +
      '<div class="nj-skfix-field"><span class="nj-skfix-lbl">效果说明与契约代码块</span>' +
        '<textarea class="nj-skfix-ta nj-msk-code" data-nj-msk-field="body" placeholder="如：群体 | 穿透 | 描述：烈焰横扫灼敌并回能 | @命中 => 敌.赋态(灼烧, 2); 己.回谐能(1)">' + esc(dr.body || '') + '</textarea>' +
      '</div>';
    }
    const subs = Array.isArray(dr.subSkills) ? dr.subSkills : [];
    const subsHtml = subs.map((sub, si) =>
      '<div class="nj-msk-subcard">' +
        '<div class="nj-msk-subhd"><span>子招式 #' + (si + 1) + (sub.name ? (' · ' + esc(sub.name)) : '') + '</span>' +
          '<div style="display:flex;gap:4px">' +
            (si > 0 ? '<button type="button" class="nj-btn xs" data-nj="msk-move-sub" data-idx="' + si + '" data-dir="-1" title="上移">↑</button>' : '') +
            (si < subs.length - 1 ? '<button type="button" class="nj-btn xs" data-nj="msk-move-sub" data-idx="' + si + '" data-dir="1" title="下移">↓</button>' : '') +
            '<button type="button" class="nj-btn xs" data-nj="msk-del-sub" data-idx="' + si + '">🗑 删除</button>' +
          '</div>' +
        '</div>' +
        '<div class="nj-msk-grid4">' +
          '<div class="nj-skfix-field"><span class="nj-skfix-lbl">子招名 *</span><input type="text" class="nj-msk-inp" data-nj-msk-sub-idx="' + si + '" data-nj-msk-sub-field="name" value="' + esc(sub.name || '') + '" placeholder="子招名称"></div>' +
          '<div class="nj-skfix-field"><span class="nj-skfix-lbl">相位</span><select class="nj-sel" data-nj-msk-sub-idx="' + si + '" data-nj-msk-sub-field="phase">' + renderManualPhaseOpts(sub.phase || dr.phase || '无相') + '</select></div>' +
          '<div class="nj-skfix-field"><span class="nj-skfix-lbl">耗能</span><input type="text" class="nj-msk-inp" data-nj-msk-sub-idx="' + si + '" data-nj-msk-sub-field="cost" value="' + esc(sub.cost != null ? sub.cost : '0') + '" placeholder="0"></div>' +
          '<div class="nj-skfix-field"><span class="nj-skfix-lbl">射程</span><input type="text" class="nj-msk-inp" data-nj-msk-sub-idx="' + si + '" data-nj-msk-sub-field="range" value="' + esc(sub.range || '') + '" placeholder="0-2"></div>' +
        '</div>' +
        '<div class="nj-skfix-grid">' +
          '<div class="nj-skfix-field"><span class="nj-skfix-lbl">威力（留空=功能技）</span><input type="text" class="nj-msk-inp" data-nj-msk-sub-idx="' + si + '" data-nj-msk-sub-field="power" value="' + esc(sub.power || '') + '" placeholder="如 44 或留空"></div>' +
          '<div class="nj-skfix-field"><span class="nj-skfix-lbl">子招效果与契约代码块</span><input type="text" class="nj-msk-inp nj-msk-code" data-nj-msk-sub-idx="' + si + '" data-nj-msk-sub-field="body" value="' + esc(sub.body || '') + '" placeholder="如：自身 | 描述：凝起护盾稳固站位 | @释放 => 己.护盾(30)"></div>' +
        '</div>' +
      '</div>'
    ).join('');
    return '<div class="nj-msk-grid3">' +
      '<div class="nj-skfix-field"><span class="nj-skfix-lbl">子技能组名 *</span><input type="text" class="nj-msk-inp" data-nj-msk-field="name" value="' + esc(dr.name || '') + '" placeholder="如：弦律多态组"></div>' +
      '<div class="nj-skfix-field"><span class="nj-skfix-lbl">组默认相位</span><select class="nj-sel" data-nj-msk-field="phase">' + renderManualPhaseOpts(dr.phase || '无相') + '</select></div>' +
      '<div class="nj-skfix-field"><span class="nj-skfix-lbl">每回合限次（0/空=不限）</span><input type="text" class="nj-msk-inp" data-nj-msk-field="groupLimit" value="' + esc(dr.groupLimit || '') + '" placeholder="如 2"></div>' +
    '</div>' +
    '<div class="nj-skfix-field"><div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap">' +
      '<span class="nj-skfix-lbl">子技能列表（subSkills · 共 ' + subs.length + ' 招，与开局表单/战盘完全兼容）</span>' +
      '<button type="button" class="nj-btn xs primary" data-nj="msk-add-sub">➕ 添加子招式</button>' +
    '</div><div class="nj-msk-subs">' + (subsHtml || '<div class="nj-muted">当前暂无子招式，请点右上「添加子招式」。</div>') + '</div></div>';
  }

  function renderManualSkillPanel(sd, skillRoster) {
    const availChars = (skillRoster && Array.isArray(skillRoster.chars)) ? skillRoster.chars : [];
    const byChar = (skillRoster && skillRoster.byChar) || {};
    const selCharKey = (state.manualSkillChar && byChar[state.manualSkillChar]) ? state.manualSkillChar : (availChars[0] ? availChars[0].key : '主角');
    if (state.manualSkillChar !== selCharKey) {
      state.manualSkillChar = selCharKey;
      state.manualSkillTarget = '__SELF__';
      state.manualTplDraft = null;
    }
    const tplList = listCharSummonTemplates(sd, selCharKey);
    const curTarget = state.manualSkillTarget || '__SELF__';
    const validTarget = (curTarget === '__SELF__' || curTarget === '__NEW_TPL__' || tplList.some(t => t.name === curTarget)) ? curTarget : '__SELF__';
    if (state.manualSkillTarget !== validTarget) state.manualSkillTarget = validTarget;
    const mInfo = getManualCharMoves(sd, selCharKey, validTarget);
    if (!state.manualSkillDraft || (mInfo.isTemplate && !state.manualTplDraft)) loadManualSkillDraft(sd);
    const dr = state.manualSkillDraft || createEmptyManualDraft(mInfo.defaultPhase);
    const td = mInfo.isTemplate ? (state.manualTplDraft || createDefaultTplDraft(mInfo.defaultPhase)) : null;
    const isEdit = state.manualSkillMode === 'edit' && mInfo.list.length > 0;
    const previewLine = serializeManualDraft(dr);
    const tagsBadgeHtml = (Array.isArray(dr.suffixTags) && dr.suffixTags.length)
      ? ('<div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:4px"><span class="nj-muted" style="font-size:11px">保留标签：</span>' + dr.suffixTags.map(t => '<span class="nj-badge gold">' + esc(t) + '</span>').join('') + '</div>')
      : '';
    const tplDisplayName = mInfo.isTemplate ? (String((td && td.name) || mInfo.tplName || '').trim() || '未命名模板') : '';
    const previewPath = mInfo.isTemplate
      ? ('stat_data.队伍.' + selCharKey + '.召唤物配置.' + tplDisplayName + '.招式' + (isEdit ? ('[' + state.manualSkillIdx + ']') : '[新增]'))
      : ('stat_data.队伍.' + selCharKey + '.招式' + (isEdit ? ('[' + state.manualSkillIdx + ']') : '[新增]'));
    const tplBarHtml = mInfo.isTemplate ? (
      '<div class="nj-msk-subcard" style="margin:6px 0;padding:8px">' +
        '<div class="nj-msk-subhd" style="margin-bottom:6px"><span>🐾 召唤物 / 分身模板配置' + (mInfo.isNewTpl ? '（新建）' : (' · ' + esc(mInfo.tplName))) + '</span>' +
          '<div style="display:flex;gap:5px;flex-wrap:wrap">' +
            '<button type="button" class="nj-btn xs primary" data-nj="msk-save-tpl">💾 保存模板属性</button>' +
            (!mInfo.isNewTpl ? ('<button type="button" class="nj-btn xs' + (state.manualTplDelConfirm ? ' primary' : '') + '" data-nj="msk-del-tpl">' + (state.manualTplDelConfirm ? '⚠️ 再次点击确认删模板' : '🗑 删除模板') + '</button>') : '') +
          '</div>' +
        '</div>' +
        '<div class="nj-msk-grid4">' +
          '<div class="nj-skfix-field"><span class="nj-skfix-lbl">模板名 *</span><input type="text" class="nj-msk-inp" data-nj-msk-tpl="name" value="' + esc(td.name || '') + '" placeholder="如：鸣响灵体 / 残影分身"></div>' +
          '<div class="nj-skfix-field"><span class="nj-skfix-lbl">类型</span><select class="nj-sel" data-nj-msk-tpl="type"><option value="召唤物"' + (td.type !== '分身' ? ' selected' : '') + '>召唤物</option><option value="分身"' + (td.type === '分身' ? ' selected' : '') + '>分身</option></select></div>' +
          '<div class="nj-skfix-field"><span class="nj-skfix-lbl">招式模式</span><select class="nj-sel" data-nj-msk-tpl="mode"><option value="替换"' + (td.mode === '替换' ? ' selected' : '') + '>替换（仅用模板招式）</option><option value="继承并追加"' + (td.mode === '继承并追加' ? ' selected' : '') + '>继承并追加（本体+模板）</option><option value="继承"' + (td.mode === '继承' ? ' selected' : '') + '>继承（沿用本体）</option></select></div>' +
          '<div class="nj-skfix-field"><span class="nj-skfix-lbl">模板相位</span><select class="nj-sel" data-nj-msk-tpl="phase">' + renderManualPhaseOpts(td.phase || mInfo.defaultPhase || '无相') + '</select></div>' +
        '</div>' +
        '<div class="nj-msk-grid3" style="margin-top:6px">' +
          '<div class="nj-skfix-field"><span class="nj-skfix-lbl">血量倍率（选填）</span><input type="text" class="nj-msk-inp" data-nj-msk-tpl="hpMul" value="' + esc(td.hpMul || '') + '" placeholder="如 0.45"></div>' +
          '<div class="nj-skfix-field"><span class="nj-skfix-lbl">攻防倍率（选填）</span><input type="text" class="nj-msk-inp" data-nj-msk-tpl="atkMul" value="' + esc(td.atkMul || '') + '" placeholder="如 0.6"></div>' +
          '<div class="nj-skfix-field"><span class="nj-skfix-lbl">词条（逗号分隔）</span><input type="text" class="nj-msk-inp" data-nj-msk-tpl="tags" value="' + esc(td.tags || '') + '" placeholder="如：嘲讽，产谐能"></div>' +
        '</div>' +
      '</div>'
    ) : '';
    return '<div class="nj-msk-panel">' +
      '<div class="nj-skfix-hd"><span>✏️ 手动编改 / 加招台（直写当前存档）</span>' +
        '<div style="display:flex;gap:5px;flex-wrap:wrap;align-items:center">' +
          '<button type="button" class="nj-pill-btn' + (isEdit ? ' on' : '') + '" data-nj="msk-set-mode" data-k="edit"' + (mInfo.list.length ? '' : ' disabled') + '>📝 编辑已有</button>' +
          '<button type="button" class="nj-pill-btn' + (!isEdit ? ' on' : '') + '" data-nj="msk-set-mode" data-k="add">➕ 手动加招</button>' +
          '<button type="button" class="nj-btn xs" data-nj="toggle-manual-skill">收起</button>' +
        '</div>' +
      '</div>' +
      '<div class="nj-msk-grid3">' +
        '<div class="nj-skfix-field"><span class="nj-skfix-lbl">目标角色</span><select class="nj-sel" data-nj-msk-char="1">' +
          (availChars.length ? availChars.map(ch => '<option value="' + esc(ch.key) + '"' + (ch.key === selCharKey ? ' selected' : '') + '>' + esc(ch.displayName + ' [' + ch.roleTag + ']') + '</option>').join('') : '<option value="主角">主角</option>') +
        '</select></div>' +
        '<div class="nj-skfix-field"><span class="nj-skfix-lbl">归属目标（本体 / 模板）</span><select class="nj-sel" data-nj-msk-target="1">' +
          '<option value="__SELF__"' + (validTarget === '__SELF__' ? ' selected' : '') + '>本体招式</option>' +
          tplList.map(t => '<option value="' + esc(t.name) + '"' + (validTarget === t.name ? ' selected' : '') + '>' + esc('[' + t.type + '] ' + t.name + '（' + t.movesCount + ' 招）') + '</option>').join('') +
          '<option value="__NEW_TPL__"' + (validTarget === '__NEW_TPL__' ? ' selected' : '') + '>➕ 新建召唤物 / 分身模板…</option>' +
        '</select></div>' +
        '<div class="nj-skfix-field"><span class="nj-skfix-lbl">' + (isEdit ? '选择要编辑的招式' : '当前模式：新增招式') + '</span><select class="nj-sel" data-nj-msk-idx="1">' +
          mInfo.list.map(x => '<option value="' + esc(x.rawIdx) + '"' + (isEdit && x.rawIdx === state.manualSkillIdx ? ' selected' : '') + '>' + esc((x.pm.isGroup ? '[子技能组] ' : '') + x.pm.name + (x.pm.cost ? ('（' + x.pm.cost + '）') : '')) + '</option>').join('') +
          '<option value="__ADD__"' + (!isEdit ? ' selected' : '') + '>➕ 新增一条新招式…</option>' +
        '</select></div>' +
      '</div>' +
      tplBarHtml +
      '<div style="display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap">' +
        '<div class="nj-skfix-modes">' +
          '<button type="button" class="nj-pill-btn' + (!dr.isGroup ? ' on' : '') + '" data-nj="msk-set-group" data-k="0">单招式</button>' +
          '<button type="button" class="nj-pill-btn' + (dr.isGroup ? ' on' : '') + '" data-nj="msk-set-group" data-k="1">子技能组 (subSkills)</button>' +
        '</div>' +
        '<button type="button" class="nj-btn xs' + (dr.rawMode ? ' primary' : '') + '" data-nj="msk-toggle-raw">' + (dr.rawMode ? '📋 切回表单视图' : '&lt;/&gt; 直接改整行代码块') + '</button>' +
      '</div>' +
      renderManualSkillBodyHtml(dr) +
      '<div class="nj-skfix-preview"><div class="nj-skfix-lbl">写入存档预览（<code id="njMskPreviewPath">' + esc(previewPath) + '</code>）</div>' +
        '<code id="njMskPreviewCode" class="nj-msk-preview-code">' + esc(previewLine || '（填写招式名与效果后将在此实时预览写入存档的代码块）') + '</code>' +
        tagsBadgeHtml +
      '</div>' +
      '<div class="nj-skfix-acts">' +
        '<button type="button" class="nj-btn xs primary" data-nj="msk-save">💾 保存到当前存档</button>' +
        '<button type="button" class="nj-btn xs" data-nj="msk-reset">↺ 重置</button>' +
        (isEdit ? ('<button type="button" class="nj-btn xs' + (state.manualSkillDelConfirm ? ' primary' : '') + '" data-nj="msk-delete">' + (state.manualSkillDelConfirm ? '⚠️ 再次点击确认删除' : '🗑 删除此招') + '</button>') : '') +
      '</div>' +
      (state.manualSkillMsg ? ('<div class="nj-exp-msg">' + esc(state.manualSkillMsg) + '</div>') : '') +
    '</div>';
  }

  function unwrapDeep(val, depth) {
    const d = depth || 0;
    if (d > 8 || val == null) return val;
    const u = un(val, val);
    if (u == null || typeof u !== 'object') return u;
    if (Array.isArray(u)) return u.map(x => unwrapDeep(x, d + 1));
    const out = {};
    Object.keys(u).forEach(k => {
      if (k === '$meta' || k === '__meta') return;
      out[k] = unwrapDeep(u[k], d + 1);
    });
    return out;
  }

  function formatRawSkillVal(raw) {
    if (raw == null) return '';
    if (typeof raw === 'string') return raw.trim();
    try { return JSON.stringify(unwrapDeep(raw)); } catch (e) { return String(raw); }
  }

  function collectCampSkillRoster(sd) {
    const safeSd = (sd && typeof sd === 'object') ? sd : {};
    const team = (safeSd['队伍'] && typeof safeSd['队伍'] === 'object') ? safeSd['队伍'] : {};
    const h = (safeSd['主角'] && typeof safeSd['主角'] === 'object') ? safeSd['主角'] : {};
    const jobs = (safeSd['主角职业系统'] && typeof safeSd['主角职业系统'] === 'object') ? safeSd['主角职业系统'] : {};
    const bonds = (safeSd['羁绊'] && typeof safeSd['羁绊'] === 'object') ? safeSd['羁绊'] : {};
    const charKeys = [];
    if (team['主角'] || Object.keys(h).length) charKeys.push('主角');
    Object.keys(team).forEach(k => {
      if (!k || k === '$meta' || k === '__meta' || k === '主角') return;
      if (charKeys.indexOf(k) < 0) charKeys.push(k);
    });
    const chars = [];
    const byChar = {};
    charKeys.forEach(charKey => {
      const unit = (team[charKey] && typeof team[charKey] === 'object') ? team[charKey] : {};
      const isHero = charKey === '主角';
      const displayName = isHero ? (String(un(h['姓名'], '主角') || '主角').trim() || '主角') : charKey;
      const inTeam = isHero ? true : (un(unit['在队'], true) !== false);
      const isOut = isHero ? false : (un(unit['后勤外包'], false) === true);
      const rank = String(un(isHero ? (h['阶位'] != null ? h['阶位'] : unit['阶位']) : unit['阶位'], '') || '').trim();
      const phase = String(un(isHero ? (h['相位'] != null ? h['相位'] : unit['相位']) : unit['相位'], '') || '').trim();
      const roleTag = isHero ? '主角' : (inTeam ? '在队' : (isOut ? '外包' : '待命'));
      const skills = [];

      const rawMvs = Array.isArray(unit['招式']) ? unit['招式'] : [];
      rawMvs.forEach((mv, rawIdx) => {
        const s = typeof mv === 'string' ? mv.trim() : formatRawSkillVal(mv);
        if (!s || s.indexOf('【空槽') >= 0) return;
        const pm = parseCampMove(s);
        skills.push({
          key: 'move:' + rawIdx,
          charKey,
          charDisplay: displayName,
          fieldPath: 'stat_data.队伍.' + charKey + '.招式[' + rawIdx + ']',
          kind: '招式',
          name: pm.name || ('招式#' + (rawIdx + 1)),
          cost: pm.cost || '',
          desc: pm.desc || '',
          inscriptions: pm.inscriptions || [],
          grafts: pm.grafts || [],
          raw: unwrapDeep(mv),
          rawText: s,
          rawIdx,
          source: 'MVU'
        });
      });

      const rawEns = un(unit['合奏技'], '');
      if (rawEns && typeof rawEns === 'object' && !Array.isArray(rawEns)) {
        const eName = String(un(rawEns['名称'], un(rawEns.name, '')) || '').trim();
        const eCost = String(un(rawEns['消耗'], un(rawEns.cost, '')) || '').trim();
        const eMech = String(un(rawEns['机制'], un(rawEns.contract, un(rawEns['效果'], un(rawEns.effect, '')))) || '').trim();
        if (eName || eMech) {
          skills.push({
            key: 'ensemble',
            charKey,
            charDisplay: displayName,
            fieldPath: 'stat_data.队伍.' + charKey + '.合奏技',
            kind: '合奏技',
            name: eName || '合奏技',
            cost: eCost || '合奏',
            desc: eMech || '与任意存活队友连奏。',
            inscriptions: [],
            grafts: [],
            raw: unwrapDeep(rawEns),
            rawText: formatRawSkillVal(rawEns),
            rawIdx: -1,
            source: 'MVU'
          });
        }
      } else {
        const eTxt = String(rawEns || '').trim();
        if (eTxt && eTxt !== '[object Object]' && eTxt !== '无' && eTxt.indexOf('【空槽') < 0) {
          const ep = eTxt.split(/\s*[｜|]\s*/);
          skills.push({
            key: 'ensemble',
            charKey,
            charDisplay: displayName,
            fieldPath: 'stat_data.队伍.' + charKey + '.合奏技',
            kind: '合奏技',
            name: ep[0] || '合奏技',
            cost: '合奏',
            desc: ep.slice(1).join(' ｜ '),
            inscriptions: [],
            grafts: [],
            raw: eTxt,
            rawText: eTxt,
            rawIdx: -1,
            source: 'MVU'
          });
        }
      }

      if (isHero) {
        const cj = (jobs['战斗职业'] && typeof jobs['战斗职业'] === 'object') ? jobs['战斗职业'] : {};
        const eqArr = Array.isArray(cj['已装配战技']) ? cj['已装配战技'] : [];
        const libArr = Array.isArray(cj['战技库']) ? cj['战技库'] : [];
        const mergedJs = Array.from(new Set([...eqArr, ...libArr].map(x => String(x || '').trim()).filter(Boolean)));
        mergedJs.forEach((js, ji) => {
          const isEq = eqArr.indexOf(js) >= 0;
          const parts = js.split(/\s*[：:｜|]\s*/);
          skills.push({
            key: 'jobskill:' + ji,
            charKey,
            charDisplay: displayName,
            fieldPath: 'stat_data.主角职业系统.战斗职业.战技库',
            kind: isEq ? '职业战技(已装)' : '职业战技',
            name: parts[0] || js,
            cost: '战技',
            desc: parts.slice(1).join(' ｜ ') || '主角战斗职业战技',
            inscriptions: [],
            grafts: [],
            raw: js,
            rawText: js,
            rawIdx: ji,
            source: 'MVU'
          });
        });
      }

      const summonCfgs = getUnitSummonConfigs(unit);
      Object.keys(summonCfgs).forEach(tplName => {
        if (!tplName || tplName === '$meta' || tplName === '__meta') return;
        const cfg = summonCfgs[tplName];
        if (!cfg || typeof cfg !== 'object') return;
        const tplType = String(un(cfg['类型'], '召唤物') || '召唤物').trim();
        const tMvs = Array.isArray(cfg['招式']) ? cfg['招式'] : (Array.isArray(cfg.skills) ? cfg.skills : []);
        tMvs.forEach((mv, ti) => {
          const s = typeof mv === 'string' ? mv.trim() : formatRawSkillVal(mv);
          if (!s || s.indexOf('【空槽') >= 0) return;
          const pm = parseCampMove(s);
          skills.push({
            key: 'summon:' + tplName + ':' + ti,
            charKey,
            charDisplay: displayName,
            fieldPath: 'stat_data.队伍.' + charKey + '.召唤物配置.' + tplName + '.招式[' + ti + ']',
            kind: tplType + '·' + tplName,
            name: pm.name || (tplName + '#' + (ti + 1)),
            cost: pm.cost || '',
            desc: pm.desc || '',
            inscriptions: pm.inscriptions || [],
            grafts: pm.grafts || [],
            raw: unwrapDeep(mv),
            rawText: s,
            rawIdx: ti,
            source: 'MVU'
          });
        });
      });

      Object.keys(unit).forEach(fk => {
        if (fk === '招式' || fk === '合奏技' || fk === '召唤物配置' || fk === 'summonConfigs' || fk === '$meta' || fk === '__meta') return;
        if (!/(?:技|术|魔法|异能|法术|奥义|skill|move|ability)/i.test(fk)) return;
        const fv = un(unit[fk], null);
        if (fv == null || fv === '' || fv === '无') return;
        const arr = Array.isArray(fv) ? fv : [fv];
        arr.forEach((item, ii) => {
          const txt = formatRawSkillVal(item);
          if (!txt || txt === '无' || txt.indexOf('【空槽') >= 0) return;
          const pm = parseCampMove(txt);
          skills.push({
            key: 'extra:' + fk + ':' + ii,
            charKey,
            charDisplay: displayName,
            fieldPath: 'stat_data.队伍.' + charKey + '.' + fk + (Array.isArray(fv) ? ('[' + ii + ']') : ''),
            kind: fk,
            name: pm.name || txt.slice(0, 24),
            cost: pm.cost || '',
            desc: pm.desc || '',
            inscriptions: pm.inscriptions || [],
            grafts: pm.grafts || [],
            raw: unwrapDeep(item),
            rawText: txt,
            rawIdx: ii,
            source: 'MVU'
          });
        });
      });

      if (!isHero && !skills.length && ROSTER && ROSTER[charKey] && Array.isArray(ROSTER[charKey][3])) {
        ROSTER[charKey][3].forEach((mv, ri) => {
          const s = String(mv || '').trim();
          if (!s || s.indexOf('【空槽') >= 0) return;
          const pm = parseCampMove(s);
          skills.push({
            key: 'roster:' + ri,
            charKey,
            charDisplay: displayName,
            fieldPath: 'stat_data.队伍.' + charKey + '.招式[' + ri + ']',
            kind: '招式(花名册预设)',
            name: pm.name || ('招式#' + (ri + 1)),
            cost: pm.cost || '',
            desc: pm.desc || '',
            inscriptions: pm.inscriptions || [],
            grafts: pm.grafts || [],
            raw: s,
            rawText: s,
            rawIdx: ri,
            source: 'ROSTER'
          });
        });
      }

      const bInfo = bonds[charKey] || {};
      const entry = {
        key: charKey,
        displayName,
        isHero,
        roleTag,
        inTeam,
        isOut,
        rank,
        phase,
        favor: isHero ? null : (Number(un(bInfo['好感度'], 0)) || 0),
        skills
      };
      chars.push(entry);
      byChar[charKey] = entry;
    });
    return { chars, byChar };
  }

  const SKILL_FIX_MODES = [
    { id: '修正', label: '修正微调', desc: '调整数值、冷却、消耗、触发条件或错漏描述' },
    { id: '重铸', label: '重铸改写', desc: '重构技能机制、流派定位或表现风味' },
    { id: '补全', label: '补全细化', desc: '补齐缺失的费用、契约、边界条件或合奏效果' },
    { id: '融技', label: '多招融技', desc: '将勾选的 2 个及以上技能融合为复合新招' }
  ];

  function buildAiSkillFixPrompt(opts) {
    const o = opts || {};
    const mode = String(o.mode || '修正').trim() || '修正';
    const charKey = String(o.charKey || '主角').trim();
    const charDisplay = String(o.charDisplay || charKey).trim();
    const primary = o.primarySkill;
    const extras = Array.isArray(o.extraSkills) ? o.extraSkills.filter(Boolean) : [];
    const reqText = String(o.reqText || '').trim();
    const charLabel = charDisplay === charKey ? charKey : (charDisplay + '（键名：' + charKey + '）');
    const lines = [];
    const headTitle = '【AI修正技能·' + mode + '·' + charDisplay + (primary ? ('·' + primary.name) : '') + '】';
    lines.push(headTitle);
    lines.push('目标角色：' + charLabel);
    const targetPath = (primary && primary.fieldPath) ? primary.fieldPath : ('stat_data.队伍.' + charKey + '.招式');
    if (primary) {
      lines.push('主目标技能：' + primary.name + '（类型：' + primary.kind + (primary.cost ? ('｜消耗：' + primary.cost) : '') + '｜路径：' + primary.fieldPath + '）');
      lines.push('当前原始技能数据：' + primary.rawText);
    } else {
      lines.push('目标写入路径：' + targetPath);
    }
    if (extras.length) {
      lines.push(mode === '融技' ? '参与融合的技能清单：' : '关联参考技能：');
      extras.forEach(sk => {
        lines.push('- [' + sk.charDisplay + '] ' + sk.name + '（类型：' + sk.kind + '｜路径：' + sk.fieldPath + '）：' + sk.rawText);
      });
    }
    const isEnsemble = !!(primary && (primary.key === 'ensemble' || String(primary.kind || '') === '合奏技'));
    const isSummon = !!(primary && (String(primary.key || '').indexOf('summon:') === 0 || String(primary.fieldPath || '').indexOf('.召唤物配置.') >= 0));
    const isSubGroup = !!(primary && (/子技能组/.test(String(primary.rawText || '')) || String(primary.rawText || '').indexOf(' // ') >= 0));
    let fmtExample = '标准单招格式参考：招式名 | 相位 | 消耗 N | 威力 N | 射程 0-2 | 描述：一句简短机制与风味说明 | @释放 => 己.护盾(30); @命中 => 敌.赋态(灼烧, 2)（如需改写为子技能组，可用「组名 | 相位 | 子技能组(每回合限N次) | 子招1 ... // 子招2 ...」且每子招必含 描述：...）';
    if (isEnsemble) {
      fmtExample = '标准合奏技格式参考：合奏技名 | 相位 | 消耗 2 | 威力 68 | 射程 1-4 | 描述：与任意存活队友共鸣连奏的机制与风味说明 | @释放 => 我方全体.护盾(28); @命中 => 敌方全体.赋态(易伤, 2)（若原字段为对象结构，保留 { 名称, 消耗, 机制 } 键名并在机制中写完整契约与 描述：...）';
    } else if (isSummon) {
      fmtExample = '标准召唤物招式格式参考：招式名 | 相位 | 消耗 0 | 威力 36 | 射程 0-2 | 描述：召唤物核心行动机制与风味说明 | @命中 => 目标.赋态(流血, 2); @回合结束 => 己.护盾(20)（原地更新对应召唤物配置招式条目，勿改动召唤物本体其他字段）';
    } else if (isSubGroup) {
      fmtExample = '标准子技能组格式参考：组名 | 相位 | 子技能组(每回合限2次) | 子招1 | 消耗 1 | 威力 44 | 射程 0-2 | 描述：子招1机制说明 | @命中 => 目标.赋态(灼烧, 2) // 子招2 | 消耗 1 | 自身 | 描述：子招2机制说明 | @释放 => 己.护盾(32)（每个子招均必含「描述：...」段）';
    }
    lines.push('玩家修改要求：' + (reqText || (mode === '融技' ? '请将上述选中的技能有机融合，形成机制自洽、数值平衡的新招式。' : '请按上述模式优化并规范化该技能条目。')));
    lines.push('MVU更新约束：请严格沿用当前 MVU 技能字段格式原地更新对应路径（' + targetPath + '），机制条款统一使用「@时机 => 目标.动词(参)」新语法（严禁使用旧版效果[...]写法），每招（含子技能组的每个子招）均必含「描述：...」段，并原样保留已有的【铭刻/嫁接/特效:...】后缀（除非玩家明确要求移除）' + (mode === '融技' ? '，同时明确参与融合的其余技能条目去留（合并替换或保留标注），勿擅动未提及的角色与字段。' : '，勿擅动该角色其他技能及无关字段。'));
    lines.push(fmtExample);
    let sharedRuleBlock = '';
    try {
      const promptCore = (P && P.NoahPromptCore)
        || (typeof window !== 'undefined' && window && window.top && window.top.NoahPromptCore)
        || (typeof window !== 'undefined' && window && window.NoahPromptCore)
        || null;
      if (promptCore && typeof promptCore.getSharedPrompts === 'function') {
        const sp = promptCore.getSharedPrompts({ scene: 'camp_skill_fix', mode });
        if (sp && typeof sp.chordRuleV2 === 'string' && sp.chordRuleV2.trim()) {
          sharedRuleBlock = sp.chordRuleV2.trim();
        }
      }
    } catch (e) {}
    if (sharedRuleBlock) {
      lines.push(sharedRuleBlock);
    } else {
      lines.push('常用推荐时机、目标与动词：常用时机推荐 @释放/@命中/@受击/@受击前/@破防/@击杀/@回合开始/@回合结束/@战斗开始（可按解析器支持扩展其他合法时机）；常用目标 己./敌./目标./我方全体./敌方全体./全体./格内全体.；常用动词 护盾(N)/治疗(N%)/回谐能(N)/攻↑(N%,回合)/赋态(灼烧|流血|中毒|麻痹|冻结|易伤|迟缓|眩晕,回合)/破势(N)/击退(N)/伤害(N)。');
    }
    return lines.join('\n');
  }

  const SENSITIVE_PREF_KEY_RE = /(?:api[_-]?key|api[_-]?cfg|secret|token|password|passwd|auth|bearer|credential)/i;
  function sanitizePrefValue(key, val, depth) {
    const d = depth || 0;
    const ks = String(key || '');
    if (SENSITIVE_PREF_KEY_RE.test(ks)) return '[已自动脱敏]';
    if (typeof val === 'string') {
      if (val.indexOf('data:image/') === 0 && val.length > 256) {
        return '[已省略图片DataURL，共 ' + val.length + ' 字符]';
      }
      if (val.length > 4000) return val.slice(0, 4000) + '…[截断，共 ' + val.length + ' 字符]';
      return val;
    }
    if (val == null || typeof val !== 'object' || d > 5) return val;
    if (Array.isArray(val)) return val.map((x, i) => sanitizePrefValue(ks + '[' + i + ']', x, d + 1));
    const out = {};
    Object.keys(val).forEach(subK => {
      out[subK] = sanitizePrefValue(subK, val[subK], d + 1);
    });
    return out;
  }

  function collectFrontendPreferences(settingCtx) {
    const campSwitches = [];
    CAMP_SETTINGS.forEach(st => {
      let cur = null;
      try { cur = !!st.get(settingCtx); } catch (e) { cur = null; }
      campSwitches.push({
        id: st.id,
        label: st.label,
        desc: st.desc || '',
        scope: typeof st.scope === 'function' ? '(dynamic)' : (st.scope || '*'),
        enabled: cur
      });
    });
    const localPrefs = {};
    const prefPrefixRe = /^(?:nj_|chord_|noah_|st_chord_|njb_|njfx_)/i;
    const scanStorage = (stObj) => {
      if (!stObj) return;
      try {
        const len = stObj.length || 0;
        for (let i = 0; i < len; i++) {
          const k = stObj.key(i);
          if (!k || !prefPrefixRe.test(k) || Object.prototype.hasOwnProperty.call(localPrefs, k)) continue;
          const raw = stObj.getItem(k);
          if (SENSITIVE_PREF_KEY_RE.test(k)) {
            localPrefs[k] = '[已自动脱敏]';
            continue;
          }
          if (raw == null) continue;
          let parsed = raw;
          if ((raw.charAt(0) === '{' && raw.charAt(raw.length - 1) === '}') || (raw.charAt(0) === '[' && raw.charAt(raw.length - 1) === ']')) {
            try { parsed = JSON.parse(raw); } catch (e) { parsed = raw; }
          }
          localPrefs[k] = sanitizePrefValue(k, parsed, 0);
        }
      } catch (e) {}
    };
    try { scanStorage(P.localStorage); } catch (e) {}
    if (window !== P) { try { scanStorage(window.localStorage); } catch (e) {} }
    return {
      campSwitches,
      campUi: {
        currentBone: (settingCtx && settingCtx.bone) || '',
        previewBone: state.previewBone || '',
        fullscreen: !!state.fullscreen,
        calView: state.calView || 'week',
        worldSub: state.worldSub || 'pulse'
      },
      localStorage: localPrefs
    };
  }

  function collectExportPayload(sd, settingCtx, opts) {
    const safeSd = (sd && typeof sd === 'object') ? sd : {};
    const o = opts || {};
    const cats = o.cats || state.exportCats || {};
    const skillScope = o.skillScope != null ? o.skillScope : state.exportSkillScope;
    const roster = collectCampSkillRoster(safeSd);
    const w = safeSd['世界'] || {}, h = safeSd['主角'] || {}, team = safeSd['队伍'] || {}, bag = safeSd['背包'] || {}, jobs = safeSd['主角职业系统'] || {}, bonds = safeSd['羁绊'] || {};
    const cardName = (P.ChordProfile && P.ChordProfile.cardName) || '诺亚和弦';
    const payload = {
      schema: 'noah-camp-export/v1',
      exportedAt: new Date().toISOString(),
      source: {
        cardName,
        heroName: String(un(h['姓名'], '主角') || '主角').trim(),
        district: String(un(w['当前大区'], '') || '').trim(),
        location: String(un(w['具体地点'], un(w['当前地点'], '')) || '').trim(),
        date: String(un(w['纪年日期'], '') || '').trim()
      },
      categories: [],
      data: {}
    };

    if (cats.skills) {
      payload.categories.push('skills');
      const targetChars = (skillScope && skillScope !== '__ALL__')
        ? roster.chars.filter(c => c.key === skillScope)
        : roster.chars;
      payload.data.skills = {
        scope: (skillScope && skillScope !== '__ALL__') ? skillScope : 'all',
        characters: targetChars.map(c => ({
          charKey: c.key,
          name: c.displayName,
          role: c.roleTag,
          rank: c.rank,
          phase: c.phase,
          skills: c.skills.map(sk => ({
            kind: sk.kind,
            name: sk.name,
            cost: sk.cost,
            desc: sk.desc,
            inscriptions: sk.inscriptions,
            grafts: sk.grafts,
            fieldPath: sk.fieldPath,
            source: sk.source,
            raw: sk.raw
          }))
        }))
      };
    }

    if (cats.equipment) {
      payload.categories.push('equipment');
      const equippedByOwner = {};
      const unequipped = [];
      const otherItems = [];
      Object.keys(bag).forEach(itemName => {
        if (!itemName || itemName === '$meta' || itemName === '__meta') return;
        const item = unwrapDeep(bag[itemName]);
        if (!item || typeof item !== 'object') {
          otherItems.push({ name: itemName, value: item });
          return;
        }
        const cat = String(item['类别'] || '').trim();
        const owner = String(item['装备者'] || '').trim();
        const rec = Object.assign({ 名称: itemName }, item);
        if (cat === '装备' || owner || item['部位']) {
          if (owner) {
            if (!equippedByOwner[owner]) equippedByOwner[owner] = [];
            equippedByOwner[owner].push(rec);
          } else {
            unequipped.push(rec);
          }
        } else {
          otherItems.push(rec);
        }
      });
      payload.data.equipment = { equippedByOwner, unequipped, otherBagItems: otherItems };
    }

    if (cats.traitsJobs) {
      payload.categories.push('traitsJobs');
      const teammatesTraits = {};
      Object.keys(team).forEach(k => {
        if (!k || k === '主角' || k === '$meta' || k === '__meta') return;
        const u = unwrapDeep(team[k]) || {};
        const entry = {};
        if (u['职业'] != null) entry['职业'] = u['职业'];
        if (u['阶位'] != null) entry['阶位'] = u['阶位'];
        if (u['相位'] != null) entry['相位'] = u['相位'];
        if (u['特质'] != null) entry['特质'] = u['特质'];
        if (u['专长与特质'] != null) entry['专长与特质'] = u['专长与特质'];
        if (Object.keys(entry).length) teammatesTraits[k] = entry;
      });
      payload.data.traitsAndJobs = {
        hero: {
          name: String(un(h['姓名'], '主角') || '主角').trim(),
          rank: un(h['阶位'], ''),
          phase: un(h['相位'], ''),
          growthArch: un(h['成长架构'], ''),
          traits: unwrapDeep(h['专长与特质']),
          jobSystem: unwrapDeep(jobs)
        },
        teammates: teammatesTraits
      };
    }

    if (cats.team) {
      payload.categories.push('team');
      const members = [];
      Object.keys(team).forEach(k => {
        if (!k || k === '$meta' || k === '__meta') return;
        const u = unwrapDeep(team[k]) || {};
        const b = bonds[k] ? unwrapDeep(bonds[k]) : null;
        members.push({
          charKey: k,
          name: k === '主角' ? String(un(h['姓名'], '主角') || '主角').trim() : k,
          inTeam: k === '主角' ? true : (u['在队'] !== false),
          outsource: k === '主角' ? false : (u['后勤外包'] === true),
          rank: u['阶位'] || '',
          phase: u['相位'] || '',
          job: u['职业'] || '',
          injury: u['伤势'] || '',
          harmony: u['谐能'] != null ? (u['谐能'] + '/' + (u['谐能上限'] != null ? u['谐能上限'] : '?')) : '',
          bond: b,
          raw: u
        });
      });
      payload.data.team = { count: members.length, members };
    }

    if (cats.preferences) {
      payload.categories.push('preferences');
      payload.data.preferences = collectFrontendPreferences(settingCtx);
    }

    if (cats.avatars) {
      payload.categories.push('avatars');
      payload.data.avatars = collectSafeAvatarsForExport();
    }

    return payload;
  }

  function formatExportReadableSummary(payload) {
    if (!payload || !payload.data) return '';
    const src = payload.source || {};
    const lines = [];
    lines.push('# ' + (src.cardName || '诺亚和弦') + ' · 大本营数据与设置导出');
    const metaBits = [
      src.heroName ? ('主角：' + src.heroName) : '',
      src.district ? ('大区：' + src.district + (src.location ? (' / ' + src.location) : '')) : '',
      src.date ? ('日期：' + src.date) : ''
    ].filter(Boolean);
    if (metaBits.length) lines.push('> ' + metaBits.join(' ｜ '));
    lines.push('');

    if (payload.data.skills) {
      const skData = payload.data.skills;
      lines.push('## 一、技能清单（范围：' + (skData.scope === 'all' ? '全队' : skData.scope) + '）');
      const chars = Array.isArray(skData.characters) ? skData.characters : [];
      if (!chars.length) lines.push('- 暂无角色技能记录。');
      chars.forEach(c => {
        lines.push('### ' + c.name + ' [' + c.role + (c.rank ? (' · ' + c.rank) : '') + (c.phase ? (' · ' + c.phase) : '') + ']');
        if (!c.skills || !c.skills.length) {
          lines.push('- （暂无已记录技能）');
        } else {
          c.skills.forEach((sk, idx) => {
            const tags = [];
            if (sk.cost) tags.push(sk.cost);
            if (sk.inscriptions && sk.inscriptions.length) tags.push('铭刻:' + sk.inscriptions.join('、'));
            if (sk.grafts && sk.grafts.length) tags.push('嫁接:' + sk.grafts.join('、'));
            lines.push((idx + 1) + '. **[' + sk.kind + '] ' + sk.name + '**' + (tags.length ? ('（' + tags.join(' ｜ ') + '）') : '') + (sk.desc ? ('：' + sk.desc) : ''));
          });
        }
      });
      lines.push('');
    }

    if (payload.data.equipment) {
      const eq = payload.data.equipment;
      lines.push('## 二、装备与行囊');
      const owners = Object.keys(eq.equippedByOwner || {});
      if (owners.length) {
        owners.forEach(ow => {
          lines.push('### 已装备 · ' + ow);
          (eq.equippedByOwner[ow] || []).forEach(it => {
            const bits = [it['部位'] ? ('部位:' + it['部位']) : '', it['品阶'] || it['品质'] || '', it['效果'] || it['说明'] || ''].filter(Boolean);
            lines.push('- **' + it['名称'] + '**' + (bits.length ? ('：' + bits.join(' ｜ ')) : ''));
          });
        });
      } else {
        lines.push('- 当前无已穿戴装备。');
      }
      if (eq.unequipped && eq.unequipped.length) {
        lines.push('### 未装备武装（' + eq.unequipped.length + ' 件）');
        eq.unequipped.forEach(it => {
          const bits = [it['部位'] || '', it['效果'] || it['说明'] || ''].filter(Boolean);
          lines.push('- ' + it['名称'] + (bits.length ? ('：' + bits.join(' ｜ ')) : ''));
        });
      }
      if (eq.otherBagItems && eq.otherBagItems.length) {
        lines.push('### 其他行囊物品（' + eq.otherBagItems.length + ' 项）');
        eq.otherBagItems.forEach(it => {
          const nm = it['名称'] || it.name || '物品';
          const cnt = it['数量'] != null ? (' ×' + it['数量']) : '';
          const eff = it['效果'] || it['说明'] || (it.value != null ? String(it.value) : '');
          lines.push('- ' + nm + cnt + (eff ? ('：' + eff) : ''));
        });
      }
      lines.push('');
    }

    if (payload.data.traitsAndJobs) {
      const tj = payload.data.traitsAndJobs;
      lines.push('## 三、特质与职业');
      const hero = tj.hero || {};
      lines.push('### 主角：' + (hero.name || '主角') + (hero.rank ? ('（' + hero.rank + (hero.phase ? (' · ' + hero.phase) : '') + '）') : ''));
      const tr = hero.traits;
      if (tr && typeof tr === 'object' && !Array.isArray(tr)) {
        Object.keys(tr).forEach(tk => {
          const arr = Array.isArray(tr[tk]) ? tr[tk] : (tr[tk] ? [tr[tk]] : []);
          if (arr.length) lines.push('- ' + tk + '：' + arr.join('；'));
        });
      } else if (tr) {
        lines.push('- 特质：' + String(tr));
      }
      const js = hero.jobSystem || {};
      if (js['战斗职业']) {
        const cj = js['战斗职业'];
        lines.push('- 战斗职业：' + (cj['职名'] || '未定') + '（' + (cj['职阶'] || '') + ' · ' + (cj['熟练度'] || '') + '）｜ 已装战技：' + ((Array.isArray(cj['已装配战技']) && cj['已装配战技'].length) ? cj['已装配战技'].join('、') : '无'));
      }
      if (js['生活职业']) {
        const lj = js['生活职业'];
        lines.push('- 生活职业：' + (lj['职名'] || '未定') + '（' + (lj['职阶'] || '') + '）' + (lj['副生计方向'] ? ('｜副生计：' + lj['副生计方向']) : ''));
      }
      const tmKeys = Object.keys(tj.teammates || {});
      if (tmKeys.length) {
        lines.push('### 队友职业与特质');
        tmKeys.forEach(nm => {
          const u = tj.teammates[nm] || {};
          const bits = [u['职业'] ? ('职业:' + u['职业']) : '', u['阶位'] || '', u['相位'] || '', u['特质'] ? ('特质:' + (Array.isArray(u['特质']) ? u['特质'].join('、') : String(u['特质']))) : ''].filter(Boolean);
          lines.push('- **' + nm + '**：' + bits.join(' ｜ '));
        });
      }
      lines.push('');
    }

    if (payload.data.team) {
      const tm = payload.data.team;
      lines.push('## 四、队伍编成（共 ' + (tm.count || 0) + ' 人）');
      (tm.members || []).forEach(m => {
        const st = m.charKey === '主角' ? '主角' : (m.inTeam ? '出战中' : (m.outsource ? '后勤外包' : '待命中'));
        const fav = (m.bond && m.bond['好感度'] != null) ? ('好感 ' + m.bond['好感度']) : '';
        const bits = [st, m.rank, m.phase, m.job, m.harmony ? ('谐能 ' + m.harmony) : '', m.injury ? ('伤势:' + m.injury) : '', fav].filter(Boolean);
        lines.push('- **' + m.name + '**：' + bits.join(' ｜ '));
      });
      lines.push('');
    }

    if (payload.data.preferences) {
      const pf = payload.data.preferences;
      lines.push('## 五、大本营与前端偏好设置');
      if (pf.campSwitches && pf.campSwitches.length) {
        lines.push('### 注册功能开关（' + pf.campSwitches.length + ' 项）');
        pf.campSwitches.forEach(s => {
          lines.push('- ' + s.label + ' (`' + s.id + '`)：' + (s.enabled ? '开启' : '关闭'));
        });
      }
      const lsKeys = Object.keys(pf.localStorage || {});
      lines.push('### 本地偏好键值（' + lsKeys.length + ' 项，已自动脱敏）');
      if (!lsKeys.length) {
        lines.push('- （当前无自定义本地偏好）');
      } else {
        lsKeys.sort().forEach(k => {
          const v = pf.localStorage[k];
          const vs = typeof v === 'string' ? v : JSON.stringify(v);
          lines.push('- `' + k + '` = ' + (vs.length > 160 ? (vs.slice(0, 160) + '…') : vs));
        });
      }
      lines.push('');
    }
    if (payload.data.avatars) {
      const av = payload.data.avatars;
      const npcCnt = Object.keys(av.npcAvatars || {}).length;
      lines.push('## 六、自定义头像（可选）');
      lines.push('- 主角头像：' + (av.heroAvatar ? '已包含（已压缩安全光栅图）' : '未设置'));
      lines.push('- 自定义 NPC 头像：' + npcCnt + ' 条（完整数据见 JSON 导出）');
      lines.push('');
    }
    return lines.join('\n').trim();
  }

  function notifyExportFeedback(msg, isWarn) {
    state.exportMsg = String(msg || '');
    state.exportMsgWarn = Boolean(isWarn);
    try {
      if (P.toastr) {
        if (isWarn && typeof P.toastr.warning === 'function') P.toastr.warning(state.exportMsg);
        else if (typeof P.toastr.success === 'function') P.toastr.success(state.exportMsg);
        else if (typeof P.toastr.info === 'function') P.toastr.info(state.exportMsg);
      }
    } catch (e) {}
    render();
  }

  function copyTextWithFallback(text, onDone) {
    const str = String(text || '');
    const finish = (ok) => { if (typeof onDone === 'function') onDone(ok); };
    const legacyCopy = () => {
      try {
        const ta = doc.createElement('textarea');
        ta.value = str;
        ta.setAttribute('readonly', 'readonly');
        ta.style.cssText = 'position:fixed;top:-9999px;left:-9999px;opacity:0;';
        (doc.body || doc.documentElement).appendChild(ta);
        ta.focus();
        ta.select();
        ta.setSelectionRange(0, str.length);
        const ok = Boolean(doc.execCommand && doc.execCommand('copy'));
        ta.remove();
        return ok;
      } catch (e) { return false; }
    };
    const nav = (P && P.navigator) || (typeof navigator !== 'undefined' ? navigator : null);
    if (nav && nav.clipboard && typeof nav.clipboard.writeText === 'function') {
      nav.clipboard.writeText(str).then(() => finish(true)).catch(() => finish(legacyCopy()));
      return;
    }
    finish(legacyCopy());
  }

  function downloadJsonText(filename, jsonStr) {
    try {
      const BlobCtor = (P && P.Blob) || (typeof Blob !== 'undefined' ? Blob : null);
      const UrlObj = (P && P.URL) || (typeof URL !== 'undefined' ? URL : null);
      if (!BlobCtor || !UrlObj || typeof UrlObj.createObjectURL !== 'function') return false;
      const blob = new BlobCtor([String(jsonStr || '')], { type: 'application/json;charset=utf-8' });
      const url = UrlObj.createObjectURL(blob);
      const a = doc.createElement('a');
      a.href = url;
      a.download = filename || 'noah-camp-export.json';
      a.style.display = 'none';
      (doc.body || doc.documentElement).appendChild(a);
      a.click();
      setTimeout(() => {
        try { a.remove(); } catch (e) {}
        try { UrlObj.revokeObjectURL(url); } catch (e) {}
      }, 400);
      return true;
    } catch (e) {
      return false;
    }
  }

  const CAMP_DEFAULT_GM_PRESETS = [
    {
      id: 'battle_commission',
      icon: '⚔',
      label: '战斗委托',
      order: 10,
      primary: true,
      dedupeKey: 'GM 导演·战斗委托',
      buildPrompt(ctx) {
        const area = String((ctx && (ctx.area || ctx.zone)) || '当前大区').trim();
        const seed = String((ctx && ctx.seed) || '').trim();
        const tail = seed ? ('（灵感种子：' + seed + '）') : '';
        return '【GM 导演·战斗委托】请以 GM 身份按当前大区「' + area + '」、队伍位阶与剧情进度，生成 1 条含战斗遭遇的正式委托' + tail + '，同步写入 /任务 与 /战斗/敌方。';
      }
    },
    {
      id: 'noncombat_commission',
      icon: '🎭',
      label: '非战委托',
      order: 20,
      dedupeKey: 'GM 导演·非战委托',
      buildPrompt(ctx) {
        const area = String((ctx && (ctx.area || ctx.zone)) || '当前大区').trim();
        const seed = String((ctx && ctx.seed) || '').trim();
        const tail = seed ? ('（灵感种子：' + seed + '）') : '';
        return '【GM 导演·非战委托】请以 GM 身份按当前大区「' + area + '」生成 1 条纯日常/探案/交涉/演出类的非战斗委托' + tail + '，同步写入 /任务（不强行开战）。';
      }
    },
    {
      id: 'open_orig_arc',
      icon: '✨',
      label: '开原创线',
      order: 30,
      dedupeKey: 'GM 导演·开启原创剧情',
      buildPrompt(ctx) {
        const area = String((ctx && (ctx.area || ctx.zone)) || '当前大区').trim();
        const seed = String((ctx && ctx.seed) || '').trim();
        const tail = seed ? ('（灵感种子：' + seed + '）') : '';
        return '【GM 导演·开启原创剧情】请以 GM 身份按当前大区「' + area + '」立即具象化 1 条新的多段原创剧情线' + tail + '，同步写入 /原创剧情（第1/4段·已知或风声），勿重复写入 /任务。';
      }
    },
    {
      id: 'free_director',
      icon: '🎬',
      label: '自由导演',
      order: 40,
      dedupeKey: 'GM 自由导演',
      buildPrompt(ctx) {
        const area = String((ctx && (ctx.area || ctx.zone)) || '当前大区').trim();
        const seed = String((ctx && ctx.seed) || '').trim();
        return '【GM 自由导演】请以 GM 身份在「' + area + '」按以下导演意图推进剧情：' + (seed || '结合当前人物关系与局势，自由编排一段出彩的剧情转折、偶遇或突发状况') + '（同步按需更新对应变量表，严禁破坏四表互斥）。';
      }
    },
    {
      id: 'custom_boss',
      icon: '🎛',
      label: '直配BOSS',
      order: 50,
      onClick(ctx) {
        if (ctx && typeof ctx.closeCamp === 'function') ctx.closeCamp();
        try {
          const topWin = (() => { try { return window.top || P; } catch (_) { return P; } })();
          const h25d = (topWin && topWin.ChordHost25D) || P.ChordHost25D || null;
          const bApi = P.ChordBattleEngine || (P.ChordHost && P.ChordHost.battle) || null;
          if (bApi && typeof bApi.openSandboxTrial === 'function') {
            bApi.openSandboxTrial({ source: 'CampGmDirectBoss', scene: 'GM直配BOSS · 沙盒战盘' });
          } else if (h25d && typeof h25d.openBattle === 'function') {
            h25d.openBattle({ force: true, source: 'CampGmDirectBoss' });
          } else if (bApi && typeof bApi.open === 'function') {
            bApi.open({ force: true });
          } else {
            showSubMsg('战盘未就绪', '未检测到「和弦交互战斗25D · 活沙盒战盘」脚本，请检查是否已启用。');
          }
        } catch (e) {}
      }
    }
  ];

  function ensureCampGmPresets() {
    const gmApi = P.ChordHost && P.ChordHost.gm;
    if (gmApi && typeof gmApi.registerPreset === 'function') {
      CAMP_DEFAULT_GM_PRESETS.forEach(def => {
        if (!gmApi.getPreset || !gmApi.getPreset(def.id)) {
          try { gmApi.registerPreset(def); } catch (e) {}
        }
      });
      return gmApi;
    }
    if (P.ChordHost && typeof P.ChordHost === 'object') {
      P.ChordHost._pendingGm = Array.isArray(P.ChordHost._pendingGm) ? P.ChordHost._pendingGm : [];
      CAMP_DEFAULT_GM_PRESETS.forEach(def => {
        if (!P.ChordHost._pendingGm.some(x => x && x.id === def.id)) P.ChordHost._pendingGm.push(def);
      });
    }
    return null;
  }

  function listCampGmPresets(ctx) {
    const gmApi = ensureCampGmPresets();
    if (gmApi && typeof gmApi.listPresets === 'function') {
      const list = gmApi.listPresets(ctx || {});
      if (Array.isArray(list) && list.length) return list;
    }
    return CAMP_DEFAULT_GM_PRESETS.slice();
  }

  const CAMP_PACE_OPTS = [
    { k: '自动', label: '自动' },
    { k: '缓慢', label: '缓慢' },
    { k: '标准', label: '标准' },
    { k: '紧凑推进', label: '紧凑推进' },
    { k: '直接搞事', label: '直接搞事' },
  ];
  function normalizeCampPaceKey(raw) {
    const s = String(raw || '').trim();
    if (!s || s === '自动') return '自动';
    if (s === '静默') return '静默';
    if (/^(缓慢|慢享|日常慢享|慢热|慢节奏|慢)$/.test(s)) return '缓慢';
    if (s === '标准') return '标准';
    if (/^(紧凑|紧凑推进)$/.test(s)) return '紧凑推进';
    if (/^(搞事|直接搞事|风暴)$/.test(s)) return '直接搞事';
    return s;
  }
  let _paceToastTimer = 0;
  function showPaceToast(msg) {
    try {
      const old = doc.getElementById('nj-camp-pace-toast');
      if (old && old.parentNode) old.parentNode.removeChild(old);
      if (_paceToastTimer) { clearTimeout(_paceToastTimer); _paceToastTimer = 0; }
      const el = doc.createElement('div');
      el.id = 'nj-camp-pace-toast';
      el.className = 'nj-pace-toast';
      el.textContent = String(msg || '');
      (doc.body || doc.documentElement).appendChild(el);
      _paceToastTimer = setTimeout(() => {
        _paceToastTimer = 0;
        try { if (el.parentNode) el.parentNode.removeChild(el); } catch (_) {}
      }, 1500);
    } catch (_) {}
  }

  function getWaveLabel(wid) {
    const map = { '自动': '自动', '缓慢': '缓慢（舒缓漫游）', '日常慢享': '日常慢享', '紧凑推进': '紧凑推进', '直接搞事': '直接搞事', '标准': '标准（松弛推进）', '风暴': '风暴（高频催化）', '静默': '静默（暂停推进）' };
    return map[wid] || String(wid || '');
  }

  function resolveBone(sd) {
    if (state.previewBone) return state.previewBone;
    const w = sd['世界'] || {}, cr = sd['回廊'] || {};
    const dz = getDefaultZone();
    const dist = String(un(w['当前大区'], dz));
    const rk = (un(cr['类型'], '无') === '心象' || un(cr['类型'], '无') === '残界' || /虚回廊|心象|残界/.test(dist)) ? '虚回廊' : (WorldAliveCore.detectRegion(dist) || dist || dz);
    return getRegionMetaFallback(rk).bone;
  }

  async function refreshChatLoreState(sd) {
    if (state.dossierLoaded) return;
    state.dossierLoaded = true;
    try {
      if (typeof getChatWorldbookName === 'function' && typeof getWorldbook === 'function') {
        const wbName = getChatWorldbookName('current');
        if (wbName) {
          const entries = await getWorldbook(wbName);
          if (Array.isArray(entries)) {
            entries.forEach(en => {
              const nm = String(en.name || en.comment || '');
              if (nm.indexOf('[档案]') === 0) state.dossierText = String(en.content || '');
              if (nm.indexOf('[在册同伴]') === 0) state.enrolledNames[nm.replace('[在册同伴]', '').trim()] = true;
              if (nm.indexOf('[人物档案]') === 0) state.enrolledNames[nm.replace('[人物档案]', '').trim()] = true;
            });
            if (state.open) render();
          }
        }
      }
    } catch (e) {}
  }

  /* 修复版 applyUse()：覆盖主角 + 在场 + 后台待命全队友，并清掉已治愈伤势后缀 */
  function applyUse(itemKey, tg) {
    const WOUND = ['完好', '轻伤', '重伤', '濒危', '倒下'];
    return writeLatestStat(sd => {
      const bag = sd['背包'] || {}, it = bag[itemKey];
      if (!it) return false;
      const eff = String(un(it['效果'], '')), team = sd['队伍'] || {}, u = team[tg];
      const notes = [];
      const wLvl = /伤势回复至完好|伤势全满/.test(eff) ? 9 : (/伤势回复([一两二三123])档/.exec(eff) ? ({ '一': 1, '两': 2, '二': 2, '三': 3, '1': 1, '2': 2, '3': 3 })[RegExp.$1] : (/清除轻伤|治疗轻伤|回复伤势|恢复伤势/.test(eff) ? 1 : 0));
      if (wLvl && u) {
        const rawW = String(un(u['伤势'], '完好'));
        let curI = 0;
        for (let wi = WOUND.length - 1; wi >= 0; wi--) { if (rawW.indexOf(WOUND[wi]) >= 0) { curI = wi; break; } }
        const nextI = Math.max(0, curI - wLvl);
        if (nextI !== curI) {
          const keepBacklash = /解放反噬·脱力/.test(rawW);
          const nextW = keepBacklash ? (WOUND[nextI] + '·解放反噬·脱力') : WOUND[nextI];
          u['伤势'] = nextW;
          notes.push('伤势 ' + rawW + '→' + nextW);
        }
      }
      const mH = /谐能\s*(?:\+|＋|回复)\s*(\d+)/.exec(eff);
      if (mH && u) {
        const mx = Number(un(u['谐能上限'], harmCapByTier(un(u['阶位'], '三阶·锐锋'))));
        const ch = Number(un(u['谐能'], 0)), nh = Math.min(mx, ch + Number(mH[1]));
        if (nh !== ch) { u['谐能'] = nh; notes.push('谐能 ' + ch + '→' + nh); }
      }
      const mS = /理智\s*(?:\+|＋|回复)\s*(\d+)/.exec(eff), calm = /解除失谐/.test(eff);
      if (mS || calm) {
        const addS = mS ? Number(mS[1]) : 0;
        if (tg === '主角') {
          const top = Number(un(sd['主角']['理智上限'], 100)) || 100, cs = Number(un(sd['主角']['理智'], 100));
          let ns = addS ? Math.min(top, cs + addS) : cs; if (calm) ns = Math.max(ns, 30);
          if (ns !== cs) { sd['主角']['理智'] = ns; notes.push('理智 ' + cs + '→' + ns); }
        } else if ((sd['在场角色'] || {})[tg]) {
          const cs = Number(un(sd['在场角色'][tg]['理智'], 100));
          let ns = addS ? Math.min(100, cs + addS) : cs; if (calm) ns = Math.max(ns, 30);
          if (ns !== cs) { sd['在场角色'][tg]['理智'] = ns; notes.push('理智 ' + cs + '→' + ns); }
        } else if (u) {
          const cs = Number(un(u['理智'], 80));
          let ns = addS ? Math.min(100, cs + addS) : cs; if (calm) ns = Math.max(ns, 30);
          if (ns !== cs) { u['理智'] = ns; notes.push('理智(后台) ' + cs + '→' + ns); }
        }
      }
      if (/便携式微调音叉/.test(itemKey) || /失谐.*2\/3|1\/3.*2\/3|微调音叉/.test(eff)) {
        const heroNm = String(un((sd['主角'] || {})['姓名'], '')).trim();
        const matchWearer = (w) => w === tg || (tg === '主角' && heroNm && w === heroNm);
        const gearKeys = Object.keys(bag).filter(gk => bag[gk] && un(bag[gk]['类别'], '') === '装备' && /^1\/3/.test(String(un(bag[gk]['校准'], ''))));
        const pickedGear = gearKeys.find(gk => matchWearer(String(un(bag[gk]['装备者'], '')).trim())) || gearKeys[0];
        if (pickedGear) {
          bag[pickedGear]['校准'] = '2/3';
          notes.push('校准稳固 ' + pickedGear + ' (1/3→2/3)');
        }
      }
      if (!notes.length) { showSubMsg('暂无可回复项', tg + ' 当前状态良好（或无 1/3 失谐装备），未扣除【' + itemKey + '】。'); return false; }
      it['数量'] = (Number(un(it['数量'], 1)) || 1) - 1;
      if (it['数量'] <= 0) delete bag[itemKey];
      return true;
    }, '为 ' + tg + ' 使用【' + itemKey + '】');
  }

  /* ROSTER[名] = [阶位, 相位, 定位, 招式[], 本命武装[名称,类别,品质,契合]|null, 职业锚点[战斗职,核心职阶技,生活职,队内红利,场外指令]|null]
     第 6 项只有常驻核心同行者有值，其余为 null；战斗职默认按阶位换算，生活职支持低战高生解耦（职名自带全/半角括号职阶如「（专精）」时优先采用并剥离重复括号）。 */
  function rosterJob(name) {
    const j = (ROSTER[name] || [])[5];
    return Array.isArray(j) && j.length >= 5 && j[0] && j[2] ? j : null;
  }
  function jobTierByRank(tier) {
    const n = rankNum(tier);
    return n >= 9 ? '宗师' : (n >= 7 ? '大师' : (n >= 5 ? '专精' : (n >= 3 ? '熟练' : '见习')));
  }
  function parseJobTier(rawName, fallbackRank) {
    const s = String(rawName || '').trim();
    const m = s.match(/[（(](见习|熟练|熟手|进阶|专精|大师|宗师)[）)]/);
    const rawTier = m ? m[1] : jobTierByRank(fallbackRank);
    const tier = (rawTier === '进阶' || rawTier === '熟手') ? '熟练' : rawTier;
    const name = m ? s.replace(/\s*[（(](见习|熟练|熟手|进阶|专精|大师|宗师)[）)]\s*/g, '').trim() : s;
    return { name: name || s, tier };
  }
  /* /队伍/名/职业 快捷字段，口径同《双轨专属职业系统完整规范》第九节 */
  function fmtJob(j, tier) {
    if (!j) return '';
    const cb = parseJobTier(j[0], tier);
    const lf = parseJobTier(j[2], tier);
    return '战·' + cb.name + '(' + cb.tier + ')[' + j[1] + '] / 生·' + lf.name + '(' + lf.tier + ')[' + j[3] + '｜' + j[4] + ']';
  }

  /* 3.0 邀请入队（写入招式数组与阶位+2，绝不写招式1~3） */
  function inviteFromRoster(name) {
    const info = ROSTER[name] || ['三阶·锐锋', '无相', '突击', ['引子·协同突进 | 无相 | 消耗 0 | 威力 26 | 射程 0-2 | 描述：借队友节奏突进试探并蓄积谐能 | @释放 => 己.回谐能(1)'], null, null];
    const rank = info[0], phase = info[1], role = info[2], mv = info[3] || [], g = info[4], job = rosterJob(name);
    const hMax = harmCapByTier(rank);
    const expCap = rankNum(rank) <= 3 ? 3 : (rankNum(rank) <= 6 ? 5 : (rankNum(rank) <= 8 ? 8 : 10));
    writeLatestStat(sd => {
      sd['队伍'] = sd['队伍'] || {};
      const ex = sd['队伍'][name];
      if (ex) {
        ex['在队'] = true;
        if (!Array.isArray(ex['招式']) && mv.length) ex['招式'] = mv.slice();
        if (!ex['谐能上限']) ex['谐能上限'] = hMax;
        if (job && !un(ex['职业'], '')) ex['职业'] = fmtJob(job, un(ex['阶位'], rank));
      } else {
        sd['队伍'][name] = { 阶位: rank, 相位: phase, 定位: role, 伤势: '完好', 谐能: hMax, 谐能上限: hMax, 在队: true, 历练: '0/' + expCap, 招式: mv.slice() };
        if (job) sd['队伍'][name]['职业'] = fmtJob(job, rank);
      }
      if (g && g[0]) {
        sd['背包'] = sd['背包'] || {};
        const b = sd['背包'], bp = '绑定本命武装；', slot = g[1] || '武器';
        const hasOwn = Object.keys(b).some(bn => b[bn] && un(b[bn]['装备者'], '') === name && String(un(b[bn]['效果'], '')).indexOf(bp) === 0);
        const slotBusy = Object.keys(b).some(bn => b[bn] && un(b[bn]['类别'], '') === '装备' && un(b[bn]['装备者'], '') === name && un(b[bn]['部位'], '') === slot);
        if (!hasOwn && !b[g[0]]) b[g[0]] = { 类别: '装备', 数量: 1, 品质: g[2] || '蓝', 效果: bp + g[3], 部位: slot, 装备者: slotBusy ? '' : name, 校准: '' };
      }
      return true;
    }, '邀请 ' + name + ' 入队');
  }

  /* 方案 A：转正入册写入当前存档聊天世界书（与 主角人设归档_写世界书.js 协同保护） */
  async function enrollNpcToWorldbook(name, sd) {
    const p = (sd['在场角色'] || {})[name] || {}, b = (sd['羁绊'] || {})[name] || {}, u = (sd['队伍'] || {})[name] || {};
    const entryName = '[人物档案] ' + name;
    const legacyName = '[在册同伴] ' + name;
    const rank = un(u['阶位'], '三阶·锐锋');
    const phase = un(u['相位'], '岚');
    const lineage = un(u['谱系'], '') || un(p['谱系'], '') || un(u['血脉'], '');
    const outfit = un(p['衣着与姿态'], '');
    const job = un(u['职业'], '');
    const traits = Array.isArray(u['特质']) ? u['特质'].filter(Boolean) : [];
    const moves = Array.isArray(u['招式']) ? u['招式'].filter(Boolean) : [];
    const relRole = un(b['关系定位'], '');
    const impress = un(b['认知印象'], '经长期并肩作战而正式入册的同伴');
    const dark = un(p['暗面弱点'], '重视主角承诺，以活人视角独立行动');
    const body = [
      '姓名：' + name,
      lineage ? ('谱系与血脉：' + lineage) : '',
      outfit ? ('外貌与常服锚点：' + outfit) : '',
      '阶位：' + rank + ' ｜ 相位：' + phase,
      '双轨职业：' + (job || '战·特招同行者(见习) / 生·据点协律员(见习)'),
      traits.length ? ('特质：' + traits.join('；')) : '',
      moves.length ? ('核心招式：' + moves.join(' / ')) : '',
      '关系与印象：' + (relRole ? (relRole + '｜') : '') + impress,
      '暗面与行事底线：' + dark
    ].filter(Boolean).join('\n');

    let wroteWb = false;
    try {
      if (typeof getOrCreateChatWorldbook === 'function' && typeof getWorldbook === 'function') {
        const wbName = await getOrCreateChatWorldbook('current');
        if (wbName) {
          const existing = await getWorldbook(wbName);
          const found = Array.isArray(existing) ? existing.find(e => { const nm = e.name || e.comment; return nm === entryName || nm === legacyName; }) : null;
          if (found && typeof updateWorldbookWith === 'function') {
            const matchName = found.name || found.comment;
            await updateWorldbookWith(wbName, list => list.map(e => {
              if ((e.name || e.comment) !== matchName) return e;
              const prevKeys = (e.strategy && Array.isArray(e.strategy.keys)) ? e.strategy.keys.slice() : [];
              if (prevKeys.indexOf(name) < 0) prevKeys.unshift(name);
              return Object.assign({}, e, { name: entryName, content: body, enabled: true, strategy: Object.assign({}, e.strategy || {}, { type: 'selective', keys: prevKeys, scan_depth: 4 }) });
            }));
            wroteWb = true;
          } else if (typeof createWorldbookEntries === 'function') {
            await createWorldbookEntries(wbName, [{ name: entryName, enabled: true, strategy: { type: 'selective', keys: [name], scan_depth: 4 }, position: { type: 'at_depth', role: 'system', depth: 4, order: 250 }, recursion: { prevent_incoming: true, prevent_outgoing: true }, content: body }]);
            wroteWb = true;
          }
        }
      }
    } catch (e) {}
    state.enrolledNames[name] = true;
    const hMax = harmCapByTier(rank);
    const expCap = rankNum(rank) <= 3 ? 3 : (rankNum(rank) <= 6 ? 5 : (rankNum(rank) <= 8 ? 8 : 10));
    writeLatestStat(d => {
      d['队伍'] = d['队伍'] || {};
      if (!d['队伍'][name]) {
        const nu = {
          阶位: rank,
          相位: phase,
          伤势: '完好',
          谐能: hMax,
          谐能上限: hMax,
          在队: false,
          历练: '0/' + expCap,
          职业: (job || '战·特招同行者(见习) / 生·据点协律员(见习)').replace(/（已入册）$/, '') + '（已入册）',
          特质: [],
          招式: [
            '引子·协同援护 | ' + phase + ' | 消耗 0 | 威力 24 | 射程 1-3 | 描述：远程牵制援护队友并积蓄谐能 | @释放 => 己.回谐能(1)',
            '变奏·生态共鸣 | ' + phase + ' | 消耗 1 | 威力 30 | 射程 1-3 | 描述：借共鸣声波压敌并为全队展开护盾 | @释放 => 我方全体.护盾(18)'
          ]
        };
        if (lineage) nu['谱系'] = lineage;
        d['队伍'][name] = nu;
      } else {
        d['队伍'][name]['职业'] = String(un(d['队伍'][name]['职业'], '战·特招同行者(见习) / 生·据点协律员(见习)')).replace(/（已入册）$/, '') + '（已入册）';
        if (lineage && !un(d['队伍'][name]['谱系'], '')) d['队伍'][name]['谱系'] = lineage;
        if (!Array.isArray(d['队伍'][name]['特质'])) d['队伍'][name]['特质'] = [];
        if (!d['队伍'][name]['谐能上限']) d['队伍'][name]['谐能上限'] = hMax;
      }
      return true;
    }, '将「' + name + '」转正入册' + (wroteWb ? '（已写入存档世界书）' : '（已入待命花名册）'));
    showSubMsg('转正入册完成', wroteWb ? ('已将「' + entryName + '」以绿灯关键词条目写入当前存档世界书。') : ('已写入队伍待命册（当前环境未开放写世界书接口）。'));
  }

  function getViewportBox() {
    const vv = P.visualViewport;
    const w = Math.max(240, Math.round((vv && vv.width) || P.innerWidth || (doc.documentElement && doc.documentElement.clientWidth) || 360));
    const h = Math.max(240, Math.round((vv && vv.height) || P.innerHeight || (doc.documentElement && doc.documentElement.clientHeight) || 640));
    const top = Math.max(0, Math.round((vv && vv.offsetTop) || 0));
    const left = Math.max(0, Math.round((vv && vv.offsetLeft) || 0));
    return { top, left, width: w, height: h };
  }

  function syncOverlayViewport(el) {
    if (!el) return;
    const vp = getViewportBox();
    el.style.setProperty('--nj-vp-top', vp.top + 'px');
    el.style.setProperty('--nj-vp-left', vp.left + 'px');
    el.style.setProperty('--nj-vp-w', vp.width + 'px');
    el.style.setProperty('--nj-vp-h', vp.height + 'px');
    el.style.top = vp.top + 'px';
    el.style.left = vp.left + 'px';
    el.style.right = 'auto';
    el.style.bottom = 'auto';
    el.style.width = vp.width + 'px';
    el.style.height = vp.height + 'px';
  }

  let _dirtyCampVpDuringBattle = false;
  let _dirtyCampRefreshDuringBattle = false;
  let subOpen = false;
  let _vpRaf = 0;
  let _campStyleNode = null;
  let _refreshTimer = null;
  function _flushCampViewports() {
    _vpRaf = 0;
    if (_campCleaned || (!state.open && !subOpen)) return;
    if (P && P.__njBattleOpen) {
      _dirtyCampVpDuringBattle = true;
      return;
    }
    const ov = doc.getElementById(OVERLAY_ID);
    if (ov && !ov.classList.contains('nj-hidden')) syncOverlayViewport(ov);
    const sm = doc.getElementById(SUBMODAL_ID);
    if (sm && !sm.classList.contains('nj-hidden')) syncOverlayViewport(sm);
    const navM = doc.getElementById(NPC_AVATAR_MODAL_ID);
    if (navM && !navM.classList.contains('nj-hidden')) syncOverlayViewport(navM);
  }
  function syncAllCampViewports() {
    if (!state.open && !subOpen) return;
    if (P && P.__njBattleOpen) {
      _dirtyCampVpDuringBattle = true;
      return;
    }
    if (_vpRaf) return;
    const raf = (P && typeof P.requestAnimationFrame === 'function') ? P.requestAnimationFrame.bind(P) : (typeof requestAnimationFrame === 'function' ? requestAnimationFrame : null);
    if (raf) {
      try {
        _vpRaf = raf(_flushCampViewports);
      } catch (e) {
        _vpRaf = 0;
        _flushCampViewports();
      }
    } else {
      _flushCampViewports();
    }
  }

  function ensureStyleMounted() {
    if (_campCleaned) return;
    if (_campStyleNode && _campStyleNode.isConnected && _campStyleNode.id === STYLE_ID) return;
    let st = doc.getElementById(STYLE_ID);
    try {
      if (typeof doc.querySelectorAll === 'function') {
        const list = doc.querySelectorAll('#' + STYLE_ID);
        for (let i = 1; i < list.length; i++) { try { list[i].remove(); } catch (e) {} }
      }
    } catch (e) {}
    if (!st) { st = doc.createElement('style'); st.id = STYLE_ID; doc.head.appendChild(st); }
    if (st.textContent !== CSS) st.textContent = CSS;
    _campStyleNode = st;
  }

  function showSubMsg(title, body) {
    if (_campCleaned) return;
    ensureStyleMounted();
    let sub = doc.getElementById(SUBMODAL_ID);
    try {
      if (typeof doc.querySelectorAll === 'function') {
        const list = doc.querySelectorAll('#' + SUBMODAL_ID);
        for (let i = 1; i < list.length; i++) { try { list[i].remove(); } catch (e) {} }
      }
    } catch (e) {}
    if (!sub) { sub = doc.createElement('div'); sub.id = SUBMODAL_ID; sub.className = 'nj-submodal nj-hidden'; }
    const mountRoot = doc.body || doc.documentElement;
    if (sub.parentNode !== mountRoot) mountRoot.appendChild(sub);
    sub.setAttribute('data-bone', resolveBone(readLatestStat()));
    sub.innerHTML = '<div class="nj-submodal-box"><div style="font-family:var(--nj-serif);font-weight:700;margin-bottom:6px">' + esc(title) + '</div><div style="font-size:12px;line-height:1.6">' + esc(body) + '</div><div style="margin-top:10px;text-align:right"><button type="button" class="nj-btn xs primary" data-nj-close-sub="1">确定</button></div></div>';
    sub.classList.remove('nj-hidden');
    subOpen = true;
    syncOverlayViewport(sub);
  }

  function ensureOverlay() {
    if (_campCleaned) return null;
    ensureStyleMounted();
    let ov = doc.getElementById(OVERLAY_ID);
    try {
      if (typeof doc.querySelectorAll === 'function') {
        const list = doc.querySelectorAll('#' + OVERLAY_ID);
        for (let i = 1; i < list.length; i++) { try { list[i].remove(); } catch (e) {} }
      }
    } catch (e) {}
    if (!ov) {
      ov = doc.createElement('div');
      ov.id = OVERLAY_ID;
      ov.className = 'nj-camp-overlay nj-hidden';
    }
    const mountRoot = doc.body || doc.documentElement;
    if (ov.parentNode !== mountRoot) mountRoot.appendChild(ov);
    return ov;
  }

  function render() {
    if (_campCleaned) return;
    const ov = ensureOverlay();
    if (!ov) return;
    if (!state.open) { ov.classList.add('nj-hidden'); return; }
    ov.classList.remove('nj-hidden');
    ov.classList.toggle('is-fullscreen', !!state.fullscreen);
    syncOverlayViewport(ov);
    const sd = readLatestStat();
    const bone = resolveBone(sd);
    ov.setAttribute('data-bone', bone);

    const w = sd['世界'] || {}, h = sd['主角'] || {}, jobs = sd['主角职业系统'] || {}, team = sd['队伍'] || {}, bag = sd['背包'] || {}, rec = sd['记录'] || {}, cr = sd['回廊'] || {}, bt = sd['战斗'] || {};
    const dz = getDefaultZone();
    const dist = String(un(w['当前大区'], dz)), loc = String(un(w['具体地点'], un(w['当前地点'], '')));
    const rk = (un(cr['类型'], '无') === '心象' || un(cr['类型'], '无') === '残界' || /虚回廊|心象|残界/.test(dist)) ? '虚回廊' : (WorldAliveCore.detectRegion(dist) || dist || dz);
    const meta = getRegionMetaFallback(rk);
    const bState = resolveBattleState(sd);
    const inHub = isInSafeHub(sd, bState);
    const curFloorId = typeof getLastMessageId === 'function' ? getLastMessageId() : 'latest';
    let leftHtml = '', rightHtml = '', subTabsHtml = '', singleCol = false;

    if (state.tab === 'camp') {
      const dutyList = Object.keys(team).filter(n => n !== '主角' && un(team[n]['在队'], true) === false && Number(un(((sd['羁绊'] || {})[n] || {})['好感度'], 0)) >= 20);
      leftHtml += '<div class="nj-box"><div class="nj-box-hd"><span>安全据点值日与待命同行者</span><span class="nj-badge ' + (inHub ? 'ok' : '') + '">' + (inHub ? '已入安全据点' : '野营/战区中') + '</span></div>' +
        (inHub ? ('<div style="font-size:12px">今日待命轮值：' + (dutyList.length ? dutyList.map(d => '<b>' + esc(d) + '</b>').join('、') : '<span class="nj-muted">暂无</span>') + '</div><div class="nj-muted" style="margin-top:3px">可对好感 ≥60 待命同伴指派【离队' + gl('后勤外包') + '】（限 2 位）。</div>') : '<div class="nj-muted">不在固定据点，值日共修与外包返回据点后开放。</div>') + '</div>';

      const cj = jobs['战斗职业'] || {}, lib = Array.isArray(cj['战技库']) ? cj['战技库'] : [], eq = Array.isArray(cj['已装配战技']) ? cj['已装配战技'] : [], cap = Number(un(cj['槽位上限'], 1)) || 1;
      const mergedLib = Array.from(new Set([...eq, ...lib]));
      leftHtml += '<div class="nj-box"><div class="nj-box-hd"><span>主角战技库装配</span><span class="nj-tnum">已装 ' + eq.length + '/' + cap + ' 槽</span></div>' +
        '<div class="nj-muted" style="margin-bottom:6px">战斗职业：<b>' + esc(un(cj['职名'], '未定')) + '</b>（' + esc(un(cj['职阶'], '见习')) + ' · ' + esc(un(cj['熟练度'], '0/4')) + '）' + (inHub ? '' : ' ｜ <span style="color:var(--nj-warn)">仅限安全据点换槽</span>') + '</div>' +
        (mergedLib.length ? mergedLib.map(sk => {
          const isOn = eq.indexOf(sk) >= 0;
          return '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:5px 7px;border:1px solid var(--nj-line-soft);background:var(--nj-paper);margin-bottom:4px"><span style="font-size:12.5px">' + esc(sk) + '</span><button type="button" class="nj-btn xs ' + (isOn ? 'primary' : '') + '" data-nj="toggle-skill-slot" data-k="' + esc(sk) + '"' + (inHub ? '' : ' disabled title="仅限安全据点/非战斗态调整"') + '>' + (isOn ? '已装配' : '装配') + '</button></div>';
        }).join('') : '<div class="nj-muted">战技库尚待在剧情中解锁。</div>') + '</div>';

      const rawT = h['专长与特质'];
      const tGroups = (rawT && typeof rawT === 'object' && !Array.isArray(rawT))
        ? [['种族', 'race', rawT['种族特质'] || []], ['先天', 'innate', rawT['先天气质'] || []], ['后天', 'acquired', rawT['后天特质'] || []]]
        : [['先天', 'innate', rawT ? [String(rawT)] : []]];
      const cTraitMap = {};
      const tPillsHtml = tGroups.map(g => {
        if (!g[2].length) return '';
        return '<div class="nj-dev-row" style="margin-bottom:4px"><span class="nj-muted" style="min-width:34px">' + g[0] + '</span>' + g[2].map((rw, idx) => {
          const pt = parseCampTrait(rw, g[1]), key = g[1] + '_' + idx;
          cTraitMap[key] = pt;
          return '<button type="button" class="nj-pill-btn' + (state.campTraitKey === key ? ' on' : '') + '" data-nj="toggle-camp-trait" data-k="' + key + '">[' + esc(pt.tr) + '] ' + esc(pt.name) + '</button>';
        }).join('') + '</div>';
      }).filter(Boolean).join('');
      const selCT = state.campTraitKey ? cTraitMap[state.campTraitKey] : null;
      const tDetHtml = selCT ? ('<div class="nj-detail-box"><div><b>[' + esc(selCT.tr) + '] ' + esc(selCT.name) + '</b></div>' +
        (selCT.battle ? '<div><b>【战】</b>' + esc(selCT.battle) + '</div>' : '') +
        (selCT.life ? '<div><b>【生】</b>' + esc(selCT.life) + '</div>' : '') +
        (selCT.surface ? '<div><b>【表相】</b>' + esc(selCT.surface) + '</div>' : '') +
        (selCT.shadow ? '<div style="color:#c95050"><b>【里相】</b>' + esc(selCT.shadow) + (selCT.trigger ? ('（触发：' + esc(selCT.trigger) + '）') : '') + '</div>' : '') +
        (selCT.perm ? '<div><b>【权限】</b>' + esc(selCT.perm) + '</div>' : '') +
        (selCT.echo ? '<div><b>【回响】</b>' + esc(selCT.echo) + '</div>' : '') +
        (selCT.notes.length ? '<div><b>【说明】</b>' + esc(selCT.notes.join(' ｜ ')) + '</div>' : '') +
        (selCT.contract ? '<div><b>【契约】</b>' + esc(selCT.contract) + '</div>' : '') + '</div>') : '';
      const heroU = team['主角'] || {};
      const heroMvs = (Array.isArray(heroU['招式']) ? heroU['招式'] : []).filter(m => String(m || '').trim() && String(m).indexOf('【空槽') < 0);
      const rawEns = un(heroU['合奏技'], '');
      let ensName = '', ensCost = '', ensDetail = '';
      if (rawEns && typeof rawEns === 'object' && !Array.isArray(rawEns)) {
        ensName = String(un(rawEns['名称'], un(rawEns.name, '')) || '').trim();
        ensCost = String(un(rawEns['消耗'], un(rawEns.cost, '')) || '').trim();
        const ensMech = String(un(rawEns['机制'], un(rawEns.contract, un(rawEns['效果'], un(rawEns.effect, '')))) || '').trim();
        ensDetail = [ensCost ? ('消耗：' + ensCost) : '', ensMech].filter(Boolean).join(' ｜ ');
        if (!ensName && ensDetail) ensName = '合奏技';
      } else {
        const ensTxt = String(rawEns || '').trim();
        if (ensTxt && ensTxt !== '[object Object]') {
          const ep = ensTxt.split(/\s*[｜|]\s*/);
          ensName = ep[0] || ensTxt;
          ensDetail = ep.slice(1).join(' ｜ ');
        }
      }
      const skillRoster = collectCampSkillRoster(sd);
      const heroRosterEntry = skillRoster.byChar['主角'] || { skills: [] };
      const heroRawMvs = Array.isArray(heroU['招式']) ? heroU['招式'] : [];
      const heroMvEntries = [];
      heroRawMvs.forEach((mv, rawIdx) => {
        const s = typeof mv === 'string' ? mv.trim() : formatRawSkillVal(mv);
        if (s && s.indexOf('【空槽') < 0) heroMvEntries.push({ mv, rawIdx, pm: parseCampMove(s), key: 'move:' + rawIdx });
      });
      const mvListHtml = heroMvEntries.map((ent, mi) => {
        const pm = ent.pm, mk = 'cmv_' + mi, on = state.campMoveKey === mk;
        const inscBadges = (pm.inscriptions || []).map(ic => ' <span class="nj-badge gold">铭刻·' + esc(ic) + '</span>').join('');
        const graftBadges = (pm.grafts || []).map(gr => ' <span class="nj-badge">嫁接·' + esc(gr.split('(')[0]) + '</span>').join('');
        const grpBadge = pm.isGroup ? (' <span class="nj-badge ok">子技能组·' + esc(pm.subCount || 0) + '招</span>') : '';
        return '<div class="nj-mv-row"><button type="button" class="nj-mv-btn" data-nj="toggle-camp-move" data-k="' + mk + '"><span><b>' + esc(pm.name) + '</b>' + grpBadge + inscBadges + graftBadges + '</span><span class="nj-badge">' + esc(pm.cost) + ' ' + (on ? '▴' : '▾') + '</span></button>' +
          (on ? ('<div class="nj-mv-det"><div><b>效果：</b>' + esc(pm.desc || '按该阶乐章自由施放。') + '</div><div style="margin-top:5px;display:flex;gap:5px;flex-wrap:wrap"><button type="button" class="nj-btn xs" data-nj="quick-manual-skill" data-char="主角" data-idx="' + esc(ent.rawIdx) + '">✏️ 手动编辑</button><button type="button" class="nj-btn xs" data-nj="quick-skill-fix" data-char="主角" data-k="' + esc(ent.key) + '">🤖 AI修正此招</button></div></div>') : '') + '</div>';
      }).join('') + (ensName ? (() => {
        const on = state.campMoveKey === 'cmv_ens';
        return '<div class="nj-mv-row" style="border-left:2.5px solid var(--nj-acc)"><button type="button" class="nj-mv-btn" data-nj="toggle-camp-move" data-k="cmv_ens"><span><span class="nj-badge gold">合奏技</span> <b>' + esc(ensName) + '</b></span><span class="nj-badge">' + esc(ensCost || '连奏') + ' ' + (on ? '▴' : '▾') + '</span></button>' +
          (on ? ('<div class="nj-mv-det"><div>' + esc(ensDetail || '与任意存活队友均可连奏。') + '</div><div style="margin-top:5px"><button type="button" class="nj-btn xs" data-nj="quick-skill-fix" data-char="主角" data-k="ensemble">🤖 AI修正合奏技</button></div></div>') : '') + '</div>';
      })() : '');

      const skillFixPanelHtml = state.skillFixOpen ? (() => {
        const availChars = skillRoster.chars;
        const selCharKey = (state.skillFixChar && skillRoster.byChar[state.skillFixChar]) ? state.skillFixChar : (availChars[0] ? availChars[0].key : '主角');
        const selCharObj = skillRoster.byChar[selCharKey] || { key: selCharKey, displayName: selCharKey, skills: [] };
        const charSkills = selCharObj.skills || [];
        const selSkObj = charSkills.find(s => s.key === state.skillFixKey) || charSkills[0] || null;
        const curMode = SKILL_FIX_MODES.some(m => m.id === state.skillFixMode) ? state.skillFixMode : '修正';
        const curModeObj = SKILL_FIX_MODES.find(m => m.id === curMode) || SKILL_FIX_MODES[0];
        const primaryFullId = selSkObj ? (selCharKey + '::' + selSkObj.key) : '';
        const extraPool = [];
        availChars.forEach(c => {
          c.skills.forEach(s => {
            const fid = c.key + '::' + s.key;
            if (fid === primaryFullId) return;
            extraPool.push({ fid, charObj: c, skill: s, sameChar: c.key === selCharKey });
          });
        });
        extraPool.sort((a, b) => (a.sameChar === b.sameChar ? 0 : (a.sameChar ? -1 : 1)));
        const validExtraSet = new Set(Array.isArray(state.skillFixExtraKeys) ? state.skillFixExtraKeys : []);
        const checkedExtraCnt = extraPool.filter(x => validExtraSet.has(x.fid)).length;
        const extraChecksHtml = extraPool.length ? ('<div class="nj-chk-list">' + extraPool.map(x => {
          const isOn = validExtraSet.has(x.fid);
          return '<label class="nj-chk-item' + (isOn ? ' is-on' : '') + '"><input type="checkbox" data-nj-skfix-extra="' + esc(x.fid) + '"' + (isOn ? ' checked' : '') + '><span><b>[' + esc(x.charObj.displayName) + '·' + esc(x.skill.kind) + '] ' + esc(x.skill.name) + '</b>' + (x.skill.cost ? (' <span class="nj-muted">(' + esc(x.skill.cost) + ')</span>') : '') + (x.skill.desc ? ('<br><span class="nj-muted">' + esc(x.skill.desc.slice(0, 72)) + (x.skill.desc.length > 72 ? '…' : '') + '</span>') : '') + '</span></label>';
        }).join('') + '</div>') : '<div class="nj-muted">当前无其他可选技能。</div>';

        return '<div class="nj-skfix-panel">' +
          '<div class="nj-skfix-hd"><span>🤖 AI 修正技能台（直连输入框指令）</span><button type="button" class="nj-btn xs" data-nj="toggle-skill-fix">收起</button></div>' +
          '<div class="nj-skfix-grid">' +
            '<div class="nj-skfix-field"><span class="nj-skfix-lbl">目标角色（动态读取当前队伍）</span><select id="njSkFixCharSel" class="nj-sel" data-nj-skfix-char="1">' +
              (availChars.length ? availChars.map(c => '<option value="' + esc(c.key) + '"' + (c.key === selCharKey ? ' selected' : '') + '>' + esc(c.displayName + ' [' + c.roleTag + '] · ' + c.skills.length + '技') + '</option>').join('') : '<option value="主角">主角</option>') +
            '</select></div>' +
            '<div class="nj-skfix-field"><span class="nj-skfix-lbl">目标技能</span><select id="njSkFixSkillSel" class="nj-sel" data-nj-skfix-skill="1">' +
              (charSkills.length ? charSkills.map(s => '<option value="' + esc(s.key) + '"' + (selSkObj && s.key === selSkObj.key ? ' selected' : '') + '>' + esc('[' + s.kind + '] ' + s.name + (s.cost ? ('（' + s.cost + '）') : '')) + '</option>').join('') : '<option value="">该角色暂无已记录技能</option>') +
            '</select></div>' +
          '</div>' +
          (selSkObj ? ('<div class="nj-skfix-preview"><div><span class="nj-badge">' + esc(selSkObj.kind) + '</span> <b>' + esc(selSkObj.name) + '</b>' + (selSkObj.cost ? (' <span class="nj-badge gold">' + esc(selSkObj.cost) + '</span>') : '') + (selSkObj.source === 'ROSTER' ? ' <span class="nj-badge warn">花名册预设</span>' : '') + '</div>' +
            '<div style="margin-top:3px">' + esc(selSkObj.desc || selSkObj.rawText || '暂无说明') + '</div>' +
            '<div class="nj-muted" style="margin-top:3px;font-size:11px">存档路径：<code>' + esc(selSkObj.fieldPath) + '</code></div></div>') : '<div class="nj-muted">该角色当前暂无已谱写技能；你仍可选择「补全细化」让 AI 直接为其补写技能。</div>') +
          '<div class="nj-skfix-field"><span class="nj-skfix-lbl">处理模式：' + esc(curModeObj.desc) + '</span><div class="nj-skfix-modes">' +
            SKILL_FIX_MODES.map(m => '<button type="button" class="nj-pill-btn' + (m.id === curMode ? ' on' : '') + '" data-nj="set-skill-fix-mode" data-k="' + esc(m.id) + '">' + esc(m.label) + '</button>').join('') +
          '</div></div>' +
          (curMode === '融技'
            ? ('<div class="nj-fuse-box"><div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap"><span class="nj-skfix-lbl">勾选额外参与融技的技能（主目标已默认包含，至少再选 1 招）</span><span class="nj-badge ' + ((selSkObj ? 1 : 0) + checkedExtraCnt >= 2 ? 'ok' : 'warn') + '">已选 ' + ((selSkObj ? 1 : 0) + checkedExtraCnt) + ' 招</span></div>' + extraChecksHtml + '</div>')
            : (extraPool.length ? ('<details class="nj-det"><summary>附带关联参考技能（已勾选 ' + checkedExtraCnt + ' 项，选填）</summary><div style="margin-top:5px">' + extraChecksHtml + '</div></details>') : '')) +
          '<div class="nj-skfix-field"><span class="nj-skfix-lbl">修改 / 重铸 / 补全要求</span>' +
            '<textarea id="njSkFixReq" class="nj-skfix-ta" data-nj-input="skill-fix-req" placeholder="例如：把消耗从 3 谐能降为 2 谐能、改为先手反击触发；补充对群上限与冷却；或说明融技后的核心机制与风味…">' + esc(state.skillFixReq || '') + '</textarea>' +
          '</div>' +
          '<div class="nj-skfix-acts">' +
            '<button type="button" class="nj-btn xs primary" data-nj="submit-skill-fix" data-close="0">📝 填入 AI 修正指令</button>' +
            '<button type="button" class="nj-btn xs" data-nj="submit-skill-fix" data-close="1">填入并收起大本营</button>' +
            '<button type="button" class="nj-btn xs" data-nj="clear-skill-fix">清空要求</button>' +
          '</div>' +
          (state.skillFixMsg ? ('<div class="nj-exp-msg">' + esc(state.skillFixMsg) + '</div>') : '') +
        '</div>';
      })() : '';

      const manualSkillPanelHtml = state.manualSkillOpen ? renderManualSkillPanel(sd, skillRoster) : '';
      leftHtml += '<div class="nj-box"><div class="nj-box-hd"><span>已谱写招式与特质总览</span><div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap"><button type="button" class="nj-btn xs ' + (state.manualSkillOpen ? 'primary' : '') + '" data-nj="toggle-manual-skill" title="手动编辑或新增招式、子技能组与契约代码块，直接写入当前存档">✏️ 手动编改/加招</button><button type="button" class="nj-btn xs ' + (state.skillFixOpen ? 'primary' : '') + '" data-nj="toggle-skill-fix" title="选择角色与具体技能，自由输入修正/重铸/补全/融技要求并生成 AI 指令">🤖 AI 修正技能</button><button type="button" class="nj-btn xs" data-nj="open-fx-composer" title="纯视觉特效自定义：给招式配动画与音效，不改伤害与数值">✨ 拼好效·定特效</button><button type="button" class="nj-btn xs primary" data-nj="sandbox-trial">⚔️ 秒进沙盒试一局</button><span class="nj-muted">点击展开完整效果</span></div></div>' +
        '<div class="nj-muted" style="font-size:11.5px;margin-bottom:6px">✏️「手动编改/加招」可直接编辑/新增招式与子技能组并立即写回存档；🤖「AI 修正技能」用于 AI 润色/重铸/融技；✨「拼好效」仅配视觉特效。</div>' +
        (tPillsHtml || '<div class="nj-muted" style="margin-bottom:6px">暂无特质记录。</div>') + tDetHtml +
        '<div style="margin-top:7px">' + (mvListHtml || '<div class="nj-muted">尚未谱写乐章招式。</div>') + '</div>' +
        manualSkillPanelHtml + skillFixPanelHtml + '</div>';

      const ascPts = Math.max(0, Number(un(h['待分配升格'], 0)) || 0);
      const rawAcq = (rawT && typeof rawT === 'object' && Array.isArray(rawT['后天特质'])) ? rawT['后天特质'] : [];
      const upgradableAcq = rawAcq.map((t, i) => ({ raw: String(t || ''), idx: i })).filter(x => /^\[[ⅠⅡⅢⅣ]\]/.test(x.raw));
      const inscOpts = ['扩域', '减负', '去限', '融技', '权能'];
      const curInscTag = INSC_GLOSSARY[state.ascSelTag] ? state.ascSelTag : '扩域';
      const curAscMoveIdx = (state.ascSelMoveIdx >= 0 && state.ascSelMoveIdx < heroMvEntries.length) ? state.ascSelMoveIdx : 0;
      const ascPrimaryEntry = heroMvEntries[curAscMoveIdx] || null;
      const ascPrimaryFid = ascPrimaryEntry ? ('主角::' + ascPrimaryEntry.key) : '';
      const ascFuseCandidates = [];
      skillRoster.chars.forEach(c => {
        c.skills.forEach(s => {
          if (s.kind === '职业战技' || s.kind === '职业战技(已装)') return;
          ascFuseCandidates.push({ fid: c.key + '::' + s.key, charObj: c, skill: s, isHero: c.isHero });
        });
      });
      const ascFuseSet = new Set(Array.isArray(state.ascFuseKeys) ? state.ascFuseKeys : []);
      if (ascPrimaryFid) ascFuseSet.add(ascPrimaryFid);
      const ascCheckedCount = ascFuseCandidates.filter(x => ascFuseSet.has(x.fid)).length;
      const ascFusePickerHtml = (curInscTag === '融技' && heroMvEntries.length)
        ? ('<div class="nj-fuse-box">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap">' +
              '<span class="nj-skfix-lbl">🔥 选择参与【融技】的具体技能（至少 2 招；铭刻后自动填入 AI 融合指令）</span>' +
              '<span class="nj-badge ' + (ascCheckedCount >= 2 ? 'ok' : 'warn') + '">已选 ' + ascCheckedCount + ' 招</span>' +
            '</div>' +
            '<div class="nj-chk-list">' + ascFuseCandidates.map(x => {
              const isPrim = x.fid === ascPrimaryFid;
              const isOn = isPrim || ascFuseSet.has(x.fid);
              return '<label class="nj-chk-item' + (isOn ? ' is-on' : '') + '"><input type="checkbox" data-nj-asc-fuse="' + esc(x.fid) + '"' + (isOn ? ' checked' : '') + (isPrim ? ' disabled' : '') + '><span>' +
                (isPrim ? '<span class="nj-badge gold">主承载体</span> ' : '') +
                '<b>[' + esc(x.charObj.displayName) + '·' + esc(x.skill.kind) + '] ' + esc(x.skill.name) + '</b>' +
                (x.skill.cost ? (' <span class="nj-muted">(' + esc(x.skill.cost) + ')</span>') : '') +
              '</span></label>';
            }).join('') + '</div>' +
            '<input id="njAscFuseNote" class="nj-sel" style="width:100%" data-nj-input="asc-fuse-note" value="' + esc(state.ascFuseNote || '') + '" placeholder="融技融合方向/期望新效果（选填，如：合并控场与爆发、降低总谐能）">' +
          '</div>')
        : '';

      leftHtml += '<div class="nj-box"><div class="nj-box-hd"><span>破阶' + gl('铭刻') + '台（老招永久升格 / 特质升阶）</span><span class="nj-badge ' + (ascPts > 0 ? 'gold' : '') + '">可用' + gl('升格') + '：' + ascPts + ' 点</span></div>' +
        (ascPts > 0 ? (
          '<div class="nj-muted" style="margin-bottom:6px">消耗 1 点升格，为任意已有招式永久烙印词条（不覆盖原契约），或将后天特质原地升阶（Ⅰ→Ⅴ）。</div>' +
          (heroMvEntries.length ? ('<div style="display:flex;flex-wrap:wrap;gap:5px;margin-bottom:6px">' +
            '<select id="njAscMoveSel" class="nj-sel" style="flex:1;min-width:120px" data-nj-asc-move="1">' + heroMvEntries.map((ent, i) => '<option value="' + i + '"' + (i === curAscMoveIdx ? ' selected' : '') + '>' + esc(ent.pm.name) + '</option>').join('') + '</select>' +
            '<select id="njAscTagSel" class="nj-sel" style="width:86px" data-nj-asc-sel="1">' + inscOpts.map(t => '<option value="' + t + '"' + (t === curInscTag ? ' selected' : '') + '>' + t + '</option>').join('') + '</select>' +
            '<input id="njAscCustomTag" class="nj-sel" style="flex:1;min-width:110px" placeholder="或自拟铭刻词(选填)">' +
            '<button type="button" class="nj-btn xs primary" data-nj="apply-move-insc">' + (curInscTag === '融技' ? '融技铭刻(-1)' : '铭刻老招(-1)') + '</button></div>' +
            '<div class="nj-insc-pills">' + inscOpts.map(t => '<button type="button" class="nj-insc-pill' + (t === curInscTag ? ' on' : '') + '" data-nj-insc-tag="' + t + '">' + t + '</button>').join('') + '</div>' +
            '<div id="njAscTagTip" class="nj-muted" style="font-size:12px;margin-bottom:6px;padding:4px 7px;background:var(--nj-paper);border-left:2px solid var(--nj-acc)">' + esc(INSC_GLOSSARY[curInscTag]) + '</div>' +
            ascFusePickerHtml) : '') +
          (upgradableAcq.length ? ('<div style="display:flex;flex-wrap:wrap;gap:5px;align-items:center"><span class="nj-muted">特质升阶：</span>' +
            upgradableAcq.map(x => '<button type="button" class="nj-btn xs" data-nj="upgrade-acq-trait" data-k="' + x.idx + '">' + esc(x.raw.split('｜')[0]) + ' ↑</button>').join('') + '</div>') : '')
        ) : '<div class="nj-muted" style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px"><span>每次突破位格阶位自动获得 +1 点升格，用于永久强化已有招式或磨砺后天特质。</span><button type="button" class="nj-btn xs" data-nj="open-skill-fix-fuse">🔥 用 AI 多招融技</button></div>') +
        (() => {
          const rMap = { '一': 1, '二': 2, '三': 3, '四': 4, '五': 5, '六': 6, '七': 7, '八': 8, '九': 9, '十': 10 };
          const rm = /^([一二三四五六七八九十])阶/.exec(String(un(h['阶位'], '三阶·锐锋')));
          const hRankN = rm ? (rMap[rm[1]] || 3) : 3;
          const curArch = String(un(h['成长架构'], 'standard'));
          const curSeal = Math.max(0, Number(un(h['封印招式槽数'], 0)) || 0);
          const maxSeal = Math.max(0, hRankN - 2);
          const canSeal = curSeal < maxSeal;
          const archLabel = curArch === 'focus' ? '极意流' : (curArch === 'polymath' ? '杂学家' : '标准均衡');
          const bondsObj = (sd['羁绊'] && typeof sd['羁绊'] === 'object') ? sd['羁绊'] : {};
          const graftSources = [];
          const seenSrc = new Set();
          Object.keys(team).forEach(nm => {
            if (nm === '主角') return;
            const b = bondsObj[nm] || {};
            const fav = Number(un(b['好感度'], 0)) || 0;
            const oath = un(b['共鸣契'], false) === true;
            if (fav < 50 && !oath) return;
            const mvs = (Array.isArray(team[nm]['招式']) && team[nm]['招式'].length) ? team[nm]['招式'] : ((ROSTER[nm] && Array.isArray(ROSTER[nm][3])) ? ROSTER[nm][3] : []);
            mvs.forEach(mv => {
              const pm = parseCampMove(mv);
              if (!pm.name || pm.name.indexOf('【空槽') >= 0) return;
              const key = nm + '::' + pm.name;
              if (seenSrc.has(key)) return;
              seenSrc.add(key);
              graftSources.push({ who: nm, mvName: pm.name, desc: pm.desc || '' });
            });
          });
          return '<div style="margin-top:8px;padding-top:7px;border-top:1px dashed var(--nj-line);display:grid;gap:6px">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap">' +
              '<span class="nj-muted">极意流封印：当前 <b>' + esc(archLabel) + '</b> · 已封印 ' + curSeal + '/' + maxSeal + ' 槽</span>' +
              (canSeal ? '<button type="button" class="nj-btn xs" data-nj="seal-move-slot">封印1个槽位 (+1升格)</button>' : '<span class="nj-muted">已达当前阶位封印上限</span>') +
            '</div>' +
            '<div style="display:grid;gap:4px">' +
              '<div class="nj-muted"><b>羁绊' + gl('嫁接') + '</b>（好感≥50或' + gl('共鸣契') + '同伴，每招最多嫁接 1 条风味词条）：</div>' +
              (graftSources.length && heroMvs.length ? (
                '<div style="display:flex;flex-wrap:wrap;gap:5px">' +
                  '<select id="njGraftSrcSel" class="nj-sel" style="flex:1.2;min-width:130px">' + graftSources.map(g => '<option value="' + esc(g.who + '·' + g.mvName) + '">' + esc(g.who + ' · ' + g.mvName) + '</option>').join('') + '</select>' +
                  '<select id="njGraftDstSel" class="nj-sel" style="flex:1;min-width:110px">' + heroMvs.map((mv, i) => '<option value="' + i + '">→ ' + esc(parseCampMove(mv).name) + '</option>').join('') + '</select>' +
                  '<input id="njGraftNote" class="nj-sel" style="flex:1;min-width:110px" placeholder="风味简效(选填)">' +
                  '<button type="button" class="nj-btn xs primary" data-nj="apply-move-graft">嫁接词条</button>' +
                '</div>'
              ) : '<div class="nj-muted">暂无好感≥50或缔结共鸣契的在队同伴可供偷师嫁接。</div>') +
            '</div>' +
          '</div>';
        })() + '</div>';
      const campPluginCtx = { sd, dist, loc, inHub, esc, un };
      leftHtml += renderPluginSections('camp', 'left', campPluginCtx);

      const activeCnt = Object.keys(team).filter(n => n !== '主角' && un(team[n]['在队'], true) !== false).length;
      const outCnt = Object.keys(team).filter(n => n !== '主角' && un(team[n]['后勤外包'], false) === true).length;
      rightHtml += '<div class="nj-box"><div class="nj-box-hd"><span>调律小队调遣</span><span class="nj-tnum">出战 ' + activeCnt + '/3 ｜ 外包 ' + outCnt + '/2</span></div>' +
        Object.keys(team).filter(n => n !== '主角').map(nm => {
          const u = team[nm] || {}, on = un(u['在队'], true) !== false, out = un(u['后勤外包'], false) === true, jb = rosterJob(nm);
          const fav = Number(un(((sd['羁绊'] || {})[nm] || {})['好感度'], 0));
          return '<div style="padding:7px 9px;border:1px solid var(--nj-line-soft);background:var(--nj-paper);margin-bottom:6px">' +
            '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:6px"><span><strong>' + esc(nm) + '</strong> <span class="nj-muted">' + gl('阶位', un(u['阶位'], '') || '阶位') + ' · ' + esc(un(u['相位'], '')) + '</span></span>' +
            '<div class="nj-dev-row"><button type="button" class="nj-btn xs ' + (on ? 'primary' : '') + '" data-nj="toggle-team" data-k="' + esc(nm) + '">' + (on ? '出战中' : '待命中') + '</button>' +
            (inHub ? '<button type="button" class="nj-btn xs ' + (out ? 'warn' : '') + '" data-nj="toggle-outsource" data-k="' + esc(nm) + '"' + (fav < 60 && !out ? ' disabled title="好感需≥60"' : '') + '>' + (out ? '取消外包' : '后勤外包') + '</button>' : '') + '</div></div>' +
            '<div class="nj-muted" style="margin-top:3px">伤势：<b>' + esc(un(u['伤势'], '完好')) + '</b> ｜ ' + gl('谐能') + ' ' + un(u['谐能'], '?') + '/' + un(u['谐能上限'], '?') + ' ｜ 好感 ' + fav + '</div>' +
            (inHub && jb ? (() => { const lf = parseJobTier(jb[2], un(u['阶位'], '')); return '<div class="nj-muted" style="margin-top:2px">后勤红利：<b>' + esc(lf.name) + '</b>（' + esc(lf.tier) + '）· ' + esc(jb[3]) + ' ｜ ' + esc(jb[4]) + '</div>'; })() : '') + '</div>';
        }).join('') + '</div>';

      /* 邀请在场可入队 + 野生/路人转正入册 */
      const present = sd['在场角色'] || {}, invitable = Object.keys(present).filter(n => !team[n] && ROSTER[n]);
      const enrollable = Object.keys(present).filter(n => {
        if (ROSTER[n]) return false;
        const b = (sd['羁绊'] || {})[n] || {}, p = present[n] || {};
        const wild = Boolean(un(p['谱系'], '')) || /盟友|路人/.test(String(un(b['关系定位'], '')));
        return wild && (Number(un(b['好感度'], 0)) >= 60 || un(b['共鸣契'], false) === true);
      });
      if (invitable.length || enrollable.length) {
        rightHtml += '<div class="nj-box"><div class="nj-box-hd"><span>在场同行邀请与「转正入册」</span></div>' +
          invitable.map(nm => '<div style="display:flex;justify-content:space-between;align-items:center;padding:5px 7px;background:var(--nj-paper);border:1px solid var(--nj-line-soft);margin-bottom:4px"><span><b>' + esc(nm) + '</b> <span class="nj-muted">可入队</span></span><button type="button" class="nj-btn xs primary" data-nj="invite" data-k="' + esc(nm) + '">邀请入队 (3.0)</button></div>').join('') +
          enrollable.map(nm => {
            const done = state.enrolledNames[nm] || String(un((team[nm] || {})['职业'], '')).indexOf('已入册') >= 0;
            const pend = state.enrollPend === nm;
            return '<div style="display:flex;justify-content:space-between;align-items:center;padding:5px 7px;background:var(--nj-paper);border:1px solid var(--nj-line-soft);margin-bottom:4px"><span><b>' + esc(nm) + '</b> <span class="nj-badge gold">' + esc(un((present[nm] || {})['谱系'], '特招')) + '</span></span>' +
              (done ? '<span class="nj-badge ok">已入册</span>' : '<button type="button" class="nj-btn xs ' + (pend ? 'accent' : 'primary') + '" data-nj="enroll" data-k="' + esc(nm) + '">' + (pend ? '确认写世界书？' : '转正入册') + '</button>') + '</div>';
          }).join('') + '</div>';
      }
      const launcherApi = P.ChordHost && P.ChordHost.launcher;
      const campGames = (launcherApi && typeof launcherApi.list === 'function')
        ? launcherApi.list({ stat: sd, district: dist, location: loc, inCamp: true }).filter(g => g && g.showInCamp !== false)
        : [];
      if (campGames.length) {
        rightHtml += '<div class="nj-box"><div class="nj-box-hd"><span>互动玩法入口</span><span class="nj-badge">' + campGames.length + ' 项</span></div>' +
          '<div class="nj-dev-row">' + campGames.map(g => {
            const bdg = g.badgeText ? (' <span class="nj-badge gold">' + esc(g.badgeText) + '</span>') : '';
            return '<button type="button" class="nj-btn xs primary" data-nj="launch-game" data-k="' + esc(g.id) + '">' + (g.icon ? (esc(g.icon) + ' ') : '') + esc(g.label || g.id) + bdg + '</button>';
          }).join('') + '</div></div>';
      }
      rightHtml += renderPluginSections('camp', 'right', campPluginCtx);
    } else if (state.tab === 'bag') {
      const orders = Array.isArray(sd['工坊订单']) ? sd['工坊订单'] : [], lj = jobs['生活职业'] || {};
      const bagCnt = Object.keys(bag).length;
      const bagBadge = bagCnt >= 30
        ? '<span class="nj-badge bad nj-tnum">背包 ' + bagCnt + '/30 格·已满</span>'
        : (bagCnt >= 25 ? '<span class="nj-badge warn nj-tnum">背包 ' + bagCnt + '/30 格·近上限</span>' : '<span class="nj-tnum">背包 ' + bagCnt + '/30 格</span>');
      leftHtml += '<div class="nj-box"><div class="nj-box-hd"><span>资产与谐振晶核规约</span>' + bagBadge + '</div>' +
        '<div class="nj-dev-row" style="margin-bottom:6px"><span class="nj-badge">弦币 <b class="nj-tnum">' + (Number(un(h['弦币'], 0)) || 0).toLocaleString() + '</b></span><span class="nj-badge gold">谐振晶核 <b class="nj-tnum">' + (Number(un(h['谐振晶核'], 0)) || 0) + '</b></span></div>' +
        '<div class="nj-muted">说明：晶核仅在行动签升档、自创招式与高阶突破时消耗，行囊内不会自动扣除。</div></div>';

      if (orders.length) {
        leftHtml += '<div class="nj-box" style="border-left:3px solid var(--nj-acc)"><div class="nj-box-hd"><span>进行中工坊订单</span><span class="nj-badge gold">' + orders.length + ' 单</span></div>' +
          orders.map((ord, oi) => {
            const ready = /\[可取货\]|剩余?\s*0(?:\.0+)?\s*(?:\/\s*\d+(?:\.\d+)?\s*)?天/.test(String(ord));
            return '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;padding:6px 8px;background:var(--nj-paper);border:1px solid var(--nj-line-soft);margin-bottom:4px"><span style="font-size:12px">' + esc(ord) + '</span>' +
              (ready ? '<button type="button" class="nj-btn xs primary" data-nj="claim-order" data-k="' + oi + '">可取货 · 去工坊结算</button>' : '') + '</div>';
          }).join('') + '</div>';
      }
      const heroNmBag = String(un(h['姓名'], '')).trim();
      const highGears = Object.keys(bag).filter(k => {
        const it = bag[k] || {};
        if (un(it['校准'], '')) return true;
        const isGear = un(it['类别'], '') === '装备';
        const isHigh = /[紫橙红]/.test(String(un(it['品质'], '')));
        const isBound = String(un(it['效果'], '')).indexOf('绑定本命武装；') === 0;
        const w = String(un(it['装备者'], '')).trim();
        return isGear && isHigh && !isBound && (w === '主角' || (heroNmBag && w === heroNmBag));
      });
      const gm = jobs['宗师晋升契机'] || {}, lPerks = Array.isArray(lj['生计特长']) ? lj['生计特长'].filter(Boolean) : [];
      const cjObj = jobs['战斗职业'] || {};
      const promoBtns = [];
      if (un(lj['可晋升'], false)) promoBtns.push('<button type="button" class="nj-btn xs primary" data-nj="fill-text" data-tag="【职业晋升·前往据点/导师处申请生活职业【' + esc(un(lj['职名'], '')) + '】认证晋升】" data-key="晋升_生活">生活职可晋升 · 填词认证</button>');
      if (un(cjObj['可晋升'], false)) promoBtns.push('<button type="button" class="nj-btn xs primary" data-nj="fill-text" data-tag="【职业晋升·前往据点/导师处申请战斗职业【' + esc(un(cjObj['职名'], '')) + '】认证晋升】" data-key="晋升_战斗">战斗职可晋升 · 填词认证</button>');
      leftHtml += '<div class="nj-box"><div class="nj-box-hd"><span>高阶校准与生活职业联动</span><span class="nj-muted">' + esc(un(lj['职名'], '')) + ' · ' + esc(un(lj['熟练度'], '0/4')) + '</span></div>' +
        (promoBtns.length ? '<div class="nj-dev-row" style="margin-bottom:6px">' + promoBtns.join('') + '</div>' : '') +
        '<div class="nj-muted" style="margin-bottom:4px">经济红利：<b>' + esc(un(lj['经济红利'], '无')) + '</b></div>' +
        '<div class="nj-muted" style="margin-bottom:4px">当前战前整备：<b>' + esc(un(lj['当前战前整备'], '无')) + '</b>' + (un(lj['当前战前整备'], '无') !== '无' ? ' <button type="button" class="nj-btn xs" data-nj="clear-prep" style="margin-left:4px">清空整备</button>' : '') + (lPerks.length ? ' ｜ 生计特长：' + esc(lPerks.join('；')) : '') + '</div>' +
        '<div class="nj-muted" style="margin-bottom:6px">宗师晋升契机：战斗 <b>' + esc(un(gm['战斗'], '未触发')) + '</b> ｜ 生活 <b>' + esc(un(gm['生活'], '未触发')) + '</b></div>' +
        (() => {
          const curStash = String(un(lj['战前私货'], '')).trim();
          const curSubLife = String(un(lj['副生计方向'], '')).trim();
          const isPoly = String(un(h['成长架构'], 'standard')) === 'polymath' || !!curSubLife;
          return '<div style="display:grid;gap:5px;margin-bottom:7px;padding:6px 7px;background:var(--nj-paper);border:1px dashed var(--nj-line)">' +
            '<div style="display:flex;gap:5px;flex-wrap:wrap;align-items:center">' +
              '<span class="nj-muted">战前私货(1格)：</span>' +
              '<input id="njStashInp" class="nj-sel" style="flex:1;min-width:120px" value="' + esc(curStash) + '" placeholder="手搓一次性奇物(如:滚烫辣油/信号干扰器)">' +
              '<button type="button" class="nj-btn xs primary" data-nj="save-stash">装入私货</button>' +
            '</div>' +
            (isPoly ? ('<div style="display:flex;gap:5px;flex-wrap:wrap;align-items:center">' +
              '<span class="nj-muted">副生计(跨行联名)：</span>' +
              '<input id="njSubLifeInp" class="nj-sel" style="flex:1;min-width:120px" value="' + esc(curSubLife) + '" placeholder="载体×工艺副方向(如:爆破手/骇客/灵媒)">' +
              '<button type="button" class="nj-btn xs" data-nj="save-sublife">设副生计</button>' +
            '</div>') : '') +
          '</div>';
        })() +
        (highGears.length ? highGears.map(gk => {
          const cal = String(un(bag[gk]['校准'], '3/3')), cls = /^0\/3/.test(cal) ? 'bad' : (/^1\/3/.test(cal) ? 'warn' : 'ok');
          return '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;padding:5px 7px;background:var(--nj-paper);border:1px solid var(--nj-line-soft);margin-bottom:4px"><span><b>' + esc(gk) + '</b> <span class="nj-badge ' + cls + '">' + esc(cal) + '</span></span>' +
            '<button type="button" class="nj-btn xs" data-nj="fill-text" data-tag="【工坊校准·请求对【' + esc(gk) + '】进行常规校准维护（按生活红利结算）】" data-key="校准_' + esc(gk) + '">去校准</button></div>';
        }).join('') : '<div class="nj-muted">暂无紫/橙/红待校准装备。</div>') + '</div>';

      const cats = ['全部', '消耗', '装备', '素材', '特产', '剧情'], allTgs = Object.keys(team);
      const itemKeys = Object.keys(bag).filter(k => state.bagCat === '全部' || un((bag[k] || {})['类别'], '消耗') === state.bagCat);
      rightHtml += '<div class="nj-box"><div class="nj-box-hd"><span>完整行囊（支持跨在场/后台全队治疗）</span><button type="button" class="nj-btn xs primary" data-nj="sandbox-trial">⚔️ 秒进沙盒试一局</button></div>' +
        '<div class="nj-dev-row" style="margin-bottom:8px">' + cats.map(c => '<button type="button" class="nj-btn xs ' + (state.bagCat === c ? 'primary' : '') + '" data-nj="bag-cat" data-k="' + c + '">' + c + '</button>').join('') + '</div>' +
        (itemKeys.length ? itemKeys.map(ik => {
          const it = bag[ik] || {}, cat = un(it['类别'], '消耗'), qty = Number(un(it['数量'], 1)), qual = un(it['品质'], '白'), eff = String(un(it['效果'], ''));
          const isGear = cat === '装备', isBound = eff.indexOf('绑定本命武装；') === 0, wearer = un(it['装备者'], ''), cal = un(it['校准'], '');
          const tg = state.bagTargets[ik] && allTgs.indexOf(state.bagTargets[ik]) >= 0 ? state.bagTargets[ik] : '主角'; state.bagTargets[ik] = tg;
          const need = cat === '剧情' ? 3 : 2, ds = state.dropPend.indexOf(ik + '|') === 0 ? Number(state.dropPend.split('|')[1]) : 0;
          return '<div style="padding:7px 9px;background:var(--nj-paper);border:1px solid var(--nj-line-soft);margin-bottom:6px">' +
            '<div><strong>' + esc(ik) + '</strong> ×' + qty + ' <span class="nj-badge">' + esc(qual) + '品·' + esc(cat) + '</span>' + (cal ? ' <span class="nj-badge">校' + esc(cal) + '</span>' : '') + (wearer ? ' <span class="nj-badge ok">装备中:' + esc(wearer) + '</span>' : '') + '</div>' +
            '<div class="nj-muted" style="margin:3px 0 5px">' + esc(eff) + '</div>' +
            '<div class="nj-dev-row">' +
              ((cat === '消耗' || (isGear && !isBound)) ? '<select class="nj-btn xs" data-nj-tg="' + esc(ik) + '">' + allTgs.map(tn => '<option value="' + esc(tn) + '"' + (tn === tg ? ' selected' : '') + '>' + esc(tn + (tn !== '主角' && un(team[tn]['在队'], true) === false ? ' [后台]' : '')) + '</option>').join('') + '</select>' : '') +
              (cat === '消耗' ? '<button type="button" class="nj-btn xs primary" data-nj="use-item" data-k="' + esc(ik) + '">非战直接服用</button>' : '') +
              (!isBound && isGear && wearer ? '<button type="button" class="nj-btn xs" data-nj="unequip-item" data-k="' + esc(ik) + '">卸下</button>' : (!isBound && isGear ? '<button type="button" class="nj-btn xs primary" data-nj="equip-item" data-k="' + esc(ik) + '">穿戴</button>' : '')) +
              (!isBound ? '<button type="button" class="nj-btn xs" data-nj="fill-text" data-tag="【物品处置·将【' + esc(ik) + '】交由店铺估价或转赠】" data-key="处置_' + esc(ik) + '">送礼/售卖</button>' : '<span class="nj-muted">绑定本命武装</span>') +
              (!isBound ? '<button type="button" class="nj-btn xs ' + (ds ? 'warn' : '') + '" data-nj="drop-item" data-k="' + esc(ik) + '" data-need="' + need + '">' + (ds === 0 ? '丢弃' : (ds === 1 ? '确认？' : '剧情物真丢？')) + '</button>' : '') +
            '</div></div>';
        }).join('') : '<div class="nj-muted">该分类空空如也。</div>') + '</div>';
    } else if (state.tab === 'world') {
      const activeZones = getActiveZones(w);
      const q = WorldAliveCore._waQueue(w, sd['暗线'], sd['事件'], sd['原创剧情'], { rec: rec, bt: bt, cr: cr, fx: sd['势力'], activeRegions: activeZones || undefined });
      const warns = WorldAliveCore.calcWarnings(sd['势力'], sd['事件'], rec, activeZones || undefined);
      const mapRegs = Object.keys(REGION_META).filter(r => !activeZones || activeZones.indexOf(r) >= 0 || r === '虚回廊');
      const inspRaw = state.inspectReg || rk;
      const insp = (mapRegs.indexOf(inspRaw) >= 0 ? inspRaw : (mapRegs[0] || dz));
      const inspMeta = getRegionMetaFallback(insp);
      const inspRip = WorldAliveCore.calcRipples(insp, Object.assign({}, w, { 当前大区: insp }), sd['势力'], sd['事件'], rec);
      const worldCtx = { sd, w, h, rec, cr, bt, rk, dist, loc, insp, esc, un, fillInput };

      const activeWorldSecs = getActiveWorldSections(worldCtx);
      const hasRegionSpecial = activeWorldSecs.length > 0;
      const curWorldSub = (state.worldSub === 'region' && !hasRegionSpecial)
        ? 'pulse'
        : (['pulse', 'region', 'map'].indexOf(state.worldSub) >= 0 ? state.worldSub : 'pulse');

      const tasksMap = (sd['任务'] && typeof sd['任务'] === 'object') ? sd['任务'] : {};
      const activeTaskKeys = Object.keys(tasksMap).filter(tk => String(un((tasksMap[tk] || {})['状态'], '')) === '进行中');
      const trackList = Array.isArray(q.tracking) ? q.tracking : [];
      const pulseBadgeCnt = activeTaskKeys.length + (q.items.length || trackList.length);
      const regionTitle = (rk && rk !== '虚回廊') ? rk : (dist || dz || '当前大区');

      subTabsHtml = (loadCampUiMode() === 'lite') ? '' : ('<div class="nj-world-subtabs" role="tablist" aria-label="星图与脉搏子栏">' +
        '<button type="button" class="nj-wsub-pill ' + (curWorldSub === 'pulse' ? 'on' : '') + '" data-nj="wsub" data-k="pulse">📡 动态与委托' + (pulseBadgeCnt ? '<span class="nj-wsub-cnt">' + pulseBadgeCnt + '</span>' : '') + '</button>' +
        (hasRegionSpecial ? '<button type="button" class="nj-wsub-pill ' + (curWorldSub === 'region' ? 'on' : '') + '" data-nj="wsub" data-k="region">✦ ' + esc(regionTitle) + '专场<span class="nj-wsub-cnt">' + activeWorldSecs.length + '</span></button>' : '') +
        '<button type="button" class="nj-wsub-pill ' + (curWorldSub === 'map' ? 'on' : '') + '" data-nj="wsub" data-k="map">🗺 星图与势力</button>' +
      '</div>');

      if (curWorldSub === 'pulse') {
        leftHtml += '<details class="nj-box nj-det"' + (activeTaskKeys.length ? ' open' : '') + ' style="margin-top:0">' +
          '<summary style="display:flex;justify-content:space-between;align-items:center;list-style:none"><span>📋 进行中委托</span><span class="nj-badge gold">' + activeTaskKeys.length + ' 项</span></summary>' +
          '<div style="margin-top:6px">' +
          (activeTaskKeys.length
            ? activeTaskKeys.map(tk => {
                const tObj = tasksMap[tk] || {};
                const tDist = String(un(tObj['大区'], '') || '').trim();
                const tSrc = String(un(tObj['来源'], '') || '').trim();
                const tClue = String(un(tObj['目标与线索'], '') || un(tObj['说明'], '') || '').trim();
                return '<div class="nj-wa-item">' +
                  '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap">' +
                    '<span><b>' + esc(tk) + '</b>' + ((tDist || tSrc) ? ' <span class="nj-muted">[' + esc([tDist, tSrc].filter(Boolean).join('·')) + ']</span>' : '') + '</span>' +
                    '<div class="nj-dev-row">' +
                      '<button type="button" class="nj-btn xs primary" data-nj="task-set" data-k="' + esc(tk) + '" data-st="已完成">✓ 完结</button>' +
                      '<button type="button" class="nj-btn xs" data-nj="task-set" data-k="' + esc(tk) + '" data-st="已放弃">× 放弃</button>' +
                    '</div>' +
                  '</div>' +
                  (tClue ? '<div class="nj-muted" style="font-size:12px;margin-top:2px">' + esc(tClue) + '</div>' : '') +
                '</div>';
              }).join('')
            : '<div class="nj-muted">当前无进行中委托，可在下方 GM 导演条或小手机网购悬赏接取委托。</div>') +
          '</div></details>';

        const gmArea = String(rk || dz || '当前大区').trim();
        const gmPresets = listCampGmPresets({ zone: gmArea, area: gmArea, district: dist, sd, w });
        leftHtml += '<div class="nj-box" data-nj-gm-box="1"><div class="nj-box-hd"><span>🎬 GM 导演条</span><span class="nj-muted">委托 / 原创线 / 自由导演</span></div>' +
          '<div style="margin-bottom:6px"><input id="njGmSeedInp" class="nj-inp" type="text" placeholder="选填：主题 / 角色 / 难度或任意自由导演指令（留空由 GM 自由发挥）" style="width:100%;box-sizing:border-box"></div>' +
          '<div class="nj-dev-row">' +
            gmPresets.map(p => '<button type="button" class="nj-btn xs' + (p.primary ? ' primary' : '') + '" data-nj="gm-preset" data-preset-id="' + esc(p.id) + '" data-area="' + esc(gmArea) + '"' + (p.description ? ' title="' + esc(p.description) + '"' : '') + '>' + (p.icon ? (esc(p.icon) + ' ') : '') + esc(p.label) + '</button>').join('') +
          '</div></div>';

        const bBadgeCls = bState.active ? 'accent' : (bState.staleLock ? 'warn' : '');
        const bBadgeTxt = bState.isRogueActive ? ('🎲 肉鸽 F' + (bState.rogueFloor || 1) + (bState.relicCount ? (' · ' + bState.relicCount + '遗物') : '')) : (bState.active ? ('交战中 · ' + bState.statusText) : (bState.staleLock ? '⚠ 战态异常残留' : ('非交战 · ' + bState.statusText)));
        const _wDebts = un(rec['战后债务'], null);
        const _wDebtItems = Array.isArray(_wDebts) ? _wDebts.map(x => { const v = un(x, x); return (v && typeof v === 'object') ? String(un(v.label, un(v['名称'], un(v.desc, un(v.id, ''))))).trim() : String(v || '').trim(); }).filter(Boolean)
          : (_wDebts && typeof _wDebts === 'object' ? Object.keys(_wDebts).filter(k => k && k !== '$meta' && k !== '__meta').map(k => { const v = un(_wDebts[k], ''); return (v && typeof v === 'object') ? (k + '(' + String(un(v['说明'], un(v.desc, ''))).trim() + ')') : (v ? (k + '：' + v) : k); }) : []);
        const _wRelicsRaw = un((sd['战斗'] || {})['肉鸽遗物'], null);
        const _wRelicsArr = Array.isArray(_wRelicsRaw) ? _wRelicsRaw : (_wRelicsRaw && typeof _wRelicsRaw === 'object' ? (Array.isArray(_wRelicsRaw.relics) ? _wRelicsRaw.relics : []) : []);
        const _wRelics = _wRelicsArr.map(x => { const v = un(x, x); return (v && typeof v === 'object') ? String(un(v.name, un(v['名称'], un(v.id, '')))).trim() : String(v || '').trim(); }).filter(Boolean);
        const _wBattleExtra = (_wRelics.length ? ('<div style="font-size:11.5px;margin-top:4px"><b>肉鸽遗物（' + _wRelics.length + '）：</b><span class="nj-muted">' + esc(_wRelics.slice(0, 6).join('、') + (_wRelics.length > 6 ? '…' : '')) + '</span></div>') : '')
          + (_wDebtItems.length ? ('<div style="font-size:11.5px;margin-top:3px"><b>战后债务（' + _wDebtItems.length + '）：</b><span style="color:var(--nj-seal)">' + esc(_wDebtItems.slice(0, 4).join('；') + (_wDebtItems.length > 4 ? '…' : '')) + '</span></div>') : '');
        leftHtml += '<div class="nj-box" data-nj-battle-rescue="1"><div class="nj-box-hd"><span>⚔ 战盘与战态救场</span><span class="nj-badge ' + bBadgeCls + '">' + esc(bBadgeTxt) + '</span></div>' +
          '<div class="nj-dev-row">' +
            '<button type="button" class="nj-btn xs primary" data-nj="force-open-battle" title="重新扫描最新消息并拉起战盘">⚔ 强拉战盘</button>' +
            '<button type="button" class="nj-btn xs" data-nj="force-reset-battle" title="清空残留战斗状态与锁定">🧹 重置战态</button>' +
            '<button type="button" class="nj-btn xs" data-nj="open-fx-composer" title="打开拼好效特效合成台">✨ 拼好效 · 特效台</button>' +
            '<button type="button" class="nj-btn xs" data-nj="open-last-report" title="回看最近一场调律战报（只读）">📜 回看最近战报</button>' +
          '</div>' +
          _wBattleExtra +
          '<div class="nj-muted" style="font-size:12px;margin-top:4px">未自动拉起战盘时点「强拉战盘」重新读取；战局卡死或状态残留时点「重置战态」一键恢复。</div></div>';

        // 因果链轻量展示（当前大区优先，至多 3 条；无活跃因果链时自动隐藏）
        const rawChains = rec['因果链'];
        const activeChains = [];
        const pushChain = (c, fallbackName) => {
          if (!c || typeof c !== 'object') return;
          const st = String(un(c['状态'], '') || '').trim();
          const rawStage = un(c['阶'], un(c['阶段'], un(c['环'], un(c['当前环'], 1))));
          const stageStr = String(rawStage == null ? '' : rawStage).trim();
          const maxRing = parseInt(un(c['总环'], un(c['上限'], un(c['总环数'], 3))), 10) || 3;
          if (stageStr === '结' || stageStr === '已结' || st === '已闭环' || st === '已结') return;
          if (!isChainVisibleE2(c, sd)) return;
          const curRing = parseInt(stageStr, 10) || 1;
          if (curRing > maxRing) return;
          const cDist = String(un(c['大区'], '') || '').trim();
          if (activeZones && cDist && activeZones.indexOf(cDist) < 0) return;
          const cName = sanitizeCalText(String(un(c['键'], un(c['名'], un(c['标题'], un(c['名称'], un(c['id'], fallbackName))))) || fallbackName).trim());
          const cDesc = sanitizeCalText(String(un(c['伏笔'], un(c['当前'], un(c['描述'], un(c['脉络'], un(c['下一环提示'], ''))))) || '').trim());
          activeChains.push({ name: cName, dist: cDist, cur: curRing, max: maxRing, desc: cDesc, inCur: (cDist && (cDist === rk || cDist === insp)) ? 1 : 0 });
        };
        if (Array.isArray(rawChains)) {
          rawChains.forEach((c, idx) => pushChain(c, '因果链' + (idx + 1)));
        } else if (rawChains && typeof rawChains === 'object') {
          Object.keys(rawChains).forEach(ck => pushChain(rawChains[ck], ck));
        }
        activeChains.sort((a, b) => b.inCur - a.inCur);
        const visChains = activeChains.slice(0, 3);
        if (visChains.length) {
          leftHtml += '<div class="nj-box"><div class="nj-box-hd"><span>' + gl('因果链') + '伏笔（活跃线索）</span><span class="nj-badge gold">' + visChains.length + ' 条</span></div>' +
            visChains.map((ch, idx) => {
              const tracePrompt = '【因果链追查】顺着「' + ch.name + '」（第' + ch.cur + '/' + ch.max + '环' + (ch.dist ? '·' + ch.dist : '') + '）的现有伏笔继续深挖：' + (ch.desc || '查明幕后关联与下一环线索') + '。';
              return '<div class="nj-chain-item">' +
                '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap">' +
                  '<span><b>' + esc(ch.name) + '</b>' + (ch.dist ? ' <span class="nj-muted">[' + esc(ch.dist) + ']</span>' : '') + '</span>' +
                  '<span class="nj-badge gold nj-tnum">第 ' + ch.cur + '/' + ch.max + ' 环</span>' +
                '</div>' +
                (ch.desc ? '<div class="nj-muted" style="font-size:12px;margin-top:2px">' + esc(ch.desc) + '</div>' : '') +
                '<div class="nj-wa-acts"><button type="button" class="nj-btn xs primary" data-nj="chain-trace-task" data-title="' + esc('追查·' + ch.name) + '" data-dist="' + esc(ch.dist || rk || dz) + '" data-clue="' + esc('第' + ch.cur + '/' + ch.max + '环：' + (ch.desc || '查明幕后关联与下一环线索')) + '" data-src="因果链" data-tag="' + esc(tracePrompt) + '" data-key="' + esc('chain_trace_' + idx + '_' + ch.name) + '">🔎 追查此线</button></div>' +
              '</div>';
            }).join('') + '</div>';
        } else {
          leftHtml += '<details class="nj-box nj-det"><summary style="display:flex;justify-content:space-between;align-items:center;list-style:none"><span>' + gl('因果链') + '伏笔</span><span class="nj-muted">0 条活跃（展开说明）</span></summary>' +
            '<div class="nj-muted" style="font-size:12px;margin-top:5px">介入各地事件、完成委托或做出关键抉择后，后续伏笔会自动串联并在此浮现。</div></details>';
        }

        const rawWaveIds = (WorldAliveCore && typeof WorldAliveCore.listWavePresets === 'function')
          ? WorldAliveCore.listWavePresets()
          : ['标准', '风暴'];
        const waveIds = rawWaveIds.indexOf('缓慢') >= 0 ? rawWaveIds : ['缓慢'].concat(rawWaveIds);
        const curWaveNorm = normalizeCampPaceKey(un(w['节奏档位'], q.mode) || q.mode);
        leftHtml += '<div class="nj-box"><div class="nj-box-hd"><span>世界节奏档位</span><span class="nj-badge gold">' + esc(getWaveLabel(curWaveNorm) || q.mode) + '</span></div>' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">' +
            '<div class="nj-dev-row">' + waveIds.map(wid => {
              const isWaveOn = (q.mode === wid) || (curWaveNorm === wid) || (wid === '缓慢' && curWaveNorm === '缓慢') || (wid === '风暴' && curWaveNorm === '直接搞事');
              const onCls = isWaveOn ? (wid === '风暴' ? 'accent' : 'primary') : '';
              return '<button type="button" class="nj-btn xs ' + onCls + '" data-nj="set-pace" data-k="' + esc(wid) + '">' + esc(getWaveLabel(wid)) + '</button>';
            }).join('') + '</div>' +
            '<span class="nj-muted">' + (q.mode === '静默' ? '静默模式：后台推进已暂停' : (q.rest.inRest ? ('休整保护：余 ' + q.rest.leftDays + ' 天') : '无休整保护')) + '</span>' +
          '</div></div>';

        const isoOn = Boolean(un(w['世界观隔离'], false));
        leftHtml += '<div class="nj-box"><div class="nj-box-hd"><span>世界观隔离（独立/自定义世界开关）</span><span class="nj-badge ' + (isoOn ? 'gold' : '') + '">' + (isoOn ? '独立世界' : '主世界互通') + '</span></div>' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">' +
            '<div class="nj-dev-row"><button type="button" class="nj-btn xs ' + (isoOn ? 'primary' : '') + '" data-nj="set-isolate" data-k="1">开启隔离 (不串台)</button>' +
            '<button type="button" class="nj-btn xs ' + (!isoOn ? 'primary' : '') + '" data-nj="set-isolate" data-k="0">关闭隔离 (主世界)</button></div>' +
            '<span class="nj-muted">' + (isoOn ? '已隔离：屏蔽主世界大区设定与后台事件，随时可关' : '未隔离：与主世界互通，各大区传闻正常生效') + '</span>' +
          '</div></div>';

        const evMap = (sd['事件'] && typeof sd['事件'] === 'object') ? sd['事件'] : {};
        const oaMap = (sd['原创剧情'] && typeof sd['原创剧情'] === 'object') ? sd['原创剧情'] : {};
        const arcMap = (sd['暗线'] && typeof sd['暗线'] === 'object') ? sd['暗线'] : {};
        const waStars = loadWaStars();
        const renderWaEntry = (entry, isQueue) => {
          const kind = String(entry.kind || '');
          const eid = String(entry.id || '');
          if (kind === 'orig_spawn') {
            const spawnArea = String(rk || dz || '当前大区').trim();
            const spawnPrompt = '【GM 导演·点亮原创剧情】请以 GM 身份将「' + spawnArea + '」后台已就绪的迷雾征兆立即具象化为 1 条新的原创剧情线，同步写入 /原创剧情（第1/4段·已知或风声），勿重复写入 /任务。';
            return '<div class="nj-wa-item fog"><div><span class="nj-badge">新动向</span> <b>[迷雾征兆] ' + esc(spawnArea) + ' · 模糊动向</b> <span class="nj-muted">后台新剧情素材已备，跨天可触发</span></div>' +
              '<div class="nj-muted" style="font-size:12px;margin-top:2px">破雾路径：点亮原创线 → 探明风声 → 主动介入</div>' +
              '<div class="nj-wa-acts"><button type="button" class="nj-btn xs primary" data-nj="fill-text" data-close="1" data-tag="' + esc(spawnPrompt) + '" data-key="GM_点亮原创剧情">✨ 立即点亮原创线</button></div></div>';
          }
          const raw = kind === 'event' ? (evMap[eid] || {}) : ((kind === 'orig' || kind === 'orig_adv') ? (oaMap[eid] || {}) : (kind === 'arc' ? (arcMap[eid] || {}) : {}));
          const knownLvl = normalizeKnownLevel(un(raw['已知'], ''));
          const isUnknown = (knownLvl === 'E0_UNKNOWN');
          const isRumor = (knownLvl === 'E0_RUMOR');
          const isKnown = !isUnknown && !isRumor;
          const dName = String(entry.dist || un(raw['大区'], '') || rk || dz || '当前大区').trim();
          const safeEid = getSafeEventTitle(raw, eid, dName);
          const stageStr = String(entry.stageLabel || un(raw['阶段'], '') || (kind === 'orig_adv' && entry.stage ? ('第' + entry.stage + '/4段') : '') || '').trim();
          const intervStr = String(entry.intervene || un(raw['介入'], '未涉及') || '未涉及').trim();
          const isRewind = /逆流窗/.test(stageStr);
          const isHotStage = /剑拔弩张|爆发/.test(stageStr);

          let badgeHtml = '';
          if (isQueue) {
            badgeHtml = '<span class="nj-badge ' + (entry.slot === 'primary' ? 'accent' : (entry.slot === 'secondary' ? 'warn' : '')) + '">' + (entry.slot === 'primary' ? '主冲突' : (entry.slot === 'secondary' ? '次要风声' : '排队')) + '</span>';
          } else {
            badgeHtml = '<span class="nj-badge ' + (isRewind ? 'accent' : 'gold') + '">' + (kind === 'orig' ? '原创线' : (isRewind ? '逆流窗' : '进行中')) + '</span>';
          }
          const isOrigEntry = (kind === 'orig' || kind === 'orig_adv') && eid && !!oaMap[eid];
          const origCtrl = isOrigEntry ? String(un(raw['控制'], '') || '').trim() : '';
          if (isUnknown) badgeHtml += ' <span class="nj-badge">迷雾</span>';
          else if (isRumor) badgeHtml += ' <span class="nj-badge warn">风声</span>';
          if (origCtrl === '聚焦') badgeHtml += ' <span class="nj-badge gold">⭐ 聚焦</span>';
          else if (origCtrl === '暂缓') badgeHtml += ' <span class="nj-badge">⏸ 暂缓</span>';

          let bodyHtml = '';
          if (isUnknown) {
            bodyHtml = ' <b>[迷雾征兆] ' + esc(dName) + ' · 模糊动向</b>' +
              '<div class="nj-muted" style="font-size:12px;margin-top:2px">街巷偶有异样征兆，尚未探明真容' + (isRewind ? ' · ⚠ 已出现晶核逆流窗' : '') + '</div>' +
              '<div class="nj-muted" style="font-size:12px;margin-top:2px">破雾路径：打探线索 → 探明风声 → 主动介入</div>';
          } else if (isRumor) {
            bodyHtml = ' <b>' + esc(safeEid) + '</b> <span class="nj-muted">(' + esc(dName + (stageStr ? '·' + stageStr : '') + '·风声初露') + ')</span>';
          } else {
            const tailMeta = isQueue
              ? (entry.source ? (' <span class="nj-muted">[' + esc(entry.source) + ']</span>') : '')
              : (' <span class="nj-muted">(' + esc((dName ? dName + '·' : '') + (stageStr || '进行中') + '·' + intervStr) + ' · ' + (entry.daysLeft > 0 ? ('距推进 ' + entry.daysLeft + ' 天') : '已到推进窗') + ')</span>');
            bodyHtml = ' ' + (isQueue ? esc(entry.label) : ('<b>' + esc(safeEid) + '</b>')) + tailMeta;
          }
          const riskHint = waRiskRewardHint(stageStr, isUnknown);
          const taskTitle = isUnknown ? ('[迷雾征兆] ' + dName + '动向') : safeEid;
          const taskClue = isUnknown ? ('在' + dName + '打探近期迷雾征兆与异常风声') : (dName + (stageStr ? '·' + stageStr : '') + '（来自世界活化）');
          const alreadyStarred = !!waStars[taskTitle];

          const btns = [];
          const safeRef = isUnknown ? ('「' + dName + '」近期的迷雾征兆') : ('「' + safeEid + '」');
          const btnKeyBase = 'wa_' + kind + '_' + (isUnknown ? dName : eid);
          btns.push('<button type="button" class="nj-btn xs' + (alreadyStarred ? ' primary' : '') + '" data-nj="track-wa-task" data-title="' + esc(taskTitle) + '" data-dist="' + esc(dName) + '" data-clue="' + esc(taskClue) + '" data-src="世界活化">' + (alreadyStarred ? '⭐ 已关注' : '☆ 关注动向') + '</button>');
          if (isUnknown || isRumor) {
            const probePrompt = isUnknown
              ? ('【世界活化·打探线索】在「' + dName + '」留心近期的迷雾征兆与异常风声，向本地熟客、情报商或终端打探背后动向。')
              : ('【世界活化·打探线索】围绕「' + dName + '」传出的风声「' + safeEid + '」，进一步查访知情人并核实内情。');
            btns.push('<button type="button" class="nj-btn xs" data-nj="fill-text" data-close="1" data-tag="' + esc(probePrompt) + '" data-key="' + esc(btnKeyBase + '_probe') + '">🔍 打探线索</button>');
          }
          if (isRumor || isKnown || isHotStage) {
            const actPrompt = '【世界活化·主动介入】决定亲自插手' + safeRef + '（' + dName + (stageStr ? '·' + stageStr : '') + '），主动前往现场介入局势。';
            btns.push('<button type="button" class="nj-btn xs primary" data-nj="wa-act-task" data-title="' + esc(taskTitle) + '" data-dist="' + esc(dName) + '" data-clue="' + esc(taskClue) + '" data-src="世界活化·介入" data-tag="' + esc(actPrompt) + '" data-key="' + esc(btnKeyBase + '_act') + '">⚡ 主动介入</button>');
          }
          if (isRewind) {
            const rwPrompt = '【世界活化·晶核逆流】抓住' + safeRef + '的逆流窗，动用天穹晶核逆转局势走向！';
            btns.push('<button type="button" class="nj-btn xs nj-wa-rewind" data-nj="fill-text" data-close="1" data-tag="' + esc(rwPrompt) + '" data-key="' + esc(btnKeyBase + '_rewind') + '">🌀 晶核逆流</button>');
          }
          if (isOrigEntry) {
            btns.push('<button type="button" class="nj-btn xs' + (origCtrl === '聚焦' ? ' primary' : '') + '" data-nj="orig-ctrl" data-k="' + esc(eid) + '" data-ctrl="' + (origCtrl === '聚焦' ? '' : '聚焦') + '">' + (origCtrl === '聚焦' ? '⭐ 已聚焦' : '⭐ 聚焦') + '</button>');
            btns.push('<button type="button" class="nj-btn xs' + (origCtrl === '暂缓' ? ' accent' : '') + '" data-nj="orig-ctrl" data-k="' + esc(eid) + '" data-ctrl="' + (origCtrl === '暂缓' ? '' : '暂缓') + '">' + (origCtrl === '暂缓' ? '⏸ 已暂缓' : '⏸ 暂缓') + '</button>');
            btns.push('<button type="button" class="nj-btn xs" data-nj="orig-ctrl" data-k="' + esc(eid) + '" data-ctrl="收束">✓ 收束</button>');
          }
          return '<div class="nj-wa-item' + (isUnknown ? ' fog' : '') + '"><div>' + badgeHtml + bodyHtml + '</div>' +
            '<div class="nj-muted" style="font-size:12px;margin-top:2px">⚖ ' + esc(riskHint) + '</div>' +
            (btns.length ? '<div class="nj-wa-acts">' + btns.join('') + '</div>' : '') + '</div>';
        };

        const badgeTxt = q.items.length
          ? ('待推 ' + q.items.length + ' 项' + (trackList.length ? ' · 活跃 ' + trackList.length : ''))
          : (trackList.length ? ('活跃 ' + trackList.length + ' · 待推 0') : '0 待推');
        const spawnHint = q.rest && q.rest.inRest
          ? ('休整保护中（余 ' + q.rest.leftDays + ' 天后恢复新动向）')
          : (q.gapLeft === null ? '' : (q.gapLeft > 0 ? ('距下次新原创开篇约 ' + q.gapLeft + ' 天') : '新原创素材已备，跨天可触发'));
        rightHtml += '<div class="nj-box"><div class="nj-box-hd"><span>' + gl('世界活化', '世界动态') + '队列</span><span class="nj-muted">' + badgeTxt + '</span></div>' +
          (q.items.length
            ? q.items.map(it => renderWaEntry(it, true)).join('')
            : (trackList.length
                ? trackList.map(tr => renderWaEntry(tr, false)).join('')
                : '<div class="nj-muted">当前无活跃事件。</div>')) +
          (spawnHint ? '<div class="nj-muted" style="font-size:12px;margin-top:4px">' + esc(spawnHint) + '</div>' : '') +
          (warns.length ? '<div style="margin-top:6px;border-top:1px dashed var(--nj-line);padding-top:5px">' + warns.map(wn => '<div style="font-size:12px;color:var(--nj-warn)">' + svgIcon('alert', 11) + ' ' + esc(wn.reason) + '</div>').join('') + '</div>' : '') + '</div>';
      } else if (curWorldSub === 'region') {
        const leftSecs = activeWorldSecs.filter(s => s.side === 'left');
        const rightSecs = activeWorldSecs.filter(s => s.side !== 'left');
        if (leftSecs.length && rightSecs.length) {
          leftHtml += leftSecs.map(s => renderSinglePluginSection(s, 'world', worldCtx)).join('');
          rightHtml += rightSecs.map(s => renderSinglePluginSection(s, 'world', worldCtx)).join('');
        } else if (activeWorldSecs.length === 1) {
          singleCol = true;
          leftHtml += renderSinglePluginSection(activeWorldSecs[0], 'world', worldCtx);
        } else {
          const mid = Math.ceil(activeWorldSecs.length / 2);
          leftHtml += activeWorldSecs.slice(0, mid).map(s => renderSinglePluginSection(s, 'world', worldCtx)).join('');
          rightHtml += activeWorldSecs.slice(mid).map(s => renderSinglePluginSection(s, 'world', worldCtx)).join('');
        }
      } else {
        const vis = Array.isArray(rec['已踏足大区']) ? rec['已踏足大区'] : [];
        const inspTiers = DISTRICT_TIERS[insp];
        leftHtml += '<div class="nj-box"><div class="nj-box-hd"><span>' + (activeZones && activeZones.length === 1 ? (esc(activeZones[0]) + '测绘星图') : '全境与虚回廊测绘星图') + '</span></div>' +
          '<div class="nj-reg-grid">' + mapRegs.map(r => {
            const rm = REGION_META[r];
            return '<button type="button" class="nj-reg-node ' + (insp === r ? 'on' : '') + '" data-nj="inspect-reg" data-k="' + esc(r) + '"><span><b>[' + rm.seal + ']</b> ' + esc(r) + '</span><span class="nj-muted">' + (vis.indexOf(r) >= 0 ? '已踏足' : '未至') + '</span></button>';
          }).join('') + '</div>' +
          '<div style="margin-top:8px;padding:7px 9px;background:var(--nj-paper);border:1px solid var(--nj-line-soft)">' +
            buildDistrictBanner(insp, inspMeta) +
            '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap"><strong>[' + inspMeta.seal + '] ' + esc(insp) + '</strong>' +
            '<div class="nj-dev-row"><button type="button" class="nj-btn xs" data-nj="preview-bone" data-k="' + inspMeta.bone + '">预览此区配色</button>' +
            '<button type="button" class="nj-btn xs primary" data-nj="fill-text" data-close="1" data-tag="动身前往「' + esc(insp) + '」，探寻当地风物与动态。" data-key="前往_' + esc(insp) + '">启程前往</button></div></div>' +
            '<div class="nj-muted">' + esc(inspMeta.vibe) + ' ｜ 物价 ×' + inspRip.priceMul + ' · 赏金 ×' + inspRip.bountyMul + '</div>' +
            (Array.isArray(inspTiers) && inspTiers.length ? '<details class="nj-det"><summary>展开' + esc(insp) + ' ' + inspTiers.length + ' 层地标索引</summary><div style="margin-top:4px;display:grid;gap:2px">' + inspTiers.map(t => '<div class="nj-muted"><b>' + esc(t[0]) + ' ' + esc(t[1]) + '：</b>' + esc(t[2]) + '</div>').join('') + '</div></details>' : '') +
          '</div></div>';

        rightHtml += '<div class="nj-box"><div class="nj-box-hd"><span>破军金榜与战略配给</span><span class="nj-badge gold">' + esc(un(h['金榜席位'], '未入榜')) + '</span></div>' +
          '<div style="font-size:12px">功勋：<b class="nj-tnum">' + (Number(un(h['金榜功勋'], 0)) || 0) + '</b> ｜ 上次配给：' + esc(un(h['上次配给日'], '尚未领取')) + '</div></div>';
        const fxKeys = Object.keys(sd['势力'] || {}).filter(fk => {
          if (!activeZones) return true;
          if (typeof WorldAliveCore.isPairInActiveRegions === 'function') return WorldAliveCore.isPairInActiveRegions(fk, activeZones);
          return true;
        });
        rightHtml += '<div class="nj-box"><div class="nj-box-hd"><span>势力关系摘要</span></div>' +
          (fxKeys.length ? fxKeys.map(fk => { const f = sd['势力'][fk] || {}; return '<div style="display:flex;justify-content:space-between;font-size:12.5px;padding:2px 0"><span>' + esc(fk) + '</span><span class="nj-tnum">' + esc(un(f['状态'], '')) + ' (' + un(f['态度'], 0) + ')</span></div>'; }).join('') : '<div class="nj-muted">当前大区暂无显著势力动向。</div>') + '</div>';
      }
    } else if (state.tab === 'calendar') {
      singleCol = true;
      const curDateStr = String(un(w['纪年日期'], '') || '').trim();
      const curTimeStr = String(un(w['时间段'], '') || '').trim();
      const calCfg = (w['历法配置'] && typeof w['历法配置'] === 'object') ? w['历法配置'] : null;
      const winDefault = CAL_CORE.resolveWindowDays(null, w, 3);
      const isoOnCal = Boolean(un(w['世界观隔离'], false));
      const activeZones = getActiveZones(w);
      const evMapCal = (sd['事件'] && typeof sd['事件'] === 'object') ? sd['事件'] : {};
      const schedList = Array.isArray(rec['日程']) ? rec['日程'] : [];
      const schedMemIds = CAL_CORE.buildSchedMemIds(schedList);
      const promArr = (Array.isArray(rec['承诺账']) ? rec['承诺账'] : []).filter(p => String(p || '').trim() && !/\[(已过期|已了结|已失效)\]/.test(String(p || '')));
      const memStoreCal = mergeMemLensWithStat(readMemLensStore(), rec);
      const focusId = state.calFocusId || '';
      const calView = state.calView === 'list' ? 'list' : 'week';
      const weekOff = Math.trunc(Number(state.calWeekOffset) || 0);
      const calModeLabel = (calCfg && calCfg['历法名'])
        ? String(calCfg['历法名']).trim()
        : (curDateStr && /^Day\s*\d+/i.test(curDateStr) ? '天数历' : '标准纪年');

      const fmtDeltaTag = (d) => {
        if (d === null || !isFinite(d)) return '待定';
        if (d === 0) return '今日';
        if (d === 1) return '明天';
        if (d === 2) return '后天';
        if (d === -1) return '昨日';
        return d > 0 ? ('T+' + d + '天') : ('已过' + Math.abs(d) + '天');
      };

      const schedEntries = schedList.map((sc, idx) => {
        const memId = schedMemIds[idx] || ('cal:sc:' + idx);
        const dt = String(un(sc['日期'], '') || sc.date || '').trim();
        const ti = String(un(sc['标题'], '') || sc.title || '未命名日程').trim();
        const ds = String(un(sc['大区'], '') || sc.district || '').trim();
        const st = String(un(sc['状态'], '待办') || '待办').trim();
        const nt = String(un(sc['备注'], '') || sc.note || '').trim();
        const rp = String(un(sc['周期'], '') || sc.repeat || '').trim();
        const wd = CAL_CORE.resolveWindowDays(sc['预警天数'] != null ? sc['预警天数'] : sc.windowDays, w, winDefault);
        const isDone = (st === '已完成' || st === '已取消') || Boolean(memStoreCal.archived[memId]);
        const isPinned = Boolean(memStoreCal.pinned[memId]);
        const delta = dt ? CAL_CORE.diffCalDays(dt, curDateStr, calCfg, rp) : null;
        return { kind: 'sched', idx, memId, date: dt, title: ti, dist: ds, status: st, note: nt, repeat: rp, wDays: wd, isDone, isPinned, delta };
      });

      const promDateRe = /(?:\d{4}[-/.年]\d{1,2}[-/.月]\d{1,2}日?|\d{1,2}月\d{1,2}日|Day\s*\d+|第\s*\d+\s*天)/i;
      const promEntries = promArr.map((p, idx) => {
        const txt = String(p || '').trim();
        const m = promDateRe.exec(txt);
        const dt = m ? m[0].trim() : '';
        return { kind: 'prom', idx, memId: 'cal:prom:' + idx, date: dt, title: txt, note: '', isDone: false, isPinned: false };
      });

      const unifiedEvents = [];
      const seenEv = Object.create(null);
      const pushCalEvent = (src) => {
        if (!src || !src.title) return;
        const normKey = String(src.dedupKey || src.title).trim();
        if (!normKey || seenEv[normKey]) return;
        seenEv[normKey] = true;
        unifiedEvents.push(src);
      };

      // 1) 世界自定义历法公开节点（优先消费 世界.日历节点 中文主键，兼容旧公开节点）
      const rawWorldNodes = Array.isArray(w['日历节点']) ? w['日历节点'] : [];
      const seenNodeIds = Object.create(null);
      rawWorldNodes.forEach((nd, idx) => {
        if (!nd || typeof nd !== 'object') return;
        const nid = String(un(nd['id'], '') || un(nd['公开名目'], '') || un(nd['标题'], '') || ('node_' + idx)).trim();
        const title = sanitizeCalText(String(un(nd['公开名目'], '') || un(nd['标题'], '') || un(nd['名称'], '') || '').trim());
        if (!title) return;
        seenNodeIds[nid] = true;
        seenNodeIds[title] = true;
        const ds = String(un(nd['大区'], '') || '').trim();
        if (activeZones && ds && REGION_META[ds] && activeZones.indexOf(ds) < 0) return;
        const stStr = String(un(nd['状态'], '') || '').trim();
        const att = String(un(nd['玩家态度'], '') || '').trim();
        const postUntil = String(un(nd['延期至'], '') || '').trim();
        const dt = postUntil || String(un(nd['目标日'], '') || un(nd['日期'], '') || '').trim();
        const rp = String(un(nd['周期'], '') || '').trim();
        const wd = CAL_CORE.resolveWindowDays(nd['预警天数'] != null ? nd['预警天数'] : nd.windowDays, w, winDefault);
        const graceDays = Number(un(nd['宽限天数'], 0)) || 0;
        const delta = dt ? CAL_CORE.diffCalDays(dt, curDateStr, calCfg, rp) : null;
        const memId = String(un(nd['memId'], '') || makeCalMemId('node', nid)).trim();
        const isPinned = Boolean(memStoreCal.pinned[memId] || att === '关注');
        const closedNode = stStr === '已落幕' || /^(已处理|婉拒|旁观|已委托)$/.test(att);
        const isDone = closedNode || Boolean(memStoreCal.archived[memId]);
        const mandatory = Boolean(un(nd['必发'], false));
        const inWin = !isDone && (
          stStr === '预警中' || stStr === '当日触发' || stStr === '临险顺延' ||
          (delta !== null && delta >= -graceDays && delta <= wd)
        );
        const teaser = sanitizeCalText(String(un(nd['预告'], '') || un(nd['公开预告'], '') || '').trim());
        const rumor = inWin ? teaser : '';
        const evLink = String(un(nd['关联事件'], '') || '').trim();
        const sponsor = String(un(nd['发起方角色'], '') || '').trim();
        const entryWay = String(un(nd['入口方式'], '') || '').trim();
        pushCalEvent({
          kind: inWin ? 'near' : 'far',
          dedupKey: 'node:' + nid,
          memId, nodeId: nid, evKey: evLink, title, date: dt, repeat: rp, dist: ds,
          wDays: wd, delta, rumor, teaser, isPinned, isDone, mandatory,
          attitude: att, postponeUntil: postUntil, sponsor, entryWay,
          source: mandatory ? '必发节点' : (stStr || '历法节点')
        });
      });
      (CAL_CORE.listWorldCalNodesPublic(w) || []).forEach(cn => {
        const title = sanitizeCalText(cn.title || '');
        if (!title || seenNodeIds[title]) return;
        const dt = String(cn.date || '').trim();
        const rp = String(cn.repeat || '').trim();
        const ds = String(cn.district || '').trim();
        const wd = CAL_CORE.resolveWindowDays(cn.windowDays, w, winDefault);
        const delta = dt ? CAL_CORE.diffCalDays(dt, curDateStr, calCfg, rp) : null;
        const memId = makeCalMemId('node', cn.id || title);
        const isPinned = Boolean(memStoreCal.pinned[memId]);
        const isDone = Boolean(memStoreCal.archived[memId]);
        const inWin = !isDone && delta !== null && delta >= 0 && delta <= wd;
        const rumor = inWin ? sanitizeCalText(cn.rumor || cn.teaser || '') : '';
        const teaser = sanitizeCalText(cn.teaser || '');
        pushCalEvent({
          kind: inWin ? 'near' : 'far',
          dedupKey: 'wn:' + title + ':' + dt,
          memId, nodeId: cn.id || title, evKey: '', title, date: dt, repeat: rp, dist: ds, wDays: wd, delta, rumor, teaser, isPinned, isDone, mandatory: Boolean(cn.mandatory), attitude: '', source: '历法节点'
        });
      });

      // 2) 全局公开预设历法事件（世界观隔离时自动隐藏）
      if (!isoOnCal) {
        (listPublicCalEvents() || []).forEach(ev => {
          const title = sanitizeCalText(ev.title || ev.name || '');
          if (!title) return;
          const ds = String(ev.district || ev['大区'] || '').trim();
          if (activeZones && ds && REGION_META[ds] && activeZones.indexOf(ds) < 0) return;
          const dt = String(ev.date || '').trim();
          const rp = String(ev.repeat || '').trim();
          const wd = CAL_CORE.resolveWindowDays(ev.windowDays, w, winDefault);
          const delta = dt ? CAL_CORE.diffCalDays(dt, curDateStr, calCfg, rp) : null;
          const memId = makeCalMemId('pub', ev.id || title);
          const isPinned = Boolean(memStoreCal.pinned[memId]);
          const isDone = Boolean(memStoreCal.archived[memId]);
          const inWin = !isDone && delta !== null && delta >= 0 && delta <= wd;
          const rumor = inWin ? sanitizeCalText(ev.rumor || ev.publicHint || '') : '';
          const teaser = sanitizeCalText(ev.teaser || ev.publicHint || '');
          pushCalEvent({
            kind: inWin ? 'near' : 'far',
            dedupKey: 'pub:' + (ev.id || title),
            memId, nodeId: '', evKey: '', title, date: dt, repeat: rp, dist: ds, wDays: wd, delta, rumor, teaser, isPinned, isDone, mandatory: false, attitude: '', source: '公开节律'
          });
        });
      }

      // 3) 动态 /事件 表（严格防剧透：过滤真相键 + getSafeEventTitle，仅窗口内展示表层风声）
      Object.keys(evMapCal).forEach(ek => {
        const rawEv = evMapCal[ek];
        if (!rawEv || typeof rawEv !== 'object') return;
        const safeObj = {};
        Object.keys(rawEv).forEach(fk => {
          if (!CAL_SPOILER_KEY_RE.test(fk)) safeObj[fk] = rawEv[fk];
        });
        const ds = String(un(safeObj['大区'], '') || '').trim();
        if (activeZones && ds && REGION_META[ds] && activeZones.indexOf(ds) < 0) return;
        const stg = String(un(safeObj['当前阶段'], '') || un(safeObj['阶段'], '') || un(safeObj['状态'], '') || '').trim();
        const pHand = String(un(safeObj['玩家处理'], '') || '').trim();
        const att = String(un(safeObj['玩家态度'], '') || '').trim();
        const closed = /^(已结束|已完成|已消散|已关闭|已失效|已平息|已结案|已落幕)$/.test(stg) || pHand === '已处理' || /^(已处理|婉拒|旁观|已委托)$/.test(att);
        const title = getSafeEventTitle(safeObj, ek, ds || dist || rk);
        const postUntil = String(un(safeObj['延期至'], '') || '').trim();
        const dt = postUntil || String(un(safeObj['目标日'], '') || un(safeObj['预计日期'], '') || un(safeObj['节点日期'], '') || un(safeObj['日期'], '') || un(safeObj['发生日期'], '') || un(safeObj['截止日期'], '') || '').trim();
        const rp = String(un(safeObj['周期'], '') || '').trim();
        const wd = CAL_CORE.resolveWindowDays(safeObj['预警天数'], w, winDefault);
        const delta = dt ? CAL_CORE.diffCalDays(dt, curDateStr, calCfg, rp) : null;
        const memId = makeCalMemId('ev', ek);
        const evMemK = 'ev:' + ek;
        const isPinned = Boolean(memStoreCal.pinned[memId] || memStoreCal.pinned[evMemK] || att === '关注');
        const isDone = closed || Boolean(memStoreCal.archived[memId] || memStoreCal.archived[evMemK]);
        const mandatory = Boolean(un(safeObj['必发'], false));
        const inWin = !isDone && delta !== null && delta >= 0 && delta <= wd;
        const knownLv = normalizeKnownLevel(un(safeObj['已知'], ''));
        const rawRumor = knownLv !== 'E0_UNKNOWN'
          ? String(un(safeObj['风声传闻'], '') || un(safeObj['表层风声'], '') || un(safeObj['风声线索'], '') || un(safeObj['公开风声'], '') || un(safeObj['风声'], '') || '').trim()
          : '';
        const rumor = (knownLv === 'E0_UNKNOWN' || !inWin) ? '' : sanitizeCalText(rawRumor || un(safeObj['公开预告'], '') || '');
        const teaser = knownLv === 'E0_UNKNOWN' ? '' : sanitizeCalText(String(un(safeObj['公开预告'], '') || (knownLv === 'E2' ? un(safeObj['摘要'], '') : '') || '').trim());
        pushCalEvent({
          kind: inWin ? 'near' : 'far',
          dedupKey: 'ev:' + ek,
          memId, nodeId: '', evKey: ek, title, date: dt, repeat: rp, dist: ds, wDays: wd, delta, rumor, teaser, isPinned, isDone, mandatory, attitude: att, postponeUntil: postUntil, source: stg || '动态事件'
        });
      });

      const nearEvents = unifiedEvents.filter(ev => ev.kind === 'near' && !ev.isDone)
        .sort((a, b) => (Number(Boolean(b.mandatory)) - Number(Boolean(a.mandatory))) || (Boolean(b.isPinned) - Boolean(a.isPinned)) || ((a.delta != null ? a.delta : 999) - (b.delta != null ? b.delta : 999)));
      const farEvents = unifiedEvents.filter(ev => ev.kind === 'far' && !ev.isDone)
        .sort((a, b) => (Number(Boolean(b.mandatory)) - Number(Boolean(a.mandatory))) || (Boolean(b.isPinned) - Boolean(a.isPinned)) || ((a.delta != null ? a.delta : 9999) - (b.delta != null ? b.delta : 9999)));
      const activeSchedCount = schedEntries.filter(s => !s.isDone).length;

      const weekDays = buildCalWeekDays(curDateStr, weekOff, calCfg);
      const proj = projectItemsToWeek(weekDays, schedEntries, promEntries, unifiedEvents, curDateStr, calCfg);
      let selDay = weekDays.find(d => d.offset === state.calSelectedOffset) || weekDays.find(d => d.isToday) || weekDays[0];
      if (selDay) state.calSelectedOffset = selDay.offset;

      const weekSpanTxt = (weekDays[0] && weekDays[6] && weekDays[0].dateStr)
        ? (weekDays[0].dateStr + ' ～ ' + weekDays[6].dateStr)
        : (curDateStr || '当前周');
      const weekTagTxt = weekOff === 0 ? '本周' : (weekOff > 0 ? ('未来第 ' + weekOff + ' 周') : ('过去第 ' + Math.abs(weekOff) + ' 周'));

      const renderCalActionItem = (it) => {
        const isFocus = focusId && (it.memId === focusId || (it.evKey && ('ev:' + it.evKey) === focusId));
        const focusAttr = isFocus ? ' data-cal-focus="1" style="border-color:var(--nj-acc);box-shadow:0 0 0 1px var(--nj-acc)"' : '';
        if (it.kind === 'sched') {
          return '<div class="nj-wa-item"' + focusAttr + '>' +
            '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap">' +
              '<span>' + (it.isPinned ? '📌 ' : '') + '<b style="' + (it.isDone ? 'text-decoration:line-through;opacity:.6' : '') + '">' + esc(it.title) + '</b>' +
              (it.date ? ' <span class="nj-badge nj-tnum">' + esc(it.date) + '</span>' : '') +
              (it.repeat ? ' <span class="nj-badge">' + esc(it.repeat) + '</span>' : '') +
              (it.dist ? ' <span class="nj-muted">[' + esc(it.dist) + ']</span>' : '') + '</span>' +
              '<div class="nj-dev-row">' +
                '<button type="button" class="nj-btn xs' + (it.isPinned ? ' primary' : '') + '" data-nj="cal-pin" data-k="' + esc(it.memId) + '">' + (it.isPinned ? '📌 已置顶' : '📌 置顶') + '</button>' +
                '<button type="button" class="nj-btn xs" data-nj="cal-handle" data-k="' + esc(it.memId) + '" data-sc="' + it.idx + '">' + (it.isDone ? '↺ 恢复' : '✓ 完成') + '</button>' +
                '<button type="button" class="nj-btn xs" data-nj="cal-del" data-k="' + it.idx + '">× 删</button>' +
              '</div>' +
            '</div>' +
            (it.note ? '<div class="nj-muted" style="font-size:12px;margin-top:3px">' + esc(it.note) + '</div>' : '') +
          '</div>';
        }
        if (it.kind === 'prom') {
          return '<div class="nj-wa-item"' + focusAttr + '>' +
            '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap">' +
              '<span>🤝 <b>' + esc(it.title) + '</b></span>' +
              '<button type="button" class="nj-btn xs" data-nj="fill-text" data-close="1" data-tag="想起先前的约定：「' + esc(it.title) + '」，准备前往履约。" data-key="履约_' + it.idx + '">💬 前往履约</button>' +
            '</div>' +
          '</div>';
        }
        const badgeCls = (it.mandatory || it.kind === 'near') ? 'accent' : '';
        const descTxt = it.kind === 'near' ? (it.rumor || it.teaser || '近期似有风声传开，具体情形仍待亲眼查证。') : (it.teaser || '公开预告节点，临近时将浮现更多表层风声。');
        const attTag = it.attitude ? (' <span class="nj-badge">' + esc(it.attitude) + (it.postponeUntil && it.attitude === '延后' ? ('至' + esc(it.postponeUntil)) : '') + '</span>') : '';
        const mandTag = it.mandatory ? ' <span class="nj-badge accent">🔥 必发</span>' : '';
        return '<div class="nj-wa-item"' + focusAttr + (it.mandatory && !isFocus ? ' style="border-color:rgba(196,74,56,.42);background:rgba(196,74,56,.05)"' : '') + '>' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap">' +
            '<span>' + (it.isPinned ? '📌 ' : '') + (it.mandatory ? '🔥 ' : (it.kind === 'near' ? '🔔 ' : '🗓 ')) + '<b>' + esc(it.title) + '</b>' +
            mandTag +
            (it.date ? ' <span class="nj-badge ' + badgeCls + ' nj-tnum">' + esc(it.date) + (it.delta !== null ? (' · ' + fmtDeltaTag(it.delta)) : '') + '</span>' : '') +
            attTag +
            (it.repeat ? ' <span class="nj-badge">' + esc(it.repeat) + '</span>' : '') +
            (it.dist ? ' <span class="nj-muted">[' + esc(it.dist) + ']</span>' : '') + '</span>' +
            '<div class="nj-dev-row">' +
              '<button type="button" class="nj-btn xs' + (it.isPinned ? ' primary' : '') + '" data-nj="cal-pin" data-k="' + esc(it.memId) + '" data-ev="' + esc(it.evKey || '') + '" data-nd="' + esc(it.nodeId || '') + '">' + (it.isPinned ? '📌 已置顶' : '📌 置顶') + '</button>' +
              '<button type="button" class="nj-btn xs primary" data-nj="cal-engage" data-k="' + esc(it.memId) + '" data-ev="' + esc(it.evKey || '') + '" data-nd="' + esc(it.nodeId || '') + '" data-title="' + esc(it.title) + '">⚡ 赴约</button>' +
              '<button type="button" class="nj-btn xs" data-nj="cal-postpone" data-k="' + esc(it.memId) + '" data-ev="' + esc(it.evKey || '') + '" data-nd="' + esc(it.nodeId || '') + '" data-title="' + esc(it.title) + '">⏳ 延后</button>' +
              '<button type="button" class="nj-btn xs" data-nj="cal-observe" data-k="' + esc(it.memId) + '" data-ev="' + esc(it.evKey || '') + '" data-nd="' + esc(it.nodeId || '') + '" data-title="' + esc(it.title) + '">👁 旁观</button>' +
              '<button type="button" class="nj-btn xs" data-nj="cal-decline" data-k="' + esc(it.memId) + '" data-ev="' + esc(it.evKey || '') + '" data-nd="' + esc(it.nodeId || '') + '" data-title="' + esc(it.title) + '">✋ 婉拒</button>' +
            '</div>' +
          '</div>' +
          '<div class="nj-muted" style="font-size:12px;margin-top:3px">' + esc(descTxt) + '</div>' +
        '</div>';
      };

      const quickAddDateVal = (selDay && selDay.dateStr) ? selDay.dateStr : curDateStr;
      const quickAddBoxHtml = '<div class="nj-box">' +
        '<div class="nj-box-hd"><span>➕ 记一笔日程</span><span class="nj-muted">自动填入：' + esc(quickAddDateVal || '可留空手填') + '</span></div>' +
        '<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin-bottom:6px">' +
          '<input id="njCalDateInp" class="nj-inp" type="text" value="' + esc(quickAddDateVal) + '" placeholder="日期（如当前历法格式）">' +
          '<input id="njCalTitleInp" class="nj-inp" type="text" placeholder="日程标题（必填，如：赴约 / 取装备）">' +
          '<input id="njCalDistInp" class="nj-inp" type="text" placeholder="大区（留空默认 ' + esc(dist || rk || '当前大区') + '）">' +
          '<div style="display:flex;gap:5px">' +
            '<select id="njCalRepeatSel" class="nj-inp" style="flex:1"><option value="">单次</option><option value="每周">每周</option><option value="每月">每月</option><option value="每年">每年</option></select>' +
            '<input id="njCalWinInp" class="nj-inp" type="number" min="0" max="30" placeholder="预警天(' + winDefault + ')" style="width:92px">' +
          '</div>' +
        '</div>' +
        '<div style="display:flex;gap:6px;align-items:center">' +
          '<input id="njCalNoteInp" class="nj-inp" type="text" placeholder="备注（选填：约定对象、地点或提醒）" style="flex:1">' +
          '<button type="button" class="nj-btn xs primary" data-nj="cal-add">✓ 记入周历</button>' +
        '</div>' +
      '</div>';

      const nearRumorsBoxHtml = '<div class="nj-box">' +
        '<div class="nj-box-hd"><span>🔔 近期风声与临近节点</span><span class="nj-badge accent">' + nearEvents.length + ' 条</span></div>' +
        (nearEvents.length
          ? nearEvents.map(renderCalActionItem).join('')
          : '<div class="nj-muted" style="font-size:12px">当前预警窗口（' + winDefault + ' 天内）风平浪静，暂无临近风声传开。</div>') +
        (proj.undatedScheds.length
          ? ('<div style="margin-top:8px;padding-top:7px;border-top:1px dashed var(--nj-line-soft)">' +
              '<div class="nj-muted" style="font-size:12px;margin-bottom:4px"><b>⏳ 待定日期日程（' + proj.undatedScheds.length + '）</b></div>' +
              proj.undatedScheds.map(renderCalActionItem).join('') +
            '</div>')
          : '') +
      '</div>';

      const promAndFarBoxHtml = '<div class="nj-box">' +
        '<div class="nj-box-hd"><span>🤝 承诺账与远期公开预告</span><span class="nj-badge">' + promEntries.length + ' 承诺 · ' + farEvents.length + ' 预告</span></div>' +
        (promEntries.length
          ? promEntries.map(renderCalActionItem).join('')
          : '<div class="nj-muted" style="font-size:12px;margin-bottom:6px">暂无未了结的公开承诺。</div>') +
        '<details class="nj-det" style="margin-top:6px"' + (!promEntries.length && farEvents.length ? ' open' : '') + '>' +
          '<summary>展开远期公开预告（' + farEvents.length + ' 项）</summary>' +
          '<div style="margin-top:6px">' +
            (farEvents.length ? farEvents.map(renderCalActionItem).join('') : '<div class="nj-muted" style="font-size:12px">暂无远期公开节律或预告节点。</div>') +
          '</div>' +
        '</details>' +
      '</div>';

      const heroHtml = '<div class="nj-cal-hero">' +
        '<div class="nj-cal-hero-l">' +
          '<div class="nj-cal-hero-date"><span>📅 ' + esc(curDateStr || '未定纪年') + '</span>' +
            (curTimeStr ? '<span class="nj-badge accent">' + esc(curTimeStr) + '</span>' : '') +
            '<span class="nj-badge">' + esc(calModeLabel) + '</span>' +
            (isoOnCal ? '<span class="nj-badge gold">世界隔离</span>' : '') +
          '</div>' +
          '<div class="nj-cal-hero-meta"><span>📍 ' + esc(dist || rk || '当前大区') + '</span><span>·</span><span>' + esc(weekTagTxt) + '：' + esc(weekSpanTxt) + '</span><span>·</span><span>预警窗 ' + winDefault + ' 天</span></div>' +
        '</div>' +
        '<div class="nj-cal-hero-r">' +
          '<div class="nj-cal-nav-grp" role="group" aria-label="周历翻页">' +
            '<button type="button" class="nj-btn xs" data-nj="cal-week-nav" data-k="-1">◀ 上周</button>' +
            '<button type="button" class="nj-btn xs' + (weekOff === 0 ? ' primary' : '') + '" data-nj="cal-week-nav" data-k="0">回到本周</button>' +
            '<button type="button" class="nj-btn xs" data-nj="cal-week-nav" data-k="1">下周 ▶</button>' +
          '</div>' +
          '<div class="nj-cal-view-grp" role="group" aria-label="视图切换">' +
            '<button type="button" class="nj-btn xs' + (calView === 'week' ? ' primary' : '') + '" data-nj="cal-view" data-k="week">📅 周历</button>' +
            '<button type="button" class="nj-btn xs' + (calView === 'list' ? ' primary' : '') + '" data-nj="cal-view" data-k="list">☰ 列表</button>' +
          '</div>' +
        '</div>' +
      '</div>';

      const summaryStripHtml = '<div class="nj-cal-summary-strip">' +
        '<span>本视野 7 日共 <b class="nj-tnum">' + proj.weekItemCount + '</b> 件事 · 临近风声 <b class="nj-tnum">' + nearEvents.length + '</b> · 待办日程 <b class="nj-tnum">' + activeSchedCount + '</b> · 承诺 <b class="nj-tnum">' + promEntries.length + '</b></span>' +
        '<span style="display:inline-flex;gap:8px;flex-wrap:wrap"><span><i style="color:#d97706">●</i> 临近风声</span><span><i style="color:#2f7d6e">●</i> 日程</span><span><i style="color:#8b5cf6">●</i> 承诺</span><span><i style="color:var(--nj-muted)">●</i> 公开预告</span></span>' +
      '</div>';

      let mainStageHtml = '';
      if (calView === 'week') {
        const weekGridHtml = '<div class="nj-cal-week-grid" role="grid" aria-label="七日周历">' +
          weekDays.map(d => {
            const isSel = selDay && d.offset === selDay.offset;
            const cls = 'nj-cal-day' + (d.isToday ? ' is-today' : '') + (d.isPast ? ' is-past' : '') + (isSel ? ' is-selected' : '');
            const shownItems = d.items.slice(0, 4);
            const moreCnt = Math.max(0, d.items.length - 4);
            const pillsHtml = shownItems.length
              ? shownItems.map(it => {
                  const ico = it.kind === 'near' ? '🔔' : (it.kind === 'prom' ? '🤝' : (it.kind === 'far' ? '🗓' : (it.isDone ? '✓' : (it.isPinned ? '📌' : '•'))));
                  const pCls = 'nj-cal-pill is-' + it.kind + (it.isPinned ? ' is-pin' : '') + (it.isDone ? ' is-done' : '');
                  return '<div class="' + pCls + '" title="' + esc(it.title) + '"><span>' + ico + '</span><span class="nj-cal-pill-t">' + esc(it.title) + '</span></div>';
                }).join('') + (moreCnt > 0 ? '<div class="nj-cal-day-more">+' + moreCnt + ' 项</div>' : '')
              : '<div class="nj-cal-day-empty">暂无安排</div>';
            return '<button type="button" class="' + cls + '" data-nj="cal-select-day" data-k="' + d.offset + '" aria-pressed="' + (isSel ? 'true' : 'false') + '">' +
              '<div class="nj-cal-day-hd">' +
                '<div style="display:flex;align-items:baseline;gap:3px;min-width:0"><span class="nj-cal-day-num">' + esc(d.shortDay) + '</span>' + (d.shortMonth ? '<span class="nj-cal-day-sub">' + esc(d.shortMonth) + '</span>' : '') + '</div>' +
                '<span class="nj-cal-day-rel">' + esc(d.relLabel) + '</span>' +
              '</div>' +
              '<div class="nj-cal-day-items">' + pillsHtml + '</div>' +
            '</button>';
          }).join('') +
        '</div>';

        const selItems = selDay ? selDay.items : [];
        const selTitle = selDay ? ((selDay.dateStr || selDay.relLabel) + (selDay.isToday ? '（今日）' : '')) : '今日';
        const selFocusBoxHtml = '<div class="nj-box">' +
          '<div class="nj-box-hd"><span>✦ 选中日焦点 · ' + esc(selTitle) + '</span><span class="nj-badge ' + (selItems.length ? 'accent' : '') + '">' + selItems.length + ' 件事</span></div>' +
          (selItems.length
            ? selItems.map(renderCalActionItem).join('')
            : '<div class="nj-muted" style="font-size:12px;padding:4px 0">这一天目前空着，适合自由逛街、赴约或推进个人日程；可以直接在下方顺手记一笔。</div>') +
          '<div class="nj-dev-row" style="margin-top:7px;padding-top:7px;border-top:1px dashed var(--nj-line-soft)">' +
            '<button type="button" class="nj-btn xs" data-nj="fill-text" data-close="1" data-tag="查看今日（' + esc(curDateStr || '今日') + '）的行程与近况，在「' + esc(dist || rk || '当前大区') + '」四处走走。" data-key="今日日常">☀ 今日日常</button>' +
            (selDay && !selDay.isToday && selDay.dateStr ? '<button type="button" class="nj-btn xs" data-nj="fill-text" data-close="1" data-tag="盘算「' + esc(selDay.dateStr) + '」这一天的安排与准备事项。" data-key="筹划_' + esc(selDay.dateStr) + '">🗓 筹划此日</button>' : '') +
          '</div>' +
        '</div>';

        mainStageHtml = weekGridHtml +
          '<div class="nj-cal-lower">' +
            '<div class="nj-cal-lower-col">' + selFocusBoxHtml + quickAddBoxHtml + '</div>' +
            '<div class="nj-cal-lower-col">' + nearRumorsBoxHtml + promAndFarBoxHtml + '</div>' +
          '</div>';
      } else {
        const allSchedBoxHtml = '<div class="nj-box">' +
          '<div class="nj-box-hd"><span>📋 全部个人日程</span><span class="nj-badge">' + activeSchedCount + ' 待办 / ' + schedEntries.length + ' 总计</span></div>' +
          (schedEntries.length
            ? schedEntries.map(renderCalActionItem).join('')
            : '<div class="nj-muted" style="font-size:12px">暂未记录个人日程，可在下方新增。</div>') +
        '</div>';
        mainStageHtml = '<div class="nj-cal-lower">' +
          '<div class="nj-cal-lower-col">' + allSchedBoxHtml + quickAddBoxHtml + '</div>' +
          '<div class="nj-cal-lower-col">' + nearRumorsBoxHtml + promAndFarBoxHtml + '</div>' +
        '</div>';
      }

      leftHtml += '<div class="nj-cal-page">' + heroHtml + summaryStripHtml + mainStageHtml + '</div>';
    } else if (state.tab === 'archive') {
      const vis = Array.isArray(rec['已踏足大区']) ? rec['已踏足大区'] : [], lins = Array.isArray(rec['已结识谱系']) ? rec['已结识谱系'] : [];
      const dis = Array.isArray(rec['已克制灾相']) ? rec['已克制灾相'] : [], badges = Array.isArray(rec['探索里程碑']) ? rec['探索里程碑'] : [];
      const totalD = getTotalDistrictCount();
      const milestones = getMilestones();
      const archCtx = { sd, w, h, rec, cr, bt, rk, dist, loc, esc, un, fillInput };
      leftHtml += '<div class="nj-box"><div class="nj-box-hd"><span>天穹博物探索图鉴</span><span class="nj-tnum">里程碑 ' + badges.length + '/' + milestones.length + '</span></div>' +
        '<div class="nj-meter-row"><span class="nj-muted">大区</span><div class="nj-ruler"><div class="nj-ruler-fill" style="width:' + Math.min(100, Math.round((vis.length / totalD) * 100)) + '%"></div></div><span class="nj-tnum">' + vis.length + '/' + totalD + '</span></div>' +
        '<div class="nj-meter-row"><span class="nj-muted">谱系</span><div class="nj-ruler"><div class="nj-ruler-fill" style="width:' + Math.round((lins.length / 24) * 100) + '%"></div></div><span class="nj-tnum">' + lins.length + '/24</span></div>' +
        '<div class="nj-muted" style="margin:4px 0 6px">已克制灾相：' + esc(dis.join(' · ') || '暂无') + '</div>' +
        '<div class="nj-mile-grid">' + milestones.map(m => { const lit = badges.indexOf(m.id) >= 0 || (Array.isArray(m.altIds) && m.altIds.some(aid => badges.indexOf(aid) >= 0)); return '<div class="nj-mile-badge ' + (lit ? 'lit' : '') + '"><div><b>' + esc(m.id) + '</b></div><div class="nj-muted">' + esc(lit ? m.buff : m.rule) + '</div></div>'; }).join('') + '</div></div>';

      const _pMap = sd['在场角色'] || {}, _bMap = sd['羁绊'] || {}, _tMap = sd['队伍'] || {};
      const _metSet = new Set();
      Object.keys(_pMap).forEach(n => { if (n && n !== '主角') _metSet.add(n); });
      Object.keys(_bMap).forEach(n => { if (n && n !== '主角') _metSet.add(n); });
      Object.keys(_tMap).forEach(n => { if (n && n !== '主角') _metSet.add(n); });
      const _metAll = [];
      const _unmetAll = [];
      for (let i = 0; i < _ROSTER_INDEX.length; i++) {
        const it = _ROSTER_INDEX[i];
        if (_metSet.has(it.name)) _metAll.push(it);
        else _unmetAll.push(it);
      }
      const _curDistKey = String(dist || rk || '').trim();
      const _curDistPrefix = _curDistKey ? _curDistKey.slice(0, 2).toLowerCase() : '';
      const _localTop5 = [];
      const _localSet = new Set();
      if (_curDistPrefix) {
        for (let i = 0; i < _unmetAll.length && _localTop5.length < 5; i++) {
          const it = _unmetAll[i];
          if (it.searchText.indexOf(_curDistPrefix) >= 0) { _localTop5.push(it); _localSet.add(it.name); }
        }
      }
      for (let i = 0; i < _unmetAll.length && _localTop5.length < 5; i++) {
        const it = _unmetAll[i];
        if (!_localSet.has(it.name) && it.isCore) { _localTop5.push(it); _localSet.add(it.name); }
      }
      for (let i = 0; i < _unmetAll.length && _localTop5.length < 5; i++) {
        const it = _unmetAll[i];
        if (!_localSet.has(it.name)) { _localTop5.push(it); _localSet.add(it.name); }
      }
      const _silAll = _unmetAll.filter(it => !_localSet.has(it.name));
      const _rqRaw = String(state.rosterQuery || '').trim();
      const _rq = _rqRaw.toLowerCase();
      const _metFiltered = _rq ? _metAll.filter(it => it.searchText.indexOf(_rq) >= 0) : _metAll;
      const _silFiltered = _rq ? _silAll.filter(it => it.searchText.indexOf(_rq) >= 0) : _silAll;
      const _showSilGrid = Boolean(state.rosterAllOpen || _rq);
      const _silTotalPages = Math.max(1, Math.ceil(_silFiltered.length / ROSTER_PAGE_SIZE));
      const _silCurPage = Math.min(Math.max(1, Number(state.rosterPage) || 1), _silTotalPages);
      state.rosterPage = _silCurPage;
      const _silSliceStart = (_silCurPage - 1) * ROSTER_PAGE_SIZE;
      const _silPageItems = _showSilGrid ? _silFiltered.slice(_silSliceStart, _silSliceStart + ROSTER_PAGE_SIZE) : [];
      const _mkCard = (it, kind) => {
        const n = it.name;
        const rTier = it.tier, rPh = it.phase, rRole = it.role;
        if (kind === 'sil') {
          return '<div class="nj-rcard is-sil"><div class="nj-rcard-top"><b>👤 ???</b><span class="nj-badge">' + esc(rPh) + '</span></div><div class="nj-muted">' + esc(rTier) + ' · 尚未邂逅</div></div>';
        }
        const stTag = _tMap[n] ? '在队' : (_pMap[n] ? '在场' : (kind === 'local' ? '同区活跃' : '已结识'));
        const actBtn = (_pMap[n] && !_tMap[n])
          ? '<button type="button" class="nj-btn xs primary" data-nj="invite" data-k="' + esc(n) + '">邀入队</button>'
          : '<button type="button" class="nj-btn xs" data-nj="fill-text" data-tag="打听关于「' + esc(n) + '」的最新动向" data-key="roster_' + esc(n) + '">打听行踪</button>';
        const avBtn = (kind === 'met')
          ? ' <button type="button" class="nj-btn xs" data-nj="open-npc-avatar" data-k="' + esc(n) + '" title="设置「' + esc(n) + '」自定义头像">📷 头像</button>'
          : '';
        return '<div class="nj-rcard ' + (kind === 'met' ? 'is-met' : 'is-local') + '">' +
          '<div class="nj-rcard-top"><b>' + esc(n) + '</b><span class="nj-badge">' + esc(stTag) + '</span></div>' +
          '<div class="nj-muted">' + esc(rTier + ' · ' + rPh + ' · ' + rRole) + '</div>' +
          '<div>' + actBtn + avBtn + '</div></div>';
      };
      const _silPagerHtml = (_showSilGrid && _silTotalPages > 1)
        ? ('<div class="nj-roster-pager">' +
            '<button type="button" class="nj-btn xs" data-nj="roster-page" data-k="' + (_silCurPage - 1) + '"' + (_silCurPage <= 1 ? ' disabled' : '') + '>‹ 上一页</button>' +
            '<span class="nj-muted nj-tnum">第 ' + _silCurPage + ' / ' + _silTotalPages + ' 页（共 ' + _silFiltered.length + ' 人 · 每页 ' + ROSTER_PAGE_SIZE + ' 条）</span>' +
            '<button type="button" class="nj-btn xs" data-nj="roster-page" data-k="' + (_silCurPage + 1) + '"' + (_silCurPage >= _silTotalPages ? ' disabled' : '') + '>下一页 ›</button>' +
          '</div>')
        : '';
      leftHtml += '<div class="nj-box"><div class="nj-box-hd"><span>📖 角色图鉴（遇过才亮）</span><span class="nj-tnum">已亮 ' + _metAll.length + ' / ' + _ROSTER_NAMES.length + '</span></div>' +
        '<div class="nj-roster-toolbar">' +
          '<input type="search" id="njRosterSearch" class="nj-roster-search" data-nj-input="roster-search" value="' + esc(_rqRaw) + '" placeholder="搜索角色名 / 属性 / 阶位 / 职业 / 区域…">' +
          (_rqRaw ? '<button type="button" class="nj-btn xs" data-nj="roster-search-clear">清空</button>' : '') +
        '</div>' +
        '<div class="nj-roster-sec-hd"><span>✨ 已结识（在场 / 羁绊 / 在队）</span><span>' + _metFiltered.length + (_rq ? (' / ' + _metAll.length) : '') + ' 人</span></div>' +
        (_metFiltered.length ? ('<div class="nj-roster-grid">' + _metFiltered.slice(0, ROSTER_PAGE_SIZE).map(it => _mkCard(it, 'met')).join('') + '</div>' + (_metFiltered.length > ROSTER_PAGE_SIZE ? '<div class="nj-muted" style="margin-top:4px;font-size:11px">已结识较多，仅展示前 ' + ROSTER_PAGE_SIZE + ' 人，可输入关键词精确筛选。</div>' : '')) : '<div class="nj-muted">' + (_rq ? '未搜索到匹配的已结识同伴。' : '暂未结识在册同伴，去街区逛逛或推进剧情即可点亮图鉴。') + '</div>') +
        (_rq ? '' : (
          '<div class="nj-roster-sec-hd"><span>🔥 同区活跃 TOP5（' + esc(_curDistKey || '当前区域') + '）</span><span>' + _localTop5.length + ' 人</span></div>' +
          '<div class="nj-roster-grid">' + _localTop5.map(it => _mkCard(it, 'local')).join('') + '</div>'
        )) +
        '<div class="nj-sil-tray">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">' +
            '<span class="nj-muted">🌑 未遇角色剪影收纳：' + (_rq ? ('命中 <b>' + _silFiltered.length + '</b> / ' + _silAll.length + ' 人') : ('其余 <b>' + _silAll.length + '</b> 人遇过即亮')) + '</span>' +
            (_rq ? '' : ('<button type="button" class="nj-btn xs" data-nj="toggle-roster-all">' + (state.rosterAllOpen ? '收起未遇剪影 ▴' : ('按页展开剪影（共 ' + _silAll.length + ' 人）▾')) + '</button>')) +
          '</div>' +
          (_showSilGrid
            ? (_silPageItems.length
                ? ('<div class="nj-roster-grid">' + _silPageItems.map(it => _mkCard(it, 'sil')).join('') + '</div>' + _silPagerHtml)
                : '<div class="nj-muted">未搜索到匹配的未遇剪影。</div>')
            : ('<div class="nj-sil-chips">' + _silAll.slice(0, 6).map(it => '<span class="nj-sil-chip">👤 ??? · ' + esc(it.phase || '无相') + '</span>').join('') + (_silAll.length > 6 ? '<span class="nj-sil-chip">+' + (_silAll.length - 6) + ' 剪影</span>' : '') + '</div>')) +
        '</div></div>';

      const col = sd['收藏与印记'] || {}, fits = col['已解锁装束'] || {}, seals = col['共鸣印记'] || {}, crossed = (sd['回廊'] || {})['已跨越'] || {};
      const crossedKeys = Object.keys(crossed).filter(ck => String(crossed[ck] || '').trim());
      leftHtml += '<div class="nj-box"><div class="nj-box-hd"><span>收藏衣柜、逆鳞与已跨越心象</span><span class="nj-tnum">已跨越 ' + crossedKeys.length + '</span></div>' +
        (Object.keys(fits).length ? Object.keys(fits).map(fn => {
          const flist = Array.isArray(fits[fn]) ? fits[fn] : (fits[fn] ? [fits[fn]] : []);
          return '<div style="margin-bottom:4px;font-size:12.5px"><b>' + esc(fn) + '：</b>' + flist.map(f => '<button type="button" class="nj-btn xs" data-nj="fill-text" data-tag="让' + esc(fn) + '换上「' + esc(f) + '」" data-key="换装_' + esc(fn + f) + '">' + esc(f) + '</button>').join(' ') + '</div>';
        }).join('') : '<div class="nj-muted">暂无解锁装束。</div>') +
        Object.keys(seals).map(sn => '<div class="nj-muted" style="margin-top:4px"><b>' + esc(sn) + ' · 逆鳞：</b>' + esc(seals[sn]) + '</div>').join('') +
        (crossedKeys.length ? '<div style="margin-top:6px;padding-top:5px;border-top:1px dashed var(--nj-line-soft);font-size:12.5px"><div class="nj-muted" style="margin-bottom:3px"><b>已跨越心象</b>（中高阶乐章 −1 谐能 · 首击多削 1 架势）：</div>' + crossedKeys.map(ck => '<div style="margin-top:2px">• <b>' + esc(ck) + '：</b><span class="nj-muted">' + esc(crossed[ck]) + '</span></div>').join('') + '</div>' : '<div class="nj-muted" style="margin-top:4px">暂无已跨越心象记录。</div>') + '</div>';
      leftHtml += renderPluginSections('archive', 'left', archCtx);

      rightHtml += '<div class="nj-box"><div class="nj-box-hd"><span>长期因果账本</span></div><div style="font-size:12.5px;display:grid;gap:4px">' +
        '<div><b>承诺账：</b>' + esc((rec['承诺账'] || []).join('；') || '暂无') + '</div>' +
        '<div><b>未收束：</b>' + esc((rec['未收束'] || []).join('；') || '无') + '</div>' +
        '<div><b>风波余波：</b>' + esc((rec['余波'] || []).join('；') || '暂无') + '</div>' +
        '<div><b>街头传闻：</b>' + esc((sd['传闻'] || []).map(r => '「' + un(r['流传版'], '') + '」').join(' ') || '暂无') + '</div>' +
        '<div><b>逝者/已了结：</b>' + esc([].concat(rec['逝者'] || [], rec['已了结'] || []).join('；') || '暂无') + '</div></div></div>';

      const heroNameArch = String(un(h['姓名'], '主角')).trim() || '主角';
      const heroAvArch = readHeroAvatar();
      const heroInitArch = esc(heroNameArch.charAt(0) || '主');
      const heroAvCardHtml = '<div class="nj-hero-av-bar">' +
        '<button type="button" class="nj-hero-av-thumb" data-nj="pick-hero-avatar" title="点击仅更换主角头像（仅影响大本营/状态栏/战盘/小手机中的主角本人，不改动角色立绘）">' +
          (heroAvArch ? ('<img src="' + esc(heroAvArch) + '" alt="' + esc(heroNameArch) + '">') : heroInitArch) +
        '</button>' +
        '<div class="nj-hero-av-meta">' +
          '<div class="nj-hero-av-name">' + esc(heroNameArch) + ' · 主角头像（大本营主角栏）</div>' +
          '<div class="nj-hero-av-acts">' +
            '<button type="button" class="nj-btn xs primary nj-hero-av-btn" data-nj="pick-hero-avatar">📷 仅更换主角头像</button>' +
            (heroAvArch ? '<button type="button" class="nj-btn xs nj-hero-av-btn" data-nj="reset-hero-avatar">恢复默认</button>' : '') +
          '</div>' +
        '</div>' +
      '</div>';
      (() => {
        const btArch = sd['战斗'] || {};
        const rProg = un(rec['肉鸽进度'], null);
        const rAct = Boolean(rProg && typeof rProg === 'object' && un(rProg.active, false));
        const rFl = (rProg && typeof rProg === 'object') ? (Number(un(rProg.floor, 0)) || 0) : 0;
        const rBest = (rProg && typeof rProg === 'object') ? (Number(un(rProg.bestFloor, 0)) || 0) : 0;
        const rawRel = un(btArch['肉鸽遗物'], null);
        const rawRelArr = Array.isArray(rawRel) ? rawRel : (rawRel && typeof rawRel === 'object' ? (Array.isArray(rawRel.relics) ? rawRel.relics : []) : []);
        const relArr = rawRelArr.map(x => { const v = un(x, x); return (v && typeof v === 'object') ? String(un(v.name, un(v['名称'], un(v.id, '')))).trim() : String(v || '').trim(); }).filter(Boolean);
        const rawDebt = un(rec['战后债务'], null);
        const debtArr = Array.isArray(rawDebt) ? rawDebt.map(x => { const v = un(x, x); return (v && typeof v === 'object') ? String(un(v.label, un(v['名称'], un(v.desc, un(v.id, ''))))).trim() : String(v || '').trim(); }).filter(Boolean)
          : (rawDebt && typeof rawDebt === 'object' ? Object.keys(rawDebt).filter(k => k && k !== '$meta' && k !== '__meta').map(k => { const v = un(rawDebt[k], ''); return (v && typeof v === 'object') ? (k + '(' + String(un(v['说明'], un(v.desc, ''))).trim() + ')') : (v ? (k + '：' + v) : k); }) : []);
        const rawCodex = un(sd['战例图鉴'], null);
        const codexArr = Array.isArray(rawCodex) ? rawCodex.map(x => { const v = un(x, x); return (v && typeof v === 'object') ? String(un(v.title, un(v['名称'], un(v.name, un(v.id, ''))))).trim() : String(v || '').trim(); }).filter(Boolean)
          : (rawCodex && typeof rawCodex === 'object' ? Object.keys(rawCodex).filter(k => k && k !== '$meta' && k !== '__meta') : []);
        const rawDuo = un(rec['双人专属终曲'], null);
        const duoArr = Array.isArray(rawDuo) ? rawDuo.map(x => { const v = un(x, x); return (v && typeof v === 'object') ? String(un(v.name, un(v['名称'], un(v.title, '')))).trim() : String(v || '').trim(); }).filter(Boolean)
          : (rawDuo && typeof rawDuo === 'object' ? Object.keys(rawDuo).filter(k => k && k !== '$meta' && k !== '__meta') : []);
        const archRows = [];
        archRows.push('<div><b>肉鸽进度：</b>' + (rAct ? ('<span class="nj-badge accent">进行中 · 第 ' + esc(rFl || 1) + ' 层</span>') : '<span class="nj-muted">未进行</span>') + (rBest > 0 ? (' <span class="nj-muted">历史最高 F' + esc(rBest) + '</span>') : '') + '</div>');
        archRows.push('<div><b>肉鸽遗物（' + relArr.length + '）：</b><span class="nj-muted">' + esc(relArr.length ? relArr.join('、') : '暂无') + '</span></div>');
        archRows.push('<div><b>战后债务（' + debtArr.length + '）：</b>' + (debtArr.length ? ('<span style="color:var(--nj-seal)">' + esc(debtArr.join('；')) + '</span>') : '<span class="nj-muted">无欠账</span>') + '</div>');
        archRows.push('<div><b>战例图鉴（' + codexArr.length + '）：</b><span class="nj-muted">' + esc(codexArr.length ? (codexArr.slice(0, 8).join('、') + (codexArr.length > 8 ? '…' : '')) : '尚未收录') + '</span></div>');
        archRows.push('<div><b>双人专属终曲（' + duoArr.length + '）：</b><span class="nj-muted">' + esc(duoArr.length ? duoArr.join('、') : '尚未解锁') + '</span></div>');
        rightHtml += '<div class="nj-box" data-nj-battle-archive="1"><div class="nj-box-hd"><span>⚔ 战绩档案 · 肉鸽 / 债务 / 终曲</span><span class="nj-badge">' + codexArr.length + ' 战例</span></div><div style="font-size:12px;line-height:1.55;display:flex;flex-direction:column;gap:4px">' + archRows.join('') + '</div></div>';
      })();
      rightHtml += '<div class="nj-box"><div class="nj-box-hd"><span>[档案] 主角人设归档摘要</span></div>' + heroAvCardHtml + '<div style="font-size:12px;line-height:1.6;white-space:pre-wrap">' + esc(state.dossierText || '当前存档世界书尚未生成 [档案] 主角人设。') + '</div></div>';
      rightHtml += renderPluginSections('archive', 'right', archCtx);
    } else if (state.tab === 'memory') {
      const memStore = mergeMemLensWithStat(readMemLensStore(), rec);
      const memItems = [];
      const qObj = sd['任务'] || {};
      Object.keys(qObj).forEach(qk => {
        const q = qObj[qk] || {};
        if (String(un(q['状态'], '')) !== '进行中') return;
        const det = String(un(q['目标与线索'], '') || un(q['说明'], '') || '进行中委托').trim();
        memItems.push({ id: 'task:' + qk, cat: '活跃任务', badge: '委托', title: qk, desc: det });
      });
      const bObj = sd['羁绊'] || {}, tObj = sd['队伍'] || {};
      const peerSet = {};
      Object.keys(tObj).forEach(nk => { if (nk !== '主角') peerSet[nk] = true; });
      Object.keys(bObj).forEach(nk => { if (nk !== '主角') peerSet[nk] = true; });
      Object.keys(peerSet).forEach(nk => {
        const bd = bObj[nk] || {}, tm = tObj[nk] || {};
        const fav = un(bd['好感度'], un(bd['好感'], '')), rel = String(un(bd['关系定位'], '') || un(tm['关系'], '') || '').trim();
        const imp = String(un(bd['认知印象'], '') || un(bd['印象'], '') || '').trim();
        const inTeam = tm && Object.keys(tm).length ? (un(tm['在队'], true) !== false ? '在队' : '后台') : '';
        const metaTxt = [inTeam, rel, fav !== '' ? ('好感 ' + fav) : '', imp].filter(Boolean).join(' · ');
        if (metaTxt) memItems.push({ id: 'peer:' + nk, cat: '同伴关键关系', badge: inTeam || '羁绊', title: nk, desc: metaTxt });
      });
      (Array.isArray(rec['承诺账']) ? rec['承诺账'] : []).forEach((s, i) => {
        const txt = String(s || '').trim();
        if (!txt || /\[(已过期|已了结|已失效)\]/.test(txt)) return;
        memItems.push({ id: 'prom:' + txt.slice(0, 24), cat: '近期重要事件', badge: '承诺', title: '未兑现承诺 #' + (i + 1), desc: txt });
      });
      (Array.isArray(rec['未收束']) ? rec['未收束'] : []).forEach((s, i) => {
        const txt = String(s || '').trim();
        if (!txt) return;
        memItems.push({ id: 'loose:' + txt.slice(0, 24), cat: '近期重要事件', badge: '伏笔', title: '未收束线索 #' + (i + 1), desc: txt });
      });
      (Array.isArray(rec['余波']) ? rec['余波'] : []).forEach((s, i) => {
        const txt = String(s || '').trim();
        if (!txt) return;
        memItems.push({ id: 'ripple:' + txt.slice(0, 24), cat: '近期重要事件', badge: '余波', title: '风波余波 #' + (i + 1), desc: txt });
      });
      const evMap = sd['事件'] || {};
      const memCurDate = String(un(w['纪年日期'], '') || '').trim();
      const memCalCfg = (w['历法配置'] && typeof w['历法配置'] === 'object') ? w['历法配置'] : null;
      const memWinDef = CAL_CORE.resolveWindowDays(null, w, 3);
      const memIso = Boolean(un(w['世界观隔离'], false));
      const seenEvMem = {};
      CAL_CORE.listWorldCalNodesPublic(w).forEach(cn => {
        const d = CAL_CORE.diffCalDays(cn.date, memCurDate, memCalCfg, cn.repeat);
        const wDays = CAL_CORE.resolveWindowDays(cn.windowDays, w, memWinDef);
        const isPin = Boolean(memStore.pinned[cn.memId]);
        const isArch = Boolean(memStore.archived[cn.memId]);
        if (isPin || isArch || (d !== null && d >= 0 && d <= wDays)) {
          seenEvMem[cn.id] = true;
          const dBadge = d === 0 ? '今日' : (d !== null && d > 0 && d <= wDays ? ('T-' + d + '天') : (d !== null && d > wDays ? ('还有' + d + '天') : '节点'));
          memItems.push({ id: cn.memId, cat: '近期重要事件', badge: dBadge, title: cn.title, desc: [cn.district, cn.date, cn.teaser].filter(Boolean).join(' · '), calId: cn.memId });
        }
      });
      if (!memIso) {
        listPublicCalEvents().forEach(ev => {
          const id = 'cal:ev:' + ev.id;
          const d = CAL_CORE.diffCalDays(ev.date, memCurDate, memCalCfg, ev.repeat);
          const wDays = CAL_CORE.resolveWindowDays(ev.windowDays, w, memWinDef);
          const isPin = Boolean(memStore.pinned[id] || memStore.pinned['ev:' + ev.id]);
          const isArch = Boolean(memStore.archived[id] || memStore.archived['ev:' + ev.id]);
          if (isPin || isArch || (d !== null && d >= 0 && d <= wDays)) {
            seenEvMem[ev.id] = true;
            const dBadge = d === 0 ? '今日' : (d !== null && d > 0 && d <= wDays ? ('T-' + d + '天') : (d !== null && d > wDays ? ('还有' + d + '天') : '日历'));
            memItems.push({ id, cat: '近期重要事件', badge: dBadge, title: ev.title, desc: [ev.district, ev.date, ev.teaser].filter(Boolean).join(' · '), calId: id });
          }
        });
      }
      const memSchedList = Array.isArray(rec['日程']) ? rec['日程'] : [];
      const memSchedIds = CAL_CORE.buildSchedMemIds(memSchedList);
      memSchedList.forEach((sc, idx) => {
        if (!sc || typeof sc !== 'object') return;
        const sTi = String(un(sc['标题'], '') || '').trim();
        if (!sTi) return;
        const id = memSchedIds[idx] || ('cal:sc:' + sTi);
        const sSt = String(un(sc['状态'], '待办') || '待办').trim();
        const isDone = /^(已完成|已取消|已忽略|已跳过)$/.test(sSt);
        if (isDone && !memStore.archived[id]) memStore.archived[id] = 1;
        const sDt = String(un(sc['日期'], '') || '').trim();
        const d = CAL_CORE.diffCalDays(sDt, memCurDate, memCalCfg, String(un(sc['周期'], '') || sc.repeat || ''));
        const wDays = CAL_CORE.resolveWindowDays(sc['预警天数'] != null ? sc['预警天数'] : sc.windowDays, w, memWinDef);
        if (memStore.pinned[id] || memStore.archived[id] || (!isDone && d !== null && d >= 0 && d <= wDays)) {
          memItems.push({ id, cat: '近期重要事件', badge: '日程', title: sTi, desc: [sDt || '待定', String(un(sc['备注'], '') || '').trim()].filter(Boolean).join(' · '), calId: id });
        }
      });
      Object.keys(evMap).forEach(ek => {
        if (seenEvMem[ek]) return;
        const ev = evMap[ek] || {}, stg = String(un(ev['阶段'], '') || '').trim();
        if (!stg || stg === '已结案') return;
        const evDist = String(un(ev['大区'], '') || dist || rk || '').trim();
        const evLv = normalizeKnownLevel(un(ev['已知'], ''));
        const safeTi = getSafeEventTitle(ev, ek, evDist);
        const det = evLv === 'E0_UNKNOWN'
          ? '街巷偶有异样风声，尚未探明具体情形'
          : (sanitizeCalText(String(un(ev['公开线索'], '') || un(ev['公开预告'], '') || (evLv === 'E2' ? un(ev['摘要'], '') : '') || stg).trim()) || stg);
        memItems.push({ id: 'ev:' + ek, cat: '近期重要事件', badge: evLv === 'E0_UNKNOWN' ? '迷雾' : stg, title: safeTi, desc: det, calId: makeCalMemId('ev', ek) });
      });
      const activeItems = memItems.filter(it => !memStore.archived[it.id]);
      const archivedItems = memItems.filter(it => !!memStore.archived[it.id]);
      const pinnedItems = activeItems.filter(it => !!memStore.pinned[it.id]);
      const renderMemRow = (it, isArch) => {
        const isPin = !!memStore.pinned[it.id];
        return '<div style="padding:7px 9px;background:var(--nj-paper);border:1px solid ' + (isPin ? 'var(--nj-acc)' : 'var(--nj-line-soft)') + ';margin-bottom:6px">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap">' +
            '<span>' + (isPin ? '<span class="nj-badge gold">📌 置顶防忘</span> ' : '') + '<span class="nj-badge">' + esc(it.badge) + '</span> <strong>' + esc(it.title) + '</strong></span>' +
            '<div style="display:flex;gap:4px">' +
              (it.calId ? '<button type="button" class="nj-btn xs" data-nj="cal-jump" data-k="' + esc(it.calId) + '">📅 日历</button>' : '') +
              (!isArch
                ? ('<button type="button" class="nj-btn xs ' + (isPin ? 'primary' : '') + '" data-nj="mem-pin" data-k="' + esc(it.id) + '">' + (isPin ? '取消置顶' : '📌 置顶防忘') + '</button>' +
                   '<button type="button" class="nj-btn xs" data-nj="mem-archive" data-k="' + esc(it.id) + '">✓ 归档移出</button>')
                : '<button type="button" class="nj-btn xs" data-nj="mem-restore" data-k="' + esc(it.id) + '">↩ 恢复生效</button>') +
            '</div>' +
          '</div>' +
          '<div class="nj-muted" style="margin-top:4px;font-size:12px;line-height:1.5">' + esc(it.desc) + '</div>' +
        '</div>';
      };
      leftHtml += '<div class="nj-box"><div class="nj-box-hd"><span>📌 生效记忆透视镜 · 置顶防忘</span><span class="nj-badge gold">' + pinnedItems.length + ' 条置顶</span></div>' +
        '<div class="nj-muted" style="margin-bottom:6px">实时透视当前参与剧情推进的活跃任务、同伴关系与近期事件；可置顶防遗忘，或将已完结条目归档移出。</div>' +
        (pinnedItems.length ? pinnedItems.map(it => renderMemRow(it, false)).join('') : '<div class="nj-muted">暂未置顶条目，可在下方任一条目点击「📌 置顶防忘」。</div>') + '</div>';
      const taskAndPeer = activeItems.filter(it => !memStore.pinned[it.id] && (it.cat === '活跃任务' || it.cat === '同伴关键关系'));
      leftHtml += '<div class="nj-box"><div class="nj-box-hd"><span>活跃任务与同伴关键关系</span><span class="nj-badge">' + taskAndPeer.length + '</span></div>' +
        (taskAndPeer.length ? taskAndPeer.map(it => renderMemRow(it, false)).join('') : '<div class="nj-muted">当前无待展示的活跃任务或同伴关系。</div>') + '</div>';
      const recentEvs = activeItems.filter(it => !memStore.pinned[it.id] && it.cat === '近期重要事件');
      rightHtml += '<div class="nj-box"><div class="nj-box-hd"><span>近期重要事件与因果线索</span><span class="nj-badge">' + recentEvs.length + '</span></div>' +
        (recentEvs.length ? recentEvs.map(it => renderMemRow(it, false)).join('') : '<div class="nj-muted">当前无待收束的重要事件或余波记录。</div>') + '</div>';
      rightHtml += '<div class="nj-box"><div class="nj-box-hd"><span>✓ 已归档移出（不干扰当前视角）</span><span class="nj-badge">' + archivedItems.length + '</span></div>' +
        (archivedItems.length ? archivedItems.map(it => renderMemRow(it, true)).join('') : '<div class="nj-muted">暂无已归档条目。</div>') + '</div>';
    }

    if (HOST && Array.isArray(HOST._campWidgets) && HOST._campWidgets.length) {
      const ctx = { sd, state, esc, un, meta, curFloorId };
      HOST._campWidgets
        .filter(w => w && typeof w.render === 'function' && (!w.tab || w.tab === state.tab || w.tab === '*'))
        .slice()
        .sort((a, b) => (Number(a.order) || 100) - (Number(b.order) || 100))
        .forEach(w => {
          try {
            const html = w.render(ctx);
            if (!html) return;
            if (w.col === 'left') leftHtml += String(html);
            else rightHtml += String(html);
          } catch (e) {}
        });
    }

    const settingCtx = { sd, w, h, rk, dist, loc, bone, meta };
    const visSettings = listSettings(settingCtx);
    let curDiffBaseVal = '';
    try { curDiffBaseVal = (P.localStorage.getItem('chord_diff_base') || '').trim(); } catch (e) {}
    const diffStatusTxt = !curDiffBaseVal
      ? '当前：官方默认源'
      : ((P.ChordDiff && P.ChordDiff.customOk) ? '当前：自定义镜像源生效中（缺图自动回退默认源）' : '已自动回退官方默认源（镜像源未含有效 manifest.json）');
    const execBgmView = state.settingsOpen ? (ensureCampBgmEvents(), readExecutionTrackView()) : null;
    const settingsPopHtml = state.settingsOpen
      ? ('<div class="nj-camp-settings-pop" data-nj-settings-pop="1">' +
          '<div class="nj-camp-settings-hd"><span>⚙ 偏好设置 <span class="nj-badge">' + esc(rk || dz) + '</span></span><button type="button" class="nj-btn xs" data-nj="close-settings" aria-label="关闭偏好">×</button></div>' +
          (visSettings.length
            ? visSettings.map(st => {
                let on = false;
                try { on = !!st.get(settingCtx); } catch (e) {}
                return '<div class="nj-camp-setting-row">' +
                  '<div class="nj-camp-setting-info"><div class="nj-camp-setting-lbl">' + esc(st.label) + '</div>' + (st.desc ? '<div class="nj-camp-setting-desc">' + esc(st.desc) + '</div>' : '') + '</div>' +
                  '<button type="button" class="nj-camp-setting-tog ' + (on ? 'is-on' : '') + '" data-nj="toggle-setting" data-k="' + esc(st.id) + '" aria-pressed="' + (on ? 'true' : 'false') + '">' + (on ? '开启' : '关闭') + '</button>' +
                '</div>';
              }).join('')
            : '<div class="nj-muted" style="padding:4px 0">当前大区暂无可调偏好项。</div>') +
          '<div class="nj-camp-setting-adv">' +
            '<div class="nj-camp-setting-lbl">⚔ 战斗反杀处刑曲（留声机单真源）</div>' +
            '<div class="nj-camp-setting-desc">' +
              (execBgmView && execBgmView.hasCustom
                ? ('当前已指定：<b>' + esc(execBgmView.title) + '</b>')
                : '当前：默认「恋色マスタースパーク」') +
              (execBgmView && !execBgmView.ready ? '（留声机未就绪）' : '') +
            '</div>' +
            '<div class="nj-camp-setting-acts">' +
              '<button type="button" class="nj-btn xs primary" data-nj="open-bgm-drawer">🎵 打开留声机选曲</button>' +
              (execBgmView && execBgmView.hasCustom && execBgmView.ready
                ? '<button type="button" class="nj-btn xs" data-nj="clear-exec-bgm">恢复默认处刑曲</button>'
                : '') +
            '</div>' +
          '</div>' +
          '<div class="nj-camp-setting-adv">' +
            '<div class="nj-camp-setting-lbl">📦 数据与设置导出（技能 / 装备 / 特质 / 队伍 / 本地偏好）</div>' +
            '<div class="nj-camp-setting-desc">支持按分类勾选或单项快导，提供 JSON 文件下载、一键复制 JSON 与易读文本摘要。</div>' +
            '<div class="nj-camp-setting-acts">' +
              '<button type="button" class="nj-btn xs primary" data-nj="open-export">📦 打开数据与设置导出台</button>' +
            '</div>' +
          '</div>' +
          '<div class="nj-camp-setting-adv">' +
            '<div class="nj-camp-setting-lbl">🌐 高级：自定义图床镜像源（仅替换域名/加载失败自动回退默认源）</div>' +
            '<div class="nj-camp-setting-desc">仅用于自建完整差分镜像目录（需含 manifest.json）；若只想更换自己头像，请点顶部「📷 仅更换主角头像」。</div>' +
            '<input type="text" id="nj-camp-diff-base-inp" class="nj-camp-setting-inp" value="' + esc(curDiffBaseVal) + '" placeholder="留空使用官方默认源（禁止粘贴单张图片链接）">' +
            '<div class="nj-camp-setting-acts">' +
              '<button type="button" class="nj-btn xs primary" data-nj="save-diff-base">保存镜像源</button>' +
              (curDiffBaseVal ? '<button type="button" class="nj-btn xs" data-nj="reset-diff-base">恢复默认源</button>' : '') +
              '<span class="nj-muted" style="font-size:11px">' + esc(state.diffBaseMsg || diffStatusTxt) + '</span>' +
            '</div>' +
          '</div>' +
        '</div>')
      : '';

    const exportModalHtml = state.exportOpen ? (() => {
      const expRoster = collectCampSkillRoster(sd);
      const totalSkCnt = expRoster.chars.reduce((acc, c) => acc + c.skills.length, 0);
      const curScope = (state.exportSkillScope && (state.exportSkillScope === '__ALL__' || expRoster.byChar[state.exportSkillScope])) ? state.exportSkillScope : '__ALL__';
      const bagKeys = Object.keys(bag).filter(k => k && k !== '$meta' && k !== '__meta');
      const eqCnt = bagKeys.filter(k => bag[k] && typeof bag[k] === 'object' && (String(un(bag[k]['类别'], '')).trim() === '装备' || String(un(bag[k]['装备者'], '')).trim() || un(bag[k]['部位'], ''))).length;
      const teamCnt = Object.keys(team).filter(k => k && k !== '$meta' && k !== '__meta').length;
      const prefSnap = collectFrontendPreferences(settingCtx);
      const prefLsCnt = Object.keys(prefSnap.localStorage || {}).length;
      const catDefs = [
        {
          id: 'skills',
          label: '技能清单',
          badge: expRoster.chars.length + '人 · ' + totalSkCnt + '技',
          sub: '含招式、合奏技、职业战技与动态技能字段（可切单角色或全队）',
          extraHtml: '<select id="njExpSkillScope" class="nj-sel" style="width:100%" data-nj-exp-scope="1">' +
            '<option value="__ALL__"' + (curScope === '__ALL__' ? ' selected' : '') + '>全队全部角色（' + expRoster.chars.length + '人 · ' + totalSkCnt + '技）</option>' +
            expRoster.chars.map(c => '<option value="' + esc(c.key) + '"' + (curScope === c.key ? ' selected' : '') + '>' + esc(c.displayName + ' [' + c.roleTag + '] · ' + c.skills.length + '技') + '</option>').join('') +
          '</select>'
        },
        {
          id: 'equipment',
          label: '装备 / 武装',
          badge: eqCnt + '装 / ' + bagKeys.length + '项',
          sub: '按装备者分槽位导出已穿戴武装、未装备武装与行囊物品'
        },
        {
          id: 'traitsJobs',
          label: '特质 / 职业',
          badge: String(un((jobs['战斗职业'] || {})['职名'], '职业')),
          sub: '导出主角种族/先天/后天特质、战生双职与队友职业特质'
        },
        {
          id: 'team',
          label: '队伍编成',
          badge: teamCnt + '人',
          sub: '导出出战/待命/外包状态、阶位相位、谐能伤势与好感羁绊'
        },
        {
          id: 'preferences',
          label: '大本营与前端偏好',
          badge: prefSnap.campSwitches.length + '开关 · ' + prefLsCnt + '键值',
          sub: '动态汇总已注册开关与本地偏好键值（敏感凭据与大图自动脱敏）'
        },
        {
          id: 'avatars',
          label: '自定义头像（可选）',
          badge: (readHeroAvatar() ? '主角+ ' : '') + Object.keys(listAllNpcAvatarsSafe()).length + 'NPC',
          sub: '可选导出主角与 NPC 自定义头像（自动过滤 SVG 与超限条目，支持下方 JSON 导入）'
        }
      ];
      const selCatCnt = catDefs.filter(c => state.exportCats && state.exportCats[c.id]).length;
      return '<div class="nj-exp-backdrop" data-nj="export-backdrop">' +
        '<div class="nj-exp-dialog" data-nj-exp-dialog="1">' +
          '<div class="nj-exp-hd"><span>📦 数据与设置导出</span><button type="button" class="nj-btn xs" data-nj="close-export" aria-label="关闭导出台">×</button></div>' +
          '<div class="nj-muted">实时动态读取当前存档与前端本地偏好，支持按类批量导出或单项一键复制。</div>' +
          '<div style="display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap">' +
            '<span class="nj-badge ' + (selCatCnt ? 'ok' : 'warn') + '">已选 ' + selCatCnt + '/' + catDefs.length + ' 类</span>' +
            '<div style="display:flex;gap:5px"><button type="button" class="nj-btn xs" data-nj="export-select-all">全选</button><button type="button" class="nj-btn xs" data-nj="export-select-none">清空</button></div>' +
          '</div>' +
          '<div class="nj-exp-cats">' + catDefs.map(c => {
            const on = Boolean(state.exportCats && state.exportCats[c.id]);
            return '<div class="nj-exp-cat' + (on ? ' is-on' : '') + '">' +
              '<div class="nj-exp-cat-top"><label class="nj-exp-cat-lbl"><input type="checkbox" data-nj-exp-cat="' + esc(c.id) + '"' + (on ? ' checked' : '') + '><span>' + esc(c.label) + '</span></label><span class="nj-badge">' + esc(c.badge) + '</span></div>' +
              '<div class="nj-exp-cat-sub">' + esc(c.sub) + '</div>' +
              (c.extraHtml || '') +
              '<div class="nj-exp-cat-q">' +
                '<button type="button" class="nj-btn xs" data-nj="export-quick" data-cat="' + esc(c.id) + '" data-fmt="copy-text">快拷摘要</button>' +
                '<button type="button" class="nj-btn xs" data-nj="export-quick" data-cat="' + esc(c.id) + '" data-fmt="copy-json">快拷JSON</button>' +
                '<button type="button" class="nj-btn xs" data-nj="export-quick" data-cat="' + esc(c.id) + '" data-fmt="download-json">下载</button>' +
              '</div>' +
            '</div>';
          }).join('') + '</div>' +
          '<div class="nj-exp-acts">' +
            '<button type="button" class="nj-btn xs primary" data-nj="export-run" data-k="download-json">⬇ 下载 JSON 文件</button>' +
            '<button type="button" class="nj-btn xs primary" data-nj="export-run" data-k="copy-json">📋 一键复制 JSON</button>' +
            '<button type="button" class="nj-btn xs" data-nj="export-run" data-k="copy-text">📄 复制易读文本摘要</button>' +
            '<label class="nj-btn xs" style="cursor:pointer">📥 导入头像 JSON<input type="file" accept="application/json,.json" data-nj-file="import-avatars" style="display:none"></label>' +
          '</div>' +
          (state.exportMsg ? ('<div class="nj-exp-msg' + (state.exportMsgWarn ? ' is-warn' : '') + '">' + esc(state.exportMsg) + '</div>') : '') +
        '</div>' +
      '</div>';
    })() : '';

    const heroNmHd = String(un(h['姓名'], '主角')).trim() || '主角';
    const heroAvHd = readHeroAvatar();
    const heroHdAvHtml = '<button type="button" class="nj-camp-hd-av" data-nj="pick-hero-avatar" title="点击仅更换主角头像（仅影响大本营/状态栏/战盘/小手机中的主角本人，不改动角色立绘）">' +
      (heroAvHd ? ('<img src="' + esc(heroAvHd) + '" alt="' + esc(heroNmHd) + '">') : esc(heroNmHd.charAt(0) || '主')) +
    '</button>';

    const _lbDist = String(dist || rk || '当前大区').trim();
    const _lbLoc = String(loc || un(w['地点'], '') || '自由探索中').trim();
    const _lbRule = REGION_CORE_RULE[_lbDist] || (meta && meta.vibe) || '按当前大区风土自由探索、结伴与推进委托。';
    const _lbRecent = (state.sessionOps && state.sessionOps.length ? state.sessionOps[state.sessionOps.length - 1] : '') ||
      String(un(rec['最近事件'], '') || un(rec['本轮摘要'], '') || (Array.isArray(rec['余波']) && rec['余波'].length ? rec['余波'][rec['余波'].length - 1] : '') || (Array.isArray(rec['未收束']) && rec['未收束'].length ? rec['未收束'][rec['未收束'].length - 1] : '') || '').trim() ||
      '刚抵达此地，暂无未收束风波。';
    const _lbTasks = Object.keys(sd['任务'] || {}).filter(tk => String(un(((sd['任务'] || {})[tk] || {})['状态'], '')) === '进行中');
    const _lbPresent = Object.keys(sd['在场角色'] || {}).filter(n => n && n !== '主角');
    const _lbHp = Number(un(h['生命'], 100)) || 0, _lbMaxHp = Number(un(h['生命上限'], 100)) || 100, _lbSan = Number(un(h['理智'], 100)) || 0;
    const _lbNeedRest = (_lbMaxHp > 0 && _lbHp / _lbMaxHp < 0.6) || _lbSan < 55;
    let _lbRecText = '在「' + _lbDist + '」四处走走，结识同伴或打听本地传闻';
    let _lbBtn1 = '<button type="button" class="nj-btn xs primary" data-nj="fill-text" data-tag="在' + esc(_lbDist) + '·' + esc(_lbLoc) + '四处逛逛，打听近期传闻与新鲜事" data-key="lb_explore">🚶 去逛逛</button>';
    let _lbBtn2 = '<button type="button" class="nj-btn xs" data-nj="ctab" data-k="world">📡 看动态/委托</button>';
    if (_lbNeedRest) {
      _lbRecText = '当前状态偏低（生命 ' + _lbHp + '/' + _lbMaxHp + ' · 理智 ' + _lbSan + '），建议先补给休整';
      _lbBtn1 = '<button type="button" class="nj-btn xs primary" data-nj="ctab" data-k="bag">🧪 去行囊补给</button>';
      _lbBtn2 = '<button type="button" class="nj-btn xs" data-nj="fill-text" data-tag="就近找处安稳角落稍作休整，平复状态" data-key="lb_rest">☕ 就地休整</button>';
    } else if (_lbTasks.length) {
      _lbRecText = '优先推进进行中委托「' + _lbTasks[0] + '」';
      _lbBtn1 = '<button type="button" class="nj-btn xs primary" data-nj="fill-text" data-tag="着手推进委托「' + esc(_lbTasks[0]) + '」的下一步线索" data-key="lb_task">📋 推进委托</button>';
      _lbBtn2 = '<button type="button" class="nj-btn xs" data-nj="ctab" data-k="world">🧭 查看全部委托</button>';
    } else if (_lbPresent.length) {
      _lbRecText = '与在场的「' + _lbPresent[0] + '」搭话互动或调整编队';
      _lbBtn1 = '<button type="button" class="nj-btn xs primary" data-nj="fill-text" data-tag="走近与「' + esc(_lbPresent[0]) + '」寒暄搭话，顺便打听近况" data-key="lb_talk">💬 找' + esc(_lbPresent[0]) + '搭话</button>';
      _lbBtn2 = '<button type="button" class="nj-btn xs" data-nj="ctab" data-k="camp">👥 调整小队</button>';
    }
    const _curPace = normalizeCampPaceKey(un((sd['世界'] || {})['节奏档位'], '自动') || '自动');
    const _paceSegHtml = '<div class="nj-lb-row"><span class="nj-lb-tag">🎚 叙事节奏</span><span class="nj-pace-seg" role="group" aria-label="叙事节奏切换">' +
      CAMP_PACE_OPTS.map(opt => {
        const isOn = (_curPace === opt.k);
        return '<button type="button" class="nj-pace-pill' + (opt.k === '直接搞事' ? ' is-hot' : '') + (isOn ? ' on' : '') + '" data-nj="set-pace" data-k="' + esc(opt.k) + '" aria-pressed="' + (isOn ? 'true' : 'false') + '">' + esc(opt.label) + '</button>';
      }).join('') +
    '</span><span class="nj-muted" style="font-size:11px">后台静默生效</span></div>';
    const _lbTone = String(un(w['态势基调'], '') || '').trim() || '暗流';
    const _lbAlert = String(un(w['区域警戒'], '平稳') || '平稳').trim();
    const _lbOrigKeys = Object.keys(sd['原创剧情'] || {}).filter(ok => {
      const stg = String(un(((sd['原创剧情'] || {})[ok] || {})['阶段'], '') || '').trim();
      return stg && !/已结案|完结|已结束/.test(stg);
    });
    const _lbEvKeys = Object.keys(sd['事件'] || {}).filter(ek => {
      const stg = String(un(((sd['事件'] || {})[ek] || {})['阶段'], '') || '').trim();
      return stg && stg !== '已结案';
    });
    const _lbStageLabel = _lbOrigKeys.length
      ? (getSafeEventTitle((sd['原创剧情'] || {})[_lbOrigKeys[0]], _lbOrigKeys[0], _lbDist) + '·' + String(un(((sd['原创剧情'] || {})[_lbOrigKeys[0]] || {})['阶段'], _lbTone)))
      : (_lbEvKeys.length ? (getSafeEventTitle((sd['事件'] || {})[_lbEvKeys[0]], _lbEvKeys[0], _lbDist) + '·' + String(un(((sd['事件'] || {})[_lbEvKeys[0]] || {})['阶段'], _lbTone))) : _lbTone);
    const _campPulseList = [];
    if (/高危|封锁|戒严|紧急|风暴/.test(_lbAlert)) _campPulseList.push({ cls: 'is-urgent', tag: '⚠ 紧急', text: _lbDist + '警戒「' + _lbAlert + '」· 态势：' + _lbTone });
    const _campStall = (rec['阶段滞留'] && typeof rec['阶段滞留'] === 'object') ? rec['阶段滞留'] : {};
    let _cStallK = '', _cStallV = 0;
    Object.keys(_campStall).forEach(sk => { const sv = Number(un(_campStall[sk], 0)) || 0; if (sv >= 2 && sv > _cStallV) { _cStallV = sv; _cStallK = sk; } });
    if (_cStallK) _campPulseList.push({ cls: 'is-nudge', tag: '⏳ 催场', text: '「' + _cStallK + '」已滞留 ' + _cStallV + ' 轮，建议推进' });
    if (Array.isArray(rec['余波']) && rec['余波'].length) {
      const _lw = String(rec['余波'][rec['余波'].length - 1] || '').trim();
      if (_lw) _campPulseList.push({ cls: '', tag: '🌊 涟漪', text: _lw });
    }
    const _campPulseHtml = _campPulseList.length
      ? ('<div class="nj-camp-pulse-strip ' + _campPulseList[0].cls + '" data-nj="ctab" data-k="world" title="点击查看星图与世界脉搏">' +
          '<span style="flex:0 0 auto;font-weight:700">' + _campPulseList[0].tag + '</span>' +
          '<span class="nj-camp-pulse-text">' + esc(_campPulseList[0].text) + '</span>' +
          '<span style="flex:0 0 auto;opacity:.72">' + (_campPulseList.length > 1 ? ('+' + (_campPulseList.length - 1) + ' ▸') : '星图 ▸') + '</span>' +
        '</div>')
      : '';
    const lifebuoyHtml = '<div class="nj-lifebuoy" aria-label="失忆救生圈">' +
      '<div class="nj-lb-row"><span class="nj-lb-tag">📍 现在在哪</span><span><b>' + esc(_lbDist) + '</b> · ' + esc(_lbLoc) + '<span class="nj-stage-chip">' + esc(_lbStageLabel) + '</span> <span class="nj-muted">｜ ' + esc(_lbRule) + '</span></span></div>' +
      '<div class="nj-lb-row"><span class="nj-lb-tag">🕘 刚才发生</span><span class="nj-muted">' + esc(_lbRecent.slice(0, 68)) + '</span></div>' +
      '<div class="nj-lb-row"><span class="nj-lb-tag">🧭 推荐去哪</span><span>' + esc(_lbRecText) + '</span><span class="nj-lb-acts">' + _lbBtn1 + _lbBtn2 + '</span></div>' +
      _paceSegHtml +
      _campPulseHtml +
    '</div>';
    const isGuideOpen = state.guideOpen === null ? !isGuideDismissed() : Boolean(state.guideOpen);
    const guideBarHtml = isGuideOpen
      ? ('<div class="nj-guide-bar">' +
          '<div class="nj-guide-hd"><span><b>🧭 大本营新手导览</b> <span class="nj-muted">（点任意卡片直接跳页；所有整备即时写入存档，需要通知 AI 时再点底栏填入输入框）</span></span>' +
          '<div style="display:flex;gap:5px"><button type="button" class="nj-btn xs" data-nj="toggle-guide">收起</button><button type="button" class="nj-btn xs" data-nj="dismiss-guide">不再提示</button></div></div>' +
          '<div class="nj-guide-grid">' +
            CAMP_GUIDE_CARDS.map(card =>
              '<button type="button" class="nj-guide-step' + (card.tab && state.tab === card.tab ? ' is-active' : '') + '"' +
                (card.tab ? (' data-nj="guide-jump" data-k="' + esc(card.tab) + '"') : '') + '>' +
                '<b>' + esc(card.title) + '</b><br>' + esc(card.desc) +
              '</button>'
            ).join('') +
          '</div>' +
          '<div class="nj-guide-ft">' +
            '<span>💡 带虚线词条可轻点看白话释义｜点左上主角头像可换立绘｜右上 ⚙ 可切大区纸笺皮肤与全屏。</span>' +
            '<div style="display:flex;gap:6px;flex-wrap:wrap">' +
              '<button type="button" class="nj-btn xs" data-nj="guide-jump" data-k="calendar">📅 看本周周历</button>' +
              '<button type="button" class="nj-btn xs primary" data-nj="open-fx-composer">✨ 打开拼好效配特效</button>' +
            '</div>' +
          '</div></div>')
      : '';

    const _schedPending = (Array.isArray(rec['日程']) ? rec['日程'] : []).filter(sc => {
      const st = String(un(sc && sc['状态'], '待办') || '待办');
      return st !== '已完成' && st !== '已取消';
    }).length;
    const _nodePending = (Array.isArray(w['日历节点']) ? w['日历节点'] : []).filter(nd => {
      if (!nd || typeof nd !== 'object') return false;
      const st = String(un(nd['状态'], '') || '').trim();
      const att = String(un(nd['玩家态度'], '') || '').trim();
      return st !== '已落幕' && !/^(已处理|婉拒|旁观|已委托)$/.test(att) && (Boolean(un(nd['必发'], false)) || st === '预警中' || st === '当日触发' || st === '临险顺延');
    }).length;
    const calPendingCnt = _schedPending + _nodePending;

    const isLiteMode = loadCampUiMode() === 'lite';
    const allowLiteCal = isLiteMode && state.liteTempCalendar && state.tab === 'calendar';
    if (isLiteMode && !allowLiteCal && ['calendar', 'archive', 'memory'].indexOf(state.tab) >= 0) state.tab = 'camp';
    const liteCalBackBarHtml = allowLiteCal
      ? '<div class="nj-camp-lite-more" style="margin-bottom:8px"><span>📅 正在从极简视图临时查看周历</span><button type="button" class="nj-btn xs primary" data-nj="lite-return">← 返回极简</button></div>'
      : '';
    const liteExpandBarHtml = (isLiteMode && !allowLiteCal)
      ? '<div class="nj-camp-lite-more"><span class="nj-muted">当前为新手极简视图（已折叠周历、博物回忆、记忆透视与大区高阶子栏）</span><button type="button" class="nj-btn xs primary" data-nj="set-ui-mode" data-k="full">展开更多进阶功能 ▾</button></div>'
      : '';
    const _sameTab = ov.getAttribute('data-rendered-tab') === state.tab;
    const _wasRosterFocus = Boolean(_sameTab && doc.activeElement && doc.activeElement.id === 'njRosterSearch');
    const _rosterSelPos = _wasRosterFocus ? doc.activeElement.selectionStart : null;
    const _prevSpread = _sameTab ? ov.querySelector('.nj-camp-spread') : null;
    const _prevSpreadTop = _prevSpread ? _prevSpread.scrollTop : 0;
    const _prevColTops = _sameTab ? Array.from(ov.querySelectorAll('.nj-camp-col')).map(c => c.scrollTop) : [];
    ov.innerHTML =
      '<input type="file" id="nj-hero-avatar-input" accept="image/*" style="display:none" data-nj-file="hero-avatar">' +
      '<div class="nj-camp-modal">' +
        '<div class="nj-camp-tabs' + (isLiteMode ? ' is-lite' : '') + '" role="tablist">' +
          '<button type="button" class="nj-tab ' + (state.tab === 'camp' ? 'on' : '') + '" data-nj="ctab" data-k="camp">' + svgIcon('camp', 12) + '<span class="nj-tab-num">1.</span><span>营地与小队</span></button>' +
          '<button type="button" class="nj-tab ' + (state.tab === 'bag' ? 'on' : '') + '" data-nj="ctab" data-k="bag">' + svgIcon('bag', 12) + '<span class="nj-tab-num">2.</span><span>行囊与工坊</span></button>' +
          '<button type="button" class="nj-tab ' + (state.tab === 'world' ? 'on' : '') + '" data-nj="ctab" data-k="world">' + svgIcon('compass', 12) + '<span class="nj-tab-num">3.</span><span>星图与脉搏</span></button>' +
          (isLiteMode ? '' : (
          '<button type="button" class="nj-tab ' + (state.tab === 'calendar' ? 'on' : '') + '" data-nj="ctab" data-k="calendar"><span class="nj-tab-num">4.</span><span>📅 周历' + (calPendingCnt ? ' (' + calPendingCnt + ')' : '') + '</span></button>' +
          '<button type="button" class="nj-tab ' + (state.tab === 'archive' ? 'on' : '') + '" data-nj="ctab" data-k="archive">' + svgIcon('book', 12) + '<span class="nj-tab-num">5.</span><span>博物与回忆</span></button>' +
          '<button type="button" class="nj-tab ' + (state.tab === 'memory' ? 'on' : '') + '" data-nj="ctab" data-k="memory"><span class="nj-tab-num">6.</span><span>📌 记忆透视</span></button>'
          )) +
        '</div>' +
        '<div class="nj-camp-book">' +
          '<div class="nj-camp-hd">' +
            '<div class="nj-camp-hd-l">' + heroHdAvHtml + '<span class="nj-seal">' + esc(meta.seal) + '</span><strong class="nj-camp-hd-title">大本营</strong><span class="nj-badge nj-tnum">#' + esc(curFloorId) + '</span>' + (state.previewBone ? '<button type="button" class="nj-btn xs" data-nj="preview-bone" data-k="">恢复当前区配色</button>' : '') + '</div>' +
            '<div class="nj-camp-hd-r">' +
              '<button type="button" class="nj-btn xs nj-camp-mode-pill ' + (isLiteMode ? 'is-lite' : 'is-full') + '" data-nj="toggle-ui-mode" title="切换新手极简 / 完整工坊模式（自动记忆）">' + (isLiteMode ? '🌱 新手极简' : '⚙ 完整工坊') + '</button>' +
              '<button type="button" class="nj-btn xs ' + (isGuideOpen ? 'primary' : '') + '" data-nj="toggle-guide" title="展开/收起大本营新手导览">❓ 新手导览</button>' +
              '<button type="button" class="nj-btn xs" data-nj="open-phone" title="收起大本营并直达和弦小手机">📱<span class="nj-camp-exp-lbl"> 小手机</span></button>' +
              '<button type="button" class="nj-btn xs ' + (state.exportOpen ? 'primary' : '') + '" data-nj="open-export" title="导出技能、装备、特质、队伍与大本营偏好设置">📤<span class="nj-camp-exp-lbl"> 导出</span></button>' +
              '<button type="button" class="nj-btn xs nj-camp-fs-btn" data-nj="toggle-fullscreen" title="' + (state.fullscreen ? '还原窗口大小' : '全屏展开大本营') + '">' + (state.fullscreen ? '🗗 还原' : '⛶ 全屏') + '</button>' +
              '<button type="button" class="nj-btn xs nj-camp-gear-btn ' + (state.settingsOpen ? 'primary' : '') + '" data-nj="toggle-settings" title="大本营与大区偏好设置" aria-expanded="' + (state.settingsOpen ? 'true' : 'false') + '">⚙</button>' +
              '<button type="button" class="nj-btn xs primary nj-camp-close-btn" data-nj="close">收起大本营</button>' +
              settingsPopHtml +
            '</div>' +
          '</div>' +
          lifebuoyHtml +
          guideBarHtml +
          liteCalBackBarHtml +
          subTabsHtml +
          '<div class="nj-camp-spread' + (singleCol ? ' is-single' : '') + '"><div class="nj-camp-col">' + leftHtml + '</div>' + (singleCol ? '' : ('<div class="nj-camp-col">' + rightHtml + '</div>')) + '</div>' +
          liteExpandBarHtml +
          '<div class="nj-camp-ft"><span>本轮调整：' + (state.sessionOps.length ? esc(state.sessionOps.slice(-2).join('；')) : '暂无变更') + '</span>' +
          (state.sessionOps.length ? '<button type="button" class="nj-btn xs" data-nj="emit-receipt">将本轮整备填入输入框（可选）</button>' : '<span class="nj-muted">调整即时生效</span>') + '</div>' +
        '</div>' +
      '</div>' + exportModalHtml;
    ov.setAttribute('data-rendered-tab', state.tab);
    if (_sameTab) {
      const _nextSpread = ov.querySelector('.nj-camp-spread');
      if (_nextSpread && _prevSpreadTop) _nextSpread.scrollTop = _prevSpreadTop;
      const _nextCols = ov.querySelectorAll('.nj-camp-col');
      for (let _ci = 0; _ci < _nextCols.length && _ci < _prevColTops.length; _ci++) {
        if (_prevColTops[_ci]) _nextCols[_ci].scrollTop = _prevColTops[_ci];
      }
    }
    if (_wasRosterFocus) {
      const _rsEl = doc.getElementById('njRosterSearch');
      if (_rsEl) {
        try {
          _rsEl.focus();
          const pos = _rosterSelPos != null ? _rosterSelPos : _rsEl.value.length;
          if (typeof _rsEl.setSelectionRange === 'function') _rsEl.setSelectionRange(pos, pos);
        } catch (e) {}
      }
    }
    bindBannerFallbacks(ov);
    if (state.tab === 'calendar' && state.calFocusId) {
      try {
        requestAnimationFrame(() => {
          const target = ov.querySelector('[data-cal-focus="1"]');
          if (target && typeof target.scrollIntoView === 'function') {
            target.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        });
      } catch (e) {}
    }
  }

  function openCamp(tab, focusId) {
    const t = String(tab || 'camp');
    const isLiteNow = loadCampUiMode() === 'lite';
    if (t.indexOf('world:calendar::') === 0 || t.indexOf('calendar::') === 0) {
      state.tab = 'calendar';
      state.calFocusId = t.split('::').slice(1).join('::').trim();
      state.liteTempCalendar = isLiteNow;
    } else if (t === 'world:calendar' || t === 'calendar') {
      state.tab = 'calendar';
      state.calFocusId = String(focusId || '').trim();
      state.liteTempCalendar = isLiteNow;
    } else {
      state.tab = t || 'camp';
      state.calFocusId = '';
      state.liteTempCalendar = false;
    }
    state.open = true;
    state.dossierLoaded = false;
    refreshChatLoreState(readLatestStat());
    render();
  }

  function syncAscTagPreview(tag) {
    const prev = state.ascSelTag;
    const t = INSC_GLOSSARY[tag] ? tag : '扩域';
    state.ascSelTag = t;
    if (prev === '融技' || t === '融技') {
      render();
      return;
    }
    const tipEl = doc.getElementById('njAscTagTip');
    if (tipEl) tipEl.textContent = INSC_GLOSSARY[t];
    const selEl = doc.getElementById('njAscTagSel');
    if (selEl && selEl.value !== t) selEl.value = t;
    const pills = doc.querySelectorAll('[data-nj-insc-tag]');
    pills.forEach(p => p.classList.toggle('on', p.getAttribute('data-nj-insc-tag') === t));
  }

  function buildCampSettingCtx(sd) {
    const w0 = sd['世界'] || {}, cr0 = sd['回廊'] || {}, dz0 = getDefaultZone();
    const d0 = String(un(w0['当前大区'], dz0)), l0 = String(un(w0['具体地点'], ''));
    const rk0 = (un(cr0['类型'], '无') === '心象' || un(cr0['类型'], '无') === '残界' || /虚回廊|心象|残界/.test(d0)) ? '虚回廊' : (WorldAliveCore.detectRegion(d0) || dz0);
    return { sd, w: w0, h: sd['主角'] || {}, rk: rk0, dist: d0, loc: l0, bone: resolveBone(sd), meta: getRegionMetaFallback(rk0) };
  }

  function runCampExportAction(sd, cats, fmt) {
    const catKeys = Object.keys(cats || {}).filter(ck => cats[ck]);
    if (!catKeys.length) {
      notifyExportFeedback('请至少勾选 1 个导出分类后再执行导出。', true);
      return;
    }
    const catLabels = { skills: '技能', equipment: '装备', traitsJobs: '特质/职业', team: '队伍', preferences: '本地偏好', avatars: '自定义头像' };
    const pickedTxt = catKeys.map(ck => catLabels[ck] || ck).join('、');
    const sCtx = buildCampSettingCtx(sd);
    const payload = collectExportPayload(sd, sCtx, { cats, skillScope: state.exportSkillScope });
    if (fmt === 'download-json') {
      const jsonStr = JSON.stringify(payload, null, 2);
      const now = new Date();
      const pad2 = n => String(n).padStart(2, '0');
      const stamp = now.getFullYear() + pad2(now.getMonth() + 1) + pad2(now.getDate()) + '_' + pad2(now.getHours()) + pad2(now.getMinutes()) + pad2(now.getSeconds());
      const tag = catKeys.length === 1 ? catKeys[0] : 'bundle';
      const fname = 'noah-camp-' + tag + '-' + stamp + '.json';
      const ok = downloadJsonText(fname, jsonStr);
      if (ok) notifyExportFeedback('已开始下载 ' + fname + '（含：' + pickedTxt + '，' + jsonStr.length + ' 字符）', false);
      else notifyExportFeedback('当前环境不支持自动下载文件，请改用「一键复制 JSON」。', true);
      return;
    }
    if (fmt === 'copy-json') {
      const jsonStr = JSON.stringify(payload, null, 2);
      copyTextWithFallback(jsonStr, ok => {
        if (ok) notifyExportFeedback('已复制 JSON 到剪贴板（含：' + pickedTxt + '，共 ' + jsonStr.length + ' 字符）。', false);
        else notifyExportFeedback('剪贴板写入受限，请改点「下载 JSON 文件」。', true);
      });
      return;
    }
    if (fmt === 'copy-text') {
      const summary = formatExportReadableSummary(payload);
      copyTextWithFallback(summary, ok => {
        if (ok) notifyExportFeedback('已复制易读文本摘要（含：' + pickedTxt + '，共 ' + summary.length + ' 字符），可直接粘贴给 AI 或分享。', false);
        else notifyExportFeedback('剪贴板写入受限，请改点「下载 JSON 文件」。', true);
      });
    }
  }

  function onDocClick(e) {
    if (!state.open && !subOpen) return;
    const glossEl = e.target && e.target.closest ? e.target.closest('[data-nj-gloss]') : null;
    doc.querySelectorAll('.nj-glossary.is-open').forEach(g => { if (g !== glossEl) g.classList.remove('is-open'); });
    if (glossEl) {
      glossEl.classList.toggle('is-open');
      return;
    }
    const inscPill = e.target && e.target.closest ? e.target.closest('[data-nj-insc-tag]') : null;
    if (inscPill) {
      syncAscTagPreview(inscPill.getAttribute('data-nj-insc-tag'));
      return;
    }
    const subClose = e.target && e.target.closest ? e.target.closest('[data-nj-close-sub]') : null;
    if (subClose) { subOpen = false; const sm = doc.getElementById(SUBMODAL_ID); if (sm) sm.classList.add('nj-hidden'); return; }
    const ov = doc.getElementById(OVERLAY_ID);
    if (ov && e.target === ov) { state.open = false; state.settingsOpen = false; state.exportOpen = false; render(); return; }
    const inSettingsPop = e.target && e.target.closest ? e.target.closest('[data-nj-settings-pop]') : null;
    const el = e.target && e.target.closest ? e.target.closest('[data-nj]') : null;
    if (state.settingsOpen && !inSettingsPop && (!el || el.getAttribute('data-nj') !== 'toggle-settings')) {
      state.settingsOpen = false;
      if (!el) { render(); return; }
    }
    if (!el || el.disabled) return;
    const act = el.getAttribute('data-nj'), k = el.getAttribute('data-k') || '';
    if (act === 'close') { state.open = false; state.settingsOpen = false; state.exportOpen = false; state.liteTempCalendar = false; render(); return; }
    if (act === 'lite-return') { state.liteTempCalendar = false; state.tab = 'camp'; render(); return; }
    if (act === 'ctab') { state.tab = k; if (k !== 'calendar') state.liteTempCalendar = false; state.settingsOpen = false; render(); return; }
    if (act === 'toggle-fullscreen') { state.fullscreen = !state.fullscreen; render(); return; }
    if (act === 'toggle-settings') { state.settingsOpen = !state.settingsOpen; render(); return; }
    if (act === 'close-settings') { state.settingsOpen = false; render(); return; }
    if (act === 'export-backdrop') {
      if (e.target === el) { state.exportOpen = false; render(); }
      return;
    }
    if (act === 'open-export') { state.settingsOpen = false; state.exportOpen = true; state.exportMsg = ''; render(); return; }
    if (act === 'close-export') { state.exportOpen = false; render(); return; }
    if (act === 'export-select-all') {
      state.exportCats = { skills: true, equipment: true, traitsJobs: true, team: true, preferences: true, avatars: true };
      state.exportMsg = '';
      render();
      return;
    }
    if (act === 'export-select-none') {
      state.exportCats = { skills: false, equipment: false, traitsJobs: false, team: false, preferences: false, avatars: false };
      state.exportMsg = '';
      render();
      return;
    }
    if (act === 'open-npc-avatar') {
      const targetName = normalizeNpcName(k || el.getAttribute('data-name'));
      if (targetName) {
        try {
          const Ctor = (P && typeof P.CustomEvent === 'function') ? P.CustomEvent : CustomEvent;
          P.dispatchEvent(new Ctor('nj:open-npc-avatar-modal', { detail: { name: targetName, triggerEl: el } }));
        } catch (_) { openNpcAvatarModal(targetName, el); }
      }
      return;
    }
    const sd = readLatestStat();
    if (act === 'export-run') { runCampExportAction(sd, state.exportCats, k); return; }
    if (act === 'export-quick') {
      const cat = el.getAttribute('data-cat') || '';
      const fmt = el.getAttribute('data-fmt') || 'copy-text';
      if (cat) runCampExportAction(sd, { [cat]: true }, fmt);
      return;
    }
    if (act === 'toggle-skill-fix') {
      state.skillFixOpen = !state.skillFixOpen;
      if (state.skillFixOpen) state.manualSkillOpen = false;
      state.skillFixMsg = '';
      render();
      return;
    }
    if (act === 'quick-skill-fix') {
      const ch = el.getAttribute('data-char') || '主角';
      state.skillFixOpen = true;
      state.manualSkillOpen = false;
      state.skillFixChar = ch;
      state.skillFixKey = k || '';
      state.skillFixMsg = '';
      if (state.skillFixMode === '融技') state.skillFixMode = '修正';
      render();
      return;
    }
    if (act === 'toggle-manual-skill') {
      state.manualSkillOpen = !state.manualSkillOpen;
      state.manualSkillMsg = '';
      state.manualSkillDelConfirm = false;
      if (state.manualSkillOpen) {
        state.skillFixOpen = false;
        if (!state.manualSkillChar) state.manualSkillChar = '主角';
        loadManualSkillDraft(sd);
      }
      render();
      return;
    }
    if (act === 'quick-manual-skill') {
      state.manualSkillOpen = true;
      state.skillFixOpen = false;
      state.manualSkillChar = el.getAttribute('data-char') || '主角';
      state.manualSkillTarget = el.getAttribute('data-tpl') || '__SELF__';
      state.manualTplDraft = null;
      state.manualTplDelConfirm = false;
      state.manualSkillMode = 'edit';
      const qIdx = parseInt(el.getAttribute('data-idx'), 10);
      state.manualSkillIdx = isNaN(qIdx) ? 0 : qIdx;
      state.manualSkillMsg = '';
      state.manualSkillDelConfirm = false;
      loadManualSkillDraft(sd);
      render();
      return;
    }
    if (act === 'msk-set-mode') {
      state.manualSkillMode = (k === 'add') ? 'add' : 'edit';
      state.manualSkillMsg = '';
      state.manualSkillDelConfirm = false;
      loadManualSkillDraft(sd);
      render();
      return;
    }
    if (act === 'msk-set-group') {
      const wantGrp = k === '1';
      if (!state.manualSkillDraft) loadManualSkillDraft(sd);
      let dr = state.manualSkillDraft;
      if (dr.rawMode) {
        dr = parseMoveToManualDraft(dr.rawText, dr.phase);
        dr.rawMode = false;
        state.manualSkillDraft = dr;
      }
      if (Boolean(dr.isGroup) !== wantGrp) {
        if (wantGrp) {
          dr.isGroup = true;
          if (!Array.isArray(dr.subSkills) || !dr.subSkills.length) {
            const firstSub = (dr.name || dr.body || dr.power)
              ? { name: dr.name ? (dr.name + '·一式') : '', phase: dr.phase || '无相', cost: dr.cost != null ? dr.cost : '0', power: dr.power || '', range: dr.range || '0-2', body: dr.body || '', suffixTags: [] }
              : createEmptySubSkill(dr.phase);
            dr.subSkills = [firstSub, createEmptySubSkill(dr.phase)];
          }
          if (!dr.groupLimit) dr.groupLimit = '2';
        } else {
          const s0 = (Array.isArray(dr.subSkills) && dr.subSkills[0]) ? dr.subSkills[0] : null;
          dr.isGroup = false;
          if (s0) {
            if (!dr.name && s0.name) dr.name = s0.name;
            dr.phase = s0.phase || dr.phase || '无相';
            dr.cost = s0.cost != null ? s0.cost : '0';
            dr.power = s0.power || '';
            dr.range = s0.range || '0-2';
            dr.body = s0.body || '';
          }
        }
        dr.rawText = serializeManualDraft(dr);
      }
      state.manualSkillMsg = '';
      render();
      return;
    }
    if (act === 'msk-toggle-raw') {
      if (!state.manualSkillDraft) loadManualSkillDraft(sd);
      const dr = state.manualSkillDraft;
      if (!dr.rawMode) {
        dr.rawText = serializeManualDraft(dr);
        dr.rawMode = true;
      } else {
        const parsed = parseMoveToManualDraft(dr.rawText, dr.phase);
        parsed.rawMode = false;
        state.manualSkillDraft = parsed;
      }
      state.manualSkillMsg = '';
      render();
      return;
    }
    if (act === 'msk-add-sub') {
      if (!state.manualSkillDraft) loadManualSkillDraft(sd);
      const dr = state.manualSkillDraft;
      dr.isGroup = true;
      dr.rawMode = false;
      if (!Array.isArray(dr.subSkills)) dr.subSkills = [];
      dr.subSkills.push(createEmptySubSkill(dr.phase));
      state.manualSkillMsg = '';
      render();
      return;
    }
    if (act === 'msk-del-sub') {
      const sIdx = parseInt(el.getAttribute('data-idx'), 10);
      const dr = state.manualSkillDraft;
      if (dr && Array.isArray(dr.subSkills) && !isNaN(sIdx) && sIdx >= 0 && sIdx < dr.subSkills.length) {
        dr.subSkills.splice(sIdx, 1);
        state.manualSkillMsg = '';
        render();
      }
      return;
    }
    if (act === 'msk-move-sub') {
      const sIdx = parseInt(el.getAttribute('data-idx'), 10);
      const dir = parseInt(el.getAttribute('data-dir'), 10);
      const dr = state.manualSkillDraft;
      if (dr && Array.isArray(dr.subSkills) && !isNaN(sIdx) && !isNaN(dir)) {
        const dst = sIdx + dir;
        if (dst >= 0 && dst < dr.subSkills.length) {
          const tmp = dr.subSkills[sIdx];
          dr.subSkills[sIdx] = dr.subSkills[dst];
          dr.subSkills[dst] = tmp;
          render();
        }
      }
      return;
    }
    if (act === 'msk-reset') {
      state.manualSkillMsg = '';
      state.manualSkillDelConfirm = false;
      loadManualSkillDraft(sd, true);
      render();
      return;
    }
    if (act === 'msk-save-tpl') {
      const charKey = state.manualSkillChar || '主角';
      const oldTarget = state.manualSkillTarget || '__SELF__';
      if (oldTarget === '__SELF__') return;
      const td = state.manualTplDraft || createDefaultTplDraft('无相');
      const newName = String(td.name || '').trim();
      if (!newName) {
        state.manualSkillMsg = '⚠️ 请填写召唤物 / 分身模板名称。';
        render();
        return;
      }
      if (/^(__SELF__|__NEW_TPL__|\$meta|__meta)$/.test(newName)) {
        state.manualSkillMsg = '⚠️ 模板名不能使用系统保留字，请更换名称。';
        render();
        return;
      }
      const isRename = oldTarget !== '__NEW_TPL__' && oldTarget !== newName;
      let dupBlocked = false;
      writeLatestStat(d => {
        if (!d['队伍'] || typeof d['队伍'] !== 'object') d['队伍'] = {};
        if (!d['队伍'][charKey] || typeof d['队伍'][charKey] !== 'object') d['队伍'][charKey] = {};
        const u = d['队伍'][charKey];
        if (!u['召唤物配置'] || typeof u['召唤物配置'] !== 'object' || Array.isArray(u['召唤物配置'])) {
          u['召唤物配置'] = (u.summonConfigs && typeof u.summonConfigs === 'object' && !Array.isArray(u.summonConfigs)) ? Object.assign({}, unwrapDeep(u.summonConfigs)) : {};
        }
        if ((oldTarget === '__NEW_TPL__' || isRename) && Object.prototype.hasOwnProperty.call(u['召唤物配置'], newName)) {
          dupBlocked = true;
          return false;
        }
        const prevCfg = (oldTarget !== '__NEW_TPL__' && u['召唤物配置'][oldTarget]) ? u['召唤物配置'][oldTarget] : null;
        u['召唤物配置'][newName] = buildTplPayloadFromDraft(td, prevCfg);
        if (u.summonConfigs && typeof u.summonConfigs === 'object') {
          delete u.summonConfigs[newName];
          if (isRename && u.summonConfigs[oldTarget]) delete u.summonConfigs[oldTarget];
          if (!Object.keys(u.summonConfigs).length) delete u.summonConfigs;
        }
        if (isRename && u['召唤物配置'][oldTarget]) {
          delete u['召唤物配置'][oldTarget];
          if (String(state.skillFixKey || '').indexOf('summon:' + oldTarget + ':') === 0) state.skillFixKey = '';
          if (Array.isArray(state.skillFixExtraKeys)) state.skillFixExtraKeys = state.skillFixExtraKeys.filter(fid => String(fid).indexOf('::summon:' + oldTarget + ':') < 0);
        }
        state.manualSkillTarget = newName;
        state.manualTplDelConfirm = false;
        state.manualTplDraft = Object.assign({ _forTarget: newName }, parseTplDraftFromCfg(newName, u['召唤物配置'][newName], td.phase || '无相'));
        state.manualSkillMsg = '✅ 已保存模板「' + newName + '」属性到 ' + charKey + ' 存档！';
        return true;
      }, '保存召唤物模板：' + charKey + ' · ' + newName).then(ok => {
        if (dupBlocked) state.manualSkillMsg = '⚠️ 已存在同名模板「' + newName + '」，请更换名称或先选中该模板编辑。';
        else if (!ok) state.manualSkillMsg = '⚠️ 当前未读取到可写存档，模板保存未生效。';
        else { try { if (P.toastr && typeof P.toastr.success === 'function') P.toastr.success('已保存模板「' + newName + '」'); } catch (err) {} }
        render();
      });
      return;
    }
    if (act === 'msk-del-tpl') {
      const charKey = state.manualSkillChar || '主角';
      const tplName = state.manualSkillTarget || '__SELF__';
      if (tplName === '__SELF__' || tplName === '__NEW_TPL__') return;
      if (!state.manualTplDelConfirm) {
        state.manualTplDelConfirm = true;
        state.manualSkillMsg = '⚠️ 确认删除模板「' + tplName + '」及其全部招式？请再次点击确认。';
        render();
        return;
      }
      writeLatestStat(d => {
        const u = d && d['队伍'] && d['队伍'][charKey];
        const hasCn = Boolean(u && u['召唤物配置'] && typeof u['召唤物配置'] === 'object' && Object.prototype.hasOwnProperty.call(u['召唤物配置'], tplName));
        const hasEn = Boolean(u && u.summonConfigs && typeof u.summonConfigs === 'object' && Object.prototype.hasOwnProperty.call(u.summonConfigs, tplName));
        if (!hasCn && !hasEn) return false;
        if (hasCn) delete u['召唤物配置'][tplName];
        if (hasEn) delete u.summonConfigs[tplName];
        if (String(state.skillFixKey || '').indexOf('summon:' + tplName + ':') === 0) state.skillFixKey = '';
        if (Array.isArray(state.skillFixExtraKeys)) state.skillFixExtraKeys = state.skillFixExtraKeys.filter(fid => String(fid).indexOf('::summon:' + tplName + ':') < 0);
        state.manualSkillTarget = '__SELF__';
        state.manualTplDraft = null;
        state.manualTplDelConfirm = false;
        state.manualSkillIdx = -1;
        loadManualSkillDraft(d, true);
        state.manualSkillMsg = '🗑 已删除模板「' + tplName + '」并切回本体招式。';
        return true;
      }, '删除召唤物模板：' + charKey + ' · ' + tplName).then(ok => {
        if (!ok) {
          state.manualTplDelConfirm = false;
          state.manualSkillMsg = '⚠️ 删除模板失败：未找到模板或存档不可写。';
        }
        render();
      });
      return;
    }
    if (act === 'msk-save') {
      const charKey = state.manualSkillChar || '主角';
      const curTarget = state.manualSkillTarget || '__SELF__';
      const isTpl = curTarget !== '__SELF__';
      const td = isTpl ? (state.manualTplDraft || createDefaultTplDraft('无相')) : null;
      const tplName = isTpl ? String((td && td.name) || (curTarget !== '__NEW_TPL__' ? curTarget : '')).trim() : '';
      if (isTpl && !tplName) {
        state.manualSkillMsg = '⚠️ 请先填写召唤物 / 分身模板名称。';
        render();
        return;
      }
      if (isTpl && /^(__SELF__|__NEW_TPL__|\$meta|__meta)$/.test(tplName)) {
        state.manualSkillMsg = '⚠️ 模板名不能使用系统保留字，请更换名称。';
        render();
        return;
      }
      const dr = state.manualSkillDraft;
      if (!dr) return;
      let finalLine = '';
      let displayTitle = '';
      if (dr.rawMode) {
        finalLine = String(dr.rawText || '').trim();
        if (!finalLine) {
          state.manualSkillMsg = '⚠️ 整行技能代码块不能为空。';
          render();
          return;
        }
        displayTitle = parseCampMove(finalLine).name || finalLine.slice(0, 18);
      } else if (dr.isGroup) {
        const gName = String(dr.name || '').trim();
        if (!gName) {
          state.manualSkillMsg = '⚠️ 请填写「子技能组名」。';
          render();
          return;
        }
        const validSubs = (Array.isArray(dr.subSkills) ? dr.subSkills : []).filter(sub => String((sub && sub.name) || '').trim());
        if (!validSubs.length) {
          state.manualSkillMsg = '⚠️ 子技能组至少需要 1 个已填写名称的子招式。';
          render();
          return;
        }
        finalLine = serializeManualDraft(Object.assign({}, dr, { subSkills: validSubs }));
        displayTitle = gName + '（含 ' + validSubs.length + ' 个子招）';
      } else {
        const mName = String(dr.name || '').trim();
        if (!mName) {
          state.manualSkillMsg = '⚠️ 请填写「招式名」。';
          render();
          return;
        }
        finalLine = serializeManualDraft(dr);
        displayTitle = mName;
      }
      const wantEdit = state.manualSkillMode === 'edit' && state.manualSkillIdx >= 0;
      const targetIdx = state.manualSkillIdx;
      const keepRaw = Boolean(dr.rawMode);
      const keepPhase = dr.phase || '无相';
      let tplDupBlocked = false;
      writeLatestStat(d => {
        if (!d['队伍'] || typeof d['队伍'] !== 'object') d['队伍'] = {};
        if (!d['队伍'][charKey] || typeof d['队伍'][charKey] !== 'object') d['队伍'][charKey] = {};
        const u = d['队伍'][charKey];
        let moveArr = null;
        if (isTpl) {
          if (!u['召唤物配置'] || typeof u['召唤物配置'] !== 'object' || Array.isArray(u['召唤物配置'])) {
            u['召唤物配置'] = (u.summonConfigs && typeof u.summonConfigs === 'object' && !Array.isArray(u.summonConfigs)) ? Object.assign({}, unwrapDeep(u.summonConfigs)) : {};
          }
          const isRename = curTarget !== '__NEW_TPL__' && curTarget !== tplName;
          if ((curTarget === '__NEW_TPL__' || isRename) && Object.prototype.hasOwnProperty.call(u['召唤物配置'], tplName)) {
            tplDupBlocked = true;
            return false;
          }
          const prevCfg = (curTarget !== '__NEW_TPL__' && u['召唤物配置'][curTarget]) ? u['召唤物配置'][curTarget] : null;
          u['召唤物配置'][tplName] = buildTplPayloadFromDraft(td, prevCfg);
          if (u.summonConfigs && typeof u.summonConfigs === 'object') {
            delete u.summonConfigs[tplName];
            if (isRename && u.summonConfigs[curTarget]) delete u.summonConfigs[curTarget];
            if (!Object.keys(u.summonConfigs).length) delete u.summonConfigs;
          }
          if (isRename && u['召唤物配置'][curTarget]) {
            delete u['召唤物配置'][curTarget];
            if (String(state.skillFixKey || '').indexOf('summon:' + curTarget + ':') === 0) state.skillFixKey = '';
            if (Array.isArray(state.skillFixExtraKeys)) state.skillFixExtraKeys = state.skillFixExtraKeys.filter(fid => String(fid).indexOf('::summon:' + curTarget + ':') < 0);
          }
          moveArr = u['召唤物配置'][tplName]['招式'];
          state.manualSkillTarget = tplName;
          state.manualTplDraft = Object.assign({ _forTarget: tplName }, parseTplDraftFromCfg(tplName, u['召唤物配置'][tplName], keepPhase));
        } else {
          if (!Array.isArray(u['招式'])) u['招式'] = [];
          moveArr = u['招式'];
        }
        let writtenIdx = -1;
        if (wantEdit && targetIdx >= 0 && targetIdx < moveArr.length) {
          moveArr[targetIdx] = finalLine;
          writtenIdx = targetIdx;
        } else {
          const emptyIdx = moveArr.findIndex(x => {
            const t = typeof x === 'string' ? x.trim() : formatRawSkillVal(x);
            return !t || t.indexOf('【空槽') >= 0;
          });
          if (emptyIdx >= 0) {
            moveArr[emptyIdx] = finalLine;
            writtenIdx = emptyIdx;
          } else {
            moveArr.push(finalLine);
            writtenIdx = moveArr.length - 1;
          }
        }
        state.manualSkillMode = 'edit';
        state.manualSkillIdx = writtenIdx;
        const synced = parseMoveToManualDraft(finalLine, keepPhase);
        synced.rawMode = keepRaw;
        state.manualSkillDraft = synced;
        state.manualSkillDelConfirm = false;
        state.manualTplDelConfirm = false;
        state.manualSkillMsg = '✅ 已保存「' + displayTitle + '」到 ' + charKey + (isTpl ? ('·' + tplName) : '') + ' 当前存档并刷新总览！';
        return true;
      }, (wantEdit ? '手动修改招式：' : '手动新增招式：') + charKey + (isTpl ? ('·' + tplName) : '') + ' · ' + displayTitle).then(ok => {
        if (tplDupBlocked) {
          state.manualSkillMsg = '⚠️ 已存在同名模板「' + tplName + '」，请更换名称或先选中该模板编辑。';
        } else if (!ok) {
          state.manualSkillMsg = '⚠️ 当前未读取到可写存档，保存未生效。';
        } else {
          try {
            if (P.toastr && typeof P.toastr.success === 'function') P.toastr.success('已保存招式「' + displayTitle + '」');
          } catch (err) {}
        }
        render();
      });
      return;
    }
    if (act === 'msk-delete') {
      const charKey = state.manualSkillChar || '主角';
      const curTarget = state.manualSkillTarget || '__SELF__';
      const isTpl = curTarget !== '__SELF__' && curTarget !== '__NEW_TPL__';
      const targetIdx = state.manualSkillIdx;
      if (state.manualSkillMode !== 'edit' || targetIdx < 0) return;
      if (!state.manualSkillDelConfirm) {
        state.manualSkillDelConfirm = true;
        state.manualSkillMsg = '⚠️ 确认要从存档删除当前招式？请再次点击「确认删除」。';
        render();
        return;
      }
      writeLatestStat(d => {
        const u = d && d['队伍'] && d['队伍'][charKey];
        const tplObj = isTpl
          ? ((u && u['召唤物配置'] && u['召唤物配置'][curTarget]) || (u && u.summonConfigs && u.summonConfigs[curTarget]) || null)
          : null;
        const moveArr = isTpl
          ? (tplObj && Array.isArray(tplObj['招式']) ? tplObj['招式'] : (tplObj && Array.isArray(tplObj.skills) ? tplObj.skills : null))
          : (u && Array.isArray(u['招式']) ? u['招式'] : null);
        if (!moveArr || targetIdx < 0 || targetIdx >= moveArr.length) return false;
        moveArr.splice(targetIdx, 1);
        state.manualSkillDelConfirm = false;
        state.manualSkillIdx = -1;
        loadManualSkillDraft(d);
        state.manualSkillMsg = '🗑 已从 ' + charKey + (isTpl ? ('·' + curTarget) : '') + ' 存档删除该招式并刷新总览。';
        return true;
      }, '手动删除招式：' + charKey + (isTpl ? ('·' + curTarget) : '')).then(ok => {
        if (!ok) {
          state.manualSkillDelConfirm = false;
          state.manualSkillMsg = '⚠️ 删除失败：未找到对应招式或当前存档不可写。';
        } else {
          try {
            if (P.toastr && typeof P.toastr.info === 'function') P.toastr.info('已删除该招式');
          } catch (err) {}
        }
        render();
      });
      return;
    }
    if (act === 'open-skill-fix-fuse') {
      state.skillFixOpen = true;
      state.skillFixMode = '融技';
      state.skillFixMsg = '';
      render();
      return;
    }
    if (act === 'set-skill-fix-mode') {
      if (SKILL_FIX_MODES.some(m => m.id === k)) state.skillFixMode = k;
      state.skillFixMsg = '';
      render();
      return;
    }
    if (act === 'clear-skill-fix') {
      state.skillFixReq = '';
      state.skillFixExtraKeys = [];
      state.skillFixMsg = '';
      render();
      return;
    }
    if (act === 'submit-skill-fix') {
      const roster = collectCampSkillRoster(sd);
      const charKey = (state.skillFixChar && roster.byChar[state.skillFixChar]) ? state.skillFixChar : (roster.chars[0] ? roster.chars[0].key : '主角');
      const charObj = roster.byChar[charKey] || { key: charKey, displayName: charKey, skills: [] };
      const primarySkill = charObj.skills.find(s => s.key === state.skillFixKey) || charObj.skills[0] || null;
      const mode = SKILL_FIX_MODES.some(m => m.id === state.skillFixMode) ? state.skillFixMode : '修正';
      const taEl = doc.getElementById('njSkFixReq');
      const reqText = String((taEl ? taEl.value : state.skillFixReq) || '').trim();
      state.skillFixReq = reqText;
      const extraFids = Array.isArray(state.skillFixExtraKeys) ? state.skillFixExtraKeys : [];
      const extraSkills = [];
      const primaryFid = primarySkill ? (charKey + '::' + primarySkill.key) : '';
      extraFids.forEach(fid => {
        if (!fid || fid === primaryFid) return;
        const sep = fid.indexOf('::');
        if (sep < 0) return;
        const ck = fid.slice(0, sep), sk = fid.slice(sep + 2);
        const co = roster.byChar[ck];
        const so = co && co.skills.find(x => x.key === sk);
        if (so) extraSkills.push(so);
      });
      if (mode === '融技' && ((primarySkill ? 1 : 0) + extraSkills.length) < 2) {
        showSubMsg('请选择至少 2 个技能', '「多招融技」需要至少选中 2 个技能（主目标 + 至少 1 个额外勾选技能），以便 AI 明确融合对象。');
        return;
      }
      if (mode !== '融技' && !reqText) {
        showSubMsg('请填写修改要求', '请在修改要求输入框简述想调整的数值、机制、冷却/消耗或描述方向。');
        return;
      }
      if (!primarySkill && mode !== '补全') {
        showSubMsg('未找到目标技能', '该角色当前没有已记录的技能，可先切换为「补全细化」模式让 AI 为其补写技能。');
        return;
      }
      const prompt = buildAiSkillFixPrompt({
        mode,
        charKey,
        charDisplay: charObj.displayName,
        primarySkill,
        extraSkills,
        reqText
      });
      const dedupeKey = 'AI修正技能·' + mode + '·' + charObj.displayName + (primarySkill ? ('·' + primarySkill.name) : '');
      const inserted = fillInput(prompt, dedupeKey);
      state.skillFixMsg = inserted
        ? ('已将「' + charObj.displayName + (primarySkill ? (' · ' + primarySkill.name) : '') + '」的 ' + mode + ' 指令填入聊天输入框，发送即可生效。')
        : '聊天输入框中已存在相同的技能修正指令，可直接编辑或发送。';
      try {
        if (P.toastr && typeof P.toastr.success === 'function' && inserted) P.toastr.success('已填入 AI 修正技能指令');
      } catch (err) {}
      if (el.getAttribute('data-close') === '1') { state.open = false; state.liteTempCalendar = false; }
      render();
      return;
    }
    if (act === 'close') { state.open = false; state.settingsOpen = false; state.exportOpen = false; state.liteTempCalendar = false; render(); return; }
    if (act === 'pick-hero-avatar') {
      const inp = doc.getElementById('nj-hero-avatar-input');
      if (inp) { try { inp.value = ''; inp.click(); } catch (err) {} }
      return;
    }
    if (act === 'reset-hero-avatar') {
      saveHeroAvatar('');
      return;
    }
    if (act === 'save-diff-base' || act === 'reset-diff-base') {
      const inp = doc.getElementById('nj-camp-diff-base-inp');
      const rawVal = act === 'reset-diff-base' ? '' : String(inp ? inp.value : '').trim();
      const notifyDiff = (msg, isWarn) => {
        state.diffBaseMsg = msg;
        try {
          if (P.toastr) {
            if (isWarn && typeof P.toastr.warning === 'function') P.toastr.warning(msg);
            else if (typeof P.toastr.info === 'function') P.toastr.info(msg);
          }
        } catch (err) {}
      };
      if (rawVal && (/[?#]/.test(rawVal) || /\.(?:png|jpe?g|webp|gif|bmp|svg|avif)$/i.test(rawVal) || !/^(?:https?:\/\/|\/)/i.test(rawVal))) {
        notifyDiff('此处仅填完整镜像目录前缀；换单张头像请点「📷 仅更换主角头像」', true);
        render();
        return;
      }
      const norm = rawVal ? (rawVal.replace(/\/+$/, '') + '/') : '';
      if (P.ChordHost && P.ChordHost.assets && typeof P.ChordHost.assets.setDiffBase === 'function') {
        const setRes = P.ChordHost.assets.setDiffBase(norm);
        if (setRes && typeof setRes === 'object' && setRes.ok === false) {
          notifyDiff(setRes.error || setRes.message || ('保存镜像源失败（' + (setRes.code || 'INVALID') + '）'), true);
          render();
          return;
        }
      } else {
        try {
          if (norm) P.localStorage.setItem('chord_diff_base', norm);
          else P.localStorage.removeItem('chord_diff_base');
        } catch (err) {}
        try {
          const EvCtor = P.CustomEvent || (typeof CustomEvent === 'function' ? CustomEvent : null);
          if (EvCtor && typeof P.dispatchEvent === 'function') P.dispatchEvent(new EvCtor('nj:diff-base-updated', { detail: { url: norm } }));
        } catch (err) {}
      }
      notifyDiff(norm ? '已保存自定义镜像源（缺图或无效源将自动回退官方默认源）' : '已恢复官方默认图床源', false);
      render();
      return;
    }
    if (act === 'ctab') { state.tab = k; state.settingsOpen = false; render(); return; }
    if (act === 'guide-jump') { if (k) { if (['calendar', 'archive', 'memory'].indexOf(k) >= 0) saveCampUiMode('full'); state.tab = k; } state.settingsOpen = false; render(); return; }
    if (act === 'wsub') { state.worldSub = k || 'pulse'; render(); return; }
    if (act === 'toggle-fullscreen') { state.fullscreen = !state.fullscreen; render(); return; }
    if (act === 'toggle-roster-all') { state.rosterAllOpen = !state.rosterAllOpen; state.rosterPage = 1; render(); return; }
    if (act === 'roster-page') { state.rosterPage = Math.max(1, Number(k) || 1); render(); return; }
    if (act === 'roster-search-clear') { state.rosterQuery = ''; state.rosterPage = 1; render(); return; }
    if (act === 'toggle-ui-mode' || act === 'set-ui-mode') {
      const nextMode = act === 'set-ui-mode' ? (k === 'full' ? 'full' : 'lite') : (loadCampUiMode() === 'lite' ? 'full' : 'lite');
      saveCampUiMode(nextMode);
      if (nextMode === 'lite') {
        if (['calendar', 'archive', 'memory'].indexOf(state.tab) >= 0) state.tab = 'camp';
        state.worldSub = 'pulse';
      }
      render();
      return;
    }
    if (act === 'toggle-guide') {
      const cur = state.guideOpen === null ? !isGuideDismissed() : Boolean(state.guideOpen);
      state.guideOpen = !cur;
      render();
      return;
    }
    if (act === 'dismiss-guide') {
      setGuideDismissed(true);
      state.guideOpen = false;
      render();
      return;
    }
    if (act === 'toggle-settings') { state.settingsOpen = !state.settingsOpen; render(); return; }
    if (act === 'close-settings') { state.settingsOpen = false; render(); return; }
    if (act === 'toggle-setting') {
      const item = CAMP_SETTINGS.find(s => s.id === k);
      if (item) {
        const w0 = sd['世界'] || {}, cr0 = sd['回廊'] || {}, dz0 = getDefaultZone();
        const d0 = String(un(w0['当前大区'], dz0)), l0 = String(un(w0['具体地点'], ''));
        const rk0 = (un(cr0['类型'], '无') === '心象' || un(cr0['类型'], '无') === '残界' || /虚回廊|心象|残界/.test(d0)) ? '虚回廊' : (WorldAliveCore.detectRegion(d0) || dz0);
        const sCtx = { sd, w: w0, h: sd['主角'] || {}, rk: rk0, dist: d0, loc: l0, bone: resolveBone(sd) };
        try {
          const curVal = !!item.get(sCtx);
          item.set(!curVal, sCtx);
        } catch (err) {}
      }
      render();
      return;
    }
    if (act === 'open-bgm-drawer') {
      const api = getBgmApi();
      state.settingsOpen = false;
      render();
      if (api && typeof api.openDrawer === 'function') {
        try { ensureCampBgmEvents(); api.openDrawer(); } catch (e) {}
      } else {
        showPaceToast('留声机尚未就绪');
      }
      return;
    }
    if (act === 'clear-exec-bgm') {
      const api = getBgmApi();
      if (api && typeof api.clearExecutionTrack === 'function') {
        try { ensureCampBgmEvents(); api.clearExecutionTrack(); } catch (e) {}
        showPaceToast('已恢复默认处刑曲');
        render();
      } else {
        showPaceToast('留声机尚未就绪');
      }
      return;
    }
    if (act === 'bag-cat') { state.bagCat = k; render(); return; }
    if (act === 'inspect-reg') { state.inspectReg = k; render(); return; }
    if (act === 'preview-bone') { state.previewBone = k; render(); return; }
    if (act === 'toggle-camp-trait') { state.campTraitKey = (state.campTraitKey === k) ? '' : k; render(); return; }
    if (act === 'toggle-camp-move') { state.campMoveKey = (state.campMoveKey === k) ? '' : k; render(); return; }
    if (act === 'mem-pin' || act === 'mem-archive' || act === 'mem-restore') {
      const memStore = readMemLensStore();
      const altK = k.indexOf('cal:ev:') === 0 ? ('ev:' + k.slice(7)) : (k.indexOf('ev:') === 0 ? ('cal:ev:' + k.slice(3)) : '');
      if (act === 'mem-pin') {
        if (memStore.pinned[k] || (altK && memStore.pinned[altK])) {
          delete memStore.pinned[k];
          if (altK) delete memStore.pinned[altK];
        } else {
          const ts = Date.now();
          memStore.pinned[k] = ts;
          delete memStore.archived[k];
          if (altK) { memStore.pinned[altK] = ts; delete memStore.archived[altK]; }
        }
      } else if (act === 'mem-archive') {
        const ts = Date.now();
        memStore.archived[k] = ts;
        delete memStore.pinned[k];
        if (altK) { memStore.archived[altK] = ts; delete memStore.pinned[altK]; }
      } else if (act === 'mem-restore') {
        delete memStore.archived[k];
        if (altK) delete memStore.archived[altK];
      }
      saveMemLensStore(memStore);
      syncCalFlagsToStat(memStore);
      notifyCalUpdated();
      render();
      return;
    }
    if (act === 'cal-jump') {
      openCamp('calendar', k);
      return;
    }
    if (act === 'cal-view') {
      state.calView = (k === 'list' ? 'list' : 'week');
      render();
      return;
    }
    if (act === 'cal-week-nav') {
      const step = Number(k);
      state.calWeekOffset = (step === 0) ? 0 : (Math.trunc(Number(state.calWeekOffset) || 0) + step);
      if (step === 0) state.calSelectedOffset = 0;
      render();
      return;
    }
    if (act === 'cal-select-day') {
      state.calSelectedOffset = Math.trunc(Number(k) || 0);
      render();
      return;
    }
    if (act === 'cal-pin') {
      const evKey = el.getAttribute('data-ev') || '';
      const nodeId = el.getAttribute('data-nd') || '';
      const memStore = mergeMemLensWithStat(readMemLensStore(), sd['记录'] || {});
      const evMemK = evKey ? ('ev:' + evKey) : '';
      const wasPinned = Boolean(memStore.pinned[k] || (evMemK && memStore.pinned[evMemK]));
      if (wasPinned) {
        delete memStore.pinned[k];
        if (evMemK) delete memStore.pinned[evMemK];
      } else {
        const ts = Date.now();
        memStore.pinned[k] = ts;
        delete memStore.archived[k];
        if (evMemK) { memStore.pinned[evMemK] = ts; delete memStore.archived[evMemK]; }
      }
      saveMemLensStore(memStore);
      syncCalFlagsToStat(memStore);
      if (nodeId || evKey) writeCalAttitudeToMvu(k, evKey, nodeId, wasPinned ? '' : '关注');
      notifyCalUpdated();
      render();
      return;
    }
    if (act === 'cal-engage' || act === 'cal-decline' || act === 'cal-postpone' || act === 'cal-observe') {
      const evKey = el.getAttribute('data-ev') || '';
      const nodeId = el.getAttribute('data-nd') || '';
      const evTitle = el.getAttribute('data-title') || evKey || nodeId || '该节点';
      const wNow = (sd && sd['世界']) || {};
      const calCfgNow = (wNow && typeof wNow['历法配置'] === 'object') ? wNow['历法配置'] : ((wNow && typeof wNow['历法'] === 'object') ? wNow['历法'] : null);
      const curDateNow = String(un(wNow['纪年日期'], '') || un(wNow['日期'], '') || '').trim();
      const memStore = mergeMemLensWithStat(readMemLensStore(), sd['记录'] || {});
      const evMemK = evKey ? ('ev:' + evKey) : '';
      if (act === 'cal-postpone') {
        const nextDate = computeNextDayStr(curDateNow, 1, calCfgNow);
        writeCalAttitudeToMvu(k, evKey, nodeId, '延后', nextDate ? { postponeUntil: nextDate } : {});
        notifyCalUpdated();
        render();
        return;
      }
      if (act === 'cal-observe') {
        const ts = Date.now();
        memStore.archived[k] = ts;
        delete memStore.pinned[k];
        if (evMemK) { memStore.archived[evMemK] = ts; delete memStore.pinned[evMemK]; }
        saveMemLensStore(memStore);
        syncCalFlagsToStat(memStore);
        writeCalAttitudeToMvu(k, evKey, nodeId, '旁观');
        notifyCalUpdated();
        render();
        return;
      }
      if (act === 'cal-decline') {
        const ts = Date.now();
        memStore.archived[k] = ts;
        delete memStore.pinned[k];
        if (evMemK) { memStore.archived[evMemK] = ts; delete memStore.pinned[evMemK]; }
        saveMemLensStore(memStore);
        syncCalFlagsToStat(memStore);
        writeCalAttitudeToMvu(k, evKey, nodeId, '婉拒');
        notifyCalUpdated();
        try {
          const inp = doc.querySelector('#send_textarea');
          if (inp) {
            const msg = '关于「' + evTitle + '」，我先婉拒/暂不赴约，另作安排。';
            inp.value = inp.value && inp.value.trim() ? (inp.value.trim() + '\n' + msg) : msg;
            inp.dispatchEvent(new Event('input', { bubbles: true }));
            inp.focus();
          }
        } catch (err) {}
        state.open = false;
        state.liteTempCalendar = false;
        render();
        return;
      }
      if (act === 'cal-engage') {
        const ts = Date.now();
        memStore.pinned[k] = ts;
        delete memStore.archived[k];
        if (evMemK) { memStore.pinned[evMemK] = ts; delete memStore.archived[evMemK]; }
        saveMemLensStore(memStore);
        syncCalFlagsToStat(memStore);
        writeCalAttitudeToMvu(k, evKey, nodeId, '已切入');
        notifyCalUpdated();
        try {
          const inp = doc.querySelector('#send_textarea');
          if (inp) {
            const msg = '准备前往赴约/切入「' + evTitle + '」，看看眼下情形。';
            inp.value = inp.value && inp.value.trim() ? (inp.value.trim() + '\n' + msg) : msg;
            inp.dispatchEvent(new Event('input', { bubbles: true }));
            inp.focus();
          }
        } catch (err) {}
        state.open = false;
        state.liteTempCalendar = false;
        render();
        return;
      }
    }
    if (act === 'cal-handle') {
      const evKey = el.getAttribute('data-ev') || '';
      const scAttr = el.getAttribute('data-sc');
      const memStore = mergeMemLensWithStat(readMemLensStore(), sd['记录'] || {});
      const evMemK = evKey ? ('ev:' + evKey) : '';
      const wasArch = Boolean(memStore.archived[k] || (evMemK && memStore.archived[evMemK]));
      if (wasArch) {
        delete memStore.archived[k];
        if (evMemK) delete memStore.archived[evMemK];
      } else {
        const ts = Date.now();
        memStore.archived[k] = ts;
        delete memStore.pinned[k];
        if (evMemK) { memStore.archived[evMemK] = ts; delete memStore.pinned[evMemK]; }
      }
      saveMemLensStore(memStore);
      syncCalFlagsToStat(memStore);
      if (scAttr !== null && scAttr !== '') {
        const idx = Number(scAttr);
        writeLatestStat(d => {
          if (!d['记录'] || !Array.isArray(d['记录']['日程']) || !d['记录']['日程'][idx]) return false;
          d['记录']['日程'][idx]['状态'] = wasArch ? '待办' : '已完成';
          return true;
        }, wasArch ? '恢复日程' : '标记日程已处理');
      } else if (evKey && sd['事件'] && sd['事件'][evKey] && typeof sd['事件'][evKey] === 'object') {
        writeLatestStat(d => {
          if (!d['事件'] || !d['事件'][evKey] || typeof d['事件'][evKey] !== 'object') return false;
          d['事件'][evKey]['玩家处理'] = wasArch ? '' : '已处理';
          return true;
        }, wasArch ? ('恢复追踪事件「' + evKey + '」') : ('标记事件「' + evKey + '」已处理'));
      }
      notifyCalUpdated();
      render();
      return;
    }
    if (act === 'sandbox-trial') {
      const h25 = P.ChordHost25D || P.ChordHostFacade25D || null;
      const openFn = (h25 && typeof h25.openSandboxTrial === 'function' && h25.openSandboxTrial.bind(h25))
        || (h25 && typeof h25.openBattle === 'function' && ((d, o) => h25.openBattle({ ...d, ...(o || {}), isSandboxTrial: true })))
        || (P.ChordBattleEngine && typeof P.ChordBattleEngine.openSandboxTrial === 'function' && P.ChordBattleEngine.openSandboxTrial)
        || (P.ChordHost && P.ChordHost.battle && typeof P.ChordHost.battle.openSandboxTrial === 'function' && P.ChordHost.battle.openSandboxTrial)
        || (typeof P.__njOpenSandboxTrial === 'function' && P.__njOpenSandboxTrial);
      if (!openFn) {
        try { if (P.toastr && typeof P.toastr.warning === 'function') P.toastr.warning('调律战盘沙盒尚未就绪，请先确认已开启「和弦交互战斗25D · 活沙盒战盘」脚本'); } catch (err) {}
        return;
      }
      const hS = sd['主角'] || {}, wS = sd['世界'] || {}, jS = sd['主角职业系统'] || {}, bagS = sd['背包'] || {};
      const cjS = jS['战斗职业'] || {}, ljS = jS['生活职业'] || {};
      const rawTS = hS['特质'] || {};
      const traitsList = [];
      if (rawTS && typeof rawTS === 'object' && !Array.isArray(rawTS)) {
        ['种族特质', '先天特质', '后天特质'].forEach(tk => { if (Array.isArray(rawTS[tk])) rawTS[tk].forEach(x => { if (x) traitsList.push(x); }); });
      } else if (Array.isArray(rawTS)) {
        rawTS.forEach(x => { if (x) traitsList.push(x); });
      }
      const equipsList = Object.keys(bagS).filter(ik => {
        const it = bagS[ik] || {};
        return un(it['类别'], '') === '装备' && (!un(it['装备者'], '') || un(it['装备者'], '') === '主角');
      }).map(ik => {
        const it = bagS[ik] || {};
        return { name: ik, effect: String(un(it['效果'], '') || ''), quality: String(un(it['品质'], '') || '') };
      });
      const heroTeamS = (sd['队伍'] && sd['队伍']['主角']) || hS;
      const rawMovesS = (Array.isArray(heroTeamS['招式']) && heroTeamS['招式'].length)
        ? heroTeamS['招式']
        : (Array.isArray(hS['招式']) ? hS['招式'] : []);
      const filteredMovesS = rawMovesS.filter(m => {
        const mt = typeof m === 'string' ? m.trim() : formatRawSkillVal(m);
        return mt && mt.indexOf('【空槽') < 0;
      });
      const rawEnsS = un(heroTeamS['合奏技'], '') || un(hS['合奏技'], '');
      const draftPayload = {
        name: String(un(hS['姓名'], '主角') || '主角'),
        rank: String(un(hS['阶位'], '三阶·锐锋') || '三阶·锐锋'),
        phase: String(un(hS['主相位'], un(hS['相位'], '无相')) || '无相'),
        profession: String(un(cjS['职名'], un(hS['身份'], '')) || ''),
        lifeProfession: String(un(ljS['职名'], '') || ''),
        worldIsolated: Boolean(un(wS['世界观隔离'], false)),
        traits: traitsList,
        moves: filteredMovesS,
        ensemble: rawEnsS,
        equipment: equipsList
      };
      state.open = false;
      state.settingsOpen = false;
      state.exportOpen = false;
      render();
      try { openFn(draftPayload, { source: 'camp', worldIsolated: draftPayload.worldIsolated }); } catch (err) {}
      return;
    }
    if (act === 'fill-text') { fillInput(el.getAttribute('data-tag'), el.getAttribute('data-key')); if (el.getAttribute('data-close') === '1') { state.open = false; render(); } return; }
    if (act === 'gm-preset') {
      const pid = (el.getAttribute('data-preset-id') || '').trim();
      const area = (el.getAttribute('data-area') || '当前大区').trim();
      const seedEl = doc.getElementById('njGmSeedInp');
      const seed = seedEl ? String(seedEl.value || '').trim() : '';
      const gmApi = ensureCampGmPresets();
      const preset = (gmApi && typeof gmApi.getPreset === 'function' ? gmApi.getPreset(pid) : null)
        || CAMP_DEFAULT_GM_PRESETS.find(x => x.id === pid);
      if (!preset) return;
      const pCtx = {
        zone: area,
        area,
        district: area,
        seed,
        sd,
        fillInput,
        closeCamp: () => { state.open = false; render(); }
      };
      if (typeof preset.onClick === 'function') {
        try { preset.onClick(pCtx); } catch (e) {}
        return;
      }
      const prompt = (gmApi && typeof gmApi.buildPrompt === 'function')
        ? gmApi.buildPrompt(pid, pCtx)
        : (typeof preset.buildPrompt === 'function' ? String(preset.buildPrompt(pCtx) || '').trim() : '');
      if (prompt) fillInput(prompt, preset.dedupeKey || ('GM_' + pid));
      if (preset.closeOnClick !== false) {
        state.open = false;
        render();
      }
      return;
    }
    if (act === 'orig-ctrl') {
      const ctrl = (el.getAttribute('data-ctrl') || '').trim();
      if (!k) return;
      writeLatestStat(d => {
        if (!d['原创剧情'] || !d['原创剧情'][k] || typeof d['原创剧情'][k] !== 'object') return false;
        if (ctrl === '收束') {
          d['原创剧情'][k]['阶段'] = 5;
          d['原创剧情'][k]['控制'] = '收束';
        } else if (ctrl) {
          d['原创剧情'][k]['控制'] = ctrl;
        } else {
          delete d['原创剧情'][k]['控制'];
        }
        return true;
      }, '原创剧情「' + k + '」' + (ctrl || '恢复默认'));
      return;
    }
    if (act === 'open-fx-composer') {
      const topWin = (() => { try { return window.top || P; } catch (_) { return P; } })();
      const openFx = (topWin && topWin.ChordFx25D && typeof topWin.ChordFx25D.openWorkbench === 'function' && (() => topWin.ChordFx25D.openWorkbench('')))
        || (window.ChordFx25D && typeof window.ChordFx25D.openWorkbench === 'function' && (() => window.ChordFx25D.openWorkbench('')))
        || (P && P.ChordFx25D && typeof P.ChordFx25D.openWorkbench === 'function' && (() => P.ChordFx25D.openWorkbench('')));
      if (!openFx) {
        if (P.toastr && typeof P.toastr.warning === 'function') P.toastr.warning('拼好效25D 工坊尚未就绪，请先确认已启用「拼好效25D · 特效工坊.js」脚本');
        else showSubMsg('拼好效25D 未就绪', '特效工坊尚未就绪，请先启用「拼好效25D · 特效工坊」脚本。');
        return;
      }
      state.open = false;
      state.settingsOpen = false;
      render();
      try { openFx(); } catch (e) { try { console.warn('[Camp] ChordFx25D.openWorkbench failed:', e); } catch (_) {} }
      return;
    }
    if (act === 'open-phone') {
      state.open = false;
      state.settingsOpen = false;
      render();
      try {
        const pApi = P.ChordPhone || (P.ChordHost && P.ChordHost.phone);
        if (pApi && typeof pApi.open === 'function') { pApi.open(); return; }
        if (typeof P.__njOpenPhone === 'function') { P.__njOpenPhone(); return; }
        const fab = doc.getElementById('nj-phone-fab') || doc.querySelector('[data-nj-phone-fab]');
        if (fab && typeof fab.click === 'function') { fab.click(); return; }
        P.dispatchEvent(new CustomEvent('nj:open-phone'));
      } catch (e) {}
      return;
    }
    if (act === 'force-open-battle') {
      const topWin = (() => { try { return window.top || P; } catch (_) { return P; } })();
      const h25d = (topWin && topWin.ChordHost25D) || P.ChordHost25D || null;
      const bApi = P.ChordBattleEngine || (P.ChordHost && P.ChordHost.battle) || null;
      const openBattle = (h25d && typeof h25d.openBattle === 'function' && (() => h25d.openBattle({ force: true })))
        || (bApi && typeof bApi.open === 'function' && (() => bApi.open({ force: true })))
        || (typeof P.__njOpenBattle === 'function' && (() => P.__njOpenBattle({ force: true })));
      if (!openBattle) {
        showSubMsg('战盘未就绪', '未检测到「和弦交互战斗25D · 活沙盒战盘」脚本，请检查是否已启用。');
        return;
      }
      state.open = false;
      state.settingsOpen = false;
      render();
      try { openBattle(); } catch (e) { try { console.warn('[Camp] openBattle failed:', e); } catch (_) {} }
      return;
    }
    if (act === 'open-last-report') {
      let opened = false;
      try {
        const res = (typeof window !== 'undefined' && window.top && window.top.ChordHost25D && typeof window.top.ChordHost25D.openLastReport === 'function')
          ? window.top.ChordHost25D.openLastReport()
          : ((typeof window !== 'undefined' && window.ChordHost25D && typeof window.ChordHost25D.openLastReport === 'function')
            ? window.ChordHost25D.openLastReport()
            : null);
        opened = Boolean(res && res !== false && !(typeof res === 'object' && res.ok === false));
      } catch (e) { opened = false; }
      if (!opened) {
        if (P.toastr && typeof P.toastr.info === 'function') P.toastr.info('暂无可回看的战报记录');
        else showSubMsg('暂无战报记录', '完成一场调律战斗后，可在此随时回看最近战报。');
      }
      return;
    }
    if (act === 'force-reset-battle') {
      let hostResetOk = false;
      try {
        const bReset = (P.ChordHostFacade25D && typeof P.ChordHostFacade25D.forceResetBattleState === 'function' && P.ChordHostFacade25D.forceResetBattleState)
          || (P.ChordHost25D && typeof P.ChordHost25D.forceResetBattleState === 'function' && P.ChordHost25D.forceResetBattleState)
          || (P.ChordHost25D && typeof P.ChordHost25D.abortRollback === 'function' && (() => P.ChordHost25D.abortRollback('FORCE_RESET')))
          || (P.ChordBattleEngine && typeof P.ChordBattleEngine.forceResetBattleState === 'function' && P.ChordBattleEngine.forceResetBattleState)
          || (P.ChordHost && P.ChordHost.battle && typeof P.ChordHost.battle.forceResetBattleState === 'function' && P.ChordHost.battle.forceResetBattleState);
        if (typeof bReset === 'function') {
          bReset();
          hostResetOk = true;
        }
      } catch (e) {}
      writeLatestStat(d => {
        if (!d['战斗'] || typeof d['战斗'] !== 'object') d['战斗'] = {};
        d['战斗']['状态'] = '无';
        d['战斗']['回合'] = 0;
        d['战斗']['敌方'] = {};
        delete d['战斗']['敌人'];
        delete d['战斗']['对手'];
        delete d['战斗']['enemies'];
        delete d['战斗']['foes'];
        delete d['战斗']['肉鸽遗物'];
        d['战斗']['友方快照'] = {};
        d['战斗']['致命模式'] = '';
        if (d['记录'] && typeof d['记录'] === 'object' && d['记录']['肉鸽进度'] && typeof d['记录']['肉鸽进度'] === 'object') {
          d['记录']['肉鸽进度'].active = false;
        }
        const cr0 = d['回廊'] || {};
        const crType0 = String(un(cr0['类型'], '无')).trim();
        const inCr0 = crType0 && crType0 !== '无' && crType0 !== 'none';
        if (!inCr0 && d['世界'] && String(un(d['世界']['处境'], '')).trim() === '临险') {
          d['世界']['处境'] = '安顿';
        }
        return true;
      }, '强制重置战斗状态并解除非回廊临险锁');
      try { P.dispatchEvent(new CustomEvent('nj:stat-updated')); } catch (_) {}
      try { P.dispatchEvent(new CustomEvent('tc:stat-updated')); } catch (_) {}
      try { if (P.ChordHost && P.ChordHost.events) P.ChordHost.events.emit('battle:state-changed', { active: false, phase: 'idle', reset: true }); } catch (_) {}
      showSubMsg(
        '战态已重置',
        hostResetOk ? '已清理战盘热备并重置战斗状态与临险锁。' : '已重置战斗状态并解除非回廊临险锁。',
      );
      render();
      return;
    }
    if (act === 'task-set') {
      const stVal = el.getAttribute('data-st') || '已完成';
      writeLatestStat(d => {
        if (!d['任务'] || !d['任务'][k]) return false;
        d['任务'][k]['状态'] = stVal;
        return true;
      }, '委托「' + k + '」标记为' + stVal);
      return;
    }
    if (act === 'track-wa-task') {
      const tt = el.getAttribute('data-title') || '';
      if (!tt) return;
      setWaStar(tt, {
        title: tt,
        dist: el.getAttribute('data-dist') || '',
        clue: el.getAttribute('data-clue') || '',
        kind: el.getAttribute('data-src') || '世界活化'
      }, true);
      render();
      return;
    }
    if (act === 'wa-act-task' || act === 'chain-trace-task') {
      const tt = el.getAttribute('data-title') || '';
      if (tt) {
        setWaStar(tt, {
          title: tt,
          dist: el.getAttribute('data-dist') || '',
          clue: el.getAttribute('data-clue') || '',
          kind: el.getAttribute('data-src') || (act === 'chain-trace-task' ? '因果链' : '世界活化·介入')
        }, false);
      }
      fillInput(el.getAttribute('data-tag'), el.getAttribute('data-key'));
      state.open = false;
      render();
      return;
    }
    if (act === 'emit-receipt') { fillInput('【营地整备回执：' + state.sessionOps.join('；') + '】', '营地整备回执'); state.open = false; render(); return; }
    if (act === 'use-item') { applyUse(k, state.bagTargets[k] || '主角'); return; }
    if (act === 'invite') { inviteFromRoster(k); return; }
    if (act === 'enroll') {
      if (state.enrollPend !== k) { state.enrollPend = k; render(); return; }
      state.enrollPend = '';
      enrollNpcToWorldbook(k, sd);
      return;
    }
    if (act === 'apply-move-insc') {
      const selEl = doc.getElementById('njAscMoveSel'), tagEl = doc.getElementById('njAscTagSel'), custEl = doc.getElementById('njAscCustomTag'), noteEl = doc.getElementById('njAscFuseNote');
      const mvIdx = selEl ? Number(selEl.value) : (state.ascSelMoveIdx || 0);
      const customRaw = (custEl && custEl.value.trim()) ? custEl.value.trim() : '';
      const baseTag = (customRaw || (tagEl && tagEl.value) || state.ascSelTag || '减负').replace(/[【】]/g, '');
      const isFuseMode = !customRaw && ((tagEl && tagEl.value) === '融技' || state.ascSelTag === '融技');
      let finalTag = baseTag;
      let fusePrompt = '';
      let fuseDedupe = '';
      if (isFuseMode) {
        const roster = collectCampSkillRoster(sd);
        const huNow = (sd['队伍'] || {})['主角'] || {};
        const nonEmptyNow = [];
        (Array.isArray(huNow['招式']) ? huNow['招式'] : []).forEach((m, i) => {
          const s = typeof m === 'string' ? m.trim() : formatRawSkillVal(m);
          if (s && s.indexOf('【空槽') < 0) nonEmptyNow.push(i);
        });
        const realPrimaryIdx = nonEmptyNow[mvIdx];
        const primaryFid = realPrimaryIdx != null ? ('主角::move:' + realPrimaryIdx) : '';
        const heroEntry = roster.byChar['主角'] || { displayName: '主角', skills: [] };
        const primarySkill = heroEntry.skills.find(s => s.key === ('move:' + realPrimaryIdx)) || null;
        const pickedExtras = [];
        const seen = new Set(primaryFid ? [primaryFid] : []);
        (Array.isArray(state.ascFuseKeys) ? state.ascFuseKeys : []).forEach(fid => {
          if (!fid || seen.has(fid)) return;
          const sep = fid.indexOf('::');
          if (sep < 0) return;
          const ck = fid.slice(0, sep), sk = fid.slice(sep + 2);
          const co = roster.byChar[ck];
          const so = co && co.skills.find(x => x.key === sk);
          if (so) { seen.add(fid); pickedExtras.push(so); }
        });
        if (!primarySkill || (1 + pickedExtras.length) < 2) {
          showSubMsg('请勾选至少 2 个融技技能', '「融技」模式需明确指定要融合哪些技能：主承载体已默认包含，请在下方清单再勾选至少 1 个技能后点击「融技铭刻(-1)」。');
          return;
        }
        const nameList = [primarySkill.name].concat(pickedExtras.map(s => (s.charKey === '主角' ? s.name : (s.charDisplay + '·' + s.name))));
        const shortNames = nameList.map(nm => String(nm || '').replace(/[【】()（）]/g, '')).join('+');
        finalTag = '融技(' + (shortNames.length > 44 ? (shortNames.slice(0, 44) + '…') : shortNames) + ')';
        const fuseNote = String((noteEl ? noteEl.value : state.ascFuseNote) || '').trim();
        fusePrompt = buildAiSkillFixPrompt({
          mode: '融技',
          charKey: '主角',
          charDisplay: heroEntry.displayName,
          primarySkill,
          extraSkills: pickedExtras,
          reqText: (fuseNote ? (fuseNote + '（已于大本营破阶铭刻台消耗 1 点升格完成融技铭刻）') : '已于大本营破阶铭刻台消耗 1 点升格启动破阶融技，请将上述勾选技能有机融合为主招升级版或新复合招式，兼顾原特色与平衡性。')
        });
        fuseDedupe = 'AI修正技能·融技·' + heroEntry.displayName + '·' + primarySkill.name;
      }
      writeLatestStat(d => {
        const h0 = d['主角'] || {}, hu0 = (d['队伍'] || {})['主角'] || {};
        const pts = Math.max(0, Number(un(h0['待分配升格'], 0)) || 0);
        if (pts <= 0 || !Array.isArray(hu0['招式'])) return false;
        const nonEmptyIdxs = [];
        hu0['招式'].forEach((m, i) => { if (String(m || '').trim() && String(m).indexOf('【空槽') < 0) nonEmptyIdxs.push(i); });
        const realIdx = nonEmptyIdxs[mvIdx];
        if (realIdx == null) return false;
        const oldStr = String(hu0['招式'][realIdx]);
        if (/【铭刻[:：]([^】]+)】/.test(oldStr)) {
          hu0['招式'][realIdx] = oldStr.replace(/【铭刻[:：]([^】]+)】/, (_, g1) => '【铭刻:' + g1.trim() + '；' + finalTag + '】');
        } else {
          hu0['招式'][realIdx] = oldStr + ' | 【铭刻:' + finalTag + '】';
        }
        h0['待分配升格'] = pts - 1;
        return true;
      }, '破阶铭刻招式：' + finalTag).then(ok => {
        if (ok && isFuseMode && fusePrompt) {
          fillInput(fusePrompt, fuseDedupe);
          state.ascFuseKeys = [];
          state.ascFuseNote = '';
          try {
            if (P.toastr && typeof P.toastr.success === 'function') P.toastr.success('已完成融技铭刻，并将多招融合指令填入聊天输入框');
          } catch (err) {}
          render();
        }
      });
      return;
    }
    if (act === 'upgrade-acq-trait') {
      const tIdx = Number(k);
      const stepMap = { 'Ⅰ': 'Ⅱ', 'Ⅱ': 'Ⅲ', 'Ⅲ': 'Ⅳ', 'Ⅳ': 'Ⅴ' };
      writeLatestStat(d => {
        const h0 = d['主角'] || {}, tObj = h0['专长与特质'], hu0 = (d['队伍'] || {})['主角'] || {};
        const pts = Math.max(0, Number(un(h0['待分配升格'], 0)) || 0);
        if (pts <= 0 || !tObj || !Array.isArray(tObj['后天特质']) || !tObj['后天特质'][tIdx]) return false;
        const oldVal = String(tObj['后天特质'][tIdx]);
        const m = /^\[([ⅠⅡⅢⅣ])\]/.exec(oldVal);
        if (!m || !stepMap[m[1]]) return false;
        const nextVal = oldVal.replace(/^\[[ⅠⅡⅢⅣ]\]/, '[' + stepMap[m[1]] + ']');
        tObj['后天特质'][tIdx] = nextVal;
        if (Array.isArray(hu0['特质'])) {
          const ti = hu0['特质'].indexOf(oldVal);
          if (ti >= 0) hu0['特质'][ti] = nextVal;
        }
        h0['待分配升格'] = pts - 1;
        return true;
      }, '后天特质升阶');
      return;
    }
    if (act === 'seal-move-slot') {
      writeLatestStat(d => {
        const h0 = d['主角'] || {};
        const rMap = { '一': 1, '二': 2, '三': 3, '四': 4, '五': 5, '六': 6, '七': 7, '八': 8, '九': 9, '十': 10 };
        const rm = /^([一二三四五六七八九十])阶/.exec(String(un(h0['阶位'], '三阶·锐锋')));
        const maxSeal = Math.max(0, (rm ? (rMap[rm[1]] || 3) : 3) - 2);
        const curSeal = Math.max(0, Number(un(h0['封印招式槽数'], 0)) || 0);
        if (curSeal >= maxSeal) return false;
        h0['封印招式槽数'] = curSeal + 1;
        if (!h0['成长架构'] || h0['成长架构'] === 'standard') h0['成长架构'] = 'focus';
        h0['待分配升格'] = Math.max(0, Number(un(h0['待分配升格'], 0)) || 0) + 1;
        return true;
      }, '极意流封印招式槽(+1升格)');
      return;
    }
    if (act === 'apply-move-graft') {
      const srcEl = doc.getElementById('njGraftSrcSel'), dstEl = doc.getElementById('njGraftDstSel'), noteEl = doc.getElementById('njGraftNote');
      const srcVal = srcEl ? String(srcEl.value || '').trim() : '';
      const dstIdx = dstEl ? Number(dstEl.value) : 0;
      const noteVal = (noteEl ? String(noteEl.value || '').trim() : '').replace(/[【】()（）]/g, '');
      if (!srcVal) return;
      const graftTag = srcVal + (noteVal ? ('(' + noteVal + ')') : '');
      writeLatestStat(d => {
        const hu0 = (d['队伍'] || {})['主角'] || {};
        if (!Array.isArray(hu0['招式'])) return false;
        const nonEmptyIdxs = [];
        hu0['招式'].forEach((m, i) => { if (String(m || '').trim() && String(m).indexOf('【空槽') < 0) nonEmptyIdxs.push(i); });
        const realIdx = nonEmptyIdxs[dstIdx];
        if (realIdx == null) return false;
        const oldStr = String(hu0['招式'][realIdx]);
        if (/【嫁接[:：][^】]+】/.test(oldStr)) {
          hu0['招式'][realIdx] = oldStr.replace(/【嫁接[:：][^】]+】/, '【嫁接:' + graftTag + '】');
        } else {
          hu0['招式'][realIdx] = oldStr + ' | 【嫁接:' + graftTag + '】';
        }
        return true;
      }, '羁绊嫁接招式：' + graftTag);
      return;
    }
    if (act === 'toggle-team') {
      writeLatestStat(d => {
        const tm = d['队伍'] || {}, u = tm[k]; if (!u) return false;
        const cnt = Object.keys(tm).filter(x => x !== '主角' && un(tm[x]['在队'], true) !== false).length;
        if (un(u['在队'], true) === false && cnt >= 3) { showSubMsg('主队满员', '出战主队最多同时上场 3 位同伴，请先切一位待命。'); return false; }
        u['在队'] = un(u['在队'], true) === false;
        return true;
      }, '切换小队位置：' + k);
      return;
    }
    if (act === 'toggle-outsource') {
      writeLatestStat(d => {
        const tm = d['队伍'] || {}, u = tm[k]; if (!u) return false;
        const cnt = Object.keys(tm).filter(x => x !== '主角' && un(tm[x]['后勤外包'], false) === true).length;
        if (!un(u['后勤外包'], false) && cnt >= 2) { showSubMsg('外包上限', '离队后勤外包同时最多指派 2 位同行者。'); return false; }
        u['后勤外包'] = !un(u['后勤外包'], false);
        if (u['后勤外包']) u['在队'] = false;
        if (u['后勤外包'] && !un(u['职业'], '') && rosterJob(k)) u['职业'] = fmtJob(rosterJob(k), un(u['阶位'], ''));
        return true;
      }, '切换后勤外包：' + k);
      return;
    }
    if (act === 'clear-prep') {
      writeLatestStat(d => {
        if (!d['主角职业系统'] || !d['主角职业系统']['生活职业']) return false;
        d['主角职业系统']['生活职业']['当前战前整备'] = '无';
        return true;
      }, '清空战前整备');
      return;
    }
    if (act === 'save-stash') {
      const inp = doc.getElementById('njStashInp');
      const val = inp ? String(inp.value || '').trim() : '';
      writeLatestStat(d => {
        if (!d['主角职业系统'] || !d['主角职业系统']['生活职业']) return false;
        d['主角职业系统']['生活职业']['战前私货'] = val;
        return true;
      }, val ? ('装入战前私货：' + val) : '清空战前私货');
      return;
    }
    if (act === 'save-sublife') {
      const inp = doc.getElementById('njSubLifeInp');
      const val = inp ? String(inp.value || '').trim() : '';
      writeLatestStat(d => {
        if (!d['主角职业系统'] || !d['主角职业系统']['生活职业']) return false;
        d['主角职业系统']['生活职业']['副生计方向'] = val;
        return true;
      }, val ? ('设定副生计方向：' + val) : '清空副生计方向');
      return;
    }
    if (act === 'toggle-skill-slot') {
      writeLatestStat(d => {
        const safeHub = isInSafeHub(d);
        if (!safeHub) { showSubMsg('仅限安全据点调整', '战斗中或野外不可临阵更换战技，请返回安全据点后调整。'); return false; }
        const cj = d['主角职业系统']['战斗职业'], arr = cj['已装配战技'] || (cj['已装配战技'] = []), libArr = cj['战技库'] || (cj['战技库'] = []);
        arr.forEach(s => { if (s && libArr.indexOf(s) < 0) libArr.push(s); });
        const idx = arr.indexOf(k), cap = Number(un(cj['槽位上限'], 1)) || 1;
        if (idx >= 0) { if (arr.length <= 1) return false; arr.splice(idx, 1); }
        else { if (arr.length >= cap) { showSubMsg('槽位已满', '已达当前职阶槽位上限（' + cap + ' 槽），请先卸下 1 项。'); return false; } arr.push(k); }
        return true;
      }, '调整战技槽位');
      return;
    }
    if (act === 'equip-item') {
      const tg = state.bagTargets[k] || '主角';
      writeLatestStat(d => {
        const b = d['背包'] || {}, me = b[k]; if (!me) return false;
        if (String(un(me['效果'], '')).indexOf('绑定本命武装；') === 0) {
          showSubMsg('绑定武装受限', '绑定本命武装归原持有者专属，不可转穿他人。');
          return false;
        }
        // 5槽位穿脱（主武1 + 防具1 + 饰品3），自动替换时跳过绑定本命武装
        const normSlot = s => { const x = String(s || '').trim(); return (x === '武器' || x === '主武') ? '主武' : (x === '防具' ? '防具' : '饰品'); };
        const slot = normSlot(un(me['部位'], '饰品'));
        const cap = slot === '饰品' ? 3 : 1;
        const same = Object.keys(b).filter(n => n !== k && b[n] && un(b[n]['类别'], '') === '装备' && un(b[n]['装备者'], '') === tg && normSlot(un(b[n]['部位'], '饰品')) === slot);
        if (same.length >= cap) {
          const replaceable = same.filter(n => String(un(b[n]['效果'], '')).indexOf('绑定本命武装；') !== 0);
          const needFree = same.length - cap + 1;
          if (replaceable.length < needFree) {
            showSubMsg('槽位已由本命武装占据', tg + ' 的「' + slot + '」槽位已装备绑定本命武装，无法顶替。');
            return false;
          }
          replaceable.slice(0, needFree).forEach(n => { b[n]['装备者'] = ''; });
        }
        me['装备者'] = tg; return true;
      }, '穿戴【' + k + '】→' + tg);
      return;
    }
    if (act === 'unequip-item') {
      writeLatestStat(d => {
        if (!d['背包'] || !d['背包'][k]) return false;
        if (String(un(d['背包'][k]['效果'], '')).indexOf('绑定本命武装；') === 0) {
          showSubMsg('绑定武装受限', '绑定本命武装归本人保底专属，不可卸下。');
          return false;
        }
        d['背包'][k]['装备者'] = ''; return true;
      }, '卸下【' + k + '】');
      return;
    }
    if (act === 'drop-item') {
      const need = Number(el.getAttribute('data-need') || 2), ds = state.dropPend.indexOf(k + '|') === 0 ? Number(state.dropPend.split('|')[1]) : 0;
      if (ds + 1 < need) { state.dropPend = k + '|' + (ds + 1); render(); return; }
      state.dropPend = '';
      writeLatestStat(d => {
        const b = d['背包'] || {}, me = b[k]; if (!me) return false;
        if (String(un(me['效果'], '')).indexOf('绑定本命武装；') === 0) return false;
        if (Number(un(me['数量'], 1)) > 1) me['数量'] = Number(un(me['数量'], 1)) - 1; else delete b[k];
        return true;
      }, '丢弃【' + k + '】');
      return;
    }
    if (act === 'claim-order') {
      const oi = Number(k);
      const ords = Array.isArray(sd['工坊订单']) ? sd['工坊订单'] : [];
      const txt = ords[oi];
      if (!txt) return;
      fillInput('【工坊取货·前往对应工坊结清尾款并领取/完结订单：' + String(txt).trim() + '】', '工坊取货_' + oi);
      state.open = false;
      render();
      return;
    }
    if (act === 'set-isolate') {
      const on = k === '1';
      writeLatestStat(d => { d['世界']['世界观隔离'] = on; return true; }, on ? '已开启世界观隔离（独立世界）' : '已关闭世界观隔离（主世界互通）');
      return;
    }
    if (act === 'set-pace') {
      writeLatestStat(d => {
        if (!d['世界'] || typeof d['世界'] !== 'object') d['世界'] = {};
        d['世界']['节奏档位'] = k;
        return true;
      }, '').then(ok => {
        showPaceToast(ok ? ('已后台切至【' + k + '】，下轮生效') : '当前环境未就绪，暂无法写入节奏变量');
      });
      return;
    }
    if (act === 'cal-add') {
      const dtEl = doc.getElementById('njCalDateInp');
      const tiEl = doc.getElementById('njCalTitleInp');
      const ntEl = doc.getElementById('njCalNoteInp');
      const distEl = doc.getElementById('njCalDistInp');
      const repEl = doc.getElementById('njCalRepeatSel');
      const winEl = doc.getElementById('njCalWinInp');
      const title = tiEl ? String(tiEl.value || '').trim() : '';
      if (!title) { showSubMsg('请填写日程标题', '日程标题不能为空，日期与备注可留空或按当前历法填写。'); return; }
      const dt = dtEl ? String(dtEl.value || '').trim() : '';
      const note = ntEl ? String(ntEl.value || '').trim() : '';
      const customDist = distEl ? String(distEl.value || '').trim() : '';
      const rep = repEl ? String(repEl.value || '').trim() : '';
      const rawWin = winEl && String(winEl.value || '').trim() !== '' ? Number(winEl.value) : null;
      writeLatestStat(d => {
        if (!d['记录'] || typeof d['记录'] !== 'object' || Array.isArray(d['记录'])) d['记录'] = {};
        if (!Array.isArray(d['记录']['日程'])) d['记录']['日程'] = [];
        const curD = customDist || String(un((d['世界'] || {})['当前大区'], '') || '').trim();
        const item = { 日期: dt, 标题: title, 大区: curD, 状态: '待办', 备注: note };
        if (rep) item['周期'] = rep;
        if (rawWin !== null && isFinite(rawWin)) item['预警天数'] = Math.max(0, Math.min(30, Math.floor(rawWin)));
        d['记录']['日程'].push(item);
        if (d['记录']['日程'].length > 30) d['记录']['日程'] = d['记录']['日程'].slice(-30);
        return true;
      }, '新增日程「' + title + '」');
      notifyCalUpdated();
      return;
    }
    if (act === 'cal-del') {
      const idx = Number(k);
      writeLatestStat(d => {
        if (!d['记录'] || !Array.isArray(d['记录']['日程']) || !d['记录']['日程'][idx]) return false;
        d['记录']['日程'].splice(idx, 1);
        return true;
      }, '删除日程');
      notifyCalUpdated();
      return;
    }
    if (act === 'launch-game') {
      const lApi = P.ChordHost && P.ChordHost.launcher;
      if (lApi && typeof lApi.open === 'function') {
        state.open = false;
        render();
        lApi.open(k);
      }
      return;
    }
    const pSecWrap = el.closest ? el.closest('[data-nj-plugin-sec]') : null;
    if (pSecWrap) {
      const pId = pSecWrap.getAttribute('data-nj-plugin-sec');
      const pTab = pSecWrap.getAttribute('data-nj-plugin-tab');
      const sec = CAMP_SECTIONS.find(s => s.id === pId && s.tab === pTab);
      if (sec && typeof sec.onAction === 'function') {
        try { sec.onAction(act, el, { sd, fillInput, writeLatestStat, render, openCamp }); } catch (e) {}
      }
    }
  }

  function onDocChange(e) {
    if (!state.open && !subOpen) return;
    const t = e && e.target;
    if (t && t.getAttribute && t.getAttribute('data-nj-file') === 'hero-avatar') {
      const f = t.files && t.files[0];
      if (f) {
        compressHeroAvatar(f, (out, errMsg) => {
          if (out) {
            const ok = saveHeroAvatar(out);
            if (!ok) showSubMsg('浏览器缓存受限', '当前环境禁止写入 localStorage 或体积超限，头像未能持久保存。');
          } else {
            showSubMsg('头像处理失败', errMsg || '无法解析该图片文件，请更换常见 JPG/PNG/WebP 图片重试。');
          }
        });
      }
      try { t.value = ''; } catch (err) {}
      return;
    }
    if (t && t.getAttribute && t.getAttribute('data-nj-file') === 'import-avatars') {
      const f2 = t.files && t.files[0];
      if (f2) {
        if (typeof f2.size === 'number' && f2.size > AVATAR_MAX_FILE_BYTES) {
          notifyExportFeedback('导入失败：JSON 文件超过 10MB 上限。', true);
        } else {
          const ReaderCtor = (P && typeof P.FileReader === 'function') ? P.FileReader : (typeof FileReader === 'function' ? FileReader : null);
          if (ReaderCtor) {
            const rd = new ReaderCtor();
            rd.onload = ev => importAvatarsFromJsonText(ev && ev.target ? ev.target.result : '');
            rd.onerror = () => notifyExportFeedback('读取 JSON 文件失败，请重试。', true);
            rd.readAsText(f2, 'utf-8');
          }
        }
      }
      try { t.value = ''; } catch (err) {}
      return;
    }
    const ascMoveSel = t && t.closest ? t.closest('[data-nj-asc-move]') : null;
    if (ascMoveSel) {
      state.ascSelMoveIdx = Number(ascMoveSel.value) || 0;
      if (state.ascSelTag === '融技') render();
      return;
    }
    const ascSel = t && t.closest ? t.closest('[data-nj-asc-sel]') : null;
    if (ascSel) { syncAscTagPreview(ascSel.value); return; }
    const ascFuseChk = t && t.closest ? t.closest('[data-nj-asc-fuse]') : null;
    if (ascFuseChk) {
      const fid = ascFuseChk.getAttribute('data-nj-asc-fuse') || '';
      const arr = Array.isArray(state.ascFuseKeys) ? state.ascFuseKeys.slice() : [];
      const idx = arr.indexOf(fid);
      if (ascFuseChk.checked) { if (fid && idx < 0) arr.push(fid); }
      else if (idx >= 0) arr.splice(idx, 1);
      state.ascFuseKeys = arr;
      render();
      return;
    }
    const mskCharSel = t && t.closest ? t.closest('[data-nj-msk-char]') : null;
    if (mskCharSel) {
      state.manualSkillChar = mskCharSel.value || '主角';
      state.manualSkillTarget = '__SELF__';
      state.manualTplDraft = null;
      state.manualTplDelConfirm = false;
      state.manualSkillIdx = -1;
      state.manualSkillMsg = '';
      state.manualSkillDelConfirm = false;
      loadManualSkillDraft(readLatestStat() || {});
      render();
      return;
    }
    const mskTargetSel = t && t.closest ? t.closest('[data-nj-msk-target]') : null;
    if (mskTargetSel) {
      const nextTgt = mskTargetSel.value || '__SELF__';
      state.manualSkillTarget = nextTgt;
      state.manualTplDraft = null;
      state.manualTplDelConfirm = false;
      state.manualSkillIdx = -1;
      state.manualSkillMode = nextTgt === '__NEW_TPL__' ? 'add' : 'edit';
      state.manualSkillMsg = '';
      state.manualSkillDelConfirm = false;
      loadManualSkillDraft(readLatestStat() || {});
      render();
      return;
    }
    const mskTplField = t && t.closest ? t.closest('[data-nj-msk-tpl]') : null;
    if (mskTplField) {
      const fKey = mskTplField.getAttribute('data-nj-msk-tpl');
      if (fKey) {
        if (!state.manualTplDraft) state.manualTplDraft = createDefaultTplDraft('无相');
        state.manualTplDraft[fKey] = String(mskTplField.value || '');
        if (fKey === 'name') {
          const pathEl = doc.getElementById('njMskPreviewPath');
          if (pathEl) {
            const charK = state.manualSkillChar || '主角';
            const nVal = String(state.manualTplDraft.name || '').trim() || '未命名模板';
            const idxPart = (state.manualSkillMode === 'edit' && state.manualSkillIdx >= 0) ? ('[' + state.manualSkillIdx + ']') : '[新增]';
            pathEl.textContent = 'stat_data.队伍.' + charK + '.召唤物配置.' + nVal + '.招式' + idxPart;
          }
        }
      }
      return;
    }
    const mskIdxSel = t && t.closest ? t.closest('[data-nj-msk-idx]') : null;
    if (mskIdxSel) {
      const val = mskIdxSel.value;
      state.manualSkillMsg = '';
      state.manualSkillDelConfirm = false;
      if (val === '__ADD__') {
        state.manualSkillMode = 'add';
        state.manualSkillIdx = -1;
      } else {
        state.manualSkillMode = 'edit';
        const parsedIdx = parseInt(val, 10);
        state.manualSkillIdx = isNaN(parsedIdx) ? 0 : parsedIdx;
      }
      loadManualSkillDraft(readLatestStat() || {});
      render();
      return;
    }
    const mskFieldEl = t && t.closest ? t.closest('[data-nj-msk-field]') : null;
    if (mskFieldEl && state.manualSkillDraft) {
      const fKey = mskFieldEl.getAttribute('data-nj-msk-field');
      if (fKey) {
        state.manualSkillDraft[fKey] = String(mskFieldEl.value || '');
        updateManualPreviewDom();
      }
      return;
    }
    const mskSubFieldEl = t && t.closest ? t.closest('[data-nj-msk-sub-field]') : null;
    if (mskSubFieldEl && state.manualSkillDraft && Array.isArray(state.manualSkillDraft.subSkills)) {
      const sIdx = parseInt(mskSubFieldEl.getAttribute('data-nj-msk-sub-idx'), 10);
      const sKey = mskSubFieldEl.getAttribute('data-nj-msk-sub-field');
      if (!isNaN(sIdx) && sKey && state.manualSkillDraft.subSkills[sIdx]) {
        state.manualSkillDraft.subSkills[sIdx][sKey] = String(mskSubFieldEl.value || '');
        updateManualPreviewDom();
      }
      return;
    }
    const skCharSel = t && t.closest ? t.closest('[data-nj-skfix-char]') : null;
    if (skCharSel) {
      state.skillFixChar = skCharSel.value || '';
      state.skillFixKey = '';
      state.skillFixMsg = '';
      render();
      return;
    }
    const skSel = t && t.closest ? t.closest('[data-nj-skfix-skill]') : null;
    if (skSel) {
      state.skillFixKey = skSel.value || '';
      state.skillFixMsg = '';
      const primFid = (state.skillFixChar || '主角') + '::' + state.skillFixKey;
      if (Array.isArray(state.skillFixExtraKeys)) state.skillFixExtraKeys = state.skillFixExtraKeys.filter(x => x !== primFid);
      render();
      return;
    }
    const skExtraChk = t && t.closest ? t.closest('[data-nj-skfix-extra]') : null;
    if (skExtraChk) {
      const fid = skExtraChk.getAttribute('data-nj-skfix-extra') || '';
      const arr = Array.isArray(state.skillFixExtraKeys) ? state.skillFixExtraKeys.slice() : [];
      const idx = arr.indexOf(fid);
      if (skExtraChk.checked) { if (fid && idx < 0) arr.push(fid); }
      else if (idx >= 0) arr.splice(idx, 1);
      state.skillFixExtraKeys = arr;
      state.skillFixMsg = '';
      render();
      return;
    }
    const expCatChk = t && t.closest ? t.closest('[data-nj-exp-cat]') : null;
    if (expCatChk) {
      const cid = expCatChk.getAttribute('data-nj-exp-cat') || '';
      if (cid) {
        if (!state.exportCats || typeof state.exportCats !== 'object') state.exportCats = {};
        state.exportCats[cid] = Boolean(expCatChk.checked);
        state.exportMsg = '';
        render();
      }
      return;
    }
    const expScopeSel = t && t.closest ? t.closest('[data-nj-exp-scope]') : null;
    if (expScopeSel) {
      state.exportSkillScope = expScopeSel.value || '__ALL__';
      state.exportMsg = '';
      render();
      return;
    }
    const sel = t && t.closest ? t.closest('select[data-nj-tg]') : null;
    if (sel) state.bagTargets[sel.getAttribute('data-nj-tg')] = sel.value;
  }
  function onDocInput(e) {
    if (!state.open && !subOpen) return;
    const t = e && e.target;
    if (!t || !t.getAttribute) return;
    const ik = t.getAttribute('data-nj-input');
    if (ik === 'roster-search') { state.rosterQuery = String(t.value || ''); state.rosterPage = 1; onRefresh(); return; }
    if (ik === 'skill-fix-req') { state.skillFixReq = String(t.value || ''); return; }
    if (ik === 'asc-fuse-note') { state.ascFuseNote = String(t.value || ''); return; }
    const mtf = t.getAttribute('data-nj-msk-tpl');
    if (mtf) {
      if (!state.manualTplDraft) state.manualTplDraft = createDefaultTplDraft('无相');
      state.manualTplDraft[mtf] = String(t.value || '');
      if (mtf === 'name') {
        const pathEl = doc.getElementById('njMskPreviewPath');
        if (pathEl) {
          const charK = state.manualSkillChar || '主角';
          const nVal = String(state.manualTplDraft.name || '').trim() || '未命名模板';
          const idxPart = (state.manualSkillMode === 'edit' && state.manualSkillIdx >= 0) ? ('[' + state.manualSkillIdx + ']') : '[新增]';
          pathEl.textContent = 'stat_data.队伍.' + charK + '.召唤物配置.' + nVal + '.招式' + idxPart;
        }
      }
      return;
    }
    const mf = t.getAttribute('data-nj-msk-field');
    if (mf && state.manualSkillDraft) {
      state.manualSkillDraft[mf] = String(t.value || '');
      updateManualPreviewDom();
      return;
    }
    const msf = t.getAttribute('data-nj-msk-sub-field');
    if (msf && state.manualSkillDraft && Array.isArray(state.manualSkillDraft.subSkills)) {
      const sIdx = parseInt(t.getAttribute('data-nj-msk-sub-idx'), 10);
      if (!isNaN(sIdx) && state.manualSkillDraft.subSkills[sIdx]) {
        state.manualSkillDraft.subSkills[sIdx][msf] = String(t.value || '');
        updateManualPreviewDom();
      }
      return;
    }
  }
  function onDocMouseOver(e) {
    if (!state.open && !subOpen) return;
    const inscPill = e.target && e.target.closest ? e.target.closest('[data-nj-insc-tag]') : null;
    if (inscPill) {
      const tag = inscPill.getAttribute('data-nj-insc-tag');
      const tipEl = doc.getElementById('njAscTagTip');
      if (tipEl && INSC_GLOSSARY[tag]) tipEl.textContent = INSC_GLOSSARY[tag];
    }
  }
  function onHeroAvatarUpdated() {
    if (_campCleaned) return;
    if (P && P.__njBattleOpen) {
      _dirtyCampRefreshDuringBattle = true;
      return;
    }
    if (state.open) onRefresh();
  }
  function onOpenEvent(ev) { openCamp(ev && ev.detail ? ev.detail.tab : 'camp', ev && ev.detail ? ev.detail.focusId : ''); }
  function onRefresh() {
    if (_campCleaned) return;
    if (P && P.__njBattleOpen) {
      _dirtyCampRefreshDuringBattle = true;
      return;
    }
    if (!state.open) return;
    if (_refreshTimer) clearTimeout(_refreshTimer);
    _refreshTimer = setTimeout(() => {
      _refreshTimer = null;
      if (_campCleaned) return;
      if (P && P.__njBattleOpen) {
        _dirtyCampRefreshDuringBattle = true;
        return;
      }
      if (state.open) render();
    }, 120);
  }
  function onCampBattleOverlayChanged(ev) {
    if (_campCleaned) return;
    const det = (ev && ev.detail) || ev || {};
    const open = Boolean(det.open || det.active || (P && P.__njBattleOpen));
    if (open) {
      if (state.open || subOpen || state.exportOpen) {
        state.open = false;
        subOpen = false;
        state.settingsOpen = false;
        state.exportOpen = false;
        const ov = doc.getElementById(OVERLAY_ID);
        if (ov) ov.classList.add('nj-hidden');
        const sm = doc.getElementById(SUBMODAL_ID);
        if (sm) sm.classList.add('nj-hidden');
      }
      return;
    }
    if (!open) {
      if (_dirtyCampVpDuringBattle) {
        _dirtyCampVpDuringBattle = false;
        syncAllCampViewports();
      }
      if (_dirtyCampRefreshDuringBattle) {
        _dirtyCampRefreshDuringBattle = false;
        onRefresh();
      }
    }
  }

  const campApi = { registerDistrict, registerMapDistrict, unregisterMapDistrict, registerDistrictTiers, registerSection, unregisterSection, registerSetting, unregisterSetting, listSettings, openCamp, fillInput };
  let _attachedHostObj = null;
  let _hostPendingCb = null;
  try {
    P.__njRegisterMapDistrict = registerMapDistrict;
    P.__njUnregisterMapDistrict = unregisterMapDistrict;
    const attachCampToHost = (hObj) => {
      if (!hObj || typeof hObj !== 'object') return false;
      _attachedHostObj = hObj;
      const pending = Array.isArray(hObj._pendingCamp) ? hObj._pendingCamp.splice(0) : [];
      const pendingSettings = Array.isArray(hObj._pendingCampSettings) ? hObj._pendingCampSettings.splice(0) : [];
      hObj.camp = campApi;
      pending.forEach(item => {
        try {
          const fn = campApi[item[0]];
          if (typeof fn === 'function') fn.apply(null, item[1] || []);
        } catch (e) {}
      });
      pendingSettings.forEach(item => {
        try {
          if (Array.isArray(item) && item[0] === 'registerSetting') registerSetting.apply(null, item[1] || []);
          else if (item && typeof item === 'object') registerSetting(item);
        } catch (e) {}
      });
      const pendingWa = Array.isArray(hObj._pendingWorldAlive) ? hObj._pendingWorldAlive.splice(0) : [];
      hObj.worldAlive = WorldAliveCore;
      pendingWa.forEach(item => {
        try {
          const fn = WorldAliveCore[item[0]];
          if (typeof fn === 'function') fn.apply(null, item[1] || []);
        } catch (e) {}
      });
      try { ensureCampGmPresets(); } catch (e) {}
      return true;
    };
    const hObj = (P.ChordHost && typeof P.ChordHost === 'object') ? P.ChordHost : HOST;
    attachCampToHost(hObj);
    if (!hObj || !hObj.ready) {
      P.__njHostPending = Array.isArray(P.__njHostPending) ? P.__njHostPending : [];
      _hostPendingCb = function onCampHostPending(h) {
        if (_campCleaned) return;
        if (h && h !== _attachedHostObj) attachCampToHost(h);
        else if (h) { try { ensureCampGmPresets(); } catch (e) {} }
        try { bindCampHostBattleEvents(h || P.ChordHost); } catch (e) {}
      };
      P.__njHostPending.push(_hostPendingCb);
    }
  } catch (e) {}

  doc.addEventListener('click', onDocClick);
  doc.addEventListener('change', onDocChange);
  doc.addEventListener('input', onDocInput);
  doc.addEventListener('mouseover', onDocMouseOver);
  function onCampStatUpdated(ev) {
    if (_campCleaned) return;
    if (P && P.__njBattleOpen) {
      _dirtyCampRefreshDuringBattle = true;
      return;
    }
    const d = ev && ev.detail && typeof ev.detail === 'object' ? ev.detail : null;
    if (state.open) {
      if (d && !d.silent) {
        const note = String(d.notice || d.toast || (d.autoPaceTo ? ('节奏已自适应切至【' + d.autoPaceTo + '】') : '') || '').trim();
        if (note) showPaceToast(note);
      }
      onRefresh();
    }
  }
  try { P.addEventListener('nj:stat-updated', onCampStatUpdated); } catch (e) {}
  try { P.addEventListener('tc:stat-updated', onCampStatUpdated); } catch (e) {}
  try { P.addEventListener('nj:refresh', onCampStatUpdated); } catch (e) {}
  P.addEventListener('nj:open-camp', onOpenEvent);
  P.addEventListener('nj:hero-avatar-updated', onHeroAvatarUpdated);
  if (window !== P) window.addEventListener('nj:hero-avatar-updated', onHeroAvatarUpdated);
  P.addEventListener('nj:npc-avatar-updated', onHeroAvatarUpdated);
  if (window !== P) window.addEventListener('nj:npc-avatar-updated', onHeroAvatarUpdated);
  function onDiffBaseUpdated(ev) {
    if (_campCleaned) return;
    const nextUrl = (ev && ev.detail && typeof ev.detail.url === 'string') ? ev.detail.url : '';
    const inp = doc.getElementById('nj-camp-diff-base-inp');
    if (inp && doc.activeElement !== inp) inp.value = nextUrl;
    if (state.open) render();
  }
  P.addEventListener('nj:diff-base-updated', onDiffBaseUpdated);
  if (window !== P) window.addEventListener('nj:diff-base-updated', onDiffBaseUpdated);
  P.addEventListener('nj:open-npc-avatar-modal', onOpenNpcAvatarEvent);
  if (window !== P) window.addEventListener('nj:open-npc-avatar-modal', onOpenNpcAvatarEvent);
  doc.addEventListener('keydown', onNpcAvKeyDown);
  P.addEventListener('nj:battle-overlay-changed', onCampBattleOverlayChanged);
  P.addEventListener('nj:battle-active', onCampBattleOverlayChanged);
  let _unsubCampBattleActiveBus = null;
  let _unsubCampBattleStateBus = null;
  function bindCampHostBattleEvents(h) {
    try {
      if (!h || !h.events || typeof h.events.on !== 'function') return;
      if (!_unsubCampBattleActiveBus) _unsubCampBattleActiveBus = h.events.on('battle:active', onCampBattleOverlayChanged);
      if (!_unsubCampBattleStateBus) _unsubCampBattleStateBus = h.events.on('battle:state-changed', onCampStatUpdated);
    } catch (e) {}
  }
  bindCampHostBattleEvents(P.ChordHost);
  P.addEventListener('resize', syncAllCampViewports);
  P.addEventListener('orientationchange', syncAllCampViewports);
  if (P.visualViewport) {
    try {
      P.visualViewport.addEventListener('resize', syncAllCampViewports);
      P.visualViewport.addEventListener('scroll', syncAllCampViewports);
    } catch (e) {}
  }
  P.__njOpenCamp = openCamp;

  function onCampChatChanged() {
    if (_campCleaned) return;
    if (!isOwnCard()) { cleanupCamp(); return; }
    state.sessionOps = [];
    state.enrolledNames = {};
    state.dossierText = '';
    state.dossierLoaded = false;
    state.bagTargets = {};
    state.dropPend = '';
    state.enrollPend = '';
    state.open = false;
    subOpen = false;
    try {
      const ov = doc.getElementById(OVERLAY_ID);
      if (ov) ov.classList.add('nj-hidden');
      const sm = doc.getElementById(SUBMODAL_ID);
      if (sm) sm.classList.add('nj-hidden');
      closeNpcAvatarModal();
    } catch (e) {}
    onRefresh();
  }
  const onOpenCampBtn = () => openCamp('camp');
  try {
    if (typeof eventOn === 'function') {
      if (typeof getButtonEvent === 'function') {
        bindCampEvent(getButtonEvent('调律大本营'), onOpenCampBtn);
        bindCampEvent(getButtonEvent('调律队伍'), onOpenCampBtn);
      }
      if (typeof tavern_events !== 'undefined') {
        ['CHARACTER_MESSAGE_RENDERED', 'MESSAGE_EDITED', 'MESSAGE_DELETED', 'MESSAGE_SWIPED'].forEach(evk => {
          if (tavern_events[evk]) bindCampEvent(tavern_events[evk], onRefresh);
        });
        if (tavern_events.CHAT_CHANGED) bindCampEvent(tavern_events.CHAT_CHANGED, onCampChatChanged);
      }
      const M = (typeof Mvu !== 'undefined' && Mvu) ? Mvu : (P && P.Mvu);
      if (M && M.events) bindCampEvent(M.events.VARIABLE_UPDATE_ENDED, onRefresh);
    }
  } catch (e) {}

  function cleanupCamp() {
    if (_campCleaned) return;
    _campCleaned = true;
    state.open = false;
    subOpen = false;
    _campStyleNode = null;
    if (_refreshTimer) { clearTimeout(_refreshTimer); _refreshTimer = null; }
    if (_paceToastTimer) { clearTimeout(_paceToastTimer); _paceToastTimer = 0; }
    removeAllById('nj-camp-pace-toast');
    if (_vpRaf) {
      try {
        const caf = (P && typeof P.cancelAnimationFrame === 'function') ? P.cancelAnimationFrame.bind(P) : (typeof cancelAnimationFrame === 'function' ? cancelAnimationFrame : null);
        if (caf) caf(_vpRaf);
      } catch (e) {}
      _vpRaf = 0;
    }
    try {
      const gmApi = P.ChordHost && P.ChordHost.gm;
      if (gmApi && typeof gmApi.unregisterPreset === 'function') {
        CAMP_DEFAULT_GM_PRESETS.forEach(def => { try { gmApi.unregisterPreset(def.id); } catch (e) {} });
      }
    } catch (e) {}
    try { doc.removeEventListener('click', onDocClick); } catch (e) {}
    try { doc.removeEventListener('change', onDocChange); } catch (e) {}
    try { doc.removeEventListener('input', onDocInput); } catch (e) {}
    try { doc.removeEventListener('mouseover', onDocMouseOver); } catch (e) {}
    try { P.removeEventListener('nj:stat-updated', onCampStatUpdated); } catch (e) {}
    try { P.removeEventListener('tc:stat-updated', onCampStatUpdated); } catch (e) {}
    try { P.removeEventListener('nj:refresh', onCampStatUpdated); } catch (e) {}
    try { P.removeEventListener('nj:open-camp', onOpenEvent); } catch (e) {}
    try { P.removeEventListener('nj:hero-avatar-updated', onHeroAvatarUpdated); } catch (e) {}
    try { if (window !== P) window.removeEventListener('nj:hero-avatar-updated', onHeroAvatarUpdated); } catch (e) {}
    try { P.removeEventListener('nj:npc-avatar-updated', onHeroAvatarUpdated); } catch (e) {}
    try { if (window !== P) window.removeEventListener('nj:npc-avatar-updated', onHeroAvatarUpdated); } catch (e) {}
    try { P.removeEventListener('nj:diff-base-updated', onDiffBaseUpdated); } catch (e) {}
    try { if (window !== P) window.removeEventListener('nj:diff-base-updated', onDiffBaseUpdated); } catch (e) {}
    try { P.removeEventListener('nj:open-npc-avatar-modal', onOpenNpcAvatarEvent); } catch (e) {}
    try { if (window !== P) window.removeEventListener('nj:open-npc-avatar-modal', onOpenNpcAvatarEvent); } catch (e) {}
    try { doc.removeEventListener('keydown', onNpcAvKeyDown); } catch (e) {}
    try { closeNpcAvatarModal(); removeAllById(NPC_AVATAR_MODAL_ID); } catch (e) {}
    try { P.removeEventListener('nj:battle-overlay-changed', onCampBattleOverlayChanged); } catch (e) {}
    try { P.removeEventListener('nj:battle-active', onCampBattleOverlayChanged); } catch (e) {}
    try { if (typeof _unsubCampBattleActiveBus === 'function') _unsubCampBattleActiveBus(); _unsubCampBattleActiveBus = null; } catch (e) {}
    try { if (typeof _unsubCampBattleStateBus === 'function') _unsubCampBattleStateBus(); _unsubCampBattleStateBus = null; } catch (e) {}
    try { unbindCampBgmEvents(); } catch (e) {}
    try { P.removeEventListener('resize', syncAllCampViewports); } catch (e) {}
    try { P.removeEventListener('orientationchange', syncAllCampViewports); } catch (e) {}
    if (P.visualViewport) {
      try {
        P.visualViewport.removeEventListener('resize', syncAllCampViewports);
        P.visualViewport.removeEventListener('scroll', syncAllCampViewports);
      } catch (e) {}
    }
    try {
      const offFn = (typeof eventRemoveListener === 'function') ? eventRemoveListener
        : (P.eventRemoveListener || (P.TavernHelper && P.TavernHelper.eventRemoveListener)
          || (typeof eventOff === 'function' ? eventOff : (P.eventOff || (P.TavernHelper && P.TavernHelper.eventOff))));
      while (_boundCampEvents.length) {
        const item = _boundCampEvents.pop();
        try {
          if (item.handle && typeof item.handle.stop === 'function') item.handle.stop();
          else if (typeof offFn === 'function') offFn(item.ev, item.fn);
        } catch (e) {}
      }
    } catch (e) {}
    removeAllById(OVERLAY_ID);
    removeAllById(SUBMODAL_ID);
    removeAllById(STYLE_ID);
    try { window.removeEventListener('pagehide', cleanupCamp); } catch (e) {}
    try { window.removeEventListener('beforeunload', cleanupCamp); } catch (e) {}
    try {
      if (_hostPendingCb && Array.isArray(P.__njHostPending)) {
        const hpIdx = P.__njHostPending.indexOf(_hostPendingCb);
        if (hpIdx >= 0) P.__njHostPending.splice(hpIdx, 1);
      }
      _hostPendingCb = null;
    } catch (e) {}
    try { if (P.__njRoster === ROSTER) delete P.__njRoster; } catch (e) {}
    try { if (P.WorldAliveCore === WorldAliveCore) delete P.WorldAliveCore; } catch (e) {}
    try { if (P.__njRegisterMapDistrict === registerMapDistrict) delete P.__njRegisterMapDistrict; } catch (e) {}
    try { if (P.__njUnregisterMapDistrict === unregisterMapDistrict) delete P.__njUnregisterMapDistrict; } catch (e) {}
    try {
      const hostsToClean = [];
      if (_attachedHostObj && typeof _attachedHostObj === 'object') hostsToClean.push(_attachedHostObj);
      if (P.ChordHost && typeof P.ChordHost === 'object' && hostsToClean.indexOf(P.ChordHost) < 0) hostsToClean.push(P.ChordHost);
      if (HOST && typeof HOST === 'object' && hostsToClean.indexOf(HOST) < 0) hostsToClean.push(HOST);
      hostsToClean.forEach(hRef => {
        try { if (hRef.camp === campApi) delete hRef.camp; } catch (e) {}
        try { if (hRef.worldAlive === WorldAliveCore) delete hRef.worldAlive; } catch (e) {}
      });
      _attachedHostObj = null;
    } catch (e) {}
    try { if (P.ChordCalendar === CAL_CORE) delete P.ChordCalendar; } catch (e) {}
    try { if (P.ChordCampGuide === CAMP_GUIDE_API) delete P.ChordCampGuide; } catch (e) {}
    try { if (P.__njOpenCamp === openCamp) delete P.__njOpenCamp; } catch (e) {}
    try { if (P.__njCampCleanup === cleanupCamp) P.__njCampCleanup = null; } catch (e) {}
  }
  P.__njCampCleanup = cleanupCamp;
  try { window.addEventListener('pagehide', cleanupCamp); } catch (e) {}
  try { window.addEventListener('beforeunload', cleanupCamp); } catch (e) {}
})();
