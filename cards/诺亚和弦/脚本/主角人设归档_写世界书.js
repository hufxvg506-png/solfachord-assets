// 主角人设归档 · 写世界书（同步 <chord_hero> 蓝灯档案、<chord_cast> 绿灯原创角色档案、stat_data.任务 委托条目至当前存档聊天世界书）
// 依赖 JS-Slash-Runner 世界书接口：getOrCreateChatWorldbook / getWorldbook / updateWorldbookWith / createWorldbookEntries
(() => {
  'use strict';
  const P = (() => {
    try { if (window.top && window.top.document && window.top.document.body) return window.top; } catch (e) {}
    try { if (window.parent && window.parent.document && window.parent.document.body) return window.parent; } catch (e) {}
    return window;
  })();
  const doc = P.document;
  try { if (typeof P.__njDossierArchiverCleanup === 'function') P.__njDossierArchiverCleanup(); } catch (e) {}
  function isOwnCard() {
    try {
      if (P && P.ChordHost && P.ChordHost.cardGuard && typeof P.ChordHost.cardGuard.isCurrentCardOwned === 'function') {
        return P.ChordHost.cardGuard.isCurrentCardOwned();
      }
      if (P && typeof P.__njIsCurrentCardOwned === 'function') return P.__njIsCurrentCardOwned();
      const cfg = P && P.__njCardOwnerConfig;
      const names = (cfg && Array.isArray(cfg.cardNames) && cfg.cardNames.length) ? cfg.cardNames : [];
      if (!names.length) return true;
      const st = P && P.SillyTavern;
      if (!st) return true;
      if (typeof st.getContext !== 'function') return false;
      const ctx = st.getContext();
      if (!ctx || typeof ctx !== 'object') return false;
      const ch = (Array.isArray(ctx.characters) && ctx.characterId != null) ? ctx.characters[ctx.characterId] : null;
      const cands = [ch && ch.name, ch && ch.avatar && String(ch.avatar).replace(/\.[^.]+$/, ''), ctx.name2].filter(Boolean);
      if (!cands.length) return false;
      return cands.some(c => names.some(k => String(c).indexOf(k) >= 0));
    } catch (e) { return !(P && P.SillyTavern); }
  }
  if (!isOwnCard()) return;
  const DEFAULT_ENTRY = '[档案] <user>主角人设';
  const NPC_PREFIX = '[人物档案] ';
  const WORLD_PREFIX = '[世界档案] ';
  const QUEST_PREFIX = '[委托] ';
  const RE_DOSSIER = /<chord_hero\b([^>]*)>([\s\S]*?)<\/chord_hero>/i;
  const RE_NPC_DOSSIER = /<chord_cast\b([^>]*)>([\s\S]*?)<\/chord_cast>/gi;
  const RE_WORLD_DOSSIER = /<chord_world\b([^>]*)>([\s\S]*?)<\/chord_world>/gi;
  const QUEST_DONE_RE = /完成|失败|已结算|结束|放弃|取消/;

  let timer = null;
  let busy = false;
  let resyncQueued = false;
  let lastSigByWb = {};
  let chatEpoch = 0;
  const _customExtractors = new Map();

  function getCurrentChatId() {
    try {
      const ctx = P && P.SillyTavern && typeof P.SillyTavern.getContext === 'function' ? P.SillyTavern.getContext() : null;
      return ctx && ctx.chatId != null ? String(ctx.chatId) : '';
    } catch (e) { return ''; }
  }
  function isChatStale(startChatId, startEpoch) {
    if (disposed || chatEpoch !== startEpoch) return true;
    const curId = getCurrentChatId();
    if (startChatId && curId && curId !== startChatId) return true;
    return false;
  }

  function expandNpcKeys(name, rawKeys) {
    const keys = [];
    const add = k => {
      const t = String(k || '').trim();
      if (t && keys.indexOf(t) < 0) keys.push(t);
    };
    const cn = String(name || '').trim();
    add(cn);
    if (cn.indexOf('·') >= 0 || cn.indexOf('・') >= 0) {
      cn.split(/[·・]/).forEach(seg => {
        const s = seg.trim();
        if (s.length >= 2) add(s);
      });
    }
    if (rawKeys) {
      String(rawKeys).split(/[,，、|｜]/).forEach(add);
    }
    return keys;
  }

  function inferNpcNameFromBody(body) {
    const txt = String(body || '').trim();
    if (!txt) return '';
    const clean = s => String(s || '').replace(/^[\s*\-_•·【】「」『』\[\]]+|[\s*\-_•·【】「」『』\[\]]+$/g, '').trim();
    let m = txt.match(/^(?:#+\s*)?(?:\[[^\]]+\]\s*)?([^\n（(｜|：:]{1,24})/m);
    if (m) {
      const line = clean(m[1]);
      if (line && !/^(姓名|角色名|名称|阶位|相位|外貌|性格|特质|招式|谱系|阵营|种族|出身|身份|称号)$/.test(line)) return line;
    }
    m = txt.match(/(?:姓名|角色名|名称)\s*[:：]\s*([^\n（(｜|，,]{1,24})/);
    return m ? clean(m[1]) : '';
  }

  function formatKeysPreview(keys, limit) {
    const arr = Array.isArray(keys) ? keys.map(k => String(k || '').trim()).filter(Boolean) : [];
    const maxN = typeof limit === 'number' && limit > 0 ? limit : 5;
    if (!arr.length) return '';
    return arr.length > maxN ? (arr.slice(0, maxN).join('、') + ' 等' + arr.length + '词') : arr.join('、');
  }

  function buildTagExtractorFn(spec) {
    const tag = String(spec.tag || '').trim().toLowerCase();
    const prefix = String(spec.prefix || ('[' + tag + '] '));
    const re = new RegExp('<' + tag + '\\b([^>]*)>([\\s\\S]*?)<\\/' + tag + '>', 'gi');
    return function (ctx) {
      const map = {};
      function mergeItem(name, rawKeys, body, mode) {
        const cleanName = String(name || '').trim();
        const cleanBody = String(body || '').replace(/\r\n/g, '\n').trim();
        if (!cleanName || !cleanBody) return;
        const keys = [cleanName];
        if (rawKeys) {
          String(rawKeys).split(/[,，、|｜]/).forEach(k => {
            const t = k.trim();
            if (t && keys.indexOf(t) < 0) keys.push(t);
          });
        }
        const entryName = prefix + cleanName;
        const prev = map[entryName];
        if (mode === 'append' && prev) {
          keys.forEach(k => { if (prev.keys.indexOf(k) < 0) prev.keys.push(k); });
          if (prev.content.indexOf(cleanBody) < 0) prev.content = prev.content + '\n\n' + cleanBody;
        } else {
          const mergedKeys = prev ? prev.keys.slice() : [];
          keys.forEach(k => { if (mergedKeys.indexOf(k) < 0) mergedKeys.push(k); });
          map[entryName] = { name: cleanName, entryName, keys: mergedKeys, content: cleanBody, appendOnly: mode === 'append' };
        }
      }
      if (ctx.getChatMessages) {
        try {
          const msgs = ctx.getChatMessages('0-{{lastMessageId}}', { role: 'assistant', hide_state: 'all' });
          if (Array.isArray(msgs)) {
            for (let i = 0; i < msgs.length; i++) {
              const raw = String((msgs[i] && msgs[i].message) || '');
              re.lastIndex = 0;
              let m;
              while ((m = re.exec(raw))) {
                const attrs = m[1] || '';
                mergeItem(ctx.parseAttr(attrs, 'name') || ctx.parseAttr(attrs, 'title'), ctx.parseAttr(attrs, 'keys'), m[2], ctx.parseAttr(attrs, 'mode').toLowerCase());
              }
            }
            return Object.values(map);
          }
        } catch (e) {}
      }
      try {
        const mesList = Array.from(ctx.doc.querySelectorAll('#chat > .mes[is_user="false"], #chat > .mes'));
        for (let i = 0; i < mesList.length; i++) {
          mesList[i].querySelectorAll(tag).forEach(el => {
            mergeItem(el.getAttribute('name') || el.getAttribute('title'), el.getAttribute('keys'), el.textContent, String(el.getAttribute('mode') || '').toLowerCase());
          });
        }
        return Object.values(map);
      } catch (e2) {}
      return null;
    };
  }

  function registerExtractor(id, spec) {
    const eid = String(id || '').trim();
    if (!eid || !spec || typeof spec !== 'object') return false;
    const fn = (typeof spec.extract === 'function')
      ? spec.extract
      : (spec.tag ? buildTagExtractorFn(spec) : null);
    if (!fn) return false;
    _customExtractors.set(eid, {
      id: eid,
      prefix: String(spec.prefix || ('[' + eid + '] ')),
      strategy: spec.strategy === 'constant' ? 'constant' : 'selective',
      position: Object.assign({ type: 'at_depth', role: 'system', depth: 4, order: 420 }, spec.position || {}),
      pruneMissing: !!spec.pruneMissing,
      toastTitle: spec.toastTitle ? String(spec.toastTitle) : '',
      extract: fn
    });
    lastSigByWb = {};
    scheduleSync(200);
    return true;
  }

  function unregisterExtractor(id) {
    const eid = String(id || '').trim();
    const ok = _customExtractors.delete(eid);
    if (ok) { lastSigByWb = {}; }
    return ok;
  }

  function listExtractors() {
    return ['hero', 'npc', 'world', 'quest'].concat(Array.from(_customExtractors.keys()));
  }

  function resolveFn(name) {
    try {
      if (typeof globalThis !== 'undefined' && typeof globalThis[name] === 'function') return globalThis[name];
      if (typeof window[name] === 'function') return window[name];
      if (P && typeof P[name] === 'function') return P[name];
    } catch (e) {}
    return null;
  }

  function hashText(s) {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return String(h >>> 0) + '_' + s.length;
  }

  function parseAttr(attrText, key) {
    const s = String(attrText || '');
    let m = s.match(new RegExp(key + '\\s*=\\s*"([^"]*)"', 'i'));
    if (m) return m[1].trim();
    m = s.match(new RegExp(key + "\\s*=\\s*'([^']*)'", 'i'));
    if (m) return m[1].trim();
    m = s.match(new RegExp(key + '\\s*=\\s*([^\\s"\'<>`]+)', 'i'));
    return m ? m[1].trim() : '';
  }

  function extractFromLatestMessages() {
    const getMsgs = resolveFn('getChatMessages');
    if (getMsgs) {
      try {
        const msgs = getMsgs('0-{{lastMessageId}}', { role: 'assistant', hide_state: 'all' });
        if (Array.isArray(msgs) && msgs.length) {
          let merged = null;
          for (let i = 0; i < msgs.length; i++) {
            const raw = String((msgs[i] && msgs[i].message) || '');
            const re = new RegExp(RE_DOSSIER.source, 'gi');
            let m;
            while ((m = re.exec(raw))) {
              const attrs = m[1] || '';
              const body = String(m[2] || '').replace(/\r\n/g, '\n').trim();
              if (!body) continue;
              const mode = parseAttr(attrs, 'mode').toLowerCase();
              if (mode === 'append' && merged && merged.body) {
                if (merged.body.indexOf(body) < 0) {
                  merged.body = merged.body + '\n\n' + body;
                }
                merged.mesId = msgs[i].message_id;
              } else {
                merged = { mesId: msgs[i].message_id, attrs, body, appendOnly: mode === 'append' };
              }
            }
          }
          if (merged) return merged;
        }
      } catch (e) {}
      try {
        const lastList = getMsgs(-1, { role: 'all' });
        const last = Array.isArray(lastList) ? lastList[0] : null;
        if (last && last.role === 'assistant') {
          const raw = String(last.message || '');
          const re = new RegExp(RE_DOSSIER.source, 'gi');
          let merged = null;
          let m;
          while ((m = re.exec(raw))) {
            const attrs = m[1] || '';
            const body = String(m[2] || '').trim();
            if (!body) continue;
            const mode = parseAttr(attrs, 'mode').toLowerCase();
            if (mode === 'append' && merged && merged.body) {
              if (merged.body.indexOf(body) < 0) merged.body = merged.body + '\n\n' + body;
              merged.mesId = last.message_id;
            } else {
              merged = { mesId: last.message_id, attrs, body, appendOnly: mode === 'append' };
            }
          }
          if (merged) return merged;
        }
      } catch (e2) {}
    }

    // 兜底：从已渲染 DOM 正序读取原始 <chord_hero> 或已被正则折叠的 .custom-cz-dossier（支持 mode="append" 增量合并）
    try {
      const mesList = Array.from(doc.querySelectorAll('#chat > .mes[is_user="false"], #chat > .mes'));
      let merged = null;
      const mergeDomHero = (mesId, attrs, body, mode) => {
        const clean = String(body || '').replace(/\r\n/g, '\n').trim();
        if (!clean) return;
        if (mode === 'append' && merged && merged.body) {
          if (merged.body.indexOf(clean) < 0) merged.body = merged.body + '\n\n' + clean;
          merged.mesId = mesId;
        } else {
          merged = { mesId, attrs, body: clean, appendOnly: mode === 'append' };
        }
      };
      for (let i = 0; i < mesList.length; i++) {
        const mes = mesList[i];
        const mid = mes.getAttribute('mesid') || '?';
        mes.querySelectorAll('chord_hero').forEach(rawTag => {
          const attrs = 'entry="' + (rawTag.getAttribute('entry') || DEFAULT_ENTRY) + '" name="' + (rawTag.getAttribute('name') || '') + '" mode="' + (rawTag.getAttribute('mode') || '') + '"';
          mergeDomHero(mid, attrs, rawTag.textContent, String(rawTag.getAttribute('mode') || '').toLowerCase());
        });
        mes.querySelectorAll('.custom-cz-dossier, .cz-dossier').forEach(folded => {
          if (folded.classList.contains('cz-npc-dossier') || folded.classList.contains('custom-cz-npc-dossier') || folded.getAttribute('data-entry') === '[人物档案]'
            || folded.classList.contains('cz-world-dossier') || folded.classList.contains('custom-cz-world-dossier') || folded.getAttribute('data-entry') === '[世界档案]') return;
          const bd = folded.querySelector('.custom-cz-dossier-body, .cz-dossier-body');
          if (!bd) return;
          const attrs = 'entry="' + (folded.getAttribute('data-entry') || DEFAULT_ENTRY) + '" name="' + (folded.getAttribute('data-name') || '') + '" mode="' + (folded.getAttribute('data-mode') || '') + '"';
          mergeDomHero(mid, attrs, bd.textContent, String(folded.getAttribute('data-mode') || '').toLowerCase());
        });
      }
      if (merged) return merged;
    } catch (e3) {}
    return null;
  }

  function getMvu() {
    try { if (P && P.Mvu && typeof P.Mvu.getMvuData === 'function') return P.Mvu; } catch (e) {}
    try { if (typeof Mvu !== 'undefined' && Mvu && typeof Mvu.getMvuData === 'function') return Mvu; } catch (e) {}
    return null;
  }

  function extractNpcDossiers() {
    const map = {};
    function mergeNpc(name, rawKeys, body, mode) {
      const cleanBody = String(body || '').replace(/\r\n/g, '\n').trim();
      const cleanName = String(name || '').trim() || inferNpcNameFromBody(cleanBody);
      if (!cleanName || !cleanBody) return;
      const keys = expandNpcKeys(cleanName, rawKeys);
      const prev = map[cleanName];
      if (mode === 'append') {
        if (prev) {
          keys.forEach(k => { if (prev.keys.indexOf(k) < 0) prev.keys.push(k); });
          if (prev.body.indexOf(cleanBody) < 0) prev.body = prev.body + '\n\n' + cleanBody;
        } else {
          map[cleanName] = { name: cleanName, keys, body: cleanBody, appendOnly: true };
        }
      } else {
        const mergedKeys = prev ? prev.keys.slice() : [];
        keys.forEach(k => { if (mergedKeys.indexOf(k) < 0) mergedKeys.push(k); });
        map[cleanName] = { name: cleanName, keys: mergedKeys, body: cleanBody, appendOnly: false };
      }
    }

    const getMsgs = resolveFn('getChatMessages');
    if (getMsgs) {
      try {
        const msgs = getMsgs('0-{{lastMessageId}}', { role: 'assistant', hide_state: 'all' });
        if (Array.isArray(msgs)) {
          for (let i = 0; i < msgs.length; i++) {
            const raw = String((msgs[i] && msgs[i].message) || '');
            RE_NPC_DOSSIER.lastIndex = 0;
            let m;
            while ((m = RE_NPC_DOSSIER.exec(raw))) {
              const attrs = m[1] || '';
              mergeNpc(parseAttr(attrs, 'name') || parseAttr(attrs, 'title'), parseAttr(attrs, 'keys'), m[2], parseAttr(attrs, 'mode').toLowerCase());
            }
          }
          return Object.values(map);
        }
      } catch (e) {}
    }

    // 兜底：从已渲染 DOM 读取原始 <chord_cast> 或已被正则折叠的 .custom-cz-npc-dossier
    try {
      const mesList = Array.from(doc.querySelectorAll('#chat > .mes[is_user="false"], #chat > .mes'));
      let scannedDom = false;
      for (let i = 0; i < mesList.length; i++) {
        scannedDom = true;
        const mes = mesList[i];
        const rawTags = mes.querySelectorAll('chord_cast');
        rawTags.forEach(tag => {
          mergeNpc(tag.getAttribute('name'), tag.getAttribute('keys'), tag.textContent, String(tag.getAttribute('mode') || '').toLowerCase());
        });
        const foldedList = mes.querySelectorAll('.custom-cz-npc-dossier, .cz-npc-dossier, .cz-dossier[data-entry="[人物档案]"], .custom-cz-dossier[data-entry="[人物档案]"]');
        foldedList.forEach(el => {
          const bd = el.querySelector('.custom-cz-npc-dossier-body, .cz-npc-dossier-body, .custom-cz-dossier-body, .cz-dossier-body');
          mergeNpc(el.getAttribute('data-name'), el.getAttribute('data-keys'), bd ? bd.textContent : '', String(el.getAttribute('data-mode') || '').toLowerCase());
        });
      }
      if (scannedDom) return Object.values(map);
    } catch (e2) {}
    return null;
  }

  const RE_NPC_OOC_ANCHOR = /^【玩家纠偏锚点（最高优先级）】[^\n]*\n?/m;

  function parseNpcQuickFields(body) {
    const txt = String(body || '');
    const pick = (re) => {
      const m = txt.match(re);
      return m ? String(m[1] || '').replace(/[。；;]+$/, '').trim().slice(0, 60) : '';
    };
    return {
      identity: pick(/(?:身份|定位|职业|出身|阵营身份)\s*[:：]\s*([^\n｜|]+)/),
      personality: pick(/(?:性格关键词|性格|脾性|气场)\s*[:：]\s*([^\n｜|]+)/),
      stance: pick(/(?:初始立场|立场|对主角态度|态度|关系|阵营)\s*[:：]\s*([^\n｜|]+)/),
    };
  }

  function buildNpcOocAnchorLine(fields) {
    const parts = [];
    const id = String((fields && fields.identity) || '').trim();
    const pe = String((fields && fields.personality) || '').trim();
    const st = String((fields && fields.stance) || '').trim();
    if (id) parts.push('身份：' + id);
    if (pe) parts.push('性格关键词：' + pe);
    if (st) parts.push('初始立场：' + st);
    return parts.length ? ('【玩家纠偏锚点（最高优先级）】' + parts.join(' ｜ ')) : '';
  }

  function mergeNpcOocAnchor(nextBody, prevBody, explicitAnchorLine) {
    const cleanNext = String(nextBody || '').replace(/\r\n/g, '\n').replace(RE_NPC_OOC_ANCHOR, '').trim();
    let anchor = String(explicitAnchorLine || '').trim();
    if (!anchor && prevBody) {
      const m = String(prevBody || '').replace(/\r\n/g, '\n').match(RE_NPC_OOC_ANCHOR);
      if (m) anchor = String(m[0] || '').trim();
    }
    return anchor ? (anchor + '\n' + cleanNext) : cleanNext;
  }

  async function saveNpcOocToWorldbook(name, keys, fallbackBody, fields) {
    const cleanName = String(name || '').trim();
    if (!cleanName) return { ok: false, reason: '缺少角色名' };
    const anchorLine = buildNpcOocAnchorLine(fields);
    if (!anchorLine) return { ok: false, reason: '请至少填写一项纠偏内容' };
    const getOrCreate = resolveFn('getOrCreateChatWorldbook');
    const getWb = resolveFn('getWorldbook');
    const updWb = resolveFn('updateWorldbookWith');
    const addWb = resolveFn('createWorldbookEntries');
    if (!getOrCreate || !getWb || (!updWb && !addWb)) {
      return { ok: false, reason: '世界书写入接口暂不可用' };
    }
    const startChatId = getCurrentChatId();
    const startEpoch = chatEpoch;
    const waitDeadline = Date.now() + 2000;
    while (busy && Date.now() < waitDeadline) {
      await new Promise(r => setTimeout(r, 80));
      if (isChatStale(startChatId, startEpoch)) return { ok: false, reason: '聊天已切换，已取消写入' };
    }
    if (busy) return { ok: false, reason: '世界书正在同步，请稍后再试' };
    busy = true;
    try {
      const wbName = await getOrCreate('current');
      if (isChatStale(startChatId, startEpoch)) return { ok: false, reason: '聊天已切换，已取消写入' };
      if (!wbName) return { ok: false, reason: '未找到当前存档世界书' };
      const entries = await getWb(wbName);
      if (isChatStale(startChatId, startEpoch)) return { ok: false, reason: '聊天已切换，已取消写入' };
      const ename = NPC_PREFIX + cleanName;
      const legacyName = '[在册同伴] ' + cleanName;
      const exists = Array.isArray(entries) && entries.some(e => e && (e.name === ename || e.name === legacyName));
      const normKeys = expandNpcKeys(cleanName, Array.isArray(keys) ? keys.join(',') : String(keys || ''));
      if (exists && updWb) {
        await updWb(wbName, list => (Array.isArray(list) ? list : []).map(e => {
          if (!e || (e.name !== ename && e.name !== legacyName)) return e;
          const merged = mergeNpcOocAnchor(e.content || fallbackBody || '', e.content || '', anchorLine);
          const prevKeys = (e.strategy && Array.isArray(e.strategy.keys))
            ? e.strategy.keys.map(k => String(k || '').trim()).filter(Boolean)
            : [];
          const mergedKeys = normKeys.slice();
          prevKeys.forEach(t => { if (mergedKeys.indexOf(t) < 0) mergedKeys.push(t); });
          return {
            ...e,
            name: ename,
            enabled: true,
            content: merged,
            strategy: {
              ...(e.strategy || {}),
              type: 'selective',
              keys: mergedKeys,
              keys_secondary: (e.strategy && e.strategy.keys_secondary) || { logic: 'and_any', keys: [] },
              scan_depth: 4,
            },
          };
        }));
      } else if (addWb) {
        await addWb(wbName, [{
          name: ename,
          enabled: true,
          strategy: { type: 'selective', keys: normKeys, keys_secondary: { logic: 'and_any', keys: [] }, scan_depth: 4 },
          position: { type: 'at_depth', role: 'system', depth: 4, order: 250 },
          content: mergeNpcOocAnchor(fallbackBody || '', '', anchorLine),
          probability: 100,
          recursion: { prevent_incoming: true, prevent_outgoing: true, delay_until: null },
          effect: { sticky: null, cooldown: null, delay: null },
        }]);
      }
      if (!isChatStale(startChatId, startEpoch)) {
        lastSigByWb[wbName] = '';
      }
      try {
        if (P.toastr && typeof P.toastr.success === 'function') {
          P.toastr.success('已纠偏「' + cleanName + '」人设并实时回写当前存档世界书！', '1秒防OOC已生效');
        }
      } catch (e) {}
      return { ok: true, anchorLine };
    } finally {
      busy = false;
      if (resyncQueued && !disposed) {
        resyncQueued = false;
        scheduleSync(160);
      }
    }
  }

  function renderNpcOocEditor(el, name, keys, bodyText) {
    try {
      let box = el.querySelector('.cz-npc-ooc-box');
      if (!box) {
        box = doc.createElement('div');
        box.className = 'cz-npc-ooc-box';
        box.style.cssText = 'margin-top:8px;padding:8px 10px;border-top:1px dashed rgba(128,128,128,.35);box-sizing:border-box;';
        el.appendChild(box);
      }
      if (box.getAttribute('data-ooc-bound') === name) return;
      box.setAttribute('data-ooc-bound', name);
      box.setAttribute('data-npc-name', name);
      box.setAttribute('data-npc-keys', Array.isArray(keys) ? keys.join(',') : '');
      const parsed = parseNpcQuickFields(bodyText);
      const escAttr = s => String(s || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      box.style.display = 'block';
      box.innerHTML = ''
        + '<div style="display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;margin-bottom:6px;font-size:12px;font-weight:700;opacity:.92;">'
        + '<span>⚡ 1秒纠偏 OOC（修改后实时回写世界书）</span>'
        + '<span class="cz-ooc-status" style="font-size:11px;font-weight:500;opacity:.75;"></span>'
        + '</div>'
        + '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:6px;">'
        + '<input type="text" class="cz-ooc-id" value="' + escAttr(parsed.identity) + '" placeholder="身份（如：黑市情报贩）" style="width:100%;min-height:32px;padding:4px 8px;font-size:12px;border-radius:6px;border:1px solid rgba(128,128,128,.35);background:rgba(128,128,128,.08);color:inherit;box-sizing:border-box;">'
        + '<input type="text" class="cz-ooc-persona" value="' + escAttr(parsed.personality) + '" placeholder="性格关键词（如：毒舌护短、嗜甜）" style="width:100%;min-height:32px;padding:4px 8px;font-size:12px;border-radius:6px;border:1px solid rgba(128,128,128,.35);background:rgba(128,128,128,.08);color:inherit;box-sizing:border-box;">'
        + '<input type="text" class="cz-ooc-stance" value="' + escAttr(parsed.stance) + '" placeholder="初始立场（如：警惕中立→利益合作）" style="width:100%;min-height:32px;padding:4px 8px;font-size:12px;border-radius:6px;border:1px solid rgba(128,128,128,.35);background:rgba(128,128,128,.08);color:inherit;box-sizing:border-box;">'
        + '</div>'
        + '<div style="margin-top:6px;display:flex;justify-content:flex-end;">'
        + '<button type="button" class="cz-ooc-save-btn" style="min-height:30px;padding:4px 10px;font-size:12px;font-weight:700;border-radius:6px;border:1px solid rgba(198,162,102,.55);background:rgba(198,162,102,.18);color:inherit;cursor:pointer;">✓ 纠偏并回写世界书</button>'
        + '</div>';
    } catch (e) {}
  }

  function onNpcOocClick(ev) {
    try {
      const btn = ev && ev.target && typeof ev.target.closest === 'function' ? ev.target.closest('.cz-ooc-save-btn') : null;
      if (!btn) return;
      ev.preventDefault();
      ev.stopPropagation();
      const box = btn.closest('.cz-npc-ooc-box');
      if (!box) return;
      const card = box.closest('.cz-npc-dossier, .custom-cz-npc-dossier, .cz-dossier');
      const name = String(box.getAttribute('data-npc-name') || (card && card.getAttribute('data-name')) || '').trim();
      const keys = String(box.getAttribute('data-npc-keys') || (card && card.getAttribute('data-keys')) || '');
      const bd = card ? card.querySelector('.custom-cz-npc-dossier-body, .cz-npc-dossier-body, .custom-cz-dossier-body, .cz-dossier-body') : null;
      const bodyText = bd ? String(bd.textContent || '').trim() : '';
      const idEl = box.querySelector('.cz-ooc-id');
      const peEl = box.querySelector('.cz-ooc-persona');
      const stEl = box.querySelector('.cz-ooc-stance');
      const statusEl = box.querySelector('.cz-ooc-status');
      const fields = {
        identity: idEl ? idEl.value.trim() : '',
        personality: peEl ? peEl.value.trim() : '',
        stance: stEl ? stEl.value.trim() : '',
      };
      btn.disabled = true;
      if (statusEl) statusEl.textContent = '正在回写…';
      saveNpcOocToWorldbook(name, keys, bodyText, fields).then(res => {
        btn.disabled = false;
        if (statusEl) statusEl.textContent = (res && res.ok) ? '✓ 已实时回写世界书' : ((res && res.reason) || '回写失败');
      }).catch(() => {
        btn.disabled = false;
        if (statusEl) statusEl.textContent = '回写失败';
      });
    } catch (e) {}
  }

  function decorateNpcDossierCards() {
    try {
      const mesList = Array.from(doc.querySelectorAll('#chat > .mes'));
      if (!mesList.length) return;
      const rawByMesId = {};
      const getMsgs = resolveFn('getChatMessages');
      if (getMsgs) {
        try {
          const msgs = getMsgs('0-{{lastMessageId}}', { role: 'assistant', hide_state: 'all' });
          if (Array.isArray(msgs)) {
            for (let i = 0; i < msgs.length; i++) {
              const msg = msgs[i];
              if (!msg) continue;
              const mid = msg.message_id != null ? String(msg.message_id) : '';
              if (!mid) continue;
              const raw = String(msg.message || '');
              RE_NPC_DOSSIER.lastIndex = 0;
              let m;
              const items = [];
              while ((m = RE_NPC_DOSSIER.exec(raw))) {
                const attrs = m[1] || '';
                const body = String(m[2] || '').replace(/\r\n/g, '\n').trim();
                const name = String(parseAttr(attrs, 'name') || parseAttr(attrs, 'title') || '').trim() || inferNpcNameFromBody(body);
                const keys = expandNpcKeys(name, parseAttr(attrs, 'keys'));
                const mode = String(parseAttr(attrs, 'mode') || '').toLowerCase();
                items.push({ name, keys, mode });
              }
              if (items.length) rawByMesId[mid] = items;
            }
          }
        } catch (e) {}
      }

      for (let i = 0; i < mesList.length; i++) {
        const mes = mesList[i];
        const cards = mes.querySelectorAll('.custom-cz-npc-dossier, .cz-npc-dossier, .cz-dossier[data-entry="[人物档案]"], .custom-cz-dossier[data-entry="[人物档案]"]');
        if (!cards.length) continue;
        const mid = String(mes.getAttribute('mesid') || '');
        const rawItems = rawByMesId[mid] || [];
        cards.forEach((el, idx) => {
          const rawItem = rawItems[idx] || null;
          const bd = el.querySelector('.custom-cz-npc-dossier-body, .cz-npc-dossier-body, .custom-cz-dossier-body, .cz-dossier-body');
          const bodyText = bd ? String(bd.textContent || '').trim() : '';
          const name = (rawItem && rawItem.name) || String(el.getAttribute('data-name') || '').trim() || inferNpcNameFromBody(bodyText);
          if (!name) return;
          const keys = (rawItem && rawItem.keys && rawItem.keys.length)
            ? rawItem.keys
            : expandNpcKeys(name, el.getAttribute('data-keys') || '');
          const mode = (rawItem && rawItem.mode) || String(el.getAttribute('data-mode') || '').toLowerCase();
          const sig = name + '|' + mode + '|' + keys.join(',');
          if (el.getAttribute('data-cz-npc-sig') === sig) return;

          el.setAttribute('data-cz-npc-sig', sig);
          el.setAttribute('data-name', name);
          if (keys.length) el.setAttribute('data-keys', keys.join('、'));
          if (mode) el.setAttribute('data-mode', mode);

          const titleEl = el.querySelector('.cz-dossier-title, .custom-cz-dossier-title');
          if (titleEl) {
            titleEl.textContent = mode === 'append'
              ? ('已更新「' + name + '」档案 → 存档世界书（点开查阅）')
              : ('已自动记住「' + name + '」→ 存档世界书（点开查阅）');
          }
          const summaryEl = el.querySelector('summary');
          let keysEl = el.querySelector('.cz-dossier-keys, .custom-cz-dossier-keys');
          if (!keysEl && summaryEl) {
            keysEl = doc.createElement('span');
            keysEl.className = 'cz-dossier-keys';
            keysEl.style.cssText = 'font-size:12px;opacity:.82;overflow-wrap:anywhere;word-break:break-word;';
            summaryEl.appendChild(keysEl);
          }
          if (keysEl) {
            const preview = formatKeysPreview(keys, 5);
            if (preview) {
              keysEl.textContent = '触发词：' + preview;
              keysEl.style.display = 'inline-block';
            } else {
              keysEl.textContent = '';
              keysEl.style.display = 'none';
            }
          }
          renderNpcOocEditor(el, name, keys, bodyText);
        });
      }
    } catch (e3) {}
  }

  function normalizeWorldScope(rawScope) {
    const s = String(rawScope || '').trim().toLowerCase();
    return (s === 'selective' || s === '绿灯' || s === '触发') ? 'selective' : 'constant';
  }

  function makeWorldEntryName(name, scope) {
    const clean = String(name || '').trim() || '自定义世界';
    if (scope === 'selective') return WORLD_PREFIX + clean;
    return WORLD_PREFIX + (clean.endsWith('总纲') ? clean : (clean + '总纲'));
  }

  function extractWorldDossiers() {
    const map = {};
    let fallbackDist = '';
    try {
      const M = getMvu();
      if (M) {
        const d = M.getMvuData({ type: 'message', message_id: 'latest' });
        if (d && d.stat_data && d.stat_data.世界 && d.stat_data.世界.当前大区) {
          fallbackDist = String(d.stat_data.世界.当前大区 || '').trim();
        }
      }
    } catch (e) {}

    function mergeWorld(name, rawKeys, rawScope, body, mode) {
      const cleanBody = String(body || '').replace(/\r\n/g, '\n').trim();
      if (!cleanBody) return;
      const scope = normalizeWorldScope(rawScope);
      const cleanName = String(name || '').trim() || inferNpcNameFromBody(cleanBody) || fallbackDist || '自定义世界';
      const entryName = makeWorldEntryName(cleanName, scope);
      const keys = scope === 'selective' ? expandNpcKeys(cleanName, rawKeys) : [];
      const prev = map[entryName];
      if (mode === 'append') {
        if (prev) {
          keys.forEach(k => { if (prev.keys.indexOf(k) < 0) prev.keys.push(k); });
          if (prev.body.indexOf(cleanBody) < 0) prev.body = prev.body + '\n\n' + cleanBody;
        } else {
          map[entryName] = { name: cleanName, entryName, scope, keys, body: cleanBody, appendOnly: true };
        }
      } else {
        const mergedKeys = prev ? prev.keys.slice() : [];
        keys.forEach(k => { if (mergedKeys.indexOf(k) < 0) mergedKeys.push(k); });
        map[entryName] = { name: cleanName, entryName, scope, keys: mergedKeys, body: cleanBody, appendOnly: false };
      }
    }

    const getMsgs = resolveFn('getChatMessages');
    if (getMsgs) {
      try {
        const msgs = getMsgs('0-{{lastMessageId}}', { role: 'assistant', hide_state: 'all' });
        if (Array.isArray(msgs)) {
          for (let i = 0; i < msgs.length; i++) {
            const raw = String((msgs[i] && msgs[i].message) || '');
            RE_WORLD_DOSSIER.lastIndex = 0;
            let m;
            while ((m = RE_WORLD_DOSSIER.exec(raw))) {
              const attrs = m[1] || '';
              mergeWorld(
                parseAttr(attrs, 'name') || parseAttr(attrs, 'title'),
                parseAttr(attrs, 'keys'),
                parseAttr(attrs, 'scope'),
                m[2],
                parseAttr(attrs, 'mode').toLowerCase()
              );
            }
          }
          return Object.values(map);
        }
      } catch (e) {}
    }

    try {
      const mesList = Array.from(doc.querySelectorAll('#chat > .mes[is_user="false"], #chat > .mes'));
      let scannedDom = false;
      for (let i = 0; i < mesList.length; i++) {
        scannedDom = true;
        const mes = mesList[i];
        mes.querySelectorAll('chord_world').forEach(tag => {
          mergeWorld(
            tag.getAttribute('name') || tag.getAttribute('title'),
            tag.getAttribute('keys'),
            tag.getAttribute('scope'),
            tag.textContent,
            String(tag.getAttribute('mode') || '').toLowerCase()
          );
        });
        const foldedList = mes.querySelectorAll('.custom-cz-world-dossier, .cz-world-dossier, .cz-dossier[data-entry="[世界档案]"], .custom-cz-dossier[data-entry="[世界档案]"]');
        foldedList.forEach(el => {
          const bd = el.querySelector('.custom-cz-world-dossier-body, .cz-world-dossier-body, .custom-cz-dossier-body, .cz-dossier-body');
          mergeWorld(
            el.getAttribute('data-name'),
            el.getAttribute('data-keys'),
            el.getAttribute('data-scope'),
            bd ? bd.textContent : '',
            String(el.getAttribute('data-mode') || '').toLowerCase()
          );
        });
      }
      if (scannedDom) return Object.values(map);
    } catch (e2) {}
    return null;
  }

  function decorateWorldDossierCards() {
    try {
      const mesList = Array.from(doc.querySelectorAll('#chat > .mes'));
      if (!mesList.length) return;
      const rawByMesId = {};
      const getMsgs = resolveFn('getChatMessages');
      if (getMsgs) {
        try {
          const msgs = getMsgs('0-{{lastMessageId}}', { role: 'assistant', hide_state: 'all' });
          if (Array.isArray(msgs)) {
            for (let i = 0; i < msgs.length; i++) {
              const msg = msgs[i];
              if (!msg) continue;
              const mid = msg.message_id != null ? String(msg.message_id) : '';
              if (!mid) continue;
              const raw = String(msg.message || '');
              RE_WORLD_DOSSIER.lastIndex = 0;
              let m;
              const items = [];
              while ((m = RE_WORLD_DOSSIER.exec(raw))) {
                const attrs = m[1] || '';
                const body = String(m[2] || '').replace(/\r\n/g, '\n').trim();
                const scope = normalizeWorldScope(parseAttr(attrs, 'scope'));
                const name = String(parseAttr(attrs, 'name') || parseAttr(attrs, 'title') || '').trim() || inferNpcNameFromBody(body) || '自定义世界';
                const keys = scope === 'selective' ? expandNpcKeys(name, parseAttr(attrs, 'keys')) : [];
                const mode = String(parseAttr(attrs, 'mode') || '').toLowerCase();
                items.push({ name, scope, keys, mode });
              }
              if (items.length) rawByMesId[mid] = items;
            }
          }
        } catch (e) {}
      }

      for (let i = 0; i < mesList.length; i++) {
        const mes = mesList[i];
        const cards = mes.querySelectorAll('.custom-cz-world-dossier, .cz-world-dossier, .cz-dossier[data-entry="[世界档案]"], .custom-cz-dossier[data-entry="[世界档案]"]');
        if (!cards.length) continue;
        const mid = String(mes.getAttribute('mesid') || '');
        const rawItems = rawByMesId[mid] || [];
        cards.forEach((el, idx) => {
          const rawItem = rawItems[idx] || null;
          const bd = el.querySelector('.custom-cz-world-dossier-body, .cz-world-dossier-body, .custom-cz-dossier-body, .cz-dossier-body');
          const bodyText = bd ? String(bd.textContent || '').trim() : '';
          const name = (rawItem && rawItem.name) || String(el.getAttribute('data-name') || '').trim() || inferNpcNameFromBody(bodyText);
          if (!name) return;
          const scope = (rawItem && rawItem.scope) || normalizeWorldScope(el.getAttribute('data-scope'));
          const keys = (rawItem && rawItem.keys && rawItem.keys.length)
            ? rawItem.keys
            : (scope === 'selective' ? expandNpcKeys(name, el.getAttribute('data-keys') || '') : []);
          const mode = (rawItem && rawItem.mode) || String(el.getAttribute('data-mode') || '').toLowerCase();
          const sig = name + '|' + scope + '|' + mode + '|' + keys.join(',');
          if (el.getAttribute('data-cz-world-sig') === sig) return;

          el.setAttribute('data-cz-world-sig', sig);
          el.setAttribute('data-name', name);
          el.setAttribute('data-scope', scope);
          if (keys.length) el.setAttribute('data-keys', keys.join('、'));
          if (mode) el.setAttribute('data-mode', mode);

          const titleEl = el.querySelector('.cz-dossier-title, .custom-cz-dossier-title');
          if (titleEl) {
            if (scope === 'selective') {
              titleEl.textContent = mode === 'append'
                ? ('已更新「' + name + '」世界词条 → 存档世界书（点开查阅）')
                : ('已自动记住「' + name + '」世界词条 → 存档世界书（点开查阅）');
            } else {
              titleEl.textContent = mode === 'append'
                ? ('已更新「' + name + '」世界观总纲 → 存档世界书（点开查阅）')
                : ('已自动记住「' + name + '」世界观总纲 → 存档世界书（点开查阅）');
            }
          }
          const summaryEl = el.querySelector('summary');
          let keysEl = el.querySelector('.cz-dossier-keys, .custom-cz-dossier-keys');
          if (!keysEl && summaryEl) {
            keysEl = doc.createElement('span');
            keysEl.className = 'cz-dossier-keys';
            keysEl.style.cssText = 'font-size:12px;opacity:.82;overflow-wrap:anywhere;word-break:break-word;';
            summaryEl.appendChild(keysEl);
          }
          if (keysEl) {
            if (scope === 'selective') {
              const preview = formatKeysPreview(keys, 5);
              if (preview) {
                keysEl.textContent = '触发词：' + preview;
                keysEl.style.display = 'inline-block';
              } else {
                keysEl.textContent = '';
                keysEl.style.display = 'none';
              }
            } else {
              keysEl.textContent = '蓝灯常驻';
              keysEl.style.display = 'inline-block';
            }
          }
        });
      }
    } catch (e3) {}
  }

  function extractTasksFromMvu() {
    const M = getMvu();
    if (!M) return null;
    try {
      const d = M.getMvuData({ type: 'message', message_id: 'latest' });
      if (!d || !d.stat_data || typeof d.stat_data !== 'object') return null;
      const tasks = d.stat_data.任务;
      if (!tasks || typeof tasks !== 'object') return [];
      const out = [];
      Object.keys(tasks).forEach(title => {
        const t = tasks[title];
        const cleanTitle = String(title || '').trim();
        if (!cleanTitle || !t || typeof t !== 'object') return;
        const status = String(t.状态 || '进行中').trim();
        const done = QUEST_DONE_RE.test(status);
        let content = '';
        if (!done) {
          const lines = ['【委托】' + cleanTitle, '状态：' + status];
          if (t.目标与线索) lines.push('目标与线索：' + String(t.目标与线索).trim());
          if (t.报酬或后果) lines.push('报酬或后果：' + String(t.报酬或后果).trim());
          lines.push('约束：本委托以 stat_data.任务 为唯一真相；完结后将自动移除。');
          content = lines.join('\n');
        }
        out.push({ title: cleanTitle, entryName: QUEST_PREFIX + cleanTitle, done, content });
      });
      return out;
    } catch (e) {
      return null;
    }
  }

  async function syncDossierNow() {
    if (busy) { resyncQueued = true; return; }
    const startChatId = getCurrentChatId();
    const startEpoch = chatEpoch;
    const found = extractFromLatestMessages();
    const npcRaw = extractNpcDossiers();
    const npcScanOk = Array.isArray(npcRaw);
    const npcList = npcScanOk ? npcRaw : [];
    const worldRaw = extractWorldDossiers();
    const worldScanOk = Array.isArray(worldRaw);
    const worldList = worldScanOk ? worldRaw : [];
    const taskRaw = extractTasksFromMvu();
    const taskScanOk = Array.isArray(taskRaw);
    const taskList = taskScanOk ? taskRaw : [];

    let latestStat = null;
    try {
      const M = getMvu();
      if (M) {
        const md = M.getMvuData({ type: 'message', message_id: 'latest' });
        if (md && md.stat_data) latestStat = md.stat_data;
      }
    } catch (e) {}
    const extCtx = { getChatMessages: resolveFn('getChatMessages'), doc, stat: latestStat, parseAttr };
    const customResults = [];
    let customHasItems = false;
    _customExtractors.forEach(ex => {
      try {
        const res = ex.extract(extCtx);
        const scanOk = Array.isArray(res);
        const items = scanOk ? res.map(it => {
          if (!it || typeof it !== 'object') return null;
          const nm = String(it.name || '').trim();
          const ename = String(it.entryName || (nm ? (ex.prefix + nm) : '')).trim();
          if (!ename) return null;
          return {
            entryName: ename,
            content: String(it.content || '').replace(/\r\n/g, '\n').trim(),
            keys: Array.isArray(it.keys) ? it.keys.map(k => String(k || '').trim()).filter(Boolean) : (nm ? [nm] : []),
            done: !!it.done,
            appendOnly: !!it.appendOnly,
            strategy: it.strategy || ex.strategy,
            position: it.position || ex.position
          };
        }).filter(Boolean) : [];
        if (items.length) customHasItems = true;
        customResults.push({ ex, scanOk, items });
      } catch (e) {}
    });

    decorateNpcDossierCards();
    decorateWorldDossierCards();
    if ((!found || !found.body) && !npcList.length && !worldList.length && !taskList.length && !customHasItems && !Object.keys(lastSigByWb).length) return;

    const getOrCreate = resolveFn('getOrCreateChatWorldbook');
    const getWb = resolveFn('getWorldbook');
    const updWb = resolveFn('updateWorldbookWith');
    const addWb = resolveFn('createWorldbookEntries');
    if (!getOrCreate || !getWb || (!updWb && !addWb)) return;

    const rawEntry = found ? parseAttr(found.attrs, 'entry') : '';
    const entryName = (!rawEntry || rawEntry === '[档案] 主角人设' || /^\[档案\]\s*.*主角人设$/.test(rawEntry))
      ? DEFAULT_ENTRY
      : rawEntry;
    const cleanBody = found && found.body ? found.body.replace(/\r\n/g, '\n').trim() : '';

    const combinedSig = hashText(JSON.stringify({
      u: cleanBody ? [entryName, cleanBody] : null,
      n: npcList,
      w: worldList,
      t: taskList,
      c: customResults.map(r => [r.ex.id, r.items]),
    }));

    busy = true;
    try {
      const wbName = await getOrCreate('current');
      if (isChatStale(startChatId, startEpoch)) return;
      if (!wbName) return;
      if (lastSigByWb[wbName] === combinedSig) return;

      const entries = (await getWb(wbName)) || [];
      if (isChatStale(startChatId, startEpoch)) return;
      const isUserEntry = e => e && (e.name === entryName || e.name === DEFAULT_ENTRY || /^\[档案\]\s*.*主角人设$/.test(String(e.name || '')));
      const existingNames = new Set(entries.map(e => e && e.name).filter(Boolean));
      const npcByEntry = {};
      npcList.forEach(item => { npcByEntry[NPC_PREFIX + item.name] = item; });
      const worldByEntry = {};
      worldList.forEach(item => { worldByEntry[item.entryName] = item; });
      const taskByEntry = {};
      taskList.forEach(item => { taskByEntry[item.entryName] = item; });

      const toAdd = [];
      let userUpdated = false;
      let npcAddedCount = 0;
      let npcUpdatedCount = 0;
      const npcAddedItems = [];
      const npcUpdatedItems = [];
      const worldAddedItems = [];
      const worldUpdatedItems = [];
      const LEGACY_NPC_PREFIX = '[在册同伴] ';

      if (cleanBody && !entries.some(isUserEntry)) {
        toAdd.push({
          name: entryName,
          enabled: true,
          strategy: { type: 'constant', keys: [], keys_secondary: { logic: 'and_any', keys: [] }, scan_depth: 'same_as_global' },
          position: { type: 'before_character_definition', role: 'system', depth: 4, order: 1 },
          content: cleanBody,
          probability: 100,
          recursion: { prevent_incoming: true, prevent_outgoing: true, delay_until: null },
          effect: { sticky: null, cooldown: null, delay: null },
        });
        userUpdated = true;
      }

      npcList.forEach(item => {
        const ename = NPC_PREFIX + item.name;
        const legacyName = LEGACY_NPC_PREFIX + item.name;
        if (!existingNames.has(ename) && !existingNames.has(legacyName)) {
          toAdd.push({
            name: ename,
            enabled: true,
            strategy: { type: 'selective', keys: item.keys, keys_secondary: { logic: 'and_any', keys: [] }, scan_depth: 4 },
            position: { type: 'at_depth', role: 'system', depth: 4, order: 250 },
            content: item.body,
            probability: 100,
            recursion: { prevent_incoming: true, prevent_outgoing: true, delay_until: null },
            effect: { sticky: null, cooldown: null, delay: null },
          });
          npcAddedCount++;
          npcAddedItems.push({ name: item.name, keys: item.keys.slice() });
        }
      });

      worldList.forEach(item => {
        const isConst = item.scope !== 'selective';
        const legacyName = WORLD_PREFIX + item.name;
        if (!existingNames.has(item.entryName) && (!isConst || !existingNames.has(legacyName))) {
          toAdd.push({
            name: item.entryName,
            enabled: true,
            strategy: {
              type: isConst ? 'constant' : 'selective',
              keys: isConst ? [] : item.keys,
              keys_secondary: { logic: 'and_any', keys: [] },
              scan_depth: isConst ? 'same_as_global' : 4,
            },
            position: isConst
              ? { type: 'before_character_definition', role: 'system', depth: 4, order: 2 }
              : { type: 'at_depth', role: 'system', depth: 4, order: 245 },
            content: item.body,
            probability: 100,
            recursion: { prevent_incoming: true, prevent_outgoing: true, delay_until: null },
            effect: { sticky: null, cooldown: null, delay: null },
          });
          worldAddedItems.push({ name: item.name, entryName: item.entryName, scope: item.scope, keys: item.keys.slice() });
        }
      });

      taskList.forEach(item => {
        if (!item.done && !existingNames.has(item.entryName)) {
          toAdd.push({
            name: item.entryName,
            enabled: true,
            strategy: { type: 'constant', keys: [], keys_secondary: { logic: 'and_any', keys: [] }, scan_depth: 'same_as_global' },
            position: { type: 'at_depth', role: 'system', depth: 4, order: 580 },
            content: item.content,
            probability: 100,
            recursion: { prevent_incoming: true, prevent_outgoing: true, delay_until: null },
            effect: { sticky: null, cooldown: null, delay: null },
          });
        }
      });

      const customByEntry = {};
      let customAddedCount = 0;
      customResults.forEach(r => {
        r.byEntry = {};
        r.items.forEach(it => {
          r.byEntry[it.entryName] = it;
          customByEntry[it.entryName] = { r, it };
          if (!it.done && it.content && !existingNames.has(it.entryName)) {
            const stType = it.strategy === 'constant' ? 'constant' : 'selective';
            toAdd.push({
              name: it.entryName,
              enabled: true,
              strategy: { type: stType, keys: stType === 'selective' ? it.keys : [], keys_secondary: { logic: 'and_any', keys: [] }, scan_depth: stType === 'selective' ? 4 : 'same_as_global' },
              position: it.position,
              content: it.content,
              probability: 100,
              recursion: { prevent_incoming: true, prevent_outgoing: true, delay_until: null },
              effect: { sticky: null, cooldown: null, delay: null },
            });
            existingNames.add(it.entryName);
            customAddedCount++;
          }
        });
      });

      let didUpdate = false;
      const rollbackSnapshot = (updWb && entries.length && toAdd.length && addWb)
        ? JSON.parse(JSON.stringify(entries))
        : null;
      if (updWb && entries.length) {
        if (isChatStale(startChatId, startEpoch)) return;
        let keptUser = false;
        await updWb(wbName, list => list.reduce((acc, e) => {
          if (!e) return acc;
          if (cleanBody && isUserEntry(e)) {
            if (keptUser) return acc;
            keptUser = true;
            const prevUserBody = String(e.content || '').replace(/\r\n/g, '\n').trim();
            const nextUserBody = (found && found.appendOnly && prevUserBody)
              ? (prevUserBody.indexOf(cleanBody) >= 0 ? prevUserBody : (prevUserBody + '\n\n' + cleanBody))
              : cleanBody;
            if (e.name !== entryName || prevUserBody !== nextUserBody) userUpdated = true;
            acc.push({
              ...e,
              name: entryName,
              enabled: true,
              content: nextUserBody,
              strategy: { ...(e.strategy || {}), type: 'constant', keys: (e.strategy && e.strategy.keys) || [], keys_secondary: (e.strategy && e.strategy.keys_secondary) || { logic: 'and_any', keys: [] }, scan_depth: 'same_as_global' },
              position: { type: 'before_character_definition', role: 'system', depth: 4, order: 1 },
              probability: 100,
              recursion: { prevent_incoming: true, prevent_outgoing: true, delay_until: null },
            });
            return acc;
          }
          const eNameStr = String(e.name || '');
          const isLegacyNpc = eNameStr.startsWith(LEGACY_NPC_PREFIX);
          if (eNameStr.startsWith(NPC_PREFIX) || isLegacyNpc) {
            const normName = isLegacyNpc ? (NPC_PREFIX + eNameStr.slice(LEGACY_NPC_PREFIX.length)) : eNameStr;
            const item = npcScanOk ? npcByEntry[normName] : null;
            if (!item) {
              // 保留经由大本营「转正入册」直接写入或尚未在当前聊天区出现标签的 [人物档案] 条目，严禁清零或禁用
              acc.push(e);
              return acc;
            }
            if (isLegacyNpc && existingNames.has(normName)) {
              // 已存在同名 [人物档案] 时去重移除旧 [在册同伴] 条目
              return acc;
            }
            const prevNpcBody = String(e.content || '').replace(/\r\n/g, '\n').trim();
            const rawNextNpcBody = (item.appendOnly && prevNpcBody)
              ? (prevNpcBody.indexOf(item.body) >= 0 ? prevNpcBody : (prevNpcBody + '\n\n' + item.body))
              : item.body;
            const nextNpcBody = mergeNpcOocAnchor(rawNextNpcBody, prevNpcBody, '');
            const prevKeys = (e.strategy && Array.isArray(e.strategy.keys))
              ? e.strategy.keys.map(k => String(k || '').trim()).filter(Boolean)
              : [];
            const mergedNpcKeys = item.keys.slice();
            prevKeys.forEach(t => {
              if (mergedNpcKeys.indexOf(t) < 0) mergedNpcKeys.push(t);
            });
            const keysChanged = mergedNpcKeys.length !== prevKeys.length || mergedNpcKeys.some(k => prevKeys.indexOf(k) < 0);
            if (prevNpcBody !== nextNpcBody || keysChanged || isLegacyNpc) {
              npcUpdatedCount++;
              npcUpdatedItems.push({ name: item.name, keys: mergedNpcKeys.slice(), appendOnly: !!item.appendOnly });
            }
            acc.push({
              ...e,
              name: normName,
              enabled: true,
              content: nextNpcBody,
              strategy: { ...(e.strategy || {}), type: 'selective', keys: mergedNpcKeys, keys_secondary: (e.strategy && e.strategy.keys_secondary) || { logic: 'and_any', keys: [] }, scan_depth: 4 },
              position: { type: 'at_depth', role: 'system', depth: 4, order: 250 },
              probability: 100,
              recursion: { prevent_incoming: true, prevent_outgoing: true, delay_until: null },
            });
            return acc;
          }
          if (eNameStr.startsWith(WORLD_PREFIX)) {
            const isLegacyWorldConst = !eNameStr.endsWith('总纲') && !(e.strategy && e.strategy.type === 'selective');
            const item = worldScanOk ? (worldByEntry[eNameStr] || (isLegacyWorldConst ? worldByEntry[eNameStr + '总纲'] : null)) : null;
            if (!item) {
              acc.push(e);
              return acc;
            }
            if (eNameStr !== item.entryName && existingNames.has(item.entryName)) {
              return acc;
            }
            const prevWorldBody = String(e.content || '').replace(/\r\n/g, '\n').trim();
            const nextWorldBody = (item.appendOnly && prevWorldBody)
              ? (prevWorldBody.indexOf(item.body) >= 0 ? prevWorldBody : (prevWorldBody + '\n\n' + item.body))
              : item.body;
            const isConst = item.scope !== 'selective';
            const prevKeys = (e.strategy && Array.isArray(e.strategy.keys))
              ? e.strategy.keys.map(k => String(k || '').trim()).filter(Boolean)
              : [];
            const mergedWorldKeys = isConst ? [] : item.keys.slice();
            if (!isConst) {
              prevKeys.forEach(t => {
                if (mergedWorldKeys.indexOf(t) < 0) mergedWorldKeys.push(t);
              });
            }
            const prevType = (e.strategy && e.strategy.type) || 'constant';
            const keysChanged = !isConst && (mergedWorldKeys.length !== prevKeys.length || mergedWorldKeys.some(k => prevKeys.indexOf(k) < 0));
            if (prevWorldBody !== nextWorldBody || keysChanged || prevType !== (isConst ? 'constant' : 'selective')) {
              worldUpdatedItems.push({ name: item.name, entryName: item.entryName, scope: item.scope, keys: mergedWorldKeys.slice(), appendOnly: !!item.appendOnly });
            }
            acc.push({
              ...e,
              name: item.entryName,
              enabled: true,
              content: nextWorldBody,
              strategy: {
                ...(e.strategy || {}),
                type: isConst ? 'constant' : 'selective',
                keys: mergedWorldKeys,
                keys_secondary: (e.strategy && e.strategy.keys_secondary) || { logic: 'and_any', keys: [] },
                scan_depth: isConst ? 'same_as_global' : 4,
              },
              position: isConst
                ? { type: 'before_character_definition', role: 'system', depth: 4, order: 2 }
                : { type: 'at_depth', role: 'system', depth: 4, order: 245 },
              probability: 100,
              recursion: { prevent_incoming: true, prevent_outgoing: true, delay_until: null },
            });
            return acc;
          }
          if (String(e.name || '').startsWith(QUEST_PREFIX)) {
            if (!taskScanOk) {
              acc.push(e);
              return acc;
            }
            const item = taskByEntry[e.name];
            if (!item || item.done) {
              return acc;
            } else {
              acc.push({
                ...e,
                enabled: true,
                content: item.content,
                strategy: { ...(e.strategy || {}), type: 'constant', keys: [], keys_secondary: (e.strategy && e.strategy.keys_secondary) || { logic: 'and_any', keys: [] }, scan_depth: 'same_as_global' },
                position: { type: 'at_depth', role: 'system', depth: 4, order: 580 },
                probability: 100,
                recursion: { prevent_incoming: true, prevent_outgoing: true, delay_until: null },
              });
            }
            return acc;
          }
          for (let ci = 0; ci < customResults.length; ci++) {
            const cr = customResults[ci];
            if (cr.ex.prefix && String(e.name || '').startsWith(cr.ex.prefix)) {
              if (!cr.scanOk) { acc.push(e); return acc; }
              const it = cr.byEntry[e.name];
              if (!it) {
                if (!cr.ex.pruneMissing) acc.push(e);
                return acc;
              }
              if (it.done) return acc;
              const prevBody = String(e.content || '').replace(/\r\n/g, '\n').trim();
              const nextBody = (it.appendOnly && prevBody)
                ? (prevBody.indexOf(it.content) >= 0 ? prevBody : (prevBody + '\n\n' + it.content))
                : it.content;
              const stType = it.strategy === 'constant' ? 'constant' : 'selective';
              const mergedKeys = stType === 'selective' ? it.keys.slice() : [];
              if (stType === 'selective' && e.strategy && Array.isArray(e.strategy.keys)) {
                e.strategy.keys.forEach(k => { const t = String(k || '').trim(); if (t && mergedKeys.indexOf(t) < 0) mergedKeys.push(t); });
              }
              acc.push({
                ...e,
                enabled: true,
                content: nextBody,
                strategy: { ...(e.strategy || {}), type: stType, keys: mergedKeys, keys_secondary: (e.strategy && e.strategy.keys_secondary) || { logic: 'and_any', keys: [] }, scan_depth: stType === 'selective' ? 4 : 'same_as_global' },
                position: it.position,
                probability: 100,
                recursion: { prevent_incoming: true, prevent_outgoing: true, delay_until: null },
              });
              return acc;
            }
          }
          acc.push(e);
          return acc;
        }, []));
        didUpdate = true;
      }

      if (toAdd.length && addWb) {
        if (isChatStale(startChatId, startEpoch)) {
          if (didUpdate && rollbackSnapshot && updWb) {
            try { await updWb(wbName, () => rollbackSnapshot); } catch (rbErr) {}
          }
          return;
        }
        try {
          await addWb(wbName, toAdd);
        } catch (addErr) {
          if (didUpdate && rollbackSnapshot && updWb) {
            try { await updWb(wbName, () => rollbackSnapshot); } catch (rbErr) {
              try { console.warn('[主角人设归档_写世界书] addWb失败回滚异常', rbErr); } catch (e6) {}
            }
          }
          throw addErr;
        }
      }

      if (isChatStale(startChatId, startEpoch)) return;
      lastSigByWb[wbName] = combinedSig;
      try {
        if (P.toastr && typeof P.toastr.success === 'function') {
          if (userUpdated) P.toastr.success('已写入当前存档世界书「' + entryName + '」（蓝灯常驻）', '主角人设归档');
          if (npcAddedItems.length > 0) {
            if (npcAddedItems.length === 1) {
              const it = npcAddedItems[0];
              const kStr = formatKeysPreview(it.keys, 4);
              P.toastr.success(
                '已自动记住「' + it.name + '」到当前存档世界书！' + (kStr ? ('以后聊到「' + kStr + '」时会自动想起。') : ''),
                '新角色已建档'
              );
            } else {
              const namesStr = npcAddedItems.slice(0, 3).map(it => '「' + it.name + '」').join('、')
                + (npcAddedItems.length > 3 ? (' 等' + npcAddedItems.length + '人') : '');
              P.toastr.success(
                '已自动记住 ' + npcAddedItems.length + ' 位新角色：' + namesStr + '，已写入当前存档世界书（提到名字或别称就会自动想起）。',
                '新角色已建档'
              );
            }
          }
          if (npcUpdatedItems.length > 0) {
            if (npcUpdatedItems.length === 1) {
              const it = npcUpdatedItems[0];
              const kStr = formatKeysPreview(it.keys, 4);
              P.toastr.success(
                '已补充更新「' + it.name + '」的角色档案' + (kStr ? ('（触发词：' + kStr + '）') : '') + '，当前存档世界书已同步。',
                '角色档案已更新'
              );
            } else {
              const namesStr = npcUpdatedItems.slice(0, 3).map(it => '「' + it.name + '」').join('、')
                + (npcUpdatedItems.length > 3 ? (' 等' + npcUpdatedItems.length + '人') : '');
              P.toastr.success(
                '已补充更新 ' + npcUpdatedItems.length + ' 位角色档案：' + namesStr + '，当前存档世界书已同步。',
                '角色档案已更新'
              );
            }
          }
          if (worldAddedItems.length > 0) {
            if (worldAddedItems.length === 1) {
              const it = worldAddedItems[0];
              if (it.scope === 'selective') {
                const kStr = formatKeysPreview(it.keys, 4);
                P.toastr.success(
                  '已自动记住「' + it.name + '」世界词条到当前存档世界书！' + (kStr ? ('以后聊到「' + kStr + '」时会自动想起。') : ''),
                  '世界词条已建档'
                );
              } else {
                P.toastr.success(
                  '已自动记住「' + it.name + '」世界观总纲到当前存档世界书（蓝灯常驻，后续每轮自动生效）！',
                  '新世界观已建档'
                );
              }
            } else {
              const namesStr = worldAddedItems.slice(0, 3).map(it => '「' + it.name + '」').join('、')
                + (worldAddedItems.length > 3 ? (' 等' + worldAddedItems.length + '条') : '');
              P.toastr.success(
                '已自动记住 ' + worldAddedItems.length + ' 条世界观档案：' + namesStr + '，已写入当前存档世界书。',
                '新世界观已建档'
              );
            }
          }
          if (worldUpdatedItems.length > 0) {
            if (worldUpdatedItems.length === 1) {
              const it = worldUpdatedItems[0];
              if (it.scope === 'selective') {
                const kStr = formatKeysPreview(it.keys, 4);
                P.toastr.success(
                  '已补充更新「' + it.name + '」世界词条' + (kStr ? ('（触发词：' + kStr + '）') : '') + '，当前存档世界书已同步。',
                  '世界观档案已更新'
                );
              } else {
                P.toastr.success(
                  '已补充更新「' + it.name + '」世界观总纲，当前存档世界书（蓝灯常驻）已同步。',
                  '世界观档案已更新'
                );
              }
            } else {
              const namesStr = worldUpdatedItems.slice(0, 3).map(it => '「' + it.name + '」').join('、')
                + (worldUpdatedItems.length > 3 ? (' 等' + worldUpdatedItems.length + '条') : '');
              P.toastr.success(
                '已补充更新 ' + worldUpdatedItems.length + ' 条世界观档案：' + namesStr + '，当前存档世界书已同步。',
                '世界观档案已更新'
              );
            }
          }
        }
        const detail = { worldbook: wbName, entry: entryName, npcCount: npcList.length, worldCount: worldList.length, taskCount: taskList.length, customAdded: customAddedCount };
        P.dispatchEvent(new CustomEvent('nj:dossier-saved', { detail }));
        if (P.ChordHost && P.ChordHost.events && typeof P.ChordHost.events.emit === 'function') {
          P.ChordHost.events.emit('archiver:synced', detail);
        }
      } catch (e4) {}
    } catch (err) {
      try { console.warn('[主角人设归档_写世界书]', err); } catch (e5) {}
    } finally {
      busy = false;
      if (resyncQueued) {
        resyncQueued = false;
        scheduleSync(160);
      }
    }
  }

  let disposed = false;
  const _boundArchEvents = [];

  function scheduleSync(delayMs) {
    if (disposed) return;
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => { timer = null; if (!disposed) syncDossierNow(); }, typeof delayMs === 'number' ? delayMs : 350);
  }

  const onStatUpdated = () => { if (!disposed) scheduleSync(300); };
  const onMsgSync = () => { if (!disposed) scheduleSync(250); };
  const onMvuSync = () => { if (!disposed) scheduleSync(350); };
  const onChatChanged = () => {
    if (disposed) return;
    chatEpoch++;
    if (!isOwnCard()) {
      cleanupDossierArchiver();
      return;
    }
    lastSigByWb = {};
    scheduleSync(500);
  };

  function cleanupDossierArchiver() {
    if (disposed) return;
    disposed = true;
    resyncQueued = false;
    if (timer) { clearTimeout(timer); timer = null; }
    try { P.removeEventListener('nj:stat-updated', onStatUpdated); } catch (e) {}
    try { if (doc) doc.removeEventListener('click', onNpcOocClick); } catch (e) {}
    try {
      const offFn = (typeof eventRemoveListener === 'function') ? eventRemoveListener
        : (P.eventRemoveListener || (P.TavernHelper && P.TavernHelper.eventRemoveListener)
          || (typeof eventOff === 'function' ? eventOff : (P.eventOff || (P.TavernHelper && P.TavernHelper.eventOff))));
      while (_boundArchEvents.length) {
        const item = _boundArchEvents.pop();
        try {
          if (item.handle && typeof item.handle.stop === 'function') item.handle.stop();
          else if (typeof offFn === 'function') offFn(item.ev, item.fn);
        } catch (e) {}
      }
    } catch (e) {}
    try { window.removeEventListener('pagehide', cleanupDossierArchiver); } catch (e) {}
    try { window.removeEventListener('beforeunload', cleanupDossierArchiver); } catch (e) {}
    try { if (P.__njSyncUserDossier === syncDossierNow) P.__njSyncUserDossier = null; } catch (e) {}
    try { if (P.__njDossierArchiverCleanup === cleanupDossierArchiver) P.__njDossierArchiverCleanup = null; } catch (e) {}
  }

  P.__njDossierArchiverCleanup = cleanupDossierArchiver;
  try { P.__njSyncUserDossier = syncDossierNow; } catch (e) {}

  try {
    const archApi = { registerExtractor, unregisterExtractor, listExtractors, syncNow: syncDossierNow };
    const hObj = (P.ChordHost && typeof P.ChordHost === 'object') ? P.ChordHost : (P.ChordHost = { __v: 3, _q: [], ready: false, use(fn) { if (typeof fn === 'function') this.ready ? fn(this) : this._q.push(fn); } });
    const pending = Array.isArray(hObj._pendingArchiver) ? hObj._pendingArchiver.splice(0) : [];
    hObj.archiver = archApi;
    pending.forEach(item => {
      try {
        const fn = archApi[item[0]];
        if (typeof fn === 'function') fn.apply(null, item[1] || []);
      } catch (e) {}
    });
  } catch (e) {}

  try { P.addEventListener('nj:stat-updated', onStatUpdated); } catch (e) {}
  try { if (doc) doc.addEventListener('click', onNpcOocClick); } catch (e) {}
  try {
    const ev = typeof tavern_events !== 'undefined' ? tavern_events : (P.tavern_events || {});
    if (typeof eventOn === 'function') {
      ['MESSAGE_RECEIVED', 'CHARACTER_MESSAGE_RENDERED', 'MESSAGE_UPDATED', 'MESSAGE_EDITED', 'MESSAGE_SWIPED']
        .forEach(k => {
          if (ev[k]) {
            const handle = eventOn(ev[k], onMsgSync);
            _boundArchEvents.push({ ev: ev[k], fn: onMsgSync, handle });
          }
        });
      const mvuHandle = eventOn('mag_variable_update_ended', onMvuSync);
      _boundArchEvents.push({ ev: 'mag_variable_update_ended', fn: onMvuSync, handle: mvuHandle });
      if (ev.CHAT_CHANGED) {
        const chatHandle = eventOn(ev.CHAT_CHANGED, onChatChanged);
        _boundArchEvents.push({ ev: ev.CHAT_CHANGED, fn: onChatChanged, handle: chatHandle });
      }
    }
  } catch (e) {}
  try { window.addEventListener('pagehide', cleanupDossierArchiver); } catch (e) {}
  try { window.addEventListener('beforeunload', cleanupDossierArchiver); } catch (e) {}

  scheduleSync(600);
})();
