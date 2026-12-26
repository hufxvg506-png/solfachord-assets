// 渲染瘦身守护（防卡顿）：只保留最近两层的状态栏 iframe（同时兼容旧版 tcShell 与新版 data-nj-statusbar），
// 更早楼层的状态栏收起为一行归档提示条，避免长聊天里几十个 iframe 堆积导致渲染卡死。
(() => {
  const P = (() => {
    try { if (window.top && window.top.document && window.top.document.body) return window.top; } catch (e) {}
    try { if (window.parent && window.parent.document && window.parent.document.body) return window.parent; } catch (e) {}
    return window;
  })();
  try { if (typeof P.__njSlimCleanup === 'function') P.__njSlimCleanup(); } catch (e) {}
  const doc = P.document;
  function isOwnCard() {
    try {
      if (P && P.ChordHost && P.ChordHost.cardGuard && typeof P.ChordHost.cardGuard.isCurrentCardOwned === 'function') {
        return Boolean(P.ChordHost.cardGuard.isCurrentCardOwned());
      }
      if (P && typeof P.__njIsCurrentCardOwned === 'function') return Boolean(P.__njIsCurrentCardOwned());
      const cfg = P && P.__njCardOwnerConfig;
      const names = (cfg && Array.isArray(cfg.cardNames) && cfg.cardNames.length) ? cfg.cardNames.filter(Boolean) : [];
      if (!names.length) return false;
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
  if (!isOwnCard()) return;
  if (P.__njSlimBooted) return;
  P.__njSlimBooted = true;
  function ensureChordHost(root) {
    if (!root) return null;
    const h = (root.ChordHost && typeof root.ChordHost === 'object') ? root.ChordHost : (root.ChordHost = { __v: 1, _q: [], ready: false, use(fn) { if (typeof fn === 'function') this.ready ? fn(this) : this._q.push(fn); } });
    if (!Array.isArray(h._folds)) h._folds = [];
    return h;
  }
  const HOST = ensureChordHost(P);
  const KEEP = 2;
  let t = null;
  let rafId = 0;
  let _slimCleaned = false;
  let _battleIsolated = false;
  let _savedChatScrollTop = 0;
  let _dirtySlimDuringBattle = false;

  function isAiStreaming() {
    try {
      const ctx = P && P.SillyTavern && typeof P.SillyTavern.getContext === 'function'
        ? P.SillyTavern.getContext() : null;
      const sp = ctx && ctx.streamingProcessor;
      if (sp && !sp.isFinished && !sp.isStopped) return true;
    } catch (e) {}
    try {
      const stopBtn = doc && doc.getElementById ? doc.getElementById('mes_stop') : null;
      if (stopBtn && stopBtn.style && stopBtn.style.display === 'none') return false;
      if (stopBtn && !stopBtn.classList.contains('displayNone')) {
        const st = P && typeof P.getComputedStyle === 'function' ? P.getComputedStyle(stopBtn) : stopBtn.style;
        if (st && st.display && st.display !== 'none' && st.visibility !== 'hidden') return true;
      }
    } catch (e) {}
    return false;
  }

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
  const ARCH_CSS_ID = 'chord-archive-slim-css';
  removeAllById(ARCH_CSS_ID);
  const archStyle = doc.createElement('style');
  archStyle.id = ARCH_CSS_ID;
  doc.head.appendChild(archStyle);
  archStyle.textContent =
    '#chat.nj-battle-isolated{content-visibility:hidden !important;visibility:hidden !important;pointer-events:none !important;}' +
    '#chat .mes.nj-old-mes{content-visibility:auto;contain-intrinsic-size:auto 120px;contain:layout style;}' +
    '.chord-arch-bar{display:none;align-items:center;justify-content:space-between;gap:8px;padding:5px 10px;font-size:11.5px;color:var(--cz-dim,#6b7280);background:var(--cz-bg2,rgba(20,35,60,.05));border:1px dashed var(--cz-line,rgba(20,35,60,.28));border-radius:2px;cursor:pointer;user-select:none;}' +
    '[data-chord-archive="1"].is-archived>.chord-arch-bar,[data-chord-archive="1"].is-archived-open>.chord-arch-bar{display:flex;}' +
    '[data-chord-archive="1"].is-archived>:not(.chord-arch-bar){display:none !important;}' +
    '[data-chord-archive="1"].is-archived-open [data-chord-hide-when-archived],[data-chord-archive="1"].is-archived-open .chord-live-actions{display:none !important;}';

  const onArchClick = e => {
    const bar = e.target && e.target.closest ? e.target.closest('[data-chord-arch-toggle="1"]') : null;
    if (!bar) return;
    const card = bar.closest('[data-chord-archive="1"]');
    if (!card) return;
    const mesEl = card.closest('.mes[mesid]');
    if (card.classList.contains('is-archived')) {
      card.classList.remove('is-archived');
      card.classList.add('is-archived-open');
      card.dataset.chordArchUserOpen = '1';
      if (mesEl) mesEl.classList.remove('nj-old-mes');
    } else {
      card.classList.remove('is-archived-open');
      card.classList.add('is-archived');
      delete card.dataset.chordArchUserOpen;
      if (mesEl && mesEl.dataset.njSlimState === 'archived' && !mesEl.querySelector('[data-chord-archive="1"].is-archived-open')) {
        mesEl.classList.add('nj-old-mes');
      }
    }
  };
  if (!doc._chordArchClickBound) {
    doc._chordArchClickBound = true;
    doc.addEventListener('click', onArchClick);
  }

  const _detachedNodes = new WeakMap();
  const STUB_STYLE = 'opacity:.62;font-size:11.5px;padding:4px 9px;border:1px dashed rgba(20,35,60,.28);border-radius:2px;margin:4px 0;';

  function getStatusStubText() {
    try {
      const prof = P && P.ChordProfile;
      const cfg = P && P.__njCardOwnerConfig;
      const custom = (prof && prof.statusStubText) || (cfg && cfg.statusStubText);
      if (custom) return String(custom);
      const hub = (prof && (prof.campTitle || prof.campName || prof.hubName))
        || (cfg && (cfg.campTitle || cfg.campName || cfg.hubName))
        || '存档操作台';
      return '[状态栏 · 旧楼层已收起，点上方「' + hub + '」查看最新存档]';
    } catch (e) {
      return '[状态栏 · 旧楼层已收起，点上方操作台查看最新存档]';
    }
  }

  function detachToStub(el, stubText, foldId) {
    if (!el || !el.parentNode) return;
    const stub = doc.createElement('div');
    stub.className = 'chord-status-stub';
    stub.dataset.njSlimStub = '1';
    if (foldId) stub.dataset.foldId = String(foldId);
    stub.textContent = stubText;
    stub.style.cssText = STUB_STYLE;
    _detachedNodes.set(stub, el);
    el.replaceWith(stub);
  }

  function restoreDetachedInMes(m) {
    if (!m || typeof m.querySelectorAll !== 'function') return;
    const stubs = m.querySelectorAll('.chord-status-stub[data-nj-slim-stub="1"]');
    for (let i = 0; i < stubs.length; i++) {
      const stub = stubs[i];
      const orig = _detachedNodes.get(stub);
      if (orig && stub.parentNode) {
        try {
          stub.replaceWith(orig);
          _detachedNodes.delete(stub);
        } catch (e) {}
      }
    }
  }

  function computeFoldSig(list) {
    if (!Array.isArray(list) || !list.length) return '0:0';
    let h = 2166136261 >>> 0;
    const mix = str => {
      const s = String(str || '');
      for (let i = 0; i < s.length; i++) {
        h ^= s.charCodeAt(i);
        h = Math.imul(h, 16777619) >>> 0;
      }
    };
    for (let i = 0; i < list.length; i++) {
      const ft = list[i];
      if (!ft) { mix('#null;'); continue; }
      mix(ft.id || '');
      mix('|');
      mix(typeof ft.matcher === 'function' ? Function.prototype.toString.call(ft.matcher) : (ft.matcher || ''));
      mix('|');
      mix(ft.stubText || '');
      mix(';');
    }
    return list.length + ':' + h.toString(36);
  }

  function isStatusFrame(f) {
    try {
      if (f.srcdoc && (f.srcdoc.indexOf('data-nj-statusbar') >= 0 || f.srcdoc.indexOf('tcShell') >= 0)) return true;
    } catch (e) {}
    try {
      const d = f.contentDocument;
      if (d && (d.querySelector('[data-nj-statusbar]') || d.getElementById('tcShell'))) return true;
    } catch (e) {}
    return false;
  }

  function sweepNativeArchive(m, id, lastId) {
    m.querySelectorAll('[data-chord-archive="1"]').forEach(card => {
      const keepRaw = Number(card.getAttribute('data-chord-keep'));
      const keepN = (Number.isFinite(keepRaw) && keepRaw >= 0) ? keepRaw : KEEP;
      if (id <= lastId - keepN) {
        let bar = card.querySelector(':scope > .chord-arch-bar');
        if (!bar) {
          bar = doc.createElement('div');
          bar.className = 'chord-arch-bar';
          bar.setAttribute('data-chord-arch-toggle', '1');
          bar.textContent = card.getAttribute('data-chord-arch-label') || '[演出记录 · 旧楼层已收起，点击展开回看]';
          card.insertBefore(bar, card.firstChild);
        }
        if (card.dataset.chordArchUserOpen === '1') {
          card.classList.remove('is-archived');
          card.classList.add('is-archived-open');
        } else {
          card.classList.remove('is-archived-open');
          card.classList.add('is-archived');
        }
      } else {
        card.classList.remove('is-archived', 'is-archived-open');
        delete card.dataset.chordArchUserOpen;
      }
    });
  }

  function setBattleChatIsolation(open) {
    const chat = doc && doc.getElementById ? doc.getElementById('chat') : null;
    if (open) {
      if (_battleIsolated) return;
      _battleIsolated = true;
      if (chat) {
        try { _savedChatScrollTop = Number(chat.scrollTop) || 0; } catch (e) { _savedChatScrollTop = 0; }
        try { chat.classList.add('nj-battle-isolated'); } catch (e) {}
      }
      return;
    }
    if (!_battleIsolated) {
      if (chat && chat.classList && chat.classList.contains('nj-battle-isolated')) {
        try { chat.classList.remove('nj-battle-isolated'); } catch (e) {}
      }
      return;
    }
    _battleIsolated = false;
    if (chat) {
      try { chat.classList.remove('nj-battle-isolated'); } catch (e) {}
      try {
        const restoreScroll = () => {
          try { if (chat.isConnected && !_battleIsolated) chat.scrollTop = _savedChatScrollTop; } catch (e) {}
        };
        restoreScroll();
        if (typeof P.requestAnimationFrame === 'function') P.requestAnimationFrame(restoreScroll);
      } catch (e) {}
    }
    if (_dirtySlimDuringBattle) {
      _dirtySlimDuringBattle = false;
      schedule();
    }
  }
  function onBattleOverlayChanged(ev) {
    if (_slimCleaned) return;
    const open = Boolean((ev && ev.detail && ev.detail.open) || (P && P.__njBattleOpen));
    setBattleChatIsolation(open);
  }

  function sweep() {
    t = null;
    rafId = 0;
    if (_slimCleaned) return;
    if (P && P.__njBattleOpen) {
      _dirtySlimDuringBattle = true;
      setBattleChatIsolation(true);
      return;
    }
    if (isAiStreaming()) {
      t = setTimeout(() => {
        t = null;
        if (_slimCleaned) return;
        if (!doc.hidden && typeof P.requestAnimationFrame === 'function') rafId = P.requestAnimationFrame(sweep);
        else sweep();
      }, 350);
      return;
    }
    const chat = doc.getElementById('chat');
    if (!chat) return;
    const mes = chat.querySelectorAll('.mes[mesid]');
    if (!mes.length) return;
    let lastId = -1;
    for (let i = 0; i < mes.length; i++) {
      const id = Number(mes[i].getAttribute('mesid'));
      if (Number.isFinite(id) && id > lastId) lastId = id;
    }
    if (lastId < 0) return;
    const foldList = (HOST && Array.isArray(HOST._folds)) ? HOST._folds : [];
    const foldSig = computeFoldSig(foldList);
    for (let i = 0; i < mes.length; i++) {
      const m = mes[i];
      const id = Number(m.getAttribute('mesid'));
      if (!Number.isFinite(id)) continue;
      const isOld = mes.length > KEEP && id <= lastId - KEEP;
      if (!isOld) {
        m.classList.remove('nj-old-mes');
        restoreDetachedInMes(m);
        if (m.dataset.njSlimState === 'archived' || m.querySelector('[data-chord-archive="1"].is-archived, [data-chord-archive="1"].is-archived-open')) {
          sweepNativeArchive(m, id, lastId);
        }
        if (m.dataset.njSlimState === 'archived') {
          m.dataset.njSlimState = 'keep';
          delete m.dataset.njSlimFoldSig;
        }
        continue;
      }
      const hasUserOpen = !!m.querySelector('[data-chord-archive="1"][data-chord-arch-user-open="1"]');
      if (m.dataset.njSlimState === 'archived' && m.dataset.njSlimFoldSig === foldSig) {
        if (!hasUserOpen && !m.classList.contains('nj-old-mes')) m.classList.add('nj-old-mes');
        continue;
      }
      if (hasUserOpen) m.classList.remove('nj-old-mes');
      else m.classList.add('nj-old-mes');
      sweepNativeArchive(m, id, lastId);
      const frames = m.querySelectorAll('iframe');
      for (let fi = 0; fi < frames.length; fi++) {
        const f = frames[fi];
        if (!isStatusFrame(f)) continue;
        detachToStub(f, getStatusStubText(), '');
      }
      if (foldList.length) {
        for (let fj = 0; fj < foldList.length; fj++) {
          const ft = foldList[fj];
          try {
            if (!ft || !ft.matcher) continue;
            const targets = typeof ft.matcher === 'function'
              ? (ft.matcher(m, id, lastId) || [])
              : (typeof ft.matcher === 'string' ? m.querySelectorAll(ft.matcher) : []);
            const arr = Array.from(targets);
            for (let tk = 0; tk < arr.length; tk++) {
              const el = arr[tk];
              if (!el || !el.parentNode || (el.classList && el.classList.contains('chord-status-stub'))) continue;
              if (el.closest && el.closest('[data-nj-cinema-stage="1"]')) continue;
              detachToStub(el, ft.stubText || '[旧楼层组件已收起]', ft.id || '');
            }
          } catch (e) {}
        }
      }
      m.dataset.njSlimState = 'archived';
      m.dataset.njSlimFoldSig = foldSig;
    }
  }
  function schedule() {
    if (_slimCleaned) return;
    if (t) clearTimeout(t);
    if (rafId && typeof P.cancelAnimationFrame === 'function') {
      try { P.cancelAnimationFrame(rafId); } catch (e) {}
      rafId = 0;
    }
    t = setTimeout(() => {
      t = null;
      if (_slimCleaned) return;
      if (!doc.hidden && typeof P.requestAnimationFrame === 'function') {
        rafId = P.requestAnimationFrame(sweep);
      } else {
        sweep();
      }
    }, 100);
  }
  try { P.__njRenderSlimSweep = schedule; } catch (e) {}
  const _boundSlimEvents = [];
  function onSlimChatChanged() {
    if (_slimCleaned) return;
    if (!isOwnCard()) { cleanupSlim(); return; }
    if (!(P && P.__njBattleOpen)) setBattleChatIsolation(false);
    schedule();
  }
  try { P.addEventListener('nj:battle-overlay-changed', onBattleOverlayChanged); } catch (e) {}
  if (P && P.__njBattleOpen) setBattleChatIsolation(true);
  ['GENERATION_ENDED', 'GENERATION_STOPPED', 'CHARACTER_MESSAGE_RENDERED', 'USER_MESSAGE_RENDERED', 'CHAT_CHANGED', 'MORE_MESSAGES_LOADED', 'MESSAGE_DELETED', 'MESSAGE_SWIPED']
    .forEach(k => {
      try {
        if (typeof tavern_events !== 'undefined' && tavern_events && tavern_events[k] && typeof eventOn === 'function') {
          const fn = (k === 'CHAT_CHANGED') ? onSlimChatChanged : schedule;
          const handle = eventOn(tavern_events[k], fn);
          _boundSlimEvents.push({ ev: tavern_events[k], fn, handle });
        }
      } catch (e) {}
    });

  function cleanupSlim() {
    if (_slimCleaned) return;
    _slimCleaned = true;
    setBattleChatIsolation(false);
    try { P.removeEventListener('nj:battle-overlay-changed', onBattleOverlayChanged); } catch (e) {}
    if (t) { clearTimeout(t); t = null; }
    if (rafId && typeof P.cancelAnimationFrame === 'function') {
      try { P.cancelAnimationFrame(rafId); } catch (e) {}
      rafId = 0;
    }
    try { doc.removeEventListener('click', onArchClick); } catch (e) {}
    doc._chordArchClickBound = false;
    try {
      const offFn = (typeof eventRemoveListener === 'function') ? eventRemoveListener
        : (P.eventRemoveListener || (P.TavernHelper && P.TavernHelper.eventRemoveListener)
          || (typeof eventOff === 'function' ? eventOff : (P.eventOff || (P.TavernHelper && P.TavernHelper.eventOff))));
      while (_boundSlimEvents.length) {
        const item = _boundSlimEvents.pop();
        try {
          if (item.handle && typeof item.handle.stop === 'function') item.handle.stop();
          else if (typeof offFn === 'function') offFn(item.ev, item.fn);
        } catch (e) {}
      }
    } catch (e) {}
    try {
      const chat = doc && doc.getElementById ? doc.getElementById('chat') : null;
      const scope = chat || doc;
      if (scope && typeof scope.querySelectorAll === 'function') {
        scope.querySelectorAll('.mes.nj-old-mes, .mes[data-nj-slim-state], .mes[data-nj-slim-fold-sig], .mes[mesid]').forEach(m => {
          try { m.classList.remove('nj-old-mes'); } catch (e) {}
          try { delete m.dataset.njSlimState; } catch (e) {}
          try { delete m.dataset.njSlimFoldSig; } catch (e) {}
          try { restoreDetachedInMes(m); } catch (e) {}
        });
        scope.querySelectorAll('[data-chord-archive="1"]').forEach(card => {
          try { card.classList.remove('is-archived', 'is-archived-open'); } catch (e) {}
          try { delete card.dataset.chordArchUserOpen; } catch (e) {}
        });
        scope.querySelectorAll('.chord-arch-bar').forEach(bar => {
          try { bar.remove(); } catch (e) {}
        });
      }
    } catch (e) {}
    removeAllById(ARCH_CSS_ID);
    try { window.removeEventListener('pagehide', cleanupSlim); } catch (e) {}
    try { window.removeEventListener('beforeunload', cleanupSlim); } catch (e) {}
    P.__njSlimBooted = false;
    if (P.__njRenderSlimSweep === schedule) P.__njRenderSlimSweep = null;
    if (P.__njSlimCleanup === cleanupSlim) P.__njSlimCleanup = null;
  }
  P.__njSlimCleanup = cleanupSlim;
  try { window.addEventListener('pagehide', cleanupSlim); } catch (e) {}
  try { window.addEventListener('beforeunload', cleanupSlim); } catch (e) {}
  try { sweep(); } catch (e) {}
  schedule();
})();
