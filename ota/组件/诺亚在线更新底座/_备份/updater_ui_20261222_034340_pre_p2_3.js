// @chord-script name="诺亚在线更新底座 · UI交互层" order=9 enabled=true info="解耦式在线更新 UI 交互层：悬浮球金色圆点适配、小手机设置页版本卡挂载、PC弹窗/手机BottomSheet自适应面板、三模式切换、四步进度条、大白话更新说明与存档安全保障、全屏静默与AI流式保护、一键回滚与安全模式恢复"
(() => {
  'use strict';

  // =========================================================================
  // 1. 宿主窗口探测（兼容所有 Tavern Helper 版本）
  // =========================================================================
  const P = (() => {
    try { if (window.top && window.top.document && window.top.document.documentElement) return window.top; } catch (_) {}
    try { if (window.parent && window.parent.document && window.parent.document.documentElement) return window.parent; } catch (_) {}
    return window;
  })();
  const doc = P && P.document;
  if (!doc || !doc.documentElement) return;

  // 若旧实例仍在，先幂等清理防止重复挂载与内存泄漏
  try {
    if (typeof P.__njOtaUiCleanup === 'function') P.__njOtaUiCleanup();
  } catch (_) {}

  // =========================================================================
  // 2. 常量与状态定义
  // =========================================================================
  const UI_VERSION = '1.0.0';
  const STYLE_ID = 'nj-ota-ui-style';
  const BACKDROP_ID = 'nj-ota-panel-backdrop';
  const TOAST_ID = 'nj-ota-toast-banner';
  const PHONE_CARD_ID = 'nj-ota-phone-card';
  const DOCK_ITEM_ID = 'noah-ota';
  const MODE_STORAGE_KEY = 'noah_ota_update_mode';
  const SAFE_MODE_STORAGE_KEY = 'noah_ota_safe_mode';
  const CRASH_COUNT_STORAGE_KEY = 'noah_ota_crash_count';
  const VALID_MODES = ['auto', 'notify', 'off'];
  const MODE_META = {
    auto: {
      label: '自动静默更新',
      short: '自动静默',
      desc: '后台自动检查、下载、校验并写入备槽，就绪后轻提示刷新'
    },
    notify: {
      label: '仅提示手动更新',
      short: '仅提示手动',
      desc: '发现新版本时亮起金色小圆点提示，由你手动点击下载并应用'
    },
    off: {
      label: '关闭自动更新',
      short: '已关闭自动',
      desc: '不执行自动检查，仅在手动点击「检查更新」时触发'
    }
  };
  const STEPS = [
    { id: 1, key: 'check', label: '检查清单' },
    { id: 2, key: 'download', label: '下载资产' },
    { id: 3, key: 'verify', label: 'SHA-256 校验' },
    { id: 4, key: 'ready', label: '写入槽位就绪' }
  ];
  const DOCK_BADGE_SELECTORS = [
    '#nj-dock-root .njd-orb',
    '#nj-phone-fab',
    '#chord-game-dock .cgd-btn',
    '[data-nj-phone-fab]',
    '[data-ota-badge-target]'
  ];

  function readStorage(key, fallback) {
    try {
      const v = P.localStorage && P.localStorage.getItem(key);
      if (v !== null && v !== undefined) return v;
    } catch (_) {}
    try {
      const v = window.localStorage && window.localStorage.getItem(key);
      if (v !== null && v !== undefined) return v;
    } catch (_) {}
    return fallback;
  }

  function writeStorage(key, val) {
    try {
      if (P.localStorage) {
        if (val === null) P.localStorage.removeItem(key);
        else P.localStorage.setItem(key, String(val));
        return true;
      }
    } catch (_) {}
    try {
      if (window.localStorage) {
        if (val === null) window.localStorage.removeItem(key);
        else window.localStorage.setItem(key, String(val));
        return true;
      }
    } catch (_) {}
    return false;
  }

  function loadPersistedMode() {
    const raw = String(readStorage(MODE_STORAGE_KEY, 'notify') || '').trim().toLowerCase();
    return VALID_MODES.indexOf(raw) >= 0 ? raw : 'notify';
  }

  function detectSafeModeFallback() {
    try {
      if (readStorage(SAFE_MODE_STORAGE_KEY, '') === '1') return true;
      const search = String((P.location && P.location.search) || '');
      if (/(?:^|[?&])(?:noah_ota_safe|ota_safe|safe_mode)=(?:1|true|yes)(?:&|$)/i.test(search)) return true;
    } catch (_) {}
    return false;
  }

  const state = {
    cleaned: false,
    panelOpen: false,
    isMobileSheet: false,
    mode: loadPersistedMode(),
    cardId: '',
    assetId: '',
    assets: [],
    pendingUpdates: [],
    currentVersion: '内置版',
    latestVersion: '',
    channel: 'stable',
    slot: 'A',
    prevSlot: '',
    safeMode: detectSafeModeFallback(),
    crashCount: Number(readStorage(CRASH_COUNT_STORAGE_KEY, '0')) || 0,
    hasUpdate: false,
    updateCount: 0,
    readyToReload: false,
    toastDismissed: false,
    busy: false,
    step: 0,           // 0=空闲, 1..4=四步进度
    stepState: 'idle', // 'idle' | 'running' | 'done' | 'error'
    progressPct: 0,
    statusText: '尚未检查更新',
    changelog: '',
    changelogItems: [],
    errorInfo: null,   // { code, stage, message, detail, time }
    errorExpanded: false,
    lastCheckAt: 0,
    coreBound: false,
    dockRegistered: false,
    phoneHookRegistered: false,
    aiGenerating: false,
    aiGenUpdatedAt: 0,
    deferredReloadPrompt: false,
    lastEventSig: '',
    lastEventTs: 0
  };

  // 资源与句柄追踪，确保 cleanup 零泄漏
  const timers = new Set();
  const intervals = new Set();
  const coreUnsubs = [];
  const tavernUnsubs = [];
  const domListeners = [];
  const observers = [];
  let backdropEl = null;
  let sheetEl = null;
  let toastEl = null;
  let touchDrag = null;
  let phoneRenderTimer = 0;

  function addManagedTimeout(fn, ms) {
    if (state.cleaned) return 0;
    const id = P.setTimeout(() => {
      timers.delete(id);
      if (state.cleaned) return;
      try { fn(); } catch (_) {}
    }, ms);
    timers.add(id);
    return id;
  }

  function addManagedInterval(fn, ms) {
    if (state.cleaned) return 0;
    const id = P.setInterval(() => {
      if (state.cleaned) return;
      try { fn(); } catch (_) {}
    }, ms);
    intervals.add(id);
    return id;
  }

  function bindEvent(target, type, fn, opts) {
    if (!target || typeof target.addEventListener !== 'function') return;
    try {
      target.addEventListener(type, fn, opts);
      domListeners.push([target, type, fn, opts]);
    } catch (_) {}
  }

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatTime(ts) {
    if (!ts) return '';
    try {
      const d = new Date(ts);
      const pad = n => String(n).padStart(2, '0');
      return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
    } catch (_) {
      return '';
    }
  }

  function getViewportWidth() {
    try {
      if (P.visualViewport && Number(P.visualViewport.width) > 0) return Number(P.visualViewport.width);
    } catch (_) {}
    return Number(P.innerWidth || (doc.documentElement && doc.documentElement.clientWidth) || 1024);
  }

  function computeIsMobileSheet() {
    const w = getViewportWidth();
    if (w <= 640) return true;
    try {
      if (w <= 768 && P.matchMedia && P.matchMedia('(pointer: coarse)').matches) return true;
    } catch (_) {}
    return false;
  }

  function detectDarkTheme() {
    try {
      const sh = doc.getElementById('nj-phone-shell');
      if (sh) {
        const t = sh.getAttribute('data-theme');
        if (t === 'dark') return true;
        if (t === 'light') return false;
      }
      if (P.matchMedia && P.matchMedia('(prefers-color-scheme: dark)').matches) return true;
    } catch (_) {}
    return true;
  }

  // =========================================================================
  // 2.5 战斗 / 剧场全屏静默探测与 AI 生成 / 流式输出保护
  // =========================================================================
  function isElementVisiblyShown(el, hiddenCls) {
    if (!el || !el.isConnected) return false;
    try {
      if (hiddenCls && el.classList && el.classList.contains(hiddenCls)) return false;
      if (el.classList && (el.classList.contains('displayNone') || el.classList.contains('nj-hidden'))) return false;
      if (el.style && el.style.display === 'none') return false;
      const cs = P.getComputedStyle ? P.getComputedStyle(el) : null;
      if (cs && (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) === 0)) return false;
      if (typeof el.getBoundingClientRect === 'function') {
        const rect = el.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return false;
      }
      return true;
    } catch (_) {
      return false;
    }
  }

  function isFullscreenImmersiveActive() {
    try {
      if (doc.fullscreenElement || doc.webkitFullscreenElement) return true;
    } catch (_) {}
    try {
      if (P.__NJ_THEATER_OPEN__ === true || P.__NJ_BATTLE_ACTIVE__ === true) return true;
      const ch = P.ChordHost;
      if (ch) {
        if (ch.theater && (ch.theater.isOpen === true || (typeof ch.theater.isActive === 'function' && ch.theater.isActive()))) return true;
        if (ch.battle && (ch.battle.isOpen === true || ch.battle.isFullscreen === true)) return true;
      }
    } catch (_) {}
    try {
      const theaterEl = doc.getElementById('nj-theater-overlay');
      if (isElementVisiblyShown(theaterEl)) return true;
      const battleEl = doc.getElementById('nj-battle-overlay');
      if (isElementVisiblyShown(battleEl)) return true;
      if (isElementVisiblyShown(doc.getElementById('njb-fx-composer-modal'))) return true;
      if (isElementVisiblyShown(doc.getElementById('njb-custom-enc-modal'), 'nj-hidden')) return true;
      const extra = doc.querySelector('[data-nj-battle-active="1"], [data-nj-theater-active="1"], .nj-battle-fullscreen.is-open, .nj-theater-fullscreen.is-open');
      if (isElementVisiblyShown(extra)) return true;
    } catch (_) {}
    return false;
  }

  function isAiGeneratingNow() {
    // 1) SillyTavern 上下文与流式处理器探测
    try {
      const st = P.SillyTavern || window.SillyTavern;
      const ctx = st && typeof st.getContext === 'function' ? st.getContext() : null;
      if (ctx) {
        const sp = ctx.streamingProcessor;
        if (sp && !sp.isFinished && !sp.isStopped) return true;
        if (ctx.is_send_press === true || ctx.isGenerating === true) return true;
      }
    } catch (_) {}
    try {
      if (P.is_send_press === true || P.is_generating === true || window.is_send_press === true) return true;
    } catch (_) {}
    // 2) DOM 实时探测（#mes_stop 可见或正在流式输出的消息节点）
    try {
      const stopBtn = doc.getElementById('mes_stop');
      if (stopBtn && isElementVisiblyShown(stopBtn, 'displayNone')) return true;
      const streamingNode = doc.querySelector('.mes.is_generating, [data-streaming="true"], .nj-theater-streaming');
      if (streamingNode) return true;
    } catch (_) {}
    // 3) 事件总线记录（5 分钟兜底过期，防极端异常卡死）
    if (state.aiGenerating) {
      if (state.aiGenUpdatedAt && (Date.now() - state.aiGenUpdatedAt) > 300000) {
        state.aiGenerating = false;
      } else {
        return true;
      }
    }
    return false;
  }

  function shouldSuppressPopup() {
    return isAiGeneratingNow() || isFullscreenImmersiveActive();
  }

  function bindTavernGenerationEvents() {
    const onStart = () => {
      state.aiGenerating = true;
      state.aiGenUpdatedAt = Date.now();
      if (toastEl) toastEl.classList.remove('is-show');
      if (state.panelOpen) renderPanel();
    };
    const onEnd = () => {
      state.aiGenerating = false;
      state.aiGenUpdatedAt = 0;
      if (state.deferredReloadPrompt && !shouldSuppressPopup()) {
        state.deferredReloadPrompt = false;
      }
      refreshAllViews();
    };
    const bindPairs = [
      ['GENERATION_STARTED', onStart],
      ['GENERATION_AFTER_COMMANDS', onStart],
      ['STREAM_TOKEN_RECEIVED', onStart],
      ['GENERATION_ENDED', onEnd],
      ['GENERATION_STOPPED', onEnd],
      ['GENERATION_FAILED', onEnd]
    ];
    try {
      const st = P.SillyTavern || window.SillyTavern;
      const ctx = st && typeof st.getContext === 'function' ? st.getContext() : null;
      const evTypes = (ctx && ctx.eventTypes) || P.event_types || (typeof event_types !== 'undefined' ? event_types : null) || {};
      const onFn = (typeof eventOn === 'function')
        ? eventOn
        : (P && typeof P.eventOn === 'function' ? P.eventOn : null);
      const offFn = (typeof eventRemoveListener === 'function')
        ? eventRemoveListener
        : (P && typeof P.eventRemoveListener === 'function' ? P.eventRemoveListener : null);
      const es = (ctx && ctx.eventSource) || P.eventSource;

      bindPairs.forEach(([key, handler]) => {
        const evName = evTypes[key] || key.toLowerCase();
        if (onFn) {
          try {
            const ret = onFn(evName, handler);
            if (typeof ret === 'function') tavernUnsubs.push(ret);
            else if (offFn) tavernUnsubs.push(() => { try { offFn(evName, handler); } catch (_) {} });
          } catch (_) {}
        } else if (es && typeof es.on === 'function') {
          try {
            es.on(evName, handler);
            if (typeof es.removeListener === 'function') {
              tavernUnsubs.push(() => { try { es.removeListener(evName, handler); } catch (_) {} });
            } else if (typeof es.off === 'function') {
              tavernUnsubs.push(() => { try { es.off(evName, handler); } catch (_) {} });
            }
          } catch (_) {}
        }
      });
    } catch (_) {}
  }

  function parsePlainChangelog(raw) {
    if (!raw) return [];
    let list = [];
    if (Array.isArray(raw)) {
      list = raw.map(item => {
        if (typeof item === 'string') return item;
        if (item && typeof item === 'object') return item.text || item.summary || item.title || item.desc || '';
        return '';
      });
    } else if (typeof raw === 'string') {
      list = raw.split(/\r?\n|；|;/);
    } else if (typeof raw === 'object') {
      const candidate = raw.plainNotes || raw.plain_notes || raw.highlights || raw.notes || raw.changelog || raw.releaseNotes || raw.summary;
      if (candidate && candidate !== raw) return parsePlainChangelog(candidate);
      return [];
    }
    const cleaned = [];
    for (let i = 0; i < list.length && cleaned.length < 5; i++) {
      const line = String(list[i] || '')
        .replace(/^\s*(?:[-*•·]+|\d+[.)、])\s*/, '')
        .replace(/[#`*_~]+/g, '')
        .replace(/\s+/g, ' ')
        .trim();
      if (line && cleaned.indexOf(line) < 0) cleaned.push(line);
    }
    return cleaned.slice(0, 5);
  }

  // =========================================================================
  // 3. 底座解耦交互层（P.NoahOTA 公开方法 + 事件总线 / CustomEvent 回退）
  // =========================================================================
  function getCore() {
    try {
      if (P.NoahOTA && typeof P.NoahOTA === 'object') return P.NoahOTA;
    } catch (_) {}
    try {
      if (window.NoahOTA && typeof window.NoahOTA === 'object') return window.NoahOTA;
    } catch (_) {}
    return null;
  }

  function normalizeUiMode(raw) {
    const m = String(raw || '').trim().toLowerCase();
    if (m === 'prompt') return 'notify';
    if (m === 'lock') return 'off';
    return VALID_MODES.indexOf(m) >= 0 ? m : '';
  }

  function normalizeSafeModeValue(val) {
    if (typeof val === 'boolean') return val;
    if (val && typeof val === 'object') {
      if (typeof val.active === 'boolean') return val.active;
      if (typeof val.safeMode === 'boolean') return val.safeMode;
      if (typeof val.enabled === 'boolean') return val.enabled;
    }
    return null;
  }

  function resolveCardContext() {
    const core = getCore();
    let cardId = state.cardId || '';
    let assetId = state.assetId || '';

    if (!cardId && core) {
      try {
        if (typeof core.getConfig === 'function') {
          const cfg = core.getConfig();
          if (cfg && cfg.cardId) cardId = String(cfg.cardId);
        }
      } catch (_) {}
      try {
        if (!cardId && typeof core.getBadgeState === 'function') {
          const b = core.getBadgeState();
          if (b && b.cardId) cardId = String(b.cardId);
        }
      } catch (_) {}
    }

    if ((!cardId || !assetId) && Array.isArray(state.assets) && state.assets.length) {
      const primary = state.assets.find(a => a && (a.rollbackSlot || a.prevSlot || a.activeSlot)) || state.assets[0];
      if (primary) {
        if (!cardId && primary.cardId) cardId = String(primary.cardId);
        if (!assetId && primary.assetId) assetId = String(primary.assetId);
      }
    }

    if ((!cardId || !assetId) && P.__NOAH_OTA_SHELLS__ && typeof P.__NOAH_OTA_SHELLS__ === 'object') {
      try {
        const keys = Object.keys(P.__NOAH_OTA_SHELLS__);
        for (let i = 0; i < keys.length; i++) {
          const rec = P.__NOAH_OTA_SHELLS__[keys[i]];
          if (rec && typeof rec === 'object') {
            if (!cardId && rec.cardId) cardId = String(rec.cardId);
            if (!assetId && rec.assetId) assetId = String(rec.assetId);
            if (cardId && assetId) break;
          }
        }
      } catch (_) {}
    }

    if (!cardId) {
      try {
        const bootCfg = P.NoahOTABoot && P.NoahOTABoot.DEFAULT_CFG;
        if (bootCfg && bootCfg.cardId && bootCfg.cardId !== 'default_card') cardId = String(bootCfg.cardId);
      } catch (_) {}
    }

    if (!assetId && Array.isArray(state.pendingUpdates) && state.pendingUpdates.length && state.pendingUpdates[0].assetId) {
      assetId = String(state.pendingUpdates[0].assetId);
    }

    return {
      cardId: cardId || 'noah-chord',
      assetId: assetId || 'main'
    };
  }

  function dispatchHostEvent(name, detail) {
    try {
      const Ctor = P.CustomEvent || CustomEvent;
      P.dispatchEvent(new Ctor(name, { detail: detail || {} }));
    } catch (_) {}
  }

  function syncModeToCore(mode, silentEvent) {
    const core = getCore();
    if (core) {
      try {
        let ret = null;
        if (typeof core.setMode === 'function') ret = core.setMode(mode);
        else if (typeof core.setUpdateMode === 'function') ret = core.setUpdateMode(mode);
        else if (typeof core.configure === 'function') ret = core.configure({ mode });
        else if (typeof core.setConfig === 'function') ret = core.setConfig({ mode, updateMode: mode });
        if (ret && typeof ret.then === 'function') ret.catch(() => {});
      } catch (_) {}
    }
    if (!silentEvent) {
      dispatchHostEvent('noah-ota:mode-changed', { mode });
    }
  }

  function applyCoreSnapshot(snap) {
    if (!snap || typeof snap !== 'object') return;

    if (snap.cardId) state.cardId = String(snap.cardId);
    if (snap.assetId) state.assetId = String(snap.assetId);

    // 1) 解包 badge
    const badge = (snap.badge && typeof snap.badge === 'object') ? snap.badge : null;
    if (badge) {
      if (badge.cardId && !state.cardId) state.cardId = String(badge.cardId);
      if (typeof badge.hasUpdate === 'boolean') state.hasUpdate = badge.hasUpdate;
      if (badge.count != null && Number.isFinite(Number(badge.count))) state.updateCount = Number(badge.count);
      if (badge.latestVersion) state.latestVersion = String(badge.latestVersion);
      const bSafe = normalizeSafeModeValue(badge.safeMode);
      if (bSafe !== null) state.safeMode = bSafe;
    }

    // 2) 解包 assets 数组（优先提取主资产的 activeVersion / activeSlot / prevSlot）
    if (Array.isArray(snap.assets)) {
      state.assets = snap.assets.slice();
      const primary = snap.assets.find(a => a && state.assetId && a.assetId === state.assetId)
        || snap.assets.find(a => a && (a.activeSlot || a.activeVersion || a.rollbackSlot || a.prevSlot))
        || snap.assets[0];
      if (primary && typeof primary === 'object') {
        if (primary.cardId && !state.cardId) state.cardId = String(primary.cardId);
        if (primary.assetId && !state.assetId) state.assetId = String(primary.assetId);
        if (primary.activeVersion || primary.version) {
          state.currentVersion = String(primary.activeVersion || primary.version);
        }
        if (primary.activeSlot || primary.slot) {
          state.slot = String(primary.activeSlot || primary.slot);
        }
        if (primary.prevSlot || primary.rollbackSlot || primary.prev) {
          state.prevSlot = String(primary.prevSlot || primary.rollbackSlot || primary.prev);
        }
        if (primary.channel) state.channel = String(primary.channel);
        if (primary.crashCount != null && Number.isFinite(Number(primary.crashCount))) {
          state.crashCount = Number(primary.crashCount);
        }
      }
    }

    // 3) 解包单资产 meta（如 getStatus(cardId, assetId) 返回）
    if (snap.meta && typeof snap.meta === 'object') {
      const m = snap.meta;
      if (m.cardId && !state.cardId) state.cardId = String(m.cardId);
      if (m.assetId && !state.assetId) state.assetId = String(m.assetId);
      if (m.activeVersion) state.currentVersion = String(m.activeVersion);
      if (m.activeSlot) state.slot = String(m.activeSlot);
      if (m.prevSlot || m.rollbackSlot) state.prevSlot = String(m.prevSlot || m.rollbackSlot);
      if (m.channel) state.channel = String(m.channel);
      if (m.crashCount != null && Number.isFinite(Number(m.crashCount))) state.crashCount = Number(m.crashCount);
      const mSafe = normalizeSafeModeValue(m.safeMode);
      if (mSafe !== null) state.safeMode = mSafe;
    }

    // 4) 顶层字段覆盖
    if (snap.activeVersion || snap.currentVersion || snap.version) {
      state.currentVersion = String(snap.activeVersion || snap.currentVersion || snap.version);
    }
    if (snap.latestVersion || snap.remoteVersion || snap.nextVersion) {
      state.latestVersion = String(snap.latestVersion || snap.remoteVersion || snap.nextVersion);
    }
    if (snap.channel) state.channel = String(snap.channel);
    if (snap.activeSlot || snap.slot || snap.active) {
      state.slot = String(snap.activeSlot || snap.slot || snap.active);
    }
    if (snap.prevSlot || snap.rollbackSlot || snap.prev) {
      state.prevSlot = String(snap.prevSlot || snap.rollbackSlot || snap.prev);
    }
    const topSafe = normalizeSafeModeValue(snap.safeMode !== undefined ? snap.safeMode : snap.isSafeMode);
    if (topSafe !== null) state.safeMode = topSafe;
    if (snap.crashCount != null && Number.isFinite(Number(snap.crashCount))) {
      state.crashCount = Number(snap.crashCount);
    }
    if (typeof snap.hasUpdate === 'boolean') state.hasUpdate = snap.hasUpdate;
    if (snap.count != null && Number.isFinite(Number(snap.count))) state.updateCount = Number(snap.count);
    if (typeof snap.readyToReload === 'boolean') state.readyToReload = snap.readyToReload;
    if (Array.isArray(snap.updates)) state.pendingUpdates = snap.updates.slice();
    const mappedMode = normalizeUiMode(snap.mode !== undefined ? snap.mode : snap.updateMode);
    if (mappedMode) {
      state.mode = mappedMode;
      writeStorage(MODE_STORAGE_KEY, state.mode);
    }

    // 5) 解析最多 5 条大白话更新说明
    const rawNotes = snap.plainNotes || snap.plain_notes || snap.highlights || snap.releaseNotes || snap.changelog || snap.notes
      || (snap.manifest && (snap.manifest.plainNotes || snap.manifest.plain_notes || snap.manifest.highlights || snap.manifest.releaseNotes || snap.manifest.changelog || snap.manifest.notes || snap.manifest.summary));
    if (rawNotes) {
      const parsed = parsePlainChangelog(rawNotes);
      if (parsed.length) {
        state.changelogItems = parsed;
        state.changelog = parsed.join('\n');
      }
    }
  }

  async function pullCoreState() {
    const core = getCore();
    if (!core) {
      state.safeMode = detectSafeModeFallback();
      return;
    }
    const { cardId, assetId } = resolveCardContext();
    try {
      // 1) 优先通过同步安全模式 API 立即更新（绝不对 Promise 用 Boolean()）
      if (typeof core.isSafeModeSync === 'function') {
        const syncSm = normalizeSafeModeValue(core.isSafeModeSync(cardId, assetId));
        if (syncSm !== null) state.safeMode = syncSm;
      }

      // 2) 拉取 getStatus() / getState() 并解包 activeVersion/activeSlot/prevSlot/badge/assets/safeMode
      let snap = null;
      if (typeof core.getStatus === 'function') snap = core.getStatus(cardId || undefined);
      else if (typeof core.getState === 'function') snap = core.getState();
      else if (typeof core.getInfo === 'function') snap = core.getInfo();
      else if (typeof core.snapshot === 'function') snap = core.snapshot();

      if (snap && typeof snap.then === 'function') {
        try {
          const res = await snap;
          if (state.cleaned) return;
          applyCoreSnapshot(res);
        } catch (_) {}
      } else if (snap) {
        applyCoreSnapshot(snap);
      }

      // 3) 若存在异步 isSafeMode()，正确 await 并解析 .active / boolean
      if (typeof core.isSafeMode === 'function') {
        try {
          const smRaw = core.isSafeMode(cardId, assetId);
          const smRes = (smRaw && typeof smRaw.then === 'function') ? await smRaw : smRaw;
          if (state.cleaned) return;
          const smBool = normalizeSafeModeValue(smRes);
          if (smBool !== null) state.safeMode = smBool;
        } catch (_) {}
      }

      refreshAllViews();
    } catch (_) {}
  }

  function isDupEvent(tag, payload) {
    const now = Date.now();
    let sig = tag;
    try {
      sig = tag + ':' + JSON.stringify(payload || {});
    } catch (_) {}
    if (sig === state.lastEventSig && (now - state.lastEventTs) < 60) return true;
    state.lastEventSig = sig;
    state.lastEventTs = now;
    return false;
  }

  function normalizeStepFromPayload(kind, p) {
    const rawStage = String((p && (p.stage || p.stepName || p.phase || p.status)) || kind || '').toLowerCase();
    const rawStepNum = p && Number(p.step);
    if (Number.isFinite(rawStepNum) && rawStepNum >= 1 && rawStepNum <= 4) return rawStepNum;
    if (/check|manifest/.test(rawStage)) return 1;
    if (/download|fetch|pull/.test(rawStage)) return 2;
    if (/verify|hash|sha|sign/.test(rawStage)) return 3;
    if (/switch|apply|write|slot|ready|done|complete|reload/.test(rawStage)) return 4;
    return state.step || 1;
  }

  function handleOtaEvent(rawName, payload) {
    if (state.cleaned) return;
    const p = (payload && typeof payload === 'object') ? payload : {};
    const effectiveRaw = (rawName === 'noah-ota:event' || rawName === 'event')
      ? (p.event || p.type || 'status')
      : rawName;
    const name = String(effectiveRaw || '').toLowerCase().replace(/^(?:noah-ota:|ota:)/, '');

    if (name === 'open-panel' || name === 'open_panel') {
      openPanel({ userInitiated: Boolean(p.userInitiated || p.manual) });
      return;
    }
    if (name === 'close-panel' || name === 'close_panel') { closePanel(); return; }
    if (name === 'toggle-panel' || name === 'toggle_panel') { togglePanel(); return; }

    if (isDupEvent(name, p)) return;

    applyCoreSnapshot(p);

    if (name === 'ready' && !p.version && !p.to && !p.toSlot && !p.slot && !p.readyToReload && p.phase !== 'ready') {
      bindCoreBus();
      pullCoreState().then(() => {
        if (!state.cleaned) syncModeToCore(state.mode, true);
      });
      refreshAllViews();
      return;
    }

    if (name === 'mode-changed' || name === 'mode_changed') {
      const m = normalizeUiMode(p.mode || p.updateMode);
      if (m) {
        state.mode = m;
        writeStorage(MODE_STORAGE_KEY, m);
      }
      refreshAllViews();
      return;
    }

    // 1) ota:check（区分 start / done / offline）
    if (name === 'checking' || name === 'check' || name === 'check_start') {
      const stage = String(p.stage || '').toLowerCase();
      if (stage === 'done') {
        state.busy = false;
        state.step = 1;
        state.stepState = 'done';
        state.errorInfo = null;
        if (p.hasUpdate) {
          state.hasUpdate = true;
          if (p.latestVersion || p.version) state.latestVersion = String(p.latestVersion || p.version);
          state.progressPct = 25;
          state.statusText = `发现新版本 ${state.latestVersion || ''}，可随时下载更新`.trim();
        } else {
          state.hasUpdate = false;
          state.progressPct = 100;
          state.statusText = String(p.message || '当前已是最新版本');
        }
        refreshAllViews();
        return;
      }
      if (stage === 'offline') {
        state.busy = false;
        state.step = 1;
        state.stepState = 'error';
        state.statusText = '当前处于离线状态或更新源暂不可达，不影响正常游玩';
        state.errorInfo = {
          code: String(p.error || p.code || 'OFFLINE'),
          stage: '检查清单',
          message: state.statusText,
          detail: String(p.detail || p.error || ''),
          time: formatTime(Date.now())
        };
        refreshAllViews();
        return;
      }
      state.busy = true;
      state.step = 1;
      state.stepState = 'running';
      state.progressPct = Number.isFinite(Number(p.percent)) ? Number(p.percent) : 15;
      state.statusText = String(p.message || '正在检查远程更新清单…');
      state.errorInfo = null;
      state.lastCheckAt = Date.now();
      refreshAllViews();
      return;
    }

    if (name === 'available' || name === 'update-available' || name === 'update_available') {
      state.busy = false;
      state.hasUpdate = true;
      if (p.version || p.latestVersion || p.remoteVersion) {
        state.latestVersion = String(p.version || p.latestVersion || p.remoteVersion);
      }
      state.step = 1;
      state.stepState = 'done';
      state.progressPct = 25;
      state.statusText = `发现新版本 ${state.latestVersion || ''}，等待下载应用`.trim();
      state.errorInfo = null;
      refreshAllViews();
      return;
    }

    if (name === 'up-to-date' || name === 'up_to_date' || name === 'no-update' || name === 'no_update') {
      state.busy = false;
      state.hasUpdate = false;
      state.step = 1;
      state.stepState = 'done';
      state.progressPct = 100;
      state.statusText = String(p.message || '当前已是最新版本');
      state.errorInfo = null;
      refreshAllViews();
      return;
    }

    // 2) ota:download（区分 start / done / failed）
    if (name === 'downloading' || name === 'download') {
      const stage = String(p.stage || '').toLowerCase();
      if (stage === 'failed') {
        state.busy = false;
        state.step = 2;
        state.stepState = 'error';
        const msg = String(p.message || p.error || '下载更新资产失败，已保留当前版本');
        state.statusText = msg;
        state.errorInfo = {
          code: String(p.code || p.error || 'DOWNLOAD_FAILED'),
          stage: '下载资产',
          message: msg,
          detail: String(p.detail || (p.assetId ? `asset=${p.assetId}` : '')),
          time: formatTime(Date.now())
        };
        refreshAllViews();
        return;
      }
      if (stage === 'done') {
        state.busy = true;
        state.step = 2;
        state.stepState = 'done';
        state.progressPct = 70;
        state.statusText = String(p.message || (p.assetId ? `资产 ${p.assetId} 下载完成，正在校验…` : '更新资产下载完成，准备校验…'));
        state.errorInfo = null;
        refreshAllViews();
        return;
      }
      state.busy = true;
      state.step = 2;
      state.stepState = 'running';
      const pct = Number(p.percent != null ? p.percent : p.progress);
      state.progressPct = Number.isFinite(pct) ? Math.max(25, Math.min(70, Math.round(25 + pct * 0.45))) : 45;
      state.statusText = String(p.message || (p.assetId ? `正在下载资产：${p.assetId}` : '正在四路竞速下载更新资产…'));
      state.errorInfo = null;
      refreshAllViews();
      return;
    }

    // 3) ota:verify（区分 ok=true / ok=false / running）
    if (name === 'verifying' || name === 'verify') {
      if (p.ok === false) {
        state.busy = false;
        state.step = 3;
        state.stepState = 'error';
        const code = String(p.reason || p.code || 'SHA256_VERIFY_FAILED');
        const msg = String(p.message || 'SHA-256 完整性校验未通过，已保留原槽位');
        state.statusText = msg;
        state.errorInfo = {
          code,
          stage: 'SHA-256 校验',
          message: msg,
          detail: [p.assetId ? `asset=${p.assetId}` : '', p.expected ? `expected=${p.expected}` : '', p.actual ? `actual=${p.actual}` : ''].filter(Boolean).join('\n'),
          time: formatTime(Date.now())
        };
        refreshAllViews();
        return;
      }
      if (p.ok === true) {
        state.busy = true;
        state.step = 3;
        state.stepState = 'done';
        state.progressPct = 88;
        state.statusText = String(p.message || 'SHA-256 校验通过，正在写入新槽位…');
        state.errorInfo = null;
        refreshAllViews();
        return;
      }
      state.busy = true;
      state.step = 3;
      state.stepState = 'running';
      state.progressPct = 78;
      state.statusText = String(p.message || '正在执行 SHA-256 完整性与签名校验…');
      state.errorInfo = null;
      refreshAllViews();
      return;
    }

    if (name === 'progress') {
      state.busy = p.done ? false : true;
      state.step = normalizeStepFromPayload(name, p);
      state.stepState = p.error ? 'error' : (p.done ? 'done' : 'running');
      if (Number.isFinite(Number(p.percent))) {
        state.progressPct = Math.max(0, Math.min(100, Math.round(Number(p.percent))));
      } else {
        state.progressPct = Math.min(100, state.step * 25);
      }
      if (p.message) state.statusText = String(p.message);
      if (state.step === 4 && (p.done || p.readyToReload)) {
        state.busy = false;
        state.readyToReload = true;
        state.toastDismissed = false;
        state.hasUpdate = true;
        if (shouldSuppressPopup()) state.deferredReloadPrompt = true;
      }
      refreshAllViews();
      return;
    }

    // 4) ota:switch（补全 switch 标准事件名）
    if (name === 'switch' || name === 'switched' || name === 'applied' || name === 'ready-to-reload' || name === 'ready_to_reload' || name === 'ready' || name === 'installed') {
      state.busy = false;
      state.step = 4;
      state.stepState = 'done';
      state.progressPct = 100;
      if (p.toSlot || p.to || p.slot || p.activeSlot) state.slot = String(p.toSlot || p.to || p.slot || p.activeSlot);
      if (p.fromSlot || p.from || p.prevSlot) state.prevSlot = String(p.fromSlot || p.from || p.prevSlot);
      if (p.version || p.activeVersion) state.latestVersion = String(p.version || p.activeVersion);
      state.hasUpdate = true;
      state.readyToReload = true;
      state.toastDismissed = false;
      state.errorInfo = null;
      if (shouldSuppressPopup()) state.deferredReloadPrompt = true;
      state.statusText = `新版本 ${state.latestVersion || ''} 已写入槽位 ${state.slot}，点击刷新应用`.replace(/\s+/g, ' ').trim();
      refreshAllViews();
      return;
    }

    // 5) ota:rollback
    if (name === 'rollback') {
      state.busy = false;
      if (p.ok === false) {
        state.stepState = 'error';
        const msg = String(p.message || (p.reason === 'NO_ROLLBACK_SLOT' ? '当前没有可回滚的上一槽位' : '槽位回滚失败'));
        state.statusText = msg;
        state.errorInfo = {
          code: String(p.reason || 'ROLLBACK_FAILED'),
          stage: '槽位回滚',
          message: msg,
          detail: String(p.detail || (p.assetId ? `asset=${p.assetId}` : '')),
          time: formatTime(Date.now())
        };
        refreshAllViews();
        return;
      }
      if (p.toSlot || p.to || p.slot) state.slot = String(p.toSlot || p.to || p.slot);
      if (p.fromSlot || p.from) state.prevSlot = String(p.fromSlot || p.from);
      if (p.version) state.currentVersion = String(p.version);
      state.readyToReload = true;
      state.toastDismissed = false;
      state.stepState = 'done';
      state.errorInfo = null;
      if (shouldSuppressPopup()) state.deferredReloadPrompt = true;
      state.statusText = `已回滚至槽位 ${state.slot}${p.reason ? `（${p.reason}）` : ''}，刷新后生效`;
      refreshAllViews();
      return;
    }

    // 6) ota:safe_mode（补全 safe_mode 标准事件名）
    if (name === 'safe_mode' || name === 'safe_mode_entered' || name === 'safe-mode-entered' || name === 'safe-mode') {
      const nextSafe = normalizeSafeModeValue(p.active !== undefined ? p.active : (p.enabled !== undefined ? p.enabled : (p.safeMode !== undefined ? p.safeMode : true)));
      state.safeMode = nextSafe !== null ? nextSafe : true;
      if (p.crashCount != null && Number.isFinite(Number(p.crashCount))) {
        state.crashCount = Number(p.crashCount);
      } else if (!state.safeMode) {
        state.crashCount = 0;
      }
      state.statusText = state.safeMode
        ? '已触发安全模式：当前跳过热更并直跑内置版本'
        : '已退出安全模式，可重新检查或应用在线更新';
      refreshAllViews();
      return;
    }

    if (name === 'safe_mode_exited' || name === 'safe-mode-exited') {
      state.safeMode = false;
      state.crashCount = 0;
      state.statusText = '已退出安全模式，可重新检查或应用在线更新';
      refreshAllViews();
      return;
    }

    if (name === 'safe_mode_skip' || name === 'safe-mode-skip') {
      state.safeMode = true;
      state.statusText = '安全模式生效中：已跳过热更缓存直跑内置代码';
      refreshAllViews();
      return;
    }

    // 7) ota:badge（补全 badge 标准事件名）
    if (name === 'badge') {
      if (typeof p.hasUpdate === 'boolean') state.hasUpdate = p.hasUpdate;
      if (p.count != null && Number.isFinite(Number(p.count))) state.updateCount = Number(p.count);
      const bSafe = normalizeSafeModeValue(p.safeMode);
      if (bSafe !== null) state.safeMode = bSafe;
      if (p.latestVersion) state.latestVersion = String(p.latestVersion);
      if (p.cardId) state.cardId = String(p.cardId);
      if (p.status === 'updated') {
        state.readyToReload = true;
        state.hasUpdate = true;
      }
      refreshAllViews();
      return;
    }

    if (name === 'verify_failed' || name === 'verify-failed' || name === 'error') {
      state.busy = false;
      state.step = name.indexOf('verify') >= 0 ? 3 : normalizeStepFromPayload(name, p);
      state.stepState = 'error';
      const code = String(p.code || p.reason || (name.indexOf('verify') >= 0 ? 'SHA256_VERIFY_FAILED' : 'OTA_ERROR'));
      const msg = String(p.message || p.error || (name.indexOf('verify') >= 0 ? 'SHA-256 或签名校验未通过，已保留原槽位' : '更新过程发生异常'));
      state.statusText = msg;
      state.errorInfo = {
        code,
        stage: (STEPS[state.step - 1] && STEPS[state.step - 1].label) || '更新流程',
        message: msg,
        detail: String(p.detail || p.stack || (p.assetId ? `asset=${p.assetId}` : '') || ''),
        time: formatTime(Date.now())
      };
      refreshAllViews();
      return;
    }

    // 8) ota:status 与兜底同步
    if (name === 'status') {
      if (p.stage === 'switch' && p.ok) {
        state.busy = false;
        state.step = 4;
        state.stepState = 'done';
        state.progressPct = 100;
        state.readyToReload = true;
        if (shouldSuppressPopup()) state.deferredReloadPrompt = true;
      } else if (p.stage === 'safe_mode') {
        const sVal = normalizeSafeModeValue(p.safeMode);
        if (sVal !== null) state.safeMode = sVal;
      }
    }
    if (p.message) state.statusText = String(p.message);
    refreshAllViews();
  }

  function bindCoreBus() {
    if (state.coreBound || state.cleaned) return false;
    const core = getCore();
    if (!core || typeof core.on !== 'function') return false;
    state.coreBound = true;

    const events = [
      // 标准核心事件（updater_core.js EVENTS）
      'ota:check', 'ota:download', 'ota:verify', 'ota:switch',
      'ota:rollback', 'ota:safe_mode', 'ota:badge', 'ota:status', 'ota:error',
      // 兼容扩展事件名
      'ota:checking', 'ota:available', 'ota:update_available', 'ota:up_to_date',
      'ota:progress', 'ota:downloading', 'ota:verifying', 'ota:verify_failed',
      'ota:switched', 'ota:applied', 'ota:ready',
      'ota:safe_mode_entered', 'ota:safe_mode_exited', 'ota:safe_mode_skip',
      'ota:mode_changed',
      'check', 'download', 'verify', 'switch', 'rollback', 'safe_mode', 'badge',
      'status', 'checking', 'available', 'up_to_date', 'progress', 'downloading',
      'verifying', 'verify_failed', 'switched', 'applied', 'ready',
      'safe_mode_entered', 'safe_mode_exited', 'safe_mode_skip', 'error', 'mode_changed'
    ];
    events.forEach(ev => {
      try {
        const fn = payload => handleOtaEvent(ev, payload);
        const unsub = core.on(ev, fn);
        if (typeof unsub === 'function') {
          coreUnsubs.push(unsub);
        } else if (typeof core.off === 'function') {
          coreUnsubs.push(() => { try { core.off(ev, fn); } catch (_) {} });
        }
      } catch (_) {}
    });

    // 挂载轻量 UI 句柄在底座命名空间内（不污染额外全局名）
    try {
      if (!core.ui || core.ui.__njOtaUiManaged) {
        core.ui = uiHandle;
      }
    } catch (_) {}

    pullCoreState().then(() => {
      if (!state.cleaned) syncModeToCore(state.mode, true);
    });
    return true;
  }

  function bindWindowCustomEvents() {
    // 统一监听 updater_core.js 派发的标准总线事件 noah-ota:event
    bindEvent(P, 'noah-ota:event', e => {
      const detail = (e && e.detail && typeof e.detail === 'object') ? e.detail : {};
      handleOtaEvent(detail.event || detail.type || 'ota:status', detail);
    });

    const names = [
      'noah-ota:ready',
      'noah-ota:status',
      'noah-ota:checking',
      'noah-ota:check',
      'noah-ota:available',
      'noah-ota:update-available',
      'noah-ota:up-to-date',
      'noah-ota:progress',
      'noah-ota:download',
      'noah-ota:downloading',
      'noah-ota:verify',
      'noah-ota:verifying',
      'noah-ota:verify-failed',
      'noah-ota:verify_failed',
      'noah-ota:switch',
      'noah-ota:switched',
      'noah-ota:applied',
      'noah-ota:ready-to-reload',
      'noah-ota:rollback',
      'noah-ota:badge',
      'noah-ota:safe_mode',
      'noah-ota:safe-mode',
      'noah-ota:safe_mode_entered',
      'noah-ota:safe_mode_exited',
      'noah-ota:safe_mode_skip',
      'noah-ota:error',
      'noah-ota:mode-changed',
      'noah-ota:open-panel',
      'noah-ota:close-panel',
      'noah-ota:toggle-panel'
    ];
    names.forEach(evName => {
      bindEvent(P, evName, e => {
        handleOtaEvent(evName, e && e.detail ? e.detail : {});
      });
    });
  }

  // =========================================================================
  // 4. 用户动作触发（解耦调用 P.NoahOTA 公开方法）
  // =========================================================================
  async function triggerCheckUpdate() {
    if (state.busy) return;
    handleOtaEvent('ota:check', { stage: 'start', message: '正在向多源镜像检查最新清单…' });
    const core = getCore();
    const { cardId } = resolveCardContext();
    const opts = { manual: true, mode: state.mode, channel: state.channel };
    const fn = core && (core.checkUpdate || core.checkForUpdates || core.check || core.checkNow);
    if (typeof fn === 'function') {
      try {
        const res = await fn.call(core, cardId, opts);
        if (state.cleaned) return;
        if (res && typeof res === 'object') {
          applyCoreSnapshot(res);
          if (res.offline) {
            handleOtaEvent('ota:check', { stage: 'offline', cardId, error: res.error || 'OFFLINE' });
          } else if (res.error) {
            handleOtaEvent('ota:error', { code: res.code || 'CHECK_FAILED', stage: 'check', message: String(res.error) });
          } else if (res.hasUpdate || res.available || (res.latestVersion && res.latestVersion !== state.currentVersion)) {
            handleOtaEvent('ota:check', Object.assign({ stage: 'done', hasUpdate: true, cardId }, res));
          } else if (state.step === 1 && state.stepState === 'running') {
            handleOtaEvent('ota:check', Object.assign({ stage: 'done', hasUpdate: false, cardId }, res));
          }
        } else if (state.step === 1 && state.stepState === 'running') {
          handleOtaEvent('ota:check', { stage: 'done', hasUpdate: false, cardId });
        }
      } catch (err) {
        handleOtaEvent('ota:error', {
          code: 'CHECK_EXCEPTION',
          stage: 'check',
          message: (err && err.message) ? err.message : String(err)
        });
      }
      return;
    }
    dispatchHostEvent('noah-ota:request-check', { cardId, manual: true, mode: state.mode, channel: state.channel });
    addManagedTimeout(() => {
      if (state.busy && state.step === 1 && state.stepState === 'running' && !getCore()) {
        handleOtaEvent('ota:error', {
          code: 'CORE_NOT_READY',
          stage: 'check',
          message: '未检测到在线更新核心（P.NoahOTA），请确认 updater_core.js 已启用'
        });
      }
    }, 1500);
  }

  async function triggerApplyUpdate() {
    if (state.busy) return;
    handleOtaEvent('ota:download', { stage: 'start', message: '正在启动资产下载与双槽写入…' });
    const core = getCore();
    const { cardId, assetId } = resolveCardContext();
    const updates = Array.isArray(state.pendingUpdates) ? state.pendingUpdates.slice() : [];
    const singleUpd = updates.length === 1 ? updates[0] : null;
    const opts = {
      manual: true,
      mode: state.mode,
      channel: state.channel,
      updates
    };
    // 仅单项可更新资产时传入 assetId；多项（或整卡）时不传 assetId 以命中 Core 整卡 updateCard 分支
    if (singleUpd) {
      opts.assetId = singleUpd.assetId || assetId;
      if (singleUpd.remoteVersion || state.latestVersion) opts.version = singleUpd.remoteVersion || state.latestVersion;
      if (singleUpd.sha256) opts.sha256 = singleUpd.sha256;
      if (singleUpd.path) opts.path = singleUpd.path;
    }
    const fn = core && (core.downloadAndApply || core.updateCard || core.applyUpdate || core.downloadAndInstall || core.update || core.install || core.installUpdate);
    if (typeof fn === 'function') {
      try {
        let res = await fn.call(core, cardId, opts);
        if (state.cleaned) return;
        // 若旧版核心的 downloadAndApply 需要 3 参且存在 updateCard，自动平滑回退整卡更新
        if (res && res.ok === false && fn === core.downloadAndApply && typeof core.updateCard === 'function' && /NO_SOURCES|MISSING|INVALID|EMPTY/i.test(String(res.error || ''))) {
          res = await core.updateCard(cardId, opts);
          if (state.cleaned) return;
        }
        if (res && typeof res === 'object') {
          applyCoreSnapshot(res);
          if (res.ok === false || res.error) {
            handleOtaEvent('ota:error', {
              code: res.reason || res.code || 'APPLY_FAILED',
              stage: 'download',
              message: String(res.message || res.error || '更新应用失败')
            });
          } else if (state.stepState === 'running' || !state.readyToReload) {
            handleOtaEvent('ota:switch', res);
          }
        }
      } catch (err) {
        handleOtaEvent('ota:error', {
          code: 'APPLY_EXCEPTION',
          stage: 'download',
          message: (err && err.message) ? err.message : String(err)
        });
      }
      return;
    }
    dispatchHostEvent('noah-ota:request-update', { cardId, opts, manual: true, mode: state.mode });
  }

  async function triggerRollback() {
    if (state.busy) return;
    const core = getCore();
    const { cardId, assetId } = resolveCardContext();
    const reason = 'manual_ui_rollback';
    const opts = { manual: true };
    const fn = core && (core.rollback || core.rollbackActive || core.rollbackAll);
    if (typeof fn === 'function') {
      try {
        state.busy = true;
        state.statusText = '正在执行槽位回滚…';
        refreshAllViews();
        const res = await fn.call(core, cardId, assetId, reason, opts);
        if (state.cleaned) return;
        state.busy = false;
        if (res && res.ok === false) {
          handleOtaEvent('ota:rollback', res);
        } else {
          handleOtaEvent('ota:rollback', Object.assign({ ok: true, reason: '用户手动回滚' }, res && typeof res === 'object' ? res : {}));
        }
      } catch (err) {
        state.busy = false;
        handleOtaEvent('ota:error', {
          code: 'ROLLBACK_EXCEPTION',
          stage: 'rollback',
          message: (err && err.message) ? err.message : String(err)
        });
      }
      return;
    }
    dispatchHostEvent('noah-ota:request-rollback', { cardId, assetId, reason, manual: true });
    state.statusText = '已发送回滚请求（等待核心响应）';
    refreshAllViews();
  }

  async function triggerExitSafeMode() {
    const core = getCore();
    const fn = core && (core.exitSafeMode || core.clearSafeMode || core.disableSafeMode);
    if (typeof fn === 'function') {
      try {
        await fn.call(core);
      } catch (_) {}
    } else {
      writeStorage(SAFE_MODE_STORAGE_KEY, null);
      writeStorage(CRASH_COUNT_STORAGE_KEY, '0');
      dispatchHostEvent('noah-ota:request-exit-safe-mode', { manual: true });
    }
    handleOtaEvent('ota:safe_mode', { active: false, reason: 'recovered' });
  }

  function setMode(mode) {
    const m = String(mode || '').toLowerCase();
    if (VALID_MODES.indexOf(m) < 0) return;
    state.mode = m;
    writeStorage(MODE_STORAGE_KEY, m);
    syncModeToCore(m, false);
    refreshAllViews();
  }

  function triggerReload() {
    // AI 生成 / 流式输出期间绝不触发页面刷新，保护正在输出的对话
    if (isAiGeneratingNow()) {
      state.deferredReloadPrompt = true;
      state.statusText = 'AI 正在生成回复，已拦截刷新以保护当前对话，请等生成完成后再刷新';
      refreshAllViews();
      return false;
    }
    try {
      if (P.location && typeof P.location.reload === 'function') {
        P.location.reload();
        return true;
      }
    } catch (_) {}
    try {
      window.location.reload();
      return true;
    } catch (_) {}
    return false;
  }

  // =========================================================================
  // 5. 样式注入（自适应 PC 居中弹窗 / 手机 Bottom Sheet + 金色圆点 + 版本卡 + Toast）
  // =========================================================================
  function injectStyles() {
    const old = doc.getElementById(STYLE_ID);
    if (old && old.parentNode) old.parentNode.removeChild(old);
    const st = doc.createElement('style');
    st.id = STYLE_ID;
    st.textContent = `
/* 悬浮球/悬浮坞角标金色圆点（#f59e0b / #eab308） */
.nj-ota-golddot,
.nj-ota-reddot {
  position: absolute;
  top: -3px;
  right: -3px;
  width: 11px;
  height: 11px;
  border-radius: 50%;
  background: linear-gradient(135deg, #eab308 0%, #f59e0b 100%);
  border: 2px solid #fff;
  box-shadow: 0 0 0 2px rgba(245, 158, 11, 0.34), 0 2px 6px rgba(0, 0, 0, 0.35);
  z-index: 20;
  pointer-events: auto;
  cursor: pointer;
  animation: njOtaPulse 2s infinite;
}
.nj-ota-golddot.is-safe,
.nj-ota-reddot.is-safe {
  background: #f59e0b;
  box-shadow: 0 0 0 2px rgba(234, 179, 8, 0.38), 0 2px 6px rgba(0, 0, 0, 0.35);
}
@keyframes njOtaPulse {
  0%, 100% { transform: scale(1); opacity: 1; }
  50% { transform: scale(1.16); opacity: 0.88; }
}

/* 自适应更新面板（PC 居中弹窗 + 手机 Bottom Sheet） */
#${BACKDROP_ID} {
  --ota-bg: #171c28;
  --ota-card: #1f2636;
  --ota-card-alt: rgba(255, 255, 255, 0.05);
  --ota-ink: #f3f5f9;
  --ota-muted: #9aa4b8;
  --ota-line: rgba(255, 255, 255, 0.12);
  --ota-pri: #3b82f6;
  --ota-pri-ink: #ffffff;
  --ota-ok: #22c55e;
  --ota-warn: #f59e0b;
  --ota-err: #ef4444;
  position: fixed;
  inset: 0;
  z-index: 2147483000;
  background: rgba(8, 11, 18, 0.56);
  backdrop-filter: blur(4px);
  -webkit-backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  box-sizing: border-box;
  font-family: "PingFang SC", "Noto Sans SC", "Microsoft YaHei", system-ui, sans-serif;
  font-size: 13px;
  line-height: 1.5;
  color: var(--ota-ink);
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.2s ease;
}
#${BACKDROP_ID}[data-theme="light"] {
  --ota-bg: #fafbfd;
  --ota-card: #ffffff;
  --ota-card-alt: #f1f5f9;
  --ota-ink: #111827;
  --ota-muted: #64748b;
  --ota-line: rgba(15, 23, 42, 0.12);
  --ota-pri: #2563eb;
  --ota-pri-ink: #ffffff;
}
#${BACKDROP_ID}.is-open {
  opacity: 1;
  pointer-events: auto;
}
#${BACKDROP_ID}[data-layout="sheet"] {
  align-items: flex-end;
  padding: 0;
}
#${BACKDROP_ID} * { box-sizing: border-box; }

.nj-ota-sheet {
  width: 100%;
  max-width: 480px;
  max-height: 86vh;
  max-height: 86dvh;
  background: var(--ota-bg);
  border: 1px solid var(--ota-line);
  border-radius: 16px;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.42);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  transform: translateY(14px) scale(0.98);
  transition: transform 0.22s cubic-bezier(0.22, 1, 0.36, 1);
}
#${BACKDROP_ID}.is-open .nj-ota-sheet {
  transform: translateY(0) scale(1);
}
#${BACKDROP_ID}[data-layout="sheet"] .nj-ota-sheet {
  max-width: 100%;
  border-radius: 18px 18px 0 0;
  border-bottom: none;
  padding-bottom: env(safe-area-inset-bottom, 0px);
  transform: translateY(100%);
}
#${BACKDROP_ID}[data-layout="sheet"].is-open .nj-ota-sheet {
  transform: translateY(0);
}
.nj-ota-sheet.is-dragging {
  transition: none !important;
}

.nj-ota-drag-zone {
  display: none;
  padding: 10px 0 4px;
  justify-content: center;
  touch-action: none;
  cursor: grab;
}
#${BACKDROP_ID}[data-layout="sheet"] .nj-ota-drag-zone {
  display: flex;
}
.nj-ota-drag-bar {
  width: 40px;
  height: 4px;
  border-radius: 99px;
  background: var(--ota-muted);
  opacity: 0.45;
}

.nj-ota-hd {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 14px 16px 12px;
  border-bottom: 1px solid var(--ota-line);
}
#${BACKDROP_ID}[data-layout="sheet"] .nj-ota-hd {
  padding-top: 6px;
}
.nj-ota-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 15px;
  font-weight: 700;
}
.nj-ota-close {
  width: 30px;
  height: 30px;
  border-radius: 8px;
  border: 1px solid var(--ota-line);
  background: var(--ota-card-alt);
  color: var(--ota-ink);
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
}
.nj-ota-close:hover { opacity: 0.85; }

.nj-ota-body {
  padding: 14px 16px 18px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 12px;
  -webkit-overflow-scrolling: touch;
}

.nj-ota-meta-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}
.nj-ota-meta-item {
  background: var(--ota-card);
  border: 1px solid var(--ota-line);
  border-radius: 10px;
  padding: 8px 10px;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.nj-ota-meta-k {
  font-size: 11px;
  color: var(--ota-muted);
}
.nj-ota-meta-v {
  font-size: 13px;
  font-weight: 700;
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}

.nj-ota-pill {
  display: inline-flex;
  align-items: center;
  padding: 1px 7px;
  border-radius: 99px;
  font-size: 11px;
  font-weight: 600;
  background: var(--ota-card-alt);
  color: var(--ota-muted);
  border: 1px solid var(--ota-line);
}
.nj-ota-pill.ok { color: var(--ota-ok); border-color: rgba(34, 197, 94, 0.4); background: rgba(34, 197, 94, 0.12); }
.nj-ota-pill.warn { color: var(--ota-warn); border-color: rgba(245, 158, 11, 0.45); background: rgba(245, 158, 11, 0.14); }
.nj-ota-pill.err { color: var(--ota-err); border-color: rgba(239, 68, 68, 0.45); background: rgba(239, 68, 68, 0.14); }
.nj-ota-pill.pri { color: var(--ota-pri); border-color: rgba(59, 130, 246, 0.45); background: rgba(59, 130, 246, 0.14); }

.nj-ota-sec {
  background: var(--ota-card);
  border: 1px solid var(--ota-line);
  border-radius: 12px;
  padding: 11px 12px;
  display: flex;
  flex-direction: column;
  gap: 9px;
}
.nj-ota-sec-hd {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 12px;
  font-weight: 700;
  color: var(--ota-ink);
}

/* 四步进度条 */
.nj-ota-steps {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 6px;
}
.nj-ota-step {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 4px;
  font-size: 11px;
  color: var(--ota-muted);
}
.nj-ota-step-dot {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  border: 1.5px solid var(--ota-line);
  background: var(--ota-card-alt);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  font-weight: 700;
}
.nj-ota-step.is-done { color: var(--ota-ok); }
.nj-ota-step.is-done .nj-ota-step-dot {
  border-color: var(--ota-ok);
  background: rgba(34, 197, 94, 0.18);
  color: var(--ota-ok);
}
.nj-ota-step.is-active { color: var(--ota-pri); font-weight: 600; }
.nj-ota-step.is-active .nj-ota-step-dot {
  border-color: var(--ota-pri);
  background: rgba(59, 130, 246, 0.18);
  color: var(--ota-pri);
}
.nj-ota-step.is-error { color: var(--ota-err); font-weight: 600; }
.nj-ota-step.is-error .nj-ota-step-dot {
  border-color: var(--ota-err);
  background: rgba(239, 68, 68, 0.18);
  color: var(--ota-err);
}

.nj-ota-bar-track {
  width: 100%;
  height: 6px;
  border-radius: 99px;
  background: var(--ota-card-alt);
  overflow: hidden;
}
.nj-ota-bar-fill {
  height: 100%;
  border-radius: 99px;
  background: var(--ota-pri);
  transition: width 0.25s ease;
}
.nj-ota-bar-fill.is-done { background: var(--ota-ok); }
.nj-ota-bar-fill.is-error { background: var(--ota-err); }
.nj-ota-status-line {
  font-size: 12px;
  color: var(--ota-muted);
  word-break: break-word;
}

/* 大白话更新说明与存档安全保障 */
.nj-ota-safe-banner {
  border: 1px solid rgba(34, 197, 94, 0.36);
  background: rgba(34, 197, 94, 0.1);
  border-radius: 10px;
  padding: 8px 10px;
  font-size: 12px;
  color: var(--ota-ink);
  display: flex;
  align-items: flex-start;
  gap: 7px;
  line-height: 1.45;
}
.nj-ota-guard-banner {
  border: 1px solid rgba(245, 158, 11, 0.42);
  background: rgba(245, 158, 11, 0.12);
  border-radius: 10px;
  padding: 8px 10px;
  font-size: 12px;
  color: var(--ota-warn);
  line-height: 1.45;
}
.nj-ota-notes-list {
  margin: 0;
  padding-left: 18px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 12px;
  color: var(--ota-ink);
}
.nj-ota-notes-list li {
  line-height: 1.45;
  word-break: break-word;
}

/* 错误详情盒子 */
.nj-ota-err-box {
  border: 1px solid rgba(239, 68, 68, 0.4);
  background: rgba(239, 68, 68, 0.09);
  border-radius: 10px;
  padding: 9px 10px;
  font-size: 12px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.nj-ota-err-hd {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  color: var(--ota-err);
  font-weight: 700;
}
.nj-ota-err-pre {
  margin: 0;
  padding: 7px 8px;
  border-radius: 6px;
  background: rgba(0, 0, 0, 0.22);
  color: var(--ota-ink);
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 11px;
  white-space: pre-wrap;
  word-break: break-all;
}

/* 三模式切换 */
.nj-ota-modes {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.nj-ota-mode-btn {
  width: 100%;
  text-align: left;
  padding: 9px 10px;
  border-radius: 10px;
  border: 1px solid var(--ota-line);
  background: var(--ota-card-alt);
  color: var(--ota-ink);
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 2px;
  transition: border-color 0.15s, background 0.15s;
}
.nj-ota-mode-btn.is-on {
  border-color: var(--ota-pri);
  background: rgba(59, 130, 246, 0.14);
}
.nj-ota-mode-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 12.5px;
  font-weight: 700;
}
.nj-ota-mode-desc {
  font-size: 11px;
  color: var(--ota-muted);
}

/* 按钮组 */
.nj-ota-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.nj-ota-btn {
  flex: 1 1 auto;
  min-height: 36px;
  padding: 7px 12px;
  border-radius: 9px;
  border: 1px solid var(--ota-line);
  background: var(--ota-card-alt);
  color: var(--ota-ink);
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
}
.nj-ota-btn:disabled { opacity: 0.52; cursor: not-allowed; }
.nj-ota-btn.pri { background: var(--ota-pri); border-color: var(--ota-pri); color: var(--ota-pri-ink); }
.nj-ota-btn.warn { background: rgba(245, 158, 11, 0.16); border-color: rgba(245, 158, 11, 0.5); color: var(--ota-warn); }
.nj-ota-btn.ok { background: var(--ota-ok); border-color: var(--ota-ok); color: #052e16; }
.nj-ota-btn.sm { min-height: 28px; padding: 4px 9px; font-size: 11.5px; flex: 0 0 auto; }

/* 轻量非阻塞刷新提示条（Toast / Banner） */
#${TOAST_ID} {
  position: fixed;
  left: 50%;
  bottom: calc(18px + env(safe-area-inset-bottom, 0px));
  transform: translate(-50%, 16px);
  z-index: 2147482900;
  max-width: calc(100vw - 24px);
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px 10px 14px;
  border-radius: 999px;
  background: rgba(20, 27, 42, 0.94);
  color: #f8fafc;
  border: 1px solid rgba(59, 130, 246, 0.55);
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.36);
  font-family: "PingFang SC", "Noto Sans SC", "Microsoft YaHei", system-ui, sans-serif;
  font-size: 12.5px;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.2s ease, transform 0.2s ease;
}
#${TOAST_ID}.is-show {
  opacity: 1;
  transform: translate(-50%, 0);
  pointer-events: auto;
}
.nj-ota-toast-msg {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 240px;
}
.nj-ota-toast-act {
  border: none;
  border-radius: 999px;
  padding: 5px 11px;
  background: #3b82f6;
  color: #fff;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  flex: 0 0 auto;
}
.nj-ota-toast-x {
  border: none;
  background: transparent;
  color: #94a3b8;
  cursor: pointer;
  font-size: 14px;
  padding: 2px 4px;
  line-height: 1;
  flex: 0 0 auto;
}

/* 小手机设置页版本卡 */
#${PHONE_CARD_ID} {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
#${PHONE_CARD_ID} .nj-ota-pc-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 6px;
  font-size: 11.5px;
}
#${PHONE_CARD_ID} .nj-ota-pc-kv {
  padding: 6px 8px;
  border-radius: 8px;
  background: var(--nj-chip, rgba(127,127,127,0.1));
  display: flex;
  flex-direction: column;
  gap: 1px;
}
#${PHONE_CARD_ID} .nj-ota-pc-k {
  font-size: 10.5px;
  color: var(--nj-muted, #6b7280);
}
#${PHONE_CARD_ID} .nj-ota-pc-v {
  font-weight: 700;
  color: var(--nj-ink, inherit);
}
#${PHONE_CARD_ID} .nj-ota-pc-acts {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
`;
    (doc.head || doc.documentElement).appendChild(st);
  }

  // =========================================================================
  // 6. 功能 1：悬浮球金色圆点提示适配器
  // =========================================================================
  function shouldShowUpdateDot() {
    return Boolean(state.hasUpdate || state.readyToReload || state.safeMode);
  }

  function syncDockIntegration() {
    if (state.cleaned) return;
    const needDot = shouldShowUpdateDot();

    // 1) 若存在诺亚悬浮坞公开注册接口，注册「在线更新」条目
    try {
      if (P.NoahDock && typeof P.NoahDock.register === 'function') {
        if (!state.dockRegistered) {
          state.dockRegistered = true;
          P.NoahDock.register(DOCK_ITEM_ID, {
            id: DOCK_ITEM_ID,
            label: '在线更新',
            icon: '⬆',
            order: 92,
            sub: () => state.safeMode
              ? '安全模式 · 点击管理'
              : (state.readyToReload
                ? '新版本已就绪 · 点击刷新'
                : (state.hasUpdate ? `发现新版本 ${state.latestVersion || ''}`.trim() : `${state.currentVersion} · 槽位 ${state.slot}`)),
            badge: () => state.safeMode ? '安全' : (state.readyToReload ? '就绪' : (state.hasUpdate ? '新' : '')),
            alert: needDot,
            onClick: () => openPanel({ userInitiated: true })
          });
        } else if (typeof P.NoahDock.refresh === 'function') {
          P.NoahDock.refresh();
        }
      }
    } catch (_) {}

    // 2) 自动探测悬浮坞主控球 / 小手机悬浮球 / 通用悬浮球入口并安全挂接或移除金色小圆点
    let matchedAny = false;
    DOCK_BADGE_SELECTORS.forEach(sel => {
      let nodes = [];
      try { nodes = Array.from(doc.querySelectorAll(sel)); } catch (_) { nodes = []; }
      nodes.forEach(host => {
        if (!host || !host.querySelector) return;
        matchedAny = true;
        const existing = host.querySelector('[data-nj-ota-dot="1"]');
        if (!needDot) {
          if (existing && existing.parentNode) existing.parentNode.removeChild(existing);
          return;
        }
        if (existing) {
          existing.classList.add('nj-ota-golddot');
          existing.classList.toggle('is-safe', state.safeMode && !state.hasUpdate && !state.readyToReload);
          existing.title = state.safeMode
            ? '在线更新处于安全模式，点击查看'
            : (state.readyToReload ? '新版本已就绪，点击刷新应用' : '发现新版本，点击打开更新面板');
          return;
        }
        try {
          const cs = P.getComputedStyle ? P.getComputedStyle(host) : null;
          if (cs && cs.position === 'static') {
            host.style.position = 'relative';
          }
        } catch (_) {}
        const dot = doc.createElement('span');
        dot.className = 'nj-ota-golddot' + (state.safeMode && !state.hasUpdate && !state.readyToReload ? ' is-safe' : '');
        dot.setAttribute('data-nj-ota-dot', '1');
        dot.setAttribute('role', 'button');
        dot.setAttribute('aria-label', '在线更新金色提示');
        dot.title = state.safeMode
          ? '在线更新处于安全模式，点击查看'
          : (state.readyToReload ? '新版本已就绪，点击刷新应用' : '发现新版本，点击打开更新面板');
        dot.addEventListener('click', ev => {
          ev.stopPropagation();
          ev.preventDefault();
          openPanel({ userInitiated: true });
        });
        host.appendChild(dot);
      });
    });
    return matchedAny;
  }

  function removeAllUpdateDots() {
    try {
      const dots = doc.querySelectorAll('[data-nj-ota-dot="1"]');
      dots.forEach(el => { if (el.parentNode) el.parentNode.removeChild(el); });
    } catch (_) {}
  }

  // =========================================================================
  // 7. 功能 2：小手机设置页版本卡挂载器
  // =========================================================================
  function buildPhoneCardHtml() {
    const modeInfo = MODE_META[state.mode] || MODE_META.notify;
    const safeLabel = state.safeMode ? '安全模式（跳过热更）' : '正常运行';
    const statusBadge = state.safeMode
      ? '安全模式'
      : (state.readyToReload ? '待刷新生效' : (state.hasUpdate ? '有新版本' : '已就绪'));
    return `
      <div class="njp-row" style="margin-bottom:2px">
        <span style="font-weight:700;color:var(--nj-ink)">🔄 在线更新 / 版本卡</span>
        <span class="njp-status-pill${state.safeMode ? '' : ' ok'}">${esc(statusBadge)}</span>
      </div>
      <div class="nj-ota-pc-grid">
        <div class="nj-ota-pc-kv">
          <span class="nj-ota-pc-k">当前版本</span>
          <span class="nj-ota-pc-v">${esc(state.currentVersion)}${state.latestVersion && state.latestVersion !== state.currentVersion ? ` → ${esc(state.latestVersion)}` : ''}</span>
        </div>
        <div class="nj-ota-pc-kv">
          <span class="nj-ota-pc-k">更新通道</span>
          <span class="nj-ota-pc-v">${esc(state.channel)}</span>
        </div>
        <div class="nj-ota-pc-kv">
          <span class="nj-ota-pc-k">活跃槽位 A/B</span>
          <span class="nj-ota-pc-v">槽位 ${esc(state.slot)}${state.prevSlot ? `（备槽 ${esc(state.prevSlot)}）` : ''}</span>
        </div>
        <div class="nj-ota-pc-kv">
          <span class="nj-ota-pc-k">安全模式 / 模式</span>
          <span class="nj-ota-pc-v">${esc(safeLabel)} · ${esc(modeInfo.short)}</span>
        </div>
      </div>
      <div class="njp-muted" style="font-size:11.5px">${esc(state.statusText)}</div>
      <div class="nj-ota-pc-acts">
        <button type="button" class="njp-btn sm pri" data-ota-pc-act="check"${state.busy ? ' disabled' : ''}>${state.busy ? '检查中…' : '检查更新'}</button>
        <button type="button" class="njp-btn sm" data-ota-pc-act="open-panel">打开更新面板</button>
        ${state.safeMode ? '<button type="button" class="njp-btn sm" data-ota-pc-act="exit-safe">退出安全模式</button>' : ''}
        ${state.readyToReload ? '<button type="button" class="njp-btn sm pri" data-ota-pc-act="reload">立即刷新</button>' : ''}
      </div>
    `;
  }

  function isPhoneSettingsActive(shell) {
    if (!shell) return false;
    const titleEl = shell.querySelector('.njp-top-title');
    if (titleEl && /设置/.test(String(titleEl.textContent || ''))) return true;
    const bodyEl = shell.querySelector('.njp-body');
    if (!bodyEl) return false;
    if (bodyEl.querySelector('details[data-njp-det="api"]')) return true;
    const backBtn = bodyEl.querySelector('[data-njp="settings-toggle"]');
    if (backBtn && /返回终端/.test(String(backBtn.textContent || ''))) return true;
    return false;
  }

  function mountPhoneSettingsCard() {
    if (state.cleaned) return false;

    // 优先尝试 P.ChordPhone 开放插件总线（若未来或当前版本暴露设置卡钩子）
    try {
      const phone = P.ChordPhone || (P.ChordHost && P.ChordHost.phone);
      if (phone && !state.phoneHookRegistered) {
        const regFn = phone.registerSettingsCard || phone.registerSettingsSection;
        if (typeof regFn === 'function') {
          state.phoneHookRegistered = true;
          regFn.call(phone, 'noah-ota-version-card', {
            title: '在线更新 / 版本卡',
            order: 15,
            render: () => `<div class="njp-card" id="${PHONE_CARD_ID}">${buildPhoneCardHtml()}</div>`
          });
        }
      }
    } catch (_) {}

    const shell = doc.getElementById('nj-phone-shell');
    if (!shell) return false;
    const bodyEl = shell.querySelector('.njp-body');
    if (!bodyEl) return false;

    const existing = doc.getElementById(PHONE_CARD_ID);
    if (!isPhoneSettingsActive(shell)) {
      if (existing && existing.parentNode) existing.parentNode.removeChild(existing);
      return false;
    }

    let card = existing;
    if (!card || card.parentNode !== bodyEl) {
      if (card && card.parentNode) card.parentNode.removeChild(card);
      card = doc.createElement('div');
      card.id = PHONE_CARD_ID;
      card.className = 'njp-card';
      card.addEventListener('click', ev => {
        const btn = ev.target && ev.target.closest ? ev.target.closest('[data-ota-pc-act]') : null;
        if (!btn) return;
        ev.stopPropagation();
        const act = btn.getAttribute('data-ota-pc-act');
        if (act === 'check') triggerCheckUpdate();
        else if (act === 'open-panel') openPanel({ userInitiated: true });
        else if (act === 'exit-safe') triggerExitSafeMode();
        else if (act === 'reload') triggerReload();
      });
      const firstRow = bodyEl.querySelector('.njp-row');
      if (firstRow && firstRow.nextSibling) {
        bodyEl.insertBefore(card, firstRow.nextSibling);
      } else {
        bodyEl.appendChild(card);
      }
    }
    card.innerHTML = buildPhoneCardHtml();
    return true;
  }

  function schedulePhoneCardSync() {
    if (state.cleaned || phoneRenderTimer) return;
    phoneRenderTimer = addManagedTimeout(() => {
      phoneRenderTimer = 0;
      mountPhoneSettingsCard();
    }, 50);
  }

  // =========================================================================
  // 8. 功能 3 / 4 / 5：自适应更新面板（PC 弹窗 / 手机 Bottom Sheet）
  // =========================================================================
  function ensurePanelDom() {
    if (backdropEl && backdropEl.isConnected) return;
    const old = doc.getElementById(BACKDROP_ID);
    if (old && old.parentNode) old.parentNode.removeChild(old);

    backdropEl = doc.createElement('div');
    backdropEl.id = BACKDROP_ID;
    backdropEl.setAttribute('role', 'dialog');
    backdropEl.setAttribute('aria-modal', 'true');
    backdropEl.setAttribute('aria-label', '诺亚在线更新面板');
    backdropEl.innerHTML = `<div class="nj-ota-sheet" data-ota-sheet="1"></div>`;
    sheetEl = backdropEl.querySelector('.nj-ota-sheet');

    backdropEl.addEventListener('click', ev => {
      if (ev.target === backdropEl) closePanel();
    });

    sheetEl.addEventListener('click', ev => {
      const btn = ev.target && ev.target.closest ? ev.target.closest('[data-ota-act]') : null;
      if (!btn) return;
      const act = btn.getAttribute('data-ota-act');
      if (act === 'close') closePanel();
      else if (act === 'check') triggerCheckUpdate();
      else if (act === 'apply') triggerApplyUpdate();
      else if (act === 'rollback') triggerRollback();
      else if (act === 'exit-safe') triggerExitSafeMode();
      else if (act === 'reload') triggerReload();
      else if (act === 'toggle-err') {
        state.errorExpanded = !state.errorExpanded;
        renderPanel();
      } else if (act === 'mode') {
        setMode(btn.getAttribute('data-mode'));
      }
    });

    // 移动端 Bottom Sheet 触摸下滑关闭
    sheetEl.addEventListener('touchstart', ev => {
      if (!state.isMobileSheet || !ev.touches || ev.touches.length !== 1) return;
      const body = sheetEl.querySelector('.nj-ota-body');
      const onHandle = Boolean(ev.target && ev.target.closest && ev.target.closest('.nj-ota-drag-zone, .nj-ota-hd'));
      if (!onHandle && body && body.scrollTop > 2) return;
      touchDrag = {
        startY: ev.touches[0].clientY,
        curY: ev.touches[0].clientY,
        startAt: Date.now(),
        moved: false
      };
      sheetEl.classList.add('is-dragging');
    }, { passive: true });

    sheetEl.addEventListener('touchmove', ev => {
      if (!touchDrag || !ev.touches || ev.touches.length !== 1) return;
      const dy = ev.touches[0].clientY - touchDrag.startY;
      if (dy <= 0) {
        sheetEl.style.transform = '';
        return;
      }
      touchDrag.curY = ev.touches[0].clientY;
      touchDrag.moved = true;
      sheetEl.style.transform = `translateY(${Math.round(dy)}px)`;
    }, { passive: true });

    const finishTouchDrag = () => {
      if (!touchDrag) return;
      const dy = touchDrag.curY - touchDrag.startY;
      const dt = Math.max(1, Date.now() - touchDrag.startAt);
      const velocity = dy / dt;
      sheetEl.classList.remove('is-dragging');
      sheetEl.style.transform = '';
      const shouldClose = touchDrag.moved && (dy >= 72 || (dy >= 32 && velocity > 0.45));
      touchDrag = null;
      if (shouldClose) closePanel();
    };
    sheetEl.addEventListener('touchend', finishTouchDrag, { passive: true });
    sheetEl.addEventListener('touchcancel', finishTouchDrag, { passive: true });

    doc.body.appendChild(backdropEl);
  }

  function renderPanel() {
    if (!backdropEl || !sheetEl) return;
    state.isMobileSheet = computeIsMobileSheet();
    backdropEl.setAttribute('data-layout', state.isMobileSheet ? 'sheet' : 'modal');
    backdropEl.setAttribute('data-theme', detectDarkTheme() ? 'dark' : 'light');
    backdropEl.classList.toggle('is-open', state.panelOpen);

    if (!state.panelOpen) return;

    const stepsHtml = STEPS.map(s => {
      let cls = 'nj-ota-step';
      let mark = String(s.id);
      if (state.stepState === 'error' && state.step === s.id) {
        cls += ' is-error';
        mark = '!';
      } else if (state.step > s.id || (state.step === s.id && state.stepState === 'done')) {
        cls += ' is-done';
        mark = '✓';
      } else if (state.step === s.id && state.stepState === 'running') {
        cls += ' is-active';
      }
      return `<div class="${cls}"><span class="nj-ota-step-dot">${mark}</span><span>${esc(s.label)}</span></div>`;
    }).join('');

    const barCls = state.stepState === 'error'
      ? 'nj-ota-bar-fill is-error'
      : (state.stepState === 'done' && state.progressPct >= 100 ? 'nj-ota-bar-fill is-done' : 'nj-ota-bar-fill');

    const errHtml = state.errorInfo ? `
      <div class="nj-ota-err-box">
        <div class="nj-ota-err-hd">
          <span>⚠ ${esc(state.errorInfo.stage)}失败（${esc(state.errorInfo.code)}）</span>
          <button type="button" class="nj-ota-btn sm" data-ota-act="toggle-err">${state.errorExpanded ? '收起详情' : '错误详情'}</button>
        </div>
        <div>${esc(state.errorInfo.message)}</div>
        ${state.errorExpanded ? `<pre class="nj-ota-err-pre">${esc([
          `时间: ${state.errorInfo.time}`,
          `阶段: ${state.errorInfo.stage}`,
          `错误码: ${state.errorInfo.code}`,
          state.errorInfo.detail ? `详情: ${state.errorInfo.detail}` : ''
        ].filter(Boolean).join('\n'))}</pre>` : ''}
      </div>
    ` : '';

    const modesHtml = VALID_MODES.map(m => {
      const info = MODE_META[m];
      const on = state.mode === m;
      return `
        <button type="button" class="nj-ota-mode-btn${on ? ' is-on' : ''}" data-ota-act="mode" data-mode="${m}" aria-pressed="${on ? 'true' : 'false'}">
          <span class="nj-ota-mode-top">
            <span>${esc(info.label)}</span>
            <span class="nj-ota-pill${on ? ' pri' : ''}">${on ? '当前模式' : '切换'}</span>
          </span>
          <span class="nj-ota-mode-desc">${esc(info.desc)}</span>
        </button>
      `;
    }).join('');

    const aiGenerating = isAiGeneratingNow();
    const notesList = (Array.isArray(state.changelogItems) && state.changelogItems.length)
      ? state.changelogItems.slice(0, 5)
      : ((state.hasUpdate || state.readyToReload) ? ['优化界面显示与交互流畅度', '修复已知问题并提升运行稳定性'] : []);

    const notesHtml = notesList.length ? `
      <div class="nj-ota-sec">
        <div class="nj-ota-sec-hd">
          <span>本次更新说明（大白话）</span>
          <span class="nj-ota-pill pri">共 ${notesList.length} 条</span>
        </div>
        <ul class="nj-ota-notes-list">
          ${notesList.map(item => `<li>${esc(item)}</li>`).join('')}
        </ul>
      </div>
    ` : '';

    const guardHtml = aiGenerating ? `
      <div class="nj-ota-guard-banner">
        ⏳ 检测到 AI 正在生成回复或流式输出：已自动暂停弹窗打断与页面刷新，请等本轮输出结束后再刷新应用。
      </div>
    ` : '';

    sheetEl.innerHTML = `
      <div class="nj-ota-drag-zone" aria-hidden="true"><span class="nj-ota-drag-bar"></span></div>
      <div class="nj-ota-hd">
        <div class="nj-ota-title">
          <span>⬆ 诺亚在线更新</span>
          ${state.safeMode ? '<span class="nj-ota-pill warn">安全模式</span>' : '<span class="nj-ota-pill ok">正常</span>'}
        </div>
        <button type="button" class="nj-ota-close" data-ota-act="close" title="关闭面板" aria-label="关闭面板">✕</button>
      </div>
      <div class="nj-ota-body">
        <div class="nj-ota-safe-banner">
          <span>🛡️</span>
          <span>在线更新仅替换界面与脚本缓存，<strong>绝不丢当前存档与聊天记录</strong>，异常时可随时一键回滚。</span>
        </div>
        ${guardHtml}
        <div class="nj-ota-meta-grid">
          <div class="nj-ota-meta-item">
            <span class="nj-ota-meta-k">当前版本 / 目标版本</span>
            <span class="nj-ota-meta-v">${esc(state.currentVersion)}${state.latestVersion && state.latestVersion !== state.currentVersion ? `<span class="nj-ota-pill pri">→ ${esc(state.latestVersion)}</span>` : ''}</span>
          </div>
          <div class="nj-ota-meta-item">
            <span class="nj-ota-meta-k">通道 / 活跃槽位</span>
            <span class="nj-ota-meta-v">${esc(state.channel)} · 槽位 ${esc(state.slot)}${state.prevSlot ? `（备槽 ${esc(state.prevSlot)}）` : ''}</span>
          </div>
        </div>

        ${notesHtml}

        <div class="nj-ota-sec">
          <div class="nj-ota-sec-hd">
            <span>更新进度</span>
            <span class="nj-ota-pill${state.stepState === 'error' ? ' err' : (state.readyToReload ? ' ok' : '')}">${state.progressPct}%</span>
          </div>
          <div class="nj-ota-steps">${stepsHtml}</div>
          <div class="nj-ota-bar-track"><div class="${barCls}" style="width:${state.progressPct}%"></div></div>
          <div class="nj-ota-status-line">${esc(state.statusText)}</div>
          ${errHtml}
        </div>

        <div class="nj-ota-sec">
          <div class="nj-ota-sec-hd">
            <span>更新策略（已持久化）</span>
            <span class="nj-ota-pill">${esc((MODE_META[state.mode] || MODE_META.notify).short)}</span>
          </div>
          <div class="nj-ota-modes">${modesHtml}</div>
        </div>

        <div class="nj-ota-actions">
          <button type="button" class="nj-ota-btn pri" data-ota-act="check"${state.busy ? ' disabled' : ''}>${state.busy ? '处理中…' : '检查更新'}</button>
          ${state.hasUpdate && !state.readyToReload ? `<button type="button" class="nj-ota-btn pri" data-ota-act="apply"${state.busy ? ' disabled' : ''}>下载并应用</button>` : ''}
          ${state.readyToReload ? `<button type="button" class="nj-ota-btn ok" data-ota-act="reload"${aiGenerating ? ' disabled' : ''}>${aiGenerating ? 'AI 输出中，暂不可刷新' : '刷新应用新版本'}</button>` : ''}
          <button type="button" class="nj-ota-btn" data-ota-act="rollback"${state.busy ? ' disabled' : ''}>一键回滚</button>
          ${state.safeMode ? '<button type="button" class="nj-ota-btn warn" data-ota-act="exit-safe">退出安全模式</button>' : ''}
        </div>
      </div>
    `;
  }

  function openPanel(opts) {
    if (state.cleaned) return false;
    const userInitiated = Boolean(opts && opts.userInitiated);
    // 战斗/剧场全屏静默或 AI 生成/流式输出期间：非用户主动点击时绝不弹窗打断（只亮金色小圆点）
    if (!userInitiated && shouldSuppressPopup()) {
      state.deferredReloadPrompt = true;
      syncDockIntegration();
      return false;
    }
    pullCoreState();
    ensurePanelDom();
    state.panelOpen = true;
    renderPanel();
    return true;
  }

  function closePanel() {
    if (!state.panelOpen) return;
    state.panelOpen = false;
    renderPanel();
  }

  function togglePanel(opts) {
    if (state.panelOpen) closePanel();
    else openPanel(opts || { userInitiated: true });
  }

  // =========================================================================
  // 9. 功能 6：轻量非阻塞刷新提示条（Toast / Banner）
  // =========================================================================
  function renderToastBanner() {
    if (state.cleaned) return;
    // 全屏战斗/剧场或 AI 生成/流式输出期间绝不弹出刷新提示条（只保留悬浮球金色小圆点）
    if (shouldSuppressPopup()) {
      if (state.readyToReload && !state.toastDismissed) state.deferredReloadPrompt = true;
      if (toastEl) toastEl.classList.remove('is-show');
      return;
    }
    const show = Boolean(state.readyToReload && !state.toastDismissed);
    if (!show) {
      if (toastEl) toastEl.classList.remove('is-show');
      return;
    }
    if (!toastEl || !toastEl.isConnected) {
      const old = doc.getElementById(TOAST_ID);
      if (old && old.parentNode) old.parentNode.removeChild(old);
      toastEl = doc.createElement('div');
      toastEl.id = TOAST_ID;
      toastEl.setAttribute('role', 'status');
      toastEl.setAttribute('aria-live', 'polite');
      toastEl.innerHTML = `
        <span class="nj-ota-toast-msg">新版本已就绪，点击刷新应用</span>
        <button type="button" class="nj-ota-toast-act" data-ota-toast="reload">立即刷新</button>
        <button type="button" class="nj-ota-toast-x" data-ota-toast="dismiss" title="稍后刷新" aria-label="稍后刷新">✕</button>
      `;
      toastEl.addEventListener('click', ev => {
        const btn = ev.target && ev.target.closest ? ev.target.closest('[data-ota-toast]') : null;
        if (!btn) return;
        const act = btn.getAttribute('data-ota-toast');
        if (act === 'reload') triggerReload();
        else if (act === 'dismiss') {
          state.toastDismissed = true;
          renderToastBanner();
        }
      });
      doc.body.appendChild(toastEl);
    }
    const msgEl = toastEl.querySelector('.nj-ota-toast-msg');
    if (msgEl) {
      msgEl.textContent = state.latestVersion
        ? `新版本 ${state.latestVersion} 已就绪，点击刷新应用`
        : '新版本已就绪，点击刷新应用';
    }
    toastEl.classList.add('is-show');
  }

  function refreshAllViews() {
    if (state.cleaned) return;
    syncDockIntegration();
    mountPhoneSettingsCard();
    if (state.panelOpen) renderPanel();
    renderToastBanner();
  }

  // =========================================================================
  // 10. 容器延迟监听与视口自适应
  // =========================================================================
  function startObservers() {
    if (typeof MutationObserver !== 'function' || !doc.body) return;
    try {
      const mo = new MutationObserver(muts => {
        if (state.cleaned) return;
        let needPhone = false;
        let needDock = false;
        let needToastCheck = false;
        for (let i = 0; i < muts.length; i++) {
          const t = muts[i].target;
          if (!t) continue;
          const id = t.id || '';
          const cls = typeof t.className === 'string' ? t.className : '';
          if (id === 'nj-phone-shell' || cls.indexOf('njp-') >= 0) needPhone = true;
          if (id === 'nj-dock-root' || id === 'nj-phone-fab' || cls.indexOf('njd-') >= 0) needDock = true;
          if (id === 'nj-theater-overlay' || id === 'nj-battle-overlay' || id === 'mes_stop') needToastCheck = true;
          if (t === doc.body && muts[i].addedNodes && muts[i].addedNodes.length) {
            for (let j = 0; j < muts[i].addedNodes.length; j++) {
              const n = muts[i].addedNodes[j];
              if (n && n.id === 'nj-phone-shell') needPhone = true;
              if (n && (n.id === 'nj-dock-root' || n.id === 'nj-phone-fab' || n.id === 'chord-game-dock')) needDock = true;
              if (n && (n.id === 'nj-theater-overlay' || n.id === 'nj-battle-overlay')) needToastCheck = true;
            }
          }
          if (t === doc.body && muts[i].removedNodes && muts[i].removedNodes.length) {
            for (let j = 0; j < muts[i].removedNodes.length; j++) {
              const n = muts[i].removedNodes[j];
              if (n && (n.id === 'nj-theater-overlay' || n.id === 'nj-battle-overlay')) needToastCheck = true;
            }
          }
        }
        if (needPhone) schedulePhoneCardSync();
        if (needDock) syncDockIntegration();
        if (needToastCheck) renderToastBanner();
      });
      mo.observe(doc.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'style'] });
      observers.push(mo);
    } catch (_) {}
  }

  function onViewportResize() {
    if (state.cleaned || !state.panelOpen) return;
    const nextMobile = computeIsMobileSheet();
    if (nextMobile !== state.isMobileSheet) renderPanel();
  }

  function onDocKeydown(ev) {
    if (state.panelOpen && ev && ev.key === 'Escape') {
      closePanel();
    }
  }

  function onDocClick(ev) {
    if (state.cleaned) return;
    const t = ev && ev.target && ev.target.closest ? ev.target.closest('[data-njp="settings-toggle"]') : null;
    if (t) schedulePhoneCardSync();
  }

  // =========================================================================
  // 11. 轻量 UI 句柄与幂等清理函数 P.__njOtaUiCleanup
  // =========================================================================
  const uiHandle = {
    __njOtaUiManaged: true,
    version: UI_VERSION,
    open: opts => openPanel(opts || { userInitiated: true }),
    close: closePanel,
    toggle: togglePanel,
    getMode: () => state.mode,
    setMode,
    isFullscreenImmersive: isFullscreenImmersiveActive,
    isAiGenerating: isAiGeneratingNow,
    refresh: refreshAllViews
  };

  function cleanup() {
    if (state.cleaned) return;
    state.cleaned = true;

    timers.forEach(id => { try { P.clearTimeout(id); } catch (_) {} });
    timers.clear();
    intervals.forEach(id => { try { P.clearInterval(id); } catch (_) {} });
    intervals.clear();
    observers.forEach(mo => { try { mo.disconnect(); } catch (_) {} });
    observers.length = 0;

    coreUnsubs.forEach(fn => { try { if (typeof fn === 'function') fn(); } catch (_) {} });
    coreUnsubs.length = 0;

    tavernUnsubs.forEach(fn => { try { if (typeof fn === 'function') fn(); } catch (_) {} });
    tavernUnsubs.length = 0;

    domListeners.forEach(([target, type, fn, opts]) => {
      try { target.removeEventListener(type, fn, opts); } catch (_) {}
    });
    domListeners.length = 0;

    try {
      if (state.dockRegistered && P.NoahDock && typeof P.NoahDock.unregister === 'function') {
        P.NoahDock.unregister(DOCK_ITEM_ID);
      }
    } catch (_) {}
    state.dockRegistered = false;

    try {
      const phone = P.ChordPhone || (P.ChordHost && P.ChordHost.phone);
      if (state.phoneHookRegistered && phone && typeof phone.unregisterSettingsCard === 'function') {
        phone.unregisterSettingsCard('noah-ota-version-card');
      }
    } catch (_) {}
    state.phoneHookRegistered = false;

    removeAllUpdateDots();
    [BACKDROP_ID, TOAST_ID, PHONE_CARD_ID, STYLE_ID].forEach(id => {
      try {
        const el = doc.getElementById(id);
        if (el && el.parentNode) el.parentNode.removeChild(el);
      } catch (_) {}
    });
    backdropEl = null;
    sheetEl = null;
    toastEl = null;
    touchDrag = null;

    try {
      const core = getCore();
      if (core && core.ui === uiHandle) delete core.ui;
    } catch (_) {}

    if (P.__njOtaUiCleanup === cleanup) {
      try { P.__njOtaUiCleanup = null; } catch (_) {}
    }
  }

  // =========================================================================
  // 12. 启动初始化
  // =========================================================================
  P.__njOtaUiCleanup = cleanup;
  injectStyles();
  bindWindowCustomEvents();
  bindTavernGenerationEvents();
  bindCoreBus();

  // 若底座延迟注入，有限次轮询绑定 P.NoahOTA（最多 15 秒后自动停止）
  if (!state.coreBound) {
    let retries = 0;
    const pollId = addManagedInterval(() => {
      retries += 1;
      if (bindCoreBus() || retries >= 30) {
        P.clearInterval(pollId);
        intervals.delete(pollId);
        refreshAllViews();
      }
    }, 500);
  }

  bindEvent(P, 'nj:dock-ready', () => { state.dockRegistered = false; syncDockIntegration(); });
  bindEvent(P, 'nj:dock-unmount', () => { state.dockRegistered = false; syncDockIntegration(); });
  bindEvent(P, 'nj:phone-ready', schedulePhoneCardSync);
  bindEvent(P, 'chord-phone:ready', schedulePhoneCardSync);
  bindEvent(P, 'resize', onViewportResize);
  bindEvent(P, 'orientationchange', onViewportResize);
  if (P.visualViewport) bindEvent(P.visualViewport, 'resize', onViewportResize);
  bindEvent(doc, 'fullscreenchange', renderToastBanner);
  bindEvent(doc, 'webkitfullscreenchange', renderToastBanner);
  bindEvent(doc, 'keydown', onDocKeydown);
  bindEvent(doc, 'click', onDocClick, true);
  bindEvent(window, 'pagehide', cleanup);
  bindEvent(window, 'beforeunload', cleanup);

  startObservers();
  refreshAllViews();
})();
