/* @frozen-legacy-asset source=1D:07w+07v+07u */
// ============================================================================
// 拼好效25D · 特效工坊.js — 诺亚和弦 2.5D 满血直搬一维原版拼好效 2.0 独立脚本
// 只读拼接自 1D 07w(5,390L) + 07v(1,766L) + 07u(6,563L) + phx_legacy_style_patch.js + phx_legacy_25d_bridge.js
// 特性：91+ 预设 / 100 原子满血画质 | #phx-wb-root 酒馆防黑底黑字(14.8:1) | 与大本营 100% 共用存储键
// ============================================================================

// === [FROZEN LEGACY 1D] 07w_board_fx_extra_atoms.js (5391 lines) ===
// ============================================================================
// 07w_board_fx_extra_atoms.js — 「拼好效」独立程序化积木 & 二次元配色扩展包
// 挂载 P.__NJ_FX_EXTRA_ATOMS__ 与 P.__NJ_FX_EXTRA_PALETTES__ 供 07u 自动发现
// 硬约束：0 图片、0 shadowBlur、0 逐帧渐变（create*Gradient）、手机 60fps 稳帧
// ============================================================================
;(function initChordFxExtraAtoms() {
  const P = (typeof window !== 'undefined' && window.parent && window.parent !== window)
    ? window.parent
    : (typeof window !== 'undefined' ? window : globalThis);

  function clamp(v, lo, hi) {
    return v < lo ? lo : (v > hi ? hi : v);
  }

  function seededRand(seed) {
    let s = (seed >>> 0) || 1;
    return function () {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  const _HEX_RGB_CACHE = new Map();
  const _TINT_HEX_CACHE = new Map();
  const _EMPTY_OBJ = Object.freeze({});
  const _FALLBACK_EP = {
    w: 480, h: 240,
    fR: { cx: 96, cy: 120, w: 64, h: 64 },
    tR: { cx: 360, cy: 120, w: 64, h: 64 },
  };
  // 预分配每帧复用缓冲（0 逐帧对象/数组分配）
  const _PT_POOL = Array.from({ length: 28 }, () => ({ x: 0, y: 0, z: 0 }));
  const _PT_POOL2 = Array.from({ length: 8 }, () => ({ x: 0, y: 0, z: 0 }));
  const _PT_VIEW = [];
  const _PANEL_POOL = Array.from({ length: 6 }, () => ({ i: 0, ni: 0, z: 0 }));
  const _ORBIT_POOL = Array.from({ length: 8 }, () => ({ i: 0, a: 0, depth: 0, x: 0, y: 0 }));
  const _ORBIT_VIEW = [];
  const _ANGLE_BUF = new Float64Array(24);
  const _ENV_RING = Array.from({ length: 4 }, () => {
    const slot = {
      api: null, layer: _EMPTY_OBJ, recipe: _EMPTY_OBJ, ep: _FALLBACK_EP,
      rawLt: 0, lt: 0, scale: 1, isLight: false, isCompact: false, perfScale: 1,
      fade: 1, alpha: 1, baseR: 32, cx: 0, cy: 0,
      col: '#60a5fa', altCol: '#e0f2fe', radAngle: 0, cnt: 16,
      rnd: null, layerIdx: 0, _seed: 1,
      _fbEp: { w: 480, h: 240, fR: { cx: 96, cy: 120, w: 64, h: 64 }, tR: { cx: 360, cy: 120, w: 64, h: 64 } },
    };
    slot._defaultRnd = function () {
      slot._seed = (slot._seed * 1664525 + 1013904223) >>> 0;
      return slot._seed / 4294967296;
    };
    slot.rnd = slot._defaultRnd;
    return slot;
  });
  let _envRingCursor = 0;
  // 模块级零 GC 复用 PRNG 与几何缓冲（替代逐帧闭包/对象/数组分配）
  let _prngState = 1;
  function resetPrng(seed) { _prngState = (seed >>> 0) || 1; }
  function nextPrng() {
    _prngState = (_prngState * 1664525 + 1013904223) >>> 0;
    return _prngState / 4294967296;
  }
  const _CUBE_FLOOR_PTS = Array.from({ length: 4 }, () => ({ x: 0, y: 0, z: 0 }));
  const _CUBE_PTS = Array.from({ length: 8 }, () => ({ x: 0, y: 0, z: 0 }));
  const _CUBE_FACES = [
    { idx: [0, 1, 2, 3], shade: 0.72, top: true, bot: false, z: 0 },
    { idx: [4, 5, 6, 7], shade: 0.92, top: false, bot: true, z: 0 },
    { idx: [0, 1, 5, 4], shade: 0.86, top: false, bot: false, z: 0 },
    { idx: [1, 2, 6, 5], shade: 0.78, top: false, bot: false, z: 0 },
    { idx: [2, 3, 7, 6], shade: 0.88, top: false, bot: false, z: 0 },
    { idx: [3, 0, 4, 7], shade: 0.80, top: false, bot: false, z: 0 },
  ];
  function compareCubeFaceZ(a, b) { return b.z - a.z; }
  function projectCubePt(out, vx, vy, vz, cosY, sinY, cosX, sinX, fov, minZ, cx, cyOff) {
    const rx = vx * cosY - vz * sinY;
    const rz1 = vx * sinY + vz * cosY;
    const ry = vy * cosX - rz1 * sinX;
    const rz = vy * sinX + rz1 * cosX;
    const k = fov / Math.max(minZ, fov + rz);
    out.x = cx + rx * k; out.y = cyOff + ry * k; out.z = rz;
  }
  const _TACTICAL_QUADS = Object.freeze([
    Object.freeze({ dx: -1, dy: -1, hot: false }),
    Object.freeze({ dx: 1, dy: -1, hot: false }),
    Object.freeze({ dx: -1, dy: 1, hot: true }),
    Object.freeze({ dx: 1, dy: 1, hot: false }),
  ]);

  function hexToRgba(hex, a) {
    const alpha = clamp(Number(a) || 0, 0, 1).toFixed(3);
    if (typeof hex !== 'string') return `rgba(96,165,250,${alpha})`;
    let rgb = _HEX_RGB_CACHE.get(hex);
    if (rgb === undefined) {
      const h = hex.trim().replace('#', '');
      if (h.length === 3) {
        rgb = `${parseInt(h[0]+h[0],16)||0},${parseInt(h[1]+h[1],16)||0},${parseInt(h[2]+h[2],16)||0}`;
      } else if (h.length >= 6) {
        rgb = `${parseInt(h.slice(0,2),16)||0},${parseInt(h.slice(2,4),16)||0},${parseInt(h.slice(4,6),16)||0}`;
      } else {
        rgb = '96,165,250';
      }
      if (_HEX_RGB_CACHE.size >= 256) _HEX_RGB_CACHE.delete(_HEX_RGB_CACHE.keys().next().value);
      _HEX_RGB_CACHE.set(hex, rgb);
    }
    return `rgba(${rgb},${alpha})`;
  }

  function tintHex(hex, ratio) {
    const rMix = clamp(Number(ratio) || 0, 0, 0.85);
    if (typeof hex !== 'string') return '#facc15';
    const cacheKey = `${hex}|${rMix.toFixed(2)}`;
    const cached = _TINT_HEX_CACHE.get(cacheKey);
    if (cached !== undefined) return cached;
    const h = hex.trim().replace('#', '');
    let r = 250, g = 204, b = 21;
    if (h.length === 3) {
      r = parseInt(h[0] + h[0], 16) || 0; g = parseInt(h[1] + h[1], 16) || 0; b = parseInt(h[2] + h[2], 16) || 0;
    } else if (h.length >= 6) {
      r = parseInt(h.slice(0, 2), 16) || 0; g = parseInt(h.slice(2, 4), 16) || 0; b = parseInt(h.slice(4, 6), 16) || 0;
    }
    const nr = Math.round(r + (255 - r) * rMix), ng = Math.round(g + (255 - g) * rMix), nb = Math.round(b + (255 - b) * rMix);
    const out = '#' + ((1 << 24) + (nr << 16) + (ng << 8) + nb).toString(16).slice(1);
    if (_TINT_HEX_CACHE.size >= 128) _TINT_HEX_CACHE.delete(_TINT_HEX_CACHE.keys().next().value);
    _TINT_HEX_CACHE.set(cacheKey, out);
    return out;
  }

  function applyEase(ease, t) {
    const x = clamp(t, 0, 1);
    if (ease === 'outExpo') return x >= 1 ? 1 : 1 - Math.pow(2, -10 * x);
    if (ease === 'inExpo') return x <= 0 ? 0 : Math.pow(2, 10 * (x - 1));
    if (ease === 'outBack') {
      const c1 = 1.70158, c3 = c1 + 1;
      return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
    }
    if (ease === 'inOutQuint') return x < 0.5 ? 16 * x * x * x * x * x : 1 - Math.pow(-2 * x + 2, 5) / 2;
    if (ease === 'pulse') return Math.sin(x * Math.PI);
    return x;
  }

  // 兼容两种调用约定：
  // 1) draw(ctx, stateBag)
  // 2) draw(ctx, api, layer, rawLt, recipe, ep, opts, layerIdx)
  function resolveEnv(args) {
    const out = _ENV_RING[_envRingCursor];
    _envRingCursor = (_envRingCursor + 1) & 3;
    if (args.length <= 2 && args[1] && typeof args[1] === 'object' && ('cx' in args[1] || 'rawLt' in args[1] || 'lt' in args[1])) {
      const s = args[1];
      const layer = s.layer || _EMPTY_OBJ;
      const recipe = s.recipe || _EMPTY_OBJ;
      let ep = s.ep;
      if (!ep) {
        ep = out._fbEp;
        ep.w = s.w || 480; ep.h = s.h || 240;
        ep.fR.cx = s.fx || 96; ep.fR.cy = s.fy || 120;
        ep.tR.cx = s.cx || 360; ep.tR.cy = s.cy || 120;
      }
      const rawLt = clamp(Number(s.rawLt != null ? s.rawLt : s.lt) || 0, 0, 1);
      const lt = s.lt != null ? clamp(Number(s.lt), 0, 1.15) : clamp(applyEase(layer.ease || 'outExpo', rawLt), 0, 1.15);
      const scale = clamp(Number(layer.scale != null ? layer.scale : s.scale) || 1, 0.3, 2.5);
      const isLight = Boolean(s.isLight || (s.api && s.api.isLight));
      const isCompact = Boolean(s.isCompact || (s.api && s.api.isCompact) || (ep && ep.w > 0 && ep.w <= 430));
      const fade = s.fade != null ? s.fade : (rawLt < 0.16 ? rawLt / 0.16 : (rawLt > 0.74 ? (1 - rawLt) / 0.26 : 1));
      const alpha = s.alpha != null ? s.alpha : clamp(fade, 0, 1) * (isLight ? 0.92 : 1);
      const baseR = s.baseR || Math.max(28, Math.min(ep.tR.w || 64, ep.tR.h || 64) * 0.65) * scale;
      const cx = s.cx != null ? s.cx : (layer.anchor === 'caster' ? ep.fR.cx : (layer.anchor === 'screen' ? ep.w * 0.5 : ep.tR.cx));
      const cy = s.cy != null ? s.cy : (layer.anchor === 'caster' ? ep.fR.cy : (layer.anchor === 'screen' ? ep.h * 0.5 : ep.tR.cy));
      const col = s.col || layer.tint || (layer.color === 'secondary' ? (recipe.secondary || '#e0f2fe') : (recipe.primary || '#60a5fa'));
      const altCol = s.altCol || (layer.color === 'secondary' ? (recipe.primary || '#60a5fa') : (recipe.secondary || '#e0f2fe'));
      const radAngle = s.radAngle != null ? s.radAngle : ((Number(layer.angle) || 0) * Math.PI) / 180;
      const layerIdx = Number(s.layerIdx) || 0;
      const rawCnt = Number(s.cnt != null ? s.cnt : (layer.count || 16)) || 16;
      const cap1 = isCompact ? 16 : 36;
      const want1 = clamp(isCompact ? Math.round(rawCnt * 0.60) : rawCnt, 4, cap1);
      const cnt = (s.api && typeof s.api.allocParticles === 'function') ? Math.max(4, s.api.allocParticles(want1)) : want1;
      out.api = s.api; out.layer = layer; out.recipe = recipe; out.ep = ep;
      out.rawLt = rawLt; out.lt = lt; out.scale = scale; out.isLight = isLight; out.isCompact = isCompact;
      out.perfScale = isCompact ? 0.65 : 1;
      out.fade = fade; out.alpha = alpha; out.baseR = baseR; out.cx = cx; out.cy = cy;
      out.col = col; out.altCol = altCol; out.radAngle = radAngle; out.cnt = cnt; out.layerIdx = layerIdx;
      if (typeof s.rnd === 'function') { out.rnd = s.rnd; }
      else { out._seed = ((1907 + layerIdx * 97 + rawCnt * 13) >>> 0) || 1; out.rnd = out._defaultRnd; }
      return out;
    }
    const api = args[1] || null;
    const layer = args[2] || _EMPTY_OBJ;
    const rawLt = clamp(Number(args[3]) || 0, 0, 1);
    const recipe = args[4] || _EMPTY_OBJ;
    const ep = args[5] || _FALLBACK_EP;
    const layerIdx = Number(args[7]) || 0;
    const lt = clamp(applyEase(layer.ease || 'outExpo', rawLt), 0, 1.15);
    const scale = clamp(Number(layer.scale) || 1, 0.3, 2.5);
    const isLight = Boolean(api && api.isLight);
    const isCompact = Boolean((api && api.isCompact) || (args[6] && args[6].isCompact) || (ep && ep.w > 0 && ep.w <= 430));
    const fade = rawLt < 0.16 ? rawLt / 0.16 : (rawLt > 0.74 ? (1 - rawLt) / 0.26 : 1);
    const alpha = clamp(fade, 0, 1) * (isLight ? 0.92 : 1);
    const baseR = Math.max(28, Math.min(ep.tR.w || 64, ep.tR.h || 64) * 0.65) * scale;
    const cx = layer.anchor === 'caster' ? ep.fR.cx : (layer.anchor === 'screen' ? ep.w * 0.5 : ep.tR.cx);
    const cy = layer.anchor === 'caster' ? ep.fR.cy : (layer.anchor === 'screen' ? ep.h * 0.5 : ep.tR.cy);
    const col = layer.tint || (layer.color === 'secondary' ? (recipe.secondary || '#e0f2fe') : (recipe.primary || '#60a5fa'));
    const altCol = layer.color === 'secondary' ? (recipe.primary || '#60a5fa') : (recipe.secondary || '#e0f2fe');
    const radAngle = ((Number(layer.angle) || 0) * Math.PI) / 180;
    const rawCnt = Number(layer.count) || 16;
    const cap2 = isCompact ? 16 : 36;
    const want2 = clamp(isCompact ? Math.round(rawCnt * 0.60) : rawCnt, 4, cap2);
    const cnt = (api && typeof api.allocParticles === 'function') ? Math.max(4, api.allocParticles(want2)) : want2;
    out.api = api; out.layer = layer; out.recipe = recipe; out.ep = ep;
    out.rawLt = rawLt; out.lt = lt; out.scale = scale; out.isLight = isLight; out.isCompact = isCompact;
    out.perfScale = isCompact ? 0.65 : 1;
    out.fade = fade; out.alpha = alpha; out.baseR = baseR; out.cx = cx; out.cy = cy;
    out.col = col; out.altCol = altCol; out.radAngle = radAngle; out.cnt = cnt; out.layerIdx = layerIdx;
    out._seed = ((1907 + layerIdx * 97 + rawCnt * 13) >>> 0) || 1;
    out.rnd = out._defaultRnd;
    return out;
  }

  function drawStar4(ctx, x, y, rOuter, rInner, rot) {
    const a0 = rot || 0;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = a0 + (i * Math.PI) / 4;
      const r = i % 2 === 0 ? rOuter : rInner;
      const px = x + Math.cos(a) * r;
      const py = y + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }

  function drawPetalShape(ctx, len, wid) {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(len * 0.32, -wid, len * 0.85, -wid * 0.78, len, -wid * 0.12);
    ctx.lineTo(len * 0.84, 0);
    ctx.lineTo(len, wid * 0.12);
    ctx.bezierCurveTo(len * 0.85, wid * 0.78, len * 0.32, wid, 0, 0);
    ctx.closePath();
  }

  function emitGlow(ctx, e, x, y, r, color, alpha) {
    if (!ctx || !(r > 0) || !(alpha > 0.005)) return;
    if (e && e.api && typeof e.api.drawGlowStamp === 'function') {
      try { e.api.drawGlowStamp(ctx, x, y, r, color, alpha); return; } catch (_) {}
    }
    ctx.fillStyle = hexToRgba(color, alpha * 0.16);
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = hexToRgba(color, alpha * 0.34);
    ctx.beginPath(); ctx.arc(x, y, r * 0.58, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = hexToRgba(tintHex(color, 0.45), alpha * 0.62);
    ctx.beginPath(); ctx.arc(x, y, r * 0.26, 0, Math.PI * 2); ctx.fill();
  }

  // --------------------------------------------------------------------------
  // 18 种高辨识度程序化积木（0 shadowBlur、0 逐帧渐变、anime 级多层次打磨）
  // --------------------------------------------------------------------------
  const EXTRA_ATOMS = [
    {
      id: 'star_fall',
      label: '星辰坠落',
      tip: '群星斜坠尾迹与四角星爆',
      defaultAnchor: 'target',
      defaultCount: 12,
      defaultScale: 1.15,
      defaultBlend: 'lighter',
      draw: function (ctx) {
        const e = resolveEnv(arguments);
        const n = clamp(Math.round(e.cnt * 0.65), 4, 14);
        const dirAng = e.radAngle + Math.PI * 0.68;
        const dx = Math.cos(dirAng), dy = Math.sin(dirAng);
        ctx.lineCap = 'round';
        for (let i = 0; i < n; i++) {
          const delay = (i / n) * 0.42;
          const p = clamp((e.rawLt - delay) / 0.58, 0, 1);
          const r1 = e.rnd(), r2 = e.rnd(), r3 = e.rnd(), r4 = e.rnd();
          if (p <= 0 || p >= 1) continue;
          const ox = e.cx + (r1 - 0.5) * e.baseR * 2.5;
          const oy = e.cy + (r2 - 0.5) * e.baseR * 1.15;
          const travel = e.baseR * (2.6 + r3 * 1.15);
          const sx = ox - dx * travel * (1 - p);
          const sy = oy - dy * travel * (1 - p);
          const tailLen = e.baseR * (0.65 + r4 * 0.5) * (1 - p * 0.4);
          const pa = clamp(p < 0.18 ? p / 0.18 : (1 - p) / 0.82, 0, 1) * e.alpha;
          const sCol = i % 2 === 0 ? e.col : e.altCol;
          // 三层流星尾迹
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(sx - dx * tailLen, sy - dy * tailLen);
          ctx.strokeStyle = hexToRgba(sCol, pa * 0.34);
          ctx.lineWidth = Math.max(4.5, (8.2 - p * 3.4) * e.scale);
          ctx.stroke();
          ctx.strokeStyle = hexToRgba(sCol, pa * 0.86);
          ctx.lineWidth = Math.max(2.0, (3.8 - p * 1.6) * e.scale);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(sx - dx * tailLen * 0.55, sy - dy * tailLen * 0.55);
          ctx.strokeStyle = hexToRgba('#ffffff', pa * 0.94);
          ctx.lineWidth = Math.max(1.1, 1.8 * e.scale);
          ctx.stroke();

          const starR = (6 + (i % 3) * 2.8) * e.scale * (1 - p * 0.32);
          drawStar4(ctx, sx, sy, starR, starR * 0.24, e.rawLt * 6 + i);
          ctx.fillStyle = hexToRgba('#ffffff', pa * 0.96);
          ctx.fill();

          if (p > 0.68) {
            const bp = (p - 0.68) / 0.32;
            const ringR = e.baseR * 0.48 * bp;
            emitGlow(ctx, e, ox, oy, ringR * 0.9, sCol, (1 - bp) * pa * 0.6);
            ctx.beginPath();
            ctx.arc(ox, oy, ringR, 0, Math.PI * 2);
            ctx.strokeStyle = hexToRgba(e.altCol, (1 - bp) * pa * 0.85);
            ctx.lineWidth = Math.max(1.2, 2.8 * e.scale * (1 - bp));
            ctx.stroke();
          }
        }
      },
    },
    {
      id: 'ink_slash',
      label: '水墨狂草斩',
      tip: '飞白毛笔狂草弧斩与墨点飞溅',
      defaultAnchor: 'target',
      defaultCount: 16,
      defaultScale: 1.2,
      defaultBlend: 'source-over',
      draw: function (ctx) {
        const e = resolveEnv(arguments);
        const p = clamp(e.lt, 0, 1);
        const sweep = e.baseR * (1.32 + p * 0.48);
        ctx.save();
        ctx.translate(e.cx, e.cy);
        ctx.rotate(e.radAngle - 0.32);
        ctx.lineCap = 'round';

        // 宣纸外晕墨影
        ctx.beginPath();
        ctx.moveTo(-sweep * 1.06, sweep * 0.24);
        ctx.quadraticCurveTo(-sweep * 0.08, -sweep * 0.72, sweep * 1.06, -sweep * 0.14);
        ctx.quadraticCurveTo(-sweep * 0.04, -sweep * 0.2, -sweep * 1.06, sweep * 0.24);
        ctx.fillStyle = hexToRgba('#090d16', e.alpha * 0.35);
        ctx.fill();

        // 主墨锋（粗黑实底 + 顿笔收锋）
        ctx.beginPath();
        ctx.moveTo(-sweep, sweep * 0.22);
        ctx.quadraticCurveTo(-sweep * 0.1, -sweep * 0.64, sweep, -sweep * 0.16);
        ctx.quadraticCurveTo(-sweep * 0.05, -sweep * 0.22, -sweep, sweep * 0.22);
        ctx.fillStyle = hexToRgba('#0f172a', e.alpha * 0.94);
        ctx.fill();

        // 飞白干笔副锋（朱砂/金箔/宣白交错，390px 窄屏精简笔触层数）
        const brushLayers = e.isCompact ? 3 : 4;
        for (let b = 0; b < brushLayers; b++) {
          const off = (b - 1.5) * 6.5 * e.scale;
          ctx.beginPath();
          ctx.moveTo(-sweep * (0.92 - b * 0.04), sweep * 0.18 + off);
          ctx.quadraticCurveTo(0, -sweep * (0.52 - b * 0.06) + off, sweep * (0.98 - b * 0.03), -sweep * 0.14 + off * 0.45);
          const strokeC = b === 1 ? e.altCol : (b === 2 ? '#ffffff' : e.col);
          ctx.strokeStyle = hexToRgba(strokeC, e.alpha * (b === 1 ? 0.94 : (b === 2 ? 0.72 : 0.78)));
          ctx.lineWidth = Math.max(1.1, (3.4 - b * 0.6) * e.scale);
          ctx.stroke();
        }
        drawStar4(ctx, sweep * 0.96, -sweep * 0.14, 11 * e.scale * (1 - p * 0.25), 2.2 * e.scale, 0.32);
        ctx.fillStyle = hexToRgba('#ffffff', e.alpha * 0.92);
        ctx.fill();

        // 墨点与拉伸泼墨飞溅
        const drops = e.isCompact ? clamp(e.cnt, 4, 10) : clamp(e.cnt, 6, 18);
        for (let i = 0; i < drops; i++) {
          const a = (e.rnd() - 0.5) * 2.2;
          const d = e.baseR * (0.35 + e.rnd() * 1.2) * clamp(p * 1.22, 0, 1);
          const rx = Math.cos(a) * d;
          const ry = Math.sin(a) * d * 0.75;
          const r = (1.6 + e.rnd() * 3.8) * e.scale * (1 - e.rawLt * 0.32);
          ctx.fillStyle = hexToRgba(i % 4 === 0 ? e.altCol : (i % 5 === 0 ? e.col : '#111827'), e.alpha * 0.88);
          ctx.beginPath();
          ctx.ellipse(rx, ry, r * 1.65, r * 0.72, a, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      },
    },
    {
      id: 'fate_thread',
      label: '因果红线',
      tip: '命运丝线缠绕绷紧与断弦闪光',
      defaultAnchor: 'from_to',
      defaultCount: 10,
      defaultScale: 1.0,
      defaultBlend: 'lighter',
      draw: function (ctx) {
        const e = resolveEnv(arguments);
        const sx = e.ep.fR.cx, sy = e.ep.fR.cy, ex = e.ep.tR.cx, ey = e.ep.tR.cy;
        const n = clamp(Math.round(e.cnt * 0.65), 5, 11);
        const tighten = clamp(e.lt, 0, 1);
        const slack = (1 - tighten) * e.baseR * 1.15;
        const snap = e.rawLt > 0.64;
        // 起点与落点因果光晕
        emitGlow(ctx, e, sx, sy, e.baseR * 0.65, e.col, e.alpha * 0.42);
        emitGlow(ctx, e, ex, ey, e.baseR * 1.05, e.col, e.alpha * 0.62);
        ctx.lineCap = 'round';
        // 主束因果红线（三层：外泛光 + 亮丝 + 白光高光）
        for (let i = 0; i < n; i++) {
          const spread = (i - (n - 1) * 0.5) / Math.max(1, n - 1);
          const mx = (sx + ex) * 0.5 + spread * e.baseR * 0.48;
          const my = (sy + ey) * 0.5 + spread * (slack * 1.35 + e.baseR * 0.28) + Math.sin(e.rawLt * 12 + i) * 5 * (1 - tighten);
          const tCol = i % 3 === 0 ? e.altCol : e.col;
          ctx.beginPath();
          ctx.moveTo(sx, sy + spread * 16 * e.scale);
          ctx.quadraticCurveTo(mx, my, ex, ey + spread * 22 * e.scale);
          ctx.strokeStyle = hexToRgba(tCol, e.alpha * (snap ? 0.28 : 0.42));
          ctx.lineWidth = Math.max(4.2, 6.2 * e.scale);
          ctx.stroke();
          ctx.strokeStyle = hexToRgba(tCol, e.alpha * (snap ? 0.72 : 0.96));
          ctx.lineWidth = Math.max(1.4, (i % 2 === 0 ? 2.4 : 1.6) * e.scale);
          ctx.stroke();
          if (i % 2 === 0) {
            ctx.strokeStyle = hexToRgba('#ffffff', e.alpha * 0.72);
            ctx.lineWidth = 0.9;
            ctx.stroke();
          }
        }
        // 斜向封锁丝线（四周拉紧至因果结）
        const lockDirs = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
        for (let k = 0; k < lockDirs.length; k++) {
          const [dx, dy] = lockDirs[k];
          const lx = ex + dx * e.baseR * 1.35, ly = ey + dy * e.baseR * 1.05;
          ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(ex, ey);
          ctx.strokeStyle = hexToRgba(e.col, e.alpha * 0.55); ctx.lineWidth = Math.max(1.2, 1.8 * e.scale); ctx.stroke();
        }
        // 目标双环因果结 + 4 节点星芒
        const knotR = e.baseR * (0.42 + (1 - tighten) * 0.36);
        ctx.beginPath(); ctx.arc(ex, ey, knotR, 0, Math.PI * 2);
        ctx.strokeStyle = hexToRgba(e.col, e.alpha * 0.42); ctx.lineWidth = Math.max(5, 7 * e.scale); ctx.stroke();
        ctx.strokeStyle = hexToRgba(e.col, e.alpha * 0.96); ctx.lineWidth = Math.max(2.0, 3.2 * e.scale); ctx.stroke();
        ctx.beginPath(); ctx.arc(ex, ey, knotR * 0.68, e.rawLt * 3, e.rawLt * 3 + Math.PI * 1.65);
        ctx.strokeStyle = hexToRgba('#ffffff', e.alpha * 0.9); ctx.lineWidth = Math.max(1.3, 2.0 * e.scale); ctx.stroke();
        for (let k = 0; k < 4; k++) {
          const ka = (k / 4) * Math.PI * 2 + e.rawLt * 2;
          drawStar4(ctx, ex + Math.cos(ka) * knotR, ey + Math.sin(ka) * knotR, 6.5 * e.scale, 1.8 * e.scale, ka);
          ctx.fillStyle = hexToRgba('#ffffff', e.alpha * 0.92);
          ctx.fill();
        }
        // 断弦中心星爆
        const sp = snap ? (e.rawLt - 0.64) / 0.36 : 0;
        const sr = e.baseR * (snap ? (1.18 - sp * 0.42) : 0.48);
        emitGlow(ctx, e, ex, ey, sr * 0.95, e.altCol, (snap ? (1 - sp * 0.5) : 0.48) * e.alpha * 0.82);
        drawStar4(ctx, ex, ey, sr, sr * 0.14, 0.35 + e.rawLt);
        ctx.fillStyle = hexToRgba('#ffffff', (snap ? (1 - sp * 0.45) : 0.72) * e.alpha * 0.96);
        ctx.fill();
      },
    },
    {
      id: 'glitch_matrix',
      label: '数字矩阵',
      tip: '赛博扫描线与RGB错位像素撕裂',
      defaultAnchor: 'target',
      defaultCount: 18,
      defaultScale: 1.05,
      defaultBlend: 'lighter',
      draw: function (ctx) {
        const e = resolveEnv(arguments);
        const stepSeed = Math.floor(e.rawLt * 15);
        resetPrng(5309 + e.layerIdx * 41 + stepSeed * 73);
        const areaW = e.layer.anchor === 'screen' ? e.ep.w * 0.88 : e.baseR * 2.5;
        const areaH = e.layer.anchor === 'screen' ? e.ep.h * 0.76 : e.baseR * 1.95;
        const bars = e.isCompact ? clamp(e.cnt, 4, 12) : clamp(e.cnt, 6, 22);
        // 赛博扫描框角标
        const hw = areaW * 0.46, hh = areaH * 0.44, corner = Math.min(16, hw * 0.25) * e.scale;
        ctx.strokeStyle = hexToRgba(e.altCol, e.alpha * 0.62);
        ctx.lineWidth = Math.max(1.2, 1.8 * e.scale);
        ctx.beginPath();
        ctx.moveTo(e.cx - hw, e.cy - hh + corner); ctx.lineTo(e.cx - hw, e.cy - hh); ctx.lineTo(e.cx - hw + corner, e.cy - hh);
        ctx.moveTo(e.cx + hw - corner, e.cy - hh); ctx.lineTo(e.cx + hw, e.cy - hh); ctx.lineTo(e.cx + hw, e.cy - hh + corner);
        ctx.moveTo(e.cx - hw, e.cy + hh - corner); ctx.lineTo(e.cx - hw, e.cy + hh); ctx.lineTo(e.cx - hw + corner, e.cy + hh);
        ctx.moveTo(e.cx + hw - corner, e.cy + hh); ctx.lineTo(e.cx + hw, e.cy + hh); ctx.lineTo(e.cx + hw, e.cy + hh - corner);
        ctx.stroke();
        // RGB 三色错位撕裂条
        for (let i = 0; i < bars; i++) {
          const bw = (14 + nextPrng() * 46) * e.scale;
          const bh = (2.2 + nextPrng() * 6.5) * e.scale;
          const bx = e.cx + (nextPrng() - 0.5) * areaW - bw * 0.5;
          const by = e.cy + (nextPrng() - 0.5) * areaH - bh * 0.5;
          const shift = (nextPrng() - 0.5) * 12 * e.scale;
          ctx.strokeStyle = hexToRgba(e.col, e.alpha * 0.68);
          ctx.lineWidth = bh;
          ctx.beginPath(); ctx.moveTo(bx - shift, by + bh * 0.5); ctx.lineTo(bx - shift + bw, by + bh * 0.5); ctx.stroke();
          ctx.strokeStyle = hexToRgba(e.altCol, e.alpha * 0.68);
          ctx.lineWidth = bh * 0.78;
          ctx.beginPath(); ctx.moveTo(bx + shift, by + 1 + bh * 0.39); ctx.lineTo(bx + shift + bw * 0.8, by + 1 + bh * 0.39); ctx.stroke();
          if (i % 4 === 0) {
            const hw = Math.max(1.2, bh * 0.3);
            ctx.strokeStyle = hexToRgba('#ffffff', e.alpha * 0.85);
            ctx.lineWidth = hw;
            ctx.beginPath(); ctx.moveTo(bx, by + bh * 0.25 + hw * 0.5); ctx.lineTo(bx + bw * 0.45, by + bh * 0.25 + hw * 0.5); ctx.stroke();
          }
        }
        // 纵向矩阵数据雨条 + 亮白头点
        const cols = e.isCompact ? clamp(Math.round(bars * 0.45), 3, 6) : clamp(Math.round(bars * 0.5), 4, 10);
        for (let c = 0; c < cols; c++) {
          const lx = e.cx + ((c + 0.5) / cols - 0.5) * areaW;
          const drop = ((e.rawLt * 2.3 + (c * 0.23)) % 1) * areaH - areaH * 0.5;
          const lh = (16 + (c % 3) * 10) * e.scale;
          const lw = Math.max(1.8, 2.6 * e.scale);
          ctx.strokeStyle = hexToRgba(c % 2 === 0 ? e.altCol : e.col, e.alpha * 0.62);
          ctx.lineWidth = lw;
          ctx.beginPath(); ctx.moveTo(lx + lw * 0.5, e.cy + drop); ctx.lineTo(lx + lw * 0.5, e.cy + drop + lh); ctx.stroke();
          ctx.fillStyle = hexToRgba('#ffffff', e.alpha * 0.95);
          ctx.beginPath(); ctx.arc(lx + lw * 0.5, e.cy + drop + lh - 1.5, Math.max(1.4, lw * 0.55), 0, TAU); ctx.fill();
        }
      },
    },
    {
      id: 'phantom_echo',
      label: '幻影分身',
      tip: '多方位残影合围与交汇瞬斩',
      defaultAnchor: 'target',
      defaultCount: 6,
      defaultScale: 1.05,
      defaultBlend: 'lighter',
      draw: function (ctx) {
        const e = resolveEnv(arguments);
        const n = clamp(Math.round(e.cnt * 0.5), 4, 7);
        const p = clamp(e.lt, 0, 1);
        const orbitR = e.baseR * (1.58 - p * 0.82);
        // 环绕残影轨道暗光圈
        ctx.beginPath();
        ctx.ellipse(e.cx, e.cy, orbitR, orbitR * 0.72, 0, 0, Math.PI * 2);
        ctx.strokeStyle = hexToRgba(e.col, e.alpha * 0.36);
        ctx.lineWidth = Math.max(1.6, 2.6 * e.scale);
        ctx.stroke();
        ctx.lineCap = 'round';
        for (let i = 0; i < n; i++) {
          const ang = e.radAngle + (i / n) * Math.PI * 2 + p * 0.85;
          const gx = e.cx + Math.cos(ang) * orbitR;
          const gy = e.cy + Math.sin(ang) * orbitR * 0.72;
          const ga = e.alpha * (0.62 + 0.36 * (1 - Math.abs(p - 0.5) * 1.4));
          const rw = e.baseR * 0.32, rh = e.baseR * 0.62;
          const cCol = i % 2 === 0 ? e.col : e.altCol;
          emitGlow(ctx, e, gx, gy, rw * 1.5, cCol, ga * 0.5);
          // 锐利分身疾刃剪影
          ctx.save();
          ctx.translate(gx, gy);
          ctx.rotate(ang + Math.PI * 0.5);
          ctx.beginPath();
          ctx.moveTo(0, -rh);
          ctx.lineTo(rw, -rh * 0.12);
          ctx.lineTo(rw * 0.45, rh);
          ctx.lineTo(0, rh * 0.62);
          ctx.lineTo(-rw * 0.45, rh);
          ctx.lineTo(-rw, -rh * 0.12);
          ctx.closePath();
          ctx.fillStyle = hexToRgba(cCol, ga * 0.76);
          ctx.fill();
          ctx.strokeStyle = hexToRgba('#ffffff', ga * 0.95);
          ctx.lineWidth = Math.max(1.4, 2.0 * e.scale);
          ctx.stroke();
          ctx.restore();
          // 交汇贯穿三层斩线
          if (p > 0.22) {
            ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(e.cx, e.cy);
            ctx.strokeStyle = hexToRgba(cCol, ga * 0.46);
            ctx.lineWidth = Math.max(4.5, 7.2 * e.scale * (1 - p * 0.3));
            ctx.stroke();
            ctx.strokeStyle = hexToRgba(cCol, ga * 0.92);
            ctx.lineWidth = Math.max(2.0, 3.2 * e.scale * (1 - p * 0.32));
            ctx.stroke();
            ctx.strokeStyle = hexToRgba('#ffffff', ga * 0.96);
            ctx.lineWidth = Math.max(1.1, 1.8 * e.scale * (1 - p * 0.35));
            ctx.stroke();
          }
        }
        if (p > 0.32) {
          const sp = (p - 0.32) / 0.68;
          const sr = e.baseR * (1.16 - sp * 0.38);
          emitGlow(ctx, e, e.cx, e.cy, sr * 1.05, e.altCol, (1 - sp * 0.45) * e.alpha * 0.85);
          drawStar4(ctx, e.cx, e.cy, sr, sr * 0.16, p * 2.5);
          ctx.fillStyle = hexToRgba('#ffffff', (1 - sp * 0.4) * e.alpha * 0.98);
          ctx.fill();
        }
      },
    },
    {
      id: 'gear_clock',
      label: '机械齿轮阵',
      tip: '双咬合旋转齿轮与时钟指针扫掠',
      defaultAnchor: 'target',
      defaultCount: 12,
      defaultScale: 1.15,
      defaultBlend: 'lighter',
      draw: function (ctx) {
        const e = resolveEnv(arguments);
        const rMain = e.baseR * (0.86 + Math.sin(clamp(e.rawLt, 0, 1) * Math.PI) * 0.22);
        const teeth = clamp(e.cnt, 8, 16);
        const rot = e.radAngle + e.rawLt * Math.PI * 1.5;

        function drawGear(gx, gy, r, nTeeth, angle, color, lw) {
          ctx.save();
          ctx.translate(gx, gy);
          ctx.rotate(angle);
          ctx.beginPath();
          const rOut = r * 1.12, rIn = r * 0.92;
          for (let i = 0; i < nTeeth; i++) {
            const a0 = (i / nTeeth) * Math.PI * 2;
            const a1 = ((i + 0.35) / nTeeth) * Math.PI * 2;
            const a2 = ((i + 0.5) / nTeeth) * Math.PI * 2;
            const a3 = ((i + 0.85) / nTeeth) * Math.PI * 2;
            if (i === 0) ctx.moveTo(Math.cos(a0) * rIn, Math.sin(a0) * rIn);
            ctx.lineTo(Math.cos(a0) * rOut, Math.sin(a0) * rOut);
            ctx.lineTo(Math.cos(a1) * rOut, Math.sin(a1) * rOut);
            ctx.lineTo(Math.cos(a2) * rIn, Math.sin(a2) * rIn);
            ctx.lineTo(Math.cos(a3) * rIn, Math.sin(a3) * rIn);
          }
          ctx.closePath();
          ctx.fillStyle = hexToRgba(color, e.alpha * 0.12);
          ctx.fill();
          ctx.strokeStyle = hexToRgba(color, e.alpha * 0.92);
          ctx.lineWidth = lw;
          ctx.stroke();
          ctx.beginPath(); ctx.arc(0, 0, r * 0.58, 0, Math.PI * 2); ctx.stroke();
          ctx.beginPath(); ctx.arc(0, 0, r * 0.22, 0, Math.PI * 2); ctx.stroke();
          for (let k = 0; k < 4; k++) {
            const ka = (k * Math.PI) / 2;
            ctx.beginPath();
            ctx.moveTo(Math.cos(ka) * r * 0.22, Math.sin(ka) * r * 0.22);
            ctx.lineTo(Math.cos(ka) * r * 0.58, Math.sin(ka) * r * 0.58);
            ctx.stroke();
          }
          ctx.restore();
        }

        drawGear(e.cx, e.cy, rMain, teeth, rot, e.col, Math.max(1.5, 2.4 * e.scale));
        drawGear(e.cx + rMain * 0.96, e.cy - rMain * 0.68, rMain * 0.54, Math.max(6, Math.round(teeth * 0.6)), -rot * 1.6, e.altCol, Math.max(1.2, 1.9 * e.scale));
        drawGear(e.cx - rMain * 0.88, e.cy + rMain * 0.62, rMain * 0.4, Math.max(6, Math.round(teeth * 0.5)), rot * 2.1, e.altCol, Math.max(1.1, 1.6 * e.scale));

        // 指针扫掠 + 扫掠光弧 + 中心轴星闪
        ctx.save();
        ctx.translate(e.cx, e.cy);
        const hAng = -Math.PI * 0.5 + e.lt * Math.PI * 0.8;
        const mAng = -Math.PI * 0.5 + e.lt * Math.PI * 3.4;
        ctx.beginPath();
        ctx.arc(0, 0, rMain * 0.78, mAng - 0.65, mAng);
        ctx.strokeStyle = hexToRgba(e.altCol, e.alpha * 0.52);
        ctx.lineWidth = Math.max(2.5, 4.5 * e.scale);
        ctx.stroke();
        ctx.strokeStyle = hexToRgba('#ffffff', e.alpha * 0.96);
        ctx.lineCap = 'round';
        ctx.lineWidth = Math.max(1.8, 2.8 * e.scale);
        ctx.beginPath();
        ctx.moveTo(0, 0); ctx.lineTo(Math.cos(hAng) * rMain * 0.48, Math.sin(hAng) * rMain * 0.48);
        ctx.moveTo(0, 0); ctx.lineTo(Math.cos(mAng) * rMain * 0.8, Math.sin(mAng) * rMain * 0.8);
        ctx.stroke();
        drawStar4(ctx, 0, 0, rMain * 0.22, rMain * 0.06, rot);
        ctx.fillStyle = hexToRgba('#ffffff', e.alpha * 0.95); ctx.fill();
        ctx.restore();
      },
    },
    {
      id: 'holy_lance',
      label: '圣枪穿刺',
      tip: '翼状光枪贯体穿刺与同心圣环',
      defaultAnchor: 'from_to',
      defaultCount: 12,
      defaultScale: 1.2,
      defaultBlend: 'lighter',
      draw: function (ctx) {
        const e = resolveEnv(arguments);
        const sx = e.layer.anchor === 'target' ? e.cx - e.baseR * 1.4 : e.ep.fR.cx;
        const sy = e.layer.anchor === 'target' ? e.cy - e.baseR * 2.1 : e.ep.fR.cy;
        const ex = e.ep.tR.cx, ey = e.ep.tR.cy;
        const ang = Math.atan2(ey - sy, ex - sx);
        const p = clamp(e.lt, 0, 1);
        const tipX = sx + (ex - sx) * clamp(p * 1.25, 0, 1.08);
        const tipY = sy + (ey - sy) * clamp(p * 1.25, 0, 1.08);
        const len = Math.max(e.baseR * 2.3, Math.hypot(ex - sx, ey - sy) * 0.78);

        emitGlow(ctx, e, tipX, tipY, e.baseR * 0.78, e.altCol, e.alpha * 0.65);
        ctx.save();
        ctx.translate(tipX, tipY);
        ctx.rotate(ang);
        // 三层枪身光轴
        ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-len, 0); ctx.lineTo(0, 0);
        ctx.strokeStyle = hexToRgba(e.col, e.alpha * 0.32); ctx.lineWidth = Math.max(10, 20 * e.scale); ctx.stroke();
        ctx.strokeStyle = hexToRgba(e.col, e.alpha * 0.85); ctx.lineWidth = Math.max(5, 11 * e.scale); ctx.stroke();
        ctx.strokeStyle = hexToRgba('#ffffff', e.alpha * 0.97); ctx.lineWidth = Math.max(2, 4 * e.scale); ctx.stroke();

        // 圣枪菱形枪尖与羽翼护手
        const headL = e.baseR * 0.84;
        const headW = e.baseR * 0.28;
        ctx.beginPath();
        ctx.moveTo(headL * 0.48, 0);
        ctx.lineTo(-headL * 0.65, -headW);
        ctx.lineTo(-headL * 0.34, 0);
        ctx.lineTo(-headL * 0.65, headW);
        ctx.closePath();
        ctx.fillStyle = hexToRgba(e.altCol, e.alpha * 0.95);
        ctx.fill();
        ctx.strokeStyle = hexToRgba('#ffffff', e.alpha * 0.94);
        ctx.lineWidth = 1.4;
        ctx.stroke();

        // 音爆穿刺气旋圣环
        for (let r = 0; r < 3; r++) {
          const rx = -headL * (0.4 + r * 0.56);
          const ry = headW * (1.25 + r * 0.52) * (0.62 + p * 0.52);
          ctx.beginPath();
          ctx.ellipse(rx, 0, ry * 0.26, ry, 0, 0, Math.PI * 2);
          ctx.strokeStyle = hexToRgba(r === 0 ? '#ffffff' : e.altCol, e.alpha * (0.88 - r * 0.2));
          ctx.lineWidth = Math.max(1.3, 2.4 * e.scale);
          ctx.stroke();
        }
        drawStar4(ctx, headL * 0.42, 0, e.baseR * 0.42, e.baseR * 0.1, 0);
        ctx.fillStyle = hexToRgba('#ffffff', e.alpha * 0.96);
        ctx.fill();
        ctx.restore();
      },
    },
    {
      id: 'thunder_storm',
      label: '雷暴领域',
      tip: '多道落雷轰击与地表电弧牢笼',
      defaultAnchor: 'target',
      defaultCount: 16,
      defaultScale: 1.15,
      defaultBlend: 'lighter',
      draw: function (ctx) {
        const e = resolveEnv(arguments);
        const bolts = e.isCompact ? clamp(Math.round(e.cnt * 0.25), 2, 3) : clamp(Math.round(e.cnt * 0.35), 3, 6);
        const frameSeed = Math.floor(e.rawLt * 15);
        resetPrng(7411 + e.layerIdx * 59 + frameSeed * 37);
        const topY = Math.max(0, e.cy - e.baseR * 2.5);
        const segs = e.isCompact ? 4 : 6;
        const midSeg = Math.max(1, segs >> 1);

        for (let b = 0; b < bolts; b++) {
          const tx = e.cx + (b - (bolts - 1) * 0.5) * e.baseR * 0.65 + (nextPrng() - 0.5) * 14;
          const ty = e.cy + (nextPrng() - 0.5) * e.baseR * 0.4;
          const sx = tx + (nextPrng() - 0.5) * e.baseR * 0.9;
          const bCol = b % 2 === 0 ? e.col : e.altCol;
          let midX = sx, midY = topY;
          ctx.beginPath();
          ctx.moveTo(sx, topY);
          for (let s = 1; s < segs; s++) {
            const f = s / segs;
            const px = sx + (tx - sx) * f + (nextPrng() - 0.5) * 26 * e.scale;
            const py = topY + (ty - topY) * f;
            if (s === midSeg) { midX = px; midY = py; }
            ctx.lineTo(px, py);
          }
          ctx.lineTo(tx, ty);
          ctx.lineJoin = 'miter';
          ctx.strokeStyle = hexToRgba(bCol, e.alpha * 0.32); ctx.lineWidth = Math.max(7, 13 * e.scale); ctx.stroke();
          ctx.strokeStyle = hexToRgba(bCol, e.alpha * 0.82); ctx.lineWidth = Math.max(3.5, 6.8 * e.scale); ctx.stroke();
          ctx.strokeStyle = hexToRgba('#ffffff', e.alpha * 0.96); ctx.lineWidth = Math.max(1.3, 2.2 * e.scale); ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(midX, midY);
          ctx.lineTo(midX + (nextPrng() - 0.5) * 38 * e.scale, midY + 26 * e.scale);
          ctx.strokeStyle = hexToRgba('#ffffff', e.alpha * 0.72); ctx.lineWidth = Math.max(1, 1.5 * e.scale); ctx.stroke();
          emitGlow(ctx, e, tx, ty, 16 * e.scale, bCol, e.alpha * 0.45);
          drawStar4(ctx, tx, ty, 9 * e.scale, 2.4 * e.scale, e.rawLt * 6 + b);
          ctx.fillStyle = hexToRgba('#ffffff', e.alpha * 0.92); ctx.fill();
        }
        // 地表双层高压电环
        const groundR = e.baseR * (0.72 + e.lt * 0.68);
        const gy = e.cy + e.baseR * 0.25;
        emitGlow(ctx, e, e.cx, gy, groundR * 0.72, e.col, e.alpha * 0.45);
        ctx.beginPath(); ctx.ellipse(e.cx, gy, groundR, groundR * 0.32, 0, 0, Math.PI * 2);
        ctx.strokeStyle = hexToRgba(e.altCol, e.alpha * 0.86); ctx.lineWidth = Math.max(1.8, 3.2 * e.scale); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(e.cx, gy, groundR * 0.65, groundR * 0.21, 0, 0, Math.PI * 2);
        ctx.strokeStyle = hexToRgba('#ffffff', e.alpha * 0.75); ctx.lineWidth = Math.max(1.1, 1.8 * e.scale); ctx.stroke();
      },
    },
    {
      id: 'sakura_vortex',
      label: '花瓣旋涡',
      tip: '螺旋上升风带与漫天飞舞花瓣',
      defaultAnchor: 'target',
      defaultCount: 24,
      defaultScale: 1.1,
      defaultBlend: 'lighter',
      draw: function (ctx) {
        const e = resolveEnv(arguments);
        ctx.lineCap = 'round';
        // 3 条双层螺旋风带
        for (let w = 0; w < 3; w++) {
          ctx.beginPath();
          for (let s = 0; s <= 18; s++) {
            const u = s / 18;
            const ang = u * Math.PI * 3.2 + e.rawLt * Math.PI * 3.5 + (w * Math.PI * 2) / 3;
            const rad = e.baseR * (0.32 + u * 0.88);
            const px = e.cx + Math.cos(ang) * rad;
            const py = e.cy + e.baseR * 0.65 - u * e.baseR * 1.85 + Math.sin(ang) * rad * 0.22;
            if (s === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
          }
          ctx.strokeStyle = hexToRgba(w === 0 ? e.altCol : e.col, e.alpha * 0.28);
          ctx.lineWidth = Math.max(3.6, 6.2 * e.scale);
          ctx.stroke();
          ctx.strokeStyle = hexToRgba(w === 0 ? '#ffffff' : e.altCol, e.alpha * 0.68);
          ctx.lineWidth = Math.max(1.2, 2.0 * e.scale);
          ctx.stroke();
        }
        // 真实缺口樱花瓣 + 3D 翻滚
        const n = clamp(e.cnt, 8, 26);
        for (let i = 0; i < n; i++) {
          const u = (e.rnd() + e.rawLt * (0.7 + e.rnd() * 0.5)) % 1;
          const ang = i * 1.15 + e.rawLt * Math.PI * 4;
          const rad = e.baseR * (0.28 + u * 1.08);
          const px = e.cx + Math.cos(ang) * rad;
          const py = e.cy + e.baseR * 0.72 - u * e.baseR * 2.0;
          const sz = (5.2 + (i % 3) * 2.2) * e.scale;
          const flip = 0.4 + 0.6 * Math.abs(Math.cos(e.rawLt * 7 + i));
          ctx.save();
          ctx.translate(px, py);
          ctx.rotate(ang + e.rawLt * 5);
          ctx.scale(1, flip);
          drawPetalShape(ctx, sz * 1.35, sz * 0.65);
          ctx.fillStyle = hexToRgba(i % 3 === 0 ? '#ffffff' : (i % 2 === 0 ? e.col : e.altCol), e.alpha * 0.92);
          ctx.fill();
          ctx.restore();
        }
      },
    },
    {
      id: 'blood_moon',
      label: '血月降临',
      tip: '绯红蚀月升起与仪式光环脉动',
      defaultAnchor: 'target',
      defaultCount: 14,
      defaultScale: 1.25,
      defaultBlend: 'source-over',
      draw: function (ctx) {
        const e = resolveEnv(arguments);
        const p = clamp(e.lt, 0, 1);
        const mx = e.cx;
        const my = e.cy - e.baseR * (0.2 + p * 0.35);
        const r = e.baseR * (0.68 + p * 0.36);

        emitGlow(ctx, e, mx, my, r * 2.0, e.col, e.alpha * 0.72);
        ctx.beginPath(); ctx.arc(mx, my, r * 1.12, 0, Math.PI * 2);
        ctx.strokeStyle = hexToRgba(e.col, e.alpha * 0.34); ctx.lineWidth = Math.max(4, 7.5 * e.scale); ctx.stroke();
        ctx.beginPath(); ctx.arc(mx, my, r, 0, Math.PI * 2);
        ctx.fillStyle = hexToRgba(e.col, e.alpha * 0.82); ctx.fill();
        ctx.strokeStyle = hexToRgba(e.altCol, e.alpha * 0.94); ctx.lineWidth = Math.max(1.8, 3.2 * e.scale); ctx.stroke();

        const eclipseOff = r * (0.55 - p * 0.28);
        const ex = mx + eclipseOff, ey = my - eclipseOff * 0.35;
        ctx.beginPath(); ctx.arc(ex, ey, r * 0.84, 0, Math.PI * 2);
        ctx.fillStyle = hexToRgba('#09050c', e.alpha * 0.80); ctx.fill();
        ctx.strokeStyle = hexToRgba(e.altCol, e.alpha * 0.55); ctx.lineWidth = Math.max(1.1, 1.8 * e.scale); ctx.stroke();

        if (!e.isCompact) {
          ctx.beginPath(); ctx.ellipse(mx, my, r * 1.42, r * 0.34, e.radAngle - 0.26, 0, Math.PI * 2);
          ctx.strokeStyle = hexToRgba(e.altCol, e.alpha * 0.48); ctx.lineWidth = Math.max(1.2, 2.0 * e.scale); ctx.stroke();
        }
        drawStar4(ctx, mx, my, r * 1.52, r * 0.09, e.radAngle * 0.25);
        ctx.fillStyle = hexToRgba(e.altCol, e.alpha * 0.66); ctx.fill();
        drawStar4(ctx, mx - r * 0.58, my + r * 0.22, r * 0.42, r * 0.06, p * 1.4);
        ctx.fillStyle = hexToRgba('#ffffff', e.alpha * 0.90); ctx.fill();
      },
    },
    {
      id: 'note_pulse',
      label: '音符律动',
      tip: '五线谱波浪与跳动音符节拍爆裂',
      defaultAnchor: 'from_to',
      defaultCount: 12,
      defaultScale: 1.05,
      defaultBlend: 'lighter',
      draw: function (ctx) {
        const e = resolveEnv(arguments);
        const sx = e.layer.anchor === 'target' ? e.cx - e.baseR * 1.4 : e.ep.fR.cx;
        const sy = e.layer.anchor === 'target' ? e.cy : e.ep.fR.cy;
        const ex = e.ep.tR.cx, ey = e.ep.tR.cy;

        // 流动五线谱丝带（5 线层次）
        for (let l = -2; l <= 2; l++) {
          ctx.beginPath();
          for (let s = 0; s <= 16; s++) {
            const u = s / 16;
            const px = sx + (ex - sx) * u;
            const py = sy + (ey - sy) * u + l * 4.8 * e.scale + Math.sin(u * Math.PI * 3 - e.rawLt * 10) * 9 * e.scale;
            if (s === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
          }
          ctx.strokeStyle = hexToRgba(l === 0 ? e.altCol : e.col, e.alpha * (l === 0 ? 0.72 : 0.42));
          ctx.lineWidth = Math.max(1, (l === 0 ? 1.8 : 1.2) * e.scale);
          ctx.stroke();
        }

        // 发光八分音符
        const n = clamp(Math.round(e.cnt * 0.65), 4, 12);
        for (let i = 0; i < n; i++) {
          const u = clamp((e.lt * 1.15) - i * 0.07, 0, 1);
          if (u <= 0) continue;
          const nx = sx + (ex - sx) * u + Math.sin(i * 2.1) * 10 * e.scale;
          const ny = sy + (ey - sy) * u + Math.sin(u * Math.PI * 3 + i) * 14 * e.scale - u * 12 * e.scale;
          const r = 4.4 * e.scale;
          const nCol = i % 2 === 0 ? e.altCol : e.col;
          emitGlow(ctx, e, nx, ny, r * 2.6, nCol, e.alpha * 0.48);
          ctx.fillStyle = hexToRgba(i % 2 === 0 ? e.altCol : '#ffffff', e.alpha * 0.96);
          ctx.beginPath(); ctx.ellipse(nx, ny, r * 1.22, r * 0.85, -0.35, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = hexToRgba(i % 2 === 0 ? '#ffffff' : e.altCol, e.alpha * 0.94);
          ctx.lineWidth = Math.max(1.5, 2.2 * e.scale);
          ctx.beginPath();
          ctx.moveTo(nx + r, ny);
          ctx.lineTo(nx + r, ny - r * 3.5);
          ctx.lineTo(nx + r * 2.5, ny - r * 2.5);
          ctx.stroke();
        }
        // 终点节拍涟漪
        if (e.rawLt > 0.35) {
          const rp = (e.rawLt - 0.35) / 0.65;
          ctx.beginPath(); ctx.arc(ex, ey, e.baseR * (0.3 + rp * 1.1), 0, Math.PI * 2);
          ctx.strokeStyle = hexToRgba(e.altCol, (1 - rp) * e.alpha * 0.85);
          ctx.lineWidth = Math.max(1.5, 3 * (1 - rp) * e.scale); ctx.stroke();
        }
      },
    },
    {
      id: 'mirror_shatter',
      label: '镜像碎裂',
      tip: '裂纹蜘蛛网与多边形镜片飞散',
      defaultAnchor: 'target',
      defaultCount: 16,
      defaultScale: 1.15,
      defaultBlend: 'lighter',
      draw: function (ctx) {
        const e = resolveEnv(arguments);
        const p = clamp(e.rawLt, 0, 1);
        const rays = clamp(Math.round(e.cnt * 0.55), 6, 12);

        // 前半段：镜像裂纹蜘蛛网（放射线 + 同心横裂）
        if (p < 0.64) {
          const crackP = clamp(p / 0.34, 0, 1);
          const crackA = e.alpha * (p < 0.45 ? 0.94 : (0.64 - p) / 0.19);
          const rayCnt = Math.min(e.isCompact ? 8 : rays, _PT_POOL.length);
          for (let i = 0; i < rayCnt; i++) {
            const a = e.radAngle + (i / rayCnt) * Math.PI * 2 + (e.rnd() - 0.5) * 0.25;
            const len = e.baseR * (0.95 + e.rnd() * 0.65) * crackP;
            const mx = e.cx + Math.cos(a) * len * 0.52 + Math.cos(a + 1.5) * 6;
            const my = e.cy + Math.sin(a) * len * 0.52 + Math.sin(a + 1.5) * 6;
            _PT_POOL[i].x = mx; _PT_POOL[i].y = my;
            ctx.beginPath();
            ctx.moveTo(e.cx, e.cy); ctx.lineTo(mx, my);
            ctx.lineTo(e.cx + Math.cos(a) * len, e.cy + Math.sin(a) * len);
            ctx.strokeStyle = hexToRgba(e.col, crackA * 0.42);
            ctx.lineWidth = Math.max(3.2, 5.0 * e.scale);
            ctx.stroke();
            ctx.strokeStyle = hexToRgba('#ffffff', crackA);
            ctx.lineWidth = Math.max(1.3, 2.2 * e.scale);
            ctx.stroke();
          }
          if (rayCnt >= 3) {
            ctx.strokeStyle = hexToRgba(e.altCol, crackA * 0.72);
            ctx.lineWidth = Math.max(1, 1.4 * e.scale);
            ctx.beginPath();
            ctx.moveTo(_PT_POOL[0].x, _PT_POOL[0].y);
            for (let i = 1; i <= rayCnt; i++) {
              const pt = _PT_POOL[i % rayCnt];
              ctx.lineTo(pt.x, pt.y);
            }
            ctx.stroke();
          }
        }

        // 后半段：带反光切面的多边形镜片飞溅
        if (p > 0.24) {
          const sp = clamp((p - 0.24) / 0.76, 0, 1);
          const shards = clamp(e.cnt, e.isCompact ? 6 : 8, e.isCompact ? 12 : 22);
          for (let i = 0; i < shards; i++) {
            const a = (i / shards) * Math.PI * 2 + (e.rnd() - 0.5) * 0.4;
            const dist = e.baseR * (0.2 + sp * (1.3 + e.rnd() * 0.78));
            const sx = e.cx + Math.cos(a) * dist;
            const sy = e.cy + Math.sin(a) * dist + sp * sp * 18 * e.scale;
            const sz = (5.5 + (i % 4) * 2.6) * e.scale * (1 - sp * 0.35);
            const glint = 0.5 + 0.5 * Math.abs(Math.sin(sp * 8 + i));
            ctx.save();
            ctx.translate(sx, sy);
            ctx.rotate(a + sp * (i % 2 === 0 ? 4.4 : -4.4));
            ctx.beginPath();
            ctx.moveTo(0, -sz);
            ctx.lineTo(sz * 0.78, sz * 0.3);
            ctx.lineTo(-sz * 0.55, sz * 0.82);
            ctx.closePath();
            ctx.fillStyle = hexToRgba(i % 3 === 0 ? '#ffffff' : (i % 2 === 0 ? e.altCol : e.col), e.alpha * (1 - sp * 0.42) * (0.55 + glint * 0.38));
            ctx.fill();
            ctx.strokeStyle = hexToRgba('#ffffff', e.alpha * (1 - sp * 0.45) * 0.95);
            ctx.lineWidth = 1.2;
            ctx.stroke();
            ctx.restore();
          }
        }
      },
    },
    {
      id: 'bagua_palm',
      label: '八卦太极掌',
      tip: '八卦旋转卦象 + 太极气劲震荡环',
      defaultAnchor: 'target',
      defaultCount: 8,
      defaultScale: 1.25,
      defaultBlend: 'lighter',
      draw: function (ctx) {
        const e = resolveEnv(arguments);
        const p = clamp(e.lt, 0, 1);
        const R = e.baseR * (0.68 + p * 0.66);
        const rot = e.radAngle + e.rawLt * 2.4;
        emitGlow(ctx, e, e.cx, e.cy, R * 1.15, e.col, e.alpha * 0.42);
        ctx.save();
        ctx.translate(e.cx, e.cy);
        ctx.rotate(rot);
        // 外八角卦盘双框
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
          const x = Math.cos(a) * R, y = Math.sin(a) * R;
          if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.strokeStyle = hexToRgba(e.col, e.alpha * 0.36); ctx.lineWidth = Math.max(4, 6.5 * e.scale); ctx.stroke();
        ctx.strokeStyle = hexToRgba(e.col, e.alpha * 0.94); ctx.lineWidth = Math.max(1.5, 2.4 * e.scale); ctx.stroke();
        // 八卦三爻（手动三角坐标合批绘制）
        const halfW = R * 0.16;
        ctx.lineWidth = Math.max(1.3, 2.1 * e.scale);
        for (let pass = 0; pass < 2; pass++) {
          ctx.beginPath();
          for (let i = 0; i < 8; i++) {
            const a = (i / 8) * Math.PI * 2;
            const cs = Math.cos(a), sn = Math.sin(a);
            for (let row = 0; row < 3; row++) {
              if ((row === 1) !== (pass === 1)) continue;
              const ry = -R * (0.72 + row * 0.08);
              const bx = -ry * sn, by = ry * cs;
              const broken = ((i >> row) & 1) === 1;
              if (broken) {
                ctx.moveTo(bx - halfW * cs, by - halfW * sn);
                ctx.lineTo(bx - halfW * 0.22 * cs, by - halfW * 0.22 * sn);
                ctx.moveTo(bx + halfW * 0.22 * cs, by + halfW * 0.22 * sn);
                ctx.lineTo(bx + halfW * cs, by + halfW * sn);
              } else {
                ctx.moveTo(bx - halfW * cs, by - halfW * sn);
                ctx.lineTo(bx + halfW * cs, by + halfW * sn);
              }
            }
          }
          ctx.strokeStyle = hexToRgba(pass === 1 ? e.altCol : e.col, e.alpha * 0.94);
          ctx.stroke();
        }
        // 太极双鱼核心（阴阳明暗填充 + 鱼眼）
        const tr = R * 0.43;
        ctx.beginPath(); ctx.arc(0, 0, tr, -Math.PI * 0.5, Math.PI * 0.5);
        ctx.arc(0, tr * 0.5, tr * 0.5, Math.PI * 0.5, -Math.PI * 0.5, false);
        ctx.arc(0, -tr * 0.5, tr * 0.5, Math.PI * 0.5, -Math.PI * 0.5, true);
        ctx.closePath();
        ctx.fillStyle = hexToRgba(e.altCol, e.alpha * 0.34); ctx.fill();
        ctx.beginPath(); ctx.arc(0, 0, tr, 0, Math.PI * 2);
        ctx.strokeStyle = hexToRgba(e.altCol, e.alpha * 0.9); ctx.lineWidth = Math.max(1.3, 2.0 * e.scale); ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, -tr * 0.5, tr * 0.5, -Math.PI * 0.5, Math.PI * 0.5);
        ctx.arc(0, tr * 0.5, tr * 0.5, -Math.PI * 0.5, Math.PI * 0.5, true);
        ctx.strokeStyle = hexToRgba('#ffffff', e.alpha * 0.95); ctx.stroke();
        ctx.fillStyle = hexToRgba('#ffffff', e.alpha * 0.96);
        ctx.beginPath(); ctx.arc(0, -tr * 0.5, tr * 0.14, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = hexToRgba(e.col, e.alpha * 0.96);
        ctx.beginPath(); ctx.arc(0, tr * 0.5, tr * 0.14, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        // 震荡气劲双环
        for (let k = 0; k < 2; k++) {
          const rp = clamp((e.rawLt - k * 0.18) / 0.72, 0, 1);
          if (rp <= 0) continue;
          ctx.beginPath();
          ctx.arc(e.cx, e.cy, e.baseR * (0.4 + rp * 1.5), 0, Math.PI * 2);
          ctx.strokeStyle = hexToRgba(k === 0 ? e.altCol : e.col, (1 - rp) * e.alpha * 0.88);
          ctx.lineWidth = Math.max(1.3, (4.6 - rp * 2.8) * e.scale);
          ctx.stroke();
        }
      },
    },
    {
      id: 'blood_lotus',
      label: '血莲裂爆',
      tip: '红黑血莲绽放裂爆与猩红飞溅',
      defaultAnchor: 'target',
      defaultCount: 12,
      defaultScale: 1.2,
      defaultBlend: 'source-over',
      draw: function (ctx) {
        const e = resolveEnv(arguments);
        const p = clamp(e.lt, 0, 1);
        const burst = e.rawLt > 0.52 ? (e.rawLt - 0.52) / 0.48 : 0;
        const petals = clamp(Math.round(e.cnt * 0.75), 6, 12);
        const baseR = e.baseR * (0.44 + p * 0.8);
        emitGlow(ctx, e, e.cx, e.cy, baseR * 1.2, e.col, e.alpha * (1 - burst * 0.5) * 0.52);
        ctx.save();
        ctx.translate(e.cx, e.cy);
        ctx.rotate(e.radAngle + burst * 0.65);
        // 双层交错莲瓣（外层暗红黑 + 内层亮绯金边）
        for (let tier = 0; tier < 2; tier++) {
          const pl = baseR * (tier === 0 ? 0.92 : 0.62) * (1 - burst * 0.25);
          const pw = baseR * (tier === 0 ? 0.28 : 0.2);
          const rotOff = tier === 0 ? 0 : Math.PI / petals;
          const fillEven = hexToRgba(tier === 0 ? '#991b1b' : e.col, e.alpha * (1 - burst * 0.45) * 0.9);
          const fillOdd = hexToRgba(tier === 0 ? '#18181b' : '#7f1d1d', e.alpha * (1 - burst * 0.45) * 0.9);
          const strkEven = hexToRgba(e.altCol, e.alpha * (1 - burst * 0.28) * 0.96);
          const strkOdd = hexToRgba(e.col, e.alpha * (1 - burst * 0.28) * 0.96);
          ctx.lineWidth = Math.max(1.1, (tier === 0 ? 1.9 : 1.4) * e.scale);
          for (let i = 0; i < petals; i++) {
            const a = rotOff + (i / petals) * Math.PI * 2;
            const cs = Math.cos(a), sn = Math.sin(a);
            const dist = burst * e.baseR * ((tier === 0 ? 0.6 : 0.38) + (i % 3) * 0.22);
            const ox = dist * sn, oy = -dist * cs;
            const midY = -pl * 0.55;
            const c1x = ox + pw * cs - midY * sn, c1y = oy + pw * sn + midY * cs;
            const c2x = ox - pw * cs - midY * sn, c2y = oy - pw * sn + midY * cs;
            const tx = ox + pl * sn, ty = oy - pl * cs;
            ctx.beginPath();
            ctx.moveTo(ox, oy);
            ctx.quadraticCurveTo(c1x, c1y, tx, ty);
            ctx.quadraticCurveTo(c2x, c2y, ox, oy);
            ctx.closePath();
            ctx.fillStyle = i % 2 === 0 ? fillEven : fillOdd;
            ctx.fill();
            ctx.strokeStyle = i % 2 === 0 ? strkEven : strkOdd;
            ctx.stroke();
          }
        }
        // 花蕊亮芯 + 裂爆冲击环
        drawStar4(ctx, 0, 0, baseR * 0.3 * (1 - burst * 0.5), baseR * 0.08, burst * 3);
        ctx.fillStyle = hexToRgba(e.altCol, e.alpha * 0.95); ctx.fill();
        if (burst > 0) {
          ctx.beginPath(); ctx.arc(0, 0, e.baseR * (0.3 + burst * 1.45), 0, Math.PI * 2);
          ctx.strokeStyle = hexToRgba('#ef4444', (1 - burst) * e.alpha * 0.95);
          ctx.lineWidth = Math.max(1.5, 4.8 * (1 - burst) * e.scale); ctx.stroke();
          ctx.beginPath(); ctx.arc(0, 0, e.baseR * (0.2 + burst * 1.05), 0, Math.PI * 2);
          ctx.strokeStyle = hexToRgba('#ffffff', (1 - burst) * e.alpha * 0.85);
          ctx.lineWidth = Math.max(1.1, 2.2 * (1 - burst) * e.scale); ctx.stroke();
        }
        ctx.restore();
      },
    },
    {
      id: 'crosshair_lock',
      label: '准星锁定',
      tip: '战术狙击准星收缩锁定与红光确认',
      defaultAnchor: 'target',
      defaultCount: 8,
      defaultScale: 1.15,
      defaultBlend: 'lighter',
      draw: function (ctx) {
        const e = resolveEnv(arguments);
        const lock = clamp(e.lt, 0, 1);
        const R = e.baseR * (1.55 - lock * 0.82);
        const locked = e.rawLt > 0.55;
        const col = locked ? '#ef4444' : e.col;
        ctx.save();
        ctx.translate(e.cx, e.cy);
        ctx.rotate((1 - lock) * 0.9);
        // 外分段旋转战术弧
        ctx.strokeStyle = hexToRgba(col, e.alpha * 0.45);
        ctx.lineWidth = Math.max(2.5, 4.2 * e.scale);
        for (let k = 0; k < 4; k++) {
          const sa = k * Math.PI * 0.5 + 0.18;
          ctx.beginPath(); ctx.arc(0, 0, R * 1.18, sa, sa + Math.PI * 0.32); ctx.stroke();
        }
        ctx.strokeStyle = hexToRgba(col, e.alpha * 0.96);
        ctx.lineWidth = Math.max(1.5, 2.3 * e.scale);
        ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.stroke();
        // 十字准线与刻度
        const tick = R * 0.4;
        ctx.beginPath();
        ctx.moveTo(-R - tick, 0); ctx.lineTo(-R * 0.4, 0);
        ctx.moveTo(R * 0.4, 0); ctx.lineTo(R + tick, 0);
        ctx.moveTo(0, -R - tick); ctx.lineTo(0, -R * 0.4);
        ctx.moveTo(0, R * 0.4); ctx.lineTo(0, R + tick);
        ctx.stroke();
        // 四角瞄准括弧
        const b = R * 0.92, bl = R * 0.32;
        ctx.strokeStyle = hexToRgba(locked ? '#ffffff' : e.altCol, e.alpha * 0.94);
        for (let sx = -1; sx <= 1; sx += 2) {
          for (let sy = -1; sy <= 1; sy += 2) {
            ctx.beginPath();
            ctx.moveTo(sx * b, sy * (b - bl));
            ctx.lineTo(sx * b, sy * b);
            ctx.lineTo(sx * (b - bl), sy * b);
            ctx.stroke();
          }
        }
        // 红点锁定确认闪
        if (locked) {
          const lp = (e.rawLt - 0.55) / 0.45;
          ctx.beginPath(); ctx.arc(0, 0, R * (0.65 + lp * 0.95), 0, Math.PI * 2);
          ctx.strokeStyle = hexToRgba('#ef4444', (1 - lp) * e.alpha * 0.9);
          ctx.lineWidth = Math.max(1.4, 2.8 * (1 - lp) * e.scale); ctx.stroke();
          drawStar4(ctx, 0, 0, Math.max(6, 10 * e.scale), 2.2, 0);
          ctx.fillStyle = hexToRgba('#ffffff', e.alpha * 0.96); ctx.fill();
        } else {
          ctx.fillStyle = hexToRgba('#ef4444', e.alpha);
          ctx.beginPath(); ctx.arc(0, 0, Math.max(2.2, 3.4 * e.scale), 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      },
    },
    {
      id: 'muzzle_tracers',
      label: '枪口焰弹道',
      tip: '枪口火舌 + 曳光弹道 + 抛壳与尾烟',
      defaultAnchor: 'from_to',
      defaultCount: 10,
      defaultScale: 1.1,
      defaultBlend: 'lighter',
      draw: function (ctx) {
        const e = resolveEnv(arguments);
        const sx = e.ep.fR.cx, sy = e.ep.fR.cy, ex = e.ep.tR.cx, ey = e.ep.tR.cy;
        const ang = Math.atan2(ey - sy, ex - sx);
        const n = clamp(Math.round(e.cnt * 0.65), 3, 8);
        ctx.lineCap = 'round';
        // 枪口多刺星芒火舌
        if (e.rawLt < 0.72) {
          const flash = 0.55 + 0.45 * Math.abs(Math.sin(e.rawLt * 38));
          const mR = e.baseR * 0.52 * flash;
          const mx = sx + Math.cos(ang) * 10, my = sy + Math.sin(ang) * 10;
          emitGlow(ctx, e, mx, my, mR * 1.4, '#f59e0b', e.alpha * 0.62 * flash);
          ctx.save();
          ctx.translate(mx, my);
          ctx.rotate(ang);
          ctx.beginPath();
          ctx.moveTo(mR * 1.65, 0);
          ctx.lineTo(mR * 0.32, mR * 0.42);
          ctx.lineTo(-mR * 0.15, 0);
          ctx.lineTo(mR * 0.32, -mR * 0.42);
          ctx.closePath();
          ctx.fillStyle = hexToRgba('#fef08a', e.alpha * 0.94 * flash);
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(mR * 1.15, 0);
          ctx.lineTo(mR * 0.2, mR * 0.2);
          ctx.lineTo(0, 0);
          ctx.lineTo(mR * 0.2, -mR * 0.2);
          ctx.closePath();
          ctx.fillStyle = hexToRgba('#ffffff', e.alpha * 0.96 * flash);
          ctx.fill();
          ctx.restore();
        }
        // 高速曳光弹道 + 尾烟 + 旋转黄铜抛壳 + 命中火花
        for (let i = 0; i < n; i++) {
          const delay = (i / n) * 0.45;
          const p = clamp((e.rawLt - delay) / 0.42, 0, 1);
          const spread = (e.rnd() - 0.5) * 18 * e.scale;
          if (p <= 0 || p >= 1) continue;
          const nx = -Math.sin(ang) * spread, ny = Math.cos(ang) * spread;
          const hx = sx + (ex - sx) * p + nx;
          const hy = sy + (ey - sy) * p + ny;
          const tx = sx + (ex - sx) * Math.max(0, p - 0.3) + nx;
          const ty = sy + (ey - sy) * Math.max(0, p - 0.3) + ny;
          // 尾烟
          ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(hx, hy);
          ctx.strokeStyle = hexToRgba('#cbd5e1', e.alpha * (1 - p) * 0.38);
          ctx.lineWidth = Math.max(2.4, 4.8 * e.scale); ctx.stroke();
          // 曳光弹芯 + 白炽弹头
          ctx.beginPath(); ctx.moveTo(tx + (hx - tx) * 0.32, ty + (hy - ty) * 0.32); ctx.lineTo(hx, hy);
          ctx.strokeStyle = hexToRgba(i % 2 === 0 ? e.col : e.altCol, e.alpha * 0.96);
          ctx.lineWidth = Math.max(1.8, 2.8 * e.scale); ctx.stroke();
          ctx.fillStyle = hexToRgba('#ffffff', e.alpha * 0.98);
          ctx.beginPath(); ctx.arc(hx, hy, Math.max(1.8, 2.8 * e.scale), 0, Math.PI * 2); ctx.fill();
          // 弹壳旋转抛飞
          const csX = sx - Math.cos(ang) * 8 + (i - n * 0.5) * 6 * p;
          const csY = sy - 10 - Math.sin(p * Math.PI) * 22 * e.scale + p * 14;
          ctx.save();
          ctx.translate(csX, csY);
          ctx.rotate(p * 12 + i);
          ctx.fillStyle = hexToRgba('#fbbf24', e.alpha * (1 - p * 0.55));
          ctx.fillRect(-2 * e.scale, -1 * e.scale, 4 * e.scale, 2 * e.scale);
          ctx.restore();
          // 命中跳弹火花
          if (p > 0.78) {
            const sp = (p - 0.78) / 0.22;
            drawStar4(ctx, ex + nx, ey + ny, 9 * e.scale * (1 - sp), 2.2, i);
            ctx.fillStyle = hexToRgba('#fef08a', e.alpha * (1 - sp) * 0.95); ctx.fill();
          }
        }
      },
    },
    {
      id: 'hex_barrier',
      label: '六角能量护壁',
      tip: '六角蜂巢能量护盾墙与受击波纹',
      defaultAnchor: 'caster',
      defaultCount: 7,
      defaultScale: 1.2,
      defaultBlend: 'lighter',
      draw: function (ctx) {
        const e = resolveEnv(arguments);
        const p = clamp(e.lt, 0, 1);
        const r = e.baseR * 0.35 * (0.76 + p * 0.34);
        const offsets = [[0, 0], [1, 0], [-1, 0], [0.5, 0.86], [-0.5, 0.86], [0.5, -0.86], [-0.5, -0.86]];
        const n = clamp(e.cnt, 3, offsets.length);
        emitGlow(ctx, e, e.cx, e.cy, e.baseR * 1.15, e.col, e.alpha * 0.42);
        ctx.save();
        ctx.translate(e.cx, e.cy);
        ctx.rotate(e.radAngle);
        for (let i = 0; i < n; i++) {
          const ox = offsets[i][0] * r * 1.72;
          const oy = offsets[i][1] * r * 1.72;
          const pulse = 0.68 + 0.32 * Math.sin(e.rawLt * 14 - i * 0.85);
          ctx.beginPath();
          for (let k = 0; k < 6; k++) {
            const a = (k / 6) * Math.PI * 2 + Math.PI / 6;
            const x = ox + Math.cos(a) * r, y = oy + Math.sin(a) * r;
            if (k === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
          }
          ctx.closePath();
          ctx.fillStyle = hexToRgba(i === 0 ? e.altCol : e.col, e.alpha * (i === 0 ? 0.28 : 0.16) * pulse);
          ctx.fill();
          ctx.strokeStyle = hexToRgba(i === 0 ? '#ffffff' : e.col, e.alpha * 0.94 * pulse);
          ctx.lineWidth = Math.max(1.4, (i === 0 ? 2.4 : 1.9) * e.scale);
          ctx.stroke();
          // 内缩细晶格边
          ctx.beginPath();
          for (let k = 0; k < 6; k++) {
            const a = (k / 6) * Math.PI * 2 + Math.PI / 6;
            const x = ox + Math.cos(a) * r * 0.62, y = oy + Math.sin(a) * r * 0.62;
            if (k === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
          }
          ctx.closePath();
          ctx.strokeStyle = hexToRgba(e.altCol, e.alpha * 0.45 * pulse);
          ctx.lineWidth = 1;
          ctx.stroke();
        }
        // 展开波纹环
        const rp = clamp(e.rawLt * 1.25, 0, 1);
        ctx.beginPath(); ctx.arc(0, 0, e.baseR * (0.4 + rp * 1.25), 0, Math.PI * 2);
        ctx.strokeStyle = hexToRgba(e.altCol, (1 - rp) * e.alpha * 0.85);
        ctx.lineWidth = Math.max(1.4, 3 * (1 - rp) * e.scale); ctx.stroke();
        ctx.restore();
      },
    },
    {
      id: 'rune_array',
      label: '立体符箓阵墙',
      tip: '环绕悬浮符箓阵墙与几何阵纹',
      defaultAnchor: 'target',
      defaultCount: 8,
      defaultScale: 1.2,
      defaultBlend: 'lighter',
      draw: function (ctx) {
        const e = resolveEnv(arguments);
        const p = clamp(e.lt, 0, 1);
        const rx = e.baseR * (0.92 + p * 0.46);
        const ry = rx * 0.42;
        const n = e.isCompact ? clamp(e.cnt, 4, 6) : clamp(e.cnt, 5, 10);
        emitGlow(ctx, e, e.cx, e.cy + rx * 0.16, rx * 1.15, e.col, e.alpha * 0.48);
        ctx.save();
        ctx.translate(e.cx, e.cy + rx * 0.18);
        ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
        ctx.strokeStyle = hexToRgba(e.col, e.alpha * 0.36); ctx.lineWidth = Math.max(4, 6.5 * e.scale); ctx.stroke();
        ctx.strokeStyle = hexToRgba(e.col, e.alpha * 0.9); ctx.lineWidth = Math.max(1.5, 2.2 * e.scale); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(0, 0, rx * 0.72, ry * 0.72, 0, 0, Math.PI * 2);
        ctx.strokeStyle = hexToRgba(e.altCol, e.alpha * 0.68); ctx.lineWidth = 1.2; ctx.stroke();
        if (!e.isCompact) {
          const rot = e.rawLt * 1.8;
          ctx.beginPath();
          for (let t = 0; t < 2; t++) {
            const baseA = rot + t * Math.PI;
            for (let k = 0; k < 3; k++) {
              const a = baseA + k * (Math.PI * 2 / 3);
              const px = Math.cos(a) * rx * 0.72, py = Math.sin(a) * ry * 0.72;
              if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
            }
            ctx.closePath();
          }
          ctx.strokeStyle = hexToRgba(e.altCol, e.alpha * 0.42); ctx.lineWidth = 1.1; ctx.stroke();
        }
        // 环绕立面符箓（分前后两层绘制增强立体景深）
        for (let pass = 0; pass < 2; pass++) {
          for (let i = 0; i < n; i++) {
            const a = (i / n) * Math.PI * 2 + e.rawLt * 2.8;
            const sn = Math.sin(a);
            if ((pass === 0 && sn >= 0) || (pass === 1 && sn < 0)) continue;
            const x = Math.cos(a) * rx;
            const y = sn * ry - rx * 0.36 + Math.sin(e.rawLt * 6 + i) * 3 * e.scale;
            const depth = 0.68 + 0.32 * sn;
            const cw = 9 * e.scale * depth, ch = 20 * e.scale * depth;
            ctx.fillStyle = hexToRgba(e.col, e.alpha * 0.32 * depth);
            ctx.fillRect(x - cw * 0.5, y - ch * 0.5, cw, ch);
            ctx.strokeStyle = hexToRgba(i % 2 === 0 ? e.altCol : e.col, e.alpha * 0.95 * depth);
            ctx.lineWidth = Math.max(1.1, 1.6 * e.scale);
            ctx.strokeRect(x - cw * 0.5, y - ch * 0.5, cw, ch);
            // 符箓朱砂篆纹（竖脊 + 上下横笔）
            ctx.beginPath();
            ctx.moveTo(x, y - ch * 0.34); ctx.lineTo(x, y + ch * 0.34);
            ctx.moveTo(x - cw * 0.28, y - ch * 0.14); ctx.lineTo(x + cw * 0.28, y - ch * 0.14);
            ctx.moveTo(x - cw * 0.24, y + ch * 0.12); ctx.lineTo(x + cw * 0.24, y + ch * 0.12);
            ctx.strokeStyle = hexToRgba('#ffffff', e.alpha * 0.9 * depth);
            ctx.lineWidth = Math.max(1, 1.3 * e.scale);
            ctx.stroke();
          }
        }
        ctx.restore();
      },
    },
    {
      id: 'sword_array',
      label: '国风剑诀',
      cat: '斩击枪刃',
      tip: '太极剑阵悬空列阵与万剑归宗合击',
      defaultAnchor: 'target',
      defaultCount: 10,
      defaultScale: 1.05,
      defaultBlend: 'lighter',
      draw: function (ctx) {
        const e = resolveEnv(arguments);
        const n = clamp(Math.round(e.cnt * 0.8), 6, e.isCompact ? 8 : 12);
        const rx = e.baseR * 1.42, ry = e.baseR * 0.56;
        const haloY = e.cy - e.baseR * 0.42;
        const launchT = 0.34;
        // 悬空剑阵双环与八卦方位刻度
        const ringAlpha = e.alpha * (e.rawLt < 0.82 ? 1 : (1 - e.rawLt) / 0.18);
        emitGlow(ctx, e, e.cx, haloY, rx * 0.85, e.col, ringAlpha * 0.42);
        ctx.save();
        ctx.translate(e.cx, haloY);
        ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
        ctx.strokeStyle = hexToRgba(e.col, ringAlpha * 0.38); ctx.lineWidth = Math.max(4, 6.5 * e.scale); ctx.stroke();
        ctx.strokeStyle = hexToRgba(e.col, ringAlpha * 0.92); ctx.lineWidth = Math.max(1.6, 2.4 * e.scale); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(0, 0, rx * 0.72, ry * 0.72, 0, 0, Math.PI * 2);
        ctx.strokeStyle = hexToRgba(e.altCol, ringAlpha * 0.75); ctx.lineWidth = 1.2; ctx.stroke();
        for (let k = 0; k < 8; k++) {
          const ka = (k / 8) * Math.PI * 2 + e.rawLt * 1.4;
          ctx.beginPath();
          ctx.moveTo(Math.cos(ka) * rx * 0.76, Math.sin(ka) * ry * 0.76);
          ctx.lineTo(Math.cos(ka) * rx * 0.98, Math.sin(ka) * ry * 0.98);
          ctx.strokeStyle = hexToRgba('#ffffff', ringAlpha * 0.78); ctx.lineWidth = 1.4; ctx.stroke();
        }
        ctx.restore();
        // 飞剑列阵与分批合击
        ctx.lineCap = 'round';
        for (let i = 0; i < n; i++) {
          const ang = (i / n) * Math.PI * 2 + e.rawLt * 1.1;
          const sx = e.cx + Math.cos(ang) * rx;
          const sy = haloY + Math.sin(ang) * ry;
          const delay = (i % 4) * 0.07;
          const lp = clamp((e.rawLt - launchT - delay) / 0.44, 0, 1);
          const easeP = lp * lp * (3 - 2 * lp);
          const bx = sx + (e.cx - sx) * easeP;
          const by = sy + (e.cy - sy) * easeP;
          const dirA = Math.atan2(e.cy - sy, e.cx - sx);
          const bladeLen = (24 + (i % 3) * 5) * e.scale;
          const bCol = i % 3 === 0 ? e.altCol : e.col;
          // 剑气拖尾（发射中）
          if (lp > 0.02 && lp < 0.98) {
            const tailP = Math.max(0, easeP - 0.38);
            const tx = sx + (e.cx - sx) * tailP;
            const ty = sy + (e.cy - sy) * tailP;
            ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(bx, by);
            ctx.strokeStyle = hexToRgba(bCol, e.alpha * 0.42); ctx.lineWidth = Math.max(4.5, 7 * e.scale); ctx.stroke();
            ctx.strokeStyle = hexToRgba(bCol, e.alpha * 0.92); ctx.lineWidth = Math.max(1.8, 2.6 * e.scale); ctx.stroke();
            ctx.strokeStyle = hexToRgba('#ffffff', e.alpha * 0.9); ctx.lineWidth = 1.0; ctx.stroke();
          }
          // 中式长剑剪影（修长剑刃 + 莲花护手 + 剑柄）
          const sa = lp >= 0.96 ? e.alpha * (1 - (lp - 0.96) / 0.04) : e.alpha;
          if (sa > 0.02) {
            ctx.save();
            ctx.translate(bx, by);
            ctx.rotate(lp > 0.02 ? dirA : (dirA + Math.sin(e.rawLt * 5 + i) * 0.12));
            ctx.beginPath();
            ctx.moveTo(bladeLen * 0.65, 0);
            ctx.lineTo(-bladeLen * 0.25, -3.0 * e.scale);
            ctx.lineTo(-bladeLen * 0.35, 0);
            ctx.lineTo(-bladeLen * 0.25, 3.0 * e.scale);
            ctx.closePath();
            ctx.fillStyle = hexToRgba('#ffffff', sa * 0.96); ctx.fill();
            ctx.strokeStyle = hexToRgba(bCol, sa * 0.95); ctx.lineWidth = 1.3; ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(-bladeLen * 0.26, -6.2 * e.scale);
            ctx.lineTo(-bladeLen * 0.26, 6.2 * e.scale);
            ctx.moveTo(-bladeLen * 0.26, 0);
            ctx.lineTo(-bladeLen * 0.56, 0);
            ctx.strokeStyle = hexToRgba(e.altCol, sa * 0.95); ctx.lineWidth = Math.max(1.6, 2.2 * e.scale); ctx.stroke();
            ctx.restore();
          }
        }
        // 万剑贯心爆闪
        if (e.rawLt > 0.52) {
          const hp = clamp((e.rawLt - 0.52) / 0.48, 0, 1);
          const sr = e.baseR * (1.28 - hp * 0.45);
          emitGlow(ctx, e, e.cx, e.cy, sr, e.col, (1 - hp * 0.55) * e.alpha * 0.82);
          ctx.beginPath(); ctx.arc(e.cx, e.cy, e.baseR * (0.35 + hp * 1.15), 0, Math.PI * 2);
          ctx.strokeStyle = hexToRgba(e.altCol, (1 - hp) * e.alpha * 0.85); ctx.lineWidth = Math.max(1.8, 3.2 * e.scale); ctx.stroke();
          drawStar4(ctx, e.cx, e.cy, sr, sr * 0.15, hp * 2.2);
          ctx.fillStyle = hexToRgba('#ffffff', (1 - hp * 0.5) * e.alpha * 0.96); ctx.fill();
        }
      },
    },
    {
      id: 'talisman_seal',
      label: '国风符咒',
      cat: '法阵领域',
      tip: '朱砂灵符旋飞贴印与金印封魔方阵',
      defaultAnchor: 'target',
      defaultCount: 8,
      defaultScale: 1.05,
      defaultBlend: 'lighter',
      draw: function (ctx) {
        const e = resolveEnv(arguments);
        const n = clamp(Math.round(e.cnt * 0.75), 5, e.isCompact ? 6 : 8);
        const lockP = clamp(e.lt * 1.25, 0, 1);
        const sealR = e.baseR * (1.45 - lockP * 0.58);
        emitGlow(ctx, e, e.cx, e.cy, e.baseR * 1.1, e.col, e.alpha * 0.52);
        // 旋转金印封魔方阵（双层嵌套方印 + 外圆咒环）
        ctx.save();
        ctx.translate(e.cx, e.cy);
        const sqR = e.baseR * (0.58 + lockP * 0.34);
        ctx.beginPath(); ctx.arc(0, 0, sqR * 1.22, 0, Math.PI * 2);
        ctx.strokeStyle = hexToRgba(e.col, e.alpha * 0.42); ctx.lineWidth = Math.max(4, 6.5 * e.scale); ctx.stroke();
        ctx.strokeStyle = hexToRgba(e.altCol, e.alpha * 0.92); ctx.lineWidth = Math.max(1.6, 2.4 * e.scale); ctx.stroke();
        for (let s = 0; s < 2; s++) {
          ctx.save();
          ctx.rotate((s === 0 ? 0 : Math.PI * 0.25) + e.rawLt * (s === 0 ? 1.2 : -0.9));
          ctx.strokeStyle = hexToRgba(s === 0 ? e.altCol : e.col, e.alpha * 0.9);
          ctx.lineWidth = Math.max(1.6, 2.3 * e.scale);
          ctx.strokeRect(-sqR * 0.82, -sqR * 0.82, sqR * 1.64, sqR * 1.64);
          ctx.restore();
        }
        ctx.restore();
        // 旋飞朱砂灵符（黄符纸 + 朱砂边框 + 敕令雷纹折笔）
        for (let i = 0; i < n; i++) {
          const a = (i / n) * Math.PI * 2 + e.rawLt * 2.4 + e.radAngle;
          const tx = e.cx + Math.cos(a) * sealR;
          const ty = e.cy + Math.sin(a) * sealR * 0.82;
          const fw = 12 * e.scale, fh = 26 * e.scale;
          ctx.save();
          ctx.translate(tx, ty);
          ctx.rotate(a + Math.PI * 0.5);
          ctx.fillStyle = hexToRgba(e.altCol, e.alpha * 0.28);
          ctx.fillRect(-fw * 0.5, -fh * 0.5, fw, fh);
          ctx.strokeStyle = hexToRgba(e.altCol, e.alpha * 0.96);
          ctx.lineWidth = Math.max(1.3, 1.8 * e.scale);
          ctx.strokeRect(-fw * 0.5, -fh * 0.5, fw, fh);
          ctx.beginPath();
          ctx.moveTo(-fw * 0.26, -fh * 0.32); ctx.lineTo(fw * 0.26, -fh * 0.32);
          ctx.moveTo(0, -fh * 0.32); ctx.lineTo(0, fh * 0.34);
          ctx.moveTo(-fw * 0.24, -fh * 0.08); ctx.lineTo(fw * 0.24, 0.02 * fh);
          ctx.lineTo(-fw * 0.22, fh * 0.14); ctx.lineTo(fw * 0.24, fh * 0.24);
          ctx.strokeStyle = hexToRgba(e.col, e.alpha * 0.98);
          ctx.lineWidth = Math.max(1.2, 1.6 * e.scale);
          ctx.stroke();
          ctx.restore();
        }
        // 敕令封锁瞬闪
        if (e.rawLt > 0.42) {
          const sp = clamp((e.rawLt - 0.42) / 0.58, 0, 1);
          const sr = e.baseR * (0.98 - sp * 0.35);
          emitGlow(ctx, e, e.cx, e.cy, sr, e.altCol, (1 - sp * 0.55) * e.alpha * 0.85);
          drawStar4(ctx, e.cx, e.cy, sr, sr * 0.16, Math.PI * 0.25);
          ctx.fillStyle = hexToRgba('#ffffff', (1 - sp * 0.48) * e.alpha * 0.96); ctx.fill();
        }
      },
    },
    {
      id: 'macross_missiles',
      label: '机甲导弹',
      cat: '射线雷爆',
      tip: '板野马戏式蛇形诱导弹道、烟柱尾迹与连环殉爆',
      defaultAnchor: 'from_to',
      defaultCount: 8,
      defaultScale: 1.05,
      defaultBlend: 'lighter',
      draw: function (ctx) {
        const e = resolveEnv(arguments);
        const sx = e.ep.fR.cx, sy = e.ep.fR.cy, ex = e.ep.tR.cx, ey = e.ep.tR.cy;
        const n = clamp(Math.round(e.cnt * 0.85), 5, e.isCompact ? 6 : 10);
        const dx = ex - sx, dy = ey - sy;
        const dist = Math.max(40, Math.hypot(dx, dy));
        const perpX = -dy / dist, perpY = dx / dist;
        ctx.lineCap = 'round';
        if (e.rawLt < 0.35) {
          emitGlow(ctx, e, sx, sy, e.baseR * 0.85, e.altCol, (1 - e.rawLt / 0.35) * e.alpha * 0.72);
        }
        for (let i = 0; i < n; i++) {
          const side = i % 2 === 0 ? 1 : -1;
          const tier = (Math.floor(i / 2) + 1) / Math.ceil(n / 2);
          const delay = (i % 5) * 0.055;
          const mp = clamp((e.rawLt - delay) / 0.68, 0, 1);
          if (mp <= 0) continue;
          const spread1 = side * dist * (0.28 + tier * 0.42);
          const spread2 = -side * dist * (0.14 + tier * 0.24);
          const c1x = sx + dx * 0.22 + perpX * spread1, c1y = sy + dy * 0.22 + perpY * spread1;
          const c2x = sx + dx * 0.74 + perpX * spread2, c2y = sy + dy * 0.74 + perpY * spread2;
          const evalBez = (u) => {
            const m = 1 - u;
            return [
              m * m * m * sx + 3 * m * m * u * c1x + 3 * m * u * u * c2x + u * u * u * ex,
              m * m * m * sy + 3 * m * m * u * c1y + 3 * m * u * u * c2y + u * u * u * ey,
            ];
          };
          const steps = e.isCompact ? 9 : 14;
          const headU = Math.min(1, mp);
          const tailU = Math.max(0, headU - 0.56);
          ctx.beginPath();
          for (let s = 0; s <= steps; s++) {
            const u = tailU + (headU - tailU) * (s / steps);
            const [px, py] = evalBez(u);
            if (s === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
          }
          ctx.strokeStyle = hexToRgba('#cbd5e1', e.alpha * (1 - mp * 0.45) * 0.38);
          ctx.lineWidth = Math.max(5.5, 9.5 * e.scale);
          ctx.stroke();
          ctx.strokeStyle = hexToRgba(i % 2 === 0 ? e.col : e.altCol, e.alpha * (1 - mp * 0.35) * 0.88);
          ctx.lineWidth = Math.max(1.8, 2.8 * e.scale);
          ctx.stroke();
          ctx.strokeStyle = hexToRgba('#ffffff', e.alpha * (1 - mp * 0.35) * 0.82);
          ctx.lineWidth = 1.0;
          ctx.stroke();
          if (mp < 0.96) {
            const [hx, hy] = evalBez(headU);
            const [px, py] = evalBez(Math.max(0, headU - 0.04));
            const ma = Math.atan2(hy - py, hx - px);
            emitGlow(ctx, e, hx, hy, 12 * e.scale, e.altCol, e.alpha * 0.75);
            ctx.save();
            ctx.translate(hx, hy);
            ctx.rotate(ma);
            ctx.fillStyle = hexToRgba('#ffffff', e.alpha * 0.98);
            ctx.beginPath();
            ctx.moveTo(7 * e.scale, 0);
            ctx.lineTo(-4 * e.scale, -2.5 * e.scale);
            ctx.lineTo(-4 * e.scale, 2.5 * e.scale);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
          } else {
            const ep2 = clamp((e.rawLt - delay - 0.65) / 0.32, 0, 1);
            const bx = ex + Math.cos(i * 2.1) * e.baseR * 0.45;
            const by = ey + Math.sin(i * 2.1) * e.baseR * 0.35;
            const br = e.baseR * (0.28 + ep2 * 0.56);
            emitGlow(ctx, e, bx, by, br * 1.15, e.col, (1 - ep2) * e.alpha * 0.85);
            ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2);
            ctx.strokeStyle = hexToRgba(e.altCol, (1 - ep2) * e.alpha * 0.9); ctx.lineWidth = 2.0; ctx.stroke();
            if (ep2 < 0.55) {
              drawStar4(ctx, bx, by, br * 0.95, br * 0.2, i);
              ctx.fillStyle = hexToRgba('#ffffff', (1 - ep2 / 0.55) * e.alpha * 0.96); ctx.fill();
            }
          }
        }
      },
    },
    {
      id: 'funnel_bits',
      label: '机甲浮游炮',
      cat: '射线雷爆',
      tip: '浮游炮全向环绕展开、战术锁定与交叉激光集火网',
      defaultAnchor: 'target',
      defaultCount: 6,
      defaultScale: 1.05,
      defaultBlend: 'lighter',
      draw: function (ctx) {
        const e = resolveEnv(arguments);
        const n = clamp(Math.round(e.cnt * 0.75), 4, e.isCompact ? 6 : 8);
        const deployP = clamp(e.lt * 1.6, 0, 1);
        const orbitRx = e.baseR * (0.45 + deployP * 1.25);
        const orbitRy = e.baseR * (0.32 + deployP * 0.82);
        const firing = e.rawLt > 0.24;
        ctx.lineCap = 'round';
        ctx.beginPath(); ctx.ellipse(e.cx, e.cy, orbitRx, orbitRy, 0, 0, Math.PI * 2);
        ctx.strokeStyle = hexToRgba(e.col, e.alpha * 0.24); ctx.lineWidth = 1.2; ctx.stroke();
        for (let i = 0; i < n; i++) {
          const ang = e.radAngle + (i / n) * Math.PI * 2 + e.rawLt * 0.9;
          const fx = e.cx + Math.cos(ang) * orbitRx;
          const fy = e.cy + Math.sin(ang) * orbitRy;
          const aimA = Math.atan2(e.cy - fy, e.cx - fx);
          const bCol = i % 2 === 0 ? e.col : e.altCol;
          if (firing) {
            const fp = clamp((e.rawLt - 0.24 - (i % 3) * 0.05) / 0.62, 0, 1);
            if (fp > 0) {
              const beamA = e.alpha * Math.sin(clamp(fp, 0, 1) * Math.PI);
              ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(e.cx, e.cy);
              ctx.strokeStyle = hexToRgba(bCol, beamA * 0.42); ctx.lineWidth = Math.max(6, 10 * e.scale); ctx.stroke();
              ctx.strokeStyle = hexToRgba(bCol, beamA * 0.94); ctx.lineWidth = Math.max(2.4, 3.8 * e.scale); ctx.stroke();
              ctx.strokeStyle = hexToRgba('#ffffff', beamA * 0.98); ctx.lineWidth = Math.max(1.1, 1.7 * e.scale); ctx.stroke();
              emitGlow(ctx, e, fx, fy, 11 * e.scale, bCol, beamA * 0.8);
            }
          }
          const ps = 9.5 * e.scale;
          ctx.save();
          ctx.translate(fx, fy);
          ctx.rotate(aimA);
          ctx.beginPath();
          ctx.moveTo(ps * 1.15, 0);
          ctx.lineTo(0, -ps * 0.68);
          ctx.lineTo(-ps * 0.95, -ps * 0.42);
          ctx.lineTo(-ps * 0.55, 0);
          ctx.lineTo(-ps * 0.95, ps * 0.42);
          ctx.lineTo(0, ps * 0.68);
          ctx.closePath();
          ctx.fillStyle = hexToRgba(bCol, e.alpha * 0.42); ctx.fill();
          ctx.strokeStyle = hexToRgba('#ffffff', e.alpha * 0.95); ctx.lineWidth = 1.4; ctx.stroke();
          ctx.fillStyle = hexToRgba('#ffffff', e.alpha * 0.96);
          ctx.beginPath(); ctx.arc(ps * 0.45, 0, 2.0 * e.scale, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        }
        if (firing) {
          const cp = clamp((e.rawLt - 0.26) / 0.74, 0, 1);
          const pulse = Math.sin(cp * Math.PI);
          const cr = e.baseR * (0.55 + pulse * 0.68);
          emitGlow(ctx, e, e.cx, e.cy, cr * 1.15, e.col, pulse * e.alpha * 0.88);
          drawStar4(ctx, e.cx, e.cy, cr, cr * 0.16, e.rawLt * 3.2);
          ctx.fillStyle = hexToRgba('#ffffff', pulse * e.alpha * 0.98); ctx.fill();
        }
      },
    },
    // ==================== 二创基础通用积木 ====================
    {
      id: 'energy_gather',
      label: '聚能吸流',
      cat: '基础通用',
      tip: '向心聚能流线与收缩光环，百搭起手蓄力',
      defaultAnchor: 'caster',
      draw: function (ctx) {
        const e = resolveEnv(arguments);
        const rays = clamp(Math.round(e.cnt * 0.8), 6, e.isCompact ? 12 : 20);
        const maxR = e.baseR * 1.85;
        const p = clamp(e.rawLt, 0, 1);
        const coreR = e.baseR * (0.22 + 0.52 * p);
        emitGlow(ctx, e, e.cx, e.cy, coreR * 1.8, e.col, e.alpha * (0.38 + 0.45 * p));
        // 收缩聚能双环
        for (let k = 0; k < 2; k++) {
          const kp = (p * 1.45 + k * 0.5) % 1;
          const rr = maxR * (1 - kp * 0.86);
          const ra = Math.sin(kp * Math.PI) * e.alpha;
          ctx.strokeStyle = hexToRgba(k === 0 ? e.col : e.altCol, ra * 0.72);
          ctx.lineWidth = Math.max(1.2, (2.6 - kp * 1.2) * e.scale);
          ctx.beginPath(); ctx.arc(e.cx, e.cy, rr, 0, Math.PI * 2); ctx.stroke();
        }
        // 向心弧形吸流线与光尘
        ctx.lineCap = 'round';
        for (let i = 0; i < rays; i++) {
          const seed = e.rnd();
          const baseA = e.radAngle + (i / rays) * Math.PI * 2 + seed * 0.35;
          const lp = (p * (1.25 + (i % 3) * 0.2) + seed) % 1;
          const rHead = maxR * (1 - lp * 0.92);
          const rTail = Math.min(maxR * 1.12, rHead + e.baseR * (0.45 + (1 - lp) * 0.35));
          const swirl = (1 - lp) * 0.42;
          const aHead = baseA + swirl * 0.35;
          const aTail = baseA + swirl;
          const aMid = (aHead + aTail) * 0.5 + 0.14;
          const rMid = (rHead + rTail) * 0.5;
          const la = Math.sin(lp * Math.PI) * e.alpha;
          ctx.beginPath();
          ctx.moveTo(e.cx + Math.cos(aTail) * rTail, e.cy + Math.sin(aTail) * rTail);
          ctx.quadraticCurveTo(e.cx + Math.cos(aMid) * rMid, e.cy + Math.sin(aMid) * rMid, e.cx + Math.cos(aHead) * rHead, e.cy + Math.sin(aHead) * rHead);
          ctx.strokeStyle = hexToRgba(i % 2 === 0 ? e.col : e.altCol, la * 0.85);
          ctx.lineWidth = Math.max(1.2, (1.5 + lp * 2.2) * e.scale);
          ctx.stroke();
          ctx.fillStyle = hexToRgba('#ffffff', la * 0.92);
          ctx.beginPath(); ctx.arc(e.cx + Math.cos(aHead) * rHead, e.cy + Math.sin(aHead) * rHead, Math.max(1.2, 2.0 * e.scale), 0, Math.PI * 2); ctx.fill();
        }
        // 中心高能核与星闪
        ctx.fillStyle = hexToRgba(e.altCol, e.alpha * (0.45 + 0.4 * p));
        ctx.beginPath(); ctx.arc(e.cx, e.cy, coreR * 0.55, 0, Math.PI * 2); ctx.fill();
        drawStar4(ctx, e.cx, e.cy, coreR * 0.92, coreR * 0.18, e.radAngle + p * 2.4);
        ctx.fillStyle = hexToRgba('#ffffff', e.alpha * (0.55 + 0.42 * p)); ctx.fill();
      },
    },
    {
      id: 'orb_shot',
      label: '能量弹球',
      cat: '基础通用',
      tip: '可调弧度的拖尾飞行弹球（火球/灵玉/光弹通用）',
      defaultAnchor: 'from_to',
      draw: function (ctx) {
        const e = resolveEnv(arguments);
        const sx = e.ep.fR.cx, sy = e.ep.fR.cy, ex = e.ep.tR.cx, ey = e.ep.tR.cy;
        const dx = ex - sx, dy = ey - sy;
        const dist = Math.max(24, Math.hypot(dx, dy));
        const nx = -dy / dist, ny = dx / dist;
        const arcH = Math.sin(e.radAngle || 0.28) * dist * 0.28;
        const cpx = (sx + ex) * 0.5 + nx * arcH;
        const cpy = (sy + ey) * 0.5 + ny * arcH;
        const flyP = clamp(e.rawLt / 0.82, 0, 1);
        const hm = 1 - flyP;
        const headX = hm * hm * sx + 2 * hm * flyP * cpx + flyP * flyP * ex;
        const headY = hm * hm * sy + 2 * hm * flyP * cpy + flyP * flyP * ey;
        const orbR = Math.max(10, e.baseR * 0.44) * (flyP < 0.12 ? 0.5 + flyP * 4 : 1);
        // 拖尾光带（复用 _PT_POOL / _PT_VIEW，零逐帧分配）
        const steps = e.isCompact ? 8 : 14;
        const tailU0 = Math.max(0, flyP - 0.42);
        _PT_VIEW.length = steps + 1;
        for (let i = 0; i <= steps; i++) {
          const u = tailU0 + (flyP - tailU0) * (i / steps);
          const m = 1 - u;
          const pt = _PT_POOL[i];
          pt.x = m * m * sx + 2 * m * u * cpx + u * u * ex;
          pt.y = m * m * sy + 2 * m * u * cpy + u * u * ey;
          _PT_VIEW[i] = pt;
        }
        const tailAlpha = e.alpha * (e.rawLt > 0.82 ? clamp(1 - (e.rawLt - 0.82) / 0.18, 0, 1) : 1);
        if (_PT_VIEW.length >= 2 && tailAlpha > 0.02) {
          if (e.api && typeof e.api.drawRibbonTrail === 'function') {
            try { e.api.drawRibbonTrail(ctx, _PT_VIEW, { width: orbR * 1.45, color: e.col, coreColor: '#ffffff', alpha: tailAlpha * 0.9 }); } catch (_) {}
          } else {
            ctx.beginPath();
            for (let i = 0; i <= steps; i++) {
              const pt = _PT_POOL[i];
              if (i === 0) ctx.moveTo(pt.x, pt.y); else ctx.lineTo(pt.x, pt.y);
            }
            ctx.lineCap = 'round';
            ctx.strokeStyle = hexToRgba(e.col, tailAlpha * 0.24); ctx.lineWidth = orbR * 1.72; ctx.stroke();
            ctx.strokeStyle = hexToRgba(e.col, tailAlpha * 0.72); ctx.lineWidth = orbR * 1.12; ctx.stroke();
            ctx.strokeStyle = hexToRgba('#ffffff', tailAlpha * 0.90); ctx.lineWidth = orbR * 0.40; ctx.stroke();
          }
        }
        const head = _PT_POOL[steps];
        head.x = headX; head.y = headY;
        // 飞行主体与自旋能量弧
        if (e.rawLt <= 0.86) {
          emitGlow(ctx, e, head.x, head.y, orbR * 2.35, e.col, tailAlpha * 0.85);
          ctx.fillStyle = hexToRgba(e.col, tailAlpha * 0.9);
          ctx.beginPath(); ctx.arc(head.x, head.y, orbR, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = hexToRgba(e.altCol, tailAlpha * 0.92);
          ctx.beginPath(); ctx.arc(head.x, head.y, orbR * 0.68, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = hexToRgba('#ffffff', tailAlpha * 0.98);
          ctx.beginPath(); ctx.arc(head.x, head.y, orbR * 0.36, 0, Math.PI * 2); ctx.fill();
          // 双道环绕等离子弧
          ctx.strokeStyle = hexToRgba(e.altCol, tailAlpha * 0.88);
          ctx.lineWidth = Math.max(1.3, 2.2 * e.scale);
          for (let k = 0; k < 2; k++) {
            const a0 = e.rawLt * 10 + k * Math.PI;
            ctx.beginPath(); ctx.arc(head.x, head.y, orbR * 1.25, a0, a0 + Math.PI * 0.72); ctx.stroke();
          }
          // 沿途火星
          const spN = e.isCompact ? 4 : 7;
          for (let i = 0; i < spN; i++) {
            const su = Math.max(0, flyP - (i + 1) * 0.055);
            const sm = 1 - su;
            const spx = sm * sm * sx + 2 * sm * su * cpx + su * su * ex;
            const spy = sm * sm * sy + 2 * sm * su * cpy + su * su * ey;
            const off = ((i % 2 === 0 ? 1 : -1) * (4 + (i * 3) % 9)) * e.scale;
            ctx.fillStyle = hexToRgba(i % 2 === 0 ? e.altCol : '#ffffff', tailAlpha * (1 - i / spN));
            ctx.beginPath(); ctx.arc(spx + nx * off, spy + ny * off, Math.max(1.2, 2.2 * e.scale), 0, Math.PI * 2); ctx.fill();
          }
        }
        // 命中溅射闪光
        if (e.rawLt > 0.72) {
          const hp = clamp((e.rawLt - 0.72) / 0.28, 0, 1);
          const hr = orbR * (1.2 + hp * 2.2);
          const ha = (1 - hp) * e.alpha;
          emitGlow(ctx, e, ex, ey, hr * 1.35, e.altCol, ha * 0.85);
          ctx.strokeStyle = hexToRgba(e.col, ha * 0.88);
          ctx.lineWidth = Math.max(1.6, 3.6 * e.scale * (1 - hp * 0.5));
          ctx.beginPath(); ctx.arc(ex, ey, hr, 0, Math.PI * 2); ctx.stroke();
          drawStar4(ctx, ex, ey, hr * 0.95, hr * 0.2, e.rawLt * 4);
          ctx.fillStyle = hexToRgba('#ffffff', ha * 0.95); ctx.fill();
        }
      },
    },
    {
      id: 'pierce_thrust',
      label: '突刺锋芒',
      cat: '基础通用',
      tip: '高速突刺锥芒与音爆环（长枪/细剑/拳冲通用）',
      defaultAnchor: 'from_to',
      draw: function (ctx) {
        const e = resolveEnv(arguments);
        const isLine = e.layer.anchor === 'from_to';
        const sx = isLine ? e.ep.fR.cx : (e.cx - Math.cos(e.radAngle) * e.baseR * 1.4);
        const sy = isLine ? e.ep.fR.cy : (e.cy - Math.sin(e.radAngle) * e.baseR * 1.4);
        const ex = isLine ? e.ep.tR.cx : (e.cx + Math.cos(e.radAngle) * e.baseR * 0.9);
        const ey = isLine ? e.ep.tR.cy : (e.cy + Math.sin(e.radAngle) * e.baseR * 0.9);
        const ang = Math.atan2(ey - sy, ex - sx);
        const dist = Math.max(36, Math.hypot(ex - sx, ey - sy));
        const p = clamp(e.lt, 0, 1.08);
        const tipDist = dist * clamp(p * 1.28, 0.15, 1.12);
        const coneLen = Math.min(tipDist, e.baseR * 1.95);
        const coneW = e.baseR * 0.42 * (1 - e.rawLt * 0.35);
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(ang);
        // 穿透风压尾迹
        const streaks = e.isCompact ? 4 : 7;
        ctx.lineCap = 'round';
        for (let i = 0; i < streaks; i++) {
          const frac = (i / (streaks - 1)) - 0.5;
          const syOff = frac * coneW * 1.75;
          const x1 = Math.max(0, tipDist - coneLen * (0.7 + (i % 2) * 0.35));
          const x2 = tipDist - Math.abs(frac) * coneLen * 0.35;
          ctx.beginPath(); ctx.moveTo(x1, syOff); ctx.lineTo(x2, syOff * 0.35);
          ctx.strokeStyle = hexToRgba(i % 2 === 0 ? e.col : e.altCol, e.alpha * 0.72);
          ctx.lineWidth = Math.max(1.2, 2.2 * e.scale); ctx.stroke();
        }
        // 三层锐利突刺锥芒
        const drawCone = (lenMul, wMul, fillCol, aMul) => {
          const xTip = tipDist;
          const xBase = tipDist - coneLen * lenMul;
          ctx.beginPath();
          ctx.moveTo(xTip, 0);
          ctx.lineTo(xBase, -coneW * wMul);
          ctx.lineTo(xBase + coneLen * lenMul * 0.22, 0);
          ctx.lineTo(xBase, coneW * wMul);
          ctx.closePath();
          ctx.fillStyle = hexToRgba(fillCol, e.alpha * aMul);
          ctx.fill();
        };
        drawCone(1.12, 1.25, e.col, 0.34);
        drawCone(1.0, 0.85, e.altCol, 0.86);
        drawCone(0.86, 0.42, '#ffffff', 0.98);
        // 音爆椭圆激波环
        const rings = e.isCompact ? 2 : 3;
        for (let r = 0; r < rings; r++) {
          const rxPos = tipDist - coneLen * (0.28 + r * 0.28);
          if (rxPos < 0) continue;
          const ringR = coneW * (0.85 + r * 0.42 + e.rawLt * 0.45);
          ctx.strokeStyle = hexToRgba(r === 0 ? '#ffffff' : e.altCol, e.alpha * (0.85 - r * 0.2));
          ctx.lineWidth = Math.max(1.4, (3.2 - r * 0.6) * e.scale);
          ctx.beginPath();
          ctx.ellipse(rxPos, 0, ringR * 0.32, ringR, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
        // 锋尖爆闪
        const tx = sx + Math.cos(ang) * tipDist, ty = sy + Math.sin(ang) * tipDist;
        emitGlow(ctx, e, tx, ty, e.baseR * 0.9, e.col, e.alpha * 0.72);
        drawStar4(ctx, tx, ty, e.baseR * 0.58 * (1 - e.rawLt * 0.3), e.baseR * 0.12, ang);
        ctx.fillStyle = hexToRgba('#ffffff', e.alpha * 0.96); ctx.fill();
      },
    },
    {
      id: 'impact_flash',
      label: '冲击星芒',
      cat: '基础通用',
      tip: '动漫打击感冲击星芒与漫画集中线，叠在命中点瞬间提劲',
      defaultAnchor: 'target',
      draw: function (ctx) {
        const e = resolveEnv(arguments);
        const p = clamp(e.rawLt, 0, 1);
        const burst = p < 0.25 ? p / 0.25 : clamp(1 - (p - 0.25) / 0.75, 0, 1);
        const r = e.baseR * (0.95 + p * 0.95);
        emitGlow(ctx, e, e.cx, e.cy, r * 1.1, e.col, burst * e.alpha * 0.82);
        // 漫画放射集中线
        const spikes = clamp(e.cnt, 8, e.isCompact ? 14 : 24);
        for (let i = 0; i < spikes; i++) {
          const a = e.radAngle + (i / spikes) * Math.PI * 2 + (e.rnd() - 0.5) * 0.16;
          const rIn = r * (0.28 + (i % 3) * 0.12);
          const rOut = r * (1.15 + (i % 2) * 0.52 + e.rnd() * 0.28);
          const w = Math.max(1.2, (i % 2 === 0 ? 3.2 : 1.8) * e.scale * burst);
          ctx.beginPath();
          ctx.moveTo(e.cx + Math.cos(a) * rIn, e.cy + Math.sin(a) * rIn);
          ctx.lineTo(e.cx + Math.cos(a) * rOut, e.cy + Math.sin(a) * rOut);
          ctx.strokeStyle = hexToRgba(i % 3 === 0 ? '#ffffff' : (i % 2 === 0 ? e.altCol : e.col), burst * e.alpha * 0.9);
          ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.stroke();
        }
        // 高对比冲击新月环
        ctx.strokeStyle = hexToRgba(e.col, burst * e.alpha * 0.85);
        ctx.lineWidth = Math.max(2, 5.5 * e.scale * burst);
        ctx.beginPath(); ctx.arc(e.cx, e.cy, r * 0.62, e.radAngle, e.radAngle + Math.PI * 1.35); ctx.stroke();
        // 双层八芒星闪
        drawStar4(ctx, e.cx, e.cy, r * 1.08, r * 0.16, e.radAngle);
        ctx.fillStyle = hexToRgba(e.altCol, burst * e.alpha * 0.85); ctx.fill();
        drawStar4(ctx, e.cx, e.cy, r * 0.72, r * 0.12, e.radAngle + Math.PI * 0.25);
        ctx.fillStyle = hexToRgba('#ffffff', burst * e.alpha * 0.98); ctx.fill();
      },
    },
    {
      id: 'ground_crack',
      label: '裂地碎石',
      cat: '基础通用',
      tip: '放射状地裂发光缝与飞溅碎石，重砸/岩土/锤击百搭',
      defaultAnchor: 'target',
      draw: function (ctx) {
        const e = resolveEnv(arguments);
        const p = clamp(e.rawLt, 0, 1);
        const openP = clamp(e.lt * 1.35, 0, 1);
        const gy = e.cy + e.baseR * 0.34;
        const rx = e.baseR * 1.55;
        const ry = e.baseR * 0.62;
        emitGlow(ctx, e, e.cx, gy, rx * 0.85, e.col, e.alpha * (1 - p * 0.45) * 0.65);
        // 地表冲击尘环
        ctx.strokeStyle = hexToRgba(e.altCol, e.alpha * (1 - p * 0.6) * 0.72);
        ctx.lineWidth = Math.max(1.5, 3.6 * e.scale * (1 - p * 0.5));
        ctx.beginPath(); ctx.ellipse(e.cx, gy, rx * (0.35 + p * 0.72), ry * (0.35 + p * 0.72), 0, 0, Math.PI * 2); ctx.stroke();
        // 放射锯齿裂纹（暗底缝 + 发光岩浆/能量芯）
        const cracks = e.isCompact ? 5 : 8;
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        for (let i = 0; i < cracks; i++) {
          const a = e.radAngle + (i / cracks) * Math.PI * 2 + (e.rnd() - 0.5) * 0.25;
          const len = (0.72 + e.rnd() * 0.45) * openP;
          const segs = 3;
          _PT_POOL[0].x = e.cx; _PT_POOL[0].y = gy;
          for (let s = 1; s <= segs; s++) {
            const f = (s / segs) * len;
            const jit = (e.rnd() - 0.5) * 0.22;
            _PT_POOL[s].x = e.cx + Math.cos(a + jit) * rx * f;
            _PT_POOL[s].y = gy + Math.sin(a + jit) * ry * f;
          }
          ctx.beginPath();
          ctx.moveTo(_PT_POOL[0].x, _PT_POOL[0].y);
          for (let s = 1; s <= segs; s++) ctx.lineTo(_PT_POOL[s].x, _PT_POOL[s].y);
          ctx.strokeStyle = hexToRgba('#0f172a', e.alpha * 0.78);
          ctx.lineWidth = Math.max(2.6, 5.2 * e.scale); ctx.stroke();
          ctx.strokeStyle = hexToRgba(e.col, e.alpha * 0.92);
          ctx.lineWidth = Math.max(1.5, 2.8 * e.scale); ctx.stroke();
          ctx.strokeStyle = hexToRgba(e.altCol, e.alpha * 0.85);
          ctx.lineWidth = Math.max(0.8, 1.3 * e.scale); ctx.stroke();
        }
        // 抛飞棱角碎石
        const rocks = clamp(Math.round(e.cnt * 0.55), 5, e.isCompact ? 7 : 12);
        for (let i = 0; i < rocks; i++) {
          const ra = (i / rocks) * Math.PI * 2 + e.rnd() * 0.5;
          const spd = 0.55 + e.rnd() * 0.85;
          const dx = Math.cos(ra) * e.baseR * 1.15 * spd * p;
          const dy = -e.baseR * (0.95 + e.rnd() * 0.65) * p + e.baseR * 1.55 * p * p;
          const sz = Math.max(2.5, (3.2 + e.rnd() * 4.5) * e.scale * (1 - p * 0.35));
          ctx.save();
          ctx.translate(e.cx + dx, gy + dy);
          ctx.rotate(ra + p * 6 * (i % 2 === 0 ? 1 : -1));
          ctx.beginPath();
          ctx.moveTo(-sz, -sz * 0.35); ctx.lineTo(sz * 0.25, -sz * 0.9);
          ctx.lineTo(sz, sz * 0.2); ctx.lineTo(sz * 0.1, sz * 0.85); ctx.lineTo(-sz * 0.8, sz * 0.45);
          ctx.closePath();
          ctx.fillStyle = hexToRgba(i % 3 === 0 ? e.altCol : '#334155', e.alpha * 0.92); ctx.fill();
          ctx.strokeStyle = hexToRgba(e.col, e.alpha * 0.88); ctx.lineWidth = Math.max(1, 1.4 * e.scale); ctx.stroke();
          ctx.restore();
        }
      },
    },
    {
      id: 'flame_burst',
      label: '烈焰燃爆',
      cat: '基础通用',
      tip: '多层卷曲火舌与升腾余烬，换色即成业火/冥火/幽焰',
      defaultAnchor: 'target',
      draw: function (ctx) {
        const e = resolveEnv(arguments);
        const p = clamp(e.rawLt, 0, 1);
        const env = Math.sin(p * Math.PI);
        const gy = e.cy + e.baseR * 0.42;
        emitGlow(ctx, e, e.cx, e.cy, e.baseR * (1.25 + env * 0.55), e.col, e.alpha * 0.78);
        // 底部热浪环
        ctx.strokeStyle = hexToRgba(e.col, e.alpha * (1 - p * 0.5) * 0.72);
        ctx.lineWidth = Math.max(1.5, 3.2 * e.scale);
        ctx.beginPath(); ctx.ellipse(e.cx, gy, e.baseR * (0.55 + p * 0.85), e.baseR * (0.22 + p * 0.3), 0, 0, Math.PI * 2); ctx.stroke();
        // 多层舞动火舌
        const tongues = e.isCompact ? 5 : 9;
        for (let i = 0; i < tongues; i++) {
          const frac = (i / (tongues - 1)) - 0.5;
          const bx = e.cx + frac * e.baseR * 1.35;
          const hMul = (1 - Math.abs(frac) * 0.9) * (0.85 + (i % 3) * 0.22);
          const fh = e.baseR * (1.35 + env * 0.95) * hMul;
          const fw = e.baseR * (0.28 + (1 - Math.abs(frac)) * 0.16);
          const sway = Math.sin(p * 11 + i * 1.7) * e.baseR * 0.22;
          const drawTongue = (scaleW, scaleH, colorHex, aMul) => {
            const w = fw * scaleW, h = fh * scaleH;
            ctx.beginPath();
            ctx.moveTo(bx - w, gy);
            ctx.bezierCurveTo(bx - w * 1.15, gy - h * 0.45, bx + sway * 0.6 - w * 0.35, gy - h * 0.78, bx + sway, gy - h);
            ctx.bezierCurveTo(bx + sway * 0.6 + w * 0.35, gy - h * 0.78, bx + w * 1.15, gy - h * 0.45, bx + w, gy);
            ctx.closePath();
            ctx.fillStyle = hexToRgba(colorHex, e.alpha * aMul);
            ctx.fill();
          };
          drawTongue(1.08, 1.0, e.col, 0.52);
          drawTongue(0.72, 0.78, e.altCol, 0.82);
          if (Math.abs(frac) < 0.32) drawTongue(0.38, 0.52, '#ffffff', 0.92);
        }
        // 上升火星余烬
        const embers = clamp(Math.round(e.cnt * 0.65), 6, e.isCompact ? 8 : 15);
        for (let i = 0; i < embers; i++) {
          const seed = e.rnd();
          const ep = (p * 1.2 + seed * 0.6) % 1;
          const ex = e.cx + (e.rnd() - 0.5) * e.baseR * 2.1 + Math.sin(ep * 8 + i) * 10 * e.scale;
          const ey = gy - ep * e.baseR * 2.35;
          const er = Math.max(1.3, (2.6 - ep * 1.4) * e.scale);
          ctx.fillStyle = hexToRgba(i % 2 === 0 ? e.altCol : '#ffffff', (1 - ep) * e.alpha * 0.95);
          ctx.beginPath(); ctx.arc(ex, ey, er, 0, Math.PI * 2); ctx.fill();
        }
      },
    },
    {
      id: 'ice_spikes',
      label: '冰晶穿刺',
      cat: '基础通用',
      tip: '棱面晶刺破土簇射，换色可作冰刺/结晶/岩枪',
      defaultAnchor: 'target',
      draw: function (ctx) {
        const e = resolveEnv(arguments);
        const p = clamp(e.rawLt, 0, 1);
        const thrust = clamp(e.lt * 1.35, 0, 1);
        const gy = e.cy + e.baseR * 0.42;
        emitGlow(ctx, e, e.cx, gy - e.baseR * 0.35, e.baseR * 1.35, e.col, e.alpha * 0.68);
        // 簇状棱面晶刺
        const count = e.isCompact ? 5 : 7;
        for (let i = 0; i < count; i++) {
          const frac = (i / (count - 1)) - 0.5;
          const tilt = e.radAngle * 0.35 + frac * 0.85;
          const bx = e.cx + frac * e.baseR * 1.15;
          const delay = Math.abs(frac) * 0.22;
          const sp = clamp((thrust - delay) / (1 - delay), 0, 1);
          if (sp <= 0.02) continue;
          const len = e.baseR * (1.72 - Math.abs(frac) * 0.72) * sp;
          const wid = e.baseR * (0.24 - Math.abs(frac) * 0.08);
          ctx.save();
          ctx.translate(bx, gy);
          ctx.rotate(tilt);
          // 暗面与亮面双棱面
          ctx.beginPath();
          ctx.moveTo(0, -len); ctx.lineTo(-wid, -len * 0.28); ctx.lineTo(-wid * 0.68, 0); ctx.lineTo(0, 0);
          ctx.closePath();
          ctx.fillStyle = hexToRgba(e.col, e.alpha * 0.84); ctx.fill();
          ctx.beginPath();
          ctx.moveTo(0, -len); ctx.lineTo(wid, -len * 0.28); ctx.lineTo(wid * 0.68, 0); ctx.lineTo(0, 0);
          ctx.closePath();
          ctx.fillStyle = hexToRgba(e.altCol, e.alpha * 0.92); ctx.fill();
          // 脊线与锐利白边
          ctx.beginPath();
          ctx.moveTo(0, -len); ctx.lineTo(-wid, -len * 0.28); ctx.lineTo(-wid * 0.68, 0);
          ctx.moveTo(0, -len); ctx.lineTo(wid, -len * 0.28); ctx.lineTo(wid * 0.68, 0);
          ctx.moveTo(0, -len); ctx.lineTo(0, -len * 0.08);
          ctx.strokeStyle = hexToRgba('#ffffff', e.alpha * 0.94);
          ctx.lineWidth = Math.max(1.1, 1.8 * e.scale); ctx.stroke();
          ctx.restore();
        }
        // 寒晶碎屑星闪
        const glints = e.isCompact ? 4 : 8;
        for (let i = 0; i < glints; i++) {
          const gx = e.cx + (e.rnd() - 0.5) * e.baseR * 2.1;
          const gy2 = gy - e.baseR * (0.25 + e.rnd() * 1.45) - p * 18 * e.scale;
          const gr = Math.max(3, (5 + e.rnd() * 4) * e.scale) * Math.sin(clamp(p * 1.3, 0, 1) * Math.PI);
          drawStar4(ctx, gx, gy2, gr, gr * 0.25, p * 2 + i);
          ctx.fillStyle = hexToRgba('#ffffff', e.alpha * 0.94); ctx.fill();
        }
      },
    },
    {
      id: 'aura_rise',
      label: '气焰升腾',
      cat: '基础通用',
      tip: '周身升腾气焰与底环，增益/变身/觉醒通用',
      defaultAnchor: 'caster',
      draw: function (ctx) {
        const e = resolveEnv(arguments);
        const p = clamp(e.rawLt, 0, 1);
        const env = Math.sin(p * Math.PI);
        const gy = e.cy + e.baseR * 0.48;
        emitGlow(ctx, e, e.cx, e.cy, e.baseR * 1.45, e.col, env * e.alpha * 0.68);
        // 脚底扩散气环
        for (let k = 0; k < 2; k++) {
          const kp = (p * 1.6 + k * 0.5) % 1;
          ctx.strokeStyle = hexToRgba(k === 0 ? e.col : e.altCol, Math.sin(kp * Math.PI) * e.alpha * 0.85);
          ctx.lineWidth = Math.max(1.5, 3.0 * e.scale);
          ctx.beginPath();
          ctx.ellipse(e.cx, gy, e.baseR * (0.55 + kp * 0.72), e.baseR * (0.2 + kp * 0.25), 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        // 竖向升腾气焰流带
        const streams = e.isCompact ? 6 : 10;
        ctx.lineCap = 'round';
        for (let i = 0; i < streams; i++) {
          const frac = (i / (streams - 1)) - 0.5;
          const sp = (p * 1.5 + (i % 4) * 0.24) % 1;
          const xBase = e.cx + frac * e.baseR * 1.55;
          const yBot = gy - sp * e.baseR * 0.55;
          const yTop = yBot - e.baseR * (0.95 + (1 - Math.abs(frac)) * 0.85);
          const sway = Math.sin(p * 10 + i * 1.4) * e.baseR * 0.16;
          const sa = Math.sin(sp * Math.PI) * e.alpha;
          ctx.beginPath();
          ctx.moveTo(xBase, yBot);
          ctx.quadraticCurveTo(xBase + sway, (yBot + yTop) * 0.5, xBase - sway * 0.5, yTop);
          ctx.strokeStyle = hexToRgba(e.col, sa * 0.42);
          ctx.lineWidth = Math.max(4, 9 * e.scale); ctx.stroke();
          ctx.strokeStyle = hexToRgba(i % 2 === 0 ? e.altCol : '#ffffff', sa * 0.88);
          ctx.lineWidth = Math.max(1.4, 2.8 * e.scale); ctx.stroke();
        }
      },
    },
    {
      id: 'heal_motes',
      label: '圣光愈尘',
      cat: '基础通用',
      tip: '柔和上升光环、十字星芒与光尘，治疗/回复/祝福必备',
      defaultAnchor: 'target',
      draw: function (ctx) {
        const e = resolveEnv(arguments);
        const p = clamp(e.rawLt, 0, 1);
        const gy = e.cy + e.baseR * 0.45;
        emitGlow(ctx, e, e.cx, e.cy, e.baseR * 1.4, e.col, e.alpha * 0.62);
        // 双重上升圣光环
        for (let k = 0; k < 2; k++) {
          const kp = clamp(p * 1.25 - k * 0.22, 0, 1);
          if (kp <= 0 || kp >= 1) continue;
          const ry = gy - kp * e.baseR * 1.55;
          const rad = e.baseR * (0.78 + Math.sin(kp * Math.PI) * 0.25);
          const ra = Math.sin(kp * Math.PI) * e.alpha;
          ctx.strokeStyle = hexToRgba(k === 0 ? e.col : e.altCol, ra * 0.85);
          ctx.lineWidth = Math.max(1.6, 3.2 * e.scale);
          ctx.beginPath(); ctx.ellipse(e.cx, ry, rad, rad * 0.34, 0, 0, Math.PI * 2); ctx.stroke();
        }
        // 上升十字星辉与光尘
        const n = clamp(Math.round(e.cnt * 0.75), 6, e.isCompact ? 9 : 16);
        ctx.lineCap = 'round';
        for (let i = 0; i < n; i++) {
          const seed = e.rnd();
          const mp = (p * 1.15 + seed * 0.55) % 1;
          const mx = e.cx + (e.rnd() - 0.5) * e.baseR * 1.9 + Math.sin(mp * 6 + i) * 7 * e.scale;
          const my = gy - mp * e.baseR * 2.05;
          const ma = Math.sin(mp * Math.PI) * e.alpha;
          const sz = Math.max(3, (4.5 + (i % 3) * 2.2) * e.scale);
          if (i % 2 === 0) {
            // 治愈十字
            ctx.strokeStyle = hexToRgba(i % 4 === 0 ? '#ffffff' : e.altCol, ma * 0.95);
            ctx.lineWidth = Math.max(1.5, 2.3 * e.scale);
            ctx.beginPath();
            ctx.moveTo(mx - sz, my); ctx.lineTo(mx + sz, my);
            ctx.moveTo(mx, my - sz); ctx.lineTo(mx, my + sz);
            ctx.stroke();
          } else {
            ctx.fillStyle = hexToRgba(i % 3 === 0 ? '#ffffff' : e.col, ma * 0.9);
            ctx.beginPath(); ctx.arc(mx, my, sz * 0.45, 0, Math.PI * 2); ctx.fill();
          }
        }
      },
    },
    {
      id: 'shield_dome',
      label: '守护光穹',
      cat: '基础通用',
      tip: '通透能量护盾穹顶与流光扫面，格挡/屏障/减伤必备',
      defaultAnchor: 'caster',
      draw: function (ctx) {
        const e = resolveEnv(arguments);
        const p = clamp(e.rawLt, 0, 1);
        const pop = p < 0.2 ? applyEase('outBack', p / 0.2) : 1;
        const r = e.baseR * 1.15 * pop;
        emitGlow(ctx, e, e.cx, e.cy, r * 1.25, e.col, e.alpha * 0.45);
        // 穹顶通透填充与双层护壁环
        ctx.fillStyle = hexToRgba(e.col, e.alpha * 0.16);
        ctx.beginPath(); ctx.arc(e.cx, e.cy, r, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = hexToRgba(e.col, e.alpha * 0.45);
        ctx.lineWidth = Math.max(4, 8 * e.scale);
        ctx.beginPath(); ctx.arc(e.cx, e.cy, r, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = hexToRgba(e.altCol, e.alpha * 0.92);
        ctx.lineWidth = Math.max(1.6, 2.6 * e.scale);
        ctx.beginPath(); ctx.arc(e.cx, e.cy, r, 0, Math.PI * 2); ctx.stroke();
        // 经纬旋转力场弧与内嵌六边形能量晶格（390px 窄屏减省次级弧线）
        ctx.strokeStyle = hexToRgba(e.altCol, e.alpha * 0.58);
        ctx.lineWidth = Math.max(1.0, 1.6 * e.scale);
        ctx.beginPath(); ctx.ellipse(e.cx, e.cy, r * 0.96, r * 0.34, e.radAngle, 0, Math.PI * 2); ctx.stroke();
        if (!e.isCompact) {
          ctx.beginPath(); ctx.ellipse(e.cx, e.cy, r * 0.38, r * 0.96, e.radAngle + p * 1.2, 0, Math.PI * 2); ctx.stroke();
          ctx.beginPath();
          const hexR = r * 0.62;
          for (let h = 0; h < 6; h++) {
            const ha = e.radAngle + p * 0.6 + h * (Math.PI / 3);
            const hx = e.cx + Math.cos(ha) * hexR, hy = e.cy + Math.sin(ha) * hexR;
            if (h === 0) ctx.moveTo(hx, hy); else ctx.lineTo(hx, hy);
          }
          ctx.closePath();
          ctx.strokeStyle = hexToRgba(e.altCol, e.alpha * 0.42);
          ctx.lineWidth = Math.max(1.0, 1.4 * e.scale);
          ctx.stroke();
        }
        // 扫面高光弧（护盾反光质感）
        const sheenA = -Math.PI * 0.8 + p * Math.PI * 1.1;
        ctx.strokeStyle = hexToRgba('#ffffff', e.alpha * 0.92);
        ctx.lineWidth = Math.max(2.0, 3.6 * e.scale); ctx.lineCap = 'round';
        ctx.beginPath(); ctx.arc(e.cx, e.cy, r * 0.88, sheenA, sheenA + 0.65); ctx.stroke();
        // 顶部菱形反光点
        drawStar4(ctx, e.cx + Math.cos(sheenA + 0.32) * r * 0.88, e.cy + Math.sin(sheenA + 0.32) * r * 0.88, r * 0.22, r * 0.06, p * 2);
        ctx.fillStyle = hexToRgba('#ffffff', e.alpha * 0.95); ctx.fill();
      },
    },
    {
      id: 'wave_arc',
      label: '扇形波纹',
      cat: '基础通用',
      tip: '定向扩散扇形气浪/声波/吐息冲击，风压与散射通用',
      defaultAnchor: 'from_to',
      draw: function (ctx) {
        const e = resolveEnv(arguments);
        const isLine = e.layer.anchor === 'from_to';
        const sx = isLine ? e.ep.fR.cx : e.cx;
        const sy = isLine ? e.ep.fR.cy : e.cy;
        const ang = isLine ? Math.atan2(e.ep.tR.cy - sy, e.ep.tR.cx - sx) : e.radAngle;
        const dist = isLine ? Math.max(60, Math.hypot(e.ep.tR.cx - sx, e.ep.tR.cy - sy)) : e.baseR * 2.2;
        const spread = 0.62;
        const p = clamp(e.rawLt, 0, 1);
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(ang);
        // 三重推进扇形波前
        const waves = e.isCompact ? 3 : 4;
        ctx.lineCap = 'round';
        for (let w = 0; w < waves; w++) {
          const wp = clamp(p * 1.28 - w * 0.14, 0, 1);
          if (wp <= 0.01) continue;
          const r = dist * (0.18 + wp * 0.92);
          const wa = Math.sin(wp * Math.PI) * e.alpha;
          ctx.beginPath(); ctx.arc(0, 0, r, -spread, spread);
          ctx.strokeStyle = hexToRgba(e.col, wa * 0.36);
          ctx.lineWidth = Math.max(6, 14 * e.scale * (1 - wp * 0.35)); ctx.stroke();
          ctx.strokeStyle = hexToRgba(w % 2 === 0 ? e.altCol : e.col, wa * 0.92);
          ctx.lineWidth = Math.max(2, 4.6 * e.scale * (1 - wp * 0.3)); ctx.stroke();
          ctx.strokeStyle = hexToRgba('#ffffff', wa * 0.88);
          ctx.lineWidth = Math.max(1, 1.8 * e.scale); ctx.stroke();
        }
        // 扇面疾风流线
        const rays = e.isCompact ? 5 : 8;
        for (let i = 0; i < rays; i++) {
          const frac = (i / (rays - 1)) - 0.5;
          const ra = frac * spread * 1.85;
          const r1 = dist * (0.14 + p * 0.42);
          const r2 = dist * (0.38 + p * 0.72);
          ctx.beginPath();
          ctx.moveTo(Math.cos(ra) * r1, Math.sin(ra) * r1);
          ctx.lineTo(Math.cos(ra) * r2, Math.sin(ra) * r2);
          ctx.strokeStyle = hexToRgba(i % 2 === 0 ? '#ffffff' : e.altCol, e.alpha * 0.68);
          ctx.lineWidth = Math.max(1.1, 2.0 * e.scale); ctx.stroke();
        }
        ctx.restore();
      },
    },
    {
      id: 'whip_lash',
      label: '鞭影光索',
      cat: '基础通用',
      tip: '柔韧 S 曲线光鞭/藤蔓/锁链抽击与末端爆闪',
      defaultAnchor: 'from_to',
      draw: function (ctx) {
        const e = resolveEnv(arguments);
        const sx = e.ep.fR.cx, sy = e.ep.fR.cy, ex = e.ep.tR.cx, ey = e.ep.tR.cy;
        const dx = ex - sx, dy = ey - sy;
        const dist = Math.max(40, Math.hypot(dx, dy));
        const nx = -dy / dist, ny = dx / dist;
        const p = clamp(e.rawLt, 0, 1);
        const reach = clamp(e.lt * 1.32, 0.1, 1);
        const segs = e.isCompact ? 12 : 18;
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.beginPath();
        for (let i = 0; i <= segs; i++) {
          const u = (i / segs) * reach;
          const wave = Math.sin(u * Math.PI * 2.5 - p * 12 + e.radAngle) * Math.sin(u * Math.PI) * dist * 0.18 * (1 - p * 0.35);
          const px = sx + dx * u + nx * wave;
          const py = sy + dy * u + ny * wave;
          _PT_POOL[i].x = px; _PT_POOL[i].y = py;
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.strokeStyle = hexToRgba(e.col, e.alpha * 0.38); ctx.lineWidth = Math.max(7, 13 * e.scale); ctx.stroke();
        ctx.strokeStyle = hexToRgba(e.col, e.alpha * 0.9); ctx.lineWidth = Math.max(3, 5.5 * e.scale); ctx.stroke();
        ctx.strokeStyle = hexToRgba(e.altCol, e.alpha * 0.92); ctx.lineWidth = Math.max(1.6, 2.8 * e.scale); ctx.stroke();
        ctx.strokeStyle = hexToRgba('#ffffff', e.alpha * 0.96); ctx.lineWidth = Math.max(0.9, 1.4 * e.scale); ctx.stroke();
        const tip = _PT_POOL[segs];
        if (tip && p > 0.28) {
          const cr = e.baseR * (0.48 + Math.sin(clamp((p - 0.28) / 0.72, 0, 1) * Math.PI) * 0.45);
          emitGlow(ctx, e, tip.x, tip.y, cr * 1.25, e.altCol, e.alpha * 0.82);
          drawStar4(ctx, tip.x, tip.y, cr, cr * 0.18, p * 5);
          ctx.fillStyle = hexToRgba('#ffffff', e.alpha * 0.96); ctx.fill();
        }
      },
    },
    {
      id: 'orbit_orbs',
      label: '环绕灵球',
      cat: '基础通用',
      tip: '3D 透视公转灵球与尾迹（法球/阴阳玉/浮游护盾通用）',
      defaultAnchor: 'caster',
      draw: function (ctx) {
        const e = resolveEnv(arguments);
        const p = clamp(e.rawLt, 0, 1);
        const n = clamp(Math.round(e.cnt * 0.25), 3, e.isCompact ? 4 : 6);
        const rx = e.baseR * 1.28;
        const ry = e.baseR * 0.52;
        _ORBIT_VIEW.length = n;
        for (let i = 0; i < n; i++) {
          const a = e.radAngle + (i / n) * Math.PI * 2 + p * Math.PI * 2.4;
          const depth = Math.sin(a);
          const slot = _ORBIT_POOL[i];
          slot.i = i; slot.a = a; slot.depth = depth;
          slot.x = e.cx + Math.cos(a) * rx; slot.y = e.cy + depth * ry;
          _ORBIT_VIEW[i] = slot;
        }
        _ORBIT_VIEW.sort((a, b) => a.depth - b.depth);
        ctx.strokeStyle = hexToRgba(e.col, e.alpha * 0.32);
        ctx.lineWidth = Math.max(1.1, 1.8 * e.scale);
        ctx.beginPath(); ctx.ellipse(e.cx, e.cy, rx, ry, 0, 0, Math.PI * 2); ctx.stroke();
        for (let k = 0; k < n; k++) {
          const it = _ORBIT_VIEW[k];
          const sz = Math.max(4.5, (6.5 + it.depth * 2.6) * e.scale);
          ctx.beginPath();
          for (let s = 0; s <= 6; s++) {
            const ta = it.a - s * 0.14;
            const tx = e.cx + Math.cos(ta) * rx, ty = e.cy + Math.sin(ta) * ry;
            if (s === 0) ctx.moveTo(tx, ty); else ctx.lineTo(tx, ty);
          }
          ctx.strokeStyle = hexToRgba(it.i % 2 === 0 ? e.col : e.altCol, e.alpha * 0.55);
          ctx.lineWidth = sz * 0.9; ctx.lineCap = 'round'; ctx.stroke();
          emitGlow(ctx, e, it.x, it.y, sz * 2.2, it.i % 2 === 0 ? e.col : e.altCol, e.alpha * 0.78);
          ctx.fillStyle = hexToRgba(it.i % 2 === 0 ? e.col : e.altCol, e.alpha * 0.92);
          ctx.beginPath(); ctx.arc(it.x, it.y, sz, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = hexToRgba('#ffffff', e.alpha * 0.96);
          ctx.beginPath(); ctx.arc(it.x, it.y, sz * 0.45, 0, Math.PI * 2); ctx.fill();
        }
      },
    },
    {
      id: 'claw_rend',
      label: '利爪撕裂',
      cat: '基础通用',
      tip: '多道平行兽爪/剑指撕裂痕与飞溅火星，猛击撕咬通用',
      defaultAnchor: 'target',
      draw: function (ctx) {
        const e = resolveEnv(arguments);
        const p = clamp(e.rawLt, 0, 1);
        const claws = e.isCompact ? 3 : 4;
        const len = e.baseR * 1.95;
        const gap = e.baseR * 0.3;
        ctx.save();
        ctx.translate(e.cx, e.cy);
        ctx.rotate(e.radAngle - 0.55);
        for (let i = 0; i < claws; i++) {
          const frac = i - (claws - 1) * 0.5;
          const delay = i * 0.06;
          const cp = clamp((e.lt - delay) / (1 - delay), 0, 1);
          if (cp <= 0.02) continue;
          const yOff = frac * gap;
          const xStart = -len * 0.55;
          const xEnd = xStart + len * (0.25 + cp * 0.85);
          const arch = -e.baseR * 0.24 * (1 - Math.abs(frac) * 0.15);
          const wid = Math.max(2.2, (5.2 - Math.abs(frac) * 0.8) * e.scale * (1 - p * 0.45));
          // 外层爪气红/主色
          ctx.beginPath();
          ctx.moveTo(xStart, yOff);
          ctx.quadraticCurveTo((xStart + xEnd) * 0.5, yOff + arch - wid * 1.4, xEnd, yOff + 2);
          ctx.quadraticCurveTo((xStart + xEnd) * 0.5, yOff + arch + wid * 1.4, xStart, yOff);
          ctx.closePath();
          ctx.fillStyle = hexToRgba(e.col, e.alpha * 0.82); ctx.fill();
          // 白热裂芯
          ctx.beginPath();
          ctx.moveTo(xStart + len * 0.08, yOff);
          ctx.quadraticCurveTo((xStart + xEnd) * 0.5, yOff + arch, xEnd - 2, yOff + 1);
          ctx.strokeStyle = hexToRgba('#ffffff', e.alpha * 0.96);
          ctx.lineWidth = Math.max(1.2, wid * 0.48); ctx.lineCap = 'round'; ctx.stroke();
        }
        ctx.restore();
        if (p > 0.18 && p < 0.78) {
          emitGlow(ctx, e, e.cx, e.cy, e.baseR * 0.95, e.altCol, e.alpha * 0.55);
        }
      },
    },
    {
      id: 'smoke_puff',
      label: '烟尘爆散',
      cat: '基础通用',
      tip: '动漫风格高光烟尘团爆散，忍术替身/炮击后坐/落地通用',
      defaultAnchor: 'target',
      draw: function (ctx) {
        const e = resolveEnv(arguments);
        const p = clamp(e.rawLt, 0, 1);
        const puffs = clamp(Math.round(e.cnt * 0.55), 6, e.isCompact ? 8 : 13);
        for (let i = 0; i < puffs; i++) {
          const a = e.radAngle + (i / puffs) * Math.PI * 2 + (e.rnd() - 0.5) * 0.35;
          const spd = 0.35 + e.rnd() * 0.85;
          const dist = e.baseR * 1.35 * spd * clamp(e.lt, 0, 1.05);
          const px = e.cx + Math.cos(a) * dist;
          const py = e.cy + Math.sin(a) * dist * 0.78 - p * 12 * e.scale;
          const pr = e.baseR * (0.28 + e.rnd() * 0.24) * (0.65 + p * 0.65);
          const pa = (1 - p * 0.82) * e.alpha;
          // 烟团主色暗底
          ctx.fillStyle = hexToRgba(e.isLight ? '#64748b' : '#334155', pa * 0.65);
          ctx.beginPath(); ctx.arc(px, py, pr, 0, Math.PI * 2); ctx.fill();
          // 烟团染色层
          ctx.fillStyle = hexToRgba(e.col, pa * 0.36);
          ctx.beginPath(); ctx.arc(px - pr * 0.12, py - pr * 0.14, pr * 0.86, 0, Math.PI * 2); ctx.fill();
          // 顶部受光高光弧
          ctx.strokeStyle = hexToRgba(e.altCol, pa * 0.82);
          ctx.lineWidth = Math.max(1.2, 2.2 * e.scale); ctx.lineCap = 'round';
          ctx.beginPath(); ctx.arc(px, py, pr * 0.88, -Math.PI * 0.85, -Math.PI * 0.18); ctx.stroke();
        }
      },
    },
    {
      id: 'curse_mists',
      label: '暗雾侵蚀',
      cat: '基础通用',
      tip: '地表蚀雾与上升瘴气/下沉减益符，毒伤/诅咒/削弱必备',
      defaultAnchor: 'target',
      draw: function (ctx) {
        const e = resolveEnv(arguments);
        const p = clamp(e.rawLt, 0, 1);
        const gy = e.cy + e.baseR * 0.44;
        emitGlow(ctx, e, e.cx, gy, e.baseR * 1.45, e.col, e.alpha * 0.65);
        // 腐蚀沼泽暗底圈
        ctx.fillStyle = hexToRgba('#0f172a', e.alpha * 0.55);
        ctx.beginPath(); ctx.ellipse(e.cx, gy, e.baseR * 1.25, e.baseR * 0.42, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = hexToRgba(e.col, e.alpha * 0.88);
        ctx.lineWidth = Math.max(1.6, 3.0 * e.scale);
        ctx.beginPath(); ctx.ellipse(e.cx, gy, e.baseR * (0.95 + p * 0.35), e.baseR * (0.32 + p * 0.12), 0, 0, Math.PI * 2); ctx.stroke();
        // 缠绕上升暗影触须雾带
        const wisps = e.isCompact ? 5 : 8;
        ctx.lineCap = 'round';
        for (let i = 0; i < wisps; i++) {
          const frac = (i / (wisps - 1)) - 0.5;
          const bx = e.cx + frac * e.baseR * 1.6;
          const wp = (p * 1.25 + (i % 3) * 0.28) % 1;
          const h = e.baseR * (1.25 + (1 - Math.abs(frac)) * 0.55);
          const sway = Math.sin(wp * 8 + i * 2) * e.baseR * 0.24;
          const wa = Math.sin(wp * Math.PI) * e.alpha;
          ctx.beginPath();
          ctx.moveTo(bx, gy);
          ctx.quadraticCurveTo(bx + sway, gy - h * 0.5, bx - sway * 0.6, gy - h * wp);
          ctx.strokeStyle = hexToRgba(e.col, wa * 0.52); ctx.lineWidth = Math.max(4, 7.5 * e.scale); ctx.stroke();
          ctx.strokeStyle = hexToRgba(e.altCol, wa * 0.82); ctx.lineWidth = Math.max(1.2, 2.2 * e.scale); ctx.stroke();
        }
        // 下沉减益倒三角/毒泡
        const drops = e.isCompact ? 4 : 6;
        for (let i = 0; i < drops; i++) {
          const dp = (p * 1.15 + e.rnd() * 0.6) % 1;
          const dx = e.cx + (e.rnd() - 0.5) * e.baseR * 1.85;
          const dy = e.cy - e.baseR * 0.9 + dp * e.baseR * 1.45;
          const da = Math.sin(dp * Math.PI) * e.alpha;
          const sz = Math.max(3, 4.5 * e.scale);
          ctx.strokeStyle = hexToRgba(i % 2 === 0 ? e.altCol : e.col, da * 0.92);
          ctx.lineWidth = Math.max(1.4, 2.0 * e.scale);
          ctx.beginPath();
          ctx.moveTo(dx - sz, dy - sz * 0.5); ctx.lineTo(dx, dy + sz * 0.6); ctx.lineTo(dx + sz, dy - sz * 0.5);
          ctx.stroke();
        }
      },
    },
    {
      id: 'speed_lines',
      label: '全屏速度线',
      cat: '基础通用',
      tip: '动漫四周放射集中速度线，不遮主体、瞬间拉满张力',
      defaultAnchor: 'screen',
      draw: function (ctx) {
        const e = resolveEnv(arguments);
        const w = e.ep.w || 460, h = e.ep.h || 140;
        const cx = w * 0.5, cy = h * 0.5;
        const maxR = Math.hypot(cx, cy) * 1.15;
        const p = clamp(e.rawLt, 0, 1);
        const lines = clamp(e.cnt * 2, 16, e.isCompact ? 24 : 44);
        ctx.lineCap = 'round';
        for (let i = 0; i < lines; i++) {
          const a = e.radAngle + (i / lines) * Math.PI * 2 + Math.sin(p * 18 + i * 2.1) * 0.04;
          const jitter = (Math.sin(p * 26 + i * 3.7) * 0.5 + 0.5);
          const rIn = maxR * (0.42 + jitter * 0.24);
          const rOut = maxR * 1.05;
          const wid = Math.max(1.0, (1.2 + (i % 3) * 1.0) * e.scale);
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(a) * rIn, cy + Math.sin(a) * rIn);
          ctx.lineTo(cx + Math.cos(a) * rOut, cy + Math.sin(a) * rOut);
          ctx.strokeStyle = hexToRgba(i % 3 === 0 ? '#ffffff' : (i % 2 === 0 ? e.altCol : e.col), e.alpha * (0.42 + jitter * 0.45));
          ctx.lineWidth = wid; ctx.stroke();
        }
      },
    },
    {
      id: 'feather_drift',
      label: '羽翼飘散',
      cat: '基础通用',
      tip: '柔美翻飞光羽，换色可作圣羽/凤羽/鸦羽/仙鹤羽',
      defaultAnchor: 'target',
      draw: function (ctx) {
        const e = resolveEnv(arguments);
        const p = clamp(e.rawLt, 0, 1);
        const n = clamp(Math.round(e.cnt * 0.65), 6, e.isCompact ? 9 : 16);
        for (let i = 0; i < n; i++) {
          const a = e.radAngle + (i / n) * Math.PI * 2 + (e.rnd() - 0.5) * 0.4;
          const spd = 0.45 + e.rnd() * 0.95;
          const dist = e.baseR * 1.55 * spd * clamp(e.lt, 0, 1.1);
          const fx = e.cx + Math.cos(a) * dist + Math.sin(p * 7 + i * 1.9) * 10 * e.scale;
          const fy = e.cy + Math.sin(a) * dist * 0.72 - p * 16 * e.scale + Math.cos(p * 6 + i) * 6;
          const len = (11 + (i % 3) * 4) * e.scale;
          const wid = len * 0.34 * (0.45 + 0.55 * Math.abs(Math.cos(p * 5.5 + i * 1.3)));
          const rot = a + p * 1.8 * (i % 2 === 0 ? 1 : -1);
          ctx.save();
          ctx.translate(fx, fy);
          ctx.rotate(rot);
          ctx.beginPath();
          ctx.moveTo(-len * 0.5, 0);
          ctx.quadraticCurveTo(0, -wid, len * 0.5, 0);
          ctx.quadraticCurveTo(0, wid, -len * 0.5, 0);
          ctx.closePath();
          ctx.fillStyle = hexToRgba(i % 2 === 0 ? e.altCol : e.col, e.alpha * 0.88); ctx.fill();
          // 羽轴高光
          ctx.beginPath(); ctx.moveTo(-len * 0.56, 0); ctx.lineTo(len * 0.46, 0);
          ctx.strokeStyle = hexToRgba('#ffffff', e.alpha * 0.92);
          ctx.lineWidth = Math.max(0.9, 1.3 * e.scale); ctx.stroke();
          ctx.restore();
        }
      },
    },
    {
      id: 'water_splash',
      label: '水浪飞溅',
      cat: '基础通用',
      tip: '跃起水冠浪弧与飞散水珠，换色可作水浪/血溅/毒液',
      defaultAnchor: 'target',
      draw: function (ctx) {
        const e = resolveEnv(arguments);
        const p = clamp(e.rawLt, 0, 1);
        const gy = e.cy + e.baseR * 0.42;
        emitGlow(ctx, e, e.cx, gy - e.baseR * 0.2, e.baseR * 1.25, e.col, e.alpha * 0.55);
        // 水面扩散涟漪
        for (let k = 0; k < 2; k++) {
          const kp = clamp(p * 1.2 - k * 0.18, 0, 1);
          ctx.strokeStyle = hexToRgba(k === 0 ? e.col : e.altCol, (1 - kp * 0.7) * e.alpha * 0.85);
          ctx.lineWidth = Math.max(1.4, 2.8 * e.scale);
          ctx.beginPath(); ctx.ellipse(e.cx, gy, e.baseR * (0.45 + kp * 1.15), e.baseR * (0.16 + kp * 0.36), 0, 0, Math.PI * 2); ctx.stroke();
        }
        // 皇冠状跃起水弧
        const arcs = e.isCompact ? 5 : 8;
        ctx.lineCap = 'round';
        for (let i = 0; i < arcs; i++) {
          const frac = (i / (arcs - 1)) - 0.5;
          const x0 = e.cx + frac * e.baseR * 0.7;
          const xEnd = e.cx + frac * e.baseR * (1.85 + p * 0.9);
          const hPeak = e.baseR * (1.35 - Math.abs(frac) * 0.45) * Math.sin(clamp(p * 1.15, 0, 1) * Math.PI);
          const yEnd = gy - hPeak * 0.35 + p * p * e.baseR * 0.55;
          ctx.beginPath();
          ctx.moveTo(x0, gy);
          ctx.quadraticCurveTo((x0 + xEnd) * 0.5, gy - hPeak * 1.35, xEnd, yEnd);
          ctx.strokeStyle = hexToRgba(e.col, e.alpha * 0.78);
          ctx.lineWidth = Math.max(3, (6.5 - Math.abs(frac) * 3) * e.scale * (1 - p * 0.4)); ctx.stroke();
          ctx.strokeStyle = hexToRgba('#ffffff', e.alpha * 0.88);
          ctx.lineWidth = Math.max(1, 2.0 * e.scale * (1 - p * 0.4)); ctx.stroke();
          // 末端水珠
          ctx.fillStyle = hexToRgba(e.altCol, e.alpha * 0.95);
          ctx.beginPath(); ctx.arc(xEnd, yEnd, Math.max(2, 3.6 * e.scale * (1 - p * 0.4)), 0, Math.PI * 2); ctx.fill();
        }
      },
    },
    {
      id: 'chain_bind',
      label: '锁链束缚',
      cat: '基础通用',
      tip: '四向交叉发光能量锁链与锁死闪光，控制/定身/封印必备',
      defaultAnchor: 'target',
      draw: function (ctx) {
        const e = resolveEnv(arguments);
        const p = clamp(e.rawLt, 0, 1);
        const tighten = clamp(e.lt * 1.35, 0, 1);
        const chains = e.isCompact ? 3 : 4;
        const len = e.baseR * 1.85;
        for (let c = 0; c < chains; c++) {
          const a = e.radAngle + (c / chains) * Math.PI + 0.38;
          const cosA = Math.cos(a), sinA = Math.sin(a);
          const x1 = e.cx - cosA * len, y1 = e.cy - sinA * len;
          const x2 = e.cx + cosA * len, y2 = e.cy + sinA * len;
          const links = e.isCompact ? 7 : 10;
          const activeLinks = Math.max(2, Math.round(links * tighten));
          for (let i = 0; i < activeLinks; i++) {
            const u = (i + 0.5) / links;
            const lx = x1 + (x2 - x1) * u;
            const ly = y1 + (y2 - y1) * u;
            const lrx = (len * 2 / links) * 0.56;
            const lry = (i % 2 === 0 ? 4.4 : 2.3) * e.scale;
            ctx.save();
            ctx.translate(lx, ly);
            ctx.rotate(a);
            ctx.strokeStyle = hexToRgba(e.col, e.alpha * 0.45);
            ctx.lineWidth = Math.max(3, 5.2 * e.scale);
            ctx.beginPath(); ctx.ellipse(0, 0, lrx, lry, 0, 0, Math.PI * 2); ctx.stroke();
            ctx.strokeStyle = hexToRgba(i % 2 === 0 ? e.altCol : '#ffffff', e.alpha * 0.94);
            ctx.lineWidth = Math.max(1.2, 2.0 * e.scale);
            ctx.beginPath(); ctx.ellipse(0, 0, lrx, lry, 0, 0, Math.PI * 2); ctx.stroke();
            ctx.restore();
          }
        }
        // 中心锁死交叉环与星闪
        if (tighten > 0.65) {
          const lp = clamp((tighten - 0.65) / 0.35, 0, 1);
          const cr = e.baseR * (0.65 - lp * 0.12);
          emitGlow(ctx, e, e.cx, e.cy, cr * 1.4, e.col, lp * e.alpha * 0.72);
          ctx.strokeStyle = hexToRgba(e.altCol, lp * e.alpha * 0.92);
          ctx.lineWidth = Math.max(1.6, 3.0 * e.scale);
          ctx.beginPath(); ctx.arc(e.cx, e.cy, cr, 0, Math.PI * 2); ctx.stroke();
          drawStar4(ctx, e.cx, e.cy, cr * 0.75, cr * 0.14, e.radAngle + p * 2);
          ctx.fillStyle = hexToRgba('#ffffff', lp * e.alpha * 0.95); ctx.fill();
        }
      },
    },
    {
      id: 'sonic_boom',
      label: '音爆气环',
      cat: '基础通用',
      tip: '3D 倾斜双层音爆激波椭圆环，冲锋/炮口后坐/龙吼通用',
      defaultAnchor: 'target',
      draw: function (ctx) {
        const e = resolveEnv(arguments);
        const p = clamp(e.rawLt, 0, 1);
        const rings = e.isCompact ? 2 : 3;
        ctx.save();
        ctx.translate(e.cx, e.cy);
        ctx.rotate(e.radAngle);
        for (let i = 0; i < rings; i++) {
          const rp = clamp(p * 1.25 - i * 0.16, 0, 1);
          if (rp <= 0.01) continue;
          const xOff = (rp - 0.35) * e.baseR * 0.95 - i * e.baseR * 0.25;
          const ry = e.baseR * (0.38 + rp * 1.25);
          const rx = ry * 0.34;
          const ra = Math.sin(rp * Math.PI) * e.alpha;
          ctx.beginPath(); ctx.ellipse(xOff, 0, rx, ry, 0, 0, Math.PI * 2);
          ctx.strokeStyle = hexToRgba(e.col, ra * 0.38);
          ctx.lineWidth = Math.max(6, 13 * e.scale * (1 - rp * 0.4)); ctx.stroke();
          ctx.strokeStyle = hexToRgba(i === 0 ? e.altCol : e.col, ra * 0.92);
          ctx.lineWidth = Math.max(2, 4.4 * e.scale * (1 - rp * 0.35)); ctx.stroke();
          ctx.strokeStyle = hexToRgba('#ffffff', ra * 0.9);
          ctx.lineWidth = Math.max(1, 1.8 * e.scale); ctx.stroke();
        }
        ctx.restore();
      },
    },
    // ==================== 空间立体 / 3D 透视几何积木（黑棺立方 & 可二创多面体） ====================
    {
      id: 'cube_coffin',
      label: '黑棺立方',
      cat: '空间立体',
      catIcon: '🧊',
      catColor: '#818cf8',
      tip: '3D 透视立方体牢笼：四壁升起合拢、符文接缝、重力压迫与尾段穿刺裂解，换色可作黑棺/圣殿封印/数据牢笼',
      defaultAnchor: 'target',
      draw: function (ctx) {
        const e = resolveEnv(arguments);
        const p = clamp(e.rawLt, 0, 1);
        const sz = e.baseR * 0.88;
        const riseP = clamp(p / 0.34, 0, 1);
        const riseE = applyEase('outExpo', riseP);
        const lockP = clamp((p - 0.34) / 0.42, 0, 1);
        const shatterP = clamp((p - 0.76) / 0.24, 0, 1);
        const yaw = e.radAngle + 0.56 + p * 0.58 + (shatterP > 0 ? shatterP * 0.25 : 0);
        const pitch = 0.36 + Math.sin(p * Math.PI) * 0.08;
        const cosY = Math.cos(yaw), sinY = Math.sin(yaw);
        const cosX = Math.cos(pitch), sinX = Math.sin(pitch);
        const fov = sz * 4.4;
        const minZ = sz * 1.2;
        const cyOff = e.cy - sz * 0.08;

        // 地面暗影封印框（零逐帧对象/数组分配）
        const floorAlpha = (1 - shatterP * 0.85) * e.alpha;
        emitGlow(ctx, e, e.cx, e.cy + sz * 0.52, sz * 1.65, e.col, floorAlpha * 0.52);
        const baseHalf = sz * (1.06 + shatterP * 0.32);
        const fy = sz * 0.92;
        projectCubePt(_CUBE_FLOOR_PTS[0], -baseHalf, fy, -baseHalf, cosY, sinY, cosX, sinX, fov, minZ, e.cx, cyOff);
        projectCubePt(_CUBE_FLOOR_PTS[1], baseHalf, fy, -baseHalf, cosY, sinY, cosX, sinX, fov, minZ, e.cx, cyOff);
        projectCubePt(_CUBE_FLOOR_PTS[2], baseHalf, fy, baseHalf, cosY, sinY, cosX, sinX, fov, minZ, e.cx, cyOff);
        projectCubePt(_CUBE_FLOOR_PTS[3], -baseHalf, fy, baseHalf, cosY, sinY, cosX, sinX, fov, minZ, e.cx, cyOff);
        ctx.beginPath();
        ctx.moveTo(_CUBE_FLOOR_PTS[0].x, _CUBE_FLOOR_PTS[0].y);
        for (let i = 1; i < 4; i++) ctx.lineTo(_CUBE_FLOOR_PTS[i].x, _CUBE_FLOOR_PTS[i].y);
        ctx.closePath();
        ctx.fillStyle = hexToRgba('#090714', floorAlpha * 0.58);
        ctx.fill();
        ctx.strokeStyle = hexToRgba(e.col, floorAlpha * 0.88);
        ctx.lineWidth = Math.max(1.4, 2.4 * e.scale);
        ctx.stroke();

        // 3D 立方体 8 顶点（复用 _CUBE_PTS）
        const compress = lockP > 0 ? (1 - Math.sin(lockP * Math.PI) * 0.12) : 1;
        const halfW = sz * 0.84 * compress * (1 + shatterP * 0.34);
        const botY = sz * 0.92;
        const topY = botY - sz * 1.88 * riseE * (1 + shatterP * 0.12);
        projectCubePt(_CUBE_PTS[0], -halfW, topY, -halfW, cosY, sinY, cosX, sinX, fov, minZ, e.cx, cyOff);
        projectCubePt(_CUBE_PTS[1], halfW, topY, -halfW, cosY, sinY, cosX, sinX, fov, minZ, e.cx, cyOff);
        projectCubePt(_CUBE_PTS[2], halfW, topY, halfW, cosY, sinY, cosX, sinX, fov, minZ, e.cx, cyOff);
        projectCubePt(_CUBE_PTS[3], -halfW, topY, halfW, cosY, sinY, cosX, sinX, fov, minZ, e.cx, cyOff);
        projectCubePt(_CUBE_PTS[4], -halfW, botY, -halfW, cosY, sinY, cosX, sinX, fov, minZ, e.cx, cyOff);
        projectCubePt(_CUBE_PTS[5], halfW, botY, -halfW, cosY, sinY, cosX, sinX, fov, minZ, e.cx, cyOff);
        projectCubePt(_CUBE_PTS[6], halfW, botY, halfW, cosY, sinY, cosX, sinX, fov, minZ, e.cx, cyOff);
        projectCubePt(_CUBE_PTS[7], -halfW, botY, halfW, cosY, sinY, cosX, sinX, fov, minZ, e.cx, cyOff);

        // 6 个面按深度排序（复用 _CUBE_FACES，画家算法）
        for (let fi = 0; fi < 6; fi++) {
          const f = _CUBE_FACES[fi];
          f.z = (_CUBE_PTS[f.idx[0]].z + _CUBE_PTS[f.idx[1]].z + _CUBE_PTS[f.idx[2]].z + _CUBE_PTS[f.idx[3]].z) * 0.25;
        }
        _CUBE_FACES.sort(compareCubeFaceZ);

        const wallAlpha = (0.28 + riseE * 0.64) * (1 - shatterP * 0.78) * e.alpha;
        for (let fi = 0; fi < 6; fi++) {
          const f = _CUBE_FACES[fi];
          const p0 = _CUBE_PTS[f.idx[0]], p1 = _CUBE_PTS[f.idx[1]], p2 = _CUBE_PTS[f.idx[2]], p3 = _CUBE_PTS[f.idx[3]];
          const explodeDx = shatterP > 0 ? (((p0.x + p2.x) * 0.5 - e.cx) * shatterP * 0.55) : 0;
          const explodeDy = shatterP > 0 ? (((p0.y + p2.y) * 0.5 - cyOff) * shatterP * 0.45) : 0;
          ctx.beginPath();
          ctx.moveTo(p0.x + explodeDx, p0.y + explodeDy);
          ctx.lineTo(p1.x + explodeDx, p1.y + explodeDy);
          ctx.lineTo(p2.x + explodeDx, p2.y + explodeDy);
          ctx.lineTo(p3.x + explodeDx, p3.y + explodeDy);
          ctx.closePath();
          // 暗黑棺体 + 主色内透微光
          ctx.fillStyle = hexToRgba('#0b0718', wallAlpha * f.shade * 0.78);
          ctx.fill();
          ctx.fillStyle = hexToRgba(e.col, wallAlpha * (f.top ? 0.26 : 0.16));
          ctx.fill();
          // 棺壁符文网格中线（侧面）
          if (!f.top && !f.bot && riseE > 0.35) {
            const mx1 = (p0.x + p1.x) * 0.5 + explodeDx, my1 = (p0.y + p1.y) * 0.5 + explodeDy;
            const mx2 = (p3.x + p2.x) * 0.5 + explodeDx, my2 = (p3.y + p2.y) * 0.5 + explodeDy;
            const hx1 = (p0.x + p3.x) * 0.5 + explodeDx, hy1 = (p0.y + p3.y) * 0.5 + explodeDy;
            const hx2 = (p1.x + p2.x) * 0.5 + explodeDx, hy2 = (p1.y + p2.y) * 0.5 + explodeDy;
            ctx.beginPath();
            ctx.moveTo(mx1, my1); ctx.lineTo(mx2, my2);
            ctx.moveTo(hx1, hy1); ctx.lineTo(hx2, hy2);
            ctx.strokeStyle = hexToRgba(e.col, wallAlpha * 0.42);
            ctx.lineWidth = Math.max(0.9, 1.3 * e.scale);
            ctx.stroke();
          }
          // 发光棱边
          ctx.strokeStyle = hexToRgba(e.col, wallAlpha * 0.92);
          ctx.lineWidth = Math.max(1.8, 3.0 * e.scale);
          ctx.stroke();
          ctx.strokeStyle = hexToRgba(e.altCol, wallAlpha * 0.72);
          ctx.lineWidth = Math.max(0.9, 1.2 * e.scale);
          ctx.stroke();
        }

        // 中段：向心重力压迫线
        if (lockP > 0.05 && shatterP < 0.5) {
          const gAlpha = Math.sin(lockP * Math.PI) * e.alpha;
          const rays = e.isCompact ? 6 : 10;
          for (let i = 0; i < rays; i++) {
            const a = (i / rays) * Math.PI * 2 + lockP * 1.4;
            const rOut = sz * (1.85 - lockP * 0.65);
            const rIn = sz * (0.62 - lockP * 0.2);
            ctx.beginPath();
            ctx.moveTo(e.cx + Math.cos(a) * rOut, cyOff + Math.sin(a) * rOut * 0.75);
            ctx.lineTo(e.cx + Math.cos(a) * rIn, cyOff + Math.sin(a) * rIn * 0.75);
            ctx.strokeStyle = hexToRgba(i % 2 === 0 ? e.col : e.altCol, gAlpha * 0.78);
            ctx.lineWidth = Math.max(1.1, 2.0 * e.scale);
            ctx.stroke();
          }
        }

        // 尾段：黑棺内穿刺光矛 + 裂解十字闪爆
        if (shatterP > 0.02) {
          const spA = Math.sin(shatterP * Math.PI) * e.alpha;
          const spears = e.isCompact ? 4 : 7;
          ctx.lineCap = 'round';
          for (let i = 0; i < spears; i++) {
            const a = e.radAngle + (i / spears) * Math.PI + 0.25;
            const len = sz * (1.35 + shatterP * 1.15);
            ctx.beginPath();
            ctx.moveTo(e.cx - Math.cos(a) * len, cyOff - Math.sin(a) * len * 0.78);
            ctx.lineTo(e.cx + Math.cos(a) * len, cyOff + Math.sin(a) * len * 0.78);
            ctx.strokeStyle = hexToRgba(e.col, spA * 0.85);
            ctx.lineWidth = Math.max(3, 6.2 * e.scale * (1 - shatterP * 0.4));
            ctx.stroke();
            ctx.strokeStyle = hexToRgba('#ffffff', spA * 0.95);
            ctx.lineWidth = Math.max(1.2, 2.2 * e.scale * (1 - shatterP * 0.35));
            ctx.stroke();
          }
          emitGlow(ctx, e, e.cx, cyOff, sz * (1.2 + shatterP * 0.9), e.altCol, spA * 0.8);
        }
      },
    },
    {
      id: 'polyhedron_core',
      label: '多面晶核',
      cat: '空间立体',
      catIcon: '🧊',
      catColor: '#818cf8',
      tip: '3D 旋转八面体晶核 + 倾斜能环，适合奥术核、崩玉、科幻遗物与蓄力核心',
      defaultAnchor: 'target',
      draw: function (ctx) {
        const e = resolveEnv(arguments);
        const p = clamp(e.rawLt, 0, 1);
        const sz = e.baseR * (0.72 + Math.sin(p * Math.PI) * 0.26);
        const yaw = e.radAngle + p * Math.PI * 2.4;
        const pitch = 0.42 + Math.sin(p * Math.PI * 2) * 0.16;
        const cosY = Math.cos(yaw), sinY = Math.sin(yaw);
        const cosX = Math.cos(pitch), sinX = Math.sin(pitch);
        const fov = sz * 4.2;
        const proj = function (vx, vy, vz) {
          const rx = vx * cosY - vz * sinY;
          const rz1 = vx * sinY + vz * cosY;
          const ry = vy * cosX - rz1 * sinX;
          const rz = vy * sinX + rz1 * cosX;
          const k = fov / Math.max(sz, fov + rz);
          return { x: e.cx + rx * k, y: e.cy + ry * k, z: rz };
        };

        emitGlow(ctx, e, e.cx, e.cy, sz * 1.8, e.col, e.alpha * 0.62);
        // 环绕倾斜双轨能环
        for (let r = 0; r < 2; r++) {
          ctx.save();
          ctx.translate(e.cx, e.cy);
          ctx.rotate(e.radAngle + (r === 0 ? 0.35 : -0.45) + p * (r === 0 ? 0.9 : -1.1));
          ctx.beginPath();
          ctx.ellipse(0, 0, sz * (1.25 + r * 0.22), sz * (0.36 + r * 0.08), 0, 0, Math.PI * 2);
          ctx.strokeStyle = hexToRgba(r === 0 ? e.col : e.altCol, e.alpha * 0.78);
          ctx.lineWidth = Math.max(1.4, (2.6 - r * 0.6) * e.scale);
          ctx.stroke();
          ctx.restore();
        }

        // 八面体 6 顶点 + 8 三角面
        const r = sz * 0.92;
        const verts = [
          [0, -r * 1.25, 0], [0, r * 1.25, 0],
          [r, 0, 0], [0, 0, r], [-r, 0, 0], [0, 0, -r],
        ];
        const pts = verts.map(function (v) { return proj(v[0], v[1], v[2]); });
        const tris = [
          [0, 2, 3], [0, 3, 4], [0, 4, 5], [0, 5, 2],
          [1, 3, 2], [1, 4, 3], [1, 5, 4], [1, 2, 5],
        ].map(function (idx, ti) {
          return { idx: idx, z: (pts[idx[0]].z + pts[idx[1]].z + pts[idx[2]].z) / 3, alt: ti % 2 === 0 };
        });
        tris.sort(function (a, b) { return b.z - a.z; });
        for (let i = 0; i < tris.length; i++) {
          const t = tris[i];
          const a = pts[t.idx[0]], b = pts[t.idx[1]], c = pts[t.idx[2]];
          ctx.beginPath();
          ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.lineTo(c.x, c.y);
          ctx.closePath();
          ctx.fillStyle = hexToRgba(t.alt ? e.col : e.altCol, e.alpha * (t.z < 0 ? 0.42 : 0.22));
          ctx.fill();
          ctx.strokeStyle = hexToRgba(t.z < 0 ? '#ffffff' : e.altCol, e.alpha * 0.88);
          ctx.lineWidth = Math.max(1.1, 2.0 * e.scale);
          ctx.stroke();
        }
        drawStar4(ctx, e.cx, e.cy, sz * 0.42, sz * 0.1, p * 3);
        ctx.fillStyle = hexToRgba('#ffffff', e.alpha * 0.94);
        ctx.fill();
      },
    },
    {
      id: 'prism_cage',
      label: '六棱晶牢',
      cat: '空间立体',
      catIcon: '🧊',
      catColor: '#818cf8',
      tip: '3D 立体六棱柱结界与六角光柱封印，适合禁锢、结界展开与星体护壁',
      defaultAnchor: 'target',
      draw: function (ctx) {
        const e = resolveEnv(arguments);
        const p = clamp(e.rawLt, 0, 1);
        const dropE = applyEase('outExpo', clamp(p / 0.36, 0, 1));
        const fade = p > 0.78 ? (1 - (p - 0.78) / 0.22) : 1;
        const sz = e.baseR * 0.94;
        const yaw = e.radAngle + p * 0.95;
        const pitch = 0.42;
        const cosY = Math.cos(yaw), sinY = Math.sin(yaw);
        const cosX = Math.cos(pitch), sinX = Math.sin(pitch);
        const fov = sz * 4.5;
        const rad = sz * (1.02 - (1 - dropE) * 0.15);
        const topY = -sz * 0.98 - (1 - dropE) * sz * 1.1;
        const botY = sz * 0.86;
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2;
          const vx = Math.cos(a) * rad, vz = Math.sin(a) * rad;
          const rx = vx * cosY - vz * sinY;
          const rz1 = vx * sinY + vz * cosY;
          const ryT = topY * cosX - rz1 * sinX;
          const rzT = topY * sinX + rz1 * cosX;
          const kT = fov / Math.max(sz, fov + rzT);
          _PT_POOL[i].x = e.cx + rx * kT; _PT_POOL[i].y = e.cy + ryT * kT; _PT_POOL[i].z = rzT;
          const ryB = botY * cosX - rz1 * sinX;
          const rzB = botY * sinX + rz1 * cosX;
          const kB = fov / Math.max(sz, fov + rzB);
          _PT_POOL2[i].x = e.cx + rx * kB; _PT_POOL2[i].y = e.cy + ryB * kB; _PT_POOL2[i].z = rzB;
        }
        const aMain = e.alpha * fade;
        emitGlow(ctx, e, e.cx, e.cy, sz * 1.5, e.col, aMain * 0.45);
        for (let i = 0; i < 6; i++) {
          const ni = (i + 1) % 6;
          const pn = _PANEL_POOL[i];
          pn.i = i; pn.ni = ni;
          pn.z = (_PT_POOL[i].z + _PT_POOL[ni].z + _PT_POOL2[i].z + _PT_POOL2[ni].z) * 0.25;
        }
        _PANEL_POOL.sort(function (a, b) { return b.z - a.z; });
        for (let k = 0; k < 6; k++) {
          const pn = _PANEL_POOL[k];
          const t0 = _PT_POOL[pn.i], t1 = _PT_POOL[pn.ni], b1 = _PT_POOL2[pn.ni], b0 = _PT_POOL2[pn.i];
          ctx.beginPath();
          ctx.moveTo(t0.x, t0.y); ctx.lineTo(t1.x, t1.y); ctx.lineTo(b1.x, b1.y); ctx.lineTo(b0.x, b0.y);
          ctx.closePath();
          ctx.fillStyle = hexToRgba(e.col, aMain * (pn.z < 0 ? 0.24 : 0.12));
          ctx.fill();
          ctx.strokeStyle = hexToRgba(pn.z < 0 ? e.altCol : e.col, aMain * 0.86);
          ctx.lineWidth = Math.max(1.3, 2.2 * e.scale);
          ctx.stroke();
        }
        for (let ri = 0; ri < 2; ri++) {
          const ring = ri === 0 ? _PT_POOL : _PT_POOL2;
          ctx.beginPath();
          for (let i = 0; i < 6; i++) {
            const pA = ring[i], pB = ring[(i + 2) % 6];
            ctx.moveTo(pA.x, pA.y); ctx.lineTo(pB.x, pB.y);
          }
          ctx.strokeStyle = hexToRgba(ri === 0 ? '#ffffff' : e.altCol, aMain * 0.58);
          ctx.lineWidth = Math.max(0.9, 1.3 * e.scale);
          ctx.stroke();
        }
      },
    },
    {
      id: 'gravity_collapse',
      label: '重力坍缩',
      cat: '空间立体',
      catIcon: '🧊',
      catColor: '#818cf8',
      tip: '向心引力线 + 视界暗核 + 尾段十字压碎波，可与黑棺/黑洞/重锤自由叠层',
      defaultAnchor: 'target',
      draw: function (ctx) {
        const e = resolveEnv(arguments);
        const p = clamp(e.rawLt, 0, 1);
        const pullP = clamp(p / 0.68, 0, 1);
        const crushP = clamp((p - 0.68) / 0.32, 0, 1);
        const coreR = e.baseR * (0.28 + Math.sin(pullP * Math.PI) * 0.32) * (1 - crushP * 0.55);

        emitGlow(ctx, e, e.cx, e.cy, e.baseR * 1.55, e.col, e.alpha * 0.64);
        // 吸积盘倾斜椭圆
        ctx.save();
        ctx.translate(e.cx, e.cy);
        ctx.rotate(e.radAngle - 0.22);
        ctx.beginPath();
        ctx.ellipse(0, 0, e.baseR * (1.42 - pullP * 0.55), e.baseR * (0.42 - pullP * 0.14), 0, 0, Math.PI * 2);
        ctx.strokeStyle = hexToRgba(e.col, e.alpha * 0.82);
        ctx.lineWidth = Math.max(2, 4.2 * e.scale);
        ctx.stroke();
        ctx.strokeStyle = hexToRgba(e.altCol, e.alpha * 0.72);
        ctx.lineWidth = Math.max(1, 1.6 * e.scale);
        ctx.stroke();
        ctx.restore();

        // 向心引力流线
        const lines = e.isCompact ? 8 : Math.min(18, Math.max(10, e.cnt || 14));
        for (let i = 0; i < lines; i++) {
          const baseA = (i / lines) * Math.PI * 2 + p * 2.1;
          const phase = (p * 1.8 + (i * 0.19)) % 1;
          const rStart = e.baseR * (1.85 - phase * 1.35);
          const rEnd = Math.max(coreR * 0.85, rStart - e.baseR * 0.45);
          ctx.beginPath();
          ctx.moveTo(e.cx + Math.cos(baseA) * rStart, e.cy + Math.sin(baseA) * rStart);
          ctx.lineTo(e.cx + Math.cos(baseA + 0.18) * rEnd, e.cy + Math.sin(baseA + 0.18) * rEnd);
          ctx.strokeStyle = hexToRgba(i % 3 === 0 ? e.altCol : e.col, (1 - phase * 0.4) * e.alpha * 0.86);
          ctx.lineWidth = Math.max(1.2, 2.4 * e.scale);
          ctx.stroke();
        }

        // 视界暗核
        ctx.beginPath();
        ctx.arc(e.cx, e.cy, Math.max(4, coreR), 0, Math.PI * 2);
        ctx.fillStyle = hexToRgba('#06040d', e.alpha * 0.94);
        ctx.fill();
        ctx.strokeStyle = hexToRgba(e.altCol, e.alpha * 0.95);
        ctx.lineWidth = Math.max(1.8, 3.0 * e.scale);
        ctx.stroke();

        // 尾段十字坍缩压碎波
        if (crushP > 0.02) {
          const ca = Math.sin(crushP * Math.PI) * e.alpha;
          const span = e.baseR * (0.9 + crushP * 1.55);
          ctx.strokeStyle = hexToRgba(e.col, ca * 0.85);
          ctx.lineWidth = Math.max(3, 6 * e.scale * (1 - crushP * 0.5));
          ctx.beginPath();
          ctx.moveTo(e.cx - span, e.cy); ctx.lineTo(e.cx + span, e.cy);
          ctx.moveTo(e.cx, e.cy - span * 0.8); ctx.lineTo(e.cx, e.cy + span * 0.8);
          ctx.stroke();
          ctx.strokeStyle = hexToRgba('#ffffff', ca * 0.96);
          ctx.lineWidth = Math.max(1.2, 2.2 * e.scale);
          ctx.stroke();
        }
      },
    },
    {
      id: 'blade_cross_seal',
      label: '空间刃阵',
      cat: '空间立体',
      catIcon: '🧊',
      catColor: '#818cf8',
      tip: '多向交错切格预瞄线 + 延迟闪爆穿刺，可独立作次元斩或叠在黑棺上强化穿刺演出',
      defaultAnchor: 'target',
      draw: function (ctx) {
        const e = resolveEnv(arguments);
        const p = clamp(e.rawLt, 0, 1);
        const cutCount = e.isCompact ? 5 : Math.min(10, Math.max(6, Math.round((e.cnt || 12) * 0.55)));
        resetPrng(Math.round(e.cx * 11 + e.cy * 7 + cutCount * 31));
        const flashP = clamp((p - 0.56) / 0.44, 0, 1);
        ctx.lineCap = 'round';
        for (let i = 0; i < cutCount; i++) {
          const a = e.radAngle + (nextPrng() - 0.5) * Math.PI * 1.65;
          const offR = (nextPrng() - 0.5) * e.baseR * 0.72;
          const px = e.cx - Math.sin(a) * offR;
          const py = e.cy + Math.cos(a) * offR;
          const len = e.baseR * (1.25 + nextPrng() * 0.75);
          const delay = (i / cutCount) * 0.34;
          const lp = clamp((p - delay) / 0.28, 0, 1);
          if (lp <= 0.01) continue;
          const x1 = px - Math.cos(a) * len * lp;
          const y1 = py - Math.sin(a) * len * lp;
          const x2 = px + Math.cos(a) * len * lp;
          const y2 = py + Math.sin(a) * len * lp;
          const burstMul = flashP > 0 ? (1 + Math.sin(flashP * Math.PI) * 1.9) : 1;
          const aFade = (1 - flashP * 0.72) * e.alpha;
          ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
          ctx.strokeStyle = hexToRgba(e.col, aFade * 0.30);
          ctx.lineWidth = Math.max(5.5, 9.2 * e.scale * burstMul);
          ctx.stroke();
          ctx.strokeStyle = hexToRgba(e.altCol, aFade * 0.84);
          ctx.lineWidth = Math.max(2.2, 3.8 * e.scale * burstMul);
          ctx.stroke();
          ctx.strokeStyle = hexToRgba('#ffffff', aFade * (flashP > 0.1 ? 0.98 : 0.88));
          ctx.lineWidth = Math.max(1.0, 1.6 * e.scale * burstMul);
          ctx.stroke();
        }
        if (flashP > 0.05) {
          const bSin = Math.sin(flashP * Math.PI);
          emitGlow(ctx, e, e.cx, e.cy, e.baseR * (1.1 + flashP * 0.8), e.altCol, bSin * e.alpha * 0.72);
          drawStar4(ctx, e.cx, e.cy, e.baseR * (0.9 + flashP * 0.6), e.baseR * 0.11, e.radAngle + flashP * 0.4);
          ctx.fillStyle = hexToRgba('#ffffff', bSin * e.alpha * 0.92);
          ctx.fill();
        }
      },
    },
    {
      id: 'spiral_orb',
      label: '旋涡能量球',
      cat: '射线雷爆',
      catIcon: '⚡',
      catColor: '#f59e0b',
      tip: '高速自旋螺旋查克拉/能量球（支持施法者掌心蓄力、连线飞射突进、目标贴脸钻压，可任意换色搭配球形爆裂）',
      defaultAnchor: 'from_to',
      defaultScale: 1.1,
      defaultCount: 16,
      quickPair: { kind: 'sphere_detonation', t0: 0.46, t1: 1.0, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.42, count: 22 },
      draw: function (ctx) {
        const e = resolveEnv(arguments);
        const p = clamp(e.rawLt, 0, 1);
        const anc = (e.layer && e.layer.anchor) || 'from_to';
        const isTravel = (anc === 'from_to' || anc === 'path');
        const sx = e.ep.fR.cx, sy = e.ep.fR.cy;
        const tx = e.ep.tR.cx, ty = e.ep.tR.cy;
        const travelP = isTravel ? applyEase('outExpo', p) : 0;
        const ox = isTravel ? (sx + (tx - sx) * travelP) : e.cx;
        const oy = isTravel ? (sy + (ty - sy) * travelP) : e.cy;
        const dirA = isTravel ? Math.atan2(ty - sy, tx - sx) : e.radAngle;
        const orbR = e.baseR * (anc === 'caster' ? (0.34 + 0.34 * Math.sin(p * Math.PI * 0.85)) : (0.50 + 0.16 * Math.sin(p * Math.PI)));
        const spin = p * Math.PI * 12 + e.radAngle;

        ctx.lineCap = 'round';

        // 飞行尾迹与破风气锥
        if (isTravel && travelP > 0.03) {
          const tailLen = Math.hypot(ox - sx, oy - sy);
          const trailStart = Math.max(0, travelP - 0.42);
          const bx = sx + (tx - sx) * trailStart;
          const by = sy + (ty - sy) * trailStart;
          const nx = -Math.sin(dirA), ny = Math.cos(dirA);
          for (let w = 0; w < 2; w++) {
            const sign = w === 0 ? 1 : -1;
            ctx.beginPath();
            const steps = e.isCompact ? 8 : 14;
            for (let s = 0; s <= steps; s++) {
              const u = s / steps;
              const px = bx + (ox - bx) * u;
              const py = by + (oy - by) * u;
              const amp = orbR * 0.55 * (1 - u * 0.65) * Math.sin(u * Math.PI * 3.5 - p * 18) * sign;
              if (s === 0) ctx.moveTo(px + nx * amp, py + ny * amp);
              else ctx.lineTo(px + nx * amp, py + ny * amp);
            }
            ctx.strokeStyle = hexToRgba(w === 0 ? e.col : e.altCol, e.alpha * 0.68);
            ctx.lineWidth = Math.max(1.8, 3.2 * e.scale);
            ctx.stroke();
          }
          if (tailLen > 12) {
            ctx.beginPath();
            ctx.arc(ox, oy, orbR * 1.28, dirA - 0.85, dirA + 0.85);
            ctx.strokeStyle = hexToRgba('#ffffff', e.alpha * 0.58);
            ctx.lineWidth = Math.max(1.6, 2.8 * e.scale);
            ctx.stroke();
          }
        }

        // 外晕与双主题暗边球壳
        emitGlow(ctx, e, ox, oy, orbR * 1.95, e.col, e.alpha * 0.72);
        ctx.beginPath();
        ctx.arc(ox, oy, orbR * 1.06, 0, Math.PI * 2);
        ctx.fillStyle = hexToRgba(e.col, e.alpha * 0.42);
        ctx.fill();
        ctx.strokeStyle = hexToRgba(e.isLight ? '#0f172a' : e.altCol, e.alpha * (e.isLight ? 0.55 : 0.78));
        ctx.lineWidth = Math.max(1.5, 2.4 * e.scale);
        ctx.stroke();

        // 内部 3 道高速对数旋涡气纹
        const swirlCount = e.isCompact ? 3 : 4;
        for (let i = 0; i < swirlCount; i++) {
          const baseA = spin * (i % 2 === 0 ? 1 : -1.25) + (i * Math.PI * 2) / swirlCount;
          ctx.beginPath();
          const segs = e.isCompact ? 10 : 14;
          for (let k = 0; k <= segs; k++) {
            const u = k / segs;
            const r = orbR * (0.14 + 0.82 * u);
            const a = baseA + u * Math.PI * 1.85;
            const px = ox + Math.cos(a) * r;
            const py = oy + Math.sin(a) * r;
            if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
          }
          ctx.strokeStyle = hexToRgba(i % 2 === 0 ? '#ffffff' : e.altCol, e.alpha * 0.9);
          ctx.lineWidth = Math.max(1.3, (2.5 - (i % 2) * 0.6) * e.scale);
          ctx.stroke();
        }

        // 球壳高速剪切环 + 白炽核心
        for (let rIdx = 0; rIdx < 2; rIdx++) {
          ctx.save();
          ctx.translate(ox, oy);
          ctx.rotate(spin * 0.45 * (rIdx === 0 ? 1 : -1) + rIdx * 1.1);
          ctx.beginPath();
          ctx.ellipse(0, 0, orbR * 1.18, orbR * 0.44, 0, 0, Math.PI * 2);
          ctx.strokeStyle = hexToRgba(rIdx === 0 ? e.altCol : e.col, e.alpha * 0.72);
          ctx.lineWidth = Math.max(1.2, 2.0 * e.scale);
          ctx.stroke();
          ctx.restore();
        }

        ctx.beginPath();
        ctx.arc(ox, oy, orbR * 0.42, 0, Math.PI * 2);
        ctx.fillStyle = hexToRgba('#ffffff', e.alpha * 0.94);
        ctx.fill();

        // 绕球飞散气屑
        const spCnt = Math.min(12, Math.max(5, Math.round(e.cnt * 0.55)));
        for (let j = 0; j < spCnt; j++) {
          const a = spin * 0.7 + (j * Math.PI * 2) / spCnt + e.rnd() * 0.4;
          const dist = orbR * (1.12 + 0.45 * ((p * 2.2 + j * 0.19) % 1));
          const sxp = ox + Math.cos(a) * dist;
          const syp = oy + Math.sin(a) * dist;
          ctx.beginPath();
          ctx.arc(sxp, syp, Math.max(1.2, 2.2 * e.scale), 0, Math.PI * 2);
          ctx.fillStyle = hexToRgba(j % 2 === 0 ? '#ffffff' : e.altCol, e.alpha * 0.85);
          ctx.fill();
        }
      },
    },
    {
      id: 'sphere_detonation',
      label: '球形能量爆裂',
      cat: '射线雷爆',
      catIcon: '⚡',
      catColor: '#f59e0b',
      tip: '标志性动漫立体球形大爆炸（压缩闪点→膨胀发光穹顶球+经纬冲击弧+双倾震环+放射气流），适配螺旋丸/螺旋手里剑/尾兽玉/元气弹等',
      defaultAnchor: 'target',
      defaultScale: 1.45,
      defaultCount: 24,
      draw: function (ctx) {
        const e = resolveEnv(arguments);
        const p = clamp(e.rawLt, 0, 1);
        const cx = e.cx, cy = e.cy;
        ctx.lineCap = 'round';

        // 阶段1：极短内缩聚点（0.00 ~ 0.16）
        if (p < 0.18) {
          const ip = clamp(p / 0.16, 0, 1);
          const pinchR = e.baseR * (0.95 - 0.75 * ip);
          ctx.beginPath();
          ctx.arc(cx, cy, Math.max(4, pinchR), 0, Math.PI * 2);
          ctx.strokeStyle = hexToRgba('#ffffff', (1 - ip * 0.3) * e.alpha * 0.9);
          ctx.lineWidth = Math.max(2, 3.6 * e.scale);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(cx, cy, e.baseR * (0.18 + 0.25 * ip), 0, Math.PI * 2);
          ctx.fillStyle = hexToRgba('#ffffff', e.alpha * 0.96);
          ctx.fill();
        }

        // 阶段2：立体球形能量穹顶急速膨胀（0.10 ~ 1.00）
        const bp = clamp((p - 0.08) / 0.92, 0, 1);
        if (bp > 0.005) {
          const grow = applyEase('outExpo', clamp(bp / 0.62, 0, 1));
          const fadeOut = bp > 0.60 ? clamp(1 - (bp - 0.60) / 0.40, 0, 1) : 1;
          const domeR = e.baseR * (0.28 + 1.28 * grow);
          const domeA = fadeOut * e.alpha;

          // 外围光晕与半透明球体主壳
          emitGlow(ctx, e, cx, cy, domeR * 1.45, e.col, domeA * 0.78);
          ctx.beginPath();
          ctx.arc(cx, cy, domeR, 0, Math.PI * 2);
          ctx.fillStyle = hexToRgba(e.col, domeA * 0.38);
          ctx.fill();

          // 中层高能等离子球
          ctx.beginPath();
          ctx.arc(cx, cy, domeR * 0.74, 0, Math.PI * 2);
          ctx.fillStyle = hexToRgba(e.altCol, domeA * 0.56);
          ctx.fill();

          // 球面经纬冲击弧（纯线条营造 3D 球体积感，0 渐变）
          const arcRot = bp * Math.PI * 1.4 + e.radAngle;
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(arcRot * 0.35);
          const latScales = [0.32, 0.64];
          for (let li = 0; li < latScales.length; li++) {
            ctx.beginPath();
            ctx.ellipse(0, 0, domeR * 0.96, domeR * latScales[li], li * 0.65, 0, Math.PI * 2);
            ctx.strokeStyle = hexToRgba(li === 0 ? '#ffffff' : e.altCol, domeA * 0.72);
            ctx.lineWidth = Math.max(1.4, (2.6 - li * 0.6) * e.scale);
            ctx.stroke();
          }
          ctx.beginPath();
          ctx.ellipse(0, 0, domeR * 0.42, domeR * 0.96, -0.38, 0, Math.PI * 2);
          ctx.strokeStyle = hexToRgba('#ffffff', domeA * 0.62);
          ctx.lineWidth = Math.max(1.3, 2.1 * e.scale);
          ctx.stroke();
          ctx.restore();

          // 球壳外缘锐利高亮描边（浅色底也清晰）
          ctx.beginPath();
          ctx.arc(cx, cy, domeR, 0, Math.PI * 2);
          ctx.strokeStyle = hexToRgba(e.isLight ? '#0f172a' : '#ffffff', domeA * (e.isLight ? 0.52 : 0.88));
          ctx.lineWidth = Math.max(2.0, 4.2 * e.scale * (1 - bp * 0.45));
          ctx.stroke();

          // 白炽爆心（前中段高光闪耀）
          const coreR = domeR * (0.48 - 0.22 * bp);
          if (coreR > 2) {
            ctx.beginPath();
            ctx.arc(cx, cy, coreR, 0, Math.PI * 2);
            ctx.fillStyle = hexToRgba('#ffffff', domeA * (1 - bp * 0.35));
            ctx.fill();
          }

          // 双倾角外扩震荡冲击环
          for (let ri = 0; ri < 2; ri++) {
            const rp = clamp((bp - ri * 0.10) / 0.82, 0, 1);
            if (rp <= 0.01) continue;
            const ringR = e.baseR * (0.55 + 1.55 * applyEase('outExpo', rp));
            ctx.save();
            ctx.translate(cx, cy);
            ctx.rotate(e.radAngle + (ri === 0 ? -0.28 : 0.35));
            ctx.beginPath();
            ctx.ellipse(0, 0, ringR, ringR * 0.36, 0, 0, Math.PI * 2);
            ctx.strokeStyle = hexToRgba(ri === 0 ? e.altCol : e.col, (1 - rp) * e.alpha * 0.88);
            ctx.lineWidth = Math.max(1.8, (5.2 - rp * 3.4) * e.scale);
            ctx.stroke();
            ctx.restore();
          }

          // 放射状气浪丝线与爆散光屑
          const rayCnt = Math.min(20, Math.max(8, Math.round(e.cnt * 0.72)));
          for (let k = 0; k < rayCnt; k++) {
            const a = (k * Math.PI * 2) / rayCnt + (e.rnd() - 0.5) * 0.25 + e.radAngle;
            const r0 = domeR * (0.68 + 0.18 * (k % 3) * 0.5);
            const r1 = domeR * (1.16 + 0.46 * bp);
            ctx.beginPath();
            ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
            ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
            ctx.strokeStyle = hexToRgba(k % 2 === 0 ? '#ffffff' : e.altCol, domeA * 0.76);
            ctx.lineWidth = Math.max(1.2, 2.4 * e.scale * (1 - bp * 0.5));
            ctx.stroke();
          }
        }
      },
    },
    {
      id: 'shuriken_spin',
      label: '四角风刃手里剑',
      cat: '斩击枪刃',
      catIcon: '⚔',
      catColor: '#f43f5e',
      tip: '四角弯刃高速旋切手里剑 + 中心发光螺旋球（支持掌心蓄力、飞射命中、目标膨大锯切，极速出片自动衔接球形爆裂）',
      defaultAnchor: 'from_to',
      defaultScale: 1.18,
      defaultCount: 18,
      quickPair: { kind: 'sphere_detonation', t0: 0.48, t1: 1.0, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.62, count: 26 },
      draw: function (ctx) {
        const e = resolveEnv(arguments);
        const p = clamp(e.rawLt, 0, 1);
        const anc = (e.layer && e.layer.anchor) || 'from_to';
        const isTravel = (anc === 'from_to' || anc === 'path');
        const sx = e.ep.fR.cx, sy = e.ep.fR.cy;
        const tx = e.ep.tR.cx, ty = e.ep.tR.cy;
        const travelP = isTravel ? applyEase('outExpo', p) : 0;
        const ox = isTravel ? (sx + (tx - sx) * travelP) : e.cx;
        const oy = isTravel ? (sy + (ty - sy) * travelP) : e.cy;
        const dirA = isTravel ? Math.atan2(ty - sy, tx - sx) : e.radAngle;
        const bladeR = e.baseR * (anc === 'target' ? (0.85 + 0.52 * p) : (anc === 'caster' ? (0.55 + 0.42 * p) : (0.88 + 0.24 * travelP)));
        const spin = p * Math.PI * 18 + e.radAngle;

        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        // 飞行双螺旋烈风拖尾
        if (isTravel && travelP > 0.03) {
          const trailStart = Math.max(0, travelP - 0.52);
          const bx = sx + (tx - sx) * trailStart;
          const by = sy + (ty - sy) * trailStart;
          const nx = -Math.sin(dirA), ny = Math.cos(dirA);
          const steps = e.isCompact ? 9 : 14;
          for (let w = 0; w < 2; w++) {
            const sign = w === 0 ? 1 : -1;
            ctx.beginPath();
            for (let s = 0; s <= steps; s++) {
              const u = s / steps;
              const px = bx + (ox - bx) * u;
              const py = by + (oy - by) * u;
              const amp = bladeR * 0.48 * (1 - u * 0.55) * Math.sin(u * Math.PI * 4 - p * 24) * sign;
              if (s === 0) ctx.moveTo(px + nx * amp, py + ny * amp);
              else ctx.lineTo(px + nx * amp, py + ny * amp);
            }
            ctx.strokeStyle = hexToRgba(w === 0 ? e.col : '#ffffff', e.alpha * 0.72);
            ctx.lineWidth = Math.max(2.0, 3.6 * e.scale);
            ctx.stroke();
          }
        }

        // 外光晕与高速旋转风刃模糊残影环
        emitGlow(ctx, e, ox, oy, bladeR * 1.45, e.col, e.alpha * 0.65);
        ctx.beginPath();
        ctx.arc(ox, oy, bladeR * 0.92, 0, Math.PI * 2);
        ctx.strokeStyle = hexToRgba(e.altCol, e.alpha * 0.36);
        ctx.lineWidth = Math.max(4, 9 * e.scale);
        ctx.stroke();

        // 四角弯月风刃手里剑本体（4 枚锐利镰刃）
        ctx.save();
        ctx.translate(ox, oy);
        if (isTravel) {
          // 微微扁平透视，强化水平飞盘高速切入感
          ctx.rotate(dirA);
          ctx.scale(1, 0.76);
          ctx.rotate(spin - dirA);
        } else {
          ctx.rotate(spin);
        }
        for (let i = 0; i < 4; i++) {
          ctx.save();
          ctx.rotate((i * Math.PI) / 2);
          // 外层风压刃影
          ctx.beginPath();
          ctx.moveTo(bladeR * 0.24, -bladeR * 0.14);
          ctx.quadraticCurveTo(bladeR * 0.72, -bladeR * 0.42, bladeR * 1.06, -bladeR * 0.04);
          ctx.quadraticCurveTo(bladeR * 0.68, bladeR * 0.14, bladeR * 0.28, bladeR * 0.18);
          ctx.closePath();
          ctx.fillStyle = hexToRgba(e.col, e.alpha * 0.78);
          ctx.fill();
          ctx.strokeStyle = hexToRgba('#ffffff', e.alpha * 0.94);
          ctx.lineWidth = Math.max(1.5, 2.5 * e.scale);
          ctx.stroke();

          // 锐利白炽前刃高光
          ctx.beginPath();
          ctx.moveTo(bladeR * 0.34, -bladeR * 0.12);
          ctx.quadraticCurveTo(bladeR * 0.74, -bladeR * 0.30, bladeR * 1.02, -bladeR * 0.04);
          ctx.strokeStyle = hexToRgba('#ffffff', e.alpha * 0.98);
          ctx.lineWidth = Math.max(1.6, 2.8 * e.scale);
          ctx.stroke();
          ctx.restore();
        }
        ctx.restore();

        // 中心高速旋转螺旋球核
        const coreR = bladeR * 0.36;
        ctx.beginPath();
        ctx.arc(ox, oy, coreR, 0, Math.PI * 2);
        ctx.fillStyle = hexToRgba(e.col, e.alpha * 0.65);
        ctx.fill();
        ctx.strokeStyle = hexToRgba('#ffffff', e.alpha * 0.92);
        ctx.lineWidth = Math.max(1.4, 2.2 * e.scale);
        ctx.stroke();

        // 核心旋涡纹
        for (let s = 0; s < 3; s++) {
          const sa = -spin * 1.2 + (s * Math.PI * 2) / 3;
          ctx.beginPath();
          ctx.arc(ox, oy, coreR * 0.66, sa, sa + 1.55);
          ctx.strokeStyle = hexToRgba(e.altCol, e.alpha * 0.94);
          ctx.lineWidth = Math.max(1.3, 2.2 * e.scale);
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.arc(ox, oy, coreR * 0.44, 0, Math.PI * 2);
        ctx.fillStyle = hexToRgba('#ffffff', e.alpha * 0.98);
        ctx.fill();
      },
    },
    {
      id: 'wind_vortex_dome',
      label: '烈风切割穹顶',
      cat: '弹幕自然',
      catIcon: '🌸',
      catColor: '#ec4899',
      tip: '高速旋风穹顶 + 密集微针风刃切割风暴，可叠加球形爆裂构成螺旋手里剑终结穹顶，或独立用于狂风领域二创',
      defaultAnchor: 'target',
      defaultScale: 1.52,
      defaultCount: 26,
      draw: function (ctx) {
        const e = resolveEnv(arguments);
        const p = clamp(e.rawLt, 0, 1);
        const cx = e.cx, cy = e.cy;
        const grow = applyEase('outExpo', clamp(p / 0.55, 0, 1));
        const fadeOut = p > 0.65 ? clamp(1 - (p - 0.65) / 0.35, 0, 1) : 1;
        const domeR = e.baseR * (0.45 + 1.05 * grow);
        const aBase = fadeOut * e.alpha;

        ctx.lineCap = 'round';

        // 多层旋风环带
        const bandCnt = e.isCompact ? 4 : 6;
        for (let b = 0; b < bandCnt; b++) {
          const frac = (b + 1) / (bandCnt + 1);
          const tilt = (b - bandCnt * 0.5) * 0.34 + p * 0.8;
          const rx = domeR * (0.72 + 0.32 * Math.sin(frac * Math.PI));
          const ry = rx * (0.28 + 0.16 * (b % 2));
          const startA = p * (10 + b * 2.2) + b * 1.3;
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(tilt + e.radAngle);
          ctx.beginPath();
          ctx.ellipse(0, 0, rx, ry, 0, startA, startA + Math.PI * 1.35);
          ctx.strokeStyle = hexToRgba(b % 2 === 0 ? e.col : e.altCol, aBase * 0.78);
          ctx.lineWidth = Math.max(1.5, 3.0 * e.scale);
          ctx.stroke();
          ctx.restore();
        }

        // 穹顶内密集高频微针风刃切割（细胞级风刃既视感）
        const needleCnt = Math.min(28, Math.max(10, e.cnt));
        for (let i = 0; i < needleCnt; i++) {
          const ang = e.rnd() * Math.PI * 2 + p * 3.2;
          const rad = domeR * (0.18 + 0.78 * Math.sqrt(e.rnd()));
          const nx = cx + Math.cos(ang) * rad;
          const ny = cy + Math.sin(ang) * rad;
          const slashA = ang + Math.PI * 0.5 + (e.rnd() - 0.5) * 0.9;
          const len = e.baseR * (0.18 + 0.24 * e.rnd());
          const flicker = 0.45 + 0.55 * Math.abs(Math.sin(p * 26 + i * 1.9));
          ctx.beginPath();
          ctx.moveTo(nx - Math.cos(slashA) * len * 0.5, ny - Math.sin(slashA) * len * 0.5);
          ctx.lineTo(nx + Math.cos(slashA) * len * 0.5, ny + Math.sin(slashA) * len * 0.5);
          ctx.strokeStyle = hexToRgba(i % 3 === 0 ? '#ffffff' : e.altCol, aBase * flicker * 0.88);
          ctx.lineWidth = Math.max(1.1, 2.0 * e.scale);
          ctx.stroke();
        }
      },
    },
    // ------------------------------------------------------------------------
    // 动作物理原型扩展：轨迹类 / 空间异象类 / 气场与漫画文字类
    // ------------------------------------------------------------------------
    {
      id: 'boomerang_disc',
      label: '回旋飞轮',
      cat: '斩击枪刃',
      catIcon: '⚔️',
      catColor: '#ef4444',
      tip: '施法者→目标去程与折返双段弧线飞轮，适配飞盾、回旋镰、风魔手里剑等二创',
      defaultAnchor: 'from_to',
      defaultScale: 1.15,
      defaultCount: 16,
      defaultBlend: 'lighter',
      quickPair: { kind: 'ring', t0: 0.44, t1: 0.88, anchor: 'target', color: 'secondary', scale: 1.25 },
      draw: function (ctx) {
        const e = resolveEnv(arguments);
        const p = clamp(e.rawLt, 0, 1);
        const sx = e.ep.fR.cx, sy = e.ep.fR.cy;
        const ex = e.ep.tR.cx, ey = e.ep.tR.cy;
        const dx = ex - sx, dy = ey - sy;
        const dist = Math.max(24, Math.hypot(dx, dy));
        const nx = -dy / dist, ny = dx / dist;
        const bow = Math.min(64, dist * 0.28) * e.scale;

        // 去程 p in [0, 0.5] 上弯弧，回程 p in [0.5, 1] 下弯弧
        const posAt = (u) => {
          if (u <= 0.5) {
            const k = applyEase('outExpo', u / 0.5);
            const arc = Math.sin(k * Math.PI) * bow;
            return { x: sx + dx * k + nx * arc, y: sy + dy * k + ny * arc };
          }
          const k = applyEase('inOutQuint', (u - 0.5) / 0.5);
          const arc = -Math.sin(k * Math.PI) * bow;
          return { x: ex - dx * k + nx * arc, y: ey - dy * k + ny * arc };
        };

        ctx.lineCap = 'round';
        // 弧线残影尾迹
        const trailSegs = 12;
        ctx.beginPath();
        for (let s = 0; s <= trailSegs; s++) {
          const tu = clamp(p - (s / trailSegs) * 0.24, 0, 1);
          const pt = posAt(tu);
          if (s === 0) ctx.moveTo(pt.x, pt.y); else ctx.lineTo(pt.x, pt.y);
        }
        ctx.strokeStyle = hexToRgba(e.col, e.alpha * 0.34);
        ctx.lineWidth = Math.max(6, 12 * e.scale);
        ctx.stroke();
        ctx.strokeStyle = hexToRgba(e.altCol, e.alpha * 0.78);
        ctx.lineWidth = Math.max(2, 3.8 * e.scale);
        ctx.stroke();

        // 折返点命中火花
        if (p > 0.42 && p < 0.66) {
          const sp = 1 - Math.abs(p - 0.52) / 0.14;
          const rHit = e.baseR * (0.4 + (1 - sp) * 0.65);
          emitGlow(ctx, e, ex, ey, rHit * 0.85, e.altCol, e.alpha * sp * 0.65);
          drawStar4(ctx, ex, ey, rHit * 0.85, rHit * 0.14, p * 8);
          ctx.fillStyle = hexToRgba('#ffffff', e.alpha * sp * 0.92);
          ctx.fill();
        }

        // 高速自转三刃回旋轮
        const cur = posAt(p);
        const rad = Math.max(14, e.baseR * 0.44);
        const spin = p * Math.PI * 14 + e.radAngle;
        emitGlow(ctx, e, cur.x, cur.y, rad * 1.5, e.col, e.alpha * 0.55);
        ctx.save();
        ctx.translate(cur.x, cur.y);
        ctx.rotate(spin);
        // 外环风切残影
        ctx.beginPath();
        ctx.arc(0, 0, rad * 1.06, 0, Math.PI * 2);
        ctx.strokeStyle = hexToRgba(e.altCol, e.alpha * 0.48);
        ctx.lineWidth = Math.max(2, 3.6 * e.scale);
        ctx.stroke();
        // 三枚弯月飞刃
        for (let b = 0; b < 3; b++) {
          ctx.save();
          ctx.rotate((b * Math.PI * 2) / 3);
          ctx.beginPath();
          ctx.moveTo(rad * 0.25, -rad * 0.14);
          ctx.quadraticCurveTo(rad * 0.86, -rad * 0.52, rad * 1.08, rad * 0.08);
          ctx.quadraticCurveTo(rad * 0.68, rad * 0.12, rad * 0.22, rad * 0.18);
          ctx.closePath();
          ctx.fillStyle = hexToRgba(e.col, e.alpha * 0.88);
          ctx.fill();
          ctx.strokeStyle = hexToRgba('#ffffff', e.alpha * 0.95);
          ctx.lineWidth = Math.max(1.2, 2.0 * e.scale);
          ctx.stroke();
          ctx.restore();
        }
        ctx.beginPath();
        ctx.arc(0, 0, rad * 0.26, 0, Math.PI * 2);
        ctx.fillStyle = hexToRgba('#ffffff', e.alpha * 0.96);
        ctx.fill();
        ctx.restore();
      },
    },
    {
      id: 'chain_whip',
      label: '锁链鞭影',
      cat: '斩击枪刃',
      catIcon: '⚔️',
      catColor: '#ef4444',
      tip: '贝塞尔抖动抽击绷直 + 末端锁链缠绕，适配天之锁、荆棘长鞭、神威锁链封印',
      defaultAnchor: 'from_to',
      defaultScale: 1.18,
      defaultCount: 18,
      defaultBlend: 'lighter',
      quickPair: { kind: 'burst', t0: 0.46, t1: 0.92, anchor: 'target', color: 'secondary', scale: 1.1 },
      draw: function (ctx) {
        const e = resolveEnv(arguments);
        const p = clamp(e.rawLt, 0, 1);
        const sx = e.ep.fR.cx, sy = e.ep.fR.cy;
        const ex = e.ep.tR.cx, ey = e.ep.tR.cy;
        const dx = ex - sx, dy = ey - sy;
        const dist = Math.max(24, Math.hypot(dx, dy));
        const nx = -dy / dist, ny = dx / dist;

        // 阶段1：抽击甩出 (0..0.38)；阶段2：绷直高频颤动 (0.38..1)
        const reach = applyEase('outExpo', clamp(p / 0.36, 0, 1));
        const whipAmp = p < 0.38
          ? Math.sin((p / 0.38) * Math.PI) * Math.min(54, dist * 0.26)
          : Math.sin(p * 42) * 8 * (1 - clamp((p - 0.38) / 0.62, 0, 1));
        const segs = clamp(e.cnt, e.isCompact ? 8 : 10, e.isCompact ? 14 : 24);
        const curEx = sx + dx * reach;
        const curEy = sy + dy * reach;
        ctx.lineCap = 'round';
        ctx.beginPath();
        for (let i = 0; i <= segs; i++) {
          const u = i / segs;
          const wave = Math.sin(u * Math.PI * (p < 0.38 ? 2 : 1)) * whipAmp * Math.sin(u * Math.PI);
          const px = sx + (curEx - sx) * u + nx * wave;
          const py = sy + (curEy - sy) * u + ny * wave;
          _PT_POOL[i].x = px; _PT_POOL[i].y = py;
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.strokeStyle = hexToRgba(e.col, e.alpha * 0.38);
        ctx.lineWidth = Math.max(7, 13 * e.scale);
        ctx.stroke();
        ctx.strokeStyle = hexToRgba(e.altCol, e.alpha * 0.92);
        ctx.lineWidth = Math.max(1.8, 3.0 * e.scale);
        ctx.stroke();
        for (let i = 1; i <= segs; i++) {
          const a = _PT_POOL[i - 1], b = _PT_POOL[i];
          const mx = (a.x + b.x) * 0.5, my = (a.y + b.y) * 0.5;
          const ang = Math.atan2(b.y - a.y, b.x - a.x);
          const linkLen = Math.max(4, Math.hypot(b.x - a.x, b.y - a.y) * 0.58);
          const linkW = (i % 2 === 0 ? 3.2 : 1.7) * e.scale;
          ctx.save();
          ctx.translate(mx, my);
          ctx.rotate(ang);
          ctx.beginPath();
          ctx.ellipse(0, 0, linkLen, linkW, 0, 0, Math.PI * 2);
          ctx.strokeStyle = hexToRgba(i % 2 === 0 ? '#ffffff' : e.col, e.alpha * 0.92);
          ctx.lineWidth = Math.max(1.2, 2.0 * e.scale);
          ctx.stroke();
          ctx.restore();
        }

        // 阶段3：命中后目标格锁链缠绕收紧
        if (p >= 0.34) {
          const bindP = applyEase('outExpo', clamp((p - 0.34) / 0.42, 0, 1));
          const rBind = e.baseR * (0.95 - bindP * 0.28);
          emitGlow(ctx, e, ex, ey, rBind * 1.15, e.col, e.alpha * 0.42);
          for (let k = 0; k < 3; k++) {
            ctx.save();
            ctx.translate(ex, ey);
            ctx.rotate((k - 1) * 0.55 + e.radAngle);
            ctx.beginPath();
            ctx.ellipse(0, 0, rBind, rBind * 0.34, 0, 0, Math.PI * 2 * clamp(bindP * 1.35 - k * 0.14, 0, 1));
            ctx.strokeStyle = hexToRgba(k === 1 ? '#ffffff' : e.col, e.alpha * 0.92);
            ctx.lineWidth = Math.max(1.8, 3.2 * e.scale);
            ctx.stroke();
            ctx.restore();
          }
        }
      },
    },
    {
      id: 'parabolic_lob',
      label: '抛物线投掷',
      cat: '射线雷爆',
      catIcon: '⚡',
      catColor: '#f59e0b',
      tip: '带重力弧线的抛物线投掷物 + 落地冲击波，适配爆符、手雷、法球投掷、陨石抛射',
      defaultAnchor: 'from_to',
      defaultScale: 1.2,
      defaultCount: 20,
      defaultBlend: 'lighter',
      quickPair: { kind: 'sphere_detonation', t0: 0.54, t1: 1.0, anchor: 'target', color: 'primary', scale: 1.3 },
      draw: function (ctx) {
        const e = resolveEnv(arguments);
        const p = clamp(e.rawLt, 0, 1);
        const sx = e.ep.fR.cx, sy = e.ep.fR.cy;
        const ex = e.ep.tR.cx, ey = e.ep.tR.cy;
        const dist = Math.max(24, Math.hypot(ex - sx, ey - sy));
        const arcH = Math.min(115, Math.max(48, dist * 0.44)) * e.scale;
        const splitT = 0.56;

        const arcPos = (u) => ({
          x: sx + (ex - sx) * u,
          y: sy + (ey - sy) * u - Math.sin(u * Math.PI) * arcH,
        });

        ctx.lineCap = 'round';
        if (p <= splitT + 0.08) {
          const fu = clamp(p / splitT, 0, 1);
          // 抛物线虚线引导轨
          ctx.beginPath();
          for (let s = 0; s <= 14; s++) {
            const tu = clamp(fu - (s / 14) * 0.36, 0, 1);
            const pt = arcPos(tu);
            if (s === 0) ctx.moveTo(pt.x, pt.y); else ctx.lineTo(pt.x, pt.y);
          }
          ctx.strokeStyle = hexToRgba(e.col, e.alpha * 0.46);
          ctx.lineWidth = Math.max(3, 6 * e.scale);
          ctx.stroke();
          ctx.strokeStyle = hexToRgba(e.altCol, e.alpha * 0.82);
          ctx.lineWidth = Math.max(1.2, 2.2 * e.scale);
          ctx.stroke();

          // 翻滚发光投掷体
          if (p <= splitT) {
            const cur = arcPos(fu);
            const rOrb = Math.max(7, 11 * e.scale);
            emitGlow(ctx, e, cur.x, cur.y, rOrb * 2.2, e.col, e.alpha * 0.72);
            ctx.save();
            ctx.translate(cur.x, cur.y);
            ctx.rotate(fu * Math.PI * 6 + e.radAngle);
            ctx.beginPath();
            ctx.moveTo(0, -rOrb); ctx.lineTo(rOrb * 0.85, 0); ctx.lineTo(0, rOrb); ctx.lineTo(-rOrb * 0.85, 0);
            ctx.closePath();
            ctx.fillStyle = hexToRgba(e.altCol, e.alpha * 0.95);
            ctx.fill();
            ctx.strokeStyle = hexToRgba('#ffffff', e.alpha * 0.98);
            ctx.lineWidth = 1.6;
            ctx.stroke();
            ctx.restore();
          }
        }

        // 落地爆裂冲击环 + 飞溅火花
        if (p >= splitT - 0.04) {
          const bp = applyEase('outExpo', clamp((p - (splitT - 0.04)) / (1 - (splitT - 0.04)), 0, 1));
          const fadeB = 1 - bp;
          const rExp = e.baseR * (0.35 + bp * 1.25);
          emitGlow(ctx, e, ex, ey, rExp * 0.95, e.col, fadeB * e.alpha * 0.72);
          ctx.beginPath();
          ctx.ellipse(ex, ey + e.baseR * 0.14, rExp, rExp * 0.38, 0, 0, Math.PI * 2);
          ctx.strokeStyle = hexToRgba(e.altCol, fadeB * e.alpha * 0.92);
          ctx.lineWidth = Math.max(1.6, 4.2 * fadeB * e.scale);
          ctx.stroke();

          const sparks = clamp(Math.round(e.cnt * 0.7), 8, 18);
          for (let i = 0; i < sparks; i++) {
            const a = -Math.PI + (i / Math.max(1, sparks - 1)) * Math.PI + (e.rnd() - 0.5) * 0.25;
            const d = rExp * (0.45 + 0.75 * e.rnd()) * bp;
            const px = ex + Math.cos(a) * d;
            const py = ey + Math.sin(a) * d + bp * bp * 26 * e.scale;
            ctx.beginPath();
            ctx.arc(px, py, Math.max(1.5, 3.4 * fadeB * e.scale), 0, Math.PI * 2);
            ctx.fillStyle = hexToRgba(i % 2 === 0 ? '#ffffff' : e.col, fadeB * e.alpha * 0.94);
            ctx.fill();
          }
        }
      },
    },
    {
      id: 'spatial_warp',
      label: '空间扭曲吸入',
      cat: '时空异象',
      catIcon: '🌀',
      catColor: '#8b5cf6',
      tip: '神威/奇点式螺旋空间折叠吸入，目标周身时空向中心黑核坍缩',
      defaultAnchor: 'target',
      defaultScale: 1.28,
      defaultCount: 22,
      defaultBlend: 'source-over',
      quickPair: { kind: 'rift', t0: 0.54, t1: 0.98, anchor: 'target', color: 'secondary', scale: 1.35 },
      draw: function (ctx) {
        const e = resolveEnv(arguments);
        const p = clamp(e.rawLt, 0, 1);
        const cx = e.cx, cy = e.cy;
        const env = p < 0.2 ? p / 0.2 : (p > 0.78 ? (1 - p) / 0.22 : 1);
        const maxR = e.baseR * (1.28 - p * 0.35);

        ctx.lineCap = 'round';
        // 外圈空间吸积辉光
        emitGlow(ctx, e, cx, cy, maxR * 1.15, e.col, env * e.alpha * 0.45);

        // 5 条对数螺旋空间折叠臂
        for (let arm = 0; arm < 5; arm++) {
          const baseA = (arm * Math.PI * 2) / 5 + p * 7.5 + e.radAngle;
          ctx.beginPath();
          for (let s = 0; s <= 18; s++) {
            const u = s / 18;
            const r = maxR * (1 - u * 0.88);
            const a = baseA + u * Math.PI * 2.1;
            const px = cx + Math.cos(a) * r;
            const py = cy + Math.sin(a) * r * 0.82;
            if (s === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
          }
          ctx.strokeStyle = hexToRgba(arm % 2 === 0 ? e.col : e.altCol, env * e.alpha * 0.78);
          ctx.lineWidth = Math.max(1.8, (4.2 - arm * 0.3) * e.scale);
          ctx.stroke();
        }

        // 被吸入奇点的扭曲光丝碎片
        const shards = clamp(Math.round(e.cnt * 0.8), 8, 20);
        for (let i = 0; i < shards; i++) {
          const su = (e.rnd() + p * 1.45) % 1;
          const dist = maxR * (1 - su);
          const ang = i * 1.73 + su * 4.5 + p * 3;
          const x1 = cx + Math.cos(ang) * dist;
          const y1 = cy + Math.sin(ang) * dist * 0.82;
          const x2 = cx + Math.cos(ang + 0.28) * Math.max(4, dist * 0.68);
          const y2 = cy + Math.sin(ang + 0.28) * Math.max(4, dist * 0.68) * 0.82;
          ctx.beginPath();
          ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
          ctx.strokeStyle = hexToRgba(i % 3 === 0 ? '#ffffff' : e.altCol, env * (1 - su * 0.5) * e.alpha * 0.86);
          ctx.lineWidth = Math.max(1.2, 2.2 * e.scale);
          ctx.stroke();
        }

        // 中心漆黑奇点 + 高亮事件视界白环
        const coreR = Math.max(7, e.baseR * (0.28 + Math.sin(p * Math.PI) * 0.14));
        ctx.beginPath();
        ctx.arc(cx, cy, coreR, 0, Math.PI * 2);
        ctx.fillStyle = hexToRgba('#05060b', env * e.alpha * 0.94);
        ctx.fill();
        ctx.strokeStyle = hexToRgba('#ffffff', env * e.alpha * 0.96);
        ctx.lineWidth = Math.max(1.5, 2.6 * e.scale);
        ctx.stroke();
      },
    },
    {
      id: 'shatter_mirror',
      label: '全屏碎镜裂纹',
      cat: '时空异象',
      catIcon: '🌀',
      catColor: '#8b5cf6',
      tip: '以命中点为源点瞬间龟裂全屏并剥落反光玻璃碎片，适配镜花水月、领域崩碎、次元震裂',
      defaultAnchor: 'screen',
      defaultScale: 1.15,
      defaultCount: 20,
      defaultBlend: 'lighter',
      quickPair: { kind: 'ring', t0: 0.12, t1: 0.65, anchor: 'target', color: 'primary', scale: 1.45 },
      draw: function (ctx) {
        const e = resolveEnv(arguments);
        const p = clamp(e.rawLt, 0, 1);
        const W = e.ep.w || 640, H = e.ep.h || 260;
        const ox = e.ep.tR ? e.ep.tR.cx : W * 0.5;
        const oy = e.ep.tR ? e.ep.tR.cy : H * 0.5;
        const maxLen = Math.hypot(W, H) * 0.72;
        const crackP = applyEase('outExpo', clamp(p / 0.34, 0, 1));
        const peelP = applyEase('inExpo', clamp((p - 0.36) / 0.64, 0, 1));
        const fade = p > 0.72 ? clamp(1 - (p - 0.72) / 0.28, 0, 1) : 1;

        ctx.lineCap = 'round';
        const rays = clamp(Math.round(e.cnt * 0.65), e.isCompact ? 6 : 8, e.isCompact ? 10 : 16);
        for (let i = 0; i < rays; i++) {
          const a = (i / rays) * Math.PI * 2 + (e.rnd() - 0.5) * 0.22 + e.radAngle;
          _ANGLE_BUF[i] = a;
          const len = maxLen * (0.55 + 0.45 * e.rnd()) * crackP;
          const midA = a + (e.rnd() - 0.5) * 0.14;
          const mx = ox + Math.cos(midA) * len * 0.48;
          const my = oy + Math.sin(midA) * len * 0.48;
          const tx = ox + Math.cos(a) * len;
          const ty = oy + Math.sin(a) * len;
          ctx.beginPath();
          ctx.moveTo(ox, oy); ctx.lineTo(mx, my); ctx.lineTo(tx, ty);
          ctx.strokeStyle = hexToRgba(e.col, fade * (1 - peelP * 0.5) * e.alpha * 0.62);
          ctx.lineWidth = Math.max(2.6, 4.6 * e.scale);
          ctx.stroke();
          ctx.strokeStyle = hexToRgba('#ffffff', fade * (1 - peelP * 0.4) * e.alpha * 0.94);
          ctx.lineWidth = Math.max(1.1, 1.8 * e.scale);
          ctx.stroke();
        }
        for (let ring = 1; ring <= 2; ring++) {
          const rr = e.baseR * (0.55 + ring * 0.72) * crackP;
          ctx.beginPath();
          for (let i = 0; i <= rays; i++) {
            const a = _ANGLE_BUF[i % rays];
            const px = ox + Math.cos(a) * rr;
            const py = oy + Math.sin(a) * rr;
            if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
          }
          ctx.strokeStyle = hexToRgba(e.altCol, fade * (1 - peelP * 0.6) * e.alpha * 0.74);
          ctx.lineWidth = Math.max(1.0, 1.8 * e.scale);
          ctx.stroke();
        }
        if (p >= 0.30) {
          const shardCnt = clamp(e.cnt, e.isCompact ? 6 : 10, e.isCompact ? 12 : 22);
          for (let i = 0; i < shardCnt; i++) {
            const a = _ANGLE_BUF[i % rays] + (e.rnd() - 0.5) * 0.3;
            const baseDist = e.baseR * (0.4 + 1.35 * e.rnd());
            const drift = peelP * (48 + 70 * e.rnd());
            const sx = ox + Math.cos(a) * (baseDist + drift);
            const sy = oy + Math.sin(a) * (baseDist + drift) + peelP * peelP * 42;
            const sz = (7 + 11 * e.rnd()) * e.scale;
            ctx.save();
            ctx.translate(sx, sy);
            ctx.rotate(a + peelP * (i % 2 === 0 ? 2.6 : -2.6));
            ctx.beginPath();
            ctx.moveTo(0, -sz); ctx.lineTo(sz * 0.85, sz * 0.55); ctx.lineTo(-sz * 0.72, sz * 0.7);
            ctx.closePath();
            ctx.fillStyle = hexToRgba(i % 2 === 0 ? e.altCol : '#ffffff', fade * e.alpha * 0.34);
            ctx.fill();
            ctx.strokeStyle = hexToRgba('#ffffff', fade * e.alpha * 0.9);
            ctx.lineWidth = 1.3;
            ctx.stroke();
            ctx.restore();
          }
        }
      },
    },
    {
      id: 'stand_colossus',
      label: '背后巨影法相',
      cat: '时空异象',
      catIcon: '🌀',
      catColor: '#8b5cf6',
      tip: '施法者身后浮现几何巨人/替身/须佐能乎法相轮廓并向前挥击',
      defaultAnchor: 'caster',
      defaultScale: 1.35,
      defaultCount: 16,
      defaultBlend: 'lighter',
      quickPair: { kind: 'cross_slash', t0: 0.42, t1: 0.92, anchor: 'target', color: 'secondary', scale: 1.38 },
      draw: function (ctx) {
        const e = resolveEnv(arguments);
        const p = clamp(e.rawLt, 0, 1);
        const dir = (e.ep.tR.cx >= e.ep.fR.cx) ? 1 : -1;
        const rise = applyEase('outExpo', clamp(p / 0.34, 0, 1));
        const swing = applyEase('outExpo', clamp((p - 0.30) / 0.42, 0, 1));
        const fade = p > 0.76 ? clamp(1 - (p - 0.76) / 0.24, 0, 1) : 1;
        const aBase = fade * e.alpha;
        const bx = e.cx - dir * e.baseR * 0.26;
        const by = e.cy - e.baseR * (0.35 + rise * 0.35);
        const sz = e.baseR * 1.12;

        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        emitGlow(ctx, e, bx, by, sz * 1.25, e.col, aBase * 0.44);

        ctx.save();
        ctx.translate(bx, by);
        ctx.scale(dir, 1);

        // 巨影双肩甲 + 肋骨法相轮廓
        ctx.beginPath();
        ctx.moveTo(-sz * 0.72, sz * 0.42);
        ctx.lineTo(-sz * 0.56, -sz * 0.16);
        ctx.lineTo(-sz * 0.22, -sz * 0.36);
        ctx.lineTo(0, -sz * 0.68);
        ctx.lineTo(sz * 0.24, -sz * 0.36);
        ctx.lineTo(sz * 0.58, -sz * 0.14);
        ctx.lineTo(sz * 0.68, sz * 0.42);
        ctx.closePath();
        ctx.fillStyle = hexToRgba(e.col, aBase * 0.24);
        ctx.fill();
        ctx.strokeStyle = hexToRgba(e.col, aBase * 0.88);
        ctx.lineWidth = Math.max(2.2, 3.8 * e.scale);
        ctx.stroke();

        // 冠角 + 发光双瞳
        ctx.beginPath();
        ctx.moveTo(-sz * 0.18, -sz * 0.52); ctx.lineTo(-sz * 0.34, -sz * 0.88); ctx.lineTo(-sz * 0.05, -sz * 0.62);
        ctx.moveTo(sz * 0.18, -sz * 0.52); ctx.lineTo(sz * 0.34, -sz * 0.88); ctx.lineTo(sz * 0.05, -sz * 0.62);
        ctx.strokeStyle = hexToRgba(e.altCol, aBase * 0.94);
        ctx.lineWidth = Math.max(1.8, 2.8 * e.scale);
        ctx.stroke();

        ctx.fillStyle = hexToRgba('#ffffff', aBase * 0.98);
        ctx.fillRect(-sz * 0.13, -sz * 0.46, sz * 0.10, sz * 0.045);
        ctx.fillRect(sz * 0.05, -sz * 0.46, sz * 0.10, sz * 0.045);

        // 向前挥斩的巨臂能量弧
        if (p >= 0.26) {
          const arcStart = -1.25 + swing * 0.35;
          const arcEnd = -1.15 + swing * 2.15;
          ctx.beginPath();
          ctx.arc(sz * 0.18, -sz * 0.05, sz * 1.18, arcStart, arcEnd);
          ctx.strokeStyle = hexToRgba(e.col, aBase * 0.48);
          ctx.lineWidth = Math.max(8, 16 * e.scale);
          ctx.stroke();
          ctx.strokeStyle = hexToRgba('#ffffff', aBase * 0.94);
          ctx.lineWidth = Math.max(2.0, 3.6 * e.scale);
          ctx.stroke();
        }
        ctx.restore();
      },
    },
    {
      id: 'rising_aura',
      label: '冲天气焰',
      cat: '法阵领域',
      catIcon: '🔮',
      catColor: '#a855f7',
      tip: '爆气蓄力与觉醒变身冲天气焰 + 地表气压涟漪 + 升腾火星',
      defaultAnchor: 'caster',
      defaultScale: 1.25,
      defaultCount: 22,
      defaultBlend: 'lighter',
      draw: function (ctx) {
        const e = resolveEnv(arguments);
        const p = clamp(e.rawLt, 0, 1);
        const cx = e.cx, cy = e.cy;
        const env = p < 0.18 ? p / 0.18 : (p > 0.78 ? (1 - p) / 0.22 : 1);
        const aBase = env * e.alpha;
        const baseY = cy + e.baseR * 0.38;

        ctx.lineCap = 'round';
        emitGlow(ctx, e, cx, cy, e.baseR * 1.35, e.col, aBase * 0.52);

        // 地表双层气压脉冲环
        for (let r = 0; r < 2; r++) {
          const rp = (p * 1.8 + r * 0.5) % 1;
          const rad = e.baseR * (0.45 + rp * 1.05);
          ctx.beginPath();
          ctx.ellipse(cx, baseY, rad, rad * 0.28, 0, 0, Math.PI * 2);
          ctx.strokeStyle = hexToRgba(r === 0 ? e.col : e.altCol, (1 - rp) * aBase * 0.85);
          ctx.lineWidth = Math.max(1.5, 3.2 * (1 - rp) * e.scale);
          ctx.stroke();
        }

        // 多束摇曳上升气焰火舌
        const flames = 7;
        for (let f = 0; f < flames; f++) {
          const offX = (f - (flames - 1) * 0.5) * e.baseR * 0.24;
          const h = e.baseR * (1.25 + 0.55 * Math.sin(p * 16 + f * 1.7) + (f === 3 ? 0.55 : 0));
          const w = e.baseR * (0.24 - Math.abs(f - 3) * 0.02);
          const sway = Math.sin(p * 20 + f * 2.1) * 8 * e.scale;
          ctx.beginPath();
          ctx.moveTo(cx + offX - w, baseY);
          ctx.quadraticCurveTo(cx + offX - w * 0.4 + sway, baseY - h * 0.55, cx + offX + sway, baseY - h);
          ctx.quadraticCurveTo(cx + offX + w * 0.4 + sway, baseY - h * 0.55, cx + offX + w, baseY);
          ctx.closePath();
          ctx.fillStyle = hexToRgba(f % 2 === 0 ? e.col : e.altCol, aBase * (f === 3 ? 0.48 : 0.34));
          ctx.fill();
        }

        // 垂直冲天速度线 + 上浮火星
        const streaks = clamp(Math.round(e.cnt * 0.75), 8, 18);
        for (let i = 0; i < streaks; i++) {
          const u = (e.rnd() + p * 1.9) % 1;
          const lx = cx + (e.rnd() - 0.5) * e.baseR * 1.5;
          const ly = baseY - u * e.baseR * 2.1;
          const ll = (12 + 18 * e.rnd()) * e.scale;
          ctx.beginPath();
          ctx.moveTo(lx, ly); ctx.lineTo(lx, ly - ll);
          ctx.strokeStyle = hexToRgba(i % 3 === 0 ? '#ffffff' : e.altCol, (1 - u) * aBase * 0.9);
          ctx.lineWidth = Math.max(1.2, 2.2 * e.scale);
          ctx.stroke();
        }
      },
    },
    {
      id: 'comic_seal',
      label: '篆印拟声词',
      cat: '基础通用',
      catIcon: '🧱',
      catColor: '#60a5fa',
      tip: '在目标格炸出自定义 1-6 字篆印或漫画拟声词（如 斩 / 封 / 破 / ORA! / 卍解）',
      defaultAnchor: 'target',
      defaultScale: 1.25,
      defaultCount: 14,
      defaultBlend: 'source-over',
      draw: function (ctx) {
        const e = resolveEnv(arguments);
        const p = clamp(e.rawLt, 0, 1);
        const baseR = e.baseR || 42;
        const maxW = (e.api && e.api.w) || 640;
        const cx = Math.min(maxW - 44, e.cx + baseR * 0.34);
        const cy = Math.max(36, e.cy - baseR * 0.20);
        const pop = applyEase('outBack', clamp(p / 0.28, 0, 1));
        const fade = p > 0.74 ? clamp(1 - (p - 0.74) / 0.26, 0, 1) : 1;
        const aBase = fade * e.alpha;
        const txt = String((e.layer && e.layer.text) || (e.recipe && e.recipe.bannerText) || '斩').trim().slice(0, 8) || '斩';

        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(e.radAngle || -0.10);
        const sPop = clamp(0.45 + pop * 0.55, 0.2, 1.35) * e.scale;
        ctx.scale(sPop, sPop);

        // 背后漫画锯齿爆发底框
        const spikes = 12;
        const rOut = Math.max(26, 22 + txt.length * 6);
        const rIn = rOut * 0.66;
        ctx.beginPath();
        for (let i = 0; i < spikes * 2; i++) {
          const a = (i * Math.PI) / spikes;
          const r = i % 2 === 0 ? rOut : rIn;
          const px = Math.cos(a) * r * 1.25;
          const py = Math.sin(a) * r * 0.85;
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fillStyle = hexToRgba('#090b12', aBase * 0.72);
        ctx.fill();
        ctx.strokeStyle = hexToRgba(e.col, aBase * 0.95);
        ctx.lineWidth = 2.6;
        ctx.stroke();

        // 粗体漫画字（厚墨描边 + 高亮主色填充 + 顶部反光）
        const fontPx = txt.length <= 2 ? 32 : (txt.length <= 4 ? 24 : 18);
        ctx.font = `900 ${fontPx}px "Noto Sans SC","Microsoft YaHei",sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = hexToRgba('#090b12', aBase * 0.98);
        ctx.lineWidth = 6.5;
        ctx.strokeText(txt, 0, 1);
        ctx.strokeStyle = hexToRgba('#ffffff', aBase * 0.92);
        ctx.lineWidth = 2.2;
        ctx.strokeText(txt, 0, 1);
        ctx.fillStyle = hexToRgba(e.altCol, aBase * 0.98);
        ctx.fillText(txt, 0, 1);
        ctx.restore();
      },
    },
    {
      id: 'blink_flash',
      label: '瞬影闪烁',
      cat: '时空异象',
      catIcon: '⚡',
      catColor: '#facc15',
      tip: '飞雷神/闪现式高速残影、折线电光闪烁弧与起落星芒光斑，全链路随自定义主题色同步染色',
      defaultAnchor: 'from_to',
      defaultScale: 1.25,
      defaultCount: 18,
      defaultBlend: 'lighter',
      quickPair: { kind: 'impact_flash', t0: 0.44, t1: 0.90, anchor: 'target', color: 'secondary', scale: 1.2 },
      draw: function (ctx) {
        const e = resolveEnv(arguments);
        const p = clamp(e.rawLt, 0, 1);
        const lt = clamp(e.lt, 0, 1);
        const col = e.col;
        const altCol = e.altCol;
        const coreCol = tintHex(col, 0.36);
        const altCore = tintHex(altCol, 0.28);
        const isTransit = e.layer.anchor === 'from_to' || e.layer.anchor === 'path';
        const fR = (e.ep && e.ep.fR) || { cx: e.cx - e.baseR * 2, cy: e.cy };
        const tR = (e.ep && e.ep.tR) || { cx: e.cx, cy: e.cy };
        const sx = isTransit ? fR.cx : (e.cx - Math.cos(e.radAngle + 0.35) * e.baseR * 1.35);
        const sy = isTransit ? fR.cy : (e.cy - Math.sin(e.radAngle + 0.35) * e.baseR * 0.95);
        const ex = isTransit ? tR.cx : e.cx;
        const ey = isTransit ? tR.cy : e.cy;
        const dir = ex >= sx ? 1 : -1;
        const baseAng = Math.atan2(ey - sy, ex - sx);
        const perpX = -Math.sin(baseAng), perpY = Math.cos(baseAng);

        ctx.lineCap = 'round';
        ctx.lineJoin = 'miter';

        // 1) 起跳点瞬步裂环与折跃光斑（前段 0..0.58）
        if (p < 0.62) {
          const dp = clamp(p / 0.62, 0, 1);
          const da = e.alpha * (1 - dp * 0.85);
          const rDep = e.baseR * (0.95 - dp * 0.62);
          emitGlow(ctx, e, sx, sy, rDep * 1.15, col, da * 0.55);
          ctx.beginPath();
          ctx.ellipse(sx, sy, Math.max(4, rDep), Math.max(3, rDep * 0.55), e.radAngle, 0, Math.PI * 2);
          ctx.strokeStyle = hexToRgba(col, da * 0.82);
          ctx.lineWidth = Math.max(1.8, 3.6 * e.scale * (1 - dp * 0.5));
          ctx.stroke();
          drawStar4(ctx, sx, sy, rDep * 0.95, rDep * 0.16, e.radAngle + dp * 1.6);
          ctx.fillStyle = hexToRgba(coreCol, da * 0.88);
          ctx.fill();
        }

        // 2) 折跃路径高速残影（3..5 道斜切残影 + 平行速度光丝）
        const headP = clamp(lt * 1.25, 0.15, 1);
        const hx = sx + (ex - sx) * headP;
        const hy = sy + (ey - sy) * headP;
        const ghosts = clamp(Math.round(e.cnt * 0.28), 3, 5);
        const rw = e.baseR * 0.36, rh = e.baseR * 0.72;
        for (let i = 0; i < ghosts; i++) {
          const gf = clamp(headP - i * 0.17, 0, 1);
          if (gf <= 0.03) continue;
          const gx = sx + (ex - sx) * gf;
          const gy = sy + (ey - sy) * gf;
          const ga = e.alpha * (1 - i / (ghosts + 0.7)) * (1 - p * 0.32);
          const gCol = i % 2 === 0 ? col : altCol;
          emitGlow(ctx, e, gx, gy, rw * 1.4, gCol, ga * 0.42);
          ctx.save();
          ctx.translate(gx, gy);
          ctx.transform(1, 0, -dir * 0.38, 1, 0, 0);
          ctx.beginPath();
          ctx.moveTo(dir * rw * 0.24, -rh);
          ctx.lineTo(rw * 0.95, -rh * 0.10);
          ctx.lineTo(rw * 0.38, rh);
          ctx.lineTo(-rw * 0.85, rh * 0.52);
          ctx.lineTo(-rw * 0.48, -rh * 0.26);
          ctx.closePath();
          ctx.fillStyle = hexToRgba(gCol, ga * 0.68);
          ctx.fill();
          ctx.strokeStyle = hexToRgba(coreCol, ga * 0.92);
          ctx.lineWidth = Math.max(1.3, 2.0 * e.scale);
          ctx.stroke();
          ctx.restore();
        }

        // 3) 多股闪烁折线电弧（外辉光 col + 副光 altCol + 高亮色芯 coreCol，绝不写死蓝/白）
        resetPrng(6151 + e.layerIdx * 83 + Math.floor(p * 16) * 31);
        const strands = e.isCompact ? 2 : 3;
        const segs = e.isCompact ? 4 : 6;
        for (let s = 0; s < strands; s++) {
          const jitter = (s === 0 ? 16 : 26) * e.scale;
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          for (let k = 1; k < segs; k++) {
            const u = k / segs;
            const off = (nextPrng() - 0.5) * 2 * jitter * Math.sin(u * Math.PI);
            const px = sx + (hx - sx) * u + perpX * off;
            const py = sy + (hy - sy) * u + perpY * off;
            ctx.lineTo(px, py);
          }
          ctx.lineTo(hx, hy);
          const sa = e.alpha * (s === 0 ? 0.96 : 0.72) * (1 - p * 0.22);
          ctx.strokeStyle = hexToRgba(col, sa * 0.42);
          ctx.lineWidth = Math.max(4.8, (s === 0 ? 9.5 : 6.2) * e.scale);
          ctx.stroke();
          ctx.strokeStyle = hexToRgba(s === 0 ? altCol : col, sa * 0.90);
          ctx.lineWidth = Math.max(2.0, (s === 0 ? 3.8 : 2.5) * e.scale);
          ctx.stroke();
          ctx.strokeStyle = hexToRgba(s === 0 ? coreCol : altCore, sa * 0.95);
          ctx.lineWidth = Math.max(1.1, (s === 0 ? 1.8 : 1.2) * e.scale);
          ctx.stroke();
        }

        // 4) 落点星芒闪现光斑 + 扩散瞬移环 + 电火花（中后段 p > 0.26）
        if (p > 0.24) {
          const ap = clamp((p - 0.24) / 0.76, 0, 1);
          const aa = e.alpha * (ap < 0.2 ? ap / 0.2 : (1 - ap) / 0.8);
          const ringR = e.baseR * (0.45 + ap * 1.15);
          emitGlow(ctx, e, hx, hy, ringR * 1.05, col, aa * 0.62);
          ctx.beginPath();
          ctx.ellipse(hx, hy, ringR, ringR * 0.62, e.radAngle, 0, Math.PI * 2);
          ctx.strokeStyle = hexToRgba(altCol, aa * 0.86);
          ctx.lineWidth = Math.max(1.6, 3.4 * e.scale * (1 - ap * 0.55));
          ctx.stroke();

          const starR = e.baseR * (1.36 - ap * 0.52);
          drawStar4(ctx, hx, hy, starR, starR * 0.14, e.radAngle - 0.3 + ap * 0.9);
          ctx.fillStyle = hexToRgba(col, aa * 0.78);
          ctx.fill();
          drawStar4(ctx, hx, hy, starR * 0.72, starR * 0.10, e.radAngle + 0.45 - ap * 0.7);
          ctx.fillStyle = hexToRgba(coreCol, aa * 0.96);
          ctx.fill();

          const sparks = clamp(Math.round(e.cnt * 0.55), 6, 14);
          for (let i = 0; i < sparks; i++) {
            const ang = (i / sparks) * Math.PI * 2 + e.radAngle + (e.rnd() - 0.5) * 0.35;
            const dist0 = e.baseR * (0.28 + ap * 0.85);
            const dist1 = dist0 + e.baseR * (0.34 + e.rnd() * 0.42) * (1 - ap * 0.45);
            const mx = hx + Math.cos(ang + 0.14) * ((dist0 + dist1) * 0.5);
            const my = hy + Math.sin(ang + 0.14) * ((dist0 + dist1) * 0.5);
            ctx.beginPath();
            ctx.moveTo(hx + Math.cos(ang) * dist0, hy + Math.sin(ang) * dist0);
            ctx.lineTo(mx, my);
            ctx.lineTo(hx + Math.cos(ang) * dist1, hy + Math.sin(ang) * dist1);
            ctx.strokeStyle = hexToRgba(i % 2 === 0 ? coreCol : altCol, aa * 0.90);
            ctx.lineWidth = Math.max(1.2, 2.2 * e.scale * (1 - ap * 0.45));
            ctx.stroke();
          }
        }
      },
    },
    // ==================== 通用机甲 / 科技 / 变身原子积木（全库可复用） ====================
    {
      id: 'mecha_wireframe_scan',
      label: '全息线框扫描',
      cat: '机甲科技',
      tip: '全息透视线框网格、四角定位框、垂直扫频光带与节点微闪',
      draw: function (ctx) {
        const e = resolveEnv(arguments);
        const p = e.rawLt;
        const fade = e.alpha;
        if (fade <= 0.01) return;
        const kCmp = e.isCompact ? 0.86 : 1.0;
        const w = e.baseR * 2.1 * kCmp;
        const h = e.baseR * 1.9 * kCmp;
        const x0 = e.cx - w * 0.5, y0 = e.cy - h * 0.5;
        const cols = e.isCompact ? 4 : 6, rows = e.isCompact ? 4 : 6;
        const sweepY = y0 + h * clamp(e.lt, 0, 1);

        ctx.save();
        ctx.globalAlpha = fade * (e.isLight ? 0.52 : 0.36);
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = Math.max(2.2, 3.0 * e.scale);
        ctx.strokeRect(x0, y0, w, h);

        ctx.globalAlpha = fade * (e.isLight ? 0.64 : 0.54);
        ctx.strokeStyle = hexToRgba(e.col, 0.82);
        ctx.lineWidth = Math.max(0.9, 1.15 * e.scale);
        ctx.beginPath();
        for (let ci = 0; ci <= cols; ci++) { const gx = x0 + (w * ci) / cols; ctx.moveTo(gx, y0); ctx.lineTo(gx, y0 + h); }
        for (let ri = 0; ri <= rows; ri++) { const gy = y0 + (h * ri) / rows; ctx.moveTo(x0, gy); ctx.lineTo(x0 + w, gy); }
        ctx.stroke();

        const arm = (e.isCompact ? 9 : 13) * e.scale;
        ctx.globalAlpha = fade * 0.9;
        ctx.strokeStyle = e.col;
        ctx.lineWidth = Math.max(1.5, 2.1 * e.scale);
        ctx.beginPath();
        ctx.moveTo(x0, y0 + arm); ctx.lineTo(x0, y0); ctx.lineTo(x0 + arm, y0);
        ctx.moveTo(x0 + w - arm, y0); ctx.lineTo(x0 + w, y0); ctx.lineTo(x0 + w, y0 + arm);
        ctx.moveTo(x0, y0 + h - arm); ctx.lineTo(x0, y0 + h); ctx.lineTo(x0 + arm, y0 + h);
        ctx.moveTo(x0 + w - arm, y0 + h); ctx.lineTo(x0 + w, y0 + h); ctx.lineTo(x0 + w, y0 + h - arm);
        ctx.stroke();

        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = fade * 0.34;
        const bandH = Math.max(7, h * 0.15);
        const bandY = Math.max(y0, sweepY - bandH) + bandH * 0.5;
        ctx.strokeStyle = e.col;
        ctx.lineWidth = bandH;
        ctx.beginPath(); ctx.moveTo(x0 - 2, bandY); ctx.lineTo(x0 + w + 2, bandY); ctx.stroke();
        emitGlow(ctx, e, e.cx, sweepY, w * 0.42, e.col, fade * 0.48);

        ctx.globalAlpha = fade * 0.96;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = Math.max(1.6, 2.4 * e.scale);
        ctx.beginPath(); ctx.moveTo(x0 - 5, sweepY); ctx.lineTo(x0 + w + 5, sweepY); ctx.stroke();

        const nodes = e.isCompact ? 4 : 7;
        ctx.fillStyle = '#ffffff';
        for (let ni = 0; ni < nodes; ni++) {
          const nx = x0 + ((ni + 0.5) / nodes) * w;
          const ny = sweepY + Math.sin(p * 18 + ni * 1.7) * 2.5;
          const ns = e.isCompact ? 3.0 : 3.8;
          ctx.fillRect(nx - ns * 0.5, ny - ns * 0.5, ns, ns);
        }
        ctx.restore();
      },
    },
    {
      id: 'armor_plate_dock',
      label: '机甲滑合锁扣',
      cat: '机甲科技',
      tip: '倒角机甲片对角磁吸锁死、电弧火花与高达双眼绿光十字闪',
      draw: function (ctx) {
        const e = resolveEnv(arguments);
        const p = e.rawLt;
        const fade = e.alpha;
        if (fade <= 0.01) return;
        const dockP = clamp(applyEase('outExpo', clamp(p / 0.54, 0, 1)), 0, 1);
        const plates = e.isCompact ? 4 : 6;
        const pw = (e.isCompact ? 19 : 28) * e.scale;
        const ph = (e.isCompact ? 11 : 16) * e.scale;
        const eyeCol = (e.recipe && e.recipe.accent) || '#22f59e';

        ctx.save();
        if (p < 0.62) {
          const rr = e.baseR * (1.28 - dockP * 0.58);
          ctx.globalAlpha = fade * Math.max(0, 0.58 - p * 0.68);
          ctx.strokeStyle = '#0f172a'; ctx.lineWidth = Math.max(2.4, 3.2 * e.scale);
          ctx.beginPath(); ctx.arc(e.cx, e.cy, rr, 0, Math.PI * 2); ctx.stroke();
          ctx.strokeStyle = e.col; ctx.lineWidth = Math.max(1.1, 1.5 * e.scale); ctx.stroke();
        }
        ctx.globalAlpha = fade;
        for (let i = 0; i < plates; i++) {
          const ang = (i / plates) * Math.PI * 2 + Math.PI * 0.25 + e.radAngle;
          const dist = e.baseR * (e.isCompact ? 1.62 : 1.85) * (1 - dockP * 0.78);
          const px = e.cx + Math.cos(ang) * dist;
          const py = e.cy + Math.sin(ang) * dist * 0.82;
          const rot = ang + (1 - dockP) * 0.52;
          const cosR = Math.cos(rot), sinR = Math.sin(rot);
          const hw = pw * 0.5, hh = ph * 0.5, bev = pw * 0.18;
          const pts = [[-hw + bev, -hh], [hw - bev, -hh], [hw, -hh + bev * 0.6], [hw, hh - bev * 0.6], [hw - bev, hh], [-hw + bev, hh], [-hw, hh - bev * 0.6], [-hw, -hh + bev * 0.6]];
          ctx.beginPath();
          for (let k = 0; k < pts.length; k++) {
            const rx = px + pts[k][0] * cosR - pts[k][1] * sinR;
            const ry = py + pts[k][0] * sinR + pts[k][1] * cosR;
            if (k === 0) ctx.moveTo(rx, ry); else ctx.lineTo(rx, ry);
          }
          ctx.closePath();
          ctx.fillStyle = e.altCol; ctx.fill();
          ctx.strokeStyle = '#0f172a'; ctx.lineWidth = Math.max(1.6, 2.2 * e.scale); ctx.stroke();

          ctx.strokeStyle = e.col; ctx.lineWidth = Math.max(1.6, 2.2 * e.scale);
          ctx.beginPath();
          ctx.moveTo(px - hw * 0.48 * cosR, py - hw * 0.48 * sinR);
          ctx.lineTo(px + hw * 0.48 * cosR, py + hw * 0.48 * sinR);
          ctx.stroke();
          ctx.strokeStyle = 'rgba(255,255,255,0.74)'; ctx.lineWidth = Math.max(0.8, 1.0 * e.scale);
          ctx.beginPath();
          ctx.moveTo(px - hw * 0.4 * cosR + hh * 0.35 * sinR, py - hw * 0.4 * sinR - hh * 0.35 * cosR);
          ctx.lineTo(px + hw * 0.4 * cosR + hh * 0.35 * sinR, py + hw * 0.4 * sinR - hh * 0.35 * cosR);
          ctx.stroke();

          if (p >= 0.38 && p <= 0.76) {
            const mx = (e.cx + px) * 0.5 + (e.rnd() - 0.5) * 12 * e.scale;
            const my = (e.cy + py) * 0.5 + (e.rnd() - 0.5) * 12 * e.scale;
            ctx.strokeStyle = '#ffffff'; ctx.lineWidth = Math.max(1.1, 1.6 * e.scale);
            ctx.beginPath(); ctx.moveTo(e.cx, e.cy); ctx.lineTo(mx, my); ctx.lineTo(px, py); ctx.stroke();
          }
        }

        // 锁死瞬间高达双眼绿光十字闪（0.52 ~ 0.96）
        if (p >= 0.52) {
          const ep2 = clamp((p - 0.52) / 0.44, 0, 1);
          const fl = Math.sin(ep2 * Math.PI);
          const eyeY = e.cy - e.baseR * 0.20;
          const eyeGap = (e.isCompact ? 9 : 13) * e.scale;
          const eyeW = (e.isCompact ? 8 : 11) * e.scale;
          const eyeH = (e.isCompact ? 3.0 : 4.2) * e.scale;
          const streakL = e.baseR * (e.isCompact ? 1.15 : 1.55) * fl;

          ctx.globalCompositeOperation = 'lighter';
          emitGlow(ctx, e, e.cx, eyeY, e.baseR * 1.12, eyeCol, fade * fl * 0.88);
          // 锐角双目光学目镜
          for (let side = -1; side <= 1; side += 2) {
            const ex = e.cx + side * eyeGap;
            ctx.globalAlpha = fade * (0.55 + 0.45 * fl);
            ctx.fillStyle = eyeCol;
            ctx.beginPath();
            ctx.moveTo(ex - side * eyeW * 0.55, eyeY + eyeH * 0.45);
            ctx.lineTo(ex + side * eyeW * 0.65, eyeY - eyeH * 0.65);
            ctx.lineTo(ex + side * eyeW * 0.35, eyeY + eyeH * 0.65);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(ex - 1.4 * e.scale, eyeY - 1.2 * e.scale, 2.8 * e.scale, 2.4 * e.scale);
          }
          // 标志性十字耀斑（水平拉丝+垂直锋芒）
          ctx.globalAlpha = fade * fl;
          ctx.strokeStyle = eyeCol; ctx.lineWidth = Math.max(2.0, 3.0 * e.scale);
          ctx.beginPath();
          ctx.moveTo(e.cx - streakL, eyeY); ctx.lineTo(e.cx + streakL, eyeY);
          ctx.moveTo(e.cx, eyeY - streakL * 0.42); ctx.lineTo(e.cx, eyeY + streakL * 0.42);
          ctx.stroke();
          ctx.strokeStyle = '#ffffff'; ctx.lineWidth = Math.max(1.0, 1.5 * e.scale);
          ctx.stroke();
          drawStar4(ctx, e.cx + eyeGap * 0.5, eyeY, e.baseR * 0.58 * fl, e.baseR * 0.09 * fl, 0);
          ctx.fillStyle = '#ffffff'; ctx.fill();
        }
        ctx.restore();
      },
    },
    {
      id: 'sci_fi_hud_reticle',
      label: '战术HUD准星',
      cat: '机甲科技',
      tip: '四角HUD框、同心光学准星、光束加速同心环、双目锁定十字闪与警戒条',
      draw: function (ctx) {
        const e = resolveEnv(arguments);
        const p = e.rawLt;
        const fade = e.alpha;
        if (fade <= 0.01) return;
        const lockP = clamp(applyEase('outExpo', clamp(p / 0.42, 0, 1)), 0, 1);
        const W = e.ep.w || 480, H = e.ep.h || 240;
        const pad = e.isCompact ? 8 : 14;
        const arm = (e.isCompact ? 15 : 26) * e.scale;
        const rOuter = e.baseR * (e.isCompact ? 0.88 : 1.0) * (1.42 - lockP * 0.36);

        ctx.save();
        ctx.globalAlpha = fade * (e.isLight ? 0.94 : 0.88);
        ctx.strokeStyle = '#0f172a'; ctx.lineWidth = Math.max(3.0, 4.2 * e.scale);
        ctx.beginPath();
        ctx.moveTo(pad, pad + arm); ctx.lineTo(pad, pad); ctx.lineTo(pad + arm, pad);
        ctx.moveTo(W - pad - arm, pad); ctx.lineTo(W - pad, pad); ctx.lineTo(W - pad, pad + arm);
        ctx.moveTo(pad, H - pad - arm); ctx.lineTo(pad, H - pad); ctx.lineTo(pad + arm, H - pad);
        ctx.moveTo(W - pad - arm, H - pad); ctx.lineTo(W - pad, H - pad); ctx.lineTo(W - pad, H - pad - arm);
        ctx.stroke();
        ctx.strokeStyle = e.col; ctx.lineWidth = Math.max(1.6, 2.2 * e.scale); ctx.stroke();

        // 光束加速同心环（3 道脉冲外扩加速环，手机 2 道）
        const accRings = e.isCompact ? 2 : 3;
        for (let ai = 0; ai < accRings; ai++) {
          const rp = (p * 1.65 + ai / accRings) % 1;
          const ar = rOuter * (0.36 + rp * 1.28);
          ctx.globalAlpha = fade * (1 - rp) * 0.56;
          ctx.strokeStyle = ai % 2 === 0 ? e.col : e.altCol;
          ctx.lineWidth = Math.max(1.0, (1.8 - rp * 0.8) * e.scale);
          ctx.beginPath(); ctx.ellipse(e.cx, e.cy, ar, ar * 0.78, e.radAngle, 0, Math.PI * 2); ctx.stroke();
        }

        const rot = p * 1.5 + e.radAngle;
        ctx.globalAlpha = fade * 0.92;
        ctx.strokeStyle = '#0f172a'; ctx.lineWidth = Math.max(2.6, 3.6 * e.scale);
        ctx.beginPath();
        ctx.arc(e.cx, e.cy, rOuter, rot - 0.9, rot + 0.9);
        ctx.moveTo(e.cx + Math.cos(rot + Math.PI - 0.9) * rOuter, e.cy + Math.sin(rot + Math.PI - 0.9) * rOuter);
        ctx.arc(e.cx, e.cy, rOuter, rot + Math.PI - 0.9, rot + Math.PI + 0.9);
        ctx.stroke();
        ctx.strokeStyle = e.col; ctx.lineWidth = Math.max(1.4, 2.0 * e.scale); ctx.stroke();

        const ticks = e.isCompact ? 8 : 12;
        ctx.strokeStyle = e.altCol; ctx.lineWidth = Math.max(1.0, 1.4 * e.scale);
        ctx.beginPath();
        for (let ti = 0; ti < ticks; ti++) {
          const ta = (ti / ticks) * Math.PI * 2 - rot * 0.6;
          const r1 = rOuter * 0.72, r2 = rOuter * (ti % 3 === 0 ? 0.92 : 0.82);
          ctx.moveTo(e.cx + Math.cos(ta) * r1, e.cy + Math.sin(ta) * r1);
          ctx.lineTo(e.cx + Math.cos(ta) * r2, e.cy + Math.sin(ta) * r2);
        }
        ctx.stroke();

        // 锁定瞬间十字光学闪光（0.38 ~ 0.92）
        if (p >= 0.38) {
          const lp = Math.sin(clamp((p - 0.38) / 0.54, 0, 1) * Math.PI);
          const d = rOuter * 0.26 * (0.8 + 0.35 * lp);
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = fade * (0.58 + 0.42 * lp);
          ctx.strokeStyle = '#ffffff'; ctx.lineWidth = Math.max(1.2, 1.6 * e.scale);
          ctx.beginPath();
          ctx.moveTo(e.cx, e.cy - d); ctx.lineTo(e.cx + d, e.cy);
          ctx.lineTo(e.cx, e.cy + d); ctx.lineTo(e.cx - d, e.cy);
          ctx.closePath(); ctx.stroke();
          // 水平瞬闪拉丝
          const gl = rOuter * (e.isCompact ? 0.95 : 1.25) * lp;
          ctx.strokeStyle = e.col; ctx.lineWidth = Math.max(1.4, 2.0 * e.scale);
          ctx.beginPath(); ctx.moveTo(e.cx - gl, e.cy); ctx.lineTo(e.cx + gl, e.cy); ctx.stroke();
          ctx.globalCompositeOperation = 'source-over';
        }

        const pulse = 0.55 + 0.45 * Math.sin(p * 24);
        const barW = e.isCompact ? W * 0.40 : W * 0.54;
        const bx = (W - barW) * 0.5, by = H - pad - 5;
        ctx.globalAlpha = fade * 0.78 * pulse;
        ctx.lineCap = 'round';
        ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.moveTo(bx - 2, by); ctx.lineTo(bx + barW + 2, by); ctx.stroke();
        ctx.strokeStyle = e.col; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + barW * lockP, by); ctx.stroke();
        ctx.restore();
      },
    },
    {
      id: 'reactor_core_overdrive',
      label: '双环反应炉爆发',
      cat: '机甲科技',
      tip: '双色切换反应炉、GN粒子流幕、光束加速同心环、色切爆闪与六角锥核过载',
      draw: function (ctx) {
        const e = resolveEnv(arguments);
        const p = e.rawLt;
        const fade = e.alpha;
        if (fade <= 0.01) return;
        const activeCol = p < 0.44 ? ((e.recipe && e.recipe.accent) || e.altCol) : e.col;
        const subCol = p < 0.44 ? e.col : e.altCol;
        const kCmp = e.isCompact ? 0.86 : 1.0;
        const coreR = e.baseR * kCmp * (0.46 + 0.54 * applyEase('outBack', clamp(p / 0.50, 0, 1)));

        ctx.save();
        // 1) GN 粒子流幕（斜向轻纱光帘，手机 5 道 / 桌面 9 道）
        const curtainN = e.isCompact ? 5 : 9;
        ctx.globalCompositeOperation = 'lighter';
        for (let ci = 0; ci < curtainN; ci++) {
          const frac = (ci / Math.max(1, curtainN - 1)) - 0.5;
          const cx0 = e.cx + frac * e.baseR * 2.3 * kCmp;
          const sway = Math.sin(p * 10 + ci * 1.1) * 10 * e.scale;
          const rise = (p * 1.3 + ci * 0.14) % 1;
          const yBot = e.cy + e.baseR * 0.95 * kCmp - rise * 18;
          const yTop = e.cy - e.baseR * (1.25 + 0.45 * rise) * kCmp;
          ctx.globalAlpha = fade * (0.18 + 0.24 * Math.sin(rise * Math.PI));
          ctx.strokeStyle = ci % 3 === 0 ? '#ffffff' : activeCol;
          ctx.lineWidth = Math.max(1.2, (ci % 2 === 0 ? 2.4 : 1.5) * e.scale);
          ctx.beginPath();
          ctx.moveTo(cx0, yBot);
          ctx.quadraticCurveTo(cx0 + sway, (yBot + yTop) * 0.5, cx0 - sway * 0.5, yTop);
          ctx.stroke();
        }
        ctx.globalCompositeOperation = 'source-over';

        // 2) 光束加速同心环（过载后段脉冲外扩 3 道椭圆加速环）
        if (p >= 0.34) {
          const ap = clamp((p - 0.34) / 0.66, 0, 1);
          const ringN = e.isCompact ? 2 : 3;
          ctx.globalCompositeOperation = 'lighter';
          for (let ri = 0; ri < ringN; ri++) {
            const rp = clamp(ap * 1.35 - ri * 0.22, 0, 1);
            if (rp <= 0) continue;
            const rx = coreR * (0.85 + rp * 1.75);
            const ry = rx * 0.44;
            ctx.globalAlpha = fade * (1 - rp) * 0.78;
            ctx.strokeStyle = ri === 0 ? '#ffffff' : activeCol;
            ctx.lineWidth = Math.max(1.2, (2.4 - rp * 1.1) * e.scale);
            ctx.beginPath(); ctx.ellipse(e.cx, e.cy, rx, ry, e.radAngle - 0.18, 0, Math.PI * 2); ctx.stroke();
          }
          ctx.globalCompositeOperation = 'source-over';
        }

        // 3) 反向旋转双刻环（带深墨外衬）
        const r1 = coreR * 1.18, r2 = coreR * 0.82;
        const a1 = p * Math.PI * 3.4, a2 = -p * Math.PI * 4.6;
        ctx.globalAlpha = fade * 0.92;
        ctx.strokeStyle = '#0f172a'; ctx.lineWidth = Math.max(3.2, 4.4 * e.scale);
        ctx.beginPath(); ctx.arc(e.cx, e.cy, r1, a1, a1 + Math.PI * 1.45); ctx.stroke();
        ctx.strokeStyle = activeCol; ctx.lineWidth = Math.max(1.8, 2.6 * e.scale); ctx.stroke();

        ctx.strokeStyle = '#0f172a'; ctx.lineWidth = Math.max(2.4, 3.2 * e.scale);
        ctx.beginPath(); ctx.arc(e.cx, e.cy, r2, a2, a2 + Math.PI * 1.35); ctx.stroke();
        ctx.strokeStyle = subCol; ctx.lineWidth = Math.max(1.4, 2.0 * e.scale); ctx.stroke();

        // 4) 六角太阳炉锥核
        ctx.beginPath();
        for (let hi = 0; hi < 6; hi++) {
          const ha = (hi / 6) * Math.PI * 2 + a1 * 0.4;
          const hx = e.cx + Math.cos(ha) * coreR * 0.56;
          const hy = e.cy + Math.sin(ha) * coreR * 0.56;
          if (hi === 0) ctx.moveTo(hx, hy); else ctx.lineTo(hx, hy);
        }
        ctx.closePath();
        ctx.fillStyle = hexToRgba(activeCol, fade * 0.74); ctx.fill();
        ctx.strokeStyle = '#0f172a'; ctx.lineWidth = Math.max(1.6, 2.2 * e.scale); ctx.stroke();

        ctx.globalCompositeOperation = 'lighter';
        emitGlow(ctx, e, e.cx, e.cy, coreR * 1.52, activeCol, fade * 0.92);
        if (p >= 0.40 && p <= 0.58) {
          const snap = Math.sin(((p - 0.40) / 0.18) * Math.PI);
          drawStar4(ctx, e.cx, e.cy, coreR * 1.78 * snap, coreR * 0.16 * snap, a1 * 0.25);
          ctx.globalAlpha = fade * snap; ctx.fillStyle = '#ffffff'; ctx.fill();
        }
        ctx.globalAlpha = fade; ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(e.cx, e.cy, coreR * 0.24, 0, Math.PI * 2); ctx.fill();

        const pCnt = e.isCompact ? 10 : 20;
        for (let pi = 0; pi < pCnt; pi++) {
          const pa = (pi / pCnt) * Math.PI * 2 + p * 2.5;
          const pd = p < 0.44
            ? e.baseR * (1.76 - (p / 0.44) * 1.46)
            : e.baseR * (0.30 + ((p - 0.44) / 0.56) * (1.42 + e.rnd() * 0.50));
          const px = e.cx + Math.cos(pa) * pd * kCmp;
          const py = e.cy + Math.sin(pa) * pd * 0.76 * kCmp;
          const ps = (e.isCompact ? 2.4 : 3.5) * e.scale;
          ctx.fillStyle = pi % 3 === 0 ? '#ffffff' : activeCol;
          ctx.fillRect(px - ps * 0.5, py - ps * 0.5, ps, ps);
        }
        ctx.restore();
      },
    },
    {
      id: 'energy_wings_spread',
      label: '对称粒子光翼',
      cat: '机甲科技',
      tip: '双层对称粒子光翼、白炽翼骨光脉、翼尖拉丝尾流与GN光尘流幕',
      draw: function (ctx) {
        const e = resolveEnv(arguments);
        const p = e.rawLt;
        const fade = e.alpha;
        if (fade <= 0.01) return;
        const openP = applyEase('outExpo', clamp(p / 0.40, 0, 1));
        const kCmp = e.isCompact ? 0.84 : 1.0;
        const span = e.baseR * (1.14 + openP * 1.76) * kCmp;
        const hLift = e.baseR * (0.45 + openP * 0.86) * kCmp;

        ctx.save();
        ctx.lineCap = 'round';
        for (let pass = 0; pass < 2; pass++) {
          if (pass === 1) ctx.globalCompositeOperation = 'lighter';
          for (let side = -1; side <= 1; side += 2) {
            const tipX = e.cx + side * span;
            const tipY = e.cy - hLift * 0.25;
            ctx.beginPath();
            ctx.moveTo(e.cx, e.cy);
            ctx.quadraticCurveTo(e.cx + side * span * 0.52, e.cy - hLift * 1.15, tipX, tipY);
            ctx.quadraticCurveTo(e.cx + side * span * 0.56, e.cy + hLift * 0.24, e.cx, e.cy + 6 * e.scale);
            ctx.closePath();
            if (pass === 0) {
              ctx.globalAlpha = fade * (e.isLight ? 0.62 : 0.50);
              ctx.strokeStyle = '#0f172a'; ctx.lineWidth = Math.max(3.2, 4.6 * e.scale); ctx.stroke();
            } else {
              ctx.globalAlpha = fade * 0.78; ctx.fillStyle = e.col; ctx.fill();
              ctx.strokeStyle = e.altCol; ctx.lineWidth = Math.max(1.4, 2.0 * e.scale); ctx.stroke();

              ctx.beginPath();
              ctx.moveTo(e.cx, e.cy + 2);
              ctx.quadraticCurveTo(e.cx + side * span * 0.42, e.cy - hLift * 0.55, e.cx + side * span * 0.78, e.cy + hLift * 0.12);
              ctx.quadraticCurveTo(e.cx + side * span * 0.36, e.cy + hLift * 0.42, e.cx, e.cy + 8 * e.scale);
              ctx.closePath();
              ctx.globalAlpha = fade * 0.64; ctx.fillStyle = e.altCol; ctx.fill();

              // 白炽翼骨主脉
              ctx.beginPath();
              ctx.moveTo(e.cx, e.cy);
              ctx.quadraticCurveTo(e.cx + side * span * 0.48, e.cy - hLift * 0.65, e.cx + side * span * 0.88, e.cy - hLift * 0.16);
              ctx.globalAlpha = fade * 0.88; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = Math.max(1.0, 1.5 * e.scale); ctx.stroke();

              // 翼尖拉丝尾流（每侧 2~3 条流光丝带随推进向后上方拉丝飘曳）
              const ribbons = e.isCompact ? 2 : 3;
              for (let ri = 0; ri < ribbons; ri++) {
                const startX = e.cx + side * span * (0.76 + ri * 0.11);
                const startY = e.cy - hLift * (0.14 + ri * 0.08);
                const trailLen = span * (0.42 + p * 0.48) * (1 - ri * 0.14);
                const wave = Math.sin(p * 14 + ri * 2.1 + side) * 10 * e.scale;
                const endX = startX + side * trailLen * 0.68;
                const endY = startY - trailLen * (0.28 + ri * 0.12) + wave;
                ctx.globalAlpha = fade * (0.72 - ri * 0.16) * (0.55 + 0.45 * openP);
                ctx.strokeStyle = ri === 0 ? e.col : e.altCol;
                ctx.lineWidth = Math.max(1.2, (2.8 - ri * 0.6) * e.scale);
                ctx.beginPath();
                ctx.moveTo(startX, startY);
                ctx.quadraticCurveTo((startX + endX) * 0.5, startY + wave * 0.8, endX, endY);
                ctx.stroke();
                if (ri === 0) {
                  ctx.globalAlpha = fade * 0.86;
                  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = Math.max(0.8, 1.1 * e.scale);
                  ctx.stroke();
                }
              }
              emitGlow(ctx, e, tipX, tipY, (e.isCompact ? 11 : 16) * e.scale, e.col, fade * 0.65);
            }
          }
        }

        // GN 粒子光翼晶尘流幕（手机 <= 10 / 桌面 <= 20）
        const dust = e.isCompact ? 10 : 20;
        ctx.globalCompositeOperation = 'lighter';
        for (let di = 0; di < dust; di++) {
          const side = di % 2 === 0 ? 1 : -1;
          const frac = (di / dust) * 0.96 + 0.06;
          const dx = e.cx + side * span * frac * (0.74 + 0.34 * p);
          const dy = e.cy - hLift * 0.52 * Math.sin(frac * Math.PI) + (e.rnd() - 0.5) * 18 - p * 16;
          const ds = (e.isCompact ? 2.4 : 3.6) * e.scale;
          ctx.globalAlpha = fade * (0.45 + 0.55 * (1 - p));
          ctx.fillStyle = di % 3 === 0 ? '#ffffff' : e.col;
          ctx.fillRect(dx - ds * 0.5, dy - ds * 0.5, ds, ds);
        }
        ctx.restore();
      },
    },
    {
      id: 'overheat_steam_vent',
      label: '装甲泄压蒸汽',
      cat: '机甲科技',
      tip: '过热停机频闪熄火与两侧对称灰白散热蒸汽喷涌',
      draw: function (ctx) {
        const e = resolveEnv(arguments);
        const p = e.rawLt;
        const fade = e.alpha;
        if (fade <= 0.01) return;
        const puffs = e.isCompact ? 9 : 18;
        const rimCol = e.isLight ? 'rgba(15,23,42,0.34)' : 'rgba(15,23,42,0.22)';

        ctx.save();
        if (p < 0.35 && (Math.floor(p * 36) % 2 === 0)) {
          ctx.globalAlpha = fade * 0.58 * (1 - p / 0.35);
          ctx.strokeStyle = '#0f172a'; ctx.lineWidth = Math.max(3.0, 4.0 * e.scale);
          ctx.beginPath();
          ctx.moveTo(e.cx - e.baseR * 1.15, e.cy - 8); ctx.lineTo(e.cx, e.cy); ctx.lineTo(e.cx + e.baseR * 1.15, e.cy - 8);
          ctx.stroke();
          ctx.strokeStyle = e.col; ctx.lineWidth = Math.max(1.6, 2.4 * e.scale); ctx.stroke();
        }
        for (let si = 0; si < puffs; si++) {
          const dir = si % 2 === 0 ? -1 : 1;
          const sp = clamp(p * 1.25 - e.rnd() * 0.28, 0, 1);
          const sx = e.cx + dir * (e.baseR * 0.26 + sp * e.baseR * (e.isCompact ? 0.85 : 1.0) * (0.92 + e.rnd() * 0.52));
          const sy = e.cy + (e.rnd() - 0.5) * 15 - sp * e.baseR * 0.78;
          const sr = (e.isCompact ? 5.0 : 7.2) * e.scale * (0.48 + sp * 1.22);
          ctx.globalAlpha = fade * 0.62 * (1 - sp);
          ctx.fillStyle = si % 3 === 0 ? '#f8fafc' : '#cbd5e1';
          ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = rimCol; ctx.lineWidth = 1.1; ctx.stroke();
        }
        ctx.restore();
      },
    },
    {
      id: 'ribbon_spiral_henshin',
      label: '星光螺旋丝带',
      cat: '变身束缚',
      tip: '双螺旋丝带升腾缠绕、脚底星光圆环与四角星芒脉冲',
      draw: function (ctx) {
        const e = resolveEnv(arguments);
        const p = e.rawLt;
        const fade = e.alpha;
        if (fade <= 0.01) return;
        const kCmp = e.isCompact ? 0.86 : 1.0;
        const strands = e.isCompact ? 2 : 3;
        const steps = e.isCompact ? 14 : 22;
        const spanH = e.baseR * 2.05 * kCmp;
        const maxR = e.baseR * (0.72 + 0.42 * applyEase('outExpo', clamp(p / 0.50, 0, 1))) * kCmp;

        ctx.save();
        // 脚底星光圆环（深墨衬底 + 亮色椭圆环）
        const ringY = e.cy + spanH * 0.42;
        ctx.globalAlpha = fade * (e.isLight ? 0.56 : 0.44);
        ctx.strokeStyle = '#0f172a'; ctx.lineWidth = Math.max(3.2, 4.2 * e.scale);
        ctx.beginPath(); ctx.ellipse(e.cx, ringY, maxR * 0.96, maxR * 0.30, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = fade * 0.84;
        ctx.strokeStyle = e.altCol; ctx.lineWidth = Math.max(1.5, 2.2 * e.scale);
        ctx.stroke();

        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        for (let s = 0; s < strands; s++) {
          const phase = (s / strands) * Math.PI * 2 + p * Math.PI * 3.8 + e.radAngle;
          const col = s % 2 === 0 ? e.col : e.altCol;
          let tipX = e.cx, tipY = e.cy;
          for (let pass = 0; pass < 3; pass++) {
            ctx.beginPath();
            for (let i = 0; i <= steps; i++) {
              const u = i / steps;
              const vis = clamp(p * 1.48 - u * 0.44, 0, 1);
              const ang = phase + u * Math.PI * 3.5;
              const rad = maxR * (0.34 + 0.66 * Math.sin(u * Math.PI)) * (0.66 + 0.34 * vis);
              const rx = e.cx + Math.cos(ang) * rad;
              const ry = e.cy + (0.50 - u) * spanH + Math.sin(ang) * rad * 0.28;
              if (i === 0) ctx.moveTo(rx, ry); else ctx.lineTo(rx, ry);
              if (i === steps) { tipX = rx; tipY = ry; }
            }
            if (pass === 0) {
              ctx.globalCompositeOperation = 'source-over';
              ctx.globalAlpha = fade * (e.isLight ? 0.56 : 0.45);
              ctx.strokeStyle = '#0f172a'; ctx.lineWidth = Math.max(4.0, 6.0 * e.scale);
            } else if (pass === 1) {
              ctx.globalCompositeOperation = 'lighter';
              ctx.globalAlpha = fade * 0.86;
              ctx.strokeStyle = col; ctx.lineWidth = Math.max(2.4, 3.8 * e.scale);
            } else {
              ctx.globalCompositeOperation = 'lighter';
              ctx.globalAlpha = fade * 0.94;
              ctx.strokeStyle = '#ffffff'; ctx.lineWidth = Math.max(0.9, 1.35 * e.scale);
            }
            ctx.stroke();
          }
          emitGlow(ctx, e, tipX, tipY, (e.isCompact ? 9 : 13) * e.scale, col, fade * 0.72);
        }

        const stars = e.isCompact ? 6 : 12;
        ctx.globalCompositeOperation = 'lighter';
        for (let k = 0; k < stars; k++) {
          const sa = (k / stars) * Math.PI * 2 - p * 3.0;
          const sr = maxR * (0.82 + 0.34 * Math.sin(p * Math.PI + k));
          const sx = e.cx + Math.cos(sa) * sr;
          const sy = e.cy + Math.sin(sa) * sr * 0.54 - (p - 0.5) * 18;
          const sz = (e.isCompact ? 4.2 : 6.2) * e.scale * (0.55 + 0.45 * Math.sin(p * 14 + k));
          drawStar4(ctx, sx, sy, sz, sz * 0.28, sa);
          ctx.globalAlpha = fade * 0.90;
          ctx.fillStyle = k % 2 === 0 ? '#ffffff' : e.altCol;
          ctx.fill();
        }
        ctx.restore();
      },
    },
    {
      id: 'tactical_quad_panel',
      label: '四向战术面板',
      cat: '机甲科技',
      tip: '四象限战术选择格展开，第3项高亮锁定角标与浮游脉冲指令线',
      draw: function (ctx) {
        const e = resolveEnv(arguments);
        const p = e.rawLt;
        const fade = e.alpha;
        if (fade <= 0.01) return;
        const openP = applyEase('outBack', clamp(p / 0.34, 0, 1));
        const halfW = (e.isCompact ? 32 : 48) * e.scale * openP;
        const halfH = (e.isCompact ? 19 : 28) * e.scale * openP;
        const gap = (e.isCompact ? 4.5 : 7) * e.scale;
        const pulse = 0.58 + 0.42 * Math.sin(p * 30);

        ctx.save();
        for (let qi = 0; qi < _TACTICAL_QUADS.length; qi++) {
          const q = _TACTICAL_QUADS[qi];
          const qx = e.cx + (q.dx < 0 ? -(halfW + gap) : gap);
          const qy = e.cy + (q.dy < 0 ? -(halfH + gap) : gap);
          const isHot = q.hot && p >= 0.20;

          ctx.globalAlpha = fade * (isHot ? 0.94 : (e.isLight ? 0.62 : 0.50));
          ctx.fillStyle = isHot ? hexToRgba(e.altCol, 0.40) : 'rgba(15,23,42,0.62)';
          ctx.fillRect(qx, qy, halfW, halfH);
          ctx.strokeStyle = '#0f172a'; ctx.lineWidth = Math.max(2.4, 3.2 * e.scale);
          ctx.strokeRect(qx, qy, halfW, halfH);
          ctx.strokeStyle = isHot ? e.altCol : e.col;
          ctx.lineWidth = Math.max(1.2, (isHot ? 2.3 : 1.4) * e.scale);
          ctx.strokeRect(qx, qy, halfW, halfH);

          const bars = e.isCompact ? 2 : 3;
          ctx.strokeStyle = isHot ? '#ffffff' : hexToRgba(e.col, 0.76);
          ctx.lineWidth = 2.2 * e.scale;
          ctx.beginPath();
          for (let bi = 0; bi < bars; bi++) {
            const bw = halfW * (isHot ? (0.74 - bi * 0.14) : (0.50 - bi * 0.12));
            const byBar = qy + (5.1 + bi * 5.2) * e.scale;
            ctx.moveTo(qx + 4 * e.scale, byBar); ctx.lineTo(qx + 4 * e.scale + Math.max(4, bw), byBar);
          }
          ctx.stroke();

          if (isHot) {
            const hcx = qx + halfW * 0.5, hcy = qy + halfH * 0.5;
            const br = (e.isCompact ? 5 : 7) * e.scale;
            ctx.globalCompositeOperation = 'lighter';
            emitGlow(ctx, e, hcx, hcy, halfW * 0.9, e.altCol, fade * pulse * 0.88);
            // 第3项外部锁定角标
            ctx.globalAlpha = fade * 0.95;
            ctx.strokeStyle = '#ffffff'; ctx.lineWidth = Math.max(1.4, 2.0 * e.scale);
            ctx.beginPath();
            ctx.moveTo(qx - 3, qy + br); ctx.lineTo(qx - 3, qy - 3); ctx.lineTo(qx + br, qy - 3);
            ctx.moveTo(qx + halfW + 3, qy + halfH - br); ctx.lineTo(qx + halfW + 3, qy + halfH + 3); ctx.lineTo(qx + halfW - br, qy + halfH + 3);
            ctx.stroke();

            if (p >= 0.32) {
              const lp = clamp((p - 0.32) / 0.44, 0, 1);
              const tx = e.ep && e.ep.tR ? e.ep.tR.cx : e.cx + e.baseR * 2;
              const ty = e.ep && e.ep.tR ? e.ep.tR.cy : e.cy;
              const ex = hcx + (tx - hcx) * lp, ey = hcy + (ty - hcy) * lp;
              ctx.globalAlpha = fade * 0.90;
              ctx.strokeStyle = e.altCol; ctx.lineWidth = Math.max(1.8, 2.6 * e.scale);
              ctx.beginPath(); ctx.moveTo(hcx, hcy); ctx.lineTo(ex, ey); ctx.stroke();
              ctx.strokeStyle = '#ffffff'; ctx.lineWidth = Math.max(0.9, 1.2 * e.scale);
              ctx.stroke();
              drawStar4(ctx, ex, ey, (e.isCompact ? 6 : 8) * e.scale, 2.2 * e.scale, p * 9);
              ctx.fillStyle = '#ffffff'; ctx.fill();
            }
            ctx.globalCompositeOperation = 'source-over';
          }
        }
        ctx.restore();
      },
    },
    {
      id: 'storybook_pages',
      label: '绘本翻页纸片',
      cat: '奇幻绘本',
      tip: '透视翻飞的折角残页纸片、装订墨线与金箔微星漩涡',
      draw: function (ctx) {
        const e = resolveEnv(arguments);
        const p = e.rawLt;
        const fade = e.alpha;
        if (fade <= 0.01) return;
        const pages = clamp(e.isCompact ? Math.round(e.cnt * 0.56) : e.cnt, 6, 18);
        const fR = (e.ep && e.ep.fR) || { cx: e.cx - 80, cy: e.cy };
        const tR = (e.ep && e.ep.tR) || { cx: e.cx, cy: e.cy };
        const fromTo = e.layer && e.layer.anchor === 'from_to';

        ctx.save();
        for (let i = 0; i < pages; i++) {
          const lp = clamp((p - (i / pages) * 0.30) / 0.70, 0, 1);
          if (lp <= 0) continue;
          const swirl = (i / pages) * Math.PI * 2 + lp * Math.PI * 2.8 + e.radAngle;
          let px, py;
          if (fromTo) {
            const easeP = applyEase('outExpo', lp);
            const spread = Math.sin(lp * Math.PI) * e.baseR * (e.isCompact ? 0.80 : 0.95);
            px = fR.cx + (tR.cx - fR.cx) * easeP + Math.cos(swirl) * spread * 0.45;
            py = fR.cy + (tR.cy - fR.cy) * easeP + Math.sin(swirl) * spread * 0.65;
          } else {
            const rad = e.baseR * (e.isCompact ? 0.86 : 1.0) * (0.28 + 1.24 * lp) * (0.72 + 0.38 * e.rnd());
            px = e.cx + Math.cos(swirl) * rad;
            py = e.cy + Math.sin(swirl) * rad * 0.72 - lp * 14;
          }
          const flip = Math.cos(lp * Math.PI * 4.8 + i * 1.15);
          const pw = (e.isCompact ? 11 : 15) * e.scale * Math.max(0.24, Math.abs(flip));
          const ph = (e.isCompact ? 15 : 20) * e.scale;
          const rot = swirl * 0.4 + Math.sin(lp * 6 + i) * 0.5;
          const cosR = Math.cos(rot), sinR = Math.sin(rot);
          const hw = pw * 0.5, hh = ph * 0.5, fold = pw * 0.26;
          const pts = [[-hw, -hh], [hw - fold, -hh], [hw, -hh + fold], [hw, hh], [-hw, hh]];

          ctx.globalAlpha = fade * (0.48 + 0.52 * Math.sin(lp * Math.PI));
          ctx.beginPath();
          for (let k = 0; k < pts.length; k++) {
            const rx = px + pts[k][0] * cosR - pts[k][1] * sinR;
            const ry = py + pts[k][0] * sinR + pts[k][1] * cosR;
            if (k === 0) ctx.moveTo(rx, ry); else ctx.lineTo(rx, ry);
          }
          ctx.closePath();
          ctx.fillStyle = flip >= 0 ? '#fffbeb' : e.altCol;
          ctx.fill();
          ctx.strokeStyle = '#0f172a'; ctx.lineWidth = Math.max(1.1, 1.5 * e.scale); ctx.stroke();

          // 书页装订竖折线 + 排版墨线
          ctx.strokeStyle = hexToRgba(e.col, 0.78); ctx.lineWidth = Math.max(0.85, 1.15 * e.scale);
          ctx.beginPath();
          ctx.moveTo(px - hw * 0.55 * cosR, py - hw * 0.55 * sinR);
          ctx.lineTo(px + hw * 0.55 * cosR, py + hw * 0.55 * sinR);
          ctx.moveTo(px - hw * 0.55 * cosR - hh * 0.35 * sinR, py - hw * 0.55 * sinR + hh * 0.35 * cosR);
          ctx.lineTo(px + hw * 0.35 * cosR - hh * 0.35 * sinR, py + hw * 0.35 * sinR + hh * 0.35 * cosR);
          ctx.stroke();

          // 每第4页翻面瞬闪金星
          if (i % 4 === 0 && Math.abs(flip) < 0.42) {
            ctx.globalCompositeOperation = 'lighter';
            drawStar4(ctx, px, py, (e.isCompact ? 4.5 : 6.2) * e.scale, 1.4 * e.scale, rot);
            ctx.fillStyle = '#ffffff'; ctx.fill();
            ctx.globalCompositeOperation = 'source-over';
          }
        }
        ctx.restore();
      },
    },
    {
      id: 'magic_card_array',
      label: '魔导卡牌阵列',
      cat: '魔导结界',
      tip: '环形悬浮魔导牌阵展开、翻转定格、内框菱形封印与中心星闪',
      draw: function (ctx) {
        const e = resolveEnv(arguments);
        const p = e.rawLt;
        const fade = e.alpha;
        if (fade <= 0.01) return;
        const cards = clamp(e.isCompact ? Math.min(6, e.cnt) : Math.min(10, e.cnt), 5, 10);
        const openP = applyEase('outBack', clamp(p / 0.40, 0, 1));
        const orbitR = e.baseR * (e.isCompact ? 0.86 : 1.0) * (0.48 + 0.78 * openP);
        const cw = (e.isCompact ? 12 : 16) * e.scale;
        const ch = (e.isCompact ? 20 : 27) * e.scale;

        ctx.save();
        // 联结牌阵双环（深墨衬底 + 亮色椭圆）
        ctx.globalAlpha = fade * (e.isLight ? 0.56 : 0.42);
        ctx.strokeStyle = '#0f172a'; ctx.lineWidth = Math.max(2.6, 3.4 * e.scale);
        ctx.beginPath(); ctx.ellipse(e.cx, e.cy, orbitR, orbitR * 0.62, e.radAngle, 0, Math.PI * 2); ctx.stroke();
        ctx.globalAlpha = fade * 0.78;
        ctx.strokeStyle = e.altCol; ctx.lineWidth = Math.max(1.2, 1.8 * e.scale); ctx.stroke();

        for (let i = 0; i < cards; i++) {
          const ang = (i / cards) * Math.PI * 2 + p * 1.45 + e.radAngle;
          const cx = e.cx + Math.cos(ang) * orbitR;
          const cy = e.cy + Math.sin(ang) * orbitR * 0.62;
          const flip = p > 0.50 ? Math.abs(Math.cos(((p - 0.50) / 0.50) * Math.PI)) : 1;
          const hw = cw * 0.5 * Math.max(0.26, flip);
          const hh = ch * 0.5;
          const rot = Math.sin(ang) * 0.25;
          const cosR = Math.cos(rot), sinR = Math.sin(rot);
          const pts = [[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh]];

          ctx.globalAlpha = fade * 0.94;
          ctx.beginPath();
          for (let k = 0; k < 4; k++) {
            const rx = cx + pts[k][0] * cosR - pts[k][1] * sinR;
            const ry = cy + pts[k][0] * sinR + pts[k][1] * cosR;
            if (k === 0) ctx.moveTo(rx, ry); else ctx.lineTo(rx, ry);
          }
          ctx.closePath();
          ctx.fillStyle = p > 0.56 ? e.altCol : e.col; ctx.fill();
          ctx.strokeStyle = '#0f172a'; ctx.lineWidth = Math.max(1.5, 2.1 * e.scale); ctx.stroke();

          // 卡牌中心菱形纹章 + 金边内线
          const d = Math.min(hw, hh) * 0.66;
          ctx.beginPath();
          ctx.moveTo(cx, cy - d); ctx.lineTo(cx + d * 0.72, cy);
          ctx.lineTo(cx, cy + d); ctx.lineTo(cx - d * 0.72, cy);
          ctx.closePath();
          ctx.fillStyle = '#ffffff'; ctx.fill();
        }

        // 翻转瞬间中心封印星闪（0.52 ~ 0.76）
        if (p >= 0.52 && p <= 0.78) {
          const sf = Math.sin(((p - 0.52) / 0.26) * Math.PI);
          ctx.globalCompositeOperation = 'lighter';
          emitGlow(ctx, e, e.cx, e.cy, orbitR * 0.78, e.altCol, fade * sf * 0.85);
          drawStar4(ctx, e.cx, e.cy, orbitR * 0.68 * sf, orbitR * 0.12 * sf, p * 2.5);
          ctx.globalAlpha = fade * sf; ctx.fillStyle = '#ffffff'; ctx.fill();
        }
        ctx.restore();
      },
    },
    {
      id: 'giant_scissor_cross',
      label: '巨剪十字裁切',
      cat: '斩击裁切',
      tip: '双巨剪刃高速咬合十字剪断、白炽刃脊反光、圣霭雾环与裂光',
      draw: function (ctx) {
        const e = resolveEnv(arguments);
        const p = e.rawLt;
        const fade = e.alpha;
        if (fade <= 0.01) return;
        const snipP = applyEase('inExpo', clamp(p / 0.52, 0, 1));
        const bladeLen = e.baseR * (e.isCompact ? 1.68 : 1.96);
        const bladeWid = (e.isCompact ? 9 : 13) * e.scale;
        const spread = (1 - snipP) * 0.74 + 0.04;

        ctx.save();
        for (let side = -1; side <= 1; side += 2) {
          const ang = e.radAngle + side * spread;
          const cosA = Math.cos(ang), sinA = Math.sin(ang);
          const pts = [
            [-bladeLen * 0.36, -bladeWid * 0.32],
            [bladeLen * 0.85, -bladeWid * 0.52],
            [bladeLen, 0],
            [bladeLen * 0.76, bladeWid * 0.42],
            [-bladeLen * 0.36, bladeWid * 0.32],
          ];
          ctx.globalAlpha = fade * 0.94;
          ctx.beginPath();
          for (let k = 0; k < pts.length; k++) {
            const rx = e.cx + pts[k][0] * cosA - pts[k][1] * sinA;
            const ry = e.cy + pts[k][0] * sinA + pts[k][1] * cosA;
            if (k === 0) ctx.moveTo(rx, ry); else ctx.lineTo(rx, ry);
          }
          ctx.closePath();
          ctx.fillStyle = side < 0 ? e.altCol : e.col; ctx.fill();
          ctx.strokeStyle = '#0f172a'; ctx.lineWidth = Math.max(1.8, 2.5 * e.scale); ctx.stroke();

          // 刃脊白炽高光
          ctx.strokeStyle = 'rgba(255,255,255,0.82)'; ctx.lineWidth = Math.max(1.0, 1.4 * e.scale);
          ctx.beginPath();
          ctx.moveTo(e.cx + cosA * bladeLen * 0.08, e.cy + sinA * bladeLen * 0.08);
          ctx.lineTo(e.cx + cosA * bladeLen * 0.92, e.cy + sinA * bladeLen * 0.92);
          ctx.stroke();

          // 剪柄圆环（带深墨外衬）
          const hx = e.cx - cosA * bladeLen * 0.44;
          const hy = e.cy - sinA * bladeLen * 0.44;
          ctx.beginPath(); ctx.arc(hx, hy, bladeWid * 0.72, 0, Math.PI * 2);
          ctx.strokeStyle = '#0f172a'; ctx.lineWidth = Math.max(3.2, 4.2 * e.scale); ctx.stroke();
          ctx.strokeStyle = e.col; ctx.lineWidth = Math.max(1.8, 2.6 * e.scale); ctx.stroke();
        }

        ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.arc(e.cx, e.cy, 4.2 * e.scale, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

        // 咬合瞬间圣霭雾环 + 十字裂光（0.44 ~ 1.0）
        if (p >= 0.44) {
          const sp = clamp((p - 0.44) / 0.56, 0, 1);
          const fl = Math.sin(sp * Math.PI);
          ctx.globalCompositeOperation = 'lighter';
          emitGlow(ctx, e, e.cx, e.cy, e.baseR * (0.92 + sp * 0.72), e.col, fade * fl * 0.92);
          ctx.globalAlpha = fade * (1 - sp) * 0.85;
          ctx.strokeStyle = e.altCol; ctx.lineWidth = Math.max(1.6, 2.4 * e.scale);
          ctx.beginPath(); ctx.arc(e.cx, e.cy, e.baseR * (0.35 + sp * 1.25), 0, Math.PI * 2); ctx.stroke();
          drawStar4(ctx, e.cx, e.cy, e.baseR * 1.52 * fl, e.baseR * 0.16 * fl, e.radAngle + Math.PI * 0.25);
          ctx.globalAlpha = fade * fl; ctx.fillStyle = '#ffffff'; ctx.fill();
        }
        ctx.restore();
      },
    },
    {
      id: 'cinder_match_pillar',
      label: '微光灰烬火柱',
      cat: '火焰余烬',
      tip: '前段微弱火柴火星点亮，中段收腰锥形瞬燃火柱，后段黑灰与余火升腾',
      draw: function (ctx) {
        const e = resolveEnv(arguments);
        const p = e.rawLt;
        const fade = e.alpha;
        if (fade <= 0.01) return;
        const kCmp = e.isCompact ? 0.86 : 1.0;

        ctx.save();
        // 1) 前段微光火柴火星点亮（0.0 ~ 0.34）
        if (p < 0.36) {
          const mp = clamp(p / 0.32, 0, 1);
          const sparkR = e.baseR * (0.14 + 0.28 * Math.sin(mp * Math.PI));
          ctx.globalCompositeOperation = 'lighter';
          emitGlow(ctx, e, e.cx, e.cy, sparkR * 2.5, e.altCol, fade * 0.88);
          drawStar4(ctx, e.cx, e.cy, sparkR * 1.6, sparkR * 0.34, p * 7);
          ctx.globalAlpha = fade; ctx.fillStyle = '#ffffff'; ctx.fill();
        }

        // 2) 中段锥形火柱瞬燃（0.24 ~ 0.94）
        if (p >= 0.24) {
          const fp = clamp((p - 0.24) / 0.70, 0, 1);
          const surge = applyEase('outExpo', clamp(fp / 0.32, 0, 1));
          const colW = e.baseR * (0.44 + 0.62 * surge) * (1 - fp * 0.34) * kCmp;
          const colH = e.baseR * 2.95 * surge * kCmp;
          const topY = e.cy - colH * 0.80, botY = e.cy + e.baseR * 0.42;

          // 深墨火柱外衬（梯形上窄下宽更有升腾感）
          const drawPillarPoly = (wBot, wTop, yTop, yBot) => {
            ctx.beginPath();
            ctx.moveTo(e.cx - wBot * 0.5, yBot);
            ctx.lineTo(e.cx - wTop * 0.5, yTop);
            ctx.lineTo(e.cx + wTop * 0.5, yTop);
            ctx.lineTo(e.cx + wBot * 0.5, yBot);
            ctx.closePath();
          };
          ctx.globalCompositeOperation = 'source-over';
          ctx.globalAlpha = fade * (e.isLight ? 0.54 : 0.42) * (1 - fp * 0.5);
          ctx.fillStyle = '#0f172a';
          drawPillarPoly(colW * 1.28, colW * 0.86, topY, botY); ctx.fill();

          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = fade * 0.86 * (1 - fp * 0.40);
          ctx.fillStyle = e.col;
          drawPillarPoly(colW, colW * 0.62, topY, botY); ctx.fill();

          ctx.globalAlpha = fade * 0.94 * (1 - fp * 0.46);
          ctx.fillStyle = e.altCol;
          drawPillarPoly(colW * 0.50, colW * 0.24, topY + 6, botY); ctx.fill();
          emitGlow(ctx, e, e.cx, e.cy, e.baseR * 1.40 * surge, e.col, fade * (1 - fp * 0.55) * 0.88);

          // 暗灰与炽白余烬碎屑（手机 <= 11 / 桌面 <= 20）
          const cinders = e.isCompact ? 11 : 20;
          for (let ci = 0; ci < cinders; ci++) {
            const cp = clamp(fp * 1.32 - (ci / cinders) * 0.34, 0, 1);
            const cx = e.cx + (e.rnd() - 0.5) * colW * 2.25 + Math.sin(cp * 8 + ci) * 8;
            const cy = botY - cp * colH * 1.15;
            const cs = (e.isCompact ? 2.4 : 3.6) * e.scale * (1 - cp * 0.44);
            const isAsh = ci % 4 === 1;
            ctx.globalCompositeOperation = isAsh ? 'source-over' : 'lighter';
            ctx.globalAlpha = fade * (1 - cp) * (isAsh ? 0.72 : 0.92);
            ctx.fillStyle = isAsh ? '#1e293b' : (ci % 3 === 0 ? '#ffffff' : (ci % 2 === 0 ? e.altCol : e.col));
            ctx.fillRect(cx - cs * 0.5, cy - cs * 0.5, cs, cs);
          }
        }
        ctx.restore();
      },
    },
    {
      id: 'chain_dash_star',
      label: '连线突击星芒',
      group: '突击',
      icon: '✦',
      desc: '沿多点折线高速连续突进，每到节点炸开十字星芒闪光（飞雷神/苦无连插）',
      draw: function (ctx) {
        const e = resolveEnv(arguments);
        const p = clamp(e.lt, 0, 1);
        const fade = e.fade;
        if (fade <= 0.01) return;
        const fR = (e.ep && e.ep.fR) || { cx: 96, cy: 120, w: 64, h: 64 };
        const tR = (e.ep && e.ep.tR) || { cx: 360, cy: 120, w: 64, h: 64 };
        const sx = fR.cx, sy = fR.cy;
        const ex = tR.cx, ey = tR.cy;
        const dx = ex - sx, dy = ey - sy;
        const dist = Math.hypot(dx, dy) || 1;
        const nx = -dy / dist, ny = dx / dist;
        const rawCnt = Math.round(Number(e.layer && e.layer.count) || 5);
        const segCnt = clamp(e.isCompact ? Math.min(4, rawCnt) : rawCnt, 2, Math.min(8, _PT_POOL.length - 1));
        const spread = clamp(dist * (e.isCompact ? 0.22 : 0.28), 22, 86) * e.scale;

        // 复用 _PT_POOL 生成确定性 Z 字突进节点折线（零逐帧分配）
        _PT_POOL[0].x = sx;
        _PT_POOL[0].y = sy;
        for (let i = 1; i < segCnt; i++) {
          const u = i / segCnt;
          const side = (i % 2 === 1 ? 1 : -1) * (0.72 + (e.rnd() - 0.5) * 0.44);
          const jitter = (e.rnd() - 0.5) * 14 * e.scale;
          _PT_POOL[i].x = sx + dx * u + nx * spread * side + (dx / dist) * jitter;
          _PT_POOL[i].y = sy + dy * u + ny * spread * side + (dy / dist) * jitter;
        }
        _PT_POOL[segCnt].x = ex;
        _PT_POOL[segCnt].y = ey;

        const travelP = clamp(p / 0.72, 0, 1);
        const trailFade = p > 0.72 ? clamp(1 - (p - 0.72) / 0.28, 0, 1) : 1;
        const curSegF = travelP * segCnt;
        const fullSegs = Math.min(segCnt, Math.floor(curSegF));
        const partial = curSegF - fullSegs;
        const kCmp = e.isCompact ? 0.78 : 1;

        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        // 1) 三层零渐变连线折线（暗墨底衬 + 主色光带 + 炽白核心）
        const strokePolyline = (strokeStyle, lineWidth, comp, alphaMul) => {
          ctx.beginPath();
          ctx.moveTo(_PT_POOL[0].x, _PT_POOL[0].y);
          for (let i = 1; i <= fullSegs; i++) {
            ctx.lineTo(_PT_POOL[i].x, _PT_POOL[i].y);
          }
          if (fullSegs < segCnt && partial > 0.005) {
            const a = _PT_POOL[fullSegs];
            const b = _PT_POOL[fullSegs + 1];
            ctx.lineTo(a.x + (b.x - a.x) * partial, a.y + (b.y - a.y) * partial);
          }
          ctx.globalCompositeOperation = comp;
          ctx.globalAlpha = fade * trailFade * alphaMul;
          ctx.strokeStyle = strokeStyle;
          ctx.lineWidth = lineWidth;
          ctx.stroke();
        };

        strokePolyline('#0f172a', Math.max(4.5, 9.5 * e.scale * kCmp), 'source-over', e.isLight ? 0.56 : 0.44);
        strokePolyline(e.col, Math.max(2.6, 5.8 * e.scale * kCmp), 'lighter', 0.90);
        strokePolyline('#ffffff', Math.max(1.1, 2.2 * e.scale * kCmp), 'lighter', 0.96);

        // 2) 节点爆裂十字星芒 + 离屏光晕图章 + 微火星
        const sparkCnt = e.isCompact ? 4 : 7;
        for (let i = 1; i <= fullSegs; i++) {
          const hitT = i / segCnt;
          const age = clamp((travelP - hitT) / 0.38, 0, 1);
          const burstA = (1 - age * 0.72) * trailFade;
          if (burstA <= 0.02) continue;
          const pt = _PT_POOL[i];
          const isFinal = i === segCnt;
          const starR = (isFinal ? 34 : 22) * e.scale * kCmp * (0.45 + 0.85 * applyEase('outExpo', clamp(age / 0.25, 0, 1)));
          const rot = i * 0.65 + p * 1.4;

          emitGlow(ctx, e, pt.x, pt.y, starR * 1.45, isFinal ? e.altCol : e.col, fade * burstA * 0.82);

          ctx.beginPath();
          ctx.arc(pt.x, pt.y, starR * (0.48 + age * 0.92), 0, Math.PI * 2);
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = fade * burstA * 0.78;
          ctx.strokeStyle = isFinal ? e.altCol : e.col;
          ctx.lineWidth = Math.max(1.0, (isFinal ? 2.6 : 1.8) * e.scale * (1 - age * 0.65));
          ctx.stroke();

          ctx.beginPath();
          for (let s = 0; s < 8; s++) {
            const ang = rot + (s * Math.PI) / 4;
            const rr = s % 2 === 0 ? starR : starR * 0.18;
            const px = pt.x + Math.cos(ang) * rr;
            const py = pt.y + Math.sin(ang) * rr;
            if (s === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.globalAlpha = fade * burstA * 0.96;
          ctx.fillStyle = isFinal ? '#ffffff' : e.altCol;
          ctx.fill();

          ctx.strokeStyle = e.col;
          ctx.lineWidth = Math.max(0.9, 1.5 * e.scale);
          for (let k = 0; k < sparkCnt; k++) {
            const sa = rot + (k * Math.PI * 2) / sparkCnt + (i % 2) * 0.3;
            const r0 = starR * (0.42 + age * 0.55);
            const r1 = r0 + (isFinal ? 16 : 10) * e.scale * (1 - age * 0.5);
            ctx.beginPath();
            ctx.moveTo(pt.x + Math.cos(sa) * r0, pt.y + Math.sin(sa) * r0);
            ctx.lineTo(pt.x + Math.cos(sa) * r1, pt.y + Math.sin(sa) * r1);
            ctx.stroke();
          }
        }
        ctx.restore();
      },
    },
  ];

  // --------------------------------------------------------------------------
  // 精选二次元高对比配色盘（与 07u 既有 PHASE_SKIN_CHIPS 结构对齐）
  // --------------------------------------------------------------------------
  const EXTRA_PALETTES = [
    { id: 'kurohitsugi_void', label: '黑棺虚空', c1: '#7c3aed', c2: '#e9d5ff' },
    { id: 'obsidian_crimson', label: '黑曜猩红', c1: '#dc2626', c2: '#fde047' },
    { id: 'ink_gold', label: '水墨金箔', c1: '#334155', c2: '#fbbf24' },
    { id: 'cyber_neon', label: '赛博霓虹', c1: '#06b6d4', c2: '#f43f5e' },
    { id: 'phantom_violet', label: '幽影幻紫', c1: '#7c3aed', c2: '#38bdf8' },
    { id: 'clockwork_brass', label: '发条黄铜', c1: '#d97706', c2: '#fef3c7' },
    { id: 'jade_sword', label: '苍玉剑气', c1: '#10b981', c2: '#d1fae5' },
    { id: 'eclipse_scarlet', label: '蚀月猩红', c1: '#dc2626', c2: '#fca5a5' },
    { id: 'astral_iris', label: '星界虹彩', c1: '#818cf8', c2: '#f472b6' },
    { id: 'gilded_seraph', label: '炽天使金', c1: '#eab308', c2: '#ffffff' },
    { id: 'abyss_teal', label: '深渊幽青', c1: '#0f766e', c2: '#5eead4' },
    { id: 'rose_thorn', label: '蔷薇荆棘', c1: '#e11d48', c2: '#fbcfe8' },
    { id: 'glacier_prism', label: '冰晶棱镜', c1: '#0ea5e9', c2: '#bae6fd' },
    { id: 'amber_dusk', label: '琥珀黄昏', c1: '#ea580c', c2: '#fde68a' },
    { id: 'golden_flash', label: '金雷闪耀', c1: '#facc15', c2: '#fef08a' },
    { id: 'trans_am_crimson', label: '绯红超载', c1: '#ff2e88', c2: '#fff0f6' },
    { id: 'gn_solar_emerald', label: '太阳炉翠', c1: '#22f59e', c2: '#a7f3d0' },
    { id: 'mahou_starlight', label: '星光魔导', c1: '#f472b6', c2: '#fef08a' },
    { id: 'hallowed_mist', label: '圣霭裁光', c1: '#38bdf8', c2: '#e0f2fe' },
  ];

  // 合并挂载（支持多扩展包叠加，按 id 去重覆盖）
  const prevAtoms = Array.isArray(P.__NJ_FX_EXTRA_ATOMS__) ? P.__NJ_FX_EXTRA_ATOMS__ : [];
  const atomMap = {};
  prevAtoms.forEach(function (a) { if (a && a.id) atomMap[a.id] = a; });
  EXTRA_ATOMS.forEach(function (a) { atomMap[a.id] = a; });
  P.__NJ_FX_EXTRA_ATOMS__ = Object.keys(atomMap).map(function (k) { return atomMap[k]; });
  P.__NJ_FX_EXTRA_ATOMS_MAP__ = atomMap;

  const prevPalettes = Array.isArray(P.__NJ_FX_EXTRA_PALETTES__) ? P.__NJ_FX_EXTRA_PALETTES__ : [];
  const palMap = {};
  prevPalettes.forEach(function (p) { if (p && p.id) palMap[p.id] = p; });
  EXTRA_PALETTES.forEach(function (p) { palMap[p.id] = p; });
  P.__NJ_FX_EXTRA_PALETTES__ = Object.keys(palMap).map(function (k) { return palMap[k]; });
})();

// === [FROZEN LEGACY 1D] 07v_board_fx_anime_presets.js (1767 lines) ===
// ============================================================================
// 07v_board_fx_anime_presets.js — 「拼好效」独立漫综/游戏/小说招牌大招母版扩展包
// 挂载至 P.__NJ_FX_EXTRA_PRESETS__ (24套) 与 P.__NJ_FX_EXTRA_KEYWORDS__ (30组)
// 零侵入：不修改 07u 与构建脚本，供 07u 自动发现与无缝合并
// ============================================================================
;(function initChordFxAnimePresets() {
  'use strict';
  const P = (typeof window !== 'undefined' && window.parent && window.parent !== window)
    ? window.parent
    : (typeof window !== 'undefined' ? window : globalThis);

  // 24 套高燃漫综/游戏/小说招牌大招母版（含多层时间轴、三色盘、hits[] 与推荐音效）
  const EXTRA_PRESETS = [
    // ---------- 雷刃水斩系 ----------
    {
      id: 'ds_thunder_flash',
      tag: '雷刃',
      name: '雷之呼吸 · 霹雳一闪',
      dur: 860,
      primary: '#facc15',
      secondary: '#fef9c3',
      accent: '#38bdf8',
      startSfx: 'blade_unsheathe_flash',
      hitSfx: 'thunder_crack_boom',
      hits: [0.28, 0.62, 0.82],
      hitstopMs: 85,
      shakePower: 12,
      flashAlpha: 0.26,
      bannerText: '雷之呼吸 · 霹雳一闪',
      layers: [
        { kind: 'banner', t0: 0.02, t1: 0.42, anchor: 'screen', color: 'secondary', ease: 'inOutQuint', scale: 1.0, count: 16, angle: 0 },
        { kind: 'afterimage', t0: 0.08, t1: 0.56, anchor: 'from_to', color: 'primary', ease: 'outExpo', scale: 1.2, count: 6, angle: 0 },
        { kind: 'chain_arc', t0: 0.16, t1: 0.78, anchor: 'path', color: 'primary', ease: 'outExpo', scale: 1.3, count: 22, angle: 0 },
        { kind: 'bolt', t0: 0.28, t1: 0.86, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.35, count: 18, angle: -18 },
        { kind: 'burst', t0: 0.60, t1: 1.0, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.25, count: 28, angle: 0 },
      ],
    },
    {
      id: 'ds_water_dragon',
      tag: '雷刃',
      name: '水之呼吸 · 生生流转',
      dur: 1020,
      primary: '#0ea5e9',
      secondary: '#e0f2fe',
      accent: '#22d3ee',
      startSfx: 'slash_light',
      hitSfx: 'slash_heavy',
      hits: [0.26, 0.52, 0.78],
      hitstopMs: 65,
      shakePower: 10,
      flashAlpha: 0.2,
      bannerText: '水之呼吸 · 生生流转',
      layers: [
        { kind: 'banner', t0: 0.03, t1: 0.44, anchor: 'screen', color: 'secondary', ease: 'inOutQuint', scale: 1.0, count: 14, angle: 0 },
        { kind: 'vortex', t0: 0.08, t1: 0.78, anchor: 'from_to', color: 'primary', ease: 'outExpo', scale: 1.28, count: 24, angle: 12 },
        { kind: 'sword_wave', t0: 0.22, t1: 0.72, anchor: 'from_to', color: 'secondary', ease: 'outExpo', scale: 1.3, count: 20, angle: -22 },
        { kind: 'cross_slash', t0: 0.52, t1: 0.94, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.32, count: 20, angle: 24 },
        { kind: 'ring', t0: 0.72, t1: 1.0, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.45, count: 14, angle: 0 },
      ],
    },

    // ---------- 咒域黑闪系 ----------
    {
      id: 'jjk_malevolent_shrine',
      tag: '咒域',
      name: '伏魔御厨子 · 解与捌',
      dur: 1160,
      primary: '#dc2626',
      secondary: '#fca5a5',
      accent: '#18181b',
      startSfx: 'gap_tear_rift',
      hitSfx: 'slash_heavy',
      hits: [0.22, 0.44, 0.66, 0.86],
      hitstopMs: 85,
      shakePower: 13,
      flashAlpha: 0.26,
      bannerText: '领域展开 · 伏魔御厨子',
      layers: [
        { kind: 'blood_moon', t0: 0.0, t1: 0.74, anchor: 'screen', color: 'primary', ease: 'outBack', scale: 1.35, count: 16, angle: 0 },
        { kind: 'banner', t0: 0.04, t1: 0.48, anchor: 'screen', color: 'secondary', ease: 'inOutQuint', scale: 1.0, count: 16, angle: 0 },
        { kind: 'laser_grid', t0: 0.18, t1: 0.86, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.42, count: 26, angle: 18 },
        { kind: 'cross_slash', t0: 0.42, t1: 0.92, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.4, count: 24, angle: -30 },
        { kind: 'decal', t0: 0.62, t1: 1.0, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.25, count: 12, angle: 0 },
      ],
    },
    {
      id: 'jjk_black_flash',
      tag: '咒域',
      name: '黑闪 · 空间扭曲重击',
      dur: 840,
      primary: '#991b1b',
      secondary: '#f43f5e',
      accent: '#09090b',
      startSfx: 'gravity_hum',
      hitSfx: 'ult_impact',
      hits: [0.46, 0.72],
      hitstopMs: 115,
      shakePower: 15,
      flashAlpha: 0.34,
      bannerText: '黑 闪 · 2.5 次方',
      layers: [
        { kind: 'afterimage', t0: 0.0, t1: 0.42, anchor: 'from_to', color: 'primary', ease: 'inExpo', scale: 1.15, count: 5, angle: 0 },
        { kind: 'banner', t0: 0.10, t1: 0.50, anchor: 'screen', color: 'secondary', ease: 'inOutQuint', scale: 1.0, count: 16, angle: 0 },
        { kind: 'bolt', t0: 0.34, t1: 0.90, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.5, count: 26, angle: 14 },
        { kind: 'void_pull', t0: 0.40, t1: 0.88, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.35, count: 22, angle: 0 },
        { kind: 'ring', t0: 0.46, t1: 1.0, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.65, count: 18, angle: 0 },
      ],
    },

    // ---------- 剑域投影系 ----------
    {
      id: 'fate_ubw_barrage',
      tag: '剑域',
      name: '无限剑制 · 投影齐射',
      dur: 1120,
      primary: '#f97316',
      secondary: '#fde68a',
      accent: '#dc2626',
      startSfx: 'magic_chime',
      hitSfx: 'slash_heavy',
      hits: [0.24, 0.46, 0.68, 0.88],
      hitstopMs: 70,
      shakePower: 11,
      flashAlpha: 0.22,
      bannerText: '无限剑制 · 剑丘投影',
      layers: [
        { kind: 'charge_sigil', t0: 0.0, t1: 0.48, anchor: 'caster', color: 'primary', ease: 'outBack', scale: 1.25, count: 14, angle: 0 },
        { kind: 'banner', t0: 0.05, t1: 0.48, anchor: 'screen', color: 'secondary', ease: 'inOutQuint', scale: 1.0, count: 16, angle: 0 },
        { kind: 'blade_rain', t0: 0.16, t1: 0.92, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.38, count: 32, angle: 26 },
        { kind: 'cross_slash', t0: 0.62, t1: 0.96, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.3, count: 20, angle: -20 },
        { kind: 'decal', t0: 0.68, t1: 1.0, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.2, count: 10, angle: 0 },
      ],
    },
    {
      id: 'fate_ea_enuma',
      tag: '剑域',
      name: '天地乖离开辟之星',
      dur: 1240,
      primary: '#ef4444',
      secondary: '#fbbf24',
      accent: '#7f1d1d',
      startSfx: 'gap_tear_rift',
      hitSfx: 'ult_impact',
      hits: [0.42, 0.78],
      hitstopMs: 110,
      shakePower: 16,
      flashAlpha: 0.32,
      bannerText: '天地乖离开辟之星',
      layers: [
        { kind: 'charge_sigil', t0: 0.0, t1: 0.42, anchor: 'caster', color: 'secondary', ease: 'inExpo', scale: 1.3, count: 16, angle: 0 },
        { kind: 'banner', t0: 0.06, t1: 0.50, anchor: 'screen', color: 'secondary', ease: 'inOutQuint', scale: 1.0, count: 18, angle: 0 },
        { kind: 'vortex', t0: 0.18, t1: 0.84, anchor: 'from_to', color: 'primary', ease: 'outExpo', scale: 1.45, count: 28, angle: 0 },
        { kind: 'dual_beam', t0: 0.34, t1: 0.92, anchor: 'from_to', color: 'primary', ease: 'outExpo', scale: 1.45, count: 26, angle: 0 },
        { kind: 'rift', t0: 0.52, t1: 1.0, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.5, count: 24, angle: -16 },
      ],
    },

    // ---------- 疾风螺旋系 ----------
    {
      id: 'naruto_rasengan',
      tag: '疾风',
      name: '螺旋丸 · 球形爆裂',
      dur: 940,
      primary: '#38bdf8',
      secondary: '#e0f2fe',
      accent: '#0284c7',
      startSfx: 'energy_charge_up',
      hitSfx: 'wind_sonic_boom',
      hits: [0.36, 0.58],
      hitstopMs: 75,
      shakePower: 11,
      flashAlpha: 0.22,
      bannerText: '螺 旋 丸',
      layers: [
        { kind: 'spiral_orb', t0: 0.0, t1: 0.36, anchor: 'caster', color: 'primary', ease: 'inExpo', scale: 0.96, count: 16, angle: 0 },
        { kind: 'spiral_orb', t0: 0.22, t1: 0.54, anchor: 'from_to', color: 'primary', ease: 'outExpo', scale: 1.08, count: 18, angle: 0 },
        { kind: 'sphere_detonation', t0: 0.44, t1: 1.0, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.44, count: 24, angle: 0 },
        { kind: 'ring', t0: 0.52, t1: 0.98, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.52, count: 16, angle: 0 },
        { kind: 'impact_flash', t0: 0.44, t1: 0.72, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.24, count: 16, angle: 0 },
        { kind: 'smoke_puff', t0: 0.58, t1: 1.00, anchor: 'target', color: 'accent', ease: 'outExpo', scale: 1.20, count: 14, angle: 0 },
      ],
    },
    {
      id: 'naruto_rasenshuriken',
      tag: '疾风',
      name: '风遁 · 螺旋手里剑',
      dur: 1120,
      primary: '#38bdf8',
      secondary: '#e0f2fe',
      accent: '#0284c7',
      startSfx: 'energy_charge_up',
      hitSfx: 'wind_sonic_boom',
      hits: [0.44, 0.68, 0.88],
      hitstopMs: 85,
      shakePower: 13,
      flashAlpha: 0.26,
      bannerText: '风遁 · 螺旋手里剑',
      layers: [
        { kind: 'banner', t0: 0.02, t1: 0.42, anchor: 'screen', color: 'secondary', ease: 'inOutQuint', scale: 1.0, count: 14, angle: 0 },
        { kind: 'shuriken_spin', t0: 0.0, t1: 0.34, anchor: 'caster', color: 'primary', ease: 'outExpo', scale: 0.98, count: 16, angle: 0 },
        { kind: 'shuriken_spin', t0: 0.22, t1: 0.58, anchor: 'from_to', color: 'primary', ease: 'outExpo', scale: 1.18, count: 18, angle: 0 },
        { kind: 'sphere_detonation', t0: 0.48, t1: 1.0, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.66, count: 28, angle: 0 },
        { kind: 'wind_vortex_dome', t0: 0.52, t1: 1.0, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.58, count: 26, angle: 0 },
      ],
    },
    {
      id: 'naruto_bijuu_bomb',
      tag: '疾风',
      name: '尾兽玉 · 球形湮灭',
      dur: 1100,
      primary: '#7c3aed',
      secondary: '#f43f5e',
      accent: '#09090b',
      startSfx: 'gravity_hum',
      hitSfx: 'ult_impact',
      hits: [0.46, 0.78],
      hitstopMs: 92,
      shakePower: 14,
      flashAlpha: 0.28,
      bannerText: '尾 兽 玉',
      layers: [
        { kind: 'energy_gather', t0: 0.00, t1: 0.34, anchor: 'caster', color: 'secondary', ease: 'inExpo', scale: 1.08, count: 16, angle: 0 },
        { kind: 'spiral_orb', t0: 0.0, t1: 0.38, anchor: 'caster', color: 'primary', ease: 'inExpo', scale: 1.15, count: 18, angle: 0 },
        { kind: 'spiral_orb', t0: 0.26, t1: 0.56, anchor: 'from_to', color: 'primary', ease: 'outExpo', scale: 1.24, count: 20, angle: 0 },
        { kind: 'sphere_detonation', t0: 0.48, t1: 1.0, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.72, count: 28, angle: 0 },
        { kind: 'decal', t0: 0.62, t1: 1.0, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.35, count: 12, angle: 0 },
        { kind: 'impact_flash', t0: 0.48, t1: 0.76, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.45, count: 18, angle: 0 },
      ],
    },
    {
      id: 'naruto_chibaku_tensei',
      tag: '疾风',
      name: '轮回 · 地爆天星',
      dur: 1220,
      primary: '#a855f7',
      secondary: '#f5d0fe',
      accent: '#f97316',
      startSfx: 'gravity_hum',
      hitSfx: 'void_devour_thump',
      hits: [0.46, 0.82],
      hitstopMs: 100,
      shakePower: 14,
      flashAlpha: 0.26,
      bannerText: '地 爆 天 星',
      layers: [
        { kind: 'banner', t0: 0.04, t1: 0.48, anchor: 'screen', color: 'secondary', ease: 'inOutQuint', scale: 1.0, count: 16, angle: 0 },
        { kind: 'void_pull', t0: 0.08, t1: 0.72, anchor: 'target', color: 'primary', ease: 'inExpo', scale: 1.5, count: 30, angle: 0 },
        { kind: 'meteor', t0: 0.34, t1: 0.94, anchor: 'target', color: 'primary', ease: 'inExpo', scale: 1.4, count: 24, angle: 16 },
        { kind: 'ring', t0: 0.68, t1: 1.0, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.7, count: 18, angle: 0 },
        { kind: 'decal', t0: 0.74, t1: 1.0, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.35, count: 12, angle: 0 },
      ],
    },

    // ---------- 斩魂剑影系 ----------
    {
      id: 'bleach_getsuga_tensho',
      tag: '斩魂',
      name: '终焉 · 月牙天冲',
      dur: 940,
      primary: '#dc2626',
      secondary: '#1e1b4b',
      accent: '#f43f5e',
      startSfx: 'blade_unsheathe_flash',
      hitSfx: 'slash_heavy',
      hits: [0.38, 0.74],
      hitstopMs: 90,
      shakePower: 13,
      flashAlpha: 0.25,
      bannerText: '卍解 · 月牙天冲',
      layers: [
        { kind: 'energy_gather', t0: 0.00, t1: 0.28, anchor: 'caster', color: 'primary', ease: 'inExpo', scale: 1.00, count: 14, angle: 0 },
        { kind: 'banner', t0: 0.03, t1: 0.44, anchor: 'screen', color: 'primary', ease: 'inOutQuint', scale: 1.0, count: 16, angle: 0 },
        { kind: 'sword_wave', t0: 0.14, t1: 0.78, anchor: 'from_to', color: 'primary', ease: 'outExpo', scale: 1.55, count: 26, angle: -18 },
        { kind: 'rift', t0: 0.36, t1: 0.90, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.35, count: 22, angle: -18 },
        { kind: 'burst', t0: 0.56, t1: 1.0, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.35, count: 30, angle: 0 },
        { kind: 'impact_flash', t0: 0.36, t1: 0.66, anchor: 'target', color: 'accent', ease: 'outExpo', scale: 1.32, count: 18, angle: -18 },
      ],
    },
    {
      id: 'bleach_senbonzakura',
      tag: '斩魂',
      name: '卍解 · 千本樱景严',
      dur: 1140,
      primary: '#f472b6',
      secondary: '#fff1f2',
      accent: '#ec4899',
      startSfx: 'magic_chime',
      hitSfx: 'slash_light',
      hits: [0.24, 0.46, 0.68, 0.88],
      hitstopMs: 65,
      shakePower: 9,
      flashAlpha: 0.2,
      bannerText: '散落吧 · 千本樱景严',
      layers: [
        { kind: 'banner', t0: 0.04, t1: 0.48, anchor: 'screen', color: 'secondary', ease: 'inOutQuint', scale: 1.0, count: 16, angle: 0 },
        { kind: 'petal_storm', t0: 0.06, t1: 0.96, anchor: 'screen', color: 'primary', ease: 'outExpo', scale: 1.45, count: 34, angle: 20 },
        { kind: 'vortex', t0: 0.20, t1: 0.88, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.35, count: 26, angle: 0 },
        { kind: 'cross_slash', t0: 0.56, t1: 0.94, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.3, count: 20, angle: 28 },
        { kind: 'burst', t0: 0.62, t1: 1.00, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.25, count: 24, angle: 0 },
      ],
    },

    // ---------- 霸气狂斩系 ----------
    {
      id: 'op_gear5_bajrang',
      tag: '霸气',
      name: '霸缠雷轰 · 猿神枪',
      dur: 1140,
      primary: '#ef4444',
      secondary: '#fde047',
      accent: '#f8fafc',
      startSfx: 'thunder_crack_boom',
      hitSfx: 'quake_thud',
      hits: [0.54, 0.80],
      hitstopMs: 115,
      shakePower: 16,
      flashAlpha: 0.3,
      bannerText: '橡皮 · 猿神枪',
      layers: [
        { kind: 'banner', t0: 0.04, t1: 0.46, anchor: 'screen', color: 'secondary', ease: 'inOutQuint', scale: 1.0, count: 16, angle: 0 },
        { kind: 'bolt', t0: 0.12, t1: 0.72, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.4, count: 24, angle: 12 },
        { kind: 'meteor', t0: 0.16, t1: 0.88, anchor: 'target', color: 'primary', ease: 'inExpo', scale: 1.55, count: 28, angle: 8 },
        { kind: 'ring', t0: 0.52, t1: 1.0, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.75, count: 20, angle: 0 },
        { kind: 'decal', t0: 0.56, t1: 1.0, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.4, count: 12, angle: 0 },
      ],
    },
    {
      id: 'op_ashura_nine',
      tag: '霸气',
      name: '鬼气九刀流 · 阿修罗',
      dur: 980,
      primary: '#10b981',
      secondary: '#a7f3d0',
      accent: '#7c3aed',
      startSfx: 'blade_unsheathe_flash',
      hitSfx: 'slash_heavy',
      hits: [0.24, 0.48, 0.76],
      hitstopMs: 90,
      shakePower: 13,
      flashAlpha: 0.24,
      bannerText: '鬼气九刀流 · 拔剑亡者戏',
      layers: [
        { kind: 'banner', t0: 0.03, t1: 0.44, anchor: 'screen', color: 'secondary', ease: 'inOutQuint', scale: 1.0, count: 16, angle: 0 },
        { kind: 'afterimage', t0: 0.08, t1: 0.52, anchor: 'from_to', color: 'primary', ease: 'outExpo', scale: 1.2, count: 6, angle: 0 },
        { kind: 'cross_slash', t0: 0.22, t1: 0.68, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.38, count: 24, angle: -26 },
        { kind: 'cross_slash', t0: 0.48, t1: 0.94, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.46, count: 26, angle: 34 },
        { kind: 'burst', t0: 0.68, t1: 1.0, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.3, count: 30, angle: 0 },
      ],
    },

    // ---------- 星拳时停系 ----------
    {
      id: 'jojo_ora_rush',
      tag: '星拳',
      name: '星辰重拳 · 疾风连打',
      dur: 960,
      primary: '#8b5cf6',
      secondary: '#fde047',
      accent: '#38bdf8',
      startSfx: 'gun_burst',
      hitSfx: 'ult_impact',
      hits: [0.20, 0.40, 0.60, 0.84],
      hitstopMs: 80,
      shakePower: 13,
      flashAlpha: 0.24,
      bannerText: '欧拉欧拉欧拉欧拉！',
      layers: [
        { kind: 'banner', t0: 0.02, t1: 0.44, anchor: 'screen', color: 'secondary', ease: 'inOutQuint', scale: 1.0, count: 16, angle: 0 },
        { kind: 'danmaku', t0: 0.10, t1: 0.78, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.32, count: 34, angle: 0 },
        { kind: 'afterimage', t0: 0.14, t1: 0.72, anchor: 'from_to', color: 'secondary', ease: 'pulse', scale: 1.18, count: 6, angle: 0 },
        { kind: 'ring', t0: 0.76, t1: 1.0, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.6, count: 18, angle: 0 },
        { kind: 'burst', t0: 0.78, t1: 1.0, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.35, count: 32, angle: 0 },
      ],
    },
    {
      id: 'jojo_golden_requiem',
      tag: '星拳',
      name: '金色回响 · 归零镇魂曲',
      dur: 1220,
      primary: '#eab308',
      secondary: '#fef9c3',
      accent: '#a855f7',
      startSfx: 'clock_chime_freeze',
      hitSfx: 'holy_harp_mend',
      hits: [0.44, 0.80],
      hitstopMs: 105,
      shakePower: 10,
      flashAlpha: 0.28,
      bannerText: '永不抵达的真实 · 归零',
      layers: [
        { kind: 'timestop', t0: 0.0, t1: 0.70, anchor: 'screen', color: 'primary', ease: 'inOutQuint', scale: 1.0, count: 14, angle: 0 },
        { kind: 'banner', t0: 0.06, t1: 0.52, anchor: 'screen', color: 'secondary', ease: 'inOutQuint', scale: 1.0, count: 16, angle: 0 },
        { kind: 'circle', t0: 0.12, t1: 0.84, anchor: 'target', color: 'primary', ease: 'outBack', scale: 1.4, count: 16, angle: 0 },
        { kind: 'sound_ring', t0: 0.36, t1: 0.96, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.5, count: 18, angle: 0 },
        { kind: 'petal_storm', t0: 0.42, t1: 1.0, anchor: 'screen', color: 'secondary', ease: 'outExpo', scale: 1.25, count: 26, angle: -12 },
      ],
    },

    // ---------- 符幕弹幕系 ----------
    {
      id: 'touhou_master_spark',
      tag: '符幕',
      name: '恋符 · 极限火花',
      dur: 1100,
      primary: '#fde047',
      secondary: '#f472b6',
      accent: '#38bdf8',
      startSfx: 'danmaku_spell_declare',
      hitSfx: 'beam_charge_fire',
      hits: [0.34, 0.58, 0.82],
      hitstopMs: 85,
      shakePower: 14,
      flashAlpha: 0.3,
      bannerText: '恋符「Master Spark」',
      layers: [
        { kind: 'charge_sigil', t0: 0.0, t1: 0.36, anchor: 'caster', color: 'primary', ease: 'inExpo', scale: 1.25, count: 16, angle: 0 },
        { kind: 'banner', t0: 0.04, t1: 0.46, anchor: 'screen', color: 'secondary', ease: 'inOutQuint', scale: 1.0, count: 16, angle: 0 },
        { kind: 'dual_beam', t0: 0.24, t1: 0.92, anchor: 'from_to', color: 'primary', ease: 'outExpo', scale: 1.55, count: 30, angle: 0 },
        { kind: 'danmaku', t0: 0.34, t1: 0.94, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.35, count: 30, angle: 0 },
        { kind: 'burst', t0: 0.68, t1: 1.0, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.35, count: 32, angle: 0 },
      ],
    },
    {
      id: 'touhou_fantasy_seal',
      tag: '符幕',
      name: '灵符 · 梦想封印',
      dur: 1080,
      primary: '#f43f5e',
      secondary: '#fef08a',
      accent: '#38bdf8',
      startSfx: 'danmaku_spell_declare',
      hitSfx: 'danmaku_barrage_biu',
      hits: [0.24, 0.46, 0.68, 0.88],
      hitstopMs: 75,
      shakePower: 11,
      flashAlpha: 0.24,
      bannerText: '灵符「梦想封印」',
      layers: [
        { kind: 'circle', t0: 0.0, t1: 0.62, anchor: 'caster', color: 'primary', ease: 'outBack', scale: 1.25, count: 14, angle: 0 },
        { kind: 'banner', t0: 0.04, t1: 0.46, anchor: 'screen', color: 'secondary', ease: 'inOutQuint', scale: 1.0, count: 16, angle: 0 },
        { kind: 'danmaku', t0: 0.14, t1: 0.88, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.42, count: 36, angle: 0 },
        { kind: 'ring', t0: 0.62, t1: 1.0, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.55, count: 16, angle: 0 },
        { kind: 'burst', t0: 0.70, t1: 1.0, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.3, count: 28, angle: 0 },
      ],
    },

    // ---------- 星斩灼炎系 ----------
    {
      id: 'hsr_acheron_slash',
      tag: '星斩',
      name: '残梦尽染 · 一刀缭断',
      dur: 1160,
      primary: '#ef4444',
      secondary: '#e2e8f0',
      accent: '#6b21a8',
      startSfx: 'blade_unsheathe_flash',
      hitSfx: 'ult_impact',
      hits: [0.32, 0.56, 0.84],
      hitstopMs: 110,
      shakePower: 14,
      flashAlpha: 0.3,
      bannerText: '为逝者哀哭 · 一刀缭断',
      layers: [
        { kind: 'timestop', t0: 0.0, t1: 0.58, anchor: 'screen', color: 'secondary', ease: 'inOutQuint', scale: 1.0, count: 12, angle: 0 },
        { kind: 'banner', t0: 0.06, t1: 0.48, anchor: 'screen', color: 'primary', ease: 'inOutQuint', scale: 1.0, count: 16, angle: 0 },
        { kind: 'blood_moon', t0: 0.14, t1: 0.78, anchor: 'target', color: 'primary', ease: 'outBack', scale: 1.38, count: 16, angle: 0 },
        { kind: 'rift', t0: 0.46, t1: 0.96, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.55, count: 26, angle: -22 },
        { kind: 'petal_storm', t0: 0.52, t1: 1.0, anchor: 'screen', color: 'primary', ease: 'outExpo', scale: 1.3, count: 28, angle: 16 },
      ],
    },
    {
      id: 'hsr_firefly_burn',
      tag: '星斩',
      name: '焦土作战 · 星火焚城',
      dur: 1060,
      primary: '#34d399',
      secondary: '#f97316',
      accent: '#fef08a',
      startSfx: 'flame_roar_burst',
      hitSfx: 'ult_impact',
      hits: [0.36, 0.72],
      hitstopMs: 90,
      shakePower: 13,
      flashAlpha: 0.26,
      bannerText: '我将 · 点燃星海！',
      layers: [
        { kind: 'banner', t0: 0.04, t1: 0.46, anchor: 'screen', color: 'primary', ease: 'inOutQuint', scale: 1.0, count: 16, angle: 0 },
        { kind: 'afterimage', t0: 0.08, t1: 0.50, anchor: 'from_to', color: 'primary', ease: 'outExpo', scale: 1.2, count: 5, angle: 0 },
        { kind: 'meteor', t0: 0.18, t1: 0.86, anchor: 'target', color: 'secondary', ease: 'inExpo', scale: 1.45, count: 26, angle: 22 },
        { kind: 'cross_slash', t0: 0.46, t1: 0.94, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.4, count: 22, angle: -24 },
        { kind: 'burst', t0: 0.64, t1: 1.0, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.35, count: 32, angle: 0 },
      ],
    },

    // ---------- 神域雷岩系 ----------
    {
      id: 'gi_musou_shinsetsu',
      tag: '神域',
      name: '奥义 · 无想的一太刀',
      dur: 1080,
      primary: '#9333ea',
      secondary: '#f5d0fe',
      accent: '#6366f1',
      startSfx: 'blade_unsheathe_flash',
      hitSfx: 'thunder_crack_boom',
      hits: [0.44, 0.78],
      hitstopMs: 110,
      shakePower: 14,
      flashAlpha: 0.3,
      bannerText: '此刻 · 寂灭之时',
      layers: [
        { kind: 'circle', t0: 0.0, t1: 0.46, anchor: 'caster', color: 'primary', ease: 'outBack', scale: 1.25, count: 14, angle: 0 },
        { kind: 'banner', t0: 0.05, t1: 0.46, anchor: 'screen', color: 'secondary', ease: 'inOutQuint', scale: 1.0, count: 16, angle: 0 },
        { kind: 'rift', t0: 0.28, t1: 0.90, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.55, count: 26, angle: -14 },
        { kind: 'chain_arc', t0: 0.36, t1: 0.92, anchor: 'path', color: 'secondary', ease: 'outExpo', scale: 1.35, count: 22, angle: 0 },
        { kind: 'burst', t0: 0.64, t1: 1.0, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.3, count: 28, angle: 0 },
      ],
    },
    {
      id: 'gi_planet_befall',
      tag: '神域',
      name: '天动万象 · 星岩坠落',
      dur: 1180,
      primary: '#d97706',
      secondary: '#fef3c7',
      accent: '#78350f',
      startSfx: 'gravity_hum',
      hitSfx: 'quake_thud',
      hits: [0.58, 0.80],
      hitstopMs: 110,
      shakePower: 16,
      flashAlpha: 0.28,
      bannerText: '天 动 万 象',
      layers: [
        { kind: 'circle', t0: 0.0, t1: 0.50, anchor: 'target', color: 'primary', ease: 'outBack', scale: 1.4, count: 14, angle: 0 },
        { kind: 'banner', t0: 0.04, t1: 0.48, anchor: 'screen', color: 'secondary', ease: 'inOutQuint', scale: 1.0, count: 16, angle: 0 },
        { kind: 'meteor', t0: 0.14, t1: 0.90, anchor: 'target', color: 'primary', ease: 'inExpo', scale: 1.6, count: 28, angle: 18 },
        { kind: 'ring', t0: 0.56, t1: 1.0, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.7, count: 18, angle: 0 },
        { kind: 'decal', t0: 0.60, t1: 1.0, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.4, count: 12, angle: 0 },
      ],
    },

    // ---------- 气功光波系 ----------
    {
      id: 'db_kamehameha',
      tag: '气功',
      name: '终极 · 龟派气功波',
      dur: 1120,
      primary: '#2563eb',
      secondary: '#e0f2fe',
      accent: '#38bdf8',
      startSfx: 'beam_charge_fire',
      hitSfx: 'ult_impact',
      hits: [0.38, 0.62, 0.86],
      hitstopMs: 95,
      shakePower: 15,
      flashAlpha: 0.3,
      bannerText: '龟 派 气 功 波！',
      layers: [
        { kind: 'charge_sigil', t0: 0.0, t1: 0.40, anchor: 'caster', color: 'primary', ease: 'inExpo', scale: 1.3, count: 16, angle: 0 },
        { kind: 'banner', t0: 0.05, t1: 0.44, anchor: 'screen', color: 'secondary', ease: 'inOutQuint', scale: 1.0, count: 16, angle: 0 },
        { kind: 'beam', t0: 0.28, t1: 0.94, anchor: 'from_to', color: 'primary', ease: 'outExpo', scale: 1.6, count: 28, angle: 0 },
        { kind: 'ring', t0: 0.42, t1: 0.96, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.6, count: 18, angle: 0 },
        { kind: 'burst', t0: 0.68, t1: 1.0, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.4, count: 34, angle: 0 },
      ],
    },
    {
      id: 'db_spirit_bomb',
      tag: '气功',
      name: '元气弹 · 星穹汇聚',
      dur: 1260,
      primary: '#38bdf8',
      secondary: '#ffffff',
      accent: '#0284c7',
      startSfx: 'holy_harp_mend',
      hitSfx: 'ult_impact',
      hits: [0.60, 0.84],
      hitstopMs: 115,
      shakePower: 16,
      flashAlpha: 0.34,
      bannerText: '超 级 元 气 弹',
      layers: [
        { kind: 'void_pull', t0: 0.0, t1: 0.56, anchor: 'caster', color: 'primary', ease: 'inExpo', scale: 1.45, count: 28, angle: 0 },
        { kind: 'banner', t0: 0.06, t1: 0.50, anchor: 'screen', color: 'secondary', ease: 'inOutQuint', scale: 1.0, count: 16, angle: 0 },
        { kind: 'pillar', t0: 0.42, t1: 0.96, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.6, count: 26, angle: 0 },
        { kind: 'ring', t0: 0.58, t1: 1.0, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.8, count: 20, angle: 0 },
        { kind: 'burst', t0: 0.64, t1: 1.0, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.45, count: 36, angle: 0 },
      ],
    },

    // ---------- 赛博朋克 ----------
    {
      id: 'cp_sandevistan_slash',
      tag: '赛博',
      name: '斯安威斯坦 · 螳螂连斩',
      dur: 940,
      primary: '#22d3ee',
      secondary: '#f43f5e',
      accent: '#fde047',
      startSfx: 'clock_chime_freeze',
      hitSfx: 'slash_heavy',
      hits: [0.22, 0.44, 0.66, 0.86],
      hitstopMs: 80,
      shakePower: 11,
      flashAlpha: 0.22,
      bannerText: 'SANDEVISTAN · 超频',
      layers: [
        { kind: 'timestop', t0: 0.0, t1: 0.56, anchor: 'screen', color: 'primary', ease: 'inOutQuint', scale: 1.0, count: 12, angle: 0 },
        { kind: 'banner', t0: 0.04, t1: 0.42, anchor: 'screen', color: 'secondary', ease: 'inOutQuint', scale: 1.0, count: 16, angle: 0 },
        { kind: 'afterimage', t0: 0.10, t1: 0.70, anchor: 'from_to', color: 'primary', ease: 'outExpo', scale: 1.25, count: 8, angle: 0 },
        { kind: 'laser_grid', t0: 0.34, t1: 0.90, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.32, count: 22, angle: -18 },
        { kind: 'cross_slash', t0: 0.58, t1: 0.96, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.38, count: 22, angle: 24 },
      ],
    },

    // ---------- 玄幻 / 国漫仙侠 ----------
    {
      id: 'cn_qinglian_sword',
      tag: '仙侠',
      name: '青莲剑阵 · 万剑归宗',
      dur: 1140,
      primary: '#10b981',
      secondary: '#d1fae5',
      accent: '#fbbf24',
      startSfx: 'magic_chime',
      hitSfx: 'blade_unsheathe_flash',
      hits: [0.26, 0.50, 0.74, 0.90],
      hitstopMs: 85,
      shakePower: 12,
      flashAlpha: 0.24,
      bannerText: '青莲剑阵 · 万剑归宗',
      layers: [
        { kind: 'circle', t0: 0.0, t1: 0.64, anchor: 'target', color: 'primary', ease: 'outBack', scale: 1.4, count: 16, angle: 0 },
        { kind: 'banner', t0: 0.05, t1: 0.48, anchor: 'screen', color: 'secondary', ease: 'inOutQuint', scale: 1.0, count: 16, angle: 0 },
        { kind: 'blade_rain', t0: 0.16, t1: 0.92, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.4, count: 34, angle: 20 },
        { kind: 'holy_pillar', t0: 0.54, t1: 0.98, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.3, count: 22, angle: 0 },
        { kind: 'petal_storm', t0: 0.40, t1: 1.0, anchor: 'screen', color: 'secondary', ease: 'outExpo', scale: 1.2, count: 24, angle: 12 },
      ],
    },
    {
      id: 'fx_mystic_death_lines', name: '直死魔眼·死线切割', tag: '剑域', cat: '斩击', dur: 1120,
      primary: '#38bdf8', secondary: '#ef4444',
      startSfx: 'iaijutsu_draw', hitSfx: 'slash_heavy', hits: [0.34, 0.72], hitstopMs: 85, shakePower: 12, flashAlpha: 0.24,
      styleFilter: 'manga', camCue: 'dash_pan', hitReact: 'slice_ghost', decalKind: 'crack',
      bannerText: '直死魔眼 · 死线切割',
      layers: [
        { kind: 'timestop', t0: 0.0, t1: 0.34, anchor: 'screen', color: 'primary', ease: 'outCubic', scale: 1.15, count: 10, angle: 0 },
        { kind: 'banner', t0: 0.04, t1: 0.38, anchor: 'screen', color: 'primary', ease: 'inOutQuint', scale: 1.0, count: 10, angle: 0 },
        { kind: 'fate_thread', t0: 0.14, t1: 0.64, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.35, count: 12, angle: 24 },
        { kind: 'cross_slash', t0: 0.32, t1: 0.78, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.45, count: 12, angle: -22 },
        { kind: 'mirror_shatter', t0: 0.58, t1: 1.0, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.35, count: 14, angle: 0 },
      ],
    },
    {
      id: 'fx_reality_marble', name: '固有结界·心象展开', tag: '剑域', cat: '领域', dur: 1350,
      primary: '#f97316', secondary: '#fde68a',
      startSfx: 'domain_inhale', hitSfx: 'ult_impact', hits: [0.42, 0.78], hitstopMs: 85, shakePower: 13, flashAlpha: 0.24,
      camCue: 'letterbox', decalKind: 'rune', aoeMode: 'all',
      bannerText: '固有结界 · 心象展开',
      layers: [
        { kind: 'banner', t0: 0.02, t1: 0.38, anchor: 'screen', color: 'secondary', ease: 'inOutQuint', scale: 1.0, count: 10, angle: 0 },
        { kind: 'hex_barrier', t0: 0.0, t1: 0.48, anchor: 'screen', color: 'primary', ease: 'outCubic', scale: 1.25, count: 12, angle: 0 },
        { kind: 'gear_clock', t0: 0.16, t1: 0.72, anchor: 'screen', color: 'secondary', ease: 'outCubic', scale: 1.2, count: 10, angle: 0 },
        { kind: 'blade_rain', t0: 0.34, t1: 0.90, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.4, count: 16, angle: 18 },
        { kind: 'rift', t0: 0.58, t1: 1.0, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.35, count: 12, angle: -10 },
      ],
    },
    {
      id: 'fx_excalibur_pillar', name: '圣剑·誓约光柱', tag: '剑域', cat: '神圣', dur: 1320,
      primary: '#facc15', secondary: '#fffbeb',
      startSfx: 'beam_charge_fire', hitSfx: 'ult_impact', hits: [0.46, 0.78], hitstopMs: 90, shakePower: 14, flashAlpha: 0.26,
      styleFilter: 'holy', camCue: 'letterbox', decalKind: 'scorch', aoeMode: 'row',
      bannerText: '圣剑 · 誓约光柱',
      layers: [
        { kind: 'charge_sigil', t0: 0.0, t1: 0.40, anchor: 'caster', color: 'primary', ease: 'outBack', scale: 1.35, count: 12, angle: 0 },
        { kind: 'banner', t0: 0.04, t1: 0.40, anchor: 'screen', color: 'secondary', ease: 'inOutQuint', scale: 1.0, count: 10, angle: 0 },
        { kind: 'holy_pillar', t0: 0.34, t1: 0.92, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.45, count: 16, angle: 0 },
        { kind: 'beam', t0: 0.38, t1: 0.84, anchor: 'caster_to_target', color: 'secondary', ease: 'outExpo', scale: 1.5, count: 12, angle: 0 },
        { kind: 'star_fall', t0: 0.56, t1: 1.0, anchor: 'screen', color: 'secondary', ease: 'outExpo', scale: 1.15, count: 14, angle: 0 },
      ],
    },
    {
      id: 'fx_singularity_collapse', name: '重力黑洞·奇点坍缩', tag: '空间', cat: '星界', dur: 1280,
      primary: '#7c3aed', secondary: '#e9d5ff',
      startSfx: 'domain_inhale', hitSfx: 'ult_impact', hits: [0.54, 0.84], hitstopMs: 85, shakePower: 14, flashAlpha: 0.24,
      camCue: 'zoom_hit', decalKind: 'rift', aoeMode: 'adjacent',
      bannerText: '重力黑洞 · 奇点坍缩',
      layers: [
        { kind: 'banner', t0: 0.04, t1: 0.38, anchor: 'screen', color: 'secondary', ease: 'inOutQuint', scale: 1.0, count: 10, angle: 0 },
        { kind: 'void_pull', t0: 0.0, t1: 0.56, anchor: 'target', color: 'primary', ease: 'inOutQuint', scale: 1.45, count: 16, angle: 0 },
        { kind: 'vortex', t0: 0.22, t1: 0.78, anchor: 'target', color: 'primary', ease: 'outCubic', scale: 1.4, count: 14, angle: 0 },
        { kind: 'rift', t0: 0.48, t1: 0.92, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.35, count: 12, angle: 15 },
        { kind: 'burst', t0: 0.62, t1: 1.0, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.45, count: 16, angle: 0 },
      ],
    },
    {
      id: 'fx_matrix_breach', name: '数据流·矩阵入侵', tag: '赛博', cat: '科技', dur: 1080,
      primary: '#10b981', secondary: '#6ee7b7',
      startSfx: 'magic_chime', hitSfx: 'thunder_crack_boom', hits: [0.36, 0.72], hitstopMs: 65, shakePower: 9, flashAlpha: 0.20,
      styleFilter: 'cyber', camCue: 'zoom_hit', decalKind: 'crack',
      bannerText: '数据流 · 矩阵入侵',
      layers: [
        { kind: 'banner', t0: 0.02, t1: 0.36, anchor: 'screen', color: 'secondary', ease: 'inOutQuint', scale: 1.0, count: 10, angle: 0 },
        { kind: 'glitch_matrix', t0: 0.0, t1: 0.58, anchor: 'screen', color: 'primary', ease: 'outCubic', scale: 1.2, count: 14, angle: 0 },
        { kind: 'crosshair_lock', t0: 0.16, t1: 0.62, anchor: 'target', color: 'secondary', ease: 'outBack', scale: 1.25, count: 10, angle: 0 },
        { kind: 'laser_grid', t0: 0.34, t1: 0.84, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.35, count: 14, angle: 0 },
        { kind: 'bolt', t0: 0.54, t1: 1.0, anchor: 'caster_to_target', color: 'secondary', ease: 'outExpo', scale: 1.3, count: 12, angle: 0 },
      ],
    },
    {
      id: 'fx_sonic_resonance', name: '声波·音环共振', tag: '音律', cat: '音波', dur: 1020,
      primary: '#06b6d4', secondary: '#e0f2fe',
      startSfx: 'guitar_shred', hitSfx: 'buff_bell', hits: [0.32, 0.66], hitstopMs: 55, shakePower: 10, flashAlpha: 0.18,
      bannerText: '声波 · 音环共振',
      layers: [
        { kind: 'banner', t0: 0.02, t1: 0.36, anchor: 'screen', color: 'secondary', ease: 'inOutQuint', scale: 1.0, count: 10, angle: 0 },
        { kind: 'note_pulse', t0: 0.0, t1: 0.62, anchor: 'caster_to_target', color: 'primary', ease: 'outCubic', scale: 1.3, count: 14, angle: 0 },
        { kind: 'sound_ring', t0: 0.20, t1: 0.82, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.45, count: 14, angle: 0 },
        { kind: 'ring', t0: 0.44, t1: 0.96, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.45, count: 12, angle: 0 },
        { kind: 'burst', t0: 0.58, t1: 1.0, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.3, count: 14, angle: 0 },
      ],
    },
    {
      id: 'fx_thorn_bind', name: '荆棘·藤蔓缠绕', tag: '自然', cat: '自然', dur: 1060,
      primary: '#22c55e', secondary: '#f43f5e',
      startSfx: 'parry_clang', hitSfx: 'slash_heavy', hits: [0.36, 0.70], hitstopMs: 65, shakePower: 10, flashAlpha: 0.18,
      bannerText: '荆棘 · 藤蔓缠绕',
      layers: [
        { kind: 'banner', t0: 0.04, t1: 0.38, anchor: 'screen', color: 'secondary', ease: 'inOutQuint', scale: 1.0, count: 10, angle: 0 },
        { kind: 'circle', t0: 0.0, t1: 0.52, anchor: 'target', color: 'primary', ease: 'outBack', scale: 1.35, count: 12, angle: 0 },
        { kind: 'fate_thread', t0: 0.18, t1: 0.78, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.4, count: 14, angle: 18 },
        { kind: 'petal_storm', t0: 0.36, t1: 0.94, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.25, count: 16, angle: -15 },
        { kind: 'burst', t0: 0.58, t1: 1.0, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.3, count: 14, angle: 0 },
      ],
    },
    {
      id: 'fx_venom_spores', name: '剧毒·孢子爆散', tag: '自然', cat: '剧毒', dur: 1080,
      primary: '#84cc16', secondary: '#a855f7',
      startSfx: 'gravity_hum', hitSfx: 'slash_heavy', hits: [0.38, 0.74], hitstopMs: 60, shakePower: 10, flashAlpha: 0.20,
      bannerText: '剧毒 · 孢子爆散',
      layers: [
        { kind: 'banner', t0: 0.04, t1: 0.38, anchor: 'screen', color: 'primary', ease: 'inOutQuint', scale: 1.0, count: 10, angle: 0 },
        { kind: 'circle', t0: 0.0, t1: 0.54, anchor: 'target', color: 'secondary', ease: 'outCubic', scale: 1.35, count: 12, angle: 0 },
        { kind: 'danmaku', t0: 0.20, t1: 0.80, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.4, count: 16, angle: 0 },
        { kind: 'vortex', t0: 0.34, t1: 0.86, anchor: 'target', color: 'secondary', ease: 'outCubic', scale: 1.3, count: 14, angle: 0 },
        { kind: 'burst', t0: 0.56, t1: 1.0, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.4, count: 16, angle: 0 },
      ],
    },
    {
      id: 'fx_meteor_shower', name: '流星雨·天体陨落', tag: '天体', cat: '星界', dur: 1260,
      primary: '#f97316', secondary: '#fef08a',
      startSfx: 'beam_charge_fire', hitSfx: 'ult_impact', hits: [0.40, 0.76], hitstopMs: 80, shakePower: 14, flashAlpha: 0.24,
      camCue: 'letterbox', hitReact: 'launch', decalKind: 'scorch', aoeMode: 'all',
      bannerText: '流星雨 · 天体陨落',
      layers: [
        { kind: 'charge_sigil', t0: 0.0, t1: 0.34, anchor: 'screen', color: 'secondary', ease: 'outCubic', scale: 1.2, count: 10, angle: 0 },
        { kind: 'banner', t0: 0.04, t1: 0.38, anchor: 'screen', color: 'primary', ease: 'inOutQuint', scale: 1.0, count: 10, angle: 0 },
        { kind: 'star_fall', t0: 0.16, t1: 0.72, anchor: 'screen', color: 'secondary', ease: 'outExpo', scale: 1.3, count: 16, angle: 28 },
        { kind: 'meteor', t0: 0.30, t1: 0.86, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.45, count: 14, angle: 28 },
        { kind: 'burst', t0: 0.58, t1: 1.0, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.45, count: 16, angle: 0 },
      ],
    },
    {
      id: 'fx_soul_chain_pierce', name: '灵魂锁链·贯穿', tag: '束缚', cat: '灵魂', dur: 1100,
      primary: '#a855f7', secondary: '#38bdf8',
      startSfx: 'parry_clang', hitSfx: 'slash_heavy', hits: [0.34, 0.72], hitstopMs: 75, shakePower: 11, flashAlpha: 0.22,
      bannerText: '灵魂锁链 · 贯穿',
      layers: [
        { kind: 'banner', t0: 0.04, t1: 0.38, anchor: 'screen', color: 'secondary', ease: 'inOutQuint', scale: 1.0, count: 10, angle: 0 },
        { kind: 'rune_array', t0: 0.0, t1: 0.50, anchor: 'target', color: 'primary', ease: 'outBack', scale: 1.3, count: 12, angle: 0 },
        { kind: 'fate_thread', t0: 0.18, t1: 0.72, anchor: 'caster_to_target', color: 'primary', ease: 'outExpo', scale: 1.35, count: 12, angle: 0 },
        { kind: 'chain_arc', t0: 0.34, t1: 0.84, anchor: 'caster_to_target', color: 'secondary', ease: 'outExpo', scale: 1.35, count: 12, angle: 0 },
        { kind: 'holy_lance', t0: 0.52, t1: 1.0, anchor: 'caster_to_target', color: 'secondary', ease: 'outExpo', scale: 1.4, count: 12, angle: 0 },
      ],
    },
    {
      id: 'fx_phantom_butterfly', name: '幻蝶散华·迷梦', tag: '幻梦', cat: '幻术', dur: 1160,
      primary: '#ec4899', secondary: '#c084fc',
      startSfx: 'magic_chime', hitSfx: 'buff_bell', hits: [0.38, 0.74], hitstopMs: 60, shakePower: 9, flashAlpha: 0.20,
      bannerText: '幻蝶散华 · 迷梦',
      layers: [
        { kind: 'banner', t0: 0.04, t1: 0.38, anchor: 'screen', color: 'primary', ease: 'inOutQuint', scale: 1.0, count: 10, angle: 0 },
        { kind: 'phantom_echo', t0: 0.0, t1: 0.56, anchor: 'target', color: 'secondary', ease: 'outCubic', scale: 1.35, count: 12, angle: 0 },
        { kind: 'sakura_vortex', t0: 0.20, t1: 0.78, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.35, count: 16, angle: 0 },
        { kind: 'petal_storm', t0: 0.36, t1: 0.96, anchor: 'screen', color: 'secondary', ease: 'outExpo', scale: 1.25, count: 16, angle: 16 },
        { kind: 'mirror_shatter', t0: 0.58, t1: 1.0, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.25, count: 14, angle: 0 },
      ],
    },
    {
      id: 'fx_crimson_tsukuyomi', name: '红月降临·月读', tag: '幻梦', cat: '领域', dur: 1320,
      primary: '#dc2626', secondary: '#fca5a5',
      startSfx: 'timestop_bass', hitSfx: 'ult_impact', hits: [0.44, 0.80], hitstopMs: 90, shakePower: 13, flashAlpha: 0.25,
      styleFilter: 'manga', camCue: 'letterbox', decalKind: 'rift', aoeMode: 'all',
      bannerText: '红月降临 · 月读',
      layers: [
        { kind: 'timestop', t0: 0.0, t1: 0.34, anchor: 'screen', color: 'primary', ease: 'outCubic', scale: 1.2, count: 10, angle: 0 },
        { kind: 'banner', t0: 0.04, t1: 0.40, anchor: 'screen', color: 'secondary', ease: 'inOutQuint', scale: 1.0, count: 10, angle: 0 },
        { kind: 'blood_moon', t0: 0.10, t1: 0.78, anchor: 'screen', color: 'primary', ease: 'outCubic', scale: 1.4, count: 12, angle: 0 },
        { kind: 'cross_slash', t0: 0.38, t1: 0.82, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.4, count: 12, angle: 22 },
        { kind: 'blood_lotus', t0: 0.54, t1: 1.0, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.35, count: 14, angle: 0 },
      ],
    },
    {
      id: 'cn_wanjian_jue', name: '国风剑诀·万剑诛仙', tag: '仙侠', cat: '仙侠', dur: 1180,
      primary: '#10b981', secondary: '#fef08a',
      startSfx: 'iaijutsu_draw', hitSfx: 'blade_unsheathe_flash', hits: [0.36, 0.62, 0.84], hitstopMs: 80, shakePower: 11, flashAlpha: 0.22,
      styleFilter: 'ink', camCue: 'dash_pan', hitReact: 'slice_ghost', decalKind: 'crack', aoeMode: 'row',
      bannerText: '太极剑诀 · 万剑归宗',
      layers: [
        { kind: 'circle', t0: 0.00, t1: 0.44, anchor: 'caster', color: 'secondary', ease: 'outBack', scale: 1.08, count: 8, angle: 0 },
        { kind: 'banner', t0: 0.02, t1: 0.38, anchor: 'screen', color: 'secondary', ease: 'inOutQuint', scale: 1.0, count: 12, angle: 0 },
        { kind: 'bagua_palm', t0: 0.0, t1: 0.52, anchor: 'target', color: 'primary', ease: 'outCubic', scale: 1.2, count: 10, angle: 0 },
        { kind: 'sword_array', t0: 0.14, t1: 0.94, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.25, count: 12, angle: 0 },
        { kind: 'burst', t0: 0.60, t1: 1.0, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.15, count: 22, angle: 0 },
        { kind: 'impact_flash', t0: 0.56, t1: 0.84, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.18, count: 16, angle: 0 },
      ],
    },
    {
      id: 'cn_talisman_seal', name: '天师符阵·镇魂敕令', tag: '仙侠', cat: '仙侠', dur: 1120,
      primary: '#ef4444', secondary: '#fde047',
      startSfx: 'magic_chime', hitSfx: 'manga_taiko', hits: [0.42, 0.76], hitstopMs: 80, shakePower: 11, flashAlpha: 0.22,
      styleFilter: 'ink', camCue: 'zoom_hit', decalKind: 'rune',
      bannerText: '天师敕令 · 镇魂封魔',
      layers: [
        { kind: 'energy_gather', t0: 0.00, t1: 0.32, anchor: 'caster', color: 'secondary', ease: 'inExpo', scale: 0.96, count: 12, angle: 0 },
        { kind: 'banner', t0: 0.02, t1: 0.38, anchor: 'screen', color: 'secondary', ease: 'inOutQuint', scale: 1.0, count: 12, angle: 0 },
        { kind: 'talisman_seal', t0: 0.08, t1: 0.92, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.22, count: 10, angle: 0 },
        { kind: 'rune_array', t0: 0.24, t1: 0.86, anchor: 'target', color: 'secondary', ease: 'outCubic', scale: 1.15, count: 10, angle: 0 },
        { kind: 'ring', t0: 0.62, t1: 1.0, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.25, count: 14, angle: 0 },
        { kind: 'impact_flash', t0: 0.58, t1: 0.86, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.20, count: 16, angle: 0 },
      ],
    },
    {
      id: 'mecha_itano_circus', name: '板野马戏·全弹齐射', tag: '机甲', cat: '机甲', dur: 1220,
      primary: '#f97316', secondary: '#fef08a',
      startSfx: 'gun_burst', hitSfx: 'ult_impact', hits: [0.34, 0.56, 0.78, 0.92], hitstopMs: 75, shakePower: 13, flashAlpha: 0.24,
      styleFilter: 'cyber', camCue: 'dash_pan', decalKind: 'scorch', aoeMode: 'row',
      bannerText: '全弹发射 · ITANO CIRCUS',
      layers: [
        { kind: 'banner', t0: 0.02, t1: 0.36, anchor: 'screen', color: 'secondary', ease: 'inOutQuint', scale: 1.0, count: 12, angle: 0 },
        { kind: 'crosshair_lock', t0: 0.0, t1: 0.40, anchor: 'target', color: 'primary', ease: 'outCubic', scale: 1.15, count: 10, angle: 0 },
        { kind: 'macross_missiles', t0: 0.10, t1: 0.96, anchor: 'from_to', color: 'primary', ease: 'linear', scale: 1.2, count: 10, angle: 0 },
        { kind: 'decal', t0: 0.64, t1: 1.0, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.15, count: 10, angle: 0 },
        { kind: 'impact_flash', t0: 0.56, t1: 0.82, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.25, count: 18, angle: 0 },
        { kind: 'smoke_puff', t0: 0.66, t1: 1.00, anchor: 'target', color: 'accent', ease: 'outExpo', scale: 1.22, count: 16, angle: 0 },
      ],
    },
    {
      id: 'mecha_funnel_barrage', name: '浮游炮阵·全向集火', tag: '机甲', cat: '机甲', dur: 1140,
      primary: '#22d3ee', secondary: '#f43f5e',
      startSfx: 'beam_charge_fire', hitSfx: 'thunder_crack_boom', hits: [0.34, 0.62, 0.84], hitstopMs: 80, shakePower: 12, flashAlpha: 0.22,
      bannerText: '浮游炮展开 · 全向集火',
      layers: [
        { kind: 'crosshair_lock', t0: 0.00, t1: 0.38, anchor: 'target', color: 'secondary', ease: 'outCubic', scale: 1.12, count: 10, angle: 0 },
        { kind: 'banner', t0: 0.02, t1: 0.36, anchor: 'screen', color: 'primary', ease: 'inOutQuint', scale: 1.0, count: 12, angle: 0 },
        { kind: 'funnel_bits', t0: 0.06, t1: 0.94, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.22, count: 8, angle: 0 },
        { kind: 'laser_grid', t0: 0.36, t1: 0.88, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.15, count: 16, angle: 12 },
        { kind: 'burst', t0: 0.64, t1: 1.0, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.2, count: 22, angle: 0 },
        { kind: 'impact_flash', t0: 0.60, t1: 0.86, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.22, count: 16, angle: 0 },
      ],
    },
    // ==================== 二创基础通用模板 ====================
    {
      id: 'base_fireball', name: '基础·烈焰爆球', tag: '通用', cat: '基础', dur: 880,
      primary: '#f97316', secondary: '#fef08a',
      startSfx: 'gravity_hum', hitSfx: 'flame_roar_burst', hits: [0.58], hitstopMs: 65, shakePower: 10, flashAlpha: 0.18,
      layers: [
        { kind: 'energy_gather', t0: 0.0, t1: 0.34, anchor: 'caster', color: 'primary', ease: 'inExpo', scale: 0.95, count: 12, angle: 0 },
        { kind: 'orb_shot', t0: 0.16, t1: 0.64, anchor: 'from_to', color: 'primary', ease: 'outExpo', scale: 1.15, count: 14, angle: 18 },
        { kind: 'flame_burst', t0: 0.52, t1: 1.0, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.25, count: 16, angle: 0 },
        { kind: 'impact_flash', t0: 0.54, t1: 0.80, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.1, count: 16, angle: 15 },
        { kind: 'smoke_puff', t0: 0.64, t1: 1.00, anchor: 'target', color: 'accent', ease: 'outExpo', scale: 1.15, count: 14, angle: 0 },
      ],
    },
    {
      id: 'base_ice_lance', name: '基础·冰晶穿刺', tag: '通用', cat: '基础', dur: 840,
      primary: '#22d3ee', secondary: '#ecfeff',
      startSfx: 'magic_chime', hitSfx: 'ice_crystal_shatter', hits: [0.46, 0.68], hitstopMs: 60, shakePower: 9, flashAlpha: 0.16,
      hitReact: 'freeze_lock', decalKind: 'shard',
      layers: [
        { kind: 'energy_gather', t0: 0.0, t1: 0.32, anchor: 'caster', color: 'primary', ease: 'inExpo', scale: 0.9, count: 10, angle: 0 },
        { kind: 'pierce_thrust', t0: 0.20, t1: 0.62, anchor: 'from_to', color: 'primary', ease: 'outExpo', scale: 1.2, count: 12, angle: 0 },
        { kind: 'ice_spikes', t0: 0.44, t1: 1.0, anchor: 'target', color: 'primary', ease: 'outBack', scale: 1.25, count: 14, angle: 0 },
        { kind: 'impact_flash', t0: 0.46, t1: 0.72, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.0, count: 14, angle: 0 },
        { kind: 'ring', t0: 0.52, t1: 0.98, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.28, count: 12, angle: 0 },
      ],
    },
    {
      id: 'base_heavy_slam', name: '基础·裂地重锤', tag: '通用', cat: '基础', dur: 920,
      primary: '#f59e0b', secondary: '#fef3c7',
      startSfx: 'gravity_hum', hitSfx: 'manga_taiko', hits: [0.48], hitstopMs: 85, shakePower: 13, flashAlpha: 0.22,
      styleFilter: 'manga', camCue: 'zoom_hit', hitReact: 'launch', decalKind: 'crack',
      layers: [
        { kind: 'aura_rise', t0: 0.0, t1: 0.42, anchor: 'caster', color: 'primary', ease: 'outExpo', scale: 1.0, count: 12, angle: 0 },
        { kind: 'ground_crack', t0: 0.42, t1: 1.0, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.3, count: 16, angle: 0 },
        { kind: 'impact_flash', t0: 0.44, t1: 0.72, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.25, count: 18, angle: 12 },
        { kind: 'ring', t0: 0.46, t1: 0.96, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.45, count: 14, angle: 0 },
        { kind: 'smoke_puff', t0: 0.54, t1: 1.00, anchor: 'target', color: 'accent', ease: 'outExpo', scale: 1.24, count: 16, angle: 0 },
      ],
    },
    {
      id: 'base_holy_heal', name: '基础·圣光愈合', tag: '通用', cat: '基础', dur: 940,
      primary: '#34d399', secondary: '#fef9c3',
      startSfx: 'holy_harp_mend', hitSfx: 'buff_bell', hits: [0.50], hitstopMs: 0, shakePower: 0, flashAlpha: 0.08,
      layers: [
        { kind: 'energy_gather', t0: 0.00, t1: 0.32, anchor: 'target', color: 'secondary', ease: 'inExpo', scale: 0.92, count: 10, angle: 0 },
        { kind: 'circle', t0: 0.0, t1: 0.76, anchor: 'target', color: 'primary', ease: 'outBack', scale: 1.05, count: 6, angle: 0 },
        { kind: 'heal_motes', t0: 0.08, t1: 1.0, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.2, count: 16, angle: 0 },
        { kind: 'aura_rise', t0: 0.20, t1: 0.92, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 0.95, count: 10, angle: 0 },
        { kind: 'ring', t0: 0.46, t1: 0.98, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.25, count: 12, angle: 0 },
      ],
    },
    {
      id: 'base_aegis_guard', name: '基础·守护光穹', tag: '通用', cat: '基础', dur: 860,
      primary: '#38bdf8', secondary: '#e0f2fe',
      startSfx: 'buff_bell', hitSfx: 'parry_clang', hits: [0.42], hitstopMs: 0, shakePower: 0, flashAlpha: 0.08,
      layers: [
        { kind: 'circle', t0: 0.00, t1: 0.46, anchor: 'caster', color: 'secondary', ease: 'outBack', scale: 1.08, count: 8, angle: 0 },
        { kind: 'shield_dome', t0: 0.04, t1: 0.96, anchor: 'caster', color: 'primary', ease: 'outBack', scale: 1.2, count: 12, angle: 0 },
        { kind: 'ring', t0: 0.16, t1: 0.78, anchor: 'caster', color: 'secondary', ease: 'outExpo', scale: 1.15, count: 12, angle: 0 },
        { kind: 'heal_motes', t0: 0.18, t1: 0.92, anchor: 'caster', color: 'secondary', ease: 'outExpo', scale: 0.9, count: 10, angle: 0 },
        { kind: 'impact_flash', t0: 0.32, t1: 0.62, anchor: 'caster', color: 'secondary', ease: 'outExpo', scale: 0.95, count: 10, angle: 0 },
      ],
    },
    {
      id: 'base_aura_awaken', name: '基础·气焰觉醒', tag: '通用', cat: '基础', dur: 940,
      primary: '#a78bfa', secondary: '#fde047',
      startSfx: 'gravity_hum', hitSfx: 'buff_bell', hits: [0.46], hitstopMs: 45, shakePower: 7, flashAlpha: 0.15,
      layers: [
        { kind: 'energy_gather', t0: 0.0, t1: 0.44, anchor: 'caster', color: 'primary', ease: 'inExpo', scale: 1.1, count: 14, angle: 0 },
        { kind: 'aura_rise', t0: 0.34, t1: 1.0, anchor: 'caster', color: 'primary', ease: 'outExpo', scale: 1.25, count: 14, angle: 0 },
        { kind: 'impact_flash', t0: 0.42, t1: 0.72, anchor: 'caster', color: 'secondary', ease: 'outExpo', scale: 1.1, count: 16, angle: 0 },
        { kind: 'ring', t0: 0.44, t1: 0.94, anchor: 'caster', color: 'secondary', ease: 'outExpo', scale: 1.35, count: 12, angle: 0 },
        { kind: 'burst', t0: 0.54, t1: 0.98, anchor: 'caster', color: 'accent', ease: 'outExpo', scale: 1.18, count: 18, angle: 0 },
      ],
    },
    {
      id: 'base_claw_rend', name: '基础·利爪撕裂', tag: '通用', cat: '基础', dur: 820,
      primary: '#ef4444', secondary: '#fef08a',
      startSfx: 'slash_light', hitSfx: 'slash_heavy', hits: [0.36, 0.62], hitstopMs: 65, shakePower: 10, flashAlpha: 0.18,
      layers: [
        { kind: 'speed_lines', t0: 0.00, t1: 0.34, anchor: 'from_to', color: 'primary', ease: 'outExpo', scale: 1.05, count: 12, angle: 0 },
        { kind: 'claw_rend', t0: 0.12, t1: 0.68, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.25, count: 14, angle: -10 },
        { kind: 'impact_flash', t0: 0.32, t1: 0.64, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.05, count: 14, angle: 12 },
        { kind: 'claw_rend', t0: 0.44, t1: 0.96, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.3, count: 14, angle: 72 },
        { kind: 'burst', t0: 0.56, t1: 1.0, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.1, count: 18, angle: 0 },
      ],
    },
    {
      id: 'base_whip_lash', name: '基础·光索鞭击', tag: '通用', cat: '基础', dur: 840,
      primary: '#ec4899', secondary: '#fdf2f8',
      startSfx: 'slash_light', hitSfx: 'parry_clang', hits: [0.46], hitstopMs: 55, shakePower: 8, flashAlpha: 0.14,
      layers: [
        { kind: 'energy_gather', t0: 0.00, t1: 0.26, anchor: 'caster', color: 'secondary', ease: 'inExpo', scale: 0.85, count: 10, angle: 0 },
        { kind: 'whip_lash', t0: 0.08, t1: 0.78, anchor: 'from_to', color: 'primary', ease: 'outExpo', scale: 1.18, count: 16, angle: 0 },
        { kind: 'impact_flash', t0: 0.40, t1: 0.76, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.05, count: 14, angle: 20 },
        { kind: 'smoke_puff', t0: 0.46, t1: 1.0, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.0, count: 12, angle: 0 },
        { kind: 'ring', t0: 0.48, t1: 0.96, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.20, count: 12, angle: 0 },
      ],
    },
    {
      id: 'base_curse_mist', name: '基础·暗雾侵蚀', tag: '通用', cat: '基础', dur: 960,
      primary: '#9333ea', secondary: '#a3e635',
      startSfx: 'debuff_tick', hitSfx: 'void_devour_thump', hits: [0.52], hitstopMs: 35, shakePower: 4, flashAlpha: 0.08,
      layers: [
        { kind: 'circle', t0: 0.00, t1: 0.48, anchor: 'target', color: 'accent', ease: 'outBack', scale: 1.08, count: 8, angle: 0 },
        { kind: 'curse_mists', t0: 0.04, t1: 1.0, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.25, count: 16, angle: 0 },
        { kind: 'smoke_puff', t0: 0.14, t1: 0.88, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.1, count: 12, angle: 0 },
        { kind: 'orbit_orbs', t0: 0.12, t1: 0.92, anchor: 'target', color: 'secondary', ease: 'linear', scale: 0.95, count: 12, angle: 0 },
        { kind: 'ring', t0: 0.46, t1: 0.96, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.22, count: 12, angle: 0 },
      ],
    },
    {
      id: 'base_water_wave', name: '基础·激浪飞溅', tag: '通用', cat: '基础', dur: 880,
      primary: '#0ea5e9', secondary: '#e0f2fe',
      startSfx: 'magic_chime', hitSfx: 'quake_thud', hits: [0.46], hitstopMs: 50, shakePower: 8, flashAlpha: 0.14,
      layers: [
        { kind: 'energy_gather', t0: 0.00, t1: 0.28, anchor: 'caster', color: 'secondary', ease: 'inExpo', scale: 0.90, count: 10, angle: 0 },
        { kind: 'wave_arc', t0: 0.06, t1: 0.62, anchor: 'from_to', color: 'primary', ease: 'outExpo', scale: 1.15, count: 14, angle: 0 },
        { kind: 'water_splash', t0: 0.36, t1: 1.0, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.25, count: 16, angle: 0 },
        { kind: 'ring', t0: 0.44, t1: 0.92, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.25, count: 12, angle: 0 },
        { kind: 'impact_flash', t0: 0.40, t1: 0.68, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.08, count: 14, angle: 0 },
      ],
    },
    {
      id: 'base_chain_seal', name: '基础·锁链束缚', tag: '通用', cat: '基础', dur: 940,
      primary: '#f59e0b', secondary: '#fef08a',
      startSfx: 'parry_clang', hitSfx: 'shield_break', hits: [0.48], hitstopMs: 65, shakePower: 9, flashAlpha: 0.16,
      layers: [
        { kind: 'chain_arc', t0: 0.08, t1: 0.52, anchor: 'from_to', color: 'primary', ease: 'outExpo', scale: 1.08, count: 12, angle: 0 },
        { kind: 'circle', t0: 0.0, t1: 0.84, anchor: 'target', color: 'primary', ease: 'outBack', scale: 1.1, count: 6, angle: 0 },
        { kind: 'chain_bind', t0: 0.14, t1: 1.0, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.22, count: 14, angle: 0 },
        { kind: 'impact_flash', t0: 0.44, t1: 0.78, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.0, count: 14, angle: 0 },
        { kind: 'ring', t0: 0.50, t1: 0.98, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.26, count: 12, angle: 0 },
      ],
    },
    {
      id: 'base_feather_blessing', name: '基础·圣羽降临', tag: '通用', cat: '基础', dur: 980,
      primary: '#fbbf24', secondary: '#fffbeb',
      startSfx: 'holy_harp_mend', hitSfx: 'buff_bell', hits: [0.52], hitstopMs: 0, shakePower: 0, flashAlpha: 0.08,
      layers: [
        { kind: 'circle', t0: 0.00, t1: 0.52, anchor: 'target', color: 'secondary', ease: 'outBack', scale: 1.05, count: 8, angle: 0 },
        { kind: 'aura_rise', t0: 0.04, t1: 0.86, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.05, count: 12, angle: 0 },
        { kind: 'feather_drift', t0: 0.08, t1: 1.0, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.2, count: 16, angle: 0 },
        { kind: 'heal_motes', t0: 0.18, t1: 0.96, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.1, count: 14, angle: 0 },
        { kind: 'ring', t0: 0.48, t1: 0.98, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.25, count: 12, angle: 0 },
      ],
    },
    // ==================== 3D 空间立体 / 黑棺立方预设（支持一键换色与积木拆分二创） ====================
    {
      id: 'bleach_kurohitsugi',
      tag: '斩魂',
      name: '破道之九十·黑棺立方',
      cat: '领域',
      dur: 1360,
      primary: '#7c3aed',
      secondary: '#e9d5ff',
      startSfx: 'gravity_hum',
      hitSfx: 'ult_impact',
      sfxPitch: 0.86,
      sfxVol: 1.15,
      hits: [0.38, 0.78],
      hitstopMs: 95,
      shakePower: 14,
      flashAlpha: 0.24,
      layers: [
        { kind: 'timestop', t0: 0.0, t1: 0.24, anchor: 'full', color: 'primary', ease: 'linear', scale: 1.0, count: 1, angle: 0 },
        { kind: 'gravity_collapse', t0: 0.08, t1: 0.72, anchor: 'target', color: 'primary', ease: 'inExpo', scale: 1.18, count: 14, angle: 0 },
        { kind: 'cube_coffin', t0: 0.06, t1: 0.98, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.32, count: 12, angle: 0 },
        { kind: 'blade_cross_seal', t0: 0.60, t1: 1.0, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.24, count: 10, angle: 0 },
        { kind: 'banner', t0: 0.02, t1: 0.56, anchor: 'full', color: 'secondary', ease: 'outExpo', scale: 1.0, count: 1, angle: 0, text: '破道之九十 · 黑棺' },
      ],
    },
    {
      id: 'prism_seal_prison',
      tag: '空间',
      name: '立体晶牢·六棱封印',
      cat: '领域',
      dur: 1120,
      primary: '#38bdf8',
      secondary: '#e0f2fe',
      startSfx: 'magic_chime',
      hitSfx: 'chain_rattle_bind',
      sfxPitch: 1.05,
      sfxVol: 1.0,
      hits: [0.42, 0.76],
      hitstopMs: 65,
      shakePower: 9,
      flashAlpha: 0.16,
      layers: [
        { kind: 'circle', t0: 0.0, t1: 0.82, anchor: 'target', color: 'primary', ease: 'outBack', scale: 1.15, count: 6, angle: 0 },
        { kind: 'prism_cage', t0: 0.08, t1: 0.96, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.24, count: 12, angle: 0 },
        { kind: 'chain_bind', t0: 0.34, t1: 0.98, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.12, count: 12, angle: 0 },
        { kind: 'impact_flash', t0: 0.42, t1: 0.72, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.15, count: 14, angle: 0 },
        { kind: 'ring', t0: 0.56, t1: 1.00, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.32, count: 14, angle: 0 },
      ],
    },
    {
      id: 'octa_core_burst',
      tag: '空间',
      name: '多面晶核·次元坍缩',
      cat: '星界',
      dur: 1180,
      primary: '#818cf8',
      secondary: '#f472b6',
      startSfx: 'energy_charge_up',
      hitSfx: 'ult_impact',
      sfxPitch: 0.96,
      sfxVol: 1.08,
      hits: [0.54, 0.82],
      hitstopMs: 80,
      shakePower: 12,
      flashAlpha: 0.2,
      layers: [
        { kind: 'polyhedron_core', t0: 0.02, t1: 0.78, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.25, count: 12, angle: 0 },
        { kind: 'gravity_collapse', t0: 0.18, t1: 0.96, anchor: 'target', color: 'secondary', ease: 'inExpo', scale: 1.22, count: 14, angle: 0 },
        { kind: 'blade_cross_seal', t0: 0.56, t1: 1.0, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.16, count: 10, angle: 0 },
        { kind: 'impact_flash', t0: 0.52, t1: 0.80, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.32, count: 18, angle: 0 },
        { kind: 'decal', t0: 0.62, t1: 1.00, anchor: 'target', color: 'accent', ease: 'outExpo', scale: 1.25, count: 12, angle: 0 },
      ],
    },
    {
      id: 'fx_blink_flash',
      tag: '空间',
      name: '瞬影闪烁·雷光闪现',
      cat: '时空',
      dur: 760,
      primary: '#facc15',
      secondary: '#fef08a',
      accent: '#f59e0b',
      startSfx: 'blade_unsheathe_flash',
      hitSfx: 'thunder_crack_boom',
      hits: [0.30, 0.64],
      hitstopMs: 70,
      shakePower: 10,
      flashAlpha: 0.20,
      camCue: 'dash_pan',
      hitReact: 'slice_ghost',
      bannerText: '瞬影闪烁 · 雷光闪现',
      layers: [
        { kind: 'afterimage', t0: 0.00, t1: 0.42, anchor: 'from_to', color: 'primary', ease: 'outExpo', scale: 1.10, count: 10, angle: 0 },
        { kind: 'blink_flash', t0: 0.0, t1: 0.72, anchor: 'from_to', color: 'primary', ease: 'outExpo', scale: 1.28, count: 18, angle: 0 },
        { kind: 'blink_flash', t0: 0.28, t1: 0.96, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.22, count: 16, angle: 24 },
        { kind: 'impact_flash', t0: 0.30, t1: 0.62, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.18, count: 16, angle: 0 },
        { kind: 'burst', t0: 0.56, t1: 1.00, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.15, count: 18, angle: 0 },
      ],
    },
    {
      id: 'naruto_flying_raijin',
      tag: '疾风',
      name: '飞雷神 · 螺旋闪光超轮舞',
      cat: '时空',
      dur: 1280,
      primary: '#facc15',
      secondary: '#38bdf8',
      accent: '#fef08a',
      startSfx: 'iaijutsu_draw',
      hitSfx: 'ult_impact',
      hits: [0.16, 0.34, 0.48, 0.64, 0.80],
      hitstopMs: 95,
      shakePower: 14,
      flashAlpha: 0.30,
      camCue: 'dash_pan',
      hitReact: 'slice_ghost',
      bannerText: '飞雷神 · 螺旋闪光超轮舞',
      layers: [
        { kind: 'banner', t0: 0.02, t1: 0.34, anchor: 'screen', color: 'accent', ease: 'inOutQuint', scale: 1.0, count: 14, angle: 0 },
        { kind: 'parabolic_lob', t0: 0.0, t1: 0.24, anchor: 'from_to', color: 'primary', ease: 'outCubic', scale: 1.18, count: 14, angle: 0 },
        { kind: 'decal', t0: 0.16, t1: 0.68, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.05, count: 10, angle: 0 },
        { kind: 'blink_flash', t0: 0.22, t1: 0.46, anchor: 'from_to', color: 'primary', ease: 'outExpo', scale: 1.28, count: 16, angle: -18 },
        { kind: 'impact_flash', t0: 0.30, t1: 0.52, anchor: 'target', color: 'accent', ease: 'outExpo', scale: 1.18, count: 14, angle: 24 },
        { kind: 'blink_flash', t0: 0.38, t1: 0.62, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.32, count: 16, angle: 26 },
        { kind: 'impact_flash', t0: 0.46, t1: 0.68, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.28, count: 16, angle: -32 },
        { kind: 'spiral_orb', t0: 0.50, t1: 0.72, anchor: 'target', color: 'secondary', ease: 'inExpo', scale: 1.18, count: 18, angle: 0 },
        { kind: 'sphere_detonation', t0: 0.64, t1: 0.94, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.62, count: 26, angle: 0 },
        { kind: 'ring', t0: 0.68, t1: 0.96, anchor: 'target', color: 'accent', ease: 'outExpo', scale: 1.56, count: 14, angle: 0 },
        { kind: 'mirror_shatter', t0: 0.78, t1: 1.0, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.35, count: 14, angle: 0 },
      ],
    },
    {
      id: 'naruto_flying_raijin_rasengan',
      tag: '疾风',
      name: '瞬雷 · 飞雷神螺旋丸',
      cat: '时空',
      dur: 1240,
      primary: '#facc15',
      secondary: '#38bdf8',
      accent: '#fef08a',
      startSfx: 'iaijutsu_draw',
      hitSfx: 'ult_impact',
      hits: [0.18, 0.34, 0.50, 0.68, 0.84],
      hitstopMs: 95,
      shakePower: 14,
      flashAlpha: 0.30,
      camCue: 'dash_pan',
      hitReact: 'slice_ghost',
      bannerText: '瞬雷 · 飞雷神螺旋丸',
      layers: [
        { kind: 'shatter_mirror', t0: 0.0, t1: 0.92, anchor: 'screen', color: 'secondary', ease: 'outExpo', scale: 1.12, count: 14, angle: 0 },
        { kind: 'banner', t0: 0.02, t1: 0.32, anchor: 'screen', color: 'accent', ease: 'inOutQuint', scale: 1.0, count: 14, angle: 0 },
        { kind: 'chain_dash_star', t0: 0.06, t1: 0.62, anchor: 'from_to', color: 'primary', ease: 'outExpo', scale: 1.15, count: 5, angle: 0 },
        { kind: 'decal', t0: 0.22, t1: 0.72, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.05, count: 10, angle: 0 },
        { kind: 'spiral_orb', t0: 0.52, t1: 0.76, anchor: 'target', color: 'secondary', ease: 'inExpo', scale: 1.22, count: 18, angle: 0 },
        { kind: 'sphere_detonation', t0: 0.66, t1: 0.96, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.62, count: 24, angle: 0 },
        { kind: 'ring', t0: 0.70, t1: 0.98, anchor: 'target', color: 'accent', ease: 'outExpo', scale: 1.56, count: 14, angle: 0 },
        { kind: 'mirror_shatter', t0: 0.80, t1: 1.0, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.35, count: 14, angle: 0 },
      ],
    },
    // ---------- 机甲科技通用母版 ----------
    {
      id: 'mecha_trans_am_drive',
      tag: '机甲',
      name: '超载驱动 · 绯红粒子',
      dur: 1480,
      primary: '#ff2e88',
      secondary: '#fff0f6',
      accent: '#22f59e',
      startSfx: 'domain_inhale',
      hitSfx: 'ult_impact',
      hits: [0.28, 0.48, 0.68, 0.86],
      hitstopMs: 95,
      shakePower: 14,
      flashAlpha: 0.34,
      bannerText: 'OVERDRIVE · 绯红超载 300%',
      layers: [
        { kind: 'energy_gather', t0: 0.0, t1: 0.22, anchor: 'caster', color: 'secondary', ease: 'outExpo', scale: 1.16, count: 18, angle: 0 },
        { kind: 'reactor_core_overdrive', t0: 0.04, t1: 0.50, anchor: 'caster', color: 'primary', ease: 'outBack', scale: 1.22, count: 20, angle: 0 },
        { kind: 'sci_fi_hud_reticle', t0: 0.12, t1: 0.48, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.24, count: 14, angle: 0 },
        { kind: 'banner', t0: 0.20, t1: 0.52, anchor: 'screen', color: 'secondary', ease: 'inOutQuint', scale: 1.0, count: 14, angle: 0 },
        { kind: 'energy_wings_spread', t0: 0.28, t1: 0.78, anchor: 'caster', color: 'primary', ease: 'outExpo', scale: 1.22, count: 20, angle: 0 },
        { kind: 'speed_lines', t0: 0.28, t1: 0.62, anchor: 'screen', color: 'primary', ease: 'outExpo', scale: 1.26, count: 22, angle: 0 },
        { kind: 'afterimage', t0: 0.36, t1: 0.74, anchor: 'from_to', color: 'primary', ease: 'outExpo', scale: 1.3, count: 6, angle: 0 },
        { kind: 'laser_grid', t0: 0.46, t1: 0.82, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.34, count: 22, angle: 22 },
        { kind: 'holy_pillar', t0: 0.58, t1: 0.92, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.36, count: 22, angle: 0 },
        { kind: 'dual_beam', t0: 0.64, t1: 0.96, anchor: 'from_to', color: 'primary', ease: 'outExpo', scale: 1.42, count: 24, angle: 0 },
        { kind: 'ring', t0: 0.70, t1: 0.98, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.52, count: 16, angle: 0 },
        { kind: 'burst', t0: 0.76, t1: 1.0, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.32, count: 28, angle: 0 },
      ],
    },
    {
      id: 'mecha_docking_burst',
      tag: '机甲',
      name: '双炉共振 · 浮游合体巨剑',
      dur: 1380,
      primary: '#22f59e',
      secondary: '#a7f3d0',
      accent: '#ff2e88',
      startSfx: 'energy_charge_up',
      hitSfx: 'beam_charge_fire',
      hits: [0.30, 0.56, 0.74, 0.88],
      hitstopMs: 85,
      shakePower: 13,
      flashAlpha: 0.30,
      bannerText: 'TWIN-DRIVE · 双炉合体',
      layers: [
        { kind: 'charge_sigil', t0: 0.0, t1: 0.34, anchor: 'caster', color: 'primary', ease: 'outBack', scale: 1.24, count: 16, angle: 0 },
        { kind: 'reactor_core_overdrive', t0: 0.04, t1: 0.50, anchor: 'caster', color: 'primary', ease: 'outBack', scale: 1.2, count: 18, angle: 0 },
        { kind: 'armor_plate_dock', t0: 0.12, t1: 0.56, anchor: 'caster', color: 'primary', ease: 'outExpo', scale: 1.22, count: 16, angle: 0 },
        { kind: 'funnel_bits', t0: 0.16, t1: 0.60, anchor: 'from_to', color: 'primary', ease: 'outExpo', scale: 1.22, count: 18, angle: 0 },
        { kind: 'banner', t0: 0.20, t1: 0.52, anchor: 'screen', color: 'secondary', ease: 'inOutQuint', scale: 1.0, count: 14, angle: 0 },
        { kind: 'energy_wings_spread', t0: 0.34, t1: 0.82, anchor: 'caster', color: 'primary', ease: 'outExpo', scale: 1.18, count: 18, angle: 0 },
        { kind: 'holy_pillar', t0: 0.48, t1: 0.88, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.42, count: 24, angle: -16 },
        { kind: 'ring', t0: 0.58, t1: 0.94, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.48, count: 16, angle: 0 },
        { kind: 'burst', t0: 0.66, t1: 0.98, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.28, count: 24, angle: 0 },
        { kind: 'decal', t0: 0.70, t1: 1.0, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.26, count: 12, angle: 0 },
      ],
    },
    {
      id: 'mecha_henshin_sequence',
      tag: '机甲',
      name: '机甲着装 · 装甲滑合',
      dur: 1040,
      primary: '#22f59e',
      secondary: '#e2e8f0',
      accent: '#ff3b5c',
      startSfx: 'mech_lock_missile',
      hitSfx: 'parry_clang',
      hits: [0.46, 0.68, 0.86],
      hitstopMs: 55,
      shakePower: 9,
      flashAlpha: 0.26,
      bannerText: 'ARMOR ENGAGE · 机甲着装',
      layers: [
        { kind: 'mecha_wireframe_scan', t0: 0.0, t1: 0.36, anchor: 'caster', color: 'primary', ease: 'outExpo', scale: 1.16, count: 14, angle: 0 },
        { kind: 'armor_plate_dock', t0: 0.12, t1: 0.68, anchor: 'caster', color: 'primary', ease: 'outExpo', scale: 1.22, count: 16, angle: 0 },
        { kind: 'sci_fi_hud_reticle', t0: 0.18, t1: 0.66, anchor: 'caster', color: 'primary', ease: 'outExpo', scale: 1.08, count: 12, angle: 0 },
        { kind: 'banner', t0: 0.22, t1: 0.54, anchor: 'screen', color: 'secondary', ease: 'inOutQuint', scale: 1.0, count: 14, angle: 0 },
        { kind: 'reactor_core_overdrive', t0: 0.38, t1: 0.84, anchor: 'caster', color: 'primary', ease: 'outBack', scale: 1.12, count: 16, angle: 0 },
        { kind: 'energy_wings_spread', t0: 0.48, t1: 0.94, anchor: 'caster', color: 'primary', ease: 'outExpo', scale: 1.16, count: 18, angle: 0 },
        { kind: 'ring', t0: 0.56, t1: 0.96, anchor: 'caster', color: 'secondary', ease: 'outExpo', scale: 1.36, count: 14, angle: 0 },
        { kind: 'sonic_boom', t0: 0.64, t1: 1.0, anchor: 'caster', color: 'secondary', ease: 'outExpo', scale: 1.26, count: 12, angle: 0 },
      ],
    },
    {
      id: 'scifi_orbital_lock',
      tag: '科技',
      name: '科技轨道 · 卫星锁定炮',
      dur: 1320,
      primary: '#38bdf8',
      secondary: '#e0f2fe',
      accent: '#f43f5e',
      startSfx: 'mech_lock_missile',
      hitSfx: 'beam_charge_fire',
      hits: [0.44, 0.76],
      hitstopMs: 75,
      shakePower: 12,
      flashAlpha: 0.28,
      bannerText: 'ORBITAL LOCK · 轨道主炮',
      layers: [
        { kind: 'sci_fi_hud_reticle', t0: 0.0, t1: 0.48, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.26, count: 14, angle: 0 },
        { kind: 'reactor_core_overdrive', t0: 0.06, t1: 0.52, anchor: 'caster', color: 'primary', ease: 'outBack', scale: 1.15, count: 18, angle: 0 },
        { kind: 'banner', t0: 0.16, t1: 0.48, anchor: 'screen', color: 'secondary', ease: 'inOutQuint', scale: 1.0, count: 14, angle: 0 },
        { kind: 'holy_pillar', t0: 0.40, t1: 0.86, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.4, count: 24, angle: 0 },
        { kind: 'ring', t0: 0.58, t1: 0.94, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.48, count: 16, angle: 0 },
        { kind: 'decal', t0: 0.66, t1: 1.0, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.24, count: 12, angle: 0 },
      ],
    },
    {
      id: 'scifi_cyber_overclock',
      tag: '科技',
      name: '科技超频 · 残影突袭',
      dur: 1120,
      primary: '#22d3ee',
      secondary: '#f43f5e',
      accent: '#fde047',
      startSfx: 'wind_sonic_boom',
      hitSfx: 'slash_heavy',
      hits: [0.26, 0.52, 0.78],
      hitstopMs: 65,
      shakePower: 10,
      flashAlpha: 0.24,
      bannerText: 'OVERCLOCK · 超频突袭',
      layers: [
        { kind: 'glitch_matrix', t0: 0.0, t1: 0.38, anchor: 'screen', color: 'primary', ease: 'outExpo', scale: 1.15, count: 18, angle: 0 },
        { kind: 'sci_fi_hud_reticle', t0: 0.06, t1: 0.44, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.14, count: 12, angle: 0 },
        { kind: 'speed_lines', t0: 0.16, t1: 0.58, anchor: 'screen', color: 'primary', ease: 'outExpo', scale: 1.2, count: 20, angle: 0 },
        { kind: 'afterimage', t0: 0.24, t1: 0.74, anchor: 'from_to', color: 'primary', ease: 'outExpo', scale: 1.28, count: 6, angle: 0 },
        { kind: 'laser_grid', t0: 0.44, t1: 0.86, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.3, count: 22, angle: -24 },
        { kind: 'burst', t0: 0.70, t1: 1.0, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.24, count: 24, angle: 0 },
      ],
    },
    // ---------- 通用变身 · 机甲换装 · 特色攻击方式母版（全区通用，零硬编码角色名） ----------
    {
      id: 'magical_girl_henshin',
      tag: '变身',
      name: '星光变身 · 丝带圆环',
      dur: 1120,
      primary: '#f472b6',
      secondary: '#fef08a',
      accent: '#38bdf8',
      startSfx: 'magic_chime',
      hitSfx: 'buff_bell',
      hits: [0.42, 0.76],
      hitstopMs: 48,
      shakePower: 7,
      flashAlpha: 0.24,
      bannerText: 'STARLIGHT BLOOM · 星光变身',
      layers: [
        { kind: 'ribbon_spiral_henshin', t0: 0.0, t1: 0.70, anchor: 'caster', color: 'primary', ease: 'outExpo', scale: 1.22, count: 16, angle: 0 },
        { kind: 'charge_sigil', t0: 0.06, t1: 0.58, anchor: 'caster', color: 'secondary', ease: 'outBack', scale: 1.18, count: 14, angle: 0 },
        { kind: 'banner', t0: 0.16, t1: 0.50, anchor: 'screen', color: 'secondary', ease: 'inOutQuint', scale: 1.0, count: 14, angle: 0 },
        { kind: 'star_fall', t0: 0.28, t1: 0.82, anchor: 'caster', color: 'secondary', ease: 'outExpo', scale: 1.16, count: 16, angle: 0 },
        { kind: 'ring', t0: 0.50, t1: 0.92, anchor: 'caster', color: 'primary', ease: 'outExpo', scale: 1.4, count: 14, angle: 0 },
        { kind: 'burst', t0: 0.64, t1: 1.0, anchor: 'caster', color: 'secondary', ease: 'outExpo', scale: 1.24, count: 20, angle: 0 },
      ],
    },
    {
      id: 'mecha_mode_switch',
      tag: '机甲',
      name: '轻重装切换 · 滑轨换装',
      dur: 980,
      primary: '#38bdf8',
      secondary: '#e2e8f0',
      accent: '#22f59e',
      startSfx: 'mech_lock_missile',
      hitSfx: 'parry_clang',
      hits: [0.38, 0.62, 0.80],
      hitstopMs: 48,
      shakePower: 9,
      flashAlpha: 0.24,
      bannerText: 'MODE SWITCH · 轻重装切换',
      layers: [
        { kind: 'mecha_wireframe_scan', t0: 0.0, t1: 0.34, anchor: 'caster', color: 'primary', ease: 'outExpo', scale: 1.16, count: 14, angle: 0 },
        { kind: 'armor_plate_dock', t0: 0.08, t1: 0.60, anchor: 'caster', color: 'primary', ease: 'outExpo', scale: 1.22, count: 16, angle: 12 },
        { kind: 'banner', t0: 0.14, t1: 0.46, anchor: 'screen', color: 'secondary', ease: 'inOutQuint', scale: 1.0, count: 14, angle: 0 },
        { kind: 'sci_fi_hud_reticle', t0: 0.20, t1: 0.62, anchor: 'caster', color: 'primary', ease: 'outExpo', scale: 1.06, count: 12, angle: 0 },
        { kind: 'energy_wings_spread', t0: 0.34, t1: 0.84, anchor: 'caster', color: 'secondary', ease: 'outExpo', scale: 1.15, count: 16, angle: 0 },
        { kind: 'hex_barrier', t0: 0.44, t1: 0.92, anchor: 'caster', color: 'primary', ease: 'outExpo', scale: 1.24, count: 14, angle: 0 },
        { kind: 'ring', t0: 0.56, t1: 0.94, anchor: 'caster', color: 'secondary', ease: 'outExpo', scale: 1.32, count: 14, angle: 0 },
        { kind: 'sonic_boom', t0: 0.64, t1: 1.0, anchor: 'caster', color: 'secondary', ease: 'outExpo', scale: 1.24, count: 12, angle: 0 },
      ],
    },
    {
      id: 'gunblade_burst',
      tag: '枪刃',
      name: '枪刃魔弹 · 燧发齐射',
      dur: 1100,
      primary: '#f59e0b',
      secondary: '#fffbeb',
      accent: '#ef4444',
      startSfx: 'gun_burst',
      hitSfx: 'ult_impact',
      hits: [0.22, 0.44, 0.68, 0.86],
      hitstopMs: 70,
      shakePower: 11,
      flashAlpha: 0.24,
      bannerText: 'FUSILLADE · 枪刃魔弹齐射',
      layers: [
        { kind: 'crosshair_lock', t0: 0.0, t1: 0.34, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.18, count: 12, angle: 0 },
        { kind: 'muzzle_tracers', t0: 0.10, t1: 0.72, anchor: 'from_to', color: 'primary', ease: 'outExpo', scale: 1.26, count: 24, angle: 0 },
        { kind: 'banner', t0: 0.16, t1: 0.48, anchor: 'screen', color: 'secondary', ease: 'inOutQuint', scale: 1.0, count: 14, angle: 0 },
        { kind: 'blade_cross_seal', t0: 0.38, t1: 0.80, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.2, count: 12, angle: 16 },
        { kind: 'laser_grid', t0: 0.52, t1: 0.90, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.24, count: 18, angle: -18 },
        { kind: 'burst', t0: 0.70, t1: 1.0, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.28, count: 24, angle: 0 },
      ],
    },
    {
      id: 'haro_tactical_panel_strike',
      tag: '机甲',
      name: '四向战术面板 · 浮游齐射',
      dur: 1180,
      primary: '#22f59e',
      secondary: '#ff2e88',
      accent: '#fef08a',
      startSfx: 'mech_lock_missile',
      hitSfx: 'beam_charge_fire',
      hits: [0.34, 0.62, 0.84],
      hitstopMs: 75,
      shakePower: 11,
      flashAlpha: 0.25,
      bannerText: 'TACTICAL OPTION #3 · 浮游齐射',
      layers: [
        { kind: 'tactical_quad_panel', t0: 0.0, t1: 0.54, anchor: 'caster', color: 'primary', ease: 'outBack', scale: 1.16, count: 16, angle: 0 },
        { kind: 'sci_fi_hud_reticle', t0: 0.14, t1: 0.52, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.18, count: 12, angle: 0 },
        { kind: 'banner', t0: 0.16, t1: 0.50, anchor: 'screen', color: 'secondary', ease: 'inOutQuint', scale: 1.0, count: 14, angle: 0 },
        { kind: 'funnel_bits', t0: 0.28, t1: 0.82, anchor: 'from_to', color: 'primary', ease: 'outExpo', scale: 1.24, count: 18, angle: 0 },
        { kind: 'laser_grid', t0: 0.54, t1: 0.92, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.28, count: 18, angle: 18 },
        { kind: 'burst', t0: 0.72, t1: 1.0, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.25, count: 22, angle: 0 },
      ],
    },
    {
      id: 'starlight_breaker_beam',
      tag: '魔炮',
      name: '星光魔炮 · 贯通光束',
      dur: 1320,
      primary: '#f472b6',
      secondary: '#fdf4ff',
      accent: '#fde047',
      startSfx: 'energy_charge_up',
      hitSfx: 'beam_charge_fire',
      hits: [0.38, 0.64, 0.86],
      hitstopMs: 85,
      shakePower: 13,
      flashAlpha: 0.30,
      bannerText: 'STARLIGHT BREAKER · 星光魔炮',
      layers: [
        { kind: 'charge_sigil', t0: 0.0, t1: 0.38, anchor: 'caster', color: 'primary', ease: 'outBack', scale: 1.26, count: 16, angle: 0 },
        { kind: 'energy_gather', t0: 0.04, t1: 0.38, anchor: 'caster', color: 'secondary', ease: 'outExpo', scale: 1.22, count: 20, angle: 0 },
        { kind: 'banner', t0: 0.14, t1: 0.48, anchor: 'screen', color: 'secondary', ease: 'inOutQuint', scale: 1.0, count: 14, angle: 0 },
        { kind: 'dual_beam', t0: 0.34, t1: 0.90, anchor: 'from_to', color: 'primary', ease: 'outExpo', scale: 1.42, count: 24, angle: 0 },
        { kind: 'star_fall', t0: 0.42, t1: 0.92, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.24, count: 16, angle: 0 },
        { kind: 'ring', t0: 0.58, t1: 0.96, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.48, count: 16, angle: 0 },
        { kind: 'burst', t0: 0.70, t1: 1.0, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.32, count: 26, angle: 0 },
      ],
    },
    {
      id: 'ribbon_thorn_bind',
      tag: '束缚',
      name: '缎带荆棘 · 纠缠束缚',
      dur: 1060,
      primary: '#f43f5e',
      secondary: '#fde047',
      accent: '#1e1b4b',
      startSfx: 'chain_rattle_bind',
      hitSfx: 'slash_heavy',
      hits: [0.32, 0.66],
      hitstopMs: 65,
      shakePower: 9,
      flashAlpha: 0.20,
      bannerText: 'RIBBON BIND · 丝带荆棘束缚',
      layers: [
        { kind: 'ribbon_spiral_henshin', t0: 0.0, t1: 0.72, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.18, count: 16, angle: 12 },
        { kind: 'fate_thread', t0: 0.08, t1: 0.74, anchor: 'from_to', color: 'secondary', ease: 'outExpo', scale: 1.2, count: 18, angle: 0 },
        { kind: 'feather_drift', t0: 0.18, t1: 0.86, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.15, count: 14, angle: 0 },
        { kind: 'banner', t0: 0.18, t1: 0.52, anchor: 'screen', color: 'secondary', ease: 'inOutQuint', scale: 1.0, count: 14, angle: 0 },
        { kind: 'chain_bind', t0: 0.40, t1: 0.92, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.22, count: 14, angle: 0 },
        { kind: 'ring', t0: 0.64, t1: 1.0, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.26, count: 12, angle: 0 },
      ],
    },
    {
      id: 'storybook_page_storm',
      tag: '绘本',
      name: '活体绘本 · 残页风暴',
      dur: 1160,
      primary: '#eab308',
      secondary: '#fef3c7',
      accent: '#6366f1',
      startSfx: 'magic_chime',
      hitSfx: 'wind_sonic_boom',
      hits: [0.28, 0.56, 0.82],
      hitstopMs: 65,
      shakePower: 10,
      flashAlpha: 0.22,
      bannerText: 'PAGE STORM · 绘本残页风暴',
      layers: [
        { kind: 'rune_array', t0: 0.0, t1: 0.40, anchor: 'caster', color: 'primary', ease: 'outBack', scale: 1.18, count: 14, angle: 0 },
        { kind: 'storybook_pages', t0: 0.06, t1: 0.80, anchor: 'from_to', color: 'secondary', ease: 'outExpo', scale: 1.2, count: 18, angle: 0 },
        { kind: 'banner', t0: 0.14, t1: 0.48, anchor: 'screen', color: 'secondary', ease: 'inOutQuint', scale: 1.0, count: 14, angle: 0 },
        { kind: 'wind_vortex_dome', t0: 0.26, t1: 0.86, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.28, count: 16, angle: 0 },
        { kind: 'storybook_pages', t0: 0.38, t1: 0.96, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.24, count: 18, angle: 18 },
        { kind: 'burst', t0: 0.70, t1: 1.0, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.22, count: 20, angle: 0 },
      ],
    },
    {
      id: 'clow_card_array',
      tag: '卡牌',
      name: '魔导牌阵 · 封印展开',
      dur: 1120,
      primary: '#f43f5e',
      secondary: '#fde68a',
      accent: '#f59e0b',
      startSfx: 'danmaku_spell_declare',
      hitSfx: 'magic_chime',
      hits: [0.34, 0.70],
      hitstopMs: 65,
      shakePower: 9,
      flashAlpha: 0.24,
      bannerText: 'ARCANA ARRAY · 魔导牌阵封印',
      layers: [
        { kind: 'charge_sigil', t0: 0.0, t1: 0.44, anchor: 'caster', color: 'secondary', ease: 'outBack', scale: 1.2, count: 14, angle: 0 },
        { kind: 'magic_card_array', t0: 0.06, t1: 0.68, anchor: 'caster', color: 'primary', ease: 'outBack', scale: 1.18, count: 10, angle: 0 },
        { kind: 'banner', t0: 0.14, t1: 0.48, anchor: 'screen', color: 'secondary', ease: 'inOutQuint', scale: 1.0, count: 14, angle: 0 },
        { kind: 'magic_card_array', t0: 0.32, t1: 0.90, anchor: 'target', color: 'secondary', ease: 'outBack', scale: 1.25, count: 10, angle: 24 },
        { kind: 'star_fall', t0: 0.50, t1: 0.94, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.18, count: 14, angle: 0 },
        { kind: 'ring', t0: 0.64, t1: 1.0, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.38, count: 14, angle: 0 },
      ],
    },
    {
      id: 'giant_scissor_snip',
      tag: '裁切',
      name: '圣霭巨剪 · 十字剪断',
      dur: 1020,
      primary: '#38bdf8',
      secondary: '#e0f2fe',
      accent: '#818cf8',
      startSfx: 'blade_unsheathe_flash',
      hitSfx: 'slash_heavy',
      hits: [0.44, 0.70],
      hitstopMs: 85,
      shakePower: 11,
      flashAlpha: 0.26,
      bannerText: 'HALLOWED SNIP · 巨剪十字裁断',
      layers: [
        { kind: 'giant_scissor_cross', t0: 0.0, t1: 0.72, anchor: 'target', color: 'primary', ease: 'inExpo', scale: 1.24, count: 16, angle: -10 },
        { kind: 'banner', t0: 0.14, t1: 0.46, anchor: 'screen', color: 'secondary', ease: 'inOutQuint', scale: 1.0, count: 14, angle: 0 },
        { kind: 'blade_cross_seal', t0: 0.34, t1: 0.80, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.22, count: 12, angle: 0 },
        { kind: 'holy_lance', t0: 0.42, t1: 0.84, anchor: 'from_to', color: 'primary', ease: 'outExpo', scale: 1.2, count: 12, angle: 0 },
        { kind: 'ring', t0: 0.54, t1: 0.94, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.38, count: 14, angle: 0 },
        { kind: 'burst', t0: 0.66, t1: 1.0, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.24, count: 22, angle: 0 },
      ],
    },
    {
      id: 'cinder_match_flare',
      tag: '余烬',
      name: '微光火柴 · 灰烬火柱',
      dur: 1180,
      primary: '#f97316',
      secondary: '#fef08a',
      accent: '#991b1b',
      startSfx: 'flame_roar_burst',
      hitSfx: 'ult_impact',
      hits: [0.32, 0.68],
      hitstopMs: 75,
      shakePower: 12,
      flashAlpha: 0.28,
      bannerText: 'CINDER FLARE · 灰烬火柱瞬燃',
      layers: [
        { kind: 'cinder_match_pillar', t0: 0.0, t1: 0.90, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.26, count: 22, angle: 0 },
        { kind: 'banner', t0: 0.16, t1: 0.50, anchor: 'screen', color: 'secondary', ease: 'inOutQuint', scale: 1.0, count: 14, angle: 0 },
        { kind: 'flame_burst', t0: 0.32, t1: 0.84, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.28, count: 22, angle: 0 },
        { kind: 'ring', t0: 0.46, t1: 0.92, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.4, count: 14, angle: 0 },
        { kind: 'smoke_puff', t0: 0.54, t1: 0.98, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.18, count: 14, angle: 0 },
        { kind: 'decal', t0: 0.64, t1: 1.0, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.22, count: 12, angle: 0 },
      ],
    },
  ];

  // 30 组二次元同人语义速配词库（支持自动填 bannerText、关联母版 ID 与速配参数）
  const EXTRA_KEYWORDS = [
    { id: 'kw_magical_girl_henshin', pattern: /魔法少女变身|星光变身|封印解除|满开|变身仪式|契约变身|丝带变身|星环变身|starlight\s*henshin|magical\s*henshin/i, presetId: 'magical_girl_henshin', bannerText: 'STARLIGHT BLOOM · 星光变身', primary: '#f472b6', secondary: '#fef08a', accent: '#38bdf8', shape: 'ribbon_spiral_henshin', startSfx: 'magic_chime', hitSfx: 'buff_bell', hits: [0.42, 0.76], extras: ['banner'] },
    { id: 'kw_mecha_mode_switch', pattern: /轻重装切换|轻装切换|重装切换|滑轨换装|装甲切换|武装换装|形态换装|轻装|重装|换装|构型切换/i, presetId: 'mecha_mode_switch', bannerText: 'MODE SWITCH · 轻重装切换', primary: '#38bdf8', secondary: '#e2e8f0', accent: '#22f59e', shape: 'armor_plate_dock', startSfx: 'mech_lock_missile', hitSfx: 'parry_clang', hits: [0.40, 0.72], extras: ['banner'] },
    { id: 'kw_gunblade_burst', pattern: /魔导铳剑|复合铳剑|铳剑连射|燧发枪阵|燧发齐射|双枪连射|魔弹齐射|终曲齐射|枪刃连击|火枪齐射|魔枪连射/i, presetId: 'gunblade_burst', bannerText: 'FUSILLADE · 枪刃魔弹齐射', primary: '#f59e0b', secondary: '#fffbeb', accent: '#ef4444', shape: 'muzzle_tracers', startSfx: 'gun_burst', hitSfx: 'ult_impact', hits: [0.22, 0.44, 0.68, 0.86], extras: ['banner'] },
    { id: 'kw_haro_tactical_panel', pattern: /四向战术|战术面板|搞事情|球形浮游炮|浮游齐射|战术指令|第三项|辅助球齐射|球形浮游/i, presetId: 'haro_tactical_panel_strike', bannerText: 'TACTICAL OPTION #3 · 浮游齐射', primary: '#22f59e', secondary: '#ff2e88', accent: '#fef08a', shape: 'tactical_quad_panel', startSfx: 'mech_lock_missile', hitSfx: 'beam_charge_fire', hits: [0.34, 0.62, 0.84], extras: ['banner'] },
    { id: 'kw_starlight_breaker', pattern: /星光魔炮|星光爆裂|魔导重炮|粉红魔炮|贯通魔炮|魔力集束炮|光矢贯通|starlight\s*breaker/i, presetId: 'starlight_breaker_beam', bannerText: 'STARLIGHT BREAKER · 星光魔炮', primary: '#f472b6', secondary: '#fdf4ff', accent: '#fde047', shape: 'dual_beam', startSfx: 'energy_charge_up', hitSfx: 'beam_charge_fire', hits: [0.38, 0.64, 0.86], extras: ['charge_sigil', 'banner'] },
    { id: 'kw_ribbon_thorn_bind', pattern: /丝带束缚|缎带束缚|丝带缠绕|缎带缠绕|荆棘束缚|荆棘缠绕|金发缠绕|金发束缚|黑羽束缚|黑羽缠绕|羽刃束缚/i, presetId: 'ribbon_thorn_bind', bannerText: 'RIBBON BIND · 丝带荆棘束缚', primary: '#f43f5e', secondary: '#fde047', accent: '#1e1b4b', shape: 'ribbon_spiral_henshin', startSfx: 'chain_rattle_bind', hitSfx: 'slash_heavy', hits: [0.32, 0.66], extras: ['banner'] },
    { id: 'kw_storybook_page_storm', pattern: /活体绘本|绘本翻页|纸片风暴|残页风暴|书页风暴|童话残页|翻页漩涡|装订残页/i, presetId: 'storybook_page_storm', bannerText: 'PAGE STORM · 绘本残页风暴', primary: '#eab308', secondary: '#fef3c7', accent: '#6366f1', shape: 'storybook_pages', startSfx: 'magic_chime', hitSfx: 'wind_sonic_boom', hits: [0.28, 0.56, 0.82], extras: ['banner'] },
    { id: 'kw_clow_card_array', pattern: /魔导卡牌|卡牌阵列|牌阵展开|卡牌封印|封印牌阵|星辰牌|封印牌|星之牌阵/i, presetId: 'clow_card_array', bannerText: 'ARCANA ARRAY · 魔导牌阵封印', primary: '#f43f5e', secondary: '#fde68a', accent: '#f59e0b', shape: 'magic_card_array', startSfx: 'danmaku_spell_declare', hitSfx: 'magic_chime', hits: [0.34, 0.70], extras: ['banner'] },
    { id: 'kw_giant_scissor_snip', pattern: /巨剪|十字剪断|圣霭裂光|圣霭剪|剪断缝线|裁缝巨剪|剪刃交错|快剪三连/i, presetId: 'giant_scissor_snip', bannerText: 'HALLOWED SNIP · 巨剪十字裁断', primary: '#38bdf8', secondary: '#e0f2fe', accent: '#818cf8', shape: 'giant_scissor_cross', startSfx: 'blade_unsheathe_flash', hitSfx: 'slash_heavy', hits: [0.44, 0.70], extras: ['banner'] },
    { id: 'kw_cinder_match_flare', pattern: /火柴微光|划燃火柴|微光瞬燃|灰烬火柱|余烬火柱|红莲火柱|火柴焰|灰烬瞬燃/i, presetId: 'cinder_match_flare', bannerText: 'CINDER FLARE · 灰烬火柱瞬燃', primary: '#f97316', secondary: '#fef08a', accent: '#991b1b', shape: 'cinder_match_pillar', startSfx: 'flame_roar_burst', hitSfx: 'ult_impact', hits: [0.32, 0.68], extras: ['banner', 'decal'] },
    { id: 'kw_mecha_trans_am', pattern: /trans[\s\-_]?am|绯红超载|高出力超载|三倍速|量子光翼/i, presetId: 'mecha_trans_am_drive', bannerText: 'OVERDRIVE · 绯红超载 300%', primary: '#ff2e88', secondary: '#fff0f6', accent: '#22f59e', shape: 'afterimage', startSfx: 'domain_inhale', hitSfx: 'ult_impact', hits: [0.30, 0.52, 0.70, 0.86], extras: ['banner'] },
    { id: 'kw_mecha_docking', pattern: /双炉合体|双炉共振|全装合体|武装合体|光束巨剑|浮游合体|raiser|docking/i, presetId: 'mecha_docking_burst', bannerText: 'TWIN-DRIVE · 双炉合体', primary: '#22f59e', secondary: '#a7f3d0', accent: '#ff2e88', shape: 'funnel_bits', startSfx: 'energy_charge_up', hitSfx: 'beam_charge_fire', hits: [0.32, 0.64, 0.84], extras: ['banner', 'decal'] },
    { id: 'kw_mecha_henshin', pattern: /机甲着装|着装变身|装甲滑合|外骨骼|mecha\s*henshin|armor\s*engage/i, presetId: 'mecha_henshin_sequence', bannerText: 'ARMOR ENGAGE · 机甲着装', primary: '#22f59e', secondary: '#e2e8f0', accent: '#ff3b5c', shape: 'armor_plate_dock', startSfx: 'mech_lock_missile', hitSfx: 'parry_clang', hits: [0.52, 0.80], extras: ['banner'] },
    { id: 'kw_scifi_orbital_lock', pattern: /轨道锁定|卫星炮|天基锁定|轨道主炮|orbital\s*lock|离子炮/i, presetId: 'scifi_orbital_lock', bannerText: 'ORBITAL LOCK · 轨道主炮', primary: '#38bdf8', secondary: '#e0f2fe', accent: '#f43f5e', shape: 'sci_fi_hud_reticle', startSfx: 'mech_lock_missile', hitSfx: 'beam_charge_fire', hits: [0.44, 0.76], extras: ['banner', 'decal'] },
    { id: 'kw_scifi_cyber_overclock', pattern: /科技超频|神经超频|义体加速|超频突袭|赛博过载|纳米突进|overclock/i, presetId: 'scifi_cyber_overclock', bannerText: 'OVERCLOCK · 超频突袭', primary: '#22d3ee', secondary: '#f43f5e', accent: '#fde047', shape: 'glitch_matrix', startSfx: 'wind_sonic_boom', hitSfx: 'slash_heavy', hits: [0.26, 0.52, 0.78], extras: ['banner'] },
    { id: 'kw_m12_mystic_death', pattern: /直死|魔眼|死线(?!切断)|死点|死线视界/i, presetId: 'fx_mystic_death_lines', bannerText: '直死魔眼 · 死线切割', primary: '#38bdf8', secondary: '#ef4444', accent: '#0f172a', shape: 'cross_slash', startSfx: 'clock_chime_freeze', hitSfx: 'slash_heavy' },
    { id: 'kw_m12_reality_marble', pattern: /固有结界|心象世界|王之军势/i, presetId: 'fx_reality_marble', bannerText: '固有结界 · 心象展开', primary: '#f97316', secondary: '#fde68a', accent: '#7c2d12', shape: 'blade_rain', startSfx: 'magic_chime', hitSfx: 'ult_impact' },
    { id: 'kw_m12_excalibur', pattern: /圣剑|誓约|excalibur|誓约胜利/i, presetId: 'fx_excalibur_pillar', bannerText: '圣剑 · 誓约光柱', primary: '#facc15', secondary: '#fffbeb', accent: '#f59e0b', shape: 'holy_pillar', startSfx: 'beam_charge_fire', hitSfx: 'ult_impact' },
    { id: 'kw_m12_singularity', pattern: /黑洞|奇点|引力|(?:^|[^元])坍缩|重力压制/i, presetId: 'fx_singularity_collapse', bannerText: '重力黑洞 · 奇点坍缩', primary: '#7c3aed', secondary: '#e9d5ff', accent: '#1e1b4b', shape: 'void_pull', startSfx: 'gravity_hum', hitSfx: 'ult_impact' },
    { id: 'kw_m12_matrix', pattern: /黑客|骇入|破解|数据流|矩阵/i, presetId: 'fx_matrix_breach', bannerText: '数据流 · 矩阵入侵', primary: '#10b981', secondary: '#6ee7b7', accent: '#064e3b', shape: 'glitch_matrix', startSfx: 'magic_chime', hitSfx: 'thunder_crack_boom' },
    { id: 'kw_m12_sonic', pattern: /声波|音律|共振|音波/i, presetId: 'fx_sonic_resonance', bannerText: '声波 · 音环共振', primary: '#06b6d4', secondary: '#e0f2fe', accent: '#0e7490', shape: 'sound_ring', startSfx: 'guitar_shred', hitSfx: 'buff_bell' },
    { id: 'kw_m12_thorn', pattern: /荆棘|藤蔓|(?:^|[^色])缠绕/i, presetId: 'fx_thorn_bind', bannerText: '荆棘 · 藤蔓缠绕', primary: '#22c55e', secondary: '#f43f5e', accent: '#14532d', shape: 'fate_thread', startSfx: 'parry_clang', hitSfx: 'slash_heavy' },
    { id: 'kw_m12_venom', pattern: /毒雾|剧毒|孢子|腐蚀/i, presetId: 'fx_venom_spores', bannerText: '剧毒 · 孢子爆散', primary: '#84cc16', secondary: '#a855f7', accent: '#365314', shape: 'danmaku', startSfx: 'gravity_hum', hitSfx: 'slash_heavy' },
    { id: 'kw_m12_meteor', pattern: /流星(?!指刺)|星陨|陨石/i, presetId: 'fx_meteor_shower', bannerText: '流星雨 · 天体陨落', primary: '#f97316', secondary: '#fef08a', accent: '#9a3412', shape: 'meteor', startSfx: 'beam_charge_fire', hitSfx: 'ult_impact' },
    { id: 'kw_m12_soul_chain', pattern: /魂链|锁链|拘束/i, presetId: 'fx_soul_chain_pierce', bannerText: '灵魂锁链 · 贯穿', primary: '#a855f7', secondary: '#38bdf8', accent: '#3b0764', shape: 'chain_arc', startSfx: 'parry_clang', hitSfx: 'slash_heavy' },
    { id: 'kw_m12_butterfly', pattern: /幻蝶|蝶影|幻术/i, presetId: 'fx_phantom_butterfly', bannerText: '幻蝶散华 · 迷梦', primary: '#ec4899', secondary: '#c084fc', accent: '#831843', shape: 'sakura_vortex', startSfx: 'magic_chime', hitSfx: 'buff_bell' },
    { id: 'kw_m12_tsukuyomi', pattern: /红月|月读|血月/i, presetId: 'fx_crimson_tsukuyomi', bannerText: '红月降临 · 月读', primary: '#dc2626', secondary: '#fca5a5', accent: '#450a0a', shape: 'blood_moon', startSfx: 'clock_chime_freeze', hitSfx: 'ult_impact' },
    { id: 'kw_thunder_breath', pattern: /霹雳一闪|雷之呼吸|火雷神|六连|神速斩/i, presetId: 'ds_thunder_flash', bannerText: '雷之呼吸 · 霹雳一闪', primary: '#facc15', secondary: '#fef9c3', accent: '#38bdf8', shape: 'chain_arc', startSfx: 'blade_unsheathe_flash', hitSfx: 'thunder_crack_boom', hits: [0.28, 0.62, 0.82], extras: ['banner'] },
    { id: 'kw_water_breath', pattern: /生生流转|水之呼吸|凪|打潮|水车斩/i, presetId: 'ds_water_dragon', bannerText: '水之呼吸 · 生生流转', primary: '#0ea5e9', secondary: '#e0f2fe', accent: '#22d3ee', shape: 'vortex', startSfx: 'slash_light', hitSfx: 'slash_heavy', hits: [0.26, 0.52, 0.78], extras: ['banner'] },
    { id: 'kw_malevolent', pattern: /伏魔御厨子|御厨子|解与捌|世界斩|次元斩断/i, presetId: 'jjk_malevolent_shrine', bannerText: '领域展开 · 伏魔御厨子', primary: '#dc2626', secondary: '#fca5a5', accent: '#18181b', shape: 'laser_grid', startSfx: 'gap_tear_rift', hitSfx: 'slash_heavy', hits: [0.22, 0.44, 0.66, 0.86], extras: ['banner', 'decal'] },
    { id: 'kw_black_flash', pattern: /黑闪|径庭拳|咒力爆发|二点五次方/i, presetId: 'jjk_black_flash', bannerText: '黑 闪 · 径庭爆裂', primary: '#991b1b', secondary: '#f43f5e', accent: '#09090b', shape: 'bolt', startSfx: 'gravity_hum', hitSfx: 'ult_impact', hits: [0.46, 0.72], extras: ['banner'] },
    { id: 'kw_ubw', pattern: /无限剑制|伪螺旋剑|鹤翼三连|投影魔术|剑丘/i, presetId: 'fate_ubw_barrage', bannerText: '无限剑制 · 剑丘投影', primary: '#f97316', secondary: '#fde68a', accent: '#dc2626', shape: 'blade_rain', startSfx: 'magic_chime', hitSfx: 'slash_heavy', hits: [0.24, 0.46, 0.68, 0.88], extras: ['charge_sigil', 'banner'] },
    { id: 'kw_ea', pattern: /乖离剑|天地乖离|开辟之星|enuma|elish|王之裁决/i, presetId: 'fate_ea_enuma', bannerText: '天地乖离开辟之星', primary: '#ef4444', secondary: '#fbbf24', accent: '#7f1d1d', shape: 'dual_beam', startSfx: 'gap_tear_rift', hitSfx: 'ult_impact', hits: [0.42, 0.78], extras: ['charge_sigil', 'banner'] },
    { id: 'kw_flying_raijin_rasengan', pattern: /飞雷神螺旋丸|飞雷神二段|瞬跃连段|连线突击星芒|连续突进星芒|四连插/i, presetId: 'naruto_flying_raijin_rasengan', bannerText: '瞬雷 · 飞雷神螺旋丸', primary: '#facc15', secondary: '#38bdf8', accent: '#fef08a', shape: 'chain_dash_star', startSfx: 'iaijutsu_draw', hitSfx: 'ult_impact', hits: [0.18, 0.34, 0.50, 0.68, 0.84], extras: ['banner'] },
    { id: 'kw_flying_raijin', pattern: /飞雷神|螺旋闪光超轮舞|黄色闪光|金色闪光|黄闪|时空间苦无|时空间忍术|苦无瞬移/i, presetId: 'naruto_flying_raijin', bannerText: '飞雷神 · 螺旋闪光超轮舞', primary: '#facc15', secondary: '#38bdf8', accent: '#fef08a', shape: 'blink_flash', startSfx: 'iaijutsu_draw', hitSfx: 'ult_impact', hits: [0.16, 0.34, 0.48, 0.64, 0.80], extras: ['banner'] },
    { id: 'kw_rasenshuriken', pattern: /螺旋手里剑|风遁手里剑|超大玉螺旋手里剑|风魔手里剑|手里剑爆/i, presetId: 'naruto_rasenshuriken', bannerText: '风遁 · 螺旋手里剑', primary: '#38bdf8', secondary: '#e0f2fe', accent: '#0284c7', shape: 'shuriken_spin', startSfx: 'energy_charge_up', hitSfx: 'wind_sonic_boom', hits: [0.44, 0.68, 0.88], extras: ['banner'] },
    { id: 'kw_rasengan', pattern: /螺旋丸|大玉螺旋丸|行星螺旋丸|仙法螺旋|压缩光球|球形爆/i, presetId: 'naruto_rasengan', bannerText: '螺 旋 丸', primary: '#38bdf8', secondary: '#e0f2fe', accent: '#0284c7', shape: 'sphere_detonation', startSfx: 'energy_charge_up', hitSfx: 'wind_sonic_boom', hits: [0.36, 0.58], extras: [] },
    { id: 'kw_bijuu_bomb', pattern: /尾兽玉|能量球爆|湮灭球|风遁奥义/i, presetId: 'naruto_bijuu_bomb', bannerText: '尾 兽 玉', primary: '#7c3aed', secondary: '#f43f5e', accent: '#09090b', shape: 'sphere_detonation', startSfx: 'gravity_hum', hitSfx: 'ult_impact', hits: [0.46, 0.78], extras: ['decal'] },
    { id: 'kw_chibaku', pattern: /地爆天星|神罗天征|万象天引|天碍震星|轮回眼/i, presetId: 'naruto_chibaku_tensei', bannerText: '轮回 · 地爆天星', primary: '#a855f7', secondary: '#f5d0fe', accent: '#f97316', shape: 'void_pull', startSfx: 'gravity_hum', hitSfx: 'void_devour_thump', hits: [0.46, 0.82], extras: ['banner', 'decal'] },
    { id: 'kw_getsuga', pattern: /月牙天冲|无月|天锁斩月|虚闪|王虚的闪光/i, presetId: 'bleach_getsuga_tensho', bannerText: '卍解 · 月牙天冲', primary: '#dc2626', secondary: '#1e1b4b', accent: '#f43f5e', shape: 'sword_wave', startSfx: 'blade_unsheathe_flash', hitSfx: 'slash_heavy', hits: [0.38, 0.74], extras: ['banner'] },
    { id: 'kw_senbon', pattern: /千本樱|景严|歼景|终景白帝剑|樱瓣绞杀/i, presetId: 'bleach_senbonzakura', bannerText: '散落吧 · 千本樱景严', primary: '#f472b6', secondary: '#fff1f2', accent: '#ec4899', shape: 'petal_storm', startSfx: 'magic_chime', hitSfx: 'slash_light', hits: [0.24, 0.46, 0.68, 0.88], extras: ['banner'] },
    { id: 'kw_bajrang', pattern: /猿神枪|五档|橡胶巨人|霸王色缠绕|火拳枪|神避/i, presetId: 'op_gear5_bajrang', bannerText: '霸缠雷轰 · 猿神枪', primary: '#ef4444', secondary: '#fde047', accent: '#f8fafc', shape: 'meteor', startSfx: 'thunder_crack_boom', hitSfx: 'quake_thud', hits: [0.54, 0.80], extras: ['banner', 'decal'] },
    { id: 'kw_ashura', pattern: /阿修罗|九刀流|三千世界|阎王三刀龙|一刚力罗/i, presetId: 'op_ashura_nine', bannerText: '鬼气九刀流 · 阿修罗', primary: '#10b981', secondary: '#a7f3d0', accent: '#7c3aed', shape: 'afterimage', startSfx: 'blade_unsheathe_flash', hitSfx: 'slash_heavy', hits: [0.24, 0.48, 0.76], extras: ['banner'] },
    { id: 'kw_ora', pattern: /欧拉|木大|星辰重拳|替身连打|流星指刺/i, presetId: 'jojo_ora_rush', bannerText: '欧拉欧拉欧拉！', primary: '#8b5cf6', secondary: '#fde047', accent: '#38bdf8', shape: 'danmaku', startSfx: 'gun_burst', hitSfx: 'ult_impact', hits: [0.20, 0.40, 0.60, 0.84], extras: ['banner'] },
    { id: 'kw_requiem', pattern: /镇魂曲|金色回响|归零|绯红时蚀|天堂制造|败者食尘/i, presetId: 'jojo_golden_requiem', bannerText: '金色回响 · 归零镇魂', primary: '#eab308', secondary: '#fef9c3', accent: '#a855f7', shape: 'sound_ring', startSfx: 'clock_chime_freeze', hitSfx: 'holy_harp_mend', hits: [0.44, 0.80], extras: ['timestop', 'banner'] },
    { id: 'kw_master_spark', pattern: /极限火花|魔炮|恋符|master\s*spark|八卦炉/i, presetId: 'touhou_master_spark', bannerText: '恋符「Master Spark」', primary: '#fde047', secondary: '#f472b6', accent: '#38bdf8', shape: 'dual_beam', startSfx: 'danmaku_spell_declare', hitSfx: 'beam_charge_fire', hits: [0.34, 0.58, 0.82], extras: ['charge_sigil', 'banner'] },
    { id: 'kw_fantasy_seal', pattern: /梦想封印|灵符大结界|阴阳玉|梦想天生|灵符/i, presetId: 'touhou_fantasy_seal', bannerText: '灵符「梦想封印」', primary: '#f43f5e', secondary: '#fef08a', accent: '#38bdf8', shape: 'danmaku', startSfx: 'danmaku_spell_declare', hitSfx: 'danmaku_barrage_biu', hits: [0.24, 0.46, 0.68, 0.88], extras: ['charge_sigil', 'banner'] },
    { id: 'kw_acheron', pattern: /残梦尽染|一刀缭断|寂灭斩|集真赤|啼泽雨/i, presetId: 'hsr_acheron_slash', bannerText: '为逝者哀哭 · 一刀缭断', primary: '#ef4444', secondary: '#e2e8f0', accent: '#6b21a8', shape: 'rift', startSfx: 'blade_unsheathe_flash', hitSfx: 'ult_impact', hits: [0.32, 0.56, 0.84], extras: ['timestop', 'banner'] },
    { id: 'kw_firefly', pattern: /点燃星海|焦土作战|星海炽燃|焦土过载|死星过载/i, presetId: 'hsr_firefly_burn', bannerText: '我将 · 点燃星海！', primary: '#34d399', secondary: '#f97316', accent: '#fef08a', shape: 'meteor', startSfx: 'flame_roar_burst', hitSfx: 'ult_impact', hits: [0.36, 0.72], extras: ['banner'] },
    { id: 'kw_raiden', pattern: /无想的一太刀|无想一刀|雷罚一太刀|梦想一心|寂灭之时/i, presetId: 'gi_musou_shinsetsu', bannerText: '此刻 · 寂灭之时', primary: '#9333ea', secondary: '#f5d0fe', accent: '#6366f1', shape: 'rift', startSfx: 'blade_unsheathe_flash', hitSfx: 'thunder_crack_boom', hits: [0.44, 0.78], extras: ['banner'] },
    { id: 'kw_zhongli', pattern: /天动万象|岩陨天降|星岩坠落|贯虹|玉璋护盾/i, presetId: 'gi_planet_befall', bannerText: '天 动 万 象', primary: '#d97706', secondary: '#fef3c7', accent: '#78350f', shape: 'meteor', startSfx: 'gravity_hum', hitSfx: 'quake_thud', hits: [0.58, 0.80], extras: ['banner', 'decal'] },
    { id: 'kw_kamehameha', pattern: /龟派气功|终极闪光|魔贯光杀炮|加力克炮|超限气焰/i, presetId: 'db_kamehameha', bannerText: '龟 派 气 功 波！', primary: '#2563eb', secondary: '#e0f2fe', accent: '#38bdf8', shape: 'beam', startSfx: 'beam_charge_fire', hitSfx: 'ult_impact', hits: [0.38, 0.62, 0.86], extras: ['charge_sigil', 'banner'] },
    { id: 'kw_spirit_bomb', pattern: /元气弹|星穹汇聚|星球坠击|终极光球/i, presetId: 'db_spirit_bomb', bannerText: '超 级 元 气 弹', primary: '#38bdf8', secondary: '#ffffff', accent: '#0284c7', shape: 'pillar', startSfx: 'holy_harp_mend', hitSfx: 'ult_impact', hits: [0.60, 0.84], extras: ['banner'] },
    { id: 'kw_sandevistan', pattern: /斯安威斯坦|沙德威斯坦|义体超频|螳螂刀|神经加速|义体斩|赛博神经/i, presetId: 'cp_sandevistan_slash', bannerText: 'SANDEVISTAN · 超频', primary: '#22d3ee', secondary: '#f43f5e', accent: '#fde047', shape: 'afterimage', startSfx: 'clock_chime_freeze', hitSfx: 'slash_heavy', hits: [0.22, 0.44, 0.66, 0.86], extras: ['timestop', 'banner'] },
    { id: 'kw_qinglian', pattern: /青莲剑|万剑归宗|诛仙剑阵|大庚剑阵|御剑术|剑来/i, presetId: 'cn_qinglian_sword', bannerText: '青莲剑阵 · 万剑归宗', primary: '#10b981', secondary: '#d1fae5', accent: '#fbbf24', shape: 'blade_rain', startSfx: 'magic_chime', hitSfx: 'blade_unsheathe_flash', hits: [0.26, 0.50, 0.74, 0.90], extras: ['banner'] },
    { id: 'kw_railgun', pattern: /超电磁炮|railgun|电磁炮|硬币炮|落雷狙击/i, presetId: 'ds_thunder_flash', bannerText: '超电磁炮 · Railgun', primary: '#f97316', secondary: '#fef08a', accent: '#38bdf8', shape: 'beam', startSfx: 'beam_charge_fire', hitSfx: 'thunder_crack_boom', hits: [0.34, 0.74], extras: ['charge_sigil', 'banner'] },
    { id: 'kw_serious_punch', pattern: /认真一拳|认真殴打|必杀认真|一拳破空/i, presetId: 'op_gear5_bajrang', bannerText: '必杀 · 认真一拳', primary: '#f97316', secondary: '#ffffff', accent: '#dc2626', shape: 'beam', startSfx: 'gravity_hum', hitSfx: 'ult_impact', hits: [0.50], extras: ['banner', 'decal'] },
    { id: 'kw_mystic_eyes', pattern: /无垢识|死线切断/i, presetId: 'hsr_acheron_slash', bannerText: '直死魔眼 · 断线', primary: '#38bdf8', secondary: '#f43f5e', accent: '#0f172a', shape: 'rift', startSfx: 'blade_unsheathe_flash', hitSfx: 'gap_tear_rift', hits: [0.42, 0.78], extras: ['timestop', 'banner'] },
    { id: 'kw_kyoka', pattern: /黑棺|破道之九十|镜花水月|五龙转灭|崩玉(?!核)|立方牢笼|黑箱/i, presetId: 'bleach_kurohitsugi', bannerText: '破道之九十 · 黑棺', primary: '#7c3aed', secondary: '#e9d5ff', accent: '#1e1b4b', shape: 'cube_coffin', startSfx: 'gravity_hum', hitSfx: 'ult_impact', hits: [0.38, 0.78], extras: ['timestop', 'banner'] },
    { id: 'kw_qimen', pattern: /风后奇门|奇门局|乱金柝|龟蝇流|八奇技/i, presetId: 'jojo_golden_requiem', bannerText: '风后奇门 · 乱金柝', primary: '#34d399', secondary: '#fef08a', accent: '#0ea5e9', shape: 'circle', startSfx: 'clock_chime_freeze', hitSfx: 'magic_chime', hits: [0.42, 0.76], extras: ['timestop', 'banner'] },
    { id: 'kw_vector', pattern: /矢量反射|矢量操作|黑翼|白翼|矢量逆转|等离子风暴/i, presetId: 'naruto_rasenshuriken', bannerText: '矢量操控 · 逆转轰击', primary: '#e2e8f0', secondary: '#38bdf8', accent: '#09090b', shape: 'vortex', startSfx: 'gap_tear_rift', hitSfx: 'quake_thud', hits: [0.36, 0.74], extras: ['banner'] },
    { id: 'kw_wuxia_ink', pattern: /水墨斩|墨意|剑气|剑意|御剑(?!飞仙|术)|无影剑|青莲(?!剑)/i, presetId: 'cn_qinglian_sword', bannerText: '墨意剑气 · 青莲流光', primary: '#10b981', secondary: '#fef08a', accent: '#0f172a', shape: 'sword_wave', startSfx: 'blade_unsheathe_flash', hitSfx: 'slash_heavy', hits: [0.28, 0.56, 0.82], extras: ['banner'] },
    { id: 'kw_bagua_palm', pattern: /八卦|太极|拳法|掌印|内功|卦象/i, bannerText: '八卦太极 · 震劲掌印', primary: '#10b981', secondary: '#fef08a', accent: '#0f172a', shape: 'sound_ring', startSfx: 'magic_chime', hitSfx: 'quake_thud', hits: [0.34, 0.68], extras: ['charge_sigil', 'banner'] },
    { id: 'kw_blood_lotus', pattern: /血鬼|血丝|血爆|赤血|血莲|爆血/i, bannerText: '血鬼术 · 赤莲裂爆', primary: '#dc2626', secondary: '#fca5a5', accent: '#09090b', shape: 'blood_moon', startSfx: 'gap_tear_rift', hitSfx: 'ult_impact', hits: [0.30, 0.62, 0.86], extras: ['banner', 'decal'] },
    { id: 'kw_gunfire', pattern: /狙击|霰弹|机枪|火炮|RPG|枪斗术/i, bannerText: '火力锁定 · 弹幕齐射', primary: '#f97316', secondary: '#fef08a', accent: '#ef4444', shape: 'laser_grid', startSfx: 'gun_burst', hitSfx: 'ult_impact', hits: [0.24, 0.48, 0.74], extras: ['banner'] },
    { id: 'kw_barrier_array', pattern: /(?:^|[^体有大])结界(?!盾)|阵法|禁制|护阵|符阵/i, bannerText: '六角结界 · 立体符阵', primary: '#38bdf8', secondary: '#fef08a', accent: '#1e3a8a', shape: 'sound_ring', startSfx: 'magic_chime', hitSfx: 'buff_bell', hits: [0.44, 0.76], extras: ['charge_sigil', 'banner'] },
    { id: 'kw_summon_chrono', pattern: /式神|傀儡|唤灵|空间折叠|镜碎/i, bannerText: '万象唤灵 · 镜界折跃', primary: '#8b5cf6', secondary: '#e0e7ff', accent: '#38bdf8', shape: 'rift', startSfx: 'clock_chime_freeze', hitSfx: 'gap_tear_rift', hits: [0.34, 0.72], extras: ['banner'] },
    { id: 'kw_wanjian_jue', pattern: /剑诀|万剑诀|御剑飞仙|飞剑阵|蜀山剑/i, presetId: 'cn_wanjian_jue', bannerText: '太极剑诀 · 万剑归宗', primary: '#10b981', secondary: '#fef08a', accent: '#064e3b', shape: 'sword_array', startSfx: 'magic_chime', hitSfx: 'blade_unsheathe_flash', hits: [0.36, 0.62, 0.84], extras: ['banner'] },
    { id: 'kw_talisman_seal', pattern: /符咒|镇魂符|敕令|天师符|驱魔符|符篆/i, presetId: 'cn_talisman_seal', bannerText: '天师敕令 · 镇魂封魔', primary: '#ef4444', secondary: '#fde047', accent: '#7f1d1d', shape: 'talisman_seal', startSfx: 'magic_chime', hitSfx: 'ult_impact', hits: [0.42, 0.76], extras: ['banner'] },
    { id: 'kw_macross_missiles', pattern: /导弹|全弹发射|板野马戏|微导|齐射导|机甲齐射/i, presetId: 'mecha_itano_circus', bannerText: '全弹发射 · ITANO CIRCUS', primary: '#f97316', secondary: '#fef08a', accent: '#dc2626', shape: 'macross_missiles', startSfx: 'gun_burst', hitSfx: 'ult_impact', hits: [0.34, 0.56, 0.78, 0.92], extras: ['banner'] },
    { id: 'kw_funnel_bits', pattern: /浮游炮|龙骑兵|感控炮|精神感应炮|全向集火|比特炮/i, presetId: 'mecha_funnel_barrage', bannerText: '浮游炮展开 · 全向集火', primary: '#22d3ee', secondary: '#f43f5e', accent: '#0891b2', shape: 'funnel_bits', startSfx: 'beam_charge_fire', hitSfx: 'thunder_crack_boom', hits: [0.34, 0.62, 0.84], extras: ['banner'] },
    { id: 'kw_base_fireball', pattern: /火球|爆炎|炎弹|烈焰球|业火|火柱/i, presetId: 'base_fireball', bannerText: '烈焰爆球', primary: '#f97316', secondary: '#fef08a', accent: '#dc2626', shape: 'orb_shot', startSfx: 'gravity_hum', hitSfx: 'flame_roar_burst', hits: [0.58], extras: [] },
    { id: 'kw_base_ice_spikes', pattern: /冰刺|冰晶|寒冰穿刺|冰锥|结晶刺/i, presetId: 'base_ice_lance', bannerText: '冰晶穿刺', primary: '#22d3ee', secondary: '#ecfeff', accent: '#0ea5e9', shape: 'ice_spikes', startSfx: 'magic_chime', hitSfx: 'ice_crystal_shatter', hits: [0.46, 0.68], extras: [] },
    { id: 'kw_base_ground_slam', pattern: /裂地|震地|重锤|碎岩|崩山|地裂/i, presetId: 'base_heavy_slam', bannerText: '裂地重锤', primary: '#f59e0b', secondary: '#fef3c7', accent: '#b45309', shape: 'ground_crack', startSfx: 'gravity_hum', hitSfx: 'quake_thud', hits: [0.48], extras: [] },
    { id: 'kw_base_holy_heal', pattern: /治疗|治愈|回复|回血|圣光愈|复苏|疗愈/i, presetId: 'base_holy_heal', bannerText: '圣光愈合', primary: '#34d399', secondary: '#fef9c3', accent: '#059669', shape: 'heal_motes', startSfx: 'holy_harp_mend', hitSfx: 'buff_bell', hits: [0.50], extras: [] },
    { id: 'kw_base_shield_dome', pattern: /护盾|守护|屏障|结界盾|格挡|铁壁/i, presetId: 'base_aegis_guard', bannerText: '守护光穹', primary: '#38bdf8', secondary: '#e0f2fe', accent: '#0284c7', shape: 'shield_dome', startSfx: 'buff_bell', hitSfx: 'parry_clang', hits: [0.42], extras: [] },
    { id: 'kw_base_aura_awaken', pattern: /觉醒|聚气|爆气|蓄力|战意|气焰|解放/i, presetId: 'base_aura_awaken', bannerText: '气焰觉醒', primary: '#a78bfa', secondary: '#fde047', accent: '#6d28d9', shape: 'aura_rise', startSfx: 'gravity_hum', hitSfx: 'buff_bell', hits: [0.46], extras: [] },
    { id: 'kw_base_claw_rend', pattern: /利爪|爪击|撕裂|狂爪|裂爪|兽爪/i, presetId: 'base_claw_rend', bannerText: '利爪撕裂', primary: '#ef4444', secondary: '#fef08a', accent: '#991b1b', shape: 'claw_rend', startSfx: 'slash_light', hitSfx: 'slash_heavy', hits: [0.36, 0.62], extras: [] },
    { id: 'kw_base_whip_lash', pattern: /长鞭|光鞭|鞭击|抽打/i, presetId: 'base_whip_lash', bannerText: '光索鞭击', primary: '#ec4899', secondary: '#fdf2f8', accent: '#be185d', shape: 'whip_lash', startSfx: 'slash_light', hitSfx: 'parry_clang', hits: [0.46], extras: [] },
    { id: 'kw_base_curse_mist', pattern: /暗雾|诅咒|侵蚀|瘴气|削弱|衰弱/i, presetId: 'base_curse_mist', bannerText: '暗雾侵蚀', primary: '#9333ea', secondary: '#a3e635', accent: '#581c87', shape: 'curse_mists', startSfx: 'debuff_tick', hitSfx: 'void_devour_thump', hits: [0.52], extras: [] },
    { id: 'kw_base_water_wave', pattern: /水浪|海啸|激流|水弹|波涛|浪涌/i, presetId: 'base_water_wave', bannerText: '激浪飞溅', primary: '#0ea5e9', secondary: '#e0f2fe', accent: '#0369a1', shape: 'water_splash', startSfx: 'magic_chime', hitSfx: 'quake_thud', hits: [0.46], extras: [] },
    { id: 'kw_base_chain_seal', pattern: /束缚|禁锢|定身|天之锁|铁链/i, presetId: 'base_chain_seal', bannerText: '锁链束缚', primary: '#f59e0b', secondary: '#fef08a', accent: '#b45309', shape: 'chain_bind', startSfx: 'parry_clang', hitSfx: 'shield_break', hits: [0.48], extras: [] },
    { id: 'kw_base_feather_blessing', pattern: /圣羽|羽翼|天使之羽|凤凰羽|羽毛|祝福/i, presetId: 'base_feather_blessing', bannerText: '圣羽降临', primary: '#fbbf24', secondary: '#fffbeb', accent: '#d97706', shape: 'feather_drift', startSfx: 'holy_harp_mend', hitSfx: 'buff_bell', hits: [0.52], extras: [] },
    { id: 'kw_prism_seal', pattern: /晶牢|六棱|棱柱|立方封印|立体结界|光牢/i, presetId: 'prism_seal_prison', bannerText: '立体晶牢 · 六棱封印', primary: '#38bdf8', secondary: '#e0f2fe', accent: '#1e3a8a', shape: 'prism_cage', startSfx: 'magic_chime', hitSfx: 'chain_rattle_bind', hits: [0.42, 0.76], extras: ['banner'] },
    { id: 'kw_octa_core', pattern: /晶核|八面体|多面体|崩玉核|次元坍缩/i, presetId: 'octa_core_burst', bannerText: '多面晶核 · 次元坍缩', primary: '#818cf8', secondary: '#f472b6', accent: '#312e81', shape: 'polyhedron_core', startSfx: 'energy_charge_up', hitSfx: 'ult_impact', hits: [0.54, 0.82], extras: ['banner'] },
    { id: 'kw_blade_cross_seal', pattern: /空间刃|次元切|交错斩|空间穿刺/i, presetId: 'bleach_kurohitsugi', bannerText: '空间刃阵 · 延迟穿刺', primary: '#7c3aed', secondary: '#e9d5ff', accent: '#09090b', shape: 'blade_cross_seal', startSfx: 'blade_unsheathe_flash', hitSfx: 'ult_impact', hits: [0.44, 0.78], extras: ['banner'] },
    { id: 'kw_blink_flash', pattern: /闪烁|瞬移|闪现|瞬步|瞬身|雷光闪现|瞬影|折跃闪|blink|teleport/i, presetId: 'fx_blink_flash', bannerText: '瞬影闪烁 · 雷光闪现', primary: '#facc15', secondary: '#fef08a', accent: '#f59e0b', shape: 'blink_flash', startSfx: 'blade_unsheathe_flash', hitSfx: 'thunder_crack_boom', hits: [0.30, 0.64], extras: [] },
  ];

  // 合并挂载（避免覆盖其他扩展包）
  const prevPresets = Array.isArray(P.__NJ_FX_EXTRA_PRESETS__) ? P.__NJ_FX_EXTRA_PRESETS__ : [];
  const seenPresetIds = new Set(prevPresets.map(x => x && (x.id || x.name)));
  const normalizedPresets = EXTRA_PRESETS.map(x => (x && !x.styleTag ? Object.assign({}, x, { styleTag: 'fx:' + String(x.id || 'custom') }) : x));
  P.__NJ_FX_EXTRA_PRESETS__ = prevPresets.concat(
    normalizedPresets.filter(x => !seenPresetIds.has(x.id) && !seenPresetIds.has(x.name))
  );

  const prevKeywords = Array.isArray(P.__NJ_FX_EXTRA_KEYWORDS__) ? P.__NJ_FX_EXTRA_KEYWORDS__ : [];
  const seenKwIds = new Set(prevKeywords.map(x => x && x.id));
  P.__NJ_FX_EXTRA_KEYWORDS__ = prevKeywords.concat(
    EXTRA_KEYWORDS.filter(x => !seenKwIds.has(x.id))
  );

  // 可复用三色配色方案注册表（供 composePresetWithPalette 与外部自由换色）
  const EXTRA_PALETTES = [
    { id: 'crimson_overdrive', name: '绯红超载', primary: '#ff2e88', secondary: '#fff0f6', accent: '#22f59e' },
    { id: 'aurora_crystal', name: '极光冰晶', primary: '#38bdf8', secondary: '#e0f2fe', accent: '#0284c7' },
    { id: 'solar_aegis', name: '金耀圣光', primary: '#facc15', secondary: '#fffbeb', accent: '#f59e0b' },
    { id: 'void_amethyst', name: '虚空紫蚀', primary: '#7c3aed', secondary: '#e9d5ff', accent: '#1e1b4b' },
    { id: 'gn_emerald', name: '翠绿太阳炉', primary: '#22f59e', secondary: '#d1fae5', accent: '#ff2e88' },
    { id: 'ink_jade', name: '墨韵丹青', primary: '#10b981', secondary: '#fef08a', accent: '#0f172a' },
    { id: 'cyber_neon', name: '赛博霓虹', primary: '#22d3ee', secondary: '#f43f5e', accent: '#fde047' },
    { id: 'sakura_drift', name: '绯樱落英', primary: '#f472b6', secondary: '#fff1f2', accent: '#ec4899' },
    { id: 'thunder_gold', name: '雷霆金青', primary: '#eab308', secondary: '#fef9c3', accent: '#38bdf8' },
    { id: 'abyssal_tide', name: '深海碧潮', primary: '#0ea5e9', secondary: '#e0f2fe', accent: '#0369a1' },
    { id: 'blood_eclipse', name: '暗影血月', primary: '#dc2626', secondary: '#fca5a5', accent: '#18181b' },
    { id: 'astral_gilt', name: '星穹鎏金', primary: '#818cf8', secondary: '#fde68a', accent: '#312e81' },
  ];
  const prevPalettes = Array.isArray(P.__NJ_FX_EXTRA_PALETTES__) ? P.__NJ_FX_EXTRA_PALETTES__ : [];
  const seenPalIds = new Set(prevPalettes.map(x => x && (x.id || x.name)));
  P.__NJ_FX_EXTRA_PALETTES__ = prevPalettes.concat(EXTRA_PALETTES.filter(x => !seenPalIds.has(x.id) && !seenPalIds.has(x.name)));

  // 轻量自由组合与热扩展工具（不破坏任何既有外部 API）
  P.__NJ_FX_PRESET_TOOLS__ = {
    listTags() {
      const all = Array.isArray(P.__NJ_FX_EXTRA_PRESETS__) ? P.__NJ_FX_EXTRA_PRESETS__ : [];
      const set = new Set();
      for (let i = 0; i < all.length; i++) if (all[i] && all[i].tag) set.add(all[i].tag);
      return Array.from(set);
    },
    listPalettes() {
      const pals = Array.isArray(P.__NJ_FX_EXTRA_PALETTES__) ? P.__NJ_FX_EXTRA_PALETTES__ : [];
      return pals.slice();
    },
    scalePresetForViewport(presetOrId, viewportWidth) {
      const all = Array.isArray(P.__NJ_FX_EXTRA_PRESETS__) ? P.__NJ_FX_EXTRA_PRESETS__ : [];
      const base = typeof presetOrId === 'string' ? all.find(p => p && (p.id === presetOrId || p.name === presetOrId)) : presetOrId;
      if (!base || typeof base !== 'object') return null;
      const isMobile = (Number(viewportWidth) || 800) <= 420;
      const maxLayers = isMobile ? 8 : 12;
      const maxCount = isMobile ? 20 : 40;
      const ratio = isMobile ? 0.6 : 1;
      const raw = Array.isArray(base.layers) ? base.layers : [];
      const trimmed = raw.length > maxLayers ? raw.slice(0, maxLayers - 1).concat(raw[raw.length - 1]) : raw;
      return Object.assign({}, base, {
        hits: Array.isArray(base.hits) ? base.hits.slice() : [],
        shakePower: isMobile && typeof base.shakePower === 'number' ? Math.max(0, Math.round(base.shakePower * 0.78)) : base.shakePower,
        layers: trimmed.map(l => {
          const n = Object.assign({}, l);
          if (typeof n.count === 'number') n.count = Math.max(4, Math.min(maxCount, Math.round(n.count * ratio)));
          return n;
        }),
      });
    },
    listPresetsByTag(tag) {
      const all = Array.isArray(P.__NJ_FX_EXTRA_PRESETS__) ? P.__NJ_FX_EXTRA_PRESETS__ : [];
      if (!tag) return all.slice();
      return all.filter(p => p && p.tag === tag);
    },
    composePresetWithPalette(presetId, paletteOrId, overrides) {
      const all = Array.isArray(P.__NJ_FX_EXTRA_PRESETS__) ? P.__NJ_FX_EXTRA_PRESETS__ : [];
      const base = all.find(p => p && (p.id === presetId || p.name === presetId));
      if (!base) return null;
      let pal = (paletteOrId && typeof paletteOrId === 'object') ? paletteOrId : null;
      if (!pal && typeof paletteOrId === 'string') {
        const pals = Array.isArray(P.__NJ_FX_EXTRA_PALETTES__) ? P.__NJ_FX_EXTRA_PALETTES__ : [];
        pal = pals.find(x => x && (x.id === paletteOrId || x.name === paletteOrId)) || null;
      }
      const extra = (overrides && typeof overrides === 'object') ? overrides : null;
      const out = Object.assign({}, base, {
        hits: Array.isArray(base.hits) ? base.hits.slice() : [],
        layers: Array.isArray(base.layers) ? base.layers.map(l => Object.assign({}, l)) : [],
      });
      if (pal) {
        if (pal.primary) out.primary = pal.primary;
        if (pal.secondary) out.secondary = pal.secondary;
        if (pal.accent) out.accent = pal.accent;
      }
      if (extra) {
        if (Array.isArray(extra.appendLayers) && extra.appendLayers.length) {
          for (let i = 0; i < extra.appendLayers.length && out.layers.length < 12; i++) {
            out.layers.push(Object.assign({}, extra.appendLayers[i]));
          }
        }
        for (const k of Object.keys(extra)) {
          if (k === 'appendLayers' || k === 'layers') continue;
          out[k] = extra[k];
        }
        if (Array.isArray(extra.layers)) {
          out.layers = extra.layers.slice(0, 12).map(l => Object.assign({}, l));
        }
      }
      return out;
    },
    registerCustomPreset(preset, keywordRule) {
      if (!preset || typeof preset !== 'object') return false;
      const list = Array.isArray(P.__NJ_FX_EXTRA_PRESETS__) ? P.__NJ_FX_EXTRA_PRESETS__ : (P.__NJ_FX_EXTRA_PRESETS__ = []);
      const idx = list.findIndex(x => x && ((preset.id && x.id === preset.id) || (preset.name && x.name === preset.name)));
      if (idx >= 0) list[idx] = preset; else list.push(preset);
      if (keywordRule && (keywordRule.id || keywordRule.pattern)) {
        const kws = Array.isArray(P.__NJ_FX_EXTRA_KEYWORDS__) ? P.__NJ_FX_EXTRA_KEYWORDS__ : (P.__NJ_FX_EXTRA_KEYWORDS__ = []);
        const kKey = keywordRule.id || String(keywordRule.pattern);
        const kIdx = kws.findIndex(x => x && (x.id || String(x.pattern)) === kKey);
        if (kIdx >= 0) kws[kIdx] = keywordRule; else kws.push(keywordRule);
      }
      P.__NJ_FX_EXT_REV__ = (Number(P.__NJ_FX_EXT_REV__) || 0) + 1;
      const composer = P.ChordFxComposer;
      if (composer && typeof composer.registerPreset === 'function') {
        composer.registerPreset(preset);
        if (keywordRule && typeof composer.registerKeyword === 'function') {
          composer.registerKeyword(keywordRule);
        }
      }
      return true;
    },
  };
})();

// === [FROZEN LEGACY 1D] 07u_board_fx_composer.js (6564 lines) ===
// ============================================================================
// 07u_board_fx_composer.js — 「拼好效 2.0」程序化技能特效台 + NJFX2/NJFXP1 合集包
// 复用 07e/07i 既有原语与 24 种 WebAudio 合成音效；零额外图片、零聊天 Token 消耗
// ============================================================================
;(function initChordFxComposer() {
  const P = (typeof window !== 'undefined' && window.parent && window.parent !== window)
    ? window.parent
    : (typeof window !== 'undefined' ? window : globalThis);
  const doc = (P && P.document) || (typeof document !== 'undefined' ? document : null);

  const VERSION = '2.6.0';
  const STORAGE_KEY = 'nj_custom_vfx_bindings_v1';
  const USER_TPL_STORAGE_KEY = 'nj_custom_vfx_user_tpls_v1';
  const USER_SFX_PACK_KEY = 'nj_custom_vfx_sfxpacks_v1';
  const CLIP_STORAGE_KEY = 'nj_custom_vfx_clip_v1';
  const RESOLVER_ID = 'nj_fx_composer_custom';
  const MAX_LAYERS = 12;
  const MAX_HITS = 6;
  const MIN_DUR = 180;
  const MAX_DUR = 4000;
  const MAX_PARTICLES = 36;
  let _unitsProvider = null;
  function setUnitsProvider(fn) { _unitsProvider = typeof fn === 'function' ? fn : null; }

  const SFX_OPTIONS = [
    ['', '无音效'],
    ['slash_light', '轻斩'],
    ['slash_heavy', '重斩'],
    ['blade_unsheathe_flash', '居合拔刀'],
    ['gun_burst', '弹道连射'],
    ['beam_charge_fire', '光束充能'],
    ['thunder_crack_boom', '雷霆轰鸣'],
    ['flame_roar_burst', '烈焰爆燃'],
    ['ice_crystal_shatter', '寒冰碎裂'],
    ['magic_chime', '魔导铃音'],
    ['holy_harp_mend', '圣咏竖琴'],
    ['clock_chime_freeze', '时钟凝滞'],
    ['gap_tear_rift', '隙间撕裂'],
    ['void_devour_thump', '虚空吞噬'],
    ['quake_thud', '地震重击'],
    ['gravity_hum', '重力嗡鸣'],
    ['shield_break', '破盾碎裂'],
    ['parry_clang', '弹反金鸣'],
    ['buff_bell', '增益钟声'],
    ['debuff_tick', '减益侵蚀'],
    ['ult_impact', '终结重锤'],
    ['danmaku_spell_declare', '符卡宣言'],
    ['danmaku_barrage_biu', '弹幕连发'],
    ['stage_cheer', '舞台欢呼'],
    ['guitar_shred', '电吉他扫弦'],
    ['water_splash_surge', '水浪飞溅'],
    ['chain_rattle_bind', '锁链束缚'],
    ['wind_sonic_boom', '音爆破空'],
    ['feather_chime_bless', '羽翼圣咏'],
    ['mech_lock_missile', '机甲导弹'],
    ['guofeng_sword_bell', '国风剑诀'],
    ['energy_charge_up', '聚能蓄力'],
    ['claw_tear_rip', '利爪撕裂'],
    ['timestop_bass', '时停降调'],
    ['domain_inhale', '领域吸气'],
    ['iaijutsu_draw', '居合拔刀鸣'],
    ['manga_taiko', '漫画太鼓'],
  ];
  const SFX_IDS = SFX_OPTIONS.map(x => x[0]);
  const VALID_SFX = new Set(SFX_IDS);

  const LAYER_KINDS = [
    { id: 'slash', label: '斩击弧光', tip: '单道利落刀光' },
    { id: 'cross_slash', label: '十字斩', tip: '交叉双斩爆裂' },
    { id: 'beam', label: '贯通光束', tip: '直线射线冲击' },
    { id: 'bolt', label: '雷电锯齿', tip: '折线高压闪电' },
    { id: 'ring', label: '冲击波环', tip: '目标处扩散环' },
    { id: 'circle', label: '几何法阵', tip: '旋转符文阵' },
    { id: 'burst', label: '粒子爆发', tip: '收尾四散星火' },
    { id: 'danmaku', label: '弹幕星环', tip: '多点弹雨齐发' },
    { id: 'pillar', label: '天降光柱', tip: '垂直光柱轰落' },
    { id: 'decal', label: '地表残痕', tip: '落地灼痕裂纹' },
    { id: 'rift', label: '空间裂隙', tip: '撕裂次元裂缝' },
    { id: 'sword_wave', label: '剑气斩波', tip: '飞掠月牙剑气' },
    { id: 'timestop', label: '时停反相', tip: '全屏凝滞反色' },
    { id: 'charge_sigil', label: '双旋法阵', tip: '起手蓄力双环' },
    { id: 'meteor', label: '陨石落点', tip: '高空斜坠火陨' },
    { id: 'banner', label: '奥义横幅', tip: '招式名电影条' },
    { id: 'chain_arc', label: '链式电弧', tip: '沿途跳跃电弧' },
    { id: 'afterimage', label: '残影瞬斩', tip: '疾步多道残影' },
    { id: 'blade_rain', label: '剑雨齐射', tip: '王财式万剑斜落' },
    { id: 'void_pull', label: '黑洞坍缩', tip: '引力吸聚坍缩闪' },
    { id: 'petal_storm', label: '樱花雪瓣', tip: '漫天花瓣斜舞' },
    { id: 'sound_ring', label: '音律波纹', tip: '声波扩散与律动' },
    { id: 'blood_moon', label: '血月法阵', tip: '猩红满月刻印' },
    { id: 'vortex', label: '螺旋龙卷', tip: '旋转上升风刃柱' },
    { id: 'laser_grid', label: '激光网格', tip: '交错切割光网' },
    { id: 'holy_pillar', label: '圣剑天降', tip: '巨型圣剑贯地' },
    { id: 'dual_beam', label: '双色湮灭炮', tip: '主辅双束交汇炮' },
  ];
  const KIND_IDS = LAYER_KINDS.map(x => x.id);
  const VALID_KINDS = new Set(KIND_IDS);

  const SFX_PACKS = [
    { id: 'blade', label: '⚔ 剑戟交鸣', s1: 'blade_unsheathe_flash', s2: 'slash_heavy' },
    { id: 'flame', label: '🔥 烈焰爆燃', s1: 'gravity_hum', s2: 'flame_roar_burst' },
    { id: 'thunder', label: '⚡ 苍雷轰鸣', s1: 'beam_charge_fire', s2: 'thunder_crack_boom' },
    { id: 'frost', label: '❄ 寒冰碎裂', s1: 'magic_chime', s2: 'ice_crystal_shatter' },
    { id: 'timestop', label: '⏱ 时停凝滞', s1: 'clock_chime_freeze', s2: 'ult_impact' },
    { id: 'void', label: '🕳 虚空吞噬', s1: 'gap_tear_rift', s2: 'void_devour_thump' },
    { id: 'holy', label: '✨ 圣咏终锤', s1: 'holy_harp_mend', s2: 'ult_impact' },
    { id: 'music', label: '🎸 音律扫弦', s1: 'guitar_shred', s2: 'stage_cheer' },
    { id: 'danmaku', label: '🌠 符卡弹幕', s1: 'danmaku_spell_declare', s2: 'danmaku_barrage_biu' },
    { id: 'water', label: '🌊 潮汐水浪', s1: 'energy_charge_up', s2: 'water_splash_surge' },
    { id: 'chain', label: '⛓ 锁链封印', s1: 'chain_rattle_bind', s2: 'void_devour_thump' },
    { id: 'wind', label: '💨 音爆疾风', s1: 'energy_charge_up', s2: 'wind_sonic_boom' },
    { id: 'feather', label: '🪶 羽翼圣咏', s1: 'feather_chime_bless', s2: 'holy_harp_mend' },
    { id: 'mech', label: '🚀 机甲导弹', s1: 'mech_lock_missile', s2: 'ult_impact' },
    { id: 'guofeng', label: '🗡 国风剑诀', s1: 'guofeng_sword_bell', s2: 'slash_heavy' },
  ];

  const PHASE_SKIN_CHIPS = [
    { id: 'star', label: '星穹蓝', c1: '#60a5fa', c2: '#e0f2fe' },
    { id: 'flame', label: '炽焰红', c1: '#f97316', c2: '#fef08a' },
    { id: 'thunder', label: '雷霆紫', c1: '#a78bfa', c2: '#fde047' },
    { id: 'frost', label: '寒霜青', c1: '#22d3ee', c2: '#ecfeff' },
    { id: 'holy', label: '圣辉金', c1: '#f59e0b', c2: '#fef9c3' },
    { id: 'void', label: '虚空蚀', c1: '#c026d3', c2: '#f5d0fe' },
    { id: 'aurora', label: '极光翠', c1: '#34d399', c2: '#38bdf8' },
    { id: 'crimson', label: '绯红月', c1: '#ef4444', c2: '#fecdd3' },
    { id: 'sakura', label: '樱吹雪', c1: '#f472b6', c2: '#fff1f2' },
    { id: 'dual_murasaki', label: '茈·红蓝', c1: '#ef4444', c2: '#3b82f6' },
  ];

  const ANCHOR_IDS = ['target', 'caster', 'from_to', 'path', 'screen'];
  const ANCHOR_LABELS = { target: '目标', caster: '施法者', from_to: '连线', path: '沿途', screen: '全屏' };
  const VALID_ANCHORS = new Set(ANCHOR_IDS);

  const EASE_OPTIONS = [
    ['linear', '线性'],
    ['outExpo', '疾爆'],
    ['inExpo', '蓄力'],
    ['outBack', '回弹'],
    ['inOutQuint', '滑入'],
    ['pulse', '脉冲'],
  ];
  const EASE_IDS = EASE_OPTIONS.map(x => x[0]);
  const VALID_EASES = new Set(EASE_IDS);

  const BLEND_IDS = ['lighter', 'source-over', 'screen'];
  const BLEND_LABELS = { lighter: '辉光叠加', 'source-over': '实色清透', screen: '柔光滤色' };
  const VALID_BLENDS = new Set(BLEND_IDS);

  const PALETTE_CHIPS = [
    { id: 'star', label: '星穹蓝', c1: '#60a5fa', c2: '#e0f2fe' },
    { id: 'flame', label: '炽焰红', c1: '#f97316', c2: '#fef08a' },
    { id: 'thunder', label: '雷霆紫', c1: '#a78bfa', c2: '#fde047' },
    { id: 'frost', label: '寒霜青', c1: '#22d3ee', c2: '#ecfeff' },
    { id: 'holy', label: '圣辉金', c1: '#f59e0b', c2: '#fef9c3' },
    { id: 'void', label: '虚空蚀', c1: '#c026d3', c2: '#f5d0fe' },
    { id: 'aurora', label: '极光翠', c1: '#34d399', c2: '#38bdf8' },
  ];

  const RHYTHM_CHIPS = [
    { id: '1hit', label: '单段重锤', hits: [0.48], dur: 820, hitstopMs: 65, shakePower: 10 },
    { id: '2hit', label: '二连速斩', hits: [0.32, 0.62], dur: 840, hitstopMs: 55, shakePower: 8 },
    { id: '3hit', label: '三连疾奏', hits: [0.24, 0.46, 0.72], dur: 960, hitstopMs: 70, shakePower: 10 },
    { id: '4hit', label: '四连狂澜', hits: [0.2, 0.38, 0.56, 0.78], dur: 1120, hitstopMs: 85, shakePower: 12 },
  ];

  const STARTER_PRESETS = [
    {
      name: '星穹裂斩',
      dur: 860,
      primary: '#60a5fa',
      secondary: '#e0f2fe',
      startSfx: 'blade_unsheathe_flash',
      hitSfx: 'slash_heavy',
      hits: [0.34, 0.66],
      hitstopMs: 65,
      shakePower: 9,
      flashAlpha: 0.18,
      layers: [
        { kind: 'afterimage', t0: 0.0, t1: 0.42, anchor: 'from_to', color: 'primary', ease: 'outExpo', scale: 1.0, count: 4, angle: 0 },
        { kind: 'sword_wave', t0: 0.18, t1: 0.65, anchor: 'from_to', color: 'primary', ease: 'outExpo', scale: 1.25, count: 18, angle: -24 },
        { kind: 'cross_slash', t0: 0.44, t1: 0.90, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.2, count: 18, angle: 22 },
        { kind: 'burst', t0: 0.62, t1: 1.0, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.15, count: 26, angle: 0 },
      ],
    },
    {
      name: '雷狱贯通',
      dur: 920,
      primary: '#a78bfa',
      secondary: '#fde047',
      startSfx: 'beam_charge_fire',
      hitSfx: 'thunder_crack_boom',
      hits: [0.32, 0.54, 0.76],
      hitstopMs: 65,
      shakePower: 10,
      flashAlpha: 0.22,
      layers: [
        { kind: 'charge_sigil', t0: 0.0, t1: 0.38, anchor: 'caster', color: 'primary', ease: 'inExpo', scale: 0.95, count: 14, angle: 0 },
        { kind: 'chain_arc', t0: 0.22, t1: 0.84, anchor: 'path', color: 'secondary', ease: 'outExpo', scale: 1.15, count: 16, angle: 0 },
        { kind: 'beam', t0: 0.30, t1: 0.82, anchor: 'from_to', color: 'primary', ease: 'outExpo', scale: 1.2, count: 18, angle: 0 },
        { kind: 'decal', t0: 0.50, t1: 1.0, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.05, count: 8, angle: 0 },
      ],
    },
    {
      name: '刻时领域',
      dur: 1180,
      primary: '#f43f5e',
      secondary: '#fde68a',
      startSfx: 'clock_chime_freeze',
      hitSfx: 'ult_impact',
      hits: [0.42, 0.78],
      hitstopMs: 90,
      shakePower: 11,
      flashAlpha: 0.24,
      bannerText: '刻 时 凝 滞',
      layers: [
        { kind: 'timestop', t0: 0.0, t1: 0.72, anchor: 'screen', color: 'primary', ease: 'inOutQuint', scale: 1.0, count: 12, angle: 0 },
        { kind: 'banner', t0: 0.08, t1: 0.54, anchor: 'screen', color: 'secondary', ease: 'inOutQuint', scale: 1.0, count: 18, angle: 0 },
        { kind: 'charge_sigil', t0: 0.16, t1: 0.76, anchor: 'target', color: 'secondary', ease: 'outBack', scale: 1.3, count: 12, angle: 0 },
        { kind: 'rift', t0: 0.56, t1: 1.0, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.35, count: 20, angle: -18 },
      ],
    },
    {
      name: '陨星天降',
      dur: 1080,
      primary: '#f97316',
      secondary: '#fef08a',
      startSfx: 'gravity_hum',
      hitSfx: 'flame_roar_burst',
      hits: [0.58, 0.76],
      hitstopMs: 80,
      shakePower: 12,
      flashAlpha: 0.25,
      layers: [
        { kind: 'charge_sigil', t0: 0.0, t1: 0.45, anchor: 'target', color: 'primary', ease: 'inExpo', scale: 1.25, count: 10, angle: 0 },
        { kind: 'meteor', t0: 0.12, t1: 0.92, anchor: 'target', color: 'primary', ease: 'inExpo', scale: 1.3, count: 24, angle: 24 },
        { kind: 'ring', t0: 0.56, t1: 1.0, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.6, count: 16, angle: 0 },
        { kind: 'burst', t0: 0.58, t1: 1.0, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.3, count: 32, angle: 0 },
      ],
    },
    {
      name: '隙间裂界',
      dur: 940,
      primary: '#c026d3',
      secondary: '#f5d0fe',
      startSfx: 'gap_tear_rift',
      hitSfx: 'void_devour_thump',
      hits: [0.46, 0.74],
      hitstopMs: 70,
      shakePower: 10,
      flashAlpha: 0.2,
      layers: [
        { kind: 'rift', t0: 0.08, t1: 0.88, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.35, count: 22, angle: -14 },
        { kind: 'danmaku', t0: 0.22, t1: 0.92, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.2, count: 26, angle: 0 },
        { kind: 'ring', t0: 0.45, t1: 1.0, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.4, count: 12, angle: 0 },
      ],
    },
    {
      name: '极光弹幕',
      dur: 920,
      primary: '#34d399',
      secondary: '#38bdf8',
      startSfx: 'danmaku_spell_declare',
      hitSfx: 'danmaku_barrage_biu',
      hits: [0.30, 0.50, 0.72],
      hitstopMs: 40,
      shakePower: 6,
      flashAlpha: 0.14,
      layers: [
        { kind: 'charge_sigil', t0: 0.0, t1: 0.55, anchor: 'caster', color: 'primary', ease: 'outBack', scale: 1.05, count: 8, angle: 0 },
        { kind: 'danmaku', t0: 0.08, t1: 0.92, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.28, count: 32, angle: 0 },
        { kind: 'burst', t0: 0.50, t1: 1.0, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.1, count: 24, angle: 0 },
      ],
    },
    {
      name: '双色交汇湮灭炮',
      dur: 1080,
      primary: '#ef4444',
      secondary: '#3b82f6',
      startSfx: 'beam_charge_fire',
      hitSfx: 'ult_impact',
      hits: [0.46, 0.78],
      hitstopMs: 95,
      shakePower: 14,
      flashAlpha: 0.28,
      bannerText: '虚式 · 湮灭炮',
      layers: [
        { kind: 'charge_sigil', t0: 0.0, t1: 0.42, anchor: 'caster', color: 'primary', ease: 'inExpo', scale: 1.15, count: 12, angle: 0 },
        { kind: 'banner', t0: 0.05, t1: 0.48, anchor: 'screen', color: 'secondary', ease: 'inOutQuint', scale: 1.0, count: 16, angle: 0 },
        { kind: 'dual_beam', t0: 0.24, t1: 0.88, anchor: 'from_to', color: 'primary', ease: 'outExpo', scale: 1.35, count: 24, angle: 0 },
        { kind: 'void_pull', t0: 0.44, t1: 0.96, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.25, count: 22, angle: 0 },
        { kind: 'ring', t0: 0.62, t1: 1.0, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.55, count: 16, angle: 0 },
      ],
    },
    {
      name: '王财万剑齐射',
      dur: 1040,
      primary: '#f59e0b',
      secondary: '#fef08a',
      startSfx: 'magic_chime',
      hitSfx: 'slash_heavy',
      hits: [0.28, 0.48, 0.68, 0.86],
      hitstopMs: 65,
      shakePower: 11,
      flashAlpha: 0.2,
      bannerText: '王之财宝 · 齐射',
      layers: [
        { kind: 'charge_sigil', t0: 0.0, t1: 0.46, anchor: 'caster', color: 'primary', ease: 'outBack', scale: 1.2, count: 12, angle: 0 },
        { kind: 'banner', t0: 0.04, t1: 0.44, anchor: 'screen', color: 'secondary', ease: 'inOutQuint', scale: 1.0, count: 16, angle: 0 },
        { kind: 'blade_rain', t0: 0.14, t1: 0.92, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.3, count: 28, angle: 28 },
        { kind: 'burst', t0: 0.52, t1: 1.0, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.2, count: 24, angle: 0 },
      ],
    },
    {
      name: '怀表齿轮时停',
      dur: 1140,
      primary: '#f43f5e',
      secondary: '#fde68a',
      startSfx: 'clock_chime_freeze',
      hitSfx: 'ult_impact',
      hits: [0.46, 0.80],
      hitstopMs: 100,
      shakePower: 12,
      flashAlpha: 0.24,
      bannerText: '刻时凝滞 · 终弹',
      layers: [
        { kind: 'timestop', t0: 0.0, t1: 0.66, anchor: 'screen', color: 'primary', ease: 'inOutQuint', scale: 1.0, count: 12, angle: 0 },
        { kind: 'circle', t0: 0.08, t1: 0.72, anchor: 'target', color: 'secondary', ease: 'outBack', scale: 1.35, count: 12, angle: 0 },
        { kind: 'banner', t0: 0.08, t1: 0.50, anchor: 'screen', color: 'secondary', ease: 'inOutQuint', scale: 1.0, count: 16, angle: 0 },
        { kind: 'blade_rain', t0: 0.36, t1: 0.94, anchor: 'target', color: 'primary', ease: 'inExpo', scale: 1.2, count: 22, angle: 20 },
      ],
    },
    {
      name: '次元拔刀居合',
      dur: 940,
      primary: '#38bdf8',
      secondary: '#e0f2fe',
      startSfx: 'blade_unsheathe_flash',
      hitSfx: 'gap_tear_rift',
      hits: [0.30, 0.74],
      hitstopMs: 85,
      shakePower: 11,
      flashAlpha: 0.22,
      bannerText: '次元斩 · 绝',
      layers: [
        { kind: 'afterimage', t0: 0.0, t1: 0.42, anchor: 'from_to', color: 'primary', ease: 'outExpo', scale: 1.1, count: 5, angle: 0 },
        { kind: 'rift', t0: 0.24, t1: 0.88, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.4, count: 22, angle: -24 },
        { kind: 'cross_slash', t0: 0.50, t1: 0.94, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.35, count: 20, angle: 18 },
        { kind: 'decal', t0: 0.62, t1: 1.0, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.1, count: 8, angle: 0 },
      ],
    },
    {
      name: '圣光巨剑贯天',
      dur: 1080,
      primary: '#fbbf24',
      secondary: '#fffbeb',
      startSfx: 'holy_harp_mend',
      hitSfx: 'ult_impact',
      hits: [0.48, 0.76],
      hitstopMs: 90,
      shakePower: 13,
      flashAlpha: 0.26,
      bannerText: '誓约胜利之剑',
      layers: [
        { kind: 'charge_sigil', t0: 0.0, t1: 0.44, anchor: 'caster', color: 'primary', ease: 'inExpo', scale: 1.2, count: 12, angle: 0 },
        { kind: 'banner', t0: 0.05, t1: 0.46, anchor: 'screen', color: 'secondary', ease: 'inOutQuint', scale: 1.0, count: 16, angle: 0 },
        { kind: 'holy_pillar', t0: 0.22, t1: 0.94, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.35, count: 22, angle: 0 },
        { kind: 'ring', t0: 0.48, t1: 1.0, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.55, count: 18, angle: 0 },
      ],
    },
    {
      name: '日轮烈焰连斩',
      dur: 980,
      primary: '#f97316',
      secondary: '#fef08a',
      startSfx: 'blade_unsheathe_flash',
      hitSfx: 'flame_roar_burst',
      hits: [0.24, 0.48, 0.74],
      hitstopMs: 70,
      shakePower: 11,
      flashAlpha: 0.2,
      bannerText: '火之神神乐 · 圆舞',
      layers: [
        { kind: 'sword_wave', t0: 0.08, t1: 0.56, anchor: 'from_to', color: 'primary', ease: 'outExpo', scale: 1.25, count: 20, angle: -20 },
        { kind: 'vortex', t0: 0.22, t1: 0.88, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.25, count: 22, angle: 0 },
        { kind: 'cross_slash', t0: 0.48, t1: 0.92, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.3, count: 20, angle: 24 },
        { kind: 'burst', t0: 0.66, t1: 1.0, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.2, count: 26, angle: 0 },
      ],
    },
    {
      name: '无量空处',
      dur: 1180,
      primary: '#818cf8',
      secondary: '#e0e7ff',
      startSfx: 'clock_chime_freeze',
      hitSfx: 'void_devour_thump',
      hits: [0.52],
      hitstopMs: 110,
      shakePower: 10,
      flashAlpha: 0.28,
      bannerText: '领域展开 · 无量空处',
      layers: [
        { kind: 'timestop', t0: 0.0, t1: 0.78, anchor: 'screen', color: 'primary', ease: 'inOutQuint', scale: 1.0, count: 14, angle: 0 },
        { kind: 'banner', t0: 0.06, t1: 0.54, anchor: 'screen', color: 'secondary', ease: 'inOutQuint', scale: 1.0, count: 16, angle: 0 },
        { kind: 'void_pull', t0: 0.16, t1: 0.94, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.45, count: 28, angle: 0 },
        { kind: 'sound_ring', t0: 0.44, t1: 1.0, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.45, count: 16, angle: 0 },
      ],
    },
    {
      name: '星爆气流斩',
      dur: 1060,
      primary: '#22d3ee',
      secondary: '#f472b6',
      startSfx: 'blade_unsheathe_flash',
      hitSfx: 'slash_heavy',
      hits: [0.20, 0.38, 0.58, 0.80],
      hitstopMs: 80,
      shakePower: 12,
      flashAlpha: 0.22,
      bannerText: '星爆气流斩 · 十六连',
      layers: [
        { kind: 'afterimage', t0: 0.0, t1: 0.46, anchor: 'from_to', color: 'primary', ease: 'outExpo', scale: 1.1, count: 6, angle: 0 },
        { kind: 'cross_slash', t0: 0.16, t1: 0.62, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.25, count: 20, angle: -28 },
        { kind: 'cross_slash', t0: 0.42, t1: 0.86, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.38, count: 22, angle: 32 },
        { kind: 'burst', t0: 0.68, t1: 1.0, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.3, count: 30, angle: 0 },
      ],
    },
    {
      name: '绯红血月领域',
      dur: 1100,
      primary: '#ef4444',
      secondary: '#fecdd3',
      startSfx: 'gap_tear_rift',
      hitSfx: 'ult_impact',
      hits: [0.42, 0.76],
      hitstopMs: 85,
      shakePower: 11,
      flashAlpha: 0.22,
      bannerText: '血月狂宴 · 绯红降临',
      layers: [
        { kind: 'blood_moon', t0: 0.0, t1: 0.86, anchor: 'target', color: 'primary', ease: 'outBack', scale: 1.35, count: 16, angle: 0 },
        { kind: 'petal_storm', t0: 0.12, t1: 0.96, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.3, count: 28, angle: 15 },
        { kind: 'rift', t0: 0.36, t1: 0.92, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.25, count: 20, angle: -18 },
      ],
    },
    {
      name: '音律激光终章',
      dur: 1020,
      primary: '#a855f7',
      secondary: '#38bdf8',
      startSfx: 'guitar_shred',
      hitSfx: 'thunder_crack_boom',
      hits: [0.28, 0.56, 0.80],
      hitstopMs: 70,
      shakePower: 10,
      flashAlpha: 0.2,
      bannerText: '终曲 · 激光和弦',
      layers: [
        { kind: 'sound_ring', t0: 0.04, t1: 0.72, anchor: 'caster', color: 'secondary', ease: 'outExpo', scale: 1.25, count: 16, angle: 0 },
        { kind: 'laser_grid', t0: 0.20, t1: 0.88, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.3, count: 18, angle: 12 },
        { kind: 'burst', t0: 0.62, t1: 1.0, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.2, count: 26, angle: 0 },
      ],
    },
  ];

  const EXTRA_ATOM_MAP = Object.create(null);
  const EXTRA_KEYWORDS = [];
  const _seenExtraKeywordIds = new Set();

  const ATOM_CAT_META = [
    { id: '全部', icon: '✦', color: '#93c5fd' },
    { id: '基础通用', icon: '🧱', color: '#34d399' },
    { id: '斩击枪刃', icon: '⚔', color: '#f43f5e' },
    { id: '射线雷爆', icon: '⚡', color: '#f59e0b' },
    { id: '法阵领域', icon: '✧', color: '#a78bfa' },
    { id: '弹幕自然', icon: '🌸', color: '#ec4899' },
    { id: '时空异象', icon: '⏱', color: '#38bdf8' },
  ];

  function ensureAtomCatMeta(catId, icon, color) {
    const cid = String(catId || '').trim();
    if (!cid || cid === '全部') return;
    if (!ATOM_CAT_META.some(x => x && x.id === cid)) {
      ATOM_CAT_META.push({ id: cid, icon: icon || '🧩', color: color || '#60a5fa' });
    }
  }

  // 轻量 LRU 缓存（配方编译 / 技能语义匹配），扩展注册或热同步时自动失效
  const _COMPILE_CACHE_MAX = 96;
  const _SKILL_MATCH_CACHE_MAX = 160;
  const _compileCache = new Map();
  const _skillMatchCache = new Map();
  let _extVersion = 0;

  function invalidateComposerCaches(clearCompile) {
    _extVersion++;
    _skillMatchCache.clear();
    if (clearCompile) _compileCache.clear();
  }

  function cloneRecipeShallow(r) {
    if (!r || typeof r !== 'object') return r;
    const out = Object.assign({}, r);
    if (Array.isArray(r.hits)) out.hits = r.hits.slice();
    if (Array.isArray(r.layers)) out.layers = r.layers.map(l => Object.assign({}, l));
    return out;
  }

  function buildRecipeFingerprint(raw) {
    if (!raw || typeof raw !== 'object') return '__empty__';
    try {
      const ls = Array.isArray(raw.layers) ? raw.layers : [];
      let s = `${raw.name || ''}|${raw.dur || ''}|${raw.primary || ''}|${raw.secondary || ''}|${raw.startSfx || ''}|${raw.hitSfx || ''}|${raw.sfxPitch || ''}|${raw.sfxVol || ''}|${raw.sfxEcho || ''}|${raw.sfxWeight || ''}|${raw.hitAt || ''}|${Array.isArray(raw.hits) ? raw.hits.join(',') : ''}|${raw.hitstopMs || ''}|${raw.shakePower || ''}|${raw.flashAlpha || ''}|${raw.bannerText || ''}|${raw.styleFilter || ''}|${raw.camCue || ''}|${raw.hitReact || ''}|${raw.decalKind || ''}|${raw.decalTurns || ''}|${raw.aoeMode || ''}|L${ls.length}`;
      for (let i = 0; i < ls.length && i < MAX_LAYERS; i++) {
        const l = ls[i];
        if (!l) { s += ';0'; continue; }
        s += `;${l.kind || ''},${l.t0},${l.t1},${l.anchor || ''},${l.color || ''},${l.tint || ''},${l.ease || ''},${l.scale},${l.count},${l.angle},${l.opacity},${l.ox},${l.oy},${l.blend || ''},${l.muted ? 1 : 0},${l.sfx || ''},${l.text || ''}`;
      }
      return s;
    } catch (e) {
      return '';
    }
  }

  function registerAtom(a) {
    if (!a || !a.id || typeof a.draw !== 'function') return false;
    const id = String(a.id).trim();
    if (!id) return false;
    EXTRA_ATOM_MAP[id] = Object.assign({}, a, { id });
    if (a.cat) ensureAtomCatMeta(a.cat, a.catIcon || a.icon, a.catColor);
    const existing = LAYER_KINDS.find(x => x.id === id);
    if (existing) {
      if (a.label) existing.label = a.label;
      if (a.tip) existing.tip = a.tip;
    } else {
      LAYER_KINDS.push({ id, label: a.label || id, tip: a.tip || '扩展程序化积木' });
      KIND_IDS.push(id);
      VALID_KINDS.add(id);
    }
    invalidateComposerCaches(true);
    return true;
  }

  function registerPalette(p) {
    if (!p || !p.id || !p.c1 || !p.c2) return false;
    const id = String(p.id).trim();
    if (!id) return false;
    const entry = { id, label: p.label || id, c1: p.c1, c2: p.c2 };
    const si = PHASE_SKIN_CHIPS.findIndex(x => x.id === id);
    if (si >= 0) PHASE_SKIN_CHIPS[si] = entry; else PHASE_SKIN_CHIPS.push(entry);
    const pi = PALETTE_CHIPS.findIndex(x => x.id === id);
    if (pi >= 0) PALETTE_CHIPS[pi] = entry; else PALETTE_CHIPS.push(entry);
    invalidateComposerCaches(false);
    return true;
  }

  function registerPreset(pr) {
    if (!pr || !pr.name) return false;
    const key = pr.id || pr.name;
    const idx = STARTER_PRESETS.findIndex(x => x && ((x.id && x.id === key) || x.name === pr.name));
    if (idx >= 0) STARTER_PRESETS[idx] = pr;
    else STARTER_PRESETS.push(pr);
    invalidateComposerCaches(false);
    return true;
  }

  function registerSfx(id, label, synthOrRecipe) {
    const key = String(id || '').trim();
    if (!key) return false;
    const lbl = String(label || key).trim();
    if (synthOrRecipe) {
      const bfx = getBoardFx();
      if (bfx && typeof bfx.registerSfx === 'function') {
        try { bfx.registerSfx(key, synthOrRecipe); } catch (e) {}
      }
    }
    const idx = SFX_OPTIONS.findIndex(x => x[0] === key);
    if (idx >= 0) SFX_OPTIONS[idx][1] = lbl;
    else {
      SFX_OPTIONS.push([key, lbl]);
      SFX_IDS.push(key);
      VALID_SFX.add(key);
    }
    return true;
  }

  function registerSfxRecipe(id, label, recipe) {
    return registerSfx(id, label, recipe);
  }

  function registerSfxPack(pk) {
    if (!pk || !pk.id || !pk.label) return false;
    const id = String(pk.id).trim();
    const entry = { id, label: String(pk.label), s1: pk.s1 || '', s2: pk.s2 || '' };
    const idx = SFX_PACKS.findIndex(x => x.id === id);
    if (idx >= 0) SFX_PACKS[idx] = entry;
    else SFX_PACKS.push(entry);
    return true;
  }

  function registerKeyword(item) {
    if (!item || !item.pattern) return false;
    const key = item.id || String(item.pattern);
    if (_seenExtraKeywordIds.has(key)) {
      const idx = EXTRA_KEYWORDS.findIndex(x => (x.id || String(x.pattern)) === key);
      if (idx >= 0) EXTRA_KEYWORDS[idx] = item;
      invalidateComposerCaches(false);
      return true;
    }
    EXTRA_KEYWORDS.push(item);
    _seenExtraKeywordIds.add(key);
    invalidateComposerCaches(false);
    return true;
  }

  let _extMergeSig = '';
  let _extObjSeq = 0;
  const _extObjIds = (typeof WeakMap === 'function') ? new WeakMap() : null;
  function _getExtRefId(obj) {
    if (!obj || (typeof obj !== 'object' && typeof obj !== 'function')) return 0;
    if (!_extObjIds) return 1;
    let id = _extObjIds.get(obj);
    if (!id) {
      id = ++_extObjSeq;
      _extObjIds.set(obj, id);
    }
    return id;
  }
  function _extArrDigest(arr) {
    let h = (2166136261 ^ arr.length) >>> 0;
    for (let i = 0; i < arr.length; i++) {
      const it = arr[i];
      const rid = _getExtRefId(it);
      h = Math.imul(h ^ rid, 16777619) >>> 0;
      if (it && typeof it === 'object' && typeof it.draw === 'function') {
        h = Math.imul(h ^ _getExtRefId(it.draw), 16777619) >>> 0;
      }
    }
    return `${arr.length}#${h.toString(36)}`;
  }
  function mergeExternalExtensions() {
    if (!P || typeof P !== 'object') return;
    const extAtoms = Array.isArray(P.__NJ_FX_EXTRA_ATOMS__) ? P.__NJ_FX_EXTRA_ATOMS__ : [];
    const extPals = Array.isArray(P.__NJ_FX_EXTRA_PALETTES__) ? P.__NJ_FX_EXTRA_PALETTES__ : [];
    const extPresets = Array.isArray(P.__NJ_FX_EXTRA_PRESETS__) ? P.__NJ_FX_EXTRA_PRESETS__ : [];
    const extKws = Array.isArray(P.__NJ_FX_EXTRA_KEYWORDS__) ? P.__NJ_FX_EXTRA_KEYWORDS__ : [];
    const extRev = Number(P.__NJ_FX_EXT_REV__) || 0;
    const sig = `${extRev}|${_extArrDigest(extAtoms)}:${_extArrDigest(extPals)}:${_extArrDigest(extPresets)}:${_extArrDigest(extKws)}`;
    if (sig === _extMergeSig) return;
    _extMergeSig = sig;
    // 1. 合并外部积木（07w P.__NJ_FX_EXTRA_ATOMS__）
    for (let i = 0; i < extAtoms.length; i++) registerAtom(extAtoms[i]);
    // 2. 合并外部配色盘（07w P.__NJ_FX_EXTRA_PALETTES__）
    for (let i = 0; i < extPals.length; i++) registerPalette(extPals[i]);
    // 3. 合并外部招牌大招母版（07v P.__NJ_FX_EXTRA_PRESETS__）
    for (let i = 0; i < extPresets.length; i++) registerPreset(extPresets[i]);
    // 4. 合并外部语义速配词库（07v P.__NJ_FX_EXTRA_KEYWORDS__）
    for (let i = 0; i < extKws.length; i++) registerKeyword(extKws[i]);
  }
  mergeExternalExtensions();

  const clamp = (v, lo, hi) => (v < lo ? lo : (v > hi ? hi : v));
  const escHtml = (s) => String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  function applyEase(ease, t) {
    const x = clamp(t, 0, 1);
    if (ease === 'outExpo') return x >= 1 ? 1 : 1 - Math.pow(2, -10 * x);
    if (ease === 'inExpo') return x <= 0 ? 0 : Math.pow(2, 10 * (x - 1));
    if (ease === 'outBack') {
      const c1 = 1.70158, c3 = c1 + 1;
      return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
    }
    if (ease === 'inOutQuint') return x < 0.5 ? 16 * x * x * x * x * x : 1 - Math.pow(-2 * x + 2, 5) / 2;
    if (ease === 'pulse') return Math.sin(x * Math.PI);
    return x;
  }

  function sanitizeHex(hex, fallback) {
    const s = String(hex || '').trim();
    if (/^#[0-9a-fA-F]{6}$/.test(s)) return s.toLowerCase();
    if (/^#[0-9a-fA-F]{3}$/.test(s)) return ('#' + s[1] + s[1] + s[2] + s[2] + s[3] + s[3]).toLowerCase();
    return fallback;
  }

  const _HEX_RGB_CACHE = new Map();

  function hexToRgba(hex, alpha) {
    const key = typeof hex === 'string' ? hex : '';
    let rgb = _HEX_RGB_CACHE.get(key);
    if (rgb === undefined) {
      const h = sanitizeHex(hex, '#60a5fa');
      const r = parseInt(h.slice(1, 3), 16);
      const g = parseInt(h.slice(3, 5), 16);
      const b = parseInt(h.slice(5, 7), 16);
      rgb = `${r},${g},${b}`;
      if (_HEX_RGB_CACHE.size >= 256) {
        const oldest = _HEX_RGB_CACHE.keys().next().value;
        if (oldest !== undefined) _HEX_RGB_CACHE.delete(oldest);
      }
      _HEX_RGB_CACHE.set(key, rgb);
    }
    return `rgba(${rgb},${clamp(Number(alpha) || 0, 0, 1).toFixed(3)})`;
  }

  function defaultAnchorForKind(kind) {
    const ext = EXTRA_ATOM_MAP[kind];
    if (ext && ext.defaultAnchor && VALID_ANCHORS.has(ext.defaultAnchor)) return ext.defaultAnchor;
    if (kind === 'timestop' || kind === 'banner') return 'screen';
    if (kind === 'chain_arc') return 'path';
    if (kind === 'beam' || kind === 'bolt' || kind === 'sword_wave' || kind === 'afterimage') return 'from_to';
    return 'target';
  }

  const STYLE_FILTERS = [
    { id: 'none', label: '原色' },
    { id: 'ink', label: '🖋 水墨飞白' },
    { id: 'cyber', label: '⚡ 赛博故障' },
    { id: 'manga', label: '📰 漫画网点' },
    { id: 'holy', label: '✦ 圣辉流光' },
  ];
  const VALID_STYLE_FILTERS = new Set(STYLE_FILTERS.map(x => x.id));
  const SFX_ECHO_OPTIONS = [
    [0, '回响:关'], [1, '回响:轻'], [2, '回响:三连'],
  ];
  const SFX_WEIGHT_OPTIONS = [
    [0, '厚重:标准'], [1, '厚重:加厚'], [2, '厚重:重炮'],
  ];
  const CAM_CUES = [
    { id: 'none', label: '原镜头' },
    { id: 'letterbox', label: '🎬 黑边切入' },
    { id: 'zoom_hit', label: '🔍 命中微推' },
    { id: 'dash_pan', label: '💨 挥击甩镜' },
  ];
  const VALID_CAM_CUES = new Set(CAM_CUES.map(x => x.id));
  const HIT_REACTS = [
    { id: 'normal', label: '标准震退' },
    { id: 'launch', label: '🎈 浮空滞空' },
    { id: 'slice_ghost', label: '⚔ 斩击错位' },
    { id: 'freeze_lock', label: '❄ 冰封定格' },
  ];
  const VALID_HIT_REACTS = new Set(HIT_REACTS.map(x => x.id));
  const DECAL_KINDS = [
    { id: '', label: '无留痕' },
    { id: 'scorch', label: '🔥 焦土灼痕' },
    { id: 'shard', label: '❄ 冰晶碎石' },
    { id: 'crack', label: '⚡ 斩裂地痕' },
    { id: 'rune', label: '✦ 符阵刻印' },
    { id: 'rift', label: '🕳 虚空裂纹' },
  ];
  const VALID_DECAL_KINDS = new Set(DECAL_KINDS.map(x => x.id));
  const AOE_MODES = [
    { id: 'single', label: '单体精准' },
    { id: 'adjacent', label: '邻格溅射' },
    { id: 'row', label: '贯穿全排' },
    { id: 'all', label: '全场降临' },
  ];
  const VALID_AOE_MODES = new Set(AOE_MODES.map(x => x.id));

  function sanitizeLayer(raw) {
    const o = (raw && typeof raw === 'object') ? raw : {};
    const kind = VALID_KINDS.has(o.kind) ? o.kind : 'slash';
    const t0 = clamp(Number.isFinite(Number(o.t0)) ? Number(o.t0) : 0, 0, 0.92);
    const t1 = clamp(Number.isFinite(Number(o.t1)) ? Number(o.t1) : Math.min(1, t0 + 0.5), Math.min(1, t0 + 0.08), 1);
    const anchor = VALID_ANCHORS.has(o.anchor) ? o.anchor : defaultAnchorForKind(kind);
    const color = o.color === 'secondary' ? 'secondary' : 'primary';
    const ease = VALID_EASES.has(o.ease) ? o.ease : 'outExpo';
    const blend = VALID_BLENDS.has(o.blend) ? o.blend : 'lighter';
    const scale = clamp(Number.isFinite(Number(o.scale)) ? Number(o.scale) : 1, 0.25, 3.0);
    const count = Math.round(clamp(Number.isFinite(Number(o.count)) ? Number(o.count) : 16, 1, MAX_PARTICLES));
    const angle = Math.round(clamp(Number.isFinite(Number(o.angle)) ? Number(o.angle) : 0, -180, 180));
    const text = o.text ? String(o.text).trim().slice(0, 18) : '';
    const tint = (typeof o.tint === 'string' && /^#[0-9a-fA-F]{6}$/.test(o.tint.trim())) ? o.tint.trim() : '';
    const opacity = clamp(Number.isFinite(Number(o.opacity)) ? Number(o.opacity) : 1, 0.10, 1);
    const ox = clamp(Number.isFinite(Number(o.ox)) ? Number(o.ox) : 0, -1, 1);
    const oy = clamp(Number.isFinite(Number(o.oy)) ? Number(o.oy) : 0, -1, 1);
    const sfx = (typeof o.sfx === 'string' && o.sfx && VALID_SFX.has(o.sfx)) ? o.sfx : '';
    const out = { kind, t0: +t0.toFixed(2), t1: +t1.toFixed(2), anchor, color, ease, blend, scale: +scale.toFixed(2), count, angle };
    if (text) out.text = text;
    if (tint) out.tint = tint;
    if (opacity < 0.99) out.opacity = +opacity.toFixed(2);
    if (Math.abs(ox) >= 0.01) out.ox = +ox.toFixed(2);
    if (Math.abs(oy) >= 0.01) out.oy = +oy.toFixed(2);
    if (sfx) out.sfx = sfx;
    if (o.muted) out.muted = true;
    return out;
  }

  function sanitizeHits(rawHits, fallbackHitAt) {
    const arr = Array.isArray(rawHits) ? rawHits : [];
    const nums = arr.map(v => Number(v)).filter(Number.isFinite).map(v => +clamp(v, 0.08, 0.94).toFixed(2));
    if (!nums.length) {
      const ha = Number.isFinite(Number(fallbackHitAt)) ? +clamp(Number(fallbackHitAt), 0.1, 0.9).toFixed(2) : 0.42;
      return [ha];
    }
    const uniq = Array.from(new Set(nums)).sort((a, b) => a - b).slice(0, MAX_HITS);
    return uniq.length ? uniq : [0.42];
  }

  function sanitizeRecipe(raw) {
    const o = (raw && typeof raw === 'object') ? raw : {};
    const name = String(o.name || '自定特效').trim().slice(0, 24) || '自定特效';
    const dur = Math.round(clamp(Number.isFinite(Number(o.dur)) ? Number(o.dur) : 820, MIN_DUR, MAX_DUR));
    const primary = sanitizeHex(o.primary, '#60a5fa');
    const secondary = sanitizeHex(o.secondary, '#e0f2fe');
    const startSfx = VALID_SFX.has(o.startSfx) ? o.startSfx : 'slash_light';
    const hitSfx = VALID_SFX.has(o.hitSfx) ? o.hitSfx : 'slash_heavy';
    const sfxPitch = +clamp(Number.isFinite(Number(o.sfxPitch)) ? Number(o.sfxPitch) : 1, 0.6, 1.6).toFixed(2);
    const sfxVol = +clamp(Number.isFinite(Number(o.sfxVol)) ? Number(o.sfxVol) : 1, 0.3, 1.5).toFixed(2);
    const hits = sanitizeHits(o.hits, o.hitAt);
    const hitAt = hits[hits.length - 1];
    const hitstopMs = Math.round(clamp(Number.isFinite(Number(o.hitstopMs)) ? Number(o.hitstopMs) : 50, 0, 160));
    const shakePower = Math.round(clamp(Number.isFinite(Number(o.shakePower)) ? Number(o.shakePower) : 7, 0, 18));
    const flashAlpha = +clamp(Number.isFinite(Number(o.flashAlpha)) ? Number(o.flashAlpha) : 0.16, 0, 0.45).toFixed(2);
    const bannerText = String(o.bannerText || '').trim().slice(0, 18);
    const rawLayers = Array.isArray(o.layers) ? o.layers.slice(0, MAX_LAYERS) : [];
    const layers = rawLayers.length
      ? rawLayers.map(sanitizeLayer)
      : [sanitizeLayer({ kind: 'slash', t0: 0.15, t1: 0.8, anchor: 'target', color: 'primary', scale: 1.15, count: 16, angle: -25 })];
    const styleFilter = VALID_STYLE_FILTERS.has(o.styleFilter) ? o.styleFilter : 'none';
    const sfxEcho = Math.round(clamp(Number.isFinite(Number(o.sfxEcho)) ? Number(o.sfxEcho) : 0, 0, 2));
    const sfxWeight = Math.round(clamp(Number.isFinite(Number(o.sfxWeight)) ? Number(o.sfxWeight) : 0, 0, 2));
    const camCue = VALID_CAM_CUES.has(o.camCue) ? o.camCue : 'none';
    const hitReact = VALID_HIT_REACTS.has(o.hitReact) ? o.hitReact : 'normal';
    const decalKind = VALID_DECAL_KINDS.has(o.decalKind) ? o.decalKind : '';
    const decalTurns = Math.round(clamp(Number.isFinite(Number(o.decalTurns)) ? Number(o.decalTurns) : 2, 1, 3));
    const aoeMode = VALID_AOE_MODES.has(o.aoeMode) ? o.aoeMode : 'single';
    const out = { name, dur, primary, secondary, startSfx, hitSfx, hitAt, hits, hitstopMs, shakePower, flashAlpha, bannerText, layers };
    if (Math.abs(sfxPitch - 1) >= 0.01) out.sfxPitch = sfxPitch;
    if (Math.abs(sfxVol - 1) >= 0.01) out.sfxVol = sfxVol;
    if (styleFilter !== 'none') out.styleFilter = styleFilter;
    if (sfxEcho > 0) out.sfxEcho = sfxEcho;
    if (sfxWeight > 0) out.sfxWeight = sfxWeight;
    if (camCue !== 'none') out.camCue = camCue;
    if (hitReact !== 'normal') out.hitReact = hitReact;
    if (decalKind) { out.decalKind = decalKind; out.decalTurns = decalTurns; }
    if (aoeMode !== 'single') out.aoeMode = aoeMode;
    return out;
  }

  // ==================== 短分享码 NJFX1 / NJFX2 / NJFXP1 ====================
  function crc16Ccitt(str) {
    let crc = 0xFFFF;
    for (let i = 0; i < str.length; i++) {
      crc ^= (str.charCodeAt(i) & 0xFF) << 8;
      for (let j = 0; j < 8; j++) {
        crc = (crc & 0x8000) ? (((crc << 1) ^ 0x1021) & 0xFFFF) : ((crc << 1) & 0xFFFF);
      }
    }
    return crc.toString(16).toUpperCase().padStart(4, '0');
  }

  function utf8ToBase64Url(str) {
    let bytes;
    if (typeof TextEncoder !== 'undefined') {
      bytes = new TextEncoder().encode(str);
    } else {
      const enc = unescape(encodeURIComponent(str));
      bytes = new Uint8Array(enc.length);
      for (let i = 0; i < enc.length; i++) bytes[i] = enc.charCodeAt(i);
    }
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    const b64 = (typeof btoa === 'function')
      ? btoa(bin)
      : (typeof Buffer !== 'undefined' ? Buffer.from(bytes).toString('base64') : '');
    return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
  }

  function base64UrlToUtf8(b64u) {
    const pad = b64u.length % 4 === 0 ? '' : '='.repeat(4 - (b64u.length % 4));
    const b64 = b64u.replace(/-/g, '+').replace(/_/g, '/') + pad;
    if (typeof atob === 'function') {
      const bin = atob(b64);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      if (typeof TextDecoder !== 'undefined') return new TextDecoder().decode(bytes);
      return decodeURIComponent(escape(bin));
    }
    if (typeof Buffer !== 'undefined') return Buffer.from(b64, 'base64').toString('utf8');
    throw new Error('Base64 decoder unavailable');
  }

  function packCompactV2(rawRecipe) {
    const r = sanitizeRecipe(rawRecipe);
    const out = {
      n: r.name,
      d: r.dur,
      c1: r.primary.slice(1),
      c2: r.secondary.slice(1),
      s1: (() => { const idx = SFX_IDS.indexOf(r.startSfx); return (idx >= 0 && idx < 25) ? idx : r.startSfx; })(),
      s2: (() => { const idx = SFX_IDS.indexOf(r.hitSfx); return (idx >= 0 && idx < 25) ? idx : r.hitSfx; })(),
      ht: r.hits,
      hs: r.hitstopMs,
      sk: r.shakePower,
      fa: r.flashAlpha,
      l: r.layers.map(l => {
        const kIdx = KIND_IDS.indexOf(l.kind);
        const row = [
          (kIdx >= 0 && kIdx < 27) ? kIdx : l.kind,
          l.t0, l.t1,
          Math.max(0, ANCHOR_IDS.indexOf(l.anchor)),
          l.color === 'secondary' ? 1 : 0,
          l.scale, l.count, l.angle,
          Math.max(0, EASE_IDS.indexOf(l.ease)),
          Math.max(0, BLEND_IDS.indexOf(l.blend)),
        ];
        const hasOp = l.opacity != null && l.opacity < 0.99;
        const hasOx = l.ox != null && Math.abs(l.ox) >= 0.01;
        const hasOy = l.oy != null && Math.abs(l.oy) >= 0.01;
        const hasSfx = !!(l.sfx && VALID_SFX.has(l.sfx));
        if (l.text || l.tint || hasOp || hasOx || hasOy || hasSfx) {
          row.push(l.text || '');
          if (l.tint || hasOp || hasOx || hasOy || hasSfx) {
            row.push(l.tint ? l.tint.slice(1) : '');
            if (hasOp || hasOx || hasOy || hasSfx) {
              row.push(hasOp ? l.opacity : 1);
              if (hasOx || hasOy || hasSfx) {
                row.push(hasOx ? l.ox : 0);
                if (hasOy || hasSfx) {
                  row.push(hasOy ? l.oy : 0);
                  if (hasSfx) {
                    const lsIdx = SFX_IDS.indexOf(l.sfx);
                    row.push((lsIdx >= 0 && lsIdx < 25) ? lsIdx : l.sfx);
                  }
                }
              }
            }
          }
        }
        return row;
      }),
    };
    if (r.bannerText) out.bt = r.bannerText;
    if (r.sfxPitch && Math.abs(r.sfxPitch - 1) >= 0.01) out.sp = r.sfxPitch;
    if (r.sfxVol && Math.abs(r.sfxVol - 1) >= 0.01) out.sv = r.sfxVol;
    if (r.styleFilter && r.styleFilter !== 'none') out.sf = r.styleFilter;
    if (r.sfxEcho > 0) out.se = r.sfxEcho;
    if (r.sfxWeight > 0) out.sw = r.sfxWeight;
    if (r.camCue && r.camCue !== 'none') out.cm = r.camCue;
    if (r.hitReact && r.hitReact !== 'normal') out.hr = r.hitReact;
    if (r.decalKind) { out.dk = r.decalKind; if (r.decalTurns && r.decalTurns !== 2) out.dt = r.decalTurns; }
    if (r.aoeMode && r.aoeMode !== 'single') out.am = r.aoeMode;
    return out;
  }

  function unpackCompactV2(p) {
    if (!p || typeof p !== 'object') return sanitizeRecipe({});
    const layers = Array.isArray(p.l) ? p.l.slice(0, MAX_LAYERS).map(arr => {
      if (!Array.isArray(arr)) return sanitizeLayer({});
      return sanitizeLayer({
        kind: typeof arr[0] === 'number' ? KIND_IDS[arr[0]] : arr[0],
        t0: arr[1], t1: arr[2],
        anchor: typeof arr[3] === 'number' ? ANCHOR_IDS[arr[3]] : arr[3],
        color: arr[4] ? 'secondary' : 'primary',
        scale: arr[5], count: arr[6], angle: arr[7],
        ease: typeof arr[8] === 'number' ? EASE_IDS[arr[8]] : arr[8],
        blend: typeof arr[9] === 'number' ? BLEND_IDS[arr[9]] : arr[9],
        text: arr[10] || '',
        tint: arr[11] ? ('#' + String(arr[11]).replace(/^#/, '')) : '',
        opacity: arr[12] != null ? Number(arr[12]) : 1,
        ox: arr[13] != null ? Number(arr[13]) : 0,
        oy: arr[14] != null ? Number(arr[14]) : 0,
        sfx: arr[15] != null ? (typeof arr[15] === 'number' ? SFX_IDS[arr[15]] : arr[15]) : '',
      });
    }) : [];
    return sanitizeRecipe({
      name: p.n,
      dur: p.d,
      primary: p.c1 ? ('#' + String(p.c1).replace(/^#/, '')) : undefined,
      secondary: p.c2 ? ('#' + String(p.c2).replace(/^#/, '')) : undefined,
      startSfx: typeof p.s1 === 'number' ? SFX_IDS[p.s1] : p.s1,
      hitSfx: typeof p.s2 === 'number' ? SFX_IDS[p.s2] : p.s2,
      sfxPitch: p.sp != null ? Number(p.sp) : 1,
      sfxVol: p.sv != null ? Number(p.sv) : 1,
      styleFilter: p.sf || 'none',
      sfxEcho: p.se != null ? Number(p.se) : 0,
      sfxWeight: p.sw != null ? Number(p.sw) : 0,
      camCue: p.cm || 'none',
      hitReact: p.hr || 'normal',
      decalKind: p.dk || '',
      decalTurns: p.dt != null ? Number(p.dt) : 2,
      aoeMode: p.am || 'single',
      hits: Array.isArray(p.ht) ? p.ht : undefined,
      hitAt: p.ha,
      hitstopMs: p.hs,
      shakePower: p.sk,
      flashAlpha: p.fa,
      bannerText: p.bt || '',
      layers,
    });
  }

  function encodeShareCode(rawRecipe, opts) {
    if (opts && opts.v1) {
      const r = sanitizeRecipe(rawRecipe);
      const c = {
        v: 1, n: r.name, d: r.dur, c1: r.primary.slice(1), c2: r.secondary.slice(1),
        s1: r.startSfx, s2: r.hitSfx, ha: r.hitAt, hs: r.hitstopMs, sk: r.shakePower, fa: r.flashAlpha,
        l: r.layers.map(l => [l.kind, l.t0, l.t1, l.anchor, l.color === 'secondary' ? 1 : 0, l.scale, l.count, l.angle]),
      };
      const payload = utf8ToBase64Url(JSON.stringify(c));
      return `NJFX1:${payload}.${crc16Ccitt(payload)}`;
    }
    const payload = utf8ToBase64Url(JSON.stringify(packCompactV2(rawRecipe)));
    return `NJFX2:${payload}.${crc16Ccitt(payload)}`;
  }

  function encodePackCode(listOrBindings, packName) {
    const src = Array.isArray(listOrBindings) && listOrBindings.length ? listOrBindings : _bindings;
    const entries = src.filter(b => b && b.keyword && b.recipe).slice(0, 24).map(b => [
      String(b.keyword).trim().slice(0, 32),
      packCompactV2(b.recipe),
    ]);
    if (!entries.length) return '';
    const compact = { v: 1, p: String(packName || '角色特效合集').trim().slice(0, 24), b: entries };
    const payload = utf8ToBase64Url(JSON.stringify(compact));
    return `NJFXP1:${payload}.${crc16Ccitt(payload)}`;
  }

  function formatShareCard(rawRecipe, code) {
    const r = sanitizeRecipe(rawRecipe);
    const shareCode = code || encodeShareCode(r);
    const flt = STYLE_FILTERS.find(x => x.id === (r.styleFilter || 'none'));
    const cam = CAM_CUES.find(x => x.id === (r.camCue || 'none'));
    const aoe = AOE_MODES.find(x => x.id === (r.aoeMode || 'single'));
    const tags = [`${r.layers.length}层`, `${r.hits.length}段打击`, `${r.dur}ms`];
    if (flt && flt.id !== 'none') tags.push(flt.label);
    if (cam && cam.id !== 'none') tags.push(cam.label);
    if (aoe && aoe.id !== 'single') tags.push(aoe.label);
    return `【拼好效 · ${r.name}】${tags.join(' · ')}\n${shareCode}`;
  }

  function formatPackCard(listOrBindings, packName, code) {
    const src = Array.isArray(listOrBindings) && listOrBindings.length ? listOrBindings : _bindings;
    const valid = src.filter(b => b && b.keyword && b.recipe).slice(0, 24);
    const packCode = code || encodePackCode(valid, packName);
    if (!packCode) return '';
    const title = String(packName || '角色特效合集').trim().slice(0, 24) || '角色特效合集';
    const names = valid.slice(0, 6).map(b => b.keyword).join(' / ') + (valid.length > 6 ? ' …' : '');
    return `【拼好效角色合集 · ${title}】共 ${valid.length} 招（${names}）\n${packCode}`;
  }

  function autoAlignHits(rawRecipe) {
    const r = sanitizeRecipe(rawRecipe);
    const nonMeta = r.layers.filter(l => !l.muted && l.kind !== 'banner' && l.kind !== 'timestop' && l.kind !== 'charge_sigil' && l.kind !== 'energy_gather');
    const pool = nonMeta.length ? nonMeta : r.layers.filter(l => !l.muted);
    if (!pool.length) return r;
    const candidates = [];
    pool.forEach(l => {
      const span = Math.max(0.08, l.t1 - l.t0);
      if (l.anchor === 'target') {
        candidates.push({ t: l.t0 + span * 0.24, prio: 3 });
      } else if (l.anchor === 'from_to' || l.anchor === 'path') {
        candidates.push({ t: l.t0 + span * 0.68, prio: 2 });
      } else {
        candidates.push({ t: l.t0 + span * 0.48, prio: 1 });
      }
    });
    const highPrio = candidates.filter(c => c.prio >= 2);
    const picked = (highPrio.length ? highPrio : candidates)
      .map(c => +clamp(c.t, 0.12, 0.90).toFixed(2))
      .sort((a, b) => a - b);
    const merged = [];
    for (let i = 0; i < picked.length; i++) {
      if (!merged.length || picked[i] - merged[merged.length - 1] >= 0.10) {
        merged.push(picked[i]);
      }
    }
    const nextHits = merged.length ? merged.slice(0, MAX_HITS) : [0.46];
    return sanitizeRecipe(Object.assign({}, r, { hits: nextHits, hitAt: nextHits[nextHits.length - 1] }));
  }

  function decodeShareCode(rawCode) {
    const s = String(rawCode || '').trim();
    // 容错提取：支持直接粘贴群聊消息中的“名片摘要 + NJFX2:...”（不再要求整段文本严格仅含分享码）
    const m = s.match(/(NJFX1|NJFX2|NJFXP1):([A-Za-z0-9_-]+)\.([0-9A-Fa-f]{4})/);
    if (!m) return { ok: false, error: '未检测到有效分享码：应包含 NJFX1 / NJFX2 / NJFXP1:<编码>.<4位CRC16>' };
    const prefix = m[1];
    const payload = m[2];
    const expectedCrc = m[3].toUpperCase();
    if (crc16Ccitt(payload) !== expectedCrc) {
      return { ok: false, error: '校验码不匹配，分享码可能被截断或修改' };
    }
    try {
      const parsed = JSON.parse(base64UrlToUtf8(payload));
      if (!parsed || typeof parsed !== 'object') return { ok: false, error: '分享码内容为空' };
      if (prefix === 'NJFXP1') {
        const rawList = Array.isArray(parsed.b) ? parsed.b : [];
        const items = rawList.filter(it => Array.isArray(it) && it[0] && it[1]).slice(0, 24).map((it, idx) => ({
          idx,
          keyword: String(it[0]).trim().slice(0, 32),
          recipe: unpackCompactV2(it[1]),
          checked: true,
        }));
        if (!items.length) return { ok: false, error: '合集包内不含有效特效条目' };
        return { ok: true, format: 'NJFXP1', isPack: true, packName: String(parsed.p || '角色特效合集'), items };
      }
      const recipe = unpackCompactV2(parsed);
      return { ok: true, format: prefix, isPack: false, recipe };
    } catch (e) {
      return { ok: false, error: '分享码解码失败：' + (e && e.message ? e.message : '数据损坏') };
    }
  }

  // ==================== 语义速配 + 灵感随机骰 + 招式智能配效 ====================
  function pickPhaseSkinChip(phaseStr) {
    const ph = String(phaseStr || '').trim();
    const byId = (id) => PHASE_SKIN_CHIPS.find(p => p && p.id === id) || PHASE_SKIN_CHIPS[0];
    if (/炽|火|炎|焰/.test(ph)) return byId('flame');
    if (/雷|电/.test(ph)) return byId('thunder');
    if (/霜|冰|寒|冻|潮|水|海|雾/.test(ph)) return byId('frost');
    if (/圣|光|辉|金|岩|土|石/.test(ph)) return byId('holy');
    if (/蚀|暗|影|虚|冥|鬼/.test(ph)) return byId('void');
    if (/岚|风|气|木|生/.test(ph)) return byId('aurora');
    if (/血|猩红|绯/.test(ph)) return byId('crimson');
    if (/樱|花|蝶/.test(ph)) return byId('sakura');
    return byId('star');
  }

  function matchBuiltinKeywordSpec(kw) {
    if (!kw) return null;
    if (/无量空处|领域展开|固有结界|界域|结界/.test(kw)) {
      return { pal: { c1: '#818cf8', c2: '#e0e7ff' }, shape: 'void_pull', s1: 'clock_chime_freeze', s2: 'void_devour_thump', hits: [0.50], extras: ['timestop', 'banner'] };
    }
    if (/虚式|茈|湮灭炮|魔炮|双色|交汇|合束|终焉炮/.test(kw)) {
      return { pal: PHASE_SKIN_CHIPS[9], shape: 'dual_beam', s1: 'beam_charge_fire', s2: 'ult_impact', hits: [0.46, 0.78], extras: ['charge_sigil', 'banner'] };
    }
    if (/王财|王之财宝|无限剑制|万剑|剑雨|飞剑|千刃/.test(kw)) {
      return { pal: PHASE_SKIN_CHIPS[4], shape: 'blade_rain', s1: 'magic_chime', s2: 'slash_heavy', hits: [0.28, 0.48, 0.68, 0.86], extras: ['charge_sigil', 'banner'] };
    }
    if (/时停|时间|怀表|刻刻帝|秒针|静止|凝滞|世界|ザ・ワールド/.test(kw)) {
      return { pal: { c1: '#f43f5e', c2: '#fde68a' }, shape: 'blade_rain', s1: 'clock_chime_freeze', s2: 'ult_impact', hits: [0.44, 0.80], extras: ['timestop', 'banner'] };
    }
    if (/誓约|胜利之剑|excalibur|圣剑|裁决|天罚|神枪|朗基努斯/i.test(kw)) {
      return { pal: PHASE_SKIN_CHIPS[4], shape: 'holy_pillar', s1: 'holy_harp_mend', s2: 'ult_impact', hits: [0.48, 0.76], extras: ['charge_sigil', 'banner'] };
    }
    if (/血月|绯红|红月|吸血|血鬼|猩红|夜宴|真祖/.test(kw)) {
      return { pal: PHASE_SKIN_CHIPS[7], shape: 'blood_moon', s1: 'gap_tear_rift', s2: 'ult_impact', hits: [0.42, 0.76], extras: ['banner', 'decal'] };
    }
    if (/樱|花瓣|千本樱|吹雪|落英|散华|蝶|绯樱/.test(kw)) {
      return { pal: PHASE_SKIN_CHIPS[8], shape: 'petal_storm', s1: 'magic_chime', s2: 'slash_light', hits: [0.26, 0.52, 0.78], extras: ['charge_sigil'] };
    }
    if (/音律|和弦|乐章|交响|鸣奏|声波|共鸣|歌姬|安可/.test(kw)) {
      return { pal: PHASE_SKIN_CHIPS[2], shape: 'sound_ring', s1: 'guitar_shred', s2: 'stage_cheer', hits: [0.30, 0.62], extras: ['charge_sigil'] };
    }
    if (/龙卷|飓风|风暴|暴风|旋风|狂风|风之呼吸|岚/.test(kw)) {
      return { pal: PHASE_SKIN_CHIPS[6], shape: 'vortex', s1: 'slash_light', s2: 'quake_thud', hits: [0.26, 0.52, 0.78], extras: ['decal'] };
    }
    if (/激光|光网|网格|切割|矩阵|阵列|狙击|轨道/.test(kw)) {
      return { pal: PHASE_SKIN_CHIPS[3], shape: 'laser_grid', s1: 'beam_charge_fire', s2: 'gun_burst', hits: [0.24, 0.52, 0.78], extras: ['charge_sigil'] };
    }
    if (/黑洞|坍缩|引力|重力|地爆|吞噬|虚空|深渊/.test(kw)) {
      return { pal: PHASE_SKIN_CHIPS[5], shape: 'void_pull', s1: 'gravity_hum', s2: 'void_devour_thump', hits: [0.46, 0.78], extras: ['decal'] };
    }
    if (/星爆|气流斩|二刀流|连斩|乱舞|欧拉|木大|十六连/.test(kw)) {
      return { pal: { c1: '#22d3ee', c2: '#f472b6' }, shape: 'afterimage', s1: 'blade_unsheathe_flash', s2: 'slash_heavy', hits: [0.20, 0.38, 0.58, 0.80], extras: ['banner'] };
    }
    if (/日之呼吸|火之神|神乐|陨石|天坠|流星|火|炎|焰|焚|炽|爆/.test(kw)) {
      return { pal: PHASE_SKIN_CHIPS[1], shape: 'meteor', s1: 'gravity_hum', s2: 'flame_roar_burst', hits: [0.46, 0.76], extras: ['charge_sigil'] };
    }
    if (/雷|电|霆|闪|紫霄|千鸟|雷切|电磁炮|超电磁/.test(kw)) {
      return { pal: PHASE_SKIN_CHIPS[2], shape: 'chain_arc', s1: 'beam_charge_fire', s2: 'thunder_crack_boom', hits: [0.28, 0.52, 0.76], extras: ['charge_sigil'] };
    }
    if (/空间|裂隙|隙间|次元|斩魄刀|卍解|伏魔|御厨子/.test(kw)) {
      return { pal: PHASE_SKIN_CHIPS[5], shape: 'rift', s1: 'gap_tear_rift', s2: 'slash_heavy', hits: [0.36, 0.74], extras: ['decal', 'banner'] };
    }
    if (/冰|霜|雪|冻|水|潮|沧|海|水之呼吸/.test(kw)) {
      return { pal: PHASE_SKIN_CHIPS[3], shape: 'petal_storm', s1: 'ice_crystal_shatter', s2: 'ice_crystal_shatter', hits: [0.32, 0.64], extras: ['charge_sigil'] };
    }
    if (/光|炮|束|射线|星穹|终焉|星爆炮/.test(kw)) {
      return { pal: PHASE_SKIN_CHIPS[4], shape: 'beam', s1: 'beam_charge_fire', s2: 'ult_impact', hits: [0.46], extras: ['banner', 'charge_sigil'] };
    }
    if (/弹幕|符卡|枪|连射|万箭|星环|魔导/.test(kw)) {
      return { pal: PHASE_SKIN_CHIPS[6], shape: 'danmaku', s1: 'danmaku_spell_declare', s2: 'danmaku_barrage_biu', hits: [0.24, 0.44, 0.64, 0.82], extras: ['charge_sigil'] };
    }
    if (/治愈|圣咏|护盾|守护|净化|回响|祈祷/.test(kw)) {
      return { pal: PHASE_SKIN_CHIPS[6], shape: 'sound_ring', s1: 'holy_harp_mend', s2: 'buff_bell', hits: [0.46], extras: ['charge_sigil'] };
    }
    if (/瞬|影|刺|居合|拔刀|剑|斩|刀/.test(kw)) {
      return { pal: PHASE_SKIN_CHIPS[0], shape: 'afterimage', s1: 'blade_unsheathe_flash', s2: 'slash_heavy', hits: [0.24, 0.46, 0.72], extras: [] };
    }
    return null;
  }

  function matchExtraKeywordRecipe(queryText, displayName) {
    if (!queryText || !EXTRA_KEYWORDS.length) return null;
    for (let i = 0; i < EXTRA_KEYWORDS.length; i++) {
      const item = EXTRA_KEYWORDS[i];
      if (!item || !item.pattern) continue;
      let matched = false;
      try {
        matched = item.pattern instanceof RegExp ? item.pattern.test(queryText) : new RegExp(item.pattern, 'i').test(queryText);
      } catch (e) {}
      if (!matched) continue;
      const nm = displayName || queryText;
      if (item.presetId) {
        const hitPreset = STARTER_PRESETS.find(p => p && p.id === item.presetId);
        if (hitPreset) {
          return sanitizeRecipe(Object.assign({}, hitPreset, {
            name: nm,
            bannerText: nm || item.bannerText || hitPreset.bannerText || '',
          }));
        }
      }
      return assembleQuickRecipe({
        name: nm || item.bannerText || '语义速配技',
        bannerText: nm || item.bannerText || '',
        shape: item.shape || 'sword_wave',
        primary: item.primary || PHASE_SKIN_CHIPS[0].c1,
        secondary: item.secondary || PHASE_SKIN_CHIPS[0].c2,
        hits: item.hits || [0.34, 0.66],
        startSfx: item.startSfx || 'blade_unsheathe_flash',
        hitSfx: item.hitSfx || 'slash_heavy',
        extras: Array.isArray(item.extras) ? item.extras : ['banner'],
      });
    }
    return null;
  }

  function buildQuickRecipeFromKeyword(rawKw) {
    mergeExternalExtensions();
    const kw = String(rawKw || '').trim();
    const extHit = matchExtraKeywordRecipe(kw, kw);
    if (extHit) return extHit;
    const spec = matchBuiltinKeywordSpec(kw) || {
      pal: PHASE_SKIN_CHIPS[0],
      shape: 'sword_wave',
      s1: 'blade_unsheathe_flash',
      s2: 'slash_heavy',
      hits: [0.34, 0.66],
      extras: [],
    };
    return assembleQuickRecipe({
      name: kw || '语义速配技',
      bannerText: kw || '',
      shape: spec.shape,
      primary: spec.pal.c1,
      secondary: spec.pal.c2,
      hits: spec.hits,
      startSfx: spec.s1,
      hitSfx: spec.s2,
      extras: spec.extras,
    });
  }

  function matchBestPresetForSkill(sk) {
    mergeExternalExtensions();
    const obj = (sk && typeof sk === 'object') ? sk : { name: String(sk || '') };
    const name = String(obj.name || '').trim() || '自定义招式';
    const desc = String(obj.desc || '').trim();
    const phase = String(obj.phase || '').trim();
    const slot = String(obj.slot || '').trim();
    const group = String(obj.group || '').trim();
    const cacheKey = `${_extVersion}|${name}|${desc}|${phase}|${slot}|${group}`;
    const cached = _skillMatchCache.get(cacheKey);
    if (cached) return cloneRecipeShallow(cached);

    const storeAndReturn = (recipe) => {
      if (_skillMatchCache.size >= _SKILL_MATCH_CACHE_MAX) {
        const oldest = _skillMatchCache.keys().next().value;
        if (oldest !== undefined) _skillMatchCache.delete(oldest);
      }
      _skillMatchCache.set(cacheKey, recipe);
      return cloneRecipeShallow(recipe);
    };

    const queryText = `${name} ${desc}`.trim();
    const isEnsemble = /合奏|重奏/.test(slot) || group === 'ensemble';
    const isUltSlot = isEnsemble || /终曲|奥义|解放/.test(`${slot} ${name}`);

    const upgradeForUlt = (recipe) => {
      if (!isUltSlot) return recipe;
      const r = sanitizeRecipe(recipe);
      if (r.hits.length < 3) {
        r.hits = isEnsemble ? [0.22, 0.46, 0.70, 0.88] : [0.24, 0.50, 0.78];
        r.hitAt = r.hits[r.hits.length - 1];
      }
      if (r.dur < 1020) r.dur = 1080;
      if (r.hitstopMs < 75) r.hitstopMs = 85;
      if (r.shakePower < 11) r.shakePower = 12;
      const hasBanner = r.layers.some(l => l.kind === 'banner');
      const hasSigil = r.layers.some(l => l.kind === 'charge_sigil');
      if (!hasSigil && r.layers.length < MAX_LAYERS) {
        r.layers.unshift(sanitizeLayer({ kind: 'charge_sigil', t0: 0.0, t1: 0.42, anchor: 'caster', color: 'primary', ease: 'inExpo', scale: 1.05, count: 10, angle: 0 }));
      }
      if (!hasBanner && r.layers.length < MAX_LAYERS) {
        r.layers.unshift(sanitizeLayer({ kind: 'banner', t0: 0.06, t1: 0.50, anchor: 'screen', color: 'secondary', ease: 'inOutQuint', scale: 1.0, count: 18, angle: 0, text: name }));
      }
      r.bannerText = r.bannerText || name;
      return r;
    };

    const extHit = matchExtraKeywordRecipe(queryText, name);
    if (extHit) return storeAndReturn(upgradeForUlt(extHit));

    const kwSpec = matchBuiltinKeywordSpec(queryText);
    if (kwSpec) {
      const extras = Array.isArray(kwSpec.extras) ? kwSpec.extras.slice() : [];
      if (isUltSlot) {
        if (!extras.includes('banner')) extras.push('banner');
        if (!extras.includes('charge_sigil')) extras.push('charge_sigil');
      }
      const pal = phase ? pickPhaseSkinChip(phase) : kwSpec.pal;
      const usePal = (kwSpec.pal === PHASE_SKIN_CHIPS[0] && phase) ? pal : kwSpec.pal;
      return storeAndReturn(upgradeForUlt(assembleQuickRecipe({
        name,
        bannerText: name,
        shape: kwSpec.shape,
        primary: usePal.c1,
        secondary: usePal.c2,
        hits: kwSpec.hits,
        startSfx: kwSpec.s1,
        hitSfx: kwSpec.s2,
        extras,
      })));
    }

    // 未命中特定母版：按 phase 映射 PHASE_SKIN_CHIPS 配色、按 slot 预选形态与节拍
    const pal = pickPhaseSkinChip(phase);
    let shape = 'sword_wave';
    let hits = [0.34, 0.66];
    let dur = 860;
    let hitstopMs = 60;
    let shakePower = 9;
    let startSfx = 'blade_unsheathe_flash';
    let hitSfx = 'slash_heavy';
    let extras = [];

    if (pal.id === 'flame') { shape = 'meteor'; startSfx = 'gravity_hum'; hitSfx = 'flame_roar_burst'; }
    else if (pal.id === 'thunder') { shape = 'chain_arc'; startSfx = 'beam_charge_fire'; hitSfx = 'thunder_crack_boom'; }
    else if (pal.id === 'frost') { shape = 'petal_storm'; startSfx = 'ice_crystal_shatter'; hitSfx = 'ice_crystal_shatter'; }
    else if (pal.id === 'holy') { shape = 'holy_pillar'; startSfx = 'holy_harp_mend'; hitSfx = 'ult_impact'; }
    else if (pal.id === 'void') { shape = 'void_pull'; startSfx = 'gravity_hum'; hitSfx = 'void_devour_thump'; }
    else if (pal.id === 'aurora') { shape = 'vortex'; startSfx = 'slash_light'; hitSfx = 'quake_thud'; }
    else if (pal.id === 'crimson') { shape = 'blood_moon'; startSfx = 'gap_tear_rift'; hitSfx = 'ult_impact'; }
    else if (pal.id === 'sakura') { shape = 'petal_storm'; startSfx = 'magic_chime'; hitSfx = 'slash_light'; }

    if (isEnsemble) {
      shape = 'sound_ring';
      hits = [0.22, 0.46, 0.70, 0.88];
      dur = 1120;
      hitstopMs = 85;
      shakePower = 12;
      startSfx = 'guitar_shred';
      hitSfx = 'stage_cheer';
      extras = ['charge_sigil', 'banner'];
    } else if (/终曲|奥义|解放/.test(slot)) {
      if (pal.id === 'star') shape = 'dual_beam';
      hits = [0.24, 0.48, 0.76];
      dur = 1080;
      hitstopMs = 85;
      shakePower = 12;
      extras = ['charge_sigil', 'banner'];
    } else if (/变奏/.test(slot)) {
      if (pal.id === 'star') shape = 'afterimage';
      hits = [0.24, 0.46, 0.72];
      dur = 960;
      hitstopMs = 70;
      shakePower = 10;
      extras = ['charge_sigil'];
    } else if (/间奏/.test(slot)) {
      hits = [0.32, 0.62];
      dur = 840;
      hitstopMs = 55;
      shakePower = 8;
    } else if (/引子/.test(slot)) {
      hits = [0.48];
      dur = 820;
      hitstopMs = 65;
      shakePower = 9;
    }

    return storeAndReturn(assembleQuickRecipe({
      name,
      bannerText: name,
      shape,
      primary: pal.c1,
      secondary: pal.c2,
      hits,
      dur,
      hitstopMs,
      shakePower,
      startSfx,
      hitSfx,
      extras,
    }));
  }

  function assembleQuickRecipe(cfg) {
    const layers = [];
    const extras = Array.isArray(cfg.extras) ? cfg.extras : [];
    if (extras.includes('timestop')) layers.push({ kind: 'timestop', t0: 0.0, t1: 0.68, anchor: 'screen', color: 'primary', ease: 'inOutQuint', scale: 1.0, count: 12, angle: 0 });
    if (extras.includes('banner')) layers.push({ kind: 'banner', t0: 0.06, t1: 0.50, anchor: 'screen', color: 'secondary', ease: 'inOutQuint', scale: 1.0, count: 18, angle: 0 });
    if (extras.includes('charge_sigil')) layers.push({ kind: 'charge_sigil', t0: 0.0, t1: 0.42, anchor: 'caster', color: 'primary', ease: 'inExpo', scale: 1.05, count: 10, angle: 0 });
    const sh = cfg.shape || 'sword_wave';
    if (sh === 'afterimage') {
      layers.push({ kind: 'afterimage', t0: 0.06, t1: 0.52, anchor: 'from_to', color: 'primary', ease: 'outExpo', scale: 1.05, count: 4, angle: 0 });
      layers.push({ kind: 'cross_slash', t0: 0.36, t1: 0.88, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.25, count: 18, angle: -24 });
    } else if (sh === 'meteor') {
      layers.push({ kind: 'meteor', t0: 0.10, t1: 0.90, anchor: 'target', color: 'primary', ease: 'inExpo', scale: 1.3, count: 24, angle: 22 });
      layers.push({ kind: 'ring', t0: 0.56, t1: 1.0, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.5, count: 16, angle: 0 });
    } else if (sh === 'chain_arc') {
      layers.push({ kind: 'chain_arc', t0: 0.16, t1: 0.84, anchor: 'path', color: 'secondary', ease: 'outExpo', scale: 1.15, count: 16, angle: 0 });
      layers.push({ kind: 'bolt', t0: 0.28, t1: 0.86, anchor: 'from_to', color: 'primary', ease: 'outExpo', scale: 1.1, count: 12, angle: 0 });
    } else if (sh === 'rift') {
      layers.push({ kind: 'rift', t0: 0.16, t1: 0.90, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.35, count: 22, angle: -16 });
      layers.push({ kind: 'ring', t0: 0.42, t1: 0.96, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.35, count: 14, angle: 0 });
    } else if (sh === 'beam') {
      layers.push({ kind: 'beam', t0: 0.18, t1: 0.82, anchor: 'from_to', color: 'primary', ease: 'outExpo', scale: 1.25, count: 18, angle: 0 });
      layers.push({ kind: 'ring', t0: 0.40, t1: 0.95, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.35, count: 16, angle: 0 });
    } else if (sh === 'dual_beam') {
      layers.push({ kind: 'dual_beam', t0: 0.18, t1: 0.86, anchor: 'from_to', color: 'primary', ease: 'outExpo', scale: 1.32, count: 22, angle: 0 });
      layers.push({ kind: 'ring', t0: 0.46, t1: 0.98, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.48, count: 16, angle: 0 });
    } else if (sh === 'danmaku') {
      layers.push({ kind: 'danmaku', t0: 0.08, t1: 0.90, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.25, count: 30, angle: 0 });
    } else if (sh === 'blade_rain') {
      layers.push({ kind: 'blade_rain', t0: 0.12, t1: 0.90, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.28, count: 26, angle: 26 });
    } else if (sh === 'void_pull') {
      layers.push({ kind: 'void_pull', t0: 0.12, t1: 0.92, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.35, count: 24, angle: 0 });
      layers.push({ kind: 'ring', t0: 0.50, t1: 0.98, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.4, count: 14, angle: 0 });
    } else if (sh === 'petal_storm') {
      layers.push({ kind: 'petal_storm', t0: 0.08, t1: 0.94, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.25, count: 28, angle: 16 });
      layers.push({ kind: 'slash', t0: 0.34, t1: 0.84, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.2, count: 16, angle: -24 });
    } else if (sh === 'sound_ring') {
      layers.push({ kind: 'sound_ring', t0: 0.10, t1: 0.92, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.32, count: 18, angle: 0 });
    } else if (sh === 'blood_moon') {
      layers.push({ kind: 'blood_moon', t0: 0.06, t1: 0.88, anchor: 'target', color: 'primary', ease: 'outBack', scale: 1.35, count: 16, angle: 0 });
      layers.push({ kind: 'petal_storm', t0: 0.20, t1: 0.96, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.2, count: 22, angle: 14 });
    } else if (sh === 'vortex') {
      layers.push({ kind: 'vortex', t0: 0.12, t1: 0.92, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.3, count: 22, angle: 0 });
    } else if (sh === 'laser_grid') {
      layers.push({ kind: 'laser_grid', t0: 0.14, t1: 0.88, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.3, count: 18, angle: 14 });
    } else if (sh === 'holy_pillar') {
      layers.push({ kind: 'holy_pillar', t0: 0.16, t1: 0.94, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.35, count: 22, angle: 0 });
      layers.push({ kind: 'ring', t0: 0.46, t1: 0.98, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.5, count: 16, angle: 0 });
    } else if (EXTRA_ATOM_MAP[sh]) {
      const ext = EXTRA_ATOM_MAP[sh];
      const hasPair = ext.quickPair && typeof ext.quickPair === 'object' && ext.quickPair.kind;
      layers.push({ kind: sh, t0: 0.08, t1: hasPair ? 0.58 : 0.90, anchor: defaultAnchorForKind(sh), color: 'primary', ease: 'outExpo', scale: ext.defaultScale || 1.25, count: ext.defaultCount || 18, angle: 0 });
      if (hasPair && layers.length < MAX_LAYERS) {
        const qp = ext.quickPair;
        layers.push({
          kind: qp.kind,
          t0: qp.t0 != null ? qp.t0 : 0.46,
          t1: qp.t1 != null ? qp.t1 : 1.0,
          anchor: qp.anchor || defaultAnchorForKind(qp.kind),
          color: qp.color || 'primary',
          ease: qp.ease || 'outExpo',
          scale: qp.scale || 1.4,
          count: qp.count || 22,
          angle: qp.angle || 0,
        });
      }
    } else {
      layers.push({ kind: 'sword_wave', t0: 0.14, t1: 0.68, anchor: 'from_to', color: 'primary', ease: 'outExpo', scale: 1.25, count: 18, angle: -22 });
      layers.push({ kind: 'slash', t0: 0.32, t1: 0.86, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.2, count: 16, angle: 26 });
    }
    layers.push({ kind: 'burst', t0: 0.50, t1: 1.0, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.15, count: 24, angle: 0 });
    if (extras.includes('decal') && layers.length < MAX_LAYERS) {
      layers.push({ kind: 'decal', t0: 0.48, t1: 1.0, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.05, count: 8, angle: 0 });
    }
    return sanitizeRecipe({
      name: cfg.name || '极速特效',
      dur: cfg.dur || (extras.includes('timestop') || extras.includes('banner') ? 1060 : 880),
      primary: cfg.primary || '#60a5fa',
      secondary: cfg.secondary || '#e0f2fe',
      startSfx: cfg.startSfx || 'blade_unsheathe_flash',
      hitSfx: cfg.hitSfx || 'slash_heavy',
      hits: cfg.hits || [0.36, 0.68],
      hitstopMs: cfg.hitstopMs != null ? cfg.hitstopMs : 65,
      shakePower: cfg.shakePower != null ? cfg.shakePower : 9,
      flashAlpha: 0.18,
      bannerText: cfg.bannerText || (extras.includes('banner') ? (cfg.name || '奥义解放') : ''),
      styleFilter: cfg.styleFilter || 'none',
      camCue: cfg.camCue || 'none',
      hitReact: cfg.hitReact || 'normal',
      decalKind: cfg.decalKind || '',
      decalTurns: cfg.decalTurns != null ? cfg.decalTurns : 2,
      aoeMode: cfg.aoeMode || 'single',
      layers: layers.slice(0, MAX_LAYERS),
    });
  }

  function rollRandomRecipe(kw) {
    const baseShapes = ['sword_wave', 'afterimage', 'meteor', 'chain_arc', 'rift', 'beam', 'dual_beam', 'blade_rain', 'void_pull', 'petal_storm', 'sound_ring', 'blood_moon', 'vortex', 'laser_grid', 'holy_pillar', 'danmaku'];
    const shapes = baseShapes.concat(Object.keys(EXTRA_ATOM_MAP));
    const pal = PALETTE_CHIPS[Math.floor(Math.random() * PALETTE_CHIPS.length)];
    const rhy = RHYTHM_CHIPS[Math.floor(Math.random() * RHYTHM_CHIPS.length)];
    const sh = shapes[Math.floor(Math.random() * shapes.length)];
    const pool = ['charge_sigil', 'decal', 'banner', 'timestop'];
    const extras = [pool[Math.floor(Math.random() * 2)]];
    if (Math.random() < 0.45) extras.push(pool[2 + Math.floor(Math.random() * 2)]);
    const stylePool = ['none', 'none', 'ink', 'cyber', 'manga', 'holy'];
    const camPool = ['none', 'zoom_hit', 'dash_pan', 'letterbox'];
    const reactPool = ['normal', 'normal', 'launch', 'slice_ghost', 'freeze_lock'];
    const decalPool = ['', 'scorch', 'crack', 'rune', 'shard', 'rift'];
    const startSfxPool = ['blade_unsheathe_flash', 'iaijutsu_draw', 'domain_inhale', 'timestop_bass', 'magic_chime', 'beam_charge_fire'];
    const hitSfxPool = ['slash_heavy', 'manga_taiko', 'ult_impact', 'thunder_crack_boom', 'ice_crystal_shatter'];
    return assembleQuickRecipe({
      name: kw || `${pal.label}·灵感技`,
      shape: sh,
      primary: pal.c1,
      secondary: pal.c2,
      startSfx: startSfxPool[Math.floor(Math.random() * startSfxPool.length)],
      hitSfx: hitSfxPool[Math.floor(Math.random() * hitSfxPool.length)],
      hits: rhy.hits,
      dur: rhy.dur,
      hitstopMs: rhy.hitstopMs,
      shakePower: rhy.shakePower,
      styleFilter: stylePool[Math.floor(Math.random() * stylePool.length)],
      camCue: camPool[Math.floor(Math.random() * camPool.length)],
      hitReact: reactPool[Math.floor(Math.random() * reactPool.length)],
      decalKind: decalPool[Math.floor(Math.random() * decalPool.length)],
      extras,
    });
  }

  // ==================== 多层时间轴解释器（零 shadowBlur / 浅色安全 / 60fps） ====================
  function seededRand(seed) {
    let x = (seed >>> 0) || 1337;
    return () => {
      x ^= x << 13;
      x ^= x >>> 17;
      x ^= x << 5;
      return ((x >>> 0) % 10000) / 10000;
    };
  }

  function resolveEndpoints(api, opts) {
    const w = (api && api.w) || 480;
    const h = (api && api.h) || 260;
    let fR = { cx: w * 0.24, cy: h * 0.56, w: 68, h: 68 };
    let tR = { cx: w * 0.74, cy: h * 0.50, w: 68, h: 68 };
    const fromCell = opts && opts.fromCell != null ? opts.fromCell : 1;
    const toCell = (opts && opts.toCell != null)
      ? opts.toCell
      : (opts && Array.isArray(opts.toCells) && opts.toCells.length ? opts.toCells[0] : 5);
    try {
      if (api && typeof api.getCellRect === 'function') {
        const r1 = api.getCellRect(fromCell);
        if (r1 && r1.w > 0) fR = r1;
        const r2 = api.getCellRect(toCell);
        if (r2 && r2.w > 0) tR = r2;
      }
    } catch (e) {}
    return { fR, tR, w, h, fromCell, toCell };
  }

  // 零逐帧渐变离屏辉光图章缓存（供预览台与无 07i 宿主时复用，LRU 上限 24 色）
  const _glowStampCache = new Map();
  function localDrawGlow(ctx, x, y, r, color, alpha) {
    if (!ctx || !(r > 0) || !(alpha > 0.005)) return;
    const key = String(color || '#60a5fa');
    let stamp = _glowStampCache.get(key);
    if (stamp) {
      _glowStampCache.delete(key);
      _glowStampCache.set(key, stamp);
    } else if (doc && typeof doc.createElement === 'function') {
      try {
        const cv = doc.createElement('canvas');
        cv.width = 128; cv.height = 128;
        const gctx = cv.getContext('2d');
        if (gctx) {
          const g = gctx.createRadialGradient(64, 64, 4, 64, 64, 62);
          g.addColorStop(0, hexToRgba('#ffffff', 0.92));
          g.addColorStop(0.28, hexToRgba(key, 0.72));
          g.addColorStop(0.64, hexToRgba(key, 0.22));
          g.addColorStop(1, hexToRgba(key, 0));
          gctx.fillStyle = g;
          gctx.fillRect(0, 0, 128, 128);
          if (_glowStampCache.size >= 24) {
            const firstKey = _glowStampCache.keys().next().value;
            if (firstKey !== undefined) _glowStampCache.delete(firstKey);
          }
          _glowStampCache.set(key, cv);
          stamp = cv;
        }
      } catch (e) {}
    }
    if (stamp) {
      const prevA = ctx.globalAlpha;
      ctx.globalAlpha = prevA * clamp(alpha, 0, 1);
      ctx.drawImage(stamp, x - r, y - r, r * 2, r * 2);
      ctx.globalAlpha = prevA;
    } else {
      ctx.fillStyle = hexToRgba(key, alpha * 0.22);
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = hexToRgba(key, alpha * 0.42);
      ctx.beginPath(); ctx.arc(x, y, r * 0.52, 0, Math.PI * 2); ctx.fill();
    }
  }

  function localDrawRibbonTrail(ctx, pts, width, pal, alpha) {
    if (!ctx || !Array.isArray(pts) || pts.length < 2) return;
    const n = pts.length;
    const mainCol = (pal && pal.main) || '#60a5fa';
    const glowCol = (pal && pal.glow) || '#e0f2fe';
    const coreCol = (pal && pal.core) || '#ffffff';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (let i = 1; i < n; i++) {
      const frac = i / (n - 1);
      const w = Math.max(1.2, width * (0.18 + frac * 0.82));
      const segA = clamp(alpha * (0.25 + frac * 0.75), 0, 1);
      ctx.beginPath();
      ctx.moveTo(pts[i - 1].x, pts[i - 1].y);
      ctx.lineTo(pts[i].x, pts[i].y);
      ctx.strokeStyle = hexToRgba('#0f172a', segA * 0.24);
      ctx.lineWidth = w * 2.15;
      ctx.stroke();
      ctx.strokeStyle = hexToRgba(mainCol, segA * 0.48);
      ctx.lineWidth = w * 1.85;
      ctx.stroke();
      ctx.strokeStyle = hexToRgba(glowCol, segA * 0.86);
      ctx.lineWidth = w * 0.78;
      ctx.stroke();
      ctx.strokeStyle = hexToRgba(coreCol, segA * 0.96);
      ctx.lineWidth = Math.max(1.2, w * 0.30);
      ctx.stroke();
    }
  }

  function drawStar4(ctx, x, y, rOut, rIn, rot) {
    const a0 = rot || 0;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = a0 + (i * Math.PI) / 4;
      const r = i % 2 === 0 ? rOut : rIn;
      const px = x + Math.cos(a) * r;
      const py = y + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }

  function drawPetalShape(ctx, len, wid) {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(len * 0.32, -wid, len * 0.85, -wid * 0.78, len, -wid * 0.12);
    ctx.lineTo(len * 0.84, 0);
    ctx.lineTo(len, wid * 0.12);
    ctx.bezierCurveTo(len * 0.85, wid * 0.78, len * 0.32, wid, 0, 0);
    ctx.closePath();
  }

  function drawLayerPrimitive(ctx, api, layer, rawLt, recipe, ep, opts, layerIdx) {
    if (layer && layer.muted) return;
    const lt = clamp(applyEase(layer.ease, rawLt), 0, 1.15);
    const col = layer.tint || (layer.color === 'secondary' ? recipe.secondary : recipe.primary);
    const altCol = layer.color === 'secondary' ? recipe.primary : recipe.secondary;
    const fade = rawLt < 0.14 ? (rawLt / 0.14) : (rawLt > 0.74 ? (1 - rawLt) / 0.26 : 1);
    const isLight = Boolean(api && api.isLight);
    const layerOp = clamp(Number.isFinite(Number(layer.opacity)) ? Number(layer.opacity) : 1, 0.10, 1);
    const alpha = clamp(fade, 0, 1) * (isLight ? 0.92 : 1) * layerOp;
    const isCompact = Boolean(api && api.isCompact);
    const compactScale = (isCompact && ep.w <= 420) ? 0.88 : 1;
    const baseR = Math.max(24, Math.min(ep.tR.w, ep.tR.h) * 0.65) * layer.scale * compactScale;
    const cx = layer.anchor === 'caster' ? ep.fR.cx : (layer.anchor === 'screen' ? ep.w * 0.5 : ep.tR.cx);
    const cy = layer.anchor === 'caster' ? ep.fR.cy : (layer.anchor === 'screen' ? ep.h * 0.5 : ep.tR.cy);
    const radAngle = (layer.angle * Math.PI) / 180;
    const maxP = isCompact ? 16 : MAX_PARTICLES;
    const rawCnt = Math.min(layer.count, maxP);
    const cnt = (api && typeof api.allocParticles === 'function') ? Math.max(4, api.allocParticles(rawCnt)) : rawCnt;
    const rnd = seededRand(1013 + layerIdx * 97 + layer.count * 13);
    const glow = (api && typeof api.drawGlowStamp === 'function')
      ? (x, y, r, c, a) => { try { api.drawGlowStamp(ctx, x, y, r, c, a); } catch (e) {} }
      : (x, y, r, c, a) => localDrawGlow(ctx, x, y, r, c, a);

    ctx.save();
    ctx.shadowBlur = 0; // 硬顶护栏：零 shadowBlur
    if (layer.ox || layer.oy) {
      ctx.translate((Number(layer.ox) || 0) * ep.w * 0.35, (Number(layer.oy) || 0) * ep.h * 0.35);
    }
    const reqBlend = VALID_BLENDS.has(layer.blend) ? layer.blend : 'lighter';
    ctx.globalCompositeOperation = (isLight && (reqBlend === 'lighter' || reqBlend === 'screen')) ? 'source-over' : reqBlend;

    if (layer.kind === 'slash' || layer.kind === 'cross_slash') {
      const passCount = layer.kind === 'cross_slash' ? 2 : 1;
      for (let pi = 0; pi < passCount; pi++) {
        const ang = pi === 0 ? (passCount === 2 ? radAngle - 0.18 : radAngle) : (radAngle + Math.PI * 0.52);
        const pLt = clamp(lt * 1.18 - pi * 0.14, 0, 1);
        if (pLt <= 0 || pLt >= 1) continue;
        const pAlpha = clamp(pLt < 0.22 ? pLt / 0.22 : (1 - pLt) / 0.78, 0, 1) * (isLight ? 0.94 : 1);
        const sweep = baseR * (1.18 + pLt * 0.62);
        const archOut = sweep * (0.56 - pLt * 0.2);
        const archIn = sweep * (0.21 - pLt * 0.11);
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(ang);
        // 外层宽刀气光晕
        ctx.beginPath();
        ctx.moveTo(-sweep * 1.06, -sweep * 0.16);
        ctx.quadraticCurveTo(0, -archOut * 1.24, sweep * 1.06, -sweep * 0.04);
        ctx.quadraticCurveTo(0, -archIn * 0.72, -sweep * 1.06, -sweep * 0.16);
        ctx.fillStyle = hexToRgba(col, pAlpha * 0.36);
        ctx.fill();
        // 主刀锋月牙（浅色背景补深墨细轮廓防发灰）
        ctx.beginPath();
        ctx.moveTo(-sweep, -sweep * 0.17);
        ctx.quadraticCurveTo(0, -archOut, sweep, -sweep * 0.05);
        ctx.quadraticCurveTo(0, -archIn, -sweep, -sweep * 0.17);
        ctx.fillStyle = hexToRgba(pi === 0 ? col : altCol, pAlpha * 0.90);
        ctx.fill();
        if (isLight) {
          ctx.strokeStyle = hexToRgba('#0f172a', pAlpha * 0.28);
          ctx.lineWidth = Math.max(0.9, 1.3 * compactScale);
          ctx.stroke();
        }
        // 副色内刃边
        ctx.beginPath();
        ctx.moveTo(-sweep * 0.92, -sweep * 0.15);
        ctx.quadraticCurveTo(0, -archOut * 0.82, sweep * 0.96, -sweep * 0.05);
        ctx.strokeStyle = hexToRgba(altCol, pAlpha * 0.85);
        ctx.lineWidth = Math.max(2.2, 5.2 * layer.scale * (1 - pLt * 0.45));
        ctx.lineCap = 'round';
        ctx.stroke();
        // 白炽锐刃芯
        ctx.beginPath();
        ctx.moveTo(-sweep * 0.84, -sweep * 0.14);
        ctx.quadraticCurveTo(0, -archOut * 0.72, sweep * 0.92, -sweep * 0.055);
        ctx.strokeStyle = hexToRgba('#ffffff', pAlpha * 0.96);
        ctx.lineWidth = Math.max(1.5, 2.8 * layer.scale * (1 - pLt * 0.5));
        ctx.stroke();
        // 刃尖四角星闪与飞溅火花
        if (pLt > 0.12 && pLt < 0.78) {
          const glintR = Math.max(7, baseR * 0.34 * (1 - pLt * 0.65));
          drawStar4(ctx, sweep * 0.86, -sweep * 0.06, glintR, glintR * 0.22, pLt * 2);
          ctx.fillStyle = hexToRgba('#ffffff', pAlpha * 0.95);
          ctx.fill();
        }
        const sparks = isCompact ? 4 : 7;
        for (let s = 0; s < sparks; s++) {
          const u = (s + 0.5) / sparks;
          const sx = (-0.8 + u * 1.65) * sweep + pLt * 14 * layer.scale;
          const sy = -Math.sin(u * Math.PI) * archOut * 0.78 + (s % 2 === 0 ? -1 : 1) * (4 + pLt * 14);
          ctx.strokeStyle = hexToRgba(s % 2 === 0 ? '#ffffff' : altCol, pAlpha * 0.82);
          ctx.lineWidth = Math.max(1.1, 1.8 * layer.scale);
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(sx - 9 * layer.scale, sy + 2.5 * layer.scale);
          ctx.stroke();
        }
        ctx.restore();
      }
      if (layer.kind === 'cross_slash' && rawLt > 0.22 && rawLt < 0.72) {
        const cr = baseR * 0.55 * (1 - Math.abs(rawLt - 0.44) * 1.6);
        if (cr > 3) {
          drawStar4(ctx, cx, cy, cr, cr * 0.2, radAngle);
          ctx.fillStyle = hexToRgba('#ffffff', alpha * 0.9);
          ctx.fill();
        }
      }
    } else if (layer.kind === 'beam') {
      const sx = ep.fR.cx, sy = ep.fR.cy, ex = ep.tR.cx, ey = ep.tR.cy;
      const prog = clamp(lt / 0.32, 0, 1);
      const bx = sx + (ex - sx) * prog, by = sy + (ey - sy) * prog;
      const dx = bx - sx, dy = by - sy;
      const len = Math.max(8, Math.hypot(dx, dy));
      const ang = Math.atan2(ey - sy, ex - sx);
      const pulse = 0.88 + 0.12 * Math.sin(rawLt * 34);
      const thick = Math.max(6, 19 * layer.scale * (1 - rawLt * 0.32) * pulse);
      // 炮口蓄能光环与星芒
      glow(sx, sy, thick * 2.1, col, alpha * 0.58);
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(ang);
      ctx.strokeStyle = hexToRgba(altCol, alpha * 0.78);
      ctx.lineWidth = Math.max(1.5, 2.4 * layer.scale);
      ctx.beginPath();
      ctx.ellipse(6 * layer.scale, 0, thick * 0.42, thick * 1.25, 0, 0, Math.PI * 2);
      ctx.stroke();
      // 四层能量主束
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(len, 0);
      ctx.strokeStyle = hexToRgba(col, alpha * 0.24); ctx.lineWidth = thick * 3.1; ctx.stroke();
      ctx.strokeStyle = hexToRgba(col, alpha * 0.58); ctx.lineWidth = thick * 1.75; ctx.stroke();
      ctx.strokeStyle = hexToRgba(altCol, alpha * 0.92); ctx.lineWidth = thick * 0.78; ctx.stroke();
      ctx.strokeStyle = hexToRgba('#ffffff', alpha * 0.97); ctx.lineWidth = Math.max(2.2, thick * 0.32); ctx.stroke();
      // 沿束高速螺旋脉冲波
      const segs = isCompact ? 12 : 20;
      ctx.beginPath();
      for (let i = 0; i <= segs; i++) {
        const f = i / segs;
        const wx = len * f;
        const wy = Math.sin(f * Math.PI * 5 - rawLt * 24) * thick * 0.68 * Math.sin(f * Math.PI);
        if (i === 0) ctx.moveTo(wx, wy); else ctx.lineTo(wx, wy);
      }
      ctx.strokeStyle = hexToRgba('#ffffff', alpha * 0.65);
      ctx.lineWidth = Math.max(1.2, 2.0 * layer.scale);
      ctx.stroke();
      ctx.restore();
      // 末端冲击爆闪与飞散射线
      if (prog > 0.72) {
        const hitR = thick * (1.8 + Math.sin(rawLt * 20) * 0.25);
        glow(bx, by, hitR * 1.5, altCol, alpha * 0.72);
        drawStar4(ctx, bx, by, hitR * 1.05, hitR * 0.24, rawLt * 4);
        ctx.fillStyle = hexToRgba('#ffffff', alpha * 0.92);
        ctx.fill();
        const rays = isCompact ? 5 : 8;
        ctx.strokeStyle = hexToRgba(altCol, alpha * 0.8);
        ctx.lineWidth = Math.max(1.2, 2 * layer.scale);
        ctx.beginPath();
        for (let i = 0; i < rays; i++) {
          const ra = ang + Math.PI + ((i / (rays - 1)) - 0.5) * 2.1;
          const r1 = hitR * 0.45, r2 = hitR * (1.15 + (i % 2) * 0.45);
          ctx.moveTo(bx + Math.cos(ra) * r1, by + Math.sin(ra) * r1);
          ctx.lineTo(bx + Math.cos(ra) * r2, by + Math.sin(ra) * r2);
        }
        ctx.stroke();
      }
    } else if (layer.kind === 'bolt') {
      const sx = layer.anchor === 'from_to' ? ep.fR.cx : cx;
      const sy = layer.anchor === 'from_to' ? ep.fR.cy : Math.max(0, cy - baseR * 2.4);
      const ex = ep.tR.cx, ey = ep.tR.cy;
      const segs = clamp(Math.round(cnt * 0.6), 6, 14);
      const jitter = 20 * layer.scale;
      const br = seededRand(4099 + layerIdx * 31 + Math.floor(rawLt * 14) * 17);
      const pts = [{ x: sx, y: sy }];
      for (let i = 1; i < segs; i++) {
        const f = i / segs;
        const env = Math.sin(f * Math.PI);
        pts.push({
          x: sx + (ex - sx) * f + (br() - 0.5) * jitter * 2 * (0.4 + env * 0.8),
          y: sy + (ey - sy) * f + (br() - 0.5) * jitter * 2 * (0.4 + env * 0.8),
        });
      }
      pts.push({ x: ex, y: ey });
      ctx.lineJoin = 'miter';
      ctx.lineCap = 'round';
      // 3 层主雷电（宽外晕 + 主色 + 白芯）
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
      ctx.strokeStyle = hexToRgba(col, alpha * 0.32); ctx.lineWidth = Math.max(8, 16 * layer.scale); ctx.stroke();
      ctx.strokeStyle = hexToRgba(altCol, alpha * 0.82); ctx.lineWidth = Math.max(4, 8 * layer.scale); ctx.stroke();
      ctx.strokeStyle = hexToRgba('#ffffff', alpha * 0.97); ctx.lineWidth = Math.max(1.6, 2.8 * layer.scale); ctx.stroke();
      // 分叉副电弧（2~3 支）
      const forks = isCompact ? 2 : 3;
      for (let fk = 0; fk < forks; fk++) {
        const idx = Math.max(1, Math.min(pts.length - 2, Math.floor((fk + 1) * pts.length / (forks + 1))));
        const p0 = pts[idx];
        const side = (fk % 2 === 0 ? 1 : -1);
        const fLen = baseR * (0.55 + br() * 0.55);
        const fa = Math.atan2(ey - sy, ex - sx) + side * (0.55 + br() * 0.55);
        const mx = p0.x + Math.cos(fa) * fLen * 0.52 + (br() - 0.5) * 14;
        const my = p0.y + Math.sin(fa) * fLen * 0.52 + (br() - 0.5) * 14;
        const fx = p0.x + Math.cos(fa) * fLen;
        const fy = p0.y + Math.sin(fa) * fLen;
        ctx.beginPath(); ctx.moveTo(p0.x, p0.y); ctx.lineTo(mx, my); ctx.lineTo(fx, fy);
        ctx.strokeStyle = hexToRgba(col, alpha * 0.58); ctx.lineWidth = Math.max(2.2, 4.2 * layer.scale); ctx.stroke();
        ctx.strokeStyle = hexToRgba('#ffffff', alpha * 0.88); ctx.lineWidth = Math.max(1, 1.5 * layer.scale); ctx.stroke();
      }
      // 落点高压电环与星闪
      glow(ex, ey, baseR * 0.72, altCol, alpha * 0.65);
      drawStar4(ctx, ex, ey, baseR * 0.36, baseR * 0.1, rawLt * 6);
      ctx.fillStyle = hexToRgba('#ffffff', alpha * 0.92);
      ctx.fill();
    } else if (layer.kind === 'ring') {
      const p = clamp(lt, 0, 1.15);
      const r = baseR * (0.28 + p * 1.68);
      // 中心爆震光晕
      glow(cx, cy, r * 0.78, col, alpha * (1 - rawLt * 0.62) * 0.55);
      // 主冲击波三层光环
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.strokeStyle = hexToRgba(col, alpha * 0.38); ctx.lineWidth = Math.max(6, 16 * layer.scale * (1 - rawLt * 0.5)); ctx.stroke();
      ctx.strokeStyle = hexToRgba(col, alpha * 0.94); ctx.lineWidth = Math.max(2.6, 6.8 * layer.scale * (1 - rawLt * 0.5)); ctx.stroke();
      ctx.strokeStyle = hexToRgba('#ffffff', alpha * 0.92); ctx.lineWidth = Math.max(1.2, 2.4 * layer.scale * (1 - rawLt * 0.45)); ctx.stroke();
      // 二次滞后回波环
      const r2 = r * 0.64;
      ctx.beginPath(); ctx.arc(cx, cy, r2, 0, Math.PI * 2);
      ctx.strokeStyle = hexToRgba(altCol, alpha * 0.72 * (1 - rawLt * 0.35)); ctx.lineWidth = Math.max(1.6, 3.2 * layer.scale); ctx.stroke();
      // 外缘破碎气流弧段
      const segs = isCompact ? 4 : 6;
      ctx.lineCap = 'round';
      for (let i = 0; i < segs; i++) {
        const a0 = radAngle + rawLt * 1.8 + (i / segs) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(cx, cy, r * (1.07 + (i % 2) * 0.06), a0, a0 + 0.42);
        ctx.strokeStyle = hexToRgba(i % 2 === 0 ? altCol : '#ffffff', alpha * 0.78);
        ctx.lineWidth = Math.max(1.4, 2.6 * layer.scale * (1 - rawLt * 0.45));
        ctx.stroke();
      }
      // 放射速度针与飞散星点
      const rays = isCompact ? 8 : 12;
      ctx.strokeStyle = hexToRgba(altCol, alpha * 0.82);
      ctx.lineWidth = Math.max(1.3, 2.2 * layer.scale * (1 - rawLt * 0.48));
      ctx.beginPath();
      for (let i = 0; i < rays; i++) {
        const a = radAngle + (i / rays) * Math.PI * 2;
        const rIn = r * 0.76, rOut = r * (1.16 + (i % 2) * 0.18);
        ctx.moveTo(cx + Math.cos(a) * rIn, cy + Math.sin(a) * rIn);
        ctx.lineTo(cx + Math.cos(a) * rOut, cy + Math.sin(a) * rOut);
      }
      ctx.stroke();
    } else if (layer.kind === 'circle') {
      const r = baseR * (0.78 + Math.sin(clamp(lt, 0, 1) * Math.PI) * 0.34);
      const sides = clamp(layer.count, 3, 8);
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(radAngle + rawLt * Math.PI * 1.35);
      // 外双环与刻度符文
      ctx.strokeStyle = hexToRgba(col, alpha * 0.34); ctx.lineWidth = Math.max(4, 7 * layer.scale);
      ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = hexToRgba(col, alpha * 0.92); ctx.lineWidth = Math.max(1.6, 2.6 * layer.scale);
      ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = hexToRgba(altCol, alpha * 0.78); ctx.lineWidth = Math.max(1.1, 1.6 * layer.scale);
      ctx.beginPath(); ctx.arc(0, 0, r * 0.84, 0, Math.PI * 2); ctx.stroke();
      // 环间刻度
      const ticks = isCompact ? 12 : 24;
      ctx.beginPath();
      for (let i = 0; i < ticks; i++) {
        const a = (i / ticks) * Math.PI * 2;
        const rIn = (i % 3 === 0) ? r * 0.84 : r * 0.9;
        ctx.moveTo(Math.cos(a) * rIn, Math.sin(a) * rIn);
        ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.stroke();
      // 双交错内接多边形（六芒/星阵感）
      for (let pIdx = 0; pIdx < 2; pIdx++) {
        const offA = pIdx * (Math.PI / sides);
        ctx.beginPath();
        for (let i = 0; i <= sides; i++) {
          const a = offA + (i / sides) * Math.PI * 2;
          const px = Math.cos(a) * r * 0.84, py = Math.sin(a) * r * 0.84;
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.strokeStyle = hexToRgba(pIdx === 0 ? altCol : '#ffffff', alpha * (pIdx === 0 ? 0.86 : 0.62));
        ctx.lineWidth = Math.max(1.2, 2.0 * layer.scale);
        ctx.stroke();
      }
      // 顶点辉光节点
      ctx.fillStyle = hexToRgba('#ffffff', alpha * 0.95);
      for (let i = 0; i < sides; i++) {
        const a = (i / sides) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * r * 0.84, Math.sin(a) * r * 0.84, Math.max(1.8, 2.8 * layer.scale), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    } else if (layer.kind === 'burst') {
      // 中心爆发核心光晕与四角星闪
      const coreR = baseR * (1.18 - rawLt * 0.52);
      glow(cx, cy, coreR, col, alpha * (1 - rawLt * 0.55) * 0.72);
      if (rawLt < 0.62) {
        const sf = 1 - rawLt / 0.62;
        drawStar4(ctx, cx, cy, baseR * (0.68 + rawLt * 0.55), baseR * 0.14, radAngle + rawLt * 1.4);
        ctx.fillStyle = hexToRgba('#ffffff', alpha * sf * 0.92);
        ctx.fill();
      }
      ctx.lineCap = 'round';
      for (let i = 0; i < cnt; i++) {
        const a = rnd() * Math.PI * 2 + radAngle;
        const spd = 0.52 + rnd() * 1.15;
        const dist = spd * baseR * 1.85 * clamp(lt, 0, 1.12);
        const tailDist = Math.max(0, dist - (14 + spd * 20) * layer.scale * (1 - rawLt * 0.55));
        const grav = rawLt * rawLt * 16;
        const px = cx + Math.cos(a) * dist;
        const py = cy + Math.sin(a) * dist + grav;
        const tx = cx + Math.cos(a) * tailDist;
        const ty = cy + Math.sin(a) * tailDist + grav * 0.72;
        const sz = Math.max(1.8, (2.6 + rnd() * 3.4) * layer.scale * (1 - rawLt * 0.52));
        const pCol = i % 3 === 0 ? altCol : col;
        // 双层速度针尾迹（彩色辉光 + 白热芯）
        ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(px, py);
        ctx.strokeStyle = hexToRgba(pCol, alpha * 0.45);
        ctx.lineWidth = sz * 2.1;
        ctx.stroke();
        ctx.strokeStyle = hexToRgba(pCol, alpha * 0.92);
        ctx.lineWidth = sz * 1.05;
        ctx.stroke();
        ctx.strokeStyle = hexToRgba('#ffffff', alpha * 0.85);
        ctx.lineWidth = Math.max(0.9, sz * 0.42);
        ctx.stroke();
        // 头部四角星闪或高亮火星
        if (i % 3 === 0) {
          drawStar4(ctx, px, py, sz * 2.4, sz * 0.55, a);
          ctx.fillStyle = hexToRgba('#ffffff', alpha * 0.96);
          ctx.fill();
        } else {
          ctx.fillStyle = hexToRgba('#ffffff', alpha * 0.94);
          ctx.beginPath(); ctx.arc(px, py, sz * 0.65, 0, Math.PI * 2); ctx.fill();
        }
      }
    } else if (layer.kind === 'danmaku') {
      // 符卡展开原点光环
      if (rawLt < 0.45) {
        const rp = rawLt / 0.45;
        ctx.beginPath(); ctx.arc(cx, cy, baseR * (0.3 + rp * 0.9), 0, Math.PI * 2);
        ctx.strokeStyle = hexToRgba(altCol, (1 - rp) * alpha * 0.75);
        ctx.lineWidth = Math.max(1.5, 2.8 * layer.scale);
        ctx.stroke();
      }
      for (let i = 0; i < cnt; i++) {
        const baseA = (i / cnt) * Math.PI * 2 + rawLt * 3.2 + radAngle;
        const r = baseR * (0.2 + clamp(lt, 0, 1.1) * 1.52) * (0.76 + (i % 3) * 0.15);
        const px = cx + Math.cos(baseA) * r, py = cy + Math.sin(baseA) * r;
        const sz = Math.max(2.8, 5.2 * layer.scale * (1 - rawLt * 0.28));
        const bCol = i % 2 === 0 ? col : altCol;
        if (i % 3 === 0) {
          // 东方风米弹/针弹（沿飞行方向尖锐椭圆）
          ctx.save();
          ctx.translate(px, py);
          ctx.rotate(baseA);
          ctx.beginPath();
          ctx.ellipse(0, 0, sz * 1.65, sz * 0.62, 0, 0, Math.PI * 2);
          ctx.fillStyle = hexToRgba(bCol, alpha * 0.92);
          ctx.fill();
          ctx.beginPath();
          ctx.ellipse(sz * 0.15, 0, sz * 1.05, sz * 0.3, 0, 0, Math.PI * 2);
          ctx.fillStyle = hexToRgba('#ffffff', alpha * 0.96);
          ctx.fill();
          ctx.restore();
        } else {
          // 经典发光玉弹（外晕 + 彩边 + 白核）
          ctx.fillStyle = hexToRgba(bCol, alpha * 0.36);
          ctx.beginPath(); ctx.arc(px, py, sz * 1.45, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = hexToRgba(bCol, alpha * 0.92);
          ctx.beginPath(); ctx.arc(px, py, sz, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = hexToRgba('#ffffff', alpha * 0.96);
          ctx.beginPath(); ctx.arc(px, py, sz * 0.52, 0, Math.PI * 2); ctx.fill();
        }
      }
    } else if (layer.kind === 'pillar') {
      const wP = Math.max(14, baseR * 0.78 * (1 - rawLt * 0.32));
      const hP = ep.h || 260;
      const gY = cy + baseR * 0.26;
      // 通天光柱主体（共享 128x2 预烘软光带，废除硬边 fillRect）
      if (api && typeof api.drawSoftPillar === 'function') {
        api.drawSoftPillar(ctx, cx, 0, cx, hP, wP * 2.4, col, alpha);
        if (!isCompact) api.drawSoftPillar(ctx, cx, 0, cx, hP, wP * 0.9, altCol, alpha * 0.85);
      } else {
        ctx.lineCap = 'round';
        ctx.strokeStyle = hexToRgba(col, alpha * 0.52); ctx.lineWidth = wP * 1.8;
        ctx.beginPath(); ctx.moveTo(cx, 0); ctx.lineTo(cx, hP); ctx.stroke();
        ctx.strokeStyle = hexToRgba('#ffffff', alpha * 0.9); ctx.lineWidth = wP * 0.36;
        ctx.beginPath(); ctx.moveTo(cx, 0); ctx.lineTo(cx, hP); ctx.stroke();
      }
      // 柱内上升流光条纹
      const streaks = isCompact ? 4 : 7;
      ctx.strokeStyle = hexToRgba('#ffffff', alpha * 0.78);
      ctx.lineWidth = Math.max(1.2, 2.2 * layer.scale);
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (let i = 0; i < streaks; i++) {
        const sx = cx + (((i + 0.5) / streaks) - 0.5) * wP * 1.5;
        const sy = hP - ((rawLt * 2.4 + i * 0.27) % 1) * hP;
        const sh = (24 + (i % 3) * 16) * layer.scale;
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx, sy + sh);
      }
      ctx.stroke();
      // 落地双层冲击波椭圆与升腾火星
      for (let k = 0; k < 2; k++) {
        const rp = clamp((rawLt * 1.2 + k * 0.28) % 1, 0, 1);
        const rx = wP * (0.9 + rp * 1.9);
        ctx.beginPath(); ctx.ellipse(cx, gY, rx, rx * 0.32, 0, 0, Math.PI * 2);
        ctx.strokeStyle = hexToRgba(k === 0 ? altCol : '#ffffff', (1 - rp) * alpha * 0.9);
        ctx.lineWidth = Math.max(1.5, 3.6 * (1 - rp) * layer.scale);
        ctx.stroke();
      }
      glow(cx, gY, wP * 1.6, altCol, alpha * 0.65);
    } else if (layer.kind === 'decal') {
      // 修复 07i 真实签名：api.setTileDecal(idx, kind, turns, tint)
      if (api && typeof api.setTileDecal === 'function' && opts && !opts['_decalFired_' + layerIdx]) {
        opts['_decalFired_' + layerIdx] = true;
        if (ep.toCell != null) {
          try { api.setTileDecal(ep.toCell, 'rune', 2, col); } catch (e) {}
        }
      }
      const gy = cy + baseR * 0.18;
      const rx = baseR * 1.08, ry = baseR * 0.46;
      // 熔岩/能量地底泛光
      glow(cx, gy, rx * 1.05, col, alpha * 0.62);
      // 暗焦坑底 + 双层发光灼环
      ctx.save();
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = hexToRgba('#090d16', alpha * 0.58);
      ctx.beginPath(); ctx.ellipse(cx, gy, rx * 0.94, ry * 0.94, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      ctx.beginPath(); ctx.ellipse(cx, gy, rx, ry, 0, 0, Math.PI * 2);
      ctx.strokeStyle = hexToRgba(col, alpha * 0.42); ctx.lineWidth = Math.max(5, 8 * layer.scale); ctx.stroke();
      ctx.strokeStyle = hexToRgba(col, alpha * 0.92); ctx.lineWidth = Math.max(2, 3.0 * layer.scale); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(cx, gy, rx * 0.62, ry * 0.62, 0, 0, Math.PI * 2);
      ctx.strokeStyle = hexToRgba(altCol, alpha * 0.65); ctx.lineWidth = Math.max(1.2, 1.8 * layer.scale); ctx.stroke();
      // 三层炽热地裂纹（主色辉光 + 辅色裂隙 + 白热芯线）
      const cracks = isCompact ? 6 : 9;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      for (let i = 0; i < cracks; i++) {
        const a = (i / cracks) * Math.PI * 2 + radAngle;
        const mR = 0.52 + (i % 2) * 0.16;
        const mx = cx + Math.cos(a + 0.14) * rx * mR;
        const my = gy + Math.sin(a + 0.14) * ry * mR;
        ctx.moveTo(cx, gy);
        ctx.lineTo(mx, my);
        ctx.lineTo(cx + Math.cos(a) * rx * 1.24, gy + Math.sin(a) * ry * 1.24);
        if (i % 2 === 0) {
          ctx.moveTo(mx, my);
          ctx.lineTo(cx + Math.cos(a + 0.34) * rx * 0.92, gy + Math.sin(a + 0.34) * ry * 0.92);
        }
      }
      ctx.strokeStyle = hexToRgba(col, alpha * 0.45); ctx.lineWidth = Math.max(4.5, 7 * layer.scale); ctx.stroke();
      ctx.strokeStyle = hexToRgba(altCol, alpha * 0.94); ctx.lineWidth = Math.max(1.8, 2.8 * layer.scale); ctx.stroke();
      ctx.strokeStyle = hexToRgba('#ffffff', alpha * 0.85); ctx.lineWidth = Math.max(0.9, 1.2 * layer.scale); ctx.stroke();
      // 坑底升腾火星
      const embers = isCompact ? 4 : 7;
      for (let i = 0; i < embers; i++) {
        const ea = (i / embers) * Math.PI * 2 + radAngle;
        const ex = cx + Math.cos(ea) * rx * (0.25 + (i % 3) * 0.22);
        const ey = gy + Math.sin(ea) * ry * 0.5 - ((rawLt * 34 + i * 9) % (baseR * 0.95));
        const er = Math.max(1.4, (2.4 - (i % 2) * 0.6) * layer.scale);
        ctx.fillStyle = hexToRgba(i % 2 === 0 ? '#ffffff' : altCol, alpha * 0.88);
        ctx.beginPath(); ctx.arc(ex, ey, er, 0, Math.PI * 2); ctx.fill();
      }
    } else if (layer.kind === 'rift') {
      // 空间裂隙（三层次元撕裂 + 暗核反相边 + 多边形空间碎屑 + 尖端闪光）
      const openW = baseR * 0.46 * Math.sin(clamp(rawLt, 0, 1) * Math.PI);
      const len = baseR * 1.85 * clamp(lt * 1.22, 0.2, 1.06);
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(radAngle);
      ctx.globalCompositeOperation = 'source-over';
      ctx.beginPath();
      ctx.moveTo(-len, 0);
      for (let i = -3; i <= 3; i++) {
        const px = (i / 4) * len;
        const py = -openW * (1 - Math.abs(i) / 4.2) + ((i % 2 === 0 ? -1 : 1) * openW * 0.24);
        ctx.lineTo(px, py);
      }
      ctx.lineTo(len, 0);
      for (let i = 3; i >= -3; i--) {
        const px = (i / 4) * len;
        const py = openW * (1 - Math.abs(i) / 4.2) + ((i % 2 === 0 ? 1 : -1) * openW * 0.24);
        ctx.lineTo(px, py);
      }
      ctx.closePath();
      // 外层次元逸散光边
      ctx.strokeStyle = hexToRgba(col, alpha * 0.36); ctx.lineWidth = Math.max(7, 13 * layer.scale); ctx.stroke();
      ctx.fillStyle = `rgba(5,3,15,${(alpha * 0.94).toFixed(3)})`;
      ctx.fill();
      ctx.strokeStyle = hexToRgba(col, alpha * 0.95); ctx.lineWidth = Math.max(2.5, 4.5 * layer.scale); ctx.stroke();
      ctx.strokeStyle = hexToRgba('#ffffff', alpha * 0.92); ctx.lineWidth = 1.4; ctx.stroke();
      // 两端撕裂尖星闪
      drawStar4(ctx, -len, 0, Math.max(6, openW * 0.65), 2, 0);
      ctx.fillStyle = hexToRgba(altCol, alpha * 0.95); ctx.fill();
      drawStar4(ctx, len, 0, Math.max(6, openW * 0.65), 2, 0);
      ctx.fill();
      // 菱形空间碎屑吸聚
      for (let i = 0; i < Math.min(cnt, 16); i++) {
        const a = rnd() * Math.PI * 2;
        const r = baseR * (1.42 - clamp(lt, 0, 1) * 0.95) * (0.55 + rnd() * 0.65);
        const sx = Math.cos(a) * r, sy = Math.sin(a) * r * 0.55;
        const sz = (2.8 + (i % 3) * 1.4) * layer.scale;
        ctx.beginPath();
        ctx.moveTo(sx, sy - sz); ctx.lineTo(sx + sz * 0.7, sy); ctx.lineTo(sx, sy + sz); ctx.lineTo(sx - sz * 0.7, sy);
        ctx.closePath();
        ctx.fillStyle = hexToRgba(i % 2 === 0 ? altCol : col, alpha * 0.9);
        ctx.fill();
      }
      ctx.restore();
    } else if (layer.kind === 'sword_wave') {
      // 剑气斩波（复用 drawRibbonTrail + 三层锐利月牙波 + 随行剑风）
      const sx = ep.fR.cx, sy = ep.fR.cy, ex = ep.tR.cx, ey = ep.tR.cy;
      const p = clamp(lt, 0, 1);
      const pts = [];
      const steps = 8;
      for (let i = 0; i <= steps; i++) {
        const f = clamp(p - (1 - i / steps) * 0.44, 0, 1);
        const mx = sx + (ex - sx) * f;
        const my = sy + (ey - sy) * f - Math.sin(f * Math.PI) * baseR * 0.45;
        pts.push({ x: mx, y: my });
      }
      const ribbonFn = (api && typeof api.drawRibbonTrail === 'function') ? api.drawRibbonTrail : localDrawRibbonTrail;
      try { ribbonFn(ctx, pts, Math.max(6, 14 * layer.scale), { main: col, glow: altCol, core: '#ffffff' }, alpha); } catch (e) {}
      const head = pts[pts.length - 1];
      const dir = Math.atan2(ey - sy, ex - sx);
      glow(head.x, head.y, baseR * 0.92, col, alpha * 0.55);
      ctx.save(); ctx.translate(head.x, head.y); ctx.rotate(dir + radAngle * 0.35);
      const r = baseR * 1.02;
      // 外层剑气晕
      ctx.beginPath();
      ctx.arc(-r * 0.24, 0, r * 1.12, -Math.PI * 0.45, Math.PI * 0.45);
      ctx.arc(-r * 0.54, 0, r * 0.94, Math.PI * 0.4, -Math.PI * 0.4, true);
      ctx.closePath();
      ctx.fillStyle = hexToRgba(col, alpha * 0.38); ctx.fill();
      // 主月牙剑气
      ctx.beginPath();
      ctx.arc(-r * 0.3, 0, r, -Math.PI * 0.43, Math.PI * 0.43);
      ctx.arc(-r * 0.58, 0, r * 0.92, Math.PI * 0.38, -Math.PI * 0.38, true);
      ctx.closePath();
      ctx.fillStyle = hexToRgba(col, alpha * 0.9); ctx.fill();
      ctx.strokeStyle = hexToRgba(altCol, alpha * 0.92); ctx.lineWidth = Math.max(2, 3.2 * layer.scale); ctx.stroke();
      // 前缘白炽剑脊
      ctx.beginPath();
      ctx.arc(-r * 0.3, 0, r * 0.97, -Math.PI * 0.38, Math.PI * 0.38);
      ctx.strokeStyle = hexToRgba('#ffffff', alpha * 0.97); ctx.lineWidth = Math.max(1.6, 2.4 * layer.scale); ctx.stroke();
      ctx.restore();
    } else if (layer.kind === 'timestop') {
      // 时停反相（居中居中表盘 + 凝滞暗幕 + 双脉动时域环 + 指针残影 + 悬浮时晶碎片）
      const dialR = Math.min(ep.w, ep.h) * 0.34 * layer.scale;
      const rPulse = dialR * (0.85 + clamp(lt, 0, 1.1) * 0.85);
      ctx.save();
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = `rgba(6,8,24,${(alpha * 0.42).toFixed(3)})`;
      ctx.fillRect(0, 0, ep.w, ep.h);
      ctx.restore();
      glow(cx, cy, dialR * 1.45, col, alpha * 0.48);
      // 扩散时域脉冲双环
      ctx.beginPath(); ctx.arc(cx, cy, rPulse, 0, Math.PI * 2);
      ctx.strokeStyle = hexToRgba(col, alpha * 0.36); ctx.lineWidth = Math.max(4, 8 * layer.scale); ctx.stroke();
      ctx.strokeStyle = hexToRgba(altCol, alpha * 0.86); ctx.lineWidth = Math.max(1.8, 2.8 * layer.scale); ctx.stroke();
      ctx.beginPath(); ctx.arc(cx, cy, rPulse * 0.84, 0, Math.PI * 2);
      ctx.strokeStyle = hexToRgba(col, alpha * 0.58); ctx.lineWidth = Math.max(1.1, 1.6 * layer.scale); ctx.stroke();
      ctx.save(); ctx.translate(cx, cy);
      // 表盘外框 + 内齿圈
      ctx.strokeStyle = hexToRgba(col, alpha * 0.42); ctx.lineWidth = 7 * layer.scale;
      ctx.beginPath(); ctx.arc(0, 0, dialR, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = hexToRgba(altCol, alpha * 0.94); ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(0, 0, dialR, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = hexToRgba('#ffffff', alpha * 0.72); ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(0, 0, dialR * 0.76, 0, Math.PI * 2); ctx.stroke();
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        const isMajor = i % 3 === 0;
        ctx.strokeStyle = hexToRgba(isMajor ? '#ffffff' : altCol, alpha * (isMajor ? 0.96 : 0.72));
        ctx.lineWidth = isMajor ? 2.8 : 1.5;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * dialR * (isMajor ? 0.72 : 0.84), Math.sin(a) * dialR * (isMajor ? 0.72 : 0.84));
        ctx.lineTo(Math.cos(a) * dialR * 0.98, Math.sin(a) * dialR * 0.98);
        ctx.stroke();
      }
      // 指针扫掠残影扇形 + 主指针
      const angFast = -Math.PI * 0.5 - rawLt * 6.2;
      ctx.fillStyle = hexToRgba(col, alpha * 0.24);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, dialR * 0.74, angFast, angFast + 0.55); ctx.closePath(); ctx.fill();
      ctx.lineCap = 'round';
      ctx.strokeStyle = hexToRgba('#ffffff', alpha * 0.98); ctx.lineWidth = 3.0;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(angFast) * dialR * 0.76, Math.sin(angFast) * dialR * 0.76); ctx.stroke();
      const angSlow = -Math.PI * 0.5 - rawLt * 1.8;
      ctx.strokeStyle = hexToRgba(altCol, alpha * 0.95); ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(angSlow) * dialR * 0.50, Math.sin(angSlow) * dialR * 0.50); ctx.stroke();
      // 悬浮凝滞菱形时晶
      const shards = isCompact ? 4 : 6;
      for (let i = 0; i < shards; i++) {
        const sa = (i / shards) * Math.PI * 2 + 0.4;
        const sd = dialR * (1.14 + (i % 2) * 0.16);
        const sx = Math.cos(sa) * sd, sy = Math.sin(sa) * sd;
        drawStar4(ctx, sx, sy, dialR * 0.14, dialR * 0.04, sa);
        ctx.fillStyle = hexToRgba(i % 2 === 0 ? '#ffffff' : altCol, alpha * 0.88);
        ctx.fill();
      }
      drawStar4(ctx, 0, 0, dialR * 0.22, dialR * 0.06, rawLt * 3);
      ctx.fillStyle = hexToRgba('#ffffff', alpha * 0.98); ctx.fill();
      ctx.restore();
    } else if (layer.kind === 'charge_sigil') {
      // 双旋蓄力法阵（逆向双星芒 + 符文刻度 + 向心聚能针流 + 中心核闪）
      const r = baseR * (0.65 + clamp(lt, 0, 1.1) * 0.55);
      const pts = clamp(Math.round(layer.count * 0.5), 4, 8);
      glow(cx, cy, r * 0.88, col, alpha * 0.48);
      ctx.save(); ctx.translate(cx, cy);
      ctx.rotate(rawLt * Math.PI * 1.6 + radAngle);
      ctx.strokeStyle = hexToRgba(col, alpha * 0.34); ctx.lineWidth = 6 * layer.scale;
      ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = hexToRgba(col, alpha * 0.92); ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath();
      for (let i = 0; i <= pts * 2; i++) {
        const a = (i / (pts * 2)) * Math.PI * 2;
        const rad = i % 2 === 0 ? r * 0.96 : r * 0.52;
        if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
        else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
      }
      ctx.strokeStyle = hexToRgba(altCol, alpha * 0.9); ctx.lineWidth = 1.8; ctx.stroke();
      ctx.rotate(-rawLt * Math.PI * 3.0);
      ctx.strokeStyle = hexToRgba('#ffffff', alpha * 0.86); ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(0, 0, r * 0.62, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
      // 向心拉伸聚能丝线
      ctx.lineCap = 'round';
      for (let i = 0; i < Math.min(cnt, 16); i++) {
        const a = rnd() * Math.PI * 2;
        const pIn = clamp(lt * 1.1 - (i % 4) * 0.08, 0, 1);
        const dist = baseR * 1.75 * (1 - pIn * 0.9);
        const tail = dist + baseR * 0.32 * (1 - pIn * 0.5);
        ctx.strokeStyle = hexToRgba(i % 2 === 0 ? altCol : '#ffffff', alpha * 0.88);
        ctx.lineWidth = Math.max(1.2, 2.2 * layer.scale);
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * tail, cy + Math.sin(a) * tail);
        ctx.lineTo(cx + Math.cos(a) * dist, cy + Math.sin(a) * dist);
        ctx.stroke();
      }
      drawStar4(ctx, cx, cy, baseR * 0.32 * (0.6 + rawLt * 0.6), baseR * 0.08, rawLt * 5);
      ctx.fillStyle = hexToRgba('#ffffff', alpha * 0.92); ctx.fill();
    } else if (layer.kind === 'meteor') {
      // 陨石落点（双重锁定警戒圈 → 多层烈焰陨石斜坠 → 震撼冲击波与飞散碎岩）
      const impactT = 0.56;
      if (rawLt < impactT) {
        const p = clamp(rawLt / impactT, 0, 1);
        const warnR = baseR * (1.3 - p * 0.38);
        const gy = cy + baseR * 0.2;
        ctx.strokeStyle = hexToRgba(col, alpha * 0.88); ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.ellipse(cx, gy, warnR, warnR * 0.42, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = hexToRgba(altCol, alpha * 0.65); ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.ellipse(cx, gy, warnR * 0.62, warnR * 0.26, 0, 0, Math.PI * 2); ctx.stroke();
        const startX = cx - Math.sin(radAngle || 0.42) * ep.h * 1.15;
        const startY = -36;
        const p2 = p * p;
        const mx = startX + (cx - startX) * p2;
        const my = startY + (cy - startY) * p2;
        const tx = mx - (cx - startX) * 0.28, ty = my - (cy - startY) * 0.28;
        ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(mx, my);
        ctx.strokeStyle = hexToRgba(col, alpha * 0.34); ctx.lineWidth = 26 * layer.scale; ctx.stroke();
        ctx.strokeStyle = hexToRgba(col, alpha * 0.78); ctx.lineWidth = 14 * layer.scale; ctx.stroke();
        ctx.strokeStyle = hexToRgba(altCol, alpha * 0.92); ctx.lineWidth = 7 * layer.scale; ctx.stroke();
        glow(mx, my, 24 * layer.scale, col, alpha * 0.82);
        ctx.fillStyle = hexToRgba('#ffffff', alpha * 0.98);
        ctx.beginPath(); ctx.arc(mx, my, 8.5 * layer.scale, 0, Math.PI * 2); ctx.fill();
      } else {
        if (api && typeof api.setTileDecal === 'function' && opts && !opts['_meteorDecal_' + layerIdx]) {
          opts['_meteorDecal_' + layerIdx] = true;
          if (ep.toCell != null) { try { api.setTileDecal(ep.toCell, 'scorch', 2, col); } catch (e) {} }
        }
        const ep2 = clamp((rawLt - impactT) / (1 - impactT), 0, 1);
        const blastR = baseR * (0.42 + applyEase('outExpo', ep2) * 1.65);
        const ba = 1 - ep2;
        glow(cx, cy, blastR * 1.35, col, ba * 0.85);
        ctx.fillStyle = hexToRgba(col, ba * 0.48);
        ctx.beginPath(); ctx.arc(cx, cy, blastR, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = hexToRgba(altCol, ba * 0.96); ctx.lineWidth = Math.max(2, 5.5 * ba * layer.scale);
        ctx.beginPath(); ctx.arc(cx, cy, blastR * 1.12, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = hexToRgba('#ffffff', ba * 0.9); ctx.lineWidth = Math.max(1.5, 3 * ba * layer.scale);
        ctx.beginPath(); ctx.ellipse(cx, cy + baseR * 0.22, blastR * 1.35, blastR * 0.45, 0, 0, Math.PI * 2); ctx.stroke();
        const debris = isCompact ? 6 : 10;
        for (let i = 0; i < debris; i++) {
          const da = -Math.PI * 0.1 - (i / (debris - 1)) * Math.PI * 0.8;
          const dr = blastR * (0.65 + (i % 3) * 0.28);
          ctx.strokeStyle = hexToRgba(i % 2 === 0 ? altCol : '#ffffff', ba * 0.9);
          ctx.lineWidth = Math.max(1.4, 2.4 * layer.scale);
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(da) * dr * 0.65, cy + Math.sin(da) * dr * 0.65);
          ctx.lineTo(cx + Math.cos(da) * dr, cy + Math.sin(da) * dr);
          ctx.stroke();
        }
      }
    } else if (layer.kind === 'banner') {
      // 奥义文字横幅（斜切光带 + 居中大字描边 + 速度线）
      const slide = rawLt < 0.2 ? applyEase('outExpo', rawLt / 0.2) : (rawLt > 0.78 ? 1 - (rawLt - 0.78) / 0.22 : 1);
      const bandH = Math.max(34, Math.min(54, ep.h * 0.24)) * layer.scale;
      const by = ep.h * 0.34;
      ctx.globalCompositeOperation = 'source-over';
      // 外微光带
      ctx.fillStyle = hexToRgba(col, slide * 0.22);
      ctx.fillRect(0, by - bandH * 0.62, ep.w, bandH * 1.24);
      // 主暗幕
      ctx.fillStyle = `rgba(8,12,26,${(slide * 0.86).toFixed(3)})`;
      ctx.fillRect(0, by - bandH * 0.5, ep.w, bandH);
      // 上下双色霓虹边条（柔线描边，免硬边 fillRect）
      ctx.strokeStyle = hexToRgba(col, slide * 0.95);
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, by - bandH * 0.5 + 1.5); ctx.lineTo(ep.w, by - bandH * 0.5 + 1.5);
      ctx.moveTo(0, by + bandH * 0.5 - 1.5); ctx.lineTo(ep.w, by + bandH * 0.5 - 1.5);
      ctx.stroke();
      ctx.strokeStyle = hexToRgba(altCol, slide * 0.85);
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(0, by - bandH * 0.5 + 3.6); ctx.lineTo(ep.w, by - bandH * 0.5 + 3.6);
      ctx.moveTo(0, by + bandH * 0.5 - 3.6); ctx.lineTo(ep.w, by + bandH * 0.5 - 3.6);
      ctx.stroke();
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      for (let i = 0; i < 10; i++) {
        const lx = ((i * 89 + rawLt * 740) % (ep.w + 140)) - 70;
        const ly = by - bandH * 0.4 + (i % 4) * (bandH * 0.24) + 1;
        ctx.strokeStyle = hexToRgba(i % 2 === 0 ? altCol : '#ffffff', slide * 0.42);
        ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx + 36 + (i % 3) * 18, ly); ctx.stroke();
      }
      const label = layer.text || recipe.bannerText || recipe.name || '奥义解放';
      ctx.font = `900 ${Math.round(bandH * 0.52)}px system-ui,-apple-system,sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const tx = ep.w * 0.5 + (1 - slide) * 52;
      ctx.lineWidth = Math.max(3, bandH * 0.1);
      ctx.strokeStyle = hexToRgba('#050814', slide * 0.88);
      ctx.strokeText(label, tx, by);
      ctx.fillStyle = hexToRgba(col, slide * 0.72);
      ctx.fillText(label, tx + 2, by + 2);
      ctx.fillStyle = hexToRgba('#ffffff', slide * 0.99);
      ctx.fillText(label, tx, by);
    } else if (layer.kind === 'chain_arc') {
      // 逐格链式电弧（复用 07i getPathCells + pulseCell + 节点星闪）
      let cells = [ep.fromCell, ep.toCell];
      try {
        if (api && typeof api.getPathCells === 'function') {
          const pc = api.getPathCells(ep.fromCell, ep.toCell);
          if (Array.isArray(pc) && pc.length >= 2) cells = pc;
        }
      } catch (e) {}
      const activeN = Math.max(1, Math.min(cells.length, Math.ceil(clamp(lt, 0.05, 1) * cells.length)));
      const br = seededRand(8123 + layerIdx * 53 + Math.floor(rawLt * 14) * 29);
      const pts = [];
      for (let i = 0; i < activeN; i++) {
        let r = null;
        try { if (api && typeof api.getCellRect === 'function') r = api.getCellRect(cells[i]); } catch (e) {}
        if (!r || !r.w) {
          const frac = cells.length > 1 ? i / (cells.length - 1) : 1;
          r = { cx: ep.fR.cx + (ep.tR.cx - ep.fR.cx) * frac, cy: ep.fR.cy + (ep.tR.cy - ep.fR.cy) * frac };
        }
        pts.push(r);
        if (api && typeof api.pulseCell === 'function' && opts && !opts[`_chainPulse_${layerIdx}_${i}`]) {
          opts[`_chainPulse_${layerIdx}_${i}`] = true;
          try { api.pulseCell(cells[i], col, 220); } catch (e) {}
        }
      }
      if (pts.length >= 2) {
        ctx.lineJoin = 'miter';
        ctx.beginPath(); ctx.moveTo(pts[0].cx, pts[0].cy);
        for (let i = 1; i < pts.length; i++) {
          const dx = pts[i].cx - pts[i - 1].cx, dy = pts[i].cy - pts[i - 1].cy;
          const m1x = pts[i - 1].cx + dx * 0.35 + (br() - 0.5) * 22 * layer.scale;
          const m1y = pts[i - 1].cy + dy * 0.35 + (br() - 0.5) * 22 * layer.scale;
          const m2x = pts[i - 1].cx + dx * 0.72 + (br() - 0.5) * 22 * layer.scale;
          const m2y = pts[i - 1].cy + dy * 0.72 + (br() - 0.5) * 22 * layer.scale;
          ctx.lineTo(m1x, m1y); ctx.lineTo(m2x, m2y); ctx.lineTo(pts[i].cx, pts[i].cy);
        }
        ctx.strokeStyle = hexToRgba(col, alpha * 0.36); ctx.lineWidth = Math.max(7, 14 * layer.scale); ctx.stroke();
        ctx.strokeStyle = hexToRgba(altCol, alpha * 0.88); ctx.lineWidth = Math.max(3.5, 6.8 * layer.scale); ctx.stroke();
        ctx.strokeStyle = hexToRgba('#ffffff', alpha * 0.97); ctx.lineWidth = Math.max(1.5, 2.4 * layer.scale); ctx.stroke();
        // 每个跳跃节点处叠加星闪
        for (let i = 1; i < pts.length; i++) {
          const sr = Math.max(8, baseR * 0.28);
          drawStar4(ctx, pts[i].cx, pts[i].cy, sr, sr * 0.25, rawLt * 8 + i);
          ctx.fillStyle = hexToRgba('#ffffff', alpha * 0.9);
          ctx.fill();
        }
      }
    } else if (layer.kind === 'afterimage') {
      // 残影瞬斩（三层疾步光带 + 锐利霓虹残影剪影 + 终点居合十字闪）
      const ghosts = clamp(layer.count, 3, 6);
      const sx = ep.fR.cx, sy = ep.fR.cy, ex = ep.tR.cx, ey = ep.tR.cy;
      const dir = ex >= sx ? 1 : -1;
      const headP = clamp(lt * 1.18, 0.12, 1);
      const hx = sx + (ex - sx) * headP, hy = sy + (ey - sy) * headP;
      // 疾冲贯穿三层速度光带
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(hx, hy);
      ctx.strokeStyle = hexToRgba(col, alpha * 0.34); ctx.lineWidth = Math.max(10, 18 * layer.scale); ctx.stroke();
      ctx.strokeStyle = hexToRgba(altCol, alpha * 0.72); ctx.lineWidth = Math.max(2.5, 4.2 * layer.scale); ctx.stroke();
      ctx.strokeStyle = hexToRgba('#ffffff', alpha * 0.85); ctx.lineWidth = Math.max(1.1, 1.8 * layer.scale); ctx.stroke();
      // 平行速度针
      ctx.strokeStyle = hexToRgba(altCol, alpha * 0.65);
      ctx.lineWidth = Math.max(1.2, 2.0 * layer.scale);
      ctx.beginPath();
      for (let k = -2; k <= 2; k++) {
        if (k === 0) continue;
        const yOff = k * baseR * 0.24;
        ctx.moveTo(sx + dir * Math.abs(k) * 6, sy + yOff);
        ctx.lineTo(hx - dir * Math.abs(k) * 4, hy + yOff * 0.6);
      }
      ctx.stroke();
      for (let i = 0; i < ghosts; i++) {
        const gf = clamp(headP - i * 0.14, 0, 1);
        if (gf <= 0.02) continue;
        const gx = sx + (ex - sx) * gf, gy = sy + (ey - sy) * gf;
        const ga = alpha * (1 - i / (ghosts + 0.8)) * (1 - rawLt * 0.25);
        const rw = baseR * 0.44, rh = baseR * 0.78;
        glow(gx, gy, rw * 1.45, i % 2 === 0 ? col : altCol, ga * 0.45);
        ctx.save();
        ctx.translate(gx, gy);
        ctx.transform(1, 0, -dir * 0.34, 1, 0, 0);
        ctx.beginPath();
        ctx.moveTo(dir * rw * 0.2, -rh);
        ctx.lineTo(rw, -rh * 0.12);
        ctx.lineTo(rw * 0.42, rh);
        ctx.lineTo(-rw * 0.88, rh * 0.58);
        ctx.lineTo(-rw * 0.52, -rh * 0.24);
        ctx.closePath();
        ctx.fillStyle = hexToRgba(i % 2 === 0 ? col : altCol, ga * 0.78);
        ctx.fill();
        ctx.strokeStyle = hexToRgba('#ffffff', ga * 0.94);
        ctx.lineWidth = Math.max(1.5, 2.0 * layer.scale);
        ctx.stroke();
        ctx.restore();
      }
      // 居合落点十字星闪与弧斩
      if (rawLt > 0.36) {
        const flashP = clamp((rawLt - 0.36) / 0.64, 0, 1);
        const starR = baseR * (1.42 - flashP * 0.45);
        glow(hx, hy, starR * 0.95, altCol, (1 - flashP * 0.6) * alpha * 0.78);
        drawStar4(ctx, hx, hy, starR, starR * 0.14, -0.35);
        ctx.fillStyle = hexToRgba('#ffffff', (1 - flashP * 0.55) * alpha * 0.96);
        ctx.fill();
      }
    } else if (layer.kind === 'blade_rain') {
      // 剑雨齐射（王财式双环金门 + 带护手飞剑剪影 + 落点星爆火花）
      const n = Math.min(isCompact ? 10 : 18, Math.max(5, Math.round(layer.count * 0.65)));
      const rad = (layer.angle || 26) * Math.PI / 180;
      const dx = Math.sin(rad), dy = Math.cos(rad);
      const ang = Math.atan2(dy, dx);
      const spread = baseR * 1.7;
      for (let i = 0; i < n; i++) {
        const s0 = (i / n) * 0.5;
        const p = clamp((rawLt - s0) / 0.5, 0, 1);
        if (p <= 0) continue;
        const off = ((i % 2 === 0 ? 1 : -1) * ((i + 0.5) / n) * spread);
        const gx = cx + off - dx * baseR * 1.75;
        const gy = cy - dy * baseR * 1.75 + (i % 3 - 1) * 9;
        // 双环涟漪光门
        if (p < 0.48) {
          const gp = 1 - p / 0.48;
          ctx.strokeStyle = hexToRgba(altCol, alpha * gp * 0.9);
          ctx.lineWidth = 2;
          ctx.beginPath(); ctx.ellipse(gx, gy, 12 * layer.scale, 5 * layer.scale, rad, 0, Math.PI * 2); ctx.stroke();
          ctx.strokeStyle = hexToRgba('#ffffff', alpha * gp * 0.72);
          ctx.lineWidth = 1.1;
          ctx.beginPath(); ctx.ellipse(gx, gy, 6.5 * layer.scale, 2.8 * layer.scale, rad, 0, Math.PI * 2); ctx.stroke();
        }
        const bx = gx + dx * baseR * 2.02 * p;
        const by = gy + dy * baseR * 2.02 * p;
        const len = baseR * 0.68;
        const bw = Math.max(2.6, 4.0 * layer.scale);
        ctx.save();
        ctx.translate(bx, by);
        ctx.rotate(ang);
        // 剑身菱形剑刃 + 护手 + 剑脊白光
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-len * 0.72, -bw);
        ctx.lineTo(-len * 0.82, 0);
        ctx.lineTo(-len * 0.72, bw);
        ctx.closePath();
        ctx.fillStyle = hexToRgba(i % 2 === 0 ? col : altCol, alpha * (1 - p * 0.2));
        ctx.fill();
        ctx.strokeStyle = hexToRgba('#ffffff', alpha * 0.92);
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(-len * 0.76, -bw * 1.7); ctx.lineTo(-len * 0.76, bw * 1.7);
        ctx.moveTo(-len * 0.75, 0); ctx.lineTo(0, 0);
        ctx.stroke();
        ctx.restore();
        if (p > 0.78) {
          const sp = (p - 0.78) / 0.22;
          drawStar4(ctx, bx, by, 8 * layer.scale * (1 - sp), 2, 0);
          ctx.fillStyle = hexToRgba('#ffffff', alpha * (1 - sp) * 0.95);
          ctx.fill();
        }
      }
    } else if (layer.kind === 'void_pull') {
      // 黑洞坍缩（外吸积光盘 + 弯曲内吸流光 + 漆黑视界 + 光子环 + 末帧坍缩星闪）
      const coreR = baseR * (0.28 + 0.44 * Math.sin(clamp(rawLt, 0, 1) * Math.PI));
      const n = Math.min(isCompact ? 12 : 22, Math.max(8, layer.count));
      glow(cx, cy, coreR * 2.4, col, alpha * 0.48);
      // 弯曲内吸流光丝
      ctx.lineCap = 'round';
      for (let i = 0; i < n; i++) {
        const phase = (rawLt * 1.3 + i / n) % 1;
        const dist = baseR * 1.9 * (1 - phase);
        const ang = (i / n) * Math.PI * 2 + rawLt * 6.2 + phase * 1.2;
        const px = cx + Math.cos(ang) * dist;
        const py = cy + Math.sin(ang) * dist * 0.74;
        const tx = cx + Math.cos(ang - 0.28) * (dist + baseR * 0.28);
        const ty = cy + Math.sin(ang - 0.28) * (dist + baseR * 0.28) * 0.74;
        ctx.strokeStyle = hexToRgba(i % 2 === 0 ? col : altCol, alpha * (1 - phase * 0.5) * 0.86);
        ctx.lineWidth = Math.max(1.2, 2.8 * layer.scale * (1 - phase * 0.5));
        ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(px, py); ctx.stroke();
      }
      // 后半吸积环
      ctx.strokeStyle = hexToRgba(col, alpha * 0.78);
      ctx.lineWidth = Math.max(3, 5.5 * layer.scale);
      ctx.beginPath(); ctx.ellipse(cx, cy, coreR * 1.72, coreR * 0.62, radAngle - 0.28, Math.PI, Math.PI * 2); ctx.stroke();
      // 视界暗核 + 锐利光子环
      ctx.save();
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = hexToRgba('#04050d', alpha * 0.96);
      ctx.beginPath(); ctx.arc(cx, cy, coreR, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      ctx.strokeStyle = hexToRgba(altCol, alpha * 0.96); ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(cx, cy, coreR * 1.05, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = hexToRgba('#ffffff', alpha * 0.9); ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(cx, cy, coreR * 1.02, 0, Math.PI * 2); ctx.stroke();
      // 前半吸积环（压在暗核上方形成立体感）
      ctx.strokeStyle = hexToRgba(altCol, alpha * 0.92);
      ctx.lineWidth = Math.max(2.5, 4.5 * layer.scale);
      ctx.beginPath(); ctx.ellipse(cx, cy, coreR * 1.72, coreR * 0.62, radAngle - 0.28, 0, Math.PI); ctx.stroke();
      if (rawLt > 0.78) {
        const sp = (rawLt - 0.78) / 0.22;
        drawStar4(ctx, cx, cy, baseR * 1.25 * (1 - sp * 0.6), baseR * 0.18, rawLt * 4);
        ctx.fillStyle = hexToRgba('#ffffff', (1 - sp) * 0.95);
        ctx.fill();
      }
    } else if (layer.kind === 'petal_storm') {
      // 樱花雪瓣（真实缺口樱花瓣造型 + 3D 翻滚透视 + 柔风轨迹）
      const n = Math.min(isCompact ? 12 : 20, Math.max(6, layer.count));
      const rad = (layer.angle || 16) * Math.PI / 180;
      const pLen = 9.5 * layer.scale, pWid = 4.6 * layer.scale;
      // 2 条轻盈风丝
      for (let w = 0; w < 2; w++) {
        ctx.beginPath();
        for (let s = 0; s <= 12; s++) {
          const u = s / 12;
          const wx = cx + (u - 0.5) * baseR * 3.1;
          const wy = cy + (w === 0 ? -0.4 : 0.35) * baseR + Math.sin(u * Math.PI * 2.5 - rawLt * 8 + w) * baseR * 0.28;
          if (s === 0) ctx.moveTo(wx, wy); else ctx.lineTo(wx, wy);
        }
        ctx.strokeStyle = hexToRgba(w === 0 ? altCol : col, alpha * 0.32);
        ctx.lineWidth = Math.max(1.2, 2.2 * layer.scale);
        ctx.stroke();
      }
      for (let i = 0; i < n; i++) {
        const seed = (i * 1.6180339) % 1;
        const p = (rawLt * 1.15 + seed * 0.55) % 1;
        const px = cx + (seed - 0.5) * baseR * 3.1 + Math.cos(rad + rawLt * 3.2 + i) * baseR * 0.68 * p;
        const py = cy - baseR * 1.15 + p * baseR * 2.4 + Math.sin(rawLt * 6 + i) * 9;
        const rot = rawLt * 5.2 + i * 1.1;
        const flip = 0.42 + 0.58 * Math.abs(Math.cos(rawLt * 7 + i));
        const pa = alpha * (1 - Math.abs(p - 0.5) * 1.15);
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(rot);
        ctx.scale(1, flip);
        drawPetalShape(ctx, pLen * (0.78 + (i % 3) * 0.16), pWid * (0.78 + (i % 3) * 0.16));
        ctx.fillStyle = hexToRgba(i % 3 === 0 ? '#ffffff' : (i % 2 === 0 ? col : altCol), pa * 0.92);
        ctx.fill();
        ctx.restore();
      }
    } else if (layer.kind === 'sound_ring') {
      // 音律波纹（多层谐振声波环 + 环周律动均衡器音柱）
      const rings = 3;
      for (let k = 0; k < rings; k++) {
        const p = clamp((rawLt - k * 0.14) / 0.74, 0, 1);
        if (p <= 0) continue;
        const rr = baseR * (0.35 + p * 1.48);
        ctx.strokeStyle = hexToRgba(k % 2 === 0 ? col : altCol, alpha * (1 - p) * 0.92);
        ctx.lineWidth = Math.max(2, (4.4 - k) * layer.scale);
        ctx.beginPath();
        const segs = 28;
        for (let s = 0; s <= segs; s++) {
          const a = (s / segs) * Math.PI * 2;
          const wave = Math.sin(a * 6 + rawLt * 15 + k) * (4.8 * layer.scale * (1 - p * 0.5));
          const x = cx + Math.cos(a) * (rr + wave);
          const y = cy + Math.sin(a) * (rr + wave) * 0.82;
          if (s === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.closePath(); ctx.stroke();
      }
      // 环周律动均衡器音柱
      const bars = isCompact ? 12 : 20;
      const barBaseR = baseR * (0.58 + clamp(lt, 0, 1) * 0.35);
      ctx.lineCap = 'round';
      for (let i = 0; i < bars; i++) {
        const a = (i / bars) * Math.PI * 2 + rawLt * 0.8;
        const hBar = (6 + Math.abs(Math.sin(rawLt * 16 + i * 0.9)) * 16) * layer.scale;
        ctx.strokeStyle = hexToRgba(i % 2 === 0 ? altCol : '#ffffff', alpha * 0.85);
        ctx.lineWidth = Math.max(1.6, 2.6 * layer.scale);
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * barBaseR, cy + Math.sin(a) * barBaseR * 0.82);
        ctx.lineTo(cx + Math.cos(a) * (barBaseR + hBar), cy + Math.sin(a) * (barBaseR + hBar) * 0.82);
        ctx.stroke();
      }
    } else if (layer.kind === 'blood_moon') {
      // 血月法阵（猩红蚀月 + 日冕光环 + 逆转双刻环 + 十字血刻）
      const mr = baseR * (0.72 + 0.28 * lt);
      glow(cx, cy, mr * 1.85, col, alpha * 0.62);
      ctx.save();
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = hexToRgba(col, alpha * 0.56);
      ctx.beginPath(); ctx.arc(cx, cy, mr, 0, Math.PI * 2); ctx.fill();
      // 月蚀暗影盘缓慢扫掠
      const ecOff = mr * (0.52 - clamp(lt, 0, 1) * 0.3);
      ctx.fillStyle = hexToRgba('#09040e', alpha * 0.72);
      ctx.beginPath(); ctx.arc(cx + ecOff, cy - ecOff * 0.32, mr * 0.82, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      ctx.strokeStyle = hexToRgba(col, alpha * 0.96);
      ctx.lineWidth = Math.max(3, 5.2 * layer.scale);
      ctx.beginPath(); ctx.arc(cx, cy, mr, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = hexToRgba(altCol, alpha * 0.88);
      ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(cx, cy, mr * 1.24, rawLt * 2.2, rawLt * 2.2 + Math.PI * 1.55); ctx.stroke();
      ctx.beginPath(); ctx.arc(cx, cy, mr * 0.82, -rawLt * 3.1, -rawLt * 3.1 + Math.PI * 1.4); ctx.stroke();
      drawStar4(ctx, cx, cy, mr * 1.42, mr * 0.08, 0);
      ctx.fillStyle = hexToRgba(altCol, alpha * 0.55); ctx.fill();
    } else if (layer.kind === 'vortex') {
      // 螺旋龙卷（由下而上旋扩风刃椭圆 + 双层风带 + 飞溅风屑）
      const bands = isCompact ? 7 : 11;
      const hSpan = baseR * 2.15;
      // 地表卷尘环
      ctx.beginPath(); ctx.ellipse(cx, cy + hSpan * 0.45, baseR * 0.85, baseR * 0.24, 0, 0, Math.PI * 2);
      ctx.strokeStyle = hexToRgba(altCol, alpha * 0.52); ctx.lineWidth = Math.max(1.5, 2.5 * layer.scale); ctx.stroke();
      ctx.lineCap = 'round';
      for (let i = 0; i < bands; i++) {
        const frac = i / bands;
        const y = cy + hSpan * 0.45 - frac * hSpan;
        const rx = baseR * (0.28 + frac * 0.98) * (0.85 + 0.15 * Math.sin(rawLt * 12 + i));
        const ry = Math.max(4, rx * 0.27);
        const startA = rawLt * 11 + i * 0.78;
        ctx.strokeStyle = hexToRgba(col, alpha * (0.25 + frac * 0.35));
        ctx.lineWidth = Math.max(4, (7.5 - frac * 2.2) * layer.scale);
        ctx.beginPath(); ctx.ellipse(cx, y, rx, ry, 0, startA, startA + Math.PI * 1.38); ctx.stroke();
        ctx.strokeStyle = hexToRgba(i % 2 === 0 ? altCol : '#ffffff', alpha * (0.55 + frac * 0.42));
        ctx.lineWidth = Math.max(1.5, (2.8 - frac * 0.9) * layer.scale);
        ctx.beginPath(); ctx.ellipse(cx, y, rx, ry, 0, startA + 0.15, startA + Math.PI * 1.15); ctx.stroke();
      }
    } else if (layer.kind === 'laser_grid') {
      // 激光网格（三层辉光切割光网 + 交点高能星闪）
      const lines = isCompact ? 4 : 6;
      const span = baseR * 1.62;
      const rad = (layer.angle || 14) * Math.PI / 180;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rad);
      const p = clamp(lt * 1.22, 0, 1);
      const offs = [];
      for (let i = 0; i < lines; i++) {
        const off = ((i / (lines - 1)) - 0.5) * span * 1.6;
        offs.push(off);
        ctx.beginPath(); ctx.moveTo(-span * p, off); ctx.lineTo(span * p, off);
        ctx.strokeStyle = hexToRgba(col, alpha * 0.32); ctx.lineWidth = Math.max(5, 8 * layer.scale); ctx.stroke();
        ctx.strokeStyle = hexToRgba(col, alpha * 0.9); ctx.lineWidth = Math.max(1.8, 3.0 * layer.scale); ctx.stroke();
        ctx.strokeStyle = hexToRgba('#ffffff', alpha * 0.82); ctx.lineWidth = 1.0; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(off, -span * p); ctx.lineTo(off, span * p);
        ctx.strokeStyle = hexToRgba(altCol, alpha * 0.3); ctx.lineWidth = Math.max(4.5, 7 * layer.scale); ctx.stroke();
        ctx.strokeStyle = hexToRgba(altCol, alpha * 0.84); ctx.lineWidth = Math.max(1.5, 2.4 * layer.scale); ctx.stroke();
      }
      // 对角交点星芒闪光
      if (p > 0.45) {
        const sr = Math.max(6, 11 * layer.scale * (1 - rawLt * 0.35));
        ctx.fillStyle = hexToRgba('#ffffff', alpha * 0.95);
        for (let i = 0; i < offs.length; i++) {
          drawStar4(ctx, offs[i], offs[i], sr, sr * 0.22, 0);
          ctx.fill();
        }
      }
      ctx.restore();
    } else if (layer.kind === 'holy_pillar') {
      // 圣剑天降（巨型立面圣剑 + 羽翼十字护手 + 落地震地冲击环 + 升腾圣辉）
      const drop = clamp(lt * 1.38, 0, 1);
      const bladeW = baseR * 0.44 * (1 - rawLt * 0.2);
      const topY = cy - baseR * 2.35;
      const tipY = topY + (cy + baseR * 0.55 - topY) * drop;
      // 外层圣光柱幕（共享软光带，废除硬边 fillRect）
      if (api && typeof api.drawSoftPillar === 'function') {
        api.drawSoftPillar(ctx, cx, topY, cx, tipY, bladeW * 3.6, col, alpha * 0.65);
      } else {
        ctx.lineCap = 'round';
        ctx.strokeStyle = hexToRgba(col, alpha * 0.34); ctx.lineWidth = bladeW * 2.8;
        ctx.beginPath(); ctx.moveTo(cx, topY); ctx.lineTo(cx, tipY); ctx.stroke();
      }
      // 剑身主刃（双斜面层次）
      ctx.fillStyle = hexToRgba(altCol, alpha * 0.94);
      ctx.beginPath();
      ctx.moveTo(cx - bladeW * 0.58, topY);
      ctx.lineTo(cx + bladeW * 0.58, topY);
      ctx.lineTo(cx + bladeW * 0.58, tipY - bladeW * 1.1);
      ctx.lineTo(cx, tipY);
      ctx.lineTo(cx - bladeW * 0.58, tipY - bladeW * 1.1);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = hexToRgba('#ffffff', alpha * 0.92); ctx.lineWidth = 1.6; ctx.stroke();
      // 华丽翼状十字护手
      const guardY = tipY - baseR * 1.18;
      ctx.fillStyle = hexToRgba(col, alpha * 0.95);
      ctx.beginPath();
      ctx.moveTo(cx - baseR * 1.25, guardY - 5 * layer.scale);
      ctx.lineTo(cx, guardY + 6 * layer.scale);
      ctx.lineTo(cx + baseR * 1.25, guardY - 5 * layer.scale);
      ctx.lineTo(cx + baseR * 0.85, guardY + 5 * layer.scale);
      ctx.lineTo(cx, guardY - 4 * layer.scale);
      ctx.lineTo(cx - baseR * 0.85, guardY + 5 * layer.scale);
      ctx.closePath(); ctx.fill();
      // 剑脊圣光
      ctx.strokeStyle = hexToRgba('#ffffff', alpha * 0.98);
      ctx.lineWidth = Math.max(2, 3.2 * layer.scale);
      ctx.beginPath(); ctx.moveTo(cx, topY); ctx.lineTo(cx, tipY); ctx.stroke();
      // 触地冲击波
      if (drop > 0.72) {
        const ip = clamp((rawLt - 0.38) / 0.62, 0, 1);
        const rr = baseR * (0.55 + ip * 1.65);
        glow(cx, tipY, baseR * 1.15, altCol, (1 - ip) * alpha * 0.8);
        ctx.beginPath(); ctx.ellipse(cx, tipY, rr, rr * 0.34, 0, 0, Math.PI * 2);
        ctx.strokeStyle = hexToRgba('#ffffff', (1 - ip) * alpha * 0.94);
        ctx.lineWidth = Math.max(1.8, 4.2 * (1 - ip) * layer.scale);
        ctx.stroke();
      }
    } else if (layer.kind === 'dual_beam') {
      // 双色湮灭炮（炮口双色聚能环 + DNA 双螺旋能量束 + 白炽芯 + 末端星爆）
      const sx = ep.fR.cx, sy = ep.fR.cy, ex = ep.tR.cx, ey = ep.tR.cy;
      const dx = ex - sx, dy = ey - sy;
      const dist = Math.max(10, Math.hypot(dx, dy));
      const ang = Math.atan2(dy, dx);
      const reach = dist * clamp(lt * 1.28, 0, 1);
      const bw = Math.max(10, baseR * 0.56) * Math.sin(clamp(rawLt, 0, 1) * Math.PI);
      glow(sx, sy, bw * 1.8, col, alpha * 0.55);
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(ang);
      if (api && typeof api.drawSoftBeam === 'function') {
        api.drawSoftBeam(ctx, 0, 0, reach, 0, bw * 2.1, col, alpha * 0.72);
      } else {
        ctx.lineCap = 'round';
        ctx.strokeStyle = hexToRgba(col, alpha * 0.32); ctx.lineWidth = bw * 1.8;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(reach, 0); ctx.stroke();
      }
      const segs = isCompact ? 14 : 24;
      for (let side = 0; side < 2; side++) {
        const sCol = side === 0 ? col : altCol;
        ctx.beginPath();
        for (let i = 0; i <= segs; i++) {
          const f = i / segs;
          const x = reach * f;
          const y = Math.sin(f * Math.PI * 4.5 - rawLt * 16 + side * Math.PI) * bw * 0.58;
          if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = hexToRgba(sCol, alpha * 0.42); ctx.lineWidth = Math.max(5, bw * 0.62); ctx.stroke();
        ctx.strokeStyle = hexToRgba(sCol, alpha * 0.96); ctx.lineWidth = Math.max(2.6, bw * 0.32); ctx.stroke();
      }
      ctx.strokeStyle = hexToRgba('#ffffff', alpha * 0.97);
      ctx.lineWidth = Math.max(2.2, bw * 0.26);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(reach, 0); ctx.stroke();
      if (reach > dist * 0.72) {
        drawStar4(ctx, reach, 0, bw * 1.6, bw * 0.32, rawLt * 5);
        ctx.fillStyle = hexToRgba('#ffffff', alpha * 0.94); ctx.fill();
      }
      ctx.restore();
    } else if (EXTRA_ATOM_MAP[layer.kind] && typeof EXTRA_ATOM_MAP[layer.kind].draw === 'function') {
      try {
        EXTRA_ATOM_MAP[layer.kind].draw(ctx, api, layer, rawLt, recipe, ep, opts, layerIdx);
      } catch (e) {}
    }

    if (rawLt > 0.14 && rawLt < 0.8 && layer.kind !== 'decal' && layer.kind !== 'banner' && layer.kind !== 'timestop') {
      glow(cx, cy, baseR * 0.88, col, alpha * 0.34);
    }
    ctx.restore();
  }

  function playStyledSfx(playFn, sfxId, r, extraDelayMs, extraOpts) {
    if (typeof playFn !== 'function' || !sfxId) return;
    const basePitch = clamp(Number(r && r.sfxPitch) || 1, 0.5, 1.8);
    const baseVol = clamp(Number(r && r.sfxVol) || 1, 0.2, 1.6);
    const echoLvl = Number(r && r.sfxEcho) || 0;
    const weightLvl = Number(r && r.sfxWeight) || 0;
    const d0 = Math.max(0, Number(extraDelayMs) || 0);
    const skipHitSeq = !!(extraOpts && extraOpts.skipHitSeq);
    const makeOpts = (p, v, d) => {
      const out = { pitch: +clamp(p, 0.45, 1.8).toFixed(2), volume: +clamp(v, 0.15, 1.6).toFixed(2), force: true };
      if (d > 0) out.delayMs = Math.round(d);
      if (skipHitSeq) out.skipHitSeq = true;
      return out;
    };
    try { playFn(sfxId, makeOpts(basePitch, baseVol, d0)); } catch (e) {}
    if (weightLvl >= 1) {
      const subId = weightLvl >= 2 ? 'ult_impact' : sfxId;
      const subVol = baseVol * (weightLvl >= 2 ? 0.88 : 0.62);
      try { playFn(subId, makeOpts(basePitch * 0.62, subVol, d0 + 18)); } catch (e) {}
    }
    if (echoLvl >= 1) {
      try { playFn(sfxId, makeOpts(basePitch * 1.04, baseVol * (echoLvl >= 2 ? 0.54 : 0.45), d0 + (echoLvl >= 2 ? 105 : 128))); } catch (e) {}
      if (echoLvl >= 2) {
        try { playFn(sfxId, makeOpts(basePitch * 1.09, baseVol * 0.28, d0 + 220)); } catch (e) {}
      }
    }
  }

  function drawStyleFilterPass(ctx, api, filterId, t, r, ep) {
    if (!filterId || filterId === 'none') return;
    const W = (api && api.w) || 640;
    const H = (api && api.h) || 260;
    const isLight = !!(api && api.isLight);
    const cx = ep.tR.cx, cy = ep.tR.cy;
    const env = Math.sin(clamp(t, 0, 1) * Math.PI);
    if (env <= 0.02) return;
    ctx.save();
    ctx.shadowBlur = 0;
    if (filterId === 'ink') {
      // 水墨飞白：浅色主题焦墨点染，暗色主题叠银白飞白高光弧（零 shadowBlur / 零渐变）
      ctx.globalCompositeOperation = 'source-over';
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2 + t * 0.6;
        const r0 = 26 + (i % 3) * 14;
        const r1 = r0 + 36 + (i % 4) * 16;
        const rad = r0 + (r1 - r0) * clamp(t * 1.35, 0, 1);
        const spanA = 0.45 + (i % 2) * 0.25;
        ctx.strokeStyle = hexToRgba('#0f172a', (isLight ? 0.60 : 0.72) * env);
        ctx.lineWidth = Math.max(1.4, (3.6 - (i % 3) * 0.9) * env);
        ctx.beginPath();
        ctx.arc(cx, cy, rad, a, a + spanA);
        ctx.stroke();
        if (!isLight && i % 2 === 0) {
          ctx.strokeStyle = hexToRgba('#e2e8f0', 0.50 * env);
          ctx.lineWidth = Math.max(1.0, (1.6 - (i % 3) * 0.3) * env);
          ctx.beginPath();
          ctx.arc(cx, cy, rad + 1.5, a + 0.06, a + spanA * 0.78);
          ctx.stroke();
        }
      }
      for (let i = 0; i < 16; i++) {
        const ang = i * 2.399 + t * 0.4;
        const dist = 24 + ((i * 29) % 72) * (0.5 + t * 0.65);
        const rad = 1.4 + (i % 4) * 1.1;
        ctx.fillStyle = (!isLight && i % 3 === 0)
          ? hexToRgba(r.secondary || '#e2e8f0', 0.56 * env)
          : hexToRgba('#090b10', (isLight ? 0.66 : 0.74) * env);
        ctx.beginPath();
        ctx.arc(cx + Math.cos(ang) * dist, cy + Math.sin(ang) * dist * 0.72, rad * env, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (filterId === 'cyber') {
      // 赛博故障：RGB 错位水平扫描条 + 高对比青/品红切条
      ctx.globalCompositeOperation = 'lighter';
      const step = Math.floor(t * 24);
      for (let i = 0; i < 7; i++) {
        const seed = (step * 17 + i * 31) % 97;
        const y = (seed / 97) * H;
        const bh = 2 + (seed % 5);
        const bw = W * (0.18 + ((seed * 7) % 45) / 100);
        const bx = ((seed * 13) % 70) / 100 * W;
        ctx.strokeStyle = i % 2 === 0 ? hexToRgba('#22d3ee', 0.28 * env) : hexToRgba('#f43f5e', 0.26 * env);
        ctx.lineWidth = bh;
        ctx.beginPath(); ctx.moveTo(bx, y + bh * 0.5); ctx.lineTo(bx + bw, y + bh * 0.5); ctx.stroke();
        ctx.strokeStyle = hexToRgba('#ffffff', 0.16 * env);
        ctx.lineWidth = Math.max(1, bh * 0.5);
        const ox = bx + (i % 2 === 0 ? 5 : -5);
        ctx.beginPath(); ctx.moveTo(ox, y + bh * 0.25); ctx.lineTo(ox + bw * 0.45, y + bh * 0.25); ctx.stroke();
      }
    } else if (filterId === 'manga') {
      // 漫画集中线：加大中心头像安全区，明暗双主题自适应对比度
      ctx.globalCompositeOperation = 'source-over';
      const spokes = 20;
      const accent = isLight ? (r.primary || '#334155') : (r.secondary || '#ffffff');
      for (let i = 0; i < spokes; i++) {
        const a = (i / spokes) * Math.PI * 2 + (Math.floor(t * 12) % 2) * 0.08;
        const inner = 48 + (i % 3) * 16;
        const outer = Math.max(W, H) * 0.72;
        if (isLight) {
          ctx.strokeStyle = i % 3 === 0 ? hexToRgba(accent, 0.52 * env) : hexToRgba('#090b10', 0.48 * env);
        } else {
          ctx.strokeStyle = i % 3 === 0 ? hexToRgba('#090b10', 0.54 * env) : (i % 2 === 0 ? hexToRgba('#ffffff', 0.52 * env) : hexToRgba(accent, 0.46 * env));
        }
        ctx.lineWidth = i % 3 === 0 ? 2.5 : 1.4;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner);
        ctx.lineTo(cx + Math.cos(a) * outer, cy + Math.sin(a) * outer);
        ctx.stroke();
      }
    } else if (filterId === 'holy') {
      // 圣辉流光：十字星芒光针 + 金白悬浮圣光微粒
      ctx.globalCompositeOperation = 'lighter';
      const starR = 26 + env * 34;
      ctx.strokeStyle = hexToRgba('#fef08a', 0.62 * env);
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(cx - starR, cy); ctx.lineTo(cx + starR, cy);
      ctx.moveTo(cx, cy - starR * 0.85); ctx.lineTo(cx, cy + starR * 0.85);
      ctx.stroke();
      ctx.fillStyle = hexToRgba('#ffffff', 0.78 * env);
      for (let i = 0; i < 12; i++) {
        const px = cx + Math.cos(i * 1.9 + t * 2.2) * (24 + (i % 4) * 20);
        const py = cy + Math.sin(i * 2.3 + t * 1.6) * (16 + (i % 3) * 14) - t * 18;
        const sz = 2.2 + (i % 3) * 1.4;
        ctx.fillRect(px - sz, py - 0.8, sz * 2, 1.6);
        ctx.fillRect(px - 0.8, py - sz, 1.6, sz * 2);
      }
    }
    ctx.restore();
  }

  function resolveAoeCells(ep, aoeMode, opts, isCompact) {
    const maxCells = isCompact ? 3 : 5;
    const base = Number.isFinite(Number(ep && ep.toCell)) ? Number(ep.toCell) : 5;
    if (opts && Array.isArray(opts.toCells) && opts.toCells.length > 1) {
      const uniq = [base];
      opts.toCells.forEach(c => {
        const n = Number(c);
        if (Number.isFinite(n) && n >= 0 && n <= 8 && !uniq.includes(n)) uniq.push(n);
      });
      return uniq.slice(0, maxCells);
    }
    if (!aoeMode || aoeMode === 'single') return [base];
    const out = [base];
    const add = (c) => { if (c >= 0 && c <= 8 && !out.includes(c)) out.push(c); };
    if (aoeMode === 'adjacent') {
      const row = Math.floor(base / 3);
      if (base - 1 >= row * 3) add(base - 1);
      if (base + 1 < (row + 1) * 3) add(base + 1);
    } else if (aoeMode === 'row') {
      const rowStart = Math.floor(base / 3) * 3;
      add(rowStart); add(rowStart + 1); add(rowStart + 2);
    } else if (aoeMode === 'all') {
      const candidates = base >= 3 ? [3, 4, 5, 6, 7, 8] : [0, 1, 2, 3, 4, 5];
      for (let i = 0; i < candidates.length && out.length < maxCells; i++) add(candidates[i]);
    }
    return out.slice(0, maxCells);
  }

  function drawHitReactPass(ctx, hitReact, t, r, targetRects) {
    if (!hitReact || hitReact === 'normal') return;
    const firstHit = (r.hits && r.hits.length) ? r.hits[0] : 0.42;
    if (t < firstHit) return;
    const age = clamp((t - firstHit) / Math.max(0.18, 1 - firstHit), 0, 1);
    const env = Math.sin(age * Math.PI);
    if (env <= 0.02) return;
    ctx.save();
    ctx.shadowBlur = 0;
    for (let i = 0; i < targetRects.length; i++) {
      const tr = targetRects[i];
      const cx = tr.cx, cy = tr.cy;
      const rad = Math.max(20, Math.min(tr.w || 56, tr.h || 56) * 0.48);
      if (hitReact === 'launch') {
        // 浮空微滞：脚底暗边+白芯上升气环 + 两侧外缘速度线（不糊角色面部）
        const lift = Math.sin(age * Math.PI) * 14;
        const ringY = cy + rad * 0.56 - lift * 0.35;
        const rx = rad * (0.74 + age * 0.34);
        const ry = rad * 0.22;
        ctx.strokeStyle = hexToRgba('#090b12', 0.62 * env);
        ctx.lineWidth = 3.8;
        ctx.beginPath();
        ctx.ellipse(cx, ringY, rx, ry, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = hexToRgba(r.secondary, 0.86 * env);
        ctx.lineWidth = 1.9;
        ctx.beginPath();
        ctx.ellipse(cx, ringY, rx, ry, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = hexToRgba('#ffffff', 0.72 * env);
        ctx.lineWidth = 1.6;
        for (let k = -1; k <= 1; k += 2) {
          const sx = cx + k * rad * 0.74;
          ctx.beginPath();
          ctx.moveTo(sx, cy + rad * 0.42);
          ctx.lineTo(sx, cy - rad * 0.38 - lift);
          ctx.stroke();
        }
      } else if (hitReact === 'slice_ghost') {
        // 斩击错位残影：外框角标错位 + 暗边白芯斜向斩裂线（中心立绘保持清透）
        const shift = (1 - age) * 11;
        const bw = rad * 0.90;
        const bh = rad * 0.80;
        const corner = rad * 0.32;
        ctx.lineWidth = 2.4;
        ctx.strokeStyle = hexToRgba(r.primary, 0.82 * env);
        ctx.beginPath();
        ctx.moveTo(cx - bw + shift, cy - bh + corner);
        ctx.lineTo(cx - bw + shift, cy - bh);
        ctx.lineTo(cx - bw + corner + shift, cy - bh);
        ctx.moveTo(cx + bw - corner + shift, cy - bh);
        ctx.lineTo(cx + bw + shift, cy - bh);
        ctx.lineTo(cx + bw + shift, cy - bh + corner);
        ctx.stroke();
        ctx.strokeStyle = hexToRgba(r.secondary, 0.82 * env);
        ctx.beginPath();
        ctx.moveTo(cx - bw - shift, cy + bh - corner);
        ctx.lineTo(cx - bw - shift, cy + bh);
        ctx.lineTo(cx - bw + corner - shift, cy + bh);
        ctx.moveTo(cx + bw - corner - shift, cy + bh);
        ctx.lineTo(cx + bw - shift, cy + bh);
        ctx.lineTo(cx + bw - shift, cy + bh - corner);
        ctx.stroke();
        ctx.strokeStyle = hexToRgba('#090b12', 0.78 * env);
        ctx.lineWidth = 4.4;
        ctx.beginPath();
        ctx.moveTo(cx - rad * 1.0, cy + rad * 0.48);
        ctx.lineTo(cx + rad * 1.0, cy - rad * 0.48);
        ctx.stroke();
        ctx.strokeStyle = hexToRgba('#ffffff', 0.92 * env);
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(cx - rad * 1.0, cy + rad * 0.48);
        ctx.lineTo(cx + rad * 1.0, cy - rad * 0.48);
        ctx.stroke();
      } else if (hitReact === 'freeze_lock') {
        // 冰封定格：镂空六角冰晶外框 + 六顶点锐利冰刺（无中心实心遮挡）
        ctx.beginPath();
        for (let s = 0; s < 6; s++) {
          const a = (s / 6) * Math.PI * 2 - Math.PI / 6;
          const px = cx + Math.cos(a) * rad * 0.96;
          const py = cy + Math.sin(a) * rad * 0.86;
          if (s === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.strokeStyle = hexToRgba('#0f172a', 0.68 * env);
        ctx.lineWidth = 4.2;
        ctx.stroke();
        ctx.strokeStyle = hexToRgba('#e0f2fe', 0.92 * env);
        ctx.lineWidth = 2.0;
        ctx.stroke();
        ctx.strokeStyle = hexToRgba('#38bdf8', 0.86 * env);
        ctx.lineWidth = 1.8;
        for (let s = 0; s < 6; s++) {
          const a = (s / 6) * Math.PI * 2 - Math.PI / 6;
          const x0 = cx + Math.cos(a) * rad * 0.92;
          const y0 = cy + Math.sin(a) * rad * 0.82;
          const x1 = cx + Math.cos(a) * rad * 1.18;
          const y1 = cy + Math.sin(a) * rad * 1.06;
          ctx.beginPath();
          ctx.moveTo(x0, y0);
          ctx.lineTo(x1, y1);
          ctx.stroke();
        }
      }
    }
    ctx.restore();
  }

  function drawPreviewDecalOverlay(ctx, decalKind, t, r, targetRects) {
    if (!decalKind) return;
    const lastHit = (r.hits && r.hits.length) ? r.hits[r.hits.length - 1] : 0.5;
    if (t < lastHit) return;
    const alpha = clamp((t - lastHit) * 4, 0, 1) * 0.72;
    ctx.save();
    ctx.shadowBlur = 0;
    for (let i = 0; i < targetRects.length; i++) {
      const tr = targetRects[i];
      const cx = tr.cx, cy = tr.cy + Math.min(tr.h || 56, 56) * 0.24;
      const rad = Math.max(16, Math.min(tr.w || 56, 56) * 0.38);
      if (decalKind === 'scorch') {
        ctx.fillStyle = hexToRgba('#1c1917', alpha * 0.75);
        ctx.beginPath(); ctx.ellipse(cx, cy, rad, rad * 0.46, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = hexToRgba(r.primary, alpha * 0.9);
        ctx.lineWidth = 1.6; ctx.stroke();
      } else if (decalKind === 'shard') {
        ctx.strokeStyle = hexToRgba('#bae6fd', alpha);
        ctx.lineWidth = 1.8;
        for (let k = 0; k < 4; k++) {
          const a = k * 1.55 + 0.3;
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(a) * rad * 0.25, cy + Math.sin(a) * rad * 0.14);
          ctx.lineTo(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad * 0.45);
          ctx.stroke();
        }
      } else if (decalKind === 'crack') {
        ctx.strokeStyle = hexToRgba(r.secondary, alpha);
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(cx - rad * 0.9, cy - 4); ctx.lineTo(cx - rad * 0.2, cy + 5);
        ctx.lineTo(cx + rad * 0.3, cy - 3); ctx.lineTo(cx + rad * 0.95, cy + 6);
        ctx.stroke();
      } else if (decalKind === 'rune') {
        ctx.strokeStyle = hexToRgba(r.primary, alpha);
        ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.ellipse(cx, cy, rad * 0.95, rad * 0.44, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(cx, cy, rad * 0.58, rad * 0.26, 0, 0, Math.PI * 2); ctx.stroke();
      } else if (decalKind === 'rift') {
        ctx.fillStyle = hexToRgba('#090b10', alpha * 0.85);
        ctx.strokeStyle = hexToRgba(r.primary, alpha);
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(cx - rad, cy); ctx.lineTo(cx, cy - rad * 0.35);
        ctx.lineTo(cx + rad, cy); ctx.lineTo(cx, cy + rad * 0.35);
        ctx.closePath(); ctx.fill(); ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawCameraOverlay(ctx, api, camCue, t, r) {
    if (camCue !== 'letterbox') return;
    const W = (api && api.w) || 640;
    const H = (api && api.h) || 260;
    const env = Math.min(1, Math.sin(clamp(t, 0, 1) * Math.PI) * 2.2);
    if (env <= 0.02) return;
    const barH = Math.round(H * 0.105 * env);
    ctx.save();
    ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(2,6,23,0.92)';
    ctx.beginPath();
    ctx.rect(0, 0, W, barH);
    ctx.rect(0, H - barH, W, barH);
    ctx.fill();
    ctx.strokeStyle = hexToRgba(r.primary, 0.7 * env);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, barH + 0.75); ctx.lineTo(W, barH + 0.75);
    ctx.moveTo(0, H - barH - 0.75); ctx.lineTo(W, H - barH - 0.75);
    ctx.stroke();
    ctx.restore();
  }

  function compileRecipeToDrawFn(rawRecipe) {
    mergeExternalExtensions();
    const fp = buildRecipeFingerprint(rawRecipe);
    const cacheKey = fp ? `${_extVersion}|${fp}` : '';
    if (cacheKey) {
      const cached = _compileCache.get(cacheKey);
      if (cached) {
        _compileCache.delete(cacheKey);
        _compileCache.set(cacheKey, cached);
        return cached;
      }
    }
    const r = sanitizeRecipe(rawRecipe);
    const isScreenLayer = r.layers.map(l => l.anchor === 'screen' || l.kind === 'banner' || l.kind === 'timestop');
    const aoeSubLayers = r.layers.map(l => (l.anchor === 'target'
      ? Object.assign({}, l, {
          scale: +(l.scale * 0.85).toFixed(2),
          count: Math.max(4, Math.round((l.count || 12) * 0.55)),
        })
      : null));
    const aoeSubLayersCompact = r.layers.map(l => (l.anchor === 'target'
      ? Object.assign({}, l, {
          scale: +(l.scale * 0.82).toFixed(2),
          count: Math.max(4, Math.round((l.count || 12) * 0.42)),
        })
      : null));
    const scratchSubEp = { fromCell: 0, toCell: 5, fR: null, tR: null, w: 640, h: 260 };
    const scratchTargetRects = [];
    const scratchFallbackRects = [
      { cx: 0, cy: 0, w: 68, h: 68 },
      { cx: 0, cy: 0, w: 68, h: 68 },
      { cx: 0, cy: 0, w: 68, h: 68 },
      { cx: 0, cy: 0, w: 68, h: 68 },
      { cx: 0, cy: 0, w: 68, h: 68 },
    ];
    const fn = function (ctx, api, t, opts) {
      if (!ctx) return;
      const ep = resolveEndpoints(api, opts);
      const o = opts || {};
      const isCompact = !!(api && api.isCompact);
      const aoeCells = resolveAoeCells(ep, r.aoeMode, o, isCompact);
      const aoeLen = aoeCells.length;
      scratchTargetRects.length = aoeLen;
      for (let idx = 0; idx < aoeLen; idx++) {
        if (idx === 0) {
          scratchTargetRects[0] = ep.tR;
          continue;
        }
        let rect = null;
        try {
          if (api && typeof api.getCellRect === 'function') {
            const cr = api.getCellRect(aoeCells[idx]);
            if (cr && cr.w > 0) rect = cr;
          }
        } catch (e) {}
        if (!rect) {
          const fb = scratchFallbackRects[idx] || { cx: 0, cy: 0, w: 68, h: 68 };
          fb.cx = ep.tR.cx + (idx % 2 === 1 ? -46 : 46);
          fb.cy = ep.tR.cy + (idx > 2 ? -24 : 18);
          fb.w = ep.tR.w;
          fb.h = ep.tR.h;
          rect = fb;
        }
        scratchTargetRects[idx] = rect;
      }
      const targetRects = scratchTargetRects;
      const subPool = isCompact ? aoeSubLayersCompact : aoeSubLayers;
      let layerSfxMask = Number(o._njfxLayerSfxFired) || 0;
      for (let i = 0; i < r.layers.length; i++) {
        const layer = r.layers[i];
        if (layer.sfx && !layer.muted && t >= layer.t0 && !(layerSfxMask & (1 << i))) {
          layerSfxMask |= (1 << i);
          o._njfxLayerSfxFired = layerSfxMask;
          if (api && typeof api.playSfx === 'function') {
            playStyledSfx(api.playSfx, layer.sfx, r, 0, { skipHitSeq: true });
          }
        }
      }
      ctx.save();
      ctx.shadowBlur = 0;
      // 方向1：可选轻运镜轨（仅作用于战盘空间层，全屏覆盖层在运镜外渲染避免露边）
      if (r.camCue === 'zoom_hit') {
        const peak = r.hitAt || 0.5;
        const dist = Math.abs(t - peak);
        const zEnv = dist < 0.28 ? Math.cos((dist / 0.28) * Math.PI * 0.5) : 0;
        const zoom = 1 + 0.075 * zEnv;
        if (zoom > 1.001) {
          ctx.translate(ep.tR.cx, ep.tR.cy);
          ctx.scale(zoom, zoom);
          ctx.translate(-ep.tR.cx, -ep.tR.cy);
        }
      } else if (r.camCue === 'dash_pan') {
        const dx = ep.tR.cx - ep.fR.cx;
        const dy = ep.tR.cy - ep.fR.cy;
        const len = Math.hypot(dx, dy) || 1;
        const pEnv = Math.sin(clamp(t, 0, 1) * Math.PI);
        const shift = Math.sin(clamp(t, 0, 1) * Math.PI * 2) * 12 * pEnv;
        ctx.translate((dx / len) * shift, (dy / len) * shift * 0.55);
      }
      for (let i = 0; i < r.layers.length; i++) {
        if (isScreenLayer[i]) continue;
        const layer = r.layers[i];
        if (t < layer.t0 || t > layer.t1) continue;
        const span = Math.max(0.01, layer.t1 - layer.t0);
        const rawLt = clamp((t - layer.t0) / span, 0, 1);
        drawLayerPrimitive(ctx, api, layer, rawLt, r, ep, o, i);
        // 方向2：多格 AOE 自动铺展（预构建低密度子层 + 复用 scratchSubEp 零每帧分配）
        if (aoeCells.length > 1 && layer.anchor === 'target' && !layer.muted && subPool[i]) {
          scratchSubEp.fromCell = ep.fromCell;
          scratchSubEp.fR = ep.fR;
          scratchSubEp.w = ep.w;
          scratchSubEp.h = ep.h;
          for (let ai = 1; ai < targetRects.length; ai++) {
            const subT = t - ai * 0.035;
            if (subT < layer.t0 || subT > layer.t1) continue;
            const subLt = clamp((subT - layer.t0) / span, 0, 1);
            scratchSubEp.tR = targetRects[ai];
            scratchSubEp.toCell = aoeCells[ai];
            drawLayerPrimitive(ctx, api, subPool[i], subLt, r, scratchSubEp, o, i + ai * 13);
          }
        }
      }
      if (r.hitReact && r.hitReact !== 'normal') {
        drawHitReactPass(ctx, r.hitReact, t, r, targetRects);
      }
      if (r.decalKind && (!api || typeof api.setTileDecal !== 'function')) {
        drawPreviewDecalOverlay(ctx, r.decalKind, t, r, targetRects);
      }
      // 多段打击节拍 hits[]（最多 4 段：逐段音效、nudgeUnit、pulseCell、shakeBoard，末段 hitstop + triggerHitFrame + setTileDecal）
      const firedCount = Number(o._njfxHitIdx) || 0;
      for (let hi = firedCount; hi < r.hits.length; hi++) {
        if (t < r.hits[hi]) break;
        o._njfxHitIdx = hi + 1;
        const isFinal = hi === r.hits.length - 1;
        const dirX = ep.tR.cx >= ep.fR.cx ? 1 : -1;
        if (api) {
          if (r.hitSfx && !o.silent && typeof api.playSfx === 'function') {
            playStyledSfx(api.playSfx, r.hitSfx, r, 0);
          }
          if (typeof api.nudgeUnit === 'function') {
            try {
              if (ep.fromCell != null) api.nudgeUnit(ep.fromCell, dirX * (isFinal ? 10 : 6), -2, 160);
              const nx = r.hitReact === 'freeze_lock' ? dirX * 2 : (r.hitReact === 'slice_ghost' ? dirX * 14 : dirX * (isFinal ? 12 : 7));
              const ny = r.hitReact === 'launch' ? -12 : (r.hitReact === 'freeze_lock' ? 0 : -3);
              const nd = r.hitReact === 'launch' ? 280 : (r.hitReact === 'freeze_lock' ? 220 : 180);
              for (let ai = 0; ai < aoeCells.length; ai++) {
                api.nudgeUnit(aoeCells[ai], nx, ny, nd);
              }
            } catch (e) {}
          }
          if (typeof api.pulseCell === 'function') {
            for (let ai = 0; ai < aoeCells.length; ai++) {
              try { api.pulseCell(aoeCells[ai], isFinal ? r.secondary : r.primary, isFinal ? 260 : 180); } catch (e) {}
            }
          }
          if (typeof api.shakeBoard === 'function' && r.shakePower > 0) {
            const pwr = isFinal ? Math.min(6, r.shakePower * 0.5) : Math.min(4, r.shakePower * 0.32);
            try { api.shakeBoard(pwr, isFinal ? 200 : 110, dirX, 0.35); } catch (e) {}
          }
          if (isFinal) {
            if (r.decalKind && typeof api.setTileDecal === 'function') {
              for (let ai = 0; ai < aoeCells.length; ai++) {
                try { api.setTileDecal(aoeCells[ai], r.decalKind, r.decalTurns || 2, r.primary); } catch (e) {}
              }
            }
            if (typeof api.hitstop === 'function' && r.hitstopMs > 0) {
              try { api.hitstop(r.hitstopMs, r.flashAlpha); } catch (e) {}
            }
            // 修复 07i 真实签名：api.triggerHitFrame(cb)
            if (typeof api.triggerHitFrame === 'function') {
              try { api.triggerHitFrame(() => {}); } catch (e) {}
            }
          }
        }
      }
      ctx.restore();
      // 全屏覆盖层（横幅/时停/全屏特效/全局滤镜/黑边）在运镜外渲染，永不露边
      for (let i = 0; i < r.layers.length; i++) {
        if (!isScreenLayer[i]) continue;
        const layer = r.layers[i];
        if (t < layer.t0 || t > layer.t1) continue;
        const span = Math.max(0.01, layer.t1 - layer.t0);
        const rawLt = clamp((t - layer.t0) / span, 0, 1);
        drawLayerPrimitive(ctx, api, layer, rawLt, r, ep, o, i);
      }
      if (r.styleFilter && r.styleFilter !== 'none') {
        drawStyleFilterPass(ctx, api, r.styleFilter, t, r, ep);
      }
      if (r.camCue === 'letterbox') {
        drawCameraOverlay(ctx, api, r.camCue, t, r);
      }
    };
    fn.defaultDuration = r.dur;
    const juice = {
      startSfx: r.startSfx || '',
      hitSfx: r.hitSfx || '',
      sfxPitch: r.sfxPitch || 1,
      sfxVol: r.sfxVol || 1,
      sfxEcho: r.sfxEcho || 0,
      sfxWeight: r.sfxWeight || 0,
      hitAt: r.hitAt,
      hits: r.hits.slice(),
      hitstopMs: r.hitstopMs,
      flashAlpha: r.flashAlpha,
      shakePower: r.shakePower,
      shakeMs: Math.min(260, Math.max(90, Math.round(r.dur * 0.22))),
    };
    const compiledResult = { recipe: r, fn, juice };
    if (cacheKey) {
      if (_compileCache.size >= _COMPILE_CACHE_MAX) {
        const oldest = _compileCache.keys().next().value;
        if (oldest !== undefined) _compileCache.delete(oldest);
      }
      _compileCache.set(cacheKey, compiledResult);
    }
    return compiledResult;
  }

  // ==================== 本地存储绑定 + 高优先级拦截器 + 合集导入 ====================
  let _bindings = [];

  function loadBindings() {
    try {
      const ls = P && P.localStorage;
      if (!ls) return [];
      const raw = ls.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(b => b && b.id && b.keyword).map(b => ({
        id: String(b.id),
        keyword: String(b.keyword).trim(),
        enabled: b.enabled !== false,
        recipe: sanitizeRecipe(b.recipe),
      }));
    } catch (e) { return []; }
  }

  function saveBindings() {
    try { if (P && P.localStorage) P.localStorage.setItem(STORAGE_KEY, JSON.stringify(_bindings)); } catch (e) {}
  }

  function getBoardFx() {
    return (P && P.ChordBoardFx) || (typeof window !== 'undefined' && window.ChordBoardFx) || null;
  }

  function syncBindingsToBoardFx() {
    const bfx = getBoardFx();
    if (!bfx || typeof bfx.registerBoardVfxRecipe !== 'function') return false;
    _bindings.forEach(b => {
      const compiled = compileRecipeToDrawFn(b.recipe);
      bfx.registerBoardVfxRecipe('custom_njfx_' + b.id, compiled.fn, compiled.juice);
    });
    if (typeof bfx.registerBoardRecipeResolver === 'function') {
      bfx.registerBoardRecipeResolver(RESOLVER_ID, (ctx) => {
        if (!ctx || !_bindings.length) return null;
        const skillName = String(ctx.skillName || '').trim();
        const tagStr = Array.isArray(ctx.skillTags) ? ctx.skillTags.join(' ') : String(ctx.skillTags || '');
        const hay = `${skillName} ${ctx.cutin || ''} ${ctx.op || ''} ${tagStr}`.trim();
        if (!hay) return null;
        for (let i = 0; i < _bindings.length; i++) {
          const b = _bindings[i];
          if (b.enabled && b.keyword && skillName && skillName === b.keyword) return 'custom_njfx_' + b.id;
        }
        for (let i = 0; i < _bindings.length; i++) {
          const b = _bindings[i];
          if (b.enabled && b.keyword && hay.indexOf(b.keyword) >= 0) return 'custom_njfx_' + b.id;
        }
        return null;
      }, 950);
    }
    return true;
  }

  function bindRecipeToSkill(keyword, rawRecipe, existingId, opts) {
    const kw = String(keyword || '').trim().slice(0, 32);
    if (!kw) return { ok: false, error: '请输入要绑定的技能名或关键词' };
    const recipe = sanitizeRecipe(rawRecipe);
    const id = existingId || ('fx_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6));
    const idx = _bindings.findIndex(b => b.id === id || b.keyword === kw);
    const entry = { id, keyword: kw, enabled: true, recipe };
    if (idx >= 0) _bindings[idx] = entry;
    else _bindings.unshift(entry);
    if (!(opts && opts.skipSync)) {
      saveBindings();
      syncBindingsToBoardFx();
    }
    return { ok: true, binding: entry, recipeId: 'custom_njfx_' + entry.id };
  }

  function importPackBindings(items, conflictMode) {
    const mode = (conflictMode === 'skip' || conflictMode === 'rename') ? conflictMode : 'overwrite';
    let imported = 0, skipped = 0, renamed = 0;
    const list = Array.isArray(items) ? items : [];
    list.forEach(it => {
      if (!it || it.checked === false || !it.keyword || !it.recipe) return;
      let kw = String(it.keyword).trim().slice(0, 32);
      const exists = _bindings.some(b => b.keyword === kw);
      if (exists) {
        if (mode === 'skip') { skipped++; return; }
        if (mode === 'rename') {
          let n = 2;
          let cand = '';
          while (true) {
            const suffix = `(${n})`;
            const base = kw.slice(0, Math.max(1, 32 - suffix.length));
            cand = base + suffix;
            if (!_bindings.some(b => b.keyword === cand)) break;
            n++;
          }
          kw = cand;
          renamed++;
        }
      }
      bindRecipeToSkill(kw, it.recipe, undefined, { skipSync: true });
      imported++;
    });
    if (imported > 0) {
      saveBindings();
      syncBindingsToBoardFx();
    }
    return { ok: true, imported, skipped, renamed, total: _bindings.length };
  }

  function removeBinding(id) {
    const idx = _bindings.findIndex(b => b.id === id);
    if (idx < 0) return false;
    _bindings.splice(idx, 1);
    saveBindings();
    const bfx = getBoardFx();
    if (bfx && typeof bfx.unregisterBoardVfxRecipe === 'function') {
      try { bfx.unregisterBoardVfxRecipe('custom_njfx_' + id); } catch (e) {}
    }
    syncBindingsToBoardFx();
    return true;
  }

  function toggleBindingEnabled(id) {
    const b = _bindings.find(x => x.id === id);
    if (!b) return false;
    b.enabled = b.enabled === false;
    saveBindings();
    syncBindingsToBoardFx();
    return b.enabled;
  }

  function readCurrentCharacterSkills() {
    const heroList = [];
    const ensembleList = [];
    const allyList = [];
    const byName = new Map();

    const extractSlotAndName = (rawName, rawSlot) => {
      const s = String(rawName || '').split('|')[0].trim();
      let slot = String(rawSlot || '').trim();
      const m = s.match(/^(引子|间奏|变奏|终曲|合奏技|合奏|奥义)[·:：]\s*(.+)$/);
      if (m) {
        if (!slot) slot = m[1];
        return { name: m[2].trim(), slot };
      }
      return { name: s, slot };
    };

    const pushSkill = (rawName, meta) => {
      const m = meta || {};
      const parsed = extractSlotAndName(rawName, m.slot);
      const clean = parsed.name;
      if (!clean || clean.length > 26 || /空槽|待填|未习得|暂无/.test(clean)) return;
      const slot = parsed.slot || (m.isEnsemble ? '合奏技' : '');
      const isEns = !!(m.isEnsemble || /合奏|重奏/.test(slot));
      const group = isEns ? 'ensemble' : (m.isHero ? 'hero' : 'ally');
      const owner = String(m.owner || (m.isHero ? '主角' : '队友')).trim();
      const phase = String(m.phase || '').trim();
      const desc = String(m.desc || '').trim();

      if (byName.has(clean)) {
        const prev = byName.get(clean);
        if (!prev.phase && phase) prev.phase = phase;
        if (!prev.slot && slot) prev.slot = slot;
        if (!prev.desc && desc) prev.desc = desc;
        return;
      }
      const item = { name: clean, owner, phase, slot, desc, group };
      byName.set(clean, item);
      if (group === 'hero') heroList.push(item);
      else if (group === 'ensemble') ensembleList.push(item);
      else allyList.push(item);
    };

    const ingestSkillString = (str, baseMeta, explicitGroupName) => {
      const s = String(str || '').trim();
      if (!s) return;
      const mGrp = s.match(/^([\s\S]*?)(?:[|｜]\s*)?(?:子技能组|技能组|招式组|子招式|子技能|多形态招式)(?:\s*[（(][^）)]*[）)])?\s*[|｜:：]\s*([\s\S]+)$/);
      if (mGrp) {
        const hdrName = explicitGroupName || (mGrp[1] || '').split(/[|｜]/)[0].trim();
        const body = (mGrp[2] || '').replace(/^(?:每回合)?限\s*\d+\s*次?\s*[|｜]\s*/, '').trim();
        const subParts = body.split(/\s*(?:\/\/|；；)\s*/).map(x => x.trim()).filter(Boolean);
        subParts.forEach(sp => {
          const spParts = sp.split(/[|｜]/);
          const subNm = (spParts[0] || '').trim();
          const subDesc = spParts.slice(1).join(' | ').trim();
          const phMatch = subDesc.match(/(?:^|\|\s*)(?:相位\s*[:：]?\s*)?(炽|霜|岚|岩|霆|潮|灵|蚀|无相)(?=\s*(?:\||$))/);
          pushSkill(subNm, Object.assign({}, baseMeta, {
            phase: phMatch ? phMatch[1] : baseMeta.phase,
            slot: hdrName ? `${hdrName}·子招` : (baseMeta.slot || '子招式'),
            desc: subDesc,
          }));
        });
        return;
      }
      const parts = s.split(/[|｜]/);
      pushSkill(explicitGroupName || parts[0], Object.assign({}, baseMeta, { desc: explicitGroupName ? s : parts.slice(1).join(' | ').trim() }));
    };

    const ingestMoveCollection = (moves, baseMeta) => {
      if (!moves) return;
      if (Array.isArray(moves)) {
        moves.forEach(mv => {
          if (typeof mv === 'string') {
            ingestSkillString(mv, baseMeta, '');
          } else if (mv && typeof mv === 'object') {
            const nm = mv.名称 || mv.name || mv.招式名 || mv.title || '';
            const ph = mv.相性 || mv.phase || baseMeta.phase || '';
            const sl = mv.槽位 || mv.slot || mv.类型 || mv.type || '';
            const ds = mv.机制 || mv.描述 || mv.效果 || mv.contract || mv.desc || mv.raw || '';
            const isEns = !!(mv.isEnsemble || mv.isDuet || /合奏|重奏/.test(String(sl)));
            if (mv.isSkillGroup && Array.isArray(mv.subSkills) && mv.subSkills.length) {
              ingestMoveCollection(mv.subSkills, Object.assign({}, baseMeta, {
                phase: ph || baseMeta.phase,
                slot: nm ? `${nm}·子招` : (sl || '子招式'),
              }));
              return;
            }
            pushSkill(nm, Object.assign({}, baseMeta, { phase: ph, slot: sl, desc: ds, isEnsemble: isEns }));
          }
        });
      } else if (typeof moves === 'object') {
        Object.keys(moves).forEach(mk => {
          const val = moves[mk];
          if (typeof val === 'string') {
            ingestSkillString(val, baseMeta, mk);
          } else if (val && typeof val === 'object') {
            const nm = val.名称 || val.name || mk;
            const ph = val.相性 || val.phase || baseMeta.phase || '';
            const sl = val.槽位 || val.slot || val.类型 || (mk !== nm ? mk : '');
            const ds = val.机制 || val.描述 || val.效果 || val.contract || val.desc || val.raw || '';
            const isEns = !!(val.isEnsemble || val.isDuet || /合奏|重奏/.test(String(sl)));
            if (val.isSkillGroup && Array.isArray(val.subSkills) && val.subSkills.length) {
              ingestMoveCollection(val.subSkills, Object.assign({}, baseMeta, {
                phase: ph || baseMeta.phase,
                slot: nm ? `${nm}·子招` : (sl || '子招式'),
              }));
              return;
            }
            pushSkill(nm, Object.assign({}, baseMeta, { phase: ph, slot: sl, desc: ds, isEnsemble: isEns }));
          } else {
            pushSkill(mk, baseMeta);
          }
        });
      }
    };

    const ingestEnsemble = (ens, baseMeta) => {
      if (!ens) return;
      if (typeof ens === 'string') {
        const parts = ens.split('|');
        pushSkill(parts[0], Object.assign({}, baseMeta, { slot: '合奏技', isEnsemble: true, desc: parts.slice(1).join(' | ').trim() }));
      } else if (Array.isArray(ens)) {
        ens.forEach(item => ingestEnsemble(item, baseMeta));
      } else if (typeof ens === 'object') {
        const nm = ens.名称 || ens.name || ens.招式名 || '';
        const ph = ens.相性 || ens.phase || baseMeta.phase || '';
        const ds = ens.机制 || ens.描述 || ens.效果 || ens.contract || ens.desc || '';
        if (nm) pushSkill(nm, Object.assign({}, baseMeta, { phase: ph, slot: '合奏技', isEnsemble: true, desc: ds }));
      }
    };

    // 1. 通过可注入 unitsProvider（或事件快照）读取参战单位，切断对战斗核心引擎的反向耦合
    try {
      const provided = typeof _unitsProvider === 'function' ? _unitsProvider() : null;
      const snap = (P && Array.isArray(P.__njBattleUnitsSnapshot)) ? P.__njBattleUnitsSnapshot : null;
      const units = Array.isArray(provided) ? provided : (snap || []);
      const allies = units.filter(u => u && u.side === 'ally');
      const isHeroUnit = (u) => !!(u.isHero || u.id === 'hero' || u.role === 'hero' || u.isMain || u.slotKey === '主角');
      const heroUnits = allies.filter(isHeroUnit);
      const otherAllies = allies.filter(u => !isHeroUnit(u));
      heroUnits.forEach(u => {
        const base = { owner: String(u.name || '主角'), phase: String(u.phase || ''), isHero: true };
        ingestMoveCollection(u.skills, base);
        ingestEnsemble(u.ensembleSkill || u.duetSkill || u.合奏技, base);
      });
      otherAllies.forEach(u => {
        const base = { owner: String(u.name || '队友'), phase: String(u.phase || ''), isHero: false };
        ingestMoveCollection(u.skills, base);
        ingestEnsemble(u.ensembleSkill || u.duetSkill || u.合奏技, base);
      });
    } catch (e) {}

    // 2. 合并 sd.主角 与 sd.队伍（主角与合奏技置顶且不截断）
    try {
      let sd = null;
      const th = P && P.TavernHelper;
      if (th && typeof th.getVariables === 'function') {
        const vars = th.getVariables({ type: 'chat' }) || th.getVariables();
        sd = (vars && vars.stat_data) ? vars.stat_data : vars;
      }
      if (!sd && P && P.ChordHost && typeof P.ChordHost.readStatData === 'function') {
        sd = P.ChordHost.readStatData();
      }
      if (sd && typeof sd === 'object') {
        const heroObj = sd.主角 && typeof sd.主角 === 'object' ? sd.主角 : null;
        const team = sd.队伍 && typeof sd.队伍 === 'object' ? sd.队伍 : null;
        const teamHero = team && team.主角 && typeof team.主角 === 'object' ? team.主角 : null;
        const heroName = String((heroObj && (heroObj.姓名 || heroObj.名称)) || (teamHero && (teamHero.姓名 || teamHero.名称)) || '主角');
        const heroPhase = String((heroObj && heroObj.相性) || (teamHero && teamHero.相性) || '');

        if (heroObj) {
          const base = { owner: heroName, phase: heroPhase, isHero: true };
          ingestMoveCollection(heroObj.招式 || heroObj.技能 || heroObj.乐章, base);
          ingestEnsemble(heroObj.合奏技, base);
        }
        if (teamHero) {
          const base = { owner: heroName, phase: String(teamHero.相性 || heroPhase), isHero: true };
          ingestMoveCollection(teamHero.招式 || teamHero.技能 || teamHero.乐章, base);
          ingestEnsemble(teamHero.合奏技, base);
        }
        if (team) {
          Object.keys(team).forEach(k => {
            if (k === '主角') return;
            const u = team[k];
            if (!u || typeof u !== 'object') return;
            const base = { owner: String(u.姓名 || u.名称 || k), phase: String(u.相性 || ''), isHero: false };
            ingestMoveCollection(u.招式 || u.技能 || u.乐章, base);
            ingestEnsemble(u.合奏技, base);
          });
        }
      }
    } catch (e) {}

    return heroList.concat(ensembleList, allyList.slice(0, 24));
  }

  // ==================== 实时画布预览（真打击靶场：木桩+扣血条+跳字+hits震屏顿帧音效） ====================
  const _hostRaf = (P && typeof P.requestAnimationFrame === 'function') ? P.requestAnimationFrame.bind(P) : (typeof requestAnimationFrame === 'function' ? requestAnimationFrame : null);
  const _hostCaf = (P && typeof P.cancelAnimationFrame === 'function') ? P.cancelAnimationFrame.bind(P) : (typeof cancelAnimationFrame === 'function' ? cancelAnimationFrame : null);
  let _previewRaf = 0;
  let _previewSlow = false;
  let _previewLoop = false;
  let _previewAudio = true;
  let _previewLight = false;
  let _previewPaused = false;
  let _previewT = 0;

  function estimateSandboxNumbers(recipe) {
    const r = recipe || {};
    const layersCnt = Array.isArray(r.layers) ? r.layers.filter(l => l && !l.muted).length : 1;
    const hitsCnt = Math.max(1, Array.isArray(r.hits) ? r.hits.length : 1);
    const shakePwr = clamp(Number(r.shakePower) || 0, 0, 20);
    const styleBonus = (r.styleFilter && r.styleFilter !== 'none') ? 1.12 : 1;
    const camBonus = (r.camCue && r.camCue !== 'none') ? 1.08 : 1;
    const totalDmg = Math.round((460 + layersCnt * 135 + hitsCnt * 95 + shakePwr * 28) * styleBonus * camBonus);
    const perHitDmg = Math.max(120, Math.round(totalDmg / (hitsCnt + 0.65)));
    const finalHitDmg = Math.max(perHitDmg, totalDmg - perHitDmg * (hitsCnt - 1));
    const poiseBreak = clamp(Math.round(1 + hitsCnt * 0.45 + shakePwr / 7), 1, 5);
    const gaugeGain = clamp(Math.round(10 + layersCnt * 3 + hitsCnt * 4), 10, 45);
    return { totalDmg, perHitDmg, finalHitDmg, poiseBreak, gaugeGain };
  }

  function drawArenaBackdrop(mctx, w, h, recipe, t, shakeX, shakeY, hitCount, lastHitAge) {
    mctx.save();
    mctx.clearRect(0, 0, w, h);
    mctx.fillStyle = _previewLight ? '#eef2f7' : '#090e1c';
    mctx.fillRect(0, 0, w, h);
    mctx.translate(shakeX, shakeY);
    // 地面参考网格线
    mctx.strokeStyle = _previewLight ? 'rgba(15,23,42,0.16)' : 'rgba(148,163,184,0.12)';
    mctx.lineWidth = 1;
    mctx.beginPath(); mctx.moveTo(14, h * 0.78); mctx.lineTo(w - 14, h * 0.78); mctx.stroke();
    const cX = w * (1 / 6), tX = w * (5 / 6), cy = h * 0.58;
    // 施法者位
    mctx.strokeStyle = 'rgba(96,165,250,0.45)';
    mctx.strokeRect(cX - 20, cy - 20, 40, 40);
    mctx.fillStyle = 'rgba(96,165,250,0.22)';
    mctx.beginPath(); mctx.arc(cX, cy - 5, 8, 0, Math.PI * 2); mctx.fill();
    mctx.fillRect(cX - 7, cy + 4, 14, 12);
    mctx.fillStyle = '#93c5fd';
    mctx.font = '10px sans-serif';
    mctx.textAlign = 'center';
    mctx.fillText('施法位', cX, cy + 31);
    // 目标靶桩位（受击微退 + 红闪）
    const recoil = (lastHitAge >= 0 && lastHitAge < 0.14) ? (1 - lastHitAge / 0.14) * 7 : 0;
    const hitFlash = lastHitAge >= 0 && lastHitAge < 0.10;
    mctx.strokeStyle = hitFlash ? '#f87171' : 'rgba(248,113,113,0.42)';
    mctx.strokeRect(tX - 20 + recoil, cy - 20, 40, 40);
    mctx.fillStyle = hitFlash ? 'rgba(248,113,113,0.65)' : 'rgba(148,163,184,0.24)';
    mctx.beginPath(); mctx.arc(tX + recoil, cy, 13, 0, Math.PI * 2); mctx.fill();
    mctx.strokeStyle = hitFlash ? '#ffffff' : 'rgba(248,113,113,0.75)';
    mctx.beginPath(); mctx.arc(tX + recoil, cy, 7, 0, Math.PI * 2); mctx.stroke();
    if (lastHitAge >= 0 && lastHitAge < 0.20) {
      const rf = lastHitAge / 0.20;
      mctx.strokeStyle = hexToRgba('#fde047', (1 - rf) * 0.85);
      mctx.lineWidth = Math.max(1, (1 - rf) * 3.2);
      mctx.beginPath(); mctx.arc(tX + recoil, cy, 14 + rf * 24, 0, Math.PI * 2); mctx.stroke();
      mctx.lineWidth = 1;
    }
    // 敌方实时血条
    const totalHits = Math.max(1, (recipe.hits && recipe.hits.length) || 1);
    const dmgFrac = clamp(hitCount / totalHits * 0.72, 0, 0.85);
    const hpW = 64, hpX = tX - hpW / 2, hpY = cy - 34;
    mctx.fillStyle = 'rgba(15,23,42,0.85)';
    mctx.fillRect(hpX, hpY, hpW, 7);
    mctx.fillStyle = hitFlash ? '#fde047' : '#ef4444';
    mctx.fillRect(hpX + 1, hpY + 1, Math.max(4, Math.round((hpW - 2) * (1 - dmgFrac))), 5);
    mctx.strokeStyle = 'rgba(248,113,113,0.5)';
    mctx.strokeRect(hpX, hpY, hpW, 7);
    // 3秒试放沙盒：木桩靶子预估伤害 / 破势 / 回槽跳字（零 shadowBlur / 零逐帧渐变）
    const sbEst = estimateSandboxNumbers(recipe);
    mctx.font = '10px sans-serif';
    mctx.textAlign = 'center';
    mctx.fillStyle = _previewLight ? 'rgba(15,23,42,0.72)' : 'rgba(203,213,225,0.78)';
    mctx.fillText(`木桩 · 伤${sbEst.totalDmg} 破势${sbEst.poiseBreak} 回槽+${sbEst.gaugeGain}%`, tX, cy + 31);
    const hitsArr = recipe.hits || [0.42];
    for (let hi = 0; hi < hitsArr.length; hi++) {
      const age = t - hitsArr[hi];
      if (age >= 0 && age < 0.42) {
        const frac = age / 0.42;
        const alpha = clamp(1 - frac * 0.92, 0.08, 1);
        const isFinal = hi === hitsArr.length - 1;
        const dmgVal = isFinal ? sbEst.finalHitDmg : sbEst.perHitDmg;
        const txtLabel = (isFinal ? 'CRIT -' : '伤 -') + dmgVal;
        const tx = tX + (hi - 1) * 12;
        const ty = hpY - 5 - frac * 22;
        mctx.font = isFinal ? 'bold 13px sans-serif' : 'bold 11px sans-serif';
        mctx.lineJoin = 'round';
        mctx.lineWidth = 3;
        mctx.strokeStyle = hexToRgba('#0f172a', alpha * 0.85);
        mctx.strokeText(txtLabel, tx, ty);
        mctx.fillStyle = hexToRgba(isFinal ? '#fde047' : '#ffffff', alpha);
        mctx.fillText(txtLabel, tx, ty);
        if (isFinal) {
          const subY = cy - 6 - frac * 14;
          const subX = Math.min(w - 52, tX + 34);
          mctx.font = 'bold 10px sans-serif';
          mctx.strokeText(`破势 -${sbEst.poiseBreak}`, subX, subY);
          mctx.fillStyle = hexToRgba('#fb923c', alpha);
          mctx.fillText(`破势 -${sbEst.poiseBreak}`, subX, subY);
          mctx.strokeText(`回槽 +${sbEst.gaugeGain}%`, subX, subY + 13);
          mctx.fillStyle = hexToRgba('#38bdf8', alpha);
          mctx.fillText(`回槽 +${sbEst.gaugeGain}%`, subX, subY + 13);
        }
        mctx.lineWidth = 1;
      }
    }
    mctx.restore();
  }

  function prepareMiniCanvas(mini, forceResize) {
    const mctx = mini && typeof mini.getContext === 'function' ? mini.getContext('2d') : null;
    if (!mctx) return null;
    const layoutMode = typeof getEffectiveLayoutMode === 'function' ? getEffectiveLayoutMode() : 'compact';
    const cached = mini.__fxcMetrics;
    if (!forceResize && cached && cached.mode === layoutMode && mini.width === cached.pw && mini.height === cached.ph && cached.pw > 0 && cached.ph > 0) {
      if (typeof mctx.setTransform === 'function') mctx.setTransform(cached.dpr, 0, 0, cached.dpr, 0, 0);
      return { mctx, w: cached.w, h: cached.h };
    }
    let w = 460, h = 140;
    if ((layoutMode === 'wide' || layoutMode === 'full') && mini.clientWidth >= 480) {
      const cw = mini.clientWidth;
      const ch = mini.clientHeight || Math.round(cw * 0.52);
      w = clamp(Math.round(cw), 460, 760);
      h = clamp(Math.round(ch), 160, 340);
    }
    const rawDpr = Math.max(1, Number(P && P.devicePixelRatio) || 1);
    const isNarrow = Boolean(P && Number(P.innerWidth) > 0 && Number(P.innerWidth) <= 420);
    const bfxRef = getBoardFx();
    const bfxCap = (bfxRef && typeof bfxRef.getDprCap === 'function') ? Number(bfxRef.getDprCap()) : 0;
    const dprCap = (Number.isFinite(bfxCap) && bfxCap > 0) ? Math.min(1.5, bfxCap) : (isNarrow ? 1.25 : 1.5);
    const dpr = Math.min(dprCap, rawDpr);
    const pw = Math.round(w * dpr), ph = Math.round(h * dpr);
    if (mini.width !== pw) mini.width = pw;
    if (mini.height !== ph) mini.height = ph;
    mini.__fxcMetrics = { w, h, dpr, pw, ph, mode: layoutMode };
    if (typeof mctx.setTransform === 'function') mctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { mctx, w, h };
  }

  function renderMiniFrame(compiled, t) {
    const mini = doc && doc.getElementById('njb-fxc-preview-cv');
    const prep = prepareMiniCanvas(mini, false);
    if (!prep) return;
    const { mctx, w, h } = prep;
    const bfx = getBoardFx();
    const r = compiled.recipe;
    const ct = clamp(t, 0, 1);
    let hitCount = 0, lastHitAge = -1;
    const hitsRef = r.hits || [];
    for (let hi = 0; hi < hitsRef.length; hi++) { if (ct >= hitsRef[hi]) { hitCount++; lastHitAge = ct - hitsRef[hi]; } }
    const mockApi = {
      w, h, isLight: _previewLight, isCompact: w <= 420,
      getCellRect(c) {
        const frac = clamp((Number(c) || 1) / 6, 0.14, 0.86);
        return { cx: w * frac, cy: h * 0.58, w: 56, h: 56 };
      },
      getPathCells(a, b) {
        const out = [];
        const s = Math.min(a, b), e = Math.max(a, b);
        for (let i = s; i <= e; i++) out.push(i);
        return out;
      },
      playSfx: (id) => {
        if (_previewAudio && !_previewPaused && bfx && typeof bfx.playSfx === 'function') {
          try { bfx.playSfx(id, { pitch: r.sfxPitch || 1, volume: r.sfxVol || 1, force: true }); } catch (e) {}
        }
      },
      drawGlowStamp: (c, x, y, r, col, a) => localDrawGlow(c, x, y, r, col, a),
      drawRibbonTrail: localDrawRibbonTrail,
    };
    drawArenaBackdrop(mctx, w, h, r, ct, 0, 0, hitCount, lastHitAge);
    compiled.fn(mctx, mockApi, ct, { fromCell: 1, toCell: 5, _njfxHitIdx: 99 });
    const scrub = doc.getElementById('njb-fxc-scrub');
    if (scrub) scrub.value = String(Math.round(ct * 100));
  }

  function ensurePreviewAudioUnlocked() {
    const bfx = getBoardFx();
    if (bfx && typeof bfx.unlockAudio === 'function') {
      try { bfx.unlockAudio(); } catch (e) {}
    }
  }

  function previewRecipe(rawRecipe, opts) {
    const o = opts || {};
    const compiled = compileRecipeToDrawFn(rawRecipe);
    const bfx = getBoardFx();
    if (_previewAudio) ensurePreviewAudioUnlocked();
    const ov = o.boardHost || (doc && (doc.getElementById('nj-battle-overlay') || doc.getElementById('njb-overlay') || doc.querySelector('.njb-overlay')));
    const ovVisible = !!(ov && ov.isConnected && !ov.hidden
      && (!ov.classList || !ov.classList.contains('nj-hidden'))
      && (typeof ov.getAttribute !== 'function' || ov.getAttribute('data-fx-dormant') !== '1'));
    const modalOpen = !!(doc && doc.getElementById && doc.getElementById('njb-fx-composer-modal'));
    const allowBoardStage = !o.miniOnly && (!!o.forceBoard || !!o.boardHost || !modalOpen);
    let playedOnBoard = false;
    if (allowBoardStage && ovVisible && bfx && typeof bfx.registerBoardVfxRecipe === 'function' && typeof bfx.playRecipe === 'function') {
      bfx.registerBoardVfxRecipe('custom_njfx_preview', compiled.fn, compiled.juice);
      try { bfx.playRecipe(ov, 'custom_njfx_preview', { fromCell: 1, toCell: 5, duration: compiled.recipe.dur }); playedOnBoard = true; } catch (e) {}
    }
    if (_previewRaf && _hostCaf) { _hostCaf(_previewRaf); _previewRaf = 0; }
    _previewPaused = !!o.paused;
    if (o.atT != null) {
      _previewT = clamp(Number(o.atT), 0, 1);
      renderMiniFrame(compiled, _previewT);
      return compiled.recipe;
    }
    let startTs = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
    const effDur = compiled.recipe.dur * (_previewSlow ? 2 : 1);
    const r = compiled.recipe;
    const sfxOpts = { pitch: r.sfxPitch || 1, volume: r.sfxVol || 1, force: true };
    if (_previewAudio && !playedOnBoard && compiled.juice.startSfx && bfx && typeof bfx.playSfx === 'function') {
      playStyledSfx(bfx.playSfx, compiled.juice.startSfx, r, 0);
    }
    const playOpts = { fromCell: 1, toCell: 5, _njfxHitIdx: 0, _njfxLayerSfxFired: 0 };
    let firedHits = 0;
    let freezeUntil = 0;
    let freezeAcc = 0;
    let lastFlashAlpha = 0;
    const initMini = o.previewCanvas || (doc && doc.getElementById('njb-fxc-preview-cv'));
    if (initMini) prepareMiniCanvas(initMini, true);
    let cachedMini = initMini || null;
    let cachedScrub = doc && doc.getElementById ? doc.getElementById('njb-fxc-scrub') : null;
    let lastScrubVal = -1;
    const pathCellsBuf = [];
    const cellRectPool = Array.from({ length: 9 }, () => ({ cx: 0, cy: 0, w: 56, h: 56 }));
    const mockApi = {
      w: 460, h: 140, isLight: _previewLight, isCompact: false,
      getCellRect(c) {
        const idx = clamp(Math.round(Number(c) || 0), 0, 8);
        const frac = clamp((Number(c) || 1) / 6, 0.14, 0.86);
        const slot = cellRectPool[idx];
        slot.cx = mockApi.w * frac;
        slot.cy = mockApi.h * 0.58;
        return slot;
      },
      getPathCells(a, b) {
        pathCellsBuf.length = 0;
        const s = Math.min(a, b), e = Math.max(a, b);
        for (let i = s; i <= e; i++) pathCellsBuf.push(i);
        return pathCellsBuf;
      },
      playSfx: (sid, sOpt) => {
        if (_previewAudio && !playedOnBoard && sid && bfx && typeof bfx.playSfx === 'function') {
          try { bfx.playSfx(sid, sOpt ? Object.assign({ force: true }, sOpt) : sfxOpts); } catch (e) {}
        }
      },
      drawGlowStamp: (c, x, y, rad, col, a) => localDrawGlow(c, x, y, rad, col, a),
      drawRibbonTrail: localDrawRibbonTrail,
    };
    const step = () => {
      if (!cachedMini || cachedMini.isConnected === false) {
        cachedMini = o.previewCanvas || (doc && doc.getElementById('njb-fxc-preview-cv'));
      }
      const mini = cachedMini;
      if (_previewPaused || !mini || mini.isConnected === false || (doc && doc.hidden)) {
        _previewRaf = 0;
        return;
      }
      const now = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
      if (freezeUntil > now) {
        if (_hostRaf) _previewRaf = _hostRaf(step);
        return;
      }
      const t = clamp((now - startTs - freezeAcc) / effDur, 0, 1);
      _previewT = t;
      let hitCount = 0, lastHitAge = -1;
      for (let hi = 0; hi < r.hits.length; hi++) {
        if (t >= r.hits[hi]) {
          hitCount++;
          lastHitAge = t - r.hits[hi];
          if (hi >= firedHits) {
            firedHits = hi + 1;
            const isFinal = hi === r.hits.length - 1;
            if (_previewAudio && !playedOnBoard && r.hitSfx && bfx && typeof bfx.playSfx === 'function') {
              playStyledSfx(bfx.playSfx, r.hitSfx, r, 0);
            }
            if (isFinal && r.hitstopMs > 0) {
              const hs = Math.min(120, r.hitstopMs);
              freezeUntil = now + hs;
              freezeAcc += hs;
              lastFlashAlpha = r.flashAlpha || 0.18;
            } else {
              lastFlashAlpha = (r.flashAlpha || 0.16) * 0.55;
            }
          }
        }
      }
      const prep = prepareMiniCanvas(mini, false);
      if (prep) {
        const { mctx, w, h } = prep;
        {
          const shakeMag = (lastHitAge >= 0 && lastHitAge < 0.15 && r.shakePower > 0) ? (1 - lastHitAge / 0.15) * Math.min(8, r.shakePower * 0.65) : 0;
          const sx = shakeMag ? Math.sin(now * 0.18) * shakeMag : 0;
          const sy = shakeMag ? Math.cos(now * 0.23) * shakeMag * 0.6 : 0;
          mockApi.w = w;
          mockApi.h = h;
          mockApi.isLight = _previewLight;
          mockApi.isCompact = w <= 420;
          drawArenaBackdrop(mctx, w, h, r, t, sx, sy, hitCount, lastHitAge);
          mctx.save();
          mctx.translate(sx, sy);
          compiled.fn(mctx, mockApi, t, playOpts);
          mctx.restore();
          if (lastFlashAlpha > 0.01) {
            mctx.fillStyle = hexToRgba('#ffffff', lastFlashAlpha);
            mctx.fillRect(0, 0, w, h);
            lastFlashAlpha *= 0.72;
          }
          const scrubPct = Math.round(t * 100);
          if (scrubPct !== lastScrubVal) {
            lastScrubVal = scrubPct;
            if (!cachedScrub || cachedScrub.isConnected === false) {
              cachedScrub = doc && doc.getElementById ? doc.getElementById('njb-fxc-scrub') : null;
            }
            if (cachedScrub) cachedScrub.value = String(scrubPct);
          }
        }
      }
      if (t < 1 && _hostRaf) {
        _previewRaf = _hostRaf(step);
      } else if (_previewLoop && !o.noLoop && _hostRaf) {
        startTs = now;
        firedHits = 0;
        freezeUntil = 0;
        freezeAcc = 0;
        lastFlashAlpha = 0;
        playOpts._njfxHitIdx = 0;
        playOpts._njfxLayerSfxFired = 0;
        for (const k in playOpts) { if (k.indexOf('_decalFired_') === 0) delete playOpts[k]; }
        if (_previewAudio && !playedOnBoard && compiled.juice.startSfx && bfx && typeof bfx.playSfx === 'function') {
          playStyledSfx(bfx.playSfx, compiled.juice.startSfx, r, 0);
        }
        _previewRaf = _hostRaf(step);
      } else {
        _previewRaf = 0;
        if (typeof o.onComplete === 'function') {
          try { o.onComplete(); } catch (e) {}
        }
      }
    };
    step();
    return compiled.recipe;
  }

  // ==================== 无损双模工作台 UI（极速出片 / 进阶时间轴 + 全局换皮 + 10步撤销） ====================
  let _mode = 'quick';
  let _draft = sanitizeRecipe(STARTER_PRESETS[0]);
  let _basePresetSnapshot = sanitizeRecipe(STARTER_PRESETS[0]);
  let _undoStack = [];
  let _storyboard = { s1: 'charge_sigil', s2: 'sword_wave', s3: 'sphere_detonation', s4: 'ring' };
  let _abCompareOriginal = false;
  let _tapRecording = false;
  let _tapBeats = [];

  function unifyBindingsStyle(sourceRecipe) {
    const src = sanitizeRecipe(sourceRecipe || _draft);
    let count = 0;
    for (let i = 0; i < _bindings.length; i++) {
      const b = _bindings[i];
      if (!b || b.enabled === false || !b.recipe) continue;
      const patch = {
        primary: src.primary,
        secondary: src.secondary,
        styleFilter: src.styleFilter || 'none',
        sfxPitch: src.sfxPitch || 1,
        sfxVol: src.sfxVol || 1,
        sfxEcho: src.sfxEcho || 0,
        sfxWeight: src.sfxWeight || 0,
        camCue: src.camCue || 'none',
        hitReact: src.hitReact || 'normal',
      };
      b.recipe = sanitizeRecipe(Object.assign({}, b.recipe, patch));
      count++;
    }
    if (count > 0) {
      saveBindings(_bindings);
      syncBindingsToBoardFx();
    }
    return count;
  }

  function finishTapTempoRecording() {
    if (!_tapRecording) return false;
    _tapRecording = false;
    const raw = _tapBeats.slice();
    _tapBeats = [];
    if (raw.length) {
      pushUndoSnapshot();
      const nextHits = sanitizeHits(raw);
      _draft = sanitizeRecipe(Object.assign({}, _draft, { hits: nextHits, hitAt: nextHits[nextHits.length - 1] }));
      _toastText = `🥁 已按手感打拍录入 ${nextHits.length} 段节拍：[${nextHits.join(', ')}]`;
    } else {
      _toastText = '🥁 未记录到拍点，保持原打击节拍';
    }
    if (doc && doc.getElementById('njb-fx-composer-modal')) {
      renderComposerModal();
      previewRecipe(_draft, { miniOnly: true });
    }
    return true;
  }

  function buildStoryboardRecipe() {
    const layers = [];
    const pickLayer = (kind, t0, t1, fallbackAnchor, col, scale) => {
      if (!kind || !VALID_KINDS.has(kind)) return;
      const defAnc = defaultAnchorForKind(kind);
      const anchor = (fallbackAnchor === 'caster' && defAnc === 'target') ? 'caster' : (fallbackAnchor || defAnc);
      layers.push(sanitizeLayer({ kind, t0, t1, anchor, color: col, ease: 'outExpo', scale, count: 18, angle: 0 }));
    };
    pickLayer(_storyboard.s1, 0.0, 0.36, 'caster', 'secondary', 1.10);
    pickLayer(_storyboard.s2, 0.16, 0.60, null, 'primary', 1.25);
    pickLayer(_storyboard.s3, 0.40, 0.86, 'target', 'primary', 1.35);
    pickLayer(_storyboard.s4, 0.62, 1.0, 'target', 'secondary', 1.20);
    if (!layers.length) {
      layers.push(sanitizeLayer({ kind: 'slash', t0: 0.15, t1: 0.8, anchor: 'target', color: 'primary', scale: 1.2, count: 16, angle: -25 }));
    }
    const base = sanitizeRecipe(Object.assign({}, _draft, {
      name: _draftKeyword || _draft.name || '四段分镜特效',
      bannerText: _draftKeyword || _draft.bannerText || '',
      layers,
    }));
    return autoAlignHits(base);
  }
  const MAX_UNDO = 10;
  let _draftKeyword = '';
  let _selLayerIdx = 0;
  let _quickState = { shape: 'sword_wave', pal: 'star', rhythm: '2hit', extras: [] };
  let _presetCat = '全部';
  let _presetMixMode = false;
  let _atomCat = '全部';
  let _atomSearch = '';

  function loadUserTemplates() {
    try {
      const ls = P && P.localStorage;
      if (!ls) return [];
      const raw = ls.getItem(USER_TPL_STORAGE_KEY);
      if (!raw) return [];
      const arr = JSON.parse(raw);
      return Array.isArray(arr) ? arr.filter(x => x && x.name && Array.isArray(x.layers)).map(x => sanitizeRecipe(x)) : [];
    } catch (e) { return []; }
  }
  function persistUserTemplates() {
    try {
      const ls = P && P.localStorage;
      if (ls) ls.setItem(USER_TPL_STORAGE_KEY, JSON.stringify(_userTemplates));
    } catch (e) {}
  }
  let _userTemplates = loadUserTemplates();

  function saveUserTemplate(rawRecipe) {
    const r = sanitizeRecipe(rawRecipe || _draft);
    const idx = _userTemplates.findIndex(x => x.name === r.name);
    if (idx >= 0) _userTemplates[idx] = r;
    else _userTemplates.unshift(r);
    if (_userTemplates.length > 48) _userTemplates.length = 48;
    persistUserTemplates();
    return r;
  }
  function deleteUserTemplate(name) {
    const before = _userTemplates.length;
    _userTemplates = _userTemplates.filter(x => x.name !== name);
    if (_userTemplates.length !== before) { persistUserTemplates(); return true; }
    return false;
  }

  function loadUserSfxPacks() {
    try {
      const ls = P && P.localStorage;
      if (!ls) return [];
      const raw = ls.getItem(USER_SFX_PACK_KEY);
      if (!raw) return [];
      const arr = JSON.parse(raw);
      return Array.isArray(arr) ? arr.filter(x => x && x.id && x.label) : [];
    } catch (e) { return []; }
  }
  let _userSfxPacks = loadUserSfxPacks();
  function persistUserSfxPacks() {
    try {
      const ls = P && P.localStorage;
      if (ls) ls.setItem(USER_SFX_PACK_KEY, JSON.stringify(_userSfxPacks));
    } catch (e) {}
  }
  function saveUserSfxPack(label, rawRecipe) {
    const r = sanitizeRecipe(rawRecipe || _draft);
    const lbl = String(label || (`⭐ ${r.name}`)).trim().slice(0, 22);
    const id = 'usr_' + lbl;
    const entry = { id, label: lbl, s1: r.startSfx, s2: r.hitSfx, pitch: r.sfxPitch || 1, vol: r.sfxVol || 1 };
    const idx = _userSfxPacks.findIndex(x => x.id === id);
    if (idx >= 0) _userSfxPacks[idx] = entry;
    else _userSfxPacks.unshift(entry);
    if (_userSfxPacks.length > 32) _userSfxPacks.length = 32;
    persistUserSfxPacks();
    return entry;
  }
  function deleteUserSfxPack(id) {
    const before = _userSfxPacks.length;
    _userSfxPacks = _userSfxPacks.filter(x => x.id !== id);
    if (_userSfxPacks.length !== before) { persistUserSfxPacks(); return true; }
    return false;
  }

  function loadLayerClipboard() {
    try {
      const ls = P && P.localStorage;
      if (!ls) return [];
      const raw = ls.getItem(CLIP_STORAGE_KEY);
      if (!raw) return [];
      const arr = JSON.parse(raw);
      return Array.isArray(arr) ? arr.map(sanitizeLayer) : [];
    } catch (e) { return []; }
  }
  let _layerClipboard = loadLayerClipboard();
  function copyLayersToClipboard(layers) {
    const arr = (Array.isArray(layers) ? layers : [layers]).filter(Boolean).map(sanitizeLayer);
    if (!arr.length) return 0;
    _layerClipboard = arr;
    try {
      const ls = P && P.localStorage;
      if (ls) ls.setItem(CLIP_STORAGE_KEY, JSON.stringify(_layerClipboard));
    } catch (e) {}
    return arr.length;
  }
  function pasteLayersFromClipboard() {
    if (!_layerClipboard.length) return 0;
    const space = MAX_LAYERS - _draft.layers.length;
    if (space <= 0) return 0;
    pushUndoSnapshot();
    const toAdd = _layerClipboard.slice(0, space).map(l => sanitizeLayer(Object.assign({}, l)));
    _draft.layers.push.apply(_draft.layers, toAdd);
    _selLayerIdx = _draft.layers.length - 1;
    return toAdd.length;
  }
  function mixPresetIntoDraft(rawPreset) {
    const pr = sanitizeRecipe(rawPreset);
    const space = MAX_LAYERS - _draft.layers.length;
    if (space <= 0) return 0;
    pushUndoSnapshot();
    const toAdd = pr.layers.slice(0, space).map(l => sanitizeLayer(Object.assign({}, l)));
    _draft.layers.push.apply(_draft.layers, toAdd);
    _selLayerIdx = _draft.layers.length - 1;
    return toAdd.length;
  }
  function shiftAllLayersTime(delta) {
    const d = Number(delta) || 0;
    if (!d || !_draft.layers.length) return false;
    pushUndoSnapshot();
    _draft.layers = _draft.layers.map(l => {
      const span = Math.max(0.08, l.t1 - l.t0);
      const nt0 = clamp(+(l.t0 + d).toFixed(2), 0, +(1 - span).toFixed(2));
      const nt1 = clamp(+(nt0 + span).toFixed(2), 0.08, 1);
      return sanitizeLayer(Object.assign({}, l, { t0: nt0, t1: nt1 }));
    });
    return true;
  }

  const ATOM_CAT_MAP = {
    slash: '斩击枪刃', cross_slash: '斩击枪刃', sword_wave: '斩击枪刃', afterimage: '斩击枪刃',
    blade_rain: '斩击枪刃', holy_pillar: '斩击枪刃', ink_slash: '斩击枪刃', phantom_echo: '斩击枪刃',
    holy_lance: '斩击枪刃', crosshair_lock: '斩击枪刃', muzzle_tracers: '斩击枪刃',
    beam: '射线雷爆', dual_beam: '射线雷爆', bolt: '射线雷爆', chain_arc: '射线雷爆',
    thunder_storm: '射线雷爆', ring: '射线雷爆', burst: '射线雷爆', pillar: '射线雷爆',
    meteor: '射线雷爆', laser_grid: '射线雷爆', star_fall: '射线雷爆', decal: '射线雷爆',
    circle: '法阵领域', charge_sigil: '法阵领域', blood_moon: '法阵领域', hex_barrier: '法阵领域',
    rune_array: '法阵领域', bagua_palm: '法阵领域', blood_lotus: '法阵领域', gear_clock: '法阵领域',
    danmaku: '弹幕自然', petal_storm: '弹幕自然', sakura_vortex: '弹幕自然', vortex: '弹幕自然',
    sound_ring: '弹幕自然', note_pulse: '弹幕自然',
    rift: '时空异象', timestop: '时空异象', void_pull: '时空异象', banner: '时空异象',
    fate_thread: '时空异象', glitch_matrix: '时空异象', mirror_shatter: '时空异象',
  };
  function getAtomCatId(kindId) {
    const ext = EXTRA_ATOM_MAP[kindId];
    if (ext && ext.cat) return String(ext.cat);
    return ATOM_CAT_MAP[kindId] || '法阵领域';
  }
  function getAtomCatMeta(kindId) {
    const cid = getAtomCatId(kindId);
    return ATOM_CAT_META.find(x => x.id === cid) || ATOM_CAT_META[0];
  }

  function hexToRgbTuple(hex) {
    const h = String(hex || '').replace('#', '').trim();
    if (h.length !== 6) return [96, 165, 250];
    return [parseInt(h.slice(0, 2), 16) || 0, parseInt(h.slice(2, 4), 16) || 0, parseInt(h.slice(4, 6), 16) || 0];
  }

  function syncQuickStateFromRecipe(recipe) {
    const r = sanitizeRecipe(recipe || _draft);
    const kinds = (r.layers || []).map(l => l && l.kind).filter(Boolean);
    const shapeOrder = [
      'dual_beam', 'blade_rain', 'void_pull', 'petal_storm', 'sound_ring',
      'blood_moon', 'vortex', 'laser_grid', 'holy_pillar', 'chain_arc',
      'meteor', 'rift', 'danmaku', 'beam', 'afterimage', 'sword_wave',
    ];
    let hitShape = _quickState.shape || 'sword_wave';
    for (let i = 0; i < shapeOrder.length; i++) {
      if (kinds.includes(shapeOrder[i])) { hitShape = shapeOrder[i]; break; }
    }

    const p1 = String(r.primary || '').toLowerCase();
    const p2 = String(r.secondary || '').toLowerCase();
    let hitPal = PHASE_SKIN_CHIPS.find(p => p.c1.toLowerCase() === p1 && p.c2.toLowerCase() === p2)
      || PHASE_SKIN_CHIPS.find(p => p.c1.toLowerCase() === p1);
    if (!hitPal && PHASE_SKIN_CHIPS.length) {
      const [r1, g1, b1] = hexToRgbTuple(p1);
      let bestDist = Infinity;
      PHASE_SKIN_CHIPS.forEach(p => {
        const [r2, g2, b2] = hexToRgbTuple(p.c1);
        const d = (r1 - r2) * (r1 - r2) + (g1 - g2) * (g1 - g2) + (b1 - b2) * (b1 - b2);
        if (d < bestDist) { bestDist = d; hitPal = p; }
      });
    }

    const hitLen = Array.isArray(r.hits) ? r.hits.length : 2;
    const hitRhy = hitLen <= 1 ? '1hit' : (hitLen === 2 ? '2hit' : (hitLen === 3 ? '3hit' : '4hit'));
    const extras = ['banner', 'timestop', 'charge_sigil', 'decal'].filter(k => kinds.includes(k));
    _quickState = {
      shape: hitShape,
      pal: hitPal ? hitPal.id : 'star',
      rhythm: hitRhy,
      extras,
    };
    return _quickState;
  }
  syncQuickStateFromRecipe(_draft);
  let _pendingPack = null;
  let _toastText = '';
  const FXC_GUIDE_DISMISSED_KEY = 'njb_fxc_guide_dismissed_v1';
  const FXC_EXPERT_MODE_KEY = 'njb_fxc_expert_mode_v1';
  let _guideOpen = (() => {
    try { return !(typeof localStorage !== 'undefined' && localStorage.getItem(FXC_GUIDE_DISMISSED_KEY) === '1'); }
    catch (_) { return true; }
  })();
  let _expertMode = (() => {
    try { return !!(typeof localStorage !== 'undefined' && localStorage.getItem(FXC_EXPERT_MODE_KEY) === '1'); }
    catch (_) { return false; }
  })();
  const _extraGuideTips = [];

  function registerGuideTip(def) {
    if (!def || typeof def !== 'object') return false;
    const id = String(def.id || '').trim();
    const title = String(def.title || '').trim();
    const text = String(def.text || '').trim();
    if (!id || (!title && !text)) return false;
    const entry = { id, title, text };
    const idx = _extraGuideTips.findIndex(x => x && x.id === id);
    if (idx >= 0) _extraGuideTips[idx] = entry;
    else _extraGuideTips.push(entry);
    return true;
  }

  function unregisterGuideTip(id) {
    const k = String(id || '').trim();
    if (!k) return false;
    const idx = _extraGuideTips.findIndex(x => x && x.id === k);
    if (idx < 0) return false;
    _extraGuideTips.splice(idx, 1);
    return true;
  }

  function pushUndoSnapshot() {
    _abCompareOriginal = false;
    _tapRecording = false;
    _tapBeats = [];
    const snap = sanitizeRecipe(_draft);
    const sig = JSON.stringify(snap);
    if (_undoStack.length && JSON.stringify(_undoStack[_undoStack.length - 1]) === sig) return;
    _undoStack.push(snap);
    if (_undoStack.length > MAX_UNDO) _undoStack.shift();
  }

  function undoDraft() {
    if (!_undoStack.length) return false;
    _abCompareOriginal = false;
    _tapRecording = false;
    _tapBeats = [];
    _draft = sanitizeRecipe(_undoStack.pop());
    _selLayerIdx = clamp(_selLayerIdx, 0, Math.max(0, _draft.layers.length - 1));
    return true;
  }

  function resetDraftToBase() {
    pushUndoSnapshot();
    _draft = sanitizeRecipe(_basePresetSnapshot || STARTER_PRESETS[0]);
    _selLayerIdx = 0;
    return _draft;
  }

  function duplicateLayer(idx) {
    const i = clamp(Number(idx) || 0, 0, _draft.layers.length - 1);
    if (!_draft.layers[i] || _draft.layers.length >= MAX_LAYERS) return false;
    pushUndoSnapshot();
    const cloned = sanitizeLayer(Object.assign({}, _draft.layers[i], {
      t0: clamp(_draft.layers[i].t0 + 0.05, 0, 0.90),
      t1: clamp(_draft.layers[i].t1 + 0.05, 0.08, 1),
    }));
    _draft.layers.splice(i + 1, 0, cloned);
    _selLayerIdx = i + 1;
    return true;
  }

  function applyGlobalSkin(opts) {
    const o = opts || {};
    pushUndoSnapshot();
    const patch = {};
    if (o.primary) patch.primary = sanitizeHex(o.primary, _draft.primary);
    if (o.secondary) patch.secondary = sanitizeHex(o.secondary, _draft.secondary);
    if (o.sfxPackId) {
      const pk = _userSfxPacks.find(x => x.id === o.sfxPackId) || SFX_PACKS.find(x => x.id === o.sfxPackId);
      if (pk) {
        patch.startSfx = pk.s1;
        patch.hitSfx = pk.s2;
        if (pk.pitch != null) patch.sfxPitch = pk.pitch;
        if (pk.vol != null) patch.sfxVol = pk.vol;
      }
    }
    if (o.tempoScale != null && Number.isFinite(Number(o.tempoScale))) {
      const mul = clamp(Number(o.tempoScale), 0.75, 1.35);
      const baseDur = Number(_basePresetSnapshot && _basePresetSnapshot.dur) || _draft.dur || 900;
      patch.dur = Math.round(clamp(baseDur / mul, MIN_DUR, MAX_DUR));
    }
    _draft = sanitizeRecipe(Object.assign({}, _draft, patch));
    return _draft;
  }

  const FXC_STYLE_VER = 'fxc_v2_20261218';
  function ensureComposerStyle() {
    if (!doc || !doc.head) return;
    let st = doc.getElementById('njb-fx-composer-style');
    const isNew = !st;
    if (!isNew && st.getAttribute('data-fxc-ver') === FXC_STYLE_VER && st.textContent) return;
    if (!st) {
      st = doc.createElement('style');
      st.id = 'njb-fx-composer-style';
    }
    st.setAttribute('data-fxc-ver', FXC_STYLE_VER);
    st.textContent = [
      '#njb-fx-composer-modal{position:fixed !important;top:0;left:0;right:0;bottom:0;width:100%;height:100vh;height:100dvh;max-height:100dvh;z-index:2147483646 !important;background:rgba(4,8,18,0.92) !important;isolation:isolate;transform:translate3d(0,0,0);backface-visibility:hidden;contain:layout style paint;display:flex;align-items:flex-start;justify-content:center;padding:max(10px,env(safe-area-inset-top)) 8px max(10px,env(safe-area-inset-bottom)) 8px;box-sizing:border-box;overflow:hidden;overscroll-behavior:contain;font-family:system-ui,-apple-system,sans-serif;}',
      '#njb-fx-composer-modal .fxc-box{display:flex;flex-direction:column;width:min(560px,96vw);max-height:100%;margin:auto 0;overflow:hidden;background:#0f172a !important;isolation:isolate;transform:translate3d(0,0,0);backface-visibility:hidden;color:#e2e8f0;border:1px solid rgba(148,163,184,0.35);border-radius:14px;box-shadow:0 20px 48px rgba(0,0,0,0.65);box-sizing:border-box;}',
      '#njb-fx-composer-modal .fxc-box.is-dragged{position:absolute;margin:0;max-height:calc(100% - 16px);}',
      '#njb-fx-composer-modal .fxc-hd{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px 12px 8px;background:#0f172a;border-bottom:1px solid rgba(148,163,184,0.22);flex-shrink:0;cursor:grab;touch-action:none;user-select:none;-webkit-user-select:none;}',
      '#njb-fx-composer-modal .fxc-box.is-dragging .fxc-hd{cursor:grabbing;}',
      '#njb-fx-composer-modal .fxc-grip{display:inline-block;margin-right:4px;opacity:0.65;font-size:13px;letter-spacing:-1px;}',
      '#njb-fx-composer-modal .fxc-body{flex:1 1 auto;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:10px 12px;}',
      '#njb-fx-composer-modal .fxc-ft{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 12px;background:#0b1224;border-top:1px solid rgba(148,163,184,0.22);flex-shrink:0;}',
      '#njb-fx-composer-modal .fxc-title{font-size:14.5px;font-weight:700;color:#dbeafe;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}',
      '#njb-fx-composer-modal .fxc-tabs{display:flex;gap:5px;margin-bottom:8px;}',
      '#njb-fx-composer-modal .fxc-tab{flex:1;padding:6px 8px;border-radius:8px;border:1px solid rgba(148,163,184,0.3);background:#1e293b;color:#cbd5e1;font-size:12px;font-weight:600;cursor:pointer;}',
      '#njb-fx-composer-modal .fxc-tab.on{background:linear-gradient(135deg,#2563eb,#7c3aed);color:#fff;border-color:transparent;}',
      '#njb-fx-composer-modal .fxc-x{background:rgba(127,29,29,0.65);border:1px solid rgba(248,113,113,0.55);border-radius:7px;color:#fecaca;font-size:12px;font-weight:700;cursor:pointer;padding:4px 10px;white-space:nowrap;}',
      '#njb-fx-composer-modal .fxc-row{display:flex;flex-wrap:wrap;gap:5px;margin-bottom:7px;align-items:center;}',
      '#njb-fx-composer-modal .fxc-lbl{font-size:11px;color:#94a3b8;}',
      '#njb-fx-composer-modal .fxc-inp,#njb-fx-composer-modal .fxc-sel{background:#1e293b;color:#f8fafc;border:1px solid rgba(148,163,184,0.32);border-radius:7px;padding:4px 7px;font-size:12px;outline:none;}',
      '#njb-fx-composer-modal .fxc-btn{background:#1e293b;color:#e2e8f0;border:1px solid rgba(148,163,184,0.35);border-radius:7px;padding:4px 8px;font-size:11.5px;cursor:pointer;}',
      '#njb-fx-composer-modal .fxc-chip{border-radius:999px;padding:4px 9px;font-size:11px;border:1px solid rgba(148,163,184,0.3);background:#1e293b;color:#cbd5e1;cursor:pointer;}',
      '#njb-fx-composer-modal .fxc-chip.on{background:#2563eb;color:#fff;border-color:#60a5fa;}',
      '#njb-fx-composer-modal .fxc-btn-pri{background:linear-gradient(135deg,#2563eb,#7c3aed);color:#fff;border-color:transparent;font-weight:600;}',
      '#njb-fx-composer-modal .fxc-btn-ok{background:#0f766e;color:#fff;border-color:transparent;font-weight:600;}',
      '#njb-fx-composer-modal .fxc-btn-del{background:rgba(127,29,29,0.55);color:#fecaca;border-color:rgba(248,113,113,0.45);}',
      '#njb-fx-composer-modal .fxc-sec{border-top:1px solid rgba(148,163,184,0.18);padding-top:8px;margin-top:8px;}',
      '#njb-fx-composer-modal .fxc-cv{width:100%;aspect-ratio:460/140;height:auto;border-radius:8px;border:1px solid rgba(148,163,184,0.25);background:#090e1c;display:block;margin-bottom:6px;}',
      '#njb-fx-composer-modal .fxc-scroll-chip{display:flex;flex-wrap:wrap;gap:5px;max-height:92px;overflow-y:auto;padding-right:2px;margin-bottom:7px;align-items:center;}',
      '#njb-fx-composer-modal .fxc-tl-row{display:flex;align-items:center;gap:6px;padding:4px 6px;border-radius:7px;background:rgba(30,41,59,0.55);border:1px solid transparent;margin-bottom:4px;cursor:pointer;}',
      '#njb-fx-composer-modal .fxc-tl-row.sel{border-color:#60a5fa;background:rgba(37,99,235,0.18);}',
      '#njb-fx-composer-modal .fxc-tl-name{width:72px;font-size:11px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}',
      '#njb-fx-composer-modal .fxc-tl-barwrap{position:relative;flex:1;height:14px;background:rgba(15,23,42,0.85);border-radius:4px;overflow:hidden;}',
      '#njb-fx-composer-modal .fxc-tl-bar{position:absolute;top:2px;bottom:2px;border-radius:3px;opacity:0.88;}',
      '#njb-fx-composer-modal .fxc-tl-hit{position:absolute;top:0;bottom:0;width:2px;background:#f43f5e;}',
      '#njb-fx-composer-modal .fxc-drawer{background:rgba(15,23,42,0.92);border:1px solid rgba(96,165,250,0.45);border-radius:9px;padding:8px;margin-top:6px;}',
      '#njb-fx-composer-modal .fxc-toast{font-size:11.5px;color:#93c5fd;background:rgba(30,58,138,0.4);border-radius:7px;padding:5px 8px;margin-top:6px;}',
      '#njb-fx-composer-modal .fxc-hd-acts{display:flex;align-items:center;gap:6px;}',
      '#njb-fx-composer-modal .fxc-guide{background:rgba(30,41,59,0.78);border:1px solid rgba(96,165,250,0.35);border-radius:10px;padding:9px 10px;margin-bottom:8px;}',
      '#njb-fx-composer-modal .fxc-guide-hd{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:7px;font-size:12px;font-weight:700;color:#bfdbfe;}',
      '#njb-fx-composer-modal .fxc-guide-steps{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin-bottom:7px;}',
      '#njb-fx-composer-modal .fxc-guide-step{background:rgba(15,23,42,0.72);border:1px solid rgba(148,163,184,0.22);border-radius:8px;padding:6px 7px;}',
      '#njb-fx-composer-modal .fxc-guide-step-t{font-size:11.5px;font-weight:700;color:#e2e8f0;margin-bottom:2px;}',
      '#njb-fx-composer-modal .fxc-guide-step-s{font-size:10.8px;line-height:1.45;color:#94a3b8;}',
      '#njb-fx-composer-modal .fxc-guide-tips{display:flex;flex-direction:column;gap:4px;margin-bottom:7px;}',
      '#njb-fx-composer-modal .fxc-guide-tip{font-size:11px;line-height:1.45;color:#cbd5e1;background:rgba(15,23,42,0.55);border-radius:6px;padding:4px 7px;}',
      '#njb-fx-composer-modal .fxc-guide-acts{display:flex;flex-wrap:wrap;gap:6px;align-items:center;justify-content:space-between;}',
      '@media (max-width:480px){#njb-fx-composer-modal .fxc-guide-steps{grid-template-columns:1fr;}}',
      '#njb-fx-composer-modal .fxc-workspace{display:block;}',
      '#njb-fx-composer-modal[data-fxc-layout="wide"] .fxc-box{width:min(1180px,95vw);height:min(88dvh,840px);}',
      '#njb-fx-composer-modal[data-fxc-layout="full"]{padding:0 !important;}',
      '#njb-fx-composer-modal[data-fxc-layout="full"] .fxc-box{width:100%;height:100%;max-height:100%;margin:0;border-radius:0;border:none;box-shadow:none;}',
      '#njb-fx-composer-modal[data-fxc-layout="full"] .fxc-hd{cursor:default;}',
      '@media (min-width:860px){',
      '  #njb-fx-composer-modal[data-fxc-layout="wide"] .fxc-body,#njb-fx-composer-modal[data-fxc-layout="full"] .fxc-body{overflow:hidden;display:flex;flex-direction:column;padding:10px 14px;}',
      '  #njb-fx-composer-modal[data-fxc-layout="wide"] .fxc-workspace,#njb-fx-composer-modal[data-fxc-layout="full"] .fxc-workspace{display:grid;grid-template-columns:minmax(420px,46%) minmax(0,1fr);gap:14px;flex:1 1 0%;min-height:0;overflow:hidden;}',
      '  #njb-fx-composer-modal[data-fxc-layout="wide"] .fxc-col-stage,#njb-fx-composer-modal[data-fxc-layout="full"] .fxc-col-stage,#njb-fx-composer-modal[data-fxc-layout="wide"] .fxc-col-controls,#njb-fx-composer-modal[data-fxc-layout="full"] .fxc-col-controls{overflow-y:auto;min-height:0;padding-right:4px;-webkit-overflow-scrolling:touch;}',
      '  #njb-fx-composer-modal[data-fxc-layout="wide"] .fxc-col-stage,#njb-fx-composer-modal[data-fxc-layout="full"] .fxc-col-stage{border-right:1px solid rgba(148,163,184,0.18);padding-right:12px;}',
      '  #njb-fx-composer-modal[data-fxc-layout="wide"] .fxc-cv,#njb-fx-composer-modal[data-fxc-layout="full"] .fxc-cv{aspect-ratio:16/9;}',
      '  #njb-fx-composer-modal[data-fxc-layout="wide"] .fxc-scroll-chip,#njb-fx-composer-modal[data-fxc-layout="full"] .fxc-scroll-chip{max-height:132px;}',
      '  #njb-fx-composer-modal[data-fxc-layout="wide"] .fxc-tl-barwrap,#njb-fx-composer-modal[data-fxc-layout="full"] .fxc-tl-barwrap{height:18px;}',
      '}',
    ].join('\n');
    if (isNew) doc.head.appendChild(st);
  }

  const FXC_POS_KEY = 'nj_fxc_modal_pos_v1';
  const FXC_LAYOUT_KEY = 'nj_fxc_layout_mode_v1';
  let _layoutMode = '';
  let _fxcOwnedFs = false;
  let _modalDragPos = null;
  let _vvSyncCleanup = null;
  let _dragSyncCleanup = null;

  function getEffectiveLayoutMode() {
    if (_layoutMode === 'compact' || _layoutMode === 'wide' || _layoutMode === 'full') return _layoutMode;
    try {
      const store = (P && P.localStorage) || (typeof localStorage !== 'undefined' ? localStorage : null);
      const saved = store ? String(store.getItem(FXC_LAYOUT_KEY) || '') : '';
      if (saved === 'compact' || saved === 'wide' || saved === 'full') {
        _layoutMode = saved;
        return _layoutMode;
      }
    } catch (e) {}
    const vw = (P && P.innerWidth) || (typeof window !== 'undefined' ? window.innerWidth : 0) || 0;
    _layoutMode = vw >= 960 ? 'wide' : 'compact';
    return _layoutMode;
  }

  function setLayoutMode(nextMode) {
    const m = (nextMode === 'full' || nextMode === 'wide' || nextMode === 'compact') ? nextMode : 'compact';
    _layoutMode = m;
    try {
      const store = (P && P.localStorage) || (typeof localStorage !== 'undefined' ? localStorage : null);
      if (store) store.setItem(FXC_LAYOUT_KEY, m);
    } catch (e) {}
    const root = doc && doc.getElementById('njb-fx-composer-modal');
    if (root) {
      root.setAttribute('data-fxc-layout', m);
      const mini = doc && doc.getElementById('njb-fxc-preview-cv');
      if (mini) mini.__fxcMetrics = null;
      try {
        const fsTarget = (doc && doc.documentElement) || root;
        if (m === 'full' && fsTarget && typeof fsTarget.requestFullscreen === 'function' && !doc.fullscreenElement) {
          _fxcOwnedFs = true;
          const pr = fsTarget.requestFullscreen();
          if (pr && typeof pr.catch === 'function') pr.catch(() => { _fxcOwnedFs = false; });
        } else if (m !== 'full' && _fxcOwnedFs && doc.fullscreenElement && typeof doc.exitFullscreen === 'function') {
          _fxcOwnedFs = false;
          const pr = doc.exitFullscreen();
          if (pr && typeof pr.catch === 'function') pr.catch(() => {});
        }
      } catch (e) {}
    }
    return m;
  }

  function loadComposerPos() {
    if (_modalDragPos) return _modalDragPos;
    try {
      const store = (P && P.localStorage) || (typeof localStorage !== 'undefined' ? localStorage : null);
      if (!store) return null;
      const raw = store.getItem(FXC_POS_KEY);
      if (!raw) return null;
      const obj = JSON.parse(raw);
      if (obj && Number.isFinite(obj.left) && Number.isFinite(obj.top)) {
        _modalDragPos = { left: Math.round(obj.left), top: Math.round(obj.top) };
        return _modalDragPos;
      }
    } catch (e) {}
    return null;
  }

  function saveComposerPos(pos) {
    _modalDragPos = pos ? { left: Math.round(pos.left), top: Math.round(pos.top) } : null;
    try {
      const store = (P && P.localStorage) || (typeof localStorage !== 'undefined' ? localStorage : null);
      if (!store) return;
      if (_modalDragPos) store.setItem(FXC_POS_KEY, JSON.stringify(_modalDragPos));
      else store.removeItem(FXC_POS_KEY);
    } catch (e) {}
  }

  function clampComposerBoxPos(root, box, left, top) {
    const rw = (root && root.clientWidth) || (P && P.innerWidth) || 390;
    const rh = (root && root.clientHeight) || (P && P.innerHeight) || 740;
    const bw = (box && box.offsetWidth) || Math.min(560, Math.round(rw * 0.96));
    const bh = (box && box.offsetHeight) || Math.min(520, rh - 20);
    const minL = 6;
    const maxL = Math.max(minL, rw - Math.min(bw, rw - 12) - 6);
    const minT = 8;
    const maxT = Math.max(minT, rh - Math.min(bh, 96) - 8);
    return {
      left: Math.max(minL, Math.min(maxL, Math.round(left))),
      top: Math.max(minT, Math.min(maxT, Math.round(top))),
    };
  }

  function applyComposerBoxPos(root) {
    if (!root) return;
    const box = root.querySelector('.fxc-box');
    if (!box) return;
    const lm = getEffectiveLayoutMode();
    if (lm === 'full') {
      if (box.classList.contains('is-dragged')) box.classList.remove('is-dragged');
      if (box.style.left) box.style.left = '';
      if (box.style.top) box.style.top = '';
      return;
    }
    const pos = loadComposerPos();
    if (!pos) {
      if (box.classList.contains('is-dragged')) box.classList.remove('is-dragged');
      if (box.style.left) box.style.left = '';
      if (box.style.top) box.style.top = '';
      return;
    }
    const clamped = clampComposerBoxPos(root, box, pos.left, pos.top);
    box.classList.add('is-dragged');
    box.style.left = clamped.left + 'px';
    box.style.top = clamped.top + 'px';
  }

  function bindComposerDrag(root) {
    if (!root || root.__njbFxcDragBound) return;
    root.__njbFxcDragBound = true;
    const dragHost = (P && typeof P.addEventListener === 'function') ? P : window;
    let tracking = false;
    let moved = false;
    let pointerId = null;
    let startX = 0;
    let startY = 0;
    let originL = 0;
    let originT = 0;
    let activeBox = null;

    const onDown = (e) => {
      if (!e || (e.button !== undefined && e.button !== 0)) return;
      const t = e.target;
      if (!t || !t.closest) return;
      const hd = t.closest('.fxc-hd');
      if (!hd || !root.contains(hd)) return;
      if (t.closest('button, input, select, textarea, a, [data-fxc-act]')) return;
      const box = root.querySelector('.fxc-box');
      if (!box) return;
      const rootRect = root.getBoundingClientRect();
      const boxRect = box.getBoundingClientRect();
      tracking = true;
      moved = false;
      pointerId = e.pointerId;
      startX = e.clientX;
      startY = e.clientY;
      originL = boxRect.left - rootRect.left;
      originT = boxRect.top - rootRect.top;
      activeBox = box;
    };

    const onMove = (e) => {
      if (!tracking || !activeBox) return;
      if (pointerId !== null && e.pointerId !== undefined && e.pointerId !== pointerId) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (!moved && Math.hypot(dx, dy) < 4) return;
      if (!moved) {
        moved = true;
        activeBox.classList.add('is-dragged', 'is-dragging');
      }
      if (e.cancelable) { try { e.preventDefault(); } catch (err) {} }
      const clamped = clampComposerBoxPos(root, activeBox, originL + dx, originT + dy);
      activeBox.style.left = clamped.left + 'px';
      activeBox.style.top = clamped.top + 'px';
    };

    const onUp = (e) => {
      if (!tracking) return;
      if (pointerId !== null && e && e.pointerId !== undefined && e.pointerId !== pointerId) return;
      if (moved && activeBox) {
        activeBox.classList.remove('is-dragging');
        const curL = parseFloat(activeBox.style.left);
        const curT = parseFloat(activeBox.style.top);
        if (Number.isFinite(curL) && Number.isFinite(curT)) {
          saveComposerPos(clampComposerBoxPos(root, activeBox, curL, curT));
        }
      }
      tracking = false;
      moved = false;
      pointerId = null;
      activeBox = null;
    };

    const onDblClick = (e) => {
      const t = e && e.target;
      if (!t || !t.closest) return;
      const hd = t.closest('.fxc-hd');
      if (!hd || !root.contains(hd)) return;
      if (t.closest('button, input, select, textarea, a, [data-fxc-act]')) return;
      saveComposerPos(null);
      applyComposerBoxPos(root);
    };

    root.addEventListener('pointerdown', onDown);
    root.addEventListener('dblclick', onDblClick);
    if (dragHost && typeof dragHost.addEventListener === 'function') {
      dragHost.addEventListener('pointermove', onMove, { passive: false });
      dragHost.addEventListener('pointerup', onUp);
      dragHost.addEventListener('pointercancel', onUp);
    }
    _dragSyncCleanup = () => {
      try { root.removeEventListener('pointerdown', onDown); } catch (err) {}
      try { root.removeEventListener('dblclick', onDblClick); } catch (err) {}
      if (dragHost && typeof dragHost.removeEventListener === 'function') {
        try { dragHost.removeEventListener('pointermove', onMove); } catch (err) {}
        try { dragHost.removeEventListener('pointerup', onUp); } catch (err) {}
        try { dragHost.removeEventListener('pointercancel', onUp); } catch (err) {}
      }
    };
  }

  function syncModalViewport(root) {
    if (!root) return;
    try {
      const vv = (P && P.visualViewport) || (typeof window !== 'undefined' && window.visualViewport);
      let sig = 'default';
      if (vv && vv.height > 120) {
        const top = Math.max(0, Math.round(vv.offsetTop || 0));
        const left = Math.max(0, Math.round(vv.offsetLeft || 0));
        const h = Math.round(vv.height);
        const w = Math.round(vv.width);
        sig = `${top}:${left}:${w}:${h}`;
        if (root.__fxcVpSig !== sig) {
          root.__fxcVpSig = sig;
          root.style.top = top + 'px';
          root.style.left = left + 'px';
          root.style.height = h + 'px';
          root.style.maxHeight = h + 'px';
          root.style.width = w + 'px';
        }
      } else if (root.__fxcVpSig !== sig) {
        root.__fxcVpSig = sig;
        root.style.top = '0px';
        root.style.left = '0px';
        root.style.height = '';
        root.style.maxHeight = '';
        root.style.width = '';
      }
      applyComposerBoxPos(root);
    } catch (e) {}
  }

  function closeComposerModal() {
    _tapRecording = false;
    _tapBeats = [];
    _abCompareOriginal = false;
    if (_previewRaf && _hostCaf) { _hostCaf(_previewRaf); _previewRaf = 0; }
    if (typeof _vvSyncCleanup === 'function') {
      try { _vvSyncCleanup(); } catch (e) {}
      _vvSyncCleanup = null;
    }
    if (typeof _dragSyncCleanup === 'function') {
      try { _dragSyncCleanup(); } catch (e) {}
      _dragSyncCleanup = null;
    }
    try {
      const el = doc && doc.getElementById('njb-fx-composer-modal');
      if (_fxcOwnedFs && doc && doc.fullscreenElement && typeof doc.exitFullscreen === 'function') {
        _fxcOwnedFs = false;
        const pr = doc.exitFullscreen();
        if (pr && typeof pr.catch === 'function') pr.catch(() => {});
      }
      if (el && el.parentNode) el.parentNode.removeChild(el);
      try {
        if (P) P.__njBattleModalOpen = false;
        const CEv = (P && typeof P.CustomEvent === 'function') ? P.CustomEvent : (typeof CustomEvent === 'function' ? CustomEvent : null);
        if (CEv && P && typeof P.dispatchEvent === 'function') P.dispatchEvent(new CEv('nj:battle-modal-changed', { detail: { open: false, reason: 'fx-composer-close' } }));
        if (P && P.ChordHost && P.ChordHost.events && typeof P.ChordHost.events.emit === 'function') P.ChordHost.events.emit('battle:modal-changed', { open: false, reason: 'fx-composer-close' });
      } catch (e2) {}
    } catch (e) {}
  }

  function renderComposerModal() {
    mergeExternalExtensions();
    const mountRoot = doc && (doc.body || doc.documentElement);
    if (!mountRoot) return null;
    ensureComposerStyle();
    let root = doc.getElementById('njb-fx-composer-modal');
    let prevScrollTop = 0;
    let prevStageScrollTop = 0;
    let prevCtrlScrollTop = 0;
    const prevScrollMap = {};
    if (!root) {
      root = doc.createElement('div');
      root.id = 'njb-fx-composer-modal';
      mountRoot.appendChild(root);
      try {
        if (P) P.__njBattleModalOpen = true;
        const CEv = (P && typeof P.CustomEvent === 'function') ? P.CustomEvent : (typeof CustomEvent === 'function' ? CustomEvent : null);
        if (CEv && P && typeof P.dispatchEvent === 'function') P.dispatchEvent(new CEv('nj:battle-modal-changed', { detail: { open: true, reason: 'fx-composer-open' } }));
        if (P && P.ChordHost && P.ChordHost.events && typeof P.ChordHost.events.emit === 'function') P.ChordHost.events.emit('battle:modal-changed', { open: true, reason: 'fx-composer-open' });
      } catch (e2) {}
      bindComposerDrag(root);
      syncModalViewport(root);
      let _resizeRedrawTimer = 0;
      let _lastVvW = (P && P.innerWidth) || 0;
      let _lastVvH = (P && P.innerHeight) || 0;
      const onVv = () => {
        const curRoot = doc && doc.getElementById('njb-fx-composer-modal');
        syncModalViewport(curRoot);
        const vvNow = (P && P.visualViewport) || (typeof window !== 'undefined' && window.visualViewport);
        const nw = Math.round((vvNow && vvNow.width) || (P && P.innerWidth) || 0);
        const nh = Math.round((vvNow && vvNow.height) || (P && P.innerHeight) || 0);
        if (Math.abs(nw - _lastVvW) <= 6 && Math.abs(nh - _lastVvH) <= 6) return;
        _lastVvW = nw;
        _lastVvH = nh;
        if (_resizeRedrawTimer) { try { clearTimeout(_resizeRedrawTimer); } catch (e) {} }
        _resizeRedrawTimer = setTimeout(() => {
          _resizeRedrawTimer = 0;
          if (doc && doc.getElementById('njb-fx-composer-modal')) {
            const mini = doc.getElementById('njb-fxc-preview-cv');
            if (mini) mini.__fxcMetrics = null;
            try { previewRecipe(_abCompareOriginal ? _basePresetSnapshot : _draft, { miniOnly: true }); } catch (e) {}
          }
        }, 120);
      };
      const onKey = (ev) => {
        if (!ev) return;
        if (ev.key === 'Escape') {
          if (typeof ev.stopPropagation === 'function') ev.stopPropagation();
          if (getEffectiveLayoutMode() === 'full') {
            setLayoutMode('wide');
            renderComposerModal();
            previewRecipe(_abCompareOriginal ? _basePresetSnapshot : _draft, { miniOnly: true });
          } else {
            closeComposerModal();
          }
          return;
        }
        if (ev.key === ' ' || ev.code === 'Space') {
          const ae = doc && doc.activeElement;
          const tag = ae && ae.tagName ? String(ae.tagName).toUpperCase() : '';
          if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (ae && ae.isContentEditable)) return;
          if (typeof ev.preventDefault === 'function') ev.preventDefault();
          previewRecipe(_abCompareOriginal ? _basePresetSnapshot : _draft, { miniOnly: true });
        }
      };
      try {
        const vv = (P && P.visualViewport) || (typeof window !== 'undefined' && window.visualViewport);
        if (vv && typeof vv.addEventListener === 'function') {
          vv.addEventListener('resize', onVv);
        }
        if (P && typeof P.addEventListener === 'function') {
          P.addEventListener('resize', onVv);
          P.addEventListener('keydown', onKey);
        }
        if (doc && typeof doc.addEventListener === 'function') {
          doc.addEventListener('fullscreenchange', onVv);
        }
        _vvSyncCleanup = () => {
          if (_resizeRedrawTimer) { try { clearTimeout(_resizeRedrawTimer); } catch (e) {} _resizeRedrawTimer = 0; }
          if (vv && typeof vv.removeEventListener === 'function') {
            vv.removeEventListener('resize', onVv);
            vv.removeEventListener('scroll', onVv);
          }
          if (P && typeof P.removeEventListener === 'function') {
            P.removeEventListener('resize', onVv);
            P.removeEventListener('keydown', onKey);
          }
          if (doc && typeof doc.removeEventListener === 'function') {
            doc.removeEventListener('fullscreenchange', onVv);
          }
        };
      } catch (e) {}
    } else {
      syncModalViewport(root);
      const prevBody = root.querySelector('.fxc-body') || root.querySelector('.fxc-box');
      if (prevBody) prevScrollTop = prevBody.scrollTop || 0;
      const prevStage = root.querySelector('.fxc-col-stage');
      if (prevStage) prevStageScrollTop = prevStage.scrollTop || 0;
      const prevCtrl = root.querySelector('.fxc-col-controls');
      if (prevCtrl) prevCtrlScrollTop = prevCtrl.scrollTop || 0;
      const scList = root.querySelectorAll('[data-fxc-scroll]');
      for (let si = 0; si < scList.length; si++) {
        const k = scList[si].getAttribute('data-fxc-scroll');
        if (k) prevScrollMap[k] = scList[si].scrollTop || 0;
      }
    }
    const curLayout = getEffectiveLayoutMode();
    root.setAttribute('data-fxc-layout', curLayout);
    _selLayerIdx = clamp(_selLayerIdx, 0, Math.max(0, _draft.layers.length - 1));
    const sfxOptsHtml = (cur) => SFX_OPTIONS.map(([v, lbl]) => `<option value="${escHtml(v)}" ${cur === v ? 'selected' : ''}>${escHtml(lbl)}</option>`).join('');
    const presetCatList = ['全部'];
    if (_userTemplates.length) presetCatList.push('⭐ 我的模板');
    presetCatList.push('基础');
    STARTER_PRESETS.forEach(p => {
      const c = (p && (p.cat || p.tag)) ? String(p.cat || p.tag) : '';
      if (c && !presetCatList.includes(c)) presetCatList.push(c);
    });
    if (!presetCatList.includes(_presetCat)) _presetCat = '全部';
    const presetCatTabs = presetCatList.map(c => `<button type="button" class="fxc-chip ${_presetCat === c ? 'on' : ''}" data-fxc-act="preset-cat" data-v="${escHtml(c)}">${escHtml(c)}</button>`).join('');
    const userTplBtns = (_presetCat === '全部' || _presetCat === '⭐ 我的模板')
      ? _userTemplates.map((p, i) => `<span style="display:inline-flex;align-items:center;gap:2px"><button type="button" class="fxc-btn" data-fxc-act="user-tpl" data-v="${i}" style="border-left:3px solid ${escHtml(p.primary || '#34d399')}" title="${_presetMixMode ? '点击叠入当前草稿' : '点击载入该自用模板'}">⭐ ${escHtml(p.name)}</button><button type="button" class="fxc-btn fxc-btn-del" style="padding:2px 5px" data-fxc-act="del-user-tpl" data-v="${escHtml(p.name)}" title="删除该自用模板">×</button></span>`).join('')
      : '';
    const presetBtns = userTplBtns + (_presetCat === '⭐ 我的模板' ? '' : STARTER_PRESETS.map((p, i) => {
      const c = (p && (p.cat || p.tag)) ? String(p.cat || p.tag) : '基础';
      if (_presetCat !== '全部' && c !== _presetCat) return '';
      return `<button type="button" class="fxc-btn" data-fxc-act="preset" data-v="${i}" style="border-left:3px solid ${escHtml(p.primary || '#60a5fa')}" title="${_presetMixMode ? '点击叠入当前草稿（不清空现有层）' : '点击载入为当前草稿'}">${escHtml(p.name)}</button>`;
    }).join(''));
    const charSkills = readCurrentCharacterSkills();
    const boundKwSet = new Set(_bindings.filter(b => b.enabled !== false).map(b => b.keyword));
    const renderSkillGroupRow = (label, list) => {
      if (!list.length) return '';
      return `<div class="fxc-row"><span class="fxc-lbl">${label}</span>${list.map(sk => {
        const isBound = boundKwSet.has(sk.name);
        const isCur = _draftKeyword.trim() === sk.name;
        const tip = `${sk.owner}${sk.slot ? ' · ' + sk.slot : ''}${sk.phase ? ' · ' + sk.phase : ''}${sk.desc ? ' — ' + sk.desc.slice(0, 64) : ''}`;
        return `<button type="button" class="fxc-chip ${isCur ? 'on' : ''}" data-fxc-act="pick-skill" data-v="${escHtml(sk.name)}" title="${escHtml(tip)}">${escHtml(sk.name)}${isBound ? ' ✓' : ''}</button>`;
      }).join('')}</div>`;
    };
    const heroGroupSkills = charSkills.filter(s => s.group === 'hero');
    const ensGroupSkills = charSkills.filter(s => s.group === 'ensemble');
    const allyGroupSkills = charSkills.filter(s => s.group === 'ally');
    const unboundHeroCount = heroGroupSkills.concat(ensGroupSkills).filter(s => !boundKwSet.has(s.name)).length;
    const skillChipsHtml = charSkills.length
      ? `<div class="fxc-drawer" style="margin-bottom:8px">
          <div class="fxc-row" style="justify-content:space-between">
            <span class="fxc-lbl" style="color:#93c5fd;font-weight:700">🎯 角色招式池（共 ${charSkills.length} 项）</span>
            <button type="button" class="fxc-btn fxc-btn-pri" data-fxc-act="auto-bind-hero">✨ 一键导入主角未绑定招式并自动配效${unboundHeroCount ? ` (${unboundHeroCount})` : ''}</button>
          </div>
          ${renderSkillGroupRow('⭐ 主角招式：', heroGroupSkills)}
          ${renderSkillGroupRow('🎵 合奏技：', ensGroupSkills)}
          ${renderSkillGroupRow('👥 队友：', allyGroupSkills)}
        </div>`
      : `<div class="fxc-row"><button type="button" class="fxc-btn fxc-btn-pri" data-fxc-act="auto-bind-hero">✨ 一键导入主角未绑定招式并自动配效</button></div>`;

    const globalSkinHtml = `
      <div class="fxc-drawer" style="margin-bottom:8px">
        <div class="fxc-row" style="margin-bottom:4px">
          <span class="fxc-lbl" style="color:#93c5fd;font-weight:700">🎨 全局换皮：</span>
          <input id="njb-fxc-gc1" type="color" value="${escHtml(_draft.primary)}" title="自定义主色" />
          <input id="njb-fxc-gc2" type="color" value="${escHtml(_draft.secondary)}" title="自定义辅色" />
          <button type="button" class="fxc-btn" data-fxc-act="swap-colors" title="一键互换主色与辅色">⇄ 互换主辅色</button>
        </div>
        <div class="fxc-scroll-chip" data-fxc-scroll="skin">
          ${PHASE_SKIN_CHIPS.map(p => `<button type="button" class="fxc-chip ${_quickState.pal === p.id ? 'on' : ''}" data-fxc-act="skin-pal" data-v="${p.id}" style="border-left:4px solid ${p.c1}">${escHtml(p.label)}</button>`).join('')}
        </div>
        <div class="fxc-row" style="margin-bottom:4px">
          <span class="fxc-lbl">🔊 音效组：</span>
          <select id="njb-fxc-sfxpack" class="fxc-sel">
            <option value="">一键切换音效组…</option>
            ${_userSfxPacks.map(pk => `<option value="${escHtml(pk.id)}">${escHtml(pk.label)}</option>`).join('')}
            ${SFX_PACKS.map(pk => `<option value="${pk.id}">${escHtml(pk.label)}</option>`).join('')}
          </select>
          <button type="button" class="fxc-btn" data-fxc-act="save-sfx-pack" title="将当前起手音/命中音/音高/音量存为可复用音效组">⭐ 存音效组</button>
          <span class="fxc-lbl">⏱ 节奏：</span>
          ${[0.75, 1.0, 1.2, 1.35].map(m => `<button type="button" class="fxc-btn" data-fxc-act="skin-tempo" data-v="${m}">${m}x</button>`).join('')}
        </div>
        <div class="fxc-row" style="margin-bottom:4px">
          <span class="fxc-lbl">🖌 画风滤镜：</span>
          ${STYLE_FILTERS.map(f => `<button type="button" class="fxc-chip ${(_draft.styleFilter || 'none') === f.id ? 'on' : ''}" data-fxc-act="style-filter" data-v="${f.id}">${escHtml(f.label)}</button>`).join('')}
          ${_bindings.length ? `<button type="button" class="fxc-btn" style="margin-left:auto" data-fxc-act="unify-bindings-style" title="将当前配色、画风滤镜、运镜、受击手感与音效修饰一键同步给所有已启用的绑定招式">🎨 全套统一当前画风</button>` : ''}
        </div>
        <div class="fxc-row" style="margin-bottom:0;gap:5px">
          <span class="fxc-lbl">🎬 轻运镜：</span>
          <select id="njb-fxc-cam" class="fxc-sel" title="纯 Canvas2D 局部轻运镜，不破坏战盘九宫格布局">${CAM_CUES.map(c => `<option value="${c.id}" ${(_draft.camCue || 'none') === c.id ? 'selected' : ''}>${escHtml(c.label)}</option>`).join('')}</select>
          <span class="fxc-lbl">💥 受击：</span>
          <select id="njb-fxc-hr" class="fxc-sel" title="命中瞬间目标格受击视觉与推挤手感">${HIT_REACTS.map(h => `<option value="${h.id}" ${(_draft.hitReact || 'normal') === h.id ? 'selected' : ''}>${escHtml(h.label)}</option>`).join('')}</select>
          <span class="fxc-lbl">🔥 留痕：</span>
          <select id="njb-fxc-dk" class="fxc-sel" title="末段命中后在目标格留下的战盘环境残痕">${DECAL_KINDS.map(d => `<option value="${d.id}" ${(_draft.decalKind || '') === d.id ? 'selected' : ''}>${escHtml(d.label)}</option>`).join('')}</select>
          ${_draft.decalKind ? `<select id="njb-fxc-dt" class="fxc-sel" title="地表留痕持续回合数">${[1, 2, 3].map(n => `<option value="${n}" ${(_draft.decalTurns || 2) === n ? 'selected' : ''}>${n}回合</option>`).join('')}</select>` : ''}
          <span class="fxc-lbl">🧭 范围：</span>
          <select id="njb-fxc-am" class="fxc-sel" title="目标锚点图层自动按范围向邻格/全排/全场铺展">${AOE_MODES.map(a => `<option value="${a.id}" ${(_draft.aoeMode || 'single') === a.id ? 'selected' : ''}>${escHtml(a.label)}</option>`).join('')}</select>
        </div>
      </div>`;

    const quickShapes = [
      ['sword_wave', '剑气斩波'], ['afterimage', '残影瞬斩'], ['beam', '贯通光束'], ['dual_beam', '双色湮灭炮'],
      ['blade_rain', '剑雨齐射'], ['void_pull', '黑洞坍缩'], ['petal_storm', '樱花雪瓣'], ['sound_ring', '音律波纹'],
      ['blood_moon', '血月法阵'], ['vortex', '螺旋龙卷'], ['laser_grid', '激光网格'], ['holy_pillar', '圣剑天降'],
      ['chain_arc', '链式电弧'], ['meteor', '陨石落点'], ['rift', '空间裂隙'], ['danmaku', '弹幕星环'],
    ];
    Object.keys(EXTRA_ATOM_MAP).forEach(k => {
      const a = EXTRA_ATOM_MAP[k];
      if (a && !quickShapes.some(s => s[0] === k)) quickShapes.push([k, a.label || k]);
    });
    const atomQ = _atomSearch.trim().toLowerCase();
    const matchAtomFilter = (id, label, tip) => {
      if (_atomCat !== '全部' && getAtomCatId(id) !== _atomCat) return false;
      if (!atomQ) return true;
      return String(label || '').toLowerCase().includes(atomQ)
        || String(id || '').toLowerCase().includes(atomQ)
        || String(tip || '').toLowerCase().includes(atomQ);
    };
    const atomCatTabsHtml = `<div class="fxc-row" style="margin-bottom:4px;gap:4px">${ATOM_CAT_META.map(m =>
      `<button type="button" class="fxc-chip ${_atomCat === m.id ? 'on' : ''}" data-fxc-act="atom-cat" data-v="${escHtml(m.id)}" style="border-left:3px solid ${m.color}">${m.icon} ${escHtml(m.id)}</button>`
    ).join('')}<input id="njb-fxc-atom-q" class="fxc-inp" style="width:128px;padding:2px 6px;font-size:11px;margin-left:auto" placeholder="🔎 搜积木名/用途" value="${escHtml(_atomSearch)}" /></div>`;
    const filteredQuickShapes = quickShapes.filter(([id, l]) => {
      const kObj = LAYER_KINDS.find(x => x.id === id);
      return matchAtomFilter(id, l, kObj ? kObj.tip : '');
    });
    const sbSlotOpts = (curVal, recIds) => {
      const recOpts = recIds.map(id => {
        const k = LAYER_KINDS.find(x => x.id === id);
        return k ? `<option value="${escHtml(k.id)}" ${curVal === k.id ? 'selected' : ''}>${escHtml(k.label)}</option>` : '';
      }).join('');
      const allOpts = LAYER_KINDS.map(k => `<option value="${escHtml(k.id)}" ${curVal === k.id ? 'selected' : ''}>${escHtml(k.label)}</option>`).join('');
      return `<option value="" ${!curVal ? 'selected' : ''}>（无）</option><optgroup label="推荐搭配">${recOpts}</optgroup><optgroup label="全部积木（含扩展）">${allOpts}</optgroup>`;
    };
    const quickBodyHtml = `
      <div class="fxc-row">
        <button type="button" class="fxc-btn fxc-btn-pri" data-fxc-act="semantic">🔍 按招式名语义速配</button>
        <button type="button" class="fxc-btn" data-fxc-act="random">🎲 灵感随机骰</button>
        <button type="button" class="fxc-btn" data-fxc-act="auto-align-hits" title="按当前图层落点自动对齐打击节拍、顿帧与震屏">🎯 自动对齐命中点</button>
      </div>
      <div class="fxc-drawer" style="margin-bottom:8px">
        <div class="fxc-row" style="justify-content:space-between;margin-bottom:4px">
          <span class="fxc-lbl" style="color:#93c5fd;font-weight:700">🎬 极速四段分镜槽（起手 → 飞行 → 爆发 → 收尾）</span>
          <button type="button" class="fxc-btn fxc-btn-pri" data-fxc-act="build-storyboard">🎬 生成四段分镜</button>
        </div>
        <div class="fxc-row" style="margin-bottom:0;gap:5px">
          <span class="fxc-lbl">①起手</span><select class="fxc-sel" data-fxc-sb="s1">${sbSlotOpts(_storyboard.s1, ['charge_sigil', 'energy_gather', 'rising_aura', 'stand_colossus', 'spiral_orb', 'circle', 'blood_moon', 'crosshair_lock'])}</select>
          <span class="fxc-lbl">②飞行</span><select class="fxc-sel" data-fxc-sb="s2">${sbSlotOpts(_storyboard.s2, ['sword_wave', 'boomerang_disc', 'chain_whip', 'parabolic_lob', 'shuriken_spin', 'beam', 'dual_beam', 'afterimage', 'bolt', 'chain_arc'])}</select>
          <span class="fxc-lbl">③爆发</span><select class="fxc-sel" data-fxc-sb="s3">${sbSlotOpts(_storyboard.s3, ['sphere_detonation', 'spatial_warp', 'shatter_mirror', 'wind_vortex_dome', 'burst', 'cross_slash', 'meteor', 'rift', 'void_pull', 'holy_pillar'])}</select>
          <span class="fxc-lbl">④收尾</span><select class="fxc-sel" data-fxc-sb="s4">${sbSlotOpts(_storyboard.s4, ['comic_seal', 'ring', 'shatter_mirror', 'decal', 'petal_storm', 'sound_ring', 'spark_shower', 'banner', 'timestop'])}</select>
        </div>
      </div>
      <div class="fxc-lbl" style="margin-bottom:4px">形态（按类别筛选）：</div>
      ${atomCatTabsHtml}
      <div class="fxc-scroll-chip" data-fxc-scroll="qshape">${filteredQuickShapes.map(([id, l]) => {
        const cm = getAtomCatMeta(id);
        return `<button type="button" class="fxc-chip ${_quickState.shape === id ? 'on' : ''}" data-fxc-act="q-shape" data-v="${escHtml(id)}" style="border-left:3px solid ${cm.color}">${cm.icon} ${escHtml(l)}</button>`;
      }).join('')}</div>
      <div class="fxc-row"><span class="fxc-lbl">节拍：</span>${RHYTHM_CHIPS.map(r => `<button type="button" class="fxc-chip ${_quickState.rhythm === r.id ? 'on' : ''}" data-fxc-act="q-rhy" data-v="${r.id}">${r.label}</button>`).join('')}</div>
      <div class="fxc-row"><span class="fxc-lbl">奥义：</span>${[
        ['banner', '+奥义横幅'], ['timestop', '+时停反相'], ['charge_sigil', '+蓄力法阵'], ['decal', '+地表残痕'],
      ].map(([id, l]) => `<button type="button" class="fxc-chip ${_quickState.extras.includes(id) ? 'on' : ''}" data-fxc-act="q-ext" data-v="${id}">${l}</button>`).join('')}</div>`;

    const selL = _draft.layers[_selLayerIdx];
    const selKindObj = selL ? (LAYER_KINDS.find(k => k.id === selL.kind) || {}) : {};
    const hitMarkersHtml = _draft.hits.map(h => `<span class="fxc-tl-hit" style="left:${Math.round(h * 100)}%" title="打击节拍 ${h}"></span>`).join('');
    const timelineHtml = _draft.layers.map((l, i) => {
      const col = l.tint || (l.color === 'secondary' ? _draft.secondary : _draft.primary);
      const lbl = (LAYER_KINDS.find(k => k.id === l.kind) || {}).label || l.kind;
      const isMuted = !!l.muted;
      return `<div class="fxc-tl-row ${i === _selLayerIdx ? 'sel' : ''}" data-fxc-act="sel-layer" data-v="${i}" style="${isMuted ? 'opacity:0.46' : ''}">
        <span class="fxc-tl-name">#${i + 1} ${escHtml(lbl)}</span>
        <div class="fxc-tl-barwrap" data-fxc-tlscrub="${i}" title="点击进度条直接跳帧预览">
          <div class="fxc-tl-bar" data-fxc-tlbar="${i}" style="left:${Math.round(l.t0 * 100)}%;width:${Math.max(4, Math.round((l.t1 - l.t0) * 100))}%;background:${escHtml(col)}"></div>
          ${hitMarkersHtml}
        </div>
        <button type="button" class="fxc-btn" data-fxc-act="solo-layer" data-v="${i}" title="仅独播这一层，方便精调">🎯</button>
        <button type="button" class="fxc-btn" data-fxc-act="mute-layer" data-v="${i}" title="${isMuted ? '显示该层' : '暂时隐藏该层'}">${isMuted ? '🙈' : '👁'}</button>
        <button type="button" class="fxc-btn" data-fxc-act="move-up" data-v="${i}" ${i === 0 ? 'disabled' : ''} title="上移一层（更底层）">↑</button>
        <button type="button" class="fxc-btn" data-fxc-act="move-down" data-v="${i}" ${i === _draft.layers.length - 1 ? 'disabled' : ''} title="下移一层（更顶层）">↓</button>
        <button type="button" class="fxc-btn" data-fxc-act="copy-layer" data-v="${i}" title="复制到跨配方剪贴板（可粘贴进其他招式）">📋</button>
        <button type="button" class="fxc-btn" data-fxc-act="dup-layer" data-v="${i}" title="原位克隆该层">复</button>
        <button type="button" class="fxc-btn fxc-btn-del" data-fxc-act="del-layer" data-v="${i}">删</button>
      </div>`;
    }).join('');

    const drawerHtml = selL ? `
      <div class="fxc-drawer">
        <div class="fxc-row">
          <strong style="font-size:12px;color:#93c5fd">单层抽屉 · #${_selLayerIdx + 1}（${escHtml(selKindObj.tip || '自定义图层')}）</strong>
          <select class="fxc-sel" data-fxc-lf="kind" data-i="${_selLayerIdx}">${LAYER_KINDS.map(k => `<option value="${k.id}" ${selL.kind === k.id ? 'selected' : ''}>${escHtml(k.label)} · ${escHtml(k.tip || '')}</option>`).join('')}</select>
          <select class="fxc-sel" data-fxc-lf="anchor" data-i="${_selLayerIdx}">${ANCHOR_IDS.map(a => `<option value="${a}" ${selL.anchor === a ? 'selected' : ''}>${ANCHOR_LABELS[a]}</option>`).join('')}</select>
          <select class="fxc-sel" data-fxc-lf="ease" data-i="${_selLayerIdx}">${EASE_OPTIONS.map(([e, l]) => `<option value="${e}" ${selL.ease === e ? 'selected' : ''}>缓动:${l}</option>`).join('')}</select>
        </div>
        <div class="fxc-row">
          <span class="fxc-lbl" data-fxc-lbl="t0">起 ${selL.t0}</span><input style="width:74px" type="range" step="0.02" min="0" max="0.90" data-fxc-lf="t0" data-i="${_selLayerIdx}" value="${selL.t0}" title="出现时间（拖动实时预览）" />
          <span class="fxc-lbl" data-fxc-lbl="t1">止 ${selL.t1}</span><input style="width:74px" type="range" step="0.02" min="0.08" max="1" data-fxc-lf="t1" data-i="${_selLayerIdx}" value="${selL.t1}" title="消失时间（拖动实时预览）" />
          <span class="fxc-lbl" data-fxc-lbl="scale">缩放 ${selL.scale}x</span><input style="width:68px" type="range" step="0.05" min="0.25" max="3.0" data-fxc-lf="scale" data-i="${_selLayerIdx}" value="${selL.scale}" title="特效尺寸大小（拖动实时预览）" />
          <span class="fxc-lbl">段位：</span>${[
            ['起手', '0,0.38'], ['中段', '0.18,0.76'], ['爆点', '0.42,0.82'], ['收尾', '0.56,1'], ['全程', '0,1'],
          ].map(([lbl, rng]) => `<button type="button" class="fxc-chip" data-fxc-act="layer-span" data-v="${rng}" title="一键套用该层出现区间">${lbl}</button>`).join('')}
        </div>
        <div class="fxc-row">
          <span class="fxc-lbl" data-fxc-lbl="angle">角度 ${selL.angle}°</span><input style="width:64px" type="range" step="5" min="-180" max="180" data-fxc-lf="angle" data-i="${_selLayerIdx}" value="${selL.angle}" title="倾斜旋转角度（拖动实时预览）" />
          <span class="fxc-lbl" data-fxc-lbl="count">粒子 ${selL.count}</span><input style="width:56px" type="range" step="1" min="1" max="${MAX_PARTICLES}" data-fxc-lf="count" data-i="${_selLayerIdx}" value="${selL.count}" title="粒子或剑刃密度" />
          <span class="fxc-lbl" data-fxc-lbl="opacity">透明 ${Math.round((selL.opacity != null ? selL.opacity : 1) * 100)}%</span><input style="width:52px" type="range" step="0.05" min="0.10" max="1" data-fxc-lf="opacity" data-i="${_selLayerIdx}" value="${selL.opacity != null ? selL.opacity : 1}" title="单层透明度（叠底柔光用）" />
          <span class="fxc-lbl" data-fxc-lbl="ox">偏X ${Math.round((selL.ox || 0) * 100)}%</span><input style="width:52px" type="range" step="0.05" min="-1" max="1" data-fxc-lf="ox" data-i="${_selLayerIdx}" value="${selL.ox || 0}" title="单层水平自由偏移（支持错位双斩/构图微调）" />
          <span class="fxc-lbl" data-fxc-lbl="oy">偏Y ${Math.round((selL.oy || 0) * 100)}%</span><input style="width:52px" type="range" step="0.05" min="-1" max="1" data-fxc-lf="oy" data-i="${_selLayerIdx}" value="${selL.oy || 0}" title="单层垂直自由偏移（支持悬浮头顶/落点微调）" />
          ${(selL.ox || selL.oy) ? `<button type="button" class="fxc-btn" data-fxc-act="reset-offset" data-v="${_selLayerIdx}" title="复位水平/垂直偏移为 0">归中</button>` : ''}
        </div>
        <div class="fxc-row">
          <select class="fxc-sel" data-fxc-lf="color" data-i="${_selLayerIdx}"><option value="primary" ${selL.color === 'primary' ? 'selected' : ''}>主色</option><option value="secondary" ${selL.color === 'secondary' ? 'selected' : ''}>辅色</option></select>
          <input type="color" data-fxc-lf="tint" data-i="${_selLayerIdx}" value="${escHtml(selL.tint || (selL.color === 'secondary' ? _draft.secondary : _draft.primary))}" title="单层独立色（覆盖全局主辅色，轻松拼三色/多属性）" />
          ${selL.tint ? `<button type="button" class="fxc-btn" data-fxc-act="clear-tint" data-v="${_selLayerIdx}" title="清除单层独立色，恢复跟随全局主辅色">跟全局</button>` : ''}
          <select class="fxc-sel" data-fxc-lf="blend" data-i="${_selLayerIdx}">${BLEND_IDS.map(b => `<option value="${b}" ${selL.blend === b ? 'selected' : ''}>${BLEND_LABELS[b]}</option>`).join('')}</select>
          <span class="fxc-lbl">🔊本层音</span>
          <select class="fxc-sel" data-fxc-lf="sfx" data-i="${_selLayerIdx}" title="该图层出现时（到达起时 t0）额外触发一次专属音效"><option value="" ${!selL.sfx ? 'selected' : ''}>（无独立音）</option>${sfxOptsHtml(selL.sfx || '')}</select>
          ${selL.sfx ? `<button type="button" class="fxc-btn" data-fxc-act="audition-layer-sfx" data-v="${_selLayerIdx}" title="试听本层独立音效">▶</button>` : ''}
          ${(selL.kind === 'banner' || selL.kind === 'comic_seal') ? `<input class="fxc-inp" style="flex:1;min-width:110px" placeholder="${selL.kind === 'comic_seal' ? '篆印/拟声词（如 斩/封/破/ORA!/卍解）' : '奥义横幅文字'}" data-fxc-lf="text" data-i="${_selLayerIdx}" value="${escHtml(selL.text || (selL.kind === 'comic_seal' ? '斩' : (_draft.bannerText || '')))}" />` : ''}
        </div>
        ${selL.kind === 'comic_seal' ? `<div class="fxc-row" style="margin-bottom:0;gap:4px"><span class="fxc-lbl">快填拟声词：</span>${['斩', '封', '破', '灭', '爆', 'ORA!', '卍解', '绝'].map(w => `<button type="button" class="fxc-chip ${(selL.text || '斩') === w ? 'on' : ''}" data-fxc-act="set-layer-text" data-v="${escHtml(w)}">${escHtml(w)}</button>`).join('')}</div>` : ''}
      </div>` : '';

    const proBodyHtml = `
      <div class="fxc-row">
        <span class="fxc-lbl">主色</span><input id="njb-fxc-c1" type="color" value="${escHtml(_draft.primary)}" />
        <span class="fxc-lbl">辅色</span><input id="njb-fxc-c2" type="color" value="${escHtml(_draft.secondary)}" />
        <span class="fxc-lbl">时长 ${_draft.dur}ms</span><input id="njb-fxc-dur" style="width:70px" type="range" step="20" min="${MIN_DUR}" max="${MAX_DUR}" value="${_draft.dur}" />
        <span class="fxc-lbl">顿帧 ${_draft.hitstopMs}</span><input id="njb-fxc-hs" style="width:54px" type="range" step="5" min="0" max="160" value="${_draft.hitstopMs}" />
        <span class="fxc-lbl">震屏 ${_draft.shakePower}</span><input id="njb-fxc-sk" style="width:50px" type="range" step="1" min="0" max="18" value="${_draft.shakePower}" />
        <span class="fxc-lbl">闪白 ${Math.round((_draft.flashAlpha || 0) * 100)}%</span><input id="njb-fxc-fl" style="width:50px" type="range" step="0.02" min="0" max="0.45" value="${_draft.flashAlpha || 0}" title="命中闪白强度" />
      </div>
      <div class="fxc-row">
        <span class="fxc-lbl">起手音</span><select id="njb-fxc-s1" class="fxc-sel">${sfxOptsHtml(_draft.startSfx)}</select>
        <button type="button" class="fxc-btn" data-fxc-act="audition-sfx" data-v="s1" title="试听起手音">🔊</button>
        <span class="fxc-lbl">命中音</span><select id="njb-fxc-s2" class="fxc-sel">${sfxOptsHtml(_draft.hitSfx)}</select>
        <button type="button" class="fxc-btn" data-fxc-act="audition-sfx" data-v="s2" title="试听命中音">🔊</button>
        <button type="button" class="fxc-btn" data-fxc-act="audition-sfx-pair" title="按节奏连播起手音 + 命中音">▶ 连播</button>
        <span class="fxc-lbl">音高 ${(_draft.sfxPitch || 1).toFixed(2)}x</span><input id="njb-fxc-sp" style="width:52px" type="range" step="0.05" min="0.6" max="1.6" value="${_draft.sfxPitch || 1}" title="调节起手/命中音效音高（0.6x深沉重武器 ~ 1.6x轻灵高速）" />
        <span class="fxc-lbl">音量 ${Math.round((_draft.sfxVol || 1) * 100)}%</span><input id="njb-fxc-sv" style="width:50px" type="range" step="0.05" min="0.3" max="1.5" value="${_draft.sfxVol || 1}" title="调节该技能专属音效音量倍率" />
        <select id="njb-fxc-se" class="fxc-sel" title="为起手/命中/单层音效叠加衰减回响">${SFX_ECHO_OPTIONS.map(([val, lbl]) => `<option value="${val}" ${Number(_draft.sfxEcho || 0) === val ? 'selected' : ''}>${lbl}</option>`).join('')}</select>
        <select id="njb-fxc-sw" class="fxc-sel" title="叠加低八度重击底音，增强招式厚重感">${SFX_WEIGHT_OPTIONS.map(([val, lbl]) => `<option value="${val}" ${Number(_draft.sfxWeight || 0) === val ? 'selected' : ''}>${lbl}</option>`).join('')}</select>
        <span class="fxc-lbl">节拍</span><input id="njb-fxc-hits" class="fxc-inp" style="width:86px" value="${escHtml(_draft.hits.join(','))}" title="最多6段，逗号分隔如 0.25,0.5,0.75" />
        <button type="button" class="fxc-btn" data-fxc-act="auto-align-hits" title="按当前图层落点自动吸附对齐打击节拍">🎯 对齐</button>
        <button type="button" id="njb-fxc-tap-btn" class="fxc-btn ${_tapRecording ? 'fxc-btn-pri' : ''}" data-fxc-act="tap-tempo" title="边看预览边连续轻点本按钮，按手感实时录入打击节拍">${_tapRecording ? `🥁 轻点打拍(${_tapBeats.length})` : '🥁 打拍子'}</button>
        ${_tapRecording ? '<button type="button" class="fxc-btn fxc-btn-ok" data-fxc-act="tap-stop">✓ 结束打拍</button>' : ''}
      </div>
      <div class="fxc-row" style="margin-bottom:4px;justify-content:space-between">
        <span class="fxc-lbl">+积木（${_draft.layers.length}/${MAX_LAYERS}）：</span>
        <div style="display:flex;flex-wrap:wrap;gap:4px">
          <button type="button" class="fxc-btn" data-fxc-act="copy-all-layers" title="复制当前所有图层到跨配方剪贴板">📋 复全层</button>
          <button type="button" class="fxc-btn" data-fxc-act="paste-layers" ${_layerClipboard.length ? '' : 'disabled'} title="把剪贴板中的图层追加到当前配方">📥 贴入${_layerClipboard.length ? `(${_layerClipboard.length}层)` : ''}</button>
          <button type="button" class="fxc-btn" data-fxc-act="shift-all-time" data-v="-0.08" title="全部图层时间轴整体前移">⏪ 前移</button>
          <button type="button" class="fxc-btn" data-fxc-act="shift-all-time" data-v="0.08" title="全部图层时间轴整体后移">⏩ 后移</button>
        </div>
      </div>
      ${atomCatTabsHtml}
      <div class="fxc-scroll-chip" data-fxc-scroll="atoms">${LAYER_KINDS.filter(k => matchAtomFilter(k.id, k.label, k.tip)).map(k => {
        const cm = getAtomCatMeta(k.id);
        return `<button type="button" class="fxc-btn" data-fxc-act="add-layer" data-v="${k.id}" title="${escHtml(k.tip || '')}" style="border-left:3px solid ${cm.color}">${cm.icon} +${escHtml(k.label)}</button>`;
      }).join('')}</div>
      ${timelineHtml}
      ${drawerHtml}`;

    const packPanelHtml = _pendingPack ? `
      <div class="fxc-drawer" style="margin-top:8px">
        <div class="fxc-row" style="justify-content:space-between">
          <strong>📦 合集包导入：${escHtml(_pendingPack.packName)}（${_pendingPack.items.length} 项）</strong>
          <select id="njb-fxc-pack-conflict" class="fxc-sel">
            <option value="overwrite" ${_pendingPack.conflictMode === 'overwrite' ? 'selected' : ''}>同名：覆盖</option>
            <option value="skip" ${_pendingPack.conflictMode === 'skip' ? 'selected' : ''}>同名：跳过</option>
            <option value="rename" ${_pendingPack.conflictMode === 'rename' ? 'selected' : ''}>同名：重命名保留</option>
          </select>
        </div>
        ${_pendingPack.items.map((it, i) => `
          <div class="fxc-row" style="margin-bottom:3px">
            <label style="flex:1;font-size:11.5px"><input type="checkbox" data-fxc-pack-chk="${i}" ${it.checked ? 'checked' : ''} /> ${escHtml(it.keyword)} <span class="fxc-lbl">(${escHtml(it.recipe.name)} · ${it.recipe.layers.length}层)</span></label>
            <button type="button" class="fxc-btn" data-fxc-act="pack-play" data-v="${i}">试播</button>
          </div>`).join('')}
        <div class="fxc-row" style="justify-content:flex-end">
          <button type="button" class="fxc-btn" data-fxc-act="pack-cancel">取消</button>
          <button type="button" class="fxc-btn fxc-btn-ok" data-fxc-act="pack-confirm">确认批量导入</button>
        </div>
      </div>` : '';

    const curSkillNames = charSkills.map(s => s.name);
    const bindingsHtml = _bindings.length
      ? _bindings.map(b => {
          const isOn = b.enabled !== false;
          const hitSkill = curSkillNames.find(n => n.includes(b.keyword) || b.keyword.includes(n));
          return `
          <div class="fxc-row" style="background:rgba(30,41,59,${isOn ? '0.55' : '0.25'});opacity:${isOn ? '1' : '0.62'};padding:4px 7px;border-radius:7px;margin-bottom:4px">
            <button type="button" class="fxc-btn ${isOn ? 'fxc-btn-ok' : ''}" data-fxc-act="toggle-bind" data-v="${escHtml(b.id)}" title="启用或静音该绑定">${isOn ? '🔊' : '🔇'}</button>
            <strong style="color:#93c5fd;font-size:12px">${escHtml(b.keyword)}</strong>
            ${hitSkill ? `<span style="font-size:10.5px;color:#34d399;border:1px solid rgba(52,211,153,0.45);border-radius:99px;padding:0 5px">命中:${escHtml(hitSkill)}</span>` : ''}
            <span class="fxc-lbl" style="flex:1">(${escHtml(b.recipe.name)} · ${b.recipe.layers.length}层/${b.recipe.hits.length}段)</span>
            <button type="button" class="fxc-btn" data-fxc-act="load-bind" data-v="${escHtml(b.id)}">编辑</button>
            <button type="button" class="fxc-btn" data-fxc-act="play-bind" data-v="${escHtml(b.id)}">试播</button>
            <button type="button" class="fxc-btn fxc-btn-del" data-fxc-act="del-bind" data-v="${escHtml(b.id)}">解绑</button>
          </div>`;
        }).join('')
      : '<div class="fxc-lbl">暂无已绑定技能，点选上方招式胶囊或输入技能名点击「保存并绑定」，战斗出招时自动生效（保存在本地）。</div>';

    const extraTipsHtml = (_extraGuideTips.length || true)
      ? `<div class="fxc-guide-tips"><div class="fxc-guide-tip"><b>💡 新手小窍门：</b>想看清打击细节可点「🐢 0.5x慢放」；调色怕撞背景点「☀️ 浅底/🌙 深底」；拿不准时先点下方「✨ 一键帮主角招式自动配效」再微调。</div>${_extraGuideTips.map(tip => `<div class="fxc-guide-tip">${tip.title ? `<b>${escHtml(tip.title)}：</b>` : ''}${escHtml(tip.text)}</div>`).join('')}</div>`
      : '';
    const guideHtml = _guideOpen ? `
        <div class="fxc-guide">
          <div class="fxc-guide-hd">
            <span>🚀 30秒上手 · 给招式换特效</span>
            <button type="button" class="fxc-btn" data-fxc-act="dismiss-guide">收起指引</button>
          </div>
          <div class="fxc-guide-steps">
            <div class="fxc-guide-step"><div class="fxc-guide-step-t">① 选招式（含子招式）</div><div class="fxc-guide-step-s">点下方招式胶囊，或直接输招式名关键词，自建招式与子技能组子招式都能单独配。</div></div>
            <div class="fxc-guide-step"><div class="fxc-guide-step-t">② 挑母版与配色</div><div class="fxc-guide-step-s">在「极速出片」选招牌母版和主色，点「▶ 靶场试播」实时听音效、看动画（支持慢放/循环）。</div></div>
            <div class="fxc-guide-step"><div class="fxc-guide-step-t">③ 保存并立即生效</div><div class="fxc-guide-step-s">点「💾 保存并绑定」即覆盖出招动画，保存在本地，随时可还原母版或解绑。</div></div>
          </div>
          ${extraTipsHtml}
          <div class="fxc-guide-acts">
            <div style="display:flex;flex-wrap:wrap;gap:6px">
              <button type="button" class="fxc-btn fxc-btn-pri" data-fxc-act="preview">▶ 先试播当前效果</button>
              <button type="button" class="fxc-btn fxc-btn-ok" data-fxc-act="auto-bind-hero">✨ 一键帮主角招式自动配效</button>
            </div>
            <span class="fxc-lbl">新手用「⚡ 极速出片」30秒即可完成；想自由叠层调时序再切「🎛 进阶时间轴」</span>
          </div>
        </div>` : '';

    // 永久骨架 + 局部槽位更新：绝不销毁 .fxc-box 或卸载移动 <canvas>，彻底根治安卓平板 Chrome 合成层背景丢失与半帧闪烁
    let boxEl = root.querySelector('.fxc-box');
    let hdActsEl = boxEl && boxEl.querySelector('.fxc-hd-acts');
    let tabsSlotEl = boxEl && boxEl.querySelector('.fxc-tabs-slot');
    let stageRestEl = boxEl && boxEl.querySelector('.fxc-stage-rest');
    let ctrlColEl = boxEl && boxEl.querySelector('.fxc-col-controls');
    if (!boxEl || !hdActsEl || !tabsSlotEl || !stageRestEl || !ctrlColEl) {
      boxEl = doc.createElement('div');
      boxEl.className = 'fxc-box';
      boxEl.innerHTML = `
        <div class="fxc-hd" title="按住顶栏可拖动位置，双击复位居中">
          <div class="fxc-title"><span class="fxc-grip">⠿</span>✨ 拼好效 · 招式特效工坊</div>
          <div class="fxc-hd-acts"></div>
        </div>
        <div class="fxc-body">
          <div class="fxc-workspace">
            <div class="fxc-col-stage">
              <div class="fxc-tabs-slot"></div>
              <canvas id="njb-fxc-preview-cv" class="fxc-cv" width="460" height="140"></canvas>
              <div class="fxc-stage-rest"></div>
            </div>
            <div class="fxc-col-controls"></div>
          </div>
        </div>
        <div class="fxc-ft">
          <button type="button" class="fxc-btn fxc-btn-ok" data-fxc-act="bind">💾 保存并绑定</button>
          <button type="button" class="fxc-x" data-fxc-act="close">✕ 关闭工坊</button>
        </div>`;
      root.innerHTML = '';
      root.appendChild(boxEl);
      hdActsEl = boxEl.querySelector('.fxc-hd-acts');
      tabsSlotEl = boxEl.querySelector('.fxc-tabs-slot');
      stageRestEl = boxEl.querySelector('.fxc-stage-rest');
      ctrlColEl = boxEl.querySelector('.fxc-col-controls');
    }

    if (!_expertMode && _mode === 'pro') _mode = 'quick';
    const sbEstNow = estimateSandboxNumbers(_draft);
    const curFilterObj = STYLE_FILTERS.find(x => x.id === (_draft.styleFilter || 'none')) || STYLE_FILTERS[0];
    const curShakeNow = Math.round(Number(_draft.shakePower) || 0);

    hdActsEl.innerHTML = `
      <button type="button" class="fxc-btn ${_expertMode ? 'fxc-btn-ok' : ''}" data-fxc-act="toggle-expert" title="切换专家模式：默认折叠底层原子参数与分享源码，新手只看皮肤/配色/爽点，老手可展开魔改">${_expertMode ? '🛠 专家模式:开' : '🌱 专家模式:关'}</button>
      <button type="button" class="fxc-btn ${curLayout === 'wide' ? 'fxc-btn-pri' : ''}" data-fxc-act="toggle-wide" title="一键切换 PC 宽屏双栏工作台 / 经典窄窗">${curLayout === 'wide' ? '📱 窄窗' : '◫ 宽屏'}</button>
      <button type="button" class="fxc-btn ${curLayout === 'full' ? 'fxc-btn-ok' : ''}" data-fxc-act="toggle-full" title="一键切换全屏沉浸搓招工作台（Esc 退出全屏，Space 播/停预览）">${curLayout === 'full' ? '⛶ 退出全屏' : '⛶ 全屏'}</button>
      <button type="button" class="fxc-btn ${_guideOpen ? 'fxc-btn-pri' : ''}" data-fxc-act="toggle-guide">❓ 指引</button>
      <button type="button" class="fxc-x" data-fxc-act="close">✕ 关闭</button>`;

    tabsSlotEl.innerHTML = _expertMode ? `
      <div class="fxc-tabs">
        <button type="button" class="fxc-tab ${_mode === 'quick' ? 'on' : ''}" data-fxc-act="mode" data-v="quick">⚡ 极速出片</button>
        <button type="button" class="fxc-tab ${_mode === 'pro' ? 'on' : ''}" data-fxc-act="mode" data-v="pro">🎛 进阶时间轴</button>
      </div>` : `
      <div class="fxc-row" style="justify-content:space-between;align-items:center;margin-bottom:4px">
        <span class="fxc-lbl" style="color:#a7f3d0;font-weight:700">🎯 3秒试放沙盒 · 预估伤 ${sbEstNow.totalDmg} / 破势 -${sbEstNow.poiseBreak} / 回槽 +${sbEstNow.gaugeGain}%</span>
        <span class="fxc-lbl">底层原子与源码已折叠（右上角可开专家模式）</span>
      </div>`;

    stageRestEl.innerHTML = `
      <div class="fxc-row" style="background:rgba(99,102,241,0.12);border:1px solid rgba(129,140,248,0.35);border-radius:8px;padding:6px 8px">
        <button type="button" class="fxc-btn fxc-btn-pri" data-fxc-act="sandbox-cast" title="3秒试放沙盒：立刻跑一遍当前拼好效动画，并在木桩靶子旁弹出预估伤害/破势/回槽">🎯 试放一招</button>
        <button type="button" class="fxc-btn" data-fxc-act="sandbox-cycle-fx" title="当场轮换光效滤镜（原色/水墨/赛博/漫画/圣辉）并立刻试放">✨ 换光效(${escHtml(curFilterObj.label)})</button>
        <button type="button" class="fxc-btn ${curShakeNow >= 10 ? 'fxc-btn-ok' : ''}" data-fxc-act="sandbox-boost-shake" title="当场增强/轮换镜头震动与运镜（标准 → 强震微推 → 爆裂黑边）并立刻试放">📳 加镜头震动(${curShakeNow})</button>
        <button type="button" class="fxc-btn ${(_previewAudio && !(getBoardFx() && typeof getBoardFx().isAudioMuted === 'function' && getBoardFx().isAudioMuted())) ? 'fxc-btn-ok' : ''}" data-fxc-act="toggle-audio" title="切换预览试听音效（移动端点击同时解锁 WebAudio）">${(_previewAudio && !(getBoardFx() && typeof getBoardFx().isAudioMuted === 'function' && getBoardFx().isAudioMuted())) ? '🔊 有声' : '🔇 静音'}</button>
        <button type="button" class="fxc-btn ${_previewLoop ? 'fxc-btn-ok' : ''}" data-fxc-act="toggle-loop" title="在预览靶场循环连播">🔁 循环</button>
        <button type="button" class="fxc-btn ${_previewLight ? 'fxc-btn-ok' : ''}" data-fxc-act="toggle-bg" title="切换靶场深色/浅色主题背景">${_previewLight ? '☀️ 浅底' : '🌙 深底'}</button>
      </div>
      ${_expertMode ? `<div class="fxc-row">
        <button type="button" class="fxc-btn fxc-btn-pri" data-fxc-act="preview">▶ 靶场试播</button>
        <button type="button" class="fxc-btn ${_previewSlow ? 'fxc-btn-ok' : ''}" data-fxc-act="toggle-slow">🐢 0.5x慢放</button>
        <button type="button" class="fxc-btn ${_abCompareOriginal ? 'fxc-btn-pri' : ''}" data-fxc-act="toggle-ab" title="一键在当前改版(B)与载入时的原版母版(A)间无损对比预览">${_abCompareOriginal ? '⇄ 对比:原版A' : '⇄ A/B对比'}</button>
        <button type="button" class="fxc-btn" data-fxc-act="undo" ${_undoStack.length ? '' : 'disabled'}>↩ 撤销(${_undoStack.length})</button>
        <button type="button" class="fxc-btn" data-fxc-act="reset">↺ 还原母版</button>
        <button type="button" class="fxc-btn" data-fxc-act="blank" title="清空为单层基础起手，方便从零拼装">🆕 空白起手</button>
        <input id="njb-fxc-scrub" type="range" min="0" max="100" value="${Math.round(_previewT * 100)}" style="flex:1" title="拖动逐帧定格查看" />
      </div>` : ''}
      <div class="fxc-row">
        <input id="njb-fxc-kw" class="fxc-inp" style="flex:1;min-width:130px" placeholder="绑定技能名/关键词（如：刻时凝滞 / 王之财宝）" value="${escHtml(_draftKeyword)}" />
        <input id="njb-fxc-name" class="fxc-inp" style="width:110px" placeholder="特效名" value="${escHtml(_draft.name)}" />
      </div>
      <div class="fxc-sec">
        <div class="fxc-row">
          <button type="button" class="fxc-btn fxc-btn-ok" data-fxc-act="bind">💾 保存并绑定</button>
          <button type="button" class="fxc-btn" data-fxc-act="undo" ${_undoStack.length ? '' : 'disabled'}>↩ 撤销(${_undoStack.length})</button>
          <button type="button" class="fxc-btn" data-fxc-act="reset">↺ 还原母版</button>
          <button type="button" class="fxc-btn fxc-btn-pri" data-fxc-act="share-workshop" title="生成 NJFX2 分享码与配方摘要并一键打开诺亚创意工坊预填发布">🚀 分享到工坊</button>
          ${_expertMode ? `<button type="button" class="fxc-btn" data-fxc-act="save-user-tpl" title="将当前草稿存为个人可复用模板，随时在其他招式里载入或叠入混搭">⭐ 存为模板</button>
          <button type="button" class="fxc-btn" data-fxc-act="export">📋 导出 NJFX2</button>
          <button type="button" class="fxc-btn" data-fxc-act="export-card" title="复制“一行可读名片摘要 + NJFX2 分享码”，直接发群即可被人整段粘贴导入">🪪 带名片复制</button>
          <button type="button" class="fxc-btn" data-fxc-act="export-png" title="将当前靶场预览与 NJFX2 配方码合成一张暗金收藏分享卡 PNG 并下载">🖼 配方分享图</button>
          <button type="button" class="fxc-btn" data-fxc-act="export-pack">📦 导出角色合集 NJFXP1</button>
          <button type="button" class="fxc-btn" data-fxc-act="export-pack-card" title="复制带招式清单与角色合集名片的 NJFXP1，方便整套角色换皮发群分享">🪪 合集名片</button>` : ''}
        </div>
        ${_expertMode ? `<div class="fxc-row">
          <input id="njb-fxc-code" class="fxc-inp" style="flex:1;min-width:160px" placeholder="粘贴 NJFX1 / NJFX2 / NJFXP1 分享码" />
          <button type="button" class="fxc-btn" data-fxc-act="import">📥 导入</button>
        </div>
        ${packPanelHtml}` : ''}
        ${_toastText ? `<div class="fxc-toast">${escHtml(_toastText)}</div>` : ''}
      </div>
      <div class="fxc-sec">
        <div class="fxc-lbl" style="margin-bottom:5px">已绑定自定义特效（${_bindings.length}）：</div>
        ${bindingsHtml}
      </div>`;

    ctrlColEl.innerHTML = `
      ${guideHtml}
      ${globalSkinHtml}
      <div class="fxc-row" style="margin-bottom:4px">
        <span class="fxc-lbl">招牌母版：</span>${presetCatTabs}
        ${_expertMode ? `<button type="button" class="fxc-btn ${_presetMixMode ? 'fxc-btn-ok' : ''}" style="margin-left:auto" data-fxc-act="toggle-preset-mix" title="切换点击母版时的行为：覆盖当前草稿，或将母版图层直接叠入当前草稿进行混搭">${_presetMixMode ? '🧩 叠入混搭' : '🔀 覆盖载入'}</button>` : ''}
      </div>
      <div class="fxc-scroll-chip" data-fxc-scroll="presets">${presetBtns}</div>
      ${skillChipsHtml}
      <div class="fxc-sec">${(_expertMode && _mode === 'pro') ? proBodyHtml : quickBodyHtml}</div>`;

    const curBody = root.querySelector('.fxc-body') || root.querySelector('.fxc-box');
    if (curBody && prevScrollTop > 0) curBody.scrollTop = prevScrollTop;
    const curStage = root.querySelector('.fxc-col-stage');
    if (curStage && prevStageScrollTop > 0) curStage.scrollTop = prevStageScrollTop;
    const curCtrl = root.querySelector('.fxc-col-controls');
    if (curCtrl && prevCtrlScrollTop > 0) curCtrl.scrollTop = prevCtrlScrollTop;
    applyComposerBoxPos(root);
    const curScList = root.querySelectorAll('[data-fxc-scroll]');
    for (let si = 0; si < curScList.length; si++) {
      const k = curScList[si].getAttribute('data-fxc-scroll');
      if (k && prevScrollMap[k] > 0) curScList[si].scrollTop = prevScrollMap[k];
    }

    const syncFormToDraft = () => {
      const g = (id) => doc.getElementById(id);
      if (g('njb-fxc-kw')) _draftKeyword = g('njb-fxc-kw').value;
      const patch = { name: g('njb-fxc-name') ? g('njb-fxc-name').value : _draft.name };
      if (g('njb-fxc-c1')) patch.primary = g('njb-fxc-c1').value;
      if (g('njb-fxc-c2')) patch.secondary = g('njb-fxc-c2').value;
      if (g('njb-fxc-dur')) patch.dur = Number(g('njb-fxc-dur').value);
      if (g('njb-fxc-hs')) patch.hitstopMs = Number(g('njb-fxc-hs').value);
      if (g('njb-fxc-sk')) patch.shakePower = Number(g('njb-fxc-sk').value);
      if (g('njb-fxc-fl')) patch.flashAlpha = Number(g('njb-fxc-fl').value);
      if (g('njb-fxc-s1')) patch.startSfx = g('njb-fxc-s1').value;
      if (g('njb-fxc-s2')) patch.hitSfx = g('njb-fxc-s2').value;
      if (g('njb-fxc-sp')) patch.sfxPitch = Number(g('njb-fxc-sp').value);
      if (g('njb-fxc-sv')) patch.sfxVol = Number(g('njb-fxc-sv').value);
      if (g('njb-fxc-se')) patch.sfxEcho = Number(g('njb-fxc-se').value);
      if (g('njb-fxc-sw')) patch.sfxWeight = Number(g('njb-fxc-sw').value);
      if (g('njb-fxc-cam')) patch.camCue = g('njb-fxc-cam').value;
      if (g('njb-fxc-hr')) patch.hitReact = g('njb-fxc-hr').value;
      if (g('njb-fxc-dk')) patch.decalKind = g('njb-fxc-dk').value;
      if (g('njb-fxc-dt')) patch.decalTurns = Number(g('njb-fxc-dt').value);
      if (g('njb-fxc-am')) patch.aoeMode = g('njb-fxc-am').value;
      if (g('njb-fxc-hits')) patch.hits = g('njb-fxc-hits').value.split(/[,，\s]+/).map(Number);
      _draft = sanitizeRecipe(Object.assign({}, _draft, patch));
    };

    const scrubEl = doc.getElementById('njb-fxc-scrub');
    if (scrubEl) {
      scrubEl.oninput = () => {
        _tapRecording = false;
        _tapBeats = [];
        previewRecipe(_abCompareOriginal ? _basePresetSnapshot : _draft, { miniOnly: true, paused: true, atT: Number(scrubEl.value) / 100 });
      };
    }
    const atomQEl = doc.getElementById('njb-fxc-atom-q');
    if (atomQEl) {
      let _atomSearchTimer = 0;
      atomQEl.oninput = () => {
        const pos = atomQEl.selectionStart || 0;
        _atomSearch = atomQEl.value;
        if (_atomSearchTimer) { try { clearTimeout(_atomSearchTimer); } catch (_) {} }
        _atomSearchTimer = setTimeout(() => {
          _atomSearchTimer = 0;
          renderComposerModal();
          const nextQ = doc.getElementById('njb-fxc-atom-q');
          if (nextQ) { nextQ.focus(); try { nextQ.setSelectionRange(pos, pos); } catch (_) {} }
        }, 60);
      };
    }

    // 拖动单层滑条时 rAF 合帧实时无闪烁刷新预览画布
    let _sliderPreviewRaf = 0;
    let _sliderPreviewAt = 0;
    root.oninput = (ev) => {
      const t = ev && ev.target;
      if (!t || !t.getAttribute) return;
      const lf = t.getAttribute('data-fxc-lf');
      if (!lf || (t.type !== 'range' && t.type !== 'color')) return;
      const idx = Number(t.getAttribute('data-i'));
      if (!_draft.layers[idx]) return;
      const isNum = (lf === 't0' || lf === 't1' || lf === 'count' || lf === 'scale' || lf === 'angle' || lf === 'opacity' || lf === 'ox' || lf === 'oy');
      _draft.layers[idx][lf] = isNum ? Number(t.value) : t.value;
      _draft.layers[idx] = sanitizeLayer(_draft.layers[idx]);
      const curL = _draft.layers[idx];
      const lblEl = root.querySelector(`[data-fxc-lbl="${lf}"]`);
      if (lblEl) {
        if (lf === 't0') lblEl.textContent = `起 ${curL.t0}`;
        else if (lf === 't1') lblEl.textContent = `止 ${curL.t1}`;
        else if (lf === 'scale') lblEl.textContent = `缩放 ${curL.scale}x`;
        else if (lf === 'angle') lblEl.textContent = `角度 ${curL.angle}°`;
        else if (lf === 'count') lblEl.textContent = `粒子 ${curL.count}`;
        else if (lf === 'opacity') lblEl.textContent = `透明 ${Math.round((curL.opacity != null ? curL.opacity : 1) * 100)}%`;
        else if (lf === 'ox') lblEl.textContent = `偏X ${Math.round((curL.ox || 0) * 100)}%`;
        else if (lf === 'oy') lblEl.textContent = `偏Y ${Math.round((curL.oy || 0) * 100)}%`;
      }
      const barEl = root.querySelector(`[data-fxc-tlbar="${idx}"]`);
      if (barEl) {
        barEl.style.left = `${Math.round(curL.t0 * 100)}%`;
        barEl.style.width = `${Math.max(4, Math.round((curL.t1 - curL.t0) * 100))}%`;
        if (lf === 'tint') barEl.style.background = curL.tint || _draft.primary;
      }
      _sliderPreviewAt = (_previewT >= curL.t0 && _previewT <= curL.t1) ? _previewT : +((curL.t0 + curL.t1) * 0.5).toFixed(2);
      if (!_sliderPreviewRaf) {
        if (_hostRaf) {
          _sliderPreviewRaf = _hostRaf(() => {
            _sliderPreviewRaf = 0;
            previewRecipe(_draft, { miniOnly: true, paused: true, atT: _sliderPreviewAt });
          });
        } else {
          previewRecipe(_draft, { miniOnly: true, paused: true, atT: _sliderPreviewAt });
        }
      }
    };

    root.onchange = (ev) => {
      const t = ev && ev.target;
      if (!t || t.id === 'njb-fxc-code') return;
      const pChk = t.getAttribute ? t.getAttribute('data-fxc-pack-chk') : null;
      if (pChk != null && _pendingPack && _pendingPack.items[Number(pChk)]) {
        _pendingPack.items[Number(pChk)].checked = !!t.checked;
        return;
      }
      if (t.id === 'njb-fxc-pack-conflict' && _pendingPack) {
        _pendingPack.conflictMode = t.value;
        return;
      }
      if (t.id === 'njb-fxc-gc1' || t.id === 'njb-fxc-gc2') {
        applyGlobalSkin(t.id === 'njb-fxc-gc1' ? { primary: t.value } : { secondary: t.value });
        syncQuickStateFromRecipe(_draft);
        renderComposerModal();
        previewRecipe(_draft, { miniOnly: true });
        return;
      }
      if (t.id === 'njb-fxc-sfxpack' && t.value) {
        applyGlobalSkin({ sfxPackId: t.value });
        _toastText = '🔊 已一键切换全局音效组';
        renderComposerModal();
        previewRecipe(_draft, { miniOnly: true });
        return;
      }
      const sbSlot = t.getAttribute ? t.getAttribute('data-fxc-sb') : null;
      if (sbSlot && Object.prototype.hasOwnProperty.call(_storyboard, sbSlot)) {
        _storyboard[sbSlot] = t.value || '';
        return;
      }
      const lf = t.getAttribute ? t.getAttribute('data-fxc-lf') : null;
      if (lf) {
        const idx = Number(t.getAttribute('data-i'));
        if (_draft.layers[idx]) {
          pushUndoSnapshot();
          _draft.layers[idx][lf] = (lf === 't0' || lf === 't1' || lf === 'count' || lf === 'scale' || lf === 'angle' || lf === 'opacity' || lf === 'ox' || lf === 'oy') ? Number(t.value) : t.value;
          _draft.layers[idx] = sanitizeLayer(_draft.layers[idx]);
          if (lf === 'sfx' && t.value) {
            const bfx = getBoardFx();
            if (bfx && typeof bfx.playSfx === 'function') playStyledSfx(bfx.playSfx, t.value, _draft, 0);
          }
          renderComposerModal();
          previewRecipe(_draft, { miniOnly: true });
        }
        return;
      }
      pushUndoSnapshot();
      syncFormToDraft();
      if (t.id === 'njb-fxc-s1' || t.id === 'njb-fxc-s2') {
        const bfx = getBoardFx();
        if (bfx && typeof bfx.playSfx === 'function' && t.value) playStyledSfx(bfx.playSfx, t.value, _draft, 0);
      }
      if (t.id === 'njb-fxc-sp' || t.id === 'njb-fxc-sv' || t.id === 'njb-fxc-se' || t.id === 'njb-fxc-sw') {
        const bfx = getBoardFx();
        const sid = _draft.hitSfx || _draft.startSfx;
        if (bfx && typeof bfx.playSfx === 'function' && sid) playStyledSfx(bfx.playSfx, sid, _draft, 0);
        renderComposerModal();
      }
      if (t.id === 'njb-fxc-dur' || t.id === 'njb-fxc-hs' || t.id === 'njb-fxc-sk' || t.id === 'njb-fxc-fl' || t.id === 'njb-fxc-cam' || t.id === 'njb-fxc-hr' || t.id === 'njb-fxc-dk' || t.id === 'njb-fxc-dt' || t.id === 'njb-fxc-am') {
        _abCompareOriginal = false;
        renderComposerModal();
        previewRecipe(_draft, { miniOnly: true });
      }
    };

    const applyQuickState = () => {
      pushUndoSnapshot();
      const pal = PHASE_SKIN_CHIPS.find(p => p.id === _quickState.pal) || PHASE_SKIN_CHIPS[0];
      const rhy = RHYTHM_CHIPS.find(r => r.id === _quickState.rhythm) || RHYTHM_CHIPS[1];
      const prev = _draft;
      const assembled = assembleQuickRecipe({
        name: _draftKeyword || _draft.name,
        bannerText: _draftKeyword || _draft.bannerText,
        shape: _quickState.shape,
        primary: pal.c1,
        secondary: pal.c2,
        hits: rhy.hits,
        dur: rhy.dur,
        hitstopMs: rhy.hitstopMs,
        shakePower: rhy.shakePower,
        extras: _quickState.extras,
      });
      _draft = sanitizeRecipe(Object.assign({}, assembled, {
        styleFilter: prev.styleFilter || 'none',
        camCue: prev.camCue || 'none',
        hitReact: prev.hitReact || 'normal',
        decalKind: prev.decalKind || '',
        decalTurns: prev.decalTurns || 2,
        aoeMode: prev.aoeMode || 'single',
        sfxPitch: prev.sfxPitch != null ? prev.sfxPitch : 1,
        sfxVol: prev.sfxVol != null ? prev.sfxVol : 1,
        sfxEcho: prev.sfxEcho || 0,
        sfxWeight: prev.sfxWeight || 0,
      }));
    };

    root.onclick = (ev) => {
      ensurePreviewAudioUnlocked();
      // 点击时间轴轨道直接跳帧定位
      const tlWrap = ev && ev.target && typeof ev.target.closest === 'function' ? ev.target.closest('[data-fxc-tlscrub]') : null;
      if (tlWrap && typeof tlWrap.getBoundingClientRect === 'function') {
        const rect = tlWrap.getBoundingClientRect();
        if (rect.width > 4) {
          const frac = clamp((ev.clientX - rect.left) / rect.width, 0, 1);
          const idx = Number(tlWrap.getAttribute('data-fxc-tlscrub'));
          if (Number.isFinite(idx) && idx !== _selLayerIdx) { _selLayerIdx = idx; renderComposerModal(); }
          previewRecipe(_draft, { miniOnly: true, paused: true, atT: frac });
          return;
        }
      }
      const t = ev && ev.target && typeof ev.target.closest === 'function' ? ev.target.closest('[data-fxc-act]') : null;
      if (!t) { if (ev && ev.target === root) closeComposerModal(); return; }
      const act = t.getAttribute('data-fxc-act');
      const v = t.getAttribute('data-v');
      if (act === 'close') { closeComposerModal(); return; }
      if (act === 'toggle-wide') {
        const curM = getEffectiveLayoutMode();
        setLayoutMode(curM === 'wide' ? 'compact' : 'wide');
        renderComposerModal();
        previewRecipe(_abCompareOriginal ? _basePresetSnapshot : _draft, { miniOnly: true });
        return;
      }
      if (act === 'toggle-full') {
        const curM = getEffectiveLayoutMode();
        setLayoutMode(curM === 'full' ? 'wide' : 'full');
        renderComposerModal();
        previewRecipe(_abCompareOriginal ? _basePresetSnapshot : _draft, { miniOnly: true });
        return;
      }
      if (act === 'toggle-expert') {
        _expertMode = !_expertMode;
        if (!_expertMode) { _mode = 'quick'; _presetMixMode = false; }
        try { if (typeof localStorage !== 'undefined') localStorage.setItem(FXC_EXPERT_MODE_KEY, _expertMode ? '1' : '0'); } catch (_) {}
        _toastText = _expertMode ? '🛠 已开启专家模式：展开进阶时间轴、底层原子参数与分享源码' : '🌱 已切回新手精简模式：仅保留皮肤/配色/爽点与3秒试放沙盒';
        renderComposerModal();
        return;
      }
      if (act === 'sandbox-cast') {
        syncFormToDraft();
        _abCompareOriginal = false;
        _previewPaused = false;
        const est = estimateSandboxNumbers(_draft);
        _toastText = `🎯 试放完成：预估伤害 ${est.totalDmg} · 破势 -${est.poiseBreak} · 回槽 +${est.gaugeGain}%`;
        renderComposerModal();
        previewRecipe(_draft, { miniOnly: true });
        return;
      }
      if (act === 'sandbox-cycle-fx') {
        syncFormToDraft();
        pushUndoSnapshot();
        const curIdx = STYLE_FILTERS.findIndex(x => x.id === (_draft.styleFilter || 'none'));
        const nextF = STYLE_FILTERS[(curIdx + 1) % STYLE_FILTERS.length];
        _draft.styleFilter = nextF.id;
        _abCompareOriginal = false;
        _toastText = `✨ 已当场切换光效：${nextF.label}`;
        renderComposerModal();
        previewRecipe(_draft, { miniOnly: true });
        return;
      }
      if (act === 'sandbox-boost-shake') {
        syncFormToDraft();
        pushUndoSnapshot();
        const curS = Math.round(Number(_draft.shakePower) || 0);
        if (curS < 8) {
          _draft.shakePower = 10; _draft.camCue = 'zoom_hit'; _draft.hitstopMs = Math.max(60, Number(_draft.hitstopMs) || 0);
          _toastText = '📳 已加强镜头震动（强度10 + 命中微推）';
        } else if (curS < 14) {
          _draft.shakePower = 15; _draft.camCue = 'letterbox'; _draft.hitstopMs = Math.max(95, Number(_draft.hitstopMs) || 0);
          _toastText = '📳 已拉满镜头震动（强度15 + 黑边切入）';
        } else {
          _draft.shakePower = 5; _draft.camCue = 'none';
          _toastText = '📳 已复位标准震动（强度5 · 原镜头）';
        }
        _abCompareOriginal = false;
        renderComposerModal();
        previewRecipe(_draft, { miniOnly: true });
        return;
      }
      if (act === 'toggle-guide') {
        _guideOpen = !_guideOpen;
        try { if (typeof localStorage !== 'undefined') localStorage.setItem(FXC_GUIDE_DISMISSED_KEY, _guideOpen ? '0' : '1'); } catch (_) {}
        renderComposerModal();
        return;
      }
      if (act === 'dismiss-guide') {
        _guideOpen = false;
        try { if (typeof localStorage !== 'undefined') localStorage.setItem(FXC_GUIDE_DISMISSED_KEY, '1'); } catch (_) {}
        renderComposerModal();
        return;
      }
      syncFormToDraft();
      if (act === 'mode') {
        _tapRecording = false;
        _tapBeats = [];
        _mode = v === 'pro' ? 'pro' : 'quick';
        renderComposerModal();
      } else if (act === 'preset-cat') {
        _presetCat = v || '全部';
        renderComposerModal();
      } else if (act === 'atom-cat') {
        _atomCat = v || '全部';
        renderComposerModal();
      } else if (act === 'toggle-audio') {
        const bfx = getBoardFx();
        const globalMuted = !!(bfx && typeof bfx.isAudioMuted === 'function' && bfx.isAudioMuted());
        if (globalMuted) {
          _previewAudio = true;
          try {
            if (P && P.localStorage) { P.localStorage.setItem('nj_battle_muted', '0'); P.localStorage.setItem('nj_battle_sfx', '1'); }
            if (typeof localStorage !== 'undefined') { localStorage.setItem('nj_battle_muted', '0'); localStorage.setItem('nj_battle_sfx', '1'); }
          } catch (_) {}
          if (bfx && typeof bfx.syncAudioMute === 'function') bfx.syncAudioMute();
          ensurePreviewAudioUnlocked();
          _toastText = '🔊 已开启战盘与预览音效并解锁音频引擎';
        } else {
          _previewAudio = !_previewAudio;
          if (_previewAudio) ensurePreviewAudioUnlocked();
          _toastText = _previewAudio ? '🔊 已开启预览音效' : '🔇 已静音预览音效';
        }
        renderComposerModal();
        if (_previewAudio) previewRecipe(_abCompareOriginal ? _basePresetSnapshot : _draft, { miniOnly: true });
      } else if (act === 'toggle-loop') {
        _tapRecording = false;
        _tapBeats = [];
        _previewLoop = !_previewLoop;
        renderComposerModal();
        previewRecipe(_abCompareOriginal ? _basePresetSnapshot : _draft, { miniOnly: true });
      } else if (act === 'toggle-bg') {
        _previewLight = !_previewLight;
        renderComposerModal();
        previewRecipe(_abCompareOriginal ? _basePresetSnapshot : _draft, { miniOnly: true, paused: _previewPaused, atT: _previewPaused ? _previewT : undefined });
      } else if (act === 'toggle-ab') {
        _abCompareOriginal = !_abCompareOriginal;
        _toastText = _abCompareOriginal ? '⇄ A/B 对比中：当前预览为「原版 A」（未覆盖你的改版）' : '⇄ 已切回「改版 B」预览';
        renderComposerModal();
        previewRecipe(_abCompareOriginal ? _basePresetSnapshot : _draft, { miniOnly: true });
      } else if (act === 'unify-bindings-style') {
        const cnt = unifyBindingsStyle(_draft);
        _toastText = cnt ? `🎨 已将当前画风/运镜/音效修饰一键统一应用到 ${cnt} 条已启用绑定` : '暂无已启用的绑定招式可统一换皮';
        renderComposerModal();
      } else if (act === 'tap-tempo') {
        if (!_tapRecording) {
          _tapRecording = true;
          _tapBeats = [];
          _abCompareOriginal = false;
          _toastText = '🥁 打拍录制中：随预览画面连续点击「轻点打拍」，播完自动写入节拍';
          renderComposerModal();
          previewRecipe(_draft, { miniOnly: true, noLoop: true, onComplete: () => finishTapTempoRecording() });
        } else {
          if (_tapBeats.length < MAX_HITS) {
            const stamp = +clamp(_previewT, 0.08, 0.94).toFixed(2);
            _tapBeats.push(stamp);
            const bfx = getBoardFx();
            if (bfx && typeof bfx.playSfx === 'function') {
              playStyledSfx(bfx.playSfx, _draft.hitSfx || 'manga_taiko', _draft, 0);
            }
            const tb = doc.getElementById('njb-fxc-tap-btn');
            if (tb) tb.textContent = `🥁 轻点打拍(${_tapBeats.length})`;
          }
          if (_tapBeats.length >= MAX_HITS) finishTapTempoRecording();
        }
      } else if (act === 'tap-stop') {
        finishTapTempoRecording();
      } else if (act === 'toggle-slow') {
        _tapRecording = false;
        _tapBeats = [];
        _previewSlow = !_previewSlow;
        renderComposerModal();
        previewRecipe(_abCompareOriginal ? _basePresetSnapshot : _draft, { miniOnly: true });
      } else if (act === 'blank') {
        pushUndoSnapshot();
        _draft = sanitizeRecipe({
          name: _draftKeyword ? `${_draftKeyword} · 自创` : '空白二创特效',
          dur: 860, primary: _draft.primary, secondary: _draft.secondary,
          startSfx: 'slash_light', hitSfx: 'slash_heavy', hits: [0.48], hitstopMs: 55, shakePower: 8, flashAlpha: 0.14,
          layers: [{ kind: 'energy_gather', t0: 0.0, t1: 0.42, anchor: 'caster', color: 'primary', ease: 'inExpo', scale: 1.0, count: 14, angle: 0 }],
        });
        _mode = 'pro';
        _atomCat = '基础通用';
        _selLayerIdx = 0;
        syncQuickStateFromRecipe(_draft);
        _toastText = '🆕 已切为空白起手，点选「基础通用」积木即可自由叠层';
        renderComposerModal();
        previewRecipe(_draft, { miniOnly: true });
      } else if (act === 'swap-colors') {
        applyGlobalSkin({ primary: _draft.secondary, secondary: _draft.primary });
        syncQuickStateFromRecipe(_draft);
        _toastText = '⇄ 已互换全局主色与辅色';
        renderComposerModal();
        previewRecipe(_draft, { miniOnly: true });
      } else if (act === 'undo') {
        if (undoDraft()) { syncQuickStateFromRecipe(_draft); _toastText = '↩ 已撤销上一步修改'; renderComposerModal(); previewRecipe(_draft, { miniOnly: true }); }
      } else if (act === 'reset') {
        resetDraftToBase();
        syncQuickStateFromRecipe(_draft);
        _toastText = '↺ 已一键还原为当前母版默认参数';
        renderComposerModal();
        previewRecipe(_draft, { miniOnly: true });
      } else if (act === 'skin-pal') {
        const p = PHASE_SKIN_CHIPS.find(x => x.id === v);
        if (p) {
          applyGlobalSkin({ primary: p.c1, secondary: p.c2 });
          syncQuickStateFromRecipe(_draft);
          _toastText = `🎨 已全局染色为「${p.label}」`;
          renderComposerModal();
          previewRecipe(_draft, { miniOnly: true });
        }
      } else if (act === 'skin-tempo') {
        applyGlobalSkin({ tempoScale: Number(v) });
        _toastText = `⏱ 已调整全局节奏倍率至 ${v}x（${_draft.dur}ms）`;
        renderComposerModal();
        previewRecipe(_draft, { miniOnly: true });
      } else if (act === 'style-filter') {
        const nextF = VALID_STYLE_FILTERS.has(v) ? v : 'none';
        pushUndoSnapshot();
        _draft = sanitizeRecipe(Object.assign({}, _draft, { styleFilter: nextF }));
        const fltObj = STYLE_FILTERS.find(x => x.id === nextF);
        _toastText = `🖌 已切换画风滤镜：${fltObj ? fltObj.label : '原色'}`;
        renderComposerModal();
        previewRecipe(_draft, { miniOnly: true });
      } else if (act === 'build-storyboard') {
        pushUndoSnapshot();
        _draft = buildStoryboardRecipe();
        _selLayerIdx = 0;
        syncQuickStateFromRecipe(_draft);
        _toastText = `🎬 已按四段分镜生成 ${_draft.layers.length} 层特效并自动对齐 ${_draft.hits.length} 段命中点`;
        renderComposerModal();
        previewRecipe(_draft);
      } else if (act === 'auto-align-hits') {
        pushUndoSnapshot();
        _draft = autoAlignHits(_draft);
        _toastText = `🎯 已自动吸附命中节拍：[${_draft.hits.join(', ')}]`;
        renderComposerModal();
        previewRecipe(_draft, { miniOnly: true });
      } else if (act === 'audition-layer-sfx') {
        const bfx = getBoardFx();
        const lObj = _draft.layers[Number(v)];
        if (bfx && typeof bfx.playSfx === 'function' && lObj && lObj.sfx) playStyledSfx(bfx.playSfx, lObj.sfx, _draft, 0);
      } else if (act === 'set-layer-text') {
        if (_draft.layers[_selLayerIdx]) {
          pushUndoSnapshot();
          _draft.layers[_selLayerIdx].text = String(v || '').trim().slice(0, 18);
          _draft.layers[_selLayerIdx] = sanitizeLayer(_draft.layers[_selLayerIdx]);
          renderComposerModal();
          previewRecipe(_draft, { miniOnly: true });
        }
      } else if (act === 'audition-sfx') {
        const bfx = getBoardFx();
        const sid = v === 's2' ? _draft.hitSfx : _draft.startSfx;
        if (bfx && typeof bfx.playSfx === 'function' && sid) playStyledSfx(bfx.playSfx, sid, _draft, 0);
      } else if (act === 'audition-sfx-pair') {
        const bfx = getBoardFx();
        if (bfx && typeof bfx.playSfx === 'function') {
          if (_draft.startSfx) playStyledSfx(bfx.playSfx, _draft.startSfx, _draft, 0);
          if (_draft.hitSfx) {
            const gapMs = Math.round(clamp((_draft.dur || 820) * ((_draft.hits && _draft.hits[0]) || 0.35), 120, 650));
            playStyledSfx(bfx.playSfx, _draft.hitSfx, _draft, gapMs);
          }
        }
      } else if (act === 'save-sfx-pack') {
        syncFormToDraft();
        const saved = saveUserSfxPack(`⭐ ${_draft.name}`, _draft);
        _toastText = `⭐ 已保存可复用音效组「${saved.label}」（可在音效组下拉随时复用）`;
        renderComposerModal();
      } else if (act === 'auto-bind-hero') {
        const liveSkills = readCurrentCharacterSkills();
        const targets = liveSkills.filter(s => s.group === 'hero' || s.group === 'ensemble');
        const unbound = targets.filter(s => !_bindings.some(b => b.keyword === s.name));
        if (!targets.length) {
          _toastText = '未检测到当前主角招式，请先进入战盘或确保角色卡已写入招式';
          renderComposerModal();
        } else if (!unbound.length) {
          _toastText = `✨ 主角 ${targets.length} 个招式已全部绑定，无需重复导入`;
          renderComposerModal();
        } else {
          let firstBound = null;
          unbound.forEach(sk => {
            const rec = matchBestPresetForSkill(sk);
            const res = bindRecipeToSkill(sk.name, rec, undefined, { skipSync: true });
            if (res.ok && !firstBound) firstBound = res.binding;
          });
          saveBindings();
          syncBindingsToBoardFx();
          if (firstBound) {
            _draftKeyword = firstBound.keyword;
            _draft = sanitizeRecipe(firstBound.recipe);
            _basePresetSnapshot = sanitizeRecipe(_draft);
            syncQuickStateFromRecipe(_draft);
          }
          _toastText = `✨ 已为主角自动配效并绑定 ${unbound.length} 个招式（已同步战盘特效）`;
          renderComposerModal();
          previewRecipe(_draft);
        }
      } else if (act === 'pick-skill') {
        pushUndoSnapshot();
        _draftKeyword = v || '';
        const skMeta = charSkills.find(s => s.name === _draftKeyword) || { name: _draftKeyword };
        const existing = _bindings.find(b => b.keyword === _draftKeyword);
        _draft = existing ? sanitizeRecipe(existing.recipe) : matchBestPresetForSkill(skMeta);
        _basePresetSnapshot = sanitizeRecipe(_draft);
        syncQuickStateFromRecipe(_draft);
        _toastText = existing ? `🎯 已载入「${_draftKeyword}」现有绑定` : `🎯 已选中「${_draftKeyword}」并按相性/槽位自动配效`;
        renderComposerModal();
        previewRecipe(_draft);
      } else if (act === 'semantic') {
        pushUndoSnapshot();
        const skMeta = charSkills.find(s => s.name === _draftKeyword.trim()) || { name: _draftKeyword || _draft.name };
        _draft = matchBestPresetForSkill(skMeta);
        _basePresetSnapshot = sanitizeRecipe(_draft);
        syncQuickStateFromRecipe(_draft);
        _toastText = `已按「${skMeta.name}」语义速配（${_draft.layers.length}层 / ${_draft.hits.length}段节拍）`;
        renderComposerModal();
        previewRecipe(_draft);
      } else if (act === 'random') {
        pushUndoSnapshot();
        _draft = rollRandomRecipe(_draftKeyword);
        syncQuickStateFromRecipe(_draft);
        _toastText = `🎲 已掷出灵感配方「${_draft.name}」`;
        renderComposerModal();
        previewRecipe(_draft);
      } else if (act === 'q-shape') {
        _quickState.shape = v; applyQuickState(); renderComposerModal(); previewRecipe(_draft);
      } else if (act === 'q-pal') {
        _quickState.pal = v; applyQuickState(); renderComposerModal(); previewRecipe(_draft);
      } else if (act === 'q-rhy') {
        _quickState.rhythm = v; applyQuickState(); renderComposerModal(); previewRecipe(_draft);
      } else if (act === 'q-ext') {
        const i = _quickState.extras.indexOf(v);
        if (i >= 0) _quickState.extras.splice(i, 1); else _quickState.extras.push(v);
        applyQuickState(); renderComposerModal(); previewRecipe(_draft);
      } else if (act === 'toggle-preset-mix') {
        _presetMixMode = !_presetMixMode;
        _toastText = _presetMixMode ? '🧩 已切为「叠入混搭」：点母版将追加图层而非清空' : '🔀 已切为「覆盖载入」';
        renderComposerModal();
      } else if (act === 'save-user-tpl') {
        syncFormToDraft();
        const saved = saveUserTemplate(_draft);
        _toastText = `⭐ 已存入我的模板「${saved.name}」（可在招牌母版随时复用或叠入混搭）`;
        renderComposerModal();
      } else if (act === 'del-user-tpl') {
        if (deleteUserTemplate(v)) _toastText = `已移除自用模板「${v}」`;
        renderComposerModal();
      } else if (act === 'user-tpl') {
        const p = _userTemplates[Number(v)];
        if (p) {
          if (_presetMixMode) {
            const added = mixPresetIntoDraft(p);
            _toastText = added ? `🧩 已将「${p.name}」的 ${added} 层叠入当前草稿` : `已达防卡顿上限（最多 ${MAX_LAYERS} 层）`;
          } else {
            pushUndoSnapshot();
            _draft = sanitizeRecipe(p);
            _basePresetSnapshot = sanitizeRecipe(_draft);
            syncQuickStateFromRecipe(_draft);
            _toastText = `⭐ 已载入自用模板「${_draft.name}」`;
          }
        }
        renderComposerModal(); previewRecipe(_draft);
      } else if (act === 'preset') {
        const p = STARTER_PRESETS[Number(v)];
        if (p) {
          if (_presetMixMode) {
            const added = mixPresetIntoDraft(p);
            _toastText = added ? `🧩 已将母版「${p.name}」的 ${added} 层叠入当前草稿` : `已达防卡顿上限（最多 ${MAX_LAYERS} 层）`;
          } else {
            pushUndoSnapshot(); _draft = sanitizeRecipe(p); _basePresetSnapshot = sanitizeRecipe(_draft); syncQuickStateFromRecipe(_draft); _toastText = `已载入母版「${_draft.name}」`;
          }
        }
        renderComposerModal(); previewRecipe(_draft);
      } else if (act === 'sel-layer') {
        _selLayerIdx = Number(v); renderComposerModal();
      } else if (act === 'add-layer') {
        if (_draft.layers.length >= MAX_LAYERS) _toastText = `已达防卡顿上限（最多 ${MAX_LAYERS} 层）`;
        else { pushUndoSnapshot(); _draft.layers.push(sanitizeLayer({ kind: v, t0: 0.15, t1: 0.85, count: 18 })); _selLayerIdx = _draft.layers.length - 1; _toastText = ''; }
        renderComposerModal();
        previewRecipe(_draft, { miniOnly: true });
      } else if (act === 'solo-layer') {
        const idx = Number(v);
        if (_draft.layers[idx]) {
          _selLayerIdx = idx;
          const soloLayer = Object.assign({}, _draft.layers[idx], { muted: false });
          const soloRecipe = sanitizeRecipe(Object.assign({}, _draft, { layers: [soloLayer] }));
          _toastText = `🎯 正在独播第 #${idx + 1} 层`;
          renderComposerModal();
          previewRecipe(soloRecipe, { miniOnly: true });
        }
      } else if (act === 'reset-offset') {
        const idx = Number(v);
        if (_draft.layers[idx]) {
          pushUndoSnapshot();
          delete _draft.layers[idx].ox;
          delete _draft.layers[idx].oy;
          renderComposerModal();
          previewRecipe(_draft, { miniOnly: true });
        }
      } else if (act === 'copy-layer') {
        const idx = Number(v);
        if (_draft.layers[idx]) {
          copyLayersToClipboard([_draft.layers[idx]]);
          _toastText = `📋 已复制第 #${idx + 1} 层到跨配方剪贴板`;
          renderComposerModal();
        }
      } else if (act === 'copy-all-layers') {
        const n = copyLayersToClipboard(_draft.layers);
        _toastText = n ? `📋 已复制当前全部 ${n} 层到跨配方剪贴板` : '暂无可复制图层';
        renderComposerModal();
      } else if (act === 'paste-layers') {
        const n = pasteLayersFromClipboard();
        _toastText = n ? `📥 已从剪贴板贴入 ${n} 层` : (_layerClipboard.length ? `已达防卡顿上限（最多 ${MAX_LAYERS} 层）` : '剪贴板为空');
        renderComposerModal();
        if (n) previewRecipe(_draft, { miniOnly: true });
      } else if (act === 'shift-all-time') {
        if (shiftAllLayersTime(Number(v))) {
          _toastText = Number(v) < 0 ? '⏪ 已整体前移全部图层时间轴' : '⏩ 已整体后移全部图层时间轴';
          renderComposerModal();
          previewRecipe(_draft, { miniOnly: true });
        }
      } else if (act === 'clear-tint') {
        const idx = Number(v);
        if (_draft.layers[idx]) {
          pushUndoSnapshot();
          delete _draft.layers[idx].tint;
          renderComposerModal();
          previewRecipe(_draft, { miniOnly: true });
        }
      } else if (act === 'mute-layer') {
        const idx = Number(v);
        if (_draft.layers[idx]) {
          pushUndoSnapshot();
          _draft.layers[idx].muted = !_draft.layers[idx].muted;
          renderComposerModal();
          previewRecipe(_draft, { miniOnly: true });
        }
      } else if (act === 'move-up' || act === 'move-down') {
        const idx = Number(v);
        const dst = act === 'move-up' ? idx - 1 : idx + 1;
        if (_draft.layers[idx] && _draft.layers[dst]) {
          pushUndoSnapshot();
          const tmp = _draft.layers[idx];
          _draft.layers[idx] = _draft.layers[dst];
          _draft.layers[dst] = tmp;
          _selLayerIdx = dst;
          renderComposerModal();
          previewRecipe(_draft, { miniOnly: true });
        }
      } else if (act === 'layer-span') {
        const parts = String(v || '').split(',').map(Number);
        if (_draft.layers[_selLayerIdx] && parts.length === 2 && Number.isFinite(parts[0]) && Number.isFinite(parts[1])) {
          pushUndoSnapshot();
          _draft.layers[_selLayerIdx].t0 = parts[0];
          _draft.layers[_selLayerIdx].t1 = parts[1];
          _draft.layers[_selLayerIdx] = sanitizeLayer(_draft.layers[_selLayerIdx]);
          renderComposerModal();
          previewRecipe(_draft, { miniOnly: true });
        }
      } else if (act === 'dup-layer') {
        if (!duplicateLayer(Number(v))) _toastText = `已达防卡顿上限（最多 ${MAX_LAYERS} 层）`;
        else _toastText = '已复制该图层';
        renderComposerModal();
        previewRecipe(_draft, { miniOnly: true });
      } else if (act === 'del-layer') {
        if (_draft.layers.length > 1) { pushUndoSnapshot(); _draft.layers.splice(Number(v), 1); _selLayerIdx = Math.max(0, _selLayerIdx - 1); }
        renderComposerModal();
        previewRecipe(_draft, { miniOnly: true });
      } else if (act === 'toggle-bind') {
        const st = toggleBindingEnabled(v);
        _toastText = st ? '🔊 已启用该技能绑定' : '🔇 已临时静音该技能绑定';
        renderComposerModal();
      } else if (act === 'preview') {
        previewRecipe(_abCompareOriginal ? _basePresetSnapshot : _draft);
      } else if (act === 'bind') {
        syncFormToDraft();
        const res = bindRecipeToSkill(_draftKeyword || _draft.name, _draft);
        _toastText = res.ok ? `已绑定「${res.binding.keyword}」，战斗出招时自动生效` : res.error;
        renderComposerModal();
      } else if (act === 'export' || act === 'export-card' || act === 'export-pack' || act === 'export-pack-card') {
        const isPackAct = act === 'export-pack' || act === 'export-pack-card';
        const code = isPackAct ? encodePackCode(_bindings, _draftKeyword || '角色特效合集') : encodeShareCode(_draft);
        if (!code) { _toastText = '请先至少绑定 1 条技能特效再导出合集包'; renderComposerModal(); return; }
        const outText = act === 'export-card'
          ? formatShareCard(_draft, code)
          : (act === 'export-pack-card' ? formatPackCard(_bindings, _draftKeyword || '角色特效合集', code) : code);
        try { if (P.navigator && P.navigator.clipboard && P.navigator.clipboard.writeText) P.navigator.clipboard.writeText(outText); } catch (e) {}
        _toastText = (act === 'export-card' || act === 'export-pack-card')
          ? `🪪 ${isPackAct ? '角色合集名片' : '带名片分享文本'}已复制（${outText.length} 字符，可直接发群整段粘贴导入）`
          : `${isPackAct ? '角色合集包 NJFXP1' : '短分享码 NJFX2'} 已生成（${code.length} 字符）`;
        renderComposerModal();
        const inp2 = doc.getElementById('njb-fxc-code');
        if (inp2) inp2.value = outText;
      } else if (act === 'share-workshop') {
        const recipe = sanitizeRecipe(_draft);
        const shareCode = encodeShareCode(recipe);
        const title = String(_draftKeyword || recipe.name || '自定义技能特效').trim();
        const flt = STYLE_FILTERS.find(x => x.id === (recipe.styleFilter || 'none'));
        const cam = CAM_CUES.find(x => x.id === (recipe.camCue || 'none'));
        const aoe = AOE_MODES.find(x => x.id === (recipe.aoeMode || 'single'));
        const tags = [`${recipe.layers.length}层`, `${recipe.hits.length}段打击`, `${recipe.dur}ms`];
        if (flt && flt.id !== 'none') tags.push(flt.label);
        if (cam && cam.id !== 'none') tags.push(cam.label);
        if (aoe && aoe.id !== 'single') tags.push(aoe.label);
        const summary = `【拼好效 · ${title}】${tags.join(' · ')}`;
        const draft = { type: 'fx', title, summary, payload: { shareCode, recipe } };
        let topWin = P;
        try { if (typeof window !== 'undefined' && window.top) topWin = window.top; } catch (e) {}
        const ws = (topWin && topWin.NoahWorkshop)
          || (P && P.NoahWorkshop)
          || (typeof window !== 'undefined' && window.NoahWorkshop)
          || null;
        let opened = false;
        try {
          if (ws && typeof ws.openPublishWithDraft === 'function') {
            ws.openPublishWithDraft(draft);
            opened = true;
          } else if (ws && topWin && typeof topWin.dispatchEvent === 'function' && typeof topWin.CustomEvent === 'function') {
            topWin.dispatchEvent(new topWin.CustomEvent('noah:workshop:open-publish', { detail: draft }));
            opened = true;
          }
        } catch (e) {}
        if (opened) {
          _toastText = `🚀 已打开创意工坊并预填「${title}」特效发布草稿`;
          renderComposerModal();
        } else {
          try {
            if (topWin && typeof topWin.dispatchEvent === 'function' && typeof topWin.CustomEvent === 'function') {
              topWin.dispatchEvent(new topWin.CustomEvent('noah:workshop:open-publish', { detail: draft }));
            }
          } catch (e) {}
          try {
            const nav = (topWin && topWin.navigator) || (P && P.navigator) || (typeof navigator !== 'undefined' ? navigator : null);
            if (nav && nav.clipboard && nav.clipboard.writeText) nav.clipboard.writeText(shareCode);
          } catch (e) {}
          _toastText = `📋 创意工坊未挂载，已降级复制 NJFX2 分享码（${shareCode.length} 字符），可稍后粘贴发布`;
          renderComposerModal();
          const inpWs = doc.getElementById('njb-fxc-code');
          if (inpWs) inpWs.value = shareCode;
        }
      } else if (act === 'export-png') {
        try {
          const r = sanitizeRecipe(_draft);
          const code = encodeShareCode(r);
          const cardText = formatShareCard(r, code);
          try { if (P.navigator && P.navigator.clipboard && P.navigator.clipboard.writeText) P.navigator.clipboard.writeText(cardText); } catch (e) {}
          const cv = doc.createElement('canvas');
          cv.width = 960;
          cv.height = 540;
          const g = cv.getContext('2d');
          const bg = g.createLinearGradient(0, 0, 960, 540);
          bg.addColorStop(0, '#070c18');
          bg.addColorStop(0.55, '#111b33');
          bg.addColorStop(1, '#090e1c');
          g.fillStyle = bg;
          g.fillRect(0, 0, 960, 540);
          g.strokeStyle = 'rgba(212, 175, 99, 0.55)';
          g.lineWidth = 2;
          g.strokeRect(18, 18, 924, 504);
          g.strokeStyle = 'rgba(148, 163, 184, 0.22)';
          g.lineWidth = 1;
          g.strokeRect(26, 26, 908, 488);
          // 左侧截取当前靶场预览画布
          const stageBox = { x: 44, y: 88, w: 430, h: 320 };
          g.fillStyle = '#040710';
          g.fillRect(stageBox.x, stageBox.y, stageBox.w, stageBox.h);
          const liveCv = doc.getElementById('njb-fxc-cv');
          if (liveCv && liveCv.width > 0 && liveCv.height > 0) {
            try { g.drawImage(liveCv, stageBox.x, stageBox.y, stageBox.w, stageBox.h); } catch (e) {}
          } else {
            const rad = g.createRadialGradient(stageBox.x + 215, stageBox.y + 160, 14, stageBox.x + 215, stageBox.y + 160, 160);
            rad.addColorStop(0, 'rgba(212,175,99,0.45)');
            rad.addColorStop(1, 'rgba(15,23,42,0)');
            g.fillStyle = rad;
            g.fillRect(stageBox.x, stageBox.y, stageBox.w, stageBox.h);
          }
          g.strokeStyle = 'rgba(212, 175, 99, 0.42)';
          g.strokeRect(stageBox.x, stageBox.y, stageBox.w, stageBox.h);
          // 顶栏标题
          g.fillStyle = '#d4af63';
          g.font = '700 13px "Segoe UI", "PingFang SC", sans-serif';
          g.fillText('NOAH CHORD · 拼好效招式特效配方卡', 44, 58);
          g.fillStyle = 'rgba(226, 232, 240, 0.65)';
          g.textAlign = 'right';
          g.fillText(new Date().toISOString().slice(0, 10), 916, 58);
          g.textAlign = 'left';
          // 右侧配方信息
          const rx = 502;
          g.fillStyle = '#f8fafc';
          g.font = '800 28px "Noto Serif SC", "Songti SC", Georgia, serif';
          g.fillText((r.name || '未命名特效').slice(0, 16), rx, 128);
          g.fillStyle = '#93c5fd';
          g.font = '600 15px "Segoe UI", "PingFang SC", sans-serif';
          g.fillText('绑定招式：' + ((_draftKeyword || r.name || '通用').slice(0, 22)), rx, 162);
          const flt = STYLE_FILTERS.find(x => x.id === (r.styleFilter || 'none'));
          const cam = CAM_CUES.find(x => x.id === (r.camCue || 'none'));
          const aoe = AOE_SHAPES.find(x => x.id === (r.aoeShape || 'single'));
          const metaLines = [
            `叠加层数：${(r.layers || []).length} 层程序化原语`,
            `风格滤镜：${flt ? flt.label : '默认'}`,
            `镜头运镜：${cam ? cam.label : '标准'}`,
            `作用范围：${aoe ? aoe.label : '单体'}`,
            `音效配置：${r.startSfx || '默认'} → ${r.hitSfx || '命中'}`
          ];
          g.fillStyle = '#cbd5e1';
          g.font = '500 14px "Segoe UI", "PingFang SC", sans-serif';
          metaLines.forEach((ln, idx) => { g.fillText('✦ ' + ln, rx, 206 + idx * 30); });
          // 图层配色色标
          const layers = Array.isArray(r.layers) ? r.layers.slice(0, 6) : [];
          layers.forEach((ly, idx) => {
            const cx = rx + idx * 66;
            const cy = 372;
            g.fillStyle = ly.color || '#60a5fa';
            g.beginPath();
            g.arc(cx + 12, cy + 12, 10, 0, Math.PI * 2);
            g.fill();
            g.strokeStyle = 'rgba(255,255,255,0.45)';
            g.stroke();
          });
          // 底部 NJFX2 分享码条
          g.fillStyle = 'rgba(2, 6, 23, 0.85)';
          g.fillRect(44, 434, 872, 62);
          g.strokeStyle = 'rgba(212, 175, 99, 0.35)';
          g.strokeRect(44, 434, 872, 62);
          g.fillStyle = '#fde68a';
          g.font = '700 12px monospace';
          g.fillText('SHARE CODE (已同步复制至剪贴板，整段粘贴即可在拼好效导入):', 60, 456);
          g.fillStyle = '#e2e8f0';
          g.font = '500 12px monospace';
          const shortDisplay = code.length > 106 ? (code.slice(0, 103) + '...') : code;
          g.fillText(shortDisplay, 60, 480);
          const url = cv.toDataURL('image/png');
          const a = doc.createElement('a');
          a.href = url;
          a.download = `诺亚拼好效_${(r.name || 'recipe').replace(/[\\/:*?"<>|]/g, '_')}.png`;
          doc.body.appendChild(a);
          a.click();
          a.remove();
          _toastText = `🖼 已生成「${r.name}」配方分享图 PNG 并复制 NJFX2 名片码`;
        } catch (e) {
          _toastText = '配方图生成失败：' + (e && e.message ? e.message : 'Canvas 异常');
        }
        renderComposerModal();
      } else if (act === 'import') {
        const inp = doc.getElementById('njb-fxc-code');
        const res = decodeShareCode(inp ? inp.value : '');
        if (!res.ok) { _toastText = res.error; renderComposerModal(); }
        else if (res.isPack) {
          _pendingPack = { packName: res.packName, items: res.items, conflictMode: 'overwrite' };
          _toastText = `解析到合集包「${res.packName}」，请勾选并选择同名处理方式`;
          renderComposerModal();
        } else {
          _draft = res.recipe;
          syncQuickStateFromRecipe(_draft);
          _toastText = `导入成功（${res.format}）：「${_draft.name}」（${_draft.layers.length}层）`;
          renderComposerModal(); previewRecipe(_draft);
        }
      } else if (act === 'pack-play' && _pendingPack) {
        const it = _pendingPack.items[Number(v)];
        if (it) previewRecipe(it.recipe);
      } else if (act === 'pack-cancel') {
        _pendingPack = null; _toastText = '已取消合集包导入'; renderComposerModal();
      } else if (act === 'pack-confirm' && _pendingPack) {
        const r = importPackBindings(_pendingPack.items, _pendingPack.conflictMode);
        _pendingPack = null;
        _toastText = `合集导入完成：成功 ${r.imported}，跳过 ${r.skipped}，重命名 ${r.renamed}`;
        renderComposerModal();
      } else if (act === 'load-bind') {
        const b = _bindings.find(x => x.id === v);
        if (b) { _draftKeyword = b.keyword; _draft = sanitizeRecipe(b.recipe); _basePresetSnapshot = sanitizeRecipe(_draft); syncQuickStateFromRecipe(_draft); _toastText = `正在编辑「${b.keyword}」`; }
        renderComposerModal();
      } else if (act === 'play-bind') {
        const b = _bindings.find(x => x.id === v);
        if (b) previewRecipe(b.recipe);
      } else if (act === 'del-bind') {
        removeBinding(v); _toastText = '已解除该技能绑定'; renderComposerModal();
      }
    };
    return root;
  }

  function openComposerModal(prefillSkillName) {
    _abCompareOriginal = false;
    _tapRecording = false;
    _tapBeats = [];
    let openToast = '';
    if (prefillSkillName && typeof prefillSkillName === 'object' && prefillSkillName.shareCode) {
      const dec = decodeShareCode(prefillSkillName.shareCode);
      if (dec.ok && !dec.isPack && dec.recipe) {
        _draft = sanitizeRecipe(dec.recipe);
        _basePresetSnapshot = sanitizeRecipe(_draft);
        _draftKeyword = String(prefillSkillName.keyword || _draft.name || '').trim();
        syncQuickStateFromRecipe(_draft);
        openToast = `📥 已从分享码载入「${_draft.name}」（${_draft.layers.length}层），可直接二创改色或绑定`;
      }
    } else if (prefillSkillName && typeof prefillSkillName === 'object' && (prefillSkillName.remixId || prefillSkillName.remixName)) {
      const rawId = String(prefillSkillName.remixId || '').replace(/^preset:/, '').trim();
      const rawName = String(prefillSkillName.remixName || rawId || '自定义招式').trim();
      const hitPreset = rawId ? STARTER_PRESETS.find(p => p && (p.id === rawId || p.name === rawName)) : null;
      const hitBind = _bindings.find(b => b && (b.keyword === rawName || b.keyword === rawId));
      const baseRec = hitBind
        ? sanitizeRecipe(hitBind.recipe)
        : (hitPreset ? sanitizeRecipe(hitPreset) : matchBestPresetForSkill({ name: rawName }));
      _draft = sanitizeRecipe(Object.assign({}, baseRec, { name: rawName.slice(0, 24) }));
      _basePresetSnapshot = sanitizeRecipe(_draft);
      _draftKeyword = String(prefillSkillName.keyword || rawName).trim();
      if (prefillSkillName.mode === 'pro' || prefillSkillName.mode === 'quick') _mode = prefillSkillName.mode;
      else _mode = 'pro';
      syncQuickStateFromRecipe(_draft);
      openToast = `🔧 已拆解「${rawName}」入坊（${_draft.layers.length}层），可直接魔改图层、运镜与音效`;
    } else if (prefillSkillName && typeof prefillSkillName === 'string') {
      _draftKeyword = prefillSkillName.trim();
      const existing = _bindings.find(b => b.keyword === _draftKeyword);
      if (existing) {
        _draft = sanitizeRecipe(existing.recipe);
        _basePresetSnapshot = sanitizeRecipe(_draft);
      } else if (_draftKeyword) {
        const skMeta = readCurrentCharacterSkills().find(s => s.name === _draftKeyword) || { name: _draftKeyword };
        _draft = matchBestPresetForSkill(skMeta);
        _basePresetSnapshot = sanitizeRecipe(_draft);
      }
    }
    syncQuickStateFromRecipe(_draft);
    _toastText = openToast;
    const el = renderComposerModal();
    previewRecipe(_draft);
    return el;
  }

  function registerDefaultBlindspotRecipes() {
    mergeExternalExtensions();
    const bfx = getBoardFx();
    if (!bfx || typeof bfx.registerBoardVfxRecipe !== 'function') return false;
    const qinglianPreset = STARTER_PRESETS.find(p => p && p.id === 'cn_qinglian_sword');
    const defaults = [
      {
        id: 'wuxia_ink_slash',
        recipe: {
          name: '水墨剑气斩', dur: 880, primary: '#10b981', secondary: '#fef08a',
          startSfx: 'blade_unsheathe_flash', hitSfx: 'slash_heavy', hits: [0.30, 0.66], hitstopMs: 65, shakePower: 10, flashAlpha: 0.2,
          layers: [
            { kind: 'afterimage', t0: 0.0, t1: 0.42, anchor: 'from_to', color: 'primary', ease: 'outExpo', scale: 1.05, count: 4, angle: 0 },
            { kind: 'ink_slash', t0: 0.16, t1: 0.82, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.32, count: 16, angle: -18 },
            { kind: 'sword_wave', t0: 0.36, t1: 0.90, anchor: 'from_to', color: 'secondary', ease: 'outExpo', scale: 1.2, count: 18, angle: 16 },
            { kind: 'burst', t0: 0.62, t1: 1.0, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.1, count: 20, angle: 0 },
          ],
        },
      },
      {
        id: 'cn_qinglian_sword',
        recipe: qinglianPreset || {
          name: '青莲剑阵 · 万剑归宗', dur: 1140, primary: '#10b981', secondary: '#d1fae5',
          startSfx: 'magic_chime', hitSfx: 'blade_unsheathe_flash', hits: [0.26, 0.50, 0.74, 0.90], hitstopMs: 85, shakePower: 12, flashAlpha: 0.24,
          layers: [
            { kind: 'ink_slash', t0: 0.10, t1: 0.66, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.35, count: 16, angle: -15 },
            { kind: 'blade_rain', t0: 0.18, t1: 0.94, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.4, count: 32, angle: 20 },
            { kind: 'petal_storm', t0: 0.42, t1: 1.0, anchor: 'screen', color: 'secondary', ease: 'outExpo', scale: 1.2, count: 22, angle: 10 },
          ],
        },
      },
      {
        id: 'bagua_palm_strike',
        recipe: {
          name: '八卦太极掌', dur: 920, primary: '#10b981', secondary: '#fef08a',
          startSfx: 'magic_chime', hitSfx: 'quake_thud', hits: [0.34, 0.70], hitstopMs: 70, shakePower: 11, flashAlpha: 0.18,
          layers: [
            { kind: 'charge_sigil', t0: 0.0, t1: 0.40, anchor: 'caster', color: 'primary', ease: 'inExpo', scale: 1.05, count: 10, angle: 0 },
            { kind: 'bagua_palm', t0: 0.16, t1: 0.94, anchor: 'target', color: 'primary', ease: 'outBack', scale: 1.28, count: 8, angle: 0 },
            { kind: 'ring', t0: 0.52, t1: 0.98, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.3, count: 16, angle: 0 },
          ],
        },
      },
      {
        id: 'blood_demon_lotus',
        recipe: {
          name: '血鬼术 · 赤莲裂爆', dur: 1020, primary: '#dc2626', secondary: '#fca5a5',
          startSfx: 'gap_tear_rift', hitSfx: 'ult_impact', hits: [0.28, 0.58, 0.84], hitstopMs: 75, shakePower: 12, flashAlpha: 0.22,
          layers: [
            { kind: 'fate_thread', t0: 0.0, t1: 0.68, anchor: 'from_to', color: 'primary', ease: 'inOutQuint', scale: 1.15, count: 10, angle: 0 },
            { kind: 'blood_lotus', t0: 0.22, t1: 0.96, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.3, count: 12, angle: 0 },
            { kind: 'burst', t0: 0.56, t1: 1.0, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.2, count: 24, angle: 0 },
          ],
        },
      },
      {
        id: 'gunfire_barrage',
        recipe: {
          name: '战术火力齐射', dur: 860, primary: '#f97316', secondary: '#fef08a',
          startSfx: 'gun_burst', hitSfx: 'ult_impact', hits: [0.26, 0.50, 0.76], hitstopMs: 55, shakePower: 10, flashAlpha: 0.16,
          layers: [
            { kind: 'crosshair_lock', t0: 0.0, t1: 0.56, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.18, count: 8, angle: 0 },
            { kind: 'muzzle_tracers', t0: 0.18, t1: 0.88, anchor: 'from_to', color: 'primary', ease: 'linear', scale: 1.15, count: 10, angle: 0 },
            { kind: 'burst', t0: 0.48, t1: 0.98, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.15, count: 22, angle: 0 },
          ],
        },
      },
      {
        id: 'barrier_rune_array',
        recipe: {
          name: '六角结界符阵', dur: 980, primary: '#38bdf8', secondary: '#fef08a',
          startSfx: 'magic_chime', hitSfx: 'buff_bell', hits: [0.46, 0.78], hitstopMs: 50, shakePower: 7, flashAlpha: 0.14,
          layers: [
            { kind: 'hex_barrier', t0: 0.0, t1: 0.90, anchor: 'caster', color: 'primary', ease: 'outBack', scale: 1.22, count: 7, angle: 0 },
            { kind: 'rune_array', t0: 0.14, t1: 0.96, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.24, count: 8, angle: 0 },
            { kind: 'ring', t0: 0.48, t1: 0.98, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.15, count: 14, angle: 0 },
          ],
        },
      },
      {
        id: 'chrono_gear_clock',
        recipe: {
          name: '发条时停钟盘', dur: 1100, primary: '#d97706', secondary: '#fef3c7',
          startSfx: 'clock_chime_freeze', hitSfx: 'ult_impact', hits: [0.44, 0.80], hitstopMs: 85, shakePower: 11, flashAlpha: 0.2,
          layers: [
            { kind: 'timestop', t0: 0.0, t1: 0.65, anchor: 'screen', color: 'primary', ease: 'inOutQuint', scale: 1.0, count: 12, angle: 0 },
            { kind: 'gear_clock', t0: 0.08, t1: 0.96, anchor: 'target', color: 'primary', ease: 'outBack', scale: 1.32, count: 12, angle: 0 },
            { kind: 'ring', t0: 0.50, t1: 0.98, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.25, count: 16, angle: 0 },
          ],
        },
      },
      {
        id: 'mirror_space_shatter',
        recipe: {
          name: '镜界空间碎裂', dur: 1020, primary: '#38bdf8', secondary: '#e0f2fe',
          startSfx: 'gap_tear_rift', hitSfx: 'ice_crystal_shatter', hits: [0.36, 0.74], hitstopMs: 80, shakePower: 12, flashAlpha: 0.22,
          layers: [
            { kind: 'rift', t0: 0.06, t1: 0.70, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.25, count: 14, angle: -22 },
            { kind: 'mirror_shatter', t0: 0.16, t1: 0.98, anchor: 'target', color: 'primary', ease: 'outExpo', scale: 1.3, count: 18, angle: 0 },
            { kind: 'burst', t0: 0.60, t1: 1.0, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.15, count: 20, angle: 0 },
          ],
        },
      },
      {
        id: 'summon_phantom_echo',
        recipe: {
          name: '式神唤灵幻影', dur: 960, primary: '#8b5cf6', secondary: '#e0e7ff',
          startSfx: 'magic_chime', hitSfx: 'slash_heavy', hits: [0.34, 0.72], hitstopMs: 65, shakePower: 9, flashAlpha: 0.18,
          layers: [
            { kind: 'charge_sigil', t0: 0.0, t1: 0.48, anchor: 'caster', color: 'primary', ease: 'inExpo', scale: 1.15, count: 12, angle: 0 },
            { kind: 'phantom_echo', t0: 0.16, t1: 0.94, anchor: 'from_to', color: 'primary', ease: 'outExpo', scale: 1.22, count: 8, angle: 0 },
            { kind: 'ring', t0: 0.50, t1: 0.98, anchor: 'target', color: 'secondary', ease: 'outExpo', scale: 1.2, count: 14, angle: 0 },
          ],
        },
      },
    ];
    [
      'fx_mystic_death_lines', 'fx_reality_marble', 'fx_excalibur_pillar', 'fx_singularity_collapse',
      'fx_matrix_breach', 'fx_sonic_resonance', 'fx_thorn_bind', 'fx_venom_spores',
      'fx_meteor_shower', 'fx_soul_chain_pierce', 'fx_phantom_butterfly', 'fx_crimson_tsukuyomi',
    ].forEach(pid => {
      const p = STARTER_PRESETS.find(x => x && x.id === pid);
      if (p) defaults.push({ id: pid, recipe: p });
    });
    defaults.forEach(item => {
      try {
        if (item && item.id && item.recipe && item.recipe.name) {
          _registeredRecipeLabels[item.id] = String(item.recipe.name);
        }
        const compiled = compileRecipeToDrawFn(item.recipe);
        bfx.registerBoardVfxRecipe(item.id, compiled.fn, compiled.juice);
      } catch (e) {}
    });
    return true;
  }

  const _registeredRecipeLabels = Object.create(null);

  function _hexToCnColor(hex) {
    const m = String(hex || '').trim().match(/^#?([0-9a-f]{6})$/i);
    if (!m) return '';
    const r = parseInt(m[1].slice(0, 2), 16) / 255;
    const g = parseInt(m[1].slice(2, 4), 16) / 255;
    const b = parseInt(m[1].slice(4, 6), 16) / 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
    const l = (max + min) / 2;
    if (d < 0.12) return l > 0.82 ? '银白' : (l < 0.22 ? '幽暗墨黑' : '冷灰');
    let h = max === r ? ((g - b) / d + (g < b ? 6 : 0)) : (max === g ? ((b - r) / d + 2) : ((r - g) / d + 4));
    h *= 60;
    if (h < 18 || h >= 342) return '炽红';
    if (h < 42) return '烈焰橙';
    if (h < 68) return '辉金';
    if (h < 155) return '翠绿';
    if (h < 195) return '冰青';
    if (h < 252) return '苍蓝';
    if (h < 296) return '紫电';
    return '绛紫';
  }

  function describeSkillFx(skillName) {
    const nm = String(skillName || '').trim();
    if (!nm) return '';
    let recipe = null;
    if (Array.isArray(_bindings)) {
      const hit = _bindings.find(b => b && b.enabled !== false && (b.skill === nm || nm.includes(b.skill) || b.skill.includes(nm)));
      if (hit && hit.recipe) recipe = sanitizeRecipe(hit.recipe);
    }
    if (!recipe && typeof matchBestPresetForSkill === 'function') {
      try {
        const matched = matchBestPresetForSkill(nm);
        if (matched && matched.recipe) recipe = sanitizeRecipe(matched.recipe);
      } catch (e) {}
    }
    if (!recipe) return '';
    const color = _hexToCnColor(recipe.primary) || '流光';
    const firstKind = (recipe.layers && recipe.layers[0] && recipe.layers[0].kind) || 'slash';
    const shapeMap = {
      slash: '弧光横贯视野',
      beam: '光束贯空轰落',
      ring: '冲击环波扩散',
      burst: '星芒炸裂四散',
      bolt: '电弧骤然劈落',
      petal: '花瓣与光尘漫天飞舞',
      star: '星辉交错绽放',
      wave: '音浪与气场席卷',
    };
    const shapeTxt = shapeMap[firstKind] || '光影轨迹掠过';
    const camMap = { letterbox: '黑边电影特写', zoom_hit: '慢镜微推', dash_pan: '高速甩镜' };
    const camTxt = camMap[recipe.camCue] || '';
    const decalMap = { scorch: '焦黑灼痕', shard: '碎冰晶屑', crack: '斩裂地痕', rune: '残余符印', rift: '虚空裂纹' };
    const decalTxt = decalMap[recipe.decalKind] || '';
    const segs = [color + shapeTxt];
    if (camTxt) segs.push(camTxt);
    if (decalTxt) segs.push('地面留下一道' + decalTxt);
    return segs.join('，');
  }

  function getRecipeLabel(id) {
    const key = String(id || '').replace(/^preset:/, '').trim();
    if (!key) return '';
    if (_registeredRecipeLabels[key]) return _registeredRecipeLabels[key];
    const preset = STARTER_PRESETS.find(p => p && p.id === key);
    if (preset && preset.name) return String(preset.name);
    if (key.indexOf('custom_njfx_') === 0) {
      const bid = key.slice('custom_njfx_'.length);
      const bind = _bindings.find(b => b && b.id === bid);
      if (bind) return '🎨 ' + String(bind.keyword || (bind.recipe && bind.recipe.name) || bid);
    }
    return '';
  }

  _bindings = loadBindings();
  registerDefaultBlindspotRecipes();
  syncBindingsToBoardFx();

  const composerApi = {
    version: VERSION,
    LIMITS: { MAX_LAYERS, MAX_HITS, MIN_DUR, MAX_DUR, MAX_PARTICLES, NO_SHADOW_BLUR: true, MAX_UNDO },
    LAYER_KINDS,
    STYLE_FILTERS,
    CAM_CUES,
    HIT_REACTS,
    DECAL_KINDS,
    AOE_MODES,
    EASE_OPTIONS,
    SFX_OPTIONS,
    SFX_PACKS,
    PHASE_SKIN_CHIPS,
    STARTER_PRESETS,
    EXTRA_KEYWORDS,
    autoAlignHits,
    formatShareCard,
    formatPackCard,
    unifyBindingsStyle,
    registerAtom,
    registerPreset,
    registerKeyword,
    registerPalette,
    registerSfx,
    registerSfxRecipe,
    registerSfxPack,
    saveUserSfxPack,
    deleteUserSfxPack,
    listUserSfxPacks: () => _userSfxPacks.slice(),
    saveUserTemplate,
    deleteUserTemplate,
    listUserTemplates: () => _userTemplates.slice(),
    copyLayersToClipboard,
    pasteLayersFromClipboard,
    mixPresetIntoDraft,
    syncExtensions: mergeExternalExtensions,
    applyEase,
    sanitizeRecipe,
    buildQuickRecipeFromKeyword,
    matchBestPresetForSkill,
    syncQuickStateFromRecipe,
    rollRandomRecipe,
    compileRecipeToDrawFn,
    encodeShareCode,
    encodePackCode,
    decodeShareCode,
    bindRecipeToSkill,
    importPackBindings,
    removeBinding,
    toggleBindingEnabled,
    setUnitsProvider,
    readCurrentCharacterSkills,
    applyGlobalSkin,
    pushUndoSnapshot,
    undoDraft,
    resetDraftToBase,
    duplicateLayer,
    getDraft: () => sanitizeRecipe(_draft),
    getUndoCount: () => _undoStack.length,
    listBindings: () => _bindings.slice(),
    syncBindingsToBoardFx,
    previewRecipe,
    openModal: openComposerModal,
    closeModal: closeComposerModal,
    getRecipeLabel,
    describeSkillFx,
    estimateSandboxNumbers,
    isExpertMode: () => _expertMode,
    setExpertMode: (on) => {
      _expertMode = !!on;
      if (!_expertMode) { _mode = 'quick'; _presetMixMode = false; }
      try { if (typeof localStorage !== 'undefined') localStorage.setItem(FXC_EXPERT_MODE_KEY, _expertMode ? '1' : '0'); } catch (_) {}
      if (doc && doc.getElementById('njb-fx-composer-modal')) renderComposerModal();
      return _expertMode;
    },
    registerGuideTip,
    unregisterGuideTip,
  };

  if (P && typeof P === 'object') {
    P.ChordFxComposer = composerApi;
    P.__njOpenFxComposer = openComposerModal;
  }
  if (typeof window !== 'undefined' && window !== P) {
    window.ChordFxComposer = composerApi;
    window.__njOpenFxComposer = openComposerModal;
  }
})();

// === [2.5D HIGH-CONTRAST + AOE + BRIDGE] (566 lines) ===
;(function initPinhaoxiaoLegacy25DBridge() {
  'use strict';
/**
 * Pinhaoxiao 2.5D Workbench High-Contrast & #phx-wb-root Style Patch.
 * Cures SillyTavern black-on-black inputs/selects/options (14.8:1 contrast, 0 backdrop-filter, 0 shadowBlur).
 * phx* prefix | <=120 lines | 0 empty catch.
 */

const PHX_WB_STYLE_ID = 'phx-wb-root-style';
const PHX_WB_ROOT_ID = 'phx-wb-root';
const PHX_LEGACY_MODAL_ID = 'njb-fx-composer-modal';

const R = `#${PHX_WB_ROOT_ID}`;
const M = `${R} #${PHX_LEGACY_MODAL_ID}`;

const PHX_WB_HIGH_CONTRAST_CSS = [
  `${R}{position:fixed !important;inset:0 !important;z-index:2147483647 !important;`
    + 'pointer-events:none !important;color-scheme:dark !important;color:#F2EDE0 !important;}',
  `${M}{pointer-events:auto !important;z-index:2147483647 !important;`
    + 'background:rgba(6,9,16,0.92) !important;color-scheme:dark !important;color:#F2EDE0 !important;}',
  `${M} .fxc-box{background:#0E131B !important;color:#F2EDE0 !important;`
    + 'border:1px solid rgba(212,175,55,0.48) !important;box-shadow:0 20px 48px rgba(0,0,0,0.72) !important;}',
  `${M} .fxc-hd,${M} .fxc-ft{background:#121824 !important;`
    + 'border-color:rgba(212,175,55,0.28) !important;color:#F2EDE0 !important;}',
  `${M} .fxc-title{color:#F5DF96 !important;font-weight:700 !important;}`,
  `${M} .fxc-lbl{color:#B8C4D8 !important;}`,
  `${M} input,${M} select,${M} textarea,${R} input,${R} select,${R} textarea{`
    + 'background:#141A24 !important;background-color:#141A24 !important;'
    + 'color:#F2EDE0 !important;-webkit-text-fill-color:#F2EDE0 !important;color-scheme:dark !important;'
    + 'border:1px solid rgba(212,175,55,0.45) !important;border-radius:6px !important;'
    + 'box-shadow:none !important;opacity:1 !important;caret-color:#E5C158 !important;}',
  `${M} input[type="range"],${R} input[type="range"]{background:transparent !important;`
    + 'background-color:transparent !important;border:none !important;accent-color:#D4AF37 !important;padding:0 !important;}',
  `${M} input[type="color"],${R} input[type="color"]{padding:1px 2px !important;`
    + 'min-width:28px !important;height:26px !important;cursor:pointer !important;}',
  `${M} input:focus,${M} select:focus,${M} textarea:focus{background-color:#1A2332 !important;`
    + 'border-color:#E5C158 !important;outline:1px solid rgba(229,193,88,0.48) !important;}',
  `${M} ::placeholder,${R} ::placeholder{color:#8E9CB2 !important;-webkit-text-fill-color:#8E9CB2 !important;opacity:1 !important;}`,
  `${M} select option,${M} select optgroup,${R} select option,${R} select optgroup{`
    + 'background:#141A24 !important;background-color:#141A24 !important;'
    + 'color:#F2EDE0 !important;-webkit-text-fill-color:#F2EDE0 !important;}',
  `${M} .fxc-btn{background:#1B2434 !important;color:#F2EDE0 !important;`
    + '-webkit-text-fill-color:#F2EDE0 !important;border:1px solid rgba(212,175,55,0.36) !important;}',
  `${M} .fxc-btn:hover{background:#253247 !important;border-color:#E5C158 !important;}`,
  `${M} .fxc-btn-pri{background:#C89B3C !important;color:#0E131B !important;`
    + '-webkit-text-fill-color:#0E131B !important;border-color:#E5C158 !important;font-weight:700 !important;}',
  `${M} .fxc-btn-ok{background:#157A6E !important;color:#F2EDE0 !important;`
    + '-webkit-text-fill-color:#F2EDE0 !important;border-color:#2DD4BF !important;}',
  `${M} .fxc-btn-del{background:rgba(153,27,27,0.74) !important;color:#FECACA !important;`
    + '-webkit-text-fill-color:#FECACA !important;border-color:rgba(248,113,113,0.55) !important;}',
  `${M} .fxc-chip,${M} .fxc-tab{background:#17202E !important;color:#D8E1EE !important;`
    + '-webkit-text-fill-color:#D8E1EE !important;border:1px solid rgba(212,175,55,0.3) !important;}',
  `${M} .fxc-chip.on,${M} .fxc-tab.on{background:#D4AF37 !important;color:#0E131B !important;`
    + '-webkit-text-fill-color:#0E131B !important;border-color:#F5DF96 !important;font-weight:700 !important;}',
  `${M} .fxc-drawer,${M} .fxc-guide{background:#121926 !important;`
    + 'border:1px solid rgba(212,175,55,0.36) !important;color:#F2EDE0 !important;}',
  `${M} .fxc-tl-row{background:#161F2E !important;color:#F2EDE0 !important;border:1px solid rgba(148,163,184,0.24) !important;}`,
  `${M} .fxc-tl-row.sel{background:#1E2A3F !important;border-color:#E5C158 !important;}`,
  `${M} .fxc-scroll-chip{gap:6px !important;padding:4px 2px !important;}`,
  `${M} .fxc-toast{background:rgba(212,175,55,0.16) !important;color:#F5DF96 !important;border:1px solid rgba(212,175,55,0.36) !important;}`,
].join('\n');
function phxEnsureHighContrastStyle(doc) {
  if (!doc || !doc.head || typeof doc.createElement !== 'function') return null;
  let st = doc.getElementById(PHX_WB_STYLE_ID);
  if (!st) {
    st = doc.createElement('style');
    st.id = PHX_WB_STYLE_ID;
    doc.head.appendChild(st);
  }
  if (st.textContent !== PHX_WB_HIGH_CONTRAST_CSS) {
    st.textContent = PHX_WB_HIGH_CONTRAST_CSS;
  }
  return st;
}
function phxWrapComposerInWbRoot(doc) {
  if (!doc || !doc.body || typeof doc.getElementById !== 'function') return null;
  phxEnsureHighContrastStyle(doc);
  const modal = doc.getElementById(PHX_LEGACY_MODAL_ID);
  if (!modal) return null;
  let root = doc.getElementById(PHX_WB_ROOT_ID);
  if (!root) {
    root = doc.createElement('div');
    root.id = PHX_WB_ROOT_ID;
    root.setAttribute('data-phx-wb', '1');
    doc.body.appendChild(root);
  }
  if (modal.parentNode !== root) {
    root.appendChild(modal);
  }
  if (!root.__phxObs && typeof MutationObserver === 'function') {
    const obs = new MutationObserver(() => {
      if (!root.querySelector(`#${PHX_LEGACY_MODAL_ID}`)) {
        try { obs.disconnect(); } catch (err) { void err; }
        root.__phxObs = null;
        if (root.parentNode) root.parentNode.removeChild(root);
      }
    });
    obs.observe(root, { childList: true });
    root.__phxObs = obs;
  }
  return root;
}
function phxCleanupWbRoot(doc) {
  if (!doc || typeof doc.getElementById !== 'function') return;
  const root = doc.getElementById(PHX_WB_ROOT_ID);
  if (!root) return;
  if (root.__phxObs && typeof root.__phxObs.disconnect === 'function') {
    try { root.__phxObs.disconnect(); } catch (err) { void err; }
    root.__phxObs = null;
  }
  if (root.parentNode) root.parentNode.removeChild(root);
}

/**
 * phx_aoe_25d.js — Full-board 2.5D AOE cell resolver & 2.5D nudge vector wrapper for Pinhaoxiao 2.0.
 * phx* prefix | <=140 lines | 0 shadowBlur | 0 empty catch | Zero edits to 1D 07w/07v/07u.
 */
function phxResolveAoeCells25D(baseIdx, aoeMode, boardW = 8, boardH = 6, opts = {}) {
  const bw = Math.max(1, Number(boardW) || 8);
  const bh = Math.max(1, Number(boardH) || 6);
  const maxCells = bw * bh;
  const normList = (arr) => {
    const out = [], seen = new Set();
    for (let i = 0; i < arr.length; i += 1) {
      const it = arr[i];
      let n = null;
      if (typeof it === 'number' && Number.isFinite(it)) n = Math.trunc(it);
      else if (it && typeof it === 'object' && Number.isFinite(Number(it.x)) && Number.isFinite(Number(it.y))) {
        n = Math.trunc(Number(it.y)) * bw + Math.trunc(Number(it.x));
      } else if (typeof it === 'string') {
        const s = it.trim();
        if (/^\d+$/.test(s)) {
          n = Number(s);
        } else {
          const m = /^(-?\d+)\s*,\s*(-?\d+)$/.exec(s);
          if (m) {
            const cx = Number(m[1]);
            const cy = Number(m[2]);
            if (cx >= 0 && cx < bw && cy >= 0 && cy < bh) n = cy * bw + cx;
          }
        }
      }
      if (n != null && n >= 0 && n < maxCells && !seen.has(n)) { seen.add(n); out.push(n); }
    }
    return out;
  };
  const explicit = Array.isArray(opts.toCells) ? opts.toCells : (Array.isArray(opts.affectedCells) ? opts.affectedCells : null);
  if (explicit && explicit.length) {
    const valid = normList(explicit);
    if (valid.length) return valid;
  }
  const base = Math.max(0, Math.min(maxCells - 1, Math.trunc(Number(baseIdx) || 0)));
  const bx = base % bw, by = Math.floor(base / bw);
  const mode = String(aoeMode || opts.aoeShape || 'single').toLowerCase();
  const rad = Math.max(1, Math.min(4, Number(opts.aoeRadius) || 1));
  const push = (out, seen, x, y) => {
    if (x < 0 || x >= bw || y < 0 || y >= bh) return;
    const idx = y * bw + x;
    if (!seen.has(idx)) { seen.add(idx); out.push(idx); }
  };
  const out = [], seen = new Set();
  if (mode === 'adjacent') {
    push(out, seen, bx, by);
    push(out, seen, bx - 1, by); push(out, seen, bx + 1, by);
    push(out, seen, bx, by - 1); push(out, seen, bx, by + 1);
    if (opts.diagonal) {
      push(out, seen, bx - 1, by - 1); push(out, seen, bx + 1, by - 1);
      push(out, seen, bx - 1, by + 1); push(out, seen, bx + 1, by + 1);
    }
    return out;
  }
  if (mode === 'row') { for (let x = 0; x < bw; x += 1) push(out, seen, x, by); return out; }
  if (mode === 'col' || mode === 'column' || mode === 'line') { for (let y = 0; y < bh; y += 1) push(out, seen, bx, y); return out; }
  if (mode === 'cross') {
    push(out, seen, bx, by);
    for (let d = 1; d <= rad; d += 1) {
      push(out, seen, bx - d, by); push(out, seen, bx + d, by);
      push(out, seen, bx, by - d); push(out, seen, bx, by + d);
    }
    return out;
  }
  if (mode === 'ring') {
    for (let dy = -rad; dy <= rad; dy += 1) {
      for (let dx = -rad; dx <= rad; dx += 1) if (Math.max(Math.abs(dx), Math.abs(dy)) === rad) push(out, seen, bx + dx, by + dy);
    }
    return out.length ? out : [base];
  }
  if (mode === 'square') {
    for (let dy = -rad; dy <= rad; dy += 1) for (let dx = -rad; dx <= rad; dx += 1) push(out, seen, bx + dx, by + dy);
    return out;
  }
  if (mode === 'cone') {
    const fIdx = Number.isFinite(Number(opts.fromIdx)) ? Math.trunc(Number(opts.fromIdx)) : base;
    const fx = fIdx % bw, fy = Math.floor(fIdx / bw);
    const sx = Math.sign(bx - fx) || 1, sy = Math.sign(by - fy);
    push(out, seen, bx, by); push(out, seen, bx + sx, by + sy);
    if (sx !== 0 && sy === 0) { push(out, seen, bx + sx, by - 1); push(out, seen, bx + sx, by + 1); }
    else if (sy !== 0 && sx === 0) { push(out, seen, bx - 1, by + sy); push(out, seen, bx + 1, by + sy); }
    else { push(out, seen, bx + sx, by); push(out, seen, bx, by + sy); }
    return out;
  }
  if (mode === 'all') {
    if (Array.isArray(opts.enemyCells) && opts.enemyCells.length) {
      const valid = normList(opts.enemyCells);
      if (valid.length) return valid;
    }
    for (let y = 0; y < bh; y += 1) for (let x = 0; x < bw; x += 1) push(out, seen, x, y);
    return out;
  }
  return [base];
}
function phxWrapCompile25D(composer) {
  if (!composer || typeof composer.compileRecipeToDrawFn !== 'function' || composer.__phx25dWrapped) return;
  const rawCompile = composer.compileRecipeToDrawFn.bind(composer);
  composer.compileRecipeToDrawFn = (recipe) => {
    const rawDraw = rawCompile(recipe);
    if (typeof rawDraw !== 'function') return rawDraw;
    const aoeMode = (recipe && (recipe.aoeMode || recipe.aoeShape)) || 'single';
    const wrapped = (ctx, boardApi, t, opts) => {
      let cache = opts && typeof opts === 'object' ? opts.__phxAoeCache : null;
      if (!cache || cache.boardApi !== boardApi || cache.aoeMode !== aoeMode) {
        const safeOpts = opts && typeof opts === 'object' ? { ...opts } : {};
        const sz = boardApi && typeof boardApi.getBoardSize === 'function' ? boardApi.getBoardSize() : null;
        const bw = Math.max(1, Number((sz && (sz.cols || sz.boardW)) || safeOpts.boardW) || 8);
        const bh = Math.max(1, Number((sz && (sz.rows || sz.boardH)) || safeOpts.boardH) || 6);
        const baseIdx = safeOpts.toIdx ?? safeOpts.targetIdx ?? safeOpts.toCell ?? safeOpts.cellIdx ?? 0;
        safeOpts.toCells = phxResolveAoeCells25D(baseIdx, safeOpts.aoeMode || safeOpts.aoeShape || aoeMode, bw, bh, safeOpts);
        safeOpts.boardW = bw; safeOpts.boardH = bh;
        let apiUse = boardApi;
        if (boardApi && typeof boardApi === 'object' && typeof boardApi.nudgeUnit === 'function' && typeof boardApi.getCellRect === 'function') {
          const fR = boardApi.getCellRect(safeOpts.fromIdx ?? safeOpts.fromCell ?? 0);
          const tR = boardApi.getCellRect(baseIdx);
          let ux = 1, uy = 0;
          if (fR && tR) {
            const vx = (tR.cx || 0) - (fR.cx || 0), vy = (tR.cy || 0) - (fR.cy || 0), len = Math.hypot(vx, vy);
            if (len > 0.01) { ux = vx / len; uy = vy / len; }
          }
          apiUse = Object.create(boardApi);
          apiUse.nudgeUnit = (cellOrId, dx, dy, ms) => {
            const nx = Number(dx) || 0, ny = Number(dy) || 0;
            if (Math.abs(ny) < 0.01 && Math.abs(nx) > 0.01) {
              const sign = nx >= 0 ? 1 : -1, mag = Math.abs(nx);
              return boardApi.nudgeUnit(cellOrId, ux * mag * sign, uy * mag * sign, ms);
            }
            return boardApi.nudgeUnit(cellOrId, nx, ny, ms);
          };
        }
        cache = { boardApi, aoeMode, safeOpts, apiUse };
        if (opts && typeof opts === 'object') opts.__phxAoeCache = cache;
      }
      return rawDraw(ctx, cache.apiUse, t, cache.safeOpts);
    };
    wrapped.defaultDuration = rawDraw.defaultDuration;
    wrapped.juiceProfile = rawDraw.juiceProfile;
    wrapped.__phx25dWrapped = true;
    return wrapped;
  };
  composer.__phx25dWrapped = true;
}

/**
 * Pinhaoxiao 2.5D Legacy Bridge: mounts 1D full 07w+07v+07u (13,719L) onto ChordBus25D & ChordBoardFx.
 * phx* prefix | <=220 lines | 0 shadowBlur | 0 empty catch | 100% 1D localStorage & NJFX1/2/P1 compatible.
 */

const PHX_BUS_KEY = 'ChordBus25D';
const PHX_PLUGIN_ID = 'pinhaoxiao-25d';
const PHX_PLUGIN_VER = '2.1-legacy-full';
const PHX_UNIFIED_BIND_KEY = 'nj_custom_vfx_bindings_v1';
const PHX_UNIFIED_TPL_KEY = 'nj_custom_vfx_user_tpls_v1';
const PHX_OLD25_BIND_KEY = 'nj25d_phx_skill_bindings_v1';
const PHX_OLD25_TPL_KEY = 'nj25d_phx_user_presets_v1';

function phxMigrateLegacy25DStorage(host) {
  const ls = (host && host.localStorage) || (typeof localStorage !== 'undefined' ? localStorage : null);
  if (!ls) return;
  const mergeKey = (oldKey, dstKey, idField) => {
    try {
      const rawOld = ls.getItem(oldKey);
      if (!rawOld) return;
      const oldArr = JSON.parse(rawOld);
      if (!Array.isArray(oldArr) || !oldArr.length) return;
      const rawDst = ls.getItem(dstKey);
      const dstArr = rawDst ? JSON.parse(rawDst) : [];
      const merged = Array.isArray(dstArr) ? dstArr.slice() : [];
      const seen = new Set(merged.map((x) => String((x && (x[idField] || x.name || x.keyword)) || '').trim()).filter(Boolean));
      let added = 0;
      for (let i = 0; i < oldArr.length; i += 1) {
        const it = oldArr[i];
        const k = String((it && (it[idField] || it.name || it.keyword)) || '').trim();
        if (!k || seen.has(k)) continue;
        seen.add(k);
        merged.push(it);
        added += 1;
      }
      if (added > 0) ls.setItem(dstKey, JSON.stringify(merged));
    } catch (err) { void err; }
  };
  mergeKey(PHX_OLD25_BIND_KEY, PHX_UNIFIED_BIND_KEY, 'keyword');
  mergeKey(PHX_OLD25_TPL_KEY, PHX_UNIFIED_TPL_KEY, 'name');
}

function phxResolveHost(root) {
  if (root && typeof root === 'object') return root;
  try { if (typeof window !== 'undefined' && window.top && window.top.document) return window.top; } catch (err) { void err; }
  try { if (typeof window !== 'undefined' && window.parent && window.parent !== window && window.parent.document) return window.parent; } catch (err) { void err; }
  return typeof window !== 'undefined' ? window : globalThis;
}

function phxEnsureBoardFxShim(host) {
  const cur = host && host.ChordBoardFx;
  if (cur && typeof cur === 'object' && typeof cur.registerBoardVfxRecipe === 'function') return cur;
  const pending = new Map(), sfxMap = new Map(), pAli = Object.create(null), pRes = [];
  const shim = {
    __phxIsPendingShim: true, __phxPendingRecipes: pending, __phxPendingSfx: sfxMap,
    __phxPendingAliases: pAli, __phxPendingResolvers: pRes,
    registerBoardVfxRecipe(id, fn, meta) { if (id) pending.set(String(id), { id: String(id), fn, meta: meta || {} }); return true; },
    unregisterBoardVfxRecipe(id) { return pending.delete(String(id || '')); },
    getRecipe(id) { return pending.get(String(id || '')) || null; },
    registerAlias(a, t) { if (a && t) pAli[String(a)] = String(t); return true; },
    registerBoardRecipeResolver(id, fn, pr) { if (typeof fn === 'function') pRes.push({ id: String(id || ''), fn, priority: Number(pr) || 50 }); return true; },
    registerSfx(id, fn) { if (id) sfxMap.set(String(id), fn); return true; },
    isAudioMuted() { return false; }, getDprCap() { return 1.5; },
  };
  if (host && typeof host === 'object') host.ChordBoardFx = shim;
  return shim;
}

function phxEnsureBus(host) {
  const existing = host && host[PHX_BUS_KEY];
  if (existing && typeof existing === 'object' && typeof existing.registerPlugin === 'function') return existing;
  const bus = {
    schemaVersion: '25d-bus/1.0', coreReady: false, coreApi: null,
    plugins: new Map(), pendingPlugins: [], errors: [], events: new Map(),
  };
  const activate = (item) => {
    const id = String(item.manifest.id);
    if (typeof item.factory !== 'function') return { ok: false, id, status: 'invalid' };
    try {
      const inst = item.factory(bus.coreApi, bus);
      bus.plugins.set(id, {
        manifest: item.manifest,
        instance: inst && typeof inst === 'object' ? inst : null,
        dispose: inst && typeof inst.dispose === 'function' ? inst.dispose.bind(inst) : null,
        status: 'active',
      });
      return { ok: true, id, status: 'active' };
    } catch (err) {
      bus.errors.push({ tag: `plugin:${id}`, msg: String(err && err.message ? err.message : err), ts: Date.now() });
      bus.plugins.set(id, { manifest: item.manifest, instance: null, dispose: null, status: 'error' });
      return { ok: false, id, status: 'error' };
    }
  };
  bus.unregisterPlugin = (pid) => {
    const id = String(pid || '');
    const prev = bus.plugins.get(id);
    if (prev && typeof prev.dispose === 'function') { try { prev.dispose(); } catch (err) { void err; } }
    const del = bus.plugins.delete(id);
    const idx = bus.pendingPlugins.findIndex((p) => p.manifest && p.manifest.id === id);
    if (idx >= 0) bus.pendingPlugins.splice(idx, 1);
    return del || idx >= 0;
  };
  bus.registerPlugin = (manifest, factory) => {
    const m = manifest && typeof manifest === 'object' ? manifest : { id: String(manifest || '') };
    const id = String(m.id || '').trim();
    if (!id) return { ok: false, id: '', status: 'missing_id' };
    const norm = { id, version: String(m.version || '1.0'), priority: Number.isFinite(m.priority) ? m.priority : 50,
      provides: Array.isArray(m.provides) ? m.provides.slice() : [] };
    if (bus.plugins.has(id) || bus.pendingPlugins.some((p) => p.manifest.id === id)) bus.unregisterPlugin(id);
    const item = { manifest: norm, factory };
    if (bus.coreReady) return activate(item);
    bus.pendingPlugins.push(item);
    return { ok: true, id, status: 'pending' };
  };
  bus.getApi = (pid) => { const r = bus.plugins.get(String(pid || '')); return r && r.status === 'active' ? r.instance : null; };
  bus.on = (name, fn) => {
    const k = String(name || '');
    if (!k || typeof fn !== 'function') return () => {};
    let set = bus.events.get(k);
    if (!set) { set = new Set(); bus.events.set(k, set); }
    set.add(fn);
    return () => { set.delete(fn); };
  };
  bus.emit = (name, detail) => {
    const set = bus.events.get(String(name || ''));
    if (set) set.forEach((fn) => { try { fn(detail, name); } catch (err) { void err; } });
  };
  bus.markCoreReady = (apiObj) => {
    bus.coreApi = Object.freeze(apiObj && typeof apiObj === 'object' ? { ...apiObj } : {});
    bus.coreReady = true;
    const queue = bus.pendingPlugins.splice(0, bus.pendingPlugins.length).sort((a, b) => a.manifest.priority - b.manifest.priority);
    for (const item of queue) activate(item);
    bus.emit('nj25d:bus-ready', { schema: bus.schemaVersion, count: bus.plugins.size });
    return bus;
  };
  if (host && typeof host === 'object') host[PHX_BUS_KEY] = bus;
  return bus;
}

function phxCollectUnique(lists, idKey = 'id') {
  const seen = new Set();
  const out = [];
  for (let i = 0; i < lists.length; i += 1) {
    const arr = lists[i];
    if (!Array.isArray(arr)) continue;
    for (let j = 0; j < arr.length; j += 1) {
      const it = arr[j];
      const key = it && (it[idKey] || it.name || it.label);
      if (!key || seen.has(key)) continue;
      seen.add(key);
      out.push(it);
    }
  }
  return out;
}
function phxBootstrapLegacy25DBridge(options = {}) {
  const P = phxResolveHost(options.hostWin);
  phxMigrateLegacy25DStorage(P);
  phxEnsureBoardFxShim(P);
  const doc = (P && P.document) || (typeof document !== 'undefined' ? document : null);
  if (typeof phxEnsureHighContrastStyle === 'function') phxEnsureHighContrastStyle(doc);
  const composer = (P && P.ChordFxComposer) || (typeof window !== 'undefined' && window.ChordFxComposer) || null;
  phxWrapCompile25D(composer);
  if (composer && typeof composer.syncExtensions === 'function') { try { composer.syncExtensions(); } catch (err) { void err; } }
  if (composer && typeof composer.syncBindingsToBoardFx === 'function') { try { composer.syncBindingsToBoardFx(); } catch (err) { void err; } }

  const rawOpenModal = composer && typeof composer.openModal === 'function' ? composer.openModal : null;
  const rawCloseModal = composer && typeof composer.closeModal === 'function' ? composer.closeModal : null;
  const wrappedOpenModal = (opts) => {
    if (!rawOpenModal) return { ok: false, error: 'composer_missing' };
    const el = rawOpenModal(opts);
    if (typeof phxWrapComposerInWbRoot === 'function') phxWrapComposerInWbRoot(doc);
    return el;
  };
  const wrappedCloseModal = () => {
    const res = rawCloseModal ? rawCloseModal() : { ok: true };
    if (typeof phxCleanupWbRoot === 'function') phxCleanupWbRoot(doc);
    return res;
  };
  if (composer && rawOpenModal) composer.openModal = wrappedOpenModal;
  if (composer && rawCloseModal) composer.closeModal = wrappedCloseModal;

  const bus = phxEnsureBus(P);
  const fxPacks = new Map();
  const unsubs = [];
  let tracksPlayed = 0;

  const listAtoms = () => {
    const base = composer && Array.isArray(composer.LAYER_KINDS)
      ? composer.LAYER_KINDS
      : (composer && Array.isArray(composer.KIND_OPTIONS) ? composer.KIND_OPTIONS : []);
    const ext = Array.isArray(P.__NJ_FX_EXTRA_ATOMS__) ? P.__NJ_FX_EXTRA_ATOMS__ : [];
    return phxCollectUnique([base, ext], 'id');
  };
  const listPresets = () => {
    const base = composer && Array.isArray(composer.STARTER_PRESETS) ? composer.STARTER_PRESETS : [];
    const ext = Array.isArray(P.__NJ_FX_EXTRA_PRESETS__) ? P.__NJ_FX_EXTRA_PRESETS__ : [];
    const tpl = composer && typeof composer.listUserTemplates === 'function' ? composer.listUserTemplates() : [];
    return phxCollectUnique([base, ext, tpl], 'id');
  };
  const listBindings = () => (composer && typeof composer.listBindings === 'function' ? composer.listBindings() : []);

  const importPackBindings = (packOrList, conflictMode) => {
    const mode = (conflictMode === 'skip' || conflictMode === 'rename') ? conflictMode : 'overwrite';
    let list = Array.isArray(packOrList) ? packOrList : [];
    if (typeof packOrList === 'string' && composer && typeof composer.decodeShareCode === 'function') {
      try { const d = composer.decodeShareCode(packOrList);
        if (d && d.ok) list = Array.isArray(d.items) ? d.items : (d.recipe ? [{ keyword: d.recipe.name || 'custom', recipe: d.recipe }] : []); } catch (err) { void err; }
    } else if (packOrList && typeof packOrList === 'object' && !Array.isArray(packOrList)) {
      list = Array.isArray(packOrList.items) ? packOrList.items : (Array.isArray(packOrList.bindings) ? packOrList.bindings : []);
    }
    if (!list.length) return { ok: true, imported: 0, skipped: 0, renamed: 0, total: listBindings().length };
    if (composer && typeof composer.importPackBindings === 'function') {
      const r = composer.importPackBindings(list, mode) || {};
      if (typeof composer.syncBindingsToBoardFx === 'function') { try { composer.syncBindingsToBoardFx(); } catch (err) { void err; } }
      return { ok: true, imported: Number(r.imported) || 0, skipped: Number(r.skipped) || 0, renamed: Number(r.renamed) || 0, total: listBindings().length };
    }
    const ls = (P && P.localStorage) || (typeof localStorage !== 'undefined' ? localStorage : null);
    let cur = [], imported = 0, skipped = 0, renamed = 0;
    try { const raw = ls && ls.getItem(PHX_UNIFIED_BIND_KEY); const a = raw ? JSON.parse(raw) : []; if (Array.isArray(a)) cur = a; } catch (err) { void err; }
    for (let i = 0; i < list.length; i += 1) {
      const it = list[i]; if (!it || it.checked === false || !it.keyword || !it.recipe) continue;
      let kw = String(it.keyword).trim().slice(0, 32); if (!kw) continue;
      const idx = cur.findIndex((b) => b && b.keyword === kw);
      if (idx >= 0 && mode === 'skip') { skipped += 1; continue; }
      if (idx >= 0 && mode === 'rename') { let n = 2; while (cur.some((b) => b && b.keyword === `${kw}_${n}`)) n += 1; kw = `${kw}_${n}`.slice(0, 32); renamed += 1; }
      const entry = { id: (idx >= 0 && mode === 'overwrite' && cur[idx].id) || (`fx_${Date.now().toString(36)}_${i}`),
        keyword: kw, enabled: it.enabled !== false, recipe: it.recipe };
      if (idx >= 0 && mode === 'overwrite') cur[idx] = entry; else cur.unshift(entry);
      imported += 1;
    }
    if (ls) { try { ls.setItem(PHX_UNIFIED_BIND_KEY, JSON.stringify(cur)); } catch (err) { void err; } }
    return { ok: true, imported, skipped, renamed, total: cur.length };
  };

  const phxPlayCompat = (recipeOrEv, opts) => {
    tracksPlayed += 1;
    const bfx = P && P.ChordBoardFx;
    if (bfx && !bfx.__phxIsPendingShim && typeof bfx.play === 'function') {
      try { return bfx.play(recipeOrEv, opts); } catch (err) { void err; }
    }
    if (composer && typeof composer.compileRecipeToDrawFn === 'function' && recipeOrEv && recipeOrEv.layers) {
      try { return { ok: true, compiled: composer.compileRecipeToDrawFn(recipeOrEv) }; } catch (err) { void err; }
    }
    return { ok: true, tracksPlayed };
  };

  const api = {
    version: PHX_PLUGIN_VER,
    pluginId: PHX_PLUGIN_ID,
    legacyComposer: composer,
    storageKeys: { bindings: PHX_UNIFIED_BIND_KEY, presets: PHX_UNIFIED_TPL_KEY },
    openWorkbench: (opts) => wrappedOpenModal(opts),
    closeWorkbench: () => wrappedCloseModal(),
    bindRecipeToSkill: (kw, recipe, opts) => (composer && typeof composer.bindRecipeToSkill === 'function' ? composer.bindRecipeToSkill(kw, recipe, opts) : { ok: false }),
    importPackBindings,
    listBindings,
    listAtoms,
    listPresets,
    getPresets: listPresets,
    encodeShareCode: (r, o) => (composer && typeof composer.encodeShareCode === 'function' ? composer.encodeShareCode(r, o) : ''),
    encodePackCode: (l, n) => (composer && typeof composer.encodePackCode === 'function' ? composer.encodePackCode(l, n) : ''),
    decodeShareCode: (s) => (composer && typeof composer.decodeShareCode === 'function' ? composer.decodeShareCode(s) : { ok: false }),
    sanitizeRecipe: (r) => (composer && typeof composer.sanitizeRecipe === 'function' ? composer.sanitizeRecipe(r) : r),
    resolveAoeCells25D: phxResolveAoeCells25D,
    play: phxPlayCompat,
    getPlayer: () => ({ mount: () => true, unmount: () => {}, play: phxPlayCompat, getStats: () => ({ tracksPlayed }) }),
    registerFxPack: (pack) => {
      const id = pack && String(pack.packId || pack.id || '').trim();
      if (!id) return { ok: false, error: 'missing_pack_id' };
      fxPacks.set(id, pack);
      return { ok: true, packId: id, count: fxPacks.size };
    },
    unregisterFxPack: (id) => fxPacks.delete(String(id || '').trim()),
    listFxPacks: () => Array.from(fxPacks.keys()),
    getStats: () => ({ atoms: listAtoms().length, presets: listPresets().length, bindings: listBindings().length, fxPacks: fxPacks.size, overlay: { tracksPlayed }, legacy: true }),
    dispose: () => {
      while (unsubs.length) { const fn = unsubs.pop(); if (typeof fn === 'function') fn(); }
      fxPacks.clear();
    },
  };

  unsubs.push(bus.on('fx25d:board_fx_ready', () => {
    if (composer && typeof composer.syncBindingsToBoardFx === 'function') {
      try { composer.syncBindingsToBoardFx(); } catch (err) { void err; }
    }
  }));
  unsubs.push(bus.on('fx25d:pack_ready', (ev) => { if (ev && ev.pack) api.registerFxPack(ev.pack); }));

  bus.registerPlugin(
    { id: PHX_PLUGIN_ID, version: PHX_PLUGIN_VER, priority: 20, provides: ['vfx-overlay', 'fx-workbench', 'njfx-codec', 'fx-pack-host'] },
    () => api,
  );

  P.ChordFx25D = api;
  P.ChordFxCompose25D = api;
  P.ChordFxComposer25D = api;
  P.__njOpenFxComposer = wrappedOpenModal;
  bus.emit('fx25d:composer_ready', { composer: api, legacy: true });
  return api;
}

  phxBootstrapLegacy25DBridge();
})();
