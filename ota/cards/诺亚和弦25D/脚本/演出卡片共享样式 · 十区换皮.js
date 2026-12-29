// 演出卡片共享样式 · 十区换皮 · 纸笺色板：卡片样式只注入一次；每条消息按它那一刻所在的大区与回廊状态切换五套克制纸笺色板
(() => {
  const P = (() => {
    try { if (window.top && window.top.document && window.top.document.body) return window.top; } catch (e) {}
    try { if (window.parent && window.parent.document && window.parent.document.body) return window.parent; } catch (e) {}
    return window;
  })();
  const doc = P.document;
  if (!doc) return;
  try { if (typeof P.__njSharedStyleCleanup === 'function') P.__njSharedStyleCleanup({ reload: true }); } catch (e) {}

  // 可配置角色卡白名单与切卡判定（单一真相源，供全卡非战盘脚本共享）
  function removeAllById(d, id) {
    if (!d || !id) return;
    try {
      if (typeof d.querySelectorAll === 'function') {
        const list = d.querySelectorAll('#' + id);
        for (let i = 0; i < list.length; i++) {
          try { list[i].remove(); } catch (e) {}
        }
      }
    } catch (e) {}
    try {
      let n = d.getElementById(id), g = 0;
      while (n && g++ < 10) { n.remove(); n = d.getElementById(id); }
    } catch (e) {}
  }
  const DEFAULT_CARD_NAMES = ['诺亚和弦', '诺亚世界', '诺亚和弦25D', '极乐霓虹界'];
  const cardOwnerCfg = (P.__njCardOwnerConfig && typeof P.__njCardOwnerConfig === 'object')
    ? P.__njCardOwnerConfig
    : (P.__njCardOwnerConfig = { cardNames: DEFAULT_CARD_NAMES.slice() });
  if (!Array.isArray(cardOwnerCfg.cardNames) || !cardOwnerCfg.cardNames.length) {
    cardOwnerCfg.cardNames = DEFAULT_CARD_NAMES.slice();
  }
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
    } catch (e) {}
    if (Array.isArray(cardOwnerCfg.cardNames)) cardOwnerCfg.cardNames.forEach(pushName);
    if (!cardOwnerCfg._explicit) DEFAULT_CARD_NAMES.forEach(pushName);
    return out;
  }
  function setAllowedCardNames(list) {
    const next = [];
    if (Array.isArray(list)) {
      list.forEach(v => {
        const s = String(v || '').trim();
        if (s && next.indexOf(s) < 0) next.push(s);
      });
    }
    cardOwnerCfg._explicit = next.length > 0;
    cardOwnerCfg.cardNames = next.length ? next : DEFAULT_CARD_NAMES.slice();
    return cardOwnerCfg.cardNames.slice();
  }
  function addAllowedCardName(name) {
    const s = String(name || '').trim();
    if (!s) return cardOwnerCfg.cardNames.slice();
    if (cardOwnerCfg.cardNames.indexOf(s) < 0) cardOwnerCfg.cardNames.push(s);
    return cardOwnerCfg.cardNames.slice();
  }
  function isCurrentCardOwned() {
    try {
      const st = P && P.SillyTavern;
      if (!st || typeof st.getContext !== 'function') return true;
      const ctx = st.getContext();
      if (!ctx || typeof ctx !== 'object') return true;
      const names = getAllowedCardNames();
      if (!names.length) return true;
      if (names.some(k => {
        const lk = String(k || '').trim().toLowerCase();
        return lk === '*' || lk === 'all';
      })) return true;
      const candidates = [];
      const ch = (Array.isArray(ctx.characters) && ctx.characterId != null)
        ? ctx.characters[ctx.characterId]
        : ((Array.isArray(P.characters) && P.this_chid != null) ? P.characters[P.this_chid] : null);
      if (ch && ch.name) candidates.push(String(ch.name));
      if (ch && ch.avatar) candidates.push(String(ch.avatar).replace(/\.[^.]+$/, ''));
      if (ctx.name2) candidates.push(String(ctx.name2));
      if (ctx.groupId && Array.isArray(ctx.groups)) {
        const grp = ctx.groups.find(g => g && String(g.id) === String(ctx.groupId));
        if (grp && Array.isArray(grp.members)) {
          grp.members.forEach(m => { if (m) candidates.push(String(m).replace(/\.[^.]+$/, '')); });
        }
      }
      if (!candidates.length) {
        if (('characterId' in ctx || 'characters' in ctx) && ctx.characterId == null && !ctx.groupId) return false;
        return true;
      }
      return candidates.some(cand => {
        const s = String(cand || '').trim();
        if (!s) return false;
        return names.some(k => s === k || s.indexOf(k) >= 0);
      });
    } catch (e) {
      return true;
    }
  }
  P.__njIsCurrentCardOwned = isCurrentCardOwned;
  P.__njGetAllowedCardNames = getAllowedCardNames;
  P.__njSetAllowedCardNames = setAllowedCardNames;
  P.__njRemoveAllById = removeAllById;

  const ID = 'chord-shared-say-css';
  const _czOwnedStyleIds = new Set([ID, 'chord-tag-stream-hide', 'chord-modal-css', 'chord-launcher-css', 'chord-host-ui-css']);
  removeAllById(doc, ID);
  const el = doc.createElement('style');
  el.id = ID;
  doc.head.appendChild(el);
  el.textContent = "/* ===== 诺亚和弦 · 十区换皮演出卡片 · 纸笺色板 ===== */\n#chat .mes{--cz-bg:#FAFBFD;--cz-bg2:#F6F8FB;--cz-ink:#182947;--cz-dim:#4A5B6E;--cz-main:#2B9FD9;--cz-acc:#C5A059;--cz-line:rgba(20,35,60,.18);--cz-tex:none;--cz-ft:\"PingFang SC\",\"Noto Sans SC\",\"Microsoft YaHei\",system-ui,sans-serif;--cz-r:3px;--cz-seal:\"夏\";--cz-prose:inherit;--cz-pmain:var(--SmartThemeQuoteColor);}\n#chat .mes[data-cz][data-cz-light=\"1\"] .mes_text,#chat .mes[data-cz][data-cz-light=\"1\"] .mes_text>p,#chat .mes[data-cz][data-cz-light=\"1\"] .mes_text>ul,#chat .mes[data-cz][data-cz-light=\"1\"] .mes_text>ol{color:var(--cz-prose);}\n.mes_text .custom-cz-card{box-sizing:border-box;position:relative;width:100%;margin:12px 0;padding:12px 14px 16px;overflow:hidden;color:var(--cz-ink);font-family:\"PingFang SC\",\"Noto Sans SC\",\"Microsoft YaHei\",system-ui,sans-serif;line-height:1.55;background-color:var(--cz-bg);background-image:var(--cz-tex);border:1px solid var(--cz-line);border-left:2.5px solid var(--cz-main);border-radius:var(--cz-r);box-shadow:none;}\n.mes_text .custom-cz-card::after{content:var(--cz-seal);position:absolute;right:8px;bottom:6px;font-family:var(--cz-ft);font-size:12px;line-height:1;padding:3px 4px;border:1px solid color-mix(in srgb,var(--cz-acc) 55%,transparent);color:color-mix(in srgb,var(--cz-acc) 85%,transparent);border-radius:2px;opacity:.75;pointer-events:none;}\n\n/* 头像：有图显示图，没图显示名字首字 */\n.mes_text .custom-cz-face,.mes_text .cz-face{position:relative;flex:0 0 38px;width:38px;height:38px;border-radius:50%;overflow:hidden;background:var(--cz-bg2);border:1px solid color-mix(in srgb,var(--cz-main) 55%,transparent);}\n.mes_text .custom-cz-seal,.mes_text .cz-seal{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:1em;height:1.25em;line-height:1.25em;overflow:hidden;white-space:nowrap;text-align:center;font-family:var(--cz-ft);font-size:18px;font-weight:700;color:var(--cz-main);}\n.mes_text .custom-cz-img,.mes_text .cz-img{position:absolute;inset:0;background-size:cover;background-position:top center;background-repeat:no-repeat;border-radius:inherit;overflow:hidden;}\n.mes_text .custom-cz-img>img,.mes_text .cz-img>img{display:block;width:100%;height:100%;max-width:none;object-fit:cover;object-position:top center;border-radius:inherit;margin:0;padding:0;border:0;opacity:0;transition:opacity .12s ease;pointer-events:none;}\n/* 表情差分：方形头部特写（桌面 72px / 手机 60px），悬停与点击放大看清表情 */\n.mes_text .custom-cz-say .custom-cz-face,.mes_text .cz-say .cz-face{flex:0 0 72px;width:72px;height:72px;border-radius:6px;overflow:visible;cursor:pointer;transition:border-color .2s;}\n.mes_text .custom-cz-say .custom-cz-seal,.mes_text .cz-say .cz-seal{font-size:26px;}\n.mes_text .custom-cz-say .custom-cz-img,.mes_text .cz-say .cz-img{border-radius:5px;background-position:center 22%;transition:transform .18s ease,box-shadow .18s ease;transform-origin:left top;}\n.mes_text .custom-cz-say .custom-cz-img>img,.mes_text .cz-say .cz-img>img{object-position:center 22%;}\n.mes_text .custom-cz-banter-body>.custom-cz-say:nth-of-type(even) .custom-cz-img{transform-origin:right top;}\n.mes_text .custom-cz-face-diff .custom-cz-seal,.mes_text .cz-face-diff .cz-seal{visibility:hidden;}\n.mes_text .custom-cz-face-diff .custom-cz-img>img,.mes_text .cz-face-diff .cz-img>img{opacity:1;}\n.mes_text .custom-cz-face-diff,.mes_text .cz-face-diff{cursor:zoom-in;}\n@media (hover:hover){.mes_text .custom-cz-say .custom-cz-face-diff:hover .custom-cz-img{transform:scale(2.05);z-index:30;box-shadow:0 6px 20px rgba(20,35,60,.26);}}\n/* 日常与态度系（v2.2 去外发光、按语义拉开色相不撞色） */\n.mes_text .custom-cz-say[data-mood=\"微笑\"] .custom-cz-face{border-color:rgba(186,146,72,.65);}\n.mes_text .custom-cz-say[data-mood=\"大笑\"],\n.mes_text .custom-cz-say[data-mood=\"得意\"]{--say-line-a:.68;--say-mist-a:.11;}\n.mes_text .custom-cz-say[data-mood=\"大笑\"] .custom-cz-face,\n.mes_text .custom-cz-say[data-mood=\"得意\"] .custom-cz-face{border-color:rgba(197,154,68,.78);}\n.mes_text .custom-cz-say[data-mood=\"疑惑\"] .custom-cz-face{border-color:rgba(43,159,217,.7);}\n.mes_text .custom-cz-say[data-mood=\"凝重\"]{--say-line-a:.74;--say-mist-a:.12;}\n.mes_text .custom-cz-say[data-mood=\"凝重\"] .custom-cz-face{border-color:rgba(76,120,178,.78);}\n/* 亲密暧昧系（v2.2：暖桃粉 / 酒红梅子紫 / 深绯玫瑰红） */\n.mes_text .custom-cz-say[data-mood=\"害羞\"],\n.mes_text .custom-cz-say[data-mood=\"羞恼\"]{--say-rgb:216,112,124;--say-mist-a:.11;}\n.mes_text .custom-cz-say[data-mood=\"害羞\"] .custom-cz-face,\n.mes_text .custom-cz-say[data-mood=\"羞恼\"] .custom-cz-face{border-color:rgba(216,112,124,.78);background:rgba(216,112,124,.07);}\n.mes_text .custom-cz-say[data-mood=\"害羞\"] .custom-cz-name,\n.mes_text .custom-cz-say[data-mood=\"羞恼\"] .custom-cz-name{color:rgb(198,88,102);}\n.mes_text .custom-cz-say[data-mood=\"魅惑\"]{--say-rgb:154,62,136;--say-mist-a:.12;}\n.mes_text .custom-cz-say[data-mood=\"魅惑\"] .custom-cz-face{border-color:rgba(154,62,136,.78);background:rgba(154,62,136,.07);}\n.mes_text .custom-cz-say[data-mood=\"魅惑\"] .custom-cz-name{color:rgb(154,62,136);}\n.mes_text .custom-cz-say[data-mood=\"动情\"],\n.mes_text .custom-cz-say[data-mood=\"失神\"]{--say-rgb:178,40,84;--say-mist-a:.14;--say-line-a:.72;}\n.mes_text .custom-cz-say[data-mood=\"动情\"] .custom-cz-face,\n.mes_text .custom-cz-say[data-mood=\"失神\"] .custom-cz-face{border-color:rgba(178,40,84,.84);background:rgba(178,40,84,.08);}\n#chat .mes.last_mes .mes_text .custom-cz-say[data-mood=\"动情\"] .custom-cz-head,\n#chat .mes.last_mes .mes_text .custom-cz-say[data-mood=\"失神\"] .custom-cz-head{animation:czSayPulse 3.2s ease-in-out infinite;}\n.mes_text .custom-cz-say[data-mood=\"动情\"] .custom-cz-name,\n.mes_text .custom-cz-say[data-mood=\"失神\"] .custom-cz-name{color:rgb(178,40,84);}\n.mes_text .custom-cz-say[data-mood=\"失神\"] .custom-cz-img{filter:contrast(.9) saturate(.92);}\n/* 冲突与极端系（v2.2：正赤红生气 / 琥珀橙惊讶 / 纯中性炭灰嫌厌无语 / 焦黑手撕黑化） */\n.mes_text .custom-cz-say[data-mood=\"生气\"]{--say-rgb:192,46,52;--say-mist-a:.13;--say-line-a:.72;}\n.mes_text .custom-cz-say[data-mood=\"生气\"] .custom-cz-face{border-color:rgba(192,46,52,.82);}\n.mes_text .custom-cz-say[data-mood=\"生气\"] .custom-cz-name{color:rgb(192,46,52);}\n.mes_text .custom-cz-say[data-mood=\"惊讶\"]{--say-rgb:196,120,34;--say-mist-a:.12;}\n.mes_text .custom-cz-say[data-mood=\"惊讶\"] .custom-cz-face{border-color:rgba(196,120,34,.82);animation:czPop .28s ease-out 1;}\n.mes_text .custom-cz-say[data-mood=\"惊讶\"] .custom-cz-name{color:rgb(184,108,24);}\n.mes_text .custom-cz-say[data-mood=\"嫌厌\"],\n.mes_text .custom-cz-say[data-mood=\"无语\"]{--say-rgb:92,94,100;--say-mist-a:.12;}\n.mes_text .custom-cz-say[data-mood=\"嫌厌\"] .custom-cz-face,\n.mes_text .custom-cz-say[data-mood=\"无语\"] .custom-cz-face{border-color:rgba(92,94,100,.68);}\n.mes_text .custom-cz-say[data-mood=\"嫌厌\"] .custom-cz-name,\n.mes_text .custom-cz-say[data-mood=\"无语\"] .custom-cz-name{color:rgb(92,94,100);}\n.mes_text .custom-cz-say[data-mood=\"嫌厌\"] .custom-cz-img,\n.mes_text .custom-cz-say[data-mood=\"无语\"] .custom-cz-img{filter:saturate(.62) contrast(.96);}\n/* 脆弱与伤痛系（v2.2：冷雨灰蓝 / 焦躁橘赭慌张 / 干涸锈赭虚线战损） */\n.mes_text .custom-cz-say[data-mood=\"哀伤\"],\n.mes_text .custom-cz-say[data-mood=\"委屈\"],\n.mes_text .custom-cz-say[data-mood=\"疲惫\"]{--say-rgb:72,116,166;--say-mist-a:.12;}\n.mes_text .custom-cz-say[data-mood=\"哀伤\"] .custom-cz-face,\n.mes_text .custom-cz-say[data-mood=\"委屈\"] .custom-cz-face,\n.mes_text .custom-cz-say[data-mood=\"疲惫\"] .custom-cz-face{border-color:rgba(72,116,166,.72);}\n.mes_text .custom-cz-say[data-mood=\"哀伤\"] .custom-cz-name,\n.mes_text .custom-cz-say[data-mood=\"委屈\"] .custom-cz-name,\n.mes_text .custom-cz-say[data-mood=\"疲惫\"] .custom-cz-name{color:rgb(72,116,166);}\n.mes_text .custom-cz-say[data-mood=\"哀伤\"] .custom-cz-img,\n.mes_text .custom-cz-say[data-mood=\"委屈\"] .custom-cz-img,\n.mes_text .custom-cz-say[data-mood=\"疲惫\"] .custom-cz-img{filter:saturate(.75) brightness(.93);}\n.mes_text .custom-cz-say[data-mood=\"慌张\"]{--say-rgb:192,106,54;--say-mist-a:.12;}\n.mes_text .custom-cz-say[data-mood=\"慌张\"] .custom-cz-face{border-color:rgba(192,106,54,.78);animation:czShake .36s ease-in-out 1;}\n.mes_text .custom-cz-say[data-mood=\"慌张\"] .custom-cz-name{color:rgb(192,106,54);}\n.mes_text .custom-cz-say[data-mood=\"战损\"]{--say-rgb:148,52,46;--say-mist-a:.12;}\n.mes_text .custom-cz-say[data-mood=\"战损\"] .custom-cz-face{border:1.5px dashed rgba(148,52,46,.85);}\n.mes_text .custom-cz-say[data-mood=\"战损\"] .custom-cz-name{color:rgb(148,52,46);}\n/* 暗色大区（霓虹/白银/心魔蚀/残页里镜）及深色主题高对比度心情名色（>=4.5:1） */\n#chat .mes:is([data-cz=\"nihong\"],[data-cz=\"baiyin\"],[data-cz=\"demon\"],[data-cz=\"canye-b\"],[data-cz-dark=\"1\"]) .custom-cz-say[data-mood=\"害羞\"] .custom-cz-name,\n#chat .mes:is([data-cz=\"nihong\"],[data-cz=\"baiyin\"],[data-cz=\"demon\"],[data-cz=\"canye-b\"],[data-cz-dark=\"1\"]) .custom-cz-say[data-mood=\"羞恼\"] .custom-cz-name{color:#FF94A6;}\n#chat .mes:is([data-cz=\"nihong\"],[data-cz=\"baiyin\"],[data-cz=\"demon\"],[data-cz=\"canye-b\"],[data-cz-dark=\"1\"]) .custom-cz-say[data-mood=\"魅惑\"] .custom-cz-name{color:#E892DF;}\n#chat .mes:is([data-cz=\"nihong\"],[data-cz=\"baiyin\"],[data-cz=\"demon\"],[data-cz=\"canye-b\"],[data-cz-dark=\"1\"]) .custom-cz-say[data-mood=\"动情\"] .custom-cz-name,\n#chat .mes:is([data-cz=\"nihong\"],[data-cz=\"baiyin\"],[data-cz=\"demon\"],[data-cz=\"canye-b\"],[data-cz-dark=\"1\"]) .custom-cz-say[data-mood=\"失神\"] .custom-cz-name{color:#FF7A9C;}\n#chat .mes:is([data-cz=\"nihong\"],[data-cz=\"baiyin\"],[data-cz=\"demon\"],[data-cz=\"canye-b\"],[data-cz-dark=\"1\"]) .custom-cz-say[data-mood=\"生气\"] .custom-cz-name{color:#FF7D7D;}\n#chat .mes:is([data-cz=\"nihong\"],[data-cz=\"baiyin\"],[data-cz=\"demon\"],[data-cz=\"canye-b\"],[data-cz-dark=\"1\"]) .custom-cz-say[data-mood=\"惊讶\"] .custom-cz-name{color:#FFB866;}\n#chat .mes:is([data-cz=\"nihong\"],[data-cz=\"baiyin\"],[data-cz=\"demon\"],[data-cz=\"canye-b\"],[data-cz-dark=\"1\"]) .custom-cz-say[data-mood=\"嫌厌\"] .custom-cz-name,\n#chat .mes:is([data-cz=\"nihong\"],[data-cz=\"baiyin\"],[data-cz=\"demon\"],[data-cz=\"canye-b\"],[data-cz-dark=\"1\"]) .custom-cz-say[data-mood=\"无语\"] .custom-cz-name{color:#B8C0CC;}\n#chat .mes:is([data-cz=\"nihong\"],[data-cz=\"baiyin\"],[data-cz=\"demon\"],[data-cz=\"canye-b\"],[data-cz-dark=\"1\"]) .custom-cz-say[data-mood=\"哀伤\"] .custom-cz-name,\n#chat .mes:is([data-cz=\"nihong\"],[data-cz=\"baiyin\"],[data-cz=\"demon\"],[data-cz=\"canye-b\"],[data-cz-dark=\"1\"]) .custom-cz-say[data-mood=\"委屈\"] .custom-cz-name,\n#chat .mes:is([data-cz=\"nihong\"],[data-cz=\"baiyin\"],[data-cz=\"demon\"],[data-cz=\"canye-b\"],[data-cz-dark=\"1\"]) .custom-cz-say[data-mood=\"疲惫\"] .custom-cz-name{color:#8CC2FF;}\n#chat .mes:is([data-cz=\"nihong\"],[data-cz=\"baiyin\"],[data-cz=\"demon\"],[data-cz=\"canye-b\"],[data-cz-dark=\"1\"]) .custom-cz-say[data-mood=\"慌张\"] .custom-cz-name{color:#FFAA70;}\n#chat .mes:is([data-cz=\"nihong\"],[data-cz=\"baiyin\"],[data-cz=\"demon\"],[data-cz=\"canye-b\"],[data-cz-dark=\"1\"]) .custom-cz-say[data-mood=\"战损\"] .custom-cz-name{color:#FF8778;}\n/* 黑化暴走：焦黑手撕残纸 + 右侧暗血红水彩与 SVG 墨点 */\n.mes_text .custom-cz-say[data-mood=\"黑化\"]{margin:10px 0;padding:12px 14px 13px 12px;border-left:none;border-radius:0;color:#F4EFEA;clip-path:polygon(0% 3px,5% 0px,12% 4px,21% 1px,31% 4px,42% 0px,54% 3px,67% 1px,79% 4px,91% 0px,100% 3px,100% calc(100% - 2px),93% 100%,84% calc(100% - 4px),73% calc(100% - 1px),61% calc(100% - 4px),48% 100%,35% calc(100% - 3px),22% calc(100% - 1px),11% calc(100% - 4px),3% 100%,0% calc(100% - 2px));background:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='96' viewBox='0 0 220 96'%3E%3Cg fill='%23070507' fill-opacity='0.72'%3E%3Ccircle cx='146' cy='18' r='2.1'/%3E%3Ccircle cx='164' cy='34' r='1.2'/%3E%3Ccircle cx='188' cy='62' r='2.6'/%3E%3Ccircle cx='172' cy='76' r='1.4'/%3E%3Ccircle cx='204' cy='46' r='1.8'/%3E%3C/g%3E%3C/svg%3E\") no-repeat right center/220px 96px,radial-gradient(ellipse at 86% 56%,rgba(155,27,48,.72) 0%,rgba(112,16,36,.36) 44%,transparent 72%),linear-gradient(180deg,#151116 0%,#0D0A0F 100%);}\n.mes_text .custom-cz-say[data-mood=\"黑化\"] .custom-cz-face{border-color:rgba(184,42,68,.72);background:#09070A;}\n.mes_text .custom-cz-say[data-mood=\"黑化\"] .custom-cz-name{color:#E85D75;}\n.mes_text .custom-cz-say[data-mood=\"黑化\"] .custom-cz-act{color:#C7BEB8;opacity:.82;}\n.mes_text .custom-cz-say[data-mood=\"黑化\"] .custom-cz-line{color:#F4EFEA;}\n.mes_text .custom-cz-say[data-mood] .custom-cz-head{border-bottom-color:rgba(var(--say-rgb),calc(var(--say-line-a,.56) * .45));}\n.mes_text .custom-cz-say[data-mood]:not([data-mood=\"黑化\"]){border-left-color:rgba(var(--say-rgb),var(--say-line-a,.6));background:linear-gradient(var(--say-dir,90deg),rgba(var(--say-rgb),var(--say-mist-a,.12)) 0%,rgba(var(--say-rgb),calc(var(--say-mist-a,.12) * .3)) 42%,transparent 70%);}\n@keyframes czPop{0%{transform:translateY(0);}45%{transform:translateY(-3px);}100%{transform:translateY(0);}}\n@keyframes czShake{0%,100%{transform:translateX(0);}25%{transform:translateX(-2px);}75%{transform:translateX(2px);}}\n@keyframes czSayPulse{0%,100%{opacity:1;}50%{opacity:.58;}}\n@media (prefers-reduced-motion:reduce){.mes_text .custom-cz-say[data-mood=\"动情\"] .custom-cz-head,.mes_text .custom-cz-say[data-mood=\"失神\"] .custom-cz-head,.mes_text .custom-cz-say[data-mood=\"惊讶\"] .custom-cz-face,.mes_text .custom-cz-say[data-mood=\"慌张\"] .custom-cz-face{animation:none;}}\n/* 点击头像放大看清差分弹窗（兼容桌面与手机） */\n#chord-diff-zoom{position:fixed;inset:0;width:100%;height:100dvh;box-sizing:border-box;z-index:99999;display:flex;align-items:center;justify-content:center;padding:calc(16px + env(safe-area-inset-top,0px)) calc(14px + env(safe-area-inset-right,0px)) calc(16px + env(safe-area-inset-bottom,0px)) calc(14px + env(safe-area-inset-left,0px));background:rgba(14,18,28,.82);cursor:zoom-out;overscroll-behavior:contain;}\n#chord-diff-zoom[hidden]{display:none;}\n#chord-diff-zoom .cz-zbox{display:flex;flex-direction:column;align-items:center;gap:10px;padding:14px 16px;border-radius:6px;background:#191C22;border:1px solid rgba(230,233,238,.18);box-shadow:0 10px 28px rgba(0,0,0,.38);max-width:86vw;}\n#chord-diff-zoom .cz-zimg{width:min(280px,74vw);height:min(280px,74vw);border-radius:4px;object-fit:cover;object-position:center 22%;background:#141519;border:1px solid rgba(230,233,238,.12);}\n#chord-diff-zoom .cz-zmeta{display:flex;align-items:center;gap:8px;font-family:\"PingFang SC\",\"Noto Sans SC\",\"Microsoft YaHei\",system-ui,sans-serif;font-size:14px;font-weight:700;color:#E6E9EE;}\n#chord-diff-zoom .cz-zmood{padding:2px 8px;border-radius:2px;font-size:12px;font-weight:600;color:#D49A3E;background:rgba(212,154,62,.14);border:1px solid rgba(212,154,62,.38);}\n#chord-diff-zoom .cz-zmood:empty{display:none;}\n\n/* 台词 */\n.mes_text .custom-cz-say{display:flex;gap:10px;align-items:flex-start;margin:6px 0;padding:6px 10px 6px 8px;border-left:2.5px solid var(--cz-pmain);border-radius:0 var(--cz-r) var(--cz-r) 0;background:linear-gradient(90deg,color-mix(in srgb,var(--cz-pmain) 8%,transparent),transparent 72%);font-family:\"PingFang SC\",\"Noto Sans SC\",\"Microsoft YaHei\",system-ui,sans-serif;}\n.mes_text .custom-cz-say+.custom-cz-say{margin-top:3px;}\n.mes_text .custom-cz-body{flex:1;min-width:0;}\n.mes_text .custom-cz-head{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap;line-height:1.35;}\n.mes_text .custom-cz-name{font-family:var(--cz-ft);font-weight:700;font-size:13.5px;letter-spacing:.04em;color:var(--cz-pmain);}\n.mes_text .custom-cz-act{font-size:12px;color:color-mix(in srgb,currentColor 76%,transparent);}\n#chat .mes[data-cz][data-cz-light=\"1\"] .mes_text .custom-cz-act{color:color-mix(in srgb,var(--cz-prose) 76%,transparent);}\n.mes_text .custom-cz-act:empty{display:none;}\n.mes_text .custom-cz-line{margin-top:2px;font-size:14.5px;line-height:1.7;color:inherit;white-space:pre-wrap;word-break:break-word;}\n#chat .mes[data-cz][data-cz-light=\"1\"] .mes_text .custom-cz-line{color:var(--cz-prose);}\n\n/* 卡片里的台词随当前区纸笺色板着色 */\n.mes_text .custom-cz-card .custom-cz-say{border-left-color:var(--cz-main);background:linear-gradient(90deg,color-mix(in srgb,var(--cz-main) 9%,transparent),transparent 72%);}\n.mes_text .custom-cz-card .custom-cz-name{color:var(--cz-main);}\n.mes_text .custom-cz-card .custom-cz-act{color:var(--cz-dim);}\n.mes_text .custom-cz-card .custom-cz-line{color:var(--cz-ink);}\n/* 主角/玩家台词兜底降级（路线A）：AI偶发违规套<say>时静默去气泡与头像框 */\n.mes_text .custom-cz-say[data-role=\"user\"]{display:block;margin:4px 0;padding:0;border:none;border-radius:0;background:none;}\n.mes_text .custom-cz-say[data-role=\"user\"] .custom-cz-face,.mes_text .custom-cz-say[data-role=\"user\"] .custom-cz-head{display:none;}\n.mes_text .custom-cz-say[data-role=\"user\"] .custom-cz-line{margin-top:0;}\n\n/* 修罗场：弦律对冲卡（十区联动左右分色水雾 + 18° 中线分割） */\n.mes_text .custom-cz-banter{padding:11px 12px 16px;background-image:repeating-linear-gradient(108deg,transparent 0 49.4%,color-mix(in srgb,var(--cz-main) 20%,transparent) 49.4% 49.8%,transparent 49.8% 50.2%,color-mix(in srgb,var(--cz-acc) 20%,transparent) 50.2% 50.6%,transparent 50.6% 100%),var(--cz-tex);}\n.mes_text .custom-cz-banter-head{display:flex;align-items:center;justify-content:center;gap:10px;flex-wrap:wrap;padding-bottom:8px;margin-bottom:6px;border-bottom:1px solid var(--cz-line);font-family:var(--cz-ft);}\n.mes_text .custom-cz-b-a{color:var(--cz-main);font-weight:700;font-size:15px;}\n.mes_text .custom-cz-b-b{color:var(--cz-acc);font-weight:700;font-size:15px;}\n.mes_text .custom-cz-b-x{color:var(--cz-dim);font-size:12px;letter-spacing:.2em;}\n.mes_text .custom-cz-b-topic{flex-basis:100%;text-align:center;font-size:12px;color:var(--cz-dim);}\n.mes_text .custom-cz-b-topic:empty{display:none;}\n.mes_text .custom-cz-banter-body>.custom-cz-say:nth-of-type(odd):not([data-mood]){background:linear-gradient(90deg,color-mix(in srgb,var(--cz-main) 10%,transparent) 0%,transparent 72%);}\n.mes_text .custom-cz-banter-body>.custom-cz-say:nth-of-type(even){--say-dir:270deg;flex-direction:row-reverse;border-left:0;border-right:2.5px solid var(--cz-acc);border-radius:var(--cz-r) 0 0 var(--cz-r);background:linear-gradient(270deg,color-mix(in srgb,var(--cz-acc) 10%,transparent) 0%,transparent 72%);}\n.mes_text .custom-cz-banter-body>.custom-cz-say:nth-of-type(even) .custom-cz-head{flex-direction:row-reverse;}\n.mes_text .custom-cz-banter-body>.custom-cz-say:nth-of-type(even) .custom-cz-body{text-align:right;}\n.mes_text .custom-cz-banter-body>.custom-cz-say:nth-of-type(even) .custom-cz-name{color:var(--cz-acc);}\n.mes_text .custom-cz-banter-body>.custom-cz-say:nth-of-type(even) .custom-cz-face{border-color:color-mix(in srgb,var(--cz-acc) 55%,transparent);}\n.mes_text .custom-cz-banter-body>.custom-cz-say:nth-of-type(even) .custom-cz-seal{color:var(--cz-acc);}\n\n/* 奥义：整行切入，默认展开 */\n.mes_text .custom-cz-ult{display:flex;align-items:center;gap:14px;padding:14px 16px 16px;background-image:var(--cz-tex),linear-gradient(105deg,color-mix(in srgb,var(--cz-main) 14%,var(--cz-bg)) 0%,color-mix(in srgb,var(--cz-main) 5%,var(--cz-bg)) 52%,var(--cz-bg) 52.4%);border-color:var(--cz-line);border-left:2.5px solid var(--cz-main);}\n.mes_text .custom-cz-ult .custom-cz-face{flex:0 0 68px;width:68px;height:68px;}\n.mes_text .custom-cz-ult .custom-cz-seal{font-size:28px;}\n.mes_text .custom-cz-ult-main{flex:1;min-width:0;}\n.mes_text .custom-cz-ult-tag{font-size:11.5px;letter-spacing:.12em;color:var(--cz-dim);}\n.mes_text .custom-cz-ult-skill{margin:2px 0 4px;font-family:var(--cz-ft);font-size:clamp(18px,4.6vw,24px);font-weight:800;line-height:1.25;color:var(--cz-ink);}\n.mes_text .custom-cz-ult-quote{font-size:13.5px;color:var(--cz-acc);}\n.mes_text .custom-cz-ult-dmg{align-self:flex-start;margin-right:22px;padding:2px 9px;border-radius:2px;border:1px solid color-mix(in srgb,var(--cz-acc) 55%,transparent);font-size:12px;font-weight:700;color:var(--cz-acc);white-space:nowrap;}\n.mes_text .custom-cz-ult-dmg:empty{display:none;}\n\n/* 羁绊突破：五小节进度 */\n.mes_text .custom-cz-bond{display:flex;align-items:center;gap:14px;}\n.mes_text .custom-cz-bond .custom-cz-face{flex:0 0 64px;width:64px;height:64px;}\n.mes_text .custom-cz-bond .custom-cz-seal{font-size:26px;}\n.mes_text .custom-cz-bond-main{flex:1;min-width:0;}\n.mes_text .custom-cz-bond-tag{font-size:11.5px;letter-spacing:.12em;color:var(--cz-dim);}\n.mes_text .custom-cz-bond-rank{font-family:var(--cz-ft);font-size:20px;font-weight:800;line-height:1.3;color:var(--cz-main);}\n.mes_text .custom-cz-bond-staff{display:flex;gap:4px;max-width:220px;margin:6px 0 8px;}\n.mes_text .custom-cz-bond-staff i{flex:1;height:4px;border-radius:1px;background:color-mix(in srgb,var(--cz-ink) 14%,transparent);}\n.mes_text .custom-cz-bond-staff i:nth-child(1),\n.mes_text .custom-cz-bond[data-rank*=\"相知\"] .custom-cz-bond-staff i:nth-child(-n+2),\n.mes_text .custom-cz-bond[data-rank*=\"动心\"] .custom-cz-bond-staff i:nth-child(-n+3),\n.mes_text .custom-cz-bond[data-rank*=\"誓约\"] .custom-cz-bond-staff i:nth-child(-n+4),\n.mes_text .custom-cz-bond[data-rank*=\"初拥\"] .custom-cz-bond-staff i,\n.mes_text .custom-cz-bond[data-rank*=\"共生\"] .custom-cz-bond-staff i{background:var(--cz-main);}\n.mes_text .custom-cz-bond-desc{font-size:14px;line-height:1.6;color:var(--cz-ink);}\n.mes_text .custom-cz-bond-vow{margin-top:4px;font-size:12.5px;color:var(--cz-acc);}\n.mes_text .custom-cz-bond-vow::before{content:\"誓 · \";color:var(--cz-dim);}\n.mes_text .custom-cz-bond-vow:empty{display:none;}\n\n/* 乌木签：木纹正面 × 焦黑手撕背面（血红水彩与胶片齿孔暗影） */\n.mes_text .custom-cz-slip{background-image:repeating-linear-gradient(90deg,color-mix(in srgb,var(--cz-ink) 3%,transparent) 0 2px,transparent 2px 7px),var(--cz-tex);}\n.mes_text .custom-cz-slip-head{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap;margin-bottom:6px;}\n.mes_text .custom-cz-slip-play{font-family:var(--cz-ft);font-size:16px;font-weight:800;color:var(--cz-main);}\n.mes_text .custom-cz-slip-act{padding:1px 8px;border:1px solid color-mix(in srgb,var(--cz-acc) 45%,transparent);border-radius:2px;font-size:12px;color:var(--cz-acc);}\n.mes_text .custom-cz-slip-act:empty{display:none;}\n.mes_text .custom-cz-slip-law{margin-bottom:8px;padding:5px 9px;border-left:2.5px solid var(--cz-acc);background:color-mix(in srgb,var(--cz-ink) 5%,transparent);font-size:12.5px;color:var(--cz-dim);}\n.mes_text .custom-cz-slip-law:empty{display:none;}\n.mes_text .custom-cz-k{display:block;margin-bottom:2px;font-size:11px;letter-spacing:.1em;color:var(--cz-dim);}\n.mes_text .custom-cz-v{font-size:14px;line-height:1.6;color:var(--cz-ink);white-space:pre-wrap;}\n.mes_text .custom-cz-slip-meters{display:grid;gap:5px;margin:9px 0 4px;}\n.mes_text .custom-cz-m{display:flex;align-items:center;gap:8px;font-size:11.5px;color:var(--cz-dim);}\n.mes_text .custom-cz-m i{flex:1;height:5px;border-radius:1px;background:linear-gradient(90deg,var(--cz-main) calc(var(--v,0)*1%),color-mix(in srgb,var(--cz-ink) 12%,transparent) 0);}\n.mes_text .custom-cz-m-h i{background:linear-gradient(90deg,var(--cz-acc) calc(var(--v,0)*1%),color-mix(in srgb,var(--cz-ink) 12%,transparent) 0);}\n.mes_text .custom-cz-m b{min-width:2.4em;text-align:right;color:var(--cz-ink);font-variant-numeric:tabular-nums;}\n.mes_text details.custom-cz-slip-back{position:relative;margin-top:9px;padding-top:7px;border-top:1px dashed var(--cz-line);}\n.mes_text details.custom-cz-slip-back[open]{padding:9px 10px 24px;border-top:none;box-shadow:inset 0 0 24px rgba(32,18,16,.28);clip-path:polygon(0% 2px,7% 0px,16% 3px,29% 1px,41% 3px,55% 0px,68% 2px,83% 1px,94% 3px,100% 1px,100% calc(100% - 2px),92% 100%,81% calc(100% - 3px),66% calc(100% - 1px),52% 100%,38% calc(100% - 3px),24% calc(100% - 1px),10% 100%,0% calc(100% - 2px));background:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='90' viewBox='0 0 180 90'%3E%3Cg fill='%239B1B30' fill-opacity='0.45'%3E%3Ccircle cx='138' cy='24' r='2.1'/%3E%3Ccircle cx='152' cy='46' r='1.3'/%3E%3Ccircle cx='164' cy='31' r='1.7'/%3E%3Ccircle cx='144' cy='62' r='2.4'/%3E%3C/g%3E%3C/svg%3E\") no-repeat right 60%/180px 90px,radial-gradient(ellipse at 88% 72%,rgba(155,27,48,.32) 0%,rgba(155,27,48,.12) 48%,transparent 76%),repeating-linear-gradient(90deg,rgba(255,255,255,.10) 0 1px,transparent 1px 28px) left bottom/100% 16px no-repeat,linear-gradient(180deg,rgba(18,15,20,.94),rgba(22,12,18,.98));}\n.mes_text .custom-cz-slip-back summary{cursor:pointer;list-style:none;font-size:12px;color:var(--cz-acc);}\n.mes_text .custom-cz-slip-back summary::-webkit-details-marker{display:none;}\n.mes_text .custom-cz-slip-back summary::before{content:\"▸ \";}\n.mes_text .custom-cz-slip-back[open] summary::before{content:\"▾ \";}\n.mes_text .custom-cz-slip-back ul{display:grid;gap:0;margin:8px 0 0;padding:0;list-style:none;border-top:1px solid rgba(255,255,255,.1);}\n.mes_text .custom-cz-slip-back li{padding:5px 7px;font-size:13px;line-height:1.55;color:#F4EFEA;background:rgba(246,243,237,.08);border-bottom:1px solid rgba(255,255,255,.08);}\n.mes_text .custom-cz-slip-back li:last-child{background:radial-gradient(ellipse at 92% 50%,rgba(155,27,48,.28),transparent 65%),rgba(246,243,237,.08);}\n.mes_text .custom-cz-slip-back li span{display:inline-block;min-width:3em;font-size:11px;font-weight:700;color:#E8A0AE;}\n\n/* 主角人设归档卡（<chord_hero> 纸笺封印折叠卡） */\n.mes_text details.custom-cz-dossier{margin:10px 0;border:1px solid var(--cz-line);border-left:2.5px solid var(--cz-acc);border-radius:var(--cz-r);background:var(--cz-bg);overflow:hidden;}\n.mes_text details.custom-cz-dossier summary{display:flex;align-items:center;gap:8px;cursor:pointer;list-style:none;padding:7px 12px;font-size:12.5px;color:var(--cz-ink);background:linear-gradient(90deg,color-mix(in srgb,var(--cz-main) 8%,transparent),transparent 78%);}\n.mes_text details.custom-cz-dossier summary::-webkit-details-marker{display:none;}\n.mes_text .custom-cz-dossier-seal{padding:1px 6px;font-size:11px;font-weight:800;letter-spacing:.08em;color:var(--cz-acc);border:1px solid color-mix(in srgb,var(--cz-acc) 55%,transparent);border-radius:2px;}\n.mes_text .custom-cz-dossier-title{flex:1;min-width:0;color:var(--cz-dim);}\n.mes_text .custom-cz-dossier-body{padding:10px 12px;border-top:1px solid var(--cz-line);font-size:12.5px;line-height:1.65;color:var(--cz-ink);white-space:pre-wrap;word-break:break-word;}\n\n/* 通关结算：谢幕 */\n.mes_text .custom-cz-loot-head{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding-bottom:8px;margin-bottom:8px;border-bottom:1px solid var(--cz-line);}\n.mes_text .custom-cz-loot-k{font-family:var(--cz-ft);font-size:12px;letter-spacing:.3em;color:var(--cz-dim);}\n.mes_text .custom-cz-loot-play{flex:1;min-width:0;font-family:var(--cz-ft);font-size:16px;font-weight:800;color:var(--cz-main);}\n.mes_text .custom-cz-loot-rank{padding:2px 8px;border:1.5px solid var(--cz-acc);border-radius:2px;font-family:var(--cz-ft);font-size:14px;font-weight:800;color:var(--cz-acc);transform:rotate(-5deg);}\n.mes_text .custom-cz-loot-rank:empty{display:none;}\n.mes_text .custom-cz-loot-list{display:grid;gap:6px;margin:0;}\n.mes_text .custom-cz-loot-list>div{display:flex;gap:10px;align-items:baseline;}\n.mes_text .custom-cz-loot-list dt{flex:0 0 5.5em;font-size:11.5px;color:var(--cz-dim);}\n.mes_text .custom-cz-loot-list dd{margin:0;font-size:13.5px;color:var(--cz-ink);}\n\n/* 折叠块、时辰、变量更新中 */\n.mes_text details.custom-cz-fold{margin:8px 0;overflow:hidden;border:1px solid var(--cz-line);border-left:2.5px solid var(--cz-main);border-radius:var(--cz-r);background:var(--cz-bg2);font-size:.88em;}\n.mes_text .custom-cz-fold summary{cursor:pointer;padding:5px 10px;color:var(--cz-dim);user-select:none;}\n.mes_text .custom-cz-fold pre,.mes_text .custom-cz-fold-body{margin:0;padding:8px 12px;border-top:1px solid var(--cz-line);white-space:pre-wrap;color:var(--cz-dim);font-size:.95em;line-height:1.6;}\n.mes_text .custom-cz-time{margin:8px 0 4px;}\n.mes_text .custom-cz-time span{display:inline-block;padding:1px 9px;border:1px solid color-mix(in srgb,var(--cz-pmain) 40%,transparent);border-radius:2px;font-size:11.5px;color:var(--cz-pmain);letter-spacing:.04em;}\n.mes_text .custom-cz-time span:empty{display:none;}\n.mes_text details.custom-tc-loading-box{width:96%;margin:10px auto;overflow:hidden;border:1px solid var(--cz-line);border-left:2.5px solid var(--cz-main);border-radius:var(--cz-r);background:var(--cz-bg);}\n.mes_text .custom-tc-loading-box summary{position:relative;display:flex;gap:10px;align-items:center;padding:7px 12px;cursor:pointer;list-style:none;}\n.mes_text .custom-tc-loading-badge{font-size:12.5px;font-weight:700;color:var(--cz-main);}\n.mes_text .custom-tc-loading-sub{font-size:11.5px;color:var(--cz-dim);}\n.mes_text .custom-tc-shimmer{position:absolute;left:0;bottom:0;width:30%;height:2px;background:var(--cz-acc);}\n#chat .mes.last_mes .mes_text .custom-tc-shimmer{animation:czLoad 1.4s ease-in-out infinite;}\n#chat .mes.nj-old-mes .custom-cz-say .custom-cz-head,#chat .mes.nj-old-mes .custom-tc-shimmer{animation:none !important;}\n.mes_text .custom-tc-loading-body{padding:8px 12px;white-space:pre-wrap;font-family:monospace;font-size:11px;color:var(--cz-dim);}\n@keyframes czLoad{0%{transform:translateX(-100%)}100%{transform:translateX(334%)}}\n\n/* 命运骰与战斗卡跟着十区纸笺换皮（结果颜色保持不变） */\n#chat .mes[data-cz] .fd,#chat .mes[data-cz] .tb{background-color:var(--cz-bg);background-image:var(--cz-tex);border:1px solid var(--cz-line);border-left:2.5px solid var(--cz-main);border-radius:var(--cz-r);color:var(--cz-ink);box-shadow:none;}\n#chat .mes[data-cz] .fd-k,#chat .mes[data-cz] .tb-k{color:var(--cz-acc);background:color-mix(in srgb,var(--cz-acc) 10%,transparent);border-color:color-mix(in srgb,var(--cz-acc) 38%,transparent);}\n#chat .mes[data-cz] .fd-t,#chat .mes[data-cz] .tb-scene{font-family:var(--cz-ft);color:var(--cz-ink);}\n#chat .mes[data-cz] .fd-sep{color:color-mix(in srgb,var(--cz-acc) 55%,transparent);}\n#chat .mes[data-cz] .tb-u{background:color-mix(in srgb,var(--cz-ink) 4%,transparent);}\n#chat .mes[data-cz] .tb-un,#chat .mes[data-cz] .tb-aw{color:var(--cz-ink);}\n#chat .mes[data-cz] .tb-lab,#chat .mes[data-cz] .tb-ut{color:var(--cz-dim);}\n\n@media (prefers-reduced-motion:no-preference){\n  .mes_text .custom-cz-ult{animation:czUlt .4s ease-out both;}\n  .mes_text .custom-cz-bond{animation:czFade .4s ease-out both;}\n  .mes_text .custom-cz-bond-staff i{transition:background .35s ease-out;}\n}\n@keyframes czUlt{from{opacity:0;transform:translateX(-10px)}to{opacity:1;transform:none}}\n@keyframes czFade{from{opacity:0;transform:translateY(5px)}to{opacity:1;transform:none}}\n@media (max-width:640px){\n  .mes_text .custom-cz-img{filter:none !important;}\n}\n@media (max-width:520px){\n  .mes_text .custom-cz-card{padding:10px 10px 18px;margin:10px 0;max-width:100%;overflow-wrap:anywhere;}\n  .mes_text .custom-cz-say{gap:8px;padding:6px 8px 6px 7px;}\n  .mes_text .custom-cz-say .custom-cz-face{flex:0 0 54px;width:54px;height:54px;border-radius:5px;}\n  .mes_text .custom-cz-say .custom-cz-img{border-radius:4px;}\n  .mes_text .custom-cz-say .custom-cz-seal{font-size:20px;}\n  .mes_text .custom-cz-line{font-size:13.5px;line-height:1.65;overflow-wrap:anywhere;}\n  .mes_text .custom-cz-banter{padding:9px 9px 18px;}\n  .mes_text .custom-cz-ult{gap:10px;padding:11px 11px 18px;flex-wrap:wrap;}\n  .mes_text .custom-cz-ult .custom-cz-face{flex:0 0 52px;width:52px;height:52px;}\n  .mes_text .custom-cz-bond{gap:10px;align-items:flex-start;}\n  .mes_text .custom-cz-bond .custom-cz-face{flex:0 0 50px;width:50px;height:50px;}\n  .mes_text .custom-cz-ult-dmg{margin-right:0;}\n  .mes_text .custom-cz-loot-list>div{flex-wrap:wrap;gap:4px 8px;}\n  .mes_text .custom-cz-loot-list dt{flex:0 0 4.8em;}\n  .mes_text .custom-cz-loot-list dd{flex:1 1 160px;min-width:0;overflow-wrap:anywhere;}\n  .mes_text .custom-cz-slip-back[open]{padding:8px 8px 22px;}\n  .mes_text details.custom-tc-loading-box{width:100%;}\n}\n";
  var CZ_PAL = {"custom": {"prose": "#222934", "pm": "#556478", "pmD": "#94A7C0", "feel": "素笺 · 自定世界", "bg": "#F7F8FA", "bg2": "#EFF2F6", "ink": "#1F2630", "dim": "#5A6575", "main": "#556478", "acc": "#9C8458", "line": "rgba(31,38,48,.18)", "ft": "sans", "r": "3px", "seal": "界", "tex": "none"}, "qianxia": {"prose": "#182947", "pm": "#2B9FD9", "pmD": "#56B9EC", "feel": "晴空纸 · 放学后的海", "bg": "#FAFBFD", "bg2": "#F6F8FB", "ink": "#182947", "dim": "#4A5B6E", "main": "#2B9FD9", "acc": "#C5A059", "line": "rgba(20,35,60,.18)", "ft": "sans", "r": "3px", "seal": "夏", "tex": "radial-gradient(ellipse at 100% 0%,rgba(43,159,217,.07) 0%,transparent 55%),repeating-linear-gradient(0deg,transparent 0 29px,rgba(20,35,60,.025) 29px 30px)"}, "cangming": {"prose": "#122E38", "pm": "#1F8B89", "pmD": "#4DB8B5", "feel": "晴空纸 · 深海水都", "bg": "#F3F8F9", "bg2": "#EBF4F6", "ink": "#122E38", "dim": "#466570", "main": "#1F8B89", "acc": "#C58A59", "line": "rgba(18,46,56,.18)", "bgD": "#E3EEF1", "bg2D": "#D8E7EC", "ft": "sans", "r": "3px", "seal": "溟", "tex": "radial-gradient(ellipse at 25% 15%,rgba(31,139,137,.08),transparent 45%),repeating-linear-gradient(170deg,transparent 0 22px,rgba(18,46,56,.024) 22px 23px)"}, "huangjin": {"prose": "#332412", "pm": "#8C5E22", "pmD": "#D4A259", "feel": "羊皮卷 · 沙金巴扎", "bg": "#F9F3E6", "bg2": "#F4ECDC", "ink": "#332412", "dim": "#6C563B", "main": "#8C5E22", "acc": "#C9922E", "line": "rgba(74,49,20,.22)", "ft": "serif", "r": "2px", "seal": "金", "tex": "repeating-linear-gradient(45deg,rgba(140,94,34,.025) 0 1px,transparent 1px 18px)"}, "fenghua": {"prose": "#2B3321", "pm": "#527A3E", "pmD": "#8CC06F", "feel": "羊皮卷 · 青苔绿洲", "bg": "#F4F2E6", "bg2": "#ECE9DA", "ink": "#2B3321", "dim": "#5E6850", "main": "#527A3E", "acc": "#B89342", "line": "rgba(43,51,33,.20)", "ft": "serif", "r": "2px", "seal": "风", "tex": "repeating-linear-gradient(90deg,transparent 0 36px,rgba(82,122,62,.03) 36px 37px)"}, "hupo": {"prose": "#362511", "pm": "#A86416", "pmD": "#E09A48", "feel": "羊皮卷 · 地心琥珀", "bg": "#F8F0E0", "bg2": "#F1E5CE", "ink": "#362511", "dim": "#735A39", "main": "#A86416", "acc": "#3C7C6B", "line": "rgba(74,49,20,.22)", "ft": "serif", "r": "2px", "seal": "珀", "tex": "radial-gradient(ellipse at 30% 0%,rgba(168,100,22,.08),transparent 55%),repeating-linear-gradient(60deg,rgba(168,100,22,.025) 0 1px,transparent 1px 18px)"}, "suishi": {"prose": "#1E2E2B", "pm": "#3C7C6B", "pmD": "#6AB8A3", "feel": "宣纸 · 水墨长卷", "bg": "#F5F8F3", "bg2": "#EEF2EC", "ink": "#1E2E2B", "dim": "#50645E", "main": "#3C7C6B", "acc": "#B83B3B", "line": "rgba(30,68,62,.20)", "ft": "kai", "r": "2px", "seal": "岁", "tex": "radial-gradient(ellipse at 12% 10%,rgba(60,124,107,.07) 0%,transparent 50%),repeating-linear-gradient(90deg,rgba(30,68,62,.022) 0 1px,transparent 1px 28px)"}, "gaotian": {"prose": "#2E1F1D", "pm": "#B83B3B", "pmD": "#E07A7A", "pmN": "#6A4C93", "pmDN": "#B59AE0", "feel": "宣纸 · 朱门和纸", "bg": "#F7F4EE", "bg2": "#EFEAE1", "ink": "#2E1F1D", "dim": "#6B5652", "main": "#B83B3B", "acc": "#8C6A3E", "mainN": "#6A4C93", "accN": "#B86B2E", "line": "rgba(68,36,32,.20)", "ft": "serif", "r": "2px", "seal": "神", "tex": "repeating-linear-gradient(90deg,rgba(140,106,62,.026) 0 1px,transparent 1px 24px),radial-gradient(ellipse at 100% 0%,rgba(184,59,59,.06),transparent 52%)"}, "yongmu": {"prose": "#272236", "pm": "#6A55A8", "pmD": "#A894E6", "feel": "宣纸 · 雨后绣球", "bg": "#F3F1F7", "bg2": "#EAE6F1", "ink": "#272236", "dim": "#5E5673", "main": "#6A55A8", "acc": "#4C858C", "line": "rgba(39,34,54,.20)", "ft": "serif", "r": "2px", "seal": "暮", "tex": "repeating-linear-gradient(105deg,transparent 0 18px,rgba(106,85,168,.035) 18px 19px)"}, "jushen": {"prose": "#1E2E34", "pm": "#3B7387", "pmD": "#72B3C9", "feel": "宣纸 · 雪见温泉", "bg": "#F3F6F5", "bg2": "#EAF0EE", "ink": "#1E2E34", "dim": "#51666E", "main": "#3B7387", "acc": "#B8523B", "line": "rgba(30,46,52,.19)", "ft": "serif", "r": "2px", "seal": "汤", "tex": "repeating-linear-gradient(90deg,rgba(59,115,135,.024) 0 1px,transparent 1px 26px)"}, "nihong": {"prose": "#232A36", "pm": "#2D8A78", "pmD": "#4CC9B0", "feel": "暗匣 · 雨夜终端", "bg": "#191C22", "bg2": "#141519", "ink": "#E6E9EE", "dim": "#9BA5B6", "main": "#4CC9B0", "acc": "#D49A3E", "line": "rgba(230,233,238,.18)", "ft": "sans", "r": "0px", "seal": "虹", "tex": "repeating-linear-gradient(0deg,rgba(255,255,255,.025) 0 1px,transparent 1px 24px),repeating-linear-gradient(90deg,rgba(255,255,255,.025) 0 1px,transparent 1px 24px)"}, "baiyin": {"prose": "#23272F", "pm": "#4A5D75", "pmD": "#8FA8C8", "feel": "暗匣 · 迷宫公会", "bg": "#1C1F26", "bg2": "#16181E", "ink": "#E8ECF2", "dim": "#9AA3B2", "main": "#8FA8C8", "acc": "#C97A4B", "line": "rgba(232,236,242,.18)", "ft": "sans", "r": "2px", "seal": "银", "tex": "repeating-linear-gradient(0deg,rgba(255,255,255,.022) 0 1px,transparent 1px 22px)"}, "canye": {"prose": "#1A171A", "pm": "#8F1D38", "pmD": "#EC7290", "feel": "残纸 · 暗童话书页", "bg": "#E5DED6", "bg2": "#DCD4CA", "ink": "#1A171A", "dim": "#524B50", "main": "#8F1D38", "acc": "#6E5B4B", "line": "rgba(26,23,26,.24)", "ft": "serif", "r": "0px", "seal": "页", "tex": "radial-gradient(ellipse 36% 32% at 94% 92%,rgba(143,29,56,.12) 0%,transparent 70%),repeating-linear-gradient(0deg,rgba(26,23,26,.024) 0 1px,transparent 1px 24px)", "feelA": "糖霜 · 粉金绘本晴页", "bgA": "#FDF7F2", "bg2A": "#F7ECE4", "inkA": "#3B292D", "dimA": "#7C6066", "mainA": "#D96E8E", "accA": "#C99A4E", "lineA": "rgba(201,154,78,.28)", "proseA": "#352424", "pmA": "#C85A7C", "pmDA": "#E88AA8", "sealA": "糖", "rA": "6px", "ftA": "sans", "texA": "radial-gradient(ellipse 46% 36% at 92% 8%,rgba(217,110,142,.12) 0%,transparent 68%),repeating-linear-gradient(0deg,rgba(201,154,78,.045) 0 1px,transparent 1px 24px)", "feelB": "残章 · 剪纸血墨剧场", "bgB": "#1D1418", "bg2B": "#140E11", "inkB": "#F2E7EA", "dimB": "#BCA4AC", "mainB": "#C93D60", "accB": "#B58A4A", "lineB": "rgba(201,61,96,.36)", "pmB": "#E05A7A", "pmD": "#EC7290", "pmDB": "#EC7290", "sealB": "页", "rB": "0px", "ftB": "serif", "texB": "radial-gradient(ellipse 46% 38% at 90% 90%,rgba(143,29,56,.26) 0%,transparent 70%),repeating-linear-gradient(125deg,rgba(242,231,234,.035) 0 1px,transparent 1px 18px)"}, "feiyue": {"prose": "#24161A", "pm": "#9B233E", "pmD": "#E06C88", "feel": "残纸 · 绯金舞会", "bg": "#EAE1DE", "bg2": "#E0D5D1", "ink": "#24161A", "dim": "#634D53", "main": "#9B233E", "acc": "#9C7838", "line": "rgba(36,22,26,.22)", "ft": "serif", "r": "2px", "seal": "月", "tex": "radial-gradient(ellipse at 50% -10%,rgba(155,35,62,.10),transparent 62%),repeating-linear-gradient(90deg,rgba(156,120,56,.03) 0 1px,transparent 1px 22px)"}, "corridor": {"prose": "#1A171A", "pm": "#8F1D38", "pmD": "#D97088", "pm1": "#6B626A", "pmD1": "#ACA3AB", "feel": "残纸 · 褪色的舞台", "bg": "#E5DED6", "bg2": "#CEC6BE", "ink": "#1A171A", "dim": "#524B50", "main": "#8F1D38", "main1": "#6B626A", "acc": "#A61C3C", "line": "rgba(26,23,26,.24)", "ft": "serif", "r": "0px", "seal": "象", "tex": "radial-gradient(ellipse 38% 36% at 94% 92%,rgba(143,29,56,.14) 0%,transparent 72%),radial-gradient(ellipse 30% 24% at 4% 4%,rgba(24,19,24,.12) 0%,transparent 70%)"}, "demon": {"prose": "#2A1622", "pm": "#8F1D38", "pmD": "#F07A94", "feel": "残纸 · 心魔蚀", "bg": "#22191E", "bg2": "#181216", "ink": "#F2EBE6", "dim": "#B5A5A8", "main": "#C94A65", "acc": "#D49A5A", "line": "rgba(242,235,230,.20)", "ft": "serif", "r": "0px", "seal": "魔", "tex": "radial-gradient(ellipse at 86% 50%,rgba(201,74,101,.16),transparent 68%),repeating-linear-gradient(90deg,rgba(255,255,255,.025) 0 1px,transparent 1px 18px)"}};
  var CZ_FONT = {"sans": "\"PingFang SC\",\"Noto Sans SC\",\"Microsoft YaHei\",system-ui,sans-serif", "serif": "\"Noto Serif SC\",\"Source Han Serif SC\",\"Songti SC\",\"STSong\",\"SimSun\",serif", "kai": "\"KaiTi\",\"STKaiti\",\"Kaiti SC\",\"Noto Serif SC\",serif", "mono": "\"Consolas\",\"JetBrains Mono\",\"Microsoft YaHei\",monospace"};
  var CZ_DIST = {"千夏学园": "qianxia", "高天神原": "gaotian", "岁时画境": "suishi", "黄金蜃楼": "huangjin", "黄金蜃楼集风化绿洲": "fenghua", "白银迷宫": "baiyin", "琉璃绘本庭": "canye", "残页黑森林": "canye", "绯月魔宴": "feiyue", "沧溟珊瑚": "cangming", "极乐霓虹": "nihong", "地心琥珀": "hupo", "巨神汤屋": "jushen"};
  var CZ_DIST_LEGACY = Object.freeze({"永暮紫阳": "yongmu"});
  var CZ_ROSTER = {"早濑优香": "qianxia", "生盐诺亚": "qianxia", "明星日鞠": "qianxia", "圣园未花": "qianxia", "百合园圣娅": "qianxia", "蕾缪安": "qianxia", "空崎阳奈": "qianxia", "天雨亚子": "qianxia", "下江小春": "qianxia", "白洲梓": "qianxia", "秤亚津子": "qianxia", "迷迭香": "qianxia", "天童爱丽丝": "qianxia", "天童凯伊": "qianxia", "七海千秋": "qianxia", "佐仓双叶": "qianxia", "娑娜": "qianxia", "篠泽广": "qianxia", "艾莲·乔": "qianxia", "蕾缪乐": "qianxia", "阿罗娜": "qianxia", "普拉娜": "qianxia", "金克丝": "qianxia", "涅音梦": "qianxia", "珀儿诺": "qianxia", "2B": "qianxia", "2P": "qianxia", "拉毗": "qianxia", "埃癸斯": "qianxia", "缪尔赛思": "qianxia", "普瑞塞斯": "qianxia", "赛尔提·史特路尔森": "qianxia", "时崎狂三": "qianxia", "奈亚子": "qianxia", "弗兰肯斯坦": "qianxia", "憎恶女王": "canye", "少司缘": "suishi", "符玄": "suishi", "年": "suishi", "符华": "suishi", "黍": "suishi", "夕": "suishi", "龙华妃咲": "suishi", "西施": "suishi", "令": "suishi", "洛蒂娅": "suishi", "甘雨": "suishi", "闲云": "suishi", "杨贵妃": "suishi", "莉莉娅": "suishi", "纸舞": "suishi", "公孙离": "suishi", "纸新娘莫琪": "suishi", "纸鸢": "suishi", "琪亚娜·卡斯兰娜": "jushen", "布洛妮娅·扎伊切克": "jushen", "高垣枫": "jushen", "露科亚": "jushen", "希瓦娜": "jushen", "伊吹童子": "jushen", "少名针妙丸": "jushen", "朱菜": "jushen", "米亚": "jushen", "迪安娜": "jushen", "艾尔玛": "jushen", "玛德琳": "jushen", "坏德琳": "jushen", "霞龙娘": "jushen", "申鹤": "jushen", "优菈": "jushen", "斯卡哈": "jushen", "阿狸": "nihong", "初音未来": "nihong", "BB": "nihong", "简·杜": "nihong", "伊芙琳": "nihong", "阿尔图罗": "nihong", "浅仓透": "nihong", "樋口圆香": "nihong", "黛冬优子": "nihong", "露西娜·库希纳达": "nihong", "丽贝卡": "nihong", "玛奇玛": "nihong", "黑天鹅": "nihong", "花火": "nihong", "火花": "nihong", "溶解莉莉丝": "nihong", "企鹅莉莉丝": "nihong", "多佩尔": "nihong", "蕾塞": "nihong", "菈妮": "canye", "美游·艾德费尔特": "canye", "城崎诺亚": "canye", "樱羽艾玛": "canye", "二阶堂希罗": "canye", "冰上梅露露": "canye", "橘雪莉": "canye", "夏目安安": "canye", "月代雪": "canye", "水银灯": "canye", "久远寺有珠": "canye", "塞拉之虫惑魔": "canye", "芙莉西亚之虫惑魔": "canye", "奈潘塞斯": "canye", "佩特拉": "canye", "格温": "canye", "奥莉安娜": "canye", "贝优妮塔": "canye", "爱丽丝·利德尔": "canye", "小红帽雇佣兵": "canye", "红心皇后": "canye", "法普塔": "canye", "艾尔温": "canye", "阿比盖尔·威廉姆斯": "canye", "恐怖美术馆Ib": "canye", "绝望骑士": "canye", "斯卡蒂": "cangming", "朵莉亚": "cangming", "娜美": "cangming", "提亚马特": "cangming", "杀生院祈荒": "cangming", "歌蕾蒂娅": "cangming", "葛饰北斋": "cangming", "坎蕾拉": "cangming", "腓特烈大帝": "cangming", "梅洛": "cangming", "净化者": "cangming", "观察者": "cangming", "水月": "cangming", "露希雅": "cangming", "塞莱斯蒂": "cangming", "安洁拉": "cangming", "浊心斯卡蒂": "cangming", "拉比丽斯": "baiyin", "堂吉诃德": "baiyin", "莱娜": "nihong", "托尔": "baiyin", "苏": "baiyin", "玛露希尔": "baiyin", "法琳·图登": "baiyin", "焰": "baiyin", "索留香·黛隆": "baiyin", "布丁史莱姆娘": "baiyin", "浮士德": "baiyin", "安吉拉": "baiyin", "罗佳": "baiyin", "米塔": "nihong", "静默猎手": "baiyin", "米莉姆": "baiyin", "克洛伊": "baiyin", "拉克涅拉": "baiyin", "风见幽香": "baiyin", "婕拉": "baiyin", "伊莉丝": "baiyin", "辰砂": "baiyin", "白织": "baiyin", "戈耳工": "baiyin", "黑谷山女": "baiyin", "南极石": "baiyin", "玛尔塔": "baiyin", "瓦尔基": "baiyin", "伊格妮斯": "baiyin", "古明地恋": "baiyin", "古明地恋_觉醒": "baiyin", "古明地觉": "baiyin", "甜冷美后": "baiyin", "卡蜜拉": "nihong", "阿尔劳涅": "baiyin", "芙莉莲": "baiyin", "希尔菲": "baiyin", "帕皮": "baiyin", "卡提希娅": "baiyin", "摩根": "feiyue", "雨之魔女梣": "feiyue", "芭万·希": "feiyue", "阿蕾奇诺": "feiyue", "雅儿贝德": "feiyue", "莫甘娜": "feiyue", "爱尔奎特": "feiyue", "姬丝秀忒": "feiyue", "夏提雅·布拉德弗伦": "feiyue", "梅露辛": "feiyue", "莫莉卡·安斯兰特": "feiyue", "速水奏": "nihong", "神崎兰子": "feiyue", "索菲·特瓦伊莱特": "feiyue", "希儿·芙乐艾": "feiyue", "莫莉安": "feiyue", "玛利亚女士": "feiyue", "梦境人偶": "feiyue", "希尔薇": "feiyue", "幽灵姬": "feiyue", "博丽灵梦": "gaotian", "八云紫": "gaotian", "秦心": "gaotian", "狐坂若藻": "gaotian", "玉藻前": "gaotian", "酒吞童子": "gaotian", "八重神子": "gaotian", "封兽鵺": "gaotian", "白鬼院凛凛蝶": "gaotian", "赤蛮奇": "gaotian", "阿香": "gaotian", "鬼人正邪": "gaotian", "东雪莲": "nihong", "不知火": "gaotian", "青行灯": "gaotian", "西行寺幽幽子": "gaotian", "阎魔爱": "gaotian", "多多良小伞": "gaotian", "驹姬": "gaotian", "散华礼弥": "gaotian", "伊什塔尔": "huangjin", "尼托克丽丝": "huangjin", "伊蕾娜": "huangjin", "陆八魔阿露": "huangjin", "赫萝": "huangjin", "妮露": "huangjin", "示巴女王": "huangjin", "拉姆蕾萨尔": "huangjin", "迦摩": "huangjin", "莉莉丝兽": "huangjin", "阿努比丝": "huangjin", "一之濑志希": "huangjin", "坎蒂丝": "huangjin", "克娄巴特拉": "huangjin", "赛米拉米斯": "huangjin", "凝光": "huangjin", "C.C": "huangjin", "纳西妲": "huangjin", "爱莉希雅": "huangjin", "阿波尼亚": "huangjin", "鹿目圆": "canye", "桃乐丝": "huangjin", "灭世王女 Key": "qianxia", "食蜂操祈": "qianxia", "江之岛盾子": "qianxia", "御坂美琴": "qianxia", "凯尔希": "qianxia", "阿米娅": "qianxia", "白井黑子": "qianxia", "星野爱": "qianxia", "银狼": "qianxia", "陈": "qianxia", "岛风": "qianxia", "妮可": "qianxia", "梅比乌斯": "qianxia", "爱清枫香": "qianxia", "惠惠": "qianxia", "涂山苏苏": "qianxia", "橘光": "qianxia", "橘望": "qianxia", "康娜卡姆依": "qianxia", "艾蕾什基伽尔": "qianxia", "东风谷早苗": "qianxia", "十六夜咲夜": "qianxia", "雾雨魔理沙": "qianxia", "高扬斯卡娅": "qianxia", "栗村明": "qianxia", "一方通行": "qianxia", "最终之作": "qianxia", "Mon3tr": "qianxia", "桐藤渚": "qianxia", "重音Teto": "nihong", "乱破小夜丸": "nihong", "卡芙卡": "nihong", "吉尔·斯汀雷": "nihong", "四宫辉夜": "nihong", "安冬妮娜": "nihong", "星街彗星": "nihong", "星见雅": "nihong", "椎名真由理": "nihong", "洛天依": "nihong", "流萤": "nihong", "牧濑红莉栖": "nihong", "知更鸟": "nihong", "翡翠": "nihong", "耀嘉音": "nihong", "超绝最可爱天使酱": "nihong", "阿卡丽": "nihong", "七草羽月": "nihong", "伊地知星歌": "nihong", "伊地知虹夏": "nihong", "可露凯": "nihong", "后藤一里": "nihong", "喜多郁代": "nihong", "山田凉": "nihong", "帕南·帕尔默": "nihong", "星野露比": "nihong", "柏妮思·怀特": "nihong", "格蕾丝·霍华德": "nihong", "齐藤美弥子": "nihong", "三角初华": "nihong", "丰川祥子": "nihong", "千早爱音": "nihong", "夏洛蒂": "nihong", "姬海棠果": "nihong", "射命丸文": "nihong", "德克萨斯": "nihong", "托帕": "nihong", "拉普兰德": "nihong", "早坂爱": "nihong", "桃喰绮罗莉": "nihong", "若叶睦": "nihong", "蛇喰梦子": "nihong", "长崎爽世": "nihong", "井芹仁菜": "nihong", "兔田佩克拉": "nihong", "卡莎": "nihong", "多萝西·黑兹": "nihong", "娜塔莎": "nihong", "帕瓦": "nihong", "河原木桃香": "nihong", "芙宁娜": "nihong", "芹泽朝日": "nihong", "萨勒芬妮": "nihong", "镜音铃": "nihong", "久岐忍": "gaotian", "久田泉奈": "gaotian", "九条裟罗": "gaotian", "信浓": "gaotian", "八云蓝": "gaotian", "八坂神奈子": "gaotian", "八意永琳": "gaotian", "冲田总司": "gaotian", "加贺": "gaotian", "勇美枫": "gaotian", "千织": "gaotian", "千鸟满": "gaotian", "和乐千世": "gaotian", "四季映姬·亚玛萨那度": "gaotian", "堕姬": "gaotian", "天地妮娅": "gaotian", "天照": "gaotian", "宫本武藏": "gaotian", "宵宫": "gaotian", "小野冢小町": "gaotian", "彼岸花": "gaotian", "星熊勇仪": "gaotian", "月城柳": "gaotian", "朝比奈菲娜": "gaotian", "桑上果穗": "gaotian", "桔梗": "gaotian", "橙": "gaotian", "武藏": "gaotian", "水羽三森": "gaotian", "河和静子": "gaotian", "泄矢诹访子": "gaotian", "清少纳言": "gaotian", "源赖光": "gaotian", "珊瑚宫心海": "gaotian", "甘露寺蜜璃": "gaotian", "神里绫华": "gaotian", "紧那罗": "gaotian", "紫式部": "gaotian", "纺木椿": "gaotian", "缘结神": "gaotian", "蓬莱山辉夜": "gaotian", "藤原妹红": "gaotian", "蝴蝶忍": "gaotian", "赤城": "gaotian", "铃仙·优昙华院·因幡": "gaotian", "铃彦姬": "gaotian", "铃鹿御前": "gaotian", "雪女及川冰丽": "gaotian", "雷电将军": "gaotian", "魂魄妖梦": "gaotian", "黄泉": "gaotian", "犬走椛": "gaotian", "摩多罗隐岐奈": "gaotian", "稀神探女": "gaotian", "纯狐": "gaotian", "饕餮尤魔": "gaotian", "东乡美森": "canye", "人鱼公主": "canye", "伊莉雅斯菲尔": "canye", "佐仓杏子": "canye", "克洛伊·冯·爱因兹贝伦": "canye", "圣女贞德": "canye", "大灰狼": "canye", "大道寺知世": "canye", "姬河小雪": "canye", "巴麻美": "canye", "愤怒侍从": "canye", "晓美焰": "canye", "木之本樱": "canye", "柊舞缇娜": "canye", "柴郡猫": "canye", "格蕾特": "canye", "水神小夜": "canye", "灰姑娘·辛德瑞拉": "canye", "焦化少女": "canye", "玛丽": "canye", "疯帽匠": "canye", "白雪公主·斯诺": "canye", "百江渚": "canye", "真红": "canye", "童谣": "canye", "结城友奈": "canye", "美树沙耶香": "canye", "翠星石": "canye", "花衣魔笛手·哈梅尔": "canye", "荆棘睡美人·奥罗拉": "canye", "莉普尔": "canye", "菲特·泰斯特罗莎": "canye", "贪婪国王": "canye", "长发公主·乐佩": "canye", "阿良河琪舞": "canye", "雪华绮晶": "canye", "高町奈叶": "canye", "天城三红": "canye", "虚无弄臣": "canye"};
  try { P.__njCharZone = CZ_ROSTER; } catch (e) {}
  var CZ_CRACK = "linear-gradient(115deg,transparent 47%,rgba(236,232,244,.16) 48%,transparent 49%),linear-gradient(60deg,transparent 62%,rgba(236,232,244,.10) 63%,transparent 64%)";
  var CZ_NOISE = "repeating-linear-gradient(90deg,rgba(255,255,255,.035) 0 1px,transparent 1px 3px)";
  const CANYE_STYLE_ID = 'chord-canye-dual-css';
  _czOwnedStyleIds.add(CANYE_STYLE_ID);
  removeAllById(doc, CANYE_STYLE_ID);
  const _canyeStyleEl = doc.createElement('style');
  _canyeStyleEl.id = CANYE_STYLE_ID;
  doc.head.appendChild(_canyeStyleEl);
  _canyeStyleEl.textContent = [
    '#chat .mes[data-cz="canye-a"]{--cz-bg:#FDF7F2;--cz-bg2:#F7ECE4;--cz-ink:#3B292D;--cz-dim:#7C6066;--cz-main:#D96E8E;--cz-acc:#C99A4E;--cz-line:rgba(201,154,78,.28);--cz-pmain:#C85A7C;--cz-r:6px;--cz-seal:"糖";--cz-ft:"PingFang SC","Noto Sans SC","Microsoft YaHei",system-ui,sans-serif;--cz-tex:radial-gradient(ellipse 46% 36% at 92% 8%,rgba(217,110,142,.12) 0%,transparent 68%),repeating-linear-gradient(0deg,rgba(201,154,78,.045) 0 1px,transparent 1px 24px);--cz-side-edge:#D7A86A;--cz-er-ring:rgba(217,110,142,.24);--cz-er-tint:rgba(255,235,214,.08);}',
    '#chat .mes[data-cz="canye-b"]{--cz-bg:#1D1418;--cz-bg2:#140E11;--cz-ink:#F2E7EA;--cz-dim:#BCA4AC;--cz-main:#C93D60;--cz-acc:#B58A4A;--cz-line:rgba(201,61,96,.36);--cz-pmain:#EC7290;--cz-r:0px;--cz-seal:"页";--cz-ft:"Noto Serif SC","Source Han Serif SC","Songti SC","STSong","SimSun",serif;--cz-tex:radial-gradient(ellipse 46% 38% at 90% 90%,rgba(143,29,56,.26) 0%,transparent 70%),repeating-linear-gradient(125deg,rgba(242,231,234,.035) 0 1px,transparent 1px 18px);--cz-side-edge:#8F1D38;--cz-er-ring:rgba(201,61,96,.42);--cz-er-tint:rgba(48,14,26,.22);}',
    '#chat .mes:is([data-cz="canye-a"],[data-cz="canye-b"]) .custom-cz-card{transition:background-color .28s ease,border-color .28s ease,color .28s ease;border-color:var(--cz-er-ring,var(--cz-line));}',
    '#chat .mes[data-cz="canye-a"] .custom-cz-card{border-top:2px solid var(--cz-acc);}',
    '#chat .mes[data-cz="canye-b"] .custom-cz-card{border-top:2px solid var(--cz-main);border-right-style:dashed;background-image:linear-gradient(180deg,var(--cz-er-tint),transparent 42%),var(--cz-tex);}',
    '#chat .mes:is([data-cz="canye-a"],[data-cz="canye-b"])[data-cz-erosion="0"]{--cz-er-ring:rgba(217,110,142,.24);--cz-er-tint:rgba(252,240,225,.05);}',
    '#chat .mes:is([data-cz="canye-a"],[data-cz="canye-b"])[data-cz-erosion="1"]{--cz-er-ring:rgba(155,72,88,.42);--cz-er-tint:rgba(116,56,74,.10);}',
    '#chat .mes:is([data-cz="canye-a"],[data-cz="canye-b"])[data-cz-erosion="1"] .custom-cz-card{border-style:double;border-width:2px;box-shadow:inset 0 0 0 1px rgba(155,72,88,.18);}',
    '#chat .mes:is([data-cz="canye-a"],[data-cz="canye-b"])[data-cz-erosion="2"]{--cz-er-ring:rgba(168,42,74,.58);--cz-er-tint:rgba(82,22,42,.20);}',
    '#chat .mes:is([data-cz="canye-a"],[data-cz="canye-b"])[data-cz-erosion="2"] .custom-cz-card{border-style:solid;border-width:2px;box-shadow:inset 0 0 14px rgba(120,24,52,.22),inset 3px 0 0 var(--cz-main);background-image:linear-gradient(132deg,transparent 48%,rgba(196,91,114,.16) 49%,transparent 51%),linear-gradient(180deg,var(--cz-er-tint),transparent 58%),var(--cz-tex);}',
    '#chat .mes:is([data-cz="canye-a"],[data-cz="canye-b"])[data-cz-erosion="3"]{--cz-er-ring:rgba(208,62,94,.76);--cz-er-tint:rgba(36,8,18,.34);}',
    '#chat .mes:is([data-cz="canye-a"],[data-cz="canye-b"])[data-cz-erosion="3"] .custom-cz-card{border-style:solid;border-width:2px;box-shadow:inset 0 0 22px rgba(18,4,10,.45),inset 0 0 0 1px rgba(168,135,93,.46);background-image:linear-gradient(118deg,transparent 44%,rgba(224,90,122,.20) 45%,transparent 47%),linear-gradient(58deg,transparent 62%,rgba(168,135,93,.18) 63%,transparent 65%),linear-gradient(180deg,var(--cz-er-tint),rgba(20,10,16,.28)),var(--cz-tex);}',
    '#chat .mes:is([data-cz="canye-a"],[data-cz="canye-b"])[data-cz-erosion="3"] .custom-cz-card::before{content:"✦ 残章";position:absolute;top:6px;right:10px;font-size:10px;letter-spacing:.12em;color:var(--cz-acc);opacity:.88;pointer-events:none;}',
    '.mes_text .custom-cz-credit{box-sizing:border-box;display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;margin:10px 0;padding:8px 12px;border:1px solid var(--cz-er-ring,var(--cz-line));border-left:3px solid var(--cz-acc);border-radius:var(--cz-r,4px);background-color:var(--cz-bg2);background-image:var(--cz-tex);color:var(--cz-ink);font-family:var(--cz-ft);font-size:12.5px;line-height:1.45;transition:border-color .22s ease,background-color .22s ease;}',
    '.mes_text .custom-cz-credit[data-side="B"]{background-color:#1A1116;color:#F2E7EA;border-color:rgba(201,61,96,.48);border-left-color:#C93D60;}',
    '.mes_text .custom-cz-credit[data-overdue="1"]{border-color:#C93D60;border-left-color:#C93D60;background-image:linear-gradient(90deg,rgba(201,61,96,.12),transparent 60%),var(--cz-tex);}',
    '.mes_text .custom-cz-credit[data-side="B"][data-overdue="1"]{border-color:#E05A7A;border-left-color:#E05A7A;background-image:linear-gradient(90deg,rgba(224,90,122,.18),transparent 62%),var(--cz-tex);}',
    '.mes_text .custom-cz-credit .cz-cr-tag{padding:1px 6px;border:1px solid color-mix(in srgb,var(--cz-acc) 55%,transparent);border-radius:2px;font-size:10.5px;font-weight:700;letter-spacing:.06em;color:var(--cz-acc);white-space:nowrap;}',
    '.mes_text .custom-cz-credit[data-overdue="1"] .cz-cr-tag{color:#C93D60;border-color:rgba(201,61,96,.65);}',
    '.mes_text .custom-cz-credit[data-side="B"][data-overdue="1"] .cz-cr-tag{color:#FF7A9C;border-color:rgba(255,122,156,.72);}',
    '.mes_text .custom-cz-credit .cz-cr-title{font-weight:700;color:var(--cz-ink);}',
    '.mes_text .custom-cz-credit[data-side="B"] .cz-cr-title{color:#F6EBEF;}',
    '.mes_text .custom-cz-credit .cz-cr-track{flex:1 1 88px;min-width:64px;height:5px;border-radius:1px;background:linear-gradient(90deg,var(--cz-main) calc(var(--v,0)*1%),color-mix(in srgb,var(--cz-ink) 14%,transparent) 0);}',
    '.mes_text .custom-cz-credit[data-side="B"] .cz-cr-track{background:linear-gradient(90deg,var(--cz-main) calc(var(--v,0)*1%),rgba(242,231,234,.18) 0);}',
    '.mes_text .custom-cz-credit[data-overdue="1"] .cz-cr-track{background:linear-gradient(90deg,#C93D60 calc(var(--v,0)*1%),color-mix(in srgb,var(--cz-ink) 14%,transparent) 0);}',
    '.mes_text .custom-cz-credit[data-side="B"][data-overdue="1"] .cz-cr-track{background:linear-gradient(90deg,#E05A7A calc(var(--v,0)*1%),rgba(242,231,234,.20) 0);}',
    '.mes_text .custom-cz-credit .cz-cr-num{font-variant-numeric:tabular-nums;font-weight:700;font-size:12px;color:var(--cz-main);white-space:nowrap;}',
    '.mes_text .custom-cz-credit[data-overdue="1"] .cz-cr-num{color:#C93D60;}',
    '.mes_text .custom-cz-credit[data-side="B"][data-overdue="1"] .cz-cr-num{color:#FF7A9C;}',
    '.mes_text .custom-cz-credit .cz-cr-note{flex-basis:100%;font-size:11.5px;color:var(--cz-dim);padding-top:4px;border-top:1px dashed var(--cz-line);}',
    '.mes_text .custom-cz-credit[data-side="B"] .cz-cr-note{color:#C3A8B1;}',
    '.mes_text .custom-cz-transform{box-sizing:border-box;position:relative;margin:12px 0;padding:12px 14px 13px;border:1px solid var(--cz-er-ring,var(--cz-line));border-left:3px solid var(--cz-main);border-radius:var(--cz-r,2px);background-color:var(--cz-bg2);background-image:linear-gradient(125deg,rgba(197,155,84,.10) 0%,transparent 42%),var(--cz-tex);color:var(--cz-ink);font-family:var(--cz-ft);overflow:hidden;animation:czTrFlip .32s ease-out;}',
    '.mes_text .custom-cz-transform[data-side="B"]{background-color:#22161E;color:#EFE5E7;border-color:rgba(201,61,96,.55);border-left-color:#E05A7A;}',
    '.mes_text .custom-cz-transform .cz-tr-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;font-size:12px;letter-spacing:.08em;color:var(--cz-dim);}',
    '.mes_text .custom-cz-transform[data-side="B"] .cz-tr-head{color:#C3A8B1;}',
    '.mes_text .custom-cz-transform .cz-tr-badge{padding:1px 7px;border:1px solid currentColor;border-radius:999px;font-size:10px;font-weight:600;color:var(--cz-main);white-space:nowrap;}',
    '.mes_text .custom-cz-transform .cz-tr-name{font-size:15px;font-weight:700;color:var(--cz-ink);letter-spacing:.04em;}',
    '.mes_text .custom-cz-transform[data-side="B"] .cz-tr-name{color:#F6EBEF;}',
    '.mes_text .custom-cz-transform .cz-tr-shift{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:4px 0 6px;font-size:12.5px;}',
    '.mes_text .custom-cz-transform .cz-tr-pill{padding:2px 8px;border:1px solid var(--cz-line);border-radius:2px;background:rgba(255,255,255,.35);}',
    '.mes_text .custom-cz-transform[data-side="B"] .cz-tr-pill{background:rgba(255,255,255,.06);border-color:rgba(239,229,231,.22);}',
    '.mes_text .custom-cz-transform .cz-tr-arrow{color:var(--cz-acc);font-weight:700;}',
    '.mes_text .custom-cz-transform .cz-tr-vow{font-size:12.5px;line-height:1.55;opacity:.92;padding-top:5px;border-top:1px dashed var(--cz-line);}',
    '@keyframes czTrFlip{0%{opacity:.2;transform:translateY(4px) scale(.99);}100%{opacity:1;transform:translateY(0) scale(1);}}',
    '@media (max-width:520px){.mes_text .custom-cz-credit{padding:7px 9px;gap:5px 8px;font-size:12px;}.mes_text .custom-cz-credit .cz-cr-title{max-width:100%;overflow-wrap:anywhere;}.mes_text .custom-cz-credit .cz-cr-track{flex:1 1 60px;min-width:44px;}.mes_text .custom-cz-credit .cz-cr-note{overflow-wrap:anywhere;}.mes_text .custom-cz-transform{padding:10px 10px 11px;margin:10px 0;}.mes_text .custom-cz-transform .cz-tr-name{font-size:14px;overflow-wrap:anywhere;}#chat .mes:is([data-cz="canye-a"],[data-cz="canye-b"])[data-cz-erosion="3"] .custom-cz-card::before{top:4px;right:6px;font-size:9.5px;}}',
    '@media (prefers-reduced-motion:reduce){.mes_text .custom-cz-transform{animation:none;}.mes_text .custom-cz-credit,#chat .mes:is([data-cz="canye-a"],[data-cz="canye-b"]) .custom-cz-card{transition:none;}}',
  ].join('\n');
  function czUn(v, d) {
    if (Array.isArray(v) && v.length === 2 && typeof v[1] === 'string') return v[0];
    return v == null ? d : v;
  }
  const _BATTLE_ENEMY_KEYS = ['敌方', '敌人', '对手', 'enemies', 'foes'];
  const _BATTLE_HP_KEYS = ['血量', '生命', '生命值', '当前血量', '耐久', '当前耐久', 'hp', 'HP', 'curHp'];
  const _BATTLE_ACTIVE_RE = /^(?:进行中|战斗中|交战中|激战中|开战|已开战|遇敌|接敌|迎战|对战中|作战中|active|in_progress|ongoing|battle|combat|fighting|engaged)$/i;
  const _BATTLE_ACTIVE_PART_RE = /进行中|交战中|激战中|战斗中|作战中|已开战/;
  const _BATTLE_ENDED_RE = /^(?:胜利|大胜|完胜|获胜|击败|击破|败北|战败|落败|失败|撤退|脱战|逃离|休战|结束|已结束|完结|已完结|终止|撕卡|和解|和平解决|victory|win|won|defeat|defeated|lost|retreat|fled|ended|finished|over|resolved)$/i;
  const _BATTLE_ENDED_PART_RE = /已结束|已完结|胜利|败北|战败|撤退|脱战|撕卡/;
  const _BATTLE_EMPTY_STR_RE = /^(?:无|暂无|空|none|null|undefined|-|—|已击败|已阵亡|阵亡|死亡|倒下|撤退|败北|退场|消散|dead|defeated|down|fled|removed)$/i;
  const _BATTLE_DEAD_STATE_RE = /^(?:已击败|击败|击破|已阵亡|阵亡|死亡|倒下|战败|退场|撤退|消散|dead|defeated|down|fled|removed)$/i;
  function _parseHpNum(v) {
    const raw = czUn(v, null);
    if (raw == null || raw === '') return null;
    if (typeof raw === 'number') return Number.isFinite(raw) ? raw : null;
    const s = String(raw).trim();
    if (!s) return null;
    const m = /^(-?\d+(?:\.\d+)?)(?:\s*\/\s*\d+(?:\.\d+)?)?$/.exec(s);
    if (!m) return null;
    const n = Number(m[1]);
    return Number.isFinite(n) ? n : null;
  }
  function _isLiveEnemyEntry(val, keyName) {
    if (keyName != null) {
      const kn = String(keyName).trim();
      if (!kn || kn === '$meta' || kn === '__meta' || _BATTLE_EMPTY_STR_RE.test(kn)) return false;
    }
    const v = czUn(val, null);
    if (v == null || v === false || v === '') return false;
    if (typeof v === 'string') {
      const sv = v.trim();
      return !!sv && !_BATTLE_EMPTY_STR_RE.test(sv);
    }
    if (typeof v !== 'object' || Array.isArray(v)) return false;
    const ks = Object.keys(v).filter(k => k && k !== '$meta' && k !== '__meta');
    if (!ks.length) return false;
    const stRaw = v['状态'] != null ? v['状态'] : (v.status != null ? v.status : (v['伤势'] != null ? v['伤势'] : v.wound));
    const stStr = String(czUn(stRaw, '') == null ? '' : czUn(stRaw, '')).trim();
    if (stStr && _BATTLE_DEAD_STATE_RE.test(stStr)) return false;
    let hasHpField = false;
    for (let i = 0; i < _BATTLE_HP_KEYS.length; i++) {
      const hk = _BATTLE_HP_KEYS[i];
      if (Object.prototype.hasOwnProperty.call(v, hk) && v[hk] != null && v[hk] !== '') {
        const hp = _parseHpNum(v[hk]);
        if (hp !== null) {
          hasHpField = true;
          if (hp <= 0) return false;
        }
      }
    }
    let hasMeaningful = hasHpField;
    if (!hasMeaningful) {
      for (let i = 0; i < ks.length; i++) {
        const fv = czUn(v[ks[i]], null);
        if (fv == null || fv === '' || fv === false) continue;
        if (typeof fv === 'string' && _BATTLE_EMPTY_STR_RE.test(fv.trim())) continue;
        if (typeof fv === 'object' && !Array.isArray(fv) && !Object.keys(fv).length) continue;
        if (Array.isArray(fv) && !fv.length) continue;
        hasMeaningful = true;
        break;
      }
    }
    return hasMeaningful;
  }
  function resolveBattleState(sd, opts) {
    const stat = (sd && typeof sd === 'object') ? sd : {};
    const wRaw = stat['世界'] != null ? stat['世界'] : stat.world;
    const btRaw = stat['战斗'] != null ? stat['战斗'] : stat.battle;
    const w = (czUn(wRaw, null) && typeof czUn(wRaw, null) === 'object') ? czUn(wRaw, {}) : {};
    const bt = (czUn(btRaw, null) && typeof czUn(btRaw, null) === 'object') ? czUn(btRaw, {}) : {};
    const mode = '交互战盘';
    const rawStVal = bt['状态'] != null ? bt['状态'] : (bt.status != null ? bt.status : (bt.state != null ? bt.state : '无'));
    const statusText = String(czUn(rawStVal, '无') == null ? '' : czUn(rawStVal, '无')).trim();
    let statusPhase = 'idle';
    if (statusText && (_BATTLE_ENDED_RE.test(statusText) || _BATTLE_ENDED_PART_RE.test(statusText))) {
      statusPhase = 'ended';
    } else if (statusText && (_BATTLE_ACTIVE_RE.test(statusText) || _BATTLE_ACTIVE_PART_RE.test(statusText))) {
      statusPhase = 'active';
    }
    let hasEnemies = false;
    let hasEnemyField = false;
    for (let i = 0; i < _BATTLE_ENEMY_KEYS.length; i++) {
      const ek = _BATTLE_ENEMY_KEYS[i];
      if (!Object.prototype.hasOwnProperty.call(bt, ek)) continue;
      const rawGroup = czUn(bt[ek], null);
      if (rawGroup != null) hasEnemyField = true;
      if (!rawGroup) continue;
      if (Array.isArray(rawGroup)) {
        for (let j = 0; j < rawGroup.length; j++) {
          if (_isLiveEnemyEntry(rawGroup[j], null)) { hasEnemies = true; break; }
        }
      } else if (typeof rawGroup === 'object') {
        const names = Object.keys(rawGroup);
        for (let j = 0; j < names.length; j++) {
          if (_isLiveEnemyEntry(rawGroup[names[j]], names[j])) { hasEnemies = true; break; }
        }
      }
      if (hasEnemies) break;
    }
    const rawRound = bt['回合'] != null ? bt['回合'] : (bt.round != null ? bt.round : (bt.turn != null ? bt.turn : 0));
    const roundNum = Number(czUn(rawRound, 0));
    const round = Number.isFinite(roundNum) ? roundNum : 0;
    const staleLock = statusPhase === 'active' && !hasEnemies && (round <= 0 || hasEnemyField);
    let phase = statusPhase;
    let active = false;
    if (statusPhase === 'ended') {
      phase = 'ended';
      active = false;
    } else if (staleLock) {
      phase = 'idle';
      active = false;
    } else if (statusPhase === 'active' || hasEnemies) {
      phase = 'active';
      active = true;
    } else {
      phase = 'idle';
      active = false;
    }
    return { active, phase, hasEnemies, staleLock, statusText: statusText || '无', mode };
  }
  function isWorldIsolated(sd, w, dist) {
    try {
      const prof = (P && P.ChordProfile && typeof P.ChordProfile === 'object') ? P.ChordProfile : null;
      if (prof && (prof.worldIsolation === true || prof.customWorld === true || prof.mode === 'custom_world' || prof.mode === 'world_isolation')) {
        return true;
      }
      const rawFlag = (w && w['世界观隔离'] !== undefined) ? czUn(w['世界观隔离'], null)
        : (sd && sd['世界观隔离'] !== undefined ? czUn(sd['世界观隔离'], null) : null);
      if (rawFlag === true || rawFlag === 1) return true;
      if (typeof rawFlag === 'string') {
        const sf = rawFlag.trim().toLowerCase();
        if (sf && !/^(?:0|false|off|no|none|否|关|关闭|无|未开启|禁用)$/.test(sf)) {
          if (/^(?:1|true|on|yes|是|开|开启|启用)$/.test(sf) || /隔离|自定/.test(sf)) return true;
        }
      }
      const modeStr = String(czUn((w && (w['世界模式'] !== undefined ? w['世界模式'] : w['当前世界'])) || '', '') || '').trim();
      const probe = (modeStr + ' ' + String(dist || '')).trim();
      if (/世界观隔离|自定世界|自定义世界/.test(probe)) return true;
    } catch (e) {}
    return false;
  }
  function czZone(sd) {
    sd = sd || {};
    var w = sd['世界'] || {}, cr = sd['回廊'] || {}, bt = sd['战斗'] || {};
    var dist = String(czUn(w['当前大区'], '')), loc = String(czUn(w['具体地点'], '')), tm = String(czUn(w['时间段'], ''));
    var type = String(czUn(cr['类型'], '无'));
    if (isWorldIsolated(sd, w, dist)) {
      return Object.assign({}, CZ_PAL.custom, { key: 'custom' });
    }
    var key = (P.ChordProfile && P.ChordProfile.defaultZoneKey && CZ_PAL[P.ChordProfile.defaultZoneKey]) ? P.ChordProfile.defaultZoneKey : 'qianxia';
    for (var k in CZ_DIST) { if (dist.indexOf(k) >= 0) key = CZ_DIST[k]; }
    for (var lk in CZ_DIST_LEGACY) { if (dist.indexOf(lk) >= 0) key = CZ_DIST_LEGACY[lk]; }
    var placeAll = dist + ' ' + loc;
    if (/永暮|紫阳|冥途/.test(placeAll)) key = 'yongmu';
    else if (/风化|绿洲|巨神兵/.test(placeAll)) key = 'fenghua';
    else if (/深层晶脉|地心|琥珀/.test(placeAll)) key = 'hupo';
    var z;
    if (type === '心象' || type === '残界' || /虚回廊|回廊剧目|心象|残界/.test(dist)) {
      var hk = CZ_ROSTER[String(czUn(cr['心主'], ''))];
      var hp = hk ? CZ_PAL[hk] : null;
      z = Object.assign({}, CZ_PAL.corridor, { key: 'corridor' });
      if (hp) z.acc = hp.acc;
      var act = String(czUn(cr['幕次'], ''));
      var a = /直面|第三幕/.test(act) ? 3 : (/裂隙|第二幕/.test(act) ? 2 : 1);
      z.act = a;
      z.feel = '心象 · ' + ['照见', '裂隙', '直面'][a - 1];
      if (a === 1) { z.main = CZ_PAL.corridor.main1; z.pm = CZ_PAL.corridor.pm1; z.pmD = CZ_PAL.corridor.pmD1 || CZ_PAL.corridor.pmD; }
      if (a === 2) z.tex = CZ_CRACK + ',' + z.tex;
      if (a === 3 && hp) { z.main = hp.main; z.pm = hp.pm; z.pmD = hp.pmD; }
      if (resolveBattleState(sd).active) z = Object.assign(z, CZ_PAL.demon, { key: 'demon', act: a, feel: '心魔战' });
    } else {
      z = Object.assign({}, CZ_PAL[key], { key: key });
      if (key === 'gaotian' && /(黄昏|傍晚|逢魔|入夜|夜|凌晨|1[89]:|2[0-3]:|0[0-4]:)/.test(tm)) { z.main = CZ_PAL.gaotian.mainN; z.acc = CZ_PAL.gaotian.accN; z.pm = CZ_PAL.gaotian.pmN; z.pmD = CZ_PAL.gaotian.pmDN; z.key = 'gaotian-n'; z.feel = '逢魔时'; }
      if (key === 'cangming' && /(深沟|沉船|外海|海渊|深海|海底)/.test(loc)) { z.bg = CZ_PAL.cangming.bgD; z.bg2 = CZ_PAL.cangming.bg2D; z.key = 'cangming-d'; z.feel = '深海高压带'; }
      if (key === 'qianxia' && /(17:[0-2][0-9]|调律盲区|十三阶)/.test(tm + loc)) { z.tex = CZ_NOISE + ',' + z.tex; z.key = 'qianxia-17'; z.feel = '十七时盲区'; }
      if (key === 'canye') {
        var _rmBucket = sd['区域机制'] || sd['大区机制'] || {};
        var _cm = Object.assign({}, czUn(sd['残页黑森林'], null) || {}, czUn(sd['琉璃绘本庭'], null) || {}, czUn(_rmBucket['残页黑森林'], null) || {}, czUn(_rmBucket['琉璃绘本庭'], null) || {});
        var _debtRawC = czUn(_cm['赊账'] !== undefined ? _cm['赊账'] : _cm['欠账'], null);
        var _debtValC = (typeof _debtRawC === 'number') ? _debtRawC : (Number(czUn(_debtRawC && (_debtRawC['总额'] !== undefined ? _debtRawC['总额'] : _debtRawC['数值']), 0)) || 0);
        var _sidePick = _cm['镜态'] !== undefined ? _cm['镜态'] : (_cm['页态'] !== undefined ? _cm['页态'] : (_cm['当前面'] !== undefined ? _cm['当前面'] : (w['表里'] !== undefined ? w['表里'] : w['当前面'])));
        var _rawSide = String(czUn(_sidePick, '') || '').trim();
        var _inBtCanye = !!(resolveBattleState(sd).active);
        var _isB = /^(?:B|b|B面|里镜|里页|暗面|黑童话|扭曲)$/.test(_rawSide)
          || _debtValC >= 70
          || (/里镜|里页|破戒|翻页|装订线|午夜|凌晨|深夜|0[0-4]:|2[23]:/.test(tm + loc + _rawSide) && !/^(?:A|a|A面|表镜|晴页|糖霜|表层)$/.test(_rawSide))
          || _inBtCanye;
        var _rawEr = _cm['恶堕档'] !== undefined ? _cm['恶堕档'] : (_cm['侵蚀档'] !== undefined ? _cm['侵蚀档'] : (_cm['侵蚀度'] !== undefined ? _cm['侵蚀度'] : (_cm['沉沦'] !== undefined ? _cm['沉沦'] : (_cm['侵蚀'] !== undefined ? _cm['侵蚀'] : w['恶堕侵蚀']))));
        var _erUn = czUn(_rawEr, 0);
        var _erNum = 0;
        var _stateMapC = { '清明': 0, '裂痕': 30, '染蚀': 60, '半堕魔装': 60, '恶堕': 90, '完全恶堕': 90 };
        if (_erUn && typeof _erUn === 'object' && !Array.isArray(_erUn)) {
          for (var _ek in _erUn) {
            if (Object.prototype.hasOwnProperty.call(_erUn, _ek)) {
              var _evRaw = czUn(_erUn[_ek], 0);
              var _ev = 0;
              if (_evRaw && typeof _evRaw === 'object' && !Array.isArray(_evRaw)) {
                var _evDeg = _evRaw['度'] !== undefined ? _evRaw['度'] : (_evRaw['数值'] !== undefined ? _evRaw['数值'] : _evRaw['值']);
                _ev = _evDeg !== undefined ? Number(czUn(_evDeg, 0)) : (_stateMapC[String(czUn(_evRaw['态'], '') || '').trim()] || 0);
              } else {
                _ev = typeof _evRaw === 'string' && _stateMapC[_evRaw.trim()] !== undefined ? _stateMapC[_evRaw.trim()] : Number(_evRaw);
              }
              if (Number.isFinite(_ev) && _ev > _erNum) _erNum = _ev;
            }
          }
        } else if (typeof _erUn === 'string' && _stateMapC[_erUn.trim()] !== undefined) {
          _erNum = _stateMapC[_erUn.trim()];
        } else {
          _erNum = Number(_erUn);
        }
        var _erTier = 0;
        if (Number.isFinite(_erNum) && _erNum > 0) {
          _erTier = _erNum <= 3 ? Math.round(_erNum) : (_erNum >= 90 ? 3 : (_erNum >= 60 ? 2 : (_erNum >= 30 ? 1 : 0)));
        }
        z.canyeSide = _isB ? 'B' : 'A';
        z.canyeErosion = Math.max(0, Math.min(3, _erTier));
        z.key = _isB ? 'canye-b' : 'canye-a';
        z.bg = _isB ? z.bgB : z.bgA;
        z.bg2 = _isB ? z.bg2B : z.bg2A;
        z.ink = _isB ? z.inkB : z.inkA;
        z.dim = _isB ? z.dimB : z.dimA;
        z.main = _isB ? z.mainB : z.mainA;
        z.acc = _isB ? z.accB : z.accA;
        z.line = _isB ? z.lineB : z.lineA;
        z.prose = _isB ? '' : z.proseA;
        z.pm = _isB ? z.pmB : z.pmA;
        z.pmD = _isB ? z.pmDB : z.pmDA;
        z.seal = _isB ? z.sealB : z.sealA;
        z.feel = _isB ? z.feelB : z.feelA;
        z.tex = _isB ? z.texB : z.texA;
      }
    }
    return z;
  }

  function statOf(id) {
    try {
      if (typeof getVariables === 'function') {
        const v = getVariables({ type: 'message', message_id: id });
        if (v && v.stat_data && v.stat_data['世界']) return v.stat_data;
      }
    } catch (e) {}
    return null;
  }
  let _czColorProbe = null;
  let _czColorCtx = null;
  function _czEnsureProbe() {
    const mount = doc.getElementById('chat') || doc.body || doc.documentElement;
    if (!mount) return null;
    if (!_czColorProbe || !_czColorProbe.isConnected || _czColorProbe.parentNode !== mount) {
      if (_czColorProbe && _czColorProbe.parentNode) {
        try { _czColorProbe.parentNode.removeChild(_czColorProbe); } catch (e) {}
      }
      _czColorProbe = doc.createElement('span');
      _czColorProbe.setAttribute('data-cz-color-probe', '1');
      _czColorProbe.style.cssText = 'position:fixed;left:-9999px;top:-9999px;width:0;height:0;visibility:hidden;pointer-events:none;color:var(--SmartThemeBodyColor,transparent);';
      mount.appendChild(_czColorProbe);
    }
    return _czColorProbe;
  }
  function _czRemoveProbe() {
    if (_czColorProbe) {
      try { if (_czColorProbe.parentNode) _czColorProbe.parentNode.removeChild(_czColorProbe); } catch (e) {}
      _czColorProbe = null;
    }
    _czColorCtx = null;
  }
  function _czColorToRgba(expr) {
    if (!expr || typeof expr !== 'string') return null;
    const s = expr.trim();
    if (!s || s === 'transparent' || s === 'none') return null;
    try {
      const probe = _czEnsureProbe();
      if (!probe) return null;
      probe.style.color = s;
      const computed = P.getComputedStyle(probe).color;
      if (!computed) return null;
      try {
        if (!_czColorCtx) {
          const cv = doc.createElement('canvas');
          cv.width = 1; cv.height = 1;
          _czColorCtx = cv.getContext('2d', { willReadFrequently: true });
        }
        if (_czColorCtx) {
          _czColorCtx.clearRect(0, 0, 1, 1);
          _czColorCtx.fillStyle = 'rgba(0,0,0,0)';
          _czColorCtx.fillStyle = computed;
          _czColorCtx.fillRect(0, 0, 1, 1);
          const d = _czColorCtx.getImageData(0, 0, 1, 1).data;
          if (d[3] <= 2) return null;
          return [d[0], d[1], d[2], d[3] / 255];
        }
      } catch (e) { _czColorCtx = null; }
      const rm = computed.match(/^rgba?\(\s*([\d.]+%?)[,\s]+([\d.]+%?)[,\s]+([\d.]+%?)(?:[,/\s]+([\d.]+%?))?\s*\)$/i);
      if (rm) {
        const ch = v => v.endsWith('%') ? Math.round(parseFloat(v) * 2.55) : parseFloat(v);
        const aRaw = rm[4];
        const a = aRaw === undefined ? 1 : (aRaw.endsWith('%') ? parseFloat(aRaw) / 100 : parseFloat(aRaw));
        if (!Number.isFinite(a) || a <= 0.01) return null;
        return [ch(rm[1]), ch(rm[2]), ch(rm[3]), Math.max(0, Math.min(1, a))];
      }
    } catch (e) {}
    return null;
  }
  function _czRelLum(rgba) {
    if (!rgba) return null;
    const lin = c => {
      const v = Math.max(0, Math.min(255, c)) / 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * lin(rgba[0]) + 0.7152 * lin(rgba[1]) + 0.0722 * lin(rgba[2]);
  }
  function lightTheme() {
    try {
      const rgba = _czColorToRgba('var(--SmartThemeBodyColor)');
      if (!rgba || rgba[3] < 0.2) return false;
      const lum = _czRelLum(rgba);
      if (!Number.isFinite(lum)) return false;
      return lum < 0.22;
    } catch (e) { return false; }
  }
  let LIGHT = false;
  function apply(mes, z) {
    const sig = [z.key, z.act || '', z.canyeSide || '', (z.canyeErosion !== undefined ? z.canyeErosion : ''), z.bg, z.main, z.acc, LIGHT ? 'L' : 'D'].join('|');
    if (mes.dataset.czs === sig) return;
    mes.dataset.czs = sig;
    mes.dataset.cz = z.key;
    mes.dataset.czLight = LIGHT ? '1' : '0';
    mes.dataset.czDark = (z.key === 'nihong' || z.key === 'baiyin' || z.key === 'demon' || z.key === 'canye-b' || !LIGHT) ? '1' : '0';
    if (z.key === 'canye-a' || z.key === 'canye-b') {
      mes.dataset.czCanyeSide = z.canyeSide || (z.key === 'canye-b' ? 'B' : 'A');
      mes.dataset.czErosion = String(Math.max(0, Math.min(3, Number(z.canyeErosion) || 0)));
    } else {
      delete mes.dataset.czCanyeSide;
      delete mes.dataset.czErosion;
    }
    if (z.act) mes.dataset.cza = String(z.act); else delete mes.dataset.cza;
    const st = mes.style;
    st.setProperty('--cz-bg', z.bg);
    st.setProperty('--cz-bg2', z.bg2);
    st.setProperty('--cz-ink', z.ink);
    st.setProperty('--cz-dim', z.dim);
    st.setProperty('--cz-main', z.main);
    st.setProperty('--cz-acc', z.acc);
    st.setProperty('--cz-line', z.line || 'rgba(20,35,60,.18)');
    st.setProperty('--cz-tex', z.tex || 'none');
    st.setProperty('--cz-ft', CZ_FONT[z.ft] || CZ_FONT.sans);
    st.setProperty('--cz-r', z.r || '3px');
    st.setProperty('--cz-seal', '"' + z.seal + '"');
    if (LIGHT && z.prose && z.key !== 'canye-b') st.setProperty('--cz-prose', z.prose);
    else st.removeProperty('--cz-prose');
    st.setProperty('--cz-pmain', LIGHT ? z.pm : (z.pmD || z.main));
  }
  // 表情差分（20 种）：多镜像阶梯对冲 + window.top.__chordAssetCacheV1 四级缓存与三态熔断
  const GH_DIFF_MIRRORS = [
    'https://fastly.jsdelivr.net/gh/hufxvg506-png/solfachord-assets@main/',
    'https://raw.githubusercontent.com/hufxvg506-png/solfachord-assets/main/',
    '/img/chord_diff/',
    'https://cdn.jsdelivr.net/gh/hufxvg506-png/solfachord-assets@main/'
  ];
  const GH_DIFF_DEFAULT = GH_DIFF_MIRRORS[0];
  let DEFAULT_MAN_ROOT = GH_DIFF_DEFAULT;
  const SINGLE_IMG_URL_RE = /\.(?:png|jpe?g|webp|gif|bmp|svg|avif)(?:[?#].*)?$/i;
  const SAFE_RASTER_DATA_RE = /^data:image\/(?:png|jpeg|jpg|webp|gif|avif);base64,[A-Za-z0-9+/=]+$/i;
  const UNSAFE_SCHEME_RE = /^(?:javascript|vbscript|file|blob):/i;
  const UNSAFE_SVG_PATH_RE = /\.svg(?:[?#].*)?$/i;
  function isSafeRasterAvatarUrl(raw) {
    const s = String(raw || '').trim();
    if (!s || /[\u0000-\u001f\u007f\s"'<>]/.test(s)) return false;
    if (UNSAFE_SCHEME_RE.test(s)) return false;
    if (/^data:/i.test(s)) {
      if (/^data:image\/svg\+xml/i.test(s)) return false;
      return SAFE_RASTER_DATA_RE.test(s);
    }
    if (s.indexOf('..') >= 0 || s.indexOf('\\') >= 0) return false;
    if (/^\/\//.test(s)) return false;
    if (/^https?:\/\//i.test(s)) return !UNSAFE_SVG_PATH_RE.test(s);
    if (s.charAt(0) === '/') return !UNSAFE_SVG_PATH_RE.test(s);
    return false;
  }
  function sanitizeDiffBase(raw) {
    const s = String(raw || '').trim();
    if (!s) return '';
    if (!/^(?:https?:\/\/|\/)/i.test(s) || /^\/\//.test(s)) return '';
    if (/[?#]/.test(s) || SINGLE_IMG_URL_RE.test(s) || s.indexOf('..') >= 0 || s.indexOf('\\') >= 0) return '';
    const norm = s.replace(/\/+$/, '') + '/';
    return GH_DIFF_MIRRORS.indexOf(norm) >= 0 ? '' : norm;
  }
  // 启动首帧自愈：若 chord_diff_base 含非法值（如单图链接/带查询串），立即清理防止污染全卡立绘
  (function selfHealDiffBaseOnBoot() {
    try {
      const raw = (P.localStorage && P.localStorage.getItem('chord_diff_base')) || '';
      if (raw && !sanitizeDiffBase(raw)) {
        P.localStorage.removeItem('chord_diff_base');
      }
    } catch (err) {
      if (typeof console !== 'undefined' && console.warn) console.warn('[ChordDiff] selfHealDiffBaseOnBoot:', err);
    }
  })();
  let DIFF_BASE_VER = 0;
  function getCustomDiffRoot() {
    try { return sanitizeDiffBase(P.localStorage.getItem('chord_diff_base') || ''); } catch (e) { return ''; }
  }
  function getEffectiveDiffRoot(allowCustom) {
    if (allowCustom && CUSTOM_ROOT_STATE === 'ok' && CUSTOM_MAN_ROOT) return CUSTOM_MAN_ROOT;
    try {
      if (assetCache && typeof assetCache.getPrimaryBase === 'function') {
        const b = assetCache.getPrimaryBase(!!allowCustom);
        if (b) return b;
      }
    } catch (e) {}
    return DEFAULT_MAN_ROOT;
  }
  const RASTER_MIME_OK_RE = /^image\/(?:webp|png|jpeg|jpg|gif|avif)$/i;
  const RASTER_MIME_DENY_RE = /^(?:text\/|application\/(?:json|xml|javascript|xhtml)|image\/svg\+xml)/i;
  function matchRasterMagicBytes(buf) {
    if (!buf || buf.byteLength < 3) return false;
    const b = new Uint8Array(buf);
    const len = b.byteLength;
    if (len >= 8 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4E && b[3] === 0x47 && b[4] === 0x0D && b[5] === 0x0A && b[6] === 0x1A && b[7] === 0x0A) return true;
    if (len >= 3 && b[0] === 0xFF && b[1] === 0xD8 && b[2] === 0xFF) return true;
    if (len >= 12 && b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 && b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50) return true;
    if (len >= 6 && b[0] === 0x47 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x38 && (b[4] === 0x37 || b[4] === 0x39) && b[5] === 0x61) return true;
    if (len >= 12 && b[4] === 0x66 && b[5] === 0x74 && b[6] === 0x79 && b[7] === 0x70) {
      const brand = String.fromCharCode(b[8], b[9], b[10], b[11]);
      if (brand === 'avif' || brand === 'avis' || brand === 'mif1') return true;
    }
    return false;
  }
  function isValidRasterBlob(blob, contentType) {
    if (!blob || !(blob.size >= 10)) return Promise.resolve(false);
    const ct = String(contentType || blob.type || '').split(';')[0].trim().toLowerCase();
    if (ct && RASTER_MIME_DENY_RE.test(ct)) return Promise.resolve(false);
    if (ct && RASTER_MIME_OK_RE.test(ct)) return Promise.resolve(true);
    if (!ct || ct === 'application/octet-stream' || ct === 'binary/octet-stream') {
      try {
        if (typeof blob.slice === 'function') {
          const head = blob.slice(0, 16);
          if (typeof head.arrayBuffer === 'function') {
            return head.arrayBuffer().then(matchRasterMagicBytes).catch(() => false);
          }
        }
      } catch (err) {
        if (typeof console !== 'undefined' && console.warn) console.warn('[ChordDiff] magic check err:', err);
      }
    }
    return Promise.resolve(false);
  }
  function createChordAssetCacheV1() {
    const CFG = {
      dbName: 'chord_asset_cache_v1',
      dbVersion: 1,
      assetVersion: 'v1',
      maxMemEntries: 160,
      maxMemBytes: 24 * 1024 * 1024,
      maxIdbEntries: 1200,
      maxIdbBytes: 80 * 1024 * 1024,
      maxConcurrentFetches: 6,
      hedgeDelayMs: 650,
      fetchTimeoutMs: 4500,
      negativeTtlMs: 10 * 60 * 1000,
      allFailedTtlMs: 8000,
      breakerThreshold: 3,
      breakerBackoffMs: [30000, 60000, 120000, 300000],
      revokeGraceMs: 15000,
      idbTouchIntervalMs: 60000,
      idbRecordTtlMs: 14 * 24 * 3600 * 1000
    };
    const mirrors = [
      { id: 'custom', baseUrl: '', priority: 0, corsCapable: true, enabled: false },
      { id: 'fastly', baseUrl: GH_DIFF_MIRRORS[0], priority: 10, corsCapable: true, enabled: true },
      { id: 'raw', baseUrl: GH_DIFF_MIRRORS[1], priority: 20, corsCapable: true, enabled: true },
      { id: 'local', baseUrl: GH_DIFF_MIRRORS[2], priority: 30, corsCapable: true, enabled: true },
      { id: 'cdn', baseUrl: GH_DIFF_MIRRORS[3], priority: 40, corsCapable: true, enabled: true }
    ];
    const healthMap = new Map();
    const makeHealth = (id) => ({
      id,
      state: 'CLOSED',
      failStreak: 0,
      openCount: 0,
      openedAt: 0,
      cooldownUntil: 0,
      ewmaLatencyMs: 400,
      successCount: 0,
      failCount: 0,
      probeInFlight: false
    });
    mirrors.forEach(m => healthMap.set(m.id, makeHealth(m.id)));
    const initCustom = getCustomDiffRoot();
    if (initCustom) {
      mirrors[0].baseUrl = initCustom;
      mirrors[0].enabled = true;
    }

    const memLru = new Map();
    let memBytes = 0;
    const inflight = new Map();
    const negativeCache = new Map();
    let hitsMem = 0, hitsIdb = 0, hitsNet = 0;
    let idbTotalBytes = 0, idbEntryCount = 0;
    let activeFetches = 0;
    const fetchWaitQueue = [];
    let dbPromise = null;
    let idbBroken = false;
    let evictScheduled = false;

    function acquireSlot() {
      if (activeFetches < CFG.maxConcurrentFetches) {
        activeFetches += 1;
        return Promise.resolve();
      }
      return new Promise(resolve => {
        fetchWaitQueue.push(() => {
          activeFetches += 1;
          resolve();
        });
      });
    }
    function releaseSlot() {
      activeFetches = Math.max(0, activeFetches - 1);
      if (fetchWaitQueue.length && activeFetches < CFG.maxConcurrentFetches) {
        const next = fetchWaitQueue.shift();
        try { next(); } catch (e) {}
      }
    }

    function openDb() {
      if (idbBroken) return Promise.resolve(null);
      if (dbPromise) return dbPromise;
      const idbFactory = (P && P.indexedDB) || (typeof indexedDB !== 'undefined' ? indexedDB : null);
      if (!idbFactory) {
        idbBroken = true;
        return Promise.resolve(null);
      }
      dbPromise = new Promise(resolve => {
        try {
          const req = idbFactory.open(CFG.dbName, CFG.dbVersion);
          req.onupgradeneeded = () => {
            try {
              const db = req.result;
              if (!db.objectStoreNames.contains('blobs')) {
                const st = db.createObjectStore('blobs', { keyPath: 'assetKey' });
                st.createIndex('by_lastAccess', 'lastAccessAt', { unique: false });
                st.createIndex('by_version', 'version', { unique: false });
                st.createIndex('by_expires', 'expiresAt', { unique: false });
              }
              if (!db.objectStoreNames.contains('meta')) {
                db.createObjectStore('meta', { keyPath: 'key' });
              }
            } catch (e) {}
          };
          req.onsuccess = () => {
            const db = req.result;
            try {
              db.onversionchange = () => { try { db.close(); } catch (e) {} dbPromise = null; };
            } catch (e) {}
            resolve(db);
          };
          req.onerror = () => { idbBroken = true; dbPromise = null; resolve(null); };
          req.onblocked = () => { resolve(null); };
        } catch (e) {
          idbBroken = true;
          dbPromise = null;
          resolve(null);
        }
      });
      return dbPromise;
    }

    function idbDeleteBlob(assetKey) {
      if (!assetKey) return Promise.resolve();
      return openDb().then(db => {
        if (!db) return;
        return new Promise(resolve => {
          try {
            const tx = db.transaction('blobs', 'readwrite');
            tx.objectStore('blobs').delete(assetKey);
            tx.oncomplete = () => resolve();
            tx.onerror = () => resolve();
          } catch (err) {
            if (typeof console !== 'undefined' && console.warn) console.warn('[ChordCache] idbDeleteBlob:', err);
            resolve();
          }
        });
      }).catch(() => {});
    }

    function idbGetBlob(assetKey) {
      return openDb().then(db => {
        if (!db) return null;
        return new Promise(resolve => {
          try {
            const tx = db.transaction('blobs', 'readonly');
            const req = tx.objectStore('blobs').get(assetKey);
            req.onsuccess = () => resolve(req.result || null);
            req.onerror = () => resolve(null);
          } catch (e) { resolve(null); }
        });
      }).then(rec => {
        if (!rec || !rec.blob) return null;
        return isValidRasterBlob(rec.blob, rec.mime || rec.blob.type).then(ok => {
          if (ok) return rec;
          idbDeleteBlob(assetKey);
          return null;
        });
      }).catch(() => null);
    }

    function idbTouch(rec) {
      const now = Date.now();
      if (!rec || !rec.assetKey) return;
      openDb().then(db => {
        if (!db) return;
        try {
          const tx = db.transaction('blobs', 'readwrite');
          rec.lastAccessAt = now;
          tx.objectStore('blobs').put(rec);
        } catch (e) {}
      }).catch(() => {});
    }

    function scheduleIdbEvict() {
      if (evictScheduled || idbBroken) return;
      evictScheduled = true;
      const run = () => {
        evictScheduled = false;
        openDb().then(db => {
          if (!db) return;
          try {
            const tx = db.transaction(['blobs', 'meta'], 'readwrite');
            const store = tx.objectStore('blobs');
            const idx = store.index('by_lastAccess');
            const now = Date.now();
            const entries = [];
            let total = 0;
            const curReq = idx.openCursor();
            curReq.onsuccess = () => {
              const cursor = curReq.result;
              if (cursor) {
                const v = cursor.value;
                if (!v || (v.expiresAt && v.expiresAt < now)) {
                  try { cursor.delete(); } catch (e) {}
                } else {
                  const sz = Number(v.size) || (v.blob && v.blob.size) || 0;
                  total += sz;
                  entries.push({ key: v.assetKey, size: sz });
                }
                cursor.continue();
                return;
              }
              idbTotalBytes = total;
              idbEntryCount = entries.length;
              if (entries.length > CFG.maxIdbEntries || total > CFG.maxIdbBytes * 0.9) {
                const targetDrop = Math.max(Math.ceil(entries.length * 0.2), entries.length - CFG.maxIdbEntries);
                let dropped = 0;
                for (let i = 0; i < entries.length && (dropped < targetDrop || total > CFG.maxIdbBytes * 0.78); i++) {
                  try { store.delete(entries[i].key); } catch (e) {}
                  total = Math.max(0, total - entries[i].size);
                  dropped += 1;
                }
                idbTotalBytes = total;
                idbEntryCount = Math.max(0, entries.length - dropped);
              }
              try {
                tx.objectStore('meta').put({
                  key: 'state',
                  assetVersion: CFG.assetVersion,
                  totalBytes: idbTotalBytes,
                  entryCount: idbEntryCount,
                  updatedAt: Date.now()
                });
              } catch (e) {}
            };
          } catch (e) {}
        }).catch(() => {});
      };
      if (typeof P.requestIdleCallback === 'function') {
        try { P.requestIdleCallback(run, { timeout: 3000 }); return; } catch (e) {}
      }
      setTimeout(run, 1500);
    }

    function idbPutBlob(rec) {
      openDb().then(db => {
        if (!db) return;
        try {
          const tx = db.transaction('blobs', 'readwrite');
          tx.objectStore('blobs').put(rec);
          tx.oncomplete = () => {
            idbTotalBytes += (rec.size || 0);
            idbEntryCount += 1;
            if (idbEntryCount > CFG.maxIdbEntries || idbTotalBytes > CFG.maxIdbBytes * 0.9) {
              scheduleIdbEvict();
            }
          };
          tx.onerror = () => {
            try {
              if (tx.error && tx.error.name === 'QuotaExceededError') scheduleIdbEvict();
            } catch (e) {}
          };
        } catch (e) {}
      }).catch(() => {});
    }

    function matchMirrorByUrl(url) {
      const s = String(url || '').trim();
      if (!s) return null;
      for (let i = 0; i < mirrors.length; i++) {
        const m = mirrors[i];
        if (m.baseUrl && s.indexOf(m.baseUrl) === 0) return m;
      }
      try {
        const parsed = new URL(s, (P && P.location && P.location.href) ? P.location.href : 'https://localhost/');
        for (let i = 0; i < mirrors.length; i++) {
          const m = mirrors[i];
          if (!m.baseUrl) continue;
          const mp = new URL(m.baseUrl, (P && P.location && P.location.href) ? P.location.href : 'https://localhost/');
          if (mp.origin === parsed.origin && parsed.pathname.indexOf(mp.pathname) === 0) return m;
        }
      } catch (e) {}
      return null;
    }

    function recordMirrorSuccess(mirrorId, latencyMs) {
      const h = healthMap.get(mirrorId);
      if (!h) return;
      h.state = 'CLOSED';
      h.failStreak = 0;
      h.openCount = 0;
      h.openedAt = 0;
      h.cooldownUntil = 0;
      h.probeInFlight = false;
      h.successCount += 1;
      const ms = Number(latencyMs);
      if (Number.isFinite(ms) && ms > 0) {
        h.ewmaLatencyMs = Math.round(h.ewmaLatencyMs * 0.7 + Math.min(ms, 8000) * 0.3);
      }
    }

    function recordMirrorFailure(mirrorId, isNotFound) {
      const h = healthMap.get(mirrorId);
      if (!h) return;
      if (h.probeInFlight) h.probeInFlight = false;
      if (isNotFound) return; // HTTP 404/410 绝不触发 host 熔断
      h.failCount += 1;
      if (h.state === 'HALF_OPEN') {
        h.openCount = Math.min(h.openCount + 1, CFG.breakerBackoffMs.length);
        const cd = CFG.breakerBackoffMs[Math.max(0, Math.min(h.openCount - 1, CFG.breakerBackoffMs.length - 1))];
        h.state = 'OPEN';
        h.openedAt = Date.now();
        h.cooldownUntil = h.openedAt + cd;
        h.failStreak = CFG.breakerThreshold;
        return;
      }
      h.failStreak += 1;
      if (h.failStreak >= CFG.breakerThreshold) {
        h.openCount = Math.min(h.openCount + 1, CFG.breakerBackoffMs.length);
        const cd = CFG.breakerBackoffMs[Math.max(0, Math.min(h.openCount - 1, CFG.breakerBackoffMs.length - 1))];
        h.state = 'OPEN';
        h.openedAt = Date.now();
        h.cooldownUntil = h.openedAt + cd;
      }
    }

    function getMirrorState(m, now) {
      const h = healthMap.get(m.id);
      if (!h) return 'CLOSED';
      if (h.state === 'OPEN' && now >= h.cooldownUntil) {
        h.state = 'HALF_OPEN';
        h.probeInFlight = false;
      }
      return h.state;
    }

    function getActiveMirrors(forFetch, allowCustomMirror) {
      const now = Date.now();
      const enabled = mirrors.filter(m => m.enabled && m.baseUrl && (allowCustomMirror || m.id !== 'custom'));
      const usable = [];
      const openList = [];
      for (let i = 0; i < enabled.length; i++) {
        const m = enabled[i];
        const st = getMirrorState(m, now);
        const h = healthMap.get(m.id);
        if (st === 'CLOSED') {
          usable.push(m);
        } else if (st === 'HALF_OPEN') {
          if (!forFetch || !h.probeInFlight) usable.push(m);
          else openList.push(m);
        } else {
          openList.push(m);
        }
      }
      const score = (m) => {
        const h = healthMap.get(m.id);
        const st = h ? h.state : 'CLOSED';
        const lat = h ? h.ewmaLatencyMs : 400;
        const pen = st === 'HALF_OPEN' ? 350 : 0;
        const boost = (h && h.successCount > 0 && st === 'CLOSED') ? -Math.min(180, Math.max(0, 400 - lat) * 0.5) : 0;
        return m.priority * 20 + lat * 0.25 + pen + boost;
      };
      usable.sort((a, b) => score(a) - score(b));
      if (!usable.length && openList.length) {
        openList.sort((a, b) => (healthMap.get(a.id).cooldownUntil || 0) - (healthMap.get(b.id).cooldownUntil || 0));
        usable.push(openList[0]);
      }
      return usable;
    }

    function safeRevoke(url) {
      if (!url || !/^blob:/i.test(url)) return;
      setTimeout(() => {
        try { if (P && P.URL && typeof P.URL.revokeObjectURL === 'function') P.URL.revokeObjectURL(url); } catch (e) {}
      }, 5000);
    }

    function evictMemIfNeeded() {
      const now = Date.now();
      if (memLru.size <= CFG.maxMemEntries && memBytes <= CFG.maxMemBytes) return;
      for (const [k, entry] of memLru.entries()) {
        if (memLru.size <= CFG.maxMemEntries && memBytes <= CFG.maxMemBytes) break;
        if (entry.refCount <= 0 && (now - entry.lastAccessAt) > CFG.revokeGraceMs) {
          memLru.delete(k);
          memBytes = Math.max(0, memBytes - (entry.size || 0));
          if (entry.isBlob) safeRevoke(entry.objectUrl);
        }
      }
      if (memLru.size > CFG.maxMemEntries * 1.25 || memBytes > CFG.maxMemBytes * 1.25) {
        for (const [k, entry] of memLru.entries()) {
          if (memLru.size <= CFG.maxMemEntries && memBytes <= CFG.maxMemBytes) break;
          memLru.delete(k);
          memBytes = Math.max(0, memBytes - (entry.size || 0));
          if (entry.isBlob) safeRevoke(entry.objectUrl);
        }
      }
    }

    function putMem(assetKey, objectUrl, sourceUrl, mirrorId, size, isBlob) {
      const prev = memLru.get(assetKey);
      if (prev) {
        memBytes = Math.max(0, memBytes - (prev.size || 0));
        if (prev.isBlob && prev.objectUrl !== objectUrl) safeRevoke(prev.objectUrl);
        memLru.delete(assetKey);
      }
      const now = Date.now();
      const sz = Number(size) || 0;
      const entry = {
        assetKey,
        objectUrl,
        sourceUrl: sourceUrl || '',
        mirrorId: mirrorId || '',
        size: sz,
        version: CFG.assetVersion,
        isBlob: !!isBlob,
        refCount: 0,
        createdAt: now,
        lastAccessAt: now,
        lastIdbTouchAt: now
      };
      memLru.set(assetKey, entry);
      memBytes += sz;
      negativeCache.delete(assetKey);
      evictMemIfNeeded();
      return entry;
    }

    function getSync(assetKey) {
      const k = String(assetKey || '').trim();
      if (!k) return '';
      const entry = memLru.get(k);
      if (entry && entry.version === CFG.assetVersion && entry.objectUrl) {
        entry.lastAccessAt = Date.now();
        memLru.delete(k);
        memLru.set(k, entry);
        hitsMem += 1;
        return entry.objectUrl;
      }
      return '';
    }

    function checkNegative(assetKey) {
      const neg = negativeCache.get(assetKey);
      if (!neg) return null;
      if (Date.now() < neg.expiresAt) return neg;
      negativeCache.delete(assetKey);
      return null;
    }

    function probeDirectImage(url, timeoutMs) {
      return new Promise(resolve => {
        const ImgCtor = (P && typeof P.Image === 'function') ? P.Image : (typeof Image === 'function' ? Image : null);
        if (!ImgCtor) { resolve({ ok: false, status: 0, ms: 0 }); return; }
        const t0 = Date.now();
        const im = new ImgCtor();
        let settled = false;
        let tid = null;
        const done = (ok) => {
          if (settled) return;
          settled = true;
          if (tid) { clearTimeout(tid); tid = null; }
          im.onload = null;
          im.onerror = null;
          if (!ok) { try { im.src = ''; } catch (e) {} }
          resolve({ ok: !!ok, status: ok ? 200 : 0, ms: Date.now() - t0 });
        };
        tid = setTimeout(() => done(false), timeoutMs || CFG.fetchTimeoutMs);
        im.onload = () => done(im.naturalWidth > 0);
        im.onerror = () => done(false);
        try { im.decoding = 'async'; } catch (e) {}
        im.src = url;
      });
    }

    function buildCandidates(relPath, explicitUrls, allowCustomMirror) {
      const cands = [];
      const seen = new Set();
      if (relPath) {
        const cleanRel = String(relPath).replace(/^\/+/, '');
        const active = getActiveMirrors(true, !!allowCustomMirror);
        for (let i = 0; i < active.length; i++) {
          const m = active[i];
          const u = m.baseUrl + cleanRel;
          if (!seen.has(u)) {
            seen.add(u);
            cands.push({ url: u, mirror: m });
          }
        }
      }
      if (Array.isArray(explicitUrls)) {
        for (let i = 0; i < explicitUrls.length; i++) {
          const u = String(explicitUrls[i] || '').trim();
          if (!u || seen.has(u)) continue;
          seen.add(u);
          cands.push({ url: u, mirror: matchMirrorByUrl(u) });
        }
      }
      return cands;
    }

    function hedgedRaceFetch(assetKey, cands) {
      if (!cands.length) {
        return Promise.resolve({ ok: false, assetKey, url: '', sourceUrl: '', mirrorId: '', from: 'none', reason: 'no_candidates' });
      }
      return new Promise(resolve => {
        let settled = false;
        let launched = 0;
        let finished = 0;
        let notFoundCount = 0;
        let errorCount = 0;
        const controllers = [];
        const timers = [];

        const clearAll = (keepIdx) => {
          for (let i = 0; i < timers.length; i++) { try { clearTimeout(timers[i]); } catch (e) {} }
          timers.length = 0;
          for (let i = 0; i < controllers.length; i++) {
            if (i === keepIdx) continue;
            try { if (controllers[i]) controllers[i].abort(); } catch (e) {}
          }
        };

        const finishAllFailed = () => {
          if (settled) return;
          settled = true;
          clearAll(-1);
          const all404 = notFoundCount > 0 && errorCount === 0;
          negativeCache.set(assetKey, {
            assetKey,
            reason: all404 ? 'not_found' : 'all_failed',
            expiresAt: Date.now() + (all404 ? CFG.negativeTtlMs : CFG.allFailedTtlMs)
          });
          resolve({ ok: false, assetKey, url: '', sourceUrl: '', mirrorId: '', from: 'none', reason: all404 ? 'not_found' : 'all_failed' });
        };

        const launchAt = (idx) => {
          if (settled || idx >= cands.length) return;
          launched += 1;
          const c = cands[idx];
          const m = c.mirror;
          const mId = m ? m.id : '';
          const h = mId ? healthMap.get(mId) : null;
          if (h && h.state === 'HALF_OPEN') h.probeInFlight = true;

          if (idx + 1 < cands.length) {
            const ht = setTimeout(() => { if (!settled) launchAt(idx + 1); }, CFG.hedgeDelayMs);
            timers.push(ht);
          }

          const onAttemptDone = (resObj) => {
            if (settled) return;
            finished += 1;
            if (resObj && resObj.ok) {
              settled = true;
              clearAll(idx);
              if (mId) recordMirrorSuccess(mId, resObj.ms);
              hitsNet += 1;
              if (resObj.blob && P && P.URL && typeof P.URL.createObjectURL === 'function') {
                const objUrl = P.URL.createObjectURL(resObj.blob);
                putMem(assetKey, objUrl, c.url, mId, resObj.blob.size, true);
                const now = Date.now();
                idbPutBlob({
                  assetKey,
                  blob: resObj.blob,
                  mime: resObj.mime || resObj.blob.type || 'image/webp',
                  size: resObj.blob.size || 0,
                  etag: resObj.etag || '',
                  sourceUrl: c.url,
                  mirrorId: mId,
                  version: CFG.assetVersion,
                  createdAt: now,
                  lastAccessAt: now,
                  expiresAt: now + CFG.idbRecordTtlMs
                });
                resolve({ ok: true, assetKey, url: objUrl, sourceUrl: c.url, mirrorId: mId, from: 'net' });
              } else {
                putMem(assetKey, c.url, c.url, mId, 0, false);
                resolve({ ok: true, assetKey, url: c.url, sourceUrl: c.url, mirrorId: mId, from: 'direct' });
              }
              return;
            }
            const is404 = !!(resObj && resObj.is404);
            if (is404) notFoundCount += 1;
            else errorCount += 1;
            if (mId) recordMirrorFailure(mId, is404);
            if (launched < cands.length && launched === finished) {
              launchAt(launched);
            } else if (finished >= cands.length) {
              finishAllFailed();
            }
          };

          // 非 CORS 自定义源或不支持 fetch 时降级 Image() 直连
          const useDirect = (m && !m.corsCapable) || typeof fetch !== 'function';
          if (useDirect) {
            acquireSlot().then(() => {
              if (settled) { releaseSlot(); return; }
              return probeDirectImage(c.url, CFG.fetchTimeoutMs).then(r => {
                releaseSlot();
                onAttemptDone({ ok: r.ok, is404: false, ms: r.ms });
              });
            });
            return;
          }

          acquireSlot().then(() => {
            if (settled) { releaseSlot(); return; }
            const ctrl = typeof AbortController === 'function' ? new AbortController() : null;
            controllers[idx] = ctrl;
            let timedOut = false;
            const t0 = Date.now();
            const fTid = setTimeout(() => {
              timedOut = true;
              try { if (ctrl) ctrl.abort(); } catch (e) {}
            }, CFG.fetchTimeoutMs);
            timers.push(fTid);
            const isSameOrigin = c.url.charAt(0) === '/';
            const fetchOpts = {
              signal: ctrl ? ctrl.signal : undefined,
              mode: isSameOrigin ? 'same-origin' : 'cors',
              credentials: isSameOrigin ? 'same-origin' : 'omit'
            };
            fetch(c.url, fetchOpts).then(resp => {
              if (!resp) throw new Error('empty_resp');
              if (resp.status === 404 || resp.status === 410) {
                clearTimeout(fTid);
                releaseSlot();
                onAttemptDone({ ok: false, is404: true, ms: Date.now() - t0 });
                return;
              }
              if (!resp.ok) {
                clearTimeout(fTid);
                releaseSlot();
                onAttemptDone({ ok: false, is404: false, ms: Date.now() - t0 });
                return;
              }
              const ct = String((resp.headers && resp.headers.get && resp.headers.get('content-type')) || '');
              const etag = String((resp.headers && resp.headers.get && resp.headers.get('etag')) || '');
              const ctClean = ct.split(';')[0].trim().toLowerCase();
              if (ctClean && RASTER_MIME_DENY_RE.test(ctClean)) {
                clearTimeout(fTid);
                releaseSlot();
                onAttemptDone({ ok: false, is404: false, ms: Date.now() - t0 });
                return;
              }
              return resp.blob().then(blob => {
                clearTimeout(fTid);
                releaseSlot();
                return isValidRasterBlob(blob, ct).then(valid => {
                  const mime = ctClean || (blob && blob.type) || 'image/webp';
                  if (valid) {
                    onAttemptDone({ ok: true, blob, mime, etag, ms: Date.now() - t0 });
                  } else {
                    onAttemptDone({ ok: false, is404: false, ms: Date.now() - t0 });
                  }
                });
              });
            }).catch(err => {
              clearTimeout(fTid);
              releaseSlot();
              if (settled) return;
              // 所有内置与自定义镜像在 CORS/fetch 失败（非超时取消）时均降级 Image() 直连
              const isCorsOrFetchErr = !timedOut && err && err.name !== 'AbortError';
              if (isCorsOrFetchErr) {
                if (m) m.corsCapable = false;
                probeDirectImage(c.url, CFG.fetchTimeoutMs).then(r => {
                  onAttemptDone({ ok: r.ok, is404: false, ms: r.ms });
                });
                return;
              }
              onAttemptDone({ ok: false, is404: false, ms: Date.now() - t0 });
            });
          });
        };

        launchAt(0);
      });
    }

    function resolveSingle(assetKey, relPath, urls, allowCustomMirror) {
      const k = String(assetKey || '').trim();
      if (!k) return Promise.resolve({ ok: false, assetKey: '', url: '', sourceUrl: '', mirrorId: '', from: 'none', reason: 'empty_key' });
      const syncHit = getSync(k);
      if (syncHit) {
        const e = memLru.get(k);
        return Promise.resolve({ ok: true, assetKey: k, url: syncHit, sourceUrl: e ? e.sourceUrl : '', mirrorId: e ? e.mirrorId : '', from: 'mem' });
      }
      const neg = checkNegative(k);
      if (neg) {
        return Promise.resolve({ ok: false, assetKey: k, url: '', sourceUrl: '', mirrorId: '', from: 'none', reason: neg.reason });
      }
      if (inflight.has(k)) return inflight.get(k);
      const p = (async () => {
        try {
          const rec = await idbGetBlob(k);
          const now = Date.now();
          if (rec && rec.blob && rec.version === CFG.assetVersion && (!rec.expiresAt || rec.expiresAt > now)) {
            if (P && P.URL && typeof P.URL.createObjectURL === 'function') {
              const objUrl = P.URL.createObjectURL(rec.blob);
              putMem(k, objUrl, rec.sourceUrl || '', rec.mirrorId || '', rec.size || rec.blob.size || 0, true);
              hitsIdb += 1;
              if (!rec.lastAccessAt || (now - rec.lastAccessAt) >= CFG.idbTouchIntervalMs) idbTouch(rec);
              return { ok: true, assetKey: k, url: objUrl, sourceUrl: rec.sourceUrl || '', mirrorId: rec.mirrorId || '', from: 'idb' };
            }
          }
          const cands = buildCandidates(relPath, urls, !!allowCustomMirror);
          return await hedgedRaceFetch(k, cands);
        } finally {
          inflight.delete(k);
        }
      })();
      inflight.set(k, p);
      return p;
    }

    async function resolve(assetKey, opts) {
      const o = (opts && typeof opts === 'object') ? opts : {};
      const allowCustom = !!o.allowCustomMirror;
      const res = await resolveSingle(assetKey, o.relPath || '', o.urls || null, allowCustom);
      if (res && res.ok) return res;
      const fbs = Array.isArray(o.fallbackKeys) ? o.fallbackKeys : [];
      for (let i = 0; i < fbs.length; i++) {
        const fb = fbs[i];
        const fk = typeof fb === 'string' ? fb : (fb && fb.assetKey);
        if (!fk || fk === assetKey) continue;
        let fRel = (fb && typeof fb === 'object' && fb.relPath) ? fb.relPath : '';
        if (!fRel && /^diff:/i.test(fk)) {
          fRel = fk.slice(5).split('/').map(seg => encodeURIComponent(seg)).join('/');
        }
        const fRes = await resolveSingle(fk, fRel, (fb && fb.urls) || null, allowCustom);
        if (fRes && fRes.ok) return fRes;
      }
      return res;
    }

    let _attachSeq = 0;
    function attachImg(imgEl, assetKey, opts) {
      if (!imgEl) return;
      const o = (opts && typeof opts === 'object') ? opts : {};
      const k = String(assetKey || '').trim();
      const tok = String(++_attachSeq);
      try { imgEl.dataset.czAssetTok = tok; } catch (e) {}
      const syncHit = k ? getSync(k) : '';
      if (syncHit) {
        if (imgEl.tagName === 'IMG') {
          if (imgEl.getAttribute('src') !== syncHit) imgEl.src = syncHit;
        }
        if (typeof o.onSuccess === 'function') {
          try { o.onSuccess({ ok: true, assetKey: k, url: syncHit, from: 'mem' }); } catch (e) {}
        }
        return;
      }
      resolve(k, o).then(res => {
        if (!imgEl.isConnected) return;
        try { if (imgEl.dataset.czAssetTok !== tok) return; } catch (e) {}
        if (res && res.ok && res.url) {
          if (imgEl.tagName === 'IMG') {
            imgEl.src = res.url;
          }
          if (typeof o.onSuccess === 'function') {
            try { o.onSuccess(res); } catch (e) {}
          }
        } else if (typeof o.onFail === 'function') {
          try { o.onFail(res); } catch (e) {}
        }
      });
    }

    function getOrderedUrls(relPath, allowCustomMirror) {
      const cleanRel = String(relPath || '').replace(/^\/+/, '');
      if (!cleanRel) return [];
      const active = getActiveMirrors(false, !!allowCustomMirror);
      const out = [];
      const seen = new Set();
      for (let i = 0; i < active.length; i++) {
        const u = active[i].baseUrl + cleanRel;
        if (!seen.has(u)) { seen.add(u); out.push(u); }
      }
      return out;
    }

    function getPrimaryBase(allowCustomMirror) {
      const active = getActiveMirrors(false, !!allowCustomMirror);
      return (active.length && active[0].baseUrl) ? active[0].baseUrl : GH_DIFF_DEFAULT;
    }

    function reportSuccess(url, ms) {
      const m = matchMirrorByUrl(url);
      if (m) recordMirrorSuccess(m.id, ms);
    }

    function reportFailure(url, status) {
      const m = matchMirrorByUrl(url);
      const isNotFound = status === 404 || status === 410 || status === true;
      if (m) recordMirrorFailure(m.id, isNotFound);
    }

    async function setAssetVersion(ver) {
      const next = String(ver || '').trim();
      if (!next || next === CFG.assetVersion) return;
      CFG.assetVersion = next;
      negativeCache.clear();
      const db = await openDb();
      if (!db) return;
      try {
        const tx = db.transaction(['blobs', 'meta'], 'readwrite');
        const store = tx.objectStore('blobs');
        const curReq = store.openCursor();
        curReq.onsuccess = () => {
          const c = curReq.result;
          if (!c) return;
          if (c.value && c.value.version !== next) {
            try { c.delete(); } catch (e) {}
          }
          c.continue();
        };
        tx.objectStore('meta').put({ key: 'state', assetVersion: next, totalBytes: 0, entryCount: 0, updatedAt: Date.now() });
      } catch (e) {}
    }

    function clearCustomIdbBlobs() {
      return openDb().then(db => {
        if (!db) return 0;
        return new Promise(resolveDone => {
          let removed = 0;
          try {
            const tx = db.transaction('blobs', 'readwrite');
            const store = tx.objectStore('blobs');
            const curReq = store.openCursor();
            curReq.onsuccess = () => {
              const c = curReq.result;
              if (!c) { resolveDone(removed); return; }
              if (c.value && c.value.mirrorId === 'custom') {
                try {
                  idbTotalBytes = Math.max(0, idbTotalBytes - (Number(c.value.size) || 0));
                  idbEntryCount = Math.max(0, idbEntryCount - 1);
                  c.delete();
                  removed += 1;
                } catch (err) {
                  if (typeof console !== 'undefined' && console.warn) console.warn('[ChordCache] cursor delete:', err);
                }
              }
              c.continue();
            };
            curReq.onerror = () => resolveDone(removed);
          } catch (err) {
            if (typeof console !== 'undefined' && console.warn) console.warn('[ChordCache] clearCustomIdbBlobs:', err);
            resolveDone(removed);
          }
        });
      }).catch(() => 0);
    }

    function setCustomBase(base) {
      const norm = sanitizeDiffBase(base);
      const prev = mirrors[0].baseUrl;
      mirrors[0].baseUrl = norm;
      mirrors[0].enabled = !!norm;
      mirrors[0].corsCapable = true;
      if (norm !== prev) {
        healthMap.set('custom', makeHealth('custom'));
        clearMemory();
        clearCustomIdbBlobs();
        DIFF_BASE_VER += 1;
        try {
          const EvCtor = P.CustomEvent || (typeof CustomEvent === 'function' ? CustomEvent : null);
          if (EvCtor && typeof P.dispatchEvent === 'function') {
            P.dispatchEvent(new EvCtor('nj:diff-base-updated', { detail: { url: norm, version: DIFF_BASE_VER, source: 'assetCache' } }));
          }
        } catch (err) {
          if (typeof console !== 'undefined' && console.warn) console.warn('[ChordCache] setCustomBase event:', err);
        }
      }
    }

    function warmUp(items) {
      if (!Array.isArray(items)) return;
      items.slice(0, 12).forEach(it => {
        if (it && it.assetKey) resolve(it.assetKey, { relPath: it.relPath, urls: it.urls }).catch(() => {});
      });
    }

    async function invalidate(keyOrPrefix) {
      const pfx = String(keyOrPrefix || '').trim();
      if (!pfx) return 0;
      let count = 0;
      for (const [k, entry] of Array.from(memLru.entries())) {
        if (k === pfx || k.indexOf(pfx) === 0) {
          memLru.delete(k);
          memBytes = Math.max(0, memBytes - (entry.size || 0));
          if (entry.isBlob) safeRevoke(entry.objectUrl);
          count += 1;
        }
      }
      for (const k of Array.from(negativeCache.keys())) {
        if (k === pfx || k.indexOf(pfx) === 0) negativeCache.delete(k);
      }
      const db = await openDb();
      if (db) {
        await new Promise(resolveDone => {
          try {
            const tx = db.transaction('blobs', 'readwrite');
            const store = tx.objectStore('blobs');
            const curReq = store.openCursor();
            curReq.onsuccess = () => {
              const c = curReq.result;
              if (!c) { resolveDone(); return; }
              if (c.key === pfx || String(c.key).indexOf(pfx) === 0) {
                try { c.delete(); count += 1; } catch (e) {}
              }
              c.continue();
            };
            curReq.onerror = () => resolveDone();
          } catch (e) { resolveDone(); }
        });
      }
      return count;
    }

    function clearMemory() {
      for (const entry of memLru.values()) {
        if (entry.isBlob) safeRevoke(entry.objectUrl);
      }
      memLru.clear();
      memBytes = 0;
      negativeCache.clear();
    }

    async function clearAll() {
      clearMemory();
      const db = await openDb();
      if (!db) return;
      await new Promise(resolveDone => {
        try {
          const tx = db.transaction(['blobs', 'meta'], 'readwrite');
          tx.objectStore('blobs').clear();
          tx.objectStore('meta').clear();
          tx.oncomplete = () => { idbTotalBytes = 0; idbEntryCount = 0; resolveDone(); };
          tx.onerror = () => resolveDone();
        } catch (e) { resolveDone(); }
      });
    }

    function resetCircuitBreakers() {
      mirrors.forEach(m => healthMap.set(m.id, makeHealth(m.id)));
      negativeCache.clear();
    }

    function getStats() {
      return {
        memEntries: memLru.size,
        memBytes,
        idbEntries: idbEntryCount,
        idbBytes: idbTotalBytes,
        inflight: inflight.size,
        hitsMem,
        hitsIdb,
        hitsNet,
        mirrors: mirrors.map(m => Object.assign({ baseUrl: m.baseUrl, enabled: m.enabled, corsCapable: m.corsCapable }, healthMap.get(m.id)))
      };
    }

    if (!P.__chordAssetCachePagehideBound) {
      P.__chordAssetCachePagehideBound = true;
      try {
        P.addEventListener('pagehide', () => {
          try {
            for (const entry of memLru.values()) {
              if (entry.isBlob && entry.objectUrl) P.URL.revokeObjectURL(entry.objectUrl);
            }
          } catch (e) {}
        });
      } catch (e) {}
    }

    return {
      version: '1.2.0',
      getSync,
      resolve,
      attachImg,
      getOrderedUrls,
      getPrimaryBase,
      reportSuccess,
      reportFailure,
      setAssetVersion,
      setCustomBase,
      clearCustomIdbBlobs,
      warmUp,
      invalidate,
      clearMemory,
      clearAll,
      resetCircuitBreakers,
      getStats
    };
  }
  const assetCache = (P.__chordAssetCacheV1 && P.__chordAssetCacheV1.version === '1.2.0')
    ? P.__chordAssetCacheV1
    : (P.__chordAssetCacheV1 = createChordAssetCacheV1());
  try { P.dispatchEvent(new CustomEvent('nj:asset-cache-ready', { detail: { version: assetCache.version } })); } catch (e) {}
  function isValidDiffManifest(j) {
    if (!j || typeof j !== 'object' || Array.isArray(j)) return false;
    const keys = Object.keys(j);
    if (!keys.length) return false;
    return keys.some(k => j[k] && typeof j[k] === 'object' && !Array.isArray(j[k]) && Object.keys(j[k]).length > 0);
  }
  const DIFFS = [
    '微笑', '大笑', '得意', '疑惑', '凝重',
    '生气', '嫌厌', '无语', '惊讶', '黑化',
    '慌张', '委屈', '哀伤', '疲惫', '战损',
    '害羞', '羞恼', '魅惑', '动情', '失神'
  ];
  const DALIAS = {
    '常态': '', '平静': '',
    '笑': '微笑', '浅笑': '微笑', '温柔': '微笑', '开心': '微笑', '羁绊': '微笑',
    '开怀': '大笑', '欢呼': '大笑', '狂喜': '大笑', '哈哈': '大笑', '爽朗': '大笑',
    '坏笑': '得意', '腹黑': '得意', '傲娇': '得意', '嚣张': '得意', '嘲笑': '得意', '自信': '得意',
    '困惑': '疑惑', '不解': '疑惑', '思考': '疑惑', '好奇': '疑惑', '迷茫': '疑惑',
    '严肃': '凝重', '冷淡': '凝重', '认真': '凝重', '战斗': '凝重', '奥义': '凝重', '警戒': '凝重',
    '怒': '生气', '愤怒': '生气', '吃醋': '生气', '不满': '生气', '发火': '生气', '怒斥': '生气',
    '嫌弃': '嫌厌', '厌恶': '嫌厌', '鄙夷': '嫌厌', '轻蔑': '嫌厌', '恶心': '嫌厌', '不屑': '嫌厌',
    '黑线': '无语', '白眼': '无语', '翻白眼': '无语', '敷衍': '无语', '一言难尽': '无语',
    '吃惊': '惊讶', '震惊': '惊讶', '惊愕': '惊讶', '呆住': '惊讶',
    '病娇': '黑化', '失谐': '黑化', '狂气': '黑化', '阴沉': '黑化',
    '心虚': '慌张', '惊恐': '慌张', '畏惧': '慌张', '害怕': '慌张', '慌乱': '慌张',
    '含泪': '委屈', '撒娇哭': '委屈', '可怜': '委屈',
    '悲伤': '哀伤', '伤心': '哀伤', '难过': '哀伤', '绝望': '哀伤', '哭': '哀伤', '哭泣': '哀伤',
    '累': '疲惫', '困': '疲惫', '虚脱': '疲惫', '喘气': '疲惫',
    '吃痛': '战损', '受伤': '战损', '负伤': '战损', '疼': '战损', '痛': '战损',
    '羞': '害羞', '脸红': '害羞', '娇羞': '害羞', '羞涩': '害羞', '害臊': '害羞',
    '羞愤': '羞恼', '傲娇脸红': '羞恼', '嘴硬': '羞恼', '强撑': '羞恼',
    '挑逗': '魅惑', '撩拨': '魅惑', '妩媚': '魅惑', '诱惑': '魅惑',
    '微醺': '动情', '醉': '动情', '发热': '动情', '迷离': '动情',
    '沉沦': '失神', '绝顶': '失神', '高潮': '失神', '迷乱': '失神', '崩溃': '失神'
  };
  let DEFAULT_MAN = null;
  let CUSTOM_MAN = null;
  let DEFAULT_MAN_MAP = Object.create(null);
  let DEFAULT_MAN_NORM = Object.create(null);
  let CUSTOM_MAN_MAP = Object.create(null);
  let CUSTOM_MAN_NORM = Object.create(null);
  let CUSTOM_MAN_ROOT = '';
  let CUSTOM_ROOT_STATE = 'idle'; // idle | loading | ok | bad
  let MAN_VER = 0;
  let _defaultManLoading = false;
  let _defaultManRetryAttempt = 0;
  let _defaultManRetryTimer = null;
  const MANIFEST_TIMEOUT_MS = 4500;
  const FORBIDDEN_PROTO_KEYS = Object.create(null);
  FORBIDDEN_PROTO_KEYS['__proto__'] = 1;
  FORBIDDEN_PROTO_KEYS['constructor'] = 1;
  FORBIDDEN_PROTO_KEYS['prototype'] = 1;
  const CHAR_ALIAS_MAP = Object.create(null);
  function _baseNormKey(raw) {
    let s = String(raw || '').trim();
    if (!s) return '';
    if (typeof s.normalize === 'function') {
      try { s = s.normalize('NFC'); } catch (err) { void err; }
    }
    if (FORBIDDEN_PROTO_KEYS[s.toLowerCase()]) return '';
    const clean = s.replace(/[·•・.\s\u3000_-]+/g, '');
    if (!clean || FORBIDDEN_PROTO_KEYS[clean.toLowerCase()]) return '';
    return clean;
  }
  function normCharKey(raw) {
    const clean = _baseNormKey(raw);
    if (!clean) return '';
    if (DEFAULT_MAN_NORM[clean] || CHAR_ALIAS_MAP[clean]) {
      return CHAR_ALIAS_MAP[clean] || clean;
    }
    // 保留 #\d+ / \d+号 实例号，仅在去括号后命中原卡 DEFAULT_MAN 或 ALIAS_MAP 时才折括号
    const folded = clean.replace(/[（(][^()（）]*[）)]/g, '');
    if (folded && folded !== clean && (DEFAULT_MAN_NORM[folded] || CHAR_ALIAS_MAP[folded])) {
      return CHAR_ALIAS_MAP[folded] || folded;
    }
    return clean;
  }
  function isBuiltinChar(rawName) {
    const s = String(rawName || '').trim();
    if (!s) return false;
    if (Object.prototype.hasOwnProperty.call(DEFAULT_MAN_MAP, s)) return true;
    const nk = normCharKey(s);
    return !!(nk && DEFAULT_MAN_NORM[nk]);
  }
  function fetchJsonWithTimeout(url, ms) {
    const ctrl = typeof AbortController === 'function' ? new AbortController() : null;
    const tid = ctrl ? setTimeout(() => { try { ctrl.abort(); } catch (e) {} }, ms) : null;
    const t0 = Date.now();
    return fetch(url, ctrl ? { signal: ctrl.signal } : undefined)
      .then(r => {
        if (!r) return { ok: false, status: 0, json: null, ms: Date.now() - t0 };
        if (!r.ok) return { ok: false, status: r.status, json: null, ms: Date.now() - t0 };
        return r.json().then(j => ({ ok: true, status: r.status, json: j, ms: Date.now() - t0 }));
      })
      .finally(() => { if (tid) clearTimeout(tid); });
  }
  const DIFF_IMG_EXT_RE = /\.(?:webp|png|jpe?g|gif|avif|bmp|svg)$/i;
  const MAP_NAME_ALIAS = Object.freeze({ '琉璃绘本庭': '残页黑森林' });
  function encodeDiffPathSegments(rel) {
    return String(rel || '').replace(/^\/+/, '').split('/').filter(Boolean).map(seg => {
      try { return encodeURIComponent(decodeURIComponent(seg)); } catch (e) { return encodeURIComponent(seg); }
    }).join('/');
  }
  function resolveDiffAsset(canon, key, rawVal) {
    const nm = String(canon || '').trim();
    const k = String(key || '微笑').trim() || '微笑';
    const v = String(rawVal || '').trim().replace(/^\/+/, '');
    if (v && (v.indexOf('/') >= 0 || DIFF_IMG_EXT_RE.test(v))) {
      const rawRel = v.indexOf('/') >= 0 ? v : (nm + '/' + v);
      const decodedRel = rawRel.split('/').filter(Boolean).map(seg => {
        try { return decodeURIComponent(seg); } catch (e) { return seg; }
      }).join('/');
      return {
        relPath: encodeDiffPathSegments(decodedRel),
        assetKey: 'diff:' + decodedRel
      };
    }
    const ext = v.replace(/^\.+/, '') || 'webp';
    return {
      relPath: encodeURIComponent(nm) + '/' + encodeURIComponent(k) + '.' + ext,
      assetKey: 'diff:' + nm + '/' + k + '.' + ext
    };
  }
  function normalizeManifestEntryMap(canon, rawFiles) {
    if (!rawFiles || typeof rawFiles !== 'object') return {};
    const out = {};
    const fks = Object.keys(rawFiles);
    for (let i = 0; i < fks.length; i++) {
      const fk = fks[i];
      const fv = String(rawFiles[fk] || '').trim().replace(/^\/+/, '');
      if (!fv) continue;
      if (fv.indexOf('/') >= 0 || DIFF_IMG_EXT_RE.test(fv)) {
        out[fk] = fv.indexOf('/') >= 0 ? fv : (canon + '/' + fv);
      } else {
        out[fk] = fv.replace(/^\.+/, '') || 'webp';
      }
    }
    return out;
  }
  function buildSingleManifestIndex(rawObj) {
    const map = Object.create(null);
    const normMap = Object.create(null);
    if (!rawObj || typeof rawObj !== 'object') return { map, normMap };
    const ks = Object.keys(rawObj);
    for (let i = 0; i < ks.length; i++) {
      const k = ks[i];
      if (!k || Object.prototype.hasOwnProperty.call(FORBIDDEN_PROTO_KEYS, k)) continue;
      const val = rawObj[k];
      if (!val || typeof val !== 'object') continue;
      const nk = _baseNormKey(k);
      if (nk && !normMap[nk]) normMap[nk] = k;
      map[k] = normalizeManifestEntryMap(k, val);
    }
    return { map, normMap };
  }
  function rebuildMergedManifest() {
    // 物理分离 DEFAULT_MAN 与 CUSTOM_MAN，禁止 Object.assign 混并污染
    const defIdx = buildSingleManifestIndex(DEFAULT_MAN);
    DEFAULT_MAN_MAP = defIdx.map;
    DEFAULT_MAN_NORM = defIdx.normMap;
    const cusIdx = buildSingleManifestIndex((CUSTOM_ROOT_STATE === 'ok' && CUSTOM_MAN) ? CUSTOM_MAN : null);
    CUSTOM_MAN_MAP = cusIdx.map;
    CUSTOM_MAN_NORM = cusIdx.normMap;
    MAN_VER += 1;
    // 不在 manifest 到达时调用 setAssetVersion() 全量清空 IDB/memLru，避免清缓存卡顿与头像重刷闪烁
    schedule(true);
  }
  function resolveDefaultManEntry(rawName) {
    const s = String(rawName || '').trim();
    if (!s) return null;
    if (Object.prototype.hasOwnProperty.call(DEFAULT_MAN_MAP, s)) return { name: s, files: DEFAULT_MAN_MAP[s] };
    const nk = normCharKey(s);
    const canon = nk ? DEFAULT_MAN_NORM[nk] : '';
    if (canon && Object.prototype.hasOwnProperty.call(DEFAULT_MAN_MAP, canon)) return { name: canon, files: DEFAULT_MAN_MAP[canon] };
    return null;
  }
  function resolveCustomManEntry(rawName) {
    if (CUSTOM_ROOT_STATE !== 'ok') return null;
    const s = String(rawName || '').trim();
    if (!s) return null;
    if (Object.prototype.hasOwnProperty.call(CUSTOM_MAN_MAP, s)) return { name: s, files: CUSTOM_MAN_MAP[s] };
    const nk = normCharKey(s);
    const canon = nk ? CUSTOM_MAN_NORM[nk] : '';
    if (canon && Object.prototype.hasOwnProperty.call(CUSTOM_MAN_MAP, canon)) return { name: canon, files: CUSTOM_MAN_MAP[canon] };
    return null;
  }
  function resolveManEntry(rawName) {
    return resolveDefaultManEntry(rawName) || resolveCustomManEntry(rawName);
  }
  function shouldPreferCustomMirror(rawName) {
    if (CUSTOM_ROOT_STATE !== 'ok' || !CUSTOM_MAN_ROOT) return false;
    if (resolveCustomManEntry(rawName)) return true;
    return !isBuiltinChar(rawName);
  }
  function refreshDiffManifest(force) {
    if (force && assetCache && typeof assetCache.resetCircuitBreakers === 'function') {
      assetCache.resetCircuitBreakers();
      _defaultManRetryAttempt = 0;
      if (_defaultManRetryTimer) { clearTimeout(_defaultManRetryTimer); _defaultManRetryTimer = null; }
    }
    const curCustom = getCustomDiffRoot();
    if (assetCache && typeof assetCache.setCustomBase === 'function') {
      assetCache.setCustomBase(curCustom);
    }
    if (!DEFAULT_MAN && !_defaultManLoading) {
      _defaultManLoading = true;
      (async () => {
        const ordered = (assetCache && typeof assetCache.getOrderedUrls === 'function')
          ? assetCache.getOrderedUrls('manifest.json')
          : GH_DIFF_MIRRORS.map(r => r + 'manifest.json');
        const roots = Array.from(new Set(ordered.map(u => u.replace(/manifest\.json$/i, '')).concat(GH_DIFF_MIRRORS)));
        let loaded = null;
        for (let i = 0; i < roots.length; i++) {
          const root = roots[i];
          if (curCustom && root === curCustom) continue;
          const url = root + 'manifest.json?t=' + Date.now();
          try {
            const res = await fetchJsonWithTimeout(url, MANIFEST_TIMEOUT_MS);
            if (res.ok && isValidDiffManifest(res.json)) {
              loaded = res.json;
              DEFAULT_MAN_ROOT = root;
              if (assetCache) assetCache.reportSuccess(root + 'manifest.json', res.ms);
              break;
            }
            if (assetCache) assetCache.reportFailure(root + 'manifest.json', res.status);
          } catch (e) {
            if (assetCache) assetCache.reportFailure(root + 'manifest.json', 0);
          }
        }
        _defaultManLoading = false;
        if (loaded) {
          DEFAULT_MAN = loaded;
          _defaultManRetryAttempt = 0;
          if (_defaultManRetryTimer) { clearTimeout(_defaultManRetryTimer); _defaultManRetryTimer = null; }
          rebuildMergedManifest();
        } else {
          // 全超时/失败时保持 DEFAULT_MAN = null，允许 .webp 乐观加载并指数退避重试
          DEFAULT_MAN = null;
          const delays = [5000, 15000, 30000, 60000];
          const delay = delays[Math.min(_defaultManRetryAttempt, delays.length - 1)];
          _defaultManRetryAttempt += 1;
          if (_defaultManRetryTimer) clearTimeout(_defaultManRetryTimer);
          _defaultManRetryTimer = setTimeout(() => {
            _defaultManRetryTimer = null;
            if (!DEFAULT_MAN) refreshDiffManifest(false);
          }, delay);
          schedule(true);
        }
      })();
    }
    if (!curCustom) {
      if (CUSTOM_MAN_ROOT || CUSTOM_ROOT_STATE !== 'idle' || CUSTOM_MAN) {
        CUSTOM_MAN_ROOT = '';
        CUSTOM_MAN = null;
        CUSTOM_ROOT_STATE = 'idle';
        rebuildMergedManifest();
      }
      return;
    }
    if (!force && curCustom === CUSTOM_MAN_ROOT && (CUSTOM_ROOT_STATE === 'ok' || CUSTOM_ROOT_STATE === 'loading' || CUSTOM_ROOT_STATE === 'bad')) {
      return;
    }
    CUSTOM_MAN_ROOT = curCustom;
    CUSTOM_MAN = null;
    CUSTOM_ROOT_STATE = 'loading';
    const targetRoot = curCustom;
    fetchJsonWithTimeout(targetRoot + 'manifest.json?t=' + Date.now(), MANIFEST_TIMEOUT_MS)
      .then(res => {
        if (CUSTOM_MAN_ROOT !== targetRoot) return;
        if (res && res.ok && isValidDiffManifest(res.json)) {
          CUSTOM_MAN = res.json;
          CUSTOM_ROOT_STATE = 'ok';
          if (assetCache) assetCache.reportSuccess(targetRoot + 'manifest.json', res.ms);
        } else {
          CUSTOM_MAN = null;
          CUSTOM_ROOT_STATE = 'bad';
          if (assetCache) assetCache.reportFailure(targetRoot + 'manifest.json', res ? res.status : 0);
        }
        rebuildMergedManifest();
      })
      .catch(() => {
        if (CUSTOM_MAN_ROOT !== targetRoot) return;
        CUSTOM_MAN = null;
        CUSTOM_ROOT_STATE = 'bad';
        if (assetCache) assetCache.reportFailure(targetRoot + 'manifest.json', 0);
        rebuildMergedManifest();
      });
  }
  // 去除返回 308 重定向的 hf-mirror.com，避免阻塞图片回退链；仅保留直连 huggingface.co 作为末位兜底
  const HF_DIFF_MIRRORS = [
    'https://huggingface.co/datasets/hufxvg506-png/solfachord-assets/resolve/main/'
  ];
  function expandCustomMirrorRoots(base) {
    const out = [];
    const norm = String(base || '').trim().replace(/\/+$/, '');
    if (!norm) return out;
    const root = norm + '/';
    out.push(root);
    if (/^https?:\/\/hf-mirror\.com\//i.test(root)) {
      out.push(root.replace(/^https?:\/\/hf-mirror\.com\//i, 'https://huggingface.co/'));
    }
    return out;
  }
  function resolveMapRelCandidates(rawDistOrRel) {
    let s = String(rawDistOrRel || '').trim().replace(/^\/+/, '');
    if (!s) return [];
    const hasMapsPrefix = /^maps\//i.test(s);
    if (hasMapsPrefix) s = s.slice(5);
    try { s = decodeURIComponent(s); } catch (e) {}
    const mExt = s.match(DIFF_IMG_EXT_RE);
    const ext = mExt ? mExt[0] : '.webp';
    const baseName = mExt ? s.slice(0, -ext.length) : s;
    const mapped = MAP_NAME_ALIAS[baseName];
    const out = [];
    if (mapped) out.push('maps/' + encodeURIComponent(mapped + '.webp'));
    const origRel = 'maps/' + encodeURIComponent(baseName + ext);
    if (out.indexOf(origRel) < 0) out.push(origRel);
    return out;
  }
  function buildMapUrls(distName) {
    const rels = resolveMapRelCandidates(distName);
    if (!rels.length) return [];
    const out = [];
    const seen = new Set();
    const push = (u) => {
      const s = String(u || '').trim();
      if (!s || seen.has(s)) return;
      seen.add(s);
      out.push(s);
    };
    rels.forEach(rel => {
      const ordered = (assetCache && typeof assetCache.getOrderedUrls === 'function')
        ? assetCache.getOrderedUrls(rel)
        : GH_DIFF_MIRRORS.map(r => r + rel);
      ordered.forEach(push);
      push('/img/chord_diff/' + rel);
    });
    return out;
  }
  function buildFaceDirectChain(canon, key, files, opts) {
    const nm = String(canon || '').trim();
    if (!nm) return [];
    const allowCustom = !!(opts && opts.allowCustom);
    const encN = encodeURIComponent(nm);
    const k = key || '微笑';
    const defEntry = resolveDefaultManEntry(nm);
    const defFiles = files || (defEntry && defEntry.files) || {};
    const infoM = resolveDiffAsset(nm, k, defFiles[k]);
    const infoS = resolveDiffAsset(nm, '微笑', defFiles['微笑']);
    const relM = infoM.relPath;
    const relS = infoS.relPath;
    const out = [];
    const seen = new Set();
    const push = (u) => {
      const s = String(u || '').trim();
      if (!s || /^blob:/i.test(s) || seen.has(s)) return;
      seen.add(s);
      out.push(s);
    };
    if (allowCustom && CUSTOM_ROOT_STATE === 'ok' && CUSTOM_MAN_ROOT) {
      const cusRoots = expandCustomMirrorRoots(CUSTOM_MAN_ROOT);
      const cusEntry = resolveCustomManEntry(nm);
      const cusFiles = (cusEntry && cusEntry.files) || null;
      const ck = (cusFiles && cusFiles[k]) ? k : ((cusFiles && cusFiles['微笑']) ? '微笑' : k);
      const cRelM = resolveDiffAsset(nm, ck, (cusFiles && cusFiles[ck]) || defFiles[ck]).relPath;
      const cRelS = resolveDiffAsset(nm, '微笑', (cusFiles && cusFiles['微笑']) || defFiles['微笑']).relPath;
      cusRoots.forEach(r => {
        push(r + cRelM);
        if (ck !== '微笑') push(r + cRelS);
      });
    }
    const orderedM = (assetCache && typeof assetCache.getOrderedUrls === 'function')
      ? assetCache.getOrderedUrls(relM, false)
      : GH_DIFF_MIRRORS.map(r => r + relM);
    const orderedS = k !== '微笑'
      ? ((assetCache && typeof assetCache.getOrderedUrls === 'function') ? assetCache.getOrderedUrls(relS, false) : GH_DIFF_MIRRORS.map(r => r + relS))
      : [];
    // 优先远程直连 HTTPS 镜像（fastly / raw 优先，避免 308 阻塞）
    orderedM.forEach(u => { if (/^https?:\/\//i.test(u)) push(u); });
    orderedS.forEach(u => { if (/^https?:\/\//i.test(u)) push(u); });
    // 本地差分目录与 /img/chord_avatars/ 优先于 HF 末位兜底
    orderedM.forEach(u => { if (u.charAt(0) === '/') push(u); });
    orderedS.forEach(u => { if (u.charAt(0) === '/') push(u); });
    push('/img/chord_diff/' + relM);
    if (k !== '微笑') push('/img/chord_diff/' + relS);
    push('/img/chord_avatars/' + encN + '.webp');
    push('/img/chord_avatars/' + encN + '.png');
    push('/img/chord_avatars/' + encN + '.jpg');
    // 末位 huggingface 直连兜底
    HF_DIFF_MIRRORS.forEach(r => push(r + relM));
    if (k !== '微笑') HF_DIFF_MIRRORS.forEach(r => push(r + relS));
    return out;
  }
  const NPC_AV_KEY = 'st_chord_npc_avatars_v1';
  const NPC_AV_SCHEMA_VER = 1;
  const NPC_AV_MAX_ENTRIES = 32;
  const NPC_AV_MAX_ITEM_BYTES = 32 * 1024;
  const NPC_AV_MAX_TOTAL_BYTES = 512 * 1024;
  const AVATAR_FILE_MAX_BYTES = 10 * 1024 * 1024;
  let NPC_AV_VER = 0;
  function _readNpcAvatarStore() {
    const items = Object.create(null);
    try {
      const raw = (P.localStorage && P.localStorage.getItem(NPC_AV_KEY)) || '';
      if (!raw) return { schemaVersion: NPC_AV_SCHEMA_VER, items };
      const parsed = JSON.parse(raw);
      const src = (parsed && typeof parsed === 'object' && parsed.items && typeof parsed.items === 'object') ? parsed.items : null;
      if (!src) return { schemaVersion: NPC_AV_SCHEMA_VER, items };
      const ks = Object.keys(src);
      for (let i = 0; i < ks.length; i++) {
        const k = ks[i];
        if (!k || Object.prototype.hasOwnProperty.call(FORBIDDEN_PROTO_KEYS, k)) continue;
        const rec = src[k];
        if (!rec || typeof rec !== 'object') continue;
        const url = String(rec.url || '').trim();
        if (!isSafeRasterAvatarUrl(url) || url.length > NPC_AV_MAX_ITEM_BYTES) continue;
        items[k] = {
          name: String(rec.name || k),
          url,
          updatedAt: Number(rec.updatedAt) || 0,
          accessedAt: Number(rec.accessedAt) || Number(rec.updatedAt) || 0
        };
      }
    } catch (err) {
      if (typeof console !== 'undefined' && console.warn) console.warn('[ChordAssets] readNpcAvatarStore:', err);
    }
    return { schemaVersion: NPC_AV_SCHEMA_VER, items };
  }
  function _evictOldestNpcEntry(items, protectedKey) {
    let oldestKey = '';
    let oldestTs = Infinity;
    const ks = Object.keys(items);
    for (let i = 0; i < ks.length; i++) {
      const k = ks[i];
      if (k === protectedKey) continue;
      const ts = Number(items[k].accessedAt || items[k].updatedAt || 0);
      if (ts < oldestTs) {
        oldestTs = ts;
        oldestKey = k;
      }
    }
    if (oldestKey) {
      delete items[oldestKey];
      return oldestKey;
    }
    return '';
  }
  function _persistNpcAvatarStore(store, protectedKey) {
    const items = store.items;
    const evicted = [];
    while (Object.keys(items).length > NPC_AV_MAX_ENTRIES) {
      const dropped = _evictOldestNpcEntry(items, protectedKey);
      if (!dropped) break;
      evicted.push(dropped);
    }
    let payload = JSON.stringify({ schemaVersion: NPC_AV_SCHEMA_VER, items });
    while ((payload.length * 2) > NPC_AV_MAX_TOTAL_BYTES) {
      const dropped = _evictOldestNpcEntry(items, protectedKey);
      if (!dropped) {
        return { ok: false, code: 'NPC_AVATAR_QUOTA_EXCEEDED', error: '路人头像存储总额超出 512KiB 上限。', evicted };
      }
      evicted.push(dropped);
      payload = JSON.stringify({ schemaVersion: NPC_AV_SCHEMA_VER, items });
    }
    for (let attempt = 0; attempt < 8; attempt++) {
      try {
        if (!P.localStorage) return { ok: false, code: 'NPC_AVATAR_STORAGE_UNAVAILABLE', error: '当前环境不支持本地存储。', evicted };
        P.localStorage.setItem(NPC_AV_KEY, payload);
        return { ok: true, count: Object.keys(items).length, evicted };
      } catch (err) {
        const isQuota = !!(err && (err.name === 'QuotaExceededError' || err.code === 22 || err.code === 1014));
        if (isQuota) {
          const dropped = _evictOldestNpcEntry(items, protectedKey);
          if (dropped) {
            evicted.push(dropped);
            payload = JSON.stringify({ schemaVersion: NPC_AV_SCHEMA_VER, items });
            continue;
          }
        }
        return {
          ok: false,
          code: isQuota ? 'NPC_AVATAR_QUOTA_EXCEEDED' : 'NPC_AVATAR_STORAGE_ERROR',
          error: isQuota ? '浏览器本地存储配额不足，淘汰旧条目后仍无法写入。' : '写入本地存储失败，请稍后重试。',
          evicted
        };
      }
    }
    return { ok: false, code: 'NPC_AVATAR_QUOTA_EXCEEDED', error: '浏览器本地存储配额不足，请清理旧头像后重试。', evicted };
  }
  function _dispatchNpcAvatarUpdated(detail) {
    NPC_AV_VER += 1;
    const payload = Object.assign({ key: NPC_AV_KEY, version: NPC_AV_VER, source: 'internal' }, detail || {});
    try {
      const EvCtor = P.CustomEvent || (typeof CustomEvent === 'function' ? CustomEvent : null);
      if (EvCtor && typeof P.dispatchEvent === 'function') {
        P.dispatchEvent(new EvCtor('nj:npc-avatar-updated', { detail: payload }));
      }
    } catch (err) {
      if (typeof console !== 'undefined' && console.warn) console.warn('[ChordAssets] dispatchNpcAvatarUpdated:', err);
    }
    try {
      if (P.ChordHost && P.ChordHost.events && typeof P.ChordHost.events.emit === 'function') {
        P.ChordHost.events.emit('npc:avatar-updated', payload);
      }
    } catch (err) { void err; }
    try { if (typeof schedule === 'function') schedule(true); } catch (err) { void err; }
    return NPC_AV_VER;
  }
  function getNpcAvatar(rawName) {
    const nk = normCharKey(rawName);
    if (!nk) return '';
    const store = _readNpcAvatarStore();
    const rec = store.items[nk];
    if (!rec || !isSafeRasterAvatarUrl(rec.url)) return '';
    return rec.url;
  }
  function setNpcAvatar(rawName, rawUrl, opts) {
    const displayName = String(rawName || '').trim();
    const nk = normCharKey(displayName);
    if (!nk) return { ok: false, code: 'NPC_AVATAR_INVALID_NAME', error: '角色名无效或包含保留键，无法保存。', evicted: [] };
    const url = String(rawUrl || '').trim();
    if (!url) return clearNpcAvatar(displayName);
    if ((isBuiltinChar(nk) || isBuiltinChar(displayName)) && !(opts && opts.allowBuiltinOverride)) {
      return { ok: false, code: 'BUILTIN_CHAR_PROTECTED', error: '命中原卡内置角色，需确认覆写', evicted: [] };
    }
    if (!isSafeRasterAvatarUrl(url)) return { ok: false, code: 'NPC_AVATAR_UNSAFE_URL', error: '头像地址不合法，仅允许安全 http(s)/相对路径或光栅 data:image。', evicted: [] };
    if (url.length > NPC_AV_MAX_ITEM_BYTES) return { ok: false, code: 'NPC_AVATAR_TOO_LARGE', error: '单条头像超过 32KiB 上限，请压缩后再保存。', evicted: [] };
    const store = _readNpcAvatarStore();
    const now = Date.now();
    store.items[nk] = { name: displayName, url, updatedAt: now, accessedAt: now };
    const saved = _persistNpcAvatarStore(store, nk);
    if (!saved.ok) return saved;
    const ver = _dispatchNpcAvatarUpdated({ action: 'set', name: displayName, normKey: nk });
    return { ok: true, key: nk, name: displayName, version: ver, count: saved.count, evicted: saved.evicted || [] };
  }
  function clearNpcAvatar(rawName) {
    const displayName = String(rawName || '').trim();
    const nk = normCharKey(displayName);
    if (!nk) return { ok: false, code: 'NPC_AVATAR_INVALID_NAME', error: '角色名无效或包含保留键，无法清除。', evicted: [] };
    const store = _readNpcAvatarStore();
    const existed = Object.prototype.hasOwnProperty.call(store.items, nk);
    if (existed) {
      delete store.items[nk];
      const saved = _persistNpcAvatarStore(store, '');
      if (!saved.ok) return saved;
      const ver = _dispatchNpcAvatarUpdated({ action: 'clear', name: displayName, normKey: nk });
      return { ok: true, key: nk, removed: true, version: ver, count: saved.count, evicted: saved.evicted || [] };
    }
    return { ok: true, key: nk, removed: false, version: NPC_AV_VER, count: Object.keys(store.items).length, evicted: [] };
  }
  function listNpcAvatars() {
    const store = _readNpcAvatarStore();
    return Object.keys(store.items).map(k => ({
      key: k,
      name: store.items[k].name,
      url: store.items[k].url,
      updatedAt: store.items[k].updatedAt,
      accessedAt: store.items[k].accessedAt
    }));
  }
  function getNpcAvatarVersion() {
    return NPC_AV_VER;
  }
  async function compressAvatarFile(file, opts) {
    if (!file || typeof file !== 'object') return { ok: false, code: 'AVATAR_FILE_MISSING', error: '未选择图片文件。' };
    if (Number(file.size) > AVATAR_FILE_MAX_BYTES) return { ok: false, code: 'AVATAR_FILE_TOO_LARGE', error: '原图超过 10MB 上限，请先裁剪后再试。' };
    const fType = String(file.type || '').toLowerCase();
    const fName = String(file.name || '');
    if (fType === 'image/svg+xml' || /\.svg$/i.test(fName)) return { ok: false, code: 'AVATAR_UNSAFE_SVG', error: '禁止上传 SVG 格式，请改用 PNG/JPG/WebP。' };
    const maxBytes = (opts && Number(opts.maxBytes) > 0) ? Number(opts.maxBytes) : NPC_AV_MAX_ITEM_BYTES;
    const rawMaxDim = (opts && Number(opts.maxSide) > 0) ? Number(opts.maxSide)
      : ((opts && Number(opts.maxDim) > 0) ? Number(opts.maxDim) : 256);
    const maxDim = Math.max(32, Math.min(320, rawMaxDim));
    const urlApi = (P && P.URL && typeof P.URL.createObjectURL === 'function') ? P.URL : (typeof URL !== 'undefined' ? URL : null);
    let objUrl = '';
    let bitmap = null;
    const canvas = doc.createElement('canvas');
    try {
      let srcObj = null;
      let iw = 0;
      let ih = 0;
      if (typeof P.createImageBitmap === 'function') {
        try {
          bitmap = await P.createImageBitmap(file);
          srcObj = bitmap;
          iw = bitmap.width || 0;
          ih = bitmap.height || 0;
        } catch (err) {
          bitmap = null;
        }
      }
      if (!srcObj) {
        if (!urlApi || typeof urlApi.createObjectURL !== 'function') return { ok: false, code: 'AVATAR_DECODE_UNSUPPORTED' };
        objUrl = urlApi.createObjectURL(file);
        const ImgCtor = (P && typeof P.Image === 'function') ? P.Image : (typeof Image === 'function' ? Image : null);
        if (!ImgCtor) return { ok: false, code: 'AVATAR_DECODE_UNSUPPORTED' };
        srcObj = await new Promise((resolve, reject) => {
          const im = new ImgCtor();
          im.onload = () => (im.naturalWidth > 0 ? resolve(im) : reject(new Error('AVATAR_EMPTY_IMAGE')));
          im.onerror = () => reject(new Error('AVATAR_IMAGE_LOAD_FAILED'));
          im.src = objUrl;
        });
        iw = srcObj.naturalWidth || srcObj.width || 0;
        ih = srcObj.naturalHeight || srcObj.height || 0;
      }
      if (iw <= 0 || ih <= 0) return { ok: false, code: 'AVATAR_EMPTY_IMAGE' };
      const side = Math.max(1, Math.min(iw, ih));
      const sx = Math.floor((iw - side) / 2);
      const sy = Math.floor((ih - side) / 2);
      const ctx = canvas.getContext('2d');
      if (!ctx) return { ok: false, code: 'AVATAR_CANVAS_UNAVAILABLE' };
      const dimSteps = [Math.max(1, Math.min(maxDim, side))];
      if (dimSteps[0] > 192) dimSteps.push(192);
      const qualities = [0.78, 0.68, 0.56, 0.45];
      for (let d = 0; d < dimSteps.length; d++) {
        const dim = dimSteps[d];
        canvas.width = dim;
        canvas.height = dim;
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, dim, dim);
        ctx.drawImage(srcObj, sx, sy, side, side, 0, 0, dim, dim);
        for (let q = 0; q < qualities.length; q++) {
          const out = canvas.toDataURL('image/jpeg', qualities[q]);
          if (out && out.length <= maxBytes && isSafeRasterAvatarUrl(out)) {
            return { ok: true, dataUrl: out, bytes: out.length, width: dim, height: dim, quality: qualities[q] };
          }
        }
      }
      return { ok: false, code: 'AVATAR_COMPRESS_TOO_LARGE' };
    } catch (err) {
      return { ok: false, code: 'AVATAR_COMPRESS_FAILED', detail: String(err && err.message || err || '') };
    } finally {
      canvas.width = 0;
      canvas.height = 0;
      if (bitmap && typeof bitmap.close === 'function') {
        try { bitmap.close(); } catch (err) { void err; }
      }
      if (objUrl && urlApi && typeof urlApi.revokeObjectURL === 'function') {
        try { urlApi.revokeObjectURL(objUrl); } catch (err) { void err; }
      }
    }
  }
  function buildDiffUrls(n, key) {
    const rawName = String(n || '').trim();
    const defEntry = resolveDefaultManEntry(rawName);
    const cusEntry = resolveCustomManEntry(rawName);
    const canon = (defEntry && defEntry.name) || (cusEntry && cusEntry.name) || rawName;
    const k = key || '微笑';
    const defFiles = (defEntry && defEntry.files) || {};
    const infoM = resolveDiffAsset(canon, k, defFiles[k]);
    const infoS = resolveDiffAsset(canon, '微笑', defFiles['微笑']);
    const relM = infoM.relPath;
    const relS = infoS.relPath;
    const allowCustom = shouldPreferCustomMirror(rawName);
    const officialChain = buildFaceDirectChain(canon, k, defFiles, { allowCustom: false });
    const uniq = allowCustom ? buildFaceDirectChain(canon, k, defFiles, { allowCustom: true }) : officialChain;
    const assetKey = infoM.assetKey;
    const smileKey = infoS.assetKey;
    const npcAv = getNpcAvatar(rawName);
    if (npcAv) {
      const npcChain = [npcAv].concat(officialChain.filter(u => u !== npcAv));
      return {
        primary: npcAv,
        fallback: officialChain[0] || npcAv,
        fallbacks: npcChain,
        cachedUrl: npcAv,
        assetKey,
        relPath: relM,
        fallbackKey: k !== '微笑' ? smileKey : '',
        fallbackRelPath: k !== '微笑' ? relS : '',
        allowCustomMirror: false,
        isCustomNpcAvatar: true
      };
    }
    const cachedUrl = (assetCache && typeof assetCache.getSync === 'function')
      ? (assetCache.getSync(assetKey) || (k !== '微笑' ? assetCache.getSync(smileKey) : ''))
      : '';
    const primary = cachedUrl || uniq[0] || '';
    const isCustomPrimary = !!(allowCustom && CUSTOM_MAN_ROOT && primary.indexOf(CUSTOM_MAN_ROOT) === 0);
    const fallback = isCustomPrimary
      ? (officialChain[0] || uniq[1] || uniq[0] || '')
      : (uniq[1] || officialChain[0] || uniq[0] || '');
    return {
      primary,
      fallback,
      fallbacks: uniq,
      cachedUrl: cachedUrl || '',
      assetKey,
      relPath: relM,
      fallbackKey: k !== '微笑' ? smileKey : '',
      fallbackRelPath: k !== '微笑' ? relS : '',
      allowCustomMirror: allowCustom,
      isCustomNpcAvatar: false
    };
  }
  refreshDiffManifest(true);
  const onDiffBaseStorage = (ev) => {
    if (!ev || !ev.key || ev.key === 'chord_diff_base') {
      DIFF_BASE_VER += 1;
      refreshDiffManifest(true);
    }
    if (!ev || !ev.key || ev.key === NPC_AV_KEY) {
      NPC_AV_VER += 1;
      schedule(true);
    }
  };
  const onDiffBaseUpdated = (ev) => {
    const src = ev && ev.detail && ev.detail.source;
    if (src === 'setDiffBase') { schedule(true); return; }
    if (src !== 'assetCache') DIFF_BASE_VER += 1;
    refreshDiffManifest(true);
  };
  const onNpcAvatarUpdated = (ev) => {
    if (ev && ev.detail && ev.detail.source === 'internal') return;
    NPC_AV_VER += 1;
    schedule(true);
  };
  try {
    if (typeof P.addEventListener === 'function') {
      P.addEventListener('storage', onDiffBaseStorage);
      P.addEventListener('nj:diff-base-updated', onDiffBaseUpdated);
      P.addEventListener('nj:npc-avatar-updated', onNpcAvatarUpdated);
    }
  } catch (e) {}
  function pickDiff(name, raw, s) {
    let d = String(raw || '').trim();
    if (d in DALIAS) d = DALIAS[d];
    if (DIFFS.indexOf(d) < 0) d = '';
    if (!d && s) {
      try {
        const m = s['队伍'] && s['队伍'][name];
        const inBattle = s['战斗'] && s['战斗']['状态'] === '进行中';
        const mw = String((m && m['伤势']) || '');
        if (m && m['在队'] !== false && (/(重伤|濒危|倒下)/.test(mw) || (inBattle && /轻伤/.test(mw)))) d = '战损';
        if (!d && s['在场角色'] && s['在场角色'][name]) {
          const role = s['在场角色'][name];
          const st = String(role['特殊状态'] || '') + ' ' + String(role['当前情绪'] || '');
          if (/失神|绝顶|高潮/.test(st)) d = '失神';
          else if (/微醺|迷离/.test(st)) d = '动情';
          else if (/强撑|羞恼/.test(st)) d = '羞恼';
          else if (/黑化|失谐/.test(st)) d = '黑化';
          else if (/重伤|受伤|濒危|吃痛/.test(st)) d = '战损';
          else if (/疲惫|力竭|虚脱/.test(st)) d = '疲惫';
        }
      } catch (e) {}
    }
    return d;
  }
  const USER_AV_KEY = 'st_chord_opening_avatar_v1';
  function getUserName(s) {
    try {
      const mvuName = String(czUn(s && s['主角'] && s['主角']['姓名'], '')).trim();
      if (mvuName) return mvuName;
    } catch (e) {}
    try {
      const ctx = P.SillyTavern && typeof P.SillyTavern.getContext === 'function' ? P.SillyTavern.getContext() : null;
      if (ctx && ctx.name1) return String(ctx.name1).trim();
    } catch (e) {}
    try { if (typeof P.name1 === 'string' && P.name1.trim()) return P.name1.trim(); } catch (e) {}
    try {
      const uMes = doc.querySelector('#chat .mes[is_user="true"][ch_name]');
      if (uMes) return String(uMes.getAttribute('ch_name') || '').trim();
    } catch (e) {}
    return '';
  }
  function getUserAvatarUrl(s) {
    try {
      const ls = (P.localStorage.getItem(USER_AV_KEY) || '').trim();
      if (ls && isSafeRasterAvatarUrl(ls)) return ls;
    } catch (e) {}
    try {
      const mvuAv = String(czUn(s && s['主角'] && s['主角']['头像'], '')).trim();
      if (mvuAv && isSafeRasterAvatarUrl(mvuAv)) return mvuAv;
    } catch (e) {}
    try {
      const uImg = doc.querySelector('#chat .mes[is_user="true"] .avatar img, #user_avatar_block .avatar.selected img, #user_avatar_block .avatar img');
      const src = uImg && (uImg.currentSrc || uImg.getAttribute('src') || '');
      if (src && !/\/img\/ai4\.png$/i.test(src) && isSafeRasterAvatarUrl(src)) return src;
    } catch (e) {}
    return '';
  }
  function dispatchHeroAvatarUpdated(val) {
    try {
      const EvCtor = P.CustomEvent || (typeof CustomEvent === 'function' ? CustomEvent : null);
      if (EvCtor && typeof P.dispatchEvent === 'function') {
        P.dispatchEvent(new EvCtor('nj:hero-avatar-updated', { detail: { url: val, key: USER_AV_KEY } }));
      }
    } catch (e) {}
    try {
      if (P.ChordHost && P.ChordHost.events && typeof P.ChordHost.events.emit === 'function') {
        P.ChordHost.events.emit('hero:avatar-updated', { url: val, key: USER_AV_KEY });
      }
    } catch (e) {}
  }
  function setHeroAvatarShared(url) {
    const raw = String(url || '').trim();
    const val = (raw && isSafeRasterAvatarUrl(raw)) ? raw : '';
    try {
      if (val) P.localStorage.setItem(USER_AV_KEY, val);
      else P.localStorage.removeItem(USER_AV_KEY);
    } catch (e) {}
    dispatchHeroAvatarUpdated(val);
    try { if (typeof schedule === 'function') schedule(true); } catch (e) {}
    return val;
  }
  function clearHeroAvatarShared() {
    return setHeroAvatarShared('');
  }
  function setFaceDiffClass(f, active) {
    if (!f || !f.classList) return;
    f.classList.toggle('custom-cz-face-diff', !!active);
    f.classList.toggle('cz-face-diff', !!active);
  }
  function clearFaceImgBox(f, imgBox) {
    if (imgBox) {
      imgBox.style.backgroundImage = '';
      const oldPic = imgBox.querySelector('img[data-cz-face-img="1"], img.cz-face-img');
      if (oldPic) {
        oldPic.onload = null;
        oldPic.onerror = null;
        try { oldPic.remove(); } catch (e) {}
      }
    }
    setFaceDiffClass(f, false);
  }
  function bindFaceImgLifecycle(f, pic, faceKey) {
    pic.onload = () => {
      if (!f.isConnected || f.dataset.czFaceKey !== faceKey) return;
      if (pic.naturalWidth > 0) {
        pic.style.display = '';
        setFaceDiffClass(f, true);
        const curSrc = pic.currentSrc || pic.getAttribute('src') || pic.src || '';
        if (curSrc && !/^blob:/i.test(curSrc) && assetCache && typeof assetCache.reportSuccess === 'function') {
          try { assetCache.reportSuccess(curSrc, 0); } catch (e) {}
        }
      } else if (typeof pic.onerror === 'function') {
        pic.onerror();
      }
    };
    pic.onerror = () => {
      if (!f.isConnected || f.dataset.czFaceKey !== faceKey) return;
      const badSrc = pic.currentSrc || pic.getAttribute('src') || pic.src || '';
      setFaceDiffClass(f, false);
      // 若 blob: 失效，立即失效缓存并切回直连 HTTPS URL
      if (/^blob:/i.test(badSrc)) {
        const aKey = pic.dataset.czAssetKey || '';
        if (aKey && assetCache && typeof assetCache.invalidate === 'function') {
          try { assetCache.invalidate(aKey); } catch (e) {}
        }
        const directUrl = (pic.dataset.czDirectUrl || '').trim();
        const rest = (pic.dataset.czFb || '').split('|').filter(u => u && u !== badSrc && !/^blob:/i.test(u));
        if (directUrl && directUrl !== badSrc && rest.indexOf(directUrl) < 0) {
          pic.dataset.czFb = rest.join('|');
          pic.src = directUrl;
          return;
        }
        const nextDirect = rest.shift();
        pic.dataset.czFb = rest.join('|');
        if (nextDirect) {
          pic.src = nextDirect;
          return;
        }
      } else {
        if (badSrc && assetCache && typeof assetCache.reportFailure === 'function') {
          try { assetCache.reportFailure(badSrc, 0); } catch (e) {}
        }
        const list = (pic.dataset.czFb || '').split('|').filter(u => u && u !== badSrc);
        const next = list.shift();
        pic.dataset.czFb = list.join('|');
        if (next) {
          pic.src = next;
          return;
        }
      }
      // 全部回退均失败：移除 diff 类恢复首字印章，绝不留白框
      pic.onload = null;
      pic.onerror = null;
      pic.style.display = 'none';
      pic.removeAttribute('src');
      setFaceDiffClass(f, false);
    };
  }
  function faces(mes, s, sharedUser) {
    if (!mes || typeof mes.querySelectorAll !== 'function') return;
    const scope = (typeof mes.querySelector === 'function' && mes.querySelector('.mes_text')) || mes;
    const faceEls = scope.querySelectorAll('.custom-cz-face[data-char], .cz-face[data-char]');
    if (!faceEls.length) return;
    const stNameCached = sharedUser ? sharedUser.name : getUserName(null);
    const mvuName = String(czUn(s && s['主角'] && s['主角']['姓名'], '')).trim();
    const isUserFast = (name) => {
      const n = String(name || '').trim();
      if (!n) return false;
      if (n === '主角' || n === '我' || n === '玩家' || n === '调律者' || n === '{{user}}') return true;
      if (mvuName && n === mvuName) return true;
      return !!(stNameCached && n === stNameCached);
    };
    faceEls.forEach(f => {
      const n = String(f.dataset.char || '').trim();
      const d = pickDiff(n, f.dataset.diff, s);
      const isUser = isUserFast(n);
      const say = f.closest('.custom-cz-say, .cz-say');
      const img = f.querySelector('.custom-cz-img, .cz-img');
      if (isUser) {
        if (say) {
          if (say.dataset.role !== 'user') say.dataset.role = 'user';
          if (say.dataset.mood !== undefined) delete say.dataset.mood;
        }
        if (f.dataset.role !== 'user') f.dataset.role = 'user';
        if (f.dataset.moodName !== '') f.dataset.moodName = '';
        if (f.dataset.czd !== 'user:hidden') f.dataset.czd = 'user:hidden';
        clearFaceImgBox(f, img);
        return;
      }
      if (say) {
        if (d) { if (say.dataset.mood !== d) say.dataset.mood = d; }
        else if (say.dataset.mood !== undefined) delete say.dataset.mood;
        if (say.dataset.role !== undefined) delete say.dataset.role;
      }
      if (f.dataset.role !== undefined) delete f.dataset.role;
      if (f.dataset.moodName !== (d || '')) f.dataset.moodName = d || '';
      const seal = f.querySelector('.custom-cz-seal, .cz-seal');
      if (seal) {
        const ch0 = Array.from(n)[0] || '?';
        if (seal.textContent !== ch0) seal.textContent = ch0;
      }
      if (!img) return;
      const entry = resolveDefaultManEntry(n) || resolveCustomManEntry(n);
      const files = entry ? entry.files : null;
      const canon = entry ? entry.name : n;
      const key = d || '微笑';
      if (!canon) {
        clearFaceImgBox(f, img);
        f.dataset.czd = 'seal:empty';
        return;
      }
      const faceKey = canon + ':' + key;
      const srcVer = DIFF_BASE_VER + ':' + NPC_AV_VER + ':' + CUSTOM_ROOT_STATE;
      const sig = faceKey + '@' + MAN_VER + '@' + srcVer;
      const existingPic = img.querySelector('img[data-cz-face-img="1"], img.cz-face-img');
      const existingFaceKey = existingPic
        ? (existingPic.dataset.czFaceKey || (existingPic.dataset.czChar && existingPic.dataset.czKey ? (existingPic.dataset.czChar + ':' + existingPic.dataset.czKey) : ''))
        : '';
      const isSameFace = !!existingPic && (
        existingFaceKey === faceKey ||
        (!existingFaceKey && (
          (f.dataset.czFaceKey === faceKey) ||
          ((f.dataset.czd || '').indexOf(faceKey + '@') === 0) ||
          (existingPic.alt === canon && (f.dataset.moodName || '微笑') === key)
        ))
      );
      const isSameSrcVer = !!(existingPic && existingPic.dataset.czSrcVer === srcVer);
      if (isSameFace && isSameSrcVer && existingPic.complete && existingPic.naturalWidth > 0) {
        // 仅在同角色/同差分且图床/路人头像版本未变时早退保留，切源或换头像立即打破早退重刷
        img.style.backgroundImage = '';
        existingPic.style.display = '';
        existingPic.dataset.czFaceKey = faceKey;
        existingPic.dataset.czChar = canon;
        existingPic.dataset.czKey = key;
        existingPic.dataset.czSrcVer = srcVer;
        f.dataset.czFaceKey = faceKey;
        f.dataset.czd = sig;
        f.dataset.czCharPrev = canon;
        setFaceDiffClass(f, true);
        return;
      }
      if (isSameFace && isSameSrcVer && (existingPic.getAttribute('src') || '') && !existingPic.complete && typeof existingPic.onload === 'function') {
        f.dataset.czFaceKey = faceKey;
        f.dataset.czd = sig;
        return;
      }
      f.dataset.czFaceKey = faceKey;
      f.dataset.czd = sig;
      const npcAvUrl = getNpcAvatar(n);
      if (npcAvUrl) {
        img.style.backgroundImage = '';
        if (f.dataset.czCharPrev && f.dataset.czCharPrev !== canon) setFaceDiffClass(f, false);
        f.dataset.czCharPrev = canon;
        let picNpc = existingPic;
        if (!picNpc) {
          picNpc = doc.createElement('img');
          picNpc.className = 'cz-face-img cz-face-avatar';
          picNpc.dataset.czFaceImg = '1';
          picNpc.decoding = 'async';
          img.appendChild(picNpc);
        }
        picNpc.alt = canon;
        picNpc.style.display = '';
        picNpc.dataset.czFaceKey = faceKey;
        picNpc.dataset.czChar = canon;
        picNpc.dataset.czKey = key;
        picNpc.dataset.czSrcVer = srcVer;
        picNpc.dataset.czAssetKey = '';
        picNpc.dataset.czDirectUrl = npcAvUrl;
        const npcOfficialFb = buildFaceDirectChain(canon, key, files, { allowCustom: false }).filter(u => u && u !== npcAvUrl);
        picNpc.dataset.czFb = npcOfficialFb.join('|');
        setFaceDiffClass(f, false);
        bindFaceImgLifecycle(f, picNpc, faceKey);
        picNpc.src = npcAvUrl;
        if (picNpc.complete && picNpc.naturalWidth > 0 && typeof picNpc.onload === 'function') picNpc.onload();
        return;
      }
      const allowCustom = shouldPreferCustomMirror(n);
      const infoM = resolveDiffAsset(canon, key, files && files[key]);
      const infoS = resolveDiffAsset(canon, '微笑', files && files['微笑']);
      const assetKey = infoM.assetKey;
      const relPath = infoM.relPath;
      const fbKey = key !== '微笑' ? infoS.assetKey : '';
      const fbRel = key !== '微笑' ? infoS.relPath : '';
      f.dataset.czAssetKey = assetKey;
      f.dataset.czAssetRel = relPath;
      if (fbKey) { f.dataset.czAssetFbKey = fbKey; f.dataset.czAssetFbRel = fbRel; }
      else { delete f.dataset.czAssetFbKey; delete f.dataset.czAssetFbRel; }

      // 按 CUSTOM_MAN 命中门控构造直连 HTTPS + 本地 + HF 回退链
      const directChain = buildFaceDirectChain(canon, key, files, { allowCustom });
      if (!directChain.length) {
        clearFaceImgBox(f, img);
        f.dataset.czCharPrev = canon;
        return;
      }
      const directFirst = directChain[0];
      const fallbackList = directChain.slice(1);
      // 清除旧式 CSS background-image，防止 blob: 残留盖住或留白
      img.style.backgroundImage = '';
      if (f.dataset.czCharPrev && f.dataset.czCharPrev !== canon) {
        setFaceDiffClass(f, false);
      }
      f.dataset.czCharPrev = canon;

      let pic = existingPic;
      if (!pic) {
        pic = doc.createElement('img');
        pic.className = 'cz-face-img cz-face-avatar';
        pic.dataset.czFaceImg = '1';
        pic.decoding = 'async';
        img.appendChild(pic);
      }
      pic.alt = canon;
      pic.style.display = '';
      pic.dataset.czFaceKey = faceKey;
      pic.dataset.czChar = canon;
      pic.dataset.czKey = key;
      pic.dataset.czSrcVer = srcVer;
      pic.dataset.czAssetKey = assetKey;
      pic.dataset.czDirectUrl = directFirst;
      pic.dataset.czFb = fallbackList.join('|');
      // 仅在尚无有效已解码图片时才重置加载态，等待 img onload 成功后隐藏印章
      setFaceDiffClass(f, false);
      bindFaceImgLifecycle(f, pic, faceKey);

      // 首帧直连 HTTPS（天然绕过 CORS）
      pic.src = directFirst;
      if (pic.complete && pic.naturalWidth > 0) {
        if (typeof pic.onload === 'function') pic.onload();
        return;
      }

      // 可选加速增强：若 assetCache 已同步/异步拿到 blob:，仅在直连尚未完成时加速替换，且保留直连 HTTPS 作为第一回退
      const applyBlobAccel = (blobUrl) => {
        if (!blobUrl || !/^blob:/i.test(blobUrl)) return;
        if (!f.isConnected || f.dataset.czFaceKey !== faceKey) return;
        if (pic.complete && pic.naturalWidth > 0) return;
        const curFb = (pic.dataset.czFb || '').split('|').filter(u => u && u !== directFirst && !/^blob:/i.test(u));
        curFb.unshift(directFirst);
        pic.dataset.czFb = curFb.join('|');
        pic.src = blobUrl;
      };
      const syncUrl = assetCache.getSync(assetKey) || (fbKey ? assetCache.getSync(fbKey) : '');
      if (syncUrl && /^blob:/i.test(syncUrl)) {
        applyBlobAccel(syncUrl);
        return;
      }
      assetCache.resolve(assetKey, {
        relPath,
        allowCustomMirror: allowCustom,
        fallbackKeys: fbKey ? [{ assetKey: fbKey, relPath: fbRel }] : []
      }).then(res => {
        if (!res || !res.ok || !res.url) return;
        if (/^blob:/i.test(res.url)) applyBlobAccel(res.url);
      }).catch(() => {});
    });
  }
  function ensureZoomModal() {
    let box = doc.getElementById('chord-diff-zoom');
    if (box) return box;
    box = doc.createElement('div');
    box.id = 'chord-diff-zoom';
    box.hidden = true;
    const inner = doc.createElement('div');
    inner.className = 'cz-zbox';
    const zimg = doc.createElement('img');
    zimg.className = 'cz-zimg';
    const zmeta = doc.createElement('div');
    zmeta.className = 'cz-zmeta';
    const zname = doc.createElement('span');
    zname.className = 'cz-zname';
    const zmood = doc.createElement('span');
    zmood.className = 'cz-zmood';
    zmeta.append(zname, zmood);
    inner.append(zimg, zmeta);
    box.appendChild(inner);
    box.addEventListener('click', () => { box.hidden = true; });
    if (!doc._czZoomKeyBound) {
      doc._czZoomKeyBound = true;
      doc.addEventListener('keydown', onZoomKeydown);
    }
    (doc.body || doc.documentElement).appendChild(box);
    return box;
  }
  const onZoomKeydown = e => {
    const cur = doc.getElementById('chord-diff-zoom');
    if (e.key === 'Escape' && cur && !cur.hidden) cur.hidden = true;
  };
  const onZoomClick = e => {
    const f = e.target && e.target.closest ? e.target.closest('.custom-cz-face[data-char], .cz-face[data-char]') : null;
    if (!f) return;
    if (!f.classList.contains('custom-cz-face-diff') && !f.classList.contains('cz-face-diff')) return;
    const imgEl = f.querySelector('.custom-cz-img, .cz-img');
    if (!imgEl) return;
    const aKey = f.dataset.czAssetKey || '';
    const aRel = f.dataset.czAssetRel || '';
    const fbKey = f.dataset.czAssetFbKey || '';
    const fbRel = f.dataset.czAssetFbRel || '';
    const urls = [];
    const pushU = (u) => { const s = String(u || '').trim(); if (s && urls.indexOf(s) < 0) urls.push(s); };
    const pic = imgEl.querySelector('img[data-cz-face-img="1"], img');
    if (pic) {
      pushU(pic.currentSrc || pic.getAttribute('src'));
      pushU(pic.dataset && pic.dataset.czDirectUrl);
      if (pic.dataset && pic.dataset.czFb) pic.dataset.czFb.split('|').forEach(pushU);
    }
    const bg = imgEl.style.backgroundImage || '';
    bg.replace(/url\((['"]?)(.*?)\1\)/g, (_, _q, u) => { pushU(u); return ''; });
    if (!aKey && !urls.length) return;
    const box = ensureZoomModal();
    const zimg = box.querySelector('.cz-zimg');
    zimg.onerror = null;
    box.querySelector('.cz-zname').textContent = f.dataset.char || '';
    box.querySelector('.cz-zmood').textContent = f.dataset.moodName || '';
    box.hidden = false;
    if (urls.length) {
      let idx = 0;
      zimg.onerror = () => { idx += 1; if (idx < urls.length) zimg.src = urls[idx]; else { zimg.onerror = null; box.hidden = true; } };
      zimg.src = urls[0];
      return;
    }
    if (aKey && assetCache && typeof assetCache.attachImg === 'function') {
      assetCache.attachImg(zimg, aKey, {
        relPath: aRel,
        fallbackKeys: fbKey ? [{ assetKey: fbKey, relPath: fbRel }] : [],
        onFail: () => { box.hidden = true; }
      });
    }
  };
  if (!doc._czZoomBound) {
    doc._czZoomBound = true;
    doc.addEventListener('click', onZoomClick);
  }
  let timer = null, full = false;
  const _themes = new Map();
  const _tagRenderers = new Map();
  const _charDistExt = Object.create(null);

  function ensureStreamHideCss() {
    const rules = [];
    _tagRenderers.forEach(r => {
      if (r && r.streamHide !== false && r.tag) {
        rules.push('.mes.last_mes ' + r.tag + ',#chat>.mes:last-of-type ' + r.tag + '{display:none;}');
      }
    });
    const sid = 'chord-tag-stream-hide';
    let sEl = doc.getElementById(sid);
    if (!rules.length) { if (sEl) sEl.remove(); return; }
    if (!sEl) { sEl = doc.createElement('style'); sEl.id = sid; doc.head.appendChild(sEl); }
    sEl.textContent = rules.join('\n');
  }

  function ensureThemeCss(th) {
    if (!th || !th.id || !th.css) return;
    const sid = 'chord-theme-' + th.id;
    _czOwnedStyleIds.add(sid);
    let sEl = doc.getElementById(sid);
    if (!sEl) { sEl = doc.createElement('style'); sEl.id = sid; doc.head.appendChild(sEl); }
    if (sEl.textContent !== th.css) sEl.textContent = th.css;
  }

  const _errors = [];
  function recordErr(where, id, err) {
    const msg = err && err.message ? String(err.message) : String(err || 'unknown');
    _errors.push({ ts: Date.now(), where: String(where || ''), id: String(id || ''), msg });
    if (_errors.length > 30) _errors.shift();
    try { console.warn('[ChordHost]', where, id, err); } catch (e) {}
  }

  function buildMesCtx(mes, s, isLatest) {
    const w = (s && s['世界']) || {};
    const cr = (s && s['回廊']) || {};
    const bt = (s && s['战斗']) || {};
    const dist = String(czUn(w['当前大区'], ''));
    const crType = String(czUn(cr['类型'], '无'));
    return {
      mesEl: mes,
      mesId: Number(mes.getAttribute('mesid')),
      isLatest: !!isLatest,
      isLight: !!LIGHT,
      stat: s || {},
      district: dist,
      location: String(czUn(w['具体地点'], '')),
      time: String(czUn(w['时间段'], '')),
      inCorridor: crType === '心象' || crType === '残界' || /虚回廊|回廊剧目|心象|残界/.test(dist),
      inBattle: resolveBattleState(s).active,
      host: P.ChordHost,
    };
  }

  function applyCustomTheme(mes, ctx, activeIds, sortedThemes) {
    const sorted = sortedThemes || Array.from(_themes.values()).sort((a, b) => (b.priority || 50) - (a.priority || 50));
    let matched = null;
    for (let i = 0; i < sorted.length; i++) {
      const th = sorted[i];
      try {
        const ok = typeof th.match === 'function' ? th.match(ctx) : (!!th.districtId && ctx.district.indexOf(th.districtId) >= 0 && !ctx.inCorridor);
        if (ok) { matched = th; break; }
      } catch (e) { recordErr('theme.match', th.id, e); }
    }
    const prevId = mes.dataset.chordTheme || '';
    const prevSig = mes.dataset.chordThemeSig || '';
    if (matched) {
      activeIds.add(matched.id);
      ensureThemeCss(matched);
      if (prevId && prevId !== matched.id) {
        const oldTh = _themes.get(prevId);
        if (oldTh && typeof oldTh.unmount === 'function') { try { oldTh.unmount(mes); } catch (e) { recordErr('theme.unmount', prevId, e); } }
      }
      const nextSig = matched.id + ':' + (LIGHT ? 'L' : 'D');
      mes.dataset.chordTheme = matched.id;
      if (prevId !== matched.id || prevSig !== nextSig) {
        mes.dataset.chordThemeSig = nextSig;
        if (typeof matched.mount === 'function') { try { matched.mount(mes, ctx); } catch (e) { recordErr('theme.mount', matched.id, e); } }
      }
    } else if (prevId) {
      const oldTh = _themes.get(prevId);
      if (oldTh && typeof oldTh.unmount === 'function') { try { oldTh.unmount(mes); } catch (e) { recordErr('theme.unmount', prevId, e); } }
      delete mes.dataset.chordTheme;
      delete mes.dataset.chordThemeSig;
    }
  }

  const IGNORED_NODE_SEL = '.nj-bar, #nj-phone, #nj25d-battle-overlay, #phx-wb-root, #njb-engine-dock, #njb-engine-panel, #nj-battle-overlay, #nj-theater-overlay, #chord-game-dock, #chord-diff-zoom, style, script, button';
  function applyTagRenderers(mes, ctx) {
    if (!_tagRenderers.size) return;
    const scope = mes.querySelector('.mes_text') || mes;
    _tagRenderers.forEach(r => {
      if (!r || !r.tag) return;
      const nodes = Array.prototype.slice.call(scope.querySelectorAll(r.tag)).filter(el => !el.closest(IGNORED_NODE_SEL));
      const rCtx = Object.assign({}, ctx, { hasTag: nodes.length > 0 });
      if (typeof r.canRun === 'function') {
        try { if (!r.canRun(rCtx)) return; } catch (e) { recordErr('tags.canRun', r.id || r.tag, e); return; }
      } else if (!nodes.length) {
        return;
      }
      if (!nodes.length) return;
      nodes.forEach(el => {
        if (!el.isConnected) return;
        const rawText = String(el.textContent || '');
        let out = null;
        try {
          if (typeof r.render === 'function') out = r.render(el, rCtx);
        } catch (e) {
          recordErr('tags.render', r.id || r.tag, e);
          out = null;
        }
        if (!out && typeof r.onFallback === 'function') {
          try { out = r.onFallback(rawText, el, rCtx); } catch (e) { recordErr('tags.fallback', r.id || r.tag, e); out = null; }
        }
        if (!out) return;
        if (typeof out === 'string') {
          const wrap = doc.createElement('div');
          wrap.innerHTML = out;
          out = wrap.firstElementChild || wrap;
        }
        if (out && out.setAttribute) {
          const keep = (typeof r.keepRecent === 'number' && r.keepRecent >= 0) ? r.keepRecent : 2;
          out.setAttribute('data-chord-archive', '1');
          out.setAttribute('data-chord-keep', String(keep));
          if (typeof r.archiveLabel === 'function') {
            try {
              const lbl = String(r.archiveLabel(out, rCtx) || '').trim();
              if (lbl) out.setAttribute('data-chord-arch-label', lbl);
            } catch (e) { recordErr('tags.archiveLabel', r.id || r.tag, e); }
          }
        }
        const par = el.parentElement;
        if (par && par.tagName === 'P' && par.textContent.trim() === rawText.trim()) par.replaceWith(out);
        else el.replaceWith(out);
      });
    });
  }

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

  function _czEsc(s) {
    return String(s === undefined || s === null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function renderCanyeTransformCards(mes, z) {
    if (!mes) return;
    const scope = mes.querySelector('.mes_text');
    if (!scope) return;
    const side = (z && z.canyeSide) ? z.canyeSide : (mes.dataset.czCanyeSide || 'A');
    const er = (z && z.canyeErosion !== undefined) ? z.canyeErosion : (Number(mes.dataset.czErosion) || 0);
    scope.querySelectorAll('.custom-cz-transform').forEach(el => {
      if (!el.dataset.side) el.dataset.side = side;
      if (!el.dataset.erosion) el.dataset.erosion = String(er);
    });
    scope.querySelectorAll('.custom-cz-credit').forEach(el => {
      if (!el.dataset.side) el.dataset.side = side;
    });
    if ((scope.textContent || '').indexOf('[[赊账|') >= 0) {
      const crWalker = doc.createTreeWalker(scope, 4, null);
      const crHits = [];
      let crNode;
      while ((crNode = crWalker.nextNode())) {
        const val = crNode.nodeValue || '';
        if (val.indexOf('[[赊账|') < 0) continue;
        const pe = crNode.parentElement;
        if (!pe || pe.closest(IGNORED_NODE_SEL) || pe.closest('.custom-cz-credit')) continue;
        crHits.push(crNode);
      }
      const crRe = /\[\[赊账\|([^|\]]+)\|([^|\]]+)(?:\|([^\]]*))?\]\]/g;
      crHits.forEach(tn => {
        const src = tn.nodeValue || '';
        if (!crRe.test(src)) return;
        crRe.lastIndex = 0;
        const frag = doc.createDocumentFragment();
        let last = 0, m;
        while ((m = crRe.exec(src)) !== null) {
          if (m.index > last) frag.appendChild(doc.createTextNode(src.slice(last, m.index)));
          const bar = doc.createElement('div');
          bar.className = 'custom-cz-credit';
          bar.dataset.side = side;
          const title = _czEsc((m[1] || '').trim());
          const rawVal = (m[2] || '').trim();
          const note = _czEsc((m[3] || '').trim());
          const pm = rawVal.match(/(-?\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)/);
          const pct = pm && Number(pm[2]) > 0 ? Math.max(0, Math.min(100, Math.round((Number(pm[1]) / Number(pm[2])) * 100))) : Math.max(0, Math.min(100, Math.round(Number(rawVal) || 0)));
          if (pct >= 100 || /逾期|爆账|欠/.test(title + note)) bar.dataset.overdue = '1';
          bar.style.setProperty('--v', String(pct));
          bar.innerHTML =
            '<span class="cz-cr-tag">' + (bar.dataset.overdue ? '契约逾期' : '祈愿赊账') + '</span>' +
            '<span class="cz-cr-title">' + title + '</span>' +
            '<i class="cz-cr-track"></i>' +
            '<span class="cz-cr-num">' + _czEsc(rawVal) + '</span>' +
            (note ? ('<div class="cz-cr-note">' + note + '</div>') : '');
          frag.appendChild(bar);
          last = crRe.lastIndex;
        }
        if (last < src.length) frag.appendChild(doc.createTextNode(src.slice(last)));
        if (tn.parentNode) tn.parentNode.replaceChild(frag, tn);
      });
    }
    if ((scope.textContent || '').indexOf('[[变身|') < 0) return;
    const walker = doc.createTreeWalker(scope, 4, null);
    const hits = [];
    let node;
    while ((node = walker.nextNode())) {
      const val = node.nodeValue || '';
      if (val.indexOf('[[变身|') < 0) continue;
      const pe = node.parentElement;
      if (!pe || pe.closest(IGNORED_NODE_SEL) || pe.closest('.custom-cz-transform')) continue;
      hits.push(node);
    }
    const re = /\[\[变身\|([^|\]]+)\|([^|\]]+)\|([^|\]]+)(?:\|([^\]]*))?\]\]/g;
    hits.forEach(tn => {
      const src = tn.nodeValue || '';
      if (!re.test(src)) return;
      re.lastIndex = 0;
      const frag = doc.createDocumentFragment();
      let last = 0, m;
      while ((m = re.exec(src)) !== null) {
        if (m.index > last) frag.appendChild(doc.createTextNode(src.slice(last, m.index)));
        const card = doc.createElement('div');
        card.className = 'custom-cz-transform';
        card.dataset.side = side;
        card.dataset.erosion = String(er);
        card.dataset.czTrDone = '1';
        const role = _czEsc((m[1] || '').trim());
        const fromSt = _czEsc((m[2] || '').trim());
        const toSt = _czEsc((m[3] || '').trim());
        const vow = _czEsc((m[4] || '').trim());
        const badge = side === 'B' ? ('里页翻面 · E' + er) : '礼装变身';
        card.innerHTML =
          '<div class="cz-tr-head"><span>✦ 誓约变身演出</span><span class="cz-tr-badge">' + badge + '</span></div>' +
          '<div class="cz-tr-name">' + role + '</div>' +
          '<div class="cz-tr-shift"><span class="cz-tr-pill">' + fromSt + '</span><span class="cz-tr-arrow">➜</span><span class="cz-tr-pill">' + toSt + '</span></div>' +
          (vow ? ('<div class="cz-tr-vow">' + vow + '</div>') : '');
        frag.appendChild(card);
        last = re.lastIndex;
      }
      if (last < src.length) frag.appendChild(doc.createTextNode(src.slice(last)));
      if (tn.parentNode) tn.parentNode.replaceChild(frag, tn);
    });
  }
  let _lastChordStat = null;
  let _lastChordUserName = '';
  function buildChordDiffFacade() {
    const effRoot = getEffectiveDiffRoot(false);
    return {
      base: effRoot,
      defaultBase: GH_DIFF_DEFAULT,
      customBase: getCustomDiffRoot(),
      customOk: CUSTOM_ROOT_STATE === 'ok',
      mirrors: GH_DIFF_MIRRORS.slice(),
      hfMirrors: HF_DIFF_MIRRORS.slice(),
      HERO_AVATAR_KEY: USER_AV_KEY,
      NPC_AVATAR_KEY: NPC_AV_KEY,
      pickDiff: pickDiff,
      refresh: () => refreshDiffManifest(true),
      hydrateFaces: (rootEl, st) => {
        const useSt = st || _lastChordStat;
        return faces(rootEl, useSt, { av: getUserAvatarUrl(useSt), name: _lastChordUserName || getUserName(useSt) });
      },
      userAvatar: () => getUserAvatarUrl(_lastChordStat),
      getHeroAvatar: (sd) => getUserAvatarUrl(sd || _lastChordStat),
      setHeroAvatar: (url) => setHeroAvatarShared(url),
      clearHeroAvatar: () => clearHeroAvatarShared(),
      isSafeRasterAvatarUrl: isSafeRasterAvatarUrl,
      normCharKey: normCharKey,
      isBuiltinChar: isBuiltinChar,
      getNpcAvatar: getNpcAvatar,
      setNpcAvatar: setNpcAvatar,
      clearNpcAvatar: clearNpcAvatar,
      listNpcAvatars: listNpcAvatars,
      getNpcAvatarVersion: getNpcAvatarVersion,
      compressAvatarFile: compressAvatarFile,
      mapAlias: MAP_NAME_ALIAS,
      mapUrl: (dist) => (buildMapUrls(dist)[0] || ''),
      mapUrls: buildMapUrls,
      url: function (n, raw, st) {
        const d = pickDiff(n, raw, st) || '微笑';
        const res = buildDiffUrls(n, d);
        return {
          mood: d,
          primary: res.primary,
          fallback: res.fallback,
          fallbacks: res.fallbacks,
          cachedUrl: res.cachedUrl || '',
          assetKey: res.assetKey || '',
          relPath: res.relPath || '',
          fallbackKey: res.fallbackKey || '',
          fallbackRelPath: res.fallbackRelPath || '',
          allowCustomMirror: !!res.allowCustomMirror,
          isCustomNpcAvatar: !!res.isCustomNpcAvatar
        };
      }
    };
  }
  function syncChordDiffFacade(latestStat, cachedUserName) {
    if (latestStat) _lastChordStat = latestStat;
    if (cachedUserName) _lastChordUserName = cachedUserName;
    try {
      const facade = buildChordDiffFacade();
      P.ChordDiff = facade;
      if (!P.ChordHost || typeof P.ChordHost !== 'object') {
        P.ChordHost = {};
      }
      if (!P.ChordHost.assets || typeof P.ChordHost.assets !== 'object') {
        P.ChordHost.assets = facade;
      }
      return facade;
    } catch (e) {
      return null;
    }
  }
  // 顶层同步挂载 P.ChordDiff 与 P.ChordHost.assets 别名，确保第 0 楼渲染瞬间立即可用
  syncChordDiffFacade(null, '');

  let _dirtyPaintDuringBattle = false;
  let _themeFullSweep = false;
  function paint() {
    timer = null;
    if (P && P.__njBattleOpen) {
      _dirtyPaintDuringBattle = true;
      return;
    }
    if (isAiStreaming()) {
      timer = setTimeout(paint, 350);
      return;
    }
    const list = Array.from(doc.querySelectorAll('#chat > .mes[mesid]'));
    if (!list.length) return;
    const start = _themeFullSweep ? 0 : (full ? Math.max(0, list.length - 80) : Math.max(0, list.length - 8));
    full = false;
    _themeFullSweep = false;
    // Phase 1: 统一样式/全局只读采样（先读后写，零布局抖动）
    LIGHT = lightTheme();
    const sortedThemes = Array.from(_themes.values()).sort((a, b) => (b.priority || 50) - (a.priority || 50));
    const themeVer = sortedThemes.map(t => t.id).join(',');
    const tagVer = Array.from(_tagRenderers.keys()).join(',');
    const manVer = (DEFAULT_MAN ? '1' : '0') + ':' + MAN_VER + ':' + CUSTOM_ROOT_STATE + ':' + DIFF_BASE_VER + ':' + NPC_AV_VER;
    const stNameCached = getUserName(null);
    const activeThemeIds = new Set();
    let prev = null;
    for (let i = start - 1; i >= 0 && !prev; i--) prev = statOf(Number(list[i].getAttribute('mesid')));
    for (let i = start; i < list.length; i++) {
      const mes = list[i];
      const s = statOf(Number(mes.getAttribute('mesid')));
      if (s) prev = s;
      const isLatest = (i === list.length - 1);
      const z = czZone(prev);
      const zSig = [z.key, z.act || '', z.canyeSide || '', (z.canyeErosion !== undefined ? z.canyeErosion : ''), z.bg, z.main, z.acc, LIGHT ? 'L' : 'D'].join('|');
      const mt = mes.querySelector('.mes_text');
      const contentLen = mt ? (mt.textContent ? mt.textContent.length : 0) : 0;
      const faceCnt = mt ? mt.querySelectorAll('.custom-cz-face[data-char], .cz-face[data-char]').length : 0;
      const uninitFaces = mt ? mt.querySelectorAll('.custom-cz-face[data-char]:not([data-czd]), .cz-face[data-char]:not([data-czd])').length : 0;
      const uAv = getUserAvatarUrl(prev);
      const uAvSig = uAv ? (uAv.length + ':' + uAv.slice(-12)) : '0';
      const floorSig = [zSig, contentLen, faceCnt, isLatest ? '1' : '0', manVer, themeVer, tagVer, uAvSig].join('#');
      if (uninitFaces === 0 && mes.dataset.czFloorSig === floorSig && mes.dataset.czs === zSig) {
        if (mes.dataset.chordTheme) activeThemeIds.add(mes.dataset.chordTheme);
        continue;
      }
      const ctx = buildMesCtx(mes, prev, isLatest);
      try { apply(mes, z); } catch (e) {}
      try { applyCustomTheme(mes, ctx, activeThemeIds, sortedThemes); } catch (e) {}
      try { faces(mes, prev, { av: uAv, name: stNameCached }); } catch (e) {}
      try { applyTagRenderers(mes, ctx); } catch (e) {}
      try { renderCanyeTransformCards(mes, z); } catch (e) {}
      const postLen = mt ? (mt.textContent ? mt.textContent.length : 0) : 0;
      const postFaces = mt ? mt.querySelectorAll('.custom-cz-face[data-char], .cz-face[data-char]').length : 0;
      mes.dataset.czFloorSig = [zSig, postLen, postFaces, isLatest ? '1' : '0', manVer, themeVer, tagVer, uAvSig].join('#');
    }
    syncChordDiffFacade(prev, stNameCached);
    _themes.forEach((th, tid) => {
      if (!activeThemeIds.has(tid) && !doc.querySelector('#chat .mes[data-chord-theme="' + tid + '"]')) {
        const sEl = doc.getElementById('chord-theme-' + tid);
        if (sEl) sEl.remove();
      }
    });
    try { if (typeof P.__njRenderSlimSweep === 'function') P.__njRenderSlimSweep(); } catch (e) {}
    try { if (P.ChordHost && P.ChordHost.launcher && typeof P.ChordHost.launcher.refresh === 'function') P.ChordHost.launcher.refresh(); } catch (e) {}
    try { if (typeof _syncRegionEnterLeave === 'function') _syncRegionEnterLeave(prev); } catch (e) {}
  }
  const SCHEDULE_DEBOUNCE_MS = 180;
  function schedule(all) {
    if (all) full = true;
    if (timer) clearTimeout(timer);
    timer = setTimeout(paint, SCHEDULE_DEBOUNCE_MS);
  }

  function fillInput(text, dedupeKey) {
    const t = String(text || '').trim();
    if (!t) return false;
    const ta = doc.getElementById('send_textarea');
    if (!ta) {
      if (typeof P.setChatText === 'function') { P.setChatText(t); return true; }
      return false;
    }
    const cur = String(ta.value || '');
    if (dedupeKey && cur.indexOf(dedupeKey) >= 0) return false;
    ta.value = cur.trim() ? (cur.replace(/\s+$/, '') + ' ' + t + ' ') : (t + ' ');
    try {
      ta.dispatchEvent(new Event('input', { bubbles: true }));
      ta.focus();
      ta.setSelectionRange(ta.value.length, ta.value.length);
    } catch (e) {}
    return true;
  }

  function getStatAny(mesId) {
    if (mesId === 'latest' || mesId === undefined || mesId === null) {
      try {
        if (typeof getVariables === 'function') {
          const v = getVariables({ type: 'message', message_id: 'latest' });
          if (v && v.stat_data) return v.stat_data;
        }
      } catch (e) {}
      const list = doc.querySelectorAll('#chat > .mes[mesid]');
      for (let i = list.length - 1; i >= 0; i--) {
        const s = statOf(Number(list[i].getAttribute('mesid')));
        if (s) return s;
      }
      return null;
    }
    return statOf(Number(mesId));
  }

  function getCharDistrict(name) {
    const n = String(name || '').trim();
    if (!n) return '';
    if (_charDistExt[n]) return _charDistExt[n];
    try {
      const r = P.__njRoster && P.__njRoster[n];
      if (r && typeof r === 'object' && !Array.isArray(r) && r.district) return String(r.district);
    } catch (e) {}
    return CZ_ROSTER[n] || '';
  }

  // ===== P.ChordHost v3 微内核门面与乱序加载免疫队列（无损合流 v1/v2/v3 全栈插件注册表） =====
  const host = (P.ChordHost && typeof P.ChordHost === 'object') ? P.ChordHost : {};
  const initQueue = Array.isArray(host._q) ? host._q.splice(0) : [];
  const pendingGuardian = Array.isArray(host._pendingGuardian) ? host._pendingGuardian : (host._pendingGuardian = []);
  const pendingCamp = Array.isArray(host._pendingCamp) ? host._pendingCamp : (host._pendingCamp = []);
  const pendingBattle = Array.isArray(host._pendingBattle) ? host._pendingBattle : (host._pendingBattle = []);
  const pendingPhone = Array.isArray(host._pendingPhone) ? host._pendingPhone : (host._pendingPhone = []);
  const pendingWorldAlive = Array.isArray(host._pendingWorldAlive) ? host._pendingWorldAlive : (host._pendingWorldAlive = []);
  const pendingArchiver = Array.isArray(host._pendingArchiver) ? host._pendingArchiver : (host._pendingArchiver = []);
  const pendingRoll = Array.isArray(host._pendingRoll) ? host._pendingRoll : (host._pendingRoll = []);
  if (!Array.isArray(host._guards)) host._guards = [];
  if (!Array.isArray(host._folds)) host._folds = [];
  if (!Array.isArray(host._campWidgets)) host._campWidgets = [];
  if (!Array.isArray(host._migrations)) host._migrations = [];
  if (!host.__v) host.__v = 3;

  // ===== 0. host.events：统一跨脚本事件总线 =====
  const _eventListeners = new Map();
  const eventsApi = {
    on(name, fn) {
      const k = String(name || '').trim();
      if (!k || typeof fn !== 'function') return () => {};
      let set = _eventListeners.get(k);
      if (!set) { set = new Set(); _eventListeners.set(k, set); }
      set.add(fn);
      return () => eventsApi.off(k, fn);
    },
    once(name, fn) {
      if (typeof fn !== 'function') return () => {};
      const wrap = (payload) => { eventsApi.off(name, wrap); return fn(payload); };
      return eventsApi.on(name, wrap);
    },
    off(name, fn) {
      const k = String(name || '').trim();
      const set = _eventListeners.get(k);
      if (!set) return false;
      if (typeof fn === 'function') return set.delete(fn);
      _eventListeners.delete(k);
      return true;
    },
    emit(name, payload) {
      const k = String(name || '').trim();
      if (!k) return 0;
      const set = _eventListeners.get(k);
      if (!set || !set.size) return 0;
      let n = 0;
      Array.from(set).forEach(fn => {
        try { fn(payload); n++; } catch (e) { recordErr('events.' + k, fn.name || 'listener', e); }
      });
      return n;
    },
    listEvents() { return Array.from(_eventListeners.keys()); }
  };

  const themeApi = {
    registerTheme(districtId, cfg) {
      if (!cfg || typeof cfg !== 'object') return false;
      const id = String(cfg.id || districtId || '').trim();
      if (!id) return false;
      _themes.set(id, Object.assign({}, cfg, { id, districtId: String(districtId || ''), priority: Number(cfg.priority) || 50 }));
      schedule(true);
      return true;
    },
    unregisterTheme(id) {
      const tid = String(id || '').trim();
      if (!tid || !_themes.has(tid)) return false;
      const oldTh = _themes.get(tid);
      doc.querySelectorAll('#chat .mes[data-chord-theme="' + tid + '"]').forEach(m => {
        if (oldTh && typeof oldTh.unmount === 'function') { try { oldTh.unmount(m); } catch (e) {} }
        delete m.dataset.chordTheme;
      });
      const sEl = doc.getElementById('chord-theme-' + tid);
      if (sEl) sEl.remove();
      _themes.delete(tid);
      schedule(true);
      return true;
    },
    listThemes() { return Array.from(_themes.keys()); }
  };

  const tagsApi = {
    registerTagRenderer(tagName, cfg) {
      const tag = String(tagName || (cfg && cfg.tag) || '').trim().toLowerCase();
      if (!tag || !cfg || typeof cfg !== 'object') return false;
      const id = String(cfg.id || ('tag_' + tag)).trim();
      _tagRenderers.set(id, Object.assign({}, cfg, { id, tag }));
      ensureStreamHideCss();
      schedule(true);
      return true;
    },
    unregisterTagRenderer(id) {
      const rid = String(id || '').trim();
      if (!rid || !_tagRenderers.has(rid)) return false;
      _tagRenderers.delete(rid);
      ensureStreamHideCss();
      return true;
    },
    listRenderers() { return Array.from(_tagRenderers.keys()); }
  };

  const guardianProxy = (host.guardian && typeof host.guardian.registerStatHook === 'function' && !host.guardian._isProxy)
    ? host.guardian
    : {
        _isProxy: true,
        registerStatHook(id, fn, opts) {
          pendingGuardian.push(['registerStatHook', [id, fn, opts]]);
          return true;
        },
        unregisterStatHook(id) {
          pendingGuardian.push(['unregisterStatHook', [id]]);
          return true;
        }
      };

  const campProxy = (host.camp && typeof host.camp.registerSection === 'function' && !host.camp._isProxy)
    ? host.camp
    : {
        _isProxy: true,
        registerDistrict(name, meta) { pendingCamp.push(['registerDistrict', [name, meta]]); return true; },
        registerDistrictTiers(name, tiers) { pendingCamp.push(['registerDistrictTiers', [name, tiers]]); return true; },
        registerMapDistrict(name, urlOrFlag) { pendingCamp.push(['registerMapDistrict', [name, urlOrFlag]]); return true; },
        unregisterMapDistrict(name) { pendingCamp.push(['unregisterMapDistrict', [name]]); return true; },
        registerSection(tabId, cfg) { pendingCamp.push(['registerSection', [tabId, cfg]]); return true; },
        unregisterSection(tabId, id) { pendingCamp.push(['unregisterSection', [tabId, id]]); return true; }
      };

  const battleProxy = (host.battle && !host.battle._isProxy)
    ? host.battle
    : {
        _isProxy: true,
        resolveState: resolveBattleState,
        registerDistrictRule(name, cfg) { pendingBattle.push(['registerDistrictRule', [name, cfg]]); return true; },
        registerTerrain(name, cfg) { pendingBattle.push(['registerTerrain', [name, cfg]]); return true; },
        registerHook(id, fn) { pendingBattle.push(['registerHook', [id, fn]]); return true; },
        use(packDef) { pendingBattle.push(['use', [packDef]]); return true; },
        unuse(packId) { pendingBattle.push(['unuse', [packId]]); return true; },
        registerPack(pack) { pendingBattle.push(['registerPack', [pack]]); return true; },
        usePack(packId, opts) { pendingBattle.push(['usePack', [packId, opts]]); return true; },
        unusePack(packId) { pendingBattle.push(['unusePack', [packId]]); return true; }
      };
  if (battleProxy && typeof battleProxy.resolveState !== 'function') {
    try { battleProxy.resolveState = resolveBattleState; } catch (e) {}
  }

  const phoneProxy = (host.phone && !host.phone._isProxy)
    ? host.phone
    : {
        _isProxy: true,
        registerApp(id, spec) { pendingPhone.push(['registerApp', [id, spec]]); return true; },
        unregisterApp(id) { pendingPhone.push(['unregisterApp', [id]]); return true; },
        registerBone(district, boneKey) { pendingPhone.push(['registerBone', [district, boneKey]]); return true; },
        unregisterBone(district) { pendingPhone.push(['unregisterBone', [district]]); return true; },
        registerMessageCard(id, matcher, render) { pendingPhone.push(['registerMessageCard', [id, matcher, render]]); return true; },
        unregisterMessageCard(id) { pendingPhone.push(['unregisterMessageCard', [id]]); return true; },
        registerPromptMiddleware(id, fn, opts) { pendingPhone.push(['registerPromptMiddleware', [id, fn, opts]]); return true; },
        unregisterPromptMiddleware(id) { pendingPhone.push(['unregisterPromptMiddleware', [id]]); return true; }
      };

  const worldAliveProxy = (host.worldAlive && !host.worldAlive._isProxy)
    ? host.worldAlive
    : {
        _isProxy: true,
        registerRegion(name, cfg) { pendingWorldAlive.push(['registerRegion', [name, cfg]]); return true; },
        unregisterRegion(name) { pendingWorldAlive.push(['unregisterRegion', [name]]); return true; },
        registerWavePreset(id, cfg) { pendingWorldAlive.push(['registerWavePreset', [id, cfg]]); return true; },
        unregisterWavePreset(id) { pendingWorldAlive.push(['unregisterWavePreset', [id]]); return true; },
        registerCalendarAdapter(id, adapter) { pendingWorldAlive.push(['registerCalendarAdapter', [id, adapter]]); return true; },
        setCalendarAdapter(id) { pendingWorldAlive.push(['setCalendarAdapter', [id]]); return true; },
        registerRippleHook(id, fn) { pendingWorldAlive.push(['registerRippleHook', [id, fn]]); return true; },
        unregisterRippleHook(id) { pendingWorldAlive.push(['unregisterRippleHook', [id]]); return true; },
        registerWarningRule(id, fn) { pendingWorldAlive.push(['registerWarningRule', [id, fn]]); return true; },
        unregisterWarningRule(id) { pendingWorldAlive.push(['unregisterWarningRule', [id]]); return true; }
      };

  const archiverProxy = (host.archiver && !host.archiver._isProxy)
    ? host.archiver
    : {
        _isProxy: true,
        registerExtractor(id, spec) { pendingArchiver.push(['registerExtractor', [id, spec]]); return true; },
        unregisterExtractor(id) { pendingArchiver.push(['unregisterExtractor', [id]]); return true; },
        syncNow() { pendingArchiver.push(['syncNow', []]); return true; }
      };

  const rollProxy = (host.roll && !host.roll._isProxy)
    ? host.roll
    : {
        _isProxy: true,
        registerLinkage(id, matcher, handler) { pendingRoll.push(['registerLinkage', [id, matcher, handler]]); return true; },
        unregisterLinkage(id) { pendingRoll.push(['unregisterLinkage', [id]]); return true; },
        registerRollSkin(id, css) { pendingRoll.push(['registerRollSkin', [id, css]]); return true; },
        unregisterRollSkin(id) { pendingRoll.push(['unregisterRollSkin', [id]]); return true; }
      };

  // ===== 1. host.lifecycle：会话纪元/指纹 + 资源作用域托管 =====
  let _chatEpoch = 1;
  const _scopes = new Map();
  function getChatFingerprint() {
    try {
      const ctx = (P.SillyTavern && typeof P.SillyTavern.getContext === 'function') ? P.SillyTavern.getContext() : null;
      if (!ctx) return 'noctx';
      const who = ctx.groupId ? ('g:' + ctx.groupId) : ('c:' + (ctx.characterId != null ? ctx.characterId : '') + ':' + (ctx.avatar || ''));
      const cid = String(ctx.chatId || (ctx.chat_metadata && ctx.chat_metadata.chat_id) || '');
      const m0 = (Array.isArray(ctx.chat) && ctx.chat[0] && ctx.chat[0].send_date) ? String(ctx.chat[0].send_date) : '';
      return who + '|' + cid + '|' + m0;
    } catch (e) { return 'err'; }
  }
  function getChatToken() {
    return { epoch: _chatEpoch, fp: getChatFingerprint() };
  }
  function isTokenValid(token) {
    if (!token || typeof token !== 'object') return false;
    return token.epoch === _chatEpoch && token.fp === getChatFingerprint();
  }
  function createScope(id, opts) {
    const sid = String(id || ('scope_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6))).trim();
    if (_scopes.has(sid)) { try { _scopes.get(sid).dispose(); } catch (e) {} }
    const o = opts || {};
    const disposeOnChatChange = o.disposeOnChatChange !== false;
    const token = getChatToken();
    const listeners = [];
    const intervals = new Set();
    const timeouts = new Set();
    const rafs = new Set();
    const audios = new Set();
    const cleanups = [];
    let disposed = false;
    let boundModalId = '';
    const scope = {
      id: sid,
      chatToken: token,
      disposeOnChatChange,
      isDisposed() { return disposed; },
      on(target, ev, fn, opt) {
        if (disposed || !target || !target.addEventListener || typeof fn !== 'function') return () => {};
        target.addEventListener(ev, fn, opt);
        const rec = { target, ev, fn, opt };
        listeners.push(rec);
        return () => { try { target.removeEventListener(ev, fn, opt); } catch (e) {} };
      },
      setInterval(fn, ms) {
        if (disposed) return 0;
        const tid = P.setInterval(fn, ms);
        intervals.add(tid);
        return tid;
      },
      setTimeout(fn, ms) {
        if (disposed) return 0;
        const tid = P.setTimeout(() => { timeouts.delete(tid); if (!disposed) fn(); }, ms);
        timeouts.add(tid);
        return tid;
      },
      raf(fn) {
        if (disposed) return 0;
        const rid = P.requestAnimationFrame(ts => { rafs.delete(rid); if (!disposed) fn(ts); });
        rafs.add(rid);
        return rid;
      },
      addAudio(ctx) {
        if (!disposed && ctx) audios.add(ctx);
        return ctx;
      },
      addCleanup(fn) {
        if (!disposed && typeof fn === 'function') cleanups.push(fn);
      },
      _bindModal(mid) { boundModalId = String(mid || ''); },
      dispose() {
        if (disposed) return;
        disposed = true;
        _scopes.delete(sid);
        listeners.splice(0).forEach(r => { try { r.target.removeEventListener(r.ev, r.fn, r.opt); } catch (e) {} });
        intervals.forEach(tid => { try { P.clearInterval(tid); } catch (e) {} });
        intervals.clear();
        timeouts.forEach(tid => { try { P.clearTimeout(tid); } catch (e) {} });
        timeouts.clear();
        rafs.forEach(rid => { try { P.cancelAnimationFrame(rid); } catch (e) {} });
        rafs.clear();
        audios.forEach(ac => { try { if (ac && typeof ac.close === 'function' && ac.state !== 'closed') ac.close(); } catch (e) {} });
        audios.clear();
        cleanups.splice(0).forEach(fn => { try { fn(); } catch (e) {} });
        if (boundModalId) {
          const mid = boundModalId;
          boundModalId = '';
          try { modalApi.close(mid, true); } catch (e) {}
        }
      }
    };
    scope.trackAudio = scope.addAudio;
    scope.add = scope.addCleanup;
    _scopes.set(sid, scope);
    return scope;
  }
  const lifecycleApi = {
    getChatEpoch() { return _chatEpoch; },
    getChatFingerprint,
    getChatToken,
    isTokenValid,
    scope: createScope,
    createScope: createScope,
    dispose(id) { const sc = _scopes.get(String(id || '')); if (sc) sc.dispose(); },
    disposeAll(onlyChatBound) {
      Array.from(_scopes.values()).forEach(sc => {
        if (onlyChatBound && !sc.disposeOnChatChange) return;
        try { sc.dispose(); } catch (e) {}
      });
    },
    _onChatChanged() {
      _chatEpoch += 1;
      lifecycleApi.disposeAll(true);
      try { modalApi.closeAll(true); } catch (e) {}
      try { eventsApi.emit('chat:changed', { epoch: _chatEpoch, fp: getChatFingerprint() }); } catch (e) {}
    }
  };

  // ===== 2. host.mvu：串行事务写盘 + beforeSd + 防重入 + 切档熔断 =====
  let _txChain = Promise.resolve();
  function readLatestRawVars() {
    try {
      const M = (typeof Mvu !== 'undefined' ? Mvu : P.Mvu);
      if (M && typeof M.getMvuData === 'function') {
        const d = M.getMvuData({ type: 'message', message_id: 'latest' });
        if (d && d.stat_data) return d;
      }
      if (typeof getVariables === 'function') {
        const v = getVariables({ type: 'message', message_id: 'latest' });
        if (v && v.stat_data) return v;
      }
    } catch (e) {}
    return null;
  }
  function writeLatestRawVars(nextVars) {
    const M = (typeof Mvu !== 'undefined' ? Mvu : P.Mvu);
    if (M && typeof M.replaceMvuData === 'function') return M.replaceMvuData(nextVars, { type: 'message', message_id: 'latest' });
    if (typeof replaceVariables === 'function') return replaceVariables(nextVars, { type: 'message', message_id: 'latest' });
    throw new Error('replaceMvuData unavailable');
  }
  function ensureNamespace(sd, pathArr, defaults) {
    if (!sd || typeof sd !== 'object') return null;
    const keys = Array.isArray(pathArr) ? pathArr : String(pathArr || '').split('.').filter(Boolean);
    let cur = sd;
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i];
      if (!cur[k] || typeof cur[k] !== 'object' || Array.isArray(cur[k])) cur[k] = {};
      cur = cur[k];
    }
    if (defaults && typeof defaults === 'object') {
      Object.keys(defaults).forEach(dk => {
        if (cur[dk] === undefined) cur[dk] = JSON.parse(JSON.stringify(defaults[dk]));
      });
    }
    return cur;
  }
  function fastClone(obj) {
    if (typeof structuredClone === 'function') {
      try { return structuredClone(obj); } catch (e) {}
    }
    return JSON.parse(JSON.stringify(obj));
  }
  function commitMvu(mutator, opts) {
    const o = opts || {};
    const runGuard = o.runGuard !== undefined ? o.runGuard !== false : (o.runGuardian !== false);
    const source = String(o.source || o.reason || 'host.commit');
    const task = async () => {
      if (typeof mutator !== 'function') return { ok: false, reason: 'invalid_mutator' };
      if (o.chatToken && !isTokenValid(o.chatToken)) return { ok: false, reason: 'chat_changed' };
      const vars = readLatestRawVars();
      if (!vars || !vars.stat_data || typeof vars.stat_data !== 'object') return { ok: false, reason: 'no_stat' };
      const beforeSd = fastClone(vars.stat_data);
      const nextVars = fastClone(vars);
      try {
        if (mutator(nextVars.stat_data, beforeSd) === false) return { ok: false, reason: 'aborted' };
      } catch (e) {
        return { ok: false, reason: 'mutator_error', error: e };
      }
      if (o.chatToken && !isTokenValid(o.chatToken)) return { ok: false, reason: 'chat_changed' };
      host._inCommit = true;
      try {
        if (runGuard) {
          const gRun = (host.guardian && typeof host.guardian.runDirect === 'function')
            ? host.guardian.runDirect
            : (P.__njRuntimeGuard && typeof P.__njRuntimeGuard.runOnStat === 'function' ? P.__njRuntimeGuard.runOnStat : null);
          if (gRun) { try { gRun(nextVars.stat_data, beforeSd); } catch (e) { recordErr('mvu.guard', source, e); } }
        }
        await Promise.resolve(writeLatestRawVars(nextVars));
      } catch (e) {
        return { ok: false, reason: 'write_error', error: e };
      } finally {
        host._inCommit = false;
      }
      try { P.dispatchEvent(new CustomEvent('nj:stat-updated', { detail: nextVars.stat_data, source })); } catch (e) {}
      try { eventsApi.emit('stat:updated', { stat: nextVars.stat_data, before: beforeSd, source }); } catch (e) {}
      if (o.sendText) fillInput(o.sendText, o.dedupeKey);
      return { ok: true, stat: nextVars.stat_data };
    };
    _txChain = _txChain.then(task, task);
    return _txChain;
  }
  const mvuApi = {
    getChatToken,
    ensureNamespace,
    commit: commitMvu,
    readLatest() { const r = readLatestRawVars(); return r ? r.stat_data : null; }
  };

  // ===== 3. host.modal：99990+2n 浮层栈 + 引用计数滚动锁 + 捕获级键盘路由 =====
  const _modalStack = [];
  const _scrollLockTokens = [];
  let _scrollLockSeq = 0;
  const SCROLL_LOCK_VERSION = 2;
  function ensureSharedScrollLock() {
    const existing = P && P.__njScrollLock;
    if (existing && typeof existing.acquire === 'function' && Number(existing.version || 0) >= SCROLL_LOCK_VERSION) {
      return existing;
    }
    if (existing && typeof existing.releaseAll === 'function') {
      try { existing.releaseAll(); } catch (e) {}
    }
    const tokens = new Set();
    let saved = null;
    const applyLock = () => {
      if (saved !== null) return;
      const htmlEl = doc && doc.documentElement;
      const bodyEl = doc && doc.body;
      saved = {
        htmlOverflow: htmlEl ? (htmlEl.style.overflow || '') : '',
        htmlOverscroll: htmlEl ? (htmlEl.style.overscrollBehavior || '') : '',
        bodyOverflow: bodyEl ? (bodyEl.style.overflow || '') : '',
        bodyOverscroll: bodyEl ? (bodyEl.style.overscrollBehavior || '') : ''
      };
      try {
        if (htmlEl) {
          htmlEl.style.overflow = 'hidden';
          htmlEl.style.overscrollBehavior = 'none';
        }
        if (bodyEl) {
          bodyEl.style.overflow = 'hidden';
          bodyEl.style.overscrollBehavior = 'none';
        }
      } catch (e) {}
    };
    const restoreLock = () => {
      if (saved === null) return;
      const htmlEl = doc && doc.documentElement;
      const bodyEl = doc && doc.body;
      try {
        if (htmlEl) {
          htmlEl.style.overflow = saved.htmlOverflow;
          htmlEl.style.overscrollBehavior = saved.htmlOverscroll;
        }
        if (bodyEl) {
          bodyEl.style.overflow = saved.bodyOverflow;
          bodyEl.style.overscrollBehavior = saved.bodyOverscroll;
        }
      } catch (e) {}
      saved = null;
    };
    const releaseAll = () => {
      tokens.clear();
      restoreLock();
    };
    const onForceUnload = () => {
      try { releaseAll(); } catch (e) {}
    };
    try {
      if (P && typeof P.addEventListener === 'function') {
        P.addEventListener('beforeunload', onForceUnload);
        P.addEventListener('pagehide', onForceUnload);
      }
    } catch (e) {}
    const api = {
      version: SCROLL_LOCK_VERSION,
      acquire(token) {
        const key = String(token || ('lock_' + Date.now()));
        if (tokens.has(key)) return key;
        if (tokens.size === 0) applyLock();
        tokens.add(key);
        return key;
      },
      release(token) {
        const key = String(token || '');
        if (!key || !tokens.has(key)) return false;
        tokens.delete(key);
        if (tokens.size === 0) restoreLock();
        return true;
      },
      releaseAll,
      count() { return tokens.size; },
      _disposeUnload() {
        try {
          if (P && typeof P.removeEventListener === 'function') {
            P.removeEventListener('beforeunload', onForceUnload);
            P.removeEventListener('pagehide', onForceUnload);
          }
        } catch (e) {}
      }
    };
    if (existing && typeof existing._disposeUnload === 'function') {
      try { existing._disposeUnload(); } catch (e) {}
    }
    try { if (P) P.__njScrollLock = api; } catch (e) {}
    return api;
  }
  function ensureModalCss() {
    const cid = 'chord-modal-css';
    if (doc.getElementById(cid)) return;
    const st = doc.createElement('style');
    st.id = cid;
    st.textContent =
      '.chord-modal-mask{position:fixed;inset:0;width:100%;height:100dvh;max-height:100dvh;display:flex;align-items:center;justify-content:center;padding:calc(10px + env(safe-area-inset-top,0px)) calc(10px + env(safe-area-inset-right,0px)) calc(10px + env(safe-area-inset-bottom,0px)) calc(10px + env(safe-area-inset-left,0px));background:rgba(10,14,24,.84);box-sizing:border-box;touch-action:manipulation;user-select:none;overscroll-behavior:contain;}' +
      '.chord-modal-mask input,.chord-modal-mask textarea,.chord-modal-mask select,.chord-modal-mask [contenteditable]{user-select:text;touch-action:auto;}' +
      '.chord-modal-box{display:flex;flex-direction:column;width:min(var(--cm-w,760px),100%);max-height:min(var(--cm-mh,92dvh),100%);background:var(--cz-bg,#FAFBFD);color:var(--cz-ink,#182947);border:1px solid var(--cz-line,rgba(20,35,60,.22));border-radius:4px;box-shadow:0 16px 44px rgba(0,0,0,.44);overflow:hidden;box-sizing:border-box;}' +
      '.chord-modal-hd{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:9px 13px;border-bottom:1px solid var(--cz-line,rgba(20,35,60,.18));background:var(--cz-bg2,#F2F5FA);font-size:13.5px;font-weight:700;flex-shrink:0;}' +
      '.chord-modal-close{border:1px solid var(--cz-line,rgba(20,35,60,.24));background:transparent;color:inherit;border-radius:3px;padding:2px 8px;font-size:12px;cursor:pointer;}' +
      '.chord-modal-bd{flex:1 1 auto;min-height:0;overflow:auto;overscroll-behavior:contain;padding:12px;box-sizing:border-box;}';
    doc.head.appendChild(st);
  }
  function lockBodyScroll() {
    const tok = 'chord_modal:' + (++_scrollLockSeq);
    _scrollLockTokens.push(tok);
    try { ensureSharedScrollLock().acquire(tok); } catch (e) {}
  }
  function unlockBodyScroll() {
    if (!_scrollLockTokens.length) return;
    const tok = _scrollLockTokens.pop();
    try { ensureSharedScrollLock().release(tok); } catch (e) {}
  }
  function isEditableEl(el) {
    if (!el || !el.tagName) return false;
    const tag = el.tagName.toUpperCase();
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
    return !!el.isContentEditable;
  }
  const onModalKeydown = e => {
    if (!_modalStack.length) return;
    const top = _modalStack[_modalStack.length - 1];
    if (!top) return;
    const inInput = isEditableEl(e.target) || isEditableEl(doc.activeElement);
    if (e.key === 'Escape') {
      if (top.closeOnEsc !== false) {
        e.preventDefault();
        e.stopPropagation();
        modalApi.close(top.id, false);
      }
      return;
    }
    if (inInput) return;
    if (typeof top.onKeyDown === 'function') {
      try {
        if (top.onKeyDown(e) === true) {
          e.preventDefault();
          e.stopPropagation();
        }
      } catch (err) {}
    }
  };
  if (!doc._chordModalKeyBound) {
    doc._chordModalKeyBound = true;
    doc.addEventListener('keydown', onModalKeydown, true);
  }
  const modalApi = {
    open(id, cfg) {
      const mid = String(id || '').trim();
      if (!mid || !cfg || typeof cfg !== 'object') return null;
      if (_modalStack.some(x => x.id === mid)) modalApi.close(mid, true);
      ensureModalCss();
      const mask = doc.createElement('div');
      mask.className = 'chord-modal-mask' + (cfg.className ? (' ' + String(cfg.className)) : '');
      mask.setAttribute('data-chord-modal', mid);
      try {
        const chatEl = doc.getElementById('chat');
        const mesList = chatEl ? chatEl.querySelectorAll('.mes[data-cz]') : null;
        const refMes = (mesList && mesList.length) ? mesList[mesList.length - 1] : (chatEl ? chatEl.querySelector('.mes') : null);
        let synced = false;
        if (refMes && typeof P.getComputedStyle === 'function') {
          const cs = P.getComputedStyle(refMes);
          ['--cz-bg', '--cz-bg2', '--cz-ink', '--cz-dim', '--cz-main', '--cz-acc', '--cz-line'].forEach(v => {
            const val = (cs.getPropertyValue(v) || '').trim();
            if (val) { mask.style.setProperty(v, val); synced = true; }
          });
          if (refMes.getAttribute('data-cz')) mask.setAttribute('data-cz', refMes.getAttribute('data-cz'));
          if (refMes.getAttribute('data-cz-dark') === '1') mask.setAttribute('data-cz-dark', '1');
        }
        if (!synced) {
          const zCur = czZone(typeof readStat === 'function' ? readStat() : {});
          if (zCur) {
            if (zCur.bg) mask.style.setProperty('--cz-bg', zCur.bg);
            if (zCur.bg2) mask.style.setProperty('--cz-bg2', zCur.bg2);
            if (zCur.ink) mask.style.setProperty('--cz-ink', zCur.ink);
            if (zCur.dim) mask.style.setProperty('--cz-dim', zCur.dim);
            if (zCur.main) mask.style.setProperty('--cz-main', zCur.main);
            if (zCur.acc) mask.style.setProperty('--cz-acc', zCur.acc);
            if (zCur.line) mask.style.setProperty('--cz-line', zCur.line);
          }
        }
      } catch (e) {}
      const zIdx = Math.min(99998, 99990 + _modalStack.length * 2);
      mask.style.zIndex = String(zIdx);
      const box = doc.createElement('div');
      box.className = 'chord-modal-box';
      if (cfg.width) box.style.setProperty('--cm-w', typeof cfg.width === 'number' ? (cfg.width + 'px') : String(cfg.width));
      if (cfg.maxHeight) box.style.setProperty('--cm-mh', typeof cfg.maxHeight === 'number' ? (cfg.maxHeight + 'px') : String(cfg.maxHeight));
      if (cfg.title !== false) {
        const hd = doc.createElement('div');
        hd.className = 'chord-modal-hd';
        const ttl = doc.createElement('span');
        ttl.textContent = String(cfg.title || mid);
        const btn = doc.createElement('button');
        btn.type = 'button';
        btn.className = 'chord-modal-close';
        btn.textContent = '关闭';
        btn.addEventListener('click', () => modalApi.close(mid, false));
        hd.append(ttl, btn);
        box.appendChild(hd);
      }
      const bd = doc.createElement('div');
      bd.className = 'chord-modal-bd';
      const content = cfg.contentEl || cfg.content;
      if (content && content.nodeType === 1) bd.appendChild(content);
      else if (typeof cfg.html === 'string') bd.innerHTML = cfg.html;
      else if (typeof content === 'string') bd.innerHTML = content;
      box.appendChild(bd);
      mask.appendChild(box);
      if (cfg.closeOnMask !== false) {
        mask.addEventListener('click', ev => { if (ev.target === mask) modalApi.close(mid, false); });
      }
      (doc.body || doc.documentElement).appendChild(mask);
      const syncModalViewport = () => {
        try {
          const vv = P && P.visualViewport;
          if (vv && vv.width > 0 && vv.height > 0) {
            mask.style.top = Math.round(vv.offsetTop || 0) + 'px';
            mask.style.left = Math.round(vv.offsetLeft || 0) + 'px';
            mask.style.width = Math.round(vv.width) + 'px';
            mask.style.height = Math.round(vv.height) + 'px';
            mask.style.right = 'auto';
            mask.style.bottom = 'auto';
          }
        } catch (e) {}
      };
      syncModalViewport();
      try {
        if (P && P.visualViewport) {
          P.visualViewport.addEventListener('resize', syncModalViewport, { passive: true });
          P.visualViewport.addEventListener('scroll', syncModalViewport, { passive: true });
        }
        if (P && P.addEventListener) P.addEventListener('resize', syncModalViewport, { passive: true });
      } catch (e) {}
      lockBodyScroll();
      const rec = {
        id: mid,
        mask,
        body: bd,
        syncModalViewport,
        closeOnEsc: cfg.closeOnEsc !== false,
        onKeyDown: typeof cfg.onKeyDown === 'function' ? cfg.onKeyDown : null,
        onBeforeClose: typeof cfg.onBeforeClose === 'function' ? cfg.onBeforeClose : null,
        onClose: typeof cfg.onClose === 'function' ? cfg.onClose : null,
        scope: cfg.scope || null,
      };
      if (rec.scope && typeof rec.scope._bindModal === 'function') rec.scope._bindModal(mid);
      _modalStack.push(rec);
      if (typeof cfg.onMount === 'function') { try { cfg.onMount(bd, mask, rec); } catch (e) { recordErr('modal.onMount', mid, e); } }
      return { id: mid, mask, body: bd, close: (silent) => modalApi.close(mid, silent) };
    },
    close(id, silent) {
      const mid = String(id || '').trim();
      const idx = _modalStack.findIndex(x => x.id === mid);
      if (idx < 0) return false;
      const rec = _modalStack[idx];
      if (!silent && rec.onBeforeClose) {
        try { if (rec.onBeforeClose() === false) return false; } catch (e) {}
      }
      _modalStack.splice(idx, 1);
      if (rec.syncModalViewport) {
        try {
          if (P && P.visualViewport) {
            P.visualViewport.removeEventListener('resize', rec.syncModalViewport);
            P.visualViewport.removeEventListener('scroll', rec.syncModalViewport);
          }
          if (P && P.removeEventListener) P.removeEventListener('resize', rec.syncModalViewport);
        } catch (e) {}
      }
      if (rec.mask && rec.mask.parentNode) rec.mask.remove();
      unlockBodyScroll();
      if (rec.scope && typeof rec.scope.dispose === 'function' && !rec.scope.isDisposed()) {
        try { rec.scope._bindModal(''); rec.scope.dispose(); } catch (e) {}
      }
      if (!silent && rec.onClose) { try { rec.onClose(); } catch (e) { recordErr('modal.onClose', mid, e); } }
      return true;
    },
    closeAll(silent) {
      while (_modalStack.length) {
        const top = _modalStack[_modalStack.length - 1];
        modalApi.close(top.id, silent !== false);
      }
    },
    isTop(id) {
      return _modalStack.length > 0 && _modalStack[_modalStack.length - 1].id === String(id || '');
    }
  };

  // ===== 4. host.launcher：收纳式小游戏 Dock（bottom:182px; z:99976） =====
  const _launchers = new Map();
  let _dockOpen = false;
  function ensureLauncherCss() {
    const cid = 'chord-launcher-css';
    if (doc.getElementById(cid)) return;
    const st = doc.createElement('style');
    st.id = cid;
    st.textContent =
      '#chord-game-dock{position:fixed;right:16px;bottom:calc(182px + env(safe-area-inset-bottom,0px));z-index:99976;max-width:calc(100vw - 20px);display:flex;flex-direction:column;align-items:flex-end;gap:6px;font-family:"PingFang SC","Noto Sans SC","Microsoft YaHei",system-ui,sans-serif;}' +
      '@media (max-width:520px){#chord-game-dock{right:10px;bottom:calc(188px + env(safe-area-inset-bottom,0px));}}' +
      '#chord-game-dock[hidden]{display:none !important;}' +
      '#chord-game-dock .cgd-btn{display:inline-flex;align-items:center;gap:5px;padding:7px 12px;border-radius:18px;border:1px solid rgba(197,160,89,.65);background:linear-gradient(135deg,#1d2b44,#141d2e);color:#f6f2e8;font-size:12px;font-weight:700;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.32);white-space:nowrap;}' +
      '#chord-game-dock .cgd-menu{display:flex;flex-direction:column;gap:4px;padding:6px;border-radius:8px;background:rgba(20,27,42,.95);border:1px solid rgba(197,160,89,.45);box-shadow:0 8px 24px rgba(0,0,0,.42);}' +
      '#chord-game-dock .cgd-item{display:flex;align-items:center;justify-content:space-between;gap:8px;min-width:132px;padding:6px 10px;border:1px solid rgba(255,255,255,.12);border-radius:5px;background:rgba(255,255,255,.06);color:#f6f2e8;font-size:12px;cursor:pointer;text-align:left;}' +
      '#chord-game-dock .cgd-badge{padding:0 5px;border-radius:8px;font-size:10.5px;background:#c5a059;color:#141d2e;font-weight:700;}';
    doc.head.appendChild(st);
  }
  function buildLauncherCtx(extra) {
    const s = getStatAny('latest') || {};
    const w = s['世界'] || {};
    return Object.assign({
      stat: s,
      district: String(czUn(w['当前大区'], '')),
      location: String(czUn(w['具体地点'], '')),
      host: P.ChordHost
    }, extra || {});
  }
  function getActiveLaunchers(ctx) {
    const c = ctx || buildLauncherCtx();
    const arr = Array.from(_launchers.values()).sort((a, b) => (a.order - b.order));
    const out = [];
    for (let i = 0; i < arr.length; i++) {
      const it = arr[i];
      try {
        if (typeof it.when === 'function' && !it.when(c)) continue;
        const badgeText = typeof it.badge === 'function' ? String(it.badge(c) || '').trim() : String(it.badge || '').trim();
        out.push(Object.assign({}, it, { badgeText }));
      } catch (e) { recordErr('launcher.when', it.id, e); }
    }
    return out;
  }
  function renderLauncherDock() {
    const active = getActiveLaunchers();
    let dock = doc.getElementById('chord-game-dock');
    if (!active.length) {
      if (dock) dock.hidden = true;
      _dockOpen = false;
      return;
    }
    ensureLauncherCss();
    if (!dock) {
      dock = doc.createElement('div');
      dock.id = 'chord-game-dock';
      (doc.body || doc.documentElement).appendChild(dock);
    }
    dock.hidden = false;
    const dockSig = (_dockOpen ? '1' : '0') + '|' + active.map(g => `${g.id}:${g.icon}:${g.label}:${g.badgeText}`).join(';');
    if (dock.__cgdSig === dockSig) return;
    dock.__cgdSig = dockSig;
    dock.innerHTML = '';
    if (active.length === 1) {
      const g = active[0];
      const b = doc.createElement('button');
      b.type = 'button';
      b.className = 'cgd-btn';
      b.textContent = (g.icon ? (g.icon + ' ') : '') + g.label + (g.badgeText ? (' · ' + g.badgeText) : '');
      b.addEventListener('click', () => launcherApi.open(g.id));
      dock.appendChild(b);
      return;
    }
    if (_dockOpen) {
      const menu = doc.createElement('div');
      menu.className = 'cgd-menu';
      active.forEach(g => {
        const it = doc.createElement('button');
        it.type = 'button';
        it.className = 'cgd-item';
        const sp = doc.createElement('span');
        sp.textContent = (g.icon ? (g.icon + ' ') : '') + g.label;
        it.appendChild(sp);
        if (g.badgeText) {
          const bd = doc.createElement('span');
          bd.className = 'cgd-badge';
          bd.textContent = g.badgeText;
          it.appendChild(bd);
        }
        it.addEventListener('click', () => { _dockOpen = false; renderLauncherDock(); launcherApi.open(g.id); });
        menu.appendChild(it);
      });
      dock.appendChild(menu);
    }
    const tog = doc.createElement('button');
    tog.type = 'button';
    tog.className = 'cgd-btn';
    tog.textContent = _dockOpen ? '收起玩法' : ('玩法 (' + active.length + ')');
    tog.addEventListener('click', () => { _dockOpen = !_dockOpen; renderLauncherDock(); });
    dock.appendChild(tog);
  }
  const launcherApi = {
    register(id, cfg) {
      const lid = String(id || '').trim();
      if (!lid || !cfg || typeof cfg !== 'object' || typeof cfg.onOpen !== 'function') return false;
      _launchers.set(lid, {
        id: lid,
        label: String(cfg.label || lid),
        icon: String(cfg.icon || ''),
        order: (typeof cfg.order === 'number' && Number.isFinite(cfg.order)) ? cfg.order : 50,
        when: typeof cfg.when === 'function' ? cfg.when : null,
        badge: cfg.badge || '',
        onOpen: cfg.onOpen,
        showInCamp: cfg.showInCamp !== false
      });
      renderLauncherDock();
      return true;
    },
    unregister(id) {
      const ok = _launchers.delete(String(id || '').trim());
      if (ok) renderLauncherDock();
      return ok;
    },
    list(ctx) { return getActiveLaunchers(ctx); },
    open(id) {
      const it = _launchers.get(String(id || '').trim());
      if (!it) return false;
      try { it.onOpen(buildLauncherCtx()); return true; } catch (e) { recordErr('launcher.open', it.id, e); return false; }
    },
    refresh: renderLauncherDock
  };

  // ===== 5. host.bridge：跨卡与本卡统一的薄语义适配层（可插拔 SCHEMA_ADAPTER 注册表） =====
  const _schemaAdapters = new Map();
  let _activeSchemaId = 'noah_chord';
  const _adapterHelpers = { czUn, ensureNamespace, getUserName };

  _schemaAdapters.set('noah_chord', {
    id: 'noah_chord',
    getContext(s, h) {
      const w = (s && s['世界']) || {}, hero = (s && s['主角']) || {};
      return {
        district: String(h.czUn(w['当前大区'], '')),
        location: String(h.czUn(w['具体地点'], '')),
        time: String(h.czUn(w['时间段'], '')),
        date: String(h.czUn(w['纪年日期'], '')),
        heroName: String(h.czUn(hero['姓名'], '') || h.getUserName(s)),
        stat: s
      };
    },
    getHero(s, h) {
      const hero = (s && s['主角']) || {};
      return {
        name: String(h.czUn(hero['姓名'], '') || h.getUserName(s)),
        rank: String(h.czUn(hero['阶位'], '')),
        currency: Number(h.czUn(hero['弦币'], 0)) || 0,
        san: Number(h.czUn(hero['理智'], 100)) || 0,
        crystals: Number(h.czUn(hero['谐振晶核'], 0)) || 0
      };
    },
    getEconomy(s, h) {
      const hero = (s && s['主角']) || {};
      return {
        currency: Number(h.czUn(hero['弦币'], 0)) || 0,
        crystals: Number(h.czUn(hero['谐振晶核'], 0)) || 0
      };
    },
    readSlot(s, gid) {
      const mg = s && s['小游戏'];
      return (gid && mg && typeof mg === 'object' && mg[gid]) ? JSON.parse(JSON.stringify(mg[gid])) : null;
    },
    ensureSlot(sd, gid, h) {
      return h.ensureNamespace(sd, ['小游戏', gid], {});
    },
    getRoster(s) {
      const set = new Set();
      if (s && s['在场角色'] && typeof s['在场角色'] === 'object') Object.keys(s['在场角色']).forEach(k => set.add(k));
      if (s && s['羁绊'] && typeof s['羁绊'] === 'object') Object.keys(s['羁绊']).forEach(k => set.add(k));
      set.delete('主角');
      return Array.from(set);
    },
    grantReward(sd, sp, h) {
      const hero = h.ensureNamespace(sd, ['主角'], {});
      if (typeof sp.currency === 'number' && Number.isFinite(sp.currency) && sp.currency !== 0) {
        hero['弦币'] = Math.max(0, Math.round((Number(h.czUn(hero['弦币'], 0)) || 0) + sp.currency));
      }
      if (typeof sp.san === 'number' && Number.isFinite(sp.san) && sp.san !== 0) {
        hero['理智'] = Math.max(0, Math.min(100, Math.round((Number(h.czUn(hero['理智'], 100)) || 0) + sp.san)));
      }
      if (typeof sp.crystals === 'number' && Number.isFinite(sp.crystals) && sp.crystals !== 0) {
        hero['谐振晶核'] = Math.max(0, Math.round((Number(h.czUn(hero['谐振晶核'], 0)) || 0) + sp.crystals));
      }
      if (Array.isArray(sp.items) && sp.items.length) {
        const bag = h.ensureNamespace(sd, ['背包'], {});
        sp.items.forEach(it => {
          if (!it || !it.name) return;
          const nm = String(it.name).trim();
          const qty = Math.max(1, Math.round(Number(it.qty || it.count || 1) || 1));
          if (bag[nm] && typeof bag[nm] === 'object') {
            bag[nm]['数量'] = (Number(h.czUn(bag[nm]['数量'], 0)) || 0) + qty;
          } else {
            bag[nm] = { 类别: it.category || '杂项', 数量: qty, 品质: it.quality || '蓝', 效果: it.effect || '' };
          }
        });
      }
      if (sp.bond && typeof sp.bond === 'object') {
        const bonds = h.ensureNamespace(sd, ['羁绊'], {});
        Object.keys(sp.bond).forEach(who => {
          const delta = Number(sp.bond[who]);
          if (!who || !Number.isFinite(delta) || delta === 0) return;
          if (!bonds[who] || typeof bonds[who] !== 'object') bonds[who] = { 好感度: 0 };
          bonds[who]['好感度'] = Math.round((Number(h.czUn(bonds[who]['好感度'], 0)) || 0) + delta);
        });
      }
      return true;
    }
  });

  _schemaAdapters.set('generic_rpg', {
    id: 'generic_rpg',
    getContext(s, h) {
      const w = (s && (s.world || s.World)) || {};
      const hero = (s && (s.player || s.hero || s.Player || s.Hero)) || {};
      return {
        district: String(h.czUn(w.region || w.district || w.zone, '')),
        location: String(h.czUn(w.location || w.place, '')),
        time: String(h.czUn(w.time || w.timeOfDay, '')),
        date: String(h.czUn(w.date || w.day, '')),
        heroName: String(h.czUn(hero.name, '') || h.getUserName(s)),
        stat: s
      };
    },
    getHero(s, h) {
      const hero = (s && (s.player || s.hero || s.Player || s.Hero)) || {};
      return {
        name: String(h.czUn(hero.name, '') || h.getUserName(s)),
        rank: String(h.czUn(hero.rank || hero.level || hero.tier, '')),
        currency: Number(h.czUn(hero.gold != null ? hero.gold : hero.currency, 0)) || 0,
        san: Number(h.czUn(hero.sanity != null ? hero.sanity : (hero.mp != null ? hero.mp : 100), 100)) || 0,
        crystals: Number(h.czUn(hero.crystals != null ? hero.crystals : hero.gems, 0)) || 0
      };
    },
    getEconomy(s, h) {
      const hero = (s && (s.player || s.hero || s.Player || s.Hero)) || {};
      return {
        currency: Number(h.czUn(hero.gold != null ? hero.gold : hero.currency, 0)) || 0,
        crystals: Number(h.czUn(hero.crystals != null ? hero.crystals : hero.gems, 0)) || 0
      };
    },
    readSlot(s, gid) {
      const mg = s && (s.minigames || s.slots);
      return (gid && mg && typeof mg === 'object' && mg[gid]) ? JSON.parse(JSON.stringify(mg[gid])) : null;
    },
    ensureSlot(sd, gid, h) {
      return h.ensureNamespace(sd, ['minigames', gid], {});
    },
    getRoster(s) {
      const set = new Set();
      const party = s && (s.party || s.companions || s.roster);
      if (Array.isArray(party)) party.forEach(p => { const n = typeof p === 'string' ? p : (p && p.name); if (n) set.add(String(n)); });
      else if (party && typeof party === 'object') Object.keys(party).forEach(k => set.add(k));
      const rel = s && (s.relationships || s.bonds);
      if (rel && typeof rel === 'object') Object.keys(rel).forEach(k => set.add(k));
      return Array.from(set);
    },
    grantReward(sd, sp, h) {
      const heroKey = sd.player ? 'player' : (sd.hero ? 'hero' : 'player');
      const hero = h.ensureNamespace(sd, [heroKey], {});
      if (typeof sp.currency === 'number' && Number.isFinite(sp.currency) && sp.currency !== 0) {
        const ck = hero.currency != null ? 'currency' : 'gold';
        hero[ck] = Math.max(0, Math.round((Number(h.czUn(hero[ck], 0)) || 0) + sp.currency));
      }
      if (typeof sp.san === 'number' && Number.isFinite(sp.san) && sp.san !== 0) {
        const sk = hero.sanity != null ? 'sanity' : 'san';
        hero[sk] = Math.max(0, Math.min(100, Math.round((Number(h.czUn(hero[sk], 100)) || 0) + sp.san)));
      }
      if (typeof sp.crystals === 'number' && Number.isFinite(sp.crystals) && sp.crystals !== 0) {
        hero.crystals = Math.max(0, Math.round((Number(h.czUn(hero.crystals, 0)) || 0) + sp.crystals));
      }
      if (Array.isArray(sp.items) && sp.items.length) {
        const bag = h.ensureNamespace(sd, ['inventory'], {});
        sp.items.forEach(it => {
          if (!it || !it.name) return;
          const nm = String(it.name).trim();
          const qty = Math.max(1, Math.round(Number(it.qty || it.count || 1) || 1));
          if (bag[nm] && typeof bag[nm] === 'object') {
            bag[nm].qty = (Number(h.czUn(bag[nm].qty != null ? bag[nm].qty : bag[nm].count, 0)) || 0) + qty;
          } else {
            bag[nm] = { category: it.category || 'misc', qty, quality: it.quality || 'common', effect: it.effect || '' };
          }
        });
      }
      if (sp.bond && typeof sp.bond === 'object') {
        const bonds = h.ensureNamespace(sd, ['relationships'], {});
        Object.keys(sp.bond).forEach(who => {
          const delta = Number(sp.bond[who]);
          if (!who || !Number.isFinite(delta) || delta === 0) return;
          if (!bonds[who] || typeof bonds[who] !== 'object') bonds[who] = { affinity: 0 };
          bonds[who].affinity = Math.round((Number(h.czUn(bonds[who].affinity, 0)) || 0) + delta);
        });
      }
      return true;
    }
  });

  function getActiveAdapter() {
    return _schemaAdapters.get(_activeSchemaId) || _schemaAdapters.get('noah_chord');
  }

  const bridgeApi = {
    registerSchemaAdapter(id, adapter) {
      const aid = String(id || '').trim();
      if (!aid || !adapter || typeof adapter !== 'object') return false;
      _schemaAdapters.set(aid, Object.assign({ id: aid }, adapter));
      return true;
    },
    unregisterSchemaAdapter(id) {
      const aid = String(id || '').trim();
      if (!aid || aid === 'noah_chord' || aid === 'generic_rpg') return false;
      const ok = _schemaAdapters.delete(aid);
      if (ok && _activeSchemaId === aid) _activeSchemaId = 'noah_chord';
      return ok;
    },
    setActiveSchemaAdapter(id) {
      const aid = String(id || '').trim();
      if (!_schemaAdapters.has(aid)) return false;
      _activeSchemaId = aid;
      eventsApi.emit('bridge:schema-changed', { id: aid });
      return true;
    },
    getActiveSchemaAdapter() { return _activeSchemaId; },
    listSchemaAdapters() { return Array.from(_schemaAdapters.keys()); },
    context: {
      get() {
        const s = getStatAny('latest') || {};
        const ad = getActiveAdapter();
        return (ad && typeof ad.getContext === 'function')
          ? ad.getContext(s, _adapterHelpers)
          : _schemaAdapters.get('noah_chord').getContext(s, _adapterHelpers);
      }
    },
    getHero() {
      const s = getStatAny('latest') || {};
      const ad = getActiveAdapter();
      return (ad && typeof ad.getHero === 'function')
        ? ad.getHero(s, _adapterHelpers)
        : _schemaAdapters.get('noah_chord').getHero(s, _adapterHelpers);
    },
    getRoster() {
      const s = getStatAny('latest') || {};
      const ad = getActiveAdapter();
      return (ad && typeof ad.getRoster === 'function')
        ? ad.getRoster(s, _adapterHelpers)
        : _schemaAdapters.get('noah_chord').getRoster(s, _adapterHelpers);
    },
    slot: {
      read(gameId) {
        const gid = String(gameId || '').trim();
        const s = getStatAny('latest') || {};
        const ad = getActiveAdapter();
        return (ad && typeof ad.readSlot === 'function')
          ? ad.readSlot(s, gid, _adapterHelpers)
          : _schemaAdapters.get('noah_chord').readSlot(s, gid, _adapterHelpers);
      },
      commit(gameId, mutator, opts) {
        const gid = String(gameId || '').trim();
        if (!gid || typeof mutator !== 'function') return Promise.resolve({ ok: false, reason: 'invalid_slot' });
        const ad = getActiveAdapter();
        return commitMvu((sd, beforeSd) => {
          const box = (ad && typeof ad.ensureSlot === 'function')
            ? ad.ensureSlot(sd, gid, _adapterHelpers)
            : _schemaAdapters.get('noah_chord').ensureSlot(sd, gid, _adapterHelpers);
          return mutator(box, sd, beforeSd);
        }, Object.assign({ source: 'slot:' + gid }, opts || {}));
      }
    },
    economy: {
      get() {
        const s = getStatAny('latest') || {};
        const ad = getActiveAdapter();
        return (ad && typeof ad.getEconomy === 'function')
          ? ad.getEconomy(s, _adapterHelpers)
          : _schemaAdapters.get('noah_chord').getEconomy(s, _adapterHelpers);
      }
    },
    reward: {
      grant(spec) {
        const sp = spec || {};
        const ad = getActiveAdapter();
        return commitMvu(sd => {
          if (ad && typeof ad.grantReward === 'function') return ad.grantReward(sd, sp, _adapterHelpers);
          return _schemaAdapters.get('noah_chord').grantReward(sd, sp, _adapterHelpers);
        }, { source: sp.source || 'bridge.reward', chatToken: sp.chatToken, sendText: sp.sendText, dedupeKey: sp.dedupeKey });
      }
    },
    report(text, opts) {
      const o = opts || {};
      const t = String(text || '').trim();
      if (!t) return false;
      if (o.mode === 'replace') {
        const ta = doc.getElementById('send_textarea');
        if (ta) {
          ta.value = t;
          try { ta.dispatchEvent(new Event('input', { bubbles: true })); ta.focus(); } catch (e) {}
          return true;
        }
      }
      return fillInput(t, o.dedupeKey);
    }
  };
  bridgeApi.getContext = bridgeApi.context.get;
  bridgeApi.grantReward = bridgeApi.reward.grant;
  bridgeApi.fillReport = bridgeApi.report;

  // ===== 6. host.assets：全局资源基址管理器 =====
  const _assetsCfg = {
    cdnBase: '',
    diffLocalBase: ''
  };
  function encodeRelPath(rel) {
    return String(rel || '').replace(/^\/+/, '').split('/').map(seg => {
      if (!seg) return '';
      try { return encodeURIComponent(decodeURIComponent(seg)); } catch (e) { return encodeURIComponent(seg); }
    }).filter(Boolean).join('/');
  }
  const assetsApi = {
    cache: assetCache,
    setBase(opts) {
      if (!opts || typeof opts !== 'object') return assetsApi.getBase();
      if (typeof opts.cdnBase === 'string' && opts.cdnBase.trim()) _assetsCfg.cdnBase = opts.cdnBase.trim().replace(/\/+$/, '');
      if (typeof opts.diffLocalBase === 'string' && opts.diffLocalBase.trim()) {
        _assetsCfg.diffLocalBase = opts.diffLocalBase.trim().replace(/\/+$/, '');
        if (assetCache && typeof assetCache.setCustomBase === 'function') assetCache.setCustomBase(_assetsCfg.diffLocalBase);
      }
      return assetsApi.getBase();
    },
    getBase() {
      const primary = ((assetCache && typeof assetCache.getPrimaryBase === 'function') ? assetCache.getPrimaryBase() : GH_DIFF_DEFAULT).replace(/\/+$/, '');
      return {
        cdnBase: _assetsCfg.cdnBase || primary,
        diffLocalBase: _assetsCfg.diffLocalBase || (getCustomDiffRoot() || primary).replace(/\/+$/, '')
      };
    },
    url(relPath, opts) {
      const raw = String(relPath || '').trim();
      if (!raw) return '';
      if (/^(https?:\/\/|data:|blob:|\/)/i.test(raw)) return raw;
      const bases = assetsApi.getBase();
      const base = (opts && opts.type === 'diff') ? bases.diffLocalBase : bases.cdnBase;
      const cleanBase = String(base || '').replace(/\/+$/, '');
      const enc = encodeRelPath(raw);
      return cleanBase ? (cleanBase + '/' + enc) : enc;
    },
    diffUrls(relPath) {
      const raw = String(relPath || '').trim();
      if (!raw) return [];
      if (/^(https?:\/\/|data:|blob:|\/)/i.test(raw)) return [raw];
      if (/^maps\//i.test(raw)) {
        const mappedList = buildMapUrls(raw);
        if (mappedList.length) {
          const customLocal = _assetsCfg.diffLocalBase
            ? resolveMapRelCandidates(raw).map(r => _assetsCfg.diffLocalBase + '/' + r)
            : [];
          return Array.from(new Set(customLocal.concat(mappedList).filter(Boolean)));
        }
      }
      const enc = encodeRelPath(raw);
      const ordered = (assetCache && typeof assetCache.getOrderedUrls === 'function')
        ? assetCache.getOrderedUrls(enc)
        : GH_DIFF_MIRRORS.map(r => r + enc);
      const customLocal = _assetsCfg.diffLocalBase ? [_assetsCfg.diffLocalBase + '/' + enc] : [];
      return Array.from(new Set(customLocal.concat(ordered).filter(Boolean)));
    },
    bindImgFallback(imgEl, urls, onFail) {
      if (!imgEl) return false;
      const list = (Array.isArray(urls) ? urls : [urls]).map(u => String(u || '').trim()).filter(Boolean);
      if (!list.length) { if (typeof onFail === 'function') { try { onFail(imgEl); } catch (e) {} } return false; }
      if (assetCache && typeof assetCache.attachImg === 'function') {
        assetCache.attachImg(imgEl, 'url:' + list[0], {
          urls: list,
          onFail: () => { if (typeof onFail === 'function') { try { onFail(imgEl); } catch (e) {} } }
        });
        return true;
      }
      let idx = 0;
      const onErr = () => {
        idx += 1;
        if (idx < list.length) imgEl.src = list[idx];
        else { imgEl.removeEventListener('error', onErr); if (typeof onFail === 'function') { try { onFail(imgEl); } catch (e) {} } }
      };
      imgEl.addEventListener('error', onErr);
      imgEl.src = list[0];
      return true;
    },
    HERO_AVATAR_KEY: USER_AV_KEY,
    NPC_AVATAR_KEY: NPC_AV_KEY,
    isSafeRasterAvatarUrl,
    normCharKey,
    isBuiltinChar,
    getNpcAvatar,
    setNpcAvatar,
    clearNpcAvatar,
    listNpcAvatars,
    getNpcAvatarVersion,
    compressAvatarFile,
    mapAlias: MAP_NAME_ALIAS,
    mapUrl: (dist) => (buildMapUrls(dist)[0] || ''),
    mapUrls: buildMapUrls,
    getHeroAvatar(sd) {
      return getUserAvatarUrl(sd || getStatAny() || _lastChordStat);
    },
    setHeroAvatar(url) {
      return setHeroAvatarShared(url);
    },
    clearHeroAvatar() {
      return clearHeroAvatarShared();
    },
    getDiffBase() {
      return {
        raw: (() => { try { return (P.localStorage.getItem('chord_diff_base') || '').trim(); } catch (e) { return ''; } })(),
        custom: getCustomDiffRoot(),
        effective: getEffectiveDiffRoot(false),
        defaultBase: GH_DIFF_DEFAULT,
        state: CUSTOM_ROOT_STATE,
        version: DIFF_BASE_VER
      };
    },
    setDiffBase(url) {
      const raw = String(url || '').trim();
      const clean = sanitizeDiffBase(raw);
      if (raw && !clean) return { ok: false, code: 'DIFF_BASE_INVALID_URL', reason: 'invalid_mirror_url', effective: getEffectiveDiffRoot(false) };
      try {
        if (clean) P.localStorage.setItem('chord_diff_base', clean);
        else P.localStorage.removeItem('chord_diff_base');
      } catch (err) {
        if (typeof console !== 'undefined' && console.warn) console.warn('[ChordAssets] setDiffBase storage:', err);
      }
      DIFF_BASE_VER += 1;
      _assetsCfg.diffLocalBase = (clean || GH_DIFF_DEFAULT).replace(/\/+$/, '');
      refreshDiffManifest(true);
      try {
        const EvCtor = P.CustomEvent || (typeof CustomEvent === 'function' ? CustomEvent : null);
        if (EvCtor && typeof P.dispatchEvent === 'function') {
          P.dispatchEvent(new EvCtor('nj:diff-base-updated', { detail: { url: clean, version: DIFF_BASE_VER, source: 'setDiffBase' } }));
        }
      } catch (err) {
        if (typeof console !== 'undefined' && console.warn) console.warn('[ChordAssets] setDiffBase event:', err);
      }
      return { ok: true, custom: clean, effective: getEffectiveDiffRoot(false), version: DIFF_BASE_VER };
    },
    resetDiffBase() {
      return assetsApi.setDiffBase('');
    }
  };

  // ===== 7. host.ui：纯增量公共 UI 原语（FAB 视口夹紧/防撞 + 顶层弹窗隔离） =====
  const HOST_UI_CSS_ID = 'chord-host-ui-css';
  const OVERLAY_RESET_CLASS = 'nj-host-overlay-reset';
  const _fabRegistry = new Map();
  function ensureOverlayResetCss() {
    try {
      if (!doc || !doc.head) return false;
      let st = doc.getElementById(HOST_UI_CSS_ID);
      if (!st) {
        st = doc.createElement('style');
        st.id = HOST_UI_CSS_ID;
        doc.head.appendChild(st);
      }
      st.textContent = '.' + OVERLAY_RESET_CLASS + ' { text-shadow: none; }';
      return true;
    } catch (e) { return false; }
  }
  ensureOverlayResetCss();
  function clampFabPos(x, y, w, h, opts) {
    const margin = Math.max(0, Number(opts && opts.margin != null ? opts.margin : 8) || 8);
    const vw = Number((P && P.innerWidth) || (doc && doc.documentElement && doc.documentElement.clientWidth) || 390);
    const vh = Number((P && P.innerHeight) || (doc && doc.documentElement && doc.documentElement.clientHeight) || 844);
    const fw = Math.max(24, Number(w) || 44);
    const fh = Math.max(24, Number(h) || 44);
    const maxX = Math.max(margin, vw - fw - margin);
    const maxY = Math.max(margin, vh - fh - margin);
    const cx = Math.min(maxX, Math.max(margin, Number.isFinite(Number(x)) ? Number(x) : maxX));
    const cy = Math.min(maxY, Math.max(margin, Number.isFinite(Number(y)) ? Number(y) : maxY));
    return { x: Math.round(cx), y: Math.round(cy), vw, vh };
  }
  function _rectsOverlap(a, b, gap) {
    return !(a.x + a.w + gap <= b.x || b.x + b.w + gap <= a.x || a.y + a.h + gap <= b.y || b.y + b.h + gap <= a.y);
  }
  function resolveFabCollision(id, rect, opts) {
    const gap = Math.max(0, Number(opts && opts.gap != null ? opts.gap : 8) || 8);
    const margin = Math.max(0, Number(opts && opts.margin != null ? opts.margin : 8) || 8);
    const w = Math.max(24, Number(rect && rect.w) || 44);
    const h = Math.max(24, Number(rect && rect.h) || 44);
    let cur = clampFabPos(rect && rect.x, rect && rect.y, w, h, { margin });
    const others = [];
    _fabRegistry.forEach((entry, fid) => {
      if (fid === id || !entry || !entry.el) return;
      try {
        if (entry.el.isConnected === false) return;
        const st = entry.el.style;
        if (st && (st.display === 'none' || st.visibility === 'hidden')) return;
        const r = typeof entry.getRect === 'function' ? entry.getRect() : null;
        if (r && r.w > 0 && r.h > 0) others.push(r);
      } catch (e) {}
    });
    const collides = (x, y) => others.some(o => _rectsOverlap({ x, y, w, h }, o, gap));
    if (!others.length || !collides(cur.x, cur.y)) return { x: cur.x, y: cur.y };
    const step = h + gap;
    for (let k = 1; k <= 8; k++) {
      const up = clampFabPos(cur.x, cur.y - step * k, w, h, { margin });
      if (!collides(up.x, up.y)) return { x: up.x, y: up.y };
      const dn = clampFabPos(cur.x, cur.y + step * k, w, h, { margin });
      if (!collides(dn.x, dn.y)) return { x: dn.x, y: dn.y };
    }
    const left = clampFabPos(cur.x - (w + gap), cur.y, w, h, { margin });
    if (!collides(left.x, left.y)) return { x: left.x, y: left.y };
    return { x: cur.x, y: cur.y };
  }
  function makeDraggableFab(el, opts) {
    if (!el) return null;
    const cfg = (opts && typeof opts === 'object') ? opts : {};
    const id = String(cfg.id || el.id || ('fab_' + Math.random().toString(36).slice(2, 8))).trim();
    const margin = Math.max(0, Number(cfg.margin != null ? cfg.margin : 8) || 8);
    const gap = Math.max(0, Number(cfg.gap != null ? cfg.gap : 8) || 8);
    const threshold = Math.max(2, Number(cfg.dragThreshold != null ? cfg.dragThreshold : 5) || 5);
    const storageKey = typeof cfg.storageKey === 'string' ? cfg.storageKey.trim() : '';
    const getSize = () => {
      try {
        const r = typeof el.getBoundingClientRect === 'function' ? el.getBoundingClientRect() : null;
        if (r && r.width > 0 && r.height > 0) return { w: r.width, h: r.height };
      } catch (e) {}
      return { w: Number(cfg.width) || 44, h: Number(cfg.height) || 44 };
    };
    let pos = { x: 0, y: 0 };
    const applyPos = (x, y, persist) => {
      const sz = getSize();
      const safe = resolveFabCollision(id, { x, y, w: sz.w, h: sz.h }, { margin, gap });
      pos = { x: safe.x, y: safe.y };
      try {
        el.style.position = 'fixed';
        el.style.left = safe.x + 'px';
        el.style.top = safe.y + 'px';
        el.style.right = 'auto';
        el.style.bottom = 'auto';
      } catch (e) {}
      if (persist && storageKey) {
        try { P.localStorage.setItem(storageKey, JSON.stringify(pos)); } catch (e) {}
      }
      if (typeof cfg.onMove === 'function') { try { cfg.onMove(pos); } catch (e) {} }
      return pos;
    };
    let initX = cfg.defaultPos && cfg.defaultPos.x != null ? cfg.defaultPos.x : null;
    let initY = cfg.defaultPos && cfg.defaultPos.y != null ? cfg.defaultPos.y : null;
    if (storageKey) {
      try {
        const saved = JSON.parse(P.localStorage.getItem(storageKey) || 'null');
        if (saved && Number.isFinite(Number(saved.x)) && Number.isFinite(Number(saved.y))) {
          initX = Number(saved.x);
          initY = Number(saved.y);
        }
      } catch (e) {}
    }
    if (initX == null || initY == null) {
      const sz = getSize();
      const c = clampFabPos(null, null, sz.w, sz.h, { margin });
      if (initX == null) initX = c.x;
      if (initY == null) initY = c.y;
    }
    const fabEntry = {
      id,
      el,
      getRect: () => {
        const sz = getSize();
        return { x: pos.x, y: pos.y, w: sz.w, h: sz.h };
      },
      destroy: null
    };
    _fabRegistry.set(id, fabEntry);
    applyPos(initX, initY, false);
    let dragging = false, moved = false, activePid = null, startX = 0, startY = 0, baseX = 0, baseY = 0;
    const onDown = (e) => {
      if (dragging) return;
      if (e && e.button != null && e.button !== 0) return;
      dragging = true; moved = false;
      activePid = (e && e.pointerId != null) ? e.pointerId : null;
      startX = e.clientX || 0; startY = e.clientY || 0;
      baseX = pos.x; baseY = pos.y;
      try { if (typeof el.setPointerCapture === 'function' && activePid != null) el.setPointerCapture(activePid); } catch (err) {}
    };
    const onMove = (e) => {
      if (!dragging) return;
      if (activePid != null && e && e.pointerId != null && e.pointerId !== activePid) return;
      const dx = (e.clientX || 0) - startX;
      const dy = (e.clientY || 0) - startY;
      if (!moved && Math.hypot(dx, dy) >= threshold) moved = true;
      if (!moved) return;
      const sz = getSize();
      const clamped = clampFabPos(baseX + dx, baseY + dy, sz.w, sz.h, { margin });
      pos = { x: clamped.x, y: clamped.y };
      try { el.style.left = pos.x + 'px'; el.style.top = pos.y + 'px'; } catch (err) {}
    };
    const finishDrag = (e, cancelled) => {
      if (!dragging) return;
      if (activePid != null && e && e.pointerId != null && e.pointerId !== activePid) return;
      const pid = activePid;
      dragging = false;
      activePid = null;
      try { if (typeof el.releasePointerCapture === 'function' && pid != null) el.releasePointerCapture(pid); } catch (err) {}
      if (cancelled) {
        if (moved) applyPos(baseX, baseY, false);
        return;
      }
      if (moved) applyPos(pos.x, pos.y, true);
      else if (typeof cfg.onClick === 'function') { try { cfg.onClick(e); } catch (err) {} }
    };
    const onUp = (e) => finishDrag(e, false);
    const onCancel = (e) => finishDrag(e, true);
    const onResize = () => applyPos(pos.x, pos.y, false);
    try {
      el.addEventListener('pointerdown', onDown);
      el.addEventListener('pointermove', onMove);
      el.addEventListener('pointerup', onUp);
      el.addEventListener('pointercancel', onCancel);
      if (P && typeof P.addEventListener === 'function') P.addEventListener('resize', onResize);
    } catch (e) {}
    const destroy = () => {
      _fabRegistry.delete(id);
      try {
        el.removeEventListener('pointerdown', onDown);
        el.removeEventListener('pointermove', onMove);
        el.removeEventListener('pointerup', onUp);
        el.removeEventListener('pointercancel', onCancel);
        if (P && typeof P.removeEventListener === 'function') P.removeEventListener('resize', onResize);
      } catch (e) {}
    };
    fabEntry.destroy = destroy;
    return {
      id,
      getPos: () => ({ x: pos.x, y: pos.y }),
      setPos: (x, y, persist) => applyPos(x, y, !!persist),
      clamp: () => applyPos(pos.x, pos.y, false),
      destroy
    };
  }
  const uiApi = {
    OVERLAY_RESET_CLASS,
    ensureOverlayResetCss,
    clampFabPos,
    resolveFabCollision,
    makeDraggableFab,
    listFabs() { return Array.from(_fabRegistry.keys()); }
  };

  function registerV1Guard(id, fn) {
    if (!id || typeof fn !== 'function') return false;
    const idx = host._guards.findIndex(x => x.id === id);
    if (idx >= 0) host._guards[idx] = { id, fn }; else host._guards.push({ id, fn });
    return true;
  }
  function registerV1Fold(id, matcher, stubText) {
    if (!id || !matcher) return false;
    const item = { id, matcher, stubText: String(stubText || '[旧楼层组件已收起]') };
    const idx = host._folds.findIndex(x => x.id === id);
    if (idx >= 0) host._folds[idx] = item; else host._folds.push(item);
    return true;
  }
  function registerV1CampWidget(id, spec) {
    if (!id || !spec || typeof spec.render !== 'function') return false;
    const item = Object.assign({ tab: 'camp', col: 'right', order: 100 }, spec, { id });
    const idx = host._campWidgets.findIndex(x => x.id === id);
    if (idx >= 0) host._campWidgets[idx] = item; else host._campWidgets.push(item);
    return true;
  }
  function registerV1Migration(ver, fn) {
    if (!ver || typeof fn !== 'function') return false;
    const v = String(ver);
    const idx = host._migrations.findIndex(x => x.ver === v);
    if (idx >= 0) host._migrations[idx] = { ver: v, fn }; else host._migrations.push({ ver: v, fn });
    return true;
  }

  const _gmPresets = new Map();
  const pendingGm = Array.isArray(host._pendingGm) ? host._pendingGm.splice(0) : [];
  function matchGmZone(rule, ctx) {
    if (!rule) return true;
    if (typeof rule === 'function') {
      try { return !!rule(ctx || {}); } catch (e) { return false; }
    }
    const z = String((ctx && (ctx.zone || ctx.district || ctx.area)) || '').trim();
    if (!z) return false;
    if (rule instanceof RegExp) return rule.test(z);
    if (Array.isArray(rule)) {
      return rule.some(r => {
        const s = String(r || '').trim();
        return s && (z.indexOf(s) >= 0 || s.indexOf(z) >= 0);
      });
    }
    const s = String(rule || '').trim();
    return !!(s && (z.indexOf(s) >= 0 || s.indexOf(z) >= 0));
  }
  const gmApi = {
    registerPreset(def) {
      if (!def || typeof def !== 'object') return false;
      const id = String(def.id || '').trim();
      if (!id) return false;
      const item = Object.assign({
        id,
        label: id,
        icon: '',
        zone: '',
        order: 100,
        primary: false,
        dedupeKey: '',
        closeOnClick: true,
        description: '',
        buildPrompt: null,
        onClick: null
      }, def, { id });
      _gmPresets.set(id, item);
      eventsApi.emit('gm:preset-registered', { id, zone: item.zone });
      return true;
    },
    unregisterPreset(id) {
      const k = String(id || '').trim();
      if (!k || !_gmPresets.has(k)) return false;
      _gmPresets.delete(k);
      eventsApi.emit('gm:preset-unregistered', { id: k });
      return true;
    },
    getPreset(id) {
      const k = String(id || '').trim();
      return (k && _gmPresets.has(k)) ? _gmPresets.get(k) : null;
    },
    listPresets(ctx) {
      const out = [];
      _gmPresets.forEach(def => {
        if (matchGmZone(def.zone, ctx)) out.push(def);
      });
      out.sort((a, b) => (Number(a.order) || 100) - (Number(b.order) || 100));
      return out;
    },
    buildPrompt(id, ctx) {
      const def = gmApi.getPreset(id);
      if (!def) return '';
      if (typeof def.buildPrompt === 'function') {
        try { return String(def.buildPrompt(ctx || {}) || '').trim(); }
        catch (e) { recordErr('gm.buildPrompt', id, e); return ''; }
      }
      return typeof def.buildPrompt === 'string' ? def.buildPrompt.trim() : '';
    },
    clear() {
      _gmPresets.clear();
    }
  };
  pendingGm.forEach(def => { try { gmApi.registerPreset(def); } catch (e) {} });

  const _regionModules = new Map();
  function _matchRegionRec(rec, dist, loc, inCorridor, sd) {
    if (!rec) return false;
    if (typeof rec.matchDistrict === 'function') {
      try { return !!rec.matchDistrict({ region: rec.key, district: dist, location: loc, inCorridor, stat: sd, host: P.ChordHost || host }); }
      catch (e) { recordErr('region.matchDistrict', rec.key, e); return false; }
    }
    if (rec.matchDistrict instanceof RegExp) return !inCorridor && rec.matchDistrict.test(dist);
    if (typeof rec.matchDistrict === 'string' && rec.matchDistrict.trim()) {
      return !inCorridor && dist.indexOf(rec.matchDistrict.trim()) >= 0;
    }
    return !inCorridor && dist.indexOf(rec.key) >= 0;
  }
  function _syncRegionEnterLeave(sd) {
    const s = sd || getStatAny() || {};
    const w = s['世界'] || {};
    const cr = s['回廊'] || {};
    const dist = String(czUn(w['当前大区'], ''));
    const loc = String(czUn(w['具体地点'], ''));
    const crType = String(czUn(cr['类型'], '无'));
    const inCorridor = crType === '心象' || crType === '残界' || /虚回廊|回廊剧目|心象|残界/.test(dist);
    const ctx = { district: dist, location: loc, inCorridor, stat: s, host: P.ChordHost || host };
    _regionModules.forEach(rec => {
      if (!rec || (!rec.onEnter && !rec.onLeave)) return;
      const active = _matchRegionRec(rec, dist, loc, inCorridor, s);
      if (active && !rec.entered) {
        rec.entered = true;
        if (typeof rec.onEnter === 'function') {
          try { rec.onEnter(Object.assign({ region: rec.key }, ctx)); }
          catch (e) { recordErr('region.onEnter', rec.key, e); }
        }
      } else if (!active && rec.entered) {
        rec.entered = false;
        if (typeof rec.onLeave === 'function') {
          try { rec.onLeave(Object.assign({ region: rec.key }, ctx)); }
          catch (e) { recordErr('region.onLeave', rec.key, e); }
        }
      }
    });
  }

  Object.assign(host, {
    version: '3.0',
    ready: true,
    _q: [],
    _inCommit: false,
    _pendingGuardian: pendingGuardian,
    _pendingCamp: pendingCamp,
    _pendingBattle: pendingBattle,
    _pendingPhone: pendingPhone,
    _pendingWorldAlive: pendingWorldAlive,
    _pendingArchiver: pendingArchiver,
    _pendingRoll: pendingRoll,
    registerGuard: registerV1Guard,
    registerFoldTarget: registerV1Fold,
    registerCampWidget: registerV1CampWidget,
    registerMigration: registerV1Migration,
    use(fn) {
      if (typeof fn !== 'function') return;
      try { fn(host); } catch (e) { recordErr('host.use', fn.name || 'anon', e); }
    },
    events: eventsApi,
    theme: themeApi,
    tags: tagsApi,
    guardian: guardianProxy,
    camp: campProxy,
    battle: battleProxy,
    phone: phoneProxy,
    worldAlive: worldAliveProxy,
    archiver: archiverProxy,
    roll: rollProxy,
    gm: gmApi,
    lifecycle: lifecycleApi,
    mvu: mvuApi,
    modal: modalApi,
    launcher: launcherApi,
    bridge: bridgeApi,
    assets: assetsApi,
    ui: uiApi,
    isOwnCard: isCurrentCardOwned,
    dom: { removeAllById: (id, targetDoc) => removeAllById(targetDoc || doc, id) },
    syncRegions: _syncRegionEnterLeave,
    diag() {
      return {
        version: host.version,
        ready: !!host.ready,
        chatEpoch: _chatEpoch,
        schemaAdapter: _activeSchemaId,
        schemaAdapters: Array.from(_schemaAdapters.keys()),
        regionModules: Array.from(_regionModules.keys()),
        events: eventsApi.listEvents(),
        themes: Array.from(_themes.keys()),
        tags: Array.from(_tagRenderers.keys()),
        launchers: Array.from(_launchers.keys()),
        scopes: Array.from(_scopes.keys()),
        modals: _modalStack.map(m => m.id),
        guardianHooks: (host.guardian && typeof host.guardian.listHooks === 'function') ? host.guardian.listHooks() : [],
        archiverExtractors: (host.archiver && typeof host.archiver.listExtractors === 'function') ? host.archiver.listExtractors() : [],
        rollLinkages: (host.roll && typeof host.roll.listLinkages === 'function') ? host.roll.listLinkages() : [],
        gmPresets: Array.from(_gmPresets.keys()),
        assetsBase: assetsApi.getBase(),
        recentErrors: _errors.slice()
      };
    },
    getStat: getStatAny,
    getCharDistrict,
    registerCharDistrict(name, dist) {
      if (name && dist) _charDistExt[String(name).trim()] = String(dist).trim();
    },
    fillInput,
    scheduleRefresh(all) { schedule(!!all); },
    listRegionModules() { return Array.from(_regionModules.keys()); },
    registerRegionModule(regionName, mod) {
      if (!mod || typeof mod !== 'object') return false;
      const key = String(regionName || mod.id || '').trim();
      if (!key) return false;
      if (_regionModules.has(key)) host.unregisterRegionModule(key);
      const baseId = String(mod.id || key).trim();
      const rec = {
        key, baseId, themeId: '', tagIds: [], campSections: [], guardianIds: [],
        phoneAppIds: [], phoneCardIds: [], phoneMwIds: [], phoneBones: [],
        mapDistricts: [], battlePacks: [], launcherIds: [],
        waRegions: [], waWaves: [], waRipples: [], waWarnings: [],
        archiverIds: [], rollLinkages: [], rollSkins: [], gmPresetIds: [], chars: [],
        matchDistrict: mod.matchDistrict || null,
        onEnter: typeof mod.onEnter === 'function' ? mod.onEnter : null,
        onLeave: typeof mod.onLeave === 'function' ? mod.onLeave : null,
        entered: false
      };
      if (mod.theme) {
        const tid = String(mod.theme.id || baseId).trim();
        themeApi.registerTheme(key, Object.assign({ id: tid, mount: mod.mount, unmount: mod.unmount }, mod.theme));
        rec.themeId = tid;
      }
      if (Array.isArray(mod.tags)) {
        mod.tags.forEach(t => {
          if (t && t.tag) {
            const rid = String(t.id || ('tag_' + String(t.tag).trim().toLowerCase())).trim();
            tagsApi.registerTagRenderer(t.tag, t);
            rec.tagIds.push(rid);
          }
        });
      } else if (mod.tags && typeof mod.tags === 'object') {
        Object.keys(mod.tags).forEach(tk => {
          const cfg = mod.tags[tk];
          const rid = String((cfg && cfg.id) || ('tag_' + String(tk).trim().toLowerCase())).trim();
          tagsApi.registerTagRenderer(tk, cfg);
          rec.tagIds.push(rid);
        });
      }
      if (mod.camp && typeof mod.camp === 'object') {
        if (mod.camp.district) host.camp.registerDistrict(key, mod.camp.district);
        if (Array.isArray(mod.camp.tiers)) host.camp.registerDistrictTiers(key, mod.camp.tiers);
        if (mod.camp.mapDistrict != null) {
          if (host.camp && typeof host.camp.registerMapDistrict === 'function') host.camp.registerMapDistrict(key, mod.camp.mapDistrict);
          else pendingCamp.push(['registerMapDistrict', [key, mod.camp.mapDistrict]]);
          rec.mapDistricts.push(key);
        }
        if (Array.isArray(mod.camp.sections)) {
          mod.camp.sections.forEach(s => {
            if (s && s.tab) {
              host.camp.registerSection(s.tab, s);
              if (s.id) rec.campSections.push([s.tab, s.id]);
            }
          });
        }
      }
      if (mod.mapDistrict != null && rec.mapDistricts.indexOf(key) < 0) {
        if (host.camp && typeof host.camp.registerMapDistrict === 'function') host.camp.registerMapDistrict(key, mod.mapDistrict);
        else pendingCamp.push(['registerMapDistrict', [key, mod.mapDistrict]]);
        rec.mapDistricts.push(key);
      }
      if (Array.isArray(mod.guardian)) {
        mod.guardian.forEach(g => {
          if (g && g.id && typeof g.fn === 'function') {
            host.guardian.registerStatHook(g.id, g.fn, g);
            rec.guardianIds.push(g.id);
          }
        });
      } else if (mod.guardian && typeof mod.guardian.fn === 'function') {
        const gid = mod.guardian.id || (baseId + '_guard');
        host.guardian.registerStatHook(gid, mod.guardian.fn, mod.guardian);
        rec.guardianIds.push(gid);
      }
      if (mod.battle && typeof mod.battle === 'object') {
        if (mod.battle.districtRule) host.battle.registerDistrictRule(key, mod.battle.districtRule);
        if (Array.isArray(mod.battle.terrains)) {
          mod.battle.terrains.forEach(t => { if (t && t.name) host.battle.registerTerrain(t.name, t); });
        }
        if (Array.isArray(mod.battle.hooks)) {
          mod.battle.hooks.forEach(hk => { if (hk && hk.id && typeof hk.fn === 'function') host.battle.registerHook(hk.id, hk.fn); });
        }
      }
      const rawBattlePacks = [];
      if (mod.battlePack != null) {
        if (Array.isArray(mod.battlePack)) rawBattlePacks.push(...mod.battlePack);
        else rawBattlePacks.push(mod.battlePack);
      }
      if (mod.battle && mod.battle.pack != null) {
        if (Array.isArray(mod.battle.pack)) rawBattlePacks.push(...mod.battle.pack);
        else rawBattlePacks.push(mod.battle.pack);
      }
      rawBattlePacks.forEach(bp => {
        if (!bp) return;
        const pid = (typeof bp === 'string') ? bp.trim() : String((bp && bp.id) || '').trim();
        if (!pid) return;
        if (typeof bp === 'object' && bp.id) {
          if (host.battle && typeof host.battle.use === 'function') host.battle.use(bp);
          else if (host.battle && typeof host.battle.registerPack === 'function') {
            host.battle.registerPack(bp);
            if (typeof host.battle.usePack === 'function') host.battle.usePack(pid);
          } else {
            pendingBattle.push(['use', [bp]]);
          }
        } else {
          if (host.battle && typeof host.battle.usePack === 'function') host.battle.usePack(pid);
          else pendingBattle.push(['usePack', [pid]]);
        }
        if (rec.battlePacks.indexOf(pid) < 0) rec.battlePacks.push(pid);
      });
      if (mod.phone && typeof mod.phone === 'object') {
        if (typeof mod.phone.bone === 'string' && mod.phone.bone.trim()) {
          const bk = mod.phone.bone.trim();
          if (host.phone && typeof host.phone.registerBone === 'function') host.phone.registerBone(key, bk);
          else pendingPhone.push(['registerBone', [key, bk]]);
          rec.phoneBones.push(key);
        }
        if (Array.isArray(mod.phone.apps)) {
          mod.phone.apps.forEach(a => {
            if (a && a.id) { host.phone.registerApp(a.id, a); rec.phoneAppIds.push(a.id); }
          });
        }
        if (Array.isArray(mod.phone.messageCards)) {
          mod.phone.messageCards.forEach(c => {
            if (c && c.id && c.matcher && typeof c.render === 'function') {
              host.phone.registerMessageCard(c.id, c.matcher, c.render);
              rec.phoneCardIds.push(c.id);
            }
          });
        }
        if (Array.isArray(mod.phone.promptMiddlewares)) {
          mod.phone.promptMiddlewares.forEach(mw => {
            if (mw && mw.id && typeof mw.fn === 'function') {
              host.phone.registerPromptMiddleware(mw.id, mw.fn, mw);
              rec.phoneMwIds.push(mw.id);
            }
          });
        }
      }
      if (typeof mod.phoneBone === 'string' && mod.phoneBone.trim() && rec.phoneBones.indexOf(key) < 0) {
        const bk = mod.phoneBone.trim();
        if (host.phone && typeof host.phone.registerBone === 'function') host.phone.registerBone(key, bk);
        else pendingPhone.push(['registerBone', [key, bk]]);
        rec.phoneBones.push(key);
      }
      if (Array.isArray(mod.launchers)) {
        mod.launchers.forEach(l => {
          if (l && l.id && typeof l.onOpen === 'function') {
            launcherApi.register(l.id, l);
            rec.launcherIds.push(l.id);
          }
        });
      }
      if (mod.worldAlive && typeof mod.worldAlive === 'object') {
        const wa = mod.worldAlive;
        if (wa.region) { host.worldAlive.registerRegion(key, wa.region === true ? {} : wa.region); rec.waRegions.push(key); }
        if (Array.isArray(wa.regions)) wa.regions.forEach(r => { const rn = typeof r === 'string' ? r : (r && r.name); if (rn) { host.worldAlive.registerRegion(rn, typeof r === 'object' ? r : {}); rec.waRegions.push(rn); } });
        if (Array.isArray(wa.waves)) wa.waves.forEach(w => { if (w && w.id) { host.worldAlive.registerWavePreset(w.id, w); rec.waWaves.push(w.id); } });
        if (Array.isArray(wa.ripples)) wa.ripples.forEach(rp => { if (rp && rp.id && typeof rp.fn === 'function') { host.worldAlive.registerRippleHook(rp.id, rp.fn); rec.waRipples.push(rp.id); } });
        if (Array.isArray(wa.warnings)) wa.warnings.forEach(wn => { if (wn && wn.id && typeof wn.fn === 'function') { host.worldAlive.registerWarningRule(wn.id, wn.fn); rec.waWarnings.push(wn.id); } });
      }
      if (Array.isArray(mod.archiver)) {
        mod.archiver.forEach(ex => { if (ex && ex.id) { host.archiver.registerExtractor(ex.id, ex); rec.archiverIds.push(ex.id); } });
      } else if (mod.archiver && mod.archiver.id) {
        host.archiver.registerExtractor(mod.archiver.id, mod.archiver);
        rec.archiverIds.push(mod.archiver.id);
      }
      if (mod.roll && typeof mod.roll === 'object') {
        if (Array.isArray(mod.roll.linkages)) {
          mod.roll.linkages.forEach(lk => {
            if (lk && lk.id && lk.matcher && typeof lk.handler === 'function') {
              host.roll.registerLinkage(lk.id, lk.matcher, lk.handler);
              rec.rollLinkages.push(lk.id);
            }
          });
        }
        if (Array.isArray(mod.roll.skins)) {
          mod.roll.skins.forEach(sk => {
            if (sk && sk.id && typeof sk.css === 'string') {
              host.roll.registerRollSkin(sk.id, sk.css);
              rec.rollSkins.push(sk.id);
            }
          });
        }
      }
      if (Array.isArray(mod.migrations)) {
        mod.migrations.forEach(m => { if (m && m.ver && typeof m.fn === 'function') registerV1Migration(m.ver, m.fn); });
      }
      if (Array.isArray(mod.gmPresets)) {
        mod.gmPresets.forEach(gp => {
          if (gp && gp.id) {
            const pDef = Object.assign({ zone: key }, gp);
            if (gmApi.registerPreset(pDef)) rec.gmPresetIds.push(String(pDef.id).trim());
          }
        });
      } else if (mod.gm && Array.isArray(mod.gm.presets)) {
        mod.gm.presets.forEach(gp => {
          if (gp && gp.id) {
            const pDef = Object.assign({ zone: key }, gp);
            if (gmApi.registerPreset(pDef)) rec.gmPresetIds.push(String(pDef.id).trim());
          }
        });
      }
      if (Array.isArray(mod.chars)) {
        mod.chars.forEach(cn => {
          const c = String(cn || '').trim();
          if (c) { _charDistExt[c] = key; rec.chars.push(c); }
        });
      }
      _regionModules.set(key, rec);
      eventsApi.emit('region:registered', { region: key, id: baseId });
      try { _syncRegionEnterLeave(getStatAny()); } catch (e) {}
      return true;
    },
    unregisterRegionModule(regionName) {
      const key = String(regionName || '').trim();
      const rec = _regionModules.get(key);
      if (!rec) return false;
      if (rec.entered && typeof rec.onLeave === 'function') {
        rec.entered = false;
        try { rec.onLeave({ region: key, reason: 'unregister', host: P.ChordHost || host }); }
        catch (e) { recordErr('region.onLeave', key, e); }
      }
      if (rec.themeId) themeApi.unregisterTheme(rec.themeId);
      rec.tagIds.forEach(id => tagsApi.unregisterTagRenderer(id));
      rec.campSections.forEach(([tab, id]) => { if (host.camp && typeof host.camp.unregisterSection === 'function') host.camp.unregisterSection(tab, id); });
      (rec.mapDistricts || []).forEach(d => { if (host.camp && typeof host.camp.unregisterMapDistrict === 'function') host.camp.unregisterMapDistrict(d); });
      (rec.battlePacks || []).forEach(pid => {
        if (host.battle && typeof host.battle.unuse === 'function') host.battle.unuse(pid);
        else if (host.battle && typeof host.battle.unusePack === 'function') host.battle.unusePack(pid);
        else pendingBattle.push(['unuse', [pid]]);
      });
      rec.guardianIds.forEach(id => { if (host.guardian && typeof host.guardian.unregisterStatHook === 'function') host.guardian.unregisterStatHook(id); });
      rec.phoneAppIds.forEach(id => { if (host.phone && typeof host.phone.unregisterApp === 'function') host.phone.unregisterApp(id); });
      (rec.phoneBones || []).forEach(d => { if (host.phone && typeof host.phone.unregisterBone === 'function') host.phone.unregisterBone(d); });
      rec.phoneCardIds.forEach(id => { if (host.phone && typeof host.phone.unregisterMessageCard === 'function') host.phone.unregisterMessageCard(id); });
      rec.phoneMwIds.forEach(id => { if (host.phone && typeof host.phone.unregisterPromptMiddleware === 'function') host.phone.unregisterPromptMiddleware(id); });
      rec.launcherIds.forEach(id => launcherApi.unregister(id));
      rec.waRegions.forEach(r => { if (host.worldAlive && typeof host.worldAlive.unregisterRegion === 'function') host.worldAlive.unregisterRegion(r); });
      rec.waWaves.forEach(id => { if (host.worldAlive && typeof host.worldAlive.unregisterWavePreset === 'function') host.worldAlive.unregisterWavePreset(id); });
      rec.waRipples.forEach(id => { if (host.worldAlive && typeof host.worldAlive.unregisterRippleHook === 'function') host.worldAlive.unregisterRippleHook(id); });
      rec.waWarnings.forEach(id => { if (host.worldAlive && typeof host.worldAlive.unregisterWarningRule === 'function') host.worldAlive.unregisterWarningRule(id); });
      rec.archiverIds.forEach(id => { if (host.archiver && typeof host.archiver.unregisterExtractor === 'function') host.archiver.unregisterExtractor(id); });
      rec.rollLinkages.forEach(id => { if (host.roll && typeof host.roll.unregisterLinkage === 'function') host.roll.unregisterLinkage(id); });
      rec.rollSkins.forEach(id => { if (host.roll && typeof host.roll.unregisterRollSkin === 'function') host.roll.unregisterRollSkin(id); });
      (rec.gmPresetIds || []).forEach(id => gmApi.unregisterPreset(id));
      rec.chars.forEach(c => { if (_charDistExt[c] === key) delete _charDistExt[c]; });
      _regionModules.delete(key);
      eventsApi.emit('region:unregistered', { region: key, id: rec.baseId });
      return true;
    },
    cardGuard: {
      getCardNames: getAllowedCardNames,
      setCardNames: setAllowedCardNames,
      addCardName: addAllowedCardName,
      isCurrentCardOwned
    }
  });
  let _battleApiRef = battleProxy;
  try {
    Object.defineProperty(host, 'battle', {
      configurable: true,
      enumerable: true,
      get() { return _battleApiRef; },
      set(val) {
        if (val && typeof val === 'object' && typeof val.resolveState !== 'function') {
          try { val.resolveState = resolveBattleState; } catch (e) {}
        }
        _battleApiRef = val || battleProxy;
      }
    });
  } catch (e) {}
  P.ChordHost = host;
  const _executedHostPending = new WeakSet();
  function _runPendingInitFn(fn) {
    if (typeof fn !== 'function') return;
    if (_executedHostPending.has(fn) || fn.__njHostExecuted) return;
    _executedHostPending.add(fn);
    try { fn.__njHostExecuted = true; } catch (e) {}
    host.use(fn);
  }
  function _drainHostPending() {
    const merged = [];
    if (initQueue.length) merged.push(...initQueue.splice(0));
    if (Array.isArray(host._q) && host._q.length) merged.push(...host._q.splice(0));
    if (Array.isArray(P.__njHostPending) && P.__njHostPending.length) merged.push(...P.__njHostPending.splice(0));
    merged.forEach(_runPendingInitFn);
  }
  host._drainPending = _drainHostPending;
  _drainHostPending();

  const _boundCzEvents = [];
  const onTavernSchedule = () => { if (!_sharedCleaned) schedule(false); };
  const onTavernChatChanged = () => {
    if (!isCurrentCardOwned()) {
      cleanupSharedStyle();
      return;
    }
    lifecycleApi._onChatChanged();
    schedule(true);
  };
  const onStatUpdated = () => {
    if (_sharedCleaned) return;
    if (P && P.__njBattleOpen) { _dirtyPaintDuringBattle = true; return; }
    launcherApi.refresh();
    try { _syncRegionEnterLeave(getStatAny()); } catch (e) {}
  };
  const onBattleOverlayChanged = (ev) => {
    if (_sharedCleaned) return;
    const open = Boolean((ev && ev.detail && ev.detail.open) || (P && P.__njBattleOpen));
    if (!open && _dirtyPaintDuringBattle) {
      _dirtyPaintDuringBattle = false;
      schedule(false);
      try { launcherApi.refresh(); } catch (e) {}
    }
  };
  const onStorageUserAv = e => { if (!_sharedCleaned && e && e.key === USER_AV_KEY) schedule(true); };
  let _themeRecheckTimer = null;
  let _themeAttrObserver = null;
  let _themeHeadObserver = null;
  let _themeMediaQuery = null;
  const onThemeRecheck = () => {
    if (_sharedCleaned) return;
    if (_themeRecheckTimer) clearTimeout(_themeRecheckTimer);
    _themeRecheckTimer = setTimeout(() => {
      _themeRecheckTimer = null;
      if (_sharedCleaned) return;
      const next = lightTheme();
      if (next !== LIGHT) {
        _themeFullSweep = true;
        try {
          const allCz = doc.querySelectorAll('#chat > .mes[data-cz]');
          for (let i = 0; i < allCz.length; i++) {
            delete allCz[i].dataset.czs;
            delete allCz[i].dataset.czFloorSig;
          }
        } catch (e) {}
        schedule(true);
      }
    }, 150);
  };
  let _sharedCleaned = false;
  if (!P._czEventsBound) {
    P._czEventsBound = true;
    try {
      const ev = (typeof tavern_events !== 'undefined' && tavern_events) || (P && P.tavern_events) || {};
      const onFn = (typeof eventOn === 'function') ? eventOn : (P && P.eventOn);
      if (typeof onFn === 'function') {
        ['GENERATION_ENDED', 'GENERATION_STOPPED', 'CHARACTER_MESSAGE_RENDERED', 'USER_MESSAGE_RENDERED', 'MESSAGE_UPDATED', 'MESSAGE_SWIPED', 'MESSAGE_DELETED', 'MESSAGE_EDITED', 'MORE_MESSAGES_LOADED']
          .forEach(k => { if (ev[k]) { onFn(ev[k], onTavernSchedule); _boundCzEvents.push([ev[k], onTavernSchedule]); } });
        const settingsEv = ev.SETTINGS_UPDATED || 'settings_updated';
        if (settingsEv) { onFn(settingsEv, onThemeRecheck); _boundCzEvents.push([settingsEv, onThemeRecheck]); }
        const chatEv = ev.CHAT_CHANGED || 'chat_id_changed';
        if (chatEv) { onFn(chatEv, onTavernChatChanged); _boundCzEvents.push([chatEv, onTavernChatChanged]); }
        const bindMvu = () => {
          if (_sharedCleaned) return;
          try {
            if (typeof Mvu !== 'undefined' && Mvu && Mvu.events) {
              onFn(Mvu.events.VARIABLE_UPDATE_ENDED, onTavernSchedule);
              _boundCzEvents.push([Mvu.events.VARIABLE_UPDATE_ENDED, onTavernSchedule]);
            }
          } catch (e) {}
        };
        if (typeof waitGlobalInitialized === 'function') waitGlobalInitialized('Mvu').then(() => { if (_sharedCleaned) return; bindMvu(); schedule(true); }).catch(() => {});
        else bindMvu();
      }
    } catch (e) {}
    try { P.addEventListener('nj:stat-updated', onStatUpdated); } catch (e) {}
    try { P.addEventListener('nj:battle-overlay-changed', onBattleOverlayChanged); } catch (e) {}
  }
  try {
    if (typeof P.MutationObserver === 'function') {
      _themeAttrObserver = new P.MutationObserver(onThemeRecheck);
      const attrOpts = { attributes: true, attributeFilter: ['style', 'class', 'data-theme'] };
      if (doc.documentElement) _themeAttrObserver.observe(doc.documentElement, attrOpts);
      if (doc.body) _themeAttrObserver.observe(doc.body, attrOpts);
      if (doc.head) {
        _themeHeadObserver = new P.MutationObserver(muts => {
          for (let i = 0; i < muts.length; i++) {
            const list = [...(muts[i].addedNodes || []), ...(muts[i].removedNodes || [])];
            for (let j = 0; j < list.length; j++) {
              const n = list[j];
              if (n && n.nodeType === 1 && (n.tagName === 'STYLE' || n.tagName === 'LINK')) {
                if (n.id && (_czOwnedStyleIds.has(n.id) || /^chord-/.test(n.id))) continue;
                onThemeRecheck();
                return;
              }
            }
          }
        });
        _themeHeadObserver.observe(doc.head, { childList: true });
      }
    }
  } catch (e) {}
  try {
    if (typeof P.matchMedia === 'function') {
      _themeMediaQuery = P.matchMedia('(prefers-color-scheme: dark)');
      if (_themeMediaQuery && typeof _themeMediaQuery.addEventListener === 'function') {
        _themeMediaQuery.addEventListener('change', onThemeRecheck);
      } else if (_themeMediaQuery && typeof _themeMediaQuery.addListener === 'function') {
        _themeMediaQuery.addListener(onThemeRecheck);
      }
    }
  } catch (e) {}
  if (!P._czUserAvStorageBound) {
    P._czUserAvStorageBound = true;
    try { P.addEventListener('storage', onStorageUserAv); } catch (e) {}
  }
  schedule(true);
  let _bootTimer2 = setTimeout(() => { _bootTimer2 = null; if (!_sharedCleaned) schedule(true); }, 2500);

  function cleanupSharedStyle(opts) {
    if (_sharedCleaned) return;
    _sharedCleaned = true;
    const isReload = Boolean(opts && typeof opts === 'object' && opts.reload === true);
    if (timer) { clearTimeout(timer); timer = null; }
    if (_bootTimer2) { clearTimeout(_bootTimer2); _bootTimer2 = null; }
    if (_themeRecheckTimer) { clearTimeout(_themeRecheckTimer); _themeRecheckTimer = null; }
    if (_themeAttrObserver) { try { _themeAttrObserver.disconnect(); } catch (e) {} _themeAttrObserver = null; }
    if (_themeHeadObserver) { try { _themeHeadObserver.disconnect(); } catch (e) {} _themeHeadObserver = null; }
    if (_themeMediaQuery) {
      try {
        if (typeof _themeMediaQuery.removeEventListener === 'function') _themeMediaQuery.removeEventListener('change', onThemeRecheck);
        else if (typeof _themeMediaQuery.removeListener === 'function') _themeMediaQuery.removeListener(onThemeRecheck);
      } catch (e) {}
      _themeMediaQuery = null;
    }
    _czRemoveProbe();
    try { lifecycleApi.disposeAll(false); } catch (e) {}
    try {
      _regionModules.forEach(rec => {
        if (rec && rec.entered && typeof rec.onLeave === 'function') {
          rec.entered = false;
          try { rec.onLeave({ region: rec.key, reason: 'cleanup', host: P.ChordHost || host }); } catch (e) {}
        }
      });
    } catch (e) {}
    try {
      Array.from(_fabRegistry.values()).forEach(entry => {
        if (entry && typeof entry.destroy === 'function') {
          try { entry.destroy(); } catch (e) {}
        }
      });
      _fabRegistry.clear();
    } catch (e) {}
    try { modalApi.closeAll(true); } catch (e) {}
    try {
      while (_scrollLockTokens.length) {
        const tok = _scrollLockTokens.pop();
        if (P && P.__njScrollLock && typeof P.__njScrollLock.release === 'function') {
          P.__njScrollLock.release(tok);
        }
      }
    } catch (e) {}
    if (timer) { clearTimeout(timer); timer = null; }
    if (_defaultManRetryTimer) { clearTimeout(_defaultManRetryTimer); _defaultManRetryTimer = null; }
    try { doc.removeEventListener('keydown', onZoomKeydown); } catch (e) {}
    try { doc.removeEventListener('click', onZoomClick); } catch (e) {}
    try { doc.removeEventListener('keydown', onModalKeydown, true); } catch (e) {}
    doc._czZoomBound = false;
    doc._czZoomKeyBound = false;
    doc._chordModalKeyBound = false;
    try { P.removeEventListener('nj:stat-updated', onStatUpdated); } catch (e) {}
    try { P.removeEventListener('nj:battle-overlay-changed', onBattleOverlayChanged); } catch (e) {}
    try { P.removeEventListener('storage', onStorageUserAv); } catch (e) {}
    try { P.removeEventListener('storage', onDiffBaseStorage); } catch (e) {}
    try { P.removeEventListener('nj:diff-base-updated', onDiffBaseUpdated); } catch (e) {}
    try { P.removeEventListener('nj:npc-avatar-updated', onNpcAvatarUpdated); } catch (e) {}
    P._czEventsBound = false;
    P._czUserAvStorageBound = false;
    try {
      const offFn = (typeof eventRemoveListener === 'function') ? eventRemoveListener : (P.eventRemoveListener || (typeof eventOff === 'function' ? eventOff : P.eventOff));
      if (typeof offFn === 'function') {
        _boundCzEvents.forEach(pair => { try { offFn(pair[0], pair[1]); } catch (e) {} });
      }
    } catch (e) {}
    _boundCzEvents.length = 0;
    try {
      const czNodes = doc.querySelectorAll('#chat .mes[data-cz], #chat .mes[data-czs]');
      const czProps = ['--cz-bg', '--cz-bg2', '--cz-ink', '--cz-dim', '--cz-main', '--cz-acc', '--cz-line', '--cz-tex', '--cz-ft', '--cz-r', '--cz-seal', '--cz-prose', '--cz-pmain'];
      for (let i = 0; i < czNodes.length; i++) {
        const n = czNodes[i];
        try {
          n.removeAttribute('data-cz');
          n.removeAttribute('data-czs');
          n.removeAttribute('data-cz-light');
          n.removeAttribute('data-cz-dark');
          n.removeAttribute('data-cz-canye-side');
          n.removeAttribute('data-cz-erosion');
          n.removeAttribute('data-cza');
          for (let j = 0; j < czProps.length; j++) n.style.removeProperty(czProps[j]);
        } catch (e) {}
      }
    } catch (e) {}
    removeAllById(doc, 'chord-game-dock');
    removeAllById(doc, 'chord-diff-zoom');
    _czOwnedStyleIds.forEach(sid => removeAllById(doc, sid));
    try { window.removeEventListener('pagehide', cleanupSharedStyle); } catch (e) {}
    try { window.removeEventListener('beforeunload', cleanupSharedStyle); } catch (e) {}
    if (P.__njCardOwnerConfig === cardOwnerCfg) { try { delete P.__njCardOwnerConfig; } catch (e) { P.__njCardOwnerConfig = null; } }
    if (P.__njIsCurrentCardOwned === isCurrentCardOwned) { try { delete P.__njIsCurrentCardOwned; } catch (e) { P.__njIsCurrentCardOwned = null; } }
    if (P.__njGetAllowedCardNames === getAllowedCardNames) { try { delete P.__njGetAllowedCardNames; } catch (e) { P.__njGetAllowedCardNames = null; } }
    if (P.__njSetAllowedCardNames === setAllowedCardNames) { try { delete P.__njSetAllowedCardNames; } catch (e) { P.__njSetAllowedCardNames = null; } }
    if (P.__njRemoveAllById === removeAllById) { try { delete P.__njRemoveAllById; } catch (e) { P.__njRemoveAllById = null; } }
    if (!isReload && P.ChordHost === host) {
      try { delete P.ChordHost; } catch (e) { P.ChordHost = null; }
    }
    if (P.__njSharedStyleCleanup === cleanupSharedStyle) P.__njSharedStyleCleanup = null;
  }
  P.__njSharedStyleCleanup = cleanupSharedStyle;
  try { window.addEventListener('pagehide', cleanupSharedStyle); } catch (e) {}
  try { window.addEventListener('beforeunload', cleanupSharedStyle); } catch (e) {}
})();
