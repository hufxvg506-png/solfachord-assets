// 诺亚终端 · 随身小手机（十区换皮轻拟真终端 + P.ChordPhone 开放插件总线 + 5 大内置 App）
(() => {
  'use strict';
  const P = (() => {
    try { if (window.top && window.top.document && window.top.document.body) return window.top; } catch (e) {}
    try { if (window.parent && window.parent.document && window.parent.document.body) return window.parent; } catch (e) {}
    return window;
  })();
  const doc = P.document;
  if (!doc) return;
  try { if (typeof P.__njPhoneCleanup === 'function') P.__njPhoneCleanup(); } catch (e) {}
  if (P.__njPhoneBooted) return;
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
  P.__njPhoneBooted = true;
  const _phoneInst = {};
  let _activeFabDetach = null;
  let _activeDockDetach = null;
  let _activeShellDragCancel = null;
  let _hostPendingCb = null;
  let _forceScrollChatBottom = false;
  let _phoneCleaned = false;
  const reqRaf = typeof P.requestAnimationFrame === 'function'
    ? P.requestAnimationFrame.bind(P)
    : requestAnimationFrame;
  const cancelRaf = typeof P.cancelAnimationFrame === 'function'
    ? P.cancelAnimationFrame.bind(P)
    : cancelAnimationFrame;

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
      if (!names.length) return false;
      if (names.some(k => k === '*' || k.toLowerCase() === 'all')) return true;
      const st = P && P.SillyTavern;
      if (!st || typeof st.getContext !== 'function') return false;
      const ctx = st.getContext();
      if (!ctx || typeof ctx !== 'object') return false;
      const ch = (Array.isArray(ctx.characters) && ctx.characterId != null) ? ctx.characters[ctx.characterId] : null;
      const cands = [ch && ch.name, ch && ch.avatar && String(ch.avatar).replace(/\.[^.]+$/, ''), ctx.name2].filter(Boolean);
      if (!cands.length) return false;
      return cands.some(c => names.some(k => String(c).indexOf(k) >= 0));
    } catch (e) { return false; }
  }
  function getCardTitle() {
    return String((P.ChordProfile && P.ChordProfile.cardName) || '诺亚和弦').trim() || '诺亚和弦';
  }

  const STYLE_ID = 'nj-phone-style-v3';
  const FAB_ID = 'nj-phone-fab';
  const SHELL_ID = 'nj-phone-shell';
  const LB_ID = 'nj-phone-lightbox';
  const FAB_POS_KEY = 'nj_phone_fab_pos';
  const FAB_POS_LEGACY_KEY = 'nj_phone_fab_bottom';
  const SHELL_POS_KEY = 'nj_phone_shell_pos';
  const API_CFG_KEY = 'nj_phone_api_v1';
  const TOGGLES_KEY = 'nj_phone_toggles_v1';

  const BONE_MAP = {
    '千夏学园都': 'qianxia', '沧溟珊瑚国': 'qianxia', '巨神汤屋': 'qianxia',
    '黄金蜃楼集': 'huangjin', '白银迷宫领': 'huangjin',
    '岁时画境': 'suishi', '高天神原区': 'suishi',
    '极乐霓虹界': 'nihong', '夏鲁达克': 'nihong',
    '残页黑森林': 'corridor', '琉璃绘本庭': 'corridor', '绯月魔宴都': 'corridor', '虚回廊': 'corridor',
  };
  const _BUILTIN_BONE_MAP = Object.assign({}, BONE_MAP);
  function registerBone(district, boneKey) {
    const d = String(district || '').trim();
    const b = String(boneKey || '').trim();
    if (!d || !b) return false;
    BONE_MAP[d] = b;
    try { if (typeof ui !== 'undefined' && ui && ui.open && typeof render === 'function') render(); } catch (e) {}
    return true;
  }
  function unregisterBone(district) {
    const d = String(district || '').trim();
    if (!d || !Object.prototype.hasOwnProperty.call(BONE_MAP, d)) return false;
    if (Object.prototype.hasOwnProperty.call(_BUILTIN_BONE_MAP, d)) {
      BONE_MAP[d] = _BUILTIN_BONE_MAP[d];
    } else {
      delete BONE_MAP[d];
    }
    try { if (typeof ui !== 'undefined' && ui && ui.open && typeof render === 'function') render(); } catch (e) {}
    return true;
  }

  const SVG = {
    phone: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="2.5" width="12" height="19" rx="2.5"/><line x1="10.5" y1="18.2" x2="13.5" y2="18.2"/></svg>',
    letter: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path d="M4.5 6.8L12 12.6l7.5-5.8"/></svg>',
    chat: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v7A2.5 2.5 0 0 1 17.5 16H9l-4.5 3.5V16H6.5A2.5 2.5 0 0 1 4 13.5z"/></svg>',
    moments: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="2.8"/><path d="M12 3.5v4.5M19.3 7.8l-3.9 2.2M19.3 16.2l-3.9-2.2M12 20.5V16M4.7 16.2l3.9-2.2M4.7 7.8l3.9 2.2"/></svg>',
    forum: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="4.5" width="17" height="15" rx="2"/><line x1="7.5" y1="9" x2="16.5" y2="9"/><line x1="7.5" y1="13" x2="14" y2="13"/></svg>',
    market: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M5 8h14l-1.2 11a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
    gallery: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="4.5" width="17" height="15" rx="2.2"/><circle cx="9" cy="10" r="1.6"/><path d="M4.5 17.5l4.8-4.5 3.6 3.2 2.4-2.1 4.2 3.4"/></svg>',
    nearby: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s6-5.4 6-10.2A6 6 0 0 0 6 10.8C6 15.6 12 21 12 21z"/><circle cx="12" cy="10.5" r="2.2"/></svg>',
    news: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="4.5" width="17" height="15" rx="2"/><line x1="7" y1="9" x2="13" y2="9"/><line x1="7" y1="13" x2="17" y2="13"/><line x1="7" y1="16.5" x2="14" y2="16.5"/><rect x="14.5" y="7.5" width="2.8" height="2.8" rx=".5"/></svg>',
    bottle: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M10 3.5h4M10.5 3.5v3.2l-3.8 4.4A3.5 3.5 0 0 0 6 13.4V18a2.5 2.5 0 0 0 2.5 2.5h7A2.5 2.5 0 0 0 18 18v-4.6a3.5 3.5 0 0 0-.7-2.3l-3.8-4.4V3.5"/><path d="M7.5 14.5c2 1 4-1 6 0s3-1 3.5-.5"/></svg>',
    contacts: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8.5" r="3.5"/><path d="M5.5 19.5a6.5 6.5 0 0 1 13 0"/></svg>',
    close: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/></svg>',
    plus: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>',
  };

  const CSS = `
#${FAB_ID}, #${SHELL_ID}, #${SHELL_ID} * { box-sizing: border-box; }
#${FAB_ID} {
  position: fixed; right: 16px; bottom: calc(128px + env(safe-area-inset-bottom, 0px));
  z-index: 99981; width: 44px; height: 44px; border-radius: 12px;
  border: 1px solid rgba(20,35,60,0.28); background: #FAFBFD; color: #14233C;
  box-shadow: 0 4px 14px rgba(15,24,42,0.18); cursor: pointer;
  display: flex; align-items: center; justify-content: center;
  touch-action: none; user-select: none; transition: transform .15s, box-shadow .15s;
  text-shadow: none;
}
#${FAB_ID}:hover { transform: translateY(-1px); box-shadow: 0 6px 18px rgba(15,24,42,0.24); }
#${FAB_ID}.njp-dragging, #${SHELL_ID}.njp-dragging { transition: none !important; will-change: transform; }
#${FAB_ID}[data-theme="dark"] { background: #1E2430; color: #E8EDF5; border-color: rgba(255,255,255,0.22); }
#${FAB_ID}[data-suppress-bubble="1"] .njp-fab-bubble { display: none !important; }
@media (max-width: 440px) {
  #${FAB_ID}[data-suppress-bubble="1"]:not(.njp-dragging) { transform: translateY(-30px) scale(0.92); opacity: 0.86; }
}
#${FAB_ID} .njp-fab-badge {
  position: absolute; top: -5px; right: -5px; min-width: 17px; height: 17px; padding: 0 4px;
  border-radius: 9px; background: #B83B3B; color: #FFF; font-size: 10px; font-weight: 700;
  display: flex; align-items: center; justify-content: center; line-height: 1;
}
#${FAB_ID} .njp-fab-badge.hidden { display: none; }
#${SHELL_ID} {
  --nj-bg: #F6F8FB; --nj-paper: #FAFBFD; --nj-card: #FFFFFF; --nj-chip: #EBF2FA;
  --nj-deep: #14233C; --nj-deep-ink: #F6F8FB; --nj-ink: #111318; --nj-muted: #4B5563;
  --nj-main: #2B78A8; --nj-on-main: #FFFFFF; --nj-acc: #B89146; --nj-seal: #B83B3B; --nj-line: rgba(20,35,60,0.16);
  --nj-holo: linear-gradient(135deg, #2B78A8 0%, #B89146 100%);
  --nj-hard-shadow: none;
  --nj-card-radius: 10px;
  position: fixed; right: 16px; top: 16px; z-index: 99985;
  width: min(382px, calc(100vw - 24px)); height: min(640px, calc(100dvh - 28px));
  background: var(--nj-bg); color: var(--nj-ink); border: 1px solid var(--nj-line);
  border-radius: 16px; box-shadow: 0 14px 38px rgba(10,16,30,0.28);
  display: flex; flex-direction: column; overflow: hidden;
  font-family: "PingFang SC","Noto Sans SC","Microsoft YaHei",system-ui,sans-serif; font-size: 12.5px; line-height: 1.5;
  color-scheme: light; text-shadow: none;
}
#${SHELL_ID}[data-theme="light"] {
  --nj-ink: #111318; --nj-muted: #4B5563;
  color-scheme: light;
}
#${SHELL_ID}.njp-hidden { display: none !important; }
#${SHELL_ID}[data-theme="dark"] {
  --nj-bg: #121620; --nj-paper: #171C28; --nj-card: #1C2230; --nj-chip: rgba(255,255,255,0.10);
  --nj-deep: #0B0F17; --nj-deep-ink: #F3F5F8; --nj-ink: #F3F5F8; --nj-muted: #A1A9B8;
  --nj-line: rgba(255,255,255,0.16);
  --nj-hard-shadow: none;
  color-scheme: dark;
}
#${SHELL_ID}[data-bone="huangjin"] {
  --nj-bg: #F4ECDC; --nj-paper: #F9F3E6; --nj-card: #FFFBF2; --nj-chip: #ECE0C9;
  --nj-deep: #4A3114; --nj-deep-ink: #FAF3E4; --nj-ink: #111318; --nj-muted: #4B5563;
  --nj-main: #8C5E22; --nj-acc: #C9922E; --nj-seal: #A33329; --nj-line: rgba(74,49,20,0.2);
  --nj-holo: linear-gradient(135deg, #8C5E22 0%, #C9922E 100%);
}
#${SHELL_ID}[data-bone="huangjin"][data-theme="dark"] {
  --nj-bg: #18140F; --nj-paper: #211B14; --nj-card: #282118; --nj-chip: rgba(201,146,46,0.16);
  --nj-deep: #130F0B; --nj-deep-ink: #F3F5F8; --nj-ink: #F3F5F8; --nj-muted: #A1A9B8;
  --nj-main: #D4A146; --nj-on-main: #090B10; --nj-acc: #E5B965; --nj-seal: #D65B4F; --nj-line: rgba(212,161,70,0.22);
}
#${SHELL_ID}[data-bone="suishi"] {
  --nj-bg: #EEF2EC; --nj-paper: #F5F8F3; --nj-card: #FFFFFF; --nj-chip: #E0E8DF;
  --nj-deep: #1E443E; --nj-deep-ink: #F2F6F0; --nj-ink: #111318; --nj-muted: #4B5563;
  --nj-main: #3C7C6B; --nj-acc: #B83B3B; --nj-seal: #B83B3B; --nj-line: rgba(30,68,62,0.2);
  --nj-holo: linear-gradient(135deg, #3C7C6B 0%, #6DA892 100%);
}
#${SHELL_ID}[data-bone="suishi"][data-theme="dark"] {
  --nj-bg: #111917; --nj-paper: #17221F; --nj-card: #1D2B27; --nj-chip: rgba(84,173,148,0.15);
  --nj-deep: #0D1513; --nj-deep-ink: #F3F5F8; --nj-ink: #F3F5F8; --nj-muted: #A1A9B8;
  --nj-main: #58B59B; --nj-on-main: #090B10; --nj-acc: #DF6464; --nj-seal: #DF6464; --nj-line: rgba(88,181,155,0.22);
}
#${SHELL_ID}[data-bone="corridor"] {
  --nj-bg: #CFC7BF; --nj-paper: #E5DED6; --nj-card: #F8F5F1; --nj-chip: #D4CAC0;
  --nj-deep: #181318; --nj-deep-ink: #F6F1EB; --nj-ink: #111318; --nj-muted: #4B5563;
  --nj-main: #8F1D38; --nj-acc: #A61C3C; --nj-seal: #8F1D38; --nj-line: rgba(26,23,26,0.22);
  --nj-holo: linear-gradient(135deg, #8F1D38 0%, #3E2438 100%);
}
#${SHELL_ID}[data-bone="corridor"][data-theme="dark"] {
  --nj-bg: #161216; --nj-paper: #1F191F; --nj-card: #272027; --nj-chip: rgba(196,62,96,0.18);
  --nj-deep: #0F0C0F; --nj-deep-ink: #F3F5F8; --nj-ink: #F3F5F8; --nj-muted: #A1A9B8;
  --nj-main: #D94E72; --nj-acc: #F07190; --nj-seal: #E04868; --nj-line: rgba(217,78,114,0.24);
}
#${SHELL_ID}[data-bone="nihong"] {
  --nj-bg: #F2F5F5; --nj-paper: #FAFDFC; --nj-card: #FFFFFF; --nj-chip: #E4F0EE;
  --nj-deep: #1D2530; --nj-deep-ink: #F3F5F8; --nj-ink: #111318; --nj-muted: #4B5563;
  --nj-main: #1F9D88; --nj-acc: #C9852E; --nj-seal: #D94F62; --nj-line: rgba(29,37,48,0.18);
}
#${SHELL_ID}[data-bone="nihong"][data-theme="dark"] {
  --nj-bg: #141519; --nj-paper: #191C22; --nj-card: #20242D; --nj-chip: #272D38;
  --nj-deep: #11141B; --nj-deep-ink: #F3F5F8; --nj-ink: #F3F5F8; --nj-muted: #A1A9B8;
  --nj-main: #4CC9B0; --nj-on-main: #090B10; --nj-acc: #D49A3E; --nj-seal: #D9626B; --nj-line: rgba(230,233,238,0.18);
}
#${SHELL_ID}[data-skin="elysium"],
#${SHELL_ID}[data-bone][data-skin="elysium"] {
  --nj-bg: #F4F5F2; --nj-paper: #FFFFFF; --nj-card: #FFFFFF; --nj-chip: #EAECE6;
  --nj-deep: #0B0C0E; --nj-deep-ink: #F4F5F2; --nj-ink: #0B0C0E; --nj-muted: #454B57;
  --nj-main: #008A74; --nj-on-main: #FFFFFF; --nj-p5-cyan: #00F5D4; --nj-acc: #FF176B; --nj-seal: #FF176B; --nj-line: #0B0C0E;
  --nj-holo: linear-gradient(135deg, #00F5D4 0%, #6C63FF 52%, #FF176B 100%);
  --nj-hard-shadow: 4px 4px 0 #0B0C0E;
  --nj-card-radius: 3px;
  border: 2px solid #0B0C0E;
  border-radius: 6px;
  box-shadow: 6px 6px 0 #0B0C0E;
}
#${SHELL_ID}[data-skin="elysium"][data-theme="dark"],
#${SHELL_ID}[data-bone][data-skin="elysium"][data-theme="dark"] {
  --nj-bg: #090A0F; --nj-paper: #10121A; --nj-card: #11131C; --nj-chip: #1B1F2E;
  --nj-deep: #05060A; --nj-deep-ink: #F3F5F8; --nj-ink: #F3F5F8; --nj-muted: #A4AEBE;
  --nj-main: #00F5D4; --nj-on-main: #090B10; --nj-p5-cyan: #00F5D4; --nj-acc: #FF176B; --nj-seal: #FF176B; --nj-line: rgba(0,245,212,0.52);
  --nj-holo: linear-gradient(135deg, #00F5D4 0%, #7C6BFF 52%, #FF176B 100%);
  --nj-hard-shadow: 4px 4px 0 #000000;
  --nj-card-radius: 3px;
  border: 2px solid #00F5D4;
  border-radius: 6px;
  box-shadow: 6px 6px 0 #000000, 0 0 0 1px rgba(255,23,107,0.45);
}
#${SHELL_ID}[data-skin="elysium"] .njp-top {
  background: #0B0C0E;
  border-bottom: 3px solid #00F5D4;
  background-image: linear-gradient(112deg, rgba(0,245,212,0.16) 0 36%, transparent 36% 68%, rgba(255,23,107,0.22) 68% 100%);
  position: relative;
}
#${SHELL_ID}[data-skin="elysium"][data-theme="dark"] .njp-top {
  background-color: #05060A;
}
#${SHELL_ID}[data-skin="elysium"] .njp-top::after {
  content: ''; position: absolute; left: 0; right: 0; bottom: -3px; height: 3px; pointer-events: none;
  background: linear-gradient(105deg, #00F5D4 0 46%, #FF176B 46% 78%, #00F5D4 78% 100%);
}
#${SHELL_ID}[data-skin="elysium"] .njp-icon-btn {
  border-radius: 2px; border: 1.5px solid rgba(0,245,212,0.55); font-weight: 700;
  background: rgba(255,255,255,0.04); color: #F4F5F2;
}
#${SHELL_ID}[data-skin="elysium"] .njp-icon-btn:hover {
  background: #FF176B; border-color: #FF176B; color: #FFFFFF;
}
#${SHELL_ID}[data-skin="elysium"] .njp-body {
  background-color: #F4F5F2;
  background-image: radial-gradient(rgba(11,12,14,0.07) 1px, transparent 1px);
  background-size: 14px 14px;
}
#${SHELL_ID}[data-skin="elysium"][data-theme="dark"] .njp-body {
  background-color: #090A0F;
  background-image: radial-gradient(rgba(0,245,212,0.09) 1px, transparent 1px), repeating-linear-gradient(-45deg, rgba(255,23,107,0.045) 0 2px, transparent 2px 14px);
  background-size: 16px 16px, auto;
}
#${SHELL_ID}[data-skin="elysium"] .njp-card,
#${SHELL_ID}[data-skin="elysium"] .njp-drawer-card {
  border: 2px solid #0B0C0E; border-radius: 3px; box-shadow: var(--nj-hard-shadow);
}
#${SHELL_ID}[data-skin="elysium"][data-theme="dark"] .njp-card,
#${SHELL_ID}[data-skin="elysium"][data-theme="dark"] .njp-drawer-card {
  background: #11131C; border: 2px solid rgba(0,245,212,0.54); box-shadow: var(--nj-hard-shadow);
}
#${SHELL_ID}[data-skin="elysium"] .njp-details > summary.njp-details-sum {
  border-left: 4px solid #FF176B;
}
#${SHELL_ID}[data-skin="elysium"] .njp-dock-wrap {
  border-top: 2px solid #0B0C0E; background: #FFFFFF;
}
#${SHELL_ID}[data-skin="elysium"][data-theme="dark"] .njp-dock-wrap {
  border-top: 2px solid #00F5D4; background: #090A0F;
}
#${SHELL_ID}[data-skin="elysium"] .njp-dock {
  background: #FFFFFF; padding: 3px 14px 3px 6px; gap: 3px;
}
#${SHELL_ID}[data-skin="elysium"][data-theme="dark"] .njp-dock {
  background: #090A0F;
}
#${SHELL_ID}[data-skin="elysium"] .njp-dock-btn {
  border-radius: 2px; padding: 5px 4px; font-weight: 700;
}
#${SHELL_ID}[data-skin="elysium"] .njp-dock-btn.on {
  background: #0B0C0E; color: #00F5D4; font-weight: 800;
  transform: skewX(-10deg); box-shadow: 3px 3px 0 #FF176B;
}
#${SHELL_ID}[data-skin="elysium"] .njp-dock-btn.on > svg,
#${SHELL_ID}[data-skin="elysium"] .njp-dock-btn.on > span:not(.njp-dock-dot) {
  transform: skewX(10deg); color: #00F5D4;
}
#${SHELL_ID}[data-skin="elysium"][data-theme="dark"] .njp-dock-btn.on {
  background: #00F5D4; color: #090B10;
  transform: skewX(-10deg); box-shadow: 3px 3px 0 #FF176B;
}
#${SHELL_ID}[data-skin="elysium"][data-theme="dark"] .njp-dock-btn.on > svg,
#${SHELL_ID}[data-skin="elysium"][data-theme="dark"] .njp-dock-btn.on > span:not(.njp-dock-dot) {
  transform: skewX(10deg); color: #090B10;
}
#${SHELL_ID}[data-skin="elysium"] .njp-btn {
  border-radius: 2px; border: 1.5px solid #0B0C0E; font-weight: 700;
  box-shadow: 2px 2px 0 #0B0C0E;
}
#${SHELL_ID}[data-skin="elysium"][data-theme="dark"] .njp-btn {
  border-color: rgba(0,245,212,0.58); background: #161A26; color: #F3F5F8;
  box-shadow: 2px 2px 0 #000000;
}
#${SHELL_ID}[data-skin="elysium"] .njp-btn.pri {
  background: #0B0C0E; color: #00F5D4; border-color: #0B0C0E; box-shadow: 2px 2px 0 #FF176B;
}
#${SHELL_ID}[data-skin="elysium"][data-theme="dark"] .njp-btn.pri {
  background: #00F5D4; color: #090B10; border-color: #00F5D4; box-shadow: 2px 2px 0 #FF176B;
}
#${SHELL_ID}[data-skin="elysium"] .njp-inp,
#${SHELL_ID}[data-skin="elysium"] .njp-ta,
#${SHELL_ID}[data-skin="elysium"] .njp-sel,
#${SHELL_ID}[data-skin="elysium"] input:not([type="checkbox"]):not([type="radio"]),
#${SHELL_ID}[data-skin="elysium"] select,
#${SHELL_ID}[data-skin="elysium"] textarea {
  border-radius: 2px; border: 1.5px solid #0B0C0E;
}
#${SHELL_ID}[data-skin="elysium"][data-theme="dark"] .njp-inp,
#${SHELL_ID}[data-skin="elysium"][data-theme="dark"] .njp-ta,
#${SHELL_ID}[data-skin="elysium"][data-theme="dark"] .njp-sel,
#${SHELL_ID}[data-skin="elysium"][data-theme="dark"] input:not([type="checkbox"]):not([type="radio"]),
#${SHELL_ID}[data-skin="elysium"][data-theme="dark"] select,
#${SHELL_ID}[data-skin="elysium"][data-theme="dark"] textarea {
  border-color: rgba(0,245,212,0.52); background: #0B0D14; color: #F3F5F8;
}
#${SHELL_ID}[data-skin="elysium"] .njp-chip,
#${SHELL_ID}[data-skin="elysium"] .njp-mini-act {
  border-radius: 2px; border: 1.5px solid #0B0C0E; font-weight: 700;
}
#${SHELL_ID}[data-skin="elysium"][data-theme="dark"] .njp-chip,
#${SHELL_ID}[data-skin="elysium"][data-theme="dark"] .njp-mini-act {
  border-color: rgba(0,245,212,0.48); background: #181C2A; color: #F3F5F8;
}
#${SHELL_ID}[data-skin="elysium"] .njp-chip.on,
#${SHELL_ID}[data-skin="elysium"] .njp-mini-act.on {
  background: #0B0C0E; color: #00F5D4; border-color: #0B0C0E;
}
#${SHELL_ID}[data-skin="elysium"][data-theme="dark"] .njp-chip.on,
#${SHELL_ID}[data-skin="elysium"][data-theme="dark"] .njp-mini-act.on {
  background: #00F5D4; color: #090B10; border-color: #00F5D4;
}
#${SHELL_ID}[data-skin="elysium"] .njp-bubble {
  border-radius: 3px; border: 1.5px solid #0B0C0E; box-shadow: 2px 2px 0 #0B0C0E;
}
#${SHELL_ID}[data-skin="elysium"][data-theme="dark"] .njp-bubble {
  border-color: rgba(0, 245, 212, 0.45); box-shadow: 2px 2px 0 rgba(0, 245, 212, 0.45);
}
#${SHELL_ID}[data-skin="elysium"] .njp-bubble.me {
  background: #0B0C0E; color: #00F5D4; border: 1.5px solid #0B0C0E; border-radius: 3px; box-shadow: 2px 2px 0 #0B0C0E;
}
#${SHELL_ID}[data-skin="elysium"][data-theme="dark"] .njp-bubble.me {
  background: #00F5D4; color: #090B10; border: 1.5px solid #00F5D4; border-radius: 3px; box-shadow: 2px 2px 0 rgba(0, 245, 212, 0.45);
}
#${SHELL_ID}[data-skin="elysium"] .njp-peer-row {
  border-radius: 3px; border-width: 1.5px;
}
#${SHELL_ID}[data-skin="elysium"] .njp-peer-row:hover {
  border-color: #0B0C0E; box-shadow: 3px 3px 0 #0B0C0E;
}
#${SHELL_ID}[data-skin="elysium"][data-theme="dark"] .njp-peer-row:hover {
  border-color: #00F5D4; box-shadow: 3px 3px 0 rgba(0, 245, 212, 0.45);
}
#${SHELL_ID}[data-skin="elysium"] .njp-status-pill.ok {
  background: #0B0C0E; color: #00F5D4; border-color: #0B0C0E; border-radius: 2px;
}
#${SHELL_ID}[data-skin="elysium"][data-theme="dark"] .njp-status-pill.ok {
  background: #00F5D4; color: #090B10; border-color: #00F5D4; border-radius: 2px;
}
#${SHELL_ID} .njp-body,
#${SHELL_ID} .njp-card,
#${SHELL_ID} .njp-card div,
#${SHELL_ID} .njp-card p,
#${SHELL_ID} .njp-card span,
#${SHELL_ID} .njp-card label,
#${SHELL_ID} .njp-card strong,
#${SHELL_ID} .njp-card b,
#${SHELL_ID} .njp-card h1,
#${SHELL_ID} .njp-card h2,
#${SHELL_ID} .njp-card h3,
#${SHELL_ID} .njp-card h4,
#${SHELL_ID} .njp-card h5,
#${SHELL_ID} .njp-card h6,
#${SHELL_ID} .njp-switch-row,
#${SHELL_ID} .njp-set-row {
  color: var(--nj-ink);
}
#${SHELL_ID} .njp-top {
  background: var(--nj-deep); color: var(--nj-deep-ink); padding: 9px 12px;
  display: flex; align-items: center; justify-content: space-between; gap: 6px; flex-shrink: 0;
  cursor: grab; touch-action: none; user-select: none;
}
#${SHELL_ID} .njp-top.dragging { cursor: grabbing; }
#${SHELL_ID} .njp-top-l { display: flex; flex-direction: column; min-width: 0; }
#${SHELL_ID} .njp-top-title { font-weight: 700; font-size: 13px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; color: var(--nj-deep-ink); }
#${SHELL_ID} .njp-top-sub { font-size: 10.5px; opacity: .82; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; color: var(--nj-deep-ink); }
#${SHELL_ID} .njp-top-r { display: flex; align-items: center; gap: 5px; flex-shrink: 0; }
#${SHELL_ID} .njp-icon-btn {
  border: 1px solid rgba(255,255,255,0.22); background: transparent; color: var(--nj-deep-ink);
  border-radius: 7px; padding: 4px 6px; cursor: pointer; display: inline-flex; align-items: center; gap: 4px; font-size: 11px;
  white-space: nowrap;
}
#${SHELL_ID} .njp-icon-btn:hover { background: rgba(255,255,255,0.12); }
#${SHELL_ID} .njp-body { flex: 1; overflow-y: auto; padding: 10px; display: flex; flex-direction: column; gap: 8px; }
#${SHELL_ID} .njp-body > * { flex-shrink: 0; }
#${SHELL_ID} .njp-body > .njp-chat-stream { flex: 1 1 auto; flex-shrink: 1; min-height: 0; }
#${SHELL_ID} .njp-dock-wrap { position: relative; flex-shrink: 0; border-top: 1px solid var(--nj-line); background: var(--nj-paper); }
#${SHELL_ID} .njp-dock-wrap::after {
  content: ''; position: absolute; top: 0; right: 0; bottom: 0; width: 22px; pointer-events: none;
  background: linear-gradient(to right, transparent, var(--nj-paper));
}
#${SHELL_ID} .njp-dock {
  display: flex; flex-wrap: nowrap; background: var(--nj-paper);
  overflow-x: auto; scrollbar-width: none; -webkit-overflow-scrolling: touch; padding-right: 14px;
  touch-action: pan-x pan-y;
  cursor: grab; user-select: none; -webkit-user-select: none;
}
#${SHELL_ID} .njp-dock.dragging,
#${SHELL_ID} .njp-dock.dragging .njp-dock-btn { cursor: grabbing; }
#${SHELL_ID} .njp-dock::-webkit-scrollbar { display: none; }
#${SHELL_ID} .njp-dock-btn {
  flex: 1 0 56px; min-width: 56px; border: none; background: transparent; color: var(--nj-muted); padding: 7px 3px 6px;
  cursor: pointer; display: flex; flex-direction: column; align-items: center; gap: 2px; font-size: 10.5px; position: relative; white-space: nowrap;
}
#${SHELL_ID} .njp-dock-btn.on { color: var(--nj-main); font-weight: 700; }
#${SHELL_ID} .njp-dock-dot {
  position: absolute; top: 4px; right: 16%; min-width: 14px; height: 14px; padding: 0 3px;
  border-radius: 7px; background: var(--nj-seal); color: #FFF; font-size: 9px; line-height: 14px; text-align: center;
}
#${SHELL_ID} .njp-card {
  background: var(--nj-card); border: 1px solid var(--nj-line); border-radius: var(--nj-card-radius, 10px); padding: 9px 10px;
  contain: layout style;
}
#${SHELL_ID} .njp-details { padding: 0; overflow: visible; flex-shrink: 0; contain: none; }
#${SHELL_ID} .njp-details > summary.njp-details-sum {
  list-style: none; cursor: pointer; padding: 9px 10px; min-height: 36px; box-sizing: border-box;
  display: flex; align-items: center; justify-content: space-between; gap: 8px;
  font-weight: 700; color: var(--nj-ink); user-select: none;
}
#${SHELL_ID} .njp-details > summary.njp-details-sum::-webkit-details-marker { display: none; }
#${SHELL_ID} .njp-details > summary.njp-details-sum .njp-sum-l { display: flex; align-items: center; gap: 6px; color: var(--nj-ink); }
#${SHELL_ID} .njp-details > summary.njp-details-sum .njp-sum-arrow { font-size: 10px; color: var(--nj-muted); transition: transform .15s ease; }
#${SHELL_ID} .njp-details[open] > summary.njp-details-sum .njp-sum-arrow { transform: rotate(90deg); }
#${SHELL_ID} .njp-details-body {
  padding: 0 10px 10px; display: flex; flex-direction: column; gap: 6px;
  border-top: 1px solid var(--nj-line); padding-top: 8px; color: var(--nj-ink);
}
#${SHELL_ID} .njp-status-pill {
  display: inline-flex; align-items: center; padding: 1px 7px; border-radius: 99px;
  font-size: 10.5px; font-weight: 600; line-height: 1.5;
  background: var(--nj-chip); color: var(--nj-muted); border: 1px solid var(--nj-line);
}
#${SHELL_ID} .njp-status-pill.ok {
  background: var(--nj-main); color: var(--nj-on-main); border-color: var(--nj-main);
}
#${SHELL_ID} .njp-drawer-grid {
  display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px;
}
#${SHELL_ID} .njp-drawer-card {
  background: var(--nj-card); border: 1px solid var(--nj-line); border-radius: var(--nj-card-radius, 10px);
  padding: 9px; display: flex; flex-direction: column; gap: 6px; contain: layout style; color: var(--nj-ink);
}
#${SHELL_ID} .njp-drawer-head {
  display: flex; align-items: center; gap: 6px; font-weight: 700; font-size: 12.5px; color: var(--nj-ink);
}
#${SHELL_ID} .njp-drawer-head svg { width: 16px; height: 16px; flex-shrink: 0; color: var(--nj-main); }
#${SHELL_ID} .njp-drawer-desc {
  font-size: 11px; line-height: 1.4; color: var(--nj-muted);
  height: 31px; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
}
#${SHELL_ID} .njp-drawer-acts { display: flex; flex-wrap: nowrap; gap: 5px; margin-top: auto; }
#${SHELL_ID} .njp-drawer-acts .njp-btn { flex: 1; min-width: 0; text-align: center; padding: 4px 5px; font-size: 10.5px; white-space: nowrap; }
#${SHELL_ID}[data-skin="elysium"] .njp-drawer-card { border-left: 3px solid #FF176B; }
#${SHELL_ID}[data-skin="elysium"][data-theme="dark"] .njp-drawer-card { border-left: 3px solid #00F5D4; }
#${SHELL_ID}[data-skin="elysium"] .njp-moment-card, #${SHELL_ID}[data-skin="elysium"] .njp-forum-card {
  position: relative; overflow: visible; padding-left: 13px;
  box-shadow: var(--nj-hard-shadow);
  transition: transform .14s ease;
}
#${SHELL_ID}[data-skin="elysium"] .njp-moment-card::before, #${SHELL_ID}[data-skin="elysium"] .njp-forum-card::before {
  content: ''; position: absolute; left: 0; top: 0; bottom: 0; width: 4px;
  background: var(--nj-holo);
}
#${SHELL_ID}[data-skin="elysium"] .njp-forum-card:hover, #${SHELL_ID}[data-skin="elysium"] .njp-moment-card:hover { transform: translate(-1px, -1px); }
#${SHELL_ID}[data-skin="elysium"] .njp-forum-card:active { transform: translate(1px, 1px); }
#${SHELL_ID} .njp-eyebrow {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 10px; letter-spacing: .04em; color: var(--nj-muted);
  display: flex; align-items: center; justify-content: space-between; gap: 6px; flex-wrap: wrap; row-gap: 4px;
}
#${SHELL_ID} .njp-card .njp-eyebrow, #${SHELL_ID} .njp-card .njp-eyebrow > span { color: var(--nj-muted); }
#${SHELL_ID} .njp-skew-badge {
  display: inline-block; padding: 1px 7px; border-radius: 99px;
  background: var(--nj-chip); color: var(--nj-ink); border: 1px solid var(--nj-line);
  font-size: 10px; font-weight: 600; line-height: 1.45;
}
#${SHELL_ID} .njp-card .njp-skew-badge, #${SHELL_ID} .njp-card .njp-skew-badge > span { color: var(--nj-ink); }
#${SHELL_ID}[data-skin="elysium"] .njp-skew-badge {
  transform: skewX(-10deg); border-radius: 2px; border: none;
  background: var(--nj-main); color: #FFF; font-weight: 700; letter-spacing: .03em;
}
#${SHELL_ID}[data-skin="elysium"] .njp-card .njp-skew-badge,
#${SHELL_ID}[data-skin="elysium"] .njp-card .njp-skew-badge > span { color: #FFF; }
#${SHELL_ID}[data-skin="elysium"][data-theme="dark"] .njp-skew-badge,
#${SHELL_ID}[data-skin="elysium"][data-theme="dark"] .njp-card .njp-skew-badge,
#${SHELL_ID}[data-skin="elysium"][data-theme="dark"] .njp-card .njp-skew-badge > span { color: #090B10; }
#${SHELL_ID}[data-skin="elysium"] .njp-skew-badge > span { display: inline-block; transform: skewX(10deg); }
#${SHELL_ID} .njp-local-badge, #${SHELL_ID} .njp-card .njp-local-badge {
  display: inline-block; padding: 1px 6px; border-radius: 4px;
  background: var(--nj-chip); border: 1px dashed var(--nj-acc); color: var(--nj-ink); font-size: 9.5px; font-weight: 600;
}
#${SHELL_ID} .njp-badge-pin, #${SHELL_ID} .njp-card .njp-badge-pin {
  display: inline-block; padding: 1px 6px; border-radius: 4px;
  background: var(--nj-main); color: var(--nj-on-main); font-size: 9.5px; font-weight: 800; line-height: 1.3;
}
#${SHELL_ID} .njp-badge-hot, #${SHELL_ID} .njp-card .njp-badge-hot {
  display: inline-block; padding: 1px 6px; border-radius: 4px;
  background: var(--nj-seal); color: #FFFFFF; font-size: 9.5px; font-weight: 800; line-height: 1.3;
}
#${SHELL_ID} .njp-tag-row { display: flex; flex-wrap: wrap; gap: 4px; }
#${SHELL_ID} .njp-tag-pill, #${SHELL_ID} .njp-card .njp-tag-pill {
  display: inline-block; padding: 1px 6px; border-radius: 4px;
  background: var(--nj-chip); border: 1px solid var(--nj-line);
  color: var(--nj-main); font-size: 10.5px; font-weight: 700;
}
#${SHELL_ID} .njp-post-img-wrap {
  border-radius: 8px; overflow: hidden; border: 1px solid var(--nj-line);
  background: var(--nj-chip); cursor: zoom-in; max-height: 180px;
}
#${SHELL_ID} .njp-post-img-wrap img {
  width: 100%; max-height: 180px; object-fit: cover; display: block;
}
#${SHELL_ID} .njp-admin-bar { display: inline-flex; align-items: center; gap: 3px; flex-wrap: wrap; }
#${SHELL_ID} .njp-mini-act {
  border: 1px solid var(--nj-line); background: var(--nj-chip); color: var(--nj-ink);
  border-radius: 4px; padding: 1px 5px; font-size: 10px; font-weight: 700;
  cursor: pointer; line-height: 1.35;
}
#${SHELL_ID} .njp-mini-act.on { background: var(--nj-main); color: var(--nj-on-main); border-color: var(--nj-main); }
#${SHELL_ID} .njp-mini-act.hot-on { background: var(--nj-seal); color: #FFFFFF; border-color: var(--nj-seal); }
#${SHELL_ID} .njp-hot-bar {
  display: flex; flex-direction: column; gap: 5px; padding: 5px 8px;
  border-radius: 8px; background: var(--nj-card); border: 1px solid var(--nj-line);
}
#${SHELL_ID} .njp-hot-tag {
  font-size: 11px; font-weight: 800; color: var(--nj-acc); white-space: nowrap;
}
#${SHELL_ID} .njp-hot-pills { display: flex; flex-wrap: wrap; align-items: center; gap: 5px; }
#${SHELL_ID} .njp-hot-pill {
  display: inline-flex; align-items: center; gap: 4px; padding: 2px 7px; border-radius: 99px;
  background: var(--nj-chip); border: 1px solid var(--nj-acc);
  color: var(--nj-ink); font-size: 10.5px; font-weight: 700;
}
#${SHELL_ID} .njp-hot-x {
  border: 0; background: transparent; color: var(--nj-muted);
  cursor: pointer; font-size: 11px; line-height: 1; padding: 0 1px; font-weight: 800;
}
#${SHELL_ID} .njp-edit-box {
  display: flex; flex-direction: column; gap: 6px; padding: 7px;
  border-radius: 6px; background: var(--nj-bg); border: 1px dashed var(--nj-main);
}
#${SHELL_ID} .njp-feed-bar {
  display: flex; align-items: center; justify-content: space-between; gap: 6px; flex-wrap: wrap;
  padding: 5px 8px; border-radius: 8px; background: var(--nj-paper); border: 1px solid var(--nj-line);
  color: var(--nj-muted); font-size: 11px;
}
#${SHELL_ID} .njp-feed-bar-meta {
  display: inline-flex; align-items: center; gap: 5px; flex-wrap: wrap; min-width: 0; color: var(--nj-muted);
}
#${SHELL_ID} .njp-feed-bar-meta strong { color: var(--nj-ink); font-weight: 600; }
#${SHELL_ID} .njp-feed-bar-acts {
  display: inline-flex; align-items: center; gap: 5px; flex-wrap: wrap; flex-shrink: 0;
}
#${SHELL_ID} .njp-feed-tag {
  display: inline-flex; align-items: center; padding: 1px 6px; border-radius: 4px;
  background: var(--nj-chip); color: var(--nj-main); border: 1px solid var(--nj-line);
  font-size: 10px; font-weight: 800; letter-spacing: .02em; white-space: nowrap;
}
#${SHELL_ID} .njp-feed-tag.is-local {
  border-style: dashed; border-color: var(--nj-acc); color: var(--nj-acc);
}
#${SHELL_ID}[data-skin="elysium"] .njp-feed-bar {
  border: 2px solid #0B0C0E; border-radius: 2px; background: #FFFFFF;
  box-shadow: 3px 3px 0 #0B0C0E; padding: 5px 8px;
}
#${SHELL_ID}[data-skin="elysium"][data-theme="dark"] .njp-feed-bar {
  border-color: rgba(0,245,212,0.62); background: #11131C; box-shadow: 3px 3px 0 #000000;
}
#${SHELL_ID}[data-skin="elysium"] .njp-feed-tag {
  border: none; border-radius: 0; padding: 2px 9px;
  clip-path: polygon(6px 0, 100% 0, calc(100% - 6px) 100%, 0 100%);
  transform: rotate(-1.5deg); background: #0B0C0E; color: #00F5D4;
}
#${SHELL_ID}[data-skin="elysium"][data-theme="dark"] .njp-feed-tag {
  background: #00F5D4; color: #090B10;
}
#${SHELL_ID}[data-skin="elysium"] .njp-feed-tag.is-local {
  background: #FF176B; color: #FFFFFF;
}
#${SHELL_ID}[data-skin="elysium"] .njp-api-mini-btn {
  background: #0B0C0E; color: #FF176B; border-color: #0B0C0E; box-shadow: 2px 2px 0 #FF176B;
}
#${SHELL_ID}[data-skin="elysium"][data-theme="dark"] .njp-api-mini-btn {
  background: #FF176B; color: #FFFFFF; border-color: #FF176B; box-shadow: 2px 2px 0 #00F5D4;
}
#${SHELL_ID}[data-skin="elysium"] .njp-hot-bar {
  border: 2px solid #0B0C0E; border-left: 4px solid #FF176B; border-radius: 2px;
  background: #FFFFFF; box-shadow: 3px 3px 0 #0B0C0E; padding: 6px 8px;
}
#${SHELL_ID}[data-skin="elysium"][data-theme="dark"] .njp-hot-bar {
  border-color: rgba(0,245,212,0.58); border-left: 4px solid #FF176B;
  background: #11131C; box-shadow: 3px 3px 0 #000000;
}
#${SHELL_ID}[data-skin="elysium"] .njp-hot-tag {
  display: inline-flex; align-items: center; padding: 2px 9px;
  clip-path: polygon(6px 0, 100% 0, calc(100% - 6px) 100%, 0 100%);
  transform: rotate(-1.5deg); background: #FF176B; color: #FFFFFF;
  font-size: 10px; font-weight: 900; letter-spacing: .04em;
}
#${SHELL_ID}[data-skin="elysium"] .njp-hot-pill {
  border-radius: 2px; border: 1.5px solid #FF176B;
}
#${SHELL_ID}[data-skin="elysium"] .njp-hot-add-btn {
  background: #0B0C0E; color: #00F5D4; border-color: #0B0C0E;
}
#${SHELL_ID}[data-skin="elysium"][data-theme="dark"] .njp-hot-add-btn {
  background: #00F5D4; color: #090B10; border-color: #00F5D4;
}
#${SHELL_ID} .njp-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
#${SHELL_ID} .njp-cmt-row { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
#${SHELL_ID} .njp-cmt-box { display: flex; gap: 4px; flex: 1 1 170px; min-width: 0; }
#${SHELL_ID} .njp-card-more { position: relative; display: inline-block; }
#${SHELL_ID} .njp-card-more > summary {
  list-style: none; cursor: pointer; padding: 0 6px; border-radius: 4px;
  color: var(--nj-muted); font-size: 13px; font-weight: 800; line-height: 1.35;
  user-select: none; border: 1px solid transparent;
}
#${SHELL_ID} .njp-card-more > summary::-webkit-details-marker { display: none; }
#${SHELL_ID} .njp-card-more > summary:hover,
#${SHELL_ID} .njp-card-more[open] > summary {
  background: var(--nj-chip); color: var(--nj-ink); border-color: var(--nj-line);
}
#${SHELL_ID} .njp-card-more-pop {
  position: absolute; right: 0; top: calc(100% + 4px); z-index: 30;
  display: flex; align-items: center; gap: 4px; padding: 5px 6px;
  border-radius: 7px; background: var(--nj-paper); border: 1px solid var(--nj-line);
  box-shadow: 0 6px 18px rgba(0,0,0,0.22); white-space: nowrap;
}
#${SHELL_ID}[data-skin="elysium"] .njp-card-more-pop {
  border: 2px solid #0B0C0E; border-radius: 2px; background: #FFFFFF; box-shadow: 3px 3px 0 #0B0C0E;
}
#${SHELL_ID}[data-skin="elysium"][data-theme="dark"] .njp-card-more-pop {
  border-color: #00F5D4; background: #11131C; box-shadow: 3px 3px 0 #000000;
}
#${SHELL_ID} .njp-moment-body { white-space: pre-wrap; font-size: 13px; line-height: 1.65; color: var(--nj-ink); }
#${SHELL_ID} .njp-forum-title { font-weight: 700; font-size: 14px; line-height: 1.35; color: var(--nj-ink); }
#${SHELL_ID} .njp-forum-excerpt {
  font-size: 12px; line-height: 1.5; color: var(--nj-muted);
  display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
}
#${SHELL_ID} .njp-act-bar {
  display: flex; align-items: center; gap: 4px; flex-wrap: wrap;
  padding-top: 5px; border-top: 1px dashed var(--nj-line);
}
#${SHELL_ID} .njp-act-btn {
  border: 1px solid transparent; background: transparent; color: var(--nj-muted);
  border-radius: 5px; padding: 3px 7px; font-size: 11px; font-weight: 600;
  cursor: pointer; display: inline-flex; align-items: center; gap: 3px; white-space: nowrap;
}
#${SHELL_ID} .njp-act-btn:hover { background: var(--nj-chip); color: var(--nj-ink); }
#${SHELL_ID} .njp-act-btn.on { background: var(--nj-chip); color: var(--nj-main); font-weight: 800; }
#${SHELL_ID}[data-skin="elysium"] .njp-act-btn { border-radius: 2px; box-shadow: none; }
#${SHELL_ID}[data-skin="elysium"] .njp-act-btn:hover { background: #0B0C0E; color: #00F5D4; }
#${SHELL_ID}[data-skin="elysium"][data-theme="dark"] .njp-act-btn:hover { background: #00F5D4; color: #090B10; }
#${SHELL_ID}[data-skin="elysium"] .njp-act-btn.on { background: #FF176B; color: #FFFFFF; }
#${SHELL_ID} .njp-cmt-input-row { display: flex; gap: 5px; align-items: center; width: 100%; }
#${SHELL_ID} .njp-cmt-input-row .njp-inp { flex: 1; min-width: 0; padding: 4px 8px; font-size: 11.5px; }
#${SHELL_ID} .njp-cmt-well {
  background: var(--nj-bg); border-radius: 6px; padding: 6px 8px;
  display: flex; flex-direction: column; gap: 3px; font-size: 11.5px; line-height: 1.45;
}
#${SHELL_ID}[data-skin="elysium"] .njp-cmt-well {
  border-radius: 2px; border-left: 3px solid #FF176B; background: #ECEEE9;
}
#${SHELL_ID}[data-skin="elysium"][data-theme="dark"] .njp-cmt-well {
  border-left: 3px solid #00F5D4; background: #0B0D14;
}
#${SHELL_ID} .njp-cmt-item { color: var(--nj-muted); word-break: break-word; }
#${SHELL_ID} .njp-cmt-item.njp-cmt-replyable {
  display: flex; align-items: baseline; justify-content: space-between; gap: 6px;
  cursor: pointer; border-radius: 4px; padding: 2px 4px; margin: 0 -4px;
  transition: background .12s ease;
}
#${SHELL_ID} .njp-cmt-item.njp-cmt-replyable:hover { background: var(--nj-chip); }
#${SHELL_ID} .njp-cmt-item .njp-cmt-txt { flex: 1; min-width: 0; }
#${SHELL_ID} .njp-cmt-item .njp-cmt-reply-tag {
  font-size: 10px; color: var(--nj-main); opacity: .78; flex-shrink: 0; white-space: nowrap;
}
#${SHELL_ID} .njp-cmt-item.njp-cmt-replyable:hover .njp-cmt-reply-tag { opacity: 1; text-decoration: underline; }
#${SHELL_ID} .njp-cmt-target-bar {
  display: inline-flex; align-items: center; gap: 5px; align-self: flex-start;
  font-size: 11px; color: var(--nj-main); background: var(--nj-chip);
  border: 1px solid var(--nj-line); border-radius: 999px; padding: 2px 8px;
}
#${SHELL_ID} .njp-cmt-busy {
  font-size: 11px; color: var(--nj-main); padding: 2px 2px;
}
#${SHELL_ID} .njp-cmt-item strong,
#${SHELL_ID} .njp-card .njp-cmt-item strong { color: var(--nj-ink); font-weight: 700; }
#${SHELL_ID} .njp-reply-list { padding: 2px 10px; display: flex; flex-direction: column; }
#${SHELL_ID} .njp-reply-item {
  display: flex; align-items: flex-start; gap: 8px; padding: 7px 0;
  border-bottom: 1px solid var(--nj-line); font-size: 12px; line-height: 1.55; color: var(--nj-ink);
  word-break: break-word;
}
#${SHELL_ID} .njp-reply-item:last-child { border-bottom: none; }
#${SHELL_ID} .njp-reply-no {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 10px; font-weight: 800; padding: 1px 5px; border-radius: 4px;
  background: var(--nj-chip); color: var(--nj-muted); flex-shrink: 0; margin-top: 2px;
}
#${SHELL_ID}[data-skin="elysium"] .njp-reply-no {
  border-radius: 2px; background: #0B0C0E; color: #00F5D4;
}
#${SHELL_ID}[data-skin="elysium"][data-theme="dark"] .njp-reply-no {
  background: #1B1F2E; color: #00F5D4; border: 1px solid rgba(0,245,212,0.42);
}
#${SHELL_ID} .njp-send-foot { display: flex; align-items: center; justify-content: space-between; gap: 6px; flex-wrap: wrap; }
#${SHELL_ID} .njp-muted, #${SHELL_ID} .njp-card .njp-muted, #${SHELL_ID} .njp-switch-row .njp-muted { color: var(--nj-muted); font-size: 11px; }
#${SHELL_ID} .njp-inp, #${SHELL_ID} .njp-ta, #${SHELL_ID} .njp-sel,
#${SHELL_ID} input:not([type="checkbox"]):not([type="radio"]),
#${SHELL_ID} select, #${SHELL_ID} textarea {
  width: 100%; border: 1px solid var(--nj-line); border-radius: 7px; padding: 6px 8px;
  background: var(--nj-paper); color: var(--nj-ink); font-family: inherit; font-size: 12px;
}
#${SHELL_ID} .njp-inp::placeholder, #${SHELL_ID} .njp-ta::placeholder { color: var(--nj-muted); opacity: 0.85; }
#${SHELL_ID} select option { background: var(--nj-paper); color: var(--nj-ink); }
#${SHELL_ID} .njp-ta { min-height: 54px; resize: vertical; }
#${SHELL_ID} .njp-btn {
  border: 1px solid var(--nj-line); background: var(--nj-paper); color: var(--nj-ink);
  border-radius: 7px; padding: 5px 10px; cursor: pointer; font-size: 11.5px; font-weight: 600;
}
#${SHELL_ID} .njp-btn.pri { background: var(--nj-main); color: var(--nj-on-main); border-color: transparent; }
#${SHELL_ID} .njp-btn.sm { padding: 3px 8px; font-size: 11px; }
#${SHELL_ID} .njp-chip {
  display: inline-block; padding: 2px 7px; border-radius: 99px; background: var(--nj-chip);
  color: var(--nj-ink); font-size: 10.5px; border: 1px solid var(--nj-line); cursor: pointer;
}
#${SHELL_ID} .njp-chip.on { background: var(--nj-main); color: var(--nj-on-main); border-color: transparent; }
#${SHELL_ID} .njp-av {
  width: 54px; height: 54px; border-radius: 12px; background: var(--nj-chip); border: 1px solid var(--nj-line);
  color: var(--nj-main); font-weight: 700; display: inline-flex; align-items: center; justify-content: center;
  position: relative; overflow: hidden; flex-shrink: 0; font-size: 18px; cursor: zoom-in;
}
#${SHELL_ID} .njp-av.sm { width: 44px; height: 44px; border-radius: 10px; font-size: 15px; }
#${SHELL_ID} .njp-av.md { width: 42px; height: 42px; border-radius: 10px; font-size: 15px; }
#${SHELL_ID} .njp-av.xs { width: 30px; height: 30px; border-radius: 50%; font-size: 12px; }
#${SHELL_ID} .njp-av img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: center 15%; }
#${SHELL_ID} .njp-msg-row { display: flex; align-items: flex-start; gap: 8px; }
#${SHELL_ID} .njp-msg-row.me { justify-content: flex-end; }
#${SHELL_ID} .njp-msg-col { display: flex; flex-direction: column; gap: 2px; max-width: 78%; min-width: 0; }
#${SHELL_ID} .njp-msg-row.me .njp-msg-col { align-items: flex-end; max-width: 84%; }
#${SHELL_ID} .njp-bubble {
  padding: 8px 12px; border-radius: 14px 14px 14px 4px; border: 1px solid var(--nj-line);
  background: var(--nj-paper); word-break: break-word; font-size: 12.5px; line-height: 1.5;
}
#${SHELL_ID} .njp-bubble.me {
  background: var(--nj-main); color: var(--nj-on-main); border-color: transparent;
  border-radius: 14px 14px 4px 14px;
}
#${SHELL_ID}[data-skin="elysium"][data-theme="dark"] .njp-bubble.me { color: #090B10; }
#${SHELL_ID} .njp-sticker-card {
  position: relative; width: 128px; height: 128px; border-radius: 12px; overflow: hidden;
  border: 1px solid var(--nj-line); background: var(--nj-chip); cursor: zoom-in; margin-top: 4px;
  display: flex; align-items: center; justify-content: center; font-size: 12px; color: var(--nj-muted);
}
#${SHELL_ID} .njp-sticker-card img { width: 100%; height: 100%; object-fit: cover; object-position: center 15%; display: block; }
#${SHELL_ID} .njp-sticker-pill {
  position: absolute; left: 6px; bottom: 6px; padding: 1px 7px; border-radius: 99px;
  background: rgba(12,18,28,0.86); color: #FFF; font-size: 10px; line-height: 1.5;
}
#${SHELL_ID} .njp-sticker-drawer {
  border: 1px solid var(--nj-line); border-radius: 10px; background: var(--nj-card);
  padding: 8px; display: flex; flex-direction: column; gap: 6px; max-height: 228px;
}
#${SHELL_ID} .njp-sticker-grid {
  display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 6px; overflow-y: auto; padding-right: 2px;
}
#${SHELL_ID} .njp-sticker-tile {
  border: 1px solid var(--nj-line); border-radius: 9px; background: var(--nj-paper); padding: 3px;
  cursor: pointer; display: flex; flex-direction: column; align-items: center; gap: 2px; color: var(--nj-ink);
}
#${SHELL_ID} .njp-sticker-tile:hover { border-color: var(--nj-main); }
#${SHELL_ID} .njp-sticker-tile img {
  width: 72px; height: 72px; max-width: 100%; object-fit: cover; object-position: center 15%;
  border-radius: 7px; display: block; background: var(--nj-chip);
}
#${SHELL_ID} .njp-sticker-tile span { font-size: 10px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 100%; }
#${SHELL_ID} .njp-sticker-pending {
  display: flex; align-items: center; gap: 8px; padding: 5px 8px; border-radius: 9px;
  border: 1px solid var(--nj-line); background: var(--nj-card); font-size: 11.5px; color: var(--nj-ink);
}
#${SHELL_ID} .njp-sticker-pending img {
  width: 34px; height: 34px; border-radius: 6px; object-fit: cover; object-position: center 15%;
  flex-shrink: 0; background: var(--nj-chip); border: 1px solid var(--nj-line);
}
#${SHELL_ID} .njp-sticker-pending-meta { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 1px; }
#${SHELL_ID} .njp-sticker-pending-title { font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
#${SHELL_ID} .njp-sticker-pending-clear {
  border: 1px solid var(--nj-line); background: var(--nj-paper); color: var(--nj-muted);
  border-radius: 99px; width: 22px; height: 22px; line-height: 1; cursor: pointer; flex-shrink: 0;
  display: inline-flex; align-items: center; justify-content: center; font-size: 12px;
}
#${SHELL_ID} .njp-sticker-pending-clear:hover { color: var(--nj-ink); border-color: var(--nj-main); }
#${LB_ID} {
  position: fixed; inset: 0; top: var(--njp-vp-top, 0px); left: var(--njp-vp-left, 0px); width: var(--njp-vp-w, 100vw); height: var(--njp-vp-h, 100dvh); z-index: 100010; background: rgba(8,12,20,0.9);
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px;
  padding: 20px; cursor: zoom-out; overflow: hidden; text-shadow: none;
}
#${LB_ID}.njp-hidden { display: none !important; }
#${LB_ID} img {
  max-width: min(92vw, 560px); max-height: 78dvh; border-radius: 14px;
  box-shadow: 0 18px 48px rgba(0,0,0,0.48); object-fit: contain; background: rgba(255,255,255,0.06);
}
#${LB_ID} .njp-lb-cap {
  color: #F4F7FB; font-size: 13px; font-weight: 600; padding: 4px 12px;
  border-radius: 99px; background: rgba(255,255,255,0.14);
}
#${SHELL_ID} .njp-chat-head {
  display: flex; align-items: center; gap: 6px; padding-bottom: 6px;
  border-bottom: 1px solid var(--nj-line); flex-wrap: nowrap; flex-shrink: 0;
}
#${SHELL_ID} .njp-chat-peer {
  display: flex; align-items: center; gap: 6px; font-weight: 700; font-size: 13px;
  min-width: 0; flex: 1; justify-content: center;
}
#${SHELL_ID} .njp-chat-peer span { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
#${SHELL_ID} .njp-chat-stream {
  display: flex; flex-direction: column; gap: 9px; flex: 1; min-height: 0;
  overflow-y: auto; padding: 6px 2px;
}
#${SHELL_ID} .njp-sendbar {
  display: flex; flex-direction: column; gap: 4px; padding-top: 5px;
  border-top: 1px solid var(--nj-line); margin-top: auto; flex-shrink: 0;
}
#${SHELL_ID} .njp-chan-bar {
  display: flex; align-items: center; justify-content: flex-end; gap: 6px;
  font-size: 10px; line-height: 1.2; color: var(--nj-muted);
}
#${SHELL_ID} .njp-chan-pill {
  display: inline-flex; align-items: center; gap: 3px; padding: 1px 6px;
  border-radius: 99px; font-size: 10px; font-weight: 600;
  background: var(--nj-chip); color: var(--nj-main); border: 1px solid var(--nj-line);
}
#${SHELL_ID} .njp-send-row {
  display: flex; align-items: flex-end; gap: 5px; flex-wrap: nowrap;
}
#${SHELL_ID} .njp-chat-inp {
  flex: 1; min-width: 0; min-height: 34px; max-height: 82px; resize: none;
  border-radius: 17px; padding: 7px 12px; line-height: 1.35; font-size: 12.5px;
}
#${SHELL_ID} .njp-ico-pill {
  padding: 0; width: 32px; height: 32px; border-radius: 50%; flex-shrink: 0;
  display: inline-flex; align-items: center; justify-content: center; font-size: 14px;
}
#${SHELL_ID} .njp-peer-row {
  background: var(--nj-card); border: 1px solid var(--nj-line); border-radius: 12px;
  padding: 9px 10px; cursor: pointer; display: flex; align-items: center; gap: 10px;
  transition: border-color .15s, box-shadow .15s; contain: layout style;
}
#${SHELL_ID} .njp-peer-row:hover { border-color: var(--nj-main); }
#${SHELL_ID} .njp-peer-mid {
  flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 3px;
}
#${SHELL_ID} .njp-peer-name {
  font-weight: 700; font-size: 13px; color: var(--nj-ink);
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
#${SHELL_ID} .njp-peer-prev {
  font-size: 11.5px; color: var(--nj-muted);
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
#${SHELL_ID} .njp-peer-meta {
  display: flex; flex-direction: column; align-items: flex-end; justify-content: space-between;
  gap: 5px; flex-shrink: 0; min-height: 36px;
}
#${SHELL_ID} .njp-peer-time { font-size: 10.5px; color: var(--nj-muted); white-space: nowrap; }
#${SHELL_ID} .njp-peer-badge {
  min-width: 18px; height: 18px; padding: 0 5px; border-radius: 99px;
  background: var(--nj-seal); color: #FFF; font-size: 10px; font-weight: 700;
  display: inline-flex; align-items: center; justify-content: center; line-height: 1;
}
#${SHELL_ID} .njp-empty { text-align: center; padding: 24px 10px; color: var(--nj-muted); font-size: 12px; }
#${SHELL_ID} .njp-banner-err {
  background: rgba(184,59,59,0.12); border: 1px solid rgba(184,59,59,0.4); color: var(--nj-seal);
  border-radius: 8px; padding: 7px 9px; font-size: 11.5px; display: flex; flex-direction: column; gap: 5px;
}
#${SHELL_ID} .njp-banner-ok {
  background: rgba(43,120,168,0.12); border: 1px solid rgba(43,120,168,0.35); color: var(--nj-main);
  border-radius: 8px; padding: 6px 9px; font-size: 11.5px;
}
#${SHELL_ID} .njp-gift-card {
  border-radius: 11px; padding: 9px 11px; min-width: 175px; max-width: 240px;
  display: flex; flex-direction: column; gap: 3px; color: #FFF;
  background: linear-gradient(135deg, #C86D2D, #A83B32); box-shadow: 0 4px 12px rgba(168,59,50,0.25);
}
#${SHELL_ID} .njp-gift-card.packet {
  background: linear-gradient(135deg, #D0483A, #9E1F28);
}
#${SHELL_ID} .njp-gift-card .njp-gc-tag { font-size: 10px; opacity: .88; }
#${SHELL_ID} .njp-gift-card .njp-gc-title { font-size: 13px; font-weight: 700; }
#${SHELL_ID} .njp-gift-card .njp-gc-note { font-size: 11px; opacity: .92; }
#${SHELL_ID} .njp-call-card {
  display: inline-flex; align-items: center; gap: 6px; padding: 6px 10px; border-radius: 9px;
  background: var(--nj-chip); border: 1px solid var(--nj-line); font-size: 11.5px; color: var(--nj-ink);
}
#${SHELL_ID} .njp-call-stage {
  flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: space-between;
  padding: 14px 12px; gap: 10px; text-align: center;
  background: radial-gradient(circle at 50% 30%, rgba(43,120,168,0.16), transparent 68%);
}
#${SHELL_ID} .njp-call-avatar-wrap {
  position: relative; width: 214px; height: 214px; border-radius: 26px; overflow: hidden;
  border: 2px solid var(--nj-main); background: var(--nj-chip); cursor: zoom-in;
  box-shadow: 0 10px 26px rgba(0,0,0,0.22); animation: njpBreath 2.6s ease-in-out infinite;
  display: flex; align-items: center; justify-content: center; font-size: 46px; font-weight: 700; color: var(--nj-main);
}
#${SHELL_ID} .njp-call-avatar-wrap img { width: 100%; height: 100%; object-fit: cover; object-position: center 15%; display: block; }
@keyframes njpBreath {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.022); }
}
#${SHELL_ID} .njp-wave { display: inline-flex; align-items: flex-end; gap: 4px; height: 18px; }
#${SHELL_ID} .njp-wave i {
  display: block; width: 3.5px; border-radius: 3px; background: var(--nj-main);
  animation: njpWave 1.05s ease-in-out infinite;
}
#${SHELL_ID} .njp-wave i:nth-child(1) { height: 7px; animation-delay: 0s; }
#${SHELL_ID} .njp-wave i:nth-child(2) { height: 15px; animation-delay: .15s; }
#${SHELL_ID} .njp-wave i:nth-child(3) { height: 11px; animation-delay: .3s; }
#${SHELL_ID} .njp-wave i:nth-child(4) { height: 17px; animation-delay: .45s; }
#${SHELL_ID} .njp-wave i:nth-child(5) { height: 8px; animation-delay: .6s; }
@keyframes njpWave { 0%,100% { transform: scaleY(.45); } 50% { transform: scaleY(1.15); } }
#${SHELL_ID} .njp-btn.danger { background: #B83B3B; color: #FFF; border-color: transparent; }
#${SHELL_ID} .njp-gal-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 7px; }
#${SHELL_ID} .njp-gal-item {
  border: 1px solid var(--nj-line); border-radius: 10px; overflow: hidden; background: var(--nj-paper);
  cursor: pointer; display: flex; flex-direction: column; padding: 0; color: var(--nj-ink);
}
#${SHELL_ID} .njp-gal-item img {
  width: 100%; aspect-ratio: 1 / 1; object-fit: cover; object-position: center 15%; display: block; background: var(--nj-chip);
}
#${SHELL_ID} .njp-gal-item.locked img { filter: brightness(0.18) saturate(0) contrast(1.2); opacity: 0.75; }
#${SHELL_ID} .njp-gal-item .njp-gal-lbl {
  font-size: 10.5px; padding: 4px 5px; text-align: center; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; width: 100%;
}
#${SHELL_ID} .njp-switch-row {
  display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 5px 0;
  border-bottom: 1px dashed var(--nj-line); font-size: 12px;
}
#${SHELL_ID} .njp-switch-row:last-child { border-bottom: none; }
#${SHELL_ID} .njp-switch-row > span { flex: 1; min-width: 0; }
#${SHELL_ID} .njp-switch-row > .njp-sel { width: 128px; flex-shrink: 0; }
#${SHELL_ID} .njp-switch-row input[type="checkbox"] {
  appearance: none; -webkit-appearance: none;
  width: 34px; height: 18px; flex-shrink: 0; margin: 0;
  border-radius: 99px; background: var(--nj-chip); border: 1px solid var(--nj-line);
  position: relative; cursor: pointer; transition: background .16s ease, border-color .16s ease;
}
#${SHELL_ID} .njp-switch-row input[type="checkbox"]::after {
  content: ''; position: absolute; top: 2px; left: 2px;
  width: 12px; height: 12px; border-radius: 50%; background: var(--nj-muted);
  transition: transform .16s ease, background .16s ease;
}
#${SHELL_ID} .njp-switch-row input[type="checkbox"]:checked {
  background: var(--nj-main); border-color: var(--nj-main);
}
#${SHELL_ID} .njp-switch-row input[type="checkbox"]:checked::after {
  transform: translateX(16px); background: var(--nj-on-main);
}
#${SHELL_ID}[data-skin="elysium"] .njp-switch-row input[type="checkbox"] {
  border-radius: 2px; border: 1.5px solid #0B0C0E; background: #EAECE6;
}
#${SHELL_ID}[data-skin="elysium"] .njp-switch-row input[type="checkbox"]::after {
  border-radius: 1px; top: 1.5px; left: 1.5px; background: #454B57;
}
#${SHELL_ID}[data-skin="elysium"] .njp-switch-row input[type="checkbox"]:checked {
  background: #0B0C0E; border-color: #0B0C0E;
}
#${SHELL_ID}[data-skin="elysium"] .njp-switch-row input[type="checkbox"]:checked::after {
  background: #00F5D4;
}
#${SHELL_ID}[data-skin="elysium"][data-theme="dark"] .njp-switch-row input[type="checkbox"] {
  border-color: rgba(0,245,212,0.58); background: #181C2A;
}
#${SHELL_ID}[data-skin="elysium"][data-theme="dark"] .njp-switch-row input[type="checkbox"]::after {
  background: #A4AEBE;
}
#${SHELL_ID}[data-skin="elysium"][data-theme="dark"] .njp-switch-row input[type="checkbox"]:checked {
  background: #00F5D4; border-color: #FF176B;
}
#${SHELL_ID}[data-skin="elysium"][data-theme="dark"] .njp-switch-row input[type="checkbox"]:checked::after {
  background: #090B10;
}
@media (max-width: 640px) {
  #${SHELL_ID} {
    left: var(--njp-vp-left, 0px) !important;
    top: var(--njp-vp-top, 0px) !important;
    right: auto !important;
    bottom: auto !important;
    width: var(--njp-vp-w, 100vw) !important;
    height: var(--njp-vp-h, 100dvh) !important;
    max-width: 100vw !important;
    max-height: 100dvh !important;
    border-radius: 0;
    box-shadow: none;
  }
  #${SHELL_ID}[data-skin="elysium"] {
    --nj-hard-shadow: 2px 2px 0 #0B0C0E;
    border-width: 0;
  }
  #${SHELL_ID}[data-skin="elysium"][data-theme="dark"] {
    --nj-hard-shadow: 2px 2px 0 #000000;
  }
  #${SHELL_ID} .njp-top { cursor: default; padding-top: calc(9px + env(safe-area-inset-top, 0px)); }
  #${SHELL_ID} .njp-dock { padding-bottom: calc(4px + env(safe-area-inset-bottom, 0px)); }
}
#${SHELL_ID} .njp-welcome-tip {
  display: flex; flex-direction: column; gap: 8px;
  padding: 10px 11px; border-radius: var(--nj-card-radius, 12px);
  background: var(--nj-card); border: 1px dashed var(--nj-main);
  font-size: 12px; line-height: 1.5; color: var(--nj-ink); text-shadow: none;
}
#${SHELL_ID} .njp-guide-hd {
  display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap;
}
#${SHELL_ID} .njp-guide-title {
  font-weight: 800; font-size: 12.5px; color: var(--nj-ink); display: inline-flex; align-items: center; gap: 5px;
}
#${SHELL_ID} .njp-guide-grid {
  display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 7px;
}
#${SHELL_ID} .njp-guide-item {
  display: flex; flex-direction: column; gap: 4px;
  padding: 8px 9px; border-radius: 9px;
  background: var(--nj-bg, rgba(127, 127, 127, 0.06));
  border: 1px solid var(--nj-line);
}
#${SHELL_ID} .njp-guide-item-t {
  font-weight: 700; font-size: 12px; color: var(--nj-ink); line-height: 1.35;
}
#${SHELL_ID} .njp-guide-item-d {
  font-size: 11.2px; line-height: 1.48; color: var(--nj-muted, var(--nj-ink)); flex: 1; word-break: break-word;
}
#${SHELL_ID} .njp-guide-item-d b { color: var(--nj-ink); font-weight: 700; }
#${SHELL_ID} .njp-guide-item-ft {
  display: flex; justify-content: flex-end; margin-top: 2px;
}
#${SHELL_ID} .njp-guide-jump {
  border: 1px solid var(--nj-main); background: transparent; color: var(--nj-main);
  border-radius: 999px; padding: 2px 8px; font-size: 11px; font-weight: 700; cursor: pointer;
  white-space: nowrap; text-shadow: none;
}
#${SHELL_ID} .njp-guide-jump:hover { background: var(--nj-main); color: #fff; }
#${SHELL_ID} .njp-guide-foot {
  font-size: 11px; color: var(--nj-muted, var(--nj-ink)); opacity: 0.85;
  display: flex; align-items: center; justify-content: space-between; gap: 6px; flex-wrap: wrap;
}
#${SHELL_ID} .njp-welcome-tip-txt { flex: 1; min-width: 0; word-break: break-word; text-shadow: none; }
#${SHELL_ID} .njp-welcome-tip-btn {
  flex-shrink: 0; border: 1px solid var(--nj-main); background: transparent; color: var(--nj-main);
  border-radius: 999px; padding: 3px 9px; font-size: 11.5px; font-weight: 700; cursor: pointer; white-space: nowrap; text-shadow: none;
}
#${SHELL_ID} .njp-guide-flash {
  outline: 2px solid var(--nj-main); outline-offset: 2px; transition: outline-color .4s ease;
}
@media (max-width: 380px) {
  #${SHELL_ID} .njp-guide-grid { grid-template-columns: 1fr; }
}
@media (max-width: 420px) {
  #${SHELL_ID} .njp-top-btn-txt { display: none; }
  #${SHELL_ID} .njp-sticker-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  #${SHELL_ID} .njp-dock-btn { flex: 0 0 60px; min-width: 60px; padding: 7px 2px 6px; font-size: 12px; text-shadow: none; }
}
`;

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function getMvu() {
    return (typeof Mvu !== 'undefined' && Mvu) || P.Mvu || null;
  }

  let _statCacheVal = null;
  let _statCacheAt = 0;
  const STAT_CACHE_TTL_MS = 250;
  function invalidateStatCache() {
    _statCacheVal = null;
    _statCacheAt = 0;
  }

  function readStatData(forceFresh) {
    const now = Date.now();
    if (!forceFresh && _statCacheVal && (now - _statCacheAt) < STAT_CACHE_TTL_MS) {
      return _statCacheVal;
    }
    try {
      const M = getMvu();
      if (M && typeof M.getMvuData === 'function') {
        const d = M.getMvuData({ type: 'message', message_id: 'latest' });
        if (d && d.stat_data && typeof d.stat_data === 'object') {
          _statCacheVal = d.stat_data;
          _statCacheAt = now;
          return _statCacheVal;
        }
      }
    } catch (e) {}
    try {
      const gv = (typeof getVariables === 'function') ? getVariables : (P.getVariables || (P.TavernHelper && P.TavernHelper.getVariables));
      if (typeof gv === 'function') {
        const d = gv({ type: 'message', message_id: 'latest' });
        if (d && d.stat_data && typeof d.stat_data === 'object') {
          _statCacheVal = d.stat_data;
          _statCacheAt = now;
          return _statCacheVal;
        }
      }
    } catch (e) {}
    return {};
  }

  function writeLatestStat(mutator, opts) {
    if (typeof mutator !== 'function') return false;
    const silentEvent = Boolean(opts && opts.silentEvent);
    try {
      const mvuBus = P.ChordHost && P.ChordHost.mvu;
      if (mvuBus && typeof mvuBus.commit === 'function') {
        const chatToken = (opts && opts.chatToken)
          || (typeof mvuBus.getChatToken === 'function' ? mvuBus.getChatToken() : '');
        const commitOpts = { source: 'phone_ui', runGuard: false };
        if (chatToken) commitOpts.chatToken = chatToken;
        mvuBus.commit(mutator, commitOpts).then(res => {
          if (!res || !res.ok) return;
          invalidateStatCache();
          if (silentEvent) return;
          try { P.dispatchEvent(new CustomEvent('nj:refresh')); } catch (e) {}
        }).catch(() => {});
        return true;
      }
    } catch (e) {}
    invalidateStatCache();
    try {
      const M = getMvu();
      if (M && typeof M.getMvuData === 'function' && typeof M.replaceMvuData === 'function') {
        const raw = M.getMvuData({ type: 'message', message_id: 'latest' });
        if (raw && raw.stat_data && typeof raw.stat_data === 'object') {
          if (mutator(raw.stat_data) === false) return false;
          M.replaceMvuData(raw, { type: 'message', message_id: 'latest' });
          if (!silentEvent) {
            try { P.dispatchEvent(new CustomEvent('nj:refresh')); } catch (e) {}
            try { P.dispatchEvent(new CustomEvent('nj:stat-updated')); } catch (e) {}
          }
          return true;
        }
      }
    } catch (e) {}
    try {
      const gv = (typeof getVariables === 'function') ? getVariables : (P.getVariables || (P.TavernHelper && P.TavernHelper.getVariables));
      const rv = (typeof replaceVariables === 'function') ? replaceVariables : (P.replaceVariables || (P.TavernHelper && P.TavernHelper.replaceVariables));
      if (typeof gv === 'function' && typeof rv === 'function') {
        const raw = gv({ type: 'message', message_id: 'latest' });
        if (raw && raw.stat_data && typeof raw.stat_data === 'object') {
          if (mutator(raw.stat_data) === false) return false;
          rv(raw, { type: 'message', message_id: 'latest' });
          if (!silentEvent) {
            try { P.dispatchEvent(new CustomEvent('nj:refresh')); } catch (e) {}
            try { P.dispatchEvent(new CustomEvent('nj:stat-updated')); } catch (e) {}
          }
          return true;
        }
      }
    } catch (e) {}
    return false;
  }

  function upsertPhoneTask(title, opts) {
    const t = String(title || '').trim();
    if (!t) return false;
    return writeLatestStat(sd => {
      sd['任务'] = (sd['任务'] && typeof sd['任务'] === 'object') ? sd['任务'] : {};
      const w0 = (sd['世界'] && typeof sd['世界'] === 'object') ? sd['世界'] : {};
      const dateStr = String(w0['纪年日期'] || '').trim();
      const distStr = String((opts && opts.dist) || w0['当前大区'] || getSafeRegionName(sd)).trim();
      const prev = (sd['任务'][t] && typeof sd['任务'][t] === 'object') ? sd['任务'][t] : {};
      sd['任务'][t] = Object.assign({}, prev, {
        状态: '进行中',
        目标与线索: String((opts && opts.clue) || prev['目标与线索'] || ('通过小手机接取/追踪「' + t + '」')).trim(),
        大区: distStr,
        接取日: String(prev['接取日'] || dateStr || '今日').trim(),
        来源: String((opts && opts.source) || prev['来源'] || '小手机').trim()
      });
      return true;
    });
  }

  function getChatKey() {
    try {
      const cid = (P.SillyTavern && P.SillyTavern.getContext && P.SillyTavern.getContext().chatId) || 'default';
      return 'nj_phone_v1::' + String(cid);
    } catch (e) {
      return 'nj_phone_v1::default';
    }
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

  function toggleWaStar(key, info) {
    const k = String(key || '').trim();
    if (!k) return false;
    const map = loadWaStars();
    if (map[k]) {
      delete map[k];
      safeSetStorage(getWaStarKey(), map);
      return false;
    }
    map[k] = Object.assign({ title: k, dist: '', kind: '世界活化', ts: Date.now() }, info || {});
    safeSetStorage(getWaStarKey(), map);
    return true;
  }

  let _localCacheKey = '';
  let _localCacheObj = null;
  let _apiCfgCache = null;
  let _togglesCache = null;

  function loadLocal() {
    const ck = getChatKey();
    if (_localCacheObj && _localCacheKey === ck) return _localCacheObj;
    const def = {
      readCounts: {}, storyReadCounts: {}, storyReadKeys: {}, likes: {}, memos: [], autoSend: true, localEcho: {}, subThreads: {},
      storyDmMirror: {}, storyDmFloorSig: {},
      newsCache: [], bottles: [], seenNewsAlerts: {}, wsTipoffs: [], wsTipoffSeen: {},
      clearWatermark: { dm: {}, inviteCount: 0, ts: 0 },
      momentsCache: [], forumCache: [], nearbyPulse: [],
      seenFeedHashes: [], lastFeedDigest: { moments: '', forum: '', news: '' },
      customBoards: [], hotTopics: [], postOverrides: {}, crowdExtras: {},
      lastFeedAt: { moments: 0, forum: 0, news: 0, nearby: 0, bottle: 0 },
      lastFeedMode: {}, lastFloorSig: '', lastFeedFloorCount: 0, lastKnownRegion: ''
    };
    try {
      const raw = P.localStorage.getItem(ck);
      const obj = raw ? JSON.parse(raw) : {};
      const out = Object.assign(def, obj);
      if (!Array.isArray(out.momentsCache)) out.momentsCache = [];
      if (!Array.isArray(out.forumCache)) out.forumCache = [];
      if (!Array.isArray(out.nearbyPulse)) out.nearbyPulse = [];
      if (!Array.isArray(out.seenFeedHashes)) out.seenFeedHashes = [];
      else if (out.seenFeedHashes.length > 150) out.seenFeedHashes = out.seenFeedHashes.slice(-150);
      if (!out.lastFeedDigest || typeof out.lastFeedDigest !== 'object') {
        out.lastFeedDigest = { moments: '', forum: '', news: '' };
      } else {
        out.lastFeedDigest = Object.assign({ moments: '', forum: '', news: '' }, out.lastFeedDigest);
      }
      if (!Array.isArray(out.customBoards)) out.customBoards = [];
      if (!Array.isArray(out.hotTopics)) out.hotTopics = [];
      if (!out.postOverrides || typeof out.postOverrides !== 'object') out.postOverrides = {};
      if (!out.crowdExtras || typeof out.crowdExtras !== 'object') out.crowdExtras = {};
      if (!out.storyDmMirror || typeof out.storyDmMirror !== 'object') out.storyDmMirror = {};
      if (!out.storyDmFloorSig || typeof out.storyDmFloorSig !== 'object') out.storyDmFloorSig = {};
      if (!out.storyReadCounts || typeof out.storyReadCounts !== 'object') out.storyReadCounts = {};
      if (!out.storyReadKeys || typeof out.storyReadKeys !== 'object') out.storyReadKeys = {};
      out.lastKnownRegion = String(out.lastKnownRegion || '');
      if (!out.lastFeedAt || typeof out.lastFeedAt !== 'object') {
        out.lastFeedAt = { moments: 0, forum: 0, news: 0, nearby: 0, bottle: 0 };
      } else {
        out.lastFeedAt = Object.assign({ moments: 0, forum: 0, news: 0, nearby: 0, bottle: 0 }, out.lastFeedAt);
      }
      if (!out.lastFeedMode || typeof out.lastFeedMode !== 'object') out.lastFeedMode = {};
      out.lastFeedFloorCount = Math.max(0, Number(out.lastFeedFloorCount) || 0);
      _localCacheKey = ck;
      _localCacheObj = out;
      return out;
    } catch (e) {
      _localCacheKey = ck;
      _localCacheObj = def;
      return def;
    }
  }

  function loadApiCfg() {
    if (_apiCfgCache) return _apiCfgCache;
    const def = {
      channel: 'main',
      apiFormat: 'auto',
      baseUrl: '',
      apiKey: '',
      model: '',
      models: [],
      temperature: 0.85,
      maxTokens: 320,
      subApiTimeoutSec: PHONE_TIMEOUT_POLICY.subApiDefaultSec,
      autoSticker: true,
      showKey: false,
    };
    try {
      const raw = P.localStorage.getItem(API_CFG_KEY);
      const obj = raw ? JSON.parse(raw) : {};
      _apiCfgCache = Object.assign(def, obj);
      _apiCfgCache.subApiTimeoutSec = normalizePhoneTimeoutSec(_apiCfgCache.subApiTimeoutSec, PHONE_TIMEOUT_POLICY.subApiDefaultSec);
      return _apiCfgCache;
    } catch (e) {
      console.warn('[ChordPhone] loadApiCfg failed:', e);
      _apiCfgCache = def;
      return def;
    }
  }

  let _lastStorageWarnAt = 0;
  function safeSetStorage(key, val) {
    try {
      const str = (typeof val === 'string') ? val : JSON.stringify(val);
      P.localStorage.setItem(key, str);
      return true;
    } catch (e) {
      console.warn('[ChordPhone] safeSetStorage failed (' + String(key) + '):', e);
      const now = Date.now();
      if (now - _lastStorageWarnAt >= 15000) {
        _lastStorageWarnAt = now;
        try {
          if (P.toastr && typeof P.toastr.warning === 'function') {
            P.toastr.warning('小手机本地存储空间不足，当前改动仅暂存在内存中');
          }
        } catch (te) {
          console.warn('[ChordPhone] safeSetStorage toastr warning failed:', te);
        }
      }
      return false;
    }
  }

  function saveApiCfg(cfg) {
    _apiCfgCache = cfg;
    safeSetStorage(API_CFG_KEY, cfg);
  }

  // 默认 4+1 精简底栏：私信(消息) / 通讯录(联系人) / 附近(地图地标) / 网购(钱包消费) + 「更多」抽屉
  const DEF_DISABLED_APPS = {
    moments: true,
    forum: true,
    gallery: true,
    news: true,
    bottle: true,
  };

  const WELCOME_TIP_KEY = 'nj_phone_welcome_tip_v1';
  function isWelcomeTipDismissed() {
    try { return P.localStorage.getItem(WELCOME_TIP_KEY) === '1'; } catch (e) { return false; }
  }
  function dismissWelcomeTip() {
    safeSetStorage(WELCOME_TIP_KEY, '1');
  }

  const BUILTIN_APP_DESC = {
    chat: '同伴私聊与视频通话',
    moments: '同伴动态与即时速报',
    forum: '匿名论坛与大区热帖',
    gallery: '角色立绘与差分相册',
    contacts: '角色档案与好感通讯录',
    market: '大区商城与网购赠礼',
    nearby: '附近人物与地标偶遇',
    news: '天穹热搜与世界预警',
    bottle: '跨区漂流瓶随机奇遇',
  };

  const DEF_CUSTOM_PROMPTS = {
    moments: '',
    forum: '',
    chat: '',
    call: '',
    crowd: '',
    news: '',
  };

  const DEF_CUSTOM_PROMPT_MODES = {
    moments: 'append',
    forum: 'append',
    chat: 'append',
    call: 'append',
    crowd: 'append',
    news: 'append',
  };

  const PROMPT_TABS = [
    { id: 'moments', label: '动态', hint: '例如：所有人都像贴吧乐子人、多写大区日常八卦和互怼' },
    { id: 'forum', label: '论坛', hint: '例如：匿名版语气更毒舌玩梗、多写修罗场吃瓜和阴谋论' },
    { id: 'chat', label: '私聊', hint: '例如：回复更短促口语化、多用颜文字、偶尔傲娇吃醋（支持{{角色名}}）' },
    { id: 'call', label: '通话', hint: '例如：语音/视频通话更有呼吸感与现场感，留空自动沿用「私聊」提示词（支持{{角色名}}）' },
    { id: 'crowd', label: '摇人吃瓜', hint: '例如：同伴之间抢着护短争风吃醋、评论区节奏更欢乐' },
    { id: 'news', label: '热搜', hint: '例如：标题党风格更劲爆、结合{{大区}}本地风土与{{热搜}}发酵' },
  ];

  const DEF_FEED_AUTO = {
    enabled: true,
    moments: true,
    forum: true,
    news: true,
    nearby: true,
    bottle: true,
    onFloor: true,
    onOpen: true,
    floorStep: 2,
    cooldownSec: 90,
    pollMin: 0,
  };

  function loadToggles() {
    if (_togglesCache) return _togglesCache;
    try {
      const raw = P.localStorage.getItem(TOGGLES_KEY);
      const hasStored = raw !== null && raw !== '';
      const obj = hasStored ? JSON.parse(raw) : {};
      const baseDisabled = hasStored ? {} : Object.assign({}, DEF_DISABLED_APPS);
      const out = Object.assign({ disabledApps: baseDisabled, skinStyle: 'classic', storyContextFloors: 3, storyContextMaxChars: 1800, syncDmToMain: true, syncStoryDmToPhone: true, useMainPresetForDm: false, skipTaCoreForDm: false, presetDmTimeoutSec: PHONE_TIMEOUT_POLICY.defaultSec }, obj);
      if (!out.disabledApps || typeof out.disabledApps !== 'object') out.disabledApps = baseDisabled;
      out.skinStyle = (out.skinStyle === 'elysium') ? 'elysium' : 'classic';
      const rawFloors = Number(out.storyContextFloors);
      out.storyContextFloors = (Number.isFinite(rawFloors) && rawFloors >= 0) ? Math.floor(rawFloors) : 3;
      const rawChars = Number(out.storyContextMaxChars);
      out.storyContextMaxChars = (Number.isFinite(rawChars) && rawChars >= 0) ? Math.floor(rawChars) : 1800;
      out.syncDmToMain = out.syncDmToMain !== false;
      out.syncStoryDmToPhone = out.syncStoryDmToPhone !== false;
      out.useMainPresetForDm = out.useMainPresetForDm === true;
      out.skipTaCoreForDm = out.skipTaCoreForDm === true;
      out.presetDmTimeoutSec = normalizePhoneTimeoutSec(out.presetDmTimeoutSec, PHONE_TIMEOUT_POLICY.defaultSec);
      const fa = Object.assign({}, DEF_FEED_AUTO, (obj && obj.feedAuto && typeof obj.feedAuto === 'object') ? obj.feedAuto : {});
      fa.floorStep = [1, 2, 3, 5, 10].includes(Number(fa.floorStep)) ? Number(fa.floorStep) : 2;
      fa.cooldownSec = [30, 60, 90, 180].includes(Number(fa.cooldownSec)) ? Number(fa.cooldownSec) : 90;
      fa.pollMin = [0, 3, 5, 10].includes(Number(fa.pollMin)) ? Number(fa.pollMin) : 0;
      out.feedAuto = fa;
      const rawCp = (obj && obj.customPrompts && typeof obj.customPrompts === 'object') ? obj.customPrompts : {};
      const cp = Object.assign({}, DEF_CUSTOM_PROMPTS);
      Object.keys(DEF_CUSTOM_PROMPTS).forEach(k => {
        cp[k] = typeof rawCp[k] === 'string' ? rawCp[k] : '';
      });
      out.customPrompts = cp;
      const rawCpm = (obj && obj.customPromptModes && typeof obj.customPromptModes === 'object') ? obj.customPromptModes : {};
      const cpm = Object.assign({}, DEF_CUSTOM_PROMPT_MODES);
      Object.keys(DEF_CUSTOM_PROMPT_MODES).forEach(k => {
        cpm[k] = rawCpm[k] === 'override' ? 'override' : 'append';
      });
      out.customPromptModes = cpm;
      _togglesCache = out;
      if (!hasStored) {
        safeSetStorage(TOGGLES_KEY, out);
      }
      return out;
    } catch (e) {
      console.warn('[ChordPhone] loadToggles failed:', e);
      _togglesCache = {
        disabledApps: Object.assign({}, DEF_DISABLED_APPS),
        skinStyle: 'classic',
        storyContextFloors: 3,
        storyContextMaxChars: 1800,
        syncDmToMain: true,
        syncStoryDmToPhone: true,
        useMainPresetForDm: false,
        skipTaCoreForDm: false,
        presetDmTimeoutSec: PHONE_TIMEOUT_POLICY.defaultSec,
        feedAuto: Object.assign({}, DEF_FEED_AUTO),
        customPrompts: Object.assign({}, DEF_CUSTOM_PROMPTS),
        customPromptModes: Object.assign({}, DEF_CUSTOM_PROMPT_MODES),
      };
      return _togglesCache;
    }
  }

  function isWorldIsolated(sd) {
    try {
      const h = P && P.ChordHost;
      if (h && typeof h.isWorldIsolated === 'function' && h.isWorldIsolated !== isWorldIsolated) {
        return Boolean(h.isWorldIsolated(sd));
      }
      const cur = sd || readStatData();
      const w = (cur && typeof cur === 'object') ? (cur.世界 || cur.world || (Object.prototype.hasOwnProperty.call(cur, '世界观隔离') ? cur : null)) : null;
      if (w && typeof w === 'object') {
        const raw = w.世界观隔离 != null ? w.世界观隔离 : w.worldIsolated;
        if (raw != null) return Boolean(raw);
      }
    } catch (e) {}
    return false;
  }
  try {
    const _h = (P.ChordHost && typeof P.ChordHost === 'object') ? P.ChordHost : (P.ChordHost = { __v: 1, _q: [], ready: false, use(fn) { if (typeof fn === 'function') this.ready ? fn(this) : this._q.push(fn); } });
    if (typeof _h.isWorldIsolated !== 'function') _h.isWorldIsolated = isWorldIsolated;
  } catch (e) {}

  function isAncientOrNoTerminalIso(sd) {
    if (!isWorldIsolated(sd)) return false;
    try {
      const cur = sd || readStatData();
      const w = (cur && cur.世界 && typeof cur.世界 === 'object') ? cur.世界 : {};
      if (w.无终端 === true) return true;
      const form = String(w.终端形态 || w.通讯形态 || w.时代 || w.世界观 || '').trim();
      if (/无终端|古代|古风|仙侠|武侠|中世纪|西幻|奇幻|魔法|信鸽|飞剑|传书/.test(form)) return true;
    } catch (e) {}
    return false;
  }
  function getShellBrandName(sd) {
    if (isAncientOrNoTerminalIso(sd)) return '随身传讯';
    if (isWorldIsolated(sd)) return '随身通讯';
    return '诺亚终端';
  }
  function getMediaBrand(sd) {
    return isWorldIsolated(sd) ? '本地快讯' : '天穹热搜';
  }
  function getSafeRegionName(sd) {
    const cur = sd || readStatData() || {};
    const reg = String((cur && cur.世界 && cur.世界.当前大区) || '').trim();
    if (reg) return reg;
    return isWorldIsolated(cur) ? '当前区域' : '诺亚箱庭';
  }
  function getFallbackNpcName(sd, idx) {
    const cur = sd || readStatData() || {};
    const i = Math.max(0, Number(idx) || 0) % 3;
    if (isWorldIsolated(cur)) {
      return ['本地联络人', '路过熟人', '街区见闻者'][i];
    }
    return ['值班调律员', '箱庭路人', '频段观察员'][i];
  }
  function normalizeKnownLevel(raw) {
    const s = String(raw == null ? '' : raw).trim();
    if (!s || s === '未知' || /^(E0|L0|C0)$/i.test(s)) return 0;
    if (/^(听过传闻|风声|传闻|E1|L1|C1)$/i.test(s)) return 1;
    if (/^(已知切口|初探|知情|线索|E2|L2|C2)$/i.test(s)) return 2;
    if (/^(获知全貌|深查|已揭晓|真相|E3|L3|C3)$/i.test(s)) return 3;
    return 1;
  }
  function sanitizePhoneText(raw) {
    const s = String(raw || '').trim();
    if (!s) return '';
    return s.replace(/(?:真凶|幕后黑手|真正幕后|结局真相)[：:][^。\n;；]*/g, '（内情未明）').trim();
  }
  function getSafeEventTitle(evKey, obj) {
    const o = (obj && typeof obj === 'object') ? obj : {};
    const lv = normalizeKnownLevel(o.已知);
    if (lv === 0) {
      const ds = String(o.大区 || o.地点 || '').trim();
      return ds ? (ds + ' · 模糊动向') : '当前区域 · 模糊动向';
    }
    const pub = String(o.公开名目 || o.公开名称 || o.标题 || '').trim();
    if (pub) return sanitizePhoneText(pub);
    return sanitizePhoneText(String(evKey || '未明动向').trim());
  }
  function isKnownSender(name, sd) {
    const n = String(name || '').trim();
    if (!n) return false;
    if (/^(匿名|陌生|未知|系统|快讯|信使)/.test(n)) return false;
    const cur = sd || readStatData() || {};
    if (cur.羁绊 && typeof cur.羁绊 === 'object' && Object.prototype.hasOwnProperty.call(cur.羁绊, n)) return true;
    if (cur.在场角色 && typeof cur.在场角色 === 'object' && Object.prototype.hasOwnProperty.call(cur.在场角色, n)) return true;
    if (cur.队伍 && typeof cur.队伍 === 'object' && Object.prototype.hasOwnProperty.call(cur.队伍, n)) return true;
    if (cur.终端 && cur.终端.私信 && typeof cur.终端.私信 === 'object' && Object.prototype.hasOwnProperty.call(cur.终端.私信, n)) return true;
    return false;
  }
  function makeCalMemId(kind, id) {
    try {
      if (P.ChordCalendarCore && typeof P.ChordCalendarCore.makeMemId === 'function') {
        return P.ChordCalendarCore.makeMemId(kind, id);
      }
    } catch (e) {}
    return 'cal:' + String(kind || 'ev') + ':' + String(id || '').trim();
  }
  function computePhoneNextDayStr(sd, offsetDays) {
    const w = (sd && sd.世界 && typeof sd.世界 === 'object') ? sd.世界 : {};
    const curStr = String(w['纪年日期'] || w['日期'] || '').trim();
    const calCfg = (w['历法配置'] && typeof w['历法配置'] === 'object') ? w['历法配置'] : ((w['历法'] && typeof w['历法'] === 'object') ? w['历法'] : null);
    const step = Number.isFinite(Number(offsetDays)) && Number(offsetDays) > 0 ? Math.floor(Number(offsetDays)) : 1;
    try {
      if (curStr && P.ChordCalendarCore) {
        if (typeof P.ChordCalendarCore.addCalDays === 'function') {
          const added = P.ChordCalendarCore.addCalDays(curStr, step, calCfg, '');
          if (added) return String(added).trim();
        }
        if (typeof P.ChordCalendarCore.buildWeekDays === 'function' && step <= 6) {
          const days = P.ChordCalendarCore.buildWeekDays(curStr, calCfg, '');
          if (Array.isArray(days) && days[step]) {
            const pick = days[step].dateStr || days[step].key || days[step].label || '';
            if (pick) return String(pick).trim();
          }
        }
      }
    } catch (e) {}
    const m = curStr.match(/^(.*?)(\d+)(日|天)?$/);
    if (m) return `${m[1]}${Number(m[2]) + step}${m[3] || ''}`;
    return curStr || '';
  }
  function writeInviteActionToMvu(invId, memId, evKey, action, extra) {
    const act = String(action || '').trim();
    const postponeDay = String((extra && extra.postponeDay) || '').trim();
    const nodeAtt = act === '已赴约' ? '已切入' : act;
    const isClosedAtt = /^(婉拒|旁观|已委托|已处理)$/.test(nodeAtt);
    return writeLatestStat(d => {
      let touched = false;
      if (d && d.终端 && Array.isArray(d.终端.待处理邀约)) {
        d.终端.待处理邀约.forEach(inv => {
          if (!inv || typeof inv !== 'object') return;
          const iid = String(inv.id || '').trim();
          const imem = String(inv.memId || '').trim();
          if ((invId && iid === invId) || (memId && imem === memId)) {
            if (act) inv.状态 = act;
            inv.已读 = true;
            if (postponeDay) inv.延后至日 = postponeDay;
            touched = true;
          }
        });
      }
      if (d && d.世界 && Array.isArray(d.世界.日历节点) && (memId || invId)) {
        d.世界.日历节点.forEach(nd => {
          if (!nd || typeof nd !== 'object') return;
          const nid = String(nd.id || nd.公开名目 || nd.标题 || '').trim();
          const nmem = String(nd.memId || makeCalMemId('node', nid)).trim();
          if ((memId && nmem === memId) || (invId && nid === invId)) {
            nd.玩家态度 = nodeAtt;
            if (postponeDay) nd.延期至 = postponeDay;
            touched = true;
          }
        });
      }
      if (d && d.事件 && evKey && d.事件[evKey] && typeof d.事件[evKey] === 'object') {
        d.事件[evKey].玩家态度 = nodeAtt;
        if (isClosedAtt) d.事件[evKey].玩家处理 = '已处理';
        if (postponeDay) d.事件[evKey].延期至 = postponeDay;
        touched = true;
      }
      return touched;
    });
  }

  function getDefaultSystemPromptTemplate(kind) {
    const title = getCardTitle();
    if (kind === 'chat') {
      return [
        '【当前主线时刻】{{时间}}（第 {{楼层}} 楼）｜大区：{{大区}}。',
        `你是《${title}》中的角色「{{角色名}}」，正在通过随身终端与「{{玩家名}}」发私信互动。`,
        '【防串戏铁律】只回应标有「[此刻…]」的最新发言与近距对话；「往日已结束私信备忘」仅作背景记忆，严禁续答或复读已结束的旧话题。',
        '角色档案要点：{{档案}}',
        '与主角关系：{{关系}}',
        '【近期主线正文参考】',
        '{{正文}}',
        '{{往日备忘}}',
        '注意：切勿上帝视角剧透你不可能亲眼看到的他人私密细节；但若正文记录了你与主角直接对话、约定暗号或主角刚向你传达的信息，无论是否仍在现场，均可自然接茬回应。',
        '请以手机聊天口吻自然回复 1~3 句，口语化、有个性，不要写长段旁白。',
      ].join('\n');
    }
    if (kind === 'call') {
      return [
        '【当前主线时刻】{{时间}}（第 {{楼层}} 楼）｜大区：{{大区}}。',
        `你是《${title}》中的角色「{{角色名}}」，正在通过随身终端与「{{玩家名}}」进行实时视频/语音通话。`,
        '【防串戏铁律】只回应标有「[此刻…]」的最新发言与近距对话；「往日已结束私信备忘」仅作背景记忆，严禁续答或复读已结束的旧话题。',
        '角色档案要点：{{档案}}',
        '与主角关系：{{关系}}',
        '【近期主线正文参考】',
        '{{正文}}',
        '{{往日备忘}}',
        '注意：切勿上帝视角剧透你不可能亲眼看到的他人私密细节；但若正文记录了你与主角直接对话、约定暗号或主角刚向你传达的信息，无论是否仍在现场，均可自然接茬回应。',
        '请以第一人称口语自然回应 1~3 句，贴合性格与当下场景，不要写旁白或系统说明。',
      ].join('\n');
    }
    if (kind === 'moments') {
      return `你是《${title}》小手机「同伴动态」生成器。当前大区：{{大区}}，时刻：{{时间}}，热搜：{{热搜}}。请结合当前大区、时段、同伴与近期世界动态，生成 2~3 条鲜活口语化的角色朋友圈动态。只输出纯 JSON 数组，格式：[{"发布者":"角色名","大区":"大区名","时间":"时段或HH:MM","内容":"25~80字动态正文","点赞":["角色A"],"评论":["角色B：简短吐槽"]}]。不要输出任何多余文字。`;
    }
    if (kind === 'forum') {
      return `你是《${title}》小手机「匿名论坛」生成器。当前大区：{{大区}}，时刻：{{时间}}，热搜：{{热搜}}。请结合当前大区、时段与近期世界动态，生成 2~3 条接地气的吃瓜/情报/闲聊帖。只输出纯 JSON 数组，格式：[{"版块":"大区名或全区","标题":"不超过22字标题","楼主":"匿名马甲或角色名","热度":56,"内容":"40~90字主楼内容","回复":["路人甲：简短跟帖","路人乙：补刀回复"]}]。不要输出任何多余文字。`;
    }
    if (kind === 'crowd') {
      return `你是《${title}》小手机「朋友圈/论坛围观」群像互动生成器。当前大区：{{大区}}，时刻：{{时间}}。请根据正文与角色好感度生成 2~4 条鲜活的点赞与评论（被@点名角色必须回复；高好感可护短/吃醋/嘴硬，同伴间可互相拌嘴拆台）。只输出纯 JSON 对象：{"likes":["角色A","角色B"],"comments":[{"from":"角色A","replyTo":"","text":"15~45字口语评论"},{"from":"角色B","replyTo":"角色A","text":"15~45字互怼或接梗"}]}。不要输出多余文字。`;
    }
    const newsBrand = getMediaBrand(readStatData() || {});
    return `你是《${title}》「${newsBrand}」本地快讯编辑。当前大区：{{大区}}，时刻：{{时间}}，热搜：{{热搜}}。请结合当前大区与最新事件/余波，虚构 3 条鲜活接地气的市井快报/热搜。只输出 JSON 数组，格式：[{"tag":"本区速报","title":"不超过22字标题","body":"40~80字快报正文","spot":"具体地点"}]。不要输出任何多余文字。`;
  }

  const PUBLIC_PROMPT_KINDS = new Set(['moments', 'forum', 'news', 'crowd']);
  const PUBLIC_STORY_FENCE = '【公开表象线索｜仅可取材路人可见的动静与传闻，严禁引用内心独白、密室私聊与未公开身份】';

  function resolvePromptPlaceholders(raw, sdObj, locObj, extraCtx) {
    const sd = sdObj || readStatData() || {};
    const isolated = isWorldIsolated(sd);
    const loc = locObj || loadLocal();
    const w = (sd.世界 && typeof sd.世界 === 'object') ? sd.世界 : {};
    const curReg = getSafeRegionName(sd);
    const heroName = String((sd.主角 && sd.主角.姓名) || '主角').trim() || '主角';
    const peerName = String((extraCtx && extraCtx.peer) || '').trim();
    const kind = String((extraCtx && extraCtx.kind) || '').trim();
    const gameDate = String(w.纪年日期 || '').trim();
    const timeSlot = String(w.时间段 || '').trim();
    const timeMeta = [gameDate, timeSlot].filter(Boolean).join(' ') || nowTimeLabel();
    const curFloor = getMainChatFloorCount();
    const hotTopics = Array.isArray(loc && loc.hotTopics) ? loc.hotTopics.filter(Boolean) : [];
    const hotText = hotTopics.length ? hotTopics.map(t => '#' + t).join('、') : '暂无热搜';
    const bond = (peerName && sd.羁绊 && sd.羁绊[peerName]) ? sd.羁绊[peerName] : null;
    const relText = bond
      ? `好感度 ${bond.好感度 != null ? bond.好感度 : '未知'}${bond.关系 ? '，关系：' + bond.关系 : ''}`
      : '暂无羁绊记录';
    const roster = (!isolated && peerName && P.__njRoster && P.__njRoster[peerName]) ? P.__njRoster[peerName] : null;
    const rosterText = roster
      ? (Array.isArray(roster) ? roster.slice(0, 6).join(' / ') : JSON.stringify(roster).slice(0, 180))
      : '以当前对话与世界观设定为准';
    let out = String(raw || '')
      .replace(/\{\{\s*大区\s*\}\}/g, curReg)
      .replace(/\{\{\s*热搜\s*\}\}/g, hotText)
      .replace(/\{\{\s*玩家名\s*\}\}/g, heroName)
      .replace(/\{\{\s*角色名\s*\}\}/g, peerName || '对方')
      .replace(/\{\{\s*时间\s*\}\}/g, timeMeta)
      .replace(/\{\{\s*楼层\s*\}\}/g, String(curFloor))
      .replace(/\{\{\s*关系\s*\}\}/g, relText)
      .replace(/\{\{\s*档案\s*\}\}/g, rosterText)
      .replace(/\{\{\s*卡名\s*\}\}/g, getCardTitle());
    if (/\{\{\s*正文\s*\}\}/.test(out)) {
      if (PUBLIC_PROMPT_KINDS.has(kind)) {
        const pubDigest = buildPublicStoryDigest(sd, { floors: 2, maxChars: 420 });
        const wrapped = pubDigest
          ? `${PUBLIC_STORY_FENCE}\n${pubDigest}`
          : `${PUBLIC_STORY_FENCE}\n（当前无公开表象线索，请仅结合大区、时段与公开事件创作）`;
        out = out.replace(/\{\{\s*正文\s*\}\}/g, wrapped);
      } else {
        const storyCtx = (extraCtx && typeof extraCtx.storyCtx === 'string') ? extraCtx.storyCtx : buildRecentStoryContext(sd);
        out = out.replace(/\{\{\s*正文\s*\}\}/g, storyCtx || '（当前未读取主线正文）');
      }
    }
    if (/\{\{\s*往日备忘\s*\}\}/.test(out)) {
      out = out.replace(/\{\{\s*往日备忘\s*\}\}/g, String((extraCtx && extraCtx.archiveBlock) || '').trim() || '（无往日私信备忘）');
    }
    return out;
  }

  function composeSystemPrompt(kind, defaultSys, sdObj, locObj, extraCtx) {
    const tg = loadToggles();
    const cpMap = (tg && tg.customPrompts) ? tg.customPrompts : {};
    const modeMap = (tg && tg.customPromptModes) ? tg.customPromptModes : {};
    let effKind = kind;
    let raw = String(cpMap[kind] || '').trim();
    if (!raw && kind === 'call') {
      raw = String(cpMap.chat || '').trim();
      effKind = 'chat';
    }
    const mode = (modeMap[effKind] === 'override') ? 'override' : 'append';
    const sd = sdObj || readStatData();
    const isolated = isWorldIsolated(sd);
    const loc = locObj || loadLocal();
    const curReg = getSafeRegionName(sd);
    const isoNote = isolated ? `\n\n【世界观隔离生效中】：当前处于独立自定义世界观「${curReg}」，严禁在论坛、热搜、动态或私信中引入诺亚箱庭、十大区、千夏学园都、极乐霓虹界等外部设定。` : '';
    const pubGuardNote = PUBLIC_PROMPT_KINDS.has(effKind) ? `\n${PUBLIC_STORY_FENCE}` : '';
    if (!raw) return String(defaultSys || '') + pubGuardNote + isoNote;
    const ctxWithKind = Object.assign({}, (extraCtx && typeof extraCtx === 'object') ? extraCtx : {}, { kind: effKind });
    const resolved = resolvePromptPlaceholders(raw, sd, loc, ctxWithKind);
    if (mode === 'override') {
      let finalPrompt = resolved;
      const arch = String((extraCtx && extraCtx.archiveBlock) || '');
      if (arch && !/\{\{\s*往日备忘\s*\}\}/.test(raw)) {
        finalPrompt += arch;
      }
      if (kind === 'chat' || kind === 'call') {
        const peer = String((extraCtx && extraCtx.peer) || '').trim();
        const cfg = loadApiCfg();
        if (peer && cfg.autoSticker !== false && diffManifest && diffManifest[peer] && finalPrompt.indexOf('[表情:') < 0) {
          const moods = Object.keys(diffManifest[peer]);
          if (moods.length) {
            finalPrompt += `\n若情绪合适，可在回复末尾附带一个表情标记 [表情:表情名]，可用表情仅限：${moods.join('、')}。`;
          }
        }
        for (let i = 0; i < _promptMiddlewares.length; i++) {
          try {
            const res = _promptMiddlewares[i].fn(finalPrompt, { peer, sd, isCall: kind === 'call', host: P.ChordHost });
            if (typeof res === 'string' && res.trim()) finalPrompt = res;
          } catch (e) {
            console.warn('[ChordPhone] prompt middleware failed:', e);
          }
        }
      }
      return finalPrompt + (finalPrompt.indexOf(PUBLIC_STORY_FENCE) < 0 ? pubGuardNote : '') + isoNote;
    }
    return `${String(defaultSys || '')}${pubGuardNote}\n\n【玩家自定义生成指令（最高优先级，必须严格遵守）】：\n${resolved}${isoNote}`;
  }

  function buildCustomPromptBlock(kind, sdObj, locObj, extraCtx) {
    const tg = loadToggles();
    const cpMap = (tg && tg.customPrompts) ? tg.customPrompts : {};
    let raw = String(cpMap[kind] || '').trim();
    if (!raw && kind === 'call') raw = String(cpMap.chat || '').trim();
    const sd = sdObj || readStatData();
    const isolated = isWorldIsolated(sd);
    const loc = locObj || loadLocal();
    const curReg = getSafeRegionName(sd);
    const isoNote = isolated ? `\n\n【世界观隔离生效中】：当前处于独立自定义世界观「${curReg}」，严禁在论坛、热搜、动态或私信中引入诺亚箱庭、十大区、千夏学园都、极乐霓虹界等外部设定。` : '';
    if (!raw) return isoNote;
    const ctxWithKind = Object.assign({}, (extraCtx && typeof extraCtx === 'object') ? extraCtx : {}, { kind });
    const resolved = resolvePromptPlaceholders(raw, sd, loc, ctxWithKind);
    return `\n\n【玩家自定义生成指令（最高优先级，必须严格遵守）】：\n${resolved}${isoNote}`;
  }

  function saveToggles(tg) {
    _togglesCache = tg;
    safeSetStorage(TOGGLES_KEY, tg);
  }

  const ANCIENT_HIDDEN_APPS = new Set(['market', 'forum', 'moments', 'gallery', 'nearby', 'bottle']);
  function isAppEnabled(appId) {
    const key = String(appId);
    if (ANCIENT_HIDDEN_APPS.has(key) && isAncientOrNoTerminalIso()) return false;
    const tg = loadToggles();
    return !(tg.disabledApps && tg.disabledApps[key]);
  }

  function getEnabledApps() {
    const list = apps.filter(a => isAppEnabled(a.id));
    return list.length ? list : apps.slice(0, 1);
  }

  function isSubApiReady(cfg) {
    const c = cfg || loadApiCfg();
    return c.channel === 'sub' && !!String(c.baseUrl || '').trim() && !!String(c.apiKey || '').trim() && !!String(c.model || '').trim();
  }

  const CARD_PRESET_GEN_PREFIX = Object.freeze({
    dm: 'noah_phone_dm_',
    call: 'noah_phone_call_',
  });

  // @phone-timeout-ssot-start
  const PHONE_TIMEOUT_POLICY = Object.freeze({
    defaultSec: 600,
    minSec: 15,
    maxSec: 3600,
    streamIdleCapSec: 600,
    hardCapMinSec: 1800,
    hardCapMultiplier: 3,
    quickChipsSec: Object.freeze([180, 300, 600, 900, 0]),
    subApiDefaultSec: 600,
    modelsFetchTimeoutSec: 20,
  });

  let _presetGenSeq = 0;
  const _activePresetGenIds = new Set();
  const _abortedPresetGenIds = new Set();
  const _presetAbortResolvers = new Map();
  let _dmReqSeq = 0;
  let _activeDmReqId = 0;
  let _activeDmKind = '';
  const PRESET_DM_ABORTED = Symbol('PRESET_DM_ABORTED');

  function normalizePhoneTimeoutSec(raw, fallbackSec) {
    const fb = (typeof fallbackSec === 'number' && Number.isFinite(fallbackSec) && fallbackSec >= 0)
      ? Math.floor(fallbackSec)
      : PHONE_TIMEOUT_POLICY.defaultSec;
    if (raw === null || raw === undefined || raw === '') return fb;
    const n = Number(raw);
    if (!Number.isFinite(n) || n < 0) return fb;
    const sec = Math.floor(n);
    if (sec === 0) return 0;
    return Math.max(PHONE_TIMEOUT_POLICY.minSec, Math.min(PHONE_TIMEOUT_POLICY.maxSec, sec));
  }

  function computePresetTimeoutPlan(userSec) {
    const sec = normalizePhoneTimeoutSec(userSec, PHONE_TIMEOUT_POLICY.defaultSec);
    if (sec === 0) {
      return {
        disabled: true,
        userSec: 0,
        firstByteMs: 0,
        streamIdleSec: 0,
        streamIdleMs: 0,
        hardCapSec: 0,
        hardCapMs: 0,
      };
    }
    const streamIdleSec = Math.min(sec, PHONE_TIMEOUT_POLICY.streamIdleCapSec);
    const hardCapSec = Math.max(sec * PHONE_TIMEOUT_POLICY.hardCapMultiplier, PHONE_TIMEOUT_POLICY.hardCapMinSec);
    return {
      disabled: false,
      userSec: sec,
      firstByteMs: sec * 1000,
      streamIdleSec,
      streamIdleMs: streamIdleSec * 1000,
      hardCapSec,
      hardCapMs: hardCapSec * 1000,
    };
  }

  function resolveSubApiTimeoutMs(optsTimeoutMs, cfgTimeoutSec) {
    if (optsTimeoutMs !== null && optsTimeoutMs !== undefined && optsTimeoutMs !== '') {
      const rawOpt = Number(optsTimeoutMs);
      if (Number.isFinite(rawOpt)) {
        if (rawOpt === 0) return 0;
        if (rawOpt >= 5000) return Math.floor(rawOpt);
      }
    }
    const sec = normalizePhoneTimeoutSec(cfgTimeoutSec, PHONE_TIMEOUT_POLICY.subApiDefaultSec);
    return sec === 0 ? 0 : sec * 1000;
  }

  function formatTimeoutSecLabel(sec) {
    const s = Number(sec);
    if (!Number.isFinite(s) || s <= 0) return '不限时';
    const whole = Math.round(s);
    if (whole >= 60 && whole % 60 === 0) return `${whole / 60}分钟（${whole}秒）`;
    return `${whole}秒`;
  }

  function formatTimeoutChipLabel(sec) {
    const s = Number(sec);
    if (!Number.isFinite(s) || s <= 0) return '不限时';
    const whole = Math.round(s);
    return (whole >= 60 && whole % 60 === 0) ? `${whole / 60}分` : `${whole}秒`;
  }

  function makePhoneTimeoutError(code, msg, extra) {
    const err = new Error(msg);
    err.code = code;
    if (extra && typeof extra === 'object') Object.assign(err, extra);
    return err;
  }

  function isMainChatGeneratingNow() {
    try {
      if (P && P.is_send_press === true) return true;
      const stopEl = doc && doc.getElementById ? doc.getElementById('mes_stop') : null;
      if (stopEl && stopEl.style && stopEl.style.display !== 'none' && (!stopEl.classList || !stopEl.classList.contains('displayNone'))) {
        return true;
      }
      const sendEl = doc && doc.getElementById ? doc.getElementById('send_but') : null;
      if (sendEl && sendEl.disabled) return true;
    } catch (e) {
      console.warn('[ChordPhone] isMainChatGeneratingNow check failed:', e);
    }
    return false;
  }

  function getTavernGenerateApi() {
    const th = (typeof TavernHelper !== 'undefined' && TavernHelper)
      ? TavernHelper
      : (P && P.TavernHelper ? P.TavernHelper : null);
    const genFn = (th && typeof th.generate === 'function')
      ? th.generate.bind(th)
      : (typeof generate === 'function' ? generate : null);
    const stopFn = (th && typeof th.stopGenerationById === 'function')
      ? th.stopGenerationById.bind(th)
      : (typeof stopGenerationById === 'function' ? stopGenerationById : (P && typeof P.stopGenerationById === 'function' ? P.stopGenerationById.bind(P) : null));
    return { generate: genFn, stopGenerationById: stopFn };
  }

  function getTavernEventApi() {
    const th = (typeof TavernHelper !== 'undefined' && TavernHelper)
      ? TavernHelper
      : (P && P.TavernHelper ? P.TavernHelper : null);
    const onFn = (th && typeof th.eventOn === 'function')
      ? th.eventOn.bind(th)
      : (typeof eventOn === 'function' ? eventOn : (P && typeof P.eventOn === 'function' ? P.eventOn.bind(P) : null));
    const offFn = (th && typeof th.eventRemoveListener === 'function')
      ? th.eventRemoveListener.bind(th)
      : (typeof eventRemoveListener === 'function'
        ? eventRemoveListener
        : (P && typeof P.eventRemoveListener === 'function'
          ? P.eventRemoveListener.bind(P)
          : (th && typeof th.eventOff === 'function'
            ? th.eventOff.bind(th)
            : (typeof eventOff === 'function' ? eventOff : (P && typeof P.eventOff === 'function' ? P.eventOff.bind(P) : null)))));
    return { on: onFn, off: offFn };
  }

  function abortActivePresetGens(reason, prefix) {
    const pfx = String(prefix || '');
    const idSet = new Set();
    _activePresetGenIds.forEach(id => {
      if (!pfx || String(id).startsWith(pfx)) idSet.add(id);
    });
    _presetAbortResolvers.forEach((_, id) => {
      if (!pfx || String(id).startsWith(pfx)) idSet.add(id);
    });
    const ids = Array.from(idSet);
    if (!ids.length) return;
    ids.forEach(id => {
      _activePresetGenIds.delete(id);
      _abortedPresetGenIds.add(id);
      if (_abortedPresetGenIds.size > 64) {
        const oldest = _abortedPresetGenIds.values().next().value;
        if (oldest !== undefined) _abortedPresetGenIds.delete(oldest);
      }
      const resolver = _presetAbortResolvers.get(id);
      if (resolver) {
        _presetAbortResolvers.delete(id);
        try {
          resolver(PRESET_DM_ABORTED);
        } catch (resErr) {
          console.warn(`[ChordPhone] abortActivePresetGens(${reason || 'unknown'}) resolver failed:`, resErr);
        }
      }
    });
    const gApi = getTavernGenerateApi();
    if (!gApi.stopGenerationById) return;
    ids.forEach(id => {
      try {
        Promise.resolve(gApi.stopGenerationById(id)).catch(err => {
          console.warn(`[ChordPhone] abortActivePresetGens(${reason || 'unknown'}) stopGenerationById failed:`, err);
        });
      } catch (stopErr) {
        console.warn(`[ChordPhone] abortActivePresetGens(${reason || 'unknown'}) stopGenerationById threw:`, stopErr);
      }
    });
  }

  function extractPresetResponseText(res) {
    if (typeof res === 'string') return res;
    if (res && typeof res === 'object') {
      if (typeof res.content === 'string') return res.content;
      if (typeof res.text === 'string') return res.text;
      if (typeof res.message === 'string') return res.message;
      if (res.message && typeof res.message === 'object' && typeof res.message.content === 'string') return res.message.content;
      if (typeof res.result === 'string') return res.result;
    }
    return '';
  }

  function getTaBridge() {
    try {
      const topWin = (typeof window !== 'undefined' && window.top) ? window.top : null;
      const b = (topWin && topWin.NoahTaBridge)
        || (typeof P !== 'undefined' && P && P.NoahTaBridge)
        || (typeof window !== 'undefined' && window.NoahTaBridge)
        || null;
      return (b && typeof b === 'object') ? b : null;
    } catch (_) {
      try {
        const b = (typeof P !== 'undefined' && P && P.NoahTaBridge)
          || (typeof window !== 'undefined' && window.NoahTaBridge)
          || null;
        return (b && typeof b === 'object') ? b : null;
      } catch (__) {
        return null;
      }
    }
  }

  function cleanPresetResponseText(rawText) {
    let text = String(rawText || '');
    const taBridge = getTaBridge();
    if (taBridge && typeof taBridge.sanitizeText === 'function') {
      try {
        const sanitized = taBridge.sanitizeText(text, 'prose');
        if (typeof sanitized === 'string') text = sanitized;
      } catch (err) {
        console.warn('[ChordPhone] taBridge.sanitizeText failed:', err);
      }
    }
    return text
      .replace(/<(think|thinking|thought|cot|reasoning)\b[^>]*>[\s\S]*?<\/\1>/gi, '')
      .replace(/<(think|thinking|thought|cot|reasoning)\b[^>]*>[\s\S]*$/gi, '')
      .replace(/[\u2800\u00a6]+/g, '')
      .trim();
  }

  function isStreamProtocolError(err) {
    const msg = String((err && err.message) || err || '').toLowerCase();
    if (!msg) return false;
    return /(?:stream|sse|event-stream|reasoning|include_reasoning|chunked|unexpected end|body stream|readable ?stream|failed to parse|invalid json)/.test(msg);
  }

  function attachPresetStreamWatchdog(genId, plan, listenStream, onProgress, onTimeout) {
    const startedAt = Date.now();
    let lastActivityAt = startedAt;
    let hasFirstToken = false;
    let lastTextLen = 0;
    let lastReasoningLen = 0;
    let partialText = '';
    let disposed = false;
    let firstByteTimer = 0;
    let idleTimer = 0;
    let hardCapTimer = 0;
    const boundRemovers = [];

    const clearAllTimers = () => {
      if (firstByteTimer) { clearTimeout(firstByteTimer); firstByteTimer = 0; }
      if (idleTimer) { clearTimeout(idleTimer); idleTimer = 0; }
      if (hardCapTimer) { clearTimeout(hardCapTimer); hardCapTimer = 0; }
    };

    const fireTimeout = (code, msg, timeoutSec) => {
      if (disposed) return;
      disposed = true;
      clearAllTimers();
      const cleanedPartial = cleanPresetResponseText(partialText);
      const elapsedSec = Math.max(1, Math.round((Date.now() - startedAt) / 1000));
      onTimeout(makePhoneTimeoutError(code, msg, {
        partialText: cleanedPartial,
        elapsedSec,
        timeoutSec,
      }));
    };

    const armIdleTimer = () => {
      if (disposed || plan.disabled || plan.streamIdleMs <= 0) return;
      if (idleTimer) clearTimeout(idleTimer);
      idleTimer = setTimeout(() => {
        fireTimeout(
          'PHONE_PRESET_STREAM_STALL',
          `酒馆预设流式输出停滞超过 ${formatTimeoutSecLabel(plan.streamIdleSec)}，已自动中止请求，请重试或切换通道。`,
          plan.streamIdleSec
        );
      }, plan.streamIdleMs);
    };

    if (!plan.disabled) {
      if (plan.firstByteMs > 0) {
        firstByteTimer = setTimeout(() => {
          if (hasFirstToken) return;
          fireTimeout(
            'PHONE_PRESET_FIRST_BYTE_TIMEOUT',
            `酒馆预设等待首包响应超时（${formatTimeoutSecLabel(plan.userSec)}），已自动中止请求，请重试或切换通道。`,
            plan.userSec
          );
        }, plan.firstByteMs);
      }
      if (plan.hardCapMs > 0) {
        hardCapTimer = setTimeout(() => {
          fireTimeout(
            'PHONE_PRESET_HARD_CAP_TIMEOUT',
            `酒馆预设总生成耗时已达上限（${formatTimeoutSecLabel(plan.hardCapSec)}），已自动中止请求。`,
            plan.hardCapSec
          );
        }, plan.hardCapMs);
      }
    }

    if (listenStream) {
      const evApi = getTavernEventApi();
      if (evApi.on) {
        const makeTokenHandler = (kind) => (arg0, arg1) => {
          if (disposed) return;
          const text = typeof arg0 === 'string'
            ? arg0
            : (arg0 && typeof arg0 === 'object' && typeof arg0.text === 'string' ? arg0.text : '');
          const evGenId = typeof arg1 === 'string'
            ? arg1
            : (arg0 && typeof arg0 === 'object' ? String(arg0.generation_id || arg0.generationId || '') : '');
          if (evGenId) {
            if (evGenId !== genId) return;
          } else {
            if (isMainChatGeneratingNow() || _activePresetGenIds.size !== 1) return;
          }
          if (kind === 'text') {
            if (text.length <= lastTextLen) return;
            lastTextLen = text.length;
            partialText = text;
          } else {
            if (text.length <= lastReasoningLen) return;
            lastReasoningLen = text.length;
          }
          const now = Date.now();
          lastActivityAt = now;
          if (!hasFirstToken) {
            hasFirstToken = true;
            if (firstByteTimer) { clearTimeout(firstByteTimer); firstByteTimer = 0; }
          }
          armIdleTimer();
          if (typeof onProgress === 'function') {
            try {
              onProgress({
                stage: kind === 'reasoning' ? 'reasoning' : 'streaming',
                chars: lastTextLen,
                reasoningChars: lastReasoningLen,
                lastActivityAt: now,
              });
            } catch (progErr) {
              console.warn('[ChordPhone] onProgress callback failed:', progErr);
            }
          }
        };

        [
          ['js_stream_token_received_fully', 'text'],
          ['js_reasoning_token_received_fully', 'reasoning'],
        ].forEach(pair => {
          const evName = pair[0];
          const handler = makeTokenHandler(pair[1]);
          try {
            const ret = evApi.on(evName, handler);
            boundRemovers.push(() => {
              try {
                if (ret && typeof ret.stop === 'function') ret.stop();
                else if (typeof ret === 'function') ret();
              } catch (stopErr) {
                console.warn(`[ChordPhone] event disposer(${evName}) failed:`, stopErr);
              }
              if (evApi.off) {
                try {
                  evApi.off(evName, handler);
                } catch (offErr) {
                  console.warn(`[ChordPhone] eventOff(${evName}) failed:`, offErr);
                }
              }
            });
          } catch (bindErr) {
            console.warn(`[ChordPhone] eventOn(${evName}) failed:`, bindErr);
          }
        });
      }
    }

    return {
      getSnapshot() {
        return {
          hasFirstToken,
          partialText,
          lastTextLen,
          lastReasoningLen,
          startedAt,
          lastActivityAt,
        };
      },
      dispose() {
        disposed = true;
        clearAllTimers();
        while (boundRemovers.length) {
          const rm = boundRemovers.pop();
          if (rm) rm();
        }
      },
    };
  }

  async function callMainPresetForDm(sysPrompt, recentMsgs, userMsgContent, kind, callOpts) {
    const api = getTavernGenerateApi();
    if (!api.generate) {
      throw new Error('当前环境未检测到 TavernHelper.generate()（请确认已启用酒馆助手 JS-Slash-Runner，或关闭「私信/通话走酒馆预设」改用独立副 API / 主聊天）');
    }
    const tg = loadToggles();
    const skipTaCore = Boolean(tg && tg.skipTaCoreForDm === true);
    const taBridge = getTaBridge();
    const plan = computePresetTimeoutPlan(tg && tg.presetDmTimeoutSec);
    const onProgress = (callOpts && typeof callOpts.onProgress === 'function') ? callOpts.onProgress : null;
    const genPrefix = kind === 'call' ? CARD_PRESET_GEN_PREFIX.call : CARD_PRESET_GEN_PREFIX.dm;
    const makeGenId = () => `${genPrefix}${Date.now()}_${++_presetGenSeq}`;
    const primaryGenId = makeGenId();
    const trackedGenIds = [];
    const historyPrompts = [];
    (Array.isArray(recentMsgs) ? recentMsgs : []).slice(-8).forEach(m => {
      if (!m || !m.content) return;
      historyPrompts.push({
        role: m.role === 'assistant' ? 'assistant' : 'user',
        content: String(m.content),
      });
    });
    if (!historyPrompts.length) {
      historyPrompts.push({
        role: 'system',
        content: '（以下为私信/通话即时对话，按上方设定直接回复）',
      });
    }

    const buildGenCfg = (shouldStream, activeGenId) => ({
      user_input: String(userMsgContent || ''),
      should_stream: Boolean(shouldStream),
      should_silence: true,
      generation_id: activeGenId,
      injects: [
        {
          role: 'system',
          content: String(sysPrompt || ''),
          position: 'in_chat',
          depth: 0,
          should_scan: false,
        },
      ],
      overrides: {
        world_info_before: '',
        world_info_after: '',
        char_description: '',
        char_personality: '',
        scenario: '',
        dialogue_examples: '',
        chat_history: {
          with_depth_entries: false,
          author_note: '',
          prompts: historyPrompts,
        },
      },
    });

    const stopGenSafely = (tag, activeGenId) => {
      if (!api.stopGenerationById) return;
      try {
        Promise.resolve(api.stopGenerationById(activeGenId)).catch(err => {
          console.warn(`[ChordPhone] ${tag} stopGenerationById failed:`, err);
        });
      } catch (stopErr) {
        console.warn(`[ChordPhone] ${tag} stopGenerationById threw:`, stopErr);
      }
    };

    const runAttempt = async (shouldStream, activeGenId) => {
      let isTimeout = false;
      let timeoutErr = null;
      let rejectTimeout = null;
      trackedGenIds.push(activeGenId);
      const abortPromise = new Promise(resolve => {
        _presetAbortResolvers.set(activeGenId, resolve);
      });
      _activePresetGenIds.add(activeGenId);
      const timeoutPromise = new Promise((_, reject) => {
        rejectTimeout = reject;
      });
      const watchdog = attachPresetStreamWatchdog(activeGenId, plan, shouldStream, onProgress, (tErr) => {
        isTimeout = true;
        timeoutErr = tErr;
        stopGenSafely(tErr.code || 'timeout', activeGenId);
        if (rejectTimeout) rejectTimeout(tErr);
      });
      try {
        const invokeGenerate = () => api.generate(buildGenCfg(shouldStream, activeGenId));
        const rawGenPromise = (skipTaCore && taBridge && typeof taBridge.withTaCoreBypassLease === 'function')
          ? Promise.resolve(taBridge.withTaCoreBypassLease(invokeGenerate, { tag: 'noah_phone_dm' }))
          : Promise.resolve(invokeGenerate());
        rawGenPromise.catch(err => {
          console.warn('[ChordPhone] callMainPresetForDm raw generate rejected:', err);
        });
        const res = await Promise.race([rawGenPromise, timeoutPromise, abortPromise]);
        if (res === PRESET_DM_ABORTED || _abortedPresetGenIds.has(activeGenId)) {
          return { aborted: true, text: '', snapshot: watchdog.getSnapshot() };
        }
        if (isTimeout) throw timeoutErr;
        if (res === undefined) {
          throw makePhoneTimeoutError(
            'PHONE_PRESET_EMPTY_UNDEFINED',
            '酒馆预设无痕生成返回空值（undefined），可能是流式通道异常或反代中断。'
          );
        }
        const rawText = extractPresetResponseText(res);
        const cleaned = cleanPresetResponseText(rawText);
        if (!cleaned) {
          if (_abortedPresetGenIds.has(activeGenId)) {
            return { aborted: true, text: '', snapshot: watchdog.getSnapshot() };
          }
          throw makePhoneTimeoutError(
            'PHONE_PRESET_EMPTY_RESPONSE',
            '酒馆预设无痕生成返回为空，请检查当前激活预设或 API 状态。'
          );
        }
        return { aborted: false, text: cleaned, snapshot: watchdog.getSnapshot() };
      } catch (err) {
        if (!isTimeout && _abortedPresetGenIds.has(activeGenId)) {
          return { aborted: true, text: '', snapshot: watchdog.getSnapshot() };
        }
        if (err && typeof err === 'object') {
          err._hadFirstToken = watchdog.getSnapshot().hasFirstToken;
          err._isTimeout = isTimeout;
        }
        throw err;
      } finally {
        watchdog.dispose();
        _presetAbortResolvers.delete(activeGenId);
        _activePresetGenIds.delete(activeGenId);
      }
    };

    try {
      try {
        const firstRes = await runAttempt(true, primaryGenId);
        if (firstRes.aborted) return PRESET_DM_ABORTED;
        return firstRes.text;
      } catch (firstErr) {
        let taSelfHealActive = false;
        if (!skipTaCore && taBridge && typeof taBridge.isSelfHealActive === 'function') {
          try {
            taSelfHealActive = taBridge.isSelfHealActive() === true;
          } catch (_) {
            taSelfHealActive = false;
          }
        }
        const isEmptyPresetErr = Boolean(
          firstErr && (
            firstErr.code === 'PHONE_PRESET_EMPTY_UNDEFINED'
            || firstErr.code === 'PHONE_PRESET_EMPTY_RESPONSE'
          )
        );
        const canFallbackNonStream = Boolean(
          firstErr
          && !firstErr._isTimeout
          && !firstErr._hadFirstToken
          && !_abortedPresetGenIds.has(primaryGenId)
          && !isMainChatGeneratingNow()
          && (
            (!taSelfHealActive && isEmptyPresetErr)
            || isStreamProtocolError(firstErr)
          )
        );
        if (!canFallbackNonStream) throw firstErr;
        console.warn('[ChordPhone] preset stream failed before first token, retrying once non-stream:', firstErr);
        if (onProgress) {
          try {
            onProgress({ stage: 'fallback_nonstream', chars: 0, reasoningChars: 0, lastActivityAt: Date.now() });
          } catch (progErr) {
            console.warn('[ChordPhone] fallback_nonstream onProgress failed:', progErr);
          }
        }
        const fallbackGenId = makeGenId();
        const retryRes = await runAttempt(false, fallbackGenId);
        if (retryRes.aborted) return PRESET_DM_ABORTED;
        return retryRes.text;
      }
    } finally {
      trackedGenIds.forEach(id => {
        _presetAbortResolvers.delete(id);
        _activePresetGenIds.delete(id);
        _abortedPresetGenIds.delete(id);
      });
    }
  }
  // @phone-timeout-ssot-end

  function isDmPresetMode(tg) {
    const t = tg || loadToggles();
    return Boolean(t && t.useMainPresetForDm === true);
  }

  function isDmInstantReplyReady(cfg, tg) {
    return isDmPresetMode(tg) || isSubApiReady(cfg);
  }

  /**
   * 判忙守卫：返回 true 表示当前正有私信/通话即时回复在途（已弹窗拦截），调用方应立即 return；
   * 返回 false 表示空闲，可继续发送。
   */
  function guardDmNotBusy() {
    if (isDmInstantReplyReady() && ui.subThinking) {
      try {
        if (P.toastr && typeof P.toastr.info === 'function') {
          P.toastr.info('对方正在回复中，请稍候或先点「中止」再发送');
        }
      } catch (e) {
        console.warn('[ChordPhone] guardDmNotBusy toastr failed:', e);
      }
      return true;
    }
    return false;
  }

  function resolveApiFormat(cfg) {
    const c = cfg || loadApiCfg();
    const rawFmt = String(c.apiFormat || 'auto').trim().toLowerCase();
    if (rawFmt === 'gemini') return 'gemini';
    if (rawFmt === 'openai') return 'openai';
    const u = String(c.baseUrl || '').trim().toLowerCase();
    const m = String(c.model || '').trim().toLowerCase();
    if (/generativelanguage\.googleapis\.com/i.test(u) || /\/v1beta(\/|$)/i.test(u)) return 'gemini';
    if (m.includes('gemini') && !/\/chat\/completions/i.test(u) && !/\/openai/i.test(u) && !/\/v1(\/|$)/i.test(u)) return 'gemini';
    return 'openai';
  }

  function normalizeGeminiBase(base) {
    let b = String(base || '').trim().replace(/[?#].*$/, '').replace(/\/+$/, '');
    if (!b) return '';
    b = b.replace(/\/chat\/completions$/i, '')
      .replace(/\/models\/[^/]+(?::generatecontent|:streamgeneratecontent)?$/i, '')
      .replace(/\/models$/i, '')
      .replace(/\/v1beta$/i, '')
      .replace(/\/v1$/i, '')
      .replace(/\/+$/, '');
    return b;
  }

  function normalizeGeminiApiUrl(base, endpoint, model, apiKey) {
    const root = normalizeGeminiBase(base);
    if (!root) return '';
    const key = String(apiKey || '').trim();
    const qs = key ? ('?key=' + encodeURIComponent(key)) : '';
    if (endpoint === 'models') return root + '/v1beta/models' + qs;
    const cleanModel = String(model || '').trim().replace(/^models\//i, '');
    if (!cleanModel) return '';
    return root + '/v1beta/models/' + encodeURIComponent(cleanModel) + ':generateContent' + qs;
  }

  function normalizeApiUrl(base, endpoint, cfgOrFmt) {
    const fmt = (typeof cfgOrFmt === 'string')
      ? cfgOrFmt
      : (cfgOrFmt ? resolveApiFormat(cfgOrFmt) : 'openai');
    if (fmt === 'gemini') {
      return normalizeGeminiApiUrl(base, endpoint, cfgOrFmt && cfgOrFmt.model, cfgOrFmt && cfgOrFmt.apiKey);
    }
    let b = String(base || '').trim().replace(/\/+$/, '');
    if (!b) return '';
    if (endpoint === 'models') {
      if (/\/chat\/completions$/i.test(b)) return b.replace(/\/chat\/completions$/i, '/models');
      if (/\/v1$/i.test(b)) return b + '/models';
      return b + '/v1/models';
    }
    if (/\/chat\/completions$/i.test(b)) return b;
    if (/\/v1$/i.test(b)) return b + '/chat/completions';
    return b + '/v1/chat/completions';
  }

  function isFailedToFetchError(err) {
    const msg = String(err && err.message ? err.message : err || '');
    return /failed to fetch|networkerror|load failed|fetch failed/i.test(msg);
  }

  function formatSubApiFetchError(err, url, fmt) {
    const rawMsg = (err && err.message ? err.message : String(err || '未知错误'));
    if (!isFailedToFetchError(err)) return rawMsg;
    const isHttpsLocal = /^https:\/\/(127\.0\.0\.1|localhost|\[::1\])/i.test(String(url || ''));
    return [
      '浏览器无法连接该地址（Failed to fetch），常见原因：',
      '1）CORS 跨域未开启：请确认反代允许当前酒馆域名跨域访问；',
      isHttpsLocal
        ? '2）本地自签 HTTPS 证书未信任：请先在新标签页直接打开该地址并信任证书；'
        : '2）本地自签 HTTPS 证书：若是 https://127.0.0.1 或 localhost，请先新标签页打开并信任证书；',
      '3）端口/服务未启动或地址填错：确认反代正在运行且端口正确。',
      fmt === 'gemini'
        ? '当前为 Gemini 原生格式；若反代为 OpenAI 接口请切换格式，或改用「酒馆主聊天」。'
        : '若使用本地 PG/Gemini 反代，可将「接口格式」切到「Gemini 原生」再试，或改用「酒馆主聊天」。',
    ].join(' ');
  }

  function extractMsgText(content) {
    if (typeof content === 'string') return content;
    if (Array.isArray(content)) {
      return content.map(p => (typeof p === 'string' ? p : (p && typeof p.text === 'string' ? p.text : ''))).filter(Boolean).join('\n');
    }
    return content == null ? '' : String(content);
  }

  function buildGeminiPayload(messages, cfg, opts) {
    const sysParts = [];
    const contents = [];
    const list = Array.isArray(messages) ? messages : [];
    for (let i = 0; i < list.length; i++) {
      const m = list[i] || {};
      const roleRaw = String(m.role || 'user').toLowerCase();
      const text = extractMsgText(m.content).trim();
      if (!text) continue;
      if (roleRaw === 'system') { sysParts.push(text); continue; }
      const role = (roleRaw === 'assistant' || roleRaw === 'model') ? 'model' : 'user';
      const prev = contents[contents.length - 1];
      if (prev && prev.role === role) prev.parts.push({ text });
      else contents.push({ role, parts: [{ text }] });
    }
    if (!contents.length) contents.push({ role: 'user', parts: [{ text: '你好' }] });
    const payload = {
      contents,
      generationConfig: {
        temperature: Number(cfg.temperature) >= 0 ? Number(cfg.temperature) : 0.85,
        maxOutputTokens: Math.max(Number(cfg.maxTokens) || 0, (opts && Number(opts.maxTokens)) || 320),
      },
    };
    if (sysParts.length) payload.systemInstruction = { parts: [{ text: sysParts.join('\n\n') }] };
    return payload;
  }

  function extractGeminiText(data) {
    const cands = data && Array.isArray(data.candidates) ? data.candidates : [];
    const parts = cands[0] && cands[0].content && Array.isArray(cands[0].content.parts) ? cands[0].content.parts : [];
    return parts.map(p => (p && typeof p.text === 'string' ? p.text : '')).filter(Boolean).join('').trim();
  }

  function getFetchFn() {
    return (typeof P.fetch === 'function') ? P.fetch.bind(P) : (typeof fetch === 'function' ? fetch : null);
  }

  const _inFlightSubAborts = new Set();

  function abortAllInFlightSubApi() {
    Array.from(_inFlightSubAborts).forEach(ac => {
      try {
        if (ac && typeof ac.abort === 'function') ac.abort();
      } catch (e) {
        console.warn('[ChordPhone] abortAllInFlightSubApi failed:', e);
      }
    });
    _inFlightSubAborts.clear();
  }

  async function callSubApi(messages, opts) {
    const cfg = loadApiCfg();
    const fmt = resolveApiFormat(cfg);
    const url = fmt === 'gemini'
      ? normalizeGeminiApiUrl(cfg.baseUrl, 'chat', cfg.model, cfg.apiKey)
      : normalizeApiUrl(cfg.baseUrl, 'chat', 'openai');
    if (!url || !cfg.apiKey || !cfg.model) throw new Error('请先在「⚙ 设置」中填写副 API 地址、API Key 与模型名');
    const fetchFn = getFetchFn();
    if (!fetchFn) throw new Error('当前环境不支持网络请求');
    const headers = { 'Content-Type': 'application/json' };
    let body;
    if (fmt === 'gemini') {
      // Gemini 模式优先走 ?key= 查询参数，避免额外 Authorization 头触发 CORS 预检
      body = buildGeminiPayload(messages, cfg, opts);
    } else {
      headers['Authorization'] = 'Bearer ' + String(cfg.apiKey).trim();
      body = {
        model: String(cfg.model).trim(),
        messages,
        temperature: Number(cfg.temperature) >= 0 ? Number(cfg.temperature) : 0.85,
        max_tokens: Math.max(Number(cfg.maxTokens) || 0, (opts && Number(opts.maxTokens)) || 320),
      };
    }
    const timeoutMs = resolveSubApiTimeoutMs(opts && opts.timeoutMs, cfg.subApiTimeoutSec);
    const timeoutLabel = formatTimeoutSecLabel(timeoutMs / 1000);
    const ac = (typeof AbortController === 'function') ? new AbortController() : null;
    const extSignal = (opts && opts.signal && typeof opts.signal.addEventListener === 'function') ? opts.signal : null;
    let onExtAbort = null;
    let timedOut = false;
    let timer = 0;
    let raceTimeoutPromise = null;
    if (ac) {
      if (!extSignal) _inFlightSubAborts.add(ac);
      if (extSignal) {
        if (extSignal.aborted) {
          try { ac.abort(); } catch (e) { console.warn('[ChordPhone] extSignal immediate abort failed:', e); }
        } else {
          onExtAbort = () => {
            try { ac.abort(); } catch (e) { console.warn('[ChordPhone] extSignal abort failed:', e); }
          };
          extSignal.addEventListener('abort', onExtAbort, { once: true });
        }
      }
      if (timeoutMs > 0) {
        timer = setTimeout(() => {
          timedOut = true;
          try { ac.abort(); } catch (e) { console.warn('[ChordPhone] callSubApi timeout abort failed:', e); }
        }, timeoutMs);
      }
    } else if (timeoutMs > 0) {
      raceTimeoutPromise = new Promise((_, reject) => {
        timer = setTimeout(() => {
          timedOut = true;
          reject(new Error(`副 API 响应超时（${timeoutLabel}），请检查反代/网络或换用更快模型`));
        }, timeoutMs);
      });
    }
    let data;
    try {
      let res;
      try {
        const reqInit = { method: 'POST', headers, body: JSON.stringify(body) };
        if (ac) reqInit.signal = ac.signal;
        const taBridge = getTaBridge();
        const finalInit = (taBridge && typeof taBridge.markSubApiFetchInit === 'function')
          ? taBridge.markSubApiFetchInit(reqInit, 'noah_phone_subapi')
          : reqInit;
        const fetchPromise = fetchFn(url, finalInit);
        res = raceTimeoutPromise ? await Promise.race([fetchPromise, raceTimeoutPromise]) : await fetchPromise;
      } catch (err) {
        if (timedOut) {
          throw new Error(`副 API 响应超时（${timeoutLabel}），请检查反代/网络或换用更快模型`);
        }
        if ((ac && ac.signal && ac.signal.aborted) || (err && err.name === 'AbortError')) {
          const abErr = new Error('副 API 请求已中止');
          abErr._isAborted = true;
          throw abErr;
        }
        throw new Error(formatSubApiFetchError(err, url, fmt));
      }
      if (!res.ok) {
        let errTxt = `HTTP ${res.status}`;
        try {
          const j = await res.json();
          if (j && j.error && j.error.message) errTxt += '：' + j.error.message;
        } catch (e) {
          console.warn('[ChordPhone] callSubApi error json parse failed:', e);
        }
        throw new Error(errTxt);
      }
      try {
        const jsonPromise = res.json();
        data = raceTimeoutPromise ? await Promise.race([jsonPromise, raceTimeoutPromise]) : await jsonPromise;
      } catch (err) {
        if (timedOut) {
          throw new Error(`副 API 响应超时（${timeoutLabel}），请检查反代/网络或换用更快模型`);
        }
        if ((ac && ac.signal && ac.signal.aborted) || (err && err.name === 'AbortError')) {
          const abErr = new Error('副 API 请求已中止');
          abErr._isAborted = true;
          throw abErr;
        }
        throw err;
      }
    } finally {
      if (timer) clearTimeout(timer);
      if (ac) _inFlightSubAborts.delete(ac);
      if (extSignal && onExtAbort) {
        try { extSignal.removeEventListener('abort', onExtAbort); } catch (e) { console.warn('[ChordPhone] removeEventListener abort failed:', e); }
      }
    }
    if (fmt === 'gemini') {
      const content = extractGeminiText(data);
      if (!content) {
        const block = data && data.promptFeedback && data.promptFeedback.blockReason;
        const fin = data && data.candidates && data.candidates[0] && data.candidates[0].finishReason;
        throw new Error(block ? `Gemini 拦截了请求（${block}）` : (fin ? `Gemini 返回为空（${fin}）` : '副 API（Gemini）返回为空'));
      }
      return content;
    }
    const content = data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
    if (!content) throw new Error('副 API 返回为空');
    return String(content).trim();
  }

  async function fetchSubModels() {
    const cfg = loadApiCfg();
    const fmt = resolveApiFormat(cfg);
    const url = fmt === 'gemini'
      ? normalizeGeminiApiUrl(cfg.baseUrl, 'models', '', cfg.apiKey)
      : normalizeApiUrl(cfg.baseUrl, 'models', 'openai');
    if (!url) { ui.apiStatus = { ok: false, msg: '请先填写 API 地址' }; render(); return; }
    const fetchFn = getFetchFn();
    if (!fetchFn) { ui.apiStatus = { ok: false, msg: '当前环境不支持 fetch' }; render(); return; }
    const originChatKey = getChatKey();
    ui.apiBusy = true;
    ui.apiStatus = { ok: true, msg: fmt === 'gemini' ? '正在拉取 Gemini 模型列表…' : '正在拉取模型列表…' };
    render();
    const ac = (typeof AbortController === 'function') ? new AbortController() : null;
    let timedOut = false;
    let timer = 0;
    const modelsTimeoutSec = PHONE_TIMEOUT_POLICY.modelsFetchTimeoutSec;
    if (ac) {
      _inFlightSubAborts.add(ac);
      timer = setTimeout(() => {
        timedOut = true;
        try { ac.abort(); } catch (e) { console.warn('[ChordPhone] fetchSubModels timeout abort failed:', e); }
      }, modelsTimeoutSec * 1000);
    }
    try {
      const reqInit = { method: 'GET' };
      if (ac) reqInit.signal = ac.signal;
      if (fmt !== 'gemini') {
        const headers = {};
        if (cfg.apiKey) headers['Authorization'] = 'Bearer ' + String(cfg.apiKey).trim();
        reqInit.headers = headers;
      }
      const taBridge = getTaBridge();
      const finalInit = (taBridge && typeof taBridge.markSubApiFetchInit === 'function')
        ? taBridge.markSubApiFetchInit(reqInit, 'noah_phone_subapi')
        : reqInit;
      const res = await fetchFn(url, finalInit);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (_phoneCleaned || getChatKey() !== originChatKey) return;
      let ids = [];
      if (fmt === 'gemini') {
        const arr = Array.isArray(data && data.models) ? data.models : (Array.isArray(data && data.data) ? data.data : (Array.isArray(data) ? data : []));
        ids = arr.map(x => String(typeof x === 'string' ? x : (x && (x.name || x.id) || '')).replace(/^models\//i, '').trim()).filter(Boolean).slice(0, 120);
      } else {
        const arr = Array.isArray(data && data.data) ? data.data : (Array.isArray(data) ? data : []);
        ids = arr.map(x => (typeof x === 'string' ? x : (x && (x.id || x.name)))).filter(Boolean).slice(0, 120);
      }
      if (!ids.length) throw new Error('接口未返回可用模型');
      cfg.models = ids;
      if (!cfg.model) cfg.model = ids[0];
      saveApiCfg(cfg);
      ui.apiStatus = { ok: true, msg: `已拉取 ${ids.length} 个模型（${fmt === 'gemini' ? 'Gemini 原生' : 'OpenAI 兼容'}）` };
    } catch (err) {
      if (_phoneCleaned || getChatKey() !== originChatKey) return;
      if (timedOut) {
        ui.apiStatus = { ok: false, msg: `拉取失败：模型列表请求超时（${formatTimeoutSecLabel(modelsTimeoutSec)}），请检查 API 地址或网络` };
      } else if ((ac && ac.signal && ac.signal.aborted) || (err && (err._isAborted || err.name === 'AbortError'))) {
        return;
      } else {
        ui.apiStatus = { ok: false, msg: '拉取失败：' + formatSubApiFetchError(err, url, fmt) };
      }
    } finally {
      if (timer) clearTimeout(timer);
      if (ac) _inFlightSubAborts.delete(ac);
      if (_phoneCleaned || getChatKey() !== originChatKey) return;
      ui.apiBusy = false;
      render();
    }
  }

  async function testSubApi() {
    ui.apiBusy = true;
    ui.apiStatus = { ok: true, msg: '正在测试连通性…' };
    render();
    const t0 = Date.now();
    try {
      const reply = await callSubApi([{ role: 'user', content: '请只回复 OK' }], { maxTokens: 16 });
      if (_phoneCleaned) return;
      const ms = Date.now() - t0;
      ui.apiStatus = { ok: true, msg: `连通成功（${ms}ms）：${reply.slice(0, 32)}` };
    } catch (err) {
      if (_phoneCleaned) return;
      ui.apiStatus = { ok: false, msg: '连通失败：' + (err && err.message ? err.message : String(err)) };
    } finally {
      ui.apiBusy = false;
      if (!_phoneCleaned) render();
    }
  }

  function nowTimeLabel() {
    const d = new Date();
    return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  }

  const DM_INJECT_ID = 'nj_phone_recent_dm';

  function getMainChatMessagesRaw() {
    let raw = null;
    try {
      const ctx = P && P.SillyTavern && typeof P.SillyTavern.getContext === 'function' ? P.SillyTavern.getContext() : null;
      if (ctx && Array.isArray(ctx.chat)) raw = ctx.chat;
    } catch (e) {}
    if (!raw) {
      try {
        const gcm = (typeof getChatMessages === 'function') ? getChatMessages : (P && (P.getChatMessages || (P.TavernHelper && P.TavernHelper.getChatMessages)));
        if (typeof gcm === 'function') {
          const res = gcm('0-{{lastMessageId}}');
          if (Array.isArray(res)) raw = res;
        }
      } catch (e) {}
    }
    return Array.isArray(raw) ? raw.filter(m => m && !m.is_system && !m.is_hidden) : [];
  }

  function getMainChatRawUnfiltered() {
    let raw = null;
    try {
      const ctx = P && P.SillyTavern && typeof P.SillyTavern.getContext === 'function' ? P.SillyTavern.getContext() : null;
      if (ctx && Array.isArray(ctx.chat)) raw = ctx.chat;
    } catch (e) {
      console.warn('[ChordPhone] getMainChatRawUnfiltered ctx failed:', e);
    }
    if (!raw) {
      try {
        const gcm = (typeof getChatMessages === 'function') ? getChatMessages : (P && (P.getChatMessages || (P.TavernHelper && P.TavernHelper.getChatMessages)));
        if (typeof gcm === 'function') {
          const res = gcm('0-{{lastMessageId}}');
          if (Array.isArray(res)) raw = res;
        }
      } catch (e) {
        console.warn('[ChordPhone] getMainChatRawUnfiltered gcm failed:', e);
      }
    }
    return Array.isArray(raw) ? raw : [];
  }

  function getMainChatFloorCount() {
    const arr = getMainChatRawUnfiltered();
    return Array.isArray(arr) ? arr.length : 0;
  }

  const _SCRIPT_TAG_RE = new RegExp('<script\\b[^>]*>[\\s\\S]*?(?:<' + '/script>|$)', 'gi');
  const _STYLE_TAG_RE = new RegExp('<style\\b[^>]*>[\\s\\S]*?(?:<' + '/style>|$)', 'gi');

  function stripStoryTags(rawText) {
    return String(rawText || '')
      .replace(/<!--[\s\S]*?(?:-->|$)/g, ' ')
      .replace(/```[\s\S]*?(?:```|$)/g, ' ')
      .replace(/<(think|thinking|thought|cot|reasoning)\b[^>]*>[\s\S]*?(?:<\/\1>|$)/gi, ' ')
      .replace(/<UpdateVariable\b[^>]*>[\s\S]*?(?:<\/UpdateVariable>|$)/gi, ' ')
      .replace(/<(chord_[a-z0-9_]+)\b[^>]*>[\s\S]*?(?:<\/\1>|$)/gi, ' ')
      .replace(/<recent_phone_dm\b[^>]*>[\s\S]*?(?:<\/recent_phone_dm>|$)/gi, ' ')
      .replace(/<(dm|phone_dm|terminal_dm|chord_dm)\b[^>]*>[\s\S]*?(?:<\/\1>|$)/gi, ' ')
      .replace(/<(summary|memory|status_bar|ooc|status|options|choices|hud|system_note|meta|battle_report|combat_log)\b[^>]*>[\s\S]*?(?:<\/\1>|$)/gi, ' ')
      .replace(/<details\b[^>]*>[\s\S]*?(?:<\/details>|$)/gi, ' ')
      .replace(_SCRIPT_TAG_RE, ' ')
      .replace(_STYLE_TAG_RE, ' ')
      .replace(/[\[(]\s*OOC\s*[:：][^\])]*[\])]/gi, ' ')
      .replace(/^[ \t]*(?:【(?:战报|系统提示|系统|结算|OOC|状态栏|属性变更)】|\[(?:OOC|SYSTEM|战报)\])[^\r\n]*$/gmi, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  const _PRIVATE_SENTENCE_RE = /(内心|暗自|心想|心里想|心里暗|心底|悄悄在心里|密室|私下低语|压低声音|附耳|耳语|私密|不可告人|真实身份|隐藏身份|只有你我|无人知晓|脑海中|思忖|忖道)/;

  function buildPublicStoryDigest(sd, opts) {
    const o = (opts && typeof opts === 'object') ? opts : {};
    const floors = Math.max(1, Math.min(2, Math.floor(Number(o.floors) || 2)));
    const maxChars = Math.max(80, Math.min(420, Math.floor(Number(o.maxChars) || 320)));
    const curSd = sd || readStatData() || {};
    const curReg = getSafeRegionName(curSd);
    const locStr = String((curSd.世界 && curSd.世界.当前地点) || '').trim();
    const rawChat = getMainChatMessagesRaw();
    if (!Array.isArray(rawChat) || !rawChat.length) return '';
    const publicSents = [];
    let pickedFloors = 0;
    for (let i = rawChat.length - 1; i >= 0 && pickedFloors < floors; i--) {
      const m = rawChat[i];
      if (isOpeningFormMsg(m, i)) continue;
      const cleaned = stripStoryTags(m.mes != null ? m.mes : (m.message != null ? m.message : (m.content || '')));
      if (!cleaned) continue;
      pickedFloors++;
      const sents = cleaned
        .split(/[。！？!?\n]+/)
        .map(s => s.trim())
        .filter(s => s.length >= 6 && !_PRIVATE_SENTENCE_RE.test(s));
      if (!sents.length) continue;
      const ranked = sents.slice().sort((a, b) => {
        const score = s => {
          let sc = 0;
          if (curReg && s.includes(curReg)) sc += 3;
          if (locStr && s.includes(locStr)) sc += 3;
          if (/(街|广场|人群|路人|热闹|商|店|馆|风声|传闻|公告|夜|午|晨|雨|雾|灯)/.test(s)) sc += 2;
          return sc;
        };
        return score(b) - score(a);
      });
      ranked.slice(0, 3).forEach(s => publicSents.push(s));
    }
    if (!publicSents.length) return '';
    let out = '';
    for (let i = 0; i < publicSents.length; i++) {
      const piece = publicSents[i] + '。';
      if (out.length + piece.length > maxChars) {
        if (!out) out = piece.slice(0, maxChars - 1) + '…';
        break;
      }
      out += piece;
    }
    return out.trim();
  }

  function isOpeningFormMsg(m, idx) {
    if (!m || typeof m !== 'object') return true;
    if (m.is_system) return true;
    const raw = String(m.mes != null ? m.mes : (m.message != null ? m.message : (m.content || '')));
    if (!raw.trim()) return true;
    if (idx === 0 && /(skyShell|draftReviewOverlay|chord_opening_preset|开局表单|盖章启程|30秒极速开局)/i.test(raw)) return true;
    if (/(id=["']skyShell["']|id=["']draftReviewOverlay["'])/i.test(raw)) return true;
    return false;
  }

  function clipHeadTail(text, limit) {
    const s = String(text || '');
    if (s.length <= limit) return s;
    if (limit <= 12) return s.slice(-limit);
    const headLen = Math.max(16, Math.floor((limit - 3) * 0.3));
    const tailLen = Math.max(24, limit - 3 - headLen);
    return s.slice(0, headLen) + ' … ' + s.slice(-tailLen);
  }

  function buildRecentStoryContext(sd, maxFloors, maxChars) {
    const tg = loadToggles();
    const rawF = (typeof maxFloors === 'number' && Number.isFinite(maxFloors))
      ? maxFloors
      : (tg && tg.storyContextFloors != null ? Number(tg.storyContextFloors) : 3);
    const floors = Math.max(0, Math.floor(rawF));
    if (floors <= 0) return '';
    const cfgChars = (tg && tg.storyContextMaxChars != null && Number.isFinite(Number(tg.storyContextMaxChars)))
      ? Number(tg.storyContextMaxChars)
      : Math.max(1800, floors * 600);
    const rawCap = (typeof maxChars === 'number' && Number.isFinite(maxChars)) ? maxChars : cfgChars;
    const cap = rawCap <= 0 ? 4000 : Math.min(4000, Math.floor(rawCap));
    const curSd = sd || readStatData() || {};
    const isolated = isWorldIsolated(curSd);
    const w = (curSd.世界 && typeof curSd.世界 === 'object') ? curSd.世界 : {};
    const reg = getSafeRegionName(curSd);
    const locStr = String(w.当前地点 || '').trim();
    const dateStr = String(w.纪年日期 || '').trim();
    const slotStr = String(w.时间段 || '').trim();
    const bState = (curSd.战斗 && curSd.战斗.状态 && curSd.战斗.状态 !== '无') ? `战斗:${curSd.战斗.状态}` : '';
    const presentNames = (curSd.在场角色 && typeof curSd.在场角色 === 'object') ? Object.keys(curSd.在场角色).slice(0, 5) : [];
    const snapParts = [
      reg + (locStr ? '·' + locStr : ''),
      [dateStr, slotStr].filter(Boolean).join(' '),
      bState,
      presentNames.length ? ('在场:' + presentNames.join('、')) : ''
    ].filter(Boolean);
    const snapLine = snapParts.length ? `【实时态势】${snapParts.join('｜')}` : '';

    const rawChat = getMainChatMessagesRaw();
    const picked = [];
    for (let i = rawChat.length - 1; i >= 0 && picked.length < floors; i--) {
      const m = rawChat[i];
      if (isOpeningFormMsg(m, i)) continue;
      const cleaned = stripStoryTags(m.mes != null ? m.mes : (m.message != null ? m.message : (m.content || '')));
      if (!cleaned) continue;
      const isUser = Boolean(m.is_user || m.role === 'user');
      picked.unshift((isUser ? '主角：' : '正文：') + cleaned);
    }
    if (!picked.length && !snapLine) return '';
    const budget = Math.max(120, cap - (snapLine ? snapLine.length + 1 : 0));
    const perFloor = Math.max(80, Math.floor(budget / Math.max(1, picked.length)));
    const bodyLines = picked.map(line => clipHeadTail(line, perFloor));
    const bodyJoined = bodyLines.join('\n');
    const trimmedBody = bodyJoined.length > budget ? ('…' + bodyJoined.slice(-(budget - 1))) : bodyJoined;
    return (snapLine ? snapLine + '\n' : '') + trimmedBody;
  }

  function getPromptInjector() {
    const th = (typeof TavernHelper !== 'undefined' && TavernHelper) ? TavernHelper : (P && P.TavernHelper ? P.TavernHelper : null);
    const inject = (th && typeof th.injectPrompts === 'function') ? th.injectPrompts.bind(th)
      : (typeof injectPrompts === 'function' ? injectPrompts : (P && typeof P.injectPrompts === 'function' ? P.injectPrompts.bind(P) : null));
    const uninject = (th && typeof th.uninjectPrompts === 'function') ? th.uninjectPrompts.bind(th)
      : (typeof uninjectPrompts === 'function' ? uninjectPrompts : (P && typeof P.uninjectPrompts === 'function' ? P.uninjectPrompts.bind(P) : null));
    return { inject, uninject };
  }

  function clearRecentDmMainPrompt() {
    try {
      const api = getPromptInjector();
      if (api.uninject) api.uninject([DM_INJECT_ID]);
    } catch (e) {}
  }

  function syncRecentDmToMainPrompt(locObj) {
    try {
      if (_phoneCleaned || !isOwnCard()) {
        clearRecentDmMainPrompt();
        return false;
      }
      const tg = loadToggles();
      if (tg && tg.syncDmToMain === false) {
        clearRecentDmMainPrompt();
        return false;
      }
      const loc = locObj || loadLocal();
      const subMap = (loc && loc.subThreads && typeof loc.subThreads === 'object') ? loc.subThreads : {};
      const curFloor = getMainChatFloorCount();
      const sd = readStatData() || {};
      const heroName = String((sd.主角 && sd.主角.姓名) || '主角').trim() || '主角';
      const peerBuckets = [];
      Object.keys(subMap).forEach(peer => {
        const arr = Array.isArray(subMap[peer]) ? subMap[peer] : [];
        const recent = arr.filter(m => {
          if (!m || !String(m.内容 || '').trim()) return false;
          if (m._fromStory || m.source === 'story') return false;
          if (m.source && m.source !== 'phone') return false;
          if (typeof m.floorAt === 'number' && Number.isFinite(m.floorAt) && curFloor > 0) {
            const delta = curFloor - m.floorAt;
            if (delta > 3 || delta < 0) return false;
          }
          return true;
        });
        if (!recent.length) return;
        const lastTs = recent.reduce((mx, m, idx) => Math.max(mx, Number(m.ts) || idx), 0);
        peerBuckets.push({ peer, lastTs, msgs: recent });
      });
      if (!peerBuckets.length) {
        clearRecentDmMainPrompt();
        return false;
      }
      peerBuckets.sort((a, b) => b.lastTs - a.lastTs);
      const topPeers = peerBuckets.slice(0, 2);
      const flat = [];
      topPeers.forEach(b => {
        b.msgs.slice(-6).forEach((m, idx) => {
          flat.push({ peer: b.peer, m, orderTs: Number(m.ts) || (b.lastTs - 100 + idx) });
        });
      });
      flat.sort((a, b) => a.orderTs - b.orderTs);
      const finalMsgs = flat.slice(-8);
      if (!finalMsgs.length) {
        clearRecentDmMainPrompt();
        return false;
      }
      const lines = finalMsgs.map(item => {
        const m = item.m;
        const rawText = String(m.内容 || '').replace(/\s+/g, ' ').trim();
        const shortText = rawText.length > 45 ? (rawText.slice(0, 44) + '…') : rawText;
        const tLabel = m.时间 ? `[${m.时间}] ` : '';
        const isMe = (m.发送者 === '主角' || m.发送者 === heroName || m.发送者 === '我');
        return isMe
          ? `${tLabel}${heroName}→${item.peer}：${shortText}`
          : `${tLabel}${item.peer}：${shortText}`;
      });
      const content = `<recent_phone_dm>\n【随身终端·近期私聊摘要（仅作正文自然衔接，勿复读标签）】\n${lines.join('\n')}\n</recent_phone_dm>`;
      const api = getPromptInjector();
      if (!api.inject) return false;
      api.inject([{
        id: DM_INJECT_ID,
        position: 'in_chat',
        depth: 1,
        role: 'system',
        should_scan: false,
        content,
      }]);
      return true;
    } catch (e) {
      return false;
    }
  }

  function parseGameDayInfo(dateStr) {
    let s = String(dateStr || '').trim();
    if (!s) return null;
    const cnDigit = { 零: '0', 〇: '0', 一: '1', 二: '2', 三: '3', 四: '4', 五: '5', 六: '6', 七: '7', 八: '8', 九: '9' };
    s = s
      .replace(/正月/g, '1月')
      .replace(/腊月/g, '12月')
      .replace(/三十一/g, '31')
      .replace(/三十/g, '30')
      .replace(/二十([一二三四五六七八九])/g, (_, d) => '2' + cnDigit[d])
      .replace(/二十/g, '20')
      .replace(/廿([一二三四五六七八九])/g, (_, d) => '2' + cnDigit[d])
      .replace(/廿/g, '20')
      .replace(/初十/g, '10')
      .replace(/初([一二三四五六七八九])/g, (_, d) => cnDigit[d])
      .replace(/十([一二三四五六七八九])/g, (_, d) => '1' + cnDigit[d])
      .replace(/十/g, '10')
      .replace(/[零〇一二三四五六七八九]/g, d => cnDigit[d]);
    const monthCum = [0, 0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
    const mdToDayOfYear = (m, d) => {
      const mm = Math.max(1, Math.min(12, Number(m) || 1));
      const dd = Math.max(1, Math.min(31, Number(d) || 1));
      return monthCum[mm] + dd;
    };
    const mYmd = s.match(/(\d+)\s*年\s*(\d+)\s*月\s*(\d+)\s*日?/);
    if (mYmd) {
      const doy = mdToDayOfYear(mYmd[2], mYmd[3]);
      return { ord: Number(mYmd[1]) * 365 + doy, doy, hasYear: true };
    }
    const mIso = s.match(/(\d{4})[-/](\d{1,2})[-/](\d{1,2})/);
    if (mIso) {
      const doy = mdToDayOfYear(mIso[2], mIso[3]);
      return { ord: Number(mIso[1]) * 365 + doy, doy, hasYear: true };
    }
    const mMd = s.match(/(\d+)\s*月\s*(\d+)\s*日?/);
    if (mMd) {
      const doy = mdToDayOfYear(mMd[1], mMd[2]);
      return { ord: doy, doy, hasYear: false };
    }
    const mDay = s.match(/第\s*(\d+)\s*[天日]/);
    if (mDay) {
      const n = Number(mDay[1]);
      return { ord: n, doy: n, hasYear: false };
    }
    return null;
  }

  function parseGameDayOrdinal(dateStr) {
    const info = parseGameDayInfo(dateStr);
    return info ? info.ord : null;
  }

  function diffGameDays(curDate, msgDate) {
    const a = parseGameDayInfo(curDate);
    const b = parseGameDayInfo(msgDate);
    if (!a || !b) return null;
    if (a.hasYear && b.hasYear) return a.ord - b.ord;
    return a.doy - b.doy;
  }

  function isSameGameDay(curDate, msgDate) {
    const c = String(curDate || '').trim();
    const m = String(msgDate || '').trim();
    if (!c || !m) return true;
    if (c === m) return true;
    const diff = diffGameDays(c, m);
    if (diff != null) return diff === 0;
    return false;
  }

  function formatMsgAgeTag(m, curFloor, curDate, curSlot) {
    if (!m || typeof m !== 'object') return '[早期往日私信]';
    const hasFloor = m.floorAt != null && Number.isFinite(Number(m.floorAt));
    const mDate = String(m.gameDate || '').trim();
    const mSlot = String(m.gameSlot || '').trim();
    if (!hasFloor && !mDate) return m._mvuRecent ? '[前情私信]' : '[早期往日私信]';
    const fl = hasFloor ? Number(m.floorAt) : null;
    const rawDelta = (fl != null && Number.isFinite(curFloor)) ? (curFloor - fl) : null;
    const delta = rawDelta != null ? Math.max(0, rawDelta) : null;
    const cDate = String(curDate || '').trim();
    if (mDate && cDate && !isSameGameDay(cDate, mDate)) {
      const diff = diffGameDays(cDate, mDate);
      const dayLabel = (diff != null && diff > 0) ? `${diff}天前` : mDate;
      return `[${dayLabel}${fl != null ? '·第' + fl + '楼' : ''}]`;
    }
    if (delta != null && delta <= 3) {
      return `[刚刚${fl != null ? '·第' + fl + '楼' : ''}]`;
    }
    if (fl != null) {
      return `[较早前${mSlot ? '·' + mSlot : ''}·第${fl}楼]`;
    }
    return `[往日·${mDate}${mSlot ? ' ' + mSlot : ''}]`;
  }

  function appendSubMsg(peer, msgObj) {
    const loc = loadLocal();
    if (!loc.subThreads || typeof loc.subThreads !== 'object') loc.subThreads = {};
    if (!Array.isArray(loc.subThreads[peer])) loc.subThreads[peer] = [];
    const curSd = readStatData() || {};
    const curW = (curSd.世界 && typeof curSd.世界 === 'object') ? curSd.世界 : {};
    const stamped = Object.assign({
      ts: Date.now(),
      floorAt: getMainChatFloorCount(),
      gameDate: String(curW.纪年日期 || '').trim(),
      gameSlot: String(curW.时间段 || '').trim(),
      source: 'phone',
    }, msgObj || {});
    if (!stamped.source) stamped.source = 'phone';
    loc.subThreads[peer].push(stamped);
    if (loc.subThreads[peer].length > 60) loc.subThreads[peer] = loc.subThreads[peer].slice(-60);
    saveLocal(loc);
    syncRecentDmToMainPrompt(loc);
  }

  function hashStoryDmStr(str) {
    const s = String(str || '');
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(36);
  }

  function sanitizeStoryDmText(raw, maxLen) {
    const cleaned = String(raw == null ? '' : raw)
      .replace(/<(script|style|iframe|object|embed)\b[^>]*>[\s\S]*?<\/\1>/gi, '')
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/<\/?[a-zA-Z!][^>]*>/g, '')
      .replace(/\b(?:javascript|vbscript|data\s*:\s*text\/html)\s*:/gi, '')
      .replace(/\bon[a-z]+\s*=/gi, '')
      .replace(/[<>]/g, ch => (ch === '<' ? '＜' : '＞'))
      .replace(/\r\n?/g, '\n')
      .replace(/[ \t]+\n/g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
    const limit = Number(maxLen) > 0 ? Number(maxLen) : 600;
    return cleaned.length > limit ? (cleaned.slice(0, limit - 1) + '…') : cleaned;
  }

  function normalizeStoryDmPeer(rawName, sd, loc) {
    let name = sanitizeStoryDmText(rawName, 36).replace(/^[\[【「『(（]+|[\]】」』)）]+$/g, '').trim();
    if (!name) return '';
    const aliasMaps = [
      P && P.__njCharAlias,
      P && P.ChordCharAlias,
      P && P.ChordAvatar && P.ChordAvatar.charAlias,
      P && P.ChordProfile && P.ChordProfile.charAlias,
    ];
    for (let i = 0; i < aliasMaps.length; i++) {
      const am = aliasMaps[i];
      if (am && typeof am === 'object' && typeof am[name] === 'string' && am[name].trim()) {
        name = sanitizeStoryDmText(am[name], 36);
        break;
      }
    }
    const cands = new Set();
    const addKeys = obj => { if (obj && typeof obj === 'object') Object.keys(obj).forEach(k => { if (k) cands.add(String(k).trim()); }); };
    addKeys(sd && sd.终端 && sd.终端.私信);
    addKeys(sd && sd.羁绊);
    addKeys(sd && sd.在场角色);
    addKeys(loc && loc.subThreads);
    addKeys(P && P.__njRoster);
    addKeys(P && P.__njCharZone);
    if (cands.has(name)) return name;
    const normKey = s => String(s || '').replace(/[\s·・•\-_.]+/g, '').toLowerCase();
    const targetNorm = normKey(name);
    const arr = Array.from(cands);
    for (let i = 0; i < arr.length; i++) {
      if (normKey(arr[i]) === targetNorm) return arr[i];
    }
    if (targetNorm.length >= 2) {
      const hits = arr.filter(c => {
        const cn = normKey(c);
        return cn.startsWith(targetNorm) || cn.endsWith(targetNorm);
      });
      if (hits.length === 1) return hits[0];
    }
    return name;
  }

  function parseStoryDmAttrs(attrStr) {
    const out = {};
    const re = /([a-zA-Z_-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/g;
    let m;
    while ((m = re.exec(String(attrStr || ''))) !== null) {
      const val = m[2] != null ? m[2] : (m[3] != null ? m[3] : (m[4] != null ? m[4] : ''));
      out[String(m[1] || '').toLowerCase()] = val.trim();
    }
    return out;
  }

  function extractExplicitStoryDms(rawText, heroName, sd, loc, isUserFloor) {
    const stripped = String(rawText || '')
      .replace(/<(think|thinking|thought|cot|reasoning)\b[^>]*>[\s\S]*?<\/\1>/gi, ' ')
      .replace(/<(think|thinking|thought|cot|reasoning)\b[^>]*>[\s\S]*$/gi, ' ')
      .replace(/<UpdateVariable\b[^>]*>[\s\S]*?<\/UpdateVariable>/gi, ' ')
      .replace(/<recent_phone_dm\b[^>]*>[\s\S]*?<\/recent_phone_dm>/gi, ' ');
    const results = [];
    let seq = 0;
    const heroStr = String(heroName || '').trim();
    const isHero = nm => {
      const s = String(nm || '').trim();
      return s === '主角' || s === '我' || (heroStr && s === heroStr);
    };
    const heroEsc = heroStr ? heroStr.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') : '';
    const heroPrefixRe = new RegExp(`^(?:主角|我${heroEsc ? '|' + heroEsc : ''})[：:]\\s*`);
    const pushItem = (rawPeer, rawSender, rawBody, rawTime) => {
      const content = sanitizeStoryDmText(rawBody, 600);
      if (!content) return;
      const cleanSenderRaw = sanitizeStoryDmText(rawSender, 36);
      const heroSent = isHero(cleanSenderRaw);
      const candidatePeer = (!heroSent && (!rawPeer || isHero(rawPeer)))
        ? cleanSenderRaw
        : (heroSent ? rawPeer : (rawPeer || cleanSenderRaw));
      const peer = normalizeStoryDmPeer(candidatePeer, sd, loc);
      if (!peer || isHero(peer)) return;
      const sender = heroSent ? (heroStr || '主角') : normalizeStoryDmPeer(cleanSenderRaw || peer, sd, loc);
      const timeLbl = sanitizeStoryDmText(rawTime || '', 24);
      const hash = hashStoryDmStr(peer + '|' + sender + '|' + content.replace(/\s+/g, ''));
      results.push({ peer, 发送者: sender, 内容: content, 时间: timeLbl, seq: seq++, hash });
    };
    const tagRe = /<(dm|phone_dm|terminal_dm|chord_dm)\b([^>]*)>([\s\S]*?)<\/\1>/gi;
    const remainder = stripped.replace(tagRe, (_, _tag, attrStr, body) => {
      const attrs = parseStoryDmAttrs(attrStr);
      const fromAttr = attrs.from || attrs.sender || '';
      const toAttr = attrs.to || attrs.peer || '';
      const timeAttr = attrs.time || '';
      if (fromAttr) {
        pushItem(toAttr || fromAttr, fromAttr, body, timeAttr);
      } else if (toAttr) {
        String(body || '').split(/\r?\n/).forEach(line => {
          const cleanedLine = line.trim().replace(/^(?:>[ \t]*|[-*•][ \t]+)+/, '').trim();
          const lm = cleanedLine.match(/^(\*{1,2})?([^：:*\s]{1,24})(?:\1[ \t]*[：:]|[ \t]*[：:]\1)[ \t]*(.+)$/);
          if (lm) {
            const msgBody = String(lm[3] || '').trim();
            pushItem(toAttr, lm[2], msgBody, timeAttr);
          }
        });
      }
      return '\n';
    });
    const lineRe = /^[ \t]*(?:>[ \t]*|[-*•][ \t]+)?(\*{1,2})?【(?:诺亚终端|随身终端|终端私信|私信)[·・:：\s]+([^】\r\n]{1,28})】(\*{1,2})?[ \t]*[:：]?[ \t]*([^\r\n]{1,360})$/gm;
    let lm;
    while ((lm = lineRe.exec(remainder)) !== null) {
      const openStars = lm[1] || '';
      const peerRaw = lm[2] || '';
      const closeStars = lm[3] || '';
      let body = String(lm[4] || '').trim();
      if (openStars && !closeStars && body.endsWith(openStars)) {
        body = body.slice(0, -openStars.length).trim();
      }
      let senderRaw = isUserFloor ? (heroStr || '主角') : peerRaw;
      if (heroPrefixRe.test(body)) {
        body = body.replace(heroPrefixRe, '').trim();
        senderRaw = heroStr || '主角';
      }
      pushItem(peerRaw, senderRaw, body, '');
    }
    return results;
  }

  function reconcileStoryDmMirror(force) {
    try {
      if (_phoneCleaned || !isOwnCard()) return false;
      const tg = loadToggles();
      if (tg && tg.syncStoryDmToPhone === false) return false;
      const loc = loadLocal();
      if (!loc.storyDmMirror || typeof loc.storyDmMirror !== 'object') loc.storyDmMirror = {};
      if (!loc.storyDmFloorSig || typeof loc.storyDmFloorSig !== 'object') loc.storyDmFloorSig = {};
      const rawUnf = (typeof getMainChatRawUnfiltered === 'function') ? getMainChatRawUnfiltered() : [];
      const rawMsgs = rawUnf.length ? rawUnf : getMainChatMessagesRaw();
      const curFloor = rawMsgs.length;
      const sd = readStatData() || {};
      const heroName = String((sd.主角 && sd.主角.姓名) || '主角').trim() || '主角';
      const curW = (sd.世界 && typeof sd.世界 === 'object') ? sd.世界 : {};
      let mutated = false;
      const touchedPeers = new Set();
      const prunePeerReadState = p => {
        if (!p) return;
        const arr = Array.isArray(loc.storyDmMirror[p]) ? loc.storyDmMirror[p] : [];
        if (!arr.length) {
          if (loc.storyDmMirror[p] !== undefined) { delete loc.storyDmMirror[p]; mutated = true; }
          if (loc.storyReadCounts && loc.storyReadCounts[p] !== undefined) { delete loc.storyReadCounts[p]; mutated = true; }
          if (loc.storyReadKeys && loc.storyReadKeys[p] !== undefined) { delete loc.storyReadKeys[p]; mutated = true; }
          return;
        }
        const aliveKeys = new Set(arr.map(it => getStoryMsgReadKey(it)).filter(Boolean));
        if (loc.storyReadKeys && Array.isArray(loc.storyReadKeys[p])) {
          const kept = loc.storyReadKeys[p].filter(k => aliveKeys.has(k));
          if (kept.length !== loc.storyReadKeys[p].length) {
            mutated = true;
            if (kept.length) loc.storyReadKeys[p] = kept;
            else delete loc.storyReadKeys[p];
          }
        }
        if (loc.storyReadCounts && loc.storyReadCounts[p] != null) {
          const clamped = Math.min(Number(loc.storyReadCounts[p] || 0), arr.length);
          if (clamped !== Number(loc.storyReadCounts[p] || 0)) {
            loc.storyReadCounts[p] = clamped;
            mutated = true;
          }
        }
      };
      const purgeFloor = floorIdx => {
        Object.keys(loc.storyDmMirror).forEach(p => {
          const arr = Array.isArray(loc.storyDmMirror[p]) ? loc.storyDmMirror[p] : [];
          const next = arr.filter(it => !it || Number(it.floorIdx) !== floorIdx);
          if (next.length !== arr.length) {
            mutated = true;
            touchedPeers.add(p);
            if (next.length) loc.storyDmMirror[p] = next;
            else delete loc.storyDmMirror[p];
          }
        });
      };
      Object.keys(loc.storyDmFloorSig).forEach(k => {
        const idx = Number(k);
        if (!Number.isFinite(idx) || idx < 0 || idx >= curFloor) {
          delete loc.storyDmFloorSig[k];
          mutated = true;
        }
      });
      if (loc.storyReadKeys && typeof loc.storyReadKeys === 'object') {
        Object.keys(loc.storyReadKeys).forEach(p => {
          const keys = Array.isArray(loc.storyReadKeys[p]) ? loc.storyReadKeys[p] : null;
          if (!keys) return;
          const pruned = keys.filter(k => {
            const mFl = String(k || '').match(/^(-?\d+):/);
            if (!mFl) return false;
            const fl = Number(mFl[1]);
            return Number.isFinite(fl) && fl >= 0 && fl < curFloor;
          });
          if (pruned.length !== keys.length) {
            mutated = true;
            if (pruned.length) loc.storyReadKeys[p] = pruned;
            else delete loc.storyReadKeys[p];
          }
        });
      }
      Object.keys(loc.storyDmMirror).forEach(p => {
        const arr = Array.isArray(loc.storyDmMirror[p]) ? loc.storyDmMirror[p] : [];
        const next = arr.filter(it => it && Number.isFinite(Number(it.floorIdx)) && Number(it.floorIdx) >= 0 && Number(it.floorIdx) < curFloor);
        if (next.length !== arr.length) {
          mutated = true;
          if (next.length) {
            loc.storyDmMirror[p] = next;
            if (loc.storyReadCounts && loc.storyReadCounts[p] != null) {
              loc.storyReadCounts[p] = Math.min(Number(loc.storyReadCounts[p] || 0), next.length);
            }
          } else {
            delete loc.storyDmMirror[p];
            if (loc.storyReadCounts) delete loc.storyReadCounts[p];
            if (loc.storyReadKeys) delete loc.storyReadKeys[p];
          }
        }
      });
      const startIdx = Math.max(0, curFloor - 60);
      for (let i = startIdx; i < curFloor; i++) {
        const m = rawMsgs[i];
        if (!m || m.is_system || m.is_hidden) {
          if (loc.storyDmFloorSig[String(i)]) {
            delete loc.storyDmFloorSig[String(i)];
            purgeFloor(i);
            mutated = true;
          }
          continue;
        }
        const swipeId = (m.swipe_id != null && m.swipe_id !== '') ? String(m.swipe_id) : '0';
        const rawText = String(m.mes != null ? m.mes : (m.message || ''));
        const sig = `${swipeId}:${rawText.length}:${hashStoryDmStr(rawText)}`;
        if (!force && loc.storyDmFloorSig[String(i)] === sig) continue;
        purgeFloor(i);
        const isUserFloor = Boolean(m.is_user || m.role === 'user');
        const extracted = extractExplicitStoryDms(rawText, heroName, sd, loc, isUserFloor);
        if (extracted.length) {
          const baseTs = Number(m.send_date && Date.parse(m.send_date)) || (Date.now() - (curFloor - i) * 1000);
          extracted.forEach(item => {
            touchedPeers.add(item.peer);
            if (!Array.isArray(loc.storyDmMirror[item.peer])) loc.storyDmMirror[item.peer] = [];
            loc.storyDmMirror[item.peer].push({
              peer: item.peer,
              发送者: item.发送者,
              内容: item.内容,
              时间: item.时间 || String(curW.时间段 || '').trim() || '',
              ts: baseTs + item.seq,
              floorIdx: i,
              swipeId,
              seq: item.seq,
              hash: item.hash,
              source: 'story',
              _fromStory: true,
            });
            loc.storyDmMirror[item.peer].sort((a, b) => (Number(a.floorIdx) - Number(b.floorIdx)) || (Number(a.seq) - Number(b.seq)) || (Number(a.ts) - Number(b.ts)));
            if (loc.storyDmMirror[item.peer].length > 60) {
              loc.storyDmMirror[item.peer] = loc.storyDmMirror[item.peer].slice(-60);
            }
          });
          mutated = true;
        }
        loc.storyDmFloorSig[String(i)] = sig;
        mutated = true;
      }
      touchedPeers.forEach(p => prunePeerReadState(p));
      if (mutated) saveLocal(loc);
      return mutated;
    } catch (e) {
      return false;
    }
  }

  function getMergedPeerMsgs(peer, sd, loc) {
    const dm = (sd && sd.终端 && sd.终端.私信 && typeof sd.终端.私信 === 'object') ? sd.终端.私信 : {};
    const tg = loadToggles();
    const mvuMsgs = (Array.isArray(dm[peer]) ? dm[peer] : []).map(m => (m && typeof m === 'object') ? Object.assign({}, m, { _fromMvu: true, source: 'mvu', _prio: 4 }) : m);
    const storyMsgs = (tg.syncStoryDmToPhone !== false && loc && loc.storyDmMirror && Array.isArray(loc.storyDmMirror[peer]))
      ? loc.storyDmMirror[peer].map(m => (m && typeof m === 'object') ? Object.assign({}, m, { _fromStory: true, source: 'story', _prio: 3 }) : m)
      : [];
    const subMsgs = (loc && loc.subThreads && Array.isArray(loc.subThreads[peer]))
      ? loc.subThreads[peer].map(m => (m && typeof m === 'object') ? Object.assign({}, m, { source: m.source || 'phone', _prio: 2 }) : m)
      : [];
    const echoes = (loc && loc.localEcho && Array.isArray(loc.localEcho[peer]))
      ? loc.localEcho[peer].map(m => (m && typeof m === 'object') ? Object.assign({}, m, { source: 'echo', _prio: 1 }) : m)
      : [];
    const heroName = String((sd && sd.主角 && sd.主角.姓名) || '').trim();
    const normSender = s => {
      const v = String(s || '').trim();
      if (v === '主角' || v === '我' || (heroName && v === heroName)) return '__HERO__';
      return v || String(peer || '');
    };
    const normBody = c => String(c || '').replace(/[\s\u3000]+/g, '').trim();
    const readMsgFloor = m => {
      if (!m || typeof m !== 'object') return null;
      if (m.floorIdx != null && Number.isFinite(Number(m.floorIdx))) return Number(m.floorIdx);
      if (m.floorAt != null && Number.isFinite(Number(m.floorAt))) return Number(m.floorAt);
      return null;
    };
    const readMsgTs = m => {
      if (!m || typeof m !== 'object') return 0;
      const v = Number(m._ts || m.ts || 0);
      return Number.isFinite(v) && v > 0 ? v : 0;
    };
    const combined = mvuMsgs.concat(storyMsgs, subMsgs, echoes);
    const seenByFp = new Map();
    const out = [];
    for (let i = 0; i < combined.length; i++) {
      const item = combined[i];
      if (!item || typeof item !== 'object') continue;
      const bodyKey = normBody(item.内容);
      const senderKey = normSender(item.发送者);
      const itemFloor = readMsgFloor(item);
      const itemTs = readMsgTs(item);
      if (bodyKey) {
        const fpKey = `${senderKey}|${bodyKey}`;
        const prevList = seenByFp.get(fpKey);
        if (prevList && prevList.length) {
          let dup = false;
          for (let j = prevList.length - 1; j >= 0; j--) {
            const prev = prevList[j];
            if (prev._prio === item._prio) continue;
            const prevFloor = prev._fl;
            const prevTs = prev._tsVal;
            if (prevFloor != null && itemFloor != null) {
              if (Math.abs(prevFloor - itemFloor) <= 2) { dup = true; break; }
            } else if (prevTs > 0 && itemTs > 0) {
              if (Math.abs(prevTs - itemTs) <= 180000) {
                dup = true;
                if (prev._fromMvu && prevFloor == null && item._fromStory && itemFloor != null && out[prev._outIdx]) {
                  prev._fl = itemFloor;
                  out[prev._outIdx] = Object.assign({}, out[prev._outIdx], {
                    floorIdx: itemFloor,
                    ts: out[prev._outIdx].ts || itemTs,
                    _sortFloor: itemFloor,
                  });
                }
                break;
              }
            } else if (prev._fromMvu && prevFloor == null && !prev._inheritedFloor && item._fromStory && itemFloor != null) {
              dup = true;
              prev._inheritedFloor = true;
              prev._fl = itemFloor;
              if (itemTs > 0 && prev._tsVal === 0) prev._tsVal = itemTs;
              if (out[prev._outIdx]) {
                out[prev._outIdx] = Object.assign({}, out[prev._outIdx], {
                  floorIdx: itemFloor,
                  ts: out[prev._outIdx].ts || itemTs,
                  _sortFloor: itemFloor,
                  _sortTs: out[prev._outIdx]._sortTs || itemTs,
                });
              }
              break;
            }
          }
          if (dup) continue;
        }
        const metaRec = { _prio: item._prio, _fromMvu: Boolean(item._fromMvu), _inheritedFloor: false, _fl: itemFloor, _tsVal: itemTs, _outIdx: out.length };
        if (prevList) prevList.push(metaRec);
        else seenByFp.set(fpKey, [metaRec]);
      }
      out.push(Object.assign({}, item, { _sortSeq: out.length, _sortFloor: itemFloor, _sortTs: itemTs }));
    }
    let maxKnownFloor = -1;
    const flooredWithTs = [];
    for (let i = 0; i < out.length; i++) {
      const it = out[i];
      if (it._sortFloor != null) {
        if (it._sortFloor > maxKnownFloor) maxKnownFloor = it._sortFloor;
        if (it._sortTs > 0) flooredWithTs.push({ fl: it._sortFloor, ts: it._sortTs });
      }
    }
    flooredWithTs.sort((a, b) => a.ts - b.ts || a.fl - b.fl);
    const trackOrderOf = it => {
      if (it._fromStory) return 0;
      if (it._fromMvu) return 1;
      if (it.source === 'echo') return 3;
      return 2;
    };
    const fallbackFloor = maxKnownFloor >= 0 ? (maxKnownFloor + 1) : 0;
    for (let i = 0; i < out.length; i++) {
      const it = out[i];
      let skFloor = it._sortFloor;
      if (skFloor == null) {
        if (it._sortTs > 0 && flooredWithTs.length) {
          let anchored = fallbackFloor;
          if (it._sortTs < flooredWithTs[0].ts) {
            anchored = flooredWithTs[0].fl - 0.5;
          } else {
            anchored = flooredWithTs[flooredWithTs.length - 1].fl + 0.5;
            for (let k = flooredWithTs.length - 1; k >= 0; k--) {
              if (it._sortTs >= flooredWithTs[k].ts) {
                anchored = flooredWithTs[k].fl + 0.5;
                break;
              }
            }
          }
          skFloor = anchored;
        } else {
          skFloor = fallbackFloor;
        }
      }
      it._skFloor = Number.isFinite(skFloor) ? skFloor : fallbackFloor;
      it._skTs = it._sortTs > 0 ? it._sortTs : 0;
      it._skTrack = trackOrderOf(it);
      it._skSeq = it._sortSeq;
    }
    out.sort((a, b) =>
      (a._skFloor - b._skFloor)
      || (a._skTs - b._skTs)
      || (a._skTrack - b._skTrack)
      || (a._skSeq - b._skSeq)
    );
    return out;
  }

  const _messageCards = [];
  const _promptMiddlewares = [];

  function registerMessageCard(id, matcher, renderFn) {
    const cid = String(id || '').trim();
    if (!cid || !matcher || typeof renderFn !== 'function') return false;
    const item = { id: cid, matcher, render: renderFn };
    const idx = _messageCards.findIndex(x => x.id === cid);
    if (idx >= 0) _messageCards[idx] = item;
    else _messageCards.push(item);
    if (ui && ui.open) render();
    return true;
  }

  function unregisterMessageCard(id) {
    const cid = String(id || '').trim();
    const idx = _messageCards.findIndex(x => x.id === cid);
    if (idx < 0) return false;
    _messageCards.splice(idx, 1);
    if (ui && ui.open) render();
    return true;
  }

  function registerPromptMiddleware(id, fn, opts) {
    const mid = String(id || '').trim();
    if (!mid || typeof fn !== 'function') return false;
    const pri = (opts && typeof opts.priority === 'number' && Number.isFinite(opts.priority)) ? opts.priority : 50;
    const item = { id: mid, fn, priority: pri };
    const idx = _promptMiddlewares.findIndex(x => x.id === mid);
    if (idx >= 0) _promptMiddlewares[idx] = item;
    else _promptMiddlewares.push(item);
    _promptMiddlewares.sort((a, b) => a.priority - b.priority);
    return true;
  }

  function unregisterPromptMiddleware(id) {
    const mid = String(id || '').trim();
    const idx = _promptMiddlewares.findIndex(x => x.id === mid);
    if (idx < 0) return false;
    _promptMiddlewares.splice(idx, 1);
    return true;
  }

  function buildPeerSystemPrompt(peer, sd, isCall) {
    const cfg = loadApiCfg();
    const isolated = isWorldIsolated(sd);
    const roster = (!isolated && P.__njRoster && P.__njRoster[peer]) ? P.__njRoster[peer] : null;
    const bond = (sd && sd.羁绊 && sd.羁绊[peer]) ? sd.羁绊[peer] : null;
    const region = getSafeRegionName(sd);
    const gameDate = String((sd && sd.世界 && sd.世界.纪年日期) || '').trim();
    const timeSlot = String((sd && sd.世界 && sd.世界.时间段) || '').trim();
    const curFloor = getMainChatFloorCount();
    const hero = String((sd && sd.主角 && sd.主角.姓名) || '主角');
    const timeMeta = [gameDate, timeSlot].filter(Boolean).join(' ') || '当前';
    const lines = [
      `【当前主线时刻】${timeMeta}（第 ${curFloor} 楼）｜大区：${region}。`,
      isolated
        ? `你是当前自定义世界观「${region}」中的角色「${peer}」，正在与「${hero}」${isCall ? '进行实时通话' : '发私信互动'}。请严格遵循当前自定义世界观与角色设定，不引入任何外部预设世界的专有名词。`
        : `你是《${getCardTitle()}》中的角色「${peer}」，正在通过随身终端与「${hero}」${isCall ? '进行实时视频通话' : '发私信互动'}。`,
      '【防串戏铁律】只回应标有「[此刻…]」的最新发言与近距对话；「往日已结束私信备忘」仅作背景记忆，严禁续答或复读已结束的旧话题。',
    ];
    if (roster) {
      const brief = Array.isArray(roster) ? roster.slice(0, 6).join(' / ') : JSON.stringify(roster).slice(0, 180);
      lines.push(`角色档案要点：${brief}`);
    }
    if (bond) {
      lines.push(`与主角关系：好感度 ${bond.好感度 != null ? bond.好感度 : '未知'}${bond.关系 ? '，关系：' + bond.关系 : ''}。`);
    }
    const storyCtx = buildRecentStoryContext(sd);
    if (storyCtx) {
      const peerPresent = !!(sd && sd.在场角色 && Object.prototype.hasOwnProperty.call(sd.在场角色, peer));
      lines.push(`【近期主线正文参考】\n${storyCtx}`);
      lines.push(peerPresent
        ? '你当前就在主线现场附近，可结合上述前情自然回应。'
        : '注意：你当前未在主线现场，切勿上帝视角剧透你不可能亲眼看到的他人私密细节；但若正文记录了你与主角直接对话、约定暗号或主角刚向你传达的信息，无论是否仍在现场，均可自然接茬回应。');
    }
    lines.push(isCall
      ? '请以第一人称口语自然回应 1~3 句，贴合性格与当下场景，不要写旁白或系统说明。'
      : '请以手机聊天口吻自然回复 1~3 句，口语化、有个性，不要写长段旁白。');
    if (cfg.autoSticker !== false && diffManifest && diffManifest[peer]) {
      const moods = Object.keys(diffManifest[peer]);
      if (moods.length) {
        lines.push(`若情绪合适，可在回复末尾附带一个表情标记 [表情:表情名]，可用表情仅限：${moods.join('、')}。`);
      }
    }
    let prompt = lines.join('\n');
    for (let i = 0; i < _promptMiddlewares.length; i++) {
      try {
        const res = _promptMiddlewares[i].fn(prompt, { peer, sd, isCall, lines, host: P.ChordHost });
        if (typeof res === 'string' && res.trim()) prompt = res;
      } catch (e) {}
    }
    return prompt;
  }

  let _dmWaitTimerId = 0;
  let _activeDmAbortCtrl = null;
  const _activeDmBurstTimers = new Set();

  function formatDmWaitText(w) {
    if (!w) return '对方正在输入中…';
    const elapsed = Math.max(0, Math.floor((Date.now() - (w.startedAt || Date.now())) / 1000));
    const isCall = w.kind === 'call';
    if (w.mode === 'sub') {
      return isCall
        ? `对方正在回应（独立副 API · 已等待 ${elapsed}s）…`
        : `对方正在输入中（独立副 API · 已等待 ${elapsed}s）…`;
    }
    if (w.stage === 'fallback_nonstream') {
      return `流式无首包，已自动切非流式重试（已等待 ${elapsed}s）…`;
    }
    if (w.stage === 'reasoning') {
      const rChars = Number(w.reasoningChars) || 0;
      return `对方正在思考中（已等待 ${elapsed}s${rChars > 0 ? ` · 思考 ${rChars} 字` : ''}）…`;
    }
    if (w.stage === 'streaming') {
      const chars = Number(w.chars) || 0;
      return `对方正在回复中（已等待 ${elapsed}s${chars > 0 ? ` · 已收 ${chars} 字` : ''}）…`;
    }
    return `等待模型响应（已等待 ${elapsed}s${w.hostBusy ? ' · 主聊天正忙' : ''}）…`;
  }

  function updateDmWaitDom() {
    if (_phoneCleaned || !ui.subThinking || !ui.dmWait) return;
    if (doc && doc.hidden) return;
    const text = formatDmWaitText(ui.dmWait);
    const dmEl = doc.getElementById('njp-dm-wait-text');
    if (dmEl) dmEl.textContent = text;
    const callEl = doc.getElementById('njp-call-wait-text');
    if (callEl) callEl.textContent = text;
  }

  function stopDmWaitTimer() {
    if (_dmWaitTimerId) {
      clearInterval(_dmWaitTimerId);
      _dmWaitTimerId = 0;
    }
  }

  function startDmWaitTimer() {
    stopDmWaitTimer();
    _dmWaitTimerId = setInterval(() => {
      if (_phoneCleaned || !ui.subThinking || !ui.dmWait) {
        stopDmWaitTimer();
        return;
      }
      updateDmWaitDom();
    }, 1000);
  }

  function clearDmBurstTimers() {
    _activeDmBurstTimers.forEach(id => {
      try { clearTimeout(id); } catch (e) { console.warn('[ChordPhone] clearDmBurstTimers failed:', e); }
      _pendingTimers.delete(id);
    });
    _activeDmBurstTimers.clear();
  }

  function cancelActiveDmGeneration(reason, presetPrefix) {
    abortActivePresetGens(reason || 'user_cancel', presetPrefix);
    if (_activeDmAbortCtrl) {
      const ctrl = _activeDmAbortCtrl;
      _activeDmAbortCtrl = null;
      try {
        if (typeof ctrl.abort === 'function') ctrl.abort();
      } catch (e) {
        console.warn(`[ChordPhone] cancelActiveDmGeneration(${reason || 'unknown'}) subApi abort failed:`, e);
      }
    }
    clearDmBurstTimers();
    stopDmWaitTimer();
    _activeDmReqId = ++_dmReqSeq;
    _activeDmKind = '';
    ui.subThinking = false;
    ui.dmWait = null;
  }

  async function triggerSubApiReply(peer, userDisplayContent, mainFallbackText, opts) {
    if (ui.subThinking) return;
    const isCall = !!(opts && opts.isCall);
    const originChatKey = getChatKey();
    const reqId = ++_dmReqSeq;
    _activeDmReqId = reqId;
    _activeDmKind = isCall ? 'call' : 'dm';
    const isStaleReq = () => _phoneCleaned || getChatKey() !== originChatKey || reqId !== _activeDmReqId;
    const retryPayload = { peer, userDisplayContent, mainFallbackText, opts: { isCall } };
    const sd = readStatData();
    const loc = loadLocal();
    const curFloor = getMainChatFloorCount();
    const curDate = String((sd && sd.世界 && sd.世界.纪年日期) || '').trim();
    const curSlot = String((sd && sd.世界 && sd.世界.时间段) || '').trim();
    const allHist = getMergedPeerMsgs(peer, sd, loc).filter(m => {
      if (!m || !m.内容) return false;
      const hasFloor = m.floorAt != null && Number.isFinite(Number(m.floorAt));
      if (hasFloor && Number.isFinite(curFloor) && (curFloor - Number(m.floorAt)) < 0) return false;
      return true;
    }).slice(-12);
    const heroName = String((sd && sd.主角 && sd.主角.姓名) || '主角');
    const prevHist = (allHist.length && String((allHist[allHist.length - 1] && allHist[allHist.length - 1].内容) || '') === String(userDisplayContent || ''))
      ? allHist.slice(0, -1)
      : allHist;
    const recentMsgs = [];
    const archiveLines = [];
    const mvuNoFloorIdx = [];
    prevHist.forEach((m, idx) => {
      if (!m || !m.内容) return;
      const hasFloor = m.floorAt != null && Number.isFinite(Number(m.floorAt));
      const mDate = String(m.gameDate || '').trim();
      const sameOrNoDay = !mDate || isSameGameDay(curDate, mDate);
      if (m._fromMvu && !hasFloor && sameOrNoDay) mvuNoFloorIdx.push(idx);
    });
    const mvuTailSet = new Set(mvuNoFloorIdx.slice(-3));
    prevHist.forEach((m, idx) => {
      if (!m || !m.内容) return;
      const isMe = (m.发送者 === '主角' || m.发送者 === heroName || m.发送者 === '我');
      const hasFloor = m.floorAt != null && Number.isFinite(Number(m.floorAt));
      const fl = hasFloor ? Number(m.floorAt) : null;
      const rawDelta = (fl != null && Number.isFinite(curFloor)) ? (curFloor - fl) : null;
      if (rawDelta != null && rawDelta < 0) return;
      const mDate = String(m.gameDate || '').trim();
      const sameDay = isSameGameDay(curDate, mDate);
      const delta = rawDelta != null ? Math.max(0, rawDelta) : 999;
      const isMvuTail = !hasFloor && mvuTailSet.has(idx);
      const tag = formatMsgAgeTag(isMvuTail ? Object.assign({}, m, { _mvuRecent: true }) : m, curFloor, curDate, curSlot);
      if ((hasFloor && sameDay && delta <= 3) || isMvuTail) {
        recentMsgs.push({ role: isMe ? 'user' : 'assistant', content: `${tag} ${String(m.内容)}` });
      } else {
        const who = isMe ? heroName : peer;
        const txt = String(m.内容).replace(/\s+/g, ' ').trim();
        archiveLines.push(`- ${tag} ${who}：${txt.length > 90 ? (txt.slice(0, 89) + '…') : txt}`);
      }
    });
    const archiveBlock = archiveLines.length
      ? `\n\n【往日已结束私信备忘（仅作记忆参考，严禁续答旧话题）】\n${archiveLines.slice(-6).join('\n')}`
      : '';
    const sysPrompt = composeSystemPrompt(
      isCall ? 'call' : 'chat',
      buildPeerSystemPrompt(peer, sd, isCall) + archiveBlock,
      sd,
      loc,
      { peer, archiveBlock }
    );
    const msgs = [{ role: 'system', content: sysPrompt }].concat(recentMsgs.slice(-8));
    const nowTag = `[此刻·${[curDate, curSlot].filter(Boolean).join(' ') || '当前'}·第${curFloor}楼]`;
    msgs.push({ role: 'user', content: `${nowTag} ${userDisplayContent}` });
    const usePreset = isDmPresetMode();
    ui.subThinking = true;
    ui.subError = null;
    ui.dmWait = {
      startedAt: Date.now(),
      mode: usePreset ? 'preset' : 'sub',
      kind: isCall ? 'call' : 'dm',
      stage: 'waiting',
      chars: 0,
      reasoningChars: 0,
      hostBusy: usePreset ? isMainChatGeneratingNow() : false,
    };
    startDmWaitTimer();
    render();
    let deferredBurst = false;
    let dmCtrl = null;
    try {
      let reply;
      if (usePreset) {
        reply = await callMainPresetForDm(sysPrompt, recentMsgs.slice(-8), `${nowTag} ${userDisplayContent}`, isCall ? 'call' : 'dm', {
          onProgress(info) {
            if (isStaleReq() || !ui.dmWait || !info) return;
            if (info.stage) ui.dmWait.stage = info.stage;
            if (typeof info.chars === 'number') ui.dmWait.chars = info.chars;
            if (typeof info.reasoningChars === 'number') ui.dmWait.reasoningChars = info.reasoningChars;
            updateDmWaitDom();
          },
        });
      } else {
        dmCtrl = (typeof AbortController === 'function') ? new AbortController() : null;
        _activeDmAbortCtrl = dmCtrl;
        reply = await callSubApi(msgs, dmCtrl ? { signal: dmCtrl.signal } : undefined);
      }
      if (isStaleReq() || reply === PRESET_DM_ABORTED) return;
      const cleanReply = String(reply || '')
        .replace(/^\s*[\[\【](?:(?:此刻|刚刚|较早前|往日|早期往日私信|\d+天前)[^\]\】]*|[^\]\】]{1,24}·第\d+楼)[\]\】]\s*/gm, '')
        .trim();
      const parsed = parseStickerFromMsg({ 内容: cleanReply }, peer);
      if (isCall) {
        if (isStaleReq()) return;
        const replyObj = {
          发送者: peer,
          内容: cleanReply,
          表情: parsed.sticker ? parsed.sticker.mood : '',
          表情角色: parsed.sticker ? parsed.sticker.char : '',
          时间: nowTimeLabel(),
        };
        appendSubMsg(peer, replyObj);
        if (ui.call && ui.call.active && ui.call.peer === peer) {
          ui.call.lastLine = parsed.text || cleanReply;
          if (parsed.sticker && parsed.sticker.mood) ui.call.mood = parsed.sticker.mood;
        }
      } else {
        const rawText = String(parsed.text || '').trim();
        const parts = rawText ? rawText.split(/\n+/).map(s => s.trim()).filter(Boolean) : [];
        let chunks = [];
        if (parts.length <= 1) {
          chunks = [rawText || cleanReply];
        } else if (parts.length <= 3) {
          chunks = parts;
        } else {
          chunks = [parts[0], parts[1], parts.slice(2).join('\n')];
        }
        const pushBubble = (textChunk, isLast) => {
          if (isStaleReq()) return;
          const obj = {
            发送者: peer,
            内容: textChunk,
            表情: (isLast && parsed.sticker) ? parsed.sticker.mood : '',
            表情角色: (isLast && parsed.sticker) ? parsed.sticker.char : '',
            时间: nowTimeLabel(),
          };
          appendSubMsg(peer, obj);
          if (!ui.open || ui.appId !== 'chat' || ui.chatPeer !== peer) {
            if (!Number(badges.chat)) setBadge('chat', 1);
          }
        };
        if (chunks.length <= 1) {
          pushBubble(chunks[0], true);
        } else {
          deferredBurst = true;
          stopDmWaitTimer();
          pushBubble(chunks[0], false);
          if (ui.open && !isPhoneInputFocused()) render();
          else updateFabBadge();
          chunks.slice(1).forEach((seg, idx) => {
            const isLast = (idx === chunks.length - 2);
            const tid = scheduleManagedTimeout(() => {
              _activeDmBurstTimers.delete(tid);
              if (isStaleReq()) {
                if (isLast && reqId === _activeDmReqId) {
                  ui.subThinking = false;
                  ui.dmWait = null;
                  _activeDmKind = '';
                }
                return;
              }
              pushBubble(seg, isLast);
              if (isLast) {
                ui.subThinking = false;
                ui.dmWait = null;
                _activeDmKind = '';
              }
              finishFeedRender('chat');
            }, (idx + 1) * 900);
            if (tid) _activeDmBurstTimers.add(tid);
          });
        }
      }
    } catch (err) {
      if (isStaleReq() || (err && err._isAborted)) return;
      const partialText = (err && typeof err.partialText === 'string' && err.partialText.trim()) ? err.partialText.trim() : '';
      ui.subError = {
        code: (err && err.code) ? String(err.code) : '',
        msg: (usePreset ? '酒馆预设无痕生成失败：' : '副 API 调用失败：') + (err && err.message ? err.message : String(err)),
        fallbackText: mainFallbackText,
        partialText,
        retryPayload,
      };
    } finally {
      if (dmCtrl && _activeDmAbortCtrl === dmCtrl) _activeDmAbortCtrl = null;
      if (!deferredBurst && reqId === _activeDmReqId && getChatKey() === originChatKey) {
        stopDmWaitTimer();
        ui.subThinking = false;
        ui.dmWait = null;
        _activeDmKind = '';
        if (!_phoneCleaned) render();
      }
    }
  }

  function extractBagItems(sd) {
    const out = [];
    const seen = new Set();
    const add = (name) => {
      const s = String(name || '').trim();
      if (!s || s === '无' || s === '空' || seen.has(s)) return;
      seen.add(s);
      out.push(s);
    };
    const walk = (node, depth) => {
      if (!node || depth > 3) return;
      if (typeof node === 'string') { add(node); return; }
      if (Array.isArray(node)) {
        node.forEach(it => {
          if (typeof it === 'string') add(it);
          else if (it && typeof it === 'object') add(it.名称 || it.名字 || it.物品 || it.name || it.title);
        });
        return;
      }
      if (typeof node === 'object') {
        Object.keys(node).forEach(k => {
          if (k.startsWith('$') || k === '弦币') return;
          const v = node[k];
          if (typeof v === 'number' || typeof v === 'string') add(k);
          else if (v && typeof v === 'object') {
            if (v.名称 || v.名字 || v.数量 != null || v.品质 || v.说明 || v.描述) add(v.名称 || v.名字 || k);
            else walk(v, depth + 1);
          }
        });
      }
    };
    if (sd && sd.背包) walk(sd.背包, 0);
    return out.slice(0, 30);
  }

  function renderSpecialCard(text) {
    const s = String(text || '').trim();
    for (let i = 0; i < _messageCards.length; i++) {
      const mcExt = _messageCards[i];
      try {
        let matched = null;
        if (typeof mcExt.matcher === 'function') matched = mcExt.matcher(s);
        else if (mcExt.matcher && typeof mcExt.matcher.exec === 'function') matched = s.match(mcExt.matcher);
        if (matched) {
          const html = mcExt.render(matched, s, { esc });
          if (typeof html === 'string' && html) return html;
        }
      } catch (e) {}
    }
    const mg = s.match(/^\[同城闪送[:：]([^|\]]+?)(?:\|([^\]]*))?\]$/);
    if (mg) {
      return `<div class="njp-gift-card"><span class="njp-gc-tag">🎁 同城闪送礼物</span><span class="njp-gc-title">${esc(mg[1].trim())}</span>${mg[2] ? `<span class="njp-gc-note">${esc(mg[2].trim())}</span>` : ''}</div>`;
    }
    const mp = s.match(/^\[弦币红包[:：]([^|\]]+?)(?:\|([^\]]*))?\]$/);
    if (mp) {
      return `<div class="njp-gift-card packet"><span class="njp-gc-tag">🧧 诺亚弦币红包</span><span class="njp-gc-title">${esc(mp[1].trim())} 弦币</span>${mp[2] ? `<span class="njp-gc-note">${esc(mp[2].trim())}</span>` : ''}</div>`;
    }
    const mc = s.match(/^\[(语音\/视频通话|视频通话|语音通话)\s+([^\]]+)\]$/);
    if (mc) {
      return `<div class="njp-call-card">📞 <span>${esc(mc[1])} · ${esc(mc[2])}</span></div>`;
    }
    return '';
  }

  function formatCallDur(sec) {
    const s = Math.max(0, Math.floor(sec || 0));
    return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
  }

  let callTimerId = null;

  function startCall(peer) {
    if (!peer) return;
    if (callTimerId) { clearInterval(callTimerId); callTimerId = null; }
    ensureDiffManifest();
    ui.call = {
      active: true,
      peer,
      startMs: Date.now(),
      mood: '微笑',
      lastLine: `正在与「${peer}」视频连线中…`,
    };
    ui.stickerOpen = false;
    ui.giftOpen = false;
    callTimerId = setInterval(() => {
      if (!ui.call || !ui.call.active) { clearInterval(callTimerId); callTimerId = null; return; }
      const el = doc.getElementById('njp-call-timer');
      if (el) el.textContent = formatCallDur((Date.now() - ui.call.startMs) / 1000);
    }, 1000);
    render();
  }

  function endCall(opts) {
    const silent = Boolean(opts && opts.silent);
    if (callTimerId) { clearInterval(callTimerId); callTimerId = null; }
    if (!ui.call || !ui.call.active) return;
    if (_activeDmKind === 'call') {
      cancelActiveDmGeneration('end_call', CARD_PRESET_GEN_PREFIX.call);
    }
    const peer = ui.call.peer;
    const dur = formatCallDur((Date.now() - ui.call.startMs) / 1000);
    ui.call = null;
    if (!silent) {
      const curSd = readStatData() || {};
      const heroName = String((curSd.主角 && curSd.主角.姓名) || '主角').trim() || '主角';
      appendSubMsg(peer, { 发送者: heroName, 内容: `[语音/视频通话 时长 ${dur}]`, 时间: nowTimeLabel() });
      render();
    }
  }

  function parseLooseJson(raw) {
    let s = String(raw || '').trim();
    if (!s) return null;
    s = s.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
    try { return JSON.parse(s); } catch (e) {}
    const objM = s.match(/\{[\s\S]*\}/);
    if (objM) { try { return JSON.parse(objM[0]); } catch (e) {} }
    const arrM = s.match(/\[[\s\S]*\]/);
    if (arrM) { try { return JSON.parse(arrM[0]); } catch (e) {} }
    return null;
  }

  const ZONE_LABELS = {
    qianxia: '千夏学园都', cangming: '沧溟珊瑚国', jushen: '巨神汤屋',
    huangjin: '黄金蜃楼集', baiyin: '白银迷宫领', suishi: '岁时画境',
    gaotian: '高天神原区', nihong: '极乐霓虹界', canye: '琉璃绘本庭',
    feiyue: '绯月魔宴都', fenghua: '风化绿洲', hupo: '地心琥珀', yongmu: '永暮紫阳', // legacy save compat
  };

  function getCurrentZoneKey(sd) {
    const r = String((sd && sd.世界 && sd.世界.当前大区) || '').trim();
    if (!r) return '';
    for (const k of Object.keys(ZONE_LABELS)) {
      const lbl = ZONE_LABELS[k];
      if (r.includes(lbl.slice(0, 4)) || lbl.includes(r.slice(0, 4))) return k;
    }
    return '';
  }

  function zoneKeyToLabel(zk, sd) {
    return (zk && ZONE_LABELS[zk]) ? ZONE_LABELS[zk] : (zk || getSafeRegionName(sd));
  }

  function getTeamNames(sd) {
    const out = new Set();
    const t = sd && sd.队伍;
    if (Array.isArray(t)) {
      t.forEach(x => {
        if (typeof x === 'string') out.add(x);
        else if (x && typeof x === 'object' && (x.姓名 || x.名称)) out.add(String(x.姓名 || x.名称));
      });
    } else if (t && typeof t === 'object') {
      Object.keys(t).forEach(k => { if (!k.startsWith('$')) out.add(k); });
    }
    return out;
  }

  function getProfileActiveZoneKeys() {
    const prof = (P.ChordProfile && typeof P.ChordProfile === 'object') ? P.ChordProfile : null;
    if (!prof) return null;
    if (Array.isArray(prof.activeZoneKeys) && prof.activeZoneKeys.length) return new Set(prof.activeZoneKeys.map(String));
    if (Array.isArray(prof.activeZones) && prof.activeZones.length) {
      const s = new Set();
      prof.activeZones.forEach(z => {
        const k = BONE_MAP[z] || Object.keys(BONE_MAP).find(bk => String(z).includes(bk) || bk.includes(String(z)));
        if (k) s.add(BONE_MAP[k] || k);
      });
      if (s.size) return s;
    }
    return null;
  }

  function getProfileDefaultBone() {
    const prof = (P.ChordProfile && typeof P.ChordProfile === 'object') ? P.ChordProfile : null;
    if (prof) {
      if (prof.defaultZoneKey) return String(prof.defaultZoneKey);
      if (prof.defaultZone && BONE_MAP[prof.defaultZone]) return BONE_MAP[prof.defaultZone];
    }
    return 'qianxia';
  }

  function pickCrossZoneChar(sd, hintText) {
    if (isWorldIsolated(sd)) return '';
    const roster = (P.__njRoster && typeof P.__njRoster === 'object') ? P.__njRoster : {};
    const zones = (P.__njCharZone && typeof P.__njCharZone === 'object') ? P.__njCharZone : {};
    const activeZ = getProfileActiveZoneKeys();
    const hero = String((sd && sd.主角 && sd.主角.姓名) || '').trim();
    const present = new Set(Object.keys((sd && sd.在场角色 && typeof sd.在场角色 === 'object') ? sd.在场角色 : {}));
    const team = getTeamNames(sd);
    const curZ = getCurrentZoneKey(sd);
    const all = Object.keys(roster).filter(n => {
      if (!n || n === '主角' || n === hero || present.has(n)) return false;
      if (activeZ && zones[n] && !activeZ.has(zones[n])) return false;
      return true;
    });
    if (!all.length) return '';
    const cross = all.filter(n => !team.has(n) && (!curZ || (zones[n] && zones[n] !== curZ)));
    const localNonTeam = all.filter(n => !team.has(n));
    const pool = cross.length ? cross : (localNonTeam.length ? localNonTeam : all);
    const kw = String(hintText || '').trim();
    if (!kw) return pool[Math.floor(Math.random() * pool.length)];
    const tokens = kw.split(/[\s，。！？、,.!?]+/).filter(x => x.length >= 2).slice(0, 6);
    const weighted = pool.map(n => {
      const info = Array.isArray(roster[n]) ? roster[n].join(' ') : String(roster[n] || '');
      let w = 1;
      tokens.forEach(tk => { if (info.includes(tk) || n.includes(tk)) w += 3; });
      return { n, w };
    });
    const sum = weighted.reduce((a, b) => a + b.w, 0);
    let r = Math.random() * sum;
    for (const it of weighted) {
      r -= it.w;
      if (r <= 0) return it.n;
    }
    return pool[0];
  }

  function saveLocal(obj) {
    const ck = getChatKey();
    _localCacheKey = ck;
    _localCacheObj = obj;
    safeSetStorage(ck, obj);
  }

  let _darkBgCacheTs = 0;
  let _darkBgCacheVal = true;
  function _parseCssColorRgba(raw) {
    const s = String(raw || '').trim();
    if (!s || /^transparent$/i.test(s)) return null;
    const hex = /^#([0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.exec(s);
    if (hex) {
      const h = hex[1];
      if (h.length === 3 || h.length === 4) {
        const r = parseInt(h[0] + h[0], 16);
        const g = parseInt(h[1] + h[1], 16);
        const b = parseInt(h[2] + h[2], 16);
        const a = h.length === 4 ? parseInt(h[3] + h[3], 16) / 255 : 1;
        return { r, g, b, a };
      }
      const r = parseInt(h.slice(0, 2), 16);
      const g = parseInt(h.slice(2, 4), 16);
      const b = parseInt(h.slice(4, 6), 16);
      const a = h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1;
      return { r, g, b, a };
    }
    const rgb = /^rgba?\(\s*([\d.]+)\s*[,\s]\s*([\d.]+)\s*[,\s]\s*([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/i.exec(s);
    if (rgb) {
      const r = Number(rgb[1]), g = Number(rgb[2]), b = Number(rgb[3]);
      let a = 1;
      if (rgb[4] !== undefined) {
        a = rgb[4].endsWith('%') ? (parseFloat(rgb[4]) / 100) : Number(rgb[4]);
      }
      if ([r, g, b, a].every(Number.isFinite)) return { r, g, b, a };
    }
    return null;
  }
  function isDarkBg() {
    const now = Date.now();
    if (_darkBgCacheTs && (now - _darkBgCacheTs) < 2000) return _darkBgCacheVal;
    try {
      const bg = (P.getComputedStyle(doc.body).backgroundColor || '').trim();
      const parsed = _parseCssColorRgba(bg);
      if (!parsed || parsed.a <= 0.01) {
        _darkBgCacheVal = true;
        _darkBgCacheTs = now;
        return true;
      }
      const lum = (0.299 * parsed.r + 0.587 * parsed.g + 0.114 * parsed.b) / 255;
      _darkBgCacheVal = lum < 0.42;
      _darkBgCacheTs = now;
      return _darkBgCacheVal;
    } catch (e) {
      _darkBgCacheVal = true;
      _darkBgCacheTs = now;
      return true;
    }
  }

  function resolveBone(sd) {
    const r = String((sd && sd.世界 && sd.世界.当前大区) || '').trim();
    if (BONE_MAP[r]) return BONE_MAP[r];
    for (const k of Object.keys(BONE_MAP)) {
      if (r && (r.includes(k) || k.includes(r))) return BONE_MAP[k];
    }
    return getProfileDefaultBone();
  }

  let diffManifest = null;
  let diffManifestState = 'idle'; // idle | loading | ready | failed

  const GH_DIFF_BASES = [
    'https://fastly.jsdelivr.net/gh/hufxvg506-png/solfachord-assets@main',
    'https://raw.githubusercontent.com/hufxvg506-png/solfachord-assets/main',
    'https://cdn.jsdelivr.net/gh/hufxvg506-png/solfachord-assets@main',
  ];
  let activeDiffRoot = '';

  function isSafeRasterUrl(u) {
    const s = String(u || '').trim();
    if (!s) return false;
    if (/^data:image\/svg\+xml/i.test(s)) return false;
    if (/^(?:javascript|vbscript|file):/i.test(s)) return false;
    return /^(?:https?:\/\/|\/(?!\/)|data:image\/(?:png|jpe?g|webp|gif|avif|bmp)(?:;[^,]*)?,|blob:)/i.test(s);
  }

  function encodeFbList(list) {
    if (!Array.isArray(list) || !list.length) return '';
    try { return JSON.stringify(list); } catch (e) { console.warn('[njp] encodeFbList:', e); return ''; }
  }

  function decodeFbList(raw) {
    const s = String(raw || '').trim();
    if (!s) return [];
    if (s.charAt(0) === '[') {
      try {
        const arr = JSON.parse(s);
        if (Array.isArray(arr)) return arr.map(x => String(x || '').trim()).filter(Boolean);
      } catch (e) { console.warn('[njp] decodeFbList:', e); }
    }
    return s.split('|').map(x => String(x || '').trim()).filter(Boolean);
  }

  function mergeDiffManifest(base, overlay) {
    const out = {};
    const apply = (src) => {
      if (!src || typeof src !== 'object') return;
      Object.keys(src).forEach(ch => {
        const moods = src[ch];
        if (!moods || typeof moods !== 'object') return;
        out[ch] = Object.assign(out[ch] ? Object.assign({}, out[ch]) : {}, moods);
      });
    };
    apply(base);
    apply(overlay);
    return out;
  }

  function getCustomNpcAvatar(name) {
    const nm = String(name || '').trim();
    if (!nm) return '';
    try {
      const av = (P.ChordHost && P.ChordHost.assets && typeof P.ChordHost.assets.getNpcAvatar === 'function' && P.ChordHost.assets.getNpcAvatar(nm))
        || (P.ChordDiff && typeof P.ChordDiff.getNpcAvatar === 'function' && P.ChordDiff.getNpcAvatar(nm))
        || '';
      const s = String(av || '').trim();
      if (s && isSafeRasterUrl(s) && !/^blob:/i.test(s)) return s;
    } catch (e) { console.warn('[njp] getNpcAvatar:', e); }
    return '';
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

  function getDiffRoots() {
    const out = [];
    const add = (u) => {
      const s = unwrapDiffBase(u).replace(/\/+$/, '');
      if (s && !/^(?:javascript|vbscript|data|file):/i.test(s) && out.indexOf(s) < 0) out.push(s);
    };
    if (activeDiffRoot) add(activeDiffRoot);
    try {
      const hostBase = P.ChordHost && P.ChordHost.assets && typeof P.ChordHost.assets.getDiffBase === 'function' ? unwrapDiffBase(P.ChordHost.assets.getDiffBase()) : '';
      if (hostBase) add(hostBase);
    } catch (e) { console.warn('[njp] getDiffBase:', e); }
    if (P.ChordDiff && P.ChordDiff.base) add(unwrapDiffBase(P.ChordDiff.base));
    GH_DIFF_BASES.forEach(add);
    add('/img/chord_diff');
    return out;
  }

  function ensureDiffManifest() {
    if (diffManifestState === 'ready' || diffManifestState === 'loading') return;
    diffManifestState = 'loading';
    const fetchFn = (typeof P.fetch === 'function') ? P.fetch.bind(P) : (typeof fetch === 'function' ? fetch : null);
    if (!fetchFn) { diffManifestState = 'failed'; return; }
    const roots = getDiffRoots();
    const officialSet = new Set(GH_DIFF_BASES.concat(['/img/chord_diff']));
    const customRoots = roots.filter(r => !officialSet.has(r));
    const officialRoots = roots.filter(r => officialSet.has(r));
    const fetchFirst = (list) => new Promise(resolve => {
      let idx = 0;
      const step = () => {
        if (idx >= list.length) { resolve(null); return; }
        const root = list[idx++];
        fetchFn(root + '/manifest.json')
          .then(r => (r && r.ok ? r.json() : null))
          .then(data => {
            if (data && typeof data === 'object' && Object.keys(data).length > 0) {
              resolve({ root, data });
            } else {
              step();
            }
          })
          .catch(() => step());
      };
      step();
    });
    Promise.all([fetchFirst(officialRoots), fetchFirst(customRoots)]).then(([offRes, cusRes]) => {
      if (offRes || cusRes) {
        diffManifest = mergeDiffManifest(offRes && offRes.data, cusRes && cusRes.data);
        activeDiffRoot = (cusRes && cusRes.root) || (offRes && offRes.root) || '';
        diffManifestState = 'ready';
        clearFailedUrls();
      } else {
        diffManifestState = 'failed';
      }
      if (ui.open) render();
    }).catch(err => {
      console.warn('[njp] ensureDiffManifest:', err);
      diffManifestState = 'failed';
      if (ui.open) render();
    });
  }

  function getDiffRoot() {
    return activeDiffRoot || ((P.ChordDiff && P.ChordDiff.base) ? String(P.ChordDiff.base).replace(/\/+$/, '') : GH_DIFF_BASES[0]);
  }

  const resolvedAvatarMap = new Map();
  const failedUrlSet = new Map();
  const FAILED_URL_TTL_MS = 60000;
  const HERO_AVATAR_KEY = 'st_chord_opening_avatar_v1';

  function getAssetCache() {
    try {
      const c = (window.top && window.top.__chordAssetCacheV1) || (P && P.__chordAssetCacheV1) || null;
      return (c && typeof c === 'object') ? c : null;
    } catch (e) {
      return null;
    }
  }

  function isUrlFailed(u) {
    if (!u) return false;
    const ts = failedUrlSet.get(u);
    if (!ts) return false;
    if (Date.now() - ts > FAILED_URL_TTL_MS) {
      failedUrlSet.delete(u);
      return false;
    }
    return true;
  }

  function markUrlFailed(u) {
    if (!u) return;
    if (failedUrlSet.size > 500) {
      const now = Date.now();
      failedUrlSet.forEach((ts, k) => { if (now - ts > FAILED_URL_TTL_MS) failedUrlSet.delete(k); });
      if (failedUrlSet.size > 500) failedUrlSet.clear();
    }
    failedUrlSet.set(u, Date.now());
  }

  function clearFailedUrls(u) {
    if (u) failedUrlSet.delete(u);
    else failedUrlSet.clear();
  }

  function toCacheAssetMeta(avk, src, fbRaw) {
    const raw = String(avk || '').trim();
    const sep = raw.indexOf('::');
    if (sep <= 0) return null;
    const nm = raw.slice(0, sep).trim();
    const md = raw.slice(sep + 2).trim() || '微笑';
    if (!nm) return null;
    const ext = (diffManifest && diffManifest[nm] && diffManifest[nm][md]) ? diffManifest[nm][md] : 'webp';
    const relPath = `${encodeURIComponent(nm)}/${encodeURIComponent(md)}.${ext}`;
    const assetKey = `diff:${nm}/${md}.${ext}`;
    const urls = [];
    const addUrl = (u) => {
      const s = String(u || '').trim();
      if (s && s.indexOf('blob:') !== 0 && s.indexOf('data:') !== 0 && urls.indexOf(s) < 0) urls.push(s);
    };
    addUrl(src);
    if (fbRaw) decodeFbList(fbRaw).forEach(addUrl);
    return { assetKey, relPath, urls };
  }

  function attachImgsWithCache(container) {
    const cache = getAssetCache();
    if (!cache || typeof cache.attachImg !== 'function' || !container || typeof container.querySelectorAll !== 'function') return;
    try {
      const imgs = container.querySelectorAll('img[data-njp-av="1"]');
      for (let i = 0; i < imgs.length; i++) {
        const img = imgs[i];
        if (!img.isConnected || img.style.display === 'none') continue;
        const src = (img.getAttribute('src') || '').trim();
        if (!src || src.indexOf('data:') === 0 || !isSafeRasterUrl(src)) continue;
        const avk = img.dataset.njpAvk || '';
        const sep = avk.indexOf('::');
        const nm = sep > 0 ? avk.slice(0, sep).trim() : '';
        if (nm && getCustomNpcAvatar(nm)) continue;
        const meta = toCacheAssetMeta(avk, src, img.dataset.njpFb || '');
        if (!meta || (!meta.relPath && !meta.urls.length)) continue;
        const sig = avk + '|' + src;
        img.dataset.njpAvSig = sig;
        img.dataset.njpAssetKey = meta.assetKey;
        const shouldApply = () => Boolean(img.isConnected && ui.open && img.dataset.njpAvSig === sig && img.style.display !== 'none');
        try {
          const ret = cache.attachImg(img, meta.assetKey, { relPath: meta.relPath, urls: meta.urls, sig, shouldApply });
          if (ret && typeof ret.then === 'function') {
            ret.then(() => {
              if (!shouldApply() && img.isConnected && img.dataset.njpAvSig !== sig) return;
            }).catch(err => { console.warn('[njp] attachImg async:', err); });
          }
        } catch (e) { console.warn('[njp] attachImg:', e); }
      }
    } catch (e) { console.warn('[njp] attachImgsWithCache:', e); }
  }

  function readHeroAvatar() {
    try {
      const v = P.localStorage && P.localStorage.getItem(HERO_AVATAR_KEY);
      if (typeof v === 'string' && v.indexOf('data:image/') === 0 && isSafeRasterUrl(v)) return v;
    } catch (e) { console.warn('[njp] readHeroAvatar parent:', e); }
    try {
      if (window !== P && window.localStorage) {
        const v2 = window.localStorage.getItem(HERO_AVATAR_KEY);
        if (typeof v2 === 'string' && v2.indexOf('data:image/') === 0 && isSafeRasterUrl(v2)) return v2;
      }
    } catch (e) { console.warn('[njp] readHeroAvatar self:', e); }
    return '';
  }

  function buildAvatarChain(name, mood, sd) {
    const nm = String(name || '').trim();
    const urls = [];
    const push = (u) => { if (u && isSafeRasterUrl(u) && !isUrlFailed(u) && urls.indexOf(u) < 0) urls.push(u); };
    if (!nm) return urls;
    const npcAv = getCustomNpcAvatar(nm);
    if (npcAv) push(npcAv);
    const heroName = String((sd && sd.主角 && sd.主角.姓名) || '').trim();
    if (!npcAv && (nm === '主角' || nm === '我' || (heroName && nm === heroName))) {
      const customHeroAv = readHeroAvatar();
      if (customHeroAv) return [customHeroAv];
    }
    const md = String(mood || '微笑').trim() || '微笑';
    const avk = `${nm}::${md}`;
    const encName = encodeURIComponent(nm);
    const encMood = encodeURIComponent(md);
    const ext = (diffManifest && diffManifest[nm] && diffManifest[nm][md]) ? diffManifest[nm][md] : 'webp';
    const relPath = `${encName}/${encMood}.${ext}`;
    const assetKey = `diff:${nm}/${md}.${ext}`;
    const cache = getAssetCache();
    if (cache && typeof cache.getSync === 'function') {
      try {
        const cHit = cache.getSync(assetKey);
        if (typeof cHit === 'string' && cHit) push(cHit);
      } catch (e) {}
    }
    const hit = resolvedAvatarMap.get(avk);
    if (hit && !isUrlFailed(hit)) push(hit);
    const roots = getDiffRoots();
    if (diffManifest && diffManifest[nm] && diffManifest[nm][md]) {
      push(`${getDiffRoot()}/${relPath}`);
    }
    try {
      if (P.ChordDiff && typeof P.ChordDiff.url === 'function') {
        const info = P.ChordDiff.url(nm, md, sd);
        if (info && info.primary) push(info.primary);
        if (info && info.fallback) push(info.fallback);
      }
    } catch (e) {}
    if (cache && typeof cache.getOrderedUrls === 'function') {
      try {
        const ordered = cache.getOrderedUrls(relPath);
        if (Array.isArray(ordered)) ordered.forEach(u => push(u));
      } catch (e) {}
    }
    roots.forEach(r => push(`${r}/${relPath}`));
    push(`/img/chord_avatars/${encName}.jpg`);
    push(`/img/chord_avatars/${encName}.png`);
    push(`/img/chord_avatars/${encName}.webp`);
    return urls;
  }

  function renderAvatar(name, sd, size, mood) {
    const nm = String(name || '?').trim();
    const md = String(mood || '微笑').trim() || '微笑';
    const ch = esc(nm.slice(0, 1) || '?');
    const chain = buildAvatarChain(nm, md, sd);
    const first = chain.shift() || '';
    const fbAttr = chain.length ? ` data-njp-fb="${esc(encodeFbList(chain))}"` : '';
    const cls = (size === 'sm' || size === 'md' || size === 'xs') ? ('njp-av ' + size) : 'njp-av';
    const zoomAttr = first ? ` data-njp-zoom="${esc(nm)}"` : '';
    return `<span class="${cls}"${zoomAttr}>${ch}${first ? `<img data-njp-av="1" data-njp-avk="${esc(nm + '::' + md)}" src="${esc(first)}"${fbAttr} alt="${esc(nm)}" decoding="async">` : ''}</span>`;
  }

  function parseStickerFromMsg(m, defaultChar) {
    let text = String((m && m.内容) || '');
    let charName = (m && m.表情角色) ? String(m.表情角色).trim() : '';
    let mood = (m && m.表情) ? String(m.表情).trim() : '';
    const reFull = /\[表情包[:：]\s*([^·:：\]]+?)\s*[·:：]\s*([^\]]+?)\s*\]/;
    const reShort = /\[表情[:：]\s*([^\]]+?)\s*\]/;
    const mf = text.match(reFull);
    if (mf) {
      if (!charName) charName = mf[1].trim();
      if (!mood) mood = mf[2].trim();
      text = text.replace(reFull, '').trim();
    } else {
      const ms = text.match(reShort);
      if (ms) {
        if (!mood) mood = ms[1].trim();
        text = text.replace(reShort, '').trim();
      }
    }
    if (!mood) return { text, sticker: null };
    return { text, sticker: { char: charName || String(defaultChar || '').trim(), mood } };
  }

  function renderStickerCard(sticker, sd) {
    if (!sticker || !sticker.mood) return '';
    const ch = sticker.char || '';
    const md = sticker.mood;
    const chain = buildAvatarChain(ch, md, sd);
    const first = chain.shift() || '';
    const fbAttr = chain.length ? ` data-njp-fb="${esc(encodeFbList(chain))}"` : '';
    const cap = ch ? `${ch} · ${md}` : md;
    return `<div class="njp-sticker-card" data-njp-zoom="${esc(cap)}">${first ? `<img data-njp-av="1" data-njp-avk="${esc(ch + '::' + md)}" src="${esc(first)}"${fbAttr} alt="${esc(cap)}" decoding="async">` : `<span>[${esc(cap)}]</span>`}<span class="njp-sticker-pill">${esc(md)}</span></div>`;
  }

  function openLightbox(src, caption) {
    if (!src) return;
    let lb = doc.getElementById(LB_ID);
    if (!lb) {
      lb = doc.createElement('div');
      lb.id = LB_ID;
      lb.className = 'njp-hidden';
      lb.addEventListener('click', closeLightbox);
    }
    const mountRoot = doc.body || doc.documentElement;
    if (lb.parentNode !== mountRoot) mountRoot.appendChild(lb);
    lb.innerHTML = `<img src="${esc(src)}" alt="${esc(caption || '')}">${caption ? `<div class="njp-lb-cap">${esc(caption)}</div>` : ''}`;
    lb.classList.remove('njp-hidden');
    syncViewportVars(lb);
  }

  function closeLightbox() {
    const lb = doc.getElementById(LB_ID);
    if (lb) {
      lb.classList.add('njp-hidden');
      if (lb.innerHTML) lb.innerHTML = '';
    }
  }

  function isLightboxOpen() {
    const lb = doc.getElementById(LB_ID);
    return !!(lb && !lb.classList.contains('njp-hidden'));
  }

  function sendToChat(text, opts) {
    const msg = String(text || '').trim();
    if (!msg) return false;
    const loc = loadLocal();
    const shouldSend = (opts && typeof opts.autoSend === 'boolean') ? opts.autoSend : (loc.autoSend !== false);
    const ta = doc.getElementById('send_textarea');
    if (ta) {
      const btn = shouldSend ? doc.getElementById('send_but') : null;
      if (shouldSend && btn && btn.disabled) {
        try {
          if (P.toastr && typeof P.toastr.warning === 'function') {
            P.toastr.warning('主聊天正在生成中，请稍候再发送');
          }
        } catch (e) {
          console.warn('[ChordPhone] sendToChat toastr warning failed:', e);
        }
        return false;
      }
      const prev = ta.value ? (ta.value.trim() + '\n') : '';
      ta.value = prev + msg;
      ta.dispatchEvent(new Event('input', { bubbles: true }));
      if (shouldSend && btn && !btn.disabled) {
        const originChatKey = getChatKey();
        scheduleManagedTimeout(() => {
          if (_phoneCleaned || getChatKey() !== originChatKey) return;
          try {
            if (!btn.disabled) btn.click();
          } catch (e) {
            console.warn('[ChordPhone] sendToChat click failed:', e);
          }
        }, 60);
      }
      return true;
    }
    try {
      const setChat = (typeof setChatText === 'function') ? setChatText : P.setChatText;
      if (typeof setChat === 'function') { setChat(msg); return true; }
    } catch (e) {
      console.warn('[ChordPhone] sendToChat setChatText failed:', e);
    }
    return false;
  }

  function fillChatInput(text) {
    const msg = String(text || '').trim();
    if (!msg) return false;
    try {
      if (P.ChordHost && typeof P.ChordHost.fillInput === 'function') {
        P.ChordHost.fillInput(msg);
        return true;
      }
    } catch (e) {}
    return sendToChat(msg, { autoSend: false });
  }

  // ---------- 世界活化热搜解析、升格预警与同区爆料私信 ----------
  const WS_ESCALATED_STAGES = { '逆流窗': 3, '爆发': 2, '剑拔弩张': 1 };
  const WS_REPORTERS = ['夏洛蒂', '射命丸文', '姬海棠果', '佐仓双叶', '银狼', '青雀', '桑博', '黑天鹅', '帕朵菲莉丝', '猫宫又奈'];

  function resolveDistrictZoneKey(district) {
    const r = String(district || '').trim();
    if (!r) return '';
    for (const k of Object.keys(ZONE_LABELS)) {
      const lbl = ZONE_LABELS[k];
      if (r.includes(lbl.slice(0, 4)) || lbl.includes(r.slice(0, 4))) return k;
    }
    if (BONE_MAP[r]) return BONE_MAP[r];
    return '';
  }

  function collectWorldEvents(sd) {
    const w = (sd && sd.世界 && typeof sd.世界 === 'object') ? sd.世界 : {};
    const isolated = isWorldIsolated(sd);
    const curReg = getSafeRegionName(sd);
    const out = [];
    const seen = Object.create(null);
    const rawActiveZones = Array.isArray(w.激活大区) && w.激活大区.length ? w.激活大区 : (Array.isArray(w.活跃大区) && w.活跃大区.length ? w.活跃大区 : null);
    const activeZones = rawActiveZones ? rawActiveZones.map(x => String(x || '').trim()).filter(Boolean) : null;
    const waCore = (P.WorldAliveCore && typeof P.WorldAliveCore._waQueue === 'function')
      ? P.WorldAliveCore
      : ((P.ChordHost && P.ChordHost.worldAlive && typeof P.ChordHost.worldAlive._waQueue === 'function') ? P.ChordHost.worldAlive : null);
    const priorityRank = Object.create(null);
    if (waCore) {
      try {
        const q = waCore._waQueue(w, sd && sd.暗线, sd && sd.事件, sd && sd.原创剧情, {
          rec: sd && sd.记录, bt: sd && sd.战斗, cr: sd && sd.回廊, fx: sd && sd.势力,
          activeRegions: activeZones || undefined,
        });
        if (q && Array.isArray(q.items)) {
          q.items.forEach((it, idx) => {
            const eid = String((it && it.id) || '').trim();
            if (eid && priorityRank[eid] === undefined) priorityRank[eid] = 100 - idx;
          });
        }
        if (q && Array.isArray(q.tracking)) {
          q.tracking.forEach((it, idx) => {
            const eid = String((it && it.id) || '').trim();
            if (eid && priorityRank[eid] === undefined) priorityRank[eid] = 50 - idx;
          });
        }
      } catch (e) {}
    }
    const pushItem = (key, v, kind) => {
      const k = String(key || '').trim();
      if (!k || k.startsWith('$') || seen[k]) return;
      const obj = (v && typeof v === 'object') ? v : null;
      const rawStage = obj ? (obj.阶段 !== undefined ? obj.阶段 : obj.状态) : '';
      const stageStr = String(rawStage === undefined || rawStage === null ? '' : rawStage).trim();
      const ctrl = String((obj && obj.控制) || '').trim();
      const att = String((obj && obj.玩家态度) || '').trim();
      if (/^(已结案|已闭环|已完结|已结|已落幕|结|5)$/.test(stageStr) || ctrl === '收束' || /^(已处理|婉拒|旁观|已委托)$/.test(att)) return;
      const stage = kind === 'event'
        ? (stageStr || '酝酿')
        : (/^[1-4]$/.test(stageStr) ? ('第' + stageStr + '/4段') : (stageStr || '进行中'));
      const district = String((obj && (obj.大区 || obj.地点)) || curReg).trim();
      if (activeZones && district && activeZones.indexOf(district) < 0) return;
      const source = kind === 'orig' ? '原创线' : (kind === 'arc' ? '暗线' : String((obj && obj.来源) || (isolated ? '本地风声' : '世界活化')).trim());
      const known = obj && obj.已知 !== undefined ? String(obj.已知 || '').trim() : '';
      const knownLv = normalizeKnownLevel(known);
      const masked = knownLv === 0;
      const safeTitle = getSafeEventTitle(k, obj);
      let desc = '';
      if (typeof v === 'string') {
        desc = masked ? '' : sanitizePhoneText(v.trim());
      } else if (obj) {
        if (knownLv === 1) {
          desc = sanitizePhoneText(String(obj.公开预告 || obj.表层风声 || obj.风声传闻 || obj.风声 || '').trim());
        } else if (knownLv >= 2) {
          desc = sanitizePhoneText(String(obj.进展 || obj.摘要 || obj.描述 || obj.公开预告 || obj.当前 || '').trim());
        }
      }
      const sev = WS_ESCALATED_STAGES[stage] || (kind === 'orig' && (/第[34]\/4段/.test(stage) || ctrl === '聚焦') ? 1 : 0);
      const isLocal = !!(curReg && district && (district.includes(curReg.slice(0, 4)) || curReg.includes(district.slice(0, 4))));
      const coreRank = priorityRank[k] || 0;
      const memId = makeCalMemId(kind === 'orig' ? 'oa' : (kind === 'arc' ? 'arc' : 'ev'), k);
      seen[k] = 1;
      out.push({ key: k, safeTitle, memId, kind: kind || 'event', district, stage, ctrl, source, known, knownLv, desc, sev, isLocal, coreRank, masked });
    };
    const evs = sd && sd.事件;
    if (Array.isArray(evs)) {
      evs.slice(0, 12).forEach(e => {
        if (typeof e === 'string') pushItem(e, null, 'event');
        else if (e && typeof e === 'object') pushItem(e.名称 || e.标题 || e.事件, e, 'event');
      });
    } else if (evs && typeof evs === 'object') {
      Object.keys(evs).slice(0, 16).forEach(k => pushItem(k, evs[k], 'event'));
    }
    const origs = sd && sd.原创剧情;
    if (origs && typeof origs === 'object' && !Array.isArray(origs)) {
      Object.keys(origs).slice(0, 12).forEach(k => pushItem(k, origs[k], 'orig'));
    }
    const arcs = sd && sd.暗线;
    if (arcs && typeof arcs === 'object' && !Array.isArray(arcs)) {
      Object.keys(arcs).slice(0, 12).forEach(k => pushItem(k, arcs[k], 'arc'));
    }
    out.sort((a, b) => (b.coreRank - a.coreRank) || (b.sev - a.sev) || ((b.isLocal ? 1 : 0) - (a.isLocal ? 1 : 0)));
    return out;
  }

  function formatEventNewsItem(ev, sd) {
    const brand = getMediaBrand(sd);
    const displayTitle = ev.safeTitle || ev.key;
    const sharedTaskKey = ev.masked ? (`[迷雾征兆] ${ev.district}动向`) : displayTitle;
    if (ev.masked) {
      if (ev.stage === '逆流窗') {
        return {
          tag: `⚠️ ${brand}·急讯预警`,
          title: `${ev.district}突发高危异动 · 余波未定`,
          body: `【快讯】${ev.district}刚出现剧烈异动，现场戒严中（内情未明，待实地核实）。`,
          spot: ev.district,
          src: brand,
          pinned: true,
          evKey: ev.key,
          taskKey: sharedTaskKey,
          masked: true,
        };
      }
      if (ev.stage === '爆发') {
        return {
          tag: `🔥 ${brand}·紧急快讯`,
          title: `${ev.district}现场异动 · 局势失控`,
          body: `【快讯】${ev.district}传出突发骚动与多方紧急调动，具体内情尚未公开。`,
          spot: ev.district,
          src: brand,
          pinned: true,
          evKey: ev.key,
          taskKey: sharedTaskKey,
          masked: true,
        };
      }
      if (ev.stage === '剑拔弩张') {
        return {
          tag: `⚡ ${brand}·局势升温`,
          title: `${ev.district}街头风声骤紧 · 暗流涌动`,
          body: `【快讯】${ev.district}多处传出剑拔弩张的对峙迹象，内情仍不明朗。`,
          spot: ev.district,
          src: brand,
          pinned: true,
          evKey: ev.key,
          taskKey: sharedTaskKey,
          masked: true,
        };
      }
      return {
        tag: '市井风声',
        title: `${ev.district}近日传出微妙风声`,
        body: `${ev.district}坊间隐约有些不寻常动静，具体内情尚不明朗（来源：${ev.source}）。`,
        spot: ev.district,
        src: brand,
        pinned: false,
        evKey: ev.key,
        taskKey: sharedTaskKey,
        masked: true,
      };
    }
    const ctrlSuffix = ev.ctrl === '聚焦' ? '·⭐聚焦' : (ev.ctrl === '暂缓' ? '·⏸暂缓' : '');
    const tag = ev.kind === 'orig'
      ? `✨ 原创线·${ev.stage}${ctrlSuffix}`
      : (ev.kind === 'arc'
        ? `🌒 暗线·${ev.stage}${ctrlSuffix}`
        : (ev.stage === '逆流窗'
          ? `⚠️ ${brand}·急讯`
          : (ev.stage === '爆发' ? `🔥 ${brand}·爆发` : (ev.stage === '剑拔弩张' ? `⚡ ${brand}·升温` : `事件·${ev.stage}`))));
    const body = ev.desc || `${ev.district} · 阶段：${ev.stage}${ev.known ? ' · 已知：' + ev.known : ''}${ev.ctrl ? ' · 状态：' + ev.ctrl : ''}（来源：${ev.source}）`;
    return {
      tag,
      title: displayTitle,
      body,
      spot: ev.district,
      src: ev.source || brand,
      pinned: ev.sev > 0 || ev.ctrl === '聚焦',
      evKey: ev.key,
      taskKey: sharedTaskKey,
      masked: false,
    };
  }

  function pickTipoffSender(sd, targetDistrict) {
    const isolated = isWorldIsolated(sd);
    const curReg = String((sd && sd.世界 && sd.世界.当前大区) || '').trim();
    const targetZ = resolveDistrictZoneKey(targetDistrict || curReg) || getCurrentZoneKey(sd);
    const activeZ = getProfileActiveZoneKeys();
    const zones = (P.__njCharZone && typeof P.__njCharZone === 'object') ? P.__njCharZone : {};
    const roster = (P.__njRoster && typeof P.__njRoster === 'object') ? P.__njRoster : {};
    const bonds = (sd && sd.羁绊 && typeof sd.羁绊 === 'object') ? sd.羁绊 : {};
    const present = (sd && sd.在场角色 && typeof sd.在场角色 === 'object') ? sd.在场角色 : {};
    const hero = String((sd && sd.主角 && sd.主角.姓名) || '').trim();

    const pool = getRosterNames(sd).filter(n => {
      if (!n || n === '主角' || n === hero) return false;
      if (isolated && WS_REPORTERS.includes(n)) return false;
      const cz = zones[n];
      if (activeZ && cz && !activeZ.has(cz)) return false;
      return true;
    });
    if (!pool.length) {
      return { name: isolated ? '匿名风声' : '匿名线人', rawName: '', role: isolated ? '市井风声' : '匿名来源', anon: true };
    }

    const sameZone = targetZ ? pool.filter(n => zones[n] === targetZ) : [];
    const candidates = sameZone.length ? sameZone : pool.filter(n => present[n] || bonds[n]);
    if (!candidates.length) {
      return { name: isolated ? '匿名风声' : '匿名线人', rawName: '', role: isolated ? '市井风声' : '匿名来源', anon: true };
    }

    const scored = candidates.map(n => {
      const info = Array.isArray(roster[n]) ? roster[n].join(' ') : String(roster[n] || '');
      const isNamedRep = !isolated && WS_REPORTERS.includes(n);
      const isInfoRep = !isolated && /记者|报社|情报|八卦|狗仔|黑客|主播|新闻/.test(info);
      const fav = Number((bonds[n] && bonds[n].好感度) || 0);
      const isPres = !!present[n];
      let score = fav;
      if (isNamedRep) score += 1000;
      else if (isInfoRep) score += 600;
      if (isPres) score += 50;
      const role = isNamedRep || isInfoRep ? '同区记者/情报源' : (fav > 0 ? '熟人来信' : '同区联络人');
      return { name: n, score, role };
    });
    scored.sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
    const top = scored[0];
    if (!top) return null;
    if (!isKnownSender(top.name, sd)) {
      return { name: isolated ? '匿名来信' : '匿名线人', rawName: top.name, role: isolated ? '匿名风声' : '匿名来信', anon: true };
    }
    return top;
  }

  let _piercedMandatoryCount = 0;

  function syncWorldSimAlerts(sd, locObj) {
    const loc = locObj || loadLocal();
    if (!loc.seenNewsAlerts || typeof loc.seenNewsAlerts !== 'object') loc.seenNewsAlerts = {};
    if (!loc.seenMandatoryNodes || typeof loc.seenMandatoryNodes !== 'object') loc.seenMandatoryNodes = {};
    if (!Array.isArray(loc.wsTipoffs)) loc.wsTipoffs = [];
    if (!loc.wsTipoffSeen || typeof loc.wsTipoffSeen !== 'object') loc.wsTipoffSeen = {};

    const escalated = collectWorldEvents(sd).filter(ev => ev.sev > 0);
    let dirty = false;
    let unseenNews = 0;
    let mandatoryAlerts = 0;

    // 同步 世界.日历节点 必发临近警报（穿透被关闭的 news 应用）
    const wNodes = (sd && sd.世界 && Array.isArray(sd.世界.日历节点)) ? sd.世界.日历节点 : [];
    const curDateStr = String((sd && sd.世界 && (sd.世界.纪年日期 || sd.世界.日期)) || '').trim();
    const calCfg = (sd && sd.世界 && ((typeof sd.世界.历法配置 === 'object' && sd.世界.历法配置) || (typeof sd.世界.历法 === 'object' && sd.世界.历法))) || null;
    wNodes.forEach((nd, idx) => {
      if (!nd || typeof nd !== 'object') return;
      const mandatory = Boolean(nd.必发);
      const st = String(nd.状态 || '').trim();
      const att = String(nd.玩家态度 || '').trim();
      if (!mandatory || st === '已落幕' || /^(已处理|婉拒|旁观|已委托)$/.test(att)) return;
      const nid = String(nd.id || nd.公开名目 || nd.标题 || ('node_' + idx)).trim();
      const title = sanitizePhoneText(String(nd.公开名目 || nd.标题 || '').trim());
      if (!title) return;
      const targetDay = String(nd.延期至 || nd.目标日 || nd.日期 || '').trim();
      let delta = null;
      try {
        if (targetDay && curDateStr && P.ChordCalendarCore && typeof P.ChordCalendarCore.diffCalDays === 'function') {
          delta = P.ChordCalendarCore.diffCalDays(targetDay, curDateStr, calCfg, '');
        }
      } catch (e) {}
      const inUrgent = st === '预警中' || st === '当日触发' || st === '临险顺延' || (delta !== null && delta >= -1 && delta <= 3);
      if (!inUrgent) return;
      const dTag = delta === 0 ? '今日' : (delta === 1 ? '明日' : (delta !== null && delta > 1 ? ('T-' + delta + '日') : (targetDay || st || '临近')));
      if (loc.seenMandatoryNodes[nid] !== dTag) mandatoryAlerts += 1;
      const nodeKey = 'calnode_' + nid;
      if (!loc.wsTipoffSeen[nodeKey]) {
        const rawSponsor = String(nd.发起方角色 || '').trim();
        const peer = rawSponsor ? (isKnownSender(rawSponsor, sd) ? rawSponsor : '匿名来信') : '日程急报';
        const memId = String(nd.memId || makeCalMemId('node', nid)).trim();
        const teaser = sanitizePhoneText(String(nd.预告 || nd.公开预告 || '').trim());
        loc.wsTipoffs.unshift({
          id: `ws_nd_${nid}`,
          evKey: String(nd.关联事件 || '').trim(),
          nodeId: nid,
          memId,
          mandatory: true,
          stage: dTag,
          district: String(nd.大区 || (sd && sd.世界 && sd.世界.当前大区) || '').trim(),
          peer,
          role: '必发日程预警',
          masked: false,
          title,
          text: `【必发日程·${dTag}】「${title}」即将到来。${teaser || '可选择赴约、延后、旁观或婉拒。'}`,
          replyPrompt: `关于临近的「${title}」，我决定前往赴约看看情况。`,
          time: nowTimeLabel(),
          read: false,
        });
        if (loc.wsTipoffs.length > 18) loc.wsTipoffs.length = 18;
        loc.wsTipoffSeen[nodeKey] = { stage: dTag, peer };
        dirty = true;
      }
    });

    escalated.forEach(ev => {
      if (loc.seenNewsAlerts[ev.key] !== ev.stage) unseenNews++;
      if (!loc.wsTipoffSeen[ev.key]) {
        const picked = pickTipoffSender(sd, ev.district);
        if (picked && picked.name) {
          const peer = picked.name;
          const displayTitle = ev.safeTitle || ev.key;
          const tipText = ev.masked
            ? `刚听到风声，${ev.district}那边突然闹出不小动静（${ev.stage}），现场气氛很不对劲，你要不要顺路看看？`
            : `紧急线报！「${displayTitle}」在${ev.district}已进入【${ev.stage}】阶段，风向绷得很紧，要不要马上切入？`;
          const replyPrompt = ev.masked
            ? `收到「${peer}」发来的${ev.district}异常风声线报，我回复道：谢了，我这就过去摸摸情况。`
            : `收到「${peer}」关于「${displayTitle}」（${ev.district}·${ev.stage}）的来信，我回复道：收到，我马上赶去现场看看。`;
          let h = 2166136261;
          for (let i = 0; i < ev.key.length; i++) { h ^= ev.key.charCodeAt(i); h = Math.imul(h, 16777619); }
          loc.wsTipoffs.unshift({
            id: `ws_${(h >>> 0).toString(16)}`,
            evKey: ev.key,
            memId: ev.memId || makeCalMemId('ev', ev.key),
            stage: ev.stage,
            district: ev.district,
            peer,
            role: picked.role,
            masked: ev.masked,
            title: ev.masked ? `${ev.district}异常风声` : displayTitle,
            text: tipText,
            replyPrompt,
            time: nowTimeLabel(),
            read: false,
          });
          if (loc.wsTipoffs.length > 18) loc.wsTipoffs.length = 18;
          loc.wsTipoffSeen[ev.key] = { stage: ev.stage, peer };
          dirty = true;
        }
      }
    });

    if (dirty) saveLocal(loc);
    _piercedMandatoryCount = !isAppEnabled('news') ? mandatoryAlerts : 0;
    badges.news = isAppEnabled('news') ? Math.max(Number(badges.news) || 0, unseenNews + mandatoryAlerts) : 0;
    return { loc, escalated, unseenNews, mandatoryAlerts };
  }

  function markNewsAlertsSeen(sdObj, locObj) {
    const sd = sdObj || readStatData();
    const loc = locObj || loadLocal();
    if (!loc.seenNewsAlerts || typeof loc.seenNewsAlerts !== 'object') loc.seenNewsAlerts = {};
    if (!loc.seenMandatoryNodes || typeof loc.seenMandatoryNodes !== 'object') loc.seenMandatoryNodes = {};
    let changed = false;
    collectWorldEvents(sd).filter(ev => ev.sev > 0).forEach(ev => {
      if (loc.seenNewsAlerts[ev.key] !== ev.stage) { loc.seenNewsAlerts[ev.key] = ev.stage; changed = true; }
    });
    const wNodes = (sd && sd.世界 && Array.isArray(sd.世界.日历节点)) ? sd.世界.日历节点 : [];
    const curDateStr = String((sd && sd.世界 && (sd.世界.纪年日期 || sd.世界.日期)) || '').trim();
    const calCfg = (sd && sd.世界 && ((typeof sd.世界.历法配置 === 'object' && sd.世界.历法配置) || (typeof sd.世界.历法 === 'object' && sd.世界.历法))) || null;
    wNodes.forEach((nd, idx) => {
      if (!nd || typeof nd !== 'object' || !nd.必发) return;
      const st = String(nd.状态 || '').trim();
      const att = String(nd.玩家态度 || '').trim();
      if (st === '已落幕' || /^(已处理|婉拒|旁观|已委托)$/.test(att)) return;
      const nid = String(nd.id || nd.公开名目 || nd.标题 || ('node_' + idx)).trim();
      const targetDay = String(nd.延期至 || nd.目标日 || nd.日期 || '').trim();
      let delta = null;
      try {
        if (targetDay && curDateStr && P.ChordCalendarCore && typeof P.ChordCalendarCore.diffCalDays === 'function') {
          delta = P.ChordCalendarCore.diffCalDays(targetDay, curDateStr, calCfg, '');
        }
      } catch (e) {}
      const inUrgent = st === '预警中' || st === '当日触发' || st === '临险顺延' || (delta !== null && delta >= -1 && delta <= 3);
      if (!inUrgent) return;
      const dTag = delta === 0 ? '今日' : (delta === 1 ? '明日' : (delta !== null && delta > 1 ? ('T-' + delta + '日') : (targetDay || st || '临近')));
      if (loc.seenMandatoryNodes[nid] !== dTag) { loc.seenMandatoryNodes[nid] = dTag; changed = true; }
    });
    if (changed) saveLocal(loc);
    badges.news = 0;
    _piercedMandatoryCount = 0;
  }

  // ---------- 开放插件总线 P.ChordPhone ----------
  const apps = [];
  const badges = Object.create(null);
  const ui = {
    open: false,
    settingsOpen: false,
    moreOpen: false,
    guideOpen: null,
    apiDetailsOpen: false,
    appsDetailsOpen: false,
    promptDetailsOpen: false,
    promptTab: 'moments',
    promptSavedMsg: '',
    appId: 'chat',
    chatPeer: '',
    chatNewOpen: false,
    stickerOpen: false,
    stickerChar: '',
    pendingSticker: null,
    chatDraft: '',
    giftOpen: false,
    giftTab: 'gift',
    call: null,
    subThinking: false,
    dmWait: null,
    subError: null,
    apiBusy: false,
    apiStatus: null,
    galQ: '',
    galShowAll: false,
    galChar: '',
    nearbyQ: '',
    nearbyOnlyLocal: false,
    nearbyTarget: '',
    nearbyBusy: false,
    nearbyFeedBusy: false,
    nearbyResult: null,
    nearbyErr: null,
    newsBusy: false,
    newsErr: null,
    bottleMode: 'throw',
    bottleBusy: false,
    bottleErr: null,
    forumBoard: '全部',
    forumPostIdx: -1,
    forumPostKey: '',
    forumNewOpen: false,
    momentNewOpen: false,
    momentReplyTo: null,
    momentCmtBusyKey: '',
    editingPostKey: '',
    editingPostKind: '',
    hotAddOpen: false,
    boardAddOpen: false,
    momentsBusy: false,
    forumBusy: false,
    feedErr: null,
    contactQ: '',
  };

  let _clearBadgesOptimisticUntil = 0;

  function ensureClearWatermark(loc) {
    if (!loc.clearWatermark || typeof loc.clearWatermark !== 'object') {
      loc.clearWatermark = { dm: {}, inviteCount: 0, ts: 0 };
    }
    if (!loc.clearWatermark.dm || typeof loc.clearWatermark.dm !== 'object') {
      loc.clearWatermark.dm = {};
    }
    return loc.clearWatermark;
  }

  const STORY_READ_KEYS_CAP = 160;

  function getStoryMsgReadKey(m) {
    if (!m || typeof m !== 'object') return '';
    const fl = Number.isFinite(Number(m.floorIdx)) ? Number(m.floorIdx) : -1;
    const sw = (m.swipeId != null && m.swipeId !== '') ? String(m.swipeId) : '0';
    const sq = Number.isFinite(Number(m.seq)) ? Number(m.seq) : 0;
    const hs = m.hash
      ? String(m.hash)
      : hashStoryDmStr(String(m.peer || '') + '|' + String(m.发送者 || '') + '|' + String(m.内容 || '').replace(/\s+/g, ''));
    return `${fl}:${sw}:${sq}:${hs}`;
  }

  function markStoryPeerRead(loc, peer, storyArr) {
    if (!loc || !peer) return false;
    if (!loc.storyReadCounts || typeof loc.storyReadCounts !== 'object') loc.storyReadCounts = {};
    if (!loc.storyReadKeys || typeof loc.storyReadKeys !== 'object') loc.storyReadKeys = {};
    const arr = Array.isArray(storyArr) ? storyArr : [];
    const curFloor = getMainChatRawUnfiltered().length;
    const rawPrevKeys = Array.isArray(loc.storyReadKeys[peer]) ? loc.storyReadKeys[peer] : [];
    const prevKeys = curFloor > 0
      ? rawPrevKeys.filter(k => {
        const mFl = String(k || '').match(/^(-?\d+):/);
        if (!mFl) return false;
        const fl = Number(mFl[1]);
        return Number.isFinite(fl) && fl >= 0 && fl < curFloor;
      })
      : rawPrevKeys.slice();
    let dirty = prevKeys.length !== rawPrevKeys.length;
    if (!arr.length && !prevKeys.length) {
      if (loc.storyReadKeys[peer] !== undefined) { delete loc.storyReadKeys[peer]; dirty = true; }
      if (loc.storyReadCounts[peer] !== undefined) { delete loc.storyReadCounts[peer]; dirty = true; }
      return dirty;
    }
    const keySet = new Set(prevKeys);
    const merged = prevKeys.slice();
    for (let i = 0; i < arr.length; i++) {
      const k = getStoryMsgReadKey(arr[i]);
      if (k && !keySet.has(k)) {
        keySet.add(k);
        merged.push(k);
        dirty = true;
      }
    }
    const capped = merged.length > STORY_READ_KEYS_CAP ? merged.slice(-STORY_READ_KEYS_CAP) : merged;
    if (capped.length) {
      if (dirty || !Array.isArray(loc.storyReadKeys[peer]) || capped.length !== rawPrevKeys.length) {
        loc.storyReadKeys[peer] = capped;
        dirty = true;
      }
    } else if (loc.storyReadKeys[peer] !== undefined) {
      delete loc.storyReadKeys[peer];
      dirty = true;
    }
    if (arr.length !== Number(loc.storyReadCounts[peer] || 0)) {
      loc.storyReadCounts[peer] = arr.length;
      dirty = true;
    }
    return dirty;
  }

  function getPeerStoryUnreadCount(peer, mvuArr, locObj, sdObj) {
    if (Date.now() < _clearBadgesOptimisticUntil) return 0;
    const tg = loadToggles();
    if (tg && tg.syncStoryDmToPhone === false) return 0;
    const loc = locObj || loadLocal();
    const storyArr = (loc && loc.storyDmMirror && Array.isArray(loc.storyDmMirror[peer])) ? loc.storyDmMirror[peer] : [];
    if (!storyArr.length) return 0;
    const hasKeyStore = Boolean(loc && loc.storyReadKeys && Array.isArray(loc.storyReadKeys[peer]) && loc.storyReadKeys[peer].length > 0);
    const readKeySet = hasKeyStore ? new Set(loc.storyReadKeys[peer]) : null;
    let startIdx = 0;
    if (!hasKeyStore) {
      const rawSeen = Math.max(0, Number((loc && loc.storyReadCounts && loc.storyReadCounts[peer]) || 0));
      const effSeen = Math.min(rawSeen, storyArr.length);
      if (effSeen >= storyArr.length) return 0;
      startIdx = effSeen;
    }
    const sd = sdObj || readStatData() || {};
    const heroName = String((sd.主角 && sd.主角.姓名) || '').trim();
    const normBody = c => String(c || '').replace(/[\s\u3000]+/g, '').trim();
    const mvuBodySet = new Set();
    (Array.isArray(mvuArr) ? mvuArr : []).forEach(m => {
      if (m && typeof m === 'object' && m.内容) mvuBodySet.add(normBody(m.内容));
    });
    let cnt = 0;
    for (let i = startIdx; i < storyArr.length; i++) {
      const m = storyArr[i];
      if (!m || typeof m !== 'object') continue;
      if (readKeySet && readKeySet.has(getStoryMsgReadKey(m))) continue;
      const sender = String(m.发送者 || '').trim();
      if (sender === '主角' || sender === '我' || (heroName && sender === heroName)) continue;
      const bodyKey = normBody(m.内容);
      if (bodyKey && mvuBodySet.has(bodyKey)) continue;
      cnt += 1;
    }
    return cnt;
  }

  function getStoryDmUnread(sdObj, locObj) {
    if (Date.now() < _clearBadgesOptimisticUntil) return 0;
    const tg = loadToggles();
    if (tg && tg.syncStoryDmToPhone === false) return 0;
    const sd = sdObj || readStatData() || {};
    const loc = locObj || loadLocal();
    const dm = (sd && sd.终端 && sd.终端.私信 && typeof sd.终端.私信 === 'object') ? sd.终端.私信 : {};
    const storyMap = (loc && loc.storyDmMirror && typeof loc.storyDmMirror === 'object') ? loc.storyDmMirror : {};
    let total = 0;
    Object.keys(storyMap).forEach(peer => {
      total += getPeerStoryUnreadCount(peer, dm[peer], loc, sd);
    });
    return total;
  }

  function getPeerUnreadCount(peer, mvuArr, locObj, sdObj) {
    if (Date.now() < _clearBadgesOptimisticUntil) return 0;
    const loc = locObj || loadLocal();
    const sd = sdObj || readStatData() || {};
    const heroName = String((sd.主角 && sd.主角.姓名) || '').trim();
    const isHeroSender = m => {
      if (!m || typeof m !== 'object') return false;
      if (m.from === 'me') return true;
      const s = String(m.发送者 || '').trim();
      return s === '主角' || s === '我' || (heroName && s === heroName);
    };
    const arr = Array.isArray(mvuArr) ? mvuArr : [];
    const wmObj = (loc && loc.clearWatermark && loc.clearWatermark.dm && typeof loc.clearWatermark.dm === 'object') ? loc.clearWatermark.dm : {};
    const rawWm = Math.max(0, Number(wmObj[peer] || 0));
    const effWm = rawWm > 0 ? Math.min(rawWm, arr.length) : 0;
    const hasReadFlag = arr.some(m => m && typeof m === 'object' && typeof m.已读 === 'boolean');
    let mvuUnread = 0;
    if (hasReadFlag) {
      for (let i = effWm; i < arr.length; i++) {
        const m = arr[i];
        if (m && m.已读 === false && !isHeroSender(m)) mvuUnread += 1;
      }
    } else {
      const seen = Math.min(arr.length, Math.max(Number((loc && loc.readCounts && loc.readCounts[peer]) || 0), effWm));
      for (let i = seen; i < arr.length; i++) {
        const m = arr[i];
        if (m && typeof m === 'object' && !isHeroSender(m)) mvuUnread += 1;
      }
    }
    return mvuUnread + getPeerStoryUnreadCount(peer, arr, loc, sd);
  }

  function getDmUnread(sdObj, locObj) {
    if (Date.now() < _clearBadgesOptimisticUntil) return 0;
    const sd = sdObj || readStatData() || {};
    let total = 0;
    const loc = locObj || loadLocal();
    const dm = (sd && sd.终端 && sd.终端.私信 && typeof sd.终端.私信 === 'object') ? sd.终端.私信 : {};
    const storyMap = (loadToggles().syncStoryDmToPhone !== false && loc && loc.storyDmMirror && typeof loc.storyDmMirror === 'object') ? loc.storyDmMirror : {};
    const peerKeys = new Set(Object.keys(dm).concat(Object.keys(storyMap)));
    peerKeys.forEach(peer => {
      total += getPeerUnreadCount(peer, dm[peer], loc, sd);
    });
    const invites = (sd && sd.终端 && Array.isArray(sd.终端.待处理邀约)) ? sd.终端.待处理邀约 : [];
    const rawInvWm = Math.max(0, Number((loc && loc.clearWatermark && loc.clearWatermark.inviteCount) || 0));
    const effInvWm = rawInvWm > 0 ? Math.min(rawInvWm, invites.length) : 0;
    for (let i = effInvWm; i < invites.length; i++) {
      const inv = invites[i];
      if (!inv || typeof inv !== 'object') continue;
      const st = String(inv.状态 || '待处理').trim();
      if ((!st || st === '待处理') && inv.已读 !== true) total += 1;
    }
    if (Array.isArray(loc.wsTipoffs)) {
      const seenMap = (loc.wsTipoffSeen && typeof loc.wsTipoffSeen === 'object') ? loc.wsTipoffSeen : {};
      loc.wsTipoffs.forEach(t => {
        if (!t || t.read || t.dismissed) return;
        const seenKey = t.nodeId ? ('calnode_' + t.nodeId) : (t.evKey || '');
        if (seenKey && seenMap[seenKey] && seenMap[seenKey].peer === '已读归档') return;
        total += 1;
      });
    }
    return total;
  }

  function getUnreadTotal(sdObj) {
    const sd = sdObj || readStatData() || {};
    const loc = loadLocal();
    let total = isAppEnabled('chat') ? Math.max(getDmUnread(sd, loc), Math.max(0, Number(badges.chat) || 0)) : 0;
    Object.keys(badges).forEach(k => {
      if (k === 'chat') return;
      if (isAppEnabled(k)) total += Math.max(0, Number(badges[k]) || 0);
    });
    if (!isAppEnabled('news') && _piercedMandatoryCount > 0 && !isAppEnabled('chat')) {
      total += _piercedMandatoryCount;
    }
    return total;
  }

  function clearAllUnreadBadges() {
    _clearBadgesOptimisticUntil = Date.now() + 2500;
    const sd = readStatData();
    const loc = loadLocal();
    if (!loc.readCounts || typeof loc.readCounts !== 'object') loc.readCounts = {};
    if (!loc.seenNewsAlerts || typeof loc.seenNewsAlerts !== 'object') loc.seenNewsAlerts = {};
    if (!loc.seenMandatoryNodes || typeof loc.seenMandatoryNodes !== 'object') loc.seenMandatoryNodes = {};
    if (!loc.wsTipoffSeen || typeof loc.wsTipoffSeen !== 'object') loc.wsTipoffSeen = {};
    const wm = ensureClearWatermark(loc);
    wm.dm = {};
    wm.ts = Date.now();

    // 1) 写回 MVU：仅清除 已读:false 红点，绝不改动 待处理邀约 的 状态（合并为下方单次事件派发）
    writeLatestStat(d => {
      let touched = false;
      if (d && d.终端 && d.终端.私信 && typeof d.终端.私信 === 'object') {
        Object.keys(d.终端.私信).forEach(peer => {
          const arr = Array.isArray(d.终端.私信[peer]) ? d.终端.私信[peer] : [];
          arr.forEach(m => {
            if (m && typeof m === 'object' && m.已读 === false) {
              m.已读 = true;
              touched = true;
            }
          });
        });
      }
      if (d && d.终端 && Array.isArray(d.终端.待处理邀约)) {
        d.终端.待处理邀约.forEach(inv => {
          if (inv && typeof inv === 'object' && inv.已读 !== true) {
            inv.已读 = true;
            touched = true;
          }
        });
      }
      return touched;
    }, { silentEvent: true });

    // 2) 清空本地私信计数、storyReadKeys/storyReadCounts、双写 clearWatermark 与 wsTipoffSeen 全键，防 2.5s 期满与跨刷新回弹
    if (!loc.storyReadCounts || typeof loc.storyReadCounts !== 'object') loc.storyReadCounts = {};
    if (!loc.storyReadKeys || typeof loc.storyReadKeys !== 'object') loc.storyReadKeys = {};
    const dm = (sd && sd.终端 && sd.终端.私信 && typeof sd.终端.私信 === 'object') ? sd.终端.私信 : {};
    Object.keys(dm).forEach(peer => {
      const arr = Array.isArray(dm[peer]) ? dm[peer] : [];
      loc.readCounts[peer] = arr.length;
      wm.dm[peer] = arr.length;
    });
    const storyMirrorMap = (loc.storyDmMirror && typeof loc.storyDmMirror === 'object') ? loc.storyDmMirror : {};
    Object.keys(storyMirrorMap).forEach(peer => {
      markStoryPeerRead(loc, peer, storyMirrorMap[peer]);
    });
    const invites = (sd && sd.终端 && Array.isArray(sd.终端.待处理邀约)) ? sd.终端.待处理邀约 : [];
    wm.inviteCount = invites.length;
    if (Array.isArray(loc.wsTipoffs)) {
      loc.wsTipoffs.forEach(t => { if (t && typeof t === 'object') t.read = true; });
    }
    collectWorldEvents(sd).filter(ev => ev.sev > 0).forEach(ev => {
      loc.seenNewsAlerts[ev.key] = ev.stage;
      if (!loc.wsTipoffSeen[ev.key]) {
        loc.wsTipoffSeen[ev.key] = { stage: ev.stage, peer: '已读归档' };
      }
    });
    const wNodes = (sd && sd.世界 && Array.isArray(sd.世界.日历节点)) ? sd.世界.日历节点 : [];
    const curDateStr = String((sd && sd.世界 && (sd.世界.纪年日期 || sd.世界.日期)) || '').trim();
    const calCfg = (sd && sd.世界 && ((typeof sd.世界.历法配置 === 'object' && sd.世界.历法配置) || (typeof sd.世界.历法 === 'object' && sd.世界.历法))) || null;
    wNodes.forEach((nd, idx) => {
      if (!nd || typeof nd !== 'object' || !nd.必发) return;
      const nid = String(nd.id || nd.公开名目 || nd.标题 || ('node_' + idx)).trim();
      const targetDay = String(nd.延期至 || nd.目标日 || nd.日期 || '').trim();
      let delta = null;
      try {
        if (targetDay && curDateStr && P.ChordCalendarCore && typeof P.ChordCalendarCore.diffCalDays === 'function') {
          delta = P.ChordCalendarCore.diffCalDays(targetDay, curDateStr, calCfg, '');
        }
      } catch (e) {}
      const st = String(nd.状态 || '').trim();
      const dTag = delta === 0 ? '今日' : (delta === 1 ? '明日' : (delta !== null && delta > 1 ? ('T-' + delta + '日') : (targetDay || st || '临近')));
      loc.seenMandatoryNodes[nid] = dTag;
      const nodeKey = 'calnode_' + nid;
      if (!loc.wsTipoffSeen[nodeKey]) {
        loc.wsTipoffSeen[nodeKey] = { stage: dTag, peer: '已读归档' };
      }
    });
    saveLocal(loc);

    // 3) 归零内存角标并单次刷新悬浮球、小手机与楼层状态栏
    Object.keys(badges).forEach(k => { badges[k] = 0; });
    _piercedMandatoryCount = 0;
    _lastFabSig = '';
    _lastWorldAlertAt = Date.now();
    invalidateStatCache();
    updateFabBadge({ skipWorldSync: true });
    if (ui.open) render();
    try { P.dispatchEvent(new CustomEvent('nj:refresh')); } catch (e) {}
    try { P.dispatchEvent(new CustomEvent('nj:stat-updated', { detail: { source: 'phone_clear_badges', silent: true } })); } catch (e) {}
    try { if (P.toastr && typeof P.toastr.info === 'function') P.toastr.info('已清除全部未读红点'); } catch (e) {}
  }

  function getRosterNames(sd) {
    const set = new Set();
    const isolated = isWorldIsolated(sd);
    const activeZ = getProfileActiveZoneKeys();
    const zones = (P.__njCharZone && typeof P.__njCharZone === 'object') ? P.__njCharZone : {};
    if (sd && sd.在场角色 && typeof sd.在场角色 === 'object') Object.keys(sd.在场角色).forEach(k => set.add(k));
    if (sd && sd.羁绊 && typeof sd.羁绊 === 'object') Object.keys(sd.羁绊).forEach(k => set.add(k));
    if (!isolated && P.__njRoster && typeof P.__njRoster === 'object') {
      Object.keys(P.__njRoster).forEach(k => {
        if (!activeZ || !zones[k] || activeZ.has(zones[k])) set.add(k);
      });
    }
    set.delete('主角');
    return Array.from(set);
  }

  // ---------- 全活态模块自动刷新引擎与本地速报兜底 ----------
  const LIVE_FEED_APPS = ['moments', 'forum', 'news', 'nearby', 'bottle'];
  const _feedLocks = { moments: false, forum: false, news: false, nearby: false, bottle: false };
  const _pendingTimers = new Set();
  const _boundHostEvents = [];
  let _lastDirectedBattleSig = '';
  let _feedPollTimer = 0;
  let _pendingFeedRender = false;
  let _lastRenderViewKey = '';

  function scheduleManagedTimeout(fn, delayMs) {
    if (_phoneCleaned) return 0;
    const id = setTimeout(() => {
      _pendingTimers.delete(id);
      if (_phoneCleaned) return;
      try { fn(); } catch (e) {}
    }, delayMs);
    _pendingTimers.add(id);
    return id;
  }

  function clearManagedTimers() {
    _pendingTimers.forEach(id => { try { clearTimeout(id); } catch (e) {} });
    _pendingTimers.clear();
  }

  function getFeedCooldownMs() {
    const tg = loadToggles();
    const sec = Number(tg && tg.feedAuto && tg.feedAuto.cooldownSec);
    return ([30, 60, 90, 180].includes(sec) ? sec : 90) * 1000;
  }

  function getFeedFloorStep() {
    const tg = loadToggles();
    const step = Number(tg && tg.feedAuto && tg.feedAuto.floorStep);
    return [1, 2, 3, 5, 10].includes(step) ? step : 2;
  }

  function getCurrentFloorCount() {
    try {
      const st = P && P.SillyTavern;
      if (st && typeof st.getContext === 'function') {
        const ctx = st.getContext();
        if (ctx && Array.isArray(ctx.chat)) return ctx.chat.length;
      }
    } catch (e) {}
    try {
      if (typeof P.getChatMessages === 'function') {
        const list = P.getChatMessages(-1);
        if (Array.isArray(list) && list.length) {
          const last = list[list.length - 1];
          if (last && typeof last.message_id === 'number') return last.message_id + 1;
          return list.length;
        }
      }
    } catch (e) {}
    return 0;
  }

  function formatFeedAgo(ts) {
    const t = Number(ts) || 0;
    if (!t) return '尚未刷新';
    const diffSec = Math.max(0, Math.floor((Date.now() - t) / 1000));
    if (diffSec < 60) return '刚刚刷新';
    if (diffSec < 3600) return `${Math.floor(diffSec / 60)}分钟前刷新`;
    return `${Math.floor(diffSec / 3600)}小时前刷新`;
  }

  function isModuleBusy(kind) {
    if (kind === 'moments') return !!ui.momentsBusy;
    if (kind === 'forum') return !!ui.forumBusy;
    if (kind === 'news') return !!ui.newsBusy;
    if (kind === 'nearby') return !!ui.nearbyFeedBusy;
    if (kind === 'bottle') return !!ui.bottleBusy;
    return false;
  }

  function renderFeedStatusBar(kind, locObj) {
    const loc = locObj || loadLocal();
    const tg = loadToggles();
    const fa = (tg && tg.feedAuto) ? tg.feedAuto : DEF_FEED_AUTO;
    const autoOn = !!(fa.enabled && fa[kind]);
    let modeText = '手动模式';
    if (autoOn) {
      if (fa.onFloor) modeText = `每${fa.floorStep || 2}楼自动刷`;
      else if (fa.onOpen) modeText = '切入自动刷';
      else if (Number(fa.pollMin) > 0) modeText = `每${fa.pollMin}分轮询`;
    }
    const lastTs = Number((loc.lastFeedAt && loc.lastFeedAt[kind]) || 0);
    const agoText = formatFeedAgo(lastTs);
    const subReady = isSubApiReady();
    const isLocalMode = !subReady || (loc.lastFeedMode && loc.lastFeedMode[kind] === 'local');
    const busy = isModuleBusy(kind);
    const tagText = isLocalMode ? 'LOCAL / 本地速报' : (autoOn ? 'LIVE / 自动' : 'LIVE / 手动');
    return `<div class="njp-feed-bar">
      <div class="njp-feed-bar-meta">
        <span class="njp-feed-tag${isLocalMode ? ' is-local' : ''}">${tagText}</span>
        <strong>${esc(modeText)}</strong>
        <span>· ${esc(agoText)}</span>
      </div>
      <span class="njp-feed-bar-acts">
        ${!subReady ? '<button type="button" class="njp-btn sm njp-api-mini-btn" data-njp="settings-toggle" title="配置独立副 API 可自动刷出同伴内容">⚙ 配副API</button>' : ''}
        <button type="button" class="njp-btn sm" data-njp="feed-refresh" data-kind="${esc(kind)}"${busy ? ' disabled' : ''}>${busy ? '刷新中…' : '✨ 刷新'}</button>
      </span>
    </div>`;
  }

  function isPhoneInputFocused() {
    try {
      const ae = doc.activeElement;
      const sh = doc.getElementById(SHELL_ID);
      if (!ae || !sh || !sh.contains || !sh.contains(ae)) return false;
      if (ae.isContentEditable) return true;
      const tag = String(ae.tagName || '').toUpperCase();
      return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
    } catch (e) { return false; }
  }

  function isPhoneEditProtected() {
    return isPhoneInputFocused() || Boolean(ui.editingPostKey);
  }

  function getForumPostKey(p, idx) {
    if (!p || typeof p !== 'object') return 'idx::' + String(idx);
    const t = String(p.标题 || '').trim();
    const a = String(p.楼主 || '').trim();
    const b = String(p.版块 || '全区').trim();
    return (t || a) ? `${b}::${t}::${a}` : ('idx::' + String(idx));
  }

  function getFloorSignature(sd) {
    let msgSig = '';
    try {
      if (typeof P.getChatMessages === 'function') {
        const list = P.getChatMessages(-1);
        if (Array.isArray(list) && list.length) {
          const last = list[list.length - 1];
          msgSig = `${last && last.message_id != null ? last.message_id : list.length}:${String((last && last.message) || '').length}`;
        }
      }
    } catch (e) {}
    const w = (sd && sd.世界 && typeof sd.世界 === 'object') ? sd.世界 : {};
    const t = (sd && sd.终端 && typeof sd.终端 === 'object') ? sd.终端 : {};
    const mLen = Array.isArray(t.动态) ? t.动态.length : 0;
    const fLen = Array.isArray(t.论坛) ? t.论坛.length : 0;
    return `${msgSig}|${w.纪年日期 || ''}|${w.时间段 || ''}|${w.当前大区 || ''}|${mLen}|${fLen}`;
  }

  const SEEN_FEED_HASH_CAP = 150;
  let _rosterRotateOffset = 0;

  function fnv1aBase36(str) {
    const s = String(str || '');
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(36);
  }

  function normalizeFeedText(raw, curReg, curTime) {
    let s = String(raw || '').toLowerCase();
    if (curReg) {
      const regEsc = String(curReg).toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      s = s.replace(new RegExp(regEsc, 'g'), '');
    }
    if (curTime) {
      const tmEsc = String(curTime).toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      s = s.replace(new RegExp(tmEsc, 'g'), '');
    }
    return s
      .replace(/^[^：:\n]{1,14}[：:]/, '')
      .replace(/【[^】]{1,12}】/g, '')
      .replace(/[\s\u3000.,，。！？!?:：;；、'"“”‘’()（）\[\]~～…·・#\-_—]+/g, '')
      .trim();
  }

  function feedJaccardSim(normA, normB) {
    if (!normA || !normB) return 0;
    if (normA === normB) return 1;
    if (normA.length < 2 || normB.length < 2) return 0;
    const setA = new Set();
    for (let i = 0; i < normA.length - 1; i++) setA.add(normA.slice(i, i + 2));
    const setB = new Set();
    for (let i = 0; i < normB.length - 1; i++) setB.add(normB.slice(i, i + 2));
    let inter = 0;
    setA.forEach(g => { if (setB.has(g)) inter++; });
    const union = setA.size + setB.size - inter;
    return union > 0 ? (inter / union) : 0;
  }

  function isFeedTextSimDup(normNew, normOld) {
    if (!normNew || !normOld) return false;
    if (normNew === normOld) return true;
    const minLen = Math.min(normNew.length, normOld.length);
    if (minLen < 12) return false;
    const threshold = minLen <= 28 ? 0.62 : 0.50;
    return feedJaccardSim(normNew, normOld) >= threshold;
  }

  function recordSeenFeedHash(loc, key) {
    if (!loc || !key) return;
    if (!Array.isArray(loc.seenFeedHashes)) loc.seenFeedHashes = [];
    if (loc.seenFeedHashes.indexOf(key) < 0) {
      loc.seenFeedHashes.push(key);
      if (loc.seenFeedHashes.length > SEEN_FEED_HASH_CAP) {
        loc.seenFeedHashes = loc.seenFeedHashes.slice(-SEEN_FEED_HASH_CAP);
      }
    }
  }

  function computeFeedItemHash(kind, titleText, bodyText, curReg, curTime, tplId) {
    const pfx = kind === 'forum' ? 'f:' : (kind === 'news' ? 'n:' : 'm:');
    if (tplId) return pfx + 't_' + fnv1aBase36(String(tplId));
    const nt = titleText ? normalizeFeedText(titleText, curReg, curTime) : '';
    const nb = normalizeFeedText(bodyText, curReg, curTime);
    const seed = kind === 'forum' ? (nt + '|' + nb.slice(0, 60)) : (nt ? (nt + '|' + nb.slice(0, 60)) : nb.slice(0, 80));
    return pfx + fnv1aBase36(seed);
  }

  function isFeedDuplicate(kind, titleText, bodyText, existing, loc, curReg, curTime, tplId) {
    const seenArr = (loc && Array.isArray(loc.seenFeedHashes)) ? loc.seenFeedHashes : [];
    const hKey = computeFeedItemHash(kind, titleText, bodyText, curReg, curTime, tplId);
    if (seenArr.indexOf(hKey) >= 0) return { dup: true, hashKey: hKey };
    if (tplId && Array.isArray(existing) && existing.some(x => x && x._tplId === tplId)) {
      return { dup: true, hashKey: hKey };
    }
    const normTitle = titleText ? normalizeFeedText(titleText, curReg, curTime) : '';
    const normBody = normalizeFeedText(bodyText, curReg, curTime);
    const list = Array.isArray(existing) ? existing : [];
    for (let i = 0; i < list.length; i++) {
      const it = list[i];
      if (!it || typeof it !== 'object') continue;
      if (kind === 'forum') {
        const oldTitle = normalizeFeedText(it.标题 || '', curReg, curTime);
        const oldBody = normalizeFeedText(it.内容 || '', curReg, curTime);
        if (isFeedTextSimDup(normTitle, oldTitle) || isFeedTextSimDup(normBody, oldBody)) {
          return { dup: true, hashKey: hKey };
        }
      } else if (kind === 'news') {
        const oldTitle = normalizeFeedText(it.title || '', curReg, curTime);
        const oldBody = normalizeFeedText(it.body || '', curReg, curTime);
        if (isFeedTextSimDup(normTitle, oldTitle) || isFeedTextSimDup(normBody, oldBody)) {
          return { dup: true, hashKey: hKey };
        }
      } else {
        const oldBody = normalizeFeedText(it.内容 || '', curReg, curTime);
        if (isFeedTextSimDup(normBody, oldBody)) {
          return { dup: true, hashKey: hKey };
        }
      }
    }
    return { dup: false, hashKey: hKey };
  }

  function computeFeedStateDigest(sd) {
    const curSd = sd || readStatData() || {};
    const fl = getCurrentFloorCount();
    const reg = getSafeRegionName(curSd);
    const tm = String((curSd.世界 && curSd.世界.时间段) || '').trim();
    const evSig = collectWorldEvents(curSd).slice(0, 3)
      .map(e => `${e.dist || ''}:${e.title || ''}:${e.stage || ''}`)
      .join('|');
    return `${fl}|${reg}|${tm}|${evSig}`;
  }

  function rotateRosterSample(names, count) {
    const arr = Array.isArray(names) ? names.filter(Boolean) : [];
    if (arr.length <= count) return arr;
    const offset = (_rosterRotateOffset++ * 3) % arr.length;
    const rotated = arr.slice(offset).concat(arr.slice(0, offset));
    return rotated.slice(0, count);
  }

  function buildLocalFallbackFeeds(kind, sd) {
    const isolated = isWorldIsolated(sd);
    const curReg = getSafeRegionName(sd);
    const curTime = String((sd && sd.世界 && sd.世界.时间段) || '此刻').trim() || '此刻';
    const evs = collectWorldEvents(sd).slice(0, 2);
    const roster = rotateRosterSample(getRosterNames(sd), 6);
    const p1 = roster[0] || getFallbackNpcName(sd, 0);
    const p2 = roster[1] || getFallbackNpcName(sd, 1);
    const p3 = roster[2] || getFallbackNpcName(sd, 2);
    const regKey = fnv1aBase36(curReg);
    if (kind === 'moments') {
      const pool = [];
      if (evs.length) {
        const ev = evs[0];
        pool.push({
          _tplId: `m_ev_${regKey}_${fnv1aBase36(ev.title || '')}`,
          发布者: p1,
          大区: ev.dist || curReg,
          时间: curTime,
          内容: `刚刷到风声：${ev.title || '本地异动'}（${ev.stage || '进行中'}）。${ev.clue ? ev.clue.slice(0, 64) : '街区气氛有点微妙，经过附近记得多留意周边动静。'}`,
          点赞: [p2],
          评论: [`${p2}：我也注意到了，稍后去现场看看。`],
          _local: true,
        });
      }
      pool.push(
        {
          _tplId: `m_drink_${regKey}`,
          发布者: p2,
          大区: curReg,
          时间: curTime,
          内容: `刚路过${curReg}街角新开的饮品摊，招牌特调意外顺口。有人在附近吗，顺便带一杯？`,
          点赞: [p1],
          评论: [],
          _local: true,
        },
        {
          _tplId: `m_street_${regKey}`,
          发布者: p1,
          大区: curReg,
          时间: curTime,
          内容: `${curReg}主街今天比平时热闹不少，临街几家铺子都挂出了新招牌，路过时差点没认出来。`,
          点赞: [p3],
          评论: [`${p3}：我也看到了，晚上估计人会更多。`],
          _local: true,
        },
        {
          _tplId: `m_sky_${regKey}`,
          发布者: p3,
          大区: curReg,
          时间: curTime,
          内容: `忙完手头杂务出来透口气，${curReg}这边的风吹着挺舒服，难得偷闲半小时。`,
          点赞: [p2],
          评论: [],
          _local: true,
        },
        {
          _tplId: `m_ping_${regKey}`,
          发布者: p3,
          大区: curReg,
          时间: curTime,
          内容: isolated
            ? `【本地速报】${curReg}公共通讯正常。配置独立副 API 或推进主剧情即可自动刷出更多同伴实时动态。`
            : `【频段巡检】${curReg}公共信号满格。离线速报已就绪——配置独立副 API 或推进主剧情即可自动刷出更多同伴实时动态。`,
          点赞: [],
          评论: [],
          _local: true,
        }
      );
      return pool;
    }
    const posts = [];
    if (evs.length) {
      const ev = evs[0];
      posts.push({
        _tplId: `f_ev_${regKey}_${fnv1aBase36(ev.title || '')}`,
        版块: ev.dist || curReg,
        标题: `【风向标】${ev.title || curReg + '最新动向'}，有人在现场吗？`,
        楼主: p1,
        热度: 68,
        内容: `${ev.clue || '刚收到周边传来的消息，看起来这事还会继续发酵。'} 目前进度「${ev.stage || '观察中'}」，知情人士来聊聊？`,
        回复: [`${p2}：刚路过那边，确实围了不少人。`, `${p3}：插个眼，等后续前线播报。`],
        _local: true,
      });
    }
    posts.push(
      {
        _tplId: `f_chat_${regKey}`,
        版块: curReg,
        标题: `${curReg}摸鱼闲聊楼：最近街区有什么新鲜事？`,
        楼主: p2,
        热度: 42,
        内容: `最近${curReg}物价和街区热度都在波动，大家手头有什么隐藏好去处或靠谱委托，欢迎在本楼交换情报。`,
        回复: [`${p1}：先占个前排，晚点整理一份本区打卡清单。`],
        _local: true,
      },
      {
        _tplId: `f_food_${regKey}`,
        版块: curReg,
        标题: `${curReg}夜宵与小馆避雷贴，欢迎补充`,
        楼主: p1,
        热度: 51,
        内容: `最近连跑几家巷子里的老店，有几家味道稳得不行，也有两家缩水严重，大伙都常去哪家？`,
        回复: [`${p3}：东口那家热汤面永远的神，就是收摊早。`],
        _local: true,
      },
      {
        _tplId: `f_bounty_${regKey}`,
        版块: curReg,
        标题: `最近${curReg}委托板挂出来的新活有人接吗？`,
        楼主: p3,
        热度: 39,
        内容: `路过公告栏瞅了一眼，报酬看着还行但要求写得有点含糊，有没有接过同类的老哥说下坑不坑。`,
        回复: [`${p2}：建议先打听清楚雇主底细再签。`],
        _local: true,
      },
      {
        _tplId: `f_notice_${regKey}`,
        版块: '全区',
        标题: '【公告】跨区匿名茶水间长期开放中',
        楼主: p3,
        热度: 31,
        内容: '当前展示为本地活态速报。在右上角「⚙ 设置」配置独立副 API 后，新楼层、切入应用或定时轮询会自动刷出各区鲜活热帖（0 消耗主 API）。',
        回复: [],
        _local: true,
      }
    );
    return posts;
  }

  function safeMediaUrl(raw) {
    const s = String(raw || '').trim();
    if (!s || /^data:image\/svg\+xml/i.test(s)) return '';
    if (/^(?:https?:\/\/|\/(?!\/)|data:image\/(?:png|jpe?g|webp|gif|avif|bmp)(?:;[^,]*)?,)/i.test(s)) return s;
    return '';
  }

  function parseTags(raw) {
    const arr = Array.isArray(raw)
      ? raw
      : String(raw || '').split(/[\s,，、#]+/);
    const out = [];
    const seen = new Set();
    arr.forEach(x => {
      const t = String(x || '').replace(/^#+/, '').trim().slice(0, 18);
      if (t && !seen.has(t)) { seen.add(t); out.push(t); }
    });
    return out.slice(0, 6);
  }

  function getMomentPostKey(it, idx) {
    if (!it || typeof it !== 'object') return 'm::idx::' + String(idx);
    if (it._id) return 'm::' + String(it._id);
    return 'm::' + String(it.发布者 || '').trim() + '::' + String(it.内容 || '').trim().slice(0, 28);
  }

  function applyPostOverride(item, ovKey, kind, loc) {
    const ovMap = (loc && loc.postOverrides && typeof loc.postOverrides === 'object') ? loc.postOverrides : {};
    const ov = ovMap[ovKey];
    if (ov && ov.deleted) return null;
    const out = Object.assign({}, item, {
      _ovKey: ovKey,
      _pinned: !!(ov && ov.pinned),
      _hot: !!(ov && ov.hot),
    });
    if (ov) {
      if (typeof ov.text === 'string' && ov.text.trim()) out.内容 = ov.text;
      if (kind === 'forum' && typeof ov.title === 'string' && ov.title.trim()) out.标题 = ov.title;
      if (ov.likes != null && ov.likes !== '' && Number.isFinite(Number(ov.likes))) {
        const n = Math.max(0, Math.round(Number(ov.likes)));
        if (kind === 'forum') out.热度 = n;
        else out._likesOverride = n;
      }
    }
    const ceMap = (loc && loc.crowdExtras && typeof loc.crowdExtras === 'object') ? loc.crowdExtras : {};
    const ce = ceMap[ovKey];
    if (ce && typeof ce === 'object') {
      if (kind === 'moments') {
        if (Array.isArray(ce.likes) && ce.likes.length) {
          const baseLikes = Array.isArray(out.点赞) ? out.点赞.slice() : [];
          ce.likes.forEach(n => { if (n && baseLikes.indexOf(n) < 0) baseLikes.push(n); });
          out.点赞 = baseLikes;
        }
        if (Array.isArray(ce.comments) && ce.comments.length) {
          const baseCmts = Array.isArray(out.评论) ? out.评论.slice() : [];
          ce.comments.forEach(c => { if (c && baseCmts.indexOf(c) < 0) baseCmts.push(c); });
          out.评论 = baseCmts;
        }
      } else if (kind === 'forum') {
        if (Array.isArray(ce.comments) && ce.comments.length) {
          const baseReps = Array.isArray(out.回复) ? out.回复.slice() : [];
          ce.comments.forEach(c => { if (c && baseReps.indexOf(c) < 0) baseReps.push(c); });
          out.回复 = baseReps;
          out.热度 = (Number(out.热度) || 10) + ce.comments.length * 6;
        }
      }
    }
    return out;
  }

  function renderHotTopicsBar(loc) {
    const topics = (loc && Array.isArray(loc.hotTopics)) ? loc.hotTopics : [];
    if (!topics.length && !ui.hotAddOpen) return '';
    const pills = topics.map(t => `<span class="njp-hot-pill">#${esc(t)}<button type="button" class="njp-hot-x" data-njp="hot-topic-del" data-val="${esc(t)}" title="移除热搜">×</button></span>`).join('');
    const addBox = ui.hotAddOpen ? `
      <div style="display:flex;gap:5px;align-items:center">
        <input class="njp-inp" id="njp-hot-topic-inp" placeholder="输入热搜词条（如：某偶像深夜密会）" style="flex:1;min-width:0">
        <button type="button" class="njp-btn pri sm" data-njp="hot-topic-add">空降</button>
        <button type="button" class="njp-btn sm" data-njp="hot-topic-toggle">取消</button>
      </div>` : '';
    return `
      <div class="njp-hot-bar">
        <div class="njp-hot-pills">
          <span class="njp-hot-tag">HOT / 热搜</span>
          ${pills}
          <button type="button" class="njp-mini-act njp-hot-add-btn" data-njp="hot-topic-toggle">${ui.hotAddOpen ? '收起' : '+ 空降'}</button>
        </div>
        ${addBox}
      </div>`;
  }

  function renderPostMediaAndTags(item, caption) {
    const tags = parseTags(item && item.标签);
    const imgUrl = safeMediaUrl(item && item.图片);
    const tagHtml = tags.length ? `<div class="njp-tag-row">${tags.map(t => `<span class="njp-tag-pill">#${esc(t)}</span>`).join('')}</div>` : '';
    const imgHtml = imgUrl ? `<div class="njp-post-img-wrap" data-njp-zoom="${esc(caption || '帖子配图')}"><img src="${esc(imgUrl)}" alt="${esc(caption || '配图')}" decoding="async"></div>` : '';
    return tagHtml + imgHtml;
  }

  function renderPostEditForm(item, kind) {
    if (!item || ui.editingPostKey !== item._ovKey || ui.editingPostKind !== kind) return '';
    const heatVal = kind === 'forum'
      ? (Number(item.热度) || 10)
      : (item._likesOverride != null ? item._likesOverride : (Array.isArray(item.点赞) ? item.点赞.length : 0));
    return `
      <div class="njp-edit-box" data-njp="noop">
        ${kind === 'forum' ? `<input class="njp-inp" id="njp-edit-title" value="${esc(item.标题 || '')}" placeholder="编辑标题">` : ''}
        <textarea class="njp-ta" id="njp-edit-text" placeholder="编辑正文…">${esc(item.内容 || '')}</textarea>
        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
          <span class="njp-muted">${kind === 'forum' ? '热度' : '点赞数'}</span>
          <input class="njp-inp" id="njp-edit-likes" type="number" min="0" value="${esc(heatVal)}" style="width:92px">
          <button type="button" class="njp-btn pri sm" data-njp="post-edit-save" data-kind="${esc(kind)}" data-key="${esc(item._ovKey)}">保存修改</button>
          <button type="button" class="njp-btn sm" data-njp="post-edit-cancel">取消</button>
        </div>
      </div>`;
  }

  function getMergedMoments(sd, locObj) {
    const loc = locObj || loadLocal();
    const mvuRaw = (sd && sd.终端 && Array.isArray(sd.终端.动态)) ? sd.终端.动态 : [];
    const cacheRaw = Array.isArray(loc.momentsCache) ? loc.momentsCache : [];
    const out = [];
    const seen = new Set();
    const pushClean = (it, idx) => {
      if (!it || typeof it !== 'object') return;
      const author = String(it.发布者 || '').trim();
      const content = String(it.内容 || '').trim();
      if (!author && !content) return;
      const ovKey = getMomentPostKey(it, idx);
      if (seen.has(ovKey)) return;
      seen.add(ovKey);
      const patched = applyPostOverride(it, ovKey, 'moments', loc);
      if (patched) out.push(patched);
    };
    mvuRaw.forEach(pushClean);
    cacheRaw.forEach(pushClean);
    if (!out.length) {
      const fb = buildLocalFallbackFeeds('moments', sd);
      return fb.map((it, idx) => applyPostOverride(it, getMomentPostKey(it, idx), 'moments', loc)).filter(Boolean);
    }
    return out.slice(-30);
  }

  function getMergedForum(sd, locObj) {
    const loc = locObj || loadLocal();
    const mvuRaw = (sd && sd.终端 && Array.isArray(sd.终端.论坛)) ? sd.终端.论坛 : [];
    const cacheRaw = Array.isArray(loc.forumCache) ? loc.forumCache : [];
    const out = [];
    const seen = new Set();
    const pushClean = (p, idx) => {
      if (!p || typeof p !== 'object') return;
      const title = String(p.标题 || '').trim();
      const body = String(p.内容 || '').trim();
      if (!title && !body) return;
      const ovKey = p._id ? ('f::' + String(p._id)) : ('f::' + getForumPostKey(p, idx));
      if (seen.has(ovKey)) return;
      seen.add(ovKey);
      const patched = applyPostOverride(p, ovKey, 'forum', loc);
      if (patched) out.push(patched);
    };
    mvuRaw.forEach(pushClean);
    cacheRaw.forEach(pushClean);
    if (!out.length) {
      const fb = buildLocalFallbackFeeds('forum', sd);
      return fb.map((p, idx) => applyPostOverride(p, 'f::' + getForumPostKey(p, idx), 'forum', loc)).filter(Boolean);
    }
    return out.slice(-30);
  }

  function buildLocalFallbackNews(sd) {
    const curReg = getSafeRegionName(sd);
    const curTime = String((sd && sd.世界 && sd.世界.时间段) || '此刻').trim() || '此刻';
    const evs = collectWorldEvents(sd).slice(0, 2);
    const items = [];
    if (evs.length) {
      const ev = evs[0];
      items.push({
        tag: '本地速报',
        title: `${ev.title || curReg + '街区异动'}（${ev.stage || '发酵中'}）`,
        body: ev.clue ? ev.clue.slice(0, 90) : `${ev.dist || curReg}周边传出最新风声，街头行人都在议论此事。`,
        spot: ev.dist || curReg,
        _local: true,
      });
    }
    items.push({
      tag: '本地速报',
      title: `${curReg}${curTime}市井快讯：商街人流与委托风向`,
      body: `${curReg}当前信号稳定，商圈摊位与委托板均已更新。配置独立副 API 后可自动采编 AI 实时头条。`,
      spot: curReg,
      _local: true,
    });
    return items.slice(0, 3);
  }

  function buildLocalFallbackNearby(sd) {
    const isolated = isWorldIsolated(sd);
    const curReg = getSafeRegionName(sd);
    const curTime = String((sd && sd.世界 && sd.世界.时间段) || nowTimeLabel()).trim() || nowTimeLabel();
    const roster = getRosterNames(sd).slice(0, 6);
    const evs = collectWorldEvents(sd).slice(0, 1);
    const p1 = roster[0] || getFallbackNpcName(sd, 0);
    const p2 = roster[1] || getFallbackNpcName(sd, 1);
    const list = [
      {
        char: p1,
        spot: `${curReg}主街`,
        text: evs.length ? `刚在附近留意到「${evs[0].title || '街区风声'}」，似乎正准备去打听情况。` : `${curTime}正在${curReg}附近转悠，顺路买饮品透气。`,
        time: nowTimeLabel(),
        _local: true,
      },
      {
        char: p2,
        spot: isolated ? `${curReg}中心广场` : `${curReg}中继广场`,
        text: isolated ? `附近街区人来人往，随时可以发出碰面邀约。` : `终端雷达捕获到附近频段信号，随时可以发出碰面邀约。`,
        time: nowTimeLabel(),
        _local: true,
      },
    ];
    return list;
  }

  function buildLocalFallbackBottle(sd) {
    const chosen = pickCrossZoneChar(sd, '') || (getRosterNames(sd)[0] || '远方旅人');
    const zones = (P.__njCharZone && typeof P.__njCharZone === 'object') ? P.__njCharZone : {};
    const zKey = zones[chosen] || '';
    const curTime = String((sd && sd.世界 && sd.世界.时间段) || '此刻').trim() || '此刻';
    const zoneLbl = zoneKeyToLabel(zKey, sd);
    return {
      kind: 'fish',
      char: chosen,
      zoneKey: zKey,
      mine: '',
      reply: `【本地速报】${curTime}在${zoneLbl}的风口随手丢下一张纸条：今天这边天气意外不错，不知道另一头的你忙完没有？`,
      mood: '',
      time: nowTimeLabel(),
      revealed: false,
      _local: true,
    };
  }

  function finishFeedRender(kind) {
    if (_phoneCleaned) return;
    if (ui.open) {
      if (isPhoneEditProtected()) {
        _pendingFeedRender = true;
        updateFabBadge();
        syncDockBadgesDom();
      } else {
        render();
      }
    } else {
      updateFabBadge();
    }
  }

  function refreshFeedViaSubApi(kind, opts) {
    if (_phoneCleaned) return;
    if (kind !== 'moments' && kind !== 'forum') return;
    const manual = !!(opts && opts.manual);
    if (_feedLocks[kind]) return;
    const locNow = loadLocal();
    const lastTs = Number((locNow.lastFeedAt && locNow.lastFeedAt[kind]) || 0);
    const cdMs = getFeedCooldownMs();
    if (!manual && lastTs && (Date.now() - lastTs) < cdMs) return;

    const sd = readStatData();
    const curReg = getSafeRegionName(sd);
    const curTime = String((sd && sd.世界 && sd.世界.时间段) || nowTimeLabel()).trim() || nowTimeLabel();
    const stateDigest = computeFeedStateDigest(sd);

    if (!isSubApiReady()) {
      const loc = loadLocal();
      const cacheKey = kind === 'moments' ? 'momentsCache' : 'forumCache';
      const existing = Array.isArray(loc[cacheKey]) ? loc[cacheKey] : [];
      const fallbackPool = buildLocalFallbackFeeds(kind, sd);
      let added = 0;
      for (let i = 0; i < fallbackPool.length && added < 3; i++) {
        const item = fallbackPool[i];
        const chk = isFeedDuplicate(
          kind,
          kind === 'forum' ? item.标题 : '',
          item.内容 || '',
          existing,
          loc,
          curReg,
          curTime,
          item._tplId
        );
        if (!chk.dup) {
          existing.push(item);
          recordSeenFeedHash(loc, chk.hashKey);
          added++;
        }
      }
      loc[cacheKey] = existing.slice(-30);
      loc.lastFeedAt[kind] = Date.now();
      loc.lastFeedMode[kind] = 'local';
      if (!loc.lastFeedDigest || typeof loc.lastFeedDigest !== 'object') loc.lastFeedDigest = { moments: '', forum: '', news: '' };
      loc.lastFeedDigest[kind] = stateDigest;
      saveLocal(loc);
      if (added > 0 && (!ui.open || ui.appId !== kind)) {
        setBadge(kind, Math.min(99, (Number(badges[kind]) || 0) + added));
      }
      if (manual) ui.feedErr = null;
      finishFeedRender(kind);
      return;
    }

    const originChatKey = getChatKey();
    _feedLocks[kind] = true;
    if (kind === 'moments') ui.momentsBusy = true;
    else ui.forumBusy = true;
    if (manual) ui.feedErr = null;
    if (ui.open && ui.appId === kind && !isPhoneInputFocused()) render();

    const roster = rotateRosterSample(getRosterNames(sd), 8);
    const evs = collectWorldEvents(sd).slice(0, 3).map(e => `${e.dist || curReg}:${e.title}(${e.stage})`).join('；');
    const pubDigest = buildPublicStoryDigest(sd, { floors: 2, maxChars: kind === 'forum' ? 420 : 320 });
    const cacheKeyNow = kind === 'moments' ? 'momentsCache' : 'forumCache';
    const prevItems = Array.isArray(locNow[cacheKeyNow]) ? locNow[cacheKeyNow].slice(-10) : [];
    const negLines = prevItems.map(x => {
      if (!x || typeof x !== 'object') return '';
      if (kind === 'forum') return `${String(x.标题 || '').slice(0, 20)}（${String(x.内容 || '').replace(/\s+/g, ' ').slice(0, 18)}）`;
      return `${String(x.发布者 || '')}:${String(x.内容 || '').replace(/\s+/g, ' ').slice(0, 22)}`;
    }).filter(Boolean);
    const sysBase = kind === 'moments'
      ? `你是《${getCardTitle()}》小手机「同伴动态」生成器。请结合当前大区、时段、同伴与近期公开动向，生成 2~3 条鲜活口语化的角色朋友圈动态。只输出纯 JSON 数组，格式：[{"发布者":"角色名","大区":"大区名","时间":"时段或HH:MM","内容":"25~80字动态正文","点赞":["角色A"],"评论":["角色B：简短吐槽"]}]。不要输出任何多余文字。`
      : `你是《${getCardTitle()}》小手机「匿名论坛」生成器。请结合当前大区、时段与近期公开动向，生成 2~3 条接地气的吃瓜/情报/闲聊帖。只输出纯 JSON 数组，格式：[{"版块":"大区名或全区","标题":"不超过22字标题","楼主":"匿名马甲或角色名","热度":56,"内容":"40~90字主楼内容","回复":["路人甲：简短跟帖","路人乙：补刀回复"]}]。不要输出任何多余文字。`;
    const sys = composeSystemPrompt(kind, sysBase, sd, locNow);
    const hotTopics = Array.isArray(locNow.hotTopics) ? locNow.hotTopics.filter(Boolean) : [];
    const customBoards = Array.isArray(locNow.customBoards) ? locNow.customBoards.filter(Boolean) : [];
    const hotLine = hotTopics.length ? `\n当前全服热议风向（请优先围绕这些热搜词条发酵创作）：${hotTopics.map(t => '#' + t).join('、')}` : '';
    const boardLine = (kind === 'forum' && customBoards.length) ? `\n可用自定义版块：${customBoards.join('、')}` : '';
    const digestLine = pubDigest ? `\n${PUBLIC_STORY_FENCE}\n${pubDigest}` : '';
    const negLine = negLines.length ? `\n【严禁同义复读｜近期已发列表（请换全新切口、视角或日常细节）】：\n- ${negLines.join('\n- ')}` : '';
    const usr = `当前大区：${curReg}，时段：${curTime}\n本轮参考角色：${roster.join('、') || getFallbackNpcName(sd, 0)}\n近期风向：${evs || '日常平稳'}${hotLine}${boardLine}${digestLine}${negLine}`;

    callSubApi([{ role: 'system', content: sys }, { role: 'user', content: usr }], { maxTokens: 520 }).then(raw => {
      if (_phoneCleaned || getChatKey() !== originChatKey) return;
      const arr = parseLooseJson(raw);
      if (!Array.isArray(arr) || !arr.length) {
        if (manual) ui.feedErr = { kind, msg: '副 API 返回格式无法解析，请稍后重试。' };
        return;
      }
      const loc = loadLocal();
      const cacheKey = kind === 'moments' ? 'momentsCache' : 'forumCache';
      const existing = Array.isArray(loc[cacheKey]) ? loc[cacheKey] : [];
      let added = 0;
      arr.slice(0, 3).forEach(item => {
        if (!item || typeof item !== 'object') return;
        if (kind === 'moments') {
          const content = String(item.内容 || '').trim();
          if (!content) return;
          const clean = {
            发布者: String(item.发布者 || roster[0] || getFallbackNpcName(sd, 0)).trim(),
            大区: String(item.大区 || curReg).trim(),
            时间: String(item.时间 || nowTimeLabel()).trim(),
            内容: content,
            点赞: Array.isArray(item.点赞) ? item.点赞.map(String).slice(0, 8) : [],
            评论: Array.isArray(item.评论) ? item.评论.map(String).slice(0, 5) : [],
          };
          const chk = isFeedDuplicate('moments', '', clean.内容, existing, loc, curReg, curTime, '');
          if (!chk.dup) {
            existing.push(clean);
            recordSeenFeedHash(loc, chk.hashKey);
            added++;
          }
        } else {
          const title = String(item.标题 || '').trim();
          if (!title) return;
          const clean = {
            版块: String(item.版块 || curReg || '全区').trim(),
            标题: title,
            楼主: String(item.楼主 || getFallbackNpcName(sd, 1)).trim(),
            热度: Math.max(10, Number(item.热度) || 38),
            内容: String(item.内容 || title).trim(),
            回复: Array.isArray(item.回复) ? item.回复.map(String).slice(0, 6) : [],
          };
          const chk = isFeedDuplicate('forum', clean.标题, clean.内容, existing, loc, curReg, curTime, '');
          if (!chk.dup) {
            existing.push(clean);
            recordSeenFeedHash(loc, chk.hashKey);
            added++;
          }
        }
      });
      loc[cacheKey] = existing.slice(-30);
      loc.lastFeedAt[kind] = Date.now();
      loc.lastFeedMode[kind] = 'sub';
      if (!loc.lastFeedDigest || typeof loc.lastFeedDigest !== 'object') loc.lastFeedDigest = { moments: '', forum: '', news: '' };
      loc.lastFeedDigest[kind] = stateDigest;
      saveLocal(loc);
      if (added > 0 && (!ui.open || ui.appId !== kind)) {
        setBadge(kind, Math.min(99, (Number(badges[kind]) || 0) + added));
      }
    }).catch(err => {
      if (_phoneCleaned || getChatKey() !== originChatKey) return;
      if (manual) ui.feedErr = { kind, msg: '刷新失败：' + (err && err.message ? err.message : String(err)) };
    }).finally(() => {
      if (getChatKey() !== originChatKey) return;
      _feedLocks[kind] = false;
      if (kind === 'moments') ui.momentsBusy = false;
      else ui.forumBusy = false;
      finishFeedRender(kind);
    });
  }

  function refreshNewsFeed(opts) {
    if (_phoneCleaned) return;
    const manual = !!(opts && opts.manual);
    if (_feedLocks.news || ui.newsBusy) return;
    const locNow = loadLocal();
    const lastTs = Number((locNow.lastFeedAt && locNow.lastFeedAt.news) || 0);
    if (!manual && lastTs && (Date.now() - lastTs) < getFeedCooldownMs()) return;

    const sd = readStatData();
    const curReg = getSafeRegionName(sd);
    const curTime = String((sd && sd.世界 && sd.世界.时间段) || '').trim();
    const stateDigest = computeFeedStateDigest(sd);

    if (!isSubApiReady()) {
      const loc = loadLocal();
      const prevTitles = new Set((Array.isArray(loc.newsCache) ? loc.newsCache : []).map(x => String(x && x.title || '')));
      const localItems = buildLocalFallbackNews(sd);
      let added = 0;
      localItems.forEach(it => { if (!prevTitles.has(it.title)) added++; });
      loc.newsCache = localItems;
      loc.lastFeedAt.news = Date.now();
      loc.lastFeedMode.news = 'local';
      if (!loc.lastFeedDigest || typeof loc.lastFeedDigest !== 'object') loc.lastFeedDigest = { moments: '', forum: '', news: '' };
      loc.lastFeedDigest.news = stateDigest;
      saveLocal(loc);
      if (added > 0 && (!ui.open || ui.appId !== 'news')) {
        setBadge('news', Math.min(99, (Number(badges.news) || 0) + added));
      }
      if (manual) ui.newsErr = null;
      finishFeedRender('news');
      return;
    }

    const originChatKey = getChatKey();
    _feedLocks.news = true;
    ui.newsBusy = true;
    if (manual) ui.newsErr = null;
    if (ui.open && ui.appId === 'news' && !isPhoneInputFocused()) render();

    const alertLv = String((sd.世界 && (sd.世界.警戒 || sd.世界.警戒度)) || '');
    const evBrief = sd.事件 ? JSON.stringify(sd.事件).slice(0, 260) : '';
    const recBrief = (sd.记录 && sd.记录.余波) ? JSON.stringify(sd.记录.余波).slice(0, 200) : '';
    const newsBrand = getMediaBrand(sd);
    const sysBaseNews = `你是《${getCardTitle()}》「${newsBrand}」本地快讯编辑。请结合当前大区与最新事件/余波，虚构 3 条鲜活接地气的市井快报/热搜。只输出 JSON 数组，格式：[{"tag":"本区速报","title":"不超过22字标题","body":"40~80字快报正文","spot":"具体地点"}]。不要输出任何多余文字。`;
    const sys = composeSystemPrompt('news', sysBaseNews, sd, locNow);
    const newsHotTopics = Array.isArray(locNow.hotTopics) ? locNow.hotTopics.filter(Boolean) : [];
    const newsHotLine = newsHotTopics.length ? `\n当前全服热议风向（玩家空降热搜，请优先围绕发酵）：${newsHotTopics.map(t => '#' + t).join('、')}` : '';
    const pubDigest = buildPublicStoryDigest(sd, { floors: 1, maxChars: 220 });
    const digestLine = pubDigest ? `\n${PUBLIC_STORY_FENCE}\n${pubDigest}` : '';
    const prevNewsTitles = (Array.isArray(locNow.newsCache) ? locNow.newsCache : []).map(x => String(x && x.title || '').trim()).filter(Boolean).slice(-6);
    const negLine = prevNewsTitles.length ? `\n【严禁重复旧头条】：${prevNewsTitles.join(' / ')}` : '';
    const usr = `当前大区：${curReg}${curTime ? '，时段：' + curTime : ''}${alertLv ? '，警戒：' + alertLv : ''}\n事件：${evBrief || '暂无'}\n余波：${recBrief || '暂无'}${newsHotLine}${digestLine}${negLine}`;
    callSubApi([{ role: 'system', content: sys }, { role: 'user', content: usr }], { maxTokens: 480 }).then(raw => {
      if (_phoneCleaned || getChatKey() !== originChatKey) return;
      const arr = parseLooseJson(raw);
      const loc = loadLocal();
      let added = 0;
      if (Array.isArray(arr) && arr.length) {
        const clean = arr.slice(0, 5).map(x => ({
          tag: String((x && x.tag) || '今日头条'),
          title: String((x && x.title) || '').trim(),
          body: String((x && x.body) || '').trim(),
          spot: String((x && x.spot) || curReg).trim(),
        })).filter(x => x.title);
        if (clean.length) {
          clean.forEach(item => {
            const hKey = computeFeedItemHash('news', item.title, item.body, curReg, curTime, '');
            recordSeenFeedHash(loc, hKey);
          });
          loc.newsCache = clean;
          added = clean.length;
          loc.lastFeedAt.news = Date.now();
          loc.lastFeedMode.news = 'sub';
          if (!loc.lastFeedDigest || typeof loc.lastFeedDigest !== 'object') loc.lastFeedDigest = { moments: '', forum: '', news: '' };
          loc.lastFeedDigest.news = stateDigest;
          saveLocal(loc);
        } else if (manual) {
          ui.newsErr = '副 API 返回内容缺少有效标题，已保留原有头条，请重试。';
        }
      } else if (manual) {
        ui.newsErr = '副 API 返回格式无法解析，已保留原有头条，请重试。';
      }
      if (added > 0 && (!ui.open || ui.appId !== 'news')) {
        setBadge('news', Math.min(99, (Number(badges.news) || 0) + added));
      }
    }).catch(err => {
      if (_phoneCleaned || getChatKey() !== originChatKey) return;
      if (manual) ui.newsErr = '刷新头条失败：' + (err && err.message ? err.message : String(err));
    }).finally(() => {
      if (getChatKey() !== originChatKey) return;
      _feedLocks.news = false;
      ui.newsBusy = false;
      finishFeedRender('news');
    });
  }

  function refreshNearbyFeed(opts) {
    if (_phoneCleaned) return;
    const manual = !!(opts && opts.manual);
    if (_feedLocks.nearby || ui.nearbyFeedBusy) return;
    const locNow = loadLocal();
    const lastTs = Number((locNow.lastFeedAt && locNow.lastFeedAt.nearby) || 0);
    if (!manual && lastTs && (Date.now() - lastTs) < getFeedCooldownMs()) return;

    const sd = readStatData();
    if (!isSubApiReady()) {
      const loc = loadLocal();
      const existing = Array.isArray(loc.nearbyPulse) ? loc.nearbyPulse : [];
      const sigSet = new Set(existing.map(x => `${String(x && x.char || '')}::${String(x && x.text || '').slice(0, 24)}`));
      const fallback = buildLocalFallbackNearby(sd);
      let added = 0;
      fallback.forEach(it => {
        const sig = `${it.char}::${it.text.slice(0, 24)}`;
        if (!sigSet.has(sig)) { sigSet.add(sig); existing.push(it); added++; }
      });
      loc.nearbyPulse = existing.slice(-10);
      loc.lastFeedAt.nearby = Date.now();
      loc.lastFeedMode.nearby = 'local';
      saveLocal(loc);
      if (added > 0 && (!ui.open || ui.appId !== 'nearby')) {
        setBadge('nearby', Math.min(99, (Number(badges.nearby) || 0) + added));
      }
      if (manual) ui.nearbyErr = null;
      finishFeedRender('nearby');
      return;
    }

    const originChatKey = getChatKey();
    _feedLocks.nearby = true;
    ui.nearbyFeedBusy = true;
    if (manual) ui.nearbyErr = null;
    if (ui.open && ui.appId === 'nearby' && !isPhoneEditProtected()) render();

    const isolated = isWorldIsolated(sd);
    const curReg = getSafeRegionName(sd);
    const curTime = String((sd.世界 && sd.世界.时间段) || nowTimeLabel());
    const roster = getRosterNames(sd).slice(0, 8);
    const sysBase = `你是《${getCardTitle()}》小手机「附近雷达」街头目击生成器。结合当前大区、时段和常见角色，生成 2 条简短生动的附近动态/目击线索。只输出纯 JSON 数组：[{"char":"角色名","spot":"具体街区或店名","text":"20~55字目击描述"}]。不要输出多余文字。`;
    const sys = composeSystemPrompt('nearby', sysBase, sd, locNow);
    const usr = `当前大区：${curReg}，时段：${curTime}\n周边常见角色：${roster.join('、') || '本区同伴'}`;
    callSubApi([{ role: 'system', content: sys }, { role: 'user', content: usr }], { maxTokens: 320 }).then(raw => {
      if (_phoneCleaned || getChatKey() !== originChatKey) return;
      const arr = parseLooseJson(raw);
      if (!Array.isArray(arr) || !arr.length) return;
      const loc = loadLocal();
      const existing = Array.isArray(loc.nearbyPulse) ? loc.nearbyPulse : [];
      const sigSet = new Set(existing.map(x => `${String(x && x.char || '')}::${String(x && x.text || '').slice(0, 24)}`));
      let added = 0;
      arr.slice(0, 3).forEach(it => {
        if (!it || typeof it !== 'object') return;
        const text = String(it.text || '').trim();
        if (!text) return;
        const clean = {
          char: String(it.char || roster[0] || '附近熟人').trim(),
          spot: String(it.spot || curReg).trim(),
          text,
          time: nowTimeLabel(),
        };
        const sig = `${clean.char}::${clean.text.slice(0, 24)}`;
        if (!sigSet.has(sig)) { sigSet.add(sig); existing.push(clean); added++; }
      });
      loc.nearbyPulse = existing.slice(-10);
      loc.lastFeedAt.nearby = Date.now();
      loc.lastFeedMode.nearby = 'sub';
      saveLocal(loc);
      if (added > 0 && (!ui.open || ui.appId !== 'nearby')) {
        setBadge('nearby', Math.min(99, (Number(badges.nearby) || 0) + added));
      }
    }).catch(err => {
      if (_phoneCleaned || getChatKey() !== originChatKey) return;
      if (err && err._isAborted) return;
      if (manual) ui.nearbyErr = { msg: '附近动态刷新失败：' + (err && err.message ? err.message : String(err)) };
    }).finally(() => {
      if (_phoneCleaned || getChatKey() !== originChatKey) return;
      _feedLocks.nearby = false;
      ui.nearbyFeedBusy = false;
      finishFeedRender('nearby');
    });
  }

  function refreshBottleFeed(opts) {
    if (_phoneCleaned) return;
    const manual = !!(opts && opts.manual);
    const allowMainFallback = !!(opts && opts.allowMainFallback);
    if (_feedLocks.bottle || ui.bottleBusy) return;
    const locNow = loadLocal();
    const lastTs = Number((locNow.lastFeedAt && locNow.lastFeedAt.bottle) || 0);
    if (!manual && lastTs && (Date.now() - lastTs) < getFeedCooldownMs()) return;

    const sd = readStatData();
    const chosen = pickCrossZoneChar(sd, '');
    const zones = (P.__njCharZone && typeof P.__njCharZone === 'object') ? P.__njCharZone : {};
    const zKey = zones[chosen] || '';
    const mainTxt = `[小手机·捞漂流瓶] 从锚门中继站捞起一封跨区匿名漂流瓶，请随机让一位非在场跨区角色（如：${chosen || '远方旅人'}）以匿名口吻写一封有趣短笺。`;

    if (!isSubApiReady()) {
      if (allowMainFallback) {
        sendToChat(mainTxt);
        closePhone();
        return;
      }
      const loc = loadLocal();
      if (!Array.isArray(loc.bottles)) loc.bottles = [];
      const fb = buildLocalFallbackBottle(sd);
      const exists = loc.bottles.some(b => b && b.reply === fb.reply);
      let added = 0;
      if (!exists) {
        loc.bottles.push(fb);
        if (loc.bottles.length > 24) loc.bottles = loc.bottles.slice(-24);
        added = 1;
      }
      loc.lastFeedAt.bottle = Date.now();
      loc.lastFeedMode.bottle = 'local';
      saveLocal(loc);
      if (added > 0 && (!ui.open || ui.appId !== 'bottle')) {
        setBadge('bottle', Math.min(99, (Number(badges.bottle) || 0) + added));
      }
      if (manual) ui.bottleErr = null;
      finishFeedRender('bottle');
      return;
    }

    if (!chosen) {
      if (manual) {
        ui.bottleErr = { msg: '未能从角色库抽取到跨区角色。', fallbackText: mainTxt };
        render();
      }
      return;
    }

    const originChatKey = getChatKey();
    ensureDiffManifest();
    _feedLocks.bottle = true;
    ui.bottleBusy = true;
    if (manual) ui.bottleErr = null;
    if (ui.open && ui.appId === 'bottle' && !isPhoneEditProtected()) render();

    const isolated = isWorldIsolated(sd);
    const roster = (!isolated && P.__njRoster && P.__njRoster[chosen]) ? P.__njRoster[chosen] : null;
    const brief = Array.isArray(roster) ? roster.slice(0, 6).join(' / ') : '';
    const moods = (diffManifest && diffManifest[chosen]) ? Object.keys(diffManifest[chosen]) : [];
    const sysBase = `你是《${getCardTitle()}》中来自「${zoneKeyToLabel(zKey)}」的角色「${chosen}」${brief ? '（' + brief + '）' : ''}。`
      + '你随手写了一封匿名漂流瓶扔进锚门树洞，吐露一点当下日常、趣闻或小秘密（2~4句，口语化，不要直接报出自己名字）。'
      + (moods.length ? `\n末尾可附一个表情标记 [表情:表情名]，仅限：${moods.join('、')}。` : '');
    const sys = composeSystemPrompt('bottle', sysBase, sd, locNow, { peer: chosen });
    const usr = '请写下你扔进锚门树洞的这封漂流瓶。';

    callSubApi([{ role: 'system', content: sys }, { role: 'user', content: usr }], { maxTokens: 280 }).then(raw => {
      if (_phoneCleaned || getChatKey() !== originChatKey) return;
      const parsed = parseStickerFromMsg({ 内容: raw }, chosen);
      const loc = loadLocal();
      if (!Array.isArray(loc.bottles)) loc.bottles = [];
      loc.bottles.push({
        kind: 'fish',
        char: chosen,
        zoneKey: zKey,
        mine: '',
        reply: parsed.text || raw,
        mood: parsed.sticker ? parsed.sticker.mood : '',
        time: nowTimeLabel(),
        revealed: false,
      });
      if (loc.bottles.length > 24) loc.bottles = loc.bottles.slice(-24);
      loc.lastFeedAt.bottle = Date.now();
      loc.lastFeedMode.bottle = 'sub';
      saveLocal(loc);
      if (!ui.open || ui.appId !== 'bottle') {
        setBadge('bottle', Math.min(99, (Number(badges.bottle) || 0) + 1));
      }
    }).catch(err => {
      if (_phoneCleaned || getChatKey() !== originChatKey) return;
      if (err && err._isAborted) return;
      if (manual) ui.bottleErr = { msg: '漂流瓶副 API 失败：' + (err && err.message ? err.message : String(err)), fallbackText: mainTxt };
    }).finally(() => {
      if (_phoneCleaned || getChatKey() !== originChatKey) return;
      _feedLocks.bottle = false;
      ui.bottleBusy = false;
      finishFeedRender('bottle');
    });
  }

  function refreshLivingModule(kind, opts) {
    if (kind === 'moments' || kind === 'forum') { refreshFeedViaSubApi(kind, opts); return; }
    if (kind === 'news') { refreshNewsFeed(opts); return; }
    if (kind === 'nearby') { refreshNearbyFeed(opts); return; }
    if (kind === 'bottle') { refreshBottleFeed(opts); return; }
  }

  function extractMentionedChars(text, sd) {
    const raw = String(text || '');
    if (!raw || (raw.indexOf('@') < 0 && raw.indexOf('＠') < 0)) return [];
    const roster = getRosterNames(sd).filter(Boolean).sort((a, b) => b.length - a.length);
    const out = [];
    const seen = new Set();
    for (let i = 0; i < roster.length; i++) {
      const name = roster[i];
      if (seen.has(name)) continue;
      if (raw.includes('@' + name) || raw.includes('＠' + name)) {
        seen.add(name);
        out.push(name);
        if (out.length >= 4) break;
      }
    }
    return out;
  }

  function pickCrowdPeers(text, sd, excludeName) {
    const bonds = (sd && sd.羁绊 && typeof sd.羁绊 === 'object') ? sd.羁绊 : {};
    const present = (sd && sd.在场角色 && typeof sd.在场角色 === 'object') ? sd.在场角色 : {};
    const hero = String((sd && sd.主角 && sd.主角.姓名) || '').trim();
    const skip = new Set(['主角', '我', hero, String(excludeName || '').trim()].filter(Boolean));
    const mentioned = extractMentionedChars(text, sd).filter(n => !skip.has(n));
    const out = [];
    const seen = new Set();
    const pushPeer = (name, isMentioned) => {
      if (!name || skip.has(name) || seen.has(name)) return;
      seen.add(name);
      const b = bonds[name] && typeof bonds[name] === 'object' ? bonds[name] : null;
      const fav = (b && b.好感度 != null && Number.isFinite(Number(b.好感度))) ? Number(b.好感度) : null;
      const rel = (b && b.关系) ? String(b.关系).trim() : '';
      out.push({ name, fav, rel, mentioned: !!isMentioned, present: !!present[name] });
    };
    mentioned.forEach(n => pushPeer(n, true));
    const sorted = getRosterNames(sd)
      .filter(n => !skip.has(n) && !seen.has(n))
      .map(n => {
        const b = bonds[n] && typeof bonds[n] === 'object' ? bonds[n] : null;
        const fav = (b && b.好感度 != null && Number.isFinite(Number(b.好感度))) ? Number(b.好感度) : -1;
        const sc = (present[n] ? 200 : 0) + (fav >= 0 ? 50 + fav : 0);
        return { n, sc };
      })
      .sort((a, b) => b.sc - a.sc);
    sorted.slice(0, 6).forEach(x => { if (out.length < 4) pushPeer(x.n, false); });
    if (!out.length) pushPeer(getFallbackNpcName(sd, 0), false);
    return out.slice(0, 4);
  }

  function buildLocalCrowdReactions(kind, postRef, peers, sd) {
    const curReg = getSafeRegionName(sd);
    const snippet = String(postRef.title || postRef.content || '').replace(/\s+/g, ' ').slice(0, 18);
    const p0 = peers[0] || { name: getFallbackNpcName(sd, 0), fav: null, mentioned: false };
    const p1 = peers[1] || { name: getFallbackNpcName(sd, 1), fav: null, mentioned: false };
    const p2 = peers[2] || { name: '匿名吃瓜群众', fav: null, mentioned: false };
    const likes = peers.slice(0, 3).map(p => p.name);
    const comments = [];
    const tone0 = p0.mentioned
      ? `被点名了！刚刷到你这条「${snippet}」，怎么不直接私信叫我？`
      : (p0.fav != null && p0.fav >= 60
        ? `才刚离开一会儿你就发「${snippet}」…下次记得带上我，别自己跑。`
        : `刚好在${curReg}附近摸鱼刷到这条，前排围观！`);
    comments.push({ from: p0.name, replyTo: '', text: tone0 });
    const tone1 = p1.mentioned
      ? `收到 @ 立刻赶来报到！这波我站你这边。`
      : (p1.fav != null && p1.fav >= 50
        ? `怎么每次这种热闹都是你先抢沙发？我也在${curReg}好吗。`
        : `楼上别光顾着嘴硬，快说说现场还有什么后续！`);
    comments.push({ from: p1.name, replyTo: p0.name, text: tone1 });
    if (peers.length >= 3 || kind === 'forum') {
      comments.push({
        from: p2.name,
        replyTo: p1.name,
        text: kind === 'forum' ? `前排瓜子已备好，两位别光顾着拌嘴，继续爆点料！` : `笑死，评论区已经开始修罗场了，我先点个赞围观。`,
      });
    }
    return { likes, comments };
  }

  function deliverStaggeredCrowdReactions(kind, ovKey, payload, opts) {
    if (!ovKey || !payload) return;
    const likes = Array.isArray(payload.likes) ? payload.likes.map(s => String(s || '').trim()).filter(Boolean) : [];
    const rawCmts = Array.isArray(payload.comments) ? payload.comments : [];
    const formatted = rawCmts.map(c => {
      if (typeof c === 'string') return c.trim();
      if (!c || typeof c !== 'object') return '';
      const from = String(c.from || c.作者 || '匿名同伴').trim();
      const replyTo = String(c.replyTo || c.回复 || '').trim();
      const txt = String(c.text || c.内容 || '').trim();
      if (!txt) return '';
      return replyTo ? `${from} 回复 ${replyTo}：${txt}` : `${from}：${txt}`;
    }).filter(Boolean).slice(0, 4);
    const originChatKey = getChatKey();
    const delays = (opts && Array.isArray(opts.delays) && opts.delays.length) ? opts.delays : [1500, 3800, 6500, 8800];
    const waveCount = Math.max(likes.length ? 1 : 0, formatted.length);
    for (let i = 0; i < waveCount; i++) {
      const waveIdx = i;
      scheduleManagedTimeout(() => {
        if (getChatKey() !== originChatKey) return;
        const loc = loadLocal();
        if (!loc.crowdExtras || typeof loc.crowdExtras !== 'object') loc.crowdExtras = {};
        if (!loc.crowdExtras[ovKey] || typeof loc.crowdExtras[ovKey] !== 'object') {
          loc.crowdExtras[ovKey] = { likes: [], comments: [] };
        }
        const entry = loc.crowdExtras[ovKey];
        if (!Array.isArray(entry.likes)) entry.likes = [];
        if (!Array.isArray(entry.comments)) entry.comments = [];
        let changed = false;
        if (waveIdx === 0 && likes.length) {
          likes.forEach(n => { if (entry.likes.indexOf(n) < 0) { entry.likes.push(n); changed = true; } });
        }
        if (formatted[waveIdx] && entry.comments.indexOf(formatted[waveIdx]) < 0) {
          entry.comments.push(formatted[waveIdx]);
          changed = true;
        }
        if (entry.comments.length > 30) entry.comments = entry.comments.slice(-30);
        if (changed) {
          saveLocal(loc);
          if (!ui.open || ui.appId !== kind) {
            setBadge(kind, Math.min(99, (Number(badges[kind]) || 0) + 1));
          }
          finishFeedRender(kind);
        }
      }, delays[waveIdx] != null ? delays[waveIdx] : ((delays[delays.length - 1] || 3600) + (waveIdx - delays.length + 1) * 1600));
    }
  }

  function parseMomentCommentMeta(raw) {
    const s = String(raw || '').trim();
    if (!s) return { from: '', replyTo: '', sep: '', text: '' };
    const mr = s.match(/^([^:：\n]{1,18}?)\s*回复\s*([^:：\n]{1,18}?)\s*([:：])([\s\S]*)$/);
    if (mr) {
      return { from: mr[1].trim(), replyTo: mr[2].trim(), sep: mr[3], text: mr[4] };
    }
    const m = s.match(/^([^:：\n]{1,18})([:：])([\s\S]*)$/);
    if (m) {
      return { from: m[1].trim(), replyTo: '', sep: m[2], text: m[3] };
    }
    return { from: '', replyTo: '', sep: '', text: s };
  }

  function appendMomentLocalComment(ovKey, line) {
    const key = String(ovKey || '').trim();
    const txt = String(line || '').trim();
    if (!key || !txt) return false;
    const loc = loadLocal();
    if (!loc.crowdExtras || typeof loc.crowdExtras !== 'object') loc.crowdExtras = {};
    if (!loc.crowdExtras[key] || typeof loc.crowdExtras[key] !== 'object') {
      loc.crowdExtras[key] = { likes: [], comments: [] };
    }
    const entry = loc.crowdExtras[key];
    if (!Array.isArray(entry.likes)) entry.likes = [];
    if (!Array.isArray(entry.comments)) entry.comments = [];
    if (entry.comments[entry.comments.length - 1] !== txt) {
      entry.comments.push(txt);
      if (entry.comments.length > 30) entry.comments = entry.comments.slice(-30);
      saveLocal(loc);
      return true;
    }
    return false;
  }

  function buildMomentCommentFallbackText(post, userComment, replyTarget, myName) {
    const author = String((post && post.发布者) || '同伴').trim() || '同伴';
    const body = String((post && post.内容) || '').replace(/\s+/g, ' ').trim();
    const snippet = body ? (body.length > 48 ? (body.slice(0, 48) + '…') : body) : '';
    const cmts = Array.isArray(post && post.评论) ? post.评论 : [];
    const selfSet = new Set(['主角', '我', String(myName || '').trim()].filter(Boolean));
    const others = [];
    cmts.forEach(c => {
      const meta = parseMomentCommentMeta(c);
      if (meta.from && !selfSet.has(meta.from) && meta.from !== author && others.indexOf(meta.from) < 0) {
        others.push(meta.from);
      }
    });
    const targetPart = replyTarget ? `回复评论者「${replyTarget}」` : `评论「${author}」的动态`;
    const refPart = snippet ? `（原动态「${snippet}」${others.length ? '；评论区已有：' + others.slice(0, 4).join('、') : ''}）` : '';
    return `[小手机·同伴动态评论] 在「${author}」的动态下${targetPart}${refPart}：${userComment}（注：此为公开动态评论区互动，请留在动态评论区回应并可让评论区其他同伴接茬，勿转为私聊或写入终端私信）`;
  }

  const _momentCmtLocks = Object.create(null);

  function triggerMomentCommentReply(post, ovKey, userComment, replyTarget) {
    if (_phoneCleaned || !ovKey || !post) return;
    if (_momentCmtLocks[ovKey]) return;
    const sd = readStatData();
    const isolated = isWorldIsolated(sd);
    const curReg = getSafeRegionName(sd);
    const myName = String((sd && sd.主角 && sd.主角.姓名) || '主角').trim() || '主角';
    const selfSet = new Set(['主角', '我', myName]);
    const author = String(post.发布者 || '').trim();
    const cmts = Array.isArray(post.评论) ? post.评论.slice(-14) : [];
    const threadSpeakers = [];
    const addSpeaker = (n) => {
      const s = String(n || '').trim();
      if (!s || selfSet.has(s) || threadSpeakers.indexOf(s) >= 0) return;
      threadSpeakers.push(s);
    };
    cmts.forEach(c => {
      const meta = parseMomentCommentMeta(c);
      if (meta.from) addSpeaker(meta.from);
      if (meta.replyTo) addSpeaker(meta.replyTo);
    });
    const mentioned = extractMentionedChars(userComment, sd).filter(n => !selfSet.has(n));
    threadSpeakers.forEach(n => {
      if ((userComment.includes('@' + n) || userComment.includes('＠' + n)) && mentioned.indexOf(n) < 0) {
        mentioned.push(n);
      }
    });
    const effectiveTarget = String(replyTarget || '').trim() || (mentioned.length === 1 ? mentioned[0] : '');
    const bonds = (sd && sd.羁绊 && typeof sd.羁绊 === 'object') ? sd.羁绊 : {};
    const present = (sd && sd.在场角色 && typeof sd.在场角色 === 'object') ? sd.在场角色 : {};
    const participants = [];
    const seen = new Set();
    const pushPart = (name, roleTag) => {
      const s = String(name || '').trim();
      if (!s || selfSet.has(s) || seen.has(s)) return;
      seen.add(s);
      const b = bonds[s] && typeof bonds[s] === 'object' ? bonds[s] : null;
      const fav = (b && b.好感度 != null && Number.isFinite(Number(b.好感度))) ? Number(b.好感度) : null;
      const rel = (b && b.关系) ? String(b.关系).trim() : '';
      const rInfo = (!isolated && P.__njRoster && P.__njRoster[s]) ? P.__njRoster[s] : null;
      const brief = rInfo ? (Array.isArray(rInfo) ? rInfo.slice(0, 3).join('/') : String(rInfo).slice(0, 48)) : '';
      participants.push({ name: s, roleTag, fav, rel, present: !!present[s], brief });
    };
    if (effectiveTarget) pushPart(effectiveTarget, '被玩家直接回复·必回');
    mentioned.forEach(n => pushPart(n, '被@点名·必回'));
    if (author) pushPart(author, '动态发布者');
    threadSpeakers.forEach(n => pushPart(n, '评论区已发言同伴'));
    if (participants.length < 3) {
      const extraPeers = pickCrowdPeers(userComment + ' ' + String(post.内容 || ''), sd, author);
      extraPeers.forEach(p => { if (participants.length < 4) pushPart(p.name, '围观熟人'); });
    }
    const mainFallbackText = buildMomentCommentFallbackText(post, userComment, effectiveTarget, myName);
    if (!isSubApiReady()) {
      sendToChat(mainFallbackText);
      closePhone();
      return;
    }
    const partDesc = participants.slice(0, 6).map(p =>
      `${p.name}(${p.roleTag}${p.fav != null ? ',好感:' + p.fav : ''}${p.rel ? ',关系:' + p.rel : ''}${p.brief ? ',档案:' + p.brief : ''})`
    ).join('；') || `${getFallbackNpcName(sd, 0)}(围观熟人)`;
    const threadText = cmts.length ? cmts.join('\n') : '（暂无其他评论）';
    const storyCtx = buildPublicStoryDigest(sd, { floors: 2, maxChars: 360 });
    const sysBase = `你是《${getCardTitle()}》随身小手机「同伴动态评论区」多人互动回复生成器。玩家「${myName}」刚刚在一条公开动态的评论区发言，请严格停留在公开评论区语境中生成 1~3 条自然口语回复（绝不转成私聊，不写旁白与系统说明）。
【互动规则】
1. 若玩家指定回复或 @ 了某位角色，该角色必须优先回应（replyTo 填「${myName}」）；动态发布者或其他已在评论区发言的同伴也可自然接茬、帮腔、调侃或互相拌嘴（replyTo 可填「${myName}」或评论区另一位角色名）。
2. 回复需贴合各角色人设、好感度与评论楼上下文，每条 12~55 字，像真实朋友圈/动态评论区盖楼。
3. 只输出纯 JSON 对象：{"likes":["可选点赞角色"],"comments":[{"from":"角色名","replyTo":"被回复者名或留空","text":"口语评论内容"}]}。不要输出多余解释。`;
    const sys = composeSystemPrompt('crowd', sysBase, sd);
    const usrLines = [
      `当前大区：${curReg}`,
      `动态发布者：${author || '匿名'}`,
      `动态正文：${String(post.内容 || '').slice(0, 260)}`,
      `当前评论区记录（含玩家最新发言）：\n${threadText}`,
      `玩家最新发言：${myName}${effectiveTarget ? ' 回复 ' + effectiveTarget : ''}：${userComment}`,
      `可参与回复的角色：${partDesc}`,
    ];
    if (storyCtx) usrLines.push(`近期主线参考（仅在合理知情范围内自然衔接）：\n${storyCtx.slice(0, 360)}`);
    const originChatKey = getChatKey();
    _momentCmtLocks[ovKey] = true;
    ui.momentCmtBusyKey = ovKey;
    ui.feedErr = null;
    if (ui.open && ui.appId === 'moments' && !isPhoneInputFocused()) render();
    callSubApi([{ role: 'system', content: sys }, { role: 'user', content: usrLines.join('\n') }], { maxTokens: 460 }).then(raw => {
      if (_phoneCleaned || getChatKey() !== originChatKey) return;
      const parsed = parseLooseJson(raw);
      let payload = null;
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed) && (Array.isArray(parsed.comments) || Array.isArray(parsed.likes))) {
        payload = parsed;
      } else if (Array.isArray(parsed) && parsed.length) {
        payload = { likes: [], comments: parsed };
      } else {
        const plain = String(raw || '').replace(/^```[\s\S]*?\n|```$/g, '').trim();
        if (plain && plain.length <= 160 && plain[0] !== '{' && plain[0] !== '[') {
          const fallbackSpeaker = effectiveTarget || (author && !selfSet.has(author) ? author : ((participants[0] && participants[0].name) || '同伴'));
          payload = { likes: [], comments: [{ from: fallbackSpeaker, replyTo: myName, text: plain.replace(/^[^:：\n]{1,16}[:：]\s*/, '') }] };
        }
      }
      if (payload && ((Array.isArray(payload.comments) && payload.comments.length) || (Array.isArray(payload.likes) && payload.likes.length))) {
        deliverStaggeredCrowdReactions('moments', ovKey, payload, { delays: [350, 1750, 3300, 4800] });
      } else {
        ui.feedErr = { kind: 'moments', msg: '动态评论副 API 返回格式无法解析，可重试或改走主聊天。', fallbackText: mainFallbackText };
      }
    }).catch(err => {
      if (_phoneCleaned || getChatKey() !== originChatKey) return;
      ui.feedErr = {
        kind: 'moments',
        msg: '动态评论副 API 失败：' + (err && err.message ? err.message : String(err)),
        fallbackText: mainFallbackText,
      };
    }).finally(() => {
      delete _momentCmtLocks[ovKey];
      if (ui.momentCmtBusyKey === ovKey) ui.momentCmtBusyKey = '';
      finishFeedRender('moments');
    });
  }

  function triggerCrowdReactions(kind, postRef) {
    if (_phoneCleaned || !postRef || !postRef.ovKey) return;
    const sd = readStatData();
    const fullText = `${postRef.title || ''} ${postRef.content || ''}`.trim();
    const peers = pickCrowdPeers(fullText, sd, postRef.author);
    const curReg = getSafeRegionName(sd);
    if (!isSubApiReady()) {
      const localRes = buildLocalCrowdReactions(kind, postRef, peers, sd);
      deliverStaggeredCrowdReactions(kind, postRef.ovKey, localRes);
      return;
    }
    const originChatKey = getChatKey();
    const peerDesc = peers.map(p => `${p.name}(${p.mentioned ? '被@点名必回,' : ''}好感:${p.fav != null ? p.fav : '未知'}${p.rel ? ',关系:' + p.rel : ''})`).join('；');
    const sysBaseCrowd = `你是《${getCardTitle()}》小手机「${kind === 'forum' ? '匿名论坛跟帖' : '朋友圈围观'}」群像互动生成器。请根据正文与角色好感度生成 2~4 条鲜活的点赞与评论（被@点名角色必须回复；高好感可护短/吃醋/嘴硬，同伴间可互相拌嘴拆台）。只输出纯 JSON 对象：{"likes":["角色A","角色B"],"comments":[{"from":"角色A","replyTo":"","text":"15~45字口语评论"},{"from":"角色B","replyTo":"角色A","text":"15~45字互怼或接梗"}]}。不要输出多余文字。`;
    const sys = composeSystemPrompt('crowd', sysBaseCrowd, sd);
    const usr = `当前大区：${curReg}\n发布者：${postRef.author || '主角'}\n${postRef.title ? '标题：' + postRef.title + '\n' : ''}正文：${String(postRef.content || '').slice(0, 220)}\n候选互动角色：${peerDesc}`;
    callSubApi([{ role: 'system', content: sys }, { role: 'user', content: usr }], { maxTokens: 420 }).then(raw => {
      if (_phoneCleaned || getChatKey() !== originChatKey) return;
      const obj = parseLooseJson(raw);
      if (obj && typeof obj === 'object' && (Array.isArray(obj.comments) || Array.isArray(obj.likes))) {
        deliverStaggeredCrowdReactions(kind, postRef.ovKey, obj);
      } else {
        deliverStaggeredCrowdReactions(kind, postRef.ovKey, buildLocalCrowdReactions(kind, postRef, peers, sd));
      }
    }).catch(err => {
      if (_phoneCleaned || getChatKey() !== originChatKey) return;
      if (err && err._isAborted) return;
      deliverStaggeredCrowdReactions(kind, postRef.ovKey, buildLocalCrowdReactions(kind, postRef, peers, sd));
    });
  }

  function triggerDirectedEventFeed(eventType, info) {
    if (_phoneCleaned) return;
    const sd = readStatData();
    const isolated = isWorldIsolated(sd);
    const curReg = String((info && info.to) || '').trim() || getSafeRegionName(sd);
    const curTime = String((sd && sd.世界 && sd.世界.时间段) || nowTimeLabel()).trim() || nowTimeLabel();
    const peers = pickCrowdPeers('', sd, '');
    const p0 = (peers[0] && peers[0].name) || getFallbackNpcName(sd, 0);
    const p1 = (peers[1] && peers[1].name) || getFallbackNpcName(sd, 1);

    const applyLocalDirected = () => {
      const loc = loadLocal();
      if (eventType === 'battle') {
        const outcome = String((info && info.outcome) || '胜利').trim();
        const fItem = {
          _id: 'dirb_' + Date.now(),
          版块: curReg,
          标题: `【战后热议】刚刚${curReg}那场交锋打完了？（${outcome}）`,
          楼主: p1,
          热度: 88,
          内容: `刚在频段里看到战局尘埃落定（${outcome}），现场波纹一下子平息了！有没有在附近围观的说说刚才那波操作？`,
          回复: [`${p0}：人没事就好，收尾之后记得早点休息。`],
          _local: true,
        };
        loc.forumCache.push(fItem);
        loc.forumCache = loc.forumCache.slice(-30);
        loc.lastFeedAt.forum = Date.now();
        loc.lastFeedMode.forum = 'local';
        saveLocal(loc);
        if (!ui.open || ui.appId !== 'forum') setBadge('forum', Math.min(99, (Number(badges.forum) || 0) + 1));
        finishFeedRender('forum');
      } else if (eventType === 'region') {
        const fromReg = String((info && info.from) || '').trim();
        const mItem = {
          _id: 'dirr_' + Date.now(),
          发布者: p0,
          大区: curReg,
          时间: curTime,
          内容: `终端定位刚跳到「${curReg}」${fromReg ? '（刚从' + fromReg + '过来）' : ''}！欢迎抵达本区，这边的特色街区和委托板都刷新啦，有空一起逛逛？`,
          点赞: [p1],
          评论: [`${p1}：迎新打卡+1，记得看看天穹热搜最新风向！`],
          _local: true,
        };
        loc.momentsCache.push(mItem);
        loc.momentsCache = loc.momentsCache.slice(-30);
        loc.lastFeedAt.moments = Date.now();
        loc.lastFeedMode.moments = 'local';
        saveLocal(loc);
        if (!ui.open || ui.appId !== 'moments') setBadge('moments', Math.min(99, (Number(badges.moments) || 0) + 1));
        finishFeedRender('moments');
      }
    };

    if (!isSubApiReady()) {
      applyLocalDirected();
      return;
    }

    const originChatKey = getChatKey();
    if (eventType === 'battle') {
      const outcome = String((info && info.outcome) || '胜利').trim();
      const sysBase = `你是《${getCardTitle()}》小手机「战后热议」生成器。结合刚结束的战斗结果与当前大区，生成 1 条热议论坛帖。只输出纯 JSON 对象：{"版块":"大区名","标题":"不超过22字","楼主":"角色或匿名","热度":92,"内容":"40~85字","回复":["角色A：简短关心或吐槽","路人：吃瓜"]}。不要输出多余文字。`;
      const sys = composeSystemPrompt('forum', sysBase, sd);
      const usr = `当前大区：${curReg}，战局结果：${outcome}，常见同伴：${peers.map(p => p.name).join('、')}`;
      callSubApi([{ role: 'system', content: sys }, { role: 'user', content: usr }], { maxTokens: 320 }).then(raw => {
        if (_phoneCleaned || getChatKey() !== originChatKey) return;
        const obj = parseLooseJson(raw);
        if (!obj || typeof obj !== 'object' || !obj.标题) { applyLocalDirected(); return; }
        const loc = loadLocal();
        loc.forumCache.push({
          _id: 'dirb_' + Date.now(),
          版块: String(obj.版块 || curReg).trim(),
          标题: String(obj.标题).trim(),
          楼主: String(obj.楼主 || p1).trim(),
          热度: Math.max(50, Number(obj.热度) || 90),
          内容: String(obj.内容 || obj.标题).trim(),
          回复: Array.isArray(obj.回复) ? obj.回复.map(String).slice(0, 4) : [],
        });
        loc.forumCache = loc.forumCache.slice(-30);
        loc.lastFeedAt.forum = Date.now();
        loc.lastFeedMode.forum = 'sub';
        saveLocal(loc);
        if (!ui.open || ui.appId !== 'forum') setBadge('forum', Math.min(99, (Number(badges.forum) || 0) + 1));
        finishFeedRender('forum');
      }).catch(err => {
        if (_phoneCleaned || getChatKey() !== originChatKey) return;
        if (err && err._isAborted) return;
        applyLocalDirected();
      });
    } else if (eventType === 'region') {
      const fromReg = String((info && info.from) || '').trim();
      const sysBase = `你是《${getCardTitle()}》小手机「抵区迎新」动态生成器。主角刚抵达新大区，请以本区同伴口吻生成 1 条鲜活迎新动态。只输出纯 JSON 对象：{"发布者":"角色名","大区":"新大区名","时间":"时段","内容":"30~75字迎新动态","点赞":["角色A"],"评论":["角色B：简短欢迎"]}。不要输出多余文字。`;
      const sys = composeSystemPrompt('moments', sysBase, sd);
      const usr = `新抵达大区：${curReg}${fromReg ? '（原大区：' + fromReg + '）' : ''}，时段：${curTime}，常见同伴：${peers.map(p => p.name).join('、')}`;
      callSubApi([{ role: 'system', content: sys }, { role: 'user', content: usr }], { maxTokens: 300 }).then(raw => {
        if (_phoneCleaned || getChatKey() !== originChatKey) return;
        const obj = parseLooseJson(raw);
        if (!obj || typeof obj !== 'object' || !obj.内容) { applyLocalDirected(); return; }
        const loc = loadLocal();
        loc.momentsCache.push({
          _id: 'dirr_' + Date.now(),
          发布者: String(obj.发布者 || p0).trim(),
          大区: String(obj.大区 || curReg).trim(),
          时间: String(obj.时间 || curTime).trim(),
          内容: String(obj.内容).trim(),
          点赞: Array.isArray(obj.点赞) ? obj.点赞.map(String).slice(0, 6) : [],
          评论: Array.isArray(obj.评论) ? obj.评论.map(String).slice(0, 4) : [],
        });
        loc.momentsCache = loc.momentsCache.slice(-30);
        loc.lastFeedAt.moments = Date.now();
        loc.lastFeedMode.moments = 'sub';
        saveLocal(loc);
        if (!ui.open || ui.appId !== 'moments') setBadge('moments', Math.min(99, (Number(badges.moments) || 0) + 1));
        finishFeedRender('moments');
      }).catch(err => {
        if (_phoneCleaned || getChatKey() !== originChatKey) return;
        if (err && err._isAborted) return;
        applyLocalDirected();
      });
    }
  }

  function checkRegionChangeFeed(sd) {
    if (_phoneCleaned || (P && P.__njBattleOpen)) return;
    const curReg = String((sd && sd.世界 && sd.世界.当前大区) || '').trim();
    if (!curReg) return;
    const loc = loadLocal();
    const prevReg = String(loc.lastKnownRegion || '').trim();
    if (!prevReg) {
      loc.lastKnownRegion = curReg;
      saveLocal(loc);
      return;
    }
    if (prevReg !== curReg) {
      loc.lastKnownRegion = curReg;
      saveLocal(loc);
      triggerDirectedEventFeed('region', { from: prevReg, to: curReg });
    }
  }

  function maybeAutoRefreshFeeds(reason, targetKind) {
    if (_phoneCleaned) return;
    if (P && P.__njBattleOpen) return;
    if (doc && doc.hidden) return;
    const tg = loadToggles();
    const fa = (tg && tg.feedAuto) ? tg.feedAuto : DEF_FEED_AUTO;
    if (!fa.enabled) return;

    const activeTargets = LIVE_FEED_APPS.filter(k => fa[k] !== false && isAppEnabled(k));
    if (!activeTargets.length) return;

    if (reason === 'floor') {
      if (!fa.onFloor) return;
      const sd = readStatData();
      const sig = getFloorSignature(sd);
      const curFloorCount = getCurrentFloorCount();
      const loc = loadLocal();
      if (loc.lastFloorSig === sig) return;
      const step = getFeedFloorStep();
      const prevFloor = Math.max(0, Number(loc.lastFeedFloorCount) || 0);
      if (curFloorCount > 0) {
        if (curFloorCount < prevFloor) {
          loc.lastFloorSig = sig;
          loc.lastFeedFloorCount = curFloorCount;
          saveLocal(loc);
          return;
        }
        if ((curFloorCount - prevFloor) < step) {
          loc.lastFloorSig = sig;
          saveLocal(loc);
          return;
        }
      }
      const now = Date.now();
      const cdMs = getFeedCooldownMs();
      const readyTargets = activeTargets.filter(k => {
        const lastTs = Number((loc.lastFeedAt && loc.lastFeedAt[k]) || 0);
        return !lastTs || (now - lastTs) >= cdMs;
      });
      if (!readyTargets.length) return;
      loc.lastFloorSig = sig;
      if (curFloorCount > 0) loc.lastFeedFloorCount = curFloorCount;
      saveLocal(loc);
      readyTargets.forEach(k => refreshLivingModule(k, { reason: 'floor' }));
      return;
    }
    if (reason === 'open' || reason === 'poll') {
      if (reason === 'open' && !fa.onOpen) return;
      if (reason === 'poll' && (!ui.open || !(Number(fa.pollMin) > 0))) return;
      const sd = readStatData();
      const loc = loadLocal();
      const curDigest = computeFeedStateDigest(sd);
      const now = Date.now();
      const cdMs = getFeedCooldownMs();
      const pollFloorMs = Math.max(cdMs * 4, 600000);
      const subReady = isSubApiReady();
      const shouldAllow = (k) => {
        if (k !== 'moments' && k !== 'forum' && k !== 'news') return true;
        const cacheKey = k === 'moments' ? 'momentsCache' : (k === 'forum' ? 'forumCache' : 'newsCache');
        const arr = Array.isArray(loc[cacheKey]) ? loc[cacheKey] : [];
        if (!arr.length) return true;
        if (subReady && arr.every(it => it && it._local)) return true;
        const lastDig = (loc.lastFeedDigest && typeof loc.lastFeedDigest === 'object') ? String(loc.lastFeedDigest[k] || '') : '';
        if (curDigest !== lastDig) return true;
        if (reason === 'poll') {
          const lastTs = Number((loc.lastFeedAt && loc.lastFeedAt[k]) || 0);
          if (!lastTs || (now - lastTs) >= pollFloorMs) return true;
        }
        return false;
      };
      if (reason === 'open') {
        if (LIVE_FEED_APPS.includes(targetKind) && fa[targetKind] !== false && isAppEnabled(targetKind) && shouldAllow(targetKind)) {
          refreshLivingModule(targetKind, { reason: 'open' });
        }
        return;
      }
      if (LIVE_FEED_APPS.includes(ui.appId) && fa[ui.appId] !== false && isAppEnabled(ui.appId)) {
        if (shouldAllow(ui.appId)) refreshLivingModule(ui.appId, { reason: 'poll' });
      } else {
        activeTargets.forEach(k => { if (shouldAllow(k)) refreshLivingModule(k, { reason: 'poll' }); });
      }
    }
  }

  function syncFeedPollTimer() {
    if (_feedPollTimer) { clearInterval(_feedPollTimer); _feedPollTimer = 0; }
    if (_phoneCleaned || !ui.open) return;
    const tg = loadToggles();
    const fa = (tg && tg.feedAuto) ? tg.feedAuto : DEF_FEED_AUTO;
    const min = Number(fa.pollMin) || 0;
    if (!fa.enabled || min <= 0) return;
    const ms = Math.max(60000, Math.round(min * 60000));
    _feedPollTimer = setInterval(() => {
      if (_phoneCleaned || !ui.open || (doc && doc.hidden) || (P && P.__njBattleOpen)) return;
      maybeAutoRefreshFeeds('poll');
    }, ms);
  }

  function registerApp(id, spec) {
    if (!id || !spec || typeof spec.render !== 'function') return false;
    const item = Object.assign({ title: id, icon: SVG.chat, order: 100 }, spec, { id: String(id) });
    const idx = apps.findIndex(a => a.id === item.id);
    if (idx >= 0) apps[idx] = item;
    else apps.push(item);
    apps.sort((a, b) => (Number(a.order) || 100) - (Number(b.order) || 100));
    if (ui.open) render();
    return true;
  }

  function unmountAppById(id) {
    const key = String(id || '');
    if (!key) return;
    const app = apps.find(a => a.id === key);
    if (app && typeof app.onUnmount === 'function') {
      try { app.onUnmount(); } catch (_) {}
    }
  }

  function switchAppId(nextId) {
    const target = String(nextId || 'chat');
    if (ui.open && ui.appId && ui.appId !== target) {
      unmountAppById(ui.appId);
    }
    ui.appId = target;
  }

  function unregisterApp(id) {
    const key = String(id);
    const idx = apps.findIndex(a => a.id === key);
    if (idx < 0) return false;
    if (ui.open && ui.appId === key) unmountAppById(key);
    apps.splice(idx, 1);
    if (ui.appId === key && apps.length) ui.appId = apps[0].id;
    if (ui.open) render();
    return true;
  }

  function openPhone(appId, params) {
    if (appId && apps.some(a => a.id === String(appId))) switchAppId(String(appId));
    if (params && params.peer) ui.chatPeer = String(params.peer);
    if (ui.appId === 'chat') {
      if ((params && params.peer) || ui.chatPeer) badges.chat = 0;
      else badges.chat = Math.min(Math.max(0, Number(badges.chat) || 0), getDmUnread(readStatData() || {}, loadLocal()));
    }
    if (ui.appId === 'news') {
      markNewsAlertsSeen();
    }
    if (LIVE_FEED_APPS.includes(ui.appId)) {
      badges[ui.appId] = 0;
      maybeAutoRefreshFeeds('open', ui.appId);
    }
    ui.open = true;
    syncFeedPollTimer();
    const sh = doc.getElementById(SHELL_ID);
    if (sh) delete sh.dataset.njpPosInit;
    render();
  }

  let _resizeTimer = 0;
  let _evRefreshTimer = 0;
  let _inputRenderTimer = 0;
  let _idleFeedTimer = 0;
  let _lastDockHtml = '';

  function clearPhoneTimers() {
    if (callTimerId) { clearInterval(callTimerId); callTimerId = null; }
    stopDmWaitTimer();
    if (_evRefreshTimer) { clearTimeout(_evRefreshTimer); _evRefreshTimer = 0; }
    if (_resizeTimer) { clearTimeout(_resizeTimer); _resizeTimer = 0; }
    if (_feedPollTimer) { clearInterval(_feedPollTimer); _feedPollTimer = 0; }
    if (_inputRenderTimer) { clearTimeout(_inputRenderTimer); _inputRenderTimer = 0; }
    if (_idleFeedTimer) { clearTimeout(_idleFeedTimer); _idleFeedTimer = 0; }
  }

  function destroyShellContent() {
    _lastDockHtml = '';
    const sh = doc.getElementById(SHELL_ID);
    if (sh) {
      if (!sh.classList.contains('njp-hidden')) sh.classList.add('njp-hidden');
      if (sh.innerHTML) sh.innerHTML = '';
    }
  }

  function closePhone() {
    if (ui.open) unmountAppById(ui.appId);
    ui.open = false;
    ui.settingsOpen = false;
    if (ui.call && ui.call.active) endCall();
    clearPhoneTimers();
    closeLightbox();
    destroyShellContent();
  }

  let _isRendering = false;

  function syncDockBadgesDom() {
    if (!ui.open || _phoneCleaned) return;
    const sh = doc.getElementById(SHELL_ID);
    if (!sh || !sh.querySelectorAll) return;
    const sd = readStatData() || {};
    const loc = loadLocal();
    const dmUnread = getDmUnread(sd, loc);
    const btns = sh.querySelectorAll('.njp-dock-btn[data-app]');
    for (let i = 0; i < btns.length; i++) {
      const btn = btns[i];
      const appId = btn.dataset ? btn.dataset.app : '';
      if (!appId) continue;
      const cnt = appId === 'chat' ? dmUnread : (Number(badges[appId]) || 0);
      let dot = btn.querySelector('.njp-dock-dot');
      if (cnt > 0) {
        const txt = cnt > 99 ? '99+' : String(cnt);
        if (!dot) {
          dot = doc.createElement('span');
          dot.className = 'njp-dock-dot';
          btn.appendChild(dot);
        }
        if (dot.textContent !== txt) dot.textContent = txt;
      } else if (dot) {
        dot.remove();
      }
    }
    _lastDockHtml = '';
  }

  function setBadge(appId, count) {
    const key = String(appId);
    if (!isAppEnabled(key)) {
      if (badges[key]) {
        badges[key] = 0;
        updateFabBadge();
      }
      return;
    }
    const next = Math.max(0, Number(count) || 0);
    if (badges[key] === next) return;
    badges[key] = next;
    updateFabBadge();
    if (ui.open && !_isRendering) {
      if (isPhoneEditProtected()) {
        _pendingFeedRender = true;
        syncDockBadgesDom();
      } else {
        render();
      }
    }
  }

  let _lastFabSig = '';
  let _lastWorldAlertAt = 0;
  let _dirtyPhoneDuringBattle = false;
  let _dirtyPhoneVpDuringBattle = false;

  function updateFabBadge(opts) {
    if (P && P.__njBattleOpen) {
      _dirtyPhoneDuringBattle = true;
      return;
    }
    const fab = doc.getElementById(FAB_ID);
    const sd = readStatData();
    const now = Date.now();
    const skipWorldSync = Boolean(opts && opts.skipWorldSync) || (now < _clearBadgesOptimisticUntil);
    if (!skipWorldSync && (ui.open || (now - _lastWorldAlertAt) >= 800)) {
      _lastWorldAlertAt = now;
      syncWorldSimAlerts(sd);
    }
    if (!fab) return;
    const cnt = getUnreadTotal(sd);
    const dmUnread = getDmUnread(sd, loadLocal());
    const theme = isDarkBg() ? 'dark' : 'light';
    const isAncient = isAncientOrNoTerminalIso(sd);
    const brandName = getShellBrandName(sd);
    const suppressBubble = ((P.innerWidth || 999) <= 440) && Boolean(P.__njMcapAlertActive);
    const sig = `${cnt}|${dmUnread}|${theme}|${brandName}|${isAncient ? 1 : 0}|${suppressBubble ? 1 : 0}`;
    if (sig === _lastFabSig) return;
    _lastFabSig = sig;
    fab.title = brandName + '（支持全屏自由拖拽）';
    fab.setAttribute('data-suppress-bubble', suppressBubble ? '1' : '0');
    fab.setAttribute('data-ancient', isAncient ? '1' : '0');
    const iconEl = fab.querySelector('.njp-fab-icon');
    if (iconEl) iconEl.innerHTML = isAncient ? SVG.letter : SVG.phone;
    const b = fab.querySelector('.njp-fab-badge');
    if (b) {
      b.textContent = cnt > 99 ? '99+' : String(cnt);
      b.classList.toggle('hidden', cnt <= 0);
    }
    const bub = fab.querySelector('.njp-fab-bubble');
    if (bub && suppressBubble) bub.classList.add('hidden');
    fab.setAttribute('data-theme', theme);
    try {
      P.__njPhoneUnread = { total: cnt, dm: dmUnread, ts: now };
      P.dispatchEvent(new CustomEvent('nj:phone-unread', { detail: { total: cnt, dm: dmUnread } }));
      if (P.ChordHost && typeof P.ChordHost.emit === 'function') {
        P.ChordHost.emit('phone:unread', { total: cnt, dm: dmUnread });
      } else if (P.ChordHost && P.ChordHost.events && typeof P.ChordHost.events.emit === 'function') {
        P.ChordHost.events.emit('phone:unread', { total: cnt, dm: dmUnread });
      }
    } catch (e) {
      console.warn('[ChordPhone] updateFabBadge emit failed:', e);
    }
  }

  // ---------- 内置 App ----------
  registerApp('chat', {
    title: '私信',
    icon: SVG.chat,
    order: 10,
    render(ctx) {
      const dm = (ctx.sd.终端 && ctx.sd.终端.私信 && typeof ctx.sd.终端.私信 === 'object') ? ctx.sd.终端.私信 : {};
      const subMap = (ctx.loc && ctx.loc.subThreads && typeof ctx.loc.subThreads === 'object') ? ctx.loc.subThreads : {};
      const storyMap = (loadToggles().syncStoryDmToPhone !== false && ctx.loc && ctx.loc.storyDmMirror && typeof ctx.loc.storyDmMirror === 'object') ? ctx.loc.storyDmMirror : {};
      const peerSet = new Set(Object.keys(dm).concat(Object.keys(storyMap), Object.keys(subMap)));
      const peers = Array.from(peerSet);
      const apiCfg = loadApiCfg();
      const curTg = loadToggles();
      const usePreset = isDmPresetMode(curTg);
      const useSub = !usePreset && isSubApiReady(apiCfg);
      const dmBusy = isDmInstantReplyReady(apiCfg, curTg) && ui.subThinking;
      if (ui.chatPeer) {
        const mvuMsgs = Array.isArray(dm[ui.chatPeer]) ? dm[ui.chatPeer] : [];
        const storyMsgs = Array.isArray(storyMap[ui.chatPeer]) ? storyMap[ui.chatPeer] : [];
        let locDirty = false;
        if (mvuMsgs.length > Number(ctx.loc.readCounts[ui.chatPeer] || 0)) {
          ctx.loc.readCounts[ui.chatPeer] = mvuMsgs.length;
          locDirty = true;
        }
        if (markStoryPeerRead(ctx.loc, ui.chatPeer, storyMsgs)) {
          locDirty = true;
        }
        if (locDirty) {
          saveLocal(ctx.loc);
          updateFabBadge({ skipWorldSync: true });
        }
        if (mvuMsgs.some(m => m && typeof m === 'object' && m.已读 === false)) {
          const curPeer = ui.chatPeer;
          writeLatestStat(d => {
            if (!d || !d.终端 || !d.终端.私信 || !Array.isArray(d.终端.私信[curPeer])) return false;
            let chg = false;
            d.终端.私信[curPeer].forEach(m => { if (m && typeof m === 'object' && m.已读 === false) { m.已读 = true; chg = true; } });
            return chg;
          });
        }
        const allMsgs = getMergedPeerMsgs(ui.chatPeer, ctx.sd, ctx.loc);
        const msgs = allMsgs.length > 45 ? allMsgs.slice(-45) : allMsgs;
        const heroName = ctx.sd.主角 && ctx.sd.主角.姓名;
        const isGroupChat = /群|茶话|频道|议会|小队/.test(ui.chatPeer) || msgs.some(x => {
          if (!x || !x.发送者) return false;
          const s = String(x.发送者);
          return s !== '主角' && s !== '我' && s !== heroName && s !== ui.chatPeer;
        });
        const bubbles = msgs.length ? msgs.map(m => {
          const isMe = m && (m.发送者 === '主角' || m.发送者 === heroName || m.发送者 === '我');
          const sender = String((m && m.发送者) || ui.chatPeer);
          const showSender = !isMe && (isGroupChat || sender !== ui.chatPeer);
          const specialHtml = renderSpecialCard(m && m.内容);
          if (specialHtml) {
            return `<div class="njp-msg-row${isMe ? ' me' : ''}">${isMe ? '' : renderAvatar(sender, ctx.sd, 'sm', '微笑')}<div class="njp-msg-col">${showSender ? `<div class="njp-muted" style="font-weight:700">${esc(sender)}</div>` : ''}${specialHtml}${m && m.时间 ? `<span class="njp-muted">${esc(m.时间)}</span>` : ''}</div></div>`;
          }
          const parsed = parseStickerFromMsg(m, isMe ? ui.chatPeer : sender);
          const stickerHtml = parsed.sticker ? renderStickerCard(parsed.sticker, ctx.sd) : '';
          const textHtml = parsed.text ? `<div class="njp-bubble${isMe ? ' me' : ''}">${showSender ? `<div style="font-weight:700;font-size:11px;margin-bottom:2px">${esc(sender)}</div>` : ''}${esc(parsed.text)}</div>` : (showSender ? `<div class="njp-muted" style="font-weight:700">${esc(sender)}</div>` : '');
          const avMood = parsed.sticker ? parsed.sticker.mood : '微笑';
          return `<div class="njp-msg-row${isMe ? ' me' : ''}">${isMe ? '' : renderAvatar(sender, ctx.sd, 'sm', avMood)}<div class="njp-msg-col">${textHtml}${stickerHtml}${m && m.时间 ? `<span class="njp-muted">${esc(m.时间)}</span>` : ''}</div></div>`;
        }).join('') : '<div class="njp-empty">还没有历史讯息，发一句打招呼吧。</div>';

        const statusHtml = (ui.subThinking ? `<div class="njp-banner-ok" style="display:flex;align-items:center;justify-content:space-between;gap:8px"><span id="njp-dm-wait-text">${esc(formatDmWaitText(ui.dmWait))}</span><button type="button" class="njp-btn sm" data-njp="dm-cancel-gen">中止</button></div>` : '')
          + (ui.subError ? `<div class="njp-banner-err"><div>${esc(ui.subError.msg)}</div><div class="njp-row" style="flex-wrap:wrap;gap:5px">${ui.subError.retryPayload ? '<button type="button" class="njp-btn pri sm" data-njp="dm-retry-gen">重试</button>' : ''}${ui.subError.partialText ? '<button type="button" class="njp-btn sm" data-njp="dm-adopt-partial">采纳已收</button>' : ''}${ui.subError.fallbackText ? '<button type="button" class="njp-btn sm" data-njp="fallback-main-send">改走主聊天</button>' : ''}<button type="button" class="njp-btn sm" data-njp="sub-err-close">忽略</button></div></div>` : '');

        let drawerHtml = '';
        if (ui.stickerOpen) {
          ensureDiffManifest();
          if (diffManifestState === 'loading' || diffManifestState === 'idle') {
            drawerHtml = '<div class="njp-sticker-drawer"><div class="njp-muted">正在加载差分表情库…</div></div>';
          } else if (!diffManifest || !Object.keys(diffManifest).length) {
            drawerHtml = '<div class="njp-sticker-drawer"><div class="njp-muted">未检测到本地差分表情清单（/img/chord_diff/manifest.json）。</div></div>';
          } else {
            const charList = Object.keys(diffManifest).filter(k => diffManifest[k] && Object.keys(diffManifest[k]).length > 0);
            let curChar = ui.stickerChar && diffManifest[ui.stickerChar] ? ui.stickerChar : (diffManifest[ui.chatPeer] ? ui.chatPeer : (charList[0] || ''));
            ui.stickerChar = curChar;
            const moods = curChar && diffManifest[curChar] ? Object.keys(diffManifest[curChar]) : [];
            const root = getDiffRoot();
            const encChar = encodeURIComponent(curChar);
            const charOpts = charList.map(c => `<option value="${esc(c)}"${c === curChar ? ' selected' : ''}>${esc(c)}</option>`).join('');
            const tiles = moods.map(md => {
              const chain = buildAvatarChain(curChar, md, ctx.sd);
              const ext = diffManifest[curChar][md];
              const fallbackSrc = `${root}/${encChar}/${encodeURIComponent(md)}.${ext}`;
              const src = chain.shift() || fallbackSrc;
              const fbAttr = chain.length ? ` data-njp-fb="${esc(encodeFbList(chain))}"` : '';
              return `<button type="button" class="njp-sticker-tile" data-njp="sticker-send" data-char="${esc(curChar)}" data-mood="${esc(md)}" title="点击暂存，随文字一起发送"><img data-njp-av="1" data-njp-avk="${esc(curChar + '::' + md)}" src="${esc(src)}"${fbAttr} alt="${esc(curChar + '·' + md)}" decoding="async"><span>${esc(md)}</span></button>`;
            }).join('');
            drawerHtml = `<div class="njp-sticker-drawer">
              <div class="njp-row">
                <select class="njp-sel" data-njp="sticker-char" style="width:auto;max-width:65%;padding:3px 6px;font-size:11.5px">${charOpts}</select>
                <span class="njp-muted">${moods.length} 款表情</span>
              </div>
              <div class="njp-sticker-grid">${tiles || '<div class="njp-muted">该角色暂无可用差分表情。</div>'}</div>
            </div>`;
          }
        } else if (ui.giftOpen) {
          const bagItems = extractBagItems(ctx.sd);
          const coins = Number((ctx.sd.主角 && ctx.sd.主角.弦币) || 0);
          const tabHtml = `<div style="display:flex;gap:6px">
            <button type="button" class="njp-chip${ui.giftTab === 'gift' ? ' on' : ''}" data-njp="gift-tab" data-tab="gift">🎁 闪送礼物</button>
            <button type="button" class="njp-chip${ui.giftTab === 'packet' ? ' on' : ''}" data-njp="gift-tab" data-tab="packet">🧧 弦币红包</button>
          </div>`;
          if (ui.giftTab === 'packet') {
            drawerHtml = `<div class="njp-sticker-drawer" style="max-height:none">
              <div class="njp-row">${tabHtml}<span class="njp-muted">余额 ${coins} 弦币</span></div>
              <input class="njp-inp" id="njp-packet-amt" type="number" min="1" placeholder="输入红包弦币金额（如：50）">
              <input class="njp-inp" id="njp-packet-note" placeholder="祝福语（选填，默认：一点心意）">
              <div class="njp-row"><span class="njp-muted">发送后触发对方抢红包反应</span><button type="button" class="njp-btn pri sm" data-njp="packet-send"${dmBusy ? ' disabled' : ''}>发红包</button></div>
            </div>`;
          } else {
            const chips = bagItems.length
              ? `<div style="display:flex;flex-wrap:wrap;gap:4px;max-height:66px;overflow-y:auto">${bagItems.map(it => `<button type="button" class="njp-chip" data-njp="gift-pick" data-item="${esc(it)}">${esc(it)}</button>`).join('')}</div>`
              : '<div class="njp-muted">背包暂无列出物品，可直接手填任意礼物名闪送。</div>';
            drawerHtml = `<div class="njp-sticker-drawer" style="max-height:none">
              <div class="njp-row">${tabHtml}<span class="njp-muted">背包 ${bagItems.length} 项</span></div>
              ${chips}
              <input class="njp-inp" id="njp-gift-item" placeholder="点选背包物品或手填礼物名…">
              <input class="njp-inp" id="njp-gift-note" placeholder="附言卡片（选填）">
              <div class="njp-row"><span class="njp-muted">同城即时闪送</span><button type="button" class="njp-btn pri sm" data-njp="gift-send"${dmBusy ? ' disabled' : ''}>闪送礼物</button></div>
            </div>`;
          }
        }

        let pendingStickerHtml = '';
        if (ui.pendingSticker && ui.pendingSticker.mood) {
          const ps = ui.pendingSticker;
          const psChain = buildAvatarChain(ps.char || '', ps.mood, ctx.sd);
          const psFirst = psChain.shift() || '';
          const psFb = psChain.length ? ` data-njp-fb="${esc(encodeFbList(psChain))}"` : '';
          const psLabel = ps.char ? `${ps.char} · ${ps.mood}` : ps.mood;
          pendingStickerHtml = `<div class="njp-sticker-pending">
            ${psFirst ? `<img data-njp-av="1" data-njp-avk="${esc((ps.char || '') + '::' + ps.mood)}" src="${esc(psFirst)}"${psFb} alt="${esc(psLabel)}" decoding="async">` : ''}
            <div class="njp-sticker-pending-meta">
              <span class="njp-sticker-pending-title">${esc(psLabel)}</span>
              <span class="njp-muted" style="font-size:10.5px">已暂存 · 写完文字后点发送一起发出</span>
            </div>
            <button type="button" class="njp-sticker-pending-clear" data-njp="sticker-pending-clear" title="移除暂存表情">×</button>
          </div>`;
        }
        const chanTip = usePreset
          ? '<span class="njp-chan-pill" title="点击右上角⚙可切换">✨ 酒馆预设（无痕）</span>'
          : (useSub
            ? '<span class="njp-chan-pill" title="点击右上角⚙可切换">⚡ 副API直连</span>'
            : `<label style="display:inline-flex;align-items:center;gap:3px;cursor:pointer"><input type="checkbox" data-njp="toggle-autosend" ${ctx.loc.autoSend !== false ? 'checked' : ''}>直发主聊</label>`);
        return `
          <div class="njp-chat-head">
            <button type="button" class="njp-btn sm" data-njp="chat-back" style="flex-shrink:0">←</button>
            <div class="njp-chat-peer">${renderAvatar(ui.chatPeer, ctx.sd, 'xs')}<span>${esc(ui.chatPeer)}</span></div>
            <div style="display:flex;gap:4px;flex-shrink:0">
              <button type="button" class="njp-btn sm" data-njp="chat-sync-story" title="约见面 / 浓缩最近私聊填入主输入框并收起">📍</button>
              <button type="button" class="njp-btn sm" data-njp="call-start" title="发起视频/语音通话">📞</button>
            </div>
          </div>
          ${statusHtml}
          <div class="njp-chat-stream">${bubbles}</div>
          <div class="njp-sendbar">
            ${drawerHtml}
            ${pendingStickerHtml}
            <div class="njp-chan-bar">${chanTip}</div>
            <div class="njp-send-row">
              <button type="button" class="njp-btn njp-ico-pill${ui.giftOpen ? ' pri' : ''}" data-njp="gift-toggle" title="闪送礼物与发红包">🎁</button>
              <button type="button" class="njp-btn njp-ico-pill${ui.stickerOpen ? ' pri' : ''}" data-njp="sticker-toggle" title="差分表情">☺</button>
              <textarea class="njp-ta njp-chat-inp" id="njp-chat-input" rows="1" placeholder="发消息给 ${esc(ui.chatPeer)}…">${esc(ui.chatDraft || '')}</textarea>
              <button type="button" class="njp-btn pri sm" data-njp="chat-send"${dmBusy ? ' disabled' : ''} style="height:34px;padding:0 12px;border-radius:17px;flex-shrink:0">发送</button>
            </div>
          </div>`;
      }
      const rosterOpts = getRosterNames(ctx.sd).slice(0, 40).map(n => `<option value="${esc(n)}">${esc(n)}</option>`).join('');
      const newBox = ui.chatNewOpen ? `
        <div class="njp-card" style="display:flex;flex-direction:column;gap:6px">
          <div style="font-weight:700">发起私信或新建群聊</div>
          <input class="njp-inp" id="njp-new-peer" list="njp-peer-dl" placeholder="输入联系人或群聊名称">
          <datalist id="njp-peer-dl">${rosterOpts}</datalist>
          <div class="njp-row"><button type="button" class="njp-btn sm" data-njp="chat-new-toggle">取消</button><button type="button" class="njp-btn pri sm" data-njp="chat-open-new">进入对话</button></div>
        </div>` : '';
      const rawInvites = (ctx.sd.终端 && Array.isArray(ctx.sd.终端.待处理邀约)) ? ctx.sd.终端.待处理邀约 : [];
      const pendingInvites = rawInvites.filter(inv => {
        if (!inv || typeof inv !== 'object') return false;
        const st = String(inv.状态 || '待处理').trim();
        return !st || st === '待处理' || st === '延后';
      });
      const inviteHtml = pendingInvites.length ? pendingInvites.slice(0, 5).map((inv, idx) => {
        const iid = String(inv.id || ('inv_' + idx)).trim();
        const rawSender = String(inv.发送者 || '').trim();
        const sender = rawSender ? (isKnownSender(rawSender, ctx.sd) ? rawSender : '匿名来信') : '匿名来信';
        const iType = String(inv.类型 || inv.渠道 || '邀约').trim();
        const summary = sanitizePhoneText(String(inv.公开摘要 || inv.摘要 || '有新消息待回应').trim());
        const due = String(inv.延后至日 || inv.截止日 || '').trim();
        const distTag = String(inv.大区 || '').trim();
        const memId = String(inv.memId || makeCalMemId('inv', iid)).trim();
        const isUnread = inv.已读 === false || inv.已读 === undefined;
        return `
        <div class="njp-card" style="display:flex;flex-direction:column;gap:6px;border-left:3px solid var(--nj-seal)">
          <div class="njp-row">
            <div style="display:flex;align-items:center;gap:7px;min-width:0">
              ${renderAvatar(sender, ctx.sd, 'sm')}
              <div style="min-width:0">
                <div style="font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(sender)} <span class="njp-chip on">${esc(iType)}</span></div>
                <div class="njp-muted">${esc(distTag)}${due ? (' · 截止 ' + esc(due)) : ''}${inv.状态 === '延后' ? ' · 已延后' : ''}</div>
              </div>
            </div>
            ${isUnread ? '<span class="njp-chip on">未读</span>' : ''}
          </div>
          <div style="white-space:pre-wrap">${esc(summary)}</div>
          <div style="display:flex;gap:5px;flex-wrap:wrap;justify-content:flex-end">
            <button type="button" class="njp-btn pri sm" data-njp="invite-accept" data-id="${esc(iid)}" data-mem="${esc(memId)}" data-peer="${esc(sender)}" data-sum="${esc(summary)}">⚡ 赴约</button>
            <button type="button" class="njp-btn sm" data-njp="invite-decline" data-id="${esc(iid)}" data-mem="${esc(memId)}" data-peer="${esc(sender)}" data-sum="${esc(summary)}">✋ 婉拒</button>
            <button type="button" class="njp-btn sm" data-njp="invite-postpone" data-id="${esc(iid)}" data-mem="${esc(memId)}" data-peer="${esc(sender)}">⏳ 延后</button>
            <button type="button" class="njp-btn sm" data-njp="invite-observe" data-id="${esc(iid)}" data-mem="${esc(memId)}" data-peer="${esc(sender)}">👁 旁观</button>
          </div>
        </div>`;
      }).join('') : '';
      const tipoffs = Array.isArray(ctx.loc.wsTipoffs) ? ctx.loc.wsTipoffs.filter(t => t && !t.dismissed) : [];
      const tipoffHtml = tipoffs.length ? tipoffs.slice(0, 4).map(t => `
        <div class="njp-card" style="display:flex;flex-direction:column;gap:6px;border-left:3px solid var(--nj-seal)">
          <div class="njp-row">
            <div style="display:flex;align-items:center;gap:7px;min-width:0">
              ${renderAvatar(t.peer, ctx.sd, 'sm')}
              <div style="min-width:0">
                <div style="font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(t.peer)} <span class="njp-chip on">${esc(t.role || '同区风声')}</span></div>
                <div class="njp-muted">${esc(t.district || '')} · ${esc(t.stage || '')} · ${esc(t.time || '')}</div>
              </div>
            </div>
            ${t.read ? '' : '<span class="njp-chip on">' + (t.mandatory ? '必发预警' : '新线报') + '</span>'}
          </div>
          <div style="white-space:pre-wrap">${esc(t.text || '')}</div>
          <div style="display:flex;gap:5px;flex-wrap:wrap;justify-content:flex-end">
            <button type="button" class="njp-btn pri sm" data-njp="tipoff-reply" data-id="${esc(t.id)}">⚡ 赴约切入</button>
            <button type="button" class="njp-btn sm" data-njp="tipoff-decline" data-id="${esc(t.id)}">✋ 婉拒</button>
            <button type="button" class="njp-btn sm" data-njp="tipoff-postpone" data-id="${esc(t.id)}">⏳ 延后</button>
            <button type="button" class="njp-btn sm" data-njp="tipoff-dismiss" data-id="${esc(t.id)}">👁 旁观</button>
          </div>
        </div>`).join('') : '';
      const peerItems = peers.map((peer, idx) => {
        const arr = getMergedPeerMsgs(peer, ctx.sd, ctx.loc);
        const last = arr[arr.length - 1] || {};
        const mvuArr = Array.isArray(dm[peer]) ? dm[peer] : [];
        const unread = getPeerUnreadCount(peer, mvuArr, ctx.loc, ctx.sd);
        const subArr = Array.isArray(subMap[peer]) ? subMap[peer] : [];
        const lastSub = subArr[subArr.length - 1];
        const ts = Number((last && (last._ts || last.ts)) || (lastSub && (lastSub._ts || lastSub.ts)) || 0);
        return { peer, arr, last, unread, ts, idx };
      }).sort((a, b) => {
        if ((b.unread > 0) !== (a.unread > 0)) return b.unread > 0 ? 1 : -1;
        if (b.unread !== a.unread) return b.unread - a.unread;
        if (b.ts !== a.ts) return b.ts - a.ts;
        if (b.arr.length !== a.arr.length) return b.arr.length - a.arr.length;
        return a.idx - b.idx;
      });
      const listHtml = peerItems.length ? peerItems.map(({ peer, last, unread }) => {
        const badgeText = unread > 99 ? '99+' : String(unread);
        return `<div class="njp-peer-row" data-njp="chat-open" data-peer="${esc(peer)}">
          ${renderAvatar(peer, ctx.sd, 'md')}
          <div class="njp-peer-mid">
            <div class="njp-peer-name">${esc(peer)}</div>
            <div class="njp-peer-prev">${esc(last.内容 || '暂无内容')}</div>
          </div>
          <div class="njp-peer-meta">
            <span class="njp-peer-time">${esc(last.时间 || '')}</span>
            ${unread > 0 ? `<span class="njp-peer-badge">${badgeText}</span>` : '<span></span>'}
          </div>
        </div>`;
      }).join('') : ((inviteHtml || tipoffHtml) ? '' : '<div class="njp-empty">暂无私信记录，点右上角「+ 新建」可联系任意角色或建群。</div>');
      return `
        <div class="njp-row"><strong>私信与群聊</strong><div style="display:flex;gap:5px"><button type="button" class="njp-btn sm" data-njp="clear-all-badges" title="一键清除全部未读红点（保留待处理邀约）">✓ 全部已读</button><button type="button" class="njp-btn sm" data-njp="chat-new-toggle">+ 新建私信/群聊</button></div></div>
        ${newBox}${inviteHtml}${tipoffHtml}${listHtml}`;
    },
  });

  registerApp('moments', {
    title: '动态',
    icon: SVG.moments,
    order: 20,
    render(ctx) {
      const list = getMergedMoments(ctx.sd, ctx.loc);
      const subReady = isSubApiReady();
      const myName = String((ctx.sd.主角 && ctx.sd.主角.姓名) || '主角').trim() || '主角';
      const roster = getRosterNames(ctx.sd);
      const quickAuthors = [myName, '匿名马甲'].concat(roster.slice(0, 3)).filter((v, i, a) => v && a.indexOf(v) === i);
      const errBox = (ui.feedErr && ui.feedErr.kind === 'moments')
        ? `<div class="njp-banner-err"><div>${esc(ui.feedErr.msg)}</div><div class="njp-row"><button type="button" class="njp-btn sm" data-njp="feed-err-close">忽略</button>${ui.feedErr.fallbackText ? '<button type="button" class="njp-btn pri sm" data-njp="feed-err-fallback">改走主聊天</button>' : ''}${!subReady ? '<button type="button" class="njp-btn pri sm" data-njp="settings-toggle">去配副 API</button>' : ''}</div></div>`
        : '';
      const subHint = (subReady && ui.momentsBusy)
        ? '<div class="njp-banner-ok">✨ 正在从独立副 API 拉取同伴新动态…</div>'
        : '';
      const composer = ui.momentNewOpen ? `
        <div class="njp-card" style="display:flex;flex-direction:column;gap:6px">
          <div style="display:flex;flex-wrap:wrap;gap:4px;align-items:center">
            <span class="njp-muted">身份：</span>
            ${quickAuthors.map(n => `<button type="button" class="njp-mini-act" data-njp="fill-inp" data-target="njp-moment-author" data-val="${esc(n)}">${esc(n)}</button>`).join('')}
          </div>
          <input class="njp-inp" id="njp-moment-author" list="njp-moment-authors" placeholder="发布者身份（留空=${esc(myName)}，支持匿名或任意NPC）">
          <datalist id="njp-moment-authors">${[myName, '匿名马甲'].concat(roster).filter((v, i, a) => v && a.indexOf(v) === i).map(n => `<option value="${esc(n)}"></option>`).join('')}</datalist>
          <textarea class="njp-ta" id="njp-moment-input" placeholder="发一条动态分享此刻见闻…"></textarea>
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            <input class="njp-inp" id="njp-moment-tags" placeholder="#话题标签（空格分隔，可选）" style="flex:1;min-width:120px">
            <input class="njp-inp" id="njp-moment-img" placeholder="图片 URL（可选，点图放大）" style="flex:1;min-width:120px">
          </div>
          <div class="njp-row"><button type="button" class="njp-btn sm" data-njp="moment-new-toggle">取消</button><button type="button" class="njp-btn pri sm" data-njp="moment-post">即时上墙发布</button></div>
        </div>` : '';
      const ordered = list.slice(-30).reverse().map((it, rIdx) => ({ it, idx: list.length - 1 - rIdx }));
      ordered.sort((a, b) => (b.it._pinned ? 1 : 0) - (a.it._pinned ? 1 : 0));
      const selfSet = new Set(['主角', '我', myName]);
      const renderCmtHtml = (raw, ovKey, idx) => {
        const meta = parseMomentCommentMeta(raw);
        if (meta.from) {
          const canReply = !selfSet.has(meta.from);
          const headHtml = meta.replyTo
            ? `<strong>${esc(meta.from)}</strong> 回复 <strong>${esc(meta.replyTo)}</strong>${esc(meta.sep || '：')}`
            : `<strong>${esc(meta.from)}</strong>${esc(meta.sep || '：')}`;
          if (canReply) {
            return `<div class="njp-cmt-item njp-cmt-replyable" data-njp="moment-reply-target" data-key="${esc(ovKey)}" data-idx="${idx}" data-target="${esc(meta.from)}" title="点击回复 ${esc(meta.from)}"><span class="njp-cmt-txt">${headHtml}${esc(meta.text)}</span><span class="njp-cmt-reply-tag">回复</span></div>`;
          }
          return `<div class="njp-cmt-item">${headHtml}${esc(meta.text)}</div>`;
        }
        return `<div class="njp-cmt-item">${esc(String(raw || ''))}</div>`;
      };
      const cards = ordered.map(({ it, idx }) => {
        const ovKey = it._ovKey || getMomentPostKey(it, idx);
        const likeKey = ovKey;
        const liked = !!ctx.loc.likes[likeKey];
        const baseLikes = it._likesOverride != null ? it._likesOverride : (Array.isArray(it.点赞) ? it.点赞.length : 0);
        const likes = baseLikes + (liked ? 1 : 0);
        const cmts = Array.isArray(it.评论) ? it.评论 : [];
        const replyTarget = (ui.momentReplyTo && ui.momentReplyTo.key === ovKey) ? String(ui.momentReplyTo.target || '').trim() : '';
        const isCmtBusy = ui.momentCmtBusyKey === ovKey;
        const inpPh = replyTarget
          ? `回复 @${replyTarget}（${subReady ? '副 API 直回评论区' : '未配副 API 将走正文'}）…`
          : (subReady ? '写评论（副 API 互动，点他人评论可回复）…' : '写一句评论（未配副 API 将走正文）…');
        const targetBar = replyTarget
          ? `<div class="njp-cmt-target-bar"><span>回复 <strong>@${esc(replyTarget)}</strong></span><button type="button" class="njp-hot-x" data-njp="moment-reply-clear" title="取消指定回复对象">×</button></div>`
          : '';
        return `<div class="njp-card njp-moment-card" style="display:flex;flex-direction:column;gap:7px;padding:11px 12px">
          <div class="njp-eyebrow">
            <span style="display:inline-flex;align-items:center;gap:4px;flex-wrap:wrap">
              ${it._pinned ? '<span class="njp-badge-pin">顶</span>' : ''}${it._hot ? '<span class="njp-badge-hot">爆</span>' : ''}
              <span>NO.${String(idx + 1).padStart(2, '0')} · ${esc(it.时间 || '此刻')}</span>
            </span>
            <span class="njp-admin-bar">
              ${it._local ? '<span class="njp-local-badge">本地速报</span>' : ''}${it.大区 ? `<span class="njp-skew-badge"><span>${esc(it.大区)}</span></span>` : ''}
              <details class="njp-card-more" data-njp="noop">
                <summary title="管理操作">⋯</summary>
                <div class="njp-card-more-pop">
                  <button type="button" class="njp-mini-act${it._pinned ? ' on' : ''}" data-njp="post-toggle-pin" data-key="${esc(ovKey)}" title="置顶">顶</button>
                  <button type="button" class="njp-mini-act${it._hot ? ' hot-on' : ''}" data-njp="post-toggle-hot" data-key="${esc(ovKey)}" title="加精爆">爆</button>
                  <button type="button" class="njp-mini-act${ui.editingPostKey === ovKey ? ' on' : ''}" data-njp="post-edit-open" data-kind="moments" data-key="${esc(ovKey)}" title="编辑">改</button>
                  <button type="button" class="njp-mini-act" data-njp="post-del" data-key="${esc(ovKey)}" title="删除/屏蔽">删</button>
                </div>
              </details>
            </span>
          </div>
          <div style="display:flex;align-items:center;gap:8px">
            ${renderAvatar(it.发布者, ctx.sd, 'sm')}
            <div style="flex:1;min-width:0"><strong style="font-size:13px">${esc(it.发布者 || '匿名')}</strong></div>
          </div>
          <div class="njp-moment-body">${esc(it.内容 || '')}</div>
          ${renderPostMediaAndTags(it, (it.发布者 || '动态') + ' 的配图')}
          ${renderPostEditForm(it, 'moments')}
          <div class="njp-act-bar">
            <button type="button" class="njp-act-btn${liked ? ' on' : ''}" data-njp="moment-like" data-k="${esc(likeKey)}">♥ 赞 ${likes}</button>
            <button type="button" class="njp-act-btn" data-njp="crowd-react" data-kind="moments" data-key="${esc(ovKey)}" data-author="${esc(it.发布者 || '')}" data-content="${esc(String(it.内容 || '').slice(0, 140))}">📣 吃瓜</button>
            <button type="button" class="njp-act-btn" data-njp="bring-to-story" data-kind="moments" data-author="${esc(it.发布者 || '同伴')}" data-content="${esc(String(it.内容 || '').slice(0, 120))}">💬 入剧情</button>
          </div>
          ${targetBar}
          <div class="njp-cmt-input-row">
            <input class="njp-inp" data-njp-cmt-inp="${idx}" data-key="${esc(ovKey)}" placeholder="${esc(inpPh)}">
            <button type="button" class="njp-btn sm" data-njp="moment-cmt" data-idx="${idx}" data-key="${esc(ovKey)}" data-author="${esc(it.发布者 || '')}"${isCmtBusy ? ' disabled' : ''}>${isCmtBusy ? '回复中…' : '评论'}</button>
          </div>
          ${isCmtBusy ? '<div class="njp-cmt-busy">✨ 同伴正在评论区回复（独立副 API）…</div>' : ''}
          ${cmts.length ? `<div class="njp-cmt-well">${cmts.map(c => renderCmtHtml(c, ovKey, idx)).join('')}</div>` : ''}
        </div>`;
      }).join('');
      const hasHotTopics = Array.isArray(ctx.loc.hotTopics) && ctx.loc.hotTopics.length > 0;
      return `
        <div class="njp-row" style="gap:5px;flex-wrap:wrap">
          <strong>同伴动态</strong>
          <div style="display:flex;gap:5px;flex-wrap:wrap;align-items:center">
            ${(!hasHotTopics && !ui.hotAddOpen) ? '<button type="button" class="njp-btn sm" data-njp="hot-topic-toggle" title="空降全服热搜词条">🔥 +热搜</button>' : ''}
            <button type="button" class="njp-btn sm" data-njp="feed-refresh" data-kind="moments"${ui.momentsBusy ? ' disabled' : ''}>${ui.momentsBusy ? '刷新中…' : '✨ 刷新'}</button>
            <button type="button" class="njp-btn sm" data-njp="moment-new-toggle">+ 发动态</button>
          </div>
        </div>
        ${renderHotTopicsBar(ctx.loc)}
        ${errBox}${subHint}${composer}${cards || '<div class="njp-empty">暂无动态，点「+ 发动态」抢先上墙。</div>'}`;
    },
  });

  registerApp('forum', {
    title: '论坛',
    icon: SVG.forum,
    order: 30,
    render(ctx) {
      const posts = getMergedForum(ctx.sd, ctx.loc);
      const subReady = isSubApiReady();
      const curReg = String((ctx.sd.世界 && ctx.sd.世界.当前大区) || '').trim();
      const myName = String((ctx.sd.主角 && ctx.sd.主角.姓名) || '主角').trim() || '主角';
      const roster = getRosterNames(ctx.sd);
      const quickAuthors = [myName, '匿名楼主'].concat(roster.slice(0, 3)).filter((v, i, a) => v && a.indexOf(v) === i);
      const customBoards = Array.isArray(ctx.loc.customBoards) ? ctx.loc.customBoards.filter(Boolean) : [];
      const customBoardSet = new Set(customBoards);
      const boardSet = new Set(['全部', '全区']);
      if (curReg) boardSet.add(curReg);
      customBoards.forEach(b => boardSet.add(String(b)));
      posts.forEach(p => { if (p && p.版块) boardSet.add(String(p.版块)); });
      const boards = Array.from(boardSet);
      let activePost = null;
      if (ui.forumPostKey) {
        activePost = posts.find((p, i) => (p._ovKey || ('f::' + getForumPostKey(p, i))) === ui.forumPostKey || getForumPostKey(p, i) === ui.forumPostKey) || null;
      }
      if (!activePost && ui.forumPostIdx >= 0 && posts[ui.forumPostIdx]) {
        activePost = posts[ui.forumPostIdx];
      }
      if (activePost) {
        const p = activePost;
        const ovKey = p._ovKey || ('f::' + getForumPostKey(p, ui.forumPostIdx));
        const reps = Array.isArray(p.回复) ? p.回复 : [];
        return `
          <div class="njp-row"><button type="button" class="njp-btn sm" data-njp="forum-back">← 列表</button><span class="njp-skew-badge"><span>${esc(p.版块 || '全区')}</span></span><span class="njp-muted">热度 ${Number(p.热度) || 10}</span></div>
          <div class="njp-card njp-forum-card" style="display:flex;flex-direction:column;gap:5px">
            <div class="njp-eyebrow">
              <span style="display:inline-flex;align-items:center;gap:4px">${p._pinned ? '<span class="njp-badge-pin">顶</span>' : ''}${p._hot ? '<span class="njp-badge-hot">爆</span>' : ''}<span>THREAD DETAIL</span>${p._local ? '<span class="njp-local-badge">本地速报</span>' : ''}</span>
              <span class="njp-admin-bar">
                <details class="njp-card-more" data-njp="noop">
                  <summary title="管理操作">⋯</summary>
                  <div class="njp-card-more-pop">
                    <button type="button" class="njp-mini-act${p._pinned ? ' on' : ''}" data-njp="post-toggle-pin" data-key="${esc(ovKey)}">顶</button>
                    <button type="button" class="njp-mini-act${p._hot ? ' hot-on' : ''}" data-njp="post-toggle-hot" data-key="${esc(ovKey)}">爆</button>
                    <button type="button" class="njp-mini-act${ui.editingPostKey === ovKey ? ' on' : ''}" data-njp="post-edit-open" data-kind="forum" data-key="${esc(ovKey)}">改</button>
                    <button type="button" class="njp-mini-act" data-njp="post-del" data-key="${esc(ovKey)}">删</button>
                  </div>
                </details>
              </span>
            </div>
            <div class="njp-forum-title">${esc(p.标题 || '无题')}</div>
            <div class="njp-muted">楼主：${esc(p.楼主 || '匿名')}</div>
            <div class="njp-moment-body">${esc(p.内容 || '')}</div>
            ${renderPostMediaAndTags(p, p.标题 || '帖子配图')}
            ${renderPostEditForm(p, 'forum')}
            <div class="njp-act-bar">
              <button type="button" class="njp-act-btn" data-njp="crowd-react" data-kind="forum" data-key="${esc(ovKey)}" data-author="${esc(p.楼主 || '')}" data-title="${esc(p.标题 || '')}" data-content="${esc(String(p.内容 || '').slice(0, 140))}">📣 吃瓜</button>
              <button type="button" class="njp-act-btn" data-njp="bring-to-story" data-kind="forum" data-author="${esc(p.楼主 || '楼主')}" data-title="${esc(p.标题 || '热帖')}" data-content="${esc(String(p.内容 || '').slice(0, 120))}">💬 入剧情</button>
            </div>
          </div>
          ${reps.length ? `<div class="njp-card njp-reply-list">${reps.map((r, i) => `<div class="njp-reply-item"><span class="njp-reply-no">#${i + 1}</span><span>${esc(r)}</span></div>`).join('')}</div>` : '<div class="njp-empty">暂无跟帖，来抢沙发。</div>'}
          <div class="njp-sendbar">
            <input class="njp-inp" id="njp-forum-reply" placeholder="写下回帖内容…">
            <div class="njp-row"><span class="njp-muted">发送后由 AI 接续吃瓜</span><button type="button" class="njp-btn pri sm" data-njp="forum-reply-send">跟帖回复</button></div>
          </div>`;
      }
      const errBox = (ui.feedErr && ui.feedErr.kind === 'forum')
        ? `<div class="njp-banner-err"><div>${esc(ui.feedErr.msg)}</div><div class="njp-row"><button type="button" class="njp-btn sm" data-njp="feed-err-close">忽略</button>${!subReady ? '<button type="button" class="njp-btn pri sm" data-njp="settings-toggle">去配副 API</button>' : ''}</div></div>`
        : '';
      const subHint = (subReady && ui.forumBusy)
        ? '<div class="njp-banner-ok">✨ 正在从独立副 API 拉取最新热帖…</div>'
        : '';
      const boardAddBox = ui.boardAddOpen ? `
        <div class="njp-card" style="display:flex;gap:5px;align-items:center">
          <input class="njp-inp" id="njp-custom-board-inp" placeholder="自建任意板块名（如：黑市瓜田、应援打榜）" style="flex:1;min-width:0">
          <button type="button" class="njp-btn pri sm" data-njp="forum-board-add">创建</button>
          <button type="button" class="njp-btn sm" data-njp="forum-board-toggle">取消</button>
        </div>` : '';
      const defaultBoard = (ui.forumBoard && ui.forumBoard !== '全部') ? ui.forumBoard : (curReg || '全区');
      const newForm = ui.forumNewOpen ? `
        <div class="njp-card" style="display:flex;flex-direction:column;gap:6px">
          <div style="display:flex;flex-wrap:wrap;gap:4px;align-items:center">
            <span class="njp-muted">马甲：</span>
            ${quickAuthors.map(n => `<button type="button" class="njp-mini-act" data-njp="fill-inp" data-target="njp-fp-author" data-val="${esc(n)}">${esc(n)}</button>`).join('')}
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            <input class="njp-inp" id="njp-fp-board" list="njp-forum-boards" value="${esc(defaultBoard)}" placeholder="版块（可自填新板块）" style="flex:1;min-width:110px">
            <input class="njp-inp" id="njp-fp-author" list="njp-forum-authors" placeholder="楼主身份（留空=匿名楼主）" style="flex:1;min-width:110px">
          </div>
          <datalist id="njp-forum-boards">${boards.filter(b => b !== '全部').map(b => `<option value="${esc(b)}"></option>`).join('')}</datalist>
          <datalist id="njp-forum-authors">${[myName, '匿名楼主'].concat(roster).filter((v, i, a) => v && a.indexOf(v) === i).map(n => `<option value="${esc(n)}"></option>`).join('')}</datalist>
          <input class="njp-inp" id="njp-fp-title" placeholder="帖子标题">
          <textarea class="njp-ta" id="njp-fp-body" placeholder="帖子正文…"></textarea>
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            <input class="njp-inp" id="njp-fp-tags" placeholder="#话题标签（空格分隔，可选）" style="flex:1;min-width:120px">
            <input class="njp-inp" id="njp-fp-img" placeholder="图片 URL（可选，点图放大）" style="flex:1;min-width:120px">
          </div>
          <div class="njp-row"><button type="button" class="njp-btn sm" data-njp="forum-new-toggle">取消</button><button type="button" class="njp-btn pri sm" data-njp="forum-post-send">即时上墙发帖</button></div>
        </div>` : '';
      const filtered = posts.map((p, i) => ({ p, i, key: p._ovKey || ('f::' + getForumPostKey(p, i)) })).filter(x => ui.forumBoard === '全部' || String((x.p && x.p.版块) || '全区') === ui.forumBoard);
      const ordered = filtered.slice(-30).reverse();
      ordered.sort((a, b) => (b.p._pinned ? 1 : 0) - (a.p._pinned ? 1 : 0));
      const listHtml = ordered.length ? ordered.map(({ p, i, key }) => `
        <div class="njp-card njp-forum-card" style="cursor:pointer;display:flex;flex-direction:column;gap:6px;padding:11px 12px" data-njp="forum-open" data-idx="${i}" data-key="${esc(key)}">
          <div class="njp-eyebrow">
            <span style="display:inline-flex;align-items:center;gap:4px;flex-wrap:wrap">
              ${p._pinned ? '<span class="njp-badge-pin">顶</span>' : ''}${p._hot ? '<span class="njp-badge-hot">爆</span>' : ''}
              <span class="njp-skew-badge"><span>${esc(p.版块 || '全区')}</span></span>${p._local ? '<span class="njp-local-badge">本地速报</span>' : ''}
            </span>
            <span class="njp-admin-bar">
              <span>HOT ${Number(p.热度) || 10} · ${(Array.isArray(p.回复) ? p.回复.length : 0)}</span>
              <details class="njp-card-more" data-njp="noop">
                <summary title="管理操作">⋯</summary>
                <div class="njp-card-more-pop">
                  <button type="button" class="njp-mini-act${p._pinned ? ' on' : ''}" data-njp="post-toggle-pin" data-key="${esc(key)}" title="置顶">顶</button>
                  <button type="button" class="njp-mini-act${p._hot ? ' hot-on' : ''}" data-njp="post-toggle-hot" data-key="${esc(key)}" title="加精爆">爆</button>
                  <button type="button" class="njp-mini-act${ui.editingPostKey === key ? ' on' : ''}" data-njp="post-edit-open" data-kind="forum" data-key="${esc(key)}" title="编辑">改</button>
                  <button type="button" class="njp-mini-act" data-njp="post-del" data-key="${esc(key)}" title="删除/屏蔽">删</button>
                </div>
              </details>
            </span>
          </div>
          <div class="njp-forum-title">${esc(p.标题 || '无题')}</div>
          ${p.内容 ? `<div class="njp-forum-excerpt">${esc(p.内容)}</div>` : ''}
          <div class="njp-row" style="gap:6px;flex-wrap:wrap">
            <span class="njp-muted">楼主：${esc(p.楼主 || '匿名')}</span>
            <button type="button" class="njp-act-btn" data-njp="bring-to-story" data-kind="forum" data-author="${esc(p.楼主 || '楼主')}" data-title="${esc(p.标题 || '热帖')}" data-content="${esc(String(p.内容 || '').slice(0, 120))}">💬 入剧情</button>
          </div>
          ${renderPostMediaAndTags(p, p.标题 || '帖子配图')}
          ${renderPostEditForm(p, 'forum')}
        </div>`).join('') : '<div class="njp-empty">当前版块暂无热帖，点「+ 发新帖」带起话题。</div>';
      const hasHotTopics = Array.isArray(ctx.loc.hotTopics) && ctx.loc.hotTopics.length > 0;
      return `
        <div class="njp-row" style="gap:5px;flex-wrap:wrap">
          <strong>匿名论坛</strong>
          <div style="display:flex;gap:5px;flex-wrap:wrap;align-items:center">
            ${(!hasHotTopics && !ui.hotAddOpen) ? '<button type="button" class="njp-btn sm" data-njp="hot-topic-toggle" title="空降全服热搜词条">🔥 +热搜</button>' : ''}
            <button type="button" class="njp-btn sm" data-njp="feed-refresh" data-kind="forum"${ui.forumBusy ? ' disabled' : ''}>${ui.forumBusy ? '刷新中…' : '✨ 刷新'}</button>
            <button type="button" class="njp-btn sm" data-njp="forum-board-toggle">+ 版块</button>
            <button type="button" class="njp-btn sm" data-njp="forum-new-toggle">+ 发帖</button>
          </div>
        </div>
        ${renderHotTopicsBar(ctx.loc)}
        ${errBox}${subHint}${boardAddBox}
        <div style="display:flex;flex-wrap:wrap;gap:5px;align-items:center">${boards.map(b => `<span style="display:inline-flex;align-items:center;gap:2px"><button type="button" class="njp-chip${ui.forumBoard === b ? ' on' : ''}" data-njp="forum-board" data-b="${esc(b)}">${esc(b)}</button>${customBoardSet.has(b) ? `<button type="button" class="njp-hot-x" data-njp="forum-board-del" data-b="${esc(b)}" title="删除自建板块">×</button>` : ''}</span>`).join('')}</div>
        ${newForm}${listHtml}`;
    },
  });

  registerApp('market', {
    title: '网购',
    icon: SVG.market,
    order: 40,
    render(ctx) {
      const coins = Number((ctx.sd.主角 && ctx.sd.主角.弦币) || 0);
      const orders = (ctx.sd.终端 && Array.isArray(ctx.sd.终端.订单与委托)) ? ctx.sd.终端.订单与委托 : [];
      const tasksMap = (ctx.sd.任务 && typeof ctx.sd.任务 === 'object') ? ctx.sd.任务 : {};
      const phoneTasks = Object.keys(tasksMap).filter(k => {
        if (!k || k.startsWith('$')) return false;
        const t = tasksMap[k];
        if (!t || typeof t !== 'object') return false;
        return /小手机/.test(String(t.来源 || ''));
      }).map(k => Object.assign({ _k: k }, tasksMap[k]));
      const phoneTaskHtml = phoneTasks.length ? phoneTasks.map(t => {
        const st = String(t.状态 || '进行中').trim();
        const isActive = st === '进行中';
        return `
        <div class="njp-card">
          <div class="njp-row"><span class="njp-chip${isActive ? ' on' : ''}">${esc(t.来源 || '小手机委托')}</span><strong>${esc(st)}</strong></div>
          <div style="font-weight:700;margin-top:4px">${esc(t._k)}</div>
          <div class="njp-muted">${esc(t.目标与线索 || t.说明 || '')}${t.大区 ? ' · ' + esc(t.大区) : ''}</div>
          ${isActive ? `<div class="njp-row" style="margin-top:6px;justify-content:flex-end;gap:6px">
            <button type="button" class="njp-btn pri sm" data-njp="market-task-set" data-k="${esc(t._k)}" data-st="已完成">✓ 标记完成</button>
            <button type="button" class="njp-btn sm" data-njp="market-task-set" data-k="${esc(t._k)}" data-st="已放弃">✕ 放弃</button>
          </div>` : ''}
        </div>`;
      }).join('') : '';
      const orderHtml = orders.length ? orders.slice(-25).reverse().map(o => `
        <div class="njp-card">
          <div class="njp-row"><span class="njp-chip">${esc(o.类型 || '网购')}</span><strong>${esc(o.状态 || '进行中')}</strong></div>
          <div style="font-weight:700;margin-top:4px">${esc(o.标题 || '')}</div>
          <div class="njp-muted">${esc(o.金额或报酬 || '')}${o.备注 ? ' · ' + esc(o.备注) : ''}</div>
        </div>`).join('') : (phoneTaskHtml ? '' : '<div class="njp-empty">暂无进行中的网购订单或线上委托。</div>');
      return `
        <div class="njp-row"><strong>弦币网购与悬赏</strong><span class="njp-chip">余额 ${coins} 弦币</span></div>
        <div class="njp-card" style="display:flex;flex-direction:column;gap:6px">
          <div style="font-weight:700">自由下单（不限商品，由 AI 按市价扣弦币入背包）</div>
          <input class="njp-inp" id="njp-buy-item" placeholder="想买什么？（如：草莓大福×3 / 便携防噪耳塞）">
          <input class="njp-inp" id="njp-buy-note" placeholder="规格、预算或配送备注（选填）">
          <div class="njp-row"><span class="njp-muted">送达当前大区</span><button type="button" class="njp-btn pri sm" data-njp="market-buy">下单购买</button></div>
        </div>
        <div class="njp-card" style="display:flex;flex-direction:column;gap:6px">
          <div style="font-weight:700">发布或接取线上悬赏</div>
          <input class="njp-inp" id="njp-bounty-title" placeholder="委托标题或想接的活（如：寻找失踪机械猫）">
          <input class="njp-inp" id="njp-bounty-note" placeholder="报酬或附加条件（选填）">
          <div class="njp-row">
            <select class="njp-sel" id="njp-bounty-kind" style="width:auto"><option value="发布悬赏">发布悬赏</option><option value="接取委托">接取委托</option></select>
            <button type="button" class="njp-btn pri sm" data-njp="market-bounty">📌 接单/提交入任务</button>
          </div>
        </div>
        <div style="font-weight:700;margin-top:2px">订单与委托记录</div>
        ${phoneTaskHtml}${orderHtml}`;
    },
  });

  registerApp('gallery', {
    title: '相册',
    icon: SVG.gallery,
    order: 45,
    render(ctx) {
      ensureDiffManifest();
      if (diffManifestState === 'loading' || diffManifestState === 'idle') {
        return '<div class="njp-empty">正在载入全库差分图鉴…</div>';
      }
      if (!diffManifest || !Object.keys(diffManifest).length) {
        return '<div class="njp-empty">未检测到本地差分清单（/img/chord_diff/manifest.json）。</div>';
      }
      const bonds = (ctx.sd.羁绊 && typeof ctx.sd.羁绊 === 'object') ? ctx.sd.羁绊 : {};
      const present = (ctx.sd.在场角色 && typeof ctx.sd.在场角色 === 'object') ? ctx.sd.在场角色 : {};
      const root = getDiffRoot();
      if (ui.galChar && diffManifest[ui.galChar]) {
        const moods = Object.keys(diffManifest[ui.galChar]);
        const encC = encodeURIComponent(ui.galChar);
        const grid = moods.map(md => {
          const chain = buildAvatarChain(ui.galChar, md, ctx.sd);
          const ext = diffManifest[ui.galChar][md];
          const fallbackSrc = `${root}/${encC}/${encodeURIComponent(md)}.${ext}`;
          const src = chain.shift() || fallbackSrc;
          const fbAttr = chain.length ? ` data-njp-fb="${esc(encodeFbList(chain))}"` : '';
          return `<div class="njp-gal-item" data-njp-zoom="${esc(ui.galChar + ' · ' + md)}"><img data-njp-av="1" data-njp-avk="${esc(ui.galChar + '::' + md)}" src="${esc(src)}"${fbAttr} alt="${esc(ui.galChar + '·' + md)}" decoding="async"><span class="njp-gal-lbl">${esc(md)}</span></div>`;
        }).join('');
        return `
          <div class="njp-row"><button type="button" class="njp-btn sm" data-njp="gal-back">← 图鉴列表</button><strong>${esc(ui.galChar)}</strong><span class="njp-muted">${moods.length} 差分</span></div>
          <div class="njp-gal-grid">${grid}</div>`;
      }
      const allChars = Object.keys(diffManifest).filter(k => diffManifest[k] && Object.keys(diffManifest[k]).length > 0);
      const unlockedSet = new Set(Object.keys(bonds).concat(Object.keys(present)));
      const q = ui.galQ.trim().toLowerCase();
      const filtered = allChars.filter(c => !q || c.toLowerCase().includes(q));
      filtered.sort((a, b) => {
        const ua = unlockedSet.has(a) ? 1 : 0;
        const ub = unlockedSet.has(b) ? 1 : 0;
        if (ua !== ub) return ub - ua;
        return a.localeCompare(b, 'zh-CN');
      });
      const shown = filtered.slice(0, 60);
      const cards = shown.map(c => {
        const unlocked = ui.galShowAll || unlockedSet.has(c);
        const moods = Object.keys(diffManifest[c]);
        const pickMood = diffManifest[c]['微笑'] ? '微笑' : moods[0];
        const chain = buildAvatarChain(c, pickMood, ctx.sd);
        const ext = diffManifest[c][pickMood];
        const fallbackSrc = `${root}/${encodeURIComponent(c)}/${encodeURIComponent(pickMood)}.${ext}`;
        const src = chain.shift() || fallbackSrc;
        const fbAttr = chain.length ? ` data-njp-fb="${esc(encodeFbList(chain))}"` : '';
        return `<button type="button" class="njp-gal-item${unlocked ? '' : ' locked'}" data-njp="${unlocked ? 'gal-open' : 'gal-locked'}" data-char="${esc(c)}"><img data-njp-av="1" data-njp-avk="${esc(c + '::' + pickMood)}" src="${esc(src)}"${fbAttr} alt="${esc(c)}" decoding="async"><span class="njp-gal-lbl">${unlocked ? esc(c) : '未结识 · ' + esc(c.slice(0, 2))}</span></button>`;
      }).join('');
      return `
        <div class="njp-row"><strong>差分相册图鉴</strong><label class="njp-muted" style="display:inline-flex;align-items:center;gap:4px;cursor:pointer"><input type="checkbox" data-njp="gal-toggle-all" ${ui.galShowAll ? 'checked' : ''}>显示全部图鉴</label></div>
        <input class="njp-inp" id="njp-gal-q" value="${esc(ui.galQ)}" placeholder="搜索角色差分图鉴（共 ${allChars.length} 人）…">
        <div class="njp-muted">已结识 ${unlockedSet.size} 位 · 当前展示 ${shown.length} / ${filtered.length} 位（纯本地 0 Token）</div>
        <div class="njp-gal-grid">${cards || '<div class="njp-empty">没有匹配的角色图鉴。</div>'}</div>`;
    },
  });

  registerApp('nearby', {
    title: '附近',
    icon: SVG.nearby,
    order: 55,
    render(ctx) {
      const curReg = getSafeRegionName(ctx.sd);
      const curZ = getCurrentZoneKey(ctx.sd);
      const zones = (P.__njCharZone && typeof P.__njCharZone === 'object') ? P.__njCharZone : {};
      const roster = (P.__njRoster && typeof P.__njRoster === 'object') ? P.__njRoster : {};
      const present = (ctx.sd.在场角色 && typeof ctx.sd.在场角色 === 'object') ? ctx.sd.在场角色 : {};
      const bonds = (ctx.sd.羁绊 && typeof ctx.sd.羁绊 === 'object') ? ctx.sd.羁绊 : {};
      const team = getTeamNames(ctx.sd);
      const hero = String((ctx.sd.主角 && ctx.sd.主角.姓名) || '').trim();
      const q = ui.nearbyQ.trim().toLowerCase();

      const allNames = getRosterNames(ctx.sd).filter(n => n !== hero);
      const items = allNames.map(n => {
        const isPres = !!present[n];
        const isTeam = team.has(n);
        const zKey = zones[n] || '';
        const isLocal = !!(curZ && zKey === curZ);
        const fav = bonds[n] && bonds[n].好感度 != null ? Number(bonds[n].好感度) : null;
        let score = 10;
        if (isPres) score = 100;
        else if (isTeam || isLocal) score = 80 + (isTeam ? 5 : 0);
        else if (fav != null) score = 50 + Math.min(25, Math.max(0, fav) * 0.25);
        if (fav != null && score >= 80) score += Math.min(15, Math.max(0, fav) * 0.15);
        return { name: n, isPres, isTeam, isLocal, zKey, fav, score };
      }).filter(it => {
        if (q && !it.name.toLowerCase().includes(q)) return false;
        if (ui.nearbyOnlyLocal && !it.isPres && !it.isTeam && !it.isLocal) return false;
        return true;
      });
      items.sort((a, b) => (b.score - a.score) || a.name.localeCompare(b.name, 'zh-CN'));
      const shown = items.slice(0, 36);

      const errBox = ui.nearbyErr ? `<div class="njp-banner-err"><div>${esc(ui.nearbyErr.msg)}</div><div class="njp-row"><button type="button" class="njp-btn sm" data-njp="nearby-err-close">关闭</button>${ui.nearbyErr.fallbackText ? '<button type="button" class="njp-btn pri sm" data-njp="nearby-fallback-main">改走主聊天</button>' : ''}</div></div>` : '';
      let resBox = '';
      if (ui.nearbyResult) {
        const r = ui.nearbyResult;
        const stCard = r.mood ? renderStickerCard({ char: r.target, mood: r.mood }, ctx.sd) : '';
        resBox = `<div class="njp-card" style="display:flex;flex-direction:column;gap:7px;border-color:var(--nj-main)">
          <div class="njp-row"><strong>💌 ${esc(r.target)} 的回复</strong><span class="njp-chip on">${esc(r.decision || '已回应')}</span></div>
          <div style="white-space:pre-wrap">${esc(r.reply || '')}</div>
          ${stCard}
          <div class="njp-muted">约定地点：${esc(r.spot || r.reqSpot || '待定')} · 时段：${esc(r.timeSlot || '稍后')}</div>
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            <button type="button" class="njp-btn sm" data-njp="nearby-to-chat">转进私信</button>
            <button type="button" class="njp-btn pri sm" data-njp="nearby-go">直接赴约（切主剧情）</button>
          </div>
        </div>`;
      }

      const inviteBox = ui.nearbyTarget ? `
        <div class="njp-card" style="display:flex;flex-direction:column;gap:6px;border-color:var(--nj-acc)">
          <div class="njp-row"><strong>💌 邀请「${esc(ui.nearbyTarget)}」碰面 / 约会</strong><button type="button" class="njp-btn sm" data-njp="nearby-cancel">取消</button></div>
          <input class="njp-inp" id="njp-inv-spot" placeholder="约定地点（如：海滨露台咖啡馆 / 商业街拱廊）">
          <input class="njp-inp" id="njp-inv-time" value="${esc((ctx.sd.世界 && ctx.sd.世界.时间段) || '傍晚')}" placeholder="时间段（如：午后 / 傍晚 / 今夜）">
          <input class="njp-inp" id="njp-inv-note" placeholder="附言一句（选填，如：请你喝海盐苏打）">
          <div class="njp-row">
            <span class="njp-muted">${isSubApiReady() ? '将走副 API 即时回执' : '将发往主聊天'}</span>
            <button type="button" class="njp-btn pri sm" data-njp="nearby-send"${ui.nearbyBusy ? ' disabled' : ''}>${ui.nearbyBusy ? '发送中…' : '发出邀约'}</button>
          </div>
        </div>` : '';

      const listHtml = shown.map(it => {
        const tags = [];
        if (it.isPres) tags.push('<span class="njp-chip on">在场</span>');
        if (it.isTeam) tags.push('<span class="njp-chip on">在队</span>');
        if (it.isLocal) tags.push('<span class="njp-chip">本区</span>');
        else if (it.zKey) tags.push(`<span class="njp-chip">${esc(zoneKeyToLabel(it.zKey))}</span>`);
        if (it.fav != null) tags.push(`<span class="njp-chip">好感 ${it.fav}</span>`);
        const info = Array.isArray(roster[it.name]) ? (roster[it.name][5] || roster[it.name][2] || '') : '';
        return `<div class="njp-card" style="display:flex;align-items:center;gap:9px">
          ${renderAvatar(it.name, ctx.sd)}
          <div style="flex:1;min-width:0">
            <div style="font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(it.name)}</div>
            <div style="display:flex;flex-wrap:wrap;gap:3px;margin:2px 0">${tags.join('')}</div>
            ${info ? `<div class="njp-muted" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(info)}</div>` : ''}
          </div>
          <button type="button" class="njp-btn sm" data-njp="nearby-pick" data-peer="${esc(it.name)}">💌 邀约</button>
        </div>`;
      }).join('');

      const pulseList = Array.isArray(ctx.loc.nearbyPulse) ? ctx.loc.nearbyPulse.slice(-3).reverse() : [];
      const pulseHtml = pulseList.length
        ? `<div class="njp-card" style="display:flex;flex-direction:column;gap:5px">
            <div class="njp-eyebrow"><span>附近雷达速报</span><span>${pulseList.length} 条</span></div>
            ${pulseList.map(p => `<div style="display:flex;flex-direction:column;gap:2px;padding-top:3px;border-top:1px dashed var(--nj-line)">
              <div class="njp-row"><strong>${esc(p.char || '附近熟人')} <span class="njp-muted">· ${esc(p.spot || curReg)}</span></strong><span style="display:inline-flex;align-items:center;gap:4px">${p._local ? '<span class="njp-local-badge">本地速报</span>' : ''}<span class="njp-muted">${esc(p.time || '')}</span></span></div>
              <div style="font-size:11.5px;color:var(--nj-ink)">${esc(p.text || '')}</div>
            </div>`).join('')}
          </div>`
        : '';

      return `
        <div class="njp-row" style="gap:5px;flex-wrap:wrap">
          <strong>🗺️ 附近谁在 · ${esc(curReg)}</strong>
          <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">
            <label class="njp-muted" style="display:inline-flex;align-items:center;gap:4px;cursor:pointer"><input type="checkbox" data-njp="nearby-toggle-local" ${ui.nearbyOnlyLocal ? 'checked' : ''}>仅看本区/在场</label>
            <button type="button" class="njp-btn sm" data-njp="feed-refresh" data-kind="nearby"${ui.nearbyFeedBusy ? ' disabled' : ''}>${ui.nearbyFeedBusy ? '刷新中…' : '✨ 刷新'}</button>
          </div>
        </div>
        <input class="njp-inp" id="njp-nearby-q" value="${esc(ui.nearbyQ)}" placeholder="搜角色名（按在场/本区/好感优先排序）…">
        ${errBox}${pulseHtml}${resBox}${inviteBox}
        <div style="display:flex;flex-direction:column;gap:6px">${listHtml || '<div class="njp-empty">当前筛选条件下暂无角色，取消勾选可查看全库熟人。</div>'}</div>`;
    },
  });

  registerApp('news', {
    title: '热搜',
    icon: SVG.news,
    order: 60,
    render(ctx) {
      const curReg = getSafeRegionName(ctx.sd);
      const items = [];
      const pushNews = (tag, title, body, spot, src, pinned, taskKey, isWorld) => {
        const t = String(title || '').trim();
        if (!t) return;
        items.push({ tag: tag || '快报', title: t, taskKey: String(taskKey || t).trim(), body: String(body || '').trim(), spot: String(spot || curReg).trim(), src: src || '', pinned: !!pinned, isWorld: !!isWorld });
      };
      const worldEvs = collectWorldEvents(ctx.sd);
      const escalatedEvs = worldEvs.filter(e => e.sev > 0);
      const normalEvs = worldEvs.filter(e => e.sev === 0);
      escalatedEvs.slice(0, 6).forEach(ev => {
        const it = formatEventNewsItem(ev, ctx.sd);
        pushNews(it.tag, it.title, it.body, it.spot, it.src, true, it.taskKey, true);
      });
      if (Array.isArray(ctx.loc.newsCache)) {
        ctx.loc.newsCache.forEach(n => pushNews(n.tag || (n._local ? '本地速报' : '今日头条'), n.title, n.body, n.spot || curReg, n._local ? '本地速报' : '副API', false, '', false));
      }
      normalEvs.slice(0, 6).forEach(ev => {
        const it = formatEventNewsItem(ev, ctx.sd);
        pushNews(it.tag, it.title, it.body, it.spot, it.src, false, it.taskKey, true);
      });
      const rec = ctx.sd.记录;
      if (rec && typeof rec === 'object') {
        ['余波', '已了结', '战后债务'].forEach(rk => {
          const v = rec[rk];
          if (Array.isArray(v)) v.slice(-4).forEach(x => pushNews(rk, typeof x === 'string' ? x : (x && (x.标题 || x.名称 || JSON.stringify(x).slice(0, 40))), typeof x === 'object' ? (x.内容 || x.说明 || '') : '', curReg, '记录', false));
          else if (typeof v === 'string' && v.trim()) pushNews(rk, v.trim(), '', curReg, '记录', false);
        });
      }
      const rum = ctx.sd.传闻;
      if (Array.isArray(rum)) {
        rum.slice(-6).reverse().forEach(r => {
          if (typeof r === 'string') {
            pushNews('市井传闻', r, '', curReg, '传闻', false);
          } else if (r && typeof r === 'object') {
            const spread = String(r.流传版 || '').trim();
            const rawTitle = String(r.标题 || '').trim();
            const rawBody = String(r.详情 || r.内容 || '').trim();
            const title = rawTitle || (spread ? (spread.length > 32 ? spread.slice(0, 30) + '…' : spread) : rawBody.slice(0, 32));
            const body = rawTitle ? (spread || rawBody) : (spread.length > 32 ? spread : rawBody);
            const heat = (r.热度 !== undefined && r.热度 !== null && String(r.热度).trim() !== '') ? ` · 热度 ${r.热度}` : '';
            pushNews(`市井传闻${heat}`, title, body, r.大区 || r.地点 || curReg, '传闻', false);
          }
        });
      } else if (rum && typeof rum === 'object') {
        Object.keys(rum).slice(0, 6).forEach(k => {
          if (k.startsWith('$')) return;
          const rv = rum[k];
          if (typeof rv === 'string') pushNews('市井传闻', k, rv, curReg, '传闻', false);
          else if (rv && typeof rv === 'object') {
            const heat = (rv.热度 !== undefined && rv.热度 !== null) ? ` · 热度 ${rv.热度}` : '';
            pushNews(`市井传闻${heat}`, rv.标题 || k, rv.流传版 || rv.详情 || rv.内容 || '', rv.大区 || rv.地点 || curReg, '传闻', false);
          }
        });
      }
      const posts = (ctx.sd.终端 && Array.isArray(ctx.sd.终端.论坛)) ? ctx.sd.终端.论坛 : [];
      posts.slice(-4).reverse().forEach(p => {
        if (p && p.标题) pushNews(`热帖·${p.版块 || '全区'}`, p.标题, (p.内容 || '').slice(0, 80), p.版块 || curReg, '论坛', false);
      });
      // 战盘实机高光反向回流：读取战后自动写入的本地现场目击热搜并置顶展示
      try {
        const rawBh = P.localStorage && P.localStorage.getItem('nj_battle_highlights_v1');
        const bhList = rawBh ? JSON.parse(rawBh) : [];
        if (Array.isArray(bhList) && bhList.length) {
          bhList.slice(0, 3).forEach(bh => {
            if (!bh || !bh.title) return;
            const bItem = {
              tag: bh.tag || '⚔ 现场目击·战后余波',
              title: String(bh.title).trim(),
              body: String(bh.body || '').trim(),
              spot: String(bh.spot || curReg).trim(),
              src: '战盘实机回流',
              pinned: true,
              isWorld: false,
            };
            if (!seenTitles.has(bItem.title)) {
              seenTitles.add(bItem.title);
              items.unshift(bItem);
            }
          });
        }
      } catch (e) {}

      const tasksNow = (ctx.sd.任务 && typeof ctx.sd.任务 === 'object') ? ctx.sd.任务 : {};
      const waStars = loadWaStars();
      const getNewsRiskHint = (it) => {
        const tg = String(it.tag || '');
        if (/逆流窗/.test(tg)) return '放任→局势定型/失控 ｜ 介入→逆转结局+高额功勋';
        if (/爆发/.test(tg)) return '放任→物价上涨/余波恶化 ｜ 介入→高额功勋+赏金倍率';
        if (/剑拔弩张/.test(tg)) return '放任→冲突爆发 ｜ 介入→平息局势+声望/功勋';
        if (it.isWorld || /世界活化/.test(String(it.src || '')) || /事件·|原创线·|暗线·/.test(tg)) return '放任→暗流发酵 ｜ 介入→功勋+赏金/线索回报';
        return '';
      };
      const errBox = ui.newsErr ? `<div class="njp-banner-err"><div>${esc(ui.newsErr)}</div><div class="njp-row"><button type="button" class="njp-btn sm" data-njp="news-err-close">关闭</button><button type="button" class="njp-btn pri sm" data-njp="settings-toggle">去 ⚙ 设置副 API</button></div></div>` : '';
      const cards = items.length ? items.map((it, idx) => {
        const rh = getNewsRiskHint(it);
        const tKey = it.taskKey || it.title;
        const starred = !!(waStars[tKey] || waStars[it.title]);
        const tracked = !!((tasksNow[tKey] && String(tasksNow[tKey].状态 || '') === '进行中') || (tasksNow[it.title] && String(tasksNow[it.title].状态 || '') === '进行中'));
        const actionBtn = it.isWorld
          ? `<button type="button" class="njp-btn${starred ? ' pri' : ''} sm" data-njp="news-track" data-world="1" data-title="${esc(it.title)}" data-task-key="${esc(tKey)}" data-spot="${esc(it.spot)}" data-body="${esc((it.body || '').slice(0, 80))}">${starred ? '⭐ 已关注' : '☆ 关注动向'}</button>`
          : `<button type="button" class="njp-btn pri sm" data-njp="news-track" data-world="0" data-title="${esc(it.title)}" data-task-key="${esc(tKey)}" data-spot="${esc(it.spot)}" data-body="${esc((it.body || '').slice(0, 80))}"${tracked ? ' disabled' : ''}>${tracked ? '✓ 已追踪' : '📌 接单/追踪'}</button>`;
        return `
        <div class="njp-card" style="display:flex;flex-direction:column;gap:5px${it.pinned ? ';border-left:3px solid var(--nj-seal)' : ''}">
          <div class="njp-row"><span class="njp-chip${(it.pinned || it.src === '副API') ? ' on' : ''}">${esc(it.tag)}</span><span class="njp-muted">${esc(it.spot)}</span></div>
          <div style="font-weight:700;font-size:13px">${esc(it.title)}</div>
          ${it.body ? `<div class="njp-muted" style="color:var(--nj-ink);white-space:pre-wrap">${esc(it.body)}</div>` : ''}
          ${rh ? `<div class="njp-muted" style="font-size:11px">⚖ ${esc(rh)}</div>` : ''}
          <div class="njp-row" style="margin-top:2px;flex-wrap:wrap;gap:4px">
            <span class="njp-muted">来源：${esc(it.src)}</span>
            <div style="display:flex;gap:5px;flex-wrap:wrap">
              ${actionBtn}
              <button type="button" class="njp-btn sm" data-njp="bring-to-story" data-kind="news" data-title="${esc(it.title)}" data-spot="${esc(it.spot)}" data-content="${esc(String(it.body || '').slice(0, 120))}">💬 带入主剧情</button>
              <button type="button" class="njp-btn sm" data-njp="news-go" data-idx="${idx}" data-title="${esc(it.title)}" data-spot="${esc(it.spot)}">去现场凑热闹 →</button>
            </div>
          </div>
        </div>`;
      }).join('') : `<div class="njp-empty">${esc(getMediaBrand(ctx.sd))}暂无快讯，点击上方「✨ 副 API 刷新今日头条」生成本区市井速报。</div>`;

      const paceMode = String((ctx.sd.世界 && ctx.sd.世界.节奏档位) || '标准').trim();
      const silentNote = paceMode === '静默'
        ? '<div class="njp-muted" style="font-size:11px;padding:4px 8px;border:1px dashed var(--nj-line);border-radius:8px">🌙 当前世界节奏：静默（后台推进已暂停，可随时点下方快捷导演主动开线）</div>'
        : (/^(缓慢|慢享|日常慢享|慢热)$/.test(paceMode)
          ? '<div class="njp-muted" style="font-size:11px;padding:4px 8px;border:1px dashed var(--nj-line);border-radius:8px">🌿 当前世界节奏：缓慢（舒缓漫游，必发日程正常触发）</div>'
          : '');
      const gmPresets = (P.ChordHost && P.ChordHost.gm && typeof P.ChordHost.gm.listPresets === 'function')
        ? P.ChordHost.gm.listPresets({ zone: curReg, area: curReg, district: curReg, sd: ctx.sd }).filter(p => p && typeof p.buildPrompt === 'function').slice(0, 5)
        : [];
      const gmQuickBar = gmPresets.length
        ? `<div style="display:flex;flex-wrap:wrap;gap:5px;align-items:center"><span class="njp-muted" style="font-size:11px">🎬 快捷导演</span>${gmPresets.map(p => `<button type="button" class="njp-chip" data-njp="gm-quick" data-preset-id="${esc(p.id)}" data-area="${esc(curReg)}">${p.icon ? esc(p.icon) + ' ' : ''}${esc(p.label)}</button>`).join('')}</div>`
        : '';

      return `
        <div class="njp-row" style="gap:5px;flex-wrap:wrap"><strong>📰 ${esc(getMediaBrand(ctx.sd))} · ${esc(curReg)}</strong><button type="button" class="njp-btn pri sm" data-njp="news-refresh"${ui.newsBusy ? ' disabled' : ''}>${ui.newsBusy ? '采编中…' : '✨ 刷新'}</button></div>
        ${silentNote}
        ${gmQuickBar}
        ${errBox}
        ${cards}`;
    },
  });

  registerApp('bottle', {
    title: '漂流瓶',
    icon: SVG.bottle,
    order: 65,
    render(ctx) {
      const bottles = Array.isArray(ctx.loc.bottles) ? ctx.loc.bottles : [];
      const errBox = ui.bottleErr ? `<div class="njp-banner-err"><div>${esc(ui.bottleErr.msg)}</div><div class="njp-row"><button type="button" class="njp-btn sm" data-njp="bottle-err-close">忽略</button>${ui.bottleErr.fallbackText ? '<button type="button" class="njp-btn pri sm" data-njp="bottle-fallback-main">改走主聊天</button>' : ''}</div></div>` : '';
      const modeBar = `<div style="display:flex;gap:6px">
        <button type="button" class="njp-chip${ui.bottleMode !== 'fish' ? ' on' : ''}" data-njp="bottle-mode" data-mode="throw">📡 扔一个漂流瓶</button>
        <button type="button" class="njp-chip${ui.bottleMode === 'fish' ? ' on' : ''}" data-njp="bottle-mode" data-mode="fish">🎣 捞一个漂流瓶</button>
      </div>`;
      const totalRosterCnt = (P.__njRoster && typeof P.__njRoster === 'object' && Object.keys(P.__njRoster).length) || getRosterNames(ctx.sd).length || 373;
      const actionBox = ui.bottleMode === 'fish'
        ? `<div class="njp-card" style="display:flex;flex-direction:column;gap:6px">
            <div style="font-weight:700">从锚门中继站随机打捞一封跨区树洞</div>
            <div class="njp-muted">从全库 ${totalRosterCnt} 人中随机抽取非在场跨区角色，收信默认匿名，可随时揭晓身份并转入私信。</div>
            <div class="njp-row"><span class="njp-muted">${isSubApiReady() ? '副 API 0 耗主卡' : '将走主聊天'}</span><button type="button" class="njp-btn pri sm" data-njp="bottle-fish"${ui.bottleBusy ? ' disabled' : ''}>${ui.bottleBusy ? '打捞中…' : '🎣 立即打捞'}</button></div>
          </div>`
        : `<div class="njp-card" style="display:flex;flex-direction:column;gap:6px">
            <div style="font-weight:700">写一句悄悄话扔进锚门漂流频段</div>
            <textarea class="njp-ta" id="njp-bottle-inp" placeholder="写下此刻想对陌生人说的话、烦恼或秘密…"></textarea>
            <div class="njp-row"><span class="njp-muted">${isSubApiReady() ? '副 API 随机跨区回信' : '将走主聊天'}</span><button type="button" class="njp-btn pri sm" data-njp="bottle-throw"${ui.bottleBusy ? ' disabled' : ''}>${ui.bottleBusy ? '投放中…' : '扔出漂流瓶'}</button></div>
          </div>`;

      const listHtml = bottles.length ? bottles.slice(-25).reverse().map((b, rIdx) => {
        const idx = bottles.length - 1 - rIdx;
        const revealed = !!b.revealed;
        const zoneLbl = zoneKeyToLabel(b.zoneKey);
        const stCard = (revealed && b.mood) ? renderStickerCard({ char: b.char, mood: b.mood }, ctx.sd) : '';
        return `<div class="njp-card" style="display:flex;flex-direction:column;gap:6px">
          <div class="njp-row">
            ${revealed ? `<div style="display:flex;align-items:center;gap:8px">${renderAvatar(b.char, ctx.sd, 'sm', b.mood || '微笑')}<div><strong>${esc(b.char)}</strong><div class="njp-muted">${esc(zoneLbl)} · ${esc(b.time || '')}</div></div></div>` : `<div><strong>匿名回信 · ${esc(b.kind === 'fish' ? '捞到的漂流瓶' : '树洞回响')}</strong><div class="njp-muted">来自未知大区 · ${esc(b.time || '')}</div></div>`}
            <span style="display:inline-flex;align-items:center;gap:4px">${b._local ? '<span class="njp-local-badge">本地速报</span>' : ''}<span class="njp-chip">${revealed ? '已揭晓' : '盲盒'}</span></span>
          </div>
          ${b.mine ? `<div class="njp-muted" style="padding:4px 7px;border-left:2px solid var(--nj-line)">我扔出：${esc(b.mine)}</div>` : ''}
          <div style="white-space:pre-wrap">${esc(b.reply || '')}</div>
          ${stCard}
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            ${revealed ? '' : `<button type="button" class="njp-btn sm" data-njp="bottle-reveal" data-idx="${idx}">🔍 揭晓身份</button>`}
            ${revealed ? `<button type="button" class="njp-btn pri sm" data-njp="bottle-to-chat" data-idx="${idx}">💬 转入私信继续聊</button>` : ''}
            <button type="button" class="njp-btn sm" data-njp="bring-to-story" data-kind="bottle" data-author="${esc(revealed ? b.char : '匿名陌生人')}" data-content="${esc(String(b.reply || '').slice(0, 120))}">💬 带入主剧情</button>
          </div>
        </div>`;
      }).join('') : '<div class="njp-empty">还没有收到跨区漂流瓶，扔一个或捞一个试试吧。</div>';

      return `
        <div class="njp-row" style="gap:5px;flex-wrap:wrap">
          <strong>📡 跨区漂流瓶 / 匿名树洞</strong>
          <div style="display:flex;gap:6px;align-items:center">
            <span class="njp-muted">${bottles.length} 封</span>
            <button type="button" class="njp-btn sm" data-njp="feed-refresh" data-kind="bottle"${ui.bottleBusy ? ' disabled' : ''}>${ui.bottleBusy ? '刷新中…' : '✨ 刷新'}</button>
          </div>
        </div>
        ${modeBar}${errBox}${actionBox}${listHtml}`;
    },
  });

  registerApp('contacts', {
    title: '通讯录',
    icon: SVG.contacts,
    order: 50,
    render(ctx) {
      const bonds = (ctx.sd.羁绊 && typeof ctx.sd.羁绊 === 'object') ? ctx.sd.羁绊 : {};
      const present = (ctx.sd.在场角色 && typeof ctx.sd.在场角色 === 'object') ? ctx.sd.在场角色 : {};
      const q = ui.contactQ.trim().toLowerCase();
      const names = getRosterNames(ctx.sd).filter(n => !q || n.toLowerCase().includes(q));
      names.sort((a, b) => {
        const pa = present[a] ? 2 : (bonds[a] ? 1 : 0);
        const pb = present[b] ? 2 : (bonds[b] ? 1 : 0);
        if (pa !== pb) return pb - pa;
        return Number((bonds[b] && bonds[b].好感度) || 0) - Number((bonds[a] && bonds[a].好感度) || 0);
      });
      const shown = names.slice(0, 30);
      const sdMemos = (ctx.sd.终端 && Array.isArray(ctx.sd.终端.备忘)) ? ctx.sd.终端.备忘 : [];
      const locMemos = Array.isArray(ctx.loc.memos) ? ctx.loc.memos : [];
      return `
        <div class="njp-row"><strong>通讯录（${names.length}）</strong><span class="njp-muted">展示前 ${shown.length} 位</span></div>
        <input class="njp-inp" id="njp-contact-q" value="${esc(ui.contactQ)}" placeholder="搜索角色名…">
        <div style="display:flex;flex-direction:column;gap:6px">
          ${shown.length ? shown.map(n => {
            const fav = bonds[n] && bonds[n].好感度 !== undefined ? ('好感 ' + bonds[n].好感度) : (present[n] ? '在场' : '在册');
            return `<div class="njp-card njp-row">
              <div style="display:flex;align-items:center;gap:8px;min-width:0">${renderAvatar(n, ctx.sd)}<div style="min-width:0"><div style="font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(n)}</div><div class="njp-muted">${esc(fav)}</div></div></div>
              <button type="button" class="njp-btn sm" data-njp="contact-msg" data-peer="${esc(n)}">发消息</button>
            </div>`;
          }).join('') : '<div class="njp-empty">没有匹配的角色。</div>'}
        </div>
        <div class="njp-card" style="display:flex;flex-direction:column;gap:6px;margin-top:4px">
          <div style="font-weight:700">私人备忘录</div>
          <div style="display:flex;gap:5px"><input class="njp-inp" id="njp-memo-inp" placeholder="随手记一条线索或待办…"><button type="button" class="njp-btn pri sm" data-njp="memo-add">记下</button></div>
          ${sdMemos.map(m => `<div class="njp-muted">• [存档] ${esc(m)}</div>`).join('')}
          ${locMemos.map((m, i) => `<div class="njp-row"><span style="font-size:11.5px">• ${esc(m)}</span><button type="button" class="njp-btn sm" data-njp="memo-del" data-idx="${i}">删</button></div>`).join('')}
          ${(!sdMemos.length && !locMemos.length) ? '<div class="njp-muted">暂无备忘。</div>' : ''}
        </div>`;
    },
  });

  // ---------- 渲染与事件委托 ----------
  const MOBILE_BP = 640;
  const FAB_DRAG_THRESHOLD = 8;

  function getViewportBox() {
    const vv = P.visualViewport;
    const width = Math.max(240, Math.round((vv && vv.width) || P.innerWidth || (doc.documentElement && doc.documentElement.clientWidth) || 360));
    const height = Math.max(240, Math.round((vv && vv.height) || P.innerHeight || (doc.documentElement && doc.documentElement.clientHeight) || 640));
    const top = Math.max(0, Math.round((vv && vv.offsetTop) || 0));
    const left = Math.max(0, Math.round((vv && vv.offsetLeft) || 0));
    return { top, left, width, height };
  }

  function syncViewportVars(el) {
    if (!el) return getViewportBox();
    const vp = getViewportBox();
    el.style.setProperty('--njp-vp-top', vp.top + 'px');
    el.style.setProperty('--njp-vp-left', vp.left + 'px');
    el.style.setProperty('--njp-vp-w', vp.width + 'px');
    el.style.setProperty('--njp-vp-h', vp.height + 'px');
    return vp;
  }

  function getFabBottomPad() {
    const vp = getViewportBox();
    return vp.width <= 520 ? 96 : 84;
  }

  function avoidFabOverlap(fab, left, top, pad, bottomPad) {
    if (P && P.__njBattleOpen) {
      _dirtyPhoneVpDuringBattle = true;
      return {
        left: Number.isFinite(left) ? Math.round(left) : 0,
        top: Number.isFinite(top) ? Math.round(top) : 0,
      };
    }
    const margin = Number(pad) > 0 ? Number(pad) : 12;
    const bMargin = Number(bottomPad) > 0 ? Number(bottomPad) : margin;
    const vp = getViewportBox();
    const rSelf = fab && typeof fab.getBoundingClientRect === 'function' ? fab.getBoundingClientRect() : null;
    const w = (fab && fab.offsetWidth) || (rSelf && rSelf.width) || 44;
    const h = (fab && fab.offsetHeight) || (rSelf && rSelf.height) || 44;
    const minL = vp.left + margin;
    const minT = vp.top + margin;
    const maxL = Math.max(minL, vp.left + vp.width - w - margin);
    const maxT = Math.max(minT, vp.top + vp.height - h - bMargin);
    let x = Math.round(Math.max(minL, Math.min(maxL, Number.isFinite(left) ? left : maxL)));
    let y = Math.round(Math.max(minT, Math.min(maxT, Number.isFinite(top) ? top : maxT)));
    const gap = 10;
    try {
      const ids = ['twintail-floating-fab', 'st-chatu8-batch-fab', 'njb-engine-dock', 'chord-game-dock', 'nj-neon-sd-fab'];
      const rects = [];
      for (let i = 0; i < ids.length; i++) {
        const el = doc && doc.getElementById ? doc.getElementById(ids[i]) : null;
        if (!el || el === fab || el.hidden || typeof el.getBoundingClientRect !== 'function') continue;
        try {
          const cs = P && typeof P.getComputedStyle === 'function' ? P.getComputedStyle(el) : null;
          if (cs && (cs.display === 'none' || cs.visibility === 'hidden')) continue;
        } catch (e2) {}
        const r = el.getBoundingClientRect();
        if (r && r.width > 0 && r.height > 0) rects.push(r);
      }
      for (let pass = 0; pass < 6; pass++) {
        let hit = false;
        for (let i = 0; i < rects.length; i++) {
          const r = rects[i];
          const xOv = (x < r.right + gap) && (x + w > r.left - gap);
          const yOv = (y < r.bottom + gap) && (y + h > r.top - gap);
          if (xOv && yOv) {
            const upY = Math.round(r.top - h - gap);
            const leftX = Math.round(r.left - w - gap);
            const downY = Math.round(r.bottom + gap);
            if (upY >= minT) y = upY;
            else if (leftX >= minL) x = leftX;
            else if (downY <= maxT) y = downY;
            hit = true;
          }
        }
        if (!hit) break;
      }
    } catch (e) {}
    return {
      left: Math.round(Math.max(minL, Math.min(maxL, x))),
      top: Math.round(Math.max(minT, Math.min(maxT, y))),
    };
  }

  function clampBoxPos(el, left, top, pad, bottomPad) {
    const margin = Number(pad) > 0 ? Number(pad) : 12;
    const bMargin = Number(bottomPad) > 0 ? Number(bottomPad) : margin;
    const vp = getViewportBox();
    const w = (el && el.offsetWidth) || 44;
    const h = (el && el.offsetHeight) || 44;
    const minL = vp.left + margin;
    const minT = vp.top + margin;
    const maxL = Math.max(minL, vp.left + vp.width - w - margin);
    const maxT = Math.max(minT, vp.top + vp.height - h - bMargin);
    const rawL = Number.isFinite(left) ? left : maxL;
    const rawT = Number.isFinite(top) ? top : maxT;
    return {
      left: Math.round(Math.max(minL, Math.min(maxL, rawL))),
      top: Math.round(Math.max(minT, Math.min(maxT, rawT))),
    };
  }

  function applySavedPos(el, key, pad, bottomPad) {
    try {
      const raw = P.localStorage.getItem(key);
      if (!raw) return false;
      const obj = JSON.parse(raw);
      if (!obj || typeof obj.left !== 'number' || typeof obj.top !== 'number' || !Number.isFinite(obj.left) || !Number.isFinite(obj.top)) return false;
      const pos = clampBoxPos(el, obj.left, obj.top, pad, bottomPad);
      el.style.left = pos.left + 'px';
      el.style.top = pos.top + 'px';
      el.style.right = 'auto';
      el.style.bottom = 'auto';
      return true;
    } catch (e) {
      return false;
    }
  }

  function clampFabIntoViewport(fab) {
    if (!fab) return;
    const vp = getViewportBox();
    const bPad = getFabBottomPad();
    let baseL = NaN, baseT = NaN;
    if (applySavedPos(fab, FAB_POS_KEY, 12, bPad)) {
      baseL = parseFloat(fab.style.left);
      baseT = parseFloat(fab.style.top);
    } else if (fab.style.left && fab.style.left !== 'auto') {
      baseL = parseFloat(fab.style.left);
      baseT = parseFloat(fab.style.top);
    } else {
      const r = (fab && typeof fab.getBoundingClientRect === 'function') ? fab.getBoundingClientRect() : null;
      const fw = (fab && fab.offsetWidth) || (r && r.width) || 44;
      const fh = (fab && fab.offsetHeight) || (r && r.height) || 44;
      baseL = vp.left + vp.width - fw - 12;
      baseT = vp.top + vp.height - fh - bPad;
    }
    const pos = avoidFabOverlap(fab, baseL, baseT, 12, bPad);
    fab.style.left = pos.left + 'px';
    fab.style.top = pos.top + 'px';
    fab.style.right = 'auto';
    fab.style.bottom = 'auto';
  }

  function positionShellOnOpen(sh) {
    if (!sh) return;
    const vp = syncViewportVars(sh);
    if (vp.width <= MOBILE_BP) {
      sh.style.transform = '';
      sh.style.left = vp.left + 'px';
      sh.style.top = vp.top + 'px';
      sh.style.right = 'auto';
      sh.style.bottom = 'auto';
      sh.style.width = vp.width + 'px';
      sh.style.height = vp.height + 'px';
      return;
    }
    sh.style.width = '';
    sh.style.height = '';
    if (applySavedPos(sh, SHELL_POS_KEY, 12)) return;
    const w = sh.offsetWidth || 382;
    const h = sh.offsetHeight || Math.min(640, vp.height - 28);
    const vw = vp.width;
    const vh = vp.height;
    const fab = doc.getElementById(FAB_ID);
    let left = vp.left + vw - w - 16;
    let top = vp.top + Math.round((vh - h) / 2);
    if (fab && typeof fab.getBoundingClientRect === 'function') {
      const fr = fab.getBoundingClientRect();
      const fabCenterX = fr.left + fr.width / 2;
      const fabCenterY = fr.top + fr.height / 2;
      if (fabCenterX < vp.left + vw / 2) {
        left = (fr.right + 12 + w <= vp.left + vw - 12) ? (fr.right + 12) : (vp.left + 12);
      } else {
        left = (fr.left - w - 12 >= vp.left + 12) ? (fr.left - w - 12) : (vp.left + vw - w - 12);
      }
      top = Math.round(fabCenterY - h / 2);
    }
    const pos = clampBoxPos(sh, left, top, 12);
    sh.style.left = pos.left + 'px';
    sh.style.top = pos.top + 'px';
    sh.style.right = 'auto';
    sh.style.bottom = 'auto';
  }

  function handleImgLoad(e) {
    const img = e.target;
    if (!img || img.tagName !== 'IMG' || !img.dataset || !img.dataset.njpAv) return;
    const avk = img.dataset.njpAvk || '';
    const src = img.currentSrc || img.getAttribute('src') || img.src || '';
    if (src && img.naturalWidth > 0) {
      clearFailedUrls(src);
      if (avk) {
        if (resolvedAvatarMap.size > 400) resolvedAvatarMap.clear();
        resolvedAvatarMap.set(avk, src);
      }
      const cache = getAssetCache();
      if (cache && typeof cache.reportSuccess === 'function') {
        try { cache.reportSuccess(src, 0); } catch (err) {}
      }
    }
  }

  function handleImgError(e) {
    const img = e.target;
    if (!img || img.tagName !== 'IMG' || !img.dataset || !img.dataset.njpAv) return;
    const errCnt = Number(img.dataset.njpErrCnt || 0) + 1;
    img.dataset.njpErrCnt = String(errCnt);
    if (errCnt >= 6) {
      img.dataset.njpFb = '';
      img.style.display = 'none';
      return;
    }
    const badSrc = img.currentSrc || img.getAttribute('src') || img.src || '';
    const avk = img.dataset.njpAvk || '';
    const cache = getAssetCache();
    if (badSrc) {
      markUrlFailed(badSrc);
      if (/^blob:/i.test(badSrc) && cache && typeof cache.invalidate === 'function') {
        const meta = toCacheAssetMeta(avk, badSrc, img.dataset.njpFb || '');
        const aKey = img.dataset.njpAssetKey || img.dataset.czAssetKey || (meta && meta.assetKey) || '';
        if (aKey) {
          try { cache.invalidate(aKey); } catch (err) { console.warn('[njp] cache.invalidate:', err); }
        }
      }
      if (cache && typeof cache.reportFailure === 'function') {
        try { cache.reportFailure(badSrc, 0); } catch (err) { console.warn('[njp] cache.reportFailure:', err); }
      }
    }
    if (avk && resolvedAvatarMap.get(avk) === badSrc) resolvedAvatarMap.delete(avk);
    const raw = img.dataset.njpFb || '';
    if (raw) {
      const list = decodeFbList(raw).filter(u => u && isSafeRasterUrl(u) && !isUrlFailed(u));
      const next = list.shift();
      img.dataset.njpFb = encodeFbList(list);
      if (next) {
        img.src = next;
        return;
      }
    }
    img.style.display = 'none';
  }

  function ensureFab() {
    if (_phoneCleaned) return null;
    if (typeof doc.querySelectorAll === 'function') {
      try {
        const dupSt = doc.querySelectorAll('#' + STYLE_ID);
        for (let i = 1; i < dupSt.length; i++) dupSt[i].remove();
        const dupFab = doc.querySelectorAll('#' + FAB_ID);
        for (let i = 1; i < dupFab.length; i++) dupFab[i].remove();
      } catch (e) {}
    }
    let st = doc.getElementById(STYLE_ID);
    if (!st) {
      st = doc.createElement('style');
      st.id = STYLE_ID;
      st.textContent = CSS;
      doc.head.appendChild(st);
    }
    let fab = doc.getElementById(FAB_ID);
    if (fab && fab._njPhoneInst !== _phoneInst) {
      removeAllById(FAB_ID);
      fab = null;
    }
    if (!fab) {
      fab = doc.createElement('button');
      fab.id = FAB_ID;
      fab.type = 'button';
      const initSd = readStatData();
      fab.title = getShellBrandName(initSd) + '（支持全屏自由拖拽）';
      fab.innerHTML = `<span class="njp-fab-icon">${isAncientOrNoTerminalIso(initSd) ? SVG.letter : SVG.phone}</span><span class="njp-fab-badge hidden">0</span>`;
      const mountRoot = doc.body || doc.documentElement;
      mountRoot.appendChild(fab);
      if (!applySavedPos(fab, FAB_POS_KEY, 12, getFabBottomPad())) {
        try {
          const vp0 = getViewportBox();
          const legacy = Number(P.localStorage.getItem(FAB_POS_LEGACY_KEY));
          const maxLeg = Math.max(72, vp0.height - 84);
          if (Number.isFinite(legacy) && legacy >= 72) fab.style.bottom = Math.min(legacy, maxLeg) + 'px';
        } catch (e) {}
      }
      clampFabIntoViewport(fab);
      let startX = 0, startY = 0, originL = 0, originT = 0, minL = 12, minT = 12, maxL = 12, maxT = 12;
      let targetL = 0, targetT = 0, curDx = 0, curDy = 0, rafId = 0, moved = false, dragging = false;
      let activePid = null, suppressClickUntil = 0;
      const togglePhoneByTap = () => {
        if (ui.open) closePhone();
        else openPhone();
      };
      const commitFabDrag = (savePos) => {
        if (rafId) { cancelRaf(rafId); rafId = 0; }
        fab.classList.remove('njp-dragging');
        if (moved) {
          const pos = clampBoxPos(fab, targetL, targetT, 12, getFabBottomPad());
          fab.style.transform = '';
          fab.style.left = pos.left + 'px';
          fab.style.top = pos.top + 'px';
          fab.style.right = 'auto';
          fab.style.bottom = 'auto';
          if (savePos) {
            safeSetStorage(FAB_POS_KEY, pos);
          }
        } else {
          fab.style.transform = '';
        }
      };
      const onFabMove = (e) => {
        if (!dragging || (activePid != null && e.pointerId !== activePid)) return;
        const rawDx = e.clientX - startX;
        const rawDy = e.clientY - startY;
        if (!moved && Math.hypot(rawDx, rawDy) >= FAB_DRAG_THRESHOLD) {
          moved = true;
          fab.classList.add('njp-dragging');
          try { fab.setPointerCapture(e.pointerId); } catch (err) {}
        }
        if (!moved) return;
        targetL = Math.round(Math.max(minL, Math.min(maxL, originL + rawDx)));
        targetT = Math.round(Math.max(minT, Math.min(maxT, originT + rawDy)));
        curDx = targetL - originL;
        curDy = targetT - originT;
        if (!rafId) {
          rafId = reqRaf(() => {
            rafId = 0;
            if (!dragging || !moved) return;
            fab.style.transform = `translate3d(${curDx}px, ${curDy}px, 0)`;
          });
        }
      };
      const detachFabDrag = () => {
        if (rafId) { cancelRaf(rafId); rafId = 0; }
        P.removeEventListener('pointermove', onFabMove);
        P.removeEventListener('pointerup', onFabUp);
        P.removeEventListener('pointercancel', onFabCancel);
        if (_activeFabDetach === detachFabDrag) _activeFabDetach = null;
      };
      const isInsideFab = (ev) => {
        try {
          if (ev && ev.target && (ev.target === fab || fab.contains(ev.target))) return true;
          if (ev && typeof ev.clientX === 'number' && typeof ev.clientY === 'number') {
            const r = fab.getBoundingClientRect();
            const pad = 12;
            return ev.clientX >= r.left - pad && ev.clientX <= r.right + pad && ev.clientY >= r.top - pad && ev.clientY <= r.bottom + pad;
          }
        } catch (err) {}
        return false;
      };
      const onFabUp = (e) => {
        if (!dragging || (activePid != null && e.pointerId !== activePid)) return;
        dragging = false;
        activePid = null;
        detachFabDrag();
        try { fab.releasePointerCapture(e.pointerId); } catch (err) {}
        suppressClickUntil = Date.now() + 450;
        if (moved) {
          commitFabDrag(true);
        } else {
          commitFabDrag(false);
          if (isInsideFab(e)) togglePhoneByTap();
        }
      };
      const onFabCancel = (e) => {
        if (!dragging || (activePid != null && e.pointerId !== activePid)) return;
        dragging = false;
        activePid = null;
        detachFabDrag();
        if (moved) {
          suppressClickUntil = Date.now() + 450;
          commitFabDrag(true);
        } else {
          commitFabDrag(false);
          const dx = (e && typeof e.clientX === 'number') ? (e.clientX - startX) : 0;
          const dy = (e && typeof e.clientY === 'number') ? (e.clientY - startY) : 0;
          if (e && e.pointerType === 'touch' && isInsideFab(e) && Math.hypot(dx, dy) < FAB_DRAG_THRESHOLD) {
            suppressClickUntil = Date.now() + 450;
            togglePhoneByTap();
          }
        }
      };
      fab.addEventListener('pointerdown', (e) => {
        if (e.button != null && e.button !== 0 && e.pointerType === 'mouse') return;
        dragging = true; moved = false; activePid = e.pointerId;
        startX = e.clientX; startY = e.clientY;
        const rect = fab.getBoundingClientRect();
        const vp = getViewportBox();
        originL = rect.left; originT = rect.top;
        targetL = originL; targetT = originT; curDx = 0; curDy = 0;
        minL = vp.left + 12;
        minT = vp.top + 12;
        maxL = Math.max(minL, vp.left + vp.width - (rect.width || 44) - 12);
        maxT = Math.max(minT, vp.top + vp.height - (rect.height || 44) - getFabBottomPad());
        _activeFabDetach = detachFabDrag;
        P.addEventListener('pointermove', onFabMove);
        P.addEventListener('pointerup', onFabUp);
        P.addEventListener('pointercancel', onFabCancel);
      });
      fab.addEventListener('click', (e) => {
        if (Date.now() < suppressClickUntil) {
          e.preventDefault();
          return;
        }
        togglePhoneByTap();
      });
      fab._njPhoneInst = _phoneInst;
    } else if (fab._njPhoneInst !== _phoneInst) {
      try { fab.remove(); } catch (e) {}
      return ensureFab();
    } else if (fab.parentNode !== (doc.body || doc.documentElement)) {
      (doc.body || doc.documentElement).appendChild(fab);
      clampFabIntoViewport(fab);
    }
    return fab;
  }

  function bindDockWheel(dockEl) {
    if (!dockEl || dockEl.dataset.njpWheelBound === '1') return;
    dockEl.dataset.njpWheelBound = '1';
    dockEl.addEventListener('wheel', (e) => {
      if (dockEl.scrollWidth <= dockEl.clientWidth) return;
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        e.preventDefault();
        dockEl.scrollLeft += e.deltaY;
      }
    }, { passive: false });
  }

  function ensureShell() {
    if (_phoneCleaned) return null;
    ensureFab();
    if (typeof doc.querySelectorAll === 'function') {
      try {
        const dupSh = doc.querySelectorAll('#' + SHELL_ID);
        for (let i = 1; i < dupSh.length; i++) dupSh[i].remove();
      } catch (e) {}
    }
    let sh = doc.getElementById(SHELL_ID);
    if (sh && sh._njPhoneInst !== _phoneInst) {
      removeAllById(SHELL_ID);
      sh = null;
    }
    if (!sh) {
      sh = doc.createElement('section');
      sh.id = SHELL_ID;
      sh.className = 'njp-hidden';
      sh.addEventListener('click', onShellClick);
      sh.addEventListener('keydown', onShellKeydown);
      sh.addEventListener('input', onShellInput);
      sh.addEventListener('compositionend', onShellInput);
      sh.addEventListener('change', onShellChange);
      sh.addEventListener('load', handleImgLoad, true);
      sh.addEventListener('error', handleImgError, true);
      let sDrag = false, sMoved = false, sStartX = 0, sStartY = 0, sOrigL = 0, sOrigT = 0;
      let sMinL = 12, sMinT = 12, sMaxL = 12, sMaxT = 12, sTargetL = 0, sTargetT = 0, sCurDx = 0, sCurDy = 0, sRafId = 0, sTopEl = null;
      sh.addEventListener('pointerdown', (e) => {
        if (getViewportBox().width <= MOBILE_BP) return;
        const topBar = e.target && e.target.closest ? e.target.closest('.njp-top') : null;
        if (!topBar || (e.target.closest && e.target.closest('button'))) return;
        sDrag = true; sMoved = false; sTopEl = topBar;
        sStartX = e.clientX; sStartY = e.clientY;
        const rect = sh.getBoundingClientRect();
        const vp = getViewportBox();
        sOrigL = rect.left; sOrigT = rect.top;
        sTargetL = sOrigL; sTargetT = sOrigT; sCurDx = 0; sCurDy = 0;
        sMinL = vp.left + 12;
        sMinT = vp.top + 12;
        sMaxL = Math.max(sMinL, vp.left + vp.width - (rect.width || 382) - 12);
        sMaxT = Math.max(sMinT, vp.top + vp.height - (rect.height || 640) - 12);
        topBar.classList.add('dragging');
        sh.classList.add('njp-dragging');
        try { sh.setPointerCapture(e.pointerId); } catch (err) {}
      });
      sh.addEventListener('pointermove', (e) => {
        if (!sDrag) return;
        sTargetL = Math.round(Math.max(sMinL, Math.min(sMaxL, sOrigL + (e.clientX - sStartX))));
        sTargetT = Math.round(Math.max(sMinT, Math.min(sMaxT, sOrigT + (e.clientY - sStartY))));
        sCurDx = sTargetL - sOrigL;
        sCurDy = sTargetT - sOrigT;
        sMoved = true;
        if (!sRafId) {
          sRafId = reqRaf(() => {
            sRafId = 0;
            if (!sDrag) return;
            sh.style.transform = `translate3d(${sCurDx}px, ${sCurDy}px, 0)`;
          });
        }
      });
      const cancelShellDragRaf = () => {
        sDrag = false;
        if (sRafId) { cancelRaf(sRafId); sRafId = 0; }
        if (sTopEl) { try { sTopEl.classList.remove('dragging'); } catch (err) {} sTopEl = null; }
        try { sh.classList.remove('njp-dragging'); sh.style.transform = ''; } catch (err) {}
      };
      _activeShellDragCancel = cancelShellDragRaf;
      const endShellDrag = (e) => {
        if (!sDrag) return;
        sDrag = false;
        if (sRafId) { cancelRaf(sRafId); sRafId = 0; }
        if (sTopEl) sTopEl.classList.remove('dragging');
        sTopEl = null;
        sh.classList.remove('njp-dragging');
        try { if (e && e.pointerId != null) sh.releasePointerCapture(e.pointerId); } catch (err) {}
        sh.style.transform = '';
        if (sMoved) {
          const pos = clampBoxPos(sh, sTargetL, sTargetT, 12);
          sh.style.left = pos.left + 'px';
          sh.style.top = pos.top + 'px';
          sh.style.right = 'auto';
          sh.style.bottom = 'auto';
          safeSetStorage(SHELL_POS_KEY, pos);
        }
      };
      sh.addEventListener('pointerup', endShellDrag);
      sh.addEventListener('pointercancel', endShellDrag);
      let dDrag = false, dMoved = false, dSuppressClick = false, dSuppressTimer = 0, dStartX = 0, dStartScroll = 0, dDockEl = null, dPointerId = null;
      const detachDockListeners = () => {
        try { P.removeEventListener('pointermove', onDockMove); } catch (err) { console.warn('[ChordPhone] remove pointermove failed:', err); }
        try { P.removeEventListener('pointerup', onDockUp); } catch (err) { console.warn('[ChordPhone] remove pointerup failed:', err); }
        try { P.removeEventListener('pointercancel', onDockUp); } catch (err) { console.warn('[ChordPhone] remove pointercancel failed:', err); }
        try { P.removeEventListener('blur', onDockUp); } catch (err) { console.warn('[ChordPhone] remove blur failed:', err); }
      };
      const cleanupDockDrag = () => {
        dDrag = false;
        dMoved = false;
        dPointerId = null;
        dSuppressClick = false;
        if (dSuppressTimer) { clearTimeout(dSuppressTimer); dSuppressTimer = 0; }
        if (dDockEl) { try { dDockEl.classList.remove('dragging'); } catch (err) { console.warn('[ChordPhone] dock classList remove failed:', err); } dDockEl = null; }
        detachDockListeners();
        if (_activeDockDetach === cleanupDockDrag) _activeDockDetach = null;
      };
      _activeDockDetach = cleanupDockDrag;
      const onDockMove = (e) => {
        if (!dDrag || !dDockEl) return;
        if (dPointerId !== null && e.pointerId !== dPointerId) return;
        const dx = e.clientX - dStartX;
        if (!dMoved && Math.abs(dx) > 5) {
          dMoved = true;
          dDockEl.classList.add('dragging');
        }
        if (dMoved) {
          e.preventDefault();
          dDockEl.scrollLeft = dStartScroll - dx;
        }
      };
      const onDockUp = (e) => {
        if (!dDrag) return;
        if (e && e.pointerId != null && dPointerId !== null && e.pointerId !== dPointerId) return;
        const wasMoved = dMoved;
        dDrag = false;
        dMoved = false;
        dPointerId = null;
        if (dDockEl) { try { dDockEl.classList.remove('dragging'); } catch (err) { console.warn('[ChordPhone] dock classList remove failed:', err); } dDockEl = null; }
        detachDockListeners();
        if (wasMoved) {
          dSuppressClick = true;
          if (dSuppressTimer) clearTimeout(dSuppressTimer);
          dSuppressTimer = setTimeout(() => { dSuppressClick = false; dSuppressTimer = 0; }, 120);
        }
      };
      sh.addEventListener('pointerdown', (e) => {
        if (e.pointerType !== 'mouse' || e.button !== 0) return;
        const dock = e.target && e.target.closest ? e.target.closest('.njp-dock') : null;
        if (!dock || dock.scrollWidth <= dock.clientWidth) return;
        dDrag = true;
        dMoved = false;
        dPointerId = e.pointerId != null ? e.pointerId : null;
        dDockEl = dock;
        dStartX = e.clientX;
        dStartScroll = dock.scrollLeft;
        _activeDockDetach = cleanupDockDrag;
        P.addEventListener('pointermove', onDockMove);
        P.addEventListener('pointerup', onDockUp);
        P.addEventListener('pointercancel', onDockUp);
        P.addEventListener('blur', onDockUp);
      });
      sh.addEventListener('click', (e) => {
        if (!dSuppressClick) return;
        const dock = e.target && e.target.closest ? e.target.closest('.njp-dock') : null;
        if (dock) {
          dSuppressClick = false;
          if (dSuppressTimer) { clearTimeout(dSuppressTimer); dSuppressTimer = 0; }
          e.preventDefault();
          e.stopPropagation();
        }
      }, true);
      sh._njPhoneInst = _phoneInst;
      const mountRoot = doc.body || doc.documentElement;
      mountRoot.appendChild(sh);
      if (getViewportBox().width > MOBILE_BP) applySavedPos(sh, SHELL_POS_KEY, 12);
    } else if (sh.parentNode !== (doc.body || doc.documentElement)) {
      (doc.body || doc.documentElement).appendChild(sh);
    }
    return sh;
  }

  function ensureDom() {
    return ensureShell();
  }

  function getAppDesc(a) {
    if (!a) return '';
    return String(a.desc || a.subtitle || BUILTIN_APP_DESC[a.id] || '大区扩展模块应用');
  }

  function detectAppPreset(disabledMap) {
    const dm = disabledMap || {};
    const ids = apps.map(a => a.id);
    const allEnabled = ids.every(id => !dm[id]);
    if (allEnabled) return 'full';
    const isMinimal = ids.every(id => (DEF_DISABLED_APPS[id] ? !!dm[id] : !dm[id]));
    if (isMinimal) return 'minimal';
    const socialDisabled = { contacts: true, market: true };
    const isSocial = ids.every(id => (socialDisabled[id] ? !!dm[id] : !dm[id]));
    if (isSocial) return 'social';
    return 'custom';
  }

  function renderMoreDrawerView(hiddenApps) {
    const cards = hiddenApps.length
      ? hiddenApps.map(a => `
        <div class="njp-drawer-card">
          <div class="njp-drawer-head">${a.icon || ''}<span>${esc(a.title)}</span></div>
          <div class="njp-drawer-desc">${esc(getAppDesc(a))}</div>
          <div class="njp-drawer-acts">
            <button type="button" class="njp-btn pri sm" data-njp="drawer-open" data-app="${esc(a.id)}">打开</button>
            <button type="button" class="njp-btn sm" data-njp="drawer-pin" data-app="${esc(a.id)}">📌 钉底栏</button>
          </div>
        </div>`).join('')
      : '<div class="njp-empty">所有应用都已钉在底栏中。</div>';
    return `
      <div class="njp-row">
        <strong>📦 更多应用</strong>
        <button type="button" class="njp-btn sm" data-njp="more-close">返回</button>
      </div>
      <div class="njp-muted" style="font-size:11px">以下模块默认收纳以保持底栏清爽，隐藏期间自动静默不耗副 API；可随时临时打开或钉到底栏。</div>
      <div class="njp-drawer-grid">${cards}</div>`;
  }

  function renderSettingsView(loc) {
    const cfg = loadApiCfg();
    const tg = loadToggles();
    const fa = (tg && tg.feedAuto) ? tg.feedAuto : DEF_FEED_AUTO;
    const disabledMap = (tg && tg.disabledApps) || {};
    const curPreset = detectAppPreset(disabledMap);
    const subReady = isSubApiReady(cfg);
    const presetGenReady = Boolean(getTavernGenerateApi().generate);
    const dmModeLabel = tg.useMainPresetForDm
      ? '走酒馆预设（无痕）'
      : (cfg.channel === 'sub' ? (subReady ? '独立副 API' : '独立副 API（待配置）') : '走主聊天（写楼层）');
    const statusBox = ui.apiStatus
      ? `<div class="${ui.apiStatus.ok ? 'njp-banner-ok' : 'njp-banner-err'}">${esc(ui.apiStatus.msg)}</div>`
      : '';
    const modelSel = (Array.isArray(cfg.models) && cfg.models.length)
      ? `<select class="njp-sel" data-njp="api-model-sel"><option value="">— 从已拉取模型选择 (${cfg.models.length}) —</option>${cfg.models.map(m => `<option value="${esc(m)}"${m === cfg.model ? ' selected' : ''}>${esc(m)}</option>`).join('')}</select>`
      : '';
    const appRows = apps.map(a => {
      const on = !disabledMap[a.id];
      return `<label class="njp-switch-row" style="cursor:pointer">
        <span>${esc(a.title)}</span>
        <input type="checkbox" data-njp="toggle-app" data-app="${esc(a.id)}" ${on ? 'checked' : ''}>
      </label>`;
    }).join('');
    const enabledAppCount = apps.filter(a => !disabledMap[a.id]).length;
    const feedMods = [
      ['moments', '同伴动态'],
      ['forum', '匿名论坛'],
      ['news', '天穹热搜'],
      ['nearby', '附近动态'],
      ['bottle', '跨区漂流瓶'],
    ];
    return `
      <div class="njp-row"><strong>⚙ 终端设置与功能开关</strong><button type="button" class="njp-btn sm" data-njp="settings-toggle">返回终端</button></div>
      <div class="njp-card" data-njp-section="dm-mode" style="display:flex;flex-direction:column;gap:5px">
        <div class="njp-row">
          <span style="font-weight:700;color:var(--nj-ink)">💬 私信/通话回复模式</span>
          <span class="njp-status-pill${(tg.useMainPresetForDm || subReady) ? ' ok' : ''}">${esc(dmModeLabel)}</span>
        </div>
        <div style="display:flex;gap:5px;flex-wrap:wrap">
          <button type="button" class="njp-chip${tg.useMainPresetForDm ? ' on' : ''}" data-njp="dm-mode-pick" data-mode="preset" title="点击切换：私信/通话通过酒馆预设静默生成，不写主楼层">走酒馆预设（无痕）</button>
          <button type="button" class="njp-chip${(!tg.useMainPresetForDm && cfg.channel === 'sub') ? ' on' : ''}" data-njp="dm-mode-pick" data-mode="sub" title="点击切换：使用下方独立副 API 直连回复（未配置时自动展开配置栏）">独立副 API</button>
          <button type="button" class="njp-chip${(!tg.useMainPresetForDm && cfg.channel !== 'sub') ? ' on' : ''}" data-njp="dm-mode-pick" data-mode="main" title="点击切换：通过主聊天输入框发送并写入主剧情楼层">走主聊天（写楼层）</button>
        </div>
        <label class="njp-switch-row" style="cursor:pointer">
          <span>私信/通话走酒馆正文预设（无痕，不写楼层）</span>
          <input type="checkbox" data-njp="toggle-use-main-preset-dm" ${tg.useMainPresetForDm ? 'checked' : ''}>
        </label>
        <label class="njp-switch-row" style="cursor:pointer" title="默认关闭以顺着三红破甲运行；勾选后发包通过纯净硬旁路跳过三红拦截">
          <span>跳过三红（纯净硬旁路）</span>
          <input type="checkbox" data-njp="toggle-skip-tacore-dm" ${tg.skipTaCoreForDm ? 'checked' : ''}>
        </label>
        ${(() => {
          const curToSec = normalizePhoneTimeoutSec(tg.presetDmTimeoutSec, PHONE_TIMEOUT_POLICY.defaultSec);
          const curPlan = computePresetTimeoutPlan(curToSec);
          const chipsHtml = PHONE_TIMEOUT_POLICY.quickChipsSec.map(sec => (
            `<button type="button" class="njp-chip${curToSec === sec ? ' on' : ''}" data-njp="preset-timeout-pick" data-sec="${sec}">${esc(formatTimeoutChipLabel(sec))}</button>`
          )).join('');
          const planHint = curPlan.disabled
            ? '当前：不限时（关闭自动超时，等待期间可随时点「中止」手动结束）。'
            : `当前：首包 ${formatTimeoutSecLabel(curPlan.userSec)} · 流式停滞 ${formatTimeoutSecLabel(curPlan.streamIdleSec)} · 总上限 ${formatTimeoutSecLabel(curPlan.hardCapSec)}（思考与正文输出均自动续期）。`;
          return `<div style="display:flex;flex-direction:column;gap:4px;padding-top:4px;border-top:1px dashed var(--nj-line)">
            <div class="njp-row" style="gap:6px;flex-wrap:wrap">
              <span class="njp-muted">酒馆预设超时（秒，0=不限时）：</span>
              <input class="njp-inp" type="number" min="0" max="${PHONE_TIMEOUT_POLICY.maxSec}" step="30" data-njp="preset-dm-timeout-sec" value="${esc(curToSec)}" style="width:84px;padding:3px 6px">
            </div>
            <div style="display:flex;gap:5px;flex-wrap:wrap">${chipsHtml}</div>
            <div class="njp-muted">${esc(planHint)}</div>
          </div>`;
        })()}
        <div class="njp-muted">开启后私信/通话通过酒馆助手 <code>TavernHelper.generate()</code> 静默复用当前酒馆预设与破甲，不污染主聊天楼层（${presetGenReady ? '当前环境可用' : '当前环境未检测到 TavernHelper.generate，触发时将提示降级'}）；动态/论坛/早报等 JSON 刷新仍由独立副 API 负责。关闭后按下方「独立副 API / 走主聊天（写楼层）」通道生效。</div>
      </div>
      <details class="njp-card njp-details" data-njp-det="api"${(!subReady || ui.apiDetailsOpen || ui.apiStatus) ? ' open' : ''}>
        <summary class="njp-details-sum">
          <span class="njp-sum-l"><span class="njp-sum-arrow">▶</span><span>🔑 独立副 API 配置（防消耗主 API）</span></span>
          <span class="njp-status-pill${subReady ? ' ok' : ''}">${subReady ? '已连通' : '未配置'}</span>
        </summary>
        <div class="njp-details-body">
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            <button type="button" class="njp-chip${cfg.channel === 'sub' ? ' on' : ''}" data-njp="api-chan" data-chan="sub">独立副 API（0 耗主卡）</button>
            <button type="button" class="njp-chip${cfg.channel !== 'sub' ? ' on' : ''}" data-njp="api-chan" data-chan="main">酒馆主聊天（走主剧情）</button>
          </div>
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
            <span class="njp-muted">接口格式：</span>
            <button type="button" class="njp-chip${(!cfg.apiFormat || cfg.apiFormat === 'auto') ? ' on' : ''}" data-njp="api-format" data-fmt="auto">自动识别</button>
            <button type="button" class="njp-chip${cfg.apiFormat === 'openai' ? ' on' : ''}" data-njp="api-format" data-fmt="openai">OpenAI 兼容</button>
            <button type="button" class="njp-chip${cfg.apiFormat === 'gemini' ? ' on' : ''}" data-njp="api-format" data-fmt="gemini">Gemini 原生</button>
          </div>
          <div class="njp-muted">配置仅保存在本机浏览器，不写入角色卡或存档变量。当前识别：${resolveApiFormat(cfg) === 'gemini' ? 'Gemini 原生（/v1beta + ?key=）' : 'OpenAI 兼容（/v1）'}。</div>
          <input class="njp-inp" id="njp-api-url" value="${esc(cfg.baseUrl)}" placeholder="API 地址（兼容 OpenAI /v1 与 Gemini /v1beta，末尾斜杠自动归一）">
          <div style="display:flex;gap:5px">
            <input class="njp-inp" id="njp-api-key" type="${cfg.showKey ? 'text' : 'password'}" value="${esc(cfg.apiKey)}" placeholder="API Key (sk-...)">
            <button type="button" class="njp-btn sm" data-njp="api-toggle-key">${cfg.showKey ? '隐藏' : '显示'}</button>
          </div>
          <input class="njp-inp" id="njp-api-model" value="${esc(cfg.model)}" placeholder="模型名（如 gpt-4o-mini / deepseek-chat / gemini-2.5-flash）">
          ${modelSel}
          <div style="display:flex;gap:6px">
            <div style="flex:1"><div class="njp-muted">温度</div><input class="njp-inp" id="njp-api-temp" type="number" step="0.05" min="0" max="2" value="${esc(cfg.temperature)}"></div>
            <div style="flex:1"><div class="njp-muted">最大 Token</div><input class="njp-inp" id="njp-api-maxt" type="number" step="32" min="32" value="${esc(cfg.maxTokens)}"></div>
            <div style="flex:1"><div class="njp-muted">超时(秒,0不限)</div><input class="njp-inp" id="njp-api-timeout" type="number" step="30" min="0" max="${PHONE_TIMEOUT_POLICY.maxSec}" value="${esc(normalizePhoneTimeoutSec(cfg.subApiTimeoutSec, PHONE_TIMEOUT_POLICY.subApiDefaultSec))}"></div>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            <button type="button" class="njp-btn pri sm" data-njp="api-save">保存配置</button>
            <button type="button" class="njp-btn sm" data-njp="api-fetch-models"${ui.apiBusy ? ' disabled' : ''}>拉取模型</button>
            <button type="button" class="njp-btn sm" data-njp="api-test"${ui.apiBusy ? ' disabled' : ''}>测试连通</button>
          </div>
          ${statusBox}
        </div>
      </details>
      <div class="njp-card" style="display:flex;flex-direction:column;gap:6px">
        <div style="font-weight:700;color:var(--nj-ink)">一键模式预设（底栏精简）</div>
        <div style="display:flex;gap:6px;flex-wrap:wrap">
          <button type="button" class="njp-chip${curPreset === 'minimal' ? ' on' : ''}" data-njp="app-preset" data-preset="minimal">极简新手（4 核心）</button>
          <button type="button" class="njp-chip${curPreset === 'social' ? ' on' : ''}" data-njp="app-preset" data-preset="social">社交探索（+热搜/附近/漂流瓶）</button>
          <button type="button" class="njp-chip${curPreset === 'full' ? ' on' : ''}" data-njp="app-preset" data-preset="full">全能终端（全部开启）</button>
        </div>
        <div class="njp-muted">隐藏的模块可从底栏「+更多」随时打开，且自动静默不耗副 API。</div>
        <details class="njp-details" data-njp-det="apps" style="border-top:1px solid var(--nj-line);margin-top:2px"${ui.appsDetailsOpen ? ' open' : ''}>
          <summary class="njp-details-sum" style="padding:6px 2px 2px;font-size:11.5px;border-left:none">
            <span class="njp-sum-l"><span class="njp-sum-arrow">▶</span><span>逐项勾选底栏应用</span></span>
            <span class="njp-status-pill">${enabledAppCount}/${apps.length}</span>
          </summary>
          <div class="njp-details-body" style="padding:4px 0 0;border-top:none;gap:2px">${appRows}</div>
        </details>
      </div>
      <div class="njp-card" style="display:flex;flex-direction:column;gap:4px">
        <div style="font-weight:700;margin-bottom:2px;color:var(--nj-ink)">小手机美化风格</div>
        <label class="njp-switch-row">
          <span>界面皮肤主题</span>
          <select class="njp-sel" data-njp="skin-style">
            <option value="classic"${(tg.skinStyle || 'classic') === 'classic' ? ' selected' : ''}>经典原版（跟随大区）</option>
            <option value="elysium"${tg.skinStyle === 'elysium' ? ' selected' : ''}>极乐霓虹 · 高定杂志风</option>
          </select>
        </label>
      </div>
      <div class="njp-card" data-njp-section="story" style="display:flex;flex-direction:column;gap:4px">
        <div style="font-weight:700;margin-bottom:2px;color:var(--nj-ink)">🔗 正文与小手机双向互通</div>
        <div class="njp-muted">零存档污染 · 低 Token 滑窗：默认读最近 3 楼正文（想完整读长文可把字数设为 0 不截断），近期私聊也会自动同步给正文 AI。</div>
        <div style="display:flex;flex-direction:column;gap:5px;padding:3px 0">
          <div class="njp-switch-row" style="padding:0">
            <span>私聊/通话读取正文楼数（0=关闭）</span>
            <input type="number" min="0" step="1" class="njp-in" style="width:88px;text-align:center" data-njp="story-ctx-floors" value="${Number(tg.storyContextFloors != null ? tg.storyContextFloors : 3)}">
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:4px">
            ${[0, 3, 5, 10, 20].map(n => `<button type="button" class="njp-chip${Number(tg.storyContextFloors != null ? tg.storyContextFloors : 3) === n ? ' on' : ''}" data-njp="preset-story-floors" data-val="${n}">${n === 0 ? '关闭(0)' : n + '楼'}</button>`).join('')}
          </div>
        </div>
        <div style="display:flex;flex-direction:column;gap:5px;padding:3px 0">
          <div class="njp-switch-row" style="padding:0">
            <span>私聊/通话读取字数上限（0=不截断）</span>
            <input type="number" min="0" step="100" class="njp-in" style="width:88px;text-align:center" data-njp="story-ctx-chars" value="${Number(tg.storyContextMaxChars != null ? tg.storyContextMaxChars : 1800)}">
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:4px">
            ${[0, 1800, 4000, 8000, 16000].map(c => `<button type="button" class="njp-chip${Number(tg.storyContextMaxChars != null ? tg.storyContextMaxChars : 1800) === c ? ' on' : ''}" data-njp="preset-story-chars" data-val="${c}">${c === 0 ? '不截断(0)' : c + '字'}</button>`).join('')}
          </div>
        </div>
        <label class="njp-switch-row" style="cursor:pointer">
          <span>近期私聊自动注入正文（≤3 楼自动衰减）</span>
          <input type="checkbox" data-njp="toggle-sync-dm-main" ${tg.syncDmToMain !== false ? 'checked' : ''}>
        </label>
        <label class="njp-switch-row" style="cursor:pointer">
          <span>正文显式私聊自动录入小手机（&lt;dm&gt;/终端私信）</span>
          <input type="checkbox" data-njp="toggle-sync-story-dm" ${tg.syncStoryDmToPhone !== false ? 'checked' : ''}>
        </label>
      </div>
      <div class="njp-card" style="display:flex;flex-direction:column;gap:4px">
        <div class="njp-row" style="margin-bottom:2px">
          <span style="font-weight:700;color:var(--nj-ink)">🔄 自动刷新与频率设置</span>
          <span class="njp-status-pill${fa.enabled !== false ? ' ok' : ''}">${fa.enabled !== false ? '已开启' : '已关闭'}</span>
        </div>
        <div class="njp-muted">副 API 优先 · 无副 API 自动走本地速报；被隐藏的模块自动静默。</div>
        <label class="njp-switch-row" style="cursor:pointer">
          <span>开启自动刷新总开关</span>
          <input type="checkbox" data-njp="toggle-feed-enabled" ${fa.enabled !== false ? 'checked' : ''}>
        </label>
        <label class="njp-switch-row" style="cursor:pointer">
          <span>新楼层推进时自动刷新</span>
          <input type="checkbox" data-njp="toggle-feed-floor" ${fa.onFloor !== false ? 'checked' : ''}>
        </label>
        <label class="njp-switch-row">
          <span>每几楼触发一次</span>
          <select class="njp-sel" data-njp="feed-floor-step">
            ${[1, 2, 3, 5, 10].map(n => `<option value="${n}"${Number(fa.floorStep || 2) === n ? ' selected' : ''}>每 ${n} 楼</option>`).join('')}
          </select>
        </label>
        <label class="njp-switch-row">
          <span>最短冷却节流</span>
          <select class="njp-sel" data-njp="feed-cooldown-sec">
            ${[30, 60, 90, 180].map(s => `<option value="${s}"${Number(fa.cooldownSec || 90) === s ? ' selected' : ''}>${s}s</option>`).join('')}
          </select>
        </label>
        <label class="njp-switch-row" style="cursor:pointer">
          <span>切入对应模块时自动刷新</span>
          <input type="checkbox" data-njp="toggle-feed-open" ${fa.onOpen !== false ? 'checked' : ''}>
        </label>
        <label class="njp-switch-row">
          <span>定时轮询间隔（仅前台展开时生效）</span>
          <select class="njp-sel" data-njp="feed-poll-min">
            ${[0, 3, 5, 10].map(m => `<option value="${m}"${Number(fa.pollMin || 0) === m ? ' selected' : ''}>${m === 0 ? '关闭' : m + ' 分钟'}</option>`).join('')}
          </select>
        </label>
        <div style="border-top:1px solid var(--nj-line);margin-top:3px;padding-top:6px;display:flex;flex-direction:column;gap:5px">
          <div class="njp-muted" style="font-size:10.5px">参与自动刷新的活态模块</div>
          <div style="display:flex;flex-wrap:wrap;gap:5px">
            ${feedMods.map(([k, label]) => `<button type="button" class="njp-chip${fa[k] !== false ? ' on' : ''}" data-njp="toggle-feed-chip" data-kind="${k}">${label}</button>`).join('')}
          </div>
        </div>
      </div>
      <div class="njp-card" style="display:flex;flex-direction:column;gap:4px">
        <div style="font-weight:700;margin-bottom:2px;color:var(--nj-ink)">全局交互总开关</div>
        <label class="njp-switch-row" style="cursor:pointer">
          <span>允许副 API 自动附带差分表情包</span>
          <input type="checkbox" data-njp="toggle-autosticker" ${cfg.autoSticker !== false ? 'checked' : ''}>
        </label>
        <label class="njp-switch-row" style="cursor:pointer">
          <span>走主聊天时默认直接发送（取消则仅填框）</span>
          <input type="checkbox" data-njp="toggle-autosend" ${loc.autoSend !== false ? 'checked' : ''}>
        </label>
      </div>
      ${(() => {
        const cp = (tg && tg.customPrompts) ? tg.customPrompts : DEF_CUSTOM_PROMPTS;
        const cpm = (tg && tg.customPromptModes) ? tg.customPromptModes : DEF_CUSTOM_PROMPT_MODES;
        const activeTab = PROMPT_TABS.find(t => t.id === ui.promptTab) || PROMPT_TABS[0];
        const customCount = PROMPT_TABS.filter(t => String(cp[t.id] || '').trim()).length;
        const curVal = String(cp[activeTab.id] || '');
        const curMode = (ui.promptDraftKind === activeTab.id && ui.promptDraftMode) ? ui.promptDraftMode : (cpm[activeTab.id] === 'override' ? 'override' : 'append');
        return `
      <details class="njp-card njp-details" data-njp-det="prompts"${ui.promptDetailsOpen ? ' open' : ''}>
        <summary class="njp-details-sum">
          <span class="njp-sum-l"><span class="njp-sum-arrow">▶</span><span>✍️ 自定义 AI 提示词</span></span>
          <span class="njp-status-pill${customCount > 0 ? ' ok' : ''}">${customCount > 0 ? '已定制 ' + customCount + ' 项' : '默认'}</span>
        </summary>
        <div class="njp-details-body">
          <div class="njp-muted">小白推荐先用「追加指令」补几句口吻要求；想彻底重写再切「完全覆盖」并点下方「载入当前默认完整提示词」当模板，随时可恢复默认。</div>
          <div style="display:flex;gap:5px;flex-wrap:wrap">
            ${PROMPT_TABS.map(t => {
              const hasCustom = !!String(cp[t.id] || '').trim();
              const isOv = cpm[t.id] === 'override' && hasCustom;
              return `<button type="button" class="njp-chip${t.id === activeTab.id ? ' on' : ''}" data-njp="prompt-tab" data-kind="${esc(t.id)}">${esc(t.label)}${isOv ? ' ★' : (hasCustom ? ' •' : '')}</button>`;
            }).join('')}
          </div>
          <div style="display:flex;gap:5px;flex-wrap:wrap;align-items:center">
            <span class="njp-muted" style="font-size:10.5px">生效模式：</span>
            <button type="button" class="njp-chip${curMode === 'append' ? ' on' : ''}" data-njp="prompt-mode" data-kind="${esc(activeTab.id)}" data-mode="append">追加指令</button>
            <button type="button" class="njp-chip${curMode === 'override' ? ' on' : ''}" data-njp="prompt-mode" data-kind="${esc(activeTab.id)}" data-mode="override">完全覆盖系统提示词</button>
          </div>
          <textarea class="njp-ta" id="njp-custom-prompt-ta" rows="7" placeholder="${esc(activeTab.hint)}">${esc(curVal)}</textarea>
          <div class="njp-muted" style="font-size:10.5px">可用占位符：<code>{{角色名}}</code>、<code>{{玩家名}}</code>、<code>{{大区}}</code>、<code>{{时间}}</code>、<code>{{关系}}</code>、<code>{{楼层}}</code>、<code>{{档案}}</code>、<code>{{正文}}</code>、<code>{{往日备忘}}</code>、<code>{{热搜}}</code></div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">
            <button type="button" class="njp-btn pri sm" data-njp="prompt-save" data-kind="${esc(activeTab.id)}">保存提示词</button>
            <button type="button" class="njp-btn sm" data-njp="prompt-load-default" data-kind="${esc(activeTab.id)}">载入当前默认完整提示词</button>
            <button type="button" class="njp-btn sm" data-njp="prompt-reset" data-kind="${esc(activeTab.id)}">恢复默认</button>
            ${ui.promptSavedMsg ? `<span class="njp-muted" style="color:var(--nj-main);font-weight:600">${esc(ui.promptSavedMsg)}</span>` : ''}
          </div>
        </div>
      </details>`;
      })()}`;
  }

  function renderCallView(sd) {
    const c = ui.call;
    if (!c || !c.active) return '';
    const dur = formatCallDur((Date.now() - c.startMs) / 1000);
    const chain = buildAvatarChain(c.peer, c.mood || '微笑', sd);
    const first = chain.shift() || '';
    const fbAttr = chain.length ? ` data-njp-fb="${esc(encodeFbList(chain))}"` : '';
    const cap = `${c.peer} · ${c.mood || '微笑'}`;
    const errBox = ui.subError ? `<div class="njp-banner-err" style="width:100%;text-align:left"><div>${esc(ui.subError.msg)}</div><div class="njp-row" style="flex-wrap:wrap;gap:5px">${ui.subError.retryPayload ? '<button type="button" class="njp-btn pri sm" data-njp="dm-retry-gen">重试</button>' : ''}${ui.subError.partialText ? '<button type="button" class="njp-btn sm" data-njp="dm-adopt-partial">采纳已收</button>' : ''}${ui.subError.fallbackText ? '<button type="button" class="njp-btn sm" data-njp="fallback-main-send">改走主聊天</button>' : ''}<button type="button" class="njp-btn sm" data-njp="sub-err-close">忽略</button></div></div>` : '';
    return `
      <div class="njp-call-stage">
        <div style="display:flex;flex-direction:column;align-items:center;gap:4px">
          <div style="font-weight:700;font-size:15px">${esc(c.peer)}</div>
          <div style="display:flex;align-items:center;gap:8px">
            <span class="njp-chip on" id="njp-call-timer">${esc(dur)}</span>
            <span class="njp-chip">${esc(c.mood || '微笑')}</span>
          </div>
        </div>
        <div style="display:flex;flex-direction:column;align-items:center;gap:10px">
          <div class="njp-call-avatar-wrap" data-njp-zoom="${esc(cap)}">${first ? `<img data-njp-av="1" data-njp-avk="${esc(c.peer + '::' + (c.mood || '微笑'))}" src="${esc(first)}"${fbAttr} alt="${esc(cap)}">` : esc(c.peer.slice(0, 1))}</div>
          <div class="njp-wave" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>
          <div class="njp-card" style="max-width:100%;font-size:12.5px;line-height:1.55">${ui.subThinking ? `<div style="display:flex;align-items:center;justify-content:space-between;gap:8px"><span id="njp-call-wait-text">${esc(formatDmWaitText(ui.dmWait))}</span><button type="button" class="njp-btn sm" data-njp="dm-cancel-gen">中止</button></div>` : esc(c.lastLine || '')}</div>
          ${errBox}
        </div>
        <div style="width:100%;display:flex;flex-direction:column;gap:7px">
          <div style="display:flex;gap:6px">
            <input class="njp-inp" id="njp-call-input" placeholder="对「${esc(c.peer)}」说点什么…">
            <button type="button" class="njp-btn pri sm" data-njp="call-say"${(isDmInstantReplyReady() && ui.subThinking) ? ' disabled' : ''}>说话</button>
          </div>
          <button type="button" class="njp-btn danger" data-njp="call-end">挂断通话</button>
        </div>
      </div>`;
  }

  // 开放式新手指引卡片注册表（默认 4 张核心卡，外部扩展可通过 P.ChordPhone.registerGuideCard 增补或覆盖）
  const guideCards = [
    {
      id: 'basics',
      order: 10,
      icon: '🧭',
      title: '底栏速览 · 不迷路',
      desc: '底栏可左右滑；「私聊」找同伴互动，「网购」买补给，「热搜」看世界风向，其余收纳在「+更多」。怕眼花可一键切极简。',
      actionLabel: '⚡ 极简 4 核心',
      actionAct: 'app-preset',
      actionAttrs: { 'data-preset': 'minimal' },
    },
    {
      id: 'story-sync',
      order: 20,
      icon: '🔗',
      title: '读正文互通 · 去上限',
      desc: '私聊与通话默认自动读最近 3 楼正文；可自由调楼数，把字数设为 <b>0 = 完全不截断</b>。近期私聊也会自动回传正文（≤3 楼衰减，零存档污染）。',
      actionLabel: '去调读正文 →',
      actionAct: 'guide-jump',
      actionAttrs: { 'data-target': 'story' },
    },
    {
      id: 'custom-prompts',
      order: 30,
      icon: '✍️',
      title: '提示词自由魔改',
      desc: '想调口吻、字数或加专属规矩？支持按场景<b>追加指令</b>或<b>完全覆盖系统提示词</b>，可载入默认模板照着改，随时恢复默认零风险。',
      actionLabel: '去改提示词 →',
      actionAct: 'guide-jump',
      actionAttrs: { 'data-target': 'prompts' },
    },
    {
      id: 'anti-derail',
      order: 40,
      icon: '🛡️',
      title: '自动防串戏 · 0 耗主卡',
      desc: 'AI 只回应标有 <b>[此刻…]</b> 的最新发言，旧私信归为背景备忘绝不串台；配独立副 API 后聊天刷动态 <b>0 耗主聊天</b>，隐藏应用自动静默。',
      actionLabel: '去配副 API →',
      actionAct: 'guide-jump',
      actionAttrs: { 'data-target': 'api' },
    },
  ];
  function registerGuideCard(card) {
    if (!card || !card.id || !card.title) return false;
    const id = String(card.id).trim();
    if (!id) return false;
    const idx = guideCards.findIndex(c => c.id === id);
    const normalized = Object.assign({ order: 100, icon: '✦', desc: '' }, card, { id });
    if (idx >= 0) guideCards[idx] = normalized;
    else guideCards.push(normalized);
    guideCards.sort((a, b) => (Number(a.order) || 100) - (Number(b.order) || 100));
    return true;
  }
  function unregisterGuideCard(id) {
    const key = String(id || '').trim();
    const idx = guideCards.findIndex(c => c.id === key);
    if (idx < 0) return false;
    guideCards.splice(idx, 1);
    return true;
  }
  function renderPhoneGuideHtml(sd, tg) {
    const cardsHtml = guideCards.map(c => {
      const attrs = c.actionAttrs && typeof c.actionAttrs === 'object'
        ? Object.keys(c.actionAttrs).map(k => ` ${esc(k)}="${esc(c.actionAttrs[k])}"`).join('')
        : '';
      const btnHtml = (c.actionLabel && c.actionAct)
        ? `<div class="njp-guide-item-ft"><button type="button" class="njp-guide-jump" data-njp="${esc(c.actionAct)}"${attrs}>${esc(c.actionLabel)}</button></div>`
        : '';
      const descHtml = typeof c.renderDesc === 'function' ? String(c.renderDesc({ sd, tg, esc }) || '') : String(c.desc || '');
      return `<div class="njp-guide-item" data-guide-id="${esc(c.id)}">
        <div class="njp-guide-item-t">${esc(c.icon || '✦')} ${esc(c.title)}</div>
        <div class="njp-guide-item-d">${descHtml}</div>
        ${btnHtml}
      </div>`;
    }).join('');
    const brandName = getShellBrandName(sd);
    const brandIcon = isAncientOrNoTerminalIso(sd) ? '✉' : '📱';
    return `<div class="njp-welcome-tip" role="region" aria-label="${esc(brandName)}新手指引">
      <div class="njp-guide-hd">
        <span class="njp-guide-title">${brandIcon} ${esc(brandName)} · 30秒新手指引</span>
        <div style="display:flex;gap:5px;flex-shrink:0">
          <button type="button" class="njp-welcome-tip-btn" data-njp="guide-toggle">收起</button>
          <button type="button" class="njp-welcome-tip-btn" data-njp="dismiss-welcome">不再提示</button>
        </div>
      </div>
      <div class="njp-guide-grid">${cardsHtml}</div>
      <div class="njp-guide-foot">
        <span>💡 随时点右上角 <b>❓</b> 可重新展开本指引</span>
        <span>⚙ 设置可随时调整全部开关</span>
      </div>
    </div>`;
  }

  function render() {
    if (_isRendering) return;
    _isRendering = true;
    try {
      ensureFab();
      updateFabBadge();
      if (!ui.open) {
        if (callTimerId && (!ui.call || !ui.call.active)) {
          clearInterval(callTimerId);
          callTimerId = null;
        }
        destroyShellContent();
        return;
      }
      const sh = ensureShell();
      const prevBody = sh.querySelector ? sh.querySelector('.njp-body') : null;
      const prevScrollTop = prevBody ? Number(prevBody.scrollTop || 0) : 0;
      const prevStream = sh.querySelector ? sh.querySelector('.njp-chat-stream') : null;
      const prevStreamScrollTop = prevStream ? Number(prevStream.scrollTop || 0) : 0;
      const prevStreamAtBottom = prevStream
        ? ((prevStream.scrollHeight - prevStream.scrollTop - prevStream.clientHeight) <= 48)
        : true;
      if (prevBody && prevBody.querySelector && ui.settingsOpen) {
        const apiDet = prevBody.querySelector('details[data-njp-det="api"]');
        const appsDet = prevBody.querySelector('details[data-njp-det="apps"]');
        const promptDet = prevBody.querySelector('details[data-njp-det="prompts"]');
        if (apiDet) ui.apiDetailsOpen = !!apiDet.open;
        if (appsDet) ui.appsDetailsOpen = !!appsDet.open;
        if (promptDet) ui.promptDetailsOpen = !!promptDet.open;
      }
    const sd = readStatData();
    const loc = loadLocal();
    const tg = loadToggles();
    const fa = (tg && tg.feedAuto) ? tg.feedAuto : DEF_FEED_AUTO;
    const curRegion = getSafeRegionName(sd);
    const curTime = String((sd.世界 && sd.世界.时间段) || '');
    sh.setAttribute('data-bone', resolveBone(sd));
    sh.setAttribute('data-theme', isDarkBg() ? 'dark' : 'light');
    sh.setAttribute('data-skin', (tg && tg.skinStyle === 'elysium') ? 'elysium' : 'classic');
    sh.classList.remove('njp-hidden');
    if (!sh.dataset.njpPosInit) {
      sh.dataset.njpPosInit = '1';
      positionShellOnOpen(sh);
    }

    const enabledApps = getEnabledApps();
    const hiddenApps = apps.filter(a => !isAppEnabled(a.id));
    if (!apps.some(a => a.id === ui.appId)) ui.appId = enabledApps[0].id;
    const activeApp = apps.find(a => a.id === ui.appId) || enabledApps[0];
    if (!hiddenApps.length && ui.moreOpen) ui.moreOpen = false;
    const curViewKey = ui.settingsOpen
      ? 'settings'
      : (ui.moreOpen
        ? 'more-drawer'
        : ((ui.call && ui.call.active) ? ('call:' + ui.call.peer) : `${ui.appId}:${ui.chatPeer}:${ui.forumPostKey || ui.forumPostIdx}`));
    let titleSuffix = activeApp ? activeApp.title : '';
    let bodyHtml = '';
    if (ui.settingsOpen) {
      titleSuffix = '设置中心';
      bodyHtml = renderSettingsView(loc);
    } else if (ui.moreOpen) {
      titleSuffix = '更多应用';
      bodyHtml = renderMoreDrawerView(hiddenApps);
    } else if (ui.call && ui.call.active) {
      titleSuffix = '视频通话';
      bodyHtml = renderCallView(sd);
    } else if (activeApp) {
      try { bodyHtml = String(activeApp.render({ sd, loc, esc, renderAvatar, sendToChat }) || ''); }
      catch (e) { bodyHtml = '<div class="njp-empty">组件渲染异常，请稍后重试。</div>'; }
      const showGuide = ui.guideOpen === null ? !isWelcomeTipDismissed() : Boolean(ui.guideOpen);
      if (showGuide) {
        bodyHtml = renderPhoneGuideHtml(sd, tg) + bodyHtml;
      }
    }
    const dmUnread = getDmUnread(sd, loc);
    const inNormalApp = !ui.settingsOpen && !ui.moreOpen && !(ui.call && ui.call.active);
    const activeIsHidden = inNormalApp && activeApp && !isAppEnabled(activeApp.id);
    const moreBtnHtml = hiddenApps.length
      ? `<button type="button" class="njp-dock-btn${!ui.settingsOpen && !(ui.call && ui.call.active) && (ui.moreOpen || activeIsHidden) ? ' on' : ''}" data-njp="more-toggle" title="展开更多收纳应用"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg><span>更多</span></button>`
      : '';
    const dockHtml = enabledApps.map(a => {
      const cnt = a.id === 'chat' ? dmUnread : (Number(badges[a.id]) || 0);
      return `<button type="button" class="njp-dock-btn${inNormalApp && activeApp && a.id === activeApp.id ? ' on' : ''}" data-njp="tab" data-app="${esc(a.id)}">${a.icon || ''}<span>${esc(a.title)}</span>${cnt > 0 ? `<span class="njp-dock-dot">${cnt > 99 ? '99+' : cnt}</span>` : ''}</button>`;
    }).join('') + moreBtnHtml;

    const topTitleEl = sh.querySelector ? sh.querySelector('.njp-top-title') : null;
    const topSubEl = sh.querySelector ? sh.querySelector('.njp-top-sub') : null;
    const bodyEl = sh.querySelector ? sh.querySelector('.njp-body') : null;
    const dockEl = sh.querySelector ? sh.querySelector('.njp-dock') : null;
    const titleText = `${getShellBrandName(sd)} · ${titleSuffix}`;
    const isPeerTyping = !!(ui.subThinking && inNormalApp && ui.appId === 'chat' && ui.chatPeer);
    const subText = isPeerTyping ? '对方正在输入中…' : `${curRegion}${curTime ? ' · ' + curTime : ''}`;
    if (topTitleEl && topSubEl && bodyEl && dockEl) {
      if (topTitleEl.textContent !== titleText) topTitleEl.textContent = titleText;
      if (topSubEl.textContent !== subText) topSubEl.textContent = subText;
      bodyEl.innerHTML = bodyHtml;
      attachImgsWithCache(bodyEl);
      if (_lastRenderViewKey === curViewKey && prevScrollTop > 0) {
        bodyEl.scrollTop = prevScrollTop;
      } else if (_lastRenderViewKey !== curViewKey) {
        bodyEl.scrollTop = 0;
      }
      if (dockHtml !== _lastDockHtml) {
        dockEl.innerHTML = dockHtml;
        _lastDockHtml = dockHtml;
      }
      bindDockWheel(dockEl);
    } else {
      sh.innerHTML = `
        <div class="njp-top">
          <div class="njp-top-l">
            <div class="njp-top-title">${esc(titleText)}</div>
            <div class="njp-top-sub">${esc(subText)}</div>
          </div>
          <div class="njp-top-r">
            <button type="button" class="njp-icon-btn" data-njp="clear-all-badges" title="一键清除全部未读红点（不自动回复/拒绝邀约）" aria-label="全部已读">✓<span class="njp-top-btn-txt"> 已读</span></button>
            <button type="button" class="njp-icon-btn" data-njp="guide-toggle" title="展开/收起${esc(getShellBrandName(sd))}速览导览" aria-label="新手导览">❓</button>
            <button type="button" class="njp-icon-btn" data-njp="settings-toggle" title="独立副 API 与功能开关">⚙<span class="njp-top-btn-txt"> 设置</span></button>
            <button type="button" class="njp-icon-btn" data-njp="refresh" title="刷新当前页面">↻<span class="njp-top-btn-txt"> 刷新</span></button>
            <button type="button" class="njp-icon-btn" data-njp="close" aria-label="关闭">${SVG.close}</button>
          </div>
        </div>
        <div class="njp-body">${bodyHtml}</div>
        <div class="njp-dock-wrap"><nav class="njp-dock">${dockHtml}</nav></div>`;
      _lastDockHtml = dockHtml;
      const nextDock = sh.querySelector ? sh.querySelector('.njp-dock') : null;
      if (nextDock) bindDockWheel(nextDock);
      const nextBody = sh.querySelector ? sh.querySelector('.njp-body') : null;
      if (nextBody) attachImgsWithCache(nextBody);
      if (nextBody && _lastRenderViewKey === curViewKey && prevScrollTop > 0) {
        nextBody.scrollTop = prevScrollTop;
      }
    }
    const streamEl = sh.querySelector ? sh.querySelector('.njp-chat-stream') : null;
    if (streamEl) {
      const sameView = (_lastRenderViewKey === curViewKey);
      if (!sameView || _forceScrollChatBottom || prevStreamAtBottom) {
        streamEl.scrollTop = streamEl.scrollHeight;
      } else {
        streamEl.scrollTop = Math.min(prevStreamScrollTop, Math.max(0, streamEl.scrollHeight - streamEl.clientHeight));
      }
    }
    _forceScrollChatBottom = false;
    _lastRenderViewKey = curViewKey;
    _pendingFeedRender = false;
    } finally {
      _isRendering = false;
    }
  }

  function readApiFormIntoCfg(patch) {
    const cfg = loadApiCfg();
    const u = doc.getElementById('njp-api-url');
    const k = doc.getElementById('njp-api-key');
    const m = doc.getElementById('njp-api-model');
    const t = doc.getElementById('njp-api-temp');
    const mx = doc.getElementById('njp-api-maxt');
    const to = doc.getElementById('njp-api-timeout');
    if (u) cfg.baseUrl = u.value.trim();
    if (k) cfg.apiKey = k.value.trim();
    if (m) cfg.model = m.value.trim();
    if (t) {
      const rawT = String(t.value || '').trim();
      if (rawT !== '') {
        const tv = Number(rawT);
        if (Number.isFinite(tv)) cfg.temperature = Math.max(0, Math.min(2, tv));
      }
    }
    if (mx && mx.value !== '') cfg.maxTokens = Math.max(32, Math.round(Number(mx.value) || 320));
    if (to) {
      const rawTo = String(to.value == null ? '' : to.value).trim();
      if (rawTo !== '') {
        cfg.subApiTimeoutSec = normalizePhoneTimeoutSec(rawTo, PHONE_TIMEOUT_POLICY.subApiDefaultSec);
      }
    }
    if (patch && typeof patch === 'object') Object.assign(cfg, patch);
    cfg.subApiTimeoutSec = normalizePhoneTimeoutSec(cfg.subApiTimeoutSec, PHONE_TIMEOUT_POLICY.subApiDefaultSec);
    saveApiCfg(cfg);
    return cfg;
  }

  function onShellKeydown(e) {
    if (!e || e.key !== 'Enter' || e.shiftKey || e.isComposing) return;
    const t = e.target;
    if (!t || !t.hasAttribute || !t.hasAttribute('data-njp-cmt-inp')) return;
    e.preventDefault();
    const row = t.closest ? t.closest('.njp-cmt-input-row') : null;
    const btn = row && row.querySelector ? row.querySelector('[data-njp="moment-cmt"]') : null;
    if (btn && !btn.disabled) btn.click();
  }

  function onShellInput(e) {
    if (!e || !e.target) return;
    const id = e.target.id;
    if (id === 'njp-chat-input') {
      ui.chatDraft = e.target.value;
      return;
    }
    if (e.isComposing) return;
    if (id !== 'njp-contact-q' && id !== 'njp-gal-q' && id !== 'njp-nearby-q') return;
    if (id === 'njp-contact-q') ui.contactQ = e.target.value;
    else if (id === 'njp-gal-q') ui.galQ = e.target.value;
    else if (id === 'njp-nearby-q') ui.nearbyQ = e.target.value;
    if (_inputRenderTimer) clearTimeout(_inputRenderTimer);
    _inputRenderTimer = setTimeout(() => {
      _inputRenderTimer = 0;
      if (_phoneCleaned || !ui.open) return;
      const prevInp = doc.getElementById(id);
      const wasFocused = Boolean(prevInp && doc.activeElement === prevInp);
      const selStart = (prevInp && typeof prevInp.selectionStart === 'number') ? prevInp.selectionStart : null;
      const selEnd = (prevInp && typeof prevInp.selectionEnd === 'number') ? prevInp.selectionEnd : null;
      const selDir = (prevInp && typeof prevInp.selectionDirection === 'string') ? prevInp.selectionDirection : undefined;
      render();
      if (wasFocused) {
        const inp = doc.getElementById(id);
        if (inp) {
          inp.focus();
          if (selStart !== null && selEnd !== null) {
            const maxLen = inp.value.length;
            const s = Math.max(0, Math.min(selStart, maxLen));
            const en = Math.max(s, Math.min(selEnd, maxLen));
            try { inp.setSelectionRange(s, en, selDir); } catch (_) {}
          }
        }
      }
    }, 120);
  }

  function onShellChange(e) {
    const ds = (e.target && e.target.dataset) ? e.target.dataset : {};
    if (ds.njp === 'toggle-autosend') {
      const loc = loadLocal();
      loc.autoSend = !!e.target.checked;
      saveLocal(loc);
      return;
    }
    if (ds.njp === 'toggle-autosticker') {
      const cfg = loadApiCfg();
      cfg.autoSticker = !!e.target.checked;
      saveApiCfg(cfg);
      return;
    }
    if (ds.njp === 'toggle-app') {
      const id = String(ds.app || '');
      if (!id) return;
      const tg = loadToggles();
      if (!tg.disabledApps || typeof tg.disabledApps !== 'object') tg.disabledApps = {};
      if (e.target.checked) {
        delete tg.disabledApps[id];
      } else {
        const remain = apps.filter(a => a.id !== id && !tg.disabledApps[a.id]);
        if (!remain.length) { e.target.checked = true; return; }
        tg.disabledApps[id] = true;
        badges[id] = 0;
        if (ui.appId === id) ui.appId = remain[0].id;
      }
      saveToggles(tg);
      updateFabBadge();
      render();
      return;
    }
    if (ds.njp === 'api-model-sel') {
      const v = String(e.target.value || '').trim();
      if (v) {
        const cfg = readApiFormIntoCfg();
        cfg.model = v;
        saveApiCfg(cfg);
        render();
      }
      return;
    }
    if (ds.njp === 'gal-toggle-all') {
      ui.galShowAll = !!e.target.checked;
      render();
      return;
    }
    if (ds.njp === 'nearby-toggle-local') {
      ui.nearbyOnlyLocal = !!e.target.checked;
      render();
      return;
    }
    if (ds.njp === 'sticker-char') {
      ui.stickerChar = String(e.target.value || '');
      render();
      return;
    }
    const feedMap = {
      'toggle-feed-enabled': 'enabled',
      'toggle-feed-moments': 'moments',
      'toggle-feed-forum': 'forum',
      'toggle-feed-news': 'news',
      'toggle-feed-nearby': 'nearby',
      'toggle-feed-bottle': 'bottle',
      'toggle-feed-floor': 'onFloor',
      'toggle-feed-open': 'onOpen',
    };
    if (feedMap[ds.njp]) {
      const tg = loadToggles();
      tg.feedAuto[feedMap[ds.njp]] = !!e.target.checked;
      saveToggles(tg);
      syncFeedPollTimer();
      render();
      return;
    }
    if (ds.njp === 'skin-style') {
      const tg = loadToggles();
      tg.skinStyle = (e.target.value === 'elysium') ? 'elysium' : 'classic';
      saveToggles(tg);
      render();
      return;
    }
    if (ds.njp === 'story-ctx-floors') {
      const tg = loadToggles();
      const v = Number(e.target.value);
      tg.storyContextFloors = (Number.isFinite(v) && v >= 0) ? Math.floor(v) : 3;
      saveToggles(tg);
      render();
      return;
    }
    if (ds.njp === 'story-ctx-chars') {
      const tg = loadToggles();
      const v = Number(e.target.value);
      tg.storyContextMaxChars = (Number.isFinite(v) && v >= 0) ? Math.floor(v) : 1800;
      saveToggles(tg);
      render();
      return;
    }
    if (ds.njp === 'toggle-sync-dm-main') {
      const tg = loadToggles();
      tg.syncDmToMain = !!e.target.checked;
      saveToggles(tg);
      syncRecentDmToMainPrompt();
      render();
      return;
    }
    if (ds.njp === 'toggle-sync-story-dm') {
      const tg = loadToggles();
      tg.syncStoryDmToPhone = !!e.target.checked;
      saveToggles(tg);
      reconcileStoryDmMirror(true);
      updateFabBadge({ skipWorldSync: true });
      render();
      return;
    }
    if (ds.njp === 'toggle-use-main-preset-dm') {
      const tg = loadToggles();
      if (ui.subThinking) cancelActiveDmGeneration('mode_switched');
      ui.subError = null;
      tg.useMainPresetForDm = !!e.target.checked;
      saveToggles(tg);
      render();
      return;
    }
    if (ds.njp === 'toggle-skip-tacore-dm') {
      const tg = loadToggles();
      tg.skipTaCoreForDm = !!e.target.checked;
      saveToggles(tg);
      render();
      return;
    }
    if (ds.njp === 'preset-dm-timeout-sec') {
      const tg = loadToggles();
      tg.presetDmTimeoutSec = normalizePhoneTimeoutSec(e.target.value, PHONE_TIMEOUT_POLICY.defaultSec);
      saveToggles(tg);
      render();
      return;
    }
    if (ds.njp === 'feed-floor-step') {
      const tg = loadToggles();
      const v = Number(e.target.value) || 2;
      tg.feedAuto.floorStep = [1, 2, 3, 5, 10].includes(v) ? v : 2;
      saveToggles(tg);
      render();
      return;
    }
    if (ds.njp === 'feed-cooldown-sec') {
      const tg = loadToggles();
      const v = Number(e.target.value) || 90;
      tg.feedAuto.cooldownSec = [30, 60, 90, 180].includes(v) ? v : 90;
      saveToggles(tg);
      render();
      return;
    }
    if (ds.njp === 'feed-poll-min') {
      const tg = loadToggles();
      const v = Number(e.target.value) || 0;
      tg.feedAuto.pollMin = [0, 3, 5, 10].includes(v) ? v : 0;
      saveToggles(tg);
      syncFeedPollTimer();
      render();
    }
  }

  function onShellClick(e) {
    const zoomEl = e.target && e.target.closest ? e.target.closest('[data-njp-zoom]') : null;
    if (zoomEl) {
      const img = zoomEl.querySelector('img');
      if (img && img.src && img.style.display !== 'none') {
        e.stopPropagation();
        openLightbox(img.currentSrc || img.src, zoomEl.dataset.njpZoom || img.alt || '');
        return;
      }
    }
    const el = e.target && e.target.closest ? e.target.closest('[data-njp]') : null;
    if (!el) return;
    const act = el.dataset.njp;
    if (act === 'close') { closePhone(); return; }
    if (act === 'feed-err-close') { ui.feedErr = null; render(); return; }
    if (act === 'feed-err-fallback') {
      const txt = ui.feedErr && ui.feedErr.fallbackText;
      ui.feedErr = null;
      if (txt) { sendToChat(txt); closePhone(); }
      else render();
      return;
    }
    if (act === 'feed-refresh') {
      const k = el.dataset.kind || ui.appId;
      refreshLivingModule(k, { manual: true });
      return;
    }
    if (act === 'guide-toggle') {
      const curOpen = ui.guideOpen === null ? !isWelcomeTipDismissed() : Boolean(ui.guideOpen);
      ui.guideOpen = !curOpen;
      if (ui.guideOpen) {
        if (ui.settingsOpen) readApiFormIntoCfg();
        ui.settingsOpen = false;
        ui.moreOpen = false;
      }
      render();
      return;
    }
    if (act === 'guide-jump') {
      const target = String(el.dataset.target || '').trim();
      ui.guideOpen = false;
      ui.moreOpen = false;
      ui.settingsOpen = true;
      if (target === 'api') ui.apiDetailsOpen = true;
      if (target === 'prompts') ui.promptDetailsOpen = true;
      render();
      const selMap = {
        api: 'details[data-njp-det="api"]',
        story: '[data-njp-section="story"]',
        prompts: 'details[data-njp-det="prompts"]',
      };
      const sel = selMap[target] || (target ? `[data-njp-section="${target}"], details[data-njp-det="${target}"]` : '');
      if (sel) {
        setManagedTimeout(() => {
          const sh = doc.getElementById(SHELL_ID);
          const targetEl = sh && sh.querySelector ? sh.querySelector(sel) : null;
          if (!targetEl) return;
          if (targetEl.tagName === 'DETAILS') targetEl.open = true;
          try { targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) {}
          try {
            targetEl.classList.add('njp-guide-flash');
            setManagedTimeout(() => { try { targetEl.classList.remove('njp-guide-flash'); } catch (e) {} }, 1200);
          } catch (e) {}
        }, 40);
      }
      return;
    }
    if (act === 'dismiss-welcome') {
      dismissWelcomeTip();
      ui.guideOpen = false;
      render();
      return;
    }
    if (act === 'refresh') {
      if (!ui.settingsOpen && LIVE_FEED_APPS.includes(ui.appId)) {
        refreshLivingModule(ui.appId, { manual: true });
        return;
      }
      render();
      return;
    }
    if (act === 'settings-toggle') {
      if (ui.settingsOpen) readApiFormIntoCfg();
      ui.settingsOpen = !ui.settingsOpen;
      if (ui.settingsOpen) ui.moreOpen = false;
      render();
      return;
    }
    if (act === 'more-toggle') {
      if (ui.settingsOpen) readApiFormIntoCfg();
      if (ui.call && ui.call.active) endCall();
      ui.settingsOpen = false;
      ui.moreOpen = !ui.moreOpen;
      render();
      return;
    }
    if (act === 'more-close') {
      ui.moreOpen = false;
      render();
      return;
    }
    if (act === 'drawer-open') {
      const id = String(el.dataset.app || '');
      if (!id || !apps.some(a => a.id === id)) return;
      if (ui.settingsOpen) readApiFormIntoCfg();
      if (ui.call && ui.call.active) endCall();
      ui.settingsOpen = false;
      ui.moreOpen = false;
      switchAppId(id);
      ui.forumPostIdx = -1;
      ui.forumPostKey = '';
      ui.stickerOpen = false;
      ui.giftOpen = false;
      if (ui.appId === 'chat') {
        if (ui.chatPeer) badges.chat = 0;
        else badges.chat = Math.min(Math.max(0, Number(badges.chat) || 0), getDmUnread(readStatData() || {}, loadLocal()));
      }
      if (ui.appId === 'news') {
        markNewsAlertsSeen();
      }
      if (LIVE_FEED_APPS.includes(ui.appId)) {
        badges[ui.appId] = 0;
        maybeAutoRefreshFeeds('open', ui.appId);
      }
      render();
      return;
    }
    if (act === 'drawer-pin') {
      const id = String(el.dataset.app || '');
      if (!id) return;
      const tg = loadToggles();
      if (!tg.disabledApps || typeof tg.disabledApps !== 'object') tg.disabledApps = {};
      delete tg.disabledApps[id];
      saveToggles(tg);
      updateFabBadge();
      render();
      return;
    }
    if (act === 'prompt-tab') {
      const k = String(el.dataset.kind || 'moments');
      if (Object.prototype.hasOwnProperty.call(DEF_CUSTOM_PROMPTS, k)) {
        ui.promptTab = k;
        ui.promptDraftKind = '';
        ui.promptDraftMode = '';
        ui.promptSavedMsg = '';
        ui.promptDetailsOpen = true;
        render();
      }
      return;
    }
    if (act === 'prompt-save') {
      const k = String(el.dataset.kind || ui.promptTab || 'moments');
      if (!Object.prototype.hasOwnProperty.call(DEF_CUSTOM_PROMPTS, k)) return;
      const ta = doc.getElementById('njp-custom-prompt-ta');
      const val = String((ta && ta.value) || '').trim();
      const tg = loadToggles();
      if (!tg.customPrompts || typeof tg.customPrompts !== 'object') tg.customPrompts = Object.assign({}, DEF_CUSTOM_PROMPTS);
      if (!tg.customPromptModes || typeof tg.customPromptModes !== 'object') tg.customPromptModes = Object.assign({}, DEF_CUSTOM_PROMPT_MODES);
      tg.customPrompts[k] = val;
      if (ui.promptDraftKind === k && ui.promptDraftMode) {
        tg.customPromptModes[k] = ui.promptDraftMode === 'override' ? 'override' : 'append';
      }
      ui.promptDraftKind = '';
      ui.promptDraftMode = '';
      saveToggles(tg);
      ui.promptDetailsOpen = true;
      ui.promptSavedMsg = val ? '已保存' : '已清空（走默认）';
      render();
      return;
    }
    if (act === 'preset-story-floors') {
      const v = Number(el.dataset.val);
      if (Number.isFinite(v) && v >= 0) {
        const tg = loadToggles();
        tg.storyContextFloors = Math.floor(v);
        saveToggles(tg);
        render();
      }
      return;
    }
    if (act === 'preset-story-chars') {
      const v = Number(el.dataset.val);
      if (Number.isFinite(v) && v >= 0) {
        const tg = loadToggles();
        tg.storyContextMaxChars = Math.floor(v);
        saveToggles(tg);
        render();
      }
      return;
    }
    if (act === 'prompt-mode') {
      const k = String(el.dataset.kind || ui.promptTab || 'moments');
      const m = el.dataset.mode === 'override' ? 'override' : 'append';
      if (!Object.prototype.hasOwnProperty.call(DEF_CUSTOM_PROMPTS, k)) return;
      const tg = loadToggles();
      if (!tg.customPromptModes || typeof tg.customPromptModes !== 'object') tg.customPromptModes = Object.assign({}, DEF_CUSTOM_PROMPT_MODES);
      const ta = doc.getElementById('njp-custom-prompt-ta');
      if (ta) {
        if (!tg.customPrompts || typeof tg.customPrompts !== 'object') tg.customPrompts = Object.assign({}, DEF_CUSTOM_PROMPTS);
        tg.customPrompts[k] = String(ta.value || '').trim();
      }
      tg.customPromptModes[k] = m;
      ui.promptDraftKind = '';
      ui.promptDraftMode = '';
      saveToggles(tg);
      ui.promptDetailsOpen = true;
      ui.promptSavedMsg = m === 'override' ? '已切换：完全覆盖系统提示词' : '已切换：追加指令';
      render();
      return;
    }
    if (act === 'prompt-load-default') {
      const k = String(el.dataset.kind || ui.promptTab || 'moments');
      if (!Object.prototype.hasOwnProperty.call(DEF_CUSTOM_PROMPTS, k)) return;
      const tpl = getDefaultSystemPromptTemplate(k);
      const ta = doc.getElementById('njp-custom-prompt-ta');
      ui.promptDraftKind = k;
      ui.promptDraftMode = 'override';
      ui.promptDetailsOpen = true;
      ui.promptSavedMsg = '已载入默认完整提示词（待保存生效）';
      if (ta) {
        ta.value = tpl;
        ta.focus();
      }
      try {
        doc.querySelectorAll('[data-njp="prompt-mode"]').forEach(btn => {
          btn.classList.toggle('on', btn.dataset.mode === 'override');
        });
      } catch (e) {}
      return;
    }
    if (act === 'prompt-reset') {
      const k = String(el.dataset.kind || ui.promptTab || 'moments');
      if (!Object.prototype.hasOwnProperty.call(DEF_CUSTOM_PROMPTS, k)) return;
      const tg = loadToggles();
      if (!tg.customPrompts || typeof tg.customPrompts !== 'object') tg.customPrompts = Object.assign({}, DEF_CUSTOM_PROMPTS);
      if (!tg.customPromptModes || typeof tg.customPromptModes !== 'object') tg.customPromptModes = Object.assign({}, DEF_CUSTOM_PROMPT_MODES);
      tg.customPrompts[k] = '';
      tg.customPromptModes[k] = 'append';
      ui.promptDraftKind = '';
      ui.promptDraftMode = '';
      saveToggles(tg);
      ui.promptDetailsOpen = true;
      ui.promptSavedMsg = '已恢复默认';
      render();
      return;
    }
    if (act === 'toggle-feed-chip') {
      const k = String(el.dataset.kind || '');
      if (['moments', 'forum', 'news', 'nearby', 'bottle'].includes(k)) {
        const tg = loadToggles();
        tg.feedAuto[k] = (tg.feedAuto[k] === false);
        saveToggles(tg);
        syncFeedPollTimer();
        render();
      }
      return;
    }
    if (act === 'app-preset') {
      const preset = String(el.dataset.preset || '');
      const tg = loadToggles();
      if (preset === 'minimal') {
        tg.disabledApps = Object.assign({}, DEF_DISABLED_APPS);
      } else if (preset === 'social') {
        tg.disabledApps = { contacts: true, market: true };
      } else if (preset === 'full') {
        tg.disabledApps = {};
      } else {
        return;
      }
      Object.keys(tg.disabledApps).forEach(k => { if (tg.disabledApps[k]) badges[k] = 0; });
      const nextEnabled = getEnabledApps();
      if (!isAppEnabled(ui.appId) && nextEnabled.length) ui.appId = nextEnabled[0].id;
      saveToggles(tg);
      updateFabBadge();
      render();
      return;
    }
    if (act === 'dm-mode-pick') {
      const mode = el.dataset.mode || '';
      const tg = loadToggles();
      if (ui.subThinking) cancelActiveDmGeneration('mode_switched');
      ui.subError = null;
      if (mode === 'preset') {
        tg.useMainPresetForDm = true;
        saveToggles(tg);
      } else if (mode === 'sub') {
        tg.useMainPresetForDm = false;
        saveToggles(tg);
        const cfg = readApiFormIntoCfg({ channel: 'sub' });
        if (!isSubApiReady(cfg)) ui.apiDetailsOpen = true;
      } else if (mode === 'main') {
        tg.useMainPresetForDm = false;
        saveToggles(tg);
        readApiFormIntoCfg({ channel: 'main' });
      }
      ui.apiStatus = null;
      render();
      return;
    }
    if (act === 'preset-timeout-pick') {
      const tg = loadToggles();
      tg.presetDmTimeoutSec = normalizePhoneTimeoutSec(el.dataset.sec, PHONE_TIMEOUT_POLICY.defaultSec);
      saveToggles(tg);
      render();
      return;
    }
    if (act === 'api-chan') {
      const cfg = readApiFormIntoCfg();
      cfg.channel = (el.dataset.chan === 'sub') ? 'sub' : 'main';
      saveApiCfg(cfg);
      ui.apiStatus = null;
      render();
      return;
    }
    if (act === 'api-format') {
      const cfg = readApiFormIntoCfg();
      const f = el.dataset.fmt;
      cfg.apiFormat = (f === 'gemini' || f === 'openai') ? f : 'auto';
      saveApiCfg(cfg);
      ui.apiStatus = null;
      render();
      return;
    }
    if (act === 'api-toggle-key') {
      const cfg = readApiFormIntoCfg();
      cfg.showKey = !cfg.showKey;
      saveApiCfg(cfg);
      render();
      return;
    }
    if (act === 'api-save') {
      readApiFormIntoCfg();
      ui.apiStatus = { ok: true, msg: '配置已保存到本机浏览器。' };
      render();
      return;
    }
    if (act === 'api-fetch-models') { readApiFormIntoCfg(); fetchSubModels(); return; }
    if (act === 'api-test') { readApiFormIntoCfg(); testSubApi(); return; }
    if (act === 'dm-cancel-gen') {
      cancelActiveDmGeneration('user_cancel');
      ui.subError = null;
      render();
      return;
    }
    if (act === 'dm-retry-gen') {
      const payload = ui.subError && ui.subError.retryPayload;
      if (payload && !ui.subThinking) {
        ui.subError = null;
        triggerSubApiReply(payload.peer, payload.userDisplayContent, payload.mainFallbackText, payload.opts);
      } else {
        render();
      }
      return;
    }
    if (act === 'dm-adopt-partial') {
      const errObj = ui.subError;
      const partial = errObj && typeof errObj.partialText === 'string' ? errObj.partialText.trim() : '';
      const payload = errObj && errObj.retryPayload;
      if (partial && payload && payload.peer) {
        const peer = payload.peer;
        const isCall = !!(payload.opts && payload.opts.isCall);
        const cleanPartial = partial
          .replace(/^\s*[\[\【](?:(?:此刻|刚刚|较早前|往日|早期往日私信|\d+天前)[^\]\】]*|[^\]\】]{1,24}·第\d+楼)[\]\】]\s*/gm, '')
          .trim();
        const parsed = parseStickerFromMsg({ 内容: cleanPartial }, peer);
        appendSubMsg(peer, {
          发送者: peer,
          内容: parsed.text || cleanPartial,
          表情: parsed.sticker ? parsed.sticker.mood : '',
          表情角色: parsed.sticker ? parsed.sticker.char : '',
          时间: nowTimeLabel(),
        });
        if (isCall && ui.call && ui.call.active && ui.call.peer === peer) {
          ui.call.lastLine = parsed.text || cleanPartial;
          if (parsed.sticker && parsed.sticker.mood) ui.call.mood = parsed.sticker.mood;
        }
        ui.subError = null;
      }
      render();
      return;
    }
    if (act === 'sub-err-close') { ui.subError = null; render(); return; }
    if (act === 'fallback-main-send') {
      const txt = ui.subError && ui.subError.fallbackText;
      if (txt && sendToChat(txt)) {
        ui.subError = null;
        closePhone();
      } else {
        render();
      }
      return;
    }
    if (act === 'tab') {
      if (ui.settingsOpen) readApiFormIntoCfg();
      if (ui.call && ui.call.active) endCall();
      ui.settingsOpen = false;
      ui.moreOpen = false;
      switchAppId(el.dataset.app || 'chat');
      ui.forumPostIdx = -1;
      ui.forumPostKey = '';
      ui.stickerOpen = false;
      ui.giftOpen = false;
      if (ui.appId === 'chat') {
        if (ui.chatPeer) badges.chat = 0;
        else badges.chat = Math.min(Math.max(0, Number(badges.chat) || 0), getDmUnread(readStatData() || {}, loadLocal()));
      }
      if (ui.appId === 'news') {
        markNewsAlertsSeen();
      }
      if (LIVE_FEED_APPS.includes(ui.appId)) {
        badges[ui.appId] = 0;
        maybeAutoRefreshFeeds('open', ui.appId);
      }
      render();
      return;
    }
    if (act === 'clear-all-badges') {
      clearAllUnreadBadges();
      return;
    }
    if (act === 'invite-accept' || act === 'invite-decline' || act === 'invite-postpone' || act === 'invite-observe') {
      const iid = el.dataset.id || '';
      const memId = el.dataset.mem || '';
      const peer = el.dataset.peer || '对方';
      const sum = el.dataset.sum || '';
      if (act === 'invite-accept') {
        writeInviteActionToMvu(iid, memId, '', '已赴约');
        fillChatInput(`回应「${peer}」的邀约${sum ? '（' + sum + '）' : ''}：好，我这就准备赴约。`);
        closePhone();
        updateFabBadge();
        return;
      }
      if (act === 'invite-decline') {
        writeInviteActionToMvu(iid, memId, '', '婉拒');
        fillChatInput(`向「${peer}」婉拒邀约${sum ? '（' + sum + '）' : ''}：眼下另有安排，这次先不赴约了。`);
        closePhone();
        updateFabBadge();
        return;
      }
      if (act === 'invite-postpone') {
        writeInviteActionToMvu(iid, memId, '', '延后', { postponeDay: computePhoneNextDayStr(readStatData(), 1) });
        updateFabBadge();
        render();
        return;
      }
      if (act === 'invite-observe') {
        writeInviteActionToMvu(iid, memId, '', '旁观');
        updateFabBadge();
        render();
        return;
      }
    }
    if (act === 'tipoff-reply') {
      const tid = el.dataset.id || '';
      const loc = loadLocal();
      const tip = Array.isArray(loc.wsTipoffs) ? loc.wsTipoffs.find(t => t && t.id === tid) : null;
      if (tip) {
        tip.read = true;
        saveLocal(loc);
        writeInviteActionToMvu(tip.nodeId || '', tip.memId || '', tip.evKey || '', '已赴约');
        fillChatInput(tip.replyPrompt || `收到「${tip.peer}」的来信，我这就过去看看情况。`);
        closePhone();
        updateFabBadge();
      }
      return;
    }
    if (act === 'tipoff-decline') {
      const tid = el.dataset.id || '';
      const loc = loadLocal();
      const tip = Array.isArray(loc.wsTipoffs) ? loc.wsTipoffs.find(t => t && t.id === tid) : null;
      if (tip) {
        tip.read = true;
        tip.dismissed = true;
        saveLocal(loc);
        writeInviteActionToMvu(tip.nodeId || '', tip.memId || '', tip.evKey || '', '婉拒');
        fillChatInput(`关于「${tip.title || tip.peer}」的来信，我先婉拒/暂不切入，另作安排。`);
        closePhone();
        updateFabBadge();
      }
      return;
    }
    if (act === 'tipoff-postpone') {
      const tid = el.dataset.id || '';
      const loc = loadLocal();
      const tip = Array.isArray(loc.wsTipoffs) ? loc.wsTipoffs.find(t => t && t.id === tid) : null;
      if (tip) {
        tip.read = true;
        saveLocal(loc);
        writeInviteActionToMvu(tip.nodeId || '', tip.memId || '', tip.evKey || '', '延后', { postponeDay: computePhoneNextDayStr(readStatData(), 1) });
        updateFabBadge();
        render();
      }
      return;
    }
    if (act === 'tipoff-open') {
      const tid = el.dataset.id || '';
      const peer = el.dataset.peer || '';
      const loc = loadLocal();
      const tip = Array.isArray(loc.wsTipoffs) ? loc.wsTipoffs.find(t => t && t.id === tid) : null;
      if (tip) {
        tip.read = true;
        saveLocal(loc);
      }
      if (peer) {
        ui.chatPeer = peer;
        ui.stickerOpen = false;
        ui.giftOpen = false;
      }
      render();
      return;
    }
    if (act === 'tipoff-dismiss') {
      const tid = el.dataset.id || '';
      const loc = loadLocal();
      const tip = Array.isArray(loc.wsTipoffs) ? loc.wsTipoffs.find(t => t && t.id === tid) : null;
      if (tip) {
        tip.read = true;
        tip.dismissed = true;
        saveLocal(loc);
        writeInviteActionToMvu(tip.nodeId || '', tip.memId || '', tip.evKey || '', '旁观');
        updateFabBadge();
      }
      render();
      return;
    }
    if (act === 'chat-open') { badges.chat = 0; ui.chatPeer = el.dataset.peer || ''; ui.stickerOpen = false; ui.giftOpen = false; ui.stickerChar = ''; ui.pendingSticker = null; ui.chatDraft = ''; ui.subError = null; render(); return; }
    if (act === 'chat-back') { ui.chatPeer = ''; ui.stickerOpen = false; ui.giftOpen = false; ui.stickerChar = ''; ui.pendingSticker = null; ui.chatDraft = ''; ui.subError = null; render(); return; }
    if (act === 'call-start') { if (ui.chatPeer) startCall(ui.chatPeer); return; }
    if (act === 'call-end') { endCall(); return; }
    if (act === 'call-say') {
      if (!ui.call || !ui.call.active) return;
      const inp = doc.getElementById('njp-call-input');
      const v = (inp && inp.value || '').trim();
      if (!v) return;
      if (guardDmNotBusy()) return;
      const peer = ui.call.peer;
      const mainTxt = `[小手机·视频通话] 与「${peer}」通话中说道：${v}`;
      if (isDmInstantReplyReady()) {
        appendSubMsg(peer, { 发送者: '主角', 内容: `[通话] ${v}`, 时间: nowTimeLabel() });
        triggerSubApiReply(peer, `（视频通话中对你说）${v}`, mainTxt, { isCall: true });
      } else {
        if (sendToChat(mainTxt)) {
          ui.call.lastLine = `已发往主聊天：${v}`;
          render();
        }
      }
      return;
    }
    if (act === 'gift-toggle') {
      ui.giftOpen = !ui.giftOpen;
      if (ui.giftOpen) ui.stickerOpen = false;
      render();
      return;
    }
    if (act === 'gift-tab') { ui.giftTab = (el.dataset.tab === 'packet') ? 'packet' : 'gift'; render(); return; }
    if (act === 'gift-pick') {
      const inp = doc.getElementById('njp-gift-item');
      if (inp) { inp.value = el.dataset.item || ''; inp.focus(); }
      return;
    }
    if (act === 'gift-send') {
      const item = ((doc.getElementById('njp-gift-item') || {}).value || '').trim();
      const note = ((doc.getElementById('njp-gift-note') || {}).value || '').trim();
      if (!item || !ui.chatPeer) return;
      if (guardDmNotBusy()) return;
      const peer = ui.chatPeer;
      const cardTag = `[同城闪送:${item}${note ? '|' + note : ''}]`;
      const mainTxt = `[小手机·同城闪送] 向「${peer}」闪送礼物「${item}」${note ? '（附言：' + note + '）' : ''}，请扣除背包对应物品并演绎对方拆礼反应。`;
      if (isDmInstantReplyReady()) {
        ui.giftOpen = false;
        appendSubMsg(peer, { 发送者: '主角', 内容: cardTag, 时间: nowTimeLabel() });
        triggerSubApiReply(peer, `（向你同城闪送了礼物「${item}」${note ? '，附言：' + note : ''}）`, mainTxt);
      } else if (sendToChat(mainTxt)) {
        ui.giftOpen = false;
        appendSubMsg(peer, { 发送者: '主角', 内容: cardTag, 时间: nowTimeLabel() });
        render();
      }
      return;
    }
    if (act === 'packet-send') {
      const amt = Math.max(1, Math.round(Number((doc.getElementById('njp-packet-amt') || {}).value || 0)));
      const note = ((doc.getElementById('njp-packet-note') || {}).value || '').trim() || '一点心意';
      if (!amt || !ui.chatPeer) return;
      if (guardDmNotBusy()) return;
      const peer = ui.chatPeer;
      const cardTag = `[弦币红包:${amt}|${note}]`;
      const mainTxt = `[小手机·弦币红包] 向「${peer}」发了一个 ${amt} 弦币红包（祝福：${note}），请扣减弦币并演绎对方抢红包反应。`;
      if (isDmInstantReplyReady()) {
        ui.giftOpen = false;
        appendSubMsg(peer, { 发送者: '主角', 内容: cardTag, 时间: nowTimeLabel() });
        triggerSubApiReply(peer, `（给你发了一个 ${amt} 弦币红包，祝福语：${note}）`, mainTxt);
      } else if (sendToChat(mainTxt)) {
        ui.giftOpen = false;
        appendSubMsg(peer, { 发送者: '主角', 内容: cardTag, 时间: nowTimeLabel() });
        render();
      }
      return;
    }
    if (act === 'gal-open') { ui.galChar = el.dataset.char || ''; render(); return; }
    if (act === 'gal-back') { ui.galChar = ''; render(); return; }
    if (act === 'gal-locked') { return; }
    if (act === 'nearby-pick') {
      ui.nearbyTarget = el.dataset.peer || '';
      ui.nearbyResult = null;
      ui.nearbyErr = null;
      render();
      return;
    }
    if (act === 'nearby-cancel') { ui.nearbyTarget = ''; ui.nearbyErr = null; render(); return; }
    if (act === 'nearby-err-close') { ui.nearbyErr = null; render(); return; }
    if (act === 'nearby-fallback-main') {
      const txt = ui.nearbyErr && ui.nearbyErr.fallbackText;
      ui.nearbyErr = null;
      if (txt) { sendToChat(txt); closePhone(); }
      else render();
      return;
    }
    if (act === 'nearby-send') {
      if (!ui.nearbyTarget || ui.nearbyBusy) return;
      const target = ui.nearbyTarget;
      const spot = ((doc.getElementById('njp-inv-spot') || {}).value || '').trim() || '附近咖啡馆';
      const timeSlot = ((doc.getElementById('njp-inv-time') || {}).value || '').trim() || '稍后';
      const note = ((doc.getElementById('njp-inv-note') || {}).value || '').trim();
      const mainTxt = `[小手机·约会邀约] 邀请「${target}」在「${timeSlot}」前往「${spot}」碰面${note ? '（附言：' + note + '）' : ''}。`;
      if (!isSubApiReady()) {
        sendToChat(mainTxt);
        ui.nearbyTarget = '';
        closePhone();
        return;
      }
      const originChatKey = getChatKey();
      ensureDiffManifest();
      ui.nearbyBusy = true;
      ui.nearbyErr = null;
      ui.nearbyResult = null;
      render();
      const sd = readStatData();
      const moods = (diffManifest && diffManifest[target]) ? Object.keys(diffManifest[target]) : [];
      const sysBase = buildPeerSystemPrompt(target, sd, false)
        + '\n对方通过小手机向你发来约会/碰面邀约。请只输出一段 JSON（不要多余解释）：'
        + '{"decision":"欣然赴约|委婉推托|反客为主","mood":"情绪名","reply":"第一人称口语回复1~3句","spot":"最终约定地点"}'
        + (moods.length ? `\nmood 仅从以下表情中选择：${moods.join('、')}。` : '');
      const sys = composeSystemPrompt('chat', sysBase, sd, loadLocal(), { peer: target });
      const usr = `我想约你在「${timeSlot}」去「${spot}」碰面${note ? '，附言：' + note : ''}。你愿意吗？`;
      callSubApi([{ role: 'system', content: sys }, { role: 'user', content: usr }], { maxTokens: 260 }).then(raw => {
        if (_phoneCleaned || getChatKey() !== originChatKey) return;
        const obj = parseLooseJson(raw);
        if (obj && typeof obj === 'object') {
          ui.nearbyResult = {
            target,
            reqSpot: spot,
            timeSlot,
            note,
            decision: String(obj.decision || '已回应'),
            mood: String(obj.mood || ''),
            reply: String(obj.reply || raw),
            spot: String(obj.spot || spot),
          };
        } else {
          const parsed = parseStickerFromMsg({ 内容: raw }, target);
          ui.nearbyResult = {
            target,
            reqSpot: spot,
            timeSlot,
            note,
            decision: '已回应',
            mood: parsed.sticker ? parsed.sticker.mood : '',
            reply: parsed.text || raw,
            spot,
          };
        }
        ui.nearbyTarget = '';
      }).catch(err => {
        if (_phoneCleaned || getChatKey() !== originChatKey) return;
        if (err && err._isAborted) return;
        ui.nearbyErr = { msg: '副 API 邀约失败：' + (err && err.message ? err.message : String(err)), fallbackText: mainTxt };
      }).finally(() => {
        if (_phoneCleaned || getChatKey() !== originChatKey) return;
        ui.nearbyBusy = false;
        render();
      });
      return;
    }
    if (act === 'nearby-to-chat') {
      const r = ui.nearbyResult;
      if (!r || !r.target) return;
      appendSubMsg(r.target, { 发送者: '主角', 内容: `邀请你「${r.timeSlot}」去「${r.reqSpot}」碰面${r.note ? '：' + r.note : ''}`, 时间: nowTimeLabel() });
      appendSubMsg(r.target, { 发送者: r.target, 内容: r.reply, 表情: r.mood || '', 表情角色: r.mood ? r.target : '', 时间: nowTimeLabel() });
      switchAppId('chat');
      ui.chatPeer = r.target;
      ui.nearbyResult = null;
      render();
      return;
    }
    if (act === 'nearby-go') {
      const r = ui.nearbyResult;
      if (!r || !r.target) return;
      sendToChat(`[小手机·赴约] 「${r.target}」已回应（${r.decision}：“${String(r.reply || '').slice(0, 60)}”），我按约定于「${r.timeSlot}」动身前往「${r.spot || r.reqSpot}」与她碰面。`);
      ui.nearbyResult = null;
      closePhone();
      return;
    }
    if (act === 'news-err-close') { ui.newsErr = null; render(); return; }
    if (act === 'news-refresh') {
      refreshNewsFeed({ manual: true });
      return;
    }
    if (act === 'news-go') {
      const tt = el.dataset.title || '今日热搜';
      const sp = el.dataset.spot || '现场';
      sendToChat(`[小手机·赶赴现场] 刷到${getMediaBrand(readStatData())}《${tt}》，我立刻动身前往「${sp}」看看情况。`);
      closePhone();
      return;
    }
    if (act === 'bottle-mode') { ui.bottleMode = (el.dataset.mode === 'fish') ? 'fish' : 'throw'; ui.bottleErr = null; render(); return; }
    if (act === 'bottle-err-close') { ui.bottleErr = null; render(); return; }
    if (act === 'bottle-fallback-main') {
      const txt = ui.bottleErr && ui.bottleErr.fallbackText;
      ui.bottleErr = null;
      if (txt) { sendToChat(txt); closePhone(); }
      else render();
      return;
    }
    if (act === 'bottle-fish') {
      refreshBottleFeed({ manual: true, allowMainFallback: true });
      return;
    }
    if (act === 'bottle-throw') {
      if (ui.bottleBusy) return;
      const isFish = false;
      const mine = ((doc.getElementById('njp-bottle-inp') || {}).value || '').trim();
      if (!mine) return;
      const sd = readStatData();
      const chosen = pickCrossZoneChar(sd, mine);
      const zones = (P.__njCharZone && typeof P.__njCharZone === 'object') ? P.__njCharZone : {};
      const zKey = zones[chosen] || '';
      const mainTxt = isFish
        ? `[小手机·捞漂流瓶] 从锚门中继站捞起一封跨区匿名漂流瓶，请随机让一位非在场跨区角色（如：${chosen || '远方旅人'}）以匿名口吻写一封有趣短笺。`
        : `[小手机·扔漂流瓶] 向锚门漂流频段投放悄悄话：「${mine}」，请让一位跨区角色（如：${chosen || '远方旅人'}）匿名捡到并写一封回信。`;
      if (!isSubApiReady()) {
        sendToChat(mainTxt);
        closePhone();
        return;
      }
      if (!chosen) {
        ui.bottleErr = { msg: '未能从角色库抽取到跨区角色。', fallbackText: mainTxt };
        render();
        return;
      }
      const originChatKey = getChatKey();
      ensureDiffManifest();
      ui.bottleBusy = true;
      ui.bottleErr = null;
      render();
      const isolated = isWorldIsolated(sd);
      const roster = (!isolated && P.__njRoster && P.__njRoster[chosen]) ? P.__njRoster[chosen] : null;
      const brief = Array.isArray(roster) ? roster.slice(0, 6).join(' / ') : '';
      const moods = (diffManifest && diffManifest[chosen]) ? Object.keys(diffManifest[chosen]) : [];
      const sysBase = `你是《${getCardTitle()}》中来自「${zoneKeyToLabel(zKey)}」的角色「${chosen}」${brief ? '（' + brief + '）' : ''}。`
        + (isFish
          ? '你随手写了一封匿名漂流瓶扔进锚门树洞，吐露一点当下日常、趣闻或小秘密（2~4句，口语化，不要直接报出自己名字）。'
          : '你在锚门树洞里匿名捡到了陌生人扔来的悄悄话，请以自己鲜明的性格口吻写一封匿名回信（2~4句，口语化，不要直接报出自己名字）。')
        + (moods.length ? `\n末尾可附一个表情标记 [表情:表情名]，仅限：${moods.join('、')}。` : '');
      const sys = composeSystemPrompt('bottle', sysBase, sd, loadLocal(), { peer: chosen });
      const usr = isFish ? '请写下你扔进锚门树洞的这封漂流瓶。' : `陌生人的漂流瓶写着：「${mine}」`;
      callSubApi([{ role: 'system', content: sys }, { role: 'user', content: usr }], { maxTokens: 280 }).then(raw => {
        if (_phoneCleaned || getChatKey() !== originChatKey) return;
        const parsed = parseStickerFromMsg({ 内容: raw }, chosen);
        const loc = loadLocal();
        if (!Array.isArray(loc.bottles)) loc.bottles = [];
        loc.bottles.push({
          kind: isFish ? 'fish' : 'throw',
          char: chosen,
          zoneKey: zKey,
          mine,
          reply: parsed.text || raw,
          mood: parsed.sticker ? parsed.sticker.mood : '',
          time: nowTimeLabel(),
          revealed: false,
        });
        if (loc.bottles.length > 24) loc.bottles = loc.bottles.slice(-24);
        saveLocal(loc);
      }).catch(err => {
        if (_phoneCleaned || getChatKey() !== originChatKey) return;
        if (err && err._isAborted) return;
        ui.bottleErr = { msg: '漂流瓶副 API 失败：' + (err && err.message ? err.message : String(err)), fallbackText: mainTxt };
      }).finally(() => {
        if (_phoneCleaned || getChatKey() !== originChatKey) return;
        ui.bottleBusy = false;
        render();
      });
      return;
    }
    if (act === 'bottle-reveal') {
      const idx = Number(el.dataset.idx);
      const loc = loadLocal();
      if (Array.isArray(loc.bottles) && loc.bottles[idx]) {
        loc.bottles[idx].revealed = true;
        saveLocal(loc);
        render();
      }
      return;
    }
    if (act === 'bottle-to-chat') {
      const idx = Number(el.dataset.idx);
      const loc = loadLocal();
      const b = Array.isArray(loc.bottles) ? loc.bottles[idx] : null;
      if (!b || !b.char) return;
      if (b.mine) appendSubMsg(b.char, { 发送者: '主角', 内容: `[漂流瓶] ${b.mine}`, 时间: b.time || nowTimeLabel() });
      appendSubMsg(b.char, { 发送者: b.char, 内容: `[漂流瓶回信] ${b.reply}`, 表情: b.mood || '', 表情角色: b.mood ? b.char : '', 时间: b.time || nowTimeLabel() });
      switchAppId('chat');
      ui.chatPeer = b.char;
      render();
      return;
    }
    if (act === 'sticker-toggle') {
      const chatInp = doc.getElementById('njp-chat-input');
      if (chatInp) ui.chatDraft = chatInp.value;
      ui.stickerOpen = !ui.stickerOpen;
      if (ui.stickerOpen) {
        ui.giftOpen = false;
        ensureDiffManifest();
        if (!ui.stickerChar && ui.chatPeer) ui.stickerChar = ui.chatPeer;
      }
      render();
      return;
    }
    if (act === 'sticker-send') {
      const ch = el.dataset.char || '';
      const md = el.dataset.mood || '';
      if (!ch || !md || !ui.chatPeer) return;
      const chatInp = doc.getElementById('njp-chat-input');
      if (chatInp) ui.chatDraft = chatInp.value;
      ui.pendingSticker = { char: ch, mood: md };
      ui.stickerOpen = false;
      render();
      const nextInp = doc.getElementById('njp-chat-input');
      if (nextInp) {
        nextInp.focus();
        try { nextInp.setSelectionRange(nextInp.value.length, nextInp.value.length); } catch (_) {}
      }
      return;
    }
    if (act === 'sticker-pending-clear') {
      const chatInp = doc.getElementById('njp-chat-input');
      if (chatInp) ui.chatDraft = chatInp.value;
      ui.pendingSticker = null;
      render();
      const nextInp = doc.getElementById('njp-chat-input');
      if (nextInp) nextInp.focus();
      return;
    }
    if (act === 'chat-new-toggle') { ui.chatNewOpen = !ui.chatNewOpen; render(); return; }
    if (act === 'chat-open-new') {
      const v = (doc.getElementById('njp-new-peer') || {}).value || '';
      if (v.trim()) { ui.chatPeer = v.trim(); ui.chatNewOpen = false; ui.pendingSticker = null; ui.chatDraft = ''; render(); }
      return;
    }
    if (act === 'chat-send') {
      const v = ((doc.getElementById('njp-chat-input') || {}).value || '').trim();
      const st = ui.pendingSticker && ui.pendingSticker.mood ? ui.pendingSticker : null;
      if ((!v && !st) || !ui.chatPeer) return;
      if (guardDmNotBusy()) return;
      const peer = ui.chatPeer;
      if (st) {
        const ch = st.char || peer;
        const md = st.mood;
        const tag = `[表情包:${ch}·${md}]`;
        const mainTxt = v
          ? `[小手机·私信] 给「${peer}」发消息：${v} ${tag}`
          : `[小手机·表情包] 向「${peer}」发送表情包：${tag}`;
        const msgContent = v || tag;
        if (isDmInstantReplyReady()) {
          _forceScrollChatBottom = true;
          ui.pendingSticker = null;
          ui.chatDraft = '';
          ui.stickerOpen = false;
          appendSubMsg(peer, { 发送者: '主角', 内容: msgContent, 表情: md, 表情角色: ch, 时间: nowTimeLabel() });
          const subPrompt = v ? `${v}\n（附带表情包：${ch}·${md}）` : `（给你发了一张表情包：${ch}·${md}）`;
          triggerSubApiReply(peer, subPrompt, mainTxt);
        } else if (sendToChat(mainTxt)) {
          _forceScrollChatBottom = true;
          ui.pendingSticker = null;
          ui.chatDraft = '';
          ui.stickerOpen = false;
          const loc = loadLocal();
          if (!loc.localEcho || typeof loc.localEcho !== 'object') loc.localEcho = {};
          if (!Array.isArray(loc.localEcho[peer])) loc.localEcho[peer] = [];
          loc.localEcho[peer].push({ 发送者: '主角', 内容: msgContent, 表情: md, 表情角色: ch, 时间: '刚刚' });
          if (loc.localEcho[peer].length > 12) loc.localEcho[peer] = loc.localEcho[peer].slice(-12);
          saveLocal(loc);
          closePhone();
        }
        return;
      }
      const mainTxt = `[小手机·私信] 给「${peer}」发消息：${v}`;
      if (isDmInstantReplyReady()) {
        _forceScrollChatBottom = true;
        ui.pendingSticker = null;
        ui.chatDraft = '';
        ui.stickerOpen = false;
        appendSubMsg(peer, { 发送者: '主角', 内容: v, 时间: nowTimeLabel() });
        triggerSubApiReply(peer, v, mainTxt);
      } else if (sendToChat(mainTxt)) {
        _forceScrollChatBottom = true;
        ui.pendingSticker = null;
        ui.chatDraft = '';
        ui.stickerOpen = false;
        closePhone();
      }
      return;
    }
    if (act === 'noop') return;
    if (act === 'fill-inp') {
      const targetId = el.dataset.target;
      const inp = targetId ? doc.getElementById(targetId) : null;
      if (inp) { inp.value = el.dataset.val || ''; inp.focus(); }
      return;
    }
    if (act === 'hot-topic-toggle') { ui.hotAddOpen = !ui.hotAddOpen; render(); return; }
    if (act === 'hot-topic-add') {
      const inp = doc.getElementById('njp-hot-topic-inp');
      const v = String((inp && inp.value) || '').replace(/^#+/, '').trim().slice(0, 24);
      if (!v) return;
      const loc = loadLocal();
      if (!Array.isArray(loc.hotTopics)) loc.hotTopics = [];
      if (loc.hotTopics.indexOf(v) < 0) loc.hotTopics.unshift(v);
      loc.hotTopics = loc.hotTopics.slice(0, 12);
      saveLocal(loc);
      ui.hotAddOpen = false;
      render();
      return;
    }
    if (act === 'hot-topic-del') {
      const v = el.dataset.val || '';
      const loc = loadLocal();
      loc.hotTopics = (Array.isArray(loc.hotTopics) ? loc.hotTopics : []).filter(t => t !== v);
      saveLocal(loc);
      render();
      return;
    }
    if (act === 'forum-board-toggle') { ui.boardAddOpen = !ui.boardAddOpen; render(); return; }
    if (act === 'forum-board-add') {
      const inp = doc.getElementById('njp-custom-board-inp');
      const v = String((inp && inp.value) || '').trim().slice(0, 18);
      if (!v || v === '全部') return;
      const loc = loadLocal();
      if (!Array.isArray(loc.customBoards)) loc.customBoards = [];
      if (loc.customBoards.indexOf(v) < 0) loc.customBoards.push(v);
      saveLocal(loc);
      ui.boardAddOpen = false;
      ui.forumBoard = v;
      render();
      return;
    }
    if (act === 'forum-board-del') {
      const b = el.dataset.b || '';
      const loc = loadLocal();
      loc.customBoards = (Array.isArray(loc.customBoards) ? loc.customBoards : []).filter(x => x !== b);
      saveLocal(loc);
      if (ui.forumBoard === b) ui.forumBoard = '全部';
      render();
      return;
    }
    if (act === 'post-toggle-pin' || act === 'post-toggle-hot') {
      const k = el.dataset.key || '';
      if (!k) return;
      const loc = loadLocal();
      if (!loc.postOverrides || typeof loc.postOverrides !== 'object') loc.postOverrides = {};
      const ov = Object.assign({}, loc.postOverrides[k]);
      if (act === 'post-toggle-pin') ov.pinned = !ov.pinned;
      else ov.hot = !ov.hot;
      loc.postOverrides[k] = ov;
      saveLocal(loc);
      render();
      return;
    }
    if (act === 'post-edit-open') {
      const k = el.dataset.key || '';
      const kind = el.dataset.kind || '';
      if (!k) return;
      if (ui.editingPostKey === k && ui.editingPostKind === kind) {
        ui.editingPostKey = '';
        ui.editingPostKind = '';
      } else {
        ui.editingPostKey = k;
        ui.editingPostKind = kind;
      }
      render();
      return;
    }
    if (act === 'post-edit-cancel') { ui.editingPostKey = ''; ui.editingPostKind = ''; render(); return; }
    if (act === 'post-edit-save') {
      const k = el.dataset.key || ui.editingPostKey;
      const kind = el.dataset.kind || ui.editingPostKind;
      if (!k) return;
      const textVal = String(((doc.getElementById('njp-edit-text') || {}).value) || '').trim();
      const titleEl = doc.getElementById('njp-edit-title');
      const titleVal = titleEl ? String(titleEl.value || '').trim() : '';
      const likesEl = doc.getElementById('njp-edit-likes');
      const likesNum = likesEl && likesEl.value !== '' ? Math.max(0, Math.round(Number(likesEl.value) || 0)) : null;
      const loc = loadLocal();
      if (!loc.postOverrides || typeof loc.postOverrides !== 'object') loc.postOverrides = {};
      const ov = Object.assign({}, loc.postOverrides[k]);
      if (textVal) ov.text = textVal;
      if (kind === 'forum' && titleVal) ov.title = titleVal;
      if (likesNum !== null) ov.likes = likesNum;
      loc.postOverrides[k] = ov;
      saveLocal(loc);
      ui.editingPostKey = '';
      ui.editingPostKind = '';
      render();
      return;
    }
    if (act === 'post-del') {
      const k = el.dataset.key || '';
      if (!k) return;
      const loc = loadLocal();
      if (!loc.postOverrides || typeof loc.postOverrides !== 'object') loc.postOverrides = {};
      loc.postOverrides[k] = Object.assign({}, loc.postOverrides[k], { deleted: true });
      saveLocal(loc);
      if (ui.editingPostKey === k) { ui.editingPostKey = ''; ui.editingPostKind = ''; }
      if (ui.forumPostKey === k || ('f::' + ui.forumPostKey) === k) { ui.forumPostKey = ''; ui.forumPostIdx = -1; }
      render();
      return;
    }
    if (act === 'crowd-react') {
      const kind = el.dataset.kind || 'moments';
      const ovKey = el.dataset.key || '';
      if (!ovKey) return;
      el.disabled = true;
      el.textContent = '📣 摇人中…';
      triggerCrowdReactions(kind, {
        ovKey,
        author: el.dataset.author || '',
        title: el.dataset.title || '',
        content: el.dataset.content || '',
      });
      return;
    }
    if (act === 'bring-to-story') {
      const kind = el.dataset.kind || '';
      const author = String(el.dataset.author || '').trim();
      const title = String(el.dataset.title || '').trim();
      const spot = String(el.dataset.spot || '').trim();
      const content = String(el.dataset.content || '').replace(/\s+/g, ' ').trim();
      const snippet = content.length > 68 ? (content.slice(0, 68) + '…') : content;
      let text = '';
      if (kind === 'moments') {
        text = `低头刷了眼随身终端，看到${author || '同伴'}刚发的动态「${snippet || '一条新动态'}」，顺手把屏幕转向身旁聊起这事：`;
      } else if (kind === 'forum') {
        text = `刷匿名论坛时瞥见${author ? author + '开的' : ''}热帖《${title || '热帖'}》${snippet && snippet !== title ? '（' + snippet + '）' : ''}，挑了挑眉把这瓜顺口提了一嘴：`;
      } else if (kind === 'news') {
        text = `刚在终端热搜里刷到「${title || '最新热搜'}」${spot ? '（地点：' + spot + '）' : ''}${snippet ? '——' + snippet : ''}，便把这条消息顺口提了出来：`;
      } else if (kind === 'bottle') {
        text = `从终端漂流瓶里捞到一条${author ? author + '留下的' : ''}跨区讯息「${snippet || '神秘留言'}」，若有所思地把这件事提了起来：`;
      } else {
        text = `扫了眼随身终端上的新消息「${title || snippet || '动态'}」，顺口聊了起来：`;
      }
      if (fillChatInput(text)) {
        el.textContent = '✓ 已填入主框';
      }
      return;
    }
    if (act === 'chat-sync-story') {
      const peer = ui.chatPeer;
      if (!peer) return;
      const sd = readStatData();
      const loc = loadLocal();
      const recent = getMergedPeerMsgs(peer, sd, loc).slice(-3);
      const summary = recent.map(m => {
        const who = (m && (m.from === 'me' || m.发 === '我')) ? '我' : peer;
        const body = String((m && (m.text || m.文)) || '').replace(/\s+/g, ' ').trim();
        if (!body) return '';
        return `${who}说「${body.length > 36 ? body.slice(0, 36) + '…' : body}」`;
      }).filter(Boolean).join('；');
      const bridgeText = summary
        ? `收起随身终端，刚才和${peer}在私信里正聊到——${summary}，于是顺着话头直接约${peer}见面把事情接着聊下去：`
        : `收起随身终端，刚翻开和${peer}的私信界面，准备直接约${peer}见面聊聊：`;
      fillChatInput(bridgeText);
      closePhone();
      return;
    }
    if (act === 'moment-new-toggle') { ui.momentNewOpen = !ui.momentNewOpen; render(); return; }
    if (act === 'moment-post') {
      const v = ((doc.getElementById('njp-moment-input') || {}).value || '').trim();
      if (!v) return;
      const sd = readStatData();
      const myName = String((sd.主角 && sd.主角.姓名) || '主角').trim() || '主角';
      const author = ((doc.getElementById('njp-moment-author') || {}).value || '').trim() || myName;
      const tags = parseTags(((doc.getElementById('njp-moment-tags') || {}).value || '').trim());
      const img = safeMediaUrl(((doc.getElementById('njp-moment-img') || {}).value || '').trim());
      const curReg = getSafeRegionName(sd);
      const loc = loadLocal();
      if (!Array.isArray(loc.momentsCache)) loc.momentsCache = [];
      const newMoment = {
        _id: 'usr_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
        发布者: author,
        大区: curReg,
        时间: nowTimeLabel(),
        内容: v,
        标签: tags,
        图片: img,
        点赞: [],
        评论: [],
      };
      loc.momentsCache.push(newMoment);
      loc.momentsCache = loc.momentsCache.slice(-30);
      saveLocal(loc);
      ui.momentNewOpen = false;
      render();
      triggerCrowdReactions('moments', { ovKey: getMomentPostKey(newMoment, 0), author, content: v });
      return;
    }
    if (act === 'moment-like') {
      const k = el.dataset.k;
      if (!k) return;
      const loc = loadLocal();
      loc.likes[k] = !loc.likes[k];
      saveLocal(loc);
      render();
      return;
    }
    if (act === 'moment-reply-target') {
      const ovKey = String(el.dataset.key || '').trim();
      const target = String(el.dataset.target || '').trim();
      const idx = el.dataset.idx;
      if (!ovKey || !target) return;
      ui.momentReplyTo = { key: ovKey, target };
      render();
      const inp = doc.querySelector(`[data-njp-cmt-inp="${idx}"]`);
      if (inp) {
        try { inp.focus(); } catch (_) {}
      }
      return;
    }
    if (act === 'moment-reply-clear') {
      ui.momentReplyTo = null;
      render();
      return;
    }
    if (act === 'moment-cmt') {
      const idx = el.dataset.idx;
      const author = el.dataset.author || '对方';
      const inp = doc.querySelector(`[data-njp-cmt-inp="${idx}"]`);
      const v = (inp && inp.value || '').trim();
      if (!v) return;
      const sd = readStatData();
      const myName = String((sd && sd.主角 && sd.主角.姓名) || '主角').trim() || '主角';
      const list = getMergedMoments(sd, loadLocal());
      const reqKey = String(el.dataset.key || (inp && inp.dataset && inp.dataset.key) || '').trim();
      let post = reqKey ? list.find((it, i) => (it._ovKey || getMomentPostKey(it, i)) === reqKey) : null;
      if (!post && idx != null && list[Number(idx)]) post = list[Number(idx)];
      const ovKey = reqKey || (post ? (post._ovKey || getMomentPostKey(post, Number(idx) || 0)) : ('m::' + author + '::' + String(idx || '0')));
      const replyTarget = (ui.momentReplyTo && ui.momentReplyTo.key === ovKey) ? String(ui.momentReplyTo.target || '').trim() : '';
      const hasAtPrefix = replyTarget && (v.startsWith('@' + replyTarget) || v.startsWith('＠' + replyTarget));
      const userLine = (replyTarget && !hasAtPrefix) ? `${myName} 回复 ${replyTarget}：${v}` : `${myName}：${v}`;
      if (inp) inp.value = '';
      ui.momentReplyTo = null;
      appendMomentLocalComment(ovKey, userLine);
      const updatedList = getMergedMoments(sd, loadLocal());
      const updatedPost = updatedList.find((it, i) => (it._ovKey || getMomentPostKey(it, i)) === ovKey)
        || Object.assign({ 发布者: author, 内容: '', 评论: [userLine] }, post || {});
      if (isSubApiReady()) {
        render();
        triggerMomentCommentReply(updatedPost, ovKey, v, replyTarget);
      } else {
        sendToChat(buildMomentCommentFallbackText(updatedPost, v, replyTarget, myName));
        closePhone();
      }
      return;
    }
    if (act === 'forum-board') { ui.forumBoard = el.dataset.b || '全部'; render(); return; }
    if (act === 'forum-open') { ui.forumPostIdx = Number(el.dataset.idx); ui.forumPostKey = el.dataset.key || ''; render(); return; }
    if (act === 'forum-back') { ui.forumPostIdx = -1; ui.forumPostKey = ''; render(); return; }
    if (act === 'forum-new-toggle') { ui.forumNewOpen = !ui.forumNewOpen; render(); return; }
    if (act === 'forum-post-send') {
      const bd = ((doc.getElementById('njp-fp-board') || {}).value || '全区').trim() || '全区';
      const author = ((doc.getElementById('njp-fp-author') || {}).value || '').trim() || '匿名楼主';
      const tt = ((doc.getElementById('njp-fp-title') || {}).value || '').trim();
      const body = ((doc.getElementById('njp-fp-body') || {}).value || '').trim();
      const tags = parseTags(((doc.getElementById('njp-fp-tags') || {}).value || '').trim());
      const img = safeMediaUrl(((doc.getElementById('njp-fp-img') || {}).value || '').trim());
      if (!tt) return;
      const sd = readStatData();
      const curReg = String((sd.世界 && sd.世界.当前大区) || '').trim();
      const loc = loadLocal();
      if (!Array.isArray(loc.forumCache)) loc.forumCache = [];
      const newPost = {
        _id: 'usrf_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
        版块: bd,
        标题: tt,
        楼主: author,
        热度: 18,
        内容: body || tt,
        标签: tags,
        图片: img,
        回复: [],
      };
      loc.forumCache.push(newPost);
      loc.forumCache = loc.forumCache.slice(-30);
      if (bd !== '全部' && bd !== '全区' && bd !== curReg) {
        if (!Array.isArray(loc.customBoards)) loc.customBoards = [];
        if (loc.customBoards.indexOf(bd) < 0) loc.customBoards.push(bd);
      }
      saveLocal(loc);
      ui.forumNewOpen = false;
      render();
      triggerCrowdReactions('forum', { ovKey: 'f::' + getForumPostKey(newPost, 0), author, title: tt, content: body || tt });
      return;
    }
    if (act === 'forum-reply-send') {
      const sd = readStatData();
      const posts = getMergedForum(sd, loadLocal());
      let p = ui.forumPostKey
        ? posts.find((item, i) => (item._ovKey || ('f::' + getForumPostKey(item, i))) === ui.forumPostKey || getForumPostKey(item, i) === ui.forumPostKey)
        : null;
      if (!p && ui.forumPostIdx >= 0) p = posts[ui.forumPostIdx];
      const v = ((doc.getElementById('njp-forum-reply') || {}).value || '').trim();
      if (!p || !v) return;
      sendToChat(`[小手机·论坛回帖] 在「${p.版块 || '全区'}」回复《${p.标题 || '热帖'}》：${v}`);
      closePhone();
      return;
    }
    if (act === 'market-buy') {
      const it = ((doc.getElementById('njp-buy-item') || {}).value || '').trim();
      const nt = ((doc.getElementById('njp-buy-note') || {}).value || '').trim();
      if (!it) return;
      sendToChat(`[小手机·网购下单] 购买「${it}」${nt ? '（备注：' + nt + '）' : ''}，请按合理市价扣减弦币并记入背包与订单。`);
      closePhone();
      return;
    }
    if (act === 'market-bounty') {
      const tt = ((doc.getElementById('njp-bounty-title') || {}).value || '').trim();
      const nt = ((doc.getElementById('njp-bounty-note') || {}).value || '').trim();
      const kind = ((doc.getElementById('njp-bounty-kind') || {}).value || '发布悬赏');
      if (!tt) return;
      upsertPhoneTask(tt, { clue: nt || (kind + '：' + tt), source: '小手机·' + kind });
      sendToChat(`[小手机·${kind}] 「${tt}」${nt ? '（' + nt + '）' : ''}（已同步写入进行中委托）`);
      closePhone();
      return;
    }
    if (act === 'gm-quick') {
      const pid = (el.dataset.presetId || '').trim();
      const area = (el.dataset.area || '').trim() || '当前大区';
      const gmApi = P.ChordHost && P.ChordHost.gm;
      if (!pid || !gmApi || typeof gmApi.buildPrompt !== 'function') return;
      const sdNow = readStat() || {};
      const prompt = gmApi.buildPrompt(pid, { zone: area, area, district: area, seed: '', sd: sdNow });
      if (prompt) {
        sendToChat(prompt);
        closePhone();
      }
      return;
    }
    if (act === 'market-task-set') {
      const tk = (el.dataset.k || '').trim();
      const stVal = (el.dataset.st || '已完成').trim();
      if (!tk) return;
      writeLatestStat(sd => {
        if (!sd['任务'] || !sd['任务'][tk]) return false;
        sd['任务'][tk]['状态'] = stVal;
        return true;
      });
      render();
      return;
    }
    if (act === 'news-track') {
      const title = (el.dataset.title || '').trim();
      const taskKey = (el.dataset.taskKey || '').trim() || title;
      const spot = (el.dataset.spot || '').trim();
      const body = (el.dataset.body || '').trim();
      const isWorld = el.dataset.world === '1';
      if (!title) return;
      if (isWorld) {
        toggleWaStar(taskKey, { title: taskKey, dist: spot, clue: body, kind: '世界活化' });
        render();
        return;
      }
      const _mb = getMediaBrand(readStatData());
      upsertPhoneTask(taskKey, { dist: spot, clue: body || ('追踪' + _mb + '「' + title + '」'), source: '小手机·' + _mb });
      sendToChat(`[小手机·热搜接单] 已将「${title}」（${spot || '当前大区'}）写入进行中委托，准备动身查探。`);
      closePhone();
      return;
    }
    if (act === 'contact-msg') {
      const peer = el.dataset.peer || '';
      if (!peer) return;
      switchAppId('chat');
      ui.chatPeer = peer;
      render();
      return;
    }
    if (act === 'memo-add') {
      const v = ((doc.getElementById('njp-memo-inp') || {}).value || '').trim();
      if (!v) return;
      const loc = loadLocal();
      loc.memos.push(v);
      saveLocal(loc);
      render();
      return;
    }
    if (act === 'memo-del') {
      const idx = Number(el.dataset.idx);
      const loc = loadLocal();
      if (idx >= 0 && idx < loc.memos.length) loc.memos.splice(idx, 1);
      saveLocal(loc);
      render();
      return;
    }
  }

  const onDocKeydown = (e) => {
    if (e.key !== 'Escape') return;
    if (isLightboxOpen()) { closeLightbox(); return; }
    if (ui.open) closePhone();
  };
  doc.addEventListener('keydown', onDocKeydown);

  function handleViewportChange() {
    if (P && P.__njBattleOpen) {
      _dirtyPhoneVpDuringBattle = true;
      return;
    }
    if (_resizeTimer) clearTimeout(_resizeTimer);
    _resizeTimer = setTimeout(() => {
      _resizeTimer = 0;
      if (P && P.__njBattleOpen) { _dirtyPhoneVpDuringBattle = true; return; }
      const fab = doc.getElementById(FAB_ID);
      if (fab) clampFabIntoViewport(fab);
      const lb = doc.getElementById(LB_ID);
      if (lb && !lb.classList.contains('njp-hidden')) syncViewportVars(lb);
      if (!ui.open) return;
      const sh = doc.getElementById(SHELL_ID);
      if (sh) positionShellOnOpen(sh);
    }, 80);
  }
  function onPhoneBattleOverlayChanged(ev) {
    if (_phoneCleaned) return;
    const open = Boolean((ev && ev.detail && ev.detail.open) || (P && P.__njBattleOpen));
    if (!open) {
      if (_dirtyPhoneVpDuringBattle) {
        _dirtyPhoneVpDuringBattle = false;
        handleViewportChange();
      }
      if (_dirtyPhoneDuringBattle) {
        _dirtyPhoneDuringBattle = false;
        scheduleEvRefresh();
      }
    }
  }
  let _lastVpW = 0, _lastVpH = 0, _lastVpScale = 1;
  function handleViewportScroll() {
    if (!P.visualViewport) return;
    const w = Math.round(P.visualViewport.width || 0);
    const h = Math.round(P.visualViewport.height || 0);
    const sc = Number(P.visualViewport.scale || 1);
    if (w === _lastVpW && h === _lastVpH && sc === _lastVpScale) return;
    _lastVpW = w; _lastVpH = h; _lastVpScale = sc;
    handleViewportChange();
  }
  const onDocFocusOut = () => {
    if (_pendingFeedRender && ui.open && !_phoneCleaned) {
      scheduleManagedTimeout(() => {
        if (_pendingFeedRender && ui.open && !_phoneCleaned && !isPhoneInputFocused() && !ui.editingPostKey) {
          _pendingFeedRender = false;
          render();
        }
      }, 80);
    }
  };
  function onPhoneHeroAvatarUpdated() {
    if (_phoneCleaned) return;
    try {
      const sd = readStatData();
      const heroName = String((sd && sd.主角 && sd.主角.姓名) || '').trim();
      Array.from(resolvedAvatarMap.keys()).forEach(k => {
        if (k.indexOf('主角::') === 0 || k.indexOf('我::') === 0 || (heroName && k.indexOf(heroName + '::') === 0)) {
          resolvedAvatarMap.delete(k);
        }
      });
    } catch (e) { resolvedAvatarMap.clear(); }
    if (ui.open && !_isRendering) {
      if (isPhoneEditProtected()) {
        _pendingFeedRender = true;
        syncDockBadgesDom();
      } else {
        render();
      }
    }
  }
  function onPhoneExternalStatUpdated() {
    if (_phoneCleaned) return;
    invalidateStatCache();
    updateFabBadge();
    if (ui.open && !_isRendering) {
      if (isPhoneEditProtected()) {
        _pendingFeedRender = true;
        syncDockBadgesDom();
      } else {
        render();
      }
    }
  }
  function onPhoneMcapAlertChanged() {
    if (_phoneCleaned) return;
    _lastFabSig = '';
    updateFabBadge({ skipWorldSync: true });
  }
  doc.addEventListener('focusout', onDocFocusOut);
  P.addEventListener('nj:battle-overlay-changed', onPhoneBattleOverlayChanged);
  function onPhoneAssetCacheReady() {
    if (_phoneCleaned) return;
    clearFailedUrls();
    if (ui.open && !_isRendering) {
      if (isPhoneEditProtected()) {
        _pendingFeedRender = true;
        syncDockBadgesDom();
      } else {
        render();
      }
    }
  }
  function onPhoneDiffBaseUpdated() {
    if (_phoneCleaned) return;
    resolvedAvatarMap.clear();
    clearFailedUrls();
    activeDiffRoot = '';
    diffManifest = null;
    diffManifestState = 'idle';
    ensureDiffManifest();
    if (ui.open && !_isRendering) {
      if (isPhoneEditProtected()) {
        _pendingFeedRender = true;
        syncDockBadgesDom();
      } else {
        render();
      }
    }
  }
  function onPhoneNpcAvatarUpdated() {
    if (_phoneCleaned) return;
    resolvedAvatarMap.clear();
    clearFailedUrls();
    if (ui.open && !_isRendering) {
      if (isPhoneEditProtected()) {
        _pendingFeedRender = true;
        syncDockBadgesDom();
      } else {
        render();
      }
    }
  }
  P.addEventListener('nj:hero-avatar-updated', onPhoneHeroAvatarUpdated);
  P.addEventListener('nj:asset-cache-ready', onPhoneAssetCacheReady);
  P.addEventListener('nj:diff-base-updated', onPhoneDiffBaseUpdated);
  P.addEventListener('nj:npc-avatar-updated', onPhoneNpcAvatarUpdated);
  if (window !== P) {
    window.addEventListener('nj:asset-cache-ready', onPhoneAssetCacheReady);
    window.addEventListener('nj:diff-base-updated', onPhoneDiffBaseUpdated);
    window.addEventListener('nj:npc-avatar-updated', onPhoneNpcAvatarUpdated);
  }
  P.addEventListener('nj:stat-updated', onPhoneExternalStatUpdated);
  P.addEventListener('nj:camp-cal-updated', onPhoneExternalStatUpdated);
  P.addEventListener('nj:mcap-alert-changed', onPhoneMcapAlertChanged);
  if (window !== P) window.addEventListener('nj:hero-avatar-updated', onPhoneHeroAvatarUpdated);
  P.addEventListener('resize', handleViewportChange);
  P.addEventListener('orientationchange', handleViewportChange);
  if (P.visualViewport) {
    try {
      _lastVpW = Math.round(P.visualViewport.width || 0);
      _lastVpH = Math.round(P.visualViewport.height || 0);
      _lastVpScale = Number(P.visualViewport.scale || 1);
      P.visualViewport.addEventListener('resize', handleViewportChange);
      P.visualViewport.addEventListener('scroll', handleViewportScroll);
    } catch (e) {}
  }

  let phoneApi = null;
  try {
    phoneApi = {
      registerApp,
      unregisterApp,
      registerBone,
      unregisterBone,
      registerGuideCard,
      unregisterGuideCard,
      listGuideCards() { return guideCards.map(c => ({ id: c.id, order: c.order, title: c.title })); },
      registerMessageCard,
      unregisterMessageCard,
      registerPromptMiddleware,
      unregisterPromptMiddleware,
      listMessageCards: () => _messageCards.map(x => x.id),
      listPromptMiddlewares: () => _promptMiddlewares.map(x => x.id),
      buildPeerSystemPrompt,
      buildRecentStoryContext,
      syncRecentDmToMainPrompt,
      reconcileStoryDmMirror,
      appendSubMsg,
      renderSpecialCard,
      open: openPhone,
      close: closePhone,
      sendToChat,
      callSubApi,
      setBadge,
      getUnreadTotal,
      getDmUnread,
      getStoryDmUnread,
      getPeerStoryUnreadCount,
      getApps() { return apps.map(a => ({ id: a.id, title: a.title, order: a.order, enabled: isAppEnabled(a.id) })); },
    };
    P.ChordPhone = phoneApi;
    const attachPhoneToHost = (hObj) => {
      if (!hObj || typeof hObj !== 'object') return false;
      const pending = Array.isArray(hObj._pendingPhone) ? hObj._pendingPhone.splice(0) : [];
      hObj.phone = phoneApi;
      pending.forEach(item => {
        try {
          const fn = phoneApi[item[0]];
          if (typeof fn === 'function') fn.apply(null, item[1] || []);
        } catch (e) {}
      });
      return true;
    };
    const hObj = (P.ChordHost && typeof P.ChordHost === 'object') ? P.ChordHost : (P.ChordHost = { __v: 3, _q: [], ready: false, use(fn) { if (typeof fn === 'function') this.ready ? fn(this) : this._q.push(fn); } });
    attachPhoneToHost(hObj);
    if (!hObj || !hObj.ready) {
      P.__njHostPending = Array.isArray(P.__njHostPending) ? P.__njHostPending : [];
      _hostPendingCb = h => { if (!_phoneCleaned && h && h !== hObj) attachPhoneToHost(h); };
      P.__njHostPending.push(_hostPendingCb);
    }
  } catch (e) {}

  try {
    if (P.ChordHost && typeof P.ChordHost.registerMigration === 'function') {
      P.ChordHost.registerMigration('v1.1-phone', (sd) => {
        if (sd && typeof sd === 'object' && sd.终端 == null) return false;
        return false;
      });
    }
  } catch (e) {}

  ensureFab();
  reconcileStoryDmMirror();
  updateFabBadge();
  syncRecentDmToMainPrompt();
  function scheduleEvRefresh() {
    if (_phoneCleaned) return;
    if (P && P.__njBattleOpen) {
      _dirtyPhoneDuringBattle = true;
      return;
    }
    invalidateStatCache();
    if (_evRefreshTimer) clearTimeout(_evRefreshTimer);
    _evRefreshTimer = setTimeout(() => {
      _evRefreshTimer = 0;
      if (_phoneCleaned) return;
      if (P && P.__njBattleOpen) { _dirtyPhoneDuringBattle = true; return; }
      ensureFab();
      reconcileStoryDmMirror();
      updateFabBadge();
      syncRecentDmToMainPrompt();
      if (ui.open) {
        if (isPhoneInputFocused() || ui.editingPostKey) _pendingFeedRender = true;
        else render();
      }
      if (_idleFeedTimer) clearTimeout(_idleFeedTimer);
      _idleFeedTimer = setTimeout(() => {
        _idleFeedTimer = 0;
        if (_phoneCleaned || (P && P.__njBattleOpen)) return;
        checkRegionChangeFeed(readStatData());
        maybeAutoRefreshFeeds('floor');
      }, 400);
    }, 180);
  }
  function pushBattleBanterDm(p, outcome, sd) {
    try {
      const safeSd = (sd && typeof sd === 'object') ? sd : {};
      const team = (safeSd['队伍'] && typeof safeSd['队伍'] === 'object') ? safeSd['队伍'] : {};
      const present = (safeSd['在场角色'] && typeof safeSd['在场角色'] === 'object') ? safeSd['在场角色'] : {};
      const bonds = (safeSd['羁绊'] && typeof safeSd['羁绊'] === 'object') ? safeSd['羁绊'] : {};
      const rawTags = []
        .concat(Array.isArray(p.tags) ? p.tags : [])
        .concat(Array.isArray(p.battleTags) ? p.battleTags : [])
        .concat(Array.isArray(p.reportTags) ? p.reportTags : [])
        .concat(p.tag ? [p.tag] : [])
        .concat(p.summary ? [p.summary] : [])
        .map(x => String(x || '').trim()).filter(Boolean);
      const tagBlob = rawTags.join(' ');
      const heroHpPct = Number(p.heroHpPct != null ? p.heroHpPct : (p.hpPct != null ? p.hpPct : NaN));
      const rounds = Number(p.rounds != null ? p.rounds : (p.round != null ? p.round : NaN));
      const duetUsed = Boolean(p.duetUsed || p.ensembleUsed || /合奏|连奏|双人/.test(tagBlob));
      const heroInj = String((team['主角'] && team['主角']['伤势']) || '');
      let badgeTag = '战后捷报';
      if (outcome === '苦战撤退' || /撤退|战败|苦战/.test(tagBlob)) badgeTag = '苦战撤退';
      else if (/残血|反杀|绝境|翻盘|濒危/.test(tagBlob) || (isFinite(heroHpPct) && heroHpPct > 0 && heroHpPct <= 25) || /重伤|濒危/.test(heroInj)) badgeTag = '残血反杀';
      else if (/秒杀|一击|速胜|速战/.test(tagBlob) || Boolean(p.overkill) || (isFinite(rounds) && rounds > 0 && rounds <= 1)) badgeTag = '一击秒杀';
      else if (duetUsed) badgeTag = '合奏终结';
      else if (/无伤|完胜|零损/.test(tagBlob) || (isFinite(heroHpPct) && heroHpPct >= 98)) badgeTag = '无伤完胜';
      const activeTeammates = Object.keys(team).filter(k => k && k !== '主角' && (!team[k] || team[k]['在队'] !== false));
      const presentPeers = Object.keys(present).filter(k => k && k !== '主角');
      const bondPeers = Object.keys(bonds).filter(k => k && k !== '主角').sort((a, b) => (Number((bonds[b] || {})['好感']) || 0) - (Number((bonds[a] || {})['好感']) || 0));
      const pool = activeTeammates.length ? activeTeammates : (presentPeers.length ? presentPeers : bondPeers);
      const peer = pool.length ? pool[Math.floor(Date.now() / 1000) % pool.length] : '同行队友';
      const enemy = String(p.enemy || p.boss || '').trim();
      const enemyRef = enemy ? `「${enemy}」` : '对面';
      const banterMap = {
        '残血反杀': [
          `刚才血线压那么低我心都提到嗓子眼了……结果你硬是反手把${enemyRef}给翻了？下次别这么吓人，先坐下缓口气！`,
          `残血反杀也太离谱了吧！我手里的急救包刚拆开，${enemyRef}就已经倒了，服了你了。`
        ],
        '一击秒杀': [
          `……我刚摆好起手式，${enemyRef}怎么就没了？一击秒杀也太不给队友表现机会了吧！`,
          `收刀这么快？${enemyRef}连台词都没念完就结束了，这波我只能发个 666 了。`
        ],
        '合奏终结': [
          `刚才那记合奏终结节拍卡得太准了！把${enemyRef}一波带走的手感真爽，下回继续这么配！`,
          `合奏收尾直接拉满！回头请我喝一杯，这波默契度绝对满分。`
        ],
        '无伤完胜': [
          `一滴血没掉就把${enemyRef}拿下了？你这走位跟开了预判似的，衣角都没沾灰。`,
          `漂亮，无伤完胜！连药都省了，今晚必须加餐庆祝一下。`
        ],
        '苦战撤退': [
          `先别自责，刚才${enemyRef}火力确实猛，能稳住阵脚撤出来已经很不容易了。先整备好我们再找回场子。`,
          `撤退判断很果断，留得青山在嘛。伤势先处理一下，等状态拉满咱们再打回去。`
        ],
        '战后捷报': [
          `干得漂亮，${enemyRef}总算解决了！我先清点下战利品，你也歇会儿吧。`,
          `收工！刚才那场打得挺顺手，接下来去哪儿补给？`
        ]
      };
      const lines = banterMap[badgeTag] || banterMap['战后捷报'];
      const text = `【${badgeTag}】` + lines[Math.floor(Date.now() / 1000) % lines.length];
      appendSubMsg(peer, {
        发送者: peer,
        内容: text,
        时间: nowTimeLabel(),
        来源: 'battle_banter',
        战报标签: badgeTag
      });
      if (!ui.open || ui.appId !== 'chat' || ui.chatPeer !== peer) {
        if (!Number(badges.chat)) setBadge('chat', 1);
      }
      updateFabBadge();
    } catch (e) {}
  }
  function bindHostBattleEvents(host) {
    if (_phoneCleaned || !host || !host.events || typeof host.events.on !== 'function') return;
    const onBattleState = (payload) => {
      if (_phoneCleaned) return;
      const p = (payload && typeof payload === 'object') ? payload : { state: String(payload || '') };
      const st = String(p.state || p.status || p.result || p.outcome || p.phase || '').trim();
      if (!/(结算|胜利|战败|结束|撤退|完结|victory|defeat|win|lose|ended|settled)/i.test(st)) return;
      const battleId = String(p.battleId || p.id || p.round || '').trim();
      const sig = `${st}::${battleId || Math.floor(Date.now() / 15000)}`;
      if (_lastDirectedBattleSig === sig) return;
      _lastDirectedBattleSig = sig;
      const outcome = /(战败|失败|撤退|defeat|lose)/i.test(st) ? '苦战撤退' : '大获全胜';
      pushBattleBanterDm(p, outcome, readStatData());
      const originChatKey = getChatKey();
      scheduleManagedTimeout(() => {
        if (!_phoneCleaned && getChatKey() === originChatKey) {
          triggerDirectedEventFeed('battle', { outcome, enemy: String(p.enemy || p.boss || '').trim() });
        }
      }, 900);
    };
    try {
      const ret = host.events.on('battle:state-changed', onBattleState);
      if (typeof ret === 'function') {
        _boundHostEvents.push(ret);
      } else if (typeof host.events.off === 'function') {
        _boundHostEvents.push(() => { try { host.events.off('battle:state-changed', onBattleState); } catch (e) {} });
      }
    } catch (e) {}
  }
  try {
    if (P.ChordHost && typeof P.ChordHost.use === 'function') {
      P.ChordHost.use(bindHostBattleEvents);
    } else if (P.ChordHost) {
      bindHostBattleEvents(P.ChordHost);
    }
  } catch (e) {}
  function onPhoneChatChanged() {
    if (_phoneCleaned) return;
    if (!isOwnCard()) {
      cleanupPhone();
      return;
    }
    cancelActiveDmGeneration('chat_changed');
    abortAllInFlightSubApi();
    clearPhoneTimers();
    clearManagedTimers();
    invalidateStatCache();
    _localCacheKey = '';
    _localCacheObj = null;
    _lastDirectedBattleSig = '';
    _feedLocks.moments = false;
    _feedLocks.forum = false;
    _feedLocks.news = false;
    _feedLocks.nearby = false;
    _feedLocks.bottle = false;
    Object.keys(badges).forEach(k => { badges[k] = 0; });
    if (ui.call && ui.call.active) {
      try {
        endCall({ silent: true });
      } catch (e) {
        console.warn('[ChordPhone] onPhoneChatChanged endCall failed:', e);
      }
    }
    ui.call = null;
    _clearBadgesOptimisticUntil = 0;
    _piercedMandatoryCount = 0;
    _lastFabSig = '';
    ui.chatPeer = '';
    ui.chatDraft = '';
    ui.pendingSticker = null;
    ui.stickerOpen = false;
    ui.chatNewOpen = false;
    ui.giftOpen = false;
    ui.forumNewOpen = false;
    ui.momentNewOpen = false;
    ui.forumPostIdx = -1;
    ui.forumPostKey = '';
    ui.editingPostKey = '';
    ui.editingPostKind = '';
    ui.moreOpen = false;
    ui.boardAddOpen = false;
    ui.hotAddOpen = false;
    ui.forumBoard = '全部';
    ui.subThinking = false;
    ui.subError = null;
    ui.apiBusy = false;
    ui.nearbyBusy = false;
    ui.nearbyFeedBusy = false;
    ui.newsBusy = false;
    ui.bottleBusy = false;
    ui.momentsBusy = false;
    ui.forumBusy = false;
    ui.feedErr = null;
    ui.momentReplyTo = null;
    ui.momentCmtBusyKey = '';
    ensureFab();
    reconcileStoryDmMirror();
    syncRecentDmToMainPrompt();
    scheduleEvRefresh();
  }
  const _boundTavernEvents = [];
  try {
    const onFn = (typeof eventOn === 'function') ? eventOn : P.eventOn;
    if (typeof onFn === 'function') {
      ['CHARACTER_MESSAGE_RENDERED', 'USER_MESSAGE_RENDERED', 'MESSAGE_SWIPED', 'MESSAGE_DELETED', 'MESSAGE_EDITED'].forEach(k => {
        const ev = (typeof tavern_events !== 'undefined' && tavern_events && tavern_events[k]) || (P.tavern_events && P.tavern_events[k]);
        if (ev) {
          onFn(ev, scheduleEvRefresh);
          _boundTavernEvents.push([ev, scheduleEvRefresh]);
        }
      });
      const chatEv = (typeof tavern_events !== 'undefined' && tavern_events && tavern_events.CHAT_CHANGED)
        || (P.tavern_events && P.tavern_events.CHAT_CHANGED) || 'chat_id_changed';
      if (chatEv) {
        onFn(chatEv, onPhoneChatChanged);
        _boundTavernEvents.push([chatEv, onPhoneChatChanged]);
      }
    }
  } catch (e) {}

  function cleanupPhone() {
    if (_phoneCleaned) return;
    _phoneCleaned = true;
    try {
      cancelActiveDmGeneration('cleanup');
      abortAllInFlightSubApi();
    } catch (e) {
      console.warn('[ChordPhone] cleanup preset generation error:', e);
    }
    clearRecentDmMainPrompt();
    try { if (ui.open) closePhone(); } catch (e) {}
    try { if (_activeFabDetach) _activeFabDetach(); } catch (e) {}
    try { if (_activeDockDetach) _activeDockDetach(); } catch (e) {}
    try { if (_activeShellDragCancel) { _activeShellDragCancel(); _activeShellDragCancel = null; } } catch (e) {}
    try {
      if (_hostPendingCb && Array.isArray(P.__njHostPending)) {
        const idx = P.__njHostPending.indexOf(_hostPendingCb);
        if (idx >= 0) P.__njHostPending.splice(idx, 1);
      }
      _hostPendingCb = null;
    } catch (e) {}
    try { if (_resizeTimer) { clearTimeout(_resizeTimer); _resizeTimer = 0; } } catch (e) {}
    try { if (_evRefreshTimer) { clearTimeout(_evRefreshTimer); _evRefreshTimer = 0; } } catch (e) {}
    try { if (_feedPollTimer) { clearInterval(_feedPollTimer); _feedPollTimer = 0; } } catch (e) {}
    try { if (_inputRenderTimer) { clearTimeout(_inputRenderTimer); _inputRenderTimer = 0; } } catch (e) {}
    try { if (_idleFeedTimer) { clearTimeout(_idleFeedTimer); _idleFeedTimer = 0; } } catch (e) {}
    try { if (callTimerId) { clearInterval(callTimerId); callTimerId = null; } } catch (e) {}
    try { clearManagedTimers(); } catch (e) {}
    _localCacheKey = '';
    _localCacheObj = null;
    _apiCfgCache = null;
    _togglesCache = null;
    _lastDockHtml = '';
    resolvedAvatarMap.clear();
    failedUrlSet.clear();
    _feedLocks.moments = false;
    _feedLocks.forum = false;
    _feedLocks.news = false;
    _feedLocks.nearby = false;
    _feedLocks.bottle = false;
    _boundHostEvents.forEach(unsub => { try { if (typeof unsub === 'function') unsub(); } catch (e) {} });
    _boundHostEvents.length = 0;
    try { doc.removeEventListener('keydown', onDocKeydown); } catch (e) {}
    try { doc.removeEventListener('focusout', onDocFocusOut); } catch (e) {}
    try { P.removeEventListener('resize', handleViewportChange); } catch (e) {}
    try { P.removeEventListener('orientationchange', handleViewportChange); } catch (e) {}
    try { P.removeEventListener('nj:battle-overlay-changed', onPhoneBattleOverlayChanged); } catch (e) {}
    try { P.removeEventListener('nj:hero-avatar-updated', onPhoneHeroAvatarUpdated); } catch (e) {}
    try { P.removeEventListener('nj:asset-cache-ready', onPhoneAssetCacheReady); } catch (e) {}
    try { P.removeEventListener('nj:diff-base-updated', onPhoneDiffBaseUpdated); } catch (e) {}
    try { P.removeEventListener('nj:npc-avatar-updated', onPhoneNpcAvatarUpdated); } catch (e) {}
    try { if (window !== P) window.removeEventListener('nj:asset-cache-ready', onPhoneAssetCacheReady); } catch (e) {}
    try { if (window !== P) window.removeEventListener('nj:diff-base-updated', onPhoneDiffBaseUpdated); } catch (e) {}
    try { if (window !== P) window.removeEventListener('nj:npc-avatar-updated', onPhoneNpcAvatarUpdated); } catch (e) {}
    try { P.removeEventListener('nj:stat-updated', onPhoneExternalStatUpdated); } catch (e) {}
    try { P.removeEventListener('nj:camp-cal-updated', onPhoneExternalStatUpdated); } catch (e) {}
    try { P.removeEventListener('nj:mcap-alert-changed', onPhoneMcapAlertChanged); } catch (e) {}
    try { if (window !== P) window.removeEventListener('nj:hero-avatar-updated', onPhoneHeroAvatarUpdated); } catch (e) {}
    if (P.visualViewport) {
      try {
        P.visualViewport.removeEventListener('resize', handleViewportChange);
        P.visualViewport.removeEventListener('scroll', handleViewportScroll);
      } catch (e) {}
    }
    try {
      const offFn = (typeof eventRemoveListener === 'function') ? eventRemoveListener
        : (P.eventRemoveListener || (typeof eventOff === 'function' ? eventOff : P.eventOff));
      if (typeof offFn === 'function') {
        _boundTavernEvents.forEach(pair => { try { offFn(pair[0], pair[1]); } catch (e) {} });
      }
    } catch (e) {}
    _boundTavernEvents.length = 0;
    removeAllById(FAB_ID);
    removeAllById(SHELL_ID);
    removeAllById(LB_ID);
    removeAllById(STYLE_ID);
    try { window.removeEventListener('pagehide', cleanupPhone); } catch (e) {}
    try { window.removeEventListener('beforeunload', cleanupPhone); } catch (e) {}
    P.__njPhoneBooted = false;
    if (P.__njPhoneCleanup === cleanupPhone) P.__njPhoneCleanup = null;
    if (phoneApi && P.ChordPhone === phoneApi) P.ChordPhone = null;
    if (phoneApi && P.ChordHost && P.ChordHost.phone === phoneApi) P.ChordHost.phone = null;
  }
  P.__njPhoneCleanup = cleanupPhone;
  window.addEventListener('pagehide', cleanupPhone);
  window.addEventListener('beforeunload', cleanupPhone);
})();
