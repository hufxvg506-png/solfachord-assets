// @chord-script name="大区 · 高天神原区" order=61 enabled=true info="高天神原区和风双模视觉、状态守护与防刷引擎、四套静态和风演出卡、无棋盘和风交互台与战盘插件"
(() => {
  const P = (() => {
    try { if (window.top && window.top.document && window.top.document.body) return window.top; } catch (e) {}
    try { if (window.parent && window.parent.document && window.parent.document.body) return window.parent; } catch (e) {}
    return window;
  })();
  const HOST_BOOT = P.ChordHost || (P.ChordHost = { __v: 2, _q: [], ready: false, use(fn) { if (typeof fn === 'function') this.ready ? fn(this) : this._q.push(fn); } });
  HOST_BOOT.use(host => {
    if (!host) return;
    try { if (typeof P.__njGaotianDistrictCleanup === 'function') P.__njGaotianDistrictCleanup(); } catch (e) {}
    if (P.__njGaotianDistrictBooted) return;
    P.__njGaotianDistrictBooted = true;
    const doc = P.document;

    /* >>> MODULE: 01_tokens_and_css.js >>> */
// ═══════════════════════════════════════════════════════════════════════════════
// 高天神原区 · 01_tokens_and_css.js
// 视觉标杆：溜涂胡桃木外框 × 绫罗暗金中边 × 越前和纸本纸 / 逢魔黑漆 × 金继 × 苍焰赤灯
// 配色纪律：80% 和纸玄漆留白 / 15% 暗金胡桃青竹结构 / 5% 正朱漆独占主按钮、激活页签与印章
// 性能红线：零磨砂滤镜 / 零投影滤镜 / 零去色滤镜 / 全量 GPU transform 与 opacity 合成层
// 类名前缀：全量 nj-gt-*，支持 host.theme 注册、软键盘折叠与 nj_global_fx_off 零延迟降级
// ═══════════════════════════════════════════════════════════════════════════════

const GAOTIAN_STYLE_ID = 'nj-gaotian-core-style';

const GAOTIAN_NIGHT_RE = /(黄昏|傍晚|逢魔|入夜|夜|凌晨|1[89]:|2[0-3]:|0[0-4]:)/;

const GAOTIAN_TOKENS = {
  light: {
    key: 'gaotian',
    label: '昼 · 越前和纸',
    frame: '#2A1A17',     // 1 阶：溜涂深胡桃木外框
    brocade: '#E6DBC7',   // 2 阶：绫罗暗金中边
    bg: '#FBF6EA',        // 3 阶：越前和纸本纸
    surface: '#E6DBC7',
    scrollBg: '#FBF6EA',
    card: '#F7EFE0',
    ink: '#1F1412',       // 对比度 >15:1 on #FBF6EA
    dim: '#5A463E',       // 对比度 >7.5:1 on #FBF6EA
    main: '#B52B27',      // 5% 正朱漆（主按钮 / 激活页签 / 朱印章独占）
    acc: '#9C7438',       // 平安金箔暗金
    accHi: '#D6B067',     // 金箔高光
    oma: '#63428C',       // 逢魔紫
    jade: '#2A6F62',      // 青竹翠
    jadeDeep: '#1B4B42',
    wax: '#941C20',       // 封蜡深朱
    line: 'rgba(42, 26, 23, 0.22)',
    goldLine: 'rgba(156, 116, 56, 0.42)',
    shadow: 'rgba(42, 26, 23, 0.18)',
  },
  night: {
    key: 'gaotian-n',
    label: '夜 · 逢魔黑漆',
    frame: '#060408',     // 1 阶：深渊漆框
    brocade: '#16111D',   // 2 阶：暗紫黑漆中边
    bg: '#0B090E',        // 3 阶：逢魔黑漆本底
    surface: '#14101A',
    scrollBg: '#0E0B13',
    card: '#17121F',
    ink: '#F3ECE0',       // 对比度 >16:1 on #0B090E
    dim: '#AEA2B8',
    main: '#E0463A',      // 5% 引魂赤灯正朱
    acc: '#DFBA72',       // 金继流金
    accHi: '#F7DC9E',     // 1px 锐利顶边漆面高光刃
    oma: '#9D7AD2',       // 逢魔灵紫
    jade: '#3CE0CE',      // 百物语苍焰
    jadeDeep: '#0B353B',
    wax: '#C93036',
    line: 'rgba(223, 186, 114, 0.22)',
    goldLine: 'rgba(223, 186, 114, 0.46)',
    shadow: 'rgba(0, 0, 0, 0.62)',
  },
};

/* 神格分档与字段别名真源统一收口至 02_state_and_guard.js（GT_TIERS / GT_ALIASES） */
function migrateGaotianAliases(rawState) {
  if (!rawState || typeof rawState !== 'object') return {};
  const out = Object.assign({}, rawState);
  for (const alias of Object.keys(GT_ALIASES)) {
    const target = GT_ALIASES[alias];
    if (out[target] === undefined && out[alias] !== undefined) {
      out[target] = out[alias];
    }
  }
  return out;
}

function resolveGaotianTier(score) {
  const n = Number(score);
  const val = Number.isFinite(n) ? n : 0;
  let matched = GT_TIERS[0];
  for (let i = 0; i < GT_TIERS.length; i++) {
    if (val >= GT_TIERS[i].min) matched = GT_TIERS[i];
  }
  return matched;
}

function detectGaotianNightPhase(ctx) {
  if (!ctx) return false;
  if (ctx.forceTheme === 'night' || ctx.theme === 'night') return true;
  if (ctx.forceTheme === 'light' || ctx.theme === 'light') return false;
  const probe = [
    ctx.time,
    ctx.timeText,
    ctx.period,
    ctx.phase,
    ctx.weather,
    ctx.sceneText,
  ]
    .filter(Boolean)
    .join(' ');
  return GAOTIAN_NIGHT_RE.test(probe);
}

const GAOTIAN_CSS = `
/* ═══ 高天神原区 · 三阶明度色板与青海波和纸 / 逢魔黑漆基底 ═══ */
.nj-gt-root,
.nj-gt-overlay {
  --gt-frame: #2A1A17;
  --gt-brocade: #E6DBC7;
  --gt-bg: #FBF6EA;
  --gt-surface: #E6DBC7;
  --gt-scroll-bg: #FBF6EA;
  --gt-card: #F7EFE0;
  --gt-ink: #1F1412;
  --gt-dim: #5A463E;
  --gt-main: #B52B27;
  --gt-acc: #9C7438;
  --gt-acc-hi: #D6B067;
  --gt-oma: #63428C;
  --gt-jade: #2A6F62;
  --gt-jade-deep: #1B4B42;
  --gt-wax: #941C20;
  --gt-line: rgba(42, 26, 23, 0.22);
  --gt-gold-line: rgba(156, 116, 56, 0.42);
  --gt-rim-top: inset 0 1px 0 rgba(255, 249, 236, 0.85);
  --gt-shadow: rgba(42, 26, 23, 0.18);
  --gt-wood-1: #3E241E;
  --gt-wood-2: #2A1A17;
  --gt-gold-1: #D6B067;
  --gt-gold-2: #9C7438;
  --gt-seigaiha: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='64' height='32' viewBox='0 0 64 32'%3E%3Cg fill='none' stroke='%239C7438' stroke-opacity='0.09' stroke-width='0.9'%3E%3Cpath d='M0 32a16 16 0 0 1 32 0M6 32a10 10 0 0 1 20 0M12 32a4 4 0 0 1 8 0'/%3E%3Cpath d='M32 32a16 16 0 0 1 32 0M38 32a10 10 0 0 1 20 0M44 32a4 4 0 0 1 8 0'/%3E%3Cpath d='M-16 16a16 16 0 0 1 32 0M-10 16a10 10 0 0 1 20 0M-4 16a4 4 0 0 1 8 0'/%3E%3Cpath d='M16 16a16 16 0 0 1 32 0M22 16a10 10 0 0 1 20 0M28 16a4 4 0 0 1 8 0'/%3E%3Cpath d='M48 16a16 16 0 0 1 32 0M54 16a10 10 0 0 1 20 0M60 16a4 4 0 0 1 8 0'/%3E%3C/g%3E%3C/svg%3E");
  --gt-foil-halo:
    radial-gradient(circle at 14% 12%, rgba(214, 176, 103, 0.20) 0%, transparent 42%),
    radial-gradient(circle at 86% 88%, rgba(181, 43, 39, 0.08) 0%, transparent 40%),
    radial-gradient(circle at 76% 18%, rgba(214, 176, 103, 0.14) 0%, transparent 28%);
  --gt-safe-bottom: max(12px, env(safe-area-inset-bottom, 0px));
  --gt-sheld-gap: 72px;
  --gt-spring: cubic-bezier(0.34, 1.56, 0.64, 1);
  --gt-font-serif: "Noto Serif SC", "Songti SC", "STSong", "SimSun", Georgia, serif;
  --gt-font-sans: "Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif;
  color: var(--gt-ink);
  font-family: var(--gt-font-sans);
  box-sizing: border-box;
  -webkit-font-smoothing: antialiased;
}

.nj-gt-root *,
.nj-gt-overlay * {
  box-sizing: border-box;
}

.nj-gt-root.nj-gt-night,
.nj-gt-root[data-theme="night"],
.nj-gt-overlay.nj-gt-night,
.nj-gt-overlay[data-theme="night"] {
  --gt-frame: #060408;
  --gt-brocade: #16111D;
  --gt-bg: #0B090E;
  --gt-surface: #14101A;
  --gt-scroll-bg: #0E0B13;
  --gt-card: #17121F;
  --gt-ink: #F3ECE0;
  --gt-dim: #AEA2B8;
  --gt-main: #E0463A;
  --gt-acc: #DFBA72;
  --gt-acc-hi: #F7DC9E;
  --gt-oma: #9D7AD2;
  --gt-jade: #3CE0CE;
  --gt-jade-deep: #0B353B;
  --gt-wax: #C93036;
  --gt-line: rgba(223, 186, 114, 0.22);
  --gt-gold-line: rgba(223, 186, 114, 0.46);
  --gt-rim-top: inset 0 1px 0 rgba(247, 220, 158, 0.24);
  --gt-shadow: rgba(0, 0, 0, 0.64);
  --gt-wood-1: #231929;
  --gt-wood-2: #0D0912;
  --gt-gold-1: #F7DC9E;
  --gt-gold-2: #9C7438;
  --gt-seigaiha: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='64' height='32' viewBox='0 0 64 32'%3E%3Cg fill='none' stroke='%23DFBA72' stroke-opacity='0.06' stroke-width='0.85'%3E%3Cpath d='M0 32a16 16 0 0 1 32 0M6 32a10 10 0 0 1 20 0M12 32a4 4 0 0 1 8 0'/%3E%3Cpath d='M32 32a16 16 0 0 1 32 0M38 32a10 10 0 0 1 20 0M44 32a4 4 0 0 1 8 0'/%3E%3Cpath d='M-16 16a16 16 0 0 1 32 0M-10 16a10 10 0 0 1 20 0M-4 16a4 4 0 0 1 8 0'/%3E%3Cpath d='M16 16a16 16 0 0 1 32 0M22 16a10 10 0 0 1 20 0M28 16a4 4 0 0 1 8 0'/%3E%3Cpath d='M48 16a16 16 0 0 1 32 0M54 16a10 10 0 0 1 20 0M60 16a4 4 0 0 1 8 0'/%3E%3C/g%3E%3C/svg%3E");
  --gt-foil-halo:
    radial-gradient(circle at 18% 16%, rgba(60, 224, 206, 0.14) 0%, transparent 44%),
    radial-gradient(circle at 86% 18%, rgba(224, 70, 58, 0.16) 0%, transparent 42%),
    radial-gradient(circle at 52% 94%, rgba(223, 186, 114, 0.08) 0%, transparent 45%);
}

/* ═══ 全屏覆层与溜涂双折屏风壳体（首屏零裁切） ═══ */
.nj-gt-overlay {
  position: fixed;
  inset: 0;
  z-index: 9920;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  background: rgba(12, 8, 10, 0.78);
}

.nj-gt-shell {
  position: relative;
  width: min(1140px, 96vw);
  max-height: min(680px, 86dvh);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border-radius: 3px;
  border: 2px solid var(--gt-frame);
  background-color: var(--gt-brocade);
  background-image: var(--gt-foil-halo), var(--gt-seigaiha);
  background-size: auto, 64px 32px;
  box-shadow:
    0 24px 64px rgba(8, 5, 6, 0.56),
    inset 0 0 0 1px var(--gt-gold-line),
    var(--gt-rim-top);
}

.nj-gt-overlay.nj-gt-night .nj-gt-shell,
.nj-gt-root.nj-gt-night .nj-gt-shell {
  border-color: #2A2033;
  box-shadow:
    0 28px 72px rgba(0, 0, 0, 0.82),
    inset 0 1px 0 rgba(247, 220, 158, 0.28),
    inset 0 0 0 1px rgba(223, 186, 114, 0.18);
}

/* 溜涂木轴卷头与卷尾 */
.nj-gt-roller {
  height: 11px;
  flex: 0 0 auto;
  background: linear-gradient(180deg, var(--gt-wood-1) 0%, var(--gt-wood-2) 62%, #180E0C 100%);
  border-bottom: 1px solid var(--gt-gold-1);
  position: relative;
}

.nj-gt-roller::before,
.nj-gt-roller::after {
  content: "";
  position: absolute;
  top: 0;
  bottom: 0;
  width: 24px;
  background: linear-gradient(90deg, var(--gt-gold-2), var(--gt-gold-1), var(--gt-gold-2));
}
.nj-gt-roller::before { left: 0; }
.nj-gt-roller::after { right: 0; }

.nj-gt-roller-bottom {
  border-bottom: none;
  border-top: 1px solid var(--gt-gold-1);
}

/* 金继折线分隔 */
.nj-gt-kintsugi-line {
  height: 1px;
  width: 100%;
  flex: 0 0 auto;
  background: linear-gradient(
    90deg,
    transparent 0%,
    var(--gt-gold-2) 16%,
    var(--gt-acc-hi) 48%,
    var(--gt-gold-2) 84%,
    transparent 100%
  );
  opacity: 0.72;
}

/* ═══ 顶栏与和风三页签（去胶囊化，正朱漆独占激活态） ═══ */
.nj-gt-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 9px 16px;
  flex: 0 0 auto;
  background: linear-gradient(180deg, var(--gt-brocade) 0%, var(--gt-card) 100%);
  border-bottom: 1px solid var(--gt-gold-line);
  box-shadow: var(--gt-rim-top);
}

.nj-gt-brand {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.nj-gt-title {
  font-family: var(--gt-font-serif);
  font-size: 16px;
  font-weight: 700;
  letter-spacing: 0.12em;
  color: var(--gt-ink);
  white-space: nowrap;
}

.nj-gt-phase-pill {
  font-family: var(--gt-font-serif);
  font-size: 11px;
  letter-spacing: 0.08em;
  padding: 2px 8px;
  border-radius: 2px;
  border: 1px solid var(--gt-gold-line);
  color: var(--gt-acc);
  background: var(--gt-bg);
  white-space: nowrap;
}

.nj-gt-tabs {
  display: flex;
  align-items: stretch;
  gap: 6px;
  flex-wrap: nowrap;
}

.nj-gt-tab {
  position: relative;
  appearance: none;
  border: 1px solid var(--gt-line);
  border-bottom: 2px solid transparent;
  background: var(--gt-bg);
  color: var(--gt-dim);
  font-family: var(--gt-font-serif);
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.1em;
  padding: 5px 14px;
  border-radius: 2px 2px 0 0;
  cursor: pointer;
  touch-action: manipulation;
  transition: transform 0.22s var(--gt-spring), border-color 0.18s ease, color 0.18s ease, background-color 0.18s ease;
}

.nj-gt-tab:hover {
  color: var(--gt-ink);
  border-color: var(--gt-gold-line);
}

.nj-gt-tab:active {
  transform: translate3d(0, 1px, 0) scale(0.98);
}

.nj-gt-tab.is-active,
.nj-gt-tab[aria-selected="true"] {
  background: var(--gt-main);
  color: #FFF9F2;
  border-color: var(--gt-main);
  border-bottom-color: var(--gt-acc-hi);
  box-shadow: inset 0 1px 0 rgba(255, 240, 224, 0.28);
}

.nj-gt-close {
  appearance: none;
  border: 1px solid var(--gt-line);
  background: var(--gt-bg);
  color: var(--gt-ink);
  width: 30px;
  height: 30px;
  border-radius: 2px;
  font-size: 15px;
  line-height: 1;
  cursor: pointer;
  flex: 0 0 auto;
  touch-action: manipulation;
  transition: transform 0.2s var(--gt-spring), border-color 0.16s ease;
}

.nj-gt-close:hover {
  border-color: var(--gt-main);
  color: var(--gt-main);
}

.nj-gt-close:active {
  transform: scale(0.94);
}

/* ═══ 主内容双折屏风：PC 47/53 无死白，手机竖屏单手区 ═══ */
.nj-gt-body {
  display: grid;
  grid-template-columns: minmax(320px, 47%) minmax(0, 53%);
  flex: 1 1 auto;
  min-height: 0;
  overflow: hidden;
  padding: 10px;
  gap: 10px;
}

.nj-gt-stage {
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 10px;
  padding: 14px 16px;
  border-radius: 2px;
  border: 1px solid var(--gt-gold-line);
  background-color: var(--gt-scroll-bg);
  background-image: var(--gt-foil-halo), var(--gt-seigaiha);
  background-size: auto, 64px 32px;
  box-shadow: var(--gt-rim-top), inset 0 0 28px rgba(42, 26, 23, 0.05);
  overflow: hidden;
  min-height: 0;
}

.nj-gt-overlay.nj-gt-night .nj-gt-stage,
.nj-gt-root.nj-gt-night .nj-gt-stage {
  background-color: var(--gt-scroll-bg);
  box-shadow:
    inset 0 1px 0 rgba(247, 220, 158, 0.24),
    inset 0 0 36px rgba(0, 0, 0, 0.48);
}

/* 竖排题签与朱泥御朱印 */
.nj-gt-vtitle {
  position: absolute;
  top: 14px;
  left: 12px;
  writing-mode: vertical-rl;
  text-orientation: upright;
  font-family: var(--gt-font-serif);
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.24em;
  color: var(--gt-dim);
  padding: 6px 4px;
  border-left: 1px solid var(--gt-gold-line);
  pointer-events: none;
  z-index: 2;
}

.nj-gt-goshuin {
  position: absolute;
  top: 12px;
  right: 12px;
  width: 34px;
  padding: 4px 2px;
  text-align: center;
  font-family: var(--gt-font-serif);
  font-size: 11px;
  font-weight: 700;
  line-height: 1.15;
  letter-spacing: 0.08em;
  color: var(--gt-main);
  border: 1.5px solid var(--gt-main);
  box-shadow: inset 0 0 0 1px var(--gt-bg), inset 0 0 0 2px rgba(181, 43, 39, 0.45);
  background: rgba(181, 43, 39, 0.05);
  transform: rotate(-3deg);
  pointer-events: none;
  z-index: 2;
}

.nj-gt-console {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 14px 16px;
  border-radius: 2px;
  border: 1px solid var(--gt-line);
  background-color: var(--gt-bg);
  box-shadow: var(--gt-rim-top);
  overflow-y: auto;
  min-height: 0;
}

/* ═══ 舞台核心器物承托区（彻底移除开发虚线框） ═══ */
.nj-gt-stage-grid {
  position: relative;
  flex: 1 1 auto;
  min-height: 180px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 12px;
  padding: 14px 12px;
  border: 1px solid var(--gt-gold-line);
  border-radius: 2px;
  background:
    radial-gradient(ellipse at 50% 48%, rgba(214, 176, 103, 0.14) 0%, transparent 66%),
    var(--gt-card);
  overflow: hidden;
}

.nj-gt-overlay.nj-gt-night .nj-gt-stage-grid,
.nj-gt-root.nj-gt-night .nj-gt-stage-grid {
  background:
    radial-gradient(ellipse at 50% 42%, rgba(60, 224, 206, 0.12) 0%, transparent 56%),
    radial-gradient(circle at 82% 20%, rgba(224, 70, 58, 0.14) 0%, transparent 45%),
    #110D17;
  box-shadow: inset 0 1px 0 rgba(247, 220, 158, 0.18);
}

/* 四角平安金箔 L 角饰 */
.nj-gt-stage-grid::before,
.nj-gt-stage-grid::after {
  content: "";
  position: absolute;
  width: 14px;
  height: 14px;
  pointer-events: none;
  border-color: var(--gt-acc);
  border-style: solid;
}
.nj-gt-stage-grid::before {
  top: 6px;
  left: 6px;
  border-width: 1.5px 0 0 1.5px;
}
.nj-gt-stage-grid::after {
  right: 6px;
  bottom: 6px;
  border-width: 0 1.5px 1.5px 0;
}

/* 器物挂载槽：纯粹无框透明舞台，不渲染任何开发占位感虚线 */
.nj-gt-prop-slot {
  position: relative;
  width: 100%;
  min-height: 148px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 20px;
  padding: 6px 4px;
  border: none;
  background: transparent;
}

/* ═══ 破框半身立绘区（严守原彩、禁止任何去色滤镜） ═══ */
.nj-gt-portrait-wrap,
.nj-gt-portrait-breakout {
  position: relative;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 9px 12px;
  border-radius: 2px;
  border: 1px solid var(--gt-gold-line);
  background: var(--gt-card);
  box-shadow: var(--gt-rim-top);
  overflow: visible;
}

.nj-gt-portrait-breakout {
  margin-top: 8px;
}

.nj-gt-portrait {
  width: 60px;
  height: 60px;
  flex: 0 0 60px;
  border-radius: 2px;
  object-fit: cover;
  object-position: top center;
  border: 1.5px solid var(--gt-acc);
  background: var(--gt-surface);
  filter: none;
}

.nj-gt-portrait-breakout .nj-gt-portrait {
  width: 68px;
  height: 82px;
  flex: 0 0 68px;
  margin-top: -18px;
  border-color: var(--gt-main);
  box-shadow: 0 6px 16px var(--gt-shadow);
}

.nj-gt-mood {
  font-size: 12px;
  line-height: 1.55;
  color: var(--gt-ink);
  min-width: 0;
  flex: 1 1 auto;
}

/* ═══ 香火与妖气双表 ═══ */
.nj-gt-meters {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
  flex: 0 0 auto;
}

.nj-gt-meter {
  padding: 7px 10px;
  border: 1px solid var(--gt-line);
  border-radius: 2px;
  background: var(--gt-card);
  box-shadow: var(--gt-rim-top);
}

.nj-gt-meter-head {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.04em;
  color: var(--gt-dim);
  margin-bottom: 5px;
}

.nj-gt-meter-track {
  height: 6px;
  border-radius: 1px;
  background: rgba(42, 26, 23, 0.12);
  overflow: hidden;
}

.nj-gt-overlay.nj-gt-night .nj-gt-meter-track,
.nj-gt-root.nj-gt-night .nj-gt-meter-track {
  background: rgba(255, 255, 255, 0.08);
}

.nj-gt-meter-fill {
  height: 100%;
  border-radius: 1px;
  transform-origin: left center;
  transition: transform 0.35s ease, width 0.35s ease;
}

.nj-gt-meter-fill.is-incense {
  background: linear-gradient(90deg, var(--gt-acc), var(--gt-main));
}

.nj-gt-meter-fill.is-miasma {
  background: linear-gradient(90deg, var(--gt-jade), var(--gt-oma));
}

/* ═══ 三盏百物语青灯、御神签筒、冥途黑漆信封 ═══ */
.nj-gt-lantern-row {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 24px;
  z-index: 1;
}

.nj-gt-lantern {
  position: relative;
  width: 44px;
  height: 66px;
  border-radius: 2px;
  border: 2px solid var(--gt-wood-1);
  border-top-width: 5px;
  border-bottom-width: 5px;
  background:
    radial-gradient(ellipse at 50% 48%, rgba(60, 224, 206, 0.42) 0%, rgba(42, 111, 98, 0.14) 55%, var(--gt-bg) 100%);
  box-shadow: 0 6px 16px var(--gt-shadow), inset 0 0 10px rgba(60, 224, 206, 0.22);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.28s var(--gt-spring), opacity 0.28s ease;
}

.nj-gt-lantern::before {
  content: "";
  width: 12px;
  height: 22px;
  border-radius: 50% 50% 45% 45%;
  background: radial-gradient(circle at 50% 62%, #E8FFF9 0%, var(--gt-jade) 60%, transparent 100%);
  animation: nj-gt-lantern-breath 2.6s ease-in-out infinite;
}

.nj-gt-lantern.is-out {
  opacity: 0.34;
  background: var(--gt-surface);
  box-shadow: none;
  transform: scale(0.94);
}

.nj-gt-lantern.is-out::before {
  opacity: 0;
  animation: none;
}

.nj-gt-miasma-layer {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: radial-gradient(circle at 50% 52%, rgba(99, 66, 140, 0.36) 0%, rgba(11, 53, 59, 0.18) 46%, transparent 74%);
  opacity: 0;
}

.nj-gt-tube {
  position: relative;
  width: 54px;
  height: 112px;
  border-radius: 3px;
  border: 2px solid var(--gt-wood-2);
  background: linear-gradient(90deg, #523026 0%, #7C4F3B 46%, #3A2019 100%);
  box-shadow: 0 8px 18px var(--gt-shadow), inset 0 1px 0 rgba(214, 176, 103, 0.36);
}

.nj-gt-stick {
  position: absolute;
  left: 50%;
  top: -18px;
  width: 10px;
  height: 52px;
  margin-left: -5px;
  border-radius: 1px;
  border: 1px solid var(--gt-acc);
  background: linear-gradient(180deg, var(--gt-main) 0 10px, #F6E9CE 10px 100%);
  transform-origin: bottom center;
}

.nj-gt-stamp {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 5px 12px;
  border: 2px solid var(--gt-main);
  border-radius: 2px;
  font-family: var(--gt-font-serif);
  font-size: 16px;
  font-weight: 800;
  letter-spacing: 0.16em;
  color: var(--gt-main);
  background: rgba(181, 43, 39, 0.06);
  box-shadow: inset 0 0 0 1px rgba(181, 43, 39, 0.35);
}

.nj-gt-envelope {
  position: relative;
  width: 168px;
  height: 104px;
  border-radius: 2px;
  border: 1px solid var(--gt-gold-line);
  background: linear-gradient(150deg, #241928 0%, #0D0912 100%);
  box-shadow: 0 10px 24px var(--gt-shadow), inset 0 1px 0 rgba(247, 220, 158, 0.24);
  display: flex;
  align-items: center;
  justify-content: center;
}

.nj-gt-wax-seal {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  border: 1.5px solid rgba(255, 225, 210, 0.45);
  background: radial-gradient(circle at 36% 34%, #E0463A 0%, var(--gt-wax) 66%, #5A0F13 100%);
  box-shadow: 0 3px 10px rgba(0, 0, 0, 0.48);
}

/* ═══ 右侧操作台面板、非对称和风木札选项与底部主操作栏 ═══ */
.nj-gt-panel {
  padding: 11px 13px;
  border: 1px solid var(--gt-line);
  border-radius: 2px;
  background: var(--gt-card);
  box-shadow: var(--gt-rim-top);
}

.nj-gt-panel-title {
  font-family: var(--gt-font-serif);
  font-size: 14px;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: var(--gt-ink);
  margin: 0 0 6px;
}

.nj-gt-copy {
  font-size: 13px;
  line-height: 1.62;
  color: var(--gt-dim);
  margin: 0;
}

/* 非对称青竹 / 血朱 / 金箔木札选项 */
.nj-gt-plaque,
.nj-gt-choice {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 3px;
  width: 100%;
  text-align: left;
  padding: 10px 38px 10px 14px;
  border-radius: 2px;
  border: 1px solid var(--gt-line);
  border-left: 4px solid var(--gt-acc);
  background: var(--gt-bg);
  color: var(--gt-ink);
  cursor: pointer;
  touch-action: manipulation;
  box-shadow: var(--gt-rim-top), 0 2px 6px rgba(42, 26, 23, 0.06);
  transition:
    transform 0.32s var(--gt-spring),
    border-color 0.18s ease,
    background-color 0.18s ease,
    box-shadow 0.22s ease;
}

.nj-gt-plaque:hover,
.nj-gt-choice:hover {
  border-color: var(--gt-gold-line);
  transform: translate3d(2px, -1px, 0);
}

/* pointerdown 物理压沉 + 释放超调回弹 */
.nj-gt-plaque:active,
.nj-gt-plaque.is-pressed,
.nj-gt-choice:active,
.nj-gt-choice.is-pressed {
  transform: translate3d(2px, 2px, 0) scale(0.97);
  transition-duration: 0.07s;
  transition-timing-function: ease-out;
  box-shadow: inset 0 2px 5px rgba(24, 14, 12, 0.22);
}

.nj-gt-plaque.is-bamboo,
.nj-gt-choice.is-bamboo {
  border-left-color: var(--gt-jade);
}

.nj-gt-plaque.is-crimson,
.nj-gt-choice.is-crimson {
  border-left-color: var(--gt-main);
}

.nj-gt-plaque.is-gold,
.nj-gt-choice.is-gold {
  border-left-color: var(--gt-acc);
}

.nj-gt-plaque.is-selected,
.nj-gt-choice.is-selected {
  border-color: var(--gt-main);
  background: var(--gt-card);
  box-shadow: inset 0 0 0 1px rgba(181, 43, 39, 0.24), var(--gt-rim-top);
}

.nj-gt-plaque.is-selected::after,
.nj-gt-choice.is-selected::after {
  content: "择";
  position: absolute;
  right: 10px;
  top: 50%;
  margin-top: -12px;
  width: 24px;
  height: 24px;
  line-height: 22px;
  text-align: center;
  font-family: var(--gt-font-serif);
  font-size: 12px;
  font-weight: 700;
  color: var(--gt-main);
  border: 1.5px solid var(--gt-main);
  border-radius: 2px;
  transform: rotate(-6deg);
}

/* 底部主操作栏：sticky 吸底，首屏绝不裁切 */
.nj-gt-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: auto;
  padding-top: 8px;
  flex: 0 0 auto;
  position: sticky;
  bottom: 0;
  background: var(--gt-bg);
  border-top: 1px solid var(--gt-line);
}

.nj-gt-btn {
  appearance: none;
  border: 1px solid var(--gt-gold-line);
  background: var(--gt-card);
  color: var(--gt-ink);
  font-family: var(--gt-font-serif);
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.08em;
  padding: 8px 14px;
  border-radius: 2px;
  cursor: pointer;
  touch-action: manipulation;
  box-shadow: var(--gt-rim-top);
  transition: transform 0.28s var(--gt-spring), border-color 0.16s ease, background-color 0.16s ease;
}

.nj-gt-btn:hover {
  border-color: var(--gt-acc);
  transform: translate3d(0, -1px, 0);
}

.nj-gt-btn:active {
  transform: translate3d(1px, 1px, 0) scale(0.97);
  transition-duration: 0.07s;
}

/* 5% 正朱漆独占主操作按钮 */
.nj-gt-btn-primary {
  background: var(--gt-main);
  border-color: var(--gt-main);
  color: #FFF9F2;
  box-shadow: inset 0 1px 0 rgba(255, 240, 224, 0.30), 0 3px 10px rgba(181, 43, 39, 0.28);
}

.nj-gt-btn-primary:hover {
  border-color: var(--gt-acc-hi);
}

.nj-gt-btn-oma {
  background: var(--gt-jade-deep);
  border-color: var(--gt-jade);
  color: #E8FFF9;
  box-shadow: inset 0 1px 0 rgba(60, 224, 206, 0.28);
}

/* ═══ 正文内嵌和风卡面（兼容 02b_cards.js 全系列卡片） ═══ */
.nj-gt-card {
  position: relative;
  border-radius: 2px;
  border: 1px solid var(--gt-gold-line);
  border-left: 4px solid var(--gt-acc);
  background-color: var(--gt-bg);
  background-image: var(--gt-seigaiha);
  background-size: 64px 32px;
  padding: 12px 14px;
  color: var(--gt-ink);
  box-shadow: var(--gt-rim-top), 0 4px 14px var(--gt-shadow);
}

.nj-gt-card-hyaku { border-left-color: var(--gt-jade); }
.nj-gt-card-oma,
.nj-gt-card-omikuji { border-left-color: var(--gt-main); }
.nj-gt-card-hono,
.nj-gt-card-oumagatoki { border-left-color: var(--gt-oma); }
.nj-gt-card-ghostmail { border-left-color: var(--gt-wax); }

.nj-gt-card-hd {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 6px;
}

.nj-gt-card-title {
  font-family: var(--gt-font-serif);
  font-size: 14px;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: var(--gt-ink);
}

.nj-gt-seal {
  display: inline-block;
  padding: 1px 6px;
  border: 1.5px solid var(--gt-main);
  border-radius: 2px;
  font-family: var(--gt-font-serif);
  font-size: 11px;
  font-weight: 700;
  color: var(--gt-main);
}

.nj-gt-chip {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 7px;
  border-radius: 2px;
  border: 1px solid var(--gt-line);
  background: var(--gt-card);
  font-size: 11px;
  color: var(--gt-dim);
}

/* ═══ 390px 移动端竖屏单手区与软键盘折叠态 ═══ */
@media (max-width: 780px) {
  .nj-gt-overlay {
    padding: 0;
    align-items: flex-end;
  }
  .nj-gt-shell {
    width: 100vw;
    max-height: 94dvh;
    border-radius: 3px 3px 0 0;
    border-left-width: 1px;
    border-right-width: 1px;
    border-bottom: none;
  }
  .nj-gt-header {
    padding: 8px 10px;
    gap: 6px;
    flex-wrap: wrap;
  }
  .nj-gt-title {
    font-size: 14px;
  }
  .nj-gt-tab {
    padding: 5px 10px;
    font-size: 12px;
  }
  .nj-gt-body {
    grid-template-columns: 1fr;
    grid-template-rows: minmax(195px, 38dvh) minmax(0, 1fr);
    padding: 8px;
    gap: 8px;
  }
  .nj-gt-stage {
    padding: 10px 12px;
    gap: 6px;
  }
  .nj-gt-stage-grid {
    min-height: 116px;
    padding: 8px;
  }
  .nj-gt-prop-slot {
    min-height: 92px;
    gap: 14px;
  }
  .nj-gt-console {
    padding: 10px 12px calc(10px + var(--gt-safe-bottom));
    gap: 8px;
  }
  .nj-gt-vtitle {
    display: none;
  }
}

/* 软键盘弹起时自动折叠上方舞台为 44px 摘要条，保证输入框与提交键完全可见 */
.nj-gt-kb-open .nj-gt-body {
  grid-template-rows: 44px minmax(0, 1fr);
}
.nj-gt-kb-open .nj-gt-stage {
  height: 44px;
  min-height: 44px;
  max-height: 44px;
  padding: 6px 12px;
  flex-direction: row;
  align-items: center;
}
.nj-gt-kb-open .nj-gt-stage-grid,
.nj-gt-kb-open .nj-gt-portrait-wrap,
.nj-gt-kb-open .nj-gt-portrait-breakout,
.nj-gt-kb-open .nj-gt-vtitle,
.nj-gt-kb-open .nj-gt-goshuin {
  display: none;
}
.nj-gt-kb-open .nj-gt-meters {
  width: 100%;
  gap: 6px;
}
.nj-gt-kb-open .nj-gt-meter {
  padding: 3px 8px;
}

/* ═══ 核心关键帧：基础微交互 + 三段式顿帧震屏 + 三大仪式演出 ═══ */
@keyframes nj-gt-lantern-breath {
  0%, 100% { transform: scale(1) translate3d(0, 0, 0); opacity: 0.92; }
  50%      { transform: scale(1.12, 1.18) translate3d(0, -1px, 0); opacity: 1; }
}

@keyframes nj-gt-lantern-extinguish {
  0%   { transform: scale(1) translate3d(0, 0, 0); opacity: 1; }
  35%  { transform: scale(1.16, 0.86) translate3d(0, -4px, 0); opacity: 0.86; }
  100% { transform: scale(0.88) translate3d(0, -10px, 0); opacity: 0.32; }
}

@keyframes nj-gt-miasma-ripple {
  0%   { transform: scale(0.84); opacity: 0; }
  40%  { transform: scale(1.04); opacity: 0.88; }
  100% { transform: scale(1.18); opacity: 0; }
}

@keyframes nj-gt-tube-shake {
  0%, 100% { transform: translate3d(0, 0, 0) rotate(0deg); }
  18%      { transform: translate3d(-4px, -2px, 0) rotate(-6deg); }
  38%      { transform: translate3d(4px, 1px, 0) rotate(6deg); }
  58%      { transform: translate3d(-3px, -1px, 0) rotate(-4deg); }
  78%      { transform: translate3d(2px, 0, 0) rotate(3deg); }
}

@keyframes nj-gt-stick-pop {
  0%   { transform: translate3d(0, 26px, 0) scaleY(0.76); opacity: 0; }
  65%  { transform: translate3d(0, -6px, 0) scaleY(1.05); opacity: 1; }
  100% { transform: translate3d(0, 0, 0) scaleY(1); opacity: 1; }
}

@keyframes nj-gt-stamp-drop {
  0%   { transform: scale(1.85) rotate(-12deg); opacity: 0; }
  58%  { transform: scale(0.94) rotate(-2deg); opacity: 1; }
  100% { transform: scale(1) rotate(-3deg); opacity: 1; }
}

@keyframes nj-gt-wax-crack {
  0%   { transform: scale(1) rotate(0deg); opacity: 1; }
  42%  { transform: scale(1.14) rotate(8deg); opacity: 0.94; }
  100% { transform: scale(0.72) rotate(-14deg); opacity: 0; }
}

@keyframes nj-gt-letter-rise {
  0%   { transform: translate3d(0, 20px, 0) scale(0.96); opacity: 0; }
  100% { transform: translate3d(0, 0, 0) scale(1); opacity: 1; }
}

/* 三段式顿帧震屏（纯 translate3d，零重排） */
@keyframes nj-gt-kf-shake-light {
  0%, 100% { transform: translate3d(0, 0, 0); }
  25%      { transform: translate3d(-3px, 1px, 0); }
  60%      { transform: translate3d(3px, -1px, 0); }
}

@keyframes nj-gt-kf-shake-heavy {
  0%, 100% { transform: translate3d(0, 0, 0); }
  14%      { transform: translate3d(-7px, 3px, 0); }
  30%      { transform: translate3d(6px, -4px, 0); }
  48%      { transform: translate3d(-4px, 2px, 0); }
  68%      { transform: translate3d(3px, -2px, 0); }
  84%      { transform: translate3d(-1px, 1px, 0); }
}

@keyframes nj-gt-kf-shake-stamp {
  0%, 100% { transform: translate3d(0, 0, 0); }
  20%      { transform: translate3d(0, 5px, 0) scale(0.992); }
  48%      { transform: translate3d(0, -2px, 0) scale(1.004); }
  74%      { transform: translate3d(0, 1px, 0); }
}

/* 仪式一：吹灯骤暗留瞳光 */
@keyframes nj-gt-kf-blackout {
  0%   { opacity: 0; }
  22%  { opacity: 0.88; }
  76%  { opacity: 0.82; }
  100% { opacity: 0; }
}

@keyframes nj-gt-kf-pupil-glint {
  0%   { transform: scaleX(0.1) scaleY(0.6); opacity: 0; }
  36%  { transform: scaleX(1.18) scaleY(1); opacity: 1; }
  72%  { transform: scaleX(0.92) scaleY(0.85); opacity: 0.88; }
  100% { transform: scaleX(0.2) scaleY(0.4); opacity: 0; }
}

/* 仪式二：大凶冷移落灰 */
@keyframes nj-gt-kf-daikyo-sink {
  0%   { transform: translate3d(0, 0, 0); }
  35%  { transform: translate3d(0, 3px, 0); }
  100% { transform: translate3d(0, 1px, 0); }
}

@keyframes nj-gt-kf-ash-fall {
  0%   { transform: translate3d(0, -18px, 0) rotate(0deg); opacity: 0; }
  20%  { opacity: 0.72; }
  100% { transform: translate3d(-10px, 76px, 0) rotate(32deg); opacity: 0; }
}

/* 仪式三：提灯破蜡渗红字 */
@keyframes nj-gt-kf-blood-ink {
  0%   { clip-path: inset(0 0 100% 0); opacity: 0.25; }
  100% { clip-path: inset(0 0 0 0); opacity: 1; }
}

/* 动效触发类 */
.nj-gt-anim-extinguish { animation: nj-gt-lantern-extinguish 0.56s ease-out forwards; }
.nj-gt-anim-miasma     { animation: nj-gt-miasma-ripple 0.85s ease-out forwards; }
.nj-gt-anim-shake      { animation: nj-gt-tube-shake 0.48s ease-in-out; }
.nj-gt-anim-stick      { animation: nj-gt-stick-pop 0.42s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
.nj-gt-anim-stamp      { animation: nj-gt-stamp-drop 0.36s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
.nj-gt-anim-wax        { animation: nj-gt-wax-crack 0.42s ease-in forwards; }
.nj-gt-anim-letter     { animation: nj-gt-letter-rise 0.40s ease-out forwards; }

.nj-gt-hitstop         { animation-play-state: paused !important; }
.nj-gt-shake-light     { animation: nj-gt-kf-shake-light 0.18s linear; }
.nj-gt-shake-heavy     { animation: nj-gt-kf-shake-heavy 0.36s ease-out; }
.nj-gt-shake-stamp     { animation: nj-gt-kf-shake-stamp 0.30s ease-out; }

.nj-gt-ritual-blackout {
  position: relative;
}
.nj-gt-ritual-blackout::after {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: radial-gradient(circle at 50% 45%, rgba(11, 53, 59, 0.24) 0%, #050408 72%);
  animation: nj-gt-kf-blackout 1.05s ease-in-out forwards;
  z-index: 6;
}

.nj-gt-pupil-glint {
  position: absolute;
  left: 50%;
  top: 44%;
  width: 68px;
  height: 3px;
  margin-left: -34px;
  pointer-events: none;
  background: linear-gradient(90deg, transparent, var(--gt-jade), #FFFFFF, var(--gt-jade), transparent);
  animation: nj-gt-kf-pupil-glint 0.92s ease-out forwards;
  z-index: 7;
}

.nj-gt-ritual-daikyo {
  animation: nj-gt-kf-daikyo-sink 0.52s ease-out forwards;
  box-shadow: inset 0 0 0 1px var(--gt-oma), inset 0 0 42px rgba(99, 66, 140, 0.34);
}

.nj-gt-ash-fall {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background-image:
    radial-gradient(2px 2px at 18% 12%, rgba(206, 198, 218, 0.72), transparent),
    radial-gradient(1.5px 1.5px at 46% 8%, rgba(206, 198, 218, 0.58), transparent),
    radial-gradient(2px 2px at 78% 18%, rgba(206, 198, 218, 0.65), transparent),
    radial-gradient(1.5px 1.5px at 62% 26%, rgba(157, 122, 210, 0.55), transparent);
  animation: nj-gt-kf-ash-fall 1.35s ease-in forwards;
  z-index: 5;
}

.nj-gt-ritual-unseal .nj-gt-wax-seal {
  animation: nj-gt-wax-crack 0.40s ease-in forwards;
}

.nj-gt-blood-ink {
  color: var(--gt-main);
  font-family: var(--gt-font-serif);
  animation: nj-gt-kf-blood-ink 0.68s ease-out 0.24s both;
}

/* ═══ V2 异变天象预警带 + 0-Token 线索/嫌疑/挂账折叠抽屉 ═══ */
.nj-gt-incident-bar {
  box-sizing: border-box;
  width: 100%;
  max-width: 100%;
  margin: 0 0 10px 0;
  border-radius: 7px;
  font-family: "Microsoft YaHei", var(--gt-font-sans, "PingFang SC", "Noto Sans SC", sans-serif);
  font-size: 12px;
  line-height: 1.5;
  color: #1F1412;
  text-shadow: none;
  overflow-x: hidden;
}

.nj-gt-incident-bar *,
.nj-gt-spell-banner * {
  box-sizing: border-box;
  text-shadow: none;
}

.nj-gt-incident-bar.is-calm {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 6px 10px;
  padding: 6px 10px;
  background: rgba(42, 111, 98, 0.08);
  border: 1px solid rgba(42, 111, 98, 0.34);
  color: #1F1412;
}

.nj-gt-incident-bar.is-calm .nj-gt-inc-calm-main {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
  font-size: 12px;
  font-weight: 600;
  color: #1E4E45;
  overflow-wrap: anywhere;
}

.nj-gt-incident-bar.is-calm .nj-gt-inc-calm-meta {
  font-size: 12px;
  color: #4E3C35;
}

.nj-gt-incident-bar.is-active {
  padding: 10px 11px;
  background: linear-gradient(180deg, rgba(181, 43, 39, 0.10), rgba(156, 116, 56, 0.06));
  border: 1px solid rgba(181, 43, 39, 0.50);
  border-left: 3px solid #B52B27;
}

.nj-gt-incident-bar.is-active.is-critical {
  background: linear-gradient(180deg, rgba(181, 43, 39, 0.14), rgba(99, 66, 140, 0.09));
  border-color: rgba(181, 43, 39, 0.72);
  border-left-color: #8F1B18;
}

.nj-gt-inc-hd {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 6px;
}

.nj-gt-inc-title {
  font-size: 13px;
  font-weight: 700;
  color: #8F1B18;
  min-width: 0;
  overflow-wrap: anywhere;
}

.nj-gt-inc-badge {
  display: inline-flex;
  align-items: center;
  padding: 2px 7px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 700;
  color: #FFFFFF;
  background: #B52B27;
  white-space: nowrap;
}

.nj-gt-inc-badge.is-curfew {
  background: #63428C;
}

.nj-gt-inc-focus {
  font-size: 12px;
  color: #2B1D1A;
  margin-bottom: 7px;
  overflow-wrap: anywhere;
  word-break: break-word;
}

.nj-gt-inc-meter {
  margin-bottom: 8px;
}

.nj-gt-inc-meter-hd {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 4px 8px;
  font-size: 12px;
  color: #4A3730;
  margin-bottom: 4px;
}

.nj-gt-inc-meter-val {
  font-weight: 700;
  color: #8F1B18;
}

.nj-gt-inc-track {
  width: 100%;
  height: 8px;
  border-radius: 999px;
  background: rgba(42, 26, 23, 0.14);
  overflow: hidden;
}

.nj-gt-inc-fill {
  height: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, #9C7438 0%, #B52B27 65%, #63428C 100%);
  transition: width 0.28s ease;
}

.nj-gt-inc-drawer {
  margin-top: 7px;
  border: 1px solid rgba(42, 26, 23, 0.22);
  border-radius: 6px;
  background: rgba(251, 246, 234, 0.86);
  overflow: hidden;
}

.nj-gt-inc-drawer > summary {
  list-style: none;
  cursor: pointer;
  padding: 6px 9px;
  font-size: 12px;
  font-weight: 700;
  color: #1F1412;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
}

.nj-gt-inc-drawer > summary::-webkit-details-marker {
  display: none;
}

.nj-gt-inc-drawer-body {
  padding: 7px 9px 8px;
  border-top: 1px solid rgba(42, 26, 23, 0.16);
  display: flex;
  flex-direction: column;
  gap: 7px;
}

.nj-gt-inc-sec-ttl {
  font-size: 12px;
  font-weight: 700;
  color: #7A231F;
  margin-bottom: 3px;
}

.nj-gt-inc-list {
  margin: 0;
  padding-left: 16px;
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.nj-gt-inc-item {
  font-size: 12px;
  color: #1F1412;
  overflow-wrap: anywhere;
  word-break: break-word;
}

.nj-gt-inc-empty {
  font-size: 12px;
  color: #5A463E;
}

.nj-gt-inc-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
  margin-top: 8px;
}

.nj-gt-inc-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  min-height: 32px;
  padding: 5px 10px;
  border-radius: 5px;
  border: 1px solid rgba(156, 116, 56, 0.56);
  background: #FBF6EA;
  color: #1F1412;
  font-family: "Microsoft YaHei", var(--gt-font-sans, "PingFang SC", "Noto Sans SC", sans-serif);
  font-size: 12px;
  font-weight: 700;
  line-height: 1.3;
  cursor: pointer;
  max-width: 100%;
  text-shadow: none;
}

.nj-gt-inc-btn:hover {
  background: #F2E6D0;
}

.nj-gt-inc-btn.is-battle {
  background: #B52B27;
  border-color: #8F1B18;
  color: #FFFFFF;
}

.nj-gt-inc-btn.is-battle:hover {
  background: #9B221F;
}

.nj-gt-inc-btn.is-gm {
  background: #2A6F62;
  border-color: #1F574C;
  color: #FFFFFF;
}

.nj-gt-inc-btn.is-gm:hover {
  background: #215B50;
}

/* ═══ 战盘符卡宣言轻横幅（不挡顶栏、不糊脸、完全穿透） ═══ */
.nj-gt-spell-banner {
  position: fixed;
  top: 56px;
  left: 50%;
  transform: translateX(-50%) translateY(-8px);
  z-index: 95;
  pointer-events: none;
  user-select: none;
  display: flex;
  align-items: center;
  gap: 8px;
  max-width: min(360px, calc(100vw - 24px));
  padding: 6px 12px;
  border-radius: 6px;
  border: 1px solid rgba(181, 43, 39, 0.58);
  border-left: 3px solid #B52B27;
  background: rgba(251, 246, 234, 0.94);
  color: #1F1412;
  font-family: "Microsoft YaHei", var(--gt-font-sans, "PingFang SC", "Noto Sans SC", sans-serif);
  font-size: 12px;
  line-height: 1.4;
  text-shadow: none;
  opacity: 0;
  transition: opacity 0.22s ease, transform 0.22s ease;
  box-shadow: 0 4px 14px rgba(31, 20, 18, 0.18);
}

.nj-gt-spell-banner.is-show {
  opacity: 1;
  transform: translateX(-50%) translateY(0);
}

.nj-gt-spell-banner-tag {
  flex: 0 0 auto;
  padding: 1px 6px;
  border-radius: 4px;
  background: #B52B27;
  color: #FFFFFF;
  font-size: 12px;
  font-weight: 700;
}

.nj-gt-spell-banner-main {
  min-width: 0;
  overflow: hidden;
}

.nj-gt-spell-banner-name {
  font-size: 13px;
  font-weight: 700;
  color: #8F1B18;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.nj-gt-spell-banner-sub {
  font-size: 12px;
  color: #4A3730;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* ═══ 暗夜高对比适配（支持 .is-night / .nj-gt-night / data-theme="night"） ═══ */
.nj-gt-cp-box.is-night .nj-gt-incident-bar,
.nj-gt-night .nj-gt-incident-bar,
[data-theme="night"] .nj-gt-incident-bar {
  color: #F3ECE0;
}

.nj-gt-cp-box.is-night .nj-gt-incident-bar.is-calm,
.nj-gt-night .nj-gt-incident-bar.is-calm,
[data-theme="night"] .nj-gt-incident-bar.is-calm {
  background: rgba(60, 224, 206, 0.10);
  border-color: rgba(60, 224, 206, 0.36);
  color: #F3ECE0;
}

.nj-gt-cp-box.is-night .nj-gt-incident-bar.is-calm .nj-gt-inc-calm-main,
.nj-gt-night .nj-gt-incident-bar.is-calm .nj-gt-inc-calm-main,
[data-theme="night"] .nj-gt-incident-bar.is-calm .nj-gt-inc-calm-main {
  color: #7CEEE0;
}

.nj-gt-cp-box.is-night .nj-gt-incident-bar.is-calm .nj-gt-inc-calm-meta,
.nj-gt-night .nj-gt-incident-bar.is-calm .nj-gt-inc-calm-meta,
[data-theme="night"] .nj-gt-incident-bar.is-calm .nj-gt-inc-calm-meta {
  color: #D0C5DC;
}

.nj-gt-cp-box.is-night .nj-gt-incident-bar.is-active,
.nj-gt-night .nj-gt-incident-bar.is-active,
[data-theme="night"] .nj-gt-incident-bar.is-active {
  background: linear-gradient(180deg, rgba(224, 70, 58, 0.18), rgba(23, 18, 31, 0.92));
  border-color: rgba(224, 70, 58, 0.56);
  border-left-color: #E0463A;
}

.nj-gt-cp-box.is-night .nj-gt-incident-bar.is-active.is-critical,
.nj-gt-night .nj-gt-incident-bar.is-active.is-critical,
[data-theme="night"] .nj-gt-incident-bar.is-active.is-critical {
  background: linear-gradient(180deg, rgba(224, 70, 58, 0.24), rgba(157, 122, 210, 0.16));
  border-color: rgba(247, 220, 158, 0.60);
}

.nj-gt-cp-box.is-night .nj-gt-inc-title,
.nj-gt-night .nj-gt-inc-title,
[data-theme="night"] .nj-gt-inc-title {
  color: #FFD39E;
}

.nj-gt-cp-box.is-night .nj-gt-inc-focus,
.nj-gt-night .nj-gt-inc-focus,
[data-theme="night"] .nj-gt-inc-focus,
.nj-gt-cp-box.is-night .nj-gt-inc-item,
.nj-gt-night .nj-gt-inc-item,
[data-theme="night"] .nj-gt-inc-item {
  color: #F3ECE0;
}

.nj-gt-cp-box.is-night .nj-gt-inc-meter-hd,
.nj-gt-night .nj-gt-inc-meter-hd,
[data-theme="night"] .nj-gt-inc-meter-hd,
.nj-gt-cp-box.is-night .nj-gt-inc-empty,
.nj-gt-night .nj-gt-inc-empty,
[data-theme="night"] .nj-gt-inc-empty {
  color: #CEC3D8;
}

.nj-gt-cp-box.is-night .nj-gt-inc-meter-val,
.nj-gt-night .nj-gt-inc-meter-val,
[data-theme="night"] .nj-gt-inc-meter-val {
  color: #FF8B80;
}

.nj-gt-cp-box.is-night .nj-gt-inc-track,
.nj-gt-night .nj-gt-inc-track,
[data-theme="night"] .nj-gt-inc-track {
  background: rgba(243, 236, 224, 0.16);
}

.nj-gt-cp-box.is-night .nj-gt-inc-fill,
.nj-gt-night .nj-gt-inc-fill,
[data-theme="night"] .nj-gt-inc-fill {
  background: linear-gradient(90deg, #DFBA72 0%, #E0463A 65%, #9D7AD2 100%);
}

.nj-gt-cp-box.is-night .nj-gt-inc-drawer,
.nj-gt-night .nj-gt-inc-drawer,
[data-theme="night"] .nj-gt-inc-drawer {
  background: rgba(15, 11, 22, 0.88);
  border-color: rgba(223, 186, 114, 0.34);
}

.nj-gt-cp-box.is-night .nj-gt-inc-drawer > summary,
.nj-gt-night .nj-gt-inc-drawer > summary,
[data-theme="night"] .nj-gt-inc-drawer > summary {
  color: #F7DC9E;
}

.nj-gt-cp-box.is-night .nj-gt-inc-drawer-body,
.nj-gt-night .nj-gt-inc-drawer-body,
[data-theme="night"] .nj-gt-inc-drawer-body {
  border-top-color: rgba(223, 186, 114, 0.24);
}

.nj-gt-cp-box.is-night .nj-gt-inc-sec-ttl,
.nj-gt-night .nj-gt-inc-sec-ttl,
[data-theme="night"] .nj-gt-inc-sec-ttl {
  color: #DFBA72;
}

.nj-gt-cp-box.is-night .nj-gt-inc-btn,
.nj-gt-night .nj-gt-inc-btn,
[data-theme="night"] .nj-gt-inc-btn {
  background: #231B2E;
  border-color: rgba(223, 186, 114, 0.48);
  color: #F3ECE0;
}

.nj-gt-cp-box.is-night .nj-gt-inc-btn.is-battle,
.nj-gt-night .nj-gt-inc-btn.is-battle,
[data-theme="night"] .nj-gt-inc-btn.is-battle {
  background: #C93A2E;
  border-color: #F28B82;
  color: #FFFFFF;
}

.nj-gt-cp-box.is-night .nj-gt-inc-btn.is-gm,
.nj-gt-night .nj-gt-inc-btn.is-gm,
[data-theme="night"] .nj-gt-inc-btn.is-gm {
  background: #1F6E61;
  border-color: #3CE0CE;
  color: #FFFFFF;
}

.nj-gt-spell-banner.is-night,
.nj-gt-night .nj-gt-spell-banner,
[data-theme="night"] .nj-gt-spell-banner {
  background: rgba(20, 15, 29, 0.94);
  border-color: rgba(223, 186, 114, 0.56);
  border-left-color: #E0463A;
  color: #F3ECE0;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.45);
}

.nj-gt-spell-banner.is-night .nj-gt-spell-banner-name,
.nj-gt-night .nj-gt-spell-banner .nj-gt-spell-banner-name,
[data-theme="night"] .nj-gt-spell-banner .nj-gt-spell-banner-name {
  color: #F7DC9E;
}

.nj-gt-spell-banner.is-night .nj-gt-spell-banner-sub,
.nj-gt-night .nj-gt-spell-banner .nj-gt-spell-banner-sub,
[data-theme="night"] .nj-gt-spell-banner .nj-gt-spell-banner-sub {
  color: #D2C7DC;
}

@media (max-width: 480px) {
  .nj-gt-incident-bar.is-active {
    padding: 9px 9px;
  }
  .nj-gt-inc-actions {
    flex-direction: column;
    align-items: stretch;
  }
  .nj-gt-inc-btn {
    width: 100%;
  }
  .nj-gt-spell-banner {
    top: 52px;
    max-width: calc(100vw - 16px);
    padding: 5px 10px;
  }
}

/* ═══ nj_global_fx_off 零延迟降级 + 系统减弱动态兼容 ═══ */
body.nj_global_fx_off .nj-gt-root *,
body.nj_global_fx_off .nj-gt-overlay *,
.nj-gt-root.nj-gt-fx-off *,
.nj-gt-overlay.nj-gt-fx-off * {
  animation-duration: 0.001ms !important;
  animation-iteration-count: 1 !important;
  transition-duration: 0.001ms !important;
}

@media (prefers-reduced-motion: reduce) {
  .nj-gt-root *,
  .nj-gt-overlay * {
    animation-duration: 0.001ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.001ms !important;
  }
}
`;

function injectGaotianStyle(targetDoc) {
  const doc = targetDoc || (typeof document !== 'undefined' ? document : null);
  if (!doc || !doc.head) return null;
  let styleEl = doc.getElementById(GAOTIAN_STYLE_ID);
  if (!styleEl) {
    styleEl = doc.createElement('style');
    styleEl.id = GAOTIAN_STYLE_ID;
    doc.head.appendChild(styleEl);
  }
  if (styleEl.textContent !== GAOTIAN_CSS) {
    styleEl.textContent = GAOTIAN_CSS;
  }
  return styleEl;
}

function registerGaotianTheme(host) {
  if (!host || !host.theme || typeof host.theme.register !== 'function') return false;
  host.theme.register({
    id: 'gaotian',
    priority: 60,
    css: GAOTIAN_CSS,
    match(ctx) {
      const region = String((ctx && (ctx.region || ctx.district || ctx.area)) || '');
      return /高天神原|高天原|神域/.test(region);
    },
    mount(mes, ctx) {
      if (!mes || !mes.classList) return;
      const isNight = detectGaotianNightPhase(ctx);
      mes.classList.add('nj-gt-root');
      mes.classList.toggle('nj-gt-night', isNight);
      mes.setAttribute('data-theme', isNight ? 'night' : 'light');
    },
    unmount(mes) {
      if (!mes || !mes.classList) return;
      mes.classList.remove('nj-gt-root', 'nj-gt-night');
      mes.removeAttribute('data-theme');
    },
  });
  return true;
}

    /* >>> MODULE: 02_gaotian_audio.js >>> */
// 02_gaotian_audio.js · P.ChordGaotianAudio
const ChordGaotianAudio=(()=>{
const T=f=>{try{return f()}catch(e){}},M=Math,R=M.random,X=M.max,N=M.min,
P=T(()=>parent.document&&parent)||globalThis,D0=P.document,
FT=['bandpass','lowpass','highpass'],WT=['sine','triangle','square'],LP=f=>[f,,,,1],HP=f=>[f,,,,2],
la={},sp={},ba={},vs=[],tm=new Set(),LS=T(()=>P.localStorage),ls=k=>T(()=>LS.getItem(k)),fx0=()=>ls('nj_global_fx_off')==='1',
em=()=>mu||fx0()||ls('nj_battle_sfx')==='0'||(ls('nj_gt_muted')===null&&ls('nj_battle_muted')==='1'),
S=(x,v,t)=>x.setValueAtTime(v,t),E=(x,v,t)=>x.exponentialRampToValueAtTime(v,t),L=(x,v,t)=>x.linearRampToValueAtTime(v,t),
D=(f,m)=>{const i=setTimeout(()=>{tm.delete(i);f()},m);tm.add(i)},gm=ls('nj_gt_muted');
let c,ms,mg,sh,wB,pB,lp=1,V=.68,mu=(gm!==null?gm:ls('nj_battle_muted'))==='1',hT,mL=0,bd=0,T0=0,P0=1;
const ct=()=>c.currentTime,cs=k=>c&&c.state===(k?'running':'suspended')&&c[k?'suspend':'resume']().catch(()=>{}),
J=(v,p)=>{let r=1+(R()*2-1)*p;if(p===.04){if(M.abs(r-lp)<.015)r=1+(r>=1?-.025:.025);lp=r}return v*r},
rmp=(g,to,d,e)=>c&&g&&T(()=>{const t=ct();g.cancelScheduledValues(t);S(g,X(1e-4,g.value),t);(e?E:L)(g,to,t+d)}),
ac=()=>{
const sfx=T(()=>P.ChordSfx25D);
if(c&&c===T(()=>P.__chordSharedAudioCtx))return!mu&&cs(0),c;
T(()=>sfx&&typeof sfx.unlock==='function'&&sfx.unlock());
const shared=T(()=>P.__chordSharedAudioCtx);
if(!shared||typeof shared.createGain!=='function')return null;
return T(()=>{
c=shared;const t=ct(),sr=c.sampleRate,cp=c.createDynamicsCompressor(),cv=new Float32Array(256);
ms=c.createGain();mg=ms.gain;S(mg,mu?1e-4:V,t);
S(cp.threshold,-14,t);S(cp.knee,18,t);S(cp.ratio,6,t);S(cp.attack,.004,t);S(cp.release,.12,t);
ms.connect(cp);cp.connect(c.destination);
sh=c.createWaveShaper();for(let i=0;i<256;i++)cv[i]=M.tanh(1.6*(i/128-1));sh.curve=cv;sh.connect(ms);
wB=c.createBuffer(1,sr,sr);pB=c.createBuffer(1,sr,sr);
const wd=wB.getChannelData(0),pd=pB.getChannelData(0);let b=0;
for(let i=0;i<sr;i++){const w=R()*2-1;wd[i]=w;b=.98*b+w*.18;pd[i]=X(-1,N(1,b+w*.22))}
return!mu&&cs(0),c
})||null
},
F=(t,d,f)=>{const n=c.createBiquadFilter(),q=n.frequency;n.type=FT[f[4]||0];S(q,f[0],t);f[3]&&E(q,f[3],t+d*.45);f[2]&&E(q,X(40,f[2]),t+d);f[1]&&S(n.Q,f[1],t);return n},
G=(s,t,d,pk,ak,fl,ds,sg,off)=>{
const g=c.createGain(),gn=g.gain,en=t+d+.02;S(gn,1e-4,t);
sg?sg.map(([x,l])=>L(gn,X(1e-4,J(l,.06)),t+x)):(L(gn,X(2e-4,J(pk,.06)),t+X(1e-3,ak||.002)),E(gn,1e-4,t+d));
let n=fl?s.connect(F(t,d,fl)):s;fl&&fl[5]&&(n=n.connect(F(t,d,HP(fl[5]))));
n.connect(g);g.connect(ds||ms);off?s.start(t,off):s.start(t);s.stop(en);
while(vs.length>=8){const o=vs.shift();rmp(o.g,1e-4,.025,1);T(()=>o.s.stop(ct()+.03))}
const v={g:gn,s};vs.push(v);D(()=>{const i=vs.indexOf(v);i>=0&&vs.splice(i,1)},X(40,(en-ct())*1e3+30))
},
O=(dt,f1,f2,d,tp,pk,fl,ak,ds)=>{const t=T0+dt,o=c.createOscillator(),q=o.frequency;o.type=WT[tp];S(q,X(20,f1*P0),t);f2&&E(q,X(20,f2*P0),t+d);G(o,t,d,pk,ak,fl,ds)},
Z=(dt,pf,d,pk,fl,ak,ds,sg)=>{const s=c.createBufferSource();s.buffer=pf?pB:wB;s.loop=!0;G(s,T0+dt,d,pk,ak||.001,fl||[1200],ds,sg,R()*.5)},
FX={
wood_tap:[45,()=>{O(0,360,190,.052,1,.16,[520,2.8]);Z(0,0,.014,.09,[1650,3.5])}],
hyoshigi:[90,o=>{const h=(d,s,g)=>{O(d,1180*s,1160*s,.09,0,.14*g,HP(420));O(d,2460*s,2400*s,.06,1,.09*g,HP(420));Z(d,0,.012,.15*g,[3200,2.2])};h(0,1,1);o.double&&h(.115,1.02,.82)}],
washi_turn:[90,()=>{Z(0,1,.22,.13,[900,1.4,1150,2300],.035);Z(.095,0,.028,.05,[3100,2.6],.003)}],
lantern_blow:[240,o=>{Z(0,1,.21,.14,[480,1.8,360,980],.045);Z(.16,0,.13,.11,[4800,2.4,2200,,,2600],.008);O(.18,150,72,.12,0,.07,LP(320),.008);o.onSilenceEnd&&D(o.onSilenceEnd,480)}],
tube_shake:[260,()=>{const v=F(T0,.34,[640,1.6]);v.connect(ms);[0,.04,.08,.12,.16,.2,.23,.27,.3].map(d=>{const a=X(0,d+(R()-.5)*.022),f=780+R()*640;O(a,f,f*.72,.022,1,.05+R()*.05,0,.001,v);Z(a,0,.008,.06,[2400,3.2],0,v)})}],
stick_drop:[120,()=>{[[0,1,1,1],[.068,1.07,.65,.48],[.112,1.12,.5,.18]].map(([d,s,q,g])=>{O(d,920*s,540*s,.032*q,1,.15*g,[1100,3],.001);O(d,2180*s,2100*s,.024*q,0,.07*g,0,.001);Z(d,0,.01*q,.12*g,[3400,2.5])})}],
goshuin_stamp:[200,o=>{O(0,145,48,.18,0,.26,LP(260));O(0,310,140,.045,1,.14,[420,2]);Z(.012,1,.055,.08,[950,1.5,500],.004);o.withChime&&D(()=>play('furin_chime',{scale:.6}),130)}],
wax_crack:[260,()=>{Z(0,0,.018,.18,[3800,4.5]);Z(.038,0,.024,.14,[2900,4.5]);O(0,1680,720,.016,2,.06,HP(1200),.001);Z(.19,0,.25,.11,[1800,2.2,3600],.01,0,[[.03,.09],[.11,.13],[.18,.06],[.25,1e-4]])}],
furin_chime:[180,o=>{const s=o.scale||1;[[1568,1.35,.09],[1571.5,1.3,.03],[4321,.78,.045],[8473,.36,.022]].map(([f,d,a])=>O(0,f,f*.998,d,0,a*s,0,.003))}],
taiko_hit:[320,()=>{O(0,112,52,.62,0,.28,LP(280),.004,sh);O(0,240,110,.045,1,.14,0,0,sh);Z(0,1,.065,.14,[380,1.4],.003,sh)}],
heartbeat_loop:[320,o=>{const l=X(.08,N(.18,.08+((o.miasma||mL)/100)*.1));O(0,68,44,.12,0,l,LP(140),.012);O(.165,58,38,.14,0,l*.78,LP(140),.012)}]
},
syn=(k,o)=>{ac()&&FX[k]&&(T0=ct()+.002,P0=J(1,.04),FX[k][1](o||{}))},
play=(id,o)=>{
const k=(id+'').replace(/^gt_/,''),n=Date.now(),u=sp[id]||sp[k];
if(em()||V<=0||!FX[k]||(la[k]&&n-la[k]<FX[k][0]))return!1;la[k]=n;
if(u&&!ba[u]&&P.Audio&&T(()=>{const a=new P.Audio(u),p=(a.volume=X(0,N(1,V)),a.play());p?.catch?.(()=>{ba[u]=1;syn(k,o)});return 1}))return!0;
return u&&(ba[u]=1),syn(k,o),!0
},
sH=()=>{hT&&(clearInterval(hT),hT=0)},
hB=m=>{mL=+m||0;sH();if(em()||mL<60)return;let k=0;const f=()=>{if(em()||mL<60)return sH();play('heartbeat_loop',{miasma:mL});mL>=80&&!(k++&1)&&play('taiko_hit')};f();hT=setInterval(f,mL>=80?1800:2400)},
fo=m=>{sH();tm.forEach(clearTimeout);tm.clear();const d=X(.04,(+m||250)/1e3);rmp(mg,1e-4,d,1);c&&setTimeout(()=>cs(1),d*1e3+15|0)},
fi=()=>{if(!c||!mg||em())return;cs(0);rmp(mg,V,.18,0);mL>=60&&!em()&&hB(mL)},
setMuted=f=>(mu=!!f,T(()=>LS.setItem('nj_gt_muted',mu?'1':'0')),mu?fo(120):fi(),mu),
api={play,unlock:()=>!!ac(),isMuted:()=>em(),setMuted,toggleMute:()=>setMuted(!mu),setVolume:v=>(V=X(0,N(1,+v)),mg&&!em()&&S(mg,X(1e-4,V),ct()),V),registerSample:(i,u)=>{i&&u&&(sp[i]=u)},startHeartbeat:hB,stopHeartbeat:sH,setMiasma:hB,fadeOutAndSuspend:fo,close:()=>{mL=0;fo(250)},listSfx:()=>Object.keys(FX).map(k=>'gt_'+k)};
if(!bd&&D0&&P&&P.addEventListener){bd=1;const B=(e,k,f)=>e.addEventListener(k,f),sy=ev=>{const d=ev&&ev.detail;if(d&&typeof d.muted==='boolean'){mu=d.muted}else{const g=ls('nj_gt_muted');mu=(g!==null?g:ls('nj_battle_muted'))==='1'}em()?fo(120):fi()};B(D0,'visibilitychange',()=>D0.hidden?fo(250):fi());B(P,'pagehide',()=>fo(250));B(P,'nj:fx-toggle',()=>em()?fo(120):mL>=60&&hB(mL));B(P,'nj:battle-mute',sy);B(P,'storage',sy)}
return T(()=>{P.ChordGaotianAudio=api}),api
})();

    /* >>> MODULE: 02_state_and_guard.js >>> */
    /* =====================================================================
       02_state_and_guard.js —— 高天神原区状态懒初始化、确定性防 SL、
       自由口述净化、单轮步进钳位、防复算水印与安全串行写入通道
       ===================================================================== */
    const GT_DISTRICT = '高天神原区';
    const GT_MAX_FAITH = 10000;
    const GT_MAX_FAITH_STEP = 600;
    const GT_MAX_COIN_STEP = 3000;
    const GT_MAX_FINE = 50000;

    const GT_ALIASES = Object.freeze({
      '愿力': '当前愿力',
      '区域愿力': '当前愿力',
      '香火': '当前愿力',
      '罚单': '神域罚单',
      '御守': '御守阶位',
    });

    const GT_TIERS = Object.freeze([
      { min: 0,    name: '过路香客', code: 'TIER 01' },
      { min: 200,  name: '朱砂常客', code: 'TIER 02' },
      { min: 1000, name: '神域客卿', code: 'TIER 03' },
      { min: 4000, name: '逢魔名宿', code: 'TIER 04' },
      { min: 8000, name: '神原客神', code: 'TIER 05' },
    ]);

    const GT_OMAMORI_RANKS = Object.freeze(['无', '白纸符', '朱砂守', '金线鸣神守', '紫藤隙间印']);
    const GT_STAKE_CAPS = Object.freeze({
      '无': 100,
      '白纸符': 200,
      '朱砂守': 500,
      '金线鸣神守': 1200,
      '紫藤隙间印': 2500,
    });

    const GT_INCIDENT_LEVELS = Object.freeze([
      { level: 0, min: 0,  code: 'CALM',      label: '平稳',     tone: 'calm' },
      { level: 1, min: 1,  code: 'STIRRING',  label: '异象初现', tone: 'warn' },
      { level: 2, min: 30, code: 'SPREADING', label: '雾蚀蔓延', tone: 'alert' },
      { level: 3, min: 60, code: 'CRITICAL',  label: '结界动摇', tone: 'danger' },
      { level: 4, min: 85, code: 'CLIMAX',    label: '异变临顶', tone: 'crimson' },
    ]);

    const GT_INJECTION_RE = /<\/?(?:UpdateVariable|chord_[a-z0-9_]+|tbattle|roll|say|banter|ultimate|bond)\b|stat_data\.|_\.(?:set|add|assign|unset)\b|\[前端已结算|\[UI_TX_APPLIED/i;

    let _gtInflightCommit = false;
    let _gtStreamingActive = false;

    function gtClamp(v, lo, hi) {
      const n = Number(v);
      if (!Number.isFinite(n)) return lo;
      return Math.max(lo, Math.min(hi, n));
    }

    function gtInt(v, fallback) {
      const n = Number(v);
      if (!Number.isFinite(n)) return fallback;
      return Math.trunc(n);
    }

    function gtDeriveTier(faith) {
      const f = gtClamp(gtInt(faith, 0), 0, GT_MAX_FAITH);
      let picked = GT_TIERS[0];
      for (let i = 0; i < GT_TIERS.length; i++) {
        if (f >= GT_TIERS[i].min) picked = GT_TIERS[i];
      }
      return picked.name;
    }

    function gtResolveOmamoriFromBag(sd) {
      const bag = sd && sd['背包'];
      let bestIdx = 0;
      const scanText = (txt) => {
        const s = String(txt || '');
        for (let i = GT_OMAMORI_RANKS.length - 1; i >= 1; i--) {
          if (s.indexOf(GT_OMAMORI_RANKS[i]) >= 0 && i > bestIdx) {
            bestIdx = i;
            break;
          }
        }
      };
      if (Array.isArray(bag)) {
        bag.forEach(item => {
          if (!item) return;
          if (typeof item === 'string') { scanText(item); return; }
          const qty = item['数量'] != null ? Number(item['数量']) : 1;
          if (Number.isFinite(qty) && qty <= 0) return;
          scanText(item['名称'] || item.name || item['物品'] || '');
        });
      } else if (bag && typeof bag === 'object') {
        Object.keys(bag).forEach(k => {
          const v = bag[k];
          if (v && typeof v === 'object' && v['数量'] != null && Number(v['数量']) <= 0) return;
          if (typeof v === 'number' && v <= 0) return;
          scanText(k);
          if (v && typeof v === 'object') scanText(v['名称'] || v.name || '');
        });
      }
      return GT_OMAMORI_RANKS[bestIdx];
    }

    function gtGetStakeCap(omamoriRank) {
      return GT_STAKE_CAPS[String(omamoriRank || '无')] || GT_STAKE_CAPS['无'];
    }

    /* ----- 1. FNV-1a 32 位确定性防 SL 种子引擎 ----- */
    function fnv1a32(str) {
      const s = String(str || '');
      let h = 0x811c9dc5;
      for (let i = 0; i < s.length; i++) {
        h ^= s.charCodeAt(i);
        h = Math.imul(h, 0x01000193);
      }
      return h >>> 0;
    }

    function getGameDayKey(sd) {
      try {
        const cal = (P && P.ChordCalendar) || (typeof globalThis !== 'undefined' && globalThis.ChordCalendarCore) || null;
        if (cal && typeof cal.getGameDayKey === 'function') return cal.getGameDayKey(sd);
      } catch (e) {}
      const w = (sd && sd['世界']) || {};
      const dateStr = String(w['纪年日期'] || w['日期'] || w['当前日期'] || '').trim();
      if (dateStr) return dateStr;
      const dayNum = w['天数'] != null ? w['天数'] : w['第几天'];
      if (dayNum != null && String(dayNum).trim() !== '') return 'D' + String(dayNum).trim();
      const timeStr = String(w['时间'] || '').trim();
      const m = timeStr.match(/第?\s*(\d+)\s*天|(\d{1,4}[-/年]\d{1,2}[-/月]\d{1,2})/);
      if (m) return m[2] || ('D' + m[1]);
      return 'D0';
    }

    function getTimeBucket(sd) {
      const w = (sd && sd['世界']) || {};
      const t = String(w['时间段'] || w['当前时间'] || w['时段'] || '');
      if (/黄昏|逢魔|暮|傍晚/.test(t)) return '逢魔';
      if (/入夜|夜|深夜|子夜|午夜|凌晨/.test(t)) return '夜';
      return '昼';
    }

    function isOumagatokiPhase(sd) {
      const bucket = getTimeBucket(sd);
      return bucket === '逢魔' || bucket === '夜';
    }

    function computeDailySeed(chatToken, dayKey, scope, drawIndex) {
      const raw = [
        String(chatToken || 'default_chat'),
        String(dayKey || 'D0'),
        String(scope || 'shrine'),
        String(gtInt(drawIndex, 1)),
      ].join('|');
      const hash = fnv1a32(raw);
      return {
        key: raw,
        hash,
        unit: hash / 4294967296,
      };
    }

    function getHyakumonogatariDecay(sessionCount) {
      const k = Math.max(1, gtInt(sessionCount, 1));
      if (k <= 2) return 1.0;
      return Math.max(0.15, 0.30 * Math.pow(0.5, k - 3));
    }

    /* ----- 2. 老档只读归一化与按需懒初始化（未进区 0 污染） ----- */
    function isInGaotianDistrict(sd) {
      const w = (sd && sd['世界']) || {};
      const cur = String(w['当前大区'] || w['大区'] || '');
      const loc = String(w['具体地点'] || w['地点'] || '');
      return cur.indexOf(GT_DISTRICT) >= 0 || loc.indexOf(GT_DISTRICT) >= 0;
    }

    function buildDefaultGaotianSkeleton() {
      return {
        '当前愿力': 0,
        '当前神格': '过路香客',
        '御守阶位': '无',
        '神域罚单': 0,
        '逢魔戒严': false,
        '言灵欠账': false,
        '当期焦点': '',
        '突破豁免': false,
        '神域': { '状态': '平稳', '今日运势': '无', '残污': 0, '焦点': '', '档案': {} },
        '百物语': { '状态': '无', '青灯盏数': 0, '戏苑热度': 0, '焦点': '', '档案': {} },
        '渡魂': { '状态': '无', '待渡执念': 0, '焦点': '', '档案': {} },
      };
    }

    function readGaotianView(sd) {
      const base = buildDefaultGaotianSkeleton();
      const raw = (sd && sd['区域机制'] && sd['区域机制'][GT_DISTRICT]) || null;
      if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
        const merged = Object.assign({}, raw);
        Object.keys(GT_ALIASES).forEach(alias => {
          const target = GT_ALIASES[alias];
          if (merged[target] === undefined && merged[alias] !== undefined) {
            merged[target] = merged[alias];
          }
        });
        base['当前愿力'] = gtClamp(gtInt(merged['当前愿力'], 0), 0, GT_MAX_FAITH);
        base['当前神格'] = gtDeriveTier(base['当前愿力']);
        const bagRank = gtResolveOmamoriFromBag(sd);
        const rawRank = String(merged['御守阶位'] || '无');
        base['御守阶位'] = GT_OMAMORI_RANKS.indexOf(bagRank) > GT_OMAMORI_RANKS.indexOf(rawRank) ? bagRank : rawRank;
        base['神域罚单'] = gtClamp(gtInt(merged['神域罚单'], 0), 0, GT_MAX_FINE);
        base['逢魔戒严'] = Boolean(merged['逢魔戒严']);
        base['言灵欠账'] = Boolean(merged['言灵欠账']);
        base['当期焦点'] = String(merged['当期焦点'] || '').slice(0, 36);
        base['突破豁免'] = Boolean(merged['突破豁免']);

        if (merged['神域'] && typeof merged['神域'] === 'object') {
          Object.assign(base['神域'], merged['神域']);
          base['神域']['残污'] = gtClamp(gtInt(base['神域']['残污'], 0), 0, 100);
          if (!base['神域']['档案'] || typeof base['神域']['档案'] !== 'object') base['神域']['档案'] = {};
        }
        if (merged['百物语'] && typeof merged['百物语'] === 'object') {
          Object.assign(base['百物语'], merged['百物语']);
          base['百物语']['青灯盏数'] = gtClamp(gtInt(base['百物语']['青灯盏数'], 0), 0, 100);
          base['百物语']['戏苑热度'] = gtClamp(gtInt(base['百物语']['戏苑热度'], 0), 0, 100);
          if (!base['百物语']['档案'] || typeof base['百物语']['档案'] !== 'object') base['百物语']['档案'] = {};
        }
        if (merged['渡魂'] && typeof merged['渡魂'] === 'object') {
          Object.assign(base['渡魂'], merged['渡魂']);
          base['渡魂']['待渡执念'] = gtClamp(gtInt(base['渡魂']['待渡执念'], 0), 0, 20);
          if (!base['渡魂']['档案'] || typeof base['渡魂']['档案'] !== 'object') base['渡魂']['档案'] = {};
        }
      } else {
        base['御守阶位'] = gtResolveOmamoriFromBag(sd);
      }
      return base;
    }

    function ensureGaotianState(sd) {
      if (!sd || typeof sd !== 'object') return buildDefaultGaotianSkeleton();
      if (!sd['区域机制'] || typeof sd['区域机制'] !== 'object' || Array.isArray(sd['区域机制'])) {
        sd['区域机制'] = {};
      }
      const existing = sd['区域机制'][GT_DISTRICT];
      const normalized = readGaotianView(sd);
      if (!existing || typeof existing !== 'object' || Array.isArray(existing)) {
        sd['区域机制'][GT_DISTRICT] = normalized;
      } else {
        Object.keys(GT_ALIASES).forEach(alias => {
          const target = GT_ALIASES[alias];
          if (existing[target] === undefined && existing[alias] !== undefined) {
            existing[target] = existing[alias];
          }
          if (alias in existing) delete existing[alias];
        });
        Object.keys(normalized).forEach(k => {
          if (existing[k] === undefined || existing[k] === null) {
            existing[k] = normalized[k];
          } else if (typeof normalized[k] === 'object' && !Array.isArray(normalized[k])) {
            if (typeof existing[k] !== 'object' || Array.isArray(existing[k])) existing[k] = normalized[k];
            else {
              Object.keys(normalized[k]).forEach(sub => {
                if (existing[k][sub] === undefined || existing[k][sub] === null) existing[k][sub] = normalized[k][sub];
              });
            }
          }
        });
      }
      return sd['区域机制'][GT_DISTRICT];
    }

    /* ----- 3. 自由口述 / 自拟言灵净化拦截 ----- */
    function sanitizeKotodamaInput(raw) {
      const cleaned = String(raw || '')
        .replace(/[\u0000-\u001F\u007F]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
      if (cleaned.length < 8) {
        return { ok: false, text: '', reason: '言灵口述至少需要 8 个字，请完整陈述。' };
      }
      if (cleaned.length > 120) {
        return { ok: false, text: cleaned.slice(0, 120), reason: '言灵口述不可超过 120 字，请精炼措辞。' };
      }
      if (GT_INJECTION_RE.test(cleaned)) {
        return { ok: false, text: '', reason: '言灵只承人言，不可夹带系统标签或变量指令。' };
      }
      return { ok: true, text: cleaned, reason: '' };
    }

    /* ----- 4. 单轮愿力 ±600 / 弦币钳位 & 派生同步守护 ----- */
    function applyGaotianGuard(sd, beforeSd) {
      if (!sd || typeof sd !== 'object') return;
      const gt = ensureGaotianState(sd);
      const prevGt = readGaotianView(beforeSd || {});

      // 愿力步进钳位：无突破豁免单轮上限 ±600
      const rawNextFaith = gtClamp(gtInt(gt['当前愿力'], prevGt['当前愿力']), 0, GT_MAX_FAITH);
      const faithDelta = rawNextFaith - prevGt['当前愿力'];
      if (Math.abs(faithDelta) > GT_MAX_FAITH_STEP) {
        if (gt['突破豁免'] === true) {
          gt['当前愿力'] = rawNextFaith;
          gt['突破豁免'] = false;
        } else {
          gt['当前愿力'] = gtClamp(
            prevGt['当前愿力'] + (faithDelta > 0 ? GT_MAX_FAITH_STEP : -GT_MAX_FAITH_STEP),
            0,
            GT_MAX_FAITH
          );
        }
      } else {
        gt['当前愿力'] = rawNextFaith;
      }

      // 派生字段只读重算
      gt['当前神格'] = gtDeriveTier(gt['当前愿力']);
      const bagRank = gtResolveOmamoriFromBag(sd);
      if (GT_OMAMORI_RANKS.indexOf(bagRank) > GT_OMAMORI_RANKS.indexOf(String(gt['御守阶位'] || '无'))) {
        gt['御守阶位'] = bagRank;
      }

      // 罚单与子块数值钳位
      gt['神域罚单'] = gtClamp(gtInt(gt['神域罚单'], 0), 0, GT_MAX_FINE);
      gt['当期焦点'] = String(gt['当期焦点'] || '').slice(0, 36);
      if (gt['神域']) gt['神域']['残污'] = gtClamp(gtInt(gt['神域']['残污'], 0), 0, 100);
      if (gt['百物语']) {
        gt['百物语']['青灯盏数'] = gtClamp(gtInt(gt['百物语']['青灯盏数'], 0), 0, 100);
        gt['百物语']['戏苑热度'] = gtClamp(gtInt(gt['百物语']['戏苑热度'], 0), 0, 100);
      }
      if (gt['渡魂']) gt['渡魂']['待渡执念'] = gtClamp(gtInt(gt['渡魂']['待渡执念'], 0), 0, 20);

      // 主角弦币单轮交互台净流入钳位与防负数
      const hero = sd['主角'];
      const prevHero = beforeSd && beforeSd['主角'];
      if (hero && typeof hero === 'object' && hero['弦币'] !== undefined) {
        const prevCoin = Math.max(0, gtInt(prevHero && prevHero['弦币'], 0));
        let nextCoin = Math.max(0, gtInt(hero['弦币'], prevCoin));
        if (nextCoin - prevCoin > GT_MAX_COIN_STEP) {
          nextCoin = prevCoin + GT_MAX_COIN_STEP;
        }
        hero['弦币'] = nextCoin;
      }
    }

    /* ----- 5. 防 AI 复算事务水印（_lastUiTx） ----- */
    function makeTxId(prefix) {
      const ts = Math.floor(Date.now() / 1000);
      const tag = fnv1a32(String(prefix || 'gt') + '|' + String(ts) + '|' + String(performance && performance.now ? performance.now() : ts))
        .toString(16)
        .slice(0, 4);
      return `${prefix || 'gt'}_${ts}_${tag}`;
    }

    function stampLastUiTx(sd, txMeta) {
      const gt = ensureGaotianState(sd);
      const tx = {
        txId: String((txMeta && txMeta.txId) || makeTxId('gt')),
        source: String((txMeta && txMeta.source) || 'gaotian_ui'),
        ts: Math.floor(Date.now() / 1000),
        applied: true,
        summary: String((txMeta && txMeta.summary) || '').slice(0, 120),
        delta: (txMeta && txMeta.delta && typeof txMeta.delta === 'object') ? txMeta.delta : {},
        noReapply: true,
      };
      if (!gt['神域']['档案'] || typeof gt['神域']['档案'] !== 'object') gt['神域']['档案'] = {};
      gt['神域']['档案']._lastUiTx = tx;
      sd._lastUiTx = tx;
      return tx;
    }

    function buildAntiReapplyTail(txId) {
      return `[UI_TX_APPLIED txId=${String(txId || '')}｜弦币/愿力/签运/罚单/好感已由前端实时落账，请AI直接承接剧情演出，严禁在UpdateVariable中重复增减上述数值]`;
    }

    /* ----- 6. 流式生成锁与安全串行写入通道（writeGaotianStat） ----- */
    function isStreamingLocked() {
      if (_gtStreamingActive || _gtInflightCommit) return true;
      try {
        if (P.SillyTavern && P.SillyTavern.is_send_press) return true;
        if (P.is_send_press) return true;
      } catch (e) {}
      return false;
    }

    function bindStreamingLocks() {
      const ev = host && host.events;
      if (ev && typeof ev.on === 'function') {
        ev.on('generation:started', () => { _gtStreamingActive = true; });
        ev.on('generation:ended', () => { _gtStreamingActive = false; });
        ev.on('generation:stopped', () => { _gtStreamingActive = false; });
      }
    }
    bindStreamingLocks();

    async function writeGaotianStat(payload, mutator, opts) {
      if (typeof mutator !== 'function') return { ok: false, reason: 'invalid_mutator' };
      if (isStreamingLocked()) return { ok: false, reason: 'streaming_locked' };
      const mvuBus = host && host.mvu;
      if (!mvuBus || typeof mvuBus.commit !== 'function') return { ok: false, reason: 'no_mvu_bus' };

      const o = opts || {};
      const chatToken = typeof mvuBus.getChatToken === 'function' ? mvuBus.getChatToken() : '';
      if (!chatToken && o.requireChatToken) return { ok: false, reason: 'missing_chat_token' };

      _gtInflightCommit = true;
      try {
        const res = await mvuBus.commit(
          (sd, beforeSd) => {
            const gt = ensureGaotianState(sd);
            const r = mutator(sd, gt, payload, beforeSd);
            if (r === false) return false;
            applyGaotianGuard(sd, beforeSd);
            if (o.txMeta) stampLastUiTx(sd, o.txMeta);
            return true;
          },
          {
            source: String(o.source || 'gaotian_ui'),
            chatToken,
            runGuard: true,
            sendText: o.sendText,
            dedupeKey: o.dedupeKey,
          }
        );
        return res;
      } finally {
        _gtInflightCommit = false;
      }
    }

    /* ----- 7. V2 异变状态机与神域档案只读/写入辅助（零新增 MVU 顶层键，2层剥离 0-Token） ----- */
    function resolveGaotianViewInput(st) {
      if (!st || typeof st !== 'object') return buildDefaultGaotianSkeleton();
      // 支持直接传入完整 stat_data 或已归一化的高天神原区切片
      if (st['区域机制'] && typeof st['区域机制'] === 'object') {
        return readGaotianView(st);
      }
      if ('神域' in st || '当前愿力' in st || '逢魔戒严' in st || '当期焦点' in st) {
        return readGaotianView({ '区域机制': { [GT_DISTRICT]: st } });
      }
      return readGaotianView(st);
    }

    function normalizeClueEntry(item, idx) {
      if (item === null || item === undefined) return null;
      if (typeof item === 'string') {
        const text = item.trim().slice(0, 160);
        if (!text) return null;
        return { id: `clue_${idx}`, text, source: '', ts: 0, verified: false };
      }
      if (typeof item !== 'object') return null;
      const text = String(item.text || item.title || item.content || item['内容'] || item['线索'] || '').trim().slice(0, 160);
      if (!text) return null;
      return {
        id: String(item.id || `clue_${idx}`).trim().slice(0, 48),
        text,
        source: String(item.source || item['来源'] || '').trim().slice(0, 48),
        ts: gtInt(item.ts, 0),
        verified: Boolean(item.verified || item['已证实']),
      };
    }

    function normalizeSuspectEntry(item, idx) {
      if (item === null || item === undefined) return null;
      if (typeof item === 'string') {
        const name = item.trim().slice(0, 48);
        if (!name) return null;
        return { id: `susp_${idx}`, name, suspicion: 30, note: '', status: '在查', ts: 0 };
      }
      if (typeof item !== 'object') return null;
      const name = String(item.name || item.target || item['姓名'] || item['人物'] || '').trim().slice(0, 48);
      if (!name) return null;
      return {
        id: String(item.id || `susp_${idx}`).trim().slice(0, 48),
        name,
        suspicion: gtClamp(gtInt(item.suspicion != null ? item.suspicion : item['嫌疑度'], 30), 0, 100),
        note: String(item.note || item.reason || item['备注'] || '').trim().slice(0, 120),
        status: String(item.status || item['状态'] || '在查').trim().slice(0, 24),
        ts: gtInt(item.ts, 0),
      };
    }

    function normalizeDebtEntry(item, idx) {
      if (item === null || item === undefined) return null;
      if (typeof item === 'string') {
        const note = item.trim().slice(0, 120);
        if (!note) return null;
        return { id: `debt_${idx}`, creditor: '未知债主', item: note, amount: 0, settled: false, note: '', ts: 0 };
      }
      if (typeof item !== 'object') return null;
      const creditor = String(item.creditor || item.name || item['债主'] || item['人物'] || '未知债主').trim().slice(0, 48);
      const debtItem = String(item.item || item.reason || item['事由'] || item['账目'] || '').trim().slice(0, 100);
      const amount = gtClamp(gtInt(item.amount != null ? item.amount : item['金额'], 0), 0, GT_MAX_FINE);
      if (!debtItem && amount <= 0 && creditor === '未知债主') return null;
      return {
        id: String(item.id || `debt_${idx}`).trim().slice(0, 48),
        creditor,
        item: debtItem || '口头挂账',
        amount,
        settled: Boolean(item.settled || item['已结清']),
        note: String(item.note || item['备注'] || '').trim().slice(0, 120),
        ts: gtInt(item.ts, 0),
      };
    }

    function readIncidentArchive(st) {
      const gt = resolveGaotianViewInput(st);
      const shrine = (gt && gt['神域'] && typeof gt['神域'] === 'object') ? gt['神域'] : {};
      const arc = (shrine['档案'] && typeof shrine['档案'] === 'object' && !Array.isArray(shrine['档案']))
        ? shrine['档案']
        : {};

      const rawClues = Array.isArray(arc.clues) ? arc.clues : (Array.isArray(arc['线索']) ? arc['线索'] : []);
      const rawSuspects = Array.isArray(arc.suspects) ? arc.suspects
        : (Array.isArray(arc['黑幕嫌疑']) ? arc['黑幕嫌疑'] : (Array.isArray(arc['嫌疑']) ? arc['嫌疑'] : []));
      const rawDebts = Array.isArray(arc.debts) ? arc.debts
        : (Array.isArray(arc['坏女人挂账']) ? arc['坏女人挂账'] : (Array.isArray(arc['挂账']) ? arc['挂账'] : []));

      const clues = rawClues.map((it, i) => normalizeClueEntry(it, i)).filter(Boolean);
      const suspects = rawSuspects.map((it, i) => normalizeSuspectEntry(it, i)).filter(Boolean);
      const debts = rawDebts.map((it, i) => normalizeDebtEntry(it, i)).filter(Boolean);
      return { clues, suspects, debts };
    }

    function deriveIncidentLevel(density, statusStr, martialLaw) {
      const d = gtClamp(gtInt(density, 0), 0, 100);
      const s = String(statusStr || '').trim();
      const nonCalm = Boolean(s && !/^(平稳|晴朗|清净|正常|安宁|无)$/.test(s));
      let picked = GT_INCIDENT_LEVELS[0];
      for (let i = 0; i < GT_INCIDENT_LEVELS.length; i++) {
        if (d >= GT_INCIDENT_LEVELS[i].min) picked = GT_INCIDENT_LEVELS[i];
      }
      if (picked.level === 0 && (nonCalm || martialLaw)) {
        picked = GT_INCIDENT_LEVELS[1];
      }
      return picked;
    }

    function getIncidentSnapshot(st) {
      const gt = resolveGaotianViewInput(st);
      const shrine = (gt && gt['神域'] && typeof gt['神域'] === 'object') ? gt['神域'] : {};
      const status = String(shrine['状态'] || '平稳').trim() || '平稳';
      const density = gtClamp(gtInt(shrine['残污'], 0), 0, 100);
      const martialLaw = Boolean(gt && gt['逢魔戒严']);
      const kotodamaDebt = Boolean(gt && gt['言灵欠账']);
      const shrineFocus = String(shrine['焦点'] || '').trim().slice(0, 36);
      const focus = String((gt && gt['当期焦点']) || shrineFocus || '').trim().slice(0, 36);
      const lv = deriveIncidentLevel(density, status, martialLaw);
      const active = lv.level > 0;
      const archive = readIncidentArchive(gt);

      let unsettledDebtCount = 0;
      let unsettledDebtTotal = 0;
      for (let i = 0; i < archive.debts.length; i++) {
        if (!archive.debts[i].settled) {
          unsettledDebtCount += 1;
          unsettledDebtTotal += archive.debts[i].amount;
        }
      }
      let topSuspect = null;
      for (let i = 0; i < archive.suspects.length; i++) {
        const cur = archive.suspects[i];
        if (!topSuspect || cur.suspicion > topSuspect.suspicion) topSuspect = cur;
      }

      return {
        active,
        name: status,
        status,
        density,
        miasma: density,
        level: lv.level,
        levelCode: lv.code,
        levelLabel: lv.label,
        tone: lv.tone,
        focus,
        shrineFocus,
        martialLaw,
        curfew: martialLaw,
        kotodamaDebt,
        clues: archive.clues,
        suspects: archive.suspects,
        debts: archive.debts,
        tabs: archive.debts,
        clueCount: archive.clues.length,
        suspectCount: archive.suspects.length,
        unsettledDebtCount,
        unsettledDebtTotal,
        topSuspect,
      };
    }

    function mutateIncidentArchiveInPlace(sd, patch) {
      if (!sd || typeof sd !== 'object' || !patch || typeof patch !== 'object') return null;
      const gt = ensureGaotianState(sd);
      if (!gt['神域'] || typeof gt['神域'] !== 'object') {
        gt['神域'] = { '状态': '平稳', '今日运势': '无', '残污': 0, '焦点': '', '档案': {} };
      }
      if (!gt['神域']['档案'] || typeof gt['神域']['档案'] !== 'object' || Array.isArray(gt['神域']['档案'])) {
        gt['神域']['档案'] = {};
      }
      const arc = gt['神域']['档案'];
      const nowSec = Math.floor(Date.now() / 1000);

      // 仅更新既有顶层/子块键，绝不新增 MVU 顶层键
      if (typeof patch.status === 'string') {
        gt['神域']['状态'] = patch.status.trim().slice(0, 32) || '平稳';
      }
      if (patch.density !== undefined) {
        gt['神域']['残污'] = gtClamp(gtInt(patch.density, gt['神域']['残污']), 0, 100);
      } else if (patch.densityDelta !== undefined) {
        gt['神域']['残污'] = gtClamp(gtInt(gt['神域']['残污'], 0) + gtInt(patch.densityDelta, 0), 0, 100);
      }
      if (typeof patch.focus === 'string') {
        const f = patch.focus.trim().slice(0, 36);
        gt['当期焦点'] = f;
        gt['神域']['焦点'] = f;
      }
      if (typeof patch.martialLaw === 'boolean') {
        gt['逢魔戒严'] = patch.martialLaw;
      }

      const cur = readIncidentArchive(gt);
      let clues = cur.clues;
      let suspects = cur.suspects;
      let debts = cur.debts;

      if (Array.isArray(patch.clues)) {
        clues = patch.clues.map((it, i) => normalizeClueEntry(it, i)).filter(Boolean).slice(0, 30);
        arc.clues = clues;
      }
      if (patch.addClue) {
        const entry = normalizeClueEntry(
          typeof patch.addClue === 'string' ? { text: patch.addClue, ts: nowSec } : Object.assign({ ts: nowSec }, patch.addClue),
          clues.length
        );
        if (entry) {
          const dupIdx = clues.findIndex(c => c.id === entry.id || c.text === entry.text);
          if (dupIdx >= 0) clues[dupIdx] = Object.assign({}, clues[dupIdx], entry);
          else clues.push(entry);
          arc.clues = clues.slice(-30);
        }
      }

      if (Array.isArray(patch.suspects)) {
        suspects = patch.suspects.map((it, i) => normalizeSuspectEntry(it, i)).filter(Boolean).slice(0, 16);
        arc.suspects = suspects;
      }
      if (patch.upsertSuspect) {
        const entry = normalizeSuspectEntry(
          typeof patch.upsertSuspect === 'string' ? { name: patch.upsertSuspect, ts: nowSec } : Object.assign({ ts: nowSec }, patch.upsertSuspect),
          suspects.length
        );
        if (entry) {
          const idx = suspects.findIndex(s => s.id === entry.id || s.name === entry.name);
          if (idx >= 0) suspects[idx] = Object.assign({}, suspects[idx], entry);
          else suspects.push(entry);
          arc.suspects = suspects.slice(-16);
        }
      }

      if (Array.isArray(patch.debts)) {
        debts = patch.debts.map((it, i) => normalizeDebtEntry(it, i)).filter(Boolean).slice(0, 24);
        arc.debts = debts;
      }
      if (patch.upsertDebt) {
        const entry = normalizeDebtEntry(
          typeof patch.upsertDebt === 'string' ? { item: patch.upsertDebt, ts: nowSec } : Object.assign({ ts: nowSec }, patch.upsertDebt),
          debts.length
        );
        if (entry) {
          const idx = debts.findIndex(d => d.id === entry.id || (d.creditor === entry.creditor && d.item === entry.item && !d.settled));
          if (idx >= 0) debts[idx] = Object.assign({}, debts[idx], entry);
          else debts.push(entry);
          arc.debts = debts.slice(-24);
        }
      }
      if (patch.settleDebtId) {
        const sid = String(patch.settleDebtId).trim();
        let changed = false;
        debts = debts.map(d => {
          if (d.id === sid && !d.settled) {
            changed = true;
            return Object.assign({}, d, { settled: true, ts: nowSec });
          }
          return d;
        });
        if (changed) arc.debts = debts;
      }

      return getIncidentSnapshot(sd);
    }

    async function writeIncidentArchive(patch, opts) {
      if (!patch || typeof patch !== 'object') return { ok: false, reason: 'invalid_patch' };
      const o = opts || {};
      return writeGaotianStat(patch, (sd) => {
        const snap = mutateIncidentArchiveInPlace(sd, patch);
        return Boolean(snap);
      }, {
        source: String(o.source || 'gaotian_incident'),
        dedupeKey: o.dedupeKey,
        requireChatToken: o.requireChatToken,
        sendText: o.sendText,
        txMeta: o.txMeta || {
          source: String(o.source || 'gaotian_incident'),
          summary: String(o.summary || '更新高天异变档案'),
          delta: {},
        },
      });
    }

    const GaotianStateAPI = Object.freeze({
      DISTRICT: GT_DISTRICT,
      ALIASES: GT_ALIASES,
      TIERS: GT_TIERS,
      OMAMORI_RANKS: GT_OMAMORI_RANKS,
      STAKE_CAPS: GT_STAKE_CAPS,
      INCIDENT_LEVELS: GT_INCIDENT_LEVELS,
      fnv1a32,
      getGameDayKey,
      getTimeBucket,
      isOumagatokiPhase,
      computeDailySeed,
      getHyakumonogatariDecay,
      isInGaotianDistrict,
      readGaotianView,
      ensureGaotianState,
      gtDeriveTier,
      gtResolveOmamoriFromBag,
      gtGetStakeCap,
      sanitizeKotodamaInput,
      applyGaotianGuard,
      makeTxId,
      stampLastUiTx,
      buildAntiReapplyTail,
      isStreamingLocked,
      writeGaotianStat,
      readIncidentArchive,
      getIncidentSnapshot,
      mutateIncidentArchiveInPlace,
      writeIncidentArchive,
    });
    P.ChordGaotianState = GaotianStateAPI;

    /* >>> MODULE: 02b_cards.js >>> */
    /* =====================================================================
       02b_cards.js —— 高天神原区 4 套零滤镜静态楼层演出卡
       支持：<chord_hyakumonogatari> / <chord_omikuji> /
             <chord_ghostmail> / <chord_oumagatoki>
       规范：0 毛玻璃 / 0 投影滤镜 / 0 灰度滤镜 /
             0 内联事件，自动承接 gaotian / gaotian-n 昼夜色板
       ===================================================================== */
    const GT_CARD_TAGS = Object.freeze([
      'chord_hyakumonogatari',
      'chord_omikuji',
      'chord_ghostmail',
      'chord_oumagatoki',
    ]);
    const GT_CARD_CSS_ID = 'nj-gt-cards-fallback-css';
    let _gtCardObserver = null;
    let _gtCardScanTimer = null;

    function gtEsc(s) {
      return String(s == null ? '' : s)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    }

    function ensureGaotianCardFallbackCss() {
      if (!doc || doc.getElementById(GT_CARD_CSS_ID)) return;
      const st = doc.createElement('style');
      st.id = GT_CARD_CSS_ID;
      st.textContent = [
        '.nj-gt-card{--gt-bg:#F7F4EE;--gt-surface:#EFEAE1;--gt-ink:#241715;--gt-dim:#5E4944;--gt-main:#B83B3B;--gt-acc:#8C6A3E;--gt-oma:#6A4C93;--gt-jade:#2A6F62;--gt-line:rgba(68,36,32,0.22);--gt-shadow:4px 4px 0 rgba(46,31,29,0.14);position:relative;margin:10px 0;padding:12px 14px;background:var(--gt-bg);color:var(--gt-ink);border:1.5px solid var(--gt-acc);box-shadow:var(--gt-shadow);font-family:"Noto Serif SC","Songti SC",serif;line-height:1.55;box-sizing:border-box;overflow:hidden;}',
        '.nj-gt-card[data-gt-phase="night"],.mes[data-chord-theme="gaotian-n"] .nj-gt-card{--gt-bg:#120E14;--gt-surface:#1B1520;--gt-ink:#F2ECE2;--gt-dim:#ABA0B4;--gt-main:#D94E4E;--gt-acc:#D8A85C;--gt-oma:#9D7AD2;--gt-jade:#4CC9B0;--gt-line:rgba(216,168,92,0.26);--gt-shadow:4px 4px 0 #070509;}',
        '.nj-gt-card-hd{display:flex;align-items:center;justify-content:space-between;gap:8px;padding-bottom:8px;margin-bottom:8px;border-bottom:1px solid var(--gt-line);}',
        '.nj-gt-card-title{font-size:15px;font-weight:700;letter-spacing:0.06em;color:var(--gt-ink);display:flex;align-items:center;gap:6px;min-width:0;}',
        '.nj-gt-seal{display:inline-flex;align-items:center;justify-content:center;padding:2px 7px;border:1.5px solid var(--gt-main);color:var(--gt-main);font-size:11px;font-weight:700;letter-spacing:0.08em;background:var(--gt-surface);flex-shrink:0;}',
        '.nj-gt-seal.is-oma{border-color:var(--gt-oma);color:var(--gt-oma);}',
        '.nj-gt-seal.is-jade{border-color:var(--gt-jade);color:var(--gt-jade);}',
        '.nj-gt-meta{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0;font-size:12px;color:var(--gt-dim);}',
        '.nj-gt-chip{display:inline-flex;align-items:center;gap:4px;padding:2px 8px;background:var(--gt-surface);border:1px solid var(--gt-line);color:var(--gt-ink);font-size:12px;}',
        '.nj-gt-row{display:flex;align-items:center;gap:10px;margin:8px 0;}',
        '.nj-gt-avatar{width:44px;height:44px;border-radius:3px;border:1.5px solid var(--gt-acc);object-fit:cover;object-position:top center;flex-shrink:0;background:var(--gt-surface);}',
        '.nj-gt-avatar-monogram{width:44px;height:44px;border-radius:3px;border:1.5px solid var(--gt-main);background:var(--gt-surface);color:var(--gt-main);display:inline-flex;align-items:center;justify-content:center;font-weight:700;font-size:18px;flex-shrink:0;}',
        '.nj-gt-lamps{display:flex;align-items:center;gap:6px;margin:6px 0;}',
        '.nj-gt-lamp{width:14px;height:14px;border-radius:50%;border:1.5px solid var(--gt-jade);background:var(--gt-jade);}',
        '.nj-gt-lamp.is-out{border-color:var(--gt-oma);background:transparent;}',
        '.nj-gt-bar{width:100%;height:7px;background:var(--gt-surface);border:1px solid var(--gt-line);margin:6px 0;overflow:hidden;}',
        '.nj-gt-bar-fill{height:100%;background:linear-gradient(90deg,var(--gt-jade),var(--gt-oma),var(--gt-main));}',
        '.nj-gt-verse{padding:8px 10px;background:var(--gt-surface);border-left:3px solid var(--gt-main);margin:8px 0;font-size:13.5px;color:var(--gt-ink);}',
        '.nj-gt-quote{margin-top:8px;padding-top:6px;border-top:1px dashed var(--gt-line);font-size:12.5px;color:var(--gt-dim);}',
        '.nj-gt-banner{border-left:4px solid var(--gt-main);border-right:4px solid var(--gt-oma);}',
        '.nj-gt-banner-hd{display:flex;align-items:center;justify-content:space-between;gap:8px;font-weight:700;font-size:14px;color:var(--gt-main);}',
        '.nj-gt-banner-body{margin-top:6px;font-size:13px;color:var(--gt-ink);}',
      ].join('\n');
      (doc.head || doc.documentElement).appendChild(st);
    }

    function detectGaotianPhase(el) {
      const attrPhase = el && el.getAttribute ? String(el.getAttribute('phase') || '').toLowerCase() : '';
      if (attrPhase === 'night' || attrPhase === 'oma' || attrPhase === '逢魔') return 'night';
      if (attrPhase === 'day' || attrPhase === '昼') return 'day';
      const mes = el && typeof el.closest === 'function' ? el.closest('.mes') : null;
      const theme = mes && mes.getAttribute ? String(mes.getAttribute('data-chord-theme') || '') : '';
      if (theme === 'gaotian-n') return 'night';
      if (theme === 'gaotian') return 'day';
      try {
        const sd = host && host.mvu && typeof host.mvu.readLatest === 'function' ? host.mvu.readLatest() : null;
        if (sd && typeof isOumagatokiPhase === 'function' && isOumagatokiPhase(sd)) return 'night';
      } catch (e) {}
      return 'day';
    }

    function parseGaotianTagPayload(el) {
      const raw = String((el && el.textContent) || '').trim();
      let data = {};
      if (raw.startsWith('{') && raw.endsWith('}')) {
        try {
          const parsed = JSON.parse(raw);
          if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) data = parsed;
        } catch (e) {
          data = {};
        }
      }
      if (!Object.keys(data).length && raw) {
        raw.split(/\r?\n/).forEach(line => {
          const m = line.match(/^\s*([^:：=]+?)\s*[:：=]\s*(.+?)\s*$/);
          if (!m) return;
          data[m[1].trim()] = m[2].trim();
        });
      }
      if (el && el.attributes) {
        for (let i = 0; i < el.attributes.length; i++) {
          const a = el.attributes[i];
          if (a && a.name && data[a.name] === undefined) data[a.name] = a.value;
        }
      }
      data._raw = raw;
      return data;
    }

    function resolveAvatarUrl(name) {
      const nm = String(name || '').trim();
      if (!nm) return '';
      try {
        if (host && typeof host.resolveAvatar === 'function') {
          const u = host.resolveAvatar(nm);
          if (u) return u;
        }
        if (P.ChordHost && typeof P.ChordHost.resolveAvatar === 'function') {
          const u = P.ChordHost.resolveAvatar(nm);
          if (u) return u;
        }
      } catch (e) {}
      return '/img/chord_avatars/' + encodeURIComponent(nm) + '.png';
    }

    function createAvatarNode(name) {
      const nm = String(name || '').trim();
      const firstChar = nm ? nm.charAt(0) : '神';
      const fallbackEl = () => {
        const sp = doc.createElement('span');
        sp.className = 'nj-gt-avatar-monogram';
        sp.textContent = firstChar;
        sp.setAttribute('aria-label', nm || '神域席客');
        return sp;
      };
      const url = resolveAvatarUrl(nm);
      if (!url) return fallbackEl();
      const img = doc.createElement('img');
      img.className = 'nj-gt-avatar';
      img.alt = nm;
      img.loading = 'lazy';
      img.decoding = 'async';
      img.src = url;
      img.addEventListener('error', () => {
        if (img.parentNode) img.parentNode.replaceChild(fallbackEl(), img);
      }, { once: true });
      return img;
    }

    function pickField(d, keys, fallback) {
      for (let i = 0; i < keys.length; i++) {
        const v = d[keys[i]];
        if (v !== undefined && v !== null && String(v).trim() !== '') return String(v).trim();
      }
      return fallback;
    }

    function renderHyakumonogatariCard(el, d, phase) {
      const hostName = pickField(d, ['host', '主持', '掌灯'], '青行灯');
      const allyName = pickField(d, ['ally', '同行', '席客'], '');
      const lamps = gtClamp(gtInt(d.lamps != null ? d.lamps : d['熄灯'], 1), 0, 3);
      const outcome = pickField(d, ['outcome', '结局', '结算'], '见好就收');
      const mult = pickField(d, ['mult', '倍率'], lamps >= 3 ? '2.4×' : (lamps === 2 ? '1.5×' : '1.0×'));
      const erosion = gtClamp(gtInt(d.erosion != null ? d.erosion : d['侵蚀'], 30), 0, 100);
      const stake = pickField(d, ['stake', '押注', '筹码'], '常规筹码');
      const reward = pickField(d, ['reward', '回报', '收获'], '奇闻线索已收妥');
      const quote = pickField(d, ['quote', '台词', '余韵'], '');

      const card = doc.createElement('div');
      card.className = 'nj-gt-card nj-gt-card-hyaku';
      card.setAttribute('data-gt-card', 'hyakumonogatari');
      card.setAttribute('data-gt-phase', phase === 'day' ? 'night' : phase);

      let lampsHtml = '';
      for (let i = 1; i <= 3; i++) {
        lampsHtml += `<span class="nj-gt-lamp${i <= lamps ? ' is-out' : ''}" title="第${i}盏青灯"></span>`;
      }

      card.innerHTML =
        `<div class="nj-gt-card-hd">` +
          `<div class="nj-gt-card-title"><span>百物语 · 青灯夜谈</span></div>` +
          `<span class="nj-gt-seal is-oma">${gtEsc(outcome)}</span>` +
        `</div>` +
        `<div class="nj-gt-row" data-gt-avatar-slot="1">` +
          `<div>` +
            `<div class="nj-gt-meta">` +
              `<span class="nj-gt-chip">掌灯：${gtEsc(hostName)}</span>` +
              (allyName ? `<span class="nj-gt-chip">同行：${gtEsc(allyName)}</span>` : '') +
              `<span class="nj-gt-chip">幽火倍率：${gtEsc(mult)}</span>` +
              `<span class="nj-gt-chip">押注：${gtEsc(stake)}</span>` +
            `</div>` +
            `<div class="nj-gt-lamps">${lampsHtml}<span class="nj-gt-chip">已熄 ${lamps}/3 盏 · 侵蚀 ${erosion}%</span></div>` +
          `</div>` +
        `</div>` +
        `<div class="nj-gt-bar"><div class="nj-gt-bar-fill" style="width:${erosion}%"></div></div>` +
        `<div class="nj-gt-verse">${gtEsc(reward)}</div>` +
        (quote ? `<div class="nj-gt-quote">「${gtEsc(quote)}」</div>` : '');

      const slot = card.querySelector('[data-gt-avatar-slot]');
      if (slot) slot.insertBefore(createAvatarNode(allyName || hostName), slot.firstChild);
      return card;
    }

    function renderOmikujiCard(el, d, phase) {
      const shrine = pickField(d, ['shrine', '神社', '社殿'], '鸣神大社绯樱签舍');
      const luck = pickField(d, ['luck', '签等', '运势'], '中吉');
      const donation = pickField(d, ['donation', '赛钱', '奉纳'], '随缘');
      const helper = pickField(d, ['helper', '代祓', '巫女'], '');
      const buff = pickField(d, ['buff', '加持', '运势效果'], '');
      const omamori = pickField(d, ['omamori', '御守'], '');
      const verse = pickField(d, ['verse', '签诗', '签文'], '云散雾开，守心不乱。');
      const quote = pickField(d, ['quote', '台词', '化解建议'], '');

      const card = doc.createElement('div');
      card.className = 'nj-gt-card nj-gt-card-omikuji';
      card.setAttribute('data-gt-card', 'omikuji');
      card.setAttribute('data-gt-phase', phase);

      card.innerHTML =
        `<div class="nj-gt-card-hd">` +
          `<div class="nj-gt-card-title"><span>御签奉纳 · ${gtEsc(shrine)}</span></div>` +
          `<span class="nj-gt-seal">${gtEsc(luck)}</span>` +
        `</div>` +
        `<div class="nj-gt-row" data-gt-avatar-slot="1">` +
          `<div>` +
            `<div class="nj-gt-meta">` +
              `<span class="nj-gt-chip">赛钱：${gtEsc(donation)}</span>` +
              (omamori ? `<span class="nj-gt-chip">御守：${gtEsc(omamori)}</span>` : '') +
              (helper ? `<span class="nj-gt-chip">代祓：${gtEsc(helper)}</span>` : '') +
            `</div>` +
            (buff ? `<div class="nj-gt-meta"><span class="nj-gt-chip">单槽签运：${gtEsc(buff)}</span></div>` : '') +
          `</div>` +
        `</div>` +
        `<div class="nj-gt-verse">${gtEsc(verse)}</div>` +
        (quote ? `<div class="nj-gt-quote">「${gtEsc(quote)}」</div>` : '');

      if (helper) {
        const slot = card.querySelector('[data-gt-avatar-slot]');
        if (slot) slot.insertBefore(createAvatarNode(helper), slot.firstChild);
      }
      return card;
    }

    function renderGhostmailCard(el, d, phase) {
      const clerk = pickField(d, ['clerk', '经办', '邮差'], '雪女及川冰丽');
      const mailTitle = pickField(d, ['mailTitle', '信题', '标题'], '无署名黑漆执念信');
      const action = pickField(d, ['action', '处置', '决策'], '核验渡魂');
      const merit = pickField(d, ['merit', '功德', '回报'], '+2 渡魂功德');
      const hook = pickField(d, ['hook', '线索', '去向'], '');
      const quote = pickField(d, ['quote', '台词', '批注'], '');

      const card = doc.createElement('div');
      card.className = 'nj-gt-card nj-gt-card-ghostmail';
      card.setAttribute('data-gt-card', 'ghostmail');
      card.setAttribute('data-gt-phase', phase);

      card.innerHTML =
        `<div class="nj-gt-card-hd">` +
          `<div class="nj-gt-card-title"><span>亡灵邮局 · ${gtEsc(mailTitle)}</span></div>` +
          `<span class="nj-gt-seal is-jade">${gtEsc(action)}</span>` +
        `</div>` +
        `<div class="nj-gt-row" data-gt-avatar-slot="1">` +
          `<div class="nj-gt-meta">` +
            `<span class="nj-gt-chip">分拣官：${gtEsc(clerk)}</span>` +
            `<span class="nj-gt-chip">结案：${gtEsc(merit)}</span>` +
          `</div>` +
        `</div>` +
        (hook ? `<div class="nj-gt-verse">${gtEsc(hook)}</div>` : '') +
        (quote ? `<div class="nj-gt-quote">「${gtEsc(quote)}」</div>` : '');

      const slot = card.querySelector('[data-gt-avatar-slot]');
      if (slot) slot.insertBefore(createAvatarNode(clerk), slot.firstChild);
      return card;
    }

    function renderOumagatokiCard(el, d, phase) {
      const title = pickField(d, ['title', '标题'], '逢魔时刻 · 引魂红灯已亮');
      const zone = pickField(d, ['zone', '地点', '子区'], '高天神原区');
      const rule = pickField(d, ['rule', '禁令', '警示'], '禁呼真名 · 言灵即契 · 未佩朱砂守慎入暗巷');
      const status = pickField(d, ['status', '戒严', '状态'], '逢魔预警');
      const fine = pickField(d, ['fine', '罚单'], '');
      const omamori = pickField(d, ['omamori', '御守'], '');

      const card = doc.createElement('div');
      card.className = 'nj-gt-card nj-gt-banner nj-gt-card-oumagatoki';
      card.setAttribute('data-gt-card', 'oumagatoki');
      card.setAttribute('data-gt-phase', 'night');

      card.innerHTML =
        `<div class="nj-gt-banner-hd">` +
          `<span>${gtEsc(title)}</span>` +
          `<span class="nj-gt-seal is-oma">${gtEsc(status)}</span>` +
        `</div>` +
        `<div class="nj-gt-meta">` +
          `<span class="nj-gt-chip">区域：${gtEsc(zone)}</span>` +
          (omamori ? `<span class="nj-gt-chip">御守：${gtEsc(omamori)}</span>` : '') +
          (fine ? `<span class="nj-gt-chip">罚单：${gtEsc(fine)}</span>` : '') +
        `</div>` +
        `<div class="nj-gt-banner-body">${gtEsc(rule)}</div>`;
      return card;
    }

    function renderGaotianCardElement(el) {
      if (!el || el.getAttribute('data-gt-rendered') === '1') return null;
      const tag = String(el.tagName || '').toLowerCase();
      if (GT_CARD_TAGS.indexOf(tag) < 0) return null;
      ensureGaotianCardFallbackCss();
      const data = parseGaotianTagPayload(el);
      const phase = detectGaotianPhase(el);
      let node = null;
      if (tag === 'chord_hyakumonogatari') node = renderHyakumonogatariCard(el, data, phase);
      else if (tag === 'chord_omikuji') node = renderOmikujiCard(el, data, phase);
      else if (tag === 'chord_ghostmail') node = renderGhostmailCard(el, data, phase);
      else if (tag === 'chord_oumagatoki') node = renderOumagatokiCard(el, data, phase);
      if (!node) return null;
      el.setAttribute('data-gt-rendered', '1');
      el.style.display = 'none';
      if (el.parentNode) el.parentNode.insertBefore(node, el.nextSibling);
      return node;
    }

    function scanGaotianCards(rootEl) {
      if (typeof isStreamingLocked === 'function' && isStreamingLocked()) return 0;
      const scope = rootEl || (doc && doc.getElementById('chat')) || (doc && doc.body);
      if (!scope || typeof scope.querySelectorAll !== 'function') return 0;
      const selector = GT_CARD_TAGS.map(t => `${t}:not([data-gt-rendered="1"])`).join(',');
      const targets = scope.querySelectorAll(selector);
      let count = 0;
      for (let i = 0; i < targets.length; i++) {
        if (renderGaotianCardElement(targets[i])) count++;
      }
      return count;
    }

    function scheduleGaotianCardScan() {
      if (_gtCardScanTimer) return;
      _gtCardScanTimer = P.setTimeout(() => {
        _gtCardScanTimer = null;
        scanGaotianCards();
      }, 80);
    }

    function bootGaotianCards() {
      ensureGaotianCardFallbackCss();
      scanGaotianCards();
      const chatEl = doc && doc.getElementById('chat');
      if (chatEl && typeof P.MutationObserver === 'function' && !_gtCardObserver) {
        _gtCardObserver = new P.MutationObserver(() => scheduleGaotianCardScan());
        _gtCardObserver.observe(chatEl, { childList: true, subtree: true });
      }
    }

    function unmountGaotianCards() {
      if (_gtCardScanTimer) {
        P.clearTimeout(_gtCardScanTimer);
        _gtCardScanTimer = null;
      }
      if (_gtCardObserver) {
        try { _gtCardObserver.disconnect(); } catch (e) {}
        _gtCardObserver = null;
      }
    }

    P.ChordGaotianCards = Object.freeze({
      TAGS: GT_CARD_TAGS,
      parsePayload: parseGaotianTagPayload,
      renderElement: renderGaotianCardElement,
      scan: scanGaotianCards,
      boot: bootGaotianCards,
      unmount: unmountGaotianCards,
    });

    /* >>> MODULE: 03_camp_and_phone.js >>> */
// ═══════════════════════════════════════════════════════════════════════════════
// 高天神原区 · 03_camp_and_phone.js
// 大本营高天专场（左栏神域仪盘 + 右栏 T0~T5 浮岛巡礼/五大节庆历/三页签直达）
// + 大本营设置项（高天音效静音 / 默认昼夜偏好）
// + 小手机 3 个懒加载和风 App（八重堂文库 / 御签与缘结 / 亡灵邮局）
// 性能与安全红线：零禁用滤镜字面量 / 零内联事件 / 写操作全走 writeGaotianStat
// ═══════════════════════════════════════════════════════════════════════════════

const ChordGaotianCampPhone = (() => {
  const GT_DISTRICT = '高天神原区';
  const STYLE_ID = 'nj-gt-camp-phone-style-v1';
  const LS_MUTED_KEY = 'nj_gt_muted';
  const LS_THEME_PREF_KEY = 'nj_gt_theme_pref';

  const APP_IDS = Object.freeze({
    LIBRARY: 'gaotian_yae_library',
    OMIKUJI: 'gaotian_omikuji_enmusubi',
    POST: 'gaotian_ghost_post',
  });

  const SECTION_IDS = Object.freeze({
    LEFT: 'gaotian_shrine_status',
    RIGHT: 'gaotian_island_festival',
  });

  const SETTING_IDS = Object.freeze({
    MUTE: 'gaotian_audio_muted',
    NIGHT_PREF: 'gaotian_prefer_night',
  });

  const GT_FLOATING_TIERS = Object.freeze([
    ['T0', 'T0 峰顶神域与境界里院', '博丽本殿、千阶塞钱正道、守矢分社偏殿、紫藤隙间回廊、注连绳阵眼台｜峰顶禁空、徒步登阶'],
    ['T1', 'T1 半山神宫与八重文汇', '鸣神大社正殿、神木御神池、八重堂总署、绯樱签舍、绯樱鸟居大锚门、锦绣阁｜红叶索道与人力车'],
    ['T2', 'T2 镜湖戏苑与红叶水榭', '心镜水台、离岛妖火戏苑、六十六面漆器作坊、红叶茶亭、妖火渡口码头｜离岛仅通一叶渡舟'],
    ['T3', 'T3 逢魔夜市与绛樱游郭', '百物语青灯长廊、狐嫁割烹楼、大江山酒吞亭、绛樱游郭主街｜入夜引魂红灯、言灵即契'],
    ['T4', 'T4 迷途竹林与百鬼下町', '永远亭医馆、付丧神锻冶铺、地狱驻神原狱卒所、迷途竹林烤串摊、寺子屋｜下町匠坊与理疗'],
    ['T5', 'T5 紫阳花坡与冥途白瓷楼', '冥途白瓷楼、亡灵邮局、彼岸花海渡口、西行妖樱庭｜紫阳花坡冥途石桥严禁回头'],
  ]);

  const GT_FESTIVALS = Object.freeze([
    { id: 'kamiarizuki', name: '神有月大祭', season: '秋', note: '众神聚首鸣神大社议事，外围结界愿力最薄' },
    { id: 'hyakki_parade', name: '百鬼夜行巡游', season: '季末逢魔夜', note: '大妖行会率百鬼游街，禁直呼真名与回头' },
    { id: 'kagami_noh', name: '镜湖能乐大典', season: '夏末', note: '秦心与不知火合演调和全区六十六面情绪' },
    { id: 'torii_hanabi', name: '鸟居夏日烟火祭', season: '夏', note: '博丽参道捞金鱼与宵宫无烟流萤礼花' },
    { id: 'ajisai_lantern', name: '紫阳冥途灯会', season: '梅雨季', note: '冥途水畔放河灯与亡灵邮局特派收信' },
  ]);

  const OMAMORI_STEPS = Object.freeze([
    { name: '白纸符', cap: 200, hint: '初入神域护身基础符' },
    { name: '朱砂守', cap: 500, hint: '逢魔夜市防戏弄标配' },
    { name: '金线鸣神守', cap: 1200, hint: '鸣神高阶锦绣御守' },
    { name: '紫藤隙间印', cap: 2500, hint: '境界守望顶级护符' },
  ]);

  const DEFAULT_RUMORS = Object.freeze([
    { tag: 'T0 · 阵眼异动', text: '注连绳阵眼台昨夜无风自断一缕麻绳，赛钱箱多出刻着岁时纹样的旧铜钱。' },
    { tag: 'T1 · 八重堂悬赏', text: '八重堂重金寻一份印刷前夜失踪的奇闻手稿，疑涉跨区挖角。' },
    { tag: 'T2 · 镜湖磷火', text: '镜湖水面昨夜提前浮起成片青蓝磷火，漆器作坊清单少了一副旧能面。' },
    { tag: 'T3 · 青灯长廊', text: '逢魔后青行灯新开三盏百物语青灯，外区真闻可直抵首轮筹码。' },
  ]);

  let _registered = false;
  let _phoneClickBound = false;
  let _phoneClickFn = null;
  let _renderingPhone = false;
  let _syncingBadge = false;
  let _badgeTimer = 0;
  let _phoneBusy = false;
  const _appTimers = {
    [APP_IDS.LIBRARY]: new Set(),
    [APP_IDS.OMIKUJI]: new Set(),
    [APP_IDS.POST]: new Set(),
  };
  const _lastBadgeMap = {};

  function getWin() {
    try { if (typeof P !== 'undefined' && P) return P; } catch (e) {}
    try { if (window.top && window.top.document) return window.top; } catch (e) {}
    return typeof window !== 'undefined' ? window : globalThis;
  }

  function getDoc() {
    try { if (typeof doc !== 'undefined' && doc) return doc; } catch (e) {}
    const w = getWin();
    return (w && w.document) || null;
  }

  function getHost() {
    try { if (typeof host !== 'undefined' && host) return host; } catch (e) {}
    const w = getWin();
    return (w && w.ChordHost) || null;
  }

  function getStateApi() {
    const w = getWin();
    return (w && w.ChordGaotianState) || null;
  }

  function esc(val) {
    return String(val == null ? '' : val)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function readLatestStat(fallbackSd) {
    if (fallbackSd && typeof fallbackSd === 'object') return fallbackSd;
    const h = getHost();
    try {
      if (h && h.mvu && typeof h.mvu.getLatest === 'function') {
        const s = h.mvu.getLatest();
        if (s && typeof s === 'object') return s;
      }
    } catch (e) {}
    const w = getWin();
    try {
      if (w && w.ChordHost && w.ChordHost.mvu && typeof w.ChordHost.mvu.getLatest === 'function') {
        const s = w.ChordHost.mvu.getLatest();
        if (s && typeof s === 'object') return s;
      }
    } catch (e) {}
    return {};
  }

  function readView(sd) {
    const api = getStateApi();
    if (api && typeof api.readGaotianView === 'function') {
      return api.readGaotianView(sd || {});
    }
    return {
      '当前愿力': 0,
      '当前神格': '过路香客',
      '御守阶位': '无',
      '神域罚单': 0,
      '逢魔戒严': false,
      '言灵欠账': false,
      '当期焦点': '',
      '神域': { '状态': '平稳', '今日运势': '无', '残污': 0, '焦点': '', '档案': {} },
      '百物语': { '状态': '无', '青灯盏数': 0, '戏苑热度': 0, '焦点': '', '档案': {} },
      '渡魂': { '状态': '无', '待渡执念': 0, '焦点': '', '档案': {} },
    };
  }

  function getLs(key) {
    try {
      const w = getWin();
      return w && w.localStorage ? w.localStorage.getItem(key) : null;
    } catch (e) {
      return null;
    }
  }

  function setLs(key, val) {
    try {
      const w = getWin();
      if (w && w.localStorage) w.localStorage.setItem(key, String(val));
    } catch (e) {}
  }

  function isGaotianMuted() {
    const w = getWin();
    if (w && w.ChordGaotianAudio && typeof w.ChordGaotianAudio.isMuted === 'function') {
      try { return !!w.ChordGaotianAudio.isMuted(); } catch (e) {}
    }
    return getLs(LS_MUTED_KEY) === '1';
  }

  function setGaotianMuted(muted) {
    const next = !!muted;
    const w = getWin();
    if (w && w.ChordGaotianAudio && typeof w.ChordGaotianAudio.setMuted === 'function') {
      try { w.ChordGaotianAudio.setMuted(next); } catch (e) {}
    } else {
      setLs(LS_MUTED_KEY, next ? '1' : '0');
    }
    return next;
  }

  function getThemePrefNight() {
    return getLs(LS_THEME_PREF_KEY) === 'night';
  }

  function setThemePrefNight(preferNight) {
    const next = !!preferNight;
    setLs(LS_THEME_PREF_KEY, next ? 'night' : 'auto');
    const w = getWin();
    try {
      if (w && typeof w.dispatchEvent === 'function' && typeof w.CustomEvent === 'function') {
        w.dispatchEvent(new w.CustomEvent('nj:gt-theme-pref', { detail: { theme: next ? 'night' : 'auto' } }));
      }
    } catch (e) {}
    return next;
  }

  function getPhoneApi() {
    const w = getWin();
    const h = getHost();
    return (w && w.ChordPhone) || (h && h.phone) || null;
  }

  function callPhoneApi(method, args) {
    const api = getPhoneApi();
    if (api && typeof api[method] === 'function') {
      try { return api[method].apply(api, args); } catch (e) {}
      return undefined;
    }
    const h = getHost();
    if (h) {
      if (!Array.isArray(h._pendingPhone)) h._pendingPhone = [];
      h._pendingPhone.push([method, args]);
    }
    return undefined;
  }

  function scheduleAppTimer(appId, fn, ms) {
    const bucket = _appTimers[appId];
    const id = setTimeout(() => {
      if (bucket) bucket.delete(id);
      try { fn(); } catch (e) {}
    }, ms);
    if (bucket) bucket.add(id);
    return id;
  }

  function clearAppTimers(appId) {
    const bucket = _appTimers[appId];
    if (!bucket) return;
    bucket.forEach(id => {
      try { clearTimeout(id); } catch (e) {}
    });
    bucket.clear();
  }

  function clearAllAppTimers() {
    Object.keys(_appTimers).forEach(clearAppTimers);
    if (_badgeTimer) {
      clearTimeout(_badgeTimer);
      _badgeTimer = 0;
    }
  }

  function showToast(msg) {
    const phone = getPhoneApi();
    if (phone && typeof phone.toast === 'function') {
      try { phone.toast(msg); return; } catch (e) {}
    }
    const h = getHost();
    if (h && typeof h.toast === 'function') {
      try { h.toast(msg); return; } catch (e) {}
    }
  }

  function openDesk(tab, opts) {
    const targetTab = String(tab || 'hyaku').trim() || 'hyaku';
    const w = getWin();
    const desk = w && w.ChordGaotianDesk;
    if (desk && typeof desk.open === 'function') {
      try {
        desk.open(targetTab, opts || {});
        return true;
      } catch (e) {}
    }
    const labels = {
      hyaku: '百物语青灯夜谈台',
      omikuji: '神域求签清祓台',
      ghostmail: '亡灵邮局分拣台',
    };
    showToast(`【高天神原】${labels[targetTab] || '和风交互台'}待就绪，稍候可重试开启。`);
    return false;
  }

  /* ═══ 轻量内置样式（遵循 80/15/5 配色纪律，零禁用滤镜） ═══ */
  function ensureCampPhoneStyle() {
    const d = getDoc();
    if (!d || !d.head || d.getElementById(STYLE_ID)) return;
    const style = d.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
.nj-gt-cp-box{border:1px solid rgba(156,116,56,.42);border-left:4px solid #B52B27;border-radius:2px;background:#FBF6EA;color:#1F1412;padding:10px 12px;font-family:"Noto Sans SC","PingFang SC",sans-serif;line-height:1.5;text-shadow:none}
.nj-gt-cp-box.is-night{background:#0B090E;color:#F3ECE0;border-color:rgba(223,186,114,.38);border-left-color:#E0463A;box-shadow:inset 0 1px 0 rgba(247,220,158,.22)}
.nj-gt-cp-hd{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px;padding-bottom:6px;border-bottom:1px solid rgba(156,116,56,.32)}
.nj-gt-cp-ttl{font-family:"Noto Serif SC","Songti SC",serif;font-size:14px;font-weight:700;letter-spacing:.08em}
.nj-gt-cp-seal{font-family:"Noto Serif SC",serif;font-size:11px;font-weight:700;color:#B52B27;border:1.5px solid #B52B27;padding:1px 6px;border-radius:2px}
.nj-gt-cp-box.is-night .nj-gt-cp-seal{color:#E0463A;border-color:#E0463A}
.nj-gt-cp-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin-bottom:8px}
.nj-gt-cp-stat{padding:6px 8px;border:1px solid rgba(156,116,56,.28);border-radius:2px;background:rgba(230,219,199,.38)}
.nj-gt-cp-box.is-night .nj-gt-cp-stat{background:#15111D;border-color:rgba(223,186,114,.22)}
.nj-gt-cp-k{font-size:11px;opacity:.76}
.nj-gt-cp-v{font-family:"Noto Serif SC",serif;font-size:13px;font-weight:700;margin-top:2px}
.nj-gt-cp-bar{height:5px;border-radius:1px;background:rgba(42,26,23,.14);overflow:hidden;margin-top:4px}
.nj-gt-cp-box.is-night .nj-gt-cp-bar{background:rgba(255,255,255,.10)}
.nj-gt-cp-fill{height:100%;background:linear-gradient(90deg,#9C7438,#B52B27)}
.nj-gt-cp-fill.is-miasma{background:linear-gradient(90deg,#2A6F62,#63428C)}
.nj-gt-cp-steps{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;margin:6px 0 8px}
.nj-gt-cp-step{font-size:10.5px;text-align:center;padding:3px 2px;border:1px solid rgba(156,116,56,.30);border-radius:2px;opacity:.62}
.nj-gt-cp-step.is-pass{opacity:1;border-color:#9C7438;background:rgba(156,116,56,.14)}
.nj-gt-cp-step.is-now{opacity:1;border-color:#B52B27;color:#B52B27;font-weight:700;background:rgba(181,43,39,.08)}
.nj-gt-cp-box.is-night .nj-gt-cp-step.is-now{border-color:#E0463A;color:#E0463A;background:rgba(224,70,58,.14)}
.nj-gt-cp-btns{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
.nj-gt-cp-btn{appearance:none;border:1px solid rgba(156,116,56,.46);background:#F7EFE0;color:#1F1412;font-family:"Noto Serif SC",serif;font-size:12px;font-weight:600;padding:5px 10px;border-radius:2px;cursor:pointer;touch-action:manipulation;transition:transform .24s cubic-bezier(.34,1.56,.64,1)}
.nj-gt-cp-box.is-night .nj-gt-cp-btn{background:#17121F;color:#F3ECE0;border-color:rgba(223,186,114,.42)}
.nj-gt-cp-btn:active{transform:translate3d(1px,1px,0) scale(.97)}
.nj-gt-cp-btn.is-primary{background:#B52B27;border-color:#B52B27;color:#FFF9F2}
.nj-gt-cp-box.is-night .nj-gt-cp-btn.is-primary{background:#E0463A;border-color:#E0463A}
.nj-gt-cp-btn.is-jade{background:#1B4B42;border-color:#2A6F62;color:#E8FFF9}
.nj-gt-cp-list{display:flex;flex-direction:column;gap:5px;margin-top:6px}
.nj-gt-cp-row{padding:6px 8px;border:1px solid rgba(156,116,56,.26);border-left:3px solid #9C7438;border-radius:2px;background:rgba(255,255,255,.45);font-size:12px}
.nj-gt-cp-box.is-night .nj-gt-cp-row{background:#14101A;border-color:rgba(223,186,114,.20);border-left-color:#DFBA72}
.nj-gt-cp-row.is-here{border-left-color:#B52B27;background:rgba(181,43,39,.07)}
.nj-gt-cp-box.is-night .nj-gt-cp-row.is-here{border-left-color:#3CE0CE;background:rgba(60,224,206,.09)}
.nj-gt-cp-row.is-warn{border-left-color:#B52B27}
.nj-gt-cp-sub{font-size:11px;opacity:.78;margin-top:2px}
.nj-gt-cp-det{margin-top:6px;border:1px solid rgba(156,116,56,.26);border-radius:2px;padding:5px 8px}
.nj-gt-cp-det>summary{cursor:pointer;font-family:"Noto Serif SC",serif;font-size:12px;font-weight:700;letter-spacing:.05em}
.nj-gt-ph-wrap{padding:10px;display:flex;flex-direction:column;gap:8px;min-height:100%;text-shadow:none}
`;
    d.head.appendChild(style);
    try {
      if (typeof injectGaotianStyle === 'function') injectGaotianStyle(d);
    } catch (e) {}
  }

  function isNightMode(sd) {
    if (getThemePrefNight()) return true;
    const api = getStateApi();
    if (api && typeof api.isOumagatokiPhase === 'function') {
      try { return !!api.isOumagatokiPhase(sd); } catch (e) {}
    }
    return false;
  }

  function resolveTierProgress(faith) {
    const api = getStateApi();
    const tiers = (api && api.TIERS) || [
      { min: 0, name: '过路香客', code: 'TIER 01' },
      { min: 200, name: '朱砂常客', code: 'TIER 02' },
      { min: 1000, name: '神域客卿', code: 'TIER 03' },
      { min: 4000, name: '逢魔名宿', code: 'TIER 04' },
      { min: 8000, name: '神原客神', code: 'TIER 05' },
    ];
    let idx = 0;
    for (let i = 0; i < tiers.length; i++) {
      if (faith >= tiers[i].min) idx = i;
    }
    return {
      cur: tiers[idx],
      next: tiers[idx + 1] || null,
      idx,
      pct: Math.max(0, Math.min(100, Math.round((faith / 10000) * 100))),
    };
  }

  function detectCurrentTierCode(sd) {
    const w = (sd && sd['世界']) || {};
    const loc = String(w['具体地点'] || w['地点'] || '');
    if (/博丽|守矢|隙间|里院|峰顶|观星/.test(loc)) return 'T0';
    if (/鸣神|八重堂|大社|书局|锚门|传习所|锦绣/.test(loc)) return 'T1';
    if (/镜湖|戏苑|红叶|水榭|渡口/.test(loc)) return 'T2';
    if (/夜市|游郭|割烹|逢魔|酒吞亭|百物语/.test(loc)) return 'T3';
    if (/竹林|下町|永远亭|妖馆|狱卒|锻冶|寺子屋/.test(loc)) return 'T4';
    if (/冥途|白瓷|紫阳|彼岸|邮局|西行妖/.test(loc)) return 'T5';
    return '';
  }

  /* ═══ 1. 大本营左栏：异变天象预警带 + 四级朱砂御守、愿力神格、残污、签运与言灵欠账仪 ═══ */
  function toIncidentEntryList(raw) {
    if (!raw) return [];
    const out = [];
    const pushClean = (v) => {
      const s = String(v == null ? '' : v).trim();
      if (!s || s === '无' || s === '暂无' || s === 'none') return;
      if (out.indexOf(s) < 0) out.push(s);
    };
    if (Array.isArray(raw)) {
      raw.forEach((item) => {
        if (item && typeof item === 'object') {
          if ('creditor' in item || 'item' in item) {
            const who = String(item.creditor || item.name || '未知债主').trim();
            const what = String(item.item || item.reason || item.note || '挂账').trim();
            const amt = Number(item.amount) > 0 ? `（${Math.trunc(Number(item.amount))} 弦币）` : '';
            const st = item.settled ? ' [已结清]' : '';
            pushClean(`${who}：${what}${amt}${st}`);
            return;
          }
          const k = String(item.name || item.title || item.who || item.target || '').trim();
          const susp = item.suspicion != null ? `（嫌疑 ${Math.trunc(Number(item.suspicion) || 0)}%）` : '';
          const v = String(item.detail || item.note || item.reason || item.text || (item.amount != null ? item.amount : '') || '').trim();
          pushClean(k ? (v ? `${k}${susp}：${v}` : `${k}${susp}`) : v);
        } else {
          pushClean(item);
        }
      });
      return out;
    }
    if (typeof raw === 'object') {
      Object.keys(raw).forEach((k) => {
        const val = raw[k];
        if (val == null || val === '' || val === false) return;
        if (typeof val === 'object') {
          const txt = String(val.note || val.detail || val.reason || val.amount || val.status || '').trim();
          pushClean(txt ? `${k}：${txt}` : k);
        } else {
          pushClean(`${k}：${String(val).trim()}`);
        }
      });
      return out;
    }
    pushClean(raw);
    return out;
  }

  function resolveIncidentSnapshot(sd, gt) {
    const api = getStateApi();
    let rawSnap = null;
    try {
      if (api && typeof api.getIncidentSnapshot === 'function') {
        rawSnap = api.getIncidentSnapshot(sd);
      } else if (typeof getIncidentSnapshot === 'function') {
        rawSnap = getIncidentSnapshot(sd);
      }
    } catch (e) {}

    const shrine = (gt && gt['神域']) || {};
    const archive = (shrine['档案'] && typeof shrine['档案'] === 'object') ? shrine['档案'] : {};
    const status = String(
      (rawSnap && (rawSnap.status || rawSnap.state || rawSnap['状态'])) ||
      shrine['状态'] ||
      '平稳'
    ).trim() || '平稳';
    const rawMiasma = (rawSnap && (rawSnap.density != null ? rawSnap.density : (rawSnap.miasma != null ? rawSnap.miasma : (rawSnap.concentration != null ? rawSnap.concentration : rawSnap['残污']))));
    const miasma = Math.max(0, Math.min(100, Math.round(Number(rawMiasma != null ? rawMiasma : shrine['残污']) || 0)));
    const curfew = !!(rawSnap && (rawSnap.martialLaw != null ? rawSnap.martialLaw : rawSnap.curfew) != null
      ? (rawSnap.martialLaw != null ? rawSnap.martialLaw : rawSnap.curfew)
      : gt['逢魔戒严']);
    const focus = String(
      (rawSnap && (rawSnap.focus || rawSnap['当期焦点'] || rawSnap['焦点'])) ||
      gt['当期焦点'] ||
      shrine['焦点'] ||
      ''
    ).trim();

    const clues = toIncidentEntryList(
      (rawSnap && (rawSnap.clues || rawSnap['线索'])) ||
      archive['线索'] || archive['异变线索'] || archive['调查线索'] || archive.clues
    );
    const suspects = toIncidentEntryList(
      (rawSnap && (rawSnap.suspects || rawSnap['黑幕嫌疑'] || rawSnap['嫌疑'])) ||
      archive['黑幕嫌疑'] || archive['嫌疑人'] || archive['嫌疑'] || archive.suspects
    );
    const tabs = toIncidentEntryList(
      (rawSnap && (rawSnap.debts || rawSnap.tabs || rawSnap.bills || rawSnap.badWomanTabs || rawSnap['坏女人挂账'] || rawSnap['挂账'])) ||
      archive.debts || archive['坏女人挂账'] || archive['挂账'] || archive['言灵挂账'] || archive['欠账单'] || archive.tabs || archive.bills
    );
    if (gt['言灵欠账'] && tabs.length === 0) {
      tabs.push('存在未偿言灵账（详见神域仪盘）');
    }

    const isCalmStatus = /^(平稳|晴朗|清净|正常|安宁|无)$/.test(status);
    const active = (rawSnap && typeof rawSnap.active === 'boolean')
      ? rawSnap.active
      : ((rawSnap && typeof rawSnap.isActive === 'boolean')
        ? rawSnap.isActive
        : (miasma >= 30 || curfew || !isCalmStatus));
    const name = String(
      (rawSnap && (rawSnap.name || rawSnap.title || rawSnap.incidentName || rawSnap['异变名'])) ||
      (!isCalmStatus ? status : (curfew ? '逢魔戒严异动' : '虚海残污异变'))
    ).trim() || '高天异变';

    return { active, name, status, miasma, curfew, focus, clues, suspects, tabs };
  }

  function renderIncidentDrawerSection(title, items, emptyText) {
    const body = items.length > 0
      ? `<ul class="nj-gt-inc-list">${items.map(it => `<li class="nj-gt-inc-item">${esc(it)}</li>`).join('')}</ul>`
      : `<div class="nj-gt-inc-empty">${esc(emptyText)}</div>`;
    return `<div class="nj-gt-inc-sec"><div class="nj-gt-inc-sec-ttl">${esc(title)}（${items.length}）</div>${body}</div>`;
  }

  function renderIncidentBar(sd, gt) {
    const snap = resolveIncidentSnapshot(sd, gt);
    if (!snap.active) {
      return `<div class="nj-gt-incident-bar is-calm">` +
        `<span class="nj-gt-inc-calm-main">☀ 晴空万里 · 高天神域天象平稳</span>` +
        `<span class="nj-gt-inc-calm-meta">残污 ${snap.miasma}% · 暂无异变</span>` +
      `</div>`;
    }
    const critCls = (snap.miasma >= 70 || snap.curfew) ? ' is-critical' : '';
    const badgeCls = snap.curfew ? ' is-curfew' : '';
    const badgeTxt = snap.curfew ? '逢魔戒严' : (snap.miasma >= 70 ? '高危异变' : '异变预警');
    const drawerSummary = `0-Token 档案 · 线索 ${snap.clues.length} · 嫌疑 ${snap.suspects.length} · 挂账 ${snap.tabs.length}`;
    return `<div class="nj-gt-incident-bar is-active${critCls}">` +
      `<div class="nj-gt-inc-hd">` +
        `<span class="nj-gt-inc-title">⛈ ${esc(snap.name)}</span>` +
        `<span class="nj-gt-inc-badge${badgeCls}">${esc(badgeTxt)}</span>` +
      `</div>` +
      `<div class="nj-gt-inc-meter">` +
        `<div class="nj-gt-inc-meter-hd"><span>虚海残污浓度</span><span class="nj-gt-inc-meter-val">${snap.miasma} / 100</span></div>` +
        `<div class="nj-gt-inc-track"><div class="nj-gt-inc-fill" style="width:${snap.miasma}%"></div></div>` +
      `</div>` +
      (snap.focus ? `<div class="nj-gt-inc-focus"><b>当期焦点</b>：${esc(snap.focus)}</div>` : '') +
      `<details class="nj-gt-inc-drawer">` +
        `<summary><span>${esc(drawerSummary)}</span><span>▾</span></summary>` +
        `<div class="nj-gt-inc-drawer-body">` +
          renderIncidentDrawerSection('线索', snap.clues, '暂未收录异变线索') +
          renderIncidentDrawerSection('黑幕嫌疑', snap.suspects, '暂未锁定黑幕嫌疑') +
          renderIncidentDrawerSection('坏女人挂账', snap.tabs, '暂无挂账记录') +
        `</div>` +
      `</details>` +
      `<div class="nj-gt-inc-actions">` +
        `<button type="button" class="nj-gt-inc-btn is-battle" data-nj="gt-incident-battle" data-incident="${esc(snap.name)}">⚔ 赴约符卡试合</button>` +
        `<button type="button" class="nj-gt-inc-btn is-gm" data-nj="gt-incident-gm" data-incident="${esc(snap.name)}" data-focus="${esc(snap.focus)}">🎲 请GM展开异变</button>` +
      `</div>` +
    `</div>`;
  }

  function renderCampLeftSection(ctx) {
    ensureCampPhoneStyle();
    const sd = readLatestStat(ctx && ctx.sd);
    const gt = readView(sd);
    const api = getStateApi();
    const nightCls = isNightMode(sd) ? ' is-night' : '';
    const incidentBarHtml = renderIncidentBar(sd, gt);

    const faith = Number(gt['当前愿力']) || 0;
    const tierInfo = resolveTierProgress(faith);
    const omamori = String(gt['御守阶位'] || '无');
    const omamoriIdx = OMAMORI_STEPS.findIndex(s => s.name === omamori);
    const stakeCap = api && typeof api.gtGetStakeCap === 'function' ? api.gtGetStakeCap(omamori) : 100;
    const shrine = gt['神域'] || {};
    const miasma = Math.max(0, Math.min(100, Number(shrine['残污']) || 0));
    const fortune = String(shrine['今日运势'] || '未求签').trim() || '未求签';
    const hasDebt = !!gt['言灵欠账'];
    const fine = Number(gt['神域罚单']) || 0;
    const curfew = !!gt['逢魔戒严'];
    const miasmaHint = miasma >= 70 ? '高危 · 速往御神池清祓' : (miasma >= 35 ? '偏高 · 逢魔易招异动' : '清净平稳');

    const stepsHtml = OMAMORI_STEPS.map((st, idx) => {
      const cls = idx < omamoriIdx ? 'is-pass' : (idx === omamoriIdx ? 'is-now' : '');
      return `<div class="nj-gt-cp-step ${cls}" title="${esc(st.hint)}">${esc(st.name)}</div>`;
    }).join('');

    return `<div class="nj-gt-cp-box${nightCls}">` +
      incidentBarHtml +
      `<div class="nj-gt-cp-hd"><span class="nj-gt-cp-ttl">高天神原 · 神域仪盘</span><span class="nj-gt-cp-seal">${esc(tierInfo.cur.name)}</span></div>` +
      `<div class="nj-gt-cp-k">四级朱砂御守（当前：<b>${esc(omamori)}</b> · 青灯押注上限 ${stakeCap} 弦币）</div>` +
      `<div class="nj-gt-cp-steps">${stepsHtml}</div>` +
      `<div class="nj-gt-cp-grid">` +
        `<div class="nj-gt-cp-stat"><div class="nj-gt-cp-k">神域愿力 · ${esc(tierInfo.cur.code)}</div>` +
          `<div class="nj-gt-cp-v">${faith.toLocaleString()} / 10,000</div>` +
          `<div class="nj-gt-cp-bar"><div class="nj-gt-cp-fill" style="width:${tierInfo.pct}%"></div></div>` +
          `<div class="nj-gt-cp-sub">${tierInfo.next ? ('距' + esc(tierInfo.next.name) + '还差 ' + (tierInfo.next.min - faith)) : '已登神原客神之境'}</div></div>` +
        `<div class="nj-gt-cp-stat"><div class="nj-gt-cp-k">虚海残污仪</div>` +
          `<div class="nj-gt-cp-v">${miasma}% · ${esc(miasmaHint)}</div>` +
          `<div class="nj-gt-cp-bar"><div class="nj-gt-cp-fill is-miasma" style="width:${miasma}%"></div></div>` +
          `<div class="nj-gt-cp-sub">${curfew ? '⚠ 逢魔戒严生效中' : '结界注连绳稳固'}</div></div>` +
        `<div class="nj-gt-cp-stat"><div class="nj-gt-cp-k">今日神木签运</div>` +
          `<div class="nj-gt-cp-v">${esc(fortune)}</div>` +
          `<div class="nj-gt-cp-sub">${/凶/.test(fortune) ? '建议系架化解或摇铃清祓' : '绯樱签舍每日一签'}</div></div>` +
        `<div class="nj-gt-cp-stat"><div class="nj-gt-cp-k">言灵欠账与罚单</div>` +
          `<div class="nj-gt-cp-v">${hasDebt ? '⚠ 有未偿言灵账' : '清白无欠'}</div>` +
          `<div class="nj-gt-cp-sub">神域罚单：${fine > 0 ? (fine.toLocaleString() + ' 弦币') : '0 弦币'}</div></div>` +
      `</div>` +
      (gt['当期焦点'] ? `<div class="nj-gt-cp-row"><b>当期因果焦点</b>：${esc(gt['当期焦点'])}</div>` : '') +
      `<div class="nj-gt-cp-btns">` +
        `<button type="button" class="nj-gt-cp-btn is-primary" data-nj="gt-open-desk" data-tab="omikuji">前往求签清祓台</button>` +
        (hasDebt || fine > 0 ? `<button type="button" class="nj-gt-cp-btn" data-nj="gt-open-desk" data-tab="hyaku">处理言灵账目</button>` : '') +
      `</div></div>`;
  }

  /* ═══ 2. 大本营右栏：T0~T5 浮岛巡礼、年度五大节庆历与三页签直达 ═══ */
  function renderCampRightSection(ctx) {
    ensureCampPhoneStyle();
    const sd = readLatestStat(ctx && ctx.sd);
    const gt = readView(sd);
    const nightCls = isNightMode(sd) ? ' is-night' : '';
    const curTier = detectCurrentTierCode(sd);
    const pendingMail = Number((gt['渡魂'] && gt['渡魂']['待渡执念']) || 0);
    const lanterns = Number((gt['百物语'] && gt['百物语']['青灯盏数']) || 0);

    const tiersHtml = GT_FLOATING_TIERS.map(([code, title, desc]) => {
      const isHere = curTier && curTier === code;
      return `<div class="nj-gt-cp-row${isHere ? ' is-here' : ''}">` +
        `<div><b>${esc(title)}</b>${isHere ? ' <span class="nj-gt-cp-seal">当前所在</span>' : ''}</div>` +
        `<div class="nj-gt-cp-sub">${esc(desc)}</div></div>`;
    }).join('');

    const festHtml = GT_FESTIVALS.map(f => (
      `<div class="nj-gt-cp-row"><b>${esc(f.name)}</b> <span class="nj-gt-cp-sub">（${esc(f.season)}）</span>` +
      `<div class="nj-gt-cp-sub">${esc(f.note)}</div></div>`
    )).join('');

    return `<div class="nj-gt-cp-box${nightCls}">` +
      `<div class="nj-gt-cp-hd"><span class="nj-gt-cp-ttl">和风三页签交互台 · 直达</span><span class="nj-gt-cp-seal">六阶浮岛</span></div>` +
      `<div class="nj-gt-cp-btns" style="margin-top:0;margin-bottom:8px">` +
        `<button type="button" class="nj-gt-cp-btn is-jade" data-nj="gt-open-desk" data-tab="hyaku">百物语青灯${lanterns ? (' (' + lanterns + ')') : ''}</button>` +
        `<button type="button" class="nj-gt-cp-btn is-primary" data-nj="gt-open-desk" data-tab="omikuji">神域求签</button>` +
        `<button type="button" class="nj-gt-cp-btn" data-nj="gt-open-desk" data-tab="ghostmail">亡灵邮局${pendingMail ? (' (' + pendingMail + ')') : ''}</button>` +
      `</div>` +
      `<details class="nj-gt-cp-det" open><summary>T0 ~ T5 六阶浮岛巡礼</summary><div class="nj-gt-cp-list">${tiersHtml}</div></details>` +
      `<details class="nj-gt-cp-det"><summary>高天神原 · 年度五大节庆历</summary><div class="nj-gt-cp-list">${festHtml}</div></details>` +
    `</div>`;
  }

  function openBattleBoardFromIncident() {
    const w = getWin();
    const h = getHost();
    const d = getDoc();
    const gtSeed = { zoneId: 'gaotian_shrine_court', biomeId: 'gaotian_shrine_court' };
    try {
      if (w && w.ChordHost25D && typeof w.ChordHost25D.openBattle === 'function') {
        w.ChordHost25D.openBattle(gtSeed);
        showToast('已开启高天符卡试合 2.5D 战盘');
        return true;
      }
      if (w && w.ChordHostFacade25D && typeof w.ChordHostFacade25D.openBattle === 'function') {
        w.ChordHostFacade25D.openBattle(gtSeed);
        showToast('已开启高天符卡试合 2.5D 战盘');
        return true;
      }
      if (w && typeof w.__njOpenBattle === 'function') {
        w.__njOpenBattle(gtSeed);
        showToast('已开启高天符卡试合 2.5D 战盘');
        return true;
      }
      if (w && w.ChordBattle && typeof w.ChordBattle.open === 'function') {
        w.ChordBattle.open();
        showToast('已开启高天符卡试合战盘');
        return true;
      }
      if (w && w.ChordBattleUI && typeof w.ChordBattleUI.open === 'function') {
        w.ChordBattleUI.open();
        showToast('已开启高天符卡试合战盘');
        return true;
      }
      if (h && h.battle && typeof h.battle.open === 'function') {
        h.battle.open();
        showToast('已开启高天符卡试合战盘');
        return true;
      }
      if (d) {
        const trigger = d.getElementById('nj-battle-toggle') || d.querySelector('[data-nj="open-battle"]');
        if (trigger && typeof trigger.click === 'function') {
          trigger.click();
          showToast('已开启高天符卡试合战盘');
          return true;
        }
      }
    } catch (e) {}
    showToast('请从主界面开启调律战盘进行符卡试合');
    return false;
  }

  function promptGmIncident(el) {
    const incName = String((el && el.getAttribute('data-incident')) || '高天异变').trim();
    const focus = String((el && el.getAttribute('data-focus')) || '').trim();
    const text = `【高天神原 · 异变展开】请GM围绕当前异变「${incName}」${focus ? ('（当期焦点：' + focus + '）') : ''}推进天象异动，给出一项可追查线索或触发符卡试合。`;
    const d = getDoc();
    const w = getWin();
    try {
      const ta = d && (d.getElementById('send_textarea') || d.querySelector('textarea#send_textarea'));
      if (ta) {
        ta.value = text;
        ta.focus();
        if (w && typeof w.Event === 'function') {
          ta.dispatchEvent(new w.Event('input', { bubbles: true }));
        }
        showToast('已填入异变展开指令，发送即可由 GM 推进');
        return true;
      }
    } catch (e) {}
    try {
      if (w && w.navigator && w.navigator.clipboard && typeof w.navigator.clipboard.writeText === 'function') {
        w.navigator.clipboard.writeText(text);
        showToast('已复制异变展开指令，粘贴发送即可由 GM 推进');
        return true;
      }
    } catch (e) {}
    showToast(text);
    return false;
  }

  function handleCampAction(act, el) {
    if (act === 'gt-open-desk' && el) {
      const tab = el.getAttribute('data-tab') || 'hyaku';
      openDesk(tab, { from: 'camp' });
      return;
    }
    if (act === 'gt-incident-battle') {
      openBattleBoardFromIncident();
      return;
    }
    if (act === 'gt-incident-gm') {
      promptGmIncident(el);
    }
  }

  function isGaotianCampContext(ctx) {
    const d = String((ctx && ctx.dist) || '');
    return d.indexOf('高天神原') >= 0 || d.indexOf('高天原') >= 0;
  }

  /* ═══ 3. 小手机 3 个懒加载和风 App 数据提取与渲染（严禁 render 内同步 setBadge） ═══ */
  function collectRumorsAndIntel(sd, gt) {
    const out = [];
    const pushItem = (tag, text) => {
      const t = String(text || '').trim();
      if (!t || out.some(x => x.text === t)) return;
      out.push({ tag: String(tag || '高天见闻'), text: t.slice(0, 88) });
    };
    const world = (sd && sd['世界']) || {};
    const rawRumors = world['近期传闻'] || world['传闻'] || (sd && sd['传闻']);
    if (Array.isArray(rawRumors)) {
      rawRumors.slice(-4).forEach(r => pushItem('近期传闻', typeof r === 'string' ? r : (r && (r['内容'] || r['标题']))));
    } else if (typeof rawRumors === 'string' && rawRumors.trim()) {
      pushItem('近期传闻', rawRumors);
    }
    if (gt['当期焦点']) pushItem('高天因果', gt['当期焦点']);
    if (gt['百物语'] && gt['百物语']['焦点']) pushItem('青灯怪谈', gt['百物语']['焦点']);
    if (gt['神域'] && gt['神域']['焦点']) pushItem('神域动态', gt['神域']['焦点']);
    if (gt['渡魂'] && gt['渡魂']['焦点']) pushItem('冥途余音', gt['渡魂']['焦点']);

    const otherZones = (sd && sd['区域机制']) || {};
    Object.keys(otherZones).forEach(zk => {
      if (!zk || zk === GT_DISTRICT) return;
      const zo = otherZones[zk];
      if (zo && typeof zo === 'object' && zo['当期焦点']) {
        pushItem('外区见闻 · ' + zk, zo['当期焦点']);
      }
    });
    if (out.length < 3) {
      DEFAULT_RUMORS.forEach(r => { if (out.length < 4) pushItem(r.tag, r.text); });
    }
    return out.slice(0, 6);
  }

  function renderLibraryApp(ctx) {
    _renderingPhone = true;
    try {
      ensureCampPhoneStyle();
      const sd = readLatestStat(ctx && ctx.sd);
      const gt = readView(sd);
      const nightCls = isNightMode(sd) ? ' is-night' : '';
      const hyaku = gt['百物语'] || {};
      const stagedChip = String((hyaku['档案'] && hyaku['档案']['预备筹码']) || '').trim();
      const items = collectRumorsAndIntel(sd, gt);

      const listHtml = items.map((it, idx) => (
        `<div class="nj-gt-cp-row">` +
          `<div><b>${esc(it.tag)}</b></div>` +
          `<div class="nj-gt-cp-sub">${esc(it.text)}</div>` +
          `<div class="nj-gt-cp-btns" style="margin-top:5px">` +
            `<button type="button" class="nj-gt-cp-btn" data-gt-ph="stage-chip" data-idx="${idx}" data-chip="${esc(it.tag + '：' + it.text)}">设为百物语筹码</button>` +
          `</div></div>`
      )).join('');

      return `<div class="nj-gt-ph-wrap"><div class="nj-gt-cp-box${nightCls}">` +
        `<div class="nj-gt-cp-hd"><span class="nj-gt-cp-ttl">八重堂文库</span><span class="nj-gt-cp-seal">见闻录</span></div>` +
        `<div class="nj-gt-cp-stat" style="margin-bottom:8px">` +
          `<div class="nj-gt-cp-k">当前已备青灯筹码</div>` +
          `<div class="nj-gt-cp-v">${esc(stagedChip || '尚未选定，可从下方传闻/外区见闻一键装填')}</div>` +
        `</div>` +
        `<div class="nj-gt-cp-list">${listHtml}</div>` +
        `<div class="nj-gt-cp-btns">` +
          `<button type="button" class="nj-gt-cp-btn is-primary" data-gt-ph="open-desk" data-tab="hyaku">携筹码赴百物语青灯台</button>` +
        `</div></div></div>`;
    } finally {
      _renderingPhone = false;
    }
  }

  function renderOmikujiApp(ctx) {
    _renderingPhone = true;
    try {
      ensureCampPhoneStyle();
      const sd = readLatestStat(ctx && ctx.sd);
      const gt = readView(sd);
      const api = getStateApi();
      const nightCls = isNightMode(sd) ? ' is-night' : '';
      const shrine = gt['神域'] || {};
      const fortune = String(shrine['今日运势'] || '今日未求签').trim() || '今日未求签';
      const miasma = Math.max(0, Math.min(100, Number(shrine['残污']) || 0));
      const omamori = String(gt['御守阶位'] || '无');
      const omamoriIdx = OMAMORI_STEPS.findIndex(s => s.name === omamori);
      const stakeCap = api && typeof api.gtGetStakeCap === 'function' ? api.gtGetStakeCap(omamori) : 100;
      const faith = Number(gt['当前愿力']) || 0;
      const tierInfo = resolveTierProgress(faith);

      const stepsHtml = OMAMORI_STEPS.map((st, idx) => {
        const cls = idx < omamoriIdx ? 'is-pass' : (idx === omamoriIdx ? 'is-now' : '');
        return `<div class="nj-gt-cp-step ${cls}">${esc(st.name)}</div>`;
      }).join('');

      return `<div class="nj-gt-ph-wrap"><div class="nj-gt-cp-box${nightCls}">` +
        `<div class="nj-gt-cp-hd"><span class="nj-gt-cp-ttl">御签与缘结</span><span class="nj-gt-cp-seal">${esc(fortune)}</span></div>` +
        `<div class="nj-gt-cp-grid">` +
          `<div class="nj-gt-cp-stat"><div class="nj-gt-cp-k">神域愿力</div><div class="nj-gt-cp-v">${faith.toLocaleString()}（${esc(tierInfo.cur.name)}）</div></div>` +
          `<div class="nj-gt-cp-stat"><div class="nj-gt-cp-k">虚海残污</div><div class="nj-gt-cp-v">${miasma}%</div></div>` +
        `</div>` +
        `<div class="nj-gt-cp-k">四级朱砂御守进度（当前：<b>${esc(omamori)}</b> · 押注上限 ${stakeCap} 弦币）</div>` +
        `<div class="nj-gt-cp-steps">${stepsHtml}</div>` +
        `<div class="nj-gt-cp-row">${/凶/.test(fortune) ? '今日签运偏凶，建议尽快赴绯樱签舍系签架或摇神乐铃清祓。' : '鸣神大社绯樱签舍每日可求神木御签一次，清祓可洗去虚海残污。'}</div>` +
        `<div class="nj-gt-cp-btns">` +
          `<button type="button" class="nj-gt-cp-btn is-primary" data-gt-ph="open-desk" data-tab="omikuji">直达求签清祓台</button>` +
          `<button type="button" class="nj-gt-cp-btn" data-gt-ph="sync-omamori">校准背包御守</button>` +
        `</div></div></div>`;
    } finally {
      _renderingPhone = false;
    }
  }

  function collectGhostLetters(sd, gt) {
    const out = [];
    const post = gt['渡魂'] || {};
    const archive = (post['档案'] && typeof post['档案'] === 'object') ? post['档案'] : {};
    if (Array.isArray(archive['委托列表'])) {
      archive['委托列表'].slice(-5).forEach(it => {
        if (typeof it === 'string' && it.trim()) out.push({ title: it.trim(), status: '待了愿' });
        else if (it && typeof it === 'object') out.push({ title: String(it['标题'] || it['名称'] || '无名执念信'), status: String(it['状态'] || '待了愿') });
      });
    }
    if (post['焦点']) {
      const f = String(post['焦点']).trim();
      if (f && !out.some(x => x.title === f)) out.unshift({ title: f, status: String(post['状态'] || '待渡') });
    }
    const tasks = (sd && sd['任务'] && typeof sd['任务'] === 'object') ? sd['任务'] : {};
    Object.keys(tasks).forEach(k => {
      if (/冥途|亡灵|执念|彼岸|渡魂|白瓷/.test(k)) {
        const rec = tasks[k];
        const st = rec && typeof rec === 'object' ? String(rec['状态'] || '进行中') : '进行中';
        if (!out.some(x => x.title === k)) out.push({ title: k, status: st });
      }
    });
    return out.slice(0, 6);
  }

  function renderGhostPostApp(ctx) {
    _renderingPhone = true;
    try {
      ensureCampPhoneStyle();
      const sd = readLatestStat(ctx && ctx.sd);
      const gt = readView(sd);
      const nightCls = isNightMode(sd) ? ' is-night' : '';
      const post = gt['渡魂'] || {};
      const pendingCount = Math.max(0, Number(post['待渡执念']) || 0);
      const postState = String(post['状态'] || '静默').trim() || '静默';
      const letters = collectGhostLetters(sd, gt);

      const lettersHtml = letters.length
        ? letters.map(it => (
            `<div class="nj-gt-cp-row${it.status !== '已完成' ? ' is-warn' : ''}">` +
              `<div><b>${esc(it.title)}</b></div>` +
              `<div class="nj-gt-cp-sub">状态：${esc(it.status)}</div></div>`
          )).join('')
        : `<div class="nj-gt-cp-row">当前邮筒暂无滞留黑漆执念信，可前往紫阳花坡冥途白瓷楼查收新投递。</div>`;

      return `<div class="nj-gt-ph-wrap"><div class="nj-gt-cp-box${nightCls}">` +
        `<div class="nj-gt-cp-hd"><span class="nj-gt-cp-ttl">亡灵邮局 · 冥途白瓷楼</span><span class="nj-gt-cp-seal">执念信 ${pendingCount}</span></div>` +
        `<div class="nj-gt-cp-grid">` +
          `<div class="nj-gt-cp-stat"><div class="nj-gt-cp-k">黑漆执念信</div><div class="nj-gt-cp-v">${pendingCount} 封待分拣</div></div>` +
          `<div class="nj-gt-cp-stat"><div class="nj-gt-cp-k">邮局状态</div><div class="nj-gt-cp-v">${esc(postState)}</div></div>` +
        `</div>` +
        `<div class="nj-gt-cp-list">${lettersHtml}</div>` +
        `<div class="nj-gt-cp-btns">` +
          `<button type="button" class="nj-gt-cp-btn is-primary" data-gt-ph="open-desk" data-tab="ghostmail">直达邮局分拣台</button>` +
          `<button type="button" class="nj-gt-cp-btn" data-gt-ph="check-mail">签收邮筒点验</button>` +
        `</div></div></div>`;
    } finally {
      _renderingPhone = false;
    }
  }

  /* ═══ 4. 异步徽章同步（严禁在 render 内同步触发） ═══ */
  function syncBadgesNow(sdArg) {
    if (_renderingPhone || _syncingBadge) return;
    _syncingBadge = true;
    try {
      const sd = readLatestStat(sdArg);
      const gt = readView(sd);
      const shrine = gt['神域'] || {};
      const post = gt['渡魂'] || {};
      const fortune = String(shrine['今日运势'] || '无');
      const miasma = Number(shrine['残污']) || 0;

      const counts = {
        [APP_IDS.LIBRARY]: gt['当期焦点'] ? 1 : 0,
        [APP_IDS.OMIKUJI]: (/凶/.test(fortune) || miasma >= 50) ? 1 : 0,
        [APP_IDS.POST]: Math.max(0, Math.min(20, Number(post['待渡执念']) || 0)),
      };
      Object.keys(counts).forEach(appId => {
        const nextVal = counts[appId];
        if (_lastBadgeMap[appId] === nextVal) return;
        _lastBadgeMap[appId] = nextVal;
        callPhoneApi('setBadge', [appId, nextVal]);
      });
    } finally {
      _syncingBadge = false;
    }
  }

  function scheduleBadgesSync(sdArg) {
    if (_badgeTimer) clearTimeout(_badgeTimer);
    _badgeTimer = setTimeout(() => {
      _badgeTimer = 0;
      syncBadgesNow(sdArg);
    }, 30);
  }

  function refreshPhoneIfPossible() {
    const phone = getPhoneApi();
    if (phone && typeof phone.refresh === 'function') {
      try { phone.refresh(); } catch (e) {}
    }
  }

  /* ═══ 5. 小手机委托事件（全量通过 writeGaotianStat 落账） ═══ */
  async function handlePhoneAction(btn) {
    if (_phoneBusy || !btn) return;
    const act = btn.getAttribute('data-gt-ph');
    if (!act) return;
    _phoneBusy = true;
    try {
      if (act === 'open-desk') {
        const tab = btn.getAttribute('data-tab') || 'hyaku';
        openDesk(tab, { from: 'phone' });
        return;
      }

      const api = getStateApi();
      if (!api || typeof api.writeGaotianStat !== 'function') {
        showToast('高天神原状态守卫尚未就绪，请稍后重试。');
        return;
      }

      if (act === 'stage-chip') {
        const chipText = String(btn.getAttribute('data-chip') || '').trim().slice(0, 96);
        if (!chipText) return;
        const res = await api.writeGaotianStat(
          { chipText },
          (sd, gt, payload) => {
            if (!gt['百物语']) gt['百物语'] = { '状态': '无', '青灯盏数': 0, '戏苑热度': 0, '焦点': '', '档案': {} };
            if (!gt['百物语']['档案'] || typeof gt['百物语']['档案'] !== 'object') gt['百物语']['档案'] = {};
            gt['百物语']['档案']['预备筹码'] = payload.chipText;
            return true;
          },
          {
            source: 'gaotian_phone_library',
            txMeta: { source: 'gaotian_phone_library', summary: '八重堂文库装填百物语筹码' },
          }
        );
        showToast(res && res.ok !== false ? '已装填为百物语预备筹码。' : '当前生成中或写入受锁，请稍后重试。');
        scheduleAppTimer(APP_IDS.LIBRARY, () => {
          refreshPhoneIfPossible();
          scheduleBadgesSync();
        }, 20);
        return;
      }

      if (act === 'sync-omamori') {
        const res = await api.writeGaotianStat(
          {},
          (sd, gt) => {
            const rank = api.gtResolveOmamoriFromBag ? api.gtResolveOmamoriFromBag(sd) : gt['御守阶位'];
            if (rank && rank !== '无') gt['御守阶位'] = rank;
            return true;
          },
          {
            source: 'gaotian_phone_omikuji',
            txMeta: { source: 'gaotian_phone_omikuji', summary: '校准背包四级朱砂御守阶位' },
          }
        );
        showToast(res && res.ok !== false ? '已完成背包御守阶位校准。' : '当前生成中或写入受锁，请稍后重试。');
        scheduleAppTimer(APP_IDS.OMIKUJI, () => {
          refreshPhoneIfPossible();
          scheduleBadgesSync();
        }, 20);
        return;
      }

      if (act === 'check-mail') {
        const res = await api.writeGaotianStat(
          {},
          (sd, gt) => {
            if (!gt['渡魂']) gt['渡魂'] = { '状态': '无', '待渡执念': 0, '焦点': '', '档案': {} };
            if (!gt['渡魂']['档案'] || typeof gt['渡魂']['档案'] !== 'object') gt['渡魂']['档案'] = {};
            gt['渡魂']['档案']['上次点验'] = api.getGameDayKey ? api.getGameDayKey(sd) : '当前';
            return true;
          },
          {
            source: 'gaotian_phone_post',
            txMeta: { source: 'gaotian_phone_post', summary: '亡灵邮局邮筒点验登记' },
          }
        );
        showToast(res && res.ok !== false ? '已完成冥途邮筒点验。' : '当前生成中或写入受锁，请稍后重试。');
        scheduleAppTimer(APP_IDS.POST, () => {
          refreshPhoneIfPossible();
          scheduleBadgesSync();
        }, 20);
      }
    } finally {
      _phoneBusy = false;
    }
  }

  function bindPhoneEvents() {
    const d = getDoc();
    if (!d || _phoneClickBound) return;
    _phoneClickFn = (ev) => {
      const target = ev && ev.target && typeof ev.target.closest === 'function'
        ? ev.target.closest('[data-gt-ph]')
        : null;
      if (!target) return;
      ev.preventDefault();
      handlePhoneAction(target);
    };
    d.addEventListener('click', _phoneClickFn);
    _phoneClickBound = true;
  }

  function unbindPhoneEvents() {
    const d = getDoc();
    if (d && _phoneClickFn) {
      try { d.removeEventListener('click', _phoneClickFn); } catch (e) {}
    }
    _phoneClickFn = null;
    _phoneClickBound = false;
  }

  /* ═══ 6. 注册入口：大本营专场 + 设置开关 + 3 个懒加载小手机 App ═══ */
  function registerCamp() {
    const h = getHost();
    if (!h || !h.camp) return false;
    if (typeof h.camp.registerDistrictTiers === 'function') {
      h.camp.registerDistrictTiers(GT_DISTRICT, GT_FLOATING_TIERS.slice());
    }
    if (typeof h.camp.registerSection === 'function') {
      h.camp.registerSection('world', {
        id: SECTION_IDS.LEFT,
        side: 'left',
        order: 16,
        when: isGaotianCampContext,
        render: renderCampLeftSection,
        onAction: handleCampAction,
      });
      h.camp.registerSection('world', {
        id: SECTION_IDS.RIGHT,
        side: 'right',
        order: 17,
        when: isGaotianCampContext,
        render: renderCampRightSection,
        onAction: handleCampAction,
      });
      return true;
    }
    return false;
  }

  function registerSettings() {
    const h = getHost();
    if (!h) return false;
    const specs = [
      {
        id: SETTING_IDS.MUTE,
        label: '高天音效静音',
        desc: '静音高天神原区击柝、摇签筒、落印与青灯等和风交互音效',
        scope: GT_DISTRICT,
        get: isGaotianMuted,
        set: setGaotianMuted,
      },
      {
        id: SETTING_IDS.NIGHT_PREF,
        label: '高天默认夜间黑漆',
        desc: '开启后交互台与高天专场默认采用逢魔黑漆金继夜景配色',
        scope: GT_DISTRICT,
        get: getThemePrefNight,
        set: setThemePrefNight,
      },
    ];
    if (h.camp && typeof h.camp.registerSetting === 'function') {
      specs.forEach(sp => h.camp.registerSetting(sp));
      return true;
    }
    if (!Array.isArray(h._pendingCampSettings)) h._pendingCampSettings = [];
    specs.forEach(sp => {
      if (!h._pendingCampSettings.some(x => x && x.id === sp.id)) {
        h._pendingCampSettings.push(sp);
      }
    });
    return true;
  }

  function registerPhoneApps() {
    ensureCampPhoneStyle();
    bindPhoneEvents();
    const specs = [
      [APP_IDS.LIBRARY, {
        title: '八重堂文库',
        icon: '📜',
        order: 46,
        lazy: true,
        render: renderLibraryApp,
        onUnmount: () => {
          clearAppTimers(APP_IDS.LIBRARY);
          _phoneBusy = false;
        },
      }],
      [APP_IDS.OMIKUJI, {
        title: '御签与缘结',
        icon: '⛩',
        order: 47,
        lazy: true,
        render: renderOmikujiApp,
        onUnmount: () => {
          clearAppTimers(APP_IDS.OMIKUJI);
          _phoneBusy = false;
        },
      }],
      [APP_IDS.POST, {
        title: '亡灵邮局',
        icon: '🏮',
        order: 48,
        lazy: true,
        render: renderGhostPostApp,
        onUnmount: () => {
          clearAppTimers(APP_IDS.POST);
          _phoneBusy = false;
        },
      }],
    ];
    specs.forEach(([id, spec]) => callPhoneApi('registerApp', [id, spec]));
    scheduleBadgesSync();
    return true;
  }

  function registerAll() {
    if (_registered) return true;
    _registered = true;
    ensureCampPhoneStyle();
    registerCamp();
    registerSettings();
    registerPhoneApps();
    return true;
  }

  function cleanup() {
    clearAllAppTimers();
    unbindPhoneEvents();
    const h = getHost();
    if (h && h.camp) {
      if (typeof h.camp.unregisterSection === 'function') {
        try { h.camp.unregisterSection('world', SECTION_IDS.LEFT); } catch (e) {}
        try { h.camp.unregisterSection('world', SECTION_IDS.RIGHT); } catch (e) {}
      }
      if (typeof h.camp.unregisterSetting === 'function') {
        try { h.camp.unregisterSetting(SETTING_IDS.MUTE); } catch (e) {}
        try { h.camp.unregisterSetting(SETTING_IDS.NIGHT_PREF); } catch (e) {}
      }
    }
    const d = getDoc();
    if (d) {
      const el = d.getElementById(STYLE_ID);
      if (el && el.parentNode) el.parentNode.removeChild(el);
    }
    _registered = false;
    _phoneBusy = false;
  }

  const api = Object.freeze({
    DISTRICT: GT_DISTRICT,
    APP_IDS,
    SECTION_IDS,
    SETTING_IDS,
    TIERS: GT_FLOATING_TIERS,
    FESTIVALS: GT_FESTIVALS,
    registerAll,
    registerCamp,
    registerSettings,
    registerPhoneApps,
    openDesk,
    syncBadges: scheduleBadgesSync,
    isMuted: isGaotianMuted,
    setMuted: setGaotianMuted,
    getThemePrefNight,
    setThemePrefNight,
    cleanup,
  });

  try {
    const w = getWin();
    if (w) w.ChordGaotianCampPhone = api;
  } catch (e) {}

  registerAll();
  return api;
})();

    /* >>> MODULE: 04_battle_stage.js >>> */
    /* =====================================================================
       04_battle_stage.js —— 高天神原区九格战盘活地块 2.0 插件、
       5 款 3D 微缩地块视觉注册、4 组纯 GPU 零糊脸实机战斗特效与签运核销
       零侵入外挂：通过 Runner.usePack("gaotian", ...) 热插拔，离区支持完整卸载
       ===================================================================== */
    const GT_BATTLE_PACK_ID = 'gaotian';
    const GT_BATTLE_STYLE_ID = 'nj-gt-battle-vfx-style';
    const GT_BATTLE_VFX_LAYER_ID = 'nj-gt-battle-vfx-layer';
    const GT_SPELLCARD_BANNER_ID = 'nj-gt-spellcard-banner';
    const GT_SPELLCARD_STYLE_ID = 'nj-gt-spellcard-banner-style';
    const GT_SPELLCARD_BANNER_MS = 1600;

    const GT_CELL_TILES_LOCAL_PREFIX = '/img/cell_tiles/';
    const GT_ASSET_LOCAL_PREFIX = '/img/gaotian_3d/';
    const GT_ASSET_REL_PREFIX = '../素材/高天3D演出模型/';
    const GT_VFX_LOCAL_PREFIX = '/img/gaotian_3d/vfx/';
    const GT_VFX_REL_PREFIX = '../素材/高天3D演出模型/vfx/';

    /* ----- 1. 五款高天 3D 微缩地块视觉规格（gt_torii / gt_mirror_lake 直连 /img/cell_tiles/ + 04h 同 ID 四级兜底） ----- */
    const GT_TILE_VISUALS = Object.freeze([
      {
        id: 'gt_torii',
        name: '朱红鸟居',
        category: 'mechanism',
        district: '高天神原区',
        useCellTilesFourTier: true,
        mode: 'static',
        frames: 1,
        file: 'static/gt_torii.webp',
        fallbackFile: GT_CELL_TILES_LOCAL_PREFIX + 'static/gt_torii.webp',
        animFile: GT_CELL_TILES_LOCAL_PREFIX + 'static/gt_torii.webp',
        animFallbackFile: GT_ASSET_REL_PREFIX + 'gt_torii.webp',
        staticFile: GT_CELL_TILES_LOCAL_PREFIX + 'static/gt_torii.webp',
        staticFallbackFile: GT_ASSET_REL_PREFIX + 'gt_torii.webp',
        glb: 'glb/gt_torii.glb',
        fallbackGlb: GT_ASSET_REL_PREFIX + 'gt_torii.glb',
        fallbackColor: '#4A1818',
        accentColor: '#C8342A',
        roles: ['portal', 'ward', 'shrine'],
        sceneTags: ['鸟居', '参道', '隙间门', '神社', '神域', 'T0', 'T1'],
        planA: 'portal',
        elevated: false,
        bright: false,
      },
      {
        id: 'gt_mirror_lake',
        name: '镜湖映月水榭',
        category: 'terrain',
        district: '高天神原区',
        useCellTilesFourTier: true,
        mode: 'sprite',
        frames: 4,
        file: 'sprites/gt_mirror_lake.webp',
        fallbackFile: GT_CELL_TILES_LOCAL_PREFIX + 'sprites/gt_mirror_lake.webp',
        animFile: GT_CELL_TILES_LOCAL_PREFIX + 'sprites/gt_mirror_lake.webp',
        animFallbackFile: GT_ASSET_REL_PREFIX + 'gt_mirror_lake.webp',
        staticFile: GT_CELL_TILES_LOCAL_PREFIX + 'sprites/gt_mirror_lake.webp',
        staticFallbackFile: GT_ASSET_REL_PREFIX + 'gt_mirror_lake.webp',
        glb: 'glb/gt_mirror_lake.glb',
        fallbackGlb: GT_ASSET_REL_PREFIX + 'gt_mirror_lake.glb',
        fallbackColor: '#13283F',
        accentColor: '#E6C775',
        roles: ['highground', 'water', 'reflect'],
        sceneTags: ['镜湖', '水榭', '月影', 'T2'],
        elevated: true,
        bright: false,
      },
      {
        id: 'gt_lantern_path',
        name: '石灯笼参道',
        category: 'terrain',
        district: '高天神原区',
        mode: 'animated',
        frames: 1,
        file: GT_ASSET_LOCAL_PREFIX + 'gt_lantern_path_anim.webp',
        fallbackFile: GT_ASSET_REL_PREFIX + 'gt_lantern_path_anim.webp',
        animFile: GT_ASSET_LOCAL_PREFIX + 'gt_lantern_path_anim.webp',
        animFallbackFile: GT_ASSET_REL_PREFIX + 'gt_lantern_path_anim.webp',
        staticFile: GT_ASSET_LOCAL_PREFIX + 'gt_lantern_path.webp',
        staticFallbackFile: GT_ASSET_REL_PREFIX + 'gt_lantern_path.webp',
        glb: GT_ASSET_LOCAL_PREFIX + 'gt_lantern_path.glb',
        fallbackGlb: GT_ASSET_REL_PREFIX + 'gt_lantern_path.glb',
        fallbackColor: '#1B2230',
        accentColor: '#4FD6E8',
        roles: ['conduct', 'lantern', 'path'],
        sceneTags: ['参道', '石灯笼', '百鬼', '鬼火', 'T3', 'T4'],
        elevated: false,
        bright: false,
      },
      {
        id: 'gt_higanbana',
        name: '彼岸花冥途台',
        category: 'terrain',
        district: '高天神原区',
        mode: 'animated',
        frames: 1,
        file: GT_ASSET_LOCAL_PREFIX + 'gt_higanbana_anim.webp',
        fallbackFile: GT_ASSET_REL_PREFIX + 'gt_higanbana_anim.webp',
        animFile: GT_ASSET_LOCAL_PREFIX + 'gt_higanbana_anim.webp',
        animFallbackFile: GT_ASSET_REL_PREFIX + 'gt_higanbana_anim.webp',
        staticFile: GT_ASSET_LOCAL_PREFIX + 'gt_higanbana.webp',
        staticFallbackFile: GT_ASSET_REL_PREFIX + 'gt_higanbana.webp',
        glb: GT_ASSET_LOCAL_PREFIX + 'gt_higanbana.glb',
        fallbackGlb: GT_ASSET_REL_PREFIX + 'gt_higanbana.glb',
        fallbackColor: '#261228',
        accentColor: '#D62839',
        roles: ['hazard', 'bloodpact', 'nether'],
        sceneTags: ['彼岸', '冥途', '三途', 'T5'],
        elevated: false,
        bright: false,
      },
      {
        id: 'gt_karesansui',
        name: '枯山水砂庭',
        category: 'terrain',
        district: '高天神原区',
        mode: 'animated',
        frames: 1,
        file: GT_ASSET_LOCAL_PREFIX + 'gt_karesansui_anim.webp',
        fallbackFile: GT_ASSET_REL_PREFIX + 'gt_karesansui_anim.webp',
        animFile: GT_ASSET_LOCAL_PREFIX + 'gt_karesansui_anim.webp',
        animFallbackFile: GT_ASSET_REL_PREFIX + 'gt_karesansui_anim.webp',
        staticFile: GT_ASSET_LOCAL_PREFIX + 'gt_karesansui.webp',
        staticFallbackFile: GT_ASSET_REL_PREFIX + 'gt_karesansui.webp',
        glb: GT_ASSET_LOCAL_PREFIX + 'gt_karesansui.glb',
        fallbackGlb: GT_ASSET_REL_PREFIX + 'gt_karesansui.glb',
        fallbackColor: '#2B2723',
        accentColor: '#D4B06A',
        roles: ['sanctuary', 'zen', 'pure'],
        sceneTags: ['枯山水', '砂庭', '禅院', 'T1'],
        elevated: false,
        bright: true,
      },
    ]);

    /* ----- 2. 四组纯 GPU 零糊脸实机战斗特效定义（严格避开立绘中心 40% 安全区） ----- */
    const GT_VFX_SPECS = Object.freeze({
      gt_ofuda_barrier: {
        id: 'gt_ofuda_barrier',
        name: '符咒结界',
        durationMs: 780,
        staticDurationMs: 380,
        hitstopMs: 40,
        shakeClass: 'nj-gt-vfx-shake-2',
        phase: '灵',
        accentColor: '#C8342A',
        vfxAnim: GT_VFX_LOCAL_PREFIX + 'gt_vfx_ofuda_barrier.webp',
        vfxAnimRel: GT_VFX_REL_PREFIX + 'gt_vfx_ofuda_barrier.webp',
        vfxStatic: GT_VFX_LOCAL_PREFIX + 'gt_vfx_ofuda_barrier_static.webp',
        vfxStaticRel: GT_VFX_REL_PREFIX + 'gt_vfx_ofuda_barrier_static.webp',
        sfx: [{ id: 'gt_hyoshigi', delayMs: 0 }, { id: 'gt_furin_chime', delayMs: 75 }],
        keywords: /结界|符咒|御币|退魔|庇护|鸟居|封|祓/,
      },
      gt_kitsunebi: {
        id: 'gt_kitsunebi',
        name: '狐火磷焰',
        durationMs: 840,
        staticDurationMs: 380,
        hitstopMs: 40,
        shakeClass: 'nj-gt-vfx-shake-2',
        phase: '炽',
        accentColor: '#3AD8F5',
        vfxAnim: GT_VFX_LOCAL_PREFIX + 'gt_vfx_kitsunebi.webp',
        vfxAnimRel: GT_VFX_REL_PREFIX + 'gt_vfx_kitsunebi.webp',
        vfxStatic: GT_VFX_LOCAL_PREFIX + 'gt_vfx_kitsunebi_static.webp',
        vfxStaticRel: GT_VFX_REL_PREFIX + 'gt_vfx_kitsunebi_static.webp',
        sfx: [{ id: 'gt_lantern_blow', delayMs: 0 }],
        keywords: /狐火|鬼火|磷焰|魂灼|引魂|百鬼|业火|彼岸/,
      },
      gt_kagura_bell: {
        id: 'gt_kagura_bell',
        name: '神乐铃清祓',
        durationMs: 800,
        staticDurationMs: 380,
        hitstopMs: 40,
        shakeClass: 'nj-gt-vfx-shake-2',
        phase: '岚',
        accentColor: '#E4BA63',
        vfxAnim: GT_VFX_LOCAL_PREFIX + 'gt_vfx_kagura_bell.webp',
        vfxAnimRel: GT_VFX_REL_PREFIX + 'gt_vfx_kagura_bell.webp',
        vfxStatic: GT_VFX_LOCAL_PREFIX + 'gt_vfx_kagura_bell_static.webp',
        vfxStaticRel: GT_VFX_REL_PREFIX + 'gt_vfx_kagura_bell_static.webp',
        sfx: [{ id: 'gt_furin_chime', delayMs: 0 }],
        keywords: /神乐|清祓|祈愿|祝祷|奇迹|净化|回春|铃/,
      },
      gt_iaido_slash: {
        id: 'gt_iaido_slash',
        name: '居合斩',
        durationMs: 600,
        staticDurationMs: 360,
        hitstopMs: 40,
        shakeClass: 'nj-gt-vfx-shake-3',
        phase: '霆',
        accentColor: '#D93838',
        vfxAnim: GT_VFX_LOCAL_PREFIX + 'gt_vfx_iaido_slash.webp',
        vfxAnimRel: GT_VFX_REL_PREFIX + 'gt_vfx_iaido_slash.webp',
        vfxStatic: GT_VFX_LOCAL_PREFIX + 'gt_vfx_iaido_slash_static.webp',
        vfxStaticRel: GT_VFX_REL_PREFIX + 'gt_vfx_iaido_slash_static.webp',
        sfx: [{ id: 'gt_taiko_hit', delayMs: 0 }, { id: 'gt_wax_crack', delayMs: 40 }],
        keywords: /居合|拔刀|斩|一闪|剑|刀|突刺|破阵/,
      },
    });

    const _gtVfxTimers = new Set();
    let _gtSpellBannerTimer = null;
    let _gtPackActive = false;
    let _gtBoundRunner = null;
    let _gtEventBound = false;

    function isGlobalFxOff() {
      try {
        if (P.__njGlobalFxOff === true) return true;
        if (P.localStorage && P.localStorage.getItem('nj_global_fx_off') === '1') return true;
        const rootEl = doc && doc.documentElement;
        if (rootEl && (rootEl.getAttribute('data-fx') === 'off' || rootEl.classList.contains('nj-fx-off'))) return true;
      } catch (e) {}
      return false;
    }

    function buildResolvedTileVisuals(fxOffFlag) {
      const off = typeof fxOffFlag === 'boolean' ? fxOffFlag : isGlobalFxOff();
      return GT_TILE_VISUALS.map(v => {
        if (v.useCellTilesFourTier) {
          const chain = [v.staticFile, v.staticFallbackFile].filter(Boolean);
          const resolvedFrames = off ? 1 : (v.frames || 1);
          const resolvedMode = off ? 'static' : (v.mode || (resolvedFrames > 1 ? 'sprite' : 'static'));
          return Object.assign({}, v, {
            mode: resolvedMode,
            frames: resolvedFrames,
            file: v.file,
            fallbackFile: chain[0] || v.staticFile,
            staticFallback: v.staticFile,
            fallbackChain: chain,
          });
        }
        const chain = off
          ? [v.staticFile, v.staticFallbackFile]
          : [v.animFile, v.animFallbackFile, v.staticFile, v.staticFallbackFile];
        return Object.assign({}, v, {
          mode: off ? 'static' : 'animated',
          frames: off ? 1 : (v.frames || 24),
          file: chain[0],
          fallbackFile: chain[1],
          staticFallback: v.staticFile,
          fallbackChain: chain,
        });
      });
    }

    function resolveGaotianTileFallbackChain(tileId, fxOffFlag) {
      const hit = buildResolvedTileVisuals(fxOffFlag).find(item => item.id === String(tileId || ''));
      return hit ? hit.fallbackChain.slice() : [];
    }

    function attachGaotianImageFallback(imgEl, chain, onExhausted) {
      if (!imgEl || !Array.isArray(chain) || !chain.length) return;
      let idx = 0;
      const handleError = () => {
        idx += 1;
        if (idx < chain.length) {
          imgEl.src = chain[idx];
        } else {
          imgEl.removeEventListener('error', handleError);
          if (typeof onExhausted === 'function') {
            try { onExhausted(imgEl); } catch (e) {}
          } else {
            imgEl.style.display = 'none';
          }
        }
      };
      imgEl.addEventListener('error', handleError);
      imgEl.src = chain[0];
    }

    function playGaotianBattleSfx(spec) {
      if (!spec || !Array.isArray(spec.sfx) || !spec.sfx.length) return;
      const audioApi = (P && P.ChordGaotianAudio) || (typeof ChordGaotianAudio !== 'undefined' ? ChordGaotianAudio : null);
      if (!audioApi || typeof audioApi.play !== 'function') return;
      spec.sfx.forEach(item => {
        if (!item || !item.id) return;
        const delay = Number(item.delayMs) || 0;
        if (delay <= 0) {
          try { audioApi.play(item.id); } catch (e) {}
        } else {
          const t = setTimeout(() => {
            _gtVfxTimers.delete(t);
            try { audioApi.play(item.id); } catch (e) {}
          }, delay);
          _gtVfxTimers.add(t);
        }
      });
    }

    const GT_BOARD_RECIPE_RESOLVER_ID = 'gaotian_eastern_danmaku';
    const GT_VFX_TO_BOARD_RECIPE = Object.freeze({
      gt_ofuda_barrier: 'spellcard_danmaku_ring',
      gt_kitsunebi: 'backdoor_pure_danmaku',
      gt_kagura_bell: 'spellcard_danmaku_ring',
      gt_iaido_slash: 'rift_gap_slash',
    });

    function getBoardFxApi() {
      return (P && P.ChordBoardFx) || (typeof window !== 'undefined' && window.ChordBoardFx) || null;
    }

    function getActiveBattleOverlay() {
      if (!doc || typeof doc.querySelector !== 'function') return null;
      return doc.querySelector('#nj-battle-overlay, .njb-ov, .nj-battle-ov, [data-njb-board]') || null;
    }

    function resolveGaotianBoardRecipe(fxCtx) {
      if (!_gtPackActive) return '';
      const ctx = fxCtx || {};
      // 消费 07c 透传的 skillTags / skillDesc / actorTraits，严禁读取 actorName 或写死角色本名（AGENTS §11）
      const tagsStr = Array.isArray(ctx.skillTags) ? ctx.skillTags.join(' ') : String(ctx.skillTags || '');
      const traitsStr = Array.isArray(ctx.actorTraits) ? ctx.actorTraits.join(' ') : String(ctx.actorTraits || '');
      const text = `${ctx.skillName || ''} ${ctx.op || ''} ${ctx.subKind || ''} ${ctx.cutin || ''} ${ctx.terrain || ''} ${tagsStr} ${ctx.skillDesc || ''} ${traitsStr}`;
      // backdoor_pure_danmaku 前置优先于 spellcard_danmaku_ring，防「弹幕地狱」被「弹幕」截胡
      if (/后户|后符|背门|秘神|秘仪|里春|里夏|里秋|里冬|纯光|纯符|纯化弹幕|弹幕地狱|震颤冻星|反魂蝶|亡舞|樱符|死蝶|墨染|几何弹幕|鬼火|彼岸|狐火|冥途|backdoor/i.test(text)) return 'backdoor_pure_danmaku';
      if (/隙间|境界|裂隙|境切|鸟居|废线|逆符|天地翻覆|逆言|单翼|刚欲|巨勺|石油海|居合|拔刀|gap/i.test(text)) return 'rift_gap_slash';
      if (/魔炮|八卦炉|星轨|恋符|极限火花|星符|魔符|彗星|星屑|star_rail/i.test(text)) return 'star_rail_beam';
      if (/博丽球|阴阳玉弹跳|阴玉弹跳|yin_yang_orb/i.test(text)) return 'yin_yang_orb_bounce';
      if (/符卡|阴阳玉|御札|玉符|珠符|灵符|梦想封印|封魔阵|亚空穴|乌合|白鹭|神乐|清祓|弹幕环|言灵|spellcard/i.test(text)) return 'spellcard_danmaku_ring';
      // 东方小技能 6 套配方路由（07s）
      if (/博丽球|阴玉弹跳|yin_yang_orb/i.test(text)) return 'yin_yang_orb_bounce';
      if (/星弹散射|魔弹连射|star_barrage/i.test(text)) return 'star_barrage_scatter';
      if (/银刀|飞刀|时停刃|幻世|杀人玩偶|silver_knife/i.test(text)) return 'silver_knife_fan';
      if (/冰锥|冰瀑|冻符|钻石星尘|icicle_fall/i.test(text)) return 'icicle_fall_fan';
      if (/幽灵蝶|冥蝶|灵蝶|ghost_butterfly/i.test(text)) return 'ghost_butterfly_dart';
      if (/绯红蝙蝠|猩红蝙蝠|红魔|血蝙蝠|夜符|scarlet_bat/i.test(text)) return 'scarlet_bat_swarm';
      return '';
    }

    function bindGaotianBoardFxResolver() {
      const boardFx = getBoardFxApi();
      if (boardFx && typeof boardFx.registerBoardRecipeResolver === 'function') {
        boardFx.registerBoardRecipeResolver(GT_BOARD_RECIPE_RESOLVER_ID, resolveGaotianBoardRecipe, 75);
        return true;
      }
      if (P && typeof P === 'object') {
        if (!Array.isArray(P.__ChordBoardFxPendingResolvers)) P.__ChordBoardFxPendingResolvers = [];
        const exists = P.__ChordBoardFxPendingResolvers.some(it => (Array.isArray(it) ? it[0] : (it && it.id)) === GT_BOARD_RECIPE_RESOLVER_ID);
        if (!exists) {
          P.__ChordBoardFxPendingResolvers.push([GT_BOARD_RECIPE_RESOLVER_ID, resolveGaotianBoardRecipe, 75]);
        }
      }
      return false;
    }

    function unbindGaotianBoardFxResolver() {
      const boardFx = getBoardFxApi();
      if (boardFx && typeof boardFx.unregisterBoardRecipeResolver === 'function') {
        boardFx.unregisterBoardRecipeResolver(GT_BOARD_RECIPE_RESOLVER_ID);
      }
      if (P && Array.isArray(P.__ChordBoardFxPendingResolvers)) {
        P.__ChordBoardFxPendingResolvers = P.__ChordBoardFxPendingResolvers.filter(
          it => (Array.isArray(it) ? it[0] : (it && it.id)) !== GT_BOARD_RECIPE_RESOLVER_ID
        );
      }
    }

    function ensureGaotianBattleVfxStyle() {
      // 已撤除全屏非战斗 DOM 遮罩与 82vw/82vh WebP 糊脸层，视觉全面归口战盘 ChordBoardFx 画布
      try {
        const oldStyle = doc && doc.getElementById(GT_BATTLE_STYLE_ID);
        if (oldStyle && oldStyle.parentNode) oldStyle.parentNode.removeChild(oldStyle);
      } catch (e) {}
    }

    function ensureGaotianSpellcardBannerStyle() {
      if (!doc || !doc.head) return;
      try {
        if (doc.getElementById(GT_SPELLCARD_STYLE_ID)) return;
        const st = doc.createElement('style');
        st.id = GT_SPELLCARD_STYLE_ID;
        st.setAttribute('data-gt-ephemeral', '1');
        st.textContent = [
          `@keyframes njGtSpellBannerFade{`,
          `  0%{opacity:0;transform:translate(-50%,-7px) scale(.97);}`,
          `  14%{opacity:1;transform:translate(-50%,0) scale(1);}`,
          `  78%{opacity:1;transform:translate(-50%,0) scale(1);}`,
          `  100%{opacity:0;transform:translate(-50%,-4px) scale(.99);}`,
          `}`,
          `#${GT_SPELLCARD_BANNER_ID}{`,
          `  position:absolute;top:54px;left:50%;transform:translateX(-50%);z-index:46;`,
          `  pointer-events:none;user-select:none;box-sizing:border-box;`,
          `  max-width:min(90%,430px);padding:6px 16px;border-radius:4px;`,
          `  display:flex;align-items:center;justify-content:center;gap:8px;`,
          `  background:linear-gradient(90deg,rgba(20,12,14,.94) 0%,rgba(86,20,22,.96) 50%,rgba(20,12,14,.94) 100%);`,
          `  border:1.5px solid #D9B468;box-shadow:0 0 0 1px #140C0E,0 4px 12px rgba(0,0,0,.34);`,
          `  color:#FBF3DE;font-size:13px;font-weight:700;line-height:1.3;letter-spacing:.04em;`,
          `  white-space:nowrap;overflow:hidden;text-overflow:ellipsis;`,
          `  text-shadow:none !important;`,
          `  animation:njGtSpellBannerFade ${GT_SPELLCARD_BANNER_MS}ms ease forwards;`,
          `}`,
          `#${GT_SPELLCARD_BANNER_ID} *{text-shadow:none !important;}`,
          `#${GT_SPELLCARD_BANNER_ID} .nj-gt-sc-mark{color:#E8C46A;font-weight:800;flex:0 0 auto;}`,
          `#${GT_SPELLCARD_BANNER_ID} .nj-gt-sc-title{color:#FBF3DE;overflow:hidden;text-overflow:ellipsis;}`,
          `#${GT_SPELLCARD_BANNER_ID} .nj-gt-sc-sub{`,
          `  flex:0 0 auto;font-size:11px;font-weight:600;color:#F3D892;`,
          `  border-left:1px solid rgba(217,180,104,.45);padding-left:8px;`,
          `}`,
          `@media (max-width:520px){`,
          `  #${GT_SPELLCARD_BANNER_ID}{top:50px;max-width:92%;padding:5px 12px;font-size:12px;gap:6px;}`,
          `  #${GT_SPELLCARD_BANNER_ID} .nj-gt-sc-sub{display:none;}`,
          `}`,
        ].join('\n');
        doc.head.appendChild(st);
      } catch (e) {}
    }

    function cleanGaotianSpellcardBanner() {
      if (_gtSpellBannerTimer) {
        try { clearTimeout(_gtSpellBannerTimer); } catch (e) {}
        _gtVfxTimers.delete(_gtSpellBannerTimer);
        _gtSpellBannerTimer = null;
      }
      if (!doc) return;
      try {
        const byId = doc.getElementById(GT_SPELLCARD_BANNER_ID);
        if (byId && byId.parentNode) byId.parentNode.removeChild(byId);
      } catch (e) {}
      try {
        if (typeof doc.querySelectorAll === 'function') {
          const nodes = doc.querySelectorAll('[data-gt-spellcard-banner="1"]');
          for (let i = 0; i < nodes.length; i++) {
            if (nodes[i] && nodes[i].parentNode) nodes[i].parentNode.removeChild(nodes[i]);
          }
        }
      } catch (e) {}
    }

    function isEasternSpellcardCast(skill, actor) {
      if (!skill || typeof skill !== 'object') return false;
      const skName = String(skill.name || '').trim();
      const skDesc = String(skill.desc || '').trim();
      const tags = Array.isArray(skill.tags) ? skill.tags : [];
      const traits = (actor && Array.isArray(actor.traits)) ? actor.traits : [];
      const recipeId = resolveGaotianBoardRecipe({
        skillName: skName,
        skillDesc: skDesc,
        skillTags: tags,
        actorTraits: traits,
        op: skill.op || '',
        subKind: skill.subKind || '',
        cutin: skill.cutin || '',
      });
      const isUlt = Boolean(skill.isUlt || skill.ult || skill.tier === 'S' || skill.grade === 'S');
      const cost = Number(skill.cost != null ? skill.cost : skill.energyCost) || 0;
      const spellRe = /符卡|奥义|终幕|秘仪|梦想封印|极限火花|反魂蝶|弹幕地狱|境界|隙间|神乐|大招/;
      if (recipeId && (isUlt || cost >= 3 || spellRe.test(`${skName} ${tags.join(' ')}`))) return true;
      if (isUlt && skName) return true;
      return false;
    }

    function showGaotianSpellcardBanner(opts) {
      const o = opts || {};
      const title = String(o.title || o.skillName || '').trim().slice(0, 32);
      if (!title) return false;
      // 同步触发 07i 东方符卡宣言音效（存在性保护，无 AudioContext / 静音安全忽略）
      try {
        const boardFx = getBoardFxApi();
        if (boardFx && typeof boardFx.playSfx === 'function') {
          boardFx.playSfx('danmaku_spell_declare', { volume: o.isBossPhase ? 1.0 : 0.92 });
        }
      } catch (e) {}

      if (isGlobalFxOff() || !doc || typeof doc.createElement !== 'function') return false;
      const ov = o.overlay || getActiveBattleOverlay();
      if (!ov || typeof ov.appendChild !== 'function') return false;

      ensureGaotianSpellcardBannerStyle();
      cleanGaotianSpellcardBanner();

      const prefix = String(o.prefix || (o.isBossPhase ? '✦ 符卡展开' : '✦ 符卡宣言')).trim();
      const subText = String(o.subText || o.actorName || '').trim().slice(0, 18);

      try {
        const el = doc.createElement('div');
        el.id = GT_SPELLCARD_BANNER_ID;
        el.setAttribute('data-gt-ephemeral', '1');
        el.setAttribute('data-gt-spellcard-banner', '1');
        el.setAttribute('role', 'status');
        el.setAttribute('aria-live', 'polite');

        const mark = doc.createElement('span');
        mark.className = 'nj-gt-sc-mark';
        mark.textContent = `${prefix} ·`;
        el.appendChild(mark);

        const titleEl = doc.createElement('span');
        titleEl.className = 'nj-gt-sc-title';
        titleEl.textContent = title;
        el.appendChild(titleEl);

        if (subText) {
          const subEl = doc.createElement('span');
          subEl.className = 'nj-gt-sc-sub';
          subEl.textContent = subText;
          el.appendChild(subEl);
        }

        ov.appendChild(el);
        _gtSpellBannerTimer = setTimeout(() => {
          cleanGaotianSpellcardBanner();
        }, GT_SPELLCARD_BANNER_MS + 40);
        _gtVfxTimers.add(_gtSpellBannerTimer);
        return true;
      } catch (e) {
        cleanGaotianSpellcardBanner();
        return false;
      }
    }

    function cleanGaotianBattleVfxNodes() {
      cleanGaotianSpellcardBanner();
      _gtVfxTimers.forEach(t => { try { clearTimeout(t); } catch (e) {} });
      _gtVfxTimers.clear();
      try {
        const layer = doc && doc.getElementById(GT_BATTLE_VFX_LAYER_ID);
        if (layer && layer.parentNode) layer.parentNode.removeChild(layer);
      } catch (e) {}
    }

    function playGaotianBattleFx(fxId, fxOpts) {
      const spec = GT_VFX_SPECS[String(fxId || '')];
      if (!spec) return false;
      // 完整保留高天神原区战斗音效
      playGaotianBattleSfx(spec);

      // 视觉无全屏遮罩：若当前处于战盘且未关闭特效，路由至 ChordBoardFx 纯格子级配方
      if (isGlobalFxOff()) return true;
      const boardFx = getBoardFxApi();
      const ov = (fxOpts && fxOpts.overlay) || getActiveBattleOverlay();
      const recipeId = (fxOpts && fxOpts.recipeId) || GT_VFX_TO_BOARD_RECIPE[spec.id] || 'spellcard_danmaku_ring';
      if (boardFx && typeof boardFx.playRecipe === 'function' && ov) {
        try {
          boardFx.playRecipe(ov, recipeId, Object.assign({
            skillName: spec.name,
            phase: '灵',
          }, fxOpts || {}));
        } catch (e) {}
      }
      return true;
    }

    /* ----- 3. O(1) 大区门控与禁武层探测（确保 0 污染其他大区与 512 场擂台基准） ----- */
    function readSafeStat(sdArg) {
      if (sdArg && typeof sdArg === 'object') return sdArg;
      try {
        if (host && host.mvu && typeof host.mvu.read === 'function') {
          const r = host.mvu.read();
          if (r && typeof r === 'object') return r;
        }
      } catch (e) {}
      return null;
    }

    function isGaotianBattle(battle, sdArg) {
      if (!battle || typeof battle !== 'object') return false;
      if (battle._gtDistrictBound === true) return true;
      if (battle._gtDistrictBound === false) return false;
      const distProbe = String(battle.district || battle.region || battle['大区'] || '').trim();
      if (distProbe) {
        return distProbe.indexOf('高天神原') >= 0;
      }
      const sceneProbe = [battle.scene, battle.title, battle.location, battle.env, battle.subtitle].filter(Boolean).join(' ');
      if (/高天神原|博丽|鸣神|守矢|镜湖|彼岸|鸟居|逢魔|阴阳寮|三途/.test(sceneProbe)) {
        return true;
      }
      const sd = readSafeStat(sdArg);
      if (sd && typeof isInGaotianDistrict === 'function' && isInGaotianDistrict(sd)) {
        return true;
      }
      return false;
    }

    function isGaotianForbiddenZone(battle, sdArg) {
      const probe = [
        battle && battle.scene,
        battle && battle.title,
        battle && battle.location,
        battle && battle.tier,
        sdArg && sdArg['世界'] && sdArg['世界']['具体地点'],
        sdArg && sdArg['世界'] && sdArg['世界']['地点'],
      ].filter(Boolean).join(' ');
      return /T0|T1|博丽本殿|守矢分社|鸣神大社|绯樱鸟居|半山参道|本殿|神域禁武|观星坪/.test(probe);
    }

    function pushLog(battle, text, type) {
      if (battle && Array.isArray(battle.logs)) {
        battle.logs.push({ text: String(text || ''), type: type || 'env' });
      }
    }

    /* ----- 4. 签运单槽核销（双检 expireDay === 世界.纪年日期 && !consumed，仅置 consumed:true 不删对象） ----- */
    function readWorldEraDate(sd) {
      const w = (sd && sd['世界']) || {};
      const era = String(w['纪年日期'] || '').trim();
      if (era) return era;
      return typeof getGameDayKey === 'function' ? getGameDayKey(sd) : '';
    }

    function consumeActiveFortuneBuff(battle, sdArg) {
      if (!battle || battle._gtBuffChecked) return null;
      battle._gtBuffChecked = true;
      const sd = readSafeStat(sdArg);
      if (!sd) return null;
      const gt = sd['区域机制'] && sd['区域机制']['高天神原区'];
      const shrineArc = gt && gt['神域'] && gt['神域']['档案'];
      const buff = shrineArc && shrineArc.activeBuff;
      if (!buff || typeof buff !== 'object') return null;

      const todayEra = readWorldEraDate(sd);
      const expireDay = String(buff.expireDay || '').trim();
      if (!expireDay || !todayEra || expireDay !== todayEra || buff.consumed === true) {
        return null;
      }

      // 仅置 consumed:true，严禁删除 activeBuff 对象
      buff.consumed = true;
      battle._gtConsumedBuff = Object.assign({}, buff);

      const label = String(buff.label || buff.name || buff.tier || '神域签运');
      const isOmenBad = /凶/.test(label);
      const allies = Array.isArray(battle.allies) ? battle.allies : [];
      if (!isOmenBad) {
        const atkBonus = Number(buff.dmgPct) || (/大吉/.test(label) ? 0.12 : 0.06);
        const shieldPct = /大吉/.test(label) ? 0.12 : 0.06;
        battle._gtFortuneDmgMult = 1 + atkBonus;
        allies.forEach(u => {
          if (!u || u.hp <= 0) return;
          u.shield = (u.shield || 0) + Math.max(6, Math.round((u.maxHp || 100) * shieldPct));
          if (/大吉/.test(label)) {
            u.energy = Math.min(u.maxEnergy || 6, (u.energy || 0) + 1);
          }
        });
        pushLog(battle, `🎋 【神域签运核销 · ${label}】当日有效签运生效！我方全队获庇护护盾与 +${Math.round(atkBonus * 100)}% 伤害加成（已标记 consumed:true）。`, 'env');
      } else {
        battle._gtFortuneDmgMult = 0.96;
        pushLog(battle, `🎋 【神域签运核销 · ${label}】凶签余厄触发！本战初期灵压微颤，请借神乐铃清祓化解（已标记 consumed:true）。`, 'env');
      }

      // 若具备安全写入通道且非直接传入战斗状态对象，则同步落账 consumed:true
      if (typeof writeGaotianStat === 'function' && !sdArg) {
        try {
          writeGaotianStat({ label, expireDay }, (mutSd, mutGt) => {
            const arc = mutGt && mutGt['神域'] && mutGt['神域']['档案'];
            if (!arc || !arc.activeBuff || typeof arc.activeBuff !== 'object') return false;
            if (String(arc.activeBuff.expireDay || '').trim() !== expireDay || arc.activeBuff.consumed === true) return false;
            arc.activeBuff.consumed = true;
            return true;
          }, {
            source: 'gaotian_battle_buff',
            dedupeKey: `gt_buff_${battle.id || battle._uid || 'b'}_${expireDay}`,
            txMeta: { source: 'gaotian_battle_buff', summary: `开战核销签运 ${label}`, delta: {} },
          });
        } catch (e) {}
      }
      return battle._gtConsumedBuff;
    }

    /* ----- 5. 5 种高天活地块 2.0 核心规则与 3D 地块解析器 ----- */
    function resolveGaotianCellTile(cellOrCtx, battleArg) {
      const isCtxObj = !!(cellOrCtx && typeof cellOrCtx === 'object' && ('cell' in cellOrCtx || 'battle' in cellOrCtx));
      const c = isCtxObj ? (cellOrCtx.cell || {}) : (cellOrCtx || {});
      const b = battleArg || (isCtxObj ? cellOrCtx.battle : null);
      if (b && !isGaotianBattle(b)) return null;
      const ter = String(c.terrain || c.terrainId || '').trim();
      const props = Array.isArray(c.props) ? c.props : [];
      if (ter === '鬼火参道' || (Array.isArray(c.conduct) && c.conduct.indexOf('魂灼') >= 0)) return 'gt_lantern_path';
      if (ter === '鸟居隙间门' || /鸟居|参道|隙间门/.test(ter) || c.portal || props.some(p => p && p.id === 'gt_torii_gate')) return 'gt_torii';
      if (ter === '镜湖水榭' || /镜湖|水榭/.test(ter) || c.elevation === '高台') return 'gt_mirror_lake';
      if (ter === '彼岸冥途') return 'gt_higanbana';
      if (ter === '枯山水砂庭') return 'gt_karesansui';
      if (!ter) {
        const idx = Number.isInteger(c.index) ? c.index : (isCtxObj && Number.isInteger(cellOrCtx.idx) ? cellOrCtx.idx : -1);
        const trackLen = (b && Array.isArray(b.cells) && b.cells.length) || (isCtxObj && Number(cellOrCtx.trackLen)) || 9;
        if (idx === 0 || idx === trackLen - 1) return 'gt_torii';
        return 'gt_mirror_lake';
      }
      return null;
    }

    function seedGaotianLiveTiles(battle) {
      let cells = [];
      if (Array.isArray(battle.cells)) {
        cells = battle.cells;
      } else if (battle.cells && typeof battle.cells === 'object') {
        cells = Object.entries(battle.cells)
          .map(([k, c]) => {
            if (!c || typeof c !== 'object') return null;
            const m = /^\s*(-?\d+)\s*,\s*(-?\d+)\s*$/.exec(k);
            const x = Number.isFinite(Number(c.x)) ? Number(c.x) : (m ? Number(m[1]) : 0);
            const y = Number.isFinite(Number(c.y)) ? Number(c.y) : (m ? Number(m[2]) : 0);
            return { x, y, cell: c };
          })
          .filter((item) => item && !item.cell.blocked)
          .sort((a, b) => (a.x - b.x) || (a.y - b.y))
          .map((item) => item.cell);
      }
      if (cells.length < 3) return;
      const last = cells.length - 1;
      const mid = Math.floor(cells.length / 2);

      // ① 鸟居隙间门（双向 portal + 庇护 + 可破坏阵眼）
      if (cells[0] && !cells[0].terrain && !cells[0].portal) {
        cells[0].terrain = '鸟居隙间门';
        cells[0].terrainDur = 99;
        cells[0].portal = { pair: '隙间', dir: 'bi' };
        cells[0].interactable = true;
        cells[0].props = Array.isArray(cells[0].props) ? cells[0].props : [];
        if (!cells[0].props.some(p => p && p.id === 'gt_torii_gate')) {
          cells[0].props.push({ id: 'gt_torii_gate', name: '朱红鸟居阵眼', hp: 50, maxHp: 50, hint: 'ward', desc: '庇护减伤并连通隙间；破坏将遭神域反噬' });
        }
      }
      if (cells[last] && !cells[last].portal) {
        cells[last].portal = { pair: '隙间', dir: 'bi' };
      }

      // ② 镜湖倒影水榭（elevation 高台 +1 射程 + 35% 术式折射）
      const lakeIdx = Math.min(last - 1, Math.max(1, mid - 1));
      if (cells[lakeIdx] && !cells[lakeIdx].terrain) {
        cells[lakeIdx].terrain = '镜湖水榭';
        cells[lakeIdx].terrainDur = 99;
        cells[lakeIdx].elevation = '高台';
      }

      // ③ 百鬼鬼火传导链（conduct 魂灼 + 3 回合引魂灯 countdown 引爆）
      if (cells[mid] && (!cells[mid].terrain || cells[mid]._autoSceneProp)) {
        if (cells[mid]._autoSceneProp) {
          delete cells[mid]._autoSceneProp;
          cells[mid].interactable = false;
          cells[mid].propName = '';
          cells[mid].propDesc = '';
        }
        cells[mid].terrain = '鬼火参道';
        cells[mid].terrainDur = 99;
        cells[mid].conduct = Array.isArray(cells[mid].conduct) ? cells[mid].conduct : [];
        if (cells[mid].conduct.indexOf('魂灼') < 0) cells[mid].conduct.push('魂灼');
        if (!cells[mid].countdown) {
          cells[mid].countdown = { turns: 3, label: '引魂灯爆', kind: 'gt_ghost_lamp', ops: '' };
        }
      }

      // ④ 彼岸花冥途领域（扣 8% 生命代付谐能换穿透 +15%）
      const higanIdx = Math.min(last - 1, Math.max(1, mid + 1));
      if (cells[higanIdx] && !cells[higanIdx].terrain) {
        cells[higanIdx].terrain = '彼岸冥途';
        cells[higanIdx].terrainDur = 99;
      }

      // ⑤ 枯山水砂庭（2.5D 战盘优先在侧翼地块补禅庭，1D 兼容降级）
      const boardTiles = battle.board25d && Array.isArray(battle.board25d.tiles) ? battle.board25d.tiles : null;
      if (boardTiles && boardTiles.length >= 9) {
        const flankTile = boardTiles.find(t => t && !t.terrain && !t.blocked && Number(t.x) <= 2);
        if (flankTile) {
          flankTile.terrain = '枯山水砂庭';
          flankTile.terrainDur = 99;
        }
      } else if (cells.length >= 7 && cells[1] && !cells[1].terrain) {
        cells[1].terrain = '枯山水砂庭';
        cells[1].terrainDur = 99;
      }
    }

    function triggerGhostLampDetonation(battle, cellIdx, cellPos) {
      const all = [].concat(battle.allies || [], battle.enemies || []);
      let hits = 0;
      const has2dOrigin = Boolean(cellPos && Number.isFinite(Number(cellPos.x)) && Number.isFinite(Number(cellPos.y)));
      all.forEach(u => {
        if (!u || u.hp <= 0) return;
        const inRange = (has2dOrigin && u.pos && Number.isFinite(Number(u.pos.x)) && Number.isFinite(Number(u.pos.y)))
          ? Math.max(Math.abs(Number(u.pos.x) - Number(cellPos.x)), Math.abs(Number(u.pos.y) - Number(cellPos.y))) <= 1
          : Math.abs((u.cell || 0) - cellIdx) <= 1;
        if (inRange) {
          const dmg = Math.max(4, Math.round((u.maxHp || 100) * 0.08));
          u.hp = Math.max(1, u.hp - Math.min(Math.max(0, u.hp - 1), dmg));
          if (!u.status) u.status = {};
          u.status['魂灼'] = Math.max(u.status['魂灼'] || 0, 2);
          hits += 1;
        }
      });
      if (hits > 0) {
        playGaotianBattleFx('gt_kitsunebi', { toCell: cellIdx, toPos: cellPos || null, recipeId: 'backdoor_pure_danmaku' });
        const posDesc = has2dOrigin ? `(${cellPos.x},${cellPos.y})` : `格${cellIdx}`;
        pushLog(battle, `🏮 【引魂灯倒计时引爆】${posDesc}鬼火轰然绽裂！波及 ${hits} 名邻格单位（非致命魂灼 8% 并挂上「魂灼」）。`, 'env');
      }
    }

    function higanbanaBloodCostPayer(battle, unit, amount, energyNeed) {
      if (!battle || !unit || unit.hp <= 1) {
        return { ok: false, reason: '生命垂危，无法缔结彼岸血契' };
      }
      const hpCost = Math.max(1, Math.round((unit.maxHp || 100) * 0.08));
      if (unit.hp <= hpCost) {
        return { ok: false, reason: `生命不足 8%（需 ${hpCost + 1}）` };
      }
      unit.hp = Math.max(1, unit.hp - hpCost);
      unit._gtHiganPenTurn = battle.turn || 0;
      playGaotianBattleFx('gt_kitsunebi', { toCell: unit.cell, recipeId: 'backdoor_pure_danmaku' });
      pushLog(battle, `🌺 【彼岸冥途血契】${unit.name}以 8% 生命（-${hpCost} HP）代付 ${energyNeed || 1} 点谐能，本回合获得 +15% 穿透！`, 'status');
      return { ok: true, paid: `生命-${hpCost}(穿透+15%)` };
    }

    function settleSanctuaryFine(battle, sdArg) {
      if (!battle || !battle._gtForbiddenZone || battle._gtFineSettled) return 0;
      const dmgScore = Math.max(0, Math.trunc(Number(battle._gtSanctuaryDamage) || 0));
      if (dmgScore <= 0) return 0;
      battle._gtFineSettled = true;
      const fine = Math.min(5000, dmgScore * 20);
      pushLog(battle, `📜 【T0/T1 神域禁武罚单】本战殿前损毁度 ${dmgScore}，鸣神大社/博丽结界开具神域修缮罚单 +${fine} 弦币！`, 'env');

      const targetSd = sdArg && typeof sdArg === 'object' ? sdArg : null;
      if (targetSd && typeof ensureGaotianState === 'function') {
        try {
          const gt = ensureGaotianState(targetSd);
          gt['神域罚单'] = Math.min(50000, (Number(gt['神域罚单']) || 0) + fine);
        } catch (e) {}
      } else if (typeof writeGaotianStat === 'function') {
        try {
          writeGaotianStat({ fine, dmgScore }, (mutSd, mutGt) => {
            mutGt['神域罚单'] = Math.min(50000, (Number(mutGt['神域罚单']) || 0) + fine);
            return true;
          }, {
            source: 'gaotian_sanctuary_fine',
            dedupeKey: `gt_fine_${battle.id || battle._uid || 'b'}_${dmgScore}`,
            txMeta: { source: 'gaotian_sanctuary_fine', summary: `T0/T1禁武罚单 +${fine}`, delta: { fine } },
          });
        } catch (e) {}
      }
      return fine;
    }

    function pickGaotianVfxForSkill(skill, cell) {
      const probe = String([skill && skill.name, skill && skill.desc, cell && cell.terrain].filter(Boolean).join(' '));
      const ids = Object.keys(GT_VFX_SPECS);
      for (let i = 0; i < ids.length; i++) {
        const spec = GT_VFX_SPECS[ids[i]];
        if (spec.keywords.test(probe)) return spec.id;
      }
      const ph = String((skill && skill.phase) || '');
      if (ph === '灵') return 'gt_ofuda_barrier';
      if (ph === '炽' || ph === '蚀') return 'gt_kitsunebi';
      if (ph === '岚' || ph === '潮') return 'gt_kagura_bell';
      if (ph === '霆' || ph === '岩') return 'gt_iaido_slash';
      return '';
    }

    /* ----- 6. 构建声明式 PackDef 并接入 Runner.usePack("gaotian", ...) ----- */
    function syncGaotianTileVisualsByFx(runnerOverride) {
      const runner = resolveBattleRunner(runnerOverride) || _gtBoundRunner;
      if (!runner || typeof runner.registerCellVisual !== 'function') return false;
      const visuals = buildResolvedTileVisuals(isGlobalFxOff());
      visuals.forEach(v => {
        try { runner.registerCellVisual(v, GT_BATTLE_PACK_ID); } catch (e) {}
      });
      return true;
    }

    function buildGaotianPackDef() {
      return {
        id: GT_BATTLE_PACK_ID,
        name: '高天神原区 · 活地块 2.0 与神域战盘插件',
        version: '2.1.0',
        districtRules: {
          gaotian_shrine_law: {
            id: 'gaotian_shrine_law',
            zoneId: 'gaotian_shrine_court',
            label: '高天神域法则',
            tags: ['gaotian', 'shrine_court'],
            auraSanBonus: 3,
            mirrorReflectBps: 3500,
          },
        },
        districtBone: {
          id: 'gaotian_shrine_court',
          biomeId: 'gaotian_shrine_court',
          zoneId: 'gaotian_shrine_court',
          name: '高天神原·神域庭院',
          gridHint: '7x5',
        },
        reportAnchor: {
          zoneId: 'gaotian_shrine_court',
          title: '高天神原·符卡试合纪要',
          tag: '神域战录',
        },
        cellTileResolver: resolveGaotianCellTile,
        cellVisuals: buildResolvedTileVisuals(isGlobalFxOff()),
        cellTileResolvers: {
          '高天神原区': { priority: 65, fn: resolveGaotianCellTile },
        },
        terrainTiles: {
          '鸟居隙间门': { id: 'gt_torii', file: 'static/gt_torii.webp', mode: 'static', frames: 1 },
          '鸟居': { id: 'gt_torii', file: 'static/gt_torii.webp', mode: 'static', frames: 1 },
          '参道': { id: 'gt_torii', file: 'static/gt_torii.webp', mode: 'static', frames: 1 },
          '隙间门': { id: 'gt_torii', file: 'static/gt_torii.webp', mode: 'static', frames: 1 },
          '镜湖水榭': { id: 'gt_mirror_lake', file: 'sprites/gt_mirror_lake.webp', mode: 'sprite', frames: 4 },
          '镜湖': { id: 'gt_mirror_lake', file: 'sprites/gt_mirror_lake.webp', mode: 'sprite', frames: 4 },
          '水榭': { id: 'gt_mirror_lake', file: 'sprites/gt_mirror_lake.webp', mode: 'sprite', frames: 4 },
        },
        terrains: {
          '鸟居隙间门': { interactable: true, desc: '隙间双向传送门与神域庇护（受击 -15%）；破坏将遭反噬并在 T0/T1 累计禁武罚单' },
          '镜湖水榭': { interactable: false, desc: '高台 +1 射程；承受术式/灵岚攻击时 35% 折射给 2 格内敌方（depth>=2 熔断）' },
          '鬼火参道': { interactable: false, desc: '魂灼导电链邻格传导，且每 3 回合引爆引魂灯造成范围魂灼' },
          '彼岸冥途': { interactable: true, desc: '允许消耗 8% 生命代付谐能，换取本回合 +15% 穿透' },
          '枯山水砂庭': { interactable: false, desc: '禅定砂庭，回合初稳住 +3 理智' },
        },
        costPayers: {
          '彼岸冥途': higanbanaBloodCostPayer,
        },
        vfx: {
          events: Object.keys(GT_VFX_SPECS).map(k => ({
            id: GT_VFX_SPECS[k].id,
            name: GT_VFX_SPECS[k].name,
            durationMs: GT_VFX_SPECS[k].durationMs,
            play: () => playGaotianBattleFx(k),
          })),
        },
        hooks: {
          onBattleInit: {
            priority: 45,
            fn(ctx, sdArg) {
              const b = ctx && (ctx.battle || ctx);
              if (!b) return;
              const sd = sdArg || (ctx && (ctx.sd || ctx.statData));
              if (!isGaotianBattle(b, sd)) {
                b._gtDistrictBound = false;
                return;
              }
              b._gtDistrictBound = true;
              b._gtForbiddenZone = isGaotianForbiddenZone(b, sd);
              b._gtSanctuaryDamage = 0;
              b._gtFineSettled = false;
              b._gtFortuneDmgMult = 1;
              syncGaotianTileVisualsByFx();
              seedGaotianLiveTiles(b);
              consumeActiveFortuneBuff(b, sd);
              if (b._gtForbiddenZone) {
                pushLog(b, '⛩️ 【T0/T1 神域禁武律生效】殿前严禁滥用高费范围技或损毁鸟居，违者战后结算神域罚单！', 'env');
              }
            },
          },
          onRoundStart: {
            priority: 50,
            fn(ctx) {
              const b = ctx && (ctx.battle || ctx);
              if (!b || !b._gtDistrictBound) return;
              const cells = Array.isArray(b.cells) ? b.cells : [];
              const all = [].concat(b.allies || [], b.enemies || []);
              all.forEach(u => {
                if (!u || u.hp <= 0) return;
                const c = cells[u.cell];
                if (!c) return;
                if (c.terrain === '鸟居隙间门') {
                  u.poise = Math.min(u.maxPoise || 5, (u.poise || 0) + 1);
                } else if (c.terrain === '枯山水砂庭') {
                  u.san = Math.min(100, (u.san != null ? u.san : 100) + 3);
                }
              });
              // ③ 百鬼鬼火引魂灯 3 回合 countdown 引爆
              cells.forEach((c, idx) => {
                if (!c || !c.countdown || c.countdown.kind !== 'gt_ghost_lamp') return;
                if ((b.turn || 0) > 1 && c.countdown.turns > 0) {
                  c.countdown.turns -= 1;
                }
                if (c.countdown.turns <= 0) {
                  triggerGhostLampDetonation(b, idx);
                  c.countdown.turns = 3;
                }
              });
            },
          },
          onPreCast: {
            priority: 48,
            fn(ctx) {
              const b = ctx && ctx.battle;
              const actor = ctx && ctx.actor;
              if (!b || !b._gtDistrictBound || !actor) return;
              const c = Array.isArray(b.cells) ? b.cells[actor.cell] : null;
              if (!c) return;
              // ② 镜湖水榭高台 +1 射程
              if (c.terrain === '镜湖水榭' || c.elevation === '高台') {
                ctx.rangeBonus = (Number(ctx.rangeBonus) || 0) + 1;
              }
              // ④ 彼岸花冥途领域：能量不足时自动触发 8% 生命血契代付谐能
              const sk = ctx.skill || {};
              // ⑥ 高天东方 S 级符卡宣言轻横幅（顶栏下方非遮挡、1.6s 自动渐隐 + danmaku_spell_declare 音效）
              if (isEasternSpellcardCast(sk, actor)) {
                showGaotianSpellcardBanner({
                  title: sk.name || '秘仪符卡',
                  actorName: actor.name || '',
                  isBossPhase: false,
                });
              }
              const need = Number(sk.cost != null ? sk.cost : sk.energyCost) || 0;
              if (c.terrain === '彼岸冥途' && need > 0 && (actor.energy || 0) < need) {
                const paid = higanbanaBloodCostPayer(b, actor, 0, need);
                if (paid && paid.ok) {
                  actor.energy = Math.min(actor.maxEnergy || 6, (actor.energy || 0) + need);
                  ctx.costPaidBy = '彼岸冥途';
                }
              }
            },
          },
          onCalcDamage: {
            priority: 52,
            fn(ctx) {
              const b = ctx && ctx.battle;
              if (!b || !b._gtDistrictBound) return;
              const actor = ctx.actor;
              const target = ctx.target;
              const cells = Array.isArray(b.cells) ? b.cells : [];
              // 签运倍率
              if (actor && actor.side === 'ally' && b._gtFortuneDmgMult && b._gtFortuneDmgMult !== 1) {
                if (typeof ctx.mult === 'number') ctx.mult *= b._gtFortuneDmgMult;
                else if (typeof ctx.dmg === 'number') ctx.dmg = Math.round(ctx.dmg * b._gtFortuneDmgMult);
              }
              // ④ 彼岸冥途穿透 +15%
              if (actor && actor._gtHiganPenTurn === (b.turn || 0)) {
                ctx.penetration = (Number(ctx.penetration) || 0) + 0.15;
                if (typeof ctx.mult === 'number') ctx.mult *= 1.15;
                else if (typeof ctx.dmg === 'number') ctx.dmg = Math.round(ctx.dmg * 1.15);
              }
              // ① 鸟居隙间门庇护（阵眼完好时受击 -15%）
              const tc = target && cells[target.cell];
              if (tc && tc.terrain === '鸟居隙间门') {
                const intact = Array.isArray(tc.props) && tc.props.some(p => p && p.id === 'gt_torii_gate' && (p.hp || 0) > 0);
                if (intact) {
                  if (typeof ctx.mult === 'number') ctx.mult *= 0.85;
                  else if (typeof ctx.dmg === 'number') ctx.dmg = Math.round(ctx.dmg * 0.85);
                }
              }
            },
          },
          onPostCast: {
            priority: 55,
            fn(ctx) {
              const b = ctx && ctx.battle;
              const actor = ctx && ctx.actor;
              if (!b || !b._gtDistrictBound || !actor) return;
              const sk = ctx.skill || {};
              const cells = Array.isArray(b.cells) ? b.cells : [];
              const c = cells[actor.cell];
              const vfxId = pickGaotianVfxForSkill(sk, c);
              // 视觉已由 ChordBoardFx 战盘路由器按格子级配方统一承载，此处仅保留高天区特色音效（防双播/防全屏糊脸）
              if (vfxId && GT_VFX_SPECS[vfxId]) playGaotianBattleSfx(GT_VFX_SPECS[vfxId]);

              // ③ 百鬼鬼火传导链：在鬼火参道施放灵/炽/魂灼技时向邻格敌方传导 6% 非致命魂灼（depth>=2 熔断）
              if ((ctx.depth || 0) < 2 && c && Array.isArray(c.conduct) && c.conduct.indexOf('魂灼') >= 0) {
                const foes = actor.side === 'ally' ? (b.enemies || []) : (b.allies || []);
                let chained = 0;
                foes.forEach(f => {
                  if (!f || f.hp <= 1) return;
                  if (Math.abs((f.cell || 0) - (actor.cell || 0)) <= 1) {
                    const cDmg = Math.max(3, Math.round((f.maxHp || 100) * 0.06));
                    f.hp = Math.max(1, f.hp - Math.min(f.hp - 1, cDmg));
                    if (!f.status) f.status = {};
                    f.status['魂灼'] = Math.max(f.status['魂灼'] || 0, 1);
                    chained += 1;
                  }
                });
                if (chained > 0) {
                  pushLog(b, `🔥 【百鬼鬼火传导链】格${actor.cell}魂灼沿石灯笼参道跳电传导，波及 ${chained} 名邻格敌方！`, 'env');
                }
              }

              // ⑤ T0/T1 神域禁武律：殿前滥用高费范围技累计损毁度
              const cost = Number(sk.cost != null ? sk.cost : sk.energyCost) || 0;
              const isAoe = Boolean(sk.isAoe || sk.aoe || /全体|范围|广域|全场|爆破|轰击/.test(String((sk.desc || '') + (sk.name || ''))));
              if (b._gtForbiddenZone && actor.side === 'ally' && cost >= 2 && isAoe) {
                const addDmg = sk.isUlt ? 25 : 15;
                b._gtSanctuaryDamage = (b._gtSanctuaryDamage || 0) + addDmg;
                pushLog(b, `⚠️ 【神域禁武警告】${actor.name}在 T0/T1 殿前动用高费范围技「${sk.name || '术式'}」，神域损毁度 +${addDmg}（累计 ${b._gtSanctuaryDamage}）！`, 'env');
              }
            },
          },
          onTakeHit: {
            priority: 52,
            fn(ctx) {
              const b = ctx && ctx.battle;
              const target = ctx && ctx.target;
              if (!b || !b._gtDistrictBound || !target) return;
              const cells = Array.isArray(b.cells) ? b.cells : [];
              const tc = cells[target.cell];
              const dmg = Number(ctx.dmg) || 0;

              // ② 镜湖倒影水榭：35% 术式折射（严格 depth>=2 硬熔断，防止双向折射死循环）
              if (tc && tc.terrain === '镜湖水榭' && dmg > 0 && (ctx.depth || 0) < 2) {
                const ph = String((ctx.skill && ctx.skill.phase) || '');
                const isSpell = /灵|岚|潮|蚀|炽/.test(ph) || /术式|咒|灵弹|法/.test(String((ctx.skill && ctx.skill.name) || ''));
                if (isSpell) {
                  const reflectDmg = Math.max(2, Math.round(dmg * 0.35));
                  ctx.dmg = Math.max(1, dmg - reflectDmg);
                  const foes = target.side === 'ally' ? (b.enemies || []) : (b.allies || []);
                  const victim = (ctx.actor && ctx.actor.hp > 1)
                    ? ctx.actor
                    : foes.find(f => f && f.hp > 1 && Math.abs((f.cell || 0) - (target.cell || 0)) <= 2);
                  if (victim && victim.hp > 1) {
                    victim.hp = Math.max(1, victim.hp - Math.min(victim.hp - 1, reflectDmg));
                    playGaotianBattleFx('gt_ofuda_barrier', { fromCell: target.cell, toCell: victim.cell, recipeId: 'spellcard_danmaku_ring' });
                    pushLog(b, `🌕 【镜湖倒影折射】${target.name}借水榭镜面折射 35% 术式（${reflectDmg} 伤害）反击 ${victim.name}！`, 'env');
                  }
                }
              }

              // ① 鸟居隙间门阵眼损毁检测：破坏则反噬并在 T0/T1 累计禁武罚单
              if (tc && tc.terrain === '鸟居隙间门' && Array.isArray(tc.props) && dmg >= 20) {
                const gate = tc.props.find(p => p && p.id === 'gt_torii_gate' && (p.hp || 0) > 0);
                if (gate) {
                  gate.hp = Math.max(0, gate.hp - Math.round(dmg * 0.6));
                  if (gate.hp <= 0) {
                    tc.portal = null;
                    if (ctx.actor && ctx.actor.hp > 1) {
                      const back = Math.max(4, Math.round((ctx.actor.maxHp || 100) * 0.10));
                      ctx.actor.hp = Math.max(1, ctx.actor.hp - Math.min(ctx.actor.hp - 1, back));
                      ctx.actor.poise = Math.max(0, (ctx.actor.poise || 0) - 1);
                    }
                    if (b._gtForbiddenZone) {
                      b._gtSanctuaryDamage = (b._gtSanctuaryDamage || 0) + 35;
                    }
                    playGaotianBattleFx('gt_ofuda_barrier', { toCell: target.cell, recipeId: 'rift_gap_slash' });
                    pushLog(b, `⛩️ 【鸟居阵眼崩毁】朱红鸟居被破坏！破坏者遭结界反噬（-10% HP / -1 架势）${b._gtForbiddenZone ? '，T0/T1 禁武损毁度 +35' : ''}！`, 'env');
                  }
                }
              }
            },
          },
          onPhaseShift: {
            priority: 55,
            fn(ctx) {
              const b = ctx && (ctx.battle || ctx);
              if (!b || !b._gtDistrictBound) return;
              const unit = ctx && (ctx.unit || ctx.actor);
              const ph = (ctx && ctx.phase && typeof ctx.phase === 'object') ? ctx.phase : {};
              const phaseTitle = String(ph.name || ph.title || ph.label || ph.id || '异变转相').trim();
              showGaotianSpellcardBanner({
                title: phaseTitle,
                prefix: '✦ 符卡展开',
                subText: unit && unit.name ? `${unit.name} · 换相` : 'BOSS 换相',
                isBossPhase: true,
              });
            },
          },
          onBattleEnd: {
            priority: 55,
            fn(ctx, sdArg) {
              const b = ctx && (ctx.battle || ctx);
              cleanGaotianBattleVfxNodes();
              if (!b || !b._gtDistrictBound) return;
              const sd = sdArg || (ctx && (ctx.sd || ctx.statData));
              settleSanctuaryFine(b, sd);
            },
          },
          onBattleClose: {
            priority: 55,
            fn() {
              cleanGaotianBattleVfxNodes();
            },
          },
        },
      };
    }

    function resolveBattleRunner(runnerOverride) {
      if (runnerOverride && typeof runnerOverride.usePack === 'function') return runnerOverride;
      if (P.ChordHost25D && typeof P.ChordHost25D.usePack === 'function') return P.ChordHost25D;
      if (P.ChordHostFacade25D && typeof P.ChordHostFacade25D.usePack === 'function') return P.ChordHostFacade25D;
      if (P.ChordBattleEngine && typeof P.ChordBattleEngine.usePack === 'function') return P.ChordBattleEngine;
      if (P.ChordRunner && typeof P.ChordRunner.usePack === 'function') return P.ChordRunner;
      if (host && host.battle && typeof host.battle.usePack === 'function') return host.battle;
      if (P.ChordHost && P.ChordHost.battle && typeof P.ChordHost.battle.usePack === 'function') return P.ChordHost.battle;
      return null;
    }

    function registerGaotianBattlePack(runnerOverride) {
      const runner = resolveBattleRunner(runnerOverride);
      if (!runner) return { ok: false, reason: 'runner_not_ready' };
      const packDef = buildGaotianPackDef();
      const hostExtras = (host && host.battle) || (P.ChordHost && P.ChordHost.battle) || null;
      const res = runner.usePack(packDef, hostExtras);
      if (res && res.ok) {
        _gtPackActive = true;
        _gtBoundRunner = runner;
        bindGaotianBoardFxResolver();
      }
      return res;
    }

    function unregisterGaotianBattlePack(runnerOverride) {
      cleanGaotianBattleVfxNodes();
      unbindGaotianBoardFxResolver();
      try {
        const st = doc && doc.getElementById(GT_BATTLE_STYLE_ID);
        const scSt = doc && doc.getElementById(GT_SPELLCARD_STYLE_ID);
        if (scSt && scSt.parentNode) scSt.parentNode.removeChild(scSt);
        if (st && st.parentNode) st.parentNode.removeChild(st);
      } catch (e) {}
      const runner = resolveBattleRunner(runnerOverride) || _gtBoundRunner;
      let removed = false;
      if (runner && typeof runner.unusePack === 'function') {
        removed = Boolean(runner.unusePack(GT_BATTLE_PACK_ID));
      }
      _gtPackActive = false;
      _gtBoundRunner = null;
      return removed;
    }

    /* ----- 7. 自动按大区热插拔与离区卸载 ----- */
    function syncGaotianBattlePackByDistrict(sdArg) {
      const sd = readSafeStat(sdArg);
      const inGt = !sd || (typeof isInGaotianDistrict === 'function' ? isInGaotianDistrict(sd) : true);
      if (inGt) {
        if (!_gtPackActive) registerGaotianBattlePack();
      } else if (_gtPackActive) {
        unregisterGaotianBattlePack();
      }
    }

    function bindGaotianBattleLifecycle() {
      if (_gtEventBound) return;
      _gtEventBound = true;
      registerGaotianBattlePack();
      const ev = host && host.events;
      if (ev && typeof ev.on === 'function') {
        ev.on('battle:ready', () => syncGaotianBattlePackByDistrict());
        ev.on('district:changed', payload => {
          const nextDist = String((payload && (payload.district || payload.to || payload['当前大区'])) || '');
          if (nextDist && nextDist.indexOf('高天神原') < 0) {
            unregisterGaotianBattlePack();
          } else {
            registerGaotianBattlePack();
          }
        });
      }
    }
    bindGaotianBattleLifecycle();

    const GaotianBattleAPI = Object.freeze({
      PACK_ID: GT_BATTLE_PACK_ID,
      TILE_VISUALS: GT_TILE_VISUALS,
      VFX_SPECS: GT_VFX_SPECS,
      isActive: () => _gtPackActive,
      isGaotianBattle,
      isGaotianForbiddenZone,
      resolveGaotianCellTile,
      buildResolvedTileVisuals,
      resolveGaotianTileFallbackChain,
      attachGaotianImageFallback,
      syncGaotianTileVisualsByFx,
      consumeActiveFortuneBuff,
      registerGaotianBattlePack,
      unregisterGaotianBattlePack,
      unmount: unregisterGaotianBattlePack,
      isEasternSpellcardCast,
      showSpellcardBanner: showGaotianSpellcardBanner,
      cleanSpellcardBanner: cleanGaotianSpellcardBanner,
      playGaotianBattleSfx,
      playGaotianBattleFx,
      resolveGaotianBoardRecipe,
      cleanGaotianBattleVfxNodes,
    });
    P.ChordGaotianBattle = GaotianBattleAPI;

    /* >>> MODULE: 04b_ritual_desk.js >>> */
    /* =====================================================================
       04b_ritual_desk.js —— 高天神原区 · 三页签和风交互台核心引擎
       挂载：P.ChordGaotianDesk
       暴露：open(tab) / close() / isOpen() / mountFab() / unmountFab() / destroy()
       铁律：零禁用滤镜 / 零内联事件 / 统一走 ChordGaotianState.writeGaotianStat
       ===================================================================== */
    const GT_DESK_EXT_CSS_ID = 'nj-gaotian-desk-ext-css';
    const GT_FAB_STORAGE_KEY = 'nj_gt_fab_pos';
    const GT_PROP_BASES = Object.freeze([
      '/img/gaotian_props/',
      '../素材/高天3D演出模型/',
    ]);

    const GT_SHRINES = Object.freeze({
      hakurei: {
        id: 'hakurei',
        name: '博丽神社 · 缘结赛钱箱',
        short: '博丽神社',
        defaultMiko: '博丽灵梦',
        bonusNote: '偏重清祓与结界安稳',
      },
      narukami: {
        id: 'narukami',
        name: '鸣神大社 · 绯樱御神签',
        short: '鸣神大社',
        defaultMiko: '八重神子',
        bonusNote: '偏重神隐奇遇与愿力回响',
      },
    });

    const GT_OFFERING_TIERS = Object.freeze([
      { amount: 0,   label: '白嫖一文', desc: '诚心叩拜不投币，逢魔捉弄率微升' },
      { amount: 10,  label: '结缘十文', desc: '寻常香客礼数，签池平稳' },
      { amount: 50,  label: '标准赛钱', desc: '双殿常例供奉，计入御守温养' },
      { amount: 200, label: '诚意奉纳', desc: '鸣响神乐铃，吉签权重微增' },
      { amount: 500, label: '豪掷供奉', desc: '大社祝词回响，抬升大吉与神隐特签' },
    ]);

    const GT_FORTUNE_TABLE = Object.freeze([
      { rank: '神隐特签', bad: false, buff: '谐能上限 +1（今日单槽）', verse: '绯樱落水无声处，神域裂隙自开一门。', faith: 45 },
      { rank: '大吉',     bad: false, buff: '交涉与探索检定 +10%',     verse: '晨雾尽散见高天，百事顺遂皆有应。',     faith: 30 },
      { rank: '中吉',     bad: false, buff: '探索线报检定 +6%',        verse: '循阶而上不疾不徐，暗巷自有贵人灯。',   faith: 20 },
      { rank: '小吉',     bad: false, buff: '商贸议价 +4%',            verse: '微风拂袖铃声轻，守拙可保小确幸。',     faith: 12 },
      { rank: '末吉',     bad: false, buff: '理智稳态 +3%',            verse: '云脚未定莫贪功，待夜色退尽再启程。',   faith: 8  },
      { rank: '凶',       bad: true,  buff: '逢魔警戒 -5%（可清祓）',  verse: '檐角阴风吹纸灯，言出轻率恐招咎。',     faith: 4  },
      { rank: '大凶',     bad: true,  buff: '煞气缠身 -10%（速系架）', verse: '逢魔影袭门前霜，非借朱印难以转危。',   faith: 0  },
    ]);

    const GT_OMAMORI_UPGRADES = Object.freeze([
      { rank: '无',         next: '白纸符',     faithNeed: 0,    coinNeed: 30,  perk: '百物语筹码上限 200 · 入夜避忌微弱护身' },
      { rank: '白纸符',     next: '朱砂守',     faithNeed: 200,  coinNeed: 120, perk: '百物语筹码上限 500 · 逢魔暗巷免除首张罚单' },
      { rank: '朱砂守',     next: '金线鸣神守', faithNeed: 1000, coinNeed: 360, perk: '百物语筹码上限 1200 · 邮局真视破绽自动显影' },
      { rank: '金线鸣神守', next: '紫藤隙间印', faithNeed: 4000, coinNeed: 900, perk: '百物语筹码上限 2500 · 双殿求签凶签自动减半' },
      { rank: '紫藤隙间印', next: '',           faithNeed: 0,    coinNeed: 0,   perk: '已至极阶 · 统御高天神原全境清祓加护' },
    ]);

    const GT_HYAKU_MULTS = Object.freeze([1.0, 1.5, 2.4]);

    const GT_DESK_EXT_CSS = `
.nj-gt-overlay {
  z-index: 99996 !important;
  touch-action: none;
}
.nj-gt-overlay .nj-gt-shell {
  width: min(1160px, 100%);
  height: min(690px, 100%);
  max-height: 100%;
  transform-origin: center center;
  will-change: transform;
}
.nj-gt-fab {
  position: fixed;
  z-index: 99990;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 8px 13px;
  border-radius: 999px;
  border: 1.5px solid #DFBA72;
  background: linear-gradient(180deg, #1F1528 0%, #0D0912 100%);
  color: #F7DC9E;
  font-family: "Noto Serif SC", "Songti SC", serif;
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.06em;
  cursor: grab;
  user-select: none;
  touch-action: none;
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.52), inset 0 1px 0 rgba(247, 220, 158, 0.32);
}
.nj-gt-fab:active { cursor: grabbing; }
.nj-gt-fab-seal {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #E0463A;
  color: #FFF9F2;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  font-weight: 900;
  box-shadow: inset 0 0 0 1px rgba(255, 240, 220, 0.45);
}
.nj-gt-hdr-tools {
  display: flex;
  align-items: center;
  gap: 5px;
  flex-shrink: 0;
}
.nj-gt-tool-btn {
  appearance: none;
  border: 1px solid var(--gt-gold-line);
  background: var(--gt-bg);
  color: var(--gt-ink);
  font-size: 12px;
  font-weight: 700;
  padding: 4px 8px;
  border-radius: 2px;
  cursor: pointer;
}
.nj-gt-tool-btn.is-on {
  border-color: var(--gt-main);
  color: var(--gt-main);
}
.nj-gt-stage {
  --gt-px: 0deg;
  --gt-py: 0deg;
}
.nj-gt-prop-rig {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  transform: perspective(820px) rotateX(var(--gt-px)) rotateY(var(--gt-py));
  will-change: transform;
}
.nj-gt-prop-box {
  position: relative;
  width: 176px;
  height: 176px;
  display: grid;
  place-items: center;
  will-change: transform;
}
.nj-gt-prop-img {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
  pointer-events: none;
  user-select: none;
}
.nj-gt-prop-svg {
  display: none;
  width: 126px;
  height: 126px;
  place-items: center;
}
.nj-gt-prop-box.is-fallback .nj-gt-prop-img { display: none; }
.nj-gt-prop-box.is-fallback .nj-gt-prop-svg { display: grid; }
.nj-gt-flame-tip {
  position: absolute;
  top: 32%;
  left: 50%;
  width: 20px;
  height: 32px;
  margin-left: -10px;
  border-radius: 50% 50% 50% 50% / 65% 65% 35% 35%;
  background: radial-gradient(circle at 50% 62%, #E8FFF9 0%, #3CE0CE 55%, transparent 100%);
  pointer-events: none;
  transform-origin: center bottom;
  will-change: transform, opacity;
}
.nj-gt-flame-tip.is-out { opacity: 0; transform: scale(0.1); }
.nj-gt-pedestal {
  position: relative;
  width: 196px;
  height: 20px;
  margin-top: -8px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.nj-gt-ao {
  position: absolute;
  inset: -4px 12px 6px;
  border-radius: 50%;
  background: radial-gradient(ellipse at center, rgba(0,0,0,0.72) 0%, rgba(0,0,0,0.22) 55%, transparent 78%);
  pointer-events: none;
}
.nj-gt-pedestal-wood {
  width: 100%;
  height: 11px;
  border-radius: 3px;
  border: 1px solid var(--gt-acc);
  background: linear-gradient(180deg, #3A251D 0%, #1B100D 65%, #0B0605 100%);
  box-shadow: inset 0 1px 0 rgba(247, 220, 158, 0.32), 0 3px 0 rgba(0, 0, 0, 0.42);
}
.nj-gt-spotlight {
  position: absolute;
  width: 320px;
  height: 320px;
  top: -160px;
  left: -160px;
  border-radius: 50%;
  pointer-events: none;
  z-index: 3;
  background: radial-gradient(circle, rgba(247, 220, 158, 0.24) 0%, rgba(214, 164, 84, 0.10) 38%, transparent 70%);
  opacity: 0;
  transform: translate3d(180px, 160px, 0);
  will-change: transform, opacity;
}
.nj-gt-stage[data-tab="mail"] .nj-gt-spotlight { opacity: 1; }
.nj-gt-cold-veil {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 3;
  background: radial-gradient(circle at 50% 45%, transparent 32%, rgba(9, 18, 36, 0.78) 100%);
  opacity: 0;
  transition: opacity 0.26s ease;
}
.nj-gt-cold-veil.is-active { opacity: 1; }
.nj-gt-mail-rig {
  position: relative;
  width: 244px;
  height: 136px;
  perspective: 680px;
  z-index: 5;
}
.nj-gt-env-body {
  position: absolute;
  inset: 18px 0 0 0;
  background: linear-gradient(155deg, #211929 0%, #100C15 100%);
  border: 1.5px solid var(--gt-acc);
  box-shadow: inset 0 1px 0 rgba(247, 220, 158, 0.28), 0 5px 0 rgba(0, 0, 0, 0.45);
}
.nj-gt-env-flap {
  position: absolute;
  top: 18px;
  left: 0;
  right: 0;
  height: 58px;
  background: linear-gradient(180deg, #2C2136 0%, #16101D 100%);
  clip-path: polygon(0 0, 100% 0, 50% 100%);
  border-top: 2px solid var(--gt-acc-hi);
  transform-origin: top center;
  z-index: 4;
  will-change: transform;
}
.nj-gt-env-wax {
  position: absolute;
  top: 56px;
  left: 50%;
  width: 38px;
  height: 38px;
  margin-left: -19px;
  border-radius: 50%;
  border: 1.5px solid #F7DC9E;
  background: radial-gradient(circle at 35% 30%, #F26B5B 0%, #B52B27 60%, #6D1412 100%);
  color: #FFF9F2;
  font-weight: 900;
  font-size: 14px;
  display: grid;
  place-items: center;
  cursor: pointer;
  z-index: 6;
  will-change: transform, opacity;
}
.nj-gt-parchment {
  position: absolute;
  left: 10px;
  right: 10px;
  top: 24px;
  height: 96px;
  padding: 6px 8px;
  background: #F6ECD6;
  border: 1.5px solid #9C7438;
  color: #1F1412;
  z-index: 3;
  transform: translate3d(0, 28px, 0);
  opacity: 0;
  overflow: hidden;
  will-change: transform, opacity;
}
.nj-gt-ink-bleed {
  font-size: 12px;
  font-weight: 700;
  line-height: 1.4;
  color: #9E1B18;
  clip-path: inset(0 100% 0 0);
  will-change: clip-path;
}
.nj-gt-input-row {
  display: flex;
  gap: 6px;
  align-items: center;
  flex-wrap: wrap;
}
.nj-gt-input,
.nj-gt-textarea,
.nj-gt-select {
  flex: 1 1 120px;
  min-width: 0;
  padding: 6px 9px;
  border-radius: 2px;
  border: 1px solid var(--gt-gold-line);
  background: var(--gt-bg);
  color: var(--gt-ink);
  font-family: inherit;
  font-size: 12px;
}
.nj-gt-textarea {
  width: 100%;
  min-height: 54px;
  resize: vertical;
}
.nj-gt-pill-row {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}
.nj-gt-pill-btn {
  appearance: none;
  border: 1px solid var(--gt-line);
  background: var(--gt-card);
  color: var(--gt-ink);
  font-size: 12px;
  font-weight: 700;
  padding: 4px 9px;
  border-radius: 2px;
  cursor: pointer;
}
.nj-gt-pill-btn.is-active {
  background: var(--gt-main);
  border-color: var(--gt-acc-hi);
  color: #FFF9F2;
}
.nj-gt-btn-hold {
  position: relative;
  overflow: hidden;
}
.nj-gt-hold-bar {
  position: absolute;
  inset: 0 auto 0 0;
  width: 0%;
  background: rgba(60, 224, 206, 0.36);
  pointer-events: none;
}
.nj-gt-hold-label {
  position: relative;
  z-index: 2;
}
.nj-gt-blackout {
  position: absolute;
  inset: 0;
  background: #040307;
  opacity: 0;
  pointer-events: none;
  z-index: 35;
  will-change: opacity;
}
.nj-gt-blackout-seal {
  position: absolute;
  right: 22px;
  top: 52px;
  border: 2px solid #E0463A;
  color: #E0463A;
  padding: 3px 7px;
  font-size: 13px;
  font-weight: 900;
  letter-spacing: 0.14em;
  opacity: 0;
  pointer-events: none;
  z-index: 42;
}
.nj-gt-edge-flash {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 38;
  opacity: 0;
  will-change: opacity;
}
.nj-gt-fx-pool {
  position: absolute;
  inset: 0;
  pointer-events: none;
  overflow: hidden;
  z-index: 40;
}
.nj-gt-pt {
  position: absolute;
  top: 0;
  left: 0;
  width: 7px;
  height: 7px;
  border-radius: 2px;
  opacity: 0;
  will-change: transform, opacity;
}
.nj-gt-ring {
  position: absolute;
  top: 46%;
  left: 24%;
  width: 44px;
  height: 44px;
  margin: -22px 0 0 -22px;
  border-radius: 50%;
  border: 2px solid var(--gt-acc-hi);
  opacity: 0;
  will-change: transform, opacity;
}
.nj-gt-toast {
  position: absolute;
  left: 50%;
  bottom: 12px;
  transform: translate3d(-50%, 14px, 0);
  background: var(--gt-frame);
  color: #F7DC9E;
  border: 1.5px solid var(--gt-acc);
  padding: 5px 12px;
  font-size: 12px;
  font-weight: 700;
  opacity: 0;
  pointer-events: none;
  z-index: 50;
  max-width: calc(100% - 24px);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  text-shadow: none;
}
.nj-gt-lock-banner {
  display: none;
  padding: 5px 10px;
  background: rgba(181, 43, 39, 0.16);
  border: 1px solid var(--gt-main);
  color: var(--gt-main);
  font-size: 12px;
  font-weight: 700;
  text-shadow: none;
}
.nj-gt-overlay.is-locked .nj-gt-lock-banner { display: block; }
.nj-gt-overlay.is-locked button[data-commit="1"] {
  opacity: 0.48;
  pointer-events: none;
}
@media (max-width: 780px) {
  .nj-gt-prop-box { width: 108px; height: 108px; }
  .nj-gt-pedestal { width: 132px; height: 14px; }
  .nj-gt-mail-rig { width: 204px; height: 102px; }
}
`;

    function deskEsc(s) {
      return String(s == null ? '' : s)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    }

    const ChordGaotianDesk = (() => {
      let _overlay = null;
      let _fab = null;
      let _open = false;
      let _activeTab = 'andon';
      let _theme = 'night';
      let _fxOn = true;
      let _sessionGen = 0;
      let _baseVh = 0;
      let _timers = new Set();
      let _rafs = new Set();
      let _anims = new Set();
      let _cleanups = [];
      let _fabCleanups = [];
      let _holdTimer = null;
      let _holdAnim = null;
      let _actionBusy = false;

      const _ui = {
        hyaku: {
          act: 1,
          lampsLit: 3,
          miasma: 32,
          stakeAmount: 100,
          stakeNote: '外区秘闻线索',
          move: 'tale',
          freeSpeech: '',
          suspended: false,
          settled: false,
          overheated: false,
        },
        shrine: {
          shrineId: 'narukami',
          offering: 50,
          customOffer: '',
          drawn: null,
          purified: false,
          helperMode: 'self',
          easterNote: '',
        },
        mail: {
          source: 'network',
          opened: false,
          flawRevealed: false,
          customTitle: '',
          customBody: '',
          currentLetter: null,
        },
      };

      /* ----- 辅助读写：音频 / 状态 / 角色 / 输入框回流 ----- */
      function getAudio() {
        return (P && P.ChordGaotianAudio) || null;
      }

      function playSfx(id, opts) {
        try {
          const a = getAudio();
          if (a && typeof a.play === 'function') a.play(id, opts);
        } catch (e) {}
      }

      function getStateApi() {
        return (P && P.ChordGaotianState) || null;
      }

      function readLatestSd() {
        try {
          if (host && host.mvu && typeof host.mvu.readLatest === 'function') {
            return host.mvu.readLatest() || {};
          }
        } catch (e) {}
        return {};
      }

      function readView() {
        const sd = readLatestSd();
        const api = getStateApi();
        const gt = api && typeof api.readGaotianView === 'function' ? api.readGaotianView(sd) : {
          '当前愿力': 0, '当前神格': '过路香客', '御守阶位': '无', '神域罚单': 0,
          '逢魔戒严': false, '言灵欠账': false,
          '神域': { '状态': '平稳', '今日运势': '无', '残污': 0, '档案': {} },
          '百物语': { '状态': '无', '青灯盏数': 0, '戏苑热度': 0, '档案': {} },
          '渡魂': { '状态': '无', '待渡执念': 0, '档案': {} },
        };
        return { sd, gt };
      }

      function getChatTokenSafe() {
        try {
          if (host && host.mvu && typeof host.mvu.getChatToken === 'function') {
            return host.mvu.getChatToken() || 'default_chat';
          }
        } catch (e) {}
        return 'default_chat';
      }

      function getActorProfile(roleKey) {
        const defaults = {
          andon:   { name: '青行灯',       title: '逢魔司灯', mood: '饶有兴致', line: '「三盏青灯尚明，长按灯芯吹熄一盏，看看谁先露出马脚。」' },
          hakurei: { name: '博丽灵梦',     title: '博丽巫女', mood: '慵懒审视', line: '「赛钱箱就在那儿，投多少随你——别指望白嫖还能保你大吉。」' },
          narukami:{ name: '八重神子',     title: '鸣神宫司', mood: '含笑玩味', line: '「小家伙，摇出大凶也别急，系架请本宫司代祓可比逃跑有趣。」' },
          mail:    { name: '雪女及川冰丽', title: 'T5 邮局分拣官', mood: '轻声提醒', line: '「暗灯照亮黑漆蜡封即可拆阅，看清真视破绽再落印哦。」' },
        };
        const fb = defaults[roleKey] || defaults.andon;
        try {
          const act = P && P.ChordGaotianActors;
          if (act) {
            const picked =
              (typeof act.getActor === 'function' && act.getActor(roleKey, readLatestSd())) ||
              (typeof act.pickActor === 'function' && act.pickActor(roleKey, readLatestSd())) ||
              (typeof act.getCompanion === 'function' && act.getCompanion(roleKey)) ||
              null;
            if (picked && picked.name) {
              return {
                name: String(picked.name),
                title: String(picked.title || fb.title),
                mood: String(picked.mood || fb.mood),
                line: String(picked.line || fb.line),
                avatar: picked.avatar || '',
              };
            }
          }
        } catch (e) {}
        return Object.assign({ avatar: '' }, fb);
      }

      function resolveAvatarSrc(name, explicit) {
        if (explicit) return explicit;
        try {
          if (host && typeof host.resolveAvatar === 'function') {
            const u = host.resolveAvatar(name);
            if (u) return u;
          }
          if (P.ChordHost && typeof P.ChordHost.resolveAvatar === 'function') {
            const u = P.ChordHost.resolveAvatar(name);
            if (u) return u;
          }
        } catch (e) {}
        return '/img/chord_avatars/' + encodeURIComponent(String(name || '')) + '.png';
      }

      function fillChatInput(cardText, txId) {
        const api = getStateApi();
        const tail = api && typeof api.buildAntiReapplyTail === 'function'
          ? api.buildAntiReapplyTail(txId)
          : `[UI_TX_APPLIED txId=${String(txId || '')}]`;
        const full = `${cardText}\n${tail}`;
        try {
          const ta = doc && (doc.getElementById('send_textarea') || doc.querySelector('textarea[name="msg"]'));
          if (ta) {
            const prev = String(ta.value || '').trim();
            ta.value = prev ? `${prev}\n\n${full}` : full;
            ta.dispatchEvent(new Event('input', { bubbles: true }));
            return true;
          }
          if (typeof P.setChatText === 'function') {
            P.setChatText(full);
            return true;
          }
        } catch (e) {}
        return false;
      }

      function launchBattle(encounterSeed) {
        close();
        const seed25d = (encounterSeed && typeof encounterSeed === 'object')
          ? Object.assign({ zoneId: 'gaotian_shrine_court', biomeId: 'gaotian_shrine_court' }, encounterSeed)
          : { zoneId: 'gaotian_shrine_court', biomeId: 'gaotian_shrine_court' };
        try {
          if (P.ChordHost25D && typeof P.ChordHost25D.openBattle === 'function') {
            P.ChordHost25D.openBattle(seed25d);
            return true;
          }
          if (P.ChordHostFacade25D && typeof P.ChordHostFacade25D.openBattle === 'function') {
            P.ChordHostFacade25D.openBattle(seed25d);
            return true;
          }
          if (typeof P.__njOpenBattle === 'function') {
            P.__njOpenBattle(seed25d);
            return true;
          }
          if (host && host.battle && typeof host.battle.openBattle === 'function') {
            host.battle.openBattle(seed25d);
            return true;
          }
        } catch (e) {}
        return false;
      }

      /* ----- 定时器 / rAF / WAAPI 托管（关窗 0 残留） ----- */
      function setManagedTimeout(fn, ms) {
        const gen = _sessionGen;
        const id = P.setTimeout(() => {
          _timers.delete(id);
          if (gen !== _sessionGen) return;
          fn();
        }, _fxOn ? ms : 0);
        _timers.add(id);
        return id;
      }

      function sleepManaged(ms) {
        const gen = _sessionGen;
        return new Promise((resolve) => {
          setManagedTimeout(() => resolve(gen === _sessionGen), ms);
        });
      }

      function finishAllAnims() {
        for (const a of Array.from(_anims)) {
          try { a.finish(); } catch (e) {}
          _anims.delete(a);
        }
      }

      function runAnim(el, keyframes, opts) {
        if (!el || typeof el.animate !== 'function') return null;
        if (!_fxOn) {
          const last = keyframes[keyframes.length - 1];
          if (last) {
            if (last.transform !== undefined) el.style.transform = last.transform;
            if (last.opacity !== undefined) el.style.opacity = String(last.opacity);
            if (last.clipPath !== undefined) el.style.clipPath = last.clipPath;
          }
          return null;
        }
        const a = el.animate(keyframes, opts);
        _anims.add(a);
        const rm = () => _anims.delete(a);
        a.addEventListener('finish', rm, { once: true });
        a.addEventListener('cancel', rm, { once: true });
        return a;
      }

      function clearSessionResources() {
        _sessionGen++;
        _actionBusy = false;
        if (_holdTimer) {
          P.clearTimeout(_holdTimer);
          _holdTimer = null;
        }
        if (_holdAnim) {
          try { _holdAnim.cancel(); } catch (e) {}
          _holdAnim = null;
        }
        _timers.forEach((id) => { try { P.clearTimeout(id); } catch (e) {} });
        _timers.clear();
        _rafs.forEach((id) => { try { P.cancelAnimationFrame(id); } catch (e) {} });
        _rafs.clear();
        for (const a of Array.from(_anims)) {
          try { a.cancel(); } catch (e) {}
        }
        _anims.clear();
        _cleanups.forEach((fn) => { try { fn(); } catch (e) {} });
        _cleanups = [];
      }

      function onManaged(target, evt, fn, opts) {
        if (!target || typeof target.addEventListener !== 'function') return;
        target.addEventListener(evt, fn, opts);
        _cleanups.push(() => {
          try { target.removeEventListener(evt, fn, opts); } catch (e) {}
        });
      }

      function ensureStyles() {
        if (typeof injectGaotianStyle === 'function') injectGaotianStyle(doc);
        if (!doc || doc.getElementById(GT_DESK_EXT_CSS_ID)) return;
        const st = doc.createElement('style');
        st.id = GT_DESK_EXT_CSS_ID;
        st.textContent = GT_DESK_EXT_CSS;
        (doc.head || doc.documentElement).appendChild(st);
      }

      /* ----- 粒子池、震屏、边角闪光与 Toast ----- */
      function spawnBurst(cx, cy, count, palette, sx, sy, fall) {
        if (!_overlay || !_fxOn) return;
        const pts = _overlay.querySelectorAll('.nj-gt-pt');
        const n = Math.min(count, pts.length);
        for (let i = 0; i < n; i++) {
          const el = pts[i];
          el.style.background = palette[i % palette.length];
          const ang = (Math.PI * 2 * i) / n + (Math.random() - 0.5) * 0.5;
          const dx = fall ? (Math.random() - 0.5) * sx : Math.cos(ang) * sx * (0.45 + Math.random() * 0.6);
          const dy = fall ? sy * (0.55 + Math.random() * 0.6) : Math.sin(ang) * sy * (0.45 + Math.random() * 0.6) - 16;
          runAnim(el, [
            { transform: `translate3d(${cx}px,${cy}px,0) scale(1.1) rotate(0deg)`, opacity: 1 },
            { transform: `translate3d(${cx + dx}px,${cy + dy}px,0) scale(0.2) rotate(${(Math.random() - 0.5) * 240}deg)`, opacity: 0 },
          ], { duration: fall ? 820 : 480, easing: 'cubic-bezier(0.16,1,0.3,1)', fill: 'forwards' });
        }
      }

      function shakeShell(axis, amp, dur) {
        if (!_overlay || !_fxOn) return;
        const sh = _overlay.querySelector('.nj-gt-shell');
        if (!sh) return;
        const kf = axis === 'y'
          ? [
              { transform: 'translate3d(0,0,0)' },
              { transform: `translate3d(0,${amp}px,0)` },
              { transform: `translate3d(0,${-amp * 0.6}px,0)` },
              { transform: 'translate3d(0,0,0)' },
            ]
          : [
              { transform: 'translate3d(0,0,0)' },
              { transform: `translate3d(${amp}px,${-amp * 0.35}px,0)` },
              { transform: `translate3d(${-amp}px,${amp * 0.35}px,0)` },
              { transform: 'translate3d(0,0,0)' },
            ];
        runAnim(sh, kf, { duration: dur, easing: 'cubic-bezier(0.22,1,0.36,1)' });
      }

      function flashEdge(color, dur) {
        if (!_overlay || !_fxOn) return;
        const ef = _overlay.querySelector('.nj-gt-edge-flash');
        if (!ef) return;
        ef.style.boxShadow = `inset 0 0 0 5px ${color}`;
        runAnim(ef, [{ opacity: 0.9 }, { opacity: 0 }], { duration: dur, easing: 'ease-out', fill: 'forwards' });
      }

      function showToast(msg) {
        if (!_overlay) return;
        const t = _overlay.querySelector('.nj-gt-toast');
        if (!t) return;
        t.textContent = String(msg || '');
        runAnim(t, [
          { opacity: 0, transform: 'translate3d(-50%,14px,0)' },
          { opacity: 1, transform: 'translate3d(-50%,0,0)', offset: 0.14 },
          { opacity: 1, transform: 'translate3d(-50%,0,0)', offset: 0.84 },
          { opacity: 0, transform: 'translate3d(-50%,-6px,0)' },
        ], { duration: 2000, easing: 'cubic-bezier(0.22,1,0.36,1)', fill: 'forwards' });
      }

      /* ----- 视觉视口显式尺寸同步 & 软键盘折叠 (.nj-gt-kb-open) ----- */
      function syncViewportGeometry() {
        if (!_overlay) return;
        const vv = P.visualViewport;
        const w = vv ? Math.round(vv.width) : (P.innerWidth || 1024);
        const h = vv ? Math.round(vv.height) : (P.innerHeight || 720);
        const top = vv ? Math.round(vv.offsetTop) : 0;
        const left = vv ? Math.round(vv.offsetLeft) : 0;
        _overlay.style.width = w + 'px';
        _overlay.style.height = h + 'px';
        _overlay.style.top = top + 'px';
        _overlay.style.left = left + 'px';
        if (!_baseVh || h > _baseVh) _baseVh = h;
        const kbOpen = (_baseVh - h) > 160;
        _overlay.classList.toggle('nj-gt-kb-open', kbOpen);
      }

      function syncStreamingLockUI() {
        if (!_overlay) return;
        const api = getStateApi();
        const locked = Boolean(api && typeof api.isStreamingLocked === 'function' && api.isStreamingLocked());
        _overlay.classList.toggle('is-locked', locked);
      }

      /* ----- 亡灵邮局：三源开放合成黑漆执念信 ----- */
      function synthesizeGhostLetter(sourceKey) {
        const { sd } = readView();
        const bonds = sd['羁绊'] && typeof sd['羁绊'] === 'object' ? Object.keys(sd['羁绊']) : [];
        const rumors = Array.isArray(sd['传闻']) ? sd['传闻'] : [];
        const loc = (sd['世界'] && (sd['世界']['具体地点'] || sd['世界']['当前大区'])) || '高天神原区';
        if (sourceKey === 'recent') {
          const lastRumor = rumors.length ? (rumors[rumors.length - 1]['流传版'] || rumors[rumors.length - 1]['原事'] || '') : '';
          return {
            source: 'recent',
            title: `致${loc}夜行客的无署遗笺`,
            body: lastRumor
              ? `「听闻近日「${String(lastRumor).slice(0, 34)}」，旧灯下尚余半截断弦，望君亲往一观。」`
              : '「你方才踏过的鸟居石阶下，埋着一枚无人认领的褪色朱砂铃，请于逢魔时物归原主。」',
            flaw: '真视破绽：信尾落款墨色尚湿，夹带一缕借言灵索命的替身咒丝，核验渡魂前需先破除。',
            target: loc,
          };
        }
        if (sourceKey === 'custom') {
          return {
            source: 'custom',
            title: _ui.mail.customTitle.trim() || '玩家自拟黑漆执念信',
            body: _ui.mail.customBody.trim() || '「请在右侧自由投递栏写下至少 8 字执念托付。」',
            flaw: '真视破绽：自拟执念由生者手书，不含恶灵诅咒，可直接核验或立案亲赴。',
            target: '自拟执念委托',
          };
        }
        const who = bonds.length ? bonds[0] : '檐下守灯人';
        return {
          source: 'network',
          title: `高天旧约 · 寄与「${who}」`,
          body: `「鸟居下那枚未曾归还的旧铃铛，今夜逢魔时请替我转交${who}，莫令其再候于空廊。」`,
          flaw: `真视破绽：蜡封内侧刻有「${who}」的逆笔真名，若草率转交恐触发言灵欠账。`,
          target: who,
        };
      }

      /* ----- 渲染主视图 ----- */
      function renderDesk() {
        if (!_overlay) return;
        const { sd, gt } = readView();
        const api = getStateApi();
        const omamoriRank = gt['御守阶位'] || '无';
        const stakeCap = api ? api.gtGetStakeCap(omamoriRank) : 100;
        const heroCoin = (sd['主角'] && sd['主角']['弦币'] != null) ? Number(sd['主角']['弦币']) : 0;
        const faith = Number(gt['当前愿力'] || 0);
        const dayKey = api ? api.getGameDayKey(sd) : 'D0';
        const isNight = _theme === 'night';
        _overlay.classList.toggle('nj-gt-night', isNight);
        _overlay.setAttribute('data-theme', isNight ? 'night' : 'light');
        _overlay.classList.toggle('nj-gt-fx-off', !_fxOn);

        const roleKey = _activeTab === 'omikuji' ? _ui.shrine.shrineId : _activeTab;
        const actor = getActorProfile(roleKey);
        const audio = getAudio();
        const muted = Boolean(audio && typeof audio.isMuted === 'function' && audio.isMuted());

        const propMap = {
          andon:   { file: 'gt_prop_andon.webp',     anim: 'gt_prop_andon_anim.webp',     alt: '百物语青灯', vert: '逢魔百物语', hanko: '高天<br>神原' },
          omikuji: { file: 'gt_prop_omikuji.webp',   anim: 'gt_prop_omikuji_anim.webp',   alt: '神域求签筒', vert: '双殿求签台', hanko: '神域<br>清祓' },
          mail:    { file: 'gt_prop_ghostmail.webp', anim: 'gt_prop_ghostmail_anim.webp', alt: '黑漆执念信', vert: '亡灵分拣台', hanko: '黑漆<br>密缄' },
        };
        const pm = propMap[_activeTab] || propMap.andon;
        const pmSrcFile = (_fxOn && pm.anim) ? pm.anim : pm.file;

        if (!_ui.mail.currentLetter) _ui.mail.currentLetter = synthesizeGhostLetter(_ui.mail.source);

        const upg = GT_OMAMORI_UPGRADES.find((u) => u.rank === omamoriRank) || GT_OMAMORI_UPGRADES[0];
        const hy = _ui.hyaku;
        const curMult = GT_HYAKU_MULTS[Math.min(2, Math.max(0, hy.act - 1))];
        const sh = _ui.shrine;
        const ml = _ui.mail;

        const stageInner = _activeTab === 'andon'
          ? `
            <div class="nj-gt-prop-rig">
              <div class="nj-gt-prop-box" data-prop-box="1">
                <img class="nj-gt-prop-img" src="${GT_PROP_BASES[0] + pmSrcFile}" data-prop-file="${pmSrcFile}" data-prop-static="${pm.file}" data-prop-try="0" alt="${pm.alt}">
                <div class="nj-gt-prop-svg"><svg viewBox="0 0 120 120" width="110" height="110"><rect x="30" y="18" width="60" height="84" rx="3" fill="#18121F" stroke="#DFBA72" stroke-width="3"/><rect x="38" y="28" width="44" height="62" fill="#0B353B" stroke="#3CE0CE" stroke-width="1.5"/><path d="M60 40 C68 54 68 68 60 76 C52 68 52 54 60 40 Z" fill="#3CE0CE"/></svg></div>
                <div class="nj-gt-flame-tip${hy.lampsLit <= 0 ? ' is-out' : ''}"></div>
              </div>
              <div class="nj-gt-pedestal"><div class="nj-gt-ao"></div><div class="nj-gt-pedestal-wood"></div></div>
            </div>
            <div class="nj-gt-pill-row" style="margin-top:6px;">
              ${[0, 1, 2].map((i) => `<span class="nj-gt-chip">${i < hy.lampsLit ? '●' : '○'} 第${['壹', '贰', '叁'][i]}灯</span>`).join('')}
              <span class="nj-gt-seal">倍率 ${curMult.toFixed(1)}×</span>
            </div>`
          : _activeTab === 'omikuji'
          ? `
            <div class="nj-gt-prop-rig">
              <div class="nj-gt-prop-box" data-prop-box="1">
                <img class="nj-gt-prop-img" src="${GT_PROP_BASES[0] + pmSrcFile}" data-prop-file="${pmSrcFile}" data-prop-static="${pm.file}" data-prop-try="0" alt="${pm.alt}">
                <div class="nj-gt-prop-svg"><svg viewBox="0 0 120 120" width="110" height="110"><polygon points="40,24 80,24 88,96 32,96" fill="#2A1A17" stroke="#DFBA72" stroke-width="3"/><rect x="56" y="10" width="8" height="26" fill="#F7DC9E"/><text x="60" y="68" text-anchor="middle" fill="#E0463A" font-size="18" font-weight="900">签</text></svg></div>
              </div>
              <div class="nj-gt-pedestal"><div class="nj-gt-ao"></div><div class="nj-gt-pedestal-wood"></div></div>
            </div>
            <div class="nj-gt-pill-row" style="margin-top:6px;">
              <span class="nj-gt-seal">${deskEsc(sh.drawn ? (sh.purified ? '转吉 · 清祓済' : sh.drawn.rank) : (gt['神域']['今日运势'] || '未抽签'))}</span>
              <span class="nj-gt-chip">御守：${deskEsc(omamoriRank)}</span>
            </div>`
          : `
            <div class="nj-gt-mail-rig">
              <div class="nj-gt-parchment" style="${ml.opened ? 'opacity:1;transform:translate3d(0,-10px,0);' : ''}">
                <div style="font-size:12px;font-weight:800;color:#665047;margin-bottom:3px;">${deskEsc(ml.currentLetter.title)}</div>
                <div class="nj-gt-ink-bleed" style="${ml.opened ? 'clip-path:inset(0 0 0 0);' : ''}">${deskEsc(ml.currentLetter.body)}</div>
              </div>
              <div class="nj-gt-env-body"></div>
              <div class="nj-gt-env-flap" style="${ml.opened ? 'transform:rotateX(168deg);' : ''}"></div>
              <button type="button" class="nj-gt-env-wax" data-act="mail-open" style="${ml.opened ? 'opacity:0;pointer-events:none;' : ''}">封</button>
            </div>
            <div class="nj-gt-pill-row" style="margin-top:6px;">
              <span class="nj-gt-chip">${ml.opened ? '黑漆已拆' : '暗灯照封'}</span>
              <span class="nj-gt-chip">${ml.flawRevealed ? '真视已破绽' : '未真视'}</span>
            </div>`;

        const rightConsole = _activeTab === 'andon'
          ? `
            <div class="nj-gt-panel">
              <div class="nj-gt-panel-title">第 ${hy.act} 幕 · 青灯夜谈（倍率 ${curMult.toFixed(1)}× · 筹码上限 ${stakeCap}）</div>
              <div class="nj-gt-input-row">
                <input type="number" class="nj-gt-input" data-field="stakeAmount" min="0" max="${stakeCap}" value="${hy.stakeAmount}" placeholder="押注弦币">
                <input type="text" class="nj-gt-input" data-field="stakeNote" maxlength="36" value="${deskEsc(hy.stakeNote)}" placeholder="开放筹码（情报/信物/承诺）">
              </div>
            </div>
            <div class="nj-gt-plaque-list" style="display:flex;flex-direction:column;gap:7px;">
              ${[
                ['tale',  'is-bamboo',  '稳健奇闻 · 叙一则外区见闻', '妖气 +10 · 稳步推灯，低暴走风险'],
                ['probe', 'is-crimson', '言灵反诘 · 直指大妖旧契',   '妖气 +24 · 高险搏取稀世线报'],
                ['bell',  'is-gold',    '神乐清祓 · 摇铃压降墨晕',   '妖气 -18 · 稳住心神与妖气槽'],
                ['free',  'is-crimson', '自由口述 · 自拟言灵破局（A方案 80% 保底）', '至少 8 字，经注入清洗后落账'],
              ].map(([id, cls, t, d]) => `
                <button type="button" class="nj-gt-plaque ${cls}${hy.move === id ? ' is-selected' : ''}" data-act="hyaku-move" data-val="${id}">
                  <strong style="font-size:13px;">${t}</strong>
                  <span style="font-size:12px;color:var(--gt-dim);">${d}</span>
                </button>`).join('')}
            </div>
            ${hy.move === 'free' ? `<textarea class="nj-gt-textarea" data-field="freeSpeech" maxlength="120" placeholder="写下你的言灵破局口述（8~120字，禁止夹带系统标签）...">${deskEsc(hy.freeSpeech)}</textarea>` : ''}
            <div class="nj-gt-actions">
              ${hy.overheated
                ? `<button type="button" class="nj-gt-btn nj-gt-btn-primary" data-act="hyaku-battle" data-commit="1">妖气暴走 · 切入调律战盘</button>`
                : `<button type="button" class="nj-gt-btn nj-gt-btn-primary nj-gt-btn-hold" data-act="hyaku-blow" data-commit="1"><span class="nj-gt-hold-bar"></span><span class="nj-gt-hold-label">长按吹熄第 ${4 - hy.lampsLit} 灯（0.45s）</span></button>`}
              ${hy.act >= 2 && !hy.settled ? `<button type="button" class="nj-gt-btn nj-gt-btn-oma" data-act="hyaku-cashout" data-commit="1">见好就收（${curMult.toFixed(1)}×）</button>` : ''}
              <button type="button" class="nj-gt-btn" data-act="hyaku-renege" data-commit="1">赖账掀桌</button>
            </div>`
          : _activeTab === 'omikuji'
          ? `
            <div class="nj-gt-panel">
              <div class="nj-gt-panel-title">双殿择社 & 赛钱奉纳（支持 66 / 108 彩蛋）</div>
              <div class="nj-gt-pill-row" style="margin-bottom:7px;">
                ${Object.values(GT_SHRINES).map((s) => `<button type="button" class="nj-gt-pill-btn${sh.shrineId === s.id ? ' is-active' : ''}" data-act="shrine-pick" data-val="${s.id}">${s.short}</button>`).join('')}
                <span class="nj-gt-chip">弦币：${heroCoin}</span>
              </div>
              <div class="nj-gt-pill-row" style="margin-bottom:7px;">
                ${GT_OFFERING_TIERS.map((o) => `<button type="button" class="nj-gt-pill-btn${sh.offering === o.amount && !sh.customOffer ? ' is-active' : ''}" data-act="offer-pick" data-val="${o.amount}">${o.label}(${o.amount})</button>`).join('')}
              </div>
              <div class="nj-gt-input-row">
                <input type="number" class="nj-gt-input" data-field="customOffer" min="0" max="5000" value="${deskEsc(sh.customOffer)}" placeholder="自定义赛钱（试试 66 或 108）">
                <span class="nj-gt-chip">${deskEsc(sh.easterNote || GT_SHRINES[sh.shrineId].bonusNote)}</span>
              </div>
            </div>
            ${sh.drawn ? `
            <div class="nj-gt-panel">
              <div class="nj-gt-panel-title">今日首签：${deskEsc(sh.purified ? '转吉 · 清祓稳态' : sh.drawn.rank)}</div>
              <p class="nj-gt-copy">${deskEsc(sh.drawn.verse)} ｜ 单槽签运：${deskEsc(sh.purified ? '清祓转吉 +6%' : sh.drawn.buff)}</p>
              ${sh.drawn.bad && !sh.purified ? `
              <div class="nj-gt-pill-row" style="margin-top:6px;">
                <button type="button" class="nj-gt-pill-btn${sh.helperMode === 'self' ? ' is-active' : ''}" data-act="helper-mode" data-val="self">自行系架结绳</button>
                <button type="button" class="nj-gt-pill-btn${sh.helperMode === 'miko' ? ' is-active' : ''}" data-act="helper-mode" data-val="miko">请${deskEsc(actor.name)}代祓转运</button>
              </div>` : ''}
            </div>` : ''}
            <div class="nj-gt-panel">
              <div class="nj-gt-panel-title">四级御守工坊 · 当前「${deskEsc(omamoriRank)}」</div>
              <p class="nj-gt-copy">${deskEsc(upg.perk)}${upg.next ? ` ｜ 升阶「${upg.next}」需愿力 ${upg.faithNeed} / 弦币 ${upg.coinNeed}` : ''}</p>
            </div>
            <div class="nj-gt-actions">
              <button type="button" class="nj-gt-btn nj-gt-btn-primary" data-act="shrine-draw" data-commit="1">摇签筒求签（防SL锁首签）</button>
              ${sh.drawn && sh.drawn.bad && !sh.purified ? `<button type="button" class="nj-gt-btn nj-gt-btn-oma" data-act="shrine-purify" data-commit="1">系架清祓盖朱印</button>` : ''}
              ${upg.next ? `<button type="button" class="nj-gt-btn" data-act="omamori-upgrade" data-commit="1">升阶「${deskEsc(upg.next)}」</button>` : ''}
            </div>`
          : `
            <div class="nj-gt-panel">
              <div class="nj-gt-panel-title">三源合成黑漆执念信（T5 分拣台）</div>
              <div class="nj-gt-pill-row" style="margin-bottom:6px;">
                ${[['network', '高天关系网'], ['recent', '近期经历'], ['custom', '自由投递']].map(([k, l]) => `<button type="button" class="nj-gt-pill-btn${ml.source === k ? ' is-active' : ''}" data-act="mail-source" data-val="${k}">${l}</button>`).join('')}
                <button type="button" class="nj-gt-pill-btn" data-act="mail-flaw">真视破绽批注</button>
              </div>
              ${ml.source === 'custom' ? `
                <input type="text" class="nj-gt-input" data-field="customTitle" maxlength="30" value="${deskEsc(ml.customTitle)}" placeholder="自拟信题（如：致旧鸟居的失约信）" style="width:100%;margin-bottom:5px;">
                <textarea class="nj-gt-textarea" data-field="customBody" maxlength="120" placeholder="写下执念正文（8~120字，经注入清洗）...">${deskEsc(ml.customBody)}</textarea>
              ` : `<p class="nj-gt-copy">${deskEsc(ml.currentLetter.body)}</p>`}
              ${ml.flawRevealed ? `<p class="nj-gt-copy" style="color:var(--gt-main);margin-top:5px;">${deskEsc(ml.currentLetter.flaw)}</p>` : ''}
            </div>
            <div class="nj-gt-actions">
              ${!ml.opened ? `<button type="button" class="nj-gt-btn nj-gt-btn-primary" data-act="mail-open">拆解黑漆蜡封</button>` : ''}
              <button type="button" class="nj-gt-btn" data-act="mail-dispatch" data-val="seal" data-commit="1">寒气封存</button>
              <button type="button" class="nj-gt-btn nj-gt-btn-oma" data-act="mail-dispatch" data-val="ferry" data-commit="1">核验渡魂</button>
              <button type="button" class="nj-gt-btn nj-gt-btn-primary" data-act="mail-dispatch" data-val="fulfill" data-commit="1">亲赴了愿（写任务+承诺账）</button>
            </div>`;

        _overlay.innerHTML = `
          <div class="nj-gt-shell">
            <div class="nj-gt-roller"></div>
            <header class="nj-gt-header">
              <div class="nj-gt-brand">
                <span class="nj-gt-title">高天神原 · 和风交互台</span>
                <span class="nj-gt-phase-pill">${deskEsc(dayKey)} · ${deskEsc(gt['当前神格'])}</span>
              </div>
              <div class="nj-gt-tabs" role="tablist">
                <button type="button" class="nj-gt-tab${_activeTab === 'andon' ? ' is-active' : ''}" data-tab="andon">壹·百物语</button>
                <button type="button" class="nj-gt-tab${_activeTab === 'omikuji' ? ' is-active' : ''}" data-tab="omikuji">贰·神域求签</button>
                <button type="button" class="nj-gt-tab${_activeTab === 'mail' ? ' is-active' : ''}" data-tab="mail">叁·亡灵邮局</button>
              </div>
              <div class="nj-gt-hdr-tools">
                <button type="button" class="nj-gt-tool-btn" data-act="toggle-theme">${isNight ? '夜' : '昼'}</button>
                <button type="button" class="nj-gt-tool-btn${!muted ? ' is-on' : ''}" data-act="toggle-mute">${muted ? '静音' : '音开'}</button>
                <button type="button" class="nj-gt-tool-btn${_fxOn ? ' is-on' : ''}" data-act="toggle-fx">${_fxOn ? '效开' : '效关'}</button>
                <button type="button" class="nj-gt-close" data-act="close" aria-label="关闭">✕</button>
              </div>
            </header>
            <div class="nj-gt-lock-banner">AI 正在流式生成中，提交按钮已临时锁定以防丢更新……</div>
            <div class="nj-gt-body">
              <section class="nj-gt-stage" data-tab="${_activeTab}">
                <div class="nj-gt-spotlight"></div>
                <div class="nj-gt-cold-veil${sh.drawn && sh.drawn.bad && !sh.purified && _activeTab === 'omikuji' ? ' is-active' : ''}"></div>
                <div class="nj-gt-vtitle">${pm.vert}</div>
                <div class="nj-gt-goshuin">${pm.hanko}</div>
                <div class="nj-gt-meters">
                  <div class="nj-gt-meter">
                    <div class="nj-gt-meter-head"><span>愿力</span><span>${faith}</span></div>
                    <div class="nj-gt-meter-track"><div class="nj-gt-meter-fill is-incense" style="width:${Math.min(100, Math.round(faith / 100))}%"></div></div>
                  </div>
                  <div class="nj-gt-meter">
                    <div class="nj-gt-meter-head"><span>妖气</span><span>${hy.miasma}%</span></div>
                    <div class="nj-gt-meter-track"><div class="nj-gt-meter-fill is-miasma" style="width:${hy.miasma}%"></div></div>
                  </div>
                </div>
                <div class="nj-gt-stage-grid">${stageInner}</div>
                <div class="nj-gt-portrait-breakout">
                  <img class="nj-gt-portrait" src="${deskEsc(resolveAvatarSrc(actor.name, actor.avatar))}" data-avatar-name="${deskEsc(actor.name)}" alt="${deskEsc(actor.name)}">
                  <div class="nj-gt-mood">
                    <div><strong>${deskEsc(actor.name)}</strong> · <span style="color:var(--gt-acc);">${deskEsc(actor.mood)}</span></div>
                    <div>${deskEsc(actor.line)}</div>
                  </div>
                </div>
              </section>
              <section class="nj-gt-console">${rightConsole}</section>
            </div>
            <div class="nj-gt-roller nj-gt-roller-bottom"></div>
            <div class="nj-gt-blackout"></div>
            <div class="nj-gt-blackout-seal">逢魔熄灯</div>
            <div class="nj-gt-edge-flash"></div>
            <div class="nj-gt-fx-pool" aria-hidden="true">
              <div class="nj-gt-ring" data-ring="1"></div>
              <div class="nj-gt-ring" data-ring="2"></div>
              ${'<div class="nj-gt-pt"></div>'.repeat(12)}
            </div>
            <div class="nj-gt-toast"></div>
          </div>`;
        syncStreamingLockUI();
      }

      /* ----- 业务动作 A：百物语青灯夜谈 ----- */
      async function executeBlowLamp() {
        if (_actionBusy) return;
        const api = getStateApi();
        if (!api || api.isStreamingLocked()) {
          showToast('AI 流式生成中，请稍候再操作');
          return;
        }
        const hy = _ui.hyaku;
        if (hy.move === 'free') {
          const check = api.sanitizeKotodamaInput(hy.freeSpeech);
          if (!check.ok) {
            showToast(check.reason);
            return;
          }
          hy.freeSpeech = check.text;
        }
        _actionBusy = true;
        try {
          finishAllAnims();
          const gen = _sessionGen;

          const bo = _overlay && _overlay.querySelector('.nj-gt-blackout');
          const bs = _overlay && _overlay.querySelector('.nj-gt-blackout-seal');
          if (bo) runAnim(bo, [{ opacity: 0 }, { opacity: 0.94 }], { duration: 90, fill: 'forwards' });
          if (bs) runAnim(bs, [{ opacity: 0, transform: 'scale(1.25)' }, { opacity: 1, transform: 'scale(1)' }], { duration: 90, fill: 'forwards' });
          playSfx('lantern_blow');
          if (!(await sleepManaged(120)) || gen !== _sessionGen) return;
          if (!(await sleepManaged(35)) || gen !== _sessionGen) return; // 35ms Hitstop

          if (bo) runAnim(bo, [{ opacity: 0.94 }, { opacity: 0 }], { duration: 240, fill: 'forwards' });
          if (bs) runAnim(bs, [{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: 'forwards' });

          const mDelta = hy.move === 'probe' ? 24 : hy.move === 'bell' ? -18 : hy.move === 'free' ? 12 : 10;
          hy.miasma = Math.max(0, Math.min(100, hy.miasma + mDelta));
          hy.lampsLit = Math.max(0, hy.lampsLit - 1);
          const audio = getAudio();
          if (audio && typeof audio.setMiasma === 'function') audio.setMiasma(hy.miasma);

          shakeShell('x', 5, 220);
          flashEdge('#3CE0CE', 240);
          spawnBurst(180, 220, 12, ['#3CE0CE', '#E8FFF9', '#DFBA72'], 100, 90, false);

          if (hy.miasma >= 100) {
            hy.overheated = true;
            renderDesk();
            showToast('妖气溢出！点击主按钮切入调律战盘');
            return;
          }
          if (hy.lampsLit <= 0 || hy.act >= 3) {
            await settleHyakumonogatari('三灯全熄·大捷', true);
          } else {
            hy.act = Math.min(3, hy.act + 1);
            hy.suspended = true;
            renderDesk();
            showToast(`第 ${4 - hy.lampsLit - 1} 盏青灯已熄 · 可见好就收或续灯冲第 ${hy.act} 幕`);
          }
        } finally {
          _actionBusy = false;
        }
      }

      async function settleHyakumonogatari(outcomeLabel, fromBlow) {
        if (!fromBlow && _actionBusy) return;
        const api = getStateApi();
        if (!api) return;
        const ownLock = !fromBlow;
        if (ownLock) _actionBusy = true;
        try {
          const hy = _ui.hyaku;
          const { sd } = readView();
          const dayKey = api.getGameDayKey(sd);
          const mult = GT_HYAKU_MULTS[Math.min(2, Math.max(0, hy.act - 1))];
          const txId = api.makeTxId('hyaku');
          const actor = getActorProfile('andon');
          let finalFaith = 0;
          let finalCoin = 0;
          let finalStake = Math.max(0, Math.trunc(Number(hy.stakeAmount) || 0));

          const res = await api.writeGaotianStat(
            { hy: Object.assign({}, hy), mult, dayKey },
            (stat, gt) => {
              const arc = gt['百物语']['档案'] || (gt['百物语']['档案'] = {});
              const prevDay = arc.lastDay || '';
              const countToday = prevDay === dayKey ? (Number(arc.dayCount || 0) + 1) : 1;
              const decay = api.getHyakumonogatariDecay(countToday);
              const cap = api.gtGetStakeCap(gt['御守阶位']);
              const safeStake = Math.max(0, Math.min(cap, Math.trunc(Number(hy.stakeAmount) || 0)));
              finalStake = safeStake;
              finalFaith = Math.round(45 * mult * decay);
              finalCoin = Math.round(safeStake * (mult - 1) * decay);
              gt['当前愿力'] = Number(gt['当前愿力'] || 0) + finalFaith;
              gt['百物语']['状态'] = outcomeLabel;
              gt['百物语']['青灯盏数'] = 3 - hy.lampsLit;
              gt['百物语']['戏苑热度'] = Math.min(100, Number(gt['百物语']['戏苑热度'] || 0) + 12);
              gt['百物语']['焦点'] = `${outcomeLabel}(${mult.toFixed(1)}x)`;
              arc.lastDay = dayKey;
              arc.dayCount = countToday;
              delete arc._pendingSession;
              if (stat['主角'] && stat['主角']['弦币'] != null) {
                stat['主角']['弦币'] = Number(stat['主角']['弦币']) + finalCoin;
              }
            },
            {
              source: 'gaotian_hyakumonogatari',
              txMeta: { txId, source: 'gaotian_hyakumonogatari', summary: `${outcomeLabel} 愿力+${finalFaith} 弦币+${finalCoin}` },
            }
          );
          if (!res || res.ok === false) {
            showToast('写入被锁或失败，请稍后重试');
            return;
          }
          hy.settled = true;
          hy.suspended = false;
          const card = `<chord_hyakumonogatari>{"host":"${actor.name}","lamps":${3 - hy.lampsLit},"outcome":"${outcomeLabel}","mult":"${mult.toFixed(1)}×","erosion":${hy.miasma},"stake":"${finalStake}弦币/${hy.stakeNote}","reward":"愿力 +${finalFaith} · 弦币 +${finalCoin}","quote":"三灯夜谈已毕，言灵落契。"}</chord_hyakumonogatari>`;
          fillChatInput(card, txId);
          hy.act = 1;
          hy.lampsLit = 3;
          hy.miasma = 32;
          hy.settled = false;
          hy.overheated = false;
          renderDesk();
          showToast('百物语已落账并生成演出卡回流输入框');
        } finally {
          if (ownLock) _actionBusy = false;
        }
      }

      async function persistPendingHyaku() {
        const api = getStateApi();
        const hy = _ui.hyaku;
        if (!api || !hy.suspended || hy.settled || api.isStreamingLocked()) return;
        await api.writeGaotianStat(null, (stat, gt) => {
          const arc = gt['百物语']['档案'] || (gt['百物语']['档案'] = {});
          arc._pendingSession = { act: hy.act, lampsLit: hy.lampsLit, miasma: hy.miasma, stakeAmount: hy.stakeAmount, stakeNote: hy.stakeNote };
        }, { source: 'gaotian_hyaku_suspend' });
      }

      /* ----- 业务动作 B：双殿求签清祓 & 四级御守工坊 ----- */
      async function executeShrineDraw() {
        if (_actionBusy) return;
        const api = getStateApi();
        if (!api || api.isStreamingLocked()) {
          showToast('AI 流式生成中，请稍候');
          return;
        }
        const sh = _ui.shrine;
        const { sd, gt } = readView();
        const dayKey = api.getGameDayKey(sd);
        const shrine = GT_SHRINES[sh.shrineId];
        const rawNum = Number(sh.customOffer);
        const rawOffer = sh.customOffer !== ''
          ? (Number.isFinite(rawNum) ? Math.max(0, Math.min(999999, Math.trunc(rawNum))) : 0)
          : Math.max(0, Math.trunc(Number(sh.offering) || 0));
        const heroCoin = (sd['主角'] && sd['主角']['弦币'] != null) ? Number(sd['主角']['弦币']) : 0;
        if (rawOffer > heroCoin) {
          showToast(`弦币不足（当前 ${heroCoin}）`);
          return;
        }

        _actionBusy = true;
        try {
          finishAllAnims();
          // 彩蛋检测：66 / 108
          sh.easterNote = rawOffer === 66 ? '彩蛋触发：六六大顺 · 额外愿力 +16' : (rawOffer === 108 ? '彩蛋触发：百八除夜钟 · 凶签自动减免' : '');

          playSfx('tube_shake');
          const propBox = _overlay && _overlay.querySelector('[data-prop-box]');
          if (propBox) {
            runAnim(propBox, [
              { transform: 'translate3d(0,0,0) rotate(0deg)' },
              { transform: 'translate3d(0,-14px,0) rotate(-6deg)', offset: 0.2 },
              { transform: 'translate3d(0,8px,0) rotate(4deg)', offset: 0.42 },
              { transform: 'translate3d(0,-15px,0) rotate(-6deg)', offset: 0.68 },
              { transform: 'translate3d(0,0,0) rotate(0deg)' },
            ], { duration: 340, easing: 'cubic-bezier(0.25,0.8,0.25,1)' });
          }
          if (!(await sleepManaged(330))) return;
          playSfx('stick_drop');

          // 确定性防 SL 锁首签
          const arc = (gt['神域'] && gt['神域']['档案']) || {};
          const lockKey = `${dayKey}|${shrine.id}`;
          let picked = null;
          if (arc.dailyDraw && arc.dailyDraw.key === lockKey) {
            picked = GT_FORTUNE_TABLE.find((x) => x.rank === arc.dailyDraw.rank) || GT_FORTUNE_TABLE[2];
          } else {
            const seed = api.computeDailySeed(getChatTokenSafe(), dayKey, shrine.id, 1);
            let u = seed.unit;
            if (rawOffer >= 500) u = Math.max(0, u - 0.14);
            else if (rawOffer === 0) u = Math.min(0.99, u + 0.10);
            const idx = Math.min(GT_FORTUNE_TABLE.length - 1, Math.floor(u * GT_FORTUNE_TABLE.length));
            picked = GT_FORTUNE_TABLE[idx];
            if ((rawOffer === 108 || gt['御守阶位'] === '紫藤隙间印') && picked.bad) {
              picked = GT_FORTUNE_TABLE[4];
            }
          }

          sh.drawn = picked;
          sh.purified = false;
          const txId = api.makeTxId('omikuji');
          const extraFaith = rawOffer === 66 ? 16 : 0;

          await api.writeGaotianStat(null, (stat, g) => {
            const a = g['神域']['档案'] || (g['神域']['档案'] = {});
            a.dailyDraw = { key: lockKey, rank: picked.rank, buff: picked.buff };
            g['神域']['今日运势'] = `${picked.rank}（${picked.buff}）`;
            g['神域']['焦点'] = `${shrine.short}:${picked.rank}`;
            g['当前愿力'] = Number(g['当前愿力'] || 0) + picked.faith + extraFaith;
            if (stat['主角'] && stat['主角']['弦币'] != null) {
              stat['主角']['弦币'] = Math.max(0, Number(stat['主角']['弦币']) - rawOffer);
            }
          }, {
            source: 'gaotian_omikuji',
            txMeta: { txId, source: 'gaotian_omikuji', summary: `${shrine.short} 抽得 ${picked.rank}` },
          });

          renderDesk();
          if (picked.bad) {
            spawnBurst(180, 90, 10, ['#9EB3CC', '#D0DCEB', '#63428C'], 160, 220, true);
            showToast(`抽中「${picked.rank}」· 可点击「系架清祓盖朱印」转运`);
          } else {
            flashEdge('#F7DC9E', 240);
            const card = `<chord_omikuji>{"shrine":"${shrine.name}","luck":"${picked.rank}","donation":"${rawOffer} 弦币","buff":"${picked.buff}","omamori":"${gt['御守阶位']}","verse":"${picked.verse}"}</chord_omikuji>`;
            fillChatInput(card, txId);
            showToast(`落签「${picked.rank}」· 已写入单槽签运并回流卡片`);
          }
        } finally {
          _actionBusy = false;
        }
      }

      async function executeShrinePurify() {
        if (_actionBusy) return;
        const api = getStateApi();
        const sh = _ui.shrine;
        if (!api || !sh.drawn || api.isStreamingLocked()) return;
        _actionBusy = true;
        try {
          finishAllAnims();
          playSfx('goshuin_stamp', { withChime: true });
          if (!(await sleepManaged(55))) return; // 55ms Hitstop
          shakeShell('y', 6, 220);
          flashEdge('#F7DC9E', 260);
          const r1 = _overlay && _overlay.querySelector('[data-ring="1"]');
          const r2 = _overlay && _overlay.querySelector('[data-ring="2"]');
          if (r1) runAnim(r1, [{ transform: 'scale(0.4)', opacity: 0.9 }, { transform: 'scale(4)', opacity: 0 }], { duration: 400 });
          if (r2) runAnim(r2, [{ transform: 'scale(0.3)', opacity: 0.75 }, { transform: 'scale(5.2)', opacity: 0 }], { duration: 500, delay: 70 });
          spawnBurst(180, 220, 12, ['#F7DC9E', '#E0463A', '#DFBA72'], 120, 100, false);

          const shrine = GT_SHRINES[sh.shrineId];
          const helper = sh.helperMode === 'miko' ? getActorProfile(sh.shrineId).name : '自行系架';
          const txId = api.makeTxId('purify');
          await api.writeGaotianStat(null, (stat, g) => {
            g['神域']['今日运势'] = '转吉（清祓稳态 +6%）';
            g['神域']['残污'] = Math.max(0, Number(g['神域']['残污'] || 0) - 15);
            g['当前愿力'] = Number(g['当前愿力'] || 0) + 18;
          }, {
            source: 'gaotian_purify',
            txMeta: { txId, source: 'gaotian_purify', summary: `${helper} 清祓转吉` },
          });
          sh.purified = true;
          renderDesk();
          const card = `<chord_omikuji>{"shrine":"${shrine.name}","luck":"转吉·清祓済","donation":"系架清祓","helper":"${helper}","buff":"清祓稳态 +6%","verse":"朱印镇煞，风铃散雾。"}</chord_omikuji>`;
          fillChatInput(card, txId);
          showToast('系架清祓完成，凶签已转吉！');
        } finally {
          _actionBusy = false;
        }
      }

      async function executeOmamoriUpgrade() {
        if (_actionBusy) return;
        const api = getStateApi();
        if (!api || api.isStreamingLocked()) return;
        const { sd, gt } = readView();
        const cur = gt['御守阶位'] || '无';
        const upg = GT_OMAMORI_UPGRADES.find((u) => u.rank === cur);
        if (!upg || !upg.next) return;
        const faith = Number(gt['当前愿力'] || 0);
        const coin = (sd['主角'] && sd['主角']['弦币'] != null) ? Number(sd['主角']['弦币']) : 0;
        if (faith < upg.faithNeed || coin < upg.coinNeed) {
          showToast(`升阶「${upg.next}」需愿力 ${upg.faithNeed} 且弦币 ${upg.coinNeed}`);
          return;
        }
        _actionBusy = true;
        try {
          const txId = api.makeTxId('omamori');
          await api.writeGaotianStat(null, (stat, g) => {
            g['御守阶位'] = upg.next;
            if (stat['主角'] && stat['主角']['弦币'] != null) {
              stat['主角']['弦币'] = Math.max(0, Number(stat['主角']['弦币']) - upg.coinNeed);
            }
            if (!stat['背包'] || typeof stat['背包'] !== 'object' || Array.isArray(stat['背包'])) {
              stat['背包'] = {};
            }
            const omamoriName = String(upg.next).trim();
            if (omamoriName) {
              const prevItem = stat['背包'][omamoriName];
              if (prevItem && typeof prevItem === 'object' && !Array.isArray(prevItem)) {
                const prevQty = Math.max(0, Math.round(Number(prevItem['数量']) || 0));
                stat['背包'][omamoriName] = Object.assign({}, prevItem, {
                  '数量': prevQty + 1,
                  '效果': String(upg.perk || prevItem['效果'] || ''),
                });
              } else {
                stat['背包'][omamoriName] = {
                  '类别': '道具',
                  '数量': 1,
                  '品质': '白',
                  '效果': String(upg.perk || ''),
                  '部位': '',
                  '装备者': '',
                  '校准': '',
                };
              }
            }
          }, {
            source: 'gaotian_omamori_upgrade',
            txMeta: { txId, source: 'gaotian_omamori_upgrade', summary: `御守升阶至 ${upg.next}` },
          });
          playSfx('goshuin_stamp', { withChime: true });
          flashEdge('#DFBA72', 260);
          renderDesk();
          showToast(`御守已升阶为「${upg.next}」并存入背包！`);
        } finally {
          _actionBusy = false;
        }
      }

      /* ----- 业务动作 C：T5 亡灵邮局分拣台 ----- */
      async function executeOpenMail() {
        if (_actionBusy) return;
        const ml = _ui.mail;
        if (ml.opened) return;
        _actionBusy = true;
        try {
          finishAllAnims();
          playSfx('wax_crack');
          shakeShell('x', 4, 160);
          spawnBurst(180, 220, 10, ['#E0463A', '#F26B5B', '#F7DC9E'], 90, 76, false);
          if (!(await sleepManaged(45))) return; // 45ms Hitstop
          const wax = _overlay && _overlay.querySelector('.nj-gt-env-wax');
          if (wax) {
            runAnim(wax, [
              { transform: 'scale(1) rotate(0deg)', opacity: 1 },
              { transform: 'translate3d(36px,-30px,0) scale(0.5) rotate(60deg)', opacity: 0 },
            ], { duration: 180, fill: 'forwards' });
          }
          if (!(await sleepManaged(75))) return; // +75ms 延迟翻盖防重叠
          const flap = _overlay && _overlay.querySelector('.nj-gt-env-flap');
          if (flap) runAnim(flap, [{ transform: 'rotateX(0deg)' }, { transform: 'rotateX(168deg)' }], { duration: 220, fill: 'forwards' });
          if (!(await sleepManaged(95))) return;
          playSfx('washi_turn');
          const parch = _overlay && _overlay.querySelector('.nj-gt-parchment');
          const ink = _overlay && _overlay.querySelector('.nj-gt-ink-bleed');
          if (parch) runAnim(parch, [{ transform: 'translate3d(0,28px,0)', opacity: 0 }, { transform: 'translate3d(0,-10px,0)', opacity: 1 }], { duration: 240, fill: 'forwards' });
          if (ink) runAnim(ink, [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 380, fill: 'forwards' });
          ml.opened = true;
          renderDesk();
          showToast('黑漆蜡封已拆，朱砂执念显影');
        } finally {
          _actionBusy = false;
        }
      }

      async function executeMailDispatch(mode) {
        if (_actionBusy) return;
        const api = getStateApi();
        if (!api || api.isStreamingLocked()) {
          showToast('AI 流式生成中，请稍候');
          return;
        }
        const ml = _ui.mail;
        if (!ml.opened) {
          showToast('请先拆解黑漆蜡封再分拣');
          return;
        }
        if (ml.source === 'custom') {
          const chk = api.sanitizeKotodamaInput(ml.customBody);
          if (!chk.ok) {
            showToast(chk.reason);
            return;
          }
          ml.currentLetter = {
            source: 'custom',
            title: ml.customTitle.trim() || '自拟黑漆执念信',
            body: chk.text,
            flaw: '自拟执念已清洗入卷',
            target: '自拟执念委托',
          };
        }
        _actionBusy = true;
        try {
          const letter = ml.currentLetter || synthesizeGhostLetter(ml.source);
        const { sd } = readView();
        const dayKey = api.getGameDayKey(sd);
        const clerk = getActorProfile('mail').name;
        const txId = api.makeTxId('ghostmail');
        const modeMap = {
          seal:    { label: '寒气封存', faith: 15, coin: 45, merit: '+45 弦币 · 寒气封存' },
          ferry:   { label: '核验渡魂', faith: 35, coin: 20, merit: '+35 愿力 · 渡魂功德 +1' },
          fulfill: { label: '亲赴了愿', faith: 25, coin: 0,  merit: '已写入 7 字段任务与承诺账' },
        };
        const cfg = modeMap[mode] || modeMap.ferry;

        await api.writeGaotianStat(null, (stat, g) => {
          g['当前愿力'] = Number(g['当前愿力'] || 0) + cfg.faith;
          g['渡魂']['状态'] = cfg.label;
          g['渡魂']['待渡执念'] = Math.max(0, Number(g['渡魂']['待渡执念'] || 1) - 1);
          g['渡魂']['焦点'] = letter.title.slice(0, 24);
          if (stat['主角'] && stat['主角']['弦币'] != null && cfg.coin) {
            stat['主角']['弦币'] = Number(stat['主角']['弦币']) + cfg.coin;
          }
          if (mode === 'fulfill') {
            if (!stat['任务'] || typeof stat['任务'] !== 'object' || Array.isArray(stat['任务'])) stat['任务'] = {};
            const taskTitle = `【渡魂】${letter.title}`.slice(0, 32);
            stat['任务'][taskTitle] = {
              '状态': '进行中',
              '目标与线索': letter.body.slice(0, 120),
              '报酬或后果': '了结执念后获高天愿力与专属羁绊回响',
              '大区': '高天神原区',
              '接取日': dayKey,
              '类型': '亡灵渡魂',
              '关联目标': String(letter.target || '高天神原区'),
            };
            if (!stat['记录'] || typeof stat['记录'] !== 'object' || Array.isArray(stat['记录'])) stat['记录'] = {};
            if (!Array.isArray(stat['记录']['承诺账'])) stat['记录']['承诺账'] = [];
            const promiseLine = `${dayKey} 亡灵邮局亲赴了愿：${letter.title}`;
            if (stat['记录']['承诺账'].indexOf(promiseLine) < 0) {
              stat['记录']['承诺账'].push(promiseLine);
            }
          }
        }, {
          source: 'gaotian_ghostmail',
          txMeta: { txId, source: 'gaotian_ghostmail', summary: `${cfg.label}:${letter.title}` },
        });

        playSfx('goshuin_stamp', { withChime: mode === 'ferry' });
        shakeShell('y', 4, 160);
        flashEdge('#E0463A', 220);
        const card = `<chord_ghostmail>{"clerk":"${clerk}","mailTitle":"${letter.title}","action":"${cfg.label}","merit":"${cfg.merit}","hook":"${letter.body.slice(0, 64)}","quote":"${ml.flawRevealed ? letter.flaw : '黑漆密缄已按律分拣。'}"}</chord_ghostmail>`;
        fillChatInput(card, txId);
          ml.opened = false;
          ml.flawRevealed = false;
          ml.currentLetter = synthesizeGhostLetter(ml.source);
          renderDesk();
          showToast(`${cfg.label}已落账并生成演出卡`);
        } finally {
          _actionBusy = false;
        }
      }

      /* ----- 弹窗事件绑定（全量事件委托，0 内联事件） ----- */
      function bindOverlayEvents() {
        // 捕获阶段图片兜底（3D WebP 双路径重试 -> SVG 徽章；头像 -> 单字印章）
        onManaged(_overlay, 'error', (ev) => {
          const img = ev.target;
          if (!img || img.tagName !== 'IMG') return;
          if (img.classList.contains('nj-gt-prop-img')) {
            const tried = Number(img.getAttribute('data-prop-try') || 0);
            const file = img.getAttribute('data-prop-file') || '';
            const staticFile = img.getAttribute('data-prop-static') || '';
            if (tried + 1 < GT_PROP_BASES.length && file) {
              img.setAttribute('data-prop-try', String(tried + 1));
              img.src = GT_PROP_BASES[tried + 1] + file;
            } else if (staticFile && file !== staticFile) {
              img.setAttribute('data-prop-file', staticFile);
              img.setAttribute('data-prop-try', '0');
              img.src = GT_PROP_BASES[0] + staticFile;
            } else {
              const box = img.closest('[data-prop-box]');
              if (box) box.classList.add('is-fallback');
            }
          } else if (img.classList.contains('nj-gt-portrait')) {
            const nm = img.getAttribute('data-avatar-name') || '神';
            const sp = doc.createElement('span');
            sp.className = 'nj-gt-avatar-monogram';
            sp.textContent = nm.charAt(0);
            if (img.parentNode) img.parentNode.replaceChild(sp, img);
          }
        }, true);

        // 3D 道具视差 + 亡灵邮局暗灯指针聚光
        onManaged(_overlay, 'pointermove', (ev) => {
          const st = _overlay.querySelector('.nj-gt-stage');
          if (!st || !st.contains(ev.target)) return;
          const r = st.getBoundingClientRect();
          const nx = (ev.clientX - r.left) / Math.max(1, r.width);
          const ny = (ev.clientY - r.top) / Math.max(1, r.height);
          if (_fxOn) {
            st.style.setProperty('--gt-py', `${((nx - 0.5) * 14).toFixed(2)}deg`);
            st.style.setProperty('--gt-px', `${((0.5 - ny) * 12).toFixed(2)}deg`);
          }
          if (_activeTab === 'mail') {
            const sp = st.querySelector('.nj-gt-spotlight');
            if (sp) sp.style.transform = `translate3d(${(ev.clientX - r.left).toFixed(1)}px,${(ev.clientY - r.top).toFixed(1)}px,0)`;
          }
        });

        // 输入字段实时同步
        onManaged(_overlay, 'input', (ev) => {
          const el = ev.target;
          const field = el && el.getAttribute && el.getAttribute('data-field');
          if (!field) return;
          if (field === 'stakeAmount') {
            const v = Number(el.value);
            _ui.hyaku.stakeAmount = Number.isFinite(v) ? Math.max(0, Math.min(999999, Math.trunc(v))) : 0;
          }
          else if (field === 'stakeNote') _ui.hyaku.stakeNote = el.value;
          else if (field === 'freeSpeech') _ui.hyaku.freeSpeech = el.value;
          else if (field === 'customOffer') _ui.shrine.customOffer = el.value;
          else if (field === 'customTitle') _ui.mail.customTitle = el.value;
          else if (field === 'customBody') _ui.mail.customBody = el.value;
        });

        // 长按 0.45s 吹灯 + 按钮按压音效
        onManaged(_overlay, 'pointerdown', (ev) => {
          const audio = getAudio();
          if (audio && typeof audio.unlock === 'function') audio.unlock();
          const btn = ev.target.closest('button');
          if (!btn) return;
          playSfx(btn.classList.contains('nj-gt-btn-primary') ? 'hyoshigi' : 'wood_tap');
          if (btn.getAttribute('data-act') === 'hyaku-blow') {
            const bar = btn.querySelector('.nj-gt-hold-bar');
            if (bar && _fxOn) _holdAnim = runAnim(bar, [{ width: '0%' }, { width: '100%' }], { duration: 450, easing: 'linear', fill: 'forwards' });
            _holdTimer = setManagedTimeout(() => {
              _holdTimer = null;
              executeBlowLamp();
            }, 450);
          }
        });

        const cancelHold = () => {
          if (!_holdTimer) return;
          P.clearTimeout(_holdTimer);
          _timers.delete(_holdTimer);
          _holdTimer = null;
          if (_holdAnim) { try { _holdAnim.cancel(); } catch (e) {} _holdAnim = null; }
          const bar = _overlay && _overlay.querySelector('.nj-gt-hold-bar');
          if (bar) bar.style.width = '0%';
          showToast('长按满 0.45 秒即可吹熄青灯');
        };
        onManaged(_overlay, 'pointerup', cancelHold);
        onManaged(_overlay, 'pointercancel', cancelHold);

        // 点击主委托
        onManaged(_overlay, 'click', (ev) => {
          if (ev.target === _overlay) { close(); return; }
          const tabBtn = ev.target.closest('[data-tab]');
          if (tabBtn && tabBtn.classList.contains('nj-gt-tab')) {
            const next = tabBtn.getAttribute('data-tab');
            if (next && next !== _activeTab) {
              finishAllAnims();
              _activeTab = next;
              playSfx('washi_turn');
              renderDesk();
            }
            return;
          }
          const btn = ev.target.closest('[data-act]');
          if (!btn) return;
          const act = btn.getAttribute('data-act');
          const val = btn.getAttribute('data-val') || '';
          if (act === 'close') close();
          else if (act === 'toggle-theme') { _theme = _theme === 'night' ? 'light' : 'night'; renderDesk(); }
          else if (act === 'toggle-mute') { const a = getAudio(); if (a) a.toggleMute(); renderDesk(); }
          else if (act === 'toggle-fx') { _fxOn = !_fxOn; renderDesk(); }
          else if (act === 'hyaku-move') { _ui.hyaku.move = val; renderDesk(); }
          else if (act === 'hyaku-cashout') settleHyakumonogatari('见好就收');
          else if (act === 'hyaku-battle' || act === 'hyaku-renege') {
            launchBattle({
              scene: '高天神原·逢魔百物语长廊',
              openingMode: act === 'hyaku-renege' ? '赖账强袭' : '逢魔暴走',
              district: '高天神原区',
              enemies: ['青行灯·逢魔化身'],
              force: true,
            });
          } else if (act === 'shrine-pick') { _ui.shrine.shrineId = val; _ui.shrine.drawn = null; renderDesk(); }
          else if (act === 'offer-pick') { _ui.shrine.offering = Number(val) || 0; _ui.shrine.customOffer = ''; renderDesk(); }
          else if (act === 'helper-mode') { _ui.shrine.helperMode = val; renderDesk(); }
          else if (act === 'shrine-draw') executeShrineDraw();
          else if (act === 'shrine-purify') executeShrinePurify();
          else if (act === 'omamori-upgrade') executeOmamoriUpgrade();
          else if (act === 'mail-source') {
            _ui.mail.source = val;
            _ui.mail.opened = false;
            _ui.mail.flawRevealed = false;
            _ui.mail.currentLetter = synthesizeGhostLetter(val);
            renderDesk();
          } else if (act === 'mail-flaw') { _ui.mail.flawRevealed = !_ui.mail.flawRevealed; renderDesk(); }
          else if (act === 'mail-open') executeOpenMail();
          else if (act === 'mail-dispatch') executeMailDispatch(val);
        });

        // 视口与流式锁监听
        if (P.visualViewport) {
          onManaged(P.visualViewport, 'resize', syncViewportGeometry);
          onManaged(P.visualViewport, 'scroll', syncViewportGeometry);
        }
        onManaged(P, 'resize', syncViewportGeometry);
        if (host && host.events && typeof host.events.on === 'function') {
          const off1 = host.events.on('generation:started', syncStreamingLockUI);
          const off2 = host.events.on('generation:ended', syncStreamingLockUI);
          const off3 = host.events.on('generation:stopped', syncStreamingLockUI);
          _cleanups.push(() => {
            [off1, off2, off3].forEach((f) => { if (typeof f === 'function') f(); });
          });
        }
      }

      /* ----- 单悬浮胶囊（>=8px 拖拽持久化、跨端夹紧、#form_sheld 避让） ----- */
      function clampFabPos(x, y) {
        const vw = (P.visualViewport && P.visualViewport.width) || P.innerWidth || 1024;
        const vh = (P.visualViewport && P.visualViewport.height) || P.innerHeight || 720;
        const sheld = doc && doc.getElementById('form_sheld');
        const sheldH = sheld ? Math.max(0, Math.round(sheld.getBoundingClientRect().height)) : 68;
        const fw = _fab ? (_fab.offsetWidth || 124) : 124;
        const fh = _fab ? (_fab.offsetHeight || 40) : 40;
        const nx = Math.max(8, Math.min(vw - fw - 8, Math.round(x)));
        const ny = Math.max(48, Math.min(vh - sheldH - fh - 12, Math.round(y)));
        return { x: nx, y: ny };
      }

      function applyFabPos(pos) {
        if (!_fab) return;
        const c = clampFabPos(pos.x, pos.y);
        _fab.style.left = c.x + 'px';
        _fab.style.top = c.y + 'px';
      }

      function mountFab() {
        if (!doc || _fab) return _fab;
        ensureStyles();
        const rootHost = doc.documentElement || doc.body;
        if (!rootHost) return null;
        _fab = doc.createElement('button');
        _fab.type = 'button';
        _fab.className = 'nj-gt-fab';
        _fab.innerHTML = '<span class="nj-gt-fab-seal">神</span><span>高天和风台</span>';
        rootHost.appendChild(_fab);

        let saved = null;
        try { saved = JSON.parse(P.localStorage.getItem(GT_FAB_STORAGE_KEY) || 'null'); } catch (e) {}
        const vw = P.innerWidth || 1024;
        const vh = P.innerHeight || 720;
        applyFabPos(saved && typeof saved.x === 'number' ? saved : { x: vw - 142, y: vh - 136 });

        let dragging = false;
        let moved = false;
        let sx = 0, sy = 0, ox = 0, oy = 0;

        const onDown = (ev) => {
          dragging = true;
          moved = false;
          sx = ev.clientX;
          sy = ev.clientY;
          const r = _fab.getBoundingClientRect();
          ox = r.left;
          oy = r.top;
          try { _fab.setPointerCapture(ev.pointerId); } catch (e) {}
        };
        const onMove = (ev) => {
          if (!dragging) return;
          const dx = ev.clientX - sx;
          const dy = ev.clientY - sy;
          if (!moved && Math.hypot(dx, dy) >= 8) moved = true;
          if (moved) applyFabPos({ x: ox + dx, y: oy + dy });
        };
        const onUp = () => {
          if (!dragging) return;
          dragging = false;
          if (moved) {
            const r = _fab.getBoundingClientRect();
            const c = clampFabPos(r.left, r.top);
            try { P.localStorage.setItem(GT_FAB_STORAGE_KEY, JSON.stringify(c)); } catch (e) {}
          } else {
            open(_activeTab);
          }
        };
        const onResize = () => {
          const r = _fab.getBoundingClientRect();
          applyFabPos({ x: r.left, y: r.top });
        };
        _fab.addEventListener('pointerdown', onDown);
        _fab.addEventListener('pointermove', onMove);
        _fab.addEventListener('pointerup', onUp);
        P.addEventListener('resize', onResize);
        _fabCleanups.push(() => {
          _fab.removeEventListener('pointerdown', onDown);
          _fab.removeEventListener('pointermove', onMove);
          _fab.removeEventListener('pointerup', onUp);
          P.removeEventListener('resize', onResize);
        });
        return _fab;
      }

      function unmountFab() {
        _fabCleanups.forEach((fn) => { try { fn(); } catch (e) {} });
        _fabCleanups = [];
        if (_fab && _fab.parentNode) _fab.parentNode.removeChild(_fab);
        _fab = null;
      }

      /* ----- 公开生命周期：open / close / isOpen / destroy ----- */
      function open(tab) {
        if (!doc) return false;
        if (tab === 'andon' || tab === 'omikuji' || tab === 'mail') _activeTab = tab;
        if (_open && _overlay) {
          renderDesk();
          return true;
        }
        ensureStyles();
        const { sd, gt } = readView();
        const api = getStateApi();
        _theme = (api && typeof api.isOumagatokiPhase === 'function' && api.isOumagatokiPhase(sd)) ? 'night' : 'night';
        const pend = gt['百物语'] && gt['百物语']['档案'] && gt['百物语']['档案']._pendingSession;
        if (pend && typeof pend === 'object') {
          Object.assign(_ui.hyaku, pend, { suspended: true, settled: false });
        }

        const mountRoot = doc.documentElement || doc.body;
        _overlay = doc.createElement('div');
        _overlay.className = 'nj-gt-overlay nj-gt-night';
        _overlay.setAttribute('data-theme', _theme);
        mountRoot.appendChild(_overlay);
        _open = true;
        _baseVh = (P.visualViewport && P.visualViewport.height) || P.innerHeight || 720;

        renderDesk();
        syncViewportGeometry();
        bindOverlayEvents();
        playSfx('washi_turn');
        return true;
      }

      function close() {
        if (!_open) return;
        persistPendingHyaku();
        clearSessionResources();
        if (_overlay && _overlay.parentNode) _overlay.parentNode.removeChild(_overlay);
        _overlay = null;
        _open = false;
        const audio = getAudio();
        if (audio && typeof audio.close === 'function') audio.close();
      }

      function destroy() {
        close();
        unmountFab();
      }

      return Object.freeze({
        open,
        close,
        isOpen: () => _open,
        mountFab,
        unmountFab,
        destroy,
      });
    })();

    P.ChordGaotianDesk = ChordGaotianDesk;

    /* >>> MODULE: 04c_actor_probe.js >>> */
// 高天神原区 · 04c_actor_probe.js
// 零写死 6 大同席角色性格探针、5 节点数值修正（严格封顶）与口语活人感气泡演出器
// 挂载 P.ChordGaotianActors；兼容高天全员、外区队友与自创角色无缝接入

const ChordGaotianActors = (function () {
  const P = (function () {
    try {
      if (typeof window !== 'undefined' && window.parent && window.parent.document) return window.parent;
    } catch (e) {}
    return typeof window !== 'undefined' ? window : globalThis;
  })();

  const MAX_EROSION_REDUCE = 0.25; // 单局侵蚀减免封顶 25%
  const MAX_MULT_BONUS = 0.4;      // 单局倍率加成封顶 +0.4x
  const MAX_WARD_USES = 1;         // 免战 / 代祓每局限 1 次

  const RANK_MAP = {
    '一阶·凡俗': 1, '二阶·初醒': 2, '三阶·锐锋': 3, '四阶·破军': 4, '五阶·镇域': 5,
    '六阶·裂霄': 6, '七阶·霸主': 7, '八阶·半神': 8, '九阶·冠冕': 9, '十阶·超验': 10,
  };

  const WARD_ROLE_RE = /巫女|神官|宫司|阴阳师|祝词|祭司|清祓|祓除|医者|药师|大夫|医师|圣职|修女|灵疗|安魂/;

  const ARCHETYPES = {
    guard_shy: {
      id: 'guard_shy',
      label: '护主怯幽',
      badge: '护',
      sealColor: '#2A6F62',
      textRe: /护卫|近卫|侍从|随从|忠犬|守望|守卫|怯|怕黑|怕鬼|害羞|温柔|护主|护盾|盾|守|岩|愈|治疗|奶妈|保镖|执事|女仆/,
      statWeights: { CON: 0.35, WIS: 0.25, STR: 0.12 },
      bondBonus: (bond) => (bond >= 60 ? 2.2 : bond >= 40 ? 1.0 : 0),
    },
    fox_trick: {
      id: 'fox_trick',
      label: '狐诡拆台',
      badge: '诡',
      sealColor: '#9E3B2E',
      textRe: /狐|狸|妖狐|天狐|诡|诈|戏谑|毒舌|拆台|影|幻|赌|商|掮客|盗|刺客|游侠|蚀|暗|梦|虚|奇袭|机关|骗|恶作剧|逆言|天邪鬼|逆转|祸|单翼/,
      statWeights: { DEX: 0.32, CHA: 0.32, INT: 0.14 },
      bondBonus: () => 0.4,
    },
    blade_bane: {
      id: 'blade_bane',
      label: '刃心破邪',
      badge: '刃',
      sealColor: '#B83B3B',
      textRe: /剑|刀|刃|斩|武士|浪人|剑豪|枪|弓|猎魔|退魔|破邪|破军|锐锋|鬼切|战|斗|炽|炎|火|霆|雷|岚|风|铁匠|武道|刚欲|贪欲|饕餮|吞噬|鬼杰|霸|兽王/,
      statWeights: { STR: 0.38, DEX: 0.28, CON: 0.12 },
      bondBonus: () => 0.3,
    },
    divine_awe: {
      id: 'divine_awe',
      label: '神威镇坛',
      badge: '神',
      sealColor: '#8C6A3E',
      textRe: /神|神明|神格|巫女|神官|宫司|阴阳师|天狗|大妖|镇守|结界|祝词|祓|光|圣|星|灵|天照|月读|稻荷|社主|司祭|后户|秘仪|贤者|月都|纯化|复仇|神怨/,
      statWeights: { WIS: 0.36, CHA: 0.24, INT: 0.16 },
      rankBonus: (lv) => (lv >= 7 ? 3.4 : lv >= 5 ? 2.0 : 0),
      bondBonus: () => 0.2,
    },
    scholar_lore: {
      id: 'scholar_lore',
      label: '博闻考据',
      badge: '卷',
      sealColor: '#3B5C7A',
      textRe: /书|卷|史|考据|学者|博士|书生|典籍|账房|算|药师|医|大夫|茶道|花道|画师|匠|符师|星象|观测|笔记|文献|策士/,
      statWeights: { INT: 0.40, WIS: 0.28, DEX: 0.08 },
      bondBonus: () => 0.2,
    },
    feast_gaze: {
      id: 'feast_gaze',
      label: '醉月看戏',
      badge: '醉',
      sealColor: '#6A4C93',
      textRe: /酒|醉|酌|花街|游女|歌|舞|乐|戏|俳|赏月|漫游|闲|浪客|茶屋|老板娘|潮|水|魅|艺人|说书|看客|风流/,
      statWeights: { CHA: 0.38, WIS: 0.18, DEX: 0.16 },
      bondBonus: () => 0.3,
    },
  };

  const _customRules = [];

  function un(val, fallback) {
    if (val === undefined || val === null) return fallback;
    if (Array.isArray(val)) return val.length ? un(val[0], fallback) : fallback;
    if (typeof val === 'object' && !Array.isArray(val)) {
      if ('value' in val) return un(val.value, fallback);
      if ('值' in val) return un(val['值'], fallback);
    }
    return val;
  }

  function num(val, fallback, lo, hi) {
    const v = Number(un(val, fallback));
    if (!Number.isFinite(v)) return fallback;
    if (lo !== undefined && v < lo) return lo;
    if (hi !== undefined && v > hi) return hi;
    return v;
  }

  function str(val, fallback) {
    const v = un(val, fallback);
    if (v === undefined || v === null) return fallback || '';
    return String(v).trim();
  }

  function parseRankLv(rankText) {
    const s = str(rankText, '');
    if (RANK_MAP[s]) return RANK_MAP[s];
    const m = s.match(/([一二三四五六七八九十\d]+)\s*阶/);
    if (m) {
      const cn = { '一': 1, '二': 2, '三': 3, '四': 4, '五': 5, '六': 6, '七': 7, '八': 8, '九': 9, '十': 10 };
      const v = cn[m[1]] || parseInt(m[1], 10);
      if (v >= 1 && v <= 10) return v;
    }
    return 2;
  }

  function hashText(text) {
    const s = String(text || '');
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function flattenTextList(val) {
    if (!val) return [];
    if (typeof val === 'string') return [val];
    if (Array.isArray(val)) {
      const out = [];
      for (let i = 0; i < val.length; i++) {
        const item = val[i];
        if (typeof item === 'string') out.push(item);
        else if (item && typeof item === 'object') {
          out.push(str(item['名称'] || item.name || item.title || item['说明'] || '', ''));
        }
      }
      return out.filter(Boolean);
    }
    if (typeof val === 'object') {
      const out = [];
      const keys = Object.keys(val);
      for (let i = 0; i < keys.length; i++) {
        const v = val[keys[i]];
        if (Array.isArray(v)) out.push.apply(out, flattenTextList(v));
        else if (typeof v === 'string') out.push(v);
      }
      return out.filter(Boolean);
    }
    return [];
  }

  function extractActorStats(actor, rankLv) {
    const a = (actor && typeof actor === 'object') ? actor : {};
    const box = (a['六维'] && typeof a['六维'] === 'object') ? a['六维']
      : ((a['属性'] && typeof a['属性'] === 'object') ? a['属性'] : a);
    const base = 10 + rankLv;
    return {
      STR: num(box.STR !== undefined ? box.STR : (box['力量'] !== undefined ? box['力量'] : a['力量']), base, 1, 99),
      DEX: num(box.DEX !== undefined ? box.DEX : (box['敏捷'] !== undefined ? box['敏捷'] : a['敏捷']), base, 1, 99),
      CON: num(box.CON !== undefined ? box.CON : (box['体质'] !== undefined ? box['体质'] : a['体质']), base, 1, 99),
      INT: num(box.INT !== undefined ? box.INT : (box['智力'] !== undefined ? box['智力'] : a['智力']), base, 1, 99),
      WIS: num(box.WIS !== undefined ? box.WIS : (box['感知'] !== undefined ? box['感知'] : a['感知']), base, 1, 99),
      CHA: num(box.CHA !== undefined ? box.CHA : (box['魅力'] !== undefined ? box['魅力'] : a['魅力']), base, 1, 99),
    };
  }

  function normalizeActorInput(actor, nameHint) {
    const a = (actor && typeof actor === 'object') ? actor : {};
    const name = str(a.name || a['姓名'] || a['名称'] || nameHint, '同席客');
    const title = str(a.title || a['称号'] || a['头衔'], '');
    const job = str(a.job || a['职业'] || a['战斗职业'] || a['司职'], '');
    const race = str(a.race || a['种族'] || a['血统'], '');
    const phase = str(a.phase || a['相位'] || a['属性相位'], '');
    const lifeJob = str(a.lifeJob || a['生活职'] || a['生活职业'] || a['生计方向'], '');
    const traits = flattenTextList(a.traits || a['特质'] || a['专长与特质']);
    const skills = flattenTextList(a.skills || a['招式'] || a['战技']);
    const rankText = str(a.rank || a['阶位'], '二阶·初醒');
    const rankLv = parseRankLv(rankText);
    const bond = num(a.bond !== undefined ? a.bond : (a['好感'] !== undefined ? a['好感'] : a['好感度']), 45, 0, 100);
    const san = num(a.san !== undefined ? a.san : a['理智'], 100, 0, 100);
    const stats = extractActorStats(a, rankLv);
    const blob = [title, job, race, phase, lifeJob, traits.join(' '), skills.join(' ')].filter(Boolean).join(' ');
    return { name, title, job, race, phase, lifeJob, traits, skills, rankText, rankLv, bond, san, stats, blob };
  }

  function registerArchetypeRule(rule) {
    if (!rule || typeof rule !== 'object' || !rule.id) return false;
    const id = String(rule.id).trim();
    if (!ARCHETYPES[id]) {
      ARCHETYPES[id] = {
        id,
        label: String(rule.label || id),
        badge: String(rule.badge || id.charAt(0).toUpperCase()),
        sealColor: String(rule.sealColor || '#8C6A3E'),
        textRe: rule.textRe instanceof RegExp ? rule.textRe : null,
        statWeights: rule.statWeights || {},
        bondBonus: typeof rule.bondBonus === 'function' ? rule.bondBonus : () => 0,
      };
    }
    _customRules.push({
      id,
      textRe: rule.textRe instanceof RegExp ? rule.textRe : null,
      statWeights: rule.statWeights || null,
      rankMin: Number(rule.rankMin) || 0,
      bondMin: Number(rule.bondMin) || 0,
      weight: Number.isFinite(Number(rule.weight)) ? Number(rule.weight) : 3.0,
      match: typeof rule.match === 'function' ? rule.match : null,
    });
    return true;
  }

  function resolveActorArchetype(actor) {
    const norm = normalizeActorInput(actor);
    const scores = {};
    const matchedTags = {};
    const ids = Object.keys(ARCHETYPES);

    for (let i = 0; i < ids.length; i++) {
      const id = ids[i];
      const def = ARCHETYPES[id];
      let sc = 0;
      const tags = [];
      if (def.textRe && norm.blob) {
        const gRe = new RegExp(def.textRe.source, 'g');
        const hits = norm.blob.match(gRe);
        if (hits && hits.length) {
          const uniq = Array.from(new Set(hits));
          sc += Math.min(9.5, uniq.length * 2.6);
          tags.push.apply(tags, uniq.slice(0, 4));
        }
      }
      if (def.statWeights) {
        const keys = Object.keys(def.statWeights);
        for (let j = 0; j < keys.length; j++) {
          const k = keys[j];
          const delta = Math.max(0, (norm.stats[k] || 10) - 10);
          sc += delta * def.statWeights[k];
        }
      }
      if (typeof def.rankBonus === 'function') sc += def.rankBonus(norm.rankLv);
      if (typeof def.bondBonus === 'function') sc += def.bondBonus(norm.bond);
      scores[id] = Number(sc.toFixed(2));
      matchedTags[id] = tags;
    }

    for (let i = 0; i < _customRules.length; i++) {
      const r = _customRules[i];
      if (!ARCHETYPES[r.id]) continue;
      let hit = false;
      if (r.match && r.match(norm)) hit = true;
      else if (r.textRe && r.textRe.test(norm.blob)) hit = true;
      else if (r.rankMin && norm.rankLv >= r.rankMin && (!r.bondMin || norm.bond >= r.bondMin)) hit = true;
      else if (r.bondMin && !r.rankMin && norm.bond >= r.bondMin) hit = true;
      if (hit) scores[r.id] = Number(((scores[r.id] || 0) + r.weight).toFixed(2));
      if (r.statWeights) {
        Object.keys(r.statWeights).forEach((k) => {
          const delta = Math.max(0, (norm.stats[k] || 10) - 10);
          scores[r.id] = Number(((scores[r.id] || 0) + delta * r.statWeights[k]).toFixed(2));
        });
      }
    }

    const tieHash = hashText(norm.name + '|' + norm.blob);
    let bestId = ids[tieHash % ids.length];
    let bestScore = -1;
    for (let i = 0; i < ids.length; i++) {
      const id = ids[i];
      const sc = scores[id] || 0;
      if (sc > bestScore + 0.001) {
        bestScore = sc;
        bestId = id;
      } else if (Math.abs(sc - bestScore) <= 0.001) {
        if ((hashText(id + norm.name) % 97) > (hashText(bestId + norm.name) % 97)) {
          bestId = id;
        }
      }
    }

    const picked = ARCHETYPES[bestId];
    const isWardRole = WARD_ROLE_RE.test(norm.blob);
    return {
      id: picked.id,
      label: picked.label,
      badge: picked.badge,
      sealColor: picked.sealColor,
      score: bestScore,
      scores,
      matchedTags: matchedTags[bestId] || [],
      bond: norm.bond,
      rankLv: norm.rankLv,
      isWardRole,
      wardEligible: isWardRole || norm.bond >= 70,
      actor: norm,
    };
  }

  // 5 节点 × 6 倾向：口语活人感台词（全量 <= 24 字，严禁八股套话）与修正配置
  const NODE_SCRIPTS = {
    blow_lantern: {
      guard_shy: {
        mood: '屏息护侧', expr: '紧张',
        low:  ['灯要灭了，别离我太远。', '风不对劲，你先退半步。'],
        high: ['别怕，灯灭了我拉着你。', '往我身后靠，黑了我盯着。'],
        mods: (bond) => ({ erosionReduce: bond >= 50 ? 0.08 : 0.05, multBonus: 0 }),
      },
      fox_trick: {
        mood: '摇扇起哄', expr: '狡黠',
        low:  ['这就手抖？吹吧，我替你数。', '火苗晃得怪好看，敢吹吗？'],
        high: ['吹灭它，今晚这局咱俩赚翻。', '别眨眼，好戏都在黑灯后。'],
        mods: (bond) => ({ erosionReduce: 0, multBonus: bond >= 50 ? 0.14 : 0.10 }),
      },
      blade_bane: {
        mood: '按柄戒备', expr: '严肃',
        low:  ['要吹就利落些，别拖泥带水。', '灭灯前站稳，别挡我出刀。'],
        high: ['你只管吹灯，扑上来的归我。', '黑了正好，省得看它装神弄鬼。'],
        mods: (bond) => ({ erosionReduce: 0.06, multBonus: bond >= 50 ? 0.08 : 0.04 }),
      },
      divine_awe: {
        mood: '垂眸镇气', expr: '淡然',
        low:  ['灯灭即见真章，守住心神。', '莫乱了呼吸，吹熄这一盏。'],
        high: ['有我镇坛，这缕阴气近不了身。', '放手吹吧，灯灭我也护你周全。'],
        mods: (bond) => ({ erosionReduce: bond >= 50 ? 0.10 : 0.06, multBonus: 0.05 }),
      },
      scholar_lore: {
        mood: '记笔观烟', expr: '思考',
        low:  ['烟往左偏，这盏灯里藏着旧话。', '吹慢一点，我记下灯焰变色。'],
        high: ['按卷宗写法，吹这盏收益最稳。', '放心吹，青烟散向我替你盯着。'],
        mods: (bond) => ({ erosionReduce: 0.05, multBonus: bond >= 50 ? 0.10 : 0.06 }),
      },
      feast_gaze: {
        mood: '举杯看戏', expr: '微笑',
        low:  ['来，一口气吹灭，别扫了兴。', '酒还没凉，快吹下一盏瞧瞧。'],
        high: ['吹吧，赢了这轮我请喝桂花酿。', '灯暗下来更有味，我陪你赌。'],
        mods: (bond) => ({ erosionReduce: 0.02, multBonus: bond >= 50 ? 0.12 : 0.08 }),
      },
    },
    miasma_high: {
      guard_shy: {
        mood: '拉袖预警', expr: '担忧',
        lines: ['妖气太重了，咱先收手好不好？', '我掌心都凉了，快护住心口。'],
        mods: () => ({ erosionReduce: 0.10, multBonus: 0 }),
      },
      fox_trick: {
        mood: '勾唇挑眉', expr: '得意',
        lines: ['屋里发冷了，筹码也该翻倍啦。', '越邪门越值钱，你不会怂了吧？'],
        mods: () => ({ erosionReduce: 0, multBonus: 0.14 }),
      },
      blade_bane: {
        mood: '刀鸣半寸', expr: '警惕',
        lines: ['阴风压过来了，我先拔半寸。', '别回头，妖气正往门槛里钻。'],
        mods: () => ({ erosionReduce: 0.08, multBonus: 0.06 }),
      },
      divine_awe: {
        mood: '结印定场', expr: '严肃',
        lines: ['区区晦气，还敢在坛前放肆？', '站我影子里，这波侵蚀我挡下。'],
        mods: () => ({ erosionReduce: 0.12, multBonus: 0.04 }),
      },
      scholar_lore: {
        mood: '翻卷测算', expr: '惊讶',
        lines: ['读数飙过六成半，该留退路了。', '再贪一灯，反噬率会陡增三成。'],
        mods: () => ({ erosionReduce: 0.08, multBonus: 0.05 }),
      },
      feast_gaze: {
        mood: '眯眼轻笑', expr: '微笑',
        lines: ['灯影都歪了，今晚这出戏真够辣。', '喝口热酒压压惊，别被吓住。'],
        mods: () => ({ erosionReduce: 0.04, multBonus: 0.10 }),
      },
    },
    cash_out: {
      guard_shy: {
        mood: '松了口气', expr: '微笑',
        lines: ['太好了，见好就收最稳妥！', '呼……总算平安把东西带出来了。'],
        mods: () => ({ erosionReduce: 0.05, multBonus: 0.05 }),
      },
      fox_trick: {
        mood: '撇嘴鼓掌', expr: '狡黠',
        lines: ['这就收卷？行吧，算你滑头。', '刚好卡在翻脸前溜号，够精明。'],
        mods: () => ({ erosionReduce: 0, multBonus: 0.10 }),
      },
      blade_bane: {
        mood: '还刀入鞘', expr: '淡然',
        lines: ['懂进退才活得久，走吧。', '手头够本了，没必要硬耗。'],
        mods: () => ({ erosionReduce: 0.04, multBonus: 0.06 }),
      },
      divine_awe: {
        mood: '颔首认可', expr: '微笑',
        lines: ['知止不殆，这份定力难得。', '收好愿力，余下的阴气我来散。'],
        mods: () => ({ erosionReduce: 0.06, multBonus: 0.06 }),
      },
      scholar_lore: {
        mood: '合卷记账', expr: '微笑',
        lines: ['落袋为安，这笔账算得漂亮。', '风险清零，今晚收获记进簿里。'],
        mods: () => ({ erosionReduce: 0.04, multBonus: 0.08 }),
      },
      feast_gaze: {
        mood: '碰杯道喜', expr: '开心',
        lines: ['哈哈，赢完就跑最痛快，走喝酒！', '见好就收才是老江湖，赏你一杯。'],
        mods: () => ({ erosionReduce: 0, multBonus: 0.10 }),
      },
    },
    three_lamps_burst: {
      guard_shy: {
        mood: '挡在身前', expr: '紧张',
        lines: ['三灯全灭！快抓紧我先撤出去！', '别管桌上的东西，我掩护你走！'],
        mods: () => ({ erosionReduce: 0.12, multBonus: 0, exemptBattle: true }),
      },
      fox_trick: {
        mood: '丢符脱身', expr: '狡黠',
        lines: ['玩脱啦！替身纸人顶上，快溜！', '借我一缕狐火晃它眼，趁乱跑！'],
        mods: () => ({ erosionReduce: 0.06, multBonus: 0.12, exemptBattle: true }),
      },
      blade_bane: {
        mood: '斩断黑雾', expr: '严肃',
        lines: ['三灯尽熄？正好一刀劈开邪雾！', '退后，这一刀替你斩断追兵！'],
        mods: () => ({ erosionReduce: 0.10, multBonus: 0.10, exemptBattle: true }),
      },
      divine_awe: {
        mood: '神威压阵', expr: '严肃',
        lines: ['退散！此地岂容百鬼借灯放肆！', '神域结界已起，这一战免了。'],
        mods: () => ({ erosionReduce: 0.14, multBonus: 0.06, exemptBattle: true }),
      },
      scholar_lore: {
        mood: '破阵指路', expr: '紧张',
        lines: ['生门在东北角，按我说的步子撤！', '我刚记下退咒，念完就能脱身！'],
        mods: () => ({ erosionReduce: 0.10, multBonus: 0.08, exemptBattle: true }),
      },
      feast_gaze: {
        mood: '泼酒化雾', expr: '得意',
        lines: ['这碗烈酒敬众位，咱先告辞啦！', '戏散场咯，借醉雾溜之大吉！'],
        mods: () => ({ erosionReduce: 0.08, multBonus: 0.10, exemptBattle: true }),
      },
    },
    bad_fortune_ward: {
      guard_shy: {
        mood: '抢签系架', expr: '担忧',
        lines: ['凶签给我！我替你系上签架挡灾。', '别自己硬扛，这枚晦气我帮你化。'],
        mods: () => ({ erosionReduce: 0.10, multBonus: 0, wardCurse: true }),
      },
      fox_trick: {
        mood: '偷换签运', expr: '狡黠',
        lines: ['凶签？折个纸鹤丢河里，不算数。', '坏签归我玩，好签运留给你。'],
        mods: () => ({ erosionReduce: 0.06, multBonus: 0.08, wardCurse: true }),
      },
      blade_bane: {
        mood: '剑气斩签', expr: '淡然',
        lines: ['一纸凶言罢了，斩断晦气就行。', '系架太慢，我替你把煞气逼散。'],
        mods: () => ({ erosionReduce: 0.08, multBonus: 0.06, wardCurse: true }),
      },
      divine_awe: {
        mood: '朱印清祓', expr: '温柔',
        lines: ['莫忧，我以朱印清祓替你消灾。', '这支凶签我收下了，今日无碍。'],
        mods: () => ({ erosionReduce: 0.12, multBonus: 0.04, wardCurse: true }),
      },
      scholar_lore: {
        mood: '改批解签', expr: '微笑',
        lines: ['古注里这签倒着读就是转机。', '按旧仪系左绳，晦气我替你解了。'],
        mods: () => ({ erosionReduce: 0.08, multBonus: 0.06, wardCurse: true }),
      },
      feast_gaze: {
        mood: '一笑化煞', expr: '微笑',
        lines: ['抽凶签才好喝两杯，霉运我替你接！', '系上架子笑三声，晦气全散啦。'],
        mods: () => ({ erosionReduce: 0.06, multBonus: 0.08, wardCurse: true }),
      },
    },
  };

  function createSessionTracker() {
    return { erosionReduceTotal: 0, multBonusTotal: 0, wardUsed: 0, exemptBattleUsed: 0 };
  }

  function clampActorModifiers(session, rawMods) {
    const s = (session && typeof session === 'object') ? session : createSessionTracker();
    const r = rawMods || {};
    const remErosion = Math.max(0, MAX_EROSION_REDUCE - (Number(s.erosionReduceTotal) || 0));
    const remMult = Math.max(0, MAX_MULT_BONUS - (Number(s.multBonusTotal) || 0));
    const erosionReduce = Number(Math.min(remErosion, Math.max(0, Number(r.erosionReduce) || 0)).toFixed(3));
    const multBonus = Number(Math.min(remMult, Math.max(0, Number(r.multBonus) || 0)).toFixed(3));
    const exemptBattle = !!(r.exemptBattle && (Number(s.exemptBattleUsed) || 0) < MAX_WARD_USES);
    const wardCurse = !!(r.wardCurse && (Number(s.wardUsed) || 0) < MAX_WARD_USES);
    const capped = (erosionReduce < (Number(r.erosionReduce) || 0) - 1e-6)
      || (multBonus < (Number(r.multBonus) || 0) - 1e-6)
      || (!!r.exemptBattle && !exemptBattle)
      || (!!r.wardCurse && !wardCurse);
    if (session && typeof session === 'object') {
      s.erosionReduceTotal = Number(((Number(s.erosionReduceTotal) || 0) + erosionReduce).toFixed(3));
      s.multBonusTotal = Number(((Number(s.multBonusTotal) || 0) + multBonus).toFixed(3));
      if (exemptBattle) s.exemptBattleUsed = (Number(s.exemptBattleUsed) || 0) + 1;
      if (wardCurse) s.wardUsed = (Number(s.wardUsed) || 0) + 1;
    }
    return { erosionReduce, multBonus, exemptBattle, wardCurse, capped };
  }

  function evaluateActorNode(actor, nodeId, ctx) {
    const info = (actor && actor.id && actor.actor) ? actor : resolveActorArchetype(actor);
    const c = ctx || {};
    const table = NODE_SCRIPTS[nodeId];
    if (!table) return { triggered: false, nodeId, reason: 'unknown_node' };

    if (nodeId === 'miasma_high' && Number(c.miasma || 0) < 65) {
      return { triggered: false, nodeId, reason: 'miasma_below_65' };
    }
    if (nodeId === 'bad_fortune_ward' && !info.wardEligible && !c.forceWard) {
      return { triggered: false, nodeId, reason: 'not_ward_eligible' };
    }

    const archKey = table[info.id] ? info.id : 'guard_shy';
    const entry = table[archKey];
    const bond = info.bond;
    const bondTier = bond >= 50 ? 'high' : 'low';
    const pool = nodeId === 'blow_lantern' ? entry[bondTier] : entry.lines;
    const pickIdx = (hashText(info.actor.name + '|' + nodeId + '|' + String(c.seed || c.round || 0))) % pool.length;
    const bubble = String(pool[pickIdx] || '').slice(0, 24);
    const rawMods = entry.mods(bond, c);
    const mods = clampActorModifiers(c.session || null, rawMods);

    return {
      triggered: true,
      nodeId,
      actorName: info.actor.name,
      archetype: { id: info.id, label: info.label, badge: info.badge },
      mood: entry.mood,
      expr: entry.expr,
      bubble,
      bondTier,
      mods: {
        erosionReduce: mods.erosionReduce,
        multBonus: mods.multBonus,
        exemptBattle: mods.exemptBattle,
        wardCurse: mods.wardCurse,
      },
      capped: mods.capped,
    };
  }

  function buildSealSvg(name, archetypeId) {
    const ch = String(name || '客').trim().charAt(0) || '客';
    const safeCh = ch.replace(/[<>&"']/g, '印');
    const def = ARCHETYPES[archetypeId] || ARCHETYPES.divine_awe;
    const color = def.sealColor || '#B83B3B';
    return '<svg class="nj-gt-seal-svg" viewBox="0 0 64 64" width="64" height="64" role="img" aria-label="' + safeCh + '">' +
      '<rect x="3" y="3" width="58" height="58" rx="8" fill="#FAF6ED" stroke="' + color + '" stroke-width="3"/>' +
      '<rect x="8" y="8" width="48" height="48" rx="5" fill="none" stroke="#8C6A3E" stroke-width="1.2" opacity="0.72"/>' +
      '<text x="32" y="42" text-anchor="middle" font-family="Noto Serif SC,Songti SC,serif" font-size="28" font-weight="700" fill="' + color + '">' + safeCh + '</text>' +
      '</svg>';
  }

  function resolveActorPortrait(name, expr, opts) {
    const charName = str(name, '同席客');
    const expression = str(expr, '微笑');
    const list = [];
    const seen = new Set();
    const pushUnique = (u) => {
      const s = str(u, '');
      if (!s || seen.has(s)) return;
      seen.add(s);
      list.push(s);
    };

    let hasDiffApi = false;
    try {
      const diffMod = (P && P.ChordDiff) || (typeof globalThis !== 'undefined' && globalThis.ChordDiff);
      if (diffMod && typeof diffMod.url === 'function') {
        hasDiffApi = true;
        const res = diffMod.url(charName, expression);
        if (typeof res === 'string') pushUnique(res);
        else if (res && typeof res === 'object') {
          pushUnique(res.primary);
          pushUnique(res.fallback);
        }
      }
    } catch (e) {}

    if (charName && charName !== '同席客') {
      pushUnique('/img/chord_diff/' + encodeURIComponent(charName) + '/' + encodeURIComponent(expression) + '.webp');
      if (expression !== '微笑') {
        pushUnique('/img/chord_diff/' + encodeURIComponent(charName) + '/' + encodeURIComponent('微笑') + '.webp');
      }
    }

    const archId = opts && opts.archetypeId ? opts.archetypeId : 'divine_awe';
    return {
      name: charName,
      expr: expression,
      primary: list[0] || '',
      candidates: list,
      sealChar: charName.charAt(0) || '客',
      sealSvg: buildSealSvg(charName, archId),
      hasDiffApi,
    };
  }

  function collectTableCompanions(sd, opts) {
    const o = opts || {};
    const heroName = str(sd && sd['主角'] && sd['主角']['姓名'], '');
    const map = {};

    const mergeActor = (rawName, data, sourceTag) => {
      const n = str(rawName, '');
      if (!n || (!o.includeHero && (n === '主角' || (heroName && n === heroName)))) return;
      const obj = (data && typeof data === 'object') ? data : {};
      if (!map[n]) {
        map[n] = Object.assign({ name: n, _sources: [sourceTag] }, obj);
      } else {
        const cur = map[n];
        const keys = Object.keys(obj);
        for (let i = 0; i < keys.length; i++) {
          const k = keys[i];
          if (cur[k] === undefined || cur[k] === '' || cur[k] === null) cur[k] = obj[k];
        }
        if (cur._sources.indexOf(sourceTag) < 0) cur._sources.push(sourceTag);
      }
    };

    const scanBucket = (bucket, tag) => {
      if (!bucket) return;
      if (Array.isArray(bucket)) {
        for (let i = 0; i < bucket.length; i++) {
          const item = bucket[i];
          if (typeof item === 'string') mergeActor(item, {}, tag);
          else if (item && typeof item === 'object') mergeActor(item.name || item['姓名'] || item['名称'], item, tag);
        }
      } else if (typeof bucket === 'object') {
        Object.keys(bucket).forEach((k) => mergeActor(k, bucket[k], tag));
      }
    };

    if (sd && typeof sd === 'object') {
      scanBucket(sd['在场角色'], 'present');
      scanBucket(sd['队伍'], 'team');
      scanBucket(sd['高天神原同席'], 'table');
      if (o.includeRoster) scanBucket(sd['角色列表'], 'roster');
    }

    const companions = Object.keys(map).map((name) => {
      const probed = resolveActorArchetype(map[name]);
      const portrait = resolveActorPortrait(name, '微笑', { archetypeId: probed.id });
      const sources = map[name]._sources || [];
      return {
        name,
        sources,
        inScene: sources.indexOf('present') >= 0 || sources.indexOf('table') >= 0,
        inTeam: sources.indexOf('team') >= 0,
        archetype: probed,
        portrait,
        bond: probed.bond,
        rankLv: probed.rankLv,
        isWardRole: probed.isWardRole,
        wardEligible: probed.wardEligible,
      };
    });

    companions.sort((a, b) => {
      if (a.inScene !== b.inScene) return a.inScene ? -1 : 1;
      if (b.bond !== a.bond) return b.bond - a.bond;
      return b.rankLv - a.rankLv;
    });

    const wardCandidates = companions.filter((c) => c.wardEligible).sort((a, b) => {
      if (a.isWardRole !== b.isWardRole) return a.isWardRole ? -1 : 1;
      return b.bond - a.bond;
    });

    return {
      companions,
      primary: companions[0] || null,
      wardCandidates,
      count: companions.length,
    };
  }

  const api = {
    MAX_EROSION_REDUCE,
    MAX_MULT_BONUS,
    MAX_WARD_USES,
    un,
    parseRankLv,
    resolveActorArchetype,
    registerArchetypeRule,
    createSessionTracker,
    clampActorModifiers,
    evaluateActorNode,
    collectTableCompanions,
    resolveActorPortrait,
    buildSealSvg,
    listArchetypes: () => Object.keys(ARCHETYPES).map((id) => ({
      id,
      label: ARCHETYPES[id].label,
      badge: ARCHETYPES[id].badge,
    })),
    listNodes: () => Object.keys(NODE_SCRIPTS),
  };

  try { P.ChordGaotianActors = api; } catch (e) {}
  return api;
})();

    /* >>> MODULE: 05_boot_and_lifecycle.js >>> */
    /* =====================================================================
       05_boot_and_lifecycle.js —— 高天神原区生命周期总入口
       职责：
       1) 通过 P.ChordHost.use(host => ...) 幂等挂载全量高天子模块
          （01 样式 / 02 音频 / 02b 演出卡 / 03 大本营与小手机 /
            04 战盘插件包 / 04b 三页签悬浮交互台 / 04c 角色探针），
          任意子模块缺失均安全判空不报错。
       2) 实时感知当前大区与 CHAT_CHANGED：非高天区自动隐藏悬浮胶囊并
          触发未结百物语安全退押金回调；离区/切档执行 P.__njGaotianDistrictCleanup()
          彻底释放 DOM、定时器、观察器与 AudioContext，并调用 unusePack("gaotian")。
       3) 联动全局流式生成态锁定交互按钮，防止写入竞态。
       ===================================================================== */
    const GT_LC_GM_PRESET_ID = 'gaotian_oumagatoki_event';
    const GT_LC_PACK_ID = 'gaotian';
    const GT_LC_DOM_CLEANUP_IDS = Object.freeze([
      'nj-gaotian-core-style',
      'nj-gt-cards-fallback-css',
      'chord-theme-gaotian',
      'nj-gt-desk-fab',
      'nj-gt-desk-mask',
      'nj-gt-desk-modal',
      'nj-gt-desk-drawer',
      'nj-gt-toast',
      'nj-gt-phone-style',
    ]);

    let _gtLifecycleHost = null;
    let _gtLifecycleCleaned = false;
    let _gtLastInDistrict = null;
    let _gtStreamLockedUi = false;
    let _gtDistrictPollTimer = null;
    const _gtTrackedTimers = new Set();
    const _gtTrackedIntervals = new Set();
    const _gtTrackedObservers = new Set();
    const _gtBoundEvents = [];
    const _gtBoundDomListeners = [];
    const _gtRefundHooks = new Set();

    function _gtSafeCall(fn) {
      if (typeof fn !== 'function') return undefined;
      try {
        return fn.apply(null, Array.prototype.slice.call(arguments, 1));
      } catch (e) {
        return undefined;
      }
    }

    function _gtGetHostRoot() {
      if (typeof P !== 'undefined' && P) return P;
      try { if (window.top && window.top.document && window.top.document.body) return window.top; } catch (e) {}
      try { if (window.parent && window.parent.document && window.parent.document.body) return window.parent; } catch (e) {}
      return typeof window !== 'undefined' ? window : globalThis;
    }

    function _gtGetDoc() {
      if (typeof doc !== 'undefined' && doc) return doc;
      const root = _gtGetHostRoot();
      return (root && root.document) || (typeof document !== 'undefined' ? document : null);
    }

    function _gtSetTimeout(fn, ms) {
      const root = _gtGetHostRoot();
      const setT = (root && root.setTimeout) || setTimeout;
      const id = setT(() => {
        _gtTrackedTimers.delete(id);
        _gtSafeCall(fn);
      }, ms);
      _gtTrackedTimers.add(id);
      return id;
    }

    function _gtSetInterval(fn, ms) {
      const root = _gtGetHostRoot();
      const setI = (root && root.setInterval) || setInterval;
      const id = setI(() => _gtSafeCall(fn), ms);
      _gtTrackedIntervals.add(id);
      return id;
    }

    function _gtRemoveAllById(id) {
      const d = _gtGetDoc();
      const root = _gtGetHostRoot();
      if (!d || !id) return;
      if (root && typeof root.__njRemoveAllById === 'function') {
        _gtSafeCall(root.__njRemoveAllById, d, id);
        return;
      }
      try {
        if (typeof d.querySelectorAll === 'function') {
          const list = d.querySelectorAll('#' + id);
          for (let i = 0; i < list.length; i++) {
            try { list[i].remove(); } catch (e) {}
          }
        }
      } catch (e) {}
      try {
        let node = typeof d.getElementById === 'function' ? d.getElementById(id) : null;
        let guard = 0;
        while (node && guard++ < 10) {
          if (typeof node.remove === 'function') node.remove();
          else if (node.parentNode) node.parentNode.removeChild(node);
          node = typeof d.getElementById === 'function' ? d.getElementById(id) : null;
        }
      } catch (e) {}
    }

    function _gtReadLatestStat(h) {
      const activeHost = h || _gtLifecycleHost;
      try {
        if (activeHost && activeHost.mvu && typeof activeHost.mvu.readLatest === 'function') {
          const sd = activeHost.mvu.readLatest();
          if (sd && typeof sd === 'object') return sd;
        }
      } catch (e) {}
      try {
        const root = _gtGetHostRoot();
        if (root && root.ChordHost && root.ChordHost.mvu && typeof root.ChordHost.mvu.readLatest === 'function') {
          const sd = root.ChordHost.mvu.readLatest();
          if (sd && typeof sd === 'object') return sd;
        }
      } catch (e) {}
      return null;
    }

    function _gtIsSingleGaotianProfile() {
      try {
        const root = _gtGetHostRoot();
        const prof = (root && root.ChordProfile && typeof root.ChordProfile === 'object') ? root.ChordProfile : null;
        if (!prof) return false;
        if (String(prof.id || '').trim() === 'gaotian') return true;
        if (prof.overrides && String(prof.overrides.default_district || '').indexOf('高天神原') >= 0) return true;
        if (Array.isArray(prof.districts) && prof.districts.length === 1 && String(prof.districts[0] || '').indexOf('高天神原') >= 0) return true;
      } catch (e) {}
      return false;
    }

    function _gtDetectInDistrict(sdOrDistrict) {
      if (typeof sdOrDistrict === 'string') {
        const s = sdOrDistrict.trim();
        if (!s && _gtIsSingleGaotianProfile()) return true;
        return /高天神原|高天原/.test(s);
      }
      const root = _gtGetHostRoot();
      const sd = sdOrDistrict || _gtReadLatestStat();
      if (!sd) return _gtIsSingleGaotianProfile();
      const w = (sd && sd['世界']) || {};
      const cur = String(w['当前大区'] || w['大区'] || '');
      const loc = String(w['具体地点'] || w['地点'] || '');
      if (!cur && !loc && _gtIsSingleGaotianProfile()) return true;
      if (typeof isInGaotianDistrict === 'function') {
        return Boolean(isInGaotianDistrict(sd));
      }
      if (root && root.ChordGaotianState && typeof root.ChordGaotianState.isInGaotianDistrict === 'function') {
        return Boolean(root.ChordGaotianState.isInGaotianDistrict(sd));
      }
      return cur.indexOf('高天神原') >= 0 || loc.indexOf('高天神原') >= 0;
    }

    function _gtIsOwnCard() {
      const root = _gtGetHostRoot();
      if (root && root.ChordHost && typeof root.ChordHost.isOwnCard === 'function') {
        try { return Boolean(root.ChordHost.isOwnCard()); } catch (e) {}
      }
      if (root && typeof root.__njIsCurrentCardOwned === 'function') {
        try { return Boolean(root.__njIsCurrentCardOwned()); } catch (e) {}
      }
      try {
        const cfg = root && root.__njCardOwnerConfig;
        const prof = (root && root.ChordProfile && typeof root.ChordProfile === 'object') ? root.ChordProfile : null;
        const names = [];
        if (cfg && Array.isArray(cfg.cardNames)) cfg.cardNames.forEach(n => { const s = String(n || '').trim(); if (s) names.push(s); });
        const profAllowed = prof && (prof.allowedCards != null ? prof.allowedCards : prof.allowed_cards);
        if (profAllowed != null) {
          const raw = Array.isArray(profAllowed) ? profAllowed : String(profAllowed).split(/[,，]/);
          raw.forEach(n => { const s = String(n || '').trim(); if (s && !names.includes(s)) names.push(s); });
        }
        if (prof && (prof.card_name || prof.name)) {
          const pn = String(prof.card_name || prof.name).trim();
          if (pn && !names.includes(pn)) names.push(pn);
        }
        if (!names.length) return true;
        if (names.some(k => k === '*' || k.toLowerCase() === 'all')) return true;
        const st = root && root.SillyTavern;
        if (!st || typeof st.getContext !== 'function') return true;
        const ctx = st.getContext();
        if (!ctx || typeof ctx !== 'object') return true;
        const ch = (Array.isArray(ctx.characters) && ctx.characterId != null) ? ctx.characters[ctx.characterId] : null;
        const cands = [ch && ch.name, ch && ch.avatar && String(ch.avatar).replace(/\.[^.]+$/, ''), ctx.name2].filter(Boolean);
        if (!cands.length) return !(('characterId' in ctx || 'characters' in ctx) && ctx.characterId == null && !ctx.groupId);
        return cands.some(c => names.some(k => String(c).indexOf(k) >= 0));
      } catch (e) {
        return true;
      }
    }

    function _gtCallBattlePack(action, packId) {
      const root = _gtGetHostRoot();
      const targets = [
        root && root.ChordHost25D,
        root && root.ChordHostFacade25D,
        root && root.ChordBattleEngine,
        _gtLifecycleHost && _gtLifecycleHost.battle,
        _gtLifecycleHost && _gtLifecycleHost.board,
        root && root.ChordBattleBoard,
        root && root.ChordBoard,
        root && root.ChordBattle,
        root && root.ChordGaotianBattle,
      ];
      const arg = (action === 'usePack' && packId === GT_LC_PACK_ID && typeof buildGaotianPackDef === 'function')
        ? buildGaotianPackDef()
        : packId;
      const seen = new Set();
      let invoked = 0;
      for (let i = 0; i < targets.length; i++) {
        const t = targets[i];
        const key = (t && t.zones) || t;
        if (t && typeof t[action] === 'function' && !seen.has(key)) {
          seen.add(key);
          _gtSafeCall(() => t[action](arg));
          invoked += 1;
        }
      }
      return invoked;
    }

    function _gtFlushDepositRefunds(reason) {
      const root = _gtGetHostRoot();
      _gtRefundHooks.forEach(fn => _gtSafeCall(fn, reason));
      if (root && root.ChordGaotianDesk && typeof root.ChordGaotianDesk.refundActiveSession === 'function') {
        _gtSafeCall(() => root.ChordGaotianDesk.refundActiveSession(reason));
      }
    }

    function _gtSetFabVisible(visible) {
      const d = _gtGetDoc();
      const root = _gtGetHostRoot();
      if (root && root.ChordGaotianDesk) {
        if (typeof root.ChordGaotianDesk.setVisible === 'function') {
          _gtSafeCall(() => root.ChordGaotianDesk.setVisible(Boolean(visible)));
        }
        if (!visible && typeof root.ChordGaotianDesk.close === 'function') {
          _gtSafeCall(() => root.ChordGaotianDesk.close({ reason: 'leave_district' }));
        }
      }
      if (!d) return;
      const fabSelectors = ['#nj-gt-desk-fab', '[data-gt-fab="1"]', '.nj-gt-desk-fab'];
      for (let i = 0; i < fabSelectors.length; i++) {
        try {
          if (typeof d.querySelectorAll !== 'function') break;
          const nodes = d.querySelectorAll(fabSelectors[i]);
          for (let j = 0; j < nodes.length; j++) {
            const el = nodes[j];
            if (!el) continue;
            if (el.style) el.style.display = visible ? '' : 'none';
            if (typeof el.setAttribute === 'function') {
              el.setAttribute('data-gt-hidden', visible ? '0' : '1');
              el.setAttribute('aria-hidden', visible ? 'false' : 'true');
            }
          }
        } catch (e) {}
      }
    }

    /* ----- 全局流式生成态联动锁按钮 ----- */
    function syncGaotianStreamingLock(locked) {
      const root = _gtGetHostRoot();
      const d = _gtGetDoc();
      const next = Boolean(locked);
      _gtStreamLockedUi = next;
      if (root) root.__njGaotianStreamingLocked = next;
      if (root && root.ChordGaotianDesk && typeof root.ChordGaotianDesk.setStreamingLocked === 'function') {
        _gtSafeCall(() => root.ChordGaotianDesk.setStreamingLocked(next));
      }
      if (!d || typeof d.querySelectorAll !== 'function') return next;
      try {
        const btns = d.querySelectorAll('[data-gt-lock-on-stream], .nj-gt-action-btn, .nj-gt-desk-btn');
        for (let i = 0; i < btns.length; i++) {
          const btn = btns[i];
          if (!btn) continue;
          if ('disabled' in btn) btn.disabled = next;
          if (typeof btn.setAttribute === 'function') {
            btn.setAttribute('data-gt-locked', next ? '1' : '0');
            btn.setAttribute('aria-busy', next ? 'true' : 'false');
          }
        }
      } catch (e) {}
      return next;
    }

    /* ----- 实时大区感知同步 ----- */
    function syncGaotianDistrictState(sdOrDistrict) {
      if (_gtLifecycleCleaned) return false;
      const inDist = _gtDetectInDistrict(sdOrDistrict);
      const prev = _gtLastInDistrict;
      _gtLastInDistrict = inDist;

      _gtSetFabVisible(inDist);

      const root = _gtGetHostRoot();
      if (inDist) {
        if (prev !== true) {
          _gtCallBattlePack('usePack', GT_LC_PACK_ID);
          if (typeof scanGaotianCards === 'function') _gtSafeCall(scanGaotianCards);
        }
        const sd = (sdOrDistrict && typeof sdOrDistrict === 'object') ? sdOrDistrict : _gtReadLatestStat();
        if (sd && root && root.ChordGaotianAudio && typeof root.ChordGaotianAudio.setMiasma === 'function') {
          const view = (typeof readGaotianView === 'function') ? readGaotianView(sd) : null;
          const miasma = view && view['神域'] ? Number(view['神域']['残污'] || 0) : 0;
          _gtSafeCall(() => root.ChordGaotianAudio.setMiasma(miasma));
        }
      } else {
        if (prev === true) {
          _gtFlushDepositRefunds('leave_district');
          _gtCallBattlePack('unusePack', GT_LC_PACK_ID);
          if (root && root.ChordGaotianAudio && typeof root.ChordGaotianAudio.fadeOutAndSuspend === 'function') {
            _gtSafeCall(() => root.ChordGaotianAudio.fadeOutAndSuspend(160));
          }
        } else {
          _gtCallBattlePack('unusePack', GT_LC_PACK_ID);
        }
      }
      return inDist;
    }

    /* ----- 幂等子模块挂载表 ----- */
    function mountGaotianSubmodules(activeHost) {
      const root = _gtGetHostRoot();
      const d = _gtGetDoc();
      const mounted = {};

      // 01 样式与主题注册
      if (typeof injectGaotianStyle === 'function') {
        _gtSafeCall(injectGaotianStyle, d);
        mounted.style = true;
      }
      if (typeof registerGaotianTheme === 'function') {
        _gtSafeCall(registerGaotianTheme, activeHost);
        mounted.theme = true;
      }

      // 02 拟音音频引擎
      if (root && root.ChordGaotianAudio) {
        mounted.audio = true;
      }

      // 02b 静态楼层演出卡
      if (typeof bootGaotianCards === 'function') {
        _gtSafeCall(bootGaotianCards);
        mounted.cards = true;
      } else if (root && root.ChordGaotianCards && typeof root.ChordGaotianCards.boot === 'function') {
        _gtSafeCall(() => root.ChordGaotianCards.boot());
        mounted.cards = true;
      }

      // 03 大本营与小手机
      if (typeof registerGaotianCamp === 'function') {
        _gtSafeCall(registerGaotianCamp, activeHost);
        mounted.camp = true;
      } else if (root && root.ChordGaotianCamp && typeof root.ChordGaotianCamp.mount === 'function') {
        _gtSafeCall(() => root.ChordGaotianCamp.mount(activeHost));
        mounted.camp = true;
      }
      if (typeof registerGaotianPhoneApp === 'function') {
        _gtSafeCall(registerGaotianPhoneApp, activeHost);
        mounted.phone = true;
      } else if (root && root.ChordGaotianPhone && typeof root.ChordGaotianPhone.mount === 'function') {
        _gtSafeCall(() => root.ChordGaotianPhone.mount(activeHost));
        mounted.phone = true;
      }

      // 04 战盘活地块插件包
      if (typeof registerGaotianBattle === 'function') {
        _gtSafeCall(registerGaotianBattle, activeHost);
        mounted.battle = true;
      } else if (root && root.ChordGaotianBattle && typeof root.ChordGaotianBattle.register === 'function') {
        _gtSafeCall(() => root.ChordGaotianBattle.register(activeHost));
        mounted.battle = true;
      }

      // 04b 三页签交互台悬浮胶囊
      if (typeof bootGaotianDesk === 'function') {
        _gtSafeCall(bootGaotianDesk, activeHost);
        mounted.desk = true;
      } else if (typeof mountGaotianDeskFab === 'function') {
        _gtSafeCall(mountGaotianDeskFab, activeHost);
        mounted.desk = true;
      } else if (root && root.ChordGaotianDesk && typeof root.ChordGaotianDesk.mount === 'function') {
        _gtSafeCall(() => root.ChordGaotianDesk.mount(activeHost));
        mounted.desk = true;
      }

      // 04c 角色倾向探针
      if (typeof bootGaotianCharProbe === 'function') {
        _gtSafeCall(bootGaotianCharProbe, activeHost);
        mounted.charProbe = true;
      } else if (root && root.ChordGaotianCharProbe && typeof root.ChordGaotianCharProbe.init === 'function') {
        _gtSafeCall(() => root.ChordGaotianCharProbe.init(activeHost));
        mounted.charProbe = true;
      }

      return mounted;
    }

    /* ----- 注册大区模块与 GM 预设 ----- */
    function registerGaotianHostBindings(activeHost) {
      if (!activeHost) return;
      const gmDef = {
        id: GT_LC_GM_PRESET_ID,
        icon: '⛩️',
        label: '高天逢魔异变',
        zone: '高天神原区',
        order: 61,
        dedupeKey: 'GM 导演·高天逢魔异变',
        description: '仅在高天神原区显示：一键触发百物语夜谈、逢魔戒严或亡灵急件异变',
        buildPrompt(ctx) {
          const seed = String((ctx && ctx.seed) || '').trim();
          const tail = seed ? ('（灵感种子：' + seed + '）') : '';
          return '【GM 导演·高天逢魔异变】请以 GM 身份在「高天神原区」安排 1 场百物语青灯怪谈、鸣神神社御签异兆或亡灵邮局未渡执念事件' + tail + '，结合当前愿力与昼夜时相展开。';
        },
      };
      if (activeHost.gm && typeof activeHost.gm.registerPreset === 'function') {
        _gtSafeCall(() => activeHost.gm.registerPreset(gmDef));
      } else {
        activeHost._pendingGm = Array.isArray(activeHost._pendingGm) ? activeHost._pendingGm : [];
        if (!activeHost._pendingGm.some(x => x && x.id === GT_LC_GM_PRESET_ID)) activeHost._pendingGm.push(gmDef);
      }

      const guardFn = (typeof applyGaotianGuard === 'function') ? applyGaotianGuard : null;
      const gtRegionDef = {
        id: GT_LC_PACK_ID,
        guardian: guardFn ? { id: 'gaotian_zone_guard', priority: 61, fn: guardFn } : undefined,
      };
      const applyGtRegion = (h) => {
        if (!h || typeof h.registerRegionModule !== 'function') return false;
        if (h._njGtRegionRegistered) return true;
        h._njGtRegionRegistered = true;
        _gtSafeCall(() => h.registerRegionModule('高天神原区', gtRegionDef));
        return true;
      };
      if (!applyGtRegion(activeHost)) {
        const root = _gtGetHostRoot();
        if (root) {
          root.__njHostPending = Array.isArray(root.__njHostPending) ? root.__njHostPending : [];
          root.__njHostPending.push(applyGtRegion);
        }
      }

      if (!Array.isArray(activeHost._migrations)) activeHost._migrations = [];
      if (!activeHost._migrations.some(m => m && m.ver === 'gaotian_contract_v1')) {
        activeHost._migrations.push({
          ver: 'gaotian_contract_v1',
          fn(sd) {
            if (!sd || !sd['区域机制'] || !sd['区域机制']['高天神原区']) return 0;
            if (typeof ensureGaotianState === 'function') ensureGaotianState(sd);
            return 1;
          },
        });
      }
    }

    /* ----- 事件绑定与清理工具 ----- */
    function _gtBindHostEvent(evBus, eventName, handler) {
      if (!evBus || typeof evBus.on !== 'function' || !eventName || typeof handler !== 'function') return;
      const ret = _gtSafeCall(() => evBus.on(eventName, handler));
      _gtBoundEvents.push({ bus: evBus, ev: eventName, fn: handler, handle: ret });
    }

    function _gtBindDomListener(target, type, fn, opts) {
      if (!target || typeof target.addEventListener !== 'function') return;
      _gtSafeCall(() => target.addEventListener(type, fn, opts));
      _gtBoundDomListeners.push({ target, type, fn, opts });
    }

    /* ----- 彻底卸载与热清理 P.__njGaotianDistrictCleanup() ----- */
    function cleanupGaotianDistrict() {
      if (_gtLifecycleCleaned) return;
      _gtLifecycleCleaned = true;
      const root = _gtGetHostRoot();
      const d = _gtGetDoc();

      // 1) 未结局退押金保护
      _gtFlushDepositRefunds('cleanup');

      // 2) 注销 GM 预设与战盘插件包
      if (_gtLifecycleHost && _gtLifecycleHost.gm && typeof _gtLifecycleHost.gm.unregisterPreset === 'function') {
        _gtSafeCall(() => _gtLifecycleHost.gm.unregisterPreset(GT_LC_GM_PRESET_ID));
      }
      _gtCallBattlePack('unusePack', GT_LC_PACK_ID);

      // 3) 逐一调用子模块清理钩子
      if (typeof unmountGaotianCards === 'function') _gtSafeCall(unmountGaotianCards);
      if (root && root.ChordGaotianCards && typeof root.ChordGaotianCards.unmount === 'function') {
        _gtSafeCall(() => root.ChordGaotianCards.unmount());
      }
      if (root && root.ChordGaotianDesk) {
        if (typeof root.ChordGaotianDesk.close === 'function') _gtSafeCall(() => root.ChordGaotianDesk.close({ reason: 'cleanup' }));
        if (typeof root.ChordGaotianDesk.unmount === 'function') _gtSafeCall(() => root.ChordGaotianDesk.unmount());
      }
      if (root && root.ChordGaotianCamp && typeof root.ChordGaotianCamp.unmount === 'function') {
        _gtSafeCall(() => root.ChordGaotianCamp.unmount());
      }
      if (root && root.ChordGaotianPhone && typeof root.ChordGaotianPhone.unmount === 'function') {
        _gtSafeCall(() => root.ChordGaotianPhone.unmount());
      }
      if (root && root.ChordGaotianCharProbe && typeof root.ChordGaotianCharProbe.unmount === 'function') {
        _gtSafeCall(() => root.ChordGaotianCharProbe.unmount());
      }
      if (root && root.ChordGaotianBattle && typeof root.ChordGaotianBattle.unmount === 'function') {
        _gtSafeCall(() => root.ChordGaotianBattle.unmount());
      }

      // 4) 释放 WebAudio 上下文与心跳定时器
      if (root && root.ChordGaotianAudio) {
        if (typeof root.ChordGaotianAudio.close === 'function') _gtSafeCall(() => root.ChordGaotianAudio.close());
        else if (typeof root.ChordGaotianAudio.fadeOutAndSuspend === 'function') _gtSafeCall(() => root.ChordGaotianAudio.fadeOutAndSuspend(120));
      }

      // 5) 清理全部高天 DOM 节点与样式表
      for (let i = 0; i < GT_LC_DOM_CLEANUP_IDS.length; i++) {
        _gtRemoveAllById(GT_LC_DOM_CLEANUP_IDS[i]);
      }
      if (d && typeof d.querySelectorAll === 'function') {
        try {
          const ephem = d.querySelectorAll('[data-gt-ephemeral="1"], [data-gt-fab="1"]');
          for (let i = 0; i < ephem.length; i++) {
            try { ephem[i].remove(); } catch (e) {}
          }
        } catch (e) {}
      }

      // 6) 清除所有定时器 / 间隔器 / 观察器
      const clrT = (root && root.clearTimeout) || clearTimeout;
      const clrI = (root && root.clearInterval) || clearInterval;
      if (_gtDistrictPollTimer) {
        _gtSafeCall(clrI, _gtDistrictPollTimer);
        _gtDistrictPollTimer = null;
      }
      _gtTrackedTimers.forEach(id => _gtSafeCall(clrT, id));
      _gtTrackedTimers.clear();
      _gtTrackedIntervals.forEach(id => _gtSafeCall(clrI, id));
      _gtTrackedIntervals.clear();
      _gtTrackedObservers.forEach(obs => _gtSafeCall(() => obs && obs.disconnect && obs.disconnect()));
      _gtTrackedObservers.clear();

      // 7) 解除事件总线与 DOM 监听器
      const offGlobal = (typeof eventRemoveListener === 'function') ? eventRemoveListener
        : (root && (root.eventRemoveListener || (root.TavernHelper && root.TavernHelper.eventRemoveListener)
          || root.eventOff || (root.TavernHelper && root.TavernHelper.eventOff)));
      while (_gtBoundEvents.length) {
        const item = _gtBoundEvents.pop();
        if (!item) continue;
        if (item.handle && typeof item.handle.stop === 'function') {
          _gtSafeCall(() => item.handle.stop());
        } else if (item.bus && typeof item.bus.off === 'function') {
          _gtSafeCall(() => item.bus.off(item.ev, item.fn));
        } else if (typeof offGlobal === 'function') {
          _gtSafeCall(() => offGlobal(item.ev, item.fn));
        }
      }
      while (_gtBoundDomListeners.length) {
        const l = _gtBoundDomListeners.pop();
        if (l && l.target && typeof l.target.removeEventListener === 'function') {
          _gtSafeCall(() => l.target.removeEventListener(l.type, l.fn, l.opts));
        }
      }

      _gtRefundHooks.clear();
      _gtLastInDistrict = null;
      _gtStreamLockedUi = false;
      try { if (_gtLifecycleHost) _gtLifecycleHost._njGtRegionRegistered = false; if (root && root.ChordHost) root.ChordHost._njGtRegionRegistered = false; } catch (e) {}
      if (root) {
        root.__njGaotianStreamingLocked = false;
        root.__njGaotianDistrictBooted = false;
        root.__njGaotianLifecycleReady = false;
        if (root.__njGaotianDistrictCleanup === cleanupGaotianDistrict) {
          root.__njGaotianDistrictCleanup = null;
        }
      }
    }

    /* ----- 生命周期总启动入口（幂等） ----- */
    function bootGaotianDistrict(hostOverride) {
      const root = _gtGetHostRoot();
      const activeHost = hostOverride || (typeof host !== 'undefined' ? host : null) || (root && root.ChordHost);
      if (!activeHost) return null;
      if (root && root.__njGaotianLifecycleReady && !_gtLifecycleCleaned) {
        syncGaotianDistrictState();
        return root.ChordGaotianLifecycle || null;
      }

      _gtLifecycleHost = activeHost;
      _gtLifecycleCleaned = false;
      _gtLastInDistrict = null;

      registerGaotianHostBindings(activeHost);
      const mounted = mountGaotianSubmodules(activeHost);

      const onChatChanged = () => {
        if (_gtLifecycleCleaned) return;
        if (!_gtIsOwnCard()) {
          cleanupGaotianDistrict();
          return;
        }
        _gtFlushDepositRefunds('chat_changed');
        const inDist = syncGaotianDistrictState();
        if (!inDist) _gtCallBattlePack('unusePack', GT_LC_PACK_ID);
      };

      const onStreamStart = () => syncGaotianStreamingLock(true);
      const onStreamEnd = () => {
        syncGaotianStreamingLock(false);
        if (typeof scanGaotianCards === 'function') _gtSafeCall(scanGaotianCards);
        syncGaotianDistrictState();
      };

      // 绑定 ChordHost 事件总线
      if (activeHost.events && typeof activeHost.events.on === 'function') {
        _gtBindHostEvent(activeHost.events, 'generation:started', onStreamStart);
        _gtBindHostEvent(activeHost.events, 'generation:ended', onStreamEnd);
        _gtBindHostEvent(activeHost.events, 'generation:stopped', onStreamEnd);
        _gtBindHostEvent(activeHost.events, 'chat:changed', onChatChanged);
        _gtBindHostEvent(activeHost.events, 'district:changed', (dist) => syncGaotianDistrictState(dist));
        _gtBindHostEvent(activeHost.events, 'mvu:updated', (sd) => syncGaotianDistrictState(sd));
      }

      // 绑定 SillyTavern tavern_events
      try {
        const te = (typeof tavern_events !== 'undefined' && tavern_events) || (root && root.tavern_events) || {};
        const evOn = (typeof eventOn === 'function' && eventOn)
          || (root && (root.eventOn || (root.TavernHelper && root.TavernHelper.eventOn)));
        if (typeof evOn === 'function') {
          if (te.CHAT_CHANGED) {
            const h = evOn(te.CHAT_CHANGED, onChatChanged);
            _gtBoundEvents.push({ bus: null, ev: te.CHAT_CHANGED, fn: onChatChanged, handle: h });
          }
          if (te.GENERATION_STARTED) {
            const h = evOn(te.GENERATION_STARTED, onStreamStart);
            _gtBoundEvents.push({ bus: null, ev: te.GENERATION_STARTED, fn: onStreamStart, handle: h });
          }
          if (te.GENERATION_ENDED) {
            const h = evOn(te.GENERATION_ENDED, onStreamEnd);
            _gtBoundEvents.push({ bus: null, ev: te.GENERATION_ENDED, fn: onStreamEnd, handle: h });
          }
          if (te.GENERATION_STOPPED) {
            const h = evOn(te.GENERATION_STOPPED, onStreamEnd);
            _gtBoundEvents.push({ bus: null, ev: te.GENERATION_STOPPED, fn: onStreamEnd, handle: h });
          }
          if (te.MESSAGE_RECEIVED) {
            const onMsg = () => {
              syncGaotianDistrictState();
              if (typeof scanGaotianCards === 'function') _gtSafeCall(scanGaotianCards);
            };
            const h = evOn(te.MESSAGE_RECEIVED, onMsg);
            _gtBoundEvents.push({ bus: null, ev: te.MESSAGE_RECEIVED, fn: onMsg, handle: h });
          }
        }
      } catch (e) {}

      // 页面卸载自动清理
      _gtBindDomListener(root, 'pagehide', cleanupGaotianDistrict);
      _gtBindDomListener(root, 'beforeunload', cleanupGaotianDistrict);

      // 低频大区状态兜底轮询（防止未派发事件时的离区残留）
      _gtDistrictPollTimer = _gtSetInterval(() => {
        if (!_gtLifecycleCleaned) syncGaotianDistrictState();
      }, 2500);

      if (root) {
        root.__njGaotianDistrictCleanup = cleanupGaotianDistrict;
        root.__njGaotianLifecycleReady = true;
        root.__njGaotianDistrictBooted = true;
      }
      const bindGtScope = (h) => {
        const createScopeFn = h && h.lifecycle && (h.lifecycle.createScope || h.lifecycle.scope);
        if (typeof createScopeFn !== 'function') return false;
        _gtSafeCall(() => {
          const sc = createScopeFn('gaotian_district_scope', { disposeOnChatChange: false });
          if (sc && typeof sc.addCleanup === 'function') sc.addCleanup(cleanupGaotianDistrict);
        });
        return true;
      };
      if (!bindGtScope(activeHost) && root) {
        root.__njHostPending = Array.isArray(root.__njHostPending) ? root.__njHostPending : [];
        root.__njHostPending.push(bindGtScope);
      }

      // 初始同步一次当前大区与流式锁状态
      syncGaotianStreamingLock(typeof isStreamingLocked === 'function' ? isStreamingLocked() : false);
      syncGaotianDistrictState();

      const api = Object.freeze({
        PACK_ID: GT_LC_PACK_ID,
        mounted,
        syncDistrict: syncGaotianDistrictState,
        syncStreamingLock: syncGaotianStreamingLock,
        isStreamingLocked: () => _gtStreamLockedUi || (typeof isStreamingLocked === 'function' && isStreamingLocked()),
        registerDepositRefundHook(fn) {
          if (typeof fn === 'function') _gtRefundHooks.add(fn);
          return () => _gtRefundHooks.delete(fn);
        },
        trackTimer: _gtSetTimeout,
        trackInterval: _gtSetInterval,
        trackObserver(obs) { if (obs) _gtTrackedObservers.add(obs); return obs; },
        cleanup: cleanupGaotianDistrict,
        reboot: () => bootGaotianDistrict(activeHost),
      });
      if (root) root.ChordGaotianLifecycle = api;
      return api;
    }

    // 独立加载时同样通过 P.ChordHost.use() 幂等挂载（合包态则由 FOOTER 调用 bootGaotianDistrict()）
    (() => {
      const root = _gtGetHostRoot();
      if (typeof host === 'undefined' && root && root.ChordHost && typeof root.ChordHost.use === 'function') {
        root.ChordHost.use(h => bootGaotianDistrict(h));
      }
    })();

    if (typeof bootGaotianDistrict === 'function') {
      bootGaotianDistrict();
    } else if (typeof bootGaotianCards === 'function') {
      bootGaotianCards();
    }
  });
})();
