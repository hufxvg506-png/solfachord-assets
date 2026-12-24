// 《诺亚和弦》原创自研脚本 — 判定·星轨卡片动画
// 判定·星轨卡片动画（酒馆助手联动脚本 2.1，已剥离旧版 <corridor> 死代码，乌木签由正文正则接管）
// 1. 把消息里的 <roll>标题|难度|成功线|骰点|结果</roll> 渲染为天穹星轨滚轮判定卡，
//    自动识别虚回廊飙戏/言灵赌酒/抢缰走婚/深海渡气等情境并展示联动机制提示，同时广播给状态栏；
// 2. 流式输出期间隐藏未完结标签，安静后统一渲染，单击命运骰可重播滚轮。
(() => {
  'use strict';
  const ROLL_SECONDS = 2.6;
  const DY = '.02em';

  const P = (() => {
    try { if (window.top && window.top.document && window.top.document.body) return window.top; } catch (e) {}
    try { if (window.parent && window.parent.document && window.parent.document.body) return window.parent; } catch (e) {}
    return window;
  })();
  const doc = P.document;
  try { if (typeof P.__njRollCardCleanup === 'function') P.__njRollCardCleanup(); } catch (e) {}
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
  const STYLE_ID = 'fd-card-style-v2';

  const CSS = `
.mes.last_mes roll, #chat>.mes:last-of-type roll { display:none; }

.fd {
  --roll:${ROLL_SECONDS}s; --el:0s; --dy:${DY};
  --c:#ffb3c2; --g:rgba(255,120,150,.5); --bd:rgba(247,118,142,.38);
  box-sizing:border-box; width:100%; margin:12px 0; padding:12px 15px;
  border-radius:12px; cursor:pointer; position:relative; overflow:hidden;
  background:linear-gradient(155deg, rgba(15,19,29,.94) 0%, rgba(26,32,48,.92) 100%);
  border:1px solid var(--bd);
  box-shadow:0 6px 22px rgba(0,0,0,.42), inset 0 1px 0 rgba(255,255,255,.06);
  color:#e6eaf2; user-select:none; -webkit-user-select:none;
  font-family:"PingFang SC","Noto Sans SC","Microsoft YaHei",system-ui,sans-serif;
  transition:border-color .25s ease, transform .18s ease;
}
.fd:hover { transform:translateY(-1px); }
.fd[data-t="大成功"] { --c:#ffd873; --g:rgba(255,208,92,.82); --bd:rgba(255,216,115,.55); }
.fd[data-t="成功"]   { --c:#73daca; --g:rgba(115,218,202,.65); --bd:rgba(115,218,202,.42); }
.fd[data-t="失败"]   { --c:#ff9e64; --g:rgba(255,158,100,.55); --bd:rgba(255,158,100,.38); }
.fd[data-t="大失败"] { --c:#f7768e; --g:rgba(247,118,142,.88); --bd:rgba(247,118,142,.58); }

.fd-h { display:flex; align-items:center; flex-wrap:wrap; gap:6px 10px; font-size:14px; font-weight:700; line-height:1.4; }
.fd-k { color:#e5c07b; font-size:12px; letter-spacing:.08em; padding:2px 8px; border-radius:6px; background:rgba(229,192,123,.12); border:1px solid rgba(229,192,123,.28); white-space:nowrap; }
.fd-t { flex:1 1 140px; min-width:0; color:#f0f4fc; font-size:14.5px; overflow-wrap:anywhere; word-break:break-word; }
.fd-meta { display:flex; align-items:center; flex-wrap:wrap; gap:6px; margin-left:auto; }
.fd-p { white-space:nowrap; padding:2px 10px; font-size:12px; font-weight:700; color:#c0caf5; border:1px solid rgba(192,202,245,.3); border-radius:999px; background:rgba(192,202,245,.08); }
.fd-d { white-space:nowrap; padding:2px 9px; font-size:11.5px; font-weight:700; color:var(--c); border:1px solid var(--bd); border-radius:999px; background:rgba(0,0,0,.22); opacity:0; animation:fd-in .45s calc(var(--roll) - var(--el)) both; }

.fd-r { display:grid; grid-template-columns:1fr auto 1fr; column-gap:.45em; align-items:center; margin-top:8px; padding-top:6px; border-top:1px dashed rgba(255,255,255,.08); font-size:clamp(30px,6.8vw,46px); line-height:1.1; }
.fd-w { justify-self:end; position:relative; top:var(--dy); font-size:.72em; font-weight:800; letter-spacing:.08em; color:var(--c); text-shadow:0 0 .55em var(--g),0 2px 8px rgba(0,0,0,.55); opacity:0; animation:fd-in .45s calc(var(--roll) - var(--el)) both; }
.fd-sep { font-size:.36em; color:rgba(229,192,123,.45); opacity:0; animation:fd-in .45s calc(var(--roll) - var(--el)) both; }
.fd-n { justify-self:start; display:block; height:1.1em; overflow:hidden; font-weight:800; color:#fff; font-variant-numeric:tabular-nums; line-height:1.1em; transform-origin:left center; animation:fd-pop .45s calc(var(--roll) - var(--el)) ease-out both; }
.fd-s { display:block; animation:fd-roll var(--roll) step-end calc(0s - var(--el)) both; }
.fd-s i { display:block; height:1.1em; font-style:normal; }
.fd[data-t="大失败"] .fd-w { animation:fd-in .45s calc(var(--roll) - var(--el)) both, fd-sh .45s calc(var(--roll) + .45s - var(--el)) ease-in-out forwards; }

.fd-link { margin-top:8px; padding:6px 10px; border-radius:8px; font-size:12px; line-height:1.5; background:rgba(255,255,255,.04); border-left:3px solid var(--c); color:#cbd5e8; opacity:0; animation:fd-in .5s calc(var(--roll) + .12s - var(--el)) both; }
.fd-link b { color:var(--c); font-weight:700; margin-right:4px; }

.fd-fallback {
  box-sizing:border-box; width:100%; margin:10px 0; padding:9px 13px; border-radius:9px;
  background:rgba(16,20,32,.9); border:1px solid rgba(229,192,123,.35);
  color:#e6eaf2; font-size:13px; line-height:1.55;
  font-family:"PingFang SC","Noto Sans SC","Microsoft YaHei",system-ui,sans-serif;
}
.fd-fallback b { color:#e5c07b; margin-right:6px; }

@keyframes fd-roll {
  0%{transform:translateY(0%)} 4.8%{transform:translateY(-8.3333%)} 9.6%{transform:translateY(-16.6667%)}
  14.5%{transform:translateY(-25.0%)} 20.3%{transform:translateY(-33.3333%)} 26%{transform:translateY(-41.6667%)}
  33.1%{transform:translateY(-50.0%)} 41.5%{transform:translateY(-58.3333%)} 51.8%{transform:translateY(-66.6667%)}
  64.6%{transform:translateY(-75.0%)} 80.7%{transform:translateY(-83.3333%)} 100%{transform:translateY(-91.6667%)}
}
@keyframes fd-pop { 0%{transform:scale(1);opacity:.85} 45%{transform:scale(1.12);opacity:1} 100%{transform:scale(1);opacity:1} }
@keyframes fd-in { from{opacity:0;transform:translateY(.15em) scale(.94)} to{opacity:1;transform:none} }
@keyframes fd-sh { 0%,100%{transform:translateX(0)} 20%{transform:translateX(-.06em)} 40%{transform:translateX(.06em)} 60%{transform:translateX(-.04em)} 80%{transform:translateX(.03em)} }
@media (max-width:520px) {
  .fd { margin:8px 0; padding:10px 11px; border-radius:10px; }
  .fd-h { gap:5px 7px; font-size:13px; }
  .fd-t { flex:1 1 100%; font-size:13.5px; }
  .fd-meta { margin-left:0; width:100%; justify-content:flex-start; }
  .fd-p, .fd-d { font-size:11px; padding:2px 8px; }
  .fd-r { font-size:clamp(24px,7.6vw,34px); margin-top:6px; padding-top:5px; }
  .fd-link, .fd-fallback { font-size:11.5px; padding:6px 8px; overflow-wrap:anywhere; word-break:break-word; }
}
@media (prefers-reduced-motion:reduce) {
  .fd-s{animation:none;transform:translateY(-91.6667%)}
  .fd-n,.fd-w,.fd-d,.fd-sep,.fd-link,.fd[data-t="大失败"] .fd-w{animation:none;opacity:1}
}
`;

  const VALID = ['大成功', '成功', '失败', '大失败'];
  const LEVELS = ['普通', '困难', '极难'];
  const DECOYS = [7, 94, 28, 86, 15, 63, 42, 99, 73, 51, 82];

  ['fd-card-style', STYLE_ID].forEach(id => {
    const old = doc.getElementById(id);
    if (old) old.remove();
  });
  const styleEl = doc.createElement('style');
  styleEl.id = STYLE_ID;
  styleEl.textContent = CSS;
  doc.head.appendChild(styleEl);

  const seen = new Map();
  const _extLinkages = [];
  const _rollSkins = new Map();

  function registerLinkage(id, matcher, handler) {
    const lid = String(id || '').trim();
    if (!lid || !matcher || typeof handler !== 'function') return false;
    const item = { id: lid, matcher, handler };
    const idx = _extLinkages.findIndex(x => x.id === lid);
    if (idx >= 0) _extLinkages[idx] = item;
    else _extLinkages.push(item);
    return true;
  }

  function unregisterLinkage(id) {
    const lid = String(id || '').trim();
    const idx = _extLinkages.findIndex(x => x.id === lid);
    if (idx < 0) return false;
    _extLinkages.splice(idx, 1);
    return true;
  }

  function registerRollSkin(id, css) {
    const sid = String(id || '').trim();
    if (!sid || typeof css !== 'string') return false;
    _rollSkins.set(sid, css);
    try {
      const domId = 'fd-roll-skin-' + sid;
      let st = doc.getElementById(domId);
      if (!st) { st = doc.createElement('style'); st.id = domId; doc.head.appendChild(st); }
      st.textContent = css;
    } catch (e) {}
    return true;
  }

  function unregisterRollSkin(id) {
    const sid = String(id || '').trim();
    const ok = _rollSkins.delete(sid);
    try {
      const st = doc.getElementById('fd-roll-skin-' + sid);
      if (st) st.remove();
    } catch (e) {}
    return ok;
  }

  function mesOf(n) { return n && n.closest ? n.closest('.mes') : null; }
  function mesId(mes) {
    if (!mes) return '?';
    const a = mes.getAttribute('mesid');
    return a !== null ? a : (mes.getAttribute('mes_id') || '?');
  }

  function parseRollFields(text, strict) {
    const parts = String(text).split(/[|｜]/).map(s => s.trim());
    if (parts.length !== 5) return null;
    const cleanLine = strict ? parts[2] : parts[2].replace(/^(?:DC|≤|<=|\s)+|(?:点|%|分|\s)+$/gi, '');
    const cleanRoll = strict ? parts[3] : parts[3].replace(/^(?:掷出|骰点|\s)+|(?:点|%|分|\s)+$/gi, '');
    if (!/^\d+$/.test(cleanLine) || !/^\d+$/.test(cleanRoll)) return null;
    const rawRes = parts[4];
    const reversed = /和弦逆流|逆流/.test(rawRes);
    let baseRes = rawRes;
    if (VALID.indexOf(baseRes) < 0) {
      const mRes = /(大成功|大失败|成功|失败)/.exec(rawRes);
      if (!mRes) return null;
      baseRes = mRes[1];
    }
    if (strict && (LEVELS.indexOf(parts[1]) < 0 || !parts[0])) return null;
    return { title: parts[0], level: parts[1] || '普通', line: cleanLine, roll: cleanRoll, res: baseRes, resLabel: rawRes, reversed: reversed };
  }

  function inferLinkageNote(f) {
    const t = f.title;
    const isFail = (f.res === '失败' || f.res === '大失败');
    if (f.reversed) {
      return { tag: '✦ 和弦逆流 · 因果定调', msg: '消耗 1 枚谐振晶核强行拔升判定档位（' + (f.resLabel || f.res) + '），不重投既定骰点。' };
    }
    for (let i = 0; i < _extLinkages.length; i++) {
      const lk = _extLinkages[i];
      try {
        const hit = (typeof lk.matcher === 'function')
          ? !!lk.matcher(f)
          : (lk.matcher && typeof lk.matcher.test === 'function' ? lk.matcher.test(t) : false);
        if (hit) {
          const res = lk.handler(f, { isFail });
          if (res && res.tag && res.msg) return res;
        }
      } catch (e) {}
    }
    if (/飙戏|欺瞒|听房|查房|伪装|回廊|心象|暗令|盖头|合卺|搜身/.test(t)) {
      return isFail
        ? { tag: '🎭 虚回廊破戏警报', msg: '心象开始排斥外来者！再失手一次就会被推回上一幕，或惊醒心魔进入战斗。' }
        : { tag: '🎭 虚回廊入戏共鸣', msg: '心象接纳了你的存在，心主的心防悄悄松动了一点。' };
    }
    if (/言灵|赌酒|游郭|花魁/.test(t)) {
      return isFail
        ? { tag: '🍶 言灵赌局落败', msg: '神域言灵即时锁死因果，败者须依约褪去一重衣饰或奉上真心话与信物。' }
        : { tag: '🍶 言灵酒契得胜', msg: '酒筹占尽上风，可向席间大妖或花魁索取一桩不违底线的承诺。' };
    }
    if (/渡气|深潜|高压|海渊|水压/.test(t)) {
      return isFail
        ? { tag: '🫧 深海缺氧预警', msg: '水压侵蚀加剧，急需同行人鱼或海嗣贴唇渡入潮汐气泡续命！' }
        : { tag: '🫧 潮汐呼吸同频', msg: '成功稳住深海内息，可在高压沉船带继续搜寻遗宝。' };
    }
    if (f.res === '大成功') {
      return { tag: '✦ 命运天平垂青', msg: '行动超额奏效，额外赢得一份战机、线索或好感回响。' };
    }
    if (f.res === '大失败') {
      return { tag: '⚡ 弦律严重失谐', msg: '局势急转直下，已触发实质损耗、负伤或大区禁忌反噬！' };
    }
    return null;
  }

  function broadcastRoll(f) {
    try {
      const rec = {
        mesId: String(f.mesId || '?'),
        title: f.title,
        level: f.level,
        line: Number(f.line),
        roll: Number(f.roll),
        res: f.res,
        ts: Date.now()
      };
      if (!P.__tcRollByMes) P.__tcRollByMes = {};
      if (rec.mesId !== '?') P.__tcRollByMes[rec.mesId] = rec;
      P.__tcLastRoll = rec;
      P.dispatchEvent(new CustomEvent('tc:dice-rolled', { detail: rec }));
      if (P.ChordHost && P.ChordHost.events && typeof P.ChordHost.events.emit === 'function') {
        P.ChordHost.events.emit('roll:resolved', rec);
      }
    } catch (e) {}
  }

  function buildRollCard(f, key, el) {
    const c = doc.createElement('div');
    c.className = 'fd';
    c.setAttribute('data-t', f.res);
    c.setAttribute('data-fd', '1');
    c.setAttribute('data-k', key);
    c.setAttribute('data-f', JSON.stringify(f));
    c.setAttribute('title', '点击重播星轨命运骰动画');
    c.style.setProperty('--el', el.toFixed(3) + 's');

    const diff = Number(f.line) - Number(f.roll);
    const diffStr = diff >= 0 ? ('余量 +' + diff) : ('差值 ' + diff);

    c.innerHTML =
      '<div class="fd-h">' +
        '<span class="fd-k">✦ 命运骰</span>' +
        '<span class="fd-t"></span>' +
        '<span class="fd-meta"><span class="fd-p"></span><span class="fd-d"></span></span>' +
      '</div>' +
      '<div class="fd-r"><span class="fd-w"></span><span class="fd-sep">◆</span><span class="fd-n"></span></div>';

    c.querySelector('.fd-t').textContent = f.title;
    c.querySelector('.fd-p').textContent = f.level + ' ≤' + f.line;
    c.querySelector('.fd-d').textContent = diffStr;
    c.querySelector('.fd-w').textContent = f.reversed ? ('逆流·' + f.res) : f.res;
    const n = c.querySelector('.fd-n');
    n.setAttribute('aria-label', f.roll);
    n.innerHTML = '<b class="fd-s">' + DECOYS.map(x => '<i>' + x + '</i>').join('') + '<i>' + Number(f.roll) + '</i></b>';

    const linkInfo = inferLinkageNote(f);
    if (linkInfo) {
      const lk = doc.createElement('div');
      lk.className = 'fd-link';
      const b = doc.createElement('b');
      b.textContent = linkInfo.tag + '：';
      lk.appendChild(b);
      lk.appendChild(doc.createTextNode(linkInfo.msg));
      c.appendChild(lk);
    }
    return c;
  }

  function elapsedFor(key, settled) {
    let start = seen.get(key);
    if (start === undefined) {
      start = settled ? -1e12 : Date.now();
      seen.set(key, start);
    }
    return Math.min(60, (Date.now() - start) / 1000);
  }

  function buildFallbackBox(prefix, rawText) {
    const d = doc.createElement('div');
    d.className = 'fd-fallback';
    const b = doc.createElement('b');
    b.textContent = prefix;
    d.appendChild(b);
    d.appendChild(doc.createTextNode(String(rawText || '').trim()));
    return d;
  }

  function process(chat, settledBase, fullFallback, dirtyRoots) {
    const occ = {};
    let newestRoll = null;
    let lastMesEl = chat && chat.lastElementChild ? chat.lastElementChild : null;
    while (lastMesEl && !(lastMesEl.classList && lastMesEl.classList.contains('mes'))) {
      lastMesEl = lastMesEl.previousElementSibling;
    }

    function makeRoll(node, f) {
      const mes = mesOf(node);
      const id = mesId(mes);
      const base = id + '|' + [f.title, f.level, f.line, f.roll, f.res].join('|');
      occ[base] = (occ[base] || 0) + 1;
      const key = base + '|' + occ[base];
      const notLast = !!(mes && lastMesEl && mes !== lastMesEl);
      const rec = { mesId: String(id), title: f.title, level: f.level, line: f.line, roll: f.roll, res: f.res, ts: Date.now() };
      try {
        if (!P.__tcRollByMes) P.__tcRollByMes = {};
        if (rec.mesId !== '?') P.__tcRollByMes[rec.mesId] = {
          mesId: rec.mesId, title: f.title, level: f.level,
          line: Number(f.line), roll: Number(f.roll), res: f.res, ts: rec.ts
        };
      } catch (e) {}
      if (!notLast) newestRoll = rec;
      return buildRollCard(f, key, elapsedFor(key, settledBase || notLast));
    }

    const rollRoots = (!fullFallback && dirtyRoots && dirtyRoots.length) ? dirtyRoots : [chat];

    // 1. 处理 <roll>
    rollRoots.forEach(root => {
      if (!root || !root.querySelectorAll) return;
      Array.prototype.slice.call(root.querySelectorAll('roll')).forEach(el => {
        if (!el.isConnected) return;
        const raw = String(el.textContent || '').trim();
        if (!raw) { el.remove(); return; }
        const f = parseRollFields(raw, false);
        const card = f ? makeRoll(el, f) : buildFallbackBox('✦ 命运检定：', raw);
        const par = el.parentElement;
        if (par && par.tagName === 'P' && par.textContent.trim() === raw) par.replaceWith(card);
        else el.replaceWith(card);
      });
    });

    // 2. 备用纯文本兜底（不要依赖 chat.lastElementChild，防止 ST 尾部非 .mes 节点导致漏扫描）
    let scopes;
    if (!fullFallback && dirtyRoots && dirtyRoots.length) {
      scopes = dirtyRoots;
    } else if (fullFallback) {
      const allMes = chat.querySelectorAll('.mes');
      scopes = allMes.length > 30 ? Array.prototype.slice.call(allMes, allMes.length - 30) : [chat];
    } else {
      const tail = [];
      if (lastMesEl) {
        let prev = lastMesEl.previousElementSibling;
        while (prev && !(prev.classList && prev.classList.contains('mes'))) prev = prev.previousElementSibling;
        if (prev) tail.push(prev);
        tail.push(lastMesEl);
      } else if (chat.lastElementChild) {
        tail.push(chat.lastElementChild);
      }
      scopes = tail;
    }
    scopes.forEach(scope => {
      if (!scope || !scope.querySelectorAll) return;
      Array.prototype.slice.call(scope.querySelectorAll('p')).forEach(p => {
        if (!p.isConnected || p.getAttribute('data-fd-done') === '1') return;
        const t = p.textContent.trim();
        if (t.length > 260 || (t.indexOf('|') < 0 && t.indexOf('｜') < 0)) {
          const m = mesOf(p);
          if (m && lastMesEl && m !== lastMesEl) p.setAttribute('data-fd-done', '1');
          return;
        }
        const f = parseRollFields(t, true);
        if (f) p.replaceWith(makeRoll(p, f));
      });
    });

    if (newestRoll) broadcastRoll(newestRoll);
  }

  function onClick(ev) {
    const c = ev.target && ev.target.closest ? ev.target.closest('.fd') : null;
    if (!c) return;
    const key = c.getAttribute('data-k');
    let f;
    try { f = JSON.parse(c.getAttribute('data-f')); } catch (e) { return; }
    if (!f || key === null) return;
    seen.set(key, Date.now());
    c.replaceWith(buildRollCard(f, key, 0));
  }

  const QUIET_MS = 650;
  const MAX_RUNS = 45;
  let obs = null, chatEl = null, tries = 0, timer = null, startTimer = null, history = false, runs = [], dead = false, disposed = false, _rollStreaming = false, _rollPendingAfterStream = false;
  const _boundRollEvents = [];
  const pendingMes = new Set();

  function isRollStreaming() {
    if (_rollStreaming) return true;
    try {
      if (P && (P.isStreaming === true || P.is_send_press === true)) return true;
      const ctx = P && P.SillyTavern && typeof P.SillyTavern.getContext === 'function' ? P.SillyTavern.getContext() : null;
      if (ctx && ctx.isStreaming === true) return true;
      const sp = ctx && ctx.streamingProcessor;
      if (sp && !sp.isFinished && !sp.isStopped) return true;
    } catch (e) {}
    return false;
  }

  function isIgnoredNode(nd) {
    if (!nd || nd.nodeType !== 1) return true;
    const tag = nd.tagName;
    if (tag === 'STYLE' || tag === 'SCRIPT' || tag === 'SVG') return true;
    if (nd.id === 'nj-phone-shell' || nd.id === 'nj-phone-fab' || nd.id === 'nj-neon-sd-fab' ||
        nd.id === 'nj-neon-sd-mask' || nd.id === 'njb-engine-dock' || nd.id === 'njb-engine-panel' ||
        nd.id === 'njb-custom-enc-modal' || nd.id === 'njb-overlay' || nd.id === 'chord-game-dock') return true;
    const cl = nd.classList;
    if (cl && (
      cl.contains('fd') || cl.contains('fd-fallback') || cl.contains('tb') ||
      cl.contains('nj-cinema-chrome') || cl.contains('chord-arch-bar') ||
      cl.contains('mes_buttons') || cl.contains('nj-elysium-wrap') || cl.contains('cb-wrap') ||
      cl.contains('chord-modal-mask') || cl.contains('nj-sd-mask')
    )) return true;
    return false;
  }

  function toast(msg) {
    try { if (P.toastr && P.toastr.warning) P.toastr.warning(msg, '判定卡片'); } catch (e) {}
    try { console.warn('[判定卡片] ' + msg); } catch (e) {}
  }
  function stop(msg) {
    dead = true;
    if (timer) clearTimeout(timer);
    pendingMes.clear();
    if (obs) obs.disconnect();
    toast(msg);
  }
  function flush() {
    timer = null;
    if (dead || !chatEl) return;
    if (isRollStreaming()) {
      _rollPendingAfterStream = true;
      timer = setTimeout(flush, QUIET_MS);
      return;
    }
    _rollPendingAfterStream = false;
    const now = Date.now();
    runs = runs.filter(t => now - t < 60000);
    runs.push(now);
    if (runs.length > MAX_RUNS) { stop('检测到页面被高频重写，卡片动画脚本已自动保护性暂停。'); return; }
    const h = history; history = false;
    const dirty = (!h && pendingMes.size > 0 && pendingMes.size <= 6)
      ? Array.from(pendingMes).filter(m => m && m.isConnected)
      : null;
    pendingMes.clear();
    try { process(chatEl, h, h, dirty); } catch (e) { try { console.error('[判定卡片]', e); } catch (e2) {} }
  }
  function start() {
    if (disposed) return;
    startTimer = null;
    const chat = doc.getElementById('chat');
    if (!chat) { if (tries++ < 120) startTimer = setTimeout(start, 500); return; }
    chatEl = chat;
    obs = new P.MutationObserver(muts => {
      if (isRollStreaming()) {
        _rollPendingAfterStream = true;
        if (!timer) timer = setTimeout(flush, QUIET_MS);
        return;
      }
      let relevant = false, batchMes = 0;
      for (let i = 0; i < muts.length; i++) {
        const added = muts[i].addedNodes;
        for (let j = 0; j < added.length; j++) {
          const nd = added[j];
          if (isIgnoredNode(nd)) continue;
          const isMes = !!(nd.classList && nd.classList.contains('mes'));
          const mes = isMes ? nd : (nd.closest ? nd.closest('.mes') : null);
          if (!mes && !(nd.querySelector && nd.querySelector('.mes, roll'))) continue;
          relevant = true;
          if (isMes) batchMes++;
          if (mes) pendingMes.add(mes);
        }
      }
      if (!relevant) return;
      if (batchMes >= 2) { history = true; pendingMes.clear(); }
      if (timer) clearTimeout(timer);
      timer = setTimeout(flush, QUIET_MS);
    });
    obs.observe(chat, { childList: true, subtree: true });
    chat.addEventListener('click', onClick);
    try { process(chat, true, true); } catch (e) {}
  }
  try {
    const rollApi = {
      registerLinkage,
      unregisterLinkage,
      listLinkages: () => _extLinkages.map(x => x.id),
      registerRollSkin,
      unregisterRollSkin,
      listRollSkins: () => Array.from(_rollSkins.keys()),
      inferLinkageNote
    };
    const hObj = (P.ChordHost && typeof P.ChordHost === 'object') ? P.ChordHost : (P.ChordHost = { __v: 3, _q: [], ready: false, use(fn) { if (typeof fn === 'function') this.ready ? fn(this) : this._q.push(fn); } });
    const pending = Array.isArray(hObj._pendingRoll) ? hObj._pendingRoll.splice(0) : [];
    hObj.roll = rollApi;
    pending.forEach(item => {
      try {
        const fn = rollApi[item[0]];
        if (typeof fn === 'function') fn.apply(null, item[1] || []);
      } catch (e) {}
    });
  } catch (e) {}

  function cleanupRollCard() {
    if (disposed) return;
    disposed = true;
    if (startTimer) { clearTimeout(startTimer); startTimer = null; }
    if (timer) { clearTimeout(timer); timer = null; }
    pendingMes.clear();
    if (obs) { try { obs.disconnect(); } catch (e) {} obs = null; }
    if (chatEl) { try { chatEl.removeEventListener('click', onClick); } catch (e) {} chatEl = null; }
    try {
      const offFn = (typeof eventRemoveListener === 'function') ? eventRemoveListener
        : (P.eventRemoveListener || (P.TavernHelper && P.TavernHelper.eventRemoveListener)
          || (typeof eventOff === 'function' ? eventOff : (P.eventOff || (P.TavernHelper && P.TavernHelper.eventOff))));
      while (_boundRollEvents.length) {
        const item = _boundRollEvents.pop();
        try {
          if (item.handle && typeof item.handle.stop === 'function') item.handle.stop();
          else if (typeof offFn === 'function') offFn(item.ev, item.fn);
        } catch (e) {}
      }
    } catch (e) {}
    if (styleEl && styleEl.parentNode) { try { styleEl.remove(); } catch (e) {} }
    try { window.removeEventListener('pagehide', cleanupRollCard); } catch (e) {}
    try { window.removeEventListener('beforeunload', cleanupRollCard); } catch (e) {}
    try { if (P.__njRollCardCleanup === cleanupRollCard) P.__njRollCardCleanup = null; } catch (e) {}
  }

  function onRollChatChanged() {
    if (disposed) return;
    if (!isOwnCard()) cleanupRollCard();
  }
  try {
    const ev = typeof tavern_events !== 'undefined' ? tavern_events : (P.tavern_events || {});
    if (typeof eventOn === 'function') {
      if (ev.CHAT_CHANGED) {
        const handle = eventOn(ev.CHAT_CHANGED, onRollChatChanged);
        _boundRollEvents.push({ ev: ev.CHAT_CHANGED, fn: onRollChatChanged, handle });
      }
      if (ev.GENERATION_STARTED) {
        const onGenStart = () => { _rollStreaming = true; };
        const handle = eventOn(ev.GENERATION_STARTED, onGenStart);
        _boundRollEvents.push({ ev: ev.GENERATION_STARTED, fn: onGenStart, handle });
      }
      ['GENERATION_ENDED', 'GENERATION_STOPPED', 'CHARACTER_MESSAGE_RENDERED'].forEach(k => {
        if (ev[k]) {
          const onGenEnd = () => {
            _rollStreaming = false;
            if (!disposed && !dead && _rollPendingAfterStream) {
              if (timer) clearTimeout(timer);
              timer = setTimeout(flush, 120);
            }
          };
          const handle = eventOn(ev[k], onGenEnd);
          _boundRollEvents.push({ ev: ev[k], fn: onGenEnd, handle });
        }
      });
    }
  } catch (e) {}

  P.__njRollCardCleanup = cleanupRollCard;
  start();

  try { window.addEventListener('pagehide', cleanupRollCard); } catch (e) {}
  try { window.addEventListener('beforeunload', cleanupRollCard); } catch (e) {}
})();
