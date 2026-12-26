// @chord-script name="全局氛围音乐 · 留声机" order=35 enabled=true info="全局非战斗日常氛围音乐底座（留声机）：支持本地多文件导入(IndexedDB持久化)、外链直连、作者云端清单(东方/魔圆等)零改包热扩、三首内置无外链氛围合成曲、十区规则绑定，战斗/舞台激活自动平滑淡出让位且完全不改动战斗BGM"
(() => {
  'use strict';

  const P = (() => {
    try { if (window.top && window.top.document && window.top.document.body) return window.top; } catch (e) {}
    try { if (window.parent && window.parent.document && window.parent.document.body) return window.parent; } catch (e) {}
    return window;
  })();
  const doc = P.document;
  if (!doc || !doc.documentElement) return;

  // 若重复加载，先彻底清理旧实例（监听、定时器、AudioContext、ObjectURL、DOM）
  try {
    if (typeof P.__njAmbientBgmCleanup === 'function') P.__njAmbientBgmCleanup();
  } catch (e) {}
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

  // =========================================================================
  // 0. 角色卡归属判定（沿用十区换皮单一真相源，切卡自动卸载不串卡）
  // =========================================================================
  const DEFAULT_CARD_NAMES = ['诺亚和弦', '诺亚世界', '诺亚和弦25D', '极乐霓虹界'];
  function isOwnCard() {
    try {
      if (P.ChordHost && typeof P.ChordHost.isOwnCard === 'function') {
        return !!P.ChordHost.isOwnCard();
      }
      if (typeof P.__njIsCurrentCardOwned === 'function') {
        return !!P.__njIsCurrentCardOwned();
      }
      const st = P.SillyTavern;
      if (!st) return true;
      if (typeof st.getContext !== 'function') return false;
      const ctx = st.getContext();
      if (!ctx || typeof ctx !== 'object') return false;
      const names = [];
      const pushName = v => {
        const s = String(v || '').trim();
        if (s && names.indexOf(s) < 0) names.push(s);
      };
      const pushList = raw => {
        if (Array.isArray(raw)) raw.forEach(pushName);
        else if (typeof raw === 'string') raw.split(/[,，、;；\s]+/).forEach(pushName);
      };
      try {
        const prof = (window.parent && window.parent.ChordProfile && typeof window.parent.ChordProfile === 'object')
          ? window.parent.ChordProfile
          : ((P && P.ChordProfile && typeof P.ChordProfile === 'object')
            ? P.ChordProfile
            : (window.ChordProfile && typeof window.ChordProfile === 'object' ? window.ChordProfile : null));
        if (prof) {
          pushList(prof.allowedCards);
          pushList(prof.cardNames);
          pushName(prof.cardName);
          pushName(prof.name);
        }
      } catch (e) {}
      DEFAULT_CARD_NAMES.forEach(pushName);
      if (names.some(k => k === '*' || k.toLowerCase() === 'all')) return true;
      const cands = [];
      const ch = (Array.isArray(ctx.characters) && ctx.characterId != null) ? ctx.characters[ctx.characterId] : null;
      if (ch && ch.name) cands.push(String(ch.name));
      if (ch && ch.avatar) cands.push(String(ch.avatar).replace(/\.[^.]+$/, ''));
      if (ctx.name2) cands.push(String(ctx.name2));
      if (!cands.length) return false;
      return cands.some(c => names.some(k => c === k || c.indexOf(k) >= 0));
    } catch (e) {
      return false;
    }
  }
  if (!isOwnCard()) return;

  // =========================================================================
  // 1. 常量、工具函数与持久化配置
  // =========================================================================
  const STORAGE_CFG_KEY = 'nj_ambient_bgm_cfg_v1';
  const STORAGE_URLS_KEY = 'nj_ambient_bgm_urls_v1';
  const STORAGE_BASE_OVERRIDE_KEY = 'nj_ambient_bgm_base';
  const STORAGE_EXECUTION_KEY = 'nj_execution_bgm_v1';
  const _extCdnCfg = (P && P.__NOAH_ASSET_CDN_CONFIG__) || (typeof globalThis !== 'undefined' && globalThis.__NOAH_ASSET_CDN_CONFIG__) || null;
  const DEFAULT_CLOUD_BASE = (_extCdnCfg && typeof _extCdnCfg.bgmBaseUrl === 'string' && _extCdnCfg.bgmBaseUrl.trim())
    ? _extCdnCfg.bgmBaseUrl.trim().replace(/\/?$/, '/')
    : 'https://solfachord-tiles.hufxvg506.workers.dev/bgm/';
  const _characterThemes = new Map();
  const IDB_NAME = 'nj_ambient_bgm_db';
  const IDB_VERSION = 1;
  const IDB_STORE = 'tracks';

  const STYLE_ID = 'nj-ambient-bgm-css';
  const PILL_ID = 'nj-bgm-pill';
  const MODAL_ID = 'nj-bgm-modal';
  const PHONE_ROOT_ID = 'nj-bgm-phone-root';
  const FILE_INPUT_ID = 'nj-bgm-file-input';

  const ALLOWED_EXT_RE = /\.(mp3|ogg|oga|wav|m4a|flac|webm|aac|opus)$/i;

  const DEFAULT_DISTRICT_OPTIONS = [
    '', '千夏学园', '琉璃绘本庭', '高天神原', '极乐霓虹界', '岁时画境',
    '黄金蜃楼', '白银迷宫', '残页黑森林', '绯月魔宴',
    '沧溟珊瑚', '地心琥珀', '巨神汤屋'
  ];

  function getDistrictOptions(extraDistrict) {
    const out = [''];
    const push = (v) => {
      const s = String(v || '').trim();
      if (s && out.indexOf(s) < 0) out.push(s);
    };
    let loaded = false;
    try {
      const prof = (window.parent && window.parent.ChordProfile && typeof window.parent.ChordProfile === 'object')
        ? window.parent.ChordProfile
        : ((P && P.ChordProfile && typeof P.ChordProfile === 'object')
          ? P.ChordProfile
          : (window.ChordProfile && typeof window.ChordProfile === 'object' ? window.ChordProfile : null));
      if (prof) {
        const raw = Array.isArray(prof.activeZones) && prof.activeZones.length
          ? prof.activeZones
          : (Array.isArray(prof.districts) && prof.districts.length
            ? prof.districts
            : (Array.isArray(prof.zones) && prof.zones.length ? prof.zones : null));
        if (raw) {
          raw.forEach(item => {
            if (typeof item === 'string') push(item);
            else if (item && typeof item === 'object') push(item.name || item.title || item.label || item.district || '');
          });
          if (out.length > 1) loaded = true;
        }
      }
    } catch (e) {}
    if (!loaded) DEFAULT_DISTRICT_OPTIONS.forEach(push);
    if (extraDistrict) push(extraDistrict);
    return out;
  }

  const MODE_LABELS = {
    list: '列表循环',
    shuffle: '随机漫游',
    single: '单曲循环',
    district: '随区切歌',
    mood: '随情切歌'
  };
  const MODE_ORDER = ['list', 'shuffle', 'single', 'district', 'mood'];

  // 双层程序化环境音预设（零外链下载，Web Audio 现场合成）
  const AMBIENCE_PROFILES = {
    shrine:   { label: '神社风铃', noise: 'pink',  filterType: 'bandpass', freq: 520,  q: 1.1, gain: 0.14, lfoHz: 0.11, lfoDepth: 140, accent: 'chime',   accentMs: 4200 },
    campus:   { label: '学园午后', noise: 'pink',  filterType: 'lowpass',  freq: 920,  q: 0.7, gain: 0.10, lfoHz: 0.08, lfoDepth: 110, accent: 'sparkle', accentMs: 5200 },
    forest:   { label: '幽林轻风', noise: 'pink',  filterType: 'bandpass', freq: 440,  q: 1.3, gain: 0.16, lfoHz: 0.14, lfoDepth: 180, accent: 'cricket', accentMs: 2800 },
    neon:     { label: '霓虹细雨', noise: 'pink',  filterType: 'lowpass',  freq: 1450, q: 0.8, gain: 0.15, lfoHz: 0.18, lfoDepth: 220, accent: 'hum',     accentMs: 3600 },
    ocean:    { label: '沧溟潮汐', noise: 'brown', filterType: 'lowpass',  freq: 520,  q: 0.7, gain: 0.22, lfoHz: 0.09, lfoDepth: 260, accent: 'drip',    accentMs: 4800 },
    cavern:   { label: '回声深窟', noise: 'brown', filterType: 'lowpass',  freq: 320,  q: 1.2, gain: 0.17, lfoHz: 0.06, lfoDepth: 90,  accent: 'drip',    accentMs: 3400 },
    nocturne: { label: '绯夜虫鸣', noise: 'pink',  filterType: 'bandpass', freq: 390,  q: 1.4, gain: 0.12, lfoHz: 0.12, lfoDepth: 120, accent: 'cricket', accentMs: 2200 },
    bamboo:   { label: '竹林沙沙', noise: 'pink',  filterType: 'bandpass', freq: 780,  q: 1.5, gain: 0.14, lfoHz: 0.16, lfoDepth: 210, accent: 'chime',   accentMs: 4600 },
    onsen:    { label: '汤屋水汽', noise: 'brown', filterType: 'lowpass',  freq: 680,  q: 0.8, gain: 0.18, lfoHz: 0.13, lfoDepth: 140, accent: 'bubble',  accentMs: 2900 },
    desert:   { label: '荒漠长风', noise: 'pink',  filterType: 'bandpass', freq: 340,  q: 1.8, gain: 0.16, lfoHz: 0.07, lfoDepth: 160, accent: 'none',    accentMs: 6000 },
    amber:    { label: '地心低鸣', noise: 'brown', filterType: 'lowpass',  freq: 240,  q: 1.0, gain: 0.20, lfoHz: 0.05, lfoDepth: 75,  accent: 'hum',     accentMs: 4400 },
    storybook:{ label: '琉璃绘本', noise: 'pink',  filterType: 'lowpass',  freq: 1080, q: 0.75, gain: 0.11, lfoHz: 0.09, lfoDepth: 120, accent: 'sparkle', accentMs: 4400 },
    room:     { label: '温暖书斋', noise: 'brown', filterType: 'lowpass',  freq: 420,  q: 0.7, gain: 0.10, lfoHz: 0.06, lfoDepth: 60,  accent: 'none',    accentMs: 6000 }
  };

  const DEFAULT_DISTRICT_AMBIENCE = {
    '千夏学园': 'campus',
    '琉璃绘本庭': 'storybook',
    '高天神原': 'shrine',
    '极乐霓虹界': 'neon',
    '岁时画境': 'bamboo',
    '黄金蜃楼': 'desert',
    '白银迷宫': 'cavern',
    '残页黑森林': 'forest',
    '绯月魔宴': 'nocturne',
    '沧溟珊瑚': 'ocean',
    '地心琥珀': 'amber',
    '巨神汤屋': 'onsen'
  };

  const DEFAULT_MOOD_RULES = [
    { mood: '悬疑', keywords: ['诡异', '阴影', '阴谋', '黑影', '低语', '寒意', '谜团', '失踪', '秘境', '血迹', '警告', '危机', '窥视', '寂静', '诡谲'], tags: ['幽暗', '秘境', '黑森林', '迷宫', '地灵殿', '暗'], playlists: ['touhou_battle'], priority: 35 },
    { mood: '悲壮', keywords: ['牺牲', '告别', '诀别', '泪', '破碎', '终章', '宿命', '陨落', '挽歌', '独白', '遗言', '悲伤', '沉重', '代价'], tags: ['史诗', '夜', '星光', '梦境', '绯月'], playlists: ['touhou'], priority: 30 },
    { mood: '祭典', keywords: ['祭典', '烟火', '庆典', '热闹', '狂欢', '干杯', '欢笑', '游行', '舞会', '夏日祭', '神社祭', '灯火'], tags: ['轻快', '学园', '祭典', '霓虹', '红魔'], playlists: ['touhou'], priority: 25 },
    { mood: '亲密', keywords: ['心跳', '脸红', '拥抱', '轻声', '温柔', '依偎', '牵手', '耳语', '亲吻', '悸动', '贴近', '微醺', '独处', '暖意'], tags: ['日常', '温柔', '书斋', '钢琴', '和风', '汤屋'], playlists: ['touhou', 'builtin'], priority: 20 },
    { mood: '日常', keywords: ['日常', '午后', '早安', '散步', '茶', '教室', '街角', '咖啡', '闲聊', '阳光', '平静', '书桌'], tags: ['日常', '轻音乐', '钢琴', '和风', '学园'], playlists: ['touhou', 'builtin'], priority: 10 }
  ];

  function clamp(v, lo, hi) {
    const n = Number(v);
    if (!Number.isFinite(n)) return lo;
    return Math.max(lo, Math.min(hi, n));
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, ch => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[ch]));
  }

  function uid(prefix) {
    return String(prefix || 'trk') + '_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8);
  }

  function fmtTime(sec) {
    const s = Math.max(0, Math.floor(Number(sec) || 0));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return m + ':' + (r < 10 ? '0' + r : String(r));
  }

  function fmtBytes(bytes) {
    const n = Math.max(0, Number(bytes) || 0);
    if (n < 1024) return n + ' B';
    if (n < 1024 * 1024) return (n / 1024).toFixed(1) + ' KB';
    return (n / (1024 * 1024)).toFixed(2) + ' MB';
  }

  function normalizeBaseUrl(raw) {
    const s = String(raw || '').trim();
    if (!s) return '';
    return s.endsWith('/') ? s : (s + '/');
  }

  function isSafeAudioUrl(raw) {
    const s = String(raw || '').trim();
    if (!s) return false;
    if (/^(https?:|blob:|\/|\.\/|\.\.\/)/i.test(s)) return true;
    return false;
  }

  function stripExt(name) {
    return String(name || '').replace(/\.[^.\/\\]+$/, '').trim() || '未命名曲目';
  }

  function readStorageJson(key, fallback) {
    try {
      if (!P.localStorage) return fallback;
      const raw = P.localStorage.getItem(key);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return (parsed && typeof parsed === 'object') ? parsed : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function writeStorageJson(key, val) {
    try {
      if (P.localStorage) P.localStorage.setItem(key, JSON.stringify(val));
    } catch (e) {}
  }

  function defaultConfig() {
    return {
      enabled: true,
      wantPlay: false,
      volume: 35,
      muted: false,
      mode: 'list',
      activeTrackId: '',
      showPill: true,
      pauseOnHidden: true,
      audioBaseUrl: '',
      cloudManifestEnabled: true,
      ambienceEnabled: false,
      ambienceVolume: 36,
      ambienceProfile: 'auto',
      moodAutoRoute: true,
      battleBgmMode: 'auto',
      disabledTrackIds: {},
      trackDistrictOverrides: {},
      pillPos: null
    };
  }

  function loadConfig() {
    const base = defaultConfig();
    const saved = readStorageJson(STORAGE_CFG_KEY, null);
    if (!saved || typeof saved !== 'object') return base;
    const merged = Object.assign(base, saved);
    merged.volume = Math.round(clamp(merged.volume, 0, 100));
    merged.muted = !!merged.muted;
    merged.enabled = merged.enabled !== false;
    merged.wantPlay = !!merged.wantPlay;
    merged.showPill = merged.showPill !== false;
    merged.pauseOnHidden = merged.pauseOnHidden !== false;
    merged.cloudManifestEnabled = merged.cloudManifestEnabled !== false;
    merged.ambienceEnabled = !!merged.ambienceEnabled;
    merged.ambienceVolume = Math.round(clamp(merged.ambienceVolume != null ? merged.ambienceVolume : 36, 0, 100));
    merged.ambienceProfile = (merged.ambienceProfile && (merged.ambienceProfile === 'auto' || AMBIENCE_PROFILES[merged.ambienceProfile]))
      ? merged.ambienceProfile : 'auto';
    merged.moodAutoRoute = merged.moodAutoRoute !== false;
    if (['auto', 'off', 'normal', 'elite', 'boss', 'final', 'stage'].indexOf(merged.battleBgmMode) < 0) merged.battleBgmMode = 'auto';
    if (MODE_ORDER.indexOf(merged.mode) < 0) merged.mode = 'list';
    if (!merged.disabledTrackIds || typeof merged.disabledTrackIds !== 'object') merged.disabledTrackIds = {};
    if (!merged.trackDistrictOverrides || typeof merged.trackDistrictOverrides !== 'object') merged.trackDistrictOverrides = {};
    return merged;
  }

  function saveConfig() {
    writeStorageJson(STORAGE_CFG_KEY, cfg);
  }

  function getEffectiveBaseUrl() {
    if (cfg.audioBaseUrl && cfg.audioBaseUrl.trim()) {
      return normalizeBaseUrl(cfg.audioBaseUrl);
    }
    try {
      const ov = P.localStorage && P.localStorage.getItem(STORAGE_BASE_OVERRIDE_KEY);
      if (ov && ov.trim()) return normalizeBaseUrl(ov);
    } catch (e) {}
    return DEFAULT_CLOUD_BASE;
  }

  function isDarkTheme() {
    try {
      const sh = doc.getElementById('nj-phone-shell');
      if (sh && sh.getAttribute('data-theme') === 'dark') return true;
      if (sh && sh.getAttribute('data-theme') === 'light') return false;
      const bodyBg = P.getComputedStyle ? P.getComputedStyle(doc.body).backgroundColor : '';
      const m = String(bodyBg).match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
      if (m) {
        const lum = (0.299 * Number(m[1]) + 0.587 * Number(m[2]) + 0.114 * Number(m[3]));
        return lum < 128;
      }
    } catch (e) {}
    return true;
  }

  function readCurrentDistrict() {
    try {
      const host = P.ChordHost;
      if (host && host.bridge && typeof host.bridge.getContext === 'function') {
        const ctx = host.bridge.getContext();
        if (ctx && ctx.district) return String(ctx.district).trim();
      }
      if (host && host.mvu && typeof host.mvu.getStat === 'function') {
        const sd = host.mvu.getStat();
        const w = sd && sd['世界'];
        if (w && w['当前大区'] != null) {
          const v = Array.isArray(w['当前大区']) ? w['当前大区'][0] : w['当前大区'];
          if (v) return String(v).trim();
        }
      }
    } catch (e) {}
    return '';
  }

  function readWorldWeatherAndTime() {
    const out = { weather: '', timeOfDay: '', raw: '' };
    try {
      const host = P.ChordHost;
      const sd = host && host.mvu && typeof host.mvu.getStat === 'function' ? host.mvu.getStat() : null;
      const w = sd && sd['世界'];
      if (w && typeof w === 'object') {
        const pick = (k) => {
          const v = w[k];
          if (v == null) return '';
          return String(Array.isArray(v) ? v[0] : v).trim();
        };
        out.weather = pick('天气') || pick('当前天气') || pick('气候') || '';
        out.timeOfDay = pick('时段') || pick('时间') || pick('昼夜') || pick('当前时间') || '';
        out.raw = [out.weather, out.timeOfDay].filter(Boolean).join(' ');
      }
    } catch (e) {}
    return out;
  }

  function readRecentNarrativeText() {
    const parts = [];
    try {
      const host = P.ChordHost;
      const sd = host && host.mvu && typeof host.mvu.getStat === 'function' ? host.mvu.getStat() : null;
      const w = sd && sd['世界'];
      if (w && typeof w === 'object') {
        ['氛围', '当前氛围', '剧情状态', '事件', '当前事件', '天气', '时段'].forEach(k => {
          const v = w[k];
          if (v != null) parts.push(String(Array.isArray(v) ? v[0] : v));
        });
      }
    } catch (e) {}
    try {
      const st = P.SillyTavern && typeof P.SillyTavern.getContext === 'function' ? P.SillyTavern.getContext() : null;
      const chat = (st && Array.isArray(st.chat)) ? st.chat : (Array.isArray(P.chat) ? P.chat : null);
      if (chat && chat.length) {
        const tail = chat.slice(-2);
        tail.forEach(msg => {
          if (msg && typeof msg.mes === 'string') parts.push(msg.mes.slice(-600));
        });
      }
    } catch (e) {}
    return parts.join('\n');
  }

  // =========================================================================
  // 2. IndexedDB 本地曲库持久化层（支持多文件大体积音频 blob，跨刷新保留）
  // =========================================================================
  let _idbPromise = null;
  let _idbDb = null;
  let _idbAvailable = true;
  const _memoryBlobFallback = new Map();

  function openIdb() {
    if (_cleaned) return Promise.resolve(null);
    if (_idbDb) return Promise.resolve(_idbDb);
    if (_idbPromise) return _idbPromise;
    _idbPromise = new Promise((resolve) => {
      try {
        const factory = P.indexedDB || window.indexedDB;
        if (!factory) {
          _idbAvailable = false;
          resolve(null);
          return;
        }
        const req = factory.open(IDB_NAME, IDB_VERSION);
        req.onupgradeneeded = (ev) => {
          const db = ev.target.result;
          if (!db.objectStoreNames.contains(IDB_STORE)) {
            db.createObjectStore(IDB_STORE, { keyPath: 'id' });
          }
        };
        req.onsuccess = () => {
          const db = req.result;
          if (_cleaned) {
            try { db.close(); } catch (e) {}
            resolve(null);
            return;
          }
          _idbDb = db;
          try {
            db.onversionchange = () => {
              try { db.close(); } catch (e) {}
              if (_idbDb === db) _idbDb = null;
              _idbPromise = null;
            };
          } catch (e) {}
          resolve(db);
        };
        req.onerror = () => {
          _idbAvailable = false;
          resolve(null);
        };
      } catch (e) {
        _idbAvailable = false;
        resolve(null);
      }
    });
    return _idbPromise;
  }

  async function idbGetAllMeta() {
    const db = await openIdb();
    if (!db) {
      return Array.from(_memoryBlobFallback.values()).map(r => Object.assign({}, r, { blob: undefined }));
    }
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(IDB_STORE, 'readonly');
        const store = tx.objectStore(IDB_STORE);
        const req = store.getAll();
        req.onsuccess = () => {
          const rows = Array.isArray(req.result) ? req.result : [];
          resolve(rows.map(r => ({
            id: r.id,
            title: r.title,
            artist: r.artist || '本地导入',
            district: r.district || '',
            playlist: r.playlist || 'local',
            tags: Array.isArray(r.tags) ? r.tags : ['本地导入'],
            mime: r.mime || 'audio/mpeg',
            size: Number(r.size) || (r.blob && r.blob.size) || 0,
            fileName: r.fileName || '',
            addedAt: Number(r.addedAt) || 0,
            order: Number(r.order) || 0
          })));
        };
        req.onerror = () => resolve([]);
      } catch (e) {
        resolve([]);
      }
    });
  }

  async function idbGetBlob(id) {
    if (_memoryBlobFallback.has(id)) {
      const rec = _memoryBlobFallback.get(id);
      return rec ? rec.blob : null;
    }
    const db = await openIdb();
    if (!db) return null;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(IDB_STORE, 'readonly');
        const req = tx.objectStore(IDB_STORE).get(id);
        req.onsuccess = () => resolve(req.result && req.result.blob ? req.result.blob : null);
        req.onerror = () => resolve(null);
      } catch (e) {
        resolve(null);
      }
    });
  }

  async function idbPutRecord(rec) {
    const db = await openIdb();
    if (!db) {
      _memoryBlobFallback.set(rec.id, rec);
      return true;
    }
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(IDB_STORE, 'readwrite');
        tx.objectStore(IDB_STORE).put(rec);
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => {
          _memoryBlobFallback.set(rec.id, rec);
          resolve(false);
        };
      } catch (e) {
        _memoryBlobFallback.set(rec.id, rec);
        resolve(false);
      }
    });
  }

  async function idbUpdateMeta(id, patch) {
    const db = await openIdb();
    if (!db) {
      const old = _memoryBlobFallback.get(id);
      if (old) _memoryBlobFallback.set(id, Object.assign({}, old, patch));
      return !!old;
    }
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(IDB_STORE, 'readwrite');
        const store = tx.objectStore(IDB_STORE);
        const getReq = store.get(id);
        getReq.onsuccess = () => {
          const row = getReq.result;
          if (!row) { resolve(false); return; }
          Object.assign(row, patch);
          store.put(row);
        };
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => resolve(false);
      } catch (e) {
        resolve(false);
      }
    });
  }

  async function idbDeleteRecord(id) {
    _memoryBlobFallback.delete(id);
    const db = await openIdb();
    if (!db) return true;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(IDB_STORE, 'readwrite');
        tx.objectStore(IDB_STORE).delete(id);
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => resolve(false);
      } catch (e) {
        resolve(false);
      }
    });
  }

  async function idbClearAll() {
    _memoryBlobFallback.clear();
    const db = await openIdb();
    if (!db) return true;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(IDB_STORE, 'readwrite');
        tx.objectStore(IDB_STORE).clear();
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => resolve(false);
      } catch (e) {
        resolve(false);
      }
    });
  }

  // =========================================================================
  // 3. 开放曲库、歌单、大区规则、情绪路由与环境音预设注册表
  // =========================================================================
  const cfg = loadConfig();
  const _tracks = new Map();          // id -> TrackSpec
  const _playlists = new Map();       // id -> { id, title, order, desc }
  const _districtRules = new Map();   // key -> { key, match, trackIds, tags, playlists, priority }
  const _moodRules = new Map();       // mood -> { mood, keywords, tags, playlists, trackIds, priority }
  const _ambiencePresets = new Map(); // district -> profileKey
  const _listeners = new Map();       // eventName -> Set<fn>

  DEFAULT_MOOD_RULES.forEach(r => {
    _moodRules.set(r.mood, {
      mood: r.mood,
      keywords: r.keywords.slice(),
      tags: r.tags.slice(),
      playlists: r.playlists.slice(),
      trackIds: [],
      priority: r.priority
    });
  });
  Object.keys(DEFAULT_DISTRICT_AMBIENCE).forEach(d => {
    _ambiencePresets.set(d, DEFAULT_DISTRICT_AMBIENCE[d]);
  });

  function readStoredExecutionTrack() {
    const saved = readStorageJson(STORAGE_EXECUTION_KEY, null);
    if (!saved || typeof saved !== 'object' || !saved.url || !isSafeAudioUrl(saved.url)) return null;
    return {
      id: String(saved.id || '').trim(),
      title: String(saved.title || '自定义处刑曲').trim(),
      url: String(saved.url).trim(),
      sourceTag: String(saved.sourceTag || '处刑曲').trim()
    };
  }

  const _initExec = readStoredExecutionTrack();

  const state = {
    playing: false,
    pausedByDuck: false,
    loading: false,
    currentTrackId: cfg.activeTrackId || '',
    currentTime: 0,
    duration: 0,
    lastError: '',
    statusNotice: '',
    cloudStatus: 'idle', // idle | loading | ready | empty | offline
    cloudTrackCount: 0,
    localStorageBytes: 0,
    localTrackCount: 0,
    drawerOpen: false,
    activeTab: 'tracks',     // tracks | import | settings
    activePlaylist: 'all',
    confirmClearLocal: false,
    editingTrackId: '',
    pendingGestureResume: false,
    // v2: 处刑曲 / 双层环境音 / 叙事情绪与骤停留白状态
    executionTrackId: _initExec ? _initExec.id : '',
    ambienceRunning: false,
    ambienceActiveProfile: 'room',
    ambienceWeatherOverlay: '',
    currentMood: '日常',
    silenceActive: false
  };

  const _duckTokens = new Map(); // token -> reason
  let _cleaned = false;
  let _uiSyncScheduled = false;
  let _consecutiveErrors = 0;

  function emit(evName, payload) {
    const set = _listeners.get(evName);
    if (!set || !set.size) return;
    set.forEach(fn => {
      try { fn(payload); } catch (e) {}
    });
  }

  function on(evName, fn) {
    if (!evName || typeof fn !== 'function') return () => {};
    let set = _listeners.get(evName);
    if (!set) { set = new Set(); _listeners.set(evName, set); }
    set.add(fn);
    return () => { try { set.delete(fn); } catch (e) {} };
  }

  function off(evName, fn) {
    const set = _listeners.get(evName);
    if (set) set.delete(fn);
  }

  function registerPlaylist(id, spec) {
    const pid = String(id || '').trim();
    if (!pid) return false;
    const s = (spec && typeof spec === 'object') ? spec : {};
    _playlists.set(pid, {
      id: pid,
      title: String(s.title || pid),
      order: Number.isFinite(Number(s.order)) ? Number(s.order) : 50,
      desc: String(s.desc || '')
    });
    emit('tracks', { reason: 'playlist' });
    return true;
  }

  function unregisterPlaylist(id) {
    const ok = _playlists.delete(String(id || '').trim());
    if (ok) emit('tracks', { reason: 'playlist' });
    return ok;
  }

  function registerDistrictRule(key, rule) {
    const rk = String(key || '').trim();
    if (!rk || !rule || typeof rule !== 'object') return false;
    _districtRules.set(rk, {
      key: rk,
      match: rule.match || rk,
      trackIds: Array.isArray(rule.trackIds) ? rule.trackIds.map(String) : [],
      tags: Array.isArray(rule.tags) ? rule.tags.map(String) : [],
      playlists: Array.isArray(rule.playlists) ? rule.playlists.map(String) : [],
      priority: Number.isFinite(Number(rule.priority)) ? Number(rule.priority) : 10
    });
    return true;
  }

  function unregisterDistrictRule(key) {
    return _districtRules.delete(String(key || '').trim());
  }

  function normalizeTrackSpec(spec) {
    if (!spec || typeof spec !== 'object') return null;
    const id = String(spec.id || '').trim();
    if (!id) return null;
    const kind = String(spec.kind || (spec.synthPreset ? 'builtin_synth' : (spec.url || spec.file ? 'url' : 'builtin_synth')));
    return {
      id,
      kind,
      title: String(spec.title || id).trim(),
      artist: String(spec.artist || (kind === 'local' ? '本地导入' : (kind === 'builtin_synth' ? '诺亚和弦 · 内置氛围' : '自定义'))).trim(),
      sourceTag: String(spec.sourceTag || (kind === 'local' ? '本地' : (kind === 'cloud' ? '云端' : (kind === 'url' ? '外链' : '内置')))),
      playlist: String(spec.playlist || (kind === 'local' ? 'local' : (kind === 'cloud' ? 'cloud' : (kind === 'url' ? 'url' : 'builtin')))),
      district: String(spec.district || '').trim(),
      tags: Array.isArray(spec.tags) ? spec.tags.map(t => String(t).trim()).filter(Boolean) : [],
      moods: Array.isArray(spec.moods) ? spec.moods.map(m => String(m).trim()).filter(Boolean) : [],
      url: spec.url ? String(spec.url).trim() : '',
      file: spec.file ? String(spec.file).trim() : '',
      synthPreset: spec.synthPreset ? String(spec.synthPreset).trim() : '',
      gain: clamp(spec.gain != null ? spec.gain : 1.0, 0.1, 2.0),
      size: Number(spec.size) || 0,
      mime: String(spec.mime || ''),
      addedAt: Number(spec.addedAt) || 0,
      order: Number.isFinite(Number(spec.order)) ? Number(spec.order) : 500
    };
  }

  function registerTrack(spec) {
    const tr = normalizeTrackSpec(spec);
    if (!tr) return false;
    _tracks.set(tr.id, tr);
    emit('tracks', { reason: 'register', id: tr.id });
    scheduleUiSync();
    return true;
  }

  function unregisterTrack(id) {
    const key = String(id || '').trim();
    if (!key || !_tracks.has(key)) return false;
    const wasCurrent = state.currentTrackId === key;
    _tracks.delete(key);
    if (wasCurrent) {
      stopPlaybackInternal(true);
      state.currentTrackId = '';
    }
    emit('tracks', { reason: 'unregister', id: key });
    scheduleUiSync();
    return true;
  }

  function getTrackEffectiveDistrict(tr) {
    if (!tr) return '';
    if (Object.prototype.hasOwnProperty.call(cfg.trackDistrictOverrides, tr.id)) {
      return String(cfg.trackDistrictOverrides[tr.id] || '').trim();
    }
    return String(tr.district || '').trim();
  }

  function isTrackEnabled(tr) {
    if (!tr) return false;
    return !cfg.disabledTrackIds[tr.id];
  }

  function listTracks(filter) {
    const f = (filter && typeof filter === 'object') ? filter : {};
    const kindRank = { local: 10, cloud: 20, url: 30, builtin_synth: 40 };
    const arr = Array.from(_tracks.values()).map(tr => Object.assign({}, tr, {
      district: getTrackEffectiveDistrict(tr),
      enabled: isTrackEnabled(tr)
    }));
    arr.sort((a, b) => {
      const ka = kindRank[a.kind] || 50;
      const kb = kindRank[b.kind] || 50;
      if (ka !== kb) return ka - kb;
      if (a.order !== b.order) return a.order - b.order;
      return (a.addedAt || 0) - (b.addedAt || 0);
    });
    return arr.filter(tr => {
      if (f.onlyEnabled && !tr.enabled) return false;
      if (f.playlist && f.playlist !== 'all') {
        if (f.playlist === 'local' && tr.kind !== 'local') return false;
        else if (f.playlist === 'cloud' && tr.kind !== 'cloud') return false;
        else if (f.playlist === 'url' && tr.kind !== 'url') return false;
        else if (f.playlist === 'builtin' && tr.kind !== 'builtin_synth') return false;
        else if (['local', 'cloud', 'url', 'builtin'].indexOf(f.playlist) < 0 && tr.playlist !== f.playlist) return false;
      }
      if (f.kind && tr.kind !== f.kind) return false;
      if (f.district && tr.district.indexOf(f.district) < 0) return false;
      return true;
    });
  }

  // 注册默认歌单分类
  registerPlaylist('all', { title: '全部曲目', order: 1 });
  registerPlaylist('local', { title: '本地导入', order: 10 });
  registerPlaylist('cloud', { title: '云端精选', order: 20 });
  registerPlaylist('url', { title: '外链曲库', order: 30 });
  registerPlaylist('builtin', { title: '内置氛围', order: 90 });

  // 注册 3 首零外链内置 Web Audio 温柔氛围曲（离线/开箱即播）
  registerTrack({
    id: 'builtin_atelier_piano',
    kind: 'builtin_synth',
    synthPreset: 'atelier_piano',
    title: '白昼书斋 · 柔光钢琴',
    artist: '内置氛围 · 日常轻音乐',
    sourceTag: '内置',
    playlist: 'builtin',
    district: '千夏学园',
    tags: ['日常', '钢琴', '学园', '内置'],
    order: 10
  });
  registerTrack({
    id: 'builtin_storybook_celesta',
    kind: 'builtin_synth',
    synthPreset: 'atelier_piano',
    title: '琉璃绘本庭 · 彩窗八音盒',
    artist: '内置氛围 · 童话彩窗轻音',
    sourceTag: '内置',
    playlist: 'builtin',
    district: '琉璃绘本庭',
    tags: ['琉璃', '绘本', '日常', '钢琴', '轻音乐', '内置'],
    order: 15
  });
  registerTrack({
    id: 'builtin_shrine_koto',
    kind: 'builtin_synth',
    synthPreset: 'shrine_koto',
    title: '绯云神社 · 和风古筝',
    artist: '内置氛围 · 东方雅乐风',
    sourceTag: '内置',
    playlist: 'builtin',
    district: '高天神原',
    tags: ['东方', '和风', '神社', '内置'],
    order: 20
  });
  registerTrack({
    id: 'builtin_starlight_pad',
    kind: 'builtin_synth',
    synthPreset: 'starlight_pad',
    title: '星穹长廊 · 午夜弦音',
    artist: '内置氛围 · 夜色冥想风',
    sourceTag: '内置',
    playlist: 'builtin',
    district: '极乐霓虹界',
    tags: ['魔圆', '夜色', '星穹', '霓虹', '内置'],
    order: 30
  });

  // 默认低优先级大区选曲规则（可被作者云端 manifest 或大区脚本以更高 priority 覆盖）
  registerDistrictRule('default_eastern', {
    match: /高天神原|岁时画境|巨神汤屋/,
    tags: ['东方', '和风', '神社', '绯想天', '天狗', '竹取'],
    trackIds: ['builtin_shrine_koto'],
    priority: 1
  });
  registerDistrictRule('default_nocturne', {
    match: /极乐霓虹|白银迷宫|绯月魔宴|残页黑森林/,
    tags: ['魔圆', '夜色', '星穹', '霓虹', '哥特'],
    trackIds: ['builtin_starlight_pad'],
    priority: 1
  });
  registerDistrictRule('default_storybook', {
    match: /琉璃绘本庭|绘本庭/,
    tags: ['琉璃', '绘本', '日常', '钢琴', '轻音乐'],
    trackIds: ['builtin_storybook_celesta', 'builtin_atelier_piano'],
    priority: 2
  });
  registerDistrictRule('default_daylight', {
    match: /千夏学园|沧溟珊瑚|黄金蜃楼|地心琥珀/,
    tags: ['日常', '钢琴', '学园', '轻音乐'],
    trackIds: ['builtin_atelier_piano'],
    priority: 1
  });

  // =========================================================================
  // 4. 运行时让位锁（Ducking / Yield Protocol）
  // =========================================================================
  function detectBattleActiveNow() {
    try {
      if (P.__njBattleOpen) return true;
      if (doc.documentElement && doc.documentElement.dataset && doc.documentElement.dataset.njBattleActive === '1') return true;
      const ov = doc.getElementById('nj-battle-overlay');
      if (ov && ov.classList && ov.classList.contains('open')) return true;
    } catch (e) {}
    return false;
  }

  function isDucked() {
    return _duckTokens.size > 0;
  }

  function getDuckReason() {
    if (!_duckTokens.size) return '';
    if (_duckTokens.has('battle')) return _duckTokens.get('battle') || '战斗进行中，氛围音乐已自动淡出让位';
    const first = _duckTokens.values().next().value;
    return String(first || '其他音频占用中，已自动让位');
  }

  const _duckTimers = new Map();
  const _duckHoldUntil = new Map();
  const DUCK_MIN_HOLD_MS = 300;
  const LONG_DUCK_TOKENS = new Set(['battle', 'page_hidden']);

  function clearDuckTimer(key) {
    const tid = _duckTimers.get(key);
    if (tid) {
      try { clearTimeout(tid); } catch (e) {}
      _duckTimers.delete(key);
    }
  }

  function acquireDuck(token, reasonOrOpts, extraOpts) {
    const key = String(token || 'external').trim();
    if (!key) return false;
    const isObjArg = reasonOrOpts && typeof reasonOrOpts === 'object';
    const opts = isObjArg ? reasonOrOpts : (extraOpts && typeof extraOpts === 'object' ? extraOpts : {});
    const reasonText = isObjArg
      ? String(reasonOrOpts.reason || '已自动让位')
      : String(reasonOrOpts || '已自动让位');
    const isLongToken = LONG_DUCK_TOKENS.has(key);
    const rawTtl = Number(opts.ttlMs);
    const ttlMs = isLongToken ? 0 : (Number.isFinite(rawTtl) && rawTtl > 0
      ? Math.max(DUCK_MIN_HOLD_MS, rawTtl)
      : (key.indexOf('fx_') === 0 ? 3200 : 0));
    const explicitHoldMs = Number(opts.holdMs);
    const hasExplicitHold = Number.isFinite(explicitHoldMs) && explicitHoldMs > 0;
    const holdMs = (!isLongToken && (ttlMs > 0 || hasExplicitHold))
      ? Math.max(DUCK_MIN_HOLD_MS, hasExplicitHold ? explicitHoldMs : DUCK_MIN_HOLD_MS)
      : 0;
    const hadAny = _duckTokens.size > 0;
    _duckTokens.set(key, reasonText);
    clearDuckTimer(key);
    if (holdMs > 0) {
      const now = Date.now();
      const prevHold = _duckHoldUntil.get(key) || 0;
      _duckHoldUntil.set(key, Math.max(prevHold, now + holdMs));
    } else {
      _duckHoldUntil.delete(key);
    }
    if (ttlMs > 0) {
      const tid = setTimeout(() => {
        _duckTimers.delete(key);
        if (_duckTokens.has(key)) {
          releaseDuck(key, { fromTtl: true, force: true });
        }
      }, ttlMs);
      _duckTimers.set(key, tid);
    }
    if (!hadAny) {
      cancelDramaticSilence();
      if (state.playing || cfg.wantPlay) {
        state.pausedByDuck = true;
      }
      if (state.playing) {
        fadeOutAndPause(420);
      }
      if (_ambRunning) {
        stopAmbienceLayer(380, true);
      }
    }
    syncPillBattleVisibility();
    emit('duck', { ducked: true, token: key, tokens: Array.from(_duckTokens.keys()) });
    scheduleUiSync();
    return true;
  }

  function releaseDuck(token, opts) {
    const key = String(token || 'external').trim();
    if (!key || !_duckTokens.has(key)) return false;
    const o = (opts && typeof opts === 'object') ? opts : {};
    const holdUntil = _duckHoldUntil.get(key) || 0;
    const remainHold = holdUntil - Date.now();
    if (!o.force && !o.fromTtl && !LONG_DUCK_TOKENS.has(key) && remainHold > 16) {
      clearDuckTimer(key);
      const tid = setTimeout(() => {
        _duckTimers.delete(key);
        if (_duckTokens.has(key)) {
          releaseDuck(key, { force: true, fromTtl: false });
        }
      }, remainHold);
      _duckTimers.set(key, tid);
      return true;
    }
    clearDuckTimer(key);
    _duckHoldUntil.delete(key);
    _duckTokens.delete(key);
    syncPillBattleVisibility();
    emit('duck', { ducked: _duckTokens.size > 0, token: key, tokens: Array.from(_duckTokens.keys()) });
    if (_duckTokens.size === 0) {
      if (state.pausedByDuck) {
        state.pausedByDuck = false;
        if (cfg.enabled && cfg.wantPlay && !_cleaned) {
          // 战斗结束，平滑淡入恢复日常氛围音乐
          playTrackInternal(state.currentTrackId || pickInitialTrackId(), { resumeCurrent: true, fadeMs: 700, fromDuck: true });
        }
      }
      if (cfg.ambienceEnabled && !_cleaned && _ambPausedByDuck) {
        _ambPausedByDuck = false;
        startAmbienceLayer({ allowCreateCtx: false, fadeMs: 900 });
      }
    }
    scheduleUiSync();
    return true;
  }

  // =========================================================================
  // 5. 音频引擎（HTMLAudio + 内置 Web Audio 温柔氛围合成器 + 平滑淡入淡出）
  // =========================================================================
  let _audioEl = null;
  let _activeObjectUrl = '';
  let _activeObjectTrackId = '';
  let _fadeTimer = 0;

  // Built-in Web Audio Synth state（严格仅在用户手势后创建 AudioContext，禁止在定时回调中同步 new AudioContext）
  let _synthCtx = null;
  let _synthMasterGain = null;
  let _synthLimiter = null;
  let _synthFilter = null;
  let _synthDelay = null;
  let _synthTimer = 0;
  let _synthStep = 0;
  let _synthStartTs = 0;
  let _synthActivePreset = '';
  const SYNTH_LOOP_DURATION = 96;

  function effectiveLinearVolume(trackGain) {
    if (cfg.muted || !cfg.enabled) return 0;
    const base = clamp(cfg.volume, 0, 100) / 100;
    const tg = clamp(trackGain != null ? trackGain : 1, 0.1, 2.0);
    return clamp(base * tg, 0, 1);
  }

  const _localObjectUrlCache = new Map();
  let _fadePauseTimer = 0;
  let _ambStopTimer = 0;

  function getCachedLocalObjectUrl(id) {
    return _localObjectUrlCache.get(String(id || '').trim()) || '';
  }

  function cacheLocalBlobUrl(id, blob) {
    const key = String(id || '').trim();
    if (!key || !blob) return '';
    const old = _localObjectUrlCache.get(key);
    if (old) {
      try { (P.URL || window.URL).revokeObjectURL(old); } catch (e) {}
    }
    const url = (P.URL || window.URL).createObjectURL(blob);
    _localObjectUrlCache.set(key, url);
    return url;
  }

  function revokeLocalObjectUrl(id) {
    const key = String(id || '').trim();
    if (!key) return;
    const old = _localObjectUrlCache.get(key);
    if (old) {
      try { (P.URL || window.URL).revokeObjectURL(old); } catch (e) {}
      _localObjectUrlCache.delete(key);
      if (_activeObjectUrl === old) {
        _activeObjectUrl = '';
        _activeObjectTrackId = '';
      }
    }
  }

  function revokeAllLocalObjectUrls() {
    _localObjectUrlCache.forEach((url) => {
      try { (P.URL || window.URL).revokeObjectURL(url); } catch (e) {}
    });
    _localObjectUrlCache.clear();
  }

  function revokeActiveObjectUrl() {
    if (_activeObjectUrl) {
      const cached = _activeObjectTrackId ? _localObjectUrlCache.get(_activeObjectTrackId) : '';
      if (_activeObjectUrl !== cached) {
        try { (P.URL || window.URL).revokeObjectURL(_activeObjectUrl); } catch (e) {}
      }
      _activeObjectUrl = '';
      _activeObjectTrackId = '';
    }
  }

  async function preloadLocalObjectUrls(trackIds) {
    const ids = Array.isArray(trackIds) ? trackIds : [];
    for (let i = 0; i < ids.length; i++) {
      if (_cleaned) return;
      const id = String(ids[i] || '').trim();
      if (!id || _localObjectUrlCache.has(id)) continue;
      try {
        const blob = await idbGetBlob(id);
        if (_cleaned) return;
        if (blob && _tracks.has(id) && !_localObjectUrlCache.has(id)) {
          cacheLocalBlobUrl(id, blob);
        }
      } catch (e) {}
    }
  }

  function ensureAudioEl() {
    if (_audioEl) return _audioEl;
    const el = doc.createElement('audio');
    el.preload = 'metadata';
    el.muted = !!cfg.muted;
    el.setAttribute('data-nj-ambient-bgm', '1');
    el.style.display = 'none';
    el.addEventListener('timeupdate', () => {
      if (_cleaned || _synthActivePreset) return;
      state.currentTime = Number(el.currentTime) || 0;
      if (Number.isFinite(el.duration) && el.duration > 0) state.duration = el.duration;
      syncProgressOnly();
    });
    el.addEventListener('loadedmetadata', () => {
      if (_cleaned || _synthActivePreset) return;
      if (Number.isFinite(el.duration) && el.duration > 0) state.duration = el.duration;
      syncProgressOnly();
    });
    el.addEventListener('ended', () => {
      if (_cleaned || _synthActivePreset || isDucked()) return;
      if (cfg.mode === 'single') {
        try {
          el.currentTime = 0;
          const p = el.play();
          if (p && typeof p.catch === 'function') p.catch(() => {});
        } catch (e) {}
      } else {
        nextTrack({ auto: true });
      }
    });
    el.addEventListener('error', () => {
      if (_cleaned || _synthActivePreset || !state.playing) return;
      const tr = _tracks.get(state.currentTrackId);
      const title = tr ? tr.title : state.currentTrackId;
      state.lastError = `「${title}」音频无法加载或格式不受支持`;
      _consecutiveErrors += 1;
      emit('error', { trackId: state.currentTrackId, message: state.lastError });
      const enabledCount = listTracks({ onlyEnabled: true }).length;
      if (_consecutiveErrors < Math.max(1, enabledCount) && enabledCount > 1) {
        nextTrack({ auto: true });
      } else {
        stopPlaybackInternal(false);
        scheduleUiSync();
      }
    });
    _audioEl = el;
    return _audioEl;
  }

  function clearFadeTimer() {
    if (_fadeTimer) {
      clearInterval(_fadeTimer);
      _fadeTimer = 0;
    }
  }

  function fadeHtmlAudioTo(targetVol, durationMs, onDone) {
    clearFadeTimer();
    const el = _audioEl;
    if (!el) { if (onDone) onDone(); return; }
    const startVol = clamp(el.volume, 0, 1);
    const endVol = clamp(targetVol, 0, 1);
    const ms = Math.max(0, Number(durationMs) || 0);
    if (ms < 35 || Math.abs(endVol - startVol) < 0.005) {
      try { el.volume = endVol; } catch (e) {}
      if (onDone) onDone();
      return;
    }
    const steps = Math.max(2, Math.round(ms / 30));
    let cur = 0;
    _fadeTimer = setInterval(() => {
      cur += 1;
      const t = Math.min(1, cur / steps);
      try { el.volume = clamp(startVol + (endVol - startVol) * t, 0, 1); } catch (e) {}
      if (t >= 1) {
        clearFadeTimer();
        if (onDone) onDone();
      }
    }, 30);
  }

  // ----- 内置 Web Audio 温柔氛围合成器 -----
  function ensureSynthGraph(allowCreate) {
    if (_synthCtx) {
      if (_synthCtx.state === 'suspended' && allowCreate) {
        try { _synthCtx.resume().catch(() => {}); } catch (e) {}
      }
      return _synthCtx;
    }
    if (!allowCreate) return null;
    try {
      const AC = P.AudioContext || P.webkitAudioContext || window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      const ctx = new AC();
      const master = ctx.createGain();
      master.gain.value = 0.0001;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 2100;
      filter.Q.value = 0.6;
      const delay = ctx.createDelay(1.0);
      delay.delayTime.value = 0.36;
      const fb = ctx.createGain();
      fb.gain.value = 0.22;
      const wet = ctx.createGain();
      wet.gain.value = 0.28;

      let limiter = null;
      if (typeof ctx.createDynamicsCompressor === 'function') {
        try {
          limiter = ctx.createDynamicsCompressor();
          limiter.threshold.value = -12;
          limiter.knee.value = 15;
          limiter.ratio.value = 8;
          limiter.attack.value = 0.003;
          limiter.release.value = 0.12;
          limiter.connect(ctx.destination);
        } catch (e) {
          limiter = null;
        }
      }

      filter.connect(master);
      filter.connect(delay);
      delay.connect(fb);
      fb.connect(delay);
      delay.connect(wet);
      wet.connect(master);
      master.connect(limiter || ctx.destination);

      _synthCtx = ctx;
      _synthMasterGain = master;
      _synthLimiter = limiter;
      _synthFilter = filter;
      _synthDelay = delay;
      return _synthCtx;
    } catch (e) {
      return null;
    }
  }

  function midiToFreq(m) {
    return 440 * Math.pow(2, (m - 69) / 12);
  }

  function playSynthVoice(ctx, freq, durSec, peakGain, waveType, attackSec) {
    if (!ctx || !_synthFilter || ctx.state !== 'running') return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = waveType || 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      const atk = Math.max(0.004, attackSec || 0.03);
      const safePeak = Math.min(0.75, Math.max(0.0002, Number(peakGain) || 0.05));
      env.gain.setValueAtTime(0.0001, now);
      env.gain.exponentialRampToValueAtTime(safePeak, now + atk);
      env.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(atk + 0.08, durSec));
      osc.connect(env);
      env.connect(_synthFilter);
      osc.onended = () => {
        try { osc.disconnect(); } catch (e) {}
        try { env.disconnect(); } catch (e) {}
      };
      osc.start(now);
      osc.stop(now + Math.max(atk + 0.12, durSec + 0.06));
    } catch (e) {}
  }

  const SYNTH_SCORES = {
    atelier_piano: {
      stepMs: 640,
      filterHz: 2050,
      chords: [
        [60, 64, 67, 71], // Cmaj7
        [57, 60, 64, 67], // Am7
        [53, 57, 60, 64], // Fmaj7
        [55, 59, 62, 67]  // G6
      ],
      melody: [76, 0, 74, 72, 71, 0, 72, 76, 79, 0, 76, 74, 72, 0, 67, 0]
    },
    shrine_koto: {
      stepMs: 560,
      filterHz: 2350,
      // 和风五声（D Yo / Miyako-bushi 柔和音阶）
      chords: [
        [50, 57, 62, 64], // Dsus2
        [52, 59, 64, 67], // Em7
        [48, 55, 60, 62], // Csus2
        [50, 57, 62, 69]  // D5
      ],
      melody: [74, 76, 0, 79, 81, 0, 79, 76, 74, 0, 71, 74, 76, 0, 74, 0]
    },
    starlight_pad: {
      stepMs: 760,
      filterHz: 1650,
      chords: [
        [50, 57, 60, 64], // Dm9
        [46, 53, 57, 60], // Bbmaj7
        [48, 55, 60, 64], // C
        [45, 52, 57, 60]  // Am
      ],
      melody: [72, 0, 76, 0, 79, 76, 0, 74, 72, 0, 69, 0, 72, 0, 74, 0]
    }
  };

  function stopSynthScheduler(fadeMs) {
    if (_synthTimer) {
      clearInterval(_synthTimer);
      _synthTimer = 0;
    }
    _synthActivePreset = '';
    if (_synthCtx && _synthMasterGain) {
      try {
        const now = _synthCtx.currentTime;
        const ms = Math.max(0.03, (Number(fadeMs) || 320) / 1000);
        _synthMasterGain.gain.cancelScheduledValues(now);
        _synthMasterGain.gain.setValueAtTime(Math.max(0.0001, _synthMasterGain.gain.value), now);
        _synthMasterGain.gain.exponentialRampToValueAtTime(0.0001, now + ms);
      } catch (e) {}
    }
  }

  function startSynthPreset(presetKey, fadeMs, trackGain) {
    const score = SYNTH_SCORES[presetKey] || SYNTH_SCORES.atelier_piano;
    stopSynthScheduler(0);
    if (_audioEl) {
      try { _audioEl.pause(); } catch (e) {}
    }
    const ctx = ensureSynthGraph(true);
    _synthActivePreset = presetKey;
    _synthStep = 0;
    _synthStartTs = Date.now();
    state.duration = SYNTH_LOOP_DURATION;
    state.currentTime = 0;

    if (!ctx || ctx.state !== 'running') {
      state.pendingGestureResume = true;
      state.statusNotice = '浏览器限制自动播放，点击页面任意处或播放键即可开始';
      bindOneShotGestureUnlock();
      if (ctx && ctx.state === 'suspended' && typeof ctx.resume === 'function') {
        try {
          ctx.resume().then(() => {
            if (_cleaned || _synthActivePreset !== presetKey) return;
            if (ctx.state === 'running') {
              state.pendingGestureResume = false;
              if (state.statusNotice && state.statusNotice.indexOf('浏览器限制自动播放') >= 0) state.statusNotice = '';
              scheduleUiSync();
            }
          }).catch(() => {});
        } catch (e) {}
      }
    }

    const targetGain = Math.min(0.75, Math.max(0.0001, effectiveLinearVolume(trackGain) * 0.42));
    if (ctx && _synthMasterGain && _synthFilter) {
      try {
        const now = ctx.currentTime;
        _synthFilter.frequency.setValueAtTime(score.filterHz, now);
        _synthMasterGain.gain.cancelScheduledValues(now);
        _synthMasterGain.gain.setValueAtTime(0.0001, now);
        _synthMasterGain.gain.linearRampToValueAtTime(targetGain, now + Math.max(0.05, (Number(fadeMs) || 600) / 1000));
      } catch (e) {}
    }

    const tick = () => {
      if (_cleaned || !state.playing || _synthActivePreset !== presetKey) return;
      const elapsed = ((Date.now() - _synthStartTs) / 1000) % SYNTH_LOOP_DURATION;
      state.currentTime = elapsed;
      syncProgressOnly();

      // 严格仅复用已解锁且 running 的 ctx，不在此处新建 AudioContext
      if (!_synthCtx || _synthCtx.state !== 'running') return;
      const bar = Math.floor(_synthStep / 4) % score.chords.length;
      const beat = _synthStep % 4;
      const chord = score.chords[bar];

      if (beat === 0) {
        // 温柔底音和弦垫
        chord.forEach((m, idx) => {
          const wave = presetKey === 'starlight_pad' ? 'sine' : (idx === 0 ? 'sine' : 'triangle');
          const atk = presetKey === 'starlight_pad' ? 0.35 : 0.04;
          const dur = presetKey === 'starlight_pad' ? 2.8 : 2.1;
          playSynthVoice(_synthCtx, midiToFreq(m), dur, presetKey === 'starlight_pad' ? 0.065 : 0.055, wave, atk);
        });
      } else {
        // 轻柔分解琶音
        const note = chord[beat % chord.length];
        const wave = presetKey === 'shrine_koto' ? 'triangle' : 'sine';
        const dur = presetKey === 'shrine_koto' ? 1.15 : 1.5;
        playSynthVoice(_synthCtx, midiToFreq(note + 12), dur, 0.042, wave, 0.015);
      }

      const mel = score.melody[_synthStep % score.melody.length];
      if (mel > 0) {
        const melWave = presetKey === 'shrine_koto' ? 'triangle' : 'sine';
        playSynthVoice(_synthCtx, midiToFreq(mel), presetKey === 'shrine_koto' ? 1.25 : 1.75, 0.062, melWave, 0.018);
      }

      _synthStep += 1;
    };

    tick();
    _synthTimer = setInterval(tick, score.stepMs);
  }

  function applyLiveVolume() {
    const tr = _tracks.get(state.currentTrackId);
    const gainMult = tr ? tr.gain : 1.0;
    const lin = effectiveLinearVolume(gainMult);
    if (_audioEl) {
      try { _audioEl.muted = !!cfg.muted; } catch (e) {}
    }
    if (_synthActivePreset && _synthCtx && _synthMasterGain) {
      try {
        const now = _synthCtx.currentTime;
        _synthMasterGain.gain.cancelScheduledValues(now);
        _synthMasterGain.gain.setTargetAtTime(Math.min(0.75, Math.max(0.0001, lin * 0.42)), now, 0.06);
      } catch (e) {}
    } else if (_audioEl) {
      clearFadeTimer();
      try {
        _audioEl.muted = !!cfg.muted;
        _audioEl.volume = lin;
      } catch (e) {}
    }
  }

  function fadeOutAndPause(fadeMs) {
    state.playing = false;
    state.loading = false;
    if (_fadePauseTimer) {
      clearTimeout(_fadePauseTimer);
      _fadePauseTimer = 0;
    }
    if (_synthActivePreset) {
      stopSynthScheduler(fadeMs);
      if (_synthCtx && _synthCtx.state === 'running' && !_ambRunning) {
        const ctxRef = _synthCtx;
        _fadePauseTimer = setTimeout(() => {
          _fadePauseTimer = 0;
          if (!_cleaned && !state.playing && !_ambRunning && ctxRef && ctxRef.state === 'running') {
            try { ctxRef.suspend().catch(() => {}); } catch (e) {}
          }
        }, Math.max(60, (Number(fadeMs) || 350) + 40));
      }
      return;
    }
    if (_audioEl) {
      const elRef = _audioEl;
      fadeHtmlAudioTo(0, fadeMs, () => {
        if (!state.playing) {
          try { elRef.pause(); } catch (e) {}
        }
      });
    }
  }

  function stopPlaybackInternal(resetTime) {
    state.playing = false;
    state.loading = false;
    if (_fadePauseTimer) {
      clearTimeout(_fadePauseTimer);
      _fadePauseTimer = 0;
    }
    clearFadeTimer();
    stopSynthScheduler(120);
    if (_audioEl) {
      try {
        _audioEl.pause();
        if (resetTime) _audioEl.currentTime = 0;
      } catch (e) {}
    }
    if (resetTime) {
      state.currentTime = 0;
      state.duration = 0;
    }
  }

  // =========================================================================
  // 5B. 双层程序化环境音引擎（零下载 Web Audio 现场合成 + 大区/天气/昼夜叠加）
  // =========================================================================
  let _ambRunning = false;
  let _ambPausedByDuck = false;
  let _ambMasterGain = null;
  let _ambNoiseSrc = null;
  let _ambFilter = null;
  let _ambLfo = null;
  let _ambLfoGain = null;
  let _ambRainSrc = null;
  let _ambRainGain = null;
  let _ambAccentTimer = 0;
  let _ambNoiseBufPink = null;
  let _ambNoiseBufBrown = null;

  function resolveAmbienceProfileKey() {
    if (cfg.ambienceProfile && cfg.ambienceProfile !== 'auto' && AMBIENCE_PROFILES[cfg.ambienceProfile]) {
      return cfg.ambienceProfile;
    }
    const dist = readCurrentDistrict();
    if (dist) {
      if (_ambiencePresets.has(dist)) {
        const mapped = _ambiencePresets.get(dist);
        if (AMBIENCE_PROFILES[mapped]) return mapped;
      }
      for (const [k, v] of _ambiencePresets.entries()) {
        if ((dist.indexOf(k) >= 0 || k.indexOf(dist) >= 0) && AMBIENCE_PROFILES[v]) return v;
      }
    }
    return 'room';
  }

  function resolveWeatherOverlay() {
    const wt = readWorldWeatherAndTime();
    const raw = wt.raw || '';
    if (!raw) return '';
    if (/[雨雷暴阵滂沱]/.test(raw)) return 'rain';
    if (/[风雪霜暴雪寒风]/.test(raw)) return 'wind';
    if (/[夜深夜子夜凌晨星夜]/.test(raw)) return 'night';
    return '';
  }

  function effectiveAmbienceGain(profileBaseGain) {
    if (!cfg.ambienceEnabled || cfg.muted || !cfg.enabled) return 0.0001;
    const v = clamp(cfg.ambienceVolume, 0, 100) / 100;
    const base = clamp(profileBaseGain != null ? profileBaseGain : 0.14, 0.04, 0.35);
    return Math.max(0.0001, v * base);
  }

  function getNoiseBuffer(ctx, color) {
    if (color === 'brown' && _ambNoiseBufBrown) return _ambNoiseBufBrown;
    if (color !== 'brown' && _ambNoiseBufPink) return _ambNoiseBufPink;
    const len = Math.floor(ctx.sampleRate * 3);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    if (color === 'brown') {
      let lastOut = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        data[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = data[i];
        data[i] *= 2.6;
      }
      _ambNoiseBufBrown = buf;
    } else {
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.08;
        b6 = white * 0.115926;
      }
      _ambNoiseBufPink = buf;
    }
    return buf;
  }

  function playAmbienceAccent(ctx, accentType) {
    if (!ctx || !_ambMasterGain || ctx.state !== 'running' || accentType === 'none') return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.onended = () => {
        try { osc.disconnect(); } catch (e) {}
        try { env.disconnect(); } catch (e) {}
      };
      if (accentType === 'chime') {
        const notes = [1046.5, 1174.7, 1318.5, 1568.0, 1760.0];
        osc.type = 'sine';
        osc.frequency.setValueAtTime(notes[Math.floor(Math.random() * notes.length)], now);
        env.gain.setValueAtTime(0.0001, now);
        env.gain.exponentialRampToValueAtTime(0.11, now + 0.015);
        env.gain.exponentialRampToValueAtTime(0.0001, now + 1.8);
        osc.connect(env); env.connect(_ambMasterGain);
        osc.start(now); osc.stop(now + 1.85);
      } else if (accentType === 'cricket') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(3850 + Math.random() * 420, now);
        env.gain.setValueAtTime(0.0001, now);
        env.gain.exponentialRampToValueAtTime(0.038, now + 0.012);
        env.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
        osc.connect(env); env.connect(_ambMasterGain);
        osc.start(now); osc.stop(now + 0.16);
      } else if (accentType === 'drip' || accentType === 'bubble') {
        osc.type = 'sine';
        const f0 = accentType === 'bubble' ? (320 + Math.random() * 160) : (980 + Math.random() * 520);
        const f1 = accentType === 'bubble' ? (f0 * 1.9) : (f0 * 0.58);
        osc.frequency.setValueAtTime(f0, now);
        osc.frequency.exponentialRampToValueAtTime(f1, now + 0.11);
        env.gain.setValueAtTime(0.0001, now);
        env.gain.exponentialRampToValueAtTime(0.075, now + 0.01);
        env.gain.exponentialRampToValueAtTime(0.0001, now + 0.15);
        osc.connect(env); env.connect(_ambMasterGain);
        osc.start(now); osc.stop(now + 0.17);
      } else if (accentType === 'sparkle') {
        const notes = [880, 1046.5, 1318.5, 1568];
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(notes[Math.floor(Math.random() * notes.length)], now);
        env.gain.setValueAtTime(0.0001, now);
        env.gain.exponentialRampToValueAtTime(0.055, now + 0.02);
        env.gain.exponentialRampToValueAtTime(0.0001, now + 0.9);
        osc.connect(env); env.connect(_ambMasterGain);
        osc.start(now); osc.stop(now + 0.95);
      } else if (accentType === 'hum') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(110 + Math.random() * 20, now);
        env.gain.setValueAtTime(0.0001, now);
        env.gain.linearRampToValueAtTime(0.045, now + 0.45);
        env.gain.linearRampToValueAtTime(0.0001, now + 1.6);
        osc.connect(env); env.connect(_ambMasterGain);
        osc.start(now); osc.stop(now + 1.65);
      }
    } catch (e) {}
  }

  function teardownAmbienceNodes() {
    if (_ambAccentTimer) {
      clearInterval(_ambAccentTimer);
      _ambAccentTimer = 0;
    }
    [_ambNoiseSrc, _ambLfo, _ambRainSrc].forEach(n => {
      if (n) {
        try { n.stop(); } catch (e) {}
        try { n.disconnect(); } catch (e) {}
      }
    });
    [_ambFilter, _ambLfoGain, _ambRainGain, _ambMasterGain].forEach(n => {
      if (n) {
        try { n.disconnect(); } catch (e) {}
      }
    });
    _ambNoiseSrc = null;
    _ambLfo = null;
    _ambLfoGain = null;
    _ambFilter = null;
    _ambRainSrc = null;
    _ambRainGain = null;
    _ambMasterGain = null;
  }

  function stopAmbienceLayer(fadeMs, fromDuck) {
    _ambRunning = false;
    state.ambienceRunning = false;
    if (fromDuck) _ambPausedByDuck = true;
    if (_ambStopTimer) {
      clearTimeout(_ambStopTimer);
      _ambStopTimer = 0;
    }
    if (_ambAccentTimer) {
      clearInterval(_ambAccentTimer);
      _ambAccentTimer = 0;
    }
    const ms = Math.max(40, Number(fadeMs) || 350);
    if (_synthCtx && _ambMasterGain) {
      try {
        const now = _synthCtx.currentTime;
        _ambMasterGain.gain.cancelScheduledValues(now);
        _ambMasterGain.gain.setValueAtTime(Math.max(0.0001, _ambMasterGain.gain.value), now);
        _ambMasterGain.gain.exponentialRampToValueAtTime(0.0001, now + ms / 1000);
      } catch (e) {}
      _ambStopTimer = setTimeout(() => {
        _ambStopTimer = 0;
        if (!_cleaned && !_ambRunning) teardownAmbienceNodes();
      }, ms + 50);
    } else {
      teardownAmbienceNodes();
    }
    emit('ambience', getAmbienceState());
    scheduleUiSync();
  }

  function startAmbienceLayer(opts) {
    const o = (opts && typeof opts === 'object') ? opts : {};
    if (_cleaned || !cfg.ambienceEnabled || !cfg.enabled) return false;
    if (isDucked()) {
      _ambPausedByDuck = true;
      return false;
    }
    if (_ambStopTimer) {
      clearTimeout(_ambStopTimer);
      _ambStopTimer = 0;
    }
    const profileKey = resolveAmbienceProfileKey();
    const spec = AMBIENCE_PROFILES[profileKey] || AMBIENCE_PROFILES.room;
    const weatherOverlay = resolveWeatherOverlay();
    state.ambienceActiveProfile = profileKey;
    state.ambienceWeatherOverlay = weatherOverlay;

    const ctx = ensureSynthGraph(Boolean(o.allowCreateCtx));
    if (!ctx) {
      // 无用户手势解锁的 AudioContext 时挂起手势恢复，等待下一次手势
      state.ambienceRunning = false;
      state.pendingGestureResume = true;
      bindOneShotGestureUnlock();
      emit('ambience', getAmbienceState());
      scheduleUiSync();
      return false;
    }
    if (ctx.state !== 'running') {
      state.pendingGestureResume = true;
      bindOneShotGestureUnlock();
      if (o.allowCreateCtx && ctx.state === 'suspended' && typeof ctx.resume === 'function') {
        try { ctx.resume().catch(() => {}); } catch (e) {}
      }
    }

    teardownAmbienceNodes();
    try {
      const now = ctx.currentTime;
      const master = ctx.createGain();
      const targetGain = Math.min(0.75, effectiveAmbienceGain(spec.gain));
      master.gain.setValueAtTime(0.0001, now);
      master.gain.linearRampToValueAtTime(targetGain, now + Math.max(0.08, (Number(o.fadeMs) || 750) / 1000));
      master.connect(_synthLimiter || ctx.destination);

      const src = ctx.createBufferSource();
      src.buffer = getNoiseBuffer(ctx, spec.noise);
      src.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = spec.filterType || 'lowpass';
      filter.frequency.setValueAtTime(weatherOverlay === 'wind' ? spec.freq * 1.25 : spec.freq, now);
      filter.Q.setValueAtTime(spec.q || 1.0, now);

      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(weatherOverlay === 'wind' ? spec.lfoHz * 1.45 : spec.lfoHz, now);
      const lfoGain = ctx.createGain();
      lfoGain.gain.setValueAtTime(spec.lfoDepth || 100, now);
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);

      src.connect(filter);
      filter.connect(master);
      src.start(now);
      lfo.start(now);

      _ambMasterGain = master;
      _ambNoiseSrc = src;
      _ambFilter = filter;
      _ambLfo = lfo;
      _ambLfoGain = lfoGain;

      // 天气叠加：雨天增加细腻高频雨幕层
      if (weatherOverlay === 'rain') {
        const rainSrc = ctx.createBufferSource();
        rainSrc.buffer = getNoiseBuffer(ctx, 'pink');
        rainSrc.loop = true;
        const rainFilter = ctx.createBiquadFilter();
        rainFilter.type = 'highpass';
        rainFilter.frequency.setValueAtTime(1600, now);
        const rainGain = ctx.createGain();
        rainGain.gain.setValueAtTime(0.32, now);
        rainSrc.connect(rainFilter);
        rainFilter.connect(rainGain);
        rainGain.connect(master);
        rainSrc.start(now);
        _ambRainSrc = rainSrc;
        _ambRainGain = rainGain;
      }

      _ambRunning = true;
      _ambPausedByDuck = false;
      state.ambienceRunning = true;

      const accentType = weatherOverlay === 'night' && spec.accent === 'none'
        ? 'cricket'
        : (weatherOverlay === 'rain' && spec.accent === 'none' ? 'drip' : spec.accent);
      if (accentType && accentType !== 'none') {
        const intervalMs = Math.max(1500, spec.accentMs || 3800);
        _ambAccentTimer = setInterval(() => {
          if (_cleaned || !_ambRunning || !_synthCtx || _synthCtx.state !== 'running') return;
          if (Math.random() < 0.72) playAmbienceAccent(_synthCtx, accentType);
        }, intervalMs);
      }

      emit('ambience', getAmbienceState());
      scheduleUiSync();
      return true;
    } catch (e) {
      teardownAmbienceNodes();
      _ambRunning = false;
      state.ambienceRunning = false;
      return false;
    }
  }

  function refreshAmbienceVolume() {
    if (!_ambRunning || !_synthCtx || !_ambMasterGain) return;
    const spec = AMBIENCE_PROFILES[state.ambienceActiveProfile] || AMBIENCE_PROFILES.room;
    try {
      const now = _synthCtx.currentTime;
      _ambMasterGain.gain.cancelScheduledValues(now);
      _ambMasterGain.gain.setTargetAtTime(Math.min(0.75, effectiveAmbienceGain(spec.gain)), now, 0.08);
    } catch (e) {}
  }

  function setAmbienceEnabled(flag) {
    cfg.ambienceEnabled = !!flag;
    saveConfig();
    if (cfg.ambienceEnabled) {
      startAmbienceLayer({ allowCreateCtx: true, fadeMs: 650 });
    } else {
      _ambPausedByDuck = false;
      stopAmbienceLayer(360, false);
    }
    emit('state', getState());
    scheduleUiSync();
    return cfg.ambienceEnabled;
  }

  function setAmbienceVolume(vol) {
    cfg.ambienceVolume = Math.round(clamp(vol, 0, 100));
    saveConfig();
    refreshAmbienceVolume();
    emit('ambience', getAmbienceState());
    scheduleUiSync();
    return cfg.ambienceVolume;
  }

  function setAmbienceProfile(profileKey) {
    const key = String(profileKey || 'auto').trim();
    cfg.ambienceProfile = (key === 'auto' || AMBIENCE_PROFILES[key]) ? key : 'auto';
    saveConfig();
    state.ambienceActiveProfile = resolveAmbienceProfileKey();
    state.ambienceWeatherOverlay = resolveWeatherOverlay();
    if (cfg.ambienceEnabled && _ambRunning) {
      startAmbienceLayer({ allowCreateCtx: true, fadeMs: 550 });
    } else {
      emit('ambience', getAmbienceState());
      scheduleUiSync();
    }
    return cfg.ambienceProfile;
  }

  function getAmbienceState() {
    const activeKey = resolveAmbienceProfileKey();
    const spec = AMBIENCE_PROFILES[activeKey] || AMBIENCE_PROFILES.room;
    return {
      enabled: cfg.ambienceEnabled,
      running: _ambRunning,
      volume: cfg.ambienceVolume,
      profile: cfg.ambienceProfile,
      activeProfile: activeKey,
      activeLabel: spec.label,
      weatherOverlay: resolveWeatherOverlay(),
      district: readCurrentDistrict()
    };
  }

  // =========================================================================
  // 5C. 玩家反杀处刑曲指定（跨脚本写入 localStorage.nj_execution_bgm_v1）
  // =========================================================================
  function getExecutionTrack() {
    return readStoredExecutionTrack();
  }

  function setExecutionTrack(trackIdOrSpec, opts) {
    const o = (opts && typeof opts === 'object') ? opts : {};
    if (trackIdOrSpec && typeof trackIdOrSpec === 'object') {
      const url = String(trackIdOrSpec.url || '').trim();
      if (!url || !isSafeAudioUrl(url)) {
        state.lastError = '处刑曲 URL 无效或不安全';
        scheduleUiSync();
        return false;
      }
      const id = String(trackIdOrSpec.id || ('exec_' + Date.now().toString(36))).trim();
      const title = String(trackIdOrSpec.title || '自定义处刑曲').trim();
      const sourceTag = String(trackIdOrSpec.sourceTag || '处刑曲').trim();
      if (!_tracks.has(id)) {
        registerTrack({ id, title, url, kind: 'url', sourceTag, tags: Array.isArray(trackIdOrSpec.tags) ? trackIdOrSpec.tags : ['处刑曲'] });
      }
      const payload = { id, title, url, sourceTag };
      writeStorageJson(STORAGE_EXECUTION_KEY, payload);
      state.executionTrackId = id;
      state.lastError = '';
      state.statusNotice = `已将「${title}」设为战斗反杀处刑曲（晶核逆转 / 双人合奏时接管战场）`;
      emit('execution', payload);
      emit('state', getState());
      scheduleUiSync();
      return true;
    }
    const id = String(trackIdOrSpec || '').trim();
    if (!id) return clearExecutionTrack();
    const tr = _tracks.get(id);
    if (!tr) {
      state.lastError = '未找到指定曲目，无法设为处刑曲';
      scheduleUiSync();
      return false;
    }
    // 再次点击当前已钉选的处刑曲 -> 取消钉选（除非传入 opts.forcePin）
    const existing = readStoredExecutionTrack();
    if (!o.forcePin && existing && existing.id === tr.id) {
      return clearExecutionTrack();
    }
    const url = resolveTrackPlaybackUrl(tr);
    if (!url || (tr.kind !== 'cloud' && tr.kind !== 'url')) {
      state.statusNotice = '仅云端曲目或外链直连可设为战斗反杀处刑曲';
      scheduleUiSync();
      return false;
    }
    const payload = { id: tr.id, title: tr.title, url, sourceTag: tr.sourceTag || '处刑曲' };
    writeStorageJson(STORAGE_EXECUTION_KEY, payload);
    state.executionTrackId = tr.id;
    state.lastError = '';
    state.statusNotice = `已将「${tr.title}」设为战斗反杀处刑曲（晶核逆转 / 双人合奏时接管战场）`;
    emit('execution', payload);
    emit('state', getState());
    scheduleUiSync();
    return true;
  }

  function clearExecutionTrack() {
    try { if (P.localStorage) P.localStorage.removeItem(STORAGE_EXECUTION_KEY); } catch (e) {}
    state.executionTrackId = '';
    state.statusNotice = '已取消自定义处刑曲（恢复默认「恋色マスタースパーク」）';
    emit('execution', null);
    emit('state', getState());
    scheduleUiSync();
    return true;
  }

  // =========================================================================
  // 6. 选曲、切歌、大区联动与叙事氛围路由 / 骤停留白
  // =========================================================================
  let _silenceTimer = 0;

  function cancelDramaticSilence() {
    if (_silenceTimer) {
      clearTimeout(_silenceTimer);
      _silenceTimer = 0;
    }
    if (state.silenceActive) {
      state.silenceActive = false;
      emit('silence', { active: false, cancelled: true });
    }
  }

  function matchMoodTrackPool(moodName) {
    const mood = String(moodName || state.currentMood || '日常').trim();
    const enabled = listTracks({ onlyEnabled: true });
    if (!enabled.length) return [];
    // 1) 优先匹配曲目显式 moods 标签
    const direct = enabled.filter(tr => Array.isArray(tr.moods) && tr.moods.indexOf(mood) >= 0);
    if (direct.length) return direct;
    // 2) 回退到情绪规则的 trackIds / tags / playlists
    const rule = _moodRules.get(mood);
    if (rule) {
      const matched = enabled.filter(tr => {
        if (rule.trackIds && rule.trackIds.length && rule.trackIds.indexOf(tr.id) >= 0) return true;
        if (rule.tags && rule.tags.length && tr.tags.some(t => rule.tags.indexOf(t) >= 0)) return true;
        if (rule.playlists && rule.playlists.length && rule.playlists.indexOf(tr.playlist) >= 0) return true;
        return false;
      });
      if (matched.length) return matched;
    }
    return enabled;
  }

  function detectNarrativeMood(sampleText) {
    const text = String(sampleText != null ? sampleText : readRecentNarrativeText() || '');
    if (!text.trim()) return state.currentMood || '日常';
    const rules = Array.from(_moodRules.values()).sort((a, b) => (b.priority || 0) - (a.priority || 0));
    let bestMood = '日常';
    let bestScore = 0;
    for (let i = 0; i < rules.length; i++) {
      const r = rules[i];
      if (!Array.isArray(r.keywords) || !r.keywords.length) continue;
      let hits = 0;
      for (let j = 0; j < r.keywords.length; j++) {
        const kw = r.keywords[j];
        if (kw && text.indexOf(kw) >= 0) hits += 1;
      }
      if (hits > 0) {
        const score = hits * 10 + (r.priority || 0) * 0.1;
        if (score > bestScore) {
          bestScore = score;
          bestMood = r.mood;
        }
      }
    }
    return bestMood;
  }

  function setMood(moodName, opts) {
    const o = (opts && typeof opts === 'object') ? opts : {};
    const mood = String(moodName || '').trim();
    if (!mood) return state.currentMood;
    const changed = state.currentMood !== mood;
    state.currentMood = mood;
    emit('mood', { mood, changed });
    const shouldSwitch = o.switchTrack !== false && (cfg.mode === 'mood' || o.forceSwitch === true);
    if (shouldSwitch && state.playing && !isDucked() && !_cleaned) {
      const pool = matchMoodTrackPool(mood);
      if (pool.length && !pool.some(t => t.id === state.currentTrackId)) {
        const pick = pool[Math.floor(Math.random() * Math.min(pool.length, 3))] || pool[0];
        playTrackInternal(pick.id, { resumeCurrent: false, fadeMs: o.fadeMs != null ? o.fadeMs : 800 });
      }
    }
    scheduleUiSync();
    return mood;
  }

  function getMoodState() {
    return {
      currentMood: state.currentMood,
      modeIsMood: cfg.mode === 'mood',
      autoRoute: cfg.moodAutoRoute,
      availableMoods: Array.from(_moodRules.keys()),
      silenceActive: state.silenceActive
    };
  }

  function dramaticSilence(durationMs, opts) {
    if (_cleaned) return false;
    const o = (opts && typeof opts === 'object') ? opts : {};
    const ms = Math.round(clamp(durationMs != null ? durationMs : 2400, 500, 15000));
    const fadeOutMs = Math.round(clamp(o.fadeOutMs != null ? o.fadeOutMs : 260, 40, 1200));
    const fadeInMs = Math.round(clamp(o.fadeInMs != null ? o.fadeInMs : 850, 100, 2500));
    const wasPlaying = state.playing || cfg.wantPlay;

    cancelDramaticSilence();
    state.silenceActive = true;
    state.statusNotice = `剧场留白中（${(ms / 1000).toFixed(1)}s）…`;
    if (state.playing) {
      // 仅淡出 BGM，刻意保留双层程序化环境音营造“骤停呼吸感”
      fadeOutAndPause(fadeOutMs);
    }
    emit('silence', { active: true, durationMs: ms, nextMood: o.nextMood || '', nextTrackId: o.nextTrackId || '' });
    scheduleUiSync();

    _silenceTimer = setTimeout(() => {
      _silenceTimer = 0;
      if (_cleaned) return;
      state.silenceActive = false;
      state.statusNotice = '';
      emit('silence', { active: false, durationMs: ms });
      if (isDucked() || !cfg.enabled || !wasPlaying) {
        scheduleUiSync();
        return;
      }
      if (o.nextTrackId && _tracks.has(o.nextTrackId)) {
        playTrackInternal(o.nextTrackId, { resumeCurrent: false, fadeMs: fadeInMs });
      } else if (o.nextMood) {
        state.currentMood = String(o.nextMood).trim();
        const pool = matchMoodTrackPool(state.currentMood);
        const pick = pool[0];
        playTrackInternal(pick ? pick.id : state.currentTrackId, { resumeCurrent: false, fadeMs: fadeInMs });
      } else {
        playTrackInternal(state.currentTrackId || pickInitialTrackId(), { resumeCurrent: true, fadeMs: fadeInMs });
      }
    }, ms);
    return true;
  }

  function matchDistrictTrackPool(districtName) {
    const dist = String(districtName || '').trim();
    const enabled = listTracks({ onlyEnabled: true });
    if (!enabled.length) return [];
    if (!dist) return enabled;

    // 1) 优先匹配玩家或曲目直接绑定的大区
    const direct = enabled.filter(tr => tr.district && (dist.indexOf(tr.district) >= 0 || tr.district.indexOf(dist) >= 0));
    if (direct.length) return direct;

    // 2) 按注册表优先级匹配大区规则
    const rules = Array.from(_districtRules.values()).sort((a, b) => (b.priority || 0) - (a.priority || 0));
    for (let i = 0; i < rules.length; i++) {
      const r = rules[i];
      let matched = false;
      try {
        if (typeof r.match === 'function') matched = !!r.match(dist);
        else if (r.match instanceof RegExp) matched = r.match.test(dist);
        else if (typeof r.match === 'string') matched = dist.indexOf(r.match) >= 0;
      } catch (e) {}
      if (!matched) continue;
      const pool = enabled.filter(tr => {
        if (r.trackIds.length && r.trackIds.indexOf(tr.id) >= 0) return true;
        if (r.playlists.length && r.playlists.indexOf(tr.playlist) >= 0) return true;
        if (r.tags.length && tr.tags.some(t => r.tags.indexOf(t) >= 0)) return true;
        return false;
      });
      if (pool.length) return pool;
    }
    return enabled;
  }

  function pickInitialTrackId() {
    const enabled = listTracks({ onlyEnabled: true });
    if (!enabled.length) return '';
    if (cfg.activeTrackId && enabled.some(t => t.id === cfg.activeTrackId)) {
      return cfg.activeTrackId;
    }
    if (cfg.mode === 'district') {
      const pool = matchDistrictTrackPool(readCurrentDistrict());
      if (pool.length) return pool[0].id;
    } else if (cfg.mode === 'mood') {
      const pool = matchMoodTrackPool(state.currentMood);
      if (pool.length) return pool[0].id;
    }
    return enabled[0].id;
  }

  function pickAdjacentTrackId(delta) {
    const enabled = listTracks({ onlyEnabled: true });
    if (!enabled.length) return '';
    const pool = (cfg.mode === 'district')
      ? matchDistrictTrackPool(readCurrentDistrict())
      : ((cfg.mode === 'mood') ? matchMoodTrackPool(state.currentMood) : enabled);
    const list = pool.length ? pool : enabled;
    if (list.length === 1) return list[0].id;
    if (cfg.mode === 'shuffle') {
      const others = list.filter(t => t.id !== state.currentTrackId);
      const pick = others[Math.floor(Math.random() * others.length)] || list[0];
      return pick.id;
    }
    const idx = list.findIndex(t => t.id === state.currentTrackId);
    if (idx < 0) return list[0].id;
    const nextIdx = (idx + delta + list.length) % list.length;
    return list[nextIdx].id;
  }

  function resolveTrackPlaybackUrl(tr) {
    if (!tr) return '';
    if (tr.kind === 'cloud') {
      if (tr.url && isSafeAudioUrl(tr.url)) return tr.url;
      if (tr.file) {
        const cleanFile = tr.file.replace(/^\/+/, '');
        return getEffectiveBaseUrl() + cleanFile.split('/').map(encodeURIComponent).join('/');
      }
      return '';
    }
    if (tr.kind === 'url') {
      return isSafeAudioUrl(tr.url) ? tr.url : '';
    }
    return '';
  }

  async function playTrackInternal(trackId, opts) {
    const o = (opts && typeof opts === 'object') ? opts : {};
    if (_cleaned) return false;
    if (!cfg.enabled) {
      state.statusNotice = '全局氛围音乐开关已关闭，请先开启';
      scheduleUiSync();
      return false;
    }
    if (!o.isBattleTrack && !_battleBgm.active && detectBattleActiveNow() && cfg.battleBgmMode === 'off' && !_duckTokens.has('battle')) {
      acquireDuck('battle', '战斗进行中，氛围音乐已自动静音让位给战斗BGM');
    }
    if (isDucked() && !(o.isBattleTrack && _duckTokens.size === 1 && _duckTokens.has('battle'))) {
      cfg.wantPlay = true;
      state.pausedByDuck = true;
      if (!o.isBattleTrack && trackId && _tracks.has(trackId)) {
        state.currentTrackId = trackId;
        cfg.activeTrackId = trackId;
      }
      saveConfig();
      state.statusNotice = getDuckReason();
      scheduleUiSync();
      return false;
    }

    let id = String(trackId || state.currentTrackId || pickInitialTrackId() || '').trim();
    let tr = _tracks.get(id);
    if (!tr) {
      id = pickInitialTrackId();
      tr = _tracks.get(id);
    }
    if (!tr) {
      state.lastError = '曲库为空，请先导入或启用至少一首曲目';
      scheduleUiSync();
      return false;
    }

    const sameTrack = (state.currentTrackId === tr.id);
    state.currentTrackId = tr.id;
    if (!o.isBattleTrack) {
      cfg.activeTrackId = tr.id;
      cfg.wantPlay = true;
      saveConfig();
    }
    state.pausedByDuck = false;
    state.lastError = '';
    state.statusNotice = '';
    state.pendingGestureResume = false;

    const fadeMs = o.fadeMs != null ? o.fadeMs : 550;

    if (tr.kind === 'builtin_synth') {
      revokeActiveObjectUrl();
      state.playing = true;
      state.loading = false;
      _consecutiveErrors = 0;
      startSynthPreset(tr.synthPreset || 'atelier_piano', fadeMs, tr.gain);
      emit('track', { track: tr });
      emit('state', getState());
      scheduleUiSync();
      return true;
    }

    stopSynthScheduler(0);
    const el = ensureAudioEl();
    let srcUrl = '';

    if (tr.kind === 'local') {
      const cachedUrl = getCachedLocalObjectUrl(tr.id);
      if (cachedUrl) {
        srcUrl = cachedUrl;
        _activeObjectUrl = cachedUrl;
        _activeObjectTrackId = tr.id;
      } else if (o.resumeCurrent && sameTrack && _activeObjectTrackId === tr.id && _activeObjectUrl && el.src) {
        srcUrl = _activeObjectUrl;
      } else {
        state.loading = true;
        scheduleUiSync();
        const blob = await idbGetBlob(tr.id);
        if (_cleaned || state.currentTrackId !== tr.id) return false;
        if (!blob) {
          state.loading = false;
          state.lastError = `未找到本地音频数据「${tr.title}」，请重新导入`;
          scheduleUiSync();
          return false;
        }
        revokeActiveObjectUrl();
        srcUrl = cacheLocalBlobUrl(tr.id, blob);
        _activeObjectUrl = srcUrl;
        _activeObjectTrackId = tr.id;
      }
    } else {
      revokeActiveObjectUrl();
      srcUrl = resolveTrackPlaybackUrl(tr);
      if (!srcUrl) {
        state.lastError = `曲目「${tr.title}」缺少有效的音频地址`;
        scheduleUiSync();
        return false;
      }
    }

    try {
      const needReload = !(o.resumeCurrent && sameTrack && el.src && el.src === srcUrl);
      if (needReload) {
        el.src = srcUrl;
        el.currentTime = 0;
        state.currentTime = 0;
        state.duration = 0;
      }
      try { el.muted = !!cfg.muted; } catch (e) {}
      try { el.volume = cfg.muted ? 0 : 0.001; } catch (e) {}
      state.loading = true;
      const playPromise = el.play();
      if (playPromise && typeof playPromise.then === 'function') {
        await playPromise;
      }
      if (_cleaned || state.currentTrackId !== tr.id) return false;
      if (isDucked()) {
        try { el.pause(); } catch (e) {}
        state.playing = false;
        state.loading = false;
        state.pausedByDuck = true;
        scheduleUiSync();
        return false;
      }
      state.playing = true;
      state.loading = false;
      _consecutiveErrors = 0;
      try { el.muted = !!cfg.muted; } catch (e) {}
      if (cfg.muted) {
        clearFadeTimer();
        try { el.volume = 0; } catch (e) {}
      } else {
        fadeHtmlAudioTo(effectiveLinearVolume(tr.gain), fadeMs);
      }
      emit('track', { track: tr });
      emit('state', getState());
      scheduleUiSync();
      return true;
    } catch (err) {
      state.loading = false;
      const errName = String((err && err.name) || '');
      if (errName === 'NotAllowedError') {
        // 浏览器自动播放拦截：挂起一次性手势恢复
        state.playing = false;
        state.pendingGestureResume = true;
        state.statusNotice = '浏览器限制自动播放，点击页面任意处或播放键即可开始';
        bindOneShotGestureUnlock();
        scheduleUiSync();
        return false;
      }
      state.playing = false;
      state.lastError = `无法播放「${tr.title}」：${String((err && err.message) || errName || '未知错误')}`;
      scheduleUiSync();
      return false;
    }
  }

  function pause() {
    cfg.wantPlay = false;
    state.pausedByDuck = false;
    state.pendingGestureResume = false;
    saveConfig();
    fadeOutAndPause(360);
    emit('state', getState());
    scheduleUiSync();
    return true;
  }

  function togglePlay() {
    if (state.playing) return pause();
    return playTrackInternal(state.currentTrackId || pickInitialTrackId(), { resumeCurrent: true, fadeMs: 480 });
  }

  function nextTrack(opts) {
    const nextId = pickAdjacentTrackId(1);
    if (!nextId) return false;
    if (!state.playing && !(opts && opts.auto)) {
      state.currentTrackId = nextId;
      cfg.activeTrackId = nextId;
      saveConfig();
      scheduleUiSync();
      return true;
    }
    return playTrackInternal(nextId, { resumeCurrent: false, fadeMs: 550 });
  }

  function prevTrack() {
    const prevId = pickAdjacentTrackId(-1);
    if (!prevId) return false;
    if (!state.playing) {
      state.currentTrackId = prevId;
      cfg.activeTrackId = prevId;
      saveConfig();
      scheduleUiSync();
      return true;
    }
    return playTrackInternal(prevId, { resumeCurrent: false, fadeMs: 550 });
  }

  function seek(sec) {
    const target = Math.max(0, Number(sec) || 0);
    if (_synthActivePreset) {
      const clamped = target % SYNTH_LOOP_DURATION;
      _synthStartTs = Date.now() - clamped * 1000;
      state.currentTime = clamped;
      syncProgressOnly();
      return true;
    }
    if (_audioEl && Number.isFinite(_audioEl.duration) && _audioEl.duration > 0) {
      const clamped = clamp(target, 0, _audioEl.duration);
      try { _audioEl.currentTime = clamped; } catch (e) {}
      state.currentTime = clamped;
      syncProgressOnly();
      return true;
    }
    return false;
  }

  function setVolume(vol) {
    cfg.volume = Math.round(clamp(vol, 0, 100));
    if (cfg.volume > 0 && cfg.muted) cfg.muted = false;
    saveConfig();
    applyLiveVolume();
    emit('state', getState());
    syncVolumeOnly();
    return cfg.volume;
  }

  function setMuted(muted) {
    cfg.muted = !!muted;
    saveConfig();
    if (_audioEl) {
      try { _audioEl.muted = !!cfg.muted; } catch (e) {}
    }
    applyLiveVolume();
    refreshAmbienceVolume();
    emit('state', getState());
    scheduleUiSync();
    return cfg.muted;
  }

  function setMode(mode) {
    const m = String(mode || '');
    if (MODE_ORDER.indexOf(m) < 0) return cfg.mode;
    cfg.mode = m;
    saveConfig();
    emit('state', getState());
    scheduleUiSync();
    return cfg.mode;
  }

  function cycleMode() {
    const idx = MODE_ORDER.indexOf(cfg.mode);
    return setMode(MODE_ORDER[(idx + 1) % MODE_ORDER.length]);
  }

  function setEnabled(onVal) {
    const next = !!onVal;
    cfg.enabled = next;
    saveConfig();
    if (!next) {
      cancelDramaticSilence();
      fadeOutAndPause(320);
      if (_ambRunning) stopAmbienceLayer(320, false);
      state.pausedByDuck = false;
      state.pendingGestureResume = false;
    } else {
      if (cfg.wantPlay && !isDucked()) {
        playTrackInternal(state.currentTrackId || pickInitialTrackId(), { resumeCurrent: true, fadeMs: 500 });
      }
      if (cfg.ambienceEnabled && !isDucked() && !_ambRunning) {
        startAmbienceLayer({ allowCreateCtx: true, fadeMs: 650 });
      }
    }
    emit('state', getState());
    scheduleUiSync();
    return cfg.enabled;
  }

  function setShowPill(onVal) {
    cfg.showPill = !!onVal;
    saveConfig();
    syncPillVisibility();
    scheduleUiSync();
    return cfg.showPill;
  }

  function setPauseOnHidden(onVal) {
    cfg.pauseOnHidden = !!onVal;
    saveConfig();
    if (!cfg.pauseOnHidden && _duckTokens.has('page_hidden')) {
      releaseDuck('page_hidden');
    }
    scheduleUiSync();
    return cfg.pauseOnHidden;
  }

  function setAudioBaseUrl(url) {
    cfg.audioBaseUrl = normalizeBaseUrl(url);
    saveConfig();
    scheduleUiSync();
    return getEffectiveBaseUrl();
  }

  // =========================================================================
  // 7. 本地导入 / 外链添加 / 云端清单加载（零改包扩展东方/魔圆曲库）
  // =========================================================================
  async function loadLocalTracksFromIdb() {
    const rows = await idbGetAllMeta();
    let totalBytes = 0;
    // 先清理内存里残留的旧 local 曲目再重装
    Array.from(_tracks.values()).forEach(t => {
      if (t.kind === 'local') _tracks.delete(t.id);
    });
    rows.sort((a, b) => (a.order - b.order) || (a.addedAt - b.addedAt));
    rows.forEach((r, idx) => {
      totalBytes += Number(r.size) || 0;
      _tracks.set(r.id, normalizeTrackSpec({
        id: r.id,
        kind: 'local',
        title: r.title,
        artist: r.artist || '本地导入',
        sourceTag: '本地',
        playlist: 'local',
        district: r.district || '',
        tags: Array.isArray(r.tags) ? r.tags : ['本地导入'],
        size: r.size,
        mime: r.mime,
        addedAt: r.addedAt,
        order: r.order || (idx + 1) * 10
      }));
    });
    state.localTrackCount = rows.length;
    state.localStorageBytes = totalBytes;
    emit('tracks', { reason: 'local_loaded', count: rows.length });
    scheduleUiSync();
    if (rows.length) {
      preloadLocalObjectUrls(rows.map(r => r.id)).catch(() => {});
    }
    return rows.length;
  }

  function loadUrlTracksFromStorage() {
    const arr = readStorageJson(STORAGE_URLS_KEY, []);
    if (!Array.isArray(arr)) return 0;
    let cnt = 0;
    arr.forEach((item, idx) => {
      if (!item || !item.id || !isSafeAudioUrl(item.url)) return;
      _tracks.set(item.id, normalizeTrackSpec({
        id: item.id,
        kind: 'url',
        title: item.title || '外链曲目',
        artist: item.artist || '自定义外链',
        sourceTag: '外链',
        playlist: item.playlist || 'url',
        district: item.district || '',
        tags: Array.isArray(item.tags) ? item.tags : ['外链'],
        url: item.url,
        addedAt: item.addedAt || 0,
        order: (idx + 1) * 10
      }));
      cnt += 1;
    });
    return cnt;
  }

  function saveUrlTracksToStorage() {
    const list = Array.from(_tracks.values())
      .filter(t => t.kind === 'url')
      .map(t => ({
        id: t.id,
        title: t.title,
        artist: t.artist,
        url: t.url,
        district: t.district,
        playlist: t.playlist,
        tags: t.tags,
        addedAt: t.addedAt
      }));
    writeStorageJson(STORAGE_URLS_KEY, list);
  }

  async function importLocalFiles(fileList, opts) {
    const files = Array.from(fileList || []);
    if (!files.length) return { added: [], skipped: [] };
    const o = (opts && typeof opts === 'object') ? opts : {};
    const existingLocal = listTracks({ kind: 'local' });
    let nextOrder = existingLocal.reduce((mx, t) => Math.max(mx, Number(t.order) || 0), 0);

    const added = [];
    const skipped = [];
    for (let i = 0; i < files.length; i++) {
      const f = files[i];
      if (!f) continue;
      const name = String(f.name || '');
      const mime = String(f.type || '');
      const isAudio = mime.indexOf('audio/') === 0 || ALLOWED_EXT_RE.test(name);
      if (!isAudio) {
        skipped.push(name || '未知文件');
        continue;
      }
      nextOrder += 10;
      const id = uid('local');
      const title = stripExt(name);
      const rec = {
        id,
        title,
        artist: String(o.artist || '本地导入'),
        district: String(o.district || ''),
        playlist: 'local',
        tags: ['本地导入'],
        mime: mime || 'audio/mpeg',
        size: Number(f.size) || 0,
        fileName: name,
        addedAt: Date.now(),
        order: nextOrder,
        blob: f
      };
      await idbPutRecord(rec);
      cacheLocalBlobUrl(id, f);
      _tracks.set(id, normalizeTrackSpec({
        id: rec.id,
        kind: 'local',
        title: rec.title,
        artist: rec.artist,
        sourceTag: '本地',
        playlist: 'local',
        district: rec.district,
        tags: rec.tags,
        size: rec.size,
        mime: rec.mime,
        addedAt: rec.addedAt,
        order: rec.order
      }));
      added.push(id);
    }

    await refreshLocalStats();
    if (added.length) {
      state.lastError = '';
      state.statusNotice = `已导入 ${added.length} 首本地曲目${_idbAvailable ? '（已持久化保存，刷新不丢）' : '（当前浏览器限制本地库，仅本次会话有效）'}`;
      if (skipped.length) state.statusNotice += `；跳过 ${skipped.length} 个非音频文件`;
      emit('tracks', { reason: 'import_local', added });
    } else if (skipped.length) {
      state.lastError = `未识别到有效音频文件（支持 mp3 / ogg / wav / m4a / flac / webm / aac）`;
    }
    scheduleUiSync();
    return { added, skipped };
  }

  async function refreshLocalStats() {
    const locals = Array.from(_tracks.values()).filter(t => t.kind === 'local');
    state.localTrackCount = locals.length;
    state.localStorageBytes = locals.reduce((sum, t) => sum + (Number(t.size) || 0), 0);
  }

  function addUrlTrack(spec) {
    const s = (spec && typeof spec === 'object') ? spec : {};
    const url = String(s.url || '').trim();
    if (!isSafeAudioUrl(url)) {
      state.lastError = '请输入有效的音频直链（以 https://、http:// 或 / 开头）';
      scheduleUiSync();
      return null;
    }
    const id = String(s.id || uid('url')).trim();
    let title = String(s.title || '').trim();
    if (!title) {
      try {
        const seg = decodeURIComponent(url.split('?')[0].split('#')[0].split('/').pop() || '');
        title = stripExt(seg);
      } catch (e) {
        title = '外链曲目';
      }
    }
    const tr = normalizeTrackSpec({
      id,
      kind: 'url',
      title,
      artist: String(s.artist || '自定义外链').trim(),
      sourceTag: '外链',
      playlist: String(s.playlist || 'url'),
      district: String(s.district || '').trim(),
      tags: Array.isArray(s.tags) && s.tags.length ? s.tags : ['外链'],
      url,
      addedAt: Date.now(),
      order: (listTracks({ kind: 'url' }).length + 1) * 10
    });
    _tracks.set(tr.id, tr);
    saveUrlTracksToStorage();
    state.lastError = '';
    state.statusNotice = `已添加外链曲目「${tr.title}」`;
    emit('tracks', { reason: 'add_url', id: tr.id });
    scheduleUiSync();
    return tr;
  }

  async function removeTrack(id) {
    const key = String(id || '').trim();
    const tr = _tracks.get(key);
    if (!tr) return false;
    if (tr.kind === 'builtin_synth') return false;
    const wasPlaying = state.playing && state.currentTrackId === key;
    if (state.currentTrackId === key) {
      stopPlaybackInternal(true);
      revokeActiveObjectUrl();
      state.currentTrackId = '';
    }
    _tracks.delete(key);
    delete cfg.disabledTrackIds[key];
    delete cfg.trackDistrictOverrides[key];
    if (cfg.activeTrackId === key) cfg.activeTrackId = '';
    saveConfig();

    if (tr.kind === 'local') {
      revokeLocalObjectUrl(key);
      await idbDeleteRecord(key);
      await refreshLocalStats();
    } else if (tr.kind === 'url') {
      saveUrlTracksToStorage();
    }
    state.statusNotice = `已移除「${tr.title}」`;
    emit('tracks', { reason: 'remove', id: key });
    if (wasPlaying) {
      const nextId = pickInitialTrackId();
      if (nextId) playTrackInternal(nextId, { fadeMs: 400 });
    }
    scheduleUiSync();
    return true;
  }

  async function renameTrack(id, title, artist) {
    const key = String(id || '').trim();
    const tr = _tracks.get(key);
    if (!tr) return false;
    const nextTitle = String(title || '').trim();
    const nextArtist = artist != null ? String(artist).trim() : tr.artist;
    if (nextTitle) tr.title = nextTitle;
    if (nextArtist) tr.artist = nextArtist;
    if (tr.kind === 'local') {
      await idbUpdateMeta(key, { title: tr.title, artist: tr.artist });
    } else if (tr.kind === 'url') {
      saveUrlTracksToStorage();
    }
    emit('tracks', { reason: 'rename', id: key });
    scheduleUiSync();
    return true;
  }

  async function setTrackDistrict(id, district) {
    const key = String(id || '').trim();
    const tr = _tracks.get(key);
    if (!tr) return false;
    const d = String(district || '').trim();
    tr.district = d;
    if (d) cfg.trackDistrictOverrides[key] = d;
    else delete cfg.trackDistrictOverrides[key];
    saveConfig();
    if (tr.kind === 'local') {
      await idbUpdateMeta(key, { district: d });
    } else if (tr.kind === 'url') {
      saveUrlTracksToStorage();
    }
    emit('tracks', { reason: 'district', id: key, district: d });
    scheduleUiSync();
    return true;
  }

  function setTrackEnabled(id, enabled) {
    const key = String(id || '').trim();
    if (!_tracks.has(key)) return false;
    if (enabled) delete cfg.disabledTrackIds[key];
    else cfg.disabledTrackIds[key] = true;
    saveConfig();
    emit('tracks', { reason: 'toggle_enabled', id: key, enabled: !!enabled });
    scheduleUiSync();
    return true;
  }

  async function reorderLocalTrack(id, delta) {
    const locals = listTracks({ kind: 'local' });
    const idx = locals.findIndex(t => t.id === id);
    const targetIdx = idx + (delta < 0 ? -1 : 1);
    if (idx < 0 || targetIdx < 0 || targetIdx >= locals.length) return false;
    const tmp = locals[idx];
    locals[idx] = locals[targetIdx];
    locals[targetIdx] = tmp;
    for (let i = 0; i < locals.length; i++) {
      const ord = (i + 1) * 10;
      const real = _tracks.get(locals[i].id);
      if (real) real.order = ord;
      await idbUpdateMeta(locals[i].id, { order: ord });
    }
    emit('tracks', { reason: 'reorder', id });
    scheduleUiSync();
    return true;
  }

  async function clearLocalTracks() {
    const locals = Array.from(_tracks.values()).filter(t => t.kind === 'local');
    const wasPlayingLocal = state.playing && locals.some(t => t.id === state.currentTrackId);
    locals.forEach(t => {
      if (state.currentTrackId === t.id) {
        stopPlaybackInternal(true);
        revokeActiveObjectUrl();
        state.currentTrackId = '';
      }
      _tracks.delete(t.id);
      delete cfg.disabledTrackIds[t.id];
      delete cfg.trackDistrictOverrides[t.id];
    });
    revokeAllLocalObjectUrls();
    saveConfig();
    await idbClearAll();
    await refreshLocalStats();
    state.confirmClearLocal = false;
    state.statusNotice = '已清空全部本地导入曲目';
    emit('tracks', { reason: 'clear_local' });
    if (wasPlayingLocal) {
      const nextId = pickInitialTrackId();
      if (nextId) playTrackInternal(nextId, { fadeMs: 400 });
    }
    scheduleUiSync();
    return true;
  }

  async function loadCloudManifest(customManifestUrl) {
    if (!cfg.cloudManifestEnabled && !customManifestUrl) return { ok: false, count: 0 };
    const base = getEffectiveBaseUrl();
    const manifestUrl = customManifestUrl ? String(customManifestUrl).trim() : (base + 'manifest.json');
    state.cloudStatus = 'loading';
    scheduleUiSync();
    try {
      const fetchFn = P.fetch || window.fetch;
      if (typeof fetchFn !== 'function') {
        state.cloudStatus = 'offline';
        scheduleUiSync();
        return { ok: false, count: 0 };
      }
      const ac = (typeof AbortController === 'function') ? new AbortController() : null;
      const fetchTimer = ac ? setTimeout(() => { try { ac.abort(); } catch (_) {} }, 10000) : null;
      let res;
      let data;
      try {
        res = await fetchFn(manifestUrl, ac ? { cache: 'no-cache', signal: ac.signal } : { cache: 'no-cache' });
        if (!res || !res.ok) {
          state.cloudStatus = res && res.status === 404 ? 'empty' : 'offline';
          scheduleUiSync();
          return { ok: false, count: 0 };
        }
        data = await res.json();
      } finally {
        if (fetchTimer) clearTimeout(fetchTimer);
      }
      if (_cleaned) return { ok: false, count: 0 };
      if (!data || typeof data !== 'object') {
        state.cloudStatus = 'empty';
        scheduleUiSync();
        return { ok: false, count: 0 };
      }

      // 清理旧云端曲目后重新注入
      Array.from(_tracks.values()).forEach(t => {
        if (t.kind === 'cloud') _tracks.delete(t.id);
      });

      const manifestBase = data.baseUrl ? normalizeBaseUrl(data.baseUrl) : base;

      if (Array.isArray(data.playlists)) {
        data.playlists.forEach(pl => {
          if (pl && pl.id) registerPlaylist(pl.id, pl);
        });
      }
      if (Array.isArray(data.districtRules)) {
        data.districtRules.forEach((r, idx) => {
          if (!r || !r.match) return;
          let matchVal = r.match;
          if (r.matchRegex) {
            try { matchVal = new RegExp(r.matchRegex); } catch (_) { return; }
          }
          registerDistrictRule(r.key || ('cloud_rule_' + idx), {
            match: matchVal,
            trackIds: r.trackIds || [],
            tags: r.tags || [],
            playlists: r.playlists || [],
            priority: r.priority != null ? Number(r.priority) : 20
          });
        });
      }

      if (Array.isArray(data.moodRules)) {
        data.moodRules.forEach(r => {
          if (!r || !r.mood) return;
          const key = String(r.mood).trim();
          const prev = _moodRules.get(key) || { mood: key, keywords: [], tags: [], playlists: [], trackIds: [], priority: 15 };
          _moodRules.set(key, {
            mood: key,
            keywords: Array.isArray(r.keywords) && r.keywords.length ? r.keywords.map(String) : prev.keywords,
            tags: Array.isArray(r.tags) && r.tags.length ? r.tags.map(String) : prev.tags,
            playlists: Array.isArray(r.playlists) && r.playlists.length ? r.playlists.map(String) : prev.playlists,
            trackIds: Array.isArray(r.trackIds) ? r.trackIds.map(String) : prev.trackIds,
            priority: r.priority != null ? Number(r.priority) : prev.priority
          });
        });
      }
      if (data.ambiencePresets && typeof data.ambiencePresets === 'object') {
        Object.keys(data.ambiencePresets).forEach(dist => {
          const val = data.ambiencePresets[dist];
          const pKey = typeof val === 'string' ? val : (val && val.profile ? String(val.profile) : '');
          if (pKey && AMBIENCE_PROFILES[pKey]) _ambiencePresets.set(dist, pKey);
        });
      }

      let count = 0;
      if (Array.isArray(data.tracks)) {
        data.tracks.forEach((raw, idx) => {
          if (!raw || (!raw.file && !raw.url)) return;
          const id = String(raw.id || ('cloud_' + idx)).trim();
          const url = raw.url
            ? String(raw.url).trim()
            : (manifestBase + String(raw.file).replace(/^\/+/, '').split('/').map(encodeURIComponent).join('/'));
          _tracks.set(id, normalizeTrackSpec({
            id,
            kind: 'cloud',
            title: raw.title || stripExt(raw.file || id),
            artist: raw.artist || raw.sourceTag || '云端精选',
            sourceTag: raw.sourceTag || '云端',
            playlist: raw.playlist || 'cloud',
            district: raw.district || '',
            tags: Array.isArray(raw.tags) ? raw.tags : ['云端'],
            moods: Array.isArray(raw.moods) ? raw.moods : [],
            url,
            file: raw.file || '',
            gain: raw.gain != null ? raw.gain : 1.0,
            order: raw.order != null ? Number(raw.order) : (idx + 1) * 10
          }));
          count += 1;
        });
      }

      state.cloudTrackCount = count;
      state.cloudStatus = count > 0 ? 'ready' : 'empty';
      emit('tracks', { reason: 'cloud_loaded', count });
      scheduleUiSync();
      return { ok: true, count };
    } catch (e) {
      state.cloudStatus = 'offline';
      scheduleUiSync();
      return { ok: false, count: 0 };
    }
  }

  function getStorageStats() {
    return {
      localCount: state.localTrackCount,
      localBytes: state.localStorageBytes,
      localSizeText: fmtBytes(state.localStorageBytes),
      idbAvailable: _idbAvailable,
      totalTracks: _tracks.size,
      cloudTracks: state.cloudTrackCount,
      cloudStatus: state.cloudStatus
    };
  }

  function getState() {
    const cur = _tracks.get(state.currentTrackId) || null;
    return {
      enabled: cfg.enabled,
      wantPlay: cfg.wantPlay,
      playing: state.playing,
      loading: state.loading,
      ducked: isDucked(),
      duckTokens: Array.from(_duckTokens.keys()),
      duckReason: getDuckReason(),
      volume: cfg.volume,
      muted: cfg.muted,
      mode: cfg.mode,
      showPill: cfg.showPill,
      pauseOnHidden: cfg.pauseOnHidden,
      currentTrackId: state.currentTrackId,
      currentTrack: cur ? Object.assign({}, cur, { district: getTrackEffectiveDistrict(cur), enabled: isTrackEnabled(cur) }) : null,
      currentTime: state.currentTime,
      duration: state.duration,
      lastError: state.lastError,
      statusNotice: state.statusNotice,
      audioBaseUrl: getEffectiveBaseUrl(),
      cloudStatus: state.cloudStatus,
      cloudTrackCount: state.cloudTrackCount,
      localTrackCount: state.localTrackCount,
      localStorageBytes: state.localStorageBytes,
      drawerOpen: state.drawerOpen,
      executionTrack: readStoredExecutionTrack(),
      ambience: getAmbienceState(),
      mood: getMoodState()
    };
  }

  // =========================================================================
  // 8. 一次性用户手势解锁（仅在自动播放被拦时挂起）
  // =========================================================================
  let _gestureUnlockBound = false;
  let _gestureUnlockInFlight = false;
  function onOneShotGesture() {
    if (_gestureUnlockInFlight) return;
    _gestureUnlockInFlight = true;
    unbindOneShotGestureUnlock();
    try {
      if (_cleaned || !state.pendingGestureResume) return;
      state.pendingGestureResume = false;
      if (_synthCtx && _synthCtx.state === 'suspended' && typeof _synthCtx.resume === 'function') {
        try { _synthCtx.resume().catch(() => {}); } catch (e) {}
      }
      if (cfg.enabled && cfg.wantPlay && !isDucked() && !state.playing) {
        playTrackInternal(state.currentTrackId || pickInitialTrackId(), { resumeCurrent: true, fadeMs: 600 });
      }
      if (cfg.enabled && cfg.ambienceEnabled && !isDucked() && !_ambRunning) {
        startAmbienceLayer({ allowCreateCtx: true, fadeMs: 850 });
      }
      if (state.statusNotice && state.statusNotice.indexOf('浏览器限制自动播放') >= 0) {
        state.statusNotice = '';
        scheduleUiSync();
      }
    } finally {
      _gestureUnlockInFlight = false;
    }
  }
  function bindOneShotGestureUnlock() {
    if (_gestureUnlockBound) return;
    _gestureUnlockBound = true;
    try {
      doc.addEventListener('pointerdown', onOneShotGesture, { capture: true, passive: true });
      doc.addEventListener('touchend', onOneShotGesture, { capture: true, passive: true });
      doc.addEventListener('click', onOneShotGesture, { capture: true, passive: true });
      doc.addEventListener('keydown', onOneShotGesture, { capture: true, passive: true });
    } catch (e) {}
  }
  function unbindOneShotGestureUnlock() {
    if (!_gestureUnlockBound) return;
    _gestureUnlockBound = false;
    try {
      doc.removeEventListener('pointerdown', onOneShotGesture, true);
      doc.removeEventListener('touchend', onOneShotGesture, true);
      doc.removeEventListener('click', onOneShotGesture, true);
      doc.removeEventListener('keydown', onOneShotGesture, true);
    } catch (e) {}
  }

  // =========================================================================
  // 9. SVG 图标与无毛玻璃 CSS（移动端 GPU 安全 / 0 裸选择器）
  // =========================================================================
  const SVG = {
    vinyl: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.6"/><path d="M12 3a9 9 0 0 1 6.36 2.64M12 21a9 9 0 0 1-6.36-2.64" opacity=".5"/></svg>',
    play: '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M8 5.5v13l11-6.5z"/></svg>',
    pause: '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><rect x="6" y="5" width="4.2" height="14" rx="1"/><rect x="13.8" y="5" width="4.2" height="14" rx="1"/></svg>',
    prev: '<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor"><rect x="5" y="6" width="2.2" height="12" rx="1"/><path d="M18.5 6.5L9.5 12l9 5.5z"/></svg>',
    next: '<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor"><rect x="16.8" y="6" width="2.2" height="12" rx="1"/><path d="M5.5 6.5L14.5 12l-9 5.5z"/></svg>',
    vol: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 6a8.5 8.5 0 0 1 0 12"/></svg>',
    mute: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="22" y1="9" x2="16" y2="15"/><line x1="16" y1="9" x2="22" y2="15"/></svg>',
    upload: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>',
    close: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/></svg>'
  };

  function injectStyles() {
    try {
      const old = doc.getElementById(STYLE_ID);
      if (old) old.remove();
    } catch (e) {}
    const st = doc.createElement('style');
    st.id = STYLE_ID;
    st.textContent = `
#${PILL_ID}, #${MODAL_ID}, #${MODAL_ID} *, #${PHONE_ROOT_ID}, #${PHONE_ROOT_ID} * {
  box-sizing: border-box;
  font-family: "PingFang SC","Noto Sans SC","Microsoft YaHei",system-ui,sans-serif;
}
#${PILL_ID} {
  position: fixed;
  right: 16px;
  bottom: calc(182px + env(safe-area-inset-bottom, 0px));
  z-index: 99974;
  width: 44px;
  height: 44px;
  border-radius: 12px;
  border: 1px solid rgba(20,35,60,0.28);
  background: #FAFBFD;
  color: #182947;
  box-shadow: 0 4px 14px rgba(15,24,42,0.18);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  touch-action: none;
  user-select: none;
  transition: transform .15s ease, box-shadow .15s ease, border-color .15s ease;
}
#${PILL_ID}[data-theme="dark"] {
  background: #1B202C;
  color: #E8EDF5;
  border-color: rgba(255,255,255,0.22);
}
#${PILL_ID}:hover {
  transform: translateY(-1px);
  box-shadow: 0 6px 18px rgba(15,24,42,0.26);
}
#${PILL_ID}.nj-bgm-dragging {
  transition: none !important;
  will-change: transform;
}
#${PILL_ID}.nj-bgm-hidden {
  display: none !important;
}
#${PILL_ID} .nj-bgm-pill-disc {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
}
#${PILL_ID}[data-playing="1"] {
  border-color: #C5A059;
}
#${PILL_ID}[data-playing="1"] .nj-bgm-pill-disc {
  color: #C5A059;
  animation: njBgmSpin 7s linear infinite;
}
#${PILL_ID} .nj-bgm-pill-dot {
  position: absolute;
  top: 5px;
  right: 5px;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #2B9FD9;
  display: none;
}
#${PILL_ID}[data-playing="1"] .nj-bgm-pill-dot { display: block; background: #22A86B; }
#${PILL_ID}[data-ducked="1"] .nj-bgm-pill-dot { display: block; background: #D9822B; }

@keyframes njBgmSpin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}
@media (prefers-reduced-motion: reduce) {
  #${PILL_ID}[data-playing="1"] .nj-bgm-pill-disc,
  .nj-bgm-disc-art[data-playing="1"] { animation: none !important; }
}

#${MODAL_ID} {
  isolation: isolate;
  transform: translate3d(0, 0, 0);
  backface-visibility: hidden;
  --bg: #F6F8FB;
  --surface: #FFFFFF;
  --surface2: #EEF2F7;
  --ink: #162235;
  --dim: #526175;
  --main: #2B78A8;
  --acc: #B89146;
  --ok: #1F8E5B;
  --warn: #C2741E;
  --danger: #B83B3B;
  --line: rgba(20,35,60,0.16);
  position: fixed;
  inset: 0;
  width: 100%;
  height: 100dvh;
  z-index: 99986;
  background: rgba(10,14,22,0.68);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: calc(14px + env(safe-area-inset-top, 0px)) calc(12px + env(safe-area-inset-right, 0px)) calc(14px + env(safe-area-inset-bottom, 0px)) calc(12px + env(safe-area-inset-left, 0px));
  overscroll-behavior: contain;
}
#${MODAL_ID}[data-theme="dark"] {
  --bg: #141822;
  --surface: #1B202E;
  --surface2: #232A3B;
  --ink: #EEF2F8;
  --dim: #9CA7BA;
  --main: #4CA8DC;
  --acc: #D4AA5A;
  --ok: #38C17C;
  --warn: #E89D46;
  --danger: #E06666;
  --line: rgba(232,238,248,0.15);
}
#${MODAL_ID}.nj-bgm-hidden { display: none !important; }

#${MODAL_ID} .nj-bgm-dialog {
  width: min(440px, 100%);
  max-height: min(680px, calc(100dvh - 36px));
  background: var(--bg);
  color: var(--ink);
  border: 1px solid var(--line);
  border-radius: 14px;
  box-shadow: 0 18px 46px rgba(0,0,0,0.42);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
#${MODAL_ID} .nj-bgm-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 11px 14px;
  background: var(--surface);
  border-bottom: 1px solid var(--line);
  flex-shrink: 0;
}
#${MODAL_ID} .nj-bgm-head-title {
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 14px;
  font-weight: 700;
  color: var(--ink);
}
#${MODAL_ID} .nj-bgm-head-sub {
  font-size: 11px;
  color: var(--dim);
  font-weight: 400;
}
#${MODAL_ID} .nj-bgm-close {
  border: 1px solid var(--line);
  background: var(--surface2);
  color: var(--ink);
  width: 28px;
  height: 28px;
  border-radius: 8px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}
#${MODAL_ID} .nj-bgm-body {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: 12px;
}

/* 共享内部面板（弹窗与随身小手机复用同一套语义 token） */
.nj-bgm-root {
  --bg: var(--nj-bg, #F6F8FB);
  --surface: var(--nj-card, #FFFFFF);
  --surface2: var(--nj-chip, #EEF2F7);
  --ink: var(--nj-ink, #162235);
  --dim: var(--nj-muted, #526175);
  --main: var(--nj-main, #2B78A8);
  --acc: var(--nj-acc, #B89146);
  --ok: #1F8E5B;
  --warn: #C2741E;
  --danger: #B83B3B;
  --line: var(--nj-line, rgba(20,35,60,0.16));
  display: flex;
  flex-direction: column;
  gap: 10px;
  color: var(--ink);
  font-size: 12.5px;
  line-height: 1.45;
}
#${MODAL_ID} .nj-bgm-root {
  --bg: inherit;
  --surface: inherit;
  --surface2: inherit;
  --ink: inherit;
  --dim: inherit;
  --main: inherit;
  --acc: inherit;
  --ok: inherit;
  --warn: inherit;
  --danger: inherit;
  --line: inherit;
}

.nj-bgm-card {
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 10px;
  padding: 10px 12px;
}
.nj-bgm-now {
  display: flex;
  align-items: center;
  gap: 11px;
}
.nj-bgm-disc-art {
  width: 48px;
  height: 48px;
  flex-shrink: 0;
  border-radius: 50%;
  background: radial-gradient(circle at 50% 50%, var(--acc) 0 18%, #181C24 19% 38%, #262C38 39% 41%, #151820 42% 100%);
  border: 2px solid var(--line);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #FFF;
}
.nj-bgm-disc-art[data-playing="1"] {
  animation: njBgmSpin 9s linear infinite;
  border-color: var(--acc);
}
.nj-bgm-now-meta {
  flex: 1;
  min-width: 0;
}
.nj-bgm-now-title {
  font-size: 13.5px;
  font-weight: 700;
  color: var(--ink);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.nj-bgm-now-sub {
  font-size: 11.5px;
  color: var(--dim);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  margin-top: 2px;
}
.nj-bgm-badge {
  display: inline-block;
  padding: 1px 6px;
  border-radius: 4px;
  font-size: 10.5px;
  font-weight: 600;
  background: var(--surface2);
  color: var(--main);
  border: 1px solid var(--line);
  margin-right: 5px;
}
.nj-bgm-badge.acc { color: var(--acc); }
.nj-bgm-badge.warn { color: var(--warn); }

.nj-bgm-banner {
  margin-top: 8px;
  padding: 6px 9px;
  border-radius: 7px;
  font-size: 11.5px;
  background: var(--surface2);
  border-left: 3px solid var(--main);
  color: var(--ink);
}
.nj-bgm-banner.warn { border-left-color: var(--warn); }
.nj-bgm-banner.err { border-left-color: var(--danger); }

.nj-bgm-progress {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 9px;
  font-size: 11px;
  color: var(--dim);
  font-variant-numeric: tabular-nums;
}
.nj-bgm-range {
  flex: 1;
  min-width: 0;
  accent-color: var(--main);
  cursor: pointer;
  height: 4px;
}

.nj-bgm-controls {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  margin-top: 10px;
  flex-wrap: wrap;
}
.nj-bgm-ctrl-group {
  display: flex;
  align-items: center;
  gap: 6px;
}
.nj-bgm-btn {
  border: 1px solid var(--line);
  background: var(--surface2);
  color: var(--ink);
  border-radius: 8px;
  padding: 5px 9px;
  font-size: 12px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  line-height: 1.2;
}
.nj-bgm-btn:hover { border-color: var(--main); }
.nj-bgm-btn.primary {
  background: var(--main);
  color: #FFFFFF;
  border-color: var(--main);
  font-weight: 600;
}
.nj-bgm-btn.danger { color: var(--danger); border-color: var(--danger); }
.nj-bgm-btn.sm { padding: 3px 7px; font-size: 11px; border-radius: 6px; }
.nj-bgm-btn.icon { width: 32px; height: 32px; padding: 0; }
.nj-bgm-btn.play-main { width: 38px; height: 38px; border-radius: 50%; padding: 0; }

.nj-bgm-vol-wrap {
  display: flex;
  align-items: center;
  gap: 6px;
  flex: 1;
  min-width: 110px;
  max-width: 165px;
}

.nj-bgm-tabs {
  display: flex;
  gap: 6px;
}
.nj-bgm-tab {
  flex: 1;
  border: 1px solid var(--line);
  background: var(--surface);
  color: var(--dim);
  border-radius: 8px;
  padding: 6px 8px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  text-align: center;
}
.nj-bgm-tab.on {
  background: var(--main);
  color: #FFFFFF;
  border-color: var(--main);
}

.nj-bgm-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  margin-bottom: 8px;
}
.nj-bgm-chip {
  border: 1px solid var(--line);
  background: var(--surface2);
  color: var(--dim);
  border-radius: 99px;
  padding: 3px 9px;
  font-size: 11px;
  cursor: pointer;
}
.nj-bgm-chip.on {
  background: var(--acc);
  color: #FFFFFF;
  border-color: var(--acc);
}

.nj-bgm-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.nj-bgm-item {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 7px 9px;
  border-radius: 8px;
  border: 1px solid var(--line);
  background: var(--surface);
}
.nj-bgm-item.active {
  border-color: var(--main);
  box-shadow: inset 3px 0 0 var(--main);
}
.nj-bgm-item.disabled { opacity: 0.56; }
.nj-bgm-item-main {
  flex: 1;
  min-width: 0;
  cursor: pointer;
}
.nj-bgm-item-title {
  font-size: 12.5px;
  font-weight: 600;
  color: var(--ink);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.nj-bgm-item-sub {
  font-size: 11px;
  color: var(--dim);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.nj-bgm-item-ops {
  display: flex;
  align-items: center;
  gap: 4px;
  flex-shrink: 0;
}
#${PHONE_ROOT_ID} .nj-bgm-item {
  flex-wrap: wrap;
  row-gap: 6px;
}
#${PHONE_ROOT_ID} .nj-bgm-item-main {
  flex: 1 1 150px;
}
#${PHONE_ROOT_ID} .nj-bgm-item-ops {
  margin-left: auto;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 3px;
}
@media (max-width: 420px) {
  .nj-bgm-item {
    flex-wrap: wrap;
    row-gap: 6px;
  }
  .nj-bgm-item-main {
    flex: 1 1 160px;
  }
  .nj-bgm-item-ops {
    margin-left: auto;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: 3px;
  }
}

.nj-bgm-dropzone {
  border: 1.5px dashed var(--main);
  border-radius: 10px;
  padding: 16px 12px;
  text-align: center;
  background: var(--surface2);
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
}
.nj-bgm-dropzone.dragover {
  border-color: var(--acc);
  background: var(--surface);
}
.nj-bgm-field {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-top: 8px;
}
.nj-bgm-field label {
  font-size: 11.5px;
  color: var(--dim);
}
.nj-bgm-input, .nj-bgm-select {
  width: 100%;
  border: 1px solid var(--line);
  background: var(--bg);
  color: var(--ink);
  border-radius: 7px;
  padding: 6px 8px;
  font-size: 12px;
  outline: none;
}
.nj-bgm-input:focus, .nj-bgm-select:focus {
  border-color: var(--main);
}
.nj-bgm-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 6px 0;
  border-bottom: 1px solid var(--line);
}
.nj-bgm-row:last-child { border-bottom: none; }
.nj-bgm-edit-box {
  margin-top: 6px;
  padding: 8px;
  border-radius: 8px;
  background: var(--surface2);
  border: 1px solid var(--line);
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.nj-bgm-empty {
  text-align: center;
  padding: 16px 10px;
  color: var(--dim);
  font-size: 12px;
}
`;
    doc.head.appendChild(st);
  }

  // =========================================================================
  // 10. 统一面板渲染（弹窗抽屉 + 随身小手机共用，0 内联事件）
  // =========================================================================
  function renderPlayerHtml(inPhone) {
    const cur = _tracks.get(state.currentTrackId) || listTracks({ onlyEnabled: true })[0] || null;
    const isPlaying = state.playing && !isDucked();
    const curTitle = cur ? cur.title : '未选择曲目';
    const curArtist = cur ? cur.artist : '可先点击播放内置氛围，或导入本地音频';
    const curSource = cur ? cur.sourceTag : '留声机';
    const curDist = cur ? getTrackEffectiveDistrict(cur) : '';
    const execSpec = readStoredExecutionTrack();
    const curIsExec = !!(cur && execSpec && execSpec.id === cur.id);
    const curCanExec = !!(cur && (cur.kind === 'cloud' || cur.kind === 'url'));
    const amb = getAmbienceState();
    const weatherTag = amb.weatherOverlay === 'rain' ? '+雨幕' : (amb.weatherOverlay === 'wind' ? '+寒风' : (amb.weatherOverlay === 'night' ? '+夜虫' : ''));
    const moodButtonsHtml = cfg.mode === 'mood'
      ? `<div class="nj-bgm-chips" style="margin-top:8px;">${Array.from(_moodRules.keys()).map(m => `<button type="button" class="nj-bgm-chip${state.currentMood === m ? ' on' : ''}" data-bgm-act="set-mood" data-mood="${esc(m)}">${esc(m)}</button>`).join('')}</div>`
      : '';

    let bannerHtml = '';
    if (isDucked()) {
      bannerHtml = `<div class="nj-bgm-banner warn">⏸ ${esc(getDuckReason())}</div>`;
    } else if (state.lastError) {
      bannerHtml = `<div class="nj-bgm-banner err">⚠ ${esc(state.lastError)}</div>`;
    } else if (state.statusNotice) {
      bannerHtml = `<div class="nj-bgm-banner">♪ ${esc(state.statusNotice)}</div>`;
    }

    const dur = Math.max(0, Number(state.duration) || 0);
    const curT = Math.min(dur || 0, Math.max(0, Number(state.currentTime) || 0));

    const nowCard = `
      <div class="nj-bgm-card">
        <div class="nj-bgm-now">
          <div class="nj-bgm-disc-art" data-playing="${isPlaying ? '1' : '0'}">${SVG.vinyl}</div>
          <div class="nj-bgm-now-meta">
            <div class="nj-bgm-now-title">${esc(curTitle)}</div>
            <div class="nj-bgm-now-sub">
              <span class="nj-bgm-badge">${esc(curSource)}</span>
              ${curDist ? `<span class="nj-bgm-badge acc">${esc(curDist)}</span>` : ''}
              ${cfg.mode === 'mood' ? `<span class="nj-bgm-badge acc">${esc(state.currentMood)}</span>` : ''}
              ${curIsExec ? `<span class="nj-bgm-badge acc">⚔ 处刑曲</span>` : ''}
              <span>${esc(curArtist)}</span>
            </div>
          </div>
        </div>
        ${bannerHtml}
        <div class="nj-bgm-progress">
          <span data-bgm-curtime>${fmtTime(curT)}</span>
          <input type="range" class="nj-bgm-range" data-bgm-act="seek" min="0" max="${dur > 0 ? Math.floor(dur) : 100}" value="${dur > 0 ? Math.floor(curT) : 0}" ${dur > 0 ? '' : 'disabled'}>
          <span data-bgm-durtime>${dur > 0 ? fmtTime(dur) : '--:--'}</span>
        </div>
        <div class="nj-bgm-controls">
          <div class="nj-bgm-ctrl-group">
            <button type="button" class="nj-bgm-btn icon" data-bgm-act="prev" title="上一首">${SVG.prev}</button>
            <button type="button" class="nj-bgm-btn primary play-main" data-bgm-act="toggle" title="${isPlaying ? '暂停' : '播放'}">${isPlaying ? SVG.pause : SVG.play}</button>
            <button type="button" class="nj-bgm-btn icon" data-bgm-act="next" title="下一首">${SVG.next}</button>
            <button type="button" class="nj-bgm-btn sm" data-bgm-act="cycle-mode" title="切换播放模式">${esc(MODE_LABELS[cfg.mode] || '列表循环')}</button>
          </div>
          <div class="nj-bgm-vol-wrap">
            <button type="button" class="nj-bgm-btn icon" data-bgm-act="mute" title="${cfg.muted ? '取消静音' : '静音'}">${cfg.muted || cfg.volume === 0 ? SVG.mute : SVG.vol}</button>
            <input type="range" class="nj-bgm-range" data-bgm-act="volume" min="0" max="100" value="${cfg.muted ? 0 : cfg.volume}">
            <span data-bgm-voltext style="min-width:28px;text-align:right;font-size:11px;color:var(--dim);">${cfg.muted ? '0%' : (cfg.volume + '%')}</span>
          </div>
        </div>
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:8px;padding-top:8px;border-top:1px dashed var(--line);flex-wrap:wrap;">
          <div style="display:flex;align-items:center;gap:6px;flex:1;min-width:170px;">
            <button type="button" class="nj-bgm-btn sm${cfg.ambienceEnabled ? ' primary' : ''}" data-bgm-act="toggle-ambience" title="叠加程序化大区/天气环境音">${cfg.ambienceEnabled ? '🍃 环境音开' : '🍃 环境音'}</button>
            <span style="font-size:11px;color:var(--dim);white-space:nowrap;">${esc(amb.activeLabel + weatherTag)}</span>
            <input type="range" class="nj-bgm-range" data-bgm-act="ambience-volume" min="0" max="100" value="${cfg.ambienceVolume}" style="max-width:74px;" title="环境音量">
          </div>
          ${curCanExec ? `<button type="button" class="nj-bgm-btn sm${curIsExec ? ' primary' : ''}" data-bgm-act="pin-execution" data-id="${esc(cur.id)}" title="战斗反杀/晶核逆转时自动切换此曲">${curIsExec ? '⚔ 处刑曲✓' : '⚔ 设为处刑曲'}</button>` : ''}
        </div>
        ${moodButtonsHtml}
      </div>`;

    const tabsHtml = `
      <div class="nj-bgm-tabs">
        <button type="button" class="nj-bgm-tab${state.activeTab === 'tracks' ? ' on' : ''}" data-bgm-act="tab" data-tab="tracks">曲库 (${_tracks.size})</button>
        <button type="button" class="nj-bgm-tab${state.activeTab === 'import' ? ' on' : ''}" data-bgm-act="tab" data-tab="import">自导音频</button>
        <button type="button" class="nj-bgm-tab${state.activeTab === 'settings' ? ' on' : ''}" data-bgm-act="tab" data-tab="settings">设置</button>
      </div>`;

    let bodyHtml = '';
    if (state.activeTab === 'tracks') {
      const playlists = Array.from(_playlists.values()).sort((a, b) => a.order - b.order);
      const chipsHtml = playlists.map(pl => {
        const cnt = listTracks({ playlist: pl.id }).length;
        if (pl.id !== 'all' && pl.id !== 'local' && pl.id !== 'builtin' && cnt === 0) return '';
        return `<button type="button" class="nj-bgm-chip${state.activePlaylist === pl.id ? ' on' : ''}" data-bgm-act="filter-pl" data-pl="${esc(pl.id)}">${esc(pl.title)} (${cnt})</button>`;
      }).join('');

      const list = listTracks({ playlist: state.activePlaylist });
      const itemsHtml = list.length ? list.map(tr => {
        const active = tr.id === state.currentTrackId;
        const canDel = tr.kind !== 'builtin_synth';
        const isLocal = tr.kind === 'local';
        const isEditing = state.editingTrackId === tr.id;
        const distOpts = getDistrictOptions(tr.district).map(d => `<option value="${esc(d)}"${tr.district === d ? ' selected' : ''}>${esc(d || '通用（不限大区）')}</option>`).join('');
        const editBox = isEditing ? `
          <div class="nj-bgm-edit-box" data-bgm-edit-id="${esc(tr.id)}">
            <input type="text" class="nj-bgm-input" data-bgm-field="edit-title" value="${esc(tr.title)}" placeholder="曲目名称">
            <input type="text" class="nj-bgm-input" data-bgm-field="edit-artist" value="${esc(tr.artist)}" placeholder="作者 / 来源备注">
            <select class="nj-bgm-select" data-bgm-field="edit-district">${distOpts}</select>
            <div style="display:flex;gap:6px;justify-content:flex-end;">
              <button type="button" class="nj-bgm-btn sm" data-bgm-act="edit-cancel">取消</button>
              <button type="button" class="nj-bgm-btn sm primary" data-bgm-act="edit-save" data-id="${esc(tr.id)}">保存</button>
            </div>
          </div>` : '';

        return `
          <div>
            <div class="nj-bgm-item${active ? ' active' : ''}${tr.enabled ? '' : ' disabled'}">
              <input type="checkbox" data-bgm-act="toggle-track" data-id="${esc(tr.id)}" ${tr.enabled ? 'checked' : ''} title="参与循环播放">
              <div class="nj-bgm-item-main" data-bgm-act="play-id" data-id="${esc(tr.id)}">
                <div class="nj-bgm-item-title">${active && isPlaying ? '▶ ' : ''}${esc(tr.title)}</div>
                <div class="nj-bgm-item-sub">
                  <span class="nj-bgm-badge">${esc(tr.sourceTag)}</span>
                  ${tr.district ? `<span class="nj-bgm-badge acc">${esc(tr.district)}</span>` : ''}
                  ${esc(tr.artist)}${tr.size ? (' · ' + fmtBytes(tr.size)) : ''}
                </div>
              </div>
              <div class="nj-bgm-item-ops">
                ${(tr.kind === 'cloud' || tr.kind === 'url') ? `<button type="button" class="nj-bgm-btn sm${execSpec && execSpec.id === tr.id ? ' primary' : ''}" data-bgm-act="pin-execution" data-id="${esc(tr.id)}" title="设为战斗反杀处刑曲">⚔</button>` : ''}
                ${isLocal ? `<button type="button" class="nj-bgm-btn sm" data-bgm-act="move-up" data-id="${esc(tr.id)}" title="上移">↑</button><button type="button" class="nj-bgm-btn sm" data-bgm-act="move-down" data-id="${esc(tr.id)}" title="下移">↓</button>` : ''}
                <button type="button" class="nj-bgm-btn sm" data-bgm-act="edit-open" data-id="${esc(tr.id)}" title="重命名 / 绑定大区">编</button>
                ${canDel ? `<button type="button" class="nj-bgm-btn sm danger" data-bgm-act="remove-track" data-id="${esc(tr.id)}" title="移除">删</button>` : ''}
              </div>
            </div>
            ${editBox}
          </div>`;
      }).join('') : `<div class="nj-bgm-empty">当前分类还没有曲目，可切到「自导音频」导入本地 MP3/OGG/WAV。</div>`;

      bodyHtml = `
        <div class="nj-bgm-card">
          <div class="nj-bgm-chips">${chipsHtml}</div>
          <div class="nj-bgm-list">${itemsHtml}</div>
        </div>`;
    } else if (state.activeTab === 'import') {
      const distOpts = getDistrictOptions().map(d => `<option value="${esc(d)}">${esc(d || '通用（全部大区均可播放）')}</option>`).join('');
      bodyHtml = `
        <div class="nj-bgm-card">
          <div style="font-weight:700;margin-bottom:6px;">导入本地音乐（刷新不丢失）</div>
          <div class="nj-bgm-dropzone" data-bgm-act="pick-files" data-bgm-dropzone="1">
            ${SVG.upload}
            <div style="font-weight:600;">点击选择或拖放音频文件到这里</div>
            <div style="font-size:11px;color:var(--dim);">支持多选 .mp3 / .ogg / .wav / .m4a / .flac / .webm，直接保存在浏览器本地库（IndexedDB）</div>
          </div>
          <div style="display:flex;align-items:center;justify-content:space-between;margin-top:8px;font-size:11.5px;color:var(--dim);">
            <span>已存本地曲目：<b>${state.localTrackCount}</b> 首（${fmtBytes(state.localStorageBytes)}）</span>
            ${state.localTrackCount > 0
              ? (state.confirmClearLocal
                ? `<span style="display:inline-flex;gap:5px;"><button type="button" class="nj-bgm-btn sm danger" data-bgm-act="clear-local-confirm">确认清空</button><button type="button" class="nj-bgm-btn sm" data-bgm-act="clear-local-cancel">取消</button></span>`
                : `<button type="button" class="nj-bgm-btn sm danger" data-bgm-act="clear-local-ask">清空本地库</button>`)
              : ''}
          </div>
        </div>
        <div class="nj-bgm-card">
          <div style="font-weight:700;margin-bottom:4px;">添加音频外链直连</div>
          <div style="font-size:11px;color:var(--dim);">可直接粘贴个人图床 / Cloudflare Workers / 本地酒馆 public 目录的音频地址</div>
          <div class="nj-bgm-field">
            <label>音频直链 URL *</label>
            <input type="url" class="nj-bgm-input" data-bgm-field="url-addr" placeholder="https://example.com/bgm/hisouten.mp3">
          </div>
          <div class="nj-bgm-field">
            <label>曲名（留空自动取文件名）</label>
            <input type="text" class="nj-bgm-input" data-bgm-field="url-title" placeholder="例如：有顶天变 / 绯想天">
          </div>
          <div class="nj-bgm-field">
            <label>备注 / 来源（可选）</label>
            <input type="text" class="nj-bgm-input" data-bgm-field="url-artist" placeholder="例如：东方绯想天 / 魔法少女小圆">
          </div>
          <div class="nj-bgm-field">
            <label>绑定大区（「随区切歌」模式优先播）</label>
            <select class="nj-bgm-select" data-bgm-field="url-district">${distOpts}</select>
          </div>
          <div style="margin-top:9px;display:flex;justify-content:flex-end;">
            <button type="button" class="nj-bgm-btn primary" data-bgm-act="add-url">添加到曲库</button>
          </div>
        </div>`;
    } else {
      const cloudText = {
        idle: '未检查',
        loading: '拉取中…',
        ready: `已载入 ${state.cloudTrackCount} 首云端曲目`,
        empty: '云端目录暂未上传 manifest.json（不影响本地导入与内置曲）',
        offline: '离线或地址不可达（已自动回退本地与内置曲）'
      }[state.cloudStatus] || state.cloudStatus;

      bodyHtml = `
        <div class="nj-bgm-card">
          <div class="nj-bgm-row">
            <div>
              <div style="font-weight:600;">启用全局日常氛围音乐</div>
              <div style="font-size:11px;color:var(--dim);">平时推进剧情时播放；进入战斗自动淡出让位，战斗BGM原样不动</div>
            </div>
            <input type="checkbox" data-bgm-act="set-enabled" ${cfg.enabled ? 'checked' : ''}>
          </div>
          <div class="nj-bgm-row">
            <div>
              <div style="font-weight:600;">显示悬浮黑胶按钮</div>
              <div style="font-size:11px;color:var(--dim);">隐藏后仍可在「小手机 → 留声机」或玩法栏打开</div>
            </div>
            <input type="checkbox" data-bgm-act="set-pill" ${cfg.showPill ? 'checked' : ''}>
          </div>
          <div class="nj-bgm-row">
            <div>
              <div style="font-weight:600;">切出标签页自动暂停</div>
              <div style="font-size:11px;color:var(--dim);">切回窗口后自动平滑恢复，节省手机电量</div>
            </div>
            <input type="checkbox" data-bgm-act="set-hidden-pause" ${cfg.pauseOnHidden ? 'checked' : ''}>
          </div>
          <div class="nj-bgm-row">
            <div>
              <div style="font-weight:600;">随情切歌自动识别剧情情绪</div>
              <div style="font-size:11px;color:var(--dim);">「随情切歌」模式下根据剧情关键词与世界状态自动切换曲池</div>
            </div>
            <input type="checkbox" data-bgm-act="set-mood-auto" ${cfg.moodAutoRoute ? 'checked' : ''}>
          </div>
        </div>
        <div class="nj-bgm-card">
          <div style="font-weight:700;margin-bottom:4px;">双层环境音与战斗处刑曲</div>
          <div class="nj-bgm-field">
            <label>环境音声景预设（零下载实时合成）</label>
            <select class="nj-bgm-select" data-bgm-act="set-ambience-profile">
              <option value="auto"${cfg.ambienceProfile === 'auto' ? ' selected' : ''}>自动随大区与天气（当前：${esc(amb.activeLabel + weatherTag)}）</option>
              ${Object.keys(AMBIENCE_PROFILES).map(k => `<option value="${esc(k)}"${cfg.ambienceProfile === k ? ' selected' : ''}>${esc(AMBIENCE_PROFILES[k].label)}</option>`).join('')}
            </select>
          </div>
          <div class="nj-bgm-row" style="margin-top:8px;">
            <div>
              <div style="font-weight:600;">⚔ 反客为主处刑曲</div>
              <div style="font-size:11px;color:var(--dim);">${execSpec ? ('当前已指定：' + esc(execSpec.title)) : '未指定（默认使用「恋色マスタースパーク」）'}</div>
            </div>
            ${execSpec ? '<button type="button" class="nj-bgm-btn sm danger" data-bgm-act="clear-execution">恢复默认</button>' : ''}
          </div>
        </div>
        <div class="nj-bgm-card">
          <div style="font-weight:700;margin-bottom:4px;">作者云端曲库清单（零改包扩展）</div>
          <div style="font-size:11px;color:var(--dim);">状态：${esc(cloudText)}</div>
          <div class="nj-bgm-field">
            <label>云端音频基准目录（留空使用默认 Workers 源）</label>
            <input type="url" class="nj-bgm-input" data-bgm-field="base-url" value="${esc(cfg.audioBaseUrl || '')}" placeholder="${esc(DEFAULT_CLOUD_BASE)}">
          </div>
          <div style="margin-top:8px;display:flex;gap:6px;justify-content:flex-end;">
            <button type="button" class="nj-bgm-btn sm" data-bgm-act="save-base-reload">保存并刷新云端清单</button>
          </div>
        </div>`;
    }

    return `<div class="nj-bgm-root${inPhone ? ' nj-bgm-in-phone' : ''}" data-bgm-surface="${inPhone ? 'phone' : 'modal'}">${nowCard}${tabsHtml}${bodyHtml}</div>`;
  }

  // =========================================================================
  // 11. DOM 挂载、移动端安全区拖拽防漂移与懒加载弹窗
  // =========================================================================
  function ensureFileInput() {
    let inp = doc.getElementById(FILE_INPUT_ID);
    if (inp) return inp;
    inp = doc.createElement('input');
    inp.id = FILE_INPUT_ID;
    inp.type = 'file';
    inp.multiple = true;
    inp.accept = 'audio/*,.mp3,.ogg,.wav,.m4a,.flac,.webm,.aac,.opus';
    inp.style.display = 'none';
    inp.addEventListener('change', async () => {
      const files = inp.files ? Array.from(inp.files) : [];
      inp.value = '';
      if (!files.length) return;
      const res = await importLocalFiles(files);
      if (res.added.length && !state.playing && cfg.enabled && !isDucked()) {
        state.activeTab = 'tracks';
        state.activePlaylist = 'local';
        playTrackInternal(res.added[0], { fadeMs: 500 });
      }
    });
    doc.documentElement.appendChild(inp);
    return inp;
  }

  function getViewportSize() {
    const vv = P.visualViewport;
    const w = (vv && vv.width) ? Math.round(vv.width) : (P.innerWidth || doc.documentElement.clientWidth || 1024);
    const h = (vv && vv.height) ? Math.round(vv.height) : (P.innerHeight || doc.documentElement.clientHeight || 768);
    return { w, h };
  }

  function clampPillIntoViewport(pill) {
    if (!pill) return;
    const { w, h } = getViewportSize();
    const size = 44;
    const minRight = 10;
    const maxRight = Math.max(minRight, w - size - 10);
    const minBottom = w <= 640 ? 84 : 18;
    const maxBottom = Math.max(minBottom, h - size - 16);

    const saved = cfg.pillPos;
    let right = saved && Number.isFinite(Number(saved.right)) ? Number(saved.right) : 16;
    let bottom = saved && Number.isFinite(Number(saved.bottom)) ? Number(saved.bottom) : 182;

    right = clamp(right, minRight, maxRight);
    bottom = clamp(bottom, minBottom, maxBottom);
    pill.style.left = 'auto';
    pill.style.top = 'auto';
    pill.style.right = Math.round(right) + 'px';
    pill.style.bottom = Math.round(bottom) + 'px';
  }

  function syncPillBattleVisibility() {
    const pill = doc.getElementById(PILL_ID);
    if (!pill) return;
    const hideForBattle = _battleBgm.active || _duckTokens.has('battle') || detectBattleActiveNow();
    const shouldShow = cfg.showPill && !hideForBattle;
    pill.classList.toggle('nj-bgm-hidden', !shouldShow);
    pill.setAttribute('data-playing', state.playing && !isDucked() ? '1' : '0');
    pill.setAttribute('data-ducked', isDucked() ? '1' : '0');
    pill.setAttribute('data-theme', isDarkTheme() ? 'dark' : 'light');
  }

  function syncPillVisibility() {
    syncPillBattleVisibility();
  }

  function ensurePill() {
    let pill = doc.getElementById(PILL_ID);
    if (pill) return pill;
    pill = doc.createElement('button');
    pill.id = PILL_ID;
    pill.type = 'button';
    pill.title = '全局氛围音乐 · 留声机（点击打开，长按拖拽）';
    pill.setAttribute('aria-label', '全局氛围音乐 · 留声机');
    pill.innerHTML = `<span class="nj-bgm-pill-disc">${SVG.vinyl}</span><span class="nj-bgm-pill-dot"></span>`;

    // 拖拽逻辑（>=8px 才视为拖拽，防止移动端轻点误判）
    let dragState = null;
    pill.addEventListener('pointerdown', (ev) => {
      if (ev.button != null && ev.button !== 0) return;
      const rect = pill.getBoundingClientRect();
      const { w, h } = getViewportSize();
      dragState = {
        pointerId: ev.pointerId,
        startX: ev.clientX,
        startY: ev.clientY,
        startRight: w - rect.right,
        startBottom: h - rect.bottom,
        moved: false
      };
      try { pill.setPointerCapture(ev.pointerId); } catch (e) {}
    });
    pill.addEventListener('pointermove', (ev) => {
      if (!dragState || ev.pointerId !== dragState.pointerId) return;
      const dx = ev.clientX - dragState.startX;
      const dy = ev.clientY - dragState.startY;
      if (!dragState.moved && Math.hypot(dx, dy) < 8) return;
      dragState.moved = true;
      pill.classList.add('nj-bgm-dragging');
      const { w, h } = getViewportSize();
      const minBottom = w <= 640 ? 84 : 18;
      const nextRight = clamp(dragState.startRight - dx, 10, Math.max(10, w - 54));
      const nextBottom = clamp(dragState.startBottom - dy, minBottom, Math.max(minBottom, h - 60));
      pill.style.right = Math.round(nextRight) + 'px';
      pill.style.bottom = Math.round(nextBottom) + 'px';
      cfg.pillPos = { right: Math.round(nextRight), bottom: Math.round(nextBottom) };
    });
    const finishDrag = (ev) => {
      if (!dragState || ev.pointerId !== dragState.pointerId) return;
      const wasMoved = dragState.moved;
      dragState = null;
      pill.classList.remove('nj-bgm-dragging');
      try { pill.releasePointerCapture(ev.pointerId); } catch (e) {}
      if (wasMoved) {
        saveConfig();
      } else {
        toggleDrawer();
      }
    };
    pill.addEventListener('pointerup', finishDrag);
    pill.addEventListener('pointercancel', finishDrag);

    doc.documentElement.appendChild(pill);
    clampPillIntoViewport(pill);
    syncPillBattleVisibility();
    return pill;
  }

  function ensureModalShell() {
    let modal = doc.getElementById(MODAL_ID);
    if (modal) return modal;
    modal = doc.createElement('div');
    modal.id = MODAL_ID;
    modal.className = 'nj-bgm-hidden';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-label', '全局氛围音乐 · 留声机');
    (doc.documentElement || doc.body).appendChild(modal);
    return modal;
  }

  function ensureSharedScrollLock() {
    if (P && P.__njScrollLock && (P.__njScrollLock._v2 || Number(P.__njScrollLock.version || 0) >= 2) && typeof P.__njScrollLock.acquire === 'function') return P.__njScrollLock;
    const prev = (P && P.__njScrollLock && typeof P.__njScrollLock.acquire === 'function') ? P.__njScrollLock : null;
    const tokens = new Set();
    let saved = null;
    const restoreScroll = () => {
      if (saved === null) return;
      try {
        if (doc && doc.body) {
          doc.body.style.overflow = saved.bodyOverflow;
          doc.body.style.overscrollBehavior = saved.bodyOverscroll;
        }
        if (doc && doc.documentElement) {
          doc.documentElement.style.overflow = saved.htmlOverflow;
          doc.documentElement.style.overscrollBehavior = saved.htmlOverscroll;
        }
      } catch (e) {}
      saved = null;
    };
    const applyLock = () => {
      if (saved !== null) return;
      try {
        saved = {
          bodyOverflow: (doc && doc.body) ? (doc.body.style.overflow || '') : '',
          bodyOverscroll: (doc && doc.body) ? (doc.body.style.overscrollBehavior || '') : '',
          htmlOverflow: (doc && doc.documentElement) ? (doc.documentElement.style.overflow || '') : '',
          htmlOverscroll: (doc && doc.documentElement) ? (doc.documentElement.style.overscrollBehavior || '') : ''
        };
        if (doc && doc.body) {
          doc.body.style.overflow = 'hidden';
          doc.body.style.overscrollBehavior = 'none';
        }
        if (doc && doc.documentElement) {
          doc.documentElement.style.overflow = 'hidden';
          doc.documentElement.style.overscrollBehavior = 'none';
        }
      } catch (e) {}
    };
    const onUnloadFallback = () => {
      tokens.clear();
      restoreScroll();
    };
    try { if (P && typeof P.addEventListener === 'function') P.addEventListener('beforeunload', onUnloadFallback); } catch (e) {}
    try { if (window && window !== P && typeof window.addEventListener === 'function') window.addEventListener('beforeunload', onUnloadFallback); } catch (e) {}
    const api = {
      _v2: true,
      version: 2,
      acquire(token) {
        const key = String(token || ('lock_' + Date.now()));
        if (tokens.has(key)) return key;
        if (tokens.size === 0) applyLock();
        if (prev) { try { prev.acquire(key); } catch (e) {} }
        tokens.add(key);
        return key;
      },
      release(token) {
        const key = String(token || '');
        if (prev) { try { prev.release(key); } catch (e) {} }
        if (!key || !tokens.has(key)) return false;
        tokens.delete(key);
        if (tokens.size === 0) restoreScroll();
        return true;
      },
      releaseAll() {
        if (prev && typeof prev.releaseAll === 'function') { try { prev.releaseAll(); } catch (e) {} }
        onUnloadFallback();
      },
      count() { return tokens.size; }
    };
    try { if (P) P.__njScrollLock = api; } catch (e) {}
    return api;
  }

  function renderModal() {
    const modal = ensureModalShell();
    if (!state.drawerOpen) {
      try { ensureSharedScrollLock().release('nj_bgm_modal'); } catch (e) {}
      modal.classList.add('nj-bgm-hidden');
      // 懒卸载：关闭时清空内部 DOM，零常驻节点
      if (modal.childNodes.length) modal.innerHTML = '';
      return;
    }
    try { ensureSharedScrollLock().acquire('nj_bgm_modal'); } catch (e) {}
    modal.setAttribute('data-theme', isDarkTheme() ? 'dark' : 'light');
    modal.classList.remove('nj-bgm-hidden');
    const prevBody = modal.querySelector('.nj-bgm-body');
    const prevScroll = prevBody ? prevBody.scrollTop : 0;
    modal.innerHTML = `
      <div class="nj-bgm-dialog" data-bgm-dialog="1">
        <div class="nj-bgm-head">
          <div class="nj-bgm-head-title">
            ${SVG.vinyl}
            <span>全局留声机</span>
            <span class="nj-bgm-head-sub">日常氛围 · 战斗自动让位</span>
          </div>
          <button type="button" class="nj-bgm-close" data-bgm-act="close-modal" title="关闭">${SVG.close}</button>
        </div>
        <div class="nj-bgm-body">${renderPlayerHtml(false)}</div>
      </div>`;
    const nextBody = modal.querySelector('.nj-bgm-body');
    if (nextBody && prevScroll > 0) nextBody.scrollTop = prevScroll;
  }

  function renderPhoneSurfaceIfMounted() {
    const hostEl = doc.getElementById(PHONE_ROOT_ID);
    if (!hostEl) return;
    hostEl.innerHTML = renderPlayerHtml(true);
  }

  function scheduleUiSync() {
    if (_cleaned || _uiSyncScheduled) return;
    _uiSyncScheduled = true;
    setTimeout(() => {
      _uiSyncScheduled = false;
      if (_cleaned) return;
      syncPillBattleVisibility();
      if (state.drawerOpen) renderModal();
      renderPhoneSurfaceIfMounted();
    }, 16);
  }

  function syncProgressOnly() {
    const roots = [doc.getElementById(MODAL_ID), doc.getElementById(PHONE_ROOT_ID)];
    const dur = Math.max(0, Number(state.duration) || 0);
    const curT = Math.min(dur || 0, Math.max(0, Number(state.currentTime) || 0));
    roots.forEach(root => {
      if (!root) return;
      const cEl = root.querySelector('[data-bgm-curtime]');
      const dEl = root.querySelector('[data-bgm-durtime]');
      const rEl = root.querySelector('input[data-bgm-act="seek"]');
      if (cEl) cEl.textContent = fmtTime(curT);
      if (dEl) dEl.textContent = dur > 0 ? fmtTime(dur) : '--:--';
      if (rEl && doc.activeElement !== rEl) {
        if (dur > 0) {
          rEl.disabled = false;
          rEl.max = String(Math.floor(dur));
          rEl.value = String(Math.floor(curT));
        }
      }
    });
  }

  function syncVolumeOnly() {
    const roots = [doc.getElementById(MODAL_ID), doc.getElementById(PHONE_ROOT_ID)];
    roots.forEach(root => {
      if (!root) return;
      const vEl = root.querySelector('[data-bgm-voltext]');
      const rEl = root.querySelector('input[data-bgm-act="volume"]');
      if (vEl) vEl.textContent = cfg.muted ? '0%' : (cfg.volume + '%');
      if (rEl && doc.activeElement !== rEl) rEl.value = String(cfg.muted ? 0 : cfg.volume);
    });
  }

  function openDrawer(tab) {
    if (tab && ['tracks', 'import', 'settings'].indexOf(tab) >= 0) {
      state.activeTab = tab;
    }
    state.drawerOpen = true;
    renderModal();
    return true;
  }

  function closeDrawer() {
    state.drawerOpen = false;
    state.editingTrackId = '';
    state.confirmClearLocal = false;
    renderModal();
    return true;
  }

  function toggleDrawer() {
    return state.drawerOpen ? closeDrawer() : openDrawer();
  }

  // =========================================================================
  // 12. 统一委托交互处理（弹窗 + 随身小手机零重复绑定，0 内联事件）
  // =========================================================================
  function isInsideBgmUi(node) {
    if (!node || typeof node.closest !== 'function') return false;
    return !!(node.closest('#' + MODAL_ID) || node.closest('#' + PHONE_ROOT_ID));
  }

  async function onDocClick(ev) {
    if (_cleaned) return;
    const t = ev.target;
    if (!t || typeof t.closest !== 'function') return;

    // 点击弹窗遮罩背景关闭
    if (t.id === MODAL_ID) {
      closeDrawer();
      return;
    }
    if (!isInsideBgmUi(t)) return;

    const btn = t.closest('[data-bgm-act]');
    if (!btn) return;
    const act = btn.getAttribute('data-bgm-act');
    const id = btn.getAttribute('data-id') || '';

    if (act === 'close-modal') { closeDrawer(); return; }
    if (act === 'toggle') { togglePlay(); return; }
    if (act === 'prev') { prevTrack(); return; }
    if (act === 'next') { nextTrack(); return; }
    if (act === 'mute') { setMuted(!cfg.muted); return; }
    if (act === 'cycle-mode') { cycleMode(); return; }
    if (act === 'toggle-ambience') { setAmbienceEnabled(!cfg.ambienceEnabled); return; }
    if (act === 'pin-execution') { if (id) setExecutionTrack(id); return; }
    if (act === 'clear-execution') { clearExecutionTrack(); return; }
    if (act === 'set-mood') {
      const m = btn.getAttribute('data-mood') || '';
      if (m) setMood(m, { forceSwitch: true });
      return;
    }
    if (act === 'tab') {
      const nextTab = btn.getAttribute('data-tab');
      if (nextTab) { state.activeTab = nextTab; state.editingTrackId = ''; state.confirmClearLocal = false; scheduleUiSync(); }
      return;
    }
    if (act === 'filter-pl') {
      state.activePlaylist = btn.getAttribute('data-pl') || 'all';
      scheduleUiSync();
      return;
    }
    if (act === 'play-id') {
      if (id) playTrackInternal(id, { resumeCurrent: false, fadeMs: 480 });
      return;
    }
    if (act === 'remove-track') {
      if (id) await removeTrack(id);
      return;
    }
    if (act === 'move-up') {
      if (id) await reorderLocalTrack(id, -1);
      return;
    }
    if (act === 'move-down') {
      if (id) await reorderLocalTrack(id, 1);
      return;
    }
    if (act === 'edit-open') {
      state.editingTrackId = (state.editingTrackId === id) ? '' : id;
      scheduleUiSync();
      return;
    }
    if (act === 'edit-cancel') {
      state.editingTrackId = '';
      scheduleUiSync();
      return;
    }
    if (act === 'edit-save') {
      const box = btn.closest('.nj-bgm-edit-box');
      if (box && id) {
        const titleInp = box.querySelector('[data-bgm-field="edit-title"]');
        const artistInp = box.querySelector('[data-bgm-field="edit-artist"]');
        const distSel = box.querySelector('[data-bgm-field="edit-district"]');
        await renameTrack(id, titleInp ? titleInp.value : '', artistInp ? artistInp.value : '');
        if (distSel) await setTrackDistrict(id, distSel.value);
      }
      state.editingTrackId = '';
      scheduleUiSync();
      return;
    }
    if (act === 'pick-files') {
      ensureFileInput().click();
      return;
    }
    if (act === 'clear-local-ask') {
      state.confirmClearLocal = true;
      scheduleUiSync();
      return;
    }
    if (act === 'clear-local-cancel') {
      state.confirmClearLocal = false;
      scheduleUiSync();
      return;
    }
    if (act === 'clear-local-confirm') {
      await clearLocalTracks();
      return;
    }
    if (act === 'add-url') {
      const card = btn.closest('.nj-bgm-card');
      if (!card) return;
      const urlInp = card.querySelector('[data-bgm-field="url-addr"]');
      const titleInp = card.querySelector('[data-bgm-field="url-title"]');
      const artistInp = card.querySelector('[data-bgm-field="url-artist"]');
      const distSel = card.querySelector('[data-bgm-field="url-district"]');
      const added = addUrlTrack({
        url: urlInp ? urlInp.value : '',
        title: titleInp ? titleInp.value : '',
        artist: artistInp ? artistInp.value : '',
        district: distSel ? distSel.value : ''
      });
      if (added) {
        if (urlInp) urlInp.value = '';
        if (titleInp) titleInp.value = '';
        if (artistInp) artistInp.value = '';
        state.activeTab = 'tracks';
        state.activePlaylist = 'url';
        scheduleUiSync();
      }
      return;
    }
    if (act === 'save-base-reload') {
      const card = btn.closest('.nj-bgm-card');
      const baseInp = card && card.querySelector('[data-bgm-field="base-url"]');
      setAudioBaseUrl(baseInp ? baseInp.value : '');
      await loadCloudManifest();
      return;
    }
  }

  function onDocInput(ev) {
    if (_cleaned) return;
    const el = ev.target;
    if (!el || !isInsideBgmUi(el)) return;
    const act = el.getAttribute('data-bgm-act');
    if (act === 'volume') {
      setVolume(Number(el.value));
    } else if (act === 'seek') {
      seek(Number(el.value));
    } else if (act === 'ambience-volume') {
      setAmbienceVolume(Number(el.value));
    }
  }

  function onDocChange(ev) {
    if (_cleaned) return;
    const el = ev.target;
    if (!el || !isInsideBgmUi(el)) return;
    const act = el.getAttribute('data-bgm-act');
    if (act === 'toggle-track') {
      setTrackEnabled(el.getAttribute('data-id'), !!el.checked);
    } else if (act === 'set-enabled') {
      setEnabled(!!el.checked);
    } else if (act === 'set-pill') {
      setShowPill(!!el.checked);
    } else if (act === 'set-hidden-pause') {
      setPauseOnHidden(!!el.checked);
    } else if (act === 'set-mood-auto') {
      cfg.moodAutoRoute = !!el.checked;
      saveConfig();
      scheduleUiSync();
    } else if (act === 'set-ambience-profile') {
      setAmbienceProfile(el.value);
    }
  }

  function onDocDragOver(ev) {
    if (_cleaned) return;
    const dz = ev.target && ev.target.closest ? ev.target.closest('[data-bgm-dropzone="1"]') : null;
    if (!dz) return;
    ev.preventDefault();
    dz.classList.add('dragover');
  }

  function onDocDragLeave(ev) {
    if (_cleaned) return;
    const dz = ev.target && ev.target.closest ? ev.target.closest('[data-bgm-dropzone="1"]') : null;
    if (!dz) return;
    dz.classList.remove('dragover');
  }

  async function onDocDrop(ev) {
    if (_cleaned) return;
    const dz = ev.target && ev.target.closest ? ev.target.closest('[data-bgm-dropzone="1"]') : null;
    if (!dz) return;
    ev.preventDefault();
    dz.classList.remove('dragover');
    const files = ev.dataTransfer && ev.dataTransfer.files ? Array.from(ev.dataTransfer.files) : [];
    if (!files.length) return;
    const res = await importLocalFiles(files);
    if (res.added.length && !state.playing && cfg.enabled && !isDucked()) {
      state.activeTab = 'tracks';
      state.activePlaylist = 'local';
      playTrackInternal(res.added[0], { fadeMs: 500 });
    }
  }

  function onDocKeydown(ev) {
    if (_cleaned) return;
    if (ev.key === 'Escape' && state.drawerOpen) {
      closeDrawer();
      try {
        ev.preventDefault();
        ev.stopPropagation();
      } catch (e) {}
    }
  }

  // =========================================================================
  // 13. 战斗 BGM 路由（唯一真源）、大区切歌、页面可见性与窗口尺寸联动
  // =========================================================================
  const BATTLE_BGM_TIERS = ['normal', 'elite', 'boss', 'final', 'stage', 'execution'];
  const _battleTrackPools = new Map();
  BATTLE_BGM_TIERS.forEach(t => _battleTrackPools.set(t, []));
  const _battleBgmSeenSeqs = new Set();
  const _battleBgm = {
    active: false,
    settled: false,
    tier: '',
    battleId: '',
    zoneId: '',
    themeTags: [],
    reason: '',
    currentTrackId: '',
    prevTrackId: '',
    prevTrackTime: 0,
    prevMood: '日常',
    prevPlaying: false,
    isSandboxTrial: false,
    lastSeq: -1
  };
  let _nj25dBusUnsubs = [];

  function normBattleTier(raw, fallback) {
    const k = String(raw || '').trim().toLowerCase();
    return BATTLE_BGM_TIERS.indexOf(k) >= 0 ? k : (fallback || 'normal');
  }

  function registerBattleTrack(tier, spec) {
    const t = normBattleTier(tier, '');
    if (!t || !spec || typeof spec !== 'object') return false;
    const url = String(spec.url || '').trim();
    if (!url || !isSafeAudioUrl(url)) return false;
    const id = String(spec.id || (`btl_${t}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`)).trim();
    const title = String(spec.title || id).trim();
    const tags = Array.isArray(spec.tags) ? spec.tags.map(x => String(x || '').trim()).filter(Boolean) : [];
    const zoneIds = Array.isArray(spec.zoneIds) ? spec.zoneIds.map(x => String(x || '').trim()).filter(Boolean) : [];
    const priority = Number.isFinite(Number(spec.priority)) ? Number(spec.priority) : 0;
    const entry = { id, tier: t, title, url, tags, zoneIds, priority, sourceTag: String(spec.sourceTag || '战斗曲').trim() };
    const pool = _battleTrackPools.get(t);
    const prevIdx = pool.findIndex(x => x && x.id === id);
    if (prevIdx >= 0) pool.splice(prevIdx, 1, entry);
    else pool.push(entry);
    registerTrack({ id, title, url, kind: 'url', sourceTag: entry.sourceTag, tags: tags.concat(['battle', t]) });
    return true;
  }

  function unregisterBattleTrack(tier, id) {
    const t = normBattleTier(tier, '');
    const key = String(id || '').trim();
    if (!t || !key) return false;
    const pool = _battleTrackPools.get(t);
    const idx = pool.findIndex(x => x && x.id === key);
    if (idx < 0) return false;
    pool.splice(idx, 1);
    return true;
  }

  function pickFromBattlePool(tier, themeTags, zoneId) {
    const pool = _battleTrackPools.get(tier) || [];
    if (!pool.length) return null;
    const tagSet = new Set((Array.isArray(themeTags) ? themeTags : []).map(x => String(x || '').trim().toLowerCase()).filter(Boolean));
    const z = String(zoneId || '').trim().toLowerCase();
    let best = null;
    let bestScore = -1;
    for (let i = 0; i < pool.length; i += 1) {
      const it = pool[i];
      if (!it || !it.url) continue;
      let tagHits = 0;
      if (tagSet.size && Array.isArray(it.tags)) {
        for (let j = 0; j < it.tags.length; j += 1) {
          if (tagSet.has(String(it.tags[j] || '').trim().toLowerCase())) tagHits += 1;
        }
      }
      const zoneHit = z && Array.isArray(it.zoneIds) && it.zoneIds.some(zid => String(zid || '').trim().toLowerCase() === z) ? 1 : 0;
      const score = (Number(it.priority || 0) * 100) + (tagHits * 10) + (zoneHit * 5);
      if (score > bestScore) { bestScore = score; best = it; }
    }
    return best;
  }

  function registerCharacterTheme(spec) {
    if (!spec || typeof spec !== 'object') return false;
    const key = String(spec.characterKey || spec.id || '').trim().toLowerCase();
    const url = String(spec.url || '').trim();
    if (!key) return false;
    const tid = String(spec.trackId || `char_theme_${key}`);
    if (url && isSafeAudioUrl(url) && !_tracks.has(tid)) {
      registerTrack({
        id: tid,
        title: String(spec.title || `${key} 专属曲`),
        url,
        kind: 'url',
        sourceTag: String(spec.sourceTag || '角色专属'),
        tags: ['battle', 'character', key],
      });
    }
    _characterThemes.set(key, {
      id: tid,
      characterKey: key,
      url,
      title: String(spec.title || ''),
      priority: Number.isFinite(Number(spec.priority)) ? Number(spec.priority) : 20,
    });
    return true;
  }

  function listCharacterThemes() {
    return Array.from(_characterThemes.values()).map((it) => ({ ...it }));
  }

  function resolveBattleTrackId(tier, opts) {
    const o = (opts && typeof opts === 'object') ? opts : {};
    const t = normBattleTier(tier, 'normal');
    const themeTags = Array.isArray(o.themeTags) ? o.themeTags : _battleBgm.themeTags;
    const zoneId = o.zoneId != null ? o.zoneId : _battleBgm.zoneId;
    if (o.characterTrack) {
      const ct = o.characterTrack;
      if (typeof ct === 'string') {
        const hit = _characterThemes.get(ct.trim().toLowerCase());
        if (hit && hit.id && _tracks.has(hit.id)) return hit.id;
        if (_tracks.has(ct.trim())) return ct.trim();
      } else if (typeof ct === 'object') {
        const ck = String(ct.characterKey || ct.id || '').trim().toLowerCase();
        const tid = String(ct.trackId || (ck ? `char_theme_${ck}` : ''));
        if (ct.url && isSafeAudioUrl(ct.url) && tid) {
          if (!_tracks.has(tid)) {
            registerTrack({ id: tid, title: String(ct.title || '角色专属曲'), url: ct.url, kind: 'url', sourceTag: '角色专属', tags: ['battle', 'character'] });
          }
          return tid;
        }
        if (tid && _tracks.has(tid)) return tid;
        if (ck && _characterThemes.has(ck)) {
          const hit = _characterThemes.get(ck);
          if (hit && hit.id && _tracks.has(hit.id)) return hit.id;
        }
      }
    }
    if (t === 'execution') {
      const execSpec = readStoredExecutionTrack();
      if (execSpec && execSpec.url && isSafeAudioUrl(execSpec.url)) {
        const eid = execSpec.id || 'exec_custom_stored';
        if (!_tracks.has(eid)) {
          registerTrack({ id: eid, title: execSpec.title || '自定义处刑曲', url: execSpec.url, kind: 'url', sourceTag: execSpec.sourceTag || '处刑曲', tags: ['battle', 'execution'] });
        }
        return eid;
      }
    }
    const pooled = pickFromBattlePool(t, themeTags, zoneId);
    if (pooled) return pooled.id;
    // 动态从已加载曲库（云端清单/外链）中按标签/歌单匹配，零硬编码角色名
    const candidates = Array.from(_tracks.values()).filter(tr => tr && isTrackEnabled(tr) && (tr.kind === 'cloud' || tr.kind === 'url'));
    const tierHit = candidates.find(tr => {
      const pl = String(tr.playlist || '').toLowerCase();
      const tgs = Array.isArray(tr.tags) ? tr.tags.map(x => String(x || '').toLowerCase()) : [];
      return tgs.indexOf(t) >= 0 || (t !== 'normal' && pl.indexOf('battle') >= 0 && tgs.indexOf(t) >= 0);
    });
    if (tierHit) return tierHit.id;
    const anyBattle = candidates.find(tr => {
      const pl = String(tr.playlist || '').toLowerCase();
      const tgs = Array.isArray(tr.tags) ? tr.tags.map(x => String(x || '').toLowerCase()) : [];
      return pl.indexOf('battle') >= 0 || tgs.indexOf('battle') >= 0 || tgs.indexOf('战斗') >= 0;
    });
    return anyBattle ? anyBattle.id : '';
  }

  function snapshotPreBattleState() {
    _battleBgm.prevTrackId = state.currentTrackId || cfg.activeTrackId || '';
    _battleBgm.prevTrackTime = (_audioEl && Number.isFinite(_audioEl.currentTime)) ? _audioEl.currentTime : (state.currentTime || 0);
    _battleBgm.prevMood = state.currentMood || '日常';
    _battleBgm.prevPlaying = Boolean(state.playing || cfg.wantPlay);
  }

  function restorePreBattleState(fadeMs) {
    const prevId = _battleBgm.prevTrackId;
    const wasPlaying = _battleBgm.prevPlaying;
    const prevTime = _battleBgm.prevTrackTime || 0;
    _battleBgm.currentTrackId = '';
    if (wasPlaying && prevId && _tracks.has(prevId)) {
      playTrackInternal(prevId, { resumeCurrent: false, isBattleTrack: false, fadeMs: fadeMs != null ? fadeMs : 750 }).then((ok) => {
        if (ok && _audioEl && prevTime > 1 && Number.isFinite(prevTime)) {
          try { _audioEl.currentTime = prevTime; } catch (e) {}
        }
      }).catch(() => {});
    } else if (state.playing && !wasPlaying) {
      try { pause(); } catch (e) {}
    }
  }

  function applyBattleTrack(tier, opts) {
    if (_cleaned || cfg.battleBgmMode === 'off') return false;
    const o = (opts && typeof opts === 'object') ? opts : {};
    const effTier = (cfg.battleBgmMode !== 'auto' && tier !== 'execution') ? normBattleTier(cfg.battleBgmMode, tier) : normBattleTier(tier, 'normal');
    const tid = resolveBattleTrackId(effTier, o);
    _battleBgm.tier = effTier;
    if (o.reason) _battleBgm.reason = String(o.reason);
    if (!tid) return false;
    if (_battleBgm.currentTrackId === tid && state.playing && !isDucked()) return true;
    _battleBgm.currentTrackId = tid;
    const fadeMs = o.fadeMs != null ? Number(o.fadeMs) : 650;
    playTrackInternal(tid, { resumeCurrent: false, isBattleTrack: true, fadeMs: Number.isFinite(fadeMs) ? fadeMs : 650 });
    return true;
  }

  function isDupNj25dSeq(evName, detail) {
    if (!detail || typeof detail !== 'object') return false;
    const seq = detail.seq != null ? detail.seq : detail._seq;
    if (seq == null) return false;
    const key = `${evName}::${seq}`;
    if (_battleBgmSeenSeqs.has(key)) return true;
    _battleBgmSeenSeqs.add(key);
    if (_battleBgmSeenSeqs.size > 96) {
      const first = _battleBgmSeenSeqs.values().next().value;
      if (first !== undefined) _battleBgmSeenSeqs.delete(first);
    }
    return false;
  }

  function extractDetail(ev) {
    if (ev && typeof ev === 'object' && ev.detail && typeof ev.detail === 'object') return ev.detail;
    return (ev && typeof ev === 'object') ? ev : {};
  }

  function onNj25dBattleOpen(ev) {
    if (_cleaned) return;
    const d = extractDetail(ev);
    if (isDupNj25dSeq('nj25d:battle-open', d)) return;
    if (!_battleBgm.active) snapshotPreBattleState();
    _battleBgm.active = true;
    _battleBgm.settled = false;
    _battleBgm.battleId = String(d.battleId || '');
    _battleBgm.zoneId = String(d.zoneId || '');
    _battleBgm.themeTags = Array.isArray(d.themeTags) ? d.themeTags.map(x => String(x || '').trim()).filter(Boolean) : [];
    _battleBgm.isSandboxTrial = Boolean(d.isSandboxTrial);
    if (state.drawerOpen) closeDrawer();
    if (cfg.battleBgmMode === 'off') {
      acquireDuck('battle', '战斗 BGM 已设为关闭，氛围音乐已静音让位');
      syncPillBattleVisibility();
      return;
    }
    if (_duckTokens.has('battle')) releaseDuck('battle');
    syncPillBattleVisibility();
    applyBattleTrack(d.tier || 'normal', { themeTags: _battleBgm.themeTags, zoneId: _battleBgm.zoneId, fadeMs: d.fadeMs, reason: 'battle_open', characterTrack: d.characterTrack || null });
  }

  function onNj25dBgmState(ev) {
    if (_cleaned || !_battleBgm.active) return;
    const d = extractDetail(ev);
    if (isDupNj25dSeq('nj25d:bgm-state', d)) return;
    const nextTier = normBattleTier(d.state || d.tier, '');
    if (!nextTier || cfg.battleBgmMode === 'off') return;
    const gapMs = Number(d.dramaticGapMs || 0);
    if (gapMs > 0 && Number.isFinite(gapMs)) {
      dramaticSilence(Math.min(1800, Math.max(200, gapMs)), { fadeOutMs: 160, fadeInMs: 500, reason: d.reason || nextTier });
    }
    applyBattleTrack(nextTier, { themeTags: d.themeTags || _battleBgm.themeTags, zoneId: _battleBgm.zoneId, fadeMs: d.fadeMs, reason: d.reason || nextTier, characterTrack: d.characterTrack || null });
  }

  function onNj25dBattleEnded(ev) {
    if (_cleaned) return;
    const d = extractDetail(ev);
    if (isDupNj25dSeq('nj25d:battle-ended', d)) return;
    if (!_battleBgm.active) return;
    _battleBgm.settled = true;
    const fadeMs = d.fadeMs != null && Number.isFinite(Number(d.fadeMs)) ? Number(d.fadeMs) : 900;
    const isTrial = Boolean(d.isSandboxTrial != null ? d.isSandboxTrial : _battleBgm.isSandboxTrial);
    if (isTrial) {
      restorePreBattleState(fadeMs);
      return;
    }
    const outcome = String(d.outcome || '').trim().toUpperCase();
    const tier = String(d.tier || _battleBgm.tier || '').trim().toLowerCase();
    const nextMood = outcome === 'DEFEAT'
      ? '悲壮'
      : (tier === 'stage' ? '祭典' : (d.isToughBattle ? '悬疑' : '日常'));
    _battleBgm.currentTrackId = '';
    if (!_battleBgm.prevPlaying) {
      setMood(nextMood, { switchTrack: false, forceSwitch: false });
      restorePreBattleState(fadeMs);
      return;
    }
    setMood(nextMood, { switchTrack: true, forceSwitch: true, fadeMs });
  }

  function onNj25dBattleClose(ev) {
    if (_cleaned) return;
    const d = extractDetail(ev);
    if (isDupNj25dSeq('nj25d:battle-close', d)) return;
    const shouldRestore = _battleBgm.active && (!_battleBgm.settled || d.forceRestore === true);
    _battleBgm.active = false;
    _battleBgm.settled = false;
    _battleBgm.tier = '';
    _battleBgm.reason = '';
    if (_duckTokens.has('battle')) releaseDuck('battle');
    if (shouldRestore) restorePreBattleState(700);
    syncPillBattleVisibility();
  }

  function setBattleBgmMode(mode) {
    const m = String(mode || '').trim().toLowerCase();
    if (['auto', 'off', 'normal', 'elite', 'boss', 'final', 'stage'].indexOf(m) < 0) return cfg.battleBgmMode;
    cfg.battleBgmMode = m;
    saveConfig();
    if (_battleBgm.active) {
      if (m === 'off') {
        acquireDuck('battle', '战斗 BGM 已设为关闭');
      } else {
        if (_duckTokens.has('battle')) releaseDuck('battle');
        applyBattleTrack(m === 'auto' ? (_battleBgm.tier || 'normal') : m, { fadeMs: 450, reason: 'mode_change' });
      }
    }
    emit('state', getState());
    scheduleUiSync();
    return cfg.battleBgmMode;
  }

  function onNj25dAudioCtl(ev) {
    if (_cleaned) return;
    const d = extractDetail(ev);
    if (isDupNj25dSeq('nj25d:audio-ctl', d)) return;
    if (typeof d.muted === 'boolean') setMuted(d.muted);
    if (d.vol != null && Number.isFinite(Number(d.vol))) setVolume(Number(d.vol));
    if (typeof d.mode === 'string' && d.mode.trim()) setBattleBgmMode(d.mode);
  }

  function getBattleBgmState() {
    return {
      active: _battleBgm.active,
      settled: _battleBgm.settled,
      tier: _battleBgm.tier,
      battleId: _battleBgm.battleId,
      zoneId: _battleBgm.zoneId,
      reason: _battleBgm.reason,
      currentTrackId: _battleBgm.currentTrackId,
      prevTrackId: _battleBgm.prevTrackId,
      prevTrackTime: _battleBgm.prevTrackTime,
      prevMood: _battleBgm.prevMood,
      prevPlaying: _battleBgm.prevPlaying,
      muted: cfg.muted,
      volume: cfg.volume,
      mode: cfg.battleBgmMode
    };
  }

  function onBattleSignal(ev) {
    if (_cleaned) return;
    let active;
    if (typeof ev === 'boolean') {
      active = ev;
    } else if (ev && typeof ev.detail === 'boolean') {
      active = ev.detail;
    } else {
      const detail = (ev && ev.detail && typeof ev.detail === 'object') ? ev.detail
        : ((ev && typeof ev === 'object') ? ev : {});
      active = Boolean(
        detail.active === true ||
        detail.open === true ||
        (detail.active == null && detail.open == null && detectBattleActiveNow())
      );
    }
    if (active) {
      if (state.drawerOpen) closeDrawer();
      if (cfg.battleBgmMode === 'off') {
        acquireDuck('battle', '战斗进行中，氛围音乐已自动静音让位给战斗BGM');
      } else if (!_battleBgm.active) {
        snapshotPreBattleState();
        _battleBgm.active = true;
        _battleBgm.settled = false;
        applyBattleTrack('normal', { reason: 'battle_signal', fadeMs: 650 });
      }
      syncPillBattleVisibility();
    } else {
      if (_duckTokens.has('battle')) releaseDuck('battle');
      syncPillBattleVisibility();
    }
  }

  function onVisibilityChange() {
    if (_cleaned || !cfg.pauseOnHidden) return;
    if (doc.hidden) {
      acquireDuck('page_hidden', '页面已切至后台，暂停播放以省电');
    } else {
      releaseDuck('page_hidden');
    }
  }

  let _lastSeenDistrict = '';
  let _statDebounceTimer = 0;
  function onStatUpdated() {
    if (_cleaned || isDucked() || detectBattleActiveNow()) return;
    if (_statDebounceTimer) clearTimeout(_statDebounceTimer);
    _statDebounceTimer = setTimeout(() => {
      _statDebounceTimer = 0;
      if (_cleaned || isDucked()) return;
      const dist = readCurrentDistrict();
      const distChanged = !!(dist && dist !== _lastSeenDistrict);
      if (distChanged) _lastSeenDistrict = dist;

      // 自动刷新大区/天气双层环境音
      if (cfg.ambienceEnabled && _ambRunning && cfg.ambienceProfile === 'auto') {
        const nextProfile = resolveAmbienceProfileKey();
        const nextWeather = resolveWeatherOverlay();
        if (nextProfile !== state.ambienceActiveProfile || nextWeather !== state.ambienceWeatherOverlay) {
          startAmbienceLayer({ allowCreateCtx: false, fadeMs: 900 });
        }
      }

      if (!state.playing) return;
      if (cfg.mode === 'district' && distChanged) {
        const pool = matchDistrictTrackPool(dist);
        if (pool.length && !pool.some(t => t.id === state.currentTrackId)) {
          playTrackInternal(pool[0].id, { resumeCurrent: false, fadeMs: 750 });
        }
      } else if (cfg.mode === 'mood' && cfg.moodAutoRoute) {
        const detected = detectNarrativeMood();
        if (detected && detected !== state.currentMood) {
          setMood(detected, { switchTrack: true, fadeMs: 850 });
        }
      }
    }, 500);
  }

  function onExternalMoodSignal(ev) {
    if (_cleaned) return;
    const detail = (ev && ev.detail) || {};
    if (detail.mood) {
      setMood(detail.mood, {
        forceSwitch: detail.forceSwitch !== false,
        switchTrack: detail.switchTrack !== false,
        fadeMs: detail.fadeMs
      });
    }
  }

  function onExternalSilenceSignal(ev) {
    if (_cleaned) return;
    const detail = (ev && ev.detail) || {};
    const ms = detail.durationMs != null ? detail.durationMs : detail.ms;
    dramaticSilence(ms != null ? ms : 2400, detail);
  }

  let _vpTimer = 0;
  function onViewportResize() {
    if (_cleaned) return;
    if (_vpTimer) clearTimeout(_vpTimer);
    _vpTimer = setTimeout(() => {
      _vpTimer = 0;
      clampPillIntoViewport(doc.getElementById(PILL_ID));
    }, 90);
  }

  // =========================================================================
  // 14. 对外开放 API（P.ChordAmbientBgm & P.ChordHost.bgm）
  // =========================================================================
  const API = {
    version: '2.0.0',
    play: (id, opts) => playTrackInternal(id, opts),
    pause,
    toggle: togglePlay,
    next: nextTrack,
    prev: prevTrack,
    seek,
    setVolume,
    setMuted,
    setMode,
    cycleMode,
    setEnabled,
    setShowPill,
    setPauseOnHidden,
    setAudioBaseUrl,
    getAudioBaseUrl: getEffectiveBaseUrl,
    loadCloudManifest,
    registerTrack,
    unregisterTrack,
    registerPlaylist,
    unregisterPlaylist,
    registerDistrictRule,
    unregisterDistrictRule,
    importLocalFiles,
    addUrlTrack,
    removeTrack,
    renameTrack,
    setTrackDistrict,
    setTrackEnabled,
    reorderLocalTrack,
    clearLocalTracks,
    getStorageStats,
    listTracks,
    getState,
    // v2: 处刑曲 / 双层环境音 / 情绪路由与骤停留白 / 2.5D 战斗 BGM 路由
    getExecutionTrack,
    setExecutionTrack,
    clearExecutionTrack,
    registerBattleTrack,
    unregisterBattleTrack,
    getBattleBgmState,
    setBattleBgmMode,
    setAmbienceEnabled,
    setAmbienceVolume,
    setAmbienceProfile,
    getAmbienceState,
    detectNarrativeMood,
    setMood,
    getMoodState,
    dramaticSilence,
    acquireDuck,
    releaseDuck,
    isDucked,
    getDuckTokens: () => Array.from(_duckTokens.keys()),
    openDrawer,
    closeDrawer,
    toggleDrawer,
    isDrawerOpen: () => state.drawerOpen,
    registerCharacterTheme,
    listCharacterThemes,
    on,
    off
  };
  P.ChordAmbientBgm = API;

  // =========================================================================
  // 15. 与 ChordHost / 小手机 / 大本营设置 / 玩法 Dock 无缝接入（兼容乱序加载）
  // =========================================================================
  const _hostUnsubs = [];
  let _hostRef = null;

  function registerWithHost(host) {
    if (!host || _cleaned) return;
    _hostRef = host;
    try { host.bgm = API; } catch (e) {}

    // 1) 订阅 Host 战斗事件（含首领转阶段与连携高潮联动）
    let _lastComboClimaxTs = 0;
    const onBossPhaseSignal = (detail) => {
      if (_cleaned) return;
      // 仅在玩家启用了处刑曲时触发剧场骤停留白，且绝不破坏 'battle' 让位锁
      const execSpec = readStoredExecutionTrack();
      if (!execSpec) return;
      const d = (detail && typeof detail === 'object') ? detail : {};
      const ms = d.durationMs != null ? Number(d.durationMs) : 1400;
      dramaticSilence(Number.isFinite(ms) ? ms : 1400, {
        fadeOutMs: 180,
        fadeInMs: 650,
        reason: 'boss_phase',
      });
    };
    const onComboClimaxSignal = (detail) => {
      if (_cleaned) return;
      const nowMs = Date.now();
      if (nowMs - _lastComboClimaxTs < 1200) return;
      _lastComboClimaxTs = nowMs;
      emit('combo-climax', (detail && typeof detail === 'object') ? detail : {});
      if (!isDucked() && _synthCtx && _synthCtx.state === 'running' && _synthFilter) {
        playSynthVoice(_synthCtx, 659.25, 0.24, 0.14, 'triangle', 0.008);
        playSynthVoice(_synthCtx, 987.77, 0.28, 0.12, 'sine', 0.012);
      }
    };
    try {
      if (host.events && typeof host.events.on === 'function') {
        const u1 = host.events.on('battle:overlay-changed', onBattleSignal);
        const u2 = host.events.on('battle:active', onBattleSignal);
        const u3 = host.events.on('battle:boss-phase', onBossPhaseSignal);
        const u4 = host.events.on('battle:combo-climax', onComboClimaxSignal);
        if (typeof u1 === 'function') _hostUnsubs.push(u1);
        if (typeof u2 === 'function') _hostUnsubs.push(u2);
        if (typeof u3 === 'function') _hostUnsubs.push(u3);
        if (typeof u4 === 'function') _hostUnsubs.push(u4);
      }
    } catch (e) {}

    // 2) 注册随身小手机「留声机」App
    const phoneAppSpec = {
      title: '留声机',
      icon: SVG.vinyl,
      order: 70,
      render: function () {
        return `<div id="${PHONE_ROOT_ID}">${renderPlayerHtml(true)}</div>`;
      },
      onUnmount: function () {
        state.editingTrackId = '';
        state.confirmClearLocal = false;
      }
    };
    try {
      if (P.ChordPhone && typeof P.ChordPhone.registerApp === 'function') {
        P.ChordPhone.registerApp('bgm', phoneAppSpec);
      } else if (host.phone && typeof host.phone.registerApp === 'function') {
        host.phone.registerApp('bgm', phoneAppSpec);
      } else {
        if (!Array.isArray(host._pendingPhone)) host._pendingPhone = [];
        host._pendingPhone.push(['registerApp', ['bgm', phoneAppSpec]]);
      }
    } catch (e) {}

    // 3) 注册大本营设置开关
    const campSpecs = [
      {
        id: 'global_ambient_bgm_enabled',
        label: '全局日常氛围音乐',
        desc: '非战斗剧情时播放留声机音乐，进入战斗自动淡出让位（不改动战斗BGM）',
        scope: '*',
        order: 35,
        get: () => cfg.enabled,
        set: (v) => setEnabled(v)
      },
      {
        id: 'global_ambient_bgm_pill',
        label: '留声机悬浮黑胶按钮',
        desc: '在画面侧边显示可拖拽黑胶快捷按钮（隐藏后仍可在小手机或玩法栏打开）',
        scope: '*',
        order: 36,
        get: () => cfg.showPill,
        set: (v) => setShowPill(v)
      }
    ];
    campSpecs.forEach(sp => {
      try {
        if (host.camp && typeof host.camp.registerSetting === 'function') {
          host.camp.registerSetting(sp);
        } else {
          if (!Array.isArray(host._pendingCampSettings)) host._pendingCampSettings = [];
          if (!host._pendingCampSettings.some(x => x && x.id === sp.id)) {
            host._pendingCampSettings.push(sp);
          }
        }
      } catch (e) {}
    });

    // 4) 注册玩法 Dock 快捷入口（启用统一悬浮坞时仅在大本营内展示，避免主画面重复）
    try {
      if (host.launcher && typeof host.launcher.register === 'function') {
        host.launcher.register('ambient_bgm', {
          label: '留声机',
          icon: '♪',
          order: 82,
          when: (ctx) => Boolean(ctx && ctx.inCamp) || !(P.NoahDock && typeof P.NoahDock.isActive === 'function' && P.NoahDock.isActive()),
          onOpen: () => openDrawer()
        });
      }
    } catch (e) {}
  }

  // 切卡自动清理
  const _boundTavernEvents = [];
  function onChatChanged() {
    if (_cleaned) return;
    if (!isOwnCard()) {
      cleanup();
      return;
    }
    onStatUpdated();
  }

  // =========================================================================
  // 16. 启动与完整卸载函数
  // =========================================================================
  injectStyles();
  loadUrlTracksFromStorage();
  ensurePill();
  ensureModalShell();

  doc.addEventListener('click', onDocClick);
  doc.addEventListener('input', onDocInput);
  doc.addEventListener('change', onDocChange);
  doc.addEventListener('dragover', onDocDragOver);
  doc.addEventListener('dragleave', onDocDragLeave);
  doc.addEventListener('drop', onDocDrop);
  doc.addEventListener('keydown', onDocKeydown);
  doc.addEventListener('visibilitychange', onVisibilityChange);
  try { P.addEventListener('nj:battle-active', onBattleSignal); } catch (e) {}
  try { P.addEventListener('nj:battle-overlay-changed', onBattleSignal); } catch (e) {}
  try { P.addEventListener('nj:stat-updated', onStatUpdated); } catch (e) {}
  try { P.addEventListener('nj:bgm-mood', onExternalMoodSignal); } catch (e) {}
  try { P.addEventListener('nj:bgm-silence', onExternalSilenceSignal); } catch (e) {}
  try { P.addEventListener('nj25d:battle-open', onNj25dBattleOpen); } catch (e) {}
  try { P.addEventListener('nj25d:bgm-state', onNj25dBgmState); } catch (e) {}
  try { P.addEventListener('nj25d:battle-ended', onNj25dBattleEnded); } catch (e) {}
  try { P.addEventListener('nj25d:battle-close', onNj25dBattleClose); } catch (e) {}
  try { P.addEventListener('nj25d:audio-ctl', onNj25dAudioCtl); } catch (e) {}
  let _nj25dBusBoundRef = null;
  function bindNj25dBus(busObj) {
    if (_cleaned || !busObj || typeof busObj.on !== 'function' || _nj25dBusBoundRef === busObj) return;
    _nj25dBusBoundRef = busObj;
    const _pairs = [
      ['nj25d:battle-open', onNj25dBattleOpen],
      ['nj25d:bgm-state', onNj25dBgmState],
      ['nj25d:battle-ended', onNj25dBattleEnded],
      ['nj25d:battle-close', onNj25dBattleClose],
      ['nj25d:audio-ctl', onNj25dAudioCtl]
    ];
    _pairs.forEach(([evN, fn]) => {
      const un = busObj.on(evN, fn);
      if (typeof un === 'function') _nj25dBusUnsubs.push(un);
    });
  }
  function onNj25dBusReady() {
    try {
      const b = P.ChordBus25D || (typeof window !== 'undefined' ? window.ChordBus25D : null);
      if (b) bindNj25dBus(b);
    } catch (e) {}
  }
  try { P.addEventListener('nj25d:bus-ready', onNj25dBusReady); } catch (e) {}
  try {
    const _bus25d = P.ChordBus25D || (typeof window !== 'undefined' ? window.ChordBus25D : null);
    if (_bus25d) bindNj25dBus(_bus25d);
  } catch (e) {}
  try { P.addEventListener('resize', onViewportResize); } catch (e) {}
  try { if (P.visualViewport) P.visualViewport.addEventListener('resize', onViewportResize); } catch (e) {}

  try {
    const ev = (typeof tavern_events !== 'undefined' && tavern_events) || (P && P.tavern_events) || {};
    const onFn = (typeof eventOn === 'function') ? eventOn : (P && P.eventOn);
    const chatEv = ev.CHAT_CHANGED || 'chat_id_changed';
    if (typeof onFn === 'function' && chatEv) {
      onFn(chatEv, onChatChanged);
      _boundTavernEvents.push([chatEv, onChatChanged]);
    }
  } catch (e) {}

  const HOST_BOOT = P.ChordHost || (P.ChordHost = {
    __v: 2, _q: [], ready: false,
    use(fn) { if (typeof fn === 'function') this.ready ? fn(this) : this._q.push(fn); }
  });
  if (typeof HOST_BOOT.use === 'function') {
    HOST_BOOT.use(registerWithHost);
  } else {
    registerWithHost(HOST_BOOT);
  }

  // 初始检测战斗是否已经打开
  if (detectBattleActiveNow()) {
    acquireDuck('battle', '战斗进行中，氛围音乐已自动静音让位给战斗BGM');
  }

  // 异步载入本地 IndexedDB 曲库 + 静默探测作者云端清单
  Promise.resolve()
    .then(() => loadLocalTracksFromIdb())
    .then(() => {
      if (_cleaned) return;
      if (cfg.cloudManifestEnabled) {
        return loadCloudManifest();
      }
    })
    .then(() => {
      if (_cleaned) return;
      _lastSeenDistrict = readCurrentDistrict();
      if (!state.currentTrackId) {
        state.currentTrackId = pickInitialTrackId();
      }
      // 若用户上次会话处于播放状态，挂起一次性手势恢复（不强行触发浏览器报错）
      if (cfg.enabled && cfg.wantPlay && !isDucked()) {
        state.pendingGestureResume = true;
        bindOneShotGestureUnlock();
      }
      scheduleUiSync();
    })
    .catch(() => {});

  function cleanup() {
    if (_cleaned) return;
    _cleaned = true;
    clearFadeTimer();
    cancelDramaticSilence();
    _duckTimers.forEach((tid) => { try { clearTimeout(tid); } catch (e) {} });
    _duckTimers.clear();
    _duckHoldUntil.clear();
    if (_statDebounceTimer) { clearTimeout(_statDebounceTimer); _statDebounceTimer = 0; }
    if (_vpTimer) { clearTimeout(_vpTimer); _vpTimer = 0; }
    if (_fadePauseTimer) { clearTimeout(_fadePauseTimer); _fadePauseTimer = 0; }
    if (_ambStopTimer) { clearTimeout(_ambStopTimer); _ambStopTimer = 0; }
    unbindOneShotGestureUnlock();
    stopPlaybackInternal(true);
    teardownAmbienceNodes();
    _ambRunning = false;
    _ambPausedByDuck = false;
    revokeActiveObjectUrl();
    revokeAllLocalObjectUrls();
    if (_idbDb) {
      try { _idbDb.close(); } catch (e) {}
      _idbDb = null;
    }
    _idbPromise = null;
    if (_synthCtx) {
      try { _synthCtx.close().catch(() => {}); } catch (e) {}
      if (_synthLimiter) { try { _synthLimiter.disconnect(); } catch (e) {} }
      _synthCtx = null;
      _synthMasterGain = null;
      _synthLimiter = null;
      _synthFilter = null;
      _synthDelay = null;
    }
    if (_audioEl) {
      try { _audioEl.pause(); } catch (e) {}
      try { _audioEl.removeAttribute('src'); } catch (e) {}
      try { _audioEl.load(); } catch (e) {}
      _audioEl = null;
    }
    try {
      if (P && P.__njScrollLock && typeof P.__njScrollLock.release === 'function') {
        P.__njScrollLock.release('nj_bgm_modal');
      }
    } catch (e) {}
    try { window.removeEventListener('pagehide', cleanup); } catch (e) {}
    try { window.removeEventListener('beforeunload', cleanup); } catch (e) {}
    try { if (P && P !== window) P.removeEventListener('pagehide', cleanup); } catch (e) {}
    try { if (P && P !== window) P.removeEventListener('beforeunload', cleanup); } catch (e) {}

    try { doc.removeEventListener('click', onDocClick); } catch (e) {}
    try { doc.removeEventListener('input', onDocInput); } catch (e) {}
    try { doc.removeEventListener('change', onDocChange); } catch (e) {}
    try { doc.removeEventListener('dragover', onDocDragOver); } catch (e) {}
    try { doc.removeEventListener('dragleave', onDocDragLeave); } catch (e) {}
    try { doc.removeEventListener('drop', onDocDrop); } catch (e) {}
    try { doc.removeEventListener('keydown', onDocKeydown); } catch (e) {}
    try { doc.removeEventListener('visibilitychange', onVisibilityChange); } catch (e) {}
    try { P.removeEventListener('nj:battle-active', onBattleSignal); } catch (e) {}
    try { P.removeEventListener('nj:battle-overlay-changed', onBattleSignal); } catch (e) {}
    try { P.removeEventListener('nj:stat-updated', onStatUpdated); } catch (e) {}
    try { P.removeEventListener('nj:bgm-mood', onExternalMoodSignal); } catch (e) {}
    try { P.removeEventListener('nj:bgm-silence', onExternalSilenceSignal); } catch (e) {}
    try { P.removeEventListener('nj25d:battle-open', onNj25dBattleOpen); } catch (e) {}
    try { P.removeEventListener('nj25d:bgm-state', onNj25dBgmState); } catch (e) {}
    try { P.removeEventListener('nj25d:battle-ended', onNj25dBattleEnded); } catch (e) {}
    try { P.removeEventListener('nj25d:battle-close', onNj25dBattleClose); } catch (e) {}
    try { P.removeEventListener('nj25d:audio-ctl', onNj25dAudioCtl); } catch (e) {}
    _nj25dBusUnsubs.forEach(fn => { try { fn(); } catch (e) {} });
    _nj25dBusUnsubs.length = 0;
    _battleTrackPools.forEach(arr => { arr.length = 0; });
    _battleBgmSeenSeqs.clear();
    _battleBgm.active = false;
    _battleBgm.settled = false;
    _battleBgm.currentTrackId = '';
    try { P.removeEventListener('resize', onViewportResize); } catch (e) {}
    try { if (P.visualViewport) P.visualViewport.removeEventListener('resize', onViewportResize); } catch (e) {}

    _hostUnsubs.forEach(fn => { try { fn(); } catch (e) {} });
    _hostUnsubs.length = 0;
    try {
      const offFn = (typeof eventRemoveListener === 'function') ? eventRemoveListener : (P && P.eventRemoveListener);
      if (typeof offFn === 'function') {
        _boundTavernEvents.forEach(([evName, fn]) => { try { offFn(evName, fn); } catch (e) {} });
      }
    } catch (e) {}
    _boundTavernEvents.length = 0;

    try {
      if (P.ChordPhone && typeof P.ChordPhone.unregisterApp === 'function') P.ChordPhone.unregisterApp('bgm');
      else if (_hostRef && _hostRef.phone && typeof _hostRef.phone.unregisterApp === 'function') _hostRef.phone.unregisterApp('bgm');
    } catch (e) {}
    try {
      if (_hostRef && _hostRef.launcher && typeof _hostRef.launcher.unregister === 'function') _hostRef.launcher.unregister('ambient_bgm');
    } catch (e) {}

    [STYLE_ID, PILL_ID, MODAL_ID, FILE_INPUT_ID].forEach(id => {
      try { const n = doc.getElementById(id); if (n) n.remove(); } catch (e) {}
    });
    if (P.ChordAmbientBgm === API) {
      try { P.ChordAmbientBgm = null; delete P.ChordAmbientBgm; } catch (e) {}
    }
    if (_hostRef && _hostRef.bgm === API) {
      try { _hostRef.bgm = null; delete _hostRef.bgm; } catch (e) {}
    }
    if (P.__njAmbientBgmCleanup === cleanup) {
      try { P.__njAmbientBgmCleanup = null; delete P.__njAmbientBgmCleanup; } catch (e) {}
    }
  }

  P.__njAmbientBgmCleanup = cleanup;
  try { window.addEventListener('pagehide', cleanup); } catch (e) {}
  try { window.addEventListener('beforeunload', cleanup); } catch (e) {}
  try { if (P && P !== window) P.addEventListener('pagehide', cleanup); } catch (e) {}
  try { if (P && P !== window) P.addEventListener('beforeunload', cleanup); } catch (e) {}
})();
