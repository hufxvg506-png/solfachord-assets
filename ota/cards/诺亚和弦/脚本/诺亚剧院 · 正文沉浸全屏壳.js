// @chord-script name="诺亚剧院 · 正文沉浸全屏壳" order=62 enabled=true info="独立沉浸式全屏视觉小说引擎 v3.0：左图右文/Galgame/电影院2.35:1三模式、流式实况演播与幕后思考胶囊、可触摸3人活舞台名片卡与好感肩头飘字、16类原生演出标签整屏升维、导演快捷台与轻小说皮肤、番剧跨楼连播与卡司戏份榜，零侵入 #chat 与零 Token 消耗"
(() => {
  'use strict';

  const P = (() => {
    try { if (window.top && window.top.document && window.top.document.body) return window.top; } catch (_) {}
    try { if (window.parent && window.parent.document && window.parent.document.body) return window.parent; } catch (_) {}
    return window;
  })();
  const doc = P.document;
  if (!doc) return;

  try { if (typeof P.__njTheaterCleanup === 'function') P.__njTheaterCleanup(); } catch (_) {}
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

  const THEATER_VERSION = '3.2.2';
  const STYLE_ID = 'nj-theater-shell-css';
  const TOUR_KEY = 'nj_theater_tour_done_v1';
  const FAB_ID = 'nj-theater-fab';
  const OVERLAY_ID = 'nj-theater-overlay';
  const LB_ID = 'nj-theater-lightbox';
  const PREFS_KEY = 'nj_theater_prefs_v1';
  const FAB_POS_KEY = 'nj_theater_fab_pos_v1';
  const BOOKMARKS_KEY = 'nj_theater_bookmarks_v1';
  const BATTLE_HL_KEY = 'nj_battle_highlights_v1';
  const DIRECTOR_CHIPS_KEY = 'nj_theater_director_chips_v1';
  const DEFAULT_DIRECTOR_CHIPS = [
    '推进下一幕',
    '放大情绪细节',
    '切角色内心独白',
    '触发偶遇事件',
    '环境白描转场'
  ];
  const DIFF_CDN_DEFAULT = 'https://cdn.jsdelivr.net/gh/hufxvg506-png/solfachord-assets@main/';

  const DEFAULT_PREFS = {
    mode: 'theater',        // 'theater' (左图右文) | 'galgame' (Galgame 底栏) | 'cinema' (2.35:1 电影院) | 'read' (纯文精读)
    noArtMode: false,       // 不生图精简模式（隐藏左图分栏/铺满/赏图/影院/补图，专注正文与立绘）
    theme: 'dark',          // 'dark' (夜幕剧场) | 'paper' (纸笺明读)
    imgFit: 'contain',      // 'contain' (完整立绘+氛围底衬) | 'cover' (电影感铺满)
    split: 'balanced',      // 'balanced' | 'art' | 'read'
    splitPct: 0,            // 桌面端拖拽分栏百分比（24~72，0=使用预设 split）
    fontSize: 16,           // 13 ~ 24
    galOpacity: 88,         // 55 ~ 96 (%)
    galHeight: 'md',        // 'sm' | 'md' | 'lg'
    fallbackRecentImg: true,// 本楼无图时是否沿用最近楼层插画
    followLatest: true,     // 新消息到来时自动跳至最新楼层
    proseStyle: 'cinema',   // 'cinema' (极乐宽银幕正文美化，默认) | 'novel' (轻小说精装) | 'plain' (纯净正文)
    // v2.0 视觉小说与活舞台增强
    spriteMode: 'auto',     // 'auto' (无图顶立绘+有图自动隐藏立绘框) | 'always' (始终叠加立绘/有图降级为80px圆章) | 'off'
    spriteBadgeCorner: 'bl',// always 模式下有 CG 时圆形玻璃徽章角位：'bl' | 'br'
    spriteBadgeFolded: false,// always 模式下有 CG 时圆形玻璃徽章是否折叠
    stageCollapsed: false,  // 手机端 CG 舞台折叠状态
    kenBurns: true,         // 舞台 CG 缓推微动
    stageFx: true,          // 十区天气/昼夜极轻 Canvas 氛围粒子
    vnStepper: false,       // Galgame 逐句演播模式（可一键在楼层头切换）
    vnTypeSpeed: 'normal',  // 'instant' | 'fast' | 'normal' | 'slow'
    vnAutoMs: 2800,         // Auto 自动演播停顿（毫秒）
    intertitle: true,       // 跨大区/地点电影感幕间标题卡
    bgmMini: true,          // 舞台声景 v2 迷你直控条
    dramaSilence: false,    // 大区切换时联动留声机骤停留白
    // v2.5 跨系统剧场化联动
    autoBgmCue: true,       // 角色台词与情绪转折自动联动留声机声景
    battleCutin: true,      // 进战 JRPG 斜切过场幕
    pipNotify: true,        // 画中画随身小手机实时推送横幅
    // v3.0 实况演播 / 可触摸舞台 / 演出升维 / 导演台 / 番剧连播
    onlyDialogue: false,    // 台词纯享滤镜（仅显示角色对话与行动选项）
    directorBarOpen: false, // 底部可折叠导演快捷台
    tagChoreo: true,        // 16 类原生演出标签整屏升维演出
    deltaFloat: true        // MVU 数值变化肩头飘字
  };

  function getMountRoot() {
    return doc.documentElement || doc.body;
  }

  function isFxReduced() {
    try {
      if (P.localStorage && P.localStorage.getItem('nj_global_fx_off') === '1') return true;
      if (doc.documentElement && doc.documentElement.classList && doc.documentElement.classList.contains('nj-fx-off')) return true;
      if (P.matchMedia && P.matchMedia('(prefers-reduced-motion: reduce)').matches) return true;
    } catch (_) {}
    return false;
  }

  function loadPrefs() {
    try {
      const raw = P.localStorage && P.localStorage.getItem(PREFS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          return Object.assign({}, DEFAULT_PREFS, parsed);
        }
      }
    } catch (_) {}
    return Object.assign({}, DEFAULT_PREFS);
  }

  function savePrefs(p) {
    try {
      if (P.localStorage) P.localStorage.setItem(PREFS_KEY, JSON.stringify(p));
    } catch (_) {}
  }

  function isOwnCard() {
    try {
      if (P.ChordHost && typeof P.ChordHost.isOwnCard === 'function') return Boolean(P.ChordHost.isOwnCard());
      if (typeof P.__njIsCurrentCardOwned === 'function') return Boolean(P.__njIsCurrentCardOwned());
    } catch (_) {}
    return false;
  }

  function getCardDisplayName() {
    try {
      const prof = (window.parent && window.parent.ChordProfile && typeof window.parent.ChordProfile === 'object')
        ? window.parent.ChordProfile
        : ((P && P.ChordProfile && typeof P.ChordProfile === 'object')
          ? P.ChordProfile
          : (window.ChordProfile && typeof window.ChordProfile === 'object' ? window.ChordProfile : null));
      if (prof) {
        const n = String(prof.cardName || prof.name || '').trim();
        if (n) return n;
      }
      const st = P.SillyTavern;
      if (st && typeof st.getContext === 'function') {
        const ctx = st.getContext();
        const ch = (ctx && Array.isArray(ctx.characters) && ctx.characterId != null) ? ctx.characters[ctx.characterId] : null;
        const cn = String((ch && ch.name) || (ctx && ctx.name2) || '').trim();
        if (cn) return cn;
      }
    } catch (_) {}
    return '当前世界';
  }

  function escapeHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function readActiveZonePalette() {
    const fallback = {
      zoneName: getCardDisplayName(),
      location: '',
      weather: '',
      timeText: '',
      inBattle: false,
      main: '#60a5fa',
      acc: '#d4af63',
      bg: '#FAFBFD',
      bg2: '#F2F5FA',
      ink: '#182947',
      dim: '#52657c'
    };
    try {
      const chat = doc.getElementById('chat');
      const allMes = chat ? chat.querySelectorAll('.mes') : null;
      const lastMes = allMes && allMes.length ? allMes[allMes.length - 1] : null;
      if (lastMes && P.getComputedStyle) {
        const cs = P.getComputedStyle(lastMes);
        const main = (cs.getPropertyValue('--cz-main') || '').trim();
        const acc = (cs.getPropertyValue('--cz-acc') || '').trim();
        const bg = (cs.getPropertyValue('--cz-bg') || '').trim();
        const bg2 = (cs.getPropertyValue('--cz-bg2') || '').trim();
        const ink = (cs.getPropertyValue('--cz-ink') || '').trim();
        const dim = (cs.getPropertyValue('--cz-dim') || '').trim();
        if (main) fallback.main = main;
        if (acc) fallback.acc = acc;
        if (bg) fallback.bg = bg;
        if (bg2) fallback.bg2 = bg2;
        if (ink) fallback.ink = ink;
        if (dim) fallback.dim = dim;
      }
      if (P.ChordHost && typeof P.ChordHost.getStat === 'function') {
        const st = P.ChordHost.getStat('latest');
        const w = st && st['世界'];
        const bt = st && st['战斗'];
        if (w) {
          const z = w['当前大区'];
          const loc = w['具体地点'];
          const wea = w['天气'] || w['气候'];
          const tm = w['当前时间'] || w['时段'] || w['纪年日期'];
          const zStr = Array.isArray(z) ? z[0] : z;
          const locStr = Array.isArray(loc) ? loc[0] : loc;
          const weaStr = Array.isArray(wea) ? wea[0] : wea;
          const tmStr = Array.isArray(tm) ? tm[0] : tm;
          if (zStr) fallback.zoneName = String(zStr).trim();
          if (locStr) fallback.location = String(locStr).trim();
          if (weaStr) fallback.weather = String(weaStr).trim();
          if (tmStr) fallback.timeText = String(tmStr).trim();
        }
        if (bt) {
          const bs = Array.isArray(bt['状态']) ? bt['状态'][0] : bt['状态'];
          if (String(bs || '').indexOf('进行中') >= 0) fallback.inBattle = true;
        }
      }
    } catch (_) {}
    return fallback;
  }

  function removeElById(id) {
    try {
      const list = doc.querySelectorAll('#' + id);
      for (let i = 0; i < list.length; i++) {
        try { list[i].remove(); } catch (_) {}
      }
    } catch (_) {}
  }

  // ===== 1. 样式注入（移动端零GPU高斯模糊重绘，纯高质感半透与细高光边） =====
  function ensureStyles() {
    removeElById(STYLE_ID);
    const st = doc.createElement('style');
    st.id = STYLE_ID;
    st.textContent = `
#${FAB_ID}, #${OVERLAY_ID}, #${OVERLAY_ID} *, #${LB_ID}, #${LB_ID} * { box-sizing: border-box; }

/* 悬浮启动胶囊（挂载于 documentElement，可拖拽，避免移动端 fixed 塌缩） */
#${FAB_ID} {
  position: fixed;
  right: 16px;
  bottom: calc(238px + env(safe-area-inset-bottom, 0px));
  z-index: 99977;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 36px;
  padding: 0 13px;
  border-radius: 999px;
  border: 1px solid rgba(212, 175, 99, 0.56);
  background: linear-gradient(135deg, rgba(14, 20, 34, 0.96), rgba(24, 34, 56, 0.96));
  color: #f6f2e8;
  font-family: "PingFang SC", "Noto Sans SC", "Microsoft YaHei", system-ui, sans-serif;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.04em;
  cursor: pointer;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.38), inset 0 1px 0 rgba(255, 255, 255, 0.16);
  user-select: none;
  touch-action: none;
  transition: transform 0.18s ease, box-shadow 0.18s ease, opacity 0.2s ease;
}
#${FAB_ID}:hover {
  transform: translateY(-1px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.46), 0 0 0 1px rgba(212, 175, 99, 0.58);
}
#${FAB_ID}[hidden] { display: none !important; }
@media (max-width: 520px) {
  #${FAB_ID} {
    right: 10px;
    bottom: calc(242px + env(safe-area-inset-bottom, 0px));
    padding: 0 10px;
    height: 34px;
    font-size: 11.5px;
  }
}

/* 主全屏壳 */
#${OVERLAY_ID} {
  --njt-main: #60a5fa;
  --njt-acc: #d4af63;
  --njt-bg: #0b101b;
  --njt-surface: rgba(13, 19, 32, 0.94);
  --njt-surface-solid: #111827;
  --njt-ink: #eef2f8;
  --njt-dim: #9aa7bd;
  --njt-line: rgba(148, 163, 184, 0.22);
  --njt-font-size: 16px;
  --njt-gal-alpha: 0.88;
  --njt-sans: "PingFang SC", "Noto Sans SC", "Microsoft YaHei", system-ui, sans-serif;
  --njt-serif: "Noto Serif SC", "Source Han Serif SC", "Songti SC", "STSong", serif;

  position: fixed;
  top: var(--njt-vp-top, 0px);
  left: var(--njt-vp-left, 0px);
  width: var(--njt-vp-w, 100vw);
  height: 100vh;
  height: var(--njt-vp-h, 100dvh);
  max-height: 100vh;
  max-height: var(--njt-vp-h, 100dvh);
  z-index: 99980;
  isolation: isolate;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: var(--njt-bg);
  color: var(--njt-ink);
  font-family: var(--njt-sans);
  text-shadow: none;
}
#${OVERLAY_ID}[data-theme="paper"] {
  --njt-bg: #f4f6fa;
  --njt-surface: rgba(250, 251, 253, 0.96);
  --njt-surface-solid: #fafbfd;
  --njt-ink: #182947;
  --njt-dim: #54667d;
  --njt-line: rgba(24, 41, 71, 0.14);
}
#${OVERLAY_ID}[hidden] { display: none !important; }
/* 兼容智绘姬(st-chatu8)双击菜单与浮层弹窗：确保层级高于诺亚剧院(99980) */
.st-chatu8-click-trigger-overlay { z-index: 100050 !important; }
.st-chatu8-click-trigger-bubble { z-index: 100051 !important; }
.st-chatu8-modal,
.st-chatu8-modal-overlay,
.st-chatu8-dialog-overlay,
.st-chatu8-viewer-overlay { z-index: 100055 !important; }
/* 保障随身小手机及其遮罩层级恒高于诺亚剧院(99980) */
#nj-phone-shell,
.njp-backdrop,
.nj-phone-backdrop {
  z-index: 99985 !important;
}

/* 顶部实时状态胶囊 & 联动快捷按钮 */
#${OVERLAY_ID} .njt-stat-pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  max-width: 300px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 11.5px;
  padding: 2px 9px;
  border-radius: 999px;
  border: 1px solid rgba(148, 163, 184, 0.28);
  background: rgba(15, 23, 42, 0.72);
  color: #e2e8f0;
  cursor: pointer;
  transition: background .15s, border-color .15s;
}
#${OVERLAY_ID} .njt-stat-pill:hover {
  border-color: var(--njt-acc);
  background: rgba(30, 41, 59, 0.92);
}
#${OVERLAY_ID}[data-theme="paper"][data-mode="theater"] .njt-stat-pill,
#${OVERLAY_ID}[data-theme="paper"][data-mode="read"] .njt-stat-pill {
  background: rgba(24, 41, 71, 0.06);
  border-color: rgba(24, 41, 71, 0.16);
  color: #182947;
}
#${OVERLAY_ID} .njt-btn.is-battle-alert {
  border-color: rgba(245, 158, 11, 0.8);
  background: rgba(180, 83, 9, 0.35);
  color: #fde68a;
  box-shadow: 0 0 0 1px rgba(245, 158, 11, 0.35);
}
#${OVERLAY_ID}[data-theme="paper"][data-mode="theater"] .njt-btn.is-battle-alert,
#${OVERLAY_ID}[data-theme="paper"][data-mode="read"] .njt-btn.is-battle-alert {
  background: rgba(217, 119, 6, 0.14);
  color: #92400e;
}
#${OVERLAY_ID} .njt-btn.is-bgm-playing {
  border-color: rgba(212, 175, 99, 0.72);
  color: #fde68a;
}
#${OVERLAY_ID}[data-theme="paper"][data-mode="theater"] .njt-btn.is-bgm-playing,
#${OVERLAY_ID}[data-theme="paper"][data-mode="read"] .njt-btn.is-bgm-playing {
  color: #854d0e;
  background: rgba(212, 175, 99, 0.16);
}
#${OVERLAY_ID} .njt-btn.is-bookmarked {
  border-color: rgba(245, 197, 66, 0.82);
  background: rgba(245, 197, 66, 0.22);
  color: #fde68a;
}
#${OVERLAY_ID}[data-theme="paper"] .njt-btn.is-bookmarked {
  border-color: rgba(180, 134, 42, 0.65);
  background: rgba(245, 197, 66, 0.20);
  color: #92400e;
}
#${OVERLAY_ID} .njt-opening-card {
  padding: 16px 18px;
  border-radius: 10px;
  border: 1px dashed rgba(148, 163, 184, 0.38);
  background: rgba(15, 23, 42, 0.42);
  display: flex;
  flex-direction: column;
  gap: 10px;
  align-items: flex-start;
}
#${OVERLAY_ID}[data-theme="paper"] .njt-opening-card {
  background: rgba(24, 41, 71, 0.04);
  border-color: rgba(24, 41, 71, 0.22);
}
#${OVERLAY_ID} .njt-stat-pill::before {
  content: "";
  width: 6px;
  height: 6px;
  border-radius: 50%;
  flex: 0 0 auto;
  background: var(--njt-acc);
  box-shadow: 0 0 8px var(--njt-acc);
}
#${OVERLAY_ID} .njt-sys-group {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  padding: 2px 4px;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.12);
}
#${OVERLAY_ID}[data-theme="paper"][data-mode="theater"] .njt-sys-group,
#${OVERLAY_ID}[data-theme="paper"][data-mode="read"] .njt-sys-group {
  background: rgba(24, 41, 71, 0.04);
  border-color: rgba(24, 41, 71, 0.12);
}
#${OVERLAY_ID} .njt-sys-group .njt-btn {
  height: 26px;
  padding: 0 8px;
  border-color: transparent;
  background: transparent;
  border-radius: 7px;
}
#${OVERLAY_ID} .njt-sys-group .njt-btn:hover {
  background: rgba(255, 255, 255, 0.14);
}
#${OVERLAY_ID}[data-theme="paper"][data-mode="theater"] .njt-sys-group .njt-btn:hover,
#${OVERLAY_ID}[data-theme="paper"][data-mode="read"] .njt-sys-group .njt-btn:hover {
  background: rgba(24, 41, 71, 0.09);
}
#${OVERLAY_ID} .njt-tb-sep {
  width: 1px;
  height: 18px;
  margin: 0 2px;
  background: rgba(255, 255, 255, 0.16);
  flex: 0 0 auto;
}
#${OVERLAY_ID}[data-theme="paper"][data-mode="theater"] .njt-tb-sep,
#${OVERLAY_ID}[data-theme="paper"][data-mode="read"] .njt-tb-sep {
  background: rgba(24, 41, 71, 0.16);
}
/* 顶部控栏（v2.6 强制单行紧凑，平板横屏不折行；触摸端隐藏原生全屏防安卓系统白条遮挡输入框） */
#${OVERLAY_ID} .njt-topbar {
  position: relative;
  z-index: 20;
  flex: 0 0 auto;
  display: flex;
  flex-wrap: nowrap;
  align-items: center;
  justify-content: space-between;
  gap: 6px 8px;
  min-height: 46px;
  padding: 7px 12px 7px;
  padding-top: calc(max(8px, env(safe-area-inset-top, 0px)) + 2px);
  background: linear-gradient(180deg, rgba(8, 12, 22, 0.96), rgba(10, 15, 28, 0.90));
  border-bottom: 1px solid rgba(255, 255, 255, 0.12);
  color: #f3f6fc;
  overflow: hidden;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
  transition: opacity 0.22s ease, transform 0.22s ease;
}
#${OVERLAY_ID} .njt-tb-left,
#${OVERLAY_ID} .njt-tb-center,
#${OVERLAY_ID} .njt-tb-right {
  flex-wrap: nowrap;
  white-space: nowrap;
}
#${OVERLAY_ID} .njt-tb-left { flex: 1 1 auto; overflow: hidden; }
#${OVERLAY_ID} .njt-tb-center { flex: 0 0 auto; }
#${OVERLAY_ID} .njt-tb-right { flex: 0 0 auto; }
#${OVERLAY_ID}[data-higher-modal="1"] .njt-fx-canvas,
#${OVERLAY_ID}[data-higher-modal="1"] .njt-sprite-img,
#${OVERLAY_ID}[data-higher-modal="1"] .njt-stage-img {
  animation-play-state: paused !important;
  will-change: auto !important;
}
#${OVERLAY_ID}[data-higher-modal="1"] .njt-stage-blur {
  will-change: auto !important;
}
#${OVERLAY_ID}[data-higher-modal="1"] .njt-sprite-slot {
  filter: none !important;
}
@media (max-width: 1580px) {
  #${OVERLAY_ID} .njt-sys-group .njt-btn-label,
  #${OVERLAY_ID} [data-njt-act="toggle-fs"] .njt-btn-label { display: none; }
}
@media (max-width: 1460px) {
  #${OVERLAY_ID} .njt-topbar { padding: 6px 10px 6px; padding-top: calc(max(8px, env(safe-area-inset-top, 0px)) + 2px); gap: 5px; }
  #${OVERLAY_ID} .njt-stat-pill { display: none; }
  #${OVERLAY_ID} .njt-tb-sep { display: none; }
  #${OVERLAY_ID} .njt-zone-pill { max-width: 150px; }
  #${OVERLAY_ID} .njt-btn { padding: 0 7px; height: 29px; font-size: 12px; }
  #${OVERLAY_ID} .njt-seg-btn { padding: 0 8px; height: 25px; font-size: 11.5px; }
}
@media (max-width: 1280px) {
  #${OVERLAY_ID} .njt-btn-label { display: none; }
  #${OVERLAY_ID} [data-njt-act="toggle-fit"],
  #${OVERLAY_ID} [data-njt-act="toggle-theme"] { display: none; }
  #${OVERLAY_ID} .njt-zone-pill { max-width: 132px; }
}
@media (max-width: 1020px) {
  #${OVERLAY_ID} .njt-zone-pill { display: none; }
  #${OVERLAY_ID} [data-njt-act="open-composer"] { display: none; }
}
@media (max-width: 780px) {
  #${OVERLAY_ID} .njt-topbar {
    flex-wrap: wrap;
    overflow: visible;
    padding: 6px 8px 6px;
    padding-top: calc(max(8px, env(safe-area-inset-top, 0px)) + 2px);
    gap: 4px 6px;
    min-height: 44px;
  }
  #${OVERLAY_ID} .njt-brand { display: none; }
  #${OVERLAY_ID} [data-njt-act="toggle-hide"] { display: none; }
  #${OVERLAY_ID} .njt-tb-left { flex: 0 1 auto; }
  #${OVERLAY_ID} .njt-tb-center { flex: 1 1 auto; max-width: 100%; overflow-x: auto; scrollbar-width: none; }
  #${OVERLAY_ID} .njt-tb-right {
    flex: 1 1 auto;
    max-width: 100%;
    justify-content: flex-end;
    flex-wrap: wrap;
    gap: 4px;
  }
  #${OVERLAY_ID} .njt-seg { max-width: 100%; overflow-x: auto; scrollbar-width: none; }
  #${OVERLAY_ID} .njt-btn { padding: 0 6px; height: 30px; font-size: 11.5px; }
  #${OVERLAY_ID} .njt-seg-btn { padding: 0 7px; height: 26px; font-size: 11px; }
  #${OVERLAY_ID} .njt-topbar [data-njt-act="close"] {
    flex: 0 0 auto;
    position: relative;
    z-index: 2;
    min-width: 44px;
    min-height: 40px;
    height: 40px;
    padding: 0 10px;
    font-size: 12.5px;
    font-weight: 700;
    border-color: rgba(248, 113, 113, 0.88) !important;
    background: rgba(220, 38, 38, 0.38) !important;
    color: #fff5f5 !important;
  }
  #${OVERLAY_ID} .njt-topbar [data-njt-act="close"] .njt-close-label { display: inline !important; }
}
@media (max-width: 560px) {
  #${OVERLAY_ID} .njt-btn,
  #${OVERLAY_ID} .njt-sys-group .njt-btn {
    min-height: 34px;
    height: 34px;
    min-width: 34px;
    padding: 0 7px;
    font-size: 11.5px;
  }
  #${OVERLAY_ID} .njt-seg-btn {
    min-height: 32px;
    height: 32px;
    padding: 0 7px;
    font-size: 11px;
  }
  #${OVERLAY_ID} [data-njt-act="open-tour"],
  #${OVERLAY_ID} [data-njt-act="toggle-fs"] { display: none; }
  #${OVERLAY_ID} .njt-topbar [data-njt-act="close"] {
    flex: 0 0 auto;
    min-width: 44px;
    min-height: 40px;
    height: 40px;
    padding: 0 10px;
    font-size: 12.5px;
  }
}
@media (max-width: 420px) {
  #${OVERLAY_ID} .njt-btn,
  #${OVERLAY_ID} .njt-sys-group .njt-btn {
    min-height: 34px;
    height: 34px;
    min-width: 34px;
    padding: 0 6px;
    font-size: 11px;
  }
  #${OVERLAY_ID} .njt-seg-btn {
    min-height: 32px;
    height: 32px;
    padding: 0 6px;
    font-size: 10.5px;
  }
  #${OVERLAY_ID} .njt-sys-group { gap: 2px; padding: 1px 2px; }
  #${OVERLAY_ID} .njt-topbar [data-njt-act="close"] {
    min-width: 44px;
    min-height: 40px;
    height: 40px;
    padding: 0 10px;
    font-size: 12px;
  }
}
#${OVERLAY_ID}[data-theme="paper"][data-mode="theater"] .njt-topbar {
  background: rgba(250, 251, 253, 0.97);
  border-bottom: 1px solid rgba(24, 41, 71, 0.12);
  color: #182947;
}
#${OVERLAY_ID}[data-mode="galgame"] .njt-topbar {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  border-bottom-color: rgba(255, 255, 255, 0.08);
  background: linear-gradient(180deg, rgba(6, 10, 18, 0.88), rgba(6, 10, 18, 0.16));
  opacity: 0.84;
}
#${OVERLAY_ID}[data-mode="galgame"] .njt-topbar:hover,
#${OVERLAY_ID}[data-mode="galgame"] .njt-topbar:focus-within {
  opacity: 1;
  background: linear-gradient(180deg, rgba(8, 12, 22, 0.96), rgba(8, 12, 22, 0.72));
}

#${OVERLAY_ID} .njt-tb-left,
#${OVERLAY_ID} .njt-tb-center,
#${OVERLAY_ID} .njt-tb-right {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
}
#${OVERLAY_ID} .njt-brand {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  font-size: 13px;
  font-weight: 700;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
#${OVERLAY_ID} .njt-zone-pill {
  font-size: 11px;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.10);
  border: 1px solid rgba(255, 255, 255, 0.16);
  color: var(--njt-acc);
  white-space: nowrap;
  max-width: 180px;
  overflow: hidden;
  text-overflow: ellipsis;
}
#${OVERLAY_ID}[data-theme="paper"][data-mode="theater"] .njt-zone-pill {
  background: rgba(24, 41, 71, 0.06);
  border-color: rgba(24, 41, 71, 0.14);
  color: var(--njt-main);
}
#${OVERLAY_ID} .njt-gen-dot {
  display: none;
  align-items: center;
  gap: 5px;
  font-size: 11px;
  color: #7dd3fc;
  padding: 2px 8px;
  border-radius: 999px;
  background: rgba(56, 189, 248, 0.14);
  border: 1px solid rgba(56, 189, 248, 0.35);
}
#${OVERLAY_ID}[data-generating="1"] .njt-gen-dot { display: inline-flex; }
#${OVERLAY_ID} .njt-gen-dot::before {
  content: "";
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #38bdf8;
  animation: njtPulse 1.1s infinite ease-in-out;
}
@keyframes njtPulse {
  0%, 100% { opacity: 0.35; transform: scale(0.85); }
  50% { opacity: 1; transform: scale(1.2); }
}

/* 按钮风格 */
#${OVERLAY_ID} .njt-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  height: 30px;
  padding: 0 10px;
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.16);
  background: rgba(255, 255, 255, 0.08);
  color: inherit;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
  transition: background 0.15s ease, border-color 0.15s ease, transform 0.12s ease;
}
#${OVERLAY_ID} .njt-btn:hover {
  background: rgba(255, 255, 255, 0.16);
  border-color: rgba(255, 255, 255, 0.32);
}
#${OVERLAY_ID} .njt-btn:active { transform: scale(0.97); }
#${OVERLAY_ID} .njt-btn[disabled] { opacity: 0.42; cursor: not-allowed; }
#${OVERLAY_ID} .njt-btn-sm {
  height: 26px;
  padding: 0 8px;
  font-size: 11.5px;
}
#${OVERLAY_ID}[data-theme="paper"][data-mode="theater"] .njt-btn,
#${OVERLAY_ID}[data-theme="paper"][data-mode="galgame"] .njt-story-wrap .njt-btn {
  border-color: rgba(24, 41, 71, 0.16);
  background: rgba(24, 41, 71, 0.05);
  color: #182947;
}
#${OVERLAY_ID}[data-theme="paper"][data-mode="theater"] .njt-btn:hover,
#${OVERLAY_ID}[data-theme="paper"][data-mode="read"] .njt-btn:hover,
#${OVERLAY_ID}[data-theme="paper"][data-mode="galgame"] .njt-story-wrap .njt-btn:hover {
  background: rgba(24, 41, 71, 0.10);
}
#${OVERLAY_ID} .njt-btn-primary {
  border-color: rgba(212, 175, 99, 0.65) !important;
  background: linear-gradient(135deg, rgba(212, 175, 99, 0.28), rgba(96, 165, 250, 0.22)) !important;
  color: #fff8e7 !important;
}
#${OVERLAY_ID}[data-theme="paper"][data-mode="theater"] .njt-btn-primary,
#${OVERLAY_ID}[data-theme="paper"][data-mode="galgame"] .njt-story-wrap .njt-btn-primary {
  background: linear-gradient(135deg, #1d3557, #2b5876) !important;
  color: #ffffff !important;
}
#${OVERLAY_ID} .njt-btn-danger {
  border-color: rgba(248, 113, 113, 0.45);
  background: rgba(239, 68, 68, 0.16);
}
#${OVERLAY_ID} .njt-seg {
  display: inline-flex;
  padding: 2px;
  border-radius: 9px;
  background: rgba(0, 0, 0, 0.26);
  border: 1px solid rgba(255, 255, 255, 0.14);
}
#${OVERLAY_ID}[data-theme="paper"][data-mode="theater"] .njt-seg {
  background: rgba(24, 41, 71, 0.06);
  border-color: rgba(24, 41, 71, 0.14);
}
#${OVERLAY_ID} .njt-seg-btn {
  height: 26px;
  padding: 0 11px;
  border: none;
  border-radius: 7px;
  background: transparent;
  color: inherit;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  opacity: 0.72;
  transition: all 0.16s ease;
}
#${OVERLAY_ID} .njt-seg-btn.is-active {
  opacity: 1;
  background: linear-gradient(135deg, var(--njt-main), var(--njt-acc));
  color: #0b101b;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.25);
}

/* ===== 主体舞台容器 ===== */
#${OVERLAY_ID} .njt-main {
  position: relative;
  flex: 1 1 0%;
  min-height: 0;
  width: 100%;
  overflow: hidden;
}

/* --- 不生图精简模式：自动隐藏仅对生图玩家有用的控件，减少视觉干扰 --- */
#${OVERLAY_ID}[data-no-art="1"] [data-njt-mode="theater"],
#${OVERLAY_ID}[data-no-art="1"] [data-njt-mode="cinema"],
#${OVERLAY_ID}[data-no-art="1"] [data-njt-act="toggle-fit"],
#${OVERLAY_ID}[data-no-art="1"] [data-njt-act="toggle-hide"],
#${OVERLAY_ID}[data-no-art="1"] [data-njt-act="proxy-gen-img"] {
  display: none !important;
}

/* --- 模式 D：纯文精读（不生图专属单栏宽银幕，彻底收起空画布） --- */
#${OVERLAY_ID}[data-mode="read"] .njt-main {
  display: grid;
  grid-template-columns: 1fr;
}
#${OVERLAY_ID}[data-mode="read"] .njt-stage {
  display: none !important;
}
#${OVERLAY_ID}[data-mode="read"] .njt-story-wrap {
  position: relative;
  background: var(--njt-surface-solid);
  width: 100%;
  height: 100%;
}
#${OVERLAY_ID}[data-mode="read"] .njt-story-head,
#${OVERLAY_ID}[data-mode="read"] .njt-composer,
#${OVERLAY_ID}[data-mode="read"] .njt-director-bar {
  max-width: 960px;
  width: 100%;
  margin-left: auto;
  margin-right: auto;
}
#${OVERLAY_ID}[data-mode="read"] .njt-prose {
  max-width: 920px;
  width: 100%;
  margin: 0 auto;
}
#${OVERLAY_ID}[data-theme="paper"][data-mode="read"] .njt-topbar {
  background: rgba(250, 251, 253, 0.97);
  border-bottom: 1px solid rgba(24, 41, 71, 0.12);
  color: #182947;
}
#${OVERLAY_ID}[data-theme="paper"][data-mode="read"] .njt-btn,
#${OVERLAY_ID}[data-theme="paper"][data-mode="read"] .njt-seg,
#${OVERLAY_ID}[data-theme="paper"][data-mode="read"] .njt-zone-pill {
  background: rgba(24, 41, 71, 0.05);
  border-color: rgba(24, 41, 71, 0.16);
  color: #182947;
}
#${OVERLAY_ID}[data-theme="paper"][data-mode="read"] .njt-btn-primary {
  background: linear-gradient(135deg, #1d3557, #2b5876) !important;
  color: #ffffff !important;
}

/* --- 新手引导聚光灯与分流卡片 --- */
#${OVERLAY_ID} .njt-tour-layer {
  position: fixed;
  inset: 0;
  z-index: 60;
  pointer-events: auto;
}
#${OVERLAY_ID} .njt-tour-layer[hidden] {
  display: none !important;
}
#${OVERLAY_ID} .njt-tour-backdrop {
  position: absolute;
  inset: 0;
  background: rgba(4, 7, 15, 0.72);
  transition: opacity 0.22s ease;
}
#${OVERLAY_ID} .njt-tour-layer.has-spot .njt-tour-backdrop {
  background: transparent;
}
#${OVERLAY_ID} .njt-tour-ring {
  position: fixed;
  border-radius: 12px;
  border: 2px solid #6FFFE9;
  box-shadow: 0 0 0 9999px rgba(4, 7, 15, 0.72), 0 0 22px rgba(0, 245, 212, 0.45);
  pointer-events: none;
  transition: left 0.24s ease, top 0.24s ease, width 0.24s ease, height 0.24s ease;
  z-index: 61;
}
#${OVERLAY_ID} .njt-tour-ring[hidden] {
  display: none !important;
}
#${OVERLAY_ID} .njt-tour-card {
  position: fixed;
  z-index: 62;
  width: min(460px, calc(100vw - 24px));
  max-height: calc(100dvh - 32px);
  overflow-y: auto;
  border-radius: 14px;
  border: 1px solid rgba(217, 186, 130, 0.45);
  background:
    radial-gradient(ellipse 85% 55% at 15% 0%, rgba(0, 245, 212, 0.10), transparent 65%),
    linear-gradient(160deg, rgba(12, 16, 26, 0.98), rgba(16, 22, 36, 0.98));
  color: #edf2f7;
  box-shadow: 0 24px 64px rgba(0, 0, 0, 0.76);
  padding: 18px 20px 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
#${OVERLAY_ID} .njt-tour-card.is-welcome {
  width: min(560px, calc(100vw - 24px));
  left: 50% !important;
  top: 50% !important;
  transform: translate(-50%, -50%) !important;
}
#${OVERLAY_ID} .njt-tour-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}
#${OVERLAY_ID} .njt-tour-eyebrow {
  font-family: "JetBrains Mono", Consolas, monospace;
  font-size: 10.5px;
  letter-spacing: 0.16em;
  color: #6FFFE9;
  text-transform: uppercase;
}
#${OVERLAY_ID} .njt-tour-step {
  font-size: 11px;
  color: #94a3b8;
  padding: 2px 8px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.12);
}
#${OVERLAY_ID} .njt-tour-title {
  margin: 0;
  font-family: var(--njt-serif);
  font-size: 17px;
  font-weight: 700;
  color: #fde68a;
  line-height: 1.35;
}
#${OVERLAY_ID} .njt-tour-desc {
  margin: 0;
  font-size: 13.5px;
  line-height: 1.68;
  color: #d7e2f0;
}
#${OVERLAY_ID} .njt-tour-desc b {
  color: #6FFFE9;
  font-weight: 600;
}
#${OVERLAY_ID} .njt-tour-choices {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  margin-top: 2px;
}
@media (max-width: 560px) {
  #${OVERLAY_ID} .njt-tour-choices { grid-template-columns: 1fr; }
}
#${OVERLAY_ID} .njt-tour-choice {
  text-align: left;
  padding: 12px 13px;
  border-radius: 11px;
  border: 1.5px solid rgba(255, 255, 255, 0.14);
  background: rgba(255, 255, 255, 0.04);
  color: #e2e8f0;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 5px;
  transition: border-color 0.16s ease, background 0.16s ease, transform 0.12s ease;
}
#${OVERLAY_ID} .njt-tour-choice:hover {
  border-color: rgba(111, 255, 233, 0.55);
  background: rgba(0, 245, 212, 0.06);
  transform: translateY(-1px);
}
#${OVERLAY_ID} .njt-tour-choice.is-picked {
  border-color: #6FFFE9;
  background: linear-gradient(155deg, rgba(0, 245, 212, 0.15), rgba(217, 186, 130, 0.10));
  box-shadow: 0 0 0 1px rgba(111, 255, 233, 0.35);
}
#${OVERLAY_ID} .njt-tour-choice-title {
  font-size: 14px;
  font-weight: 700;
  color: #fde68a;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
}
#${OVERLAY_ID} .njt-tour-choice-badge {
  font-size: 10px;
  padding: 1px 6px;
  border-radius: 999px;
  background: rgba(0, 245, 212, 0.18);
  color: #6FFFE9;
  font-weight: 600;
}
#${OVERLAY_ID} .njt-tour-choice-sub {
  font-size: 12px;
  line-height: 1.52;
  color: #b7c6d8;
}
#${OVERLAY_ID} .njt-tour-foot {
  position: sticky;
  bottom: -16px;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
  padding: 10px 0 6px;
  margin-bottom: -6px;
  border-top: 1px solid rgba(255, 255, 255, 0.12);
  background: linear-gradient(180deg, rgba(14, 20, 32, 0.85), rgba(14, 20, 32, 0.98) 28%);
}
#${OVERLAY_ID} .njt-tour-acts {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

/* --- 模式 A：左图右文剧院 --- */
#${OVERLAY_ID}[data-mode="theater"] .njt-main {
  display: grid;
  grid-template-columns: minmax(240px, var(--njt-split-pct, 48%)) 8px minmax(0, 1fr);
}
#${OVERLAY_ID}[data-mode="theater"][data-split="art"] {
  --njt-split-pct: 58%;
}
#${OVERLAY_ID}[data-mode="theater"][data-split="read"] {
  --njt-split-pct: 36%;
}
#${OVERLAY_ID} .njt-resizer {
  display: none;
}
#${OVERLAY_ID}[data-mode="theater"] .njt-resizer {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 8px;
  cursor: col-resize;
  user-select: none;
  touch-action: none;
  background: rgba(255, 255, 255, 0.025);
  border-left: 1px solid rgba(255, 255, 255, 0.06);
  border-right: 1px solid rgba(255, 255, 255, 0.06);
  position: relative;
  z-index: 12;
  transition: background 0.16s ease;
}
#${OVERLAY_ID}[data-mode="theater"] .njt-resizer::after {
  content: "";
  width: 2px;
  height: 36px;
  border-radius: 999px;
  background: rgba(217, 186, 130, 0.36);
  transition: background 0.16s ease, height 0.16s ease;
}
#${OVERLAY_ID}[data-mode="theater"] .njt-resizer:hover,
#${OVERLAY_ID}[data-mode="theater"] .njt-resizer.is-dragging {
  background: color-mix(in srgb, var(--njt-acc) 18%, transparent);
}
#${OVERLAY_ID}[data-mode="theater"] .njt-resizer:hover::after,
#${OVERLAY_ID}[data-mode="theater"] .njt-resizer.is-dragging::after {
  background: var(--njt-acc);
  height: 54px;
}
#${OVERLAY_ID} .njt-stage-collapse-btn,
#${OVERLAY_ID} .njt-mobile-dock {
  display: none;
}
#${OVERLAY_ID} .njt-load-more-bar {
  display: flex;
  justify-content: center;
  margin: 0 auto 12px;
  max-width: 66ch;
}
#${OVERLAY_ID} .njt-load-more-bar[hidden] {
  display: none !important;
}
#${OVERLAY_ID} .njt-load-more-btn {
  padding: 5px 14px;
  border-radius: 999px;
  border: 1px solid rgba(217, 186, 130, 0.36);
  background: rgba(15, 23, 42, 0.72);
  color: #e2e8f0;
  font-size: 12px;
  cursor: pointer;
  transition: border-color 0.16s ease, background 0.16s ease;
}
#${OVERLAY_ID}[data-theme="paper"] .njt-load-more-btn {
  background: rgba(246, 238, 222, 0.92);
  color: #3d2c12;
  border-color: rgba(138, 102, 42, 0.36);
}
#${OVERLAY_ID} .njt-load-more-btn:hover {
  border-color: var(--njt-acc);
}
#${OVERLAY_ID}[data-sleeping="1"],
#${OVERLAY_ID}[data-sleeping="1"] * {
  animation-play-state: paused !important;
  transition: none !important;
}
@media (max-width: 859px) {
  #${OVERLAY_ID}[data-mode="theater"] .njt-main,
  #${OVERLAY_ID}[data-mode="theater"][data-split="art"] .njt-main,
  #${OVERLAY_ID}[data-mode="theater"][data-split="read"] .njt-main {
    grid-template-columns: 1fr;
    grid-template-rows: minmax(190px, 36dvh) minmax(0, 1fr);
  }
  #${OVERLAY_ID}[data-mode="theater"] .njt-resizer {
    display: none !important;
  }
  #${OVERLAY_ID}[data-mode="theater"] .njt-stage-collapse-btn {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    position: absolute;
    left: 50%;
    bottom: 6px;
    transform: translateX(-50%);
    z-index: 16;
    padding: 3px 12px;
    border-radius: 999px;
    border: 1px solid rgba(255, 255, 255, 0.22);
    background: rgba(8, 12, 22, 0.78);
    backdrop-filter: blur(8px);
    color: #e2e8f0;
    font-size: 11px;
    font-weight: 600;
    cursor: pointer;
  }
  #${OVERLAY_ID}[data-mode="theater"][data-stage-collapsed="1"] .njt-main {
    grid-template-rows: 36px minmax(0, 1fr) !important;
  }
  #${OVERLAY_ID}[data-mode="theater"][data-stage-collapsed="1"] .njt-stage-img,
  #${OVERLAY_ID}[data-mode="theater"][data-stage-collapsed="1"] .njt-stage-blur,
  #${OVERLAY_ID}[data-mode="theater"][data-stage-collapsed="1"] .njt-stage-empty,
  #${OVERLAY_ID}[data-mode="theater"][data-stage-collapsed="1"] .njt-stage-tools,
  #${OVERLAY_ID}[data-mode="theater"][data-stage-collapsed="1"] .njt-sprite-stage,
  #${OVERLAY_ID}[data-mode="theater"][data-stage-collapsed="1"] .njt-cast-strip {
    display: none !important;
  }
  #${OVERLAY_ID}[data-mode="theater"][data-stage-collapsed="1"] .njt-stage-collapse-btn {
    bottom: 50%;
    transform: translate(-50%, 50%);
  }
  #${OVERLAY_ID} .njt-mobile-dock {
    display: flex;
    flex-direction: column;
    gap: 7px;
    position: fixed;
    right: 10px;
    bottom: calc(74px + env(safe-area-inset-bottom, 0px));
    z-index: 26;
    pointer-events: auto;
  }
  #${OVERLAY_ID}[data-ui-hidden="1"] .njt-mobile-dock {
    opacity: 0 !important;
    pointer-events: none !important;
  }
  #${OVERLAY_ID} .njt-mobile-dock button {
    width: 36px;
    height: 36px;
    border-radius: 50%;
    border: 1px solid rgba(255, 255, 255, 0.22);
    background: rgba(10, 15, 28, 0.82);
    backdrop-filter: blur(10px);
    color: #f1f5f9;
    font-size: 14px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 6px 16px rgba(0, 0, 0, 0.36);
    cursor: pointer;
  }
}

/* 左侧 / 背景视觉舞台 */
#${OVERLAY_ID} .njt-stage {
  position: relative;
  width: 100%;
  height: 100%;
  min-height: 0;
  overflow: hidden;
  background: #070b14;
  display: flex;
  align-items: center;
  justify-content: center;
}
#${OVERLAY_ID}[data-mode="theater"] .njt-stage {
  border-right: 1px solid var(--njt-line);
}
@media (max-width: 859px) {
  #${OVERLAY_ID}[data-mode="theater"] .njt-stage {
    border-right: none;
    border-bottom: 1px solid var(--njt-line);
  }
}
#${OVERLAY_ID}[data-mode="galgame"] .njt-stage {
  position: absolute;
  inset: 0;
  z-index: 1;
}

/* 舞台微动特效：震屏与闪白（受 nj_global_fx_off 节流） */
@keyframes njtStageShake {
  0%, 100% { transform: translate3d(0, 0, 0); }
  20% { transform: translate3d(-6px, 3px, 0); }
  40% { transform: translate3d(6px, -4px, 0); }
  60% { transform: translate3d(-4px, 2px, 0); }
  80% { transform: translate3d(3px, -2px, 0); }
}
#${OVERLAY_ID} .njt-stage.is-fx-shake {
  animation: njtStageShake 0.36s cubic-bezier(.36,.07,.19,.97);
}
#${OVERLAY_ID} .njt-stage-flash {
  position: absolute;
  inset: 0;
  z-index: 9;
  pointer-events: none;
  background: radial-gradient(circle, rgba(255, 250, 232, 0.72), rgba(255, 255, 255, 0.16));
  opacity: 0;
  transition: opacity 0.28s ease-out;
}
#${OVERLAY_ID} .njt-stage-flash.is-active {
  opacity: 1;
  transition: none;
}

/* 零模糊轻量化氛围底衬层（替代重度高斯模糊，移动端 60fps） */
#${OVERLAY_ID} .njt-stage-blur {
  position: absolute;
  inset: 0;
  background-size: cover;
  background-position: center;
  transform: scale(1.06);
  opacity: 0;
  transition: opacity 0.35s ease;
  pointer-events: none;
}
#${OVERLAY_ID} .njt-stage-blur::after {
  content: "";
  position: absolute;
  inset: 0;
  background: radial-gradient(circle at 50% 45%, rgba(7, 11, 20, 0.56), rgba(5, 8, 16, 0.90) 78%);
}
#${OVERLAY_ID} .njt-stage-blur.is-visible { opacity: 0.42; }

@keyframes njtKenBurns {
  0% { transform: scale(1.0) translate3d(0, 0, 0); }
  50% { transform: scale(1.055) translate3d(-1.2%, -0.8%, 0); }
  100% { transform: scale(1.0) translate3d(0, 0, 0); }
}
#${OVERLAY_ID} [hidden] {
  display: none !important;
}
#${OVERLAY_ID} .njt-stage-img {
  position: relative;
  z-index: 3;
  width: 100%;
  height: 100%;
  object-fit: contain;
  object-position: center;
  transition: opacity 0.28s ease, transform 0.28s ease;
  cursor: zoom-in;
  user-select: none;
}
#${OVERLAY_ID}[data-img-fit="cover"] .njt-stage-img {
  object-fit: cover;
}
#${OVERLAY_ID}[data-ken-burns="1"][data-img-fit="cover"] .njt-stage-img {
  animation: njtKenBurns 26s ease-in-out infinite;
  will-change: transform;
}
#${OVERLAY_ID}[data-mode="galgame"] .njt-stage-img {
  cursor: pointer;
}

/* 无图时的十区美学幕布 */
#${OVERLAY_ID} .njt-stage-empty[hidden] {
  display: none !important;
}
#${OVERLAY_ID} .njt-stage-empty {
  position: absolute;
  inset: 0;
  z-index: 2;
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 28px;
  text-align: center;
  background:
    radial-gradient(circle at 28% 24%, color-mix(in srgb, var(--njt-main) 26%, transparent), transparent 58%),
    radial-gradient(circle at 74% 78%, color-mix(in srgb, var(--njt-acc) 22%, transparent), transparent 55%),
    linear-gradient(160deg, #0b1120 0%, #121c30 55%, #090d18 100%);
  color: rgba(241, 245, 249, 0.88);
  transition: opacity 0.28s ease;
}
/* Galgame 模式下舞台空态重心上移至上半屏，绝不碰撞底部对话框 */
#${OVERLAY_ID}[data-mode="galgame"] .njt-stage-empty {
  padding-bottom: 34vh;
}
#${OVERLAY_ID} .njt-stage-empty-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 20px 30px;
  border-radius: 10px;
  border: 1px solid rgba(217, 186, 130, 0.24);
  background: linear-gradient(180deg, rgba(12, 15, 22, 0.56), rgba(8, 11, 18, 0.36));
  box-shadow: 0 14px 36px rgba(0, 0, 0, 0.32);
  max-width: min(520px, 84%);
}
#${OVERLAY_ID} .njt-stage-empty-eye {
  font-family: "JetBrains Mono", Consolas, monospace;
  font-size: 10px;
  letter-spacing: 0.22em;
  color: rgba(217, 186, 130, 0.78);
  text-transform: uppercase;
}
#${OVERLAY_ID}[data-has-sprites="1"][data-has-stage-img="0"] .njt-stage-empty .njt-stage-empty-card {
  border-color: transparent;
  background: transparent;
  box-shadow: none;
  padding: 0;
}
#${OVERLAY_ID}[data-has-sprites="1"][data-has-stage-img="0"] .njt-stage-empty .njt-stage-empty-eye {
  display: none;
}
/* 当无 CG 但有活立绘上台时，保留十区聚光渐变幕布并隐藏空态引导文案，避免遮挡人物立绘 */
#${OVERLAY_ID}[data-has-sprites="1"][data-has-stage-img="0"] .njt-stage-empty .njt-stage-emblem,
#${OVERLAY_ID}[data-has-sprites="1"][data-has-stage-img="0"] .njt-stage-empty .njt-stage-zone-sub {
  display: none;
}
#${OVERLAY_ID}[data-has-sprites="1"][data-has-stage-img="0"] .njt-stage-empty .njt-stage-zone-title {
  position: absolute;
  top: 10%;
  opacity: 0.13;
  font-size: 28px;
  letter-spacing: 0.32em;
  pointer-events: none;
}
#${OVERLAY_ID} .njt-stage-emblem {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  border: 1px solid rgba(212, 175, 99, 0.45);
  background: rgba(255, 255, 255, 0.05);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 26px;
  box-shadow: 0 0 36px rgba(96, 165, 250, 0.18);
}
#${OVERLAY_ID} .njt-stage-zone-title {
  font-family: var(--njt-serif);
  font-size: 22px;
  font-weight: 700;
  letter-spacing: 0.12em;
  color: #f8f4e8;
}
#${OVERLAY_ID} .njt-stage-zone-sub {
  font-size: 12.5px;
  color: rgba(203, 213, 225, 0.78);
  max-width: 340px;
  line-height: 1.65;
}

/* ===== 活舞台：41 角色 20 表情差分立绘层 ===== */
@keyframes njtSpriteBreathe {
  0%, 100% { transform: translateY(0) scale(1.0); }
  50% { transform: translateY(-3px) scale(1.008); }
}
#${OVERLAY_ID} .njt-sprite-stage {
  position: absolute;
  inset: 0;
  z-index: 3;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  gap: 24px;
  padding: 24px 22px 66px;
  pointer-events: none;
  overflow: hidden;
}
#${OVERLAY_ID}[data-mode="theater"][data-has-stage-img="0"] .njt-sprite-stage {
  align-items: center;
  padding: 36px 24px 72px;
}
#${OVERLAY_ID}[data-mode="galgame"] .njt-sprite-stage {
  align-items: center;
  padding: 54px 20px calc(min(42dvh, 370px) + 18px);
}
@media (max-width: 720px) {
  #${OVERLAY_ID}[data-mode="galgame"] .njt-sprite-stage {
    align-items: center;
    padding: 56px 12px 47dvh;
    gap: 10px;
  }
  #${OVERLAY_ID}[data-mode="galgame"] .njt-sprite-slot {
    max-height: 100%;
  }
}
#${OVERLAY_ID} .njt-sprite-stage[hidden] { display: none !important; }
#${OVERLAY_ID} .njt-sprite-slot {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  max-width: min(36dvh, 268px);
  max-height: min(40dvh, 290px);
  transition: transform 0.28s ease, opacity 0.28s ease, filter 0.28s ease;
}
#${OVERLAY_ID}[data-sprite-count="1"] .njt-sprite-slot {
  max-width: min(44dvh, 340px);
  max-height: min(44dvh, 340px);
}
#${OVERLAY_ID} .njt-sprite-slot.is-speaking {
  z-index: 2;
  opacity: 1;
  transform: translateY(-4px) scale(1.03);
  filter: drop-shadow(0 14px 28px rgba(0, 0, 0, 0.58));
}
#${OVERLAY_ID} .njt-sprite-slot.is-speaking .njt-sprite-img {
  border-color: color-mix(in srgb, var(--njt-acc) 55%, rgba(255, 255, 255, 0.26));
}
#${OVERLAY_ID}[data-fx-reduced="0"] .njt-sprite-slot.is-speaking .njt-sprite-img {
  animation: njtSpriteBreathe 4.6s ease-in-out infinite;
}
#${OVERLAY_ID} .njt-sprite-slot.is-listening {
  z-index: 1;
  opacity: 0.78;
  transform: translateY(6px) scale(0.94);
  filter: brightness(0.76) drop-shadow(0 8px 18px rgba(0, 0, 0, 0.45));
}
#${OVERLAY_ID} .njt-sprite-img {
  max-width: 100%;
  max-height: 100%;
  width: auto;
  height: auto;
  object-fit: contain;
  object-position: center;
  border-radius: 14px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  user-select: none;
}
#${OVERLAY_ID} .njt-sprite-tag {
  position: absolute;
  bottom: 12px;
  left: 50%;
  transform: translateX(-50%);
  padding: 3px 10px;
  border-radius: 999px;
  background: rgba(8, 12, 22, 0.88);
  border: 1px solid rgba(212, 175, 99, 0.48);
  color: #f8f4e8;
  font-size: 11px;
  font-weight: 700;
  white-space: nowrap;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.4);
}
#${OVERLAY_ID}[data-mode="galgame"] .njt-sprite-tag {
  bottom: 16px;
}
/* always 模式有 CG 时降级为可折叠/切角的 80px 圆形玻璃徽章（带径向柔化边缘） */
#${OVERLAY_ID}[data-sprite-badge="1"] .njt-sprite-stage {
  inset: auto auto 54px 14px;
  width: auto;
  height: auto;
  padding: 5px;
  gap: 6px;
  align-items: center;
  justify-content: flex-start;
  overflow: visible;
  pointer-events: auto;
  border-radius: 999px;
  background: rgba(12, 16, 26, 0.56);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.22);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.45);
  z-index: 14;
}
#${OVERLAY_ID}[data-sprite-badge="1"][data-sprite-corner="br"] .njt-sprite-stage {
  inset: auto 14px 54px auto;
  flex-direction: row-reverse;
}
#${OVERLAY_ID}[data-sprite-badge="1"] .njt-sprite-slot {
  width: 80px;
  height: 80px;
  max-width: 80px;
  max-height: 80px;
  border-radius: 50%;
  overflow: hidden;
  transform: none !important;
  filter: none !important;
  cursor: pointer;
}
#${OVERLAY_ID}[data-sprite-badge="1"] .njt-sprite-img {
  width: 80px;
  height: 80px;
  object-fit: cover;
  object-position: center 15%;
  border-radius: 50%;
  border: none;
  -webkit-mask-image: radial-gradient(circle, #000 66%, transparent 100%);
  mask-image: radial-gradient(circle, #000 66%, transparent 100%);
}
#${OVERLAY_ID}[data-sprite-badge="1"] .njt-sprite-tag {
  display: none;
}
#${OVERLAY_ID}[data-sprite-badge="1"] .njt-badge-ctrls {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 0 2px;
}
#${OVERLAY_ID}[data-sprite-badge="1"] .njt-badge-ctrl-btn {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  border: 1px solid rgba(255, 255, 255, 0.22);
  background: rgba(15, 23, 42, 0.82);
  color: #e2e8f0;
  font-size: 11px;
  line-height: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}
#${OVERLAY_ID}[data-sprite-badge="1"] .njt-badge-ctrl-btn:hover {
  border-color: var(--njt-acc);
  color: #fff;
}
#${OVERLAY_ID}[data-sprite-badge="1"][data-sprite-folded="1"] .njt-sprite-slot {
  display: none;
}
#${OVERLAY_ID}[data-sprite-badge="1"][data-sprite-folded="1"] .njt-badge-ctrls {
  flex-direction: row;
  padding: 2px 4px;
}
#${OVERLAY_ID}[data-sprite-badge="1"][data-sprite-folded="1"] .njt-badge-fold-pill {
  width: auto;
  height: 24px;
  padding: 0 9px;
  border-radius: 999px;
  font-size: 11px;
  white-space: nowrap;
}

/* 十区天气/昼夜极轻氛围粒子画布 */
#${OVERLAY_ID} .njt-fx-canvas {
  position: absolute;
  inset: 0;
  z-index: 4;
  width: 100%;
  height: 100%;
  pointer-events: none;
}
#${OVERLAY_ID} .njt-fx-canvas[hidden] { display: none !important; }
#${OVERLAY_ID}[data-battle-suspended="1"] {
  display: none !important;
  visibility: hidden !important;
  pointer-events: none !important;
  content-visibility: hidden !important;
  contain: strict !important;
}
#${OVERLAY_ID}[data-battle-suspended="1"],
#${OVERLAY_ID}[data-battle-suspended="1"] * {
  animation: none !important;
  animation-play-state: paused !important;
  transition: none !important;
  will-change: auto !important;
}
#${OVERLAY_ID}[data-battle-suspended="1"] .njt-sprite-slot {
  filter: none !important;
}

/* 电影感幕间标题卡（跨大区/地点切换） */
#${OVERLAY_ID} .njt-intertitle {
  position: absolute;
  z-index: 8;
  top: 22%;
  left: 50%;
  transform: translate(-50%, -8px);
  max-width: min(88%, 460px);
  padding: 14px 24px;
  border-radius: 10px;
  border: 1px solid rgba(212, 175, 99, 0.52);
  background: linear-gradient(135deg, rgba(8, 12, 22, 0.94), rgba(16, 24, 42, 0.92));
  box-shadow: 0 14px 36px rgba(0, 0, 0, 0.56);
  text-align: center;
  pointer-events: none;
  opacity: 0;
  transition: opacity 0.36s ease, transform 0.36s ease;
}
#${OVERLAY_ID} .njt-intertitle.is-show {
  opacity: 1;
  transform: translate(-50%, 0);
}
#${OVERLAY_ID} .njt-intertitle-eye {
  font-size: 10px;
  letter-spacing: 0.24em;
  color: var(--njt-acc);
  margin-bottom: 4px;
  text-transform: uppercase;
}
#${OVERLAY_ID} .njt-intertitle-title {
  font-family: var(--njt-serif);
  font-size: 19px;
  font-weight: 700;
  letter-spacing: 0.10em;
  color: #f8f4e8;
}
#${OVERLAY_ID} .njt-intertitle-sub {
  margin-top: 4px;
  font-size: 11.5px;
  color: rgba(203, 213, 225, 0.82);
}

/* 舞台底/顶工具浮条（多图切换 + 声景 v2 迷你直控条） */
#${OVERLAY_ID} .njt-stage-tools {
  position: absolute;
  z-index: 6;
  left: 12px;
  right: 12px;
  bottom: 12px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  pointer-events: none;
  transition: opacity 0.2s ease;
}
#${OVERLAY_ID}[data-mode="galgame"] .njt-stage-tools {
  top: calc(var(--njt-topbar-h, calc(54px + env(safe-area-inset-top, 0px))) + 6px);
  bottom: auto;
}
@media (max-width: 560px) {
  #${OVERLAY_ID} .njt-stage-chip button {
    min-height: 32px;
    min-width: 32px;
    padding: 4px 8px;
  }
}
#${OVERLAY_ID} .njt-stage-chip {
  pointer-events: auto;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 10px;
  border-radius: 999px;
  background: rgba(8, 12, 22, 0.88);
  border: 1px solid rgba(255, 255, 255, 0.18);
  color: #f1f5f9;
  font-size: 11.5px;
  max-width: 100%;
}
#${OVERLAY_ID} .njt-stage-chip[hidden] { display: none !important; }
#${OVERLAY_ID} .njt-stage-chip button {
  border: none;
  background: transparent;
  color: inherit;
  font-size: 11.5px;
  font-weight: 700;
  cursor: pointer;
  padding: 2px 6px;
  border-radius: 6px;
  white-space: nowrap;
}
#${OVERLAY_ID} .njt-stage-chip button:hover { background: rgba(255, 255, 255, 0.16); }
#${OVERLAY_ID} .njt-stage-chip button.is-on {
  background: rgba(212, 175, 99, 0.26);
  color: #fde68a;
}
#${OVERLAY_ID} .njt-bgm-mini-title {
  max-width: 136px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: #f8f4e8;
  font-weight: 600;
}
@media (max-width: 640px) {
  #${OVERLAY_ID} .njt-bgm-mini-title { max-width: 82px; }
}

/* --- 正文阅读容器（在两种模式下变形） --- */
#${OVERLAY_ID} .njt-story-wrap {
  display: flex;
  flex-direction: column;
  min-height: 0;
  min-width: 0;
  transition: opacity 0.22s ease, transform 0.22s ease;
}

/* 模式 A：右侧独立阅读流 */
#${OVERLAY_ID}[data-mode="theater"] .njt-story-wrap {
  position: relative;
  background: var(--njt-surface-solid);
  height: 100%;
}

/* 模式 B：Galgame 底部悬浮对话框（零高斯模糊，高质感深透与金线描边） */
#${OVERLAY_ID}[data-mode="galgame"] .njt-story-wrap {
  position: absolute;
  z-index: 12;
  left: 50%;
  bottom: calc(14px + env(safe-area-inset-bottom, 0px));
  transform: translateX(-50%);
  width: min(1040px, calc(100vw - 28px));
  height: min(36dvh, 330px);
  max-height: calc(100dvh - 82px);
  border-radius: 16px;
  border: 1px solid rgba(212, 175, 99, 0.42);
  background: rgba(9, 14, 25, var(--njt-gal-alpha));
  box-shadow: 0 18px 48px rgba(0, 0, 0, 0.56), inset 0 1px 0 rgba(255, 255, 255, 0.14);
  color: #f3f6fc;
}
#${OVERLAY_ID}[data-mode="galgame"][data-theme="paper"] .njt-story-wrap {
  background: rgba(250, 251, 253, var(--njt-gal-alpha));
  border-color: rgba(24, 41, 71, 0.22);
  color: #182947;
  box-shadow: 0 18px 44px rgba(15, 23, 42, 0.24);
}
#${OVERLAY_ID}[data-mode="galgame"][data-gal-h="sm"] .njt-story-wrap { height: min(32dvh, 280px); }
#${OVERLAY_ID}[data-mode="galgame"][data-gal-h="md"] .njt-story-wrap { height: min(42dvh, 370px); }
#${OVERLAY_ID}[data-mode="galgame"][data-gal-h="lg"] .njt-story-wrap { height: min(56dvh, 500px); }
#${OVERLAY_ID}[data-mode="galgame"][data-story-expand="1"] .njt-story-wrap,
#${OVERLAY_ID}[data-mode="cinema"][data-story-expand="1"] .njt-story-wrap {
  height: min(70dvh, 620px) !important;
  max-height: calc(100dvh - 76px);
}
#${OVERLAY_ID}:not([data-mode="galgame"]):not([data-mode="cinema"]) [data-njt-act="toggle-story-expand"] {
  display: none !important;
}

@media (max-width: 640px) {
  #${OVERLAY_ID}[data-mode="galgame"] .njt-story-wrap {
    width: calc(100vw - 16px);
    bottom: calc(8px + env(safe-area-inset-bottom, 0px));
    border-radius: 14px;
  }
}

/* 角色名牌、Swipe 分支切换、书签/编辑/补图与楼层头 */
#${OVERLAY_ID} .njt-story-head {
  flex: 0 0 auto;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 6px 8px;
  padding: 9px 16px 8px;
  border-bottom: 1px solid var(--njt-line);
}
#${OVERLAY_ID}[data-mode="galgame"] .njt-story-head {
  padding: 7px 14px 6px;
  border-bottom-color: rgba(255, 255, 255, 0.10);
}
#${OVERLAY_ID}[data-mode="galgame"][data-theme="paper"] .njt-story-head {
  border-bottom-color: rgba(24, 41, 71, 0.10);
}
#${OVERLAY_ID} .njt-speaker-wrap {
  display: flex;
  align-items: center;
  gap: 7px;
  min-width: 0;
  flex-wrap: wrap;
}
#${OVERLAY_ID} .njt-speaker-name {
  font-family: var(--njt-serif);
  font-size: 15px;
  font-weight: 700;
  color: var(--njt-acc);
  letter-spacing: 0.04em;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 180px;
}
#${OVERLAY_ID}[data-theme="paper"] .njt-speaker-name {
  color: var(--njt-main);
}
#${OVERLAY_ID} .njt-floor-badge {
  font-size: 11px;
  color: var(--njt-dim);
  padding: 1px 7px;
  border-radius: 999px;
  background: rgba(148, 163, 184, 0.14);
  white-space: nowrap;
}
#${OVERLAY_ID} .njt-swipe-pill {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  padding: 1px 4px;
  border-radius: 999px;
  border: 1px solid rgba(212, 175, 99, 0.34);
  background: rgba(212, 175, 99, 0.10);
  font-size: 11px;
  color: var(--njt-acc);
}
#${OVERLAY_ID} .njt-swipe-pill[hidden] { display: none !important; }
#${OVERLAY_ID} .njt-swipe-pill button {
  border: none;
  background: transparent;
  color: inherit;
  font-weight: 700;
  font-size: 12px;
  padding: 1px 5px;
  border-radius: 999px;
  cursor: pointer;
}
#${OVERLAY_ID} .njt-swipe-pill button:hover { background: rgba(255, 255, 255, 0.16); }
#${OVERLAY_ID} .njt-nav-acts {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 4px;
}
@media (max-width: 640px) {
  #${OVERLAY_ID} .njt-story-head { padding: 7px 10px 6px; }
  #${OVERLAY_ID} .njt-nav-acts .njt-nav-txt { display: none; }
}

/* 正文滚动区（触屏跟手优化：pan-y + overscroll-behavior:contain，去掉阻塞惯性滚动的 smooth） */
#${OVERLAY_ID} .njt-story-scroll {
  flex: 1 1 0%;
  min-height: 0;
  overflow-y: auto;
  overflow-x: hidden;
  padding: 14px 20px 18px;
  touch-action: pan-y;
  overscroll-behavior: contain;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: thin;
  scrollbar-color: rgba(212, 175, 99, 0.38) transparent;
}
#${OVERLAY_ID} .njt-story-scroll::-webkit-scrollbar { width: 5px; height: 5px; }
#${OVERLAY_ID} .njt-story-scroll::-webkit-scrollbar-track { background: transparent; }
#${OVERLAY_ID} .njt-story-scroll::-webkit-scrollbar-thumb {
  background: rgba(212, 175, 99, 0.30);
  border-radius: 999px;
}
#${OVERLAY_ID} .njt-story-scroll::-webkit-scrollbar-thumb:hover {
  background: rgba(212, 175, 99, 0.52);
}
#${OVERLAY_ID} .njt-prose[hidden] { display: none !important; }
#${OVERLAY_ID} .njt-prose > * { max-width: 100%; box-sizing: border-box; }
#${OVERLAY_ID} .njt-prose blockquote {
  margin: 0.9em 0;
  padding: 8px 14px;
  border-left: 3px solid var(--njt-acc);
  background: rgba(148, 163, 184, 0.08);
  border-radius: 0 8px 8px 0;
}
#${OVERLAY_ID} .njt-prose hr {
  border: 0;
  height: 1px;
  margin: 1.1em 0;
  background: linear-gradient(90deg, transparent, var(--njt-acc), transparent);
  opacity: 0.42;
}
#${OVERLAY_ID} .njt-prose table {
  width: 100%;
  max-width: 100%;
  border-collapse: collapse;
  margin: 0.8em 0;
  font-size: 0.92em;
  display: block;
  overflow-x: auto;
}
/* ===== 正文对话差分卡基础布局（补齐 #chat .mes_text 作用域外完整呈现，兼容 .custom-cz-* 与 .cz-*） ===== */
#${OVERLAY_ID} .njt-prose .custom-cz-say,
#${OVERLAY_ID} .njt-prose .cz-say {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  margin: 12px 0;
  padding: 11px 14px;
  border-radius: 8px;
  background: rgba(20, 25, 35, 0.92);
  border: 1px solid rgba(217, 186, 130, 0.28);
  border-left: 3px solid var(--njt-main, #38bdf8);
  color: #EEF2F7;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.34);
  box-sizing: border-box;
}
#${OVERLAY_ID} .njt-prose .custom-cz-face,
#${OVERLAY_ID} .njt-prose .cz-face {
  position: relative;
  flex: 0 0 64px;
  width: 64px;
  height: 64px;
  border-radius: 6px;
  overflow: hidden;
  border: 1.5px solid rgba(217, 186, 130, 0.56);
  background: radial-gradient(circle at 50% 28%, rgba(217, 186, 130, 0.22), #0D121B 84%);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}
#${OVERLAY_ID} .njt-prose .custom-cz-seal,
#${OVERLAY_ID} .njt-prose .cz-seal {
  font-size: 16px;
  font-weight: 800;
  color: #D9BA82;
  line-height: 1.1;
  text-align: center;
  padding: 0 4px;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  user-select: none;
  z-index: 1;
}
#${OVERLAY_ID} .njt-prose .custom-cz-img,
#${OVERLAY_ID} .njt-prose .cz-img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  background-size: cover;
  background-position: center 22%;
  background-repeat: no-repeat;
  border-radius: 4px;
  z-index: 2;
}
#${OVERLAY_ID} .njt-prose .custom-cz-face-diff .custom-cz-seal,
#${OVERLAY_ID} .njt-prose .custom-cz-face-diff .cz-seal,
#${OVERLAY_ID} .njt-prose .cz-face-diff .custom-cz-seal,
#${OVERLAY_ID} .njt-prose .cz-face-diff .cz-seal {
  visibility: hidden;
}
#${OVERLAY_ID} .njt-prose .custom-cz-body,
#${OVERLAY_ID} .njt-prose .cz-body {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
#${OVERLAY_ID} .njt-prose .custom-cz-head,
#${OVERLAY_ID} .njt-prose .cz-head {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 8px;
  padding-bottom: 4px;
  border-bottom: 1px dashed rgba(217, 186, 130, 0.22);
}
#${OVERLAY_ID} .njt-prose .custom-cz-name,
#${OVERLAY_ID} .njt-prose .cz-name {
  color: #6FFFE9;
  font-weight: 800;
  font-size: 14px;
  letter-spacing: 0.03em;
}
#${OVERLAY_ID} .njt-prose .custom-cz-act,
#${OVERLAY_ID} .njt-prose .cz-act {
  color: #9FB2C9;
  font-size: 12px;
  font-style: italic;
}
#${OVERLAY_ID} .njt-prose .custom-cz-line,
#${OVERLAY_ID} .njt-prose .cz-line,
#${OVERLAY_ID} .njt-prose .custom-cz-line p,
#${OVERLAY_ID} .njt-prose .cz-line p {
  color: #EEF2F7;
  line-height: 1.78;
  margin: 0;
}
@media (max-width: 640px) {
  #${OVERLAY_ID} .njt-prose .custom-cz-face,
  #${OVERLAY_ID} .njt-prose .cz-face { flex: 0 0 54px; width: 54px; height: 54px; }
  #${OVERLAY_ID} .njt-prose .custom-cz-say,
  #${OVERLAY_ID} .njt-prose .cz-say { gap: 10px; padding: 9px 11px; }
}

/* 极乐区宽银幕暗房正文美化（王家卫宽银幕杂志 × VA-11 深黑曜石暗房，默认启用） */
#${OVERLAY_ID}[data-prose-style="cinema"][data-theme="dark"] .njt-prose:not(:has(.nj-cinema-stage)) {
  position: relative;
  max-width: 66ch;
  margin-left: auto;
  margin-right: auto;
  padding: 42px 26px 34px 38px;
  border-radius: 4px;
  border: 1px solid rgba(217, 186, 130, 0.28);
  background:
    radial-gradient(circle at 92% 8%, rgba(0, 245, 212, 0.05), transparent 44%),
    radial-gradient(circle at 10% 92%, rgba(217, 186, 130, 0.065), transparent 46%),
    #0C0F14;
  box-shadow: 0 12px 34px rgba(0, 0, 0, 0.44), inset 0 1px 0 rgba(255, 255, 255, 0.05);
  color: #EEF2F7;
  line-height: 1.88;
  letter-spacing: 0.018em;
  overflow: hidden;
}
#${OVERLAY_ID}[data-prose-style="cinema"][data-mode="galgame"][data-theme="dark"] .njt-prose:not(:has(.nj-cinema-stage)) {
  max-width: 68ch;
  padding: 34px 18px 24px 34px;
  background:
    radial-gradient(circle at 92% 8%, rgba(0, 245, 212, 0.05), transparent 44%),
    rgba(12, 15, 20, 0.84);
  border-color: rgba(217, 186, 130, 0.26);
}
#${OVERLAY_ID}[data-prose-style="cinema"][data-theme="paper"] .njt-prose:not(:has(.nj-cinema-stage)) {
  position: relative;
  max-width: 66ch;
  margin-left: auto;
  margin-right: auto;
  padding: 38px 24px 30px 36px;
  border-radius: 4px;
  border: 1.5px solid rgba(138, 102, 42, 0.30);
  background: linear-gradient(180deg, rgba(255, 252, 246, 0.96), rgba(246, 240, 228, 0.94));
  box-shadow: 6px 6px 0 rgba(24, 41, 71, 0.10);
  line-height: 1.88;
  overflow: hidden;
}
#${OVERLAY_ID}[data-prose-style="cinema"] .njt-prose p {
  margin: 0 0 1.15em;
}
#${OVERLAY_ID}[data-prose-style="cinema"] .njt-prose p:last-child {
  margin-bottom: 0;
}
#${OVERLAY_ID} .njt-prose .njt-cinema-top {
  position: absolute; left: 0; right: 0; top: 0; height: 22px; padding: 0 12px;
  display: flex; align-items: center; justify-content: space-between; gap: 8px;
  background: #050608; border-bottom: 1px solid rgba(217, 186, 130, 0.28);
  font-family: "JetBrains Mono", Consolas, monospace; font-size: 9px; letter-spacing: 0.12em;
  color: #D9BA82; pointer-events: none; user-select: none; z-index: 2; white-space: nowrap; overflow: hidden;
}
#${OVERLAY_ID} .njt-prose .njt-cinema-top-mid { color: rgba(0, 245, 212, 0.84); font-size: 8.5px; }
#${OVERLAY_ID} .njt-prose .njt-cinema-top-r { color: rgba(229, 226, 218, 0.72); font-size: 8.5px; }
#${OVERLAY_ID} .njt-prose .njt-cinema-ruler {
  position: absolute; left: 0; right: 0; top: 22px; height: 7px; pointer-events: none; user-select: none; z-index: 2;
  background-color: #090C11; border-bottom: 1px solid rgba(217, 186, 130, 0.22);
  background-image: repeating-linear-gradient(90deg, rgba(217, 186, 130, 0.52) 0 1px, transparent 1px 16px), repeating-linear-gradient(90deg, rgba(217, 186, 130, 0.24) 0 1px, transparent 1px 4px);
  background-size: 16px 6px, 4px 3px; background-position: 0 bottom, 0 bottom; background-repeat: repeat-x;
}
#${OVERLAY_ID} .njt-prose .njt-cinema-spine {
  position: absolute; left: 0; top: 29px; bottom: 16px; width: 22px;
  display: flex; align-items: center; justify-content: center;
  writing-mode: vertical-rl; text-orientation: mixed;
  border-right: 1px solid rgba(217, 186, 130, 0.14);
  background: linear-gradient(180deg, rgba(217, 186, 130, 0.04), transparent 68%);
  font-family: "JetBrains Mono", Consolas, monospace; font-size: 8px; font-weight: 700;
  letter-spacing: 0.16em; color: rgba(217, 186, 130, 0.44);
  opacity: 0.52;
  overflow: hidden; white-space: nowrap; pointer-events: none; user-select: none; z-index: 2;
}
#${OVERLAY_ID} .njt-prose .njt-cinema-stamp {
  position: absolute; top: 36px; right: 14px;
  width: 44px; height: 44px; border-radius: 50%;
  border: 1.2px dashed rgba(217, 186, 130, 0.28);
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  transform: rotate(-11deg); font-family: "JetBrains Mono", Consolas, monospace;
  font-size: 7px; font-weight: 800; line-height: 1.15; letter-spacing: 0.08em;
  color: rgba(217, 186, 130, 0.36); opacity: 0.30; pointer-events: none; user-select: none; z-index: 0;
}
#${OVERLAY_ID} .njt-prose .njt-cinema-bot {
  position: absolute; left: 0; right: 0; bottom: 0; height: 16px;
  background: #050608; border-top: 1px solid rgba(217, 186, 130, 0.22);
  pointer-events: none; user-select: none; z-index: 2;
}
#${OVERLAY_ID}[data-mode="galgame"] .njt-prose .njt-cinema-spine { width: 24px; font-size: 7.5px; }
#${OVERLAY_ID}[data-mode="galgame"] .njt-prose .njt-cinema-stamp { display: none; }
@media (max-width: 560px) {
  #${OVERLAY_ID}[data-prose-style="cinema"][data-theme="dark"] .njt-prose:not(:has(.nj-cinema-stage)),
  #${OVERLAY_ID}[data-prose-style="cinema"][data-theme="paper"] .njt-prose:not(:has(.nj-cinema-stage)),
  #${OVERLAY_ID}[data-prose-style="cinema"][data-mode="galgame"][data-theme="dark"] .njt-prose:not(:has(.nj-cinema-stage)) {
    padding: 34px 12px 24px 26px;
  }
  #${OVERLAY_ID} .njt-prose .njt-cinema-spine { width: 18px; font-size: 7px; letter-spacing: 0.1em; }
  #${OVERLAY_ID} .njt-prose .njt-cinema-stamp { display: none; }
  #${OVERLAY_ID}[data-mode="cinema"] .njt-story-wrap { width: calc(100vw - 12px); }
  #${OVERLAY_ID}[data-mode="cinema"] .njt-story-scroll { padding: 6px 10px 8px; }
}
#${OVERLAY_ID}[data-prose-style="cinema"][data-theme="dark"] .njt-prose :is(em, i):not(.nj-neon-live *):not(.nj-neon-gig *) {
  color: #D9BA82;
}
#${OVERLAY_ID}[data-prose-style="cinema"] .njt-prose blockquote {
  position: relative;
  margin: 11px 0;
  padding: 9px 14px 9px 26px;
  border: none;
  border-left: 2px solid #D9BA82;
  background: rgba(217, 186, 130, 0.085);
  color: #F0DEC0;
  border-radius: 0 4px 4px 0;
}
#${OVERLAY_ID}[data-prose-style="cinema"][data-theme="paper"] .njt-prose blockquote {
  color: #3d2c12;
  background: rgba(180, 134, 54, 0.10);
}
#${OVERLAY_ID}[data-prose-style="cinema"] .njt-prose .custom-cz-say,
#${OVERLAY_ID}[data-prose-style="cinema"] .njt-prose .cz-say {
  background: #141923;
  border: 1px solid rgba(0, 245, 212, 0.24);
  border-left: 3px solid #00F5D4;
  border-radius: 8px;
  padding: 11px 14px;
  color: #EEF2F7;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.38);
}
#${OVERLAY_ID}[data-prose-style="cinema"][data-theme="paper"] .njt-prose .custom-cz-say,
#${OVERLAY_ID}[data-prose-style="cinema"][data-theme="paper"] .njt-prose .cz-say,
#${OVERLAY_ID}[data-theme="paper"] .njt-prose .custom-cz-say,
#${OVERLAY_ID}[data-theme="paper"] .njt-prose .cz-say {
  background: rgba(255, 251, 242, 0.96);
  border: 1px solid rgba(138, 102, 42, 0.30);
  border-left: 3px solid #9a6b24;
  color: #1f2937;
  box-shadow: 0 3px 12px rgba(58, 42, 16, 0.08);
}
#${OVERLAY_ID}[data-prose-style="cinema"] .njt-prose .custom-cz-name,
#${OVERLAY_ID}[data-prose-style="cinema"] .njt-prose .cz-name {
  color: #6FFFE9;
  font-weight: 800;
}
#${OVERLAY_ID}[data-theme="paper"] .njt-prose .custom-cz-name,
#${OVERLAY_ID}[data-theme="paper"] .njt-prose .cz-name {
  color: #7c4d0f;
  font-weight: 800;
}
#${OVERLAY_ID}[data-theme="paper"] .njt-prose .custom-cz-act,
#${OVERLAY_ID}[data-theme="paper"] .njt-prose .cz-act {
  color: #5b5347;
}
#${OVERLAY_ID}[data-theme="paper"] .njt-prose .custom-cz-line,
#${OVERLAY_ID}[data-theme="paper"] .njt-prose .cz-line,
#${OVERLAY_ID}[data-theme="paper"] .njt-prose .custom-cz-line p,
#${OVERLAY_ID}[data-theme="paper"] .njt-prose .cz-line p {
  color: #1f2937;
}
/* 兼容极乐区原生 .nj-cinema-stage 银幕卡在剧院内无损呈现 */
#${OVERLAY_ID} .njt-prose .nj-cinema-stage {
  position: relative;
  margin: 4px 0;
  padding: 44px 22px 26px 46px;
  overflow: hidden;
  border-radius: 10px;
  border: 1px solid rgba(217, 186, 130, 0.32);
  background: radial-gradient(circle at 92% 10%, rgba(0, 245, 212, .055), transparent 44%), radial-gradient(circle at 10% 90%, rgba(217, 186, 130, .065), transparent 46%), #0C0F14;
  color: #EEF2F7;
}
#${OVERLAY_ID} .njt-prose .nj-cinema-top {
  position: absolute; left: 0; right: 0; top: 0; height: 22px; padding: 0 12px;
  display: flex; align-items: center; justify-content: space-between; gap: 8px;
  background: #050608; border-bottom: 1px solid rgba(217, 186, 130, .28);
  font-size: 9px; letter-spacing: .12em; color: #D9BA82; pointer-events: none;
}
#${OVERLAY_ID} .njt-prose .nj-cinema-ruler {
  position: absolute; left: 0; right: 0; top: 22px; height: 7px; pointer-events: none;
  background-color: #090C11; border-bottom: 1px solid rgba(217, 186, 130, .22);
  background-image: repeating-linear-gradient(90deg, rgba(217, 186, 130, .52) 0 1px, transparent 1px 16px);
}
#${OVERLAY_ID} .njt-prose .nj-cinema-spine {
  position: absolute; left: 0; top: 29px; bottom: 16px; width: 32px;
  display: flex; align-items: center; justify-content: center;
  writing-mode: vertical-rl; border-right: 1px solid rgba(217, 186, 130, .26);
  background: linear-gradient(180deg, rgba(217, 186, 130, .085), transparent 68%);
  font-size: 8.5px; font-weight: 700; letter-spacing: .18em; color: rgba(217, 186, 130, .78); pointer-events: none;
}
#${OVERLAY_ID} .njt-prose .nj-cinema-stamp-wrap {
  position: absolute; top: 36px; right: 14px; display: flex; align-items: center; gap: 10px; pointer-events: none; opacity: 0.25;
}

/* ===== 真·Galgame 逐句演播舞台（VN Stepper） ===== */
#${OVERLAY_ID} .njt-vn-stage {
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-height: 100%;
  cursor: pointer;
  user-select: none;
}
#${OVERLAY_ID} .njt-vn-stage[hidden] { display: none !important; }
#${OVERLAY_ID} .njt-vn-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}
#${OVERLAY_ID} .njt-vn-nameplate {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 3px 12px;
  border-radius: 8px;
  border-left: 3px solid var(--njt-acc);
  background: rgba(212, 175, 99, 0.16);
  color: #fde68a;
  font-family: var(--njt-serif);
  font-size: 14.5px;
  font-weight: 700;
  letter-spacing: 0.06em;
}
#${OVERLAY_ID}[data-theme="paper"] .njt-vn-nameplate {
  background: rgba(24, 41, 71, 0.08);
  color: #182947;
}
#${OVERLAY_ID} .njt-vn-nameplate.is-narration {
  border-left-color: var(--njt-dim);
  background: rgba(148, 163, 184, 0.12);
  color: var(--njt-dim);
  font-size: 12.5px;
}
#${OVERLAY_ID} .njt-vn-mood {
  font-size: 11px;
  padding: 1px 7px;
  border-radius: 999px;
  background: rgba(96, 165, 250, 0.18);
  border: 1px solid rgba(96, 165, 250, 0.35);
  color: #bae6fd;
}
#${OVERLAY_ID}[data-theme="paper"] .njt-vn-mood {
  color: #1e40af;
  background: rgba(59, 130, 246, 0.10);
}
#${OVERLAY_ID} .njt-vn-body {
  flex: 1 1 auto;
  font-family: var(--njt-serif);
  font-size: calc(var(--njt-font-size) + 1px);
  line-height: 1.85;
  padding: 4px 2px;
  white-space: pre-wrap;
  word-break: break-word;
}
#${OVERLAY_ID} .njt-vn-caret {
  display: inline-block;
  margin-left: 6px;
  color: var(--njt-acc);
  font-size: 12px;
  animation: njtPulse 1s infinite ease-in-out;
}
#${OVERLAY_ID} .njt-vn-choices {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding-top: 6px;
}
#${OVERLAY_ID} .njt-vn-choices[hidden] { display: none !important; }
#${OVERLAY_ID} .njt-vn-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding-top: 6px;
  border-top: 1px dashed var(--njt-line);
  font-size: 11.5px;
  color: var(--njt-dim);
}
#${OVERLAY_ID} .njt-vn-progress {
  flex: 1 1 auto;
  height: 4px;
  border-radius: 999px;
  background: rgba(148, 163, 184, 0.22);
  overflow: hidden;
  min-width: 48px;
}
#${OVERLAY_ID} .njt-vn-progress-fill {
  height: 100%;
  background: linear-gradient(90deg, var(--njt-main), var(--njt-acc));
  transition: width 0.2s ease;
}

/* 预设行动选项与 Quick Replies 胶囊条 */
#${OVERLAY_ID} .njt-qr-bar {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 14px 2px;
  overflow-x: auto;
  scrollbar-width: none;
}
#${OVERLAY_ID} .njt-qr-bar::-webkit-scrollbar { display: none; }
#${OVERLAY_ID} .njt-qr-bar[hidden] { display: none !important; }
#${OVERLAY_ID} .njt-qr-pill {
  flex: 0 0 auto;
  padding: 4px 11px;
  border-radius: 999px;
  border: 1px solid rgba(217, 186, 130, 0.42);
  background: rgba(217, 186, 130, 0.12);
  color: #fde68a;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
  transition: background .15s, border-color .15s, transform .12s;
}
#${OVERLAY_ID} .njt-qr-pill:hover {
  background: rgba(217, 186, 130, 0.24);
  border-color: rgba(217, 186, 130, 0.75);
  transform: translateY(-1px);
}
#${OVERLAY_ID}[data-theme="paper"] .njt-qr-pill {
  background: rgba(24, 41, 71, 0.06);
  border-color: rgba(24, 41, 71, 0.22);
  color: #182947;
}
#${OVERLAY_ID} .njt-prose :where(button, [data-option], [data-choice], .option-btn, .choice-btn, .action-option),
#${OVERLAY_ID} .njt-vn-choices button {
  padding: 6px 13px;
  border-radius: 10px;
  border: 1px solid rgba(217, 186, 130, 0.42);
  background: linear-gradient(135deg, rgba(217, 186, 130, 0.14), rgba(0, 245, 212, 0.08));
  color: #f8efd8;
  font-family: var(--njt-sans);
  font-size: 13px;
  font-weight: 600;
  line-height: 1.4;
  cursor: pointer;
}
#${OVERLAY_ID}[data-theme="paper"] .njt-prose :where(button, [data-option], [data-choice], .option-btn, .choice-btn, .action-option),
#${OVERLAY_ID}[data-theme="paper"] .njt-vn-choices button {
  border-color: rgba(154, 114, 48, 0.42);
  background: linear-gradient(135deg, rgba(217, 186, 130, 0.18), rgba(255, 252, 244, 0.92));
  color: #2b2316;
}
#${OVERLAY_ID} .njt-prose :is(button, [data-option], [data-choice], .option-btn, .choice-btn, .action-option) {
  cursor: pointer;
  transition: transform .12s, filter .15s, border-color .15s;
}
#${OVERLAY_ID} .njt-prose :is(button, [data-option], [data-choice], .option-btn, .choice-btn, .action-option):hover,
#${OVERLAY_ID} .njt-vn-choices button:hover {
  filter: brightness(1.12);
  transform: translateY(-1px);
}
#${OVERLAY_ID}[data-mode="galgame"] .njt-story-scroll {
  padding: 12px 18px 14px;
}
#${OVERLAY_ID} .njt-prose {
  max-width: 70ch;
  margin: 0 auto;
  height: auto;
  min-height: 0;
  font-family: var(--njt-serif);
  font-size: var(--njt-font-size);
  line-height: 1.85;
  color: inherit;
  word-break: break-word;
  overflow-wrap: anywhere;
}
#${OVERLAY_ID} .njt-prose > :last-child { margin-bottom: 0; }
#${OVERLAY_ID} .njt-prose :is(p, div, section, article, aside):empty:not([class*="njt-cinema-"]):not([class*="nj-cinema-"]):not(.custom-cz-img):not(.cz-img):not(.custom-cz-face):not(.cz-face) {
  display: none !important;
  margin: 0 !important;
  padding: 0 !important;
}
#${OVERLAY_ID}[data-mode="galgame"] .njt-prose {
  max-width: none;
  line-height: 1.75;
}
#${OVERLAY_ID} .njt-prose p { margin: 0 0 0.85em; }
#${OVERLAY_ID} .njt-prose p:last-child { margin-bottom: 0; }
#${OVERLAY_ID} .njt-prose q,
#${OVERLAY_ID} .njt-prose .njt-quote { color: #fde68a; }
#${OVERLAY_ID}[data-theme="paper"] .njt-prose q,
#${OVERLAY_ID}[data-theme="paper"] .njt-prose .njt-quote { color: #1e40af; }
#${OVERLAY_ID} .njt-prose img {
  max-width: 100%;
  height: auto;
  border-radius: 10px;
  margin: 8px 0;
  cursor: zoom-in;
}
#${OVERLAY_ID} .njt-prose .custom-cz-img > img,
#${OVERLAY_ID} .njt-prose .cz-img > img,
#${OVERLAY_ID} .njt-prose img[data-cz-face-img="1"] {
  display: block;
  width: 100%;
  height: 100%;
  max-width: none;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: 4px;
  object-fit: cover;
  object-position: center 22%;
  opacity: 0;
  transition: opacity 0.12s ease;
  pointer-events: none;
}
#${OVERLAY_ID} .njt-prose .custom-cz-face-diff .custom-cz-img > img,
#${OVERLAY_ID} .njt-prose .custom-cz-face-diff .cz-img > img,
#${OVERLAY_ID} .njt-prose .cz-face-diff .custom-cz-img > img,
#${OVERLAY_ID} .njt-prose .cz-face-diff .cz-img > img {
  opacity: 1;
}
#${OVERLAY_ID}[data-has-stage-img="1"] .njt-prose img.njt-stage-dup {
  display: none !important;
}
#${OVERLAY_ID} .njt-prose details {
  margin: 8px 0;
  padding: 8px 12px;
  border-radius: 8px;
  border: 1px solid var(--njt-line);
  background: rgba(148, 163, 184, 0.07);
}
#${OVERLAY_ID} .njt-prose summary {
  cursor: pointer;
  font-family: var(--njt-sans);
  font-size: 12.5px;
  font-weight: 600;
  color: var(--njt-dim);
}

/* 底部互动输入条 */
#${OVERLAY_ID} .njt-composer {
  flex: 0 0 auto;
  display: flex;
  align-items: flex-end;
  gap: 8px;
  padding: 9px 14px calc(9px + env(safe-area-inset-bottom, 0px));
  border-top: 1px solid var(--njt-line);
  background: rgba(0, 0, 0, 0.18);
}
#${OVERLAY_ID}[data-mode="galgame"] .njt-composer {
  padding: 7px 12px 8px;
  border-radius: 0 0 16px 16px;
}
#${OVERLAY_ID}[data-theme="paper"] .njt-composer {
  background: rgba(24, 41, 71, 0.04);
}
#${OVERLAY_ID} .njt-input {
  flex: 1 1 auto;
  min-width: 0;
  min-height: 36px;
  max-height: 110px;
  padding: 7px 11px;
  border-radius: 10px;
  border: 1px solid var(--njt-line);
  background: rgba(255, 255, 255, 0.06);
  color: inherit;
  font-family: var(--njt-sans);
  font-size: 13.5px;
  line-height: 1.45;
  resize: none;
  outline: none;
}
#${OVERLAY_ID}[data-theme="paper"] .njt-input {
  background: rgba(255, 255, 255, 0.92);
}
#${OVERLAY_ID} .njt-input:focus {
  border-color: var(--njt-main);
}

/* 纯赏图隐藏 UI 模式 */
#${OVERLAY_ID}[data-ui-hidden="1"] .njt-topbar,
#${OVERLAY_ID}[data-ui-hidden="1"] .njt-story-wrap,
#${OVERLAY_ID}[data-ui-hidden="1"] .njt-stage-tools,
#${OVERLAY_ID}[data-ui-hidden="1"] .njt-drawer {
  opacity: 0 !important;
  pointer-events: none !important;
}
#${OVERLAY_ID}[data-ui-hidden="1"][data-mode="theater"] .njt-main {
  grid-template-columns: 1fr !important;
  grid-template-rows: 1fr !important;
}
#${OVERLAY_ID}[data-ui-hidden="1"][data-mode="theater"] .njt-story-wrap {
  display: none !important;
}
#${OVERLAY_ID} .njt-unhide-tip {
  display: none;
  position: absolute;
  z-index: 30;
  left: 50%;
  bottom: calc(18px + env(safe-area-inset-bottom, 0px));
  transform: translateX(-50%);
  padding: 5px 8px;
  border-radius: 999px;
  background: rgba(8, 12, 22, 0.92);
  border: 1px solid rgba(255, 255, 255, 0.24);
  color: #f8fafc;
  font-size: 12px;
  box-shadow: 0 10px 28px rgba(0, 0, 0, 0.55);
}
#${OVERLAY_ID}[data-ui-hidden="1"] .njt-unhide-tip { display: inline-flex; align-items: center; gap: 8px; }

/* 轻量反馈 Toast */
#${OVERLAY_ID} .njt-toast {
  position: absolute;
  z-index: 35;
  left: 50%;
  top: calc(58px + env(safe-area-inset-top, 0px));
  transform: translate(-50%, -6px);
  padding: 6px 14px;
  border-radius: 999px;
  border: 1px solid rgba(212, 175, 99, 0.48);
  background: rgba(10, 16, 28, 0.95);
  color: #f8f4e8;
  font-size: 12px;
  font-weight: 600;
  pointer-events: none;
  opacity: 0;
  transition: opacity 0.2s ease, transform 0.2s ease;
}
#${OVERLAY_ID} .njt-toast.is-show {
  opacity: 1;
  transform: translate(-50%, 0);
}

/* 设置浮层 */
#${OVERLAY_ID} .njt-drawer {
  position: absolute;
  z-index: 28;
  top: calc(var(--njt-topbar-h, calc(50px + env(safe-area-inset-top, 0px))) + 4px);
  right: 14px;
  width: min(372px, calc(100vw - 28px));
  max-height: calc(100dvh - var(--njt-topbar-h, calc(50px + env(safe-area-inset-top, 0px))) - 24px - env(safe-area-inset-bottom, 0px));
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: 14px;
  border-radius: 14px;
  border: 1px solid rgba(212, 175, 99, 0.42);
  background: rgba(11, 17, 30, 0.97);
  color: #eef2f8;
  box-shadow: 0 18px 44px rgba(0, 0, 0, 0.58);
}
#${OVERLAY_ID} .njt-drawer[hidden] { display: none !important; }
#${OVERLAY_ID} .njt-drawer h4 {
  margin: 0 0 10px;
  font-size: 13.5px;
  color: var(--njt-acc);
  display: flex;
  align-items: center;
  justify-content: space-between;
}
#${OVERLAY_ID} .njt-set-sec {
  margin: 10px 0 4px;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: var(--njt-acc);
  opacity: 0.85;
}
#${OVERLAY_ID} .njt-set-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 7px 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  font-size: 12.5px;
}
#${OVERLAY_ID} .njt-set-row:last-child { border-bottom: none; }

/* 三页签归档抽屉：剧情目录 / 本局 CG 画廊 / 名场面书签 */
#${OVERLAY_ID} .njt-history-modal {
  position: absolute;
  inset: 0;
  z-index: 29;
  display: flex;
  flex-direction: column;
  padding: calc(14px + env(safe-area-inset-top, 0px)) 16px calc(14px + env(safe-area-inset-bottom, 0px));
  background: rgba(7, 11, 20, 0.97);
  color: #eef2f8;
}
#${OVERLAY_ID} .njt-history-modal[hidden] { display: none !important; }
#${OVERLAY_ID} .njt-hist-head {
  max-width: 920px;
  width: 100%;
  margin: 0 auto;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
#${OVERLAY_ID} .njt-hist-tabs {
  display: inline-flex;
  gap: 6px;
  flex-wrap: wrap;
}
#${OVERLAY_ID} .njt-history-list {
  flex: 1 1 0%;
  min-height: 0;
  overflow-y: auto;
  max-width: 920px;
  width: 100%;
  margin: 12px auto 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
#${OVERLAY_ID} .njt-hist-card {
  padding: 12px 15px;
  border-radius: 10px;
  border: 1px solid rgba(255, 255, 255, 0.11);
  background: rgba(255, 255, 255, 0.04);
  cursor: pointer;
  transition: border-color 0.15s ease, background 0.15s ease;
}
#${OVERLAY_ID} .njt-hist-card:hover,
#${OVERLAY_ID} .njt-hist-card.is-current {
  border-color: rgba(212, 175, 99, 0.58);
  background: rgba(212, 175, 99, 0.09);
}
#${OVERLAY_ID} .njt-hist-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  font-size: 11.5px;
  color: var(--njt-acc);
  margin-bottom: 5px;
}
#${OVERLAY_ID} .njt-hist-snippet {
  font-size: 13px;
  line-height: 1.65;
  color: rgba(226, 232, 240, 0.88);
  display: -webkit-box;
  -webkit-line-clamp: 4;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
#${OVERLAY_ID} .njt-gallery-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(190px, 1fr));
  gap: 12px;
}
#${OVERLAY_ID} .njt-gal-card {
  border-radius: 10px;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: rgba(15, 23, 42, 0.84);
  display: flex;
  flex-direction: column;
}
#${OVERLAY_ID} .njt-gal-thumb {
  width: 100%;
  aspect-ratio: 4 / 3;
  object-fit: cover;
  cursor: zoom-in;
  background: #070b14;
}
#${OVERLAY_ID} .njt-gal-foot {
  padding: 8px 10px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  font-size: 11.5px;
  color: #cbd5e1;
}

/* 全屏楼层快捷编辑弹窗（代理酒馆原生保存） */
#${OVERLAY_ID} .njt-edit-modal {
  position: absolute;
  inset: 0;
  z-index: 31;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  background: rgba(4, 7, 14, 0.88);
}
#${OVERLAY_ID} .njt-edit-modal[hidden] { display: none !important; }
#${OVERLAY_ID} .njt-edit-box {
  width: min(760px, 100%);
  max-height: 86dvh;
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 16px;
  border-radius: 14px;
  border: 1px solid rgba(212, 175, 99, 0.44);
  background: #0f172a;
  color: #f1f5f9;
  box-shadow: 0 20px 54px rgba(0, 0, 0, 0.65);
}
#${OVERLAY_ID} .njt-edit-area {
  width: 100%;
  min-height: 240px;
  max-height: 58dvh;
  padding: 10px 12px;
  border-radius: 10px;
  border: 1px solid rgba(148, 163, 184, 0.28);
  background: rgba(2, 6, 23, 0.72);
  color: #f1f5f9;
  font-family: var(--njt-sans);
  font-size: 13.5px;
  line-height: 1.65;
  resize: vertical;
  outline: none;
}

/* 原图灯箱（支持画廊幻灯片切换与直达对应楼层） */
#${LB_ID} {
  position: fixed;
  inset: 0;
  z-index: 100015;
  background: rgba(4, 7, 14, 0.96);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 18px;
  cursor: zoom-out;
}
#${LB_ID} img {
  max-width: 94vw;
  max-height: 84dvh;
  object-fit: contain;
  border-radius: 8px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.75);
  cursor: default;
}
#${LB_ID}-bar {
  margin-top: 12px;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 6px 14px;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.92);
  border: 1px solid rgba(212, 175, 99, 0.36);
  color: #f8fafc;
  font-size: 12px;
  cursor: default;
}
#${LB_ID}-bar button {
  border: 1px solid rgba(255, 255, 255, 0.18);
  background: rgba(255, 255, 255, 0.08);
  color: #f8fafc;
  border-radius: 6px;
  padding: 3px 9px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}
#${LB_ID}-bar button:hover { background: rgba(255, 255, 255, 0.20); }
#${LB_ID}-tip {
  position: fixed;
  top: calc(14px + env(safe-area-inset-top, 0px));
  right: 16px;
  padding: 5px 12px;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.92);
  border: 1px solid rgba(255, 255, 255, 0.22);
  color: #f8fafc;
  font-size: 12px;
  pointer-events: none;
}

/* ===== v2.5: 点句切焦 / JRPG进战切镜 / 画中画推送 / 剧照海报 / 战局纪要 ===== */
#${OVERLAY_ID} .njt-prose .custom-cz-say,
#${OVERLAY_ID} .njt-prose .cz-say {
  cursor: pointer;
  transition: box-shadow 0.18s ease, border-color 0.18s ease, background 0.18s ease;
}
#${OVERLAY_ID} .njt-prose .is-focus-line {
  box-shadow: inset 3px 0 0 var(--njt-acc, #d4af63), 0 0 0 1px rgba(212, 175, 99, 0.32);
  border-radius: 8px;
  background: rgba(212, 175, 99, 0.08);
}

#${OVERLAY_ID} .njt-battle-cutin,
#njt-battle-cutin-curtain {
  position: fixed;
  inset: 0;
  z-index: 100035;
  pointer-events: none;
  overflow: hidden;
  contain: strict;
  display: flex;
  align-items: center;
  justify-content: center;
  background: radial-gradient(circle at 50% 50%, rgba(127, 29, 29, 0.58), rgba(4, 7, 16, 0.94));
  opacity: 0;
  transition: opacity 0.16s ease;
  font-family: "PingFang SC", "Noto Sans SC", "Microsoft YaHei", system-ui, sans-serif;
  text-shadow: none;
}
#${OVERLAY_ID} .njt-battle-cutin[hidden],
#njt-battle-cutin-curtain[hidden] { display: none !important; }
#${OVERLAY_ID} .njt-battle-cutin.is-active,
#njt-battle-cutin-curtain.is-active { opacity: 1; }
#${OVERLAY_ID} .njt-battle-cutin-band,
#njt-battle-cutin-curtain .njt-battle-cutin-band {
  width: 132%;
  padding: 22px 10%;
  transform: rotate(-4.2deg) scaleX(0.92);
  background: linear-gradient(90deg, rgba(15, 23, 42, 0.96), rgba(153, 27, 27, 0.92) 38%, rgba(212, 175, 99, 0.88) 50%, rgba(153, 27, 27, 0.92) 62%, rgba(15, 23, 42, 0.96));
  border-top: 2px solid rgba(253, 230, 138, 0.85);
  border-bottom: 2px solid rgba(253, 230, 138, 0.85);
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.75);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 20px;
  transition: transform 0.22s cubic-bezier(0.2, 0.9, 0.2, 1);
}
#${OVERLAY_ID} .njt-battle-cutin.is-active .njt-battle-cutin-band,
#njt-battle-cutin-curtain.is-active .njt-battle-cutin-band {
  transform: rotate(-4.2deg) scaleX(1);
}
#${OVERLAY_ID} .njt-cutin-avatars,
#njt-battle-cutin-curtain .njt-cutin-avatars {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
#${OVERLAY_ID} .njt-cutin-avatars img,
#njt-battle-cutin-curtain .njt-cutin-avatars img {
  width: 62px;
  height: 62px;
  border-radius: 50%;
  object-fit: cover;
  object-position: center 15%;
  border: 2px solid #fde68a;
  background: #0f172a;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.55);
}
#${OVERLAY_ID} .njt-cutin-txt,
#njt-battle-cutin-curtain .njt-cutin-txt {
  display: flex;
  flex-direction: column;
  gap: 2px;
  text-shadow: 0 3px 16px rgba(0, 0, 0, 0.72);
}
#${OVERLAY_ID} .njt-cutin-eye,
#njt-battle-cutin-curtain .njt-cutin-eye {
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.26em;
  color: #fef08a;
}
#${OVERLAY_ID} .njt-cutin-title,
#njt-battle-cutin-curtain .njt-cutin-title {
  font-family: "Noto Serif SC", "Source Han Serif SC", "Songti SC", "STSong", serif;
  font-size: clamp(22px, 3vw, 34px);
  font-weight: 900;
  color: #fff;
  letter-spacing: 0.14em;
}
#${OVERLAY_ID} .njt-cutin-sub,
#njt-battle-cutin-curtain .njt-cutin-sub {
  font-size: 12.5px;
  color: rgba(254, 249, 195, 0.92);
}

#${OVERLAY_ID} .njt-pip-stack {
  position: absolute;
  top: calc(var(--njt-topbar-h, calc(56px + env(safe-area-inset-top, 0px))) + 8px);
  right: 14px;
  z-index: 36;
  width: min(336px, calc(100vw - 24px));
  display: flex;
  flex-direction: column;
  gap: 8px;
  pointer-events: none;
}
#${OVERLAY_ID} .njt-pip-card {
  pointer-events: auto;
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 10px 12px;
  border-radius: 13px;
  border: 1px solid rgba(212, 175, 99, 0.52);
  background: linear-gradient(135deg, rgba(15, 23, 42, 0.97), rgba(11, 17, 32, 0.96));
  color: #f1f5f9;
  box-shadow: 0 14px 36px rgba(0, 0, 0, 0.52);
  cursor: pointer;
  animation: njtPipSlideIn 0.26s cubic-bezier(0.2, 0.9, 0.2, 1);
  transition: transform 0.16s ease, opacity 0.22s ease, border-color 0.16s ease;
}
#${OVERLAY_ID} .njt-pip-card:hover {
  border-color: rgba(253, 230, 138, 0.82);
  transform: translateY(-1px);
}
#${OVERLAY_ID} .njt-pip-card.is-leaving {
  opacity: 0;
  transform: translateX(22px);
}
@keyframes njtPipSlideIn {
  from { opacity: 0; transform: translateX(24px) scale(0.96); }
  to { opacity: 1; transform: translateX(0) scale(1); }
}
#${OVERLAY_ID} .njt-pip-av {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  flex: 0 0 38px;
  object-fit: cover;
  object-position: center 15%;
  border: 1.5px solid rgba(212, 175, 99, 0.72);
  background: rgba(30, 41, 59, 0.9);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
}
#${OVERLAY_ID} .njt-pip-body {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
#${OVERLAY_ID} .njt-pip-tag {
  font-size: 10.5px;
  font-weight: 700;
  color: #fde68a;
  letter-spacing: 0.04em;
}
#${OVERLAY_ID} .njt-pip-title {
  font-size: 12.5px;
  font-weight: 700;
  color: #f8fafc;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
#${OVERLAY_ID} .njt-pip-desc {
  font-size: 11.5px;
  line-height: 1.45;
  color: rgba(203, 213, 225, 0.88);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
#${OVERLAY_ID} .njt-pip-close {
  border: none;
  background: transparent;
  color: #94a3b8;
  font-size: 14px;
  line-height: 1;
  padding: 2px 4px;
  cursor: pointer;
  flex: 0 0 auto;
}
#${OVERLAY_ID} .njt-pip-close:hover { color: #f8fafc; }

#${OVERLAY_ID} .njt-battle-card {
  padding: 13px 15px;
  border-radius: 11px;
  border: 1px solid rgba(212, 175, 99, 0.34);
  background: linear-gradient(135deg, rgba(15, 23, 42, 0.86), rgba(30, 27, 46, 0.72));
  display: flex;
  flex-direction: column;
  gap: 8px;
}
#${OVERLAY_ID} .njt-battle-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}
#${OVERLAY_ID} .njt-battle-stamp {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 26px;
  height: 24px;
  padding: 0 7px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 800;
  background: rgba(212, 175, 99, 0.22);
  border: 1px solid rgba(212, 175, 99, 0.65);
  color: #fde68a;
}
#${OVERLAY_ID} .njt-battle-stamp.is-lose {
  background: rgba(239, 68, 68, 0.2);
  border-color: rgba(248, 113, 113, 0.65);
  color: #fecaca;
}
#${OVERLAY_ID} .njt-battle-stats {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  font-size: 11.5px;
  color: #cbd5e1;
}
#${OVERLAY_ID} .njt-battle-stat-chip {
  padding: 2px 8px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.12);
}

#${OVERLAY_ID} .njt-poster-modal {
  position: absolute;
  inset: 0;
  z-index: 33;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  background: rgba(4, 7, 14, 0.90);
}
#${OVERLAY_ID} .njt-poster-modal[hidden] { display: none !important; }
#${OVERLAY_ID} .njt-poster-box {
  width: min(920px, 100%);
  max-height: 90dvh;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 16px;
  border-radius: 14px;
  border: 1px solid rgba(212, 175, 99, 0.48);
  background: #0b1222;
  color: #f1f5f9;
  box-shadow: 0 24px 64px rgba(0, 0, 0, 0.72);
}
#${OVERLAY_ID} .njt-poster-preview-wrap {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 10px;
  border-radius: 10px;
  background: rgba(2, 6, 23, 0.78);
  border: 1px solid rgba(148, 163, 184, 0.2);
}
#${OVERLAY_ID} .njt-poster-canvas {
  max-width: 100%;
  max-height: 46dvh;
  width: auto;
  height: auto;
  border-radius: 6px;
  box-shadow: 0 12px 36px rgba(0, 0, 0, 0.6);
}
#${OVERLAY_ID} .njt-poster-quote {
  width: 100%;
  min-height: 62px;
  padding: 8px 10px;
  border-radius: 8px;
  border: 1px solid rgba(148, 163, 184, 0.28);
  background: rgba(2, 6, 23, 0.72);
  color: #f8fafc;
  font-family: var(--njt-serif);
  font-size: 13.5px;
  line-height: 1.55;
  resize: vertical;
  outline: none;
}
@media (max-width: 680px) {
  #${OVERLAY_ID} .njt-pip-stack {
    left: 10px;
    right: 10px;
    width: auto;
    top: calc(var(--njt-topbar-h, calc(56px + env(safe-area-inset-top, 0px))) + 8px);
  }
}

/* ===== v3.0: 可触摸3人活舞台 / 剧场名片卡 / 卡司胶囊条 / 肩头飘字 / 思考胶囊 / 16类演出升维 / 电影院2.35:1 / 轻小说皮肤 / 导演台 / 番剧连播 / 归档筛选 ===== */

/* #1 思考链幕后排练胶囊与弹出面板 */
#${OVERLAY_ID} .njt-thinking-pill {
  position: absolute;
  z-index: 14;
  left: 12px;
  top: 12px;
  pointer-events: auto;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 11px;
  border-radius: 999px;
  border: 1px solid rgba(148, 163, 184, 0.34);
  background: rgba(9, 14, 26, 0.88);
  color: #cbd5e1;
  font-size: 11px;
  font-weight: 600;
  cursor: pointer;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.38);
  transition: border-color 0.16s ease, color 0.16s ease;
}
#${OVERLAY_ID} .njt-thinking-pill:hover {
  border-color: var(--njt-acc);
  color: #fde68a;
}
#${OVERLAY_ID}[data-mode="galgame"] .njt-thinking-pill {
  top: calc(92px + env(safe-area-inset-top, 0px));
}
#${OVERLAY_ID}[data-mode="cinema"] .njt-thinking-pill {
  top: calc(clamp(48px, 7.2dvh, 64px) + 8px + env(safe-area-inset-top, 0px));
}
#${OVERLAY_ID} .njt-thinking-pill[hidden] { display: none !important; }
#${OVERLAY_ID} .njt-thinking-pop {
  position: absolute;
  z-index: 37;
  left: 12px;
  top: calc(var(--njt-topbar-h, calc(56px + env(safe-area-inset-top, 0px))) + 8px);
  width: min(440px, calc(100vw - 24px));
  max-height: min(56dvh, calc(100dvh - 110px));
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 11px 13px;
  border-radius: 12px;
  border: 1px solid rgba(212, 175, 99, 0.44);
  background: rgba(8, 13, 24, 0.96);
  color: #cbd5e1;
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.62);
}
#${OVERLAY_ID}[data-mode="galgame"] .njt-thinking-pop {
  top: calc(var(--njt-topbar-h, calc(56px + env(safe-area-inset-top, 0px))) + 8px);
}
#${OVERLAY_ID}[data-mode="cinema"] .njt-thinking-pop {
  top: calc(var(--njt-topbar-h, calc(56px + env(safe-area-inset-top, 0px))) + 8px);
}
#${OVERLAY_ID} .njt-thinking-pop[hidden] { display: none !important; }
#${OVERLAY_ID} .njt-thinking-pop-body {
  overflow-y: auto;
  font-size: 12px;
  line-height: 1.65;
  white-space: pre-wrap;
  word-break: break-word;
  color: rgba(203, 213, 225, 0.86);
  max-height: 220px;
}

/* #1 VN 流式实况增量提示徽标 */
#${OVERLAY_ID} .njt-vn-live-tag {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 10.5px;
  padding: 1px 7px;
  border-radius: 999px;
  background: rgba(56, 189, 248, 0.16);
  border: 1px solid rgba(56, 189, 248, 0.36);
  color: #7dd3fc;
}

/* #3 可触摸活舞台：立绘点击态 + 3人修罗场C位梯形站位 + 卡司头像胶囊条 + 剧场名片浮卡 + 肩头飘字 */
#${OVERLAY_ID} .njt-sprite-slot {
  pointer-events: auto;
  cursor: pointer;
}
#${OVERLAY_ID} .njt-sprite-slot:hover .njt-sprite-img {
  border-color: rgba(253, 230, 138, 0.72);
}
#${OVERLAY_ID}[data-sprite-count="3"] .njt-sprite-stage {
  gap: 10px;
}
#${OVERLAY_ID}[data-sprite-count="3"] .njt-sprite-slot {
  max-width: 31%;
  max-height: 70%;
}
#${OVERLAY_ID}[data-sprite-count="3"] .njt-sprite-slot.is-speaking {
  max-width: 36%;
  max-height: 78%;
  transform: translateY(-8px) scale(1.05);
  z-index: 3;
}
#${OVERLAY_ID}[data-sprite-count="3"] .njt-sprite-slot.is-listening {
  transform: translateY(10px) scale(0.90);
  opacity: 0.78;
}
@media (max-width: 720px) {
  #${OVERLAY_ID}[data-sprite-count="3"] .njt-sprite-slot.is-listening:last-child {
    display: none;
  }
  #${OVERLAY_ID}[data-sprite-count="3"] .njt-sprite-slot {
    max-width: 46%;
  }
}

#${OVERLAY_ID} .njt-cast-strip {
  position: absolute;
  z-index: 13;
  right: 12px;
  top: 12px;
  display: flex;
  align-items: center;
  gap: 5px;
  max-width: min(72%, 440px);
  overflow-x: auto;
  scrollbar-width: none;
  padding: 2px;
  pointer-events: auto;
}
#${OVERLAY_ID} .njt-cast-strip::-webkit-scrollbar { display: none; }
#${OVERLAY_ID}[data-mode="galgame"] .njt-cast-strip {
  top: calc(92px + env(safe-area-inset-top, 0px));
}
#${OVERLAY_ID}[data-mode="cinema"] .njt-cast-strip {
  top: calc(clamp(48px, 7.2dvh, 64px) + 8px + env(safe-area-inset-top, 0px));
}
#${OVERLAY_ID}[data-ui-hidden="1"] .njt-cast-strip,
#${OVERLAY_ID}[data-ui-hidden="1"] .njt-thinking-pill,
#${OVERLAY_ID}[data-ui-hidden="1"] .njt-thinking-pop,
#${OVERLAY_ID}[data-ui-hidden="1"] .njt-char-card,
#${OVERLAY_ID}[data-ui-hidden="1"] .njt-replay-hud {
  opacity: 0 !important;
  pointer-events: none !important;
}
#${OVERLAY_ID} .njt-cast-strip[hidden] { display: none !important; }
#${OVERLAY_ID} .njt-cast-pill {
  flex: 0 0 auto;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 9px 3px 4px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.18);
  background: rgba(8, 13, 24, 0.88);
  color: #e2e8f0;
  font-size: 11px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
  transition: border-color 0.16s ease, background 0.16s ease, transform 0.12s ease;
}
#${OVERLAY_ID} .njt-cast-pill:hover {
  border-color: var(--njt-acc);
  transform: translateY(-1px);
}
#${OVERLAY_ID} .njt-cast-pill.is-active {
  border-color: rgba(253, 230, 138, 0.82);
  background: rgba(212, 175, 99, 0.24);
  color: #fef3c7;
}
#${OVERLAY_ID} .njt-cast-av {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  object-fit: cover;
  object-position: center 15%;
  background: rgba(30, 41, 59, 0.9);
  border: 1px solid rgba(212, 175, 99, 0.55);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 10px;
}

#${OVERLAY_ID} .njt-char-card {
  position: absolute;
  z-index: 38;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  width: min(370px, calc(100vw - 24px));
  max-height: calc(100dvh - 36px);
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 14px 15px;
  border-radius: 14px;
  border: 1px solid rgba(212, 175, 99, 0.56);
  background: linear-gradient(155deg, rgba(11, 17, 30, 0.98), rgba(17, 24, 42, 0.97));
  color: #f1f5f9;
  box-shadow: 0 22px 56px rgba(0, 0, 0, 0.72);
  pointer-events: auto;
}
#${OVERLAY_ID} .njt-char-card[hidden] { display: none !important; }
#${OVERLAY_ID} .njt-char-head {
  display: flex;
  align-items: center;
  gap: 11px;
}
#${OVERLAY_ID} .njt-char-avatar {
  width: 56px;
  height: 56px;
  border-radius: 12px;
  object-fit: cover;
  object-position: center 18%;
  border: 1.5px solid rgba(212, 175, 99, 0.68);
  background: #0b1222;
  flex: 0 0 56px;
}
#${OVERLAY_ID} .njt-char-meta {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 3px;
}
#${OVERLAY_ID} .njt-char-name {
  font-family: var(--njt-serif);
  font-size: 16px;
  font-weight: 700;
  color: #fde68a;
}
#${OVERLAY_ID} .njt-char-sub {
  font-size: 11.5px;
  color: #94a3b8;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
#${OVERLAY_ID} .njt-char-stats {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
#${OVERLAY_ID} .njt-char-stat {
  font-size: 11.5px;
  padding: 3px 9px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.13);
  color: #e2e8f0;
}
#${OVERLAY_ID} .njt-char-acts {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
#${OVERLAY_ID} .njt-char-moods {
  display: flex;
  flex-wrap: nowrap;
  overflow-x: auto;
  gap: 5px;
  padding: 4px 0 2px;
  scrollbar-width: thin;
}
#${OVERLAY_ID} .njt-char-mood-btn {
  flex: 0 0 auto;
  padding: 3px 9px;
  border-radius: 999px;
  border: 1px solid rgba(148, 163, 184, 0.28);
  background: rgba(255, 255, 255, 0.05);
  color: #cbd5e1;
  font-size: 11px;
  cursor: pointer;
  white-space: nowrap;
}
#${OVERLAY_ID} .njt-char-mood-btn.is-active,
#${OVERLAY_ID} .njt-char-mood-btn:hover {
  border-color: var(--njt-acc);
  background: rgba(212, 175, 99, 0.22);
  color: #fef3c7;
}

@keyframes njtDeltaRise {
  0% { opacity: 0; transform: translate(-50%, 8px) scale(0.9); }
  18% { opacity: 1; transform: translate(-50%, -2px) scale(1.04); }
  78% { opacity: 1; transform: translate(-50%, -26px) scale(1); }
  100% { opacity: 0; transform: translate(-50%, -44px) scale(0.96); }
}
#${OVERLAY_ID} .njt-delta-layer {
  position: absolute;
  inset: 0;
  z-index: 16;
  pointer-events: none;
  overflow: hidden;
}
#${OVERLAY_ID} .njt-delta-float {
  position: absolute;
  padding: 4px 11px;
  border-radius: 999px;
  font-size: 12.5px;
  font-weight: 800;
  letter-spacing: 0.04em;
  white-space: nowrap;
  border: 1px solid rgba(253, 230, 138, 0.72);
  background: rgba(10, 16, 28, 0.94);
  color: #fde68a;
  box-shadow: 0 8px 22px rgba(0, 0, 0, 0.48);
  animation: njtDeltaRise 2.1s cubic-bezier(0.2, 0.85, 0.25, 1) forwards;
}
#${OVERLAY_ID} .njt-delta-float.is-pos {
  border-color: rgba(244, 114, 182, 0.82);
  color: #fbcfe8;
  background: rgba(80, 15, 45, 0.92);
}
#${OVERLAY_ID} .njt-delta-float.is-neg {
  border-color: rgba(248, 113, 113, 0.82);
  color: #fecaca;
  background: rgba(69, 10, 10, 0.92);
}
#${OVERLAY_ID} .njt-delta-float.is-good {
  border-color: rgba(52, 211, 153, 0.82);
  color: #a7f3d0;
  background: rgba(6, 78, 59, 0.92);
}

/* #4 16 类原生演出标签 · 整屏升维演出（零阻断 pointer-events:none） */
#${OVERLAY_ID} .njt-stage[data-choreo="shuraba"]::after {
  content: "";
  position: absolute;
  inset: 0;
  z-index: 5;
  pointer-events: none;
  background:
    linear-gradient(90deg, rgba(220, 38, 38, 0.24) 0%, transparent 24%, transparent 76%, rgba(37, 99, 235, 0.24) 100%);
  box-shadow: inset 0 0 42px rgba(220, 38, 38, 0.22);
}
#${OVERLAY_ID} .njt-stage[data-choreo="shuraba"] .njt-sprite-slot:first-child {
  transform: translateX(-4px) rotate(-1.6deg);
}
#${OVERLAY_ID} .njt-stage[data-choreo="shuraba"] .njt-sprite-slot:last-child {
  transform: translateX(4px) rotate(1.6deg);
}
#${OVERLAY_ID} .njt-stage[data-choreo="corridor"]::after {
  content: "";
  position: absolute;
  inset: 0;
  z-index: 5;
  pointer-events: none;
  background: radial-gradient(circle at 50% 50%, transparent 45%, rgba(124, 58, 237, 0.24) 100%);
}
#${OVERLAY_ID} .njt-choreo-banner {
  position: absolute;
  z-index: 15;
  left: 50%;
  top: 15%;
  transform: translate(-50%, -10px) scale(0.96);
  width: min(88%, 500px);
  padding: 13px 22px;
  border-radius: 12px;
  border: 1.5px solid rgba(253, 230, 138, 0.78);
  background: linear-gradient(135deg, rgba(24, 18, 8, 0.95), rgba(54, 38, 12, 0.93) 50%, rgba(18, 14, 8, 0.95));
  box-shadow: 0 18px 44px rgba(0, 0, 0, 0.62), inset 0 1px 0 rgba(255, 255, 255, 0.22);
  text-align: center;
  pointer-events: none;
  opacity: 0;
  transition: opacity 0.32s ease, transform 0.32s ease;
}
#${OVERLAY_ID} .njt-choreo-banner.is-show {
  opacity: 1;
  transform: translate(-50%, 0) scale(1);
}
#${OVERLAY_ID} .njt-choreo-banner[data-choreo-kind="loot"] {
  border-color: rgba(52, 211, 153, 0.82);
  background: linear-gradient(135deg, rgba(6, 36, 30, 0.95), rgba(14, 58, 48, 0.93));
}
#${OVERLAY_ID} .njt-choreo-banner[data-choreo-kind="shuraba"] {
  border-color: rgba(248, 113, 113, 0.82);
  background: linear-gradient(90deg, rgba(69, 10, 10, 0.94), rgba(15, 23, 42, 0.94) 50%, rgba(23, 37, 84, 0.94));
}
#${OVERLAY_ID} .njt-choreo-eye {
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.24em;
  color: #fde68a;
  margin-bottom: 3px;
}
#${OVERLAY_ID} .njt-choreo-title {
  font-family: var(--njt-serif);
  font-size: 18px;
  font-weight: 800;
  color: #fffbeb;
  letter-spacing: 0.08em;
}
#${OVERLAY_ID} .njt-choreo-sub {
  margin-top: 4px;
  font-size: 12px;
  color: rgba(254, 243, 199, 0.88);
}

#${OVERLAY_ID} .njt-dice-badge {
  position: absolute;
  z-index: 15;
  right: 14px;
  bottom: 58px;
  pointer-events: none;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 13px;
  border-radius: 10px;
  border: 1.5px solid rgba(212, 175, 99, 0.68);
  background: rgba(10, 16, 28, 0.94);
  color: #fde68a;
  font-size: 12px;
  font-weight: 800;
  box-shadow: 0 10px 26px rgba(0, 0, 0, 0.55);
  opacity: 0;
  transform: translateY(8px);
  transition: opacity 0.24s ease, transform 0.24s ease;
}
#${OVERLAY_ID} .njt-dice-badge.is-show {
  opacity: 1;
  transform: translateY(0);
}
#${OVERLAY_ID} .njt-dice-badge[data-dice-tier="crit"] {
  border-color: #facc15;
  background: linear-gradient(135deg, rgba(113, 63, 18, 0.95), rgba(161, 98, 7, 0.92));
  color: #fef9c3;
}
#${OVERLAY_ID} .njt-dice-badge[data-dice-tier="fumble"] {
  border-color: #f87171;
  background: linear-gradient(135deg, rgba(127, 29, 29, 0.95), rgba(69, 10, 10, 0.94));
  color: #fecaca;
}

/* #5 电影院 2.35:1 宽银幕模式 (data-mode="cinema") */
#${OVERLAY_ID} .njt-cinema-matte-top,
#${OVERLAY_ID} .njt-cinema-matte-bot {
  display: none;
  position: absolute;
  left: 0;
  right: 0;
  z-index: 10;
  background: #000000;
  pointer-events: none;
}
#${OVERLAY_ID}[data-mode="cinema"] .njt-cinema-matte-top {
  display: block;
  top: 0;
  height: clamp(48px, 7.2dvh, 64px);
  border-bottom: 1px solid rgba(212, 175, 99, 0.26);
}
#${OVERLAY_ID}[data-mode="cinema"] .njt-cinema-matte-bot {
  display: block;
  bottom: 0;
  height: clamp(34px, 7dvh, 62px);
  border-top: 1px solid rgba(212, 175, 99, 0.26);
}
#${OVERLAY_ID}[data-mode="cinema"] .njt-topbar {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  background: rgba(0, 0, 0, 0.84);
  border-bottom-color: rgba(255, 255, 255, 0.08);
  opacity: 0.72;
}
#${OVERLAY_ID}[data-mode="cinema"] .njt-topbar:hover,
#${OVERLAY_ID}[data-mode="cinema"] .njt-topbar:focus-within {
  opacity: 1;
  background: rgba(0, 0, 0, 0.96);
}
@media (pointer: coarse), (max-width: 780px) {
  #${OVERLAY_ID}[data-mode="galgame"] .njt-topbar,
  #${OVERLAY_ID}[data-mode="cinema"] .njt-topbar {
    opacity: 1 !important;
    background: linear-gradient(180deg, rgba(8, 12, 22, 0.96), rgba(8, 12, 22, 0.88));
  }
}
#${OVERLAY_ID}[data-mode="cinema"] .njt-stage {
  position: absolute;
  inset: 0;
  z-index: 1;
  background: #000;
}
#${OVERLAY_ID}[data-mode="cinema"] .njt-stage-empty {
  padding-bottom: 30vh;
}
#${OVERLAY_ID}[data-mode="cinema"] .njt-sprite-stage {
  align-items: center;
  padding: clamp(50px, 9dvh, 76px) 24px calc(min(38dvh, 340px) + 18px);
}
#${OVERLAY_ID}[data-mode="cinema"] .njt-stage-tools {
  top: calc(max(var(--njt-topbar-h, calc(50px + env(safe-area-inset-top, 0px))), clamp(48px, 7.2dvh, 64px)) + 8px);
  bottom: auto;
  z-index: 12;
}
#${OVERLAY_ID}[data-mode="cinema"] .njt-choreo-banner {
  top: 22%;
}
#${OVERLAY_ID}[data-mode="galgame"] .njt-dice-badge,
#${OVERLAY_ID}[data-mode="cinema"] .njt-dice-badge {
  bottom: calc(min(32dvh, 278px) + 14px);
}
#${OVERLAY_ID}[data-mode="cinema"] .njt-story-wrap {
  position: absolute;
  z-index: 14;
  left: 50%;
  bottom: calc(8px + env(safe-area-inset-bottom, 0px));
  transform: translateX(-50%);
  width: min(920px, calc(100vw - 24px));
  height: min(38dvh, 340px);
  max-height: calc(100dvh - 86px);
  border-radius: 12px;
  border: 1px solid rgba(212, 175, 99, 0.34);
  background: linear-gradient(180deg, rgba(4, 6, 12, 0.78), rgba(0, 0, 0, 0.94));
  color: #f8fafc;
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.72);
}
#${OVERLAY_ID}[data-mode="cinema"] .njt-story-head {
  padding: 5px 12px;
  border-bottom-color: rgba(255, 255, 255, 0.08);
}
#${OVERLAY_ID}[data-mode="cinema"] .njt-story-scroll {
  padding: 8px 18px 10px;
}
#${OVERLAY_ID}[data-mode="cinema"] .njt-vn-body {
  text-align: center;
  font-size: calc(var(--njt-font-size) + 2px);
  letter-spacing: 0.04em;
  text-shadow: 0 2px 10px rgba(0, 0, 0, 0.85);
}
#${OVERLAY_ID}[data-mode="cinema"] .njt-vn-head {
  justify-content: center;
}
#${OVERLAY_ID}[data-mode="cinema"] .njt-prose {
  max-width: 64ch;
  text-align: left;
  background: transparent !important;
  border: none !important;
  box-shadow: none !important;
  padding: 4px 6px !important;
}
#${OVERLAY_ID}[data-mode="cinema"] .njt-prose .njt-cinema-top,
#${OVERLAY_ID}[data-mode="cinema"] .njt-prose .njt-cinema-ruler,
#${OVERLAY_ID}[data-mode="cinema"] .njt-prose .njt-cinema-spine,
#${OVERLAY_ID}[data-mode="cinema"] .njt-prose .njt-cinema-stamp,
#${OVERLAY_ID}[data-mode="cinema"] .njt-prose .njt-cinema-bot {
  display: none !important;
}
#${OVERLAY_ID}[data-mode="galgame"][data-fs-toast-guard="1"] .njt-story-wrap,
#${OVERLAY_ID}[data-mode="cinema"][data-fs-toast-guard="1"] .njt-story-wrap {
  bottom: calc(88px + env(safe-area-inset-bottom, 0px));
  transition: bottom 0.2s ease;
}
#${OVERLAY_ID}[data-mode="read"][data-fs-toast-guard="1"] .njt-composer {
  margin-bottom: 84px;
  transition: margin-bottom 0.2s ease;
}
#${OVERLAY_ID}[data-mode="cinema"] .njt-composer {
  padding: 5px 10px 6px;
  background: rgba(0, 0, 0, 0.6);
}
@media (max-width: 640px) {
  #${OVERLAY_ID}[data-mode="cinema"] .njt-story-wrap {
    width: calc(100vw - 14px);
    height: min(38dvh, 300px);
  }
  #${OVERLAY_ID}[data-mode="cinema"] .njt-sprite-stage {
    align-items: center;
    padding: 56px 12px 42dvh;
  }
}

/* #5 轻小说精装排版皮肤 (data-prose-style="novel") */
#${OVERLAY_ID}[data-prose-style="novel"] .njt-prose {
  position: relative;
  max-width: 62ch;
  padding: 26px 30px 28px;
  border-radius: 6px;
  line-height: 2.02;
  letter-spacing: 0.03em;
  font-family: var(--njt-serif);
}
#${OVERLAY_ID}[data-prose-style="novel"][data-theme="dark"] .njt-prose {
  background: linear-gradient(180deg, #12151e 0%, #0f121a 100%);
  border: 1px solid rgba(217, 186, 130, 0.24);
  border-top: 2px solid rgba(217, 186, 130, 0.56);
  border-bottom: 2px solid rgba(217, 186, 130, 0.36);
  color: #ebe6dc;
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.38);
}
#${OVERLAY_ID}[data-prose-style="novel"][data-theme="paper"] .njt-prose {
  background: linear-gradient(180deg, #fdfaf2 0%, #f7f1e3 100%);
  border: 1px solid rgba(138, 102, 42, 0.24);
  border-top: 2px solid #9a7438;
  border-bottom: 2px solid rgba(154, 116, 56, 0.45);
  color: #2c241b;
  box-shadow: 0 8px 24px rgba(44, 36, 27, 0.08);
}
#${OVERLAY_ID}[data-prose-style="novel"] .njt-prose p.njt-narr-block {
  text-indent: 2em;
  margin-bottom: 0.95em;
}
#${OVERLAY_ID}[data-prose-style="novel"] .njt-prose .custom-cz-say,
#${OVERLAY_ID}[data-prose-style="novel"] .njt-prose .cz-say {
  text-indent: 0;
  border-radius: 4px;
  border-left: 3px solid var(--njt-acc, #d4af63);
}
@media (max-width: 640px) {
  #${OVERLAY_ID}[data-prose-style="novel"] .njt-prose {
    padding: 18px 16px 20px;
  }
}

/* #5 台词纯享滤镜 (data-only-dialogue="1") */
#${OVERLAY_ID}[data-only-dialogue="1"] .njt-prose .njt-narr-block {
  display: none !important;
}

/* #5 可折叠导演快捷台 (.njt-director-bar) */
#${OVERLAY_ID} .njt-director-bar {
  flex: 0 0 auto;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 5px;
  padding: 6px 14px;
  border-top: 1px dashed var(--njt-line);
  background: rgba(8, 13, 24, 0.56);
}
#${OVERLAY_ID}[data-theme="paper"] .njt-director-bar {
  background: rgba(24, 41, 71, 0.04);
}
#${OVERLAY_ID} .njt-director-bar[hidden] { display: none !important; }
#${OVERLAY_ID} .njt-dir-chip {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px 9px;
  border-radius: 999px;
  border: 1px solid rgba(212, 175, 99, 0.36);
  background: rgba(212, 175, 99, 0.12);
  color: #fde68a;
  font-size: 11.5px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
  transition: background 0.14s ease, border-color 0.14s ease;
}
#${OVERLAY_ID}[data-theme="paper"] .njt-dir-chip {
  background: rgba(24, 41, 71, 0.06);
  border-color: rgba(24, 41, 71, 0.22);
  color: #182947;
}
#${OVERLAY_ID} .njt-dir-chip:hover {
  background: rgba(212, 175, 99, 0.24);
  border-color: rgba(253, 230, 138, 0.72);
}
#${OVERLAY_ID} .njt-dir-del {
  border: none;
  background: transparent;
  color: inherit;
  opacity: 0.62;
  font-size: 12px;
  line-height: 1;
  padding: 0 2px;
  cursor: pointer;
}
#${OVERLAY_ID} .njt-dir-del:hover { opacity: 1; color: #f87171; }
#${OVERLAY_ID} .njt-dir-add-input {
  width: 126px;
  height: 24px;
  padding: 2px 8px;
  border-radius: 999px;
  border: 1px solid var(--njt-acc);
  background: rgba(15, 23, 42, 0.9);
  color: #f8fafc;
  font-size: 11.5px;
  outline: none;
}

/* #6 番剧连播 HUD + 归档多维筛选工具条 & 卡司戏份榜 */
#${OVERLAY_ID} .njt-replay-hud {
  position: absolute;
  z-index: 17;
  left: 50%;
  top: 12px;
  transform: translateX(-50%);
  pointer-events: auto;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 5px 12px;
  border-radius: 999px;
  border: 1px solid rgba(253, 230, 138, 0.68);
  background: linear-gradient(135deg, rgba(15, 23, 42, 0.95), rgba(30, 27, 46, 0.94));
  color: #fef3c7;
  font-size: 11.5px;
  font-weight: 700;
  box-shadow: 0 10px 28px rgba(0, 0, 0, 0.54);
  white-space: nowrap;
}
#${OVERLAY_ID}[data-mode="galgame"] .njt-replay-hud {
  top: calc(54px + env(safe-area-inset-top, 0px));
}
#${OVERLAY_ID}[data-mode="cinema"] .njt-replay-hud {
  top: calc(clamp(48px, 7.2dvh, 64px) + 8px + env(safe-area-inset-top, 0px));
}
#${OVERLAY_ID} .njt-replay-hud[hidden] { display: none !important; }

#${OVERLAY_ID} .njt-archive-toolbar {
  max-width: 920px;
  width: 100%;
  margin: 10px auto 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
#${OVERLAY_ID} .njt-archive-toolbar[hidden] { display: none !important; }
#${OVERLAY_ID} .njt-archive-filter-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
}
#${OVERLAY_ID} .njt-archive-search {
  flex: 1 1 180px;
  min-width: 140px;
  height: 30px;
  padding: 4px 11px;
  border-radius: 8px;
  border: 1px solid rgba(148, 163, 184, 0.28);
  background: rgba(15, 23, 42, 0.85);
  color: #f8fafc;
  font-size: 12.5px;
  outline: none;
}
#${OVERLAY_ID} .njt-archive-search:focus {
  border-color: var(--njt-acc);
}
#${OVERLAY_ID} .njt-cast-stats {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  padding: 8px 10px;
  border-radius: 10px;
  border: 1px solid rgba(212, 175, 99, 0.24);
  background: rgba(15, 23, 42, 0.68);
}
#${OVERLAY_ID} .njt-cast-stat-pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 9px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  background: rgba(255, 255, 255, 0.05);
  color: #e2e8f0;
  font-size: 11.5px;
  cursor: pointer;
}
#${OVERLAY_ID} .njt-cast-stat-pill:hover,
#${OVERLAY_ID} .njt-cast-stat-pill.is-active {
  border-color: rgba(253, 230, 138, 0.78);
  background: rgba(212, 175, 99, 0.22);
  color: #fef3c7;
}
    `;
    (doc.head || doc.documentElement).appendChild(st);
  }

  // ===== 2. #chat 只读采集与零冲突图片提取 =====
  const FLOOR_WINDOW_STEP = 20;
  const CAST_LRU_MAX = 80;

  function getSwipeIdForNode(node) {
    if (!node) return '0';
    const attr = node.getAttribute('swipeid') || (node.dataset && node.dataset.swipeid);
    if (attr != null && attr !== '') return String(attr);
    const sc = node.querySelector('.swipes-counter');
    return sc && sc.textContent ? sc.textContent.trim() : '0';
  }

  function getCachedFloorCast(cur, mvuStat) {
    if (!cur || !cur.node) return [];
    const swipeId = getSwipeIdForNode(cur.node);
    const textLen = cur.mesText && cur.mesText.textContent ? cur.mesText.textContent.length : 0;
    const key = `${cur.mesId}|${swipeId}|${textLen}`;
    if (state.castLru && state.castLru.has(key)) {
      const hit = state.castLru.get(key);
      state.castLru.delete(key);
      state.castLru.set(key, hit);
      return hit;
    }
    const cast = extractFloorCast(cur.node, cur.mesText, mvuStat);
    if (state.castLru) {
      state.castLru.set(key, cast);
      if (state.castLru.size > CAST_LRU_MAX) {
        const oldest = state.castLru.keys().next().value;
        if (oldest !== undefined) state.castLru.delete(oldest);
      }
    }
    return cast;
  }

  function getChatMessages(opts) {
    const chat = doc.getElementById('chat');
    if (!chat) {
      if (state) state.totalChatFloors = 0;
      return [];
    }
    const nodes = chat.querySelectorAll('.mes');
    const fullCount = nodes.length;
    if (state) state.totalChatFloors = fullCount;
    const full = Boolean(opts && opts.full);
    const winLimit = full ? fullCount : Math.max(FLOOR_WINDOW_STEP, (state && state.floorWindowCount) || FLOOR_WINDOW_STEP);
    const startIdx = Math.max(0, fullCount - winLimit);
    const out = [];
    for (let i = startIdx; i < fullCount; i++) {
      const m = nodes[i];
      if (!m) continue;
      if (m.getAttribute('is_system') === 'true' && !m.querySelector('.mes_text')) continue;
      const mesText = m.querySelector('.mes_text');
      const nameEl = m.querySelector('.name_text, .ch_name');
      const isUser = m.getAttribute('is_user') === 'true';
      const mesId = m.getAttribute('mesid') != null ? String(m.getAttribute('mesid')) : String(i);
      const speaker = (nameEl && nameEl.textContent ? nameEl.textContent.trim() : '') || (isUser ? '你' : getCardDisplayName());
      out.push({
        index: out.length,
        globalIndex: i,
        mesId,
        isUser,
        speaker,
        node: m,
        mesText
      });
    }
    return out;
  }

  function isLikelyStoryImage(img) {
    if (!img || img.tagName !== 'IMG') return false;
    if (img.dataset && img.dataset.czFaceImg === '1') return false;
    if (img.closest('.avatar, .mesAvatarWrapper, .mes_buttons, .extraMesButtons, .swipes-counter, .nj-status-bar, .custom-cz-face, .cz-face, .custom-cz-img, .cz-img')) return false;
    const src = (img.currentSrc || img.getAttribute('src') || img.getAttribute('data-src') || '').trim();
    if (!src || src.startsWith('data:image/svg+xml')) return false;
    if (img.complete && img.naturalWidth === 0) return false;
    // 排除明确的小图标
    const w = img.naturalWidth || img.width || 0;
    const h = img.naturalHeight || img.height || 0;
    if (w > 0 && h > 0 && Math.max(w, h) < 96) return false;
    const cls = (img.className || '').toLowerCase();
    if (/emoji|icon|sticker-mini|badge|avatar/.test(cls)) return false;
    return true;
  }

  function extractImagesFromMessage(mesNode) {
    if (!mesNode) return [];
    const imgs = mesNode.querySelectorAll('img');
    const seen = new Set();
    const list = [];
    for (let i = 0; i < imgs.length; i++) {
      const img = imgs[i];
      if (!isLikelyStoryImage(img)) continue;
      const rawSrc = (img.getAttribute('src') || img.getAttribute('data-src') || '').trim();
      const src = (img.currentSrc || rawSrc).trim();
      if (!src || seen.has(src)) continue;
      seen.add(src);
      list.push({
        src,
        rawSrc,
        alt: img.getAttribute('alt') || ''
      });
    }
    return list;
  }

  function getFastFloorHead(mesText) {
    if (!mesText) return '';
    try {
      const first = mesText.firstElementChild;
      if (first && first.tagName !== 'PRE' && first.tagName !== 'CODE' && first.tagName !== 'SCRIPT' && first.tagName !== 'STYLE') {
        const t = String(first.textContent || '').trim();
        if (t) return t.slice(0, 32);
      }
      if (mesText.firstChild && mesText.firstChild.nodeType === 3) {
        const t = String(mesText.firstChild.nodeValue || '').trim();
        if (t) return t.slice(0, 32);
      }
      return 'el:' + (mesText.childElementCount || 0);
    } catch (_) {
      return '';
    }
  }

  function isOpeningFormMessage(mesText, activeIdx) {
    if (!mesText) return false;
    try {
      if (mesText.querySelector && mesText.querySelector('#chord-opening-root, .chord-opening-wrap, .opening-form-root, #skyShell, .sky-shell')) {
        return true;
      }
      if (activeIdx === 0) {
        const h1 = mesText.querySelector && mesText.querySelector('h1, h2');
        if (h1 && /命定出生调律舱|千夏入城登记簿|30秒极速开局|开局调律|开局配置/i.test(String(h1.textContent || '').slice(0, 120))) {
          return true;
        }
        const pre = mesText.querySelector && mesText.querySelector('pre');
        if (pre) {
          const codeNode = pre.querySelector('code') || pre;
          const firstTxt = codeNode.firstChild && codeNode.firstChild.nodeType === 3 ? String(codeNode.firstChild.nodeValue || '') : '';
          const approxLen = firstTxt.length || (codeNode.textContent ? codeNode.textContent.length : 0);
          if (approxLen > 4000) {
            const sample = firstTxt ? firstTxt.slice(0, 600) : String(codeNode.textContent || '').slice(0, 600);
            if (/<(!doctype|html|head|body|style|script|meta|div)\b/i.test(sample)) return true;
          }
        }
      }
      const iframes = mesText.querySelectorAll ? mesText.querySelectorAll('iframe') : [];
      for (let i = 0; i < iframes.length; i++) {
        const srcdoc = String(iframes[i].getAttribute('srcdoc') || '');
        const src = String(iframes[i].getAttribute('src') || '');
        if (/sky-shell|skyShell|chord-opening-root|opening-form-root|千夏入城登记簿|命定出生调律舱|30秒极速开局/i.test(srcdoc + ' ' + src)) {
          if (activeIdx === 0) return true;
          const probe = mesText.cloneNode(true);
          const rm = probe.querySelectorAll('script, style, iframe, .mes_buttons, .extraMesButtons');
          for (let j = 0; j < rm.length; j++) { try { rm[j].remove(); } catch (_) {} }
          if (String(probe.textContent || '').trim().length < 120) return true;
        }
      }
      if (activeIdx === 0 && iframes.length > 0) {
        const probe = mesText.cloneNode(true);
        const rm = probe.querySelectorAll('script, style, iframe, .mes_buttons, .extraMesButtons');
        for (let i = 0; i < rm.length; i++) { try { rm[i].remove(); } catch (_) {} }
        if (!String(probe.textContent || '').trim()) return true;
      }
    } catch (_) {}
    return false;
  }

  function extractThinkingFromNode(rootNode) {
    if (!rootNode || !rootNode.querySelectorAll) return '';
    const chunks = [];
    try {
      const direct = rootNode.querySelectorAll('thinking, thought, think, .mes_reasoning, .reasoning_content, details.mes_reasoning_details');
      for (let i = 0; i < direct.length; i++) {
        const el = direct[i];
        if (!el || !el.parentNode) continue;
        const cloneEl = el.cloneNode(true);
        const sums = cloneEl.querySelectorAll('summary');
        for (let s = 0; s < sums.length; s++) { try { sums[s].remove(); } catch (_) {} }
        const txt = String(cloneEl.textContent || '').trim();
        if (txt) chunks.push(txt);
        try { el.remove(); } catch (_) {}
      }
      const dets = rootNode.querySelectorAll('details');
      for (let i = 0; i < dets.length; i++) {
        const d = dets[i];
        if (!d || !d.parentNode) continue;
        const sum = d.querySelector('summary');
        const sumTxt = sum ? String(sum.textContent || '').trim() : '';
        if (/(思考|推理|思维链|Thinking|Thought|Reasoning|排练|幕后)/i.test(sumTxt)) {
          const cloneD = d.cloneNode(true);
          const sEl = cloneD.querySelector('summary');
          if (sEl) try { sEl.remove(); } catch (_) {}
          const txt = String(cloneD.textContent || '').trim();
          if (txt) chunks.push(txt);
          try { d.remove(); } catch (_) {}
        }
      }
    } catch (_) {}
    return chunks.join('\n\n').trim();
  }

  function cloneSafeMessageHtml(mesText, stageImgSrcSet, activeIdx) {
    if (!mesText) return { html: '<p style="opacity:.6">（当前楼层暂无正文内容）</p>', thinking: '' };
    if (isOpeningFormMessage(mesText, activeIdx)) {
      return {
        html: '<div class="njt-opening-card">' +
          '<div>当前楼层为开局前端配置面板，请在常规聊天界面完成开局设定；开局后可用翻楼按钮浏览后续剧情。</div>' +
          '<button type="button" class="njt-btn njt-btn-primary" data-njt-act="close">退出全屏去配置开局</button>' +
        '</div>',
        thinking: ''
      };
    }
    const clone = mesText.cloneNode(true);
    // 剔除脚本、状态栏/占位条、iframe 与冗余按钮，绝不触碰原节点
    const junk = clone.querySelectorAll('script, style, iframe, .mes_buttons, .extraMesButtons, .sd_gen_btn, .img_gen_controls, .chord-status-stub, .nj-status-bar, [data-nj-statusbar]');
    for (let i = 0; i < junk.length; i++) {
      try { junk[i].remove(); } catch (_) {}
    }
    // 清理第三方生图插件注入正文区的“生成图片/重新生成”残留按钮及包装盒
    const extraGenBtns = clone.querySelectorAll('button, [role="button"], a.btn, [class*="gen_img"], [class*="novelai"], [class*="nai-btn"], [class*="sd-btn"], [class*="sd_img"], .zhihui-gen-wrap, .img-gen-btn-wrap');
    for (let i = 0; i < extraGenBtns.length; i++) {
      try {
        const el = extraGenBtns[i];
        if (!el || !el.isConnected || el.closest('summary')) continue;
        if (el.closest('[data-option], [data-choice], .option-btn, .choice-btn, .action-option')) continue;
        const txt = String(el.textContent || '').replace(/\s+/g, ' ').trim();
        if (txt.length <= 20 && /(?:生成图片|重新生成|生图|重画|画图|插画生成|Generate Image|Regenerate)/i.test(txt)) {
          el.remove();
        }
      } catch (_) {}
    }
    // #1 提取思考链至幕后胶囊，保持正文纯净
    const thinking = extractThinkingFromNode(clone);
    // 折叠超长原始 HTML/代码倾倒块，避免极端楼层阻塞浏览器排版
    const pres = clone.querySelectorAll('pre');
    for (let i = 0; i < pres.length; i++) {
      try {
        const len = (pres[i].textContent || '').length;
        if (len > 30000) {
          const holder = doc.createElement('div');
          holder.className = 'njt-opening-card';
          holder.textContent = '（已自动折叠超长代码/前端源码块，退出全屏可在原界面查看完整内容）';
          pres[i].replaceWith(holder);
        }
      } catch (_) {}
    }
    // 标记已在舞台展示的图片，避免左右/上下重复出现（同时兼容相对路径与绝对 URL）
    if (stageImgSrcSet && stageImgSrcSet.size > 0) {
      const imgs = clone.querySelectorAll('img');
      for (let i = 0; i < imgs.length; i++) {
        if (imgs[i].dataset && imgs[i].dataset.czFaceImg === '1') continue;
        if (imgs[i].closest && imgs[i].closest('.custom-cz-face, .cz-face, .custom-cz-img, .cz-img')) continue;
        const raw = (imgs[i].getAttribute('src') || imgs[i].getAttribute('data-src') || '').trim();
        let abs = '';
        if (raw) {
          try { abs = new URL(raw, P.location && P.location.href ? P.location.href : undefined).href; } catch (_) {}
        }
        if ((raw && stageImgSrcSet.has(raw)) || (abs && stageImgSrcSet.has(abs))) {
          imgs[i].classList.add('njt-stage-dup');
        }
      }
    }
    // 清理克隆正文头像中可能失效的 blob: 背景与旧加载态，渲染后由 rehydrateProseFaces 重新水合真实 <img>
    try {
      const clonedFaces = clone.querySelectorAll('.custom-cz-face[data-char], .cz-face[data-char]');
      for (let i = 0; i < clonedFaces.length; i++) {
        const face = clonedFaces[i];
        face.classList.remove('custom-cz-face-diff', 'cz-face-diff');
        delete face.dataset.czd;
        const box = face.querySelector('.custom-cz-img, .cz-img');
        if (box) {
          box.style.backgroundImage = '';
          const oldImgs = box.querySelectorAll('img');
          for (let j = 0; j < oldImgs.length; j++) oldImgs[j].remove();
        }
      }
      const blobBoxes = clone.querySelectorAll('.custom-cz-img, .cz-img');
      for (let i = 0; i < blobBoxes.length; i++) {
        const bg = (blobBoxes[i].style && blobBoxes[i].style.backgroundImage) || '';
        if (bg && bg.indexOf('blob:') >= 0) blobBoxes[i].style.backgroundImage = '';
      }
    } catch (_) {}
    // #5 为纯旁白段落打标 .njt-narr-block，供「轻小说首行缩进」与「台词纯享滤镜」精准生效（不误伤对话卡、行动按钮与演出卡）
    try {
      const topKids = clone.children;
      for (let i = 0; i < topKids.length; i++) {
        const el = topKids[i];
        if (!el || el.nodeType !== 1) continue;
        const tag = el.tagName.toUpperCase();
        if (el.classList && (
          el.classList.contains('custom-cz-say') || el.classList.contains('cz-say') ||
          el.classList.contains('custom-cz-card') || el.classList.contains('cz-card') ||
          el.classList.contains('nj-cinema-stage') || el.classList.contains('njt-opening-card')
        )) continue;
        if (el.querySelector && el.querySelector('.custom-cz-say, .cz-say, button, [data-option], [data-choice], .option-btn, .choice-btn, .action-option')) continue;
        if (tag === 'P' || tag === 'BLOCKQUOTE') {
          const t = String(el.textContent || '').trim();
          const isInlineSay = /^【[^】]{1,14}】\s*[:：]?/.test(t) || /^[^\s，。！？；：:「」『』“”"']{1,10}\s*[:：]\s*[“「『"]/.test(t) || /^[“「『"].+[”」』"]$/.test(t);
          if (t && !isInlineSay) el.classList.add('njt-narr-block');
        }
      }
    } catch (_) {}
    // v10.30 清理正文尾部与移除占位后残留的空包装盒、隐藏占位与连续 <br>，根治正文底部大留白
    try {
      const KEEP_SEL = 'img:not(.njt-stage-dup), svg, canvas, video, audio, button, input, textarea, select, hr, table, .custom-cz-face, .cz-face, .custom-cz-img, .cz-img, [class*="njt-cinema-"], [class*="nj-cinema-"]';
      const PRUNE_TAGS = new Set(['P', 'DIV', 'SPAN', 'SECTION', 'ARTICLE', 'ASIDE', 'HEADER', 'FOOTER', 'DETAILS', 'FIGURE', 'BLOCKQUOTE']);
      const isMeaningfulEmpty = (el) => {
        if (!el || el.nodeType !== 1) return false;
        if (!PRUNE_TAGS.has(el.tagName)) return false;
        const cls = String(el.className || '');
        if (/njt-cinema-|nj-cinema-|custom-cz-face|cz-face|custom-cz-img|cz-img|njt-opening-card/.test(cls)) return false;
        if (el.querySelector && el.querySelector(KEEP_SEL)) return false;
        const txt = String(el.textContent || '').replace(/[\s\u00a0\u200b\u200c\u200d\ufeff]+/g, '');
        return txt.length === 0;
      };
      const styledNodes = clone.querySelectorAll('[style]');
      for (let i = styledNodes.length - 1; i >= 0; i--) {
        const el = styledNodes[i];
        if (!el || !el.parentNode) continue;
        const cls = String(el.className || '');
        if (/custom-cz-seal|cz-seal|custom-cz-face|cz-face|njt-cinema-|nj-cinema-/.test(cls)) continue;
        const st = String(el.getAttribute('style') || '');
        if (/(?:^|;)\s*display\s*:\s*none\b/i.test(st) || (/(?:^|;)\s*visibility\s*:\s*hidden\b/i.test(st) && isMeaningfulEmpty(el))) {
          try { el.remove(); } catch (_) {}
          continue;
        }
        if (isMeaningfulEmpty(el) && /(?:min-height|height)\s*:/i.test(st)) {
          try { el.remove(); } catch (_) {}
        }
      }
      for (let pass = 0; pass < 4; pass++) {
        let removed = 0;
        const all = clone.querySelectorAll('p, div, span, section, article, aside, header, footer, details, figure, blockquote');
        for (let i = all.length - 1; i >= 0; i--) {
          const el = all[i];
          if (el && el.parentNode && isMeaningfulEmpty(el)) {
            try { el.remove(); removed++; } catch (_) {}
          }
        }
        if (!removed) break;
      }
      const brs = clone.querySelectorAll('br');
      for (let i = brs.length - 1; i >= 0; i--) {
        const br = brs[i];
        if (!br || !br.parentNode) continue;
        let run = 1;
        let prev = br.previousSibling;
        while (prev) {
          if (prev.nodeType === 3 && !String(prev.nodeValue || '').replace(/[\s\u00a0]+/g, '')) {
            prev = prev.previousSibling;
            continue;
          }
          if (prev.nodeType === 1 && prev.tagName === 'BR') {
            run++;
            prev = prev.previousSibling;
            continue;
          }
          break;
        }
        if (run >= 3) {
          try { br.remove(); } catch (_) {}
        }
      }
      while (clone.lastChild) {
        const lc = clone.lastChild;
        if (lc.nodeType === 3 && !String(lc.nodeValue || '').replace(/[\s\u00a0\u200b\ufeff]+/g, '')) {
          lc.remove();
        } else if (lc.nodeType === 1 && lc.tagName === 'BR') {
          lc.remove();
        } else {
          break;
        }
      }
    } catch (_) {}
    const html = clone.innerHTML.trim();
    return { html: html || '<p style="opacity:.6">（等待正文演播…）</p>', thinking };
  }

  function isGeneratingNow() {
    try {
      const stopBtn = doc.getElementById('mes_stop');
      if (stopBtn && P.getComputedStyle) {
        const cs = P.getComputedStyle(stopBtn);
        if (cs.display !== 'none' && cs.visibility !== 'hidden') return true;
      }
    } catch (_) {}
    return false;
  }

  function triggerNativeSend(text) {
    const val = String(text || '').trim();
    if (!val || isGeneratingNow()) return false;
    try {
      const ta = doc.getElementById('send_textarea');
      const btn = doc.getElementById('send_but');
      if (!ta || !btn || btn.disabled) return false;
      ta.value = val;
      ta.dispatchEvent(new P.Event('input', { bubbles: true }));
      ta.dispatchEvent(new P.Event('change', { bubbles: true }));
      btn.click();
      return true;
    } catch (_) {
      return false;
    }
  }

  function triggerNativeAction(kind) {
    try {
      if (kind === 'continue') {
        const el = doc.getElementById('option_continue');
        if (el) { el.click(); return true; }
      } else if (kind === 'regen') {
        const el = doc.getElementById('option_regenerate');
        if (el) { el.click(); return true; }
      } else if (kind === 'stop') {
        const el = doc.getElementById('mes_stop');
        if (el) { el.click(); return true; }
      }
    } catch (_) {}
    return false;
  }

  // ===== 2B. 全屏内无侵入代理（Swipe 刷分支 / 快捷编辑 / 补图按钮探测） =====
  function readFloorSwipeInfo(mesNode) {
    const empty = { available: false, label: '', leftBtn: null, rightBtn: null };
    if (!mesNode) return empty;
    try {
      const leftBtn = mesNode.querySelector('.swipe_left');
      const rightBtn = mesNode.querySelector('.swipe_right');
      const counter = mesNode.querySelector('.swipes-counter');
      const isShown = (el) => {
        if (!el) return false;
        if (el.hidden) return false;
        const cs = P.getComputedStyle ? P.getComputedStyle(el) : null;
        if (cs && (cs.display === 'none' || cs.visibility === 'hidden')) return false;
        return true;
      };
      const hasLeft = isShown(leftBtn);
      const hasRight = isShown(rightBtn);
      let label = counter ? String(counter.textContent || '').replace(/[\s\u200b\u200c\u200d\ufeff]+/g, '') : '';
      if (!label) {
        const sid = mesNode.getAttribute('swipeid');
        if (sid != null && sid !== '') label = String((parseInt(sid, 10) || 0) + 1);
      }
      if (!hasLeft && !hasRight && !label) return empty;
      return {
        available: hasLeft || hasRight,
        label: label || '1/1',
        leftBtn: hasLeft ? leftBtn : null,
        rightBtn: hasRight ? rightBtn : null
      };
    } catch (_) {
      return empty;
    }
  }

  function findFloorImageGenButton(mesNode) {
    if (!mesNode) return null;
    try {
      const direct = mesNode.querySelector('.sd_gen_btn, .mes_img_gen, [data-action="generate-image"], .extraMesButtons .sd_message_gen');
      if (direct) return direct;
      const btns = mesNode.querySelectorAll('.extraMesButtons [title], .mes_buttons [title]');
      for (let i = 0; i < btns.length; i++) {
        const t = String(btns[i].getAttribute('title') || btns[i].getAttribute('data-i18n') || '').toLowerCase();
        if (/(生图|插画|补图|重绘|generate.*image|image.*gen|stable\s*diffusion|\bsd\b)/i.test(t)) return btns[i];
      }
      const iconBtn = mesNode.querySelector('.extraMesButtons .fa-paintbrush, .extraMesButtons .fa-image');
      if (iconBtn) return iconBtn;
    } catch (_) {}
    return null;
  }

  // ===== 2C. 活舞台引擎：41 角色 20 表情差分解析 + 对话分镜解析器 =====
  const DIFF_MOODS = [
    '微笑', '大笑', '得意', '疑惑', '凝重',
    '生气', '嫌厌', '无语', '惊讶', '黑化',
    '慌张', '委屈', '哀伤', '疲惫', '战损',
    '害羞', '羞恼', '魅惑', '动情', '失神'
  ];
  const MOOD_KEYWORDS = [
    ['战损', /(战损|吐血|负伤|重伤|血迹|濒危|踉跄|伤口|鲜血)/],
    ['黑化', /(黑化|瞳孔失去高光|病娇|杀意|阴森|疯狂|扭曲)/],
    ['失神', /(失神|呆滞|怔住|恍惚|目光涣散|灵魂出窍)/],
    ['害羞', /(害羞|脸红|绯红|红晕|耳尖发红|腼腆|轻咬下唇|不好意思)/],
    ['羞恼', /(羞恼|嗔怪|气鼓鼓|羞愤|别开脸|跺脚|傲娇)/],
    ['慌张', /(慌张|手足无措|惊慌|焦急|糟糕|支吾|冷汗)/],
    ['惊讶', /(惊讶|惊呼|瞪大|不敢置信|竟然|怎么可能|一惊|愕然)/],
    ['生气', /(生气|怒喝|怒斥|愤怒|咬牙|冷喝|可恶|火大|拍案)/],
    ['嫌厌', /(嫌弃|厌恶|冷哼|皱起眉头嫌|嗤笑|恶心)/],
    ['无语', /(无语|翻了个白眼|叹了口气|额角滑落|头疼|扶额)/],
    ['哀伤', /(哀伤|悲伤|眼眶泛红|泪水|哽咽|落泪|泣|凄然|寂寞)/],
    ['委屈', /(委屈|瘪嘴|可怜兮兮|眼巴巴|闷闷不乐)/],
    ['疲惫', /(疲惫|倦意|哈欠|好累|筋疲力尽|揉了揉眉心)/],
    ['魅惑', /(魅惑|勾唇|媚眼|吐气如兰|贴近耳畔|挑逗)/],
    ['动情', /(动情|呼吸急促|心跳加速|炙热|拥紧|呢喃)/],
    ['大笑', /(大笑|哈哈|开怀|欢呼|噗嗤笑出声|笑得前仰后合)/],
    ['得意', /(得意|叉腰|哼哼|自信满满|坏笑|轻笑一声|游刃有余)/],
    ['疑惑', /(疑惑|歪了歪头|歪头|奇怪|怎么回事|嗯？|什么意思)/],
    ['凝重', /(凝重|沉声|严肃|警惕|戒备|皱眉|低声|肃然|屏息)/],
    ['微笑', /(微笑|浅笑|温柔|弯起眉眼|柔和|笑着|轻笑)/]
  ];

  function isUserSpeakerName(name, mvuStat) {
    const n = String(name || '').trim();
    if (!n) return true;
    if (/^(主角|我|你|玩家|调律者|\{\{user\}\}|you|user|诺亚和弦|诺亚世界|当前世界|系统|旁白)$/i.test(n)) return true;
    try {
      const h = mvuStat && mvuStat['主角'];
      const hn = h ? String(readUnwrappedStat(h['姓名'], '')).trim() : '';
      if (hn && n === hn) return true;
    } catch (_) {}
    return false;
  }

  function inferMoodFromText(text, rawMood, charName, mvuStat) {
    const raw = String(rawMood || '').trim();
    if (raw) {
      try {
        if (P.ChordDiff && typeof P.ChordDiff.pickDiff === 'function') {
          const picked = P.ChordDiff.pickDiff(charName, raw, mvuStat);
          if (picked) return picked;
        }
      } catch (_) {}
      if (DIFF_MOODS.indexOf(raw) >= 0) return raw;
    }
    const s = String(text || '');
    for (let i = 0; i < MOOD_KEYWORDS.length; i++) {
      if (MOOD_KEYWORDS[i][1].test(s)) return MOOD_KEYWORDS[i][0];
    }
    try {
      if (P.ChordDiff && typeof P.ChordDiff.pickDiff === 'function') {
        const picked = P.ChordDiff.pickDiff(charName, '', mvuStat);
        if (picked) return picked;
      }
    } catch (_) {}
    return '微笑';
  }

  function unwrapDiffBase(v) {
    if (typeof v === 'string') return v.trim();
    if (v && typeof v === 'object') {
      const picked = (typeof v.custom === 'string' && v.custom.trim())
        || (typeof v.effective === 'string' && v.effective.trim())
        || '';
      return picked ? String(picked).trim() : '';
    }
    return '';
  }

  function sanitizeDiffBase(raw) {
    const s = unwrapDiffBase(raw);
    if (!s) return '';
    if (/^(?:javascript|vbscript|data|file):/i.test(s)) return '';
    if (/^https?:\/\/[^\s"'<>]+$/i.test(s) || /^\/(?!\/)[^\s"'<>]*$/.test(s)) {
      return s.replace(/\/?$/, '/');
    }
    return '';
  }

  function isSafeTheaterImgUrl(u) {
    const s = String(u || '').trim();
    if (!s) return false;
    if (/^data:image\/svg\+xml/i.test(s)) return false;
    if (/^(?:javascript|vbscript|file):/i.test(s)) return false;
    return true;
  }

  function getTheaterNpcAvatar(charName) {
    const nm = String(charName || '').trim();
    if (!nm) return '';
    try {
      const av = (P.ChordHost && P.ChordHost.assets && typeof P.ChordHost.assets.getNpcAvatar === 'function' && P.ChordHost.assets.getNpcAvatar(nm))
        || (P.ChordDiff && typeof P.ChordDiff.getNpcAvatar === 'function' && P.ChordDiff.getNpcAvatar(nm))
        || '';
      const s = String(av || '').trim();
      if (s && isSafeTheaterImgUrl(s) && !/^blob:/i.test(s)) return s;
    } catch (err) { console.warn('[theater] getNpcAvatar:', err); }
    return '';
  }

  function resolveDiffSpriteUrls(charName, mood, mvuStat) {
    const urls = [];
    const push = (u) => {
      const s = String(u || '').trim();
      if (s && isSafeTheaterImgUrl(s) && urls.indexOf(s) < 0) urls.push(s);
    };
    const m = mood || '微笑';
    const npcAv = getTheaterNpcAvatar(charName);
    if (npcAv) push(npcAv);
    try {
      if (P.ChordDiff && typeof P.ChordDiff.url === 'function') {
        const info = P.ChordDiff.url(charName, m, mvuStat);
        if (info) {
          push(info.primary);
          if (Array.isArray(info.fallbacks)) info.fallbacks.forEach(push);
          push(info.fallback);
        }
      }
    } catch (err) { console.warn('[theater] ChordDiff.url:', err); }
    let base = DIFF_CDN_DEFAULT;
    try {
      const hostBase = P.ChordHost && P.ChordHost.assets && typeof P.ChordHost.assets.getDiffBase === 'function'
        ? sanitizeDiffBase(unwrapDiffBase(P.ChordHost.assets.getDiffBase()))
        : '';
      const custom = hostBase || sanitizeDiffBase(P.localStorage && P.localStorage.getItem('chord_diff_base'));
      const diffBase = sanitizeDiffBase(unwrapDiffBase(P.ChordDiff && P.ChordDiff.base));
      if (custom) base = custom;
      else if (diffBase) base = diffBase;
    } catch (err) { console.warn('[theater] resolveDiffBase:', err); }
    const encN = encodeURIComponent(charName);
    push(base + encN + '/' + encodeURIComponent(m) + '.webp');
    if (m !== '微笑') push(base + encN + '/' + encodeURIComponent('微笑') + '.webp');
    if (base !== DIFF_CDN_DEFAULT) {
      push(DIFF_CDN_DEFAULT + encN + '/' + encodeURIComponent(m) + '.webp');
      if (m !== '微笑') push(DIFF_CDN_DEFAULT + encN + '/' + encodeURIComponent('微笑') + '.webp');
    }
    return urls;
  }

  function buildProseFaceFallbackChain(charName, mood, mvuStat) {
    const out = [];
    const seen = new Set();
    const push = (u) => {
      const s = String(u || '').trim();
      if (!s || /^blob:/i.test(s) || !isSafeTheaterImgUrl(s) || seen.has(s)) return;
      seen.add(s);
      out.push(s);
    };
    const m = (mood || '微笑').trim() || '微笑';
    resolveDiffSpriteUrls(charName, m, mvuStat).forEach(push);
    const encN = encodeURIComponent(charName);
    const encM = encodeURIComponent(m);
    const encS = encodeURIComponent('微笑');
    const extraRoots = [
      'https://huggingface.co/datasets/hufxvg506-png/solfachord-assets/resolve/main/',
      '/img/chord_diff/'
    ];
    for (let i = 0; i < extraRoots.length; i++) {
      push(extraRoots[i] + encN + '/' + encM + '.webp');
      if (m !== '微笑') push(extraRoots[i] + encN + '/' + encS + '.webp');
    }
    push('/img/chord_avatars/' + encN + '.webp');
    push('/img/chord_avatars/' + encN + '.png');
    push('/img/chord_avatars/' + encN + '.jpg');
    return out;
  }

  function rehydrateProseFaces(proseEl, mvuStat) {
    if (!proseEl || !proseEl.querySelectorAll) return;
    try {
      const boxes = proseEl.querySelectorAll('.custom-cz-img, .cz-img');
      for (let i = 0; i < boxes.length; i++) {
        const bg = (boxes[i].style && boxes[i].style.backgroundImage) || '';
        if (bg && bg.indexOf('blob:') >= 0) boxes[i].style.backgroundImage = '';
      }
      const faces = proseEl.querySelectorAll('.custom-cz-face[data-char], .cz-face[data-char]');
      if (!faces.length) return;
      const needHydrate = [];
      for (let i = 0; i < faces.length; i++) {
        const face = faces[i];
        const charName = (face.getAttribute('data-char') || '').trim();
        const mood = (face.getAttribute('data-diff') || face.getAttribute('data-mood') || face.getAttribute('data-mood-name') || '微笑').trim() || '微笑';
        const faceKey = charName + ':' + mood;
        const box = face.querySelector('.custom-cz-img, .cz-img');
        const existingImg = box ? box.querySelector('img[data-cz-face-img="1"], img.cz-face-img, img') : null;
        const imgKey = existingImg
          ? (existingImg.dataset.czFaceKey || (existingImg.dataset.czChar && existingImg.dataset.czKey ? (existingImg.dataset.czChar + ':' + existingImg.dataset.czKey) : ''))
          : '';
        const isSameFace = !!existingImg && (
          imgKey === faceKey ||
          (!imgKey && (
            face.dataset.czFaceKey === faceKey ||
            (existingImg.alt === charName && ((face.dataset.moodName || mood) === mood))
          ))
        );
        if (isSameFace && existingImg.complete && existingImg.naturalWidth > 0) {
          // 已有同角色/同差分且已成功解码的 <img>，直接保留，不删旧 img、不清 .cz-face-diff
          if (box) box.style.backgroundImage = '';
          existingImg.style.display = '';
          existingImg.dataset.czFaceKey = faceKey;
          existingImg.dataset.czChar = charName;
          existingImg.dataset.czKey = mood;
          face.dataset.czFaceKey = faceKey;
          face.classList.add('custom-cz-face-diff', 'cz-face-diff');
          continue;
        }
        face.classList.remove('custom-cz-face-diff', 'cz-face-diff');
        delete face.dataset.czd;
        delete face.dataset.czFaceKey;
        if (box) {
          box.style.backgroundImage = '';
          const oldImgs = box.querySelectorAll('img');
          for (let j = 0; j < oldImgs.length; j++) oldImgs[j].remove();
        }
        needHydrate.push({ face, charName, mood, faceKey, box });
      }
      if (!needHydrate.length) return;
      if (P.ChordDiff && typeof P.ChordDiff.hydrateFaces === 'function') {
        P.ChordDiff.hydrateFaces(proseEl, mvuStat);
        return;
      }
      for (let i = 0; i < needHydrate.length; i++) {
        const { face, charName, mood, faceKey, box } = needHydrate[i];
        if (!charName || !box) continue;
        const chain = buildProseFaceFallbackChain(charName, mood, mvuStat);
        if (!chain.length) continue;
        const img = doc.createElement('img');
        img.className = 'cz-face-img cz-face-avatar';
        img.setAttribute('data-cz-face-img', '1');
        img.dataset.czFaceKey = faceKey;
        img.dataset.czChar = charName;
        img.dataset.czKey = mood;
        img.alt = charName;
        img.decoding = 'async';
        img.draggable = false;
        face.dataset.czFaceKey = faceKey;
        const queue = chain.slice(1);
        img.setAttribute('data-cz-fb', queue.join('|'));
        img.onload = () => {
          if (img.naturalWidth > 0) {
            face.classList.add('custom-cz-face-diff', 'cz-face-diff');
            face.dataset.czd = '1';
          }
        };
        img.onerror = () => {
          const rest = (img.getAttribute('data-cz-fb') || '').split('|').filter(Boolean);
          if (rest.length) {
            const next = rest.shift();
            img.setAttribute('data-cz-fb', rest.join('|'));
            img.src = next;
          } else {
            face.classList.remove('custom-cz-face-diff', 'cz-face-diff');
            delete face.dataset.czd;
            img.style.display = 'none';
          }
        };
        img.src = chain[0];
        box.appendChild(img);
      }
    } catch (_) {}
  }

  function extractFloorCast(mesNode, mesText, mvuStat) {
    const map = new Map();
    const order = [];
    const upsert = (name, mood, weight) => {
      const nm = String(name || '').replace(/[【】\[\]「」：:]/g, '').trim();
      if (!nm || nm.length > 14 || isUserSpeakerName(nm, mvuStat)) return;
      if (state.brokenSpriteChars.has(nm)) return;
      const existing = map.get(nm);
      if (existing) {
        if (mood) existing.mood = mood;
        existing.weight = Math.max(existing.weight, weight);
      } else {
        const entry = { name: nm, mood: mood || '微笑', weight };
        map.set(nm, entry);
        order.push(entry);
      }
    };

    try {
      if (mesText && mesText.querySelectorAll) {
        const says = mesText.querySelectorAll('.custom-cz-say, .cz-say');
        for (let i = 0; i < says.length; i++) {
          const say = says[i];
          const face = say.querySelector('.custom-cz-face, .cz-face');
          const nameEl = say.querySelector('.custom-cz-name, .cz-name');
          const charName = (face && face.dataset && face.dataset.char) || (nameEl && nameEl.textContent) || '';
          const rawDiff = (face && face.dataset && face.dataset.diff) || (say.dataset && say.dataset.mood) || '';
          const txt = say.textContent || '';
          if (charName) {
            const mood = inferMoodFromText(txt, rawDiff, charName, mvuStat);
            upsert(charName, mood, 100 + i);
          }
        }
      }
    } catch (_) {}

    // 补充纯文本对话说话人（如「【角色名】台词」或「角色名：“台词”」），零生图纯文本楼层照样出立绘
    try {
      if (mesText && mesText.textContent) {
        const lines = String(mesText.textContent || '').split(/\r?\n+/);
        let hitIdx = 0;
        for (let i = 0; i < lines.length; i++) {
          const ln = lines[i].trim();
          if (!ln || ln.length > 260) continue;
          const m1 = ln.match(/^【([^】]{1,12})】\s*[:：]?\s*(.+)$/);
          const m2 = !m1 && ln.match(/^([^\s，。！？；：:「」『』“”"'<>]{1,10})\s*[:：]\s*([“「『"].+[”」』"])$/);
          const matched = m1 || m2;
          if (matched) {
            const sp = matched[1].trim();
            const lineTxt = matched[2].trim();
            if (sp && !/^(旁白|系统|提示|说明|战斗|状态|世界|地点|时间)$/.test(sp)) {
              upsert(sp, inferMoodFromText(lineTxt, '', sp, mvuStat), 70 + hitIdx++);
            }
          }
        }
      }
    } catch (_) {}

    // 补充 MVU 在场角色与在队队友
    try {
      if (mvuStat && typeof mvuStat === 'object') {
        const present = mvuStat['在场角色'];
        if (present && typeof present === 'object' && !Array.isArray(present)) {
          Object.keys(present).forEach((k) => {
            if (k && k !== '$meta' && present[k]) {
              const info = present[k];
              const rawM = info && typeof info === 'object' ? String(readUnwrappedStat(info['情绪'] || info['表情'] || info['状态'], '')) : '';
              upsert(k, inferMoodFromText(rawM, rawM, k, mvuStat), 40);
            }
          });
        }
        const team = mvuStat['队伍'];
        if (team && typeof team === 'object' && !Array.isArray(team)) {
          Object.keys(team).forEach((k) => {
            if (k && k !== '$meta' && team[k] && team[k]['在队'] !== false) {
              upsert(k, inferMoodFromText('', '', k, mvuStat), 20);
            }
          });
        }
      }
    } catch (_) {}

    // 按权重排序：最多返回 6 名在场卡司（舞台最多上台 3 人，其余展示在在场卡司胶囊条）
    order.sort((a, b) => b.weight - a.weight);
    return order.slice(0, 6);
  }

  function parseFloorBeats(mesText, activeIdx, fallbackSpeaker, mvuStat) {
    if (!mesText || isOpeningFormMessage(mesText, activeIdx)) return { beats: [], choices: [], thinking: '' };
    const clone = mesText.cloneNode(true);
    const junk = clone.querySelectorAll('script, style, iframe, .mes_buttons, .extraMesButtons, .sd_gen_btn, .img_gen_controls, .chord-status-stub, .nj-status-bar, [data-nj-statusbar]');
    for (let i = 0; i < junk.length; i++) {
      try { junk[i].remove(); } catch (_) {}
    }
    // 清理第三方生图插件注入正文区的“生成图片/重新生成”残留按钮及包装盒
    const extraGenBtns = clone.querySelectorAll('button, [role="button"], a.btn, [class*="gen_img"], [class*="novelai"], [class*="nai-btn"], [class*="sd-btn"], [class*="sd_img"], .zhihui-gen-wrap, .img-gen-btn-wrap');
    for (let i = 0; i < extraGenBtns.length; i++) {
      try {
        const el = extraGenBtns[i];
        if (!el || !el.isConnected || el.closest('summary')) continue;
        if (el.closest('[data-option], [data-choice], .option-btn, .choice-btn, .action-option')) continue;
        const txt = String(el.textContent || '').replace(/\s+/g, ' ').trim();
        if (txt.length <= 20 && /(?:生成图片|重新生成|生图|重画|画图|插画生成|Generate Image|Regenerate)/i.test(txt)) {
          el.remove();
        }
      } catch (_) {}
    }
    const thinking = extractThinkingFromNode(clone);

    // 收集内嵌行动按钮
    const choices = [];
    const seenChoices = new Set();
    const optNodes = clone.querySelectorAll('button, [role="button"], [data-option], [data-choice], .option-btn, .choice-btn, .action-option');
    for (let i = 0; i < optNodes.length; i++) {
      if (optNodes[i].closest('summary')) continue;
      const lbl = String(optNodes[i].textContent || '').trim();
      if (lbl && !seenChoices.has(lbl)) {
        seenChoices.add(lbl);
        choices.push(lbl);
      }
      try { optNodes[i].remove(); } catch (_) {}
    }

    const beats = [];
    const pushBeat = (beat) => {
      const txt = String(beat.text || '').replace(/\s+\n/g, '\n').trim();
      if (!txt) return;
      beats.push({
        type: beat.type || 'narration',
        speaker: beat.speaker || '',
        mood: beat.mood || '',
        text: txt
      });
    };

    const parsePlainParagraph = (rawTxt) => {
      const t = String(rawTxt || '').trim();
      if (!t) return;
      // 匹配「角色名：“台词”」或「【角色名】台词」
      const m1 = t.match(/^【([^】]{1,14})】\s*[:：]?\s*(.+)$/);
      if (m1) {
        const sp = m1[1].trim();
        const line = m1[2].trim();
        pushBeat({ type: 'say', speaker: sp, mood: inferMoodFromText(line, '', sp, mvuStat), text: line });
        return;
      }
      const m2 = t.match(/^([^\s，。！？；：:「」『』“”"']{1,10})\s*[:：]\s*([“「『"].+[”」』"])$/);
      if (m2) {
        const sp = m2[1].trim();
        const line = m2[2].trim();
        pushBeat({ type: 'say', speaker: sp, mood: inferMoodFromText(line, '', sp, mvuStat), text: line });
        return;
      }
      pushBeat({ type: 'narration', speaker: '', mood: '', text: t });
    };

    const walk = (node) => {
      if (!node) return;
      if (node.nodeType === 3) {
        const t = String(node.textContent || '').trim();
        if (t) parsePlainParagraph(t);
        return;
      }
      if (node.nodeType !== 1) return;
      const tag = node.tagName.toUpperCase();
      if (tag === 'DETAILS' || tag === 'IMG' || tag === 'BR' || tag === 'HR') return;
      if (node.classList && (node.classList.contains('custom-cz-say') || node.classList.contains('cz-say'))) {
        const face = node.querySelector('.custom-cz-face, .cz-face');
        const nameEl = node.querySelector('.custom-cz-name, .cz-name, .cz-say-name');
        const speaker = String((face && face.dataset && face.dataset.char) || (nameEl && nameEl.textContent) || fallbackSpeaker || '').trim();
        const rawDiff = (face && face.dataset && face.dataset.diff) || (node.dataset && node.dataset.mood) || '';
        const textClone = node.cloneNode(true);
        const rmMeta = textClone.querySelectorAll('.custom-cz-face, .cz-face, .custom-cz-seal, .cz-seal, .custom-cz-name, .cz-name, .cz-say-name');
        for (let j = 0; j < rmMeta.length; j++) { try { rmMeta[j].remove(); } catch (_) {} }
        const bodyTxt = String(textClone.textContent || '').trim();
        const mood = inferMoodFromText(bodyTxt, rawDiff, speaker, mvuStat);
        pushBeat({ type: 'say', speaker, mood, text: bodyTxt });
        return;
      }
      if (tag === 'P' || tag === 'BLOCKQUOTE' || tag === 'LI') {
        const nestedSay = node.querySelector && node.querySelector('.custom-cz-say, .cz-say');
        if (nestedSay) {
          for (let i = 0; i < node.childNodes.length; i++) walk(node.childNodes[i]);
        } else {
          parsePlainParagraph(node.textContent || '');
        }
        return;
      }
      for (let i = 0; i < node.childNodes.length; i++) {
        walk(node.childNodes[i]);
      }
    };

    walk(clone);
    if (!beats.length) {
      const full = String(clone.textContent || '').trim();
      if (full) pushBeat({ type: 'narration', speaker: '', mood: '', text: full });
    }
    return { beats, choices, thinking };
  }

  // ===== 2C-2. v3.0 导演快捷台持久化 & 本局卡司戏份统计 =====
  function loadDirectorChips() {
    try {
      const raw = P.localStorage && P.localStorage.getItem(DIRECTOR_CHIPS_KEY);
      if (raw) {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr) && arr.length) {
          return arr.map(x => String(x || '').trim()).filter(Boolean).slice(0, 16);
        }
      }
    } catch (_) {}
    return DEFAULT_DIRECTOR_CHIPS.slice();
  }

  function saveDirectorChips(list) {
    const clean = (Array.isArray(list) ? list : []).map(x => String(x || '').trim()).filter(Boolean).slice(0, 16);
    try {
      if (P.localStorage) P.localStorage.setItem(DIRECTOR_CHIPS_KEY, JSON.stringify(clean));
    } catch (_) {}
    return clean;
  }

  function collectSessionCastStats(messages) {
    const arr = messages || getChatMessages();
    const mvuStat = (P.ChordHost && typeof P.ChordHost.getStat === 'function') ? (P.ChordHost.getStat('latest') || {}) : {};
    const stats = new Map();
    const record = (name, floorIdx, linesInc) => {
      const nm = String(name || '').replace(/[【】\[\]「」：:]/g, '').trim();
      if (!nm || nm.length > 14 || isUserSpeakerName(nm, mvuStat)) return;
      let rec = stats.get(nm);
      if (!rec) {
        rec = { name: nm, floors: new Set(), lines: 0 };
        stats.set(nm, rec);
      }
      rec.floors.add(floorIdx);
      rec.lines += linesInc;
    };
    for (let i = 0; i < arr.length; i++) {
      const m = arr[i];
      if (!m || !m.mesText || isOpeningFormMessage(m.mesText, i)) continue;
      let hitSay = false;
      try {
        const says = m.mesText.querySelectorAll('.custom-cz-say, .cz-say');
        for (let j = 0; j < says.length; j++) {
          const say = says[j];
          const face = say.querySelector('.custom-cz-face, .cz-face');
          const nameEl = say.querySelector('.custom-cz-name, .cz-name, .cz-say-name');
          const sp = String((face && face.dataset && face.dataset.char) || (nameEl && nameEl.textContent) || '').trim();
          if (sp) {
            record(sp, i, 1);
            hitSay = true;
          }
        }
      } catch (_) {}
      if (!hitSay && m.mesText.textContent) {
        const lines = String(m.mesText.textContent || '').split(/\r?\n+/);
        for (let k = 0; k < lines.length; k++) {
          const ln = lines[k].trim();
          if (!ln || ln.length > 260) continue;
          const m1 = ln.match(/^【([^】]{1,12})】\s*[:：]?\s*(.+)$/);
          const m2 = !m1 && ln.match(/^([^\s，。！？；：:「」『』“”"'<>]{1,10})\s*[:：]\s*([“「『"].+[”」』"])$/);
          const sp = (m1 && m1[1]) || (m2 && m2[1]) || '';
          if (sp && !/^(旁白|系统|提示|说明|战斗|状态|世界|地点|时间)$/.test(sp)) {
            record(sp, i, 1);
          }
        }
      }
    }
    return Array.from(stats.values())
      .map(x => ({ name: x.name, floorCount: x.floors.size, lineCount: x.lines, floorIndices: Array.from(x.floors) }))
      .sort((a, b) => (b.lineCount - a.lineCount) || (b.floorCount - a.floorCount));
  }

  // ===== 2D. 会话 CG 画廊与名场面书签持久化 =====
  let memBookmarksMap = {};

  function getSessionKey() {
    return state.chatSessionSig || 'default';
  }

  function loadAllBookmarksMap() {
    try {
      const raw = P.localStorage && P.localStorage.getItem(BOOKMARKS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
          memBookmarksMap = parsed;
          return parsed;
        }
      }
    } catch (_) {}
    return memBookmarksMap;
  }

  function saveAllBookmarksMap(map) {
    memBookmarksMap = map || {};
    try {
      const keys = Object.keys(memBookmarksMap);
      if (keys.length > 15) {
        keys.sort((a, b) => ((memBookmarksMap[b] && memBookmarksMap[b].updatedAt) || 0) - ((memBookmarksMap[a] && memBookmarksMap[a].updatedAt) || 0));
        for (let i = 15; i < keys.length; i++) delete memBookmarksMap[keys[i]];
      }
      if (P.localStorage) P.localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(memBookmarksMap));
    } catch (_) {}
  }

  function getSessionBookmarks() {
    const map = loadAllBookmarksMap();
    const bucket = map[getSessionKey()];
    return bucket && Array.isArray(bucket.items) ? bucket.items : [];
  }

  function isFloorBookmarked(mesId, floorIdx) {
    const list = getSessionBookmarks();
    const idStr = String(mesId != null ? mesId : floorIdx);
    return list.some(b => String(b.mesId) === idStr);
  }

  function toggleFloorBookmark(messages, activeIdx) {
    const arr = messages || getChatMessages();
    const idx = typeof activeIdx === 'number' ? activeIdx : (state.currentIndex < 0 ? arr.length - 1 : state.currentIndex);
    const cur = arr[idx];
    if (!cur) return false;
    const map = loadAllBookmarksMap();
    const key = getSessionKey();
    const bucket = map[key] && Array.isArray(map[key].items) ? map[key] : { updatedAt: Date.now(), items: [] };
    const idStr = String(cur.mesId != null ? cur.mesId : idx);
    const existIdx = bucket.items.findIndex(b => String(b.mesId) === idStr);
    let added = false;
    if (existIdx >= 0) {
      bucket.items.splice(existIdx, 1);
    } else {
      const pal = readActiveZonePalette();
      const imgs = extractImagesFromMessage(cur.node);
      const snippet = isOpeningFormMessage(cur.mesText, idx)
        ? '开局配置面板'
        : String(cur.mesText ? cur.mesText.textContent : '').replace(/\s+/g, ' ').trim().slice(0, 140);
      bucket.items.unshift({
        mesId: idStr,
        floorIndex: idx,
        speaker: cur.speaker || getCardDisplayName(),
        zoneName: pal.zoneName || getCardDisplayName(),
        location: pal.location || '',
        snippet: snippet || '（名场面留念）',
        thumbSrc: imgs.length ? imgs[0].src : '',
        savedAt: Date.now()
      });
      if (bucket.items.length > 60) bucket.items.length = 60;
      added = true;
    }
    bucket.updatedAt = Date.now();
    map[key] = bucket;
    saveAllBookmarksMap(map);
    return added;
  }

  function collectSessionGallery(messages) {
    const arr = messages || getChatMessages();
    const out = [];
    const seen = new Set();
    for (let i = 0; i < arr.length; i++) {
      const m = arr[i];
      const imgs = extractImagesFromMessage(m.node);
      for (let j = 0; j < imgs.length; j++) {
        const im = imgs[j];
        if (!im || !im.src || state.brokenImgSrcs.has(im.src) || seen.has(im.src)) continue;
        seen.add(im.src);
        const snippet = isOpeningFormMessage(m.mesText, i)
          ? '开局配置面板'
          : String(m.mesText ? m.mesText.textContent : '').replace(/\s+/g, ' ').trim().slice(0, 80);
        out.push({
          src: im.src,
          alt: im.alt || '',
          floorIdx: i,
          mesId: m.mesId,
          speaker: m.speaker || getCardDisplayName(),
          snippet
        });
      }
    }
    return out;
  }

  // ===== 3. 状态与渲染 =====
  const state = {
    open: false,
    prefs: loadPrefs(),
    currentIndex: -1,     // -1 表示紧跟最新楼层
    imgIndex: 0,
    storyExpanded: false,
    storyTouching: false,
    storyTouchTimer: 0,
    uiHidden: false,
    settingsOpen: false,
    historyOpen: false,
    archiveTab: 'history', // 'history' | 'gallery' | 'bookmarks'
    editOpen: false,
    editingNode: null,
    posterOpen: false,
    posterFormat: 'wide',
    posterSeed: null,
    lastBgmCueAt: 0,
    lastBgmCueMood: '',
    cutinTimer: null,
    pipBaseline: null,
    pipSeenIds: new Set(),
    battleHlHandler: null,
    statUpdateHandler: null,
    lastRenderSig: '',
    lastFloorCount: 0,
    lastActiveFloorKey: '',
    lastZoneKey: '',
    chatSessionSig: '',
    ownedFs: false,
    savedBodyOverflow: null,
    brokenImgSrcs: new Set(),
    brokenSpriteChars: new Set(),
    // VN 逐句演播态
    vnFloorKey: '',
    vnBeats: [],
    vnChoices: [],
    vnBeatIndex: 0,
    vnTypedLen: 0,
    vnTyping: false,
    vnAuto: false,
    vnTypeTimer: null,
    vnAutoTimer: null,
    // 舞台与声景联动句柄
    currentCast: [],
    activeSpeaker: '',
    activeMood: '',
    stageImgFromFallback: false,
    floorWindowCount: FLOOR_WINDOW_STEP,
    totalChatFloors: 0,
    castLru: new Map(),
    sleeping: false,
    syncTimer: null,
    fxRafId: 0,
    fxParticles: [],
    fxProfileKind: '',
    fxLastTs: 0,
    intertitleTimer: null,
    toastTimer: null,
    bgmUnsubs: [],
    lightboxList: [],
    lightboxIdx: 0,
    observer: null,
    topbarResizeObserver: null,
    historyGuardPushed: false,
    closingBySelf: false,
    pollTimer: null,
    syncQueued: false,
    cardCheckTimer: null,
    battleSuspended: false,
    dirtyDuringBattle: false,
    cutinFallbackTimer: null,
    cutinCloseTimer: null,
    cutinFpCleanup: null,
    // v3.0 实况演播 / 可触摸舞台 / 演出升维 / 导演台 / 番剧连播 / 归档筛选状态
    thinkingText: '',
    thinkingOpen: false,
    inspectChar: '',
    inspectMood: '',
    mvuSnapshot: null,
    choreoFloorKey: '',
    choreoBannerTimer: null,
    diceBadgeTimer: null,
    movieReplay: false,
    movieReplayPaused: false,
    directorChips: loadDirectorChips(),
    directorAdding: false,
    archiveSearch: '',
    archiveOnlyImg: false,
    archiveChar: ''
  };

  let fabEl = null;
  let overlayEl = null;

  function showToast(msg) {
    if (!overlayEl || !msg) return;
    const el = overlayEl.querySelector('.njt-toast');
    if (!el) return;
    el.textContent = String(msg);
    el.classList.add('is-show');
    if (state.toastTimer) P.clearTimeout(state.toastTimer);
    state.toastTimer = P.setTimeout(() => {
      el.classList.remove('is-show');
      state.toastTimer = null;
    }, 1800);
  }

  function showIntertitle(title, sub, eyebrow) {
    if (!overlayEl || !state.open || !title) return;
    const box = overlayEl.querySelector('.njt-intertitle');
    if (!box) return;
    const eyeEl = box.querySelector('.njt-intertitle-eye');
    const tEl = box.querySelector('.njt-intertitle-title');
    const sEl = box.querySelector('.njt-intertitle-sub');
    if (eyeEl) eyeEl.textContent = eyebrow || 'SCENE TRANSITION';
    if (tEl) tEl.textContent = String(title);
    if (sEl) {
      sEl.textContent = String(sub || '');
      sEl.hidden = !sub;
    }
    box.classList.add('is-show');
    if (state.intertitleTimer) P.clearTimeout(state.intertitleTimer);
    state.intertitleTimer = P.setTimeout(() => {
      box.classList.remove('is-show');
      state.intertitleTimer = null;
    }, 2200);
  }

  function triggerStageFx(kind) {
    if (!overlayEl || !state.open || isFxReduced()) return false;
    const stage = overlayEl.querySelector('.njt-stage');
    if (!stage) return false;
    if (kind === 'shake') {
      stage.classList.remove('is-fx-shake');
      void stage.offsetWidth;
      stage.classList.add('is-fx-shake');
      P.setTimeout(() => { try { stage.classList.remove('is-fx-shake'); } catch (_) {} }, 400);
      return true;
    }
    if (kind === 'flash') {
      const fl = stage.querySelector('.njt-stage-flash');
      if (!fl) return false;
      fl.classList.add('is-active');
      P.setTimeout(() => { try { fl.classList.remove('is-active'); } catch (_) {} }, 48);
      return true;
    }
    return false;
  }

  function applyPrefsToOverlay() {
    if (!overlayEl) return;
    const p = state.prefs;
    const pal = readActiveZonePalette();
    const reduced = isFxReduced();
    const noArt = Boolean(p.noArtMode);
    let normMode = (p.mode === 'galgame' || p.mode === 'cinema' || p.mode === 'read') ? p.mode : 'theater';
    if (noArt && (normMode === 'theater' || normMode === 'cinema')) normMode = 'read';
    const normProse = (p.proseStyle === 'plain' || p.proseStyle === 'novel') ? p.proseStyle : 'cinema';
    overlayEl.setAttribute('data-mode', normMode);
    overlayEl.setAttribute('data-no-art', noArt ? '1' : '0');
    overlayEl.setAttribute('data-theme', p.theme === 'paper' ? 'paper' : 'dark');
    overlayEl.setAttribute('data-img-fit', p.imgFit === 'cover' ? 'cover' : 'contain');
    overlayEl.setAttribute('data-split', p.split || 'balanced');
    overlayEl.setAttribute('data-stage-collapsed', p.stageCollapsed ? '1' : '0');
    overlayEl.setAttribute('data-sprite-corner', p.spriteBadgeCorner === 'br' ? 'br' : 'bl');
    overlayEl.setAttribute('data-sprite-folded', p.spriteBadgeFolded ? '1' : '0');
    const customSplitPct = Number(p.splitPct);
    if (Number.isFinite(customSplitPct) && customSplitPct >= 24 && customSplitPct <= 72) {
      overlayEl.style.setProperty('--njt-split-pct', customSplitPct.toFixed(1) + '%');
    } else {
      overlayEl.style.removeProperty('--njt-split-pct');
    }
    const collapseBtn = overlayEl.querySelector('.njt-stage-collapse-btn');
    if (collapseBtn) collapseBtn.textContent = p.stageCollapsed ? '▼ 展开插画' : '▲ 收起插画';
    overlayEl.setAttribute('data-gal-h', p.galHeight || 'md');
    overlayEl.setAttribute('data-prose-style', normProse);
    overlayEl.setAttribute('data-only-dialogue', p.onlyDialogue ? '1' : '0');
    overlayEl.setAttribute('data-ui-hidden', state.uiHidden ? '1' : '0');
    overlayEl.setAttribute('data-fx-reduced', reduced ? '1' : '0');
    overlayEl.setAttribute('data-ken-burns', (!reduced && p.kenBurns !== false) ? '1' : '0');
    overlayEl.style.setProperty('--njt-main', pal.main);
    overlayEl.style.setProperty('--njt-acc', pal.acc);
    overlayEl.style.setProperty('--cz-bg', pal.bg);
    overlayEl.style.setProperty('--cz-bg2', pal.bg2);
    overlayEl.style.setProperty('--cz-ink', pal.ink);
    overlayEl.style.setProperty('--cz-dim', pal.dim);
    overlayEl.style.setProperty('--cz-main', pal.main);
    overlayEl.style.setProperty('--cz-acc', pal.acc);
    overlayEl.style.setProperty('--njt-font-size', Math.max(13, Math.min(24, Number(p.fontSize) || 16)) + 'px');
    overlayEl.style.setProperty('--njt-gal-alpha', String(Math.max(0.55, Math.min(0.96, (Number(p.galOpacity) || 88) / 100))));
    syncTopbarMetrics();

    const modeBtns = overlayEl.querySelectorAll('[data-njt-mode]');
    for (let i = 0; i < modeBtns.length; i++) {
      modeBtns[i].classList.toggle('is-active', modeBtns[i].getAttribute('data-njt-mode') === normMode);
    }
    const zonePill = overlayEl.querySelector('.njt-zone-pill');
    if (zonePill) {
      zonePill.textContent = pal.location ? (pal.zoneName + ' · ' + pal.location) : pal.zoneName;
    }
    const themeBtn = overlayEl.querySelector('[data-njt-act="toggle-theme"]');
    if (themeBtn) themeBtn.textContent = p.theme === 'paper' ? '☾ 夜幕' : '☀ 纸笺';
    const fitBtn = overlayEl.querySelector('[data-njt-act="toggle-fit"]');
    if (fitBtn) fitBtn.textContent = p.imgFit === 'cover' ? '🖼 完整' : '🖼 铺满';
    const vnBtn = overlayEl.querySelector('[data-njt-act="toggle-vn"]');
    if (vnBtn) {
      vnBtn.classList.toggle('njt-btn-primary', Boolean(p.vnStepper));
      vnBtn.textContent = p.vnStepper ? '🎬 逐句' : '📜 整楼';
    }
    const dlgBtn = overlayEl.querySelector('[data-njt-act="toggle-only-dialogue"]');
    if (dlgBtn) {
      dlgBtn.classList.toggle('njt-btn-primary', Boolean(p.onlyDialogue));
      dlgBtn.title = p.onlyDialogue ? '恢复显示旁白与全部正文' : '台词纯享滤镜（隐藏旁白，仅看角色台词与选项）';
    }
    const dirBtn = overlayEl.querySelector('[data-njt-act="toggle-director-bar"]');
    if (dirBtn) {
      dirBtn.classList.toggle('njt-btn-primary', Boolean(p.directorBarOpen));
    }
    renderDirectorBar();
    overlayEl.setAttribute('data-story-expand', state.storyExpanded ? '1' : '0');
    const expBtn = overlayEl.querySelector('[data-njt-act="toggle-story-expand"]');
    if (expBtn) {
      expBtn.classList.toggle('njt-btn-primary', Boolean(state.storyExpanded));
      expBtn.textContent = state.storyExpanded ? '↕ 收起' : '↕ 展高';
      expBtn.title = state.storyExpanded ? '还原默认对话栏高度' : '一键拉高阅读区至 70% 屏高，方便手指滑动看文';
    }
    const inFsNow = Boolean(doc.fullscreenElement);
    overlayEl.setAttribute('data-native-fs', inFsNow ? '1' : '0');
    const fsBtn = overlayEl.querySelector('[data-njt-act="toggle-fs"]');
    if (fsBtn) {
      const isFs = Boolean(doc.fullscreenElement);
      fsBtn.innerHTML = isFs ? '⛶<span class="njt-btn-label"> 退出全屏</span>' : '⛶<span class="njt-btn-label"> 全屏</span>';
      fsBtn.classList.toggle('njt-btn-primary', isFs);
    }
    syncAtmosphereCanvas(pal);
  }

  function renderLightboxItem() {
    const lb = doc.getElementById(LB_ID);
    if (!lb || !state.lightboxList.length) return;
    const item = state.lightboxList[state.lightboxIdx] || state.lightboxList[0];
    const img = lb.querySelector('img');
    const bar = lb.querySelector('#' + LB_ID + '-bar');
    if (img) img.src = item.src;
    if (bar) {
      const multi = state.lightboxList.length > 1;
      const hasFloor = typeof item.floorIdx === 'number' && item.floorIdx >= 0;
      bar.hidden = !multi && !hasFloor;
      bar.innerHTML =
        (multi ? '<button type="button" data-lb-act="prev">‹ 上一张</button>' : '') +
        `<span>${state.lightboxIdx + 1} / ${state.lightboxList.length}${hasFloor ? ' · #' + (item.floorIdx + 1) : ''}</span>` +
        (multi ? '<button type="button" data-lb-act="next">下一张 ›</button>' : '') +
        (hasFloor ? `<button type="button" data-lb-act="jump" data-lb-floor="${item.floorIdx}">跳至本楼</button>` : '');
    }
  }

  function openLightbox(src, galleryItems, startIndex) {
    if (!src && (!galleryItems || !galleryItems.length)) return;
    removeElById(LB_ID);
    state.lightboxList = (Array.isArray(galleryItems) && galleryItems.length)
      ? galleryItems
      : [{ src, floorIdx: -1 }];
    state.lightboxIdx = typeof startIndex === 'number'
      ? Math.max(0, Math.min(state.lightboxList.length - 1, startIndex))
      : Math.max(0, state.lightboxList.findIndex(x => x.src === src));

    const lb = doc.createElement('div');
    lb.id = LB_ID;
    const img = doc.createElement('img');
    const bar = doc.createElement('div');
    bar.id = LB_ID + '-bar';
    const tip = doc.createElement('div');
    tip.id = LB_ID + '-tip';
    tip.textContent = '✕ 点击背景关闭 · ←/→ 切图';
    lb.appendChild(img);
    lb.appendChild(bar);
    lb.appendChild(tip);
    lb.addEventListener('click', (ev) => {
      const btn = ev.target && ev.target.closest ? ev.target.closest('[data-lb-act]') : null;
      if (btn) {
        ev.stopPropagation();
        const a = btn.getAttribute('data-lb-act');
        if (a === 'prev') {
          state.lightboxIdx = (state.lightboxIdx - 1 + state.lightboxList.length) % state.lightboxList.length;
          renderLightboxItem();
        } else if (a === 'next') {
          state.lightboxIdx = (state.lightboxIdx + 1) % state.lightboxList.length;
          renderLightboxItem();
        } else if (a === 'jump') {
          const fIdx = parseInt(btn.getAttribute('data-lb-floor'), 10);
          removeElById(LB_ID);
          if (Number.isFinite(fIdx) && fIdx >= 0) {
            state.currentIndex = fIdx;
            state.imgIndex = 0;
            state.historyOpen = false;
            const hm = overlayEl && overlayEl.querySelector('.njt-history-modal');
            if (hm) hm.hidden = true;
            renderStoryAndStage(true);
          }
        }
        return;
      }
      if (ev.target === img || ev.target.closest('#' + LB_ID + '-bar')) return;
      removeElById(LB_ID);
    });
    getMountRoot().appendChild(lb);
    renderLightboxItem();
  }

  // ===== 3B. 十区天气/昼夜极轻 Canvas 粒子引擎 =====
  function detectAtmosphereProfile(pal) {
    const z = String((pal && pal.zoneName) || '');
    const loc = String((pal && pal.location) || '');
    const wea = String((pal && pal.weather) || '');
    const tm = String((pal && pal.timeText) || '');
    const all = z + ' ' + loc + ' ' + wea + ' ' + tm;
    if (pal && pal.inBattle) return { kind: 'ember', c1: 'rgba(251,146,60,0.72)', c2: 'rgba(253,224,71,0.58)' };
    if (/(暴雨|雷雨|大雨|细雨|雨|阵雨)/.test(wea + ' ' + loc)) return { kind: 'rain', c1: 'rgba(147,197,253,0.44)', c2: 'rgba(186,230,253,0.28)' };
    if (/(樱吹雪|落樱|高天神原|神社|樱花|樱|花瓣|春|庭院)/.test(all)) return { kind: 'sakura', c1: 'rgba(251,182,206,0.68)', c2: 'rgba(255,228,236,0.52)' };
    if (/(雪|霜|冰|寒|冻)/.test(all)) return { kind: 'snow', c1: 'rgba(241,245,249,0.72)', c2: 'rgba(186,230,253,0.48)' };
    if (/(极乐霓虹|霓虹|赛博|直播|歌剧|夜店|电音)/.test(all)) return { kind: 'neon', c1: 'rgba(0,245,212,0.40)', c2: 'rgba(217,186,130,0.42)' };
    if (/(夜|深夜|午夜|黄昏|暮|星|月)/.test(tm + ' ' + loc)) return { kind: 'firefly', c1: 'rgba(253,224,71,0.62)', c2: 'rgba(134,239,172,0.46)' };
    return { kind: 'dust', c1: 'rgba(217,186,130,0.36)', c2: 'rgba(147,197,253,0.26)' };
  }

  function stopAtmosphereCanvas() {
    if (state.fxRafId) {
      try { P.cancelAnimationFrame(state.fxRafId); } catch (_) {}
      state.fxRafId = 0;
    }
    const cvs = overlayEl && overlayEl.querySelector('.njt-fx-canvas');
    if (cvs) {
      cvs.hidden = true;
      try {
        const ctx = cvs.getContext('2d');
        if (ctx && cvs.width > 0 && cvs.height > 0) ctx.clearRect(0, 0, cvs.width, cvs.height);
        // 归零画布尺寸以真正释放 GPU 纹理位图显存
        if (cvs.width !== 0) cvs.width = 0;
        if (cvs.height !== 0) cvs.height = 0;
      } catch (_) {}
    }
  }

  function isBattleOverlayActive() {
    try {
      if (P && P.__njBattleOpen) return true;
      if (doc && doc.documentElement && doc.documentElement.dataset && doc.documentElement.dataset.njBattleActive === '1') return true;
    } catch (_) {}
    return false;
  }

  function applyBattleSuspendState(active) {
    const next = !!active;
    state.battleSuspended = next;
    if (overlayEl) {
      if (next) overlayEl.setAttribute('data-battle-suspended', '1');
      else overlayEl.removeAttribute('data-battle-suspended');
    }
    if (next) {
      stopObservingChat();
      stopAtmosphereCanvas();
      if (typeof stopVnTimers === 'function') {
        try { stopVnTimers(); } catch (_) {}
      }
    } else if (state.open) {
      try { startObservingChat(); } catch (_) {}
      try { syncTheaterViewport(); } catch (_) {}
      try { syncAtmosphereCanvas(); } catch (_) {}
      try {
        const raf = (P && typeof P.requestAnimationFrame === 'function') ? P.requestAnimationFrame.bind(P) : null;
        if (raf) raf(() => { if (state.open && !isBattleOverlayActive()) syncAtmosphereCanvas(); });
      } catch (_) {}
      try { renderStoryAndStage(false); } catch (_) {}
      if (state.dirtyDuringBattle) {
        state.dirtyDuringBattle = false;
        try { pollWorldPipEvents(false); } catch (_) {}
        try { captureAndDiffMvuDeltas(false); } catch (_) {}
        if (state.inspectChar) {
          try { renderCharCard(); } catch (_) {}
        }
      }
    }
  }

  function onBattleActiveEvent(ev) {
    const det = (ev && ev.detail) || ev || {};
    const active = !!(det.active || det.open || isBattleOverlayActive());
    applyBattleSuspendState(active);
  }

  function onBattleModalChanged() {
    if (!state.open || !overlayEl) return;
    try { syncAtmosphereCanvas(); } catch (_) {}
  }

  function syncAtmosphereCanvas(pal) {
    if (!overlayEl) return;
    const cvs = overlayEl.querySelector('.njt-fx-canvas');
    if (!cvs) return;
    const higherOpen = isBattleOverlayActive() || isAnyHigherModalOpen();
    overlayEl.setAttribute('data-higher-modal', higherOpen ? '1' : '0');
    const active = state.open && !doc.hidden && !higherOpen && state.prefs.stageFx !== false && !isFxReduced();
    if (!active) {
      stopAtmosphereCanvas();
      return;
    }
    const prof = detectAtmosphereProfile(pal || readActiveZonePalette());
    cvs.hidden = false;
    cvs.setAttribute('data-fx-kind', prof.kind);
    const needInit = state.fxProfileKind !== prof.kind || !state.fxParticles.length;
    state.fxProfileKind = prof.kind;

    const stage = overlayEl.querySelector('.njt-stage');
    const w = Math.max(240, (stage && stage.clientWidth) || 480);
    const h = Math.max(180, (stage && stage.clientHeight) || 360);
    const dpr = Math.min(1.5, Number(P.devicePixelRatio) || 1);
    const tw = Math.round(w * dpr);
    const th = Math.round(h * dpr);
    if (cvs.width !== tw || cvs.height !== th) {
      cvs.width = tw;
      cvs.height = th;
    }
    const count = (P.innerWidth || 1280) < 640 ? 16 : 28;
    if (needInit || state.fxParticles.length !== count) {
      state.fxParticles = [];
      for (let i = 0; i < count; i++) {
        state.fxParticles.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: 1.5 + Math.random() * 3.2,
          vx: (Math.random() - 0.5) * 0.55,
          vy: 0.3 + Math.random() * 0.9,
          ph: Math.random() * Math.PI * 2,
          c: i % 2 === 0 ? prof.c1 : prof.c2
        });
      }
    }
    if (state.fxRafId) return;
    const tick = (ts) => {
      if (!state.open || doc.hidden || isBattleOverlayActive() || state.prefs.stageFx === false || isFxReduced()) {
        stopAtmosphereCanvas();
        return;
      }
      state.fxRafId = P.requestAnimationFrame(tick);
      if (ts - state.fxLastTs < 33) return; // ~30fps 省电护栏
      state.fxLastTs = ts;
      const ctx = cvs.getContext('2d');
      if (!ctx) return;
      const cw = cvs.width / dpr;
      const ch = cvs.height / dpr;
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, cw, ch);
      const kind = state.fxProfileKind;
      const pts = state.fxParticles;
      for (let i = 0; i < pts.length; i++) {
        const pt = pts[i];
        pt.ph += 0.04;
        if (kind === 'rain') {
          pt.x -= 1.2;
          pt.y += 6.2 + pt.vy * 4;
          if (pt.y > ch + 16) { pt.y = -12; pt.x = Math.random() * (cw + 40); }
          if (pt.x < -16) pt.x = cw + 12;
          ctx.strokeStyle = pt.c;
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.moveTo(pt.x, pt.y);
          ctx.lineTo(pt.x - 3, pt.y + 12);
          ctx.stroke();
        } else if (kind === 'ember') {
          pt.x += Math.sin(pt.ph) * 0.6 + pt.vx;
          pt.y -= (0.8 + pt.vy * 1.1);
          if (pt.y < -10) { pt.y = ch + 8; pt.x = Math.random() * cw; }
          ctx.fillStyle = pt.c;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, pt.r * 0.75, 0, Math.PI * 2);
          ctx.fill();
        } else if (kind === 'sakura') {
          pt.x += Math.sin(pt.ph) * 0.8 + 0.35;
          pt.y += 0.55 + pt.vy * 0.65;
          if (pt.y > ch + 12) { pt.y = -10; pt.x = Math.random() * cw; }
          if (pt.x > cw + 12) pt.x = -10;
          ctx.save();
          ctx.translate(pt.x, pt.y);
          ctx.rotate(pt.ph);
          ctx.fillStyle = pt.c;
          ctx.beginPath();
          ctx.ellipse(0, 0, pt.r * 1.4, pt.r * 0.72, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else if (kind === 'neon') {
          pt.x += Math.sin(pt.ph * 0.6) * 0.35;
          pt.y -= 0.28 + pt.vy * 0.25;
          if (pt.y < -18) { pt.y = ch + 18; pt.x = Math.random() * cw; }
          ctx.fillStyle = pt.c;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, pt.r * 2.2, 0, Math.PI * 2);
          ctx.fill();
        } else if (kind === 'firefly') {
          pt.x += Math.cos(pt.ph * 0.7) * 0.55;
          pt.y += Math.sin(pt.ph * 0.9) * 0.45;
          if (pt.x < -10) pt.x = cw + 10;
          if (pt.x > cw + 10) pt.x = -10;
          if (pt.y < -10) pt.y = ch + 10;
          if (pt.y > ch + 10) pt.y = -10;
          ctx.globalAlpha = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(pt.ph * 1.8));
          ctx.fillStyle = pt.c;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, pt.r * 0.95, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 1;
        } else {
          // snow / dust
          pt.x += Math.sin(pt.ph * 0.5) * 0.4;
          pt.y += kind === 'snow' ? (0.55 + pt.vy * 0.6) : (0.18 + pt.vy * 0.25);
          if (pt.y > ch + 10) { pt.y = -8; pt.x = Math.random() * cw; }
          ctx.fillStyle = pt.c;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, pt.r * 0.85, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    };
    state.fxRafId = P.requestAnimationFrame(tick);
  }

  // ===== 3C. 活舞台立绘渲染器（v3.3：有CG自动隐框+顶部圆头卡司条 / always降级80px圆形玻璃徽章） =====
  function syncCastStrip(cast, activeSpeaker, mvuStat) {
    if (!overlayEl) return;
    const strip = overlayEl.querySelector('.njt-cast-strip');
    if (!strip) return;
    const valid = Array.isArray(cast) ? cast.filter(c => c && c.name && !state.brokenSpriteChars.has(c.name)) : [];
    if (valid.length < 1) {
      strip.hidden = true;
      strip.dataset.castSig = '';
      if (strip.innerHTML) strip.innerHTML = '';
      return;
    }
    strip.hidden = false;
    const sig = valid.map(c => c.name + ':' + (c.name === activeSpeaker ? 1 : 0)).join('|');
    if (strip.dataset.castSig === sig) return;
    strip.dataset.castSig = sig;
    strip.innerHTML = valid.map((c) => {
      const urls = resolveDiffSpriteUrls(c.name, c.mood || '微笑', mvuStat);
      const isAct = activeSpeaker ? (c.name === activeSpeaker) : (c === valid[0]);
      const av = urls.length
        ? `<img class="njt-cast-av" src="${escapeHtml(urls[0])}" alt="" />`
        : `<span class="njt-cast-av">${escapeHtml(c.name.slice(0, 1))}</span>`;
      return `<button type="button" class="njt-cast-pill ${isAct ? 'is-active' : ''}" data-njt-cast-char="${escapeHtml(c.name)}" title="点击切焦或查看 ${escapeHtml(c.name)} 20 表情剧场名片">${av}<span>${escapeHtml(c.name)}</span></button>`;
    }).join('');
  }

  function renderStageSprites(cast, activeSpeaker, activeMood, hasStageImg, mvuStat) {
    if (!overlayEl) return;
    const wrap = overlayEl.querySelector('.njt-sprite-stage');
    if (!wrap) return;
    const sm = state.prefs.spriteMode || 'auto';
    // v3.3: 只要有 CG（含回退 CG），auto 模式直接隐藏 .njt-sprite-stage，仅保留顶部圆形卡司条；always 模式降级为 80px 圆形玻璃徽章
    const hasAnyCg = Boolean(hasStageImg);
    const isBadgeMode = Boolean(sm === 'always' && hasAnyCg);
    const shouldShow = sm === 'always' || (sm === 'auto' && !hasAnyCg);
    const fullList = Array.isArray(cast) ? cast.filter(c => c && c.name && !state.brokenSpriteChars.has(c.name)) : [];

    overlayEl.setAttribute('data-sprite-badge', isBadgeMode ? '1' : '0');
    overlayEl.setAttribute('data-sprite-corner', state.prefs.spriteBadgeCorner === 'br' ? 'br' : 'bl');
    overlayEl.setAttribute('data-sprite-folded', state.prefs.spriteBadgeFolded ? '1' : '0');

    if (!fullList.length || sm === 'off') {
      wrap.hidden = true;
      if (wrap.innerHTML) wrap.innerHTML = '';
      wrap.dataset.spriteSig = '';
      overlayEl.setAttribute('data-has-sprites', '0');
      overlayEl.setAttribute('data-sprite-count', '0');
      syncCastStrip([], '', mvuStat);
      return;
    }

    if (!shouldShow) {
      wrap.hidden = true;
      if (wrap.innerHTML) wrap.innerHTML = '';
      wrap.dataset.spriteSig = '';
      overlayEl.setAttribute('data-has-sprites', '0');
      overlayEl.setAttribute('data-sprite-count', '0');
      const spName = activeSpeaker || fullList[0].name;
      state.activeSpeaker = spName;
      state.activeMood = activeMood || fullList[0].mood || '微笑';
      syncCastStrip(fullList, spName, mvuStat);
      return;
    }

    // 若指定 activeSpeaker 且不在前 3 位，优先带入舞台 3 人编队
    let stagePool = fullList.slice(0, 3);
    if (activeSpeaker && !stagePool.some(c => c.name === activeSpeaker)) {
      const found = fullList.find(c => c.name === activeSpeaker) || { name: activeSpeaker, mood: activeMood || '微笑', weight: 999 };
      stagePool = [found, ...stagePool.slice(0, 2)];
    }

    let list = stagePool.map((c) => {
      const isSp = activeSpeaker ? (c.name === activeSpeaker) : (stagePool.length === 1 || c === stagePool[0]);
      const mood = (isSp && activeMood) ? activeMood : (c.mood || '微笑');
      return {
        name: c.name,
        mood,
        speaking: isSp,
        urls: resolveDiffSpriteUrls(c.name, mood, mvuStat)
      };
    });

    // 徽章模式仅展示主发言者 1 枚 80px 圆形玻璃徽章
    if (isBadgeMode) {
      const primary = list.find(x => x.speaking) || list[0];
      list = primary ? [primary] : [];
    } else if (list.length === 3) {
      // 3 人修罗场/群像站位：将当前发言者置中 C 位，两侧辅位自然烘托
      const spIdx = list.findIndex(x => x.speaking);
      if (spIdx >= 0 && spIdx !== 1) {
        const spItem = list.splice(spIdx, 1)[0];
        list = [list[0], spItem, list[1]];
      }
    }

    state.activeSpeaker = (list.find(x => x.speaking) || list[0]).name;
    state.activeMood = (list.find(x => x.speaking) || list[0]).mood;
    syncCastStrip(fullList, state.activeSpeaker, mvuStat);

    const sig = (isBadgeMode ? `B:${state.prefs.spriteBadgeFolded ? 1 : 0}:${state.prefs.spriteBadgeCorner || 'bl'}|` : 'F|')
      + list.map(x => `${x.name}:${x.mood}:${x.speaking ? 1 : 0}:${x.urls[0] || ''}`).join('|');
    wrap.hidden = false;
    overlayEl.setAttribute('data-has-sprites', '1');
    overlayEl.setAttribute('data-sprite-count', String(list.length));
    if (wrap.dataset.spriteSig === sig) return;
    wrap.dataset.spriteSig = sig;
    wrap.innerHTML = '';

    list.forEach((item) => {
      if (!item.urls.length) return;
      const slot = doc.createElement('div');
      slot.className = 'njt-sprite-slot ' + (item.speaking ? 'is-speaking' : 'is-listening');
      slot.setAttribute('data-sprite-char', item.name);
      slot.setAttribute('data-sprite-mood', item.mood);
      slot.setAttribute('data-njt-inspect-char', item.name);
      slot.setAttribute('role', 'button');
      slot.setAttribute('tabindex', '0');
      slot.title = `点击查看 ${item.name} 的剧场名片与 20 表情试演`;
      const img = doc.createElement('img');
      img.className = 'njt-sprite-img';
      img.alt = `${item.name} · ${item.mood}`;
      let fbIdx = 0;
      img.addEventListener('error', () => {
        fbIdx++;
        if (fbIdx < item.urls.length) {
          img.src = item.urls[fbIdx];
        } else {
          state.brokenSpriteChars.add(item.name);
          slot.remove();
          const remain = wrap.querySelectorAll('.njt-sprite-slot').length;
          overlayEl.setAttribute('data-has-sprites', remain > 0 ? '1' : '0');
          overlayEl.setAttribute('data-sprite-count', String(remain));
          if (remain === 0) wrap.hidden = true;
        }
      });
      img.src = item.urls[0];
      const tag = doc.createElement('div');
      tag.className = 'njt-sprite-tag';
      tag.textContent = `${item.name} · ${item.mood}`;
      slot.appendChild(img);
      slot.appendChild(tag);
      wrap.appendChild(slot);
    });

    if (isBadgeMode) {
      const ctrls = doc.createElement('div');
      ctrls.className = 'njt-badge-ctrls';
      const folded = Boolean(state.prefs.spriteBadgeFolded);
      ctrls.innerHTML = folded
        ? `<button type="button" class="njt-badge-ctrl-btn njt-badge-fold-pill" data-njt-act="sprite-badge-fold" title="展开 80px 立绘圆章">👤 ${escapeHtml(state.activeSpeaker || '立绘')}</button>`
          + `<button type="button" class="njt-badge-ctrl-btn" data-njt-act="sprite-badge-corner" title="切换左下/右下角位">⇄</button>`
        : `<button type="button" class="njt-badge-ctrl-btn" data-njt-act="sprite-badge-corner" title="切换左下/右下角位">⇄</button>`
          + `<button type="button" class="njt-badge-ctrl-btn" data-njt-act="sprite-badge-fold" title="折叠立绘圆章">−</button>`;
      wrap.appendChild(ctrls);
    }
  }

  // ===== 3C-2. v3.0 思考胶囊 / 剧场名片浮卡 / MVU 肩头飘字 / 16 类演出标签升维 / 导演台 / 番剧连播 =====
  function syncThinkingCapsule(genNow) {
    if (!overlayEl) return;
    const pill = overlayEl.querySelector('.njt-thinking-pill');
    const pop = overlayEl.querySelector('.njt-thinking-pop');
    if (!pill || !pop) return;
    const txt = String(state.thinkingText || '').trim();
    if (!txt) {
      pill.hidden = true;
      pop.hidden = true;
      state.thinkingOpen = false;
      return;
    }
    pill.hidden = false;
    pill.textContent = genNow ? '🎭 幕后排练中…' : `🎭 幕后思考 (${txt.length}字)`;
    pop.hidden = !state.thinkingOpen;
    if (state.thinkingOpen) {
      const body = pop.querySelector('.njt-thinking-pop-body');
      if (body) body.textContent = txt;
    }
  }

  function readCharacterMvuProfile(charName, mvuStat) {
    const st = mvuStat || ((P.ChordHost && typeof P.ChordHost.getStat === 'function') ? (P.ChordHost.getStat('latest') || {}) : {});
    const nm = String(charName || '').trim();
    const out = { name: nm, affinity: null, trust: null, mood: '', status: '', weapon: '', rank: '', faction: '', note: '' };
    if (!nm || !st || typeof st !== 'object') return out;
    const buckets = [st['在场角色'], st['队伍'], st['羁绊'], st['关系'], st['角色档案'], st['人物']];
    for (let i = 0; i < buckets.length; i++) {
      const b = buckets[i];
      if (!b || typeof b !== 'object' || !b[nm]) continue;
      const rec = b[nm];
      if (typeof rec === 'number') {
        if (out.affinity === null) out.affinity = rec;
        continue;
      }
      if (typeof rec !== 'object') continue;
      const rd = (keys) => {
        for (let k = 0; k < keys.length; k++) {
          if (rec[keys[k]] != null && rec[keys[k]] !== '') {
            const v = readUnwrappedStat(rec[keys[k]], '');
            if (v !== '' && v != null) return v;
          }
        }
        return null;
      };
      if (out.affinity === null) {
        const aff = rd(['好感', '好感度', '羁绊值', '羁绊', '亲密度']);
        if (aff !== null) out.affinity = aff;
      }
      if (out.trust === null) {
        const tr = rd(['信赖', '信赖度', '信任', '信任度']);
        if (tr !== null) out.trust = tr;
      }
      if (!out.mood) out.mood = String(rd(['情绪', '表情', '心情', '当前情绪']) || '');
      if (!out.status) out.status = String(rd(['状态', '伤势', '当前状态', '健康']) || '');
      if (!out.weapon) out.weapon = String(rd(['专武', '武器', '兵装', '武装']) || '');
      if (!out.rank) out.rank = String(rd(['阶位', '羁绊阶段', '关系阶段', '定位']) || '');
      if (!out.faction) out.faction = String(rd(['大区', '所属', '阵营', '势力']) || '');
      if (!out.note) out.note = String(rd(['备注', '心声', '印象', '简介']) || '');
    }
    return out;
  }

  function renderCharCard() {
    if (!overlayEl) return;
    const card = overlayEl.querySelector('.njt-char-card');
    if (!card) return;
    if (!state.inspectChar) {
      card.hidden = true;
      return;
    }
    const st = (P.ChordHost && typeof P.ChordHost.getStat === 'function') ? (P.ChordHost.getStat('latest') || {}) : {};
    const prof = readCharacterMvuProfile(state.inspectChar, st);
    const castHit = state.currentCast.find(c => c.name === state.inspectChar);
    const curMood = state.inspectMood || (castHit && castHit.mood) || prof.mood || '微笑';
    const urls = resolveDiffSpriteUrls(state.inspectChar, curMood, st);
    const subParts = [];
    if (prof.faction) subParts.push(prof.faction);
    if (prof.rank) subParts.push(prof.rank);
    if (prof.weapon) subParts.push('⚔ ' + prof.weapon);

    const chips = [];
    if (prof.affinity !== null) chips.push(`♥ 好感 ${prof.affinity}`);
    if (prof.trust !== null) chips.push(`✦ 信赖 ${prof.trust}`);
    chips.push(`🎭 表情：${curMood}`);
    if (prof.status) chips.push(`🩺 ${prof.status}`);

    card.hidden = false;
    card.innerHTML = `
      <div class="njt-char-head">
        ${urls.length ? `<img class="njt-char-avatar" src="${escapeHtml(urls[0])}" alt="${escapeHtml(state.inspectChar)}" />` : `<div class="njt-char-avatar" style="display:flex;align-items:center;justify-content:center;font-size:20px;color:var(--njt-acc)">${escapeHtml(state.inspectChar.slice(0, 1))}</div>`}
        <div class="njt-char-meta">
          <div class="njt-char-name">${escapeHtml(state.inspectChar)}</div>
          <div class="njt-char-sub">${escapeHtml(subParts.join(' · ') || '诺亚剧院在场卡司')}</div>
        </div>
        <button type="button" class="njt-btn njt-btn-sm" data-njt-act="close-char-card" aria-label="关闭名片">✕</button>
      </div>
      <div class="njt-char-stats">
        ${chips.map(x => `<span class="njt-char-stat">${escapeHtml(x)}</span>`).join('')}
      </div>
      ${prof.note ? `<div style="font-size:12px;line-height:1.55;color:rgba(203,213,225,0.88)">${escapeHtml(prof.note.slice(0, 120))}</div>` : ''}
      <div class="njt-char-acts">
        <button type="button" class="njt-btn njt-btn-sm njt-btn-primary" data-njt-char-act="mention" data-char="${escapeHtml(state.inspectChar)}">@ 喊她说话</button>
        <button type="button" class="njt-btn njt-btn-sm" data-njt-char-act="dm" data-char="${escapeHtml(state.inspectChar)}">💬 手机私聊</button>
        <button type="button" class="njt-btn njt-btn-sm" data-njt-char-act="focus" data-char="${escapeHtml(state.inspectChar)}">📌 置为C位</button>
      </div>
      <div>
        <div style="font-size:11px;color:#94a3b8;margin-bottom:4px">20 表情即时试演（点击实时切换立绘差分）</div>
        <div class="njt-char-moods">
          ${DIFF_MOODS.map(m => `<button type="button" class="njt-char-mood-btn ${m === curMood ? 'is-active' : ''}" data-njt-mood-preview="${escapeHtml(m)}" data-char="${escapeHtml(state.inspectChar)}">${escapeHtml(m)}</button>`).join('')}
        </div>
      </div>
    `;
  }

  function openCharCard(charName) {
    const nm = String(charName || '').trim();
    if (!nm || !overlayEl) return false;
    if (state.inspectChar === nm) {
      closeCharCard();
      return false;
    }
    state.inspectChar = nm;
    const hit = state.currentCast.find(c => c.name === nm);
    state.inspectMood = (hit && hit.mood) || (state.activeSpeaker === nm ? state.activeMood : '') || '微笑';
    renderCharCard();
    return true;
  }

  function closeCharCard() {
    state.inspectChar = '';
    state.inspectMood = '';
    const card = overlayEl && overlayEl.querySelector('.njt-char-card');
    if (card) card.hidden = true;
  }

  function previewCharMood(charName, mood) {
    const nm = String(charName || '').trim();
    const m = String(mood || '微笑').trim();
    if (!nm || !overlayEl) return false;
    state.inspectMood = m;
    const st = (P.ChordHost && typeof P.ChordHost.getStat === 'function') ? (P.ChordHost.getStat('latest') || {}) : {};
    const cast = state.currentCast.slice();
    const idx = cast.findIndex(c => c.name === nm);
    if (idx >= 0) cast[idx] = Object.assign({}, cast[idx], { mood: m });
    else cast.unshift({ name: nm, mood: m, weight: 999 });
    state.currentCast = cast;
    const hasStageImg = overlayEl.getAttribute('data-has-stage-img') === '1';
    renderStageSprites(cast, nm, m, hasStageImg, st);
    if (state.inspectChar === nm) renderCharCard();
    return true;
  }

  function spawnDeltaFloat(targetChar, text, tone) {
    if (!overlayEl || !state.open || state.prefs.deltaFloat === false || isFxReduced() || !text) return false;
    const layer = overlayEl.querySelector('.njt-delta-layer');
    const stage = overlayEl.querySelector('.njt-stage');
    if (!layer || !stage) return false;
    let leftPx = stage.clientWidth * 0.5;
    let topPx = Math.max(54, stage.clientHeight * 0.28);
    if (targetChar && targetChar !== '__hero__') {
      const slots = stage.querySelectorAll('.njt-sprite-slot[data-sprite-char]');
      for (let i = 0; i < slots.length; i++) {
        if (slots[i].getAttribute('data-sprite-char') === targetChar) {
          const sr = stage.getBoundingClientRect();
          const cr = slots[i].getBoundingClientRect();
          if (cr.width > 0 && sr.width > 0) {
            leftPx = (cr.left - sr.left) + cr.width * 0.62;
            topPx = Math.max(42, (cr.top - sr.top) + cr.height * 0.22);
          }
          break;
        }
      }
    }
    const existingCount = layer.querySelectorAll('.njt-delta-float').length;
    const el = doc.createElement('div');
    el.className = 'njt-delta-float ' + (tone === 'neg' ? 'is-neg' : (tone === 'good' ? 'is-good' : 'is-pos'));
    el.textContent = String(text);
    el.style.left = Math.round(Math.max(56, Math.min(Math.max(80, stage.clientWidth - 56), leftPx))) + 'px';
    el.style.top = Math.round(Math.max(38, topPx + (existingCount % 4) * 24)) + 'px';
    layer.appendChild(el);
    P.setTimeout(() => { try { el.remove(); } catch (_) {} }, 2200);
    return true;
  }

  function buildMvuNumericSnapshot(st) {
    const snap = { heroHp: null, heroSan: null, chars: {} };
    if (!st || typeof st !== 'object') return snap;
    const toNum = (v) => {
      const u = readUnwrappedStat(v, null);
      if (u === null || u === '' || typeof u === 'boolean') return null;
      const n = Number(u);
      return Number.isFinite(n) ? n : null;
    };
    const h = st['主角'] || {};
    snap.heroHp = toNum(h['生命'] != null ? h['生命'] : (h['当前血量'] != null ? h['当前血量'] : h['血量']));
    snap.heroSan = toNum(h['理智']);
    const buckets = [st['在场角色'], st['队伍'], st['羁绊'], st['关系']];
    for (let i = 0; i < buckets.length; i++) {
      const b = buckets[i];
      if (!b || typeof b !== 'object') continue;
      Object.keys(b).forEach((k) => {
        if (!k || k === '$meta' || k === '主角') return;
        const rec = b[k];
        if (typeof rec === 'number' && Number.isFinite(rec)) {
          if (!snap.chars[k]) snap.chars[k] = { aff: null, trust: null };
          if (snap.chars[k].aff === null) snap.chars[k].aff = rec;
        } else if (rec && typeof rec === 'object') {
          const aff = toNum(rec['好感'] != null ? rec['好感'] : (rec['好感度'] != null ? rec['好感度'] : rec['羁绊值']));
          const trust = toNum(rec['信赖'] != null ? rec['信赖'] : (rec['信赖度'] != null ? rec['信赖度'] : rec['信任']));
          if (aff !== null || trust !== null) {
            if (!snap.chars[k]) snap.chars[k] = { aff: null, trust: null };
            if (snap.chars[k].aff === null && aff !== null) snap.chars[k].aff = aff;
            if (snap.chars[k].trust === null && trust !== null) snap.chars[k].trust = trust;
          }
        }
      });
    }
    return snap;
  }

  function captureAndDiffMvuDeltas(initOnly) {
    try {
      const st = (P.ChordHost && typeof P.ChordHost.getStat === 'function') ? (P.ChordHost.getStat('latest') || {}) : {};
      const next = buildMvuNumericSnapshot(st);
      if (initOnly || !state.mvuSnapshot) {
        state.mvuSnapshot = next;
        return;
      }
      const prev = state.mvuSnapshot;
      if (state.open && state.prefs.deltaFloat !== false && !isFxReduced()) {
        if (prev.heroHp !== null && next.heroHp !== null && next.heroHp !== prev.heroHp) {
          const d = next.heroHp - prev.heroHp;
          spawnDeltaFloat('__hero__', `♥ 生命 ${d > 0 ? '+' + d : d}`, d > 0 ? 'good' : 'neg');
        }
        if (prev.heroSan !== null && next.heroSan !== null && next.heroSan !== prev.heroSan) {
          const d = next.heroSan - prev.heroSan;
          spawnDeltaFloat('__hero__', `🧠 理智 ${d > 0 ? '+' + d : d}`, d > 0 ? 'good' : 'neg');
        }
        Object.keys(next.chars).forEach((nm) => {
          const cNext = next.chars[nm];
          const cPrev = prev.chars[nm];
          if (!cPrev) return;
          if (cPrev.aff !== null && cNext.aff !== null && cNext.aff !== cPrev.aff) {
            const d = cNext.aff - cPrev.aff;
            spawnDeltaFloat(nm, `${nm} ♥ ${d > 0 ? '+' + d : d}`, d > 0 ? 'pos' : 'neg');
          }
          if (cPrev.trust !== null && cNext.trust !== null && cNext.trust !== cPrev.trust) {
            const d = cNext.trust - cPrev.trust;
            spawnDeltaFloat(nm, `${nm} ✦ 信赖 ${d > 0 ? '+' + d : d}`, d > 0 ? 'good' : 'neg');
          }
        });
      }
      state.mvuSnapshot = next;
    } catch (_) {}
  }

  function clearFloorChoreo() {
    if (!overlayEl) return;
    const stage = overlayEl.querySelector('.njt-stage');
    if (stage) stage.removeAttribute('data-choreo');
    const banner = overlayEl.querySelector('.njt-choreo-banner');
    if (banner) banner.classList.remove('is-show');
    const dice = overlayEl.querySelector('.njt-dice-badge');
    if (dice) dice.classList.remove('is-show');
  }

  function triggerTagChoreo(kind, payload) {
    if (!overlayEl || !state.open || state.prefs.tagChoreo === false) return false;
    const stage = overlayEl.querySelector('.njt-stage');
    const banner = overlayEl.querySelector('.njt-choreo-banner');
    const diceEl = overlayEl.querySelector('.njt-dice-badge');
    const p = (payload && typeof payload === 'object') ? payload : {};
    const reduced = isFxReduced();

    const showBanner = (bKind, eye, title, sub, ms) => {
      if (!banner) return;
      banner.setAttribute('data-choreo-kind', bKind);
      const eEl = banner.querySelector('.njt-choreo-eye');
      const tEl = banner.querySelector('.njt-choreo-title');
      const sEl = banner.querySelector('.njt-choreo-sub');
      if (eEl) eEl.textContent = eye;
      if (tEl) tEl.textContent = title;
      if (sEl) {
        sEl.textContent = sub || '';
        sEl.hidden = !sub;
      }
      banner.classList.add('is-show');
      if (state.choreoBannerTimer) P.clearTimeout(state.choreoBannerTimer);
      state.choreoBannerTimer = P.setTimeout(() => {
        banner.classList.remove('is-show');
        state.choreoBannerTimer = null;
      }, ms || 3200);
    };

    if (kind === 'bond') {
      showBanner('bond', 'BOND RESONANCE', p.title || '✦ 羁绊突破', p.sub || '和弦共鸣深化，命运的丝线再度收紧', 3400);
      syncBgmMoodFromSpeech('感动', '温柔 牵手 心动');
      return true;
    }
    if (kind === 'shuraba') {
      if (stage) stage.setAttribute('data-choreo', 'shuraba');
      showBanner('shuraba', 'SHURABA STANDOFF', p.title || '⚡ 修罗场对峙', p.sub || '双方视线交锋，舞台空气骤然紧绷', 2800);
      return true;
    }
    if (kind === 'ult') {
      if (!reduced) {
        playBattleCutin({ title: p.title || '⚡ 奥义解放', sub: p.sub || '调律终结技发动', ms: 540 });
        triggerStageFx('flash');
        triggerStageFx('shake');
      } else {
        showBanner('bond', 'ULTIMATE ARTS', p.title || '⚡ 奥义解放', p.sub || '', 2400);
      }
      return true;
    }
    if (kind === 'corridor') {
      if (stage) stage.setAttribute('data-choreo', 'corridor');
      showIntertitle(p.title || '虚回廊剧目', p.sub || '', 'VOID CORRIDOR PLAYBILL');
      return true;
    }
    if (kind === 'loot') {
      showBanner('loot', 'STAGE CLEAR', p.title || '✦ 剧目通关 · 结算达成', p.sub || '', 3400);
      return true;
    }
    if (kind === 'dice') {
      if (!diceEl) return false;
      const tier = p.tier || (/大成功/.test(p.label || '') ? 'crit' : (/大失败/.test(p.label || '') ? 'fumble' : 'normal'));
      diceEl.setAttribute('data-dice-tier', tier);
      diceEl.textContent = `🎲 ${p.label || '命运骰检定'}`;
      diceEl.classList.add('is-show');
      if (tier === 'fumble' && !reduced) triggerStageFx('shake');
      if (tier === 'crit' && !reduced) triggerStageFx('flash');
      if (state.diceBadgeTimer) P.clearTimeout(state.diceBadgeTimer);
      state.diceBadgeTimer = P.setTimeout(() => {
        diceEl.classList.remove('is-show');
        state.diceBadgeTimer = null;
      }, 3600);
      return true;
    }
    return false;
  }

  function detectFloorChoreography(mesText, floorKey, mvuStat) {
    if (!overlayEl || !mesText || state.prefs.tagChoreo === false) return;
    if (floorKey === state.choreoFloorKey) return;
    state.choreoFloorKey = floorKey;
    clearFloorChoreo();
    try {
      const bondEl = mesText.querySelector('.custom-cz-bond, .cz-bond');
      if (bondEl) {
        const face = bondEl.querySelector('.custom-cz-face, .cz-face');
        const charNm = (face && face.dataset && face.dataset.char) || '';
        const rank = (bondEl.querySelector('.custom-cz-bond-rank, .cz-bond-rank') || {}).textContent || '';
        const vow = (bondEl.querySelector('.custom-cz-bond-vow, .cz-bond-vow, .custom-cz-bond-desc, .cz-bond-desc') || {}).textContent || '';
        triggerTagChoreo('bond', {
          title: charNm ? `✦ 羁绊突破 · ${charNm}${rank ? ' · ' + rank.trim() : ''}` : `✦ 羁绊突破${rank ? ' · ' + rank.trim() : ''}`,
          sub: String(vow || '').trim().slice(0, 72)
        });
      }
      const banterEl = mesText.querySelector('.custom-cz-banter, .cz-banter');
      if (banterEl) {
        const a = String((banterEl.querySelector('.custom-cz-b-a, .cz-b-a') || {}).textContent || '').trim();
        const b = String((banterEl.querySelector('.custom-cz-b-b, .cz-b-b') || {}).textContent || '').trim();
        const topic = String((banterEl.querySelector('.custom-cz-b-topic, .cz-b-topic') || {}).textContent || '').trim();
        if (a && b) {
          const cast = state.currentCast.slice();
          [b, a].forEach((nm) => {
            if (nm && !cast.some(c => c.name === nm) && !isUserSpeakerName(nm, mvuStat)) {
              cast.unshift({ name: nm, mood: '凝重', weight: 950 });
            }
          });
          state.currentCast = cast;
          renderStageSprites(cast, a, '凝重', overlayEl.getAttribute('data-has-stage-img') === '1', mvuStat);
        }
        triggerTagChoreo('shuraba', {
          title: (a && b) ? `⚡ 修罗场 · ${a} VS ${b}` : '⚡ 修罗场对峙',
          sub: topic.slice(0, 64)
        });
      }
      const ultEl = mesText.querySelector('.custom-cz-ult, .cz-ult');
      if (ultEl) {
        const skill = String((ultEl.querySelector('.custom-cz-ult-skill, .cz-ult-skill') || {}).textContent || '').trim();
        const quote = String((ultEl.querySelector('.custom-cz-ult-quote, .cz-ult-quote') || {}).textContent || '').trim();
        triggerTagChoreo('ult', { title: skill ? `⚡ ${skill}` : '⚡ 奥义解放', sub: quote.slice(0, 64) });
      }
      const slipEl = mesText.querySelector('.custom-cz-slip, .cz-slip');
      if (slipEl) {
        const play = String((slipEl.querySelector('.custom-cz-slip-play, .cz-slip-play') || {}).textContent || '').trim();
        const act = String((slipEl.querySelector('.custom-cz-slip-act, .cz-slip-act, .custom-cz-slip-law, .cz-slip-law') || {}).textContent || '').trim();
        triggerTagChoreo('corridor', { title: play || '虚回廊剧目', sub: act.slice(0, 64) });
      }
      const lootEl = mesText.querySelector('.custom-cz-loot-head, .cz-loot-head');
      if (lootEl) {
        const play = String((lootEl.querySelector('.custom-cz-loot-play, .cz-loot-play') || {}).textContent || '').trim();
        const rank = String((lootEl.querySelector('.custom-cz-loot-rank, .cz-loot-rank') || {}).textContent || '').trim();
        triggerTagChoreo('loot', { title: `✦ 通关结算${rank ? ' · ' + rank : ''}`, sub: play.slice(0, 64) });
      }
      const diceNode = mesText.querySelector('.custom-cz-dice, .cz-dice, .nj-dice-card, [data-dice-result]');
      if (diceNode) {
        const lbl = String(diceNode.getAttribute('data-dice-result') || diceNode.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 44);
        if (lbl) triggerTagChoreo('dice', { label: lbl });
      } else {
        const txtSample = String(mesText.textContent || '').slice(0, 4000);
        const dm = txtSample.match(/(?:命运骰|检定)[^\n。！？]{0,22}(大成功|大失败|极难成功|成功|失败)/);
        if (dm) triggerTagChoreo('dice', { label: dm[0].replace(/\s+/g, ' ').trim().slice(0, 36) });
      }
    } catch (_) {}
  }

  function renderDirectorBar() {
    if (!overlayEl) return;
    const bar = overlayEl.querySelector('.njt-director-bar');
    if (!bar) return;
    const show = Boolean(state.prefs.directorBarOpen);
    bar.hidden = !show;
    if (!show) return;
    const chips = state.directorChips || DEFAULT_DIRECTOR_CHIPS;
    const chipsHtml = chips.map((c, idx) =>
      `<span class="njt-dir-chip" data-njt-dir-chip="${idx}" title="点击填入指令，Shift+点击直接发送">${escapeHtml(c)}<button type="button" class="njt-dir-del" data-njt-dir-del="${idx}" aria-label="删除指令">×</button></span>`
    ).join('');
    const addHtml = state.directorAdding
      ? `<input type="text" class="njt-dir-add-input" placeholder="输入后回车添加…" /><button type="button" class="njt-btn njt-btn-sm njt-btn-primary" data-njt-act="dir-add-confirm">确定</button><button type="button" class="njt-btn njt-btn-sm" data-njt-act="dir-add-cancel">取消</button>`
      : `<button type="button" class="njt-btn njt-btn-sm" data-njt-act="dir-add-open" title="自定义新的导演快捷指令">+ 自定义</button><button type="button" class="njt-btn njt-btn-sm" data-njt-act="dir-reset" title="恢复默认导演指令">↺</button>`;
    bar.innerHTML = `<span style="font-size:11px;color:var(--njt-acc);font-weight:700;margin-right:2px">🎬 导演台</span>${chipsHtml}${addHtml}`;
    if (state.directorAdding) {
      const inp = bar.querySelector('.njt-dir-add-input');
      if (inp) P.setTimeout(() => { try { inp.focus(); } catch (_) {} }, 20);
    }
  }

  function syncReplayHud() {
    if (!overlayEl) return;
    const hud = overlayEl.querySelector('.njt-replay-hud');
    if (!hud) return;
    hud.hidden = !state.movieReplay;
    if (!state.movieReplay) return;
    const msgs = getChatMessages();
    const curIdx = state.currentIndex < 0 ? Math.max(0, msgs.length - 1) : state.currentIndex;
    const txtEl = hud.querySelector('.njt-replay-status');
    const pBtn = hud.querySelector('[data-njt-act="replay-toggle-pause"]');
    if (txtEl) txtEl.textContent = `🎬 番剧连播 · #${curIdx + 1}/${msgs.length}`;
    if (pBtn) pBtn.textContent = state.movieReplayPaused ? '▶ 继续' : '⏸ 暂停';
  }

  function startMovieReplay(startIdx) {
    if (!overlayEl) openTheater();
    else if (!state.open) openTheater();
    const msgs = getChatMessages();
    if (!msgs.length) {
      showToast('当前尚无可连播的剧情楼层');
      return false;
    }
    let idx = typeof startIdx === 'number' && Number.isFinite(startIdx) ? startIdx : 0;
    while (idx < msgs.length - 1 && isOpeningFormMessage(msgs[idx].mesText, idx)) idx++;
    idx = Math.max(0, Math.min(msgs.length - 1, idx));
    state.movieReplay = true;
    state.movieReplayPaused = false;
    state.historyOpen = false;
    const hm = overlayEl.querySelector('.njt-history-modal');
    if (hm) hm.hidden = true;
    state.prefs.vnStepper = true;
    savePrefs(state.prefs);
    state.currentIndex = idx >= msgs.length - 1 ? -1 : idx;
    state.imgIndex = 0;
    state.vnFloorKey = '';
    state.vnBeatIndex = 0;
    state.vnAuto = true;
    applyPrefsToOverlay();
    renderStoryAndStage(true);
    syncReplayHud();
    showIntertitle(`第 ${idx + 1} 幕 · 番剧连播启动`, '自动跨楼演播中，随时可暂停或退出', 'MOVIE REPLAY');
    return true;
  }

  function toggleMovieReplayPause() {
    if (!state.movieReplay) return false;
    state.movieReplayPaused = !state.movieReplayPaused;
    state.vnAuto = !state.movieReplayPaused;
    syncVnAutoBtn();
    syncReplayHud();
    if (state.vnAuto) {
      if (!state.vnTyping) scheduleVnAuto();
    } else if (state.vnAutoTimer) {
      P.clearTimeout(state.vnAutoTimer);
      state.vnAutoTimer = null;
    }
    return true;
  }

  function stopMovieReplay(silent) {
    if (!state.movieReplay) return false;
    state.movieReplay = false;
    state.movieReplayPaused = false;
    state.vnAuto = false;
    if (state.vnAutoTimer) {
      P.clearTimeout(state.vnAutoTimer);
      state.vnAutoTimer = null;
    }
    syncVnAutoBtn();
    syncReplayHud();
    if (!silent) showToast('⏹ 已退出番剧连播');
    return true;
  }

  // ===== 3D. 真·Galgame 逐句演播控制器（VN Stepper，v3.0 支持番剧跨楼连播） =====
  function stopVnTimers() {
    if (state.vnTypeTimer) {
      P.clearInterval(state.vnTypeTimer);
      state.vnTypeTimer = null;
    }
    if (state.vnAutoTimer) {
      P.clearTimeout(state.vnAutoTimer);
      state.vnAutoTimer = null;
    }
    state.vnTyping = false;
  }

  function scheduleVnAuto() {
    if (state.vnAutoTimer) {
      P.clearTimeout(state.vnAutoTimer);
      state.vnAutoTimer = null;
    }
    if (!state.vnAuto || !state.open || !state.prefs.vnStepper) return;
    const atLastBeat = state.vnBeatIndex >= state.vnBeats.length - 1;
    if (atLastBeat && !state.movieReplay) {
      state.vnAuto = false;
      syncVnAutoBtn();
      return;
    }
    const ms = Math.max(1000, Math.min(8000, Number(state.prefs.vnAutoMs) || 2800));
    state.vnAutoTimer = P.setTimeout(() => {
      state.vnAutoTimer = null;
      if (!state.vnAuto || !state.open || !state.prefs.vnStepper) return;
      if (state.vnBeatIndex >= state.vnBeats.length - 1) {
        if (state.movieReplay) {
          const msgs = getChatMessages();
          const curIdx = state.currentIndex < 0 ? (msgs.length - 1) : state.currentIndex;
          let nextIdx = curIdx + 1;
          while (nextIdx < msgs.length && isOpeningFormMessage(msgs[nextIdx].mesText, nextIdx)) nextIdx++;
          if (nextIdx < msgs.length) {
            state.currentIndex = nextIdx >= msgs.length - 1 ? -1 : nextIdx;
            state.imgIndex = 0;
            renderStoryAndStage(true);
            syncReplayHud();
          } else {
            stopMovieReplay(true);
            showToast('🎬 番剧连播已放映至最新幕');
          }
        }
        return;
      }
      vnStep(1);
    }, atLastBeat ? Math.max(1200, Math.round(ms * 0.85)) : ms);
  }

  function syncVnAutoBtn() {
    const btn = overlayEl && overlayEl.querySelector('[data-njt-act="vn-auto"]');
    if (btn) {
      btn.classList.toggle('njt-btn-primary', state.vnAuto);
      btn.textContent = state.vnAuto ? '⏸ 自动中' : '▶ 自动';
    }
  }

  function renderCurrentVnBeat(instant) {
    if (!overlayEl) return;
    const vnWrap = overlayEl.querySelector('.njt-vn-stage');
    if (!vnWrap || vnWrap.hidden) return;
    stopVnTimers();

    const total = state.vnBeats.length;
    if (!total) {
      vnWrap.innerHTML = '<div class="njt-vn-body" style="opacity:.65">（当前楼层暂无可演播台词）</div>';
      return;
    }
    const idx = Math.max(0, Math.min(total - 1, state.vnBeatIndex));
    state.vnBeatIndex = idx;
    const beat = state.vnBeats[idx];
    const isLast = idx >= total - 1;
    const pct = Math.round(((idx + 1) / total) * 100);

    // 同步活舞台立绘与表情差分
    const st = (P.ChordHost && typeof P.ChordHost.getStat === 'function') ? (P.ChordHost.getStat('latest') || {}) : {};
    const hasStageImg = overlayEl.getAttribute('data-has-stage-img') === '1';
    if (beat.type === 'say' && beat.speaker && !isUserSpeakerName(beat.speaker, st)) {
      const cast = state.currentCast.slice();
      if (!cast.some(c => c.name === beat.speaker) && !state.brokenSpriteChars.has(beat.speaker)) {
        cast.unshift({ name: beat.speaker, mood: beat.mood || '微笑', weight: 999 });
      }
      renderStageSprites(cast, beat.speaker, beat.mood, hasStageImg, st);
    } else if (state.currentCast.length) {
      renderStageSprites(state.currentCast, '', '', hasStageImg, st);
    }

    // 爆发台词自动微震 + 情绪声景自动联动
    if (!instant && /(轰然|炸裂|巨响|震颤|斩落|贯穿|爆鸣)/.test(beat.text)) {
      triggerStageFx('shake');
    }
    if (!instant) {
      syncBgmMoodFromSpeech(beat.mood, beat.text);
    }

    const speed = state.prefs.vnTypeSpeed || 'normal';
    const stepMs = speed === 'fast' ? 14 : (speed === 'slow' ? 42 : 24);
    const doType = !instant && speed !== 'instant' && !isFxReduced() && beat.text.length > 2;

    const choicesHtml = (isLast && state.vnChoices.length)
      ? `<div class="njt-vn-choices">${state.vnChoices.map(c => `<button type="button" data-njt-vn-choice="${escapeHtml(c)}">${escapeHtml(c)}</button>`).join('')}</div>`
      : '';

    const genNow = isGeneratingNow();
    vnWrap.innerHTML = `
      <div class="njt-vn-head">
        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
          <span class="njt-vn-nameplate ${beat.type === 'say' && beat.speaker ? '' : 'is-narration'}">${escapeHtml(beat.type === 'say' && beat.speaker ? beat.speaker : '旁白')}</span>
          ${beat.mood ? `<span class="njt-vn-mood">${escapeHtml(beat.mood)}</span>` : ''}
          <span class="njt-vn-live-tag" ${genNow ? '' : 'hidden'}>● LIVE</span>
        </div>
        <span class="njt-vn-counter" style="font-size:11.5px;color:var(--njt-dim)">句 ${idx + 1} / ${total}</span>
      </div>
      <div class="njt-vn-body"><span class="njt-vn-typed"></span><span class="njt-vn-caret" hidden>▼</span></div>
      <div class="njt-vn-choices-slot">${choicesHtml}</div>
      <div class="njt-vn-bar">
        <div style="display:flex;gap:4px">
          <button type="button" class="njt-btn njt-btn-sm" data-njt-act="vn-prev" ${idx <= 0 ? 'disabled' : ''}>‹ 上一句</button>
          <button type="button" class="njt-btn njt-btn-sm" data-njt-act="vn-next">${isLast ? '完 · 下楼 ›' : '下一句 ›'}</button>
        </div>
        <div class="njt-vn-progress"><div class="njt-vn-progress-fill" style="width:${pct}%"></div></div>
        <div style="display:flex;gap:4px">
          <button type="button" class="njt-btn njt-btn-sm ${state.vnAuto ? 'njt-btn-primary' : ''}" data-njt-act="vn-auto">${state.vnAuto ? '⏸ 自动中' : '▶ 自动'}</button>
          <button type="button" class="njt-btn njt-btn-sm" data-njt-act="toggle-vn">⏭ 整楼</button>
        </div>
      </div>
    `;

    const typedEl = vnWrap.querySelector('.njt-vn-typed');
    const caretEl = vnWrap.querySelector('.njt-vn-caret');
    if (!doType) {
      if (typedEl) typedEl.textContent = beat.text;
      if (caretEl) caretEl.hidden = false;
      state.vnTypedLen = beat.text.length;
      state.vnTyping = false;
      scheduleVnAuto();
      return;
    }

    state.vnTypedLen = 0;
    state.vnTyping = true;
    const charsPerTick = speed === 'fast' ? 3 : 2;
    state.vnTypeTimer = P.setInterval(() => {
      if (!state.open || !typedEl || !typedEl.isConnected) {
        stopVnTimers();
        return;
      }
      state.vnTypedLen = Math.min(beat.text.length, state.vnTypedLen + charsPerTick);
      typedEl.textContent = beat.text.slice(0, state.vnTypedLen);
      if (state.vnTypedLen >= beat.text.length) {
        stopVnTimers();
        if (caretEl) caretEl.hidden = false;
        scheduleVnAuto();
      }
    }, stepMs);
  }

  function vnStep(delta) {
    if (!state.prefs.vnStepper || !state.vnBeats.length) return false;
    if (delta > 0 && state.vnTyping) {
      renderCurrentVnBeat(true);
      return true;
    }
    const next = state.vnBeatIndex + delta;
    if (next < 0) return false;
    if (next >= state.vnBeats.length) {
      handleAction('next-floor');
      return true;
    }
    state.vnBeatIndex = next;
    renderCurrentVnBeat(false);
    return true;
  }

  // ===== 3E. 声景 v2 迷你直控条联动 =====
  const BGM_MOODS_CYCLE = ['日常', '温情', '悬疑', '肃杀', '危机'];

  function syncBgmMiniBar() {
    if (!overlayEl) return;
    const chip = overlayEl.querySelector('.njt-bgm-mini');
    const tools = overlayEl.querySelector('.njt-stage-tools');
    if (!chip) return;
    const api = P.ChordAmbientBgm;
    const showMini = Boolean(state.prefs.bgmMini !== false && api && typeof api.getState === 'function');
    chip.hidden = !showMini;
    if (showMini) {
      try {
        const bs = api.getState() || {};
        const amb = typeof api.getAmbienceState === 'function' ? (api.getAmbienceState() || {}) : {};
        const ms = typeof api.getMoodState === 'function' ? (api.getMoodState() || {}) : {};
        const titleEl = chip.querySelector('.njt-bgm-mini-title');
        const toggleBtn = chip.querySelector('[data-njt-act="bgm-toggle"]');
        const ambBtn = chip.querySelector('[data-njt-act="bgm-ambience"]');
        const moodBtn = chip.querySelector('[data-njt-act="bgm-mood-cycle"]');
        const trackTitle = (bs.currentTrack && bs.currentTrack.title) || bs.trackTitle || (bs.playing ? '播放中' : '留声机待机');
        if (titleEl) titleEl.textContent = trackTitle;
        if (toggleBtn) {
          toggleBtn.textContent = bs.playing ? '⏸' : '▶';
          toggleBtn.classList.toggle('is-on', Boolean(bs.playing && !bs.muted));
        }
        if (ambBtn) {
          ambBtn.classList.toggle('is-on', Boolean(amb.enabled));
          ambBtn.title = amb.enabled ? '关闭程序化环境底噪' : '开启十区环境底噪';
        }
        if (moodBtn) {
          const curM = ms.currentMood || '日常';
          moodBtn.textContent = '🎭 ' + curM;
          moodBtn.setAttribute('data-cur-mood', curM);
        }
      } catch (_) {}
    }
    if (tools) {
      const hasImg = overlayEl.getAttribute('data-has-stage-img') === '1';
      tools.hidden = !(hasImg || showMini);
    }
  }

  function bindBgmListeners() {
    unbindBgmListeners();
    try {
      const api = P.ChordAmbientBgm;
      if (api && typeof api.on === 'function') {
        ['state', 'mood', 'ambience'].forEach((evName) => {
          const unsub = api.on(evName, () => {
            if (state.open) {
              syncBgmMiniBar();
              syncSystemLaunchersState();
            }
          });
          if (typeof unsub === 'function') state.bgmUnsubs.push(unsub);
        });
      }
    } catch (_) {}
  }

  function unbindBgmListeners() {
    while (state.bgmUnsubs.length) {
      const fn = state.bgmUnsubs.pop();
      try { if (typeof fn === 'function') fn(); } catch (_) {}
    }
  }

  // ===== 3F. v2.5 跨系统剧场化联动：声景自动联动 / JRPG切镜 / 画中画推送 / 出片机 & 回忆录 =====
  function syncBgmMoodFromSpeech(charMood, lineText) {
    if (!state.open || state.prefs.autoBgmCue === false) return false;
    const api = P.ChordAmbientBgm;
    if (!api || typeof api.setMood !== 'function') return false;
    const now = Date.now();
    if (now - (state.lastBgmCueAt || 0) < 12000) return false;
    const m = String(charMood || '');
    const t = String(lineText || '');
    let targetMood = '';
    if (/(危机|杀意|拔刀|开战|轰然|炸裂|警报|濒死|致命)/.test(t) || /(愤怒|惊恐|肃杀|狂怒)/.test(m)) {
      targetMood = '危机';
    } else if (/(牺牲|诀别|告别|陨落|挽歌|落泪|眼泪|痛哭|破碎)/.test(t) || /(悲伤|哭泣|失落|绝望)/.test(m)) {
      targetMood = '悲壮';
    } else if (/(诡异|低语|阴谋|黑影|谜团|窥视|寒意|异变|失踪)/.test(t) || /(疑惑|凝重|警惕)/.test(m)) {
      targetMood = '悬疑';
    } else if (/(烟火|庆典|干杯|欢呼|祭典|演唱会|安可|直播间)/.test(t) || /(大笑|兴奋|得意)/.test(m)) {
      targetMood = '祭典';
    } else if (/(温柔|晚安|牵手|心动|轻声|拥抱|靠在)/.test(t) || /(害羞|温柔|感动|脸红)/.test(m)) {
      targetMood = '温情';
    }
    if (!targetMood || targetMood === state.lastBgmCueMood) return false;
    try {
      const curMs = typeof api.getMoodState === 'function' ? (api.getMoodState() || {}) : {};
      if (curMs.currentMood === targetMood) {
        state.lastBgmCueMood = targetMood;
        return false;
      }
      api.setMood(targetMood, { fadeMs: 900 });
      state.lastBgmCueAt = now;
      state.lastBgmCueMood = targetMood;
      syncBgmMiniBar();
      return true;
    } catch (_) {
      return false;
    }
  }

  function playTheaterAudioCue(kind) {
    if (isFxReduced()) return;
    try {
      const bgm = P.ChordAmbientBgm;
      if (bgm && typeof bgm.getState === 'function') {
        const bs = bgm.getState();
        if (bs && (bs.muted || bs.enabled === false)) return;
      } else if (P.localStorage) {
        const raw = P.localStorage.getItem('nj_ambient_bgm_cfg_v1');
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && (parsed.muted || parsed.enabled === false)) return;
        }
      }
    } catch (_) {}
    try {
      const AC = P.AudioContext || P.webkitAudioContext;
      if (!AC) return;
      if (!P.__njTheaterAudioCtx) P.__njTheaterAudioCtx = new AC();
      const ctx = P.__njTheaterAudioCtx;
      if (ctx.state === 'suspended') return;
      const now = ctx.currentTime;
      const gain = ctx.createGain();
      gain.connect(ctx.destination);
      if (kind === 'cutin') {
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        osc1.type = 'sawtooth';
        osc2.type = 'triangle';
        osc1.frequency.setValueAtTime(520, now);
        osc1.frequency.exponentialRampToValueAtTime(160, now + 0.24);
        osc2.frequency.setValueAtTime(880, now);
        osc2.frequency.exponentialRampToValueAtTime(440, now + 0.22);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.065, now + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
        osc1.connect(gain);
        osc2.connect(gain);
        osc1.onended = () => { try { osc1.disconnect(); } catch (_) {} try { osc2.disconnect(); } catch (_) {} try { gain.disconnect(); } catch (_) {} };
        osc1.start(now);
        osc2.start(now);
        osc1.stop(now + 0.3);
        osc2.stop(now + 0.3);
      } else if (kind === 'pip') {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(784, now);
        osc.frequency.setValueAtTime(1046.5, now + 0.08);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.04, now + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        osc.connect(gain);
        osc.onended = () => { try { osc.disconnect(); } catch (_) {} try { gain.disconnect(); } catch (_) {} };
        osc.start(now);
        osc.stop(now + 0.24);
      }
    } catch (_) {}
  }

  function ensureCutinCurtain() {
    let el = doc.getElementById('njt-battle-cutin-curtain');
    if (el && el.isConnected) return el;
    el = doc.createElement('div');
    el.id = 'njt-battle-cutin-curtain';
    el.setAttribute('aria-hidden', 'true');
    el.hidden = true;
    el.innerHTML = `<div class="njt-battle-cutin-band">
      <div class="njt-cutin-avatars"></div>
      <div class="njt-cutin-txt">
        <div class="njt-cutin-eye">RESONANCE ENGAGED</div>
        <div class="njt-cutin-title">⚔ 调律交锋</div>
        <div class="njt-cutin-sub"></div>
      </div>
    </div>`;
    getMountRoot().appendChild(el);
    return el;
  }

  function clearCutinTimers() {
    if (state.cutinTimer) { try { P.clearTimeout(state.cutinTimer); } catch (_) {} state.cutinTimer = null; }
    if (state.cutinFallbackTimer) { try { P.clearTimeout(state.cutinFallbackTimer); } catch (_) {} state.cutinFallbackTimer = null; }
    if (state.cutinCloseTimer) { try { P.clearTimeout(state.cutinCloseTimer); } catch (_) {} state.cutinCloseTimer = null; }
    if (typeof state.cutinFpCleanup === 'function') {
      try { state.cutinFpCleanup(); } catch (_) {}
      state.cutinFpCleanup = null;
    }
  }

  function playBattleCutin(opts, onDone) {
    const cb = typeof onDone === 'function' ? onDone : () => {};
    if (!overlayEl || !state.open || state.prefs.battleCutin === false || isFxReduced()) {
      cb();
      return false;
    }
    const el = ensureCutinCurtain();
    if (!el) { cb(); return false; }
    const o = (opts && typeof opts === 'object') ? opts : {};
    const pal = readActiveZonePalette();
    const st = (P.ChordHost && typeof P.ChordHost.getStat === 'function') ? (P.ChordHost.getStat('latest') || {}) : {};
    const avatarsWrap = el.querySelector('.njt-cutin-avatars');
    const titleEl = el.querySelector('.njt-cutin-title');
    const subEl = el.querySelector('.njt-cutin-sub');
    if (titleEl) titleEl.textContent = o.title || '⚔ 调律交锋';
    if (subEl) subEl.textContent = o.sub || (pal.location ? `${pal.zoneName} · ${pal.location}` : pal.zoneName);
    if (avatarsWrap) {
      const cast = state.currentCast.slice(0, 2);
      avatarsWrap.innerHTML = cast.map((c) => {
        const urls = resolveDiffSpriteUrls(c.name, '凝重', st);
        return urls.length ? `<img src="${escapeHtml(urls[0])}" alt="${escapeHtml(c.name)}" />` : '';
      }).join('');
    }
    clearCutinTimers();
    el.classList.remove('is-active');
    el.hidden = false;
    const raf = (P && typeof P.requestAnimationFrame === 'function') ? P.requestAnimationFrame.bind(P) : (fn => P.setTimeout(fn, 16));
    // 零强制回流（移除 offsetWidth），用双 rAF 驱动纯 GPU opacity/transform 遮幕入场
    raf(() => {
      raf(() => {
        if (!el || el.hidden) return;
        el.classList.add('is-active');
      });
    });
    playTheaterAudioCue('cutin');

    let lifted = false;
    const liftCurtain = () => {
      if (lifted) return;
      lifted = true;
      clearCutinTimers();
      el.classList.remove('is-active');
      state.cutinCloseTimer = P.setTimeout(() => {
        state.cutinCloseTimer = null;
        if (el) el.hidden = true;
      }, 170);
    };

    // 错峰调度：T=170ms 幕布完全遮屏后再真休眠剧院释放显存，下一帧拉起战盘，等待战盘 postPaint 信号再揭幕（零撞帧）
    const coverMs = Math.max(140, Math.min(240, Number(o.coverMs) || 175));
    state.cutinTimer = P.setTimeout(() => {
      state.cutinTimer = null;
      const onFirstPaint = () => liftCurtain();
      let unsubHostFp = null;
      try { P.addEventListener('nj:battle-first-paint', onFirstPaint, { once: true }); } catch (_) {}
      try {
        if (P && P.ChordHost && P.ChordHost.events && typeof P.ChordHost.events.on === 'function') {
          unsubHostFp = P.ChordHost.events.on('battle:first-paint', onFirstPaint);
        }
      } catch (_) {}
      state.cutinFpCleanup = () => {
        try { P.removeEventListener('nj:battle-first-paint', onFirstPaint); } catch (_) {}
        try { if (typeof unsubHostFp === 'function') unsubHostFp(); } catch (_) {}
      };
      // 先卸载剧院合成层与显存，再在下一帧构造战盘首帧
      applyBattleSuspendState(true);
      raf(() => {
        try { cb(); } catch (_) {}
      });
      // 兜底保底 380ms 必揭幕，防止非标准启动路径卡幕
      state.cutinFallbackTimer = P.setTimeout(liftCurtain, 380);
    }, coverMs);
    return true;
  }

  function readBattleChronicles() {
    try {
      const raw = P.localStorage && P.localStorage.getItem(BATTLE_HL_KEY);
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr.filter(Boolean) : [];
    } catch (_) {
      return [];
    }
  }

  function pushPipNotify(item) {
    if (!overlayEl || !state.open || state.prefs.pipNotify === false || !item) return false;
    const stack = overlayEl.querySelector('.njt-pip-stack');
    if (!stack) return false;
    const dedupId = item.id ? String(item.id) : '';
    if (dedupId && state.pipSeenIds.has(dedupId)) return false;
    if (dedupId) {
      state.pipSeenIds.add(dedupId);
      if (state.pipSeenIds.size > 80) {
        const first = state.pipSeenIds.values().next().value;
        state.pipSeenIds.delete(first);
      }
    }
    // 最多同时展示 2 条，超出移出最旧的
    const existing = stack.querySelectorAll('.njt-pip-card');
    for (let i = 0; i <= existing.length - 2; i++) {
      try { existing[i].remove(); } catch (_) {}
    }
    const card = doc.createElement('div');
    card.className = 'njt-pip-card';
    const avHtml = item.avatar
      ? `<img class="njt-pip-av" src="${escapeHtml(item.avatar)}" alt="" />`
      : `<div class="njt-pip-av">${escapeHtml(item.icon || '📱')}</div>`;
    card.innerHTML = `
      ${avHtml}
      <div class="njt-pip-body">
        <div class="njt-pip-tag">${escapeHtml(item.tag || '📱 随身终端推送')}</div>
        <div class="njt-pip-title">${escapeHtml(item.title || '新消息')}</div>
        ${item.body ? `<div class="njt-pip-desc">${escapeHtml(item.body)}</div>` : ''}
      </div>
      <button type="button" class="njt-pip-close" aria-label="关闭通知">×</button>
    `;
    let dismissTimer = null;
    const removeCard = () => {
      if (dismissTimer) { P.clearTimeout(dismissTimer); dismissTimer = null; }
      card.classList.add('is-leaving');
      P.setTimeout(() => { try { card.remove(); } catch (_) {} }, 220);
    };
    const scheduleDismiss = () => {
      if (dismissTimer) P.clearTimeout(dismissTimer);
      dismissTimer = P.setTimeout(removeCard, Math.max(2500, Number(item.duration) || 6500));
    };
    card.addEventListener('mouseenter', () => { if (dismissTimer) { P.clearTimeout(dismissTimer); dismissTimer = null; } });
    card.addEventListener('mouseleave', scheduleDismiss);
    card.addEventListener('click', (ev) => {
      ev.stopPropagation();
      if (ev.target && ev.target.closest && ev.target.closest('.njt-pip-close')) {
        removeCard();
        return;
      }
      removeCard();
      try {
        if (typeof item.onClick === 'function') {
          item.onClick();
        } else {
          openPhoneFromTheater(item.appId || 'chat', item.peer ? { peer: item.peer } : undefined, false);
        }
      } catch (err) {
        try { console.warn('[NoahTheater] pip open phone failed:', err); } catch (_) {}
        showToast('📱 随身小手机尚未就绪，请稍候或退出剧院查看');
      }
    });
    stack.appendChild(card);
    playTheaterAudioCue('pip');
    scheduleDismiss();
    return true;
  }

  function pollWorldPipEvents(initOnly) {
    try {
      const st = (P.ChordHost && typeof P.ChordHost.getStat === 'function') ? (P.ChordHost.getStat('latest') || {}) : {};
      const term = (st && st['终端'] && typeof st['终端'] === 'object') ? st['终端'] : {};
      const moments = Array.isArray(term['动态']) ? term['动态'] : [];
      const forum = Array.isArray(term['论坛']) ? term['论坛'] : [];
      const dm = (term['私聊'] && typeof term['私聊'] === 'object') ? term['私聊'] : {};
      const dmCounts = {};
      Object.keys(dm).forEach((peer) => {
        if (peer && peer !== '$meta' && Array.isArray(dm[peer])) dmCounts[peer] = dm[peer].length;
      });
      const snap = { momentsLen: moments.length, forumLen: forum.length, dmCounts };
      if (initOnly || !state.pipBaseline) {
        state.pipBaseline = snap;
        return;
      }
      const prev = state.pipBaseline;
      // 检查新增私聊
      Object.keys(dmCounts).forEach((peer) => {
        const oldN = Number(prev.dmCounts[peer] || 0);
        if (dmCounts[peer] > oldN) {
          const arr = dm[peer];
          const last = arr[arr.length - 1] || {};
          const line = String(last['内容'] || last.text || last || '').trim();
          const urls = resolveDiffSpriteUrls(peer, '微笑', st);
          pushPipNotify({
            id: `dm:${peer}:${dmCounts[peer]}`,
            tag: '💬 随身终端 · 新私信',
            title: peer,
            body: line.slice(0, 72) || '发来一条新消息，点击立即回复',
            avatar: urls[0] || '',
            appId: 'chat',
            peer
          });
        }
      });
      // 检查新增动态
      if (moments.length > prev.momentsLen) {
        const lastM = moments[moments.length - 1] || {};
        const who = String(lastM['发布者'] || '同伴').trim();
        const body = String(lastM['内容'] || '').trim();
        const urls = resolveDiffSpriteUrls(who, '微笑', st);
        pushPipNotify({
          id: `mom:${moments.length}:${who}`,
          tag: '✨ 随身终端 · 朋友圈更新',
          title: `${who} 发布了新动态`,
          body: body.slice(0, 72),
          avatar: urls[0] || '',
          appId: 'moments'
        });
      }
      // 检查新增论坛热帖
      if (forum.length > prev.forumLen) {
        const lastF = forum[forum.length - 1] || {};
        pushPipNotify({
          id: `frm:${forum.length}`,
          tag: `🔥 终端论坛 · ${String(lastF['版块'] || '热议')}`,
          title: String(lastF['标题'] || '新热帖上线').trim(),
          body: String(lastF['正文'] || lastF['内容'] || '').trim().slice(0, 72),
          icon: '🔥',
          appId: 'forum'
        });
      }
      state.pipBaseline = snap;
    } catch (_) {}
  }

  function wrapCanvasText(ctx, text, maxW, maxLines) {
    const out = [];
    const paras = String(text || '').replace(/\r/g, '').split('\n');
    for (let p = 0; p < paras.length; p++) {
      const chars = Array.from(paras[p].trim());
      if (!chars.length) continue;
      let line = '';
      for (let i = 0; i < chars.length; i++) {
        const test = line + chars[i];
        if (ctx.measureText(test).width > maxW && line) {
          out.push(line);
          line = chars[i];
          if (out.length >= maxLines) return out;
        } else {
          line = test;
        }
      }
      if (line) {
        out.push(line);
        if (out.length >= maxLines) return out;
      }
    }
    return out;
  }

  function loadCorsSafeImage(src) {
    return new Promise((resolve) => {
      if (!src) { resolve(null); return; }
      const img = new P.Image();
      img.crossOrigin = 'anonymous';
      const timer = P.setTimeout(() => resolve(null), 2600);
      img.onload = () => { P.clearTimeout(timer); resolve(img); };
      img.onerror = () => { P.clearTimeout(timer); resolve(null); };
      img.src = src;
    });
  }

  function buildCurrentPosterSeed() {
    const msgs = getChatMessages();
    const curIdx = state.currentIndex < 0 ? (msgs.length - 1) : Math.max(0, Math.min(msgs.length - 1, state.currentIndex));
    const cur = msgs[curIdx];
    const pal = readActiveZonePalette();
    let selectedTxt = '';
    try {
      const sel = P.getSelection && P.getSelection();
      if (sel && String(sel).trim().length >= 4) selectedTxt = String(sel).trim().slice(0, 180);
    } catch (_) {}
    let quote = selectedTxt;
    let speaker = cur ? (cur.speaker || getCardDisplayName()) : getCardDisplayName();
    if (!quote && state.prefs.vnStepper && state.vnBeats[state.vnBeatIndex]) {
      const b = state.vnBeats[state.vnBeatIndex];
      quote = b.text || '';
      if (b.speaker) speaker = b.speaker;
    }
    if (!quote && cur && cur.mesText) {
      const sayEl = overlayEl && overlayEl.querySelector('.njt-prose .is-focus-line');
      if (sayEl) {
        quote = String(sayEl.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 160);
      } else {
        quote = String(cur.mesText.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 160);
      }
    }
    const stageImgEl = overlayEl && overlayEl.querySelector('.njt-stage-img');
    let imgSrc = (stageImgEl && !stageImgEl.hidden && stageImgEl.getAttribute('src')) || '';
    if (!imgSrc) {
      const sprImg = overlayEl && overlayEl.querySelector('.njt-sprite-slot.is-speaking img, .njt-sprite-slot img');
      if (sprImg) imgSrc = sprImg.getAttribute('src') || '';
    }
    let bgmTitle = '';
    try {
      if (P.ChordAmbientBgm && typeof P.ChordAmbientBgm.getState === 'function') {
        const bs = P.ChordAmbientBgm.getState() || {};
        bgmTitle = (bs.currentTrack && bs.currentTrack.title) || bs.trackTitle || '';
      }
    } catch (_) {}
    return {
      eyebrow: 'NOAH CHORD · CINEMA STILL',
      speaker,
      quote: quote || '于群星与和弦交汇之处，记下这一刻的余韵。',
      zoneName: pal.zoneName || getCardDisplayName(),
      location: pal.location || '',
      dateText: pal.timeText || new Date().toISOString().slice(0, 10),
      bgmTitle,
      imgSrc,
      accent: pal.acc || '#d4af63'
    };
  }

  async function renderPosterCanvas() {
    if (!overlayEl || !state.posterSeed) return;
    const cv = overlayEl.querySelector('.njt-poster-canvas');
    if (!cv) return;
    const seed = state.posterSeed;
    const isTall = state.posterFormat === 'tall';
    const W = isTall ? 900 : 1280;
    const H = isTall ? 1350 : 720;
    cv.width = W;
    cv.height = H;
    const g = cv.getContext('2d');
    const acc = seed.accent || '#d4af63';

    // 暗金剧场底色
    const bg = g.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#070b16');
    bg.addColorStop(0.55, '#11192e');
    bg.addColorStop(1, '#060912');
    g.fillStyle = bg;
    g.fillRect(0, 0, W, H);

    // 载入舞台插画/立绘（跨域安全降级）
    const img = await loadCorsSafeImage(seed.imgSrc);
    if (img && img.naturalWidth > 0) {
      const box = isTall ? { x: 48, y: 88, w: W - 96, h: 760 } : { x: 0, y: 0, w: W, h: H };
      const scale = Math.max(box.w / img.naturalWidth, box.h / img.naturalHeight);
      const dw = img.naturalWidth * scale;
      const dh = img.naturalHeight * scale;
      g.save();
      g.beginPath();
      g.rect(box.x, box.y, box.w, box.h);
      g.clip();
      g.globalAlpha = isTall ? 0.94 : 0.76;
      g.drawImage(img, box.x + (box.w - dw) / 2, box.y + (box.h - dh) / 2, dw, dh);
      g.restore();
    } else {
      // 无图或跨域受限时的暗金星轨版画底纹
      const rad = g.createRadialGradient(W * 0.68, H * 0.36, 20, W * 0.68, H * 0.36, Math.max(W, H) * 0.52);
      rad.addColorStop(0, 'rgba(212, 175, 99, 0.22)');
      rad.addColorStop(0.5, 'rgba(96, 165, 250, 0.08)');
      rad.addColorStop(1, 'rgba(7, 11, 22, 0)');
      g.fillStyle = rad;
      g.fillRect(0, 0, W, H);
    }

    // 电影感暗角遮罩
    const vig = g.createLinearGradient(0, isTall ? H * 0.48 : 0, 0, H);
    vig.addColorStop(0, 'rgba(6, 9, 18, 0.14)');
    vig.addColorStop(0.55, 'rgba(6, 9, 18, 0.72)');
    vig.addColorStop(1, 'rgba(5, 8, 15, 0.96)');
    g.fillStyle = vig;
    g.fillRect(0, 0, W, H);

    // 电影双层细金边
    g.strokeStyle = 'rgba(212, 175, 99, 0.58)';
    g.lineWidth = 2;
    g.strokeRect(24, 24, W - 48, H - 48);
    g.strokeStyle = 'rgba(255, 255, 255, 0.16)';
    g.lineWidth = 1;
    g.strokeRect(34, 34, W - 68, H - 68);

    // 顶栏眉题与日期大区印章
    g.fillStyle = acc;
    g.font = '700 15px "Segoe UI", "PingFang SC", sans-serif';
    g.fillText(seed.eyebrow || 'NOAH CHORD · CINEMA STILL', 56, 62);
    g.fillStyle = 'rgba(226, 232, 240, 0.78)';
    g.textAlign = 'right';
    const zoneTag = seed.location ? `${seed.zoneName} · ${seed.location}` : seed.zoneName;
    g.fillText(`${zoneTag}  |  ${seed.dateText}`, W - 56, 62);
    g.textAlign = 'left';

    // 金句排版区
    const qX = 64;
    const qW = W - 128;
    const baseY = isTall ? 930 : 455;
    g.fillStyle = acc;
    g.font = '700 22px "Noto Serif SC", "Songti SC", Georgia, serif';
    g.fillText('“', qX - 18, baseY - 6);
    g.fillStyle = '#f8fafc';
    g.font = isTall ? '600 30px "Noto Serif SC", "Songti SC", Georgia, serif' : '600 28px "Noto Serif SC", "Songti SC", Georgia, serif';
    const lines = wrapCanvasText(g, seed.quote, qW, isTall ? 6 : 4);
    const lh = isTall ? 46 : 42;
    lines.forEach((ln, idx) => { g.fillText(ln, qX, baseY + idx * lh); });

    // 底部说话人名牌与留声机胶片角标
    const footY = H - 62;
    g.fillStyle = acc;
    g.font = '700 18px "Noto Serif SC", "Songti SC", Georgia, serif';
    g.fillText(`—— ${seed.speaker || getCardDisplayName()}`, qX, footY);
    if (seed.bgmTitle) {
      g.textAlign = 'right';
      g.fillStyle = 'rgba(253, 230, 138, 0.88)';
      g.font = '600 14px "Segoe UI", "PingFang SC", sans-serif';
      g.fillText(`♪ ${seed.bgmTitle}`, W - 64, footY);
      g.textAlign = 'left';
    }
  }

  function openPosterModal(customSeed) {
    if (!overlayEl) return;
    if (!state.open) openTheater();
    const modal = overlayEl.querySelector('.njt-poster-modal');
    if (!modal) return;
    state.posterSeed = Object.assign(buildCurrentPosterSeed(), customSeed || {});
    state.posterOpen = true;
    modal.hidden = false;
    const ta = modal.querySelector('.njt-poster-quote');
    if (ta) ta.value = state.posterSeed.quote || '';
    const fmtBtns = modal.querySelectorAll('[data-njt-poster-fmt]');
    for (let i = 0; i < fmtBtns.length; i++) {
      fmtBtns[i].classList.toggle('njt-btn-primary', fmtBtns[i].getAttribute('data-njt-poster-fmt') === state.posterFormat);
    }
    renderPosterCanvas();
  }

  function closePosterModal() {
    state.posterOpen = false;
    const modal = overlayEl && overlayEl.querySelector('.njt-poster-modal');
    if (modal) modal.hidden = true;
  }

  function exportOfflineMemoirHtml() {
    try {
      const msgs = getChatMessages();
      const bms = getSessionBookmarks();
      const pal = readActiveZonePalette();
      const entries = [];
      if (bms.length) {
        bms.slice().reverse().forEach((bm) => {
          const m = msgs.find(x => String(x.mesId) === String(bm.mesId)) || msgs[Number(bm.floorIndex) || 0];
          const text = m && m.mesText ? String(m.mesText.textContent || '').trim() : String(bm.snippet || '');
          const imgs = m ? extractImagesFromMessage(m.node) : [];
          entries.push({
            speaker: bm.speaker || (m && m.speaker) || getCardDisplayName(),
            zone: bm.location ? `${bm.zoneName || getCardDisplayName()} · ${bm.location}` : (bm.zoneName || pal.zoneName),
            img: bm.thumbSrc || (imgs[0] && imgs[0].src) || '',
            text
          });
        });
      } else {
        msgs.slice(-40).forEach((m, idx) => {
          if (isOpeningFormMessage(m.mesText, idx)) return;
          const text = m.mesText ? String(m.mesText.textContent || '').trim() : '';
          if (!text) return;
          const imgs = extractImagesFromMessage(m.node);
          entries.push({
            speaker: m.speaker || getCardDisplayName(),
            zone: pal.zoneName || getCardDisplayName(),
            img: (imgs[0] && imgs[0].src) || '',
            text
          });
        });
      }
      if (!entries.length) {
        showToast('当前尚无可导出的剧情楼层');
        return false;
      }
      let bgmTitle = '';
      try {
        if (P.ChordAmbientBgm && typeof P.ChordAmbientBgm.getState === 'function') {
          const bs = P.ChordAmbientBgm.getState() || {};
          bgmTitle = (bs.currentTrack && bs.currentTrack.title) || bs.trackTitle || '';
        }
      } catch (_) {}
      const castStats = collectSessionCastStats(msgs).slice(0, 12).map(c => ({
        name: c.name,
        lines: c.lineCount,
        floors: c.floorCount
      }));
      const payloadJson = JSON.stringify({
        title: `${pal.zoneName || getCardDisplayName()} · 剧场回忆录`,
        bgm: bgmTitle,
        exportedAt: new Date().toISOString().slice(0, 10),
        cast: castStats,
        entries
      }).replace(/</g, '\u003c');
      const html = `<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>诺亚剧院 · 离线回忆录</title><style>*{box-sizing:border-box}body{margin:0;background:#070b14;color:#eef2f8;font-family:"Noto Serif SC","Songti SC",Georgia,serif;min-height:100vh;display:flex;flex-direction:column}.hd{padding:12px 18px;border-bottom:1px solid rgba(212,175,99,.32);display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;background:#0b1222;font-family:"Segoe UI","PingFang SC",sans-serif;font-size:13px}.hd strong{color:#fde68a;letter-spacing:.08em}.roster{padding:8px 18px;background:rgba(11,18,34,.88);border-bottom:1px solid rgba(255,255,255,.08);display:flex;gap:6px;flex-wrap:wrap;align-items:center;font-family:"Segoe UI","PingFang SC",sans-serif;font-size:12px}.chip{padding:3px 9px;border-radius:999px;background:rgba(212,175,99,.14);border:1px solid rgba(212,175,99,.32);color:#fde68a}.main{flex:1;display:grid;grid-template-columns:minmax(280px,44%) 1fr;gap:18px;max-width:1280px;width:100%;margin:0 auto;padding:18px}@media(max-width:820px){.main{grid-template-columns:1fr}}.stage{background:#040710;border:1px solid rgba(212,175,99,.28);border-radius:12px;min-height:260px;display:flex;align-items:center;justify-content:center;overflow:hidden;position:relative}.stage img{max-width:100%;max-height:70vh;object-fit:contain;display:block}.empty{color:#94a3b8;font-size:13px;padding:24px;text-align:center}.card{background:rgba(15,23,42,.82);border:1px solid rgba(255,255,255,.12);border-radius:12px;padding:20px 22px;display:flex;flex-direction:column;gap:12px}.meta{display:flex;justify-content:space-between;color:#d4af63;font-size:12.5px;font-family:"Segoe UI","PingFang SC",sans-serif}.prose{white-space:pre-wrap;line-height:1.9;font-size:16px;color:#f1f5f9;max-height:66vh;overflow-y:auto}.toc{max-width:1280px;width:100%;margin:0 auto 12px;padding:0 18px;display:flex;gap:6px;flex-wrap:wrap}.toc button{font-size:11.5px;padding:4px 9px}.toc button.act{background:rgba(212,175,99,.28);color:#fef3c7}.bar{padding:12px 18px;border-top:1px solid rgba(255,255,255,.1);display:flex;justify-content:center;gap:10px;background:#0b1222}button{background:rgba(255,255,255,.08);color:#f8fafc;border:1px solid rgba(212,175,99,.38);border-radius:8px;padding:6px 14px;cursor:pointer;font-size:13px}button:hover{background:rgba(212,175,99,.22)}</style></head><body><div class="hd"><strong id="t"></strong><span id="m"></span></div><div class="roster" id="cast" hidden></div><div class="main"><div class="stage" id="st"></div><div class="card"><div class="meta"><span id="sp"></span><span id="idx"></span></div><div class="prose" id="tx"></div></div></div><div class="toc" id="toc"></div><div class="bar"><button id="prev">‹ 上一幕</button><button id="auto">▶ 自动播放</button><button id="next">下一幕 ›</button></div><script>const D=${payloadJson};let i=0,tm=null;document.getElementById('t').textContent=D.title;document.getElementById('m').textContent=(D.bgm?'♪ '+D.bgm+' · ':'')+D.exportedAt;const castEl=document.getElementById('cast');if(D.cast&&D.cast.length){castEl.hidden=false;castEl.innerHTML='<span style="color:#94a3b8">🎭 本局卡司表：</span>'+D.cast.map(c=>'<span class="chip">'+c.name+' · '+c.lines+'句</span>').join('');}const tocEl=document.getElementById('toc');function renderToc(){tocEl.innerHTML=D.entries.map((e,idx)=>'<button class="'+(idx===i?'act':'')+'" data-i="'+idx+'">#'+(idx+1)+' '+e.speaker+'</button>').join('');}tocEl.addEventListener('click',ev=>{const b=ev.target.closest('button[data-i]');if(b){i=Number(b.dataset.i)||0;show();}});function show(){const e=D.entries[i];document.getElementById('sp').textContent=e.speaker+' · '+e.zone;document.getElementById('idx').textContent=(i+1)+' / '+D.entries.length;document.getElementById('tx').textContent=e.text;const st=document.getElementById('st');st.innerHTML=e.img?'<img src="'+e.img.replace(/"/g,'&quot;')+'" alt="">':'<div class="empty">✦ 诺亚剧院回忆录</div>';renderToc();}document.getElementById('prev').onclick=()=>{if(i>0){i--;show();}};document.getElementById('next').onclick=()=>{if(i<D.entries.length-1){i++;show();}};document.getElementById('auto').onclick=(ev)=>{if(tm){clearInterval(tm);tm=null;ev.target.textContent='▶ 自动播放';}else{ev.target.textContent='⏸ 暂停';tm=setInterval(()=>{if(i<D.entries.length-1){i++;show();}else{clearInterval(tm);tm=null;ev.target.textContent='▶ 自动播放';}},4200);}};document.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')document.getElementById('prev').click();if(e.key==='ArrowRight'||e.key===' ')document.getElementById('next').click();});show();<\/script></body></html>`;
      const blob = new P.Blob([html], { type: 'text/html;charset=utf-8' });
      const url = P.URL.createObjectURL(blob);
      const a = doc.createElement('a');
      a.href = url;
      a.download = `诺亚剧院回忆录_${new Date().toISOString().slice(0, 10)}.html`;
      (doc.documentElement || doc.body).appendChild(a);
      a.click();
      a.remove();
      P.setTimeout(() => { try { P.URL.revokeObjectURL(url); } catch (_) {} }, 1500);
      showToast(`📦 已导出离线回忆录（共 ${entries.length} 幕，任意浏览器可直接播放）`);
      return true;
    } catch (_) {
      showToast('回忆录导出失败');
      return false;
    }
  }

  function resolveStageImages(messages, activeIdx) {
    const filterBroken = arr => arr.filter(x => x && x.src && !state.brokenImgSrcs.has(x.src));
    const cur = messages[activeIdx];
    const direct = cur ? filterBroken(extractImagesFromMessage(cur.node)) : [];
    if (direct.length) return { images: direct, fromFallback: false };
    if (state.prefs.fallbackRecentImg) {
      for (let i = activeIdx - 1; i >= 0; i--) {
        const imgs = filterBroken(extractImagesFromMessage(messages[i].node));
        if (imgs.length) return { images: imgs, fromFallback: true };
      }
    }
    return { images: [], fromFallback: false };
  }

  function readUnwrappedStat(v, dft) {
    if (Array.isArray(v)) return v.length ? v[0] : dft;
    return v != null ? v : dft;
  }

  const CZ_MIRROR_VARS = [
    '--cz-bg', '--cz-bg2', '--cz-ink', '--cz-dim', '--cz-main', '--cz-acc',
    '--cz-line', '--cz-tex', '--cz-ft', '--cz-r', '--cz-seal', '--cz-prose', '--cz-pmain'
  ];

  function mirrorFloorZoneVars(mesNode, proseEl) {
    if (!proseEl || !proseEl.style) return;
    try {
      const dark = state.prefs.theme !== 'paper';
      if (mesNode) {
        const cz = mesNode.getAttribute('data-cz');
        const cza = mesNode.getAttribute('data-cza');
        if (cz) proseEl.setAttribute('data-cz', cz); else proseEl.removeAttribute('data-cz');
        if (cza) proseEl.setAttribute('data-cza', cza); else proseEl.removeAttribute('data-cza');
        const cs = P.getComputedStyle ? P.getComputedStyle(mesNode) : null;
        for (let i = 0; i < CZ_MIRROR_VARS.length; i++) {
          const k = CZ_MIRROR_VARS[i];
          const val = (mesNode.style && mesNode.style.getPropertyValue(k)) || (cs ? cs.getPropertyValue(k) : '');
          if (val && val.trim()) proseEl.style.setProperty(k, val.trim());
        }
      }
      if (dark) {
        proseEl.style.setProperty('--cz-prose', '#eef3fb');
      }
    } catch (_) {}
  }

  function syncQuickReplies() {
    if (!overlayEl) return;
    const bar = overlayEl.querySelector('.njt-qr-bar');
    if (!bar) return;
    try {
      const btns = doc.querySelectorAll('#qr--bar .qr--button, #qr--popout .qr--button');
      const items = [];
      for (let i = 0; i < btns.length; i++) {
        const b = btns[i];
        if (!b || b.offsetParent === null) continue;
        const label = String(b.textContent || b.getAttribute('title') || '').trim();
        if (!label) continue;
        items.push({ idx: i, label });
      }
      if (!items.length) {
        bar.hidden = true;
        if (bar.innerHTML) bar.innerHTML = '';
        return;
      }
      bar.hidden = false;
      bar.innerHTML = items.map(it =>
        `<button type="button" class="njt-qr-pill" data-njt-qr="${it.idx}" title="执行预设选项：${escapeHtml(it.label)}">${escapeHtml(it.label)}</button>`
      ).join('');
    } catch (_) {
      bar.hidden = true;
    }
  }

  function syncSystemLaunchersState() {
    if (!overlayEl) return;
    syncQuickReplies();
    try {
      const st = (P.ChordHost && typeof P.ChordHost.getStat === 'function') ? (P.ChordHost.getStat('latest') || {}) : {};
      const w = st['世界'] || {};
      const h = st['主角'] || {};
      const bt = st['战斗'] || {};
      const statBtn = overlayEl.querySelector('.njt-stat-pill');
      if (statBtn) {
        const loc = String(readUnwrappedStat(w['具体地点'], '') || readUnwrappedStat(w['当前大区'], '') || '').trim();
        const tm = String(readUnwrappedStat(w['当前时间'], '') || readUnwrappedStat(w['时段'], '') || readUnwrappedStat(w['纪年日期'], '') || '').trim();
        const hp = readUnwrappedStat(h['生命'], readUnwrappedStat(h['当前血量'], readUnwrappedStat(h['血量'], null)));
        const maxHp = readUnwrappedStat(h['生命上限'], readUnwrappedStat(h['最大生命'], null));
        const san = readUnwrappedStat(h['理智'], null);
        const parts = [];
        if (loc) parts.push('📍 ' + loc);
        if (tm) parts.push('⏱ ' + tm);
        if (hp != null && hp !== '') parts.push('♥ ' + hp + (maxHp != null && maxHp !== '' ? '/' + maxHp : ''));
        if (san != null && san !== '') parts.push('🧠 ' + san);
        statBtn.textContent = parts.length ? parts.join(' · ') : '🏕 调律大本营';
      }
      const bBtn = overlayEl.querySelector('[data-njt-act="open-battle"]');
      if (bBtn) {
        const dockOpen = doc.querySelector('#njb-engine-dock [data-njb-open="1"]');
        const bActive = Boolean(dockOpen || String(readUnwrappedStat(bt['状态'], '')).indexOf('进行中') >= 0);
        bBtn.classList.toggle('is-battle-alert', bActive);
      }
      const bgmBtn = overlayEl.querySelector('[data-njt-act="open-bgm"]');
      if (bgmBtn && P.ChordAmbientBgm && typeof P.ChordAmbientBgm.getState === 'function') {
        const bs = P.ChordAmbientBgm.getState() || {};
        bgmBtn.classList.toggle('is-bgm-playing', Boolean(bs.playing && !bs.muted));
      }
      const gameBtn = overlayEl.querySelector('[data-njt-act="open-games"]');
      if (gameBtn) {
        const gDock = doc.getElementById('chord-game-dock');
        gameBtn.hidden = !(gDock && !gDock.hidden);
      }
    } catch (_) {}
  }

  function renderStoryAndStage(force) {
    if (!overlayEl || !state.open) return;
    syncSystemLaunchersState();
    const messages = getChatMessages();
    const total = messages.length;
    const genNow = isGeneratingNow();
    overlayEl.setAttribute('data-generating', genNow ? '1' : '0');
    const contBtn = overlayEl.querySelector('[data-njt-act="continue"], [data-njt-act="stop"]');
    if (contBtn) {
      contBtn.setAttribute('data-njt-act', genNow ? 'stop' : 'continue');
      contBtn.textContent = genNow ? '⏹' : '▶';
      contBtn.title = genNow ? '停止当前生成' : '继续演播';
    }
    const sendBtn = overlayEl.querySelector('[data-njt-act="send"]');
    const regenBtn = overlayEl.querySelector('[data-njt-act="regen"]');
    if (sendBtn) sendBtn.disabled = genNow;
    if (regenBtn) regenBtn.disabled = genNow;

    if (total === 0) {
      state.currentIndex = -1;
      state.imgIndex = 0;
      state.lastActiveFloorKey = '';
      state.chatSessionSig = '';
      state.brokenImgSrcs.clear();
      state.currentCast = [];
      state.vnFloorKey = '';
      state.vnBeats = [];
      state.vnChoices = [];
      state.thinkingText = '';
      state.choreoFloorKey = '';
      stopVnTimers();
      closeCharCard();
      clearFloorChoreo();
      syncThinkingCapsule(false);
      syncReplayHud();
      overlayEl.setAttribute('data-has-stage-img', '0');
      renderStageSprites([], '', '', false, {});
      syncBgmMiniBar();
      const swipePill = overlayEl.querySelector('.njt-swipe-pill');
      if (swipePill) swipePill.hidden = true;
      const genImgBtn = overlayEl.querySelector('[data-njt-act="proxy-gen-img"]');
      if (genImgBtn) genImgBtn.hidden = true;
      const editBtn = overlayEl.querySelector('[data-njt-act="proxy-edit"]');
      if (editBtn) editBtn.hidden = true;
      const vnWrap = overlayEl.querySelector('.njt-vn-stage');
      if (vnWrap) vnWrap.hidden = true;
      const proseEl = overlayEl.querySelector('.njt-prose');
      if (proseEl) {
        proseEl.hidden = false;
        proseEl.innerHTML = '<p style="opacity:.7">当前会话暂无楼层，发送一条消息即可开始沉浸演播。</p>';
      }
      return;
    }

    // 检测聊天会话切换：第 0 楼指纹变化时重置楼层索引与裂图缓存（避免对超长开局 <pre> 全量拼接 textContent）
    const firstMes = messages[0];
    const sessSig = (firstMes ? firstMes.mesId : '') + '|' + getFastFloorHead(firstMes && firstMes.mesText);
    if (state.chatSessionSig && sessSig !== state.chatSessionSig) {
      state.currentIndex = -1;
      state.imgIndex = 0;
      state.lastActiveFloorKey = '';
      state.lastZoneKey = '';
      state.vnFloorKey = '';
      state.choreoFloorKey = '';
      state.floorWindowCount = FLOOR_WINDOW_STEP;
      if (state.castLru) state.castLru.clear();
      state.brokenImgSrcs.clear();
      closeCharCard();
      stopMovieReplay(true);
    }
    state.chatSessionSig = sessSig;

    // 新楼层到来且开启自动跟随时跳至最新
    if (total > state.lastFloorCount && state.prefs.followLatest) {
      state.currentIndex = -1;
    }
    state.lastFloorCount = total;

    let activeIdx = state.currentIndex < 0 ? (total - 1) : Math.max(0, Math.min(total - 1, state.currentIndex));
    const cur = messages[activeIdx];
    const stagePack = resolveStageImages(messages, activeIdx);
    const imgs = stagePack.images;
    if (state.imgIndex >= imgs.length) state.imgIndex = 0;
    const activeImg = imgs[state.imgIndex] || null;
    const swipeInfo = readFloorSwipeInfo(cur ? cur.node : null);
    const imgGenBtn = findFloorImageGenButton(cur ? cur.node : null);
    const bookmarked = isFloorBookmarked(cur ? cur.mesId : '', activeIdx);

    const isOpening = isOpeningFormMessage(cur ? cur.mesText : null, activeIdx);
    const swipeId = cur && cur.node ? (cur.node.getAttribute('swipeid') || '') : '';
    let contentDigest = '';
    if (isOpening) {
      contentDigest = 'opening-form:' + (cur && cur.mesText ? cur.mesText.childElementCount : 0);
    } else {
      const rawHtml = cur && cur.mesText ? cur.mesText.innerHTML : '';
      const midPos = rawHtml.length > 160 ? Math.floor(rawHtml.length / 2) : 0;
      contentDigest = rawHtml.length + ':' + rawHtml.slice(0, 64) + ':' + rawHtml.slice(midPos, midPos + 32) + ':' + rawHtml.slice(-64);
    }
    const sig = [
      activeIdx, total, cur ? cur.mesId : '', swipeId, swipeInfo.label, cur ? cur.speaker : '',
      contentDigest, imgs.map(x => x.src).join('|'), state.imgIndex,
      state.prefs.mode, state.prefs.imgFit, state.prefs.fallbackRecentImg ? 1 : 0,
      state.prefs.vnStepper ? 1 : 0, state.prefs.spriteMode || 'auto',
      state.prefs.proseStyle || 'cinema', state.prefs.onlyDialogue ? 1 : 0,
      state.prefs.bgmMini !== false ? 1 : 0, bookmarked ? 1 : 0, imgGenBtn ? 1 : 0, genNow ? 1 : 0
    ].join('::');

    if (!force && sig === state.lastRenderSig) {
      syncBgmMiniBar();
      const higherOpen = isBattleOverlayActive() || isAnyHigherModalOpen();
      const prevHigher = overlayEl.getAttribute('data-higher-modal') === '1';
      if (higherOpen !== prevHigher) syncAtmosphereCanvas();
      return;
    }
    const floorKey = (cur ? cur.mesId : '') + '@' + activeIdx + '#' + swipeId;
    const floorChanged = floorKey !== state.lastActiveFloorKey;
    // 同楼层轮询期间若用户正在划选复制或手指触摸滑动正文，暂停覆盖 DOM，不打断滚动/选区
    if (!force && !floorChanged) {
      if (state.storyTouching) return;
      try {
        const sel = P.getSelection && P.getSelection();
        if (sel && !sel.isCollapsed && String(sel.toString() || '').trim().length > 0) return;
      } catch (_) {}
    }
    state.lastRenderSig = sig;
    state.lastActiveFloorKey = floorKey;

    const pal = readActiveZonePalette();
    const mvuStat = (P.ChordHost && typeof P.ChordHost.getStat === 'function') ? (P.ChordHost.getStat('latest') || {}) : {};
    overlayEl.setAttribute('data-has-stage-img', activeImg ? '1' : '0');

    // 跨大区/地点电影感幕间标题卡 + 可选声景骤停留白
    const zoneKey = (pal.zoneName || '') + '|' + (pal.location || '');
    if (zoneKey && zoneKey !== '|' && state.lastZoneKey && zoneKey !== state.lastZoneKey) {
      if (state.prefs.intertitle !== false) {
        showIntertitle(
          pal.location || pal.zoneName,
          pal.location ? pal.zoneName : (pal.timeText || ''),
          pal.inBattle ? 'BATTLE ENCOUNTER' : 'AREA TRANSITION'
        );
      }
      if (state.prefs.dramaSilence && P.ChordAmbientBgm && typeof P.ChordAmbientBgm.dramaticSilence === 'function') {
        try { P.ChordAmbientBgm.dramaticSilence(1400); } catch (_) {}
      }
      syncAtmosphereCanvas(pal);
    }
    if (zoneKey && zoneKey !== '|') state.lastZoneKey = zoneKey;

    // 同步顶部大区胶囊（跨楼层实时刷新）
    const zonePill = overlayEl.querySelector('.njt-zone-pill');
    if (zonePill) {
      zonePill.textContent = pal.location ? (pal.zoneName + ' · ' + pal.location) : pal.zoneName;
    }

    // 更新舞台视觉与轻量化底衬
    const stageBlur = overlayEl.querySelector('.njt-stage-blur');
    const stageImg = overlayEl.querySelector('.njt-stage-img');
    const stageEmpty = overlayEl.querySelector('.njt-stage-empty');
    const imgChip = overlayEl.querySelector('.njt-stage-img-chip');
    if (activeImg) {
      if (stageEmpty) stageEmpty.hidden = true;
      if (stageImg) {
        stageImg.hidden = false;
        if (stageImg.getAttribute('src') !== activeImg.src) {
          stageImg.onerror = () => {
            if (!state.open) return;
            state.brokenImgSrcs.add(activeImg.src);
            state.lastRenderSig = '';
            renderStoryAndStage(true);
          };
          stageImg.setAttribute('src', activeImg.src);
        }
      }
      if (stageBlur) {
        stageBlur.style.backgroundImage = `url("${activeImg.src.replace(/"/g, '\\"')}")`;
        stageBlur.classList.toggle('is-visible', state.prefs.imgFit !== 'cover');
      }
      if (imgChip) {
        imgChip.hidden = false;
        const countEl = imgChip.querySelector('.njt-img-count');
        if (countEl) {
          countEl.textContent = (stagePack.fromFallback ? '沿用最近插画 · ' : '本楼插画 · ') + (state.imgIndex + 1) + '/' + imgs.length;
        }
        const navWrap = imgChip.querySelector('.njt-img-nav');
        if (navWrap) navWrap.hidden = imgs.length <= 1;
      }
    } else {
      if (stageImg) {
        stageImg.onerror = null;
        stageImg.removeAttribute('src');
        stageImg.hidden = true;
      }
      if (stageBlur) stageBlur.classList.remove('is-visible');
      if (imgChip) imgChip.hidden = true;
      if (stageEmpty) {
        stageEmpty.hidden = false;
        const zTitle = stageEmpty.querySelector('.njt-stage-zone-title');
        const zSub = stageEmpty.querySelector('.njt-stage-zone-sub');
        if (zTitle) zTitle.textContent = pal.zoneName || '诺亚剧院';
        if (zSub) {
          zSub.textContent = pal.location || 'NOAH CHORD · THEATER STAGE';
        }
      }
    }

    // 活舞台：角色表情差分立绘层（LRU 缓存）
    state.stageImgFromFallback = Boolean(stagePack.fromFallback);
    state.currentCast = isOpening ? [] : getCachedFloorCast(cur, mvuStat);
    renderStageSprites(state.currentCast, '', '', Boolean(activeImg), mvuStat);
    syncBgmMiniBar();

    // 更新正文头、Swipe 分支切换、书签/编辑/补图与翻页按钮
    const spEl = overlayEl.querySelector('.njt-speaker-name');
    const flEl = overlayEl.querySelector('.njt-floor-badge');
    const prevBtn = overlayEl.querySelector('[data-njt-act="prev-floor"]');
    const nextBtn = overlayEl.querySelector('[data-njt-act="next-floor"]');
    const swipePill = overlayEl.querySelector('.njt-swipe-pill');
    const bmBtn = overlayEl.querySelector('[data-njt-act="toggle-bookmark"]');
    const editBtn = overlayEl.querySelector('[data-njt-act="proxy-edit"]');
    const genImgBtn = overlayEl.querySelector('[data-njt-act="proxy-gen-img"]');
    const loadMoreBar = overlayEl.querySelector('.njt-load-more-bar');
    const loadMoreBtn = overlayEl.querySelector('.njt-load-more-btn');

    const fullTotal = Math.max(total, state.totalChatFloors || total);
    const displayFloorNum = (cur.globalIndex != null ? cur.globalIndex : activeIdx) + 1;
    const hiddenOlder = Math.max(0, fullTotal - total);
    if (spEl) spEl.textContent = cur.isUser ? (`${cur.speaker}（你）`) : cur.speaker;
    if (flEl) flEl.textContent = `#${displayFloorNum} / ${fullTotal}`;
    if (prevBtn) prevBtn.disabled = activeIdx <= 0 && hiddenOlder <= 0;
    if (nextBtn) nextBtn.disabled = activeIdx >= total - 1;
    if (loadMoreBar && loadMoreBtn) {
      const showMore = activeIdx === 0 && hiddenOlder > 0;
      loadMoreBar.hidden = !showMore;
      if (showMore) {
        loadMoreBtn.textContent = `↑ 加载更早 ${Math.min(FLOOR_WINDOW_STEP, hiddenOlder)} 楼（还有 ${hiddenOlder} 楼）`;
      }
    }

    if (swipePill) {
      swipePill.hidden = !swipeInfo.available;
      if (swipeInfo.available) {
        const sc = swipePill.querySelector('.njt-swipe-count');
        const sl = swipePill.querySelector('[data-njt-act="swipe-prev"]');
        const sr = swipePill.querySelector('[data-njt-act="swipe-next"]');
        if (sc) sc.textContent = swipeInfo.label || '1/1';
        if (sl) sl.disabled = !swipeInfo.leftBtn;
        if (sr) sr.disabled = !swipeInfo.rightBtn;
      }
    }
    if (bmBtn) {
      bmBtn.classList.toggle('is-bookmarked', bookmarked);
      bmBtn.textContent = bookmarked ? '★' : '☆';
      bmBtn.title = bookmarked ? '取消收藏名场面书签（B）' : '收藏当前楼层为名场面书签（B）';
    }
    if (editBtn) {
      editBtn.hidden = !(cur && cur.node && cur.node.querySelector('.mes_edit'));
    }
    if (genImgBtn) {
      genImgBtn.hidden = !imgGenBtn;
    }

    // 保留滚动意图与同楼层 <details> 展开状态
    const scrollBox = overlayEl.querySelector('.njt-story-scroll');
    const wasNearBottom = scrollBox ? (scrollBox.scrollHeight - scrollBox.scrollTop - scrollBox.clientHeight < 64) : true;
    const srcSet = new Set();
    for (let i = 0; i < imgs.length; i++) {
      if (imgs[i].src) srcSet.add(imgs[i].src);
      if (imgs[i].rawSrc) srcSet.add(imgs[i].rawSrc);
    }

    const proseEl = overlayEl.querySelector('.njt-prose');
    const vnWrap = overlayEl.querySelector('.njt-vn-stage');
    let useVn = Boolean(state.prefs.vnStepper && !isOpeningFormMessage(cur.mesText, activeIdx));
    if (useVn) {
      const parsed = parseFloorBeats(cur.mesText, activeIdx, cur.speaker, mvuStat);
      state.thinkingText = parsed.thinking || '';
      syncThinkingCapsule(genNow);
      if (parsed.beats.length) {
        const vnFloorChanged = floorKey !== state.vnFloorKey;
        const prevBeat = (!vnFloorChanged && state.vnBeats[state.vnBeatIndex]) ? state.vnBeats[state.vnBeatIndex] : null;
        state.vnFloorKey = floorKey;
        state.vnBeats = parsed.beats;
        state.vnChoices = parsed.choices;
        if (vnFloorChanged) {
          state.vnBeatIndex = 0;
          state.vnAuto = Boolean(state.movieReplay && !state.movieReplayPaused);
        } else if (state.vnBeatIndex >= state.vnBeats.length) {
          state.vnBeatIndex = state.vnBeats.length - 1;
        }
        if (proseEl) proseEl.hidden = true;
        if (vnWrap) vnWrap.hidden = false;

        // v3.0 流式实况演播：同楼层增量刷新时不重置 vnBeatIndex、不闪断打字机
        const nextBeat = state.vnBeats[state.vnBeatIndex];
        const canStreamPatch = !vnFloorChanged && !force && prevBeat && nextBeat &&
          prevBeat.type === nextBeat.type && prevBeat.speaker === nextBeat.speaker &&
          vnWrap && vnWrap.querySelector('.njt-vn-typed');
        if (canStreamPatch && (prevBeat.text === nextBeat.text || (genNow && nextBeat.text.indexOf(prevBeat.text) === 0))) {
          const totalB = state.vnBeats.length;
          const idxB = state.vnBeatIndex;
          const isLastB = idxB >= totalB - 1;
          const pctB = Math.round(((idxB + 1) / totalB) * 100);
          const cntEl = vnWrap.querySelector('.njt-vn-counter');
          const fillEl = vnWrap.querySelector('.njt-vn-progress-fill');
          const nextBtnEl = vnWrap.querySelector('[data-njt-act="vn-next"]');
          const liveTagEl = vnWrap.querySelector('.njt-vn-live-tag');
          const choicesSlot = vnWrap.querySelector('.njt-vn-choices-slot');
          if (cntEl) cntEl.textContent = `句 ${idxB + 1} / ${totalB}`;
          if (fillEl) fillEl.style.width = `${pctB}%`;
          if (nextBtnEl) nextBtnEl.textContent = isLastB ? '完 · 下楼 ›' : '下一句 ›';
          if (liveTagEl) liveTagEl.hidden = !genNow;
          if (choicesSlot) {
            choicesSlot.innerHTML = (isLastB && state.vnChoices.length)
              ? `<div class="njt-vn-choices">${state.vnChoices.map(c => `<button type="button" data-njt-vn-choice="${escapeHtml(c)}">${escapeHtml(c)}</button>`).join('')}</div>`
              : '';
          }
          if (prevBeat.text !== nextBeat.text) {
            const typedEl = vnWrap.querySelector('.njt-vn-typed');
            if (typedEl && !state.vnTyping) {
              typedEl.textContent = nextBeat.text;
              state.vnTypedLen = nextBeat.text.length;
            }
          }
        } else {
          renderCurrentVnBeat(!vnFloorChanged && !force);
        }
        if (scrollBox && vnFloorChanged) {
          try { scrollBox.scrollTop = 0; } catch (_) {}
        }
      } else {
        useVn = false;
      }
    }

    if (!useVn) {
      stopVnTimers();
      state.vnAuto = false;
      if (vnWrap) vnWrap.hidden = true;
      if (proseEl) {
        proseEl.hidden = false;
        const prevDetailsOpen = [];
        if (!floorChanged && proseEl.querySelectorAll) {
          const oldDet = proseEl.querySelectorAll('details');
          for (let i = 0; i < oldDet.length; i++) prevDetailsOpen.push(Boolean(oldDet[i].open));
        }
        mirrorFloorZoneVars(cur.node, proseEl);
        const cloned = cloneSafeMessageHtml(cur.mesText, srcSet, activeIdx);
        state.thinkingText = cloned.thinking || '';
        syncThinkingCapsule(genNow);
        proseEl.innerHTML = cloned.html;
        rehydrateProseFaces(proseEl, mvuStat);
        if ((state.prefs.proseStyle || 'cinema') === 'cinema' && !isOpening && !proseEl.querySelector('.nj-cinema-stage')) {
          const reelLeft = escapeHtml(pal.location ? (pal.zoneName + ' · ' + pal.location) : (pal.zoneName || getCardDisplayName()));
          const reelRight = '#' + (activeIdx + 1) + ' / ' + total;
          const chromeHtml =
            '<div class="njt-cinema-top" aria-hidden="true">' +
              '<span>REEL // ' + reelLeft + '</span>' +
              '<span class="njt-cinema-top-mid">CINEMA · WIDE</span>' +
              '<span class="njt-cinema-top-r">' + reelRight + '</span>' +
            '</div>' +
            '<div class="njt-cinema-ruler" aria-hidden="true"></div>' +
            '<div class="njt-cinema-spine" aria-hidden="true">NOAH CHORD · CINEMA EDITION</div>' +
            '<div class="njt-cinema-stamp" aria-hidden="true"><span>NOAH</span><span>REEL</span></div>' +
            '<div class="njt-cinema-bot" aria-hidden="true"></div>';
          proseEl.insertAdjacentHTML('afterbegin', chromeHtml);
        }
        if (prevDetailsOpen.length && proseEl.querySelectorAll) {
          const newDet = proseEl.querySelectorAll('details');
          for (let i = 0; i < newDet.length && i < prevDetailsOpen.length; i++) {
            if (prevDetailsOpen[i]) newDet[i].open = true;
          }
        }
      }
      if (scrollBox) {
        try {
          if (floorChanged) scrollBox.scrollTop = 0;
          else if (wasNearBottom) scrollBox.scrollTop = scrollBox.scrollHeight;
        } catch (_) {}
      }
    }

    // v3.0 演出标签升维 + MVU 飘字 + 连播 HUD + 名片卡同步
    if (!isOpening) detectFloorChoreography(cur.mesText, floorKey, mvuStat);
    else clearFloorChoreo();
    captureAndDiffMvuDeltas(false);
    syncReplayHud();
    if (state.inspectChar) renderCharCard();

    if (state.historyOpen) renderArchiveModal(messages, activeIdx);
  }

  function renderArchiveModal(messages, activeIdx) {
    if (!overlayEl) return;
    const listEl = overlayEl.querySelector('.njt-history-list');
    if (!listEl) return;
    const arr = messages || getChatMessages();
    const curIdx = typeof activeIdx === 'number' ? activeIdx : (state.currentIndex < 0 ? arr.length - 1 : state.currentIndex);
    const gallery = collectSessionGallery(arr);
    const bookmarks = getSessionBookmarks();
    const battles = readBattleChronicles();

    // 更新四页签标题计数与高亮
    const tabBtns = overlayEl.querySelectorAll('[data-njt-htab]');
    for (let i = 0; i < tabBtns.length; i++) {
      const tb = tabBtns[i];
      const tk = tb.getAttribute('data-njt-htab');
      tb.classList.toggle('njt-btn-primary', tk === state.archiveTab);
      if (tk === 'history') tb.textContent = `📜 剧情目录 (${arr.length})`;
      else if (tk === 'gallery') tb.textContent = `🖼 本局 CG (${gallery.length})`;
      else if (tk === 'bookmarks') tb.textContent = `⭐ 名场面 (${bookmarks.length})`;
      else if (tk === 'battles') tb.textContent = `⚔ 战局纪要 (${battles.length})`;
    }

    // 控制剧情目录专属的多维筛选栏 & 卡司戏份榜
    const toolbar = overlayEl.querySelector('.njt-archive-toolbar');
    if (toolbar) {
      toolbar.hidden = state.archiveTab !== 'history';
      if (state.archiveTab === 'history') {
        const searchEl = toolbar.querySelector('.njt-archive-search');
        if (searchEl && searchEl.value !== (state.archiveSearch || '')) searchEl.value = state.archiveSearch || '';
        const imgBtn = toolbar.querySelector('[data-njt-act="archive-toggle-img"]');
        if (imgBtn) imgBtn.classList.toggle('njt-btn-primary', Boolean(state.archiveOnlyImg));
        const clrBtn = toolbar.querySelector('[data-njt-act="archive-clear-filters"]');
        if (clrBtn) clrBtn.hidden = !(state.archiveSearch || state.archiveOnlyImg || state.archiveChar);
        const castRow = toolbar.querySelector('.njt-cast-stats');
        if (castRow) {
          const castStats = collectSessionCastStats(arr).slice(0, 10);
          castRow.hidden = !castStats.length;
          castRow.innerHTML = castStats.length
            ? `<span style="font-size:11px;color:#94a3b8;align-self:center">🎭 卡司戏份：</span>` + castStats.map(c =>
                `<button type="button" class="njt-cast-stat-pill ${state.archiveChar === c.name ? 'is-active' : ''}" data-njt-archive-char="${escapeHtml(c.name)}" title="筛选 ${escapeHtml(c.name)} 出场的楼层（共 ${c.floorCount} 楼 / ${c.lineCount} 句）">${escapeHtml(c.name)} <b>${c.lineCount}句</b></button>`
              ).join('')
            : '';
        }
      }
    }

    if (state.archiveTab === 'battles') {
      if (!battles.length) {
        listEl.innerHTML = '<div style="padding:36px 12px;text-align:center;color:#94a3b8;font-size:13px">暂无战局纪要。在调律战盘完成一场交锋后，本场 MVP 与高光战报将自动归档至此。</div>';
        return;
      }
      listEl.innerHTML = battles.map((b, bi) => {
        const isLose = b.state === '败北';
        const stamp = b.state === '胜利' ? '胜' : (isLose ? '败' : (b.state || '战'));
        const hls = Array.isArray(b.highlights) && b.highlights.length
          ? `<div style="font-size:11.5px;color:rgba(203,213,225,0.85);line-height:1.55">${b.highlights.slice(0, 3).map(h => '✦ ' + escapeHtml(h)).join('<br/>')}</div>`
          : '';
        return `
          <div class="njt-battle-card">
            <div class="njt-battle-head">
              <div style="display:flex;align-items:center;gap:8px;min-width:0;flex:1">
                <span class="njt-battle-stamp ${isLose ? 'is-lose' : ''}">${escapeHtml(stamp)}</span>
                <strong style="font-size:13.5px;color:#f8fafc">${escapeHtml(b.title || b.spot || '调律交锋')}</strong>
              </div>
              <button type="button" class="njt-btn njt-btn-sm" data-njt-battle-poster="${bi}" title="为本场战局生成剧照海报">📷 战局海报</button>
            </div>
            <div class="njt-battle-stats">
              ${b.mvp ? `<span class="njt-battle-stat-chip">🏆 MVP：${escapeHtml(b.mvp)}${b.mvpTitle ? '·' + escapeHtml(b.mvpTitle) : ''}</span>` : ''}
              ${b.maxHit ? `<span class="njt-battle-stat-chip">💥 最高单段：${b.maxHit}</span>` : ''}
              ${b.totalBreaks ? `<span class="njt-battle-stat-chip">🛡 破盾：${b.totalBreaks}</span>` : ''}
              ${b.totalTurns ? `<span class="njt-battle-stat-chip">⏱ ${b.totalTurns} 回合</span>` : ''}
              ${b.topSkill ? `<span class="njt-battle-stat-chip">✨ ${escapeHtml(b.topSkill)}</span>` : ''}
            </div>
            <div style="font-size:12.5px;color:rgba(226,232,240,0.88);line-height:1.6">${escapeHtml(b.body || '')}</div>
            ${hls}
          </div>
        `;
      }).join('');
      return;
    }

    if (state.archiveTab === 'gallery') {
      if (!gallery.length) {
        listEl.innerHTML = '<div style="padding:36px 12px;text-align:center;color:#94a3b8;font-size:13px">本局对话中尚未收集到场景插画，生成插画后将自动归档至此处。</div>';
        return;
      }
      listEl.innerHTML = `<div class="njt-gallery-grid">${gallery.map((g, gi) => `
        <div class="njt-gal-card">
          <img class="njt-gal-thumb" src="${escapeHtml(g.src)}" alt="${escapeHtml(g.alt || g.speaker)}" data-njt-gal-idx="${gi}" loading="lazy" />
          <div class="njt-gal-foot">
            <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">#${g.floorIdx + 1} · ${escapeHtml(g.speaker)}</span>
            <button type="button" class="njt-btn njt-btn-sm" data-njt-jump="${g.floorIdx}">跳至本楼</button>
          </div>
        </div>
      `).join('')}</div>`;
      return;
    }

    if (state.archiveTab === 'bookmarks') {
      if (!bookmarks.length) {
        listEl.innerHTML = '<div style="padding:36px 12px;text-align:center;color:#94a3b8;font-size:13px">暂无名场面书签。在正文顶栏点击 ☆（或按 B 键）即可收藏心动瞬间。</div>';
        return;
      }
      listEl.innerHTML = bookmarks.map((b) => {
        const matchedIdx = arr.findIndex(m => String(m.mesId) === String(b.mesId));
        const jumpIdx = matchedIdx >= 0 ? matchedIdx : Math.max(0, Math.min(arr.length - 1, Number(b.floorIndex) || 0));
        const cardFallback = getCardDisplayName();
        const zoneLabel = b.location ? `${b.zoneName || cardFallback} · ${b.location}` : (b.zoneName || cardFallback);
        return `
          <div class="njt-hist-card" data-njt-jump="${jumpIdx}">
            <div class="njt-hist-meta">
              <span>⭐ ${escapeHtml(b.speaker || cardFallback)} · ${escapeHtml(zoneLabel)}</span>
              <span style="display:inline-flex;align-items:center;gap:6px">
                <span>#${jumpIdx + 1}</span>
                <button type="button" class="njt-btn njt-btn-sm" data-njt-replay-from="${jumpIdx}" title="从这条名场面开始番剧连播">🎬 连播</button>
                <button type="button" class="njt-btn njt-btn-sm" data-njt-bm-poster="${escapeHtml(b.mesId)}" title="为这条名场面生成剧照海报">📷 出片</button>
                <button type="button" class="njt-btn njt-btn-sm" data-njt-bm-del="${escapeHtml(b.mesId)}" title="移除此书签">移除</button>
              </span>
            </div>
            <div style="display:flex;gap:10px;align-items:flex-start">
              ${b.thumbSrc ? `<img src="${escapeHtml(b.thumbSrc)}" alt="" style="width:72px;height:54px;object-fit:cover;border-radius:6px;flex:0 0 auto;border:1px solid rgba(255,255,255,0.12)" />` : ''}
              <div class="njt-hist-snippet" style="flex:1 1 auto">${escapeHtml(b.snippet || '（名场面留念）')}</div>
            </div>
          </div>
        `;
      }).join('');
      return;
    }

    // 默认页签：剧情目录（支持关键词 / 仅看有图 / 角色戏份多维筛选 + 从此楼连播）
    const qLower = String(state.archiveSearch || '').trim().toLowerCase();
    const charFilter = String(state.archiveChar || '').trim();
    const onlyImg = Boolean(state.archiveOnlyImg);
    const filtered = [];
    for (let idx = 0; idx < arr.length; idx++) {
      const m = arr[idx];
      const isOp = isOpeningFormMessage(m.mesText, idx);
      const imgs = extractImagesFromMessage(m.node);
      if (onlyImg && !imgs.length) continue;
      const fullTxt = isOp ? '（开局前端配置面板）' : (m.mesText ? String(m.mesText.textContent || '').trim() : '');
      if (qLower && fullTxt.toLowerCase().indexOf(qLower) < 0 && String(m.speaker || '').toLowerCase().indexOf(qLower) < 0) continue;
      if (charFilter) {
        const castHit = !isOp && extractFloorCast(m.node, m.mesText, null).some(c => c.name === charFilter);
        if (!castHit && m.speaker !== charFilter && fullTxt.indexOf(charFilter) < 0) continue;
      }
      filtered.push({ m, idx, isOp, imgs, txt: fullTxt.slice(0, 260) });
    }
    if (!filtered.length) {
      listEl.innerHTML = '<div style="padding:36px 12px;text-align:center;color:#94a3b8;font-size:13px">未找到符合当前筛选条件的楼层，可清除关键词或角色筛选重试。</div>';
      return;
    }
    listEl.innerHTML = filtered.map(({ m, idx, imgs, txt }) => {
      const bm = isFloorBookmarked(m.mesId, idx);
      return `
        <div class="njt-hist-card ${idx === curIdx ? 'is-current' : ''}" data-njt-jump="${idx}">
          <div class="njt-hist-meta">
            <span>${escapeHtml(m.speaker)}${imgs.length ? ` · 🖼×${imgs.length}` : ''}</span>
            <span style="display:inline-flex;align-items:center;gap:6px">
              <button type="button" class="njt-btn njt-btn-sm" data-njt-replay-from="${idx}" title="从此楼开始自动番剧连播">🎬 从此楼连播</button>
              <button type="button" class="njt-btn njt-btn-sm ${bm ? 'is-bookmarked' : ''}" data-njt-bm-floor="${idx}" title="${bm ? '取消书签' : '收藏书签'}">${bm ? '★' : '☆'}</button>
              <span>#${idx + 1}</span>
            </span>
          </div>
          <div class="njt-hist-snippet">${escapeHtml(txt || '（空白楼层）')}</div>
        </div>
      `;
    }).join('');
    try {
      const curCard = listEl.querySelector('.njt-hist-card.is-current');
      if (curCard && typeof curCard.scrollIntoView === 'function') curCard.scrollIntoView({ block: 'center' });
    } catch (_) {}
  }

  function renderSettingsDrawer() {
    if (!overlayEl) return;
    const drawer = overlayEl.querySelector('.njt-drawer');
    if (!drawer) return;
    drawer.hidden = !state.settingsOpen;
    if (!state.settingsOpen) return;
    const p = state.prefs;
    const sm = p.spriteMode || 'auto';
    const spd = p.vnTypeSpeed || 'normal';
    const ps = p.proseStyle || 'cinema';
    drawer.innerHTML = `
      <h4>
        <span>剧院偏好设置 · v${THEATER_VERSION}</span>
        <button type="button" class="njt-btn njt-btn-sm" data-njt-act="toggle-settings">完成</button>
      </h4>
      <button type="button" class="njt-btn njt-btn-danger" data-njt-act="close" style="width:100%;height:40px;min-height:40px;margin:0 0 10px;font-size:13px;font-weight:700;border-color:rgba(248,113,113,0.82);background:rgba(220,38,38,0.32);color:#fff5f5">✕ 退出诺亚剧院</button>
      <div class="njt-set-sec">游玩方式与引导</div>
      <div class="njt-set-row">
        <span>不生图精简模式（隐藏左图空舞台、铺满、赏图与影院）</span>
        <input type="checkbox" ${p.noArtMode ? 'checked' : ''} data-njt-check="noArtMode">
      </div>
      <div class="njt-set-row">
        <span>浏览器原生全屏（隐藏地址栏；安卓若不想弹系统黑框可用「添加到主屏幕」）</span>
        <button type="button" class="njt-btn njt-btn-sm ${doc.fullscreenElement ? 'njt-btn-primary' : ''}" data-njt-act="toggle-fs">${doc.fullscreenElement ? '⛶ 退出原生全屏' : '⛶ 开启原生全屏'}</button>
      </div>
      <div class="njt-set-row">
        <span>全屏剧院新手引导</span>
        <button type="button" class="njt-btn njt-btn-sm" data-njt-act="open-tour">🎓 重新观看教程</button>
      </div>
      <div class="njt-set-sec">阅读与皮肤</div>
      <div class="njt-set-row">
        <span>字号（${p.fontSize}px）</span>
        <div style="display:flex;gap:6px;align-items:center">
          <button type="button" class="njt-btn njt-btn-sm" data-njt-act="font-dec">A-</button>
          <button type="button" class="njt-btn njt-btn-sm" data-njt-act="font-inc">A+</button>
        </div>
      </div>
      <div class="njt-set-row">
        <span>正文排版皮肤</span>
        <div style="display:flex;gap:4px">
          <button type="button" class="njt-btn njt-btn-sm ${ps === 'cinema' ? 'njt-btn-primary' : ''}" data-njt-prosetype="cinema">极乐银幕</button>
          <button type="button" class="njt-btn njt-btn-sm ${ps === 'novel' ? 'njt-btn-primary' : ''}" data-njt-prosetype="novel">轻小说</button>
          <button type="button" class="njt-btn njt-btn-sm ${ps === 'plain' ? 'njt-btn-primary' : ''}" data-njt-prosetype="plain">纯净</button>
        </div>
      </div>
      <div class="njt-set-row">
        <span>台词纯享滤镜（隐藏旁白，仅看对话与选项）</span>
        <input type="checkbox" ${p.onlyDialogue ? 'checked' : ''} data-njt-check="onlyDialogue">
      </div>
      <div class="njt-set-row">
        <span>左图右文分栏比例</span>
        <div style="display:flex;gap:4px">
          <button type="button" class="njt-btn njt-btn-sm ${p.split === 'art' ? 'njt-btn-primary' : ''}" data-njt-split="art">大图</button>
          <button type="button" class="njt-btn njt-btn-sm ${p.split === 'balanced' ? 'njt-btn-primary' : ''}" data-njt-split="balanced">均衡</button>
          <button type="button" class="njt-btn njt-btn-sm ${p.split === 'read' ? 'njt-btn-primary' : ''}" data-njt-split="read">专注读</button>
        </div>
      </div>
      <div class="njt-set-row">
        <span>Galgame 底栏高度</span>
        <div style="display:flex;gap:4px">
          <button type="button" class="njt-btn njt-btn-sm ${p.galHeight === 'sm' ? 'njt-btn-primary' : ''}" data-njt-galh="sm">紧凑</button>
          <button type="button" class="njt-btn njt-btn-sm ${p.galHeight === 'md' ? 'njt-btn-primary' : ''}" data-njt-galh="md">标准</button>
          <button type="button" class="njt-btn njt-btn-sm ${p.galHeight === 'lg' ? 'njt-btn-primary' : ''}" data-njt-galh="lg">宽大</button>
        </div>
      </div>
      <div class="njt-set-row">
        <span>Galgame 底栏不透明度（${p.galOpacity}%）</span>
        <input type="range" min="55" max="96" value="${p.galOpacity}" data-njt-range="galOpacity" style="width:120px;accent-color:var(--njt-acc)">
      </div>
      <div class="njt-set-row">
        <span>展开导演快捷提示条（演出指令胶囊）</span>
        <input type="checkbox" ${p.directorBarOpen ? 'checked' : ''} data-njt-check="directorBarOpen">
      </div>
      <div class="njt-set-row">
        <span>本楼无图时沿用最近插画</span>
        <input type="checkbox" ${p.fallbackRecentImg ? 'checked' : ''} data-njt-check="fallbackRecentImg">
      </div>
      <div class="njt-set-row">
        <span>新消息自动跳转最新楼层</span>
        <input type="checkbox" ${p.followLatest ? 'checked' : ''} data-njt-check="followLatest">
      </div>

      <div class="njt-set-sec">活舞台与演出升维</div>
      <div class="njt-set-row">
        <span>角色表情差分立绘（最多 3 人 C 位站位）</span>
        <div style="display:flex;gap:4px">
          <button type="button" class="njt-btn njt-btn-sm ${sm === 'auto' ? 'njt-btn-primary' : ''}" data-njt-sprite="auto">智能</button>
          <button type="button" class="njt-btn njt-btn-sm ${sm === 'always' ? 'njt-btn-primary' : ''}" data-njt-sprite="always">常驻</button>
          <button type="button" class="njt-btn njt-btn-sm ${sm === 'off' ? 'njt-btn-primary' : ''}" data-njt-sprite="off">关闭</button>
        </div>
      </div>
      <div class="njt-set-row">
        <span>16 类原生标签整屏演出（羁绊/修罗场/奥义/骰子）</span>
        <input type="checkbox" ${p.tagChoreo !== false ? 'checked' : ''} data-njt-check="tagChoreo">
      </div>
      <div class="njt-set-row">
        <span>MVU 好感 / 生命数值变化肩头飘字</span>
        <input type="checkbox" ${p.deltaFloat !== false ? 'checked' : ''} data-njt-check="deltaFloat">
      </div>
      <div class="njt-set-row">
        <span>真·Galgame 逐句演播（VN Stepper）</span>
        <input type="checkbox" ${p.vnStepper ? 'checked' : ''} data-njt-check="vnStepper">
      </div>
      <div class="njt-set-row">
        <span>逐句打字机语速</span>
        <div style="display:flex;gap:3px">
          <button type="button" class="njt-btn njt-btn-sm ${spd === 'instant' ? 'njt-btn-primary' : ''}" data-njt-vnspeed="instant">瞬显</button>
          <button type="button" class="njt-btn njt-btn-sm ${spd === 'fast' ? 'njt-btn-primary' : ''}" data-njt-vnspeed="fast">快</button>
          <button type="button" class="njt-btn njt-btn-sm ${spd === 'normal' ? 'njt-btn-primary' : ''}" data-njt-vnspeed="normal">适中</button>
          <button type="button" class="njt-btn njt-btn-sm ${spd === 'slow' ? 'njt-btn-primary' : ''}" data-njt-vnspeed="slow">慢</button>
        </div>
      </div>
      <div class="njt-set-row">
        <span>舞台 CG 缓推微动（Ken Burns）</span>
        <input type="checkbox" ${p.kenBurns !== false ? 'checked' : ''} data-njt-check="kenBurns">
      </div>
      <div class="njt-set-row">
        <span>十区天气/昼夜极轻氛围粒子</span>
        <input type="checkbox" ${p.stageFx !== false ? 'checked' : ''} data-njt-check="stageFx">
      </div>

      <div class="njt-set-sec">电影感与声景 v2 联动</div>
      <div class="njt-set-row">
        <span>跨大区/地点电影感幕间标题卡</span>
        <input type="checkbox" ${p.intertitle !== false ? 'checked' : ''} data-njt-check="intertitle">
      </div>
      <div class="njt-set-row">
        <span>舞台声景 v2 迷你直控条</span>
        <input type="checkbox" ${p.bgmMini !== false ? 'checked' : ''} data-njt-check="bgmMini">
      </div>
      <div class="njt-set-row">
        <span>换区时联动留声机骤停留白</span>
        <input type="checkbox" ${p.dramaSilence ? 'checked' : ''} data-njt-check="dramaSilence">
      </div>
      <div class="njt-set-row">
        <span>台词情绪自动联动留声机声景</span>
        <input type="checkbox" ${p.autoBgmCue !== false ? 'checked' : ''} data-njt-check="autoBgmCue">
      </div>
      <div class="njt-set-row">
        <span>进战 JRPG 斜切过场幕</span>
        <input type="checkbox" ${p.battleCutin !== false ? 'checked' : ''} data-njt-check="battleCutin">
      </div>
      <div class="njt-set-row">
        <span>画中画随身小手机实时推送</span>
        <input type="checkbox" ${p.pipNotify !== false ? 'checked' : ''} data-njt-check="pipNotify">
      </div>
      <div style="margin-top:10px;font-size:11.5px;color:#94a3b8;line-height:1.6">
        快捷键：<b>M</b> 循环切换 剧院 / Gal / 影院 · <b>H</b> 纯赏图 · <b>Space</b> 逐句前进 · <b>B</b> 收藏名场面 · <b>← / →</b> 翻楼 · <b>Alt+T</b> 开关剧院 · <b>Esc</b> 逐级退出
      </div>
    `;
  }

  function forwardChoiceClick(choiceText) {
    try {
      const msgs = getChatMessages();
      const curIdx = state.currentIndex < 0 ? (msgs.length - 1) : Math.max(0, Math.min(msgs.length - 1, state.currentIndex));
      const cur = msgs[curIdx];
      const optTxt = String(choiceText || '').trim();
      let forwarded = false;
      if (cur && cur.mesText && optTxt) {
        const cands = cur.mesText.querySelectorAll('button, [role="button"], [data-option], [data-choice], [onclick], .option-btn, .choice-btn, .action-option');
        for (let i = 0; i < cands.length; i++) {
          if (String(cands[i].textContent || '').trim() === optTxt) {
            cands[i].click();
            forwarded = true;
            break;
          }
        }
      }
      if (!forwarded && optTxt && optTxt.length <= 120) {
        if (triggerNativeSend(optTxt)) {
          state.currentIndex = -1;
        }
      }
      queueSync();
    } catch (_) {}
  }

  function buildOverlay() {
    removeElById(OVERLAY_ID);
    const root = doc.createElement('div');
    root.id = OVERLAY_ID;
    root.hidden = true;
    root.innerHTML = `
      <div class="njt-topbar">
        <div class="njt-tb-left">
          <span class="njt-brand">🎭 诺亚剧院</span>
          <span class="njt-zone-pill">${escapeHtml(getCardDisplayName())}</span>
          <button type="button" class="njt-stat-pill" data-njt-act="open-camp" title="点击打开调律大本营查看完整状态">📍 调律大本营</button>
          <span class="njt-gen-dot">演播中</span>
        </div>
        <div class="njt-tb-center">
          <div class="njt-seg" role="tablist" aria-label="剧院显示模式">
            <button type="button" class="njt-seg-btn" data-njt-mode="theater" title="左图右文分栏模式（M）">◫ 剧院</button>
            <button type="button" class="njt-seg-btn" data-njt-mode="galgame" title="Galgame 底部对话框模式（M）">🎭 Gal</button>
            <button type="button" class="njt-seg-btn" data-njt-mode="cinema" title="2.35:1 电影院宽银幕字幕模式（M）">🎞 影院</button>
            <button type="button" class="njt-seg-btn" data-njt-mode="read" title="不生图纯文宽银幕精读模式（M）">📖 纯读</button>
          </div>
        </div>
        <div class="njt-tb-right">
          <div class="njt-sys-group" role="group" aria-label="世界系统">
            <button type="button" class="njt-btn" data-njt-act="open-camp" title="打开调律大本营">🏕<span class="njt-btn-label"> 大本营</span></button>
            <button type="button" class="njt-btn" data-njt-act="open-battle" title="打开调律战盘 / 战斗面板">⚔<span class="njt-btn-label"> 战盘</span></button>
            <button type="button" class="njt-btn" data-njt-act="open-composer" title="打开拼好效工坊">✨<span class="njt-btn-label"> 拼好效</span></button>
            <button type="button" class="njt-btn" data-njt-act="open-bgm" title="打开留声机氛围音乐">🎵<span class="njt-btn-label"> 留声机</span></button>
            <button type="button" class="njt-btn" data-njt-act="open-phone" title="打开随身小手机">📱<span class="njt-btn-label"> 手机</span></button>
            <button type="button" class="njt-btn" data-njt-act="open-games" title="打开当前大区玩法菜单" hidden>🎮<span class="njt-btn-label"> 玩法</span></button>
          </div>
          <span class="njt-tb-sep" aria-hidden="true"></span>
          <button type="button" class="njt-btn" data-njt-act="toggle-fit" title="切换画面适配方式">🖼 铺满</button>
          <button type="button" class="njt-btn" data-njt-act="toggle-theme" title="切换夜幕/纸笺主题">☀ 纸笺</button>
          <button type="button" class="njt-btn" data-njt-act="toggle-hide" title="纯赏图模式（H）">👁 赏图</button>
          <button type="button" class="njt-btn" data-njt-act="toggle-history" title="剧情目录 / 本局 CG 画廊 / 名场面书签">📜<span class="njt-btn-label"> 历史</span></button>
          <button type="button" class="njt-btn" data-njt-act="open-tour" title="全屏新手教程（含不生图精简模式切换）">?</button>
          <button type="button" class="njt-btn" data-njt-act="toggle-settings" title="排版与外观设置">⚙</button>
          <button type="button" class="njt-btn" data-njt-act="toggle-fs" title="切换浏览器原生全屏（隐藏地址栏，再点可退出）">⛶<span class="njt-btn-label"> 全屏</span></button>
          <button type="button" class="njt-btn njt-btn-danger" data-njt-act="close" title="退出全屏剧院（Esc）">✕<span class="njt-close-label"> 退出</span><span class="njt-btn-label">全屏</span></button>
        </div>
      </div>

      <div class="njt-main">
        <div class="njt-stage">
          <div class="njt-cinema-matte-top" aria-hidden="true"></div>
          <div class="njt-cinema-matte-bot" aria-hidden="true"></div>
          <div class="njt-stage-blur"></div>
          <img class="njt-stage-img" alt="当前场景插画" hidden />
          <div class="njt-sprite-stage" hidden></div>
          <div class="njt-delta-layer" aria-hidden="true"></div>
          <canvas class="njt-fx-canvas" hidden></canvas>
          <div class="njt-stage-flash"></div>
          <div class="njt-intertitle" aria-live="polite">
            <div class="njt-intertitle-eye">AREA TRANSITION</div>
            <div class="njt-intertitle-title"></div>
            <div class="njt-intertitle-sub"></div>
          </div>
          <div class="njt-choreo-banner" aria-live="polite">
            <div class="njt-choreo-eye">BOND RESONANCE</div>
            <div class="njt-choreo-title"></div>
            <div class="njt-choreo-sub" hidden></div>
          </div>
          <div class="njt-dice-badge" aria-live="polite"></div>
          <button type="button" class="njt-thinking-pill" data-njt-act="toggle-thinking" title="查看本楼幕后思考链（已从正文剥离）" hidden>🎭 幕后思考</button>
          <div class="njt-cast-strip" hidden aria-label="本楼在场卡司"></div>
          <div class="njt-replay-hud" hidden aria-live="polite">
            <span class="njt-replay-status">🎬 番剧连播</span>
            <button type="button" class="njt-btn njt-btn-sm" data-njt-act="replay-toggle-pause">⏸ 暂停</button>
            <button type="button" class="njt-btn njt-btn-sm njt-btn-danger" data-njt-act="replay-stop">⏹ 退出</button>
          </div>
          <div class="njt-stage-empty">
            <div class="njt-stage-empty-card">
              <div class="njt-stage-empty-eye">NOAH CHORD · STAGE</div>
              <div class="njt-stage-zone-title">诺亚剧院</div>
              <div class="njt-stage-zone-sub">等待插画或角色登场</div>
            </div>
          </div>
          <div class="njt-stage-tools" hidden>
            <div class="njt-stage-chip njt-stage-img-chip" hidden>
              <span class="njt-img-count">1/1</span>
              <span class="njt-img-nav" hidden>
                <button type="button" data-njt-act="prev-img" title="上一张">‹</button>
                <button type="button" data-njt-act="next-img" title="下一张">›</button>
              </span>
              <button type="button" data-njt-act="zoom-img" title="查看原图">🔍 原图</button>
            </div>
            <div class="njt-stage-chip njt-bgm-mini" hidden>
              <span>🎵</span>
              <span class="njt-bgm-mini-title">留声机待机</span>
              <button type="button" data-njt-act="bgm-toggle" title="播放/暂停背景音乐">▶</button>
              <button type="button" data-njt-act="bgm-ambience" title="开关十区环境底噪">🌧</button>
              <button type="button" data-njt-act="bgm-mood-cycle" title="切换情绪声景曲线">🎭 日常</button>
              <button type="button" data-njt-act="open-bgm" title="展开完整留声机">↗</button>
            </div>
          </div>
          <button type="button" class="njt-stage-collapse-btn" data-njt-act="toggle-stage-collapse" title="折叠或展开插画舞台">▲ 收起插画</button>
        </div>

        <div class="njt-resizer" role="separator" aria-orientation="vertical" title="拖拽调整左右分栏比例（双击重置）"></div>

        <div class="njt-story-wrap">
          <div class="njt-story-head">
            <div class="njt-speaker-wrap">
              <span class="njt-speaker-name">${escapeHtml(getCardDisplayName())}</span>
              <span class="njt-floor-badge">#1 / 1</span>
              <span class="njt-swipe-pill" hidden>
                <button type="button" data-njt-act="swipe-prev" title="切换上一个回复分支">‹</button>
                <span class="njt-swipe-count">1/1</span>
                <button type="button" data-njt-act="swipe-next" title="切换下一个回复分支">›</button>
              </span>
            </div>
            <div class="njt-nav-acts">
              <button type="button" class="njt-btn njt-btn-sm" data-njt-act="toggle-story-expand" title="一键拉高/还原阅读区高度（方便手指滑动看文）">↕ 展高</button>
              <button type="button" class="njt-btn njt-btn-sm" data-njt-act="toggle-vn" title="切换真·Galgame 逐句演播 / 整楼阅读">📜 整楼</button>
              <button type="button" class="njt-btn njt-btn-sm" data-njt-act="toggle-only-dialogue" title="台词纯享滤镜：仅显示角色对话与选项，隐藏旁白">💬</button>
              <button type="button" class="njt-btn njt-btn-sm" data-njt-act="toggle-bookmark" title="收藏当前楼层为名场面书签（B）">☆</button>
              <button type="button" class="njt-btn njt-btn-sm" data-njt-act="open-poster" title="一键生成名场面剧照海报 PNG（可先划选台词）">📷</button>
              <button type="button" class="njt-btn njt-btn-sm" data-njt-act="proxy-edit" title="全屏内快捷编辑当前楼层" hidden>✎</button>
              <button type="button" class="njt-btn njt-btn-sm" data-njt-act="proxy-gen-img" title="调用生图插件为本楼补图" hidden>🎨</button>
              <button type="button" class="njt-btn njt-btn-sm" data-njt-act="prev-floor" title="上一楼（←）">‹<span class="njt-nav-txt"> 上一楼</span></button>
              <button type="button" class="njt-btn njt-btn-sm" data-njt-act="next-floor" title="下一楼（→）"><span class="njt-nav-txt">下一楼 </span>›</button>
              <button type="button" class="njt-btn njt-btn-sm" data-njt-act="latest-floor" title="跳到最新楼层">最新</button>
            </div>
          </div>
          <div class="njt-story-scroll">
            <div class="njt-load-more-bar" hidden>
              <button type="button" class="njt-load-more-btn" data-njt-act="load-more-floors">↑ 加载更早 20 楼</button>
            </div>
            <div class="njt-prose"></div>
            <div class="njt-vn-stage" hidden></div>
          </div>
          <div class="njt-qr-bar" hidden aria-label="预设快捷行动选项"></div>
          <div class="njt-director-bar" hidden aria-label="导演快捷演出提示条"></div>
          <div class="njt-composer">
            <button type="button" class="njt-btn" data-njt-act="toggle-director-bar" title="展开/收起导演快捷指令条（单击填入，Shift+点击直发）">🎬</button>
            <textarea class="njt-input" rows="1" placeholder="在此输入对话或行动（Enter 发送，Shift+Enter 换行）…"></textarea>
            <button type="button" class="njt-btn" data-njt-act="regen" title="重新生成当前回复">↻</button>
            <button type="button" class="njt-btn" data-njt-act="continue" title="继续演播">▶</button>
            <button type="button" class="njt-btn njt-btn-primary" data-njt-act="send">发送</button>
          </div>
        </div>
      </div>

      <div class="njt-mobile-dock" aria-label="移动端快捷微坞">
        <button type="button" data-njt-act="cycle-mode" title="切换剧场模式">🎭</button>
        <button type="button" data-njt-act="toggle-stage-collapse" title="折叠/展开插画">🖼</button>
        <button type="button" data-njt-act="latest-floor" title="跳到最新楼层">⏬</button>
        <button type="button" data-njt-act="toggle-settings" title="剧院设置">⚙</button>
      </div>

      <div class="njt-drawer" hidden></div>

      <div class="njt-history-modal" hidden>
        <div class="njt-hist-head">
          <div class="njt-hist-tabs" role="tablist" aria-label="剧院归档视图">
            <button type="button" class="njt-btn njt-btn-primary" data-njt-htab="history">📜 剧情目录</button>
            <button type="button" class="njt-btn" data-njt-htab="gallery">🖼 本局 CG</button>
            <button type="button" class="njt-btn" data-njt-htab="bookmarks">⭐ 名场面</button>
            <button type="button" class="njt-btn" data-njt-htab="battles">⚔ 战局纪要</button>
          </div>
          <div style="display:inline-flex;gap:6px;flex-wrap:wrap">
            <button type="button" class="njt-btn" data-njt-act="replay-start" title="从头或从当前楼层开始全自动番剧连播回放">🎬 番剧连播</button>
            <button type="button" class="njt-btn" data-njt-act="export-memoir" title="将书签或本局剧情打包为离线可播放的单文件 HTML 回忆录">📦 导出回忆录</button>
            <button type="button" class="njt-btn" data-njt-act="toggle-history">关闭</button>
          </div>
        </div>
        <div class="njt-archive-toolbar" hidden>
          <div class="njt-archive-filter-row">
            <input type="search" class="njt-archive-search" placeholder="🔍 搜索台词、角色名或地点关键词…" />
            <button type="button" class="njt-btn njt-btn-sm" data-njt-act="archive-toggle-img" title="仅显示包含插画的楼层">🖼 仅看有图</button>
            <button type="button" class="njt-btn njt-btn-sm" data-njt-act="archive-clear-filters" hidden>✕ 清除筛选</button>
          </div>
          <div class="njt-cast-stats" hidden></div>
        </div>
        <div class="njt-history-list"></div>
      </div>

      <div class="njt-poster-modal" hidden>
        <div class="njt-poster-box">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap">
            <strong style="font-size:14.5px;color:var(--njt-acc)">📷 名场面剧照海报工坊（本地合成 · 零消耗）</strong>
            <div style="display:inline-flex;gap:6px">
              <button type="button" class="njt-btn njt-btn-sm njt-btn-primary" data-njt-poster-fmt="wide">16:9 宽银幕</button>
              <button type="button" class="njt-btn njt-btn-sm" data-njt-poster-fmt="tall">2:3 杂志竖版</button>
              <button type="button" class="njt-btn njt-btn-sm" data-njt-act="close-poster">关闭</button>
            </div>
          </div>
          <div class="njt-poster-preview-wrap">
            <canvas class="njt-poster-canvas"></canvas>
          </div>
          <textarea class="njt-poster-quote" placeholder="编辑海报上的金句台词，实时预览…"></textarea>
          <div style="display:flex;justify-content:flex-end;gap:8px;flex-wrap:wrap">
            <button type="button" class="njt-btn" data-njt-act="copy-poster-quote">📋 复制金句</button>
            <button type="button" class="njt-btn njt-btn-primary" data-njt-act="download-poster">⬇ 下载剧照 PNG</button>
          </div>
        </div>
      </div>

      <div class="njt-pip-stack" aria-live="polite"></div>

      <div class="njt-char-card" hidden role="dialog" aria-label="角色剧场名片"></div>

      <div class="njt-thinking-pop" hidden>
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding-bottom:6px;border-bottom:1px solid rgba(255,255,255,0.1)">
          <strong style="font-size:12px;color:var(--njt-acc)">🎭 幕后排练思考链</strong>
          <button type="button" class="njt-btn njt-btn-sm" data-njt-act="toggle-thinking">收起</button>
        </div>
        <div class="njt-thinking-pop-body"></div>
      </div>

      <div class="njt-battle-cutin" hidden aria-hidden="true">
        <div class="njt-battle-cutin-band">
          <div class="njt-cutin-avatars"></div>
          <div class="njt-cutin-txt">
            <div class="njt-cutin-eye">RESONANCE ENGAGED</div>
            <div class="njt-cutin-title">⚔ 调律交锋</div>
            <div class="njt-cutin-sub"></div>
          </div>
        </div>
      </div>

      <div class="njt-edit-modal" hidden>
        <div class="njt-edit-box">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
            <strong style="font-size:14.5px;color:var(--njt-acc)">✎ 快捷编辑当前楼层（直连酒馆原生保存）</strong>
            <button type="button" class="njt-btn njt-btn-sm" data-njt-act="cancel-edit">取消</button>
          </div>
          <textarea class="njt-edit-area" placeholder="编辑正文内容…"></textarea>
          <div style="display:flex;justify-content:flex-end;gap:8px">
            <button type="button" class="njt-btn" data-njt-act="cancel-edit">取消（Esc）</button>
            <button type="button" class="njt-btn njt-btn-primary" data-njt-act="save-edit">✓ 保存修改</button>
          </div>
        </div>
      </div>

      <div class="njt-tour-layer" hidden role="dialog" aria-modal="true" aria-label="诺亚剧院新手教程">
        <div class="njt-tour-backdrop"></div>
        <div class="njt-tour-ring" hidden></div>
        <div class="njt-tour-card"></div>
      </div>

      <div class="njt-toast" role="status" aria-live="polite"></div>
      <div class="njt-unhide-tip">
        <button type="button" class="njt-btn njt-btn-sm" data-njt-act="toggle-hide">👁 恢复界面</button>
        <button type="button" class="njt-btn njt-btn-sm njt-btn-danger" data-njt-act="close">✕ 退出剧院</button>
      </div>
    `;

    // 事件委托（零内联 on*= 属性）
    root.addEventListener('click', (ev) => {
      const target = ev.target;
      if (!target || typeof target.closest !== 'function') return;

      // 新手引导遮罩支持点击关闭
      if (state.tourOpen && target.classList && target.classList.contains('njt-tour-backdrop')) {
        closeTour(true);
        return;
      }

      // 纯赏图模式下点击舞台直接恢复界面
      if (state.uiHidden && !target.closest('.njt-unhide-tip')) {
        state.uiHidden = false;
        applyPrefsToOverlay();
        return;
      }

      const tourPick = target.closest('[data-njt-tour-pick]');
      if (tourPick) {
        const pick = tourPick.getAttribute('data-njt-tour-pick');
        setNoArtMode(pick === 'noart');
        renderTourStep();
        return;
      }
      const modeBtn = target.closest('[data-njt-mode]');
      if (modeBtn) {
        setMode(modeBtn.getAttribute('data-njt-mode'));
        return;
      }
      const proseStyleBtn = target.closest('[data-njt-prosetype]');
      if (proseStyleBtn) {
        const ps = proseStyleBtn.getAttribute('data-njt-prosetype');
        if (ps === 'cinema' || ps === 'novel' || ps === 'plain') {
          state.prefs.proseStyle = ps;
          savePrefs(state.prefs);
          applyPrefsToOverlay();
          renderStoryAndStage(true);
          renderSettingsDrawer();
        }
        return;
      }
      const inspectSlot = target.closest('[data-njt-inspect-char]');
      if (inspectSlot) {
        ev.stopPropagation();
        openCharCard(inspectSlot.getAttribute('data-njt-inspect-char'));
        return;
      }
      const castPill = target.closest('[data-njt-cast-char]');
      if (castPill) {
        ev.stopPropagation();
        const nm = castPill.getAttribute('data-njt-cast-char');
        if (nm) {
          const st = (P.ChordHost && typeof P.ChordHost.getStat === 'function') ? (P.ChordHost.getStat('latest') || {}) : {};
          const hit = state.currentCast.find(c => c.name === nm);
          renderStageSprites(state.currentCast, nm, (hit && hit.mood) || '微笑', overlayEl.getAttribute('data-has-stage-img') === '1', st);
          openCharCard(nm);
        }
        return;
      }
      const charActBtn = target.closest('[data-njt-char-act]');
      if (charActBtn) {
        ev.stopPropagation();
        const ca = charActBtn.getAttribute('data-njt-char-act');
        const nm = charActBtn.getAttribute('data-char') || state.inspectChar;
        if (ca === 'mention' && nm) {
          const ta = root.querySelector('.njt-input');
          if (ta) {
            const prefix = ta.value && !/\s$/.test(ta.value) ? ' ' : '';
            ta.value = `${ta.value}${prefix}我看向${nm}，`;
            ta.focus();
            ta.dispatchEvent(new Event('input', { bubbles: true }));
          }
          closeCharCard();
          showToast(`💬 已在输入栏呼唤 ${nm}`);
        } else if (ca === 'dm' && nm) {
          closeCharCard();
          openPhoneFromTheater('chat', { peer: nm }, false);
        } else if (ca === 'focus' && nm) {
          const st = (P.ChordHost && typeof P.ChordHost.getStat === 'function') ? (P.ChordHost.getStat('latest') || {}) : {};
          const cast = state.currentCast.slice();
          const idx = cast.findIndex(c => c.name === nm);
          if (idx > 0) {
            const picked = cast.splice(idx, 1)[0];
            cast.unshift(picked);
            state.currentCast = cast;
          }
          renderStageSprites(state.currentCast, nm, state.inspectMood || '微笑', overlayEl.getAttribute('data-has-stage-img') === '1', st);
          showToast(`📌 已将 ${nm} 置为舞台 C 位`);
        }
        return;
      }
      const moodPrevBtn = target.closest('[data-njt-mood-preview]');
      if (moodPrevBtn) {
        ev.stopPropagation();
        const mood = moodPrevBtn.getAttribute('data-njt-mood-preview');
        const nm = moodPrevBtn.getAttribute('data-char') || state.inspectChar;
        if (nm && mood) previewCharMood(nm, mood);
        return;
      }
      const dirDelBtn = target.closest('[data-njt-dir-del]');
      if (dirDelBtn) {
        ev.stopPropagation();
        const di = parseInt(dirDelBtn.getAttribute('data-njt-dir-del'), 10);
        if (Number.isFinite(di) && di >= 0 && di < state.directorChips.length) {
          state.directorChips.splice(di, 1);
          saveDirectorChips(state.directorChips);
          renderDirectorBar();
        }
        return;
      }
      const dirChipEl = target.closest('[data-njt-dir-chip]');
      if (dirChipEl) {
        const di = parseInt(dirChipEl.getAttribute('data-njt-dir-chip'), 10);
        const txt = (Number.isFinite(di) && state.directorChips[di]) ? state.directorChips[di] : '';
        if (txt) {
          if (ev.shiftKey) {
            if (triggerNativeSend(txt)) {
              state.currentIndex = -1;
              showToast(`🎬 已直发导演指令：${txt}`);
              queueSync();
            }
          } else {
            const ta = root.querySelector('.njt-input');
            if (ta) {
              const sep = ta.value && !/\s$/.test(ta.value) ? ' ' : '';
              ta.value = `${ta.value}${sep}${txt}`;
              ta.focus();
              ta.dispatchEvent(new Event('input', { bubbles: true }));
            }
          }
        }
        return;
      }
      const replayFromBtn = target.closest('[data-njt-replay-from]');
      if (replayFromBtn) {
        ev.stopPropagation();
        const rIdx = parseInt(replayFromBtn.getAttribute('data-njt-replay-from'), 10);
        startMovieReplay(Number.isFinite(rIdx) ? rIdx : 0);
        return;
      }
      const archCharBtn = target.closest('[data-njt-archive-char]');
      if (archCharBtn) {
        ev.stopPropagation();
        const nm = archCharBtn.getAttribute('data-njt-archive-char') || '';
        state.archiveChar = state.archiveChar === nm ? '' : nm;
        renderArchiveModal();
        return;
      }
      const splitBtn = target.closest('[data-njt-split]');
      if (splitBtn) {
        state.prefs.split = splitBtn.getAttribute('data-njt-split') || 'balanced';
        state.prefs.splitPct = 0;
        savePrefs(state.prefs);
        applyPrefsToOverlay();
        renderSettingsDrawer();
        return;
      }
      const galhBtn = target.closest('[data-njt-galh]');
      if (galhBtn) {
        state.prefs.galHeight = galhBtn.getAttribute('data-njt-galh') || 'md';
        savePrefs(state.prefs);
        applyPrefsToOverlay();
        renderSettingsDrawer();
        return;
      }
      const spriteBtn = target.closest('[data-njt-sprite]');
      if (spriteBtn) {
        state.prefs.spriteMode = spriteBtn.getAttribute('data-njt-sprite') || 'auto';
        savePrefs(state.prefs);
        renderStoryAndStage(true);
        renderSettingsDrawer();
        return;
      }
      const speedBtn = target.closest('[data-njt-vnspeed]');
      if (speedBtn) {
        state.prefs.vnTypeSpeed = speedBtn.getAttribute('data-njt-vnspeed') || 'normal';
        savePrefs(state.prefs);
        renderSettingsDrawer();
        return;
      }
      const htabBtn = target.closest('[data-njt-htab]');
      if (htabBtn) {
        state.archiveTab = htabBtn.getAttribute('data-njt-htab') || 'history';
        renderArchiveModal();
        return;
      }
      const bmFloorBtn = target.closest('[data-njt-bm-floor]');
      if (bmFloorBtn) {
        ev.stopPropagation();
        const fIdx = parseInt(bmFloorBtn.getAttribute('data-njt-bm-floor'), 10);
        if (Number.isFinite(fIdx)) {
          const added = toggleFloorBookmark(null, fIdx);
          showToast(added ? '⭐ 已收藏至名场面书签' : '已取消名场面书签');
          renderStoryAndStage(true);
        }
        return;
      }
      const posterFmtBtn = target.closest('[data-njt-poster-fmt]');
      if (posterFmtBtn) {
        state.posterFormat = posterFmtBtn.getAttribute('data-njt-poster-fmt') === 'tall' ? 'tall' : 'wide';
        const allF = root.querySelectorAll('[data-njt-poster-fmt]');
        for (let i = 0; i < allF.length; i++) {
          allF[i].classList.toggle('njt-btn-primary', allF[i].getAttribute('data-njt-poster-fmt') === state.posterFormat);
        }
        renderPosterCanvas();
        return;
      }
      const bmPosterBtn = target.closest('[data-njt-bm-poster]');
      if (bmPosterBtn) {
        ev.stopPropagation();
        const mid = bmPosterBtn.getAttribute('data-njt-bm-poster');
        const bm = getSessionBookmarks().find(x => String(x.mesId) === String(mid));
        if (bm) {
          openPosterModal({
            speaker: bm.speaker || getCardDisplayName(),
            quote: bm.snippet || '',
            zoneName: bm.zoneName || getCardDisplayName(),
            location: bm.location || '',
            imgSrc: bm.thumbSrc || ''
          });
        }
        return;
      }
      const btPosterBtn = target.closest('[data-njt-battle-poster]');
      if (btPosterBtn) {
        ev.stopPropagation();
        const bi = parseInt(btPosterBtn.getAttribute('data-njt-battle-poster'), 10);
        const list = readBattleChronicles();
        const rec = Number.isFinite(bi) ? list[bi] : null;
        if (rec) {
          const st = (P.ChordHost && typeof P.ChordHost.getStat === 'function') ? (P.ChordHost.getStat('latest') || {}) : {};
          const urls = rec.mvp ? resolveDiffSpriteUrls(rec.mvp, '得意', st) : [];
          openPosterModal({
            eyebrow: 'NOAH CHORD · BATTLE CHRONICLE',
            speaker: rec.mvp ? `MVP · ${rec.mvp}${rec.topSkill ? ' · 「' + rec.topSkill + '」' : ''}` : '调律战盘纪要',
            quote: `${rec.title}\n${rec.body}`,
            zoneName: rec.district || rec.spot || getCardDisplayName(),
            location: `${rec.state || '胜利'} · ${rec.totalTurns || 1}回合 · 最高${rec.maxHit || 0}伤`,
            imgSrc: urls[0] || ''
          });
        }
        return;
      }
      const bmDelBtn = target.closest('[data-njt-bm-del]');
      if (bmDelBtn) {
        ev.stopPropagation();
        const mid = bmDelBtn.getAttribute('data-njt-bm-del');
        if (mid != null) {
          const map = loadAllBookmarksMap();
          const key = getSessionKey();
          if (map[key] && Array.isArray(map[key].items)) {
            map[key].items = map[key].items.filter(b => String(b.mesId) !== String(mid));
            map[key].updatedAt = Date.now();
            saveAllBookmarksMap(map);
            showToast('已移除书签');
            renderStoryAndStage(true);
          }
        }
        return;
      }
      const galThumb = target.closest('[data-njt-gal-idx]');
      if (galThumb) {
        const gi = parseInt(galThumb.getAttribute('data-njt-gal-idx'), 10);
        const gallery = collectSessionGallery();
        if (gallery.length && Number.isFinite(gi)) {
          openLightbox(gallery[gi] ? gallery[gi].src : gallery[0].src, gallery, gi);
        }
        return;
      }
      const jumpCard = target.closest('[data-njt-jump]');
      if (jumpCard) {
        const idx = parseInt(jumpCard.getAttribute('data-njt-jump'), 10);
        if (Number.isFinite(idx)) {
          state.currentIndex = idx;
          state.imgIndex = 0;
          state.historyOpen = false;
          const hm = root.querySelector('.njt-history-modal');
          if (hm) hm.hidden = true;
          renderStoryAndStage(true);
        }
        return;
      }
      const vnChoiceBtn = target.closest('[data-njt-vn-choice]');
      if (vnChoiceBtn) {
        ev.stopPropagation();
        forwardChoiceClick(vnChoiceBtn.getAttribute('data-njt-vn-choice') || vnChoiceBtn.textContent);
        return;
      }

      const qrBtn = target.closest('[data-njt-qr]');
      if (qrBtn) {
        const qIdx = parseInt(qrBtn.getAttribute('data-njt-qr'), 10);
        try {
          const origBtns = doc.querySelectorAll('#qr--bar .qr--button, #qr--popout .qr--button');
          if (origBtns[qIdx] && typeof origBtns[qIdx].click === 'function') {
            origBtns[qIdx].click();
            queueSync();
          }
        } catch (_) {}
        return;
      }

      const actEl = target.closest('[data-njt-act]');
      if (actEl) {
        const act = actEl.getAttribute('data-njt-act');
        handleAction(act);
        return;
      }

      // VN 逐句舞台区单击推进下一句（避开按钮）
      if (target.closest('.njt-vn-stage') && !target.closest('button')) {
        vnStep(1);
        return;
      }

      // 代理正文内的预设行动选项点击（优先透传给原生 .mes_text 节点，无绑定则直接发送选项文本）
      const optEl = target.closest('.njt-prose button, .njt-prose [role="button"], .njt-prose [data-option], .njt-prose [data-choice], .njt-prose [onclick], .njt-prose .option-btn, .njt-prose .choice-btn, .njt-prose .action-option');
      if (optEl && !optEl.closest('summary')) {
        ev.preventDefault();
        forwardChoiceClick(optEl.textContent);
        return;
      }

      // 点击舞台主图或正文图片放大原图（移动端避免单击舞台图误隐藏顶栏）
      if (target.classList.contains('njt-stage-img')) {
        const isMobileTap = Boolean(P && P.matchMedia && P.matchMedia('(pointer: coarse), (max-width: 780px)').matches);
        if ((state.prefs.mode === 'galgame' || state.prefs.mode === 'cinema') && !isMobileTap) {
          state.uiHidden = !state.uiHidden;
          applyPrefsToOverlay();
        } else if (!isMobileTap || (state.prefs.mode !== 'galgame' && state.prefs.mode !== 'cinema')) {
          const gallery = collectSessionGallery();
          const src = target.getAttribute('src');
          const gi = gallery.findIndex(x => x.src === src);
          if (gi >= 0) openLightbox(src, gallery, gi);
          else openLightbox(src);
        }
        return;
      }
      if (target.tagName === 'IMG' && target.closest('.njt-prose')) {
        ev.preventDefault();
        openLightbox(target.currentSrc || target.getAttribute('src'));
        return;
      }

      // 整楼阅读模式：点击任意对话块/带说话人段落，即时切换舞台焦点立绘与声景
      const proseBox = target.closest('.njt-prose');
      if (proseBox && !target.closest('button, a, summary, input, textarea')) {
        let hasSel = false;
        try { hasSel = Boolean(P.getSelection && String(P.getSelection()).trim().length > 0); } catch (_) {}
        if (!hasSel) {
          const sayNode = target.closest('.custom-cz-say, .cz-say') || target.closest('p');
          if (sayNode && proseBox.contains(sayNode)) {
            const st = (P.ChordHost && typeof P.ChordHost.getStat === 'function') ? (P.ChordHost.getStat('latest') || {}) : {};
            let sp = '';
            let rawMood = '';
            const txt = String(sayNode.textContent || '').trim();
            if (sayNode.classList && (sayNode.classList.contains('custom-cz-say') || sayNode.classList.contains('cz-say'))) {
              const face = sayNode.querySelector('.custom-cz-face, .cz-face');
              const nameEl = sayNode.querySelector('.custom-cz-name, .cz-name, .cz-say-name');
              sp = String((face && face.dataset && face.dataset.char) || (sayNode.dataset && (sayNode.dataset.char || sayNode.dataset.speaker)) || (nameEl && nameEl.textContent) || '').trim();
              rawMood = String((face && face.dataset && face.dataset.diff) || (sayNode.dataset && sayNode.dataset.mood) || '').trim();
            } else {
              const m1 = txt.match(/^【([^】]{1,12})】\s*[:：]?\s*(.+)$/);
              const m2 = !m1 && txt.match(/^([^\s，。！？；：:「」『』“”"'<>]{1,10})\s*[:：]\s*([“「『"].+[”」』"])$/);
              if (m1) sp = m1[1].trim();
              else if (m2) sp = m2[1].trim();
            }
            if (sp && !isUserSpeakerName(sp, st) && !state.brokenSpriteChars.has(sp)) {
              const prevFocus = proseBox.querySelectorAll('.is-focus-line');
              for (let i = 0; i < prevFocus.length; i++) prevFocus[i].classList.remove('is-focus-line');
              sayNode.classList.add('is-focus-line');
              const mood = inferMoodFromText(txt, rawMood, sp, st);
              const cast = state.currentCast.slice();
              if (!cast.some(c => c.name === sp)) cast.unshift({ name: sp, mood, weight: 999 });
              const hasStageImg = overlayEl.getAttribute('data-has-stage-img') === '1';
              renderStageSprites(cast, sp, mood, hasStageImg, st);
              syncBgmMoodFromSpeech(mood, txt);
            }
          }
        }
      }
    });

    root.addEventListener('input', (ev) => {
      const target = ev.target;
      if (!target) return;
      if (target.getAttribute('data-njt-range') === 'galOpacity') {
        state.prefs.galOpacity = parseInt(target.value, 10) || 88;
        savePrefs(state.prefs);
        applyPrefsToOverlay();
        const label = target.previousElementSibling;
        if (label) label.textContent = `Galgame 底栏不透明度（${state.prefs.galOpacity}%）`;
      }
      if (target.classList.contains('njt-input')) {
        target.style.height = 'auto';
        target.style.height = Math.min(110, Math.max(36, target.scrollHeight)) + 'px';
      }
      if (target.classList.contains('njt-poster-quote') && state.posterSeed) {
        state.posterSeed.quote = target.value;
        renderPosterCanvas();
      }
      if (target.classList.contains('njt-archive-search')) {
        state.archiveSearch = target.value || '';
        renderArchiveModal();
      }
    });

    root.addEventListener('keydown', (ev) => {
      const target = ev.target;
      if (target && target.classList && target.classList.contains('njt-dir-add-input')) {
        if (ev.key === 'Enter' && !ev.isComposing) {
          ev.preventDefault();
          handleAction('dir-add-confirm');
        } else if (ev.key === 'Escape') {
          ev.preventDefault();
          handleAction('dir-add-cancel');
        }
      }
    });

    root.addEventListener('change', (ev) => {
      const target = ev.target;
      if (!target) return;
      const ck = target.getAttribute('data-njt-check');
      if (!ck) return;
      if (ck === 'noArtMode') {
        setNoArtMode(Boolean(target.checked));
        renderSettingsDrawer();
        return;
      }
      if (ck === 'proseStyle') {
        state.prefs.proseStyle = target.checked ? 'cinema' : 'plain';
        savePrefs(state.prefs);
        applyPrefsToOverlay();
        renderStoryAndStage(true);
      } else if (ck === 'vnStepper') {
        state.prefs.vnStepper = Boolean(target.checked);
        state.vnAuto = false;
        state.vnBeatIndex = 0;
        savePrefs(state.prefs);
        applyPrefsToOverlay();
        renderStoryAndStage(true);
      } else if (
        ck === 'fallbackRecentImg' || ck === 'followLatest' ||
        ck === 'kenBurns' || ck === 'stageFx' ||
        ck === 'intertitle' || ck === 'bgmMini' || ck === 'dramaSilence' ||
        ck === 'autoBgmCue' || ck === 'battleCutin' || ck === 'pipNotify' ||
        ck === 'onlyDialogue' || ck === 'directorBarOpen' ||
        ck === 'tagChoreo' || ck === 'deltaFloat'
      ) {
        state.prefs[ck] = Boolean(target.checked);
        savePrefs(state.prefs);
        applyPrefsToOverlay();
        renderStoryAndStage(true);
      }
    });

    // 移动端左边缘右滑退出/逐级关闭子层兜底
    {
      let ex0 = 0, ey0 = 0, et0 = 0, edgeValid = false;
      root.addEventListener('touchstart', (ev) => {
        edgeValid = false;
        if (!state.open || !ev.touches || ev.touches.length !== 1) return;
        if (isBattleOverlayActive() || isAnyHigherModalOpen()) return;
        const t = ev.touches[0];
        if (t.clientX > 20) return;
        if (ev.target && ev.target.closest && ev.target.closest('.njt-seg, .njt-tb-center, .njt-cast-strip, .njt-dir-scroll, input, textarea')) return;
        ex0 = t.clientX;
        ey0 = t.clientY;
        et0 = Date.now();
        edgeValid = true;
      }, { passive: true });
      root.addEventListener('touchend', (ev) => {
        if (!edgeValid || !ev.changedTouches || ev.changedTouches.length !== 1) return;
        edgeValid = false;
        const dx = ev.changedTouches[0].clientX - ex0;
        const dy = ev.changedTouches[0].clientY - ey0;
        const dt = Date.now() - et0;
        if (dt < 600 && dx > 72 && Math.abs(dy) < 42) {
          dismissTopLayerOrClose(false);
        }
      }, { passive: true });
    }

    // 桌面端可拖拽分栏线
    const resizerEl = root.querySelector('.njt-resizer');
    if (resizerEl) {
      let draggingSplit = false;
      const updateSplitFromX = (clientX) => {
        const mainEl = root.querySelector('.njt-main');
        if (!mainEl) return;
        const rect = mainEl.getBoundingClientRect();
        if (!rect.width) return;
        const pct = Math.max(24, Math.min(72, ((clientX - rect.left) / rect.width) * 100));
        state.prefs.splitPct = Number(pct.toFixed(1));
        root.style.setProperty('--njt-split-pct', state.prefs.splitPct + '%');
      };
      resizerEl.addEventListener('pointerdown', (ev) => {
        draggingSplit = true;
        resizerEl.classList.add('is-dragging');
        try { resizerEl.setPointerCapture(ev.pointerId); } catch (_) {}
        updateSplitFromX(ev.clientX);
        ev.preventDefault();
      });
      resizerEl.addEventListener('pointermove', (ev) => {
        if (!draggingSplit) return;
        updateSplitFromX(ev.clientX);
      });
      const finishDrag = () => {
        if (!draggingSplit) return;
        draggingSplit = false;
        resizerEl.classList.remove('is-dragging');
        savePrefs(state.prefs);
      };
      resizerEl.addEventListener('pointerup', finishDrag);
      resizerEl.addEventListener('pointercancel', finishDrag);
      resizerEl.addEventListener('dblclick', () => {
        state.prefs.splitPct = 0;
        savePrefs(state.prefs);
        applyPrefsToOverlay();
        showToast('已重置默认分栏比例');
      });
    }

    // 滚动到顶继续上滑/滚轮上推时按需加载更早 20 楼
    const storyScrollLoadEl = root.querySelector('.njt-story-scroll');
    if (storyScrollLoadEl) {
      let topPullTs = 0;
      storyScrollLoadEl.addEventListener('wheel', (ev) => {
        if (ev.deltaY < -36 && storyScrollLoadEl.scrollTop <= 2) {
          const bar = root.querySelector('.njt-load-more-bar');
          if (bar && !bar.hidden && Date.now() - topPullTs > 600) {
            topPullTs = Date.now();
            handleAction('load-more-floors');
          }
        }
      }, { passive: true });
      let pullStartY = 0;
      storyScrollLoadEl.addEventListener('touchstart', (ev) => {
        if (ev.touches && ev.touches.length === 1 && storyScrollLoadEl.scrollTop <= 2) {
          pullStartY = ev.touches[0].clientY;
        } else {
          pullStartY = 0;
        }
      }, { passive: true });
      storyScrollLoadEl.addEventListener('touchend', (ev) => {
        if (!pullStartY || !ev.changedTouches || ev.changedTouches.length !== 1) return;
        const dy = ev.changedTouches[0].clientY - pullStartY;
        pullStartY = 0;
        if (dy > 64 && storyScrollLoadEl.scrollTop <= 2) {
          const bar = root.querySelector('.njt-load-more-bar');
          if (bar && !bar.hidden && Date.now() - topPullTs > 600) {
            topPullTs = Date.now();
            handleAction('load-more-floors');
          }
        }
      }, { passive: true });
    }

    // 移动端舞台触摸手势：左右滑切图/翻楼，Galgame 下滑或双击切换纯赏图
    const stageEl = root.querySelector('.njt-stage');
    if (stageEl) {
      let tx0 = 0, ty0 = 0, tStart = 0, lastTap = 0;
      stageEl.addEventListener('touchstart', (ev) => {
        if (!ev.touches || ev.touches.length !== 1) return;
        tx0 = ev.touches[0].clientX;
        ty0 = ev.touches[0].clientY;
        tStart = Date.now();
      }, { passive: true });
      stageEl.addEventListener('touchend', (ev) => {
        if (!ev.changedTouches || ev.changedTouches.length !== 1) return;
        if (ev.target && ev.target.closest && ev.target.closest('.njt-stage-tools, .njt-char-card, .njt-cast-strip, .njt-thinking-pill, .njt-thinking-pop, .njt-replay-hud, button')) return;
        const dx = ev.changedTouches[0].clientX - tx0;
        const dy = ev.changedTouches[0].clientY - ty0;
        const dt = Date.now() - tStart;
        if (dt < 550 && Math.abs(dx) > 52 && Math.abs(dx) > Math.abs(dy) * 1.35) {
          const msgs = getChatMessages();
          const curIdx = state.currentIndex < 0 ? (msgs.length - 1) : Math.max(0, Math.min(msgs.length - 1, state.currentIndex));
          const pack = resolveStageImages(msgs, curIdx);
          if (pack.images.length > 1) handleAction(dx < 0 ? 'next-img' : 'prev-img');
          else handleAction(dx < 0 ? 'next-floor' : 'prev-floor');
          return;
        }
        if (dt < 550 && dy > 64 && dy > Math.abs(dx) * 1.45 && (state.prefs.mode === 'galgame' || state.prefs.mode === 'cinema')) {
          handleAction('toggle-hide');
          return;
        }
        if (dt < 260 && Math.abs(dx) < 14 && Math.abs(dy) < 14) {
          const now = Date.now();
          if (now - lastTap < 300) {
            lastTap = 0;
            handleAction('toggle-hide');
          } else {
            lastTap = now;
          }
        }
      }, { passive: true });
    }

    // 正文区触摸滚动保护 + 智绘姬(st-chatu8)双击唤出桥接：
    // 1) 滑动时阻止冒泡干扰舞台手势，并在滑动期间挂起同楼层轮询覆写；
    // 2) 在正文区双击（桌面 dblclick 或触屏双轻触）时，将坐标透传至当前楼层真实 #chat .mes_text，兼容桌面与平板/手机端智绘姬。
    const storyScrollEl = root.querySelector('.njt-story-scroll');
    if (storyScrollEl) {
      const markTouching = () => {
        state.storyTouching = true;
        if (state.storyTouchTimer) {
          P.clearTimeout(state.storyTouchTimer);
          state.storyTouchTimer = 0;
        }
      };
      const releaseTouching = () => {
        if (state.storyTouchTimer) P.clearTimeout(state.storyTouchTimer);
        state.storyTouchTimer = P.setTimeout(() => {
          state.storyTouchTimer = 0;
          state.storyTouching = false;
        }, 450);
      };
      const isInteractiveTarget = (el) => {
        if (!el || !el.closest) return false;
        return !!el.closest('button, a, input, textarea, select, summary, img, video, audio, canvas, svg, [data-njt-act], [data-njt-mode], [data-njt-vn-choice], .njt-btn');
      };
      const resolveRealFloorTarget = () => {
        const messages = getChatMessages();
        if (!messages.length) return null;
        const activeIdx = state.currentIndex < 0 ? (messages.length - 1) : Math.max(0, Math.min(messages.length - 1, state.currentIndex));
        const cur = messages[activeIdx];
        const mesText = cur && cur.mesText && cur.mesText.isConnected ? cur.mesText : null;
        if (!mesText) return null;
        const excluded = new Set(['IMG', 'BUTTON', 'SELECT', 'INPUT', 'TEXTAREA', 'A', 'VIDEO', 'AUDIO', 'CANVAS', 'SVG']);
        const firstP = mesText.querySelector('p, div, span');
        if (firstP && !excluded.has((firstP.tagName || '').toUpperCase())) return firstP;
        return mesText;
      };
      const dispatchSyntheticTouchTap = (targetEl, x, y) => {
        const fakeTouch = {
          identifier: Date.now() & 0xffff,
          target: targetEl,
          clientX: x,
          clientY: y,
          pageX: x + (P.scrollX || 0),
          pageY: y + (P.scrollY || 0),
          screenX: x,
          screenY: y,
          radiusX: 4,
          radiusY: 4,
          rotationAngle: 0,
          force: 1
        };
        const makeTouchEv = (type) => {
          try {
            if (typeof P.Touch === 'function' && typeof P.TouchEvent === 'function') {
              const t = new P.Touch(fakeTouch);
              return new P.TouchEvent(type, {
                bubbles: true,
                cancelable: true,
                composed: true,
                touches: type === 'touchstart' ? [t] : [],
                targetTouches: type === 'touchstart' ? [t] : [],
                changedTouches: [t]
              });
            }
          } catch (_) {}
          const ev = new P.Event(type, { bubbles: true, cancelable: true, composed: true });
          try {
            Object.defineProperty(ev, 'touches', { value: type === 'touchstart' ? [fakeTouch] : [] });
            Object.defineProperty(ev, 'targetTouches', { value: type === 'touchstart' ? [fakeTouch] : [] });
            Object.defineProperty(ev, 'changedTouches', { value: [fakeTouch] });
          } catch (_) {}
          return ev;
        };
        targetEl.dispatchEvent(makeTouchEv('touchstart'));
        targetEl.dispatchEvent(makeTouchEv('touchend'));
      };
      let lastForwardTs = 0;
      const forwardDoubleClickToFloor = (clientX, clientY) => {
        const now = Date.now();
        if (now - lastForwardTs < 260) return;
        lastForwardTs = now;
        const targetEl = resolveRealFloorTarget();
        if (!targetEl) return;
        const x = Number.isFinite(clientX) ? clientX : Math.round((P.innerWidth || 1000) * 0.5);
        const y = Number.isFinite(clientY) ? clientY : Math.round((P.innerHeight || 700) * 0.55);
        try {
          const dbl = new P.MouseEvent('dblclick', {
            bubbles: true,
            cancelable: true,
            view: P,
            clientX: x,
            clientY: y,
            screenX: x,
            screenY: y
          });
          targetEl.dispatchEvent(dbl);
        } catch (_) {}
        // 若智绘姬在移动/平板 UA 下忽略了 dblclick（只认触摸三连击），自动补发 3 组合成轻触唤醒其操作菜单
        if (!doc.querySelector('.st-chatu8-click-trigger-bubble')) {
          try {
            dispatchSyntheticTouchTap(targetEl, x, y);
            P.setTimeout(() => {
              if (doc.querySelector('.st-chatu8-click-trigger-bubble')) return;
              dispatchSyntheticTouchTap(targetEl, x, y);
              P.setTimeout(() => {
                if (doc.querySelector('.st-chatu8-click-trigger-bubble')) return;
                dispatchSyntheticTouchTap(targetEl, x, y);
              }, 35);
            }, 35);
          } catch (_) {}
        }
      };

      storyScrollEl.addEventListener('dblclick', (ev) => {
        if (isInteractiveTarget(ev.target)) return;
        forwardDoubleClickToFloor(ev.clientX, ev.clientY);
      });

      let touchDownPt = null;
      let touchMoved = false;
      let lastTapTs = 0;
      let lastTapPt = null;
      storyScrollEl.addEventListener('touchstart', (ev) => {
        ev.stopPropagation();
        markTouching();
        if (ev.touches && ev.touches.length === 1) {
          touchDownPt = { x: ev.touches[0].clientX, y: ev.touches[0].clientY };
          touchMoved = false;
        } else {
          touchDownPt = null;
          touchMoved = true;
        }
      }, { passive: true });
      storyScrollEl.addEventListener('touchmove', (ev) => {
        ev.stopPropagation();
        markTouching();
        if (touchDownPt && ev.touches && ev.touches.length === 1) {
          const dx = ev.touches[0].clientX - touchDownPt.x;
          const dy = ev.touches[0].clientY - touchDownPt.y;
          if (dx * dx + dy * dy > 196) touchMoved = true; // > 14px 视为滑动
        }
      }, { passive: true });
      storyScrollEl.addEventListener('touchend', (ev) => {
        releaseTouching();
        if (touchMoved || !touchDownPt || !ev.changedTouches || ev.changedTouches.length !== 1) return;
        if (isInteractiveTarget(ev.target)) { lastTapTs = 0; return; }
        const t = ev.changedTouches[0];
        const dx0 = t.clientX - touchDownPt.x;
        const dy0 = t.clientY - touchDownPt.y;
        if (dx0 * dx0 + dy0 * dy0 > 196) return;
        const now = Date.now();
        if (lastTapPt && now - lastTapTs >= 40 && now - lastTapTs <= 360) {
          const ddx = t.clientX - lastTapPt.x;
          const ddy = t.clientY - lastTapPt.y;
          if (ddx * ddx + ddy * ddy <= 1024) { // <= 32px
            lastTapTs = 0;
            lastTapPt = null;
            forwardDoubleClickToFloor(t.clientX, t.clientY);
            return;
          }
        }
        lastTapTs = now;
        lastTapPt = { x: t.clientX, y: t.clientY };
      }, { passive: true });
      storyScrollEl.addEventListener('touchcancel', () => {
        touchMoved = true;
        releaseTouching();
      }, { passive: true });
    }

    const inputEl = root.querySelector('.njt-input');
    if (inputEl) {
      inputEl.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter' && !ev.shiftKey && !ev.isComposing) {
          ev.preventDefault();
          handleAction('send');
        }
      });
    }

    getMountRoot().appendChild(root);
    overlayEl = root;
    return root;
  }

  function handleAction(act) {
    if (!overlayEl) return;
    const messages = getChatMessages();
    const total = messages.length;
    const curIdx = state.currentIndex < 0 ? (total - 1) : Math.max(0, Math.min(total - 1, state.currentIndex));

    if (act === 'close') {
      closeTheater();
      return;
    }
    if (act === 'open-camp') {
      P.setTimeout(() => {
        try {
          if (typeof P.__njOpenCamp === 'function') P.__njOpenCamp();
          else if (typeof P.CustomEvent === 'function') P.dispatchEvent(new P.CustomEvent('nj:open-camp'));
        } catch (_) {}
      }, 0);
      return;
    }
    if (act === 'open-battle') {
      const panelEl = doc.getElementById('njb-engine-panel');
      const wasPanelOpen = Boolean(panelEl && !panelEl.hidden && (!panelEl.classList || !panelEl.classList.contains('nj-hidden')) && (!panelEl.style || panelEl.style.display !== 'none'));
      const openBtn = doc.querySelector('#njb-engine-dock [data-njb-open="1"]');
      const stNow = (P.ChordHost && typeof P.ChordHost.getStat === 'function') ? P.ChordHost.getStat('latest') : null;
      const inBattleNow = Boolean(openBtn || (stNow && stNow['战斗'] && String(readUnwrappedStat(stNow['战斗']['状态'], '')).indexOf('进行中') >= 0));
      const launchBattle = () => {
        try {
          const ob = doc.querySelector('#njb-engine-dock [data-njb-open="1"]');
          if (ob && typeof ob.click === 'function') { ob.click(); return; }
          if (typeof P.__njOpenBattle === 'function' && inBattleNow) {
            P.__njOpenBattle();
            return;
          }
          if (wasPanelOpen) return;
          if (P.ChordBattleEngine && typeof P.ChordBattleEngine.toggleEnginePanel === 'function') {
            P.ChordBattleEngine.toggleEnginePanel();
            return;
          }
          const gearBtn = doc.querySelector('#njb-engine-dock [data-njb-act="toggle-engine-panel"]');
          if (gearBtn && typeof gearBtn.click === 'function') gearBtn.click();
        } catch (_) {}
      };
      if (inBattleNow) {
        playBattleCutin({}, () => P.setTimeout(launchBattle, 0));
      } else {
        P.setTimeout(launchBattle, 0);
      }
      return;
    }
    if (act === 'open-poster') {
      openPosterModal();
      return;
    }
    if (act === 'close-poster') {
      closePosterModal();
      return;
    }
    if (act === 'download-poster') {
      try {
        const cv = overlayEl.querySelector('.njt-poster-canvas');
        if (!cv) return;
        const url = cv.toDataURL('image/png');
        const a = doc.createElement('a');
        a.href = url;
        const nm = ((state.posterSeed && state.posterSeed.speaker) || 'scene').replace(/[\\/:*?"<>|]/g, '_').slice(0, 20);
        a.download = `诺亚剧院剧照_${nm}_${new Date().toISOString().slice(0, 10)}.png`;
        (doc.documentElement || doc.body).appendChild(a);
        a.click();
        a.remove();
        showToast('📷 剧照海报 PNG 已开始下载');
      } catch (_) {
        showToast('导出 PNG 失败（若外链图片受跨域限制，可稍后重试）');
      }
      return;
    }
    if (act === 'copy-poster-quote') {
      const q = (state.posterSeed && state.posterSeed.quote) || '';
      const sp = (state.posterSeed && state.posterSeed.speaker) || getCardDisplayName();
      const txt = `“${q}” —— ${sp}`;
      try { if (P.navigator && P.navigator.clipboard && P.navigator.clipboard.writeText) P.navigator.clipboard.writeText(txt); } catch (_) {}
      showToast('📋 已复制名场面金句');
      return;
    }
    if (act === 'toggle-thinking') {
      state.thinkingOpen = !state.thinkingOpen;
      syncThinkingCapsule(isGeneratingNow());
      return;
    }
    if (act === 'close-char-card') {
      closeCharCard();
      return;
    }
    if (act === 'toggle-only-dialogue') {
      state.prefs.onlyDialogue = !state.prefs.onlyDialogue;
      savePrefs(state.prefs);
      applyPrefsToOverlay();
      renderSettingsDrawer();
      showToast(state.prefs.onlyDialogue ? '💬 已开启台词纯享滤镜（隐藏旁白）' : '📖 已恢复完整正文显示');
      return;
    }
    if (act === 'toggle-director-bar') {
      state.prefs.directorBarOpen = !state.prefs.directorBarOpen;
      state.directorAdding = false;
      savePrefs(state.prefs);
      applyPrefsToOverlay();
      renderSettingsDrawer();
      return;
    }
    if (act === 'dir-add-open') {
      state.directorAdding = true;
      renderDirectorBar();
      return;
    }
    if (act === 'dir-add-cancel') {
      state.directorAdding = false;
      renderDirectorBar();
      return;
    }
    if (act === 'dir-add-confirm') {
      const inp = overlayEl.querySelector('.njt-dir-add-input');
      const val = inp ? String(inp.value || '').trim().slice(0, 48) : '';
      state.directorAdding = false;
      if (val && state.directorChips.indexOf(val) < 0) {
        state.directorChips.push(val);
        saveDirectorChips(state.directorChips);
        showToast(`🎬 已添加导演指令：${val}`);
      }
      renderDirectorBar();
      return;
    }
    if (act === 'dir-reset') {
      state.directorChips = DEFAULT_DIRECTOR_CHIPS.slice();
      state.directorAdding = false;
      saveDirectorChips(state.directorChips);
      renderDirectorBar();
      showToast('↺ 已恢复默认导演指令');
      return;
    }
    if (act === 'replay-start') {
      startMovieReplay(0);
      return;
    }
    if (act === 'replay-toggle-pause') {
      toggleMovieReplayPause();
      return;
    }
    if (act === 'replay-stop') {
      stopMovieReplay(false);
      return;
    }
    if (act === 'archive-toggle-img') {
      state.archiveOnlyImg = !state.archiveOnlyImg;
      renderArchiveModal(messages, curIdx);
      return;
    }
    if (act === 'archive-clear-filters') {
      state.archiveSearch = '';
      state.archiveOnlyImg = false;
      state.archiveChar = '';
      renderArchiveModal(messages, curIdx);
      return;
    }
    if (act === 'export-memoir') {
      exportOfflineMemoirHtml();
      return;
    }
    if (act === 'open-composer') {
      P.setTimeout(() => {
        try {
          if (typeof P.__njOpenFxComposer === 'function') P.__njOpenFxComposer();
          else if (P.ChordFxComposer && typeof P.ChordFxComposer.openModal === 'function') P.ChordFxComposer.openModal();
          syncAtmosphereCanvas();
        } catch (_) {}
      }, 0);
      return;
    }
    if (act === 'toggle-story-expand') {
      state.storyExpanded = !state.storyExpanded;
      applyPrefsToOverlay();
      return;
    }
    if (act === 'open-bgm') {
      P.setTimeout(() => {
        try {
          if (P.ChordAmbientBgm && typeof P.ChordAmbientBgm.toggleDrawer === 'function') P.ChordAmbientBgm.toggleDrawer();
          else if (P.ChordAmbientBgm && typeof P.ChordAmbientBgm.openDrawer === 'function') P.ChordAmbientBgm.openDrawer();
          else {
            const pill = doc.getElementById('nj-bgm-pill');
            if (pill && typeof pill.click === 'function') pill.click();
          }
        } catch (_) {}
      }, 0);
      return;
    }
    if (act === 'open-phone') {
      openPhoneFromTheater(undefined, undefined, true);
      return;
    }
    if (act === 'open-games') {
      P.setTimeout(() => {
        try {
          const gDock = doc.getElementById('chord-game-dock');
          if (!gDock || gDock.hidden) return;
          gDock.style.zIndex = '99983';
          const btn = gDock.querySelector('.cgd-btn');
          if (btn && typeof btn.click === 'function') btn.click();
        } catch (_) {}
      }, 0);
      return;
    }
    if (act === 'toggle-theme') {
      state.prefs.theme = state.prefs.theme === 'paper' ? 'dark' : 'paper';
      savePrefs(state.prefs);
      applyPrefsToOverlay();
      renderStoryAndStage(true);
      return;
    }
    if (act === 'toggle-fit') {
      state.prefs.imgFit = state.prefs.imgFit === 'cover' ? 'contain' : 'cover';
      savePrefs(state.prefs);
      applyPrefsToOverlay();
      renderStoryAndStage(true);
      return;
    }
    if (act === 'toggle-hide') {
      state.uiHidden = !state.uiHidden;
      if (state.uiHidden) state.settingsOpen = false;
      renderSettingsDrawer();
      applyPrefsToOverlay();
      return;
    }
    if (act === 'open-tour') {
      state.settingsOpen = false;
      renderSettingsDrawer();
      openTour(0);
      return;
    }
    if (act === 'tour-next') {
      const steps = getTourSteps();
      if (state.tourStep < steps.length - 1) {
        state.tourStep += 1;
        renderTourStep();
      } else {
        closeTour(true);
      }
      return;
    }
    if (act === 'tour-prev') {
      if (state.tourStep > 0) {
        state.tourStep -= 1;
        renderTourStep();
      }
      return;
    }
    if (act === 'tour-skip' || act === 'tour-done') {
      closeTour(true);
      return;
    }
    if (act === 'toggle-settings') {
      state.settingsOpen = !state.settingsOpen;
      renderSettingsDrawer();
      return;
    }
    if (act === 'toggle-history') {
      state.historyOpen = !state.historyOpen;
      const hm = overlayEl.querySelector('.njt-history-modal');
      if (hm) hm.hidden = !state.historyOpen;
      if (state.historyOpen) renderArchiveModal(messages, curIdx);
      return;
    }
    if (act === 'toggle-vn') {
      state.prefs.vnStepper = !state.prefs.vnStepper;
      state.vnAuto = false;
      state.vnBeatIndex = 0;
      stopVnTimers();
      savePrefs(state.prefs);
      applyPrefsToOverlay();
      renderStoryAndStage(true);
      showToast(state.prefs.vnStepper ? '🎬 已切换至真·Galgame 逐句演播' : '📜 已切换至整楼阅读');
      return;
    }
    if (act === 'vn-prev') {
      vnStep(-1);
      return;
    }
    if (act === 'vn-next') {
      vnStep(1);
      return;
    }
    if (act === 'vn-auto') {
      state.vnAuto = !state.vnAuto;
      syncVnAutoBtn();
      if (state.vnAuto) {
        if (!state.vnTyping) scheduleVnAuto();
        showToast('▶ 已开启自动演播');
      } else if (state.vnAutoTimer) {
        P.clearTimeout(state.vnAutoTimer);
        state.vnAutoTimer = null;
      }
      return;
    }
    if (act === 'toggle-bookmark') {
      if (total > 0) {
        const added = toggleFloorBookmark(messages, curIdx);
        showToast(added ? '⭐ 已收藏至名场面书签' : '已取消名场面书签');
        renderStoryAndStage(true);
      }
      return;
    }
    if (act === 'swipe-prev' || act === 'swipe-next') {
      const cur = messages[curIdx];
      const info = readFloorSwipeInfo(cur ? cur.node : null);
      const targetBtn = act === 'swipe-prev' ? info.leftBtn : info.rightBtn;
      if (targetBtn && typeof targetBtn.click === 'function') {
        targetBtn.click();
        state.lastRenderSig = '';
        state.vnFloorKey = '';
        queueSync();
        P.setTimeout(() => { if (state.open) renderStoryAndStage(true); }, 180);
      }
      return;
    }
    if (act === 'proxy-edit') {
      const cur = messages[curIdx];
      if (!cur || !cur.node) return;
      const nativeEditBtn = cur.node.querySelector('.mes_edit');
      if (!nativeEditBtn || typeof nativeEditBtn.click !== 'function') {
        showToast('当前楼层不支持快捷编辑');
        return;
      }
      try { nativeEditBtn.click(); } catch (_) {}
      const modal = overlayEl.querySelector('.njt-edit-modal');
      const area = modal && modal.querySelector('.njt-edit-area');
      const nativeTa = cur.node.querySelector('textarea.edit_textarea, .edit_textarea');
      if (modal && area) {
        state.editOpen = true;
        state.editingNode = cur.node;
        area.value = nativeTa ? nativeTa.value : (cur.mesText ? (cur.mesText.textContent || '') : '');
        modal.hidden = false;
        P.setTimeout(() => { try { area.focus(); } catch (_) {} }, 30);
      }
      return;
    }
    if (act === 'save-edit') {
      const modal = overlayEl.querySelector('.njt-edit-modal');
      const area = modal && modal.querySelector('.njt-edit-area');
      const node = state.editingNode;
      const oldSessSig = state.chatSessionSig;
      if (node && area) {
        try {
          const nativeTa = node.querySelector('textarea.edit_textarea, .edit_textarea');
          if (nativeTa) {
            nativeTa.value = area.value;
            nativeTa.dispatchEvent(new Event('input', { bubbles: true }));
            nativeTa.dispatchEvent(new Event('change', { bubbles: true }));
          }
          const doneBtn = node.querySelector('.mes_edit_done');
          if (doneBtn && typeof doneBtn.click === 'function') doneBtn.click();
          // 若编辑的是第 0 楼，同步更新会话指纹并迁移书签，避免误判为切换聊天导致跳楼
          const afterMsgs = getChatMessages();
          if (afterMsgs.length && afterMsgs[0].node === node) {
            const fm = afterMsgs[0];
            const newSig = (fm.mesId || '') + '|' + getFastFloorHead(fm.mesText);
            if (oldSessSig && newSig && newSig !== oldSessSig) {
              const map = loadAllBookmarksMap();
              if (map[oldSessSig] && !map[newSig]) {
                map[newSig] = map[oldSessSig];
                delete map[oldSessSig];
                saveAllBookmarksMap(map);
              }
            }
            state.chatSessionSig = newSig;
          }
        } catch (_) {}
      }
      state.editOpen = false;
      state.editingNode = null;
      if (modal) modal.hidden = true;
      state.lastRenderSig = '';
      state.vnFloorKey = '';
      showToast('✓ 楼层修改已保存');
      queueSync();
      P.setTimeout(() => { if (state.open) renderStoryAndStage(true); }, 140);
      return;
    }
    if (act === 'cancel-edit') {
      const modal = overlayEl.querySelector('.njt-edit-modal');
      const node = state.editingNode;
      if (node) {
        try {
          const cancelBtn = node.querySelector('.mes_edit_cancel');
          if (cancelBtn && typeof cancelBtn.click === 'function') cancelBtn.click();
        } catch (_) {}
      }
      state.editOpen = false;
      state.editingNode = null;
      if (modal) modal.hidden = true;
      return;
    }
    if (act === 'proxy-gen-img') {
      const cur = messages[curIdx];
      const genBtn = findFloorImageGenButton(cur ? cur.node : null);
      if (genBtn && typeof genBtn.click === 'function') {
        try { genBtn.click(); } catch (_) {}
        showToast('🎨 已触发当前楼层补图');
        queueSync();
      } else {
        showToast('未检测到当前楼层的生图插件按钮');
      }
      return;
    }
    if (act === 'bgm-toggle') {
      try {
        if (P.ChordAmbientBgm && typeof P.ChordAmbientBgm.toggle === 'function') {
          P.ChordAmbientBgm.toggle();
          syncBgmMiniBar();
          syncSystemLaunchersState();
        }
      } catch (_) {}
      return;
    }
    if (act === 'bgm-ambience') {
      try {
        const api = P.ChordAmbientBgm;
        if (api && typeof api.setAmbienceEnabled === 'function') {
          const curAmb = typeof api.getAmbienceState === 'function' ? (api.getAmbienceState() || {}) : {};
          const next = !curAmb.enabled;
          api.setAmbienceEnabled(next);
          showToast(next ? '🌧 已开启十区环境底噪' : '已关闭环境底噪');
          syncBgmMiniBar();
        }
      } catch (_) {}
      return;
    }
    if (act === 'bgm-mood-cycle') {
      try {
        const api = P.ChordAmbientBgm;
        if (api && typeof api.setMood === 'function') {
          const curMs = typeof api.getMoodState === 'function' ? (api.getMoodState() || {}) : {};
          const curIdxM = BGM_MOODS_CYCLE.indexOf(curMs.currentMood || '日常');
          const nextM = BGM_MOODS_CYCLE[(curIdxM + 1) % BGM_MOODS_CYCLE.length];
          api.setMood(nextM);
          showToast('🎭 情绪声景：' + nextM);
          syncBgmMiniBar();
        }
      } catch (_) {}
      return;
    }
    if (act === 'toggle-fs') {
      try {
        const fsTarget = doc.documentElement || overlayEl;
        if (doc.fullscreenElement) {
          state.ownedFs = false;
          if (typeof doc.exitFullscreen === 'function') doc.exitFullscreen().catch(() => {});
        } else if (fsTarget && typeof fsTarget.requestFullscreen === 'function') {
          state.ownedFs = true;
          fsTarget.requestFullscreen().catch(() => { state.ownedFs = false; });
        }
      } catch (_) {}
      setTimeout(() => applyPrefsToOverlay(), 120);
      return;
    }
    if (act === 'font-dec') {
      state.prefs.fontSize = Math.max(13, (Number(state.prefs.fontSize) || 16) - 1);
      savePrefs(state.prefs);
      applyPrefsToOverlay();
      renderSettingsDrawer();
      return;
    }
    if (act === 'font-inc') {
      state.prefs.fontSize = Math.min(24, (Number(state.prefs.fontSize) || 16) + 1);
      savePrefs(state.prefs);
      applyPrefsToOverlay();
      renderSettingsDrawer();
      return;
    }
    if (act === 'toggle-stage-collapse') {
      state.prefs.stageCollapsed = !state.prefs.stageCollapsed;
      savePrefs(state.prefs);
      applyPrefsToOverlay();
      return;
    }
    if (act === 'cycle-mode') {
      const order = state.prefs.noArtMode ? ['read', 'galgame'] : ['theater', 'galgame', 'cinema', 'read'];
      const curM = order.indexOf(state.prefs.mode);
      state.prefs.mode = order[(curM + 1) % order.length];
      savePrefs(state.prefs);
      applyPrefsToOverlay();
      renderStoryAndStage(true);
      const modeNames = { theater: '左图右文', galgame: 'Galgame 底栏', cinema: '2.35:1 电影院', read: '纯文精读' };
      showToast('🎭 已切换：' + (modeNames[state.prefs.mode] || state.prefs.mode));
      return;
    }
    if (act === 'sprite-badge-corner') {
      state.prefs.spriteBadgeCorner = state.prefs.spriteBadgeCorner === 'br' ? 'bl' : 'br';
      savePrefs(state.prefs);
      renderStoryAndStage(true);
      return;
    }
    if (act === 'sprite-badge-fold') {
      state.prefs.spriteBadgeFolded = !state.prefs.spriteBadgeFolded;
      savePrefs(state.prefs);
      renderStoryAndStage(true);
      return;
    }
    if (act === 'load-more-floors') {
      const fullTotal = state.totalChatFloors || total;
      if (fullTotal > total) {
        const added = Math.min(FLOOR_WINDOW_STEP, fullTotal - total);
        state.floorWindowCount = total + added;
        state.currentIndex = curIdx + added;
        renderStoryAndStage(true);
        showToast(`已加载更早 ${added} 楼`);
      }
      return;
    }
    if (act === 'prev-floor') {
      if (curIdx > 0) {
        state.currentIndex = curIdx - 1;
        state.imgIndex = 0;
        renderStoryAndStage(true);
      } else if ((state.totalChatFloors || total) > total) {
        const added = Math.min(FLOOR_WINDOW_STEP, (state.totalChatFloors || total) - total);
        state.floorWindowCount = total + added;
        state.currentIndex = added - 1;
        state.imgIndex = 0;
        renderStoryAndStage(true);
        showToast(`已加载更早 ${added} 楼`);
      }
      return;
    }
    if (act === 'next-floor' && curIdx < total - 1) {
      state.currentIndex = curIdx + 1 >= total - 1 ? -1 : curIdx + 1;
      state.imgIndex = 0;
      renderStoryAndStage(true);
      return;
    }
    if (act === 'latest-floor') {
      state.currentIndex = -1;
      state.imgIndex = 0;
      renderStoryAndStage(true);
      return;
    }
    if (act === 'prev-img' || act === 'next-img') {
      const pack = resolveStageImages(messages, curIdx);
      if (pack.images.length > 1) {
        state.imgIndex = (state.imgIndex + (act === 'next-img' ? 1 : -1) + pack.images.length) % pack.images.length;
        renderStoryAndStage(true);
      }
      return;
    }
    if (act === 'zoom-img') {
      const img = overlayEl.querySelector('.njt-stage-img');
      if (img && !img.hidden && img.getAttribute('src')) {
        const gallery = collectSessionGallery(messages);
        const src = img.getAttribute('src');
        const gi = gallery.findIndex(x => x.src === src);
        if (gi >= 0) openLightbox(src, gallery, gi);
        else openLightbox(src);
      }
      return;
    }
    if (act === 'send') {
      const ta = overlayEl.querySelector('.njt-input');
      if (!ta) return;
      const val = ta.value.trim();
      if (!val) return;
      if (triggerNativeSend(val)) {
        ta.value = '';
        ta.style.height = '36px';
        state.currentIndex = -1;
        queueSync();
      }
      return;
    }
    if (act === 'continue') {
      state.currentIndex = -1;
      triggerNativeAction('continue');
      queueSync();
      return;
    }
    if (act === 'stop') {
      triggerNativeAction('stop');
      queueSync();
      return;
    }
    if (act === 'regen') {
      state.currentIndex = -1;
      triggerNativeAction('regen');
      queueSync();
    }
  }

  function setMode(nextMode) {
    let m = (nextMode === 'galgame' || nextMode === 'cinema' || nextMode === 'read') ? nextMode : 'theater';
    if (state.prefs.noArtMode && (m === 'theater' || m === 'cinema')) m = 'read';
    state.prefs.mode = m;
    savePrefs(state.prefs);
    applyPrefsToOverlay();
    renderStoryAndStage(true);
  }

  function setNoArtMode(on) {
    const flag = Boolean(on);
    state.prefs.noArtMode = flag;
    if (flag) {
      if (state.prefs.mode === 'theater' || state.prefs.mode === 'cinema') {
        state.prefs.mode = 'read';
      }
    } else if (state.prefs.mode === 'read') {
      state.prefs.mode = 'theater';
    }
    savePrefs(state.prefs);
    applyPrefsToOverlay();
    renderStoryAndStage(true);
    showToast(flag ? '📖 已开启不生图精简模式（隐藏左图/铺满/赏图）' : '🎨 已切回图文全功能模式');
  }

  function hasCompletedTour() {
    try { return Boolean(P.localStorage && P.localStorage.getItem(TOUR_KEY) === '1'); } catch (_) { return false; }
  }

  function markTourDone() {
    try { if (P.localStorage) P.localStorage.setItem(TOUR_KEY, '1'); } catch (_) {}
  }

  function getTourSteps() {
    const noArt = Boolean(state.prefs.noArtMode);
    return [
      {
        id: 'welcome',
        selector: '',
        eyebrow: 'WELCOME · 游玩方式选择',
        title: '欢迎来到诺亚剧院 · 先选你的游玩方式',
        desc: '不同玩家的酒馆配置不同。请先选择你是否使用生图插件，剧院会立刻帮你裁掉无用按钮、匹配最舒服的排版（随时可在 <b>⚙ 设置</b> 中切换）：',
        isWelcome: true
      },
      {
        id: 'modes',
        selector: '.njt-seg',
        eyebrow: noArt ? 'STEP 1 · 纯文与立绘模式' : 'STEP 1 · 多视图切换',
        title: noArt ? '纯读精排 × Gal 差分舞台' : '左图右文 / Galgame / 2.35:1 影院 / 纯读',
        desc: noArt
          ? '已为你切到 <b>📖 纯读</b>（收起左侧空画布，正文以极乐宽银幕居中舒展排版），并自动隐藏了左图分栏、铺满、赏图与影院等生图专用按钮。若本楼出场角色有差分立绘，也可随时切到 <b>🎭 Gal</b> 观看活舞台立绘。'
          : '顶栏可一键切换 <b>◫ 剧院</b>（左图右文）、<b>🎭 Gal</b>（全屏图+底栏）、<b>🎞 影院</b>（2.35:1 宽银幕）与 <b>📖 纯读</b>（临时无图时专心看文），键盘按 <b>M</b> 也可循环切换。'
      },
      {
        id: 'prose',
        selector: '.njt-story-head',
        eyebrow: 'STEP 2 · 阅读、逐句演播与行动选项',
        title: '翻楼、逐句演播与行动选项直发',
        desc: '楼层头支持 <b>📜 整楼 / 🎬 逐句</b> 视觉小说演播、<b>💬 台词纯享</b>（隐藏旁白只看对话）、<b>☆ 名场面书签</b> 与上下翻楼；正文里的行动选项卡片点击即可直接发送，底部输入栏与导演快捷台也能免退全屏继续推进剧情。'
      },
      noArt
        ? {
            id: 'systems',
            selector: '.njt-sys-group',
            eyebrow: 'STEP 3 · 世界系统与正文皮肤',
            title: '全屏直达世界系统 & 三套正文皮肤',
            desc: '不用退出全屏，顶栏这组图标可直接呼出 <b>🏕 大本营 / ⚔ 调律战盘 / ✨ 拼好效 / 🎵 留声机 BGM / 📱 随身小手机</b>。想换纸笺明读或轻小说排版，点顶栏 <b>☀ 纸笺</b> 或 <b>⚙ 设置</b> 即可实时切换。'
          }
        : {
            id: 'stage',
            selector: '.njt-stage',
            eyebrow: 'STEP 3 · 插画舞台与 CG 画廊',
            title: '插画自动同步、原图放大与纯赏图',
            desc: '楼层生成的插画会自动同步到舞台；点左下角 <b>🔍 原图</b> 或直接点击插画可放大预览，点顶栏 <b>👁 赏图</b>（或按 <b>H</b>）可隐藏全部文字纯赏图，<b>📜 历史</b> 内可随时回看本局全部 CG 画廊。'
          },
      {
        id: 'exit',
        selector: '[data-njt-act="close"]',
        eyebrow: 'STEP 4 · 随时退出与重看教程',
        title: '一键退出全屏，随时点 ? 重看本引导',
        desc: '点右上角 <b>✕ 退出全屏</b>（或按键盘 <b>Esc</b>）可随时返回酒馆常规界面（开局配置面板需在常规界面操作）。以后想切换「生图 / 不生图」或重看引导，点顶栏 <b>?</b> 或 <b>⚙ 设置</b> 即可。'
      }
    ];
  }

  function renderTourStep() {
    if (!overlayEl || !state.tourOpen) return;
    const layer = overlayEl.querySelector('.njt-tour-layer');
    const ring = overlayEl.querySelector('.njt-tour-ring');
    const card = overlayEl.querySelector('.njt-tour-card');
    if (!layer || !ring || !card) return;

    const steps = getTourSteps();
    const idx = Math.max(0, Math.min(steps.length - 1, state.tourStep || 0));
    state.tourStep = idx;
    const step = steps[idx];
    const noArt = Boolean(state.prefs.noArtMode);
    const isLast = idx === steps.length - 1;

    layer.hidden = false;
    card.classList.toggle('is-welcome', Boolean(step.isWelcome));

    let choicesHtml = '';
    if (step.isWelcome) {
      choicesHtml = `
        <div class="njt-tour-choices">
          <button type="button" class="njt-tour-choice ${!noArt ? 'is-picked' : ''}" data-njt-tour-pick="art">
            <div class="njt-tour-choice-title">
              <span>🎨 我有生图插件</span>
              ${!noArt ? '<span class="njt-tour-choice-badge">当前</span>' : ''}
            </div>
            <div class="njt-tour-choice-sub">保留左图右文、Galgame、影院、铺满、纯赏图与 CG 画廊全套图文功能。</div>
          </button>
          <button type="button" class="njt-tour-choice ${noArt ? 'is-picked' : ''}" data-njt-tour-pick="noart">
            <div class="njt-tour-choice-title">
              <span>📖 我不生图</span>
              ${noArt ? '<span class="njt-tour-choice-badge">当前</span>' : ''}
            </div>
            <div class="njt-tour-choice-sub">自动隐藏左图空舞台、铺满、赏图与影院等无用按钮，切到纯读精排 + Gal 立绘。</div>
          </button>
        </div>
      `;
    }

    card.innerHTML = `
      <div class="njt-tour-head">
        <span class="njt-tour-eyebrow">${step.eyebrow}</span>
        <span class="njt-tour-step">${idx + 1} / ${steps.length}</span>
      </div>
      <h3 class="njt-tour-title">${step.title}</h3>
      <p class="njt-tour-desc">${step.desc}</p>
      ${choicesHtml}
      <div class="njt-tour-foot">
        <div style="display:inline-flex;align-items:center;gap:6px">
          <button type="button" class="njt-btn njt-btn-sm" data-njt-act="tour-skip">跳过引导</button>
          <button type="button" class="njt-btn njt-btn-sm njt-btn-danger" data-njt-act="close">✕ 退出剧院</button>
        </div>
        <div class="njt-tour-acts">
          ${idx > 0 ? '<button type="button" class="njt-btn njt-btn-sm" data-njt-act="tour-prev">← 上一步</button>' : ''}
          <button type="button" class="njt-btn njt-btn-sm njt-btn-primary" data-njt-act="${isLast ? 'tour-done' : 'tour-next'}">${isLast ? '✓ 开始体验' : (step.isWelcome ? '开始引导 →' : '下一步 →')}</button>
        </div>
      </div>
    `;

    let targetEl = null;
    if (step.selector) {
      try { targetEl = overlayEl.querySelector(step.selector); } catch (_) {}
    }
    const rect = targetEl ? targetEl.getBoundingClientRect() : null;
    const validRect = rect && rect.width > 6 && rect.height > 6;

    if (validRect && !step.isWelcome) {
      const pad = 6;
      const vw = P.innerWidth || doc.documentElement.clientWidth || 1024;
      const vh = P.innerHeight || doc.documentElement.clientHeight || 768;
      const rl = Math.max(4, rect.left - pad);
      const rt = Math.max(4, rect.top - pad);
      const rw = Math.min(vw - rl - 4, rect.width + pad * 2);
      const rh = Math.min(vh - rt - 4, rect.height + pad * 2);

      layer.classList.add('has-spot');
      ring.hidden = false;
      ring.style.left = rl + 'px';
      ring.style.top = rt + 'px';
      ring.style.width = rw + 'px';
      ring.style.height = rh + 'px';

      card.style.transform = 'none';
      const cw = Math.min(460, vw - 24);
      const ch = Math.min(card.offsetHeight || 230, vh - 32);
      let left = rl + rw / 2 - cw / 2;
      left = Math.max(12, Math.min(vw - cw - 12, left));
      let top = rt + rh + 14;
      if (top + ch > vh - 12) {
        top = rt - ch - 14;
      }
      if (top < 12) {
        top = Math.max(12, Math.min(vh - ch - 12, Math.round((vh - ch) / 2)));
        if (rl + rw / 2 < vw * 0.5 && rl + rw + 16 + cw < vw - 12) {
          left = rl + rw + 16;
        }
      }
      card.style.left = Math.round(left) + 'px';
      card.style.top = Math.round(top) + 'px';
    } else {
      layer.classList.remove('has-spot');
      ring.hidden = true;
      if (!step.isWelcome) {
        card.style.left = '50%';
        card.style.top = '50%';
        card.style.transform = 'translate(-50%, -50%)';
      }
    }
  }

  function openTour(stepIdx) {
    if (!overlayEl || !state.open) return;
    state.tourOpen = true;
    state.tourStep = typeof stepIdx === 'number' ? stepIdx : 0;
    renderTourStep();
  }

  function closeTour(markDone) {
    state.tourOpen = false;
    if (markDone) markTourDone();
    if (overlayEl) {
      const layer = overlayEl.querySelector('.njt-tour-layer');
      if (layer) layer.hidden = true;
    }
  }

  function queueSync() {
    if (!state.open || state.sleeping || state.syncQueued || isBattleOverlayActive()) return;
    state.syncQueued = true;
    state.syncTimer = P.setTimeout(() => {
      state.syncTimer = null;
      state.syncQueued = false;
      if (state.open && !state.sleeping && !isBattleOverlayActive()) renderStoryAndStage(false);
    }, 160);
  }

  function startObservingChat() {
    stopObservingChat();
    const chat = doc.getElementById('chat');
    if (chat && typeof P.MutationObserver === 'function') {
      const obs = new P.MutationObserver(() => queueSync());
      obs.observe(chat, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['src', 'data-src'] });
      state.observer = obs;
    }
    // 兜底轻量轮询：捕获异步生图 load 完成或生成状态变化（战盘或高层弹窗活跃时完全让渡主线程）
    state.pollTimer = P.setInterval(() => {
      if (!state.open || isBattleOverlayActive()) return;
      if (isAnyHigherModalOpen()) {
        if (overlayEl && overlayEl.getAttribute('data-higher-modal') !== '1') syncAtmosphereCanvas();
        return;
      }
      renderStoryAndStage(false);
    }, 650);
  }

  function stopObservingChat() {
    if (state.observer) {
      try { state.observer.disconnect(); } catch (_) {}
      state.observer = null;
    }
    if (state.pollTimer) {
      try { P.clearInterval(state.pollTimer); } catch (_) {}
      state.pollTimer = null;
    }
  }

  function openTheater(opts) {
    if (!isOwnCard()) return;
    ensureStyles();
    if (!overlayEl || !overlayEl.isConnected) buildOverlay();
    if (opts && (opts.mode === 'theater' || opts.mode === 'galgame' || opts.mode === 'cinema' || opts.mode === 'read')) {
      state.prefs.mode = opts.mode;
      savePrefs(state.prefs);
    }
    state.open = true;
    state.sleeping = false;
    if (state.currentIndex < 0) state.floorWindowCount = FLOOR_WINDOW_STEP;
    if (overlayEl) overlayEl.setAttribute('data-sleeping', '0');
    state.uiHidden = false;
    state.settingsOpen = false;
    state.historyOpen = false;
    state.editOpen = false;
    state.editingNode = null;
    state.inspectChar = '';
    state.inspectMood = '';
    state.thinkingOpen = false;
    state.lastRenderSig = '';
    state.lastActiveFloorKey = '';
    state.lastZoneKey = '';
    state.vnFloorKey = '';
    state.choreoFloorKey = '';
    try {
      if (state.savedBodyOverflow === null) {
        const lock = (function ensureSharedScrollLock(w, td) {
          if (w && w.__njScrollLock && w.__njScrollLock._v2 && typeof w.__njScrollLock.acquire === 'function') return w.__njScrollLock;
          const prev = (w && w.__njScrollLock && typeof w.__njScrollLock.acquire === 'function') ? w.__njScrollLock : null;
          const tokens = new Set();
          let saved = null;
          const restoreScroll = () => {
            if (saved === null) return;
            try {
              if (td && td.body) {
                td.body.style.overflow = saved.bodyOverflow;
                td.body.style.overscrollBehavior = saved.bodyOverscroll;
              }
              if (td && td.documentElement) {
                td.documentElement.style.overflow = saved.htmlOverflow;
                td.documentElement.style.overscrollBehavior = saved.htmlOverscroll;
              }
            } catch (_) {}
            saved = null;
          };
          const applyLock = () => {
            if (saved !== null) return;
            try {
              saved = {
                bodyOverflow: (td && td.body) ? (td.body.style.overflow || '') : '',
                bodyOverscroll: (td && td.body) ? (td.body.style.overscrollBehavior || '') : '',
                htmlOverflow: (td && td.documentElement) ? (td.documentElement.style.overflow || '') : '',
                htmlOverscroll: (td && td.documentElement) ? (td.documentElement.style.overscrollBehavior || '') : ''
              };
              if (td && td.body) {
                td.body.style.overflow = 'hidden';
                td.body.style.overscrollBehavior = 'none';
              }
              if (td && td.documentElement) {
                td.documentElement.style.overflow = 'hidden';
                td.documentElement.style.overscrollBehavior = 'none';
              }
            } catch (_) {}
          };
          const onUnloadFallback = () => {
            tokens.clear();
            restoreScroll();
          };
          try { if (w && typeof w.addEventListener === 'function') w.addEventListener('beforeunload', onUnloadFallback); } catch (_) {}
          try { if (window && window !== w && typeof window.addEventListener === 'function') window.addEventListener('beforeunload', onUnloadFallback); } catch (_) {}
          const api = {
            _v2: true,
            acquire(tok) {
              const k = String(tok || 'lock');
              if (prev) { try { prev.acquire(k); } catch (_) {} }
              if (tokens.has(k)) return k;
              if (tokens.size === 0) applyLock();
              tokens.add(k);
              return k;
            },
            release(tok) {
              const k = String(tok || '');
              if (prev) { try { prev.release(k); } catch (_) {} }
              if (!k || !tokens.has(k)) return false;
              tokens.delete(k);
              if (tokens.size === 0) restoreScroll();
              return true;
            },
            releaseAll() {
              onUnloadFallback();
            },
            count() { return tokens.size; }
          };
          try { if (w) w.__njScrollLock = api; } catch (_) {}
          return api;
        })(P, doc);
        lock.acquire('nj_theater');
        state.savedBodyOverflow = 'nj_theater';
      }
    } catch (_) {}
    overlayEl.hidden = false;
    if (!state.historyGuardPushed) pushTheaterHistoryGuard();
    syncTheaterViewport();
    applyPrefsToOverlay();
    bindBgmListeners();
    pollWorldPipEvents(true);
    captureAndDiffMvuDeltas(true);
    if (!state.battleHlHandler) {
      state.battleHlHandler = (ev) => {
        if (!state.open) return;
        const rec = ev && ev.detail;
        if (!rec) return;
        const st = (P.ChordHost && typeof P.ChordHost.getStat === 'function') ? (P.ChordHost.getStat('latest') || {}) : {};
        const urls = rec.mvp ? resolveDiffSpriteUrls(rec.mvp, '得意', st) : [];
        pushPipNotify({
          id: rec.id || ('bh_' + Date.now()),
          tag: rec.tag || '⚔ 现场目击 · 战后余波',
          title: rec.title || '战局已收束',
          body: rec.body || '',
          avatar: urls[0] || '',
          icon: '⚔',
          appId: 'forum'
        });
        if (state.historyOpen && state.archiveTab === 'battles') renderArchiveModal();
      };
      try { P.addEventListener('nj:battle-highlight', state.battleHlHandler); } catch (_) {}
    }
    if (!state.statUpdateHandler) {
      state.statUpdateHandler = () => {
        if (!state.open) return;
        if (isBattleOverlayActive()) {
          state.dirtyDuringBattle = true;
          return;
        }
        pollWorldPipEvents(false);
        captureAndDiffMvuDeltas(false);
        if (state.inspectChar) renderCharCard();
      };
      try { P.addEventListener('nj:stat-updated', state.statUpdateHandler); } catch (_) {}
    }
    renderStoryAndStage(true);
    if (isBattleOverlayActive()) {
      applyBattleSuspendState(true);
    } else {
      startObservingChat();
    }
    try {
      const CEv = (P && typeof P.CustomEvent === 'function') ? P.CustomEvent : (typeof CustomEvent === 'function' ? CustomEvent : null);
      if (CEv && P && typeof P.dispatchEvent === 'function') P.dispatchEvent(new CEv('nj:theater-state', { detail: { open: true } }));
    } catch (_) {}
    if (!(opts && opts.skipTour) && !hasCompletedTour()) {
      P.setTimeout(() => {
        if (state.open && !state.tourOpen && !isBattleOverlayActive()) openTour(0);
      }, 320);
    }
  }

  function closeTheater(opts) {
    if (state.editOpen) handleAction('cancel-edit');
    if (state.tourOpen) closeTour(false);
    if (state.posterOpen) closePosterModal();
    stopMovieReplay(true);
    closeCharCard();
    clearFloorChoreo();
    state.open = false;
    state.sleeping = true;
    if (state.syncTimer) {
      try { P.clearTimeout(state.syncTimer); } catch (_) {}
      state.syncTimer = null;
      state.syncQueued = false;
    }
    if (overlayEl) overlayEl.setAttribute('data-sleeping', '1');
    state.uiHidden = false;
    state.settingsOpen = false;
    state.historyOpen = false;
    state.thinkingOpen = false;
    state.directorAdding = false;
    state.vnAuto = false;
    stopVnTimers();
    stopAtmosphereCanvas();
    unbindBgmListeners();
    if (state.battleHlHandler) {
      try { P.removeEventListener('nj:battle-highlight', state.battleHlHandler); } catch (_) {}
      state.battleHlHandler = null;
    }
    if (state.statUpdateHandler) {
      try { P.removeEventListener('nj:stat-updated', state.statUpdateHandler); } catch (_) {}
      state.statUpdateHandler = null;
    }
    clearCutinTimers();
    const curtain = doc.getElementById('njt-battle-cutin-curtain');
    if (curtain) {
      curtain.classList.remove('is-active');
      curtain.hidden = true;
    }
    if (state.choreoBannerTimer) {
      try { P.clearTimeout(state.choreoBannerTimer); } catch (_) {}
      state.choreoBannerTimer = null;
    }
    if (state.diceBadgeTimer) {
      try { P.clearTimeout(state.diceBadgeTimer); } catch (_) {}
      state.diceBadgeTimer = null;
    }
    if (state.intertitleTimer) {
      try { P.clearTimeout(state.intertitleTimer); } catch (_) {}
      state.intertitleTimer = null;
    }
    if (state.toastTimer) {
      try { P.clearTimeout(state.toastTimer); } catch (_) {}
      state.toastTimer = null;
    }
    try {
      const gDock = doc.getElementById('chord-game-dock');
      if (gDock && gDock.style && gDock.style.zIndex === '99983') gDock.style.zIndex = '';
    } catch (_) {}
    stopObservingChat();
    removeElById(LB_ID);
    try {
      if (state.savedBodyOverflow !== null) {
        if (P && P.__njScrollLock && typeof P.__njScrollLock.release === 'function') P.__njScrollLock.release(state.savedBodyOverflow);
        else if (doc.body) doc.body.style.overflow = '';
        state.savedBodyOverflow = null;
      }
    } catch (_) {}
    try {
      if (state.ownedFs && doc.fullscreenElement && typeof doc.exitFullscreen === 'function') {
        state.ownedFs = false;
        doc.exitFullscreen().catch(() => {});
      }
    } catch (_) {}
    disconnectTopbarObserver();
    if (overlayEl) overlayEl.hidden = true;
    state.battleSuspended = false;
    state.dirtyDuringBattle = false;
    if (state.historyGuardPushed) {
      state.historyGuardPushed = false;
      if (!(opts && opts.fromPopState) && !(opts && opts.skipHistoryBack)) {
        try {
          if (P && P.history && P.history.state && P.history.state.__njTheaterGuard && typeof P.history.back === 'function') {
            state.closingBySelf = true;
            P.history.back();
            P.setTimeout(() => { state.closingBySelf = false; }, 320);
          }
        } catch (_) { state.closingBySelf = false; }
      }
    }
    try {
      const CEv = (P && typeof P.CustomEvent === 'function') ? P.CustomEvent : (typeof CustomEvent === 'function' ? CustomEvent : null);
      if (CEv && P && typeof P.dispatchEvent === 'function') P.dispatchEvent(new CEv('nj:theater-state', { detail: { open: false } }));
    } catch (_) {}
  }

  function toggleTheater() {
    if (state.open) closeTheater();
    else openTheater();
  }

  // ===== 4. 可拖拽悬浮启动胶囊 =====
  function buildFab() {
    removeElById(FAB_ID);
    const btn = doc.createElement('button');
    btn.id = FAB_ID;
    btn.type = 'button';
    btn.title = '打开诺亚剧院全屏沉浸壳（Alt+T，可拖动位置）';
    btn.textContent = '🎭 剧院';

    // 恢复上次拖动位置
    try {
      const saved = P.localStorage && P.localStorage.getItem(FAB_POS_KEY);
      if (saved) {
        const pos = JSON.parse(saved);
        if (pos && Number.isFinite(pos.left) && Number.isFinite(pos.top)) {
          btn.style.left = Math.max(6, Math.min((P.innerWidth || 1280) - 86, pos.left)) + 'px';
          btn.style.top = Math.max(6, Math.min((P.innerHeight || 720) - 44, pos.top)) + 'px';
          btn.style.right = 'auto';
          btn.style.bottom = 'auto';
        }
      }
    } catch (_) {}

    let dragging = false;
    let moved = false;
    let activePointerId = null;
    let startX = 0, startY = 0, origL = 0, origT = 0;

    btn.addEventListener('pointerdown', (ev) => {
      if (ev.button !== 0 && ev.pointerType === 'mouse') return;
      dragging = true;
      moved = false;
      activePointerId = ev.pointerId;
      const rect = btn.getBoundingClientRect();
      startX = ev.clientX;
      startY = ev.clientY;
      origL = rect.left;
      origT = rect.top;
    });
    btn.addEventListener('pointermove', (ev) => {
      if (!dragging) return;
      const dx = ev.clientX - startX;
      const dy = ev.clientY - startY;
      if (!moved && Math.hypot(dx, dy) < 6) return;
      if (!moved) {
        moved = true;
        try { if (activePointerId != null) btn.setPointerCapture(activePointerId); } catch (_) {}
      }
      const nl = Math.max(6, Math.min((P.innerWidth || 1280) - btn.offsetWidth - 6, origL + dx));
      const nt = Math.max(6, Math.min((P.innerHeight || 720) - btn.offsetHeight - 6, origT + dy));
      btn.style.left = Math.round(nl) + 'px';
      btn.style.top = Math.round(nt) + 'px';
      btn.style.right = 'auto';
      btn.style.bottom = 'auto';
    });
    const endDrag = () => {
      if (!dragging) return;
      dragging = false;
      if (moved) {
        try {
          const rect = btn.getBoundingClientRect();
          if (P.localStorage) P.localStorage.setItem(FAB_POS_KEY, JSON.stringify({ left: Math.round(rect.left), top: Math.round(rect.top) }));
        } catch (_) {}
      }
    };
    btn.addEventListener('pointerup', endDrag);
    btn.addEventListener('pointercancel', endDrag);
    btn.addEventListener('click', (ev) => {
      if (moved) {
        ev.preventDefault();
        ev.stopPropagation();
        moved = false;
        return;
      }
      toggleTheater();
    });

    getMountRoot().appendChild(btn);
    fabEl = btn;
    return btn;
  }

  // ===== 5. 随身小手机桥接、返回键哨兵、全局快捷键与全屏状态同步 =====
  let _topModalOpenAtCapture = false;

  function resolvePhoneApi() {
    try {
      if (P && P.ChordPhone) return P.ChordPhone;
      if (typeof window !== 'undefined' && window && window.ChordPhone) return window.ChordPhone;
      if (typeof window !== 'undefined' && window && window.parent && window.parent.ChordPhone) return window.parent.ChordPhone;
    } catch (_) {}
    return null;
  }

  function isPhoneShellVisible(sh) {
    const api = resolvePhoneApi();
    if (api && typeof api.isOpen === 'function') {
      try { return Boolean(api.isOpen()); } catch (_) {}
    }
    const el = sh || doc.getElementById('nj-phone-shell');
    if (!el || !el.isConnected || el.hidden) return false;
    if (el.classList && el.classList.contains('njp-hidden')) return false;
    if (el.style && el.style.display === 'none') return false;
    try {
      const cs = P.getComputedStyle(el);
      if (!cs || cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) === 0 || cs.pointerEvents === 'none') {
        return false;
      }
      const rect = el.getBoundingClientRect();
      if (rect.width < 20 || rect.height < 20) return false;
    } catch (_) {}
    return true;
  }

  function collapseTheaterSubLayersForPhone() {
    try { if (state.tourOpen) closeTour(false); } catch (_) {}
    try { if (state.settingsOpen) { state.settingsOpen = false; renderSettingsDrawer(); } } catch (_) {}
    try { if (state.thinkingOpen) { state.thinkingOpen = false; syncThinkingCapsule(isGeneratingNow()); } } catch (_) {}
    try { if (state.inspectChar) closeCharCard(); } catch (_) {}
    try {
      if (state.ownedFs && doc.fullscreenElement && doc.fullscreenElement === overlayEl && typeof doc.exitFullscreen === 'function') {
        state.ownedFs = false;
        doc.exitFullscreen().catch(() => {});
      }
    } catch (_) {}
  }

  function openPhoneFromTheater(appId, opts, allowToggleClose) {
    try {
      const api = resolvePhoneApi();
      const sh = doc.getElementById('nj-phone-shell');
      const currentlyOpen = isPhoneShellVisible(sh);
      if (allowToggleClose && currentlyOpen && api && typeof api.close === 'function') {
        api.close();
        syncAtmosphereCanvas();
        return true;
      }
      collapseTheaterSubLayersForPhone();
      let invoked = false;
      if (api && typeof api.open === 'function') {
        if (typeof appId !== 'undefined') api.open(appId, opts);
        else api.open();
        invoked = true;
      } else {
        const fab = doc.getElementById('nj-phone-fab');
        if (fab && typeof fab.click === 'function') { fab.click(); invoked = true; }
      }
      const shAfter = doc.getElementById('nj-phone-shell');
      if (shAfter && shAfter.style) shAfter.style.zIndex = '99985';
      syncAtmosphereCanvas();
      try {
        if (P && typeof P.requestAnimationFrame === 'function') {
          P.requestAnimationFrame(() => { try { syncAtmosphereCanvas(); } catch (_) {} });
        }
      } catch (_) {}
      if (!invoked) {
        try { console.warn('[NoahTheater] ChordPhone unavailable'); } catch (_) {}
        showToast('📱 随身小手机尚未就绪，请稍候或退出剧院查看');
        return false;
      }
      return true;
    } catch (err) {
      try { console.warn('[NoahTheater] openPhoneFromTheater error:', err); } catch (_) {}
      showToast('📱 随身小手机打开失败，请稍候或退出剧院查看');
      return false;
    }
  }

  function pushTheaterHistoryGuard() {
    try {
      if (P && P.history && typeof P.history.pushState === 'function') {
        P.history.pushState({ __njTheaterGuard: true, ts: Date.now() }, '');
        state.historyGuardPushed = true;
      }
    } catch (_) {}
  }

  function dismissTopLayerOrClose(fromPopState) {
    if (doc.getElementById(LB_ID)) { removeElById(LB_ID); return 'sub'; }
    if (state.tourOpen) { closeTour(true); return 'sub'; }
    if (state.posterOpen) { closePosterModal(); return 'sub'; }
    if (state.editOpen) { handleAction('cancel-edit'); return 'sub'; }
    if (state.inspectChar) { closeCharCard(); return 'sub'; }
    if (state.thinkingOpen) { state.thinkingOpen = false; syncThinkingCapsule(isGeneratingNow()); return 'sub'; }
    if (state.uiHidden) { state.uiHidden = false; applyPrefsToOverlay(); return 'sub'; }
    if (state.historyOpen) { handleAction('toggle-history'); return 'sub'; }
    if (state.settingsOpen) { handleAction('toggle-settings'); return 'sub'; }
    if (state.ownedFs && doc.fullscreenElement) {
      state.ownedFs = false;
      try { doc.exitFullscreen().catch(() => {}); } catch (_) {}
      return 'sub';
    }
    closeTheater({ fromPopState: Boolean(fromPopState) });
    return 'closed';
  }

  function onTheaterPopState() {
    if (state.closingBySelf) { state.closingBySelf = false; return; }
    if (!state.open) return;
    state.historyGuardPushed = false;
    if (isBattleOverlayActive() || isAnyHigherModalOpen()) { pushTheaterHistoryGuard(); return; }
    const res = dismissTopLayerOrClose(true);
    if (res === 'sub' && state.open) pushTheaterHistoryGuard();
  }

  function isAnyHigherModalOpen() {
    try {
      if (isBattleOverlayActive()) return true;
      const isElShownFast = (el, hideCls) => {
        if (!el || !el.isConnected || el.hidden) return false;
        if (hideCls && el.classList && el.classList.contains(hideCls)) return false;
        if (el.style && el.style.display === 'none') return false;
        if (el.dataset && el.dataset.battleSuspended === '1') return false;
        // 已知采用 hidden / hideCls 协议的面板直接免 getComputedStyle 判定，零同步样式重算
        if (hideCls) return true;
        try {
          const cs = P.getComputedStyle(el);
          if (cs && (cs.display === 'none' || cs.visibility === 'hidden' || cs.opacity === '0')) return false;
        } catch (_) {}
        return true;
      };
      if (isElShownFast(doc.getElementById('nj-battle-overlay'), 'nj-hidden')) return true;
      if (isElShownFast(doc.getElementById('njb-engine-panel'), 'nj-hidden')) return true;
      if (doc.getElementById('njb-fx-composer-modal')) return true;
      if (isElShownFast(doc.getElementById('njb-quick-encounter-card'), 'nj-hidden')) return true;
      if (isElShownFast(doc.getElementById('njb-custom-enc-modal'), 'nj-hidden')) return true;
      if (isElShownFast(doc.getElementById('njb-ally-modal'), 'nj-hidden')) return true;
      if (isElShownFast(doc.getElementById('njb-guide-modal'), 'nj-hidden')) return true;
      if (isElShownFast(doc.getElementById('nj-camp-overlay'), 'nj-hidden')) return true;
      if (isElShownFast(doc.getElementById('nj-bgm-modal'), 'nj-bgm-hidden')) return true;
      if (isPhoneShellVisible(doc.getElementById('nj-phone-shell'))) return true;
      if (doc.querySelector('.nj-gt-overlay')) return true;
      if (doc.getElementById('nj-neon-sd-mask') || doc.querySelector('.nj-neon-sd-mask')) return true;
      if (doc.querySelector('.st-chatu8-click-trigger-overlay')) return true;
    } catch (_) {}
    return false;
  }

  function isTypingTarget(el) {
    if (!el) return false;
    const tag = el.tagName ? String(el.tagName).toUpperCase() : '';
    if (tag === 'INPUT' || tag === 'TEXTAREA') return true;
    if (el.isContentEditable) return true;
    if (typeof el.getAttribute === 'function') {
      const ce = String(el.getAttribute('contenteditable') || '').toLowerCase();
      if (ce === 'true' || ce === '') {
        if (el.hasAttribute && el.hasAttribute('contenteditable') && ce !== 'false') return true;
      }
    }
    return false;
  }

  function stopArrowLeak(ev) {
    try { ev.preventDefault(); } catch (_) {}
    try { ev.stopPropagation(); } catch (_) {}
    try { if (typeof ev.stopImmediatePropagation === 'function') ev.stopImmediatePropagation(); } catch (_) {}
  }

  function onKeyDownCapture(ev) {
    if (!state.open) { _topModalOpenAtCapture = false; return; }
    // 战盘开启时零 getComputedStyle 极速短路
    if (isBattleOverlayActive()) { _topModalOpenAtCapture = true; return; }
    const higherOpen = isAnyHigherModalOpen();
    _topModalOpenAtCapture = higherOpen;
    if (higherOpen || !isOwnCard() || !ev) return;
    if (ev.key !== 'ArrowLeft' && ev.key !== 'ArrowRight') return;
    if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
    if (isTypingTarget(ev.target) || isTypingTarget(doc && doc.activeElement)) return;
    // 捕获阶段彻底阻断左右键冒泡/传播给 SillyTavern 原生 swipe（防误切/新建分支）
    stopArrowLeak(ev);
    if (doc.getElementById(LB_ID)) {
      if (state.lightboxList.length > 1) {
        const delta = ev.key === 'ArrowRight' ? 1 : -1;
        state.lightboxIdx = (state.lightboxIdx + delta + state.lightboxList.length) % state.lightboxList.length;
        renderLightboxItem();
      }
      return;
    }
    if (state.historyOpen || state.editOpen) return;
    handleAction(ev.key === 'ArrowLeft' ? 'prev-floor' : 'next-floor');
  }

  function onKeyDown(ev) {
    const blockedAtCapture = _topModalOpenAtCapture;
    _topModalOpenAtCapture = false;
    if (isBattleOverlayActive()) return;
    if (!isOwnCard()) return;
    if (ev.altKey && (ev.key === 't' || ev.key === 'T')) {
      ev.preventDefault();
      toggleTheater();
      return;
    }
    if (!state.open) return;

    // 当更高层级的面板/弹窗打开（或刚在同一次按键中被关闭）时，剧院静默让出全局快捷键
    if (blockedAtCapture || isAnyHigherModalOpen()) return;

    const tag = ev.target && ev.target.tagName ? ev.target.tagName.toUpperCase() : '';
    const typing = tag === 'INPUT' || tag === 'TEXTAREA' || (ev.target && ev.target.isContentEditable);

    // 原图灯箱打开时支持 ←/→ 幻灯片切换与 Esc 关闭
    if (doc.getElementById(LB_ID)) {
      if (ev.key === 'Escape') {
        ev.preventDefault();
        removeElById(LB_ID);
        return;
      }
      if (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight') {
        stopArrowLeak(ev);
        if (state.lightboxList.length > 1) {
          const delta = ev.key === 'ArrowRight' ? 1 : -1;
          state.lightboxIdx = (state.lightboxIdx + delta + state.lightboxList.length) % state.lightboxList.length;
          renderLightboxItem();
        }
        return;
      }
    }

    if (ev.key === 'Escape') {
      ev.preventDefault();
      if (state.tourOpen) {
        closeTour(true);
        return;
      }
      if (state.posterOpen) {
        closePosterModal();
        return;
      }
      if (state.editOpen) {
        handleAction('cancel-edit');
        return;
      }
      const typingInsideTheater = typing && overlayEl && ev.target && overlayEl.contains(ev.target);
      if (typingInsideTheater && typeof ev.target.blur === 'function') {
        ev.target.blur();
        return;
      }
      if (typing && typeof ev.target.blur === 'function') {
        try { ev.target.blur(); } catch (_) {}
      }
      if (state.inspectChar) {
        closeCharCard();
        return;
      }
      if (state.thinkingOpen) {
        state.thinkingOpen = false;
        syncThinkingCapsule(isGeneratingNow());
        return;
      }
      if (state.uiHidden) {
        state.uiHidden = false;
        applyPrefsToOverlay();
        return;
      }
      if (state.historyOpen) {
        handleAction('toggle-history');
        return;
      }
      if (state.settingsOpen) {
        handleAction('toggle-settings');
        return;
      }
      if (state.ownedFs && doc.fullscreenElement) {
        state.ownedFs = false;
        try { doc.exitFullscreen().catch(() => {}); } catch (_) {}
        return;
      }
      closeTheater();
      return;
    }

    if (ev.defaultPrevented || typing || state.historyOpen || state.editOpen || ev.ctrlKey || ev.metaKey || ev.altKey) return;

    if (ev.key === 'm' || ev.key === 'M') {
      ev.preventDefault();
      const order = state.prefs.noArtMode ? ['read', 'galgame'] : ['theater', 'galgame', 'cinema', 'read'];
      const nextIdx = (order.indexOf(state.prefs.mode) + 1) % order.length;
      setMode(order[nextIdx]);
    } else if (ev.key === 'h' || ev.key === 'H') {
      ev.preventDefault();
      handleAction('toggle-hide');
    } else if (ev.key === 'b' || ev.key === 'B') {
      ev.preventDefault();
      handleAction('toggle-bookmark');
    } else if (ev.key === ' ' && state.prefs.vnStepper) {
      ev.preventDefault();
      vnStep(1);
    } else if (ev.key === 'ArrowLeft') {
      stopArrowLeak(ev);
      handleAction('prev-floor');
    } else if (ev.key === 'ArrowRight') {
      stopArrowLeak(ev);
      handleAction('next-floor');
    }
  }

  function onVisibilityChange() {
    if (doc.hidden) stopAtmosphereCanvas();
    else if (state.open) syncAtmosphereCanvas();
  }

  function onFullscreenChange() {
    if (state.open) {
      applyPrefsToOverlay();
      syncTheaterViewport();
      try { P.setTimeout(() => { if (state.open) syncTheaterViewport(); }, 120); } catch (_) {}
      try {
        if (state.fsToastGuardTimer) { P.clearTimeout(state.fsToastGuardTimer); state.fsToastGuardTimer = null; }
        const isTouchOrAndroid = /Android/i.test((P.navigator && P.navigator.userAgent) || '') || (P.matchMedia && P.matchMedia('(pointer: coarse)').matches);
        if (doc.fullscreenElement && isTouchOrAndroid && overlayEl) {
          overlayEl.setAttribute('data-fs-toast-guard', '1');
          state.fsToastGuardTimer = P.setTimeout(() => {
            state.fsToastGuardTimer = null;
            if (overlayEl) overlayEl.removeAttribute('data-fs-toast-guard');
          }, 4500);
        } else if (overlayEl) {
          overlayEl.removeAttribute('data-fs-toast-guard');
        }
      } catch (_) {}
    }
  }

  function disconnectTopbarObserver() {
    if (state.topbarResizeObserver) {
      try { state.topbarResizeObserver.disconnect(); } catch (_) {}
      state.topbarResizeObserver = null;
    }
  }

  function syncTopbarMetrics() {
    if (!overlayEl || !state.open) return;
    const measure = () => {
      if (!overlayEl || !state.open) return;
      try {
        const tb = overlayEl.querySelector('.njt-topbar');
        if (tb) {
          const h = Math.ceil(tb.getBoundingClientRect().height || tb.offsetHeight || 0);
          if (h > 0) overlayEl.style.setProperty('--njt-topbar-h', h + 'px');
        }
      } catch (_) {}
    };
    measure();
    try {
      const RO = (P && typeof P.ResizeObserver === 'function')
        ? P.ResizeObserver
        : (typeof ResizeObserver === 'function' ? ResizeObserver : null);
      const tb = overlayEl.querySelector('.njt-topbar');
      if (RO && tb && !state.topbarResizeObserver) {
        const ro = new RO(() => { measure(); });
        ro.observe(tb);
        state.topbarResizeObserver = ro;
      }
    } catch (_) {}
    try { if (typeof P.requestAnimationFrame === 'function') P.requestAnimationFrame(measure); } catch (_) {}
  }

  function syncTheaterViewport() {
    if (isBattleOverlayActive()) return;
    if (state.tourOpen) P.setTimeout(() => renderTourStep(), 40);
    if (!overlayEl || !state.open) return;
    try {
      const vv = P.visualViewport;
      if (vv && Number.isFinite(vv.height) && vv.height > 120) {
        const zoomed = Number.isFinite(vv.scale) && Math.abs(vv.scale - 1) > 0.02;
        if (!zoomed) {
          const maxTop = Math.max(0, Math.round((P.innerHeight || vv.height) - vv.height));
          const clampedTop = Math.max(0, Math.min(maxTop, Math.round(vv.offsetTop || 0)));
          overlayEl.style.setProperty('--njt-vp-top', clampedTop + 'px');
          overlayEl.style.setProperty('--njt-vp-left', '0px');
        }
        overlayEl.style.setProperty('--njt-vp-w', Math.round(vv.width || P.innerWidth || 1280) + 'px');
        overlayEl.style.setProperty('--njt-vp-h', Math.round(vv.height) + 'px');
      } else {
        overlayEl.style.removeProperty('--njt-vp-top');
        overlayEl.style.removeProperty('--njt-vp-left');
        overlayEl.style.removeProperty('--njt-vp-w');
        overlayEl.style.removeProperty('--njt-vp-h');
      }
    } catch (_) {}
    syncTopbarMetrics();
  }

  function onViewportChange() {
    clampFabIntoViewport();
    syncTheaterViewport();
  }

  function clampFabIntoViewport() {
    if (!fabEl || fabEl.style.right !== 'auto') return;
    try {
      const rect = fabEl.getBoundingClientRect();
      const maxL = Math.max(6, (P.innerWidth || 1280) - (fabEl.offsetWidth || 80) - 6);
      const maxT = Math.max(6, (P.innerHeight || 720) - (fabEl.offsetHeight || 36) - 6);
      const nl = Math.max(6, Math.min(maxL, rect.left));
      const nt = Math.max(6, Math.min(maxT, rect.top));
      fabEl.style.left = Math.round(nl) + 'px';
      fabEl.style.top = Math.round(nt) + 'px';
    } catch (_) {}
  }

  function syncCardOwnership() {
    if (isBattleOverlayActive()) return;
    const owned = isOwnCard();
    if (!owned) {
      if (state.open) closeTheater();
      if (fabEl) fabEl.hidden = true;
    } else {
      if (!fabEl || !fabEl.isConnected) buildFab();
      if (fabEl) fabEl.hidden = false;
    }
  }

  // ===== 6. 初始化与清理 =====
  ensureStyles();
  buildFab();
  syncCardOwnership();
  const _captureTarget = (P && typeof P.addEventListener === 'function') ? P : doc;
  _captureTarget.addEventListener('keydown', onKeyDownCapture, true);
  doc.addEventListener('keydown', onKeyDown);
  doc.addEventListener('fullscreenchange', onFullscreenChange);
  doc.addEventListener('visibilitychange', onVisibilityChange);
  function onTheaterAssetUpdated() {
    if (_theaterCleaned || !state.open) return;
    if (isBattleOverlayActive()) {
      state.dirtyDuringBattle = true;
      return;
    }
    renderStoryAndStage(true);
    if (state.inspectChar) renderCharCard();
  }
  if (P && typeof P.addEventListener === 'function') {
    P.addEventListener('resize', onViewportChange, { passive: true });
    P.addEventListener('popstate', onTheaterPopState);
    P.addEventListener('nj:battle-active', onBattleActiveEvent);
    P.addEventListener('nj:battle-overlay-changed', onBattleActiveEvent);
    P.addEventListener('nj:battle-modal-changed', onBattleModalChanged);
    P.addEventListener('nj:diff-base-updated', onTheaterAssetUpdated);
    P.addEventListener('nj:npc-avatar-updated', onTheaterAssetUpdated);
  }
  if (window !== P && typeof window.addEventListener === 'function') {
    window.addEventListener('nj:diff-base-updated', onTheaterAssetUpdated);
    window.addEventListener('nj:npc-avatar-updated', onTheaterAssetUpdated);
  }
  let _theaterCleaned = false;
  let _unsubHostBattleBus = null;
  let _unsubHostModalBus = null;
  function bindTheaterHostEvents(host) {
    if (_theaterCleaned || !host || !host.events || typeof host.events.on !== 'function') return;
    try { if (typeof _unsubHostBattleBus === 'function') _unsubHostBattleBus(); } catch (_) {}
    try { if (typeof _unsubHostModalBus === 'function') _unsubHostModalBus(); } catch (_) {}
    try {
      _unsubHostBattleBus = host.events.on('battle:active', onBattleActiveEvent);
      _unsubHostModalBus = host.events.on('battle:modal-changed', onBattleModalChanged);
    } catch (_) {}
  }
  try {
    if (P && P.ChordHost && typeof P.ChordHost.use === 'function') {
      P.ChordHost.use(bindTheaterHostEvents);
    } else if (P && P.ChordHost) {
      bindTheaterHostEvents(P.ChordHost);
    }
  } catch (_) {}
  if (P && P.visualViewport && typeof P.visualViewport.addEventListener === 'function') {
    P.visualViewport.addEventListener('resize', syncTheaterViewport, { passive: true });
    P.visualViewport.addEventListener('scroll', syncTheaterViewport, { passive: true });
  }
  function onTheaterChatChanged() {
    if (_theaterCleaned) return;
    if (state.open) closeTheater();
    state.currentIndex = -1;
    state.currentCast = [];
    state.vnBeats = [];
    state.vnBeatIndex = 0;
    state.thinkingText = '';
    if (!isOwnCard() && typeof P.__njTheaterCleanup === 'function') {
      P.__njTheaterCleanup();
      return;
    }
    syncCardOwnership();
  }
  function onTheaterPageHide() {
    if (typeof P.__njTheaterCleanup === 'function') P.__njTheaterCleanup();
  }
  let _unsubTheaterChatChanged = null;
  const _theaterChatEvName = (typeof tavern_events !== 'undefined' && tavern_events && tavern_events.CHAT_CHANGED)
    || (P && P.tavern_events && P.tavern_events.CHAT_CHANGED)
    || 'chat_id_changed';
  try {
    const onFn = (typeof eventOn === 'function') ? eventOn : (P && P.eventOn);
    if (typeof onFn === 'function' && _theaterChatEvName) {
      _unsubTheaterChatChanged = onFn(_theaterChatEvName, onTheaterChatChanged);
    }
  } catch (_) {}
  if (P && typeof P.addEventListener === 'function') {
    P.addEventListener('pagehide', onTheaterPageHide);
    P.addEventListener('beforeunload', onTheaterPageHide);
  }
  try {
    if (window && window !== P && typeof window.addEventListener === 'function') {
      window.addEventListener('pagehide', onTheaterPageHide);
      window.addEventListener('beforeunload', onTheaterPageHide);
    }
  } catch (_) {}
  state.cardCheckTimer = P.setInterval(syncCardOwnership, 2500);

  P.NoahTheater = {
    version: THEATER_VERSION,
    open: openTheater,
    close: closeTheater,
    toggle: toggleTheater,
    setMode,
    setProseStyle: (ps) => {
      if (ps === 'cinema' || ps === 'novel' || ps === 'plain') {
        state.prefs.proseStyle = ps;
        savePrefs(state.prefs);
        applyPrefsToOverlay();
        renderStoryAndStage(true);
      }
    },
    setNoArtMode,
    openTour,
    closeTour,
    setOnlyDialogue: (on) => {
      state.prefs.onlyDialogue = Boolean(on);
      savePrefs(state.prefs);
      applyPrefsToOverlay();
    },
    inspectSprite: openCharCard,
    closeSpriteCard: closeCharCard,
    previewMood: previewCharMood,
    spawnDeltaFloat,
    triggerTagChoreo,
    setDirectorChips: (arr) => {
      if (Array.isArray(arr) && arr.length) {
        state.directorChips = arr.map(x => String(x || '').trim()).filter(Boolean).slice(0, 16);
        saveDirectorChips(state.directorChips);
        renderDirectorBar();
      }
    },
    startMovieReplay,
    toggleMovieReplayPause,
    stopMovieReplay,
    getCastStats: collectSessionCastStats,
    setVnMode: (on) => {
      state.prefs.vnStepper = Boolean(on);
      state.vnAuto = false;
      state.vnBeatIndex = 0;
      stopVnTimers();
      savePrefs(state.prefs);
      applyPrefsToOverlay();
      renderStoryAndStage(true);
    },
    vnNext: () => vnStep(1),
    vnPrev: () => vnStep(-1),
    vnToggleAuto: () => handleAction('vn-auto'),
    openArchive: (tab) => {
      if (!state.open) openTheater();
      if (tab === 'history' || tab === 'gallery' || tab === 'bookmarks' || tab === 'battles') state.archiveTab = tab;
      state.historyOpen = true;
      const hm = overlayEl && overlayEl.querySelector('.njt-history-modal');
      if (hm) hm.hidden = false;
      renderArchiveModal();
    },
    toggleBookmark: (idx) => {
      const added = toggleFloorBookmark(null, idx);
      renderStoryAndStage(true);
      return added;
    },
    getBookmarks: () => getSessionBookmarks(),
    getGallery: () => collectSessionGallery(),
    getBattleChronicles: () => readBattleChronicles(),
    pushNotify: pushPipNotify,
    playBattleCutin,
    openPoster: openPosterModal,
    exportMemoir: exportOfflineMemoirHtml,
    triggerStageFx,
    showIntertitle,
    refresh: () => renderStoryAndStage(true),
    getPrefs: () => Object.assign({}, state.prefs),
    getState: () => ({
      version: THEATER_VERSION,
      open: state.open,
      mode: state.prefs.mode,
      noArtMode: Boolean(state.prefs.noArtMode),
      tourOpen: Boolean(state.tourOpen),
      proseStyle: state.prefs.proseStyle || 'cinema',
      onlyDialogue: Boolean(state.prefs.onlyDialogue),
      directorBarOpen: Boolean(state.prefs.directorBarOpen),
      vnStepper: Boolean(state.prefs.vnStepper),
      vnBeatIndex: state.vnBeatIndex,
      vnBeatTotal: state.vnBeats.length,
      vnAuto: state.vnAuto,
      movieReplay: state.movieReplay,
      movieReplayPaused: state.movieReplayPaused,
      inspectChar: state.inspectChar,
      thinkingLen: (state.thinkingText || '').length,
      archiveTab: state.archiveTab,
      currentIndex: state.currentIndex,
      cast: state.currentCast.slice(),
      fxProfileKind: state.fxProfileKind
    })
  };

  P.__njTheaterCleanup = function cleanup() {
    if (_theaterCleaned) return;
    _theaterCleaned = true;
    closeTheater({ skipHistoryBack: true });
    disconnectTopbarObserver();
    try { _captureTarget.removeEventListener('keydown', onKeyDownCapture, true); } catch (_) {}
    try { doc.removeEventListener('keydown', onKeyDown); } catch (_) {}
    try { doc.removeEventListener('fullscreenchange', onFullscreenChange); } catch (_) {}
    try { doc.removeEventListener('visibilitychange', onVisibilityChange); } catch (_) {}
    try {
      if (P && typeof P.removeEventListener === 'function') {
        P.removeEventListener('resize', onViewportChange);
        P.removeEventListener('popstate', onTheaterPopState);
        P.removeEventListener('nj:battle-active', onBattleActiveEvent);
        P.removeEventListener('nj:battle-overlay-changed', onBattleActiveEvent);
        P.removeEventListener('nj:battle-modal-changed', onBattleModalChanged);
        P.removeEventListener('nj:diff-base-updated', onTheaterAssetUpdated);
        P.removeEventListener('nj:npc-avatar-updated', onTheaterAssetUpdated);
      }
      if (window !== P && typeof window.removeEventListener === 'function') {
        window.removeEventListener('nj:diff-base-updated', onTheaterAssetUpdated);
        window.removeEventListener('nj:npc-avatar-updated', onTheaterAssetUpdated);
      }
    } catch (_) {}
    try { if (typeof _unsubHostBattleBus === 'function') { _unsubHostBattleBus(); _unsubHostBattleBus = null; } } catch (_) {}
    try { if (typeof _unsubHostModalBus === 'function') { _unsubHostModalBus(); _unsubHostModalBus = null; } } catch (_) {}
    try {
      if (_unsubTheaterChatChanged && typeof _unsubTheaterChatChanged.stop === 'function') {
        _unsubTheaterChatChanged.stop();
      } else if (_unsubTheaterChatChanged && typeof _unsubTheaterChatChanged === 'function') {
        _unsubTheaterChatChanged();
      } else if (_theaterChatEvName) {
        const offFn = (typeof eventRemoveListener === 'function') ? eventRemoveListener
          : (P.eventRemoveListener || (P.TavernHelper && P.TavernHelper.eventRemoveListener)
            || (typeof eventOff === 'function' ? eventOff : (P.eventOff || (P.TavernHelper && P.TavernHelper.eventOff))));
        if (typeof offFn === 'function') offFn(_theaterChatEvName, onTheaterChatChanged);
      }
      _unsubTheaterChatChanged = null;
    } catch (_) {}
    try {
      if (P && typeof P.removeEventListener === 'function') {
        P.removeEventListener('pagehide', onTheaterPageHide);
        P.removeEventListener('beforeunload', onTheaterPageHide);
      }
    } catch (_) {}
    try {
      if (window && window !== P && typeof window.removeEventListener === 'function') {
        window.removeEventListener('pagehide', onTheaterPageHide);
        window.removeEventListener('beforeunload', onTheaterPageHide);
      }
    } catch (_) {}
    try {
      if (P && P.visualViewport && typeof P.visualViewport.removeEventListener === 'function') {
        P.visualViewport.removeEventListener('resize', syncTheaterViewport);
        P.visualViewport.removeEventListener('scroll', syncTheaterViewport);
      }
    } catch (_) {}
    if (state.cardCheckTimer) {
      try { P.clearInterval(state.cardCheckTimer); } catch (_) {}
      state.cardCheckTimer = null;
    }
    removeElById(FAB_ID);
    removeElById(OVERLAY_ID);
    removeElById(LB_ID);
    try { if (P && P.__njTheaterAudioCtx) { P.__njTheaterAudioCtx.close().catch(() => {}); P.__njTheaterAudioCtx = null; } } catch (_) {}
    removeElById('njt-battle-cutin-curtain');
    removeElById(STYLE_ID);
    try { if (P && P.NoahTheater && P.NoahTheater.open === openTheater) { P.NoahTheater = null; delete P.NoahTheater; } } catch (_) {}
    try { if (P && P.__njTheaterCleanup === cleanup) { P.__njTheaterCleanup = null; delete P.__njTheaterCleanup; } } catch (_) {}
  };
})();
