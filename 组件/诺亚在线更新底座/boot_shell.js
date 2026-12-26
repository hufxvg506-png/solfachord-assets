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


