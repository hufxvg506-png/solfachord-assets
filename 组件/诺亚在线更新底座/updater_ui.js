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
  const UI_VERSION = '2.1.0';
  const RELOAD_COUNTDOWN_MS = 1800;
  const RELOAD_COUNTDOWN_TICK_MS = 100;
  const STYLE_ID = 'nj-ota-ui-style';
  const BACKDROP_ID = 'nj-ota-panel-backdrop';
  const TOAST_ID = 'nj-ota-toast-banner';
  const PHONE_CARD_ID = 'nj-ota-phone-card';
  const DOCK_ITEM_ID = 'noah-ota';
  const MODE_STORAGE_KEY = 'noah_ota_update_mode';
  const CORE_MODE_STORAGE_KEY = 'nj_card_updater_v1';
  const SAFE_MODE_STORAGE_KEY = 'noah_ota_safe_mode';
  const CRASH_COUNT_STORAGE_KEY = 'noah_ota_crash_count';
  const DEFAULT_MODE = 'notify';
  const VALID_MODES = ['notify', 'auto', 'off'];
  const LEGACY_AUTO_NOTICE_TEXT = '第二期起需手动确认更新，避免误改存档与自定义内容';
  const SAFE_MERGE_GUARANTEE_TEXT = '绝不丢当前存档、聊天记录与自定义世界书/正则（世界书/正则三方无损合并，玩家自建与已改官方条目 100% 保留，MVU 仅补缺失字段并自动备份最多 3 份快照）';
  const INCREMENTAL_UPDATE_HINT_TEXT = '仅增量更新变更资产，自动跳过整卡 PNG 与未改动文件（只下载变动脚本与条目，不覆写自定义内容）';
  const MODE_META = {
    notify: {
      label: '仅提示手动更新（默认）',
      short: '仅提示手动',
      desc: '发现新版本时亮起金色小圆点提示，由你阅读更新内容并点击「确认更新」后再下载应用'
    },
    auto: {
      label: '仅自动检查提示（仍需点击确认）',
      short: '仅自动检查提示',
      desc: '仅自动检查提示，应用前仍需点击确认'
    },
    off: {
      label: '关闭自动更新',
      short: '已关闭自动',
      desc: '不执行自动检查，仅在手动点击「检查更新」时触发'
    }
  };
  const CAPABILITY_LABELS = {
    worldbook: '世界书读写',
    lorebook: '世界书读写',
    world_info: '世界书读写',
    regex: '正则脚本读写',
    regexes: '正则脚本读写',
    mvu: 'MVU 变量合并',
    variables: '变量读写',
    chatVariables: '聊天变量读写',
    scripts: '常驻脚本管理',
    script: '常驻脚本管理',
    card: '角色卡元数据',
    storage: '本地缓存槽位',
    idb: '本地缓存槽位',
    events: '事件总线',
    toast: '通知提示',
    reload: '页面刷新'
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

  let legacyAutoDetected = false;

  function readCorePersistedMode() {
    const raw = String(readStorage(CORE_MODE_STORAGE_KEY, '') || '').trim();
    if (!raw) return '';
    if (raw.charAt(0) === '{') {
      try {
        const parsed = JSON.parse(raw);
        return String((parsed && parsed.mode) || '').trim().toLowerCase();
      } catch (_) {
        return '';
      }
    }
    return raw.toLowerCase();
  }

  function loadPersistedMode() {
    const raw = String(readStorage(MODE_STORAGE_KEY, '') || '').trim().toLowerCase();
    const coreRaw = readCorePersistedMode();
    if (raw === 'auto' || (!raw && coreRaw === 'auto')) {
      legacyAutoDetected = true;
      writeStorage(MODE_STORAGE_KEY, DEFAULT_MODE);
      return DEFAULT_MODE;
    }
    // 第二期起彻底禁止默认全自动更新：默认与启动加载锁定为 'notify'（仅提示手动更新）
    if (raw === 'off' || raw === 'lock') return 'off';
    return DEFAULT_MODE;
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
    legacyAutoNotice: legacyAutoDetected,
    capabilities: null,
    cardId: '',
    assetId: '',
    assets: [],
    totalAssetCount: 0,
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
    backupsOpen: false,
    backupsLoading: false,
    backupsRestoringId: '',
    backups: [],
    backupConfirmId: '',
    backupFeedback: null, // { kind: 'ok' | 'err' | 'info', message, time }
    localImportOpen: false,
    localImportText: '',
    localImportFileName: '',
    localImportFileSize: 0,
    localImportPreview: null,
    localImportBusy: false,
    localImportFeedback: null, // { kind: 'ok' | 'err' | 'info', message, time }
    reloadCountdownActive: false,
    reloadCountdownMs: 0,
    reloadCountdownCancelled: false,
    reloadCountdownPausedByGuard: false,
    reloadCountdownReason: '',
    authBound: false,
    authState: null,
    authTokenOpen: false,
    authTokenServer: 'dc',
    authTokenInput: '',
    authClientIdInput: '',
    authOauthUrlInput: '',
    authConfigLoadedFor: '',
    authPendingUrl: null,
    authFeedback: null,
    authGuidanceVisible: false,
    lastEventSig: '',
    lastEventTs: 0
  };

  // 资源与句柄追踪，确保 cleanup 零泄漏
  const timers = new Set();
  const intervals = new Set();
  const coreUnsubs = [];
  const authUnsubs = [];
  const tavernUnsubs = [];
  const domListeners = [];
  const observers = [];
  let backdropEl = null;
  let sheetEl = null;
  let toastEl = null;
  let touchDrag = null;
  let phoneRenderTimer = 0;
  let localImportFileBytes = null;
  let reloadCountdownIntervalId = 0;
  let reloadCountdownTimeoutId = 0;
  let reloadCountdownEndAt = 0;
  let authPopupWindow = null;
  let authWaitingForLogin = false;
  let authSubmitInFlight = false;
  let authClipboardLastSeen = '';
  let authClipboardWatchTimer = 0;
  const authClipboardUnsubs = [];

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

  function formatDateTime(ts) {
    if (!ts) return '未知时间';
    try {
      const d = new Date(Number(ts) || ts);
      if (Number.isNaN(d.getTime())) return '未知时间';
      const pad = n => String(n).padStart(2, '0');
      return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
    } catch (_) {
      return '未知时间';
    }
  }

  function formatBackupSize(size) {
    const n = Number(size);
    if (!Number.isFinite(n) || n <= 0) return '';
    if (n >= 1024 * 1024) return `${(n / (1024 * 1024)).toFixed(2)} MB`;
    if (n >= 1024) return `${(n / 1024).toFixed(1)} KB`;
    return `${Math.round(n)} B`;
  }

  function humanizeBackupReason(reason) {
    const raw = String(reason || '').trim();
    if (!raw) return '自动备份快照';
    const lower = raw.toLowerCase();
    if (/pre[_-]?update|before[_-]?update/.test(lower)) return '更新前自动备份';
    if (/pre[_-]?migrat|before[_-]?migrat/.test(lower)) return 'MVU 迁移前自动备份';
    if (/rollback/.test(lower)) return '回滚前自动备份';
    if (/manual/.test(lower)) return '手动创建的快照';
    if (/auto/.test(lower)) return '系统自动备份';
    return raw;
  }

  function humanizeOtaError(rawCode, rawMessage, rawDetail) {
    const codeStr = String(rawCode || '').trim();
    const msgStr = String(rawMessage || '').trim();
    const detailStr = String(rawDetail || '').trim();
    const joined = `${codeStr} ${msgStr} ${detailStr}`;
    const isCardArtifact = /card_artifact|\.png\b/i.test(joined);
    const has403 = /HTTP[_\s-]?403|\b403\b/i.test(joined);
    const has404 = /HTTP[_\s-]?404|\b404\b/i.test(joined);
    const hasAllFailed = /ALL_SOURCES_FAILED/i.test(joined);
    const hasApplyFailed = /APPLY_FAILED/i.test(joined);

    if (has403 && isCardArtifact) {
      return {
        matched: true,
        title: '整卡大文件被 CDN 拦截（HTTP 403）',
        message: '检测到旧清单包含整卡 PNG（card_artifact），因超出免费 CDN 单文件体积上限被拦截（403）。热更仅增量更新变更脚本与条目、会自动跳过整卡 PNG；请点击「检查更新」刷新清单，或切换更新源 / 使用下方「本地更新包导入」。'
      };
    }
    if (has403) {
      return {
        matched: true,
        title: 'CDN 单文件超限或网络拦截（HTTP 403）',
        message: 'CDN 单文件超限或当前网络节点拦截了该请求（HTTP 403），已保留当前版本不影响游玩。建议切换更新源、检查代理后重试，或使用下方「本地更新包导入」。'
      };
    }
    if (has404) {
      return {
        matched: true,
        title: '远端更新文件暂未同步（HTTP 404）',
        message: '当前镜像节点尚未同步该更新文件或路径已变更（HTTP 404），已保留当前版本。建议等待 1～3 分钟后点击「检查更新」重试，或切换更新源。'
      };
    }
    if (hasAllFailed) {
      return {
        matched: true,
        title: '全部更新镜像源连接失败',
        message: '多条更新源均未能拉取变更资产（可能为网络波动、CDN 限流或代理拦截），已保留当前版本不影响游玩。建议切换更新源或稍后重试，也可使用下方「本地更新包导入」。'
      };
    }
    if (hasApplyFailed) {
      return {
        matched: true,
        title: '增量更新应用失败',
        message: '下载或写入变更资产时遇到异常，已自动保留当前版本与存档。建议点击「检查更新」重试或切换更新源，可展开「错误详情」查看原始日志。'
      };
    }
    return {
      matched: false,
      title: '',
      message: msgStr || '更新过程发生异常'
    };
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
      if (state.reloadCountdownActive) {
        cancelReloadCountdown('guard');
        state.deferredReloadPrompt = true;
      }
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
        if (item && typeof item === 'object') return item.text || item.summary || item.title || item.desc || item.note || '';
        return '';
      });
    } else if (typeof raw === 'string') {
      list = raw.split(/\r?\n|；|;/);
    } else if (typeof raw === 'object') {
      const candidate = raw.plainNotes || raw.plain_notes || raw.changelog || raw.highlights || raw.releaseNotes || raw.release_notes || raw.notes || raw.summary;
      if (candidate && candidate !== raw) return parsePlainChangelog(candidate);
      if (raw.manifest && raw.manifest !== raw) return parsePlainChangelog(raw.manifest);
      return [];
    }
    const cleaned = [];
    for (let i = 0; i < list.length && cleaned.length < 8; i++) {
      const line = String(list[i] || '')
        .replace(/^\s*(?:[-*•·]+|\d+[.)、])\s*/, '')
        .replace(/[#`*_~]+/g, '')
        .replace(/\s+/g, ' ')
        .trim();
      if (line && cleaned.indexOf(line) < 0) cleaned.push(line);
    }
    return cleaned.slice(0, 8);
  }

  function extractChangelogFromObject(obj) {
    if (!obj || typeof obj !== 'object') return [];
    const direct = obj.plainNotes || obj.plain_notes || obj.changelog || obj.highlights || obj.releaseNotes || obj.release_notes || obj.notes || obj.summary;
    let parsed = parsePlainChangelog(direct);
    if (parsed.length) return parsed;
    if (obj.manifest && typeof obj.manifest === 'object') {
      parsed = extractChangelogFromObject(obj.manifest);
      if (parsed.length) return parsed;
    }
    if (Array.isArray(obj.updates) && obj.updates.length) {
      const merged = [];
      for (let i = 0; i < obj.updates.length && merged.length < 8; i++) {
        const sub = extractChangelogFromObject(obj.updates[i]);
        for (let j = 0; j < sub.length && merged.length < 8; j++) {
          if (merged.indexOf(sub[j]) < 0) merged.push(sub[j]);
        }
      }
      if (merged.length) return merged;
    }
    return [];
  }

  // =========================================================================
  // 2.8 TH API 版本与接口门控探测（P.NoahOTAAdapter.detectCapabilities）
  // =========================================================================
  function getAdapter() {
    try {
      if (P.NoahOTAAdapter && typeof P.NoahOTAAdapter === 'object') return P.NoahOTAAdapter;
    } catch (_) {}
    try {
      if (window.top && window.top.NoahOTAAdapter && typeof window.top.NoahOTAAdapter === 'object') return window.top.NoahOTAAdapter;
    } catch (_) {}
    try {
      if (window.NoahOTAAdapter && typeof window.NoahOTAAdapter === 'object') return window.NoahOTAAdapter;
    } catch (_) {}
    try {
      const core = getCore();
      if (core && core.adapter && typeof core.adapter === 'object') return core.adapter;
    } catch (_) {}
    return null;
  }

  function humanizeApiKey(key) {
    const raw = String(key || '').trim();
    if (!raw) return '';
    if (CAPABILITY_LABELS[raw]) return CAPABILITY_LABELS[raw];
    const lower = raw.toLowerCase();
    if (CAPABILITY_LABELS[lower]) return CAPABILITY_LABELS[lower];
    return raw;
  }

  function pushUniqueLabel(arr, item) {
    const text = typeof item === 'string'
      ? humanizeApiKey(item)
      : (item && typeof item === 'object' ? humanizeApiKey(item.label || item.name || item.api || item.key || '') : '');
    if (text && arr.indexOf(text) < 0) arr.push(text);
  }

  function normalizeCapabilities(raw) {
    if (!raw || typeof raw !== 'object') {
      return {
        detected: false,
        thVersion: '',
        status: 'unmounted',
        availableList: [],
        degradedList: [],
        missingList: [],
        writeBlocked: false,
        reason: '未检测到 TH 适配器（P.NoahOTAAdapter），将以基础槽位模式运行'
      };
    }

    const thVersion = String(
      raw.thVersion || raw.tavernHelperVersion || raw.thApiVersion || raw.apiVersion || raw.version || ''
    ).trim();
    const stVersion = String(raw.stVersion || '').trim();

    const availableList = [];
    const degradedList = [];
    const missingList = [];

    const addList = (src, target) => {
      if (Array.isArray(src)) {
        src.forEach(item => pushUniqueLabel(target, item));
      } else if (src && typeof src === 'object') {
        Object.keys(src).forEach(k => {
          if (src[k]) pushUniqueLabel(target, k);
        });
      }
    };

    addList(raw.available || raw.availableApis || raw.supported || raw.readyApis, availableList);
    addList(raw.degradedApis || raw.limited || raw.limitedApis || raw.warnings, degradedList);
    addList(raw.missing || raw.missingApis || raw.unavailable || raw.unsupported, missingList);

    // 兼容 th_api_adapter.js 的 worldbookGate / regexGate（'full' | 'read_only' | 'manual_only'）
    const applyGateField = (gateVal, label) => {
      const g = String(gateVal || '').toLowerCase();
      if (!g) return;
      if (g === 'full' || g === 'ok') pushUniqueLabel(availableList, label);
      else if (g === 'read_only' || g === 'readonly' || g === 'degraded' || g === 'partial') pushUniqueLabel(degradedList, `${label}（仅只读预览）`);
      else if (g === 'manual_only' || g === 'missing' || g === 'unavailable') pushUniqueLabel(missingList, `${label}（仅手动导入）`);
    };
    applyGateField(raw.worldbookGate, '世界书三方合并');
    applyGateField(raw.regexGate, '正则三方合并');

    const mapSource = raw.capabilities || raw.apis || raw.features || raw.gates;
    if (mapSource && typeof mapSource === 'object' && !Array.isArray(mapSource)) {
      Object.keys(mapSource).forEach(k => {
        const v = mapSource[k];
        if (v === true || v === 'ok' || v === 'available' || v === 'ready' || v === 'full') {
          pushUniqueLabel(availableList, k);
        } else if (v === 'degraded' || v === 'partial' || v === 'readonly' || v === 'read_only' || v === 'limited') {
          pushUniqueLabel(degradedList, k);
        } else if (v === false || v === 'missing' || v === 'manual_only' || v === 'unavailable' || v === 'unsupported') {
          pushUniqueLabel(missingList, k);
        } else if (v && typeof v === 'object') {
          const st = String(v.status || v.level || v.state || '').toLowerCase();
          if (v.degraded === true || v.readOnly === true || v.writable === false || /degrad|partial|read.?only|limit/.test(st)) {
            pushUniqueLabel(degradedList, v.label || k);
          } else if (v.available === false || v.supported === false || v.missing === true || /missing|manual.?only|unavail|unsupport/.test(st)) {
            pushUniqueLabel(missingList, v.label || k);
          } else if (v.available === true || v.supported === true || v.ok === true || /ok|ready|full|avail/.test(st)) {
            pushUniqueLabel(availableList, v.label || k);
          }
        }
      });
    }

    const rawStatus = String(raw.status || raw.level || raw.tier || raw.gateState || '').toLowerCase();
    const rawDegradedStr = typeof raw.degraded === 'string' ? raw.degraded.trim().toLowerCase() : '';
    const explicitCanWrite = typeof raw.canWrite === 'boolean'
      ? raw.canWrite
      : (typeof raw.writable === 'boolean'
        ? raw.writable
        : (typeof raw.allowWrite === 'boolean'
          ? raw.allowWrite
          : (typeof raw.ok === 'boolean' ? raw.ok : null)));
    const explicitDegraded = raw.degraded === true
      || raw.isDegraded === true
      || raw.readOnly === true
      || (rawDegradedStr !== '' && rawDegradedStr !== 'none' && rawDegradedStr !== 'false' && rawDegradedStr !== 'ok');
    const gateDegraded = (raw.worldbookGate && raw.worldbookGate !== 'full')
      || (raw.regexGate && raw.regexGate !== 'full');
    const statusDegraded = /degrad|partial|read.?only|manual.?only|block|unsupport|missing|fail|denied/.test(rawStatus);

    const writeBlocked = Boolean(
      explicitCanWrite === false
      || explicitDegraded
      || gateDegraded
      || statusDegraded
      || ((degradedList.length > 0 || missingList.length > 0) && explicitCanWrite !== true)
    );

    const status = writeBlocked
      ? ((rawDegradedStr === 'manual_only' || (missingList.length > 0 && availableList.length === 0)) ? 'missing' : 'degraded')
      : 'ok';

    const customReason = String(raw.safeReason || raw.degradeReason || raw.reason || raw.message || '').trim();
    const reason = writeBlocked
      ? (customReason || '当前酒馆助手（TH）部分写入接口降级或缺失，为避免写入残缺破坏世界书、正则或存档，已禁用强制写入按钮；请升级 Tavern Helper 或待接口完整后再更新。')
      : (customReason || 'TH API 接口探测正常，支持世界书/正则三方无损合并与 MVU 安全增量更新。');

    return {
      detected: true,
      thVersion,
      stVersion,
      status,
      availableList,
      degradedList,
      missingList,
      writeBlocked,
      reason
    };
  }

  function probeAdapterCapabilities() {
    const adapter = getAdapter();
    if (!adapter || typeof adapter.detectCapabilities !== 'function') {
      state.capabilities = normalizeCapabilities(null);
      return state.capabilities;
    }
    try {
      const res = adapter.detectCapabilities();
      if (res && typeof res.then === 'function') {
        res.then(resolved => {
          if (state.cleaned) return;
          state.capabilities = normalizeCapabilities(resolved);
          if (state.panelOpen) renderPanel();
        }).catch(() => {
          if (state.cleaned) return;
          state.capabilities = {
            detected: true,
            thVersion: '',
            status: 'degraded',
            availableList: [],
            degradedList: ['TH 接口探测'],
            missingList: [],
            writeBlocked: true,
            reason: 'TH API 接口探测异常，为保护存档与自定义内容安全，已临时禁用强制写入按钮。'
          };
          if (state.panelOpen) renderPanel();
        });
        if (!state.capabilities) state.capabilities = normalizeCapabilities(null);
        return state.capabilities;
      }
      state.capabilities = normalizeCapabilities(res);
      return state.capabilities;
    } catch (_) {
      state.capabilities = {
        detected: true,
        thVersion: '',
        status: 'degraded',
        availableList: [],
        degradedList: ['TH 接口探测'],
        missingList: [],
        writeBlocked: true,
        reason: 'TH API 接口探测抛错，为保护存档与自定义内容安全，已临时禁用强制写入按钮。'
      };
      return state.capabilities;
    }
  }

  // =========================================================================
  // 2.9 Discord 登录验证（P.NoahCommunityAuth：一键弹窗登录与实时订阅）
  // =========================================================================
  const AUTH_SERVER_LABELS = {
    dc: 'Discord'
  };

  function getCommunityAuth() {
    try {
      if (P.NoahCommunityAuth && typeof P.NoahCommunityAuth === 'object') return P.NoahCommunityAuth;
    } catch (_) {}
    try {
      if (window.top && window.top.NoahCommunityAuth && typeof window.top.NoahCommunityAuth === 'object') return window.top.NoahCommunityAuth;
    } catch (_) {}
    try {
      if (window.NoahCommunityAuth && typeof window.NoahCommunityAuth === 'object') return window.NoahCommunityAuth;
    } catch (_) {}
    try {
      const core = getCore();
      if (core && core.auth && typeof core.auth === 'object') return core.auth;
    } catch (_) {}
    return null;
  }

  function normalizeServerAuthEntry(id, raw) {
    const label = AUTH_SERVER_LABELS[id] || id.toUpperCase();
    if (!raw || typeof raw !== 'object') {
      return {
        id,
        label,
        verified: false,
        expired: false,
        enabled: true,
        account: '',
        expiresAt: 0,
        authUrlConfigured: false
      };
    }
    const expiresAt = Number(raw.expiresAt || raw.exp || 0) || 0;
    const expired = Boolean(raw.expired === true || (expiresAt > 0 && Date.now() >= expiresAt));
    const verified = !expired && Boolean(
      raw.verified === true ||
      raw.authorized === true ||
      raw.loggedIn === true ||
      raw.valid === true ||
      raw.authenticated === true
    );
    const account = String(
      raw.username || raw.user || raw.account || raw.sub || raw.subject || raw.uid || raw.displayName || ''
    ).trim();
    return {
      id,
      label: String(raw.label || raw.name || label),
      verified,
      expired,
      enabled: raw.enabled !== false,
      account,
      expiresAt,
      authUrlConfigured: Boolean(raw.authUrl || raw.loginUrl)
    };
  }

  function readCommunityAuthState() {
    const auth = getCommunityAuth();
    if (!auth) {
      const fallback = {
        mounted: false,
        authorized: true,
        activeServers: [],
        servers: {
          dc: normalizeServerAuthEntry('dc', null),
          ln: normalizeServerAuthEntry('ln', null)
        }
      };
      state.authState = fallback;
      return fallback;
    }

    let rawStatus = null;
    try {
      if (typeof auth.getStatus === 'function') rawStatus = auth.getStatus();
    } catch (_) {}

    const rawServers = (rawStatus && rawStatus.servers) || {};
    let rawDc = rawServers.dc || null;
    let rawLn = rawServers.ln || null;
    if (Array.isArray(rawServers)) {
      rawServers.forEach(item => {
        if (!item || typeof item !== 'object') return;
        const sid = String(item.id || item.serverId || '').toLowerCase();
        if (sid === 'dc') rawDc = item;
        else if (sid === 'ln') rawLn = item;
      });
    }

    const dc = normalizeServerAuthEntry('dc', rawDc);
    const ln = normalizeServerAuthEntry('ln', rawLn);

    let authorized = Boolean(dc.verified || ln.verified);
    try {
      if (typeof auth.isAuthorized === 'function') authorized = Boolean(auth.isAuthorized());
      else if (typeof auth.isVerified === 'function') authorized = Boolean(auth.isVerified());
      else if (rawStatus && (rawStatus.authorized === true || rawStatus.verified === true)) authorized = true;
    } catch (_) {}

    const activeServers = [];
    if (dc.verified) activeServers.push('dc');
    if (ln.verified) activeServers.push('ln');

    const snapshot = {
      mounted: true,
      authorized,
      activeServers,
      servers: { dc, ln }
    };
    state.authState = snapshot;
    if (authorized) {
      state.authGuidanceVisible = false;
    }
    return snapshot;
  }

  function syncCommunityAuthState() {
    return readCommunityAuthState();
  }

  function bindCommunityAuth() {
    if (state.authBound || state.cleaned) return false;
    const auth = getCommunityAuth();
    if (!auth) return false;
    state.authBound = true;
    if (typeof auth.on === 'function') {
      const onAuthChanged = () => {
        if (state.cleaned) return;
        syncCommunityAuthState();
        refreshAllViews();
      };
      ['auth:changed', 'changed', 'status'].forEach(evName => {
        try {
          const unsub = auth.on(evName, onAuthChanged);
          if (typeof unsub === 'function') {
            authUnsubs.push(unsub);
          } else if (typeof auth.off === 'function') {
            authUnsubs.push(() => { try { auth.off(evName, onAuthChanged); } catch (_) {} });
          }
        } catch (_) {}
      });
    }
    syncCommunityAuthState();
    return true;
  }

  function closeAuthPopupSoon() {
    addManagedTimeout(() => {
      try {
        if (authPopupWindow && !authPopupWindow.closed) {
          authPopupWindow.close();
        }
      } catch (_) {}
      authPopupWindow = null;
    }, 200);
  }

  function extractCallbackInput(raw) {
    const s = String(raw || '').trim();
    if (!s) return '';
    const urlMatch = s.match(/https?:\/\/[^\s"'<>]+/i);
    if (urlMatch && urlMatch[0]) return urlMatch[0];
    return s;
  }

  function isOAuthCallbackPayload(raw) {
    const s = extractCallbackInput(raw);
    if (!s) return false;
    return (
      /^https?:\/\//i.test(s) ||
      s.charAt(0) === '?' ||
      s.charAt(0) === '#' ||
      /oauth\/callback/i.test(s) ||
      /(?:^|[?&#])(access_token|token_type|token|code|auth|noah_auth|sig)=/i.test(s)
    );
  }

  function extractClipboardAccessTokenCallback(text) {
    const s = String(text || '').trim();
    if (!s || !/access_token=/i.test(s)) return '';
    const urlMatch = s.match(/https?:\/\/[^\s"'<>]*access_token=[^\s"'<>]+/i);
    if (urlMatch && urlMatch[0]) return urlMatch[0];
    const hashMatch = s.match(/[#?][^\s"'<>]*access_token=[^\s"'<>]+/i);
    if (hashMatch && hashMatch[0]) return hashMatch[0];
    if (/(?:^|&)access_token=[^\s"'<>]+/i.test(s)) return '#' + s.replace(/^#+/, '');
    return '';
  }

  function stopAuthClipboardWatch() {
    authWaitingForLogin = false;
    if (authClipboardWatchTimer) {
      try { P.clearTimeout(authClipboardWatchTimer); } catch (_) {}
      timers.delete(authClipboardWatchTimer);
      authClipboardWatchTimer = 0;
    }
    while (authClipboardUnsubs.length) {
      const fn = authClipboardUnsubs.pop();
      try { if (typeof fn === 'function') fn(); } catch (_) {}
    }
  }

  async function tryAutoFillCallbackFromClipboard() {
    if (state.cleaned || !authWaitingForLogin || authSubmitInFlight) return;
    try {
      if (doc && doc.visibilityState === 'hidden') return;
    } catch (_) {}
    const snap = syncCommunityAuthState();
    if (snap.authorized) {
      stopAuthClipboardWatch();
      return;
    }
    let clipText = '';
    try {
      const nav = (P && P.navigator) || (typeof navigator !== 'undefined' ? navigator : null);
      if (!nav || !nav.clipboard || typeof nav.clipboard.readText !== 'function') return;
      clipText = await nav.clipboard.readText();
    } catch (_) {
      return;
    }
    if (state.cleaned || !authWaitingForLogin || authSubmitInFlight) return;
    const cbUrl = extractClipboardAccessTokenCallback(clipText);
    if (!cbUrl || cbUrl === authClipboardLastSeen) return;
    authClipboardLastSeen = cbUrl;
    state.authTokenInput = cbUrl;
    state.authTokenOpen = true;
    state.authFeedback = {
      kind: 'info',
      message: '已从剪贴板检测到 Discord 回调链接，正在自动验证登录…',
      time: formatTime(Date.now())
    };
    refreshAllViews();
    await triggerAuthSubmitToken(cbUrl);
  }

  function startAuthClipboardWatch() {
    if (state.cleaned) return;
    stopAuthClipboardWatch();
    authWaitingForLogin = true;
    const onResume = () => {
      tryAutoFillCallbackFromClipboard();
    };
    const onVisibility = () => {
      try {
        if ((doc && doc.visibilityState === 'visible') || (typeof document !== 'undefined' && document.visibilityState === 'visible')) {
          tryAutoFillCallbackFromClipboard();
        }
      } catch (_) {}
    };
    const bindTemp = (target, type, fn) => {
      if (!target || typeof target.addEventListener !== 'function') return;
      try {
        target.addEventListener(type, fn, false);
        authClipboardUnsubs.push(() => {
          try { target.removeEventListener(type, fn, false); } catch (_) {}
        });
      } catch (_) {}
    };
    bindTemp(P, 'focus', onResume);
    if (typeof window !== 'undefined' && window !== P) bindTemp(window, 'focus', onResume);
    bindTemp(doc, 'visibilitychange', onVisibility);
    if (typeof document !== 'undefined' && document !== doc) bindTemp(document, 'visibilitychange', onVisibility);
    authClipboardWatchTimer = addManagedTimeout(() => {
      authClipboardWatchTimer = 0;
      stopAuthClipboardWatch();
    }, 300000);
  }

  function loadAuthConfigDraft(serverId, force) {
    const sid = String(serverId || 'dc').toLowerCase() === 'ln' ? 'ln' : 'dc';
    if (!force && state.authConfigLoadedFor === sid) return;
    state.authConfigLoadedFor = sid;
    const auth = getCommunityAuth();
    let cfg = null;
    if (auth) {
      try {
        if (typeof auth.getServerConfig === 'function') {
          cfg = auth.getServerConfig(sid);
        } else if (typeof auth.getConfig === 'function') {
          const fullCfg = auth.getConfig();
          if (fullCfg && fullCfg.servers && fullCfg.servers[sid]) {
            cfg = fullCfg.servers[sid];
          }
        }
      } catch (_) {}
    }
    state.authClientIdInput = (cfg && typeof cfg.clientId === 'string') ? cfg.clientId : '';
    state.authOauthUrlInput = (cfg && typeof cfg.authUrl === 'string') ? cfg.authUrl : '';
  }

  async function handleAuthPopupMessage(event) {
    if (state.cleaned || !event || !event.data || typeof event.data !== 'object') return;
    const data = event.data;
    const action = String(data.action || data.type || '');
    if (action !== 'discordLoginSuccess' && action !== 'discordLoginComplete' && action !== 'discordLoginError' && action !== 'auth:changed') {
      return;
    }
    if (action === 'discordLoginError') {
      try {
        if (authPopupWindow && !authPopupWindow.closed) authPopupWindow.close();
      } catch (_) {}
      authPopupWindow = null;
      const errText = String(data.errorDescription || data.error || data.reason || '登录失败');
      state.authFeedback = {
        kind: 'err',
        message: `社区登录失败：${errText}`,
        time: formatTime(Date.now())
      };
      refreshAllViews();
      return;
    }
    if (action === 'auth:changed') {
      const snap = syncCommunityAuthState();
      if (snap.authorized) {
        stopAuthClipboardWatch();
        state.authGuidanceVisible = false;
        state.authPendingUrl = null;
      }
      refreshAllViews();
      return;
    }
    // discordLoginSuccess / discordLoginComplete
    closeAuthPopupSoon();
    const sid = String(data.serverId || data.server || state.authTokenServer || 'dc').toLowerCase() === 'ln' ? 'ln' : 'dc';
    const payloadStr = String(data.url || data.hash || data.token || '').trim();
    const auth = getCommunityAuth();
    let snap = syncCommunityAuthState();
    if (!snap.authorized && auth && payloadStr) {
      try {
        if (isOAuthCallbackPayload(payloadStr)) {
          if (typeof auth.handleCallback === 'function') {
            await auth.handleCallback(extractCallbackInput(payloadStr), { serverId: sid });
          }
        } else if (typeof auth.loginWithToken === 'function') {
          await auth.loginWithToken(sid, payloadStr);
        }
      } catch (_) {}
      if (state.cleaned) return;
      snap = syncCommunityAuthState();
    }
    if (snap.authorized) {
      stopAuthClipboardWatch();
      state.authGuidanceVisible = false;
      state.authPendingUrl = null;
      state.errorInfo = null;
      state.authFeedback = {
        kind: 'ok',
        message: 'Discord 登录成功！已自动解锁在线检查与更新。',
        time: formatTime(Date.now())
      };
    }
    refreshAllViews();
  }

  function showCommunityAuthGuidance(actionLabel) {
    syncCommunityAuthState();
    state.busy = false;
    state.stepState = 'idle';
    state.authGuidanceVisible = true;
    const label = actionLabel ? `「${actionLabel}」` : '在线更新';
    state.statusText = `${label}需要先完成 Discord 登录验证（本地更新包离线导入不受限制）`;
    state.authFeedback = {
      kind: 'warn',
      message: `在线${label}需先完成 Discord 登录；若处于离线状态，可直接展开下方「本地 .png / 粘贴 JSON 无损更新」导入更新包。`,
      time: formatTime(Date.now())
    };
    refreshAllViews();
  }

  function triggerAuthRetryPopup() {
    const pending = state.authPendingUrl;
    const url = pending && typeof pending.url === 'string' ? pending.url.trim() : '';
    if (!url || !/^https?:\/\//i.test(url)) {
      triggerAuthLogin('dc');
      return;
    }
    try {
      if (authPopupWindow && !authPopupWindow.closed) authPopupWindow.close();
    } catch (_) {}
    let win = null;
    try {
      const opener = (P && typeof P.open === 'function') ? P : window;
      win = opener.open(
        url,
        'discord_login',
        'width=600,height=800,scrollbars=yes,resizable=yes'
      );
    } catch (_) {}
    if (!win) {
      startAuthClipboardWatch();
      state.authPendingUrl = { serverId: 'dc', url, blocked: true };
      state.authFeedback = {
        kind: 'warn',
        message: '登录弹窗仍被浏览器拦截，请允许当前站点弹出窗口后再次点击下方「重新弹出 Discord 授权窗口」按钮。',
        time: formatTime(Date.now())
      };
      refreshAllViews();
      return;
    }
    authPopupWindow = win;
    startAuthClipboardWatch();
    state.authPendingUrl = null;
    state.authFeedback = {
      kind: 'info',
      message: '请在弹出窗口中完成 Discord 登录，验证通过后将自动刷新状态并解锁在线更新。',
      time: formatTime(Date.now())
    };
    syncCommunityAuthState();
    refreshAllViews();
  }

  function triggerAuthLogin() {
    const sid = 'dc';
    const label = 'Discord';
    const auth = getCommunityAuth();
    state.authTokenServer = sid;
    loadAuthConfigDraft(sid, false);
    if (!auth) {
      state.authPendingUrl = null;
      state.authTokenOpen = true;
      state.authFeedback = {
        kind: 'err',
        message: '未检测到登录验证模块（P.NoahCommunityAuth），请确认 community_auth.js 已加载。',
        time: formatTime(Date.now())
      };
      refreshAllViews();
      return;
    }

    const popupOpts = {
      serverId: sid,
      windowFeatures: 'width=600,height=800,scrollbars=yes,resizable=yes',
      width: 600,
      height: 800
    };
    if (state.authClientIdInput && state.authClientIdInput.trim()) {
      popupOpts.clientId = state.authClientIdInput.trim();
    }
    if (state.authOauthUrlInput && state.authOauthUrlInput.trim()) {
      popupOpts.authUrl = state.authOauthUrlInput.trim();
    }

    const applyPopupOutcome = res => {
      if (state.cleaned) return;
      const rawUrl = (res && typeof res === 'object') ? String(res.url || res.authUrl || '').trim() : '';
      const safeUrl = /^https?:\/\//i.test(rawUrl) ? rawUrl : '';
      const popupWin = (res && typeof res === 'object' && res.popup && typeof res.popup.close === 'function')
        ? res.popup
        : ((res && typeof res === 'object' && res.window && typeof res.window.close === 'function') ? res.window : null);
      if (popupWin) authPopupWindow = popupWin;

      const blocked = Boolean(
        res === false ||
        (res && typeof res === 'object' && (
          res.popupBlocked === true ||
          res.blocked === true ||
          res.reason === 'popup_blocked' ||
          res.code === 'popup_blocked'
        ))
      );
      if (blocked) {
        startAuthClipboardWatch();
        state.authPendingUrl = safeUrl ? { serverId: sid, url: safeUrl, blocked: true } : null;
        state.authFeedback = {
          kind: 'warn',
          message: `登录弹窗被浏览器拦截，请允许弹出窗口${safeUrl ? '，或点击下方「重新弹出 Discord 授权窗口」按钮重试。' : '后重试。'}`,
          time: formatTime(Date.now())
        };
        syncCommunityAuthState();
        refreshAllViews();
        return;
      }

      if (res && typeof res === 'object' && res.ok === false) {
        state.authPendingUrl = null;
        state.authTokenOpen = true;
        const reasonStr = String(res.message || res.reason || res.error || '');
        state.authFeedback = {
          kind: 'info',
          message: reasonStr
            ? `${label} 暂未就绪：${reasonStr}（可展开下方手动兜底区填写配置或粘贴回调链接）`
            : `${label} 尚未配置 OAuth 跳转地址，请展开下方手动兜底区填写配置或粘贴回调链接。`,
          time: formatTime(Date.now())
        };
        syncCommunityAuthState();
        refreshAllViews();
        return;
      }

      startAuthClipboardWatch();
      state.authPendingUrl = null;
      state.authFeedback = {
        kind: 'info',
        message: `请在弹出窗口中完成 ${label} 登录，验证通过后将自动刷新状态并解锁在线更新。`,
        time: formatTime(Date.now())
      };
      syncCommunityAuthState();
      refreshAllViews();
    };

    let invoked = false;
    try {
      if (typeof auth.openLoginPopup === 'function') {
        invoked = true;
        const openRes = auth.openLoginPopup(sid, popupOpts);
        if (openRes && typeof openRes.then === 'function') {
          openRes.then(applyPopupOutcome, err => {
            if (state.cleaned) return;
            state.authFeedback = {
              kind: 'err',
              message: `打开 ${label} 登录弹窗失败：${(err && err.message) ? err.message : String(err)}`,
              time: formatTime(Date.now())
            };
            refreshAllViews();
          });
          return;
        }
        applyPopupOutcome(openRes);
        return;
      }
      if (sid === 'dc' && typeof auth.startDiscordOAuth === 'function') {
        invoked = true;
        const dcRes = auth.startDiscordOAuth(popupOpts);
        if (dcRes && typeof dcRes.then === 'function') {
          dcRes.then(applyPopupOutcome, err => {
            if (state.cleaned) return;
            state.authFeedback = {
              kind: 'err',
              message: `启动 Discord OAuth 失败：${(err && err.message) ? err.message : String(err)}`,
              time: formatTime(Date.now())
            };
            refreshAllViews();
          });
          return;
        }
        applyPopupOutcome(dcRes);
        return;
      }
    } catch (err) {
      if (invoked) {
        state.authFeedback = {
          kind: 'err',
          message: `启动 ${label} 登录弹窗异常：${(err && err.message) ? err.message : String(err)}`,
          time: formatTime(Date.now())
        };
        refreshAllViews();
        return;
      }
    }

    let url = '';
    try {
      if (typeof auth.buildAuthUrl === 'function') {
        const built = auth.buildAuthUrl(sid);
        if (typeof built === 'string') url = built.trim();
        else if (built && typeof built === 'object' && built.url) url = String(built.url).trim();
      }
    } catch (_) {}

    if (url && /^https?:\/\//i.test(url)) {
      try {
        if (authPopupWindow && !authPopupWindow.closed) authPopupWindow.close();
      } catch (_) {}
      let win = null;
      try {
        const opener = (P && typeof P.open === 'function') ? P : window;
        win = opener.open(
          url,
          'discord_login',
          'width=600,height=800,scrollbars=yes,resizable=yes'
        );
      } catch (_) {}
      if (!win) {
        applyPopupOutcome({ ok: false, popupBlocked: true, url });
        return;
      }
      authPopupWindow = win;
      applyPopupOutcome({ ok: true, url, popup: win });
    } else {
      applyPopupOutcome({ ok: false, reason: '' });
    }
  }

  function triggerAuthSaveConfig() {
    const auth = getCommunityAuth();
    if (!auth || typeof auth.configure !== 'function') {
      state.authFeedback = {
        kind: 'warn',
        message: '当前社区验证模块不支持动态保存 OAuth 配置。',
        time: formatTime(Date.now())
      };
      refreshAllViews();
      return;
    }
    const sid = 'dc';
    const label = 'Discord';
    const clientId = String(state.authClientIdInput || '').trim();
    const authUrl = String(state.authOauthUrlInput || '').trim();
    if (authUrl && !/^https?:\/\//i.test(authUrl)) {
      state.authFeedback = {
        kind: 'err',
        message: 'OAuth URL 必须是以 https:// 或 http:// 开头的有效地址。',
        time: formatTime(Date.now())
      };
      refreshAllViews();
      return;
    }
    const patch = { clientId, authUrl };
    try {
      let res = auth.configure(sid, patch);
      if (res && res.ok === false) {
        res = auth.configure({ servers: { [sid]: patch } });
      }
      state.authFeedback = {
        kind: 'ok',
        message: `已保存 ${label} OAuth 配置，可直接点击上方一键登录按钮完成验证。`,
        time: formatTime(Date.now())
      };
      syncCommunityAuthState();
    } catch (err) {
      state.authFeedback = {
        kind: 'err',
        message: `保存 OAuth 配置失败：${(err && err.message) ? err.message : String(err)}`,
        time: formatTime(Date.now())
      };
    }
    refreshAllViews();
  }

  async function triggerAuthSubmitToken(overrideRaw) {
    if (authSubmitInFlight) return;
    const auth = getCommunityAuth();
    if (!auth) {
      state.authFeedback = {
        kind: 'err',
        message: '未检测到社区验证模块（P.NoahCommunityAuth），无法验证凭证。',
        time: formatTime(Date.now())
      };
      refreshAllViews();
      return;
    }
    const raw = String(typeof overrideRaw === 'string' ? overrideRaw : (state.authTokenInput || '')).trim();
    if (!raw) {
      state.authFeedback = {
        kind: 'warn',
        message: '请先粘贴签名凭证、回调链接或选择凭证文件。',
        time: formatTime(Date.now())
      };
      refreshAllViews();
      return;
    }

    const sid = 'dc';
    authSubmitInFlight = true;
    try {
      let res = null;
      const callbackInput = extractCallbackInput(raw);
      const looksLikeCallback = isOAuthCallbackPayload(raw);
      if (looksLikeCallback) {
        // 回调链接 / OAuth2 参数强制走 handleCallback，严禁误回退到 loginWithToken()
        if (typeof auth.handleCallback === 'function') {
          res = await auth.handleCallback(callbackInput, { serverId: sid });
        } else {
          res = { ok: false, error: '当前社区验证模块不支持 OAuth2 回调解析（handleCallback）' };
        }
      } else if (raw.charAt(0) === '{' && typeof auth.loginWithToken === 'function') {
        let obj = null;
        try { obj = JSON.parse(raw); } catch (_) {}
        if (obj && typeof obj === 'object') {
          const targetSid = String(obj.serverId || obj.server || sid).toLowerCase();
          const tokenVal = obj.token || obj.credential || raw;
          res = await auth.loginWithToken(targetSid, tokenVal, obj);
        } else {
          res = await auth.loginWithToken(sid, raw);
        }
      } else if (typeof auth.loginWithToken === 'function') {
        res = await auth.loginWithToken(sid, raw);
      } else {
        res = { ok: false, error: '当前社区验证模块不支持 loginWithToken' };
      }

      if (state.cleaned) return;
      const snap = syncCommunityAuthState();
      const ok = Boolean((res && res.ok !== false && !res.error) || snap.authorized);
      if (ok) {
        stopAuthClipboardWatch();
        authClipboardLastSeen = '';
        state.authTokenInput = '';
        state.authGuidanceVisible = false;
        state.authPendingUrl = null;
        state.errorInfo = null;
        state.authFeedback = {
          kind: 'ok',
          message: 'Discord 登录验证通过！已解锁在线检查与更新。',
          time: formatTime(Date.now())
        };
      } else {
        state.authFeedback = {
          kind: 'err',
          message: `凭证验证失败：${String((res && (res.message || res.reason || res.error)) || '凭证格式无效或已过期')}`,
          time: formatTime(Date.now())
        };
      }
    } catch (err) {
      if (state.cleaned) return;
      state.authFeedback = {
        kind: 'err',
        message: `凭证验证异常：${(err && err.message) ? err.message : String(err)}`,
        time: formatTime(Date.now())
      };
    } finally {
      authSubmitInFlight = false;
    }
    refreshAllViews();
  }

  function handleAuthFileSelected(file) {
    if (!file || typeof FileReader === 'undefined') return;
    try {
      const reader = new FileReader();
      reader.onload = () => {
        if (state.cleaned) return;
        state.authTokenInput = String(reader.result || '').trim();
        state.authTokenOpen = true;
        state.authFeedback = {
          kind: 'info',
          message: `已载入凭证文件「${file.name || 'credential'}」，请点击「验证并登录」完成校验。`,
          time: formatTime(Date.now())
        };
        refreshAllViews();
      };
      reader.onerror = () => {
        if (state.cleaned) return;
        state.authFeedback = {
          kind: 'err',
          message: '读取凭证文件失败，请重试或直接粘贴凭证文本。',
          time: formatTime(Date.now())
        };
        refreshAllViews();
      };
      reader.readAsText(file);
    } catch (_) {}
  }

  function triggerAuthLogout() {
    const auth = getCommunityAuth();
    if (!auth) return;
    try {
      if (typeof auth.clearAll === 'function') {
        auth.clearAll();
      } else if (typeof auth.logout === 'function') {
        auth.logout('dc');
      }
    } catch (_) {}
    state.authPendingUrl = null;
    syncCommunityAuthState();
    state.authFeedback = {
      kind: 'info',
      message: '已退出 Discord 登录。离线本地更新包导入仍可正常使用。',
      time: formatTime(Date.now())
    };
    refreshAllViews();
  }

  function jumpToLocalImportSection() {
    state.localImportOpen = true;
    renderPanel();
    addManagedTimeout(() => {
      try {
        if (!sheetEl) return;
        const sec = sheetEl.querySelector('[data-ota-section="local-import"]');
        if (sec && typeof sec.scrollIntoView === 'function') {
          sec.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      } catch (_) {}
    }, 30);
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
    // 第二期硬门控：向核心同步时绝不下发 'auto'，'auto' 在核心侧等价于 'notify'（仅检查提示，应用前仍需玩家手动确认）
    const coreSafeMode = mode === 'off' ? 'off' : 'notify';
    const core = getCore();
    if (core) {
      try {
        let ret = null;
        if (typeof core.setMode === 'function') ret = core.setMode(coreSafeMode);
        else if (typeof core.setUpdateMode === 'function') ret = core.setUpdateMode(coreSafeMode);
        else if (typeof core.configure === 'function') ret = core.configure({ mode: coreSafeMode });
        else if (typeof core.setConfig === 'function') ret = core.setConfig({ mode: coreSafeMode, updateMode: coreSafeMode });
        if (ret && typeof ret.then === 'function') ret.catch(() => {});
      } catch (_) {}
    }
    if (!silentEvent) {
      dispatchHostEvent('noah-ota:mode-changed', { mode, coreMode: coreSafeMode, fromUi: true });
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
      state.totalAssetCount = snap.assets.length;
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
    if (snap.manifest && Array.isArray(snap.manifest.assets) && !Array.isArray(snap.assets)) {
      state.totalAssetCount = snap.manifest.assets.length;
    } else if (snap.manifest && snap.manifest.assets && typeof snap.manifest.assets === 'object' && !Array.isArray(snap.assets)) {
      state.totalAssetCount = Object.keys(snap.manifest.assets).length;
    } else if (snap.totalAssets != null && Number.isFinite(Number(snap.totalAssets)) && Number(snap.totalAssets) > 0) {
      state.totalAssetCount = Number(snap.totalAssets);
    }
    if (typeof snap.hasUpdate === 'boolean') state.hasUpdate = snap.hasUpdate;
    if (snap.count != null && Number.isFinite(Number(snap.count))) state.updateCount = Number(snap.count);
    if (typeof snap.readyToReload === 'boolean') state.readyToReload = snap.readyToReload;
    if (Array.isArray(snap.updates)) {
      state.pendingUpdates = snap.updates.slice();
      state.updateCount = snap.updates.length;
    }
    const mappedMode = normalizeUiMode(snap.mode !== undefined ? snap.mode : snap.updateMode);
    if (mappedMode) {
      if (mappedMode === 'auto') {
        // 核心侧若残留旧 'auto'，强制收敛为 'notify' 并提示第二期手动确认策略
        state.legacyAutoNotice = true;
        state.mode = DEFAULT_MODE;
        writeStorage(MODE_STORAGE_KEY, DEFAULT_MODE);
        syncModeToCore(DEFAULT_MODE, true);
      } else if (mappedMode === 'off' || state.mode !== 'auto') {
        state.mode = mappedMode;
        writeStorage(MODE_STORAGE_KEY, state.mode);
      }
    }

    // 5) 解析大白话更新说明（优先 plainNotes/changelog/highlights/releaseNotes）
    const parsedNotes = extractChangelogFromObject(snap);
    if (parsedNotes.length) {
      state.changelogItems = parsedNotes;
      state.changelog = parsedNotes.join('\n');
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

  function getIncrementalCounts(source) {
    const src = (source && typeof source === 'object') ? source : null;
    let total = 0;
    if (src) {
      if (Array.isArray(src.assets)) total = src.assets.length;
      else if (src.manifest && Array.isArray(src.manifest.assets)) total = src.manifest.assets.length;
      else if (src.manifest && src.manifest.assets && typeof src.manifest.assets === 'object') total = Object.keys(src.manifest.assets).length;
      else if (src.totalAssets != null && Number.isFinite(Number(src.totalAssets)) && Number(src.totalAssets) > 0) total = Number(src.totalAssets);
    }
    if (!total) {
      if (Array.isArray(state.assets) && state.assets.length) total = state.assets.length;
      else if (state.totalAssetCount > 0) total = state.totalAssetCount;
    }

    let toDownload = null;
    if (src) {
      if (Array.isArray(src.updates)) toDownload = src.updates.length;
      else if (src.count != null && Number.isFinite(Number(src.count))) toDownload = Math.max(0, Number(src.count));
    }
    if (toDownload === null) {
      if (Array.isArray(state.pendingUpdates) && (state.pendingUpdates.length > 0 || !state.hasUpdate)) {
        toDownload = state.pendingUpdates.length;
      } else if (state.updateCount > 0) {
        toDownload = state.updateCount;
      } else {
        toDownload = 0;
      }
    }
    if (total < toDownload) total = toDownload;
    const skipped = Math.max(0, total - toDownload);
    return { total, skipped, toDownload };
  }

  function formatIncrementalCountText(source) {
    const { total, skipped, toDownload } = getIncrementalCounts(source);
    if (total > 0 && toDownload > 0) {
      return `共 ${total} 项，已自动跳过 ${skipped} 项未改动文件，仅需下载 ${toDownload} 项更新`;
    }
    if (total > 0 && toDownload === 0) {
      return `共 ${total} 项，已自动跳过 ${total} 项未改动文件，无需下载`;
    }
    if (toDownload > 0) {
      return `仅需下载 ${toDownload} 项更新（已自动跳过整卡 PNG 与未改动文件）`;
    }
    return INCREMENTAL_UPDATE_HINT_TEXT;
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
    if (name === 'open-modal' || name === 'open_modal' || name === 'open-update-modal' || name === 'open_update_modal') {
      openUpdateModal(p);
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
        if (m === 'auto' && !p.fromUi) {
          state.legacyAutoNotice = true;
          state.mode = DEFAULT_MODE;
          writeStorage(MODE_STORAGE_KEY, DEFAULT_MODE);
          syncModeToCore(DEFAULT_MODE, true);
        } else {
          state.mode = m;
          writeStorage(MODE_STORAGE_KEY, m === 'off' ? 'off' : DEFAULT_MODE);
        }
      }
      refreshAllViews();
      return;
    }

    // 1) ota:check（区分 start / done / offline）
    if (name === 'checking' || name === 'check' || name === 'check_start') {
      const stage = String(p.stage || '').toLowerCase();
      if (stage === 'done') {
        if (Array.isArray(p.assets)) {
          state.assets = p.assets.slice();
          state.totalAssetCount = p.assets.length;
        }
        if (Array.isArray(p.updates)) {
          state.pendingUpdates = p.updates.slice();
          state.updateCount = p.updates.length;
        }
        state.busy = false;
        state.step = 1;
        state.stepState = 'done';
        state.errorInfo = null;
        if (p.hasUpdate) {
          state.hasUpdate = true;
          if (p.latestVersion || p.version) state.latestVersion = String(p.latestVersion || p.version);
          state.progressPct = 25;
          state.statusText = `发现新版本 ${state.latestVersion || ''}（${formatIncrementalCountText(p)}），可随时下载更新`.trim();
        } else {
          state.hasUpdate = false;
          state.progressPct = 100;
          const c = getIncrementalCounts(p);
          state.statusText = String(p.message || (c.total > 0 ? `当前已是最新版本（共 ${c.total} 项，已自动跳过 ${c.total} 项未改动文件，无需下载）` : '当前已是最新版本'));
        }
        refreshAllViews();
        return;
      }
      if (stage === 'offline') {
        state.busy = false;
        state.step = 1;
        state.stepState = 'error';
        const offlineCode = String(p.error || p.code || 'OFFLINE');
        const offlineDetail = String(p.detail || p.error || '');
        const friendlyOffline = humanizeOtaError(offlineCode, '当前处于离线状态或更新源暂不可达，不影响正常游玩', offlineDetail);
        state.statusText = friendlyOffline.matched ? friendlyOffline.message : '当前处于离线状态或更新源暂不可达，不影响正常游玩';
        state.errorInfo = {
          code: offlineCode,
          stage: '检查清单',
          friendlyTitle: friendlyOffline.title,
          message: state.statusText,
          rawMessage: String(p.message || p.error || ''),
          detail: offlineDetail,
          time: formatTime(Date.now())
        };
        refreshAllViews();
        return;
      }
      state.busy = true;
      state.step = 1;
      state.stepState = 'running';
      state.progressPct = Number.isFinite(Number(p.percent)) ? Number(p.percent) : 15;
      state.statusText = String(p.message || '正在检查远程更新清单（仅增量更新变更资产，自动跳过整卡 PNG 与未改动文件）…');
      state.errorInfo = null;
      state.lastCheckAt = Date.now();
      refreshAllViews();
      return;
    }

    if (name === 'available' || name === 'update-available' || name === 'update_available') {
      if (Array.isArray(p.assets)) {
        state.assets = p.assets.slice();
        state.totalAssetCount = p.assets.length;
      }
      if (Array.isArray(p.updates)) {
        state.pendingUpdates = p.updates.slice();
        state.updateCount = p.updates.length;
      }
      state.busy = false;
      state.hasUpdate = true;
      if (p.version || p.latestVersion || p.remoteVersion) {
        state.latestVersion = String(p.version || p.latestVersion || p.remoteVersion);
      }
      state.step = 1;
      state.stepState = 'done';
      state.progressPct = 25;
      state.statusText = `发现新版本 ${state.latestVersion || ''}（${formatIncrementalCountText(p)}），等待下载应用`.trim();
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
        const dlCode = String(p.code || p.error || 'DOWNLOAD_FAILED');
        const dlRawMsg = String(p.message || p.error || '下载更新资产失败，已保留当前版本');
        const dlDetail = [
          p.detail ? String(p.detail) : '',
          p.assetId ? `asset=${p.assetId}` : '',
          p.httpStatus ? `HTTP_${p.httpStatus}` : ''
        ].filter(Boolean).join(' | ');
        const friendlyDl = humanizeOtaError(dlCode, dlRawMsg, dlDetail);
        state.statusText = friendlyDl.message;
        state.errorInfo = {
          code: dlCode,
          stage: '下载资产',
          friendlyTitle: friendlyDl.title,
          message: friendlyDl.message,
          rawMessage: dlRawMsg,
          detail: dlDetail,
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
        const wasReady = state.readyToReload;
        state.busy = false;
        state.readyToReload = true;
        state.toastDismissed = false;
        state.hasUpdate = true;
        if (shouldSuppressPopup()) {
          state.deferredReloadPrompt = true;
        } else if (!wasReady && !state.reloadCountdownActive && !state.reloadCountdownCancelled) {
          startReloadCountdown({ source: 'online-update' });
          return;
        }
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
      state.statusText = `新版本 ${state.latestVersion || ''} 已写入槽位 ${state.slot}，点击刷新应用`.replace(/\s+/g, ' ').trim();
      startReloadCountdown({ source: 'online-update' });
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

    if (p.authRequired === true || p.reason === 'COMMUNITY_AUTH_REQUIRED' || p.code === 'COMMUNITY_AUTH_REQUIRED' || p.stage === 'auth_required') {
      showCommunityAuthGuidance('');
      return;
    }

    if (name === 'verify_failed' || name === 'verify-failed' || name === 'error') {
      state.busy = false;
      state.step = name.indexOf('verify') >= 0 ? 3 : normalizeStepFromPayload(name, p);
      state.stepState = 'error';
      const code = String(p.code || p.reason || (name.indexOf('verify') >= 0 ? 'SHA256_VERIFY_FAILED' : 'OTA_ERROR'));
      const rawMsg = String(p.message || p.error || (name.indexOf('verify') >= 0 ? 'SHA-256 或签名校验未通过，已保留原槽位' : '更新过程发生异常'));
      const detailText = [
        p.detail ? String(p.detail) : '',
        p.stack ? String(p.stack) : '',
        p.assetId ? `asset=${p.assetId}` : '',
        p.httpStatus ? `HTTP_${p.httpStatus}` : ''
      ].filter(Boolean).join('\n');
      const friendlyErr = humanizeOtaError(code, rawMsg, detailText);
      state.statusText = friendlyErr.message;
      state.errorInfo = {
        code,
        stage: (STEPS[state.step - 1] && STEPS[state.step - 1].label) || '更新流程',
        friendlyTitle: friendlyErr.title,
        message: friendlyErr.message,
        rawMessage: rawMsg,
        detail: detailText,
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
        state.toastDismissed = false;
        if (p.message) state.statusText = String(p.message);
        startReloadCountdown({ source: 'online-update' });
        return;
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
      'noah-ota:open-modal',
      'noah-ota:open-update-modal',
      'noah-ota:close-panel',
      'noah-ota:toggle-panel'
    ];
    names.forEach(evName => {
      bindEvent(P, evName, e => {
        handleOtaEvent(evName, e && e.detail ? e.detail : {});
      });
    });

    ['auth:changed', 'noah-community-auth:changed'].forEach(evName => {
      bindEvent(P, evName, () => {
        if (state.cleaned) return;
        syncCommunityAuthState();
        refreshAllViews();
      });
    });
  }

  // =========================================================================
  // 4. 用户动作触发（解耦调用 P.NoahOTA 公开方法）
  // =========================================================================
  async function triggerCheckUpdate() {
    if (state.busy) return;
    const authInfo = readCommunityAuthState();
    if (authInfo.mounted && !authInfo.authorized) {
      showCommunityAuthGuidance('检查更新');
      return {
        ok: false,
        blocked: true,
        authRequired: true,
        reason: 'COMMUNITY_AUTH_REQUIRED',
        servers: ['dc', 'ln']
      };
    }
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
          if (res.authRequired || res.reason === 'COMMUNITY_AUTH_REQUIRED') {
            showCommunityAuthGuidance('检查更新');
            return res;
          }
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

  async function triggerApplyUpdate(actionOpts) {
    // 第二期强制门控：严禁无玩家明确点击「确认更新」按钮时自动触发 downloadAndApply / updateCard
    if (!actionOpts || actionOpts.userConfirmed !== true) {
      state.statusText = '更新已由手动确认门控拦截：请阅读更新内容后点击「确认更新」按钮';
      refreshAllViews();
      return { ok: false, blocked: true, reason: 'MANUAL_CONFIRM_REQUIRED' };
    }
    if (state.busy) return { ok: false, blocked: true, reason: 'BUSY' };
    const authInfo = readCommunityAuthState();
    if (authInfo.mounted && !authInfo.authorized) {
      showCommunityAuthGuidance('确认更新');
      return {
        ok: false,
        blocked: true,
        authRequired: true,
        reason: 'COMMUNITY_AUTH_REQUIRED',
        servers: ['dc', 'ln']
      };
    }
    // TH API 接口门控检查：降级/缺失时禁用强制写入并给出安全原因
    const cap = probeAdapterCapabilities();
    if (cap && cap.writeBlocked) {
      state.statusText = cap.reason || '当前 TH API 接口降级，已禁用强制写入以保护存档与自定义内容';
      state.errorInfo = {
        code: 'TH_API_DEGRADED_WRITE_BLOCKED',
        stage: 'TH 接口门控',
        message: state.statusText,
        detail: [
          cap.thVersion ? `TH 版本: ${cap.thVersion}` : '',
          cap.degradedList.length ? `降级接口: ${cap.degradedList.join('、')}` : '',
          cap.missingList.length ? `缺失接口: ${cap.missingList.join('、')}` : ''
        ].filter(Boolean).join('\n'),
        time: formatTime(Date.now())
      };
      refreshAllViews();
      return { ok: false, blocked: true, reason: 'TH_API_DEGRADED_WRITE_BLOCKED' };
    }
    const dlCounts = getIncrementalCounts();
    const dlStartMsg = (dlCounts.total > 0 && dlCounts.toDownload > 0)
      ? `已收到手动确认，正在启动增量下载（${formatIncrementalCountText()}）…`
      : '已收到手动确认，正在启动资产下载与双槽写入…';
    handleOtaEvent('ota:download', { stage: 'start', message: dlStartMsg });
    const core = getCore();
    const { cardId, assetId } = resolveCardContext();
    const updates = Array.isArray(state.pendingUpdates) ? state.pendingUpdates.slice() : [];
    const singleUpd = updates.length === 1 ? updates[0] : null;
    const opts = {
      manual: true,
      userConfirmed: true,
      mode: state.mode === 'off' ? 'off' : DEFAULT_MODE,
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
          if (res.authRequired || res.reason === 'COMMUNITY_AUTH_REQUIRED') {
            showCommunityAuthGuidance('确认更新');
            return res;
          }
          applyCoreSnapshot(res);
          if (res.ok === false || res.error) {
            handleOtaEvent('ota:error', {
              code: res.reason || res.code || 'APPLY_FAILED',
              stage: 'download',
              assetId: res.failedAssetId || res.assetId || '',
              httpStatus: res.httpStatus || 0,
              detail: res.reason || res.detail || '',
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

  function getBackupsApi() {
    const core = getCore();
    if (core && core.backups && typeof core.backups === 'object') return core.backups;
    try {
      if (P.NoahOTA && P.NoahOTA.backups && typeof P.NoahOTA.backups === 'object') return P.NoahOTA.backups;
    } catch (_) {}
    try {
      if (window.NoahOTA && window.NoahOTA.backups && typeof window.NoahOTA.backups === 'object') return window.NoahOTA.backups;
    } catch (_) {}
    return null;
  }

  async function loadBackups(opts) {
    if (state.cleaned) return [];
    const o = (opts && typeof opts === 'object') ? opts : {};
    const backupsApi = getBackupsApi();
    const { cardId } = resolveCardContext();
    if (!backupsApi || typeof backupsApi.list !== 'function') {
      state.backups = [];
      state.backupsLoading = false;
      state.backupConfirmId = '';
      state.backupFeedback = {
        kind: 'err',
        message: '暂未检测到快照存储接口（P.NoahOTA.backups.list），请确认更新底座 updater_core.js 已启用。',
        time: formatTime(Date.now())
      };
      if (state.panelOpen) renderPanel();
      return [];
    }
    state.backupsLoading = true;
    state.backupConfirmId = '';
    if (!o.keepFeedback) state.backupFeedback = null;
    if (state.panelOpen) renderPanel();
    try {
      const raw = await backupsApi.list(cardId);
      if (state.cleaned) return [];
      const list = Array.isArray(raw)
        ? raw
        : (raw && Array.isArray(raw.list)
          ? raw.list
          : (raw && Array.isArray(raw.backups)
            ? raw.backups
            : (raw && Array.isArray(raw.items) ? raw.items : [])));
      state.backups = list.filter(item => item && item.id).slice(0, 10);
      state.backupsLoading = false;
      if (!o.keepFeedback && !state.backups.length) {
        state.backupFeedback = {
          kind: 'info',
          message: '当前还没有可恢复的老存档快照；每次执行在线更新或迁移前，系统会自动为你保留最多 3 份快照。',
          time: formatTime(Date.now())
        };
      }
      if (state.panelOpen) renderPanel();
      return state.backups.slice();
    } catch (err) {
      if (state.cleaned) return [];
      state.backupsLoading = false;
      const errMsg = (err && err.message) ? err.message : String(err || '未知错误');
      state.backupFeedback = {
        kind: 'err',
        message: `读取老存档快照列表失败（${errMsg}），你的当前存档未受任何影响。`,
        time: formatTime(Date.now())
      };
      if (state.panelOpen) renderPanel();
      return [];
    }
  }

  function toggleBackupsSection(forceOpen) {
    const nextOpen = typeof forceOpen === 'boolean' ? forceOpen : !state.backupsOpen;
    state.backupsOpen = nextOpen;
    state.backupConfirmId = '';
    if (state.panelOpen) renderPanel();
    if (nextOpen) {
      loadBackups({ keepFeedback: false });
    }
  }

  async function triggerRestoreBackup(backupId, actionOpts) {
    if (state.cleaned) return { ok: false, reason: 'CLEANED' };
    const targetId = String(backupId || '').trim();
    if (!targetId) return { ok: false, reason: 'MISSING_BACKUP_ID' };
    if (!actionOpts || actionOpts.confirmed !== true) {
      state.backupConfirmId = targetId;
      if (state.panelOpen) renderPanel();
      return { ok: false, blocked: true, reason: 'CONFIRM_REQUIRED' };
    }
    if (state.busy || state.backupsRestoringId) {
      return { ok: false, blocked: true, reason: 'BUSY' };
    }
    const backupsApi = getBackupsApi();
    const { cardId } = resolveCardContext();
    if (!backupsApi || typeof backupsApi.restore !== 'function') {
      state.backupConfirmId = '';
      const msg = '暂未检测到快照恢复接口（P.NoahOTA.backups.restore），已保持当前存档不变。';
      state.backupFeedback = { kind: 'err', message: msg, time: formatTime(Date.now()) };
      state.statusText = msg;
      refreshAllViews();
      return { ok: false, reason: 'RESTORE_API_UNAVAILABLE' };
    }
    state.backupsRestoringId = targetId;
    state.backupConfirmId = '';
    state.backupFeedback = {
      kind: 'info',
      message: '正在恢复选中的老存档快照，请稍候…',
      time: formatTime(Date.now())
    };
    state.statusText = '正在恢复老存档快照…';
    if (state.panelOpen) renderPanel();
    try {
      const res = await backupsApi.restore(cardId, targetId);
      if (state.cleaned) return { ok: false, reason: 'CLEANED' };
      state.backupsRestoringId = '';
      if (res && res.ok === false) {
        const reasonCode = String(res.reason || res.error || 'RESTORE_FAILED');
        const plainReason = reasonCode === 'BACKUP_NOT_FOUND'
          ? '未找到这份老存档快照（可能已被滚动清理）'
          : (res.message || reasonCode);
        const msg = `老存档快照恢复失败：${plainReason}。你的当前存档、聊天记录与自定义世界书/正则均保持不变。`;
        state.backupFeedback = { kind: 'err', message: msg, time: formatTime(Date.now()) };
        state.statusText = msg;
        refreshAllViews();
        return res;
      }
      const matched = state.backups.find(b => b && String(b.id) === targetId);
      const tsText = formatDateTime((res && res.ts) || (matched && matched.ts));
      const verText = (res && res.version) || (matched && matched.version) || '';
      const label = verText ? `${tsText}（${verText}）` : tsText;
      const okMsg = `已成功恢复 ${label} 的老存档快照！你的聊天记录与自定义世界书/正则均完整保留，如界面变量未立即同步，可刷新页面生效。`;
      state.backupFeedback = { kind: 'ok', message: okMsg, time: formatTime(Date.now()) };
      state.statusText = `老存档快照已恢复（${label}）`;
      refreshAllViews();
      return res || { ok: true, cardId, backupId: targetId };
    } catch (err) {
      if (state.cleaned) return { ok: false, reason: 'CLEANED' };
      state.backupsRestoringId = '';
      const errMsg = (err && err.message) ? err.message : String(err || '未知错误');
      const msg = `老存档快照恢复出错：${errMsg}。已中止操作并保留当前存档与聊天记录。`;
      state.backupFeedback = { kind: 'err', message: msg, time: formatTime(Date.now()) };
      state.statusText = msg;
      refreshAllViews();
      return { ok: false, reason: 'RESTORE_EXCEPTION', message: errMsg };
    }
  }

  // =========================================================================
  // 4.5 本地 .png / 粘贴 JSON 无损更新（解析预览 + 手动确认无损合入）
  // =========================================================================
  function getLocalImporter() {
    try {
      if (P.NoahLocalCardImporter && typeof P.NoahLocalCardImporter === 'object') return P.NoahLocalCardImporter;
    } catch (_) {}
    try {
      if (window.top && window.top.NoahLocalCardImporter && typeof window.top.NoahLocalCardImporter === 'object') {
        return window.top.NoahLocalCardImporter;
      }
    } catch (_) {}
    try {
      if (window.NoahLocalCardImporter && typeof window.NoahLocalCardImporter === 'object') return window.NoahLocalCardImporter;
    } catch (_) {}
    return null;
  }

  function isPngBytes(bytes) {
    if (!bytes) return false;
    const view = bytes instanceof Uint8Array
      ? bytes
      : (bytes instanceof ArrayBuffer ? new Uint8Array(bytes) : null);
    if (!view || view.length < 8) return false;
    return view[0] === 0x89 && view[1] === 0x50 && view[2] === 0x4e && view[3] === 0x47
      && view[4] === 0x0d && view[5] === 0x0a && view[6] === 0x1a && view[7] === 0x0a;
  }

  function readFileAsArrayBuffer(file) {
    if (!file) return Promise.reject(new Error('未选择文件'));
    if (typeof file.arrayBuffer === 'function') {
      return file.arrayBuffer();
    }
    return new Promise((resolve, reject) => {
      try {
        const Reader = P.FileReader || FileReader;
        const fr = new Reader();
        fr.onload = () => resolve(fr.result);
        fr.onerror = () => reject(fr.error || new Error('读取文件二进制失败'));
        fr.readAsArrayBuffer(file);
      } catch (err) {
        reject(err);
      }
    });
  }

  function readFileAsText(file) {
    if (!file) return Promise.reject(new Error('未选择文件'));
    if (typeof file.text === 'function') {
      return file.text();
    }
    return new Promise((resolve, reject) => {
      try {
        const Reader = P.FileReader || FileReader;
        const fr = new Reader();
        fr.onload = () => resolve(String(fr.result || ''));
        fr.onerror = () => reject(fr.error || new Error('读取文本文件失败'));
        fr.readAsText(file, 'utf-8');
      } catch (err) {
        reject(err);
      }
    });
  }

  function humanizeLocalFormat(kind, sourceChunk) {
    const raw = String(kind || '').trim().toLowerCase();
    const chunkTag = sourceChunk ? ` (${sourceChunk})` : '';
    if (raw === 'chara_card_v3' || raw === 'v3' || raw === 'card_v3' || raw === 'png_v3') return `V3 角色卡${chunkTag}`;
    if (raw === 'chara_card_v2' || raw === 'v2' || raw === 'card_v2' || raw === 'png_v2') return `V2 角色卡${chunkTag}`;
    if (raw === 'card' || raw === 'character_card' || raw === 'png') return `角色卡${chunkTag}`;
    if (raw === 'worldbook' || raw === 'lorebook' || raw === 'world_info') return '独立世界书';
    if (raw === 'regex' || raw === 'regex_scripts' || raw === 'regexes') return '独立正则脚本';
    if (raw === 'ota_package' || raw === 'ota' || raw === 'package' || raw === 'manifest') return '诺亚 OTA 更新包';
    return raw ? `${kind}${chunkTag}` : `已识别本地更新包${chunkTag}`;
  }

  function normalizeLocalPreview(res, meta) {
    const m = (meta && typeof meta === 'object') ? meta : {};
    const parsed = (res && typeof res === 'object')
      ? (res.parsed || res.preview || res.package || (res.data && typeof res.data === 'object' && !res.worldbookEntries && !res.regexScripts ? res.data : null) || res)
      : {};
    const kind = String(parsed.kind || parsed.format || (res && (res.kind || res.format)) || '').trim();
    const sourceChunk = String(parsed.sourceChunk || (res && res.sourceChunk) || '').trim();
    const cardObj = parsed.card && typeof parsed.card === 'object' ? parsed.card : null;
    const cardData = cardObj && cardObj.data && typeof cardObj.data === 'object' ? cardObj.data : cardObj;
    const name = String(
      parsed.name
      || (parsed.meta && parsed.meta.name)
      || (cardData && cardData.name)
      || (res && res.name)
      || m.fileName
      || ''
    ).trim();
    const version = String(
      parsed.version
      || (parsed.meta && parsed.meta.version)
      || (cardData && cardData.character_version)
      || (res && res.version)
      || ''
    ).trim();

    let worldbookCount = 0;
    if (res && Number.isFinite(Number(res.worldbookCount))) worldbookCount = Number(res.worldbookCount);
    else if (Number.isFinite(Number(parsed.worldbookCount))) worldbookCount = Number(parsed.worldbookCount);
    else if (Array.isArray(parsed.worldbookEntries)) worldbookCount = parsed.worldbookEntries.length;
    else if (res && Array.isArray(res.worldbookEntries)) worldbookCount = res.worldbookEntries.length;

    let regexCount = 0;
    if (res && Number.isFinite(Number(res.regexCount))) regexCount = Number(res.regexCount);
    else if (Number.isFinite(Number(parsed.regexCount))) regexCount = Number(parsed.regexCount);
    else if (Array.isArray(parsed.regexScripts)) regexCount = parsed.regexScripts.length;
    else if (res && Array.isArray(res.regexScripts)) regexCount = res.regexScripts.length;

    const changelog = parsePlainChangelog(
      parsed.changelog || (res && res.changelog) || parsed.notes || (res && res.notes) || ''
    );

    return {
      ok: true,
      kind: kind || 'unknown',
      formatLabel: humanizeLocalFormat(kind, sourceChunk),
      sourceChunk,
      name: name || '未命名本地包',
      version: version || '未标注版本',
      worldbookCount,
      regexCount,
      changelog,
      fileName: m.fileName || '',
      safeNote: '安全无损说明：合入前自动备份老存档快照，世界书与正则按三方无损合并，玩家自建/已改条目与聊天记录 100% 保留。'
    };
  }

  function resolveLocalImportPayload() {
    if (localImportFileBytes && localImportFileBytes.byteLength > 0) {
      if (isPngBytes(localImportFileBytes) || /\.png$/i.test(state.localImportFileName || '')) {
        return { kind: 'binary', payload: localImportFileBytes, fileName: state.localImportFileName || 'local_card.png' };
      }
      if (state.localImportText && state.localImportText.trim()) {
        return { kind: 'text', payload: state.localImportText.trim(), fileName: state.localImportFileName || 'pasted.json' };
      }
      return { kind: 'binary', payload: localImportFileBytes, fileName: state.localImportFileName || 'local_package.json' };
    }
    const trimmed = String(state.localImportText || '').trim();
    if (trimmed) {
      return { kind: 'text', payload: trimmed, fileName: state.localImportFileName || 'pasted.json' };
    }
    return null;
  }

  async function handleLocalFileSelected(file) {
    if (state.cleaned || !file) return false;
    const fileName = String(file.name || '').trim();
    const fileSize = Number(file.size) || 0;
    state.localImportBusy = true;
    state.localImportPreview = null;
    state.localImportFeedback = {
      kind: 'info',
      message: `正在读取本地文件 ${fileName || '(未命名)'}…`,
      time: formatTime(Date.now())
    };
    if (state.panelOpen) renderPanel();

    try {
      const buf = await readFileAsArrayBuffer(file);
      if (state.cleaned) return false;
      const bytes = buf instanceof Uint8Array ? buf : new Uint8Array(buf || 0);
      localImportFileBytes = bytes;
      state.localImportFileName = fileName;
      state.localImportFileSize = fileSize || bytes.byteLength;

      if (!isPngBytes(bytes) && /\.json$/i.test(fileName)) {
        try {
          const text = await readFileAsText(file);
          if (!state.cleaned) state.localImportText = text;
        } catch (_) {}
      }

      state.localImportBusy = false;
      state.localImportFeedback = {
        kind: 'info',
        message: `已读取 ${fileName || '本地文件'}（${formatBackupSize(state.localImportFileSize) || `${bytes.byteLength} B`}），请点击「解析预览」检查内容后再确认无损合入。`,
        time: formatTime(Date.now())
      };
      if (state.panelOpen) renderPanel();
      return true;
    } catch (err) {
      if (state.cleaned) return false;
      localImportFileBytes = null;
      state.localImportFileName = '';
      state.localImportFileSize = 0;
      state.localImportBusy = false;
      const errMsg = (err && err.message) ? err.message : String(err || '未知错误');
      state.localImportFeedback = {
        kind: 'err',
        message: `读取本地文件失败：${errMsg}。你的当前存档与聊天记录未受任何影响。`,
        time: formatTime(Date.now())
      };
      if (state.panelOpen) renderPanel();
      return false;
    }
  }

  function toggleLocalImportSection(forceOpen) {
    const nextOpen = typeof forceOpen === 'boolean' ? forceOpen : !state.localImportOpen;
    state.localImportOpen = nextOpen;
    if (state.panelOpen) renderPanel();
  }

  function clearLocalImport() {
    localImportFileBytes = null;
    state.localImportText = '';
    state.localImportFileName = '';
    state.localImportFileSize = 0;
    state.localImportPreview = null;
    state.localImportBusy = false;
    state.localImportFeedback = null;
    if (state.panelOpen) renderPanel();
  }

  async function parseLocalImport() {
    if (state.cleaned) return { ok: false, reason: 'CLEANED' };
    if (state.localImportBusy || state.busy) return { ok: false, blocked: true, reason: 'BUSY' };

    const resolved = resolveLocalImportPayload();
    if (!resolved) {
      state.localImportPreview = null;
      state.localImportFeedback = {
        kind: 'err',
        message: '请先选择本地 .png / .json 文件，或在下方粘贴 JSON 文本后再点击「解析预览」。',
        time: formatTime(Date.now())
      };
      if (state.panelOpen) renderPanel();
      return { ok: false, reason: 'EMPTY_INPUT' };
    }

    const core = getCore();
    const importer = getLocalImporter();
    const { cardId } = resolveCardContext();

    if (!importer && (!core || typeof core.applyLocalPackage !== 'function')) {
      state.localImportPreview = null;
      state.localImportFeedback = {
        kind: 'err',
        message: '暂未检测到本地解析器（P.NoahLocalCardImporter）或底座合入接口（P.NoahOTA.applyLocalPackage），当前存档未受任何影响。',
        time: formatTime(Date.now())
      };
      if (state.panelOpen) renderPanel();
      return { ok: false, reason: 'LOCAL_IMPORTER_UNAVAILABLE' };
    }

    state.localImportBusy = true;
    state.localImportPreview = null;
    state.localImportFeedback = {
      kind: 'info',
      message: '正在解析本地更新包并生成无损预览，请稍候…',
      time: formatTime(Date.now())
    };
    if (state.panelOpen) renderPanel();

    try {
      let res = null;
      if (core && typeof core.applyLocalPackage === 'function') {
        res = await core.applyLocalPackage(resolved.payload, {
          dryRun: true,
          manualConfirm: false,
          userConfirmed: false,
          cardId,
          fileName: resolved.fileName,
          importer: importer || undefined
        });
      } else if (importer) {
        if (typeof importer.parseLocalInput === 'function') {
          res = await importer.parseLocalInput(resolved.payload, { fileName: resolved.fileName });
        } else if (resolved.kind === 'binary' && typeof importer.parsePngCard === 'function') {
          res = await importer.parsePngCard(resolved.payload);
        } else if (typeof importer.parseJsonPayload === 'function') {
          res = await importer.parseJsonPayload(resolved.payload);
        }
      }

      if (state.cleaned) return { ok: false, reason: 'CLEANED' };
      state.localImportBusy = false;

      if (!res || res.ok === false || res.error) {
        const plainReason = String((res && (res.message || res.error || res.reason)) || '无法识别该文件或 JSON 格式');
        state.localImportPreview = null;
        state.localImportFeedback = {
          kind: 'err',
          message: `本地更新包解析失败：${plainReason}。你的当前存档、聊天记录与自定义世界书/正则未受任何影响。`,
          time: formatTime(Date.now())
        };
        if (state.panelOpen) renderPanel();
        return res || { ok: false, reason: 'PARSE_FAILED' };
      }

      const preview = normalizeLocalPreview(res, { fileName: resolved.fileName });
      state.localImportPreview = preview;
      state.localImportFeedback = {
        kind: 'ok',
        message: `解析成功：识别为「${preview.formatLabel}」（版本 ${preview.version}，世界书 ${preview.worldbookCount} 条，正则 ${preview.regexCount} 条）。核对无误后点击「确认无损合入」。`,
        time: formatTime(Date.now())
      };
      if (state.panelOpen) renderPanel();
      return { ok: true, preview };
    } catch (err) {
      if (state.cleaned) return { ok: false, reason: 'CLEANED' };
      state.localImportBusy = false;
      state.localImportPreview = null;
      const errMsg = (err && err.message) ? err.message : String(err || '未知错误');
      state.localImportFeedback = {
        kind: 'err',
        message: `解析过程出错：${errMsg}。已安全中止，当前存档与聊天记录均未受损。`,
        time: formatTime(Date.now())
      };
      if (state.panelOpen) renderPanel();
      return { ok: false, reason: 'PARSE_EXCEPTION', message: errMsg };
    }
  }

  async function triggerApplyLocalImport(actionOpts) {
    if (state.cleaned) return { ok: false, reason: 'CLEANED' };
    if (!actionOpts || actionOpts.manualConfirm !== true || actionOpts.userConfirmed !== true) {
      state.localImportFeedback = {
        kind: 'err',
        message: '本地无损合入已由手动确认门控拦截：请先解析预览并显式点击「确认无损合入」按钮。',
        time: formatTime(Date.now())
      };
      if (state.panelOpen) renderPanel();
      return { ok: false, blocked: true, reason: 'MANUAL_CONFIRM_REQUIRED' };
    }
    if (state.busy || state.localImportBusy) {
      return { ok: false, blocked: true, reason: 'BUSY' };
    }

    const cap = probeAdapterCapabilities();
    if (cap && cap.writeBlocked) {
      const msg = cap.reason || '当前 TH API 接口处于降级状态，为保护存档与自定义内容，已禁用本地强制写入。';
      state.localImportFeedback = { kind: 'err', message: msg, time: formatTime(Date.now()) };
      state.statusText = msg;
      refreshAllViews();
      return { ok: false, blocked: true, reason: 'TH_API_DEGRADED_WRITE_BLOCKED' };
    }

    const resolved = resolveLocalImportPayload();
    if (!resolved) {
      state.localImportFeedback = {
        kind: 'err',
        message: '当前没有可合入的本地文件或 JSON 内容，请先选择文件或粘贴 JSON 并解析预览。',
        time: formatTime(Date.now())
      };
      if (state.panelOpen) renderPanel();
      return { ok: false, reason: 'EMPTY_INPUT' };
    }

    const core = getCore();
    if (!core || typeof core.applyLocalPackage !== 'function') {
      state.localImportFeedback = {
        kind: 'err',
        message: '暂未检测到更新底座本地合入接口（P.NoahOTA.applyLocalPackage），已中止写入并保留当前存档。',
        time: formatTime(Date.now())
      };
      if (state.panelOpen) renderPanel();
      return { ok: false, reason: 'APPLY_LOCAL_API_UNAVAILABLE' };
    }

    const { cardId } = resolveCardContext();
    const importer = getLocalImporter();
    state.localImportBusy = true;
    state.localImportFeedback = {
      kind: 'info',
      message: '正在备份当前存档并执行本地三方无损合入，请稍候…',
      time: formatTime(Date.now())
    };
    state.statusText = '正在执行本地更新包无损合入…';
    if (state.panelOpen) renderPanel();

    try {
      const res = await core.applyLocalPackage(resolved.payload, {
        dryRun: false,
        manualConfirm: true,
        userConfirmed: true,
        cardId,
        fileName: resolved.fileName,
        importer: importer || undefined
      });
      if (state.cleaned) return { ok: false, reason: 'CLEANED' };
      state.localImportBusy = false;

      if (!res || res.ok === false || res.error) {
        const plainReason = String((res && (res.message || res.error || res.reason)) || '本地合入未成功');
        state.localImportFeedback = {
          kind: 'err',
          message: `本地无损合入失败：${plainReason}。已中止操作，你的当前存档、聊天记录与自定义世界书/正则均保持完好。`,
          time: formatTime(Date.now())
        };
        state.statusText = `本地更新包合入失败：${plainReason}`;
        refreshAllViews();
        return res || { ok: false, reason: 'APPLY_LOCAL_FAILED' };
      }

      const ver = String(
        (res && res.version)
        || (state.localImportPreview && state.localImportPreview.version !== '未标注版本' ? state.localImportPreview.version : '')
        || ''
      ).trim();
      if (ver) state.latestVersion = ver;
      state.step = 4;
      state.stepState = 'done';
      state.progressPct = 100;
      state.hasUpdate = true;
      state.readyToReload = true;
      state.toastDismissed = false;
      state.errorInfo = null;
      state.localImportFeedback = {
        kind: 'ok',
        message: `本地更新包无损合入完成${ver ? `（${ver}）` : ''}！你的存档、聊天记录与自定义条目已完整保留。`,
        time: formatTime(Date.now())
      };
      state.statusText = `本地更新包${ver ? ` ${ver}` : ''}已无损合入，准备刷新应用`;
      startReloadCountdown({ source: 'local-import' });
      return res;
    } catch (err) {
      if (state.cleaned) return { ok: false, reason: 'CLEANED' };
      state.localImportBusy = false;
      const errMsg = (err && err.message) ? err.message : String(err || '未知错误');
      state.localImportFeedback = {
        kind: 'err',
        message: `本地无损合入出错：${errMsg}。已中止写入，你的当前存档与聊天记录均未受损。`,
        time: formatTime(Date.now())
      };
      state.statusText = `本地更新包合入出错：${errMsg}`;
      refreshAllViews();
      return { ok: false, reason: 'APPLY_LOCAL_EXCEPTION', message: errMsg };
    }
  }

  function getLocalImportState() {
    return {
      open: state.localImportOpen,
      hasFile: Boolean(localImportFileBytes && localImportFileBytes.byteLength > 0),
      fileName: state.localImportFileName,
      fileSize: state.localImportFileSize,
      textLength: state.localImportText.length,
      busy: state.localImportBusy,
      preview: state.localImportPreview ? Object.assign({}, state.localImportPreview, {
        changelog: Array.isArray(state.localImportPreview.changelog) ? state.localImportPreview.changelog.slice() : []
      }) : null,
      feedback: state.localImportFeedback ? Object.assign({}, state.localImportFeedback) : null
    };
  }

  // =========================================================================
  // 4.8 更新成功后 1.8s 可取消倒计时刷新（带 AI 流式 / 全屏硬守卫）
  // =========================================================================
  function formatCountdownSec(ms) {
    const clamped = Math.max(0, Number(ms) || 0);
    return (clamped / 1000).toFixed(1);
  }

  function clearReloadCountdownTimers() {
    if (reloadCountdownIntervalId) {
      try { P.clearInterval(reloadCountdownIntervalId); } catch (_) {}
      intervals.delete(reloadCountdownIntervalId);
      reloadCountdownIntervalId = 0;
    }
    if (reloadCountdownTimeoutId) {
      try { P.clearTimeout(reloadCountdownTimeoutId); } catch (_) {}
      timers.delete(reloadCountdownTimeoutId);
      reloadCountdownTimeoutId = 0;
    }
    reloadCountdownEndAt = 0;
  }

  function updateCountdownDomText() {
    const secText = `${formatCountdownSec(state.reloadCountdownMs)}s 后自动刷新应用…`;
    if (toastEl && toastEl.isConnected) {
      const msgEl = toastEl.querySelector('.nj-ota-toast-msg');
      if (msgEl) msgEl.textContent = secText;
    }
    if (sheetEl && sheetEl.isConnected && state.panelOpen) {
      const cdEl = sheetEl.querySelector('[data-ota-countdown-text="1"]');
      if (cdEl) cdEl.textContent = secText;
    }
  }

  function cancelReloadCountdown(reason) {
    clearReloadCountdownTimers();
    const r = String(reason || 'user');
    const wasActive = state.reloadCountdownActive;
    state.reloadCountdownActive = false;
    state.reloadCountdownMs = 0;
    const isGuard = (r === 'guard' || r === 'guard-silent' || r === 'ai_generating' || r === 'fullscreen');
    state.reloadCountdownPausedByGuard = isGuard;
    if (!isGuard && r !== 'cleanup' && r !== 'reload') {
      state.reloadCountdownCancelled = true;
      if (wasActive && state.readyToReload && r !== 'silent') {
        state.statusText = '已取消自动刷新，可随时点击「立即刷新」应用新版本';
      }
    }
    if (!state.cleaned && r !== 'cleanup' && r !== 'guard-silent' && r !== 'reload') {
      refreshAllViews();
    }
    return true;
  }

  function startReloadCountdown(opts) {
    if (state.cleaned) return false;
    const o = (opts && typeof opts === 'object') ? opts : {};
    const durationMs = Number.isFinite(Number(o.durationMs)) && Number(o.durationMs) > 0
      ? Math.round(Number(o.durationMs))
      : RELOAD_COUNTDOWN_MS;
    const tickMs = Number.isFinite(Number(o.tickMs)) && Number(o.tickMs) >= 20
      ? Math.round(Number(o.tickMs))
      : RELOAD_COUNTDOWN_TICK_MS;

    clearReloadCountdownTimers();
    state.readyToReload = true;

    // 硬性守卫：AI 流式输出或战斗/剧场全屏期间，绝不启动倒计时，待结束后仅保留温和提示/手动刷新
    if (isAiGeneratingNow() || shouldSuppressPopup()) {
      state.reloadCountdownActive = false;
      state.reloadCountdownMs = 0;
      state.reloadCountdownPausedByGuard = true;
      state.deferredReloadPrompt = true;
      refreshAllViews();
      return false;
    }

    state.toastDismissed = false;
    state.reloadCountdownActive = true;
    state.reloadCountdownCancelled = false;
    state.reloadCountdownPausedByGuard = false;
    state.reloadCountdownMs = durationMs;
    state.reloadCountdownReason = String(o.source || 'update');
    reloadCountdownEndAt = Date.now() + durationMs;

    const executeAutoReload = () => {
      if (state.cleaned || !state.reloadCountdownActive) return;
      if (isAiGeneratingNow() || shouldSuppressPopup()) {
        cancelReloadCountdown('guard');
        state.deferredReloadPrompt = true;
        return;
      }
      clearReloadCountdownTimers();
      state.reloadCountdownActive = false;
      state.reloadCountdownMs = 0;
      triggerReload();
    };

    reloadCountdownIntervalId = addManagedInterval(() => {
      if (!state.reloadCountdownActive) {
        clearReloadCountdownTimers();
        return;
      }
      if (isAiGeneratingNow() || shouldSuppressPopup()) {
        cancelReloadCountdown('guard');
        state.deferredReloadPrompt = true;
        return;
      }
      const remain = Math.max(0, reloadCountdownEndAt - Date.now());
      state.reloadCountdownMs = remain;
      updateCountdownDomText();
      if (remain <= 0) {
        executeAutoReload();
      }
    }, tickMs);

    reloadCountdownTimeoutId = addManagedTimeout(() => {
      executeAutoReload();
    }, durationMs + 50);

    refreshAllViews();
    return true;
  }

  function setMode(mode) {
    const m = normalizeUiMode(mode);
    if (!m || VALID_MODES.indexOf(m) < 0) return state.mode;
    state.mode = m;
    // 持久化仍锁定非 'off' 模式为 'notify'，防止下次启动自动回落为全自动写入
    writeStorage(MODE_STORAGE_KEY, m === 'off' ? 'off' : DEFAULT_MODE);
    if (m === 'notify' || m === 'off') {
      state.legacyAutoNotice = false;
    }
    syncModeToCore(m, false);
    refreshAllViews();
    return state.mode;
  }

  function triggerReload() {
    cancelReloadCountdown('reload');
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
.nj-ota-notes-empty {
  font-size: 12px;
  color: var(--ota-muted);
  background: var(--ota-card-alt);
  border: 1px dashed var(--ota-line);
  border-radius: 8px;
  padding: 8px 10px;
  line-height: 1.5;
}
.nj-ota-legacy-banner {
  border: 1px solid rgba(59, 130, 246, 0.42);
  background: rgba(59, 130, 246, 0.12);
  border-radius: 10px;
  padding: 8px 10px;
  font-size: 12px;
  color: var(--ota-ink);
  display: flex;
  align-items: flex-start;
  gap: 7px;
  line-height: 1.48;
}
.nj-ota-cap-banner {
  border: 1px solid var(--ota-line);
  background: var(--ota-card-alt);
  border-radius: 10px;
  padding: 9px 10px;
  font-size: 12px;
  color: var(--ota-ink);
  display: flex;
  flex-direction: column;
  gap: 6px;
  line-height: 1.45;
}
.nj-ota-cap-banner.is-ok {
  border-color: rgba(34, 197, 94, 0.36);
  background: rgba(34, 197, 94, 0.08);
}
.nj-ota-cap-banner.is-degraded {
  border-color: rgba(245, 158, 11, 0.5);
  background: rgba(245, 158, 11, 0.12);
}
.nj-ota-cap-banner.is-missing {
  border-color: rgba(239, 68, 68, 0.48);
  background: rgba(239, 68, 68, 0.11);
}
.nj-ota-cap-hd {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  flex-wrap: wrap;
  font-weight: 700;
}
.nj-ota-cap-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}
.nj-ota-cap-reason {
  font-size: 11.5px;
  color: var(--ota-muted);
}
.nj-ota-cap-banner.is-degraded .nj-ota-cap-reason,
.nj-ota-cap-banner.is-missing .nj-ota-cap-reason {
  color: var(--ota-warn);
  font-weight: 600;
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

/* 老存档快照恢复区 */
.nj-ota-backup-list {
  display: flex;
  flex-direction: column;
  gap: 7px;
}
.nj-ota-backup-item {
  border: 1px solid var(--ota-line);
  background: var(--ota-card-alt);
  border-radius: 10px;
  padding: 8px 10px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.nj-ota-backup-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.nj-ota-backup-info {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.nj-ota-backup-title {
  font-size: 12px;
  font-weight: 700;
  color: var(--ota-ink);
  word-break: break-word;
}
.nj-ota-backup-meta {
  font-size: 11px;
  color: var(--ota-muted);
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.nj-ota-backup-confirm {
  border: 1px solid rgba(245, 158, 11, 0.5);
  background: rgba(245, 158, 11, 0.12);
  border-radius: 8px;
  padding: 7px 9px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 11.5px;
  color: var(--ota-ink);
  line-height: 1.45;
}
.nj-ota-backup-confirm-acts {
  display: flex;
  justify-content: flex-end;
  gap: 6px;
}
.nj-ota-backup-fb {
  border-radius: 9px;
  padding: 8px 10px;
  font-size: 12px;
  line-height: 1.45;
  border: 1px solid var(--ota-line);
  background: var(--ota-card-alt);
  color: var(--ota-ink);
  word-break: break-word;
}
.nj-ota-backup-fb.is-ok {
  border-color: rgba(34, 197, 94, 0.45);
  background: rgba(34, 197, 94, 0.12);
}
.nj-ota-backup-fb.is-err {
  border-color: rgba(239, 68, 68, 0.45);
  background: rgba(239, 68, 68, 0.11);
  color: var(--ota-err);
}
.nj-ota-backup-fb.is-info {
  border-color: rgba(59, 130, 246, 0.36);
  background: rgba(59, 130, 246, 0.1);
}

/* 本地 .png / 粘贴 JSON 无损更新区 */
.nj-ota-local-file-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}
.nj-ota-local-file-input {
  width: 100%;
  font-size: 11.5px;
  color: var(--ota-ink);
  background: var(--ota-card-alt);
  border: 1px dashed var(--ota-line);
  border-radius: 8px;
  padding: 6px 8px;
  cursor: pointer;
}
.nj-ota-local-textarea {
  width: 100%;
  min-height: 76px;
  max-height: 180px;
  resize: vertical;
  padding: 8px 9px;
  border-radius: 8px;
  border: 1px solid var(--ota-line);
  background: var(--ota-card-alt);
  color: var(--ota-ink);
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 11.5px;
  line-height: 1.45;
}
.nj-ota-local-preview {
  border: 1px solid rgba(59, 130, 246, 0.36);
  background: rgba(59, 130, 246, 0.08);
  border-radius: 9px;
  padding: 8px 10px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 11.5px;
  line-height: 1.45;
}
.nj-ota-local-preview-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 6px;
}
.nj-ota-local-preview-kv {
  background: var(--ota-card);
  border: 1px solid var(--ota-line);
  border-radius: 7px;
  padding: 5px 8px;
  display: flex;
  flex-direction: column;
  gap: 1px;
}
.nj-ota-countdown-banner {
  border: 1px solid rgba(34, 197, 94, 0.45);
  background: rgba(34, 197, 94, 0.12);
  border-radius: 10px;
  padding: 8px 10px;
  font-size: 12px;
  color: var(--ota-ink);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}
.nj-ota-countdown-acts {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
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
  max-width: 260px;
}
.nj-ota-toast-cancel {
  border: 1px solid rgba(255, 255, 255, 0.25);
  border-radius: 999px;
  padding: 4px 10px;
  background: rgba(255, 255, 255, 0.1);
  color: #f8fafc;
  font-size: 11.5px;
  font-weight: 600;
  cursor: pointer;
  flex: 0 0 auto;
}
.nj-ota-toast-cancel.is-hidden {
  display: none;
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

/* Discord 登录验证区 */
.nj-ota-auth-card {
  border: 1px solid var(--ota-line);
  background: var(--ota-card-alt);
  border-radius: 10px;
  padding: 9px 10px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.nj-ota-auth-card.is-ok {
  border-color: rgba(34, 197, 94, 0.45);
  background: rgba(34, 197, 94, 0.08);
}
.nj-ota-auth-card-hd {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  font-size: 12.5px;
  font-weight: 700;
}
.nj-ota-auth-card-meta {
  font-size: 11px;
  color: var(--ota-muted);
  line-height: 1.4;
  min-height: 16px;
}
.nj-ota-auth-guide {
  border: 1px solid rgba(245, 158, 11, 0.45);
  background: rgba(245, 158, 11, 0.12);
  border-radius: 10px;
  padding: 9px 10px;
  font-size: 12px;
  line-height: 1.5;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.nj-ota-auth-token-box {
  border-top: 1px dashed var(--ota-line);
  padding-top: 8px;
  display: flex;
  flex-direction: column;
  gap: 7px;
}
.nj-ota-auth-advanced {
  border: 1px dashed var(--ota-line);
  border-radius: 10px;
  background: var(--ota-card-alt);
  padding: 7px 10px;
}
.nj-ota-auth-advanced > summary {
  cursor: pointer;
  font-size: 11.5px;
  color: var(--ota-muted);
  user-select: none;
  list-style: none;
  display: flex;
  align-items: center;
  gap: 6px;
}
.nj-ota-auth-advanced > summary::-webkit-details-marker {
  display: none;
}
.nj-ota-auth-advanced > summary::before {
  content: '▸';
  font-size: 11px;
}
.nj-ota-auth-advanced[open] > summary::before {
  content: '▾';
}
.nj-ota-auth-advanced-body {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 8px;
}
.nj-ota-auth-cfg-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 6px;
}
@media (max-width: 520px) {
  .nj-ota-auth-cfg-grid {
    grid-template-columns: 1fr;
  }
}
.nj-ota-auth-input {
  width: 100%;
  box-sizing: border-box;
  border: 1px solid var(--ota-line);
  background: var(--ota-card);
  color: var(--ota-ink);
  border-radius: 8px;
  padding: 6px 9px;
  font-size: 12px;
}
.nj-ota-auth-srv-tabs {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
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
      else if (act === 'apply') triggerApplyUpdate({ userConfirmed: true });
      else if (act === 'rollback') triggerRollback();
      else if (act === 'exit-safe') triggerExitSafeMode();
      else if (act === 'reload') triggerReload();
      else if (act === 'toggle-err') {
        state.errorExpanded = !state.errorExpanded;
        renderPanel();
      } else if (act === 'mode') {
        setMode(btn.getAttribute('data-mode'));
      } else if (act === 'toggle-backups') {
        toggleBackupsSection();
      } else if (act === 'refresh-backups') {
        state.backupsOpen = true;
        loadBackups({ keepFeedback: false });
      } else if (act === 'backup-ask') {
        const bid = btn.getAttribute('data-backup-id') || '';
        state.backupConfirmId = (state.backupConfirmId === bid) ? '' : bid;
        renderPanel();
      } else if (act === 'backup-cancel') {
        state.backupConfirmId = '';
        renderPanel();
      } else if (act === 'backup-confirm') {
        const bid = btn.getAttribute('data-backup-id') || '';
        triggerRestoreBackup(bid, { confirmed: true });
      } else if (act === 'toggle-local-import') {
        toggleLocalImportSection();
      } else if (act === 'parse-local-import') {
        parseLocalImport();
      } else if (act === 'apply-local-import') {
        triggerApplyLocalImport({ manualConfirm: true, userConfirmed: true });
      } else if (act === 'clear-local-import') {
        clearLocalImport();
      } else if (act === 'cancel-reload-countdown') {
        cancelReloadCountdown('user');
      } else if (act === 'auth-login') {
        triggerAuthLogin();
      } else if (act === 'auth-retry-popup') {
        triggerAuthRetryPopup();
      } else if (act === 'auth-logout') {
        triggerAuthLogout();
      } else if (act === 'auth-toggle-token') {
        state.authTokenOpen = !state.authTokenOpen;
        renderPanel();
      } else if (act === 'auth-save-config') {
        triggerAuthSaveConfig();
      } else if (act === 'auth-submit-token') {
        triggerAuthSubmitToken();
      } else if (act === 'auth-clear-token') {
        state.authTokenInput = '';
        state.authFeedback = null;
        renderPanel();
      } else if (act === 'jump-local-import') {
        jumpToLocalImportSection();
      }
    });

    sheetEl.addEventListener('change', ev => {
      const target = ev && ev.target;
      if (!target || !target.getAttribute) return;
      if (target.getAttribute('data-ota-local-file') === '1') {
        const f = target.files && target.files[0];
        if (f) handleLocalFileSelected(f);
      } else if (target.getAttribute('data-ota-auth-file') === '1') {
        const af = target.files && target.files[0];
        if (af) handleAuthFileSelected(af);
      }
    });

    sheetEl.addEventListener('input', ev => {
      const target = ev && ev.target;
      if (!target || !target.getAttribute) return;
      if (target.getAttribute('data-ota-local-text') === '1') {
        state.localImportText = String(target.value || '');
      } else if (target.getAttribute('data-ota-auth-token') === '1') {
        state.authTokenInput = String(target.value || '');
      } else if (target.getAttribute('data-ota-auth-client-id') === '1') {
        state.authClientIdInput = String(target.value || '');
      } else if (target.getAttribute('data-ota-auth-oauth-url') === '1') {
        state.authOauthUrlInput = String(target.value || '');
      }
    });

    sheetEl.addEventListener('toggle', ev => {
      const target = ev && ev.target;
      if (!target || !target.getAttribute) return;
      if (target.getAttribute('data-role') === 'auth-advanced-details') {
        state.authTokenOpen = Boolean(target.open);
      }
    }, true);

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
          <span>⚠ ${esc(state.errorInfo.friendlyTitle || `${state.errorInfo.stage}失败（${state.errorInfo.code}）`)}</span>
          <button type="button" class="nj-ota-btn sm" data-ota-act="toggle-err">${state.errorExpanded ? '收起详情' : '错误详情'}</button>
        </div>
        <div>${esc(state.errorInfo.message)}</div>
        ${state.errorExpanded ? `<pre class="nj-ota-err-pre">${esc([
          `时间: ${state.errorInfo.time}`,
          `阶段: ${state.errorInfo.stage}`,
          `错误码: ${state.errorInfo.code}`,
          state.errorInfo.rawMessage && state.errorInfo.rawMessage !== state.errorInfo.message ? `原始信息: ${state.errorInfo.rawMessage}` : '',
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
    const cap = probeAdapterCapabilities();
    const writeBlocked = Boolean(cap && cap.writeBlocked);
    const notesList = (Array.isArray(state.changelogItems) && state.changelogItems.length)
      ? state.changelogItems.slice(0, 8)
      : [];

    const notesBodyHtml = notesList.length
      ? `<ul class="nj-ota-notes-list">${notesList.map(item => `<li>${esc(item)}</li>`).join('')}</ul>`
      : `<div class="nj-ota-notes-empty">${esc(
        (state.hasUpdate || state.readyToReload)
          ? '暂未附带详细更新条目：本次包含常规功能优化与问题修复，请核对版本与下方安全门控状态后点击「确认更新」。'
          : '暂无待展示的新版本更新说明；点击下方「检查更新」后，将自动列出本次更新的大白话内容清单。'
      )}</div>`;

    const notesHtml = `
      <div class="nj-ota-sec" data-ota-section="changelog">
        <div class="nj-ota-sec-hd">
          <span>本次更新内容（大白话）</span>
          <span class="nj-ota-pill${notesList.length ? ' pri' : ''}">${notesList.length ? `共 ${notesList.length} 条` : '等待拉取'}</span>
        </div>
        ${notesBodyHtml}
      </div>
    `;

    const legacyAutoHtml = state.legacyAutoNotice ? `
      <div class="nj-ota-legacy-banner" data-ota-banner="legacy-auto">
        <span>ℹ️</span>
        <span><strong>${esc(LEGACY_AUTO_NOTICE_TEXT)}</strong>。系统已自动切换为手动确认模式，请核对本次更新内容后点击下方「确认更新」按钮应用更新。</span>
      </div>
    ` : (state.mode === 'auto' ? `
      <div class="nj-ota-legacy-banner" data-ota-banner="auto-gate">
        <span>ℹ️</span>
        <span>当前处于「仅自动检查提示」模式：后台仅检测并亮起金色提示点，<strong>应用前仍需点击「确认更新」按钮</strong>。</span>
      </div>
    ` : '');

    const capStatusCls = cap && cap.detected
      ? (cap.status === 'missing' ? 'is-missing' : (cap.writeBlocked ? 'is-degraded' : 'is-ok'))
      : '';
    const capStatusBadge = !cap || !cap.detected
      ? '<span class="nj-ota-pill">未挂载适配器</span>'
      : (cap.writeBlocked
        ? '<span class="nj-ota-pill warn">已降级 · 禁用强制写入</span>'
        : '<span class="nj-ota-pill ok">接口完整</span>');
    const capVersionBadge = cap && cap.thVersion
      ? `<span class="nj-ota-pill pri">TH ${esc(cap.thVersion)}</span>`
      : '';
    const capTags = [];
    if (cap && cap.detected) {
      cap.availableList.forEach(name => capTags.push(`<span class="nj-ota-pill ok">可用：${esc(name)}</span>`));
      cap.degradedList.forEach(name => capTags.push(`<span class="nj-ota-pill warn">降级：${esc(name)}</span>`));
      cap.missingList.forEach(name => capTags.push(`<span class="nj-ota-pill err">缺失：${esc(name)}</span>`));
    }
    const capHtml = `
      <div class="nj-ota-cap-banner ${capStatusCls}" data-ota-banner="th-api-gate">
        <div class="nj-ota-cap-hd">
          <span>🔌 TH API 版本与接口门控</span>
          <span style="display:inline-flex;gap:5px;flex-wrap:wrap">${capVersionBadge}${capStatusBadge}</span>
        </div>
        ${capTags.length ? `<div class="nj-ota-cap-tags">${capTags.join('')}</div>` : ''}
        <div class="nj-ota-cap-reason">${esc((cap && cap.reason) || '未检测到 TH 适配器（P.NoahOTAAdapter），将以基础槽位模式运行。')}</div>
      </div>
    `;

    const guardHtml = aiGenerating ? `
      <div class="nj-ota-guard-banner">
        ⏳ 检测到 AI 正在生成回复或流式输出：已自动暂停弹窗打断与页面刷新，请等本轮输出结束后再刷新应用。
      </div>
    ` : '';

    const applyDisabled = state.busy || writeBlocked;
    const applyBtnLabel = writeBlocked
      ? '接口降级 · 已禁用写入'
      : '确认更新';
    const applyBtnTitle = writeBlocked
      ? ((cap && cap.reason) || 'TH API 接口处于降级状态，为保护存档已禁用强制写入')
      : '点击确认后才开始下载并应用本次更新';

    const backupFeedbackHtml = state.backupFeedback ? `
      <div class="nj-ota-backup-fb is-${esc(state.backupFeedback.kind || 'info')}" data-ota-backup-feedback="${esc(state.backupFeedback.kind || 'info')}">
        ${esc(state.backupFeedback.message)}
      </div>
    ` : '';

    const backupItemsHtml = state.backupsLoading
      ? '<div class="nj-ota-notes-empty">正在读取本地老存档快照列表…</div>'
      : (state.backups.length
        ? `<div class="nj-ota-backup-list">${state.backups.map((bk, idx) => {
          const bid = String(bk.id || '');
          const isConfirming = state.backupConfirmId === bid;
          const isRestoring = state.backupsRestoringId === bid;
          const sizeLabel = formatBackupSize(bk.size);
          const metaParts = [
            bk.version ? `版本 ${bk.version}` : '',
            humanizeBackupReason(bk.reason),
            sizeLabel
          ].filter(Boolean);
          return `
            <div class="nj-ota-backup-item" data-backup-item="${esc(bid)}">
              <div class="nj-ota-backup-row">
                <div class="nj-ota-backup-info">
                  <span class="nj-ota-backup-title">#${idx + 1} · ${esc(formatDateTime(bk.ts))}</span>
                  <span class="nj-ota-backup-meta">${metaParts.map(p => `<span>${esc(p)}</span>`).join('')}</span>
                </div>
                <button type="button" class="nj-ota-btn sm ${isConfirming ? 'warn' : ''}" data-ota-act="backup-ask" data-backup-id="${esc(bid)}"${state.busy || Boolean(state.backupsRestoringId) ? ' disabled' : ''}>${isRestoring ? '恢复中…' : (isConfirming ? '待确认' : '恢复此快照')}</button>
              </div>
              ${isConfirming ? `
                <div class="nj-ota-backup-confirm" data-ota-backup-confirm="${esc(bid)}">
                  <span>⚠️ 二次确认：确定要将存档变量恢复到 <strong>${esc(formatDateTime(bk.ts))}</strong> 这份快照吗？（聊天记录与自定义世界书/正则不会被删改）</span>
                  <div class="nj-ota-backup-confirm-acts">
                    <button type="button" class="nj-ota-btn sm" data-ota-act="backup-cancel">取消</button>
                    <button type="button" class="nj-ota-btn sm warn" data-ota-act="backup-confirm" data-backup-id="${esc(bid)}">确认恢复</button>
                  </div>
                </div>
              ` : ''}
            </div>
          `;
        }).join('')}</div>`
        : (!state.backupFeedback
          ? '<div class="nj-ota-notes-empty">暂无可恢复的老存档快照（执行在线更新前会自动保存最多 3 份历史快照）。</div>'
          : ''));

    const backupsSectionHtml = `
      <div class="nj-ota-sec" data-ota-section="backups">
        <div class="nj-ota-sec-hd">
          <span>🗂️ 老存档快照恢复</span>
          <span style="display:inline-flex;align-items:center;gap:6px">
            <span class="nj-ota-pill${state.backups.length ? ' pri' : ''}">${state.backupsLoading ? '读取中…' : (state.backupsOpen ? `共 ${state.backups.length} 份` : '最多 3 份')}</span>
            ${state.backupsOpen ? `<button type="button" class="nj-ota-btn sm" data-ota-act="refresh-backups"${state.backupsLoading || Boolean(state.backupsRestoringId) ? ' disabled' : ''}>刷新</button>` : ''}
            <button type="button" class="nj-ota-btn sm" data-ota-act="toggle-backups">${state.backupsOpen ? '收起' : '查看列表'}</button>
          </span>
        </div>
        ${state.backupsOpen ? `${backupFeedbackHtml}${backupItemsHtml}` : '<div class="nj-ota-status-line">更新前会自动备份最多 3 份老存档快照；如更新后变量异常，可随时展开列表一键恢复。</div>'}
      </div>
    `;

    const localImportFeedbackHtml = state.localImportFeedback ? `
      <div class="nj-ota-backup-fb is-${esc(state.localImportFeedback.kind || 'info')}" data-ota-local-feedback="${esc(state.localImportFeedback.kind || 'info')}">
        ${esc(state.localImportFeedback.message)}
      </div>
    ` : '';

    const localPreview = state.localImportPreview;
    const localImportPreviewHtml = (localPreview && localPreview.ok) ? `
      <div class="nj-ota-local-preview" data-ota-local-preview="1">
        <div class="nj-ota-local-preview-grid">
          <div class="nj-ota-local-preview-kv">
            <span class="nj-ota-meta-k">识别格式</span>
            <span class="nj-ota-meta-v">${esc(localPreview.formatLabel)}</span>
          </div>
          <div class="nj-ota-local-preview-kv">
            <span class="nj-ota-meta-k">版本 / 名称</span>
            <span class="nj-ota-meta-v">${esc(localPreview.version)}${localPreview.name ? ` · ${esc(localPreview.name)}` : ''}</span>
          </div>
          <div class="nj-ota-local-preview-kv">
            <span class="nj-ota-meta-k">世界书条数</span>
            <span class="nj-ota-meta-v">${esc(String(localPreview.worldbookCount))} 条</span>
          </div>
          <div class="nj-ota-local-preview-kv">
            <span class="nj-ota-meta-k">正则条数</span>
            <span class="nj-ota-meta-v">${esc(String(localPreview.regexCount))} 条</span>
          </div>
        </div>
        ${Array.isArray(localPreview.changelog) && localPreview.changelog.length ? `<ul class="nj-ota-notes-list">${localPreview.changelog.map(line => `<li>${esc(line)}</li>`).join('')}</ul>` : ''}
        <div class="nj-ota-status-line">🛡️ ${esc(localPreview.safeNote)}</div>
      </div>
    ` : '';

    const localApplyDisabled = state.busy || state.localImportBusy || writeBlocked || !(localPreview && localPreview.ok);
    const localApplyLabel = writeBlocked
      ? '接口降级 · 已禁用写入'
      : (state.localImportBusy ? '处理中…' : '确认无损合入');

    const localImportSectionHtml = `
      <div class="nj-ota-sec" data-ota-section="local-import">
        <div class="nj-ota-sec-hd">
          <span>📦 本地 .png / 粘贴 JSON 无损更新</span>
          <span style="display:inline-flex;align-items:center;gap:6px">
            <span class="nj-ota-pill${localPreview && localPreview.ok ? ' ok' : ''}">${state.localImportBusy ? '处理中…' : (localPreview && localPreview.ok ? '已预览就绪' : '离线无损')}</span>
            <button type="button" class="nj-ota-btn sm" data-ota-act="toggle-local-import">${state.localImportOpen ? '收起' : '展开导入'}</button>
          </span>
        </div>
        ${state.localImportOpen ? `
          <div class="nj-ota-local-file-row">
            <input type="file" class="nj-ota-local-file-input" accept=".png,.json,image/png,application/json" data-ota-local-file="1"${state.busy || state.localImportBusy ? ' disabled' : ''} />
            ${state.localImportFileName ? `<span class="nj-ota-pill pri">已选：${esc(state.localImportFileName)}${state.localImportFileSize ? ` (${esc(formatBackupSize(state.localImportFileSize))})` : ''}</span>` : ''}
          </div>
          <textarea class="nj-ota-local-textarea" data-ota-local-text="1" placeholder="或直接粘贴角色卡 JSON / 独立世界书 JSON / 独立正则 JSON / OTA 更新包 JSON…"${state.busy || state.localImportBusy ? ' disabled' : ''}>${esc(state.localImportText)}</textarea>
          ${localImportFeedbackHtml}
          ${localImportPreviewHtml}
          <div class="nj-ota-actions">
            <button type="button" class="nj-ota-btn" data-ota-act="parse-local-import"${state.busy || state.localImportBusy ? ' disabled' : ''}>${state.localImportBusy ? '解析中…' : '解析预览'}</button>
            <button type="button" class="nj-ota-btn ${writeBlocked ? 'warn' : 'pri'}" data-ota-act="apply-local-import" data-ota-write-blocked="${writeBlocked ? '1' : '0'}" title="${esc(applyBtnTitle)}"${localApplyDisabled ? ' disabled' : ''}>${esc(localApplyLabel)}</button>
            <button type="button" class="nj-ota-btn sm" data-ota-act="clear-local-import"${state.busy || state.localImportBusy ? ' disabled' : ''}>清空</button>
          </div>
        ` : '<div class="nj-ota-status-line">支持选择本地角色卡 .png / .json 或粘贴 JSON，先解析预览再无损合入，绝不破坏当前存档与聊天记录。</div>'}
      </div>
    `;

    const reloadCountdownHtml = (state.readyToReload && state.reloadCountdownActive && !aiGenerating) ? `
      <div class="nj-ota-countdown-banner" data-ota-banner="reload-countdown">
        <span>✅ 更新已就绪，<strong data-ota-countdown-text="1">${esc(formatCountdownSec(state.reloadCountdownMs))}s 后自动刷新应用…</strong></span>
        <span class="nj-ota-countdown-acts">
          <button type="button" class="nj-ota-btn sm" data-ota-act="cancel-reload-countdown">取消自动刷新</button>
          <button type="button" class="nj-ota-btn sm ok" data-ota-act="reload">立即刷新</button>
        </span>
      </div>
    ` : '';

    const authInfo = readCommunityAuthState();
    const dcSrv = authInfo.servers.dc;
    loadAuthConfigDraft('dc', false);
    const authLoggedIn = Boolean(authInfo.authorized || dcSrv.verified);
    const authDisplayAccount = dcSrv.account || (authInfo.servers.ln && authInfo.servers.ln.account) || '';
    const authStatusPill = !authInfo.mounted
      ? '<span class="nj-ota-pill">未加载验证模块</span>'
      : (authLoggedIn
        ? '<span class="nj-ota-pill ok">已登录</span>'
        : (dcSrv.expired ? '<span class="nj-ota-pill warn">已过期</span>' : '<span class="nj-ota-pill warn">未登录 · 在线更新受限</span>'));
    const authCardMeta = authLoggedIn
      ? [authDisplayAccount ? `账号：${authDisplayAccount}` : 'Discord 验证已通过', dcSrv.expiresAt ? `有效至 ${formatDateTime(dcSrv.expiresAt)}` : ''].filter(Boolean).join(' · ')
      : (dcSrv.expired ? '原登录状态已过期，请重新点击下方按钮登录 Discord' : '登录后即可在线检查与拉取最新热更包');
    const authRetryPopupBtnHtml = (state.authPendingUrl && state.authPendingUrl.blocked === true && state.authPendingUrl.url && /^https?:\/\//i.test(state.authPendingUrl.url))
      ? '<button type="button" class="nj-ota-btn sm" data-ota-act="auth-retry-popup">重新弹出 Discord 授权窗口</button>'
      : '';
    const authFeedbackHtml = state.authFeedback ? `
      <div class="nj-ota-backup-fb is-${esc(state.authFeedback.kind || 'info')}" data-ota-auth-feedback="${esc(state.authFeedback.kind || 'info')}">
        ${esc(state.authFeedback.message)}
      </div>
    ` : '';
    const authGuidanceHtml = (authInfo.mounted && !authLoggedIn && state.authGuidanceVisible) ? `
      <div class="nj-ota-auth-guide" data-ota-banner="auth-guidance">
        <div>🔒 <strong>需要 Discord 登录：</strong>在线检查与拉取更新需先完成 Discord 账号登录。若当前处于离线环境，可直接使用下方本地更新包无损导入（无需登录）。</div>
        <div class="nj-ota-actions">
          <button type="button" class="nj-ota-btn sm pri" data-ota-act="auth-login">使用 Discord 登录</button>
          <button type="button" class="nj-ota-btn sm" data-ota-act="jump-local-import">跳转本地更新包导入</button>
        </div>
      </div>
    ` : '';
    const authAdvancedDetailsHtml = `
      <details class="nj-ota-auth-advanced" data-role="auth-advanced-details"${state.authTokenOpen ? ' open' : ''}>
        <summary>手动粘贴回调链接兜底与 OAuth 配置</summary>
        <div class="nj-ota-auth-advanced-body" data-ota-auth-token-box="1">
          <div class="nj-ota-auth-cfg-grid">
            <input type="text" class="nj-ota-auth-input" data-ota-auth-client-id="1" placeholder="Discord Client ID（可选）" value="${esc(state.authClientIdInput)}"${!authInfo.mounted ? ' disabled' : ''} />
            <input type="text" class="nj-ota-auth-input" data-ota-auth-oauth-url="1" placeholder="OAuth URL（https://...，可选）" value="${esc(state.authOauthUrlInput)}"${!authInfo.mounted ? ' disabled' : ''} />
          </div>
          <div class="nj-ota-actions">
            <button type="button" class="nj-ota-btn sm" data-ota-act="auth-save-config"${!authInfo.mounted ? ' disabled' : ''}>保存 OAuth 配置</button>
          </div>
          <div class="nj-ota-auth-token-box">
            <div class="nj-ota-local-file-row">
              <input type="file" class="nj-ota-local-file-input" accept=".json,.txt,application/json,text/plain" data-ota-auth-file="1"${!authInfo.mounted ? ' disabled' : ''} />
            </div>
            <textarea class="nj-ota-local-textarea" data-ota-auth-token="1" placeholder="手动粘贴 Discord OAuth 回调链接（#access_token=... / ?token=...）、Token 或凭证 JSON…"${!authInfo.mounted ? ' disabled' : ''}>${esc(state.authTokenInput)}</textarea>
            <div class="nj-ota-actions">
              <button type="button" class="nj-ota-btn sm pri" data-ota-act="auth-submit-token"${!authInfo.mounted ? ' disabled' : ''}>验证并登录</button>
              <button type="button" class="nj-ota-btn sm" data-ota-act="auth-clear-token">清空</button>
            </div>
          </div>
        </div>
      </details>
    `;
    const communityAuthSectionHtml = `
      <div class="nj-ota-sec" data-ota-section="community-auth" data-role="auth-card">
        <div class="nj-ota-sec-hd">
          <span>🔐 Discord 账号登录</span>
          ${authStatusPill}
        </div>
        ${authGuidanceHtml}
        <div class="nj-ota-auth-card${authLoggedIn ? ' is-ok' : ''}" data-ota-auth-server="dc">
          <div class="nj-ota-auth-card-hd">
            <span>${authLoggedIn ? esc(authDisplayAccount || 'Discord 已登录') : 'Discord 社区账号'}</span>
            ${authLoggedIn ? '<span class="nj-ota-pill ok">已验证</span>' : '<span class="nj-ota-pill">未登录</span>'}
          </div>
          <div class="nj-ota-auth-card-meta">${esc(authCardMeta)}</div>
          <div class="nj-ota-actions">
            ${authLoggedIn
              ? '<button type="button" class="nj-ota-btn sm" data-ota-act="auth-logout">退出登录</button>'
              : `<button type="button" class="nj-ota-btn sm pri" data-ota-act="auth-login"${!authInfo.mounted ? ' disabled' : ''}>使用 Discord 登录</button>`}
            ${authRetryPopupBtnHtml}
          </div>
        </div>
        ${authFeedbackHtml}
        ${authAdvancedDetailsHtml}
      </div>
    `;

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
        ${legacyAutoHtml}
        <div class="nj-ota-safe-banner" data-ota-banner="save-guarantee">
          <span>🛡️</span>
          <span><strong>安全保障：</strong>${esc(SAFE_MERGE_GUARANTEE_TEXT)}</span>
        </div>
        ${capHtml}
        ${guardHtml}
        ${reloadCountdownHtml}
        ${communityAuthSectionHtml}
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
          <div class="nj-ota-status-line" data-ota-hint="incremental-skip">⚡ ${esc(formatIncrementalCountText())}</div>
          ${errHtml}
        </div>

        <div class="nj-ota-sec">
          <div class="nj-ota-sec-hd">
            <span>更新策略（手动确认门控）</span>
            <span class="nj-ota-pill">${esc((MODE_META[state.mode] || MODE_META.notify).short)}</span>
          </div>
          <div class="nj-ota-modes">${modesHtml}</div>
        </div>

        ${localImportSectionHtml}

        ${backupsSectionHtml}

        <div class="nj-ota-actions">
          <button type="button" class="nj-ota-btn pri" data-ota-act="check"${state.busy ? ' disabled' : ''}>${state.busy ? '处理中…' : '检查更新'}</button>
          ${state.hasUpdate && !state.readyToReload ? `<button type="button" class="nj-ota-btn ${writeBlocked ? 'warn' : 'pri'}" data-ota-act="apply" data-ota-write-blocked="${writeBlocked ? '1' : '0'}" title="${esc(applyBtnTitle)}"${applyDisabled ? ' disabled' : ''}>${esc(applyBtnLabel)}</button>` : ''}
          ${state.readyToReload ? `<button type="button" class="nj-ota-btn ok" data-ota-act="reload"${aiGenerating ? ' disabled' : ''}>${aiGenerating ? 'AI 输出中，暂不可刷新' : '刷新应用新版本'}</button>` : ''}
          <button type="button" class="nj-ota-btn" data-ota-act="toggle-backups"${state.busy ? ' disabled' : ''}>${state.backupsOpen ? '收起快照恢复' : '老存档快照恢复'}</button>
          <button type="button" class="nj-ota-btn" data-ota-act="rollback"${state.busy ? ' disabled' : ''}>一键回滚</button>
          ${state.safeMode ? '<button type="button" class="nj-ota-btn warn" data-ota-act="exit-safe">退出安全模式</button>' : ''}
        </div>
      </div>
    `;
  }

  function openPanel(opts) {
    if (state.cleaned) return false;
    const o = (opts && typeof opts === 'object') ? opts : {};
    const userInitiated = Boolean(o.userInitiated);
    // 战斗/剧场全屏静默或 AI 生成/流式输出期间：非用户主动点击时绝不弹窗打断（只亮金色小圆点）
    if (!userInitiated && shouldSuppressPopup()) {
      state.deferredReloadPrompt = true;
      syncDockIntegration();
      return false;
    }
    probeAdapterCapabilities();
    bindCommunityAuth();
    syncCommunityAuthState();
    if (!o.skipPull) pullCoreState();
    ensurePanelDom();
    state.panelOpen = true;
    state.backupConfirmId = '';
    renderPanel();
    if (state.backupsOpen) loadBackups({ keepFeedback: true });
    return true;
  }

  function openUpdateModal(opts) {
    if (state.cleaned) return false;
    const o = (opts && typeof opts === 'object') ? opts : {};
    const userInitiated = o.userInitiated !== undefined ? Boolean(o.userInitiated) : true;
    if (o.cardId) state.cardId = String(o.cardId);
    if (o.assetId) state.assetId = String(o.assetId);
    if (o.manifest && typeof o.manifest === 'object') {
      const m = o.manifest;
      applyCoreSnapshot({
        cardId: o.cardId || m.cardId,
        latestVersion: m.version || m.latestVersion || o.latestVersion,
        channel: m.channel || o.channel,
        manifest: m,
        assets: Array.isArray(o.assets) ? o.assets : (Array.isArray(m.assets) ? m.assets : undefined),
        updates: Array.isArray(o.updates) ? o.updates : (Array.isArray(m.updates) ? m.updates : undefined),
        hasUpdate: o.hasUpdate !== undefined ? Boolean(o.hasUpdate) : true
      });
    }
    if (o.changelog !== undefined) {
      const parsed = parsePlainChangelog(o.changelog);
      if (parsed.length) {
        state.changelogItems = parsed;
        state.changelog = parsed.join('\n');
      }
    }
    if (o.latestVersion) state.latestVersion = String(o.latestVersion);
    if (o.currentVersion) state.currentVersion = String(o.currentVersion);
    if (typeof o.hasUpdate === 'boolean') {
      state.hasUpdate = o.hasUpdate;
    } else if (o.manifest || o.changelog || o.latestVersion) {
      state.hasUpdate = true;
    }
    return openPanel({ userInitiated, skipPull: Boolean(o.manifest || o.changelog) });
  }

  function closePanel() {
    stopAuthClipboardWatch();
    if (state.reloadCountdownActive) {
      cancelReloadCountdown('user');
    }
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
    // 全屏战斗/剧场或 AI 生成/流式输出期间绝不弹出刷新提示条，并立即暂停倒计时（只保留悬浮球金色小圆点）
    if (shouldSuppressPopup()) {
      if (state.reloadCountdownActive) {
        cancelReloadCountdown('guard-silent');
      }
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
        <button type="button" class="nj-ota-toast-cancel is-hidden" data-ota-toast="cancel-countdown">取消自动刷新</button>
        <button type="button" class="nj-ota-toast-act" data-ota-toast="reload">立即刷新</button>
        <button type="button" class="nj-ota-toast-x" data-ota-toast="dismiss" title="稍后刷新" aria-label="稍后刷新">✕</button>
      `;
      toastEl.addEventListener('click', ev => {
        const btn = ev.target && ev.target.closest ? ev.target.closest('[data-ota-toast]') : null;
        if (!btn) return;
        const act = btn.getAttribute('data-ota-toast');
        if (act === 'reload') triggerReload();
        else if (act === 'cancel-countdown') {
          cancelReloadCountdown('user');
        } else if (act === 'dismiss') {
          cancelReloadCountdown('silent');
          state.toastDismissed = true;
          renderToastBanner();
        }
      });
      doc.body.appendChild(toastEl);
    }
    const msgEl = toastEl.querySelector('.nj-ota-toast-msg');
    const cancelBtn = toastEl.querySelector('.nj-ota-toast-cancel');
    if (cancelBtn) {
      cancelBtn.classList.toggle('is-hidden', !state.reloadCountdownActive);
    }
    if (msgEl) {
      if (state.reloadCountdownActive) {
        msgEl.textContent = `${formatCountdownSec(state.reloadCountdownMs)}s 后自动刷新应用…`;
      } else {
        msgEl.textContent = state.latestVersion
          ? `新版本 ${state.latestVersion} 已就绪，点击刷新应用`
          : '新版本已就绪，点击刷新应用';
      }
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
  // 11. 公开 UI 句柄（window.top.NoahOTAUI / P.NoahOTAUI / P.NoahOTA.ui）与幂等清理
  // =========================================================================
  function getState() {
    const cap = state.capabilities || probeAdapterCapabilities();
    return {
      version: UI_VERSION,
      cleaned: state.cleaned,
      panelOpen: state.panelOpen,
      isMobileSheet: state.isMobileSheet,
      mode: state.mode,
      legacyAutoNotice: state.legacyAutoNotice,
      cardId: state.cardId,
      assetId: state.assetId,
      currentVersion: state.currentVersion,
      latestVersion: state.latestVersion,
      channel: state.channel,
      slot: state.slot,
      prevSlot: state.prevSlot,
      safeMode: state.safeMode,
      crashCount: state.crashCount,
      hasUpdate: state.hasUpdate,
      updateCount: state.updateCount,
      readyToReload: state.readyToReload,
      busy: state.busy,
      step: state.step,
      stepState: state.stepState,
      progressPct: state.progressPct,
      statusText: state.statusText,
      changelog: state.changelog,
      changelogItems: state.changelogItems.slice(),
      capabilities: cap ? Object.assign({}, cap, {
        availableList: Array.isArray(cap.availableList) ? cap.availableList.slice() : [],
        degradedList: Array.isArray(cap.degradedList) ? cap.degradedList.slice() : [],
        missingList: Array.isArray(cap.missingList) ? cap.missingList.slice() : []
      }) : null,
      aiGenerating: isAiGeneratingNow(),
      fullscreenImmersive: isFullscreenImmersiveActive(),
      backupsOpen: state.backupsOpen,
      backupsCount: state.backups.length,
      backupFeedback: state.backupFeedback ? Object.assign({}, state.backupFeedback) : null,
      localImportOpen: state.localImportOpen,
      localImportBusy: state.localImportBusy,
      localImportFileName: state.localImportFileName,
      localImportPreview: state.localImportPreview ? Object.assign({}, state.localImportPreview) : null,
      localImportFeedback: state.localImportFeedback ? Object.assign({}, state.localImportFeedback) : null,
      reloadCountdownActive: state.reloadCountdownActive,
      reloadCountdownMs: state.reloadCountdownMs,
      reloadCountdownCancelled: state.reloadCountdownCancelled,
      reloadCountdownPausedByGuard: state.reloadCountdownPausedByGuard,
      communityAuth: readCommunityAuthState()
    };
  }

  const uiHandle = {
    __njOtaUiManaged: true,
    version: UI_VERSION,
    openUpdateModal,
    open: opts => openPanel(opts || { userInitiated: true }),
    close: closePanel,
    toggle: togglePanel,
    getMode: () => state.mode,
    setMode,
    refresh: () => {
      probeAdapterCapabilities();
      bindCommunityAuth();
      syncCommunityAuthState();
      refreshAllViews();
    },
    getState,
    isFullscreenImmersive: isFullscreenImmersiveActive,
    isAiGenerating: isAiGeneratingNow,
    cancelReloadCountdown,
    startReloadCountdown,
    getLocalImportState
  };

  function cleanup() {
    if (state.cleaned) return;
    state.cleaned = true;

    cancelReloadCountdown('cleanup');
    stopAuthClipboardWatch();
    authSubmitInFlight = false;
    authClipboardLastSeen = '';
    localImportFileBytes = null;
    state.localImportOpen = false;
    state.localImportText = '';
    state.localImportFileName = '';
    state.localImportFileSize = 0;
    state.localImportPreview = null;
    state.localImportBusy = false;
    state.localImportFeedback = null;
    state.authTokenOpen = false;
    state.authTokenInput = '';
    state.authFeedback = null;
    state.authGuidanceVisible = false;

    timers.forEach(id => { try { P.clearTimeout(id); } catch (_) {} });
    timers.clear();
    intervals.forEach(id => { try { P.clearInterval(id); } catch (_) {} });
    intervals.clear();
    observers.forEach(mo => { try { mo.disconnect(); } catch (_) {} });
    observers.length = 0;

    coreUnsubs.forEach(fn => { try { if (typeof fn === 'function') fn(); } catch (_) {} });
    coreUnsubs.length = 0;

    authUnsubs.forEach(fn => { try { if (typeof fn === 'function') fn(); } catch (_) {} });
    authUnsubs.length = 0;
    try {
      if (authPopupWindow && !authPopupWindow.closed) authPopupWindow.close();
    } catch (_) {}
    authPopupWindow = null;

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

    try {
      if (P.NoahOTAUI === uiHandle) delete P.NoahOTAUI;
    } catch (_) {
      try { if (P.NoahOTAUI === uiHandle) P.NoahOTAUI = null; } catch (__) {}
    }

    try {
      if (window.top && window.top !== P && window.top.NoahOTAUI === uiHandle) {
        delete window.top.NoahOTAUI;
      }
    } catch (_) {
      try { if (window.top && window.top !== P && window.top.NoahOTAUI === uiHandle) window.top.NoahOTAUI = null; } catch (__) {}
    }

    if (P.__njOtaUiCleanup === cleanup) {
      try { P.__njOtaUiCleanup = null; } catch (_) {}
    }
  }

  // =========================================================================
  // 12. 启动初始化
  // =========================================================================
  P.__njOtaUiCleanup = cleanup;
  try { P.NoahOTAUI = uiHandle; } catch (_) {}
  try { if (window.top && window.top !== P) window.top.NoahOTAUI = uiHandle; } catch (_) {}
  probeAdapterCapabilities();
  injectStyles();
  bindWindowCustomEvents();
  bindTavernGenerationEvents();
  bindCoreBus();
  bindCommunityAuth();

  // 若底座或社区验证延迟注入，有限次轮询绑定 P.NoahOTA / P.NoahCommunityAuth（最多 15 秒后自动停止）
  if (!state.coreBound || !state.authBound) {
    let retries = 0;
    const pollId = addManagedInterval(() => {
      retries += 1;
      const coreOk = state.coreBound || bindCoreBus();
      const authOk = state.authBound || bindCommunityAuth();
      if ((coreOk && authOk) || retries >= 30) {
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
  bindEvent(P, 'message', handleAuthPopupMessage);
  if (typeof window !== 'undefined' && window && window !== P) {
    bindEvent(window, 'message', handleAuthPopupMessage);
  }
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
