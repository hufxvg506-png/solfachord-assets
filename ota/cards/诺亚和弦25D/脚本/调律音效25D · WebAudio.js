/*
 * 《诺亚和弦 2.5D》独立音效脚本：调律音效25D · WebAudio
 * 生成自：模块/调律音效25D/tools/build_sfx_25d.mjs（零战斗耦合 / 零外部依赖）
 */
(function () {
'use strict';

/* === sfx_engine.js === */
/**
 * sfx_engine.js — Standalone WebAudio synthesis engine (<=8 voices, priority preemption).
 * Zero combat coupling | Reuses P.__chordSharedAudioCtx | First-gesture safe unlock | Open recipes.
 */
const SFX_MAX_VOICES = 8;
const SFX_THROTTLE_MS = 45;
const SFX_MUTED_KEY = 'nj25d_sfx_muted';
const SFX_VOL_KEY = 'nj25d_sfx_vol';
const SFX_LEGACY_MUTED_KEY = 'nj_battle_muted';
const SFX_LEGACY_VOL_KEY = 'nj_battle_vol';

const sfxClamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
const sfxNowMs = () => Date.now();
const sfxNormalizeVol = (raw, fallback = 0.85) => {
  if (raw === null || raw === undefined || raw === '') return fallback;
  const num = Number(raw);
  if (!Number.isFinite(num)) return fallback;
  return sfxClamp(num > 1 ? num / 100 : num, 0, 1);
};

function sfxGetHostWin() {
  try { if (typeof window !== 'undefined' && window.top && window.top.document) return window.top; } catch (err) { void err; }
  try { if (typeof window !== 'undefined' && window.parent && window.parent.document) return window.parent; } catch (err) { void err; }
  return typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : null);
}
function sfxSafeStorageGet(hostWin, key) {
  try {
    const ls = hostWin && hostWin.localStorage;
    return ls && typeof ls.getItem === 'function' ? ls.getItem(key) : null;
  } catch (err) { void err; return null; }
}
function sfxSafeStorageSet(hostWin, key, val) {
  try {
    const ls = hostWin && hostWin.localStorage;
    if (ls && typeof ls.setItem === 'function') ls.setItem(key, String(val));
  } catch (err) { void err; }
}
function sfxReadInitialMuted(hostWin) {
  const cur = sfxSafeStorageGet(hostWin, SFX_MUTED_KEY);
  if (cur !== null) return cur === '1' || cur === 'true';
  const old = sfxSafeStorageGet(hostWin, SFX_LEGACY_MUTED_KEY);
  return old === '1' || old === 'true';
}
function sfxReadInitialVol(hostWin) {
  const raw = sfxSafeStorageGet(hostWin, SFX_VOL_KEY);
  const old = raw === null ? sfxSafeStorageGet(hostWin, SFX_LEGACY_VOL_KEY) : raw;
  return sfxNormalizeVol(old, 0.85);
}
function createSfxEngine(options = {}) {
  const hostWin = options.hostWindow || sfxGetHostWin();
  const onError = typeof options.onError === 'function' ? options.onError : null;
  const recipes = new Map();
  const cooldownMap = new Map();
  const activeVoices = [];
  let sharedCtx = null;
  let busNode = null;
  let masterGain = null;
  let noiseBuffer = null;
  let unlocked = false;
  let gestureBound = false;
  let muted = sfxReadInitialMuted(hostWin);
  let volume = sfxReadInitialVol(hostWin);
  let loggedErrCount = 0;

  function sfxReportErr(tag, err) {
    if (loggedErrCount >= 12) return;
    loggedErrCount += 1;
    const msg = `${tag}:${err && err.message ? err.message : err}`;
    if (onError) onError(msg);
  }

  function sfxAdoptSharedCtx() {
    if (sharedCtx) return sharedCtx;
    try {
      const existing = hostWin && hostWin.__chordSharedAudioCtx;
      if (existing && typeof existing.createGain === 'function') {
        sharedCtx = existing;
      }
    } catch (err) {
      sfxReportErr('adopt_ctx', err);
    }
    return sharedCtx;
  }

  function sfxEnsureBus(ac) {
    if (busNode && masterGain) return masterGain;
    try {
      const comp = typeof ac.createDynamicsCompressor === 'function' ? ac.createDynamicsCompressor() : null;
      const gain = typeof ac.createGain === 'function' ? ac.createGain() : null;
      if (!gain) return ac.destination || null;
      const now = Number(ac.currentTime) || 0;
      const target = muted ? 0 : volume;
      if (typeof gain.gain.setValueAtTime === 'function') gain.gain.setValueAtTime(target, now);
      else gain.gain.value = target;
      if (comp) {
        if (comp.threshold) comp.threshold.value = -10;
        if (comp.knee) comp.knee.value = 18;
        if (comp.ratio) comp.ratio.value = 6;
        if (comp.attack) comp.attack.value = 0.003;
        if (comp.release) comp.release.value = 0.14;
        comp.connect(gain);
        gain.connect(ac.destination);
        busNode = comp;
      } else {
        gain.connect(ac.destination);
        busNode = gain;
      }
      masterGain = gain;
      return busNode;
    } catch (err) {
      sfxReportErr('bus_init', err);
      return ac.destination || null;
    }
  }

  function sfxGetNoiseBuffer(ac) {
    if (noiseBuffer) return noiseBuffer;
    if (!ac || typeof ac.createBuffer !== 'function') return null;
    try {
      const sr = ac.sampleRate || 22050;
      const len = Math.max(1024, Math.floor(sr * 0.4));
      const buf = ac.createBuffer(1, len, sr);
      const data = buf.getChannelData(0);
      let seed = 0x51a7b3c9;
      for (let i = 0; i < len; i += 1) {
        seed = (seed * 1664525 + 1013904223) >>> 0;
        data[i] = (seed / 0xffffffff) * 2 - 1;
      }
      noiseBuffer = buf;
      return noiseBuffer;
    } catch (err) {
      sfxReportErr('noise_buf', err);
      return null;
    }
  }

  function sfxSyncMasterGain() {
    if (!masterGain || !masterGain.gain) return;
    try {
      const now = (sharedCtx && Number(sharedCtx.currentTime)) || 0;
      const target = muted ? 0 : volume;
      if (typeof masterGain.gain.setTargetAtTime === 'function') {
        masterGain.gain.setTargetAtTime(target, now, 0.008);
      } else {
        masterGain.gain.value = target;
      }
    } catch (err) {
      sfxReportErr('gain_sync', err);
    }
  }

  function sfxGetCtx(allowCreate) {
    sfxAdoptSharedCtx();
    if (sharedCtx) {
      if (allowCreate && sharedCtx.state === 'suspended' && typeof sharedCtx.resume === 'function') {
        try {
          const p = sharedCtx.resume();
          if (p && typeof p.catch === 'function') p.catch((err) => sfxReportErr('ctx_resume', err));
        } catch (err) {
          sfxReportErr('ctx_resume_sync', err);
        }
      }
      return sharedCtx;
    }
    if (!allowCreate || !hostWin) return null;
    const Ctor = hostWin.AudioContext || hostWin.webkitAudioContext;
    if (typeof Ctor !== 'function') return null;
    try {
      sharedCtx = new Ctor();
      try { hostWin.__chordSharedAudioCtx = sharedCtx; } catch (err) { void err; }
      if (sharedCtx.state === 'suspended' && typeof sharedCtx.resume === 'function') {
        const p = sharedCtx.resume();
        if (p && typeof p.catch === 'function') p.catch((err) => sfxReportErr('ctx_resume_new', err));
      }
      return sharedCtx;
    } catch (err) {
      sfxReportErr('ctx_create', err);
      return null;
    }
  }

  function sfxReleaseVoice(rec) {
    if (!rec || rec.released) return;
    rec.released = true;
    const idx = activeVoices.indexOf(rec);
    if (idx >= 0) activeVoices.splice(idx, 1);
    if (rec.timer) {
      clearTimeout(rec.timer);
      rec.timer = null;
    }
    for (let i = 0; i < rec.nodes.length; i += 1) {
      const n = rec.nodes[i];
      try { if (n && typeof n.stop === 'function') n.stop(); } catch (err) { void err; }
      try { if (n && typeof n.disconnect === 'function') n.disconnect(); } catch (err) { void err; }
    }
    rec.nodes.length = 0;
  }

  function sfxAcquireVoiceSlot(priority) {
    if (activeVoices.length < SFX_MAX_VOICES) return true;
    let lowestIdx = -1;
    let lowestPri = Infinity;
    for (let i = 0; i < activeVoices.length; i += 1) {
      const v = activeVoices[i];
      if (v.priority < lowestPri) {
        lowestPri = v.priority;
        lowestIdx = i;
      }
    }
    if (lowestIdx >= 0 && priority >= lowestPri) {
      sfxReleaseVoice(activeVoices[lowestIdx]);
      return true;
    }
    return false;
  }

  function sfxUnbindGestures() {
    if (!gestureBound || !hostWin) return;
    const evs = ['pointerdown', 'touchstart', 'click', 'keydown'];
    const targets = [hostWin];
    if (typeof window !== 'undefined' && window !== hostWin) targets.push(window);
    for (let t = 0; t < targets.length; t += 1) {
      const tgt = targets[t];
      if (!tgt || typeof tgt.removeEventListener !== 'function') continue;
      for (let i = 0; i < evs.length; i += 1) {
        try { tgt.removeEventListener(evs[i], sfxOnGesture, true); } catch (err) { void err; }
      }
    }
    gestureBound = false;
  }

  function unlock() {
    const ac = sfxGetCtx(true);
    if (!ac) return false;
    try {
      sfxEnsureBus(ac);
      if (ac.state === 'suspended' && typeof ac.resume === 'function') {
        const p = ac.resume();
        if (p && typeof p.catch === 'function') p.catch((err) => sfxReportErr('unlock_resume', err));
      }
      if (!unlocked && typeof ac.createBuffer === 'function' && typeof ac.createBufferSource === 'function') {
        const b = ac.createBuffer(1, 1, ac.sampleRate || 22050);
        const s = ac.createBufferSource();
        s.buffer = b;
        s.connect(ac.destination);
        if (typeof s.start === 'function') s.start(0);
        unlocked = true;
      }
      if (ac.state === 'running') sfxUnbindGestures();
      return true;
    } catch (err) {
      sfxReportErr('unlock', err);
      return false;
    }
  }

  function sfxOnGesture() {
    unlock();
    if (sharedCtx && sharedCtx.state === 'running') sfxUnbindGestures();
  }

  function sfxBindGestures() {
    if (gestureBound || !hostWin) return;
    const evs = ['pointerdown', 'touchstart', 'click', 'keydown'];
    const targets = [hostWin];
    if (typeof window !== 'undefined' && window !== hostWin) targets.push(window);
    let any = false;
    for (let t = 0; t < targets.length; t += 1) {
      const tgt = targets[t];
      if (!tgt || typeof tgt.addEventListener !== 'function') continue;
      for (let i = 0; i < evs.length; i += 1) {
        try { tgt.addEventListener(evs[i], sfxOnGesture, { capture: true, passive: true }); any = true; } catch (err) { void err; }
      }
    }
    gestureBound = any;
  }

  function registerSfxCue(cueId, fn, meta = {}) {
    const id = String(cueId || '').trim();
    if (!id || typeof fn !== 'function') return false;
    recipes.set(id, {
      id, fn,
      cooldownMs: Number.isFinite(meta.cooldownMs) ? Math.max(0, meta.cooldownMs) : SFX_THROTTLE_MS,
      priority: Number.isFinite(meta.priority) ? meta.priority : 50,
      climaxDuck: Boolean(meta.climaxDuck),
      bypassThrottle: Boolean(meta.bypassThrottle),
    });
    return true;
  }

  function play(cueId, opts = {}) {
    const id = String(cueId || '').trim();
    const rec = recipes.get(id);
    if (!rec || muted) return false;
    const nowMs = sfxNowMs();
    const exempt = rec.bypassThrottle || Boolean(opts.force);
    const prevMs = cooldownMap.has(id) ? cooldownMap.get(id) : -Infinity;
    if (!exempt && (nowMs - prevMs) < rec.cooldownMs) return false;
    const ac = sfxGetCtx(false);
    // Strict running-state drop gate: never queue SFX while suspended
    if (!ac || ac.state !== 'running') return false;
    if (!sfxAcquireVoiceSlot(rec.priority)) return false;
    if (!exempt) cooldownMap.set(id, nowMs);

    const voice = { id, priority: rec.priority, nodes: [], released: false, timer: null };
    activeVoices.push(voice);
    try {
      const bus = sfxEnsureBus(ac) || ac.destination;
      const outGain = ac.createGain();
      const volScale = sfxClamp(opts.volume !== undefined ? Number(opts.volume) : 1, 0, 1.5);
      const t0 = Number(ac.currentTime) || 0;
      outGain.gain.setValueAtTime(volScale, t0);
      voice.nodes.push(outGain);

      const panVal = typeof opts.pan === 'number' && Number.isFinite(opts.pan) ? sfxClamp(opts.pan, -0.72, 0.72) : 0;
      if (Math.abs(panVal) > 0.03 && typeof ac.createStereoPanner === 'function') {
        const panner = ac.createStereoPanner();
        panner.pan.setValueAtTime(panVal, t0);
        outGain.connect(panner);
        panner.connect(bus);
        voice.nodes.push(panner);
      } else {
        outGain.connect(bus);
      }

      const pitch = sfxClamp(Number(opts.pitch) || 1, 0.5, 2.0);
      const durSec = sfxClamp(Number(rec.fn(ac, outGain, {
        now: t0, pitch, noiseBuffer: sfxGetNoiseBuffer(ac),
        track: (node) => { if (node) voice.nodes.push(node); return node; },
        opts,
      })) || 0.25, 0.05, 1.5);
      voice.timer = setTimeout(() => sfxReleaseVoice(voice), Math.ceil(durSec * 1000) + 40);
      return true;
    } catch (err) {
      sfxReportErr(`play:${id}`, err);
      sfxReleaseVoice(voice);
      return false;
    }
  }

  function setMuted(flag) {
    muted = Boolean(flag);
    sfxSafeStorageSet(hostWin, SFX_MUTED_KEY, muted ? '1' : '0');
    sfxSyncMasterGain();
    return muted;
  }
  function setVolume(next) {
    volume = sfxNormalizeVol(next, volume);
    sfxSafeStorageSet(hostWin, SFX_VOL_KEY, String(volume));
    sfxSyncMasterGain();
    return volume;
  }
  function destroy() {
    sfxUnbindGestures();
    while (activeVoices.length > 0) sfxReleaseVoice(activeVoices[0]);
    cooldownMap.clear();
  }

  sfxBindGestures();
  return {
    play, unlock, registerSfxCue, registerSfxRecipe: registerSfxCue, destroy,
    setMuted, isMuted: () => muted,
    setVolume, getVolume: () => volume,
    isClimaxCue: (id) => Boolean(recipes.get(String(id || ''))?.climaxDuck),
    isThrottleExempt: (id) => Boolean(recipes.get(String(id || ''))?.bypassThrottle),
    listCues: () => Array.from(recipes.keys()),
    getStats: () => ({ activeVoices: activeVoices.length, recipeCount: recipes.size, muted, volume, state: sharedCtx ? sharedCtx.state : 'uninitialized' }),
  };
}

/* === sfx_recipes.js === */
/**
 * sfx_recipes.js — Default procedural WebAudio recipes for 2.5D battle cues.
 * Prefix rule: sfx* helpers. Pure oscillators + deterministic noise buffer.
 */
function sfxTone(ac, dest, ctx, type, f0, f1, dur, peak, offset = 0) {
  const t0 = ctx.now + offset;
  const osc = ctx.track(ac.createOscillator());
  const g = ctx.track(ac.createGain());
  osc.type = type;
  osc.frequency.setValueAtTime(Math.max(24, f0 * ctx.pitch), t0);
  if (f1 !== f0) osc.frequency.exponentialRampToValueAtTime(Math.max(24, f1 * ctx.pitch), t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.linearRampToValueAtTime(peak, t0 + Math.min(0.012, dur * 0.2));
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g);
  g.connect(dest);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function sfxNoise(ac, dest, ctx, filterType, f0, f1, q, dur, peak, offset = 0) {
  if (!ctx.noiseBuffer || typeof ac.createBufferSource !== 'function') return;
  const t0 = ctx.now + offset;
  const src = ctx.track(ac.createBufferSource());
  src.buffer = ctx.noiseBuffer;
  const flt = ctx.track(ac.createBiquadFilter());
  flt.type = filterType;
  flt.Q.setValueAtTime(q, t0);
  flt.frequency.setValueAtTime(Math.max(40, f0 * ctx.pitch), t0);
  if (f1 !== f0) flt.frequency.exponentialRampToValueAtTime(Math.max(40, f1 * ctx.pitch), t0 + dur);
  const g = ctx.track(ac.createGain());
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.linearRampToValueAtTime(peak, t0 + Math.min(0.01, dur * 0.18));
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(flt);
  flt.connect(g);
  g.connect(dest);
  src.start(t0);
  src.stop(t0 + dur + 0.02);
}
function registerDefaultSfxRecipes(engine) {
  const regFn = engine && (typeof engine.registerSfxCue === 'function' ? engine.registerSfxCue : engine.registerSfxRecipe);
  if (typeof regFn !== 'function') return 0;
  let count = 0;
  const add = (id, meta, fn) => { if (regFn.call(engine, id, fn, meta)) count += 1; };

  add('move_step', { cooldownMs: 75, priority: 20, aliases: ['step', 'move'], ops: ['MOVE'] }, (ac, dest, ctx) => {
    sfxTone(ac, dest, ctx, 'triangle', 175, 95, 0.055, 0.14);
    sfxNoise(ac, dest, ctx, 'lowpass', 620, 260, 0.9, 0.05, 0.09);
    return 0.08;
  });
  add('hit_normal', { cooldownMs: 45, priority: 50, aliases: ['hit'], ops: ['DAMAGE'] }, (ac, dest, ctx) => {
    sfxTone(ac, dest, ctx, 'sine', 210, 68, 0.095, 0.32);
    sfxNoise(ac, dest, ctx, 'bandpass', 1400, 520, 1.4, 0.075, 0.22);
    return 0.12;
  });
  add('crit', { cooldownMs: 0, priority: 80, bypassThrottle: true, aliases: ['hit_crit', 'critical'], ops: ['CRIT', 'CRITICAL'], fxTags: ['crit'] }, (ac, dest, ctx) => {
    sfxTone(ac, dest, ctx, 'square', 320, 92, 0.14, 0.24);
    sfxTone(ac, dest, ctx, 'sine', 880, 1320, 0.11, 0.18, 0.015);
    sfxNoise(ac, dest, ctx, 'highpass', 1800, 900, 0.8, 0.11, 0.26);
    return 0.18;
  });
  add('break', {
    cooldownMs: 0, priority: 92, climaxDuck: true, bypassThrottle: true,
    aliases: ['poise_break', 'part_break', 'guard_break'], ops: ['POISE_BREAK', 'BREAK', 'PART_BREAK', 'INTENT_BROKEN'], fxTags: ['break', 'poise_break'],
  }, (ac, dest, ctx) => {
    sfxNoise(ac, dest, ctx, 'bandpass', 3100, 950, 2.2, 0.16, 0.34);
    sfxTone(ac, dest, ctx, 'sawtooth', 260, 54, 0.2, 0.3, 0.01);
    sfxTone(ac, dest, ctx, 'triangle', 1480, 620, 0.12, 0.18, 0.02);
    return 0.24;
  });
  add('ko', {
    cooldownMs: 0, priority: 96, climaxDuck: true, bypassThrottle: true,
    aliases: ['kill', 'unit_ko', 'finisher'], ops: ['KILL', 'KO', 'UNIT_KO', 'DEATH'], fxTags: ['ko', 'kill'],
  }, (ac, dest, ctx) => {
    sfxTone(ac, dest, ctx, 'sawtooth', 190, 42, 0.3, 0.34);
    sfxNoise(ac, dest, ctx, 'lowpass', 1500, 200, 1.1, 0.22, 0.3);
    sfxTone(ac, dest, ctx, 'sine', 783.99, 523.25, 0.22, 0.16, 0.09);
    return 0.34;
  });
  add('ensemble', {
    cooldownMs: 0, priority: 94, climaxDuck: true, bypassThrottle: true,
    aliases: ['duet', 'combo_ensemble'], ops: ['ENSEMBLE', 'DUET'], fxTags: ['ensemble', 'duet'],
  }, (ac, dest, ctx) => {
    sfxTone(ac, dest, ctx, 'triangle', 523.25, 523.25, 0.18, 0.2, 0);
    sfxTone(ac, dest, ctx, 'triangle', 659.25, 659.25, 0.2, 0.2, 0.06);
    sfxTone(ac, dest, ctx, 'sine', 783.99, 1046.5, 0.26, 0.22, 0.12);
    sfxTone(ac, dest, ctx, 'sine', 1046.5, 1318.51, 0.24, 0.16, 0.18);
    return 0.44;
  });
  add('hit_surprise', { cooldownMs: 90, priority: 82, aliases: ['surprise'], ops: ['SURPRISE_HIT'] }, (ac, dest, ctx) => {
    sfxTone(ac, dest, ctx, 'sawtooth', 440, 110, 0.16, 0.22);
    sfxTone(ac, dest, ctx, 'triangle', 660, 990, 0.09, 0.22);
    sfxNoise(ac, dest, ctx, 'bandpass', 2400, 700, 1.8, 0.14, 0.24, 0.01);
    return 0.22;
  });
  add('reaction', { cooldownMs: 45, priority: 84, aliases: ['surface_reaction', 'elem_reaction'], ops: ['REACTION'], fxTags: ['reaction'] }, (ac, dest, ctx) => {
    sfxTone(ac, dest, ctx, 'triangle', 420, 840, 0.18, 0.22);
    sfxTone(ac, dest, ctx, 'sine', 630, 315, 0.2, 0.16, 0.03);
    sfxNoise(ac, dest, ctx, 'bandpass', 2100, 680, 1.6, 0.18, 0.22);
    return 0.26;
  });
  add('reaction_fire', { cooldownMs: 45, priority: 85, aliases: ['fire'], fxTags: ['fire'] }, (ac, dest, ctx) => {
    sfxNoise(ac, dest, ctx, 'lowpass', 1600, 260, 1.1, 0.28, 0.34);
    sfxTone(ac, dest, ctx, 'sawtooth', 140, 48, 0.22, 0.22);
    return 0.3;
  });
  add('reaction_electric', { cooldownMs: 45, priority: 85, aliases: ['electric'], fxTags: ['electric', 'lightning'] }, (ac, dest, ctx) => {
    sfxTone(ac, dest, ctx, 'square', 920, 260, 0.11, 0.16);
    sfxTone(ac, dest, ctx, 'sawtooth', 1380, 520, 0.09, 0.13, 0.04);
    sfxNoise(ac, dest, ctx, 'bandpass', 3200, 1400, 3.2, 0.16, 0.22);
    return 0.22;
  });
  add('reaction_chain', { cooldownMs: 45, priority: 90, climaxDuck: true, aliases: ['chain'], ops: ['CHAIN_OVERLOAD_BURST'], fxTags: ['chain'] }, (ac, dest, ctx) => {
    sfxTone(ac, dest, ctx, 'sawtooth', 190, 56, 0.32, 0.28);
    sfxTone(ac, dest, ctx, 'triangle', 523.25, 783.99, 0.26, 0.18, 0.03);
    sfxNoise(ac, dest, ctx, 'bandpass', 2600, 380, 1.5, 0.3, 0.32);
    return 0.38;
  });
  add('throw_arc', { cooldownMs: 45, priority: 45, aliases: ['throw'], ops: ['THROW', 'THROW_ITEM'] }, (ac, dest, ctx) => {
    sfxNoise(ac, dest, ctx, 'bandpass', 420, 1500, 1.8, 0.14, 0.16);
    sfxTone(ac, dest, ctx, 'sine', 260, 490, 0.12, 0.1);
    return 0.18;
  });
  add('hazard_brake', { cooldownMs: 180, priority: 92, aliases: ['brake'] }, (ac, dest, ctx) => {
    sfxTone(ac, dest, ctx, 'triangle', 560, 340, 0.085, 0.24, 0);
    sfxTone(ac, dest, ctx, 'triangle', 420, 250, 0.105, 0.26, 0.095);
    return 0.24;
  });
  add('victory_fanfare', {
    cooldownMs: 0, priority: 99, climaxDuck: true, bypassThrottle: true,
    aliases: ['victory', 'battle_victory'], ops: ['VICTORY'], fxTags: ['victory'],
  }, (ac, dest, ctx) => {
    sfxTone(ac, dest, ctx, 'triangle', 523.25, 523.25, 0.2, 0.2, 0);
    sfxTone(ac, dest, ctx, 'triangle', 659.25, 659.25, 0.22, 0.2, 0.1);
    sfxTone(ac, dest, ctx, 'triangle', 783.99, 783.99, 0.24, 0.22, 0.2);
    sfxTone(ac, dest, ctx, 'sine', 1046.5, 1046.5, 0.42, 0.25, 0.31);
    return 0.74;
  });
  add('defeat_toll', {
    cooldownMs: 0, priority: 99, climaxDuck: true, bypassThrottle: true,
    aliases: ['defeat', 'battle_defeat'], ops: ['DEFEAT'], fxTags: ['defeat'],
  }, (ac, dest, ctx) => {
    sfxTone(ac, dest, ctx, 'triangle', 392, 349.23, 0.26, 0.22, 0);
    sfxTone(ac, dest, ctx, 'sine', 293.66, 196, 0.48, 0.26, 0.18);
    sfxTone(ac, dest, ctx, 'sine', 146.83, 110, 0.5, 0.18, 0.18);
    return 0.7;
  });
  add('skill_slash', { cooldownMs: 45, priority: 65, aliases: ['slash'], fxTags: ['slash', 'blade'] }, (ac, dest, ctx) => {
    sfxNoise(ac, dest, ctx, 'bandpass', 2800, 640, 1.8, 0.11, 0.28);
    sfxTone(ac, dest, ctx, 'sawtooth', 420, 120, 0.09, 0.18);
    return 0.14;
  });
  add('skill_beam', { cooldownMs: 45, priority: 72, aliases: ['beam', 'laser'], fxTags: ['beam', 'laser'] }, (ac, dest, ctx) => {
    sfxTone(ac, dest, ctx, 'sawtooth', 320, 1180, 0.22, 0.18);
    sfxTone(ac, dest, ctx, 'sine', 640, 1760, 0.2, 0.14, 0.02);
    sfxNoise(ac, dest, ctx, 'highpass', 2200, 1200, 1.0, 0.18, 0.12);
    return 0.26;
  });
  add('skill_magic', { cooldownMs: 45, priority: 70, aliases: ['magic'], fxTags: ['magic', 'arcane'] }, (ac, dest, ctx) => {
    sfxTone(ac, dest, ctx, 'sine', 523.25, 1046.5, 0.22, 0.18);
    sfxTone(ac, dest, ctx, 'triangle', 659.25, 1318.5, 0.2, 0.14, 0.03);
    sfxTone(ac, dest, ctx, 'sine', 783.99, 1567.98, 0.18, 0.12, 0.06);
    return 0.26;
  });
  add('skill_ult', { cooldownMs: 120, priority: 95, climaxDuck: true, aliases: ['ult'], fxTags: ['ult', 'ultimate'] }, (ac, dest, ctx) => {
    sfxTone(ac, dest, ctx, 'sawtooth', 180, 48, 0.42, 0.3);
    sfxTone(ac, dest, ctx, 'triangle', 440, 880, 0.28, 0.2, 0.04);
    sfxTone(ac, dest, ctx, 'sine', 660, 1320, 0.32, 0.18, 0.1);
    sfxNoise(ac, dest, ctx, 'bandpass', 2400, 420, 1.3, 0.38, 0.3);
    return 0.46;
  });
  add('heal', { cooldownMs: 45, priority: 68, aliases: ['heal_chime', 'restore'], ops: ['HEAL', 'RESTORE'], fxTags: ['heal', 'restore'] }, (ac, dest, ctx) => {
    sfxTone(ac, dest, ctx, 'sine', 587.33, 587.33, 0.2, 0.18, 0);
    sfxTone(ac, dest, ctx, 'sine', 783.99, 783.99, 0.22, 0.18, 0.07);
    sfxTone(ac, dest, ctx, 'triangle', 1046.5, 1174.66, 0.26, 0.16, 0.14);
    return 0.42;
  });
  add('shield', {
    cooldownMs: 45, priority: 66, aliases: ['shield_up', 'guard', 'barrier'],
    ops: ['SHIELD', 'SHIELD_GAIN', 'SHIELD_BLOCK'], fxTags: ['shield', 'guard'],
  }, (ac, dest, ctx) => {
    sfxTone(ac, dest, ctx, 'triangle', 293.66, 440, 0.16, 0.22, 0);
    sfxTone(ac, dest, ctx, 'sine', 880, 660, 0.18, 0.14, 0.03);
    return 0.24;
  });
  add('item', { cooldownMs: 45, priority: 58, aliases: ['use_item', 'consume_item'], ops: ['ITEM', 'USE_ITEM', 'CONSUME_ITEM'], fxTags: ['item'] }, (ac, dest, ctx) => {
    sfxTone(ac, dest, ctx, 'sine', 698.46, 987.77, 0.08, 0.18, 0);
    sfxTone(ac, dest, ctx, 'triangle', 1046.5, 1318.51, 0.1, 0.16, 0.055);
    return 0.17;
  });
  add('push_impact', { cooldownMs: 45, priority: 78, aliases: ['push'], ops: ['PRIMITIVE_PUSH'], fxTags: ['push', 'knockback'] }, (ac, dest, ctx) => {
    sfxTone(ac, dest, ctx, 'sine', 165, 48, 0.16, 0.36);
    sfxNoise(ac, dest, ctx, 'lowpass', 980, 220, 1.2, 0.14, 0.28);
    return 0.2;
  });
  add('push_wall', {
    cooldownMs: 45, priority: 82, aliases: ['wall_slam', 'collision_wall'],
    ops: ['PUSH_WALL', 'WALL_SLAM', 'COLLISION_WALL'], fxTags: ['push_wall', 'wall_slam'],
  }, (ac, dest, ctx) => {
    sfxTone(ac, dest, ctx, 'sine', 120, 38, 0.2, 0.38);
    sfxNoise(ac, dest, ctx, 'lowpass', 720, 160, 1.4, 0.18, 0.32, 0.01);
    return 0.23;
  });
  add('abyss_fall', {
    cooldownMs: 45, priority: 88, climaxDuck: true, aliases: ['cliff_fall', 'knockback_cliff'],
    ops: ['KNOCKBACK_CLIFF', 'ABYSS_FALL', 'CLIFF_FALL'], fxTags: ['abyss_fall', 'cliff_fall'],
  }, (ac, dest, ctx) => {
    sfxTone(ac, dest, ctx, 'sine', 780, 110, 0.36, 0.22);
    sfxNoise(ac, dest, ctx, 'bandpass', 1100, 220, 1.8, 0.32, 0.16, 0.04);
    sfxTone(ac, dest, ctx, 'triangle', 95, 42, 0.16, 0.24, 0.3);
    return 0.48;
  });
  add('status_burn', { cooldownMs: 80, priority: 48, aliases: ['burn'], ops: ['STATUS_BURN'], fxTags: ['burn'] }, (ac, dest, ctx) => {
    sfxNoise(ac, dest, ctx, 'highpass', 2200, 1200, 2.2, 0.07, 0.18, 0);
    sfxNoise(ac, dest, ctx, 'bandpass', 1800, 900, 2.0, 0.08, 0.16, 0.05);
    return 0.16;
  });
  add('ui_click', { cooldownMs: 35, priority: 15, aliases: ['click'], ops: ['UI_CLICK'], fxTags: ['click'] }, (ac, dest, ctx) => {
    sfxTone(ac, dest, ctx, 'triangle', 760, 420, 0.035, 0.12);
    return 0.05;
  });
  add('ui_turn_start', { cooldownMs: 180, priority: 55, aliases: ['turn_start'], ops: ['TURN_START'] }, (ac, dest, ctx) => {
    sfxTone(ac, dest, ctx, 'triangle', 440, 440, 0.11, 0.16, 0);
    sfxTone(ac, dest, ctx, 'sine', 659.25, 659.25, 0.16, 0.18, 0.08);
    return 0.26;
  });

  return count;
}

/* === sfx_bus_bridge.js === */
/**
 * sfx_bus_bridge.js — Passive ChordBus25D plugin bridge for standalone 2.5D WebAudio SFX.
 * Zero combat coupling | Never touches 'battle' duck tag | Uses short-lived 'sfx_climax' duck.
 */


const SFX_BUS_KEY = 'ChordBus25D';
const SFX_DUCK_TAG = 'sfx_climax';
const SFX_DUCK_MS = 620;
const SFX_PLUGIN_ID = 'nj25d_sfx_webaudio';
const SFX_BRIDGE_THROTTLE_MS = 45;
const SFX_BUS_EVENTS = ['nj25d:events-committed', 'nj25d:sfx-cue', 'nj25d:audio-ctl', 'nj25d:battle-close', 'nj:battle-active'];

function sfxGetHost() {
  try { if (typeof window !== 'undefined' && window.top && window.top.document) return window.top; } catch (err) { void err; }
  try { if (typeof window !== 'undefined' && window.parent && window.parent.document) return window.parent; } catch (err) { void err; }
  return typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : null);
}

function sfxParsePosX(pos) {
  if (typeof pos === 'string') {
    const parts = pos.trim().split(',');
    if (parts.length >= 2) {
      const xs = parts[0].trim();
      const ys = parts[1].trim();
      if (xs !== '' && ys !== '') {
        const x = Number(xs);
        if (Number.isFinite(x)) return x;
      }
    }
    return null;
  }
  if (pos && typeof pos === 'object') {
    if (typeof pos.cellId === 'string') return sfxParsePosX(pos.cellId);
    const rx = pos.x;
    const valid = typeof rx === 'number' ? Number.isFinite(rx) : (typeof rx === 'string' && rx.trim() !== '' && Number.isFinite(Number(rx)));
    if (valid) return Number(rx);
  }
  return null;
}
function sfxCalcPan(pos, boardW) {
  const x = sfxParsePosX(pos);
  if (x === null) return 0;
  const w = Number.isFinite(boardW) && boardW > 1 ? boardW : 8;
  const r = (x / (w - 1)) * 2 - 1;
  return r < -0.8 ? -0.8 : (r > 0.8 ? 0.8 : Number(r.toFixed(2)));
}

function sfxResolveReactionCue(detail) {
  const rid = String((detail && (detail.r || detail.reactionId || detail.tag || detail.kind)) || '').toLowerCase();
  if (/electr|shock|volt|thunder/.test(rid)) return 'reaction_electric';
  if (/chain|overload/.test(rid)) return 'reaction_chain';
  if (/fire|burn|ignite|ember|flame/.test(rid)) return 'reaction_fire';
  return 'reaction';
}
function attachSfxBusBridge(options = {}) {
  const hostWin = options.hostWindow || sfxGetHost();
  const engine = options.engine || createSfxEngine({ hostWindow: hostWin });
  const cueAliasMap = new Map();
  const opCueMap = new Map();
  const fxTagMap = new Map();

  function sfxBindMeta(id, meta) {
    if (!meta || typeof meta !== 'object') return;
    if (Array.isArray(meta.aliases)) {
      for (let i = 0; i < meta.aliases.length; i += 1) {
        const a = String(meta.aliases[i] || '').trim();
        if (a) { cueAliasMap.set(a, id); cueAliasMap.set(a.toLowerCase(), id); }
      }
    }
    if (Array.isArray(meta.ops)) {
      for (let i = 0; i < meta.ops.length; i += 1) {
        const op = String(meta.ops[i] || '').trim().toUpperCase();
        if (op) opCueMap.set(op, id);
      }
    }
    if (Array.isArray(meta.fxTags)) {
      for (let i = 0; i < meta.fxTags.length; i += 1) {
        const tag = String(meta.fxTags[i] || '').trim().toLowerCase();
        if (tag) fxTagMap.set(tag, id);
      }
    }
  }

  function registerSfxCue(cueId, fn, meta = {}) {
    const id = String(cueId || '').trim();
    const regFn = typeof engine.registerSfxCue === 'function' ? engine.registerSfxCue : engine.registerSfxRecipe;
    if (!id || typeof regFn !== 'function') return false;
    const ok = regFn.call(engine, id, fn, meta);
    if (ok) sfxBindMeta(id, meta);
    return ok;
  }

  if (engine.listCues().length === 0) {
    registerDefaultSfxRecipes({ registerSfxCue });
  } else {
    registerDefaultSfxRecipes({ registerSfxCue: (id, _fn, meta) => { sfxBindMeta(id, meta); return true; } });
  }

  function sfxResolveAlias(raw) {
    const s = String(raw || '').trim();
    if (!s) return '';
    const low = s.toLowerCase();
    return cueAliasMap.get(s) || cueAliasMap.get(low) || fxTagMap.get(low) || s;
  }

  function sfxMapDetailToCue(name, detail) {
    if (!detail || typeof detail !== 'object') return '';
    if (name === 'nj25d:sfx-cue') {
      const raw = String(detail.sfxCue || detail.c || detail.cue || '').trim();
      if (!raw) return '';
      if (raw.toLowerCase() === 'reaction') return sfxResolveReactionCue(detail);
      return sfxResolveAlias(raw);
    }
    if (name === 'nj25d:events-committed') {
      const fx = String(detail.fxTag || '').toLowerCase().trim();
      if (fx && fxTagMap.has(fx)) return fxTagMap.get(fx);
      const phase = String(detail.phase || '').toLowerCase().trim();
      if (phase === 'ult' || phase === 'ultimate') return 'skill_ult';
      if (phase === 'turn_start') return 'ui_turn_start';
      if (phase === 'electric' || phase === 'thunder') return 'reaction_electric';
      if (phase === 'fire' || phase === 'flame') return 'reaction_fire';
      if (phase === 'heal') return 'heal';
      const op = String(detail.op || detail.type || '').toUpperCase();
      if (op === 'REACTION') return sfxResolveReactionCue(detail);
      if (op === 'ZOC_OPPORTUNITY_ATTACK' || op === 'OPPORTUNITY_ATTACK' || detail.isOpportunityAttack) {
        return detail.interrupted ? 'break' : 'hit';
      }
      const poObj = detail.pushOutcome && typeof detail.pushOutcome === 'object' ? detail.pushOutcome : null;
      const poKind = (poObj ? String(poObj.kind || '') : String(detail.pushOutcome || '')).toLowerCase();
      const poFall = Boolean(poObj && (poObj.cliffKill || Number(poObj.dropZ || 0) >= 2));
      if (
        poFall || poKind.includes('abyss') || poKind.includes('fall')
        || poKind.includes('cliff') || op === 'ABYSS_FALL'
      ) {
        return 'abyss_fall';
      }
      if (
        detail.blocked || (poObj && (poObj.wallHit || poObj.blocked))
        || poKind.includes('collision') || poKind.includes('wall') || poKind.includes('slam')
      ) {
        return 'push_wall';
      }
      return opCueMap.get(op) || '';
    }
    return '';
  }

  function sfxResolveSubCue(ev) {
    if (!ev || typeof ev !== 'object') return '';
    if (ev.sfxCue) {
      const raw = String(ev.sfxCue).trim();
      if (raw.toLowerCase() === 'reaction') return sfxResolveReactionCue(ev);
      return sfxResolveAlias(raw);
    }
    return sfxMapDetailToCue('nj25d:events-committed', ev);
  }

  let duckTimer = null;
  let duckHeld = false;
  const unsubs = [];
  const SFX_CROSS_DEDUP_MS = 80;
  const pendingTimers = new Set();
  const recentCueBuckets = new Map();
  const crossChannelRecent = new Map();

  function sfxClearPendingTimers() {
    for (const id of pendingTimers) clearTimeout(id);
    pendingTimers.clear();
    recentCueBuckets.clear();
    crossChannelRecent.clear();
  }
  function sfxCheckCrossChannel(cueId, source) {
    const mapped = sfxResolveAlias(cueId);
    if (!mapped) return false;
    const now = Date.now();
    const prev = crossChannelRecent.get(mapped);
    if (prev && prev.source !== source && (now - prev.ts) <= SFX_CROSS_DEDUP_MS) {
      return false;
    }
    crossChannelRecent.set(mapped, { source, ts: now });
    if (crossChannelRecent.size > 64) crossChannelRecent.delete(crossChannelRecent.keys().next().value);
    return true;
  }
  function sfxCheckDedup(cueId, delayMs) {
    if (typeof engine.isThrottleExempt === 'function' && engine.isThrottleExempt(cueId)) return true;
    const bucket = Math.floor((Date.now() + (delayMs || 0)) / SFX_BRIDGE_THROTTLE_MS);
    const key = `${cueId}|${bucket}`;
    if (recentCueBuckets.has(key)) return false;
    recentCueBuckets.set(key, true);
    if (recentCueBuckets.size > 64) recentCueBuckets.delete(recentCueBuckets.keys().next().value);
    return true;
  }

  function sfxFindPhonograph() {
    if (!hostWin || typeof hostWin !== 'object') return null;
    if (hostWin.ChordPhonograph && typeof hostWin.ChordPhonograph === 'object') return hostWin.ChordPhonograph;
    if (hostWin.ChordAmbientBgm && typeof hostWin.ChordAmbientBgm === 'object') return hostWin.ChordAmbientBgm;
    return null;
  }
  function sfxReleaseClimaxDuck() {
    if (duckTimer) { clearTimeout(duckTimer); duckTimer = null; }
    if (!duckHeld) return;
    duckHeld = false;
    const audio = sfxFindPhonograph();
    if (audio && typeof audio.releaseDuck === 'function') {
      try { audio.releaseDuck(SFX_DUCK_TAG); } catch (err) { void err; }
    }
  }
  function sfxAcquireClimaxDuck() {
    const audio = sfxFindPhonograph();
    if (!audio || typeof audio.acquireDuck !== 'function') return;
    if (!duckHeld) {
      try { audio.acquireDuck(SFX_DUCK_TAG); duckHeld = true; } catch (err) { void err; }
    }
    if (duckTimer) clearTimeout(duckTimer);
    duckTimer = setTimeout(sfxReleaseClimaxDuck, SFX_DUCK_MS);
  }

  function sfxPlayWithDuck(cueId, opts = {}) {
    const raw = String(cueId || '').trim();
    if (!raw) return false;
    const mapped = raw.toLowerCase() === 'reaction' ? sfxResolveReactionCue(opts) : sfxResolveAlias(raw);
    if (!mapped) return false;
    const allowDuck = opts.tier === undefined ? engine.isClimaxCue(mapped) : (opts.tier >= 3 && engine.isClimaxCue(mapped));
    if (allowDuck) sfxAcquireClimaxDuck();
    return engine.play(mapped, opts);
  }

  function sfxHandleAudioCtl(detail) {
    if (!detail || typeof detail !== 'object') return;
    if (typeof detail.sfxMuted === 'boolean') engine.setMuted(detail.sfxMuted);
    else if (typeof detail.muted === 'boolean') engine.setMuted(detail.muted);
    const rawVol = detail.sfxVol !== undefined ? detail.sfxVol : detail.vol;
    if (rawVol !== undefined && rawVol !== null && rawVol !== '' && Number.isFinite(Number(rawVol))) {
      engine.setVolume(rawVol);
    }
  }

  function sfxHandleBusEvent(eventName, detail) {
    if (eventName === 'nj25d:audio-ctl') {
      sfxHandleAudioCtl(detail);
      return;
    }
    if (eventName === 'nj25d:battle-close' || (eventName === 'nj:battle-active' && detail && detail.active === false)) {
      sfxClearPendingTimers();
      sfxReleaseClimaxDuck();
      return;
    }
    if (eventName === 'nj25d:events-committed' && detail && Array.isArray(detail.events) && detail.events.length > 0) {
      const sorted = [...detail.events].sort((a, b) => (Number(a?.seqIndex) || 0) - (Number(b?.seqIndex) || 0));
      const bw = Number(detail.boardW) || 8;
      for (let i = 0; i < sorted.length; i += 1) {
        const ev = sorted[i];
        const cue = sfxResolveSubCue(ev);
        if (!cue) continue;
        const delayMs = Math.max(0, Math.min(2400, Number(ev.stepDelayMs) || 0));
        if (!sfxCheckDedup(cue, delayMs)) continue;
        if (delayMs === 0 && !sfxCheckCrossChannel(cue, 'committed')) continue;
        const pan = typeof ev.pan === 'number' ? ev.pan : sfxCalcPan(ev.pos ?? ev.toCellId ?? ev.cellId ?? ev.from, bw);
        const volume = typeof ev.volume === 'number' ? ev.volume : 1;
        const tier = Number.isFinite(ev.tier) ? ev.tier : 1;
        if (delayMs > 0) {
          const tid = setTimeout(() => {
            pendingTimers.delete(tid);
            if (sfxCheckCrossChannel(cue, 'committed')) sfxPlayWithDuck(cue, { pan, volume, tier });
          }, delayMs);
          pendingTimers.add(tid);
        } else {
          sfxPlayWithDuck(cue, { pan, volume, tier });
        }
      }
      return;
    }
    const cue = sfxMapDetailToCue(eventName, detail);
    if (!cue) return;
    if (eventName === 'nj25d:sfx-cue' && !sfxCheckCrossChannel(cue, 'sfx-cue')) return;
    const pan = detail && typeof detail.pan === 'number'
      ? detail.pan
      : sfxCalcPan(detail?.pos ?? detail?.toCellId ?? detail?.cellId, Number(detail?.boardW) || 8);
    const volume = detail && typeof detail.volume === 'number' ? detail.volume : 1;
    sfxPlayWithDuck(cue, { pan, volume, tier: detail?.tier });
  }

  function sfxBindBus(bus) {
    if (!bus || typeof bus !== 'object') return false;
    if (typeof bus.on === 'function') {
      for (let i = 0; i < SFX_BUS_EVENTS.length; i += 1) {
        const name = SFX_BUS_EVENTS[i];
        const fn = (detail) => sfxHandleBusEvent(name, detail);
        try {
          const off = bus.on(name, fn);
          if (typeof off === 'function') unsubs.push(off);
          else if (typeof bus.off === 'function') unsubs.push(() => bus.off(name, fn));
        } catch (err) { void err; }
      }
      return true;
    }
    return false;
  }

  function sfxBindDomFallback() {
    if (!hostWin || typeof hostWin.addEventListener !== 'function') return;
    for (let i = 0; i < SFX_BUS_EVENTS.length; i += 1) {
      const name = SFX_BUS_EVENTS[i];
      const fn = (ev) => sfxHandleBusEvent(name, ev && ev.detail);
      try {
        hostWin.addEventListener(name, fn);
        unsubs.push(() => { try { hostWin.removeEventListener(name, fn); } catch (err) { void err; } });
      } catch (err) { void err; }
    }
  }

  function sfxHandshakeBus() {
    if (!hostWin) return false;
    const bus = hostWin[SFX_BUS_KEY];
    if (bus && typeof bus.registerPlugin === 'function') {
      bus.registerPlugin(
        { id: SFX_PLUGIN_ID, version: '1.0', priority: 40, provides: ['sfx'] },
        (coreApi, readyBus) => {
          const bound = sfxBindBus(readyBus || bus);
          if (!bound && coreApi && typeof coreApi.onEvent === 'function') {
            const off = coreApi.onEvent((name, detail) => sfxHandleBusEvent(name, detail));
            if (typeof off === 'function') unsubs.push(off);
          }
          return {
            dispose: () => { sfxClearPendingTimers(); sfxReleaseClimaxDuck(); },
          };
        }
      );
      return true;
    }
    if (hostWin.ChordHost && typeof hostWin.ChordHost.use === 'function') {
      hostWin.ChordHost.use((coreEngine) => {
        if (coreEngine && typeof coreEngine.onEvent === 'function') {
          const off = coreEngine.onEvent((name, detail) => sfxHandleBusEvent(name, detail));
          if (typeof off === 'function') unsubs.push(off);
        }
      });
    }
    return false;
  }

  const busAttached = sfxHandshakeBus();
  if (!busAttached) sfxBindDomFallback();

  function destroy() {
    sfxClearPendingTimers();
    sfxReleaseClimaxDuck();
    while (unsubs.length > 0) {
      const off = unsubs.pop();
      try { if (typeof off === 'function') off(); } catch (err) { void err; }
    }
    engine.destroy();
  }

  const facade = Object.freeze({
    play: sfxPlayWithDuck,
    unlock: () => engine.unlock(),
    setMuted: (f) => engine.setMuted(f),
    isMuted: () => engine.isMuted(),
    setVolume: (v) => engine.setVolume(v),
    getVolume: () => engine.getVolume(),
    registerSfxCue,
    registerSfxRecipe: registerSfxCue,
    listCues: () => engine.listCues(),
    getStats: () => engine.getStats(),
    destroy,
  });

  if (hostWin && typeof hostWin === 'object') {
    try { hostWin.ChordSfx25D = facade; } catch (err) { void err; }
  }
  return facade;
}

if (typeof window !== 'undefined' || typeof globalThis !== 'undefined') {
  const autoHost = sfxGetHost();
  if (autoHost && autoHost.document) attachSfxBusBridge({ hostWindow: autoHost });
}

})();
