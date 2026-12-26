// @chord-script name="诺亚悬浮坞 · 统一入口收纳" order=8 enabled=true info="将随身小手机、战斗引擎、诺亚剧院、留声机、在线更新 5 个核心入口整合为单一可拖拽吸边主控球 + 磁吸抽屉胶囊条，支持未读红标、更新金色提示点与声景/战斗状态聚合、留声机一键播停/切歌、内置轻量更新内容面板、闲置半缩边、位置锁定与全屏自动退避；停用后自动恢复各模块原生按钮"
(() => {
  'use strict';

  const P = (() => {
    try { if (window.top && window.top.document && window.top.document.documentElement) return window.top; } catch (_) {}
    try { if (window.parent && window.parent.document && window.parent.document.documentElement) return window.parent; } catch (_) {}
    return window;
  })();
  const doc = P.document;
  if (!doc || !doc.documentElement) return;

  // 若旧实例仍在，先幂等清理
  try {
    if (typeof P.__njDockCleanup === 'function') P.__njDockCleanup();
  } catch (_) {}

  const DOCK_VERSION = '1.1.0';
  const STYLE_ID = 'nj-dock-css';
  const ROOT_ID = 'nj-dock-root';
  const OTA_FALLBACK_ID = 'nj-dock-ota-fallback';
  const OTA_CORE_EVENTS = ['ota:badge', 'ota:check', 'ota:status', 'ota:safe_mode'];
  const PREFS_KEY = 'nj_dock_prefs_v1';
  const GLOBAL_FX_OFF_KEY = 'nj_global_fx_off';
  const DEFAULT_CARD_NAMES = ['诺亚和弦', '诺亚世界', '极乐霓虹界'];
  const CARD_ALLOW_RE = /诺亚和弦|诺亚世界|极乐霓虹界|Noah\s*Chord|天穹重奏/i;
  const DRAG_THRESHOLD = 6;
  const IDLE_PEEK_MS = 3600;

  const DEFAULT_PREFS = {
    side: 'right',    // 'right' | 'left'
    yRatio: 0.68,     // 垂直相对位置 (0.06 ~ 0.88)
    locked: false,    // 位置锁定防误拖
    autoPeek: true    // 闲置半隐藏缩边
  };

  // =========================================================================
  // 1. 宿主校验与工具函数
  // =========================================================================
  function getAllowedCardNames() {
    const out = [];
    const pushName = v => {
      const s = String(v || '').trim();
      if (s && out.indexOf(s) < 0) out.push(s);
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
    } catch (_) {}
    try {
      if (typeof P.__njGetAllowedCardNames === 'function') pushList(P.__njGetAllowedCardNames());
      else if (P.__njCardOwnerConfig && Array.isArray(P.__njCardOwnerConfig.cardNames)) pushList(P.__njCardOwnerConfig.cardNames);
    } catch (_) {}
    DEFAULT_CARD_NAMES.forEach(pushName);
    return out;
  }

  function isOwnCard() {
    try {
      const ctx = P.SillyTavern && typeof P.SillyTavern.getContext === 'function'
        ? P.SillyTavern.getContext() : null;
      if (ctx && typeof ctx === 'object') {
        const ch = (Array.isArray(ctx.characters) && ctx.characterId != null)
          ? ctx.characters[ctx.characterId]
          : ((Array.isArray(P.characters) && P.this_chid != null) ? P.characters[P.this_chid] : null);
        const cands = [];
        if (ch && ch.name) cands.push(String(ch.name));
        if (ch && ch.avatar) cands.push(String(ch.avatar).replace(/\.[^.]+$/, ''));
        if (ctx.name2) cands.push(String(ctx.name2));
        if (ctx.groupId && Array.isArray(ctx.groups)) {
          const grp = ctx.groups.find(g => g && String(g.id) === String(ctx.groupId));
          if (grp && Array.isArray(grp.members)) {
            grp.members.forEach(m => { if (m) cands.push(String(m).replace(/\.[^.]+$/, '')); });
          }
        }
        if (!cands.length) return false;
        const names = getAllowedCardNames();
        if (names.some(k => { const lk = k.toLowerCase(); return lk === '*' || lk === 'all'; })) return true;
        return cands.some(c => names.some(k => c === k || c.indexOf(k) >= 0) || CARD_ALLOW_RE.test(c));
      }
      if (P.ChordHost && typeof P.ChordHost.isOwnCard === 'function') {
        return Boolean(P.ChordHost.isOwnCard());
      }
      if (typeof P.__njIsCurrentCardOwned === 'function') {
        return Boolean(P.__njIsCurrentCardOwned());
      }
      if (!P.SillyTavern) return true;
    } catch (_) {}
    return false;
  }

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function readGlobalFxOff() {
    try {
      return P.localStorage.getItem(GLOBAL_FX_OFF_KEY) === '1';
    } catch (_) {
      return false;
    }
  }

  function loadPrefs() {
    try {
      const raw = P.localStorage.getItem(PREFS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          return {
            side: parsed.side === 'left' ? 'left' : 'right',
            yRatio: Number.isFinite(Number(parsed.yRatio)) ? clamp(Number(parsed.yRatio), 0.06, 0.88) : DEFAULT_PREFS.yRatio,
            locked: Boolean(parsed.locked),
            autoPeek: parsed.autoPeek !== false
          };
        }
      }
    } catch (_) {}
    return Object.assign({}, DEFAULT_PREFS);
  }

  function savePrefs() {
    try {
      P.localStorage.setItem(PREFS_KEY, JSON.stringify({
        side: state.prefs.side,
        yRatio: Number(state.prefs.yRatio.toFixed(4)),
        locked: Boolean(state.prefs.locked),
        autoPeek: Boolean(state.prefs.autoPeek)
      }));
    } catch (_) {}
  }

  function getViewport() {
    const vv = P.visualViewport || null;
    const w = Math.max(280, Math.round((vv && vv.width) || P.innerWidth || doc.documentElement.clientWidth || 1280));
    const h = Math.max(360, Math.round((vv && vv.height) || P.innerHeight || doc.documentElement.clientHeight || 720));
    const top = Math.max(0, Math.round((vv && vv.offsetTop) || 0));
    const left = Math.max(0, Math.round((vv && vv.offsetLeft) || 0));
    return { w, h, top, left, isMobile: w <= 640 };
  }

  function removeElById(id) {
    try {
      const nodes = doc.querySelectorAll('#' + id);
      nodes.forEach((n) => n.remove());
    } catch (_) {}
  }

  function escHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function isVisibleOverlay(el, hiddenClass) {
    if (!el || !el.isConnected) return false;
    if (el.hidden) return false;
    if (hiddenClass && el.classList && el.classList.contains(hiddenClass)) return false;
    if (el.style && (el.style.display === 'none' || el.style.visibility === 'hidden')) return false;
    if (el.dataset && el.dataset.battleSuspended === '1') return false;
    try {
      const cs = P.getComputedStyle ? P.getComputedStyle(el) : null;
      if (cs && (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) === 0 || cs.pointerEvents === 'none')) return false;
      const r = el.getBoundingClientRect ? el.getBoundingClientRect() : null;
      if (r && (r.width <= 0 || r.height <= 0)) return false;
    } catch (_) {}
    return true;
  }

  function hasVisibleChordModal() {
    try {
      const masks = doc.querySelectorAll('.chord-modal-mask');
      for (let i = 0; i < masks.length; i++) {
        if (isVisibleOverlay(masks[i])) return true;
      }
    } catch (_) {}
    return false;
  }

  function isAnySuppressedFast() {
    if (P && P.__njBattleOpen) return true;
    if (doc && doc.documentElement && doc.documentElement.dataset && doc.documentElement.dataset.njBattleActive === '1') return true;
    return Boolean(
      isVisibleOverlay(doc.getElementById('nj-phone-shell'), 'njp-hidden') ||
      isVisibleOverlay(doc.getElementById('nj-theater-overlay'), 'nj-hidden') ||
      isVisibleOverlay(doc.getElementById('nj-camp-overlay'), 'nj-hidden') ||
      isVisibleOverlay(doc.getElementById('nj25d-battle-overlay')) ||
      isVisibleOverlay(doc.getElementById('phx-wb-root')) ||
      isVisibleOverlay(doc.getElementById('nj-battle-overlay'), 'nj-hidden') ||
      isVisibleOverlay(doc.getElementById('njb-engine-panel'), 'nj-hidden') ||
      isVisibleOverlay(doc.getElementById('nj-bgm-modal'), 'nj-bgm-hidden') ||
      isVisibleOverlay(doc.getElementById('nj-char-studio-overlay'), 'nj-hidden') ||
      isVisibleOverlay(doc.getElementById('nj-workshop-overlay'), 'nj-hidden') ||
      isVisibleOverlay(doc.getElementById(OTA_FALLBACK_ID)) ||
      isVisibleOverlay(doc.getElementById('chord-diff-zoom')) ||
      hasVisibleChordModal()
    );
  }

  // =========================================================================
  // 2. SVG 矢量图标（统一纤细鎏金风格）
  // =========================================================================
  const SVG = {
    hub: '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.2L14.4 9.6L20.8 12L14.4 14.4L12 20.8L9.6 14.4L3.2 12L9.6 9.6Z"/><circle cx="12" cy="12" r="2.2" fill="currentColor" stroke="none"/></svg>',
    close: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6L18 18M18 6L6 18"/></svg>',
    phone: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M10.5 18.2h3"/></svg>',
    battle: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.5 4.5L19.5 4.5L19.5 9.5L10.5 18.5L5.5 13.5Z"/><path d="M5 19L8.5 15.5"/><path d="M11 7.5L16.5 13"/></svg>',
    theater: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3 9h18M8 5v4M16 5v4"/><path d="M10 12.2l4 2.3-4 2.3z" fill="currentColor" stroke="none"/></svg>',
    bgm: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="2.6"/><path d="M12 6.8a5.2 5.2 0 0 1 4.5 2.6"/></svg>',
    charStudio: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="10" cy="8.2" r="3.4"/><path d="M4.2 19.2c.6-3.4 2.9-5.4 5.8-5.4s5.2 2 5.8 5.4"/><path d="M18.2 4.2l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z" fill="currentColor" stroke="none"/></svg>',
    workshop: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.2L19.5 7.5v9L12 20.8L4.5 16.5v-9Z"/><path d="M12 12l7.5-4.5M12 12v8.8M12 12L4.5 7.5"/><circle cx="12" cy="7.6" r="1.2" fill="currentColor" stroke="none"/></svg>',
    update: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.8 18.2H5.6a4 4 0 0 1-.5-7.95A5.8 5.8 0 0 1 16.4 8.6a3.8 3.8 0 0 1 2 7.25"/><path d="M12 11.2v7.6"/><path d="M9.2 16.1L12 18.9l2.8-2.8"/></svg>',
    gear: '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M12 2.8v2.4M12 18.8v2.4M4.9 4.9l1.7 1.7M17.4 17.4l1.7 1.7M2.8 12h2.4M18.8 12h2.4M4.9 19.1l1.7-1.7M17.4 6.6l1.7-1.7"/></svg>',
    play: '<svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor" aria-hidden="true"><path d="M7 5.2L19 12L7 18.8Z"/></svg>',
    pause: '<svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4.2" height="14" rx="1"/><rect x="13.8" y="5" width="4.2" height="14" rx="1"/></svg>',
    next: '<svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor" aria-hidden="true"><path d="M5 5.5L14.5 12L5 18.5Z"/><rect x="16" y="5.5" width="2.6" height="13" rx="0.8"/></svg>'
  };

  // =========================================================================
  // 3. 运行状态与可插拔注册表
  // =========================================================================
  const state = {
    cleaned: false,
    open: false,
    peeking: false,
    dragging: false,
    suppressed: false,
    prefs: loadPrefs(),
    lastSnapSig: '',
    customItems: new Map(), // 外部通过 P.NoahDock.register() 注入的扩展项
    live: {
      phoneUnread: 0,
      phoneBadgeText: '',
      battleMode: 'idle', // 'idle' | 'ready' | 'live'
      battleAvailable: false,
      phoneAvailable: false,
      theaterAvailable: false,
      bgmAvailable: false,
      bgmPlaying: false,
      bgmDucked: false,
      bgmTitle: '',
      charStudioAvailable: false,
      workshopAvailable: false,
      workshopAuthAvailable: false,
      workshopAuthVerified: false,
      workshopAuthProvider: '',
      otaHasUpdate: false,
      otaSafeMode: false,
      otaReadyToReload: false,
      otaCount: 0,
      otaCurrentVersion: '',
      otaLatestVersion: '',
      otaStatusText: '',
      otaPlainNotes: [],
      otaBusy: false,
      launcherItems: [],
      launcherSig: ''
    },
    otaFallbackOpen: false
  };

  let rootEl = null;
  let orbEl = null;
  let drawerEl = null;
  let otaFallbackEl = null;
  let idleTimer = 0;
  let pollTimer = 0;
  let resizeTimer = 0;
  let suppressClickUntil = 0;
  let otaCoreBoundRef = null;
  const _otaUnsubs = [];
  const _boundTavernEvents = [];

  // =========================================================================
  // 4. 样式注入（严格零高耗滤镜与毛玻璃 / 挂载于 documentElement）
  // =========================================================================
  function injectStyles() {
    removeElById(STYLE_ID);
    const st = doc.createElement('style');
    st.id = STYLE_ID;
    st.textContent = `
/* 收纳坞生效时统一接管核心悬浮入口与宿主玩法坞（停用脚本即刻恢复） */
html[data-nj-dock="1"] #nj-phone-fab,
html[data-nj-dock="1"] #njb-engine-dock,
html[data-nj-dock="1"] #nj-theater-fab,
html[data-nj-dock="1"] #nj-bgm-pill,
html[data-nj-dock="1"] #chord-game-dock {
  display: none !important;
}

#${ROOT_ID}, #${ROOT_ID} * {
  box-sizing: border-box;
  font-family: "PingFang SC", "Noto Sans SC", "Microsoft YaHei", system-ui, -apple-system, sans-serif;
}

#${ROOT_ID} {
  position: fixed;
  z-index: 99982;
  left: 0;
  top: 0;
  width: 46px;
  height: 46px;
  pointer-events: none;
  user-select: none;
  -webkit-user-select: none;
  transition: opacity 0.2s ease;
}
#${ROOT_ID}[data-snapping="1"] {
  transition: left 0.24s cubic-bezier(0.22, 1, 0.36, 1), top 0.24s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.2s ease;
}
#${ROOT_ID}[data-dragging="1"] {
  transition: none !important;
}
#${ROOT_ID}[data-suppressed="1"] {
  opacity: 0 !important;
  pointer-events: none !important;
  visibility: hidden !important;
}
#${ROOT_ID}[data-fx-off="1"],
#${ROOT_ID}[data-fx-off="1"] * {
  transition: none !important;
  animation: none !important;
}

/* 主控悬浮球 */
#${ROOT_ID} .njd-orb {
  position: relative;
  width: 46px;
  height: 46px;
  padding: 0;
  margin: 0;
  border-radius: 50%;
  border: 1.5px solid rgba(212, 175, 99, 0.74);
  background: linear-gradient(145deg, #1d2d4c 0%, #111b30 62%, #0a101f 100%);
  color: #f6e7c1;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.46), inset 0 1px 0 rgba(255, 244, 214, 0.22);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: grab;
  pointer-events: auto;
  touch-action: none;
  outline: none;
  transition: transform 0.22s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.22s ease, border-color 0.18s ease, box-shadow 0.18s ease;
}
#${ROOT_ID}[data-locked="1"] .njd-orb {
  cursor: pointer;
}
#${ROOT_ID}[data-dragging="1"] .njd-orb {
  cursor: grabbing;
  box-shadow: 0 10px 28px rgba(0, 0, 0, 0.6), 0 0 0 2px rgba(212, 175, 99, 0.56);
}
#${ROOT_ID} .njd-orb:hover {
  border-color: #f3d58d;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.52), 0 0 0 1.5px rgba(243, 213, 141, 0.42);
}
#${ROOT_ID}[data-battle="live"] .njd-orb,
#${ROOT_ID}[data-battle="ready"] .njd-orb {
  border-color: rgba(239, 68, 68, 0.86);
  box-shadow: 0 6px 20px rgba(185, 28, 28, 0.42), 0 0 0 1.5px rgba(212, 175, 99, 0.45);
}

/* 闲置贴边半缩隐 */
#${ROOT_ID}[data-peek="1"][data-side="right"]:not([data-open="1"]):not([data-dragging="1"]) .njd-orb {
  transform: translateX(18px);
  opacity: 0.74;
}
#${ROOT_ID}[data-peek="1"][data-side="left"]:not([data-open="1"]):not([data-dragging="1"]) .njd-orb {
  transform: translateX(-18px);
  opacity: 0.74;
}
#${ROOT_ID}[data-peek="1"] .njd-orb:hover {
  transform: translateX(0) !important;
  opacity: 1 !important;
}

#${ROOT_ID} .njd-orb-ic {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.2s ease;
}
#${ROOT_ID}[data-open="1"] .njd-orb-ic {
  transform: rotate(90deg);
}

/* 聚合未读红标 */
#${ROOT_ID} .njd-orb-badge {
  position: absolute;
  top: -4px;
  right: -4px;
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  border-radius: 999px;
  background: #c53030;
  border: 1.5px solid #0d1424;
  color: #ffffff;
  font-size: 10px;
  font-weight: 800;
  line-height: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.36);
}
#${ROOT_ID}[data-side="right"][data-peek="1"]:not([data-open="1"]) .njd-orb-badge {
  right: auto;
  left: -4px;
}
#${ROOT_ID} .njd-orb-badge[hidden] {
  display: none !important;
}

/* 聚合状态微灯（战斗红 / 留声机金绿） */
#${ROOT_ID} .njd-orb-dot {
  position: absolute;
  bottom: 1px;
  right: 1px;
  width: 9px;
  height: 9px;
  border-radius: 50%;
  border: 1.5px solid #0d1424;
  background: transparent;
  display: none;
  pointer-events: none;
}
#${ROOT_ID}[data-side="right"][data-peek="1"]:not([data-open="1"]) .njd-orb-dot {
  right: auto;
  left: 1px;
}
#${ROOT_ID}[data-bgm="playing"] .njd-orb-dot {
  display: block;
  background: #22c55e;
}
#${ROOT_ID}[data-bgm="ducked"] .njd-orb-dot {
  display: block;
  background: #f59e0b;
}
#${ROOT_ID}[data-battle="ready"] .njd-orb-dot,
#${ROOT_ID}[data-battle="live"] .njd-orb-dot {
  display: block;
  background: #ef4444;
}

/* 在线更新金色提示点（独立占位左上角，不覆盖小手机未读红标与战斗红灯） */
#${ROOT_ID} .njd-orb-update-dot {
  position: absolute;
  top: -1px;
  left: -1px;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  border: 1.5px solid #0d1424;
  background: radial-gradient(circle at 35% 35%, #fff8d1 0%, #f5c84c 55%, #c78818 100%);
  box-shadow: 0 0 8px rgba(245, 200, 76, 0.85), 0 0 0 1px rgba(255, 232, 160, 0.48);
  pointer-events: none;
  display: none;
}
#${ROOT_ID}[data-ota-alert="1"] .njd-orb-update-dot {
  display: block;
}
#${ROOT_ID}[data-ota-alert="1"] .njd-orb-update-dot[hidden] {
  display: none !important;
}
#${ROOT_ID}[data-side="left"][data-peek="1"]:not([data-open="1"]) .njd-orb-update-dot {
  top: 50%;
  left: auto;
  right: -3px;
  transform: translateY(-50%);
}
#${ROOT_ID}[data-side="right"][data-peek="1"]:not([data-open="1"]) .njd-orb-update-dot {
  top: 50%;
  left: -3px;
  right: auto;
  transform: translateY(-50%);
}
/* 防止 updater_ui.js 重复挂载外置圆点造成双点重叠 */
#${ROOT_ID} .njd-orb [data-nj-ota-dot="1"] {
  display: none !important;
}

/* 形态 A · 磁吸抽屉胶囊条 */
#${ROOT_ID} .njd-drawer {
  position: absolute;
  width: 232px;
  max-width: calc(100vw - 24px);
  max-height: min(72dvh, calc(100vh - 88px));
  overflow-y: auto;
  overscroll-behavior: contain;
  -webkit-overflow-scrolling: touch;
  border-radius: 15px;
  border: 1px solid rgba(212, 175, 99, 0.5);
  background: linear-gradient(165deg, #162239 0%, #0d1526 100%);
  color: #f4efe4;
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.58), inset 0 1px 0 rgba(255, 245, 220, 0.12);
  padding: 8px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  pointer-events: auto;
  opacity: 0;
  transform: scale(0.94);
  transition: opacity 0.18s ease, transform 0.2s cubic-bezier(0.22, 1, 0.36, 1);
}
#${ROOT_ID}[data-open="1"] .njd-drawer {
  opacity: 1;
  transform: scale(1);
}
#${ROOT_ID} .njd-drawer[hidden] {
  display: none !important;
}

/* 方向自适应：左/右吸边 + 上/下展开，零视口裁切 */
#${ROOT_ID}[data-side="right"] .njd-drawer {
  right: 54px;
  left: auto;
  transform-origin: right bottom;
}
#${ROOT_ID}[data-side="left"] .njd-drawer {
  left: 54px;
  right: auto;
  transform-origin: left bottom;
}
#${ROOT_ID}[data-valign="bottom"] .njd-drawer {
  bottom: 0;
  top: auto;
}
#${ROOT_ID}[data-valign="top"] .njd-drawer {
  top: 0;
  bottom: auto;
}
#${ROOT_ID}[data-side="right"][data-valign="top"] .njd-drawer {
  transform-origin: right top;
}
#${ROOT_ID}[data-side="left"][data-valign="top"] .njd-drawer {
  transform-origin: left top;
}

/* 抽屉顶栏 */
#${ROOT_ID} .njd-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  padding: 2px 4px 5px;
  border-bottom: 1px solid rgba(212, 175, 99, 0.2);
}
#${ROOT_ID} .njd-brand {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 11.5px;
  font-weight: 800;
  letter-spacing: 0.08em;
  color: #f0d797;
}
#${ROOT_ID} .njd-head-close {
  width: 22px;
  height: 22px;
  border-radius: 7px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: rgba(255, 255, 255, 0.05);
  color: #cbd5e1;
  font-size: 12px;
  line-height: 1;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0;
}
#${ROOT_ID} .njd-head-close:hover {
  border-color: rgba(212, 175, 99, 0.55);
  color: #fffbeb;
}

/* 入口胶囊行 */
#${ROOT_ID} .njd-list {
  display: flex;
  flex-direction: column;
  gap: 5px;
}
#${ROOT_ID} .njd-row {
  display: flex;
  align-items: stretch;
  gap: 5px;
}
#${ROOT_ID} .njd-main-btn {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 7px 9px;
  border-radius: 10px;
  border: 1px solid rgba(212, 175, 99, 0.22);
  background: rgba(255, 255, 255, 0.045);
  color: #f4efe4;
  text-align: left;
  cursor: pointer;
  transition: background 0.14s ease, border-color 0.14s ease, transform 0.12s ease;
}
#${ROOT_ID} .njd-main-btn:hover {
  background: rgba(212, 175, 99, 0.14);
  border-color: rgba(212, 175, 99, 0.62);
}
#${ROOT_ID} .njd-main-btn:active {
  transform: scale(0.985);
}
#${ROOT_ID} .njd-row[data-alert="1"] .njd-main-btn {
  border-color: rgba(239, 68, 68, 0.72);
  background: linear-gradient(135deg, rgba(153, 27, 27, 0.52), rgba(127, 29, 29, 0.34));
}
#${ROOT_ID} .njd-row[data-alert="1"] .njd-main-btn:hover {
  border-color: #f87171;
  background: linear-gradient(135deg, rgba(185, 28, 28, 0.68), rgba(127, 29, 29, 0.48));
}

#${ROOT_ID} .njd-ic {
  flex: 0 0 28px;
  width: 28px;
  height: 28px;
  border-radius: 8px;
  background: rgba(212, 175, 99, 0.13);
  border: 1px solid rgba(212, 175, 99, 0.3);
  color: #f3d58d;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
}
#${ROOT_ID} .njd-row[data-alert="1"] .njd-ic {
  background: rgba(239, 68, 68, 0.25);
  border-color: rgba(248, 113, 113, 0.65);
  color: #fecaca;
}
#${ROOT_ID} .njd-row[data-playing="1"] .njd-ic {
  background: rgba(34, 197, 94, 0.18);
  border-color: rgba(74, 222, 128, 0.52);
  color: #86efac;
}

#${ROOT_ID} .njd-meta {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 1px;
}
#${ROOT_ID} .njd-title {
  font-size: 12.5px;
  font-weight: 700;
  color: #faf5e8;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  line-height: 1.25;
}
#${ROOT_ID} .njd-sub {
  font-size: 10.5px;
  color: rgba(203, 213, 225, 0.78);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  line-height: 1.2;
}
#${ROOT_ID} .njd-badge {
  flex: 0 0 auto;
  min-width: 18px;
  height: 18px;
  padding: 0 6px;
  border-radius: 999px;
  background: #c53030;
  color: #ffffff;
  font-size: 10px;
  font-weight: 800;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
#${ROOT_ID} .njd-badge.is-gold {
  background: rgba(212, 175, 99, 0.24);
  border: 1px solid rgba(243, 213, 141, 0.72);
  color: #fde68a;
  gap: 4px;
}
#${ROOT_ID} .njd-badge.is-ok {
  background: rgba(34, 197, 94, 0.2);
  border: 1px solid rgba(74, 222, 128, 0.65);
  color: #86efac;
  gap: 4px;
}
#${ROOT_ID} .njd-row[data-ota-gold="1"] .njd-main-btn {
  border-color: rgba(243, 213, 141, 0.72);
  background: linear-gradient(135deg, rgba(212, 175, 99, 0.18), rgba(146, 108, 36, 0.12));
}
#${ROOT_ID} .njd-row[data-ota-gold="1"] .njd-main-btn:hover {
  border-color: #fde68a;
  background: linear-gradient(135deg, rgba(212, 175, 99, 0.28), rgba(146, 108, 36, 0.18));
}
#${ROOT_ID} .njd-row[data-ota-gold="1"] .njd-ic {
  background: rgba(245, 200, 76, 0.22);
  border-color: rgba(253, 230, 138, 0.72);
  color: #fef08a;
}
#${ROOT_ID} .njd-gold-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #f5c84c;
  box-shadow: 0 0 6px rgba(245, 200, 76, 0.85);
  flex: 0 0 6px;
}

/* 行内快捷副钮（如留声机播停/切歌、战斗引擎设置） */
#${ROOT_ID} .njd-sub-btn {
  flex: 0 0 30px;
  width: 30px;
  border-radius: 9px;
  border: 1px solid rgba(212, 175, 99, 0.26);
  background: rgba(255, 255, 255, 0.05);
  color: #e2e8f0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  padding: 0;
  transition: background 0.14s ease, border-color 0.14s ease, color 0.14s ease;
}
#${ROOT_ID} .njd-sub-btn:hover {
  background: rgba(212, 175, 99, 0.18);
  border-color: rgba(212, 175, 99, 0.68);
  color: #fef3c7;
}
#${ROOT_ID} .njd-sub-btn.is-on {
  background: rgba(34, 197, 94, 0.2);
  border-color: rgba(74, 222, 128, 0.62);
  color: #86efac;
}

/* 底部微工具条（锁定 / 缩边 / 复位） */
#${ROOT_ID} .njd-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 4px;
  padding-top: 5px;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
}
#${ROOT_ID} .njd-foot-btn {
  flex: 1 1 0;
  height: 24px;
  padding: 0 4px;
  border-radius: 7px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  background: rgba(255, 255, 255, 0.035);
  color: rgba(203, 213, 225, 0.84);
  font-size: 10.5px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 3px;
}
#${ROOT_ID} .njd-foot-btn:hover {
  border-color: rgba(212, 175, 99, 0.5);
  color: #fde68a;
}
#${ROOT_ID} .njd-foot-btn.is-active {
  border-color: rgba(212, 175, 99, 0.55);
  background: rgba(212, 175, 99, 0.14);
  color: #fde68a;
}

@media (max-width: 520px) {
  #${ROOT_ID} {
    width: 44px;
    height: 44px;
  }
  #${ROOT_ID} .njd-orb {
    width: 44px;
    height: 44px;
  }
  #${ROOT_ID} .njd-drawer {
    width: min(224px, calc(100vw - 68px));
  }
  #${ROOT_ID}[data-side="right"] .njd-drawer {
    right: 50px;
  }
  #${ROOT_ID}[data-side="left"] .njd-drawer {
    left: 50px;
  }
}

/* 悬浮坞内置轻量更新内容面板（#nj-dock-ota-fallback） */
#${OTA_FALLBACK_ID}, #${OTA_FALLBACK_ID} * {
  box-sizing: border-box;
  font-family: "PingFang SC", "Noto Sans SC", "Microsoft YaHei", system-ui, -apple-system, sans-serif;
}
#${OTA_FALLBACK_ID} {
  position: fixed;
  inset: 0;
  z-index: 99990;
  background: rgba(6, 10, 20, 0.72);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 12px;
}
#${OTA_FALLBACK_ID} .njd-ota-card {
  width: min(420px, calc(100vw - 24px));
  max-height: min(82dvh, calc(100vh - 28px));
  overflow-y: auto;
  overscroll-behavior: contain;
  border-radius: 16px;
  border: 1px solid rgba(212, 175, 99, 0.6);
  background: linear-gradient(168deg, #16233b 0%, #0c1424 100%);
  color: #f4efe4;
  box-shadow: 0 22px 54px rgba(0, 0, 0, 0.68), inset 0 1px 0 rgba(255, 245, 220, 0.14);
  padding: 14px 15px 15px;
  display: flex;
  flex-direction: column;
  gap: 11px;
}
#${OTA_FALLBACK_ID} .njd-ota-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding-bottom: 8px;
  border-bottom: 1px solid rgba(212, 175, 99, 0.22);
}
#${OTA_FALLBACK_ID} .njd-ota-title {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  font-size: 14px;
  font-weight: 800;
  letter-spacing: 0.04em;
  color: #f3d58d;
}
#${OTA_FALLBACK_ID} .njd-ota-close {
  width: 26px;
  height: 26px;
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  background: rgba(255, 255, 255, 0.05);
  color: #cbd5e1;
  font-size: 13px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0;
}
#${OTA_FALLBACK_ID} .njd-ota-close:hover {
  border-color: rgba(212, 175, 99, 0.6);
  color: #fffbeb;
}
#${OTA_FALLBACK_ID} .njd-ota-vers {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}
#${OTA_FALLBACK_ID} .njd-ota-ver-box {
  padding: 8px 10px;
  border-radius: 10px;
  border: 1px solid rgba(212, 175, 99, 0.22);
  background: rgba(255, 255, 255, 0.04);
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}
#${OTA_FALLBACK_ID} .njd-ota-ver-box.is-new {
  border-color: rgba(245, 200, 76, 0.62);
  background: rgba(212, 175, 99, 0.12);
}
#${OTA_FALLBACK_ID} .njd-ota-ver-k {
  font-size: 10.5px;
  color: rgba(203, 213, 225, 0.78);
}
#${OTA_FALLBACK_ID} .njd-ota-ver-v {
  font-size: 13px;
  font-weight: 800;
  color: #faf5e8;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
#${OTA_FALLBACK_ID} .njd-ota-ver-box.is-new .njd-ota-ver-v {
  color: #fde68a;
}
#${OTA_FALLBACK_ID} .njd-ota-safe-banner {
  padding: 8px 10px;
  border-radius: 10px;
  border: 1px solid rgba(245, 158, 11, 0.6);
  background: rgba(217, 119, 6, 0.16);
  color: #fde68a;
  font-size: 11.5px;
  line-height: 1.45;
}
#${OTA_FALLBACK_ID} .njd-ota-sec-title {
  font-size: 11.5px;
  font-weight: 700;
  color: #e8cfa0;
  margin-bottom: 5px;
}
#${OTA_FALLBACK_ID} .njd-ota-notes {
  margin: 0;
  padding: 9px 11px 9px 24px;
  border-radius: 10px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  background: rgba(7, 12, 22, 0.45);
  color: #e2e8f0;
  font-size: 12px;
  line-height: 1.55;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
#${OTA_FALLBACK_ID} .njd-ota-notes-empty {
  padding: 9px 11px;
  border-radius: 10px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  background: rgba(7, 12, 22, 0.45);
  color: rgba(203, 213, 225, 0.8);
  font-size: 12px;
  line-height: 1.5;
}
#${OTA_FALLBACK_ID} .njd-ota-guard {
  padding: 8px 10px;
  border-radius: 10px;
  border: 1px solid rgba(74, 222, 128, 0.34);
  background: rgba(34, 197, 94, 0.1);
  color: #bbf7d0;
  font-size: 11.5px;
  line-height: 1.5;
}
#${OTA_FALLBACK_ID} .njd-ota-status {
  font-size: 11.5px;
  line-height: 1.45;
  color: #cbd5e1;
  padding: 0 2px;
  min-height: 17px;
}
#${OTA_FALLBACK_ID} .njd-ota-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  padding-top: 4px;
}
#${OTA_FALLBACK_ID} .njd-ota-btn {
  flex: 1 1 0;
  height: 35px;
  padding: 0 10px;
  border-radius: 10px;
  border: 1px solid rgba(212, 175, 99, 0.35);
  background: rgba(255, 255, 255, 0.06);
  color: #f4efe4;
  font-size: 12.5px;
  font-weight: 700;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
}
#${OTA_FALLBACK_ID} .njd-ota-btn:hover:not(:disabled) {
  border-color: rgba(243, 213, 141, 0.75);
  background: rgba(212, 175, 99, 0.16);
}
#${OTA_FALLBACK_ID} .njd-ota-btn.is-primary {
  border-color: rgba(245, 200, 76, 0.78);
  background: linear-gradient(135deg, rgba(212, 175, 99, 0.36), rgba(168, 124, 42, 0.32));
  color: #fff8db;
}
#${OTA_FALLBACK_ID} .njd-ota-btn.is-primary:hover:not(:disabled) {
  border-color: #fde68a;
  background: linear-gradient(135deg, rgba(234, 192, 98, 0.48), rgba(186, 138, 48, 0.42));
}
#${OTA_FALLBACK_ID} .njd-ota-btn:disabled {
  opacity: 0.48;
  cursor: not-allowed;
}
#njd-battle-idle-panel {
  position: fixed;
  z-index: 2147483050;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  background: rgba(8, 10, 16, 0.54);
  backdrop-filter: blur(4px);
  box-sizing: border-box;
}
#njd-battle-idle-panel .njd-bip-card {
  width: min(320px, 100%);
  border-radius: 14px;
  border: 1px solid rgba(212, 175, 99, 0.42);
  background: linear-gradient(160deg, rgba(22, 24, 34, 0.96), rgba(14, 16, 24, 0.98));
  box-shadow: 0 18px 44px rgba(0, 0, 0, 0.55);
  padding: 14px;
  color: #f4efe4;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
#njd-battle-idle-panel .njd-bip-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding-bottom: 8px;
  border-bottom: 1px solid rgba(212, 175, 99, 0.22);
}
#njd-battle-idle-panel .njd-bip-title {
  font-size: 13.5px;
  font-weight: 800;
  letter-spacing: 0.04em;
  color: #f3d58d;
}
#njd-battle-idle-panel .njd-bip-close {
  width: 26px;
  height: 26px;
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  background: rgba(255, 255, 255, 0.05);
  color: #cbd5e1;
  font-size: 13px;
  cursor: pointer;
}
#njd-battle-idle-panel .njd-bip-close:hover {
  border-color: rgba(212, 175, 99, 0.6);
  color: #fffbeb;
}
#njd-battle-idle-panel .njd-bip-status {
  font-size: 12px;
  color: #cbd5e1;
  line-height: 1.45;
}
#njd-battle-idle-panel .njd-bip-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
#njd-battle-idle-panel .njd-bip-btn {
  width: 100%;
  min-height: 44px;
  padding: 8px 12px;
  border-radius: 10px;
  border: 1px solid rgba(212, 175, 99, 0.34);
  background: rgba(255, 255, 255, 0.05);
  color: #f4efe4;
  text-align: left;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 2px;
  transition: transform 120ms ease, border-color 120ms ease, background 120ms ease;
}
#njd-battle-idle-panel .njd-bip-btn:hover {
  border-color: rgba(243, 213, 141, 0.78);
  background: rgba(212, 175, 99, 0.14);
}
#njd-battle-idle-panel .njd-bip-btn:active {
  transform: scale(0.97);
}
#njd-battle-idle-panel .njd-bip-btn-t {
  font-size: 13px;
  font-weight: 700;
  color: #fff8db;
}
#njd-battle-idle-panel .njd-bip-btn-s {
  font-size: 11.5px;
  color: #b8c2d4;
}
`;
    doc.head.appendChild(st);
  }

  // =========================================================================
  // 5. 核心模块状态采集与无损触发桥（含 OTA 状态订阅与内置轻量更新面板）
  // =========================================================================
  function getOtaCore() {
    try {
      if (P && P.NoahOTA && typeof P.NoahOTA === 'object') return P.NoahOTA;
    } catch (_) {}
    try {
      if (window.top && window.top.NoahOTA && typeof window.top.NoahOTA === 'object') return window.top.NoahOTA;
    } catch (_) {}
    return null;
  }

  function parseOtaPlainNotes(raw) {
    if (!raw) return [];
    let list = [];
    if (Array.isArray(raw)) {
      list = raw.map((item) => {
        if (typeof item === 'string') return item;
        if (item && typeof item === 'object') return item.text || item.summary || item.title || item.desc || '';
        return '';
      });
    } else if (typeof raw === 'string') {
      list = raw.split(/\r?\n|；|;/);
    } else if (typeof raw === 'object') {
      const cand = raw.plainNotes || raw.plain_notes || raw.changelog || raw.highlights || raw.notes || raw.releaseNotes || raw.summary;
      if (cand && cand !== raw) return parseOtaPlainNotes(cand);
      if (raw.manifest && typeof raw.manifest === 'object') return parseOtaPlainNotes(raw.manifest);
      if (raw.badge && typeof raw.badge === 'object') return parseOtaPlainNotes(raw.badge);
      return [];
    }
    const out = [];
    for (let i = 0; i < list.length && out.length < 8; i++) {
      const line = String(list[i] || '')
        .replace(/^\s*(?:[-*•·]+|\d+[.)、])\s*/, '')
        .replace(/[#`*_~]+/g, '')
        .replace(/\s+/g, ' ')
        .trim();
      if (line && out.indexOf(line) < 0) out.push(line);
    }
    return out;
  }

  function applyOtaPayload(payload) {
    if (!payload || typeof payload !== 'object') return;
    const lv = state.live;
    const badge = (payload.badge && typeof payload.badge === 'object') ? payload.badge : null;
    const manifest = (payload.manifest && typeof payload.manifest === 'object') ? payload.manifest : null;

    if (typeof payload.hasUpdate === 'boolean') lv.otaHasUpdate = payload.hasUpdate;
    else if (badge && typeof badge.hasUpdate === 'boolean') lv.otaHasUpdate = badge.hasUpdate;

    if (typeof payload.safeMode === 'boolean') lv.otaSafeMode = payload.safeMode;
    else if (payload.event === 'ota:safe_mode' && typeof payload.active === 'boolean') lv.otaSafeMode = payload.active;
    else if (badge && typeof badge.safeMode === 'boolean') lv.otaSafeMode = badge.safeMode;

    if (typeof payload.readyToReload === 'boolean') lv.otaReadyToReload = payload.readyToReload;
    else if (badge && typeof badge.readyToReload === 'boolean') lv.otaReadyToReload = badge.readyToReload;

    if (Number.isFinite(Number(payload.count))) lv.otaCount = Math.max(0, Number(payload.count));
    else if (badge && Number.isFinite(Number(badge.count))) lv.otaCount = Math.max(0, Number(badge.count));

    const curVer = String(
      payload.activeVersion || payload.currentVersion ||
      (badge && (badge.activeVersion || badge.currentVersion)) || ''
    ).trim();
    if (curVer) lv.otaCurrentVersion = curVer;

    const latestVer = String(
      payload.latestVersion ||
      (manifest && manifest.version) ||
      (badge && badge.latestVersion) || ''
    ).trim();
    if (latestVer) lv.otaLatestVersion = latestVer;

    const notes = parseOtaPlainNotes(
      payload.plainNotes || payload.plain_notes || payload.changelog || payload.highlights || payload.notes || payload.releaseNotes ||
      (manifest && (manifest.plainNotes || manifest.plain_notes || manifest.changelog || manifest.highlights || manifest.notes || manifest.releaseNotes || manifest.summary)) ||
      (badge && (badge.plainNotes || badge.plain_notes || badge.changelog || badge.highlights || badge.notes))
    );
    if (notes.length) lv.otaPlainNotes = notes;
  }

  function unbindOtaCoreBus() {
    while (_otaUnsubs.length) {
      const fn = _otaUnsubs.pop();
      try { if (typeof fn === 'function') fn(); } catch (_) {}
    }
    otaCoreBoundRef = null;
  }

  function onOtaEvent(payload) {
    if (state.cleaned) return;
    applyOtaPayload(payload);
    syncUi(false);
    if (state.otaFallbackOpen) renderOtaFallbackModal();
  }

  function onHostOtaCustomEvent(ev) {
    if (state.cleaned) return;
    const detail = ev && ev.detail && typeof ev.detail === 'object' ? ev.detail : null;
    if (!detail) return;
    const evName = String(detail.event || '').trim();
    if (!evName || OTA_CORE_EVENTS.indexOf(evName) >= 0 || typeof detail.hasUpdate === 'boolean' || typeof detail.safeMode === 'boolean') {
      onOtaEvent(detail);
    }
  }

  function bindOtaCoreBus() {
    if (state.cleaned) return false;
    const core = getOtaCore();
    if (!core || typeof core.on !== 'function') return false;
    if (otaCoreBoundRef === core) return true;
    unbindOtaCoreBus();
    otaCoreBoundRef = core;
    OTA_CORE_EVENTS.forEach((evName) => {
      try {
        const ret = core.on(evName, onOtaEvent);
        if (typeof ret === 'function') {
          _otaUnsubs.push(ret);
        } else if (typeof core.off === 'function') {
          _otaUnsubs.push(() => { try { core.off(evName, onOtaEvent); } catch (_) {} });
        }
      } catch (_) {}
    });
    return true;
  }

  function probeOtaStateSync() {
    const lv = state.live;
    const core = getOtaCore();
    if (core) {
      bindOtaCoreBus();
      try {
        if (typeof core.getBadgeState === 'function') {
          applyOtaPayload(core.getBadgeState());
        }
      } catch (_) {}
      try {
        if (typeof core.isSafeModeSync === 'function' && core.isSafeModeSync()) {
          lv.otaSafeMode = true;
        }
      } catch (_) {}
    } else {
      try {
        if (P.NoahOTABoot && typeof P.NoahOTABoot.isSafeMode === 'function') {
          const sm = P.NoahOTABoot.isSafeMode();
          if (sm && sm.active === true) lv.otaSafeMode = true;
        }
      } catch (_) {}
    }
  }

  function refreshOtaSnapshot() {
    probeOtaStateSync();
    const core = getOtaCore();
    if (!core || typeof core.getStatus !== 'function') {
      if (state.otaFallbackOpen) renderOtaFallbackModal();
      return Promise.resolve(null);
    }
    try {
      const res = core.getStatus();
      return Promise.resolve(res).then((st) => {
        if (state.cleaned) return null;
        if (st && typeof st === 'object') applyOtaPayload(st);
        syncUi(false);
        if (state.otaFallbackOpen) renderOtaFallbackModal();
        return st;
      }).catch(() => {
        if (!state.cleaned && state.otaFallbackOpen) renderOtaFallbackModal();
        return null;
      });
    } catch (_) {
      if (state.otaFallbackOpen) renderOtaFallbackModal();
      return Promise.resolve(null);
    }
  }

  function getMergedCustomOtaSpec() {
    return state.customItems.get('noah-ota') || state.customItems.get('ota-update') || null;
  }

  function isOtaAlertActive() {
    const lv = state.live;
    if (lv.otaHasUpdate === true || lv.otaSafeMode === true) return true;
    const spec = getMergedCustomOtaSpec();
    if (spec && spec.alert === true) return true;
    return false;
  }

  function probeLiveModules() {
    const lv = state.live;
    probeOtaStateSync();

    // 1) 随身小手机
    const phoneFab = doc.getElementById('nj-phone-fab');
    lv.phoneAvailable = Boolean(phoneFab || (P.ChordPhone && typeof P.ChordPhone.open === 'function'));
    let unread = 0;
    let badgeText = '';
    if (phoneFab) {
      const b = phoneFab.querySelector('.njp-fab-badge');
      if (b && !b.classList.contains('hidden')) {
        const txt = String(b.textContent || '').trim();
        if (txt && txt !== '0') {
          badgeText = txt;
          unread = txt.endsWith('+') ? 99 : (parseInt(txt, 10) || 1);
        }
      }
    }
    lv.phoneUnread = unread;
    lv.phoneBadgeText = badgeText;

    // 2) 战斗引擎（优先识别 2.5D 单真源 ChordHost25D）
    const topWin25d = (typeof window !== 'undefined' && window.top) || P;
    const host25d = (topWin25d && topWin25d.ChordHost25D) || P.ChordHost25D || null;
    const battleDock = doc.getElementById('njb-engine-dock');
    const battleOpenBtn = battleDock ? battleDock.querySelector('[data-njb-open="1"]') : null;
    const battleGearBtn = battleDock ? battleDock.querySelector('[data-njb-act="toggle-engine-panel"]') : null;
    lv.battleAvailable = Boolean((host25d && typeof host25d.openBattle === 'function') || battleDock || battleGearBtn || typeof P.__njOpenBattle === 'function');
    if (doc.getElementById('nj25d-battle-overlay')) {
      lv.battleMode = 'live';
    } else if (battleOpenBtn) {
      const txt = String(battleOpenBtn.textContent || '');
      lv.battleMode = txt.indexOf('回到') >= 0 ? 'live' : 'ready';
    } else {
      lv.battleMode = 'idle';
    }

    // 3) 诺亚剧院
    const theaterFab = doc.getElementById('nj-theater-fab');
    lv.theaterAvailable = Boolean(theaterFab || (P.NoahTheater && typeof P.NoahTheater.open === 'function'));

    // 4) 留声机
    const bgmPill = doc.getElementById('nj-bgm-pill');
    const bgmApi = P.ChordAmbientBgm || (P.ChordHost && P.ChordHost.bgm) || null;
    lv.bgmAvailable = Boolean(bgmPill || bgmApi);
    let bgmPlaying = false;
    let bgmDucked = false;
    let bgmTitle = '';
    if (bgmApi && typeof bgmApi.getState === 'function') {
      try {
        const bs = bgmApi.getState() || {};
        bgmDucked = Boolean(bs.ducked || (typeof bgmApi.isDucked === 'function' && bgmApi.isDucked()));
        bgmPlaying = Boolean(bs.playing && !bgmDucked);
        bgmTitle = String((bs.currentTrack && bs.currentTrack.title) || bs.trackTitle || '').trim();
      } catch (_) {}
    } else if (bgmPill) {
      bgmPlaying = bgmPill.getAttribute('data-playing') === '1';
      bgmDucked = bgmPill.getAttribute('data-ducked') === '1';
    }
    lv.bgmPlaying = bgmPlaying;
    lv.bgmDucked = bgmDucked;
    lv.bgmTitle = bgmTitle;

    // 4.5) 人物捏调（人物生成与调试器）
    lv.charStudioAvailable = Boolean(P && P.NoahCharStudio && typeof P.NoahCharStudio.open === 'function');

    // 4.6) 创意工坊（诺亚创意工坊，仅限诺亚和弦）与社区双服验证态安全探测（仅读取状态不阻断 open）
    lv.workshopAvailable = Boolean(P && P.NoahWorkshop && typeof P.NoahWorkshop.open === 'function');
    const authSnap = probeCommunityAuthState();
    lv.workshopAuthAvailable = authSnap.available;
    lv.workshopAuthVerified = authSnap.verified;
    lv.workshopAuthProvider = authSnap.provider;

    // 5) 宿主玩法坞（#chord-game-dock / P.ChordHost.launcher）纳入受管收纳
    const launcherItems = [];
    try {
      const lApi = P.ChordHost && P.ChordHost.launcher;
      if (lApi && typeof lApi.list === 'function') {
        const rawList = lApi.list();
        if (Array.isArray(rawList)) {
          for (let i = 0; i < rawList.length; i++) {
            const g = rawList[i];
            if (!g || !g.id || g.id === 'noah-ota' || g.id === 'ota-update' || state.customItems.has(g.id)) continue;
            launcherItems.push({
              id: String(g.id),
              label: String(g.label || g.id),
              icon: String(g.icon || '✦'),
              order: Number.isFinite(Number(g.order)) ? Number(g.order) : 55,
              badgeText: String(g.badgeText || '').trim()
            });
          }
        }
      }
    } catch (_) {}
    lv.launcherItems = launcherItems;
    lv.launcherSig = launcherItems.map(g => `${g.id}:${g.label}:${g.badgeText}`).join(',');

    // 全屏退避检测：任一独占大面板或弹窗展开时，主控球自动退隐避免叠罗汉（剧院内保留入口可随时呼出小手机）
    const phoneSh = doc.getElementById('nj-phone-shell');
    const theaterOv = doc.getElementById('nj-theater-overlay');
    const campOv = doc.getElementById('nj-camp-overlay');
    const battle25dOv = doc.getElementById('nj25d-battle-overlay');
    const phxWbRoot = doc.getElementById('phx-wb-root');
    const battleOv = doc.getElementById('nj-battle-overlay');
    const battlePanel = doc.getElementById('njb-engine-panel');
    const bgmModal = doc.getElementById('nj-bgm-modal');
    const charStudioOv = doc.getElementById('nj-char-studio-overlay');
    const workshopOv = doc.getElementById('nj-workshop-overlay');
    const diffZoom = doc.getElementById('chord-diff-zoom');
    const suppressed = Boolean(
      P.__njBattleOpen ||
      isVisibleOverlay(phoneSh, 'njp-hidden') ||
      isVisibleOverlay(theaterOv, 'nj-hidden') ||
      isVisibleOverlay(campOv, 'nj-hidden') ||
      isVisibleOverlay(battle25dOv) ||
      isVisibleOverlay(phxWbRoot) ||
      isVisibleOverlay(battleOv, 'nj-hidden') ||
      isVisibleOverlay(battlePanel, 'nj-hidden') ||
      isVisibleOverlay(bgmModal, 'nj-bgm-hidden') ||
      isVisibleOverlay(charStudioOv, 'nj-hidden') ||
      isVisibleOverlay(workshopOv, 'nj-hidden') ||
      isVisibleOverlay(doc.getElementById(OTA_FALLBACK_ID)) ||
      isVisibleOverlay(diffZoom) ||
      hasVisibleChordModal()
    );
    state.suppressed = suppressed;
    if (suppressed && state.open) {
      state.open = false;
    }
  }

  function triggerPhone() {
    closeDrawer();
    try {
      if (P.ChordPhone && typeof P.ChordPhone.open === 'function') {
        P.ChordPhone.open();
        return;
      }
      const fab = doc.getElementById('nj-phone-fab');
      if (fab && typeof fab.click === 'function') fab.click();
    } catch (_) {}
  }

  const BATTLE_IDLE_PANEL_ID = 'njd-battle-idle-panel';
  let battleIdlePanelEl = null;

  function closeBattleIdlePanel() {
    if (battleIdlePanelEl && battleIdlePanelEl.parentNode) {
      try { battleIdlePanelEl.parentNode.removeChild(battleIdlePanelEl); } catch (_) {}
    }
    battleIdlePanelEl = null;
    removeElById(BATTLE_IDLE_PANEL_ID);
  }

  function resolveHost25D() {
    try {
      const topWin = (typeof window !== 'undefined' && window.top) || P;
      return (topWin && topWin.ChordHost25D) || P.ChordHost25D || null;
    } catch (_) {
      return P.ChordHost25D || null;
    }
  }

  function triggerSandboxTrial() {
    closeBattleIdlePanel();
    closeDrawer();
    try {
      const topWin = (typeof window !== 'undefined' && window.top) || P;
      const host25d = resolveHost25D();
      if (host25d && typeof host25d.openSandboxTrial === 'function') {
        host25d.openSandboxTrial();
        return;
      }
      if (host25d && typeof host25d.openBattle === 'function') {
        host25d.openBattle({ isSandboxTrial: true });
        return;
      }
      if (typeof P.__njOpenSandboxTrial === 'function') { P.__njOpenSandboxTrial(); return; }
      if (topWin && typeof topWin.__njOpenSandboxTrial === 'function') { topWin.__njOpenSandboxTrial(); return; }
      const gearBtn = doc.querySelector('#njb-engine-dock [data-njb-act="toggle-engine-panel"]');
      if (gearBtn && typeof gearBtn.click === 'function') gearBtn.click();
    } catch (_) {}
  }

  function triggerOpenLiveBattle() {
    closeBattleIdlePanel();
    closeDrawer();
    try {
      const topWin = (typeof window !== 'undefined' && window.top) || P;
      const host25d = resolveHost25D();
      const hasLiveOverlay = Boolean(doc.getElementById('nj25d-battle-overlay'));
      const openBtn = doc.querySelector('#njb-engine-dock [data-njb-open="1"]');
      if (hasLiveOverlay && host25d && typeof host25d.focusBattle === 'function') {
        const focused = host25d.focusBattle();
        if (focused !== false && !(focused && typeof focused === 'object' && focused.ok === false)) {
          return;
        }
      }
      if (!hasLiveOverlay && openBtn && typeof openBtn.click === 'function') {
        openBtn.click();
        return;
      }
      if (host25d && typeof host25d.openBattle === 'function') {
        host25d.openBattle();
        return;
      }
      if (openBtn && typeof openBtn.click === 'function') {
        openBtn.click();
        return;
      }
      if (host25d && typeof host25d.focusBattle === 'function') {
        const focused = host25d.focusBattle();
        if (focused !== false && !(focused && typeof focused === 'object' && focused.ok === false)) {
          return;
        }
      }
      if (typeof P.__njOpenBattle === 'function') { P.__njOpenBattle(); return; }
      if (topWin && typeof topWin.__njOpenBattle === 'function') { topWin.__njOpenBattle(); return; }
    } catch (_) {}
  }

  function triggerForceOpenBattle() {
    closeBattleIdlePanel();
    closeDrawer();
    try {
      const topWin = (typeof window !== 'undefined' && window.top) || P;
      const host25d = resolveHost25D();
      if (host25d && typeof host25d.forceOpenBattle === 'function') {
        host25d.forceOpenBattle();
        return;
      }
      if (host25d && typeof host25d.openBattle === 'function') {
        host25d.openBattle({ force: true, forceNew: true });
        return;
      }
      if (typeof P.__njOpenBattle === 'function') { P.__njOpenBattle({ force: true }); return; }
      if (topWin && typeof topWin.__njOpenBattle === 'function') { topWin.__njOpenBattle({ force: true }); return; }
    } catch (_) {}
  }

  function triggerCollapseBattle() {
    closeBattleIdlePanel();
    closeDrawer();
    try {
      const host25d = resolveHost25D();
      if (host25d && typeof host25d.collapseBattle === 'function') {
        host25d.collapseBattle();
        return;
      }
      if (host25d && typeof host25d.suspendBattle === 'function') {
        host25d.suspendBattle();
        return;
      }
      if (host25d && typeof host25d.close === 'function') {
        host25d.close();
        return;
      }
    } catch (_) {}
  }

  function triggerOpenControlCenter(tab) {
    closeBattleIdlePanel();
    closeDrawer();
    try {
      const host25d = resolveHost25D();
      if (host25d && typeof host25d.openControlCenter === 'function') {
        host25d.openControlCenter(tab || 'battle');
        return;
      }
      if (host25d && typeof host25d.focusBattle === 'function') {
        host25d.focusBattle();
        return;
      }
      if (host25d && typeof host25d.openBattle === 'function') {
        host25d.openBattle();
        return;
      }
    } catch (_) {}
  }

  function openBattleIdlePanel(mode) {
    closeBattleIdlePanel();
    closeDrawer();
    const isLive = mode === 'live' || mode === 'ready';
    const wrap = doc.createElement('div');
    wrap.id = BATTLE_IDLE_PANEL_ID;
    wrap.setAttribute('data-mode', isLive ? 'live' : 'idle');
    const statusText = mode === 'live'
      ? '当前状态：调律战局进行中 · 可聚焦、收起或打开战斗引擎控制中心'
      : (mode === 'ready' ? '当前状态：战局已就绪（待开战）' : '当前状态：战外空闲 · 可强制拉取战盘、沙盒演武或回看战报');
    const actionBtnsHtml = isLive
      ? `
        <button type="button" class="njd-bip-btn" data-njd-battle-act="focus-battle">
          <span class="njd-bip-btn-t">聚焦战盘</span>
          <span class="njd-bip-btn-s">立即切回并置顶当前进行中的调律战局</span>
        </button>
        <button type="button" class="njd-bip-btn" data-njd-battle-act="collapse-battle">
          <span class="njd-bip-btn-t">收起战盘</span>
          <span class="njd-bip-btn-s">暂离折叠战盘并保留当前回合快照</span>
        </button>
        <button type="button" class="njd-bip-btn" data-njd-battle-act="open-control-center">
          <span class="njd-bip-btn-t">打开战斗引擎控制中心</span>
          <span class="njd-bip-btn-s">重配对手、增删队友、死斗/切磋、护底与词条</span>
        </button>
        <button type="button" class="njd-bip-btn" data-njd-battle-act="last-report">
          <span class="njd-bip-btn-t">战报回看</span>
          <span class="njd-bip-btn-s">查看最近一场调律战报记录</span>
        </button>
      `
      : `
        <button type="button" class="njd-bip-btn" data-njd-battle-act="force-open-battle">
          <span class="njd-bip-btn-t">强制拉取战盘</span>
          <span class="njd-bip-btn-s">忽略状态检测，强制读取最新 MVU 战局开战</span>
        </button>
        <button type="button" class="njd-bip-btn" data-njd-battle-act="sandbox-trial">
          <span class="njd-bip-btn-t">沙盒演武</span>
          <span class="njd-bip-btn-s">战外自由试招与布阵演练（不写入剧情）</span>
        </button>
        <button type="button" class="njd-bip-btn" data-njd-battle-act="last-report">
          <span class="njd-bip-btn-t">战报回看</span>
          <span class="njd-bip-btn-s">查看最近一场调律战报记录</span>
        </button>
      `;
    wrap.innerHTML = `
      <div class="njd-bip-card" role="dialog" aria-label="战斗引擎控制面板">
        <div class="njd-bip-head">
          <span class="njd-bip-title">✦ 战斗引擎</span>
          <button type="button" class="njd-bip-close" data-njd-battle-act="close" title="关闭面板" aria-label="关闭面板">✕</button>
        </div>
        <div class="njd-bip-status">${escHtml(statusText)}</div>
        <div class="njd-bip-list">${actionBtnsHtml}</div>
      </div>
    `;
    wrap.addEventListener('click', (ev) => {
      if (ev.target === wrap) { closeBattleIdlePanel(); return; }
      const btn = ev.target && ev.target.closest ? ev.target.closest('[data-njd-battle-act]') : null;
      if (!btn) return;
      ev.stopPropagation();
      const act = btn.getAttribute('data-njd-battle-act');
      if (act === 'close') closeBattleIdlePanel();
      else if (act === 'open-battle' || act === 'focus-battle') triggerOpenLiveBattle();
      else if (act === 'force-open-battle') triggerForceOpenBattle();
      else if (act === 'collapse-battle') triggerCollapseBattle();
      else if (act === 'open-control-center') triggerOpenControlCenter('battle');
      else if (act === 'sandbox-trial') triggerSandboxTrial();
      else if (act === 'last-report') triggerLastReport();
    });
    doc.body.appendChild(wrap);
    battleIdlePanelEl = wrap;
  }

  function triggerBattlePrimary() {
    probeLiveModules();
    const mode = state.live && state.live.battleMode ? state.live.battleMode : 'idle';
    if (mode === 'live' || mode === 'ready') {
      triggerOpenLiveBattle();
      return;
    }
    openBattleIdlePanel('idle');
  }

  function triggerBattleSettings() {
    probeLiveModules();
    const mode = state.live && state.live.battleMode ? state.live.battleMode : 'idle';
    openBattleIdlePanel(mode);
  }

  function triggerLastReport() {
    closeBattleIdlePanel();
    closeDrawer();
    let opened = false;
    try {
      const host25d = resolveHost25D();
      const res = (host25d && typeof host25d.openLastReport === 'function')
        ? host25d.openLastReport()
        : null;
      opened = Boolean(res && res !== false && !(typeof res === 'object' && res.ok === false));
    } catch (_) { opened = false; }
    if (!opened) {
      try {
        if (P.toastr && typeof P.toastr.info === 'function') P.toastr.info('暂无可回看的战报记录');
        else showDockToast('暂无可回看的战报记录');
      } catch (_) {}
    }
  }

  function triggerTheater() {
    closeDrawer();
    try {
      if (P.NoahTheater && typeof P.NoahTheater.open === 'function') {
        P.NoahTheater.open();
        return;
      }
      const fab = doc.getElementById('nj-theater-fab');
      if (fab && typeof fab.click === 'function') fab.click();
    } catch (_) {}
  }

  function triggerBgmOpen() {
    closeDrawer();
    try {
      const bgmApi = P.ChordAmbientBgm || (P.ChordHost && P.ChordHost.bgm);
      if (bgmApi && typeof bgmApi.openDrawer === 'function') {
        bgmApi.openDrawer();
        return;
      }
      const pill = doc.getElementById('nj-bgm-pill');
      if (pill && typeof pill.click === 'function') pill.click();
    } catch (_) {}
  }

  const _pendingTimers = new Set();
  function scheduleDockTimer(fn, ms) {
    if (state.cleaned) return 0;
    const id = P.setTimeout(() => {
      _pendingTimers.delete(id);
      if (state.cleaned) return;
      try { fn(); } catch (_) {}
    }, ms);
    _pendingTimers.add(id);
    return id;
  }

  function triggerBgmToggle() {
    try {
      const bgmApi = P.ChordAmbientBgm || (P.ChordHost && P.ChordHost.bgm);
      if (bgmApi && typeof bgmApi.toggle === 'function') {
        bgmApi.toggle();
      } else {
        triggerBgmOpen();
      }
    } catch (_) {}
    scheduleDockTimer(() => syncUi(true), 80);
  }

  function triggerBgmNext() {
    try {
      const bgmApi = P.ChordAmbientBgm || (P.ChordHost && P.ChordHost.bgm);
      if (bgmApi && typeof bgmApi.next === 'function') {
        bgmApi.next();
      }
    } catch (_) {}
    scheduleDockTimer(() => syncUi(true), 120);
  }

  function closeOtaFallbackModal() {
    state.otaFallbackOpen = false;
    if (otaFallbackEl && otaFallbackEl.parentNode) {
      try { otaFallbackEl.parentNode.removeChild(otaFallbackEl); } catch (_) {}
    }
    otaFallbackEl = null;
    removeElById(OTA_FALLBACK_ID);
    if (!state.cleaned) {
      syncUi(true);
      scheduleIdlePeek();
    }
  }

  function formatOtaErrorFriendly(res, err) {
    const code = String((res && (res.error || res.reason)) || (err && err.message) || '').trim();
    if (code === 'NO_SOURCES' || /no.?source/i.test(code)) {
      return '暂未配置远端更新源，当前处于离线/本地模式，可安心继续游玩。';
    }
    if ((res && res.offline === true) || /offline|network|fetch|timeout|abort|all_sources_failed/i.test(code)) {
      return '当前网络离线或远端更新源暂不可达，不影响本地游玩，稍后可再试。';
    }
    return code ? `操作未完成：${code}` : '暂无法连接更新源，当前为离线/本地模式，不影响正常游玩。';
  }

  function handleOtaFallbackCheck() {
    const lv = state.live;
    if (lv.otaBusy) return;
    const core = getOtaCore();
    if (!core || typeof core.checkUpdate !== 'function') {
      lv.otaStatusText = '在线更新核心（NoahOTA）尚未加载，当前处于本地离线模式，可继续正常游玩。';
      renderOtaFallbackModal();
      return;
    }
    try {
      if (typeof core.getConfig === 'function') {
        const cfg = core.getConfig();
        if (cfg && Array.isArray(cfg.sources) && cfg.sources.length === 0) {
          lv.otaStatusText = '暂未配置远端更新源，当前处于离线/本地模式，可安心继续游玩。';
          renderOtaFallbackModal();
          return;
        }
      }
    } catch (_) {}

    lv.otaBusy = true;
    lv.otaStatusText = '正在手动检查更新清单（不会自动安装）…';
    renderOtaFallbackModal();

    Promise.resolve()
      .then(() => core.checkUpdate())
      .then((res) => {
        if (state.cleaned) return;
        lv.otaBusy = false;
        if (res && typeof res === 'object') {
          applyOtaPayload(res);
          if (res.ok === false || res.offline === true) {
            lv.otaStatusText = formatOtaErrorFriendly(res, null);
          } else if (res.hasUpdate === true || lv.otaHasUpdate === true) {
            lv.otaHasUpdate = true;
            const verLabel = lv.otaLatestVersion ? ` ${lv.otaLatestVersion}` : '';
            lv.otaStatusText = `已发现新版本${verLabel}，请查看更新内容后手动点击「确认更新」。`;
          } else {
            lv.otaHasUpdate = false;
            lv.otaStatusText = '当前已是最新版本，无需更新。';
          }
        } else {
          lv.otaStatusText = '检查完成，当前未发现可安装的新版本。';
        }
        return refreshOtaSnapshot();
      })
      .catch((err) => {
        if (state.cleaned) return;
        lv.otaBusy = false;
        lv.otaStatusText = formatOtaErrorFriendly(null, err);
        renderOtaFallbackModal();
      });
  }

  function handleOtaFallbackApply() {
    const lv = state.live;
    if (lv.otaBusy) return;
    const core = getOtaCore();
    if (!core) {
      lv.otaStatusText = '在线更新核心（NoahOTA）尚未加载，当前处于离线模式，无法执行更新。';
      renderOtaFallbackModal();
      return;
    }
    const applyFn = (typeof core.applyUpdate === 'function' && core.applyUpdate.bind(core))
      || (typeof core.updateCard === 'function' && core.updateCard.bind(core))
      || (typeof core.downloadAndApply === 'function' && core.downloadAndApply.bind(core))
      || null;
    if (!applyFn) {
      lv.otaStatusText = '当前更新核心未提供手动安装接口，请稍后重试或等待更新界面加载。';
      renderOtaFallbackModal();
      return;
    }

    lv.otaBusy = true;
    lv.otaStatusText = '正在按你的手动确认下载、校验并写入更新槽位…';
    renderOtaFallbackModal();

    Promise.resolve()
      .then(() => applyFn())
      .then((res) => {
        if (state.cleaned) return;
        lv.otaBusy = false;
        if (res && res.ok === false) {
          lv.otaStatusText = formatOtaErrorFriendly(res, null);
        } else {
          lv.otaReadyToReload = true;
          lv.otaHasUpdate = false;
          lv.otaStatusText = '更新已校验并写入备槽，手动刷新页面即可生效（不会丢失存档与自定义内容）。';
        }
        syncUi(true);
        return refreshOtaSnapshot();
      })
      .catch((err) => {
        if (state.cleaned) return;
        lv.otaBusy = false;
        lv.otaStatusText = formatOtaErrorFriendly(null, err);
        renderOtaFallbackModal();
      });
  }

  function renderOtaFallbackModal() {
    if (state.cleaned || !state.otaFallbackOpen) return;
    if (!otaFallbackEl || !otaFallbackEl.isConnected) {
      removeElById(OTA_FALLBACK_ID);
      otaFallbackEl = doc.createElement('div');
      otaFallbackEl.id = OTA_FALLBACK_ID;
      otaFallbackEl.setAttribute('data-nj-ignore', '1');
      otaFallbackEl.addEventListener('click', (ev) => {
        if (ev.target === otaFallbackEl) {
          closeOtaFallbackModal();
          return;
        }
        const btn = ev.target && ev.target.closest ? ev.target.closest('[data-njd-ota-act]') : null;
        if (!btn) return;
        const act = btn.getAttribute('data-njd-ota-act');
        if (act === 'close') closeOtaFallbackModal();
        else if (act === 'check') handleOtaFallbackCheck();
        else if (act === 'apply') handleOtaFallbackApply();
      });
      doc.documentElement.appendChild(otaFallbackEl);
    }

    const lv = state.live;
    const curVer = lv.otaCurrentVersion || '内置版';
    const hasNew = Boolean(lv.otaHasUpdate);
    const latestVer = lv.otaLatestVersion || (hasNew ? '有新版本' : '暂无新版本');
    const notes = Array.isArray(lv.otaPlainNotes) ? lv.otaPlainNotes : [];
    const notesHtml = notes.length
      ? `<ul class="njd-ota-notes">${notes.map((n) => `<li>${escHtml(n)}</li>`).join('')}</ul>`
      : `<div class="njd-ota-notes-empty">${hasNew ? '已检测到新版本，点击下方「确认更新」手动拉取并安装。' : '暂未读取到大白话更新内容，可点击「检查更新」手动查询。'}</div>`;
    const safeHtml = lv.otaSafeMode
      ? '<div class="njd-ota-safe-banner">⚠ 当前处于安全模式：已自动跳过热更缓存并运行内置保护版本。</div>'
      : '';
    const statusText = lv.otaStatusText
      || (!getOtaCore()
        ? '提示：在线更新核心尚未挂载，当前为离线/本地查看模式，不影响游玩。'
        : (lv.otaReadyToReload
          ? '新版本已写入缓存槽位，刷新页面即可生效。'
          : (hasNew ? '发现可用更新，仅在你点击「确认更新」后才会下载安装。' : '就绪 · 仅支持手动检查与手动确认更新。')));
    const canApply = Boolean(getOtaCore() && hasNew && !lv.otaBusy);

    otaFallbackEl.innerHTML = `
      <div class="njd-ota-card" role="dialog" aria-modal="true" aria-label="诺亚在线更新">
        <div class="njd-ota-head">
          <span class="njd-ota-title">${SVG.update}<span>在线更新 · 版本与内容</span></span>
          <button type="button" class="njd-ota-close" data-njd-ota-act="close" title="关闭面板" aria-label="关闭面板">✕</button>
        </div>
        <div class="njd-ota-vers">
          <div class="njd-ota-ver-box">
            <span class="njd-ota-ver-k">当前版本</span>
            <span class="njd-ota-ver-v">${escHtml(curVer)}</span>
          </div>
          <div class="njd-ota-ver-box${hasNew ? ' is-new' : ''}">
            <span class="njd-ota-ver-k">发现的新版本</span>
            <span class="njd-ota-ver-v">${escHtml(latestVer)}</span>
          </div>
        </div>
        ${safeHtml}
        <div>
          <div class="njd-ota-sec-title">更新内容（大白话说明）</div>
          ${notesHtml}
        </div>
        <div class="njd-ota-guard">🛡 不丢存档与自定义内容：在线更新仅替换前端界面与引擎代码，不会覆盖聊天记录、世界书、人设卡或玩家自定义数据；绝不自动更新，仅在你手动点击确认后执行。</div>
        <div class="njd-ota-status">${escHtml(statusText)}</div>
        <div class="njd-ota-actions">
          <button type="button" class="njd-ota-btn" data-njd-ota-act="check"${lv.otaBusy ? ' disabled' : ''}>${lv.otaBusy ? '处理中…' : '检查更新'}</button>
          <button type="button" class="njd-ota-btn is-primary" data-njd-ota-act="apply"${canApply ? '' : ' disabled'}>确认更新</button>
        </div>
      </div>
    `;
  }

  function openOtaFallbackModal() {
    if (state.cleaned) return;
    state.otaFallbackOpen = true;
    renderOtaFallbackModal();
    syncUi(true);
    refreshOtaSnapshot();
  }

  function showDockToast(msg) {
    try {
      if (P && P.toastr && typeof P.toastr.info === 'function') {
        P.toastr.info(msg, '诺亚中控坞');
        return;
      }
    } catch (_) {}
    try {
      if (window.toastr && typeof window.toastr.info === 'function') {
        window.toastr.info(msg, '诺亚中控坞');
        return;
      }
    } catch (_) {}
    try {
      const tid = 'nj-dock-inline-toast';
      removeElById(tid);
      const el = doc.createElement('div');
      el.id = tid;
      el.setAttribute('role', 'status');
      el.setAttribute('data-nj-ignore', '1');
      el.textContent = msg;
      el.style.cssText = 'position:fixed;left:50%;bottom:26px;transform:translateX(-50%);z-index:99992;max-width:min(360px,calc(100vw - 32px));padding:9px 14px;border-radius:10px;border:1px solid rgba(212,175,99,0.62);background:linear-gradient(165deg,#16233b 0%,#0c1424 100%);color:#f6e7c1;font-size:12px;line-height:1.45;box-shadow:0 12px 30px rgba(0,0,0,0.52);pointer-events:none;text-align:center;';
      doc.documentElement.appendChild(el);
      scheduleDockTimer(() => { removeElById(tid); }, 3400);
    } catch (_) {}
  }

  function triggerCharStudio() {
    closeDrawer();
    try {
      if (P && P.NoahCharStudio && typeof P.NoahCharStudio.open === 'function') {
        P.NoahCharStudio.open({ source: 'dock' });
        return;
      }
    } catch (_) {}
    showDockToast('请先启用「人物生成与调试器」组件后再使用人物捏调功能。');
  }

  function probeCommunityAuthState() {
    const out = { available: false, verified: false, provider: '' };
    try {
      const auth = (P && P.NoahCommunityAuth && typeof P.NoahCommunityAuth === 'object')
        ? P.NoahCommunityAuth
        : ((window && window.NoahCommunityAuth && typeof window.NoahCommunityAuth === 'object')
          ? window.NoahCommunityAuth
          : null);
      if (!auth) return out;
      out.available = true;
      let verified = false;
      if (typeof auth.isVerified === 'function') {
        verified = Boolean(auth.isVerified());
      } else if (typeof auth.isAuthorized === 'function') {
        verified = Boolean(auth.isAuthorized());
      }
      let provider = '';
      if (typeof auth.getStatus === 'function') {
        const st = auth.getStatus();
        if (st && typeof st === 'object') {
          if (!verified && (st.verified === true || st.authorized === true || st.isVerified === true || st.isAuthorized === true)) {
            verified = true;
          }
          const labels = [];
          const servers = st.servers && typeof st.servers === 'object' ? st.servers : null;
          if (servers) {
            if (servers.dc && (servers.dc.verified || servers.dc.authorized || servers.dc.loggedIn || servers.dc.valid)) labels.push('DC');
            if (servers.ln && (servers.ln.verified || servers.ln.authorized || servers.ln.loggedIn || servers.ln.valid)) labels.push('LN');
          }
          if (!labels.length && Array.isArray(st.activeServers)) {
            st.activeServers.forEach((s) => {
              const id = String(s || '').trim().toUpperCase();
              if (id && labels.indexOf(id) < 0) labels.push(id);
            });
          }
          if (!labels.length && st.activeServer) {
            const id = String(st.activeServer).trim().toUpperCase();
            if (id) labels.push(id);
          }
          if (!verified && labels.length > 0) verified = true;
          provider = labels.join('/');
        }
      }
      out.verified = verified;
      out.provider = provider;
    } catch (_) {}
    return out;
  }

  function triggerWorkshop() {
    closeDrawer();
    try {
      if (P && P.NoahWorkshop && typeof P.NoahWorkshop.open === 'function') {
        const authSnap = probeCommunityAuthState();
        if (authSnap.available && !authSnap.verified) {
          showDockToast('待登录 Discord · 已打开创意工坊，可在弹窗内完成登录。');
        }
        P.NoahWorkshop.open({ source: 'dock' });
        return;
      }
    } catch (_) {}
    showDockToast('请先启用「诺亚创意工坊」组件后再使用创意工坊功能。');
  }

  function triggerOtaUpdate() {
    closeDrawer();
    try {
      if (P && P.NoahOTAUI && typeof P.NoahOTAUI.openUpdateModal === 'function') {
        P.NoahOTAUI.openUpdateModal({ userInitiated: true, source: 'dock' });
        return;
      }
    } catch (_) {}
    try {
      if (window.top && window.top.NoahOTAUI && typeof window.top.NoahOTAUI.openUpdateModal === 'function') {
        window.top.NoahOTAUI.openUpdateModal({ userInitiated: true, source: 'dock' });
        return;
      }
    } catch (_) {}
    openOtaFallbackModal();
  }

  // =========================================================================
  // 6. 定位、贴边吸附与闲置半缩隐
  // =========================================================================
  function getOrbSize() {
    const vp = getViewport();
    return vp.w <= 520 ? 44 : 46;
  }

  function computeAnchoredCoords() {
    const vp = getViewport();
    const size = getOrbSize();
    const edgeGap = vp.isMobile ? 8 : 14;
    const minY = vp.top + (vp.isMobile ? 54 : 18);
    const maxY = Math.max(minY, vp.top + vp.h - size - (vp.isMobile ? 76 : 24));
    const rawY = Math.round(vp.top + state.prefs.yRatio * Math.max(1, vp.h - size));
    const top = clamp(rawY, minY, maxY);
    const left = state.prefs.side === 'left'
      ? (vp.left + edgeGap)
      : Math.max(vp.left + edgeGap, vp.left + vp.w - size - edgeGap);
    const valign = (top - vp.top) > vp.h * 0.5 ? 'bottom' : 'top';
    return { left, top, valign, size, vp };
  }

  function applyRootPosition() {
    if (!rootEl || state.dragging) return;
    const pos = computeAnchoredCoords();
    rootEl.style.left = pos.left + 'px';
    rootEl.style.top = pos.top + 'px';
    rootEl.style.transform = '';
    rootEl.setAttribute('data-side', state.prefs.side);
    rootEl.setAttribute('data-valign', pos.valign);
    rootEl.setAttribute('data-locked', state.prefs.locked ? '1' : '0');
    rootEl.setAttribute('data-fx-off', readGlobalFxOff() ? '1' : '0');
  }

  function clearIdleTimer() {
    if (idleTimer) {
      P.clearTimeout(idleTimer);
      idleTimer = 0;
    }
  }

  function scheduleIdlePeek() {
    clearIdleTimer();
    if (!state.prefs.autoPeek || state.open || state.dragging || state.suppressed) {
      setPeeking(false);
      return;
    }
    idleTimer = P.setTimeout(() => {
      idleTimer = 0;
      if (!state.cleaned && state.prefs.autoPeek && !state.open && !state.dragging && !state.suppressed) {
        setPeeking(true);
      }
    }, IDLE_PEEK_MS);
  }

  function setPeeking(val) {
    state.peeking = Boolean(val);
    if (rootEl) rootEl.setAttribute('data-peek', state.peeking ? '1' : '0');
  }

  function openDrawer() {
    if (state.cleaned || state.suppressed) return;
    state.open = true;
    setPeeking(false);
    clearIdleTimer();
    applyRootPosition();
    syncUi(true);
  }

  function closeDrawer() {
    if (!state.open) return;
    state.open = false;
    syncUi(true);
    scheduleIdlePeek();
  }

  function toggleDrawer() {
    if (state.open) closeDrawer();
    else openDrawer();
  }

  // =========================================================================
  // 7. DOM 构建与渲染
  // =========================================================================
  function buildDrawerItems() {
    const lv = state.live;
    const items = [];

    // 核心 4 项（保持用户点名的顺序：小手机 / 战斗引擎 / 剧院 / 留声机）
    items.push({
      id: 'phone',
      order: 10,
      iconHtml: SVG.phone,
      title: '随身小手机',
      sub: lv.phoneUnread > 0 ? `有 ${lv.phoneBadgeText} 条未读消息` : '私聊 · 通讯 · 应用',
      badge: lv.phoneBadgeText || '',
      badgeGold: false,
      alert: false,
      playing: false,
      quickBtns: []
    });

    const isBattleHot = lv.battleMode === 'live' || lv.battleMode === 'ready';
    items.push({
      id: 'battle',
      order: 20,
      iconHtml: SVG.battle,
      title: lv.battleMode === 'live' ? '聚焦战盘' : (lv.battleMode === 'ready' ? '进入战盘' : '战斗引擎'),
      sub: lv.battleMode === 'live' ? '聚焦 · 收起 · 引擎控制中心' : (lv.battleMode === 'ready' ? '战局已就绪 · 点击开战' : '强拉战盘 · 沙盒演武 · 战报'),
      badge: lv.battleMode === 'live' ? '进行中' : (lv.battleMode === 'ready' ? '待开战' : ''),
      badgeGold: false,
      alert: isBattleHot,
      playing: false,
      quickBtns: isBattleHot ? [{ act: 'battle-settings', title: '打开战斗引擎控制面板', iconHtml: SVG.gear, on: false }] : []
    });

    items.push({
      id: 'theater',
      order: 30,
      iconHtml: SVG.theater,
      title: '诺亚剧院',
      sub: '全屏视觉小说沉浸壳',
      badge: '',
      badgeGold: false,
      alert: false,
      playing: false,
      quickBtns: []
    });

    const bgmSub = lv.bgmDucked
      ? '战斗中已自动静音让位'
      : (lv.bgmTitle ? lv.bgmTitle : (lv.bgmPlaying ? '氛围音乐播放中' : '日常声景 · 点击选曲'));
    items.push({
      id: 'bgm',
      order: 40,
      iconHtml: SVG.bgm,
      title: '留声机',
      sub: bgmSub,
      badge: '',
      badgeGold: false,
      alert: false,
      playing: lv.bgmPlaying,
      quickBtns: [
        { act: 'bgm-toggle', title: lv.bgmPlaying ? '暂停背景音乐' : '播放背景音乐', iconHtml: lv.bgmPlaying ? SVG.pause : SVG.play, on: lv.bgmPlaying },
        { act: 'bgm-next', title: '切换下一曲', iconHtml: SVG.next, on: false }
      ]
    });

    // 人物捏调（order: 42，排在留声机与在线更新之间）
    const charStudioReady = Boolean(lv.charStudioAvailable || (P && P.NoahCharStudio && typeof P.NoahCharStudio.open === 'function'));
    items.push({
      id: 'char-studio',
      order: 42,
      iconHtml: SVG.charStudio,
      title: '人物捏调',
      sub: charStudioReady ? '捏人生成 · 设定调试' : '未启用 · 需开启人物调试组件',
      badge: '',
      badgeGold: false,
      alert: false,
      playing: false,
      quickBtns: []
    });

    // 创意工坊（order: 44，排在人物捏调与在线更新之间）
    const workshopReady = Boolean(lv.workshopAvailable || (P && P.NoahWorkshop && typeof P.NoahWorkshop.open === 'function'));
    const workshopAuthAvail = Boolean(lv.workshopAuthAvailable);
    const workshopAuthOk = Boolean(lv.workshopAuthVerified);
    const workshopSub = !workshopReady
      ? '未启用 · 需开启创意工坊组件'
      : (workshopAuthAvail
        ? (workshopAuthOk
          ? 'Discord 已登录 · 联网浏览与投稿'
          : '待登录 Discord · 点击打开')
        : '联网浏览 · 一键导入与投稿');
    const workshopBadge = workshopReady && workshopAuthAvail
      ? (workshopAuthOk ? 'Discord 已登录' : '待登录 Discord')
      : '';
    items.push({
      id: 'workshop',
      order: 44,
      iconHtml: SVG.workshop,
      title: '创意工坊',
      sub: workshopSub,
      badge: workshopBadge,
      badgeGold: Boolean(workshopReady && workshopAuthAvail && !workshopAuthOk),
      badgeOk: Boolean(workshopReady && workshopAuthAvail && workshopAuthOk),
      alert: false,
      playing: false,
      quickBtns: []
    });

    // 固定项 5：在线更新（order: 45，排在留声机之后；若 customItems 已注册 noah-ota 则自动去重合流状态）
    const customOta = getMergedCustomOtaSpec();
    let customOtaSub = '';
    let customOtaBadge = '';
    if (customOta) {
      try {
        customOtaSub = typeof customOta.sub === 'function' ? String(customOta.sub() || '').trim() : String(customOta.sub || '').trim();
        customOtaBadge = typeof customOta.badge === 'function' ? String(customOta.badge() || '').trim() : String(customOta.badge || '').trim();
      } catch (_) {}
    }
    const otaAlert = isOtaAlertActive();
    const otaSub = lv.otaSafeMode
      ? '安全模式 · 点击查看与恢复'
      : (lv.otaReadyToReload
        ? '新版本已就绪 · 刷新生效'
        : (lv.otaHasUpdate
          ? (lv.otaLatestVersion ? `发现新版本 ${lv.otaLatestVersion}` : '发现可用更新 · 点击查看')
          : (customOtaSub || (lv.otaCurrentVersion ? `当前 ${lv.otaCurrentVersion} · 手动检查` : '版本检查 · 更新内容'))));
    const otaBadge = lv.otaSafeMode
      ? '安全'
      : (lv.otaHasUpdate
        ? (lv.otaCount > 1 ? `${lv.otaCount}项` : '新')
        : (lv.otaReadyToReload ? '就绪' : customOtaBadge));
    items.push({
      id: 'ota-update',
      order: 45,
      iconHtml: SVG.update,
      title: '在线更新',
      sub: otaSub,
      badge: otaBadge,
      badgeGold: Boolean(otaAlert || otaBadge),
      otaGold: otaAlert,
      alert: false,
      playing: false,
      quickBtns: []
    });

    // 合并宿主玩法坞（#chord-game-dock）受管项
    (lv.launcherItems || []).forEach((g) => {
      items.push({
        id: 'launcher:' + g.id,
        rawId: g.id,
        order: g.order,
        iconHtml: escHtml(g.icon || '✦'),
        title: g.label,
        sub: g.badgeText ? `区域玩法 · ${g.badgeText}` : '区域玩法入口',
        badge: g.badgeText,
        badgeGold: Boolean(g.badgeText),
        alert: false,
        playing: false,
        quickBtns: []
      });
    });

    // 合并外部注册的自定义扩展项（可插拔协议；对 noah-ota / ota-update 自动去重）
    state.customItems.forEach((spec, id) => {
      if (id === 'noah-ota' || id === 'ota-update') return;
      try {
        if (typeof spec.when === 'function' && !spec.when()) return;
        const badgeStr = typeof spec.badge === 'function' ? String(spec.badge() || '').trim() : String(spec.badge || '').trim();
        const subStr = typeof spec.sub === 'function' ? String(spec.sub() || '').trim() : String(spec.sub || '').trim();
        items.push({
          id: 'custom:' + id,
          rawId: id,
          order: Number.isFinite(Number(spec.order)) ? Number(spec.order) : 60,
          iconHtml: spec.iconHtml || escHtml(spec.icon || '✦'),
          title: String(spec.label || id),
          sub: subStr || '扩展模块',
          badge: badgeStr,
          badgeGold: Boolean(spec.badgeGold),
          alert: Boolean(spec.alert),
          playing: Boolean(spec.playing),
          quickBtns: []
        });
      } catch (_) {}
    });

    items.sort((a, b) => a.order - b.order);
    return items;
  }

  function renderDrawerContent() {
    if (!drawerEl) return;
    const items = buildDrawerItems();
    const listHtml = items.map((it) => {
      const goldDotHtml = it.otaGold ? '<span class="njd-gold-dot" aria-hidden="true"></span>' : '';
      const badgeToneClass = it.badgeGold ? ' is-gold' : (it.badgeOk ? ' is-ok' : '');
      const badgeHtml = it.badge
        ? `<span class="njd-badge${badgeToneClass}">${goldDotHtml}${escHtml(it.badge)}</span>`
        : (it.otaGold ? '<span class="njd-badge is-gold"><span class="njd-gold-dot" aria-hidden="true"></span>新</span>' : '');
      const qHtml = (it.quickBtns || []).map((q) => (
        `<button type="button" class="njd-sub-btn${q.on ? ' is-on' : ''}" data-njd-act="${escHtml(q.act)}" title="${escHtml(q.title)}" aria-label="${escHtml(q.title)}">${q.iconHtml}</button>`
      )).join('');
      return `
        <div class="njd-row" data-njd-item="${escHtml(it.id)}" data-alert="${it.alert ? '1' : '0'}" data-playing="${it.playing ? '1' : '0'}" data-ota-gold="${it.otaGold ? '1' : '0'}">
          <button type="button" class="njd-main-btn" data-njd-open="${escHtml(it.id)}">
            <span class="njd-ic">${it.iconHtml}</span>
            <span class="njd-meta">
              <span class="njd-title">${escHtml(it.title)}</span>
              <span class="njd-sub">${escHtml(it.sub)}</span>
            </span>
            ${badgeHtml}
          </button>
          ${qHtml}
        </div>`;
    }).join('');

    drawerEl.innerHTML = `
      <div class="njd-head">
        <span class="njd-brand">✦ 诺亚中控坞</span>
        <button type="button" class="njd-head-close" data-njd-act="close" title="收起收纳坞" aria-label="收起收纳坞">✕</button>
      </div>
      <div class="njd-list">${listHtml}</div>
      <div class="njd-foot">
        <button type="button" class="njd-foot-btn${state.prefs.locked ? ' is-active' : ''}" data-njd-act="toggle-lock" title="锁定/解锁悬浮球位置">${state.prefs.locked ? '🔒 已锁' : '🔓 可拖'}</button>
        <button type="button" class="njd-foot-btn${state.prefs.autoPeek ? ' is-active' : ''}" data-njd-act="toggle-peek" title="闲置 3.6 秒后半缩进屏幕边缘">◐ 缩边</button>
        <button type="button" class="njd-foot-btn" data-njd-act="reset-pos" title="重置到右侧默认位置">↺ 复位</button>
      </div>
    `;
  }

  function getCustomItemsSig() {
    if (!state.customItems.size) return '';
    const parts = [];
    state.customItems.forEach((spec, id) => {
      try {
        const vis = (typeof spec.when === 'function') ? (spec.when() ? '1' : '0') : '1';
        const bd = typeof spec.badge === 'function' ? String(spec.badge() || '').trim() : String(spec.badge || '').trim();
        const sb = typeof spec.sub === 'function' ? String(spec.sub() || '').trim() : String(spec.sub || '').trim();
        const lb = String(spec.label || id);
        parts.push(`${id}:${vis}:${lb}:${sb}:${bd}:${spec.alert ? 1 : 0}:${spec.playing ? 1 : 0}`);
      } catch (_) {
        parts.push(`${id}:err`);
      }
    });
    return parts.join(',');
  }

  function syncUi(force) {
    if (state.cleaned || !rootEl) return;
    probeLiveModules();
    const lv = state.live;
    const fxOff = readGlobalFxOff();

    const otaAlert = isOtaAlertActive();
    const sig = [
      state.open ? 1 : 0,
      state.suppressed ? 1 : 0,
      state.prefs.locked ? 1 : 0,
      state.prefs.autoPeek ? 1 : 0,
      state.prefs.side,
      fxOff ? 1 : 0,
      lv.phoneBadgeText,
      lv.battleMode,
      lv.bgmPlaying ? 1 : 0,
      lv.bgmDucked ? 1 : 0,
      lv.bgmTitle,
      lv.charStudioAvailable ? 1 : 0,
      lv.workshopAvailable ? 1 : 0,
      lv.workshopAuthAvailable ? 1 : 0,
      lv.workshopAuthVerified ? 1 : 0,
      lv.workshopAuthProvider,
      otaAlert ? 1 : 0,
      lv.otaHasUpdate ? 1 : 0,
      lv.otaSafeMode ? 1 : 0,
      lv.otaReadyToReload ? 1 : 0,
      lv.otaCount,
      lv.otaCurrentVersion,
      lv.otaLatestVersion,
      lv.launcherSig,
      getCustomItemsSig()
    ].join('|');

    if (!force && sig === state.lastSnapSig) return;
    state.lastSnapSig = sig;

    rootEl.setAttribute('data-open', state.open ? '1' : '0');
    rootEl.setAttribute('data-suppressed', state.suppressed ? '1' : '0');
    rootEl.setAttribute('data-battle', lv.battleMode);
    rootEl.setAttribute('data-bgm', lv.bgmPlaying ? 'playing' : (lv.bgmDucked ? 'ducked' : 'idle'));
    rootEl.setAttribute('data-ota-alert', otaAlert ? '1' : '0');
    rootEl.setAttribute('data-locked', state.prefs.locked ? '1' : '0');
    rootEl.setAttribute('data-fx-off', fxOff ? '1' : '0');

    if (orbEl) {
      const ic = orbEl.querySelector('.njd-orb-ic');
      if (ic) ic.innerHTML = state.open ? SVG.close : SVG.hub;
      const badge = orbEl.querySelector('.njd-orb-badge');
      if (badge) {
        if (lv.phoneBadgeText) {
          badge.hidden = false;
          badge.textContent = lv.phoneBadgeText;
        } else {
          badge.hidden = true;
          badge.textContent = '';
        }
      }
      const updateDot = orbEl.querySelector('.njd-orb-update-dot');
      if (updateDot) {
        updateDot.hidden = !otaAlert;
      }
      orbEl.setAttribute('aria-expanded', state.open ? 'true' : 'false');
    }

    if (drawerEl) {
      drawerEl.hidden = !state.open;
      if (state.open) {
        renderDrawerContent();
      }
    }
  }

  function buildRoot() {
    removeElById(ROOT_ID);
    rootEl = doc.createElement('div');
    rootEl.id = ROOT_ID;
    rootEl.setAttribute('data-nj-ignore', '1');
    rootEl.setAttribute('data-side', state.prefs.side);
    rootEl.setAttribute('data-valign', 'bottom');
    rootEl.setAttribute('data-open', '0');
    rootEl.setAttribute('data-peek', '0');

    orbEl = doc.createElement('button');
    orbEl.type = 'button';
    orbEl.className = 'njd-orb';
    orbEl.title = '诺亚中控坞（点击展开小手机/战斗引擎/剧院/留声机/在线更新，拖拽自动吸边）';
    orbEl.setAttribute('aria-label', '诺亚中控坞');
    orbEl.setAttribute('aria-expanded', 'false');
    orbEl.innerHTML = `<span class="njd-orb-ic">${SVG.hub}</span><span class="njd-orb-badge" hidden></span><span class="njd-orb-dot" aria-hidden="true"></span><span class="njd-orb-update-dot" hidden aria-hidden="true"></span>`;

    drawerEl = doc.createElement('div');
    drawerEl.className = 'njd-drawer';
    drawerEl.setAttribute('role', 'menu');
    drawerEl.setAttribute('aria-label', '诺亚功能收纳抽屉');
    drawerEl.hidden = true;

    rootEl.appendChild(drawerEl);
    rootEl.appendChild(orbEl);
    doc.documentElement.appendChild(rootEl);

    bindOrbDrag();
    bindDrawerEvents();
    applyRootPosition();
    syncUi(true);
    scheduleIdlePeek();
  }

  // =========================================================================
  // 8. 统一 Pointer 拖拽 + 磁吸贴边（支持桌面鼠标与移动端触控）
  // =========================================================================
  let dragCtx = null;

  function unbindOrbDragDoc() {
    try { doc.removeEventListener('pointermove', onOrbPointerMove); } catch (_) {}
    try { doc.removeEventListener('pointerup', onOrbPointerUp); } catch (_) {}
    try { doc.removeEventListener('pointercancel', onOrbPointerCancel); } catch (_) {}
  }

  function bindOrbDragDoc() {
    unbindOrbDragDoc();
    doc.addEventListener('pointermove', onOrbPointerMove);
    doc.addEventListener('pointerup', onOrbPointerUp);
    doc.addEventListener('pointercancel', onOrbPointerCancel);
  }

  function onOrbPointerDown(ev) {
    if (ev.button != null && ev.button !== 0) return;
    setPeeking(false);
    clearIdleTimer();

    const rect = rootEl.getBoundingClientRect();
    const vp = getViewport();
    const size = getOrbSize();
    dragCtx = {
      pid: ev.pointerId,
      startX: ev.clientX,
      startY: ev.clientY,
      originL: rect.left,
      originT: rect.top,
      minL: vp.left + 4,
      maxL: Math.max(vp.left + 4, vp.left + vp.w - size - 4),
      minT: vp.top + (vp.isMobile ? 48 : 10),
      maxT: Math.max(vp.top + 10, vp.top + vp.h - size - (vp.isMobile ? 64 : 12)),
      curL: rect.left,
      curT: rect.top,
      moved: false
    };
    bindOrbDragDoc();
    try { orbEl.setPointerCapture(ev.pointerId); } catch (_) {}
  }

  function onOrbPointerMove(ev) {
    if (!dragCtx || ev.pointerId !== dragCtx.pid) return;
    if (state.prefs.locked) return;
    const dx = ev.clientX - dragCtx.startX;
    const dy = ev.clientY - dragCtx.startY;
    if (!dragCtx.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD) return;

    if (!dragCtx.moved) {
      dragCtx.moved = true;
      state.dragging = true;
      if (state.open) {
        state.open = false;
        syncUi(true);
      }
      rootEl.setAttribute('data-dragging', '1');
    }
    dragCtx.curL = clamp(Math.round(dragCtx.originL + dx), dragCtx.minL, dragCtx.maxL);
    dragCtx.curT = clamp(Math.round(dragCtx.originT + dy), dragCtx.minT, dragCtx.maxT);
    rootEl.style.left = dragCtx.curL + 'px';
    rootEl.style.top = dragCtx.curT + 'px';
  }

  function finishOrbDrag(ev, cancelled) {
    if (!dragCtx || ev.pointerId !== dragCtx.pid) return;
    const ctx = dragCtx;
    dragCtx = null;
    unbindOrbDragDoc();
    try { orbEl.releasePointerCapture(ev.pointerId); } catch (_) {}

    if (cancelled) {
      if (ctx.moved) {
        state.dragging = false;
        rootEl.setAttribute('data-dragging', '0');
        applyRootPosition();
        suppressClickUntil = Date.now() + 260;
      } else {
        suppressClickUntil = Date.now() + 220;
      }
      scheduleIdlePeek();
      return;
    }

    if (ctx.moved) {
      state.dragging = false;
      rootEl.setAttribute('data-dragging', '0');
      const vp = getViewport();
      const size = getOrbSize();
      const centerX = ctx.curL + size / 2;
      state.prefs.side = centerX < (vp.left + vp.w / 2) ? 'left' : 'right';
      state.prefs.yRatio = clamp((ctx.curT - vp.top) / Math.max(1, vp.h - size), 0.06, 0.88);
      savePrefs();
      rootEl.setAttribute('data-snapping', '1');
      applyRootPosition();
      scheduleDockTimer(() => { if (rootEl) rootEl.setAttribute('data-snapping', '0'); }, 260);
      suppressClickUntil = Date.now() + 260;
      scheduleIdlePeek();
    } else {
      // 轻点直接展开/收起（即使处于半缩隐态也一步到位）
      suppressClickUntil = Date.now() + 220;
      toggleDrawer();
    }
  }

  function onOrbPointerUp(ev) {
    finishOrbDrag(ev, false);
  }

  function onOrbPointerCancel(ev) {
    finishOrbDrag(ev, true);
  }

  function bindOrbDrag() {
    orbEl.addEventListener('pointerdown', onOrbPointerDown);
    orbEl.addEventListener('pointerenter', () => {
      if (state.peeking) setPeeking(false);
      clearIdleTimer();
    });
    orbEl.addEventListener('pointerleave', () => {
      if (!state.open && !state.dragging) scheduleIdlePeek();
    });
    orbEl.addEventListener('click', (ev) => {
      // 兼容键盘 Enter/Space 或脚本调用 .click()
      if (Date.now() < suppressClickUntil) {
        ev.preventDefault();
        return;
      }
      toggleDrawer();
    });
  }

  function bindDrawerEvents() {
    drawerEl.addEventListener('click', (ev) => {
      const target = ev.target && ev.target.closest ? ev.target.closest('button') : null;
      if (!target) return;

      const act = target.getAttribute('data-njd-act');
      if (act) {
        ev.stopPropagation();
        if (act === 'close') closeDrawer();
        else if (act === 'battle-settings') triggerBattleSettings();
        else if (act === 'bgm-toggle') triggerBgmToggle();
        else if (act === 'bgm-next') triggerBgmNext();
        else if (act === 'toggle-lock') {
          state.prefs.locked = !state.prefs.locked;
          savePrefs();
          applyRootPosition();
          syncUi(true);
        } else if (act === 'toggle-peek') {
          state.prefs.autoPeek = !state.prefs.autoPeek;
          savePrefs();
          if (!state.prefs.autoPeek) setPeeking(false);
          syncUi(true);
        } else if (act === 'reset-pos') {
          state.prefs.side = DEFAULT_PREFS.side;
          state.prefs.yRatio = DEFAULT_PREFS.yRatio;
          state.prefs.locked = false;
          savePrefs();
          applyRootPosition();
          syncUi(true);
        }
        return;
      }

      const openId = target.getAttribute('data-njd-open');
      if (!openId) return;
      ev.stopPropagation();
      if (openId === 'phone') triggerPhone();
      else if (openId === 'battle') triggerBattlePrimary();
      else if (openId === 'theater') triggerTheater();
      else if (openId === 'bgm') triggerBgmOpen();
      else if (openId === 'char-studio') triggerCharStudio();
      else if (openId === 'workshop') triggerWorkshop();
      else if (openId === 'ota-update') triggerOtaUpdate();
      else if (openId.indexOf('launcher:') === 0) {
        const rawId = openId.slice(9);
        closeDrawer();
        try {
          if (P.ChordHost && P.ChordHost.launcher && typeof P.ChordHost.launcher.open === 'function') {
            P.ChordHost.launcher.open(rawId);
          }
        } catch (_) {}
      } else if (openId.indexOf('custom:') === 0) {
        const rawId = openId.slice(7);
        const spec = state.customItems.get(rawId);
        closeDrawer();
        if (spec && typeof spec.onClick === 'function') {
          try { spec.onClick(); } catch (_) {}
        }
      }
    });
  }

  // =========================================================================
  // 9. 全局点击收起 / Esc 收起 / 视口自适应 / 宿主集成
  // =========================================================================
  function onDocPointerDown(ev) {
    if (!state.open || !rootEl) return;
    if (ev.target && rootEl.contains(ev.target)) return;
    closeDrawer();
  }

  function onDocKeydown(ev) {
    if (ev.key === 'Escape') {
      if (battleIdlePanelEl) {
        closeBattleIdlePanel();
        return;
      }
      if (state.otaFallbackOpen) {
        closeOtaFallbackModal();
        return;
      }
      if (state.open) {
        closeDrawer();
      }
    }
  }

  function onViewportChange() {
    if (state.cleaned) return;
    if (resizeTimer) P.clearTimeout(resizeTimer);
    resizeTimer = P.setTimeout(() => {
      resizeTimer = 0;
      applyRootPosition();
    }, 60);
  }

  function onFxToggle() {
    applyRootPosition();
    syncUi(true);
  }

  function onBattleSignal() {
    scheduleDockTimer(() => syncUi(true), 60);
  }

  function refreshHostLauncher() {
    try {
      if (P.ChordHost && P.ChordHost.launcher && typeof P.ChordHost.launcher.refresh === 'function') {
        P.ChordHost.launcher.refresh();
      }
    } catch (_) {}
  }

  function onChatChanged() {
    if (state.cleaned) return;
    if (!isOwnCard()) {
      cleanup();
      return;
    }
    syncUi(true);
  }

  // =========================================================================
  // 10. 对外开放 API（P.NoahDock）
  // =========================================================================
  const API = {
    version: DOCK_VERSION,
    isActive: () => !state.cleaned && doc.documentElement.getAttribute('data-nj-dock') === '1',
    open: openDrawer,
    close: closeDrawer,
    toggle: toggleDrawer,
    refresh: () => { applyRootPosition(); syncUi(true); },
    setLocked(v) {
      state.prefs.locked = Boolean(v);
      savePrefs();
      applyRootPosition();
      syncUi(true);
    },
    setAutoPeek(v) {
      state.prefs.autoPeek = Boolean(v);
      savePrefs();
      if (!state.prefs.autoPeek) setPeeking(false);
      else scheduleIdlePeek();
      syncUi(true);
    },
    resetPos() {
      state.prefs.side = DEFAULT_PREFS.side;
      state.prefs.yRatio = DEFAULT_PREFS.yRatio;
      state.prefs.locked = false;
      savePrefs();
      applyRootPosition();
      syncUi(true);
    },
    register(id, spec) {
      const key = String(id || '').trim();
      if (!key || !spec || typeof spec !== 'object') return false;
      state.customItems.set(key, spec);
      syncUi(true);
      return true;
    },
    unregister(id) {
      const ok = state.customItems.delete(String(id || '').trim());
      if (ok) syncUi(true);
      return ok;
    },
    getState() {
      return {
        version: DOCK_VERSION,
        active: !state.cleaned,
        open: state.open,
        peeking: state.peeking,
        suppressed: state.suppressed,
        prefs: Object.assign({}, state.prefs),
        live: Object.assign({}, state.live),
        customIds: Array.from(state.customItems.keys())
      };
    }
  };

  // =========================================================================
  // 11. 启动与幂等卸载
  // =========================================================================
  function cleanup() {
    if (state.cleaned) return;
    state.cleaned = true;
    clearIdleTimer();
    if (pollTimer) { P.clearInterval(pollTimer); pollTimer = 0; }
    if (resizeTimer) { P.clearTimeout(resizeTimer); resizeTimer = 0; }
    _pendingTimers.forEach(id => { try { P.clearTimeout(id); } catch (_) {} });
    _pendingTimers.clear();
    dragCtx = null;
    unbindOrbDragDoc();

    try { window.removeEventListener('pagehide', cleanup); } catch (_) {}
    try { window.removeEventListener('beforeunload', cleanup); } catch (_) {}
    try { doc.removeEventListener('pointerdown', onDocPointerDown, true); } catch (_) {}
    try { doc.removeEventListener('keydown', onDocKeydown); } catch (_) {}
    try { P.removeEventListener('resize', onViewportChange); } catch (_) {}
    try { P.removeEventListener('orientationchange', onViewportChange); } catch (_) {}
    try { if (P.visualViewport) P.visualViewport.removeEventListener('resize', onViewportChange); } catch (_) {}
    try { P.removeEventListener('nj:fx-toggle', onFxToggle); } catch (_) {}
    try { P.removeEventListener('nj:battle-overlay-changed', onBattleSignal); } catch (_) {}
    try { P.removeEventListener('nj:battle-active', onBattleSignal); } catch (_) {}
    try { P.removeEventListener('nj25d:battle-open', onBattleSignal); } catch (_) {}
    try { P.removeEventListener('nj25d:battle-close', onBattleSignal); } catch (_) {}
    try { P.removeEventListener('nj:battle-modal-changed', onBattleSignal); } catch (_) {}
    try { P.removeEventListener('nj:theater-state', onBattleSignal); } catch (_) {}
    try { P.removeEventListener('nj:stat-updated', onBattleSignal); } catch (_) {}
    try { P.removeEventListener('noah-ota:event', onHostOtaCustomEvent); } catch (_) {}
    unbindOtaCoreBus();

    try {
      const offFn = (typeof eventRemoveListener === 'function') ? eventRemoveListener
        : ((P && P.eventRemoveListener)
          || (P && P.TavernHelper && P.TavernHelper.eventRemoveListener)
          || (typeof eventOff === 'function' ? eventOff : (P && (P.eventOff || (P.TavernHelper && P.TavernHelper.eventOff)))));
      _boundTavernEvents.forEach(([evName, fn, handle]) => {
        try {
          if (handle && typeof handle.stop === 'function') handle.stop();
          else if (typeof offFn === 'function') offFn(evName, fn);
        } catch (_) {}
      });
    } catch (_) {}
    _boundTavernEvents.length = 0;

    try { doc.documentElement.removeAttribute('data-nj-dock'); } catch (_) {}
    state.otaFallbackOpen = false;
    closeBattleIdlePanel();
    if (otaFallbackEl && otaFallbackEl.parentNode) {
      try { otaFallbackEl.parentNode.removeChild(otaFallbackEl); } catch (_) {}
    }
    otaFallbackEl = null;
    removeElById('nj-dock-inline-toast');
    removeElById(OTA_FALLBACK_ID);
    removeElById(ROOT_ID);
    removeElById(STYLE_ID);
    rootEl = null;
    orbEl = null;
    drawerEl = null;

    if (P.NoahDock === API) {
      try { delete P.NoahDock; } catch (_) {}
    }
    if (P.__njDockCleanup === cleanup) {
      try { P.__njDockCleanup = null; } catch (_) {}
    }
    refreshHostLauncher();
    try { P.dispatchEvent(new CustomEvent('nj:dock-unmount')); } catch (_) {}
  }

  if (!isOwnCard()) return;

  P.NoahDock = API;
  P.__njDockCleanup = cleanup;
  doc.documentElement.setAttribute('data-nj-dock', '1');
  injectStyles();
  buildRoot();

  try { window.addEventListener('pagehide', cleanup); } catch (_) {}
  try { window.addEventListener('beforeunload', cleanup); } catch (_) {}
  doc.addEventListener('pointerdown', onDocPointerDown, true);
  doc.addEventListener('keydown', onDocKeydown);
  try { P.addEventListener('resize', onViewportChange); } catch (_) {}
  try { P.addEventListener('orientationchange', onViewportChange); } catch (_) {}
  try { if (P.visualViewport) P.visualViewport.addEventListener('resize', onViewportChange); } catch (_) {}
  try { P.addEventListener('nj:fx-toggle', onFxToggle); } catch (_) {}
  try { P.addEventListener('nj:battle-overlay-changed', onBattleSignal); } catch (_) {}
  try { P.addEventListener('nj:battle-active', onBattleSignal); } catch (_) {}
  try { P.addEventListener('nj25d:battle-open', onBattleSignal); } catch (_) {}
  try { P.addEventListener('nj25d:battle-close', onBattleSignal); } catch (_) {}
  try { P.addEventListener('nj:battle-modal-changed', onBattleSignal); } catch (_) {}
  try { P.addEventListener('nj:theater-state', onBattleSignal); } catch (_) {}
  try { P.addEventListener('nj:stat-updated', onBattleSignal); } catch (_) {}
  try { P.addEventListener('noah-ota:event', onHostOtaCustomEvent); } catch (_) {}
  bindOtaCoreBus();
  refreshOtaSnapshot();

  try {
    const ev = (typeof tavern_events !== 'undefined' && tavern_events) || (P && P.tavern_events) || {};
    const onFn = (typeof eventOn === 'function') ? eventOn : (P && P.eventOn);
    const chatEv = ev.CHAT_CHANGED || 'chat_id_changed';
    if (typeof onFn === 'function' && chatEv) {
      const handle = onFn(chatEv, onChatChanged);
      _boundTavernEvents.push([chatEv, onChatChanged, handle]);
    }
  } catch (_) {}

  // 轻量轮询同步未读红标、战局状态、留声机曲名与全屏退避态（战盘/剧院/大面板退避期间彻底静音，零周期 getComputedStyle）
  let _suppressedPollSkip = 0;
  pollTimer = P.setInterval(() => {
    if (state.cleaned) return;
    if (P && P.__njBattleOpen && state.suppressed) return;
    if (state.suppressed) {
      _suppressedPollSkip = (_suppressedPollSkip + 1) % 3;
      if (_suppressedPollSkip !== 0) return;
      if (isAnySuppressedFast()) return;
    } else {
      _suppressedPollSkip = 0;
    }
    syncUi(false);
  }, 450);

  // 通知宿主与已加载模块（如留声机玩法栏去重）
  refreshHostLauncher();
  scheduleDockTimer(refreshHostLauncher, 600);
  scheduleDockTimer(refreshHostLauncher, 1800);
  try { P.dispatchEvent(new CustomEvent('nj:dock-ready', { detail: { version: DOCK_VERSION } })); } catch (_) {}
})();
