// 原画特效垫片25D · 一维兼容桥 (auto-built by build_lfx_shim_25d.mjs)
(function () {
  'use strict';
/**
 * lfx_bus_bootstrap.js — Host resolution, ChordBus25D lazy stub & pending queue flusher for LFX shim.
 * Prefix: lfx* | 0 shadowBlur | 0 empty catch | Pure ESM.
 */

function lfxResolveHost(explicitWin) {
  if (explicitWin && typeof explicitWin === 'object') return explicitWin;
  try { if (typeof window !== 'undefined' && window.top && window.top.document) return window.top; } catch (err) { void err; }
  try { if (typeof window !== 'undefined' && window.parent && window.parent.document) return window.parent; } catch (err) { void err; }
  return typeof window !== 'undefined' ? window : globalThis;
}

function lfxEnsureBusStub(host) {
  if (!host || typeof host !== 'object') return null;
  if (host.ChordBus25D && typeof host.ChordBus25D.on === 'function' && typeof host.ChordBus25D.registerPlugin === 'function') {
    return host.ChordBus25D;
  }
  const bus = { schemaVersion: '25d-bus/1.0', coreReady: false, coreApi: null, plugins: new Map(), pendingPlugins: [], errors: [], events: new Map() };
  const activate = (it) => {
    const id = String(it.manifest.id);
    if (typeof it.factory !== 'function') return { ok: false, id, status: 'invalid' };
    const inst = it.factory(bus.coreApi, bus);
    bus.plugins.set(id, { manifest: it.manifest, instance: inst || null, dispose: inst && typeof inst.dispose === 'function' ? inst.dispose.bind(inst) : null, status: 'active' });
    return { ok: true, id, status: 'active' };
  };
  bus.unregisterPlugin = (pid) => {
    const id = String(pid || '');
    const prev = bus.plugins.get(id);
    if (prev && typeof prev.dispose === 'function') { try { prev.dispose(); } catch (err) { bus.errors.push({ id, msg: String(err && err.message ? err.message : err) }); } }
    const del = bus.plugins.delete(id);
    const idx = bus.pendingPlugins.findIndex((p) => p.manifest && p.manifest.id === id);
    if (idx >= 0) bus.pendingPlugins.splice(idx, 1);
    return del || idx >= 0;
  };
  bus.registerPlugin = (m, f) => {
    const mm = m && typeof m === 'object' ? m : { id: String(m || '') };
    const id = String(mm.id || '').trim();
    if (!id) return { ok: false, id: '', status: 'missing_id' };
    const norm = {
      id, version: String(mm.version || '1.0'), priority: Number.isFinite(mm.priority) ? mm.priority : 50,
      provides: Array.isArray(mm.provides) ? mm.provides.slice() : [],
    };
    if (bus.plugins.has(id) || bus.pendingPlugins.some((p) => p.manifest.id === id)) bus.unregisterPlugin(id);
    const it = { manifest: norm, factory: f };
    if (bus.coreReady) return activate(it);
    bus.pendingPlugins.push(it);
    return { ok: true, id, status: 'pending' };
  };
  bus.getApi = (pid) => { const r = bus.plugins.get(String(pid || '')); return r && r.status === 'active' ? r.instance : null; };
  bus.on = (n, fn) => {
    if (typeof fn !== 'function') return () => {};
    const k = String(n || '');
    if (!bus.events.has(k)) bus.events.set(k, new Set());
    bus.events.get(k).add(fn);
    return () => { const s = bus.events.get(k); if (s) s.delete(fn); };
  };
  bus.emit = (n, d) => {
    const s = bus.events.get(String(n || ''));
    if (!s) return;
    for (const fn of s) { try { fn(d, n); } catch (err) { bus.errors.push({ name: String(n || ''), msg: String(err && err.message ? err.message : err) }); } }
  };
  bus.markCoreReady = (apiObj) => {
    bus.coreApi = Object.freeze(apiObj && typeof apiObj === 'object' ? { ...apiObj } : {});
    bus.coreReady = true;
    const q = bus.pendingPlugins.splice(0, bus.pendingPlugins.length).sort((a, b) => a.manifest.priority - b.manifest.priority);
    for (const it of q) activate(it);
    bus.emit('nj25d:bus-ready', { schema: bus.schemaVersion, count: bus.plugins.size });
    return bus;
  };
  host.ChordBus25D = bus;
  return bus;
}

function lfxFlushPendingRecipes(pending, regFn) {
  if (!pending) return 0;
  let count = 0;
  if (typeof Map === 'function' && pending instanceof Map) {
    for (const [k, v] of pending.entries()) {
      if (typeof v === 'function' && regFn(k, v, v.juiceProfile || null)) count += 1;
      else if (v && typeof v === 'object' && typeof v.fn === 'function' && regFn(k, v.fn, v.juiceProfile || v.juice || v.meta)) count += 1;
    }
    pending.clear();
  } else if (Array.isArray(pending)) {
    for (let i = 0; i < pending.length; i += 1) {
      const it = pending[i];
      if (Array.isArray(it) && regFn(it[0], it[1], it[2])) count += 1;
      else if (it && it.id && typeof it.fn === 'function' && regFn(it.id, it.fn, it.juiceProfile || it.juice)) count += 1;
    }
    pending.length = 0;
  } else if (typeof pending === 'object') {
    const keys = Object.keys(pending);
    for (let i = 0; i < keys.length; i += 1) {
      const k = keys[i];
      const v = pending[k];
      if (typeof v === 'function' && regFn(k, v, v.juiceProfile || null)) count += 1;
      else if (v && typeof v === 'object' && typeof v.fn === 'function' && regFn(k, v.fn, v.juiceProfile || v.juice)) count += 1;
      delete pending[k];
    }
  }
  return count;
}

function lfxFlushPendingResolvers(pending, regResolverFn) {
  if (!Array.isArray(pending)) return 0;
  let count = 0;
  for (let i = 0; i < pending.length; i += 1) {
    const it = pending[i];
    if (typeof it === 'function' && regResolverFn(it)) count += 1;
    else if (it && it.id && typeof it.fn === 'function' && regResolverFn(it.id, it.fn, it.priority)) count += 1;
  }
  pending.length = 0;
  return count;
}

function lfxFlushPendingAliases(pending, regAliasFn) {
  if (!pending || typeof pending !== 'object') return 0;
  let count = 0;
  const keys = Object.keys(pending);
  for (let i = 0; i < keys.length; i += 1) {
    if (regAliasFn(keys[i], pending[keys[i]])) count += 1;
    delete pending[keys[i]];
  }
  return count;
}

function lfxFlushAllPending(api, host) {
  if (!host || typeof host !== 'object' || !api) return { recipes: 0, resolvers: 0, aliases: 0 };
  let r = 0, rv = 0, al = 0;
  const prev = host.ChordBoardFx;
  if (prev && prev !== api && prev.__phxIsPendingShim) {
    r += lfxFlushPendingRecipes(prev.__phxPendingRecipes, api.registerBoardVfxRecipe);
    al += lfxFlushPendingAliases(prev.__phxPendingAliases, api.registerAlias);
    rv += lfxFlushPendingResolvers(prev.__phxPendingResolvers, api.registerBoardRecipeResolver);
  }
  r += lfxFlushPendingRecipes(host.__ChordBoardFxPendingRecipes, api.registerBoardVfxRecipe);
  rv += lfxFlushPendingResolvers(host.__ChordBoardFxPendingResolvers, api.registerBoardRecipeResolver);
  al += lfxFlushPendingAliases(host.__ChordBoardFxPendingAliases, api.registerAlias);
  return { recipes: r, resolvers: rv, aliases: al };
}

/**
 * lfx_shim_api.js — 1D ChordBoardFx compatibility shim.
 * Prefix: lfx* | <=320 lines | 0 shadowBlur | 0 empty catch | Pure ESM.
 */


const LFX_DEFAULT_PALETTE = Object.freeze({ primary: '#C8A25A', core: '#FFF8E6', deep: '#4A3A1E', glow: '#E6C27A' });
const LFX_PHASE_PALETTES = Object.freeze({
  ember: { primary: '#E85D3F', core: '#FFF0D6', deep: '#6E1E12', glow: '#FF8A5C' },
  frost: { primary: '#6BA3D6', core: '#EAF6FF', deep: '#244566', glow: '#98CCF5' },
  gale: { primary: '#49A087', core: '#E4FFF6', deep: '#1B4B3E', glow: '#78D4B8' },
  terra: { primary: '#C49A4A', core: '#FFF5DA', deep: '#59421B', glow: '#E2BD72' },
  volt: { primary: '#7B74E8', core: '#F0EEFF', deep: '#2C2866', glow: '#A7A2FF' },
  tide: { primary: '#3B8BB8', core: '#E3F5FF', deep: '#173E54', glow: '#72BAE0' },
  spirit: { primary: '#A784E8', core: '#F8F2FF', deep: '#412D63', glow: '#CAAEFF' },
  eclipse: { primary: '#8F5A6A', core: '#F9E6EC', deep: '#351D26', glow: '#C48498' },
  neutral: LFX_DEFAULT_PALETTE,
});
const LFX_PHASE_FB = Object.freeze({
  fire: 'ember', pyro: 'ember', '炽': 'ember',
  ice: 'frost', cryo: 'frost', '霜': 'frost',
  wind: 'gale', '岚': 'gale', geo: 'terra', earth: 'terra', '岩': 'terra',
  electric: 'volt', thunder: 'volt', '霆': 'volt',
  water: 'tide', aqua: 'tide', hydro: 'tide', '潮': 'tide',
  holy: 'spirit', light: 'spirit', '灵': 'spirit',
  void: 'eclipse', dark: 'eclipse', '虚': 'eclipse', '蚀': 'eclipse',
  '无相': 'neutral', '无': 'neutral', none: 'neutral', chord: 'neutral',
});
function lfxNormPhase(phase) {
  const raw = String(phase || '').trim(); if (!raw) return 'neutral';
  const ssot = lfxResolveHost()?.ChordPhaseSSOT; if (ssot && typeof ssot.normalize === 'function') { const n = ssot.normalize(raw); if (n) return n; }
  return LFX_PHASE_FB[raw] || LFX_PHASE_FB[raw.toLowerCase()] || raw.toLowerCase();
}

function lfxDerivePaletteFromHex(hex) {
  const s = String(hex || '').trim();
  if (!/^#[0-9a-f]{6}$/i.test(s)) return null;
  const r = parseInt(s.slice(1, 3), 16), g = parseInt(s.slice(3, 5), 16), b = parseInt(s.slice(5, 7), 16);
  const mix = (tr, tg, tb, pct) => {
    const ch = (c, t) => Math.max(0, Math.min(255, Math.trunc((c * (100 - pct) + t * pct + 50) / 100))).toString(16).padStart(2, '0');
    return `#${ch(r, tr)}${ch(g, tg)}${ch(b, tb)}`.toUpperCase();
  };
  return { primary: s.toUpperCase(), core: mix(255, 255, 255, 82), deep: mix(0, 0, 0, 56), glow: mix(255, 255, 255, 32) };
}

function lfxResolvePalette(phase) {
  const key = lfxNormPhase(phase);
  const ssot = lfxResolveHost()?.ChordPhaseSSOT;
  if (ssot && typeof ssot.getMeta === 'function') {
    const m = ssot.getMeta(key);
    if (m && m.palette && m.palette.primary) return m.palette;
    const derived = m && typeof m.color === 'string' ? lfxDerivePaletteFromHex(m.color) : null;
    if (derived) return derived;
  }
  return LFX_PHASE_PALETTES[key] || LFX_DEFAULT_PALETTE;
}

function createLfxShimApi(options = {}) {
  const host = lfxResolveHost(options.host);
  const recipes = new Map();
  const juiceMap = new Map();
  const aliases = new Map();
  const resolvers = [];
  const errors = [];
  const initViewW = Number((host && host.innerWidth) || (typeof window !== 'undefined' && window.innerWidth) || 0);
  let quality = options.quality === 'eco' ? 'eco' : (options.quality === 'medium' ? 'medium' : (options.quality === 'ultra' ? 'ultra' : (initViewW > 0 && initViewW <= 420 ? 'medium' : 'ultra')));
  let speedScale = 1;
  let onPlayFn = typeof options.onPlay === 'function' ? options.onPlay : null;
  let onQualityFn = typeof options.onQualityChange === 'function' ? options.onQualityChange : null;
  let onSpeedFn = typeof options.onSpeedChange === 'function' ? options.onSpeedChange : null;

  const lfxRecErr = (tag, err) => {
    const msg = String(err && err.message ? err.message : err);
    errors.push({ tag: String(tag || 'lfx'), msg, ts: Date.now() });
    if (errors.length > 30) errors.splice(0, errors.length - 30);
  };

  function lfxNormalizeKey(id) {
    return String(id || '').trim();
  }

  const LFX_FALLBACK_DEFAULTS = Object.freeze([
    'elemental_sigil', 'rapid_combo_flurry', 'harmony_buff', 'spellcard_danmaku_ring',
    'arcane_missile_salvo', 'wind_blade_crescent', 'vitality_pulse_mend', 'void_rift_cleave',
  ]);
  const LFX_MECHA_RE = /^(gn_|sanhong_|trans_am|mecha_|fx_mecha|fx_ultimate_gundam)/i;
  const LFX_PHASE_CAT_MATRIX = Object.freeze({
    ember: { basic: ['rapid_combo_flurry', 'arc_boomerang_disc'], slash: ['scarlet_gungnir_spear', 'twin_dagger_cross'], beam: ['star_rail_beam', 'holy_smite_beam'],
      magic: ['fireball_burst_orb', 'elemental_sigil'], eastern: ['spirit_talisman_volley', 'sigil_danmaku_bloom'], heal: ['vitality_pulse_mend', 'harmony_buff'],
      shield: ['harmony_buff', 'shield_bash_shock'], aoe: ['orbital_barrage', 'sigil_danmaku_bloom'], ultimate: ['inferno_dragon_coil', 'board_ultimate'] },
    frost: { basic: ['twin_dagger_cross', 'rapid_combo_flurry'], slash: ['rift_gap_slash', 'twin_dagger_cross'], beam: ['frost_lance_pierce', 'star_rail_beam'],
      magic: ['chrono_freeze', 'frost_lance_pierce'], eastern: ['icicle_fall_fan', 'silver_knife_fan'], heal: ['vitality_pulse_mend', 'harmony_buff'],
      shield: ['shield_bash_shock', 'harmony_buff'], aoe: ['blossom_butterfly_storm', 'icicle_fall_fan'], ultimate: ['glacial_absolute_zero', 'chrono_gear_verdict'] },
    gale: { basic: ['quick_step_phantom', 'rapid_combo_flurry'], slash: ['wind_blade_crescent', 'twin_dagger_cross'], beam: ['star_rail_barrage', 'wind_blade_crescent'],
      magic: ['arcane_missile_salvo', 'wind_blade_crescent'], eastern: ['sakura_saigyou_bloom', 'ghost_butterfly_dart'], heal: ['harmony_buff', 'vitality_pulse_mend'],
      shield: ['shield_bash_shock', 'harmony_buff'], aoe: ['star_barrage_scatter', 'blossom_butterfly_storm'], ultimate: ['crimson_slash_verdict', 'sakura_saigyou_bloom'] },
    terra: { basic: ['shield_bash_shock', 'rapid_combo_flurry'], slash: ['sword_of_light', 'shield_bash_shock'], beam: ['monolith_prison_crush', 'orbital_starfall_lance'],
      magic: ['gravity_vortex', 'elemental_sigil'], eastern: ['yin_yang_orb_bounce', 'spirit_talisman_volley'], heal: ['vitality_pulse_mend', 'harmony_buff'],
      shield: ['summon_deploy', 'shield_bash_shock'], aoe: ['monolith_prison_crush', 'gravity_vortex'], ultimate: ['board_ultimate', 'orbital_starfall_lance'] },
    volt: { basic: ['arc_boomerang_disc', 'rapid_combo_flurry'], slash: ['gate_of_blades', 'arc_boomerang_disc'], beam: ['star_rail_beam', 'chain_lightning_arc'],
      magic: ['chain_lightning_arc', 'arcane_missile_salvo'], eastern: ['sigil_danmaku_bloom', 'star_barrage_scatter'], heal: ['harmony_buff', 'vitality_pulse_mend'],
      shield: ['chain_snare_bind', 'harmony_buff'], aoe: ['star_rail_barrage', 'orbital_barrage'], ultimate: ['thunder_emperor_judgment', 'board_ultimate'] },
    tide: { basic: ['rapid_combo_flurry', 'arc_boomerang_disc'], slash: ['rift_gap_slash', 'wind_blade_crescent'], beam: ['frost_lance_pierce', 'star_rail_barrage'],
      magic: ['elemental_sigil', 'arcane_missile_salvo'], eastern: ['ghost_butterfly_dart', 'sakura_saigyou_bloom'], heal: ['vitality_pulse_mend', 'harmony_buff'],
      shield: ['harmony_buff', 'shield_bash_shock'], aoe: ['spellcard_danmaku_ring', 'blossom_butterfly_storm'], ultimate: ['seraph_sanctuary_chorus', 'sakura_saigyou_bloom'] },
    spirit: { basic: ['arcane_missile_salvo', 'rapid_combo_flurry'], slash: ['sword_of_light', 'crimson_slash_verdict'], beam: ['holy_smite_beam', 'star_rail_beam'],
      magic: ['elemental_sigil', 'arcane_missile_salvo'], eastern: ['spirit_talisman_volley', 'spellcard_danmaku_ring'], heal: ['vitality_pulse_mend', 'harmony_buff'],
      shield: ['harmony_buff', 'shield_bash_shock'], aoe: ['sigil_danmaku_bloom', 'blossom_butterfly_storm'], ultimate: ['orbital_starfall_lance', 'seraph_sanctuary_chorus'] },
    eclipse: { basic: ['stealth_ambush', 'twin_dagger_cross'], slash: ['void_rift_cleave', 'rift_gap_slash'], beam: ['kurohitsugi_coffin', 'void_rift_cleave'],
      magic: ['gravity_vortex', 'elemental_sigil'], eastern: ['backdoor_pure_danmaku', 'ghost_butterfly_dart'], heal: ['status_reaction_pulse', 'vitality_pulse_mend'],
      shield: ['spatial_warp', 'harmony_buff'], aoe: ['scarlet_bat_swarm', 'kurohitsugi_coffin'], ultimate: ['astral_domain_collapse', 'kurohitsugi_coffin'] },
    neutral: { basic: ['rapid_combo_flurry', 'arc_boomerang_disc'], slash: ['gate_of_blades', 'twin_dagger_cross'], beam: ['star_rail_beam', 'holy_smite_beam'],
      magic: ['arcane_missile_salvo', 'elemental_sigil'], eastern: ['silver_knife_fan', 'spellcard_danmaku_ring'], heal: ['vitality_pulse_mend', 'harmony_buff'],
      shield: ['shield_bash_shock', 'harmony_buff'], aoe: ['chrono_gear_verdict', 'star_barrage_scatter'], ultimate: ['excalibur_verdict', 'crimson_slash_verdict'] },
  });

  function lfxClassifySkillCategory(ctx, rawTag) {
    const o = ctx && typeof ctx === 'object' ? ctx : {};
    const kind = String(o.kind || '').trim().toLowerCase();
    const tier = Number(o.tier) || 0;
    const tag = String(rawTag || o.fxTag || '').trim();
    const tagsStr = Array.isArray(o.tags) ? o.tags.join(' ') : String(o.tags || '');
    const text = `${o.skillName || o.name || ''} ${tagsStr} ${tag}`;
    if (kind === 'ultimate' || tier >= 3 || /^fx_ult_/i.test(tag) || /(终结|奥义|大招|极意|绝技|裁决|审判|领域)/.test(text)) return 'ultimate';
    if (kind === 'heal' || Number(o.healAmount) > 0 || /(heal|cure|regen|mend|愈|疗|复苏|回血|圣歌)/i.test(text)) return 'heal';
    if (kind === 'shield' || kind === 'buff' || Number(o.shieldAmount) > 0 || /(shield|ward|barrier|buff|guard|盾|护|壁|结界|共鸣|祈愿)/i.test(text)) return 'shield';
    if (/(eastern|touhou|danmaku|talisman|sakura|butterfly|spellcard|符|弹幕|樱|蝶|式神|神乐|阴阳|刀扇|幻想)/i.test(text)) return 'eastern';
    if (Number(o.aoeRadius) >= 1 || /(aoe|storm|nova|barrage|meteor|vortex|wave|暴雨|风暴|群|陨|阵|齐射|震荡|潮)/i.test(text)) return 'aoe';
    if (/(beam|ray|laser|lance|rail|pierce|smite|光束|射线|贯|炮|星轨|枪|穿刺)/i.test(text)) return 'beam';
    if (/(magic|arcane|sigil|spell|fireball|lightning|frost|freeze|curse|bolt|法|咒|奥术|魔导|火球|雷|冰|暗影|印)/i.test(text)) return 'magic';
    if (/(slash|cut|blade|sword|cleave|dagger|weapon|strike|斩|剑|刃|刀|劈|刺|连击|突袭)/i.test(text)) return 'slash';
    return 'basic';
  }

  function lfxResolveMatrixRecipe(ctx, rawTag, phase) {
    const ph = lfxNormPhase(phase);
    const row = LFX_PHASE_CAT_MATRIX[ph] || LFX_PHASE_CAT_MATRIX.neutral;
    const cat = lfxClassifySkillCategory(ctx, rawTag);
    const list = row[cat] || row.basic || [];
    for (let i = 0; i < list.length; i += 1) {
      const hit = lfxMatchKey(list[i]);
      if (hit && !LFX_MECHA_RE.test(hit)) return hit;
    }
    const cats = Object.keys(row);
    for (let i = 0; i < cats.length; i += 1) {
      const arr = row[cats[i]] || [];
      for (let j = 0; j < arr.length; j += 1) {
        const hit = lfxMatchKey(arr[j]);
        if (hit && !LFX_MECHA_RE.test(hit)) return hit;
      }
    }
    return '';
  }

  function lfxMatchKey(key) {
    if (!key) return '';
    if (recipes.has(key)) return key;
    if (aliases.has(key) && recipes.has(aliases.get(key))) return aliases.get(key);
    const low = key.toLowerCase();
    if (recipes.has(low)) return low;
    if (aliases.has(low) && recipes.has(aliases.get(low))) return aliases.get(low);
    return '';
  }

  function lfxResolveRecipeId(rawId, ctx) {
    const k = lfxNormalizeKey(rawId);
    const direct = lfxMatchKey(k);
    if (direct) return direct;
    const cObj = ctx && typeof ctx === 'object' ? ctx : { id: k, fxTag: k };
    for (let i = 0; i < resolvers.length; i += 1) {
      try {
        const hit = lfxMatchKey(lfxNormalizeKey(resolvers[i].fn(cObj)));
        if (hit) return hit;
      } catch (err) { lfxRecErr(`resolver:${resolvers[i].id}`, err); }
    }
    const phRaw = lfxNormalizeKey(cObj.phase || cObj.element);
    const ph = phRaw ? lfxNormPhase(phRaw) : 'neutral';
    const matrixHit = lfxResolveMatrixRecipe(cObj, k, ph);
    if (matrixHit) return matrixHit;
    if (phRaw) {
      const phHit = lfxMatchKey(ph);
      if (phHit && !LFX_MECHA_RE.test(phHit)) return phHit;
      const phaseCtx = { ...cObj, id: '', fxTag: '', phase: ph, element: ph };
      for (let i = 0; i < resolvers.length; i += 1) {
        try {
          const hit = lfxMatchKey(lfxNormalizeKey(resolvers[i].fn(phaseCtx, ph)));
          if (hit && !LFX_MECHA_RE.test(hit)) return hit;
        } catch (err) { lfxRecErr(`resolver:${resolvers[i].id}`, err); }
      }
    }
    for (let i = 0; i < LFX_FALLBACK_DEFAULTS.length; i += 1) {
      if (recipes.has(LFX_FALLBACK_DEFAULTS[i])) return LFX_FALLBACK_DEFAULTS[i];
    }
    for (const rk of recipes.keys()) {
      if (!LFX_MECHA_RE.test(rk)) return rk;
    }
    if (recipes.size > 0) return recipes.keys().next().value;
    return '';
  }

  function registerBoardVfxRecipe(id, fn, juiceProfile) {
    const key = lfxNormalizeKey(id);
    if (!key || typeof fn !== 'function') return false;
    recipes.set(key, fn);
    if (juiceProfile && typeof juiceProfile === 'object') juiceMap.set(key, { ...juiceProfile });
    else if (juiceProfile === null) juiceMap.delete(key);
    return true;
  }

  function unregisterBoardVfxRecipe(id) {
    const key = lfxNormalizeKey(id);
    if (!key) return false;
    const ok = recipes.delete(key);
    juiceMap.delete(key);
    return ok;
  }

  function registerBoardRecipeResolver(id, fn, priority) {
    let key = id, handler = fn, prio = priority;
    if (typeof id === 'function') {
      handler = id;
      prio = fn;
      key = `resolver_${resolvers.length + 1}`;
    }
    key = lfxNormalizeKey(key);
    if (!key || typeof handler !== 'function') return false;
    const pr = Number.isFinite(Number(prio)) ? Number(prio) : 50;
    const idx = resolvers.findIndex((r) => r.id === key);
    const item = { id: key, fn: handler, priority: pr };
    if (idx >= 0) resolvers[idx] = item;
    else resolvers.push(item);
    resolvers.sort((a, b) => b.priority - a.priority);
    return true;
  }

  function unregisterBoardRecipeResolver(id) {
    const key = lfxNormalizeKey(id);
    const idx = resolvers.findIndex((r) => r.id === key);
    if (idx < 0) return false;
    resolvers.splice(idx, 1);
    return true;
  }

  function registerAlias(alias, targetId) {
    const a = lfxNormalizeKey(alias);
    const t = lfxNormalizeKey(targetId);
    if (!a || !t) return false;
    aliases.set(a, t);
    return true;
  }

  function setQuality(q) {
    const next = q === 'eco' ? 'eco' : (q === 'medium' || q === 'balanced' ? 'medium' : 'ultra');
    quality = next;
    if (onQualityFn) {
      try { onQualityFn(next); }
      catch (err) { lfxRecErr('quality_cb', err); }
    }
    return quality;
  }

  function playRecipe(id, opts = {}) {
    const resolvedId = lfxResolveRecipeId(id, { ...opts, id, fxTag: opts.fxTag || id });
    if (!resolvedId) return { ok: false, reason: 'RECIPE_NOT_FOUND', id: lfxNormalizeKey(id) };
    const fn = recipes.get(resolvedId);
    const juice = juiceMap.get(resolvedId) || null;
    if (onPlayFn) {
      try { return onPlayFn({ id: resolvedId, fn, juice, opts: opts || {} }); }
      catch (err) { lfxRecErr(`play:${resolvedId}`, err); return { ok: false, reason: 'PLAY_ERR' }; }
    }
    return { ok: true, id: resolvedId, queued: false };
  }

  function play(opts = {}) {
    const o = opts && typeof opts === 'object' ? opts : {};
    return playRecipe(o.recipeId || o.recipe || o.fxTag || o.id || o.op || '', o);
  }
  function setSpeedScale(scale) {
    const n = Number(scale);
    speedScale = Number.isFinite(n) && n > 0 ? Math.max(0.5, Math.min(3, n)) : 1;
    if (onSpeedFn) { try { onSpeedFn(speedScale); } catch (err) { lfxRecErr('speed_cb', err); } }
    return speedScale;
  }
  const flushPending = (targetHost) => lfxFlushAllPending(api, targetHost || host);
  function getRecipe(id) {
    const k = lfxMatchKey(lfxNormalizeKey(id));
    if (!k) return null;
    const fn = recipes.get(k);
    return fn ? { id: k, fn, juiceProfile: juiceMap.get(k) || null } : null;
  }

  const api = {
    schemaVersion: 'lfx-shim-25d/1.0', isShim25d: true,
    registerBoardVfxRecipe, registerBoardRecipe: registerBoardVfxRecipe,
    unregisterBoardVfxRecipe, unregisterBoardRecipe: unregisterBoardVfxRecipe,
    registerBoardRecipeResolver, unregisterBoardRecipeResolver,
    listRecipeResolvers: () => resolvers.map((r) => r.id),
    registerAlias, resolveRecipeId: (id, ctx) => lfxResolveRecipeId(id, ctx || { id, fxTag: id }),
    play, playRecipe, getRecipe, listRecipes: () => Array.from(recipes.keys()),
    getJuiceProfile: (id) => juiceMap.get(lfxNormalizeKey(id)) || null,
    setQuality, getQuality: () => quality, setSpeedScale, getSpeedScale: () => speedScale, palette: lfxResolvePalette,
    flushPending, getErrors: () => errors.slice(),
    setPlayerHook: (fn) => { onPlayFn = typeof fn === 'function' ? fn : null; },
    setQualityHook: (fn) => { onQualityFn = typeof fn === 'function' ? fn : null; },
    setSpeedHook: (fn) => { onSpeedFn = typeof fn === 'function' ? fn : null; },
  };

  if (host && typeof host === 'object') {
    const bus = lfxEnsureBusStub(host);
    flushPending(host);
    host.ChordBoardFx = api;
    if (bus && typeof bus.emit === 'function') bus.emit('fx25d:board_fx_ready', { boardFx: api });
  }
  return api;
}

/**
 * lfx_queue_25d.js — Host-delegated iso_2to1 projection, dual-track event batching, dedup & staggered queue helpers.
 * Prefix: lfx* | 0 shadowBlur | 0 empty catch | Pure ESM & zero DOM.
 */

const LFX_DEDUP_CAP = 24;
const LFX_DEDUP_WIN_MS = 16;
const LFX_GROUND_Z_MIN = -2;
const LFX_GROUND_Z_MAX = 4;

function lfxLookupZ(x, y, idx, zMap) {
  if (!zMap) return 0;
  let v;
  if (ArrayBuffer.isView(zMap) || Array.isArray(zMap)) {
    v = idx >= 0 && idx < zMap.length ? zMap[idx] : 0;
  } else if (typeof zMap.get === 'function') {
    const k = `${x},${y}`;
    v = zMap.has(k) ? zMap.get(k) : zMap.get(idx);
  } else if (typeof zMap === 'object') {
    const k = `${x},${y}`;
    v = zMap[k] !== undefined ? zMap[k] : zMap[idx];
  }
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

function lfxParseCoord(ref, boardW, zMap = null) {
  if (ref == null || ref === '') return null;
  const bw = Math.max(1, Number(boardW) || 1);
  if (typeof ref === 'object') {
    if (ref.x == null || ref.x === '' || ref.y == null || ref.y === '') return null;
    const x = Number(ref.x);
    const y = Number(ref.y);
    if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
    const hasZ = ref.z != null && ref.z !== '' && Number.isFinite(Number(ref.z));
    const z = hasZ ? Number(ref.z) : lfxLookupZ(x, y, y * bw + x, zMap);
    return { x, y, z };
  }
  if (typeof ref === 'number') {
    if (!Number.isFinite(ref) || ref < 0) return null;
    const n = Math.trunc(ref);
    const x = n % bw;
    const y = Math.floor(n / bw);
    return { x, y, z: lfxLookupZ(x, y, n, zMap) };
  }
  const s = String(ref).trim();
  if (!s) return null;
  if (/^\d+$/.test(s)) {
    const n = Number(s);
    const x = n % bw;
    const y = Math.floor(n / bw);
    return { x, y, z: lfxLookupZ(x, y, n, zMap) };
  }
  const parts = s.split(',');
  if (parts.length >= 2) {
    const p0 = parts[0].trim();
    const p1 = parts[1].trim();
    if (!p0 || !p1) return null;
    const x = Number(p0);
    const y = Number(p1);
    if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
    const p2 = parts.length >= 3 ? parts[2].trim() : '';
    const z = p2 !== '' && Number.isFinite(Number(p2))
      ? Number(p2)
      : lfxLookupZ(x, y, y * bw + x, zMap);
    return { x, y, z };
  }
  return null;
}

function lfxTraceLineCells(fromIdx, toIdx, boardW = 8, boardH = 6) {
  const bw = Math.max(1, Number(boardW) || 1);
  const bh = Math.max(1, Number(boardH) || 1);
  const maxCells = bw * bh;
  const f = Math.max(0, Math.min(maxCells - 1, Math.trunc(Number(fromIdx) || 0)));
  const t = Math.max(0, Math.min(maxCells - 1, Math.trunc(Number(toIdx) || 0)));
  let cx = f % bw;
  let cy = Math.floor(f / bw);
  const tx = t % bw;
  const ty = Math.floor(t / bw);
  const dx = Math.abs(tx - cx);
  const dy = Math.abs(ty - cy);
  const sx = cx < tx ? 1 : -1;
  const sy = cy < ty ? 1 : -1;
  let err = dx - dy;
  const out = [];
  const seen = new Set();
  for (let guard = 0; guard < 128; guard += 1) {
    if (cx >= 0 && cx < bw && cy >= 0 && cy < bh) {
      const idx = cy * bw + cx;
      if (!seen.has(idx)) {
        seen.add(idx);
        out.push(idx);
      }
    }
    if (cx === tx && cy === ty) break;
    const e2 = err * 2;
    if (e2 > -dy) {
      err -= dy;
      cx += sx;
    }
    if (e2 < dx) {
      err += dx;
      cy += sy;
    }
  }
  return out;
}

function lfxResolveHostProjector(cfg, explicitHost) {
  if (cfg && cfg.projector && typeof cfg.projector.gridToScreen === 'function') {
    return cfg.projector;
  }
  if (explicitHost && explicitHost.__nj25dProjector && typeof explicitHost.__nj25dProjector.gridToScreen === 'function') {
    return explicitHost.__nj25dProjector;
  }
  if (cfg && cfg.host && cfg.host.__nj25dProjector && typeof cfg.host.__nj25dProjector.gridToScreen === 'function') {
    return cfg.host.__nj25dProjector;
  }
  try {
    if (typeof window !== 'undefined' && window.top && window.top.__nj25dProjector
      && typeof window.top.__nj25dProjector.gridToScreen === 'function') {
      return window.top.__nj25dProjector;
    }
  } catch (err) {
    void err;
  }
  try {
    if (typeof window !== 'undefined' && window.parent && window.parent.__nj25dProjector
      && typeof window.parent.__nj25dProjector.gridToScreen === 'function') {
      return window.parent.__nj25dProjector;
    }
  } catch (err) {
    void err;
  }
  if (typeof globalThis !== 'undefined' && globalThis.__nj25dProjector
    && typeof globalThis.__nj25dProjector.gridToScreen === 'function') {
    return globalThis.__nj25dProjector;
  }
  return null;
}

function lfxBuildDiamond(cx, cy, w, h) {
  const hw = w * 0.5;
  const hh = h * 0.5;
  return [
    { x: cx, y: cy - hh },
    { x: cx + hw, y: cy },
    { x: cx, y: cy + hh },
    { x: cx - hw, y: cy },
  ];
}

function lfxResolveActiveBounds(cols, rows, rawBounds) {
  const fallback = { minX: 0, maxX: cols - 1, minY: 0, maxY: rows - 1 };
  if (!rawBounds || typeof rawBounds !== 'object') return fallback;
  const minX = Number(rawBounds.minX);
  const maxX = Number(rawBounds.maxX);
  const minY = Number(rawBounds.minY);
  const maxY = Number(rawBounds.maxY);
  if (!Number.isFinite(minX) || !Number.isFinite(maxX) || !Number.isFinite(minY) || !Number.isFinite(maxY)) {
    return fallback;
  }
  if (maxX < minX || maxY < minY) return fallback;
  return {
    minX: Math.max(0, Math.min(cols - 1, Math.trunc(minX))),
    maxX: Math.max(0, Math.min(cols - 1, Math.trunc(maxX))),
    minY: Math.max(0, Math.min(rows - 1, Math.trunc(minY))),
    maxY: Math.max(0, Math.min(rows - 1, Math.trunc(maxY))),
  };
}

function lfxComputeIsoPivot(cols, rows, tileW, tileH, elevH, minZ, maxZ, originX, originY, rawBounds) {
  const ab = lfxResolveActiveBounds(cols, rows, rawBounds);
  const cxGrid = (ab.minX + ab.maxX) * 0.5;
  const cyGrid = (ab.minY + ab.maxY) * 0.5;
  const minV = ab.minX + ab.minY;
  const maxV = ab.maxX + ab.maxY;
  const gridH = ((maxV - minV) * 0.5 + 1) * tileH;
  const upPx = maxZ * elevH;
  const downPx = Math.max(1, 1 - minZ) * elevH;
  return {
    bx: originX + (cxGrid - cyGrid) * (tileW * 0.5),
    by: originY + minV * (tileH * 0.5) + (gridH + downPx - upPx) * 0.5,
  };
}

function lfxProjectCell(ref, cfg = {}, boardW = 8, boardH = 6, explicitHost = null) {
  const snap = cfg && typeof cfg === 'object' ? cfg : {};
  const bw = Math.max(1, Number(snap.cols ?? boardW) || 1);
  const bh = Math.max(1, Number(snap.rows ?? boardH) || 1);
  const c = lfxParseCoord(ref, bw, snap.zMap || null);
  if (!c) return null;

  // Primary SSOT path: delegate directly to frozen host projector when available.
  const hostProj = lfxResolveHostProjector(snap, explicitHost);
  if (hostProj) {
    const p = hostProj.gridToScreen(c.x, c.y, c.z, snap);
    if (!p || !Number.isFinite(p.cx) || !Number.isFinite(p.cy)) return null;
    const diamond = typeof hostProj.getTileDiamond === 'function'
      ? hostProj.getTileDiamond(snap, c.x, c.y, c.z, 0)
      : lfxBuildDiamond(p.cx, p.cy, p.w, p.h);
    return {
      idx: c.y * bw + c.x,
      x: c.x,
      y: c.y,
      z: p.z,
      cx: p.cx,
      cy: p.cy,
      w: p.w,
      h: p.h,
      sx: p.sx,
      sy: p.topY,
      topY: p.topY,
      baseY: p.baseY,
      elevPx: p.elevPx,
      left: p.sx,
      top: p.topY,
      right: p.sx + p.w,
      bottom: p.topY + p.h,
      boardW: bw,
      boardH: bh,
      diamond,
    };
  }

  // Standalone iso_2to1 fallback strictly equivalent to projector_25d.gridToScreen.
  const tileW = Number(snap.tileW);
  const tileH = Number(snap.tileH);
  if (!Number.isFinite(tileW) || tileW <= 0 || !Number.isFinite(tileH) || tileH <= 0) {
    return null;
  }
  const zoomRaw = Number(snap.zoom);
  const zoom = Number.isFinite(zoomRaw) && zoomRaw > 0 ? zoomRaw : 1;
  const originX = Number.isFinite(Number(snap.originX)) ? Number(snap.originX) : 0;
  const originY = Number.isFinite(Number(snap.originY)) ? Number(snap.originY) : 0;
  const panX = Number.isFinite(snap.panX) ? snap.panX : (Number(snap.camX ?? snap.x) || 0);
  const panY = Number.isFinite(snap.panY) ? snap.panY : (Number(snap.camY ?? snap.y) || 0);
  const elevBase = Number.isFinite(Number(snap.elevH))
    ? Number(snap.elevH)
    : (Number.isFinite(Number(snap.elevPx)) ? Number(snap.elevPx) / zoom : 0);
  const minZ = Math.min(0, Number.isFinite(Number(snap.minZ)) ? Number(snap.minZ) : 0);
  const maxZ = Math.max(0, Number.isFinite(Number(snap.maxZ)) ? Number(snap.maxZ) : 0);
  const zClamped = Math.max(LFX_GROUND_Z_MIN, Math.min(LFX_GROUND_Z_MAX, Math.trunc(c.z)));
  const hasPivot = snap.pivot && Number.isFinite(snap.pivot.bx) && Number.isFinite(snap.pivot.by);
  const pivot = hasPivot
    ? snap.pivot
    : lfxComputeIsoPivot(bw, bh, tileW, tileH, elevBase, minZ, maxZ, originX, originY, snap.activeBounds);
  const halfTW = tileW * 0.5;
  const halfTH = tileH * 0.5;
  const rawTopX = originX + (c.x - c.y) * halfTW;
  const rawTopY = originY + (c.x + c.y) * halfTH;
  const w = tileW * zoom;
  const h = tileH * zoom;
  const eh = elevBase * zoom;
  const cx = pivot.bx + (rawTopX - pivot.bx) * zoom + panX;
  const baseY = pivot.by + (rawTopY - pivot.by) * zoom + panY;
  const topY = baseY - zClamped * eh;
  const sx = cx - w * 0.5;
  const cy = topY + h * 0.5;
  return {
    idx: c.y * bw + c.x,
    x: c.x,
    y: c.y,
    z: zClamped,
    cx,
    cy,
    w,
    h,
    sx,
    sy: topY,
    topY,
    baseY,
    elevPx: eh,
    left: sx,
    top: topY,
    right: sx + w,
    bottom: topY + h,
    boardW: bw,
    boardH: bh,
    diamond: lfxBuildDiamond(cx, cy, w, h),
  };
}

function lfxNormalizeOptsCells(opts, boardW = 8, boardH = 6, zMap = null) {
  const o = opts && typeof opts === 'object' ? { ...opts } : {};
  const bw = Math.max(1, Number(boardW) || 1);
  const bh = Math.max(1, Number(boardH) || 1);
  const toIdxNum = (v) => {
    const c = lfxParseCoord(v, bw, zMap);
    return c ? (c.y * bw + c.x) : null;
  };
  let f = toIdxNum(o.fromIdx ?? o.attackerIdx ?? o.fromCell ?? o.fromCellId ?? o.fromCoord ?? o.from);
  let t = toIdxNum(o.toIdx ?? o.targetIdx ?? o.toCell ?? o.toCellId ?? o.targetCellId ?? o.cellIdx ?? o.cellId ?? o.toCoord ?? o.pos);
  if (f != null && t == null) {
    const fx = f % bw;
    const fy = Math.floor(f / bw);
    const tx = fx < bw * 0.5 ? Math.min(bw - 1, fx + 2) : Math.max(0, fx - 2);
    t = fy * bw + tx;
  } else if (t != null && f == null) {
    const tx = t % bw;
    const ty = Math.floor(t / bw);
    const fx = tx >= bw * 0.5 ? Math.max(0, tx - 2) : Math.min(bw - 1, tx + 2);
    f = ty * bw + fx;
  }
  if (f != null) {
    o.fromIdx = f;
    o.attackerIdx = f;
    o.fromCell = f;
  }
  if (t != null) {
    o.toIdx = t;
    o.targetIdx = t;
    o.toCell = t;
    o.cellIdx = t;
  }
  const rawMulti = Array.isArray(o.toCells)
    ? o.toCells
    : (Array.isArray(o.affectedCells) ? o.affectedCells : (Array.isArray(o.cells) ? o.cells : null));
  if (rawMulti && rawMulti.length) {
    const dedup = [];
    const seen = new Set();
    for (let i = 0; i < rawMulti.length; i += 1) {
      const idx = toIdxNum(rawMulti[i]);
      if (idx != null && !seen.has(idx)) {
        seen.add(idx);
        dedup.push(idx);
      }
    }
    if (dedup.length) o.toCells = dedup;
  } else if (t != null) {
    o.toCells = [t];
  }
  if ((!Array.isArray(o.traversedCells) || !o.traversedCells.length) && f != null && t != null) {
    o.traversedCells = lfxTraceLineCells(f, t, bw, bh);
  }
  return o;
}

function lfxHasEventCoord(ev) {
  if (!ev || typeof ev !== 'object') return false;
  if (ev.from != null || ev.fromCellId != null || ev.fromCell != null || ev.fromIdx != null) return true;
  if (ev.pos != null || ev.toCellId != null || ev.targetCellId != null || ev.toCell != null) return true;
  if (ev.cellId != null || ev.toIdx != null || ev.targetIdx != null) return true;
  if (Array.isArray(ev.affectedCells) && ev.affectedCells.length > 0) return true;
  if (Array.isArray(ev.cells) && ev.cells.length > 0) return true;
  if (Array.isArray(ev.targets) && ev.targets.length > 0) return true;
  return false;
}

function lfxPickPrimaryEvent(list) {
  let best = null;
  let bestScore = -1;
  for (let i = 0; i < list.length; i += 1) {
    const ev = list[i];
    if (!ev || typeof ev !== 'object') continue;
    const t = String(ev.type || ev.op || '').toUpperCase();
    if (t === 'MOVE' || t === 'WAIT' || t === 'TURN_START' || t === 'TURN_END') continue;
    if (!lfxHasEventCoord(ev)) continue;
    let score = 0;
    if (ev.fxTag) score += 100;
    if (t === 'SKILL_CAST') score += 60;
    else if (t.includes('REACTION')) score += 50;
    else if (t === 'DAMAGE' || t === 'HEAL' || t === 'SHIELD') score += 30;
    else if (ev.element || ev.phase) score += 20;
    if (score > bestScore) {
      bestScore = score;
      best = ev;
    }
  }
  return best;
}

function lfxCoordKey(ref) {
  if (ref && typeof ref === 'object' && ref.x != null && ref.y != null) {
    return `${Number(ref.x)},${Number(ref.y)}`;
  }
  return String(ref ?? '');
}

function lfxCollectMultiCells(ev, bw, zMap) {
  const rawMulti = Array.isArray(ev.affectedCells)
    ? ev.affectedCells
    : (Array.isArray(ev.cells) ? ev.cells : (Array.isArray(ev.targets) ? ev.targets : null));
  const out = [];
  const seen = new Set();
  if (!rawMulti || !rawMulti.length) return out;
  for (let m = 0; m < rawMulti.length; m += 1) {
    const mc = lfxParseCoord(rawMulti[m], bw, zMap);
    if (!mc) continue;
    const mIdx = mc.y * bw + mc.x;
    if (!seen.has(mIdx)) {
      seen.add(mIdx);
      out.push(mIdx);
    }
  }
  return out;
}

function lfxPlanCommitEvents(detail, boardW, dedupMap, nowMs, boardH = 6, zMap = null) {
  const list = detail && Array.isArray(detail.events) ? detail.events : [];
  if (!list.length) return [];
  const bw = Math.max(1, Number(boardW) || 1);
  const bh = Math.max(1, Number(boardH) || 1);
  const commitTick = detail && detail.tick != null ? detail.tick : (list[0] && list[0].tick != null ? list[0].tick : '');
  const isStaggered = list.some((e) => e && typeof e === 'object' && (e.comboId || Number.isFinite(e.seqIndex) || Number.isFinite(e.stepDelayMs)));
  let picked;
  if (isStaggered) {
    picked = list
      .filter((e) => e && typeof e === 'object' && (e.comboId || Number.isFinite(e.seqIndex) || Number.isFinite(e.stepDelayMs)))
      .slice()
      .sort((a, b) => (Number(a.seqIndex) || 0) - (Number(b.seqIndex) || 0));
  } else {
    const p = lfxPickPrimaryEvent(list);
    picked = p ? [p] : [];
  }
  const out = [];
  for (let i = 0; i < picked.length; i += 1) {
    const ev = picked[i];
    const tag = String(ev.fxTag || ev.reactionId || ev.element || ev.phase || ev.type || '').trim();
    if (!tag) continue;
    const rawFrom = ev.from ?? ev.fromCellId ?? ev.fromCell ?? ev.fromIdx;
    const rawTo = ev.pos ?? ev.toCellId ?? ev.targetCellId ?? ev.toCell ?? ev.cellId ?? ev.toIdx ?? ev.targetIdx;
    const fcRaw = lfxParseCoord(rawFrom, bw, zMap);
    const tcRaw = lfxParseCoord(rawTo, bw, zMap);
    const toCells = lfxCollectMultiCells(ev, bw, zMap);
    const tc = tcRaw || (toCells.length ? lfxParseCoord(toCells[0], bw, zMap) : null) || fcRaw;
    const fc = fcRaw || tc;
    // Never silently fall back to (0, 0) when an event carries no valid coordinates.
    if (!fc || !tc) continue;
    const key = `${ev.comboId || commitTick}|${ev.seqIndex ?? 0}|${ev.op || ev.type || ''}|${tag}|${lfxCoordKey(rawFrom)}|${lfxCoordKey(rawTo)}`;
    if (dedupMap) {
      const prevTs = dedupMap.get(key);
      if (prevTs != null && (nowMs - prevTs) <= LFX_DEDUP_WIN_MS) continue;
      dedupMap.set(key, nowMs);
      if (dedupMap.size > LFX_DEDUP_CAP) dedupMap.delete(dedupMap.keys().next().value);
    }
    const fromIdx = fc.y * bw + fc.x;
    const toIdx = tc.y * bw + tc.x;
    if (!toCells.length) toCells.push(toIdx);
    const traversedCells = Array.isArray(ev.traversedCells) && ev.traversedCells.length
      ? ev.traversedCells.slice()
      : lfxTraceLineCells(fromIdx, toIdx, bw, bh);
    const delayMs = Math.max(0, Math.min(2400, Number(ev.stepDelayMs) || 0));
    out.push({
      fxTag: tag,
      phase: ev.phase || ev.element,
      element: ev.element || ev.phase,
      tier: ev.tier,
      kind: ev.kind || '',
      skillName: ev.skillName || ev.name || '',
      skillId: ev.skillId || '',
      aoeRadius: Number(ev.aoeRadius) || 0,
      aoeShape: String(ev.aoeShape || ''),
      healAmount: Number(ev.healAmount) || 0,
      shieldAmount: Number(ev.shieldAmount) || 0,
      tags: ev.tags || null,
      userBound: Boolean(ev.userBound),
      fromCell: fromIdx,
      toCell: toIdx,
      toCells,
      traversedCells,
      cellIdx: toIdx,
      fromCoord: fc,
      toCoord: tc,
      fromIdx,
      toIdx,
      attackerIdx: fromIdx,
      targetIdx: toIdx,
      unitId: ev.actorId,
      targetUnitId: ev.targetId,
      stepDelayMs: delayMs,
      comboId: ev.comboId || '',
      seqIndex: ev.seqIndex ?? 0,
      hitstopMs: Number(ev.hitstopMs) || 0,
    });
  }
  return out;
}

function lfxEvictOverflow(active, maxCap = 12) {
  while (active.length > maxCap) {
    let victim = -1;
    let lowestTier = Infinity;
    for (let i = 0; i < active.length; i += 1) {
      const t = Number(active[i].opts?.tier) || 0;
      if (t >= 3) continue;
      if (t < lowestTier) {
        lowestTier = t;
        victim = i;
      }
    }
    active.splice(victim >= 0 ? victim : 0, 1);
  }
}

function lfxShiftPendingHitstop(active, nowMs, deltaMs) {
  if (!deltaMs || deltaMs <= 0 || !Array.isArray(active)) return;
  for (let i = 0; i < active.length; i += 1) {
    const item = active[i];
    if (!item || typeof item !== 'object') continue;
    const dur = Number(item.dur) || Number(item.durMs) || 0;
    if (item.startAt > nowMs || (item.startAt + dur) > nowMs) {
      item.startAt += deltaMs;
    }
  }
}

/**
 * lfx_decal_pulse.js — Isometric 2:1 diamond ground tile pulse & decal overlay layer for lfx_player_25d.
 * Prefix: lfx* | 0 shadowBlur | 0 empty catch | Pure ESM & zero DOM.
 */

function lfxResolveDiamondVerts(cell, scale, insetPx) {
  if (!cell || typeof cell !== 'object') return null;
  const w = Number(cell.w) || 0;
  const h = Number(cell.h) || (w * 0.5);
  if (w <= 0 || h <= 0) return null;
  const s = Math.max(0.1, Number(scale) || 1);
  const inset = Math.max(0, Number(insetPx) || 0);
  if (Array.isArray(cell.diamond) && cell.diamond.length === 4 && s === 1 && inset === 0) {
    return cell.diamond;
  }
  const ratio = h / Math.max(1, w);
  const hw = Math.max(2, w * 0.5 * s - inset);
  const hh = Math.max(1, h * 0.5 * s - inset * ratio);
  return [
    { x: cell.cx, y: cell.cy - hh },
    { x: cell.cx + hw, y: cell.cy },
    { x: cell.cx, y: cell.cy + hh },
    { x: cell.cx - hw, y: cell.cy },
  ];
}

function lfxTraceDiamondPath(gctx, verts) {
  gctx.beginPath();
  gctx.moveTo(verts[0].x, verts[0].y);
  gctx.lineTo(verts[1].x, verts[1].y);
  gctx.lineTo(verts[2].x, verts[2].y);
  gctx.lineTo(verts[3].x, verts[3].y);
  gctx.closePath();
}

function lfxCreateDecalPulseLayer() {
  const pulses = [];
  const decals = [];

  function pushPulse(idx, color, ms, nowMs) {
    pulses.push({
      idx,
      color: String(color || '#C8A25A'),
      expireAt: nowMs + Math.min(800, Number(ms) || 220),
    });
    if (pulses.length > 24) pulses.shift();
  }

  function pushDecal(idx, kind, alpha, color, nowMs) {
    decals.push({
      idx,
      kind: String(kind || 'mark'),
      alpha: Math.min(1, Math.max(0, Number(alpha) || 0.7)),
      color: String(color || '#4A3A1E'),
      expireAt: nowMs + 1800,
    });
    if (decals.length > 16) decals.shift();
  }

  function prune(tNow) {
    for (let i = pulses.length - 1; i >= 0; i -= 1) {
      if (pulses[i].expireAt <= tNow) pulses.splice(i, 1);
    }
    for (let i = decals.length - 1; i >= 0; i -= 1) {
      if (decals[i].expireAt <= tNow) decals.splice(i, 1);
    }
  }

  function draw(gctx, tNow, projectFn) {
    if (!gctx || typeof projectFn !== 'function') return;
    for (let i = 0; i < decals.length; i += 1) {
      const d = decals[i];
      const cell = projectFn(d.idx);
      const verts = lfxResolveDiamondVerts(cell, 0.72, 0);
      if (!verts) continue;
      const rem = Math.max(0, Math.min(1, (d.expireAt - tNow) / 1800));
      gctx.save();
      gctx.globalAlpha = d.alpha * rem * 0.72;
      gctx.fillStyle = d.color;
      lfxTraceDiamondPath(gctx, verts);
      gctx.fill();
      if (d.kind === 'crack' || d.kind === 'scorch') {
        gctx.strokeStyle = '#0F172A';
        gctx.lineWidth = 1.2;
        gctx.beginPath();
        gctx.moveTo(cell.cx - cell.w * 0.22, cell.cy - cell.h * 0.12);
        gctx.lineTo(cell.cx + cell.w * 0.18, cell.cy + cell.h * 0.14);
        gctx.moveTo(cell.cx + cell.w * 0.16, cell.cy - cell.h * 0.14);
        gctx.lineTo(cell.cx - cell.w * 0.14, cell.cy + cell.h * 0.16);
        gctx.stroke();
      }
      gctx.restore();
    }
    for (let i = 0; i < pulses.length; i += 1) {
      const p = pulses[i];
      const cell = projectFn(p.idx);
      const verts = lfxResolveDiamondVerts(cell, 1, 2);
      if (!verts) continue;
      const rem = Math.max(0, Math.min(1, (p.expireAt - tNow) / 300));
      gctx.save();
      gctx.globalAlpha = 0.22 + 0.58 * rem;
      gctx.strokeStyle = p.color;
      gctx.lineWidth = 2.2;
      lfxTraceDiamondPath(gctx, verts);
      gctx.stroke();
      gctx.restore();
    }
  }

  function clear() {
    pulses.length = 0;
    decals.length = 0;
  }

  function hasActive() {
    return pulses.length > 0 || decals.length > 0;
  }

  return { pushPulse, pushDecal, prune, draw, clear, hasActive };
}

/**
 * lfx_player_25d.js — Independent top-layer transparent canvas overlay for 1D VFX recipes on 2.5D boards.
 * Prefix: lfx* | 0 shadowBlur | 0 empty catch | Single RAF + 2.5s circuit breaker + 0fps idle stop.
 */



const LFX_MAX_MS = 2500;
const LFX_GLOW_LRU_CAP = 24;
const LFX_STAMP_LRU_CAP = 16;
const LFX_ULT_RE = new RegExp('ult|gundam|nova|verdict|time_stop|starfall|collapse|dragon_coil|absolute_zero|judgment|chorus|'
  + 'bloom|gungnir|clock_knives|amanojaku|devour|coffin|transcend|sword_of_light|gate_of_blades|excalibur|star_rail|danmaku|trans_am', 'i');
const LFX_LIGHT_THEMES = new Set(['qianxia', 'huangjin', 'suishi', 'corridor']);

function lfxBresenham(x0, y0, x1, y1) {
  const out = [];
  let cx = Math.round(x0), cy = Math.round(y0);
  const tx = Math.round(x1), ty = Math.round(y1);
  const dx = Math.abs(tx - cx), dy = Math.abs(ty - cy);
  const sx = cx < tx ? 1 : -1, sy = cy < ty ? 1 : -1;
  let err = dx - dy;
  let guard = 0;
  while (guard < 128) {
    guard += 1;
    out.push({ x: cx, y: cy, id: `${cx},${cy}` });
    if (cx === tx && cy === ty) break;
    const e2 = err * 2;
    if (e2 > -dy) { err -= dy; cx += sx; }
    if (e2 < dx) { err += dx; cy += sy; }
  }
  return out;
}

function lfxZeroCanvas(cv) {
  if (!cv || typeof cv !== 'object') return;
  cv.width = 0;
  cv.height = 0;
}

function lfxCreateGlowCache(getDoc) {
  const map = new Map();
  function getStamp(color, r) {
    const rad = Math.max(4, Math.min(128, Math.round(r)));
    const key = `${color}|${rad}`;
    if (map.has(key)) {
      const val = map.get(key);
      map.delete(key);
      map.set(key, val);
      return val;
    }
    const targetDoc = typeof getDoc === 'function' ? getDoc() : getDoc;
    if (!targetDoc || typeof targetDoc.createElement !== 'function') return null;
    const cv = targetDoc.createElement('canvas');
    cv.width = rad * 2;
    cv.height = rad * 2;
    const gctx = cv.getContext && cv.getContext('2d');
    if (gctx && typeof gctx.createRadialGradient === 'function') {
      const gr = gctx.createRadialGradient(rad, rad, 1, rad, rad, rad);
      gr.addColorStop(0, color);
      gr.addColorStop(1, 'rgba(0,0,0,0)');
      gctx.fillStyle = gr;
      gctx.fillRect(0, 0, rad * 2, rad * 2);
    }
    map.set(key, cv);
    if (map.size > LFX_GLOW_LRU_CAP) {
      const oldestKey = map.keys().next().value;
      lfxZeroCanvas(map.get(oldestKey));
      map.delete(oldestKey);
    }
    return cv;
  }
  function clear() {
    for (const cv of map.values()) lfxZeroCanvas(cv);
    map.clear();
  }
  return { getStamp, size: () => map.size, clear };
}

function createLfxPlayer25d(options = {}) {
  const host = lfxResolveHost(options.host);
  const doc = options.document || (host && host.document) || null;
  const shim = options.shim || createLfxShimApi({ host });
  let canvas = null;
  let ctx = null;
  let overlayHost = null;
  let viewDoc = doc;
  let viewWin = host;
  let rendererRef = null;
  let resizeObs = null;
  let observedEl = null;
  let width = 800;
  let height = 500;
  let boardW = 8;
  let boardH = 6;
  let isLightTheme = false;
  let camRev = 0;
  let projCfg = {
    originX: 0,
    originY: 0,
    panX: 0,
    panY: 0,
    zoom: 1,
    tileW: 0,
    tileH: 0,
    elevH: 0,
    minZ: 0,
    maxZ: 0,
    zMap: null,
    dpr: 0,
    camRev: 0,
    activeBounds: null,
    pivot: null,
    shakeOffset: null,
  };
  let zArrBuf = null;
  let active = [];
  let rafId = 0;
  let unsubs = [];
  let visFn = null;
  let visDocs = [];
  let destroyed = false;
  let hitstopUntil = 0;
  function lfxReadVfxEnabled() {
    try {
      const ls = (host && host.localStorage) || (viewWin && viewWin.localStorage);
      if (ls && typeof ls.getItem === 'function') return ls.getItem('nj25d_vfx_enabled') !== '0';
    } catch (err) {
      void err;
    }
    return true;
  }
  let vfxEnabled = lfxReadVfxEnabled();
  const decalPulse = lfxCreateDecalPulseLayer();
  const glowCache = lfxCreateGlowCache(() => viewDoc || doc);
  const stampCache = new Map();
  const raf = () => (viewWin && typeof viewWin.requestAnimationFrame === 'function'
    ? viewWin.requestAnimationFrame.bind(viewWin)
    : (fn) => setTimeout(() => fn(Date.now()), 16));
  const caf = () => (viewWin && typeof viewWin.cancelAnimationFrame === 'function'
    ? viewWin.cancelAnimationFrame.bind(viewWin)
    : (id) => clearTimeout(id));
  const now = () => Date.now();
  const getSpd = () => (shim && typeof shim.getSpeedScale === 'function' ? shim.getSpeedScale() : 1);

  let curDpr = 1;
  function lfxBumpCamRev(nextRev) {
    const n = Number(nextRev);
    camRev = Number.isFinite(n) && n > camRev ? n : camRev + 1;
    projCfg.camRev = camRev;
  }

  function lfxResolveDpr() {
    const snapDpr = Number(projCfg && projCfg.dpr);
    if (Number.isFinite(snapDpr) && snapDpr > 0) return snapDpr;
    const rawDpr = (viewWin && Number(viewWin.devicePixelRatio)) || (host && Number(host.devicePixelRatio)) || 1;
    return shim.getQuality() === 'eco' ? 1.0 : Math.min(2, Math.max(1, rawDpr));
  }

  function lfxApplyDpr() {
    if (!canvas) return;
    curDpr = lfxResolveDpr();
    const pw = Math.max(1, Math.round(width * curDpr));
    const ph = Math.max(1, Math.round(height * curDpr));
    // Idempotent guard: reassigning identical canvas.width/height implicitly clears the backing store.
    if (canvas.width !== pw || canvas.height !== ph) {
      canvas.width = pw;
      canvas.height = ph;
    }
    if (ctx && typeof ctx.setTransform === 'function') {
      ctx.setTransform(curDpr, 0, 0, curDpr, 0, 0);
    }
  }

  function lfxReadShakeOffset() {
    const src = projCfg && projCfg.shakeOffset;
    if (src && typeof src === 'object') {
      const sx = Number(src.x) || 0;
      const sy = Number(src.y) || 0;
      if (sx !== 0 || sy !== 0) return { x: sx, y: sy };
    }
    return {
      x: Number(projCfg && projCfg.shakeX) || 0,
      y: Number(projCfg && projCfg.shakeY) || 0,
    };
  }

  function lfxApplyBoardGeo(geo) {
    if (!geo || typeof geo !== 'object') return;
    if (geo.cols || geo.boardW) boardW = Math.max(1, Number(geo.cols || geo.boardW));
    if (geo.rows || geo.boardH) boardH = Math.max(1, Number(geo.rows || geo.boardH));
    if (geo.zArr && typeof geo.zArr.length === 'number') projCfg.zMap = geo.zArr;
    else if (geo.zMap && typeof geo.zMap.length === 'number') projCfg.zMap = geo.zMap;
    if (Number.isFinite(geo.minZ)) projCfg.minZ = geo.minZ;
    if (Number.isFinite(geo.maxZ)) projCfg.maxZ = geo.maxZ;
    if (Number.isFinite(geo.elevH)) projCfg.elevH = geo.elevH;
    lfxBumpCamRev(geo.camRev);
  }

  function lfxApplyCamSnapshot(snap) {
    if (!snap || typeof snap !== 'object') return;
    const prevZ = projCfg.zMap;
    const prevMin = projCfg.minZ;
    const prevMax = projCfg.maxZ;
    projCfg = { ...projCfg, ...snap };
    if (snap.zArr && typeof snap.zArr.length === 'number') projCfg.zMap = snap.zArr;
    else if (!snap.zMap && prevZ) projCfg.zMap = prevZ;
    if (!Number.isFinite(snap.minZ) && Number.isFinite(prevMin)) projCfg.minZ = prevMin;
    if (!Number.isFinite(snap.maxZ) && Number.isFinite(prevMax)) projCfg.maxZ = prevMax;
    if (snap.cols || snap.boardW) boardW = Math.max(1, Number(snap.cols || snap.boardW));
    if (snap.rows || snap.boardH) boardH = Math.max(1, Number(snap.rows || snap.boardH));
    if (Number.isFinite(Number(snap.viewW)) && Number(snap.viewW) > 10) width = Number(snap.viewW);
    if (Number.isFinite(Number(snap.viewH)) && Number(snap.viewH) > 10) height = Number(snap.viewH);
    lfxBumpCamRev(snap.camRev);
  }

  function lfxProbeExistingStage() {
    if (!host || typeof host !== 'object') return null;
    const lc = host.__nj25dLastCam;
    if (lc && typeof lc === 'object') lfxApplyCamSnapshot(lc);
    if (host.__nj25dLastBoardGeo) lfxApplyBoardGeo(host.__nj25dLastBoardGeo);
    const ls = host.__nj25dLastStage;
    if (ls && typeof ls === 'object') {
      if (ls.w) width = Number(ls.w);
      if (ls.h) height = Number(ls.h);
      if (ls.boardW) boardW = Math.max(1, Number(ls.boardW));
      if (ls.boardH) boardH = Math.max(1, Number(ls.boardH));
      if (ls.elevH) projCfg = { ...projCfg, elevH: Number(ls.elevH) };
      return ls.stageEl || ls.container || ls.overlayEl || null;
    }
    return null;
  }

  function lfxBindVisDoc(d) {
    if (!d || typeof d.addEventListener !== 'function' || visDocs.includes(d)) return;
    if (!visFn) visFn = () => { if (visDocs.some((vd) => vd && vd.hidden)) clearAndStop(); };
    d.addEventListener('visibilitychange', visFn);
    visDocs.push(d);
  }

  function lfxDisconnectResizeObserver() {
    if (resizeObs) {
      try { resizeObs.disconnect(); }
      catch (err) { void err; }
    }
    resizeObs = null;
    observedEl = null;
  }

  function lfxBindResizeObserver(parent) {
    if (!parent || observedEl === parent) return;
    lfxDisconnectResizeObserver();
    const RoCtor = (viewWin && viewWin.ResizeObserver)
      || (host && host.ResizeObserver)
      || (typeof ResizeObserver === 'function' ? ResizeObserver : null);
    if (!RoCtor) return;
    try {
      resizeObs = new RoCtor((entries) => {
        if (destroyed || !canvas) return;
        let nextW = 0;
        let nextH = 0;
        if (Array.isArray(entries) && entries.length && entries[0] && entries[0].contentRect) {
          nextW = entries[0].contentRect.width;
          nextH = entries[0].contentRect.height;
        } else if (typeof parent.getBoundingClientRect === 'function') {
          const r = parent.getBoundingClientRect();
          if (r) {
            nextW = r.width;
            nextH = r.height;
          }
        }
        if (nextW > 10 && nextH > 10 && (Math.abs(nextW - width) > 0.5 || Math.abs(nextH - height) > 0.5)) {
          width = nextW;
          height = nextH;
          lfxBumpCamRev();
          lfxApplyDpr();
        }
      });
      resizeObs.observe(parent);
      observedEl = parent;
    } catch (err) {
      void err;
      resizeObs = null;
      observedEl = null;
    }
  }

  function lfxSyncElevationFromRenderer() {
    if (!rendererRef) return;
    try {
      if (typeof rendererRef.getProjectionSnapshot === 'function') {
        const snap = rendererRef.getProjectionSnapshot();
        if (snap && typeof snap === 'object') {
          lfxApplyCamSnapshot(snap);
          return;
        }
      }
      if (typeof rendererRef.getProjectorConfig !== 'function') return;
      const rc = rendererRef.getProjectorConfig();
      if (!rc || typeof rc !== 'object') return;
      if (rc.zMap) projCfg.zMap = rc.zMap;
      if (Number.isFinite(rc.minZ)) projCfg.minZ = rc.minZ;
      if (Number.isFinite(rc.maxZ)) projCfg.maxZ = rc.maxZ;
      if (Number.isFinite(rc.elevH)) projCfg.elevH = rc.elevH;
      if (Number.isFinite(rc.tileW)) projCfg.tileW = rc.tileW;
      if (Number.isFinite(rc.tileH)) projCfg.tileH = rc.tileH;
      if (Number.isFinite(rc.originX)) projCfg.originX = rc.originX;
      if (Number.isFinite(rc.originY)) projCfg.originY = rc.originY;
      if (Number.isFinite(rc.panX)) projCfg.panX = rc.panX;
      if (Number.isFinite(rc.panY)) projCfg.panY = rc.panY;
      if (Number.isFinite(rc.zoom)) projCfg.zoom = rc.zoom;
      if (rc.activeBounds) projCfg.activeBounds = rc.activeBounds;
      if (rc.cols) boardW = Math.max(1, Number(rc.cols));
      if (rc.rows) boardH = Math.max(1, Number(rc.rows));
    } catch (err) {
      void err;
    }
  }

  function lfxSyncElevationFromCells(cells, cols, rows) {
    if (!Array.isArray(cells) || !cells.length) return;
    const bw = Math.max(1, Number(cols) || boardW);
    const bh = Math.max(1, Number(rows) || boardH);
    const need = bw * bh;
    if (!zArrBuf || zArrBuf.length !== need) zArrBuf = new Int8Array(need);
    else zArrBuf.fill(0);
    let minZ = 0;
    let maxZ = 0;
    let hasValid = false;
    for (let i = 0; i < cells.length; i += 1) {
      const c = cells[i];
      if (!c) continue;
      const cx = Math.trunc(Number(c.x) || 0);
      const cy = Math.trunc(Number(c.y) || 0);
      const cz = Math.max(-2, Math.min(4, Math.trunc(Number(c.z ?? c.elevation ?? 0) || 0)));
      if (!hasValid) {
        minZ = cz;
        maxZ = cz;
        hasValid = true;
      } else {
        if (cz < minZ) minZ = cz;
        if (cz > maxZ) maxZ = cz;
      }
      if (cx >= 0 && cx < bw && cy >= 0 && cy < bh) zArrBuf[cy * bw + cx] = cz;
    }
    projCfg.zMap = zArrBuf;
    projCfg.minZ = minZ;
    projCfg.maxZ = maxZ;
  }

  function lfxEnsureCanvas(mountParent) {
    const baseDoc = doc || (host && host.document) || null;
    const probed = mountParent || lfxProbeExistingStage();
    const parent = probed || overlayHost || (baseDoc && (
      baseDoc.querySelector?.('#nj25d-battle-overlay [data-role="stage"]')
      || baseDoc.querySelector?.('#nj25d-battle-overlay > div')
      || baseDoc.getElementById?.('nj25d-battle-overlay')
      || baseDoc.body
    )) || null;
    if (!parent) return null;
    const pDoc = parent.ownerDocument || baseDoc;
    const pWin = (pDoc && pDoc.defaultView) || host;
    if (!pDoc || typeof pDoc.createElement !== 'function') return null;
    viewDoc = pDoc;
    viewWin = pWin;
    lfxBindVisDoc(pDoc);
    if (!canvas || canvas.ownerDocument !== pDoc) {
      if (canvas) {
        lfxZeroCanvas(canvas);
        if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
      }
      canvas = pDoc.createElement('canvas');
      canvas.setAttribute('data-role', 'lfx-overlay');
      Object.assign(canvas.style, {
        position: 'absolute',
        inset: '0',
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: '3',
      });
      ctx = canvas.getContext ? canvas.getContext('2d') : null;
    }
    if (canvas.parentNode !== parent) parent.appendChild(canvas);
    overlayHost = parent;
    const rect = typeof parent.getBoundingClientRect === 'function' ? parent.getBoundingClientRect() : null;
    if (rect && rect.width > 10 && rect.height > 10) {
      width = rect.width;
      height = rect.height;
    } else if (parent.clientWidth > 10 && parent.clientHeight > 10) {
      width = parent.clientWidth;
      height = parent.clientHeight;
    }
    lfxBindResizeObserver(parent);
    lfxApplyDpr();
    return canvas;
  }

  function lfxClearFrame() {
    if (ctx && typeof ctx.setTransform === 'function') ctx.setTransform(curDpr, 0, 0, curDpr, 0, 0);
    if (ctx && typeof ctx.clearRect === 'function') ctx.clearRect(0, 0, width, height);
  }

  function lfxStopLoop() {
    if (rafId) {
      try { caf()(rafId); }
      catch (err) { void err; }
      rafId = 0;
    }
  }

  function lfxGetCachedCanvas(key, w, h, drawFn) {
    const k = String(key || `${w}x${h}`);
    if (stampCache.has(k)) {
      const hit = stampCache.get(k);
      stampCache.delete(k);
      stampCache.set(k, hit);
      return hit;
    }
    const targetDoc = viewDoc || doc;
    if (!targetDoc || typeof targetDoc.createElement !== 'function') return null;
    const cv = targetDoc.createElement('canvas');
    cv.width = Math.max(4, Math.min(512, Math.round(Number(w) || 64)));
    cv.height = Math.max(4, Math.min(512, Math.round(Number(h) || 64)));
    if (typeof drawFn === 'function') {
      const sctx = cv.getContext ? cv.getContext('2d') : null;
      if (sctx) {
        try { drawFn(sctx, cv.width, cv.height); }
        catch (err) { void err; }
      }
    }
    stampCache.set(k, cv);
    if (stampCache.size > LFX_STAMP_LRU_CAP) {
      const oldestKey = stampCache.keys().next().value;
      lfxZeroCanvas(stampCache.get(oldestKey));
      stampCache.delete(oldestKey);
    }
    return cv;
  }

  function lfxBuildBoardApi(item) {
    const api = {
      get w() { return width; },
      get h() { return height; },
      get W() { return width; },
      get H() { return height; },
      get isCompact() { return width < 640; },
      get isLight() { return isLightTheme; },
      get quality() { return shim.getQuality(); },
      get camRev() { return camRev; },
      getCameraRev: () => camRev,
      get aspect() {
        const tw = Number(projCfg.tileW);
        const th = Number(projCfg.tileH);
        return tw > 0 && th > 0 ? th / tw : 0.5;
      },
      palette: lfxResolvePalette,
      getCachedCanvas: lfxGetCachedCanvas,
      getBoardSize: () => ({ cols: boardW, rows: boardH, boardW, boardH }),
      getCellRect: (ref) => lfxProjectCell(ref, projCfg, boardW, boardH, host),
      getPathCells: (fromRef, toRef) => {
        const zm = projCfg && projCfg.zMap ? projCfg.zMap : null;
        const a = lfxParseCoord(fromRef, boardW, zm);
        const b = lfxParseCoord(toRef, boardW, zm);
        if (!a || !b) return [];
        const pts = lfxBresenham(a.x, a.y, b.x, b.y);
        const out = [];
        for (let i = 0; i < pts.length; i += 1) {
          const cell = lfxProjectCell(pts[i], projCfg, boardW, boardH, host);
          if (cell) out.push(cell);
        }
        return out;
      },
      getAllCells: () => {
        const out = [];
        const zm = projCfg && projCfg.zMap ? projCfg.zMap : null;
        for (let y = 0; y < boardH; y += 1) {
          for (let x = 0; x < boardW; x += 1) {
            const z = lfxLookupZ(x, y, y * boardW + x, zm);
            const cell = lfxProjectCell({ x, y, z }, projCfg, boardW, boardH, host);
            if (cell) out.push(cell);
          }
        }
        return out;
      },
      triggerHitFrame: (fn) => {
        if (item.hitDone || typeof fn !== 'function') return;
        item.hitDone = true;
        try { fn(); } catch (err) { void err; }
      },
      hitstop: (ms) => {
        const d = Math.round(Math.min(180, Math.max(0, Number(ms) || 0)) / getSpd());
        const t = now();
        hitstopUntil = Math.max(hitstopUntil, t + d);
        lfxShiftPendingHitstop(active, t, d);
        const bus = host && host.ChordBus25D;
        if (d > 0 && bus && typeof bus.emit === 'function') bus.emit('nj25d:fx-hitstop', { ms: d, until: hitstopUntil });
      },
      shakeBoard: (amp, ms, dirX, dirY) => {
        if (host?.__nj25dDisableShake || host?.__nj25dReducedMotion) return;
        const bus = host && host.ChordBus25D;
        if (bus && typeof bus.emit === 'function') {
          bus.emit('nj25d:fx-shake', {
            amp: Number(amp) || 0,
            ms: Number(ms) || 0,
            dirX: Number(dirX) || 0,
            dirY: Number(dirY) || 0,
          });
        }
      },
      pulseCell: (idx, color, ms) => { decalPulse.pushPulse(idx, color, ms, now()); },
      nudgeUnit: (id, dx, dy, ms) => {
        const ang = Math.atan2(Number(dy) || 0, Number(dx) || 0);
        const bus = host && host.ChordBus25D;
        if (bus && typeof bus.emit === 'function') bus.emit('nj25d:fx-nudge', {
          id: String(id ?? ''), cellIdx: Number.isFinite(Number(id)) ? Number(id) : undefined,
          dx: Number(dx) || 0, dy: Number(dy) || 0, angle: ang, ms: Number(ms) || 180,
        });
      },
      setTileDecal: (idx, kind, alpha, color) => { decalPulse.pushDecal(idx, kind, alpha, color, now()); },
      drawGlowStamp: (gctx, x, y, r, color, alpha) => {
        if (!gctx) return;
        const stamp = glowCache.getStamp(String(color || '#C8A25A'), r);
        gctx.save();
        gctx.globalAlpha = Math.max(0, Math.min(1, alpha == null ? 0.65 : alpha));
        if (stamp && typeof gctx.drawImage === 'function') gctx.drawImage(stamp, x - r, y - r, r * 2, r * 2);
        else { gctx.fillStyle = String(color || '#C8A25A'); gctx.beginPath(); gctx.arc(x, y, Math.max(2, r * 0.5), 0, Math.PI * 2); gctx.fill(); }
        gctx.restore();
      },
      drawSoftPillar: (gctx, x, y0, y1, halfW, color, alpha) => {
        if (!gctx || typeof gctx.fillRect !== 'function') return;
        const top = Math.min(y0, y1), h = Math.max(2, Math.abs(y1 - y0)), hw = Math.max(2, Number(halfW) || 12);
        const baseA = Math.max(0, Math.min(1, alpha == null ? 0.7 : alpha));
        gctx.save(); gctx.fillStyle = String(color || '#C8A25A');
        gctx.globalAlpha = baseA * 0.28; gctx.fillRect(x - hw, top, hw * 2, h);
        gctx.globalAlpha = baseA * 0.55; gctx.fillRect(x - hw * 0.56, top, hw * 1.12, h);
        gctx.fillStyle = '#FFFDF5'; gctx.globalAlpha = baseA * 0.85; gctx.fillRect(x - hw * 0.22, top, hw * 0.44, h);
        gctx.restore();
      },
      drawTextStamp: (gctx, text, x, y, opts = {}) => {
        if (!gctx || typeof gctx.fillText !== 'function') return;
        gctx.save(); gctx.fillStyle = String(opts.color || '#FFF8E6'); gctx.font = String(opts.font || '700 13px sans-serif');
        gctx.textAlign = 'center'; gctx.fillText(String(text || ''), x, y); gctx.restore();
      },
      playSfx: (id, sfxOpts) => {
        const bus = host && host.ChordBus25D;
        if (bus && typeof bus.emit === 'function') bus.emit('nj25d:sfx-cue', { c: String(id || 'hit'), ...(sfxOpts || {}) });
      },
    };
    return api;
  }

  function lfxTick() {
    rafId = 0;
    if (destroyed) return;
    const tNow = now();
    let keep = false;
    try {
      if (tNow < hitstopUntil && active.length > 0) {
        keep = true;
      } else {
        lfxClearFrame();
        const sh = lfxReadShakeOffset();
        if (ctx && typeof ctx.setTransform === 'function' && (sh.x !== 0 || sh.y !== 0)) {
          ctx.setTransform(curDpr, 0, 0, curDpr, sh.x * curDpr, sh.y * curDpr);
        }
        decalPulse.prune(tNow);
        decalPulse.draw(ctx, tNow, (idx) => lfxProjectCell(idx, projCfg, boardW, boardH, host));
        for (let i = active.length - 1; i >= 0; i -= 1) {
          const item = active[i];
          if (item.startAt == null) item.startAt = tNow + (item.delayMs || 0);
          const elapsed = tNow - item.startAt;
          if (elapsed < 0) { keep = true; continue; }
          if (elapsed >= LFX_MAX_MS || elapsed >= item.durMs) { active.splice(i, 1); continue; }
          const normT = Math.max(0, Math.min(1, elapsed / item.durMs));
          if (ctx) {
            try {
              if (typeof ctx.save === 'function') ctx.save();
              item.fn(ctx, item.api || (item.api = lfxBuildBoardApi(item)), normT, item.opts);
            } catch (err) {
              active.splice(i, 1);
              void err;
              continue;
            } finally {
              if (typeof ctx.restore === 'function') ctx.restore();
            }
          }
          keep = true;
        }
      }
      keep = keep || active.length > 0 || decalPulse.hasActive();
    } finally {
      if (keep && !destroyed) rafId = raf()(lfxTick);
      else lfxClearFrame();
    }
  }

  function lfxInferDurMs(payload) {
    const explicit = Number(payload.opts?.durMs || payload.juice?.durMs || payload.fn?.defaultDuration || 0);
    if (explicit >= 120) return Math.min(LFX_MAX_MS, explicit);
    const tierRaw = payload.opts?.tier;
    const tierNum = Number(tierRaw) || 0;
    const hitstop = Number(payload.juice?.hitstopMs) || 0;
    const kindStr = String(payload.opts?.kind || '').toLowerCase();
    if (tierNum >= 3 || String(tierRaw || '').toLowerCase() === 'ult' || kindStr === 'ultimate' || hitstop >= 60
      || LFX_ULT_RE.test(String(payload.id || '')) || LFX_ULT_RE.test(String(payload.opts?.fxTag || ''))) return 1550;
    if (tierNum === 2 || String(tierRaw || '').toLowerCase() === 'skill' || hitstop >= 35) return 950;
    return 650;
  }

  function enqueue(payload) {
    if (destroyed || !payload || typeof payload.fn !== 'function') return { ok: false };
    if (!vfxEnabled) return { ok: true, skipped: 'vfx_disabled' };
    lfxEnsureCanvas();
    const sp = getSpd();
    const normOpts = lfxNormalizeOptsCells(payload.opts, boardW, boardH, projCfg && projCfg.zMap ? projCfg.zMap : null);
    const rawDur = Math.max(120, Math.min(LFX_MAX_MS, lfxInferDurMs({ ...payload, opts: normOpts })));
    const durMs = Math.max(120, Math.round(rawDur / sp));
    const delayMs = Math.round(Math.max(0, Math.min(2400, Number(normOpts.stepDelayMs) || 0)) / sp);
    const entry = { id: payload.id, fn: payload.fn, juice: payload.juice, opts: normOpts, startAt: null, delayMs, durMs, hitDone: false, api: null };
    entry.api = lfxBuildBoardApi(entry);
    active.push(entry);
    lfxEvictOverflow(active, 12);
    if (host && typeof host === 'object') {
      host.__lfxLastPlay = { ok: true, id: payload.id, durMs, fromIdx: normOpts.fromIdx, toIdx: normOpts.toIdx, stepDelayMs: delayMs, speed: sp, ts: now() };
    }
    if (!rafId) rafId = raf()(lfxTick);
    return { ok: true, id: payload.id, queued: true, durMs, activeCount: active.length };
  }

  function clearAndStop() {
    active.length = 0;
    decalPulse.clear();
    lfxStopLoop();
    lfxClearFrame();
  }

  shim.setPlayerHook(enqueue);
  shim.setQualityHook(() => lfxApplyDpr());

  const dedupMap = new Map();

  function bindBus() {
    const bus = lfxEnsureBusStub(host);
    const hasBus = Boolean(bus && typeof bus.on === 'function');
    const sub = (ev, fn) => {
      if (hasBus) { unsubs.push(bus.on(ev, fn)); return; }
      if (host && typeof host.addEventListener === 'function') {
        const wfn = (e) => fn(e && e.detail);
        host.addEventListener(ev, wfn);
        unsubs.push(() => host.removeEventListener(ev, wfn));
      }
    };
    sub('nj25d:stage-mounted', (p) => {
      if (p && p.w) width = Number(p.w);
      if (p && p.h) height = Number(p.h);
      if (p && p.boardW) boardW = Math.max(1, Number(p.boardW));
      if (p && p.boardH) boardH = Math.max(1, Number(p.boardH));
      if (p && p.elevH) projCfg = { ...projCfg, elevH: Number(p.elevH) };
      lfxBumpCamRev(p && p.camRev);
      lfxEnsureCanvas(p && (p.stageEl || p.container || p.overlayEl));
    });
    sub('nj25d:theme-set', (p) => {
      const tid = typeof p === 'string' ? p : String(p && (p.themeId || p.id) || '');
      if (tid) isLightTheme = LFX_LIGHT_THEMES.has(tid.toLowerCase());
    });
    sub('nj25d:renderer-ready', (p) => {
      if (p && p.renderer) {
        rendererRef = p.renderer;
        lfxSyncElevationFromRenderer();
        lfxApplyDpr();
      }
    });
    sub('nj25d:scene-updated', (p) => {
      if (p && Array.isArray(p.cells) && p.cells.length) {
        lfxSyncElevationFromCells(p.cells, p.cols || p.boardW || boardW, p.rows || p.boardH || boardH);
      } else {
        lfxSyncElevationFromRenderer();
      }
    });
    sub('nj25d:quality-changed', (p) => {
      const q = typeof p === 'string' ? p : String(p && p.quality || '');
      if (q === 'eco' || q === 'balanced' || q === 'medium' || q === 'full' || q === 'ultra') {
        if (typeof shim.setQuality === 'function') {
          shim.setQuality(q === 'eco' ? 'eco' : (q === 'balanced' || q === 'medium' ? 'medium' : 'ultra'));
        }
      }
    });
    sub('nj25d:board-geo-updated', (g) => {
      lfxApplyBoardGeo(g);
    });
    sub('nj25d:camera-changed', (c) => {
      if (c && typeof c === 'object') {
        lfxApplyCamSnapshot(c);
        if (!projCfg.zMap && host && host.__nj25dLastBoardGeo) lfxApplyBoardGeo(host.__nj25dLastBoardGeo);
        if (!Number.isFinite(Number(c.tileW)) || Number(c.tileW) <= 0) lfxSyncElevationFromRenderer();
        lfxApplyDpr();
      }
    });
    sub('nj25d:events-committed', (p) => {
      if (!vfxEnabled) return;
      const planned = lfxPlanCommitEvents(p, boardW, dedupMap, now(), boardH, projCfg && projCfg.zMap ? projCfg.zMap : null);
      for (let i = 0; i < planned.length; i += 1) shim.play(planned[i]);
    });
    sub('nj25d:vfx-toggle', (p) => {
      vfxEnabled = Boolean(p && typeof p === 'object' ? p.enabled !== false : p !== false);
      if (!vfxEnabled) clearAndStop();
    });
    sub('nj25d:speed-changed', (p) => {
      const nextSpeed = p && typeof p === 'object' ? (p.speed ?? p.scale) : p;
      if (nextSpeed != null && shim.setSpeedScale) shim.setSpeedScale(nextSpeed);
    });
    sub('nj25d:battle-close', () => {
      clearAndStop();
      if (overlayHost && !overlayHost.isConnected) overlayHost = null;
    });
    lfxBindVisDoc(doc);
    if (host && host.__nj25dLastBoardGeo) lfxApplyBoardGeo(host.__nj25dLastBoardGeo);
    if (host && host.__nj25dLastStage) lfxEnsureCanvas();
  }

  bindBus();

  return {
    shim,
    enqueue,
    clearAndStop,
    setSpeedScale: (s) => (shim.setSpeedScale ? shim.setSpeedScale(s) : 1),
    getSpeedScale: () => getSpd(),
    getCamRev: () => camRev,
    getCellRect: (ref) => lfxProjectCell(ref, projCfg, boardW, boardH, host),
    setCamera: (cfg) => {
      if (cfg && typeof cfg === 'object') {
        lfxApplyCamSnapshot(cfg);
        lfxApplyDpr();
      }
    },
    setBoardSize: (w, h) => {
      boardW = Math.max(1, Number(w) || 1);
      boardH = Math.max(1, Number(h) || 1);
      lfxBumpCamRev();
    },
    getStats: () => ({
      active: active.length,
      running: Boolean(rafId),
      vfxEnabled,
      glowCache: glowCache.size(),
      quality: shim.getQuality(),
      speed: getSpd(),
      camRev,
      dpr: curDpr,
    }),
    destroy() {
      destroyed = true;
      clearAndStop();
      lfxDisconnectResizeObserver();
      glowCache.clear();
      for (const cv of stampCache.values()) lfxZeroCanvas(cv);
      stampCache.clear();
      unsubs.forEach((u) => {
        try { u(); }
        catch (err) { void err; }
      });
      unsubs = [];
      if (visFn) {
        for (let i = 0; i < visDocs.length; i += 1) {
          try { visDocs[i].removeEventListener('visibilitychange', visFn); }
          catch (err) { void err; }
        }
      }
      visDocs = [];
      rendererRef = null;
      zArrBuf = null;
      if (canvas) {
        canvas.width = 0;
        canvas.height = 0;
        if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
      }
      canvas = null;
      ctx = null;
      overlayHost = null;
    },
  };
}

  const lfxHost = lfxResolveHost();
  const lfxShim = createLfxShimApi({ host: lfxHost });
  let lfxPlayer = null;
  const lfxBoot = () => {
    if (!lfxPlayer) lfxPlayer = createLfxPlayer25d({ host: lfxHost, shim: lfxShim });
    lfxShim.flushPending(lfxHost);
    return lfxPlayer;
  };
  const bus = lfxEnsureBusStub(lfxHost);
  if (bus && typeof bus.registerPlugin === 'function') {
    bus.registerPlugin({ id: 'legacy-fx-shim-25d', version: '1.0', priority: 19, provides: ['ChordBoardFx', 'legacyFxShim'] }, () => {
      const player = lfxBoot();
      return {
        shim: lfxShim,
        player,
        getPlayer: () => lfxBoot(),
        dispose() { if (lfxPlayer) { lfxPlayer.destroy(); lfxPlayer = null; } },
      };
    });
  } else {
    lfxBoot();
  }
})();
