/* @frozen-legacy-asset source=1D:07j+07l+07m+07n */
(function initNoahLegacyTier2Pack25D(realRoot) {
  'use strict';
  var hostP = realRoot;
  try {
    if (typeof window !== "undefined" && window.top && window.top.document) hostP = window.top;
    else if (typeof window !== "undefined" && window.parent && window.parent.document) hostP = window.parent;
  } catch (err) {
    try { if (typeof window !== "undefined" && window.parent && window.parent.document) hostP = window.parent; } catch (e2) { hostP = realRoot; }
  }
  var capturedEntries = [];
  var seenIds = Object.create(null);
  function recordRecipe(id, fn, juice) {
    if (!id || typeof fn !== "function") return;
    if (seenIds[id]) {
      for (var i = 0; i < capturedEntries.length; i++) {
        if (capturedEntries[i].id === id) { capturedEntries[i] = { id: id, fn: fn, juice: juice || null }; return; }
      }
    }
    seenIds[id] = 1;
    capturedEntries.push({ id: id, fn: fn, juice: juice || null });
  }
  var pendingBag = {};
  var collectorFx = {
    registerBoardVfxRecipe: function (id, fn, juice) {
      recordRecipe(id, fn, juice);
    }
  };
  var sandboxTarget = {};
  var winProxy = typeof Proxy === "function" ? new Proxy(sandboxTarget, {
    get: function (_t, prop) {
      if (prop === "parent" || prop === "self" || prop === "window" || prop === "globalThis") return winProxy;
      if (prop === "ChordBoardFx") return collectorFx;
      if (prop === "__ChordBoardFxPendingRecipes") return pendingBag;
      if (prop === "document") return realRoot && realRoot.document;
      var v = realRoot ? realRoot[prop] : undefined;
      return realRoot ? realRoot[prop] : undefined;
    },
    set: function (_t, prop, value) {
      if (prop === "__ChordBoardFxPendingRecipes") {
        if (value && typeof value === "object") pendingBag = value;
        return true;
      }
      if (prop === "ChordBoardFx") return true;
      sandboxTarget[prop] = value;
      return true;
    }
  }) : { ChordBoardFx: collectorFx, __ChordBoardFxPendingRecipes: pendingBag };

  // ---- 2.5D bridge helpers ----
// ult_b_bridge.js — 2.5D bridge for 1D Tier 2 iconic & sigil VFX (07j/07l/07m/07n, 19 core recipes).
// Strict: <=160 lines, ultb* prefix, 0 shadowBlur, 0 empty catch, 0 edits to 1D sources.

var ULTB_PLUGIN_ID = 'fx-pack-legacy-tier2-25d';
var ULTB_PACK_ID = 'fx_pack_legacy_tier2_25d';
var ULTB_VERSION = '1.0.0';
var ULTB_PRIORITY = 29;
var ULTB_ISO_SCALE_Y = 0.52;
var ULTB_CORE_IDS = [
  'elemental_sigil', 'harmony_buff', 'gravity_vortex', 'spatial_warp', 'summon_deploy',
  'chain_grapple', 'orbital_barrage', 'stealth_ambush', 'chrono_freeze', 'board_ultimate',
  'kurohitsugi_coffin', 'hogyoku_transcend', 'sword_of_light', 'gate_of_blades',
  'excalibur_verdict', 'rift_gap_slash', 'spellcard_danmaku_ring', 'star_rail_beam', 'backdoor_pure_danmaku'
];
var ULTB_SIGIL_SET = { elemental_sigil: 1, harmony_buff: 1, gravity_vortex: 1, spatial_warp: 1, summon_deploy: 1, spellcard_danmaku_ring: 1 };
var ULTB_FX_TAG_MAP = {
  sigil: 'elemental_sigil', magic_circle: 'elemental_sigil', rune: 'elemental_sigil',
  buff: 'harmony_buff', heal: 'harmony_buff', support: 'harmony_buff', shield: 'harmony_buff',
  vortex: 'gravity_vortex', pull: 'gravity_vortex', gravity: 'gravity_vortex',
  warp: 'spatial_warp', blink: 'spatial_warp', teleport: 'spatial_warp',
  summon: 'summon_deploy', deploy: 'summon_deploy', chain: 'chain_grapple', grapple: 'chain_grapple',
  barrage: 'orbital_barrage', orbital: 'orbital_barrage', stealth: 'stealth_ambush', ambush: 'stealth_ambush',
  freeze: 'chrono_freeze', timestop: 'chrono_freeze', ult: 'board_ultimate', ultimate: 'board_ultimate',
  coffin: 'kurohitsugi_coffin', seal_box: 'kurohitsugi_coffin', transcend: 'hogyoku_transcend', awaken: 'hogyoku_transcend',
  supernova_beam: 'sword_of_light', blade_gate: 'gate_of_blades', sword_rain: 'gate_of_blades',
  verdict_slash: 'excalibur_verdict', holy_beam: 'excalibur_verdict',
  rift: 'rift_gap_slash', gap_slash: 'rift_gap_slash', danmaku: 'spellcard_danmaku_ring', spellcard: 'spellcard_danmaku_ring',
  star_beam: 'star_rail_beam', magic_cannon: 'star_rail_beam', pure_danmaku: 'backdoor_pure_danmaku',
  fx_eclipse_rift: 'rift_gap_slash', fx_chord_strike: 'excalibur_verdict',
  fx_guard_ring: 'harmony_buff', fx_wait_pulse: 'elemental_sigil', ward_barrier: 'harmony_buff'
};
var ULTB_PHASE_FALLBACK = {
  ember: 'elemental_sigil', frost: 'chrono_freeze', gale: 'spatial_warp',
  terra: 'summon_deploy', volt: 'orbital_barrage', tide: 'harmony_buff',
  spirit: 'spellcard_danmaku_ring', eclipse: 'kurohitsugi_coffin', neutral: 'board_ultimate'
};
var ULTB_PHASE_FB = {
  pyro: 'ember', fire: 'ember', '炽': 'ember',
  cryo: 'frost', ice: 'frost', '霜': 'frost',
  wind: 'gale', '岚': 'gale', geo: 'terra', earth: 'terra', '岩': 'terra',
  thunder: 'volt', electric: 'volt', '霆': 'volt',
  hydro: 'tide', aqua: 'tide', water: 'tide', '潮': 'tide',
  holy: 'spirit', '灵': 'spirit',
  void: 'eclipse', dark: 'eclipse', '虚': 'eclipse', '蚀': 'eclipse', '无相': 'neutral',
};
function ultbNormPhase(phase) {
  var raw = String(phase || '').trim(); if (!raw) return 'neutral';
  var h = null;
  try {
    h = (typeof window !== 'undefined' && window.top) || (typeof globalThis !== 'undefined' ? globalThis : null);
  } catch (err) { void err; h = typeof globalThis !== 'undefined' ? globalThis : null; }
  if (h && h.ChordPhaseSSOT && typeof h.ChordPhaseSSOT.normalize === 'function') {
    var n = h.ChordPhaseSSOT.normalize(raw); if (n) return n;
  }
  return ULTB_PHASE_FB[raw] || ULTB_PHASE_FB[raw.toLowerCase()] || raw.toLowerCase();
}

function ultbResolveRecipeId(ctx) {
  if (!ctx || typeof ctx !== 'object') return null;
  var tag = String(ctx.fxTag || '').toLowerCase();
  if (tag && ULTB_FX_TAG_MAP[tag]) return ULTB_FX_TAG_MAP[tag];
  var phase = ultbNormPhase(ctx.phase);
  return (phase && ULTB_PHASE_FALLBACK[phase]) || null;
}

function ultbCalcVec25d(boardApi, opts) {
  var fallback = { ux: 1, uy: 0, angle: 0, dist: 0, dx: 0, dy: 0, dz: 0, fromRect: null, toRect: null };
  if (!boardApi || typeof boardApi.getCellRect !== 'function' || !opts) return fallback;
  var fromIdx = opts.fromIdx != null ? opts.fromIdx : (opts.attackerIdx != null ? opts.attackerIdx : 0);
  var toIdx = opts.toIdx != null ? opts.toIdx : (opts.targetIdx != null ? opts.targetIdx : fromIdx);
  var a = boardApi.getCellRect(fromIdx), b = boardApi.getCellRect(toIdx);
  if (!a || !b) return fallback;
  var dx = (b.cx || 0) - (a.cx || 0), dy = (b.cy || 0) - (a.cy || 0), dz = (b.z || 0) - (a.z || 0);
  var dist = Math.hypot(dx, dy);
  if (dist < 0.001) return { ux: 1, uy: 0, angle: 0, dist: 0, dx: 0, dy: 0, dz: dz, fromRect: a, toRect: b };
  return { ux: dx / dist, uy: dy / dist, angle: Math.atan2(dy, dx), dist: dist, dx: dx, dy: dy, dz: dz, fromRect: a, toRect: b };
}

function ultbShimBoardApi(boardApi, isSigil, vec25d) {
  if (!boardApi || typeof boardApi !== 'object') return boardApi;
  var shim = Object.create(boardApi);
  shim.isoScaleY = ULTB_ISO_SCALE_Y;
  shim.vec25d = vec25d || null;
  shim.drawGroundEllipse = function ultbDrawGroundEllipse(gctx, cx, cy, r, isoY) {
    if (!gctx || typeof gctx.ellipse !== 'function') return;
    gctx.beginPath();
    gctx.ellipse(cx, cy, Math.max(2, Number(r) || 12), Math.max(2, (Number(r) || 12) * (Number(isoY) || ULTB_ISO_SCALE_Y)), 0, 0, Math.PI * 2);
  };
  if (typeof boardApi.getAllCells !== 'function') {
    shim.getAllCells = function ultbGetAllCellsFallback() {
      return typeof boardApi.getPathCells === 'function' ? boardApi.getPathCells(0, 0) : [];
    };
  }
  return shim;
}

var ULTB_SAFE_DATA_IMG_RE = /^data:image\/(?:png|jpe?g|webp|gif|avif);base64,[A-Za-z0-9+/=]+$/i;
var ULTB_UNSAFE_CHARS_RE = /[\s\x00-\x1f\x7f"'<>]/;
var ULTB_SVG_URL_RE = /\.svg(?:[?#].*)?$/i;

function ultbSanitizePortraitUrl(raw) {
  var s = String(raw || '').trim();
  if (!s || ULTB_UNSAFE_CHARS_RE.test(s)) return '';
  if (/^data:image\/svg\+xml/i.test(s) || /^(?:javascript|vbscript|file|blob):/i.test(s)) return '';
  if (/^data:/i.test(s)) return ULTB_SAFE_DATA_IMG_RE.test(s) ? s : '';
  if (/^https?:\/\/[^/]/i.test(s)) return ULTB_SVG_URL_RE.test(s) ? '' : s;
  if (s.charAt(0) === '/' && s.charAt(1) !== '/' && s.charAt(1) !== '\\') return ULTB_SVG_URL_RE.test(s) ? '' : s;
  return '';
}

function ultbWrapRecipe(id, fn, juice) {
  var isSigil = !!ULTB_SIGIL_SET[id];
  function ultbAdaptedRecipe(ctx, boardApi, t, opts) {
    var camRev = boardApi && typeof boardApi.getCameraRev === 'function'
      ? boardApi.getCameraRev()
      : (boardApi && Number.isFinite(boardApi.camRev) ? boardApi.camRev : 0);
    var cache = opts && typeof opts === 'object' ? opts.__ultbCache : null;
    if (!cache || cache.boardApi !== boardApi || cache.id !== id || cache.camRev !== camRev) {
      var safeOpts = opts && typeof opts === 'object' ? Object.assign({}, opts) : {};
      safeOpts.portraitUrl = ultbSanitizePortraitUrl(safeOpts.portraitUrl);
      if (id === 'gravity_vortex' && !safeOpts.toCells && safeOpts.targets) safeOpts.toCells = safeOpts.targets;
      var vec = ultbCalcVec25d(boardApi, safeOpts);
      safeOpts.vec25d = vec;
      var api = ultbShimBoardApi(boardApi, isSigil, vec);
      cache = { id: id, boardApi: boardApi, camRev: camRev, safeOpts: safeOpts, vec: vec, api: api };
      if (opts && typeof opts === 'object') opts.__ultbCache = cache;
    }
    var vec = cache.vec, api = cache.api, safeOpts = cache.safeOpts;
    if (isSigil && ctx && vec.toRect && typeof ctx.save === 'function' && typeof ctx.ellipse === 'function') {
      var r = Math.max(14, (vec.toRect.w || 64) * 0.44);
      var isoY = (vec.toRect.w > 0 && vec.toRect.h > 0) ? Math.max(0.48, Math.min(0.82, vec.toRect.h / vec.toRect.w)) : ULTB_ISO_SCALE_Y;
      ctx.save();
      ctx.globalAlpha = Math.max(0.05, 0.24 * (1 - Math.min(1, Number(t) || 0)));
      ctx.strokeStyle = '#C8A25A';
      ctx.lineWidth = 1.6;
      api.drawGroundEllipse(ctx, vec.toRect.cx, vec.toRect.cy, r, isoY);
      ctx.stroke();
      ctx.restore();
    }
    return fn(ctx, api, t, safeOpts);
  }
  ultbAdaptedRecipe.defaultDuration = fn.defaultDuration || 1500;
  ultbAdaptedRecipe.cinemaHandled = !!fn.cinemaHandled;
  ultbAdaptedRecipe.legacySource = '1D:tier2';
  ultbAdaptedRecipe.isoScaleY = isSigil ? ULTB_ISO_SCALE_Y : 1;
  if (juice) ultbAdaptedRecipe.juiceProfile = juice;
  return ultbAdaptedRecipe;
}

function ultbResolverFn(ctxOrTag, phaseArg) {
  var isObj = ctxOrTag && typeof ctxOrTag === 'object';
  var tag = String(isObj ? (ctxOrTag.fxTag || ctxOrTag.id || '') : (ctxOrTag || '')).trim().toLowerCase();
  if (tag) return ULTB_CORE_IDS.indexOf(tag) >= 0 ? tag : (ULTB_FX_TAG_MAP[tag] || null);
  var ph = String(isObj ? (ctxOrTag.phase || ctxOrTag.element || '') : (phaseArg || '')).trim();
  return ULTB_PHASE_FALLBACK[ph] || ULTB_PHASE_FALLBACK[ph.toLowerCase()] || null;
}

function ultbFlushBoardFx(P, ids, recipes, st) {
  var boardFx = P && P.ChordBoardFx, tagKeys = Object.keys(ULTB_FX_TAG_MAP);
  if (boardFx && typeof boardFx.registerBoardVfxRecipe === 'function') {
    for (var j = 0; j < ids.length; j++) boardFx.registerBoardVfxRecipe(ids[j], recipes[ids[j]].fn, recipes[ids[j]].juice);
    if (typeof boardFx.registerAlias === 'function') { for (var a = 0; a < tagKeys.length; a++) boardFx.registerAlias(tagKeys[a], ULTB_FX_TAG_MAP[tagKeys[a]]); }
    if (typeof boardFx.registerBoardRecipeResolver === 'function' && !st.resBound) {
      boardFx.registerBoardRecipeResolver(ULTB_PLUGIN_ID, ultbResolverFn, ULTB_PRIORITY);
      st.resBound = true;
    }
    return true;
  }
  if (P) {
    P.__ChordBoardFxPendingRecipes = P.__ChordBoardFxPendingRecipes || {};
    for (var k = 0; k < ids.length; k++) P.__ChordBoardFxPendingRecipes[ids[k]] = { fn: recipes[ids[k]].fn, juiceProfile: recipes[ids[k]].juice || null };
    P.__ChordBoardFxPendingAliases = P.__ChordBoardFxPendingAliases || {};
    for (var b = 0; b < tagKeys.length; b++) P.__ChordBoardFxPendingAliases[tagKeys[b]] = ULTB_FX_TAG_MAP[tagKeys[b]];
    if (!st.resQueued) {
      var q = Array.isArray(P.__ChordBoardFxPendingResolvers) ? P.__ChordBoardFxPendingResolvers : [];
      P.__ChordBoardFxPendingResolvers = q;
      q.push({ id: ULTB_PLUGIN_ID, fn: ultbResolverFn, priority: ULTB_PRIORITY });
      st.resQueued = true;
    }
  }
  return false;
}

function ultbEnsureBus(P) {
  if (!P) return null;
  if (P.ChordBus25D) return P.ChordBus25D;
  var b = {
    schemaVersion: '25d-bus/1.0', coreReady: false, coreApi: null,
    plugins: new Map(), pendingPlugins: [], errors: [], events: new Map(),
  };
  var act = function (it) {
    var id = String(it.manifest.id);
    if (typeof it.factory !== 'function') return { ok: false, id: id, status: 'invalid' };
    var inst = it.factory(b.coreApi, b);
    var dispose = inst && typeof inst.dispose === 'function' ? inst.dispose.bind(inst) : null;
    b.plugins.set(id, { manifest: it.manifest, instance: inst || null, dispose: dispose, status: 'active' });
    return { ok: true, id: id, status: 'active' };
  };
  b.unregisterPlugin = function (pid) {
    var id = String(pid || ''), prev = b.plugins.get(id);
    if (prev && typeof prev.dispose === 'function') {
      try { prev.dispose(); } catch (err) { b.errors.push({ id: id, msg: String(err && err.message ? err.message : err) }); }
    }
    var del = b.plugins.delete(id);
    var idx = b.pendingPlugins.findIndex(function (p) { return p.manifest && p.manifest.id === id; });
    if (idx >= 0) b.pendingPlugins.splice(idx, 1);
    return del || idx >= 0;
  };
  b.registerPlugin = function (m, f) {
    var mm = m && typeof m === 'object' ? m : { id: String(m || '') };
    var id = String(mm.id || '').trim();
    if (!id) return { ok: false, id: '', status: 'missing_id' };
    var norm = {
      id: id, version: String(mm.version || '1.0'),
      priority: Number.isFinite(mm.priority) ? mm.priority : 50,
      provides: Array.isArray(mm.provides) ? mm.provides.slice() : [],
    };
    if (b.plugins.has(id) || b.pendingPlugins.some(function (p) { return p.manifest.id === id; })) b.unregisterPlugin(id);
    var it = { manifest: norm, factory: f };
    if (b.coreReady) return act(it);
    b.pendingPlugins.push(it);
    return { ok: true, id: id, status: 'pending' };
  };
  b.getApi = function (pid) {
    var rec = b.plugins.get(String(pid || ''));
    return rec && rec.status === 'active' ? rec.instance : null;
  };
  b.on = function (n, fn) {
    if (typeof fn !== 'function') return function () {};
    var k = String(n || '');
    if (!b.events.has(k)) b.events.set(k, new Set());
    b.events.get(k).add(fn);
    return function () { var s = b.events.get(k); if (s) s.delete(fn); };
  };
  b.emit = function (n, d) {
    var s = b.events.get(String(n || ''));
    if (!s) return;
    s.forEach(function (fn) {
      try { fn(d); } catch (err) { b.errors.push({ name: String(n || ''), msg: String(err && err.message ? err.message : err) }); }
    });
  };
  b.markCoreReady = function (apiObj) {
    b.coreApi = Object.freeze(apiObj && typeof apiObj === 'object' ? Object.assign({}, apiObj) : {});
    b.coreReady = true;
    var q = b.pendingPlugins.splice(0, b.pendingPlugins.length)
      .sort(function (x, y) { return x.manifest.priority - y.manifest.priority; });
    for (var i = 0; i < q.length; i += 1) act(q[i]);
    b.emit('nj25d:bus-ready', { schema: b.schemaVersion, count: b.plugins.size });
    return b;
  };
  P.ChordBus25D = b;
  return b;
}

function ultbResolveHost(explicitHost) {
  if (explicitHost && typeof explicitHost === 'object') return explicitHost;
  try { if (typeof window !== 'undefined' && window.top && window.top.document) return window.top; } catch (err) { void err; }
  try { if (typeof window !== 'undefined' && window.parent && window.parent.document) return window.parent; } catch (err) { void err; }
  return typeof window !== 'undefined' ? window : globalThis;
}

function ultbMountPack(hostRoot, rawEntries) {
  var P = ultbResolveHost(hostRoot);
  var recipes = {}, ids = [], st = { resBound: false, resQueued: false };
  for (var i = 0; i < rawEntries.length; i++) {
    var entry = rawEntries[i];
    if (!entry || !entry.id || typeof entry.fn !== 'function') continue;
    var wrapped = ultbWrapRecipe(entry.id, entry.fn, entry.juice);
    recipes[entry.id] = { fn: wrapped, juice: entry.juice || null, defaultDuration: wrapped.defaultDuration };
    ids.push(entry.id);
  }
  var pack = {
    packId: ULTB_PACK_ID, version: ULTB_VERSION, priority: ULTB_PRIORITY, ids: ids, coreIds: ULTB_CORE_IDS.slice(), recipes: recipes,
    resolve: function ultbResolve(ctx) {
      var id = ultbResolveRecipeId(ctx);
      return (id && recipes[id]) ? { id: id, fn: recipes[id].fn, juice: recipes[id].juice, defaultDuration: recipes[id].defaultDuration } : null;
    }
  };
  var mounted = [];
  try {
    if (ultbFlushBoardFx(P, ids, recipes, st)) mounted.push('chord_board_fx'); else mounted.push('pending_queue');
    var composer = P && (P.ChordFxCompose25D || P.ChordFxComposer25D);
    if (composer && typeof composer.registerFxPack === 'function') { composer.registerFxPack(pack); mounted.push('fx_composer_25d'); }
    var bus = ultbEnsureBus(P);
    if (bus && typeof bus.registerPlugin === 'function') {
      bus.registerPlugin(
        { id: ULTB_PLUGIN_ID, version: ULTB_VERSION, priority: ULTB_PRIORITY, provides: ['fx-pack', 'legacy-tier2-vfx', 'canon-sigil-vfx'] },
        function ultbFactory() {
          return { packId: pack.packId, ids: pack.ids, resolve: pack.resolve, recipes: pack.recipes, dispose: function ultbDispose() {} };
        }
      );
      mounted.push('chord_bus_plugin');
    }
    if (bus && typeof bus.on === 'function') {
      bus.on('fx25d:board_fx_ready', function ultbOnBoardFx() { ultbFlushBoardFx(P, ids, recipes, st); });
      bus.on('fx25d:composer_ready', function ultbOnComposer(ev) {
        if (ev && ev.composer && typeof ev.composer.registerFxPack === 'function') ev.composer.registerFxPack(pack);
        ultbFlushBoardFx(P, ids, recipes, st);
      });
    }
    if (bus && typeof bus.emit === 'function') bus.emit('fx25d:pack_ready', { packId: pack.packId, version: pack.version, ids: pack.ids, pack: pack });
  } catch (err) {
    if (P && P.console && typeof P.console.warn === 'function') P.console.warn('[ult_b_bridge] degraded mount:', err && err.message ? err.message : err);
  }
  return { ok: true, packId: pack.packId, count: ids.length, ids: ids, mounted: mounted, pack: pack };
}


  // ---- Frozen 1D Tier 2 sources (read-only concatenation inside controlled IIFE) ----
  (function runFrozenLegacySources(window, globalThis) {
    // === SOURCE: 07j_board_fx_magic.js ===
/**
 * 07j_board_fx_magic.js
 * 调律战斗 · 实机场地/格子联动通用特效 Group B（10 类：魔法/增益/引力/空间/召唤/锁链/齐射/潜行/时停/通用大招）
 * 遵循 BOARD_VFX_CONTRACT.md：
 * - 通过 P.ChordBoardFx.registerBoardVfxRecipe 注册（未挂载时安全暂存队列，Node 无 DOM 自动 no-op）
 * - 零硬编码大区/角色名、零逐帧模糊阴影、单帧 save/restore <= 6、自动适配 9 大相位与紧凑格
 */
(function initChordBoardFxMagic() {
  'use strict';

  let P = typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : null);
  try {
    if (typeof window !== 'undefined' && window.parent && window.parent.document) P = window.parent;
  } catch (_) {}

  const TAU = Math.PI * 2;
  const DEFAULT_PALETTES = {
    '炽': { phase: '炽', core: '#FEF08A', primary: '#F97316', deep: '#7C2D12', shape: 'ember', enTag: 'IGNITION // PYRO' },
    '霜': { phase: '霜', core: '#E0F2FE', primary: '#38BDF8', deep: '#0C4A6E', shape: 'crystal', enTag: 'CRYO // FROST' },
    '岚': { phase: '岚', core: '#D1FAE5', primary: '#34D399', deep: '#064E3B', shape: 'feather', enTag: 'TEMPEST // GALE' },
    '岩': { phase: '岩', core: '#FDE68A', primary: '#D97706', deep: '#451A03', shape: 'rock', enTag: 'TERRAN // GEO' },
    '霆': { phase: '霆', core: '#F3E8FF', primary: '#A855F7', deep: '#3B0764', shape: 'bolt', enTag: 'VOLTAIC // THUNDER' },
    '潮': { phase: '潮', core: '#CFFAFE', primary: '#0EA5E9', deep: '#082F49', shape: 'droplet', enTag: 'TIDAL // HYDRO' },
    '灵': { phase: '灵', core: '#FEFCE8', primary: '#FACC15', deep: '#713F12', shape: 'star', enTag: 'AETHER // SPIRIT' },
    '蚀': { phase: '蚀', core: '#FDA4AF', primary: '#E11D48', deep: '#4C0519', shape: 'shard', enTag: 'ECLIPSE // CORROSION' },
    '无相': { phase: '无相', core: '#FFFFFF', primary: '#E2E8F0', deep: '#334155', shape: 'spark', enTag: 'NULL // ZERO' },
  };

  const PHASE_DECAL_KIND = {
    '炽': 'scorch',
    '霜': 'frost',
    '岚': 'shard',
    '岩': 'shard',
    '霆': 'circuit',
    '潮': 'frost',
    '灵': 'foil',
    '蚀': 'shard',
    '无相': 'foil',
  };

  const playStateMap = typeof WeakMap === 'function' ? new WeakMap() : null;
  const imgCache = typeof Map === 'function' ? new Map() : null;

  // 复用缓冲与静态虚线表（消除逐帧短命数组/对象分配）
  const INK_DARK_RGB = '9,11,16';
  const DASH_EMPTY = [];
  const DASH_WARP_DESKTOP = [6, 5];
  const DASH_WARP_COMPACT = [4.3, 3.6];
  const AMBUSH_PAL = { core: '#FFFFFF', primary: '#FF176B', deep: '#2D0718', shape: 'shard' };
  const _shardPalScratch = { core: '#FFFFFF', primary: '#E2E8F0', deep: '#334155', shape: 'crystal' };
  const _scratchIdx = [];
  const _scratchRects = [];
  const _scratchPullRects = [];
  const _seenIdx = Object.create(null);

  // ---------- 轻量数学与色彩工具 ----------
  function clamp(v, lo, hi) {
    return v < lo ? lo : (v > hi ? hi : v);
  }
  function clamp01(v) {
    return v <= 0 ? 0 : (v >= 1 ? 1 : v);
  }
  function lerp(a, b, t) {
    return a + (b - a) * t;
  }
  function seg(t, a, b) {
    if (b <= a) return t >= b ? 1 : 0;
    return clamp01((t - a) / (b - a));
  }
  function easeOutCubic(t) {
    t = clamp01(t);
    return 1 - Math.pow(1 - t, 3);
  }
  function easeInCubic(t) {
    t = clamp01(t);
    return t * t * t;
  }
  function easeOutExpo(t) {
    t = clamp01(t);
    return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t);
  }
  function easeInOutQuad(t) {
    t = clamp01(t);
    return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  }
  function hash01(seed) {
    const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
    return x - Math.floor(x);
  }

  function hexToRgba(hex, alpha) {
    const a = clamp01(alpha == null ? 1 : alpha);
    if (typeof hex !== 'string') return 'rgba(226,232,240,' + a.toFixed(3) + ')';
    const s = hex.trim();
    if (s.indexOf('rgb') === 0) return s;
    const h = s.charAt(0) === '#' ? s.slice(1) : s;
    const full = h.length === 3 ? (h[0] + h[0] + h[1] + h[1] + h[2] + h[2]) : h;
    const n = parseInt(full, 16);
    if (full.length !== 6 || isNaN(n)) return 'rgba(226,232,240,' + a.toFixed(3) + ')';
    return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a.toFixed(3) + ')';
  }

  function getPlayState(opts, t) {
    const key = opts && typeof opts === 'object' ? opts : null;
    let st = null;
    if (key && playStateMap) {
      st = playStateMap.get(key);
      if (!st) {
        st = { lastT: -1, fired: Object.create(null) };
        playStateMap.set(key, st);
      }
    } else if (key) {
      st = key.__mfxState || (key.__mfxState = { lastT: -1, fired: Object.create(null) });
    } else {
      st = { lastT: -1, fired: Object.create(null) };
    }
    if (t < st.lastT - 0.05) {
      st.fired = Object.create(null);
    }
    st.lastT = t;
    return st;
  }

  function once(st, id, fn) {
    if (!st || st.fired[id]) return;
    st.fired[id] = true;
    try { fn(); } catch (_) {}
  }

  function resolvePal(boardApi, opts) {
    const ph = (opts && opts.phase) || '无相';
    let pal = null;
    try {
      if (boardApi && typeof boardApi.palette === 'function') {
        pal = boardApi.palette(ph);
      }
    } catch (_) {}
    const fb = DEFAULT_PALETTES[ph] || DEFAULT_PALETTES['无相'];
    if (!pal || typeof pal !== 'object') return fb;
    return {
      phase: pal.phase || fb.phase,
      core: pal.core || fb.core,
      primary: pal.primary || fb.primary,
      deep: pal.deep || fb.deep,
      shape: pal.shape || fb.shape,
      enTag: pal.enTag || fb.enTag,
    };
  }

  function safeCellRect(boardApi, idx, fallbackX, fallbackY) {
    try {
      if (boardApi && typeof boardApi.getCellRect === 'function') {
        const r = boardApi.getCellRect(idx);
        if (r && Number.isFinite(r.cx) && Number.isFinite(r.cy)) return r;
      }
    } catch (_) {}
    const w = (boardApi && boardApi.w) || 640;
    const h = (boardApi && boardApi.h) || 180;
    const cw = Math.max(64, Math.min(110, w * 0.14));
    const ch = Math.max(58, Math.min(96, h * 0.62));
    const cx = Number.isFinite(fallbackX) ? fallbackX : w * 0.5;
    const cy = Number.isFinite(fallbackY) ? fallbackY : h * 0.5;
    return { idx: Number.isFinite(idx) ? idx : 0, cx, cy, x: cx - cw * 0.5, y: cy - ch * 0.5, w: cw, h: ch };
  }

  function collectTargetIndices(opts, fallbackIdx, outArr) {
    const out = outArr || _scratchIdx;
    for (let i = 0; i < out.length; i++) _seenIdx[out[i]] = false;
    out.length = 0;
    if (opts && Array.isArray(opts.toCells)) {
      for (let i = 0; i < opts.toCells.length; i++) {
        const n = Number(opts.toCells[i]);
        if (Number.isFinite(n) && !_seenIdx[n]) { _seenIdx[n] = true; out.push(n); }
      }
    }
    if (opts && opts.toCell != null) {
      const n = Number(opts.toCell);
      if (Number.isFinite(n) && !_seenIdx[n]) { _seenIdx[n] = true; out.push(n); }
    }
    if (!out.length) {
      const fb = fallbackIdx != null ? fallbackIdx : 4;
      _seenIdx[fb] = true; out.push(fb);
    }
    for (let i = 0; i < out.length; i++) _seenIdx[out[i]] = false;
    return out;
  }

  function fillTargetRects(boardApi, indices, outRects) {
    outRects.length = 0;
    for (let i = 0; i < indices.length; i++) outRects.push(safeCellRect(boardApi, indices[i]));
    return outRects;
  }

  function strokeCurrentWithInk(ctx, color, lineWidth, inkAlpha, lw) {
    const ia = clamp01(inkAlpha);
    if (ia > 0.01) {
      ctx.strokeStyle = 'rgba(' + INK_DARK_RGB + ',' + ia.toFixed(3) + ')';
      ctx.lineWidth = lineWidth + 1.8 * lw;
      ctx.stroke();
    }
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }

  function safeGlow(boardApi, ctx, x, y, r, color, alpha) {
    if (r <= 1 || alpha <= 0.01) return;
    if (boardApi && typeof boardApi.drawGlowStamp === 'function') {
      try {
        boardApi.drawGlowStamp(ctx, x, y, r, color, alpha);
        return;
      } catch (_) {}
    }
    const prev = ctx.globalAlpha;
    ctx.fillStyle = color;
    ctx.globalAlpha = prev * clamp01(alpha * 0.24);
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    ctx.globalAlpha = prev * clamp01(alpha * 0.46);
    ctx.beginPath(); ctx.arc(x, y, r * 0.56, 0, TAU); ctx.fill();
    ctx.globalAlpha = prev * clamp01(alpha * 0.82);
    ctx.beginPath(); ctx.arc(x, y, r * 0.26, 0, TAU); ctx.fill();
    ctx.globalAlpha = prev;
  }

  function safePulse(boardApi, idx, color, ms) {
    if (boardApi && typeof boardApi.pulseCell === 'function') {
      try { boardApi.pulseCell(idx, color, ms); } catch (_) {}
    }
  }

  function safeNudge(boardApi, target, dx, dy, ms) {
    if (boardApi && typeof boardApi.nudgeUnit === 'function') {
      try { boardApi.nudgeUnit(target, dx, dy, ms); } catch (_) {}
    }
  }

  function safeShake(boardApi, power, ms, dirX, dirY) {
    if (boardApi && typeof boardApi.shakeBoard === 'function') {
      try {
        if (dirX !== undefined || dirY !== undefined) {
          boardApi.shakeBoard(Math.min(6, power), ms, dirX, dirY);
        } else {
          boardApi.shakeBoard(Math.min(6, power), ms);
        }
      } catch (_) {}
    }
  }

  function safeHitstop(boardApi, ms, flashAlpha) {
    if (boardApi && typeof boardApi.hitstop === 'function' && ms > 0) {
      try { boardApi.hitstop(ms, flashAlpha || 0); } catch (_) {}
    }
  }

  function safeDecal(boardApi, idx, kind, turns, tint) {
    if (boardApi && typeof boardApi.setTileDecal === 'function') {
      try { boardApi.setTileDecal(idx, kind, turns, tint); } catch (_) {}
    }
  }

  function safeHitFrame(boardApi, opts) {
    const cb = opts && typeof opts.onImpact === 'function' ? opts.onImpact : null;
    if (boardApi && typeof boardApi.triggerHitFrame === 'function') {
      try { boardApi.triggerHitFrame(cb); return; } catch (_) {}
    }
    if (cb) {
      try { cb(); } catch (_) {}
    }
  }

  function loadPortrait(url) {
    if (!url || typeof url !== 'string') return null;
    const ImgCtor = (P && typeof P.Image === 'function') ? P.Image : (typeof Image === 'function' ? Image : null);
    if (!ImgCtor || !imgCache) return null;
    let src = url;
    if (src.charAt(0) === '/' && src.charAt(1) !== '/') {
      try {
        if (P && P.location && P.location.origin && P.location.origin !== 'null') {
          src = P.location.origin + src;
        }
      } catch (_) {}
    }
    let rec = imgCache.get(src);
    if (rec) return rec.ready ? rec.img : null;
    if (imgCache.size >= 24) {
      const firstKey = imgCache.keys().next().value;
      if (firstKey !== undefined) imgCache.delete(firstKey);
    }
    const img = new ImgCtor();
    rec = { img, ready: false, err: false };
    imgCache.set(src, rec);
    img.onload = () => { rec.ready = Boolean(img.naturalWidth > 0); };
    img.onerror = () => { rec.err = true; };
    img.src = src;
    return null;
  }

  // ---------- 基础无 save/restore 几何绘制原语 ----------
  function appendPolyPath(ctx, cx, cy, r, sides, rot, scaleY) {
    const sy = scaleY == null ? 1 : scaleY;
    for (let i = 0; i < sides; i++) {
      const a = rot + (i / sides) * TAU;
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r * sy;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }
  function drawPoly(ctx, cx, cy, r, sides, rot, scaleY) { ctx.beginPath(); appendPolyPath(ctx, cx, cy, r, sides, rot, scaleY); }

  function appendStarPath(ctx, cx, cy, rOut, rIn, points, rot) {
    const total = points * 2;
    for (let i = 0; i < total; i++) {
      const r = (i & 1) === 0 ? rOut : rIn;
      const a = rot + (i / total) * TAU;
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }
  function drawStar(ctx, cx, cy, rOut, rIn, points, rot) { ctx.beginPath(); appendStarPath(ctx, cx, cy, rOut, rIn, points, rot); }

  // 同色合批粒子碎屑 + 深墨外描边（2 次 beginPath，白天浅底清晰不洗白）
  function drawPhaseBurstShards(ctx, cx, cy, progress, maxR, count, pal, seed, lw) {
    const p = easeOutCubic(progress);
    const alpha = clamp01(1 - progress * 1.15);
    if (alpha <= 0.01) return;
    const shape = pal.shape;
    const isDiamond = shape === 'crystal' || shape === 'shard';
    const isStar = shape === 'star' || shape === 'spark';
    const isRound = shape === 'droplet' || shape === 'ember';
    const inkStroke = 'rgba(' + INK_DARK_RGB + ',' + (alpha * 0.55).toFixed(3) + ')';
    const inkW = 1.05 * lw;
    for (let pass = 0; pass < 2; pass++) {
      const wantCore = pass === 1;
      ctx.beginPath();
      let any = false;
      for (let i = 0; i < count; i++) {
        if ((i % 3 === 0) !== wantCore) continue;
        any = true;
        const a = (i / count) * TAU + hash01(seed + i * 3.1) * 0.45;
        const dist = maxR * (0.22 + 0.78 * p) * (0.65 + 0.5 * hash01(seed + i * 7.7));
        const x = cx + Math.cos(a) * dist;
        const y = cy + Math.sin(a) * dist * 0.72;
        const sz = (3 + 4.5 * hash01(seed + i * 11.3)) * (1 - progress * 0.45) * lw;
        const c = Math.cos(a), s = Math.sin(a);
        if (isDiamond) {
          ctx.moveTo(x + c * sz * 1.6, y + s * sz * 1.6);
          ctx.lineTo(x - s * sz * 0.55, y + c * sz * 0.55);
          ctx.lineTo(x - c * sz * 1.1, y - s * sz * 1.1);
          ctx.lineTo(x + s * sz * 0.55, y - c * sz * 0.55);
          ctx.closePath();
        } else if (isStar) {
          appendStarPath(ctx, x, y, sz * 1.35, sz * 0.45, 4, a);
        } else if (isRound) {
          const rad = sz * 0.65;
          ctx.moveTo(x + rad, y);
          ctx.arc(x, y, rad, 0, TAU);
        } else {
          ctx.moveTo(x + c * sz * 1.4, y + s * sz * 1.4);
          ctx.lineTo(x - s * sz * 0.7, y + c * sz * 0.7);
          ctx.lineTo(x - c * sz * 0.9, y - s * sz * 0.9);
          ctx.closePath();
        }
      }
      if (!any) continue;
      ctx.fillStyle = wantCore ? hexToRgba(pal.core, alpha) : hexToRgba(pal.primary, alpha * 0.92);
      ctx.fill();
      ctx.strokeStyle = inkStroke;
      ctx.lineWidth = inkW;
      ctx.stroke();
    }
  }

  function drawDiagonalCleave(ctx, x1, y1, x2, y2, width, pal, alpha) {
    if (alpha <= 0.01) return;
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    const mx = (x1 + x2) * 0.5;
    const my = (y1 + y2) * 0.5;
    const hw = width * 0.5;

    ctx.fillStyle = hexToRgba(pal.deep, alpha * 0.72);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(mx + nx * hw * 1.45, my + ny * hw * 1.45);
    ctx.lineTo(x2, y2);
    ctx.lineTo(mx - nx * hw * 1.45, my - ny * hw * 1.45);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = hexToRgba(pal.primary, alpha * 0.95);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(mx + nx * hw, my + ny * hw);
    ctx.lineTo(x2, y2);
    ctx.lineTo(mx - nx * hw, my - ny * hw);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = hexToRgba(pal.core, alpha);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(mx + nx * hw * 0.36, my + ny * hw * 0.36);
    ctx.lineTo(x2, y2);
    ctx.lineTo(mx - nx * hw * 0.36, my - ny * hw * 0.36);
    ctx.closePath();
    ctx.fill();
  }

  // =========================================================================
  // 1. elemental_sigil (680ms) — 元素法阵轰击（9 相位差异化落招 + 35ms 闪顿 + 残痕）
  // =========================================================================
  function recipeElementalSigil(ctx, boardApi, t, opts) {
    const st = getPlayState(opts, t);
    const pal = resolvePal(boardApi, opts);
    const lw = boardApi && boardApi.isCompact ? 0.72 : 1;
    const pMul = boardApi && boardApi.isCompact ? 0.55 : 1;
    const targets = collectTargetIndices(opts, 4, _scratchIdx);
    const rects = fillTargetRects(boardApi, targets, _scratchRects);
    const phase = pal.phase || '无相';

    // 1) 目标格脚下旋转多层几何法阵 (0..0.95，同色合批 + 深墨外衬)
    const sigilIn = easeOutCubic(seg(t, 0, 0.28));
    const sigilOut = 1 - easeInCubic(seg(t, 0.78, 1));
    const sigilAlpha = sigilIn * sigilOut;

    if (sigilAlpha > 0.01) {
      const rot = t * 4.2;
      for (let i = 0; i < rects.length; i++) {
        const rc = rects[i];
        const rx = Math.min(rc.w, rc.h) * (0.42 + 0.08 * sigilIn);
        const footY = rc.y + rc.h * 0.74;

        safeGlow(boardApi, ctx, rc.cx, footY, rx * 1.35, pal.primary, sigilAlpha * 0.42);
        ctx.beginPath();
        ctx.ellipse(rc.cx, footY, rx, rx * 0.42, 0, 0, TAU);
        appendPolyPath(ctx, rc.cx, footY, rx * 0.92, 3, rot, 0.42);
        appendPolyPath(ctx, rc.cx, footY, rx * 0.92, 3, -rot + Math.PI / 3, 0.42);
        strokeCurrentWithInk(ctx, hexToRgba(pal.primary, sigilAlpha * 0.9), 2 * lw, sigilAlpha * 0.52, lw);

        ctx.beginPath();
        ctx.ellipse(rc.cx, footY, rx * 0.72, rx * 0.3, 0, 0, TAU);
        strokeCurrentWithInk(ctx, hexToRgba(pal.core, sigilAlpha * 0.9), 1.3 * lw, sigilAlpha * 0.48, lw);
      }
    }

    // 2) 9 大相位差异化轰击 (0.28..0.76)
    const strikeP = seg(t, 0.28, 0.74);
    if (strikeP > 0 && strikeP < 1) {
      const fall = easeOutExpo(seg(strikeP, 0, 0.42));
      const fade = 1 - easeInCubic(seg(strikeP, 0.56, 1));
      const alpha = fade;

      for (let i = 0; i < rects.length; i++) {
        const rc = rects[i];
        const topY = Math.max(0, rc.y - rc.h * 1.15);
        const footY = rc.y + rc.h * 0.72;
        const bw = rc.w * 0.34;

        if (phase === '炽') {
          // 火柱直冲 + 共享 128x2 预烘软光带（废除硬边 fillRect）
          const pillarH = (footY - topY) * fall;
          const colY = footY - pillarH;
          safeGlow(boardApi, ctx, rc.cx, rc.cy, rc.w * 0.95, pal.primary, alpha * 0.55);
          if (boardApi && typeof boardApi.drawSoftPillar === 'function') {
            boardApi.drawSoftPillar(ctx, rc.cx, colY, rc.cx, footY, bw * 1.8, pal.primary, alpha);
          } else {
            ctx.save(); ctx.lineCap = 'round';
            ctx.strokeStyle = hexToRgba(pal.primary, alpha * 0.65); ctx.lineWidth = bw * 1.2;
            ctx.beginPath(); ctx.moveTo(rc.cx, colY); ctx.lineTo(rc.cx, footY); ctx.stroke();
            ctx.strokeStyle = hexToRgba(pal.core, alpha * 0.9); ctx.lineWidth = bw * 0.42;
            ctx.beginPath(); ctx.moveTo(rc.cx, colY); ctx.lineTo(rc.cx, footY); ctx.stroke();
            ctx.restore();
          }
        } else if (phase === '霜') {
          ctx.beginPath();
          for (let k = -1; k <= 1; k++) {
            const ox = rc.cx + k * rc.w * 0.24;
            const sy = lerp(topY - Math.abs(k) * 18, footY, fall);
            const len = rc.h * (0.62 - Math.abs(k) * 0.1);
            ctx.moveTo(ox, sy); ctx.lineTo(ox - 8 * lw, sy - len * 0.68);
            ctx.lineTo(ox, sy - len); ctx.lineTo(ox + 8 * lw, sy - len * 0.68); ctx.closePath();
          }
          ctx.fillStyle = hexToRgba(pal.primary, alpha * 0.92); ctx.fill();
          strokeCurrentWithInk(ctx, hexToRgba(pal.core, alpha), 1.4 * lw, alpha * 0.56, lw);
        } else if (phase === '霆') {
          const segs = 7;
          ctx.beginPath(); ctx.moveTo(rc.cx, topY);
          for (let s = 1; s < segs; s++) {
            const jx = (hash01(s * 19.3 + i * 7 + Math.floor(t * 24)) - 0.5) * rc.w * 0.55;
            ctx.lineTo(rc.cx + jx, lerp(topY, footY, (s / segs) * fall));
          }
          ctx.lineTo(rc.cx, lerp(topY, footY, fall));
          strokeCurrentWithInk(ctx, hexToRgba(pal.primary, alpha * 0.95), 5 * lw, alpha * 0.55, lw);
          ctx.strokeStyle = hexToRgba(pal.core, alpha); ctx.lineWidth = 2 * lw; ctx.stroke();
        } else if (phase === '岚') {
          const r = rc.w * 0.52 * fall;
          drawDiagonalCleave(ctx, rc.cx - r, rc.cy - r * 0.55, rc.cx + r, rc.cy + r * 0.55, 13 * lw, pal, alpha);
          drawDiagonalCleave(ctx, rc.cx + r, rc.cy - r * 0.55, rc.cx - r, rc.cy + r * 0.55, 11 * lw, pal, alpha * 0.88);
          ctx.beginPath(); ctx.ellipse(rc.cx, rc.cy, r * 1.05, r * 0.42, t * 5, 0, Math.PI * 1.4);
          strokeCurrentWithInk(ctx, hexToRgba(pal.core, alpha * 0.85), 1.6 * lw, alpha * 0.48, lw);
        } else if (phase === '岩') {
          ctx.beginPath();
          for (let k = -1; k <= 1; k++) {
            const bx = rc.cx + k * rc.w * 0.22;
            const sh = rc.h * (0.82 - Math.abs(k) * 0.16) * fall;
            ctx.moveTo(bx - 11 * lw, footY); ctx.lineTo(bx + k * 6, footY - sh); ctx.lineTo(bx + 11 * lw, footY); ctx.closePath();
          }
          ctx.fillStyle = hexToRgba(pal.deep, alpha * 0.94); ctx.fill();
          ctx.strokeStyle = hexToRgba(pal.primary, alpha); ctx.lineWidth = 1.9 * lw; ctx.stroke();
          ctx.beginPath(); ctx.ellipse(rc.cx, footY, rc.w * 0.46 * fall, rc.h * 0.16 * fall, 0, 0, TAU);
          strokeCurrentWithInk(ctx, hexToRgba(pal.core, alpha * 0.85), 1.8 * lw, alpha * 0.5, lw);
        } else if (phase === '潮') {
          const jetH = (footY - topY) * 0.92 * fall;
          const jetY = footY - jetH;
          safeGlow(boardApi, ctx, rc.cx, rc.cy, rc.w * 0.85, pal.primary, alpha * 0.45);
          if (boardApi && typeof boardApi.drawSoftPillar === 'function') {
            boardApi.drawSoftPillar(ctx, rc.cx, jetY, rc.cx, footY, bw * 1.36, pal.primary, alpha * 0.94);
          } else {
            ctx.save(); ctx.lineCap = 'round';
            ctx.strokeStyle = hexToRgba(pal.primary, alpha * 0.65); ctx.lineWidth = bw * 1.1;
            ctx.beginPath(); ctx.moveTo(rc.cx, jetY); ctx.lineTo(rc.cx, footY); ctx.stroke();
            ctx.strokeStyle = hexToRgba(pal.core, alpha * 0.92); ctx.lineWidth = bw * 0.38;
            ctx.beginPath(); ctx.moveTo(rc.cx, jetY); ctx.lineTo(rc.cx, footY); ctx.stroke();
            ctx.restore();
          }
          ctx.beginPath();
          for (let s = -1; s <= 1; s += 2) {
            const ax = rc.cx + s * bw * 0.95, ay = footY - jetH * 0.35, ar = bw * 0.85 * fall;
            const a0 = s < 0 ? -Math.PI * 0.9 : -Math.PI * 0.1, a1 = s < 0 ? -Math.PI * 0.1 : Math.PI * 0.9;
            ctx.moveTo(ax + Math.cos(a0) * ar, ay + Math.sin(a0) * ar);
            ctx.arc(ax, ay, ar, a0, a1, s < 0);
          }
          strokeCurrentWithInk(ctx, hexToRgba(pal.core, alpha * 0.94), 2.2 * lw, alpha * 0.52, lw);
        } else if (phase === '灵') {
          for (let k = -1; k <= 1; k++) {
            const ox = rc.cx + k * rc.w * 0.24;
            const sy = lerp(topY - Math.abs(k) * 16, footY - Math.abs(k) * 8, fall);
            drawDiagonalCleave(ctx, ox + rc.w * 0.28, sy - rc.h * 0.78, ox, sy, (k === 0 ? 13 : 8) * lw, pal, alpha * (k === 0 ? 1 : 0.82));
          }
          drawStar(ctx, rc.cx, lerp(topY, footY, fall), rc.w * 0.42 * alpha, rc.w * 0.14 * alpha, 8, t * 4);
          ctx.fillStyle = hexToRgba(pal.core, alpha * 0.96); ctx.fill();
          ctx.strokeStyle = 'rgba(' + INK_DARK_RGB + ',' + (alpha * 0.6).toFixed(3) + ')'; ctx.lineWidth = 1.5 * lw; ctx.stroke();
        } else if (phase === '蚀') {
          const rTop = rc.y - rc.h * 0.25, rBot = footY + 4, midY = lerp(rTop, rBot, fall);
          ctx.fillStyle = hexToRgba('#090B10', alpha * 0.92);
          ctx.beginPath(); ctx.moveTo(rc.cx, rTop);
          ctx.lineTo(rc.cx + 12 * lw, lerp(rTop, midY, 0.35)); ctx.lineTo(rc.cx - 8 * lw, lerp(rTop, midY, 0.68));
          ctx.lineTo(rc.cx + 6 * lw, midY); ctx.lineTo(rc.cx - 12 * lw, lerp(rTop, midY, 0.52)); ctx.closePath();
          ctx.fill(); ctx.strokeStyle = hexToRgba(pal.primary, alpha); ctx.lineWidth = 2.4 * lw; ctx.stroke();
          ctx.beginPath(); ctx.moveTo(rc.cx + 4, rTop + 4); ctx.lineTo(rc.cx - 6, midY - 4);
          strokeCurrentWithInk(ctx, hexToRgba('#00F5D4', alpha * 0.85), 1.3 * lw, alpha * 0.45, lw);
        } else {
          const tipY = lerp(topY, footY, fall);
          ctx.beginPath(); ctx.moveTo(rc.cx, tipY); ctx.lineTo(rc.cx - 9 * lw, tipY - rc.h * 0.42);
          ctx.lineTo(rc.cx, topY); ctx.lineTo(rc.cx + 9 * lw, tipY - rc.h * 0.42); ctx.closePath();
          ctx.fillStyle = hexToRgba(pal.primary, alpha * 0.9); ctx.fill();
          ctx.strokeStyle = 'rgba(' + INK_DARK_RGB + ',' + (alpha * 0.64).toFixed(3) + ')'; ctx.lineWidth = 1.6 * lw; ctx.stroke();
          if (boardApi && typeof boardApi.drawSoftPillar === 'function') {
            boardApi.drawSoftPillar(ctx, rc.cx, topY, rc.cx, tipY, Math.max(4, 6 * lw), pal.core, alpha);
          } else {
            ctx.beginPath(); ctx.moveTo(rc.cx, topY); ctx.lineTo(rc.cx, tipY);
            ctx.strokeStyle = hexToRgba('#FFFFFF', alpha); ctx.lineWidth = 3.2 * lw; ctx.stroke();
          }
          drawStar(ctx, rc.cx, tipY, rc.w * 0.36 * alpha, rc.w * 0.08 * alpha, 4, 0);
          ctx.fillStyle = hexToRgba('#FFFFFF', alpha); ctx.fill();
          ctx.strokeStyle = 'rgba(' + INK_DARK_RGB + ',' + (alpha * 0.62).toFixed(3) + ')'; ctx.lineWidth = 1.4 * lw; ctx.stroke();
        }
      }
    }

    // 3) 爆点单帧三同步 + 35ms 闪白顿帧感 + 粒子/残痕 (t >= 0.42)
    if (t >= 0.42) {
      once(st, 'impact', () => {
        safeHitFrame(boardApi, opts);
        safeShake(boardApi, 3.6, 170);
        const decalKind = PHASE_DECAL_KIND[phase] || 'scorch';
        for (let i = 0; i < rects.length; i++) {
          safePulse(boardApi, rects[i].idx, pal.primary, 240);
          safeNudge(boardApi, rects[i].idx, 0, 5, 160);
          safeDecal(boardApi, rects[i].idx, decalKind, 2, pal.primary);
        }
        if (opts && opts.targetUnitId) safeNudge(boardApi, opts.targetUnitId, 0, 6, 170);
      });

      const burstP = seg(t, 0.42, 0.96);
      const flashA = t < 0.47 ? (1 - seg(t, 0.42, 0.47)) * 0.72 : 0;
      const cnt = Math.max(8, Math.round(16 * pMul));
      for (let i = 0; i < rects.length; i++) {
        const rc = rects[i];
        if (flashA > 0.01) {
          ctx.fillStyle = hexToRgba(pal.core, flashA);
          ctx.fillRect(rc.x, rc.y, rc.w, rc.h);
        }
        drawPhaseBurstShards(ctx, rc.cx, rc.cy, burstP, rc.w * 0.78, cnt, pal, 101 + i * 17, lw);
      }
    }
  }
  recipeElementalSigil.defaultDuration = 680;

  // =========================================================================
  // 2. harmony_buff (450ms) — 护盾(shield) / 治愈(heal) / 音律(music)
  // =========================================================================
  function recipeHarmonyBuff(ctx, boardApi, t, opts) {
    const st = getPlayState(opts, t);
    const pal = resolvePal(boardApi, opts);
    const lw = boardApi && boardApi.isCompact ? 0.72 : 1;
    const pMul = boardApi && boardApi.isCompact ? 0.55 : 1;
    const sub = String((opts && opts.subKind) || 'music').toLowerCase();
    const targets = collectTargetIndices(opts, opts && opts.fromCell != null ? opts.fromCell : 1, _scratchIdx);
    const rects = fillTargetRects(boardApi, targets, _scratchRects);

    const envIn = easeOutCubic(seg(t, 0, 0.25));
    const envOut = 1 - easeInCubic(seg(t, 0.72, 1));
    const alpha = envIn * envOut;

    if (t >= 0.35) {
      once(st, 'impact', () => {
        safeHitFrame(boardApi, opts);
        for (let i = 0; i < rects.length; i++) {
          safePulse(boardApi, rects[i].idx, pal.primary, 220);
        }
      });
    }

    for (let i = 0; i < rects.length; i++) {
      const rc = rects[i];
      const footY = rc.y + rc.h * 0.76;
      const rx = rc.w * 0.42;

      // 脚底升腾双层光环（深墨外衬）
      safeGlow(boardApi, ctx, rc.cx, rc.cy, rc.w * 0.72, pal.primary, alpha * 0.38);
      for (let rIdx = 0; rIdx < 2; rIdx++) {
        const lift = ((t * 1.2 + rIdx * 0.45) % 1);
        const ry = lerp(footY, rc.y + rc.h * 0.14, easeOutCubic(lift));
        const ra = alpha * (1 - lift);
        if (ra <= 0.01) continue;
        ctx.beginPath(); ctx.ellipse(rc.cx, ry, rx * (0.82 + 0.18 * lift), rx * 0.32, 0, 0, TAU);
        strokeCurrentWithInk(ctx, hexToRgba(rIdx === 0 ? pal.primary : pal.core, ra * 0.92), (2 - rIdx * 0.5) * lw, ra * 0.5, lw);
      }

      if (sub === 'shield') {
        const hexR = Math.min(rc.w, rc.h) * (0.32 + 0.12 * easeOutExpo(seg(t, 0.08, 0.48)));
        ctx.fillStyle = hexToRgba(pal.primary, alpha * 0.24);
        drawPoly(ctx, rc.cx, rc.cy, hexR, 6, Math.PI / 6, 1); ctx.fill();
        strokeCurrentWithInk(ctx, hexToRgba(pal.core, alpha * 0.96), 2.2 * lw, alpha * 0.56, lw);
        drawPoly(ctx, rc.cx, rc.cy, hexR * 0.72, 6, Math.PI / 6 + t * 0.8, 1);
        strokeCurrentWithInk(ctx, hexToRgba(pal.primary, alpha * 0.82), 1.3 * lw, alpha * 0.45, lw);
      } else if (sub === 'heal') {
        const n = Math.max(5, Math.round(9 * pMul));
        for (let pass = 0; pass < 2; pass++) {
          ctx.beginPath(); let any = false;
          for (let k = pass; k < n; k += 2) {
            const p = clamp01(t * 1.35 - k * 0.06);
            if (p <= 0 || p >= 1) continue;
            any = true;
            const ox = rc.cx + (hash01(k * 9.1 + i) - 0.5) * rc.w * 0.68;
            const oy = lerp(footY, rc.y + rc.h * 0.08, easeOutCubic(p));
            const sz = (4.5 + 3 * hash01(k * 3.7)) * lw * (1 - p * 0.28);
            ctx.moveTo(ox - sz, oy); ctx.lineTo(ox + sz, oy);
            ctx.moveTo(ox, oy - sz); ctx.lineTo(ox, oy + sz);
          }
          if (any) strokeCurrentWithInk(ctx, hexToRgba(pass === 0 ? pal.core : pal.primary, alpha * 0.92), 2 * lw, alpha * 0.52, lw);
        }
      } else {
        const sweep = easeOutCubic(seg(t, 0.05, 0.85));
        ctx.beginPath();
        for (let line = -2; line <= 2; line++) {
          const baseY = rc.cy + line * 4.5 * lw;
          for (let sx = 0; sx <= 8; sx++) {
            const f = sx / 8, px = lerp(rc.x + 4, rc.x + rc.w - 4, f * sweep);
            const py = baseY + Math.sin(f * Math.PI * 2 + t * 8 + line * 0.3) * 4 * lw;
            if (sx === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
          }
        }
        strokeCurrentWithInk(ctx, hexToRgba(pal.primary, alpha * 0.85), 1.2 * lw, alpha * 0.42, lw);
        const notes = Math.max(3, Math.round(5 * pMul));
        ctx.beginPath(); let anyN = false;
        for (let k = 0; k < notes; k++) {
          const np = clamp01(t * 1.25 - k * 0.1);
          if (np <= 0 || np >= 1) continue;
          anyN = true;
          const nx = rc.cx + Math.cos(k * 1.8 + t * 3) * rc.w * 0.3;
          const ny = lerp(footY - 6, rc.y + 8, easeOutCubic(np));
          ctx.moveTo(nx + 3.8 * lw, ny); ctx.ellipse(nx, ny, 3.8 * lw, 2.7 * lw, -0.35, 0, TAU);
        }
        if (anyN) {
          ctx.fillStyle = hexToRgba(pal.core, alpha * 0.92); ctx.fill();
          ctx.strokeStyle = 'rgba(' + INK_DARK_RGB + ',' + (alpha * 0.6).toFixed(3) + ')'; ctx.lineWidth = 1.15 * lw; ctx.stroke();
          ctx.beginPath();
          for (let k = 0; k < notes; k++) {
            const np = clamp01(t * 1.25 - k * 0.1);
            if (np <= 0 || np >= 1) continue;
            const nx = rc.cx + Math.cos(k * 1.8 + t * 3) * rc.w * 0.3;
            const ny = lerp(footY - 6, rc.y + 8, easeOutCubic(np));
            ctx.moveTo(nx + 3.2 * lw, ny); ctx.lineTo(nx + 3.2 * lw, ny - 11 * lw); ctx.lineTo(nx + 8 * lw, ny - 8.5 * lw);
          }
          strokeCurrentWithInk(ctx, hexToRgba(pal.primary, alpha * 0.92), 1.6 * lw, alpha * 0.5, lw);
        }
      }
    }
  }
  recipeHarmonyBuff.defaultDuration = 450;

  // =========================================================================
  // 3. gravity_vortex (650ms) — 引力黑洞多格聚怪吸拉
  // =========================================================================
  function recipeGravityVortex(ctx, boardApi, t, opts) {
    const st = getPlayState(opts, t);
    const pal = resolvePal(boardApi, opts);
    const lw = boardApi && boardApi.isCompact ? 0.72 : 1;
    const pMul = boardApi && boardApi.isCompact ? 0.55 : 1;
    const targets = collectTargetIndices(opts, 4, _scratchIdx);
    const centerIdx = targets[0];
    const center = safeCellRect(boardApi, centerIdx);
    _scratchPullRects.length = 0;
    if (targets.length > 1) {
      for (let i = 1; i < targets.length; i++) _scratchPullRects.push(safeCellRect(boardApi, targets[i]));
    } else {
      _scratchPullRects.push(safeCellRect(boardApi, centerIdx - 1), safeCellRect(boardApi, centerIdx + 1));
    }
    const pullRects = _scratchPullRects;

    const openP = easeOutCubic(seg(t, 0, 0.25));
    const pullP = seg(t, 0.12, 0.66);
    const collapseP = seg(t, 0.66, 1);

    // 邻格向心流线 + 单位吸拉位移
    if (pullP > 0 && pullP < 1) {
      once(st, 'pullNudge', () => {
        for (let i = 0; i < pullRects.length; i++) {
          const pr = pullRects[i];
          const dx = clamp((center.cx - pr.cx) * 0.26, -24, 24);
          const dy = clamp((center.cy - pr.cy) * 0.26, -16, 16);
          safeNudge(boardApi, pr.idx, dx, dy, 280);
          safePulse(boardApi, pr.idx, pal.primary, 240);
        }
      });

      const streamAlpha = Math.sin(pullP * Math.PI) * 0.92;
      ctx.beginPath();
      for (let i = 0; i < pullRects.length; i++) {
        const pr = pullRects[i], cxM = (pr.cx + center.cx) * 0.5, cyM = (pr.cy + center.cy) * 0.5;
        ctx.moveTo(pr.cx, pr.cy - 10); ctx.quadraticCurveTo(cxM, cyM - 24 * lw, center.cx, center.cy);
        ctx.moveTo(pr.cx, pr.cy + 10); ctx.quadraticCurveTo(cxM, cyM + 24 * lw, center.cx, center.cy);
      }
      strokeCurrentWithInk(ctx, hexToRgba(pal.primary, streamAlpha * 0.72), 1.4 * lw, streamAlpha * 0.42, lw);
      ctx.beginPath();
      for (let i = 0; i < pullRects.length; i++) {
        const pr = pullRects[i];
        ctx.moveTo(pr.cx, pr.cy); ctx.quadraticCurveTo((pr.cx + center.cx) * 0.5, (pr.cy + center.cy) * 0.5, center.cx, center.cy);
      }
      strokeCurrentWithInk(ctx, hexToRgba(pal.core, streamAlpha * 0.94), 2.2 * lw, streamAlpha * 0.52, lw);
    }

    // 中心黑洞吸积盘与扭曲环
    const coreScale = collapseP > 0 ? Math.max(0.05, 1 - easeInCubic(seg(collapseP, 0, 0.55))) : openP;
    const baseR = Math.min(center.w, center.h) * 0.48 * coreScale;
    if (baseR > 1.5) {
      safeGlow(boardApi, ctx, center.cx, center.cy, baseR * 2.15, pal.primary, 0.54 * coreScale);
      for (let ring = 0; ring < 3; ring++) {
        const rr = baseR * (1.32 - ring * 0.22);
        const tilt = ring * 0.45 + t * (ring % 2 === 0 ? 5.2 : -4.4);
        // 深色外衬保证浅色/暗色战盘吸积流线均高对比不糊
        ctx.strokeStyle = hexToRgba('#07080D', 0.55 * coreScale);
        ctx.lineWidth = (3.8 - ring * 0.6) * lw;
        ctx.beginPath();
        ctx.ellipse(center.cx, center.cy, rr, rr * 0.42, tilt, 0, TAU);
        ctx.stroke();
        ctx.strokeStyle = hexToRgba(ring === 0 ? pal.primary : pal.core, 0.94 * coreScale);
        ctx.lineWidth = (2.2 - ring * 0.45) * lw;
        ctx.beginPath();
        ctx.ellipse(center.cx, center.cy, rr, rr * 0.42, tilt, 0, TAU);
        ctx.stroke();
      }
      // 事件视界黑核 + 双层光子锐边
      ctx.fillStyle = '#05060A';
      ctx.beginPath();
      ctx.arc(center.cx, center.cy, baseR * 0.58, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = hexToRgba(pal.primary, 0.92 * coreScale);
      ctx.lineWidth = 2.6 * lw;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(center.cx, center.cy, baseR * 0.52, 0, TAU);
      ctx.strokeStyle = hexToRgba('#FFFFFF', 0.96 * coreScale);
      ctx.lineWidth = 1.3 * lw;
      ctx.stroke();

      const pCount = Math.max(6, Math.round(14 * pMul));
      const pSz = 3 * lw, halfSz = pSz * 0.5;
      for (let pass = 0; pass < 2; pass++) {
        ctx.beginPath();
        for (let i = pass; i < pCount; i += 2) {
          const sp = (t * 2.2 + i / pCount) % 1, rad = baseR * 2.2 * (1 - sp), ang = i * 1.7 + sp * 5.2;
          ctx.rect(center.cx + Math.cos(ang) * rad - halfSz, center.cy + Math.sin(ang) * rad * 0.58 - halfSz, pSz, pSz);
        }
        ctx.fillStyle = hexToRgba(pass === 0 ? pal.core : pal.primary, 0.88 * coreScale); ctx.fill();
        ctx.strokeStyle = 'rgba(' + INK_DARK_RGB + ',' + (0.55 * coreScale).toFixed(3) + ')'; ctx.lineWidth = 0.9 * lw; ctx.stroke();
      }
    }
    if (t >= 0.66) {
      once(st, 'impact', () => {
        safeHitFrame(boardApi, opts); safeShake(boardApi, 4.2, 190);
        safePulse(boardApi, centerIdx, pal.primary, 260); safeDecal(boardApi, centerIdx, 'scorch', 2, pal.deep);
      });
      const shock = easeOutCubic(collapseP), sa = 1 - collapseP;
      ctx.beginPath(); ctx.arc(center.cx, center.cy, center.w * 0.85 * shock, 0, TAU);
      strokeCurrentWithInk(ctx, hexToRgba(pal.core, sa * 0.96), 3 * lw * Math.max(0.35, sa), sa * 0.56, lw);
      drawPhaseBurstShards(ctx, center.cx, center.cy, collapseP, center.w * 0.72, Math.max(6, Math.round(12 * pMul)), pal, 303, lw);
    }
  }
  recipeGravityVortex.defaultDuration = 650;

  // =========================================================================
  // 4. spatial_warp (460ms) — 双格空间裂缝瞬移/传送门跃迁
  // =========================================================================
  function recipeSpatialWarp(ctx, boardApi, t, opts) {
    const st = getPlayState(opts, t);
    const pal = resolvePal(boardApi, opts);
    const lw = boardApi && boardApi.isCompact ? 0.72 : 1;
    const fromIdx = opts && opts.fromCell != null ? Number(opts.fromCell) : 1;
    const toIdx = collectTargetIndices(opts, 4)[0];
    const rA = safeCellRect(boardApi, fromIdx);
    const rB = safeCellRect(boardApi, toIdx);

    const openA = Math.sin(clamp01(seg(t, 0, 0.72)) * Math.PI);
    const openB = Math.sin(clamp01(seg(t, 0.22, 1)) * Math.PI);

    once(st, 'depart', () => {
      safePulse(boardApi, fromIdx, pal.primary, 200);
      if (opts && opts.unitId) safeNudge(boardApi, opts.unitId, 0, -6, 150);
    });

    if (t >= 0.5) {
      once(st, 'arrive', () => {
        safeHitFrame(boardApi, opts);
        safePulse(boardApi, toIdx, pal.core, 240);
        safeDecal(boardApi, toIdx, 'circuit', 1, pal.primary);
      });
    }

    const drawRift = (rc, open) => {
      if (open <= 0.02) return;
      const rw = rc.w * 0.28 * open;
      const rh = rc.h * 0.56 * open;
      safeGlow(boardApi, ctx, rc.cx, rc.cy, Math.max(rw, rh) * 1.4, pal.primary, open * 0.45);
      ctx.fillStyle = '#070910';
      ctx.beginPath();
      ctx.moveTo(rc.cx, rc.cy - rh);
      ctx.lineTo(rc.cx + rw, rc.cy);
      ctx.lineTo(rc.cx, rc.cy + rh);
      ctx.lineTo(rc.cx - rw, rc.cy);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = hexToRgba(pal.primary, open * 0.95);
      ctx.lineWidth = 2.4 * lw;
      ctx.stroke();
      ctx.strokeStyle = hexToRgba(pal.core, open);
      ctx.lineWidth = 1.2 * lw;
      ctx.beginPath();
      ctx.moveTo(rc.cx, rc.cy - rh * 0.78);
      ctx.lineTo(rc.cx, rc.cy + rh * 0.78);
      ctx.stroke();
    };

    drawRift(rA, openA);
    drawRift(rB, openB);

    // 跃迁残影弧线 (0.18..0.72)
    const hopP = seg(t, 0.18, 0.72);
    if (hopP > 0 && hopP < 1) {
      const midX = (rA.cx + rB.cx) * 0.5;
      const midY = Math.min(rA.cy, rB.cy) - Math.max(24, Math.abs(rB.cx - rA.cx) * 0.16);
      const arcA = (1 - hopP) * 0.82;
      ctx.setLineDash(boardApi && boardApi.isCompact ? DASH_WARP_COMPACT : DASH_WARP_DESKTOP);
      ctx.beginPath(); ctx.moveTo(rA.cx, rA.cy); ctx.quadraticCurveTo(midX, midY, rB.cx, rB.cy);
      strokeCurrentWithInk(ctx, hexToRgba(pal.primary, arcA), 1.6 * lw, arcA * 0.45, lw);
      ctx.setLineDash(DASH_EMPTY);
      for (let g = 0; g < 3; g++) {
        const gp = clamp01(hopP - g * 0.08), inv = 1 - gp;
        const gx = inv * inv * rA.cx + 2 * inv * gp * midX + gp * gp * rB.cx;
        const gy = inv * inv * rA.cy + 2 * inv * gp * midY + gp * gp * rB.cy;
        const ga = (1 - g * 0.28) * Math.sin(hopP * Math.PI);
        ctx.fillStyle = hexToRgba(g === 0 ? pal.core : pal.primary, ga * 0.9);
        drawPoly(ctx, gx, gy, (9 - g * 2) * lw, 4, Math.PI / 4, 1.35); ctx.fill();
        ctx.strokeStyle = 'rgba(' + INK_DARK_RGB + ',' + (ga * 0.58).toFixed(3) + ')'; ctx.lineWidth = 1.2 * lw; ctx.stroke();
      }
    }
  }
  recipeSpatialWarp.defaultDuration = 460;

  // =========================================================================
  // 5. summon_deploy (550ms) — 召唤阵/分身光柱降临入格
  // =========================================================================
  function recipeSummonDeploy(ctx, boardApi, t, opts) {
    const st = getPlayState(opts, t);
    const pal = resolvePal(boardApi, opts);
    const lw = boardApi && boardApi.isCompact ? 0.72 : 1;
    const pMul = boardApi && boardApi.isCompact ? 0.55 : 1;
    const targets = collectTargetIndices(opts, 2, _scratchIdx);
    const rects = fillTargetRects(boardApi, targets, _scratchRects);

    const ringP = easeOutCubic(seg(t, 0, 0.36));
    const pillarP = seg(t, 0.24, 0.74);
    const landP = seg(t, 0.5, 1);

    if (t >= 0.5) {
      once(st, 'impact', () => {
        safeHitFrame(boardApi, opts);
        safeShake(boardApi, 2.8, 140);
        for (let i = 0; i < rects.length; i++) {
          safePulse(boardApi, rects[i].idx, pal.core, 240);
          safeNudge(boardApi, rects[i].idx, 0, 4, 150);
          safeDecal(boardApi, rects[i].idx, 'foil', 2, pal.primary);
        }
      });
    }

    for (let i = 0; i < rects.length; i++) {
      const rc = rects[i];
      const footY = rc.y + rc.h * 0.76;
      const rx = rc.w * 0.44 * ringP;
      const fade = 1 - easeInCubic(seg(t, 0.78, 1));

      if (fade > 0.01) {
        safeGlow(boardApi, ctx, rc.cx, footY, rx * 1.4, pal.primary, fade * 0.42);
        ctx.beginPath(); ctx.ellipse(rc.cx, footY, rx, rx * 0.38, 0, 0, TAU);
        strokeCurrentWithInk(ctx, hexToRgba(pal.primary, fade * 0.92), 2 * lw, fade * 0.52, lw);
        drawPoly(ctx, rc.cx, footY, rx * 0.85, 4, t * 4.5, 0.38);
        strokeCurrentWithInk(ctx, hexToRgba(pal.core, fade * 0.9), 1.4 * lw, fade * 0.5, lw);
      }
      if (pillarP > 0 && pillarP < 1) {
        const pa = Math.sin(pillarP * Math.PI), bw = rc.w * 0.42 * (0.4 + 0.6 * pa), topY = Math.max(0, rc.y - rc.h * 0.95);
        if (boardApi && typeof boardApi.drawSoftPillar === 'function') {
          boardApi.drawSoftPillar(ctx, rc.cx, topY, rc.cx, footY, bw * 1.24, pal.primary, pa * 0.92);
        } else {
          ctx.save(); ctx.lineCap = 'round';
          ctx.strokeStyle = hexToRgba(pal.primary, pa * 0.56); ctx.lineWidth = bw;
          ctx.beginPath(); ctx.moveTo(rc.cx, topY); ctx.lineTo(rc.cx, footY); ctx.stroke();
          ctx.strokeStyle = hexToRgba(pal.core, pa * 0.88); ctx.lineWidth = bw * 0.34;
          ctx.beginPath(); ctx.moveTo(rc.cx, topY); ctx.lineTo(rc.cx, footY); ctx.stroke();
          ctx.restore();
        }
      }
      if (landP > 0) {
        const la = 1 - landP;
        ctx.beginPath(); ctx.ellipse(rc.cx, footY, rc.w * (0.25 + 0.55 * easeOutCubic(landP)), rc.h * 0.22 * (0.5 + landP), 0, 0, TAU);
        strokeCurrentWithInk(ctx, hexToRgba(pal.core, la * 0.92), 2.2 * lw, la * 0.52, lw);
        drawPhaseBurstShards(ctx, rc.cx, rc.cy, landP, rc.w * 0.65, Math.max(6, Math.round(10 * pMul)), pal, 505 + i * 13, lw);
      }
    }
  }
  recipeSummonDeploy.defaultDuration = 550;

  // =========================================================================
  // 6. chain_grapple (520ms) — 跨格锁链钩爪咬合顿帧反向拖拽
  // =========================================================================
  function recipeChainGrapple(ctx, boardApi, t, opts) {
    const st = getPlayState(opts, t);
    const pal = resolvePal(boardApi, opts);
    const lw = boardApi && boardApi.isCompact ? 0.72 : 1;
    const pMul = boardApi && boardApi.isCompact ? 0.55 : 1;
    const fromIdx = opts && opts.fromCell != null ? Number(opts.fromCell) : 1;
    const toIdx = collectTargetIndices(opts, 5, _scratchIdx)[0];
    const rA = safeCellRect(boardApi, fromIdx);
    const rB = safeCellRect(boardApi, toIdx);

    const shootP = easeOutExpo(seg(t, 0, 0.34));
    const tautP = seg(t, 0.34, 0.54);
    const pullP = easeInOutQuad(seg(t, 0.54, 0.96));
    const fade = 1 - seg(t, 0.88, 1);

    let tipX = lerp(rA.cx, rB.cx, shootP);
    let tipY = lerp(rA.cy, rB.cy, shootP);
    if (pullP > 0) {
      tipX = lerp(rB.cx, lerp(rA.cx, rB.cx, 0.28), pullP);
      tipY = lerp(rB.cy, lerp(rA.cy, rB.cy, 0.28), pullP);
    }

    // 沿途格轻闪
    if (shootP > 0.2) {
      once(st, 'pathPulse', () => {
        if (boardApi && typeof boardApi.getPathCells === 'function') {
          const path = boardApi.getPathCells(fromIdx, toIdx) || [];
          for (let i = 1; i < path.length - 1; i++) {
            safePulse(boardApi, path[i], pal.primary, 130);
          }
        }
      });
    }

    // 咬合顿帧
    if (t >= 0.34) {
      once(st, 'bite', () => {
        safeHitFrame(boardApi, opts);
        safePulse(boardApi, toIdx, pal.core, 220);
        safeShake(boardApi, 3.2, 150);
      });
    }

    // 反向拖拽单位位移
    if (t >= 0.54) {
      once(st, 'drag', () => {
        const dx = clamp((rA.cx - rB.cx) * 0.38, -32, 32);
        const dy = clamp((rA.cy - rB.cy) * 0.38, -18, 18);
        safeNudge(boardApi, (opts && opts.targetUnitId) || toIdx, dx, dy, 240);
        safeNudge(boardApi, (opts && opts.unitId) || fromIdx, -dx * 0.2, 0, 160);
      });
    }

    // 绘制硬边分段锁链
    const dx = tipX - rA.cx;
    const dy = tipY - rA.cy;
    const dist = Math.hypot(dx, dy) || 1;
    const ux = dx / dist;
    const uy = dy / dist;
    const nx = -uy;
    const ny = ux;
    const vib = (tautP > 0 && tautP < 1) ? Math.sin(tautP * Math.PI * 10) * 4.5 * lw : 0;
    const linkStep = Math.max(10, 14 * lw);
    const links = Math.max(2, Math.floor(dist / linkStep));

    const halfL = linkStep * 0.42;
    for (let pass = 0; pass < 2; pass++) {
      const isAlt = pass === 0, halfW = (isAlt ? 3.8 : 2.2) * lw;
      ctx.beginPath();
      for (let i = pass; i < links; i += 2) {
        const f = (i + 0.5) / links, vibS = vib * Math.sin(f * Math.PI);
        const lx = rA.cx + dx * f + nx * vibS, ly = rA.cy + dy * f + ny * vibS;
        ctx.moveTo(lx - ux * halfL + nx * halfW, ly - uy * halfL + ny * halfW);
        ctx.lineTo(lx + ux * halfL + nx * halfW, ly + uy * halfL + ny * halfW);
        ctx.lineTo(lx + ux * halfL - nx * halfW, ly + uy * halfL - ny * halfW);
        ctx.lineTo(lx - ux * halfL - nx * halfW, ly - uy * halfL - ny * halfW);
        ctx.closePath();
      }
      strokeCurrentWithInk(ctx, hexToRgba(isAlt ? pal.primary : pal.core, fade * 0.95), (isAlt ? 2.2 : 1.6) * lw, fade * 0.58, lw);
    }
    const jawSpread = (t >= 0.34) ? 0.32 : 0.72, clawL = 13 * lw;
    ctx.beginPath();
    for (let side = -1; side <= 1; side += 2) {
      ctx.moveTo(tipX, tipY);
      ctx.lineTo(tipX - ux * clawL * 0.45 + nx * side * clawL * jawSpread, tipY - uy * clawL * 0.45 + ny * side * clawL * jawSpread);
      ctx.lineTo(tipX + ux * clawL * 0.7 + nx * side * clawL * jawSpread * 0.4, tipY + uy * clawL * 0.7 + ny * side * clawL * jawSpread * 0.4);
    }
    strokeCurrentWithInk(ctx, hexToRgba(pal.core, fade), 2.6 * lw, fade * 0.62, lw);
    if (t >= 0.34 && t < 0.62) {
      drawPhaseBurstShards(ctx, rB.cx, rB.cy, seg(t, 0.34, 0.62), rB.w * 0.48, Math.max(5, Math.round(8 * pMul)), pal, 606, lw);
    }
  }
  recipeChainGrapple.defaultDuration = 520;

  // =========================================================================
  // 7. orbital_barrage (850ms) — 多格错峰红框预警 + 70ms 间隔弧线尾焰连环砸格
  // =========================================================================
  function recipeOrbitalBarrage(ctx, boardApi, t, opts) {
    const st = getPlayState(opts, t);
    const pal = resolvePal(boardApi, opts);
    const lw = boardApi && boardApi.isCompact ? 0.72 : 1;
    const pMul = boardApi && boardApi.isCompact ? 0.55 : 1;
    const targets = collectTargetIndices(opts, 4, _scratchIdx);
    if (targets.length === 1) {
      const c = targets[0];
      targets.length = 0;
      targets.push(Math.max(0, c - 1), c, c + 1);
    }
    const rects = fillTargetRects(boardApi, targets, _scratchRects);
    const n = rects.length;
    const stepDelay = 0.082; // ~70ms / 850ms

    for (let i = 0; i < n; i++) {
      const rc = rects[i];
      const warnStart = i * 0.04;
      const impactT = clamp(0.32 + i * stepDelay, 0.32, 0.78);
      const flightStart = impactT - 0.20;

      // 1) 预警红框 + 收缩倒计时准星（深色外衬保障双模高对比）
      if (t >= warnStart && t < impactT + 0.04) {
        const lockP = clamp01(seg(t, warnStart, impactT));
        const wa = clamp01(seg(t, warnStart, warnStart + 0.08)) * (0.62 + 0.38 * Math.sin(t * 36 + i));
        ctx.strokeStyle = hexToRgba('#090B10', wa * 0.65);
        ctx.lineWidth = 3.6 * lw;
        ctx.strokeRect(rc.x + 3, rc.y + 3, rc.w - 6, rc.h - 6);
        ctx.strokeStyle = hexToRgba('#FF1F4B', wa);
        ctx.lineWidth = 2.1 * lw;
        ctx.strokeRect(rc.x + 3, rc.y + 3, rc.w - 6, rc.h - 6);
        const cr = Math.min(rc.w, rc.h) * lerp(0.34, 0.16, easeOutCubic(lockP));
        ctx.beginPath();
        ctx.arc(rc.cx, rc.cy, cr, 0, TAU);
        ctx.moveTo(rc.cx - cr * 1.4, rc.cy); ctx.lineTo(rc.cx + cr * 1.4, rc.cy);
        ctx.moveTo(rc.cx, rc.cy - cr * 1.4); ctx.lineTo(rc.cx, rc.cy + cr * 1.4);
        ctx.stroke();
      }

      // 2) 导弹/陨石弧线尾焰砸落
      if (t >= flightStart && t <= impactT) {
        const fp = easeInCubic(seg(t, flightStart, impactT));
        const sx = rc.cx - (i % 2 === 0 ? 78 : -78) * lw;
        const sy = Math.max(-20, rc.y - rc.h * 1.35);
        const mx = (sx + rc.cx) * 0.5 + (i % 2 === 0 ? -18 : 18);
        const my = (sy + rc.cy) * 0.5 - 24;
        const inv = 1 - fp;
        const px = inv * inv * sx + 2 * inv * fp * mx + fp * fp * rc.cx;
        const py = inv * inv * sy + 2 * inv * fp * my + fp * fp * rc.cy;
        const prevFp = Math.max(0, fp - 0.26);
        const pinv = 1 - prevFp;
        const tx = pinv * pinv * sx + 2 * pinv * prevFp * mx + prevFp * prevFp * rc.cx;
        const ty = pinv * pinv * sy + 2 * pinv * prevFp * my + prevFp * prevFp * rc.cy;

        drawDiagonalCleave(ctx, tx, ty, px, py, 10 * lw, pal, 0.95);
        safeGlow(boardApi, ctx, px, py, 16 * lw, pal.core, 0.8);
      }

      // 3) 错峰爆点 + 焦痕
      if (t >= impactT) {
        once(st, 'boom_' + i, () => {
          if (i === 0) {
            safeHitFrame(boardApi, opts);
            safeHitstop(boardApi, 32, 0.14);
          }
          safePulse(boardApi, rc.idx, pal.primary, 200);
          safeShake(boardApi, i === 0 ? 4.8 : 3.0, 150, 0, 1);
          safeNudge(boardApi, rc.idx, 0, 6, 140);
          safeDecal(boardApi, rc.idx, 'scorch', 2, pal.primary);
        });
        const bp = seg(t, impactT, Math.min(1, impactT + 0.24));
        if (bp < 1) {
          const ba = 1 - bp;
          safeGlow(boardApi, ctx, rc.cx, rc.cy, rc.w * 0.85 * easeOutCubic(bp), pal.primary, ba * 0.68);
          if (bp < 0.62) {
            const sp = bp / 0.62;
            const sr = Math.min(rc.w, rc.h) * (0.36 + easeOutExpo(sp) * 0.36);
            ctx.fillStyle = hexToRgba(pal.primary, (1 - sp) * 0.88);
            drawStar(ctx, rc.cx, rc.cy, sr, sr * 0.18, 4, i * 0.6 + sp * 0.5);
            ctx.fill();
            ctx.fillStyle = hexToRgba('#FFFFFF', (1 - sp) * 0.96);
            drawStar(ctx, rc.cx, rc.cy, sr * 0.64, sr * 0.12, 4, i * 0.6 + sp * 0.5);
            ctx.fill();
          }
          ctx.beginPath(); ctx.arc(rc.cx, rc.cy, rc.w * 0.55 * easeOutCubic(bp), 0, TAU);
          strokeCurrentWithInk(ctx, hexToRgba(pal.core, ba * 0.94), 2.4 * lw, ba * 0.54, lw);
          drawPhaseBurstShards(ctx, rc.cx, rc.cy, bp, rc.w * 0.68, Math.max(6, Math.round(10 * pMul)), pal, 707 + i * 29, lw);
        }
      }
    }
  }
  recipeOrbitalBarrage.defaultDuration = 850;

  // =========================================================================
  // 8a. stealth_ambush (540ms) — 潜行光学迷彩与背后暗红影刃背刺
  // =========================================================================
  function recipeStealthAmbush(ctx, boardApi, t, opts) {
    const st = getPlayState(opts, t);
    const pal = resolvePal(boardApi, opts);
    const lw = boardApi && boardApi.isCompact ? 0.72 : 1;
    const pMul = boardApi && boardApi.isCompact ? 0.55 : 1;
    const fromIdx = opts && opts.fromCell != null ? Number(opts.fromCell) : 1;
    const toIdx = collectTargetIndices(opts, 4, _scratchIdx)[0];
    const rA = safeCellRect(boardApi, fromIdx);
    const rB = safeCellRect(boardApi, toIdx);

    // 阶段 1：攻方格光学迷彩扫描线隐匿 (0..0.44)
    const cloakP = seg(t, 0, 0.44);
    if (cloakP > 0 && cloakP < 1) {
      once(st, 'cloak', () => {
        safeNudge(boardApi, (opts && opts.unitId) || fromIdx, 8, -4, 180);
      });
      const ca = Math.sin(cloakP * Math.PI);
      const lines = boardApi && boardApi.isCompact ? 4 : 6;
      ctx.beginPath();
      for (let i = 0; i < lines; i++) {
        const ly = rA.y + ((i + 0.5) / lines) * rA.h;
        const shift = ((i & 1) === 0 ? 1 : -1) * cloakP * 14 * lw;
        ctx.moveTo(rA.x + 6 + shift, ly); ctx.lineTo(rA.x + rA.w - 6 + shift, ly);
      }
      strokeCurrentWithInk(ctx, hexToRgba(pal.primary, ca * 0.88), 1.4 * lw, ca * 0.45, lw);
      ctx.fillStyle = hexToRgba(pal.deep, ca * 0.38);
      drawPoly(ctx, rA.cx, rA.cy, Math.min(rA.w, rA.h) * 0.36, 4, Math.PI / 4, 1.2);
      ctx.fill();
    }

    // 阶段 2：目标格背后破隐暗红影刃背刺 (0.40..1.0)
    const stabP = seg(t, 0.40, 1);
    if (stabP > 0) {
      once(st, 'impact', () => {
        safeHitFrame(boardApi, opts);
        safeHitstop(boardApi, 44, 0.20);
        safePulse(boardApi, toIdx, '#FF176B', 240);
        safeShake(boardApi, 4.2, 165, rB.cx >= rA.cx ? 1 : -1, 0.25);
        safeNudge(boardApi, (opts && opts.targetUnitId) || toIdx, rB.cx >= rA.cx ? 11 : -11, -2, 180);
        safeDecal(boardApi, toIdx, 'shard', 2, '#FF176B');
      });

      const slashIn = easeOutExpo(seg(stabP, 0, 0.32));
      const fade = 1 - easeInCubic(seg(stabP, 0.48, 1));
      const rx = rB.w * 0.56, ry = rB.h * 0.52;
      drawDiagonalCleave(ctx, rB.cx + rx, rB.cy - ry, lerp(rB.cx + rx, rB.cx - rx, slashIn), lerp(rB.cy - ry, rB.cy + ry, slashIn), 16 * lw, AMBUSH_PAL, fade);
      if (stabP > 0.1) {
        const subIn = easeOutExpo(seg(stabP, 0.1, 0.4));
        drawDiagonalCleave(ctx, rB.cx - rx * 0.8, rB.cy - ry * 0.65, lerp(rB.cx - rx * 0.8, rB.cx + rx * 0.85, subIn), lerp(rB.cy - ry * 0.65, rB.cy + ry * 0.72, subIn), 9 * lw, pal, fade * 0.85);
      }
      if (stabP < 0.56) {
        const sp = stabP / 0.56;
        const sr = Math.min(rB.w, rB.h) * (0.38 + easeOutExpo(sp) * 0.36);
        ctx.fillStyle = hexToRgba('#FF176B', (1 - sp) * 0.9);
        drawStar(ctx, rB.cx, rB.cy, sr, sr * 0.16, 4, 0.45 + sp * 0.3);
        ctx.fill();
        ctx.fillStyle = hexToRgba('#FFFFFF', (1 - sp) * 0.98);
        drawStar(ctx, rB.cx, rB.cy, sr * 0.66, sr * 0.11, 4, 0.45 + sp * 0.3);
        ctx.fill();
      }
      drawPhaseBurstShards(ctx, rB.cx, rB.cy, stabP, rB.w * 0.68, Math.max(6, Math.round(10 * pMul)), AMBUSH_PAL, 808, lw);
    }
  }
  recipeStealthAmbush.defaultDuration = 540;

  // =========================================================================
  // 8b. chrono_freeze (620ms) — 罗马数字齿轮表盘覆格冻结 + 碎晶爆开
  // =========================================================================
  function recipeChronoFreeze(ctx, boardApi, t, opts) {
    const st = getPlayState(opts, t);
    const pal = resolvePal(boardApi, opts);
    const lw = boardApi && boardApi.isCompact ? 0.72 : 1;
    const pMul = boardApi && boardApi.isCompact ? 0.55 : 1;
    const targets = collectTargetIndices(opts, 4, _scratchIdx);
    const rects = fillTargetRects(boardApi, targets, _scratchRects);

    const openP = easeOutCubic(seg(t, 0, 0.34));
    const lockT = 0.45;
    const shatterP = seg(t, 0.72, 1);

    if (t >= lockT) {
      once(st, 'freeze', () => {
        safeHitFrame(boardApi, opts);
        safeHitstop(boardApi, 56, 0.18);
        for (let i = 0; i < rects.length; i++) {
          safePulse(boardApi, rects[i].idx, pal.core, 260);
        }
      });
    }
    if (t >= 0.72) {
      once(st, 'shatter', () => {
        safeShake(boardApi, 3.6, 160, 0, 1);
        for (let i = 0; i < rects.length; i++) {
          safeDecal(boardApi, rects[i].idx, 'frost', 2, pal.primary);
        }
      });
    }

    for (let i = 0; i < rects.length; i++) {
      const rc = rects[i];
      const dialR = Math.min(rc.w, rc.h) * 0.46 * openP;

      if (shatterP <= 0.01 && dialR > 2) {
        const freezeOverlay = t >= lockT ? 0.34 : 0.16 * openP;
        ctx.fillStyle = hexToRgba(pal.deep, freezeOverlay);
        ctx.fillRect(rc.x + 2, rc.y + 2, rc.w - 4, rc.h - 4);

        ctx.beginPath(); ctx.arc(rc.cx, rc.cy, dialR, 0, TAU);
        strokeCurrentWithInk(ctx, hexToRgba(pal.primary, 0.94 * openP), 2 * lw, 0.56 * openP, lw);
        ctx.beginPath();
        for (let k = 0; k < 12; k++) {
          const a = (k / 12) * TAU - Math.PI / 2, isMajor = (k % 3 === 0);
          const r1 = dialR * (isMajor ? 0.72 : 0.84), r2 = dialR * (isMajor ? 1.12 : 1.04);
          ctx.moveTo(rc.cx + Math.cos(a) * r1, rc.cy + Math.sin(a) * r1);
          ctx.lineTo(rc.cx + Math.cos(a) * r2, rc.cy + Math.sin(a) * r2);
        }
        strokeCurrentWithInk(ctx, hexToRgba(pal.core, 0.9 * openP), 1.3 * lw, 0.52 * openP, lw);
        if (dialR >= 18) {
          const numPx = Math.max(7, Math.round(dialR * 0.28));
          const numFont = '700 ' + numPx + 'px Georgia,serif';
          const numStroke = 'rgba(' + INK_DARK_RGB + ',0.74)';
          const numFill = hexToRgba(pal.core, 0.95);
          const numLw = 2.2 * lw;
          if (boardApi && typeof boardApi.drawTextStamp === 'function') {
            boardApi.drawTextStamp(ctx, { text: 'XII', x: rc.cx, y: rc.cy - dialR * 0.56, font: numFont, fill: numFill, stroke: numStroke, strokeWidth: numLw, align: 'center', baseline: 'middle', alpha: openP });
            boardApi.drawTextStamp(ctx, { text: 'III', x: rc.cx + dialR * 0.56, y: rc.cy, font: numFont, fill: numFill, stroke: numStroke, strokeWidth: numLw, align: 'center', baseline: 'middle', alpha: openP });
            boardApi.drawTextStamp(ctx, { text: 'VI', x: rc.cx, y: rc.cy + dialR * 0.56, font: numFont, fill: numFill, stroke: numStroke, strokeWidth: numLw, align: 'center', baseline: 'middle', alpha: openP });
            boardApi.drawTextStamp(ctx, { text: 'IX', x: rc.cx - dialR * 0.56, y: rc.cy, font: numFont, fill: numFill, stroke: numStroke, strokeWidth: numLw, align: 'center', baseline: 'middle', alpha: openP });
          } else {
            ctx.font = numFont;
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.strokeStyle = 'rgba(' + INK_DARK_RGB + ',' + (0.74 * openP).toFixed(3) + ')'; ctx.lineWidth = numLw;
            ctx.strokeText('XII', rc.cx, rc.cy - dialR * 0.56); ctx.strokeText('III', rc.cx + dialR * 0.56, rc.cy);
            ctx.strokeText('VI', rc.cx, rc.cy + dialR * 0.56); ctx.strokeText('IX', rc.cx - dialR * 0.56, rc.cy);
            ctx.fillStyle = hexToRgba(pal.core, 0.95 * openP);
            ctx.fillText('XII', rc.cx, rc.cy - dialR * 0.56); ctx.fillText('III', rc.cx + dialR * 0.56, rc.cy);
            ctx.fillText('VI', rc.cx, rc.cy + dialR * 0.56); ctx.fillText('IX', rc.cx - dialR * 0.56, rc.cy);
          }
        }
        const spinT = Math.min(t, lockT), minAng = spinT * 18 - Math.PI / 2, hrAng = spinT * 3.5 - Math.PI / 2;
        ctx.beginPath();
        ctx.moveTo(rc.cx, rc.cy); ctx.lineTo(rc.cx + Math.cos(minAng) * dialR * 0.78, rc.cy + Math.sin(minAng) * dialR * 0.78);
        ctx.moveTo(rc.cx, rc.cy); ctx.lineTo(rc.cx + Math.cos(hrAng) * dialR * 0.48, rc.cy + Math.sin(hrAng) * dialR * 0.48);
        strokeCurrentWithInk(ctx, hexToRgba(pal.core, 0.98), 2.2 * lw, 0.62 * openP, lw);
        if (t >= lockT && t < 0.72) {
          const lockFlash = 1 - seg(t, lockT, 0.72);
          ctx.fillStyle = hexToRgba('#FFFFFF', lockFlash * 0.92);
          drawStar(ctx, rc.cx, rc.cy, dialR * (0.45 + (1 - lockFlash) * 0.25), dialR * 0.1, 4, 0);
          ctx.fill();
        }
      } else if (shatterP > 0) {
        const sa = 1 - shatterP;
        ctx.beginPath(); ctx.arc(rc.cx, rc.cy, dialR * (1 + shatterP * 0.65), 0, TAU);
        strokeCurrentWithInk(ctx, hexToRgba(pal.core, sa * 0.94), 2 * lw, sa * 0.54, lw);
        _shardPalScratch.core = pal.core; _shardPalScratch.primary = pal.primary; _shardPalScratch.deep = pal.deep;
        drawPhaseBurstShards(ctx, rc.cx, rc.cy, shatterP, rc.w * 0.78, Math.max(8, Math.round(14 * pMul)), _shardPalScratch, 888 + i * 11, lw);
      }
    }
  }
  recipeChronoFreeze.defaultDuration = 620;

  // =========================================================================
  // 9. board_ultimate (1350ms) — 通用大招「棋盘 85% + 边角全彩特写 15%」
  // =========================================================================
  function setBoardPushIn(boardApi, active) {
    try {
      const ov = boardApi && boardApi.ov;
      if (!ov || typeof ov.querySelector !== 'function') return;
      const track = ov.querySelector('.njb-track') || ov;
      if (!track || !track.style) return;
      if (active) {
        track.style.willChange = 'transform'; track.style.transition = 'transform 220ms cubic-bezier(.22,1,.36,1)';
        track.style.transform = 'scale(1.032)';
      } else {
        track.style.transition = 'transform 240ms ease-out';
        track.style.transform = ''; track.style.willChange = '';
      }
    } catch (_) {}
  }

  function recipeBoardUltimate(ctx, boardApi, t, opts) {
    const st = getPlayState(opts, t);
    const pal = resolvePal(boardApi, opts);
    const w = (boardApi && boardApi.w) || 640;
    const h = (boardApi && boardApi.h) || 180;
    const lw = boardApi && boardApi.isCompact ? 0.72 : 1;
    const pMul = boardApi && boardApi.isCompact ? 0.55 : 1;
    const targets = collectTargetIndices(opts, 4, _scratchIdx);
    const rects = fillTargetRects(boardApi, targets, _scratchRects);
    const phase = pal.phase || '无相';
    // 首帧提前离屏预载全彩差分立绘，杜绝 Cut-in 阶段闪烁或延迟跳出
    const preloadedPortrait = loadPortrait(opts && opts.portraitUrl);

    // 计算目标区联合包围盒（用于挖空压暗与决定边角 Cut-in 左右停靠）
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (let i = 0; i < rects.length; i++) {
      const r = rects[i];
      if (r.x < minX) minX = r.x;
      if (r.y < minY) minY = r.y;
      if (r.x + r.w > maxX) maxX = r.x + r.w;
      if (r.y + r.h > maxY) maxY = r.y + r.h;
    }
    const focusCx = (minX + maxX) * 0.5;
    const focusCy = (minY + maxY) * 0.5;
    const pad = 6;

    // 战盘微推镜生命周期
    if (t >= 0.04 && t < 0.86) {
      once(st, 'pushIn', () => setBoardPushIn(boardApi, true));
    }
    if (t >= 0.86) {
      once(st, 'pushOut', () => setBoardPushIn(boardApi, false));
    }

    // 1) 非目标格压暗 55%（evenodd 挖空真实目标格，棋盘 85% 全程可见！）
    const dimEnv = easeOutCubic(seg(t, 0, 0.14)) * (1 - easeInCubic(seg(t, 0.82, 1)));
    if (dimEnv > 0.01) {
      ctx.fillStyle = 'rgba(6,8,14,' + (0.55 * dimEnv).toFixed(3) + ')';
      ctx.beginPath();
      ctx.rect(0, 0, w, h);
      ctx.rect(Math.max(0, minX - pad), Math.max(0, minY - pad), (maxX - minX) + pad * 2, (maxY - minY) + pad * 2);
      ctx.fill('evenodd');
    }

    // 2) 真实目标格红/青斜纹危险预警框 (0.04..0.46)
    const warnP = seg(t, 0.04, 0.46);
    if (warnP > 0 && warnP < 1) {
      const wa = Math.sin(warnP * Math.PI);
      const warnCol = (opts && opts.subKind === 'ally') ? '#00F5D4' : '#FF1F4B';
      for (let i = 0; i < rects.length; i++) {
        const r = rects[i];
        ctx.strokeStyle = hexToRgba(warnCol, wa * 0.95);
        ctx.lineWidth = 2.4 * lw;
        ctx.strokeRect(r.x + 2, r.y + 2, r.w - 4, r.h - 4);
        // 顶部警戒细条
        ctx.fillStyle = hexToRgba(warnCol, wa * 0.32);
        ctx.fillRect(r.x + 2, r.y + 2, r.w - 4, 7 * lw);
        const br = 9 * lw;
        ctx.beginPath();
        ctx.moveTo(r.x + 4, r.y + 4 + br); ctx.lineTo(r.x + 4, r.y + 4); ctx.lineTo(r.x + 4 + br, r.y + 4);
        ctx.moveTo(r.x + r.w - 4 - br, r.y + r.h - 4); ctx.lineTo(r.x + r.w - 4, r.y + r.h - 4); ctx.lineTo(r.x + r.w - 4, r.y + r.h - 4 - br);
        strokeCurrentWithInk(ctx, hexToRgba('#FFFFFF', wa * 0.94), 1.8 * lw, wa * 0.56, lw);
      }
    }

    // 3) 边角并行窄幅全彩特写 Cut-in (0.10..0.42, ~0.40s, 不遮核心格)
    const cutP = seg(t, 0.10, 0.42);
    if (cutP > 0 && cutP < 1) {
      const slideIn = easeOutExpo(seg(cutP, 0, 0.28));
      const slideOut = 1 - easeInCubic(seg(cutP, 0.76, 1));
      const ca = slideIn * slideOut;
      const dockRight = focusCx < w * 0.5;
      const boxW = Math.min(250, Math.max(150, w * 0.36));
      const boxH = Math.min(54, Math.max(38, h * 0.25));
      const slant = 14;
      const finalX = dockRight ? (w - boxW - 10) : 10;
      const bx = dockRight
        ? lerp(w + 20, finalX, slideIn)
        : lerp(-boxW - 20, finalX, slideIn);
      // 绝不遮盖目标核心格：若顶部停靠位与目标包围盒重叠则自动切换到底部对角
      const overlapsTop = (finalX < maxX + pad) && (finalX + boxW > minX - pad) && (8 + boxH > minY - pad);
      const by = overlapsTop ? Math.max(8, h - boxH - 8) : 8;

      ctx.save();
      ctx.globalAlpha = ca;
      ctx.beginPath();
      ctx.moveTo(bx + slant, by);
      ctx.lineTo(bx + boxW, by);
      ctx.lineTo(bx + boxW - slant, by + boxH);
      ctx.lineTo(bx, by + boxH);
      ctx.closePath();
      ctx.fillStyle = '#0B0D14';
      ctx.fill();
      ctx.clip();

      // 左侧相位色斜块
      ctx.fillStyle = pal.primary;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(bx + boxH * 1.35, by);
      ctx.lineTo(bx + boxH * 1.1, by + boxH);
      ctx.lineTo(bx, by + boxH);
      ctx.closePath();
      ctx.fill();

      // 全彩差分立绘（0 灰度，复用首帧离屏缓存防闪烁）或相位纹章兜底
      const portraitImg = preloadedPortrait || loadPortrait(opts && opts.portraitUrl);
      const thumbX = bx + 10;
      const thumbS = boxH - 4;
      if (portraitImg && portraitImg.complete && portraitImg.naturalWidth > 0) {
        const iw = portraitImg.naturalWidth || 1;
        const ih = portraitImg.naturalHeight || 1;
        const scale = Math.max(thumbS / iw, thumbS / ih);
        const dw = iw * scale;
        const dh = ih * scale;
        ctx.drawImage(portraitImg, thumbX + (thumbS - dw) * 0.5, by + 2 + (thumbS - dh) * 0.16, dw, dh);
      } else {
        const emX = bx + boxH * 0.65;
        const emY = by + boxH * 0.5;
        drawPoly(ctx, emX, emY, boxH * 0.34, 4, Math.PI / 4, 1);
        ctx.fillStyle = '#0B0D14';
        ctx.fill();
        ctx.strokeStyle = pal.core;
        ctx.lineWidth = 1.8;
        ctx.stroke();
        const emFont = '900 ' + Math.round(boxH * 0.38) + 'px "Microsoft YaHei","PingFang SC","Noto Sans SC",sans-serif';
        if (boardApi && typeof boardApi.drawTextStamp === 'function') {
          boardApi.drawTextStamp(ctx, { text: phase.charAt(0), x: emX, y: emY + 1, font: emFont, fill: pal.core, align: 'center', baseline: 'middle' });
        } else {
          ctx.fillStyle = pal.core;
          ctx.font = emFont;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(phase.charAt(0), emX, emY + 1);
        }
      }

      // 技能名与英文相位标（走公共离屏文字缓存避免逐帧 Skia 字形栅格化）
      const tx = bx + boxH * 1.42;
      const label = String((opts && opts.skillName) || '终结调律').slice(0, 12);
      const labelFont = '900 ' + Math.max(12, Math.round(boxH * 0.34)) + 'px "Microsoft YaHei","PingFang SC","Noto Sans SC",sans-serif';
      const tagText = pal.enTag || 'ULTIMATE // RESONANCE';
      const tagFont = '700 ' + Math.max(8, Math.round(boxH * 0.19)) + 'px Consolas,monospace';
      if (boardApi && typeof boardApi.drawTextStamp === 'function') {
        boardApi.drawTextStamp(ctx, { text: label, x: tx, y: by + boxH * 0.42, font: labelFont, fill: '#F7F7F5', align: 'left', baseline: 'middle' });
        boardApi.drawTextStamp(ctx, { text: tagText, x: tx, y: by + boxH * 0.76, font: tagFont, fill: pal.core, align: 'left', baseline: 'middle' });
      } else {
        ctx.fillStyle = '#F7F7F5';
        ctx.font = labelFont;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, tx, by + boxH * 0.42);
        ctx.fillStyle = pal.core;
        ctx.font = tagFont;
        ctx.fillText(tagText, tx, by + boxH * 0.76);
      }
      ctx.restore();

      // 外硬边轮廓
      ctx.strokeStyle = hexToRgba(pal.core, ca);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(bx + slant, by);
      ctx.lineTo(bx + boxW, by);
      ctx.lineTo(bx + boxW - slant, by + boxH);
      ctx.lineTo(bx, by + boxH);
      ctx.closePath();
      ctx.stroke();
    }

    // 4) 1 帧黑白闪帧 (0.42..0.445) + 60ms 视觉顿帧定格 (0.445..0.49) + 强化主杀招砸格 (0.445..0.88)
    if (t >= 0.42) {
      once(st, 'impact', () => {
        safeHitFrame(boardApi, opts);
        safeShake(boardApi, 5.5, 280);
        const decalKind = PHASE_DECAL_KIND[phase] || 'scorch';
        for (let i = 0; i < rects.length; i++) {
          safePulse(boardApi, rects[i].idx, pal.core, 320);
          safeNudge(boardApi, rects[i].idx, 0, 7, 220);
          safeDecal(boardApi, rects[i].idx, decalKind, 3, pal.primary);
        }
        if (opts && opts.targetUnitId) safeNudge(boardApi, opts.targetUnitId, 0, 8, 220);
      });

      // 1 帧高对比白闪（锁定目标区域与全盘瞬闪）
      if (t < 0.448) {
        const fa = 1 - seg(t, 0.42, 0.448);
        ctx.fillStyle = 'rgba(255,255,255,' + (0.68 * fa).toFixed(3) + ')';
        ctx.fillRect(0, 0, w, h);
      }

      // 60ms 视觉顿帧：在 0.445..0.49 冻结主杀招进度于峰值张力
      const hitstopFreeze = t < 0.49 ? 0.18 : seg(t, 0.49, 0.88);
      const strikeFade = 1 - easeInCubic(seg(t, 0.68, 0.94));

      if (strikeFade > 0.01) {
        // 强化主杀招：通天相位光柱 + 大斜切鎏金斩痕 + 目标格逐格爆裂
        const spanW = Math.max(80, (maxX - minX) * 0.72);
        const pillarW = spanW * (0.55 + 0.45 * (1 - hitstopFreeze));
        safeGlow(boardApi, ctx, focusCx, focusCy, spanW * 1.4, pal.primary, strikeFade * 0.62);
        if (boardApi && typeof boardApi.drawSoftPillar === 'function') {
          boardApi.drawSoftPillar(ctx, focusCx, 0, focusCx, h, pillarW * 1.24, pal.primary, strikeFade * 0.96);
        } else {
          ctx.save(); ctx.lineCap = 'round';
          ctx.strokeStyle = hexToRgba(pal.primary, strikeFade * 0.62); ctx.lineWidth = pillarW;
          ctx.beginPath(); ctx.moveTo(focusCx, 0); ctx.lineTo(focusCx, h); ctx.stroke();
          ctx.strokeStyle = hexToRgba(pal.core, strikeFade * 0.94); ctx.lineWidth = pillarW * 0.36;
          ctx.beginPath(); ctx.moveTo(focusCx, 0); ctx.lineTo(focusCx, h); ctx.stroke();
          ctx.restore();
        }

        // 贯屏斜切斩痕锁过目标格中心
        const slashLen = Math.max(w * 0.38, spanW * 1.45);
        drawDiagonalCleave(
          ctx,
          focusCx - slashLen * 0.55,
          focusCy + h * 0.42,
          focusCx + slashLen * 0.55,
          focusCy - h * 0.42,
          24 * lw * strikeFade,
          pal,
          strikeFade
        );

        const ringScale = 0.35 + 0.65 * easeOutCubic(hitstopFreeze);
        ctx.beginPath();
        for (let i = 0; i < rects.length; i++) {
          const r = rects[i], erx = r.w * ringScale;
          ctx.moveTo(r.cx + erx, r.y + r.h * 0.72);
          ctx.ellipse(r.cx, r.y + r.h * 0.72, erx, r.h * 0.28, 0, 0, TAU);
        }
        strokeCurrentWithInk(ctx, hexToRgba(pal.core, strikeFade * 0.94), 2.6 * lw, strikeFade * 0.58, lw);
      }

      // 5) 余韵粒子落尘 (0.49..1.0)
      if (t >= 0.49) {
        const dustP = seg(t, 0.49, 1);
        const cnt = Math.max(12, Math.round(24 * pMul));
        drawPhaseBurstShards(ctx, focusCx, focusCy, dustP, Math.max(w * 0.32, (maxX - minX) * 0.85), cnt, pal, 999, lw);
      }
    }
  }
  recipeBoardUltimate.defaultDuration = 1350;

  // =========================================================================
  // 注册全部 Group B 10 个原型 ID
  // =========================================================================
  const RECIPES = {
    elemental_sigil: recipeElementalSigil,
    harmony_buff: recipeHarmonyBuff,
    gravity_vortex: recipeGravityVortex,
    spatial_warp: recipeSpatialWarp,
    summon_deploy: recipeSummonDeploy,
    chain_grapple: recipeChainGrapple,
    orbital_barrage: recipeOrbitalBarrage,
    stealth_ambush: recipeStealthAmbush,
    chrono_freeze: recipeChronoFreeze,
    board_ultimate: recipeBoardUltimate,
  };

  try {
    const hostWin = P || (typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : null));
    const boardFx =
      (hostWin && hostWin.ChordBoardFx) ||
      (typeof window !== 'undefined' && window.ChordBoardFx) ||
      (typeof globalThis !== 'undefined' && globalThis.ChordBoardFx) ||
      null;

    if (boardFx && typeof boardFx.registerBoardVfxRecipe === 'function') {
      Object.keys(RECIPES).forEach((id) => {
        boardFx.registerBoardVfxRecipe(id, RECIPES[id]);
      });
    } else if (hostWin) {
      hostWin.__ChordBoardFxPendingRecipes = Object.assign(
        hostWin.__ChordBoardFxPendingRecipes || {},
        RECIPES
      );
      if (typeof window !== 'undefined' && window !== hostWin) {
        window.__ChordBoardFxPendingRecipes = Object.assign(
          window.__ChordBoardFxPendingRecipes || {},
          RECIPES
        );
      }
    }
  } catch (_) {}
})();

    // === SOURCE: 07l_board_fx_cinema_canon.js ===
/* 07l_board_fx_cinema_canon.js — 调律战斗 · 原著级大作实机格子特效
 * 1. kurohitsugi_coffin (1850ms): 破道之九十 · 黑棺（真3D透视方碑合拢 + 千刃贯棺 + 重力坍塌）
 * 2. hogyoku_transcend  (1800ms): 崩玉 · 终焉破茧（3D多面体崩玉悬核 + 九格灵子汇聚 + 六翼晶阵 + 终焉解放）
 * 遵循 BOARD_VFX_CONTRACT.md：
 * - 0 写死角色名或大区名
 * - 0 backdrop-filter / 0 drop-shadow / 0 逐帧阴影模糊（辉光全走 boardApi.drawGlowStamp）
 * - 单帧 ctx.save/restore <= 6（粒子循环零 save/restore）
 * - 暗/浅双模加暗墨外衬绝不发虚，Node 无 DOM 自动 no-op
 */
(function initChordBoardFxCinemaCanon() {
  'use strict';

  var P = (typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : null));
  if (!P) return;
  try {
    if (typeof window !== 'undefined' && window.parent && window.parent.document) P = window.parent;
  } catch (e) {}

  var TAU = Math.PI * 2;
  var playStateMap = typeof WeakMap === 'function' ? new WeakMap() : null;
  var imgCache = typeof Map === 'function' ? new Map() : null;

  // ---------- 预生成 3D 正八面体顶点与面片（零每帧分配） ----------
  var OCTA_VERTS = [
    [0, -1.24, 0], [0, 1.24, 0],
    [1, 0, 0], [0, 0, 1], [-1, 0, 0], [0, 0, -1]
  ];
  var OCTA_FACES = [
    [0, 2, 3], [0, 3, 4], [0, 4, 5], [0, 5, 2],
    [1, 3, 2], [1, 4, 3], [1, 5, 4], [1, 2, 5]
  ];

  var FALLBACK_PALETTES = {
    '炽': { phase: '炽', core: '#FFF3D1', primary: '#FF5E3A', deep: '#9E1B1B', enTag: 'IGNITION // PYRO' },
    '霜': { phase: '霜', core: '#E8FCFF', primary: '#5EE7FF', deep: '#175B8A', enTag: 'CRYO // FROST' },
    '岚': { phase: '岚', core: '#E8FFF6', primary: '#34E8B6', deep: '#0E6B5C', enTag: 'TEMPEST // GALE' },
    '岩': { phase: '岩', core: '#FFF6DC', primary: '#E6A83A', deep: '#6E4715', enTag: 'TERRAN // GEO' },
    '霆': { phase: '霆', core: '#FFFDE0', primary: '#FFE14D', deep: '#7A5B00', enTag: 'VOLTAIC // THUNDER' },
    '潮': { phase: '潮', core: '#E4F4FF', primary: '#3B9EFF', deep: '#123F7D', enTag: 'TIDAL // HYDRO' },
    '灵': { phase: '灵', core: '#F7EAFF', primary: '#D97BFF', deep: '#5C1E8A', enTag: 'AETHER // SPIRIT' },
    '蚀': { phase: '蚀', core: '#FFE6F0', primary: '#FF2A7A', deep: '#5A0E38', enTag: 'ECLIPSE // CORROSION' },
    '无相': { phase: '无相', core: '#F4F7FC', primary: '#00F5D4', deep: '#1A2438', enTag: 'NULL // TRANSCEND' }
  };

  // ---------- 数学、缓动与顿帧工具 ----------
  function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }
  function clamp01(v) { return v <= 0 ? 0 : (v >= 1 ? 1 : v); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function seg(t, a, b) { return b <= a ? (t >= b ? 1 : 0) : clamp01((t - a) / (b - a)); }
  function easeOutCubic(t) { t = clamp01(t); return 1 - Math.pow(1 - t, 3); }
  function easeInCubic(t) { t = clamp01(t); return t * t * t; }
  function easeOutExpo(t) { t = clamp01(t); return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t); }
  function easeOutBack(t) {
    t = clamp01(t);
    var c1 = 1.70158, c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  }
  function seeded(n) {
    var x = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
    return x - Math.floor(x);
  }
  function hitstopWarp(t, start, end) {
    if (t <= start) return t;
    if (t < end) return start + (t - start) * 0.1;
    var span = end - start;
    return clamp01(start + span * 0.1 + ((t - end) / Math.max(0.001, 1 - end)) * (1 - start - span * 0.1));
  }

  function hexToRgba(hex, alpha) {
    var a = clamp01(alpha == null ? 1 : alpha);
    if (typeof hex !== 'string') return 'rgba(192,38,211,' + a.toFixed(3) + ')';
    var s = hex.trim();
    if (s.indexOf('rgb') === 0) return s;
    var h = s.charAt(0) === '#' ? s.slice(1) : s;
    var full = h.length === 3 ? (h[0] + h[0] + h[1] + h[1] + h[2] + h[2]) : h;
    var n = parseInt(full, 16);
    if (full.length !== 6 || isNaN(n)) return 'rgba(192,38,211,' + a.toFixed(3) + ')';
    return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a.toFixed(3) + ')';
  }

  function getPlayState(opts, t) {
    var key = opts && typeof opts === 'object' ? opts : null;
    var st = null;
    if (key && playStateMap) {
      st = playStateMap.get(key);
      if (!st) {
        st = { lastT: -1, fired: Object.create(null) };
        playStateMap.set(key, st);
      }
    } else if (key) {
      st = key.__canonFxState || (key.__canonFxState = { lastT: -1, fired: Object.create(null) });
    } else {
      st = { lastT: -1, fired: Object.create(null) };
    }
    if (t < st.lastT - 0.05) st.fired = Object.create(null);
    st.lastT = t;
    return st;
  }

  function once(st, id, fn) {
    if (!st || st.fired[id]) return;
    st.fired[id] = true;
    try { fn(); } catch (_) {}
  }

  function getPal(boardApi, phase) {
    var ph = phase || '无相';
    if (boardApi && typeof boardApi.palette === 'function') {
      try {
        var p = boardApi.palette(ph);
        if (p && p.primary) {
          var fb = FALLBACK_PALETTES[ph] || FALLBACK_PALETTES['无相'];
          return {
            phase: p.phase || fb.phase,
            core: p.core || fb.core,
            primary: p.primary || fb.primary,
            deep: p.deep || fb.deep,
            enTag: p.enTag || fb.enTag
          };
        }
      } catch (_) {}
    }
    return FALLBACK_PALETTES[ph] || FALLBACK_PALETTES['无相'];
  }

  function resolveToCell(opts, fallbackIdx) {
    if (opts && opts.toCell != null) return opts.toCell;
    if (opts && Array.isArray(opts.toCells) && opts.toCells.length) return opts.toCells[0];
    return fallbackIdx != null ? fallbackIdx : null;
  }

  function resolveTargetIdx(opts, fallbackIdx) {
    var to = resolveToCell(opts, null);
    if (to != null) return to;
    if (opts && opts.fromCell != null) return opts.fromCell;
    return fallbackIdx != null ? fallbackIdx : 4;
  }

  function safeCell(boardApi, idx, fallbackIdx) {
    var i = (idx != null && !isNaN(idx)) ? Number(idx) : (fallbackIdx != null ? Number(fallbackIdx) : 0);
    if (boardApi && typeof boardApi.getCellRect === 'function') {
      try {
        var r = boardApi.getCellRect(i);
        if (r && r.w > 0 && r.h > 0) return r;
      } catch (_) {}
    }
    var w = (boardApi && boardApi.w) || 640;
    var h = (boardApi && boardApi.h) || 240;
    var col = ((i % 3) + 3) % 3;
    var row = clamp(Math.floor(i / 3), 0, 2);
    var cw = Math.min(96, w * 0.24);
    var ch = Math.min(82, h * 0.28);
    var gx = (w - cw * 3) * 0.5 + col * cw;
    var gy = (h - ch * 3) * 0.5 + row * ch;
    return { idx: i, cx: gx + cw * 0.5, cy: gy + ch * 0.5, x: gx, y: gy, w: cw, h: ch, elev: 0, terrain: '' };
  }

  function getAllCells(boardApi) {
    var out = [];
    for (var i = 0; i < 9; i++) {
      out.push(safeCell(boardApi, i, i));
    }
    return out;
  }

  function getNeighborIndices(idx) {
    var i = Math.round(Number(idx));
    if (isNaN(i)) return [];
    var out = [];
    if (i - 1 >= 0 && Math.floor((i - 1) / 3) === Math.floor(i / 3)) out.push(i - 1);
    if (i + 1 < 9 && Math.floor((i + 1) / 3) === Math.floor(i / 3)) out.push(i + 1);
    if (i - 3 >= 0) out.push(i - 3);
    if (i + 3 < 9) out.push(i + 3);
    if (out.length === 0) {
      if (i - 1 >= 0) out.push(i - 1);
      if (i + 1 < 9) out.push(i + 1);
    }
    return out;
  }

  function glow(ctx, boardApi, x, y, r, color, alpha) {
    if (r <= 1 || alpha <= 0.005) return;
    if (boardApi && typeof boardApi.drawGlowStamp === 'function') {
      boardApi.drawGlowStamp(ctx, x, y, r, color, alpha);
      return;
    }
    ctx.fillStyle = hexToRgba(color, alpha * 0.32);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
  }

  function lwScale(boardApi, base) {
    return (boardApi && boardApi.isCompact) ? base * 0.7 : base;
  }

  function loadPortrait(url) {
    if (!url || typeof url !== 'string') return null;
    var ImgCtor = (P && typeof P.Image === 'function') ? P.Image : (typeof Image === 'function' ? Image : null);
    if (!ImgCtor) return null;
    var src = url;
    if (src.charAt(0) === '/' && src.charAt(1) !== '/') {
      try {
        if (P && P.location && P.location.origin && P.location.origin !== 'null') {
          src = P.location.origin + src;
        }
      } catch (_) {}
    }
    if (imgCache && imgCache.has(src)) return imgCache.get(src);
    try {
      var img = new ImgCtor();
      img.decoding = 'async';
      img.crossOrigin = 'anonymous';
      img.src = src;
      if (imgCache) {
        if (imgCache.size >= 24) {
          var oldestKey = imgCache.keys().next().value;
          if (oldestKey !== undefined) imgCache.delete(oldestKey);
        }
        imgCache.set(src, img);
      }
      return img;
    } catch (_) {
      return null;
    }
  }

  // ---------- 3D 透视旋转投影 ----------
  function rotY(v, a) {
    var c = Math.cos(a), s = Math.sin(a);
    return [v[0] * c + v[2] * s, v[1], -v[0] * s + v[2] * c];
  }
  function rotX(v, a) {
    var c = Math.cos(a), s = Math.sin(a);
    return [v[0], v[1] * c - v[2] * s, v[1] * s + v[2] * c];
  }
  function rotZ(v, a) {
    var c = Math.cos(a), s = Math.sin(a);
    return [v[0] * c - v[1] * s, v[0] * s + v[1] * c, v[2]];
  }
  function _cmpAvgZDesc(a, b) { return b.avgZ - a.avgZ; }
  function _mkPt() { return { x: 0, y: 0, z: 0, s: 1 }; }
  var _COFFIN_WALL_BUF = [
    { pts: [_mkPt(), _mkPt(), _mkPt(), _mkPt()], avgZ: 0, shade: 0 },
    { pts: [_mkPt(), _mkPt(), _mkPt(), _mkPt()], avgZ: 0, shade: 0 },
    { pts: [_mkPt(), _mkPt(), _mkPt(), _mkPt()], avgZ: 0, shade: 0 },
    { pts: [_mkPt(), _mkPt(), _mkPt(), _mkPt()], avgZ: 0, shade: 0 }
  ];
  var _COFFIN_ROOF_BUF = [_mkPt(), _mkPt(), _mkPt(), _mkPt()];
  var _OCTA_FACE_BUF = [];
  for (var _ofi = 0; _ofi < 8; _ofi++) _OCTA_FACE_BUF.push({ proj: [_mkPt(), _mkPt(), _mkPt()], avgZ: 0, light: 0.5 });
  function _projRotYInto(out, x, y, z, cosY, sinY, cx, cy, fov, camZ) {
    var rx = x * cosY + z * sinY, rz = -x * sinY + z * cosY;
    var sc = fov / Math.max(20, camZ + rz);
    out.x = cx + rx * sc; out.y = cy + y * sc; out.z = rz; out.s = sc;
  }
  function _projInto(out, x, y, z, cx, cy, fov, camZ) {
    var sc = fov / Math.max(20, camZ + z);
    out.x = cx + x * sc; out.y = cy + y * sc; out.z = z; out.s = sc;
  }
  function project3D(vx, vy, vz, cx, cy, fov, camZ) {
    var z = Math.max(0.65, vz + camZ);
    var s = fov / z;
    return { x: cx + vx * s, y: cy + vy * s, z: z, s: s };
  }

  // =========================================================================
  // 一、kurohitsugi_coffin（破道之九十 · 黑棺，1850ms）
  // =========================================================================
  function recipeKurohitsugiCoffin(ctx, boardApi, rawT, opts) {
    opts = opts || {};
    var st = getPlayState(opts, rawT);
    var compact = !!(boardApi && boardApi.isCompact);
    var W = (boardApi && boardApi.w) || 640;
    var H = (boardApi && boardApi.h) || 240;
    var target = safeCell(boardApi, resolveTargetIdx(opts, 4), 4);
    var neighbors = getNeighborIndices(target.idx);
    var pal = getPal(boardApi, opts.phase);
    var useCanon = opts.canonPalette !== false;

    // 默认原著黑棺经典紫黑/暗紫红高对比；opts.canonPalette === false 时无缝切换 9 大相位 pal 三色槽
    var colDeep = '#06050B';
    var colViolet = useCanon ? '#5B189A' : pal.deep;
    var colMagenta = useCanon ? '#B84DFF' : pal.primary;
    var colCrimson = useCanon ? '#FF1F4B' : pal.primary;
    var colCore = useCanon ? '#F8F4FF' : pal.core;

    // 阶段 3 末段嵌入 ~80ms 顿帧感 (t in 0.68..0.723)
    var inHitstop = rawT >= 0.68 && rawT < 0.723;
    var t = hitstopWarp(rawT, 0.68, 0.723);

    // -----------------------------------------------------------------------
    // 1) 咏唱禁锢 (0 ~ 0.24)：目标格深渊灵压池 + 紫红重力波纹 + 邻格扩散 + 侧边竖向咏唱印记
    // -----------------------------------------------------------------------
    if (t < 0.24) {
      var p1 = seg(t, 0, 0.24);
      var e1 = easeOutCubic(p1);
      var rPool = Math.min(target.w, target.h) * (0.34 + e1 * 0.42);

      once(st, 'chantPulse', function () {
        if (boardApi && boardApi.pulseCell) {
          boardApi.pulseCell(target.idx, colViolet, 420);
          for (var ni = 0; ni < neighbors.length; ni++) {
            boardApi.pulseCell(neighbors[ni], colMagenta, 280);
          }
        }
      });

      ctx.save();
      // 暗黑深渊灵压池
      glow(ctx, boardApi, target.cx, target.cy + target.h * 0.14, rPool * 1.45, colViolet, 0.78 * e1);
      ctx.globalAlpha = 0.88 * e1;
      ctx.fillStyle = colDeep;
      ctx.beginPath();
      ctx.ellipse(target.cx, target.cy + target.h * 0.16, rPool * 1.05, rPool * 0.42, 0, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = colMagenta;
      ctx.lineWidth = lwScale(boardApi, 2.2);
      ctx.stroke();

      // 地面透视六芒灵压阵 + 6 道暗紫重力柱（原著黑棺灵魂细节）
      var hexY = target.cy + target.h * 0.16;
      var hexR = rPool * 1.12;
      var hexRot = p1 * 0.9;
      for (var triH = 0; triH < 2; triH++) {
        ctx.beginPath();
        for (var hk = 0; hk <= 3; hk++) {
          var ha = hexRot + triH * (Math.PI / 3) + (hk % 3) * (TAU / 3);
          var hx = target.cx + Math.cos(ha) * hexR;
          var hy = hexY + Math.sin(ha) * hexR * 0.42;
          if (hk === 0) ctx.moveTo(hx, hy); else ctx.lineTo(hx, hy);
        }
        ctx.strokeStyle = colDeep;
        ctx.lineWidth = lwScale(boardApi, 3.6);
        ctx.stroke();
        ctx.strokeStyle = triH === 0 ? colMagenta : colCrimson;
        ctx.lineWidth = lwScale(boardApi, 1.8);
        ctx.stroke();
      }
      var pilH = Math.max(target.h * 1.35, H * 0.62) * e1;
      for (var gp = 0; gp < 6; gp++) {
        var ga = hexRot + (gp / 6) * TAU;
        var gx = target.cx + Math.cos(ga) * hexR;
        var gy = hexY + Math.sin(ga) * hexR * 0.42;
        if (boardApi && typeof boardApi.drawSoftPillar === 'function') {
          boardApi.drawSoftPillar(ctx, gx, gy - pilH, gx, gy, lwScale(boardApi, 8.5), gp % 2 === 0 ? colMagenta : colViolet, 0.78 * e1);
        } else {
          ctx.globalAlpha = 0.62 * e1;
          ctx.strokeStyle = gp % 2 === 0 ? colMagenta : colViolet;
          ctx.lineWidth = lwScale(boardApi, 5.5);
          ctx.beginPath(); ctx.moveTo(gx, gy - pilH); ctx.lineTo(gx, gy); ctx.stroke();
        }
      }
      ctx.globalAlpha = 0.88 * e1;

      // 暗紫红重力扭曲同心波纹（波及邻格）
      for (var wv = 0; wv < 3; wv++) {
        var wp = (p1 * 1.4 + wv * 0.32) % 1;
        var wr = Math.max(target.w, target.h) * (0.38 + wp * 1.35);
        ctx.globalAlpha = (1 - wp) * 0.82;
        ctx.strokeStyle = wv === 1 ? colCrimson : colMagenta;
        ctx.lineWidth = lwScale(boardApi, wv === 0 ? 2.4 : 1.5);
        ctx.beginPath();
        ctx.ellipse(target.cx, target.cy + target.h * 0.14, wr, wr * 0.44, 0, 0, TAU);
        ctx.stroke();
      }

      // 目标格四角黑底紫边封锁折角
      var br = Math.min(target.w, target.h) * 0.22 * e1;
      ctx.globalAlpha = 0.92 * e1;
      ctx.strokeStyle = colMagenta;
      ctx.lineWidth = lwScale(boardApi, 2.6);
      ctx.beginPath();
      ctx.moveTo(target.x + 2, target.y + 2 + br); ctx.lineTo(target.x + 2, target.y + 2); ctx.lineTo(target.x + 2 + br, target.y + 2);
      ctx.moveTo(target.x + target.w - 2 - br, target.y + 2); ctx.lineTo(target.x + target.w - 2, target.y + 2); ctx.lineTo(target.x + target.w - 2, target.y + 2 + br);
      ctx.moveTo(target.x + 2, target.y + target.h - 2 - br); ctx.lineTo(target.x + 2, target.y + target.h - 2); ctx.lineTo(target.x + 2 + br, target.y + target.h - 2);
      ctx.moveTo(target.x + target.w - 2 - br, target.y + target.h - 2); ctx.lineTo(target.x + target.w - 2, target.y + target.h - 2); ctx.lineTo(target.x + target.w - 2, target.y + target.h - 2 - br);
      ctx.stroke();
      ctx.restore();
    }

    // 侧边竖向咏唱印记「破道之九十 · 黑棺」（0 ~ 0.30，避开目标核心格）
    if (t < 0.30) {
      var sealIn = easeOutExpo(seg(t, 0.02, 0.14));
      var sealOut = 1 - easeInCubic(seg(t, 0.22, 0.30));
      var sealA = sealIn * sealOut;
      if (sealA > 0.02) {
        var placeRight = target.cx < W * 0.5;
        var sw = compact ? 30 : 38;
        var sh = Math.min(H - 16, compact ? 156 : 196);
        var sx = placeRight ? (W - sw - 10) : 10;
        var sy = clamp(H * 0.5 - sh * 0.5, 8, Math.max(8, H - sh - 8));
        var fSize = compact ? 12 : 15;
        var sealLw = lwScale(boardApi, 2.2);
        var sealKey = 'kurohitsugi_seal|' + sw + '|' + sh + '|' + fSize + '|' + colDeep + '|' + colMagenta + '|' + colCrimson + '|' + colCore + '|' + (compact ? '1' : '0');
        var sealRec = (boardApi && typeof boardApi.getCachedCanvas === 'function')
          ? boardApi.getCachedCanvas(sealKey, sw + 4, sh + 4, compact ? 1.5 : 2, function (octx) {
            octx.fillStyle = colDeep;
            octx.fillRect(2, 2, sw, sh);
            octx.strokeStyle = colMagenta;
            octx.lineWidth = sealLw;
            octx.strokeRect(2, 2, sw, sh);
            octx.fillStyle = colCrimson;
            octx.fillRect(2, 2, sw, 4);
            octx.fillRect(2, 2 + sh - 4, sw, 4);
            var chars = ['破', '道', '之', '九', '十', '·', '黑', '棺'];
            var stepY = (sh - 20) / chars.length;
            octx.font = '900 ' + fSize + 'px "Songti SC","Noto Serif SC",serif';
            octx.textAlign = 'center';
            octx.textBaseline = 'middle';
            for (var ci = 0; ci < chars.length; ci++) {
              octx.fillStyle = ci >= 6 ? colCore : '#E9D5FF';
              octx.fillText(chars[ci], 2 + sw * 0.5, 2 + 12 + stepY * (ci + 0.5));
            }
          })
          : null;
        if (sealRec && sealRec.canvas) {
          var prevAlpha = ctx.globalAlpha;
          ctx.globalAlpha = prevAlpha * sealA;
          ctx.drawImage(sealRec.canvas, sx - 2, sy - 2, sealRec.cssW, sealRec.cssH);
          ctx.globalAlpha = prevAlpha;
        } else {
          ctx.save();
          ctx.globalAlpha = sealA;
          ctx.fillStyle = colDeep;
          ctx.fillRect(sx, sy, sw, sh);
          ctx.strokeStyle = colMagenta;
          ctx.lineWidth = sealLw;
          ctx.strokeRect(sx, sy, sw, sh);
          // 顶底绯红锐边
          ctx.fillStyle = colCrimson;
          ctx.fillRect(sx, sy, sw, 4);
          ctx.fillRect(sx, sy + sh - 4, sw, 4);

          var chars = ['破', '道', '之', '九', '十', '·', '黑', '棺'];
          var stepY = (sh - 20) / chars.length;
          ctx.font = '900 ' + fSize + 'px "Songti SC","Noto Serif SC",serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          for (var ci = 0; ci < chars.length; ci++) {
            ctx.fillStyle = ci >= 6 ? colCore : '#E9D5FF';
            ctx.fillText(chars[ci], sx + sw * 0.5, sy + 12 + stepY * (ci + 0.5));
          }
          ctx.restore();
        }
      }
    }

    // -----------------------------------------------------------------------
    // 2) 3D 巨棺合拢 (0.24 ~ 0.56) + 贯棺前保持实体 (0.56 ~ 0.82)
    // -----------------------------------------------------------------------
    if (t >= 0.20 && t < 0.84) {
      var dimEnv = t < 0.78
        ? easeOutCubic(seg(t, 0.20, 0.30))
        : (1 - easeInCubic(seg(t, 0.78, 0.84)));

      // 非目标格压暗 58%，挖空真实目标格保留棋盘立体空间感
      if (dimEnv > 0.01) {
        var pad = 6;
        ctx.save();
        ctx.fillStyle = 'rgba(5,4,11,' + (0.58 * dimEnv).toFixed(3) + ')';
        ctx.beginPath();
        ctx.rect(0, 0, W, H);
        ctx.rect(
          Math.max(0, target.x - pad),
          Math.max(0, target.y - pad),
          target.w + pad * 2,
          target.h + pad * 2
        );
        ctx.fill('evenodd');
        ctx.restore();
      }
    }

    // 周围格重力下压碎石尘效 (0.24 ~ 0.58，合批 1 次 fill + 1 次 stroke)
    if (t >= 0.24 && t < 0.58) {
      var gp = seg(t, 0.24, 0.58);
      var gFade = Math.sin(gp * Math.PI);
      var pebbles = compact ? 3 : 5;
      var psz = compact ? 2.8 : 4.0;
      ctx.save();
      ctx.globalAlpha = 0.85 * gFade;
      ctx.beginPath();
      for (var ni2 = 0; ni2 < neighbors.length; ni2++) {
        var nb = safeCell(boardApi, neighbors[ni2], target.idx);
        for (var pk = 0; pk < pebbles; pk++) {
          var px = nb.cx + (seeded(ni2 * 19 + pk * 7) - 0.5) * nb.w * 0.72;
          var py = nb.cy - nb.h * 0.16 + gp * nb.h * 0.36;
          ctx.rect(px - psz * 0.6, py - psz * 0.4, psz * 1.2, psz * 0.8);
        }
      }
      ctx.fillStyle = colDeep;
      ctx.fill();
      ctx.strokeStyle = colMagenta;
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();
    }

    // 3D 透视巨棺体（0.24 ~ 0.82）
    if (t >= 0.24 && t < 0.82) {
      var pRise = easeOutCubic(seg(t, 0.24, 0.42));
      var pClose = easeInCubic(seg(t, 0.30, 0.55));
      var spread = lerp(0.92, 0.0, pClose);
      var boxHalfW = 0.64;
      var boxHalfD = 0.54;
      var floorY = 0.92;
      var boxTop = lerp(floorY - 0.08, -1.78, pRise);
      var yaw = 0.52 + seg(t, 0.24, 0.82) * 0.28;
      var fov = Math.min(target.w, target.h) * 2.15;
      var camZ = 4.6;
      var anchorY = target.cy + target.h * 0.08;

      var walls = [
        { nx: 0, nz: 1, pts: [[-boxHalfW, boxTop, boxHalfD + spread], [boxHalfW, boxTop, boxHalfD + spread], [boxHalfW, floorY, boxHalfD + spread], [-boxHalfW, floorY, boxHalfD + spread]] },
        { nx: 0, nz: -1, pts: [[boxHalfW, boxTop, -boxHalfD - spread], [-boxHalfW, boxTop, -boxHalfD - spread], [-boxHalfW, floorY, -boxHalfD - spread], [boxHalfW, floorY, -boxHalfD - spread]] },
        { nx: 1, nz: 0, pts: [[boxHalfW + spread, boxTop, boxHalfD], [boxHalfW + spread, boxTop, -boxHalfD], [boxHalfW + spread, floorY, -boxHalfD], [boxHalfW + spread, floorY, boxHalfD]] },
        { nx: -1, nz: 0, pts: [[-boxHalfW - spread, boxTop, -boxHalfD], [-boxHalfW - spread, boxTop, boxHalfD], [-boxHalfW - spread, floorY, boxHalfD], [-boxHalfW - spread, floorY, -boxHalfD]] }
      ];

      var cosY = Math.cos(yaw), sinY = Math.sin(yaw);
      var projWalls = _COFFIN_WALL_BUF;
      for (var wi = 0; wi < 4; wi++) {
        var wl = walls[wi], slot = projWalls[wi], zSum = 0;
        for (var pi = 0; pi < 4; pi++) {
          var wp = wl.pts[pi];
          _projRotYInto(slot.pts[pi], wp[0], wp[1], wp[2], cosY, sinY, target.cx, anchorY, fov, camZ);
          zSum += slot.pts[pi].z;
        }
        slot.avgZ = zSum * 0.25;
        slot.shade = 0.5 + 0.5 * (-wl.nx * sinY + wl.nz * cosY);
      }
      projWalls.sort(_cmpAvgZDesc);

      var rW = boxHalfW + spread * 0.5, rD = boxHalfD + spread * 0.5;
      var projRoof = _COFFIN_ROOF_BUF;
      _projRotYInto(projRoof[0], -rW, boxTop, rD, cosY, sinY, target.cx, anchorY, fov, camZ);
      _projRotYInto(projRoof[1], rW, boxTop, rD, cosY, sinY, target.cx, anchorY, fov, camZ);
      _projRotYInto(projRoof[2], rW, boxTop, -rD, cosY, sinY, target.cx, anchorY, fov, camZ);
      _projRotYInto(projRoof[3], -rW, boxTop, -rD, cosY, sinY, target.cx, anchorY, fov, camZ);

      if (pClose >= 0.96) {
        once(st, 'coffinSlam', function () {
          if (boardApi && boardApi.shakeBoard) boardApi.shakeBoard(3.6, 140);
          if (boardApi && boardApi.pulseCell) boardApi.pulseCell(target.idx, colMagenta, 260);
        });
      }

      ctx.save();
      glow(ctx, boardApi, target.cx, target.cy, Math.max(target.w, target.h) * 1.15, colViolet, 0.65);

      for (var dwi = 0; dwi < projWalls.length; dwi++) {
        var rw = projWalls[dwi];
        var wp2 = rw.pts;
        ctx.beginPath();
        ctx.moveTo(wp2[0].x, wp2[0].y);
        ctx.lineTo(wp2[1].x, wp2[1].y);
        ctx.lineTo(wp2[2].x, wp2[2].y);
        ctx.lineTo(wp2[3].x, wp2[3].y);
        ctx.closePath();

        var lum = Math.round(7 + rw.shade * 14);
        ctx.fillStyle = 'rgba(' + (lum + 6) + ',' + lum + ',' + (lum + 18) + ',0.94)';
        ctx.fill();
        ctx.strokeStyle = rw.shade > 0.55 ? colMagenta : colViolet;
        ctx.lineWidth = lwScale(boardApi, rw.shade > 0.55 ? 2.2 : 1.4);
        ctx.stroke();

        // 竖向紫红能量刻槽
        var mxTop = (wp2[0].x + wp2[1].x) * 0.5;
        var myTop = (wp2[0].y + wp2[1].y) * 0.5;
        var mxBot = (wp2[3].x + wp2[2].x) * 0.5;
        var myBot = (wp2[3].y + wp2[2].y) * 0.5;
        ctx.beginPath();
        ctx.moveTo(mxTop, myTop);
        ctx.lineTo(mxBot, myBot);
        ctx.strokeStyle = rw.shade > 0.5 ? hexToRgba(colCrimson, 0.72) : hexToRgba(colMagenta, 0.42);
        ctx.lineWidth = lwScale(boardApi, 1.3);
        ctx.stroke();
      }

      // 绘制 3D 顶面（合拢后封顶压实）
      if (pRise > 0.35) {
        ctx.beginPath();
        ctx.moveTo(projRoof[0].x, projRoof[0].y);
        ctx.lineTo(projRoof[1].x, projRoof[1].y);
        ctx.lineTo(projRoof[2].x, projRoof[2].y);
        ctx.lineTo(projRoof[3].x, projRoof[3].y);
        ctx.closePath();
        ctx.fillStyle = '#090612';
        ctx.fill();
        ctx.strokeStyle = colCore;
        ctx.lineWidth = lwScale(boardApi, 1.5);
        ctx.stroke();
      }
      ctx.restore();
    }

    // -----------------------------------------------------------------------
    // 3) 千刃贯棺与重力坍塌 (0.56 ~ 0.82)
    // -----------------------------------------------------------------------
    if (t >= 0.56 && t < 0.82) {
      var p3 = seg(t, 0.56, 0.82);
      var blades = compact ? 16 : 24;
      var spanR = Math.max(target.w, target.h) * 1.45;

      if (p3 >= 0.36) {
        once(st, 'coffinPierceHit', function () {
          if (boardApi && boardApi.triggerHitFrame) {
            boardApi.triggerHitFrame(function () {
              if (boardApi.hitstop) boardApi.hitstop(80, 0.22);
              if (boardApi.shakeBoard) boardApi.shakeBoard(6, 260, 0, 1);
              if (boardApi.pulseCell) {
                boardApi.pulseCell(target.idx, '#FFFFFF', 320);
                for (var ni3 = 0; ni3 < neighbors.length; ni3++) {
                  boardApi.pulseCell(neighbors[ni3], colCrimson, 220);
                }
              }
              if (boardApi.nudgeUnit) {
                boardApi.nudgeUnit(opts.targetUnitId || target.idx, 0, 10, 200);
              }
              if (typeof opts.onImpact === 'function') opts.onImpact();
            });
          }
        });
      }

      ctx.save();
      // 18~24 道紫红与炽白芯灵压长刃合批为 3 次 stroke（48 draws -> 3 draws）
      var segsA = [];
      var segsB = [];
      for (var bi = 0; bi < blades; bi++) {
        var bDelay = (bi % 6) * 0.055;
        var bp = clamp01((p3 - bDelay) / 0.45);
        if (bp <= 0) continue;
        var ang = (bi / blades) * TAU + seeded(bi * 13) * 0.25;
        var outerR = spanR * (0.95 + seeded(bi * 29) * 0.45);
        var innerR = target.w * 0.14;
        var curTipR = lerp(outerR, innerR, easeOutExpo(bp));
        var curTailR = lerp(outerR + 28, curTipR + 36, bp);
        var cosB = Math.cos(ang);
        var sinB = Math.sin(ang);
        var x1 = target.cx + cosB * curTailR;
        var y1 = target.cy + sinB * curTailR;
        var x2 = target.cx + cosB * curTipR;
        var y2 = target.cy + sinB * curTipR;
        if (bi % 2 === 0) segsA.push(x1, y1, x2, y2);
        else segsB.push(x1, y1, x2, y2);
      }
      if (segsA.length) {
        ctx.beginPath();
        for (var ai2 = 0; ai2 < segsA.length; ai2 += 4) { ctx.moveTo(segsA[ai2], segsA[ai2 + 1]); ctx.lineTo(segsA[ai2 + 2], segsA[ai2 + 3]); }
        ctx.strokeStyle = colCrimson;
        ctx.lineWidth = lwScale(boardApi, 4.2);
        ctx.stroke();
      }
      if (segsB.length) {
        ctx.beginPath();
        for (var bi2 = 0; bi2 < segsB.length; bi2 += 4) { ctx.moveTo(segsB[bi2], segsB[bi2 + 1]); ctx.lineTo(segsB[bi2 + 2], segsB[bi2 + 3]); }
        ctx.strokeStyle = colMagenta;
        ctx.lineWidth = lwScale(boardApi, 4.2);
        ctx.stroke();
      }
      if (segsA.length || segsB.length) {
        ctx.beginPath();
        for (var ai3 = 0; ai3 < segsA.length; ai3 += 4) { ctx.moveTo(segsA[ai3], segsA[ai3 + 1]); ctx.lineTo(segsA[ai3 + 2], segsA[ai3 + 3]); }
        for (var bi3 = 0; bi3 < segsB.length; bi3 += 4) { ctx.moveTo(segsB[bi3], segsB[bi3 + 1]); ctx.lineTo(segsB[bi3 + 2], segsB[bi3 + 3]); }
        ctx.strokeStyle = colCore;
        ctx.lineWidth = lwScale(boardApi, 1.5);
        ctx.stroke();
      }

      // 巨棺表面撕开炽白紫红十字大裂纹
      if (p3 >= 0.30) {
        var cp = easeOutExpo(seg(p3, 0.30, 0.72));
        var crossW = target.w * 0.78 * cp;
        var crossH = target.h * 1.18 * cp;
        ctx.strokeStyle = colDeep;
        ctx.lineWidth = lwScale(boardApi, 9.5);
        ctx.beginPath();
        ctx.moveTo(target.cx - crossW, target.cy); ctx.lineTo(target.cx + crossW, target.cy);
        ctx.moveTo(target.cx, target.cy - crossH); ctx.lineTo(target.cx, target.cy + crossH);
        ctx.stroke();

        ctx.strokeStyle = colMagenta;
        ctx.lineWidth = lwScale(boardApi, 5.5);
        ctx.stroke();

        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = lwScale(boardApi, 2.2);
        ctx.stroke();
      }

      // 80ms 顿帧目标格局部强反差闪帧 + 高对比十字贯束（不糊全屏血条）
      if (inHitstop) {
        var flashDark = rawT >= 0.70;
        ctx.globalAlpha = 0.28;
        ctx.fillStyle = flashDark ? '#05040B' : '#FFFFFF';
        ctx.fillRect(target.x - target.w * 0.25, target.y - target.h * 0.2, target.w * 1.5, target.h * 1.4);
        ctx.globalAlpha = 0.94;
        ctx.fillStyle = flashDark ? '#FFFFFF' : '#05040B';
        ctx.fillRect(target.cx - 4, 0, 8, H);
        ctx.fillRect(0, target.cy - 4, W, 8);
      }
      ctx.restore();
    }

    // -----------------------------------------------------------------------
    // 4) 崩碎归寂 (0.82 ~ 1.0)：16+ 块黑曜石碎块飞溅至邻格 + 3 回合 scorch + shard 残痕
    // -----------------------------------------------------------------------
    if (t >= 0.82) {
      var p4 = seg(t, 0.82, 1.0);
      var e4 = easeOutCubic(p4);
      var fade4 = 1 - easeInCubic(seg(p4, 0.55, 1.0));
      var shards = compact ? 16 : 22;

      once(st, 'coffinShatterDecal', function () {
        if (boardApi && boardApi.setTileDecal) {
          boardApi.setTileDecal(target.idx, 'scorch', 3, colViolet);
          boardApi.setTileDecal(target.idx, 'shard', 3, colMagenta);
          for (var ni4 = 0; ni4 < neighbors.length; ni4++) {
            boardApi.setTileDecal(neighbors[ni4], ni4 % 2 === 0 ? 'shard' : 'scorch', 3, colViolet);
          }
        }
      });

      ctx.save();
      glow(ctx, boardApi, target.cx, target.cy, target.w * (0.9 + e4 * 0.55), colMagenta, 0.55 * fade4);
      ctx.globalAlpha = fade4;
      for (var si = 0; si < shards; si++) {
        var sAng = (si / shards) * TAU + seeded(si * 37) * 0.35;
        var sDist = (target.w * 0.25) + e4 * target.w * (0.85 + seeded(si * 53) * 0.95);
        var grav = p4 * p4 * target.h * 0.55;
        var sx2 = target.cx + Math.cos(sAng) * sDist;
        var sy2 = target.cy + Math.sin(sAng) * sDist * 0.76 + grav;
        var rot = sAng + p4 * (seeded(si * 71) - 0.5) * 6;
        var sz = (compact ? 6 : 8.5) * (0.7 + seeded(si * 89) * 0.65);
        var cs = Math.cos(rot), sn = Math.sin(rot);

        ctx.beginPath();
        ctx.moveTo(sx2 + cs * sz, sy2 + sn * sz);
        ctx.lineTo(sx2 - sn * sz * 0.72, sy2 + cs * sz * 0.65);
        ctx.lineTo(sx2 - cs * sz * 0.85, sy2 - sn * sz * 0.78);
        ctx.lineTo(sx2 + sn * sz * 0.55, sy2 - cs * sz * 0.5);
        ctx.closePath();
        ctx.fillStyle = si % 3 === 0 ? '#180B29' : colDeep;
        ctx.fill();
        ctx.strokeStyle = si % 4 === 0 ? colCore : colMagenta;
        ctx.lineWidth = lwScale(boardApi, 1.5);
        ctx.stroke();
      }
      ctx.restore();
    }
  }
  recipeKurohitsugiCoffin.defaultDuration = 1850;

  // =========================================================================
  // 二、hogyoku_transcend（崩玉 · 终焉破茧，1800ms）
  // =========================================================================
  function recipeHogyokuTranscend(ctx, boardApi, rawT, opts) {
    opts = opts || {};
    var st = getPlayState(opts, rawT);
    var compact = !!(boardApi && boardApi.isCompact);
    var W = (boardApi && boardApi.w) || 640;
    var H = (boardApi && boardApi.h) || 240;
    var caster = safeCell(boardApi, opts.fromCell != null ? opts.fromCell : 1, 1);
    var target = safeCell(boardApi, resolveTargetIdx(opts, 4), 4);
    var neighbors = getNeighborIndices(target.idx);
    var allCells = (rawT < 0.56) ? getAllCells(boardApi) : null;
    var pal = getPal(boardApi, opts.phase);
    var useCanon = opts.canonPalette !== false;
    var preloadedPortrait = loadPortrait(opts && opts.portraitUrl);

    // 默认原著崩玉经典深靛蓝 / 紫罗兰 / 青白；opts.canonPalette === false 时无缝切换 9 大相位 pal 三色槽
    var colIndigo = useCanon ? '#312E81' : pal.deep;
    var colViolet = useCanon ? '#7C3AED' : pal.primary;
    var colCyan = useCanon ? '#38BDF8' : pal.core;
    var colWhite = '#F5F3FF';
    var colInk = '#070812';

    // 阶段 3 嵌入 ~75ms 顿帧感 (t in 0.60..0.642)
    var inHitstop = rawT >= 0.60 && rawT < 0.642;
    var t = hitstopWarp(rawT, 0.60, 0.642);

    var orbX = caster.cx;
    var orbY = Math.max(24, caster.cy - caster.h * 0.28);
    var orbScale = Math.min(caster.w, caster.h) * 0.34;

    // -----------------------------------------------------------------------
    // 1) 崩玉悬核 (0 ~ 0.25)：深靛蓝/紫罗兰多面体发光宝玉核 + 外壳逐片裂开 + 9 格扩散同心波纹
    // -----------------------------------------------------------------------
    if (t < 0.25) {
      var p1 = seg(t, 0, 0.25);
      once(st, 'hogyokuRipple', function () {
        if (boardApi && boardApi.pulseCell) {
          for (var ai = 0; ai < allCells.length; ai++) {
            boardApi.pulseCell(allCells[ai].idx, colIndigo, 360);
          }
        }
      });

      ctx.save();
      // 全战盘 9 格扩散同心靛青灵压波纹
      for (var wv = 0; wv < 3; wv++) {
        var wp = clamp01((p1 * 1.25 - wv * 0.2));
        if (wp <= 0) continue;
        var wr = Math.max(W, H) * 0.78 * easeOutExpo(wp);
        ctx.globalAlpha = (1 - wp) * 0.78;
        ctx.strokeStyle = wv === 1 ? colCyan : colViolet;
        ctx.lineWidth = lwScale(boardApi, wv === 0 ? 2.6 : 1.5);
        ctx.beginPath();
        ctx.ellipse(orbX, orbY, wr, wr * 0.48, 0, 0, TAU);
        ctx.stroke();
      }
      ctx.restore();
    }

    // -----------------------------------------------------------------------
    // 2) 灵子汇聚与六翼晶阵 (0.25 ~ 0.55)：六翼 + 六芒星 + 9格灵子流线 + 0.42s Cut-in
    // -----------------------------------------------------------------------
    if (t >= 0.22 && t < 0.56) {
      var p2 = seg(t, 0.22, 0.56);
      var wingOpen = easeOutBack(seg(t, 0.25, 0.46));
      var wingFade = 1 - easeInCubic(seg(t, 0.50, 0.56));
      var wingSpan = caster.w * (0.95 + wingOpen * 0.72);

      ctx.save();
      // 9 格紫白灵子流线向崩玉汇聚（合批为 2 stroke + 1 fill）
      ctx.globalAlpha = 0.85 * wingFade;
      if (allCells && allCells.length) {
        var cEven = [];
        var cOdd = [];
        var dots = [];
        for (var ci = 0; ci < allCells.length; ci++) {
          var cCell = allCells[ci];
          var flow = (p2 * 1.8 + ci * 0.11) % 1;
          var eFlow = easeInCubic(flow);
          var ePrev = clamp01(eFlow - 0.14);
          var fx = lerp(cCell.cx, orbX, eFlow);
          var fy = lerp(cCell.cy, orbY, eFlow);
          var tx = lerp(cCell.cx, orbX, ePrev);
          var ty = lerp(cCell.cy, orbY, ePrev);
          if (ci % 2 === 0) cEven.push(tx, ty, fx, fy);
          else cOdd.push(tx, ty, fx, fy);
          dots.push(fx, fy);
        }
        ctx.lineWidth = lwScale(boardApi, 2.0);
        if (cEven.length) {
          ctx.beginPath();
          for (var e1 = 0; e1 < cEven.length; e1 += 4) { ctx.moveTo(cEven[e1], cEven[e1 + 1]); ctx.lineTo(cEven[e1 + 2], cEven[e1 + 3]); }
          ctx.strokeStyle = colCyan; ctx.stroke();
        }
        if (cOdd.length) {
          ctx.beginPath();
          for (var o1 = 0; o1 < cOdd.length; o1 += 4) { ctx.moveTo(cOdd[o1], cOdd[o1 + 1]); ctx.lineTo(cOdd[o1 + 2], cOdd[o1 + 3]); }
          ctx.strokeStyle = colViolet; ctx.stroke();
        }
        ctx.beginPath();
        for (var d1 = 0; d1 < dots.length; d1 += 2) ctx.rect(dots[d1] - 2, dots[d1 + 1] - 2, 4, 4);
        ctx.fillStyle = colWhite; ctx.fill();
      }

      // 六芒星裂阵（锚定施法格）
      var hexR = Math.min(caster.w, caster.h) * (0.58 + wingOpen * 0.28);
      var hexRot = p2 * 1.1;
      ctx.globalAlpha = 0.82 * wingFade;
      ctx.strokeStyle = colInk;
      ctx.lineWidth = lwScale(boardApi, 3.6);
      for (var tri = 0; tri < 2; tri++) {
        ctx.beginPath();
        for (var k = 0; k <= 3; k++) {
          var ha = hexRot + (tri * Math.PI / 3) + (k % 3) * (TAU / 3);
          var hx = caster.cx + Math.cos(ha) * hexR;
          var hy = caster.cy + Math.sin(ha) * hexR * 0.56;
          if (k === 0) ctx.moveTo(hx, hy); else ctx.lineTo(hx, hy);
        }
        ctx.stroke();
        ctx.strokeStyle = tri === 0 ? colCyan : colViolet;
        ctx.lineWidth = lwScale(boardApi, 1.8);
        ctx.stroke();
      }

      // 双侧三对（共六翼）发光晶体光翼
      ctx.globalAlpha = 0.9 * wingFade;
      for (var side = -1; side <= 1; side += 2) {
        for (var wIdx = 0; wIdx < 3; wIdx++) {
          var wAng = (-0.52 + wIdx * 0.34) * wingOpen;
          var len = wingSpan * (1.0 - wIdx * 0.16);
          var tipX = orbX + side * Math.cos(wAng) * len;
          var tipY = orbY + Math.sin(wAng) * len * 0.62 - (2 - wIdx) * 8;
          var midX = orbX + side * Math.cos(wAng) * len * 0.48;
          var midY = orbY + Math.sin(wAng) * len * 0.28 - 10;

          ctx.beginPath();
          ctx.moveTo(orbX + side * 6, orbY);
          ctx.lineTo(midX, midY);
          ctx.lineTo(tipX, tipY);
          ctx.lineTo(midX, midY + 9);
          ctx.closePath();
          ctx.fillStyle = wIdx === 0 ? colWhite : (wIdx === 1 ? colCyan : colViolet);
          ctx.fill();
          ctx.strokeStyle = colInk;
          ctx.lineWidth = lwScale(boardApi, 1.6);
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    // 3D 崩玉多面体核心（0 ~ 0.62 持续悬核，逐步破壳绽放）
    if (t < 0.62) {
      var yaw = t * 4.2;
      var pitch = 0.45 + t * 2.1;
      var crack = easeInCubic(seg(t, 0.08, 0.26)) * 0.48 + easeInCubic(seg(t, 0.46, 0.60)) * 0.55;
      var fovO = orbScale * 3.6;
      var camZO = 3.8;
      var coreBright = seg(t, 0.48, 0.60);

      var cyO = Math.cos(yaw), syO = Math.sin(yaw), cxO = Math.cos(pitch), sxO = Math.sin(pitch), crackK = crack * 0.45;
      var faces = _OCTA_FACE_BUF;
      for (var fi = 0; fi < 8; fi++) {
        var f = OCTA_FACES[fi], v0 = OCTA_VERTS[f[0]], v1 = OCTA_VERTS[f[1]], v2 = OCTA_VERTS[f[2]];
        var x0 = v0[0] * cyO + v0[2] * syO, z0t = -v0[0] * syO + v0[2] * cyO, y0 = v0[1] * cxO - z0t * sxO, z0 = v0[1] * sxO + z0t * cxO;
        var x1 = v1[0] * cyO + v1[2] * syO, z1t = -v1[0] * syO + v1[2] * cyO, y1 = v1[1] * cxO - z1t * sxO, z1 = v1[1] * sxO + z1t * cxO;
        var x2 = v2[0] * cyO + v2[2] * syO, z2t = -v2[0] * syO + v2[2] * cyO, y2 = v2[1] * cxO - z2t * sxO, z2 = v2[1] * sxO + z2t * cxO;
        var nx = (x0 + x1 + x2) / 3, ny = (y0 + y1 + y2) / 3, nz = (z0 + z1 + z2) / 3, fSlot = faces[fi];
        _projInto(fSlot.proj[0], x0 + nx * crackK, y0 + ny * crackK, z0 + nz * crackK, orbX, orbY, fovO, camZO);
        _projInto(fSlot.proj[1], x1 + nx * crackK, y1 + ny * crackK, z1 + nz * crackK, orbX, orbY, fovO, camZO);
        _projInto(fSlot.proj[2], x2 + nx * crackK, y2 + ny * crackK, z2 + nz * crackK, orbX, orbY, fovO, camZO);
        fSlot.avgZ = (fSlot.proj[0].z + fSlot.proj[1].z + fSlot.proj[2].z) / 3;
        fSlot.light = clamp01(0.45 + nz * 0.55);
      }
      faces.sort(_cmpAvgZDesc);

      ctx.save();
      glow(ctx, boardApi, orbX, orbY, orbScale * (1.8 + coreBright * 1.4), coreBright > 0.5 ? colWhite : colViolet, 0.85);

      // 三层 3D 透视倾斜同心环（带深色外衬，双模高对比）
      for (var rg = 0; rg < 3; rg++) {
        var rRad = orbScale * (1.38 + rg * 0.32);
        var rTilt = (rg - 1) * 0.55 + t * (rg % 2 === 0 ? 3.2 : -2.6);
        ctx.globalAlpha = 0.86;
        ctx.strokeStyle = colInk;
        ctx.lineWidth = lwScale(boardApi, 3.2 - rg * 0.4);
        ctx.beginPath();
        ctx.ellipse(orbX, orbY, rRad, rRad * 0.36, rTilt, 0, TAU);
        ctx.stroke();
        ctx.strokeStyle = rg === 1 ? colCyan : colViolet;
        ctx.lineWidth = lwScale(boardApi, 1.7 - rg * 0.25);
        ctx.stroke();
      }

      for (var df = 0; df < faces.length; df++) {
        var fc = faces[df];
        ctx.beginPath();
        ctx.moveTo(fc.proj[0].x, fc.proj[0].y);
        ctx.lineTo(fc.proj[1].x, fc.proj[1].y);
        ctx.lineTo(fc.proj[2].x, fc.proj[2].y);
        ctx.closePath();
        ctx.fillStyle = coreBright > 0.6 ? colWhite : (fc.light > 0.6 ? colCyan : (fc.light > 0.35 ? colViolet : colIndigo));
        ctx.fill();
        ctx.strokeStyle = colInk;
        ctx.lineWidth = lwScale(boardApi, 1.5);
        ctx.stroke();
      }

      // 初段格心白茧裂开剥离（0 ~ 0.28）露出旋转宝玉核
      if (t < 0.28) {
        var peel = easeInCubic(seg(t, 0.06, 0.28));
        var shellA = 1 - peel;
        var shellR = orbScale * 1.06;
        ctx.globalAlpha = 0.92 * shellA;
        for (var sideC = -1; sideC <= 1; sideC += 2) {
          var oxC = orbX + sideC * peel * orbScale * 1.15;
          ctx.beginPath();
          ctx.arc(oxC, orbY, shellR, sideC < 0 ? Math.PI * 0.5 : -Math.PI * 0.5, sideC < 0 ? Math.PI * 1.5 : Math.PI * 0.5);
          ctx.closePath();
          ctx.fillStyle = colWhite;
          ctx.fill();
          ctx.strokeStyle = colInk;
          ctx.lineWidth = lwScale(boardApi, 2.0);
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    // 0.42s 窄幅全彩角色差分 Cut-in（0.25 ~ 0.483，绝不遮挡核心格）
    if (t >= 0.25 && t < 0.49) {
      var cutP = seg(t, 0.25, 0.49);
      var slideIn = easeOutExpo(seg(cutP, 0, 0.28));
      var slideOut = 1 - easeInCubic(seg(cutP, 0.76, 1));
      var ca = slideIn * slideOut;
      if (ca > 0.02) {
        var boxW = Math.min(244, Math.max(148, W * 0.35));
        var boxH = Math.min(52, Math.max(36, H * 0.24));
        var slant = 13;
        var dockRight = target.cx < W * 0.5;
        var finalX = dockRight ? (W - boxW - 10) : 10;
        var bx = dockRight ? lerp(W + 18, finalX, slideIn) : lerp(-boxW - 18, finalX, slideIn);
        var overlapsTop = (finalX < target.x + target.w + 6) && (finalX + boxW > target.x - 6) && (8 + boxH > target.y - 6);
        var by = overlapsTop ? Math.max(8, H - boxH - 8) : 8;

        ctx.save();
        ctx.globalAlpha = ca;
        ctx.beginPath();
        ctx.moveTo(bx + slant, by);
        ctx.lineTo(bx + boxW, by);
        ctx.lineTo(bx + boxW - slant, by + boxH);
        ctx.lineTo(bx, by + boxH);
        ctx.closePath();
        ctx.fillStyle = colInk;
        ctx.fill();
        ctx.clip();

        ctx.fillStyle = colViolet;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + boxH * 1.32, by);
        ctx.lineTo(bx + boxH * 1.08, by + boxH);
        ctx.lineTo(bx, by + boxH);
        ctx.closePath();
        ctx.fill();

        var thumbS = boxH - 4;
        if (preloadedPortrait && preloadedPortrait.complete && preloadedPortrait.naturalWidth > 0) {
          var iw = preloadedPortrait.naturalWidth || 1;
          var ih = preloadedPortrait.naturalHeight || 1;
          var sc = Math.max(thumbS / iw, thumbS / ih);
          ctx.drawImage(preloadedPortrait, bx + 10 + (thumbS - iw * sc) * 0.5, by + 2 + (thumbS - ih * sc) * 0.16, iw * sc, ih * sc);
        } else {
          // 无图相位晶纹兜底
          var emX = bx + boxH * 0.64, emY = by + boxH * 0.5, emR = boxH * 0.32;
          ctx.beginPath();
          ctx.moveTo(emX, emY - emR); ctx.lineTo(emX + emR, emY);
          ctx.lineTo(emX, emY + emR); ctx.lineTo(emX - emR, emY);
          ctx.closePath();
          ctx.fillStyle = colIndigo;
          ctx.fill();
          ctx.strokeStyle = colCyan;
          ctx.lineWidth = 1.8;
          ctx.stroke();
        }

        var tx2 = bx + boxH * 1.4;
        var label = String((opts && opts.skillName) || '崩玉·终焉破茧').slice(0, 12);
        var labelFont2 = '900 ' + Math.max(11, Math.round(boxH * 0.34)) + 'px "Songti SC","PingFang SC",serif';
        var tagText2 = pal.enTag || 'HOGYOKU // TRANSCEND';
        var tagFont2 = '700 ' + Math.max(8, Math.round(boxH * 0.19)) + 'px Consolas,monospace';
        if (boardApi && typeof boardApi.drawTextStamp === 'function') {
          boardApi.drawTextStamp(ctx, { text: label, x: tx2, y: by + boxH * 0.42, font: labelFont2, fill: colWhite, align: 'left', baseline: 'middle' });
          boardApi.drawTextStamp(ctx, { text: tagText2, x: tx2, y: by + boxH * 0.76, font: tagFont2, fill: colCyan, align: 'left', baseline: 'middle' });
        } else {
          ctx.fillStyle = colWhite;
          ctx.font = labelFont2;
          ctx.textAlign = 'left';
          ctx.textBaseline = 'middle';
          ctx.fillText(label, tx2, by + boxH * 0.42);
          ctx.fillStyle = colCyan;
          ctx.font = tagFont2;
          ctx.fillText(tagText2, tx2, by + boxH * 0.76);
        }
        ctx.restore();

        // 外硬边轮廓（深色外衬 + 青白亮边，确保浅色战盘同样清晰锐利）
        ctx.beginPath();
        ctx.moveTo(bx + slant, by);
        ctx.lineTo(bx + boxW, by);
        ctx.lineTo(bx + boxW - slant, by + boxH);
        ctx.lineTo(bx, by + boxH);
        ctx.closePath();
        ctx.strokeStyle = hexToRgba(colInk, ca * 0.9);
        ctx.lineWidth = 3.2;
        ctx.stroke();
        ctx.strokeStyle = hexToRgba(colCyan, ca);
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }
    }

    // -----------------------------------------------------------------------
    // 3) 终焉灵压解放 (0.55 ~ 0.82)：纯白骤亮 -> 1帧白紫闪帧+75ms顿帧 -> 通天光柱与六向晶芒射线
    // -----------------------------------------------------------------------
    if (t >= 0.55 && t < 0.82) {
      var p3 = seg(t, 0.55, 0.82);
      var beamFade = p3 < 0.65 ? 1 : (1 - seg(p3, 0.65, 1.0));

      if (p3 >= 0.18) {
        once(st, 'hogyokuBurstHit', function () {
          if (boardApi && boardApi.triggerHitFrame) {
            boardApi.triggerHitFrame(function () {
              if (boardApi.shakeBoard) boardApi.shakeBoard(6, 240);
              if (boardApi.pulseCell) {
                boardApi.pulseCell(target.idx, '#FFFFFF', 320);
                for (var ni5 = 0; ni5 < neighbors.length; ni5++) {
                  boardApi.pulseCell(neighbors[ni5], colCyan, 240);
                }
              }
              if (boardApi.nudgeUnit) {
                var dir = target.cx >= caster.cx ? 1 : -1;
                boardApi.nudgeUnit(opts.targetUnitId || target.idx, dir * 12, -3, 210);
              }
              if (typeof opts.onImpact === 'function') opts.onImpact();
            });
          }
        });
      }

      ctx.save();
      // 通天多层紫青白灵压光柱（共享 128x2 预烘软光带，废除硬边 fillRect）
      var pilW = target.w * (0.48 + Math.sin(p3 * Math.PI) * 0.46);
      glow(ctx, boardApi, target.cx, target.cy, Math.max(target.w, target.h) * 1.45, colViolet, 0.85 * beamFade);
      if (boardApi && typeof boardApi.drawSoftPillar === 'function') {
        boardApi.drawSoftPillar(ctx, target.cx, 0, target.cx, H, pilW * 1.05, colViolet, 0.90 * beamFade);
        boardApi.drawSoftPillar(ctx, target.cx, 0, target.cx, H, pilW * 0.56, colCyan, 0.95 * beamFade);
      } else {
        ctx.globalAlpha = 0.72 * beamFade;
        ctx.strokeStyle = colViolet; ctx.lineWidth = pilW * 0.9;
        ctx.beginPath(); ctx.moveTo(target.cx, 0); ctx.lineTo(target.cx, H); ctx.stroke();
        ctx.globalAlpha = 0.92 * beamFade;
        ctx.strokeStyle = colCyan; ctx.lineWidth = pilW * 0.4;
        ctx.beginPath(); ctx.moveTo(target.cx, 0); ctx.lineTo(target.cx, H); ctx.stroke();
      }

      // 六向晶芒射线合批绘制（18 draws -> 4 draws）
      var rayLen = Math.max(target.w, target.h) * (1.2 + easeOutExpo(p3) * 1.55);
      var rEven = [];
      var rOdd = [];
      for (var ri2 = 0; ri2 < 6; ri2++) {
        var ra = (ri2 / 6) * TAU + p3 * 0.35;
        var rx = target.cx + Math.cos(ra) * rayLen;
        var ry = target.cy + Math.sin(ra) * rayLen * 0.78;
        if (ri2 % 2 === 0) rEven.push(rx, ry);
        else rOdd.push(rx, ry);
      }
      ctx.beginPath();
      for (var r1 = 0; r1 < rEven.length; r1 += 2) { ctx.moveTo(target.cx, target.cy); ctx.lineTo(rEven[r1], rEven[r1 + 1]); }
      for (var r2 = 0; r2 < rOdd.length; r2 += 2) { ctx.moveTo(target.cx, target.cy); ctx.lineTo(rOdd[r2], rOdd[r2 + 1]); }
      ctx.strokeStyle = colInk; ctx.lineWidth = lwScale(boardApi, 6.2 * beamFade); ctx.stroke();
      ctx.beginPath();
      for (var r3 = 0; r3 < rEven.length; r3 += 2) { ctx.moveTo(target.cx, target.cy); ctx.lineTo(rEven[r3], rEven[r3 + 1]); }
      ctx.strokeStyle = colCyan; ctx.lineWidth = lwScale(boardApi, 3.6 * beamFade); ctx.stroke();
      ctx.beginPath();
      for (var r4 = 0; r4 < rOdd.length; r4 += 2) { ctx.moveTo(target.cx, target.cy); ctx.lineTo(rOdd[r4], rOdd[r4 + 1]); }
      ctx.strokeStyle = colViolet; ctx.lineWidth = lwScale(boardApi, 3.6 * beamFade); ctx.stroke();
      ctx.beginPath();
      for (var r5 = 0; r5 < rEven.length; r5 += 2) { ctx.moveTo(target.cx, target.cy); ctx.lineTo(rEven[r5], rEven[r5 + 1]); }
      for (var r6 = 0; r6 < rOdd.length; r6 += 2) { ctx.moveTo(target.cx, target.cy); ctx.lineTo(rOdd[r6], rOdd[r6 + 1]); }
      ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = lwScale(boardApi, 1.4 * beamFade); ctx.stroke();

      // 75ms 顿帧目标列局部白紫闪帧（不糊全屏血条）
      if (inHitstop) {
        ctx.globalAlpha = 0.30;
        ctx.fillStyle = rawT < 0.62 ? '#FFFFFF' : colViolet;
        ctx.fillRect(target.x - target.w * 0.35, 0, target.w * 1.7, H);
      }
      ctx.restore();
    }

    // -----------------------------------------------------------------------
    // 4) 超脱余韵 (0.82 ~ 1.0)：慢速飘落紫白灵蝶/菱形星屑 + 3 回合 foil + shard 晶裂残痕
    // -----------------------------------------------------------------------
    if (t >= 0.82) {
      var p4 = seg(t, 0.82, 1.0);
      var fade4 = 1 - easeInCubic(seg(p4, 0.58, 1.0));
      var motes = compact ? 10 : 18;

      once(st, 'hogyokuAftermathDecal', function () {
        if (boardApi && boardApi.setTileDecal) {
          boardApi.setTileDecal(target.idx, 'foil', 3, colCyan);
          boardApi.setTileDecal(target.idx, 'shard', 3, colViolet);
          for (var ni6 = 0; ni6 < neighbors.length; ni6++) {
            boardApi.setTileDecal(neighbors[ni6], ni6 % 2 === 0 ? 'foil' : 'shard', 3, colViolet);
          }
        }
      });

      ctx.save();
      ctx.globalAlpha = fade4;
      var mCols = [colWhite, colCyan, colViolet];
      for (var mc = 0; mc < 3; mc++) {
        ctx.beginPath();
        for (var mi = mc; mi < motes; mi += 3) {
          var mx = target.cx + (seeded(mi * 17 + 3) - 0.5) * W * 0.65 + Math.sin(p4 * 4 + mi) * 14;
          var my = lerp(H * 0.12, H * 0.88, seeded(mi * 31 + 7)) + p4 * 26;
          var msz = (compact ? 3.5 : 5.2) * (0.65 + seeded(mi * 43) * 0.65);
          var flutter = 0.45 + 0.55 * Math.abs(Math.sin(p4 * 8 + mi * 1.7));
          ctx.moveTo(mx, my - msz);
          ctx.lineTo(mx + msz * flutter, my);
          ctx.lineTo(mx, my + msz);
          ctx.lineTo(mx - msz * flutter, my);
          ctx.closePath();
        }
        ctx.fillStyle = mCols[mc];
        ctx.fill();
        ctx.strokeStyle = colInk;
        ctx.lineWidth = lwScale(boardApi, 1.1);
        ctx.stroke();
      }
      ctx.restore();
    }
  }
  recipeHogyokuTranscend.defaultDuration = 1800;

  // =========================================================================
  // 注册表：主 ID + 简短别名
  // =========================================================================
  var RECIPES = {
    kurohitsugi_coffin: recipeKurohitsugiCoffin,
    kurohitsugi: recipeKurohitsugiCoffin,
    hogyoku_transcend: recipeHogyokuTranscend,
    hogyoku: recipeHogyokuTranscend
  };

  function registerAll() {
    var fx = P.ChordBoardFx || window.ChordBoardFx;
    if (fx && typeof fx.registerBoardVfxRecipe === 'function') {
      Object.keys(RECIPES).forEach(function (id) {
        fx.registerBoardVfxRecipe(id, RECIPES[id]);
      });
      return true;
    }
    P.__ChordBoardFxPendingRecipes = P.__ChordBoardFxPendingRecipes || {};
    Object.keys(RECIPES).forEach(function (id) {
      P.__ChordBoardFxPendingRecipes[id] = RECIPES[id];
    });
    if (window !== P) {
      window.__ChordBoardFxPendingRecipes = window.__ChordBoardFxPendingRecipes || {};
      Object.keys(RECIPES).forEach(function (id) {
        window.__ChordBoardFxPendingRecipes[id] = RECIPES[id];
      });
    }
    return false;
  }

  registerAll();
})(typeof window !== 'undefined' ? window : globalThis);

    // === SOURCE: 07m_board_fx_iconic_uni.js ===
/**
 * 07m_board_fx_iconic_uni.js
 * 调律战斗 · 大作级通用实机格子特效包（3 套：光之剑·超新星 / 万剑齐发 / 誓约圣剑）
 * 遵循 BOARD_VFX_CONTRACT.md：
 * - 通过 P.ChordBoardFx.registerBoardVfxRecipe(id, fn, juice) 注册（未挂载时安全暂存队列，Node 无 DOM 自动 no-op）
 * - 零硬编码角色名或大区名、明暗双模式高对比深墨外轮廓描边、零逐帧阴影模糊、零全盘双重爆闪（局部柔闪 <= 0.24）
 * - 同色合批 beginPath() + 模块级复用缓冲零每帧 GC + isCompact(390px) 窄屏平滑降级不遮挡头衔
 */
(function initChordBoardFxIconicUni() {
  'use strict';

  let P = (typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : null));
  if (!P) return;
  try {
    if (typeof window !== 'undefined' && window.parent && window.parent.document) P = window.parent;
  } catch (_) {}

  const TAU = Math.PI * 2;

  const DEFAULT_PALETTES = {
    '炽': { phase: '炽', core: '#FEF08A', primary: '#F97316', mid: '#EA580C', deep: '#4A1206', enTag: 'IGNITION // PYRO' },
    '霜': { phase: '霜', core: '#E0F2FE', primary: '#38BDF8', mid: '#0284C7', deep: '#062038', enTag: 'CRYO // FROST' },
    '岚': { phase: '岚', core: '#D1FAE5', primary: '#34D399', mid: '#059669', deep: '#04382A', enTag: 'TEMPEST // GALE' },
    '岩': { phase: '岩', core: '#FDE68A', primary: '#D97706', mid: '#B45309', deep: '#3A1402', enTag: 'TERRAN // GEO' },
    '霆': { phase: '霆', core: '#F3E8FF', primary: '#A855F7', mid: '#7E22CE', deep: '#240544', enTag: 'VOLTAIC // THUNDER' },
    '潮': { phase: '潮', core: '#CFFAFE', primary: '#0EA5E9', mid: '#0369A1', deep: '#062238', enTag: 'TIDAL // HYDRO' },
    '灵': { phase: '灵', core: '#FEFCE8', primary: '#FACC15', mid: '#EAB308', deep: '#3B1E04', enTag: 'AETHER // SPIRIT' },
    '蚀': { phase: '蚀', core: '#FDA4AF', primary: '#E11D48', mid: '#BE123C', deep: '#3C0414', enTag: 'ECLIPSE // CORROSION' },
    '无相': { phase: '无相', core: '#FFFFFF', primary: '#E2E8F0', mid: '#94A3B8', deep: '#0F172A', enTag: 'NULL // ZERO' },
  };

  // 各大作级配方的专属原著经典配色（opts.canonPalette !== false 时默认启用）
  const ICONIC_DEFAULTS = {
    sword_of_light: {
      phase: '无相',
      core: '#FFFFFF',
      primary: '#00F0FF',
      mid: '#1D4ED8',
      deep: '#06122B',
      enTag: 'SUPERNOVA // RAILCANNON',
    },
    gate_of_blades: {
      phase: '灵',
      core: '#FFFBEB',
      primary: '#FACC15',
      mid: '#F59E0B',
      deep: '#321403',
      enTag: 'GATE // BLADE BARRAGE',
    },
    excalibur_verdict: {
      phase: '灵',
      core: '#FFFBEB',
      primary: '#FACC15',
      mid: '#F59E0B',
      deep: '#2F1503',
      enTag: 'EXCALIBUR // VERDICT',
    },
  };

  const playStateMap = typeof WeakMap === 'function' ? new WeakMap() : null;
  const imgCache = typeof Map === 'function' ? new Map() : null;

  // ---------- 模块级复用缓冲（零每帧短命数组/对象 GC 分配） ----------
  const PAL_CACHE = { phase: '无相', core: '#FFFFFF', primary: '#00F0FF', mid: '#1D4ED8', deep: '#06122B', enTag: '' };
  const FALLBACK_RECT_A = { idx: 0, x: 0, y: 0, w: 80, h: 160, cx: 40, cy: 80, elev: 0, terrain: '' };
  const FALLBACK_RECT_B = { idx: 0, x: 0, y: 0, w: 80, h: 160, cx: 40, cy: 80, elev: 0, terrain: '' };
  const TARGET_BUF = [];
  const CORRIDOR_BUF = [];
  const HIT_CELLS_BUF = [];
  const ARC_PTS_BUF = new Float64Array(64);
  const GATE_X = new Float64Array(12);
  const GATE_Y = new Float64Array(12);
  const GATE_A = new Float64Array(12);
  const GATE_R = new Float64Array(12);
  const SWORD_BUF = new Float64Array(24 * 8);
  const STAR_BUF = new Float64Array(20 * 5);

  // ---------- 基础数学与色彩工具 ----------
  function clamp(v, lo, hi) {
    return v < lo ? lo : (v > hi ? hi : v);
  }
  function clamp01(v) {
    return v <= 0 ? 0 : (v >= 1 ? 1 : v);
  }
  function lerp(a, b, t) {
    return a + (b - a) * t;
  }
  function seg(t, a, b) {
    if (b <= a) return t >= b ? 1 : 0;
    return clamp01((t - a) / (b - a));
  }
  function easeOutCubic(t) {
    t = clamp01(t);
    return 1 - Math.pow(1 - t, 3);
  }
  function easeInCubic(t) {
    t = clamp01(t);
    return t * t * t;
  }
  function easeOutExpo(t) {
    t = clamp01(t);
    return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t);
  }
  function easeInOutQuad(t) {
    t = clamp01(t);
    return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  }
  function hash01(seed) {
    const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
    return x - Math.floor(x);
  }

  function hexToRgba(hex, alpha) {
    const a = clamp01(alpha == null ? 1 : alpha);
    if (typeof hex !== 'string') return 'rgba(226,232,240,' + a.toFixed(3) + ')';
    const s = hex.trim();
    if (s.indexOf('rgb') === 0) return s;
    const h = s.charAt(0) === '#' ? s.slice(1) : s;
    const full = h.length === 3 ? (h[0] + h[0] + h[1] + h[1] + h[2] + h[2]) : h;
    const n = parseInt(full, 16);
    if (full.length !== 6 || isNaN(n)) return 'rgba(226,232,240,' + a.toFixed(3) + ')';
    return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a.toFixed(3) + ')';
  }

  // ---------- 一次性触发状态管理 ----------
  function getPlayState(opts, t) {
    const key = opts && typeof opts === 'object' ? opts : null;
    let st = null;
    if (key && playStateMap) {
      st = playStateMap.get(key);
      if (!st) {
        st = { lastT: -1, fired: Object.create(null) };
        playStateMap.set(key, st);
      }
    } else if (key) {
      st = key.__icfxState || (key.__icfxState = { lastT: -1, fired: Object.create(null) });
    } else {
      st = { lastT: -1, fired: Object.create(null) };
    }
    if (t < st.lastT - 0.05) {
      st.fired = Object.create(null);
    }
    st.lastT = t;
    return st;
  }

  function once(st, tag, fn) {
    if (!st.fired[tag]) {
      st.fired[tag] = true;
      try { fn(); } catch (_) {}
    }
  }

  // ---------- 调色板与安全 boardApi 封装（零每帧短命分配） ----------
  function resolveIconicPal(boardApi, opts, recipeKey) {
    const preset = ICONIC_DEFAULTS[recipeKey] || ICONIC_DEFAULTS.sword_of_light;
    const useCanon = !opts || opts.canonPalette !== false;
    const rawPhase = opts && opts.phase ? String(opts.phase).trim() : '';
    if (useCanon || !rawPhase || rawPhase === '无相' || rawPhase === '默认') {
      PAL_CACHE.phase = preset.phase;
      PAL_CACHE.core = preset.core;
      PAL_CACHE.primary = preset.primary;
      PAL_CACHE.mid = preset.mid;
      PAL_CACHE.deep = preset.deep;
      PAL_CACHE.enTag = preset.enTag;
      return PAL_CACHE;
    }
    let fromApi = null;
    if (boardApi && typeof boardApi.palette === 'function') {
      try { fromApi = boardApi.palette(rawPhase); } catch (_) {}
    }
    const base = DEFAULT_PALETTES[rawPhase] || preset;
    PAL_CACHE.phase = rawPhase;
    PAL_CACHE.core = (fromApi && fromApi.core) || base.core || preset.core;
    PAL_CACHE.primary = (fromApi && fromApi.primary) || base.primary || preset.primary;
    PAL_CACHE.mid = base.mid || (fromApi && fromApi.primary) || preset.mid;
    PAL_CACHE.deep = (fromApi && fromApi.deep) || base.deep || preset.deep;
    PAL_CACHE.enTag = preset.enTag;
    return PAL_CACHE;
  }

  function safeCellRect(boardApi, idx, fallbackBuf) {
    if (boardApi && typeof boardApi.getCellRect === 'function') {
      const r = boardApi.getCellRect(idx);
      if (r && isFinite(r.cx) && isFinite(r.cy)) return r;
    }
    const dst = fallbackBuf || FALLBACK_RECT_A;
    const w = (boardApi && boardApi.w) || 720;
    const h = (boardApi && boardApi.h) || 200;
    const n = clamp(Math.round(Number(idx) || 0), 0, 8);
    const cw = w / 9;
    const ch = h * 0.84;
    const x = n * cw;
    const y = (h - ch) * 0.5;
    dst.idx = n;
    dst.x = x;
    dst.y = y;
    dst.w = cw;
    dst.h = ch;
    dst.cx = x + cw * 0.5;
    dst.cy = y + ch * 0.5;
    return dst;
  }

  function pushUniqueIdx(buf, v) {
    const n = Number(v);
    if (!isFinite(n)) return;
    const k = Math.round(n);
    for (let i = 0; i < buf.length; i++) {
      if (buf[i] === k) return;
    }
    buf.push(k);
  }

  function collectTargetIndices(opts, fallbackIdx) {
    TARGET_BUF.length = 0;
    if (opts && Array.isArray(opts.toCells)) {
      for (let i = 0; i < opts.toCells.length; i++) pushUniqueIdx(TARGET_BUF, opts.toCells[i]);
    }
    if (opts && opts.toCell != null) pushUniqueIdx(TARGET_BUF, opts.toCell);
    if (!TARGET_BUF.length) pushUniqueIdx(TARGET_BUF, fallbackIdx != null ? fallbackIdx : 6);
    return TARGET_BUF;
  }

  function collectCorridorCells(boardApi, fromIdx, targets, opts) {
    CORRIDOR_BUF.length = 0;
    if (opts && Array.isArray(opts.traversedCells) && opts.traversedCells.length >= 2) {
      for (let i = 0; i < opts.traversedCells.length; i++) {
        const n = Number(opts.traversedCells[i]);
        if (isFinite(n)) CORRIDOR_BUF.push(Math.round(n));
      }
      if (CORRIDOR_BUF.length >= 2) return CORRIDOR_BUF;
      CORRIDOR_BUF.length = 0;
    }
    let far = targets[0];
    let maxDist = -1;
    for (let i = 0; i < targets.length; i++) {
      const d = Math.abs(targets[i] - fromIdx);
      if (d > maxDist) {
        maxDist = d;
        far = targets[i];
      }
    }
    if (boardApi && typeof boardApi.getPathCells === 'function') {
      const p = boardApi.getPathCells(fromIdx, far);
      if (Array.isArray(p) && p.length) {
        for (let i = 0; i < p.length; i++) CORRIDOR_BUF.push(p[i]);
        return CORRIDOR_BUF;
      }
    }
    const step = fromIdx <= far ? 1 : -1;
    for (let c = fromIdx; step > 0 ? c <= far : c >= far; c += step) CORRIDOR_BUF.push(c);
    return CORRIDOR_BUF;
  }

  function safeGlow(boardApi, ctx, x, y, r, color, alpha) {
    if (r <= 0.5 || alpha <= 0.005) return;
    if (boardApi && typeof boardApi.drawGlowStamp === 'function') {
      boardApi.drawGlowStamp(ctx, x, y, r, color, alpha);
      return;
    }
    ctx.fillStyle = hexToRgba(color, alpha * 0.32);
    ctx.beginPath();
    ctx.arc(x, y, r * 0.52, 0, TAU);
    ctx.fill();
  }

  // 局部柔闪（严格限制 alpha <= 0.24，零逐帧渐变：双层叠圆替代）
  function drawLocalSoftFlash(ctx, cx, cy, radius, colorHex, alpha) {
    const a = clamp(alpha, 0, 0.24);
    if (a <= 0.005 || radius <= 2) return;
    ctx.fillStyle = hexToRgba(colorHex, a * 0.36);
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, TAU);
    ctx.fill();
    ctx.fillStyle = hexToRgba(colorHex, a * 0.68);
    ctx.beginPath();
    ctx.arc(cx, cy, radius * 0.52, 0, TAU);
    ctx.fill();
  }

  function safePulse(boardApi, idx, color, ms) {
    if (boardApi && typeof boardApi.pulseCell === 'function') boardApi.pulseCell(idx, color, ms);
  }
  function safeNudge(boardApi, target, dx, dy, ms) {
    if (boardApi && typeof boardApi.nudgeUnit === 'function') boardApi.nudgeUnit(target, dx, dy, ms);
  }
  function safeShake(boardApi, power, ms) {
    if (boardApi && typeof boardApi.shakeBoard === 'function') boardApi.shakeBoard(power, ms);
  }
  function safeDecal(boardApi, idx, kind, turns, tint) {
    if (boardApi && typeof boardApi.setTileDecal === 'function') boardApi.setTileDecal(idx, kind, turns, tint);
  }
  function safeHitFrame(boardApi, opts) {
    if (boardApi && typeof boardApi.triggerHitFrame === 'function') {
      boardApi.triggerHitFrame(opts && typeof opts.onImpact === 'function' ? opts.onImpact : null);
    } else if (opts && typeof opts.onImpact === 'function') {
      try { opts.onImpact(); } catch (_) {}
    }
  }

  function loadPortrait(url) {
    if (!url || typeof url !== 'string') return null;
    const ImgCtor = (P && typeof P.Image === 'function') ? P.Image : (typeof Image === 'function' ? Image : null);
    if (!ImgCtor) return null;
    let src = url;
    if (src.charAt(0) === '/' && src.charAt(1) !== '/') {
      try {
        if (P && P.location && P.location.origin && P.location.origin !== 'null') {
          src = P.location.origin + src;
        }
      } catch (_) {}
    }
    if (imgCache && imgCache.has(src)) return imgCache.get(src);
    try {
      const img = new ImgCtor();
      img.crossOrigin = 'anonymous';
      img.src = src;
      if (imgCache) {
        if (imgCache.size > 24) {
          const firstKey = imgCache.keys().next().value;
          if (firstKey) imgCache.delete(firstKey);
        }
        imgCache.set(src, img);
      }
      return img;
    } catch (_) {
      return null;
    }
  }

  // ---------- 通用高对比合批几何原语（0 save/restore、零短命分配、明暗双模清晰） ----------
  function appendPolySubpath(ctx, cx, cy, r, sides, rot, yScale) {
    const sy = yScale == null ? 1 : yScale;
    for (let i = 0; i < sides; i++) {
      const a = rot + (i / sides) * TAU;
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r * sy;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }

  function appendCrossArm(ctx, x, y, ca, sa, len, thick) {
    const nx = -sa;
    const ny = ca;
    ctx.moveTo(x - ca * len, y - sa * len);
    ctx.lineTo(x + nx * thick, y + ny * thick);
    ctx.lineTo(x + ca * len, y + sa * len);
    ctx.lineTo(x - nx * thick, y - ny * thick);
    ctx.closePath();
  }

  function drawCrossStar(ctx, x, y, armLen, thickness, rot, pal, alpha) {
    if (alpha <= 0.01 || armLen <= 1) return;
    const c0 = Math.cos(rot), s0 = Math.sin(rot);
    const c1 = -s0, s1 = c0;

    ctx.fillStyle = hexToRgba(pal.deep, alpha * 0.9);
    ctx.beginPath();
    appendCrossArm(ctx, x, y, c0, s0, armLen + 2.2, thickness * 1.5);
    appendCrossArm(ctx, x, y, c1, s1, armLen + 2.2, thickness * 1.5);
    ctx.fill();

    ctx.fillStyle = hexToRgba(pal.primary, alpha * 0.94);
    ctx.beginPath();
    appendCrossArm(ctx, x, y, c0, s0, armLen, thickness);
    appendCrossArm(ctx, x, y, c1, s1, armLen, thickness);
    ctx.fill();

    ctx.fillStyle = hexToRgba(pal.core, alpha);
    ctx.beginPath();
    appendCrossArm(ctx, x, y, c0, s0, armLen * 0.86, thickness * 0.45);
    appendCrossArm(ctx, x, y, c1, s1, armLen * 0.86, thickness * 0.45);
    ctx.fill();
  }

  function appendJaggedArcSubpath(ctx, x1, y1, x2, y2, segs, jitter, seed) {
    const n = segs > 16 ? 16 : segs;
    const dx = x2 - x1;
    const dy = y2 - y1;
    const dist = Math.hypot(dx, dy) || 1;
    const nx = -dy / dist;
    const ny = dx / dist;
    for (let i = 0; i <= n; i++) {
      const f = i / n;
      const env = Math.sin(f * Math.PI);
      const off = (i === 0 || i === n) ? 0 : (hash01(seed + i * 19.7) - 0.5) * 2 * jitter * env;
      ARC_PTS_BUF[i * 2] = x1 + dx * f + nx * off;
      ARC_PTS_BUF[i * 2 + 1] = y1 + dy * f + ny * off;
    }
    ctx.moveTo(ARC_PTS_BUF[0], ARC_PTS_BUF[1]);
    for (let i = 1; i <= n; i++) {
      ctx.lineTo(ARC_PTS_BUF[i * 2], ARC_PTS_BUF[i * 2 + 1]);
    }
  }

  function strokeBatchedArc(ctx, pal, alpha, lw) {
    ctx.lineJoin = 'miter';
    ctx.lineCap = 'round';
    ctx.strokeStyle = hexToRgba(pal.deep, alpha * 0.86);
    ctx.lineWidth = 4.4 * lw;
    ctx.stroke();
    ctx.strokeStyle = hexToRgba(pal.primary, alpha * 0.94);
    ctx.lineWidth = 2.4 * lw;
    ctx.stroke();
    ctx.strokeStyle = hexToRgba(pal.core, alpha);
    ctx.lineWidth = 1.15 * lw;
    ctx.stroke();
  }

  // 边角安全位全彩窄幅 Cut-in（最多 1 次 save/restore，isCompact 390px 缩小且不越界遮挡头衔）
  function drawCornerCutIn(ctx, boardApi, cutP, opts, pal, defaultTitle, preloadedPortrait, avoidMinY, avoidMaxY) {
    if (cutP <= 0 || cutP >= 1) return;
    const w = (boardApi && boardApi.w) || 720;
    const h = (boardApi && boardApi.h) || 200;
    const isCompact = !!(boardApi && boardApi.isCompact);
    const slideIn = easeOutExpo(seg(cutP, 0, 0.28));
    const slideOut = 1 - easeInCubic(seg(cutP, 0.76, 1));
    const ca = slideIn * slideOut;
    if (ca <= 0.01) return;

    const boxW = isCompact ? Math.min(134, Math.max(108, w * 0.34)) : Math.min(240, Math.max(146, w * 0.33));
    const boxH = isCompact ? Math.min(28, Math.max(24, h * 0.16)) : Math.min(44, Math.max(32, h * 0.21));
    const slant = isCompact ? 8 : 12;
    const finalX = Math.max(4, w - boxW - 6);
    const bx = clamp(lerp(w + 10, finalX, slideIn), 4, w - 4);
    const topSafeY = isCompact ? 8 : 6;
    const topOverlaps = (topSafeY + boxH > avoidMinY) && (topSafeY < avoidMaxY);
    const botY = Math.max(topSafeY, h - boxH - 6);
    const botOverlaps = (botY + boxH > avoidMinY) && (botY < avoidMaxY);
    const by = (!topOverlaps) ? topSafeY : (!botOverlaps ? botY : topSafeY);

    ctx.save();
    ctx.globalAlpha = ca;
    ctx.beginPath();
    ctx.moveTo(bx + slant, by);
    ctx.lineTo(bx + boxW, by);
    ctx.lineTo(bx + boxW - slant, by + boxH);
    ctx.lineTo(bx, by + boxH);
    ctx.closePath();
    ctx.fillStyle = '#090D18';
    ctx.fill();
    ctx.clip();

    ctx.fillStyle = pal.primary;
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.lineTo(bx + boxH * 1.28, by);
    ctx.lineTo(bx + boxH * 1.02, by + boxH);
    ctx.lineTo(bx, by + boxH);
    ctx.closePath();
    ctx.fill();

    const img = preloadedPortrait || loadPortrait(opts && opts.portraitUrl);
    const thumbX = bx + (isCompact ? 6 : 9);
    const thumbS = boxH - 4;
    if (img && img.complete && img.naturalWidth > 0) {
      const iw = img.naturalWidth || 1;
      const ih = img.naturalHeight || 1;
      const sc = Math.max(thumbS / iw, thumbS / ih);
      const dw = iw * sc;
      const dh = ih * sc;
      ctx.drawImage(img, thumbX + (thumbS - dw) * 0.5, by + 2 + (thumbS - dh) * 0.16, dw, dh);
    } else {
      const emX = bx + boxH * 0.60;
      const emY = by + boxH * 0.5;
      ctx.beginPath();
      appendPolySubpath(ctx, emX, emY, boxH * 0.34, 6, Math.PI / 6, 1);
      ctx.fillStyle = '#090D18';
      ctx.fill();
      ctx.strokeStyle = pal.core;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      const emChar = (pal.phase || '光').charAt(0);
      const emFont = '900 ' + Math.round(boxH * 0.38) + 'px "Songti SC","Noto Serif SC",serif';
      if (boardApi && typeof boardApi.drawTextStamp === 'function') {
        boardApi.drawTextStamp(ctx, { text: emChar, x: emX, y: emY + 0.5, font: emFont, fill: pal.core, align: 'center', baseline: 'middle' });
      } else {
        ctx.fillStyle = pal.core;
        ctx.font = emFont;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(emChar, emX, emY + 0.5);
      }
    }

    const tx = bx + boxH * 1.32;
    const label = String((opts && opts.skillName) || defaultTitle).slice(0, isCompact ? 7 : 12);
    const labelFont = '900 ' + Math.max(10, Math.round(boxH * (isCompact ? 0.42 : 0.34))) + 'px "Songti SC","PingFang SC",serif';
    const tagText = pal.enTag || 'ULTIMATE // LOCK';
    const tagFont = '700 ' + Math.max(8, Math.round(boxH * 0.19)) + 'px Consolas,monospace';
    if (boardApi && typeof boardApi.drawTextStamp === 'function') {
      boardApi.drawTextStamp(ctx, { text: label, x: tx, y: by + boxH * (isCompact ? 0.52 : 0.40), font: labelFont, fill: '#F8FAFC', align: 'left', baseline: 'middle' });
      if (!isCompact) {
        boardApi.drawTextStamp(ctx, { text: tagText, x: tx, y: by + boxH * 0.76, font: tagFont, fill: pal.core, align: 'left', baseline: 'middle' });
      }
    } else {
      ctx.fillStyle = '#F8FAFC';
      ctx.font = labelFont;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, tx, by + boxH * (isCompact ? 0.52 : 0.40));
      if (!isCompact) {
        ctx.fillStyle = pal.core;
        ctx.font = tagFont;
        ctx.fillText(tagText, tx, by + boxH * 0.76);
      }
    }
    ctx.restore();

    ctx.strokeStyle = hexToRgba(pal.deep, ca * 0.94);
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(bx + slant, by);
    ctx.lineTo(bx + boxW, by);
    ctx.lineTo(bx + boxW - slant, by + boxH);
    ctx.lineTo(bx, by + boxH);
    ctx.closePath();
    ctx.stroke();

    ctx.strokeStyle = hexToRgba(pal.core, ca);
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  // =========================================================================
  // 1. sword_of_light (1650ms) — 光之剑·超新星轨道光炮（全合批 + 局部柔闪 <= 0.22）
  // =========================================================================
  function recipeSwordOfLight(ctx, boardApi, t, opts) {
    const st = getPlayState(opts, t);
    const pal = resolveIconicPal(boardApi, opts, 'sword_of_light');
    const isCompact = !!(boardApi && boardApi.isCompact);
    const lw = isCompact ? 0.72 : 1;
    const pMul = isCompact ? 0.5 : 1;
    const w = (boardApi && boardApi.w) || 720;
    const h = (boardApi && boardApi.h) || 200;

    let preloadedPortrait = null;
    if (opts && opts.portraitUrl) preloadedPortrait = loadPortrait(opts.portraitUrl);

    const fromIdx = opts && opts.fromCell != null ? Math.round(Number(opts.fromCell)) : 1;
    const targets = collectTargetIndices(opts, fromIdx < 4 ? 7 : 1);
    const pathCells = collectCorridorCells(boardApi, fromIdx, targets, opts);
    const rFrom = safeCellRect(boardApi, fromIdx, FALLBACK_RECT_A);
    const farIdx = pathCells[pathCells.length - 1];
    const rEnd = safeCellRect(boardApi, farIdx, FALLBACK_RECT_B);

    const dir = (rEnd.cx >= rFrom.cx) ? 1 : -1;
    const mx = rFrom.cx + dir * rFrom.w * 0.44;
    const my = rFrom.cy;
    const endX = dir > 0 ? Math.min(w - 4, rEnd.x + rEnd.w + 14) : Math.max(4, rEnd.x - 14);
    const endY = rEnd.cy;
    const bdx = endX - mx;
    const bdy = endY - my;
    const bLen = Math.hypot(bdx, bdy) || 1;
    const ux = bdx / bLen;
    const uy = bdy / bLen;
    const nx = -uy;
    const ny = ux;

    const laneH = Math.min(rFrom.h * 0.68, (isCompact ? 46 : 64) * lw);
    const laneLeft = Math.min(mx, endX);
    const laneW = Math.abs(endX - mx);
    const laneTop = Math.max(10, my - laneH * 0.5);

    // 柔和暗化非射界区（保留 85%+ 真实战盘清晰可见）
    const dimEnv = easeOutCubic(seg(t, 0, 0.10)) * (1 - easeInCubic(seg(t, 0.84, 1)));
    if (dimEnv > 0.01) {
      const dimAlpha = (boardApi && boardApi.isLight ? 0.22 : 0.38) * dimEnv;
      ctx.fillStyle = 'rgba(5,10,22,' + dimAlpha.toFixed(3) + ')';
      ctx.beginPath();
      ctx.rect(0, 0, w, h);
      ctx.rect(Math.max(0, laneLeft - 10), Math.max(0, laneTop - 6), laneW + 20, laneH + 12);
      ctx.fill('evenodd');
    }

    // 阶段 1 (0 ~ 0.30): 合批三层六角轨道翼 + 棱镜环 + 射界锁定廊道
    const wingOpen = easeOutExpo(seg(t, 0, 0.26));
    const wingAlpha = wingOpen * (1 - easeInCubic(seg(t, 0.82, 0.96)));

    if (wingAlpha > 0.01) {
      const lockP = seg(t, 0.04, 0.48);
      if (lockP > 0 && lockP < 1) {
        const lockIn = easeOutCubic(seg(t, 0.04, 0.16));
        const lockOut = 1 - seg(t, 0.44, 0.48);
        const la = lockIn * lockOut;
        const curLen = bLen * easeOutCubic(seg(t, 0.04, 0.26));
        const cx2 = mx + ux * curLen;
        const cy2 = my + uy * curLen;
        const halfL = laneH * 0.44;

        ctx.fillStyle = hexToRgba(pal.deep, la * 0.46);
        ctx.beginPath();
        ctx.moveTo(mx + nx * halfL, my + ny * halfL);
        ctx.lineTo(cx2 + nx * halfL, cy2 + ny * halfL);
        ctx.lineTo(cx2 - nx * halfL, cy2 - ny * halfL);
        ctx.lineTo(mx - nx * halfL, my - ny * halfL);
        ctx.closePath();
        ctx.fill();

        const stripeStep = Math.max(16, 22 * lw);
        const scroll = (t * 220) % stripeStep;
        const stripeCount = Math.floor(curLen / stripeStep);
        ctx.strokeStyle = hexToRgba(pal.primary, la * 0.52);
        ctx.lineWidth = 4.0 * lw;
        ctx.beginPath();
        for (let s = 0; s < stripeCount; s++) {
          const d0 = s * stripeStep + scroll;
          const d1 = d0 + stripeStep * 0.45;
          if (d1 > curLen) break;
          ctx.moveTo(mx + ux * d0 + nx * (halfL - 2), my + uy * d0 + ny * (halfL - 2));
          ctx.lineTo(mx + ux * d1 - nx * (halfL - 2), my + uy * d1 - ny * (halfL - 2));
        }
        ctx.stroke();

        // 合批上下双轨边线（2 draws）
        ctx.beginPath();
        ctx.moveTo(mx + nx * halfL, my + ny * halfL);
        ctx.lineTo(cx2 + nx * halfL, cy2 + ny * halfL);
        ctx.moveTo(mx - nx * halfL, my - ny * halfL);
        ctx.lineTo(cx2 - nx * halfL, cy2 - ny * halfL);
        ctx.strokeStyle = hexToRgba(pal.deep, la * 0.92);
        ctx.lineWidth = 4.0 * lw;
        ctx.stroke();
        ctx.strokeStyle = hexToRgba(pal.core, la * 0.95);
        ctx.lineWidth = 1.6 * lw;
        ctx.stroke();

        // 合批上下标尺刻度（1 draw）
        const tickStep = Math.max(14, 18 * lw);
        const tickCount = Math.floor(curLen / tickStep);
        ctx.strokeStyle = hexToRgba(pal.core, la * 0.85);
        ctx.lineWidth = 1.2 * lw;
        ctx.beginPath();
        for (let side = -1; side <= 1; side += 2) {
          for (let tk = 0; tk <= tickCount; tk++) {
            const td = tk * tickStep;
            const tLen = (tk % 4 === 0 ? 7.0 : 3.5) * lw;
            const bx = mx + ux * td + nx * halfL * side;
            const by = my + uy * td + ny * halfL * side;
            ctx.moveTo(bx, by);
            ctx.lineTo(bx + nx * tLen * side, by + ny * tLen * side);
          }
        }
        ctx.stroke();

        if (!isCompact && curLen > 120) {
          const tx = Math.min(mx, cx2) + 12;
          const ty = Math.max(12, my - halfL - 7);
          if (boardApi && typeof boardApi.drawTextStamp === 'function') {
            boardApi.drawTextStamp(ctx, {
              text: 'LINE LOCK // 轨道炮射界',
              x: tx,
              y: ty,
              font: '700 9px Consolas,monospace',
              fill: hexToRgba(pal.core, 0.96),
              bg: hexToRgba(pal.deep, 0.9),
              padX: 4,
              padY: 2,
              align: 'left',
              baseline: 'middle',
              alpha: la,
            });
          } else {
            ctx.fillStyle = hexToRgba(pal.deep, la * 0.9);
            ctx.fillRect(tx - 4, ty - 7, 152, 13);
            ctx.fillStyle = hexToRgba(pal.core, la * 0.96);
            ctx.font = '700 9px Consolas,monospace';
            ctx.textAlign = 'left';
            ctx.textBaseline = 'middle';
            ctx.fillText('LINE LOCK // 轨道炮射界', tx, ty);
          }
        }

        // 合批沿途格子预警框（2 draws 替代最多 16 draws）
        ctx.beginPath();
        let anyWarn = false;
        for (let i = 0; i < pathCells.length; i++) {
          const cellThreshold = 0.05 + (i / Math.max(1, pathCells.length)) * 0.22;
          if (t >= cellThreshold) {
            const cIdx = pathCells[i];
            once(st, 'warn_' + cIdx, () => safePulse(boardApi, cIdx, pal.primary, 170));
            const rc = safeCellRect(boardApi, cIdx, FALLBACK_RECT_B);
            ctx.rect(rc.x + 3, rc.y + 3, rc.w - 6, rc.h - 6);
            anyWarn = true;
          }
        }
        if (anyWarn) {
          const blink = 0.6 + 0.4 * Math.sin(t * 42);
          ctx.strokeStyle = hexToRgba(pal.deep, la * 0.88);
          ctx.lineWidth = 3.2 * lw;
          ctx.stroke();
          ctx.strokeStyle = hexToRgba(pal.core, la * blink);
          ctx.lineWidth = 1.5 * lw;
          ctx.stroke();
        }
      }

      // 1B) 合批三层六角全息轨道翼（3 draws 替代 18 draws）
      ctx.beginPath();
      for (let tier = 0; tier < 3; tier++) {
        const tierP = easeOutExpo(seg(t, tier * 0.06, tier * 0.06 + 0.14));
        if (tierP <= 0.01) continue;
        const spreadY = (16 + tier * 12) * lw * tierP;
        const backX = -dir * (6 + tier * 7.5) * lw;
        const wingLen = (25 - tier * 3.2) * lw * tierP;
        const wingTh = (6.8 - tier * 1.0) * lw;
        for (let side = -1; side <= 1; side += 2) {
          const wx = mx + backX;
          const wy = clamp(my + side * spreadY, 10, h - 10);
          const tipX = wx + dir * wingLen;
          const tipY = clamp(wy + side * (4 * lw), 8, h - 8);
          const midX = wx + dir * wingLen * 0.52;
          ctx.moveTo(wx - dir * 5 * lw, wy);
          ctx.lineTo(midX, wy + side * wingTh);
          ctx.lineTo(tipX, tipY);
          ctx.lineTo(midX, wy - side * wingTh * 0.55);
          ctx.closePath();
        }
      }
      ctx.fillStyle = hexToRgba(pal.deep, wingAlpha * 0.86);
      ctx.fill();
      ctx.strokeStyle = hexToRgba(pal.primary, wingAlpha * 0.96);
      ctx.lineWidth = 2.0 * lw;
      ctx.stroke();

      ctx.beginPath();
      for (let tier = 0; tier < 3; tier++) {
        const tierP = easeOutExpo(seg(t, tier * 0.06, tier * 0.06 + 0.14));
        if (tierP <= 0.01) continue;
        const spreadY = (16 + tier * 12) * lw * tierP;
        const backX = -dir * (6 + tier * 7.5) * lw;
        const wingLen = (25 - tier * 3.2) * lw * tierP;
        const wingTh = (6.8 - tier * 1.0) * lw;
        for (let side = -1; side <= 1; side += 2) {
          const wx = mx + backX;
          const wy = clamp(my + side * spreadY, 10, h - 10);
          const tipX = wx + dir * wingLen;
          const tipY = clamp(wy + side * (4 * lw), 8, h - 8);
          ctx.moveTo(wx, wy + side * wingTh * 0.35);
          ctx.lineTo(tipX, tipY);
        }
      }
      ctx.strokeStyle = hexToRgba(pal.core, wingAlpha * 0.95);
      ctx.lineWidth = 1.1 * lw;
      ctx.stroke();

      // 1C) 合批 2 道电青棱镜环 + 12 枚刻度齿（3 draws 替代 16 draws）
      const ringCompress = t >= 0.30 && t < 0.48 ? (1 - 0.45 * easeInCubic(seg(t, 0.30, 0.47))) : 1;
      ctx.beginPath();
      for (let rIdx = 0; rIdx < 2; rIdx++) {
        const rp = easeOutCubic(seg(t, 0.04 + rIdx * 0.06, 0.22 + rIdx * 0.06));
        if (rp <= 0.01) continue;
        const rx = (8 + rIdx * 4.5) * lw * rp * ringCompress;
        const ry = (22 + rIdx * 10) * lw * rp * ringCompress;
        const cx = mx + dir * (4 + rIdx * 10) * lw;
        ctx.moveTo(cx + rx, my);
        ctx.ellipse(cx, my, rx, ry, 0, 0, TAU);
      }
      ctx.strokeStyle = hexToRgba(pal.deep, wingAlpha * 0.88);
      ctx.lineWidth = 3.8 * lw;
      ctx.stroke();
      ctx.strokeStyle = hexToRgba(pal.primary, wingAlpha * 0.96);
      ctx.lineWidth = 1.7 * lw;
      ctx.stroke();

      ctx.fillStyle = hexToRgba(pal.core, wingAlpha * 0.95);
      ctx.beginPath();
      const tickS = 3.0 * lw;
      for (let rIdx = 0; rIdx < 2; rIdx++) {
        const rp = easeOutCubic(seg(t, 0.04 + rIdx * 0.06, 0.22 + rIdx * 0.06));
        if (rp <= 0.01) continue;
        const rx = (8 + rIdx * 4.5) * lw * rp * ringCompress;
        const ry = (22 + rIdx * 10) * lw * rp * ringCompress;
        const cx = mx + dir * (4 + rIdx * 10) * lw;
        const spin = (rIdx === 0 ? 1 : -1) * t * 9.5;
        for (let k = 0; k < 6; k++) {
          const a = spin + (k / 6) * TAU;
          ctx.rect(cx + Math.cos(a) * rx - tickS * 0.5, my + Math.sin(a) * ry - tickS * 0.5, tickS, tickS);
        }
      }
      ctx.fill();

      // 1D) 合批磁场电弧向白芯炮口收束 (0.06 ~ 0.48)
      if (t >= 0.06 && t < 0.48) {
        const arcCount = isCompact ? 3 : 5;
        const chargeI = easeOutCubic(seg(t, 0.06, 0.36));
        safeGlow(boardApi, ctx, mx, my, (26 + 24 * chargeI) * lw, pal.primary, 0.62 * chargeI);
        ctx.beginPath();
        const fSeed = Math.floor(t * 24) * 13;
        for (let a = 0; a < arcCount; a++) {
          const ang = (a / arcCount) * TAU + t * 5.2;
          const rad = (42 - 20 * seg(t, 0.25, 0.47)) * lw;
          const sx = mx + Math.cos(ang) * rad * 0.65;
          const sy = my + Math.sin(ang) * rad;
          appendJaggedArcSubpath(ctx, sx, sy, mx, my, 4, 7 * lw, fSeed + a * 31);
        }
        strokeBatchedArc(ctx, pal, 0.86 * chargeI, lw * 0.85);

        const coreR = (5 + 6 * chargeI) * lw * (t >= 0.30 ? (1 - 0.35 * seg(t, 0.30, 0.47)) : 1);
        ctx.fillStyle = hexToRgba(pal.deep, 0.92);
        ctx.beginPath();
        ctx.arc(mx, my, coreR + 2.6 * lw, 0, TAU);
        ctx.fill();
        ctx.fillStyle = hexToRgba(pal.core, 0.98);
        ctx.beginPath();
        ctx.arc(mx, my, coreR, 0, TAU);
        ctx.fill();
      }
    }

    // 阶段 2 (0.30 ~ 0.48): 极限压缩耀眼白丝 + 合批整排高频电弧
    if (t >= 0.30 && t < 0.48) {
      const compP = seg(t, 0.30, 0.48);
      const vib = Math.sin(t * 95) * 2.2 * lw;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(mx, my);
      ctx.lineTo(endX, endY + vib);
      ctx.strokeStyle = hexToRgba(pal.deep, 0.92);
      ctx.lineWidth = (7.4 - 2.4 * compP) * lw;
      ctx.stroke();
      ctx.strokeStyle = hexToRgba(pal.primary, 0.95);
      ctx.lineWidth = (4.0 - 1.4 * compP) * lw;
      ctx.stroke();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = (1.9 - 0.5 * compP) * lw;
      ctx.stroke();

      const frameSeed = Math.floor(t * 30) * 17;
      ctx.beginPath();
      for (let i = 0; i < pathCells.length - 1; i++) {
        if (isCompact && (i & 1) === 1) continue;
        const c1 = safeCellRect(boardApi, pathCells[i], FALLBACK_RECT_A);
        const c2 = safeCellRect(boardApi, pathCells[i + 1], FALLBACK_RECT_B);
        appendJaggedArcSubpath(ctx, c1.cx, c1.cy, c2.cx, c2.cy, 5, 10 * lw, frameSeed + i * 23);
      }
      strokeBatchedArc(ctx, pal, 0.92, lw * 0.9);
    }

    if (t >= 0.30 && t < 0.53) {
      drawCornerCutIn(ctx, boardApi, seg(t, 0.30, 0.53), opts, pal, '光之剑·超新星', preloadedPortrait, laneTop - 4, laneTop + laneH + 4);
    }

    // 阶段 3 (0.48 ~ 0.82): 局部柔闪(<=0.22) + 70ms 顿帧 + 超新星多层轨道巨炮
    if (t >= 0.48) {
      once(st, 'fireImpact', () => {
        safeHitFrame(boardApi, opts);
        safeShake(boardApi, 5.8, 340);
        safeNudge(boardApi, (opts && opts.unitId) || fromIdx, -dir * 16, 0, 280);
        for (let i = 0; i < targets.length; i++) {
          safePulse(boardApi, targets[i], pal.core, 320);
          safeNudge(boardApi, targets[i], dir * 10, 0, 240);
        }
        if (opts && opts.targetUnitId) safeNudge(boardApi, opts.targetUnitId, dir * 11, 0, 240);
      });

      for (let i = 0; i < pathCells.length; i++) {
        const fireCellT = 0.49 + (i / Math.max(1, pathCells.length)) * 0.14;
        if (t >= fireCellT) {
          const cIdx = pathCells[i];
          once(st, 'beamCell_' + cIdx, () => safePulse(boardApi, cIdx, pal.core, 260));
        }
      }

      const inHitstop = t >= 0.502 && t <= 0.545;
      const beamProgress = t < 0.502 ? 0.08 : (inHitstop ? 0.12 : seg(t, 0.545, 0.84));
      const beamAlpha = t < 0.82 ? 1 : (1 - easeInCubic(seg(t, 0.82, 0.98)));

      const thicknessEnv = t < 0.82
        ? (0.94 + 0.12 * Math.sin(t * 78)) * (1 - 0.18 * easeInCubic(beamProgress))
        : lerp(0.76, 0.06, easeOutCubic(seg(t, 0.82, 0.98)));
      const baseW = Math.min(rFrom.h * 0.54, (isCompact ? 34 : 44) * lw) * thicknessEnv;

      if (beamAlpha > 0.01 && baseW > 0.6) {
        const jitterY = t >= 0.82 ? Math.sin(t * 110) * 1.8 * lw : Math.sin(t * 64) * 1.2 * lw;

        const glowStops = isCompact ? 3 : 4;
        for (let g = 0; g < glowStops; g++) {
          const gf = g / Math.max(1, glowStops - 1);
          safeGlow(boardApi, ctx, mx + bdx * gf, my + bdy * gf, baseW * 1.8, pal.primary, beamAlpha * 0.42);
        }

        ctx.lineCap = 'butt';
        ctx.beginPath();
        ctx.moveTo(mx, my + jitterY);
        ctx.lineTo(endX, endY + jitterY);
        ctx.strokeStyle = hexToRgba(pal.deep, beamAlpha * 0.94);
        ctx.lineWidth = baseW + 10.5 * lw;
        ctx.stroke();
        ctx.strokeStyle = hexToRgba(pal.mid, beamAlpha * 0.92);
        ctx.lineWidth = baseW + 3.2 * lw;
        ctx.stroke();
        ctx.strokeStyle = hexToRgba(pal.primary, beamAlpha * 0.96);
        ctx.lineWidth = baseW * 0.72;
        ctx.stroke();
        ctx.strokeStyle = hexToRgba(pal.core, beamAlpha);
        ctx.lineWidth = Math.max(1.5, baseW * 0.36);
        ctx.stroke();

        // 合批脉冲等离子环（2 draws 替代 12 draws）
        if (t < 0.88) {
          const ringCount = isCompact ? 4 : 6;
          ctx.beginPath();
          for (let r = 0; r < ringCount; r++) {
            const rf = (beamProgress * 2.4 + r / ringCount) % 1;
            const rx = mx + bdx * rf;
            const ry = my + bdy * rf;
            const radY = baseW * (0.68 + 0.32 * Math.sin(rf * Math.PI));
            const radX = Math.max(4, radY * 0.28);
            ctx.moveTo(rx + radX, ry);
            ctx.ellipse(rx, ry, radX, radY, 0, 0, TAU);
          }
          ctx.strokeStyle = hexToRgba(pal.deep, beamAlpha * 0.76);
          ctx.lineWidth = 3.4 * lw;
          ctx.stroke();
          ctx.strokeStyle = hexToRgba(pal.core, beamAlpha * 0.92);
          ctx.lineWidth = 1.4 * lw;
          ctx.stroke();
        }

        const starScale = t < 0.82 ? (0.9 + 0.22 * Math.sin(t * 50)) : (1 - seg(t, 0.82, 0.94));
        if (starScale > 0.05) {
          safeGlow(boardApi, ctx, mx, my, 62 * lw * starScale, pal.core, 0.58 * starScale);
          drawCrossStar(ctx, mx, my, 52 * lw * starScale, 7.0 * lw * starScale, 0, pal, 0.96 * starScale);
          drawCrossStar(ctx, mx, my, 32 * lw * starScale, 4.0 * lw * starScale, Math.PI * 0.25, pal, 0.82 * starScale);
        }

        // 合批迸溅电弧火星（3 draws 替代 36 draws）
        const sparkCount = Math.max(8, Math.round(16 * pMul));
        ctx.lineCap = 'round';
        ctx.beginPath();
        for (let s = 0; s < sparkCount; s++) {
          const rc = safeCellRect(boardApi, pathCells[s % pathCells.length], FALLBACK_RECT_B);
          const sp = (beamProgress * 1.9 + hash01(s * 17.3)) % 1;
          const ang = (hash01(s * 29.1) - 0.5) * Math.PI * 1.4 + (dir > 0 ? 0 : Math.PI);
          const dist = (12 + 34 * easeOutCubic(sp)) * lw;
          const sx = rc.cx + Math.cos(ang) * dist;
          const sy = clamp(rc.cy + Math.sin(ang) * dist, 8, h - 8);
          ctx.moveTo(sx, sy);
          ctx.lineTo(sx - Math.cos(ang) * 9 * lw, sy - Math.sin(ang) * 9 * lw);
        }
        ctx.strokeStyle = hexToRgba(pal.deep, beamAlpha * 0.84);
        ctx.lineWidth = 3.4 * lw;
        ctx.stroke();
        ctx.strokeStyle = hexToRgba(pal.primary, beamAlpha * 0.92);
        ctx.lineWidth = 1.8 * lw;
        ctx.stroke();
        ctx.strokeStyle = hexToRgba(pal.core, beamAlpha * 0.96);
        ctx.lineWidth = 0.9 * lw;
        ctx.stroke();
      }

      // 局部炮口柔闪（替代原 0.76 全盘爆闪，峰值 <= 0.22）
      if (t < 0.525) {
        const fa = 1 - seg(t, 0.48, 0.525);
        drawLocalSoftFlash(ctx, mx + dir * 24 * lw, my, Math.min(w * 0.34, 150 * lw), pal.core, 0.22 * fa);
      }
    }

    // 阶段 4 (0.82 ~ 1.0): 合批过热散汽 + 3 回合 circuit/scorch 残痕
    if (t >= 0.82) {
      once(st, 'corridorDecals', () => {
        for (let i = 0; i < pathCells.length; i++) {
          const cIdx = pathCells[i];
          let isT = false;
          for (let j = 0; j < targets.length; j++) {
            if (targets[j] === cIdx) { isT = true; break; }
          }
          safeDecal(boardApi, cIdx, isT ? 'scorch' : 'circuit', 3, pal.primary);
        }
      });

      const steamP = seg(t, 0.82, 1.0);
      const puffCount = isCompact ? 4 : 6;
      const puffAlpha = Math.sin(steamP * Math.PI) * 0.68;
      if (puffAlpha > 0.02) {
        ctx.beginPath();
        for (let p = 0; p < puffCount; p++) {
          const delay = (p / puffCount) * 0.35;
          const lp = seg(steamP, delay, 1.0);
          if (lp <= 0) continue;
          const pr = (4.5 + lp * 10) * lw;
          for (let side = -1; side <= 1; side += 2) {
            const px = mx - dir * (6 + hash01(p * 41.7) * 16) * lw - dir * lp * 14 * lw;
            const py = clamp(my + side * (10 + lp * (22 + hash01(p * 13.9) * 14)) * lw, 10, h - 10);
            ctx.moveTo(px + pr, py);
            ctx.arc(px, py, pr, 0, TAU);
          }
        }
        ctx.fillStyle = 'rgba(241,245,249,' + puffAlpha.toFixed(3) + ')';
        ctx.fill();
        ctx.strokeStyle = 'rgba(15,23,42,' + (puffAlpha * 0.68).toFixed(3) + ')';
        ctx.lineWidth = 1.2 * lw;
        ctx.stroke();
      }
    }
  }
  recipeSwordOfLight.defaultDuration = 1650;
  recipeSwordOfLight.cinemaHandled = true;

  // =========================================================================
  // 2. gate_of_blades (1450ms) — 万剑齐发·空间剑雨
  // =========================================================================
  function drawLightSword(ctx, tipX, tipY, ux, uy, len, halfW, pal, alpha, lw) {
    if (alpha <= 0.01) return;
    const nx = -uy;
    const ny = ux;
    const baseX = tipX - ux * len;
    const baseY = tipY - uy * len;
    const guardX = tipX - ux * (len * 0.76);
    const guardY = tipY - uy * (len * 0.76);
    const shX = tipX - ux * (len * 0.16);
    const shY = tipY - uy * (len * 0.16);

    // 暗色外衬剑身（浅色盘防发虚）
    ctx.fillStyle = hexToRgba(pal.deep, alpha * 0.9);
    ctx.beginPath();
    ctx.moveTo(tipX + ux * 2.2, tipY + uy * 2.2);
    ctx.lineTo(shX + nx * (halfW + 1.8 * lw), shY + ny * (halfW + 1.8 * lw));
    ctx.lineTo(guardX + nx * (halfW + 1.5 * lw), guardY + ny * (halfW + 1.5 * lw));
    ctx.lineTo(guardX - nx * (halfW + 1.5 * lw), guardY - ny * (halfW + 1.5 * lw));
    ctx.lineTo(shX - nx * (halfW + 1.8 * lw), shY - ny * (halfW + 1.8 * lw));
    ctx.closePath();
    ctx.fill();

    // 金色/相位剑身
    ctx.fillStyle = hexToRgba(pal.primary, alpha * 0.96);
    ctx.beginPath();
    ctx.moveTo(tipX, tipY);
    ctx.lineTo(shX + nx * halfW, shY + ny * halfW);
    ctx.lineTo(guardX + nx * halfW * 0.85, guardY + ny * halfW * 0.85);
    ctx.lineTo(guardX - nx * halfW * 0.85, guardY - ny * halfW * 0.85);
    ctx.lineTo(shX - nx * halfW, shY - ny * halfW);
    ctx.closePath();
    ctx.fill();

    // 白芯剑脊
    ctx.strokeStyle = hexToRgba(pal.core, alpha);
    ctx.lineWidth = Math.max(1.2, halfW * 0.52);
    ctx.beginPath();
    ctx.moveTo(tipX - ux * 1.5, tipY - uy * 1.5);
    ctx.lineTo(guardX, guardY);
    ctx.stroke();

    // 剑格与剑柄
    const gSpan = halfW * 2.4;
    ctx.strokeStyle = hexToRgba(pal.deep, alpha * 0.88);
    ctx.lineWidth = 3.4 * lw;
    ctx.beginPath();
    ctx.moveTo(guardX - nx * gSpan, guardY - ny * gSpan);
    ctx.lineTo(guardX + nx * gSpan, guardY + ny * gSpan);
    ctx.moveTo(guardX, guardY);
    ctx.lineTo(baseX, baseY);
    ctx.stroke();

    ctx.strokeStyle = hexToRgba(pal.core, alpha * 0.95);
    ctx.lineWidth = 1.6 * lw;
    ctx.stroke();
  }

  // 合批绘制全部飞行/插地剑影（5 draws 替代 ~80 draws）+ 飞行拖尾（3 draws）
  function flushBatchedSwords(ctx, count, pal, lw) {
    if (count <= 0) return;

    let hasTail = false;
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (let i = 0; i < count; i++) {
      const o = i * 8;
      const tailLen = SWORD_BUF[o + 7];
      if (tailLen <= 1) continue;
      hasTail = true;
      const cx = SWORD_BUF[o], cy = SWORD_BUF[o + 1];
      const ux = SWORD_BUF[o + 2], uy = SWORD_BUF[o + 3];
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx - ux * tailLen, cy - uy * tailLen);
    }
    if (hasTail) {
      ctx.strokeStyle = hexToRgba(pal.deep, 0.78);
      ctx.lineWidth = 5.4 * lw;
      ctx.stroke();
      ctx.strokeStyle = hexToRgba(pal.primary, 0.88);
      ctx.lineWidth = 2.8 * lw;
      ctx.stroke();
      ctx.strokeStyle = hexToRgba(pal.core, 0.96);
      ctx.lineWidth = 1.2 * lw;
      ctx.stroke();
    }

    ctx.fillStyle = hexToRgba(pal.deep, 0.92);
    ctx.beginPath();
    for (let i = 0; i < count; i++) {
      const o = i * 8;
      const tipX = SWORD_BUF[o], tipY = SWORD_BUF[o + 1];
      const ux = SWORD_BUF[o + 2], uy = SWORD_BUF[o + 3];
      const len = SWORD_BUF[o + 4], halfW = SWORD_BUF[o + 5];
      const nx = -uy, ny = ux;
      const shX = tipX - ux * (len * 0.16), shY = tipY - uy * (len * 0.16);
      const guardX = tipX - ux * (len * 0.76), guardY = tipY - uy * (len * 0.76);
      ctx.moveTo(tipX + ux * 2.2, tipY + uy * 2.2);
      ctx.lineTo(shX + nx * (halfW + 1.9 * lw), shY + ny * (halfW + 1.9 * lw));
      ctx.lineTo(guardX + nx * (halfW + 1.5 * lw), guardY + ny * (halfW + 1.5 * lw));
      ctx.lineTo(guardX - nx * (halfW + 1.5 * lw), guardY - ny * (halfW + 1.5 * lw));
      ctx.lineTo(shX - nx * (halfW + 1.9 * lw), shY - ny * (halfW + 1.9 * lw));
      ctx.closePath();
    }
    ctx.fill();

    ctx.fillStyle = hexToRgba(pal.primary, 0.95);
    ctx.beginPath();
    for (let i = 0; i < count; i++) {
      const o = i * 8;
      const tipX = SWORD_BUF[o], tipY = SWORD_BUF[o + 1];
      const ux = SWORD_BUF[o + 2], uy = SWORD_BUF[o + 3];
      const len = SWORD_BUF[o + 4], halfW = SWORD_BUF[o + 5];
      const nx = -uy, ny = ux;
      const shX = tipX - ux * (len * 0.16), shY = tipY - uy * (len * 0.16);
      const guardX = tipX - ux * (len * 0.76), guardY = tipY - uy * (len * 0.76);
      ctx.moveTo(tipX, tipY);
      ctx.lineTo(shX + nx * halfW, shY + ny * halfW);
      ctx.lineTo(guardX + nx * halfW * 0.85, guardY + ny * halfW * 0.85);
      ctx.lineTo(guardX - nx * halfW * 0.85, guardY - ny * halfW * 0.85);
      ctx.lineTo(shX - nx * halfW, shY - ny * halfW);
      ctx.closePath();
    }
    ctx.fill();

    ctx.strokeStyle = hexToRgba(pal.core, 0.96);
    ctx.lineWidth = Math.max(1.2, 1.6 * lw);
    ctx.beginPath();
    for (let i = 0; i < count; i++) {
      const o = i * 8;
      const tipX = SWORD_BUF[o], tipY = SWORD_BUF[o + 1];
      const ux = SWORD_BUF[o + 2], uy = SWORD_BUF[o + 3];
      const len = SWORD_BUF[o + 4];
      ctx.moveTo(tipX - ux * 1.5, tipY - uy * 1.5);
      ctx.lineTo(tipX - ux * (len * 0.76), tipY - uy * (len * 0.76));
    }
    ctx.stroke();

    ctx.beginPath();
    for (let i = 0; i < count; i++) {
      const o = i * 8;
      const tipX = SWORD_BUF[o], tipY = SWORD_BUF[o + 1];
      const ux = SWORD_BUF[o + 2], uy = SWORD_BUF[o + 3];
      const len = SWORD_BUF[o + 4], halfW = SWORD_BUF[o + 5];
      const nx = -uy, ny = ux;
      const guardX = tipX - ux * (len * 0.76), guardY = tipY - uy * (len * 0.76);
      const baseX = tipX - ux * len, baseY = tipY - uy * len;
      const gSpan = halfW * 2.3;
      ctx.moveTo(guardX - nx * gSpan, guardY - ny * gSpan);
      ctx.lineTo(guardX + nx * gSpan, guardY + ny * gSpan);
      ctx.moveTo(guardX, guardY);
      ctx.lineTo(baseX, baseY);
    }
    ctx.strokeStyle = hexToRgba(pal.deep, 0.9);
    ctx.lineWidth = 3.4 * lw;
    ctx.stroke();
    ctx.strokeStyle = hexToRgba(pal.core, 0.94);
    ctx.lineWidth = 1.5 * lw;
    ctx.stroke();
  }

  function flushBatchedStars(ctx, count, pal) {
    if (count <= 0) return;
    ctx.fillStyle = hexToRgba(pal.deep, 0.86);
    ctx.beginPath();
    for (let i = 0; i < count; i++) {
      const o = i * 5;
      const x = STAR_BUF[o], y = STAR_BUF[o + 1], len = STAR_BUF[o + 2] + 2.0, th = STAR_BUF[o + 3] * 1.45;
      appendCrossArm(ctx, x, y, 1, 0, len, th);
      appendCrossArm(ctx, x, y, 0, 1, len, th);
    }
    ctx.fill();

    ctx.fillStyle = hexToRgba(pal.primary, 0.92);
    ctx.beginPath();
    for (let i = 0; i < count; i++) {
      const o = i * 5;
      const x = STAR_BUF[o], y = STAR_BUF[o + 1], len = STAR_BUF[o + 2], th = STAR_BUF[o + 3];
      appendCrossArm(ctx, x, y, 1, 0, len, th);
      appendCrossArm(ctx, x, y, 0, 1, len, th);
    }
    ctx.fill();

    ctx.fillStyle = hexToRgba(pal.core, 0.98);
    ctx.beginPath();
    for (let i = 0; i < count; i++) {
      const o = i * 5;
      const x = STAR_BUF[o], y = STAR_BUF[o + 1], len = STAR_BUF[o + 2] * 0.84, th = STAR_BUF[o + 3] * 0.45;
      appendCrossArm(ctx, x, y, 1, 0, len, th);
      appendCrossArm(ctx, x, y, 0, 1, len, th);
    }
    ctx.fill();
  }

  function recipeGateOfBlades(ctx, boardApi, t, opts) {
    const st = getPlayState(opts, t);
    const pal = resolveIconicPal(boardApi, opts, 'gate_of_blades');
    const isCompact = !!(boardApi && boardApi.isCompact);
    const lw = isCompact ? 0.72 : 1;
    const w = (boardApi && boardApi.w) || 720;
    const h = (boardApi && boardApi.h) || 200;

    const fromIdx = opts && opts.fromCell != null ? Math.round(Number(opts.fromCell)) : 1;
    const primaryTargets = collectTargetIndices(opts, fromIdx < 4 ? 6 : 2);
    const mainTargetIdx = primaryTargets[0];
    const rFrom = safeCellRect(boardApi, fromIdx, FALLBACK_RECT_A);
    const rMain = safeCellRect(boardApi, mainTargetIdx, FALLBACK_RECT_B);

    HIT_CELLS_BUF.length = 0;
    for (let i = 0; i < primaryTargets.length; i++) HIT_CELLS_BUF.push(primaryTargets[i]);
    if (HIT_CELLS_BUF.length < 3) {
      const leftN = clamp(mainTargetIdx - 1, 0, 8);
      const rightN = clamp(mainTargetIdx + 1, 0, 8);
      if (leftN !== fromIdx) pushUniqueIdx(HIT_CELLS_BUF, leftN);
      if (rightN !== fromIdx) pushUniqueIdx(HIT_CELLS_BUF, rightN);
    }

    // 1) 合批攻方上空 6~9 枚空间涟漪门（5 draws + <=3 光晕替代 45 draws）
    const gateCount = isCompact ? 6 : 9;
    const gateBaseX = rFrom.cx;
    const gateSpanX = Math.min(w * 0.34, rFrom.w * 2.3);
    const minGy = isCompact ? 20 : 18;
    let activeGates = 0;
    let maxGateA = 0;
    for (let g = 0; g < gateCount; g++) {
      const f = gateCount > 1 ? (g / (gateCount - 1) - 0.5) : 0;
      GATE_X[g] = clamp(gateBaseX + f * gateSpanX + (hash01(g * 19.3) - 0.5) * 16, 20, w - 20);
      GATE_Y[g] = clamp(h * (0.15 + 0.21 * hash01(g * 31.7)), minGy, h * 0.42);
      const openStart = 0.02 + (g / gateCount) * 0.24;
      const closeStart = 0.72 + (g / gateCount) * 0.14;
      const openP = easeOutExpo(seg(t, openStart, openStart + 0.12));
      const closeP = 1 - easeInCubic(seg(t, closeStart, closeStart + 0.12));
      const ga = openP * closeP;
      GATE_A[g] = ga;
      GATE_R[g] = (12.5 + (g % 3) * 3.2) * lw * openP;
      if (ga > 0.01) {
        activeGates++;
        if (ga > maxGateA) maxGateA = ga;
      }
    }

    if (activeGates > 0) {
      const glowStep = isCompact ? 2 : 3;
      for (let g = 0; g < gateCount; g += glowStep) {
        if (GATE_A[g] > 0.02) safeGlow(boardApi, ctx, GATE_X[g], GATE_Y[g], GATE_R[g] * 2.2, pal.primary, GATE_A[g] * 0.38);
      }
      ctx.beginPath();
      for (let g = 0; g < gateCount; g++) {
        if (GATE_A[g] <= 0.01) continue;
        ctx.moveTo(GATE_X[g] + GATE_R[g], GATE_Y[g]);
        ctx.arc(GATE_X[g], GATE_Y[g], GATE_R[g], 0, TAU);
      }
      ctx.strokeStyle = hexToRgba(pal.deep, maxGateA * 0.9);
      ctx.lineWidth = 3.8 * lw;
      ctx.stroke();
      ctx.strokeStyle = hexToRgba(pal.primary, maxGateA * 0.96);
      ctx.lineWidth = 1.7 * lw;
      ctx.stroke();

      ctx.beginPath();
      for (let g = 0; g < gateCount; g++) {
        if (GATE_A[g] <= 0.01) continue;
        appendPolySubpath(ctx, GATE_X[g], GATE_Y[g], GATE_R[g] * 0.72, 6, t * 3.8 * (g % 2 === 0 ? 1 : -1) + g, 1);
      }
      ctx.strokeStyle = hexToRgba(pal.deep, maxGateA * 0.65);
      ctx.lineWidth = 2.2 * lw;
      ctx.stroke();
      ctx.strokeStyle = hexToRgba(pal.core, maxGateA * 0.9);
      ctx.lineWidth = 1.15 * lw;
      ctx.stroke();

      ctx.beginPath();
      for (let g = 0; g < gateCount; g++) {
        if (GATE_A[g] <= 0.01) continue;
        const rr = GATE_R[g] * (0.3 + 0.65 * ((t * 2.6 + g * 0.27) % 1));
        ctx.moveTo(GATE_X[g] + rr, GATE_Y[g]);
        ctx.arc(GATE_X[g], GATE_Y[g], rr, 0, TAU);
      }
      ctx.strokeStyle = hexToRgba(pal.core, maxGateA * 0.62);
      ctx.lineWidth = 1.0 * lw;
      ctx.stroke();
    }

    // 2) 合批 10~16 柄剑影斜插轰击
    const swordCount = isCompact ? 10 : 16;
    let swBatchCount = 0;
    let starBatchCount = 0;
    for (let s = 0; s < swordCount; s++) {
      const gIdx = s % gateCount;
      const gx = GATE_X[gIdx], gy = GATE_Y[gIdx];
      const cellIdx = HIT_CELLS_BUF[s % HIT_CELLS_BUF.length];
      const rc = safeCellRect(boardApi, cellIdx, FALLBACK_RECT_B);
      const tx = rc.cx + (hash01(s * 53.1) - 0.5) * rc.w * 0.62;
      const ty = rc.y + rc.h * (0.64 + hash01(s * 23.9) * 0.22);

      const launchT = 0.13 + (s / swordCount) * 0.52;
      const flightDur = 0.11;
      const hitT = launchT + flightDur;
      if (t < launchT) continue;

      const dx = tx - gx;
      const dy = ty - gy;
      const dist = Math.hypot(dx, dy) || 1;
      const ux = dx / dist;
      const uy = dy / dist;

      if (t < hitT) {
        const fp = easeInCubic(seg(t, launchT, hitT));
        const cx = lerp(gx, tx, fp);
        const cy = lerp(gy, ty, fp);
        const tailLen = Math.min(dist * fp, 52 * lw);
        if (swBatchCount < 24) {
          const o = swBatchCount * 8;
          SWORD_BUF[o] = cx; SWORD_BUF[o + 1] = cy;
          SWORD_BUF[o + 2] = ux; SWORD_BUF[o + 3] = uy;
          SWORD_BUF[o + 4] = 27 * lw; SWORD_BUF[o + 5] = 3.2 * lw;
          SWORD_BUF[o + 6] = 0.98; SWORD_BUF[o + 7] = tailLen;
          swBatchCount++;
        }
      } else {
        once(st, 'swHit_' + s, () => {
          safePulse(boardApi, cellIdx, pal.primary, 130);
          if (s % 3 === 0) {
            safeShake(boardApi, 2.0, 80);
            safeNudge(boardApi, cellIdx, (s % 2 === 0 ? 1 : -1) * 4, 2, 110);
          }
        });

        const postP = seg(t, hitT, hitT + 0.24);
        const burstP = seg(t, hitT, hitT + 0.10);
        if (burstP < 1 && starBatchCount < 20) {
          const o = starBatchCount * 5;
          STAR_BUF[o] = tx; STAR_BUF[o + 1] = ty;
          STAR_BUF[o + 2] = (13 + 13 * easeOutCubic(burstP)) * lw;
          STAR_BUF[o + 3] = 2.6 * lw; STAR_BUF[o + 4] = 1 - burstP;
          starBatchCount++;
        }
        if (postP < 1 && swBatchCount < 24) {
          const vibX = postP < 0.28 ? Math.sin(t * 95 + s) * 2.0 * lw : 0;
          const o = swBatchCount * 8;
          SWORD_BUF[o] = tx + vibX; SWORD_BUF[o + 1] = ty;
          SWORD_BUF[o + 2] = ux; SWORD_BUF[o + 3] = uy;
          SWORD_BUF[o + 4] = 24 * lw; SWORD_BUF[o + 5] = 2.7 * lw;
          SWORD_BUF[o + 6] = (1 - easeInCubic(postP)) * 0.88; SWORD_BUF[o + 7] = 0;
          swBatchCount++;
        }
      }
    }

    flushBatchedSwords(ctx, swBatchCount, pal, lw);
    flushBatchedStars(ctx, starBatchCount, pal);

    // 3) 末端大剑贯穿收尾 + 45ms 顿帧 + 局部柔闪 (<= 0.20)
    if (t >= 0.72) {
      const topX = rMain.cx - (rMain.cx >= rFrom.cx ? 1 : -1) * 18 * lw;
      const topY = -18;
      const landX = rMain.cx;
      const landY = rMain.y + rMain.h * 0.78;
      const fdx = landX - topX;
      const fdy = landY - topY;
      const fLen = Math.hypot(fdx, fdy) || 1;
      const fux = fdx / fLen;
      const fuy = fdy / fLen;

      const dropP = easeInCubic(seg(t, 0.72, 0.80));
      const inHitstop = t >= 0.80 && t <= 0.831;
      const finFade = t < 0.831 ? 1 : (1 - easeInCubic(seg(t, 0.831, 1.0)));
      const tipX = lerp(topX, landX, dropP);
      const tipY = lerp(topY, landY, dropP);

      if (t >= 0.80) {
        once(st, 'finalBladeImpact', () => {
          safeHitFrame(boardApi, opts);
          safeShake(boardApi, 5.2, 260);
          for (let i = 0; i < HIT_CELLS_BUF.length; i++) {
            safePulse(boardApi, HIT_CELLS_BUF[i], pal.core, 300);
            safeNudge(boardApi, HIT_CELLS_BUF[i], 0, 7, 220);
            safeDecal(boardApi, HIT_CELLS_BUF[i], 'shard', 3, pal.primary);
          }
          if (opts && opts.targetUnitId) safeNudge(boardApi, opts.targetUnitId, 0, 9, 220);
        });
      }

      if (finFade > 0.01) {
        if (t >= 0.80) {
          const shockP = inHitstop ? 0.14 : seg(t, 0.831, 0.98);
          safeGlow(boardApi, ctx, landX, landY, 60 * lw, pal.primary, finFade * 0.56);
          ctx.beginPath();
          ctx.ellipse(landX, landY, rMain.w * (0.35 + 0.85 * easeOutCubic(shockP)), rMain.h * 0.28, 0, 0, TAU);
          ctx.strokeStyle = hexToRgba(pal.deep, finFade * 0.9);
          ctx.lineWidth = 4.6 * lw;
          ctx.stroke();
          ctx.strokeStyle = hexToRgba(pal.core, finFade * 0.96);
          ctx.lineWidth = 2.0 * lw;
          ctx.stroke();

          drawCrossStar(ctx, landX, landY, 50 * lw * (0.8 + 0.28 * (1 - shockP)), 6.0 * lw, 0, pal, finFade);
        }

        drawLightSword(ctx, tipX, tipY, fux, fuy, (isCompact ? 62 : 76) * lw, (isCompact ? 7.2 : 8.5) * lw, pal, finFade, lw);
      }

      // 局部落点柔闪（替代原 0.64 全盘爆闪，峰值 <= 0.20）
      if (t >= 0.80 && t < 0.835) {
        const fa = 1 - seg(t, 0.80, 0.835);
        drawLocalSoftFlash(ctx, landX, landY, Math.max(rMain.w * 1.45, 86 * lw), pal.core, 0.20 * fa);
      }
    }
  }
  recipeGateOfBlades.defaultDuration = 1450;
  recipeGateOfBlades.cinemaHandled = true;

  // =========================================================================
  // 3. excalibur_verdict (1550ms) — 誓约圣剑·苍穹断罪（全合批 + 局部柔闪 <= 0.22）
  // =========================================================================
  function recipeExcaliburVerdict(ctx, boardApi, t, opts) {
    const st = getPlayState(opts, t);
    const pal = resolveIconicPal(boardApi, opts, 'excalibur_verdict');
    const isCompact = !!(boardApi && boardApi.isCompact);
    const lw = isCompact ? 0.72 : 1;
    const pMul = isCompact ? 0.5 : 1;
    const w = (boardApi && boardApi.w) || 720;
    const h = (boardApi && boardApi.h) || 200;

    const fromIdx = opts && opts.fromCell != null ? Math.round(Number(opts.fromCell)) : 1;
    const targets = collectTargetIndices(opts, fromIdx < 4 ? 7 : 1);
    const pathCells = collectCorridorCells(boardApi, fromIdx, targets, opts);
    const rFrom = safeCellRect(boardApi, fromIdx, FALLBACK_RECT_A);
    const farIdx = pathCells[pathCells.length - 1];
    const rEnd = safeCellRect(boardApi, farIdx, FALLBACK_RECT_B);
    const dir = (rEnd.cx >= rFrom.cx) ? 1 : -1;

    const dimEnv = easeOutCubic(seg(t, 0, 0.12)) * (1 - easeInCubic(seg(t, 0.84, 1)));
    if (dimEnv > 0.01) {
      const dimAlpha = (boardApi && boardApi.isLight ? 0.20 : 0.36) * dimEnv;
      ctx.fillStyle = 'rgba(10,7,2,' + dimAlpha.toFixed(3) + ')';
      ctx.fillRect(0, 0, w, h);
    }

    // 阶段 1 (0 ~ 0.52): 合批冲天旋风粒子 + 巨型竖向光剑 + 深墨边挥劈弧光
    if (t < 0.52) {
      once(st, 'exCharge', () => {
        safePulse(boardApi, fromIdx, pal.primary, 360);
        safeNudge(boardApi, (opts && opts.unitId) || fromIdx, 0, -6, 300);
      });

      const gatherP = easeOutCubic(seg(t, 0, 0.34));
      const holdFade = t < 0.42 ? 1 : (1 - seg(t, 0.42, 0.52));

      // 合批冲天旋风粒子（2 draws 替代 28 draws）
      const windToGold = seg(t, 0.14, 0.26);
      const swirlCount = isCompact ? 8 : 14;
      ctx.beginPath();
      for (let i = 0; i < swirlCount; i++) {
        const p = (t * 2.2 + i / swirlCount) % 1;
        const ang = p * TAU * 2.2 + i * 1.1;
        const rad = lerp(rFrom.w * 0.54, rFrom.w * 0.14, p);
        const sx = rFrom.cx + Math.cos(ang) * rad;
        const sy = lerp(rFrom.y + rFrom.h * 0.88, isCompact ? 12 : 8, p);
        const pr = (2.2 + 2.2 * (1 - p)) * lw + 1.5 * lw;
        ctx.moveTo(sx + pr, sy);
        ctx.arc(sx, sy, pr, 0, TAU);
      }
      ctx.fillStyle = hexToRgba(pal.deep, holdFade * 0.86);
      ctx.fill();

      ctx.beginPath();
      for (let i = 0; i < swirlCount; i++) {
        const p = (t * 2.2 + i / swirlCount) % 1;
        const ang = p * TAU * 2.2 + i * 1.1;
        const rad = lerp(rFrom.w * 0.54, rFrom.w * 0.14, p);
        const sx = rFrom.cx + Math.cos(ang) * rad;
        const sy = lerp(rFrom.y + rFrom.h * 0.88, isCompact ? 12 : 8, p);
        const pr = (2.2 + 2.2 * (1 - p)) * lw;
        ctx.moveTo(sx + pr, sy);
        ctx.arc(sx, sy, pr, 0, TAU);
      }
      ctx.fillStyle = hexToRgba(windToGold < 0.5 ? '#E2E8F0' : pal.primary, holdFade * 0.94);
      ctx.fill();

      const pivotX = rFrom.cx;
      const pivotY = rFrom.cy + rFrom.h * 0.06;
      const swingP = easeInCubic(seg(t, 0.41, 0.50));
      const swordAngle = -Math.PI * 0.5 + dir * swingP * (Math.PI * 0.58);
      const bladeLen = Math.min(h * 0.88, (isCompact ? 124 : 158) * lw) * gatherP;
      const bladeHalfW = (isCompact ? 8.5 : 11 + 3.5 * gatherP) * lw;

      // 挥劈弧光残影扇面（补齐深墨外轮廓防浅底洗白）
      if (swingP > 0.02) {
        const startAng = -Math.PI * 0.5;
        const anticlockwise = dir < 0;
        ctx.fillStyle = hexToRgba(pal.primary, holdFade * 0.42);
        ctx.beginPath();
        ctx.moveTo(pivotX, pivotY);
        ctx.arc(pivotX, pivotY, bladeLen * 0.92, startAng, swordAngle, anticlockwise);
        ctx.closePath();
        ctx.fill();

        ctx.beginPath();
        ctx.arc(pivotX, pivotY, bladeLen * 0.90, startAng, swordAngle, anticlockwise);
        ctx.strokeStyle = hexToRgba(pal.deep, holdFade * 0.9);
        ctx.lineWidth = 7.4 * lw;
        ctx.stroke();
        ctx.strokeStyle = hexToRgba(pal.core, holdFade * 0.96);
        ctx.lineWidth = 3.6 * lw;
        ctx.stroke();
      }

      const sux = Math.cos(swordAngle);
      const suy = Math.sin(swordAngle);
      const tipX = pivotX + sux * bladeLen;
      const tipY = pivotY + suy * bladeLen;
      safeGlow(boardApi, ctx, pivotX + sux * bladeLen * 0.45, pivotY + suy * bladeLen * 0.45, 54 * lw, pal.primary, holdFade * 0.5);
      drawLightSword(ctx, tipX, tipY, sux, suy, bladeLen, bladeHalfW, pal, holdFade, lw);

      if (t >= 0.34 && t < 0.44) {
        const flareA = Math.sin(seg(t, 0.34, 0.44) * Math.PI);
        drawCrossStar(ctx, clamp(tipX, 16, w - 16), Math.max(isCompact ? 16 : 12, tipY), (isCompact ? 34 : 44) * lw * flareA, 5.0 * lw, 0, pal, flareA);
      }
    }

    // 阶段 2 & 3 (0.49 ~ 1.0): 局部柔闪(<=0.22) + 65ms 顿帧 + 月牙光浪 + 合批通天光瀑
    if (t >= 0.49) {
      once(st, 'exCleaved', () => {
        safeHitFrame(boardApi, opts);
        safeShake(boardApi, 5.8, 320);
        safeNudge(boardApi, (opts && opts.unitId) || fromIdx, dir * 12, 2, 220);
        for (let i = 0; i < targets.length; i++) {
          safeNudge(boardApi, targets[i], dir * 9, -4, 240);
        }
        if (opts && opts.targetUnitId) safeNudge(boardApi, opts.targetUnitId, dir * 10, -4, 240);
      });

      const inHitstop = t >= 0.512 && t <= 0.554;
      const waveP = t < 0.512 ? 0.06 : (inHitstop ? 0.09 : easeOutCubic(seg(t, 0.554, 0.86)));
      const cascadeFade = t < 0.82 ? 1 : (1 - easeInCubic(seg(t, 0.82, 1.0)));

      const startX = rFrom.cx + dir * rFrom.w * 0.25;
      const endX = dir > 0 ? Math.min(w - 4, rEnd.x + rEnd.w + 18) : Math.max(4, rEnd.x - 18);
      const waveX = lerp(startX, endX, waveP);

      // 1) 合批沿途通天光瀑（4 draws 替代 21+ fillRect，补齐深墨双侧锐边防浅底洗白）
      let passedAny = false;
      for (let i = 0; i < pathCells.length; i++) {
        const cIdx = pathCells[i];
        const rc = safeCellRect(boardApi, cIdx, FALLBACK_RECT_B);
        const passed = dir > 0 ? (waveX >= rc.cx - rc.w * 0.25) : (waveX <= rc.cx + rc.w * 0.25);
        if (!passed) continue;
        passedAny = true;
        once(st, 'exCell_' + cIdx, () => {
          safePulse(boardApi, cIdx, pal.core, 320);
          safeDecal(boardApi, cIdx, 'foil', 3, pal.primary);
        });
      }

      if (passedAny && cascadeFade > 0.01) {
        const pf = cascadeFade * (0.84 + 0.16 * Math.sin(t * 44));
        const colRatio = 0.56 + 0.20 * (1 - waveP);
        const topY = isCompact ? 6 : 0;
        const colH = h - topY;

        ctx.beginPath();
        for (let i = 0; i < pathCells.length; i++) {
          const rc = safeCellRect(boardApi, pathCells[i], FALLBACK_RECT_B);
          const passed = dir > 0 ? (waveX >= rc.cx - rc.w * 0.25) : (waveX <= rc.cx + rc.w * 0.25);
          if (!passed) continue;
          const cw = rc.w * colRatio;
          ctx.rect(rc.cx - cw * 0.60, topY, cw * 1.20, colH);
        }
        ctx.fillStyle = hexToRgba(pal.deep, pf * 0.56);
        ctx.fill();

        ctx.beginPath();
        for (let i = 0; i < pathCells.length; i++) {
          const rc = safeCellRect(boardApi, pathCells[i], FALLBACK_RECT_B);
          const passed = dir > 0 ? (waveX >= rc.cx - rc.w * 0.25) : (waveX <= rc.cx + rc.w * 0.25);
          if (!passed) continue;
          const cw = rc.w * colRatio;
          ctx.rect(rc.cx - cw * 0.48, topY, cw * 0.96, colH);
        }
        ctx.fillStyle = hexToRgba(pal.primary, pf * 0.68);
        ctx.fill();

        ctx.beginPath();
        for (let i = 0; i < pathCells.length; i++) {
          const rc = safeCellRect(boardApi, pathCells[i], FALLBACK_RECT_B);
          const passed = dir > 0 ? (waveX >= rc.cx - rc.w * 0.25) : (waveX <= rc.cx + rc.w * 0.25);
          if (!passed) continue;
          const cw = rc.w * colRatio;
          ctx.rect(rc.cx - cw * 0.19, topY, cw * 0.38, colH);
        }
        ctx.fillStyle = hexToRgba(pal.core, pf * 0.92);
        ctx.fill();

        ctx.beginPath();
        for (let i = 0; i < pathCells.length; i++) {
          const rc = safeCellRect(boardApi, pathCells[i], FALLBACK_RECT_B);
          const passed = dir > 0 ? (waveX >= rc.cx - rc.w * 0.25) : (waveX <= rc.cx + rc.w * 0.25);
          if (!passed) continue;
          const halfC = rc.w * colRatio * 0.58;
          ctx.moveTo(rc.cx - halfC, topY);
          ctx.lineTo(rc.cx - halfC, h);
          ctx.moveTo(rc.cx + halfC, topY);
          ctx.lineTo(rc.cx + halfC, h);
        }
        ctx.strokeStyle = hexToRgba(pal.deep, pf * 0.85);
        ctx.lineWidth = 1.6 * lw;
        ctx.stroke();
      }

      // 2) 横扫整条廊道的巨型月牙光浪（深墨外轮廓 + 黄金主体 + 白芯）
      if (waveP < 0.99 && cascadeFade > 0.05) {
        const cresH = h * (isCompact ? 0.84 : 0.92);
        const cresHalfH = cresH * 0.5;
        const cresY = h * 0.52;
        const bow = dir * (42 * lw);
        const thick = dir * (21 * lw);

        ctx.fillStyle = hexToRgba(pal.deep, cascadeFade * 0.92);
        ctx.beginPath();
        ctx.moveTo(waveX - bow * 0.36, cresY - cresHalfH);
        ctx.quadraticCurveTo(waveX + bow * 1.14, cresY, waveX - bow * 0.36, cresY + cresHalfH);
        ctx.quadraticCurveTo(waveX + bow * 0.30 - thick, cresY, waveX - bow * 0.36, cresY - cresHalfH);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = hexToRgba(pal.primary, cascadeFade * 0.96);
        ctx.beginPath();
        ctx.moveTo(waveX - bow * 0.3, cresY - cresHalfH * 0.95);
        ctx.quadraticCurveTo(waveX + bow * 1.0, cresY, waveX - bow * 0.3, cresY + cresHalfH * 0.95);
        ctx.quadraticCurveTo(waveX + bow * 0.42 - thick * 0.72, cresY, waveX - bow * 0.3, cresY - cresHalfH * 0.95);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = hexToRgba(pal.core, cascadeFade);
        ctx.beginPath();
        ctx.moveTo(waveX - bow * 0.16, cresY - cresHalfH * 0.84);
        ctx.quadraticCurveTo(waveX + bow * 0.92, cresY, waveX - bow * 0.16, cresY + cresHalfH * 0.84);
        ctx.quadraticCurveTo(waveX + bow * 0.62, cresY, waveX - bow * 0.16, cresY - cresHalfH * 0.84);
        ctx.closePath();
        ctx.fill();
      }

      // 3) 合批鎏金上升余烬粒子（3 draws 替代 44 fillRect）
      const emberP = seg(t, 0.55, 1.0);
      if (emberP > 0 && cascadeFade > 0.02) {
        const eCount = Math.max(8, Math.round(20 * pMul));
        ctx.beginPath();
        for (let e = 0; e < eCount; e++) {
          const rc = safeCellRect(boardApi, pathCells[e % pathCells.length], FALLBACK_RECT_B);
          const ep = (emberP * 1.4 + hash01(e * 37.9)) % 1;
          const ex = rc.cx + (hash01(e * 17.1) - 0.5) * rc.w * 0.84 + dir * ep * 12 * lw;
          const ey = clamp(lerp(rc.y + rc.h * 0.86, rc.y - 10, ep), 8, h - 6);
          const er = (1.9 + 2.0 * hash01(e * 71.3)) * lw + 0.9;
          ctx.rect(ex - er, ey - er, er * 2, er * 2);
        }
        ctx.fillStyle = hexToRgba(pal.deep, cascadeFade * 0.84);
        ctx.fill();

        ctx.beginPath();
        for (let e = 1; e < eCount; e += 2) {
          const rc = safeCellRect(boardApi, pathCells[e % pathCells.length], FALLBACK_RECT_B);
          const ep = (emberP * 1.4 + hash01(e * 37.9)) % 1;
          const ex = rc.cx + (hash01(e * 17.1) - 0.5) * rc.w * 0.84 + dir * ep * 12 * lw;
          const ey = clamp(lerp(rc.y + rc.h * 0.86, rc.y - 10, ep), 8, h - 6);
          const er = (1.9 + 2.0 * hash01(e * 71.3)) * lw;
          ctx.rect(ex - er, ey - er, er * 2, er * 2);
        }
        ctx.fillStyle = hexToRgba(pal.primary, cascadeFade * 0.92);
        ctx.fill();

        ctx.beginPath();
        for (let e = 0; e < eCount; e += 2) {
          const rc = safeCellRect(boardApi, pathCells[e % pathCells.length], FALLBACK_RECT_B);
          const ep = (emberP * 1.4 + hash01(e * 37.9)) % 1;
          const ex = rc.cx + (hash01(e * 17.1) - 0.5) * rc.w * 0.84 + dir * ep * 12 * lw;
          const ey = clamp(lerp(rc.y + rc.h * 0.86, rc.y - 10, ep), 8, h - 6);
          const er = (1.9 + 2.0 * hash01(e * 71.3)) * lw;
          ctx.rect(ex - er, ey - er, er * 2, er * 2);
        }
        ctx.fillStyle = hexToRgba(pal.core, cascadeFade * 0.96);
        ctx.fill();
      }

      // 局部劈斩柔闪 + 水平断罪线（替代原 0.82/0.78 全盘反色双重爆闪，峰值 <= 0.22）
      if (t < 0.545) {
        const fa = 1 - seg(t, 0.49, 0.545);
        drawLocalSoftFlash(ctx, waveX, rFrom.cy, Math.min(w * 0.32, 145 * lw), pal.core, 0.22 * fa);
        ctx.beginPath();
        ctx.moveTo(startX, rFrom.cy);
        ctx.lineTo(endX, rFrom.cy);
        ctx.strokeStyle = hexToRgba(pal.deep, 0.92 * fa);
        ctx.lineWidth = 7.2 * lw;
        ctx.stroke();
        ctx.strokeStyle = hexToRgba(pal.core, fa);
        ctx.lineWidth = 2.6 * lw;
        ctx.stroke();
      }
    }
  }
  recipeExcaliburVerdict.defaultDuration = 1550;
  recipeExcaliburVerdict.cinemaHandled = true;

  // =========================================================================
  // 注册全部 3 套大作级通用原型（同步下压 juice flashAlpha <= 0.22，支持 pending 队列）
  // =========================================================================
  const RECIPE_DEFS = [
    {
      id: 'sword_of_light',
      fn: recipeSwordOfLight,
      juice: { startSfx: 'beam_charge_fire', hitSfx: 'ult_impact', hitAt: 0.48, hitstopMs: 75, flashAlpha: 0.22, shakePower: 5.8, shakeMs: 260 },
    },
    {
      id: 'gate_of_blades',
      fn: recipeGateOfBlades,
      juice: { startSfx: 'parry_clang', hitSfx: 'slash_heavy', hitAt: 0.80, hitstopMs: 60, flashAlpha: 0.20, shakePower: 5.2, shakeMs: 230 },
    },
    {
      id: 'excalibur_verdict',
      fn: recipeExcaliburVerdict,
      juice: { startSfx: 'beam_charge_fire', hitSfx: 'ult_impact', hitAt: 0.49, hitstopMs: 75, flashAlpha: 0.22, shakePower: 5.8, shakeMs: 260 },
    },
  ];

  try {
    const hostWin = P || (typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : null));
    const boardFx =
      (hostWin && hostWin.ChordBoardFx) ||
      (typeof window !== 'undefined' && window.ChordBoardFx) ||
      (typeof globalThis !== 'undefined' && globalThis.ChordBoardFx) ||
      null;

    if (boardFx && typeof boardFx.registerBoardVfxRecipe === 'function') {
      for (let i = 0; i < RECIPE_DEFS.length; i++) {
        boardFx.registerBoardVfxRecipe(RECIPE_DEFS[i].id, RECIPE_DEFS[i].fn, RECIPE_DEFS[i].juice);
      }
    } else if (hostWin) {
      hostWin.__ChordBoardFxPendingRecipes = hostWin.__ChordBoardFxPendingRecipes || {};
      for (let i = 0; i < RECIPE_DEFS.length; i++) {
        hostWin.__ChordBoardFxPendingRecipes[RECIPE_DEFS[i].id] = RECIPE_DEFS[i].fn;
      }
      if (typeof window !== 'undefined' && window !== hostWin) {
        window.__ChordBoardFxPendingRecipes = window.__ChordBoardFxPendingRecipes || {};
        for (let i = 0; i < RECIPE_DEFS.length; i++) {
          window.__ChordBoardFxPendingRecipes[RECIPE_DEFS[i].id] = RECIPE_DEFS[i].fn;
        }
      }
    }
  } catch (_) {}
})();

    // === SOURCE: 07n_board_fx_eastern_s.js ===
/* 07n_board_fx_eastern_s.js — 调律战斗 · 东方神秘学 S 级电影感格子特效插件
 * 1. rift_gap_slash         (1650ms): 紫之隙间 · 境界斩裂（虚空裂纹→立体锯齿紫黑隙间+深红竖瞳+丝带→交叉斩裂+80ms顿帧→拉链闭合）
 * 2. spellcard_danmaku_ring (1680ms): 符卡宣言 · 梦想封印花阵（金红双层八卦符阵+符纸→7枚发光阴阳玉螺旋蓄压→彩虹光柱爆裂+75ms顿帧→散华余韵）
 * 3. star_rail_beam         (1720ms): 极限魔炮 · 八卦星轨贯通（八卦炉聚能吸尘→极细瞄准线锁定整排→白金核心+七彩星轨洪流+85ms顿帧→星屑余烬）
 * 4. backdoor_pure_danmaku  (1650ms): 后户秘神 · 纯光弹幕地狱（朱金雕花暗门推开倾泻四季纯光→几何菱星弹幕锁定→同步穿透纯光冲击波+75ms顿帧→合门消散）
 * 遵循 BOARD_VFX_CONTRACT.md：
 * - 0 写死角色名或大区名
 * - 0 backdrop-filter / 0 drop-shadow / 0 逐帧阴影模糊（辉光全走 api.drawGlowStamp）
 * - 单帧 ctx.save/restore <= 6（弹幕/粒子循环零 save/restore）
 * - 严格格内聚焦不糊脸、暗/浅双模加暗墨外衬、390px 移动端自动降级、Node 无 DOM 自动 no-op
 */
(function initChordBoardFxEasternS() {
  'use strict';

  var P = (typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : null));
  if (!P) return;
  try {
    if (typeof window !== 'undefined' && window.parent && window.parent.document) P = window.parent;
  } catch (e) {}

  var TAU = Math.PI * 2;
  var playStateMap = typeof WeakMap === 'function' ? new WeakMap() : null;

  var FALLBACK_PALETTES = {
    '炽': { phase: '炽', core: '#FFF3D1', primary: '#FF5E3A', deep: '#9E1B1B' },
    '霜': { phase: '霜', core: '#E8FCFF', primary: '#5EE7FF', deep: '#175B8A' },
    '岚': { phase: '岚', core: '#E8FFF6', primary: '#34E8B6', deep: '#0E6B5C' },
    '岩': { phase: '岩', core: '#FFF6DC', primary: '#E6A83A', deep: '#6E4715' },
    '霆': { phase: '霆', core: '#FFFDE0', primary: '#FFE14D', deep: '#7A5B00' },
    '潮': { phase: '潮', core: '#E4F4FF', primary: '#3B9EFF', deep: '#123F7D' },
    '灵': { phase: '灵', core: '#F7EAFF', primary: '#D97BFF', deep: '#5C1E8A' },
    '蚀': { phase: '蚀', core: '#FFE6F0', primary: '#FF2A7A', deep: '#5A0E38' },
    '无相': { phase: '无相', core: '#F4F7FC', primary: '#00F5D4', deep: '#1A2438' }
  };

  var RAINBOW_7 = ['#FF3B5C', '#FF8A2B', '#FFE14D', '#2EE68A', '#38BDF8', '#7C5CFF', '#F472B6'];
  var SEASON_4 = ['#FB7185', '#10B981', '#F59E0B', '#38BDF8'];

  // ---------- 数学、缓动与顿帧工具 ----------
  function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }
  function clamp01(v) { return v <= 0 ? 0 : (v >= 1 ? 1 : v); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function seg(t, a, b) { return b <= a ? (t >= b ? 1 : 0) : clamp01((t - a) / (b - a)); }
  function easeOutCubic(t) { t = clamp01(t); return 1 - Math.pow(1 - t, 3); }
  function easeInCubic(t) { t = clamp01(t); return t * t * t; }
  function easeOutExpo(t) { t = clamp01(t); return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t); }
  function easeOutBack(t) {
    t = clamp01(t);
    var c1 = 1.70158, c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  }
  function seeded(n) {
    var x = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
    return x - Math.floor(x);
  }
  function hitstopWarp(t, start, end) {
    if (t <= start) return t;
    if (t < end) return start + (t - start) * 0.1;
    var span = end - start;
    return clamp01(start + span * 0.1 + ((t - end) / Math.max(0.001, 1 - end)) * (1 - start - span * 0.1));
  }

  function hexToRgba(hex, alpha) {
    var a = clamp01(alpha == null ? 1 : alpha);
    if (typeof hex !== 'string') return 'rgba(168,85,247,' + a.toFixed(3) + ')';
    var s = hex.trim();
    if (s.indexOf('rgb') === 0) return s;
    var h = s.charAt(0) === '#' ? s.slice(1) : s;
    var full = h.length === 3 ? (h[0] + h[0] + h[1] + h[1] + h[2] + h[2]) : h;
    var n = parseInt(full, 16);
    if (full.length !== 6 || isNaN(n)) return 'rgba(168,85,247,' + a.toFixed(3) + ')';
    return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a.toFixed(3) + ')';
  }

  function getPlayState(opts, t) {
    var key = opts && typeof opts === 'object' ? opts : null;
    var st = null;
    if (key && playStateMap) {
      st = playStateMap.get(key);
      if (!st) {
        st = { lastT: -1, fired: Object.create(null) };
        playStateMap.set(key, st);
      }
    } else if (key) {
      st = key.__easternSFxState || (key.__easternSFxState = { lastT: -1, fired: Object.create(null) });
    } else {
      st = { lastT: -1, fired: Object.create(null) };
    }
    if (t < st.lastT - 0.05) st.fired = Object.create(null);
    st.lastT = t;
    return st;
  }

  function once(st, id, fn) {
    if (!st || st.fired[id]) return;
    st.fired[id] = true;
    try { fn(); } catch (_) {}
  }

  function getPal(api, phase) {
    var ph = phase || '灵';
    if (api && typeof api.palette === 'function') {
      try {
        var p = api.palette(ph);
        if (p && p.primary) {
          var fb = FALLBACK_PALETTES[ph] || FALLBACK_PALETTES['灵'];
          return { phase: p.phase || fb.phase, core: p.core || fb.core, primary: p.primary || fb.primary, deep: p.deep || fb.deep };
        }
      } catch (_) {}
    }
    return FALLBACK_PALETTES[ph] || FALLBACK_PALETTES['灵'];
  }

  function resolveToCell(opts, fallbackIdx) {
    if (opts && opts.toCell != null) return opts.toCell;
    if (opts && Array.isArray(opts.toCells) && opts.toCells.length) return opts.toCells[0];
    return fallbackIdx != null ? fallbackIdx : null;
  }

  function resolveTargetIdx(opts, fallbackIdx) {
    var to = resolveToCell(opts, null);
    if (to != null) return to;
    if (opts && opts.fromCell != null) return opts.fromCell;
    return fallbackIdx != null ? fallbackIdx : 5;
  }

  function safeCell(api, idx, fallbackIdx) {
    var i = (idx != null && !isNaN(idx)) ? Number(idx) : (fallbackIdx != null ? Number(fallbackIdx) : 0);
    if (api && typeof api.getCellRect === 'function') {
      try {
        var r = api.getCellRect(i);
        if (r && r.w > 0 && r.h > 0) return r;
      } catch (_) {}
    }
    var w = (api && api.w) || 640;
    var h = (api && api.h) || 220;
    var cw = Math.min(88, w / 9);
    var ch = Math.min(140, h * 0.72);
    var gx = clamp((i % 9) * cw + 12, 8, Math.max(8, w - cw - 8));
    var gy = (h - ch) * 0.5;
    return { idx: i, cx: gx + cw * 0.5, cy: gy + ch * 0.5, x: gx, y: gy, w: cw, h: ch, elev: 0, terrain: '' };
  }

  function getNeighborIndices(api, idx) {
    var i = Math.round(Number(idx));
    if (isNaN(i)) return [];
    var out = [];
    var cands = [i - 1, i + 1];
    for (var k = 0; k < cands.length; k++) {
      var ci = cands[k];
      if (ci < 0) continue;
      if (api && typeof api.getCellRect === 'function') {
        try {
          var r = api.getCellRect(ci);
          if (r && r.w > 0) out.push(ci);
        } catch (_) {}
      } else {
        out.push(ci);
      }
    }
    return out;
  }

  function glow(ctx, api, x, y, r, color, alpha) {
    if (r <= 1 || alpha <= 0.005) return;
    if (api && typeof api.drawGlowStamp === 'function') {
      api.drawGlowStamp(ctx, x, y, r, color, alpha);
      return;
    }
    ctx.fillStyle = hexToRgba(color, alpha * 0.32);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
  }

  function lwScale(api, base) {
    return (api && api.isCompact) ? base * 0.72 : base;
  }

  // 在不遮挡目标格的前提下，对外围战盘施加轻度空间压迫暗角（evenodd 挖空）
  function drawCutoutDim(ctx, W, H, rect, alpha, tint) {
    if (alpha <= 0.008) return;
    var pad = 6;
    ctx.fillStyle = hexToRgba(tint || '#06030D', alpha);
    ctx.beginPath();
    ctx.rect(0, 0, W, H);
    ctx.rect(
      Math.max(0, rect.x - pad),
      Math.max(0, rect.y - pad),
      rect.w + pad * 2,
      rect.h + pad * 2
    );
    ctx.fill('evenodd');
  }

  // 解析几何星形绘制（无 save/restore，循环友好）
  function appendStarPath(ctx, cx, cy, rOuter, rInner, points, rot) {
    var step = Math.PI / points;
    for (var i = 0; i < points * 2; i++) {
      var r = (i % 2 === 0) ? rOuter : rInner;
      var a = rot + i * step;
      var px = cx + Math.cos(a) * r;
      var py = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }

  function traceStar(ctx, cx, cy, rOuter, rInner, points, rot) {
    ctx.beginPath();
    appendStarPath(ctx, cx, cy, rOuter, rInner, points, rot);
  }

  // 解析菱形弹幕绘制（无 save/restore）
  function appendDiamondPath(ctx, cx, cy, len, wid, ang) {
    var cs = Math.cos(ang), sn = Math.sin(ang);
    ctx.moveTo(cx + cs * len, cy + sn * len);
    ctx.lineTo(cx - sn * wid, cy + cs * wid);
    ctx.lineTo(cx - cs * len, cy - sn * len);
    ctx.lineTo(cx + sn * wid, cy - cs * wid);
    ctx.closePath();
  }

  function traceDiamond(ctx, cx, cy, len, wid, ang) {
    var cs = Math.cos(ang), sn = Math.sin(ang);
    ctx.beginPath();
    ctx.moveTo(cx + cs * len, cy + sn * len);
    ctx.lineTo(cx - sn * wid, cy + cs * wid);
    ctx.lineTo(cx - cs * len * 0.72, cy - sn * len * 0.72);
    ctx.lineTo(cx + sn * wid, cy - cs * wid);
    ctx.closePath();
  }

  // =========================================================================
  // 一、rift_gap_slash（紫之隙间 · 境界斩裂，1650ms）
  // =========================================================================
  function recipeRiftGapSlash(ctx, api, rawT, opts) {
    opts = opts || {};
    var st = getPlayState(opts, rawT);
    var compact = !!(api && api.isCompact);
    var W = (api && api.w) || 640;
    var H = (api && api.h) || 220;
    var target = safeCell(api, resolveTargetIdx(opts, 5), 5);
    var neighbors = getNeighborIndices(api, target.idx);
    var pal = getPal(api, opts.phase);
    var useCanon = opts.canonPalette !== false;

    var colInk = '#06030D';
    var colDeep = useCanon ? '#3B0764' : pal.deep;
    var colViolet = useCanon ? '#A855F7' : pal.primary;
    var colCrimson = useCanon ? '#F43F5E' : pal.primary;
    var colRibbon = useCanon ? '#DC2626' : pal.deep;
    var colCore = '#FAF5FF';

    // 阶段 3 嵌入 ~80ms 顿帧感 (0.56 ~ 0.608)
    var inHitstop = rawT >= 0.56 && rawT < 0.608;
    var t = hitstopWarp(rawT, 0.56, 0.608);

    var gapW = Math.min(target.w * 1.18, compact ? 92 : 122);
    var gapMaxH = Math.min(target.h * 0.62, compact ? 54 : 74);
    var gapTilt = -0.18;
    var gCs = Math.cos(gapTilt), gSn = Math.sin(gapTilt);

    // -----------------------------------------------------------------------
    // 1) 蓄力起阵 (0 ~ 0.24)：虚空裂纹撕开 + 空间压迫挖空暗角 + 侧边竖印
    // -----------------------------------------------------------------------
    if (t < 0.25) {
      var p1 = seg(t, 0, 0.24);
      var e1 = easeOutCubic(p1);
      once(st, 'gapPulse', function () {
        if (api && api.pulseCell) {
          api.pulseCell(target.idx, colDeep, 420);
          for (var ni = 0; ni < neighbors.length; ni++) {
            api.pulseCell(neighbors[ni], colViolet, 260);
          }
        }
      });

      ctx.save();
      drawCutoutDim(ctx, W, H, target, 0.36 * e1, colInk);
      glow(ctx, api, target.cx, target.cy, target.w * (0.75 + e1 * 0.55), colDeep, 0.72 * e1);

      // 锯齿虚空撕裂主缝（从中心向两端蔓延）
      var segs = compact ? 8 : 12;
      var halfSpan = gapW * 0.62 * e1;
      ctx.beginPath();
      for (var si = 0; si <= segs; si++) {
        var u = (si / segs) * 2 - 1;
        var lx = u * halfSpan;
        var ly = (si === 0 || si === segs) ? 0 : ((si % 2 === 0 ? 1 : -1) * (4 + seeded(si * 17) * 7) * e1);
        var rx = target.cx + lx * gCs - ly * gSn;
        var ry = target.cy + lx * gSn + ly * gCs;
        if (si === 0) ctx.moveTo(rx, ry); else ctx.lineTo(rx, ry);
      }
      ctx.strokeStyle = colInk;
      ctx.lineWidth = lwScale(api, 8.5);
      ctx.stroke();
      ctx.strokeStyle = colViolet;
      ctx.lineWidth = lwScale(api, 4.0);
      ctx.stroke();
      ctx.strokeStyle = colCore;
      ctx.lineWidth = lwScale(api, 1.5);
      ctx.stroke();

      // 目标格四角境界折印
      var br = Math.min(target.w, target.h) * 0.2 * e1;
      ctx.globalAlpha = 0.9 * e1;
      ctx.strokeStyle = colCrimson;
      ctx.lineWidth = lwScale(api, 2.2);
      ctx.beginPath();
      ctx.moveTo(target.x + 2, target.y + 2 + br); ctx.lineTo(target.x + 2, target.y + 2); ctx.lineTo(target.x + 2 + br, target.y + 2);
      ctx.moveTo(target.x + target.w - 2 - br, target.y + 2); ctx.lineTo(target.x + target.w - 2, target.y + 2); ctx.lineTo(target.x + target.w - 2, target.y + 2 + br);
      ctx.moveTo(target.x + 2, target.y + target.h - 2 - br); ctx.lineTo(target.x + 2, target.y + target.h - 2); ctx.lineTo(target.x + 2 + br, target.y + target.h - 2);
      ctx.moveTo(target.x + target.w - 2 - br, target.y + target.h - 2); ctx.lineTo(target.x + target.w - 2, target.y + target.h - 2); ctx.lineTo(target.x + target.w - 2, target.y + target.h - 2 - br);
      ctx.stroke();
      ctx.restore();
    }

    // -----------------------------------------------------------------------
    // 2) 立体隙间成型 (0.20 ~ 0.80)：紫黑锯齿洞口 + 深红转动竖瞳 + 境界丝带
    // -----------------------------------------------------------------------
    if (t >= 0.20 && t < 0.84) {
      var openP = easeOutBack(seg(t, 0.20, 0.42));
      var closeP = easeInCubic(seg(t, 0.74, 0.84));
      var curOpen = clamp01(openP * (1 - closeP));
      var curH = gapMaxH * curOpen;
      var dimEnv = t < 0.74 ? easeOutCubic(seg(t, 0.20, 0.30)) : (1 - closeP);

      ctx.save();
      drawCutoutDim(ctx, W, H, target, 0.48 * dimEnv, colInk);
      glow(ctx, api, target.cx, target.cy, gapW * 1.15, colDeep, 0.82 * curOpen);

      // 立体隙间洞口（尖端杏仁/双弧张口）
      var hw = gapW * 0.56 * (0.75 + 0.25 * curOpen);
      ctx.beginPath();
      ctx.moveTo(target.cx - hw * gCs, target.cy - hw * gSn);
      ctx.quadraticCurveTo(
        target.cx + curH * gSn, target.cy - curH * gCs,
        target.cx + hw * gCs, target.cy + hw * gSn
      );
      ctx.quadraticCurveTo(
        target.cx - curH * gSn, target.cy + curH * gCs,
        target.cx - hw * gCs, target.cy - hw * gSn
      );
      ctx.closePath();
      ctx.fillStyle = '#07020F';
      ctx.fill();
      ctx.strokeStyle = colInk;
      ctx.lineWidth = lwScale(api, 6.2);
      ctx.stroke();
      ctx.strokeStyle = colViolet;
      ctx.lineWidth = lwScale(api, 2.8);
      ctx.stroke();

      // 内层深紫深度透视环
      var inH = curH * 0.62;
      var inW = hw * 0.76;
      ctx.beginPath();
      ctx.moveTo(target.cx - inW * gCs, target.cy - inW * gSn);
      ctx.quadraticCurveTo(target.cx + inH * gSn, target.cy - inH * gCs, target.cx + inW * gCs, target.cy + inW * gSn);
      ctx.quadraticCurveTo(target.cx - inH * gSn, target.cy + inH * gCs, target.cx - inW * gCs, target.cy - inW * gSn);
      ctx.closePath();
      ctx.fillStyle = 'rgba(59,7,100,0.62)';
      ctx.fill();

      // 隙间唇缘立体锯齿白紫獠牙
      var teeth = compact ? 7 : 10;
      ctx.fillStyle = colCore;
      ctx.strokeStyle = colInk;
      ctx.lineWidth = lwScale(api, 1.1);
      for (var ti = 1; ti < teeth; ti++) {
        var frac = (ti / teeth) * 2 - 1;
        var env = 1 - frac * frac;
        var lx2 = frac * hw * 0.88;
        var edgeY = curH * 0.48 * env;
        var tLen = (compact ? 6 : 8.5) * env * curOpen;
        var tWid = (compact ? 3.2 : 4.2) * env;
        for (var side = -1; side <= 1; side += 2) {
          var bx = target.cx + lx2 * gCs - (side * edgeY) * gSn;
          var by = target.cy + lx2 * gSn + (side * edgeY) * gCs;
          var tx = target.cx + lx2 * gCs - (side * (edgeY - tLen)) * gSn;
          var ty = target.cy + lx2 * gSn + (side * (edgeY - tLen)) * gCs;
          ctx.beginPath();
          ctx.moveTo(bx - tWid * gCs, by - tWid * gSn);
          ctx.lineTo(tx, ty);
          ctx.lineTo(bx + tWid * gCs, by + tWid * gSn);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
      }

      // 洞口深红转动竖瞳（主瞳 + 两侧次瞳）
      if (curOpen > 0.25) {
        var eyeA = clamp01((curOpen - 0.25) / 0.35);
        var lookX = Math.sin(t * 14) * hw * 0.12;
        var lookY = Math.cos(t * 9) * curH * 0.08;
        var eyeR = Math.min(curH * 0.42, hw * 0.28);
        var ex = target.cx + lookX * gCs - lookY * gSn;
        var ey = target.cy + lookX * gSn + lookY * gCs;

        glow(ctx, api, ex, ey, eyeR * 2.4, colCrimson, 0.78 * eyeA);
        ctx.globalAlpha = eyeA;
        // 眼白微红晕
        ctx.beginPath();
        ctx.ellipse(ex, ey, eyeR * 1.18, eyeR * 0.88, gapTilt, 0, TAU);
        ctx.fillStyle = '#FFE4E6';
        ctx.fill();
        ctx.strokeStyle = colInk;
        ctx.lineWidth = lwScale(api, 1.8);
        ctx.stroke();
        // 深红虹膜
        ctx.beginPath();
        ctx.arc(ex, ey, eyeR * 0.74, 0, TAU);
        ctx.fillStyle = colCrimson;
        ctx.fill();
        ctx.strokeStyle = '#881337';
        ctx.lineWidth = lwScale(api, 1.4);
        ctx.stroke();
        // 锐利漆黑竖瞳 + 白色高光
        ctx.beginPath();
        ctx.ellipse(ex, ey, eyeR * 0.22, eyeR * 0.64, gapTilt, 0, TAU);
        ctx.fillStyle = colInk;
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(ex - eyeR * 0.24, ey - eyeR * 0.24, eyeR * 0.16, 0, TAU);
        ctx.fill();
      }

      // 4 条缠绕格心的深红境界丝带合批绘制（8 draws -> 4 draws）
      if (t >= 0.24 && t < 0.62) {
        var ribP = seg(t, 0.24, 0.56);
        var ribFade = 1 - seg(t, 0.54, 0.62);
        var ribCount = compact ? 3 : 4;
        ctx.globalAlpha = 0.92 * ribFade;
        for (var rPass = 0; rPass < 2; rPass++) {
          ctx.beginPath();
          for (var rb = rPass; rb < ribCount; rb += 2) {
            var sideR = rb % 2 === 0 ? -1 : 1;
            var phaseR = t * 12 + rb * 1.7;
            for (var rs = 0; rs <= 10; rs++) {
              var rf = rs / 10;
              var rx2 = target.cx + sideR * lerp(hw * 0.7, -hw * 0.35, rf) * (0.4 + 0.6 * ribP);
              var ry2 = target.cy + (rb < 2 ? -1 : 1) * (1 - rf) * curH * 0.55 + Math.sin(rf * 6 + phaseR) * (8 * (1 - rf * 0.4));
              if (rs === 0) ctx.moveTo(rx2, ry2); else ctx.lineTo(rx2, ry2);
            }
          }
          ctx.strokeStyle = colInk;
          ctx.lineWidth = lwScale(api, 5.2);
          ctx.stroke();
          ctx.strokeStyle = rPass === 0 ? colRibbon : colViolet;
          ctx.lineWidth = lwScale(api, 2.6);
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    // -----------------------------------------------------------------------
    // 3) 交叉斩裂爆发 (0.54 ~ 0.80) + 80ms 顿帧震屏 + triggerHitFrame
    // -----------------------------------------------------------------------
    if (t >= 0.54 && t < 0.82) {
      var p3 = seg(t, 0.54, 0.82);
      var slashIn = easeOutExpo(seg(p3, 0, 0.35));
      var slashFade = 1 - easeInCubic(seg(p3, 0.45, 1.0));

      if (rawT >= 0.56) {
        once(st, 'gapSlashHit', function () {
          if (api && api.triggerHitFrame) {
            api.triggerHitFrame(function () {
              if (api.hitstop) api.hitstop(80, 0.20);
              if (api.shakeBoard) api.shakeBoard(5.8, 250, 1, -0.35);
              if (api.pulseCell) {
                api.pulseCell(target.idx, '#FFFFFF', 320);
                for (var ni2 = 0; ni2 < neighbors.length; ni2++) {
                  api.pulseCell(neighbors[ni2], colCrimson, 220);
                }
              }
              if (api.nudgeUnit) {
                api.nudgeUnit(opts.targetUid || opts.targetUnitId || target.idx, 10, -4, 210);
              }
              if (typeof opts.onImpact === 'function') opts.onImpact();
            });
          } else if (typeof opts.onImpact === 'function') {
            opts.onImpact();
          }
        });
      }

      ctx.save();
      glow(ctx, api, target.cx, target.cy, Math.max(target.w, target.h) * (1.2 + p3 * 0.65), colCrimson, 0.88 * slashFade);

      // 交叉巨刃 + 横向境界剪断线（三层：墨黑外衬 → 紫红刃体 → 炽白锋芯）
      var lenX = target.w * 1.15 * slashIn;
      var lenY = target.h * 0.92 * slashIn;
      var slashes = [
        [target.cx - lenX, target.cy - lenY * 0.72, target.cx + lenX, target.cy + lenY * 0.72, colViolet, 10.5],
        [target.cx + lenX, target.cy - lenY * 0.72, target.cx - lenX, target.cy + lenY * 0.72, colCrimson, 10.5],
        [target.cx - lenX * 1.28, target.cy, target.cx + lenX * 1.28, target.cy, colViolet, 7.5]
      ];
      ctx.globalAlpha = slashFade;
      for (var sl = 0; sl < slashes.length; sl++) {
        var sDef = slashes[sl];
        ctx.beginPath();
        ctx.moveTo(sDef[0], sDef[1]);
        ctx.lineTo(sDef[2], sDef[3]);
        ctx.strokeStyle = colInk;
        ctx.lineWidth = lwScale(api, sDef[5] * 1.45 * slashFade);
        ctx.stroke();
        ctx.strokeStyle = sDef[4];
        ctx.lineWidth = lwScale(api, sDef[5] * slashFade);
        ctx.stroke();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = lwScale(api, sDef[5] * 0.34 * slashFade);
        ctx.stroke();
      }

      // 境界扩散冲击环
      var ringR = Math.max(target.w, target.h) * (0.35 + easeOutExpo(p3) * 1.25);
      ctx.globalAlpha = 0.88 * slashFade;
      ctx.strokeStyle = colInk;
      ctx.lineWidth = lwScale(api, 5.5);
      ctx.beginPath();
      ctx.ellipse(target.cx, target.cy, ringR, ringR * 0.56, gapTilt, 0, TAU);
      ctx.stroke();
      ctx.strokeStyle = colCrimson;
      ctx.lineWidth = lwScale(api, 2.6);
      ctx.stroke();

      // 80ms 顿帧高对比交叉反色闪（浅色盘补暗墨底边，聚焦格心不糊脸）
      if (inHitstop) {
        var isLight = Boolean(api && api.isLight);
        if (isLight) {
          ctx.globalAlpha = 0.75;
          ctx.fillStyle = colInk;
          ctx.fillRect(target.cx - 6, 0, 12, H);
          ctx.fillRect(0, target.cy - 6, W, 12);
        }
        ctx.globalAlpha = 0.86;
        ctx.fillStyle = rawT < 0.584 ? '#FFFFFF' : colInk;
        ctx.fillRect(target.cx - 4, 0, 8, H);
        ctx.fillRect(0, target.cy - 4, W, 8);
      }
      ctx.restore();
    }

    // -----------------------------------------------------------------------
    // 4) 拉链式闭合残裂 (0.78 ~ 1.00) + 3 回合 scorch + shard 残痕
    // -----------------------------------------------------------------------
    if (t >= 0.78) {
      var p4 = seg(t, 0.78, 1.0);
      var fade4 = 1 - easeInCubic(seg(p4, 0.55, 1.0));

      once(st, 'gapDecal', function () {
        if (api && api.setTileDecal) {
          api.setTileDecal(target.idx, 'scorch', 3, colDeep);
          api.setTileDecal(target.idx, 'shard', 3, colViolet);
        }
      });

      ctx.save();
      ctx.globalAlpha = fade4;
      // 拉链式缝合残线（由两端向中心合拢）
      var remSpan = gapW * 0.55 * (1 - easeOutCubic(p4) * 0.82);
      ctx.beginPath();
      ctx.moveTo(target.cx - remSpan * gCs, target.cy - remSpan * gSn);
      ctx.lineTo(target.cx + remSpan * gCs, target.cy + remSpan * gSn);
      ctx.strokeStyle = colInk;
      ctx.lineWidth = lwScale(api, 5.2);
      ctx.stroke();
      ctx.strokeStyle = colViolet;
      ctx.lineWidth = lwScale(api, 2.2);
      ctx.stroke();

      // 缝合拉链火花 + 紫红裂片飘散（按 3 色合批为 3 fill + 3 stroke，32 draws -> 6 draws）
      var sparks = compact ? 10 : 16;
      var spCols = [colCore, colCrimson, colViolet];
      for (var sc = 0; sc < 3; sc++) {
        ctx.beginPath();
        for (var sp = 0; sp < sparks; sp++) {
          var grp = sp % 3 === 0 ? 0 : (sp % 2 === 0 ? 1 : 2);
          if (grp !== sc) continue;
          var sa = (sp / sparks) * TAU + seeded(sp * 19) * 0.4;
          var sd = target.w * (0.2 + easeOutCubic(p4) * (0.65 + seeded(sp * 31) * 0.55));
          var sx = target.cx + Math.cos(sa) * sd;
          var sy = target.cy + Math.sin(sa) * sd * 0.72 + p4 * p4 * 18;
          var ssz = (compact ? 3.5 : 5.2) * (1 - p4 * 0.45);
          appendDiamondPath(ctx, sx, sy, ssz * 1.4, ssz * 0.65, sa);
        }
        ctx.fillStyle = spCols[sc];
        ctx.fill();
        ctx.strokeStyle = colInk;
        ctx.lineWidth = lwScale(api, 1.0);
        ctx.stroke();
      }
      ctx.restore();
    }
  }
  recipeRiftGapSlash.defaultDuration = 1650;
  recipeRiftGapSlash.cinemaHandled = true;

  // =========================================================================
  // 二、spellcard_danmaku_ring（符卡宣言 · 梦想封印花阵，1680ms）
  // =========================================================================
  function recipeSpellcardDanmakuRing(ctx, api, rawT, opts) {
    opts = opts || {};
    var st = getPlayState(opts, rawT);
    var compact = !!(api && api.isCompact);
    var W = (api && api.w) || 640;
    var H = (api && api.h) || 220;
    var target = safeCell(api, resolveTargetIdx(opts, 5), 5);
    var neighbors = getNeighborIndices(api, target.idx);
    var pal = getPal(api, opts.phase);
    var useCanon = opts.canonPalette !== false;

    var colInk = '#0D0612';
    var colRed = useCanon ? '#DC2626' : pal.primary;
    var colGold = useCanon ? '#FACC15' : pal.core;
    var colPaper = '#FFFBEB';

    // 阶段 3 嵌入 ~75ms 顿帧感 (0.56 ~ 0.605)
    var inHitstop = rawT >= 0.56 && rawT < 0.605;
    var t = hitstopWarp(rawT, 0.56, 0.605);

    var baseR = Math.min(target.w, target.h) * (compact ? 0.54 : 0.64);

    // -----------------------------------------------------------------------
    // 1) 符卡宣言 (0 ~ 0.56)：金红双层旋转八卦符阵 + 御札符纸飘散
    // -----------------------------------------------------------------------
    if (t < 0.62) {
      var p1 = easeOutCubic(seg(t, 0, 0.24));
      var ringFade = t < 0.52 ? p1 : (1 - easeInCubic(seg(t, 0.52, 0.62)));
      once(st, 'spellPulse', function () {
        if (api && api.pulseCell) {
          api.pulseCell(target.idx, colRed, 420);
          for (var ni = 0; ni < neighbors.length; ni++) {
            api.pulseCell(neighbors[ni], colGold, 260);
          }
        }
      });

      ctx.save();
      drawCutoutDim(ctx, W, H, target, 0.42 * ringFade, colInk);
      glow(ctx, api, target.cx, target.cy, baseR * 2.1, colRed, 0.68 * ringFade);

      ctx.globalAlpha = 0.94 * ringFade;
      var outerR = baseR * (0.85 + 0.52 * p1);
      var innerR = outerR * 0.66;
      var rotA = t * 2.4;
      var rotB = -t * 3.1;

      // 外层金红双圈 + 八卦卦象短横
      ctx.beginPath();
      ctx.ellipse(target.cx, target.cy, outerR, outerR * 0.58, 0, 0, TAU);
      ctx.strokeStyle = colInk;
      ctx.lineWidth = lwScale(api, 5.2);
      ctx.stroke();
      ctx.strokeStyle = colRed;
      ctx.lineWidth = lwScale(api, 2.5);
      ctx.stroke();

      ctx.beginPath();
      ctx.ellipse(target.cx, target.cy, innerR, innerR * 0.58, 0, 0, TAU);
      ctx.strokeStyle = colInk;
      ctx.lineWidth = lwScale(api, 4.0);
      ctx.stroke();
      ctx.strokeStyle = colGold;
      ctx.lineWidth = lwScale(api, 1.8);
      ctx.stroke();

      // 八卦八方位刻痕与内嵌八芒符阵
      for (var bi = 0; bi < 8; bi++) {
        var ba = rotA + (bi / 8) * TAU;
        var gx1 = target.cx + Math.cos(ba) * innerR * 1.06;
        var gy1 = target.cy + Math.sin(ba) * innerR * 0.58 * 1.06;
        var gx2 = target.cx + Math.cos(ba) * outerR * 0.96;
        var gy2 = target.cy + Math.sin(ba) * outerR * 0.58 * 0.96;
        ctx.beginPath();
        ctx.moveTo(gx1, gy1);
        ctx.lineTo(gx2, gy2);
        ctx.strokeStyle = bi % 2 === 0 ? colGold : colRed;
        ctx.lineWidth = lwScale(api, 2.2);
        ctx.stroke();
      }

      // 双层交错正方/八角符阵
      for (var sq = 0; sq < 2; sq++) {
        ctx.beginPath();
        for (var k = 0; k <= 4; k++) {
          var qa = rotB + sq * (Math.PI / 4) + (k % 4) * (TAU / 4);
          var qx = target.cx + Math.cos(qa) * innerR;
          var qy = target.cy + Math.sin(qa) * innerR * 0.58;
          if (k === 0) ctx.moveTo(qx, qy); else ctx.lineTo(qx, qy);
        }
        ctx.strokeStyle = colInk;
        ctx.lineWidth = lwScale(api, 3.6);
        ctx.stroke();
        ctx.strokeStyle = sq === 0 ? colGold : colRed;
        ctx.lineWidth = lwScale(api, 1.6);
        ctx.stroke();
      }

      // 飘散御札符纸（白底朱边金纹，零 save/restore）
      var cards = compact ? 6 : 12;
      var cw = compact ? 5.5 : 7.2;
      var ch = compact ? 11 : 14;
      ctx.beginPath();
      for (var ci = 0; ci < cards; ci++) {
        var ca = (ci / cards) * TAU + t * 2.2;
        var cr = baseR * (0.65 + (0.45 + 0.55 * seeded(ci * 23)) * p1);
        var cx2 = target.cx + Math.cos(ca) * cr;
        var cy2 = target.cy + Math.sin(ca) * cr * 0.65 - Math.sin(t * 7 + ci) * 6;
        var rAng = ca + Math.PI * 0.5;
        var cs = Math.cos(rAng), sn = Math.sin(rAng);
        ctx.moveTo(cx2 - cw * 0.5 * cs + ch * 0.5 * sn, cy2 - cw * 0.5 * sn - ch * 0.5 * cs);
        ctx.lineTo(cx2 + cw * 0.5 * cs + ch * 0.5 * sn, cy2 + cw * 0.5 * sn - ch * 0.5 * cs);
        ctx.lineTo(cx2 + cw * 0.5 * cs - ch * 0.5 * sn, cy2 + cw * 0.5 * sn + ch * 0.5 * cs);
        ctx.lineTo(cx2 - cw * 0.5 * cs - ch * 0.5 * sn, cy2 - cw * 0.5 * sn + ch * 0.5 * cs);
        ctx.closePath();
      }
      ctx.fillStyle = colPaper;
      ctx.fill();
      ctx.strokeStyle = colRed;
      ctx.lineWidth = lwScale(api, 1.2);
      ctx.stroke();
      ctx.restore();
    }

    // -----------------------------------------------------------------------
    // 2) 5~7 枚高饱和发光阴阳玉 / 七彩光球螺旋蓄压 (0.20 ~ 0.58)
    // -----------------------------------------------------------------------
    if (t >= 0.20 && t < 0.56) {
      var p2 = seg(t, 0.20, 0.56);
      var orbIn = easeOutBack(seg(p2, 0, 0.28));
      var squeeze = easeInCubic(seg(p2, 0.52, 1.0));
      var orbitR = lerp(baseR * 1.55, baseR * 0.14, squeeze) * orbIn;
      var orbRad = (compact ? 8.2 : 11.2) * (0.85 + 0.35 * squeeze);
      var orbCount = compact ? 5 : 7;

      ctx.save();
      // 星芒连线（随光球收缩提亮）
      ctx.globalAlpha = 0.72 * clamp01(orbIn);
      ctx.beginPath();
      for (var hi = 0; hi <= orbCount; hi++) {
        var idxN = (hi * 2) % orbCount;
        var ha = (idxN / orbCount) * TAU + p2 * 5.8;
        var hx = target.cx + Math.cos(ha) * orbitR;
        var hy = target.cy + Math.sin(ha) * orbitR * 0.68;
        if (hi === 0) ctx.moveTo(hx, hy); else ctx.lineTo(hx, hy);
      }
      ctx.strokeStyle = colInk;
      ctx.lineWidth = lwScale(api, 3.6);
      ctx.stroke();
      ctx.strokeStyle = colGold;
      ctx.lineWidth = lwScale(api, 1.6);
      ctx.stroke();

      // 高饱和发光阴阳玉（彩球单绘，暗墨描边与炽白半玉合批减少 draw 调用）
      ctx.globalAlpha = 1;
      for (var oi = 0; oi < orbCount; oi++) {
        var col7 = useCanon ? RAINBOW_7[oi % 7] : (oi % 2 === 0 ? pal.primary : pal.core);
        var oa = (oi / orbCount) * TAU + p2 * 5.8;
        var ox = target.cx + Math.cos(oa) * orbitR;
        var oy = target.cy + Math.sin(oa) * orbitR * 0.68;

        var tailA = oa - 0.52;
        var tx = target.cx + Math.cos(tailA) * (orbitR * 1.08);
        var ty = target.cy + Math.sin(tailA) * (orbitR * 1.08 * 0.68);
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(ox, oy);
        ctx.strokeStyle = hexToRgba(col7, 0.65);
        ctx.lineWidth = lwScale(api, orbRad * 0.72);
        ctx.stroke();

        if (!compact || (oi % 2 === 0)) {
          glow(ctx, api, ox, oy, orbRad * 2.3, col7, 0.8);
        }
        ctx.beginPath();
        ctx.arc(ox, oy, orbRad, 0, TAU);
        ctx.fillStyle = col7;
        ctx.fill();
      }
      // 批绘暗墨外框
      ctx.beginPath();
      for (var oi2 = 0; oi2 < orbCount; oi2++) {
        var oa2 = (oi2 / orbCount) * TAU + p2 * 5.8;
        var ox2 = target.cx + Math.cos(oa2) * orbitR;
        var oy2 = target.cy + Math.sin(oa2) * orbitR * 0.68;
        ctx.moveTo(ox2 + orbRad, oy2);
        ctx.arc(ox2, oy2, orbRad, 0, TAU);
      }
      ctx.strokeStyle = colInk;
      ctx.lineWidth = lwScale(api, 2.0);
      ctx.stroke();
      // 批绘炽白半玉
      ctx.beginPath();
      for (var oi3 = 0; oi3 < orbCount; oi3++) {
        var oa3 = (oi3 / orbCount) * TAU + p2 * 5.8;
        var ox3 = target.cx + Math.cos(oa3) * orbitR;
        var oy3 = target.cy + Math.sin(oa3) * orbitR * 0.68;
        var rHalf = orbRad * 0.82;
        ctx.moveTo(ox3 + Math.cos(oa3) * rHalf, oy3 + Math.sin(oa3) * rHalf);
        ctx.arc(ox3, oy3, rHalf, oa3, oa3 + Math.PI);
      }
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.restore();
    }

    // -----------------------------------------------------------------------
    // 3) 收束爆裂 + 彩虹光柱冲击波 (0.55 ~ 0.82) + 75ms 顿帧
    // -----------------------------------------------------------------------
    if (t >= 0.55 && t < 0.84) {
      var p3 = seg(t, 0.55, 0.84);
      var beamFade = p3 < 0.55 ? 1 : (1 - easeInCubic(seg(p3, 0.55, 1.0)));

      if (rawT >= 0.56) {
        once(st, 'spellImpact', function () {
          if (api && api.triggerHitFrame) {
            api.triggerHitFrame(function () {
              if (api.shakeBoard) api.shakeBoard(5.6, 240);
              if (api.pulseCell) {
                api.pulseCell(target.idx, '#FFFFFF', 320);
                for (var ni2 = 0; ni2 < neighbors.length; ni2++) {
                  api.pulseCell(neighbors[ni2], colGold, 240);
                }
              }
              if (api.nudgeUnit) {
                api.nudgeUnit(opts.targetUid || opts.targetUnitId || target.idx, 0, -9, 210);
              }
              if (typeof opts.onImpact === 'function') opts.onImpact();
            });
          } else if (typeof opts.onImpact === 'function') {
            opts.onImpact();
          }
        });
      }

      ctx.save();
      // 锁在目标格带内的七彩光柱（限制纵高，防止遮挡上下行血条与头衔）
      var pilW = target.w * (0.50 + Math.sin(p3 * Math.PI) * 0.40);
      var pilTop = Math.max(0, target.y - target.h * 0.85);
      var pilBot = Math.min(H, target.y + target.h * 1.12);
      var pilH = Math.max(12, pilBot - pilTop);
      var bands = compact ? 2 : 3;
      glow(ctx, api, target.cx, target.cy, Math.max(target.w, target.h) * 1.35, colGold, 0.88 * beamFade);
      // 共享 128x2 预烘软光带替代硬边 fillRect 光柱（390px 折叠至 2 层）
      if (api && typeof api.drawSoftPillar === 'function') {
        for (var rb = 0; rb < bands; rb++) {
          var fracW = 1 - (rb / bands) * 0.56;
          var bandCol = useCanon ? RAINBOW_7[Math.floor((rb * 7) / bands)] : (rb % 2 === 0 ? pal.primary : pal.core);
          api.drawSoftPillar(ctx, target.cx, pilTop, target.cx, pilBot, pilW * fracW, bandCol, (0.68 + rb * 0.14) * beamFade);
        }
      } else {
        for (var rb2 = 0; rb2 < bands; rb2++) {
          var fracW2 = 1 - (rb2 / bands) * 0.56;
          ctx.globalAlpha = (0.45 + rb2 * 0.15) * beamFade;
          ctx.strokeStyle = useCanon ? RAINBOW_7[Math.floor((rb2 * 7) / bands)] : (rb2 % 2 === 0 ? pal.primary : pal.core);
          ctx.lineWidth = pilW * fracW2;
          ctx.beginPath(); ctx.moveTo(target.cx, pilTop); ctx.lineTo(target.cx, pilBot); ctx.stroke();
        }
      }

      // 5~7 道七彩射线花瓣（暗墨衬底与白芯合批，降 60% draw）
      var rayCount = compact ? 5 : 7;
      var rayL = Math.max(target.w, target.h) * (0.85 + easeOutExpo(p3) * 1.35);
      ctx.beginPath();
      for (var ri0 = 0; ri0 < rayCount; ri0++) {
        var ra0 = (ri0 / rayCount) * TAU + p3 * 0.4;
        ctx.moveTo(target.cx, target.cy);
        ctx.lineTo(target.cx + Math.cos(ra0) * rayL, target.cy + Math.sin(ra0) * rayL * 0.72);
      }
      ctx.strokeStyle = colInk;
      ctx.lineWidth = lwScale(api, 7.0 * beamFade);
      ctx.stroke();
      for (var ri = 0; ri < rayCount; ri++) {
        var ra = (ri / rayCount) * TAU + p3 * 0.4;
        ctx.beginPath();
        ctx.moveTo(target.cx, target.cy);
        ctx.lineTo(target.cx + Math.cos(ra) * rayL, target.cy + Math.sin(ra) * rayL * 0.72);
        ctx.strokeStyle = useCanon ? RAINBOW_7[ri % 7] : pal.primary;
        ctx.lineWidth = lwScale(api, 4.0 * beamFade);
        ctx.stroke();
      }
      ctx.beginPath();
      for (var ri2 = 0; ri2 < rayCount; ri2++) {
        var ra2 = (ri2 / rayCount) * TAU + p3 * 0.4;
        ctx.moveTo(target.cx, target.cy);
        ctx.lineTo(target.cx + Math.cos(ra2) * rayL, target.cy + Math.sin(ra2) * rayL * 0.72);
      }
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = lwScale(api, 1.5 * beamFade);
      ctx.stroke();

      var waveR = baseR * (0.75 + easeOutExpo(p3) * 2.05);
      ctx.globalAlpha = 0.9 * beamFade;
      ctx.beginPath();
      ctx.ellipse(target.cx, target.cy, waveR, waveR * 0.55, 0, 0, TAU);
      ctx.strokeStyle = colInk;
      ctx.lineWidth = lwScale(api, 5.5);
      ctx.stroke();
      ctx.strokeStyle = colGold;
      ctx.lineWidth = lwScale(api, 2.8);
      ctx.stroke();

      if (inHitstop) {
        if (api && typeof api.drawSoftPillar === 'function') {
          api.drawSoftPillar(ctx, target.cx, pilTop, target.cx, pilBot, pilW * 0.84, rawT < 0.58 ? '#FFFFFF' : colGold, 0.82);
        } else {
          ctx.globalAlpha = 0.78;
          ctx.strokeStyle = rawT < 0.58 ? '#FFFFFF' : colGold;
          ctx.lineWidth = pilW * 0.75;
          ctx.beginPath(); ctx.moveTo(target.cx, pilTop); ctx.lineTo(target.cx, pilBot); ctx.stroke();
        }
      }
      ctx.restore();
    }

    // -----------------------------------------------------------------------
    // 4) 散华余韵 (0.80 ~ 1.00) + 3 回合 foil + scorch 残痕
    // -----------------------------------------------------------------------
    if (t >= 0.80) {
      var p4 = seg(t, 0.80, 1.0);
      var fade4 = 1 - easeInCubic(seg(p4, 0.52, 1.0));

      once(st, 'spellDecal', function () {
        if (api && api.setTileDecal) {
          api.setTileDecal(target.idx, 'foil', 3, colGold);
          api.setTileDecal(target.idx, 'scorch', 3, colRed);
        }
      });

      ctx.save();
      ctx.globalAlpha = fade4;
      var petals = compact ? 12 : 20;
      var pColors = useCanon ? [RAINBOW_7[0], RAINBOW_7[2], RAINBOW_7[4], RAINBOW_7[5]] : [pal.core, pal.primary];
      var pGroups = pColors.length;
      for (var pg = 0; pg < pGroups; pg++) {
        ctx.beginPath();
        for (var pi = pg; pi < petals; pi += pGroups) {
          var pa = (pi / petals) * TAU + seeded(pi * 29) * 0.5;
          var pd = baseR * (0.35 + easeOutCubic(p4) * (1.2 + seeded(pi * 41) * 0.9));
          var px = target.cx + Math.cos(pa) * pd;
          var py = target.cy + Math.sin(pa) * pd * 0.72 + p4 * 22;
          var psz = (compact ? 4.2 : 6.0) * (1 - p4 * 0.35);
          appendStarPath(ctx, px, py, psz, psz * 0.44, 5, pa + p4 * 3.5);
        }
        ctx.fillStyle = pColors[pg];
        ctx.fill();
        ctx.strokeStyle = colInk;
        ctx.lineWidth = lwScale(api, 1.0);
        ctx.stroke();
      }
      ctx.restore();
    }
  }
  recipeSpellcardDanmakuRing.defaultDuration = 1680;
  recipeSpellcardDanmakuRing.cinemaHandled = true;

  // =========================================================================
  // 三、star_rail_beam（极限魔炮 · 八卦星轨贯通，1720ms）
  // =========================================================================
  function recipeStarRailBeam(ctx, api, rawT, opts) {
    opts = opts || {};
    var st = getPlayState(opts, rawT);
    var compact = !!(api && api.isCompact);
    var W = (api && api.w) || 640;
    var H = (api && api.h) || 220;
    var fromIdx = opts.fromCell != null ? opts.fromCell : 1;
    var toIdx = resolveTargetIdx(opts, 6);
    var caster = safeCell(api, fromIdx, 1);
    var target = safeCell(api, toIdx, 6);
    var pal = getPal(api, opts.phase);
    var useCanon = opts.canonPalette !== false;

    // 路径格获取（兼容单格/同格自放）
    var pathCells = [];
    if (api && typeof api.getPathCells === 'function') {
      try {
        var rawPath = api.getPathCells(caster.idx, target.idx);
        if (Array.isArray(rawPath) && rawPath.length) pathCells = rawPath;
      } catch (_) {}
    }
    if (!pathCells.length) pathCells = caster.idx === target.idx ? [target] : [caster, target];

    var colInk = '#070614';
    var colGold = useCanon ? '#FACC15' : pal.core;
    var colCyan = useCanon ? '#38BDF8' : pal.primary;
    var colWhite = '#FFFFFF';

    // 阶段 3 嵌入 ~85ms 顿帧感 (0.52 ~ 0.57)
    var inHitstop = rawT >= 0.52 && rawT < 0.57;
    var t = hitstopWarp(rawT, 0.52, 0.57);

    // 计算炮口与光束向量
    var dx = target.cx - caster.cx;
    var dy = target.cy - caster.cy;
    var dist = Math.hypot(dx, dy);
    var ux = dist > 4 ? (dx / dist) : 1;
    var uy = dist > 4 ? (dy / dist) : 0;
    var nx = -uy;
    var ny = ux;
    var muzzleX = caster.cx + ux * (caster.w * 0.24);
    var muzzleY = caster.cy + uy * (caster.h * 0.16);
    var endX = target.cx + ux * (target.w * 0.58);
    var endY = target.cy + uy * (target.h * 0.28);
    var beamLen = Math.max(target.w * 1.4, Math.hypot(endX - muzzleX, endY - muzzleY));
    var beamAng = Math.atan2(uy, ux);

    // -----------------------------------------------------------------------
    // 1) 施法格旋转八卦炉聚能吸尘 (0 ~ 0.54)
    // -----------------------------------------------------------------------
    if (t < 0.56) {
      var p1 = easeOutCubic(seg(t, 0, 0.26));
      var charge = seg(t, 0.12, 0.52);
      var furnaceR = Math.min(caster.w, caster.h) * (compact ? 0.36 : 0.44) * p1;

      once(st, 'beamChargePulse', function () {
        if (api && api.pulseCell) {
          api.pulseCell(caster.idx, colGold, 460);
        }
      });

      ctx.save();
      glow(ctx, api, muzzleX, muzzleY, furnaceR * (2.2 + charge * 1.6), colGold, 0.85 * p1);

      // 旋转八角八卦炉阵
      var octRot = t * 5.2;
      ctx.beginPath();
      for (var oi = 0; oi <= 8; oi++) {
        var oa = octRot + (oi % 8) * (TAU / 8);
        var ox = muzzleX + Math.cos(oa) * furnaceR;
        var oy = muzzleY + Math.sin(oa) * furnaceR;
        if (oi === 0) ctx.moveTo(ox, oy); else ctx.lineTo(ox, oy);
      }
      ctx.fillStyle = 'rgba(12,10,28,0.82)';
      ctx.fill();
      ctx.strokeStyle = colInk;
      ctx.lineWidth = lwScale(api, 5.2);
      ctx.stroke();
      ctx.strokeStyle = colGold;
      ctx.lineWidth = lwScale(api, 2.4);
      ctx.stroke();

      // 内环高速反旋星芒核心
      traceStar(ctx, muzzleX, muzzleY, furnaceR * (0.55 + charge * 0.35), furnaceR * 0.24, 5, -octRot * 1.4);
      ctx.fillStyle = colWhite;
      ctx.fill();
      ctx.strokeStyle = colCyan;
      ctx.lineWidth = lwScale(api, 1.5);
      ctx.stroke();

      // 聚能吸尘星屑流线（从周围向炉心吸入）
      var dustCount = compact ? 14 : 22;
      for (var di = 0; di < dustCount; di++) {
        var df = (t * 2.8 + seeded(di * 17)) % 1;
        var da = (di / dustCount) * TAU + seeded(di * 31) * 0.4;
        var rStart = furnaceR * (3.2 + seeded(di * 43) * 1.8);
        var rCur = lerp(rStart, furnaceR * 0.25, easeInCubic(df));
        var rTail = lerp(rStart, furnaceR * 0.25, clamp01(easeInCubic(df) - 0.16));
        ctx.beginPath();
        ctx.moveTo(muzzleX + Math.cos(da) * rTail, muzzleY + Math.sin(da) * rTail);
        ctx.lineTo(muzzleX + Math.cos(da) * rCur, muzzleY + Math.sin(da) * rCur);
        ctx.strokeStyle = useCanon ? RAINBOW_7[di % 7] : colCyan;
        ctx.lineWidth = lwScale(api, 2.0);
        ctx.stroke();
      }
      ctx.restore();
    }

    // -----------------------------------------------------------------------
    // 2) 极细瞄准线锁定整排 getPathCells (0.22 ~ 0.52)
    // -----------------------------------------------------------------------
    if (t >= 0.22 && t < 0.53) {
      var p2 = seg(t, 0.22, 0.52);
      var lockIn = easeOutExpo(seg(p2, 0, 0.35));
      var aimEndX = muzzleX + ux * beamLen * lockIn;
      var aimEndY = muzzleY + uy * beamLen * lockIn;

      ctx.save();
      // 极细高对比瞄准线（墨黑衬底 + 金白锐线）
      ctx.beginPath();
      ctx.moveTo(muzzleX, muzzleY);
      ctx.lineTo(aimEndX, aimEndY);
      ctx.strokeStyle = colInk;
      ctx.lineWidth = lwScale(api, 4.4);
      ctx.stroke();
      ctx.strokeStyle = colGold;
      ctx.lineWidth = lwScale(api, 2.0);
      ctx.stroke();
      ctx.strokeStyle = colWhite;
      ctx.lineWidth = lwScale(api, 0.9);
      ctx.stroke();

      // 沿途每个 pathCell 弹出旋转锁定星环准星（合批绘制）
      var lastPc = pathCells.length ? pathCells[pathCells.length - 1] : null;
      ctx.beginPath();
      for (var pi = 0; pi < pathCells.length; pi++) {
        var pc = pathCells[pi];
        if (!pc) continue;
        var rLock = Math.max(8, Math.min(pc.w, pc.h) * (0.42 - p2 * 0.14));
        ctx.moveTo(pc.cx + rLock, pc.cy);
        ctx.arc(pc.cx, pc.cy, rLock, 0, TAU);
      }
      ctx.strokeStyle = colInk;
      ctx.lineWidth = lwScale(api, 3.6);
      ctx.stroke();
      ctx.strokeStyle = colGold;
      ctx.lineWidth = lwScale(api, 1.8);
      ctx.stroke();
      if (lastPc) {
        var rLast = Math.max(8, Math.min(lastPc.w, lastPc.h) * (0.42 - p2 * 0.14));
        ctx.beginPath();
        ctx.arc(lastPc.cx, lastPc.cy, rLast, 0, TAU);
        ctx.strokeStyle = '#FF3B5C';
        ctx.lineWidth = lwScale(api, 2.0);
        ctx.stroke();
      }
      ctx.restore();
    }

    // -----------------------------------------------------------------------
    // 3) 耀眼白金核心 + 七彩棱镜星轨洪流贯通 (0.51 ~ 0.84) + 85ms 顿帧
    // -----------------------------------------------------------------------
    if (t >= 0.51 && t < 0.85) {
      var p3 = seg(t, 0.51, 0.85);
      var burstIn = easeOutExpo(seg(p3, 0, 0.16));
      var burstOut = 1 - easeInCubic(seg(p3, 0.68, 1.0));
      var beamEnv = burstIn * burstOut;
      var maxBeamH = Math.min(target.h * 0.86, compact ? 72 : 106) * (0.85 + 0.15 * Math.sin(p3 * 36)) * beamEnv;

      if (rawT >= 0.52) {
        once(st, 'beamImpact', function () {
          if (api && api.triggerHitFrame) {
            api.triggerHitFrame(function () {
              if (api.hitstop) api.hitstop(85, 0.22);
              if (api.shakeBoard) api.shakeBoard(6.2, 260, ux, uy);
              if (api.pulseCell) {
                for (var pi2 = 0; pi2 < pathCells.length; pi2++) {
                  if (pathCells[pi2]) api.pulseCell(pathCells[pi2].idx, pi2 === pathCells.length - 1 ? '#FFFFFF' : colGold, 300);
                }
              }
              if (api.nudgeUnit) {
                api.nudgeUnit(opts.targetUid || opts.targetUnitId || target.idx, ux * 14, uy * 6, 220);
              }
              if (typeof opts.onImpact === 'function') opts.onImpact();
            });
          } else if (typeof opts.onImpact === 'function') {
            opts.onImpact();
          }
        });
      }

      ctx.save();
      glow(ctx, api, muzzleX, muzzleY, maxBeamH * 1.35, colGold, 0.92 * beamEnv);
      glow(ctx, api, target.cx, target.cy, maxBeamH * 1.45, colCyan, 0.92 * beamEnv);

      // 外层暗墨轮廓，确保浅色战盘下魔炮边界如刀切般锐利
      var ex2 = muzzleX + ux * beamLen;
      var ey2 = muzzleY + uy * beamLen;
      ctx.beginPath();
      ctx.moveTo(muzzleX + nx * maxBeamH * 0.56, muzzleY + ny * maxBeamH * 0.56);
      ctx.lineTo(ex2 + nx * maxBeamH * 0.66, ey2 + ny * maxBeamH * 0.66);
      ctx.lineTo(ex2 - nx * maxBeamH * 0.66, ey2 - ny * maxBeamH * 0.66);
      ctx.lineTo(muzzleX - nx * maxBeamH * 0.56, muzzleY - ny * maxBeamH * 0.56);
      ctx.closePath();
      ctx.fillStyle = 'rgba(7,6,20,0.88)';
      ctx.fill();

      // 七彩棱镜分层洪流条带（由外向内层叠至白金核心）
      for (var ri = 0; ri < 7; ri++) {
        var bandRatio = 1 - (ri / 7) * 0.68;
        var halfH = maxBeamH * 0.5 * bandRatio;
        var waveOff = Math.sin(p3 * 28 + ri * 1.1) * 2.2;
        ctx.beginPath();
        ctx.moveTo(muzzleX + nx * (halfH + waveOff), muzzleY + ny * (halfH + waveOff));
        ctx.lineTo(ex2 + nx * (halfH * 1.16 + waveOff), ey2 + ny * (halfH * 1.16 + waveOff));
        ctx.lineTo(ex2 - nx * (halfH * 1.16 - waveOff), ey2 - ny * (halfH * 1.16 - waveOff));
        ctx.lineTo(muzzleX - nx * (halfH - waveOff), muzzleY - ny * (halfH - waveOff));
        ctx.closePath();
        ctx.fillStyle = useCanon ? RAINBOW_7[ri] : (ri % 2 === 0 ? pal.primary : pal.core);
        ctx.globalAlpha = (0.48 + ri * 0.07) * beamEnv;
        ctx.fill();
      }

      // 耀眼白金极光核心
      var coreH = maxBeamH * 0.22;
      ctx.globalAlpha = 0.98 * beamEnv;
      ctx.beginPath();
      ctx.moveTo(muzzleX + nx * coreH, muzzleY + ny * coreH);
      ctx.lineTo(ex2 + nx * coreH * 1.1, ey2 + ny * coreH * 1.1);
      ctx.lineTo(ex2 - nx * coreH * 1.1, ey2 - ny * coreH * 1.1);
      ctx.lineTo(muzzleX - nx * coreH, muzzleY - ny * coreH);
      ctx.closePath();
      ctx.fillStyle = colWhite;
      ctx.fill();

      // 炮口冲压光环 + 沿途星芒合批（按 4 色合批，36 draws -> 8 draws）
      var starCount = compact ? 10 : 18;
      var sCols = useCanon ? [colWhite, RAINBOW_7[1], RAINBOW_7[3], RAINBOW_7[5]] : [colWhite, colGold];
      var sG = sCols.length;
      for (var sg = 0; sg < sG; sg++) {
        ctx.beginPath();
        for (var si = sg; si < starCount; si += sG) {
          var sf = (p3 * 2.4 + seeded(si * 23)) % 1;
          var along = sf * beamLen;
          var lateral = (seeded(si * 37) - 0.5) * maxBeamH * 1.35;
          var sx = muzzleX + ux * along + nx * lateral;
          var sy = muzzleY + uy * along + ny * lateral;
          var sRad = (compact ? 5.5 : 8.5) * (0.65 + seeded(si * 53) * 0.7) * beamEnv;
          appendStarPath(ctx, sx, sy, sRad, sRad * 0.42, 5, beamAng + p3 * 6 + si);
        }
        ctx.fillStyle = sCols[sg];
        ctx.fill();
        ctx.strokeStyle = colInk;
        ctx.lineWidth = lwScale(api, 1.1);
        ctx.stroke();
      }

      // 沿途每格火花爆溅（合批 1 次 stroke）
      ctx.beginPath();
      for (var pi3 = 0; pi3 < pathCells.length; pi3++) {
        var pCell = pathCells[pi3];
        if (!pCell) continue;
        var spkR = Math.min(pCell.w, pCell.h) * (0.28 + 0.36 * Math.sin(p3 * Math.PI));
        ctx.moveTo(pCell.cx + Math.cos(beamAng) * spkR * 0.42, pCell.cy + Math.sin(beamAng) * spkR * 0.42);
        ctx.ellipse(pCell.cx, pCell.cy, spkR * 0.42, spkR, beamAng, 0, TAU);
      }
      ctx.strokeStyle = colWhite;
      ctx.lineWidth = lwScale(api, 2.2 * beamEnv);
      ctx.stroke();

      if (inHitstop) {
        ctx.globalAlpha = 0.86;
        ctx.fillStyle = rawT < 0.545 ? colWhite : colGold;
        ctx.beginPath();
        ctx.moveTo(muzzleX + nx * maxBeamH * 0.35, muzzleY + ny * maxBeamH * 0.35);
        ctx.lineTo(ex2 + nx * maxBeamH * 0.45, ey2 + ny * maxBeamH * 0.45);
        ctx.lineTo(ex2 - nx * maxBeamH * 0.45, ey2 - ny * maxBeamH * 0.45);
        ctx.lineTo(muzzleX - nx * maxBeamH * 0.35, muzzleY - ny * maxBeamH * 0.35);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    // -----------------------------------------------------------------------
    // 4) 星屑余烬消散 (0.82 ~ 1.00) + 沿途焦痕星箔残痕
    // -----------------------------------------------------------------------
    if (t >= 0.82) {
      var p4 = seg(t, 0.82, 1.0);
      var fade4 = 1 - easeInCubic(seg(p4, 0.5, 1.0));

      once(st, 'beamDecal', function () {
        if (api && api.setTileDecal) {
          api.setTileDecal(target.idx, 'scorch', 3, colGold);
          api.setTileDecal(target.idx, 'foil', 3, colCyan);
          for (var pi4 = 0; pi4 < pathCells.length; pi4++) {
            if (pathCells[pi4] && pathCells[pi4].idx !== target.idx) {
              api.setTileDecal(pathCells[pi4].idx, 'foil', 2, colGold);
            }
          }
        }
      });

      ctx.save();
      ctx.globalAlpha = fade4;
      var embers = compact ? 14 : 24;
      var eCols = useCanon ? [colWhite, RAINBOW_7[1], RAINBOW_7[4], colGold] : [colWhite, colGold];
      var eG = eCols.length;
      for (var eg = 0; eg < eG; eg++) {
        ctx.beginPath();
        for (var ei = eg; ei < embers; ei += eG) {
          var along2 = seeded(ei * 19) * beamLen;
          var lat2 = (seeded(ei * 41) - 0.5) * target.h * 0.85 + p4 * (seeded(ei * 59) - 0.5) * 24;
          var ex3 = muzzleX + ux * along2 + nx * lat2;
          var ey3 = muzzleY + uy * along2 + ny * lat2 + p4 * 16;
          var esz = (compact ? 4.0 : 6.2) * (1 - p4 * 0.45);
          appendStarPath(ctx, ex3, ey3, esz, esz * 0.4, 4, p4 * 4 + ei);
        }
        ctx.fillStyle = eCols[eg];
        ctx.fill();
        ctx.strokeStyle = colInk;
        ctx.lineWidth = lwScale(api, 0.9);
        ctx.stroke();
      }
      ctx.restore();
    }
  }
  recipeStarRailBeam.defaultDuration = 1720;
  recipeStarRailBeam.cinemaHandled = true;

  // =========================================================================
  // 四、backdoor_pure_danmaku（后户秘神 · 纯光弹幕地狱，1650ms）
  // =========================================================================
  function recipeBackdoorPureDanmaku(ctx, api, rawT, opts) {
    opts = opts || {};
    var st = getPlayState(opts, rawT);
    var compact = !!(api && api.isCompact);
    var W = (api && api.w) || 640;
    var H = (api && api.h) || 220;
    var target = safeCell(api, resolveTargetIdx(opts, 5), 5);
    var neighbors = getNeighborIndices(api, target.idx);
    var pal = getPal(api, opts.phase);
    var useCanon = opts.canonPalette !== false;

    var colInk = '#08060F';
    var colLacquer = useCanon ? '#B91C1C' : pal.deep;
    var colGold = useCanon ? '#F59E0B' : pal.primary;
    var colWhite = '#FFFFFF';

    // 阶段 3 嵌入 ~75ms 顿帧感 (0.56 ~ 0.605)
    var inHitstop = rawT >= 0.56 && rawT < 0.605;
    var t = hitstopWarp(rawT, 0.56, 0.605);

    var doorW = Math.min(target.w * 0.78, compact ? 58 : 74);
    var doorH = Math.min(target.h * 0.78, compact ? 86 : 112);
    var doorX = target.cx;
    var doorY = target.cy - target.h * 0.04;

    // -----------------------------------------------------------------------
    // 1) 朱金雕花暗门现身并双扇推开 + 倾泻四季/纯白光 (0 ~ 0.92)
    // -----------------------------------------------------------------------
    if (t < 0.94) {
      var appear = easeOutCubic(seg(t, 0, 0.14));
      var openP = easeOutBack(seg(t, 0.08, 0.30));
      var closeP = easeInCubic(seg(t, 0.78, 0.94));
      var doorAlpha = appear * (1 - seg(t, 0.86, 0.94));
      var openAng = clamp01(openP * (1 - closeP)) * 1.28; // 最大约 73° 透视外推

      once(st, 'doorPulse', function () {
        if (api && api.pulseCell) {
          api.pulseCell(target.idx, colGold, 440);
          for (var ni = 0; ni < neighbors.length; ni++) {
            api.pulseCell(neighbors[ni], colLacquer, 260);
          }
        }
      });

      ctx.save();
      drawCutoutDim(ctx, W, H, target, 0.44 * doorAlpha, colInk);

      // 门缝倾泻而出的四季 + 纯白体积扇形光束
      var spill = clamp01(openAng / 1.1);
      if (spill > 0.05) {
        glow(ctx, api, doorX, doorY, doorW * (1.2 + spill * 0.9), colWhite, 0.85 * spill * doorAlpha);
        for (var si = 0; si < 4; si++) {
          var sAng = (-0.65 + si * 0.43) + Math.sin(t * 4 + si) * 0.06;
          var rayLen = Math.max(target.w, target.h) * (0.7 + spill * 0.85);
          ctx.globalAlpha = 0.32 * spill * doorAlpha;
          ctx.beginPath();
          ctx.moveTo(doorX, doorY);
          ctx.lineTo(doorX + Math.cos(sAng - 0.18) * rayLen, doorY + Math.sin(sAng - 0.18) * rayLen);
          ctx.lineTo(doorX + Math.cos(sAng + 0.18) * rayLen, doorY + Math.sin(sAng + 0.18) * rayLen);
          ctx.closePath();
          ctx.fillStyle = useCanon ? SEASON_4[si] : (si % 2 === 0 ? pal.primary : pal.core);
          ctx.fill();
        }
      }

      // 门框内纯白圣光底
      ctx.globalAlpha = 0.94 * doorAlpha;
      ctx.fillStyle = colWhite;
      ctx.fillRect(doorX - doorW * 0.5, doorY - doorH * 0.5, doorW, doorH);
      ctx.strokeStyle = colInk;
      ctx.lineWidth = lwScale(api, 5.2);
      ctx.strokeRect(doorX - doorW * 0.5, doorY - doorH * 0.5, doorW, doorH);
      ctx.strokeStyle = colGold;
      ctx.lineWidth = lwScale(api, 2.4);
      ctx.strokeRect(doorX - doorW * 0.5, doorY - doorH * 0.5, doorW, doorH);

      // 左右双扇朱金雕花门板（3D 透视折角）
      var leafBaseW = doorW * 0.5;
      var leafVisW = leafBaseW * Math.cos(openAng);
      var leafSkew = Math.sin(openAng) * (compact ? 11 : 15);
      for (var side = -1; side <= 1; side += 2) {
        var hingeX = doorX + side * leafBaseW;
        var edgeX = hingeX - side * leafVisW;
        var topY = doorY - doorH * 0.5;
        var botY = doorY + doorH * 0.5;

        ctx.beginPath();
        ctx.moveTo(hingeX, topY);
        ctx.lineTo(edgeX, topY - leafSkew * 0.45);
        ctx.lineTo(edgeX, botY + leafSkew * 0.45);
        ctx.lineTo(hingeX, botY);
        ctx.closePath();
        ctx.fillStyle = colLacquer;
        ctx.fill();
        ctx.strokeStyle = colInk;
        ctx.lineWidth = lwScale(api, 2.8);
        ctx.stroke();
        ctx.strokeStyle = colGold;
        ctx.lineWidth = lwScale(api, 1.5);
        ctx.stroke();

        // 雕花横棂与门环
        for (var bar = 1; bar <= 3; bar++) {
          var bf = bar / 4;
          var yH = lerp(topY, botY, bf);
          var yE = lerp(topY - leafSkew * 0.45, botY + leafSkew * 0.45, bf);
          ctx.beginPath();
          ctx.moveTo(hingeX, yH);
          ctx.lineTo(edgeX, yE);
          ctx.strokeStyle = colGold;
          ctx.lineWidth = lwScale(api, 1.2);
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    // -----------------------------------------------------------------------
    // 2) 高密度几何菱形/星形纯色弹幕阵层层锁定 (0.22 ~ 0.62)
    // -----------------------------------------------------------------------
    if (t >= 0.22 && t < 0.64) {
      var p2 = seg(t, 0.22, 0.56);
      var expand = easeOutExpo(seg(p2, 0, 0.48));
      var lockHold = seg(p2, 0.48, 0.78);
      var pierce = easeInCubic(seg(t, 0.50, 0.62));
      var rings = compact ? 2 : 3;
      var perRing = compact ? 8 : 10;
      var bsz = compact ? 5.4 : 7.2;
      var minDimB = Math.min(target.w, target.h);

      ctx.save();
      // 1) 合批绘制最外环锁定瞄准线（1 次 stroke）
      if (lockHold > 0.05 && pierce < 0.35) {
        var aimMaxR = minDimB * (0.68 + (rings - 1) * 0.42);
        var aimCurR = lerp(aimMaxR * expand, -aimMaxR * 0.22, pierce);
        var aimDir = (rings - 1) % 2 === 0 ? 1 : -1;
        var aimBase = aimDir * (p2 * 2.6 + (rings - 1) * 0.4);
        ctx.globalAlpha = 0.48 * lockHold * (1 - pierce * 2.5);
        ctx.beginPath();
        for (var ai = 0; ai < perRing; ai += 2) {
          var aa = aimBase + (ai / perRing) * TAU;
          ctx.moveTo(target.cx + Math.cos(aa) * aimCurR, target.cy + Math.sin(aa) * aimCurR * 0.72);
          ctx.lineTo(target.cx, target.cy);
        }
        ctx.strokeStyle = colGold;
        ctx.lineWidth = lwScale(api, 1.1);
        ctx.stroke();
      }

      // 2) 按色槽合批绘制弹幕主体（4 次 fill 替代 36 次）
      ctx.globalAlpha = 0.96 * (1 - seg(t, 0.59, 0.64));
      var colorBuckets = useCanon ? 4 : 2;
      for (var cb = 0; cb < colorBuckets; cb++) {
        ctx.beginPath();
        for (var rg = 0; rg < rings; rg++) {
          var maxR = minDimB * (0.68 + rg * 0.42);
          var curR = lerp(maxR * expand, -maxR * 0.22, pierce);
          var dir = rg % 2 === 0 ? 1 : -1;
          var baseRot = dir * (p2 * 2.6 + rg * 0.4);
          for (var bi = 0; bi < perRing; bi++) {
            if (((bi + rg) % colorBuckets) !== cb) continue;
            var ba = baseRot + (bi / perRing) * TAU;
            var bx = target.cx + Math.cos(ba) * curR;
            var by = target.cy + Math.sin(ba) * curR * 0.72;
            var aimAng = Math.atan2(target.cy - by, target.cx - bx);
            var csA = Math.cos(aimAng), snA = Math.sin(aimAng);
            if ((bi + rg) % 2 === 0) {
              var dl = bsz * 1.45, dw = bsz * 0.68;
              ctx.moveTo(bx + csA * dl, by + snA * dl);
              ctx.lineTo(bx - snA * dw, by + csA * dw);
              ctx.lineTo(bx - csA * dl, by - snA * dl);
              ctx.lineTo(bx + snA * dw, by - csA * dw);
              ctx.closePath();
            } else {
              var ro = bsz * 1.15, riS = bsz * 0.46;
              for (var sp = 0; sp < 8; sp++) {
                var sr = sp % 2 === 0 ? ro : riS;
                var sa = aimAng + sp * (Math.PI * 0.25);
                var sx = bx + Math.cos(sa) * sr, sy = by + Math.sin(sa) * sr;
                if (sp === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
              }
              ctx.closePath();
            }
          }
        }
        ctx.fillStyle = useCanon ? SEASON_4[cb] : (cb === 0 ? pal.primary : pal.core);
        ctx.fill();
        ctx.strokeStyle = colInk;
        ctx.lineWidth = lwScale(api, 1.4);
        ctx.stroke();
      }

      // 3) 合批绘制全部纯白高光弹芯（1 次 fill 替代 36 次）
      var coreR = bsz * 0.32;
      ctx.beginPath();
      for (var rg2 = 0; rg2 < rings; rg2++) {
        var maxR2 = minDimB * (0.68 + rg2 * 0.42);
        var curR2 = lerp(maxR2 * expand, -maxR2 * 0.22, pierce);
        var dir2 = rg2 % 2 === 0 ? 1 : -1;
        var baseRot2 = dir2 * (p2 * 2.6 + rg2 * 0.4);
        for (var bi2 = 0; bi2 < perRing; bi2++) {
          var ba2 = baseRot2 + (bi2 / perRing) * TAU;
          var bx2 = target.cx + Math.cos(ba2) * curR2;
          var by2 = target.cy + Math.sin(ba2) * curR2 * 0.72;
          ctx.moveTo(bx2 + coreR, by2);
          ctx.arc(bx2, by2, coreR, 0, TAU);
        }
      }
      ctx.fillStyle = colWhite;
      ctx.fill();
      ctx.restore();
    }

    // -----------------------------------------------------------------------
    // 3) 同步穿透格心纯光冲击波 (0.55 ~ 0.82) + 75ms 顿帧
    // -----------------------------------------------------------------------
    if (t >= 0.55 && t < 0.84) {
      var p3 = seg(t, 0.55, 0.84);
      var novaFade = p3 < 0.48 ? 1 : (1 - easeInCubic(seg(p3, 0.48, 1.0)));

      if (rawT >= 0.56) {
        once(st, 'backdoorImpact', function () {
          if (api && api.triggerHitFrame) {
            api.triggerHitFrame(function () {
              if (api.hitstop) api.hitstop(75, 0.20);
              if (api.shakeBoard) api.shakeBoard(5.6, 240, 0, 1);
              if (api.pulseCell) {
                api.pulseCell(target.idx, colWhite, 340);
                for (var ni2 = 0; ni2 < neighbors.length; ni2++) {
                  api.pulseCell(neighbors[ni2], colGold, 240);
                }
              }
              if (api.nudgeUnit) {
                api.nudgeUnit(opts.targetUid || opts.targetUnitId || target.idx, 0, 10, 210);
              }
              if (typeof opts.onImpact === 'function') opts.onImpact();
            });
          } else if (typeof opts.onImpact === 'function') {
            opts.onImpact();
          }
        });
      }

      ctx.save();
      glow(ctx, api, target.cx, target.cy, Math.max(target.w, target.h) * (1.1 + easeOutExpo(p3) * 0.9), colWhite, 0.95 * novaFade);

      // 四季同心纯光冲击波
      for (var wv = 0; wv < 4; wv++) {
        var wp = clamp01(p3 * 1.35 - wv * 0.12);
        if (wp <= 0) continue;
        var wr = Math.min(target.w, target.h) * (0.45 + easeOutExpo(wp) * 1.85);
        ctx.globalAlpha = (1 - wp * 0.8) * novaFade;
        ctx.beginPath();
        ctx.ellipse(target.cx, target.cy, wr, wr * 0.62, 0, 0, TAU);
        ctx.strokeStyle = colInk;
        ctx.lineWidth = lwScale(api, 5.2);
        ctx.stroke();
        ctx.strokeStyle = useCanon ? SEASON_4[wv] : (wv % 2 === 0 ? pal.primary : pal.core);
        ctx.lineWidth = lwScale(api, 2.6);
        ctx.stroke();
      }

      // 格心八向纯白圣光十字星爆
      var crossL = Math.max(target.w, target.h) * (0.75 + easeOutExpo(p3) * 1.15);
      ctx.globalAlpha = 0.95 * novaFade;
      traceStar(ctx, target.cx, target.cy, crossL, crossL * 0.16, 4, p3 * 0.25);
      ctx.fillStyle = colWhite;
      ctx.fill();
      ctx.strokeStyle = colGold;
      ctx.lineWidth = lwScale(api, 2.2);
      ctx.stroke();

      if (inHitstop) {
        if (api && api.isLight) {
          ctx.globalAlpha = 0.72;
          ctx.fillStyle = colInk;
          ctx.fillRect(target.cx - 6, 0, 12, H);
          ctx.fillRect(0, target.cy - 6, W, 12);
        }
        ctx.globalAlpha = 0.85;
        ctx.fillStyle = rawT < 0.58 ? colWhite : colGold;
        ctx.fillRect(target.cx - 4, 0, 8, H);
        ctx.fillRect(0, target.cy - 4, W, 8);
      }
      ctx.restore();
    }

    // -----------------------------------------------------------------------
    // 4) 纯光星尘消散 (0.80 ~ 1.00) + 3 回合 circuit + foil 残痕
    // -----------------------------------------------------------------------
    if (t >= 0.80) {
      var p4 = seg(t, 0.80, 1.0);
      var fade4 = 1 - easeInCubic(seg(p4, 0.5, 1.0));

      once(st, 'backdoorDecal', function () {
        if (api && api.setTileDecal) {
          api.setTileDecal(target.idx, 'circuit', 3, colGold);
          api.setTileDecal(target.idx, 'foil', 3, colWhite);
        }
      });

      ctx.save();
      ctx.globalAlpha = fade4;
      var motes = compact ? 10 : 16;
      var mMinDim = Math.min(target.w, target.h);
      var mEase = easeOutCubic(p4);
      var msz = (compact ? 3.8 : 5.4) * (1 - p4 * 0.4);
      var mBuckets = useCanon ? 4 : 2;
      for (var mb = 0; mb < mBuckets; mb++) {
        ctx.beginPath();
        for (var mi = 0; mi < motes; mi++) {
          if ((mi % mBuckets) !== mb) continue;
          var ma = (mi / motes) * TAU + seeded(mi * 23) * 0.4;
          var md = mMinDim * (0.35 + mEase * (1.1 + seeded(mi * 37) * 0.8));
          var mx = target.cx + Math.cos(ma) * md;
          var my = target.cy + Math.sin(ma) * md * 0.72 - p4 * 18;
          var mang = ma + p4 * 3;
          var mcs = Math.cos(mang), msn = Math.sin(mang);
          var ml = msz * 1.3, mw = msz * 0.6;
          ctx.moveTo(mx + mcs * ml, my + msn * ml);
          ctx.lineTo(mx - msn * mw, my + mcs * mw);
          ctx.lineTo(mx - mcs * ml, my - msn * ml);
          ctx.lineTo(mx + msn * mw, my - mcs * mw);
          ctx.closePath();
        }
        ctx.fillStyle = mb === 0 ? colWhite : (useCanon ? SEASON_4[mb] : pal.core);
        ctx.fill();
        ctx.strokeStyle = colInk;
        ctx.lineWidth = lwScale(api, 1.0);
        ctx.stroke();
      }
      ctx.restore();
    }
  }
  recipeBackdoorPureDanmaku.defaultDuration = 1650;
  recipeBackdoorPureDanmaku.cinemaHandled = true;

  // =========================================================================
  // 幂等注册表（带独立 S 级 Juice 音效/顿帧/震屏配置）
  // =========================================================================
  var RECIPE_DEFS = [
    {
      id: 'rift_gap_slash',
      fn: recipeRiftGapSlash,
      juice: { startSfx: 'gap_tear_rift', hitSfx: 'ult_impact', hitAt: 0.56, hitstopMs: 80, flashAlpha: 0.34, shakePower: 5.8, shakeMs: 250 }
    },
    {
      id: 'spellcard_danmaku_ring',
      fn: recipeSpellcardDanmakuRing,
      juice: { startSfx: 'danmaku_spell_declare', hitSfx: 'danmaku_barrage_biu', hitAt: 0.56, hitstopMs: 75, flashAlpha: 0.34, shakePower: 5.6, shakeMs: 240 }
    },
    {
      id: 'star_rail_beam',
      fn: recipeStarRailBeam,
      juice: { startSfx: 'danmaku_spell_declare', hitSfx: 'beam_charge_fire', hitAt: 0.52, hitstopMs: 85, flashAlpha: 0.38, shakePower: 6.2, shakeMs: 260 }
    },
    {
      id: 'backdoor_pure_danmaku',
      fn: recipeBackdoorPureDanmaku,
      juice: { startSfx: 'danmaku_spell_declare', hitSfx: 'ult_impact', hitAt: 0.56, hitstopMs: 75, flashAlpha: 0.34, shakePower: 5.6, shakeMs: 240 }
    }
  ];

  function registerAll() {
    var fx = P.ChordBoardFx || window.ChordBoardFx;
    if (fx && typeof fx.registerBoardVfxRecipe === 'function') {
      for (var i = 0; i < RECIPE_DEFS.length; i++) {
        var def = RECIPE_DEFS[i];
        fx.registerBoardVfxRecipe(def.id, def.fn, def.juice);
      }
      return true;
    }
    P.__ChordBoardFxPendingRecipes = P.__ChordBoardFxPendingRecipes || {};
    for (var j = 0; j < RECIPE_DEFS.length; j++) {
      P.__ChordBoardFxPendingRecipes[RECIPE_DEFS[j].id] = { fn: RECIPE_DEFS[j].fn, juiceProfile: RECIPE_DEFS[j].juice };
    }
    if (window !== P) {
      window.__ChordBoardFxPendingRecipes = window.__ChordBoardFxPendingRecipes || {};
      for (var k = 0; k < RECIPE_DEFS.length; k++) {
        window.__ChordBoardFxPendingRecipes[RECIPE_DEFS[k].id] = { fn: RECIPE_DEFS[k].fn, juiceProfile: RECIPE_DEFS[k].juice };
      }
    }
    return false;
  }

  registerAll();
})();

  })(winProxy, winProxy);

  // Drain any entries that fell back to pendingBag (handles fn and { fn, juiceProfile })
  var pendingKeys = Object.keys(pendingBag);
  for (var pi = 0; pi < pendingKeys.length; pi++) {
    var pk = pendingKeys[pi];
    var pv = pendingBag[pk];
    if (typeof pv === "function") recordRecipe(pk, pv, null);
    else if (pv && typeof pv.fn === "function") recordRecipe(pk, pv.fn, pv.juiceProfile || pv.juice || null);
  }
  var mountResult = ultbMountPack(hostP, capturedEntries);
  if (hostP && typeof hostP === "object") hostP.__NoahLegacyTier2Pack25D = mountResult;
})(typeof window !== 'undefined' ? window : globalThis);
