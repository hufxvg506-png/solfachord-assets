// @chord-script name="大区 · 极乐霓虹界" order=60 enabled=true info="极乐霓虹界独立赛博视觉(B_FINAL)、双频直播与PK控制台、大本营声望榜、战盘大区法则与无损守护"
(() => {
  const P = (() => {
    try { if (window.top && window.top.document && window.top.document.body) return window.top; } catch (e) {}
    try { if (window.parent && window.parent.document && window.parent.document.body) return window.parent; } catch (e) {}
    return window;
  })();
  const HOST_BOOT = P.ChordHost || (P.ChordHost = { __v: 2, _q: [], ready: false, use(fn) { if (typeof fn === 'function') this.ready ? fn(this) : this._q.push(fn); } });
  HOST_BOOT.use(host => {
    if (!host) return;
    try { if (typeof P.__njNeonDistrictCleanup === 'function') P.__njNeonDistrictCleanup(); } catch (e) {}
    if (P.__njNeonDistrictBooted) return;
    P.__njNeonDistrictBooted = true;
    const doc = P.document;

    /* >>> MODULE: 01_tokens_and_css.js >>> */
    /* =====================================================================
       基础工具：安全解包、转义、声望段位计算
       ===================================================================== */
    function un(v, d) {
      if (Array.isArray(v) && v.length === 2 && typeof v[1] === 'string') return v[0];
      return v == null ? d : v;
    }
    function esc(s) {
      return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
      }[c]));
    }
    function clamp(n, lo, hi) {
      const v = Number(n);
      if (!Number.isFinite(v)) return lo;
      return Math.max(lo, Math.min(hi, Math.round(v)));
    }

    const NEON_FIELD_ALIASES = {
      '当前频段': '频道状态',
      '主角声望': '当前声望',
      '曝光度': '当前曝光度'
    };
    function readNeon(nz, key, aliasKey, fallback) {
      if (!nz || typeof nz !== 'object') return fallback;
      if (nz[key] !== undefined) return un(nz[key], fallback);
      if (aliasKey && nz[aliasKey] !== undefined) return un(nz[aliasKey], fallback);
      return fallback;
    }
    function migrateNeonAliases(nz) {
      if (!nz || typeof nz !== 'object') return 0;
      let changed = 0;
      Object.keys(NEON_FIELD_ALIASES).forEach(oldKey => {
        const newKey = NEON_FIELD_ALIASES[oldKey];
        if (nz[oldKey] !== undefined) {
          if (nz[newKey] === undefined) nz[newKey] = nz[oldKey];
          delete nz[oldKey];
          changed += 1;
        }
      });
      return changed;
    }

    const REP_TIERS = [
      { min: 0,    short: '无名客',   name: '无名客',     code: 'TIER 01' },
      { min: 200,  short: '街区熟脸', name: '街区熟面孔', code: 'TIER 02' },
      { min: 1000, short: '全息红人', name: '全息红人',   code: 'TIER 03' },
      { min: 4000, short: '巨蛋顶流', name: '巨蛋顶流',   code: 'TIER 04' },
      { min: 8000, short: '霓虹现象', name: '霓虹现象',   code: 'TIER 05' }
    ];
    function resolveRepTier(rep) {
      let idx = 0;
      for (let i = 0; i < REP_TIERS.length; i++) {
        if (rep >= REP_TIERS[i].min) idx = i;
      }
      return { idx, cur: REP_TIERS[idx], next: REP_TIERS[idx + 1] || null };
    }

    /* =====================================================================
       静态 25 人演艺基准总榜（运行时与 MVU 区域机制.极乐霓虹界.人气变动 实时合并）
       ===================================================================== */
    const BASE_IDOL_CHART = [
      { name: '初音未来', base: 9800, tag: '穹顶殿堂绝对传奇 · 与 BB 交好 · 赛季免淘汰', note: 'L1 星穹巨蛋七阶守门人，声望达全息红人后可递交特别纪念舞台邀约。', chip: '七阶守门 · 特别舞台', legend: true, pinned: true },
      { name: '耀嘉音',   base: 8420, tag: '星穹巨蛋常驻顶流', note: '巨蛋连麦 6 连胜，擅长高音场控与全息舞美压制，胜出可获高额商单邀约。', chip: '表频王者 · 6连胜' },
      { name: '知更鸟',   base: 8190, tag: '天籁歌姬 · 巡演霸榜', note: '全息巡演单场热度破 150W，擅长治愈系和声与路人好感加成。', chip: '巡演霸榜 · 路人缘+' },
      { name: '阿卡丽',   base: 7760, tag: 'K/DA 暗巷跨界王牌', note: 'L4 暗巷与 L1 巨蛋双栖，极速说唱翻盘极易拉高曝光度与热搜。', chip: '双栖王牌 · 高曝光' },
      { name: '星街彗星', base: 7340, tag: '表里双频爆款歌势', note: '午夜突击歌回冲榜黑马，联动主播圈弹幕倍率极高。', chip: '午夜爆款 · 弹幕×2' },
      { name: '阿狸',     base: 7180, tag: 'K/DA 魅影主唱', note: '星穹大道时尚风向标，舞台控场与赞助号召力俱佳。', chip: 'K/DA · 时尚顶流' },
      { name: '洛天依',   base: 6950, tag: '全息声库人气歌姬', note: '高亲和力全息歌姬，擅长合唱舞台与粉丝应援叠加。', chip: '全息歌姬 · 和声+' },
      { name: '芙宁娜',   base: 6810, tag: '戏剧舞台首席名伶', note: '华丽歌剧式演艺风格，擅长将任意争议场面转成高收视话题。', chip: '戏剧顶流 · 话题王' },
      { name: '萨勒芬妮', base: 6640, tag: '穹顶治愈巡演歌姬', note: '擅长调动全场观众合唱，降低炎上风险并稳步拉升口碑。', chip: '全场和声 · 稳口碑' },
      { name: '兔田佩克拉', base: 6490, tag: '高能整活人气顶流', note: '直播间节目效果拉满，连麦对决极易触发意外热搜事件。', chip: '整活顶流 · 热搜+' },
      { name: '重音Teto', base: 6320, tag: '合成音逆袭传奇', note: '草根起家一路打进 L1 巨蛋的励志歌姬，中低层粉丝粘性极高。', chip: '逆袭传奇 · 铁粉团' },
      { name: '丰川祥子', base: 6150, tag: '假面乐队制作人', note: '擅长概念化舞台编排与暗黑视觉企划，商业议价能力强。', chip: '概念策划 · 假面系' },
      { name: '浅仓透',   base: 5980, tag: '透明感实力主唱', note: '不迎合热搜套路却自带镜头焦点，极受乐评人青睐。', chip: '透明系 · 乐评加分' },
      { name: '黛冬优子', base: 5840, tag: '营业反差系人气偶像', note: '镜头前满分甜美营业，私下胜负欲极强的全能舞台派。', chip: '满分营业 · 冲榜狂' },
      { name: '樋口圆香', base: 5690, tag: '冷感直球系实力派', note: '冷面毒舌却唱功稳健，反套路互动常在深夜弹幕区出圈。', chip: '冷感实力 · 深夜圈' },
      { name: '后藤一里', base: 5520, tag: '吉他英雄匿名传说', note: 'L2 Livehouse 与匿名频道双栖吉他鬼才，临场独奏爆发惊人。', chip: '吉他英雄 · 独奏爆' },
      { name: '喜多郁代', base: 5380, tag: '社交满点乐队主唱', note: '极擅长短视频运营与跨界联动，能迅速拉升新人曝光度。', chip: '社交满点 · 联动快' },
      { name: '井芹仁菜', base: 5210, tag: '刺刺摇滚硬核主唱', note: '直来直去的硬核摇滚嗓音，专克虚伪公关与假唱剧本。', chip: '硬核摇滚 · 破剧本' },
      { name: '伊地知虹夏', base: 5060, tag: '乐队统筹与核心鼓手', note: 'L2 演出场地活字典，擅长稳住全队节奏与线下排期。', chip: '核心鼓手 · 稳节奏' },
      { name: '山田凉',   base: 4920, tag: '贝斯鬼才与奇思作曲', note: '冷门编曲直击潮牌圈审美，常受邀为独立唱片操刀。', chip: '独立编曲 · 潮牌圈' },
      { name: '长崎爽世', base: 4780, tag: '弦乐贝斯与幕后推手', note: '精通团队协调与人脉公关，能替合作方化解轻度舆情。', chip: '幕后推手 · 公关+' },
      { name: '千早爱音', base: 4630, tag: '潮流运营兼吉他手', note: '热衷造型企划与热搜包装，擅长把日常切片推上榜单。', chip: '潮流运营 · 切片快' },
      { name: '若叶睦',   base: 4490, tag: '静谧七弦吉他手', note: '话少但演奏极具辨识度，拥有大批忠实器乐向听众。', chip: '七弦器乐 · 纯音派' },
      { name: '东雪莲',   base: 4350, tag: '跨区迁入话题歌势', note: '由高天神原迁入霓虹界的高话题度主播，自带跨区粉丝流量。', chip: '跨区主播 · 话题度' },
      { name: '速水奏',   base: 4210, tag: '午夜爵士魅声歌姬', note: '由绯月魔宴迁入的午夜爵士主唱，常驻 L3/L4 高级音乐酒廊。', chip: '午夜爵士 · 魅声系' }
    ];

    /* =====================================================================
       1. 独立大区视觉 CSS（严格限定 [data-chord-theme="nihong"] 与 .nj-neon-*）
       ===================================================================== */
    const NEON_CSS = `
/* ===== 极乐霓虹界 FINAL 标杆：P5R×P3R×先锋杂志双模视觉（0裸选择器 / 0毛玻璃滤镜 / 仅.last_mes单活） ===== */
#chat .mes[data-chord-theme="nihong"]{
  --neon-bg:#08090C; --neon-bar:#050608; --neon-ink:#EAE6DD; --neon-muted:#8E94A0;
  --neon-line:rgba(217,186,130,.26); --neon-gold:#D9BA82; --neon-cyan:#00F5D4;
  --neon-pink:#FF176B; --neon-amber:#FFB020; --neon-crimson:#FF1F4B; --neon-pitch:#08090C;
  --neon-paper:#F4F5F2; --neon-quote-bg:rgba(217,186,130,.06);
  --c4-bg:#0C0E13; --c4-surface:#13161E; --c4-drawer:#08090C;
  --ink-main:#F4F5F2; --ink-sub:#9BA4BA; --c4-line:rgba(244,245,242,.24);
  --c4-shadow:6px 6px 0 #050608; --cyan:#00F5D4; --magenta:#FF176B; --gold:#D9BA82;
  --neon-holo:linear-gradient(115deg,#FF176B 0%,#B84DFF 26%,#00F5D4 55%,#F4F5F2 76%,#FF176B 100%);
  --neon-foil:linear-gradient(108deg,#B8862E 0%,#F4D58D 40%,#7CF7FF 54%,#FF77B7 64%,#E8C068 82%,#A87520 100%);
  --neon-mono:"JetBrains Mono","Cascadia Mono","Consolas","Microsoft YaHei",monospace;
  --neon-disp:"Arial Black","Impact","PingFang SC","Microsoft YaHei",system-ui,sans-serif;
}
#chat .mes[data-chord-theme="nihong"].nj-neon-light{
  --neon-bg:#F4F5F2; --neon-bar:#0B0C0E; --neon-ink:#121419; --neon-muted:#575960;
  --neon-line:rgba(11,12,14,.24); --neon-gold:#8E6825; --neon-quote-bg:rgba(142,104,37,.08);
  --c4-bg:#F4F5F2; --c4-surface:#FFFFFF; --c4-drawer:#EAECE7;
  --ink-main:#0B0C0E; --ink-sub:#4D515B; --c4-line:#0B0C0E;
  --c4-shadow:6px 6px 0 #0B0C0E; --gold:#C89B45;
  text-shadow:none;
}

/* 关播日常：王家卫宽银幕杂志 × VA-11 独立深黑曜石暗房（全规则死锁 .nj-cinema-stage，浅色主题绝不洗白，0裸选择器，0毛玻璃滤镜） */
#chat .mes[data-chord-theme="nihong"][data-neon-cinema="1"] .nj-cinema-stage{
  position:relative; margin:10px 0; padding:44px 22px 54px 48px; overflow:hidden; box-sizing:border-box;
  background:radial-gradient(circle at 92% 10%,rgba(0,245,212,.055),transparent 44%),radial-gradient(circle at 10% 90%,rgba(217,186,130,.065),transparent 46%),#0C0F14;
  border:1px solid rgba(217,186,130,.34); border-radius:2px;
  color:#E5E2DA; font-family:"PingFang SC","Noto Sans SC","Microsoft YaHei","Inter",system-ui,sans-serif;
  font-size:14.5px; line-height:1.88; letter-spacing:.018em; text-shadow:none;
}
#chat .mes[data-chord-theme="nihong"][data-neon-cinema="1"].nj-neon-light .nj-cinema-stage{
  border:1.5px solid #0B0C0E; box-shadow:6px 6px 0 rgba(11,12,14,.22);
}
#chat .mes[data-chord-theme="nihong"][data-neon-cinema="1"] .nj-cinema-stage{
  --cz-prose:#EEF2F7; --cz-ink:#EEF2F7; --cz-dim:#9FB2C9; --cz-pmain:#6FFFE9;
}
#chat .mes[data-chord-theme="nihong"][data-neon-cinema="1"] .nj-cinema-stage > :not(.nj-cinema-chrome){
  position:relative; z-index:1; color:#EEF2F7;
  font-family:"PingFang SC","Noto Sans SC","Microsoft YaHei","Inter",system-ui,sans-serif;
  font-size:14.5px; line-height:1.88;
}
#chat .mes[data-chord-theme="nihong"][data-neon-cinema="1"] .nj-cinema-stage :is(p,li):not(.nj-cinema-quote):not(.nj-neon-live *):not(.nj-neon-gig *){
  color:#EEF2F7 !important;
}
#chat .mes[data-chord-theme="nihong"][data-neon-cinema="1"] .nj-cinema-stage :is(strong,b,h1,h2,h3,h4,summary,details,blockquote):not(.nj-neon-live *):not(.nj-neon-gig *){
  color:#EEF2F7 !important;
}
#chat .mes[data-chord-theme="nihong"][data-neon-cinema="1"] .nj-cinema-stage :is(em,i):not(.nj-neon-live *):not(.nj-neon-gig *){
  color:#D9BA82 !important;
}
/* 暗房内部演出卡强制锁深底（浅色模式下绝不套 .nj-neon-light 白底覆写，防白底白字） */
#chat .mes[data-chord-theme="nihong"][data-neon-cinema="1"] .nj-cinema-stage .nj-neon-live,
#chat .mes[data-chord-theme="nihong"][data-neon-cinema="1"] .nj-cinema-stage .nj-neon-gig{
  color:#F4F5F2 !important;
}
#chat .mes[data-chord-theme="nihong"][data-neon-cinema="1"] .nj-cinema-stage .nj-neon-poster-frame{
  padding:2px !important;
  background:var(--neon-holo,linear-gradient(115deg,#FF176B,#B84DFF 28%,#00F5D4 58%,#F4F5F2 80%,#FF176B)) !important;
  border:none !important;
  box-shadow:0 14px 36px rgba(0,0,0,.46) !important;
}
#chat .mes[data-chord-theme="nihong"][data-neon-cinema="1"] .nj-cinema-stage .nj-neon-poster{
  background:#08090C !important;
  color:#F4F5F2 !important;
  border-color:rgba(217,186,130,.5) !important;
  box-shadow:0 12px 30px rgba(0,0,0,.44) !important;
}
#chat .mes[data-chord-theme="nihong"][data-neon-cinema="1"] .nj-cinema-stage .nj-neon-gig{
  --c4-bg:#0C0E13; --c4-surface:#13161E; --c4-drawer:#08090C;
  --ink-main:#F4F5F2; --ink-sub:#9BA4BA; --c4-line:rgba(244,245,242,.26);
  --c4-shadow:6px 6px 0 #050608;
}
#chat .mes[data-chord-theme="nihong"][data-neon-cinema="1"] .nj-cinema-stage .nj-neon-sc{
  background:repeating-linear-gradient(-55deg,rgba(255,255,255,.07) 0 3px,transparent 3px 9px),linear-gradient(108deg,rgba(174,114,14,.38) 0%,rgba(255,198,72,.26) 48%,rgba(255,23,107,.16) 100%) !important;
  border:1px solid rgba(255,206,92,.58) !important;
  border-left:4px solid #FFB020 !important;
  color:#FBF0D6 !important;
}
#chat .mes[data-chord-theme="nihong"][data-neon-cinema="1"] .nj-cinema-stage .nj-neon-dm{
  border-left-color:rgba(255,255,255,.18) !important;
  color:#F4F5F2 !important;
}
#chat .mes[data-chord-theme="nihong"][data-neon-cinema="1"] .nj-cinema-stage .nj-neon-dm-row{
  background:rgba(255,255,255,.04) !important;
  color:#F4F5F2 !important;
}
#chat .mes[data-chord-theme="nihong"][data-neon-cinema="1"] .nj-cinema-stage .nj-neon-du{
  color:#00F5D4 !important;
}
#chat .mes[data-chord-theme="nihong"][data-neon-cinema="1"] .nj-cinema-stage .nj-neon-gig-cpos,
#chat .mes[data-chord-theme="nihong"][data-neon-cinema="1"] .nj-cinema-stage .nj-neon-gig-hl{
  background:rgba(255,23,107,.12) !important;
  color:#EFECE6 !important;
}
#chat .mes[data-chord-theme="nihong"][data-neon-cinema="1"] .nj-cinema-stage .nj-neon-gig-ctag{
  color:#FF5C8D !important;
}
#chat .mes[data-chord-theme="nihong"][data-neon-cinema="1"] .nj-cinema-stage .nj-neon-gig-ebar{
  background:#1B202C !important;
  border-color:rgba(255,255,255,.14) !important;
}
#chat .mes[data-chord-theme="nihong"][data-neon-cinema="1"] .nj-cinema-stage .custom-cz-say,
#chat .mes[data-chord-theme="nihong"][data-neon-cinema="1"] .nj-cinema-stage .cz-say{
  background:#141923 !important;
  border:1px solid rgba(0,245,212,.24) !important;
  border-left:3px solid #00F5D4 !important;
  border-radius:8px !important;
  padding:10px 12px !important;
  color:#EEF2F7 !important;
  box-shadow:0 4px 16px rgba(0,0,0,.38) !important;
}
#chat .mes[data-chord-theme="nihong"][data-neon-cinema="1"] .nj-cinema-stage .custom-cz-face,
#chat .mes[data-chord-theme="nihong"][data-neon-cinema="1"] .nj-cinema-stage .cz-face{
  background:#0D121B !important;
  border-color:rgba(217,186,130,.52) !important;
}
#chat .mes[data-chord-theme="nihong"][data-neon-cinema="1"] .nj-cinema-stage .custom-cz-seal,
#chat .mes[data-chord-theme="nihong"][data-neon-cinema="1"] .nj-cinema-stage .cz-seal{
  color:#D9BA82 !important;
}
#chat .mes[data-chord-theme="nihong"][data-neon-cinema="1"] .nj-cinema-stage .custom-cz-name,
#chat .mes[data-chord-theme="nihong"][data-neon-cinema="1"] .nj-cinema-stage .cz-name{
  color:#6FFFE9 !important; font-weight:800 !important;
}
#chat .mes[data-chord-theme="nihong"][data-neon-cinema="1"] .nj-cinema-stage .custom-cz-act,
#chat .mes[data-chord-theme="nihong"][data-neon-cinema="1"] .nj-cinema-stage .cz-act{
  color:#9FB2C9 !important;
}
#chat .mes[data-chord-theme="nihong"][data-neon-cinema="1"] .nj-cinema-stage .custom-cz-line,
#chat .mes[data-chord-theme="nihong"][data-neon-cinema="1"] .nj-cinema-stage .cz-line,
#chat .mes[data-chord-theme="nihong"][data-neon-cinema="1"] .nj-cinema-stage .custom-cz-line p,
#chat .mes[data-chord-theme="nihong"][data-neon-cinema="1"] .nj-cinema-stage .cz-line p{
  color:#EEF2F7 !important;
}
#chat .mes[data-chord-theme="nihong"][data-neon-cinema="1"] .nj-cinema-stage .nj-cinema-top{
  position:absolute; left:0; right:0; top:0; height:22px; padding:0 12px;
  display:flex; align-items:center; justify-content:space-between; gap:8px;
  background:#050608; border-bottom:1px solid rgba(217,186,130,.28);
  font-family:var(--neon-mono); font-size:9px; letter-spacing:.12em; color:#D9BA82;
  pointer-events:none; user-select:none; z-index:2; white-space:nowrap; overflow:hidden;
}
#chat .mes[data-chord-theme="nihong"][data-neon-cinema="1"] .nj-cinema-stage .nj-cinema-top-mid{
  color:rgba(0,245,212,.82); font-size:8.5px;
}
#chat .mes[data-chord-theme="nihong"][data-neon-cinema="1"] .nj-cinema-stage .nj-cinema-top-r{
  color:rgba(229,226,218,.72); font-size:8.5px;
}
#chat .mes[data-chord-theme="nihong"][data-neon-cinema="1"] .nj-cinema-stage .nj-cinema-ruler{
  position:absolute; left:0; right:0; top:22px; height:7px; pointer-events:none; user-select:none; z-index:2;
  background-color:#090C11; border-bottom:1px solid rgba(217,186,130,.22);
  background-image:repeating-linear-gradient(90deg,rgba(217,186,130,.52) 0 1px,transparent 1px 16px),repeating-linear-gradient(90deg,rgba(217,186,130,.25) 0 1px,transparent 1px 4px);
  background-size:16px 6px,4px 3px; background-position:0 bottom,0 bottom; background-repeat:repeat-x;
}
#chat .mes[data-chord-theme="nihong"][data-neon-cinema="1"] .nj-cinema-stage .nj-cinema-spine{
  position:absolute; left:0; top:29px; bottom:16px; width:32px;
  display:flex; align-items:center; justify-content:center;
  writing-mode:vertical-rl; text-orientation:mixed;
  border-right:1px solid rgba(217,186,130,.26);
  background:linear-gradient(180deg,rgba(217,186,130,.085),transparent 68%);
  font-family:var(--neon-mono); font-size:8.5px; font-weight:700; letter-spacing:.18em; color:rgba(217,186,130,.78);
  overflow:hidden; white-space:nowrap; pointer-events:none; user-select:none; z-index:2;
}
#chat .mes[data-chord-theme="nihong"][data-neon-cinema="1"] .nj-cinema-stage .nj-cinema-stamp-wrap{
  position:absolute; top:36px; right:14px; display:flex; align-items:center; gap:10px;
  pointer-events:none; user-select:none; z-index:0;
}
#chat .mes[data-chord-theme="nihong"][data-neon-cinema="1"] .nj-cinema-stage .nj-cinema-wm{
  font-family:var(--neon-mono); font-size:20px; font-weight:900; letter-spacing:.14em;
  color:rgba(217,186,130,.18); line-height:1;
}
#chat .mes[data-chord-theme="nihong"][data-neon-cinema="1"] .nj-cinema-stage .nj-cinema-postmark{
  width:48px; height:48px; border-radius:50%; border:1.5px dashed rgba(217,186,130,.52);
  display:flex; flex-direction:column; align-items:center; justify-content:center;
  transform:rotate(-11deg); font-family:var(--neon-mono); font-size:8px; font-weight:800;
  line-height:1.15; letter-spacing:.08em; color:rgba(217,186,130,.68);
}
#chat .mes[data-chord-theme="nihong"][data-neon-cinema="1"] .nj-cinema-stage .nj-cinema-foot{
  position:absolute; left:32px; right:0; bottom:16px; min-height:26px; padding:2px 12px;
  display:flex; align-items:center; justify-content:space-between; gap:8px;
  border-top:1px dashed rgba(217,186,130,.28);
  background:rgba(9,12,17,.92);
  font-family:var(--neon-mono); font-size:8.5px; letter-spacing:.10em; color:rgba(217,186,130,.78);
  pointer-events:none; user-select:none; z-index:3; white-space:nowrap; overflow:hidden;
}
#chat .mes[data-chord-theme="nihong"][data-neon-cinema="1"] .nj-cinema-stage .nj-cinema-foot-acts{
  display:inline-flex; align-items:center; gap:6px; pointer-events:auto; flex-shrink:0;
}
#chat .mes[data-chord-theme="nihong"][data-neon-cinema="1"] .nj-cinema-stage .nj-cinema-foot-btn{
  appearance:none; -webkit-appearance:none; pointer-events:auto; cursor:pointer;
  padding:2px 9px; min-height:20px; border-radius:999px;
  font-family:"PingFang SC","Noto Sans SC","Microsoft YaHei",sans-serif;
  font-size:10.5px; font-weight:800; letter-spacing:.03em; line-height:1.2;
  color:#EEF2F7; background:#141C28; border:1px solid rgba(0,245,212,.68);
  transition:background .14s ease,border-color .14s ease,transform .12s ease;
}
#chat .mes[data-chord-theme="nihong"][data-neon-cinema="1"] .nj-cinema-stage .nj-cinema-foot-btn.is-pk{
  color:#6FFFE9; background:rgba(0,245,212,.14); border-color:rgba(0,245,212,.72);
}
#chat .mes[data-chord-theme="nihong"][data-neon-cinema="1"] .nj-cinema-stage .nj-cinema-foot-btn.is-clash{
  color:#FFD1E0; background:rgba(255,23,107,.16); border-color:rgba(255,23,107,.72);
}
#chat .mes[data-chord-theme="nihong"][data-neon-cinema="1"] .nj-cinema-stage .nj-cinema-foot-btn:hover{
  transform:translateY(-1px); filter:brightness(1.16);
}
#chat .mes[data-chord-theme="nihong"][data-neon-cinema="1"] .nj-cinema-stage .nj-cinema-bot{
  position:absolute; left:0; right:0; bottom:0; height:16px;
  background:#050608; border-top:1px solid rgba(217,186,130,.22);
  pointer-events:none; user-select:none; z-index:2;
}
#chat .mes[data-chord-theme="nihong"][data-neon-cinema="1"] .nj-cinema-stage .nj-cinema-quote{
  position:relative; display:block; margin:11px 0; padding:9px 14px 9px 26px;
  border:none; border-left:2px solid #D9BA82; background:rgba(217,186,130,.085);
  color:#F0DEC0; border-radius:0 2px 2px 0; box-shadow:none;
}
#chat .mes[data-chord-theme="nihong"][data-neon-cinema="1"] .nj-cinema-stage .nj-cinema-quote p,
#chat .mes[data-chord-theme="nihong"][data-neon-cinema="1"] .nj-cinema-stage .nj-cinema-quote blockquote{
  margin:0 !important; padding:0 !important; border:none !important; background:transparent !important; box-shadow:none !important;
}
#chat .mes[data-chord-theme="nihong"][data-neon-cinema="1"] .nj-cinema-stage .nj-cinema-quote .nj-cinema-quote::before{
  display:none !important; content:none !important;
}
#chat .mes[data-chord-theme="nihong"][data-neon-cinema="1"] .nj-cinema-stage .nj-cinema-quote::before{
  content:"“"; position:absolute; left:8px; top:4px;
  font-family:Georgia,"Songti SC",serif; font-size:20px; line-height:1;
  color:rgba(217,186,130,.68); pointer-events:none;
}
#chat .mes[data-chord-theme="nihong"][data-neon-cinema="1"] .nj-cinema-stage .nj-cinema-masthead{
  position:relative; z-index:2; display:flex; align-items:center; gap:12px;
  margin:0 0 12px 0; padding:0 0 10px 0;
  border-bottom:1px solid rgba(217,186,130,.18);
}
#chat .mes[data-chord-theme="nihong"][data-neon-cinema="1"] .nj-cinema-stage .nj-cinema-av{
  position:relative; flex-shrink:0; width:62px; height:62px; border-radius:6px;
  overflow:hidden; border:1.5px solid rgba(217,186,130,.62);
  background:radial-gradient(circle at 50% 30%, rgba(217,186,130,.22), #0D1119 85%);
  display:flex; align-items:center; justify-content:center;
  font-size:22px; font-weight:900; color:#D9BA82;
}
#chat .mes[data-chord-theme="nihong"][data-neon-cinema="1"] .nj-cinema-stage .nj-cinema-av img{
  position:absolute; inset:0; width:100%; height:100%;
  object-fit:cover; object-position:center 16%; display:block;
}
#chat .mes[data-chord-theme="nihong"][data-neon-cinema="1"] .nj-cinema-stage .nj-cinema-meta{
  min-width:0; flex:1; display:flex; flex-direction:column; gap:2px;
}
#chat .mes[data-chord-theme="nihong"][data-neon-cinema="1"] .nj-cinema-stage .nj-cinema-eyebrow{
  font-family:"JetBrains Mono","Consolas",monospace; font-size:10px;
  letter-spacing:.12em; color:#D9BA82; opacity:.85; text-transform:uppercase;
}
#chat .mes[data-chord-theme="nihong"][data-neon-cinema="1"] .nj-cinema-stage .nj-cinema-speaker{
  font-size:19px; font-weight:900; color:#F4F5F2; letter-spacing:.04em; line-height:1.18;
}
#chat .mes[data-chord-theme="nihong"][data-neon-cinema="1"] .nj-cinema-stage .nj-cinema-sub{
  font-size:11.5px; color:#9BA5B4; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;
}

/* ===== <chord_live> / <chord_gig> 原生 DOM 演出卡与双轴旋转磁带旧楼折叠条 ===== */
.nj-neon-live, .nj-neon-gig{
  position:relative; margin:12px 0; font-family:"PingFang SC","Noto Sans SC","Microsoft YaHei",system-ui,sans-serif;
  color:#F4F5F2; box-sizing:border-box; text-shadow:none;
}
.nj-neon-live *, .nj-neon-gig *{ box-sizing:border-box; }
.nj-neon-live.is-archived,
.nj-neon-gig.is-archived{
  contain:layout style; content-visibility:auto; contain-intrinsic-size:auto 42px;
}
.nj-neon-live.is-archived-open,
.nj-neon-gig.is-archived-open{
  contain:layout style;
}
#chat .mes:not(.last_mes)[data-chord-theme="nihong"][data-neon-cinema="1"] .nj-cinema-stage{
  contain:layout style; content-visibility:auto; contain-intrinsic-size:auto 220px;
}
#chat .mes:not(.last_mes) .nj-neon-live:not(.is-archived):not(.is-archived-open),
#chat .mes:not(.last_mes) .nj-neon-gig:not(.is-archived):not(.is-archived-open),
#chat .mes:not(.last_mes) .nj-neon-gig-card,
#chat .mes:not(.last_mes) .nj-neon-live-card,
#chat .mes:not(.last_mes) .nj-neon-poster-frame{
  contain:layout style; content-visibility:auto; contain-intrinsic-size:auto 220px;
}
#chat .mes:not(.last_mes) .nj-neon-live.is-archived-open > .nj-neon-live-card,
#chat .mes:not(.last_mes) .nj-neon-gig.is-archived-open > .nj-neon-gig-card{
  content-visibility:visible;
}
.nj-neon-live.is-archived>.chord-arch-bar,
.nj-neon-live.is-archived-open>.chord-arch-bar,
.nj-neon-gig.is-archived>.chord-arch-bar,
.nj-neon-gig.is-archived-open>.chord-arch-bar{
  position:relative; display:flex; align-items:center; gap:8px;
  background:linear-gradient(92deg,#0E0D0C 0%,#181512 52%,#0E0D0C 100%);
  color:#D6CEBF; border:1px solid #3C3428; border-left:4px solid #D9BA82;
  font-family:"JetBrains Mono","Consolas",monospace; font-size:11px; padding:8px 12px; letter-spacing:.04em;
  box-shadow:3px 3px 0 rgba(0,0,0,.32);
}
.nj-neon-live.is-archived>.chord-arch-bar::before,
.nj-neon-gig.is-archived>.chord-arch-bar::before{
  content:"◉═◉"; display:inline-block; color:#00F5D4; font-weight:900; letter-spacing:1px;
  padding:1px 5px; border:1px solid rgba(0,245,212,.45); background:rgba(0,245,212,.08);
}
#chat .mes[data-chord-theme="nihong"].nj-neon-light .nj-neon-live.is-archived>.chord-arch-bar,
#chat .mes[data-chord-theme="nihong"].nj-neon-light .nj-neon-gig.is-archived>.chord-arch-bar{
  background:#F4F5F2; color:#0B0C0E; border:1.5px solid #0B0C0E; border-left-width:4px; box-shadow:4px 4px 0 #0B0C0E;
}

/* --- 形态 1：表频 / PK 唱片封面卡（P5R斜切 + P3R流光） --- */
.nj-neon-poster-frame{ padding:2px; background:var(--neon-holo,linear-gradient(115deg,#FF176B,#B84DFF 28%,#00F5D4 58%,#F4F5F2 80%,#FF176B)); box-shadow:0 14px 36px rgba(0,0,0,.46); }
.nj-neon-poster{ background:#08090C; color:#F4F5F2; overflow:hidden; position:relative; }
#chat .mes[data-chord-theme="nihong"].nj-neon-light .nj-neon-poster-frame{ padding:0; background:none; border:1.5px solid #0B0C0E; box-shadow:6px 6px 0 #0B0C0E; }
#chat .mes[data-chord-theme="nihong"].nj-neon-light .nj-neon-poster{ background:#F4F5F2; color:#0B0C0E; }

.nj-neon-hero{ position:relative; min-height:164px; background:#08090C; overflow:hidden; border-bottom:2px solid #F4F5F2; }
#chat .mes[data-chord-theme="nihong"].nj-neon-light .nj-neon-hero{ border-bottom:2px solid #0B0C0E; }
.nj-neon-slash-l{
  position:absolute; inset:0;
  background:radial-gradient(rgba(8,9,12,.26) 1.2px,transparent 1.2px),linear-gradient(125deg,#00F5D4 0%,#00B8A9 72%,#083B3F 100%);
  background-size:8px 8px,100% 100%;
  clip-path:polygon(0 0,calc(var(--split,52%) + 7%) 0,calc(var(--split,52%) - 7%) 100%,0 100%);
  transition:clip-path .34s cubic-bezier(.22,1,.36,1);
}
.nj-neon-slash-r{
  position:absolute; inset:0;
  background:repeating-linear-gradient(-45deg,rgba(8,9,12,.16) 0 4px,transparent 4px 10px),linear-gradient(135deg,#2A0619 0%,#B81253 38%,#FF176B 100%);
  clip-path:polygon(calc(var(--split,52%) + 7%) 0,100% 0,100% 100%,calc(var(--split,52%) - 7%) 100%);
  transition:clip-path .34s cubic-bezier(.22,1,.36,1);
}
.nj-neon-seam{
  position:absolute; top:-14px; bottom:-14px; left:var(--split,52%); width:4px; background:#F4F5F2;
  transform:translateX(-50%) rotate(15deg); box-shadow:0 0 14px rgba(255,255,255,.88); z-index:3;
  transition:left .34s cubic-bezier(.22,1,.36,1);
}
.nj-neon-vs{
  position:absolute; left:var(--split,52%); top:56%; transform:translate(-50%,-50%) skewX(-14deg) rotate(-6deg);
  background:#08090C; color:#F4F5F2; border:2px solid #F4F5F2; box-shadow:3px 3px 0 #000;
  font-family:"Arial Black","Impact",sans-serif; font-style:italic; font-size:18px; padding:1px 9px; z-index:4;
  transition:left .34s cubic-bezier(.22,1,.36,1);
}
.nj-neon-combo{
  position:absolute; left:var(--split,52%); top:24%; transform:translate(-50%,-50%) skewX(-12deg) scale(.85);
  background:#FFB020; color:#08090C; border:1.5px solid #08090C; box-shadow:2px 2px 0 #08090C;
  font-family:"Arial Black","Impact",sans-serif; font-style:italic; font-size:10.5px; padding:1px 7px; z-index:6;
  opacity:0; pointer-events:none; transition:left .34s cubic-bezier(.22,1,.36,1),opacity .2s ease; white-space:nowrap;
}
.nj-neon-combo.is-on{ opacity:1; transform:translate(-50%,-50%) skewX(-12deg) scale(1); }
.nj-neon-combo.is-pop{ animation:njNeonPop .3s cubic-bezier(.2,1.5,.4,1); }
@keyframes njNeonPop{ 0%{transform:translate(-50%,-50%) skewX(-12deg) scale(.78)} 55%{transform:translate(-50%,-58%) skewX(-12deg) scale(1.22)} 100%{transform:translate(-50%,-50%) skewX(-12deg) scale(1)} }

/* 左右双向阵营扫光层（纯 transform/opacity GPU 合成） */
.nj-neon-sweep{ position:absolute; inset:0; pointer-events:none; z-index:5; opacity:0; }
.nj-neon-sweep.sweep-left{
  background:linear-gradient(100deg,transparent 15%,rgba(0,245,212,.52) 50%,transparent 85%);
  animation:njSweepLR .56s ease-out forwards;
}
.nj-neon-sweep.sweep-right{
  background:linear-gradient(260deg,transparent 15%,rgba(255,23,107,.54) 50%,transparent 85%);
  animation:njSweepRL .56s ease-out forwards;
}
.nj-neon-sweep.sweep-gold{
  background:linear-gradient(105deg,transparent 18%,rgba(255,226,138,.52) 50%,transparent 82%);
  animation:njSweepLR .56s ease-out forwards;
}
@keyframes njSweepLR{ 0%{opacity:1;transform:translateX(-100%)} 100%{opacity:0;transform:translateX(100%)} }
@keyframes njSweepRL{ 0%{opacity:1;transform:translateX(100%)} 100%{opacity:0;transform:translateX(-100%)} }

.nj-neon-htop{ position:relative; z-index:5; display:flex; justify-content:space-between; align-items:flex-start; gap:8px; padding:10px 12px 0; }
.nj-neon-onair{
  display:inline-flex; align-items:center; gap:6px; background:#F4F5F2; color:#08090C; padding:3px 9px;
  font-family:"JetBrains Mono","Consolas",monospace; font-size:10px; font-weight:900; letter-spacing:.1em;
  box-shadow:3px 3px 0 #08090C; transform:rotate(-1.4deg);
}
.nj-neon-dot{ width:6px; height:6px; border-radius:50%; background:#FF176B; }
.nj-neon-heatbox{ display:flex; align-items:center; gap:8px; background:rgba(8,9,12,.92); padding:4px 9px; border-left:3px solid #00F5D4; box-shadow:3px 3px 0 rgba(0,0,0,.65); }
.nj-neon-eq{ width:22px; height:22px; flex-shrink:0; }
.nj-neon-eq rect{ transform-box:fill-box; transform-origin:center bottom; }
.nj-neon-hnum{ font-family:"Arial Black","Impact",sans-serif; font-style:italic; font-size:25px; line-height:.92; color:#F4F5F2; font-variant-numeric:tabular-nums; }
.nj-neon-hsub{ font-family:"JetBrains Mono","Consolas",monospace; font-size:8px; letter-spacing:.12em; color:#00F5D4; text-align:right; }

.nj-neon-fighters{ position:relative; z-index:4; display:flex; justify-content:space-between; align-items:flex-end; padding:14px 14px 12px; gap:10px; }
.nj-neon-f{ display:flex; flex-direction:column; min-width:0; max-width:46%; }
.nj-neon-f.is-r{ text-align:right; align-items:flex-end; }
.nj-neon-frole{ font-family:"JetBrains Mono","Consolas",monospace; font-size:9px; font-weight:800; letter-spacing:.12em; padding:1px 6px; background:#08090C; color:#F4F5F2; width:fit-content; margin-bottom:3px; }
.nj-neon-fname{ font-size:18px; font-weight:900; color:#08090C; text-shadow:0 1px 0 rgba(255,255,255,.45); overflow:hidden; text-overflow:ellipsis; white-space:nowrap; max-width:100%; }
.nj-neon-f.is-r .nj-neon-fname{ color:#F4F5F2; text-shadow:2px 2px 0 rgba(8,9,12,.85); }
.nj-neon-fpct{ font-family:"Arial Black","Impact",sans-serif; font-style:italic; font-size:38px; line-height:.88; color:#08090C; }
.nj-neon-f.is-r .nj-neon-fpct{ color:#F4F5F2; text-shadow:2px 2px 0 rgba(8,9,12,.85); }

.nj-neon-tags{ position:relative; z-index:6; display:flex; flex-wrap:wrap; gap:7px; padding:0 12px; margin-top:-10px; margin-bottom:9px; }
.nj-neon-tag{ font-size:10.5px; font-weight:900; padding:2px 9px; border:1.5px solid #08090C; box-shadow:2px 2px 0 #000; }
.nj-neon-tag.t0{ background:#F4F5F2; color:#08090C; transform:rotate(-1.3deg); }
.nj-neon-tag.t1{ background:#00F5D4; color:#08090C; transform:rotate(1deg); }
.nj-neon-tag.t2{ background:#FF176B; color:#FFF; transform:rotate(-.7deg); }

.nj-neon-lower{ padding:2px 12px 12px; display:flex; flex-direction:column; gap:8px; }
.nj-neon-sc{
  position:relative; overflow:hidden; display:flex; align-items:center; justify-content:space-between; gap:8px;
  padding:6px 10px; font-size:11.5px; color:#FBF0D6;
  background:repeating-linear-gradient(-55deg,rgba(255,255,255,.07) 0 3px,transparent 3px 9px),linear-gradient(108deg,rgba(174,114,14,.38) 0%,rgba(255,198,72,.26) 48%,rgba(255,23,107,.16) 100%);
  border:1px solid rgba(255,206,92,.58); border-left:4px solid #FFB020;
  clip-path:polygon(0 0,100% 0,calc(100% - 7px) 100%,0 100%);
}
.nj-neon-sc::after{
  content:""; position:absolute; top:0; bottom:0; left:0; width:34%; pointer-events:none;
  background:linear-gradient(105deg,transparent,rgba(255,244,200,.36) 50%,transparent);
  transform:translateX(-140%);
}
#chat .mes[data-chord-theme="nihong"].nj-neon-light .nj-neon-sc{
  background:linear-gradient(108deg,#FFE8A3 0%,#FFD05B 55%,#FFC145 100%); border:1.5px solid #0B0C0E; border-left-width:4px; color:#0B0C0E;
}
.nj-neon-sc-tag{
  display:inline-block; font-family:"JetBrains Mono","Consolas",monospace; font-size:9px; font-weight:900;
  padding:1px 5px; margin-right:6px; background:linear-gradient(112deg,#B67E1E,#FFE28A 48%,#FF9E2C); color:#160F04;
}
.nj-neon-sc-amt{ font-family:"JetBrains Mono","Consolas",monospace; font-size:11px; font-weight:900; color:#FFD666; background:rgba(8,9,12,.85); padding:2px 7px; flex-shrink:0; }

/* 分级灯牌弹幕流 */
.nj-neon-dm{ display:flex; flex-direction:column; gap:5px; padding:4px 0 4px 9px; border-left:2px solid rgba(255,255,255,.18); font-size:12px; line-height:1.48; }
#chat .mes[data-chord-theme="nihong"].nj-neon-light .nj-neon-dm{ border-left-color:#0B0C0E; color:#121419; }
.nj-neon-dm-row{ display:flex; gap:6px; align-items:baseline; padding:2px 6px; border-radius:2px; background:rgba(255,255,255,.03); }
.nj-neon-dm-row.is-vip{ background:rgba(255,176,32,.11); border-left:2px solid #FFB020; }
.nj-neon-dm-row.is-holo{ background:rgba(0,245,212,.09); border-left:2px solid #00F5D4; }
#chat .mes[data-chord-theme="nihong"].nj-neon-light .nj-neon-dm-row{ background:rgba(11,12,14,.04); }
#chat .mes[data-chord-theme="nihong"].nj-neon-light .nj-neon-dm-row.is-vip{ background:rgba(255,176,32,.18); }
.nj-neon-fb{ font-family:"JetBrains Mono","Consolas",monospace; font-size:8.5px; font-weight:900; padding:1px 5px; flex-shrink:0; clip-path:polygon(3px 0,100% 0,calc(100% - 3px) 100%,0 100%); }
.nj-neon-fb.c{ background:#00F5D4; color:#08090C; }
.nj-neon-fb.m{ background:#FF176B; color:#FFF; }
.nj-neon-fb.g{ background:#FFB020; color:#08090C; }
.nj-neon-fb.h{ background:linear-gradient(90deg,#00F5D4,#B84DFF); color:#08090C; }
.nj-neon-du{ font-family:"JetBrains Mono","Consolas",monospace; font-size:10px; font-weight:800; color:#00F5D4; flex-shrink:0; }
#chat .mes[data-chord-theme="nihong"].nj-neon-light .nj-neon-du{ color:#007E6E; }

.nj-neon-acts{ display:flex; flex-wrap:wrap; gap:7px; padding-top:3px; }
.nj-neon-btn{
  font-size:11.5px; font-weight:800; padding:6px 11px; border:none; cursor:pointer;
  clip-path:polygon(7px 0,100% 0,calc(100% - 7px) 100%,0 100%); transition:transform .14s ease;
}
.nj-neon-btn:hover{ transform:translateY(-1px); }
.nj-neon-btn.b-c{ background:#00F5D4; color:#08090C; }
.nj-neon-btn.b-m{ background:#FF176B; color:#FFF; }
.nj-neon-btn.b-p{ background:#F4F5F2; color:#08090C; }
.nj-neon-btn.b-g{ background:#D9BA82; color:#08090C; }
#chat .mes[data-chord-theme="nihong"].nj-neon-light .nj-neon-btn.b-p{ background:#0B0C0E; color:#F4F5F2; }

/* --- 形态 2 & 3：里频暗网 & 炎上警报卡（GPU 合成伪元素警示条） --- */
.nj-neon-dn{ background:#0A0A0C; border:1.5px solid #2A251B; color:#EFECE6; overflow:hidden; position:relative; }
.nj-neon-dn.is-flame{ border-color:#541524; border-left:3.5px solid #FF1F4B; }
#chat .mes[data-chord-theme="nihong"].nj-neon-light .nj-neon-dn{ border:1.5px solid #0B0C0E; box-shadow:6px 6px 0 #0B0C0E; }
.nj-neon-seal{
  position:relative; overflow:hidden; background:#FFB020; color:#09090A; padding:6px 12px;
  display:flex; align-items:center; justify-content:space-between; gap:8px;
  font-family:"JetBrains Mono","Consolas",monospace; font-size:10px; font-weight:900; letter-spacing:.1em;
}
.nj-neon-dn.is-flame .nj-neon-seal{ background:#16070B; color:#FFF; }
.nj-neon-dn.is-flame .nj-neon-seal::before{
  content:""; position:absolute; top:0; bottom:0; left:0; width:calc(100% + 56px); pointer-events:none;
  background-image:repeating-linear-gradient(-45deg,rgba(255,31,75,.88) 0 10px,rgba(20,7,11,.96) 10px 20px);
  background-size:28.284px 28.284px; will-change:transform;
}
.nj-neon-dn.is-flame .nj-neon-seal span{ position:relative; z-index:2; background:rgba(10,6,8,.88); padding:2px 7px; border-left:2px solid #FFF; }
.nj-neon-dn-body{ position:relative; padding:13px 15px; display:flex; flex-direction:column; gap:10px; }
.nj-neon-vf{ position:absolute; width:11px; height:11px; border-style:solid; border-color:rgba(255,176,32,.48); pointer-events:none; }
.nj-neon-dn.is-flame .nj-neon-vf{ border-color:rgba(255,31,75,.65); }
.nj-neon-vf.tl{ top:6px; left:8px; border-width:1.5px 0 0 1.5px; }
.nj-neon-vf.tr{ top:6px; right:8px; border-width:1.5px 1.5px 0 0; }
.nj-neon-vf.bl{ bottom:6px; left:8px; border-width:0 0 1.5px 1.5px; }
.nj-neon-vf.br{ bottom:6px; right:8px; border-width:0 1.5px 1.5px 0; }
.nj-neon-sig{ display:flex; align-items:center; justify-content:space-between; gap:10px; padding:5px 9px; background:#12110E; border:1px solid #2A251B; font-family:"JetBrains Mono","Consolas",monospace; font-size:9.5px; color:#FFB020; }
.nj-neon-fseal{
  display:flex; align-items:center; justify-content:space-between; gap:8px; padding:5.5px 10px;
  background:repeating-linear-gradient(-45deg,rgba(255,31,75,.2) 0 7px,rgba(18,7,11,.92) 7px 14px);
  border:1px solid rgba(255,31,75,.6); border-left:3px solid #FF1F4B;
}
.nj-neon-ftag{ display:inline-flex; align-items:center; gap:6px; background:#FF1F4B; color:#FFF; padding:2px 8px; font-family:"JetBrains Mono","Consolas",monospace; font-size:10px; font-weight:900; }
.nj-neon-fdot{ width:6px; height:6px; border-radius:50%; background:#FFF; }
.nj-neon-fheat{ font-family:"JetBrains Mono","Consolas",monospace; font-size:10px; font-weight:800; color:#FF9BB0; }
.nj-neon-dn-title{ font-size:15.5px; font-weight:900; color:#FFF; line-height:1.34; }
.nj-neon-dn-title em{ font-style:normal; font-family:"JetBrains Mono","Consolas",monospace; font-size:9.5px; padding:2px 6px; margin-right:6px; background:#F4F5F2; color:#08090C; vertical-align:middle; }
.nj-neon-dn-text{ font-size:12.8px; line-height:1.66; color:#D6D1C7; }
.nj-neon-vp{ background:#131210; border:1px solid #2D281E; padding:8px 10px; display:flex; flex-direction:column; gap:6px; }
.nj-neon-dn.is-flame .nj-neon-vp{ background:#180E11; border-color:#4D1926; }
.nj-neon-vp-hd{ display:flex; justify-content:space-between; font-family:"JetBrains Mono","Consolas",monospace; font-size:10px; font-weight:800; }
.nj-neon-vp-bar{ height:10px; background:#23201B; display:flex; overflow:hidden; position:relative; }
.nj-neon-vp-l{ height:100%; background:linear-gradient(90deg,#00A896,#00F5D4); transition:width .35s ease; }
.nj-neon-vp-r{ height:100%; flex:1; background:linear-gradient(90deg,#C77D0A,#FFB020); }
.nj-neon-dn.is-flame .nj-neon-vp-r{ background:linear-gradient(90deg,#A31032,#FF1F4B); }
.nj-neon-vp-sweep{ position:absolute; inset:0; width:36%; background:linear-gradient(105deg,transparent,rgba(255,255,255,.28) 50%,transparent); transform:translateX(-120%); pointer-events:none; }
.nj-neon-log{ font-family:"JetBrains Mono","Consolas",monospace; font-size:10.5px; line-height:1.58; padding:7px 10px; background:#131210; border-left:3px solid #FFB020; color:#E2CFA8; white-space:pre-line; }
.nj-neon-dn.is-flame .nj-neon-log{ background:#180E11; border-left-color:#FF1F4B; color:#F6BDC8; }

/* --- 形态 4：<chord_gig> 概念图 3 印刷演出卡（双模高对比 + 桌面 <=220px + 旧楼 38px 磁带折叠） --- */
.nj-neon-gig-tape{
  display:none; width:100%; height:38px; padding:0 12px; align-items:center; justify-content:space-between; gap:10px;
  cursor:pointer; border:2px solid var(--c4-line,#0B0C0E);
  background:linear-gradient(90deg,#00F5D4 0%,#FF176B 100%) top/100% 3px no-repeat, var(--c4-bg,#0C0E13);
  color:var(--ink-main,#F4F5F2); font-family:var(--neon-mono,"JetBrains Mono","Consolas",monospace);
  font-size:11px; font-weight:800; box-shadow:4px 4px 0 #0B0C0E;
}
.nj-neon-gig-tape-l{ min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.nj-neon-gig-tape-r{ flex-shrink:0; color:#00F5D4; font-weight:900; }
#chat .mes[data-chord-theme="nihong"].nj-neon-light .nj-neon-gig-tape-r{ color:#0B0C0E; }
.nj-neon-gig.is-archived > .nj-neon-gig-tape,
.nj-neon-gig.is-archived-open > .nj-neon-gig-tape{ display:flex; }
.nj-neon-gig.is-archived > .nj-neon-gig-card{ display:none; }
.nj-neon-gig.is-archived-open > .nj-neon-gig-card{ margin-top:4px; }

.nj-neon-gig-card,
#chat .mes_text .nj-neon-gig-card,
#chat .mes_text .nj-neon-live-card{
  background:var(--c4-bg,#0C0E13); color:var(--ink-main,#F4F5F2);
  border:2px solid var(--c4-line,rgba(244,245,242,.28));
  box-shadow:var(--c4-shadow,6px 6px 0 #050608);
  overflow:hidden; position:relative; contain:layout style;
}
#chat .mes_text .nj-neon-gig-card img,
#chat .mes_text .nj-neon-live-card img{
  max-width:100%; max-height:none; margin:0; padding:0; border:none; border-radius:0;
}
#chat .mes_text .nj-neon-gig-card p,
#chat .mes_text .nj-neon-live-card p{
  margin:0; line-height:1.45;
}
#chat .mes_text .nj-neon-gig-card button,
#chat .mes_text .nj-neon-live-card button{
  margin:0; font-family:inherit; background-image:none;
}
#chat .mes[data-chord-theme="nihong"].nj-neon-light .nj-neon-gig-card{
  border:2px solid #0B0C0E; box-shadow:4px 4px 0 #00F5D4, 6px 6px 0 #0B0C0E;
}
.nj-neon-gig-hd{
  position:relative; display:flex; justify-content:space-between; align-items:center; gap:10px;
  padding:11px 12px 8px; background:#08090C; color:#FFFFFF;
  border-bottom:2px solid #0B0C0E;
}
.nj-neon-gig-hd::before{
  content:""; position:absolute; left:0; right:0; top:0; height:5px; pointer-events:none;
  background:repeating-linear-gradient(90deg,rgba(255,255,255,.36) 0 1px,transparent 1px 7px);
}
.nj-neon-gig-hd-l{ min-width:0; flex:1; display:flex; align-items:center; gap:9px; flex-wrap:wrap; }
.nj-neon-gig-sticker{
  display:inline-flex; align-items:center; flex-shrink:0;
  padding:2px 8px; background:#F4F2E8; color:#08090C;
  border:1.5px solid #08090C; box-shadow:2px 2px 0 #00F5D4;
  font-family:var(--neon-mono,"JetBrains Mono","Consolas",monospace);
  font-size:9.5px; font-weight:900; letter-spacing:.06em; transform:rotate(-2deg);
}
.nj-neon-gig-title{
  min-width:0; font-size:15px; font-weight:900; line-height:1.22; color:#FFFFFF !important;
  letter-spacing:.02em; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;
}
.nj-neon-gig-hstat{ flex-shrink:0; display:flex; flex-direction:column; align-items:flex-end; gap:1px; }
.nj-neon-gig-hrow{ display:flex; align-items:center; gap:6px; color:#00F5D4; }
.nj-neon-gig-hnum{
  font-family:var(--neon-disp,"Arial Black","Impact",sans-serif);
  font-style:italic; font-size:22px; line-height:.95; color:#00F5D4; letter-spacing:-.02em;
}
.nj-neon-gig-eq{ display:block; color:#00F5D4; flex-shrink:0; }
.nj-neon-gig-hsub{
  font-family:var(--neon-mono,"JetBrains Mono","Consolas",monospace);
  font-size:9px; font-weight:800; color:#D6DCE8; letter-spacing:.05em; white-space:nowrap;
}
.nj-neon-gig-sea{
  position:relative; min-height:22px; width:100%; overflow:hidden; padding:3px 12px;
  display:flex; align-items:center; justify-content:space-between; gap:12px;
  font-family:var(--neon-mono,"JetBrains Mono","Consolas",monospace);
  font-size:9.5px; font-weight:900; letter-spacing:.05em; color:#08090C;
  border-bottom:2px solid #0B0C0E;
  background:radial-gradient(circle,rgba(8,9,12,.18) 1px,transparent 1.1px) 0 0/5px 5px,
             var(--gig-sea,linear-gradient(90deg,#00F5D4 0%,#B84DFF 50%,#FF176B 100%));
}
.nj-neon-gig-sea-txt{ position:relative; z-index:1; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.nj-neon-gig-sea-r{ position:relative; z-index:1; display:inline-flex; align-items:center; gap:10px; flex-shrink:0; }
.nj-neon-gig-barcode{
  width:56px; height:12px; display:inline-block; flex-shrink:0;
  background:repeating-linear-gradient(90deg,#08090C 0 2px,transparent 2px 3.5px,#08090C 3.5px 4.5px,transparent 4.5px 7px,#08090C 7px 9px,transparent 9px 11px);
}
.nj-neon-gig-band{ font-size:9.5px; font-weight:900; color:#08090C; white-space:nowrap; }
.nj-neon-gig-sea::after{
  content:""; position:absolute; inset:0; width:32%;
  background:linear-gradient(100deg,transparent,rgba(255,255,255,.52) 50%,transparent);
  transform:translateX(-140%); pointer-events:none;
}
.nj-neon-gig-bd{
  padding:8px 11px 9px; display:flex; flex-direction:column; gap:6px;
  background:radial-gradient(circle,rgba(11,12,14,.08) 1px,transparent 1.1px) 0 0/6px 6px, var(--c4-bg,#0C0E13);
}
.nj-neon-gig-cpos{
  position:relative; display:flex; align-items:center; gap:9px; padding:6px 10px 6px 0;
  background:#0C0F14; color:#F4F5F2; border:1.5px solid #0B0C0E;
}
.nj-neon-gig-cbar{
  align-self:stretch; width:16px; flex-shrink:0; background:#FF176B; color:#08090C;
  display:flex; align-items:center; justify-content:center;
  font-family:var(--neon-mono,"JetBrains Mono","Consolas",monospace);
  font-size:7.5px; font-weight:900; writing-mode:vertical-rl; letter-spacing:.06em;
}
.nj-neon-gig-cbody{ min-width:0; flex:1; display:flex; flex-direction:column; gap:2px; }
.nj-neon-gig-ctag{
  font-family:var(--neon-mono,"JetBrains Mono","Consolas",monospace);
  font-size:10.5px; font-weight:900; letter-spacing:.05em; color:#FFFFFF;
}
.nj-neon-gig-cmsg{
  font-size:11.5px; line-height:1.38; color:#E6EAF2;
  display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden;
}
.nj-neon-gig-stamp{ flex-shrink:0; color:rgba(244,245,242,.86); opacity:.92; transform:rotate(-10deg); line-height:0; }
.nj-neon-gig-setlist{ display:flex; flex-wrap:wrap; gap:6px; align-items:center; }
.nj-neon-gig-track{
  display:inline-flex; align-items:stretch; max-width:100%; overflow:hidden;
  background:#0C0F14; color:#F4F5F2; border:1.5px solid #0B0C0E;
  font-family:var(--neon-mono,"JetBrains Mono","Consolas",monospace); font-size:10px; font-weight:800;
}
.nj-neon-gig-idx{ padding:2px 5px 2px 7px; color:#00F5D4; font-weight:900; flex-shrink:0; }
.nj-neon-gig-tname{ padding:2px 7px 2px 0; max-width:150px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; color:#F4F5F2; }
.nj-neon-gig-spine{
  display:inline-flex; align-items:center; justify-content:center; width:12px;
  font-size:6.5px; font-weight:900; writing-mode:vertical-rl; background:#00F5D4; color:#08090C;
}
.nj-neon-gig-track.is-t1 .nj-neon-gig-spine{ background:#C9D1D9; }
.nj-neon-gig-track.is-t2 .nj-neon-gig-spine{ background:#FF176B; color:#FFFFFF; }
.nj-neon-gig-encore{
  display:flex; align-items:center; gap:8px;
  font-family:var(--neon-mono,"JetBrains Mono","Consolas",monospace); font-size:10px; font-weight:900;
  color:var(--ink-main,#F4F5F2);
}
.nj-neon-gig-elbl{ flex-shrink:0; white-space:nowrap; }
.nj-neon-gig-ebar{
  position:relative; flex:1; height:10px; background:#141822; overflow:hidden;
  border:1.5px solid var(--c4-line,#0B0C0E);
}
#chat .mes[data-chord-theme="nihong"].nj-neon-light .nj-neon-gig-ebar{ background:#E2E4DF; border-color:#0B0C0E; }
.nj-neon-gig-ebar::before{
  content:""; position:absolute; inset:0; pointer-events:none; z-index:2;
  background:repeating-linear-gradient(90deg,rgba(11,12,14,.28) 0 1px,transparent 1px 10px);
}
.nj-neon-gig-efill{
  height:100%; transition:width .28s ease;
  background:repeating-linear-gradient(-45deg,rgba(8,9,12,.20) 0 4px,transparent 4px 8px),
             linear-gradient(90deg,#00F5D4 0%,#B84DFF 50%,#FF176B 100%);
}
.nj-neon-gig-enum{ flex-shrink:0; font-family:var(--neon-mono,monospace); font-size:11px; color:var(--ink-main,#F4F5F2); }
.nj-neon-gig-acts{
  display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:7px; padding-top:2px;
}
.nj-neon-gig-btn{
  appearance:none; -webkit-appearance:none; cursor:pointer;
  min-height:32px; padding:4px 7px; border-radius:0;
  font-size:11px; font-weight:900; line-height:1.15; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;
  transform:skewX(-10deg); transition:transform .12s ease, background .14s ease;
  display:inline-flex; align-items:center; justify-content:center;
}
.nj-neon-gig-btn > span{ display:inline-block; transform:skewX(10deg); overflow:hidden; text-overflow:ellipsis; }
.nj-neon-gig-btn.is-sec{
  background:var(--c4-surface,#13161E); color:var(--ink-main,#F4F5F2);
  border:1.5px solid var(--c4-line,rgba(244,245,242,.45)); box-shadow:3px 3px 0 #0B0C0E;
}
.nj-neon-gig-btn.is-sec:hover{ border-color:#00F5D4; color:#00F5D4; transform:skewX(-10deg) translateY(-1px); }
#chat .mes[data-chord-theme="nihong"].nj-neon-light .nj-neon-gig-btn.is-sec{
  background:#FFFFFF; color:#0B0C0E; border:1.5px solid #0B0C0E; box-shadow:3px 3px 0 #0B0C0E;
}
#chat .mes[data-chord-theme="nihong"].nj-neon-light .nj-neon-gig-btn.is-sec:hover{
  background:#0B0C0E; color:#00F5D4;
}
.nj-neon-gig-btn.is-pri{
  background:linear-gradient(108deg,#B8862E 0%,#E8CA82 50%,#C4933A 100%);
  color:#08090C !important; border:1.5px solid #08090C; box-shadow:4px 4px 0 #0B0C0E;
}
.nj-neon-gig-btn.is-pri:hover{ transform:skewX(-10deg) translateY(-1px); filter:brightness(1.06); }

/* ===== 性能红线：常驻动效仅在最新未折叠楼层单活（全部纯 transform/opacity） ===== */
#chat .mes.last_mes .nj-neon-live:not(.is-archived):not(.is-archived-open) .nj-neon-eq rect{ animation:njEq .78s ease-in-out infinite alternate; }
#chat .mes.last_mes .nj-neon-live:not(.is-archived):not(.is-archived-open) .nj-neon-eq rect:nth-child(2){ animation-duration:.62s; animation-delay:.12s; }
#chat .mes.last_mes .nj-neon-live:not(.is-archived):not(.is-archived-open) .nj-neon-eq rect:nth-child(3){ animation-duration:.54s; animation-delay:.22s; }
#chat .mes.last_mes .nj-neon-live:not(.is-archived):not(.is-archived-open) .nj-neon-eq rect:nth-child(4){ animation-duration:.70s; animation-delay:.08s; }
#chat .mes.last_mes .nj-neon-live:not(.is-archived):not(.is-archived-open) .nj-neon-eq rect:nth-child(5){ animation-duration:.66s; animation-delay:.18s; }
#chat .mes.last_mes .nj-neon-live:not(.is-archived):not(.is-archived-open) .nj-neon-dn.is-flame .nj-neon-seal::before{ animation:njHazard 2.2s linear infinite; }
#chat .mes.last_mes .nj-neon-live:not(.is-archived):not(.is-archived-open) .nj-neon-fdot{ animation:njBeacon 2.1s ease-in-out infinite; }
#chat .mes.last_mes .nj-neon-live:not(.is-archived):not(.is-archived-open) .nj-neon-vp-sweep{ animation:njBarSweep 3.8s ease-in-out infinite; }
#chat .mes.last_mes .nj-neon-live:not(.is-archived):not(.is-archived-open) .nj-neon-sc::after{ animation:njBarSweep 4.2s ease-in-out infinite; }
#chat .mes.last_mes .nj-neon-gig:not(.is-archived):not(.is-archived-open) .nj-neon-gig-sea::after{ animation:njBarSweep 3.4s ease-in-out infinite; }
@keyframes njEq{ 0%{transform:scaleY(.28)} 100%{transform:scaleY(1)} }
@keyframes njHazard{ from{transform:translateX(0)} to{transform:translateX(-28.284px)} }
@keyframes njBeacon{ 0%,100%{transform:scale(.92);opacity:.72} 50%{transform:scale(1.18);opacity:1} }
@keyframes njBarSweep{ 0%,28%{transform:translateX(-140%)} 72%,100%{transform:translateX(360%)} }

/* 大本营内嵌先锋人气总榜与排练台样式（兼容亮/暗壳体变量） */
.nj-neon-camp-card{ border:1.5px solid rgba(217,186,130,.45); background:#090B10; color:#F3F4F6; padding:10px 12px; border-radius:2px; margin-top:8px; box-shadow:4px 4px 0 rgba(0,0,0,.35); text-shadow:none; }
.nj-neon-camp-top{ display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap; padding-bottom:8px; border-bottom:1px solid rgba(217,186,130,.22); }
.nj-neon-camp-rep{ font-family:"Arial Black","Impact",sans-serif; font-style:italic; font-size:32px; line-height:.9; color:#00F5D4; }
.nj-neon-camp-tiers{ display:grid; grid-template-columns:repeat(5,1fr); gap:3px; margin-top:6px; }
.nj-neon-camp-t{ font-size:9.5px; text-align:center; padding:3px 2px; border:1px solid rgba(255,255,255,.14); color:#8A91A2; }
.nj-neon-camp-t.pass{ border-color:rgba(0,245,212,.45); color:#E6E9EE; }
.nj-neon-camp-t.now{ background:#00F5D4; color:#08090C; border-color:#00F5D4; font-weight:900; }
.nj-neon-camp-exp{ margin:8px 0; padding:7px 8px; background:rgba(255,255,255,.03); border:1px solid rgba(217,186,130,.22); }
.nj-neon-exp-bar{ position:relative; height:7px; margin:5px 0; background:linear-gradient(90deg,#27303F 0%,#00F5D4 42%,#FFB020 70%,#FF176B 100%); }
.nj-neon-exp-nd{ position:absolute; top:-4px; width:4px; height:15px; background:#F4F5F2; box-shadow:0 0 0 1.5px #08090C; transform:translateX(-50%); }
.nj-neon-exp-scale{ display:flex; justify-content:space-between; font-size:9px; font-family:"JetBrains Mono","Consolas",monospace; color:#8E94A0; }
.nj-neon-miku{ padding:1.5px; background:linear-gradient(115deg,#FF176B,#B84DFF 28%,#00F5D4 58%,#F4F5F2 80%,#FF176B); margin-bottom:6px; }
.nj-neon-miku-in{ background:linear-gradient(105deg,#0D161A 0%,#11131B 58%,#1D0E19 100%); padding:7px 9px; color:#F4F5F2; }
.nj-neon-det{ margin-bottom:4px; background:#12151D; border-left:3px solid transparent; transition:border-color .15s ease; }
.nj-neon-det[open]{ border-left-color:#FF176B; }
.nj-neon-det>summary{ list-style:none; cursor:pointer; display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:6px 8px; padding:6px 8px; font-size:12px; }
.nj-neon-det>summary::-webkit-details-marker{ display:none; }
.nj-neon-det-bd{ padding:7px 10px 8px; border-top:1px dashed rgba(217,186,130,.24); font-size:11px; color:#C4CAD6; background:#0D1017; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; }
.nj-neon-pkbtn{ font-family:"JetBrains Mono","Consolas",monospace; font-size:10px; font-weight:800; padding:3px 8px; border:1px solid #FF176B; background:#FF176B; color:#FFF; cursor:pointer; }
.nj-neon-up{ color:#00F5D4; font-family:"JetBrains Mono","Consolas",monospace; font-size:10px; font-weight:800; }
.nj-neon-dn-num{ color:#FF5C8D; font-family:"JetBrains Mono","Consolas",monospace; font-size:10px; font-weight:800; }

/* Livehouse 排练与重力场台（折叠头 3 徽章 + 2 列卡片 + 时段锁章） */
.nj-neon-lh{ border:1.5px solid rgba(217,186,130,.45); background:#090B10; color:#F3F4F6; border-radius:2px; margin-top:8px; overflow:hidden; box-shadow:4px 4px 0 rgba(0,0,0,.35); text-shadow:none; }
.nj-neon-lh>summary{ list-style:none; cursor:pointer; display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap; padding:8px 10px; font-size:12px; font-weight:800; background:linear-gradient(96deg,rgba(217,186,130,.14),rgba(0,245,212,.08)); }
.nj-neon-lh>summary::-webkit-details-marker{ display:none; }
.nj-neon-lh-badges{ display:inline-flex; align-items:center; gap:4px; font-family:"JetBrains Mono","Consolas",monospace; font-size:10px; }
.nj-neon-lh-b{ padding:1px 6px; border:1px solid rgba(255,255,255,.22); background:#141824; color:#E6E9EE; font-weight:800; }
.nj-neon-lh-b.re{ border-color:rgba(0,245,212,.55); color:#00F5D4; }
.nj-neon-lh-b.sy{ border-color:rgba(217,186,130,.6); color:#D9BA82; }
.nj-neon-lh-b.rf{ border-color:rgba(255,176,32,.55); color:#FFB020; }
.nj-neon-lh-b.rf.warn{ border-color:#FF1F4B; background:rgba(255,31,75,.22); color:#FF9BB0; }
.nj-neon-lh-bd{ padding:10px; display:flex; flex-direction:column; gap:8px; border-top:1px solid rgba(217,186,130,.2); }
.nj-neon-lh-stat{ display:flex; flex-direction:column; gap:5px; }
.nj-neon-lh-row{ display:flex; flex-direction:column; gap:3px; font-size:11px; }
.nj-neon-lh-row-hd{ display:flex; justify-content:space-between; font-family:"JetBrains Mono","Consolas",monospace; font-size:10.5px; }
.nj-neon-lh-bar{ height:7px; background:#1B202C; border-radius:2px; overflow:hidden; }
.nj-neon-lh-fill{ height:100%; transition:width .25s ease; }
.nj-neon-lh-fill.re{ background:linear-gradient(90deg,#00A896,#00F5D4); }
.nj-neon-lh-fill.sy{ background:linear-gradient(90deg,#9E7B3B,#D9BA82); }
.nj-neon-lh-fill.rf{ background:linear-gradient(90deg,#D97706,#FFB020); }
.nj-neon-lh-fill.rf.warn{ background:linear-gradient(90deg,#B91C1C,#FF1F4B); }
.nj-neon-lh-warn{ font-size:10.5px; color:#FF9BB0; background:rgba(255,31,75,.14); border-left:3px solid #FF1F4B; padding:4px 8px; }
.nj-neon-lh-chips{ display:flex; flex-wrap:wrap; gap:4px; }
.nj-neon-chip{ font-size:10.5px; padding:3px 7px; border:1px solid rgba(255,255,255,.18); background:#141824; color:#E6E9EE; cursor:pointer; border-radius:2px; }
.nj-neon-chip.on{ border-color:#00F5D4; background:rgba(0,245,212,.18); color:#00F5D4; font-weight:800; }
.nj-neon-chip.danger{ border-color:#FF1F4B; background:rgba(255,31,75,.18); color:#FF9BB0; }
.nj-neon-pool{ display:flex; flex-wrap:wrap; gap:4px; max-height:150px; overflow-y:auto; padding:6px; background:#090B10; border:1px solid rgba(255,255,255,.1); margin-top:5px; }
.nj-neon-lh-acts{ display:flex; flex-wrap:wrap; gap:6px; padding-top:4px; }
.nj-neon-lh-btn{ font-size:11px; font-weight:800; padding:5px 10px; border:1px solid rgba(255,255,255,.22); background:#181D2B; color:#F3F4F6; cursor:pointer; }
.nj-neon-lh-btn.pri{ background:#FF176B; border-color:#FF176B; color:#FFF; }
.nj-neon-lh-btn.cyan{ background:#00F5D4; border-color:#00F5D4; color:#08090C; }
.nj-neon-lh-btn:disabled, .nj-neon-chip:disabled, .nj-np-pr-btn:disabled, .nj-np-mini:disabled{ opacity:.42; cursor:not-allowed; }
.nj-neon-coin-bar{ display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap; padding:5px 8px; background:rgba(217,186,130,.12); border:1px solid rgba(217,186,130,.38); border-radius:3px; font-size:11px; font-family:"JetBrains Mono","Consolas",monospace; }
.nj-neon-lock-stamp{ display:inline-flex; align-items:center; gap:6px; font-size:10.5px; font-weight:800; color:#FFB020; background:rgba(255,176,32,.12); border:1px dashed #FFB020; padding:4px 8px; }
.nj-neon-upg-grid{ display:grid; grid-template-columns:1fr 1fr; gap:6px; }
.nj-neon-upg-box{ background:#121621; border:1px solid rgba(217,186,130,.24); border-top:2px solid #D9BA82; border-radius:2px; padding:7px 8px; display:flex; flex-direction:column; gap:4px; font-size:10.5px; }

/* 小手机「霓虹演艺通」高定样式（亮暗通吃，修净浅色紫字隐身） */
.nj-np-tabs{ display:grid; grid-template-columns:1fr 1fr; gap:6px; margin-bottom:8px; }
.nj-np-tab{ padding:7px 8px; font-size:12px; font-weight:800; border:1.5px solid rgba(128,128,128,.35); background:transparent; color:inherit; cursor:pointer; border-radius:4px; }
.nj-np-tab.on{ background:#FF176B; border-color:#FF176B; color:#FFF; }
.nj-np-card{ border:1px solid rgba(128,128,128,.28); border-radius:6px; padding:8px 10px; margin-bottom:8px; display:flex; flex-direction:column; gap:6px; }
.nj-np-ticket{ border:1.5px dashed #D9BA82; border-left:4px solid #00F5D4; border-radius:4px; background:rgba(217,186,130,.08); overflow:hidden; margin-bottom:8px; }
.nj-np-ticket>summary{ list-style:none; cursor:pointer; display:flex; justify-content:space-between; align-items:center; gap:6px; padding:7px 9px; font-size:11.5px; font-weight:800; }
.nj-np-ticket>summary::-webkit-details-marker{ display:none; }
.nj-np-ticket-bd{ padding:7px 9px 9px; border-top:1px dashed rgba(217,186,130,.35); font-size:11px; display:flex; flex-direction:column; gap:6px; }
.nj-np-crisis{ border-left:3px solid #FF1F4B; background:rgba(255,31,75,.12); padding:6px 8px; border-radius:4px; font-size:11.5px; }
.nj-np-passive{ display:inline-block; font-size:9.5px; font-weight:700; padding:1px 5px; border-radius:3px; background:rgba(109,40,217,.11); border:1px solid rgba(109,40,217,.42); color:#6D28D9; margin-left:4px; }
.nj-np-ok, .nj-np-up, .nj-np-link{ color:#0D7A6B; }
.nj-np-note{ color:#0D6E5B; }
.nj-np-dn{ color:#C81E4B; }
.nj-np-coin{ color:#B45309; }
#nj-phone-shell[data-theme="dark"] .nj-np-passive,
#nj-phone-shell[data-theme="dark"][data-bone="nihong"] .nj-np-passive{ background:rgba(167,139,250,.18); border-color:rgba(196,181,253,.5); color:#C4B5FD; }
#nj-phone-shell[data-theme="dark"] .nj-np-ok, #nj-phone-shell[data-theme="dark"][data-bone="nihong"] .nj-np-ok,
#nj-phone-shell[data-theme="dark"] .nj-np-up, #nj-phone-shell[data-theme="dark"][data-bone="nihong"] .nj-np-up,
#nj-phone-shell[data-theme="dark"] .nj-np-link, #nj-phone-shell[data-theme="dark"][data-bone="nihong"] .nj-np-link{ color:#00F5D4; }
#nj-phone-shell[data-theme="dark"] .nj-np-note, #nj-phone-shell[data-theme="dark"][data-bone="nihong"] .nj-np-note{ color:#A7F3D0; }
#nj-phone-shell[data-theme="dark"] .nj-np-dn, #nj-phone-shell[data-theme="dark"][data-bone="nihong"] .nj-np-dn{ color:#FF5C8D; }
#nj-phone-shell[data-theme="dark"] .nj-np-coin, #nj-phone-shell[data-theme="dark"][data-bone="nihong"] .nj-np-coin{ color:#FFB020; }
#nj-phone-shell[data-theme="light"][data-bone="nihong"],
.nj-neon-phone-wrap,
[data-neon-phone-root]{ color:#EEF2F7; }
#nj-phone-shell[data-theme="light"][data-bone="nihong"] .nj-np-card,
.nj-neon-phone-wrap .nj-np-card,
[data-neon-phone-root] .nj-np-card{ background:#171C28; border-color:rgba(0,245,212,.24); color:#EEF2F7; }
#nj-phone-shell[data-theme="light"][data-bone="nihong"] .nj-np-row,
#nj-phone-shell[data-theme="light"][data-bone="nihong"] .nj-np-ticket,
#nj-phone-shell[data-theme="light"][data-bone="nihong"] .nj-np-slot,
#nj-phone-shell[data-theme="light"][data-bone="nihong"] .nj-np-pr-btn,
#nj-phone-shell[data-theme="light"][data-bone="nihong"] .nj-np-tab:not(.on),
.nj-neon-phone-wrap .nj-np-row,
.nj-neon-phone-wrap .nj-np-ticket,
.nj-neon-phone-wrap .nj-np-slot,
.nj-neon-phone-wrap .nj-np-pr-btn,
[data-neon-phone-root] .nj-np-row,
[data-neon-phone-root] .nj-np-ticket,
[data-neon-phone-root] .nj-np-slot,
[data-neon-phone-root] .nj-np-pr-btn{ color:#EEF2F7; }
#nj-phone-shell[data-theme="light"][data-bone="nihong"] .nj-np-card small,
#nj-phone-shell[data-theme="light"][data-bone="nihong"] .nj-np-pr-btn span,
.nj-neon-phone-wrap .nj-np-card small,
[data-neon-phone-root] .nj-np-card small{ color:#B4C2D6; }
#nj-phone-shell[data-theme="light"][data-bone="nihong"] .nj-np-ok,
#nj-phone-shell[data-theme="light"][data-bone="nihong"] .nj-np-up,
#nj-phone-shell[data-theme="light"][data-bone="nihong"] .nj-np-link,
.nj-neon-phone-wrap .nj-np-ok,
[data-neon-phone-root] .nj-np-ok{ color:#00F5D4; }
#nj-phone-shell[data-theme="light"][data-bone="nihong"] .nj-np-note,
.nj-neon-phone-wrap .nj-np-note,
[data-neon-phone-root] .nj-np-note{ color:#A7F3D0; }
#nj-phone-shell[data-theme="light"][data-bone="nihong"] .nj-np-coin,
.nj-neon-phone-wrap .nj-np-coin,
[data-neon-phone-root] .nj-np-coin{ color:#FFD666; }
#nj-phone-shell[data-theme="light"][data-bone="nihong"] .nj-np-passive,
.nj-neon-phone-wrap .nj-np-passive,
[data-neon-phone-root] .nj-np-passive{ background:rgba(167,139,250,.18); border-color:rgba(196,181,253,.5); color:#C4B5FD; }
#nj-phone-shell[data-theme="light"][data-bone="nihong"] .nj-np-dn,
.nj-neon-phone-wrap .nj-np-dn,
[data-neon-phone-root] .nj-np-dn{ color:#FF5C8D; }
.nj-np-pr-list{ display:flex; flex-direction:column; gap:5px; }
.nj-np-pr-btn{ display:flex; align-items:center; justify-content:space-between; gap:8px; text-align:left; padding:7px 9px; border:1px solid rgba(128,128,128,.32); border-left:3px solid #D9BA82; border-radius:4px; background:rgba(128,128,128,.06); color:inherit; cursor:pointer; font-size:11px; line-height:1.38; width:100%; }
.nj-np-pr-btn b{ display:block; font-size:11.5px; margin-bottom:1px; }
.nj-np-price{ flex-shrink:0; font-family:"JetBrains Mono","Consolas",monospace; font-size:10px; font-weight:900; padding:2px 7px; background:#0B0C0E; color:#FFD666; border:1px solid #D9BA82; white-space:nowrap; }
.nj-np-price.free{ background:#00A896; color:#FFF; border-color:#00A896; }
.nj-np-slots{ display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:5px; }
.nj-np-slot{ padding:6px 7px; border:1.5px solid rgba(128,128,128,.32); border-radius:4px; font-size:10.5px; display:flex; flex-direction:column; gap:3px; min-width:0; }
.nj-np-slot.s0{ border-color:#D9BA82; border-top-width:3px; background:rgba(217,186,130,.1); }
.nj-np-slot.s1{ border-color:#00B8A9; border-top-width:3px; background:rgba(0,245,212,.09); }
.nj-np-slot.s2{ border-color:#FF176B; border-top-width:3px; background:rgba(255,23,107,.09); }
.nj-np-slot.empty{ border-style:dashed; opacity:.72; }
.nj-np-row{ display:flex; align-items:center; justify-content:space-between; gap:6px; padding:5px 0; border-bottom:1px dashed rgba(128,128,128,.2); font-size:11.5px; }
.nj-np-row:last-child{ border-bottom:none; }
.nj-np-mini{ font-size:10px; padding:2px 6px; border-radius:4px; border:1px solid rgba(128,128,128,.35); background:transparent; color:inherit; cursor:pointer; }
.nj-np-mini.pk{ background:#FF176B; border-color:#FF176B; color:#FFF; }
.nj-np-mini.gift{ background:#FFB020; border-color:#FFB020; color:#08090C; font-weight:800; }
.nj-np-mini.sign{ background:#00F5D4; border-color:#00F5D4; color:#08090C; font-weight:800; }

/* ===== 战盘双模式舞台化皮肤（仅限 .njb-shell[data-neon-stage]，0裸选择器） ===== */
.njb-shell[data-neon-stage]{
  position:relative;
  --nj-tile-bg:linear-gradient(180deg,#101322 0%,#0B0D16 100%);
  --nj-tile-border:rgba(0,245,212,.26);
  --nj-tile-glow:inset 0 0 0 1px rgba(0,245,212,.18);
  border-color:rgba(0,245,212,.52) !important;
  box-shadow:0 0 0 1px rgba(255,23,107,.28),0 14px 36px rgba(0,0,0,.55) !important;
}
.njb-shell[data-neon-stage]::before{
  content:"";
  position:absolute;
  inset:0;
  border-radius:inherit;
  pointer-events:none;
  box-shadow:0 0 0 2px #00F5D4,0 0 26px rgba(255,23,107,.72);
  opacity:0;
  will-change:opacity;
}
.njb-shell[data-neon-stage].is-encore-pulse::before{
  animation:njStageEncorePulse 1.2s ease-out 1;
}
@keyframes njStageEncorePulse{
  0%{ opacity:1; }
  50%{ opacity:.85; }
  100%{ opacity:0; }
}
.njb-shell[data-neon-stage] .njb-track,
.njb-shell[data-neon-stage] .njb-cells{
  background:linear-gradient(180deg,#0C121B 0%,#120D1A 55%,#090B10 100%) !important;
  border-top:1px solid rgba(217,186,130,.32);
  border-bottom:1px solid rgba(0,245,212,.28);
}
.njb-shell[data-neon-stage="live_pk"] .njb-track,
.njb-shell[data-neon-stage="live_pk"] .njb-cells{
  background:linear-gradient(90deg,rgba(0,245,212,.10) 0%,rgba(12,14,20,.92) 49%,rgba(255,23,107,.12) 100%) !important;
}
.njb-shell[data-neon-stage] .njb-cell[data-terrain="聚光灯"]{
  position:relative;
  background:radial-gradient(circle at 50% 38%,rgba(255,226,138,.30),rgba(0,245,212,.18) 58%,transparent) !important;
  box-shadow:inset 0 0 0 1.5px #00F5D4 !important;
}
.njb-shell[data-neon-stage] .njb-cell[data-terrain="聚光灯"]::after{
  content:"CENTER"; position:absolute; top:2px; right:3px; font-family:"JetBrains Mono","Consolas",monospace;
  font-size:8px; font-weight:900; letter-spacing:.08em; padding:0 4px; background:#08090C; color:#00F5D4; border:1px solid #00F5D4; pointer-events:none;
}
.nj-neon-clash-hud{ display:flex; flex-direction:column; gap:5px; padding:7px 10px; margin:0; background:linear-gradient(96deg,#080B12 0%,#140D1E 55%,#1B0A15 100%); border-bottom:1.5px solid rgba(0,245,212,.42); color:#F4F5F2; font-size:11px; }
.nj-neon-clash-top{ display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap; font-family:"JetBrains Mono","Consolas",monospace; font-size:10.5px; }
.nj-neon-tug-bar{ position:relative; height:11px; border-radius:2px; overflow:hidden; background:linear-gradient(90deg,#B81253,#FF176B); display:flex; box-shadow:inset 0 0 0 1px rgba(255,255,255,.18); }
.nj-neon-tug-ally{ height:100%; background:linear-gradient(90deg,#00A896,#00F5D4); transition:width .25s ease; }
.nj-neon-tug-mid{ position:absolute; left:50%; top:0; bottom:0; width:2px; background:#F4F5F2; transform:translateX(-50%); pointer-events:none; }
.nj-neon-tug-mid::after{ content:"50%"; position:absolute; top:50%; left:4px; transform:translateY(-50%); font-family:"JetBrains Mono","Consolas",monospace; font-size:8px; font-weight:900; color:#F4F5F2; text-shadow:0 1px 2px #000; }
.nj-neon-encore-wrap{ display:flex; align-items:center; gap:8px; font-size:10px; font-family:"JetBrains Mono","Consolas",monospace; }
.nj-neon-encore-bar{ flex:1; height:6px; border-radius:2px; overflow:hidden; background:#1B202C; }
.nj-neon-encore-fill{ height:100%; background:linear-gradient(90deg,#B84DFF,#D9BA82,#00F5D4); transition:width .25s ease; }
.nj-neon-stage-dm-rail{
  display:flex; align-items:center; gap:8px; overflow:hidden; white-space:nowrap;
  padding:3px 7px; background:rgba(8,9,12,.58); border-left:2px solid #00F5D4;
  font-size:10.5px; color:#E6E9EE;
}
.nj-neon-stage-dm-pill{ display:inline-flex; align-items:center; gap:4px; padding:1px 6px; background:rgba(255,255,255,.07); border:1px solid rgba(0,245,212,.28); font-size:10px; animation:njStageDmIn .35s ease-out both; }
@keyframes njStageDmIn{ from{opacity:0;transform:translateX(14px)} to{opacity:1;transform:none} }
.nj-neon-stage-sc{
  display:flex; align-items:center; justify-content:space-between; gap:6px; padding:3.5px 8px;
  background:linear-gradient(96deg,rgba(174,114,14,.42),rgba(255,208,91,.24),rgba(255,23,107,.16));
  border:1px solid rgba(255,208,91,.6); border-left:3px solid #FFB020; font-size:10.5px; color:#FFF3D1;
}

@media (max-width:600px){
  #chat .mes[data-chord-theme="nihong"][data-neon-cinema="1"] .nj-cinema-stage{ padding:40px 14px 50px 14px; }
  #chat .mes[data-chord-theme="nihong"][data-neon-cinema="1"] .nj-cinema-stage .nj-cinema-spine{ display:none; }
  #chat .mes[data-chord-theme="nihong"][data-neon-cinema="1"] .nj-cinema-stage .nj-cinema-stamp-wrap{ display:none; }
  #chat .mes[data-chord-theme="nihong"][data-neon-cinema="1"] .nj-cinema-stage .nj-cinema-foot{ left:0; padding:0 10px; }
  #chat .mes[data-chord-theme="nihong"][data-neon-cinema="1"] .nj-cinema-stage .nj-cinema-top-mid{ display:none; }
}
/* ===== W1-D 演艺直算扩展：公关止损舆情条 / 签约通告指派 / 乐队开放编制 / <=420px 窄屏触控 ===== */
#nj-phone-shell .nj-np-pr-meter{ display:flex; flex-direction:column; gap:4px; padding:7px 9px; border-radius:8px; border:1px solid rgba(255,31,75,.34); background:rgba(255,31,75,.08); }
#nj-phone-shell .nj-np-pr-track{ position:relative; height:6px; border-radius:999px; background:rgba(148,163,184,.22); overflow:hidden; }
#nj-phone-shell .nj-np-pr-fill{ height:100%; border-radius:999px; background:linear-gradient(90deg,#FFB020,#FF176B); transition:width .2s ease; }
#nj-phone-shell .nj-np-assign-row{ display:flex; flex-wrap:wrap; gap:4px; margin-top:4px; }
#nj-phone-shell .nj-np-assign-btn{ appearance:none; -webkit-appearance:none; padding:3px 7px; border-radius:5px; border:1px solid rgba(100,116,139,.38); background:rgba(148,163,184,.10); color:inherit; font-size:10px; font-weight:700; cursor:pointer; }
#nj-phone-shell .nj-np-assign-btn.on{ background:rgba(0,245,212,.18); border-color:#00B8A9; color:#0D7A6B; }
#nj-phone-shell[data-theme="dark"] .nj-np-assign-btn.on,
#nj-phone-shell[data-theme="dark"][data-bone="nihong"] .nj-np-assign-btn.on{ color:#00F5D4; border-color:#00F5D4; }
#nj-phone-shell[data-theme="light"][data-bone="nihong"] .nj-np-assign-btn.on{ color:#0D7A6B; border-color:#0D7A6B; background:rgba(13,122,107,.12); }
.nj-neon-lh-open-row{ display:flex; align-items:center; gap:6px; flex-wrap:wrap; margin-top:6px; }
.nj-neon-lh-open-inp{ flex:1 1 120px; min-width:0; padding:5px 8px; border-radius:6px; border:1px solid rgba(217,186,130,.38); background:rgba(12,15,20,.88); color:#EAE6DD; font-size:11.5px; }
.nj-neon-lh-open-btn{ appearance:none; -webkit-appearance:none; padding:5px 10px; min-height:30px; border-radius:6px; border:1px solid rgba(0,245,212,.45); background:rgba(0,245,212,.14); color:#00F5D4; font-size:11px; font-weight:800; cursor:pointer; }
.nj-neon-lh-agenda{ font-size:11px; padding:6px 8px; border-radius:6px; border:1px dashed rgba(217,186,130,.42); background:rgba(217,186,130,.08); color:#EAE6DD; }
.nj-neon-alley-warn{ font-size:11px; padding:6px 9px; border-radius:6px; border-left:3px solid #FF1F4B; background:rgba(255,31,75,.12); color:#FFE4EA; margin-bottom:8px; }
/* ===== U4 高定印刷双模：霓虹演出对决台（图1+图2 .nj-neon-sd-*）+ FINAL 硬边斜切悬浮胶囊（0毛玻璃/0滤镜阴影） ===== */
.nj-neon-sd-mask{
  --c4-bg:#0C0E13; --c4-surface:#13161E; --c4-drawer:#08090C;
  --ink-main:#F4F5F2; --ink-sub:#9BA4BA; --c4-line:rgba(244,245,242,.26);
  --c4-shadow:6px 6px 0 #050608; --cyan:#00F5D4; --magenta:#FF176B; --gold:#D9BA82;
  position:fixed; inset:0; width:100%; height:100dvh; max-height:100dvh; z-index:99996; display:flex; align-items:center; justify-content:center;
  padding:calc(10px + env(safe-area-inset-top,0px)) calc(10px + env(safe-area-inset-right,0px)) calc(10px + env(safe-area-inset-bottom,0px)) calc(10px + env(safe-area-inset-left,0px));
  background:rgba(5,6,12,.90); color:var(--ink-main); box-sizing:border-box; overscroll-behavior:contain;
  font-family:"PingFang SC","Noto Sans SC","Microsoft YaHei",system-ui,sans-serif; text-shadow:none;
}
#nj-neon-sd-mask.nj-neon-light,
.nj-neon-sd-mask.nj-neon-light,
.nj-neon-sd-mask[data-theme="light"],
.nj-neon-sd-shell.nj-neon-light,
.nj-neon-sd-shell[data-theme="light"]{
  --c4-bg:#F4F5F2; --c4-surface:#FFFFFF; --c4-drawer:#EAECE7;
  --ink-main:#0B0C0E; --ink-sub:#4D515B; --c4-line:#0B0C0E;
  --c4-shadow:6px 6px 0 #0B0C0E; --gold:#C89B45;
}
.nj-neon-sd-mask, .nj-neon-sd-mask *{ box-sizing:border-box; }
.nj-neon-sd-shell,
.nj-neon-sd-shell[data-sd-mode]{
  position:relative; width:min(96vw,920px); max-height:min(92dvh,100%); overflow:hidden;
  display:flex; flex-direction:column; padding:0; border-radius:0;
  background:var(--c4-bg); color:var(--ink-main);
  border:2px solid var(--c4-line); box-shadow:var(--c4-shadow);
  isolation:isolate; contain:layout style; text-shadow:none;
}
.nj-neon-sd-sprocket,
.nj-neon-sd-film{
  flex:0 0 auto; height:18px; padding:0 12px; display:flex; align-items:center; justify-content:space-between;
  background:#08090C; color:#D6DCE8; border-bottom:2px solid #0B0C0E;
  font-family:"JetBrains Mono","Consolas",monospace; font-size:9px; font-weight:800; letter-spacing:.08em;
  background-image:repeating-linear-gradient(90deg,transparent 0 6px,rgba(244,245,242,.20) 6px 14px,transparent 14px 20px);
  background-size:100% 7px; background-position:center; background-repeat:no-repeat;
}
.nj-neon-sd-head{
  flex:0 0 auto; display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap;
  padding:8px 12px; background:var(--c4-drawer); color:var(--ink-main);
  border-bottom:2px solid var(--c4-line);
}
.nj-neon-sd-title{
  font-family:"Arial Black","Impact","PingFang SC","Microsoft YaHei",sans-serif; font-style:italic;
  font-size:15px; font-weight:900; letter-spacing:.03em; display:flex; align-items:center; gap:8px; min-width:0;
}
.nj-neon-sd-badge{
  font-style:normal; font-size:10px; font-weight:900; padding:2px 8px; border-radius:0;
  background:#00F5D4; color:#08090C; border:1.5px solid #0B0C0E;
  font-family:"JetBrains Mono","Consolas",monospace;
}
.nj-neon-sd-shell[data-sd-mode="live_pk"] .nj-neon-sd-badge{ background:#FF176B; color:#FFFFFF; }
.nj-neon-sd-head-acts{ display:inline-flex; align-items:center; gap:8px; flex-shrink:0; }
.nj-neon-sd-switch,
.nj-neon-sd-fx-btn{
  appearance:none; -webkit-appearance:none; flex-shrink:0; cursor:pointer;
  min-height:44px; min-width:44px; padding:0 12px; border-radius:0;
  border:1.5px solid var(--c4-line); background:var(--c4-surface); color:var(--ink-main);
  font-size:11.5px; font-weight:900; letter-spacing:.03em; box-shadow:3px 3px 0 #0B0C0E;
  transition:transform .12s ease, background .14s ease, border-color .14s ease;
}
.nj-neon-sd-switch:hover,
.nj-neon-sd-fx-btn:hover{ border-color:#00F5D4; transform:translateY(-1px); }
.nj-neon-sd-close{
  appearance:none; -webkit-appearance:none; flex-shrink:0; cursor:pointer;
  min-width:44px; min-height:44px; padding:0 12px; border-radius:0;
  border:1.5px solid #0B0C0E; background:#FF176B; color:#FFFFFF;
  font-size:13px; font-weight:900; box-shadow:3px 3px 0 #0B0C0E;
  transition:transform .12s ease, filter .14s ease;
}
.nj-neon-sd-close:hover{ filter:brightness(1.12); transform:translateY(-1px); }
.nj-neon-sd-body{
  overflow-y:auto; overscroll-behavior:contain; flex:1 1 auto; min-height:0;
  padding:10px 12px 12px; display:flex; flex-direction:column; gap:8px;
  background:radial-gradient(circle,rgba(128,136,154,.09) 1px,transparent 1.1px) 0 0/7px 7px, var(--c4-bg);
}
.nj-neon-sd-hud{
  display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap;
  padding:4px 9px; background:#08090C; color:#F4F5F2; border:1.5px solid #0B0C0E;
  font-family:"JetBrains Mono","Consolas",monospace; font-size:10px; font-weight:800;
}
.nj-neon-sd-steps{
  display:grid; grid-template-columns:repeat(auto-fit,minmax(110px,1fr)); gap:5px;
  padding:5px 6px; background:#08090C; border:1.5px solid #0B0C0E;
  background-image:repeating-linear-gradient(90deg,rgba(244,245,242,.22) 0 5px,transparent 5px 11px);
  background-size:100% 3px; background-position:top; background-repeat:no-repeat;
}
.nj-neon-sd-step{
  padding:5px 7px; border-radius:0; background:#141822; color:#9BA4BA;
  border:1px solid rgba(244,245,242,.18); font-family:"JetBrains Mono","Consolas",monospace;
  font-size:10.5px; font-weight:800; text-align:center;
}
.nj-neon-sd-step.is-active{ background:#00F5D4; border-color:#0B0C0E; color:#08090C; font-weight:900; }
.nj-neon-sd-shell[data-sd-mode="live_pk"] .nj-neon-sd-step.is-active{ background:#FF176B; color:#FFFFFF; }
.nj-neon-sd-step.is-done{ background:#F4F5F2; border-color:#0B0C0E; color:#08090C; }

/* 图 1 双屏连麦 PK 撕裂舞台（--split 钳制 32%~68% + 彩绘网点漫化） */
.nj-neon-sd-pk-stage{
  --split-c:clamp(32%,var(--split,52%),68%);
  position:relative; min-height:178px; overflow:hidden; border:2px solid #0B0C0E;
  background:#08090C; box-shadow:4px 4px 0 #0B0C0E; isolation:isolate;
}
.nj-neon-sd-pk-l{
  position:absolute; inset:0; isolation:isolate;
  background:radial-gradient(circle,rgba(8,9,12,.28) 1.3px,transparent 1.4px) 0 0/6px 6px, #00F5D4;
  clip-path:polygon(0 0,calc(var(--split-c) + 5%) 0,calc(var(--split-c) - 5%) 100%,0 100%);
  transition:clip-path .32s cubic-bezier(.22,1,.36,1);
}
.nj-neon-sd-pk-r{
  position:absolute; inset:0; isolation:isolate;
  background:repeating-linear-gradient(-45deg,rgba(8,9,12,.18) 0 4px,transparent 4px 10px), #FF176B;
  clip-path:polygon(calc(var(--split-c) + 5%) 0,100% 0,100% 100%,calc(var(--split-c) - 5%) 100%);
  transition:clip-path .32s cubic-bezier(.22,1,.36,1);
}
.nj-neon-sd-pk-seam{
  position:absolute; top:-2px; bottom:-2px; left:var(--split-c); width:14px;
  transform:translateX(-50%); pointer-events:none; z-index:4; background:#F4F5F2;
  clip-path:polygon(55% 0,100% 0,68% 18%,86% 36%,54% 55%,74% 76%,40% 100%,0 100%,32% 74%,14% 52%,44% 32%,26% 14%);
  transition:left .32s cubic-bezier(.22,1,.36,1);
}
.nj-neon-sd-pk-vs{
  position:absolute; left:var(--split-c); top:50%; transform:translate(-50%,-50%) skewX(-10deg);
  z-index:6; padding:3px 11px; background:#08090C; color:#FFFFFF;
  border:2px solid #F4F5F2; box-shadow:4px 4px 0 #0B0C0E;
  font-family:"Arial Black","Impact",sans-serif; font-style:italic; font-size:20px; line-height:1;
}
.nj-neon-sd-pk-portrait{
  position:absolute; bottom:0; width:44%; height:100%; overflow:hidden; pointer-events:none; isolation:isolate;
}
.nj-neon-sd-pk-l .nj-neon-sd-pk-portrait{ left:4%; }
.nj-neon-sd-pk-r .nj-neon-sd-pk-portrait{ right:4%; }
.nj-neon-sd-pk-portrait img{
  width:100%; height:100%; object-fit:cover; object-position:50% 15%; display:block;
  filter:contrast(1.06) saturate(1.12);
}
.nj-neon-sd-pk-pct{
  position:absolute; bottom:8px; z-index:5;
  font-family:"Arial Black","Impact",sans-serif; font-style:italic;
  font-size:clamp(24px,6vw,50px); line-height:.92; letter-spacing:-.02em;
}
.nj-neon-sd-pk-l .nj-neon-sd-pk-pct{ left:10px; color:#08090C; }
.nj-neon-sd-pk-r .nj-neon-sd-pk-pct{ right:10px; color:#FFFFFF; }

/* 兼容现有双屏/拔河槽：按硬核印刷双模重绘 */
.nj-neon-sd-tug-wrap{ display:flex; flex-direction:column; gap:4px; }
.nj-neon-sd-tug-meta{
  display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap;
  font-family:"JetBrains Mono","Consolas",monospace; font-size:11px; font-weight:900;
}
.nj-neon-sd-tug{
  position:relative; width:100%; height:14px; display:flex; overflow:hidden;
  border-radius:0; background:#141822; border:1.5px solid var(--c4-line);
}
.nj-neon-sd-tug-fill-a{
  height:100%; transition:width .28s cubic-bezier(.22,.9,.32,1);
  background:repeating-linear-gradient(-45deg,rgba(8,9,12,.18) 0 4px,transparent 4px 8px), #00F5D4;
}
.nj-neon-sd-tug-fill-b{
  height:100%; margin-left:auto; transition:width .28s cubic-bezier(.22,.9,.32,1);
  background:repeating-linear-gradient(-45deg,rgba(8,9,12,.18) 0 4px,transparent 4px 8px), #FF176B;
}
.nj-neon-sd-split{ display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:8px; align-items:stretch; }
.nj-neon-sd-cam{
  position:relative; display:flex; align-items:center; gap:10px; min-width:0;
  padding:9px 10px; border-radius:0; border:2px solid #0B0C0E; box-shadow:4px 4px 0 #0B0C0E;
  background:radial-gradient(circle,rgba(8,9,12,.18) 1.2px,transparent 1.3px) 0 0/6px 6px, #00F5D4;
  color:#08090C; overflow:hidden; isolation:isolate;
}
.nj-neon-sd-cam.is-rival,
.nj-neon-sd-cam:nth-child(2){
  background:repeating-linear-gradient(-45deg,rgba(8,9,12,.16) 0 4px,transparent 4px 10px), #FF176B;
  color:#FFFFFF;
}
.nj-neon-sd-cam.is-rival{ flex-direction:row-reverse; text-align:right; }
.nj-neon-sd-avatar{
  position:relative; flex:0 0 64px; width:64px; height:64px; border-radius:0; overflow:hidden;
  display:flex; align-items:center; justify-content:center; isolation:isolate;
  background:#F4F5F2; border:2px solid #0B0C0E; color:#08090C; font-weight:900; font-size:20px;
}
.nj-neon-sd-avatar img{
  width:100%; height:100%; object-fit:cover; object-position:50% 15%; display:block;
  filter:contrast(1.06) saturate(1.12);
}
.nj-neon-sd-vinyl{
  display:none; width:100%; height:100%; align-items:center; justify-content:center;
  font-family:"Arial Black","Impact",sans-serif; font-style:italic; font-size:22px; font-weight:900;
  background:repeating-linear-gradient(-45deg,rgba(11,12,14,.08) 0 3px,transparent 3px 7px), #F4F5F2;
  color:#08090C;
}
.nj-neon-sd-avatar.is-fallback img{ display:none; }
.nj-neon-sd-avatar.is-fallback .nj-neon-sd-vinyl{ display:flex; }
.nj-neon-sd-cam-info{ min-width:0; flex:1; display:flex; flex-direction:column; gap:3px; }
.nj-neon-sd-cam-name{ font-size:14px; font-weight:900; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.nj-neon-sd-cam-sub{ font-size:11px; font-weight:700; opacity:.86; }
.nj-neon-sd-mood{
  display:inline-flex; align-items:center; gap:4px; padding:1px 7px; border-radius:0;
  font-family:"JetBrains Mono","Consolas",monospace; font-size:10px; font-weight:900; width:fit-content;
  background:#08090C; color:#00F5D4; border:1px solid #08090C;
}
.nj-neon-sd-cam.is-rival .nj-neon-sd-mood{ background:#08090C; color:#FF77B7; margin-left:auto; }

/* 图 2 Livehouse 四幕对邦台：全彩鲜活斜切乐手阵列（未选中微压不灰 -> 选中 .is-solo 电青金硬框上浮 + 底部不挡脸 .is-crack） */
.nj-neon-sd-stage-band{
  display:grid; grid-template-columns:minmax(0,1fr) 26px minmax(176px,220px); gap:8px; align-items:stretch;
}
.nj-neon-sd-strips,
.nj-neon-sd-band-row{
  display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:7px; align-items:stretch;
}
.nj-neon-sd-strip,
.nj-neon-sd-member{
  position:relative; min-width:0; min-height:132px; padding:0; border-radius:0; overflow:hidden;
  display:flex; flex-direction:column; justify-content:flex-end; cursor:pointer; text-align:left;
  background:var(--c4-surface); color:var(--ink-main);
  border:2px solid var(--c4-line); box-shadow:4px 4px 0 #0B0C0E;
  transform:skewX(-5deg); transition:transform .16s cubic-bezier(.22,1,.36,1), border-color .14s ease, box-shadow .14s ease;
  isolation:isolate;
}
.nj-neon-sd-strip > *,
.nj-neon-sd-member > *{ transform:skewX(5deg); }
.nj-neon-sd-strip img,
.nj-neon-sd-member .nj-neon-sd-avatar img{
  opacity:.82; filter:brightness(.94) contrast(1.06) saturate(1.08);
  object-fit:cover; object-position:50% 15%; transition:opacity .16s ease, filter .16s ease;
}
.nj-neon-sd-strip:hover:not(.is-solo) img,
.nj-neon-sd-member:hover:not(.is-solo) .nj-neon-sd-avatar img{
  opacity:.95; filter:contrast(1.06) saturate(1.12);
}
.nj-neon-sd-strip.is-solo,
.nj-neon-sd-strip.is-selected,
.nj-neon-sd-member.is-solo,
.nj-neon-sd-member.is-selected{
  background:#F4F5F2; color:#0B0C0E; border:2.5px solid #00F5D4;
  box-shadow:0 0 0 2px #D9BA82, 5px 6px 0 #0B0C0E;
  transform:skewX(-5deg) translateY(-6px) scale(1.03); z-index:4;
}
.nj-neon-sd-strip.is-solo img,
.nj-neon-sd-strip.is-selected img,
.nj-neon-sd-member.is-solo .nj-neon-sd-avatar img,
.nj-neon-sd-member.is-selected .nj-neon-sd-avatar img{
  opacity:1; filter:contrast(1.08) saturate(1.14);
}
.nj-neon-sd-strip.is-crack,
.nj-neon-sd-member.is-crack,
.nj-neon-sd-member.is-jealous{ border-color:#FF176B; }
.nj-neon-sd-crack-bar{
  position:absolute; left:0; right:0; bottom:0; height:20px; z-index:4;
  display:flex; align-items:center; justify-content:center; padding:0 4px;
  background:#FF176B; color:#FFFFFF; border-top:1.5px solid #0B0C0E;
  font-family:"JetBrains Mono","Consolas",monospace; font-size:9.5px; font-weight:900; letter-spacing:.04em;
  white-space:nowrap; overflow:hidden; text-overflow:ellipsis;
}
.nj-neon-sd-member{ padding:7px 8px; gap:6px; min-height:68px; flex-direction:row; align-items:center; }
.nj-neon-sd-member .nj-neon-sd-avatar{ flex:0 0 42px; width:42px; height:42px; }
.nj-neon-sd-m-meta{ min-width:0; flex:1; display:flex; flex-direction:column; gap:2px; }
.nj-neon-sd-m-name{ font-size:11.5px; font-weight:900; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.nj-neon-sd-m-role{ font-size:10px; opacity:.8; }
.nj-neon-sd-m-tag{
  display:inline-block; width:fit-content; padding:1px 5px;
  font-family:"JetBrains Mono","Consolas",monospace; font-size:9.5px; font-weight:900;
  background:#08090C; color:#00F5D4;
}
.nj-neon-sd-m-tag.is-warn{ background:#FF176B; color:#FFFFFF; }
.nj-neon-sd-vs-tape{
  display:flex; align-items:center; justify-content:center; writing-mode:vertical-rl;
  background:#08090C; color:#00F5D4; border:2px solid #0B0C0E;
  font-family:"Arial Black","Impact",sans-serif; font-style:italic; font-size:13px; letter-spacing:.18em;
}
.nj-neon-sd-rival-card{
  position:relative; display:flex; flex-direction:column; justify-content:flex-end; overflow:hidden;
  background:radial-gradient(circle,rgba(8,9,12,.18) 1.2px,transparent 1.3px) 0 0/6px 6px, #0C0E13;
  color:#F4F5F2; border:2px solid #0B0C0E; box-shadow:5px 5px 0 #0B0C0E; padding:8px;
}

/* 全息金箔彩虹 SC 条（FX:ON 纯 translate3d 扫光，FX:OFF 静止） */
.nj-neon-sd-sc-foil,
.nj-neon-sd-gift-banner{
  position:relative; overflow:hidden; display:flex; align-items:center; justify-content:space-between; gap:8px;
  padding:6px 10px; border-radius:0; border:2px solid #0B0C0E; box-shadow:4px 4px 0 #0B0C0E;
  background:linear-gradient(108deg,#B8862E 0%,#F4D58D 40%,#7CF7FF 54%,#FF77B7 64%,#E8C068 82%,#A87520 100%);
  color:#08090C; font-size:11.5px; font-weight:900; letter-spacing:.03em;
}
.nj-neon-sd-sc-foil::after,
.nj-neon-sd-gift-banner::after{
  content:""; position:absolute; inset:0; width:30%; pointer-events:none;
  background:linear-gradient(102deg,transparent,rgba(255,255,255,.55) 50%,transparent);
  transform:translate3d(-140%,0,0);
}
.nj-neon-sd-shell:not([data-fx="off"]) .nj-neon-sd-sc-foil::after,
.nj-neon-sd-shell:not([data-fx="off"]) .nj-neon-sd-gift-banner::after{
  animation:njSdFoilSweep 3.8s ease-in-out infinite;
}
.nj-neon-sd-shell[data-fx="off"] .nj-neon-sd-sc-foil::after,
.nj-neon-sd-shell[data-fx="off"] .nj-neon-sd-gift-banner::after{ display:none; }
@keyframes njSdFoilSweep{ 0%,30%{transform:translate3d(-140%,0,0)} 70%,100%{transform:translate3d(380%,0,0)} }

/* 弹幕流 & 危机条 */
.nj-neon-sd-feed{
  display:flex; flex-direction:column; gap:4px; max-height:104px; overflow-y:auto;
  padding:7px 9px; border-radius:0; background:var(--c4-drawer); border:1.5px solid var(--c4-line);
}
.nj-neon-sd-danmaku{
  padding:2px 6px; border-radius:0; background:var(--c4-surface);
  border-left:3px solid #00F5D4; font-size:11.5px; line-height:1.4; color:var(--ink-main); word-break:break-word;
}
.nj-neon-sd-danmaku b{ color:#00F5D4; font-family:"JetBrains Mono","Consolas",monospace; }
.nj-neon-sd-shell.nj-neon-light .nj-neon-sd-danmaku b,
.nj-neon-sd-shell[data-theme="light"] .nj-neon-sd-danmaku b{ color:#007E6E; }
.nj-neon-sd-danmaku.is-hot{ border-left-color:#FF176B; }
.nj-neon-sd-danmaku.is-hot b{ color:#FF176B; }
.nj-neon-sd-danmaku.is-gold{ border-left-color:#D9BA82; font-weight:800; }
.nj-neon-sd-crisis{
  padding:7px 10px; border-radius:0; background:#08090C; color:#F4F5F2;
  border:2px solid #FF176B; border-left:5px solid #FF176B; box-shadow:4px 4px 0 #0B0C0E;
  font-size:11.5px; line-height:1.45;
}

/* 底部斜切海报动作按钮 + 10px 黑色角标 */
.nj-neon-sd-actions{ display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:8px; }
.nj-neon-sd-btn,
#nj-neon-sd-mask .nj-neon-sd-btn{
  position:relative; appearance:none; -webkit-appearance:none; width:100%; margin:0;
  min-height:46px; padding:7px 10px 10px; font-family:inherit;
  border-radius:0; border:2px solid var(--c4-line); color:var(--ink-main);
  box-shadow:4px 4px 0 #0B0C0E; cursor:pointer; transform:skewX(-10deg);
  display:flex; flex-direction:column; align-items:flex-start; justify-content:center; gap:2px; text-align:left;
  transition:transform .12s cubic-bezier(.22,1,.36,1), filter .12s ease, box-shadow .12s ease, background .14s ease, border-color .14s ease;
}
#nj-neon-sd-mask .nj-neon-sd-btn:not(.is-ult):not(.is-gold):not(.is-gilded):not(.is-icebreak){
  background:var(--c4-surface); background-image:none;
}
.nj-neon-sd-btn > strong,
.nj-neon-sd-btn > span{ transform:skewX(10deg); display:block; }
.nj-neon-sd-btn strong{ font-size:12px; font-weight:900; line-height:1.2; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:100%; }
.nj-neon-sd-btn span{ font-size:10px; color:var(--ink-sub); line-height:1.25; }
.nj-neon-sd-btn-meta{
  font-size:10px; font-weight:800; line-height:1.2; color:var(--ink-sub);
  white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:100%;
}
.nj-neon-sd-btn-tag,
.nj-neon-sd-cost{
  position:absolute; right:4px; bottom:3px; padding:1px 5px;
  background:#08090C; color:#F4F5F2 !important;
  font-family:"JetBrains Mono","Consolas",monospace; font-size:10px !important; font-weight:900; line-height:1.1;
}
.nj-neon-sd-btn:hover:not(:disabled){ border-color:#00F5D4; transform:skewX(-10deg) translateY(-2px); filter:brightness(1.08); }
.nj-neon-sd-btn:active:not(:disabled){ transform:skewX(-10deg) translateY(0) scale(0.97); box-shadow:1px 1px 0 #0B0C0E; }
.nj-neon-sd-btn:disabled{ opacity:.42; cursor:not-allowed; }
.nj-neon-sd-btn.is-ult,
.nj-neon-sd-btn.is-gold,
.nj-neon-sd-btn.is-gilded{
  background:linear-gradient(108deg,#C89636 0%,#F0D48C 52%,#C9983A 100%);
  border-color:#0B0C0E; color:#08090C !important; font-weight:900;
}
.nj-neon-sd-btn.is-ult > *,
.nj-neon-sd-btn.is-ult strong,
.nj-neon-sd-btn.is-ult span:not(.nj-neon-sd-cost):not(.nj-neon-sd-btn-tag),
.nj-neon-sd-btn.is-ult .nj-neon-sd-btn-meta,
.nj-neon-sd-btn.is-gold > *,
.nj-neon-sd-btn.is-gold strong,
.nj-neon-sd-btn.is-gold span:not(.nj-neon-sd-cost):not(.nj-neon-sd-btn-tag),
.nj-neon-sd-btn.is-gold .nj-neon-sd-btn-meta,
.nj-neon-sd-btn.is-gilded > *,
.nj-neon-sd-btn.is-gilded strong,
.nj-neon-sd-btn.is-gilded span:not(.nj-neon-sd-cost):not(.nj-neon-sd-btn-tag),
.nj-neon-sd-btn.is-gilded .nj-neon-sd-btn-meta{
  color:#08090C !important; font-weight:900;
}
.nj-neon-sd-btn.is-counter-lit{
  border-color:#00F5D4; box-shadow:0 0 0 2px #00F5D4, 4px 4px 0 #0B0C0E;
}
.nj-neon-sd-btn.is-risk{ border-color:#FF176B; }

/* 实体演出票根结算卡（双模变量高对比） */
.nj-neon-sd-result,
.nj-neon-sd-receipt{
  display:flex; flex-direction:column; gap:7px; padding:12px 14px; border-radius:0;
  background:var(--c4-surface); color:var(--ink-main); border:2px solid var(--c4-line);
  border-top:4px dashed var(--gold); border-bottom:4px dashed var(--gold);
  box-shadow:5px 5px 0 #0B0C0E;
}
.nj-neon-sd-result h4,
.nj-neon-sd-receipt h4{
  margin:0; font-family:"Arial Black","Impact","PingFang SC","Microsoft YaHei",sans-serif; font-size:14px; font-weight:900; color:var(--ink-main);
}
.nj-neon-sd-result p,
.nj-neon-sd-receipt p{
  margin:0; font-family:"JetBrains Mono","Consolas","Microsoft YaHei",monospace; font-size:12px; line-height:1.5; color:var(--ink-main);
}
.nj-neon-sd-fx-layer{
  position:absolute; inset:0; pointer-events:none; overflow:hidden; z-index:20;
  display:none; align-items:center; justify-content:center; background:rgba(4,6,14,.55);
}
.nj-neon-sd-fx-layer.is-playing{ display:flex; }
.nj-neon-sd-fx-layer canvas{ width:100%; height:100%; display:block; }

/* 极乐主按钮拉丝金修正（清除旧渐变残留） */
.nj-neon-btn.b-g{
  background:linear-gradient(108deg,#B8862E 0%,#E8CA82 52%,#C4933A 100%);
  border:1.5px solid #0B0C0E; color:#08090C; font-weight:900;
}
.nj-neon-btn.b-g:hover{ filter:brightness(1.06); }

/* FINAL.html 硬边斜切贴纸风悬浮胶囊（🎤 霓虹演艺）+ 全屏弹窗自动隐藏 */
:root:has(#nj-neon-sd-mask) #nj-neon-sd-fab,
:root:has(.nj-neon-sd-mask) #nj-neon-sd-fab,
:root:has(#nj-battle-overlay:not(.nj-hidden)) #nj-neon-sd-fab,
body:has(#nj-neon-sd-mask) #nj-neon-sd-fab,
body:has(.nj-neon-sd-mask) #nj-neon-sd-fab,
body:has(#nj-battle-overlay:not(.nj-hidden)) #nj-neon-sd-fab{ display:none !important; }
#nj-neon-sd-fab{
  position:fixed; left:0; top:0; z-index:99974;
  display:flex; flex-direction:column; align-items:flex-end; gap:6px;
  pointer-events:none; touch-action:none; will-change:transform; contain:layout style;
  font-family:"PingFang SC","Noto Sans SC","Microsoft YaHei",sans-serif; text-shadow:none;
}
#nj-neon-sd-fab.is-left{ align-items:flex-start; }
#nj-neon-sd-fab.is-top{ flex-direction:column-reverse; }
#nj-neon-sd-fab .nj-neon-fab-menu{
  display:none; flex-direction:column; gap:6px; padding:7px; border-radius:0;
  background:#0C0E13; border:2px solid #0B0C0E; box-shadow:4px 4px 0 #0B0C0E; pointer-events:auto;
}
#nj-neon-sd-fab.nj-neon-light .nj-neon-fab-menu{ background:#F4F5F2; }
#nj-neon-sd-fab.is-open .nj-neon-fab-menu{ display:flex; }
#nj-neon-sd-fab .nj-neon-fab-item{
  appearance:none; -webkit-appearance:none; cursor:pointer; white-space:nowrap;
  min-height:36px; padding:6px 12px; border-radius:0; font-size:12px; font-weight:900;
  color:#08090C; background:#00F5D4; border:2px solid #0B0C0E; box-shadow:3px 3px 0 #0B0C0E;
  transform:skewX(-8deg); display:inline-flex; align-items:center; justify-content:center;
}
#nj-neon-sd-fab .nj-neon-fab-item > span{ display:inline-block; transform:skewX(8deg); }
#nj-neon-sd-fab .nj-neon-fab-item.is-clash{ background:#FF176B; color:#FFFFFF; }
#nj-neon-sd-fab .nj-neon-fab-item:hover{ transform:skewX(-8deg) translateY(-1px); }
#nj-neon-sd-fab .nj-neon-fab-pill{
  appearance:none; -webkit-appearance:none; pointer-events:auto; cursor:grab; touch-action:none;
  min-width:112px; height:36px; padding:0 12px; border-radius:0;
  background:linear-gradient(90deg,#00F5D4 0%,#00F5D4 78%,#FF176B 78%,#FF176B 100%);
  border:2px solid #0B0C0E; color:#08090C;
  font-size:12px; font-weight:900; letter-spacing:.04em;
  box-shadow:3px 3px 0 #0B0C0E; transform:skewX(-8deg);
  display:inline-flex; align-items:center; justify-content:center; user-select:none;
}
#nj-neon-sd-fab.nj-neon-light .nj-neon-fab-pill{
  background:linear-gradient(90deg,#F4F5F2 0%,#F4F5F2 82%,#FF176B 82%,#FF176B 100%);
  color:#0B0C0E;
}
#nj-neon-sd-fab.is-dragging .nj-neon-fab-pill{ cursor:grabbing; }
#nj-neon-sd-fab .nj-neon-fab-label{ display:inline-block; transform:skewX(8deg); white-space:nowrap; }
#nj-neon-sd-fab .nj-neon-fab-short{ display:none; }
#nj-neon-toast{
  position:fixed; left:50%; bottom:88px; transform:translateX(-50%); z-index:99998;
  padding:7px 14px; border-radius:0; background:#08090C; color:#00F5D4;
  border:2px solid #00F5D4; box-shadow:4px 4px 0 #0B0C0E;
  font-family:"JetBrains Mono","Consolas","Microsoft YaHei",monospace; font-size:12px; font-weight:900; pointer-events:none; text-shadow:none;
}

/* =====================================================================
   U1~U4 缝合补全：04b 全部新类名高定双模样式（0 毛玻璃 / 0 滤镜阴影 / 0 裸选择器）
   ===================================================================== */
body.nj-neon-sd-open{ overflow:hidden; }
.nj-neon-sd-sprocket{
  display:flex; align-items:center; justify-content:space-between; gap:8px;
  padding:4px 12px; background:#050609; color:#D9BA82;
  border-bottom:1.5px solid #0B0C0E;
  background-image:repeating-linear-gradient(90deg, rgba(244,245,242,.22) 0 8px, transparent 8px 18px);
  background-size:100% 4px; background-repeat:no-repeat; background-position:0 1px;
  font-family:"JetBrains Mono","Consolas",monospace; font-size:9.5px; font-weight:900; letter-spacing:.12em;
}
.nj-neon-sd-ruler{
  display:flex; align-items:center; gap:5px; flex:1 1 auto; min-width:0; flex-wrap:wrap;
}
.nj-neon-sd-ruler.is-film{
  display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:4px;
  padding:4px 6px; background:#08090C; border:1.5px solid #0B0C0E;
}
.nj-neon-sd-step-num{
  display:inline-block; margin-right:4px; font-weight:900; color:#00F5D4;
}
.nj-neon-sd-step.is-active .nj-neon-sd-step-num{ color:#08090C; }
.nj-neon-sd-sw-full{ display:inline; }
.nj-neon-sd-sw-mini{ display:none; }
.nj-neon-sd-hud{
  display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:8px;
  padding:5px 12px; background:var(--c4-drawer); border-bottom:1.5px solid var(--c4-line);
  font-family:"JetBrains Mono","Consolas",monospace; font-size:10.5px; font-weight:800; color:var(--ink-main);
}
.nj-neon-sd-hud-vs{ font-weight:900; color:var(--ink-main); }
.nj-neon-sd-hud-streak{ color:#00C9AE; }
.nj-neon-sd-hud-coins{ color:#D9BA82; }
.nj-neon-sd-hud-timer{
  padding:1px 7px; background:#08090C; color:#00F5D4; border:1px solid #00F5D4;
}
.nj-neon-sd-shell.nj-neon-light .nj-neon-sd-hud-streak,
.nj-neon-sd-shell[data-theme="light"] .nj-neon-sd-hud-streak{ color:#007E6E; }
.nj-neon-light .nj-neon-sd-coins,
.nj-neon-light .nj-neon-sd-hud-coins,
[data-theme="light"] .nj-neon-sd-coins,
[data-theme="light"] .nj-neon-sd-hud-coins,
.nj-neon-sd-shell.nj-neon-light .nj-neon-sd-hud-coins,
.nj-neon-sd-shell[data-theme="light"] .nj-neon-sd-hud-coins{ color:#9A6400 !important; font-weight:800; }

/* 图1：双屏连麦 PK 舞台（--split 0.36s 弹性推拉 + 100% 全彩鲜活立绘 + 彩色印刷纹章兜底） */
.nj-neon-sd-hero,
.nj-neon-sd-pk-stage{
  position:relative; min-height:192px; overflow:hidden;
  border:2px solid #0B0C0E; box-shadow:5px 5px 0 #0B0C0E; background:#08090C;
}
.nj-neon-sd-pk-left{
  position:absolute; inset:0;
  background:
    radial-gradient(rgba(8,9,12,.22) 1.2px, transparent 1.2px) 0 0 / 7px 7px,
    linear-gradient(125deg, #00F5D4 0%, #00B8A9 72%, #083B3F 100%);
  clip-path:polygon(0 0, calc(var(--split,54%) + 6%) 0, calc(var(--split,54%) - 6%) 100%, 0 100%);
  transition:clip-path .36s cubic-bezier(.22,1,.36,1);
}
.nj-neon-sd-pk-right{
  position:absolute; inset:0;
  background:
    repeating-linear-gradient(-45deg, rgba(8,9,12,.16) 0 4px, transparent 4px 10px),
    linear-gradient(135deg, #2A0619 0%, #B81253 40%, #FF176B 100%);
  clip-path:polygon(calc(var(--split,54%) + 6%) 0, 100% 0, 100% 100%, calc(var(--split,54%) - 6%) 100%);
  transition:clip-path .36s cubic-bezier(.22,1,.36,1);
}
.nj-neon-sd-seam{
  position:absolute; top:-16px; bottom:-16px; left:var(--split,54%); width:4px; z-index:4;
  background:#F7F7F5; transform:translateX(-50%) rotate(13deg); pointer-events:none;
  transition:left .36s cubic-bezier(.22,1,.36,1);
}
.nj-neon-sd-onair{
  position:absolute; top:10px; left:12px; z-index:6;
  padding:3px 9px; background:#F7F7F5; color:#08090C;
  border:1.5px solid #08090C; box-shadow:3px 3px 0 #08090C; transform:rotate(-2deg);
  font-family:"JetBrains Mono","Consolas",monospace; font-size:10px; font-weight:900; letter-spacing:.1em;
}
.nj-neon-sd-combo{
  position:absolute; top:18%; left:var(--split,54%); z-index:7;
  transform:translate(-50%,-50%) skewX(-12deg);
  padding:2px 9px; background:#FFB020; color:#08090C;
  border:1.5px solid #08090C; box-shadow:3px 3px 0 #08090C;
  font-family:"Arial Black","Impact",sans-serif; font-style:italic; font-size:11px; white-space:nowrap;
  transition:left .36s cubic-bezier(.22,1,.36,1);
}
.nj-neon-sd-vs{
  position:absolute; top:52%; left:var(--split,54%); z-index:7;
  transform:translate(-50%,-50%) skewX(-14deg) rotate(-5deg);
  padding:2px 12px; background:#08090C; color:#F7F7F5;
  border:2.5px solid #F7F7F5; box-shadow:4px 4px 0 #000;
  font-family:"Arial Black","Impact",sans-serif; font-style:italic; font-size:20px; letter-spacing:.06em;
  transition:left .36s cubic-bezier(.22,1,.36,1);
}
.nj-neon-sd-eq{
  position:absolute; left:var(--split,54%); bottom:8px; transform:translateX(-50%);
  width:88px; height:24px; z-index:6; pointer-events:none;
  transition:left .36s cubic-bezier(.22,1,.36,1);
}
.nj-neon-sd-eq-bar{ fill:#FFD666; }
.nj-neon-sd-side-meta{
  position:absolute; left:14px; bottom:10px; z-index:5; display:flex; flex-direction:column; gap:2px;
}
.nj-neon-sd-side-meta.is-right{ left:auto; right:14px; text-align:right; align-items:flex-end; }
.nj-neon-sd-pct{
  font-family:"Arial Black","Impact",sans-serif; font-style:italic; font-size:40px; line-height:.88;
  letter-spacing:-.04em; color:#08090C;
}
.nj-neon-sd-side-meta.is-right .nj-neon-sd-pct{ color:#F7F7F5; text-shadow:3px 3px 0 rgba(8,9,12,.85); }
.nj-neon-sd-side-name{
  padding:2px 7px; background:#08090C; color:#F7F7F5;
  font-family:"JetBrains Mono","Consolas",monospace; font-size:10.5px; font-weight:900; width:fit-content;
}

/* 100% 全彩鲜活立绘 & 高对比彩色印刷纹章兜底 */
.nj-neon-sd-portrait{
  position:absolute; inset:0; overflow:hidden; pointer-events:none;
  display:flex; align-items:center; justify-content:center;
}
.nj-neon-sd-pk-left .nj-neon-sd-portrait{ width:56%; left:4%; }
.nj-neon-sd-pk-right .nj-neon-sd-portrait{ width:56%; left:auto; right:4%; }
.nj-neon-sd-portrait-img{
  width:100%; height:100%; object-fit:cover; object-position:50% 15%; display:block;
  filter:contrast(1.06) saturate(1.12);
}
.nj-neon-sd-pk-left .nj-neon-sd-portrait-img,
.nj-neon-sd-pk-right .nj-neon-sd-portrait-img,
.nj-neon-sd-side .nj-neon-sd-portrait img,
.nj-neon-sd-side .nj-neon-sd-portrait-img{
  object-fit:contain; object-position:50% 8%;
}
.nj-neon-sd-strip .nj-neon-sd-portrait-img,
.nj-neon-sd-strip .nj-neon-sd-portrait img,
.nj-neon-sd-member .nj-neon-sd-portrait-img,
.nj-neon-sd-member .nj-neon-sd-portrait img{
  object-fit:cover; object-position:50% 24%;
}
.nj-neon-sd-portrait.is-fallback .nj-neon-sd-portrait-img{ display:none; }
.nj-neon-sd-portrait-fb{
  display:none; flex-direction:column; align-items:center; justify-content:center; gap:5px;
  width:100%; height:100%; padding:10px; color:#F7F7F5;
  background:
    radial-gradient(circle, rgba(217,186,130,.24) 1.2px, transparent 1.3px) 0 0 / 8px 8px,
    linear-gradient(135deg, #121A2B 0%, #1E1330 52%, #2B0D22 100%);
  border:2px solid #D9BA82; box-sizing:border-box;
}
.nj-neon-sd-pk-left .nj-neon-sd-portrait-fb{
  color:#08090C;
  background:
    radial-gradient(circle, rgba(8,9,12,.16) 1.2px, transparent 1.3px) 0 0 / 7px 7px,
    linear-gradient(135deg, #7CFCEB 0%, #00E0C2 62%, #D9BA82 100%);
  border-color:#08090C;
}
.nj-neon-sd-pk-right .nj-neon-sd-portrait-fb{
  color:#FFFFFF;
  background:
    repeating-linear-gradient(-45deg, rgba(8,9,12,.18) 0 4px, transparent 4px 10px),
    linear-gradient(135deg, #3D0A24 0%, #D9145F 58%, #FF4D8D 100%);
  border-color:#FFE28A;
}
.nj-neon-sd-portrait.is-fallback .nj-neon-sd-portrait-fb{ display:flex; }
.nj-neon-sd-fb-num{
  font-family:"Arial Black","Impact",sans-serif; font-style:italic; font-size:20px; line-height:1; opacity:.9;
}
.nj-neon-sd-fb-svg{ width:40px; height:40px; display:block; opacity:.96; }
.nj-neon-sd-fb-role{
  font-family:"JetBrains Mono","Consolas",monospace; font-size:9.5px; font-weight:900;
  padding:2px 7px; background:#08090C; color:#00F5D4; border:1.5px solid #D9BA82; letter-spacing:.06em;
}
.nj-neon-sd-pk-right .nj-neon-sd-fb-role{ color:#FF77B7; border-color:#FFE28A; }

/* 金箔 SC 条内部排版 & 弹幕灯牌 */
.nj-neon-sd-sc-badge{
  padding:2px 6px; background:#08090C; color:#FFE28A; flex-shrink:0;
  font-family:"JetBrains Mono","Consolas",monospace; font-size:9.5px; font-weight:900; letter-spacing:.08em;
}
.nj-neon-sd-sc-txt{ flex:1; min-width:0; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.nj-neon-sd-sc-amt{
  padding:2px 7px; background:#08090C; color:#FFD666; flex-shrink:0;
  font-family:"JetBrains Mono","Consolas",monospace; font-size:10.5px; font-weight:900;
}
.nj-neon-sd-danmaku{ display:flex; align-items:baseline; gap:6px; }
.nj-neon-sd-fan-tag{
  padding:1px 5px; background:#00F5D4; color:#08090C; flex-shrink:0;
  font-family:"JetBrains Mono","Consolas",monospace; font-size:9px; font-weight:900;
}
.nj-neon-sd-danmaku.is-hot .nj-neon-sd-fan-tag{ background:#FF176B; color:#FFFFFF; }
.nj-neon-sd-danmaku.is-gold .nj-neon-sd-fan-tag{ background:#FFB020; color:#08090C; }
.nj-neon-sd-danmaku-author{
  font-family:"JetBrains Mono","Consolas",monospace; font-size:10.5px; font-weight:900;
  color:#00C9AE; flex-shrink:0;
}
.nj-neon-sd-shell.nj-neon-light .nj-neon-sd-danmaku-author,
.nj-neon-sd-shell[data-theme="light"] .nj-neon-sd-danmaku-author{ color:#007E6E; }
.nj-neon-sd-danmaku-txt{ flex:1; min-width:0; }

/* 偷塔倒计时条 */
.nj-neon-sd-snipe-bar{
  display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap;
  padding:6px 10px; background:#190810; color:#F7F7F5;
  border:2px solid #FF176B; box-shadow:4px 4px 0 #0B0C0E;
}
.nj-neon-sd-snipe-title{
  font-family:"JetBrains Mono","Consolas",monospace; font-size:10.5px; font-weight:900; color:#FF7AA8;
}
.nj-neon-sd-snipe-clock{
  font-family:"Arial Black","Impact",sans-serif; font-style:italic; font-size:18px; color:#00F5D4;
}
.nj-neon-sd-snipe-go{
  appearance:none; -webkit-appearance:none; padding:5px 12px; cursor:pointer;
  background:#FF176B; color:#FFFFFF; border:2px solid #08090C; box-shadow:3px 3px 0 #000;
  font-size:11.5px; font-weight:900; transform:skewX(-10deg);
}

/* 图2：Livehouse 四幕对邦台顶栏与舞台 */
.nj-neon-sd-head.is-clash{
  display:grid; grid-template-columns:auto minmax(0,1fr) auto; align-items:center; gap:10px;
}
.nj-neon-sd-masthead{
  display:flex; flex-direction:column; padding:4px 10px; background:#08090C; color:#F7F7F5;
  border:2px solid #0B0C0E; box-shadow:3px 3px 0 #00F5D4; transform:skewX(-6deg);
}
.nj-neon-sd-masthead > *{ transform:skewX(6deg); }
.nj-neon-sd-mast-en{
  font-family:"Arial Black","Impact",sans-serif; font-size:10px; letter-spacing:.14em; color:#00F5D4;
}
.nj-neon-sd-mast-cn{ font-size:15px; font-weight:900; line-height:1.1; }
.nj-neon-sd-mast-venue{
  font-family:"JetBrains Mono","Consolas",monospace; font-size:9px; color:#D9BA82; letter-spacing:.08em;
}
.nj-neon-sd-film-acts{ display:flex; flex-direction:column; gap:4px; min-width:0; }
.nj-neon-sd-film-code{
  display:flex; justify-content:space-between; gap:8px; flex-wrap:wrap;
  font-family:"JetBrains Mono","Consolas",monospace; font-size:9.5px; font-weight:800; color:var(--ink-sub);
}
.nj-neon-sd-clash-right{ display:flex; flex-direction:column; align-items:flex-end; gap:5px; }
.nj-neon-sd-clash-meters{ display:flex; align-items:center; gap:8px; }
.nj-neon-sd-wave{ width:112px; height:22px; background:#08090C; border:1px solid #0B0C0E; display:block; }
.nj-neon-sd-wave-axis{ stroke:rgba(255,255,255,.22); stroke-width:1; }
.nj-neon-sd-wave-line{ fill:none; stroke:#00F5D4; stroke-width:1.6; }
.nj-neon-sd-encore-gauge{ display:flex; flex-direction:column; gap:2px; min-width:112px; }
.nj-neon-sd-encore-lbl{
  font-family:"JetBrains Mono","Consolas",monospace; font-size:9.5px; font-weight:900; color:var(--ink-main);
}
.nj-neon-sd-encore-steps{ display:grid; grid-template-columns:repeat(10,1fr); gap:2px; height:8px; }
.nj-neon-sd-encore-cell{ background:var(--c4-drawer); border:1px solid var(--c4-line); }
.nj-neon-sd-encore-cell.is-lit{ background:#D9BA82; border-color:#0B0C0E; }

.nj-neon-sd-clash-stage{
  display:grid; grid-template-columns:minmax(0,1fr) 28px 186px; gap:10px; align-items:stretch;
}
.nj-neon-sd-strips{
  display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:8px; min-width:0;
}
.nj-neon-sd-strip-top{
  position:absolute; top:4px; left:6px; z-index:5; padding:1px 5px;
  background:#08090C; color:#F7F7F5;
  font-family:"JetBrains Mono","Consolas",monospace; font-size:8.5px; font-weight:900; letter-spacing:.06em;
}
.nj-neon-sd-strip.is-solo .nj-neon-sd-strip-top{ background:#00F5D4; color:#08090C; }
.nj-neon-sd-solo-tag{
  position:absolute; left:6px; bottom:30px; z-index:5; padding:1px 6px;
  background:#00F5D4; color:#08090C; border:1.5px solid #08090C;
  font-family:"JetBrains Mono","Consolas",monospace; font-size:9px; font-weight:900;
}
.nj-neon-sd-strip:not(.is-solo) .nj-neon-sd-solo-tag,
.nj-neon-sd-member:not(.is-solo) .nj-neon-sd-solo-tag{ display:none !important; }
.nj-neon-sd-strip-foot{
  position:relative; z-index:4; display:flex; align-items:center; gap:5px;
  padding:4px 7px; background:rgba(8,9,12,.9); color:#F7F7F5; border-top:1.5px solid #0B0C0E;
}
.nj-neon-sd-strip-idx{
  font-family:"Arial Black","Impact",sans-serif; font-style:italic; font-size:13px; color:#00F5D4;
}
.nj-neon-sd-strip-name{
  font-size:10.5px; font-weight:900; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;
}
/* 裂痕警报条固定在卡面最底缘，绝不遮挡面部 */
.nj-neon-sd-rift-warn{
  position:relative; z-index:5; display:block; width:100%; padding:2px 6px; text-align:center;
  background:#FF176B; color:#FFFFFF; border-top:1.5px solid #0B0C0E;
  font-family:"JetBrains Mono","Consolas",monospace; font-size:9px; font-weight:900; letter-spacing:.05em;
  white-space:nowrap; overflow:hidden; text-overflow:ellipsis;
}
.nj-neon-sd-clash-vs{
  display:flex; align-items:center; justify-content:center;
  background:#D9BA82; color:#08090C; border:2px solid #0B0C0E; box-shadow:3px 3px 0 #0B0C0E;
  font-family:"Arial Black","Impact",sans-serif; font-style:italic; font-size:13px; writing-mode:vertical-rl;
  letter-spacing:.18em;
}
.nj-neon-sd-rival-tag{
  position:absolute; top:6px; left:6px; z-index:5; padding:2px 6px;
  background:#FF176B; color:#FFFFFF;
  font-family:"JetBrains Mono","Consolas",monospace; font-size:9px; font-weight:900;
}
.nj-neon-sd-rival-name{
  position:relative; z-index:5; margin-top:auto; padding:4px 7px;
  background:#08090C; color:#F7F7F5; border:1.5px solid #D9BA82;
  font-size:12px; font-weight:900; text-align:center;
}
.nj-neon-sd-ticker{
  display:flex; align-items:center; gap:8px; padding:6px 10px;
  background:#08090C; color:#F7F7F5; border:1.5px solid #0B0C0E;
  font-family:"JetBrains Mono","Consolas",monospace; font-size:10.5px;
}
.nj-neon-sd-ticker-badge{
  padding:2px 7px; background:#D9BA82; color:#08090C; font-weight:900; flex-shrink:0;
}
.nj-neon-sd-ticker-badge.is-ready{ background:#00F5D4; color:#08090C; }
.nj-neon-sd-ticker-txt{ flex:1; min-width:0; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.nj-neon-sd-crisis-tag{
  display:inline-block; margin-right:6px; padding:1px 6px; background:#FF176B; color:#FFFFFF;
  font-family:"JetBrains Mono","Consolas",monospace; font-size:9.5px; font-weight:900;
}

/* 按钮内层反斜切 + 结算票根头/芯片（双模高对比） */
.nj-neon-sd-btn-in{
  transform:skewX(10deg); display:flex; flex-direction:column; gap:2px; width:100%; padding-bottom:10px;
}
.nj-neon-sd-btn.is-icebreak{
  background:#00F5D4; border-color:#0B0C0E; color:#08090C !important; font-weight:900;
}
.nj-neon-sd-btn.is-icebreak strong,
.nj-neon-sd-btn.is-icebreak span:not(.nj-neon-sd-cost):not(.nj-neon-sd-btn-tag),
.nj-neon-sd-btn.is-icebreak .nj-neon-sd-btn-meta{ color:#08090C !important; font-weight:900; }
.nj-neon-sd-res-head{ display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:6px; }
.nj-neon-sd-res-stamp{
  padding:2px 8px; background:#08090C; color:#00F5D4;
  font-family:"JetBrains Mono","Consolas",monospace; font-size:10.5px; font-weight:900;
}
.nj-neon-sd-res-chips{ display:flex; flex-wrap:wrap; gap:5px; }
.nj-neon-sd-res-chip{
  padding:2px 6px; background:var(--c4-drawer); color:var(--ink-main); border:1px solid var(--c4-line);
  font-family:"JetBrains Mono","Consolas",monospace; font-size:9.5px; font-weight:800;
}
.nj-neon-sd-res-desc{ font-size:11.5px; line-height:1.5; color:var(--ink-main); margin:0; }

/* ===== V3 1:1 FINAL.html 微反馈动效 + 契约 §3 战斗HUD/博弈/成长抽屉 ===== */
.nj-neon-sd-hero::after,
.nj-neon-sd-pk-stage::after{
  content:""; position:absolute; inset:0; pointer-events:none; z-index:8; opacity:0;
}
.nj-neon-sd-shell:not([data-fx="off"]) .nj-neon-sd-hero.surge-left::after,
.nj-neon-sd-shell:not([data-fx="off"]) .nj-neon-sd-pk-stage.surge-left::after{
  background:linear-gradient(90deg, rgba(0,245,212,.52), rgba(0,245,212,.14) 45%, transparent 72%);
  animation:njSdSurgeL .52s cubic-bezier(.22,1,.36,1) both;
}
.nj-neon-sd-shell:not([data-fx="off"]) .nj-neon-sd-hero.surge-right::after,
.nj-neon-sd-shell:not([data-fx="off"]) .nj-neon-sd-pk-stage.surge-right::after{
  background:linear-gradient(270deg, rgba(255,23,107,.54), rgba(255,23,107,.16) 45%, transparent 72%);
  animation:njSdSurgeR .52s cubic-bezier(.22,1,.36,1) both;
}
@keyframes njSdSurgeL{
  0%{ opacity:1; transform:translate3d(-100%,0,0); }
  100%{ opacity:0; transform:translate3d(100%,0,0); }
}
@keyframes njSdSurgeR{
  0%{ opacity:1; transform:translate3d(100%,0,0); }
  100%{ opacity:0; transform:translate3d(-100%,0,0); }
}
.nj-neon-sd-shell:not([data-fx="off"]) .nj-neon-sd-vs.is-hit{
  animation:njSdVsPop .28s cubic-bezier(.22,1,.36,1) both;
}
@keyframes njSdVsPop{
  0%{ transform:translate(-50%,-50%) skewX(-14deg) rotate(-5deg) scale(1); }
  42%{ transform:translate(-50%,-50%) skewX(-14deg) rotate(-2deg) scale(1.24); }
  100%{ transform:translate(-50%,-50%) skewX(-14deg) rotate(-5deg) scale(1); }
}
.nj-neon-sd-shell:not([data-fx="off"]) .nj-neon-sd-combo.is-pop{
  animation:njSdComboPop .32s cubic-bezier(.2,1.55,.4,1) both;
}
@keyframes njSdComboPop{
  0%{ transform:translate(-50%,-50%) skewX(-12deg) scale(.75); }
  55%{ transform:translate(-50%,-58%) skewX(-12deg) scale(1.24); }
  100%{ transform:translate(-50%,-50%) skewX(-12deg) scale(1); }
}
.nj-neon-sd-shell:not([data-fx="off"]) .nj-neon-sd-sc-foil.flash-left::after{
  width:46%; background:linear-gradient(102deg,transparent,rgba(0,245,212,.68) 45%,rgba(255,255,255,.78) 54%,transparent);
  animation:njSdScFlashL .55s cubic-bezier(.22,1,.36,1) both;
}
.nj-neon-sd-shell:not([data-fx="off"]) .nj-neon-sd-sc-foil.flash-right::after{
  width:46%; background:linear-gradient(102deg,transparent,rgba(255,23,107,.68) 45%,rgba(255,255,255,.78) 54%,transparent);
  animation:njSdScFlashR .55s cubic-bezier(.22,1,.36,1) both;
}
@keyframes njSdScFlashL{
  0%{ transform:translate3d(-120%,0,0); }
  100%{ transform:translate3d(260%,0,0); }
}
@keyframes njSdScFlashR{
  0%{ transform:translate3d(260%,0,0); }
  100%{ transform:translate3d(-120%,0,0); }
}

/* 飞字数值 + 底部工业 Toast + 260ms 斜切纯色印章 */
.nj-neon-sd-delta{
  position:absolute; left:50%; top:38%; z-index:9; pointer-events:none;
  padding:2px 8px; border:1.5px solid #08090C; box-shadow:3px 3px 0 #08090C;
  font-family:"Arial Black","Impact",sans-serif; font-style:italic; font-size:15px; line-height:1.1;
  transform:translate(-50%,-50%) skewX(-10deg);
}
.nj-neon-sd-delta.is-pos{ background:#00F5D4; color:#08090C; }
.nj-neon-sd-delta.is-neg{ background:#FF176B; color:#FFFFFF; }
.nj-neon-sd-shell:not([data-fx="off"]) .nj-neon-sd-delta{
  animation:njSdDeltaFly .68s cubic-bezier(.22,1,.36,1) forwards;
}
@keyframes njSdDeltaFly{
  0%{ opacity:0; transform:translate(-50%,8px) skewX(-10deg) scale(.86); }
  20%{ opacity:1; transform:translate(-50%,-8px) skewX(-10deg) scale(1.08); }
  100%{ opacity:0; transform:translate(-50%,-36px) skewX(-10deg) scale(.96); }
}
.nj-neon-sd-toast{
  position:absolute; left:50%; bottom:12px; z-index:12; pointer-events:none;
  opacity:0; transform:translate(-50%,10px);
  padding:6px 14px; background:#08090C; color:#00F5D4;
  border:2px solid #00F5D4; box-shadow:4px 4px 0 #0B0C0E;
  font-family:"JetBrains Mono","Consolas",monospace; font-size:11.5px; font-weight:900; white-space:nowrap;
  transition:opacity .18s ease, transform .2s cubic-bezier(.22,1,.36,1);
}
.nj-neon-sd-toast.is-show{ opacity:1; transform:translate(-50%,0); }
.nj-neon-sd-stamp{
  position:absolute; left:50%; top:50%; z-index:11; pointer-events:none;
  opacity:0; padding:6px 18px; border:3px solid #08090C; box-shadow:5px 5px 0 #08090C;
  font-family:"Arial Black","Impact","PingFang SC","Microsoft YaHei",sans-serif; font-style:italic;
  font-size:20px; font-weight:900; letter-spacing:.08em; white-space:nowrap;
  transform:translate(-50%,-50%) rotate(-10deg) scale(1.35);
}
.nj-neon-sd-stamp.is-show{ opacity:1; transform:translate(-50%,-50%) rotate(-8deg) scale(1); }
.nj-neon-sd-stamp.is-show.is-counter{ background:#00F5D4; color:#08090C; }
.nj-neon-sd-stamp.is-show.is-icebreak{ background:#FFD666; color:#08090C; border-color:#08090C; }
.nj-neon-sd-shell:not([data-fx="off"]) .nj-neon-sd-stamp.is-show{
  animation:njSdStampSlam .26s cubic-bezier(.22,1,.36,1) both;
}
@keyframes njSdStampSlam{
  0%{ opacity:0; transform:translate(-50%,-50%) rotate(-14deg) scale(1.55); }
  70%{ opacity:1; transform:translate(-50%,-50%) rotate(-7deg) scale(.95); }
  100%{ opacity:1; transform:translate(-50%,-50%) rotate(-8deg) scale(1); }
}

/* 契约 §3：对手意图预告（桌面/手机层级置顶不被裁切）+ 4拍蓄力槽 + 赌注筹码 */
.nj-neon-sd-intent{
  position:absolute; z-index:9;
  display:inline-flex; align-items:center; gap:5px; padding:2px 8px;
  background:#141925; color:#FFE28A; border:1.5px solid #D9BA82;
  font-family:"JetBrains Mono","Consolas",monospace; font-size:10px; font-weight:900;
  white-space:nowrap; max-width:100%; overflow:hidden; text-overflow:ellipsis;
}
.nj-neon-sd-pk-stage .nj-neon-sd-intent,
.nj-neon-sd-hero .nj-neon-sd-intent{
  top:8px; right:12px; left:auto; max-width:calc(46% - 16px);
}
.nj-neon-sd-rival-card .nj-neon-sd-intent{
  top:34px; left:8px; right:auto; max-width:calc(100% - 16px);
}
.nj-neon-sd-intent.is-danger{
  background:#FF176B; color:#FFFFFF; border-color:#08090C; box-shadow:2px 2px 0 #08090C;
}
.nj-neon-sd-beat-bar{
  display:inline-flex; align-items:center; gap:4px; padding:2px 6px;
  background:#08090C; color:#F4F5F2 !important; border:1.5px solid var(--c4-line);
}
.nj-neon-sd-beat-bar span,
.nj-neon-light .nj-neon-sd-beat-bar,
.nj-neon-light .nj-neon-sd-beat-bar span,
[data-theme="light"] .nj-neon-sd-beat-bar,
[data-theme="light"] .nj-neon-sd-beat-bar span{
  color:#F4F5F2 !important;
}
.nj-neon-sd-beat-pip{
  width:12px; height:8px; background:rgba(244,245,242,.18); border:1px solid #08090C;
  transform:skewX(-12deg); transition:background .16s ease, transform .16s ease;
}
.nj-neon-sd-beat-pip.is-on{
  background:#00F5D4; border-color:#08090C; transform:skewX(-12deg) scale(1.08);
}
.nj-neon-sd-stakes{
  display:inline-flex; align-items:center; gap:5px; flex-wrap:wrap;
}
.nj-neon-sd-stake-chip{
  appearance:none; -webkit-appearance:none; padding:2px 8px; cursor:pointer;
  background:var(--c4-surface); color:var(--ink-main); border:1.5px solid var(--c4-line);
  font-family:"JetBrains Mono","Consolas",monospace; font-size:10px; font-weight:900;
  transition:transform .12s ease, background .14s ease, border-color .14s ease;
}
.nj-neon-sd-stake-chip:hover:not(.is-disabled):not(:disabled){ border-color:#00F5D4; transform:translateY(-1px); }
.nj-neon-sd-stake-chip.is-active{
  background:#FFD666; color:#08090C !important; border-color:#08090C; box-shadow:2px 2px 0 #08090C;
}
.nj-neon-sd-stake-chip.is-disabled{ opacity:.4; cursor:not-allowed; pointer-events:none; }

/* 契约 §3：个人成长抽屉（供 03 大本营/小手机渲染，双模高对比 + 100% 全彩头像） */
.nj-neon-growth-drawer,
#chat .mes_text .nj-neon-growth-drawer{
  display:flex; flex-direction:column; gap:8px; padding:10px 12px; margin:8px 0 0;
  background:#111520; color:#F4F5F2; border:2px solid #00F5D4; box-shadow:4px 4px 0 #08090C;
  font-family:"PingFang SC","Noto Sans SC","Microsoft YaHei",system-ui,sans-serif; text-shadow:none;
}
.nj-neon-growth-drawer > summary,
#chat .mes_text .nj-neon-growth-drawer > summary{
  list-style:none; cursor:pointer; margin:0; padding:0; background:transparent; color:inherit;
}
.nj-neon-growth-drawer > summary::-webkit-details-marker,
#chat .mes_text .nj-neon-growth-drawer > summary::-webkit-details-marker{ display:none; }
.nj-neon-growth-head{
  display:flex; align-items:center; gap:10px; padding-bottom:6px; border-bottom:1.5px solid rgba(244,245,242,.18);
}
.nj-neon-growth-avatar{
  flex:0 0 54px; width:54px; height:54px; overflow:hidden;
  border:2px solid #00F5D4; box-shadow:3px 3px 0 #08090C; background:#1B2130;
  display:flex; align-items:center; justify-content:center;
}
.nj-neon-growth-avatar img{
  width:100%; height:100%; object-fit:cover; object-position:50% 15%; display:block;
  filter:contrast(1.06) saturate(1.12);
}
.nj-neon-growth-bars{
  display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:6px;
}
.nj-neon-growth-bar{
  display:flex; flex-direction:column; gap:3px; padding:5px 7px;
  background:#181D2B; border:1px solid rgba(244,245,242,.18);
  font-family:"JetBrains Mono","Consolas",monospace; font-size:10.5px; font-weight:800;
}
.nj-neon-growth-actions{
  display:flex; flex-wrap:wrap; gap:6px; align-items:center;
}
.nj-neon-growth-caution{
  padding:5px 8px; background:#FF176B; color:#FFFFFF; border:1.5px solid #08090C;
  font-family:"JetBrains Mono","Consolas",monospace; font-size:10.5px; font-weight:900;
}
.nj-neon-growth-sig{
  padding:5px 8px; background:rgba(217,186,130,.14); color:#FFE28A;
  border-left:3px solid #D9BA82; font-size:11px; font-weight:800; line-height:1.4;
}
#nj-phone-shell .nj-neon-growth-drawer,
#nj-phone-shell[data-theme="light"] .nj-neon-growth-drawer,
.nj-neon-phone-wrap .nj-neon-growth-drawer,
[data-neon-phone-root] .nj-neon-growth-drawer{
  background:#171C28; color:#EEF2F7; border-color:#00F5D4; box-shadow:4px 4px 0 #08090C;
}
#nj-phone-shell .nj-neon-growth-head,
#nj-phone-shell[data-theme="light"] .nj-neon-growth-head,
.nj-neon-phone-wrap .nj-neon-growth-head,
[data-neon-phone-root] .nj-neon-growth-head{ color:#EEF2F7; border-bottom-color:rgba(238,242,247,.18); }
#nj-phone-shell .nj-neon-growth-bar,
#nj-phone-shell[data-theme="light"] .nj-neon-growth-bar,
.nj-neon-phone-wrap .nj-neon-growth-bar,
[data-neon-phone-root] .nj-neon-growth-bar{ background:#121722; color:#EEF2F7; border-color:rgba(238,242,247,.18); }
#nj-phone-shell .nj-neon-growth-bar small,
.nj-neon-phone-wrap .nj-neon-growth-bar small,
[data-neon-phone-root] .nj-neon-growth-bar small{ color:#B4C2D6; }
#nj-phone-shell .nj-neon-growth-sig,
#nj-phone-shell[data-theme="light"] .nj-neon-growth-sig,
.nj-neon-phone-wrap .nj-neon-growth-sig,
[data-neon-phone-root] .nj-neon-growth-sig{ background:rgba(217,186,130,.14); color:#FFD666; border-left-color:#D9BA82; }
.nj-neon-light .nj-neon-growth-drawer,
#chat .mes.nj-neon-light .mes_text .nj-neon-growth-drawer{
  background:#F7F7F5; color:#11141C; border-color:#0B0C0E; box-shadow:4px 4px 0 #0B0C0E;
}
.nj-neon-light .nj-neon-growth-head{ border-bottom-color:rgba(17,20,28,.18); }
.nj-neon-light .nj-neon-growth-bar{ background:#FFFFFF; color:#11141C; border-color:rgba(17,20,28,.22); font-family:"JetBrains Mono","Consolas","Microsoft YaHei",monospace; font-size:12px; }
.nj-neon-light .nj-neon-growth-sig{ background:rgba(184,134,46,.14); color:#7A4F0A; border-left-color:#B8862E; font-size:12px; }

/* 浅色画廊/白天模式防发糊：补齐 Microsoft YaHei 兜底且可读小字不低于 12px（保留暗房与演出霓虹文字特效） */
#chat .mes[data-chord-theme="nihong"].nj-neon-light .nj-neon-du,
#chat .mes[data-chord-theme="nihong"].nj-neon-light .nj-neon-gig-tape,
#chat .mes[data-chord-theme="nihong"].nj-neon-light .nj-neon-gig-encore,
#chat .mes[data-chord-theme="nihong"].nj-neon-light .nj-neon-gig-enum,
#chat .mes[data-chord-theme="nihong"].nj-neon-light .nj-neon-live.is-archived>.chord-arch-bar,
#chat .mes[data-chord-theme="nihong"].nj-neon-light .nj-neon-gig.is-archived>.chord-arch-bar,
.nj-neon-sd-shell.nj-neon-light .nj-neon-sd-hud,
.nj-neon-sd-shell[data-theme="light"] .nj-neon-sd-hud,
.nj-neon-sd-shell.nj-neon-light .nj-neon-sd-step,
.nj-neon-sd-shell[data-theme="light"] .nj-neon-sd-step,
.nj-neon-sd-shell.nj-neon-light .nj-neon-sd-tug-meta,
.nj-neon-sd-shell[data-theme="light"] .nj-neon-sd-tug-meta,
.nj-neon-sd-shell.nj-neon-light .nj-neon-sd-danmaku,
.nj-neon-sd-shell[data-theme="light"] .nj-neon-sd-danmaku,
.nj-neon-sd-shell.nj-neon-light .nj-neon-sd-danmaku-author,
.nj-neon-sd-shell[data-theme="light"] .nj-neon-sd-danmaku-author,
.nj-neon-sd-shell.nj-neon-light .nj-neon-sd-film-code,
.nj-neon-sd-shell[data-theme="light"] .nj-neon-sd-film-code,
.nj-neon-sd-shell.nj-neon-light .nj-neon-sd-encore-lbl,
.nj-neon-sd-shell[data-theme="light"] .nj-neon-sd-encore-lbl,
.nj-neon-sd-shell.nj-neon-light .nj-neon-sd-res-chip,
.nj-neon-sd-shell[data-theme="light"] .nj-neon-sd-res-chip,
.nj-neon-sd-shell.nj-neon-light .nj-neon-sd-res-desc,
.nj-neon-sd-shell[data-theme="light"] .nj-neon-sd-res-desc{
  font-family:"PingFang SC","Noto Sans SC","Microsoft YaHei",system-ui,sans-serif;
  font-size:12px;
}

/* 1180x740 平板横屏紧凑适配 */
@media (max-height:760px){
  .nj-neon-sd-mask{ padding:calc(6px + env(safe-area-inset-top,0px)) calc(6px + env(safe-area-inset-right,0px)) calc(6px + env(safe-area-inset-bottom,0px)) calc(6px + env(safe-area-inset-left,0px)); }
  .nj-neon-sd-shell, .nj-neon-sd-shell[data-sd-mode]{ max-height:min(94dvh,100%); }
  .nj-neon-sd-head{ padding:6px 10px; gap:6px; }
  .nj-neon-sd-body{ padding:7px 10px 9px; gap:6px; }
  .nj-neon-sd-pk-stage{ min-height:146px; }
  .nj-neon-sd-strip{ min-height:112px; }
  .nj-neon-sd-step{ padding:3px 6px; font-size:10px; }
  .nj-neon-sd-cam{ padding:7px 9px; gap:8px; }
  .nj-neon-sd-avatar{ flex-basis:48px; width:48px; height:48px; }
  .nj-neon-sd-feed{ max-height:76px; padding:5px 8px; }
  .nj-neon-sd-gift-banner, .nj-neon-sd-sc-foil{ padding:4px 8px; font-size:11px; }
  .nj-neon-sd-btn{ min-height:40px; padding:5px 8px 8px; }
  .nj-neon-sd-btn strong{ font-size:11.5px; }
  .nj-neon-sd-btn span{ font-size:9.5px; }
}
@media (max-width:600px){
  .nj-neon-sd-split{ grid-template-columns:1fr; gap:7px; }
  .nj-neon-sd-cam.is-rival{ flex-direction:row; text-align:left; }
  .nj-neon-sd-cam.is-rival .nj-neon-sd-mood{ margin-left:0; }
  .nj-neon-sd-avatar{ flex-basis:52px; width:52px; height:52px; }
  .nj-neon-sd-actions{ grid-template-columns:repeat(2,minmax(0,1fr)); }
}
/* 390x844 手机触控精准适配（图1顶栏折两行+底钮2x2 / 图2顶部84px对手横幅+4乐手2x2+底钮2x2 / 图3隐藏条码+底钮2x2） */
@media (max-width:480px){
  .nj-neon-sd-mask{ padding:calc(6px + env(safe-area-inset-top,0px)) calc(6px + env(safe-area-inset-right,0px)) calc(6px + env(safe-area-inset-bottom,0px)) calc(6px + env(safe-area-inset-left,0px)); align-items:center; }
  .nj-neon-sd-shell, .nj-neon-sd-shell[data-sd-mode]{ width:100%; max-height:100%; }
  .nj-neon-sd-head{ flex-direction:column; align-items:stretch; gap:6px; padding:7px 9px; }
  .nj-neon-sd-head-acts{ flex-wrap:wrap; justify-content:flex-end; gap:6px; max-width:100%; }
  .nj-neon-sd-switch, .nj-neon-sd-fx-btn, .nj-neon-sd-close{ min-height:38px; min-width:38px; padding:0 8px; font-size:11px; }
  .nj-neon-sd-body{ padding:8px 9px 10px; gap:7px; }
  .nj-neon-sd-pk-stage{ min-height:142px; }
  .nj-neon-sd-stage-band, .nj-neon-sd-clash-stage{ display:flex; flex-direction:column; gap:7px; }
  .nj-neon-sd-clash-vs{ display:none; }
  .nj-neon-sd-head.is-clash{ display:flex; flex-direction:column; align-items:stretch; gap:6px; }
  .nj-neon-sd-clash-right{ align-items:stretch; max-width:100%; }
  .nj-neon-sd-clash-meters{ justify-content:space-between; }
  .nj-neon-sd-sw-full{ display:none; }
  .nj-neon-sd-sw-mini{ display:inline; }
  .nj-neon-sd-btn-in{ transform:none; }
  .nj-neon-sd-rival, .nj-neon-sd-rival-card{ order:-1; height:76px; min-height:76px; max-height:84px; flex-direction:row; align-items:center; justify-content:space-between; gap:10px; padding:8px 10px; overflow:hidden; }
  .nj-neon-sd-rival-art, .nj-neon-sd-rival-card .nj-neon-sd-portrait{ position:relative; inset:auto; width:56px; height:56px; min-height:56px; flex:0 0 56px; }
  .nj-neon-sd-rival-card .nj-neon-sd-intent{ position:static; max-width:140px; flex-shrink:1; }
  .nj-neon-sd-pk-stage .nj-neon-sd-intent, .nj-neon-sd-hero .nj-neon-sd-intent{ top:6px; right:8px; max-width:56%; font-size:9.5px; padding:2px 6px; }
  .nj-neon-sd-rival-name{ position:static; transform:none; font-size:13px; margin:0; }
  .nj-neon-sd-vs-tape{ display:none; }
  .nj-neon-sd-strips, .nj-neon-sd-band-row{ grid-template-columns:repeat(2,minmax(0,1fr)); gap:6px; }
  .nj-neon-sd-strip, .nj-neon-sd-member{ transform:none; min-height:108px; }
  .nj-neon-sd-strip > *, .nj-neon-sd-member > *{ transform:none; }
  .nj-neon-sd-strip.is-solo, .nj-neon-sd-strip.is-selected,
  .nj-neon-sd-member.is-solo, .nj-neon-sd-member.is-selected{ transform:translateY(-3px); }
  .nj-neon-sd-actions{ grid-template-columns:repeat(2,minmax(0,1fr)); gap:6px; }
  .nj-neon-sd-btn{ min-height:44px; padding:7px 8px 10px; transform:none; }
  .nj-neon-sd-btn:hover:not(:disabled){ transform:translateY(-2px); filter:brightness(1.08); }
  .nj-neon-sd-btn:active:not(:disabled){ transform:translateY(0) scale(0.97); }
  .nj-neon-sd-btn > strong, .nj-neon-sd-btn > span{ transform:none; }
  .nj-neon-gig-hd{ padding:8px 9px 7px; flex-wrap:wrap; }
  .nj-neon-gig-sticker{ transform:none; font-size:9px; }
  .nj-neon-gig-barcode{ display:none; }
  .nj-neon-gig-stamp{ display:none; }
  .nj-neon-gig-acts{ grid-template-columns:repeat(2,minmax(0,1fr)); gap:7px; }
  .nj-neon-gig-btn{ min-height:40px; transform:none; }
  .nj-neon-gig-btn > span{ transform:none; }
  #nj-neon-sd-fab .nj-neon-fab-pill{ min-width:78px; height:36px; padding:0 9px; }
  #nj-neon-sd-fab .nj-neon-fab-full{ display:none; }
  #nj-neon-sd-fab .nj-neon-fab-short{ display:inline; }
  #chat .mes[data-chord-theme="nihong"][data-neon-cinema="1"] .nj-cinema-stage .nj-cinema-foot-btn{ padding:2px 7px; font-size:10px; }
  #chat .mes[data-chord-theme="nihong"][data-neon-cinema="1"] .nj-cinema-stage .nj-cinema-top-r{ display:none; }
  .nj-neon-hnum{ font-size:20px; }
  .nj-neon-fighters{ padding:10px 10px 10px; gap:6px; }
  .nj-neon-fname{ font-size:14.5px; }
  .nj-neon-fpct{ font-size:26px; }
  .nj-neon-vs{ font-size:13px; padding:1px 6px; top:50%; }
  .nj-neon-tags{ margin-top:6px; }
  .nj-neon-tag{ transform:none !important; }
  .nj-neon-btn{ flex:1 1 auto; text-align:center; }
  .nj-neon-camp-tiers{ grid-template-columns:repeat(3,1fr); }
  .nj-neon-upg-grid{ grid-template-columns:1fr; }
  .nj-np-slots{ grid-template-columns:1fr; }
}
@media (max-width:420px){
  #nj-phone-shell .nj-np-tabs.is-3col{ grid-template-columns:repeat(3,minmax(0,1fr)); gap:4px; }
  #nj-phone-shell .nj-np-tab{ padding:7px 4px; min-height:34px; font-size:11px; }
  #nj-phone-shell .nj-np-mini, #nj-phone-shell .nj-np-assign-btn{ min-height:34px; padding:5px 8px; }
  .nj-neon-lh-open-btn{ min-height:34px; }
}
@media (prefers-reduced-motion:reduce){
  .nj-neon-live *, .nj-neon-gig *, .njb-shell[data-neon-stage] *, .nj-neon-sd-mask *{ animation:none !important; transition:none !important; }
}
`;

    /* >>> MODULE: 02_cinema_and_cards.js >>> */
    /* =====================================================================
       2. <chord_live> 宽容解析与原生 DOM 卡片生成
       ===================================================================== */
    function parseLivePayload(el) {
      const raw = String((el && el.textContent) || '').trim();
      let data = {};
      if (raw.startsWith('{') && raw.endsWith('}')) {
        try { data = JSON.parse(raw); } catch (e) { data = {}; }
      }
      if (!Object.keys(data).length && raw) {
        const lines = raw.split(/\r?\n/);
        lines.forEach(line => {
          const trimmed = line.trim();
          if (!trimmed) return;
          const m = !/^[\[【]/.test(trimmed) ? trimmed.match(/^([^:：=]+?)\s*[:：=]\s*(.+?)$/) : null;
          if (!m) {
            if (!Array.isArray(data.dm)) data.dm = [];
            data.dm.push(trimmed);
            return;
          }
          const k = m[1].trim();
          const v = m[2].trim();
          if (k === '弹幕' || k === 'danmaku' || k === 'dm') {
            if (!Array.isArray(data.dm)) data.dm = [];
            data.dm.push(v);
          } else if (k === '热搜' || k === 'tags' || k === '话题') {
            data.tags = v.split(/[|｜,，、]/).map(s => s.trim()).filter(Boolean);
          } else if (k === '按钮' || k === 'actions') {
            data.actions = v.split(/[|｜]/).map(s => s.trim()).filter(Boolean);
          } else {
            data[k] = v;
          }
        });
      }
      const attr = (k) => (el && typeof el.getAttribute === 'function' ? el.getAttribute(k) : '') || '';
      const modeRaw = String(attr('mode') || data.mode || data['模式'] || data['频段'] || 'live').trim().toLowerCase();
      let mode = 'live';
      if (/flame|alert|炎上|热搜熔断|危机/.test(modeRaw)) mode = 'flame';
      else if (/dark|暗网|里频|盘口|黑市/.test(modeRaw)) mode = 'darknet';

      const pkRaw = String(attr('pk') || data.pk || data['PK'] || '').trim();
      let pkLeftName = '', pkRightName = '', pkSplit = null;
      if (pkRaw) {
        const parts = pkRaw.split(/[|｜]/).map(s => s.trim()).filter(Boolean);
        const parseSide = (s) => {
          const sm = String(s || '').match(/^([^:：]+?)(?:\s*[:：]\s*(\d+(?:\.\d+)?)\s*%?)?$/);
          return sm ? { name: sm[1].trim(), pct: sm[2] != null ? Number(sm[2]) : null } : { name: '', pct: null };
        };
        const lSide = parseSide(parts[0]);
        const rSide = parseSide(parts[1]);
        pkLeftName = lSide.name;
        pkRightName = rSide.name;
        if (lSide.pct != null && rSide.pct != null && (lSide.pct + rSide.pct) > 0) {
          pkSplit = Math.round((lSide.pct / (lSide.pct + rSide.pct)) * 100);
        } else if (lSide.pct != null) {
          pkSplit = Math.round(lSide.pct);
        } else if (rSide.pct != null) {
          pkSplit = Math.round(100 - rSide.pct);
        }
      }

      const splitNum = clamp(pkSplit != null ? pkSplit : (data.split != null ? data.split : (data['占比'] != null ? data['占比'] : 54)), 18, 82);
      const heatStr = String(attr('heat') || data.heat || data['热度'] || '128.4W').trim();
      const title = String(attr('title') || data.title || data['标题'] || (mode === 'flame' ? '全网炎上熔断警报' : (mode === 'darknet' ? 'L4 地下加密直连' : 'L1 星穹巨蛋主频'))).trim();
      const leftName = String(pkLeftName || data.left || data['左方'] || (mode === 'darknet' ? '德克萨斯' : (mode === 'flame' ? '路人声援' : '耀嘉音')));
      const rightName = String(pkRightName || data.right || data['右方'] || (mode === 'darknet' ? '拉普兰德' : (mode === 'flame' ? '水军黑潮' : '阿卡丽')));
      const leftRole = String(data.leftRole || data['左标签'] || 'VOCAL // STAR');
      const rightRole = String(data.rightRole || data['右标签'] || 'RAP // K/DA');
      const scText = String(data.sc || data['打赏'] || '匿名贵宾席：舞台主灯全开，热度继续推高！');
      const scAmt = String(data.scAmt || data['打赏额'] || '+1,200 弦币');
      const prose = String(data.prose || data['正文'] || data['摘要'] || '');
      const logText = String(data.log || data['密信'] || data['战况'] || '');
      const tagsAttr = String(attr('tags') || '').trim();
      const tagsFromAttr = tagsAttr ? tagsAttr.split(/[|｜,，、]/).map(s => s.trim()).filter(Boolean) : [];
      const tags = tagsFromAttr.length
        ? tagsFromAttr.slice(0, 3)
        : (Array.isArray(data.tags) && data.tags.length ? data.tags.slice(0, 3) : ['#巨蛋声浪对撞', '#全息实时直拍', '#不夜城热搜']);
      const dmRaw = Array.isArray(data.dm) ? data.dm : (Array.isArray(data['弹幕']) ? data['弹幕'] : []);
      const dm = dmRaw.length ? dmRaw.slice(0, 5) : [
        '[耀粉] L1_前排: 舞台压迫感拉满，全息幕墙全在跟着震！',
        '[K/DA] 暗巷夜鸦: 流速直接顶穿天花板，把血条硬推回去！',
        '[七阶葱] 穹顶听众: 评委席亮灯了，今晚热搜前五全包圆！'
      ];
      return { mode, splitNum, heatStr, title, leftName, rightName, leftRole, rightRole, scText, scAmt, prose, logText, tags, dm, raw };
    }

    function renderDanmakuRows(list) {
      return list.map((line, i) => {
        const s = String(line || '');
        const bm = s.match(/^\[([^\]]+)\]\s*(.*)$/);
        const badge = bm ? bm[1] : (i % 3 === 0 ? '前排' : (i % 3 === 1 ? '现场' : '热评'));
        const rest = bm ? bm[2] : s;
        const um = rest.match(/^([^:：]{1,12})[:：]\s*(.*)$/);
        const user = um ? um[1] : '观众';
        const body = um ? um[2] : rest;
        const bCls = /葱|初音/.test(badge) ? 'h' : (/K\/DA|暗巷|红/.test(badge) ? 'm' : (/VIP|金|前排/.test(badge) ? 'g' : 'c'));
        const rowCls = bCls === 'g' ? ' is-vip' : (bCls === 'h' ? ' is-holo' : '');
        return `<div class="nj-neon-dm-row${rowCls}"><span class="nj-neon-fb ${bCls}">${esc(badge)}</span><span class="nj-neon-du">${esc(user)}</span><span>${esc(body)}</span></div>`;
      }).join('');
    }

    function renderLiveCard(el, ctx) {
      const p = parseLivePayload(el);
      const wrap = doc.createElement('div');
      wrap.className = 'nj-neon-live';
      wrap.dataset.neonMode = p.mode;
      wrap.dataset.neonTitle = p.title;
      wrap.dataset.neonHeat = p.heatStr;

      if (p.mode === 'live') {
        wrap.innerHTML =
          `<div class="nj-neon-poster-frame"><div class="nj-neon-poster">` +
            `<div class="nj-neon-hero" style="--split:${p.splitNum}%">` +
              `<div class="nj-neon-slash-l"></div><div class="nj-neon-slash-r"></div><div class="nj-neon-seam"></div>` +
              `<div class="nj-neon-sweep" data-neon-sweep></div>` +
              `<div class="nj-neon-combo" data-neon-combo>COMBO ×1</div>` +
              `<div class="nj-neon-vs">VS</div>` +
              `<div class="nj-neon-htop">` +
                `<span class="nj-neon-onair"><span class="nj-neon-dot"></span>ON AIR // ${esc(p.title)}</span>` +
                `<div class="nj-neon-heatbox">` +
                  `<svg class="nj-neon-eq" viewBox="0 0 24 24" aria-hidden="true">` +
                    `<rect x="1" y="6" width="3" height="16" fill="#00F5D4"/><rect x="6" y="2" width="3" height="20" fill="#00F5D4"/>` +
                    `<rect x="11" y="5" width="3" height="17" fill="#F7F7F5"/><rect x="16" y="3" width="3" height="19" fill="#FF176B"/>` +
                    `<rect x="21" y="8" width="3" height="14" fill="#FF176B"/>` +
                  `</svg>` +
                  `<div><div class="nj-neon-hnum" data-neon-heat>${esc(p.heatStr)}</div><div class="nj-neon-hsub">LIVE HEAT</div></div>` +
                `</div>` +
              `</div>` +
              `<div class="nj-neon-fighters">` +
                `<div class="nj-neon-f"><span class="nj-neon-frole">${esc(p.leftRole)}</span><span class="nj-neon-fname">${esc(p.leftName)}</span><span class="nj-neon-fpct" data-neon-pl>${p.splitNum}%</span></div>` +
                `<div class="nj-neon-f is-r"><span class="nj-neon-frole">${esc(p.rightRole)}</span><span class="nj-neon-fname">${esc(p.rightName)}</span><span class="nj-neon-fpct" data-neon-pr>${100 - p.splitNum}%</span></div>` +
              `</div>` +
            `</div>` +
            `<div class="nj-neon-tags">${p.tags.map((t, i) => `<span class="nj-neon-tag t${i % 3}">${esc(t)}</span>`).join('')}</div>` +
            `<div class="nj-neon-lower">` +
              `<div class="nj-neon-sc"><span><span class="nj-neon-sc-tag">SC // FOIL</span>${esc(p.scText)}</span><strong class="nj-neon-sc-amt">${esc(p.scAmt)}</strong></div>` +
              `<div class="nj-neon-dm">${renderDanmakuRows(p.dm)}</div>` +
              `<div class="nj-neon-acts chord-live-actions">` +
                `<button type="button" class="nj-neon-btn b-c" data-neon-act="left" data-fill="我向「${esc(p.leftName)}」投出星穹礼花应援，把现场气势往左推高！">+ 应援 ${esc(p.leftName)}</button>` +
                `<button type="button" class="nj-neon-btn b-m" data-neon-act="right" data-fill="我给「${esc(p.rightName)}」刷出霓虹爆破应援，把节奏往右拽回去！">+ 应援 ${esc(p.rightName)}</button>` +
                `<button type="button" class="nj-neon-btn b-p" data-neon-act="mid" data-fill="我切到后台抓拍现场高光，顺手观察贵宾席与评委席动向。">+ 切镜抓拍热搜</button>` +
                `<button type="button" class="nj-neon-btn b-g" data-neon-open-sd="live_pk" data-sd-rival="${esc(p.rightName)}">🔴 进入双屏连麦PK</button>` +
              `</div>` +
            `</div>` +
          `</div></div>`;
      } else {
        const isFlame = p.mode === 'flame';
        const sealTxt = isFlame ? 'ALERT // FLAME-99 · 全网炎上熔断警报' : 'CAUTION // VHS-DARK 04 · 地下加密直连';
        const leftLbl = isFlame ? `${p.leftName} ${p.splitNum}%` : `${p.leftName} 1.45× (${p.splitNum}%)`;
        const rightLbl = isFlame ? `${p.rightName} ${100 - p.splitNum}%` : `${p.rightName} 2.80× (${100 - p.splitNum}%)`;
        const topBar = isFlame
          ? `<div class="nj-neon-fseal"><span class="nj-neon-ftag"><span class="nj-neon-fdot"></span>HOT TOPIC // 炎上</span><span class="nj-neon-fheat">NO.1 热搜熔断 · ${esc(p.heatStr)} 讨论</span></div>`
          : `<div class="nj-neon-sig"><svg viewBox="0 0 220 20" style="flex:1;height:18px" aria-hidden="true"><path d="M0 10 L26 10 L32 3 L38 17 L44 7 L52 10 L96 10 L102 2 L108 18 L115 6 L122 10 L170 10 L176 4 L182 16 L188 10 L220 10" fill="none" stroke="#FFB020" stroke-width="1.6"/></svg><span>ENC 4.8GHz · -61dBm</span></div>`;
        wrap.innerHTML =
          `<div class="nj-neon-dn ${isFlame ? 'is-flame' : ''}">` +
            `<div class="nj-neon-seal"><span>${sealTxt}</span><span>NOAH // NEON-09</span></div>` +
            `<div class="nj-neon-dn-body">` +
              `<span class="nj-neon-vf tl"></span><span class="nj-neon-vf tr"></span><span class="nj-neon-vf bl"></span><span class="nj-neon-vf br"></span>` +
              topBar +
              `<div class="nj-neon-dn-title"><em>${isFlame ? '绯红炎上' : 'L4 暗网实况'}</em>${esc(p.title)}</div>` +
              (p.prose ? `<div class="nj-neon-dn-text">${esc(p.prose)}</div>` : '') +
              `<div class="nj-neon-vp">` +
                `<div class="nj-neon-vp-hd"><span style="color:#00F5D4">${esc(leftLbl)}</span><span style="color:${isFlame ? '#FF1F4B' : '#FFB020'}">${esc(rightLbl)}</span></div>` +
                `<div class="nj-neon-vp-bar"><div class="nj-neon-vp-l" style="width:${p.splitNum}%"></div><div class="nj-neon-vp-r"></div>${isFlame ? '<div class="nj-neon-vp-sweep"></div>' : ''}</div>` +
                `<div class="nj-neon-acts chord-live-actions">` +
                  `<button type="button" class="nj-neon-btn b-c" data-neon-act="left" data-fill="${isFlame ? '我立即联系公关与澄清渠道，把热搜风向拉回正轨。' : '我在地下盘口押注「' + esc(p.leftName) + '」胜出，留意现场动向。'}">${isFlame ? '+ 投放公关澄清' : '+ 押注 ' + esc(p.leftName)}</button>` +
                  `<button type="button" class="nj-neon-btn b-m" data-neon-act="right" data-fill="${isFlame ? '我暂不急着辩解，先顺着炎上热度反向查清幕后水军源头。' : '我在地下盘口反手押注「' + esc(p.rightName) + '」爆冷。'}">${isFlame ? '+ 溯源水军反打' : '+ 押注 ' + esc(p.rightName)}</button>` +
                  `<button type="button" class="nj-neon-btn b-g" data-neon-open-sd="live_pk" data-sd-rival="${esc(p.rightName)}">🔴 进入双屏连麦PK</button>` +
                `</div>` +
              `</div>` +
              (p.logText ? `<div class="nj-neon-log">${esc(p.logText)}</div>` : '') +
            `</div>` +
          `</div>`;
      }
      return wrap;
    }

    function resolveSeaGradient(seaStr) {
      const s = String(seaStr || '').trim();
      if (/linear-gradient/i.test(s)) return s;
      if (/金|香槟|黄/.test(s) && /青|蓝|葱/.test(s)) return 'linear-gradient(90deg,#00F5D4,#D9BA82,#FFB020)';
      if (/金|香槟|黄/.test(s)) return 'linear-gradient(90deg,#D9BA82,#FFB020,#FF176B)';
      if (/紫|霓虹|夜/.test(s)) return 'linear-gradient(90deg,#6D28D9,#B84DFF,#00F5D4)';
      if (/红|绯|洋红|粉/.test(s) && !/青|蓝|葱/.test(s)) return 'linear-gradient(90deg,#FF176B,#FF6B9D,#FFB020)';
      if (/葱|初音|青|绿/.test(s) && !/红|粉/.test(s)) return 'linear-gradient(90deg,#00F5D4,#39C5BB,#60A5FA)';
      return 'linear-gradient(90deg,#00F5D4,#B84DFF,#FF176B)';
    }

    function parseGigPayload(el) {
      const raw = String((el && el.textContent) || '').trim();
      let data = {};
      if (raw.startsWith('{') && raw.endsWith('}')) {
        try { data = JSON.parse(raw); } catch (e) { data = {}; }
      }
      if (!Object.keys(data).length && raw) {
        raw.split(/\r?\n/).forEach(line => {
          const m = line.match(/^\s*([^:：=]+?)\s*[:：=]\s*(.+?)\s*$/);
          if (!m) return;
          const k = m[1].trim();
          const v = m[2].trim();
          if (k === '歌单' || k === '曲目' || k === 'setlist' || k === 'tracks') {
            if (!Array.isArray(data.setlist)) data.setlist = [];
            v.split(/[|｜,，、]/).map(s => s.trim()).filter(Boolean).forEach(t => data.setlist.push(t));
          } else {
            data[k] = v;
          }
        });
      }
      const attr = (k) => (el && typeof el.getAttribute === 'function' ? el.getAttribute(k) : '') || '';
      const venue = String(attr('venue') || data.venue || data['场馆'] || 'L2 声浪 Livehouse').trim();
      const title = String(attr('title') || data.title || data['标题'] || data['主题'] || '不夜霓虹特邀舞台').trim();
      const band = String(attr('band') || data.band || data['乐队'] || data['组合'] || data['阵容'] || '霓虹无名乐队').trim();
      const center = String(attr('center') || data.center || data['C位'] || data['主唱'] || data['领衔'] || '耀嘉音').trim();
      const seaLabel = String(attr('sea') || data.sea || data['灯海'] || data['应援色'] || '电青 × 紫罗兰 × 洋红').trim();
      const highlight = String(data.highlight || data['高光'] || data['舞台高光'] || '主副歌切镜瞬燃，全场应援棒同步划破暗场！').trim();
      const encore = clamp(data.encore != null ? data.encore : (data['安可'] != null ? data['安可'] : (data['安可热度'] != null ? data['安可热度'] : 78)), 0, 100);
      const heat = String(data.heat || data['热度'] || data['场馆热度'] || '92%').trim();
      const rivalRaw = String(attr('rival') || data.rival || data['对手'] || data['对手乐队'] || '').trim();
      const rival = (rivalRaw && rivalRaw !== band) ? rivalRaw : '';
      const slRaw = Array.isArray(data.setlist) ? data.setlist : (Array.isArray(data['歌单']) ? data['歌单'] : []);
      const setlist = slRaw.length ? slRaw.slice(0, 6) : ['霓虹序曲 (OPENING)', '极光频闪 (MAIN)', '穹顶安可 (ENCORE)'];
      return { venue, title, band, center, seaLabel, seaGrad: resolveSeaGradient(seaLabel), highlight, encore, heat, rival, setlist, raw };
    }

    function renderGigCard(el, ctx) {
      const p = parseGigPayload(el);
      const tierCode = resolveNeonTierCode(p.venue || (ctx && ctx.location) || '');
      const hasTierPrefix = /\bL[0-4]\b/i.test(p.venue);
      const stageLabel = hasTierPrefix ? p.venue : `${tierCode} ${p.venue}`;
      const venueCore = p.venue.replace(/^L[0-4]\s*/i, '').trim();
      const stampMatch = venueCore.match(/[A-Za-z0-9]{2,10}/);
      const stampWord = (stampMatch ? stampMatch[0].toUpperCase() : (venueCore.slice(0, 6) || 'NEON'));
      const rivalAttr = p.rival ? ` data-sd-rival="${esc(p.rival)}"` : '';
      const wrap = doc.createElement('div');
      wrap.className = 'nj-neon-gig';
      wrap.dataset.gigTitle = p.title;
      wrap.dataset.gigVenue = p.venue;
      wrap.dataset.gigEncore = String(p.encore);
      const tracksHtml = p.setlist.slice(0, 3).map((t, i) =>
        `<div class="nj-neon-gig-track is-t${i}">` +
          `<span class="nj-neon-gig-idx">${String(i + 1).padStart(2, '0')}</span>` +
          `<span class="nj-neon-gig-tname">${esc(t)}</span>` +
          `<span class="nj-neon-gig-spine" aria-hidden="true">SPINE</span>` +
        `</div>`
      ).join('');
      const eqSvg =
        `<svg class="nj-neon-gig-eq" viewBox="0 0 26 18" width="26" height="18" aria-hidden="true">` +
          `<rect x="1" y="7" width="3.5" height="11" fill="currentColor"/>` +
          `<rect x="6" y="3" width="3.5" height="15" fill="currentColor"/>` +
          `<rect x="11" y="6" width="3.5" height="12" fill="currentColor"/>` +
          `<rect x="16" y="2" width="3.5" height="16" fill="currentColor"/>` +
          `<rect x="21" y="5" width="3.5" height="13" fill="currentColor"/>` +
        `</svg>`;
      const stampSvg =
        `<svg viewBox="0 0 72 72" width="52" height="52" aria-hidden="true">` +
          `<circle cx="36" cy="36" r="32" fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="3 2.5"/>` +
          `<circle cx="36" cy="36" r="24" fill="none" stroke="currentColor" stroke-width="1"/>` +
          `<text x="36" y="34" text-anchor="middle" font-size="8.5" font-weight="900" fill="currentColor">${esc(stampWord)}</text>` +
          `<text x="36" y="45" text-anchor="middle" font-size="7.5" font-weight="800" fill="currentColor">// ${esc(tierCode)}</text>` +
        `</svg>`;
      wrap.innerHTML =
        `<button type="button" class="nj-neon-gig-tape" data-neon-gig-tape="1">` +
          `<span class="nj-neon-gig-tape-l">[▶] ${esc(stageLabel)} · ${esc(p.title)}｜C位 ${esc(p.center)}｜安可 ${p.encore}%</span>` +
          `<span class="nj-neon-gig-tape-r">展开 ▾</span>` +
        `</button>` +
        `<div class="nj-neon-gig-card">` +
          `<div class="nj-neon-gig-hd">` +
            `<div class="nj-neon-gig-hd-l">` +
              `<div class="nj-neon-gig-sticker">STAGE // ${esc(stageLabel)}</div>` +
              `<div class="nj-neon-gig-title">${esc(p.title)}</div>` +
            `</div>` +
            `<div class="nj-neon-gig-hstat">` +
              `<div class="nj-neon-gig-hrow"><span class="nj-neon-gig-hnum">${esc(p.heat)}</span>${eqSvg}</div>` +
              `<div class="nj-neon-gig-hsub">场馆热度 · LIVE ACT · ${esc(p.band)}</div>` +
            `</div>` +
          `</div>` +
          `<div class="nj-neon-gig-sea" style="--gig-sea:${esc(p.seaGrad)}">` +
            `<span class="nj-neon-gig-sea-txt">LIGHT SEA // 应援灯海 · ${esc(p.seaLabel)}</span>` +
            `<span class="nj-neon-gig-sea-r"><span class="nj-neon-gig-barcode" aria-hidden="true"></span><span class="nj-neon-gig-band">LIVE ACT · ${esc(p.band)}</span></span>` +
          `</div>` +
          `<div class="nj-neon-gig-bd">` +
            `<div class="nj-neon-gig-cpos">` +
              `<div class="nj-neon-gig-cbar" aria-hidden="true"><span>#FF176B</span></div>` +
              `<div class="nj-neon-gig-cbody">` +
                `<div class="nj-neon-gig-ctag">CENTER // C位高光 · ${esc(p.center)}</div>` +
                `<div class="nj-neon-gig-cmsg">${esc(p.highlight)}</div>` +
              `</div>` +
              `<div class="nj-neon-gig-stamp">${stampSvg}</div>` +
            `</div>` +
            `<div class="nj-neon-gig-setlist">${tracksHtml}</div>` +
            `<div class="nj-neon-gig-encore">` +
              `<span class="nj-neon-gig-elbl">✦ ENCORE 安可充能</span>` +
              `<div class="nj-neon-gig-ebar"><div class="nj-neon-gig-efill" data-gig-efill style="width:${p.encore}%"></div></div>` +
              `<b class="nj-neon-gig-enum" data-gig-enum>${p.encore}%</b>` +
            `</div>` +
            `<div class="nj-neon-gig-acts chord-live-actions">` +
              `<button type="button" class="nj-neon-gig-btn is-sec" data-neon-gig-act="encore" data-fill="我带头挥亮应援棒高喊安可，把「${esc(p.title)}」的现场返场气氛推向最高潮！"><span>+ 齐呼安可返场</span></button>` +
              `<button type="button" class="nj-neon-gig-btn is-sec" data-neon-gig-act="solo" data-fill="我示意「${esc(p.center)}」切入即兴 Solo 抢占全场聚光灯，把主舞台声浪彻底拉爆！"><span>+ 切入即兴 Solo</span></button>` +
              `<button type="button" class="nj-neon-gig-btn is-sec" data-neon-gig-act="backstage" data-fill="演出落幕后我前往「${esc(p.venue)}」后台与「${esc(p.band)}」成员击掌复盘，顺手查收热搜反响。"><span>+ 后台谢幕复盘</span></button>` +
              `<button type="button" class="nj-neon-gig-btn is-pri" data-neon-open-sd="idol_clash"${rivalAttr}><span>🎸 进入四幕对邦台</span></button>` +
            `</div>` +
          `</div>` +
        `</div>`;
      return wrap;
    }

    /* 跨 iframe 全局模块双查 + 轻提示（不静默吞掉缺失） */
    function resolveNeonGlobal(key) {
      try {
        if (P && P[key]) return P[key];
      } catch (e) {}
      try {
        if (typeof window !== 'undefined' && window[key]) return window[key];
      } catch (e) {}
      return null;
    }

    function showNeonToast(msg) {
      const text = String(msg || '').trim();
      if (!text) return;
      try {
        if (host && typeof host.toast === 'function') { host.toast(text); return; }
      } catch (e) {}
      try {
        const tr = resolveNeonGlobal('toastr');
        if (tr && typeof tr.info === 'function') { tr.info(text); return; }
      } catch (e) {}
      if (!doc || !doc.body) return;
      let el = doc.getElementById('nj-neon-toast');
      if (!el) {
        el = doc.createElement('div');
        el.id = 'nj-neon-toast';
        (doc.body || doc.documentElement).appendChild(el);
      }
      el.textContent = text;
      if (P.__njNeonToastTimer) clearTimeout(P.__njNeonToastTimer);
      P.__njNeonToastTimer = setTimeout(() => {
        P.__njNeonToastTimer = 0;
        if (el && el.parentNode) el.parentNode.removeChild(el);
      }, 2400);
    }

    /* 统一事件委托：左右双向阵营扫光 + Combo + <chord_gig> 安可交互 + 直达对决台 + 悬浮胶囊 + 安全填词（热重载解绑旧委托） */
    function openNeonShowdownFromBtn(btn) {
      const mode = (btn && btn.getAttribute('data-neon-open-sd')) || 'live_pk';
      const rival = (btn && btn.getAttribute('data-sd-rival')) || '';
      const fab = doc.getElementById('nj-neon-sd-fab');
      if (fab) fab.classList.remove('is-open');
      const api = resolveNeonGlobal('ChordNeonShowdown');
      if (api && typeof api.open === 'function') {
        try {
          api.open({ mode, rival: rival || undefined });
        } catch (err) {
          showNeonToast('演出对决台启动异常，请稍后重试');
        }
      } else {
        showNeonToast('演出对决台模块尚未就绪，请稍候或刷新页面');
      }
    }

    if (P.__njNeonClickFn) {
      try { doc.removeEventListener('click', P.__njNeonClickFn); } catch (e) {}
    }
    P.__njNeonClickFn = e => {
        const fabToggle = e.target && e.target.closest ? e.target.closest('#nj-neon-sd-fab [data-neon-fab-toggle]') : null;
        if (fabToggle) {
          const fab = doc.getElementById('nj-neon-sd-fab');
          if (fab && fab.dataset.njDragged === '1') {
            delete fab.dataset.njDragged;
            return;
          }
          if (fab) fab.classList.toggle('is-open');
          return;
        }
        const openSdBtn = e.target && e.target.closest ? e.target.closest('[data-neon-open-sd]') : null;
        if (openSdBtn) {
          openNeonShowdownFromBtn(openSdBtn);
          return;
        }
        const fabOpen = doc.getElementById('nj-neon-sd-fab');
        if (fabOpen && fabOpen.classList.contains('is-open') && (!e.target || !e.target.closest || !e.target.closest('#nj-neon-sd-fab'))) {
          fabOpen.classList.remove('is-open');
        }
        const gigTape = e.target && e.target.closest ? e.target.closest('.nj-neon-gig [data-neon-gig-tape]') : null;
        if (gigTape) {
          const gCard = gigTape.closest('.nj-neon-gig');
          if (gCard) {
            const opening = gCard.classList.contains('is-archived');
            gCard.classList.toggle('is-archived', !opening);
            gCard.classList.toggle('is-archived-open', opening);
            const rLbl = gigTape.querySelector('.nj-neon-gig-tape-r');
            if (rLbl) rLbl.textContent = opening ? '收起 ▴' : '展开 ▾';
          }
          return;
        }
        const pulseCardBtn = (el) => {
          if (!el || !el.classList) return;
          el.classList.remove('is-pressed');
          void el.offsetWidth;
          el.classList.add('is-pressed');
          setTimeout(() => { try { el.classList.remove('is-pressed'); } catch (err) {} }, 180);
        };
        const gigBtn = e.target && e.target.closest ? e.target.closest('.nj-neon-gig [data-neon-gig-act]') : null;
        if (gigBtn) {
          const gCard = gigBtn.closest('.nj-neon-gig');
          if (!gCard || gCard.classList.contains('is-archived')) return;
          pulseCardBtn(gigBtn);
          const gAct = gigBtn.getAttribute('data-neon-gig-act') || 'encore';
          const gFill = gigBtn.getAttribute('data-fill') || '';
          const gSettled = gCard.dataset.gigSettled === '1';
          if (gAct === 'encore' && !gSettled) {
            const nextEnc = Math.min(100, (Number(gCard.dataset.gigEncore || '78') || 78) + 10);
            gCard.dataset.gigEncore = String(nextEnc);
            const bar = gCard.querySelector('[data-gig-efill]');
            const num = gCard.querySelector('[data-gig-enum]');
            if (bar) bar.style.width = nextEnc + '%';
            if (num) num.textContent = nextEnc + '%';
          }
          if (gFill && typeof host.fillInput === 'function') {
            host.fillInput(gFill, 'neon_gig_' + gAct);
            showNeonToast('已填入 ✓');
          }
          return;
        }
        const btn = e.target && e.target.closest ? e.target.closest('.nj-neon-live [data-neon-act]') : null;
        if (!btn) return;
        const card = btn.closest('.nj-neon-live');
        if (!card || card.classList.contains('is-archived')) return;
        pulseCardBtn(btn);
        const act = btn.getAttribute('data-neon-act');
        const fill = btn.getAttribute('data-fill') || '';
        const isSettled = card.dataset.neonSettled === '1';

        const hero = card.querySelector('.nj-neon-hero');
        if (hero && !isSettled) {
          let curSplit = parseInt(hero.style.getPropertyValue('--split'), 10);
          if (!Number.isFinite(curSplit)) curSplit = 54;
          if (act === 'left') curSplit = Math.min(74, curSplit + 4);
          else if (act === 'right') curSplit = Math.max(26, curSplit - 4);
          hero.style.setProperty('--split', curSplit + '%');
          const pl = hero.querySelector('[data-neon-pl]');
          const pr = hero.querySelector('[data-neon-pr]');
          if (pl) pl.textContent = curSplit + '%';
          if (pr) pr.textContent = (100 - curSplit) + '%';

          const sweep = hero.querySelector('[data-neon-sweep]');
          if (sweep) {
            sweep.className = 'nj-neon-sweep';
            void sweep.offsetWidth;
            sweep.classList.add(act === 'left' ? 'sweep-left' : (act === 'right' ? 'sweep-right' : 'sweep-gold'));
          }
          const comboEl = hero.querySelector('[data-neon-combo]');
          if (comboEl) {
            const nextC = (Number(card.dataset.neonCombo || '0') || 0) + 1;
            card.dataset.neonCombo = String(nextC);
            comboEl.textContent = 'COMBO ×' + nextC;
            comboEl.classList.add('is-on');
            comboEl.classList.remove('is-pop');
            void comboEl.offsetWidth;
            comboEl.classList.add('is-pop');
          }
        }
        if (fill && typeof host.fillInput === 'function') {
          host.fillInput(fill, 'neon_live_' + act);
          showNeonToast('已填入 ✓');
        }
      };
    doc.addEventListener('click', P.__njNeonClickFn);
    doc._njNeonClickBound = true;


    /* =====================================================================
       5B. 宽银幕杂志正文美化引擎 v2（独立暗房 .nj-cinema-stage + 精准正文包裹 + 顶栏设置注册）
       ===================================================================== */
    const CINEMA_STORAGE_KEY = 'nj_neon_cinema_prose';
    let _cinemaObs = null;
    let _cinemaTimer = 0;
    const _cinemaDirtyMes = new Set();

    function isCinemaProseOn() {
      try {
        const v = P.localStorage ? P.localStorage.getItem(CINEMA_STORAGE_KEY) : null;
        return v !== '0';
      } catch (e) {
        return true;
      }
    }

    function setCinemaProseOn(on) {
      const next = !!on;
      try {
        if (P.localStorage) P.localStorage.setItem(CINEMA_STORAGE_KEY, next ? '1' : '0');
      } catch (e) {}
      refreshAllNeonCinemaFloors();
      return next;
    }

    const isCinemaProseEnabled = isCinemaProseOn;
    const setCinemaProseEnabled = setCinemaProseOn;

    const CINEMA_SETTING_SPEC = {
      id: 'neon_cinema_prose',
      label: '宽银幕杂志正文',
      desc: '极乐区启用 2.35:1 暗房护眼长文与暖金对白块',
      scope: '极乐霓虹界',
      get: isCinemaProseOn,
      set: setCinemaProseOn
    };

    function registerNeonCinemaSetting() {
      if (host.camp && typeof host.camp.registerSetting === 'function') {
        host.camp.registerSetting(CINEMA_SETTING_SPEC);
      } else {
        if (!Array.isArray(host._pendingCampSettings)) host._pendingCampSettings = [];
        if (!host._pendingCampSettings.some(s => s && s.id === CINEMA_SETTING_SPEC.id)) {
          host._pendingCampSettings.push(CINEMA_SETTING_SPEC);
        }
      }
    }

    function resolveNeonTierCode(loc) {
      const s = String(loc || '');
      const m = s.match(/\b(L[0-4])\b/i);
      if (m) return m[1].toUpperCase();
      if (/顶塔|水族厅|典贷厅|云端|财阀|智脑塔|四科总署|特异四科|对空课|剑道修行厅|战略投资|外聘战术室|月球/.test(s)) return 'L0';
      if (/星穹巨蛋|巨蛋|KDA演播塔|演播塔|白天鹅剧院|白天鹅|剧院|假面舞厅|忆者沙龙|孤心沙龙|天轨|空港|锚门|演艺大道|星穹/i.test(s)) return 'L1';
      if (/MCN|全息步行街|步行街|商业街|事务所|283|练歌房|媒体街|草莓娱乐|天琴座工作室|独立录音室|兔田企划室|周边|爵士/i.test(s)) return 'L2';
      if (/STARRY|Livehouse|罗丹酒吧|罗丹|酒吧|VA-11|赏金斗场|斗场|改装车行|车行|黑诊所|暗巷|潜网|暗网|涂鸦区|地下/i.test(s)) return 'L4';
      if (/廉租公寓|公寓|神经诊所|诊所|便利店|贩卖机|咖啡|后巷|雨夜天台|阁楼实验室|裁缝小铺|天台温室|居酒屋|市井/.test(s)) return 'L3';
      return 'L4';
    }

    function isStandaloneDialogueText(txt) {
      const s = String(txt || '').trim();
      if (s.length < 2) return false;
      const pairs = [
        ['“', '”'],
        ['「', '」'],
        ['『', '』']
      ];
      for (let i = 0; i < pairs.length; i++) {
        const open = pairs[i][0];
        const close = pairs[i][1];
        if (s.startsWith(open) && s.endsWith(close)) {
          let depth = 0;
          let closedEarly = false;
          for (let j = 0; j < s.length; j++) {
            const ch = s[j];
            if (ch === open) depth++;
            else if (ch === close) {
              depth--;
              if (depth === 0 && j < s.length - 1) {
                const rest = s.slice(j + 1).trim();
                if (!rest.startsWith(open)) { closedEarly = true; break; }
              }
            }
          }
          if (!closedEarly && depth === 0) return true;
        }
      }
      return false;
    }

    const CINEMA_SKIP_TAGS = {
      PRE: 1, CODE: 1, DETAILS: 1, TABLE: 1, FORM: 1, IFRAME: 1,
      BUTTON: 1, INPUT: 1, SELECT: 1, TEXTAREA: 1, STYLE: 1, SCRIPT: 1, SVG: 1, CANVAS: 1,
      IMG: 1, PICTURE: 1, FIGURE: 1, VIDEO: 1, AUDIO: 1
    };
    const CINEMA_EXCLUDED_RE = /(?:^|[\s_-])(mes_reasoning|reasoning_content|reasoning|thinking|think|trans[-_]?am|chord-status|chord-floor|chord-card|chord-live|nj-neon-|njb-shell|nj-status|sd-btn|gen-btn|image-btn|img-btn|mes_buttons|extraMesButtons|qr--|zhihui|image[-_]?gen|image[-_]?wrap|image[-_]?box|image[-_]?card|img[-_]?wrap|img[-_]?box|mes[-_]?img|st[-_]?img|nai[-_]?|comfy|regex[-_]?card|stage[-_]?card|drama[-_]?card|custom[-_]?card)/i;
    const CINEMA_SKIP_CHILD_SEL = 'details, button, input, select, textarea, iframe, table, pre, img, picture, figure, video, audio, .mes_reasoning, .reasoning_content, .nj-neon-live, .nj-neon-gig, .nj-neon-camp-card, .nj-neon-lh, .njb-shell, .chord-status-bar, .chord-floor-card, .chord-card, [class*="zhihui"], [class*="mes_img"], [class*="image-wrap"], [class*="img-wrap"], [class*="regex-card"]';

    function isCinemaWhitespace(node) {
      if (!node) return true;
      if (node.nodeType === 3) return !String(node.nodeValue || '').trim();
      if (node.nodeType === 1 && node.tagName === 'BR') return true;
      return false;
    }

    function isExcludedCinemaNode(node) {
      if (!node) return true;
      if (node.nodeType === 8) return true;
      if (node.nodeType === 3) return false;
      if (node.nodeType !== 1) return true;
      const tag = String(node.tagName || '').toUpperCase();
      if (CINEMA_SKIP_TAGS[tag]) return true;
      if (node.getAttribute && (node.getAttribute('data-nj-cinema-chrome') || node.getAttribute('data-nj-cinema-stage'))) return true;
      if (node.getAttribute && /reason|think|brief|status|card|toolbar|action/i.test(String(node.getAttribute('data-type') || ''))) return true;
      if (node.getAttribute && (node.getAttribute('data-card') || node.getAttribute('data-widget') || /^(?:region|dialog)$/i.test(String(node.getAttribute('role') || '')))) return true;
      const clsAndId = String(node.className || '') + ' ' + String(node.id || '');
      if (CINEMA_EXCLUDED_RE.test(clsAndId)) return true;
      if (node.querySelector && node.querySelector(CINEMA_SKIP_CHILD_SEL)) return true;
      if (tag === 'DIV' || tag === 'SECTION' || tag === 'ASIDE') {
        const inlineStyle = String((node.getAttribute && node.getAttribute('style')) || '');
        if (/(?:background|border|display\s*:\s*(?:flex|grid))/i.test(inlineStyle)) return true;
        const headTxt = String(node.textContent || '').trim().slice(0, 64);
        if (/^(?:TRANS-AM|【创作简报|\[创作简报|创作简报|思考过程|Thinking)/i.test(headTxt)) return true;
      }
      return false;
    }

    function isSubstantiveProseNode(node) {
      if (!node || isCinemaWhitespace(node) || isExcludedCinemaNode(node)) return false;
      if (node.nodeType === 3) return String(node.nodeValue || '').trim().length > 0;
      if (node.nodeType === 1) {
        const tag = String(node.tagName || '').toUpperCase();
        if (tag === 'HR') return true;
        return String(node.textContent || '').trim().length > 0;
      }
      return false;
    }

    function findDirectCinemaStages(mt) {
      const out = [];
      if (!mt || !mt.childNodes) return out;
      for (let i = 0; i < mt.childNodes.length; i++) {
        const n = mt.childNodes[i];
        if (n && n.nodeType === 1 && n.getAttribute && n.getAttribute('data-nj-cinema-stage') === '1') {
          out.push(n);
        }
      }
      return out;
    }

    function findDirectStageChild(stage, cls) {
      if (!stage || !stage.childNodes) return null;
      for (let i = 0; i < stage.childNodes.length; i++) {
        const n = stage.childNodes[i];
        if (n && n.nodeType === 1 && n.classList && n.classList.contains(cls)) return n;
      }
      return null;
    }

    function ensureStageChrome(stage, cls, atEnd) {
      let el = findDirectStageChild(stage, cls);
      if (!el) {
        el = doc.createElement('div');
        el.className = 'nj-cinema-chrome ' + cls;
        el.setAttribute('data-nj-cinema-chrome', '1');
        el.setAttribute('aria-hidden', 'true');
        if (atEnd) stage.appendChild(el);
        else stage.insertBefore(el, stage.firstChild);
      }
      return el;
    }

    function removeStageChrome(stage, cls) {
      const el = findDirectStageChild(stage, cls);
      if (el && el.parentNode) el.parentNode.removeChild(el);
    }

    function wrapOrSyncCinemaStages(mt) {
      if (!mt || !mt.childNodes) return [];
      const existingStages = findDirectCinemaStages(mt);

      // 1) 对已有银幕：先保序弹出误入的非正文节点（倒序插入 stage.nextSibling 防倒置），并吸收紧跟的新流式纯正文
      for (let s = 0; s < existingStages.length; s++) {
        const stage = existingStages[s];
        const footAnchor = findDirectStageChild(stage, 'nj-cinema-foot') || findDirectStageChild(stage, 'nj-cinema-bot') || null;
        const innerNodes = Array.from(stage.childNodes);
        const ejected = [];
        for (let i = 0; i < innerNodes.length; i++) {
          const n = innerNodes[i];
          if (n && n.nodeType === 1 && n.getAttribute && n.getAttribute('data-nj-cinema-chrome') === '1') continue;
          if (isExcludedCinemaNode(n)) ejected.push(n);
        }
        // 倒序插入 stage.nextSibling，保证弹出后的 DOM 顺序与原顺序完全一致
        for (let j = ejected.length - 1; j >= 0; j--) {
          mt.insertBefore(ejected[j], stage.nextSibling);
        }
        let sib = stage.nextSibling;
        while (sib) {
          const next = sib.nextSibling;
          if (isCinemaWhitespace(sib)) {
            sib = next;
            continue;
          }
          if (isExcludedCinemaNode(sib)) break;
          if (footAnchor && footAnchor.parentNode === stage) stage.insertBefore(sib, footAnchor);
          else stage.appendChild(sib);
          sib = next;
        }
      }

      // 2) 扫描 mt 下所有尚未包裹的纯正文连续段，分别创建独立银幕（防多段正文半截裸奔）
      const children = Array.from(mt.childNodes);
      const runs = [];
      let curStart = -1;
      for (let i = 0; i < children.length; i++) {
        const n = children[i];
        if (!isExcludedCinemaNode(n)) {
          if (curStart < 0) curStart = i;
        } else if (curStart >= 0) {
          runs.push([curStart, i - 1]);
          curStart = -1;
        }
      }
      if (curStart >= 0) runs.push([curStart, children.length - 1]);

      for (let r = 0; r < runs.length; r++) {
        let s = runs[r][0];
        let e = runs[r][1];
        while (s <= e && isCinemaWhitespace(children[s])) s++;
        while (e >= s && isCinemaWhitespace(children[e])) e--;
        if (s > e) continue;
        let hasProse = false;
        for (let k = s; k <= e; k++) {
          if (isSubstantiveProseNode(children[k])) {
            hasProse = true;
            break;
          }
        }
        if (!hasProse) continue;
        const stage = doc.createElement('div');
        stage.className = 'nj-cinema-stage';
        stage.setAttribute('data-nj-cinema-stage', '1');
        mt.insertBefore(stage, children[s]);
        for (let k = s; k <= e; k++) {
          stage.appendChild(children[k]);
        }
      }

      // 3) 清理无实质正文内容的空银幕壳
      const allStages = findDirectCinemaStages(mt);
      const validStages = [];
      for (let i = 0; i < allStages.length; i++) {
        const st = allStages[i];
        let hasBody = false;
        for (let k = 0; k < st.childNodes.length; k++) {
          const ch = st.childNodes[k];
          if (ch && ch.nodeType === 1 && ch.getAttribute && ch.getAttribute('data-nj-cinema-chrome') === '1') continue;
          if (isSubstantiveProseNode(ch)) { hasBody = true; break; }
        }
        if (hasBody) {
          validStages.push(st);
        } else {
          const rest = Array.from(st.childNodes);
          for (let k = 0; k < rest.length; k++) {
            const ch = rest[k];
            if (ch && ch.nodeType === 1 && ch.getAttribute && ch.getAttribute('data-nj-cinema-chrome') === '1') continue;
            mt.insertBefore(ch, st);
          }
          if (st.parentNode) st.parentNode.removeChild(st);
        }
      }
      return validStages;
    }

    function scanCinemaQuotes(stage) {
      if (!stage || typeof stage.querySelectorAll !== 'function') return 0;
      const nodes = stage.querySelectorAll('p, blockquote');
      let quoted = 0;
      for (let i = 0; i < nodes.length; i++) {
        const el = nodes[i];
        const has = el.classList && el.classList.contains('nj-cinema-quote');
        if (isExcludedCinemaNode(el) || (el.tagName === 'P' && el.closest && el.closest('blockquote'))) {
          if (has) el.classList.remove('nj-cinema-quote');
          continue;
        }
        const txt = String(el.textContent || '').trim();
        const want = txt.length >= 2 && (el.tagName === 'BLOCKQUOTE' || isStandaloneDialogueText(txt));
        if (want) {
          quoted++;
          if (!has) el.classList.add('nj-cinema-quote');
        } else if (has) {
          el.classList.remove('nj-cinema-quote');
        }
      }
      return quoted;
    }

    function resolveCinemaFeaturedChar(stageText) {
      try {
        const sd = readLatestStat();
        const present = (sd && sd['在场角色'] && typeof sd['在场角色'] === 'object') ? sd['在场角色'] : null;
        if (!present) return null;
        const names = Object.keys(present).filter(k => k && k !== '$meta' && present[k] && typeof present[k] === 'object');
        if (!names.length) return null;
        let pick = names[0];
        let bestPos = Infinity;
        const txt = String(stageText || '');
        for (let i = 0; i < names.length; i++) {
          const nm = names[i];
          const shortNm = nm.split(/[·・\s]/)[0];
          const pos = txt.indexOf(nm) >= 0 ? txt.indexOf(nm) : (shortNm.length >= 2 ? txt.indexOf(shortNm) : -1);
          if (pos >= 0 && pos < bestPos) { bestPos = pos; pick = nm; }
        }
        const info = present[pick] || {};
        const moodRaw = String(info['当前情绪'] || '微笑').trim();
        const mood = /笑|乐|开心|俏皮/.test(moodRaw) ? '微笑' : (/警觉|凝重|冷|锐/.test(moodRaw) ? '严肃' : (/羞|脸红/.test(moodRaw) ? '害羞' : '微笑'));
        let primary = '', fallback = '';
        const diffMod = resolveNeonGlobal('ChordDiff');
        if (diffMod && typeof diffMod.url === 'function') {
          const u = diffMod.url(pick, mood);
          primary = (u && u.primary) || '';
          fallback = (u && u.fallback) || '';
        } else {
          primary = '/img/chord_diff/' + encodeURIComponent(pick) + '/' + encodeURIComponent(mood) + '.webp';
          fallback = '/img/chord_diff/' + encodeURIComponent(pick) + '/' + encodeURIComponent('微笑') + '.webp';
        }
        return {
          name: pick,
          sub: String(info['衣着与姿态'] || info['当前情绪'] || '').slice(0, 38),
          primary,
          fallback,
        };
      } catch (e) {
        return null;
      }
    }

    /* =====================================================================
       5B-1. 兜底识别被 DOMPurify 剥壳的 <chord_gig> / <chord_live> 纯文本块 + 右侧悬浮快捷胶囊
       ===================================================================== */
    const STRIPPED_DM_LINE_RE = /^\[(?:乐子人|护航弹幕|对家黑粉|路人吃瓜|榜一大哥|弹幕|耀粉|K\/DA|七阶葱|前排|现场|热评|VIP|粉丝|黑粉|水军|吃瓜|房管|金主|观众|路人|弹幕君|星穹|暗巷)[^\]]*\]/;
    const STRIPPED_GIG_KEY_RE = /^\s*(?:标题|场馆|乐队|组合|阵容|热度|歌单|曲目|C位|主唱|灯海|应援色|安可|安可热度|高光)\s*[:：=]\s*\S/;
    const STRIPPED_LIVE_KEY_RE = /^\s*(?:模式|频段|标题|左方|右方|左标签|右标签|占比|热度|打赏|打赏额|弹幕|热搜|话题|密信|战况)\s*[:：=]\s*\S/;
    const STRIPPED_LIST_LINE_RE = /^\s*(?:[-•·*●▪▶]|\d+[.)、．])\s*\S/;

    function normalizeGigLines(lines) {
      return lines.map(l => {
        if (STRIPPED_GIG_KEY_RE.test(l)) return l;
        if (STRIPPED_LIST_LINE_RE.test(l)) {
          return '歌单: ' + l.replace(/^\s*(?:[-•·*●▪▶]|\d+[.)、．])\s*/, '').trim();
        }
        return l;
      });
    }

    function cleanStrippedLine(line) {
      let s = String(line || '').trim();
      if (!s) return '';
      // 清洗 AI 偶发加粗/斜体包裹（如 **标题**：xxx / **场馆:** xxx / *乐队*：xxx）
      s = s.replace(/^(?:\*\*|__|[*_])+\s*([^:*_：=\r\n]{1,16}?)\s*(?:\*\*|__|[*_])*\s*([:：=])\s*(?:\*\*|__|[*_])*\s*/, '$1$2 ');
      s = s.replace(/\s*(?:\*\*|__)+$/, '');
      return s.trim();
    }

    function extractNodeLines(node) {
      if (!node) return [];
      if (node.nodeType === 3) {
        return String(node.nodeValue || '').split(/\r?\n/).map(cleanStrippedLine).filter(Boolean);
      }
      if (node.nodeType === 1) {
        const html = String(node.innerHTML || '').replace(/<br\s*\/?>/gi, '\n');
        const tmp = doc.createElement('div');
        tmp.innerHTML = html;
        return String(tmp.textContent || '').split(/\r?\n/).map(cleanStrippedLine).filter(Boolean);
      }
      return [];
    }

    function isStrippedCandidateNode(node) {
      if (!node) return false;
      if (node.nodeType === 3) return String(node.nodeValue || '').trim().length > 0;
      if (node.nodeType !== 1) return false;
      const tag = String(node.tagName || '').toUpperCase();
      if (tag !== 'P' && tag !== 'DIV' && tag !== 'SPAN') return false;
      if (node.getAttribute && (node.getAttribute('data-nj-cinema-chrome') || node.getAttribute('data-nj-cinema-stage') || node.getAttribute('data-nj-upgraded'))) return false;
      if (node.closest && node.closest('.nj-neon-live,.nj-neon-gig,.custom-cz-say,.cz-say,pre,code')) return false;
      if (node.classList && (node.classList.contains('nj-neon-live') || node.classList.contains('nj-neon-gig') || node.classList.contains('custom-cz-say') || node.classList.contains('cz-say'))) return false;
      if (node.querySelector && node.querySelector('.nj-neon-live,.nj-neon-gig,.custom-cz-say,.cz-say,button,table,iframe,img')) return false;
      return true;
    }

    function upgradeStrippedInContainer(container, ctx) {
      if (!container || !container.childNodes) return 0;
      let upgraded = 0;
      const nodes = Array.from(container.childNodes);
      let i = 0;
      while (i < nodes.length) {
        const n = nodes[i];
        if (!isStrippedCandidateNode(n)) { i++; continue; }
        const lines = extractNodeLines(n);
        if (!lines.length) { i++; continue; }

        // 1) 单节点内包含完整被剥壳的 gig 块（至少含 标题/场馆/乐队/热度 中 >= 3 项，且含 场馆或乐队或歌单）
        const gigHits = lines.filter(l => STRIPPED_GIG_KEY_RE.test(l)).length;
        const hasGigAnchor = lines.some(l => /^\s*(?:场馆|乐队|歌单|安可|灯海)\s*[:：=]/.test(l));
        if (gigHits >= 3 && hasGigAnchor) {
          const card = renderGigCard({ textContent: normalizeGigLines(lines).join('\n'), getAttribute: () => '' }, ctx);
          card.dataset.njUpgraded = 'gig';
          container.insertBefore(card, n);
          if (n.parentNode) n.parentNode.removeChild(n);
          upgraded++;
          i++;
          continue;
        }

        // 2) 连续多个纯文本/<p>节点组成被剥壳的 gig 块（放行 - / • / 数字. 多行歌单与 [弹幕] 续接）
        if (STRIPPED_GIG_KEY_RE.test(lines[0])) {
          const runNodes = [n];
          const runLines = lines.slice();
          let j = i + 1;
          while (j < nodes.length) {
            const nxt = nodes[j];
            if (isCinemaWhitespace(nxt)) { j++; continue; }
            if (!isStrippedCandidateNode(nxt)) break;
            const nl = extractNodeLines(nxt);
            if (!nl.length || !nl.every(l => STRIPPED_GIG_KEY_RE.test(l) || STRIPPED_LIST_LINE_RE.test(l) || STRIPPED_DM_LINE_RE.test(l))) break;
            runNodes.push(nxt);
            nl.forEach(l => runLines.push(l));
            j++;
          }
          const runGigHits = runLines.filter(l => STRIPPED_GIG_KEY_RE.test(l)).length;
          const runGigAnchor = runLines.some(l => /^\s*(?:场馆|乐队|歌单|安可|灯海)\s*[:：=]/.test(l));
          if (runGigHits >= 3 && runGigAnchor) {
            const card = renderGigCard({ textContent: normalizeGigLines(runLines).join('\n'), getAttribute: () => '' }, ctx);
            card.dataset.njUpgraded = 'gig';
            container.insertBefore(card, runNodes[0]);
            runNodes.forEach(rn => { if (rn.parentNode) rn.parentNode.removeChild(rn); });
            upgraded++;
            i = j;
            continue;
          }
        }

        // 3) 单节点内包含 >= 2 条弹幕行 或 被剥壳的 live 键值块
        const dmLines = lines.filter(l => STRIPPED_DM_LINE_RE.test(l));
        const liveKeyHits = lines.filter(l => STRIPPED_LIVE_KEY_RE.test(l)).length;
        if (dmLines.length >= 2 || (liveKeyHits >= 3 && lines.some(l => /^\s*(?:左方|右方|弹幕|打赏|热搜)\s*[:：=]/.test(l)))) {
          const payloadLines = lines.map(l => (STRIPPED_DM_LINE_RE.test(l) ? ('弹幕: ' + l) : l));
          const card = renderLiveCard({ textContent: payloadLines.join('\n'), getAttribute: () => '' }, ctx);
          card.dataset.njUpgraded = 'live';
          container.insertBefore(card, n);
          if (n.parentNode) n.parentNode.removeChild(n);
          upgraded++;
          i++;
          continue;
        }

        // 4) 连续 >= 2 个 <p>/文本节点均为弹幕行（或 live 键值行）
        if (STRIPPED_DM_LINE_RE.test(lines[0]) || STRIPPED_LIVE_KEY_RE.test(lines[0])) {
          const runNodes = [n];
          const runLines = lines.slice();
          let j = i + 1;
          while (j < nodes.length) {
            const nxt = nodes[j];
            if (isCinemaWhitespace(nxt)) { j++; continue; }
            if (!isStrippedCandidateNode(nxt)) break;
            const nl = extractNodeLines(nxt);
            if (!nl.length || !nl.every(l => STRIPPED_DM_LINE_RE.test(l) || STRIPPED_LIVE_KEY_RE.test(l))) break;
            runNodes.push(nxt);
            nl.forEach(l => runLines.push(l));
            j++;
          }
          const runDm = runLines.filter(l => STRIPPED_DM_LINE_RE.test(l)).length;
          const runLiveK = runLines.filter(l => STRIPPED_LIVE_KEY_RE.test(l)).length;
          if (runDm >= 2 || (runLiveK >= 3 && runLines.some(l => /^\s*(?:左方|右方|弹幕|打赏|热搜)\s*[:：=]/.test(l)))) {
            const payloadLines = runLines.map(l => (STRIPPED_DM_LINE_RE.test(l) ? ('弹幕: ' + l) : l));
            const card = renderLiveCard({ textContent: payloadLines.join('\n'), getAttribute: () => '' }, ctx);
            card.dataset.njUpgraded = 'live';
            container.insertBefore(card, runNodes[0]);
            runNodes.forEach(rn => { if (rn.parentNode) rn.parentNode.removeChild(rn); });
            upgraded++;
            i = j;
            continue;
          }
        }
        i++;
      }
      return upgraded;
    }

    function upgradeStrippedNeonCards(mt, ctx) {
      if (!mt) return 0;
      let count = upgradeStrippedInContainer(mt, ctx);
      const stages = findDirectCinemaStages(mt);
      for (let s = 0; s < stages.length; s++) {
        count += upgradeStrippedInContainer(stages[s], ctx);
      }
      return count;
    }

    const NEON_FAB_STORAGE_KEY = 'nj_fab_pos_neon';

    function measureBottomSafeInset() {
      let inset = 110;
      try {
        const form = doc && doc.getElementById ? doc.getElementById('form_sheld') : null;
        if (form && typeof form.getBoundingClientRect === 'function') {
          const fr = form.getBoundingClientRect();
          if (fr && fr.height > 0) inset = Math.max(inset, Math.ceil(fr.height) + 16);
        }
      } catch (e) {}
      return inset;
    }

    function getNeonVisualViewport() {
      const vv = P && P.visualViewport;
      const vw = (vv && vv.width > 0 ? vv.width : 0) || (P && P.innerWidth) || (doc.documentElement && doc.documentElement.clientWidth) || 390;
      const vh = (vv && vv.height > 0 ? vv.height : 0) || (P && P.innerHeight) || (doc.documentElement && doc.documentElement.clientHeight) || 740;
      const vLeft = (vv && Number.isFinite(vv.offsetLeft)) ? vv.offsetLeft : 0;
      const vTop = (vv && Number.isFinite(vv.offsetTop)) ? vv.offsetTop : 0;
      return { vw, vh, vLeft, vTop };
    }

    function clampNeonFabPos(x, y, fab) {
      const { vw, vh, vLeft, vTop } = getNeonVisualViewport();
      const rect = fab ? fab.getBoundingClientRect() : null;
      const fw = (rect && rect.width) || 112;
      const fh = (rect && rect.height) || 40;
      const minX = vLeft + 8;
      const maxX = Math.max(minX, vLeft + vw - fw - 8);
      const minY = vTop + 48;
      const bottomSafe = measureBottomSafeInset();
      const maxY = Math.max(minY, vTop + vh - fh - Math.min(bottomSafe, Math.max(16, vh - fh - 64)));
      return {
        x: Math.max(minX, Math.min(maxX, Math.round(x))),
        y: Math.max(minY, Math.min(maxY, Math.round(y))),
        vw, vh, vLeft, vTop, fw, fh
      };
    }

    function avoidSiblingFabOverlap(targetX, targetY, fw, fh, vw, vh, vLeft, vTop) {
      let x = targetX;
      let y = targetY;
      const minX = (vLeft || 0) + 8;
      const maxX = Math.max(minX, (vLeft || 0) + vw - fw - 8);
      const minY = (vTop || 0) + 48;
      const gap = 10;
      try {
        const ids = ['twintail-floating-fab', 'st-chatu8-batch-fab', 'nj-phone-fab', 'njb-engine-dock', 'chord-game-dock'];
        const rects = [];
        for (let i = 0; i < ids.length; i++) {
          const el = doc && doc.getElementById ? doc.getElementById(ids[i]) : null;
          if (!el || el.hidden || typeof el.getBoundingClientRect !== 'function') continue;
          try {
            const cs = P && typeof P.getComputedStyle === 'function' ? P.getComputedStyle(el) : null;
            if (cs && (cs.display === 'none' || cs.visibility === 'hidden')) continue;
          } catch (e2) {}
          const r = el.getBoundingClientRect();
          if (r && r.width > 0 && r.height > 0) rects.push(r);
        }
        for (let pass = 0; pass < 6; pass++) {
          let hit = false;
          for (let i = 0; i < rects.length; i++) {
            const r = rects[i];
            const xOverlap = (x < r.right + gap) && (x + fw > r.left - gap);
            const yOverlap = (y < r.bottom + gap) && (y + fh > r.top - gap);
            if (xOverlap && yOverlap) {
              const upY = Math.round(r.top - fh - gap);
              const leftX = Math.round(r.left - fw - gap);
              const rightX = Math.round(r.right + gap);
              if (upY >= minY) {
                y = upY;
              } else if (leftX >= minX) {
                x = leftX;
              } else if (rightX <= maxX) {
                x = rightX;
              } else {
                y = minY;
              }
              hit = true;
            }
          }
          if (!hit) break;
        }
      } catch (e) {}
      return { x, y };
    }

    function applyNeonFabStoredPos(fab) {
      if (!fab) return;
      let saved = null;
      try {
        const raw = P && P.localStorage ? P.localStorage.getItem(NEON_FAB_STORAGE_KEY) : '';
        if (raw) saved = JSON.parse(raw);
      } catch (e) { saved = null; }
      const { vw, vh, vLeft, vTop } = getNeonVisualViewport();
      const rect = fab.getBoundingClientRect();
      const fw = (rect && rect.width) || 112;
      const fh = (rect && rect.height) || 40;
      const edge = (saved && saved.edge === 'left') ? 'left' : 'right';
      const hasSavedRatio = saved && typeof saved.yRatio === 'number' && Number.isFinite(saved.yRatio) && saved.yRatio >= 0 && saved.yRatio <= 1;
      const yRatio = hasSavedRatio
        ? saved.yRatio
        : Math.max(0.1, Math.min(0.9, (vh - 184 - fh) / Math.max(1, vh)));
      const rawX = edge === 'left' ? (vLeft + 8) : (vLeft + vw - fw - 8);
      const rawY = vTop + yRatio * vh;
      const avoided = avoidSiblingFabOverlap(rawX, rawY, fw, fh, vw, vh, vLeft, vTop);
      const c = clampNeonFabPos(avoided.x, avoided.y, fab);
      fab.style.left = '0px';
      fab.style.top = '0px';
      fab.style.right = 'auto';
      fab.style.bottom = 'auto';
      fab.style.transform = `translate3d(${c.x}px,${c.y}px,0)`;
      fab.dataset.njFabX = String(c.x);
      fab.dataset.njFabY = String(c.y);
      fab.classList.toggle('is-left', edge === 'left');
      fab.classList.toggle('is-top', (c.y - c.vTop) < 150);
    }

    function bindNeonFabDrag(fab) {
      if (!fab || fab._njDragBound) return;
      fab._njDragBound = true;
      const pill = fab.querySelector('[data-neon-fab-toggle]');
      if (!pill) return;
      let activeId = null;
      let startX = 0;
      let startY = 0;
      let origX = 0;
      let origY = 0;
      let curX = 0;
      let curY = 0;
      let dragged = false;
      let rafId = 0;

      const flush = () => {
        rafId = 0;
        fab.style.transform = `translate3d(${curX}px,${curY}px,0)`;
      };

      const onMove = (e) => {
        if (activeId === null || e.pointerId !== activeId) return;
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;
        if (!dragged) {
          if (Math.hypot(dx, dy) < 8) return;
          dragged = true;
          fab.dataset.njDragged = '1';
          fab.classList.add('is-dragging');
          fab.classList.remove('is-open');
          try { if (pill.setPointerCapture) pill.setPointerCapture(activeId); } catch (err) {}
        }
        const c = clampNeonFabPos(origX + dx, origY + dy, fab);
        curX = c.x;
        curY = c.y;
        if (!rafId) {
          rafId = (typeof P.requestAnimationFrame === 'function')
            ? P.requestAnimationFrame(flush)
            : (flush(), 0);
        }
      };

      const detachWinFallback = () => {
        if (!P || !P.removeEventListener) return;
        try {
          P.removeEventListener('pointermove', onMove);
          P.removeEventListener('pointerup', finishDrag);
          P.removeEventListener('pointercancel', finishDrag);
        } catch (err) {}
      };

      const finishDrag = (e) => {
        if (activeId === null || (e && e.pointerId !== activeId)) return;
        const pid = activeId;
        activeId = null;
        detachWinFallback();
        if (rafId) { try { P.cancelAnimationFrame(rafId); } catch (err) {} rafId = 0; }
        try { if (pill.hasPointerCapture && pill.hasPointerCapture(pid)) pill.releasePointerCapture(pid); } catch (err) {}
        fab.classList.remove('is-dragging');
        if (!dragged) {
          delete fab.dataset.njDragged;
          return;
        }
        setTimeout(() => { delete fab.dataset.njDragged; }, 160);
        const c = clampNeonFabPos(curX, curY, fab);
        const snapLeft = (c.x - c.vLeft + c.fw / 2) < (c.vw / 2);
        const edgeX = snapLeft ? (c.vLeft + 8) : Math.max(c.vLeft + 8, c.vLeft + c.vw - c.fw - 8);
        curX = edgeX;
        curY = c.y;
        fab.style.transform = `translate3d(${curX}px,${curY}px,0)`;
        fab.dataset.njFabX = String(curX);
        fab.dataset.njFabY = String(curY);
        fab.classList.toggle('is-left', snapLeft);
        fab.classList.toggle('is-top', (curY - c.vTop) < 150);
        try {
          if (P && P.localStorage) {
            P.localStorage.setItem(NEON_FAB_STORAGE_KEY, JSON.stringify({
              edge: snapLeft ? 'left' : 'right',
              yRatio: Number(Math.max(0, Math.min(1, (curY - c.vTop) / Math.max(1, c.vh))).toFixed(4))
            }));
          }
        } catch (err) {}
      };

      pill.addEventListener('pointerdown', (e) => {
        if (e.button && e.button !== 0) return;
        activeId = e.pointerId;
        dragged = false;
        delete fab.dataset.njDragged;
        startX = e.clientX;
        startY = e.clientY;
        const rect = fab.getBoundingClientRect();
        origX = Number(fab.dataset.njFabX);
        origY = Number(fab.dataset.njFabY);
        if (!Number.isFinite(origX) || !Number.isFinite(origY)) {
          origX = rect.left;
          origY = rect.top;
        }
        curX = origX;
        curY = origY;
        if (P && P.addEventListener) {
          try {
            P.addEventListener('pointermove', onMove, { passive: true });
            P.addEventListener('pointerup', finishDrag, { passive: true });
            P.addEventListener('pointercancel', finishDrag, { passive: true });
          } catch (err) {}
        }
      }, { passive: true });

      pill.addEventListener('pointermove', onMove, { passive: true });
      pill.addEventListener('pointerup', finishDrag, { passive: true });
      pill.addEventListener('pointercancel', finishDrag, { passive: true });
      fab._njDetachDrag = () => {
        activeId = null;
        if (P && P.removeEventListener) {
          try {
            P.removeEventListener('pointermove', onMove);
            P.removeEventListener('pointerup', finishDrag);
            P.removeEventListener('pointercancel', finishDrag);
          } catch (err) {}
        }
      };
    }

    function syncNeonFabTheme(fab) {
      if (!fab) return;
      let isLight = false;
      try {
        const mes = doc.querySelector('#chat .mes[data-chord-theme="nihong"]');
        if (mes && mes.classList.contains('nj-neon-light')) isLight = true;
      } catch (e) {}
      fab.classList.toggle('nj-neon-light', isLight);
    }

    function mountNeonShowdownFab() {
      if (typeof _neonCleaned !== 'undefined' && _neonCleaned) return null;
      if (!doc || !doc.body) return null;
      try {
        if (typeof doc.querySelectorAll === 'function') {
          const dupes = doc.querySelectorAll('#nj-neon-sd-fab');
          for (let i = 1; i < dupes.length; i++) {
            try { if (typeof dupes[i]._njDetachDrag === 'function') dupes[i]._njDetachDrag(); } catch (e) {}
            try { dupes[i].remove(); } catch (e) {}
          }
        }
      } catch (e) {}
      let fab = doc.getElementById('nj-neon-sd-fab');
      if (fab) {
        syncNeonFabTheme(fab);
        applyNeonFabStoredPos(fab);
        return fab;
      }
      fab = doc.createElement('div');
      fab.id = 'nj-neon-sd-fab';
      fab.innerHTML =
        `<div class="nj-neon-fab-menu">` +
          `<button type="button" class="nj-neon-fab-item" data-neon-open-sd="live_pk"><span>🔴 双屏连麦 PK</span></button>` +
          `<button type="button" class="nj-neon-fab-item is-clash" data-neon-open-sd="idol_clash"><span>🎸 偶像四幕对邦</span></button>` +
        `</div>` +
        `<button type="button" class="nj-neon-fab-pill" data-neon-fab-toggle="1">` +
          `<span class="nj-neon-fab-label"><span class="nj-neon-fab-full">🎤 霓虹演艺</span><span class="nj-neon-fab-short">🎤 演艺</span></span>` +
        `</button>`;
      (doc.body || doc.documentElement).appendChild(fab);
      syncNeonFabTheme(fab);
      applyNeonFabStoredPos(fab);
      bindNeonFabDrag(fab);
      if (P.__njNeonFabResizeFn) {
        try { P.removeEventListener('resize', P.__njNeonFabResizeFn); } catch (e) {}
        try {
          if (P.visualViewport) {
            P.visualViewport.removeEventListener('resize', P.__njNeonFabResizeFn);
            P.visualViewport.removeEventListener('scroll', P.__njNeonFabResizeFn);
          }
        } catch (e) {}
      }
      P.__njNeonFabResizeFn = () => {
        const cur = doc.getElementById('nj-neon-sd-fab');
        if (cur) applyNeonFabStoredPos(cur);
      };
      try { P.addEventListener('resize', P.__njNeonFabResizeFn, { passive: true }); } catch (e) {}
      try {
        if (P.visualViewport) {
          P.visualViewport.addEventListener('resize', P.__njNeonFabResizeFn, { passive: true });
          P.visualViewport.addEventListener('scroll', P.__njNeonFabResizeFn, { passive: true });
        }
      } catch (e) {}
      return fab;
    }

    function unmountNeonShowdownFab() {
      if (P.__njNeonFabResizeFn) {
        try { P.removeEventListener('resize', P.__njNeonFabResizeFn); } catch (e) {}
        try {
          if (P.visualViewport) {
            P.visualViewport.removeEventListener('resize', P.__njNeonFabResizeFn);
            P.visualViewport.removeEventListener('scroll', P.__njNeonFabResizeFn);
          }
        } catch (e) {}
        P.__njNeonFabResizeFn = null;
      }
      try {
        if (doc && typeof doc.querySelectorAll === 'function') {
          const list = doc.querySelectorAll('#nj-neon-sd-fab');
          for (let i = 0; i < list.length; i++) {
            try { if (typeof list[i]._njDetachDrag === 'function') list[i]._njDetachDrag(); } catch (e) {}
            try { list[i].remove(); } catch (e) {}
          }
        }
      } catch (e) {}
      const fab = doc && doc.getElementById ? doc.getElementById('nj-neon-sd-fab') : null;
      if (fab) {
        try { if (typeof fab._njDetachDrag === 'function') fab._njDetachDrag(); } catch (e) {}
        if (fab.parentNode) fab.parentNode.removeChild(fab);
      }
    }

    function applyCinemaToMes(mes, ctx) {
      if (!mes) return;
      if (ctx) {
        if (ctx.location) mes.dataset.njCinemaLoc = String(ctx.location).slice(0, 24);
        if (ctx.time) mes.dataset.njCinemaTime = String(ctx.time).slice(0, 14);
      }
      const mt = mes.querySelector('.mes_text');
      if (mt) {
        mountNeonShowdownFab();
        upgradeStrippedNeonCards(mt, ctx);
      }
      if (!isCinemaProseOn()) {
        teardownCinemaFromMes(mes);
        return;
      }
      if (!mt) return;
      const loc = String((ctx && ctx.location) || mes.dataset.njCinemaLoc || 'L4 RODIN BAR').trim().slice(0, 22);
      const tm = String((ctx && ctx.time) || mes.dataset.njCinemaTime || 'NIGHT').trim().slice(0, 12);
      const mesIdRaw = mes.getAttribute('mesid');
      const allNeonMes = doc.querySelectorAll('#chat .mes[data-chord-theme="nihong"]');
      const isLatestNeon = allNeonMes.length > 0 && allNeonMes[allNeonMes.length - 1] === mes;
      const mtText = mt.textContent || '';
      const mtChildCnt = mt.childNodes ? mt.childNodes.length : 0;
      const fastSig = `${mtText.length}|${mtChildCnt}|${loc}|${tm}|${mesIdRaw || ''}|${isLatestNeon ? 'L' : 'H'}`;
      if (!ctx && mes.getAttribute('data-neon-cinema') === '1' && mes.dataset.njCinemaSig === fastSig) {
        return;
      }
      const stages = wrapOrSyncCinemaStages(mt);
      if (!stages.length) {
        mes.removeAttribute('data-neon-cinema');
        delete mes.dataset.njCinemaSig;
        return;
      }
      if (mes.getAttribute('data-neon-cinema') !== '1') {
        mes.setAttribute('data-neon-cinema', '1');
      }

      const tierCode = resolveNeonTierCode(loc);
      const frameNo = (mesIdRaw != null && String(mesIdRaw).trim() !== '')
        ? String(mesIdRaw).trim().padStart(3, '0')
        : '001';

      for (let idx = 0; idx < stages.length; idx++) {
        const stage = stages[idx];
        const isFirst = idx === 0;
        const isLast = idx === stages.length - 1;

        if (isFirst) {
          const feat = resolveCinemaFeaturedChar(stage.textContent || '');
          if (feat && feat.name) {
            const mhEl = ensureStageChrome(stage, 'nj-cinema-masthead', false);
            if (!stage.__njCinemaImgErrBound) {
              stage.__njCinemaImgErrBound = true;
              stage.addEventListener('error', ev => {
                const img = ev && ev.target;
                if (!img || !img.classList || !img.classList.contains('nj-cinema-av-img')) return;
                const fb = img.getAttribute('data-fb') || '';
                if (fb && img.getAttribute('data-fb-tried') !== '1' && img.src !== fb) {
                  img.setAttribute('data-fb-tried', '1');
                  img.src = fb;
                } else {
                  img.style.display = 'none';
                }
              }, true);
            }
            const mhHtml = `<div class="nj-cinema-av"><span>${esc(feat.name.slice(0, 1))}</span>${feat.primary ? `<img class="nj-cinema-av-img" src="${esc(feat.primary)}" data-fb="${esc(feat.fallback)}" loading="lazy" decoding="async" alt="${esc(feat.name)}">` : ''}</div>` +
              `<div class="nj-cinema-meta"><div class="nj-cinema-eyebrow">${esc(tierCode)} // ${esc(loc)}</div><div class="nj-cinema-speaker">${esc(feat.name)}</div>${feat.sub ? `<div class="nj-cinema-sub">${esc(feat.sub)}</div>` : ''}</div>`;
            if (mhEl.dataset.njSig !== mhHtml) {
              mhEl.innerHTML = mhHtml;
              mhEl.dataset.njSig = mhHtml;
            }
          } else {
            removeStageChrome(stage, 'nj-cinema-masthead');
          }

          const stampEl = ensureStageChrome(stage, 'nj-cinema-stamp-wrap', false);
          const stampHtml = `<span class="nj-cinema-wm">${esc(tm)}</span><span class="nj-cinema-postmark"><span>NEON</span><span>${esc(tierCode)}</span></span>`;
          if (stampEl.dataset.njSig !== stampHtml) {
            stampEl.innerHTML = stampHtml;
            stampEl.dataset.njSig = stampHtml;
          }

          const spineEl = ensureStageChrome(stage, 'nj-cinema-spine', false);
          const spineTxt = `${tierCode} · ${loc} · ${tm}`;
          if (spineEl.textContent !== spineTxt) spineEl.textContent = spineTxt;

          ensureStageChrome(stage, 'nj-cinema-ruler', false);

          const topEl = ensureStageChrome(stage, 'nj-cinema-top', false);
          const topHtml = `<span>TC ${esc(tm)} // OFF-AIR</span><span class="nj-cinema-top-mid">CH-L/R -18dB</span><span class="nj-cinema-top-r">2.35:1 · 24FPS · ISO 800</span>`;
          if (topEl.dataset.njSig !== topHtml) {
            topEl.innerHTML = topHtml;
            topEl.dataset.njSig = topHtml;
          }
        } else {
          removeStageChrome(stage, 'nj-cinema-stamp-wrap');
          removeStageChrome(stage, 'nj-cinema-top');
          removeStageChrome(stage, 'nj-cinema-ruler');
          const spineEl = ensureStageChrome(stage, 'nj-cinema-spine', false);
          const spineTxt = `${tierCode} · ${loc} · PART ${idx + 1}`;
          if (spineEl.textContent !== spineTxt) spineEl.textContent = spineTxt;
        }

        if (isLast) {
          const footEl = ensureStageChrome(stage, 'nj-cinema-foot', true);
          const footHtml = isLatestNeon
            ? `<span>FRAME #${esc(frameNo)}</span><span class="nj-cinema-foot-acts"><button type="button" class="nj-cinema-foot-btn is-pk" data-neon-open-sd="live_pk">🎤 连麦PK</button><button type="button" class="nj-cinema-foot-btn is-clash" data-neon-open-sd="idol_clash">🎸 偶像对邦</button></span>`
            : `<span>READING MODE · 暗房护眼长文</span><span>FRAME #${esc(frameNo)}</span>`;
          if (footEl.dataset.njSig !== footHtml) {
            footEl.innerHTML = footHtml;
            footEl.dataset.njSig = footHtml;
          }
          ensureStageChrome(stage, 'nj-cinema-bot', true);
        } else {
          removeStageChrome(stage, 'nj-cinema-foot');
          removeStageChrome(stage, 'nj-cinema-bot');
        }

        scanCinemaQuotes(stage);
      }
      const nextText = mt.textContent || '';
      const nextChildCnt = mt.childNodes ? mt.childNodes.length : 0;
      mes.dataset.njCinemaSig = `${nextText.length}|${nextChildCnt}|${loc}|${tm}|${mesIdRaw || ''}|${isLatestNeon ? 'L' : 'H'}`;
    }

    function teardownCinemaFromMes(mes) {
      if (!mes) return;
      mes.removeAttribute('data-neon-cinema');
      delete mes.dataset.njCinemaSig;
      const mt = mes.querySelector('.mes_text');
      if (!mt) return;
      const stages = [];
      if (mt.childNodes) {
        for (let i = 0; i < mt.childNodes.length; i++) {
          const n = mt.childNodes[i];
          if (n && n.nodeType === 1 && n.getAttribute && n.getAttribute('data-nj-cinema-stage') === '1') {
            stages.push(n);
          }
        }
      }
      for (let s = 0; s < stages.length; s++) {
        const stage = stages[s];
        const inner = Array.from(stage.childNodes || []);
        for (let i = 0; i < inner.length; i++) {
          const child = inner[i];
          if (child && child.nodeType === 1 && child.getAttribute && child.getAttribute('data-nj-cinema-chrome') === '1') {
            if (child.parentNode) child.parentNode.removeChild(child);
            continue;
          }
          if (child && child.nodeType === 1) {
            if (child.classList) child.classList.remove('nj-cinema-quote');
            if (typeof child.querySelectorAll === 'function') {
              child.querySelectorAll('.nj-cinema-quote').forEach(q => q.classList.remove('nj-cinema-quote'));
            }
          }
          mt.insertBefore(child, stage);
        }
        if (stage.parentNode) stage.parentNode.removeChild(stage);
      }
      if (typeof mt.querySelectorAll === 'function') {
        mt.querySelectorAll('[data-nj-cinema-chrome]').forEach(el => {
          if (el.parentNode) el.parentNode.removeChild(el);
        });
        mt.querySelectorAll('.nj-cinema-quote').forEach(el => {
          el.classList.remove('nj-cinema-quote');
        });
      }
    }

    function refreshAllNeonCinemaFloors() {
      const list = doc.querySelectorAll('#chat .mes[data-chord-theme="nihong"]');
      for (let i = 0; i < list.length; i++) {
        applyCinemaToMes(list[i], null);
      }
      return list.length;
    }

    function teardownCinemaObserverIfUnused() {
      const remaining = doc.querySelectorAll('#chat .mes[data-chord-theme="nihong"]');
      if (remaining.length > 0) return;
      unmountNeonShowdownFab();
      if (_cinemaObs) {
        try { _cinemaObs.disconnect(); } catch (e) {}
        _cinemaObs = null;
      }
      if (P.__njNeonCinemaObs) {
        try { P.__njNeonCinemaObs.disconnect(); } catch (e) {}
        P.__njNeonCinemaObs = null;
      }
      if (_cinemaTimer) {
        clearTimeout(_cinemaTimer);
        _cinemaTimer = 0;
      }
      if (P.__njNeonCinemaTimer) {
        clearTimeout(P.__njNeonCinemaTimer);
        P.__njNeonCinemaTimer = 0;
      }
      _cinemaPendingAfterStream = false;
      _cinemaDirtyMes.clear();
    }

    let _isAiStreamingFlag = false;
    function isAiStreaming() {
      if (_isAiStreamingFlag) return true;
      try {
        if (P && (P.isStreaming === true || P.is_send_press === true)) return true;
        const ctx = P && P.SillyTavern && typeof P.SillyTavern.getContext === 'function'
          ? P.SillyTavern.getContext() : null;
        if (ctx && ctx.isStreaming === true) return true;
        const sp = ctx && ctx.streamingProcessor;
        if (sp && !sp.isFinished && !sp.isStopped) return true;
      } catch (e) {}
      return false;
    }

    let _cinemaLastMutAt = 0;
    let _cinemaPendingAfterStream = false;

    function scheduleCinemaFlush(delayMs) {
      const wait = Math.max(120, Number(delayMs) || 180);
      if (_cinemaTimer) clearTimeout(_cinemaTimer);
      if (P.__njNeonCinemaTimer && P.__njNeonCinemaTimer !== _cinemaTimer) clearTimeout(P.__njNeonCinemaTimer);
      _cinemaTimer = setTimeout(flushCinemaDirty, wait);
      P.__njNeonCinemaTimer = _cinemaTimer;
    }

    function collectDirtyMesFromNode(node, outSet) {
      if (!node || node.nodeType !== 1) return;
      const tag = String(node.tagName || '').toUpperCase();
      if (tag === 'STYLE' || tag === 'SCRIPT' || tag === 'BUTTON' || tag === 'SVG' || tag === 'PATH') return;
      if (node.closest && node.closest('[data-nj-cinema-chrome],#nj-phone-shell,#nj-desk-shell,.nj-neon-live,.nj-neon-gig,.chord-arch-bar,.mes_buttons,.extraMesButtons,.mes_edit_buttons,[data-type="status"],[data-type="brief"]')) return;
      if (node.matches && node.matches('.mes[data-chord-theme="nihong"]')) {
        outSet.add(node);
        return;
      }
      const ownerMes = node.closest ? node.closest('.mes[data-chord-theme="nihong"]') : null;
      if (ownerMes) {
        outSet.add(ownerMes);
        return;
      }
      if (node.querySelectorAll && node.childElementCount > 0) {
        const nested = node.querySelectorAll('.mes[data-chord-theme="nihong"]');
        for (let j = 0; j < nested.length; j++) outSet.add(nested[j]);
      }
    }

    function flushCinemaDirty() {
      _cinemaTimer = 0;
      P.__njNeonCinemaTimer = 0;
      if (!isCinemaProseOn()) {
        _cinemaPendingAfterStream = false;
        _cinemaDirtyMes.clear();
        return;
      }
      if (isAiStreaming()) {
        _cinemaPendingAfterStream = true;
        scheduleCinemaFlush(350);
        return;
      }
      if (_cinemaPendingAfterStream) {
        _cinemaPendingAfterStream = false;
        const lastMes = doc.querySelector('#chat .mes.last_mes[data-chord-theme="nihong"]');
        if (lastMes) _cinemaDirtyMes.add(lastMes);
        if (!_cinemaDirtyMes.size) {
          refreshAllNeonCinemaFloors();
          return;
        }
      }
      const batch = Array.from(_cinemaDirtyMes);
      _cinemaDirtyMes.clear();
      for (let i = 0; i < batch.length; i++) {
        const m = batch[i];
        if (m && m.isConnected !== false && m.getAttribute && m.getAttribute('data-chord-theme') === 'nihong') {
          applyCinemaToMes(m, null);
        }
      }
    }

    const _boundNeonStreamEvents = [];
    function ensureCinemaObserver() {
      if (!P._njNeonStreamEventsBound) {
        P._njNeonStreamEventsBound = true;
        try {
          const ev = typeof tavern_events !== 'undefined' ? tavern_events : {};
          if (typeof eventOn === 'function') {
            if (ev.GENERATION_STARTED) {
              const onStart = () => { _isAiStreamingFlag = true; };
              const handle = eventOn(ev.GENERATION_STARTED, onStart);
              _boundNeonStreamEvents.push({ ev: ev.GENERATION_STARTED, fn: onStart, handle });
            }
            ['GENERATION_ENDED', 'GENERATION_STOPPED', 'CHARACTER_MESSAGE_RENDERED'].forEach(k => {
              if (ev[k]) {
                const fn = () => {
                  _isAiStreamingFlag = false;
                  if (!isCinemaProseOn()) return;
                  if (_cinemaTimer) { clearTimeout(_cinemaTimer); _cinemaTimer = 0; }
                  if (P.__njNeonCinemaTimer) { clearTimeout(P.__njNeonCinemaTimer); P.__njNeonCinemaTimer = 0; }
                  _cinemaPendingAfterStream = true;
                  scheduleCinemaFlush(200);
                };
                const handle = eventOn(ev[k], fn);
                _boundNeonStreamEvents.push({ ev: ev[k], fn, handle });
              }
            });
          }
        } catch (e) {}
      }
      if (P.__njNeonCinemaObs && P.__njNeonCinemaObs !== _cinemaObs) {
        try { P.__njNeonCinemaObs.disconnect(); } catch (e) {}
        P.__njNeonCinemaObs = null;
      }
      if (_cinemaObs || typeof P.MutationObserver !== 'function') return;
      const chatRoot = doc.getElementById('chat');
      if (!chatRoot) return;
      _cinemaObs = new P.MutationObserver(muts => {
        if (!isCinemaProseOn()) return;
        if (isAiStreaming()) {
          _cinemaPendingAfterStream = true;
          if (!_cinemaTimer) scheduleCinemaFlush(350);
          return;
        }
        const now = Date.now();
        const isStreamingBurst = muts.length > 3 || (now - _cinemaLastMutAt) < 280;
        _cinemaLastMutAt = now;
        for (let i = 0; i < muts.length; i++) {
          const mut = muts[i];
          if (mut.type === 'childList' && mut.addedNodes && mut.addedNodes.length) {
            for (let k = 0; k < mut.addedNodes.length; k++) {
              collectDirtyMesFromNode(mut.addedNodes[k], _cinemaDirtyMes);
            }
          }
          const t = mut.target;
          const el = t && t.nodeType === 1 ? t : (t && t.parentElement);
          if (el && el !== chatRoot) collectDirtyMesFromNode(el, _cinemaDirtyMes);
        }
        if (!_cinemaDirtyMes.size) return;
        const delayMs = isStreamingBurst ? 220 : 160;
        scheduleCinemaFlush(delayMs);
      });
      P.__njNeonCinemaObs = _cinemaObs;
      _cinemaObs.observe(chatRoot, { childList: true, subtree: true });
    }

    host.neonCinema = {
      storageKey: CINEMA_STORAGE_KEY,
      isOn: isCinemaProseOn,
      setOn: setCinemaProseOn,
      isEnabled: isCinemaProseEnabled,
      setEnabled: setCinemaProseEnabled,
      refresh: refreshAllNeonCinemaFloors,
      applyToMes: applyCinemaToMes,
      teardownMes: teardownCinemaFromMes,
      scanQuotes: scanCinemaQuotes,
      isStandaloneDialogueText,
      isExcludedCinemaNode,
      resolveNeonTierCode,
      upgradeStrippedNeonCards,
      mountFab: mountNeonShowdownFab,
      unmountFab: unmountNeonShowdownFab,
      css: NEON_CSS
    };

    /* >>> MODULE: 03_camp_and_phone.js >>> */
    /* =====================================================================
       3. 大本营：L0~L4 五层地标 + 先锋人气总榜与声望卡（实时合并 MVU 变动）
       ===================================================================== */
    const NEON_TIERS = [
      ['L0', 'L0 穹顶天幕层', '星穹巨蛋主会场、不夜天幕控制塔、初音全息殿堂｜磁浮观光梭直达'],
      ['L1', 'L1 星穹主干层', '极光演艺大道、四宫贵宾廊、千禧录音棚、全息中庭｜高速光轨电车'],
      ['L2', 'L2 霓虹商业中层', '潮牌买手街、声浪Livehouse、主播工坊、念写观测台｜垂直玻璃电梯'],
      ['L3', 'L3 雨夜后巷层', '义体诊所、旧黑胶铺、高架维修通道、街头暗房｜货运升降梯与雨棚天桥'],
      ['L4', 'L4 地下暗巷层', '罗丹酒吧(VA-11)、暗网信号井、地下拳场盘口｜加密暗梯与检修井']
    ];

    const NEON_HOME_78 = [
      '阿狸','花火','火花','BB','初音未来','阿尔图罗','伊芙琳','黛冬优子','樋口圆香','浅仓透',
      '简·杜','露西娜·库希纳达','多佩尔','溶解莉莉丝','黑天鹅','玛奇玛','企鹅莉莉丝','丽贝卡','蕾塞','重音Teto',
      '东雪莲','莱娜','米塔','卡蜜拉','速水奏','乱破小夜丸','卡芙卡','吉尔·斯汀雷','四宫辉夜','安冬妮娜',
      '星街彗星','星见雅','椎名真由理','洛天依','流萤','牧濑红莉栖','知更鸟','翡翠','耀嘉音','超绝最可爱天使酱',
      '阿卡丽','可露凯','七草羽月','星野露比','齐藤美弥子','后藤一里','伊地知虹夏','山田凉','喜多郁代','伊地知星歌',
      '柏妮思·怀特','格蕾丝·霍华德','帕南·帕尔默','丰川祥子','若叶睦','三角初华','长崎爽世','千早爱音','射命丸文','夏洛蒂',
      '姬海棠果','桃喰绮罗莉','蛇喰梦子','德克萨斯','拉普兰德','托帕','早坂爱','井芹仁菜','河原木桃香','卡莎',
      '镜音铃','芹泽朝日','兔田佩克拉','芙宁娜','萨勒芬妮','多萝西·黑兹','帕瓦','娜塔莎'
    ];

    function hashNeonSeed(str) {
      let h = 2166136261;
      const s = String(str || '');
      for (let i = 0; i < s.length; i++) {
        h ^= s.charCodeAt(i);
        h = Math.imul(h, 16777619);
      }
      return h >>> 0;
    }

    function getDailyChartDrift(name, dayStr, pinned) {
      if (pinned || !dayStr) return 0;
      const h = hashNeonSeed(`${dayStr}::${name}`);
      return (h % 191) - 95; // [-95, +95] 每日确定性轻度冲榜波动
    }

    function buildMergedChart(neonStat, sd) {
      const deltaMap = (neonStat && neonStat['人气变动'] && typeof neonStat['人气变动'] === 'object') ? neonStat['人气变动'] : {};
      const dayStr = String(un(sd && sd['世界'] && sd['世界']['纪年日期'], '') || '').trim();
      const seen = new Set();
      const list = BASE_IDOL_CHART.map(item => {
        seen.add(item.name);
        const dRaw = Number(un(deltaMap[item.name], 0)) || 0;
        const drift = getDailyChartDrift(item.name, dayStr, item.pinned);
        const totalDelta = dRaw + drift;
        const score = Math.max(0, Math.round(item.base + totalDelta));
        return Object.assign({}, item, { delta: totalDelta, dailyDrift: drift, score });
      });
      const roster = (P.__njRoster && typeof P.__njRoster === 'object') ? P.__njRoster : {};
      const charZone = (P.__njCharZone && typeof P.__njCharZone === 'object') ? P.__njCharZone : {};
      const dynamicNames = NEON_HOME_78.slice();
      Object.keys(charZone).forEach(nm => {
        if (charZone[nm] === 'nihong' && dynamicNames.indexOf(nm) < 0) dynamicNames.push(nm);
      });
      Object.keys(deltaMap).forEach(nm => {
        if (nm && dynamicNames.indexOf(nm) < 0) dynamicNames.push(nm);
      });
      const rankScore = (r) => {
        const s = String(r || '');
        if (/十阶/.test(s)) return 3950;
        if (/九阶/.test(s)) return 3820;
        if (/八阶/.test(s)) return 3680;
        if (/七阶/.test(s)) return 3520;
        if (/六阶/.test(s)) return 3260;
        if (/五阶/.test(s)) return 2940;
        if (/四阶/.test(s)) return 2580;
        if (/三阶/.test(s)) return 2240;
        if (/二阶/.test(s)) return 1880;
        return 1520;
      };
      dynamicNames.forEach((nm, idx) => {
        if (!nm || seen.has(nm)) return;
        seen.add(nm);
        const rec = Array.isArray(roster[nm]) ? roster[nm] : null;
        const base = Math.max(800, rankScore(rec && rec[0]) - (idx % 17) * 18);
        const dRaw = Number(un(deltaMap[nm], 0)) || 0;
        const drift = getDailyChartDrift(nm, dayStr, false);
        const totalDelta = dRaw + drift;
        const score = Math.max(0, Math.round(base + totalDelta));
        const tag = rec ? `${rec[0] || '霓虹界'} · ${rec[1] || '调律'}${rec[2] ? ('/' + rec[2]) : ''}` : '极乐霓虹界在册人物';
        const note = (rec && Array.isArray(rec[5]) && rec[5][0]) ? `${rec[5][0]}｜活跃于极乐霓虹界各层街区与实境频道。` : '极乐霓虹界常驻话题人物，可在全息频道互动或发起跨界连麦。';
        list.push({ name: nm, base, tag, note, chip: rec && rec[1] ? `${rec[1]}相 · 本区活跃` : '本区在册', delta: totalDelta, dailyDrift: drift, score });
      });
      const pinned = list.filter(x => x.pinned);
      const rest = list.filter(x => !x.pinned).sort((a, b) => b.score - a.score);
      return pinned.concat(rest);
    }

    function renderNeonCampSection(ctx) {
      const sd = ctx.sd || {};
      const rz = (sd['区域机制'] && sd['区域机制']['极乐霓虹界']) || {};
      const rep = clamp(readNeon(rz, '当前声望', '主角声望', 0), 0, 10000);
      const exp = clamp(readNeon(rz, '当前曝光度', '曝光度', 0), 0, 100);
      const focus = String(rz['当期焦点'] || '').trim();
      const tierInfo = resolveRepTier(rep);
      const merged = buildMergedChart(rz, sd);
      const top5 = merged.slice(0, 6);
      const rest = merged.slice(6);
      const expHint = exp >= 75 ? '热搜临界 · 狗仔与财阀紧盯' : (exp >= 40 ? '商单红利 · 街区话题活跃' : '低调潜行 · 暗巷安全期');

      const renderRow = (it, rank) => {
        const rkStr = String(rank).padStart(2, '0');
        const dHtml = it.delta > 0
          ? `<span class="nj-neon-up">▲ +${it.delta}</span>`
          : (it.delta < 0 ? `<span class="nj-neon-dn-num">▼ ${it.delta}</span>` : '<span style="opacity:.5;font-size:10px">—</span>');
        const pkText = it.legend
          ? `向七阶传奇「${it.name}」递交特别纪念舞台合作邀约。`
          : `向「${it.name}」发起极乐霓虹界演艺连麦 PK 切磋！`;
        const btnLabel = it.legend ? '特别邀约' : '发起PK';
        if (it.legend) {
          return `<div class="nj-neon-miku"><details class="nj-neon-det" style="background:transparent;margin:0"><summary class="nj-neon-miku-in">` +
            `<span style="min-width:0;display:inline-flex;align-items:center;flex-wrap:wrap;gap:4px"><b style="color:#00F5D4;font-style:italic;margin-right:2px">${rkStr}</b><b>${esc(it.name)}</b><span style="font-size:9px;background:#F7F7F5;color:#08090C;padding:1px 5px;font-weight:900">七阶·传奇守门</span><span style="font-size:9px;border:1px solid #00F5D4;color:#00F5D4;padding:1px 5px">LEGEND // BB SYNC</span></span>` +
            `<span style="display:inline-flex;align-items:center;gap:6px;flex-shrink:0;margin-left:auto">${dHtml}<b style="color:#00F5D4;font-family:monospace">${it.score.toLocaleString()}</b><button type="button" class="nj-neon-pkbtn" style="background:#F7F7F5;color:#08090C;border-color:#F7F7F5" data-nj="neon-pk" data-tag="${esc(pkText)}" data-k="${esc(it.name)}">${btnLabel}</button></span>` +
          `</summary><div class="nj-neon-det-bd"><span><b>殿堂履历</b>：${esc(it.note)}</span><span style="color:#00F5D4;border:1px solid rgba(0,245,212,.45);padding:1px 6px;font-size:9.5px">${esc(it.chip)}</span></div></details></div>`;
        }
        return `<details class="nj-neon-det"><summary>` +
          `<span style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap"><b style="color:#8A91A2;font-style:italic;margin-right:6px">${rkStr}</b><b>${esc(it.name)}</b> <span style="font-size:10.5px;color:#8A91A2">${esc(it.tag)}</span></span>` +
          `<span style="display:inline-flex;align-items:center;gap:6px;flex-shrink:0">${dHtml}<b style="font-family:monospace">${it.score.toLocaleString()}</b><button type="button" class="nj-neon-pkbtn" data-nj="neon-pk" data-tag="${esc(pkText)}" data-k="${esc(it.name)}">${btnLabel}</button></span>` +
        `</summary><div class="nj-neon-det-bd"><span><b>选手档案</b>：${esc(it.note)}</span><span style="color:#00F5D4;border:1px solid rgba(0,245,212,.45);padding:1px 6px;font-size:9.5px">${esc(it.chip)}</span></div></details>`;
      };

      const alley = (rz['暗巷'] && typeof rz['暗巷'] === 'object') ? rz['暗巷'] : {};
      const alleyRisk = clamp(un(alley['追查风险'], 0), 0, 100);
      const alleyState = String(un(alley['状态'], '无') || '无').trim();
      const alleyFocus = String(un(alley['焦点'], '') || '').trim();
      const alleyWarnHtml = alleyRisk >= 60
        ? `<details class="nj-neon-alley-warn"><summary style="cursor:pointer;font-weight:800;list-style:none">⚠ 暗巷灰度追查警报：追查风险 ${alleyRisk}/100（${alleyRisk >= 85 ? '爆雷塌房临界' : '特异四科/财阀风声紧'}）· 点击展开</summary>` +
          `<div style="margin-top:5px;font-size:10.5px;line-height:1.5;opacity:.92">当前暗巷态：<b>${esc(alleyState)}</b>${alleyFocus ? (' · 焦点：' + esc(alleyFocus)) : ''}。建议打开小手机「霓虹演艺通 → 暗网黑市」雇黑客抹痕压低追查风险，避免 ≥85 跨线引爆表频塌房。</div></details>`
        : '';

      return `<div class="nj-neon-camp-darkbox" style="background:#0C1018;color:#EEF2F7;border:1px solid rgba(0,245,212,.28);border-radius:8px;padding:10px">` +
        alleyWarnHtml + `<div class="nj-neon-camp-card">` +
        `<div class="nj-neon-camp-top">` +
          `<div><div style="font-size:11px;color:#8A91A2;letter-spacing:.08em">NEON-09 // 霓虹声望与演艺总榜</div><div class="nj-neon-camp-rep">${rep.toLocaleString()} <span style="font-size:11px;font-style:normal;color:#8A91A2">/ 10,000</span></div></div>` +
          `<div style="text-align:right"><div style="font-size:12.5px;font-weight:900">${esc(tierInfo.cur.name)} <span style="color:#FF176B;font-family:monospace;font-size:10.5px">${tierInfo.cur.code}</span></div>` +
          `<div style="font-size:10.5px;color:#8A91A2">${tierInfo.next ? ('距下一档 -' + (tierInfo.next.min - rep).toLocaleString()) : '已登霓虹现象之巅'}</div></div>` +
        `</div>` +
        `<div class="nj-neon-camp-tiers">${REP_TIERS.map((t, i) => `<div class="nj-neon-camp-t ${i < tierInfo.idx ? 'pass' : (i === tierInfo.idx ? 'now' : '')}">${esc(t.short)}</div>`).join('')}</div>` +
        `<div class="nj-neon-camp-exp">` +
          `<div style="display:flex;justify-content:space-between;font-size:10.5px;font-family:monospace"><span>EXPOSURE // 曝光度双面刃</span><span style="color:#FFB020">${exp}% · ${expHint}</span></div>` +
          `<div class="nj-neon-exp-bar"><span class="nj-neon-exp-nd" style="left:${exp}%"></span></div>` +
          `<div class="nj-neon-exp-scale"><span>0% 低调</span><span>40% 商单</span><span>75% 临界</span><span>100%</span></div>` +
        `</div>` +
        (focus ? `<div style="margin:6px 0;padding:4px 8px;border-left:2px solid #FF176B;background:rgba(255,23,107,.08);font-size:11px;color:#E6E9EE"><b style="color:#FF176B">当期焦点</b>：${esc(focus)}</div>` : '') +
        `<div>${top5.map((it, idx) => renderRow(it, idx + 1)).join('')}</div>` +
        `<details style="margin-top:6px"><summary style="cursor:pointer;font-size:11px;color:#00F5D4;padding:4px 2px">展开完整 ${merged.length} 人极乐霓虹演艺总榜（余 ${rest.length} 位）</summary><div style="margin-top:5px">${rest.map((it, idx) => renderRow(it, idx + 7)).join('')}</div></details>` +
      `</div></div>`;
    }

    /* =====================================================================
       3B. 极乐霓虹界统一读写助手：乐队 / 演艺 / 小游戏.霓虹演艺台（对齐 X1 契约）
       ===================================================================== */
    const BAND_ROLES = ['主唱', '主音吉他', '贝斯', '鼓手', '键盘合成器', '客座/DJ'];
    const REHEARSAL_MODES = [
      { key: 'regular',     label: '🎵 常规合练',       hint: '排练+10 默契+5 裂痕+2', dRe: 10, dSy: 5, dRf: 2,   isSoothe: false },
      { key: 'sprint',      label: '⚡ 魔鬼冲刺',       hint: '排练+16 默契+2 裂痕+10', dRe: 16, dSy: 2, dRf: 10, isSoothe: false },
      { key: 'camp_soothe', label: '🏕 零场租合宿疏导', hint: '0🪙 默契+8 裂痕-15',    dRe: 0,  dSy: 8, dRf: -15, isSoothe: true  }
    ];
    const REHEARSAL_FOCUSES = [
      { key: '主唱爆音', label: '主唱爆音', hint: '排练+8 默契+2 裂痕+2', dRe: 8, dSy: 2, dRf: 2 },
      { key: '节奏紧咬', label: '节奏紧咬', hint: '排练+10 裂痕+4',       dRe: 10, dSy: 0, dRf: 4 },
      { key: '舞台互动', label: '舞台互动', hint: '排练+6 默契+6',        dRe: 6, dSy: 6, dRf: 0 },
      { key: '编曲磨合', label: '编曲磨合', hint: '排练+5 默契+8 裂痕-3', dRe: 5, dSy: 8, dRf: -3 },
      { key: '情绪疏导', label: '情绪疏导', hint: '默契+6 裂痕-12',       dRe: 0, dSy: 6, dRf: -12 }
    ];
    const PR_STRATEGIES = [
      {
        id: 'apology',  title: '🎤 真诚直播致歉', cost: 0,
        dOp: -18, dRep: 0, dExp: -4, dRf: -4, dRe: 0, dropTrend: false,
        desc: '免费 · 舆情-18 / 裂痕-4 · 低风险稳盘',
        prompt: '在极乐霓虹界表频开播真诚致歉并公开回应当前热搜争议，力求稳住路人缘与粉丝基本盘。'
      },
      {
        id: 'meme',     title: '🔥 反手造梗买热搜', cost: 300,
        dOp: -22, dRep: 40, dExp: 8, dRf: 0, dRe: 0, dropTrend: false,
        desc: '300🪙 · 舆情-22 / 声望+40 / 曝光+8',
        prompt: '斥资 300 弦币在极乐霓虹界全息社交网反手自黑造梗并推流买热搜，赌一把黑红翻盘！'
      },
      {
        id: 'suppress', title: '🧹 紧急撤热搜公关', cost: 400,
        dOp: -35, dRep: 0, dExp: -10, dRf: 0, dRe: 0, dropTrend: true,
        desc: '400🪙 · 舆情-35 / 直撤1条热搜 / 曝光-10',
        prompt: '斥资 400 弦币打通极乐霓虹界平台通道紧急撤下负面热搜词条，迅速降温止损。'
      },
      {
        id: 'legal',    title: '🛡 律师函冷处理', cost: 200,
        dOp: -25, dRep: 10, dExp: -5, dRf: 0, dRe: 0, dropTrend: false,
        desc: '200🪙 · 舆情-25 / 声望+10 · 控评压节奏',
        prompt: '花费 200 弦币发布极乐霓虹界演艺事务所正式律师函并冷处理节奏，强势控评压下争议。'
      },
      {
        id: 'newstage', title: '🎭 借势官宣新舞台', cost: 150,
        dOp: -20, dRep: 15, dExp: 6, dRf: 0, dRe: 4, dropTrend: false,
        desc: '150🪙 · 舆情-20 / 声望+15 / 排练+4',
        prompt: '花费 150 弦币投放宣发借势官宣 Livehouse 特别同台竞演舞台，用硬实力现场演出把舆论焦点拉回舞台！'
      }
    ];
    const NEON_SIGN_COST = 500;
    const NEON_GIFT_COST = 100;
    const NEON_GIFT_TIERS = [
      { key: 'light',  label: '霓虹灯牌', cost: 100,  pop: 25,  tag: '100🪙 · 人气+25' },
      { key: 'rocket', label: '全息火箭', cost: 500,  pop: 140, tag: '500🪙 · 人气+140' },
      { key: 'dome',   label: '巨蛋礼花', cost: 1500, pop: 460, tag: '1500🪙 · 人气+460' }
    ];
    const NEON_DISPATCH_TYPES = [
      { key: '商单', label: '商单', coinMult: 1.4, repAdd: 20, opDelta: 0,   hint: '跨日弦币×1.4' },
      { key: '助演', label: '助演', coinMult: 1.0, repAdd: 38, opDelta: 0,   hint: '跨日声望+38' },
      { key: '控评', label: '控评', coinMult: 0.9, repAdd: 15, opDelta: -10, hint: '跨日舆情-10' }
    ];
    const BAND_VENUES = [
      { lv: 0, name: 'L3 地下Livehouse', cost: 0,    mult: 1.0,  repBonus: 0,    desc: '基础场馆 · 票房×1.0' },
      { lv: 1, name: 'L2 霓虹演艺厅',     cost: 600,  mult: 1.45, repBonus: 0.15, desc: '租 L2 场馆 · 票房×1.45 / 声望+15%' },
      { lv: 2, name: 'L1 穹顶全息馆',     cost: 1500, mult: 2.1,  repBonus: 0.30, desc: '租 L1 场馆 · 票房×2.1 / 声望+30%' }
    ];
    const BAND_GEARS = [
      { lv: 0, name: '二手排练音箱',     cost: 0,    reBonus: 0, heatPct: 0,  desc: '基础器材' },
      { lv: 1, name: '专业监听效果器',   cost: 400,  reBonus: 2, heatPct: 10, desc: '排练+2 / 对邦热度+10%' },
      { lv: 2, name: '全息投影舞美阵列', cost: 900,  reBonus: 4, heatPct: 20, desc: '排练+4 / 对邦热度+20%' },
      { lv: 3, name: '星穹直拍声场系统', cost: 1800, reBonus: 6, heatPct: 30, desc: '排练+6 / 对邦热度+30%' }
    ];
    const ARTIST_PASSIVES = [
      { key: 'coin', label: '商单弦币+20%', desc: '跨日商单弦币收益 +20%' },
      { key: 'pr',   label: '公关降裂痕',   desc: '公关选策额外降乐队裂痕 -6' },
      { key: 'pk',   label: 'PK热度+15%',   desc: '同台对邦/PK 热度增益 +15%' }
    ];
    const TIER_BREAK_THRESHOLDS = [200, 1000, 4000, 8000];
    const DARKWEB_POST_COST = 300;
    const HACKER_WIPE_COST = 350;
    const HACKER_WIPE_DROP = 25;
    const DARKWEB_BOUNTIES = [
      { id: 'dw_tap',   title: '【暗网悬赏】截获L1买手会水军跳板清单', reward: '650🪙 / 声望+35', risk: 10, desc: '潜入 L2 商业中层中继站拷贝对家水军投放账本，交货后可压制表频负面热搜。', prompt: '在暗网接下「截获L1买手会水军跳板清单」悬赏单，准备循着暗巷情报网摸清跳板位置。' },
      { id: 'dw_escort',title: '【暗网悬赏】L4黑拍绝版母带护送交接',   reward: '800🪙 / 筹码+150', risk: 12, desc: '将一盘未署名地下母带安全送抵 L4 罗丹暗巷交接点，途中需防尾随黑吃黑。', prompt: '在暗网接下「L4黑拍绝版母带护送交接」悬赏单，按加密坐标前往 L4 暗巷验货交接。' },
      { id: 'dw_probe', title: '【暗网悬赏】核验地下斗场异常赔率盘口', reward: '550🪙 / 筹码+200', risk: 8,  desc: '调查地下斗场今夜反常赔率背后的庄家动向，带回一手风声即可结账。', prompt: '在暗网接下「核验地下斗场异常赔率盘口」悬赏单，前往地下斗场暗中查探庄家底细。' },
      { id: 'dw_fix',   title: '【暗网悬赏】替独立乐队追回被扣演出定金', reward: '500🪙 / 声望+40', risk: 6,  desc: 'L3 演出中介恶意卷款跑路，协助乐手追回定金并稳住地下圈口碑。', prompt: '在暗网接下「替独立乐队追回被扣演出定金」悬赏单，动身前往 L3 雨夜后巷追查黑中介。' }
    ];
    const BLACKMARKET_SHELF = [
      { id: 'bm_oc_spine',  kind: 'cyber', tag: '义体超频', affix: 'cyber_overclock_core', name: '神经超频脊柱插件 Mk.I',  cost: 650,  risk: 8,  itemTag: '义体超频·神经加速', desc: '战盘可启用义体超频爆发（写入背包/义体库，过热需散热）' },
      { id: 'bm_cool_sink', kind: 'cyber', tag: '散热模组', affix: 'cyber_coolant_vent',   name: '液氮微循环散热模组',     cost: 480,  risk: 5,  itemTag: '散热模组·降热防过载', desc: '降低义体超频热负荷并缓释过热反噬（写入背包/义体库）' },
      { id: 'bm_oc_amp',    kind: 'cyber', tag: '义体超频', affix: 'cyber_amp_spine',      name: '声纹谐振超频增幅器',     cost: 780,  risk: 10, itemTag: '义体超频·音浪穿透', desc: '强化音浪与霓虹传导输出，兼容舞台与暗巷实打' },
      { id: 'bm_cool_gel',  kind: 'cyber', tag: '散热模组', affix: 'cyber_coolant_vent',   name: '石墨烯神经降噪贴片×3',   cost: 320,  risk: 3,  itemTag: '散热模组·神经降噪', desc: '战时快速降温与稳态止损消耗品（写入背包/义体库）' },
      { id: 'bm_dirt_raw',  kind: 'dirt',  tag: '公关反杀', name: '对家买黑稿原始聊天录屏', cost: 420,  risk: 7,  dOp: -28, dRep: 20, desc: '直降演艺舆情 -28 并回推危机状态，公关反杀利器' },
      { id: 'bm_dirt_cam',  kind: 'dirt',  tag: '公关反杀', name: '狗仔未剪辑直拍母盘',     cost: 350,  risk: 5,  dOp: -22, dRep: 15, desc: '直降演艺舆情 -22 并还原现场真相，稳住路人盘' },
      { id: 'bm_dirt_bot',  kind: 'dirt',  tag: '公关反杀', name: '水军机房实名溯源包',     cost: 560,  risk: 9,  dOp: -36, dRep: 30, desc: '直降演艺舆情 -36 并加声望 +30，直接反将一军' },
      { id: 'bm_pass_vip',  kind: 'intel', tag: '暗巷通行', name: 'L4 闭门暗拍加密请柬',    cost: 300,  risk: 6,  focus: '持加密请柬入场L4闭门暗拍', desc: '写入背包并更新暗巷焦点，免验资直入高层暗拍' },
      { id: 'bm_oc_eye',    kind: 'cyber', tag: '义体超频', affix: 'cyber_overclock_core', name: '毫秒级微表情义眼滤镜',   cost: 620,  risk: 8,  itemTag: '义体超频·识破微表情', desc: '兼具战盘暴击瞄准与赌桌识破出千辅助（写入背包）' },
      { id: 'bm_clean_id',  kind: 'intel', tag: '抹痕通道', name: '一次性中继匿名芯片',     cost: 260,  risk: -12, focus: '启用匿名中继芯片规避盯梢', desc: '直降追查风险 -12，适合高曝光潜入 L4 暗巷前备货' }
    ];

    function addNeonBackpackItem(sd, itemName, itemDesc) {
      if (!sd || typeof sd !== 'object' || !itemName) return;
      if (!sd['背包'] || typeof sd['背包'] !== 'object' || Array.isArray(sd['背包'])) sd['背包'] = {};
      const prev = sd['背包'][itemName];
      const desc = String(itemDesc || '极乐黑市购入').trim();
      if (prev && typeof prev === 'object' && !Array.isArray(prev)) {
        const prevQty = Math.max(0, Math.round(Number(prev['数量']) || 0));
        sd['背包'][itemName] = Object.assign({}, prev, {
          '数量': prevQty + 1,
          '效果': desc || prev['效果'] || '极乐黑市购入'
        });
      } else {
        sd['背包'][itemName] = {
          '类别': '道具',
          '数量': 1,
          '品质': '紫',
          '效果': desc,
          '部位': '',
          '装备者': '',
          '校准': ''
        };
      }
    }

    function getPlayerCoins(sd) {
      return Math.max(0, Math.round(Number(un(sd && sd['主角'] && sd['主角']['弦币'], 0)) || 0));
    }

    function spendPlayerCoins(sd, cost) {
      const c = Math.max(0, Math.round(Number(cost) || 0));
      if (c === 0) return true;
      if (!sd || typeof sd !== 'object') return false;
      const cur = getPlayerCoins(sd);
      if (cur < c) return false;
      if (!sd['主角'] || typeof sd['主角'] !== 'object') sd['主角'] = {};
      sd['主角']['弦币'] = cur - c;
      return true;
    }

    function addPlayerCoins(sd, delta) {
      const d = Math.round(Number(delta) || 0);
      if (!sd || typeof sd !== 'object' || d === 0) return;
      if (!sd['主角'] || typeof sd['主角'] !== 'object') sd['主角'] = {};
      sd['主角']['弦币'] = Math.max(0, getPlayerCoins(sd) + d);
    }

    function getNeonGameDay(sd) {
      return String(un(sd && sd['世界'] && sd['世界']['纪年日期'], '') || '').trim();
    }

    function getNeonTimeSlot(sd) {
      const day = getNeonGameDay(sd) || 'D0';
      const seg = String(un(sd && sd['世界'] && sd['世界']['时间段'], '') || '').trim() || '默认时段';
      return `${day}|${seg}`;
    }

    function getArtistPassive(name) {
      const idx = hashNeonSeed('passive::' + String(name || '')) % ARTIST_PASSIVES.length;
      return ARTIST_PASSIVES[idx];
    }

    function getActiveSignedPassives(sd) {
      const rz = (sd && sd['区域机制'] && sd['区域机制']['极乐霓虹界']) || {};
      const agency = (rz['演艺'] && typeof rz['演艺'] === 'object') ? rz['演艺'] : {};
      const signed = Array.isArray(agency['签约']) ? agency['签约'].filter(Boolean).slice(0, 3) : [];
      const counts = { coin: 0, pr: 0, pk: 0 };
      signed.forEach(nm => {
        const p = getArtistPassive(nm);
        counts[p.key] = (counts[p.key] || 0) + 1;
      });
      return { signed, counts };
    }

    function getNeonPkMultiplier(streak, pkPassiveCount) {
      const st = clamp(streak, 0, 99);
      const streakBonus = Math.min(0.6, st * 0.15);
      const passiveBonus = Math.min(0.45, Math.max(0, Number(pkPassiveCount) || 0) * 0.15);
      return Number((1 + streakBonus + passiveBonus).toFixed(2));
    }

    function deriveCrisisFromOpinion(opinion, curCrisis, allowDowngrade) {
      const op = clamp(opinion, 0, 100);
      const cur = String(curCrisis || '无').trim() || '无';
      if (op >= 80) return '塌房';
      if (op >= 50) return cur === '塌房' && !allowDowngrade ? '塌房' : '公关中';
      if (allowDowngrade) return '无';
      return cur;
    }

    function updateBandIcebreak(band) {
      if (!band || typeof band !== 'object') return false;
      if (!band['档案'] || typeof band['档案'] !== 'object') band['档案'] = { '成员': [] };
      const rf = clamp(un(band['裂痕'], 0), 0, 100);
      let changed = false;
      if (rf >= 50 && !band['档案']['高裂痕标记']) {
        band['档案']['高裂痕标记'] = true;
        changed = true;
      }
      if (band['档案']['高裂痕标记'] && rf <= 30) {
        if (!band['破冰蓄势']) {
          band['破冰蓄势'] = true;
          changed = true;
        }
        band['档案']['高裂痕标记'] = false;
      }
      return changed;
    }

    function buildDispatchNoticeText(agency) {
      const signed = Array.isArray(agency && agency['签约']) ? agency['签约'].filter(Boolean).slice(0, 3) : [];
      const contracts = (agency && agency['档案'] && agency['档案']['经纪约'] && typeof agency['档案']['经纪约'] === 'object')
        ? agency['档案']['经纪约'] : {};
      const parts = signed.map(nm => {
        const tp = String(contracts[nm] || '商单').trim();
        return `${nm}:${tp}`;
      });
      return parts.join('/').slice(0, 36);
    }

    function settleNeonDividends(sd, curDay) {
      const nodes = ensureNeonPlayNodes(sd);
      if (!nodes || !curDay) return null;
      const { nz, agency } = nodes;
      const signed = Array.isArray(agency['签约']) ? agency['签约'].filter(Boolean).slice(0, 3) : [];
      if (!signed.length) return null;
      const contracts = (agency['档案']['经纪约'] && typeof agency['档案']['经纪约'] === 'object') ? agency['档案']['经纪约'] : {};
      const { counts } = getActiveSignedPassives(sd);
      const passiveCoinMult = 1 + 0.2 * (counts.coin || 0);
      let rawCoins = 0;
      let rawRep = 0;
      let opDrop = 0;
      signed.forEach(nm => {
        const tp = String(contracts[nm] || '商单').trim();
        const spec = NEON_DISPATCH_TYPES.find(d => d.key === tp) || NEON_DISPATCH_TYPES[0];
        rawCoins += 160 * spec.coinMult;
        rawRep += spec.repAdd;
        opDrop += spec.opDelta;
      });
      const totalCoins = Math.min(960, Math.round(rawCoins * passiveCoinMult));
      const totalRep = Math.min(115, Math.round(rawRep));
      addPlayerCoins(sd, totalCoins);
      const nextRep = clamp(readNeon(nz, '当前声望', '主角声望', 0) + totalRep, 0, 10000);
      nz['当前声望'] = nextRep;
      nz['当前段位'] = resolveRepTier(nextRep).cur.name;
      if (opDrop < 0) {
        safeSyncNeonOpinionCrisis(sd, opDrop);
      }
      agency['档案']['上次结算日'] = curDay;
      const summary = `${curDay} 签约${signed.length}人通告结算：+${totalCoins}弦币 / +${totalRep}声望` +
        (opDrop < 0 ? ` / 舆情${opDrop}` : '') +
        (counts.coin ? `（含商单+${counts.coin * 20}%被动）` : '');
      agency['档案']['上次结算摘要'] = summary;
      return { totalCoins, totalRep, opDrop, summary };
    }

    function buildNeonChallengeInvite(sd, rz) {
      const rep = clamp(readNeon(rz, '当前声望', '主角声望', 0), 0, 10000);
      const dayStr = getNeonGameDay(sd) || '今日';
      const merged = buildMergedChart(rz, sd).filter(x => !x.pinned);
      const nearTh = TIER_BREAK_THRESHOLDS.find(th => rep <= th && (th - rep) <= 250);
      const pickPool = merged.length ? merged : BASE_IDOL_CHART.slice(1);
      const rivalIdx = hashNeonSeed(`rival::${dayStr}::${nearTh || 'daily'}`) % Math.min(12, pickPool.length || 1);
      const rival = pickPool[rivalIdx] || { name: '丰川祥子', score: 2600 };
      const tasks = (sd && sd['任务'] && typeof sd['任务'] === 'object') ? sd['任务'] : {};

      if (nearTh) {
        const tierObj = REP_TIERS.find(t => t.min === nearTh) || resolveRepTier(nearTh).cur;
        const title = `【破层战书】冲刺${tierObj.name}(${nearTh})·迎战${rival.name}`;
        const existing = tasks[title];
        const accepted = !!(existing && String(un(existing['状态'], '')) === '进行中');
        return {
          isTierBreak: true,
          threshold: nearTh,
          rival: rival.name,
          title,
          accepted,
          badgeText: `破层临界 · 距 ${tierObj.name} 仅差 ${Math.max(0, nearTh - rep)} 声望`,
          desc: `声望已逼近 ${nearTh} 门槛，对手「${rival.name}」递来 Livehouse 破层同台战书；获胜即可一举冲破「${tierObj.name}」段位并推进霓虹总选与巨蛋踢馆线！`,
          prompt: `接下「${rival.name}」递来的【霓虹总选·巨蛋踢馆】破层踢馆战书，准备在 Livehouse 舞台正面对邦冲刺「${tierObj.name}」（${nearTh} 声望门槛）！`
        };
      }
      const title = `【踢馆战书】Livehouse同台迎战${rival.name}`;
      const existing = tasks[title];
      const accepted = !!(existing && String(un(existing['状态'], '')) === '进行中');
      return {
        isTierBreak: false,
        threshold: 0,
        rival: rival.name,
        title,
        accepted,
        badgeText: `每日踢馆邀约 · 榜上对手 ${rival.name} (${rival.score})`,
        desc: `活跃榜首对手「${rival.name}」向你的乐队发起 Livehouse 踢馆战书，同台对邦获胜可赢取高额票房弦币与霓虹总选声望。`,
        prompt: `接下榜上对手「${rival.name}」的【霓虹总选·巨蛋踢馆】Livehouse 踢馆战书，约定今晚同台对邦一决高下！`
      };
    }

    let _statCacheVal = null;
    let _statCacheAt = 0;
    const STAT_CACHE_TTL_MS = 250;
    function invalidateNeonStatCache() {
      _statCacheVal = null;
      _statCacheAt = 0;
    }

    function readLatestStat(forceFresh) {
      const now = Date.now();
      if (!forceFresh && _statCacheVal && (now - _statCacheAt) < STAT_CACHE_TTL_MS) {
        return _statCacheVal;
      }
      try {
        if (typeof getVariables === 'function') {
          const v = getVariables({ type: 'message', message_id: 'latest' });
          if (v && v.stat_data) {
            _statCacheVal = v.stat_data;
            _statCacheAt = now;
            return _statCacheVal;
          }
        }
        const M = typeof Mvu !== 'undefined' ? Mvu : P.Mvu;
        if (M && typeof M.getMvuData === 'function') {
          const d = M.getMvuData({ type: 'message', message_id: 'latest' });
          if (d && d.stat_data) {
            _statCacheVal = d.stat_data;
            _statCacheAt = now;
            return _statCacheVal;
          }
        }
      } catch (e) {}
      return {};
    }

    function writeNeonStat(mutator) {
      invalidateNeonStatCache();
      const mvuBus = (P.ChordHost && P.ChordHost.mvu && typeof P.ChordHost.mvu.commit === 'function')
        ? P.ChordHost.mvu
        : (host && host.mvu && typeof host.mvu.commit === 'function' ? host.mvu : null);
      if (mvuBus) {
        try {
          const probeSd = readLatestStat(true);
          if (!probeSd || typeof probeSd !== 'object') return false;
          const dry = JSON.parse(JSON.stringify(probeSd));
          if (mutator(dry) === false) return false;
          mvuBus.commit(sd => {
            if (!sd || typeof sd !== 'object') return false;
            return mutator(sd);
          }, 'neon');
          invalidateNeonStatCache();
          return true;
        } catch (e) {}
      }
      const M = typeof Mvu !== 'undefined' ? Mvu : P.Mvu;
      let raw = null;
      try {
        if (M && typeof M.getMvuData === 'function') raw = M.getMvuData({ type: 'message', message_id: 'latest' });
        if (!raw && typeof getVariables === 'function') raw = getVariables({ type: 'message', message_id: 'latest' });
      } catch (e) {}
      if (!raw || !raw.stat_data) return false;
      const next = JSON.parse(JSON.stringify(raw));
      if (mutator(next.stat_data) === false) return false;
      try {
        if (M && typeof M.replaceMvuData === 'function') {
          M.replaceMvuData(next, { type: 'message', message_id: 'latest' });
          invalidateNeonStatCache();
          return true;
        }
        if (typeof replaceVariables === 'function') {
          replaceVariables(next, { type: 'message', message_id: 'latest' });
          invalidateNeonStatCache();
          return true;
        }
      } catch (e) {}
      return false;
    }

    function ensureNeonPlayNodes(sd) {
      if (!sd || typeof sd !== 'object') return null;
      if (!sd['区域机制'] || typeof sd['区域机制'] !== 'object') sd['区域机制'] = {};
      if (!sd['区域机制']['极乐霓虹界'] || typeof sd['区域机制']['极乐霓虹界'] !== 'object') {
        sd['区域机制']['极乐霓虹界'] = {};
      }
      const nz = sd['区域机制']['极乐霓虹界'];
      migrateNeonAliases(nz);

      if (!nz['乐队'] || typeof nz['乐队'] !== 'object') {
        nz['乐队'] = {
          '队名': '霓虹无名乐队', '状态': '空闲',
          '排练度': 0, '默契': 30, '裂痕': 0,
          '重心': '', '破冰蓄势': false,
          '档案': { '成员': [], '角色映射': {}, '当前曲目': {} }
        };
      }
      if (nz['乐队']['破冰蓄势'] === undefined) nz['乐队']['破冰蓄势'] = false;
      if (nz['乐队']['重心'] === undefined) nz['乐队']['重心'] = '';
      if (!nz['乐队']['档案'] || typeof nz['乐队']['档案'] !== 'object') {
        nz['乐队']['档案'] = { '成员': [], '角色映射': {}, '当前曲目': {}, '备注': String(nz['乐队']['档案'] || '') };
      }
      if (!Array.isArray(nz['乐队']['档案']['成员'])) nz['乐队']['档案']['成员'] = [];
      if (!nz['乐队']['档案']['角色映射'] || typeof nz['乐队']['档案']['角色映射'] !== 'object') {
        nz['乐队']['档案']['角色映射'] = {};
      }
      if (!nz['乐队']['档案']['当前曲目'] || typeof nz['乐队']['档案']['当前曲目'] !== 'object') {
        nz['乐队']['档案']['当前曲目'] = {};
      }

      if (!nz['演艺'] || typeof nz['演艺'] !== 'object') {
        nz['演艺'] = {
          '危机': '无', '舆情': 0, '签约': [], '通告': '', 'PK连胜': 0,
          '档案': { '经纪约': {}, '公关流水': [], '打赏流水': [] }
        };
      }
      if (nz['演艺']['危机'] === undefined) nz['演艺']['危机'] = '无';
      if (nz['演艺']['舆情'] === undefined) nz['演艺']['舆情'] = 0;
      if (!Array.isArray(nz['演艺']['签约'])) nz['演艺']['签约'] = [];
      if (nz['演艺']['通告'] === undefined) nz['演艺']['通告'] = '';
      if (nz['演艺']['PK连胜'] === undefined) nz['演艺']['PK连胜'] = 0;
      if (!nz['演艺']['档案'] || typeof nz['演艺']['档案'] !== 'object') nz['演艺']['档案'] = {};
      if (!nz['演艺']['档案']['经纪约'] || typeof nz['演艺']['档案']['经纪约'] !== 'object') {
        nz['演艺']['档案']['经纪约'] = {};
      }
      if (!Array.isArray(nz['演艺']['档案']['公关流水'])) nz['演艺']['档案']['公关流水'] = [];
      if (!Array.isArray(nz['演艺']['档案']['打赏流水'])) nz['演艺']['档案']['打赏流水'] = [];

      if (!nz['暗巷'] || typeof nz['暗巷'] !== 'object') {
        nz['暗巷'] = {
          '状态': '无', '筹码': 0, '追查风险': 0, '焦点': '',
          '档案': { '悬赏记录': [], '黑市已购': [], '义体库': [], '流水': [] }
        };
      }
      if (nz['暗巷']['状态'] === undefined) nz['暗巷']['状态'] = '无';
      if (nz['暗巷']['筹码'] === undefined) nz['暗巷']['筹码'] = 0;
      if (nz['暗巷']['追查风险'] === undefined) nz['暗巷']['追查风险'] = 0;
      if (nz['暗巷']['焦点'] === undefined) nz['暗巷']['焦点'] = '';
      if (!nz['暗巷']['档案'] || typeof nz['暗巷']['档案'] !== 'object') nz['暗巷']['档案'] = {};
      if (!Array.isArray(nz['暗巷']['档案']['悬赏记录'])) nz['暗巷']['档案']['悬赏记录'] = [];
      if (!Array.isArray(nz['暗巷']['档案']['黑市已购'])) nz['暗巷']['档案']['黑市已购'] = [];
      if (!Array.isArray(nz['暗巷']['档案']['义体库'])) nz['暗巷']['档案']['义体库'] = [];
      if (!Array.isArray(nz['暗巷']['档案']['流水'])) nz['暗巷']['档案']['流水'] = [];
      if (!Array.isArray(nz['暗巷']['档案']['黑料库'])) nz['暗巷']['档案']['黑料库'] = [];

      if (!sd['小游戏'] || typeof sd['小游戏'] !== 'object') sd['小游戏'] = {};
      if (!sd['小游戏']['霓虹演艺台'] || typeof sd['小游戏']['霓虹演艺台'] !== 'object') {
        sd['小游戏']['霓虹演艺台'] = { '摘要': '', '档案': {} };
      }
      return { nz, band: nz['乐队'], agency: nz['演艺'], alley: nz['暗巷'], desk: sd['小游戏']['霓虹演艺台'] };
    }

    function parseBandMemberEntry(entry) {
      if (typeof entry === 'string') {
        const nm = entry.trim();
        return nm ? { name: nm, role: '' } : null;
      }
      if (entry && typeof entry === 'object') {
        const nm = String(un(entry['名'], '') || un(entry['姓名'], '') || un(entry.name, '') || un(entry['角色'], '') || '').trim();
        const role = String(un(entry['司职'], '') || un(entry['分工'], '') || un(entry.role, '') || '').trim();
        return nm ? { name: nm, role } : null;
      }
      return null;
    }

    function getBandMembers(band) {
      const arc = band && band['档案'];
      if (!arc || typeof arc !== 'object' || !Array.isArray(arc['成员'])) return [];
      const seen = Object.create(null);
      const out = [];
      let roleMap = (arc['角色映射'] && typeof arc['角色映射'] === 'object') ? arc['角色映射'] : null;
      for (let i = 0; i < arc['成员'].length; i++) {
        const parsed = parseBandMemberEntry(arc['成员'][i]);
        if (!parsed || seen[parsed.name]) continue;
        seen[parsed.name] = 1;
        out.push(parsed.name);
        if (parsed.role) {
          if (!roleMap) {
            roleMap = {};
            arc['角色映射'] = roleMap;
          }
          if (!roleMap[parsed.name]) roleMap[parsed.name] = parsed.role;
        }
        if (out.length >= 5) break;
      }
      return out;
    }

    function getBandMemberRole(band, name, idx) {
      const target = (name && typeof name === 'object')
        ? (parseBandMemberEntry(name) || { name: '', role: '' })
        : { name: String(name || '').trim(), role: '' };
      if (target.role) return target.role;
      const arc = band && band['档案'];
      const map = arc && arc['角色映射'];
      if (map && typeof map === 'object' && target.name && map[target.name]) {
        return String(map[target.name]);
      }
      if (arc && Array.isArray(arc['成员']) && target.name) {
        for (let i = 0; i < arc['成员'].length; i++) {
          const parsed = parseBandMemberEntry(arc['成员'][i]);
          if (parsed && parsed.name === target.name && parsed.role) return parsed.role;
        }
      }
      return BAND_ROLES[idx] || '客座/DJ';
    }

    function safeEnsureNeonArchiveRoot(sd) {
      if (typeof ensureNeonArchiveRoot === 'function') return ensureNeonArchiveRoot(sd);
      if (!sd || typeof sd !== 'object') return { '角色养成': {} };
      if (!sd['区域机制'] || typeof sd['区域机制'] !== 'object') sd['区域机制'] = {};
      if (!sd['区域机制']['极乐霓虹界'] || typeof sd['区域机制']['极乐霓虹界'] !== 'object') sd['区域机制']['极乐霓虹界'] = {};
      const nz = sd['区域机制']['极乐霓虹界'];
      if (!nz['档案'] || typeof nz['档案'] !== 'object' || Array.isArray(nz['档案'])) nz['档案'] = {};
      if (!nz['档案']['角色养成'] || typeof nz['档案']['角色养成'] !== 'object' || Array.isArray(nz['档案']['角色养成'])) nz['档案']['角色养成'] = {};
      return nz['档案'];
    }

    function safeUpsertNeonSlotSummary(sd, slotName, text) {
      if (typeof upsertNeonSlotSummary === 'function') return upsertNeonSlotSummary(sd, slotName, text);
      const nodes = ensureNeonPlayNodes(sd);
      if (!nodes) return '';
      const slot = String(slotName || '演艺').trim() || '演艺';
      const body = String(text || '').replace(/[\r\n|;]+/g, ' ').trim().slice(0, 62);
      const cur = String(un(nodes.desk['摘要'], '') || '').trim();
      const parts = cur ? cur.split(/\s*;\s*/).filter(Boolean) : [];
      const prefix = `[${slot}|`;
      const entry = `[${slot}|${body}]`;
      const next = [];
      let replaced = false;
      for (let i = 0; i < parts.length; i++) {
        const p = parts[i];
        if (p.indexOf(prefix) === 0) {
          if (!replaced) { next.push(entry); replaced = true; }
        } else if (p.charAt(0) === '[' && p.indexOf('|') > 1) {
          next.push(p);
        }
      }
      if (!replaced) next.push(entry);
      const merged = next.join(' ; ').slice(0, 140);
      nodes.desk['摘要'] = merged;
      return merged;
    }

    function safeSyncNeonOpinionCrisis(sd, dOpinion) {
      if (typeof syncNeonOpinionCrisis === 'function') return syncNeonOpinionCrisis(sd, dOpinion);
      const nodes = ensureNeonPlayNodes(sd);
      if (!nodes) return { opinion: 0, crisis: '无' };
      const { agency, band } = nodes;
      const curOp = clamp(un(agency['舆情'], 0), 0, 100);
      const nextOp = clamp(curOp + (Number(dOpinion) || 0), 0, 100);
      agency['舆情'] = nextOp;
      let crisis = String(un(agency['危机'], '无') || '无').trim() || '无';
      if (nextOp >= 80) {
        crisis = '塌房危机';
        if (curOp < 80) {
          band['裂痕'] = clamp(un(band['裂痕'], 0) + 6, 0, 100);
          updateBandIcebreak(band);
        }
      } else if (nextOp >= 50) {
        crisis = '公关中';
      } else if (nextOp < 30) {
        crisis = '无';
      }
      agency['危机'] = crisis;
      return { opinion: nextOp, crisis };
    }

    function safeGetNeonActorGrowth(sd, name, roleHint) {
      if (typeof getNeonActorGrowth === 'function') return getNeonActorGrowth(sd, name, roleHint);
      const arc = safeEnsureNeonArchiveRoot(sd);
      const key = String(name || '').trim();
      const map = arc['角色养成'];
      const rec = (key && map && map[key] && typeof map[key] === 'object') ? map[key] : null;
      return {
        '唱功': clamp(rec ? rec['唱功'] : 48, 0, 100),
        '台风': clamp(rec ? rec['台风'] : 48, 0, 100),
        '控场': clamp(rec ? rec['控场'] : 48, 0, 100),
        '心态': clamp(rec ? rec['心态'] : 72, 0, 100),
        '粉丝': Math.max(0, Math.round(Number(rec ? rec['粉丝'] : 120) || 120)),
        '绝活': String((rec && rec['绝活']) || '').trim(),
        '舞台默契': clamp(rec ? rec['舞台默契'] : 25, 0, 100),
        '偏心计数': Math.max(0, Math.round(Number(rec ? rec['偏心计数'] : 0) || 0)),
        '历史MVP': Math.max(0, Math.round(Number(rec ? rec['历史MVP'] : 0) || 0))
      };
    }

    function safeResolveActorStageProfile(sd, name, roleHint) {
      if (typeof resolveActorStageProfile === 'function') return resolveActorStageProfile(sd, name, roleHint);
      return {
        name: String(name || '').trim(),
        roleHint: String(roleHint || '艺人'),
        growth: safeGetNeonActorGrowth(sd, name, roleHint),
        badgeLine: String(roleHint || '霓虹演艺新星'),
        traitTags: [],
        skillRoots: [],
        gildedTitle: '',
        gildedSub: ''
      };
    }

    function safeGetNeonTeamSynergyState(sd, memberNames) {
      const list = Array.isArray(memberNames) ? memberNames.filter(Boolean) : [];
      if (list.length < 2) return { balanced: false, dualSkillName: '', favoredName: '', neglectedNames: [], maxGap: 0 };
      if (typeof getNeonTeamSynergyState === 'function') return getNeonTeamSynergyState(sd, list);
      return { balanced: false, dualSkillName: '', favoredName: '', neglectedNames: [], maxGap: 0 };
    }

    function safeTrainNeonActor(sd, name, type, roleHint, memberNames) {
      if (typeof trainNeonActor === 'function') return trainNeonActor(sd, name, type, roleHint, memberNames);
      return { ok: false, msg: '个人养成引擎尚未加载，请刷新后重试', costCoins: 0, record: null, promptHint: '', synergyState: null };
    }

    function safeGetNeonPortraitCandidates(name, expr) {
      if (typeof getNeonPortraitCandidates === 'function') return getNeonPortraitCandidates(name, expr);
      const nm = String(name || '').trim();
      if (!nm) return [];
      const ex = String(expr || '微笑').trim() || '微笑';
      const list = [];
      const pushUnique = u => {
        const s = String(u || '').trim();
        if (s && list.indexOf(s) < 0) list.push(s);
      };
      try {
        const diffMod = (typeof P !== 'undefined' && P && P.ChordDiff) || (typeof globalThis !== 'undefined' && globalThis.ChordDiff);
        if (diffMod && typeof diffMod.url === 'function') {
          const u = diffMod.url(nm, ex);
          if (typeof u === 'string') pushUnique(u);
          else if (u && typeof u === 'object') {
            pushUnique(u.primary);
            pushUnique(u.fallback);
            if (Array.isArray(u.fallbacks)) u.fallbacks.forEach(pushUnique);
          }
        }
      } catch (_err) { void _err; }
      const encNm = encodeURIComponent(nm);
      pushUnique('/img/chord_diff/' + encNm + '/' + encodeURIComponent(ex) + '.webp');
      pushUnique('/img/chord_diff/' + encNm + '/' + encodeURIComponent('微笑') + '.webp');
      return list;
    }

    function ensureTrainPromptText(res, name, type) {
      const labelMap = { vocal: '声乐特训', stage: '台风特训', mc: '话术控场特训', talk: '后台减压谈心', inscribe: '舞台绝活刻录' };
      const actLabel = labelMap[type] || '个人特训';
      let txt = String((res && (res.promptHint || res.msg)) || '').trim();
      if (!txt) txt = `为「${name}」完成${actLabel}。`;
      if (txt.indexOf('【演艺台/排练特训】') < 0) txt = `【演艺台/排练特训】${txt}`;
      if (txt.indexOf('前端已落账禁复算') < 0) txt += '（前端已落账禁复算）';
      return txt;
    }

    function buildNeonSynergyBannerHtml(synergyState, count, label) {
      if (!synergyState || count < 2) return '';
      if (Array.isArray(synergyState.neglectedNames) && synergyState.neglectedNames.length > 0) {
        return `<div class="nj-neon-growth-caution" style="margin:4px 0">⚠ 偏心预警：主推「${esc(synergyState.favoredName || '单人')}」领先过多（差值 ${synergyState.maxGap || 0}），「${esc(synergyState.neglectedNames.join('、'))}」已显冷落；继续偏心将推高乐队裂痕，建议安排免费后台减压谈心平衡。</div>`;
      }
      if (synergyState.balanced) {
        const skill = String(synergyState.dualSkillName || '霓虹共鸣合奏').trim();
        return `<div class="nj-neon-growth-sig" style="margin:4px 0">✦ 全员均衡培养（${esc(label)}）：已解锁双人合奏技「${esc(skill)}」与合练默契加成！</div>`;
      }
      return '';
    }

    function buildNeonGrowthDrawerHtml(opts) {
      const sd = opts.sd;
      const name = String(opts.name || '').trim();
      if (!name) return '';
      const roleHint = String(opts.roleHint || '').trim();
      const scope = opts.scope === 'phone' ? 'phone' : 'camp';
      const coins = Math.max(0, Number(opts.coins) || 0);
      const curSlot = String(opts.curSlot || '');
      const syn = opts.synergyState || null;
      const g = safeGetNeonActorGrowth(sd, name, roleHint);
      const prof = safeResolveActorStageProfile(sd, name, roleHint);
      const arc = safeEnsureNeonArchiveRoot(sd);
      const trainLocked = !!(curSlot && String(arc['上次个人特训时段'] || '') === curSlot);
      const talkLocked = !!(curSlot && String(arc['上次后台谈心时段'] || '') === curSlot);
      const cands = safeGetNeonPortraitCandidates(name, '微笑');
      const primarySrc = cands[0] || '';
      const fallbackSrc = cands[1] || '';
      const isNeglected = !!(syn && Array.isArray(syn.neglectedNames) && syn.neglectedNames.indexOf(name) >= 0);
      const isFavored = !!(syn && syn.favoredName === name && Number(syn.maxGap || 0) >= 2);
      const vVocal = clamp(g['唱功'], 0, 100);
      const vStage = clamp(g['台风'], 0, 100);
      const vMc = clamp(g['控场'], 0, 100);
      const vMind = clamp(g['心态'], 0, 100);
      const vBond = clamp(g['舞台默契'], 0, 100);
      const vFans = Math.max(0, Math.round(Number(g['粉丝']) || 0));
      const vMvp = Math.max(0, Math.round(Number(g['历史MVP']) || 0));
      const sigSkill = String(g['绝活'] || '').trim();
      const canInscribe = Math.max(vVocal, vStage, vMc) >= 70 && vBond >= 40;
      const btnAttr = scope === 'phone' ? 'data-neon-phone="actor-train"' : 'data-nj="neon-actor-train"';
      const btnCls = scope === 'phone' ? 'nj-np-mini' : 'nj-neon-lh-btn';
      const trainDis = (trainLocked || coins < 80) ? ' disabled' : '';
      const trainTip = trainLocked ? '本游戏时段已完成个人特训，推进剧情时段后解锁' : (coins < 80 ? '需 80 弦币，余额不足' : '消耗 80 弦币：对应指标+8 / 心态-5 / 舞台默契+3');
      const talkTip = talkLocked ? '本游戏时段已完成后台减压谈心，推进剧情时段后解锁' : '免费：心态+22 / 舞台默契+6 / 平抑偏心差';
      const inscribeTip = canInscribe ? '免费刻录或切换 1 枚符合舞台抑压协议的声光/表演绝活' : '需唱功/台风/控场任一项 ≥70 且 舞台默契 ≥40';

      const avatarHtml = `<span class="nj-neon-growth-avatar" data-neon-initial="${esc(name.slice(0, 1))}">` +
        (primarySrc
          ? `<img src="${esc(primarySrc)}" data-neon-fallback="${esc(fallbackSrc)}" alt="${esc(name)}" loading="lazy" decoding="async">`
          : `<span>${esc(name.slice(0, 1))}</span>`) +
        `</span>`;

      const barsHtml = [
        { k: '唱功', v: vVocal },
        { k: '台风', v: vStage },
        { k: '控场', v: vMc },
        { k: '心态', v: vMind }
      ].map(b =>
        `<div class="nj-neon-growth-bar"><span>${b.k}</span><div><i style="width:${b.v}%"></i></div><b>${b.v}</b></div>`
      ).join('');

      return `<details class="nj-neon-growth-drawer${isNeglected ? ' nj-neon-growth-caution' : ''}">` +
        `<summary class="nj-neon-growth-head">` +
          avatarHtml +
          `<div style="min-width:0;flex:1;display:flex;flex-direction:column;gap:2px">` +
            `<div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap;font-size:11.5px">` +
              `<b>${esc(name)}</b>` +
              (roleHint ? `<span style="font-size:10px;opacity:.78">[${esc(roleHint)}]</span>` : '') +
              (isNeglected ? `<span class="nj-neon-growth-caution">⚠ 遭冷落</span>` : '') +
              (isFavored ? `<span style="font-size:9.5px;padding:1px 5px;border-radius:4px;background:rgba(217,186,130,.22);color:#D9BA82;font-weight:800">★ 主推</span>` : '') +
              (sigSkill ? `<span class="nj-neon-growth-sig">✦ ${esc(sigSkill)}</span>` : '') +
            `</div>` +
            `<div style="font-size:10px;opacity:.82">粉丝 ${vFans.toLocaleString()} · 舞台默契 ${vBond}/100 · 心态 ${vMind}${vMvp > 0 ? ' · MVP×' + vMvp : ''}</div>` +
          `</div>` +
        `</summary>` +
        `<div style="padding:6px 8px 8px;display:flex;flex-direction:column;gap:6px">` +
          (prof && prof.badgeLine ? `<div style="font-size:10px;opacity:.82">${esc(prof.badgeLine)}</div>` : '') +
          `<div class="nj-neon-growth-bars">${barsHtml}</div>` +
          `<div class="nj-neon-growth-sig">✦ 演出绝活：<b>${sigSkill ? esc(sigSkill) : '未刻录（任意单项≥70 且 舞台默契≥40 免费解锁）'}</b></div>` +
          `<div class="nj-neon-growth-actions">` +
            `<button type="button" class="${btnCls}" ${btnAttr} data-name="${esc(name)}" data-type="vocal" data-role="${esc(roleHint)}" data-scope="${scope}" title="${esc(trainTip)}"${trainDis}>🎤 声乐特训 80🪙</button>` +
            `<button type="button" class="${btnCls}" ${btnAttr} data-name="${esc(name)}" data-type="stage" data-role="${esc(roleHint)}" data-scope="${scope}" title="${esc(trainTip)}"${trainDis}>✨ 台风特训 80🪙</button>` +
            `<button type="button" class="${btnCls}" ${btnAttr} data-name="${esc(name)}" data-type="mc" data-role="${esc(roleHint)}" data-scope="${scope}" title="${esc(trainTip)}"${trainDis}>🎙 话术控场 80🪙</button>` +
            `<button type="button" class="${btnCls} ${scope === 'phone' ? 'sign' : 'cyan'}" ${btnAttr} data-name="${esc(name)}" data-type="talk" data-role="${esc(roleHint)}" data-scope="${scope}" title="${esc(talkTip)}"${talkLocked ? ' disabled' : ''}>☕ 后台减压谈心(免费)</button>` +
            `<button type="button" class="${btnCls} ${scope === 'phone' ? 'gift' : 'pri'}" ${btnAttr} data-name="${esc(name)}" data-type="inscribe" data-role="${esc(roleHint)}" data-scope="${scope}" title="${esc(inscribeTip)}"${canInscribe ? '' : ' disabled'}>✦ ${sigSkill ? '切换绝活' : '刻录绝活'}(免费)</button>` +
          `</div>` +
        `</div>` +
      `</details>`;
    }

    function syncNeonDeskSummary(sd, lastAct, slotName) {
      const nodes = ensureNeonPlayNodes(sd);
      if (!nodes) return;
      const { band, agency, alley, desk } = nodes;
      const members = getBandMembers(band);
      const bName = String(un(band['队名'], '霓虹无名乐队') || '霓虹无名乐队').slice(0, 16);
      const st = String(un(band['状态'], '空闲') || '空闲');
      const re = clamp(un(band['排练度'], 0), 0, 100);
      const sy = clamp(un(band['默契'], 30), 0, 100);
      const rf = clamp(un(band['裂痕'], 0), 0, 100);
      const ice = !!un(band['破冰蓄势'], false);
      const focus = String(un(band['重心'], '') || '').slice(0, 24);
      const crisis = String(un(agency['危机'], '无') || '无');
      const opinion = clamp(un(agency['舆情'], 0), 0, 100);
      const streak = clamp(un(agency['PK连胜'], 0), 0, 99);
      const notice = String(un(agency['通告'], '') || '').slice(0, 36);
      const signed = Array.isArray(agency['签约']) ? agency['签约'].slice(0, 3) : [];
      const aState = String(un(alley['状态'], '无') || '无');
      const aChips = Math.max(0, Math.round(Number(un(alley['筹码'], 0)) || 0));
      const aRisk = clamp(un(alley['追查风险'], 0), 0, 100);
      const aFocus = String(un(alley['焦点'], '') || '').slice(0, 24);
      const vLv = clamp(Number(band['档案']['场馆等级']) || 0, 0, BAND_VENUES.length - 1);
      const gLv = clamp(Number(band['档案']['器材等级']) || 0, 0, BAND_GEARS.length - 1);
      const actTag = String(lastAct || (desk['档案'] && desk['档案']['最近操作']) || '').slice(0, 32);
      const slot = slotName === '暗巷' ? '暗巷' : '演艺';
      if (slot === '暗巷') {
        const alleySummary = `${aState} 筹码${aChips}/风险${aRisk}${aFocus ? '·' + aFocus : ''}${actTag ? '·' + actTag : ''}`;
        safeUpsertNeonSlotSummary(sd, '暗巷', alleySummary);
      } else {
        const showSummary = `${bName}[${st}]排${re}/默${sy}/裂${rf}${ice ? '✦破冰' : ''}` +
          (opinion > 0 || (crisis && crisis !== '无') ? ` 舆${opinion}[${crisis}]` : '') +
          (streak > 0 ? ` PK${streak}连` : '') +
          (actTag ? `·${actTag}` : '');
        safeUpsertNeonSlotSummary(sd, '演艺', showSummary);
      }
      desk['档案'] = {
        '队名': bName,
        '成员': members,
        '重心': focus,
        '签约': signed,
        '通告': notice,
        '暗巷筹码': aChips,
        '追查风险': aRisk,
        '场馆等级': vLv,
        '器材等级': gLv,
        '最近操作': actTag
      };
    }

    /* =====================================================================
       3C. 大本营折叠面板：「Livehouse 排练与重力场台」（方向 2 深化）
       ===================================================================== */
    function renderNeonLivehouseSection(ctx) {
      const sd = (ctx && ctx.sd) || {};
      const rz = (sd['区域机制'] && sd['区域机制']['极乐霓虹界']) || {};
      const band = (rz['乐队'] && typeof rz['乐队'] === 'object') ? rz['乐队'] : {};
      const bArc = (band['档案'] && typeof band['档案'] === 'object') ? band['档案'] : {};
      const bName = String(un(band['队名'], '霓虹无名乐队') || '霓虹无名乐队');
      const bStatus = String(un(band['状态'], '空闲') || '空闲');
      const re = clamp(un(band['排练度'], 0), 0, 100);
      const sy = clamp(un(band['默契'], 30), 0, 100);
      const rf = clamp(un(band['裂痕'], 0), 0, 100);
      const icebreak = !!un(band['破冰蓄势'], false);
      const highRiftFlag = !!bArc['高裂痕标记'];
      const focus = String(un(band['重心'], '') || '').trim();
      const song = (bArc['当前曲目'] && typeof bArc['当前曲目'] === 'object') ? bArc['当前曲目'] : {};
      const songTitle = String(song['曲名'] || '').trim();
      const songStyle = String(song['曲风'] || '').trim();
      const members = getBandMembers(band);
      const riftWarn = rf >= 60;
      const coins = getPlayerCoins(sd);
      const curSlot = getNeonTimeSlot(sd);
      const lastReSlot = String(bArc['上次排练'] || '');
      const slotLocked = !!(lastReSlot && lastReSlot === curSlot);
      const lastSootheSlot = String(bArc['上次疏导'] || '');
      const sootheLocked = !!(lastSootheSlot && lastSootheSlot === curSlot);
      const vLv = clamp(Number(bArc['场馆等级']) || 0, 0, BAND_VENUES.length - 1);
      const gLv = clamp(Number(bArc['器材等级']) || 0, 0, BAND_GEARS.length - 1);
      const curVenue = BAND_VENUES[vLv];
      const nextVenue = BAND_VENUES[vLv + 1] || null;
      const curGear = BAND_GEARS[gLv];
      const nextGear = BAND_GEARS[gLv + 1] || null;
      const lastClashLog = String(bArc['上次对邦结算'] || '').trim();
      const deskNode = (sd['小游戏'] && sd['小游戏']['霓虹演艺台']) || {};
      const deskArc = (deskNode['档案'] && typeof deskNode['档案'] === 'object') ? deskNode['档案'] : {};
      const lastShowdownCard = String(deskArc['最近演出对决'] || bArc['上次演出对决'] || lastClashLog || '').trim();
      const lastPromiseNote = String(bArc['最近演出约期'] || '').trim();

      const poolNames = NEON_HOME_78.slice();
      const charZone = (P.__njCharZone && typeof P.__njCharZone === 'object') ? P.__njCharZone : {};
      Object.keys(charZone).forEach(nm => {
        if (charZone[nm] === 'nihong' && poolNames.indexOf(nm) < 0) poolNames.push(nm);
      });

      const bandSynergy = safeGetNeonTeamSynergyState(sd, members);
      const bandSynergyHtml = buildNeonSynergyBannerHtml(bandSynergy, members.length, '乐队全员');
      const lineupHtml = members.length
        ? members.map((nm, idx) => {
            const role = getBandMemberRole(band, nm, idx);
            return `<span style="display:inline-flex;align-items:center;gap:2px">` +
              `<button type="button" class="nj-neon-chip on" data-nj="neon-band-role" data-k="${esc(nm)}" title="点击切换乐队分工">${esc(role)}</button>` +
              `<button type="button" class="nj-neon-chip on" data-nj="neon-band-toggle" data-k="${esc(nm)}" title="点击移出阵容">${esc(nm)} ×</button>` +
            `</span>`;
          }).join('')
        : '<span style="font-size:11px;color:#8A91A2">尚未排定乐手（支持下方自由登记任意角色，或从 78 人极乐池点选 3~5 位）</span>';
      const memberDrawersHtml = members.length
        ? `<div style="display:flex;flex-direction:column;gap:5px;margin-top:6px">` +
            bandSynergyHtml +
            members.map((nm, idx) => buildNeonGrowthDrawerHtml({
              sd, name: nm, roleHint: getBandMemberRole(band, nm, idx),
              memberNames: members, scope: 'camp', synergyState: bandSynergy, coins, curSlot
            })).join('') +
          `</div>`
        : `<div style="font-size:10.5px;color:#8A91A2;margin-top:5px;padding:5px 7px;border:1px dashed rgba(148,163,184,.28);border-radius:6px">暂未编入乐队成员：登记或勾选乐手后，此处自动展开个人养成抽屉（唱功/台风/控场/心态特训与绝活刻录）。</div>`;

      const roleOptionsHtml = BAND_ROLES.map(r => `<option value="${esc(r)}">${esc(r)}</option>`).join('');

      const modeHtml = REHEARSAL_MODES.map(m => {
        const locked = m.isSoothe ? sootheLocked : slotLocked;
        const lockTip = m.isSoothe ? '本游戏时段已疏导，推进剧情时段后解锁' : '本游戏时段已合练，推进剧情时段后解锁';
        const btnCls = m.isSoothe ? 'nj-neon-lh-btn cyan' : (m.key === 'sprint' ? 'nj-neon-lh-btn pri' : 'nj-neon-lh-btn');
        return `<button type="button" class="${btnCls}" data-nj="neon-band-mode" data-k="${esc(m.key)}" title="${esc(locked ? lockTip : m.hint)}"${locked ? ' disabled' : ''}>${esc(m.label)} <span style="opacity:.78;font-size:9.5px">(${esc(m.hint)})</span></button>`;
      }).join('');

      const focusHtml = REHEARSAL_FOCUSES.map(f => {
        const isSoothe = f.key === '情绪疏导';
        const locked = isSoothe ? sootheLocked : slotLocked;
        const lockTip = isSoothe ? '本游戏时段已做过情绪疏导，推进剧情时段后可再次疏导' : '本游戏时段已排练，推进剧情时段后可再次排练';
        return `<button type="button" class="nj-neon-chip${focus === f.key ? ' on' : ''}" data-nj="neon-band-focus" data-k="${esc(f.key)}" title="${esc(locked ? lockTip : (isSoothe ? (f.hint + ' · 独立于排练锁') : f.hint))}"${locked ? ' disabled' : ''}>${esc(f.label)} <span style="opacity:.7;font-size:9.5px">(${esc(f.hint)})</span></button>`;
      }).join('');

      const poolHtml = poolNames.map(nm => {
        const picked = members.indexOf(nm) >= 0;
        return `<button type="button" class="nj-neon-chip${picked ? ' on' : ''}" data-nj="neon-band-toggle" data-k="${esc(nm)}">${esc(nm)}</button>`;
      }).join('');

      const venueBtnHtml = nextVenue
        ? `<button type="button" class="nj-neon-lh-btn" data-nj="neon-venue-up"${coins < nextVenue.cost ? ' disabled title="弦币余额不足"' : ''}>🏛 租 ${esc(nextVenue.name)} (${nextVenue.cost}🪙${coins < nextVenue.cost ? '·余额不足' : ''})</button>`
        : `<span style="color:#00F5D4;font-weight:700">✓ 已达最高场馆</span>`;
      const gearBtnHtml = nextGear
        ? `<button type="button" class="nj-neon-lh-btn" data-nj="neon-gear-up"${coins < nextGear.cost ? ' disabled title="弦币余额不足"' : ''}>🎛 升级 ${esc(nextGear.name)} (${nextGear.cost}🪙${coins < nextGear.cost ? '·余额不足' : ''})</button>`
        : `<span style="color:#00F5D4;font-weight:700">✓ 舞美器材已满级</span>`;

      const icebreakHtml = icebreak
        ? `<div style="font-size:11px;color:#00F5D4;background:rgba(0,245,212,.12);border:1px solid rgba(0,245,212,.45);border-left:3px solid #00F5D4;padding:5px 8px;border-radius:4px">✦ <b>破冰蓄势已点亮</b>：乐队已跨过重力场低谷，下场同台对邦将自动生效全队爆发增益（赛后归零）。</div>`
        : (highRiftFlag
          ? `<div style="font-size:10.5px;color:#FDE68A;background:rgba(255,176,32,.09);border-left:3px solid #FFB020;padding:4px 8px">🔥 曾触及高裂痕（≥50）：通过合宿疏导或直面摊牌将裂痕压回 ≤30 即可点亮「破冰蓄势」！</div>`
          : '');

      return `<details class="nj-neon-lh" style="background:#0C1018;color:#EEF2F7;border:1px solid rgba(0,245,212,.28);border-radius:8px">` +
        `<summary>` +
          `<span>🎸 Livehouse 排练与重力场台 · <b style="color:#00F5D4">${esc(bName)}</b> <span style="font-size:10px;opacity:.85">[${esc(bStatus)}]</span>${icebreak ? ' <span style="font-size:9.5px;background:#00F5D4;color:#08090C;padding:1px 5px;font-weight:900;border-radius:3px">✦破冰蓄势</span>' : ''}</span>` +
          `<span class="nj-neon-lh-badges"><span class="nj-neon-lh-b re">排 ${re}</span><span class="nj-neon-lh-b sy">默 ${sy}</span><span class="nj-neon-lh-b rf${riftWarn ? ' warn' : ''}">${riftWarn ? '⚠' : ''}裂 ${rf}</span></span>` +
        `</summary>` +
        `<div class="nj-neon-lh-bd">` +
          `<div class="nj-neon-coin-bar"><span>🪙 持有弦币：<b style="color:#FFB020">${coins.toLocaleString()}</b></span><span style="opacity:.85">时段：${esc(curSlot)}</span></div>` +
          `<div class="nj-neon-lh-stat">` +
            `<div class="nj-neon-lh-row"><div class="nj-neon-lh-row-hd"><span>排练度 REHEARSAL</span><span style="color:#00F5D4">${re}/100</span></div><div class="nj-neon-lh-bar"><div class="nj-neon-lh-fill re" style="width:${re}%"></div></div></div>` +
            `<div class="nj-neon-lh-row"><div class="nj-neon-lh-row-hd"><span>乐队默契 SYNERGY</span><span style="color:#B84DFF">${sy}/100</span></div><div class="nj-neon-lh-bar"><div class="nj-neon-lh-fill sy" style="width:${sy}%"></div></div></div>` +
            `<div class="nj-neon-lh-row"><div class="nj-neon-lh-row-hd"><span>成员裂痕 RIFT</span><span style="color:${riftWarn ? '#FF1F4B' : '#FFB020'}">${rf}/100</span></div><div class="nj-neon-lh-bar"><div class="nj-neon-lh-fill rf${riftWarn ? ' warn' : ''}" style="width:${rf}%"></div></div></div>` +
          `</div>` +
          icebreakHtml +
          (riftWarn ? `<div class="nj-neon-lh-warn">⚠ 重力场临界：裂痕已达 ${rf}（≥60），已并入小手机红点提醒；进入「同台对邦」将挂上「情绪失控」词条，建议先做合宿疏导或触发摊牌剧情！</div>` : '') +
          (lastShowdownCard ? `<div style="font-size:10.5px;color:#A7F3D0;background:rgba(0,245,212,.08);border:1px solid rgba(0,245,212,.26);border-left:3px solid #00F5D4;border-radius:4px;padding:5px 8px;display:flex;flex-direction:column;gap:2px"><span style="font-weight:800;color:#00F5D4">🎬 最近演出对决台摘要</span><span>${esc(lastShowdownCard)}</span></div>` : '') +
          `<div style="padding:6px 8px;border:1px solid rgba(217,186,130,.28);border-radius:6px;background:rgba(15,23,42,.35);display:flex;flex-direction:column;gap:5px">` +
            `<div style="font-size:10.5px;color:#D9BA82;display:flex;justify-content:space-between;gap:6px;flex-wrap:wrap"><span>🎼 当前曲目：<b style="color:#F3F4F6">${songTitle ? esc(songTitle) : '未登记曲目'}</b>${songStyle ? ' · ' + esc(songStyle) : ''}</span><span style="opacity:.8">${focus ? '重心：' + esc(focus) : '自由曲目'}</span></div>` +
            `<div style="display:flex;gap:4px;flex-wrap:wrap">` +
              `<input type="text" data-neon-input="song-title" value="${esc(songTitle)}" placeholder="输入排练曲名（不限歌单）" maxlength="24" style="flex:1.4;min-width:110px;padding:3px 6px;font-size:11px;border:1px solid rgba(148,163,184,.35);border-radius:4px;background:rgba(8,9,12,.7);color:#F3F4F6">` +
              `<input type="text" data-neon-input="song-style" value="${esc(songStyle)}" placeholder="曲风/编曲方向" maxlength="16" style="flex:1;min-width:84px;padding:3px 6px;font-size:11px;border:1px solid rgba(148,163,184,.35);border-radius:4px;background:rgba(8,9,12,.7);color:#F3F4F6">` +
              `<button type="button" class="nj-neon-lh-btn" data-nj="neon-band-song-save">保存曲目</button>` +
            `</div>` +
          `</div>` +
          `<div><div style="font-size:10.5px;color:#8A91A2;margin-bottom:4px">开放式编制（${members.length}/5，推荐 3~5 人 · 点击分工可轮换 · 展开下方抽屉可做个人特训）</div><div class="nj-neon-lh-chips">${lineupHtml}</div>` +
            memberDrawersHtml +
            `<div style="display:flex;gap:4px;flex-wrap:wrap;margin-top:5px">` +
              `<input type="text" data-neon-input="band-member" placeholder="自由登记任意乐手名（支持跨区）" maxlength="16" style="flex:1.3;min-width:110px;padding:3px 6px;font-size:11px;border:1px solid rgba(148,163,184,.35);border-radius:4px;background:rgba(8,9,12,.7);color:#F3F4F6">` +
              `<select data-neon-input="band-role" style="padding:3px 5px;font-size:11px;border:1px solid rgba(148,163,184,.35);border-radius:4px;background:rgba(8,9,12,.85);color:#F3F4F6">${roleOptionsHtml}</select>` +
              `<button type="button" class="nj-neon-lh-btn" data-nj="neon-band-add-custom"${members.length >= 5 ? ' disabled title="已满 5 人"' : ''}>+ 编入</button>` +
            `</div>` +
          `</div>` +
          `<div><div style="font-size:10.5px;color:#8A91A2;margin-bottom:4px">合练与大本营疏导（每游戏时段各限 1 次，防连点）</div>` +
            (slotLocked ? `<div class="nj-neon-lock-stamp">🔒 排练锁章 · ${esc(curSlot)} 已完成合练（推进剧情时段解锁）</div>` : '') +
            (sootheLocked ? `<div class="nj-neon-lock-stamp" style="margin-top:3px">🔒 疏导锁章 · ${esc(curSlot)} 已完成疏导（推进剧情时段解锁）</div>` : '') +
            `<div class="nj-neon-lh-acts" style="margin-top:4px">${modeHtml}</div>` +
            `<div class="nj-neon-lh-chips" style="margin-top:5px">${focusHtml}</div></div>` +
          `<div class="nj-neon-upg-grid">` +
            `<div class="nj-neon-upg-box"><span style="color:#8A91A2">当前场馆：<b style="color:#F3F4F6">${esc(curVenue.name)}</b></span><span style="font-size:9.5px;opacity:.75">${esc(curVenue.desc)}</span>${venueBtnHtml}</div>` +
            `<div class="nj-neon-upg-box"><span style="color:#8A91A2">器材舞美：<b style="color:#F3F4F6">${esc(curGear.name)}</b></span><span style="font-size:9.5px;opacity:.75">${esc(curGear.desc)}</span>${gearBtnHtml}</div>` +
          `</div>` +
          `<details style="font-size:11px"><summary style="cursor:pointer;color:#00F5D4">快速从极乐霓虹界 ${poolNames.length} 人池勾选 / 移出乐手（3~5 人）</summary><div class="nj-neon-pool">${poolHtml}</div></details>` +
          (lastPromiseNote ? `<div style="font-size:10px;color:#D9BA82;opacity:.9">📅 已入承诺账：${esc(lastPromiseNote)}</div>` : '') +
          `<div class="nj-neon-lh-acts">` +
            `<button type="button" class="nj-neon-lh-btn pri" data-nj="neon-band-clash">🔥 同台对邦 / 开启演出</button>` +
            `<button type="button" class="nj-neon-lh-btn" data-nj="neon-band-clash-text" style="font-size:10px;opacity:.78;padding:3px 7px" title="仅填入聊天框走纯文字演出">文字演播</button>` +
            `<button type="button" class="nj-neon-lh-btn" data-nj="neon-band-drama">⚡ 触发乐队重力场冲突</button>` +
            `<button type="button" class="nj-neon-lh-btn" data-nj="neon-band-promise">📅 演出约期入 /记录/承诺账</button>` +
            `<button type="button" class="nj-neon-lh-btn cyan" data-nj="neon-band-rest">🌙 结束排练 / 休整</button>` +
          `</div>` +
        `</div>` +
      `</details>`;
    }

    function handleNeonLivehouseAction(act, el, api) {
      if (!api) return;
      const rootBox = el && el.closest ? el.closest('.nj-neon-lh') : null;
      if (act === 'neon-band-toggle' && el && typeof api.writeLatestStat === 'function') {
        const name = String(el.getAttribute('data-k') || '').trim();
        if (!name) return;
        api.writeLatestStat(sd => {
          const { band } = ensureNeonPlayNodes(sd);
          const list = getBandMembers(band);
          const idx = list.indexOf(name);
          if (idx >= 0) {
            list.splice(idx, 1);
            if (band['档案']['角色映射']) delete band['档案']['角色映射'][name];
          } else if (list.length < 5) {
            list.push(name);
            band['档案']['角色映射'][name] = BAND_ROLES[list.length - 1] || '客座/DJ';
          } else {
            return false;
          }
          band['档案']['成员'] = list;
          syncNeonDeskSummary(sd, (idx >= 0 ? '移出乐手:' : '编入乐手:') + name);
        });
        if (typeof api.render === 'function') api.render();
        return;
      }
      if (act === 'neon-band-add-custom' && typeof api.writeLatestStat === 'function') {
        const inp = rootBox ? rootBox.querySelector('[data-neon-input="band-member"]') : null;
        const sel = rootBox ? rootBox.querySelector('[data-neon-input="band-role"]') : null;
        const name = String((inp && inp.value) || '').trim().slice(0, 16);
        const role = String((sel && sel.value) || '').trim() || '客座/DJ';
        if (!name) return;
        api.writeLatestStat(sd => {
          const { band } = ensureNeonPlayNodes(sd);
          const list = getBandMembers(band);
          if (list.indexOf(name) >= 0 || list.length >= 5) return false;
          list.push(name);
          band['档案']['成员'] = list;
          band['档案']['角色映射'][name] = role;
          syncNeonDeskSummary(sd, `编入:${name}(${role})`);
        });
        if (typeof api.render === 'function') api.render();
        return;
      }
      if (act === 'neon-band-role' && el && typeof api.writeLatestStat === 'function') {
        const name = String(el.getAttribute('data-k') || '').trim();
        if (!name) return;
        api.writeLatestStat(sd => {
          const { band } = ensureNeonPlayNodes(sd);
          const list = getBandMembers(band);
          const idx = list.indexOf(name);
          if (idx < 0) return false;
          const curRole = getBandMemberRole(band, name, idx);
          const nextRole = BAND_ROLES[(BAND_ROLES.indexOf(curRole) + 1) % BAND_ROLES.length];
          band['档案']['角色映射'][name] = nextRole;
          syncNeonDeskSummary(sd, `${name}分工:${nextRole}`);
        });
        if (typeof api.render === 'function') api.render();
        return;
      }
      if (act === 'neon-band-song-save' && typeof api.writeLatestStat === 'function') {
        const tInp = rootBox ? rootBox.querySelector('[data-neon-input="song-title"]') : null;
        const sInp = rootBox ? rootBox.querySelector('[data-neon-input="song-style"]') : null;
        const title = String((tInp && tInp.value) || '').trim().slice(0, 24);
        const style = String((sInp && sInp.value) || '').trim().slice(0, 16);
        if (!title) return;
        api.writeLatestStat(sd => {
          const { band } = ensureNeonPlayNodes(sd);
          band['档案']['当前曲目'] = { '曲名': title, '曲风': style };
          band['重心'] = (`曲目《${title}》` + (style ? `·${style}` : '')).slice(0, 48);
          syncNeonDeskSummary(sd, `登记曲目:${title}`);
        });
        if (typeof api.render === 'function') api.render();
        return;
      }
      if (act === 'neon-band-mode' && el && typeof api.writeLatestStat === 'function') {
        const key = String(el.getAttribute('data-k') || '').trim();
        const spec = REHEARSAL_MODES.find(m => m.key === key);
        if (!spec) return;
        api.writeLatestStat(sd => {
          const { band } = ensureNeonPlayNodes(sd);
          const curSlot = getNeonTimeSlot(sd);
          if (spec.isSoothe) {
            if (String(band['档案']['上次疏导'] || '') === curSlot) return false;
          } else {
            if (String(band['档案']['上次排练'] || '') === curSlot) return false;
          }
          const gLv = clamp(Number(band['档案']['器材等级']) || 0, 0, BAND_GEARS.length - 1);
          const gearReBonus = spec.dRe > 0 ? BAND_GEARS[gLv].reBonus : 0;
          if (!spec.isSoothe) band['状态'] = '排练';
          band['排练度'] = clamp(un(band['排练度'], 0) + spec.dRe + gearReBonus, 0, 100);
          band['默契'] = clamp(un(band['默契'], 30) + spec.dSy, 0, 100);
          band['裂痕'] = clamp(un(band['裂痕'], 0) + spec.dRf, 0, 100);
          updateBandIcebreak(band);
          if (spec.isSoothe) band['档案']['上次疏导'] = curSlot;
          else band['档案']['上次排练'] = curSlot;
          syncNeonDeskSummary(sd, `${spec.label}(前端已结算)`);
          syncNeonPhoneBadge(sd);
        });
        if (typeof api.render === 'function') api.render();
        return;
      }
      if (act === 'neon-band-focus' && el && typeof api.writeLatestStat === 'function') {
        const key = String(el.getAttribute('data-k') || '').trim();
        const spec = REHEARSAL_FOCUSES.find(f => f.key === key);
        if (!spec) return;
        api.writeLatestStat(sd => {
          const { band } = ensureNeonPlayNodes(sd);
          const curSlot = getNeonTimeSlot(sd);
          const isSoothe = spec.key === '情绪疏导';
          if (isSoothe) {
            if (String(band['档案']['上次疏导'] || '') === curSlot) return false;
          } else {
            if (String(band['档案']['上次排练'] || '') === curSlot) return false;
          }
          const gLv = clamp(Number(band['档案']['器材等级']) || 0, 0, BAND_GEARS.length - 1);
          const gearReBonus = spec.dRe > 0 ? BAND_GEARS[gLv].reBonus : 0;
          if (!isSoothe) band['状态'] = '排练';
          band['重心'] = spec.key;
          band['排练度'] = clamp(un(band['排练度'], 0) + spec.dRe + gearReBonus, 0, 100);
          band['默契'] = clamp(un(band['默契'], 30) + spec.dSy, 0, 100);
          band['裂痕'] = clamp(un(band['裂痕'], 0) + spec.dRf, 0, 100);
          updateBandIcebreak(band);
          if (isSoothe) band['档案']['上次疏导'] = curSlot;
          else band['档案']['上次排练'] = curSlot;
          syncNeonDeskSummary(sd, (isSoothe ? '疏导:' : '排练:') + spec.key + '(前端已结算)');
          syncNeonPhoneBadge(sd);
        });
        if (typeof api.render === 'function') api.render();
        return;
      }
      if (act === 'neon-band-promise' && typeof api.writeLatestStat === 'function') {
        let promiseTxt = '';
        api.writeLatestStat(sd => {
          const { band } = ensureNeonPlayNodes(sd);
          const curDay = getNeonGameDay(sd) || '当前纪年日';
          const bName = String(un(band['队名'], '霓虹无名乐队') || '霓虹无名乐队');
          const song = band['档案']['当前曲目'] || {};
          const songPart = song['曲名'] ? ` · 曲目《${song['曲名']}》` : '';
          const vLv = clamp(Number(band['档案']['场馆等级']) || 0, 0, BAND_VENUES.length - 1);
          const venue = BAND_VENUES[vLv].name;
          const mem = getBandMembers(band);
          const key = `【极乐演出约期】${bName}·${curDay}`;
          const detail = `${curDay} 于 ${venue} 登台演出${songPart}（成员：${mem.join('/') || '待定'}）`;
          if (!sd['记录'] || typeof sd['记录'] !== 'object' || Array.isArray(sd['记录'])) sd['记录'] = {};
          if (!Array.isArray(sd['记录']['承诺账'])) sd['记录']['承诺账'] = [];
          const line = `${key}：${detail}`;
          if (sd['记录']['承诺账'].indexOf(line) < 0) sd['记录']['承诺账'].push(line);
          band['档案']['最近演出约期'] = detail;
          promiseTxt = detail;
          syncNeonDeskSummary(sd, `记承诺账:${venue}`);
        });
        if (typeof api.render === 'function') api.render();
        if (promiseTxt && typeof api.fillInput === 'function') {
          api.fillInput(`已将乐队演出约期记入承诺账：${promiseTxt}。`, 'neon_band_promise');
        }
        return;
      }
      if (act === 'neon-venue-up' && typeof api.writeLatestStat === 'function') {
        api.writeLatestStat(sd => {
          const { band } = ensureNeonPlayNodes(sd);
          const vLv = clamp(Number(band['档案']['场馆等级']) || 0, 0, BAND_VENUES.length - 1);
          const next = BAND_VENUES[vLv + 1];
          if (!next) return false;
          if (!spendPlayerCoins(sd, next.cost)) return false;
          band['档案']['场馆等级'] = next.lv;
          syncNeonDeskSummary(sd, `租场馆:${next.name}(-${next.cost}币·前端已扣)`);
        });
        if (typeof api.render === 'function') api.render();
        return;
      }
      if (act === 'neon-gear-up' && typeof api.writeLatestStat === 'function') {
        api.writeLatestStat(sd => {
          const { band } = ensureNeonPlayNodes(sd);
          const gLv = clamp(Number(band['档案']['器材等级']) || 0, 0, BAND_GEARS.length - 1);
          const next = BAND_GEARS[gLv + 1];
          if (!next) return false;
          if (!spendPlayerCoins(sd, next.cost)) return false;
          band['档案']['器材等级'] = next.lv;
          syncNeonDeskSummary(sd, `升器材:${next.name}(-${next.cost}币·前端已扣)`);
        });
        if (typeof api.render === 'function') api.render();
        return;
      }
      if (act === 'neon-band-rest' && typeof api.writeLatestStat === 'function') {
        api.writeLatestStat(sd => {
          const { band } = ensureNeonPlayNodes(sd);
          band['状态'] = '空闲';
          syncNeonDeskSummary(sd, '休整归空闲');
        });
        if (typeof api.render === 'function') api.render();
        return;
      }
      if (act === 'neon-band-clash') {
        const sd = (api && api.sd) ? api.sd : readLatestStat();
        const rz = (sd['区域机制'] && sd['区域机制']['极乐霓虹界']) || {};
        const band = (rz['乐队'] && typeof rz['乐队'] === 'object') ? rz['乐队'] : {};
        const bArc = (band['档案'] && typeof band['档案'] === 'object') ? band['档案'] : {};
        const mem = getBandMembers(band);
        const bName = String(un(band['队名'], '霓虹无名乐队') || '霓虹无名乐队');
        const song = (bArc['当前曲目'] && typeof bArc['当前曲目'] === 'object') ? bArc['当前曲目'] : {};
        const vLv = clamp(Number(bArc['场馆等级']) || 0, 0, BAND_VENUES.length - 1);
        const venueObj = BAND_VENUES[vLv] || BAND_VENUES[0];
        const inv = buildNeonChallengeInvite(sd, rz);
        const launcher = (typeof openNeonShowdown === 'function')
          ? openNeonShowdown
          : (P.ChordNeonShowdown && typeof P.ChordNeonShowdown.open === 'function' ? P.ChordNeonShowdown.open : null);
        if (launcher) {
          launcher({
            mode: 'idol_clash',
            bandName: bName,
            songName: String(song['曲名'] || ''),
            members: mem,
            opponent: inv && inv.rival ? inv.rival.name : '',
            venue: venueObj.name,
            rehearsal: clamp(un(band['排练度'], 0), 0, 100),
            bond: clamp(un(band['默契'], 30), 0, 100),
            crack: clamp(un(band['裂痕'], 0), 0, 100),
            icebreak: !!un(band['破冰蓄势'], false),
            onDone: function () {
              scheduleNeonPhoneTimer(() => {
                invalidateNeonStatCache();
                if (typeof api.render === 'function') api.render();
                syncNeonPhoneBadge();
              }, 0);
            }
          });
        } else if (typeof api.fillInput === 'function') {
          api.fillInput(`【提示】独立演出对决台暂未就绪，已切换文字演播：率领「${bName}」登上「${venueObj.name}」发起同台对邦！`, 'neon_band_clash_fallback');
        }
        return;
      }
      if (act === 'neon-band-clash-text') {
        let promptTxt = '';
        if (typeof api.writeLatestStat === 'function') {
          api.writeLatestStat(sd => {
            const { band } = ensureNeonPlayNodes(sd);
            band['状态'] = '竞演';
            const mem = getBandMembers(band);
            const bName = String(un(band['队名'], '霓虹无名乐队') || '霓虹无名乐队');
            const re = clamp(un(band['排练度'], 0), 0, 100);
            const sy = clamp(un(band['默契'], 30), 0, 100);
            const rf = clamp(un(band['裂痕'], 0), 0, 100);
            const ice = !!un(band['破冰蓄势'], false);
            const song = band['档案']['当前曲目'] || {};
            const songPart = song['曲名'] ? `；曲目《${song['曲名']}》` : '';
            syncNeonDeskSummary(sd, '开启同台对邦');
            promptTxt = `【霓虹总选·巨蛋踢馆】率领乐队「${bName}」（成员：${mem.join('、') || '临时乐手'}${songPart}；排练度${re}/默契${sy}/裂痕${rf}${ice ? '/✦破冰蓄势已点亮' : ''}）登上 Livehouse 舞台发起同台对邦竞演！`;
          });
        }
        if (typeof api.render === 'function') api.render();
        if (typeof api.fillInput === 'function') {
          api.fillInput(promptTxt || '【霓虹总选·巨蛋踢馆】登上极乐霓虹界 Livehouse 舞台发起同台对邦竞演！', 'neon_band_clash');
        }
        return;
      }
      if (act === 'neon-actor-train' && el && typeof api.writeLatestStat === 'function') {
        const name = String(el.getAttribute('data-name') || '').trim();
        const type = String(el.getAttribute('data-type') || '').trim();
        const roleHint = String(el.getAttribute('data-role') || '').trim();
        if (!name || !type) return;
        let trainRes = null;
        api.writeLatestStat(sd => {
          const { band } = ensureNeonPlayNodes(sd);
          const list = getBandMembers(band);
          const res = safeTrainNeonActor(sd, name, type, roleHint, list);
          if (!res || !res.ok) return false;
          trainRes = res;
          syncNeonDeskSummary(sd, res.msg || (`个人特训:${name}`), '演艺');
          syncNeonPhoneBadge(sd);
        });
        if (typeof api.render === 'function') api.render();
        if (trainRes && trainRes.ok && typeof api.fillInput === 'function') {
          api.fillInput(ensureTrainPromptText(trainRes, name, type), 'neon_actor_train_' + type);
        }
        return;
      }
      if (act === 'neon-band-drama' && typeof api.fillInput === 'function') {
        const sd = api.sd || readLatestStat();
        const rz = (sd['区域机制'] && sd['区域机制']['极乐霓虹界']) || {};
        const band = (rz['乐队'] && typeof rz['乐队'] === 'object') ? rz['乐队'] : {};
        const mem = getBandMembers(band);
        const rf = clamp(un(band['裂痕'], 0), 0, 100);
        const focus = String(un(band['重心'], '排练分歧') || '排练分歧');
        const txt = `在 Livehouse 排练室围绕「${focus}」爆发乐队重力场冲突（当前裂痕 ${rf}，在场成员：${mem.join('、') || '乐队成员'}），直面大家压抑已久的情绪与理念分歧。`;
        api.fillInput(txt, 'neon_band_drama');
      }
    }

    /* =====================================================================
       3D. 小手机合体 App：「霓虹演艺通」（3-Tab：热搜公关 + 连麦签约 + 暗网黑市）
       ===================================================================== */
    let neonPhoneTab = 'pr';
    let neonGiftTierIdx = 0;
    let neonDarkPayMode = 'coin'; // 'coin' | 'chip'

    function getPhoneApi() {
      return P.ChordPhone || host.phone || null;
    }

    function callPhoneApi(method, args) {
      const api = getPhoneApi();
      if (api && typeof api[method] === 'function') {
        try { return api[method].apply(api, args); } catch (e) {}
        return;
      }
      if (!Array.isArray(host._pendingPhone)) host._pendingPhone = [];
      host._pendingPhone.push([method, args]);
    }

    let _lastNeonBadgeCount = -1;
    let _lastNeonBadgeKey = '';
    let _renderingNeonPhone = false;
    let _syncingNeonBadge = false;

    function syncNeonPhoneBadge(sd) {
      if (_renderingNeonPhone || _syncingNeonBadge) return;
      _syncingNeonBadge = true;
      try {
        const data = sd || readLatestStat();
        const rz = (data && data['区域机制'] && data['区域机制']['极乐霓虹界']) || {};
        const agency = (rz['演艺'] && typeof rz['演艺'] === 'object') ? rz['演艺'] : {};
        const band = (rz['乐队'] && typeof rz['乐队'] === 'object') ? rz['乐队'] : {};
        const alley = (rz['暗巷'] && typeof rz['暗巷'] === 'object') ? rz['暗巷'] : {};
        const crisis = String(un(agency['危机'], '无') || '无').trim();
        const opinion = clamp(un(agency['舆情'], 0), 0, 100);
        const hasCrisis = !!(crisis && crisis !== '无') || opinion >= 50;
        const highRift = clamp(un(band['裂痕'], 0), 0, 100) >= 60;
        const highAlleyRisk = clamp(un(alley['追查风险'], 0), 0, 100) >= 60;
        const inv = buildNeonChallengeInvite(data, rz);
        const hasTierInvite = !!(inv && inv.isTierBreak && !inv.accepted);
        const count = (hasCrisis ? 1 : 0) + (highRift ? 1 : 0) + (highAlleyRisk ? 1 : 0) + (hasTierInvite ? 1 : 0);
        const badgeKey = `${count}|${hasCrisis ? 1 : 0}|${highRift ? 1 : 0}|${highAlleyRisk ? 1 : 0}|${hasTierInvite ? 1 : 0}`;
        if (badgeKey === _lastNeonBadgeKey && count === _lastNeonBadgeCount) return;
        _lastNeonBadgeKey = badgeKey;
        if (count === _lastNeonBadgeCount) return;
        _lastNeonBadgeCount = count;
        callPhoneApi('setBadge', ['neon_studio', count]);
      } finally {
        _syncingNeonBadge = false;
      }
    }

    function renderNeonPhoneApp(ctx) {
      _renderingNeonPhone = true;
      try {
        const sd = (ctx && ctx.sd) || readLatestStat();
        const rz = (sd['区域机制'] && sd['区域机制']['极乐霓虹界']) || {};
        const agency = (rz['演艺'] && typeof rz['演艺'] === 'object') ? rz['演艺'] : {};
        const aArc = (agency['档案'] && typeof agency['档案'] === 'object') ? agency['档案'] : {};
        const band = (rz['乐队'] && typeof rz['乐队'] === 'object') ? rz['乐队'] : {};
        const alley = (rz['暗巷'] && typeof rz['暗巷'] === 'object') ? rz['暗巷'] : {};
        const uArc = (alley['档案'] && typeof alley['档案'] === 'object') ? alley['档案'] : {};
        const alleyState = String(un(alley['状态'], '无') || '无').trim();
        const alleyChips = Math.max(0, Math.round(Number(un(alley['筹码'], 0)) || 0));
        const alleyRisk = clamp(un(alley['追查风险'], 0), 0, 100);
        const alleyFocus = String(un(alley['焦点'], '') || '').trim();
        const highAlleyRisk = alleyRisk >= 60;
        const rep = clamp(readNeon(rz, '当前声望', '主角声望', 0), 0, 10000);
        const exp = clamp(readNeon(rz, '当前曝光度', '曝光度', 0), 0, 100);
        const ch = String(readNeon(rz, '频道状态', '当前频段', '关播') || '关播');
        const tier = resolveRepTier(rep).cur.name;
        const trends = Array.isArray(rz['热搜词条']) ? rz['热搜词条'].slice(-3) : [];
        const opinion = clamp(un(agency['舆情'], 0), 0, 100);
        const crisis = String(un(agency['危机'], '无') || '无').trim();
        const hasCrisis = !!(crisis && crisis !== '无') || opinion >= 50;
        const streak = clamp(un(agency['PK连胜'], 0), 0, 99);
        const signed = Array.isArray(agency['签约']) ? agency['签约'].filter(Boolean).slice(0, 3) : [];
        const contracts = (aArc['经纪约'] && typeof aArc['经纪约'] === 'object') ? aArc['经纪约'] : {};
        const prLogs = Array.isArray(aArc['公关流水']) ? aArc['公关流水'].slice(-3).reverse() : [];
        const coins = getPlayerCoins(sd);
        const curDay = getNeonGameDay(sd);
        const lastSettleDay = String(aArc['上次结算日'] || '').trim();
        const canSettleDiv = !!(signed.length > 0 && curDay && lastSettleDay !== curDay);
        const lastSettleNote = String(aArc['上次结算摘要'] || '').trim();
        const inv = buildNeonChallengeInvite(sd, rz);
        const { counts } = getActiveSignedPassives(sd);
        const pkMult = getNeonPkMultiplier(streak, counts.pk);
        const rf = clamp(un(band['裂痕'], 0), 0, 100);

        const coinBarHtml = `<div class="nj-neon-coin-bar" style="margin-bottom:8px"><span>🪙 弦币：<b class="nj-np-coin">${coins.toLocaleString()}</b></span><span>声望 ${rep} · 曝光 ${exp}%</span></div>`;

        const challengeHtml =
          `<details class="nj-np-ticket"${inv.accepted ? '' : ' open'}>` +
            `<summary><span>🎟 ${inv.isTierBreak ? '破层黑胶战书' : '黑胶票根 · 踢馆邀约'}</span><span style="font-size:10px;opacity:.85">${esc(inv.badgeText)}${inv.accepted ? ' · 已接' : ''}</span></summary>` +
            `<div class="nj-np-ticket-bd">` +
              `<div style="font-size:11px;opacity:.92">${esc(inv.desc)}</div>` +
              `<div>` +
                (inv.accepted
                  ? `<span class="nj-np-ok" style="font-size:10.5px;font-weight:800">✓ 已接下战书并写入 /任务</span>`
                  : `<button type="button" class="nj-np-mini sign" data-neon-phone="challenge-accept">📌 接下战书入 /任务</button>`) +
              `</div>` +
            `</div>` +
          `</details>`;

        const tabsHtml =
          `<div class="nj-np-tabs is-3col">` +
            `<button type="button" class="nj-np-tab${neonPhoneTab === 'pr' ? ' on' : ''}" data-neon-phone="tab" data-tab="pr"><span class="nj-np-tab-full">🚨 热搜公关</span><span class="nj-np-tab-short">公关</span>${hasCrisis ? ' ●' : ''}</button>` +
            `<button type="button" class="nj-np-tab${neonPhoneTab === 'pk' ? ' on' : ''}" data-neon-phone="tab" data-tab="pk"><span class="nj-np-tab-full">🎙 连麦签约</span><span class="nj-np-tab-short">签约</span></button>` +
            `<button type="button" class="nj-np-tab${neonPhoneTab === 'dark' ? ' on' : ''}" data-neon-phone="tab" data-tab="dark"><span class="nj-np-tab-full">🕶 暗网黑市</span><span class="nj-np-tab-short">黑市</span>${highAlleyRisk ? ' ●' : ''}</button>` +
          `</div>`;

        if (neonPhoneTab === 'dark') {
          const riskStage = alleyRisk >= 85 ? 'crit' : (alleyRisk >= 60 ? 'warn' : 'safe');
          const riskLabel = alleyRisk >= 85 ? '爆雷临界（≥85引爆塌房）' : (alleyRisk >= 60 ? '风声紧（四科/财阀盯梢）' : '灰度潜行安全');
          const tasks = (sd['任务'] && typeof sd['任务'] === 'object') ? sd['任务'] : {};
          const ownedCyber = Array.isArray(uArc['义体库']) ? uArc['义体库'] : [];
          const darkLogs = Array.isArray(uArc['流水']) ? uArc['流水'].slice(-3).reverse() : [];
          const showAllBm = !!P.__njNeonDarkShowAll;
          const visibleBm = showAllBm ? BLACKMARKET_SHELF : BLACKMARKET_SHELF.slice(0, 8);
          const restBmCount = Math.max(0, BLACKMARKET_SHELF.length - 8);
          const payChip = neonDarkPayMode === 'chip';
          const canWipe = coins >= HACKER_WIPE_COST && alleyRisk > 0;

          const bountyRows = DARKWEB_BOUNTIES.map(b => {
            const ex = tasks[b.title];
            const accepted = !!(ex && String(un(ex['状态'], '')) === '进行中');
            return `<div class="nj-np-row">` +
              `<div style="min-width:0;flex:1"><div style="font-weight:700;font-size:11.5px">${esc(b.title)}</div>` +
              `<div style="font-size:10px;opacity:.76">${esc(b.reward)} · 风险+${b.risk} · ${esc(b.desc)}</div></div>` +
              `<div style="flex-shrink:0">${accepted
                ? `<span class="nj-np-ok" style="font-size:10px;font-weight:800">✓ 已接</span>`
                : `<button type="button" class="nj-np-mini sign" data-neon-phone="dw-accept" data-id="${esc(b.id)}">接单</button>`}</div>` +
            `</div>`;
          }).join('');

          const shelfRows = visibleBm.map(it => {
            const bal = payChip ? alleyChips : coins;
            const lack = bal < it.cost;
            const unit = payChip ? '筹码' : '🪙';
            const owned = it.kind === 'cyber' && ownedCyber.indexOf(it.name) >= 0;
            const riskTag = it.risk < 0 ? `风险${it.risk}` : `风险+${it.risk}`;
            return `<div class="nj-np-row">` +
              `<div style="min-width:0;flex:1">` +
                `<div style="font-weight:700;font-size:11.5px">${esc(it.name)} <span class="nj-np-passive">${esc(it.tag)}</span>${owned ? ' <span class="nj-np-ok" style="font-size:10px">[已入库]</span>' : ''}</div>` +
                `<div style="font-size:10px;opacity:.75">${esc(it.desc)} · ${riskTag}</div>` +
              `</div>` +
              `<div style="flex-shrink:0"><button type="button" class="nj-np-mini${it.kind === 'dirt' ? ' pk' : ' gift'}" data-neon-phone="bm-buy" data-id="${esc(it.id)}"${lack ? ` disabled title="${payChip ? '筹码' : '弦币'}余额不足"` : ''}>${it.cost}${unit}</button></div>` +
            `</div>`;
          }).join('');

          const bmMoreHtml = restBmCount > 0
            ? `<button type="button" class="nj-np-more-btn" data-neon-phone="toggle-dark-all">${showAllBm ? '收起黑市货架 ▲' : `展开更多黑市货品（+${restBmCount} / 共 ${BLACKMARKET_SHELF.length} 件）▼`}</button>`
            : '';

          const darkLogHtml = darkLogs.length
            ? `<div style="font-size:10px;opacity:.82;border-top:1px dashed rgba(100,116,139,.25);padding-top:5px;display:flex;flex-direction:column;gap:2px"><div style="font-weight:700">最近暗巷流水</div>${darkLogs.map(l => `<div>· ${esc(l)}</div>`).join('')}</div>`
            : '';

          return coinBarHtml + tabsHtml +
            `<div class="nj-np-card">` +
              `<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;font-size:11.5px">` +
                `<span>🕶 暗巷态：<b>${esc(alleyState)}</b></span>` +
                `<span>🎰 黑市筹码：<b class="nj-np-coin">${alleyChips.toLocaleString()}</b></span>` +
              `</div>` +
              (alleyFocus ? `<div style="font-size:10.5px;opacity:.88;border-left:2px solid #00F5D4;padding-left:6px">暗巷焦点：${esc(alleyFocus)}</div>` : '') +
              `<div class="nj-np-op-wrap">` +
                `<div style="display:flex;justify-content:space-between;font-size:11px;font-weight:800"><span>灰度追查风险 TRACE RISK</span><span class="nj-np-op-val ${riskStage}">${alleyRisk}/100 · ${riskLabel}</span></div>` +
                `<div class="nj-np-op-bar"><div class="nj-np-op-fill ${riskStage}" style="width:${alleyRisk}%"></div><span class="nj-np-op-mark" style="left:60%"></span><span class="nj-np-op-mark crit" style="left:85%"></span></div>` +
                `<div style="display:flex;justify-content:space-between;font-size:9.5px;opacity:.68"><span>0 潜行</span><span>60 风声紧</span><span>85 爆雷塌房</span><span>100</span></div>` +
              `</div>` +
              (highAlleyRisk ? `<div class="nj-np-crisis"><b>⚠ 高风险洗白预警</b>：当前追查风险 ≥60，继续强洗筹码极易引爆表频塌房，建议先雇黑客抹痕！</div>` : '') +
              `<div style="display:flex;gap:5px;flex-wrap:wrap">` +
                `<button type="button" class="nj-np-mini" data-neon-phone="chip-buy" data-amt="100"${coins < 100 ? ' disabled' : ''}>买100筹码</button>` +
                `<button type="button" class="nj-np-mini" data-neon-phone="chip-buy" data-amt="500"${coins < 500 ? ' disabled' : ''}>买500筹码</button>` +
                `<button type="button" class="nj-np-mini gift" data-neon-phone="chip-sell" data-amt="100"${alleyChips < 100 ? ' disabled' : ''} title="含15%折损，且追查风险+8">洗100→85🪙</button>` +
                `<button type="button" class="nj-np-mini sign" data-neon-phone="hacker-wipe"${canWipe ? '' : ' disabled title="需350弦币且风险>0"'}>💻 黑客抹痕(-${HACKER_WIPE_DROP}风险/${HACKER_WIPE_COST}🪙)</button>` +
              `</div>` +
            `</div>` +
            `<div class="nj-np-card">` +
              `<div style="font-weight:800;font-size:12px">暗网悬赏板（一键接单入 /任务 · 发悬赏 ${DARKWEB_POST_COST}🪙）</div>` +
              `<div>${bountyRows}</div>` +
              `<div style="display:flex;gap:5px;flex-wrap:wrap;margin-top:3px">` +
                `<input type="text" data-neon-input="dw-bounty-title" placeholder="发暗网悬赏（填目标或情报需求）" maxlength="28" style="flex:1;min-width:120px;padding:5px 7px;font-size:11px;border:1px solid rgba(148,163,184,.38);border-radius:6px;background:rgba(15,23,42,.55);color:inherit">` +
                `<button type="button" class="nj-np-mini pk" data-neon-phone="dw-post"${coins < DARKWEB_POST_COST ? ' disabled title="弦币余额不足"' : ''}>发悬赏 ${DARKWEB_POST_COST}🪙</button>` +
              `</div>` +
            `</div>` +
            `<div class="nj-np-card">` +
              `<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap">` +
                `<span style="font-weight:800;font-size:12px">黑市货架（义体超频 / 公关黑料）</span>` +
                `<button type="button" class="nj-np-mini${payChip ? ' gift' : ''}" data-neon-phone="dark-pay-toggle">支付：${payChip ? '🎰 筹码' : '🪙 弦币'} ⇄</button>` +
              `</div>` +
              `<div>${shelfRows}</div>` +
              bmMoreHtml +
              darkLogHtml +
            `</div>`;
        }

        if (neonPhoneTab === 'pr') {
          const opStage = opinion >= 80 ? 'crit' : (opinion >= 50 ? 'warn' : 'safe');
          const opStageLabel = opinion >= 80 ? '塌房临界（≥80）' : (opinion >= 50 ? '公关预警（≥50）' : '舆情可控');
          const trendHtml = trends.length
            ? trends.map(t => {
                const clean = String(t || '').trim().replace(/^#+/, '');
                return clean ? `<span class="nj-neon-lh-chip">#${esc(clean)}</span>` : '';
              }).filter(Boolean).join('')
            : '<span style="font-size:11px;opacity:.65">当前风平浪静，暂无挂榜热搜</span>';
          const prCards = PR_STRATEGIES.map(s => {
            const lack = s.cost > 0 && coins < s.cost;
            return `<button type="button" class="nj-np-pr-btn" data-neon-phone="pr-pick" data-id="${esc(s.id)}"${lack ? ' disabled title="弦币余额不足"' : ''}>` +
              `<div class="nj-np-pr-meta"><b>${esc(s.title)}</b><span>${esc(s.desc)}${lack ? '（余额不足）' : ''}</span></div>` +
              `<span class="nj-np-price${s.cost === 0 ? ' free' : ''}">${s.cost > 0 ? s.cost + '🪙' : '免费'}</span>` +
            `</button>`;
          }).join('');
          const prLogHtml = prLogs.length
            ? `<div style="font-size:10px;opacity:.82;border-top:1px dashed rgba(100,116,139,.25);padding-top:5px;display:flex;flex-direction:column;gap:2px">` +
                `<div style="font-weight:700">最近公关流水</div>` +
                prLogs.map(l => `<div>· ${esc(l)}</div>`).join('') +
              `</div>`
            : '';
          const riftBanner = rf >= 60
            ? `<div class="nj-np-crisis" style="border-left-color:#FFB020;background:rgba(255,176,32,.12)"><b>⚡ 乐队裂痕联动警报（${rf}/100）</b>：建议前往大本营「Livehouse 排练与重力场台」执行零场租合宿疏导。</div>`
            : '';
          return coinBarHtml + tabsHtml +
            `<div class="nj-np-card">${challengeHtml}</div>` +
            `<div class="nj-np-card">` +
              `<div style="display:flex;justify-content:space-between;font-size:11px;opacity:.85"><span>频道：<b>${esc(ch)}</b> · ${esc(tier)}</span><span>签约 ${signed.length}/3</span></div>` +
              `<div class="nj-np-op-wrap">` +
                `<div style="display:flex;justify-content:space-between;font-size:11px;font-weight:800"><span>舆情压力 OPINION</span><span class="nj-np-op-val ${opStage}">${opinion}/100 · ${opStageLabel}</span></div>` +
                `<div class="nj-np-op-bar"><div class="nj-np-op-fill ${opStage}" style="width:${opinion}%"></div><span class="nj-np-op-mark" style="left:50%"></span><span class="nj-np-op-mark crit" style="left:80%"></span></div>` +
                `<div style="display:flex;justify-content:space-between;font-size:9.5px;opacity:.68"><span>0 安全</span><span>50 公关中</span><span>80 塌房</span><span>100</span></div>` +
              `</div>` +
              `<div class="nj-neon-lh-chips">${trendHtml}</div>` +
              (crisis !== '无'
                ? `<div class="nj-np-crisis"><b>⚠ 演艺危机状态：${esc(crisis)}</b><div style="margin-top:5px"><button type="button" class="nj-np-mini" data-neon-phone="crisis-clear">✓ 手动标记危机已平息</button></div></div>`
                : `<div style="font-size:11px;opacity:.75">演艺危机状态：<b>无</b>（舆情 ≥50 自动进公关中，≥80 进塌房）</div>`) +
              riftBanner +
            `</div>` +
            `<div class="nj-np-card">` +
              `<div style="font-weight:800;font-size:12px">公关选策（直扣弦币、降舆情并回推危机状态）</div>` +
              `<div class="nj-np-pr-list">${prCards}</div>` +
              prLogHtml +
            `</div>`;
        }

        const merged = buildMergedChart(rz, sd);
        const topList = merged.slice(0, 8);
        const restList = merged.slice(8);
        const curGift = NEON_GIFT_TIERS[neonGiftTierIdx] || NEON_GIFT_TIERS[0];

        const giftSelectorHtml = `<div class="nj-np-gift-bar">` +
          `<span style="font-size:10.5px;font-weight:700;opacity:.85">打赏档位：</span>` +
          NEON_GIFT_TIERS.map((g, idx) =>
            `<button type="button" class="nj-np-mini${idx === neonGiftTierIdx ? ' gift' : ''}" data-neon-phone="gift-tier" data-idx="${idx}" title="${esc(g.tag)}">${esc(g.label)} ${g.cost}🪙</button>`
          ).join('') +
        `</div>`;

        const renderArtist = it => {
          const isSigned = signed.indexOf(it.name) >= 0;
          const canSign = !isSigned && signed.length < 3 && coins >= NEON_SIGN_COST;
          const lackSign = !isSigned && signed.length < 3 && coins < NEON_SIGN_COST;
          const lackGift = coins < curGift.cost;
          const passive = getArtistPassive(it.name);
          const driftTag = it.delta > 0 ? ` <span class="nj-np-up">▲+${it.delta}</span>` : (it.delta < 0 ? ` <span class="nj-np-dn">▼${it.delta}</span>` : '');
          return `<div class="nj-np-row">` +
            `<div style="min-width:0;flex:1"><div style="font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(it.name)}${isSigned ? ' <span class="nj-np-ok" style="font-size:10px">[已签]</span>' : ''}<span class="nj-np-passive">${esc(passive.label)}</span></div><div style="font-size:10px;opacity:.7">${esc(it.tag)} · ${it.score}${driftTag}</div></div>` +
            `<div style="display:flex;gap:4px;flex-shrink:0;align-items:center">` +
              `<button type="button" class="nj-np-mini pk" data-neon-phone="pk-go" data-name="${esc(it.name)}" title="打开双屏连麦 PK 直播间">连麦PK</button>` +
              `<button type="button" class="nj-np-mini" data-neon-phone="pk-text" data-name="${esc(it.name)}" style="font-size:9.5px;opacity:.75;padding:2px 5px" title="仅发聊天框纯文字直演">文字直演</button>` +
              `<button type="button" class="nj-np-mini gift" data-neon-phone="gift-go" data-name="${esc(it.name)}"${lackGift ? ` disabled title="需 ${curGift.cost} 弦币，余额不足"` : ` title="${esc(curGift.tag)}"`}>${esc(curGift.label)}</button>` +
              (isSigned
                ? `<button type="button" class="nj-np-mini" data-neon-phone="sign-del" data-name="${esc(it.name)}">解约</button>`
                : `<button type="button" class="nj-np-mini sign" data-neon-phone="sign-add" data-name="${esc(it.name)}"${canSign ? '' : ` disabled title="${lackSign ? '签约预付款需 500 弦币，余额不足' : '签约已满 3 人'}"`}>签约${NEON_SIGN_COST}</button>`) +
            `</div>` +
          `</div>`;
        };

        const slotMeta = [
          { cls: 's0', tag: 'SLOT 01 · GOLD' },
          { cls: 's1', tag: 'SLOT 02 · CYAN' },
          { cls: 's2', tag: 'SLOT 03 · MAGENTA' }
        ];
        const signedHtml = `<div class="nj-np-slots">` + slotMeta.map((sm, idx) => {
          const nm = signed[idx];
          if (!nm) {
            return `<div class="nj-np-slot ${sm.cls} empty"><span class="nj-np-slot-k">${sm.tag}</span><span style="opacity:.65">空位待签（${NEON_SIGN_COST}🪙）</span></div>`;
          }
          const p = getArtistPassive(nm);
          const curDisp = String(contracts[nm] || '商单');
          const dispBtns = NEON_DISPATCH_TYPES.map(d =>
            `<button type="button" class="nj-np-disp${curDisp === d.key ? ' on' : ''}" data-neon-phone="dispatch-set" data-name="${esc(nm)}" data-type="${esc(d.key)}" title="${esc(d.hint)}">${esc(d.label)}</button>`
          ).join('');
          return `<div class="nj-np-slot ${sm.cls}">` +
            `<span class="nj-np-slot-k">${sm.tag}</span>` +
            `<b>${esc(nm)}</b>` +
            `<span style="font-size:9.5px;opacity:.85">${esc(p.label)}</span>` +
            `<div class="nj-np-disp-row">${dispBtns}</div>` +
            `<button type="button" class="nj-np-mini" style="margin-top:2px" data-neon-phone="sign-del" data-name="${esc(nm)}" title="${esc(p.desc)}">解约 ×</button>` +
          `</div>`;
        }).join('') + `</div>`;

        const settleBtnHtml = signed.length > 0
          ? (canSettleDiv
              ? `<button type="button" class="nj-np-mini sign" style="width:100%;padding:6px 8px" data-neon-phone="settle-dividends">💰 一键结算今日通告分成入 /主角/弦币（${esc(curDay)}）</button>`
              : `<div style="font-size:10px;opacity:.75">${curDay ? `✓ ${esc(curDay)} 通告分成已结算（跨日刷新）` : '等待纪年日期推进后可结算通告分成'}</div>`)
          : '';

        const showAllArtists = !!P.__njNeonPhoneShowAll;
        const moreBlock = restList.length
          ? (showAllArtists
              ? `<div style="margin-top:4px">${restList.slice(0, 30).map(renderArtist).join('')}</div><button type="button" class="nj-np-more-btn" data-neon-phone="toggle-all">收起更多艺人 ▲</button>`
              : `<button type="button" class="nj-np-more-btn" data-neon-phone="toggle-all">展开更多艺人（+${Math.min(30, restList.length)} / 共 ${merged.length} 位）▼</button>`)
          : '';

        const curSlot = getNeonTimeSlot(sd);
        const signedSynergy = safeGetNeonTeamSynergyState(sd, signed);
        const signedSynergyHtml = buildNeonSynergyBannerHtml(signedSynergy, signed.length, '旗下艺人');
        const signedDrawersHtml = signed.length
          ? `<div style="display:flex;flex-direction:column;gap:5px;margin-top:4px">` +
              signedSynergyHtml +
              signed.map(nm => buildNeonGrowthDrawerHtml({
                sd, name: nm, roleHint: String(contracts[nm] || '签约艺人'),
                memberNames: signed, scope: 'phone', synergyState: signedSynergy, coins, curSlot
              })).join('') +
            `</div>`
          : `<div style="font-size:10.5px;opacity:.75;padding:5px 7px;border:1px dashed rgba(148,163,184,.32);border-radius:6px">暂无签约艺人：从下方动态榜签约后，可在此原地展开个人养成抽屉（唱功/台风/控场/心态特训与免费绝活刻录）。</div>`;

        return coinBarHtml + tabsHtml +
          `<div class="nj-np-card">` +
            `<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;font-size:11.5px">` +
              `<span>🔥 连麦 PK 连胜：<b class="nj-np-coin">${streak}</b> 连胜</span>` +
              `<span class="nj-np-ok" style="font-weight:800">赏金倍率 ×${pkMult.toFixed(2)}</span>` +
            `</div>` +
            challengeHtml +
          `</div>` +
          `<div class="nj-np-card">` +
            `<div style="font-weight:800;font-size:12px">旗下签约艺人（${signed.length}/3 · 指派通告、个人养成与跨日分成）</div>` +
            signedHtml +
            signedDrawersHtml +
            settleBtnHtml +
            (lastSettleNote ? `<div class="nj-np-note" style="font-size:10.5px">💰 ${esc(lastSettleNote)}</div>` : '') +
          `</div>` +
          `<div class="nj-np-card">` +
            `<div style="font-weight:800;font-size:12px">极乐 78 人动态榜 · 连麦 PK 与三档打赏</div>` +
            giftSelectorHtml +
            `<div>${topList.map(renderArtist).join('')}</div>` +
            moreBlock +
          `</div>`;
      } finally {
        _renderingNeonPhone = false;
      }
    }

    const NEON_PHONE_STYLE_ID = 'nj-neon-phone-style-v1';
    const NEON_PHONE_CSS = `
#nj-phone-shell .nj-neon-coin-bar{ display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap; padding:7px 10px; background:linear-gradient(90deg,rgba(217,186,130,.16),rgba(0,245,212,.08)); border:1px solid rgba(217,186,130,.42); border-radius:8px; font-size:12px; font-family:"JetBrains Mono","Consolas","Microsoft YaHei",monospace; }
#nj-phone-shell .nj-neon-lh-chips{ display:flex; flex-wrap:wrap; gap:5px; }
#nj-phone-shell .nj-neon-lh-chip{ display:inline-flex; align-items:center; padding:2px 8px; border-radius:999px; font-size:12px; font-weight:700; background:rgba(255,23,107,.12); border:1px solid rgba(255,23,107,.34); color:#C81E4B; }
#nj-phone-shell .nj-np-tabs{ display:grid; grid-template-columns:1fr 1fr; gap:7px; margin-bottom:9px; }
#nj-phone-shell .nj-np-tabs.is-3col{ grid-template-columns:repeat(3,minmax(0,1fr)); gap:6px; }
#nj-phone-shell .nj-np-tab{ appearance:none; -webkit-appearance:none; min-height:34px; padding:8px 8px; font-size:12px; font-weight:800; border:1.5px solid rgba(100,116,139,.35); background:rgba(148,163,184,.10); color:inherit; cursor:pointer; border-radius:8px; transition:background .15s,border-color .15s,color .15s; }
#nj-phone-shell .nj-np-tab-short{ display:none; }
@media (max-width:420px){ #nj-phone-shell .nj-np-tabs.is-3col{ gap:4px; } #nj-phone-shell .nj-np-tab{ padding:7px 4px; min-height:34px; font-size:11px; } #nj-phone-shell .nj-np-tab-full{ display:none; } #nj-phone-shell .nj-np-tab-short{ display:inline; } #nj-phone-shell .nj-np-mini, #nj-phone-shell .nj-np-disp{ min-height:34px; } }
#nj-phone-shell .nj-np-tab.on{ background:linear-gradient(135deg,#FF176B,#D9165E); border-color:#FF176B; color:#FFF; box-shadow:0 2px 8px rgba(255,23,107,.28); }
#nj-phone-shell .nj-np-card{ border:1px solid rgba(100,116,139,.25); background:rgba(148,163,184,.06); border-radius:10px; padding:10px 11px; margin-bottom:9px; display:flex; flex-direction:column; gap:7px; }
#nj-phone-shell .nj-np-op-wrap{ display:flex; flex-direction:column; gap:4px; }
#nj-phone-shell .nj-np-op-bar{ position:relative; height:9px; border-radius:999px; background:rgba(100,116,139,.24); overflow:hidden; }
#nj-phone-shell .nj-np-op-fill{ height:100%; border-radius:999px; transition:width .2s ease; }
#nj-phone-shell .nj-np-op-fill.safe{ background:linear-gradient(90deg,#00B8A9,#00F5D4); }
#nj-phone-shell .nj-np-op-fill.warn{ background:linear-gradient(90deg,#F59E0B,#FFB020); }
#nj-phone-shell .nj-np-op-fill.crit{ background:linear-gradient(90deg,#FF176B,#FF1F4B); }
#nj-phone-shell .nj-np-op-mark{ position:absolute; top:0; bottom:0; width:1.5px; background:rgba(255,176,32,.85); }
#nj-phone-shell .nj-np-op-mark.crit{ background:rgba(255,31,75,.95); }
#nj-phone-shell .nj-np-op-val.safe{ color:#0D7A6B; }
#nj-phone-shell .nj-np-op-val.warn{ color:#B45309; }
#nj-phone-shell .nj-np-op-val.crit{ color:#C81E4B; }
#nj-phone-shell .nj-np-gift-bar{ display:flex; align-items:center; gap:5px; flex-wrap:wrap; }
#nj-phone-shell .nj-np-disp-row{ display:flex; gap:3px; margin-top:2px; }
#nj-phone-shell .nj-np-disp{ appearance:none; -webkit-appearance:none; flex:1; font-size:9.5px; font-weight:700; padding:2px 3px; border-radius:4px; border:1px solid rgba(100,116,139,.35); background:rgba(148,163,184,.12); color:inherit; cursor:pointer; }
#nj-phone-shell .nj-np-disp.on{ background:#00F5D4; border-color:#00F5D4; color:#08090C; font-weight:900; }
#nj-phone-shell .nj-np-ticket{ border:1.5px dashed #D9BA82; border-left:4px solid #00B8A9; border-radius:8px; background:rgba(217,186,130,.10); overflow:hidden; margin-bottom:2px; }
#nj-phone-shell .nj-np-ticket>summary{ list-style:none; cursor:pointer; display:flex; justify-content:space-between; align-items:center; gap:6px; padding:8px 10px; font-size:12px; font-weight:800; }
#nj-phone-shell .nj-np-ticket>summary::-webkit-details-marker{ display:none; }
#nj-phone-shell .nj-np-ticket-bd{ padding:8px 10px 10px; border-top:1px dashed rgba(217,186,130,.38); font-size:12px; line-height:1.55; display:flex; flex-direction:column; gap:7px; }
#nj-phone-shell .nj-np-crisis{ border-left:3px solid #FF1F4B; background:rgba(255,31,75,.12); padding:7px 9px; border-radius:6px; font-size:12px; }
#nj-phone-shell .nj-np-passive{ display:inline-block; font-size:9.5px; font-weight:700; padding:1px 5px; border-radius:4px; background:rgba(109,40,217,.11); border:1px solid rgba(109,40,217,.38); color:#6D28D9; margin-left:4px; }
#nj-phone-shell .nj-np-ok, #nj-phone-shell .nj-np-up, #nj-phone-shell .nj-np-link{ color:#0D7A6B; }
#nj-phone-shell .nj-np-note{ color:#0D6E5B; }
#nj-phone-shell .nj-np-dn{ color:#C81E4B; }
#nj-phone-shell .nj-np-coin{ color:#B45309; }
#nj-phone-shell .nj-np-pr-list{ display:flex; flex-direction:column; gap:6px; }
#nj-phone-shell .nj-np-pr-btn{ appearance:none; -webkit-appearance:none; width:100%; display:flex; align-items:center; justify-content:space-between; gap:10px; text-align:left; padding:9px 11px; border:1px solid rgba(100,116,139,.28); border-radius:8px; background:rgba(255,255,255,.55); color:inherit; cursor:pointer; transition:border-color .15s,background .15s; }
#nj-phone-shell .nj-np-pr-btn:hover:not(:disabled){ border-color:#FF176B; background:rgba(255,23,107,.06); }
#nj-phone-shell .nj-np-pr-btn b{ display:block; font-size:12px; font-weight:800; margin-bottom:2px; }
#nj-phone-shell .nj-np-pr-meta{ min-width:0; flex:1; font-size:12px; line-height:1.4; opacity:.92; }
#nj-phone-shell .nj-np-price{ flex-shrink:0; font-family:"JetBrains Mono","Consolas","Microsoft YaHei",monospace; font-size:12px; font-weight:900; padding:3px 8px; border-radius:999px; background:rgba(217,186,130,.22); border:1px solid rgba(217,186,130,.55); color:#92400E; }
#nj-phone-shell .nj-np-price.free{ background:#00A896; color:#FFF; border-color:#00A896; }
#nj-phone-shell .nj-np-slots{ display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:6px; }
@media (max-width:420px){ #nj-phone-shell .nj-np-slots{ grid-template-columns:1fr; } }
#nj-phone-shell .nj-np-slot{ padding:7px 8px; border:1.5px solid rgba(100,116,139,.30); border-radius:6px; font-size:12px; display:flex; flex-direction:column; gap:2px; }
#nj-phone-shell .nj-np-slot-k{ font-family:"JetBrains Mono","Consolas","Microsoft YaHei",monospace; font-size:12px; letter-spacing:.04em; opacity:.82; }
#nj-phone-shell .nj-np-slot.s0{ border-color:#D9BA82; border-top-width:3px; background:rgba(217,186,130,.12); }
#nj-phone-shell .nj-np-slot.s1{ border-color:#00B8A9; border-top-width:3px; background:rgba(0,245,212,.10); }
#nj-phone-shell .nj-np-slot.s2{ border-color:#FF176B; border-top-width:3px; background:rgba(255,23,107,.10); }
#nj-phone-shell .nj-np-slot.empty{ border-style:dashed; opacity:.72; }
#nj-phone-shell .nj-np-row{ display:flex; align-items:center; justify-content:space-between; gap:6px; padding:6px 0; border-bottom:1px dashed rgba(100,116,139,.22); }
#nj-phone-shell .nj-np-row:last-child{ border-bottom:none; }
#nj-phone-shell .nj-np-mini{ appearance:none; -webkit-appearance:none; font-size:12px; font-weight:700; padding:4px 8px; border-radius:6px; border:1px solid rgba(100,116,139,.38); background:rgba(148,163,184,.14); color:inherit; cursor:pointer; }
#nj-phone-shell .nj-np-mini.pk{ background:#FF176B; border-color:#FF176B; color:#FFF; }
#nj-phone-shell .nj-np-mini.gift{ background:#FFB020; border-color:#FFB020; color:#08090C; font-weight:800; }
#nj-phone-shell .nj-np-mini.sign{ background:#00F5D4; border-color:#00F5D4; color:#08090C; font-weight:800; }
#nj-phone-shell .nj-np-more-btn{ appearance:none; -webkit-appearance:none; width:100%; margin-top:4px; padding:7px 10px; border-radius:8px; border:1px dashed rgba(0,184,169,.5); background:rgba(0,245,212,.08); color:#0D7A6B; font-size:12px; font-weight:800; cursor:pointer; }
#nj-phone-shell .nj-np-pr-btn:disabled, #nj-phone-shell .nj-np-mini:disabled{ opacity:.42; cursor:not-allowed; }
#nj-phone-shell[data-theme="dark"] .nj-np-card, #nj-phone-shell[data-theme="dark"][data-bone="nihong"] .nj-np-card{ background:rgba(15,23,42,.55); border-color:rgba(148,163,184,.22); }
#nj-phone-shell[data-theme="dark"] .nj-np-pr-btn, #nj-phone-shell[data-theme="dark"][data-bone="nihong"] .nj-np-pr-btn{ background:rgba(15,23,42,.72); border-color:rgba(148,163,184,.28); color:#F1F5F9; }
#nj-phone-shell[data-theme="dark"] .nj-np-price, #nj-phone-shell[data-theme="dark"][data-bone="nihong"] .nj-np-price{ color:#FDE68A; background:rgba(217,186,130,.18); }
#nj-phone-shell[data-theme="dark"] .nj-np-passive, #nj-phone-shell[data-theme="dark"][data-bone="nihong"] .nj-np-passive{ background:rgba(167,139,250,.18); border-color:rgba(196,181,253,.5); color:#C4B5FD; }
#nj-phone-shell[data-theme="dark"] .nj-np-ok, #nj-phone-shell[data-theme="dark"][data-bone="nihong"] .nj-np-ok,
#nj-phone-shell[data-theme="dark"] .nj-np-up, #nj-phone-shell[data-theme="dark"][data-bone="nihong"] .nj-np-up,
#nj-phone-shell[data-theme="dark"] .nj-np-link, #nj-phone-shell[data-theme="dark"][data-bone="nihong"] .nj-np-link,
#nj-phone-shell[data-theme="dark"] .nj-np-more-btn, #nj-phone-shell[data-theme="dark"][data-bone="nihong"] .nj-np-more-btn,
#nj-phone-shell[data-theme="dark"] .nj-np-op-val.safe, #nj-phone-shell[data-theme="dark"][data-bone="nihong"] .nj-np-op-val.safe{ color:#00F5D4; }
#nj-phone-shell[data-theme="dark"] .nj-np-op-val.warn, #nj-phone-shell[data-theme="dark"][data-bone="nihong"] .nj-np-op-val.warn{ color:#FFB020; }
#nj-phone-shell[data-theme="dark"] .nj-np-op-val.crit, #nj-phone-shell[data-theme="dark"][data-bone="nihong"] .nj-np-op-val.crit{ color:#FF5C8D; }
#nj-phone-shell[data-theme="dark"] .nj-np-note, #nj-phone-shell[data-theme="dark"][data-bone="nihong"] .nj-np-note{ color:#A7F3D0; }
#nj-phone-shell[data-theme="dark"] .nj-np-dn, #nj-phone-shell[data-theme="dark"][data-bone="nihong"] .nj-np-dn{ color:#FF5C8D; }
#nj-phone-shell[data-theme="dark"] .nj-np-coin, #nj-phone-shell[data-theme="dark"][data-bone="nihong"] .nj-np-coin{ color:#FFB020; }
#nj-phone-shell[data-theme="dark"] .nj-neon-lh-chip, #nj-phone-shell[data-theme="dark"][data-bone="nihong"] .nj-neon-lh-chip{ color:#FF7AA8; }
#nj-phone-shell .nj-neon-growth-drawer{ border:1px solid rgba(100,116,139,.32); border-radius:8px; background:rgba(148,163,184,.08); overflow:hidden; }
#nj-phone-shell .nj-neon-growth-drawer.nj-neon-growth-caution{ border-color:rgba(255,31,75,.65); background:rgba(255,31,75,.08); }
#nj-phone-shell .nj-neon-growth-head{ list-style:none; cursor:pointer; display:flex; align-items:center; gap:8px; padding:7px 9px; }
#nj-phone-shell .nj-neon-growth-head::-webkit-details-marker{ display:none; }
#nj-phone-shell .nj-neon-growth-avatar{ width:34px; height:34px; border-radius:6px; overflow:hidden; flex-shrink:0; display:inline-flex; align-items:center; justify-content:center; background:linear-gradient(135deg,#00B8A9,#FF176B); color:#FFF; font-weight:900; font-size:14px; border:1.5px solid rgba(217,186,130,.65); }
#nj-phone-shell .nj-neon-growth-avatar img{ width:100%; height:100%; object-fit:cover; display:block; filter:none; }
#nj-phone-shell .nj-neon-growth-bars{ display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:5px 8px; }
#nj-phone-shell .nj-neon-growth-bar{ display:flex; align-items:center; gap:5px; font-size:12px; }
#nj-phone-shell .nj-neon-growth-bar>div{ flex:1; height:6px; border-radius:999px; background:rgba(100,116,139,.24); overflow:hidden; }
#nj-phone-shell .nj-neon-growth-bar>div>i{ display:block; height:100%; background:linear-gradient(90deg,#00F5D4,#D9BA82); border-radius:999px; }
#nj-phone-shell .nj-neon-growth-actions{ display:flex; flex-wrap:wrap; gap:5px; }
#nj-phone-shell .nj-neon-growth-caution{ font-size:12px; font-weight:800; color:#C81E4B; background:rgba(255,31,75,.12); border-left:3px solid #FF1F4B; padding:3px 7px; border-radius:4px; }
#nj-phone-shell .nj-neon-growth-sig{ font-size:12px; color:#0D7A6B; background:rgba(0,245,212,.10); border:1px solid rgba(0,184,169,.32); padding:3px 7px; border-radius:5px; }
#nj-phone-shell[data-theme="dark"] .nj-neon-growth-drawer{ background:rgba(15,23,42,.62); border-color:rgba(148,163,184,.26); }
#nj-phone-shell[data-theme="dark"] .nj-neon-growth-caution{ color:#FF7AA8; }
#nj-phone-shell[data-theme="dark"] .nj-neon-growth-sig{ color:#00F5D4; }
`;
    function ensureNeonPhoneStyle() {
      if (!doc || !doc.head) return;
      if (doc.getElementById(NEON_PHONE_STYLE_ID)) return;
      const st = doc.createElement('style');
      st.id = NEON_PHONE_STYLE_ID;
      st.textContent = NEON_PHONE_CSS;
      doc.head.appendChild(st);
    }

    let _phoneRefreshTimer = 0;
    let _refreshingPhone = false;
    const _neonPhonePendingTimers = new Set();
    function scheduleNeonPhoneTimer(fn, ms) {
      const id = setTimeout(() => {
        _neonPhonePendingTimers.delete(id);
        try { if (typeof fn === 'function') fn(); } catch (e) {}
      }, ms || 0);
      _neonPhonePendingTimers.add(id);
      return id;
    }
    function clearNeonPhoneTimers() {
      if (_phoneRefreshTimer) {
        try { clearTimeout(_phoneRefreshTimer); } catch (e) {}
        _phoneRefreshTimer = 0;
      }
      if (_neonPhonePendingTimers.size) {
        _neonPhonePendingTimers.forEach(id => { try { clearTimeout(id); } catch (e) {} });
        _neonPhonePendingTimers.clear();
      }
      _refreshingPhone = false;
      _renderingNeonPhone = false;
      _syncingNeonBadge = false;
    }

    function refreshPhoneView() {
      if (_refreshingPhone) return;
      clearNeonPhoneTimers();
      _phoneRefreshTimer = setTimeout(() => {
        _phoneRefreshTimer = 0;
        if (_refreshingPhone) return;
        _refreshingPhone = true;
        try {
          const btn = doc.querySelector('#nj-phone-shell [data-njp="refresh"]');
          if (btn) btn.click();
        } finally {
          _refreshingPhone = false;
        }
      }, 0);
    }

    function bindNeonPhoneEvents() {
      if (P.__njNeonPhoneClickFn && doc && typeof doc.removeEventListener === 'function') {
        try { doc.removeEventListener('click', P.__njNeonPhoneClickFn); } catch (e) {}
      }
      if (P.__njNeonImgErrFn && doc && typeof doc.removeEventListener === 'function') {
        try { doc.removeEventListener('error', P.__njNeonImgErrFn, true); } catch (e) {}
      }
      const onNeonImgError = e => {
        const img = e && e.target;
        if (!img || img.tagName !== 'IMG' || !img.hasAttribute('data-neon-fallback')) return;
        const fb = String(img.getAttribute('data-neon-fallback') || '').trim();
        if (fb && img.getAttribute('src') !== fb) {
          img.setAttribute('data-neon-fallback', '');
          img.setAttribute('src', fb);
          return;
        }
        img.removeAttribute('data-neon-fallback');
        const box = img.parentElement;
        img.style.display = 'none';
        if (box && !box.querySelector('.nj-neon-avatar-init')) {
          const sp = doc.createElement('span');
          sp.className = 'nj-neon-avatar-init';
          sp.textContent = String(box.getAttribute('data-neon-initial') || img.getAttribute('alt') || '★').slice(0, 1);
          box.appendChild(sp);
        }
      };
      P.__njNeonImgErrFn = onNeonImgError;
      if (doc && typeof doc.addEventListener === 'function') {
        doc.addEventListener('error', onNeonImgError, true);
      }
      P.__njNeonPhoneBound = true;
      let _neonPhoneBusy = false;
      let _lastNeonActAt = 0;
      const onNeonPhoneClick = e => {
        const el = e.target && e.target.closest ? e.target.closest('[data-neon-phone]') : null;
        if (!el || el.disabled || _neonPhoneBusy) return;
        const act = el.getAttribute('data-neon-phone');
        const now = Date.now();
        if (act !== 'tab' && act !== 'toggle-all' && act !== 'gift-tier' && act !== 'toggle-dark-all' && act !== 'dark-pay-toggle') {
          if (now - _lastNeonActAt < 80) return;
          _lastNeonActAt = now;
        }
        _neonPhoneBusy = true;
        try {
          const phone = getPhoneApi();
          if (act === 'tab') {
            const t = el.getAttribute('data-tab');
            neonPhoneTab = (t === 'pk' || t === 'dark') ? t : 'pr';
            refreshPhoneView();
            return;
          }
          if (act === 'toggle-all') {
            P.__njNeonPhoneShowAll = !P.__njNeonPhoneShowAll;
            refreshPhoneView();
            return;
          }
          if (act === 'toggle-dark-all') {
            P.__njNeonDarkShowAll = !P.__njNeonDarkShowAll;
            refreshPhoneView();
            return;
          }
          if (act === 'dark-pay-toggle') {
            neonDarkPayMode = neonDarkPayMode === 'chip' ? 'coin' : 'chip';
            refreshPhoneView();
            return;
          }
          if (act === 'chip-buy') {
            const amt = Math.max(100, Math.round(Number(el.getAttribute('data-amt')) || 100));
            const ok = writeNeonStat(sd => {
              const { alley } = ensureNeonPlayNodes(sd);
              if (!spendPlayerCoins(sd, amt)) return false;
              alley['筹码'] = Math.max(0, Math.round(Number(un(alley['筹码'], 0)) || 0)) + amt;
              const dayTag = getNeonGameDay(sd) || '当前';
              alley['档案']['流水'].push(`${dayTag} 兑入筹码 +${amt}(-${amt}🪙)`);
              if (alley['档案']['流水'].length > 8) alley['档案']['流水'] = alley['档案']['流水'].slice(-8);
              syncNeonDeskSummary(sd, `买入筹码+${amt}(前端已结算)`, '暗巷');
            });
            if (ok) syncNeonPhoneBadge();
            refreshPhoneView();
            return;
          }
          if (act === 'chip-sell') {
            const amt = Math.max(100, Math.round(Number(el.getAttribute('data-amt')) || 100));
            const backCoins = Math.round(amt * 0.85);
            const ok = writeNeonStat(sd => {
              const { agency, alley } = ensureNeonPlayNodes(sd);
              const curChips = Math.max(0, Math.round(Number(un(alley['筹码'], 0)) || 0));
              if (curChips < amt) return false;
              alley['筹码'] = curChips - amt;
              addPlayerCoins(sd, backCoins);
              const nextRisk = clamp(un(alley['追查风险'], 0) + 8, 0, 100);
              alley['追查风险'] = nextRisk;
              if (nextRisk >= 85) {
                const curOp = clamp(un(agency['舆情'], 0), 0, 100);
                safeSyncNeonOpinionCrisis(sd, Math.max(0, 80 - curOp));
              } else if (nextRisk >= 60 && String(un(alley['状态'], '无')) === '无') {
                alley['状态'] = '风声紧';
              }
              const dayTag = getNeonGameDay(sd) || '当前';
              alley['档案']['流水'].push(`${dayTag} 洗回弦币 +${backCoins}🪙(-${amt}筹码/风险→${nextRisk})`);
              if (alley['档案']['流水'].length > 8) alley['档案']['流水'] = alley['档案']['流水'].slice(-8);
              syncNeonDeskSummary(sd, `筹码洗回+${backCoins}币 风险→${nextRisk}(前端已结算)`, '暗巷');
            });
            if (ok) syncNeonPhoneBadge();
            refreshPhoneView();
            return;
          }
          if (act === 'hacker-wipe') {
            let riskAfter = 0;
            const ok = writeNeonStat(sd => {
              const { alley } = ensureNeonPlayNodes(sd);
              const curRisk = clamp(un(alley['追查风险'], 0), 0, 100);
              if (curRisk <= 0 || !spendPlayerCoins(sd, HACKER_WIPE_COST)) return false;
              riskAfter = clamp(curRisk - HACKER_WIPE_DROP, 0, 100);
              alley['追查风险'] = riskAfter;
              if (riskAfter < 60 && String(un(alley['状态'], '无')) === '风声紧') alley['状态'] = '无';
              const dayTag = getNeonGameDay(sd) || '当前';
              alley['档案']['流水'].push(`${dayTag} 雇黑客抹痕 风险${curRisk}→${riskAfter}(-${HACKER_WIPE_COST}🪙)`);
              if (alley['档案']['流水'].length > 8) alley['档案']['流水'] = alley['档案']['流水'].slice(-8);
              syncNeonDeskSummary(sd, `黑客抹痕 风险→${riskAfter}(前端已结算)`, '暗巷');
            });
            if (ok) syncNeonPhoneBadge();
            if (ok && phone && typeof phone.sendToChat === 'function') {
              phone.sendToChat(`斥资 ${HACKER_WIPE_COST} 弦币通过暗网雇佣匿名黑客抹除灰度留痕，追查风险降至 ${riskAfter}/100。（前端已自动扣费并降风险，正文仅演剧情严禁重复加减）`);
            }
            refreshPhoneView();
            return;
          }
          if (act === 'dw-accept') {
            const bid = el.getAttribute('data-id');
            const b = DARKWEB_BOUNTIES.find(x => x.id === bid);
            if (!b) return;
            const ok = writeNeonStat(sd => {
              const { alley } = ensureNeonPlayNodes(sd);
              if (!sd['任务'] || typeof sd['任务'] !== 'object') sd['任务'] = {};
              sd['任务'][b.title] = {
                '状态': '进行中',
                '目标与线索': `${b.desc}（赏金：${b.reward}）`,
                '大区': '极乐霓虹界',
                '接取日': getNeonGameDay(sd) || '当前',
                '来源': '极乐霓虹界·暗网悬赏'
              };
              alley['状态'] = '悬赏';
              alley['追查风险'] = clamp(un(alley['追查风险'], 0) + b.risk, 0, 100);
              alley['焦点'] = b.title.replace(/^【暗网悬赏】/, '').slice(0, 36);
              const dayTag = getNeonGameDay(sd) || '当前';
              alley['档案']['悬赏记录'].push(`${dayTag} 接单:${b.title}`);
              if (alley['档案']['悬赏记录'].length > 8) alley['档案']['悬赏记录'] = alley['档案']['悬赏记录'].slice(-8);
              syncNeonDeskSummary(sd, `接暗网单:${alley['焦点']}`, '暗巷');
            });
            if (ok) syncNeonPhoneBadge();
            if (ok && phone && typeof phone.sendToChat === 'function') {
              phone.sendToChat(b.prompt + '（已写入 /任务 与暗巷焦点）');
            }
            refreshPhoneView();
            return;
          }
          if (act === 'dw-post') {
            const box = el.closest ? el.closest('.nj-np-card') : null;
            const inp = box ? box.querySelector('[data-neon-input="dw-bounty-title"]') : null;
            const rawTitle = String((inp && inp.value) || '').trim().slice(0, 28);
            if (!rawTitle) return;
            const fullTitle = `【自发暗网悬赏】${rawTitle}`;
            const ok = writeNeonStat(sd => {
              const { alley } = ensureNeonPlayNodes(sd);
              if (!spendPlayerCoins(sd, DARKWEB_POST_COST)) return false;
              if (!sd['任务'] || typeof sd['任务'] !== 'object') sd['任务'] = {};
              sd['任务'][fullTitle] = {
                '状态': '进行中',
                '目标与线索': `匿名悬赏：${rawTitle}（已托管赏金 ${DARKWEB_POST_COST} 弦币）`,
                '大区': '极乐霓虹界',
                '接取日': getNeonGameDay(sd) || '当前',
                '来源': '极乐霓虹界·暗网发单'
              };
              alley['状态'] = '悬赏';
              alley['追查风险'] = clamp(un(alley['追查风险'], 0) + 10, 0, 100);
              alley['焦点'] = (`发单:${rawTitle}`).slice(0, 36);
              const dayTag = getNeonGameDay(sd) || '当前';
              alley['档案']['悬赏记录'].push(`${dayTag} 发单:${rawTitle}(-${DARKWEB_POST_COST}🪙)`);
              if (alley['档案']['悬赏记录'].length > 8) alley['档案']['悬赏记录'] = alley['档案']['悬赏记录'].slice(-8);
              syncNeonDeskSummary(sd, `发暗网悬赏(-${DARKWEB_POST_COST}币·前端已扣)`, '暗巷');
            });
            if (ok) syncNeonPhoneBadge();
            if (ok && phone && typeof phone.sendToChat === 'function') {
              phone.sendToChat(`在极乐暗网托管 ${DARKWEB_POST_COST} 弦币匿名发布悬赏「${rawTitle}」，静待 L4 暗巷情报贩子与佣兵接单。（前端已自动扣费并写入 /任务，正文严禁重复扣币）`);
            }
            refreshPhoneView();
            return;
          }
          if (act === 'bm-buy') {
            const id = el.getAttribute('data-id');
            const item = BLACKMARKET_SHELF.find(x => x.id === id);
            if (!item) return;
            const useChip = neonDarkPayMode === 'chip';
            let noteText = '';
            const ok = writeNeonStat(sd => {
              const { nz, agency, alley } = ensureNeonPlayNodes(sd);
              if (useChip) {
                const curChips = Math.max(0, Math.round(Number(un(alley['筹码'], 0)) || 0));
                if (curChips < item.cost) return false;
                alley['筹码'] = curChips - item.cost;
              } else {
                if (!spendPlayerCoins(sd, item.cost)) return false;
              }
              const nextRisk = clamp(un(alley['追查风险'], 0) + item.risk, 0, 100);
              alley['追查风险'] = nextRisk;
              if (nextRisk >= 85) {
                const curOp = clamp(un(agency['舆情'], 0), 0, 100);
                safeSyncNeonOpinionCrisis(sd, Math.max(0, 80 - curOp));
              } else if (nextRisk >= 60 && String(un(alley['状态'], '无')) === '无') {
                alley['状态'] = '风声紧';
              }
              const dayTag = getNeonGameDay(sd) || '当前';
              if (alley['档案']['黑市已购'].indexOf(item.name) < 0) alley['档案']['黑市已购'].push(item.name);
              if (item.kind === 'cyber') {
                addNeonBackpackItem(sd, item.name, `${item.itemTag}${item.affix ? ('[' + item.affix + ']') : ''}｜${item.desc}`);
                if (alley['档案']['义体库'].indexOf(item.name) < 0) alley['档案']['义体库'].push(item.name);
                if (item.affix && alley['档案']['义体库'].indexOf(item.affix) < 0) alley['档案']['义体库'].push(item.affix);
                alley['焦点'] = (`入库义体:${item.name}`).slice(0, 36);
                noteText = `从极乐黑市购入「${item.name}」（${item.itemTag}），已装入背包/义体库可在战盘启用义体超频。`;
              } else if (item.kind === 'dirt') {
                const prevOp = clamp(un(agency['舆情'], 0), 0, 100);
                const synced = safeSyncNeonOpinionCrisis(sd, item.dOp || -25);
                const nextOp = synced.opinion;
                if (item.dRep) {
                  const nextRep = clamp(readNeon(nz, '当前声望', '主角声望', 0) + item.dRep, 0, 10000);
                  nz['当前声望'] = nextRep;
                  nz['当前段位'] = resolveRepTier(nextRep).cur.name;
                }
                agency['档案']['公关流水'].push(`${dayTag} 黑市反杀:${item.name}｜舆情${prevOp}→${nextOp}`);
                if (agency['档案']['公关流水'].length > 6) agency['档案']['公关流水'] = agency['档案']['公关流水'].slice(-6);
                const dirtEntry = { id: item.id, name: item.name, tag: item.tag, dOp: item.dOp || -25, dRep: item.dRep || 0, boughtAt: dayTag };
                alley['档案']['黑料库'] = alley['档案']['黑料库'].filter(x => x && (typeof x === 'string' ? x !== item.name : x.name !== item.name));
                alley['档案']['黑料库'].push(dirtEntry);
                if (alley['档案']['黑料库'].length > 6) alley['档案']['黑料库'] = alley['档案']['黑料库'].slice(-6);
                alley['焦点'] = (`黑料入库:${item.name}`).slice(0, 36);
                noteText = `从极乐黑市购得「${item.name}」，已同步存入暗巷黑料库（可带入双屏连麦 PK 绝杀）并反杀压低舆情至 ${nextOp}/100[${agency['危机']}]！`;
              } else {
                addNeonBackpackItem(sd, item.name, item.desc);
                if (item.focus) alley['焦点'] = item.focus.slice(0, 36);
                noteText = `从极乐黑市购入「${item.name}」（追查风险当前 ${nextRisk}/100）。`;
              }
              const unit = useChip ? '筹码' : '🪙';
              alley['档案']['流水'].push(`${dayTag} 购${item.name}(-${item.cost}${unit}/风险→${nextRisk})`);
              if (alley['档案']['流水'].length > 8) alley['档案']['流水'] = alley['档案']['流水'].slice(-8);
              syncNeonDeskSummary(sd, `黑市购:${item.name}(-${item.cost}${unit}·前端已结算)`, '暗巷');
            });
            if (ok) syncNeonPhoneBadge();
            if (ok && noteText && phone && typeof phone.sendToChat === 'function') {
              phone.sendToChat(noteText + '（前端已自动扣费并更新状态/背包，正文仅演剧情严禁重复扣费或加减数值）');
            }
            refreshPhoneView();
            return;
          }
          if (act === 'gift-tier') {
            const idx = clamp(el.getAttribute('data-idx'), 0, NEON_GIFT_TIERS.length - 1);
            neonGiftTierIdx = idx;
            refreshPhoneView();
            return;
          }
          if (act === 'crisis-clear') {
            const ok = writeNeonStat(sd => {
              const { agency } = ensureNeonPlayNodes(sd);
              const curOp = clamp(un(agency['舆情'], 0), 0, 100);
              const drop = curOp >= 30 ? (25 - curOp) : 0;
              safeSyncNeonOpinionCrisis(sd, drop);
              agency['危机'] = '无';
              syncNeonDeskSummary(sd, '危机已平息', '演艺');
            });
            if (ok) syncNeonPhoneBadge();
            refreshPhoneView();
            return;
          }
          if (act === 'challenge-accept') {
            let acceptedPrompt = '';
            const ok = writeNeonStat(sd => {
              const { nz } = ensureNeonPlayNodes(sd);
              const inv = buildNeonChallengeInvite(sd, nz);
              if (!inv) return false;
              if (!sd['任务'] || typeof sd['任务'] !== 'object') sd['任务'] = {};
              sd['任务'][inv.title] = {
                '状态': '进行中',
                '目标与线索': inv.desc,
                '大区': '极乐霓虹界',
                '接取日': getNeonGameDay(sd) || '当前',
                '来源': '极乐霓虹界·踢馆战书'
              };
              syncNeonDeskSummary(sd, '接战书:' + inv.rival);
              acceptedPrompt = inv.prompt;
            });
            if (ok) syncNeonPhoneBadge();
            if (ok && acceptedPrompt && phone && typeof phone.sendToChat === 'function') {
              phone.sendToChat(acceptedPrompt);
            }
            refreshPhoneView();
            return;
          }
          if (act === 'pr-pick') {
            const id = el.getAttribute('data-id');
            const spec = PR_STRATEGIES.find(s => s.id === id);
            if (!spec) return;
            let opAfter = 0;
            let crisisAfter = '无';
            const ok = writeNeonStat(sd => {
              const { nz, band, agency } = ensureNeonPlayNodes(sd);
              if (spec.cost > 0 && !spendPlayerCoins(sd, spec.cost)) return false;
              const prevOp = clamp(un(agency['舆情'], 0), 0, 100);
              const synced = safeSyncNeonOpinionCrisis(sd, spec.dOp);
              const nextOp = synced.opinion;
              opAfter = nextOp;
              crisisAfter = synced.crisis;
              if (spec.dRep) {
                const nextRep = clamp(readNeon(nz, '当前声望', '主角声望', 0) + spec.dRep, 0, 10000);
                nz['当前声望'] = nextRep;
                nz['当前段位'] = resolveRepTier(nextRep).cur.name;
              }
              if (spec.dExp) {
                nz['当前曝光度'] = clamp(readNeon(nz, '当前曝光度', '曝光度', 0) + spec.dExp, 0, 100);
              }
              if (spec.dRe) {
                band['排练度'] = clamp(un(band['排练度'], 0) + spec.dRe, 0, 100);
              }
              if (spec.dropTrend && Array.isArray(nz['热搜词条']) && nz['热搜词条'].length > 0) {
                nz['热搜词条'] = nz['热搜词条'].slice(0, -1);
              }
              const { counts } = getActiveSignedPassives(sd);
              const rfDelta = (spec.dRf || 0) - 6 * (counts.pr || 0);
              if (rfDelta !== 0) {
                band['裂痕'] = clamp(un(band['裂痕'], 0) + rfDelta, 0, 100);
                updateBandIcebreak(band);
              }
              agency['档案']['最近公关'] = spec.title;
              const dayTag = getNeonGameDay(sd) || '当前';
              const logLine = `${dayTag} ${spec.title}｜舆情${prevOp}→${nextOp}[${crisisAfter}]${spec.cost > 0 ? `(-${spec.cost}🪙)` : ''}`;
              agency['档案']['公关流水'].push(logLine);
              if (agency['档案']['公关流水'].length > 6) {
                agency['档案']['公关流水'] = agency['档案']['公关流水'].slice(-6);
              }
              syncNeonDeskSummary(sd, `公关:${spec.title} 舆情→${nextOp}(前端已结算)`);
            });
            if (ok) syncNeonPhoneBadge();
            if (ok && phone && typeof phone.sendToChat === 'function') {
              phone.sendToChat(`${spec.prompt}（前端已自动结算弦币与舆情至 ${opAfter}/100[${crisisAfter}]，正文仅演剧情严禁重复加减数值）`);
            }
            refreshPhoneView();
            return;
          }
          if (act === 'settle-dividends') {
            let resNote = '';
            const ok = writeNeonStat(sd => {
              const curDay = getNeonGameDay(sd);
              const { agency } = ensureNeonPlayNodes(sd);
              if (!curDay || String(agency['档案']['上次结算日'] || '').trim() === curDay) return false;
              const res = settleNeonDividends(sd, curDay);
              if (!res) return false;
              resNote = res.summary;
              syncNeonDeskSummary(sd, `通告分成+${res.totalCoins}币(前端已结算)`);
            });
            if (ok) syncNeonPhoneBadge();
            if (ok && resNote && phone && typeof phone.sendToChat === 'function') {
              phone.sendToChat(`通过「霓虹演艺通」一键结清旗下签约艺人跨日通告分成：${resNote}。（前端已入账，正文无需重复加币）`);
            }
            refreshPhoneView();
            return;
          }
          const name = String(el.getAttribute('data-name') || '').trim();
          if (!name) return;
          if (act === 'actor-train') {
            const ttype = String(el.getAttribute('data-type') || '').trim();
            const roleHint = String(el.getAttribute('data-role') || '签约艺人').trim();
            if (!ttype) return;
            let trainRes = null;
            const ok = writeNeonStat(sd => {
              const { agency } = ensureNeonPlayNodes(sd);
              const list = Array.isArray(agency['签约']) ? agency['签约'].filter(Boolean).slice(0, 3) : [];
              const res = safeTrainNeonActor(sd, name, ttype, roleHint, list);
              if (!res || !res.ok) return false;
              trainRes = res;
              syncNeonDeskSummary(sd, res.msg || (`个人特训:${name}`), '演艺');
            });
            if (ok) syncNeonPhoneBadge();
            if (ok && trainRes && trainRes.ok && phone && typeof phone.sendToChat === 'function') {
              phone.sendToChat(ensureTrainPromptText(trainRes, name, ttype));
            }
            refreshPhoneView();
            return;
          }
          if (act === 'dispatch-set') {
            const dtype = String(el.getAttribute('data-type') || '商单').trim();
            if (!NEON_DISPATCH_TYPES.some(d => d.key === dtype)) return;
            writeNeonStat(sd => {
              const { agency } = ensureNeonPlayNodes(sd);
              if ((agency['签约'] || []).indexOf(name) < 0) return false;
              agency['档案']['经纪约'][name] = dtype;
              agency['通告'] = buildDispatchNoticeText(agency);
              syncNeonDeskSummary(sd, `指派:${name}→${dtype}`);
            });
            refreshPhoneView();
            return;
          }
          if (act === 'sign-add') {
            writeNeonStat(sd => {
              const { agency } = ensureNeonPlayNodes(sd);
              const list = Array.isArray(agency['签约']) ? agency['签约'].filter(Boolean) : [];
              if (list.indexOf(name) >= 0 || list.length >= 3) return false;
              if (!spendPlayerCoins(sd, NEON_SIGN_COST)) return false;
              list.push(name);
              agency['签约'] = list.slice(0, 3);
              agency['档案']['经纪约'][name] = '商单';
              agency['通告'] = buildDispatchNoticeText(agency);
              const curDay = getNeonGameDay(sd);
              if (curDay && !agency['档案']['上次结算日']) agency['档案']['上次结算日'] = curDay;
              syncNeonDeskSummary(sd, `签约:${name}(-${NEON_SIGN_COST}币·前端已扣)`);
            });
            refreshPhoneView();
            return;
          }
          if (act === 'sign-del') {
            writeNeonStat(sd => {
              const { agency } = ensureNeonPlayNodes(sd);
              agency['签约'] = (agency['签约'] || []).filter(n => n !== name);
              if (agency['档案']['经纪约']) delete agency['档案']['经纪约'][name];
              agency['通告'] = buildDispatchNoticeText(agency);
              syncNeonDeskSummary(sd, '解约:' + name);
            });
            refreshPhoneView();
            return;
          }
          if (act === 'pk-go') {
            const sdNow = readLatestStat();
            const rzNow = (sdNow['区域机制'] && sdNow['区域机制']['极乐霓虹界']) || {};
            const agNow = (rzNow['演艺'] && typeof rzNow['演艺'] === 'object') ? rzNow['演艺'] : {};
            const bdNow = (rzNow['乐队'] && typeof rzNow['乐队'] === 'object') ? rzNow['乐队'] : {};
            const bdArc = (bdNow['档案'] && typeof bdNow['档案'] === 'object') ? bdNow['档案'] : {};
            const alNow = (rzNow['暗巷'] && typeof rzNow['暗巷'] === 'object') ? rzNow['暗巷'] : {};
            const alArc = (alNow['档案'] && typeof alNow['档案'] === 'object') ? alNow['档案'] : {};
            const st = clamp(un(agNow['PK连胜'], 0), 0, 99);
            const { counts } = getActiveSignedPassives(sdNow);
            const mult = getNeonPkMultiplier(st, counts.pk);
            const signedList = Array.isArray(agNow['签约']) ? agNow['签约'].filter(Boolean).slice(0, 3) : [];
            const blackMaterials = Array.isArray(alArc['黑料库']) ? alArc['黑料库'].slice() : [];
            const vLv = clamp(Number(bdArc['场馆等级']) || 0, 0, BAND_VENUES.length - 1);
            const venueName = (BAND_VENUES[vLv] && BAND_VENUES[vLv].name) ? BAND_VENUES[vLv].name : '表频直播间';
            const launcher = (typeof openNeonShowdown === 'function')
              ? openNeonShowdown
              : (P.ChordNeonShowdown && typeof P.ChordNeonShowdown.open === 'function' ? P.ChordNeonShowdown.open : null);
            if (launcher) {
              launcher({
                mode: 'live_pk',
                opponent: name,
                stakes: { streak: st, multiplier: mult },
                venue: venueName,
                signedArtists: signedList,
                blackMaterials: blackMaterials,
                onDone: function () {
                  scheduleNeonPhoneTimer(() => {
                    invalidateNeonStatCache();
                    refreshPhoneView();
                    syncNeonPhoneBadge();
                  }, 0);
                }
              });
            } else if (phone && typeof phone.sendToChat === 'function') {
              phone.sendToChat(`【提示】独立演出对决台暂未加载，已回退文字直演：向「${name}」发起极乐霓虹界直播连麦 PK（连胜 ${st}，倍率 ×${mult.toFixed(2)}）！`);
            }
            return;
          }
          if (act === 'pk-text') {
            const sdNow = readLatestStat();
            const rzNow = (sdNow['区域机制'] && sdNow['区域机制']['极乐霓虹界']) || {};
            const agNow = (rzNow['演艺'] && typeof rzNow['演艺'] === 'object') ? rzNow['演艺'] : {};
            const st = clamp(un(agNow['PK连胜'], 0), 0, 99);
            const { counts } = getActiveSignedPassives(sdNow);
            const mult = getNeonPkMultiplier(st, counts.pk);
            if (phone && typeof phone.sendToChat === 'function') {
              phone.sendToChat(`通过「霓虹演艺通」向「${name}」发起极乐霓虹界直播连麦 PK 挑战！（当前 PK 连胜 ${st}，赏金倍率 ×${mult.toFixed(2)}）`);
            }
            return;
          }
          if (act === 'gift-go') {
            const tier = NEON_GIFT_TIERS[neonGiftTierIdx] || NEON_GIFT_TIERS[0];
            const ok = writeNeonStat(sd => {
              const { nz, agency } = ensureNeonPlayNodes(sd);
              if (!spendPlayerCoins(sd, tier.cost)) return false;
              if (!nz['人气变动'] || typeof nz['人气变动'] !== 'object' || Array.isArray(nz['人气变动'])) {
                nz['人气变动'] = {};
              }
              nz['人气变动'][name] = (Number(un(nz['人气变动'][name], 0)) || 0) + tier.pop;
              agency['档案']['打赏累计'] = (Number(agency['档案']['打赏累计']) || 0) + tier.cost;
              const dayTag = getNeonGameDay(sd) || '当前';
              agency['档案']['打赏流水'].push(`${dayTag} ${name} +${tier.label}(-${tier.cost}🪙/人气+${tier.pop})`);
              if (agency['档案']['打赏流水'].length > 8) {
                agency['档案']['打赏流水'] = agency['档案']['打赏流水'].slice(-8);
              }
              syncNeonDeskSummary(sd, `打赏:${name} ${tier.label}(-${tier.cost}币/人气+${tier.pop}·前端已结算)`);
            });
            if (ok && phone && typeof phone.sendToChat === 'function') {
              phone.sendToChat(`在极乐霓虹界榜单直播间向「${name}」豪掷 ${tier.cost} 弦币送出「${tier.label}」全息应援，榜单人气直涨 +${tier.pop}！（前端已自动扣费并更新人气变动，正文仅演剧情严禁重复扣弦币）`);
            }
            refreshPhoneView();
          }
        } finally {
          _neonPhoneBusy = false;
        }
      };
      P.__njNeonPhoneClickFn = onNeonPhoneClick;
      doc.addEventListener('click', onNeonPhoneClick);
    }

    function registerNeonPhoneApp() {
      ensureNeonPhoneStyle();
      bindNeonPhoneEvents();
      const spec = {
        title: '霓虹演艺通',
        icon: '🎙',
        order: 45,
        render: function (sdArg) { ensureNeonPhoneStyle(); return renderNeonPhoneApp(sdArg); },
        onUnmount: function () {
          clearNeonPhoneTimers();
          _neonPhoneBusy = false;
          invalidateNeonStatCache();
        }
      };
      callPhoneApi('registerApp', ['neon_studio', spec]);
      syncNeonPhoneBadge();
    }

    /* =====================================================================
       5. 无损边界守护（离区自动归位保声望与档案、乐队±20步长帽、X1契约全字段校验）
       ===================================================================== */
    function neonStatGuard(sd, beforeSd) {
      if (!sd || typeof sd !== 'object') return 0;
      const areaRoot = sd['区域机制'];
      if (!areaRoot || typeof areaRoot !== 'object') return 0;
      const nz = areaRoot['极乐霓虹界'];
      if (!nz || typeof nz !== 'object') return 0;
      let changed = migrateNeonAliases(nz);

      const prevNz = (beforeSd && beforeSd['区域机制'] && beforeSd['区域机制']['极乐霓虹界']) || null;
      if (nz['当前声望'] !== undefined) {
        let rep = clamp(un(nz['当前声望'], 0), 0, 10000);
        const prevRepVal = prevNz ? readNeon(prevNz, '当前声望', '主角声望', undefined) : undefined;
        if (prevRepVal !== undefined) {
          const prevRep = clamp(prevRepVal, 0, 10000);
          if (nz['突破豁免']) {
            if (rep !== prevRep) {
              delete nz['突破豁免'];
              changed += 1;
            }
          } else if (rep - prevRep > 600) {
            rep = prevRep + 600;
          }
        }
        if (un(nz['当前声望'], 0) !== rep) { nz['当前声望'] = rep; changed += 1; }
        const tierName = resolveRepTier(rep).cur.name;
        if (un(nz['当前段位'], '') !== tierName) { nz['当前段位'] = tierName; changed += 1; }
      }

      if (nz['当前曝光度'] !== undefined) {
        const exp = clamp(un(nz['当前曝光度'], 0), 0, 100);
        if (un(nz['当前曝光度'], 0) !== exp) { nz['当前曝光度'] = exp; changed += 1; }
      }

      if (typeof nz['当期焦点'] === 'string' && nz['当期焦点'].length > 40) {
        nz['当期焦点'] = nz['当期焦点'].slice(0, 40);
        changed += 1;
      }

      if (Array.isArray(nz['热搜词条']) && nz['热搜词条'].length > 3) {
        nz['热搜词条'] = nz['热搜词条'].slice(-3);
        changed += 1;
      }

      if (nz['人气变动'] && typeof nz['人气变动'] === 'object' && !Array.isArray(nz['人气变动'])) {
        const rawMap = nz['人气变动'];
        const nonZeroKeys = Object.keys(rawMap).filter(k => {
          const v = Number(un(rawMap[k], 0));
          return Number.isFinite(v) && v !== 0;
        });
        const keptKeys = nonZeroKeys.slice(-8);
        if (keptKeys.length !== Object.keys(rawMap).length) {
          const nextMap = {};
          keptKeys.forEach(k => { nextMap[k] = Number(un(rawMap[k], 0)); });
          nz['人气变动'] = nextMap;
          changed += 1;
        }
      }

      const band = nz['乐队'];
      const prevBand = (prevNz && prevNz['乐队'] && typeof prevNz['乐队'] === 'object') ? prevNz['乐队'] : null;
      if (band && typeof band === 'object') {
        const allowPostClashReset = !!(
          (band['档案'] && typeof band['档案'] === 'object' && band['档案']['赛后新曲重置']) ||
          (prevBand && String(un(prevBand['状态'], '')).trim() === '竞演' && String(un(band['状态'], '')).trim() === '空闲')
        );
        ['排练度', '默契', '裂痕'].forEach(k => {
          if (band[k] === undefined) return;
          let v = clamp(un(band[k], 0), 0, 100);
          if (prevBand && prevBand[k] !== undefined && !(k === '排练度' && allowPostClashReset && v === 20)) {
            const pv = clamp(un(prevBand[k], 0), 0, 100);
            if (v - pv > 20) v = pv + 20;
            else if (pv - v > 20) v = pv - 20;
            v = clamp(v, 0, 100);
          }
          if (un(band[k], 0) !== v) {
            band[k] = v;
            changed += 1;
          }
        });
        if (band['档案'] && typeof band['档案'] === 'object' && band['档案']['赛后新曲重置']) {
          delete band['档案']['赛后新曲重置'];
        }
        if (typeof band['重心'] === 'string' && band['重心'].length > 48) {
          band['重心'] = band['重心'].slice(0, 48);
          changed += 1;
        }
        if (band['破冰蓄势'] !== undefined && typeof band['破冰蓄势'] !== 'boolean') {
          band['破冰蓄势'] = !!un(band['破冰蓄势'], false);
          changed += 1;
        }
        if (updateBandIcebreak(band)) changed += 1;
      }

      const curDist = String(un(sd['世界'] && sd['世界']['当前大区'], '')).trim();
      const crType = String(un(sd['回廊'] && sd['回廊']['类型'], '无')).trim();
      const leftZone = (crType && crType !== '无') || (curDist && curDist.indexOf('极乐霓虹') < 0);

      const agency = nz['演艺'];
      if (agency && typeof agency === 'object') {
        if (agency['舆情'] !== undefined) {
          const prevOp = un(agency['舆情'], 0);
          const prevCrisis = un(agency['危机'], '无');
          const synced = safeSyncNeonOpinionCrisis(sd, 0);
          if (prevOp !== synced.opinion || prevCrisis !== synced.crisis) changed += 1;
        }
        if (typeof agency['通告'] === 'string' && agency['通告'].length > 36) {
          agency['通告'] = agency['通告'].slice(0, 36);
          changed += 1;
        }
        if (agency['PK连胜'] !== undefined) {
          const st = clamp(un(agency['PK连胜'], 0), 0, 99);
          if (un(agency['PK连胜'], 0) !== st) {
            agency['PK连胜'] = st;
            changed += 1;
          }
        }
        if (Array.isArray(agency['签约'])) {
          const dedup = [];
          agency['签约'].forEach(nm => {
            const s = String(nm || '').trim();
            if (s && dedup.indexOf(s) < 0) dedup.push(s);
          });
          const trimmed = dedup.slice(0, 3);
          if (trimmed.length !== agency['签约'].length || trimmed.some((v, i) => v !== agency['签约'][i])) {
            agency['签约'] = trimmed;
            changed += 1;
          }
          const curDay = getNeonGameDay(sd);
          if (!leftZone && curDay && agency['签约'].length > 0) {
            if (!agency['档案'] || typeof agency['档案'] !== 'object') agency['档案'] = {};
            const lastSettleDay = String(agency['档案']['上次结算日'] || '').trim();
            const prevDay = getNeonGameDay(beforeSd);
            const shouldSettle = (lastSettleDay && lastSettleDay !== curDay) || (!lastSettleDay && prevDay && prevDay !== curDay);
            if (shouldSettle) {
              if (settleNeonDividends(sd, curDay)) changed += 1;
            } else if (!lastSettleDay) {
              agency['档案']['上次结算日'] = curDay;
            }
          }
        }
      }

      const alley = nz['暗巷'];
      if (alley && typeof alley === 'object') {
        if (alley['筹码'] !== undefined) {
          const chips = Math.max(0, Math.round(Number(un(alley['筹码'], 0)) || 0));
          if (un(alley['筹码'], 0) !== chips) {
            alley['筹码'] = chips;
            changed += 1;
          }
        }
        if (alley['追查风险'] !== undefined) {
          const risk = clamp(un(alley['追查风险'], 0), 0, 100);
          if (un(alley['追查风险'], 0) !== risk) {
            alley['追查风险'] = risk;
            changed += 1;
          }
          if (risk >= 85 && agency && typeof agency === 'object') {
            const curOp = clamp(un(agency['舆情'], 0), 0, 100);
            const prevCrisis = un(agency['危机'], '无');
            const synced = safeSyncNeonOpinionCrisis(sd, Math.max(0, 80 - curOp));
            if (curOp !== synced.opinion || prevCrisis !== synced.crisis) changed += 1;
          } else if (risk >= 60 && String(un(alley['状态'], '无') || '无').trim() === '无') {
            alley['状态'] = '风声紧';
            changed += 1;
          }
        }
        if (typeof alley['焦点'] === 'string' && alley['焦点'].length > 36) {
          alley['焦点'] = alley['焦点'].slice(0, 36);
          changed += 1;
        }
      }

      if (leftZone) {
        if (un(nz['频道状态'], '关播') !== '关播') {
          nz['频道状态'] = '关播';
          changed += 1;
        }
        if (band && typeof band === 'object' && un(band['状态'], '空闲') !== '空闲') {
          band['状态'] = '空闲';
          changed += 1;
        }
        if (agency && typeof agency === 'object' && un(agency['危机'], '无') !== '无') {
          agency['危机'] = '无';
          changed += 1;
        }
        if (alley && typeof alley === 'object' && un(alley['状态'], '无') !== '无') {
          alley['状态'] = '无';
          changed += 1;
        }
        if (nz['突破豁免']) {
          delete nz['突破豁免'];
          changed += 1;
        }
        const desk = sd['小游戏'] && sd['小游戏']['霓虹演艺台'];
        if (desk && typeof desk === 'object' && String(desk['摘要'] || '').trim() !== '') {
          desk['摘要'] = '';
          changed += 1;
        }
      }

      syncNeonPhoneBadge(sd);
      return changed;
    }

    /* =====================================================================
       6. 统一启动入口：由 build_elysium.py 在 IIFE 末尾调用，彻底杜绝 TDZ
       ===================================================================== */
    const NEON_GM_PRESET_ID = 'neon_flash_gig';
    function bootNeonDistrict() {
      const neonGmDef = {
        id: NEON_GM_PRESET_ID,
        icon: '🎤',
        label: '极乐突发通告',
        zone: '极乐霓虹界',
        order: 60,
        dedupeKey: 'GM 导演·极乐突发通告',
        description: '仅在极乐霓虹界显示：一键触发演出/直播/公关突发通告',
        buildPrompt(ctx) {
          const seed = String((ctx && ctx.seed) || '').trim();
          const tail = seed ? ('（灵感种子：' + seed + '）') : '';
          return '【GM 导演·极乐突发通告】请以 GM 身份在「极乐霓虹界」安排 1 场突发演艺通告、双屏连麦 PK、黑料公关危机或 Livehouse 临时救场事件' + tail + '，结合当前演艺热度与大区氛围展开，按需写入 /任务 或 /原创剧情（保持四表互斥）。';
        }
      };
      if (host.gm && typeof host.gm.registerPreset === 'function') {
        try { host.gm.registerPreset(neonGmDef); } catch (e) {}
      } else {
        host._pendingGm = Array.isArray(host._pendingGm) ? host._pendingGm : [];
        if (!host._pendingGm.some(x => x && x.id === NEON_GM_PRESET_ID)) host._pendingGm.push(neonGmDef);
      }
      const neonRegionDef = {
        id: 'nihong',
        theme: {
          id: 'nihong',
          priority: 60,
          css: NEON_CSS,
          match(ctx) {
            return !ctx.inCorridor && String(ctx.district || '').indexOf('极乐霓虹') >= 0;
          },
          mount(mes, ctx) {
            if (!mes) return;
            mes.classList.toggle('nj-neon-light', !!(ctx && ctx.isLight));
            applyCinemaToMes(mes, ctx);
            ensureCinemaObserver();
          },
          unmount(mes) {
            if (!mes) return;
            mes.classList.remove('nj-neon-light');
            teardownCinemaFromMes(mes);
            _cinemaDirtyMes.delete(mes);
            delete mes.dataset.njCinemaLoc;
            delete mes.dataset.njCinemaTime;
            teardownCinemaObserverIfUnused();
          }
        },
        tags: [{
          id: 'neon_live_card',
          tag: 'chord_live',
          streamHide: true,
          keepRecent: 2,
          canRun(ctx) { return !!(ctx && ctx.hasTag); },
          archiveLabel(el) {
            const ttl = (el && el.dataset && el.dataset.neonTitle) || '霓虹直拍';
            const ht = (el && el.dataset && el.dataset.neonHeat) || '';
            return `SIDE-B // TAPE · ${ttl}${ht ? (' · 热度 ' + ht) : ''} · 旧楼已折叠 · 点击展开回放`;
          },
          render: renderLiveCard,
          onFallback(rawText) {
            const box = doc.createElement('div');
            box.className = 'nj-neon-live';
            box.innerHTML = `<div class="nj-neon-dn"><div class="nj-neon-dn-body"><div class="nj-neon-log">${esc(rawText)}</div></div></div>`;
            return box;
          }
        }, {
          id: 'neon_gig_card',
          tag: 'chord_gig',
          streamHide: true,
          keepRecent: 2,
          canRun(ctx) { return !!(ctx && ctx.hasTag); },
          archiveLabel(el) {
            const ttl = (el && el.dataset && el.dataset.gigTitle) || '霓虹演艺舞台';
            const vn = (el && el.dataset && el.dataset.gigVenue) || '';
            return `SIDE-B // GIG · ${ttl}${vn ? (' · ' + vn) : ''} · 舞台磁带已收卷 · 点击展开回放`;
          },
          render: renderGigCard,
          onFallback(rawText) {
            const box = doc.createElement('div');
            box.className = 'nj-neon-gig';
            box.innerHTML = `<div class="nj-neon-gig-bd"><div class="nj-neon-log">${esc(rawText)}</div></div>`;
            return box;
          }
        }],
        camp: {
          tiers: NEON_TIERS,
          sections: [{
            tab: 'world',
            id: 'neon_reputation_chart',
            side: 'right',
            order: 18,
            when(ctx) {
              if (P.ChordProfile && P.ChordProfile.hideCrossZoneUi) {
                const d = String((ctx && ctx.dist) || '');
                if (d.indexOf('极乐霓虹') < 0) return false;
              }
              const d = String((ctx && ctx.dist) || '');
              return d.indexOf('极乐霓虹') >= 0;
            },
            render: renderNeonCampSection,
            onAction(act, el, api) {
              if (act === 'neon-pk' && el && api && typeof api.fillInput === 'function') {
                const txt = el.getAttribute('data-tag') || '';
                const key = el.getAttribute('data-k') || 'pk';
                if (txt) api.fillInput(txt, 'neon_pk_' + key);
              }
            }
          }, {
            tab: 'world',
            id: 'neon_livehouse_desk',
            side: 'right',
            order: 19,
            when(ctx) {
              if (P.ChordProfile && P.ChordProfile.hideCrossZoneUi) {
                const d = String((ctx && ctx.dist) || '');
                if (d.indexOf('极乐霓虹') < 0) return false;
              }
              const d = String((ctx && ctx.dist) || '');
              return d.indexOf('极乐霓虹') >= 0;
            },
            render: renderNeonLivehouseSection,
            onAction: handleNeonLivehouseAction
          }]
        },
        guardian: {
          id: 'neon_zone_guard',
          priority: 60,
          fn: neonStatGuard
        }
      };
      const applyNeonRegion = (h) => {
        if (!h || typeof h.registerRegionModule !== 'function') return false;
        if (h._njNeonRegionRegistered) return true;
        h._njNeonRegionRegistered = true;
        try { h.registerRegionModule('极乐霓虹界', neonRegionDef); } catch (e) {}
        return true;
      };
      if (!applyNeonRegion(host)) {
        P.__njHostPending = Array.isArray(P.__njHostPending) ? P.__njHostPending : [];
        P.__njHostPending.push(applyNeonRegion);
      }

      if (!Array.isArray(host._migrations)) host._migrations = [];
      if (!host._migrations.some(m => m && m.ver === 'neon_contract_v1')) {
        host._migrations.push({
          ver: 'neon_contract_v1',
          fn(sd) {
            const nz = sd && sd['区域机制'] && sd['区域机制']['极乐霓虹界'];
            return migrateNeonAliases(nz);
          }
        });
      }

      if (typeof registerNeonCinemaSetting === 'function') registerNeonCinemaSetting();
      registerNeonPhoneApp();
      if (typeof registerNeonBattle === 'function') registerNeonBattle();

      let _neonCleaned = false;
      const _boundNeonEvents = [];
      function removeAllByIdNeon(id) {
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
      function isOwnCardNeon() {
        if (P.ChordHost && typeof P.ChordHost.isOwnCard === 'function') return Boolean(P.ChordHost.isOwnCard());
        if (typeof P.__njIsCurrentCardOwned === 'function') return Boolean(P.__njIsCurrentCardOwned());
        try {
          const cfg = P.__njCardOwnerConfig;
          const prof = (P.ChordProfile && typeof P.ChordProfile === 'object') ? P.ChordProfile : null;
          const names = [];
          if (cfg && Array.isArray(cfg.cardNames)) cfg.cardNames.forEach(n => { const s = String(n || '').trim(); if (s) names.push(s); });
          if (prof && prof.allowedCards != null) {
            const raw = Array.isArray(prof.allowedCards) ? prof.allowedCards : String(prof.allowedCards).split(/[,，]/);
            raw.forEach(n => { const s = String(n || '').trim(); if (s && !names.includes(s)) names.push(s); });
          }
          if (!names.length) return true;
          if (names.some(k => k === '*' || k.toLowerCase() === 'all')) return true;
          const st = P && P.SillyTavern;
          if (!st || typeof st.getContext !== 'function') return true;
          const ctx = st.getContext();
          if (!ctx || typeof ctx !== 'object') return true;
          const ch = (Array.isArray(ctx.characters) && ctx.characterId != null) ? ctx.characters[ctx.characterId] : null;
          const cands = [ch && ch.name, ch && ch.avatar && String(ch.avatar).replace(/\.[^.]+$/, ''), ctx.name2].filter(Boolean);
          if (!cands.length) return !(('characterId' in ctx || 'characters' in ctx) && ctx.characterId == null && !ctx.groupId);
          return cands.some(c => names.some(k => String(c).indexOf(k) >= 0));
        } catch (e) { return true; }
      }
      function onNeonChatChanged() {
        if (_neonCleaned) return;
        if (!isOwnCardNeon()) cleanupNeonDistrict();
      }
      try {
        const ev = typeof tavern_events !== 'undefined' ? tavern_events : {};
        if (typeof eventOn === 'function' && ev.CHAT_CHANGED) {
          const handle = eventOn(ev.CHAT_CHANGED, onNeonChatChanged);
          _boundNeonEvents.push({ ev: ev.CHAT_CHANGED, fn: onNeonChatChanged, handle });
        }
      } catch (e) {}

      function cleanupNeonDistrict() {
        if (_neonCleaned) return;
        _neonCleaned = true;
        try { if (host && host.gm && typeof host.gm.unregisterPreset === 'function') host.gm.unregisterPreset(NEON_GM_PRESET_ID); } catch (e) {}
        try { if (typeof unmountNeonShowdownFab === 'function') unmountNeonShowdownFab(); } catch (e) {}
        try { if (typeof closeNeonShowdown === 'function') closeNeonShowdown(); } catch (e) {}
        removeAllByIdNeon('nj-neon-sd-fab');
        removeAllByIdNeon('nj-neon-sd-mask');
        removeAllByIdNeon('nj-neon-toast');
        removeAllByIdNeon('nj-neon-phone-style-v1');
        removeAllByIdNeon('chord-theme-nihong');
        try { if (P.__njNeonToastTimer) { clearTimeout(P.__njNeonToastTimer); P.__njNeonToastTimer = 0; } } catch (e) {}
        try { if (typeof clearNeonPhoneTimers === 'function') clearNeonPhoneTimers(); } catch (e) {}
        try { if (typeof _cinemaObs !== 'undefined' && _cinemaObs) { _cinemaObs.disconnect(); _cinemaObs = null; } } catch (e) {}
        try { if (P.__njNeonCinemaObs) { P.__njNeonCinemaObs.disconnect(); P.__njNeonCinemaObs = null; } } catch (e) {}
        try { if (typeof _cinemaTimer !== 'undefined' && _cinemaTimer) { clearTimeout(_cinemaTimer); _cinemaTimer = 0; } } catch (e) {}
        try { if (P.__njNeonCinemaTimer) { clearTimeout(P.__njNeonCinemaTimer); P.__njNeonCinemaTimer = 0; } } catch (e) {}
        try { if (P.__njNeonClickFn) { doc.removeEventListener('click', P.__njNeonClickFn); P.__njNeonClickFn = null; } } catch (e) {}
        doc._njNeonClickBound = false;
        try { if (P.__njNeonPhoneClickFn) { doc.removeEventListener('click', P.__njNeonPhoneClickFn); P.__njNeonPhoneClickFn = null; } } catch (e) {}
        try { if (P.__njNeonImgErrFn) { doc.removeEventListener('error', P.__njNeonImgErrFn, true); P.__njNeonImgErrFn = null; } } catch (e) {}
        try {
          const offFn = (typeof eventRemoveListener === 'function') ? eventRemoveListener
            : (P.eventRemoveListener || (P.TavernHelper && P.TavernHelper.eventRemoveListener)
              || (typeof eventOff === 'function' ? eventOff : (P.eventOff || (P.TavernHelper && P.TavernHelper.eventOff))));
          const allBound = _boundNeonEvents.concat(typeof _boundNeonStreamEvents !== 'undefined' ? _boundNeonStreamEvents : []);
          _boundNeonEvents.length = 0;
          if (typeof _boundNeonStreamEvents !== 'undefined') _boundNeonStreamEvents.length = 0;
          allBound.forEach(item => {
            try {
              if (item.handle && typeof item.handle.stop === 'function') item.handle.stop();
              else if (typeof offFn === 'function') offFn(item.ev, item.fn);
            } catch (e) {}
          });
        } catch (e) {}
        P._njNeonStreamEventsBound = false;
        try { window.removeEventListener('pagehide', cleanupNeonDistrict); } catch (e) {}
        try { window.removeEventListener('beforeunload', cleanupNeonDistrict); } catch (e) {}
        try { if (host) host._njNeonRegionRegistered = false; if (P && P.ChordHost) P.ChordHost._njNeonRegionRegistered = false; } catch (e) {}
        P.__njNeonDistrictBooted = false;
        if (P.__njNeonDistrictCleanup === cleanupNeonDistrict) P.__njNeonDistrictCleanup = null;
      }
      P.__njNeonDistrictCleanup = cleanupNeonDistrict;
      const bindNeonScope = (h) => {
        const createScopeFn = h && h.lifecycle && (h.lifecycle.createScope || h.lifecycle.scope);
        if (typeof createScopeFn !== 'function') return false;
        try {
          const sc = createScopeFn('neon_district_scope', { disposeOnChatChange: false });
          if (sc && typeof sc.addCleanup === 'function') sc.addCleanup(cleanupNeonDistrict);
        } catch (e) {}
        return true;
      };
      if (!bindNeonScope(host)) {
        P.__njHostPending = Array.isArray(P.__njHostPending) ? P.__njHostPending : [];
        P.__njHostPending.push(bindNeonScope);
      }
      try { window.addEventListener('pagehide', cleanupNeonDistrict); } catch (e) {}
      try { window.addEventListener('beforeunload', cleanupNeonDistrict); } catch (e) {}
    }

    /* >>> MODULE: 03b_artist_growth.js >>> */
    /* =====================================================================
       3B-EX. 个人养成、全卡属性/特质/战技联动、意图博弈与防刷内核
       严格对齐 ELYSIUM_V3_CONTRACT.md（0-Token 档案落盘 · 无角色名写死）
       ===================================================================== */

    const NEON_STAGE_RANK_MAP = {
      '一阶·凡俗': 1, '二阶·初醒': 2, '三阶·锐锋': 3, '四阶·破军': 4, '五阶·镇域': 5,
      '六阶·裂霄': 6, '七阶·霸主': 7, '八阶·半神': 8, '九阶·冠冕': 9, '十阶·超验': 10
    };

    const NEON_STAGE_ROOT_RULES = [
      { re: /协奏|共鸣|歌|声|音|和鸣|咏唱|安魂|光相/, key: 'vocal', title: '声乐共鸣·光相扩音', sub: '高音穿透全息声场，稳票并平抑负面舆情', tug: 0.12, crit: 6, riskMul: 0.90 },
      { re: /华彩|闪|镜头|取景|幻|霓虹|星|舞|魅/,     key: 'stage', title: '华彩聚光·镜头定格', sub: '抢占舞台视觉中轴，放大粉丝与灯海暴击', tug: 0.10, crit: 10, riskMul: 0.95 },
      { re: /破势|斩|爆|怒|火|炽|霆|轰|冲|刺|摇滚/,   key: 'rock',  title: '破势声浪·爆裂节拍', sub: '硬核鼓点与强音压场，强势撼动拉锯比',   tug: 0.14, crit: 5, riskMul: 1.05 },
      { re: /影|瞬|快门|步|风|岚|电波|弹幕|骇|隐/,     key: 'trick', title: '频段奇袭·电波切镜', sub: '高速切镜抢拍偷塔，放大话题与连击节奏', tug: 0.08, crit: 8, riskMul: 0.92 },
      { re: /护盾|稳|守|定心|愈|治疗|岩|灵|裁|断/,     key: 'steady',title: '声障稳场·节拍校准', sub: '构筑演出声障兜底，大幅减免裂痕与反噬', tug: 0.06, crit: 4, riskMul: 0.80 }
    ];

    const NEON_INSCRIPTION_POOL = [
      '全息双声道·绝唱',
      '聚光中轴·绝对掌控',
      '反拍撕裂·破壁高音',
      '电波控评·金句爆梗',
      '声障兜底·零失误安可'
    ];

    function parseNeonRankLv(rankText) {
      const s = String(rankText || '').trim();
      if (NEON_STAGE_RANK_MAP[s]) return NEON_STAGE_RANK_MAP[s];
      const m = s.match(/([一二三四五六七八九十\d]+)\s*阶/);
      if (m) {
        const cn = { '一': 1, '二': 2, '三': 3, '四': 4, '五': 5, '六': 6, '七': 7, '八': 8, '九': 9, '十': 10 };
        const v = cn[m[1]] || parseInt(m[1], 10);
        if (v >= 1 && v <= 10) return v;
      }
      return 2;
    }

    function ensureNeonArchiveRoot(sd) {
      if (!sd || typeof sd !== 'object') return { '角色养成': {} };
      if (typeof ensureNeonPlayNodes === 'function') ensureNeonPlayNodes(sd);
      if (!sd['区域机制'] || typeof sd['区域机制'] !== 'object') sd['区域机制'] = {};
      if (!sd['区域机制']['极乐霓虹界'] || typeof sd['区域机制']['极乐霓虹界'] !== 'object') {
        sd['区域机制']['极乐霓虹界'] = {};
      }
      const nz = sd['区域机制']['极乐霓虹界'];
      if (!nz['档案'] || typeof nz['档案'] !== 'object') nz['档案'] = {};
      if (!nz['档案']['角色养成'] || typeof nz['档案']['角色养成'] !== 'object') {
        nz['档案']['角色养成'] = {};
      }
      return nz['档案'];
    }

    function upsertNeonSlotSummary(sd, slotName, text) {
      if (!sd || typeof sd !== 'object') return '';
      if (!sd['小游戏'] || typeof sd['小游戏'] !== 'object') sd['小游戏'] = {};
      if (!sd['小游戏']['霓虹演艺台'] || typeof sd['小游戏']['霓虹演艺台'] !== 'object') {
        sd['小游戏']['霓虹演艺台'] = { '摘要': '', '档案': {} };
      }
      const desk = sd['小游戏']['霓虹演艺台'];
      const slot = String(slotName || '演出').replace(/[|\[\];]/g, '').trim() || '演出';
      const body = String(text || '').replace(/[|\[\]]/g, '').trim();
      const raw = String(un(desk['摘要'], '') || '').trim();
      const parts = raw ? raw.split(/\s*;\s*/).map(x => x.trim()).filter(Boolean) : [];
      const slots = [];
      let replaced = false;
      for (let i = 0; i < parts.length; i++) {
        const m = parts[i].match(/^\[([^|\]]+)\|([\s\S]*)\]$/);
        if (m) {
          if (m[1] === slot) {
            if (body) slots.push(`[${slot}|${body}]`);
            replaced = true;
          } else {
            slots.push(`[${m[1]}|${m[2]}]`);
          }
        }
      }
      if (!replaced && body) slots.push(`[${slot}|${body}]`);
      let joined = slots.join(' ; ');
      if (joined.length > 140) {
        while (slots.length > 1 && joined.length > 140) {
          slots.shift();
          joined = slots.join(' ; ');
        }
        if (joined.length > 140) joined = joined.slice(0, 140);
      }
      desk['摘要'] = joined;
      return joined;
    }

    function syncNeonOpinionCrisis(sd, dOpinion) {
      if (!sd || typeof sd !== 'object') return { opinion: 0, crisis: '无' };
      const nodes = (typeof ensureNeonPlayNodes === 'function') ? ensureNeonPlayNodes(sd) : null;
      const nz = (nodes && nodes.nz) || (sd['区域机制'] && sd['区域机制']['极乐霓虹界']) || {};
      const agency = (nodes && nodes.agency) || nz['演艺'] || (nz['演艺'] = { '危机': '无', '舆情': 0 });
      const band = (nodes && nodes.band) || nz['乐队'] || (nz['乐队'] = { '裂痕': 0 });
      const prevOp = clamp(un(agency['舆情'], 0), 0, 100);
      const nextOp = clamp(prevOp + (Number(dOpinion) || 0), 0, 100);
      agency['舆情'] = nextOp;
      const prevCrisis = String(un(agency['危机'], '无') || '无').trim();
      let nextCrisis = prevCrisis;
      if (nextOp >= 80) {
        nextCrisis = '塌房危机';
        if (prevCrisis !== '塌房危机') {
          band['裂痕'] = clamp(un(band['裂痕'], 0) + 6, 0, 100);
        }
      } else if (nextOp >= 50) {
        nextCrisis = '公关中';
      } else if (nextOp < 30) {
        nextCrisis = '无';
      } else if (prevCrisis === '塌房危机') {
        nextCrisis = '公关中';
      }
      agency['危机'] = nextCrisis;
      return { opinion: nextOp, crisis: nextCrisis };
    }

    function buildDefaultGrowthByRole(roleHint) {
      const r = String(roleHint || '').trim();
      const rec = {
        '唱功': 48, '台风': 48, '控场': 48, '心态': 72,
        '粉丝': 120, '绝活': '', '舞台默契': 25, '偏心计数': 0, '历史MVP': 0
      };
      if (/主唱|歌|vocal/i.test(r)) { rec['唱功'] = 56; rec['台风'] = 52; }
      else if (/吉他|贝斯|鼓|键盘|DJ|乐手/i.test(r)) { rec['唱功'] = 54; rec['心态'] = 74; }
      else if (/主播|偶像|MC|主持|公关/i.test(r)) { rec['控场'] = 56; rec['台风'] = 54; }
      return rec;
    }

    function normalizeGrowthRecord(raw, roleHint) {
      const base = buildDefaultGrowthByRole(roleHint);
      if (!raw || typeof raw !== 'object') return base;
      const num = (v, fb, lo, hi) => {
        const n = Number(un(v, fb));
        return Number.isFinite(n) ? clamp(Math.round(n), lo, hi) : fb;
      };
      const bondRaw = raw['舞台默契'] !== undefined ? raw['舞台默契']
        : (raw['默契'] !== undefined ? raw['默契'] : raw['\u7f81\u7eca']);
      return {
        '唱功': num(raw['唱功'] !== undefined ? raw['唱功'] : raw['演奏'], base['唱功'], 0, 100),
        '台风': num(raw['台风'] !== undefined ? raw['台风'] : raw['魅力'], base['台风'], 0, 100),
        '控场': num(raw['控场'] !== undefined ? raw['控场'] : raw['综艺'], base['控场'], 0, 100),
        '心态': num(raw['心态'] !== undefined ? raw['心态'] : raw['体力'], base['心态'], 0, 100),
        '粉丝': Math.max(0, Math.round(Number(un(raw['粉丝'], base['粉丝'])) || base['粉丝'])),
        '绝活': String(un(raw['绝活'], '') || '').trim().slice(0, 24),
        '舞台默契': num(bondRaw, base['舞台默契'], 0, 100),
        '偏心计数': Math.max(0, Math.round(Number(un(raw['偏心计数'], 0)) || 0)),
        '历史MVP': Math.max(0, Math.round(Number(un(raw['历史MVP'], 0)) || 0))
      };
    }

    function getNeonActorGrowth(sd, name, roleHint) {
      const actorName = String(name || '主角').trim() || '主角';
      const root = ensureNeonArchiveRoot(sd);
      const table = root['角色养成'];
      let rec = table[actorName];
      if (!rec || typeof rec !== 'object') {
        const nz = sd && sd['区域机制'] && sd['区域机制']['极乐霓虹界'];
        const legacyAg = nz && nz['演艺'] && nz['演艺']['档案'] && nz['演艺']['档案']['艺人档案'] && nz['演艺']['档案']['艺人档案'][actorName];
        const legacyBd = nz && nz['乐队'] && nz['乐队']['档案'] && nz['乐队']['档案']['成员档案'] && nz['乐队']['档案']['成员档案'][actorName];
        rec = normalizeGrowthRecord(legacyAg || legacyBd || null, roleHint);
        table[actorName] = rec;
      } else {
        rec = normalizeGrowthRecord(rec, roleHint);
        table[actorName] = rec;
      }
      const present = sd && sd['在场角色'] && sd['在场角色'][actorName];
      const san = present && present['理智'] !== undefined ? clamp(un(present['理智'], 100), 0, 100) : 100;
      const out = Object.assign({}, rec);
      out['心态'] = Math.min(out['心态'], san);
      return out;
    }

    function extractTraitTitleAndTier(rawText) {
      const head = String(rawText || '').split('｜')[0].split('|')[0].trim();
      if (!head) return null;
      const m = head.match(/^\[([ⅠⅡⅢⅣⅤ])\]\s*(.+)$/);
      const tierMap = { 'Ⅰ': 1, 'Ⅱ': 2, 'Ⅲ': 3, 'Ⅳ': 4, 'Ⅴ': 5 };
      if (m) return { title: m[2].trim(), tier: tierMap[m[1]] || 1 };
      return { title: head, tier: 1 };
    }

    function resolveActorStageProfile(sd, name, roleHint) {
      const actorName = String(name || '主角').trim() || '主角';
      const hero = (sd && sd['主角'] && typeof sd['主角'] === 'object') ? sd['主角'] : {};
      const heroName = String(un(hero['姓名'], '') || '').trim();
      const isHero = actorName === '主角' || (heroName && actorName === heroName);
      const teamNode = (sd && sd['队伍'] && sd['队伍'][actorName] && typeof sd['队伍'][actorName] === 'object')
        ? sd['队伍'][actorName] : null;
      const presentNode = (sd && sd['在场角色'] && sd['在场角色'][actorName] && typeof sd['在场角色'][actorName] === 'object')
        ? sd['在场角色'][actorName] : null;
      const growth = getNeonActorGrowth(sd, actorName, roleHint);

      let rankLv = 2;
      let san = 100;
      let stats = null;
      const rawTraits = [];
      const rawSkills = [];
      let lifeProf = String(roleHint || '').trim();

      if (isHero) {
        rankLv = parseNeonRankLv(un(hero['阶位'], '三阶·锐锋'));
        san = clamp(un(hero['理智'], 100), 0, 100);
        stats = {
          STR: clamp(un(hero['力量'], 12), 1, 99),
          DEX: clamp(un(hero['敏捷'], 13), 1, 99),
          CON: clamp(un(hero['体质'], 12), 1, 99),
          INT: clamp(un(hero['智力'], 11), 1, 99),
          WIS: clamp(un(hero['感知'], 12), 1, 99),
          CHA: clamp(un(hero['魅力'], 14), 1, 99)
        };
        const tObj = hero['专长与特质'];
        if (tObj && typeof tObj === 'object' && !Array.isArray(tObj)) {
          ['种族特质', '先天气质', '后天特质'].forEach(k => {
            if (Array.isArray(tObj[k])) tObj[k].forEach(x => rawTraits.push(x));
          });
        }
        if (Array.isArray(hero['磨炼特质'])) hero['磨炼特质'].forEach(x => rawTraits.push(x));
        const jobs = (sd && sd['主角职业系统'] && typeof sd['主角职业系统'] === 'object') ? sd['主角职业系统'] : {};
        const cb = jobs['战斗职业'] || {};
        const lf = jobs['生活职业'] || {};
        if (Array.isArray(cb['已装配战技'])) cb['已装配战技'].forEach(x => rawSkills.push(x));
        if (!lifeProf) lifeProf = String(un(lf['生计方向'], '') || un(lf['职名'], '') || '舞台主理').trim();
      } else if (teamNode) {
        rankLv = parseNeonRankLv(un(teamNode['阶位'] || teamNode.rank, '二阶·初醒'));
        san = clamp(un(teamNode['理智'] !== undefined ? teamNode['理智'] : (presentNode && presentNode['理智']), 100), 0, 100);
        const base = 10 + rankLv;
        stats = {
          STR: clamp(un(teamNode['力量'] || teamNode.STR, base), 1, 99),
          DEX: clamp(un(teamNode['敏捷'] || teamNode.DEX, base + 1), 1, 99),
          CON: clamp(un(teamNode['体质'] || teamNode.CON, base), 1, 99),
          INT: clamp(un(teamNode['智力'] || teamNode.INT, base), 1, 99),
          WIS: clamp(un(teamNode['感知'] || teamNode.WIS, base + 1), 1, 99),
          CHA: clamp(un(teamNode['魅力'] || teamNode.CHA, base + 2), 1, 99)
        };
        if (Array.isArray(teamNode['特质'])) teamNode['特质'].forEach(x => rawTraits.push(x));
        if (Array.isArray(teamNode['招式'])) teamNode['招式'].forEach(x => rawSkills.push(x));
        if (!lifeProf) lifeProf = String(un(teamNode['生活职'] || teamNode['司职'], '') || '').trim();
      } else {
        if (presentNode && presentNode['理智'] !== undefined) san = clamp(un(presentNode['理智'], 100), 0, 100);
        const base = 10 + rankLv;
        stats = { STR: base, DEX: base, CON: base, INT: base, WIS: base, CHA: base + 2 };
        if (/主唱|歌|vocal/i.test(lifeProf)) { stats.CHA += 4; stats.WIS += 2; }
        else if (/吉他|贝斯|鼓|键盘|DJ/i.test(lifeProf)) { stats.DEX += 3; stats.STR += 2; }
        else if (/主播|偶像|MC|公关/i.test(lifeProf)) { stats.CHA += 3; stats.INT += 3; }
      }

      const traitTags = [];
      let traitTugAdd = 0;
      let traitCritAdd = 0;
      for (let i = 0; i < rawTraits.length; i++) {
        const parsed = extractTraitTitleAndTier(rawTraits[i]);
        if (!parsed) continue;
        traitTags.push(parsed.title);
        if (traitTags.length <= 4) {
          traitTugAdd += 0.015 * parsed.tier;
          traitCritAdd += parsed.tier;
        }
      }

      const skillRoots = [];
      let pickedRule = NEON_STAGE_ROOT_RULES[0];
      const skillCorpus = rawSkills.map(s => String(s || '').split('｜')[0].split('（')[0].trim()).filter(Boolean);
      const scanPool = skillCorpus.concat(traitTags).concat(lifeProf ? [lifeProf] : []);
      for (let i = 0; i < scanPool.length; i++) {
        const seg = scanPool[i];
        for (let r = 0; r < NEON_STAGE_ROOT_RULES.length; r++) {
          const rule = NEON_STAGE_ROOT_RULES[r];
          if (rule.re.test(seg)) {
            if (skillRoots.indexOf(rule.key) < 0) skillRoots.push(rule.key);
            if (skillRoots.length === 1) pickedRule = rule;
          }
        }
      }

      const chaBonus = (stats.CHA - 10) * 0.012 + rankLv * 0.015;
      const growthBonus = ((growth['唱功'] + growth['台风'] + growth['控场']) / 3 - 48) * 0.004;
      const sanPenalty = san < 50 ? -0.08 : 0;
      const conLowOverload = stats.CON < 10 && growth['心态'] < 80;
      const conPenalty = conLowOverload ? -0.06 : 0;
      const rawTugPct = chaBonus + growthBonus + traitTugAdd + pickedRule.tug * 0.5 + sanPenalty + conPenalty;
      const tugAddPct = clamp(Number(rawTugPct.toFixed(3)), -0.20, 0.45);

      const critPct = clamp(Math.round(10 + (stats.CHA - 12) * 1.6 + traitCritAdd + (growth['台风'] - 48) * 0.25 + (conLowOverload ? 6 : 0)), 5, 55);
      const riskMul = clamp(Number((1 - Math.max(0, stats.INT - 12) * 0.03) * pickedRule.riskMul).toFixed(2), 0.55, 1.15);

      const gildedTitle = growth['绝活'] ? `绝活·${growth['绝活']}` : pickedRule.title;
      const gildedSub = growth['绝活'] ? `个人刻录绝活（台风${growth['台风']} · 默契${growth['舞台默契']}）` : pickedRule.sub;
      const badgeLine = `魅${stats.CHA}·智${stats.INT}·感${stats.WIS}${tugAddPct >= 0 ? ` · 声浪+${Math.round(tugAddPct * 100)}%` : ` · 声浪${Math.round(tugAddPct * 100)}%`}`;

      return {
        name: actorName,
        roleHint: lifeProf || '自由表演者',
        stats,
        rankLv,
        san,
        growth,
        traitTags: traitTags.slice(0, 4),
        skillRoots,
        bonus: {
          tugAddPct,
          critPct,
          riskMul,
          wisReveal: stats.WIS >= 13,
          firstStrike: stats.DEX >= 14,
          conLowOverload
        },
        badgeLine,
        gildedActKey: pickedRule.key,
        gildedTitle,
        gildedSub
      };
    }

    function getNeonTeamSynergyState(sd, memberNames) {
      const list = Array.isArray(memberNames)
        ? Array.from(new Set(memberNames.map(x => String(x || '').trim()).filter(Boolean)))
        : [];
      if (list.length < 2) {
        return { balanced: false, dualSkillName: '', favoredName: '', neglectedNames: [], maxGap: 0 };
      }
      let minAvg = 100;
      let maxAvg = 0;
      let allMindOk = true;
      let maxFavor = -1;
      let minFavor = 999999;
      let favoredName = '';
      const favors = [];
      for (let i = 0; i < list.length; i++) {
        const nm = list[i];
        const g = getNeonActorGrowth(sd, nm);
        const avg = (g['唱功'] + g['台风'] + g['控场']) / 3;
        if (avg < minAvg) minAvg = avg;
        if (avg > maxAvg) maxAvg = avg;
        if (g['心态'] < 60) allMindOk = false;
        const fv = g['偏心计数'];
        favors.push({ name: nm, fv });
        if (fv > maxFavor) { maxFavor = fv; favoredName = nm; }
        if (fv < minFavor) minFavor = fv;
      }
      const maxGap = Math.round(maxAvg - minAvg);
      const balanced = maxGap <= 15 && allMindOk;
      const neglectedNames = (maxFavor - minFavor >= 2)
        ? favors.filter(x => (maxFavor - x.fv) >= 2).map(x => x.name)
        : [];
      const dualSkillName = balanced ? `双星合鸣·${list[0]}×${list[1]}` : '';
      return {
        balanced,
        dualSkillName,
        favoredName: neglectedNames.length ? favoredName : '',
        neglectedNames,
        maxGap
      };
    }

    function trainNeonActor(sd, name, type, roleHint, memberNames) {
      const actorName = String(name || '').trim();
      if (!sd || typeof sd !== 'object' || !actorName) {
        return { ok: false, msg: '目标成员无效', costCoins: 0, record: null, promptHint: '', synergyState: getNeonTeamSynergyState(sd, memberNames) };
      }
      const root = ensureNeonArchiveRoot(sd);
      const curSlot = (typeof getNeonTimeSlot === 'function') ? getNeonTimeSlot(sd) : 'D0|默认时段';
      const rec = getNeonActorGrowth(sd, actorName, roleHint);
      const nz = sd['区域机制']['极乐霓虹界'];
      const band = nz['乐队'] || (nz['乐队'] = {});
      let costCoins = 0;
      let msg = '';
      let promptHint = '';

      if (type === 'vocal' || type === 'stage' || type === 'mc') {
        if (root['上次个人特训时段'] === curSlot) {
          return { ok: false, msg: '本时段已完成个人特训，请换时段后再练', costCoins: 0, record: rec, promptHint: '', synergyState: getNeonTeamSynergyState(sd, memberNames) };
        }
        costCoins = 80;
        if (typeof spendPlayerCoins === 'function' && !spendPlayerCoins(sd, costCoins)) {
          return { ok: false, msg: '弦币不足 80，无法开启专项特训', costCoins: 0, record: rec, promptHint: '', synergyState: getNeonTeamSynergyState(sd, memberNames) };
        }
        const fieldMap = { vocal: '唱功', stage: '台风', mc: '控场' };
        const labelMap = { vocal: '声乐/器乐精修', stage: '台风镜感特训', mc: '综艺控场话术' };
        const fk = fieldMap[type];
        rec[fk] = clamp(rec[fk] + 8, 0, 100);
        rec['心态'] = clamp(rec['心态'] - 5, 0, 100);
        rec['舞台默契'] = clamp(rec['舞台默契'] + 3, 0, 100);
        rec['偏心计数'] = rec['偏心计数'] + 1;
        root['角色养成'][actorName] = rec;
        root['上次个人特训时段'] = curSlot;
        const syn = getNeonTeamSynergyState(sd, memberNames);
        if (syn.neglectedNames.length) {
          band['裂痕'] = clamp(un(band['裂痕'], 0) + 8, 0, 100);
        } else if (syn.balanced) {
          band['默契'] = clamp(un(band['默契'], 30) + 10, 0, 100);
        }
        msg = `${actorName} 完成「${labelMap[type]}」（${fk}→${rec[fk]}）`;
        upsertNeonSlotSummary(sd, '养成', `${actorName}${fk}${rec[fk]}·默契${rec['舞台默契']}`);
        promptHint = `【演艺台/排练特训】为「${actorName}」安排「${labelMap[type]}」（${fk}+8、心态-5、舞台默契+3，扣 80 弦币；前端已落账禁复算）${syn.neglectedNames.length ? `；冷落成员「${syn.neglectedNames.join('、')}」心生芥蒂（裂痕+8）` : ''}。`;
        return { ok: true, msg, costCoins, record: rec, promptHint, synergyState: syn };
      }

      if (type === 'talk') {
        if (root['上次后台谈心时段'] === curSlot) {
          return { ok: false, msg: '本时段已做过后台减压谈心', costCoins: 0, record: rec, promptHint: '', synergyState: getNeonTeamSynergyState(sd, memberNames) };
        }
        rec['心态'] = clamp(rec['心态'] + 22, 0, 100);
        rec['舞台默契'] = clamp(rec['舞台默契'] + 6, 0, 100);
        if (rec['偏心计数'] > 0) rec['偏心计数'] = Math.max(0, rec['偏心计数'] - 1);
        root['角色养成'][actorName] = rec;
        root['上次后台谈心时段'] = curSlot;
        const syn = getNeonTeamSynergyState(sd, memberNames);
        const tierHook = rec['舞台默契'] >= 85
          ? '（舞台默契已臻 85 顶峰，眼神交汇即可盲接安可双人终曲）'
          : (rec['舞台默契'] >= 60 ? '（舞台默契突破 60，排练与后台互动明显松弛亲近）' : '');
        msg = `${actorName} 后台减压谈心完成（心态→${rec['心态']}，舞台默契→${rec['舞台默契']}）`;
        upsertNeonSlotSummary(sd, '养成', `${actorName}谈心·心态${rec['心态']}默契${rec['舞台默契']}`);
        promptHint = `【演艺台/排练特训】与「${actorName}」进行后台减压谈心（心态+22、舞台默契+6；前端已落账禁复算）${tierHook}。`;
        return { ok: true, msg, costCoins: 0, record: rec, promptHint, synergyState: syn };
      }

      if (type === 'inscribe') {
        const bestVal = Math.max(rec['唱功'], rec['台风'], rec['控场']);
        if (bestVal < 70 || rec['舞台默契'] < 40) {
          return { ok: false, msg: '需任意主属性≥70 且舞台默契≥40 才可刻录绝活', costCoins: 0, record: rec, promptHint: '', synergyState: getNeonTeamSynergyState(sd, memberNames) };
        }
        const curIdx = NEON_INSCRIPTION_POOL.indexOf(rec['绝活']);
        const nextSkill = NEON_INSCRIPTION_POOL[(curIdx + 1) % NEON_INSCRIPTION_POOL.length];
        rec['绝活'] = nextSkill;
        root['角色养成'][actorName] = rec;
        const syn = getNeonTeamSynergyState(sd, memberNames);
        msg = `${actorName} 已刻录绝活「${nextSkill}」`;
        upsertNeonSlotSummary(sd, '养成', `${actorName}刻录[${nextSkill}]`);
        promptHint = `【演艺台/排练特训】「${actorName}」正式刻录舞台绝活「${nextSkill}」（符合舞台抑压协议，前端已落账禁复算）。`;
        return { ok: true, msg, costCoins: 0, record: rec, promptHint, synergyState: syn };
      }

      return { ok: false, msg: '未知特训指令', costCoins: 0, record: rec, promptHint: '', synergyState: getNeonTeamSynergyState(sd, memberNames) };
    }

    function rollNeonRivalIntent(mode, actIdx, state) {
      const step = clamp(Number(actIdx) || 1, 1, 4);
      const isPk = mode === 'live_pk';
      if (isPk) {
        if (step === 1) {
          return { id: 'pk_rush', icon: '⚡', label: '冲榜硬拼', threatTxt: '反噬 -8 拉锯', backlashTug: -8, backlashRisk: 0, counterKeys: ['sing', 'boost', 'vocal', 'steady'], isHighDanger: false, nextHint: '' };
        }
        if (step === 2) {
          return { id: 'pk_trap', icon: '🗡', label: '带节奏挖坑', threatTxt: '舆情 +6 · 下拍蓄力偷塔', backlashTug: -6, backlashRisk: 6, counterKeys: ['provoke', 'dirt', 'trick', 'stage'], isHighDanger: false, nextHint: '预告：第3拍对手将发动「蓄力偷塔」！' };
        }
        return { id: 'pk_snipe', icon: '🔥', label: '蓄力偷塔', threatTxt: '高危 -16 拉锯（稳场压至-5）', backlashTug: -16, backlashRisk: 4, counterKeys: ['dirt', 'boost', 'trick', 'rock'], isHighDanger: true, nextHint: '' };
      }
      if (step === 1) {
        return { id: 'band_wall', icon: '🎸', label: '强音压场', threatTxt: '反噬 -8 灯海', backlashTug: -8, backlashRisk: 0, counterKeys: ['sync', 'vocal', 'steady'], isHighDanger: false, nextHint: '' };
      }
      if (step === 2) {
        return { id: 'band_lure', icon: '🎶', label: '抒情夺共鸣', threatTxt: '裂痕 +4 · 下拍暗扰频段', backlashTug: -7, backlashRisk: 4, counterKeys: ['rock', 'solo', 'stage'], isHighDanger: false, nextHint: '预告：第3幕对手将发动「暗扰频段」！' };
      }
      if (step === 3) {
        return { id: 'band_jam', icon: '🔥', label: '暗扰频段', threatTxt: '高危 -16 灯海（稳场压至-5）', backlashTug: -16, backlashRisk: 6, counterKeys: ['icebreak', 'solo', 'steady', 'sync'], isHighDanger: true, nextHint: '' };
      }
      return { id: 'band_encore', icon: '✨', label: '华彩抢镜', threatTxt: '反噬 -10 灯海', backlashTug: -10, backlashRisk: 2, counterKeys: ['icebreak', 'rock', 'sync'], isHighDanger: false, nextHint: '' };
    }

    function calcNeonShowdownTurn(ctx) {
      const c = ctx || {};
      const actKey = String(c.actKey || 'sing').trim();
      const baseSwing = Number(c.baseSwing) || 8;
      const intent = c.intent || {};
      const beat = clamp(Number(c.beat) || 0, 0, 3);
      const lastAct = String(c.lastAct || '').trim();
      const profile = c.profile || {};
      const bonus = profile.bonus || {};
      const tugAddPct = clamp(Number(bonus.tugAddPct) || 0, -0.20, 0.45);
      const critPct = clamp(Number(bonus.critPct) || 12, 5, 55);
      const riskMul = Number(bonus.riskMul) || 1;
      const counterKeys = Array.isArray(intent.counterKeys) ? intent.counterKeys : [];
      const countered = counterKeys.indexOf(actKey) >= 0;
      const isSameMove = Boolean(lastAct && lastAct === actKey);
      const critHit = Math.random() * 100 < critPct;
      const stakeMul = c.stakeType === 'hot' ? 1.1 : 1.0;

      const rawDelta = baseSwing
        * (1 + tugAddPct)
        * (countered ? 1.45 : 1.0)
        * (isSameMove ? 0.7 : 1.0)
        * (critHit ? 1.2 : 1.0)
        * stakeMul;
      const tugDelta = clamp(Math.round(rawDelta), -18, 24);

      let rivalBacklash = Number(intent.backlashTug) || 0;
      if (countered) {
        rivalBacklash = 0;
      } else if (intent.isHighDanger && beat === 0 && actKey === 'steady') {
        rivalBacklash = -5;
      }

      const beatDelta = countered ? 1 : (c.batonPass ? 1 : 0);
      const rawRisk = Number(intent.backlashRisk) || 0;
      const riskDelta = countered ? 0 : Math.round(rawRisk * riskMul);
      const riftDelta = (c.mode !== 'live_pk' && !countered && riskDelta > 0) ? Math.min(8, Math.ceil(riskDelta * 0.6)) : 0;
      const encoreDelta = c.mode === 'live_pk' ? 0 : Math.round(6 + (countered ? 6 : 0) + (c.isBandSolo ? 4 : 0));

      const counterTxt = countered ? 'COUNTER! 破势反打' : '';
      const stampTxt = countered ? 'COUNTER!' : (critHit ? 'CRIT!' : '');
      const toastTxt = countered
        ? `⚡ 破势反打！克制「${intent.label || '对手'}」（声浪 +${tugDelta}）`
        : (intent.isHighDanger && beat === 0 && actKey === 'steady'
          ? `🛡 稳场兜底生效！高压反噬压低至 ${rivalBacklash}`
          : `${critHit ? '✨ 暴击！' : ''}拉锯 ${tugDelta >= 0 ? '+' : ''}${tugDelta}${rivalBacklash < 0 ? ` / 受反噬 ${rivalBacklash}` : ''}`);
      const logLine = `${counterTxt ? `[${counterTxt}] ` : ''}声浪${tugDelta >= 0 ? '+' : ''}${tugDelta}${isSameMove ? '(连用×0.7)' : ''}${rivalBacklash < 0 ? `｜反噬${rivalBacklash}` : ''}`;

      return {
        countered,
        counterTxt,
        critHit,
        isSameMove,
        tugDelta,
        rivalBacklash,
        beatDelta,
        riskDelta,
        riftDelta,
        encoreDelta,
        logLine,
        toastTxt,
        stampTxt
      };
    }

    function checkNeonOfficialMatchSlot(sd, mode) {
      const root = ensureNeonArchiveRoot(sd);
      const curSlot = (typeof getNeonTimeSlot === 'function') ? getNeonTimeSlot(sd) : 'D0|默认时段';
      const key = mode === 'live_pk' ? '上次PK正赛时段' : '上次对邦正赛时段';
      return {
        isOfficial: String(root[key] || '') !== curSlot,
        curSlot
      };
    }

    function markNeonOfficialMatchSlot(sd, mode) {
      const root = ensureNeonArchiveRoot(sd);
      const curSlot = (typeof getNeonTimeSlot === 'function') ? getNeonTimeSlot(sd) : 'D0|默认时段';
      const key = mode === 'live_pk' ? '上次PK正赛时段' : '上次对邦正赛时段';
      root[key] = curSlot;
      return curSlot;
    }

    function applyNeonShowdownMvpGrowth(sd, mode, mvpName, win, stakeInfo, isOfficial) {
      const actorName = String(mvpName || '主角').trim() || '主角';
      const stk = stakeInfo || {};
      if (!isOfficial) {
        const line = `自由切磋(${win ? '胜' : '负'})·0永久奖励`;
        upsertNeonSlotSummary(sd, '演出', line);
        return {
          mvpName: actorName,
          fansAdd: 0,
          bondAdd: 0,
          statKey: '',
          summaryLine: line,
          promptSuffix: '（当前为同游戏时段自由切磋模式，不重复计入永久成长与声望收益）'
        };
      }

      markNeonOfficialMatchSlot(sd, mode);
      const rec = getNeonActorGrowth(sd, actorName);
      const fansAdd = win ? 260 : 120;
      const bondAdd = 5;
      const statKey = mode === 'live_pk' ? '控场' : '唱功';
      rec['粉丝'] += fansAdd;
      rec['舞台默契'] = clamp(rec['舞台默契'] + bondAdd, 0, 100);
      rec[statKey] = clamp(rec[statKey] + 3, 0, 100);
      rec['历史MVP'] += 1;
      const root = ensureNeonArchiveRoot(sd);
      root['角色养成'][actorName] = rec;

      const nz = sd['区域机制']['极乐霓虹界'];
      const agency = nz['演艺'] || (nz['演艺'] = {});
      let stakePrompt = '';
      if (stk.type === 'hot') {
        const penaltyNote = win
          ? `热搜赌约胜出：${actorName}登顶霓虹话题`
          : `热搜赌约败北：${actorName}须兑现舞台惩罚`;
        agency['通告'] = penaltyNote.slice(0, 36);
        syncNeonOpinionCrisis(sd, win ? -4 : 12);
        stakePrompt = `；${penaltyNote}`;
      }
      const summaryLine = `${mode === 'live_pk' ? 'PK' : '对邦'}${win ? '胜' : '负'}·MVP:${actorName}(粉+${fansAdd})`;
      upsertNeonSlotSummary(sd, '演出', summaryLine);
      return {
        mvpName: actorName,
        fansAdd,
        bondAdd,
        statKey,
        summaryLine,
        promptSuffix: `本场 MVP「${actorName}」（粉丝+${fansAdd}、${statKey}+3、舞台默契+${bondAdd}${stakePrompt}；前端已落账禁复算）。`
      };
    }

    function getNeonPortraitCandidates(name, expr) {
      const charName = String(name || '主角').trim() || '主角';
      const mood = String(expr || '微笑').trim() || '微笑';
      const list = [];
      const pushUnique = u => {
        const s = String(u || '').trim();
        if (s && list.indexOf(s) < 0) list.push(s);
      };
      try {
        const diffMod = (typeof P !== 'undefined' && P && P.ChordDiff) || (typeof globalThis !== 'undefined' && globalThis.ChordDiff);
        if (diffMod && typeof diffMod.url === 'function') {
          const u = diffMod.url(charName, mood);
          if (typeof u === 'string') pushUnique(u);
          else if (u && typeof u === 'object') {
            pushUnique(u.primary);
            pushUnique(u.fallback);
            if (Array.isArray(u.fallbacks)) u.fallbacks.forEach(pushUnique);
          }
        }
      } catch (_err) { void _err; }
      const encName = encodeURIComponent(charName);
      pushUnique('/img/chord_diff/' + encName + '/' + encodeURIComponent(mood) + '.webp');
      pushUnique('/img/chord_diff/' + encName + '/' + encodeURIComponent('微笑') + '.webp');
      return list;
    }

    /* >>> MODULE: 04_battle_stage.js >>> */
    /* =====================================================================
       4. 战盘热注册：极乐霓虹夜街 / L4暗巷火拼 / 赏金斗场 / 赌局掀桌实战 + 赛博义体超频
       方案 A 定位净化：日常连麦PK与乐队对邦已交由独立无棋盘「霓虹演出对决台（04b）」承接；
       本模块专注极乐区硬核实战（21套3D地块/地形融合「过载光幕·丁达尔神光」/音浪传导与调音台音箱塔/1~3档赛博义体超频与酸雨积水散热），
       并完整保留 isStageMode 舞台兼容兜底（老存档或玩家手动强制进舞台战盘时仍 0 报错运行）。
       ===================================================================== */
    const NEON_STAGE_MODES = {
      idol_clash: {
        attr: 'idol_clash',
        titlePrefix: '🎸 同台对邦',
        tugLabel: '声浪拔河',
        encoreLabel: '✨ 安可充能 ENCORE',
        termDict: {
          hp: '心态值',
          shield: '粉丝护盾',
          poise: '节奏稳态',
          energy: '打Call热度',
          damage: '声浪压制',
          heal: '合声回暖',
          hitCrit: '★ PERFECT!!',
          hitOk: '♪ GOOD',
          hitMiss: '✕ 走音',
          reportTitle: '同台对邦演艺战报'
        },
        cellLabels: ['后台调音', '灯光控台', '侧翼和声', '副麦互动', '聚光C位', '主麦焦点', '侧翼和声', '乐手音箱', '观众前排'],
        danmakuPool: [
          '【前排应援】这波主副歌衔接太炸了，灯海全亮起来了！',
          '【乐评席】低频稳得像钉在地板上，C位聚光压迫感拉满！',
          '【打Call团】全场挥棒跟拍！安可条马上就要顶穿了！',
          '【后台直拍】切音零失误，热搜实时词条正在飙升！'
        ]
      },
      live_pk: {
        attr: 'live_pk',
        titlePrefix: '🎙 连麦 PK',
        tugLabel: 'PK 血条',
        encoreLabel: '⚡ 翻盘热潮 FEVER',
        termDict: {
          hp: '留存率',
          shield: '粉丝护盾',
          poise: '人设防线',
          energy: '打Call热度',
          damage: '带节奏攻势',
          heal: '控评回血',
          hitCrit: '★ PERFECT!!',
          hitOk: '♪ GOOD',
          hitMiss: '✕ 走音',
          reportTitle: '连麦PK直播战报'
        },
        cellLabels: ['房管控评', '弹幕前哨', '左半屏区', '左麦焦点', '连麦中线', '右麦焦点', '右半屏区', '热搜风向', '榜一大哥席'],
        danmakuPool: [
          '【榜一大哥】星穹火箭刷起来，把 PK 血条往左硬推！',
          '【房管小队】控评稳住别被带节奏，反手造梗拉留存！',
          '【吃瓜路人】这波连麦爆梗笑死我了，直接冲上热搜前三！',
          '【超话前排】金箔 SC 飘屏了！全员切号点亮灯牌！'
        ]
      }
    };

    function detectNeonStageMode(battle, nz, band) {
      const explicit = String((battle && (battle.stageMode || battle.stageAttr || battle.mode)) || '').trim().toLowerCase();
      if (explicit === 'idol_clash' || explicit === 'live_pk') return explicit;
      const probe = String([
        battle && battle.openingMode,
        battle && battle['开局模式'],
        battle && battle.title,
        battle && battle.scene,
        battle && battle.subtitle,
        battle && battle.env,
        battle && battle.topic
      ].filter(Boolean).join(' '));
      if (/对邦|竞演|livehouse|演唱会|舞台对决|偶像对决|乐队对决/i.test(probe)) {
        return 'idol_clash';
      }
      if (/连麦|直播pk|主播pk|带节奏/i.test(probe)) {
        return 'live_pk';
      }
      if (battle && battle.isStageMode) {
        const bandState = String(un(band && band['状态'], '')).trim();
        const chState = String(readNeon(nz, '频道状态', '当前频段', '关播') || '关播').trim();
        if (bandState === '竞演' || bandState === '破冰蓄势') return 'idol_clash';
        if (/连麦|pk|直播/i.test(chState)) return 'live_pk';
        return 'idol_clash';
      }
      return '';
    }

    function applyStageCellLabels(cells, labels) {
      if (!Array.isArray(cells) || !cells.length || !Array.isArray(labels) || !labels.length) return;
      const n = cells.length;
      const mid = Math.floor(n / 2);
      const srcMid = Math.floor(labels.length / 2);
      for (let i = 0; i < n; i++) {
        if (!cells[i]) continue;
        if (n === labels.length) {
          cells[i].label = labels[i];
        } else if (i === mid) {
          cells[i].label = labels[srcMid];
        } else {
          const mapped = Math.min(labels.length - 1, Math.floor((i * labels.length) / n));
          cells[i].label = labels[mapped];
        }
      }
    }

    function pushBattleHook(battle, evName, fn, id) {
      if (!battle || !evName || typeof fn !== 'function') return;
      if (!battle._hooks) battle._hooks = {};
      if (!battle._hooks[evName]) battle._hooks[evName] = [];
      const hookId = id || ('neon_' + evName);
      const list = battle._hooks[evName];
      const idx = list.findIndex(item => item && item.id === hookId);
      if (idx >= 0) {
        list[idx] = { id: hookId, fn };
      } else {
        list.push({ id: hookId, fn });
      }
    }

    function renderNeonClashHudHtml(battle) {
      if (!battle || !battle.isStageMode) return '';
      const modeKey = battle._neonStageMode || 'idol_clash';
      const cfg = NEON_STAGE_MODES[modeKey] || NEON_STAGE_MODES.idol_clash;
      const tug = clamp(battle._neonTug != null ? battle._neonTug : 50, 0, 100);
      const encore = clamp(battle._neonEncore || 0, 0, 100);
      const bName = esc(battle._neonStageTitle || battle._neonBandName || (modeKey === 'live_pk' ? '表频直播间' : '我方乐队'));
      const stateTag = tug >= 70
        ? (modeKey === 'live_pk' ? '🔥 控评压制' : '🔥 主场压制')
        : (tug <= 30 ? (modeKey === 'live_pk' ? '⚡ 节奏告急·破势' : '⚡ 逆风抢镜·破势') : '⚖ 势均力敌');
      const dmLine = String(battle._neonDanmaku || cfg.danmakuPool[0] || '');
      const scBanner = String(battle._neonScBanner || '').trim();
      const pulseCls = (battle._neonEncorePulseUntil && battle._neonEncorePulseUntil > Date.now()) ? ' is-encore-pulse' : '';
      return `<div class="nj-neon-clash-top${pulseCls}">` +
        `<span>${cfg.titlePrefix} · <b style="color:#00F5D4">${bName}</b> <span style="opacity:.8">${stateTag}</span></span>` +
        `<span>${cfg.tugLabel} <b style="color:#00F5D4">${tug}</b> : <b style="color:#FF5C8D">${100 - tug}</b></span>` +
      `</div>` +
      `<div class="nj-neon-tug-bar"><div class="nj-neon-tug-ally" style="width:${tug}%"></div><span class="nj-neon-tug-mid"></span></div>` +
      `<div class="nj-neon-encore-wrap"><span>${cfg.encoreLabel}</span><div class="nj-neon-encore-bar"><div class="nj-neon-encore-fill" style="width:${encore}%"></div></div><b style="color:#FFB020">${encore}%</b></div>` +
      (dmLine ? `<div class="nj-neon-stage-dm-rail"><span class="nj-neon-stage-dm-tag">${modeKey === 'live_pk' ? 'LIVE DM' : 'CALL'}</span><span>${esc(dmLine)}</span></div>` : '') +
      (scBanner ? `<div class="nj-neon-stage-sc"><span>✦ ${esc(scBanner)}</span><strong>SC // GOLD</strong></div>` : '');
    }

    function isCyberCoolingTerrain(terrain) {
      return /潮湿|酸雨|积水|冷却|净水|冰|雨|水/i.test(String(terrain || ''));
    }

    function isCyberHeatTerrain(terrain) {
      return /过载|火|灼|熔|热|电弧/i.test(String(terrain || ''));
    }

    const CYBER_AFFIX_ANY = 1;
    const CYBER_AFFIX_CORE = 2;
    const CYBER_AFFIX_COOLANT = 4;
    const CYBER_AFFIX_SPINE = 8;

    function getUnitCyberAffixSig(u) {
      if (!u) return '';
      const a = Array.isArray(u.affixes) ? u.affixes.length : 0;
      const t = Array.isArray(u.tags) ? u.tags.length : 0;
      const p = Array.isArray(u.passives) ? u.passives.length : 0;
      const tr = Array.isArray(u.traits) ? u.traits.length : 0;
      const eq = Array.isArray(u.equips) ? u.equips.length : (Array.isArray(u.items) ? u.items.length : 0);
      return `${a}:${t}:${p}:${tr}:${eq}:${u._cyberEquipVer || 0}`;
    }

    function readCyberStatCache() {
      try {
        const sd = readLatestStat();
        const nz = (sd && sd['区域机制'] && sd['区域机制']['极乐霓虹界']) || (sd && sd['世界'] && sd['世界']['区域机制'] && sd['世界']['区域机制']['极乐霓虹界']) || {};
        const lib = nz && nz['暗巷'] && nz['暗巷']['档案'] && Array.isArray(nz['暗巷']['档案']['义体库'])
          ? nz['暗巷']['档案']['义体库']
          : [];
        const bagParts = [];
        const bags = [sd && sd['背包'], sd && sd['主角'] && sd['主角']['背包']].filter(Boolean);
        for (let b = 0; b < bags.length; b++) {
          const bag = bags[b];
          if (Array.isArray(bag)) {
            bag.forEach(it => bagParts.push(typeof it === 'object' && it ? [it.id, it.affix, it.name, it['名称'], it['效果']].join(' ') : String(it || '')));
          } else if (bag && typeof bag === 'object') {
            Object.keys(bag).forEach(k => {
              const v = bag[k];
              const vs = (v && typeof v === 'object') ? [v['类别'], v['效果'], v['部位'], v.affix, v.id].join(' ') : String(v || '');
              bagParts.push(k + ' ' + vs);
            });
          }
        }
        const libParts = lib.map(x => (x && typeof x === 'object') ? [x.id, x.affix, x.name, x['名称']].join(' ') : String(x || ''));
        return { hasLib: lib.length > 0, joined: libParts.concat(bagParts).join(' ') };
      } catch (e) {
        return { hasLib: false, joined: '' };
      }
    }

    function computeUnitCyberAffixMask(u, statCache, skipMvu) {
      if (!u) return 0;
      let mask = 0;
      const lists = [u.affixes, u.tags, u.passives, u.traits];
      for (let i = 0; i < lists.length; i++) {
        const arr = lists[i];
        if (!Array.isArray(arr)) continue;
        for (let j = 0; j < arr.length; j++) {
          const item = arr[j];
          const id = (item && typeof item === 'object') ? (item.id || item.key || item.name || '') : String(item || '');
          if (!id) continue;
          if (id === 'cyber_overclock_core') mask |= (CYBER_AFFIX_ANY | CYBER_AFFIX_CORE);
          else if (id === 'cyber_coolant_vent') mask |= (CYBER_AFFIX_ANY | CYBER_AFFIX_COOLANT);
          else if (id === 'cyber_amp_spine') mask |= (CYBER_AFFIX_ANY | CYBER_AFFIX_SPINE);
          else if (/^cyber_|义体|超频|液冷|增幅脊柱/.test(id)) mask |= CYBER_AFFIX_ANY;
        }
      }
      if (!skipMvu && (u.isHero || u.side === 'ally')) {
        const sc = statCache || readCyberStatCache();
        const joined = sc && sc.joined ? sc.joined : '';
        if (sc && sc.hasLib) mask |= CYBER_AFFIX_ANY;
        if (joined) {
          if (/cyber_overclock_core|cyber_coolant_vent|cyber_amp_spine|义体超频|超频核|液氮散热|增幅脊柱/.test(joined)) {
            mask |= CYBER_AFFIX_ANY;
          }
          if (joined.indexOf('cyber_overclock_core') >= 0 || /超频|脊柱|义眼/.test(joined)) {
            mask |= (CYBER_AFFIX_ANY | CYBER_AFFIX_CORE);
          }
          if (joined.indexOf('cyber_coolant_vent') >= 0 || /散热|液氮|降噪|液冷/.test(joined)) {
            mask |= (CYBER_AFFIX_ANY | CYBER_AFFIX_COOLANT);
          }
          if (joined.indexOf('cyber_amp_spine') >= 0 || /增幅|声纹|脊柱/.test(joined)) {
            mask |= (CYBER_AFFIX_ANY | CYBER_AFFIX_SPINE);
          }
        }
      }
      u._cyberAffixMask = mask;
      u._cyberAffixSig = getUnitCyberAffixSig(u);
      return mask;
    }

    function getUnitCyberAffixMask(u, opts) {
      if (!u) return 0;
      const sig = getUnitCyberAffixSig(u);
      if (typeof u._cyberAffixMask === 'number' && u._cyberAffixSig === sig) {
        return u._cyberAffixMask;
      }
      const skipMvu = !!(opts && opts.skipMvu);
      return computeUnitCyberAffixMask(u, opts && opts.statCache, skipMvu);
    }

    function cacheBattleCyberAffixMasks(battle) {
      if (!battle) return;
      const statCache = readCyberStatCache();
      const all = [].concat(battle.allies || [], battle.enemies || []);
      for (let i = 0; i < all.length; i++) {
        if (all[i]) computeUnitCyberAffixMask(all[i], statCache, false);
      }
      battle._cyberAffixCached = true;
    }

    function unitHasCyberAffix(u, affixId) {
      if (!u) return false;
      const mask = getUnitCyberAffixMask(u);
      if (!affixId) return (mask & CYBER_AFFIX_ANY) !== 0;
      if (affixId === 'cyber_overclock_core') return (mask & CYBER_AFFIX_CORE) !== 0;
      if (affixId === 'cyber_coolant_vent') return (mask & CYBER_AFFIX_COOLANT) !== 0;
      if (affixId === 'cyber_amp_spine') return (mask & CYBER_AFFIX_SPINE) !== 0;
      const lists = [u.affixes, u.tags, u.passives, u.traits];
      for (let i = 0; i < lists.length; i++) {
        const arr = lists[i];
        if (!Array.isArray(arr)) continue;
        for (let j = 0; j < arr.length; j++) {
          const item = arr[j];
          const id = (item && typeof item === 'object') ? (item.id || item.key || item.name || '') : String(item || '');
          if (id === affixId) return true;
        }
      }
      return false;
    }

    function unitCanUseCyberOverclock(u, battle) {
      if (!u || u.hp <= 0) return false;
      if (battle && battle._neonDistrictBound) return true;
      if (battle && (battle._neonStageActive || battle.district === '极乐霓虹界')) return true;
      if (u._cyberHeat > 0) return true;
      if (u.status && (u.status['义体超频'] > 0 || u.status['过热反噬'] > 0)) return true;
      if (battle && !battle._neonDistrictBound) {
        return (getUnitCyberAffixMask(u, { skipMvu: true }) & CYBER_AFFIX_ANY) !== 0;
      }
      return (getUnitCyberAffixMask(u) & CYBER_AFFIX_ANY) !== 0;
    }

    function applyCyberTurnHeatTick(b, u) {
      if (!b || !u || u.hp <= 0) return;
      const st = u.status || {};
      const ocTier = clamp(st['义体超频'] || 0, 0, 3);
      const hasOverheat = (st['过热反噬'] || 0) > 0;
      if (!u._cyberHeat && ocTier <= 0 && !hasOverheat) return;
      const cells = Array.isArray(b.cells) ? b.cells : [];
      const c = cells[u.cell];
      const terrain = c ? c.terrain : '';
      let heat = Number(u._cyberHeat) || 0;
      if (ocTier > 0) heat += ocTier * 15;
      else heat -= 15;
      let cooledByTile = false;
      if (isCyberCoolingTerrain(terrain)) {
        heat -= 35;
        cooledByTile = true;
      } else if (isCyberHeatTerrain(terrain)) {
        heat += 20;
      }
      if (unitHasCyberAffix(u, 'cyber_coolant_vent')) {
        heat -= 15;
      }
      heat = clamp(Math.round(heat), 0, 120);
      u._cyberHeat = heat;
      if (cooledByTile && heat < 60 && u.status && u.status['过热反噬'] > 0) {
        u.status['过热反噬'] = 0;
        if (Array.isArray(b.logs)) {
          b.logs.push({ text: `❄️ 【义体急速散热】${u.name}借「${terrain}」地块降温，热量降至 ${heat}/100，解除「过热反噬」！`, type: 'env' });
        }
      }
      if (heat >= 100) {
        const burnDmg = Math.max(1, Math.min(Math.max(0, (u.hp || 1) - 1), Math.round((u.maxHp || 100) * 0.12)));
        if (burnDmg > 0) u.hp = Math.max(1, u.hp - burnDmg);
        if (!u.status) u.status = {};
        u.status['过热反噬'] = 2;
        u.status['义体超频'] = 0;
        u._cyberHeat = 45;
        b._neonCyberOverheatCount = (b._neonCyberOverheatCount || 0) + 1;
        const splashDmg = Math.max(1, Math.round(burnDmg * 0.5));
        const foes = u.side === 'ally' ? (b.enemies || []) : (b.allies || []);
        foes.forEach(f => {
          if (!f || f.hp <= 1) return;
          if (Math.abs((f.cell || 0) - (u.cell || 0)) <= 1) {
            f.hp = Math.max(1, f.hp - Math.min(f.hp - 1, splashDmg));
          }
        });
        if (Array.isArray(b.logs)) {
          b.logs.push({ text: `🔥 【义体过热反噬】${u.name}热量爆表！自灼 -${burnDmg}（非致命）并向邻格迸射 ${splashDmg} 电弧溅射，挂上 2 回合「过热反噬」。`, type: 'env' });
        }
      }
    }

    function settleNeonClashResult(battle, targetSd) {
      if (!battle || !battle.isStageMode || battle._neonSettled) return false;
      const allies = Array.isArray(battle.allies) ? battle.allies : [];
      const enemies = Array.isArray(battle.enemies) ? battle.enemies : [];
      const allyAlive = allies.some(u => u && u.hp > 0);
      const enemyAlive = enemies.some(u => u && u.hp > 0 && !u.subdued);
      let state = String(battle.state || '');
      if (state === '进行中' || !state) {
        if (allies.length && !allyAlive) state = '败北';
        else if (enemies.length && !enemyAlive) state = '胜利';
        else return false;
      }
      if (state !== '胜利' && state !== '败北') return false;
      const won = state === '胜利';
      const tug = clamp(battle._neonTug != null ? battle._neonTug : 50, 0, 100);
      const isLivePk = battle._neonStageMode === 'live_pk' || !!battle._neonLivePk;
      const battleUid = String(battle._neonBattleUid || battle.id || battle._uid || `nb_${battle.turn || 0}_${battle._neonStageTitle || 'stage'}`);
      let summary = '';
      let applied = false;

      const applySettlement = sd => {
        if (!sd || typeof sd !== 'object') return false;
        const { nz, band, agency } = ensureNeonPlayNodes(sd);
        const arc = isLivePk ? agency['档案'] : band['档案'];
        const settledIds = Array.isArray(arc['已结算场次']) ? arc['已结算场次'].slice(-12) : [];
        if (settledIds.indexOf(battleUid) >= 0) return false;
        settledIds.push(battleUid);
        arc['已结算场次'] = settledIds.slice(-12);

        if (isLivePk) {
          const prevStreak = clamp(un(agency['PK连胜'], 0), 0, 99);
          const nextStreak = won ? clamp(prevStreak + 1, 0, 99) : 0;
          const streakMult = won ? (1 + Math.min(5, prevStreak) * 0.1) : 1;
          const giftCoins = Math.round(((won ? 240 : 90) + tug * 2.5) * streakMult);
          const repDelta = Math.round(((won ? 75 : 20) + (tug >= 70 ? 30 : 0)) * streakMult);
          const expDelta = won ? 14 : 8;
          addPlayerCoins(sd, giftCoins);
          const nextRep = clamp(readNeon(nz, '当前声望', '主角声望', 0) + repDelta, 0, 10000);
          nz['当前声望'] = nextRep;
          nz['当前段位'] = resolveRepTier(nextRep).cur.name;
          nz['当前曝光度'] = clamp(readNeon(nz, '当前曝光度', '曝光度', 0) + expDelta, 0, 100);
          agency['PK连胜'] = nextStreak;
          summary = `${won ? '胜' : '负'} · 打赏+${giftCoins}弦币 / 声望+${repDelta} / 曝光+${expDelta} / PK连胜${nextStreak}`;
          agency['档案']['上次PK结算'] = summary;
          syncNeonDeskSummary(sd, `连麦PK${won ? '胜' : '负'}:+${giftCoins}币/+${repDelta}声望/连胜${nextStreak}`);
          syncNeonPhoneBadge(sd);
          applied = true;
          return true;
        }
        const vLv = clamp(Number(band['档案']['场馆等级']) || 0, 0, BAND_VENUES.length - 1);
        const venue = BAND_VENUES[vLv];
        const icebreakBonus = (won && battle._neonIcebreakActive) ? 1.2 : 1.0;
        const ticketCoins = Math.round(((won ? 320 : 120) * venue.mult + tug * 3) * icebreakBonus);
        const repDelta = Math.round(((won ? 90 : 25) * (1 + venue.repBonus) + (tug >= 70 ? 35 : 0)) * icebreakBonus);
        const expDelta = won ? 12 : 6;
        const riftDelta = won ? (battle._neonIcebreakActive ? -14 : -8) : 10;

        addPlayerCoins(sd, ticketCoins);
        const nextRep = clamp(readNeon(nz, '当前声望', '主角声望', 0) + repDelta, 0, 10000);
        nz['当前声望'] = nextRep;
        nz['当前段位'] = resolveRepTier(nextRep).cur.name;
        nz['当前曝光度'] = clamp(readNeon(nz, '当前曝光度', '曝光度', 0) + expDelta, 0, 100);
        band['裂痕'] = clamp(un(band['裂痕'], 0) + riftDelta, 0, 100);
        band['状态'] = '空闲';
        band['排练度'] = 20;
        if (won && (battle._neonIcebreakActive || un(band['破冰蓄势'], false))) {
          band['破冰蓄势'] = false;
        }
        band['档案']['赛后新曲重置'] = true;
        summary = `${won ? '胜' : '负'} · 票房+${ticketCoins}弦币 / 声望+${repDelta} / 曝光+${expDelta} / 裂痕${riftDelta >= 0 ? '+' : ''}${riftDelta}${won && battle._neonIcebreakActive ? ' / 破冰爆发已兑现' : ''} · 新曲重置20%`;
        band['档案']['上次对邦结算'] = summary;
        syncNeonDeskSummary(sd, `对邦${won ? '胜' : '负'}:+${ticketCoins}币/+${repDelta}声望${won && battle._neonIcebreakActive ? '/破冰兑现' : ''}`);
        syncNeonPhoneBadge(sd);
        applied = true;
        return true;
      };

      if (targetSd && typeof targetSd === 'object') {
        applySettlement(targetSd);
      } else {
        writeNeonStat(applySettlement);
      }
      battle._neonSettled = true;
      if (applied && summary && Array.isArray(battle.logs)) {
        battle.logs.push({ text: `🏆 【${isLivePk ? '连麦PK自动结算' : '同台对邦自动结算'}】${summary}`, type: won ? 'win' : 'env' });
      }
      if (P.__njActiveNeonBattle === battle) P.__njActiveNeonBattle = null;
      return applied;
    }

    function cleanNeonBattleVfxNodes() {
      try {
        doc.querySelectorAll('.njb-neon-duet-flash').forEach(el => {
          if (el && el.parentNode) el.parentNode.removeChild(el);
        });
      } catch (e) {}
    }

    let _neonBattleDisposers = [];
    let _neonBattleChatHandle = null;
    let _neonBattleChatFn = null;
    let _neonBattleCleanupBound = false;

    function registerNeonLiteGasResolver(targetHost) {
      const ch = P && P.ChordHost;
      const bHost = (targetHost && targetHost.battle) || (ch && ch.battle) || null;
      const regResolver = (ch && typeof ch.registerCellTileResolver === 'function')
        ? ch.registerCellTileResolver.bind(ch)
        : (bHost && typeof bHost.registerCellTileResolver === 'function' ? bHost.registerCellTileResolver.bind(bHost) : null);
      const unregResolver = (ch && typeof ch.unregisterCellTileResolver === 'function')
        ? ch.unregisterCellTileResolver.bind(ch)
        : (bHost && typeof bHost.unregisterCellTileResolver === 'function' ? bHost.unregisterCellTileResolver.bind(bHost) : null);
      if (!regResolver) return;
      if (unregResolver) {
        try { unregResolver('neon_stage_v2_lite'); } catch (e) {}
      }
      const liteResolver = (cell, battle) => {
        if (!cell || typeof cell !== 'object' || !battle || battle.isStageMode) return null;
        if (cell.assetId && String(cell.assetId).trim()) return null;
        const terr = String(cell.terrain || '').trim();
        const elev = String(cell.elevation || '').trim();
        const label = String(cell.label || cell.name || '').trim();
        if (elev === '深渊' || /^(深渊|冰面|浓雾|碎石|泥沼|油污|碎玻璃)$/.test(terr)) return null;
        if (cell.portal || cell.countdown || cell.shift || terr === '燃烧' || terr === '过载光幕' || cell.hazard) {
          return null;
        }
        const sceneTxt = [
          battle.title, battle.scene, battle.subtitle, battle.location,
          Array.isArray(battle.sceneTags) ? battle.sceneTags.join(' ') : '',
          Array.isArray(battle.tags) ? battle.tags.join(' ') : '',
          label
        ].filter(Boolean).join(' ');
        const isUndercity = /l4|罗丹|暗巷|地下|undercity|rodin|封锁|overload|过载|黑胶/i.test(sceneTxt);
        const isBackstage = /后台|化妆|backstage|dressing/i.test(sceneTxt);
        const isStreet = /街|大道|路|斑马线|crosswalk|纵街|广场/i.test(sceneTxt);
        if (elev === '高台' || /高台|升降|鼓台/i.test(terr)) return { id: 'elysium_drum_riser', gasPreset: 'none' };
        if (terr === '掩体' || cell.cover || /铁马|护栏|封锁|机柜/i.test(terr + ' ' + label)) {
          return { id: isUndercity ? 'elysium_server_blockade' : 'elysium_crowd_barrier', gasPreset: 'none' };
        }
        if (terr === '积水') return { id: 'elysium_rodin_alley', gasPreset: 'none' };
        if (terr === '清域') return isBackstage ? { id: 'elysium_idol_dressing', gasPreset: 'none' } : null;
        if (!terr || terr === '平地' || terr === '普通') {
          if (isBackstage) return { id: 'elysium_idol_dressing', gasPreset: 'none' };
          if (isUndercity) return { id: 'elysium_rodin_alley', gasPreset: 'none' };
          if (isStreet) return { id: 'elysium_neon_crosswalk', gasPreset: 'none' };
          return { id: 'elysium_stage', gasPreset: 'none' };
        }
        return null;
      };
      try { regResolver('极乐霓虹界', liteResolver, 'neon_stage_v2_lite', 65); } catch (e) {}
    }

    function cleanupNeonBattle() {
      const bHost = P.__njNeonBattleHost || (host && host.battle) || (P.ChordHost && P.ChordHost.battle) || null;
      const ch = P && P.ChordHost;
      const disposers = _neonBattleDisposers.slice();
      _neonBattleDisposers.length = 0;
      for (let i = 0; i < disposers.length; i++) {
        try { if (typeof disposers[i] === 'function') disposers[i](); } catch (e) {}
      }
      const unregResolverFns = [];
      if (ch && typeof ch.unregisterCellTileResolver === 'function') unregResolverFns.push(ch.unregisterCellTileResolver.bind(ch));
      if (bHost && typeof bHost.unregisterCellTileResolver === 'function') unregResolverFns.push(bHost.unregisterCellTileResolver.bind(bHost));
      unregResolverFns.forEach(fn => {
        try { fn('neon_stage_v2'); } catch (e) {}
        try { fn('neon_stage_v2_lite'); } catch (e) {}
      });
      if (bHost) {
        try { if (typeof bHost.unregisterUiAction === 'function') bHost.unregisterUiAction('cyber_overclock'); } catch (e) {}
        try {
          if (typeof bHost.unregisterUiWidget === 'function') {
            bHost.unregisterUiWidget('neon_stage_subheader');
            bHost.unregisterUiWidget('neon_clash_hud_chip');
          }
        } catch (e) {}
        try {
          if (typeof bHost.unregisterAffix === 'function') {
            bHost.unregisterAffix('cyber_overclock_core');
            bHost.unregisterAffix('cyber_coolant_vent');
            bHost.unregisterAffix('cyber_amp_spine');
          }
        } catch (e) {}
        try { if (typeof bHost.unregisterReportAnchor === 'function') bHost.unregisterReportAnchor('neon_stage_anchors'); } catch (e) {}
        try { if (typeof bHost.unregisterBgmResolver === 'function') bHost.unregisterBgmResolver('neon_stage_bgm'); } catch (e) {}
        try { if (typeof bHost.unregisterDistrictRule === 'function') bHost.unregisterDistrictRule('极乐霓虹界'); } catch (e) {}
      }
      cleanNeonBattleVfxNodes();
      P.__njNeonCellVisualsReady = false;
      P.__njNeonStoryboardsReady = false;
      P.__njActiveNeonBattle = null;
      P.__njNeonBattleRegistered = false;
      P.__njNeonBattleHost = null;
      if (_neonBattleCleanupBound) {
        _neonBattleCleanupBound = false;
        try { window.removeEventListener('pagehide', cleanupNeonBattle); } catch (e) {}
        try { window.removeEventListener('beforeunload', cleanupNeonBattle); } catch (e) {}
      }
      if (_neonBattleChatHandle || _neonBattleChatFn) {
        try {
          const ev = typeof tavern_events !== 'undefined' ? tavern_events : {};
          if (_neonBattleChatHandle && typeof _neonBattleChatHandle.stop === 'function') {
            _neonBattleChatHandle.stop();
          } else if (_neonBattleChatFn && ev.CHAT_CHANGED) {
            const offFn = (typeof eventRemoveListener === 'function') ? eventRemoveListener
              : (P.eventRemoveListener || (P.TavernHelper && P.TavernHelper.eventRemoveListener)
                || (typeof eventOff === 'function' ? eventOff : (P.eventOff || (P.TavernHelper && P.TavernHelper.eventOff))));
            if (typeof offFn === 'function') offFn(ev.CHAT_CHANGED, _neonBattleChatFn);
          }
        } catch (e) {}
        _neonBattleChatHandle = null;
        _neonBattleChatFn = null;
      }
      if (P.__njNeonBattleCleanup === cleanupNeonBattle) P.__njNeonBattleCleanup = null;
    }

    function bindNeonBattleLifecycle() {
      if (!_neonBattleCleanupBound) {
        _neonBattleCleanupBound = true;
        try { window.addEventListener('pagehide', cleanupNeonBattle); } catch (e) {}
        try { window.addEventListener('beforeunload', cleanupNeonBattle); } catch (e) {}
      }
      if (!_neonBattleChatFn) {
        try {
          const ev = typeof tavern_events !== 'undefined' ? tavern_events : {};
          if (typeof eventOn === 'function' && ev.CHAT_CHANGED) {
            _neonBattleChatFn = () => {
              try {
                if (typeof P.__njIsCurrentCardOwned === 'function' && !P.__njIsCurrentCardOwned()) {
                  cleanupNeonBattle();
                }
              } catch (e) {}
            };
            _neonBattleChatHandle = eventOn(ev.CHAT_CHANGED, _neonBattleChatFn);
          }
        } catch (e) {}
      }
      const wrapDistrictCleanup = () => {
        try {
          const orig = P.__njNeonDistrictCleanup;
          if (typeof orig === 'function' && !orig._njNeonBattleWrapped) {
            const wrapped = function() {
              try { cleanupNeonBattle(); } catch (e) {}
              return orig.apply(this, arguments);
            };
            wrapped._njNeonBattleWrapped = true;
            P.__njNeonDistrictCleanup = wrapped;
          }
        } catch (e) {}
      };
      if (typeof queueMicrotask === 'function') queueMicrotask(wrapDistrictCleanup);
      else Promise.resolve().then(wrapDistrictCleanup);
    }

    function registerNeonBattle() {
      if (!host || !host.battle) return;
      if (P.__njNeonBattleRegistered && P.__njNeonBattleHost === host.battle) {
        return;
      }
      if (typeof P.__njNeonBattleCleanup === 'function') {
        try { P.__njNeonBattleCleanup(); } catch (e) {}
      }
      P.__njNeonBattleRegistered = true;
      P.__njNeonBattleHost = host.battle;
      P.__njNeonBattleCleanup = cleanupNeonBattle;
      bindNeonBattleLifecycle();
      const trackDisposer = d => {
        if (typeof d === 'function') _neonBattleDisposers.push(d);
      };
      if (typeof registerNeonStage3dAndFx === 'function') {
        registerNeonStage3dAndFx(host);
      }
      registerNeonLiteGasResolver(host);
      if (typeof host.battle.registerTerrain === 'function') {
        host.battle.registerTerrain('聚光灯', {
          interactable: false,
          conduct: ['音'],
          desc: '回合初位于格内的单位本回合技能威力 +10%，并获得 1 层「嘲讽」成为全场焦点（导音）',
          css: '.njb-cell[data-terrain="聚光灯"]{background:radial-gradient(circle at 50% 45%,rgba(0,245,212,.26),rgba(255,23,107,.12) 68%,transparent);box-shadow:inset 0 0 0 1.5px rgba(0,245,212,.72);}'
        });
        host.battle.registerTerrain('音浪混响', {
          interactable: false,
          conduct: ['音'],
          desc: '同台对邦 / 连麦PK 音场：回合初位于格内的单位回复 1 点打Call热度，造成的舞台热度额外 +12（导音）',
          css: '.njb-cell[data-terrain="音浪混响"]{background:radial-gradient(circle at 50% 50%,rgba(184,77,255,.30),rgba(0,245,212,.14) 70%,transparent);box-shadow:inset 0 0 0 1.5px rgba(184,77,255,.78);}'
        });
      }
      // P0 修复 A3：精确匹配 04d_foundations.js registerTerrainFusion(tagA, tagB, spec, packId) 四参签名
      const registerFusionFn = (P.ChordHost && typeof P.ChordHost.registerTerrainFusion === 'function')
        ? P.ChordHost.registerTerrainFusion.bind(P.ChordHost)
        : (host.battle && typeof host.battle.registerTerrainFusion === 'function' ? host.battle.registerTerrainFusion.bind(host.battle) : null);
      if (registerFusionFn) {
        registerFusionFn('音', '霓虹', {
          id: 'neon_overload_curtain',
          name: '过载光幕',
          terrain: '过载光幕',
          result: '过载光幕',
          conduct: ['音', '电'],
          desc: '音浪与霓虹交叠形成过载光幕，格内演出氛围增幅并传导音/电'
        }, 'neon_stage_v2');
        registerFusionFn('雾', '聚光灯', {
          id: 'neon_tyndall_beam',
          name: '丁达尔神光',
          terrain: '丁达尔神光',
          result: '丁达尔神光',
          revealStealth: true,
          dmgBonusPct: 12,
          desc: '舞台干冰雾气折射聚光灯形成丁达尔神光，破隐并提升格内演出破防伤害'
        }, 'neon_stage_v2');
      }
      if (P.__njBattleVfx && typeof P.__njBattleVfx.registerEvent === 'function') {
        P.__njBattleVfx.registerEvent({
          id: 'neon_duet_flash',
          match: t => /合奏|双麦|连携/.test(String(t || '')),
          play: ctx => {
            if (!ctx || !ctx.layer) return;
            const flash = doc.createElement('div');
            flash.className = 'njb-neon-duet-flash';
            flash.style.cssText = 'position:absolute;left:50%;top:36%;transform:translate(-50%,-50%);padding:6px 16px;border-radius:999px;background:linear-gradient(90deg,rgba(0,245,212,.88),rgba(255,23,107,.88));color:#fff;font-weight:800;font-size:13px;letter-spacing:1px;box-shadow:0 0 18px rgba(0,245,212,.65);pointer-events:none;z-index:30;';
            const actorName = (ctx.u && ctx.u.name) ? ctx.u.name : '主唱';
            flash.textContent = `✦ 双麦合奏连携 · ${actorName} ✦`;
            ctx.layer.appendChild(flash);
            if (host.battle && host.battle.audio && host.battle.audio.playSfx) {
              try { host.battle.audio.playSfx('flash'); } catch (e) {}
            }
            setTimeout(() => { if (flash.parentNode) flash.parentNode.removeChild(flash); }, 620);
          }
        });
      }
      // 赛博义体超频体系：状态定义 + 黑市通用词条 + 主动钮（兼容舞台局与 L4 暗巷实战）
      if (typeof host.battle.registerStatusDef === 'function') {
        host.battle.registerStatusDef({
          name: '义体超频',
          cap: 3,
          decay: 1,
          tags: ['buff', 'cyber'],
          desc: '1~3档赛博义体超频：伤害+12%/+24%/+38%并提升行动速度，回合末积蓄热量，达100将触发过热反噬'
        });
        host.battle.registerStatusDef({
          name: '过热反噬',
          cap: 2,
          decay: 1,
          tags: ['debuff', 'cyber', 'burn'],
          desc: '义体过载灼烧：受击伤害+15%，高耗能大招受限，踩潮湿/酸雨/积水/冷却格可急速散热'
        });
      }
      if (typeof host.battle.registerAffix === 'function') {
        host.battle.registerAffix('cyber_overclock_core', {
          name: '超频义体核',
          desc: '启用1~3档义体超频主动钮，以热量换取爆发输出与速度'
        });
        host.battle.registerAffix('cyber_coolant_vent', {
          name: '液冷散热阀',
          desc: '回合末义体热量额外 -15，降低过热反噬风险'
        });
        host.battle.registerAffix('cyber_amp_spine', {
          name: '神经增幅脊柱',
          desc: '义体超频≥2档时技能威力额外 +8%，大招后回复 1 点能量'
        });
      }
      if (typeof host.battle.registerUiAction === 'function') {
        host.battle.registerUiAction('cyber_overclock', {
          label: '义体超频',
          icon: '⚡',
          title: '提升赛博义体超频档位(1~3档)：高回报增伤与提速，热量≥100将触发过热反噬（踩水/冷却格可散热）',
          costLabel: '0费/+热',
          priority: 40,
          when(battle, unit) {
            if (!battle || !unit || unit.hp <= 0 || unit.side !== 'ally') return false;
            if (unit.status && unit.status['过热反噬'] > 0) return false;
            if (unit.status && (unit.status['义体超频'] || 0) >= 3) return false;
            return unitCanUseCyberOverclock(unit, battle);
          },
          exec(battle, unit) {
            if (!battle || !unit || unit.hp <= 0) return false;
            if (!unit.status) unit.status = {};
            const nextTier = clamp((unit.status['义体超频'] || 0) + 1, 1, 3);
            unit.status['义体超频'] = nextTier;
            const heatGain = nextTier === 1 ? 25 : (nextTier === 2 ? 30 : 35);
            unit._cyberHeat = clamp((unit._cyberHeat || 0) + heatGain, 0, 120);
            unit.spd = (Number(unit.spd) || 10) + 2;
            if (nextTier >= 2) {
              unit.energy = Math.min(unit.maxEnergy || 6, (unit.energy || 0) + 1);
            }
            battle._hasCyberUnits = true;
            battle._neonCyberOverclockCount = (battle._neonCyberOverclockCount || 0) + 1;
            if (Array.isArray(battle.logs)) {
              battle.logs.push({
                text: `⚡ 【义体超频 · ${nextTier}档】${unit.name}接通赛博超频！速度 +2${nextTier >= 2 ? '、能量 +1' : ''}，当前热量 ${unit._cyberHeat}/100。`,
                type: 'env'
              });
            }
            return { ok: true, consumedTurn: false };
          }
        });
      }
      // P0 修复 A2 + 义体散热走位：首行 O(1) 门控保 512 场 AI 0 退步
      if (typeof host.battle.registerAiScorer === 'function') {
        trackDisposer(host.battle.registerAiScorer('move', ctx => {
          if (!ctx || !ctx.battle) return;
          const b = ctx.battle;
          const actor = ctx.actor || ctx.unit;
          const cyberHot = !!(actor && actor._cyberHeat >= 70);
          if (!b.isStageMode && !cyberHot) return;
          const cells = Array.isArray(b.cells) ? b.cells : [];
          const c = (typeof ctx.cell === 'number') ? cells[ctx.cell] : ctx.cell;
          if (!c) return;
          let delta = 0;
          if (b.isStageMode) {
            if (c.terrain === '聚光灯') delta += 35;
            if (c.terrain === '音浪混响') delta += 18;
            if (c.interactable && (c.propName === '主控调音台' || (Array.isArray(c.props) && c.props.some(pr => pr && pr.mode === 'control')))) delta += 28;
            if (Array.isArray(c.props) && c.props.some(pr => pr && pr.id === 'neon_airdrop_box')) delta += 34;
            if (c.countdown && c.countdown.kind === 'drop') delta += 30;
          }
          if (cyberHot) {
            if (isCyberCoolingTerrain(c.terrain)) delta += 45;
            if (isCyberHeatTerrain(c.terrain)) delta -= 50;
          }
          if (delta !== 0) {
            ctx.scoreDelta = (typeof ctx.scoreDelta === 'number' ? ctx.scoreDelta : 0) + delta;
          }
        }, 45, 'neon_stage_move_scorer'));
      }
      if (typeof host.battle.registerUiWidget === 'function') {
        host.battle.registerUiWidget('neon_stage_subheader', {
          slot: 'subHeader',
          priority: 15,
          render(b) {
            if (!b || !b.isStageMode) return '';
            const html = renderNeonClashHudHtml(b);
            const tug = clamp(b._neonTug != null ? b._neonTug : 50, 0, 100);
            const enc = clamp(b._neonEncore || 0, 0, 100);
            const prefix = b._neonStageMode === 'live_pk' ? '🎙PK' : '🎸对邦';
            return {
              html,
              className: 'nj-neon-clash-hud',
              text: `${prefix} ${tug}:${100 - tug} · ${b._neonStageMode === 'live_pk' ? '热潮' : '安可'}${enc}%`,
              title: '极乐霓虹界舞台拔河、安可充能与实时弹幕条'
            };
          }
        });
        host.battle.registerUiWidget('neon_clash_hud_chip', {
          slot: 'topBar',
          priority: 20,
          render(b) {
            if (!b || !b.isStageMode) return '';
            const tug = clamp(b._neonTug != null ? b._neonTug : 50, 0, 100);
            const enc = clamp(b._neonEncore || 0, 0, 100);
            const prefix = b._neonStageMode === 'live_pk' ? '🎙PK' : '🎸对邦';
            return { text: `${prefix} ${tug}:${100 - tug} · 安可${enc}%`, title: '双模式舞台热度拔河与安可充能' };
          }
        });
      }
      if (typeof host.battle.registerHook === 'function') {
        const regHook = (evName, fn, prio, id) => {
          trackDisposer(host.battle.registerHook(evName, fn, prio, id));
        };
        // P0 修复 A1：将原空转的 onCalcDamage 全量迁至 onCollectMods，通过 pipeline 注入全部舞台乘区，首行 O(1) 早退
        regHook('onCollectMods', ctx => {
          const b = ctx && ctx.battle;
          if (!b || !b.isStageMode || !ctx.actor || !ctx.pipeline) return;
          const pipe = ctx.pipeline;
          const applyMul = (factor, label) => {
            if (typeof pipe.mul === 'function') pipe.mul(factor, label);
            else if (typeof pipe.add === 'function') pipe.add('finalMult', factor, label);
          };
          if (ctx.actor._neonSpotlightTurn === b.turn) {
            applyMul(1.10, '聚光C位');
          }
          if (ctx.actor._neonNeighborHarmonyTurn === b.turn) {
            applyMul(1.10, '邻格和声');
          }
          if (ctx.target && ctx.target._neonSoundWall) {
            applyMul(0.90, '声墙缓冲');
          }
          if (ctx.actor._neonEncoreTurn === b.turn) {
            applyMul(1.15, '安可狂潮');
          }
          if (b._neonTug >= 70 && ctx.actor.side === 'ally') {
            applyMul(1.10, '主场声浪');
          } else if (b._neonTug <= 30 && ctx.actor.side === 'ally') {
            applyMul(1.08, '逆风抢镜');
          }
          if (b._neonIcebreakActive && ctx.actor.side === 'ally' && ((b._neonEncore || 0) >= 60 || ctx.actor._neonEncoreTurn === b.turn)) {
            applyMul(1.15, '破冰共鸣');
          }
          if (ctx.actor.status && ctx.actor.status['情绪失控'] > 0) {
            applyMul(1.12, '情绪失控·攻');
          }
          if (ctx.target && ctx.target.status && ctx.target.status['情绪失控'] > 0) {
            applyMul(1.15, '情绪失控·受');
          }
          const skTxt = String((ctx.skill && ctx.skill.name) || '') + ' ' + String((ctx.skill && ctx.skill.desc) || '');
          if (/安可|encore/i.test(skTxt)) {
            applyMul(1.18, '安可终曲');
          } else if (/爆音|即兴|solo|独奏/i.test(skTxt)) {
            applyMul(1.15, '舞台独奏');
          }
        }, 55, 'neon_spotlight_dmg');
        // 赛博义体超频乘区：首行 O(1) 字段门控（标准局 0 触发）
        regHook('onCollectMods', ctx => {
          const actor = ctx && ctx.actor;
          const target = ctx && ctx.target;
          const actorOc = (actor && actor.status && actor.status['义体超频']) || 0;
          const targetOh = (target && target.status && target.status['过热反噬']) || 0;
          if ((!actor || (!actor._cyberHeat && actorOc <= 0)) && targetOh <= 0) return;
          if (!ctx || !ctx.pipeline) return;
          const pipe = ctx.pipeline;
          const applyMul = (factor, label) => {
            if (typeof pipe.mul === 'function') pipe.mul(factor, label);
            else if (typeof pipe.add === 'function') pipe.add('finalMult', factor, label);
          };
          if (actorOc > 0) {
            const mult = actorOc >= 3 ? 1.38 : (actorOc === 2 ? 1.24 : 1.12);
            applyMul(mult, `义体超频·${actorOc}档`);
            if (actorOc >= 2 && unitHasCyberAffix(actor, 'cyber_amp_spine')) {
              applyMul(1.08, '神经增幅脊柱');
            }
          }
          if (targetOh > 0) {
            applyMul(1.15, '过热反噬·易伤');
          }
        }, 56, 'neon_cyber_overclock_mods');
        // 施法前钩子：舞台逆风破势标记 + 义体过热熔断与积热（首行 O(1) 门控）
        regHook('onPreCast', ctx => {
          const b = ctx && ctx.battle;
          const actor = ctx && ctx.actor;
          const isStage = !!(b && b.isStageMode);
          const hasCyber = !!(actor && (actor._cyberHeat > 0 || (actor.status && (actor.status['义体超频'] > 0 || actor.status['过热反噬'] > 0))));
          if (!isStage && !hasCyber) return;
          if (isStage && b._neonTug <= 30 && actor && actor.side === 'ally') {
            actor._neonUnderdogPoiseTurn = b.turn;
          }
          if (hasCyber && actor) {
            const st = actor.status || {};
            const isHighCost = !!(ctx.skill && (ctx.skill.isUlt || (ctx.skill.cost || 0) >= 3));
            if (st['过热反噬'] > 0 && isHighCost && (actor._cyberHeat || 0) >= 85) {
              ctx.cancelled = true;
              if (Array.isArray(b && b.logs)) {
                b.logs.push({ text: `🔥 【义体过热熔断】${actor.name}散热过载，高耗能大招被迫中止！请先移至潮湿/冷却地块降温。`, type: 'env' });
              }
              return;
            }
            if ((st['义体超频'] || 0) >= 2) {
              actor._cyberHeat = clamp((actor._cyberHeat || 0) + 12, 0, 120);
              if (ctx.skill && ctx.skill.isUlt && unitHasCyberAffix(actor, 'cyber_amp_spine')) {
                actor.energy = Math.min(actor.maxEnergy || 6, (actor.energy || 0) + 1);
              }
            }
          }
        }, 55, 'neon_stage_cyber_precast');
        // 活地块 2.0：onCellConduct 音浪链式充能（首行 O(1) 门控）
        regHook('onCellConduct', ctx => {
          const b = ctx && ctx.battle;
          if (!b || !b.isStageMode) return;
          const phase = String((ctx && ctx.phase) || '');
          if (phase && phase.indexOf('音') < 0) return;
          const hops = Math.max(1, Array.isArray(ctx.hops) ? ctx.hops.length : (Number(ctx.hops) || 1));
          const encoreAdd = Math.min(12, hops * 4);
          const tugDelta = Math.min(6, hops * 2);
          const isAlly = !ctx.actor || ctx.actor.side === 'ally';
          b._neonEncore = clamp((b._neonEncore || 0) + encoreAdd, 0, 100);
          b._neonTug = clamp((b._neonTug != null ? b._neonTug : 50) + (isAlly ? tugDelta : -tugDelta), 0, 100);
          b._neonDanmaku = `【音浪链式传导】声波连跳 ${hops} 格！安可 +${encoreAdd} · 拔河 ${isAlly ? '+' : '-'}${tugDelta}`;
          if (Array.isArray(b.logs)) {
            b.logs.push({ text: `🔊 【音浪链式充能】导音格连跳 ${hops} 次！安可 +${encoreAdd}，拔河 ${isAlly ? '+' : '-'}${tugDelta}。`, type: 'env' });
          }
          ctx.handled = true;
        }, 55, 'neon_cell_conduct_chain');
        // 活地块 2.0：onPropControl 调音台抢控 & 空投箱拾取（首行 O(1) 门控）
        regHook('onPropControl', ctx => {
          const b = ctx && ctx.battle;
          if (!b || !b.isStageMode || !ctx.prop) return;
          const pid = String(ctx.prop.id || '');
          const isAlly = !ctx.actor || ctx.actor.side === 'ally';
          const cells = Array.isArray(b.cells) ? b.cells : [];
          if (pid === 'neon_console') {
            const c = ctx.cell || cells[ctx.cellIdx];
            if (c) {
              c.elevation = (c.elevation === '高台') ? '平地' : '高台';
            }
            const midCell = cells[Math.floor(cells.length / 2)];
            if (midCell && !midCell.terrain) {
              midCell.terrain = '聚光灯';
              midCell.terrainDur = 99;
              midCell.conduct = ['音'];
            }
            b._neonTug = clamp((b._neonTug != null ? b._neonTug : 50) + (isAlly ? 6 : -6), 0, 100);
            if (isAlly) b._neonEncore = clamp((b._neonEncore || 0) + 8, 0, 100);
            b._neonDanmaku = `【主控调音台切镜】${(ctx.actor && ctx.actor.name) || '控场手'}重调升降台与聚光焦点！`;
            if (Array.isArray(b.logs)) {
              b.logs.push({ text: `🎛 【主控调音台抢控】${(ctx.actor && ctx.actor.name) || '单位'}切换舞台升降台并校准聚光焦点！拔河 ${isAlly ? '+6 · 安可 +8' : '-6'}。`, type: 'env' });
            }
            ctx.handled = true;
          } else if (pid === 'neon_airdrop_box') {
            const team = isAlly ? (b.allies || []) : (b.enemies || []);
            team.forEach(u => {
              if (!u || u.hp <= 0) return;
              u.energy = Math.min(u.maxEnergy || 6, (u.energy || 0) + 2);
              u.shield = (u.shield || 0) + 12;
            });
            b._neonTug = clamp((b._neonTug != null ? b._neonTug : 50) + (isAlly ? 10 : -10), 0, 100);
            b._neonAirdropCount = (b._neonAirdropCount || 0) + 1;
            const c = ctx.cell || cells[ctx.cellIdx];
            if (c && Array.isArray(c.props)) {
              c.props = c.props.filter(pr => pr && pr.id !== 'neon_airdrop_box');
            }
            b._neonScBanner = `空投箱抢夺成功！${isAlly ? '我方' : '敌方'}全队回能+2 / 粉丝护盾+12`;
            if (Array.isArray(b.logs)) {
              b.logs.push({ text: `🎁 【全息打赏空投抢控】${(ctx.actor && ctx.actor.name) || '单位'}拆开空投箱！全队能量 +2、护盾 +12，拔河 ${isAlly ? '+10' : '-10'}。`, type: 'env' });
            }
            ctx.handled = true;
          }
        }, 55, 'neon_prop_control_stage');
        // 活地块 2.0：onPropDetonate 悬空音箱灯架爆音 & 远程点爆空投箱（首行 O(1) 门控）
        regHook('onPropDetonate', ctx => {
          const b = ctx && ctx.battle;
          if (!b || !b.isStageMode || !ctx.prop) return;
          const pid = String(ctx.prop.id || '');
          const isAlly = !ctx.actor || ctx.actor.side === 'ally';
          const cIdx = ctx.cell ? ctx.cell.index : (ctx.cellIdx != null ? ctx.cellIdx : 0);
          if (pid === 'neon_speaker_rig') {
            const foes = isAlly ? (b.enemies || []) : (b.allies || []);
            foes.forEach(f => {
              if (!f || f.hp <= 0) return;
              if (Math.abs((f.cell || 0) - cIdx) <= 1) {
                f.poise = Math.max(0, (f.poise || 0) - 1);
              }
            });
            b._neonEncore = clamp((b._neonEncore || 0) + 12, 0, 100);
            b._neonTug = clamp((b._neonTug != null ? b._neonTug : 50) + (isAlly ? 8 : -8), 0, 100);
            b._neonDanmaku = `【悬空音箱灯架爆音】格${cIdx}重低音震碎节奏防线，全场沸腾！`;
            if (Array.isArray(b.logs)) {
              b.logs.push({ text: `💥 【音箱灯架爆音】格${cIdx}悬空灯架点爆！邻格敌方节奏稳态 -1，安可 +12，拔河 ${isAlly ? '+8' : '-8'}。`, type: 'env' });
            }
            ctx.handled = true;
          } else if (pid === 'neon_airdrop_box') {
            const team = isAlly ? (b.allies || []) : (b.enemies || []);
            team.forEach(u => {
              if (!u || u.hp <= 0) return;
              if (Math.abs((u.cell || 0) - cIdx) <= 2) {
                u.energy = Math.min(u.maxEnergy || 6, (u.energy || 0) + 1);
                u.shield = (u.shield || 0) + 8;
              }
            });
            b._neonAirdropCount = (b._neonAirdropCount || 0) + 1;
            b._neonScBanner = `远程点爆空投弹幕雨！格${cIdx}周边两格全员获赠打赏增益`;
            if (Array.isArray(b.logs)) {
              b.logs.push({ text: `🎆 【空投弹幕雨引爆】格${cIdx}空投箱被远程点爆！周边两格友军能量 +1、护盾 +8。`, type: 'env' });
            }
            ctx.handled = true;
          }
        }, 55, 'neon_prop_detonate_stage');
        // 赛博义体回合末热量结算（首行 O(1) 门控，标准局 0 触发）
        regHook('onTurnEnd', ctx => {
          const b = ctx && (ctx.battle || ctx);
          if (!b) return;
          if (ctx && ctx.actor) {
            const u = ctx.actor;
            if (!u._cyberHeat && !(u.status && (u.status['义体超频'] > 0 || u.status['过热反噬'] > 0))) return;
            applyCyberTurnHeatTick(b, u);
            return;
          }
          if (!b._hasCyberUnits && !b._neonCyberOverclockCount) return;
          const all = [].concat(b.allies || [], b.enemies || []);
          for (let i = 0; i < all.length; i++) {
            applyCyberTurnHeatTick(b, all[i]);
          }
        }, 55, 'neon_cyber_heat_tick');
        // 承接 A3：地形融合触发后的极乐舞台语义增益
        regHook('onTerrainFusion', ctx => {
          const b = ctx && ctx.battle;
          if (!b || !b.isStageMode || !ctx.spec) return;
          const sid = ctx.spec.id || '';
          const cellIdx = ctx.cell ? ctx.cell.index : (ctx.cellIndex != null ? ctx.cellIndex : '');
          if (sid === 'neon_overload_curtain') {
            b._neonEncore = clamp((b._neonEncore || 0) + 6, 0, 100);
            if (Array.isArray(b.logs)) {
              b.logs.push({ text: `⚡ 【地形融合 · 过载光幕】格${cellIdx}音浪引爆霓虹，安可 +6 且导音电弧同步升压！`, type: 'env' });
            }
          } else if (sid === 'neon_tyndall_beam') {
            if (Array.isArray(b.logs)) {
              b.logs.push({ text: `🌟 【地形融合 · 丁达尔神光】格${cellIdx}干冰雾与追光交汇，照破隐匿并拉满舞台穿透！`, type: 'env' });
            }
          }
        }, 55, 'neon_terrain_fusion_fx');
        regHook('onZoneSpanTick', ctx => {
          const b = ctx && ctx.battle;
          if (!b || !b.isStageMode || !ctx.span) return;
          const spanLen = Array.isArray(ctx.cells) ? ctx.cells.length : (ctx.span.len || 0);
          if (spanLen < 3) return;
          const isAllySpan = ctx.side === 'ally';
          b._neonTug = clamp((b._neonTug != null ? b._neonTug : 50) + (isAllySpan ? 6 : -6), 0, 100);
          if (isAllySpan) b._neonEncore = clamp((b._neonEncore || 0) + 8, 0, 100);
          if (Array.isArray(b.logs)) {
            b.logs.push({ text: `✨ 【连片灯海应援区】${isAllySpan ? '我方' : '敌方'}连占 ${spanLen} 格同色应援！拔河 ${isAllySpan ? '+6' : '-6'}${isAllySpan ? ' · 安可 +8' : ''}。`, type: 'env' });
          }
          ctx.handled = true;
        }, 55, 'neon_zone_span_tick');
        regHook('onCellOverload', ctx => {
          const b = ctx && ctx.battle;
          if (!b || !b.isStageMode || !ctx.cell) return;
          ctx.cell.terrain = '';
          ctx.cell.elevation = '平地';
          b._neonTug = clamp((b._neonTug != null ? b._neonTug : 50) + 8, 0, 100);
          b._neonEncore = clamp((b._neonEncore || 0) + 10, 0, 100);
          b._neonDanmaku = `【爆音碎星】格${ctx.cell.index}舞台过载震回平地，碎星声浪引爆热潮！`;
          if (Array.isArray(b.logs)) {
            b.logs.push({ text: `💥 【爆音碎星】格${ctx.cell.index}舞台过载震回平地！拔河 +8 · 安可 +10。`, type: 'env' });
          }
          ctx.handled = true;
        }, 55, 'neon_cell_overload');
        regHook('onPortalWarp', ctx => {
          const b = ctx && ctx.battle;
          if (!b || !b.isStageMode || !ctx.unit) return;
          const u = ctx.unit;
          u._neonSpotlightTurn = b.turn;
          if (!u.status) u.status = {};
          u.status['聚光灯'] = Math.max(u.status['聚光灯'] || 0, 1);
          b._neonDanmaku = `【双机位瞬移切镜】${u.name}穿门抢占机位，聚光灯瞬间锁定！`;
          if (Array.isArray(b.logs)) {
            b.logs.push({ text: `🎥 【双机位瞬移切镜】${u.name}经后台切镜门闪现至格${ctx.toCell != null ? ctx.toCell : u.cell}，获得短时「聚光灯」标记！`, type: 'env' });
          }
        }, 55, 'neon_portal_warp');
        regHook('onTelegraphFire', ctx => {
          const b = ctx && ctx.battle;
          if (!b || !b.isStageMode) return;
          const cdObj = (ctx && (ctx.countdown || ctx.telegraph)) || {};
          const kind = String((ctx && ctx.kind) || cdObj.kind || 'encore');
          const label = String((ctx && ctx.label) || cdObj.label || '');
          const cellIdx = ctx && ctx.cell ? ctx.cell.index : (ctx && ctx.cellIdx != null ? ctx.cellIdx : '');
          const isAirdrop = /空投|打赏|airdrop|gift/i.test(label + ' ' + kind);
          const isChandelier = /chandelier|吊灯|danger|rig/i.test(kind + ' ' + label);
          if (isAirdrop) {
            const cells = Array.isArray(b.cells) ? b.cells : [];
            const targetCell = (ctx && ctx.cell) || cells[Number(cellIdx) || Math.floor(cells.length / 2)];
            if (targetCell) {
              targetCell.interactable = true;
              targetCell.props = Array.isArray(targetCell.props) ? targetCell.props : [];
              if (!targetCell.props.some(pr => pr && pr.id === 'neon_airdrop_box')) {
                targetCell.props.push({
                  id: 'neon_airdrop_box',
                  name: '全息打赏空投箱',
                  mode: 'control',
                  hp: 20,
                  maxHp: 20,
                  hint: 'burst',
                  desc: '抢控拆箱或远程点爆，争夺直播间打赏增益'
                });
              }
            }
            b._neonScBanner = `全息打赏空投箱已降落至格${cellIdx}！快抢控拆箱或远程点爆`;
            b._neonDanmaku = `【空投落地】榜一打赏空投箱砸落格${cellIdx}，双方冲抢中！`;
            if (Array.isArray(b.logs)) {
              b.logs.push({ text: `🎁 【全息打赏空投落地】格${cellIdx}出现可争夺的「全息打赏空投箱」（抢控拆箱或远程点爆）！`, type: 'env' });
            }
          } else if (isChandelier) {
            b._neonDanmaku = `【舞台吊灯爆点】格${cellIdx}悬空灯架轰然坠响，全场尖叫拉满！`;
            if (Array.isArray(b.logs)) {
              b.logs.push({ text: `💡 【舞台吊灯爆点】格${cellIdx}预告倒计时归零，舞台吊灯轰鸣引爆视觉高潮！`, type: 'env' });
            }
          } else {
            b._neonEncore = clamp((b._neonEncore || 0) + 10, 0, 100);
            b._neonDanmaku = `【开场安可爆点】格${cellIdx}中轴安可倒计时归零，全场应援海沸腾！`;
            if (Array.isArray(b.logs)) {
              b.logs.push({ text: `🔥 【安可爆点】格${cellIdx}安可预告倒计时归零！安可 +10（当前 ${b._neonEncore}/100）。`, type: 'env' });
            }
          }
        }, 55, 'neon_telegraph_fire');
        regHook('onBattleEnd', (ctx, sdArg) => {
          const b = ctx && (ctx.battle || ctx);
          cleanNeonBattleVfxNodes();
          if (!b || !b.isStageMode) return;
          const targetSd = (sdArg && typeof sdArg === 'object')
            ? sdArg
            : (ctx && (ctx.sd || ctx.statData || ctx.stat_data)) || null;
          settleNeonClashResult(b, targetSd);
          if (P.__njActiveNeonBattle === b) P.__njActiveNeonBattle = null;
        }, 55, 'neon_clash_auto_settle');
        regHook('onBattleClose', ctx => {
          const b = ctx && (ctx.battle || ctx);
          if (!b || P.__njActiveNeonBattle === b) P.__njActiveNeonBattle = null;
          cleanNeonBattleVfxNodes();
          if (!b || !b.isStageMode) return;
          if (host.battle && host.battle.audio && typeof host.battle.audio.fadeOutAndStop === 'function') {
            try { host.battle.audio.fadeOutAndStop(250); } catch (e) {}
          }
        }, 55, 'neon_clash_close_clean');
      }
      // 通用插件槽特性探测：registerBgmResolver（按舞台/安可自动切轨）+ registerReportAnchor（战报锚点）
      const regBgmFn = (typeof host.battle.registerBgmResolver === 'function')
        ? host.battle.registerBgmResolver.bind(host.battle)
        : (P.ChordHost && P.ChordHost.battle && typeof P.ChordHost.battle.registerBgmResolver === 'function'
          ? P.ChordHost.battle.registerBgmResolver.bind(P.ChordHost.battle) : null);
      if (regBgmFn) {
        regBgmFn('neon_stage_bgm', b => {
          if (!b || !b.isStageMode) return null;
          if ((b._neonEncorePulseUntil && b._neonEncorePulseUntil > Date.now()) || (b._neonEncore || 0) >= 85) {
            return 'encore';
          }
          return 'stage';
        }, 40);
      }
      const regAnchorFn = (typeof host.battle.registerReportAnchor === 'function')
        ? host.battle.registerReportAnchor.bind(host.battle)
        : (P.ChordHost && P.ChordHost.battle && typeof P.ChordHost.battle.registerReportAnchor === 'function'
          ? P.ChordHost.battle.registerReportAnchor.bind(P.ChordHost.battle) : null);
      if (regAnchorFn) {
        regAnchorFn('neon_stage_anchors', b => {
          if (!b) return null;
          const anchors = [];
          if (b.isStageMode) {
            const tug = clamp(b._neonTug != null ? b._neonTug : 50, 0, 100);
            const modeLabel = b._neonStageMode === 'live_pk' ? '连麦PK' : '同台对邦';
            anchors.push(`【${modeLabel}拔河】${tug}:${100 - tug}（安可爆发 ${b._neonEncoreCount || 0} 次 / 空投抢夺 ${b._neonAirdropCount || 0} 次）`);
          }
          if ((b._neonCyberOverclockCount || 0) > 0 || (b._neonCyberOverheatCount || 0) > 0) {
            anchors.push(`【暗巷义体实战】超频启动 ${b._neonCyberOverclockCount || 0} 次 / 过热反噬 ${b._neonCyberOverheatCount || 0} 次`);
          } else if (b._neonDistrictBound && !b.isStageMode) {
            anchors.push('【极乐夜街实战】霓虹活地块与暗巷冲突交锋');
          }
          return anchors.length ? anchors : null;
        }, 45);
      }
      if (typeof host.battle.registerDistrictBone === 'function') {
        host.battle.registerDistrictBone('极乐霓虹界', 'nihong');
      } else if (P.ChordRunner && typeof P.ChordRunner.registerDistrictBone === 'function') {
        P.ChordRunner.registerDistrictBone('极乐霓虹界', 'nihong');
      }
      if (typeof host.battle.registerDistrictRule === 'function') {
        host.battle.registerDistrictRule('极乐霓虹界', {
          label: '霓虹暗巷·义体超频（夜街/L4暗巷/赏金斗场实战）',
          desc: '面向极乐夜街火拼、L4暗巷追击、赏金斗场与赌局掀桌实战：启用霓虹活地块（音浪传导/调音台/音箱塔）、地形融合「过载光幕/丁达尔神光」与1~3档赛博义体超频及酸雨积水散热；保留显式舞台模式兼容兜底（常规连麦PK/对邦走独立霓虹演出对决台）',
          bind(battle) {
            const sd = readLatestStat();
            const nz = (sd['区域机制'] && sd['区域机制']['极乐霓虹界']) || {};
            const band = (nz['乐队'] && typeof nz['乐队'] === 'object') ? nz['乐队'] : {};
            const agency = (nz['演艺'] && typeof nz['演艺'] === 'object') ? nz['演艺'] : {};
            const bArc = (band['档案'] && typeof band['档案'] === 'object') ? band['档案'] : {};
            const stageMode = detectNeonStageMode(battle, nz, band);
            const stageActive = !!stageMode;
            const stageCfg = stageActive ? NEON_STAGE_MODES[stageMode] : null;
            const isClash = stageMode === 'idol_clash';
            const isLivePk = stageMode === 'live_pk';
            // 方向 2 乐队四项（排练度 / 默契 / 裂痕 / 破冰蓄势）与方向 1 演艺两项（PK连胜 / 当前曝光度）
            const bandRehearsal = clamp(un(band['排练度'], 0), 0, 100);
            const bandSynergy = clamp(un(band['默契'], 0), 0, 100);
            const bandRift = clamp(un(band['裂痕'], 0), 0, 100);
            const bandIcebreak = Boolean(un(band['破冰蓄势'], false)) || String(un(band['状态'], '')).trim() === '破冰蓄势';
            const pkStreak = clamp(un(agency['PK连胜'], 0), 0, 99);
            const exposure = clamp(readNeon(nz, '当前曝光度', '曝光度', 0), 0, 100);

            const bandName = String(un(band['队名'], '我方乐队') || '我方乐队');
            const chTitle = String(readNeon(nz, '当期焦点', '频道状态', '表频连麦间') || '表频连麦间').slice(0, 18);
            const gLv = clamp(Number(bArc['器材等级']) || 0, 0, BAND_GEARS.length - 1);
            const pkPassives = getActiveSignedPassives(sd).counts.pk || 0;

            const initHeat = stageActive
              ? Math.min(80, Math.round(exposure * 0.3) + (isLivePk ? Math.min(5, pkStreak) * 8 : 0))
              : 0;
            const initTug = stageActive
              ? clamp(50 + (isClash && bandRehearsal >= 70 ? 4 : 0) + (isClash && bandIcebreak ? 5 : 0) + (isLivePk ? Math.min(5, pkStreak) * 2 : 0), 35, 68)
              : 50;
            const initEncore = (isClash && bandIcebreak) ? 25 : 0;

            battle._neonLiveHeat = initHeat;
            battle._neonAirdropTier = initHeat >= 50 ? 1 : 0;
            battle._neonStageMode = stageMode;
            battle._neonStageActive = stageActive;
            battle._neonBandClash = isClash;
            battle._neonLivePk = isLivePk;
            battle.isStageMode = stageActive;
            battle._neonBattleUid = String(battle.id || battle._uid || ('nb_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6)));
            battle._neonBandRehearsal = bandRehearsal;
            battle._neonBandSynergy = bandSynergy;
            battle._neonBandRift = bandRift;
            battle._neonIcebreakActive = isClash && bandIcebreak;
            battle._neonSynergyBoost = isClash && bandSynergy >= 60;
            battle._neonPkStreak = pkStreak;
            battle._neonExposure = exposure;
            battle._neonBandName = bandName;
            battle._neonStageTitle = isClash ? bandName : chTitle;
            battle._neonGearHeatPct = BAND_GEARS[gLv].heatPct || 0;
            battle._neonPkPassiveCount = pkPassives;
            battle._neonTug = initTug;
            battle._neonEncore = initEncore;
            battle._neonTugState = 'even';
            battle._neonSettled = false;
            battle._neonScBanner = '';
            battle._neonEncorePulseUntil = 0;
            battle._neonEncoreCount = 0;
            battle._neonAirdropCount = 0;
            battle._neonCyberOverclockCount = 0;
            battle._neonCyberOverheatCount = 0;
            battle._neonDistrictBound = true;

            if (stageActive && stageCfg) {
              battle.enableCellPaint = true;
              battle.stageAttr = { 'data-neon-stage': stageCfg.attr, 'data-stage-fx': 'spotlight,glowstick' };
              battle.termDict = Object.assign({}, battle.termDict || {}, stageCfg.termDict);
              battle._neonDanmaku = stageCfg.danmakuPool[0];
              P.__njActiveNeonBattle = battle;
            } else {
              P.__njActiveNeonBattle = null;
            }

            pushBattleHook(battle, 'battleStart', b => {
              cacheBattleCyberAffixMasks(b);
              const cells = Array.isArray(b.cells) ? b.cells : [];
              if (!cells.length) return;
              if (!b.isStageMode) {
                b._neonLiteGas = true;
                return;
              }
              if (NEON_STAGE_MODES[b._neonStageMode]) {
                applyStageCellLabels(cells, NEON_STAGE_MODES[b._neonStageMode].cellLabels);
              }
              const mid = Math.floor(cells.length / 2);
              const order = [];
              for (let d = 0; d < cells.length; d++) {
                if (mid - d >= 0) order.push(mid - d);
                if (d > 0 && mid + d < cells.length) order.push(mid + d);
              }
              let placedSpot = 0;
              let placedReverb = 0;
              for (let i = 0; i < order.length; i++) {
                const c = cells[order[i]];
                if (!c || c.terrain || c.prop || c.mechanism || c.objective) continue;
                if (placedSpot < 2) {
                  c.terrain = '聚光灯';
                  c.terrainDur = 99;
                  c.conduct = ['音'];
                  placedSpot += 1;
                } else if (placedReverb < 2) {
                  c.terrain = '音浪混响';
                  c.terrainDur = 99;
                  c.conduct = ['音'];
                  placedReverb += 1;
                }
                if (placedSpot >= 2 && placedReverb >= 2) break;
              }
              if (b.isStageMode) {
                const consoleCell = cells[1] || cells[0];
                if (consoleCell && !consoleCell.propName) {
                  consoleCell.interactable = true;
                  consoleCell.propName = '主控调音台';
                  consoleCell.propDesc = '切换升降台高台或聚光灯焦点';
                  consoleCell.props = Array.isArray(consoleCell.props) ? consoleCell.props : [];
                  consoleCell.props.push({ id: 'neon_console', name: '主控调音台', mode: 'control', desc: '切换升降台高台或聚光灯焦点' });
                }
                const rigIdx = Math.min(cells.length - 1, mid + 2);
                const rigCell = cells[rigIdx];
                if (rigCell) {
                  rigCell.interactable = true;
                  rigCell.conduct = Array.isArray(rigCell.conduct) ? rigCell.conduct : ['音'];
                  if (rigCell.conduct.indexOf('音') < 0) rigCell.conduct.push('音');
                  rigCell.props = Array.isArray(rigCell.props) ? rigCell.props : [];
                  rigCell.props.push({ id: 'neon_speaker_rig', name: '悬空音箱灯架', hp: 40, maxHp: 40, hint: 'burst', conduct: ['音'], desc: '可远程/击退点爆破势并沿音浪传导' });
                }
                const len = cells.length;
                if (len >= 3) {
                  const hasPortal = cells.some(c => c && c.portal);
                  if (!hasPortal && cells[0] && cells[len - 1]) {
                    cells[0].portal = { pair: '切镜', dir: 'bi' };
                    cells[len - 1].portal = { pair: '切镜', dir: 'bi' };
                  }
                  const hasCountdown = cells.some(c => c && c.countdown);
                  const midCell = cells[mid];
                  if (!hasCountdown && midCell) {
                    midCell.countdown = { turns: 2, label: '安可爆点', kind: 'drop', ops: '' };
                  }
                }
                // 方向 2 乐队四项开局映射：排练度>=70 初始谐能+1 / 默契>=60 合奏护盾 / 破冰蓄势 / 裂痕波动
                if (b._neonBandClash) {
                  if (b._neonBandRehearsal >= 70) {
                    (b.allies || []).forEach(u => {
                      if (!u || u.hp <= 0) return;
                      u.energy = Math.min(u.maxEnergy || 6, (u.energy || 0) + 1);
                    });
                    if (Array.isArray(b.logs)) {
                      b.logs.push({ text: `🎵 【排练蓄势】排练度 ${b._neonBandRehearsal}（≥70），全队首回合打Call热度 +1、开局拔河占优！`, type: 'env' });
                    }
                  }
                  if (b._neonSynergyBoost) {
                    (b.allies || []).forEach(u => {
                      if (!u || u.hp <= 0) return;
                      const shAdd = Math.max(8, Math.round((u.maxHp || 100) * 0.1));
                      u.shield = (u.shield || 0) + shAdd;
                    });
                    if (Array.isArray(b.logs)) {
                      b.logs.push({ text: `🤝 【和弦合奏】乐队默契 ${b._neonBandSynergy}（≥60），全队开局获得 10% 粉丝护盾且安可充能效率 +15%！`, type: 'env' });
                    }
                  }
                  if (b._neonIcebreakActive && Array.isArray(b.logs)) {
                    b.logs.push({ text: `✨ 【破冰蓄势】摊牌和解后的执念化作舞台张力！开局安可预充 25%、高潮期触发「破冰共鸣 ×1.15」！`, type: 'env' });
                  }
                  if (b._neonBandRift >= 60) {
                    (b.allies || []).forEach(u => {
                      if (!u || u.hp <= 0) return;
                      if (!u.status) u.status = {};
                      u.status['情绪失控'] = Math.max(u.status['情绪失控'] || 0, 2);
                    });
                    if (Array.isArray(b.logs)) {
                      b.logs.push({ text: `⚠ 【重力场反噬】乐队裂痕高达 ${b._neonBandRift}（≥60），全队自动挂上「情绪失控」（伤害+12% / 受击+15%）！`, type: 'env' });
                    }
                  } else if (b._neonBandRift >= 30 && Array.isArray(b.logs)) {
                    b.logs.push({ text: `⚡ 【队内暗刺】当前乐队裂痕 ${b._neonBandRift}（30~59），台下暗涌未消，注意控场稳住节奏。`, type: 'env' });
                  }
                }
                // 方向 1 演艺两项开局映射：PK连胜气势 + 当前曝光度初始热度
                if (b._neonLivePk && b._neonPkStreak > 0 && Array.isArray(b.logs)) {
                  b.logs.push({ text: `🔥 【PK连胜气势】当前 ${b._neonPkStreak} 连胜！开局初始热度 ${b._neonLiveHeat}、拔河 ${b._neonTug}:${100 - b._neonTug}。`, type: 'env' });
                }
                if (b._neonExposure >= 75) {
                  b._neonScBanner = `热搜自带流量 · 曝光度 ${b._neonExposure} 转化为开场初始热度 ${b._neonLiveHeat}`;
                }
                if (Array.isArray(b.logs)) {
                  const modeLabel = b._neonStageMode === 'live_pk' ? '🎙 【连麦PK开启】' : '🎸 【同台对邦开启】';
                  b.logs.push({ text: `${modeLabel}「${b._neonStageTitle}」登台！${cells.length}格舞台站位与双地形「聚光灯 + 音浪混响」已就位，拔河 ${b._neonTug}:${100 - b._neonTug}，安可条 ${b._neonEncore}/100。`, type: 'env' });
                }
              }
            }, 'neon_spotlight_init');

            pushBattleHook(battle, 'turnStart', b => {
              const cells = Array.isArray(b.cells) ? b.cells : [];
              const all = [].concat(b.allies || [], b.enemies || []);
              all.forEach(u => {
                if (!u || u.hp <= 0) return;
                const c = cells[u.cell];
                if (c && c.terrain === '聚光灯') {
                  u._neonSpotlightTurn = b.turn;
                  if (!u.status) u.status = {};
                  u.status['嘲讽'] = Math.max(u.status['嘲讽'] || 0, 1);
                }
                if (c && c.terrain === '音浪混响') {
                  u._neonReverbTurn = b.turn;
                  u.energy = Math.min(u.maxEnergy || 6, (u.energy || 0) + 1);
                }
              });
              if (!b.isStageMode) return;
              // 5人乐队协同：同格双麦合声 / 邻格节拍和声 / 连站3格声墙防击退 / 9~11格跨格声援连线
              if (cells.length) {
                const crowdFn = (typeof host.battle.getCellCrowd === 'function')
                  ? (ci) => host.battle.getCellCrowd(b, ci)
                  : (ci) => {
                      const ally = (b.allies || []).filter(x => x && x.hp > 0 && x.cell === ci).length;
                      const enemy = (b.enemies || []).filter(x => x && x.hp > 0 && x.cell === ci).length;
                      return { ally, enemy, total: ally + enemy };
                    };
                const allyOccupied = new Set((b.allies || []).filter(a => a && a.hp > 0).map(a => a.cell));
                (b.allies || []).forEach(u => {
                  if (!u || u.hp <= 0) return;
                  const cr = crowdFn(u.cell);
                  if (cr && cr.ally >= 2) u._neonDualMicTurn = b.turn;
                  const hasNeighbor = allyOccupied.has(u.cell - 1) || allyOccupied.has(u.cell + 1);
                  if (hasNeighbor) {
                    u._neonNeighborHarmonyTurn = b.turn;
                    u.poise = Math.min(u.maxPoise || 5, (u.poise || 0) + 1);
                  }
                  const hasWall3 = (allyOccupied.has(u.cell - 1) && allyOccupied.has(u.cell + 1))
                    || (allyOccupied.has(u.cell - 2) && allyOccupied.has(u.cell - 1))
                    || (allyOccupied.has(u.cell + 1) && allyOccupied.has(u.cell + 2));
                  u._neonSoundWall = !!hasWall3;
                });
                if (cells.length >= 9) {
                  const frontAlly = (b.allies || []).find(a => a && a.hp > 0 && cells[a.cell] && cells[a.cell].terrain === '聚光灯')
                    || (b.allies || []).slice().sort((x, y) => y.cell - x.cell)[0];
                  const rearSupport = frontAlly && (b.allies || []).find(a => a && a.hp > 0 && a.id !== frontAlly.id && Math.abs(a.cell - frontAlly.cell) >= 2 && Math.abs(a.cell - frontAlly.cell) <= 4);
                  if (frontAlly && rearSupport) {
                    frontAlly.energy = Math.min(frontAlly.maxEnergy || 6, (frontAlly.energy || 0) + 1);
                    frontAlly.san = Math.min(100, (frontAlly.san != null ? frontAlly.san : 100) + 5);
                  }
                }
              }
              if (b._neonBandClash && b._neonBandRift >= 60) {
                (b.allies || []).forEach(u => {
                  if (!u || u.hp <= 0) return;
                  if (!u.status) u.status = {};
                  if (!u.status['情绪失控']) u.status['情绪失控'] = 1;
                });
              }
              const cfg = NEON_STAGE_MODES[b._neonStageMode] || NEON_STAGE_MODES.idol_clash;
              b._neonDanmaku = cfg.danmakuPool[(Number(b.turn) || 0) % cfg.danmakuPool.length];
            }, 'neon_spotlight_turn');

            pushBattleHook(battle, 'afterDamage', (b, p) => {
              if (!p) return;
              const skName = String((p.skill && p.skill.name) || '');
              const skDesc = String((p.skill && p.skill.desc) || '');
              const skAll = `${skName} ${skDesc}`;
              let gain = 0;
              if (skName.indexOf('聚光抢戏') >= 0) gain += 25;
              if (p.target && p.target.poise <= 0) gain += 18;
              if (p.dmg >= 25 || (p.skill && p.skill.isUlt)) gain += 15;
              if (/弹幕|刷屏|打call|打赏|应援/i.test(skAll)) gain += 12;
              if (gain > 0) {
                b._neonLiveHeat = Math.min(160, (b._neonLiveHeat || 0) + gain);
                const nextTier = b._neonLiveHeat >= 150 ? 3 : (b._neonLiveHeat >= 100 ? 2 : (b._neonLiveHeat >= 50 ? 1 : 0));
                if (nextTier > (b._neonAirdropTier || 0)) {
                  b._neonAirdropTier = nextTier;
                  (b.allies || []).forEach(a => {
                    if (!a || a.hp <= 0) return;
                    a.energy = Math.min(a.maxEnergy || 6, (a.energy || 0) + 1);
                    a.san = Math.min(100, (a.san != null ? a.san : 100) + 5);
                  });
                  let dropCellHint = '';
                  if (b.isStageMode && Array.isArray(b.cells) && b.cells.length) {
                    const mid = Math.floor(b.cells.length / 2);
                    const dropCell = b.cells[mid] && !b.cells[mid].countdown
                      ? b.cells[mid]
                      : b.cells.find(c => c && !c.countdown);
                    if (dropCell) {
                      dropCell.countdown = { turns: 1, label: '全息打赏空投', kind: 'drop', ops: '' };
                      dropCellHint = `，格${dropCell.index}已锁定空投落点（1回合后落地争夺）`;
                    }
                  }
                  b._neonScBanner = `全息打赏空投 · 热度突破 ${nextTier * 50} 档！全队回能+1 / 理智+5${dropCellHint}`;
                  if (Array.isArray(b.logs)) {
                    b.logs.push({ text: `✦ 【全息打赏空投】战中直播热度突破 ${nextTier * 50} 档！全队回复 1 点打Call热度并稳住 +5 理智${dropCellHint}。`, type: 'env' });
                  }
                }
              }

              if (!b.isStageMode) return;
              const isAlly = !!(p.actor && Array.isArray(b.allies) && b.allies.indexOf(p.actor) >= 0);
              if (isAlly && p.actor._neonUnderdogPoiseTurn === b.turn && p.target && p.target.poise > 0) {
                p.target.poise = Math.max(0, p.target.poise - 1);
                p.actor._neonUnderdogPoiseTurn = -1;
                if (Array.isArray(b.logs)) {
                  b.logs.push({ text: `⚡ 【逆风破势】${p.actor.name}绝境反击，额外削减 ${p.target.name} 1 点节奏稳态！`, type: 'env' });
                }
              }
              const reverbBonus = (p.actor && p.actor._neonReverbTurn === b.turn) ? 12 : 0;
              let kwSwing = 0;
              let kwEncore = 0;
              if (/安可|encore/i.test(skAll)) {
                kwEncore += 14;
                b._neonDanmaku = `【全场安可】「${skName || '返场金曲'}」引爆合唱，灯海瞬间拉满！`;
              } else if (/爆音|即兴|solo|独奏/i.test(skAll)) {
                kwSwing += 8;
                b._neonDanmaku = `【镜头死锁】「${skName || '即兴Solo'}」高能炸场，C位声浪掀翻穹顶！`;
              } else if (/切歌|变奏|转调/i.test(skAll)) {
                kwEncore += 10;
                if (p.actor) p.actor.energy = Math.min(p.actor.maxEnergy || 6, (p.actor.energy || 0) + 1);
                b._neonDanmaku = `【神级切歌】「${skName || '变速切歌'}」无缝转调，打乱对面节奏！`;
              } else if (/控场|控评|澄清|稳场/i.test(skAll)) {
                kwSwing += 6;
                (b.allies || []).forEach(a => {
                  if (!a || a.hp <= 0) return;
                  a.san = Math.min(100, (a.san != null ? a.san : 100) + 5);
                });
                b._neonDanmaku = `【铁壁控场】「${skName || '控场调度'}」稳住全场节奏与路人盘！`;
              } else if (/弹幕|刷屏|打call|打赏|应援/i.test(skAll)) {
                kwSwing += 10;
                b._neonScBanner = `「${skName || '弹幕刷屏'}」触发贵宾席超话打赏连击！`;
                b._neonDanmaku = `【弹幕刷屏】满屏彩虹应援飘过，热搜词条空降前排！`;
              }
              const rawSwing = Math.max(6, Math.min(28, Math.round((p.dmg || 0) / 3) + reverbBonus + kwSwing + (p.skill && p.skill.isUlt ? 8 : 0)));
              const allyHeatMult = 1 + ((b._neonGearHeatPct || 0) / 100) + ((b._neonPkPassiveCount || 0) * 0.15);
              const swing = isAlly ? Math.min(36, Math.round(rawSwing * allyHeatMult)) : rawSwing;
              const dualMicMult = (isAlly && p.actor && p.actor._neonDualMicTurn === b.turn) ? 2 : 1;
              const synergyEncoreMult = (isAlly && b._neonSynergyBoost) ? 1.15 : 1;
              const homeWaveExtra = (isAlly && b._neonTug >= 70) ? 2 : 0;
              b._neonTug = clamp((b._neonTug != null ? b._neonTug : 50) + (isAlly ? (swing + homeWaveExtra) : -swing), 0, 100);
              b._neonEncore = clamp((b._neonEncore || 0) + Math.round((Math.ceil(swing * 1.15) + kwEncore) * dualMicMult * synergyEncoreMult), 0, 100);

              const nextState = b._neonTug >= 70 ? 'ally' : (b._neonTug <= 30 ? 'enemy' : 'even');
              if (nextState !== b._neonTugState && Array.isArray(b.logs)) {
                b._neonTugState = nextState;
                if (nextState === 'ally') {
                  b.logs.push({ text: `🔥 【舞台热度拔河 ${b._neonTug}:${100 - b._neonTug}】「${b._neonStageTitle}」掌控全场声浪！`, type: 'env' });
                } else if (nextState === 'enemy') {
                  b.logs.push({ text: `⚡ 【舞台热度拔河 ${b._neonTug}:${100 - b._neonTug}】对手抢占主潮，触发逆风破势反击窗口！`, type: 'env' });
                }
              }
              if (b._neonEncore >= 100) {
                b._neonEncore = 0;
                b._neonEncoreCount = (b._neonEncoreCount || 0) + 1;
                b._neonEncorePulseUntil = Date.now() + 1200;
                b._neonScBanner = `ENCORE MAX · 全场灯海共鸣！全队回能+2 / 理智+10 / 下回合+15%`;
                const leadVocal = (b.allies || []).find(a => a && a.hp > 0);
                if (!Array.isArray(b.fxTags)) b.fxTags = [];
                if (leadVocal) b.fxTags.push({ unitId: leadVocal.id, tag: '双麦合奏安可!', kind: 'buff' });
                if (host.battle && host.battle.audio && typeof host.battle.audio.crossfadeTo === 'function') {
                  try { host.battle.audio.crossfadeTo('encore', b); } catch (e) {}
                }
                (b.allies || []).forEach(a => {
                  if (!a || a.hp <= 0) return;
                  a.energy = Math.min(a.maxEnergy || 6, (a.energy || 0) + 2);
                  a.san = Math.min(100, (a.san != null ? a.san : 100) + 10);
                  a._neonEncoreTurn = b.turn + 1;
                });
                if (Array.isArray(b.logs)) {
                  b.logs.push({ text: `✨ 【安可狂潮 ENCORE MAX】全场齐呼安可！我方全队回 2 打Call热度、+10 理智，下回合威力 +15%！`, type: 'env' });
                }
              }
            }, 'neon_heat_airdrop');
          }
        });
      }
    }

    /* >>> MODULE: 04b_stage_showdown.js >>> */
    /* =====================================================================
       4B. 方案A · 独立霓虹演出对决台（双屏连麦PK直播间 + Livehouse四幕对邦台）
       V3 博弈与手感重构：03b 博弈内核 + 原地局部刷新 + 全彩无闪预载 + 酒馆浅色同步
       硬红线：z-index 99996 · 0 模糊滤镜 · 0 内联事件 · 0 震动API · 完整定时器清理
       ===================================================================== */
    const NEON_SD_MASK_ID = 'nj-neon-sd-mask';
    const NEON_SD_FX_KEY = 'nj_global_fx_off';
    let _activeNeonSd = null;
    let _sdSessionGen = 0;
    const SD_URL_CACHE_MAX = 64;
    const _sdBadUrls = new Set();
    const _sdOkUrls = new Set();
    function cacheSdUrl(set, url) {
      if (!set || !url) return;
      if (set.size >= SD_URL_CACHE_MAX) set.clear();
      set.add(url);
    }

    const SD_STAKES = [
      { id: 'normal', label: '常规切磋', short: '常规', cost: 0, mult: 1.0, punish: '' },
      { id: 'coins', label: '押300币翻倍', short: '押300币', cost: 300, mult: 2.0, punish: '' },
      { id: 'hot_punish', label: '热搜惩罚局', short: '热搜惩罚', cost: 0, mult: 1.5, punish: '败方当场履约热搜惩罚（连麦念黑粉弹幕/换头像/唱对手成名曲；对邦全场鞠躬致敬并让出压轴位）' }
    ];

    const SD_PK_RIVAL_POOL = [
      '超绝最可爱天使酱',
      '星街彗星',
      '兔田佩克拉',
      '阿卡丽',
      '耀嘉音'
    ];

    const SD_CLASH_RIVAL_POOL = [
      { name: '丰川祥子', band: 'Ave Mujica', title: 'Ave Mujica · 丰川祥子' },
      { name: '星街彗星', band: 'Stellar Stage', title: 'Stellar Stage · 星街彗星' },
      { name: '耀嘉音', band: 'Astra Live', title: 'Astra Live · 耀嘉音' },
      { name: '阿卡丽', band: 'K/DA', title: 'K/DA · 阿卡丽' }
    ];

    const SD_DEFAULT_ROLES = ['主唱', '主音吉他', '节奏吉他', '鼓手', '贝斯'];

    const SD_PK_STEPS = [
      { id: 1, code: '01', title: '01 热场立人设', sub: '抢占首波镜头与路人盘' },
      { id: 2, code: '02', title: '02 冲刺拼票', sub: '弹幕交锋与打赏冲榜' },
      { id: 3, code: '03', title: '03 最后30秒偷塔', sub: '4.5s 心跳偷塔决胜' }
    ];

    const SD_CLASH_STEPS = [
      { id: 1, code: '01', title: '01 开场引燃', sub: '定调现场灯海与声场' },
      { id: 2, code: '02', title: '02 副歌交锋', sub: '乐手调度与声浪对撞' },
      { id: 3, code: '03', title: '03 重力场突发', sub: '突发事故与队内暗涌抉择' },
      { id: 4, code: '04', title: '04 安可决胜', sub: '共鸣满槽触发安可终幕' }
    ];

    const SD_GRAVITY_EVENTS = [
      {
        id: 'string_snap',
        title: '重力场突发 · 主音吉他高潮断弦',
        desc: '副歌转调瞬间高音 E 弦崩断，台下响起倒吸凉气声，对手趁机拉满合成器音墙压场！'
      },
      {
        id: 'pa_feedback',
        title: '重力场突发 · 现场音响啸叫故障',
        desc: '主音箱突发刺耳高频啸叫，监听耳机瞬间失灵，舞台节奏随时可能散架！'
      },
      {
        id: 'vocal_crack',
        title: '重力场突发 · 主唱情绪失控抢拍',
        desc: '聚光灯下旧日心结翻涌，主唱突然加速抢拍两小节，乐队节奏组陷入紧急拉扯！'
      },
      {
        id: 'mic_clash',
        title: '重力场突发 · 双C抢麦暗战爆发',
        desc: '两位成员同时跨步抢占中轴立麦，眼神火药味直冲大屏特写，粉丝弹幕瞬间炸锅！'
      }
    ];

    function getSdGlobal(key) {
      try { if (P && P[key]) return P[key]; } catch (e) {}
      try { if (typeof window !== 'undefined' && window[key]) return window[key]; } catch (e) {}
      return null;
    }

    function notifySdTip(msg) {
      try { if (typeof showNeonToast === 'function') { showNeonToast(msg); return; } } catch (e) {}
      try { if (host && typeof host.toast === 'function') { host.toast(msg); return; } } catch (e) {}
    }

    function sdPrefersReducedMotion() {
      try {
        return !!(P && P.matchMedia && P.matchMedia('(prefers-reduced-motion: reduce)').matches);
      } catch (e) {
        return false;
      }
    }

    function readSdGlobalFxOff() {
      try {
        const ls = (P && P.localStorage) ? P.localStorage : (typeof localStorage !== 'undefined' ? localStorage : null);
        if (ls) {
          const v = ls.getItem(NEON_SD_FX_KEY);
          if (v === '1' || v === 'true') return true;
          if (v === '0' || v === 'false') return false;
        }
      } catch (e) {}
      return sdPrefersReducedMotion();
    }

    function writeSdGlobalFxOff(isOff) {
      const flag = Boolean(isOff);
      try {
        const ls = (P && P.localStorage) ? P.localStorage : (typeof localStorage !== 'undefined' ? localStorage : null);
        if (ls) ls.setItem(NEON_SD_FX_KEY, flag ? '1' : '0');
      } catch (e) {}
      const detail = { fxOff: flag, enabled: !flag };
      try {
        if (P && typeof P.dispatchEvent === 'function') {
          P.dispatchEvent(new CustomEvent('nj:fx-toggle', { detail }));
        }
      } catch (e) {}
      try {
        if (typeof window !== 'undefined' && window !== P && typeof window.dispatchEvent === 'function') {
          window.dispatchEvent(new CustomEvent('nj:fx-toggle', { detail }));
        }
      } catch (e) {}
      return flag;
    }

    function sdRaf(fn) {
      try {
        if (P && typeof P.requestAnimationFrame === 'function') return P.requestAnimationFrame(fn);
      } catch (e) {}
      return requestAnimationFrame(fn);
    }

    function sdCaf(id) {
      if (!id) return;
      try {
        if (P && typeof P.cancelAnimationFrame === 'function') { P.cancelAnimationFrame(id); return; }
      } catch (e) {}
      try { cancelAnimationFrame(id); } catch (e) {}
    }

    function detectSdLightTheme() {
      try {
        const mes = doc && doc.querySelector ? doc.querySelector('#chat .mes[data-chord-theme="nihong"]') : null;
        if (mes && mes.classList.contains('nj-neon-light')) return true;
        const fab = doc && doc.getElementById ? doc.getElementById('nj-neon-sd-fab') : null;
        if (fab && fab.classList.contains('nj-neon-light')) return true;
        if (doc && doc.documentElement && doc.documentElement.getAttribute('data-theme') === 'light') return true;
        if (doc && doc.body) {
          if (doc.body.getAttribute('data-theme') === 'light') return true;
          const cls = String(doc.body.className || '');
          if (/\blight[-_]?theme\b|\btheme[-_]?light\b/i.test(cls)) return true;
          if (P && typeof P.getComputedStyle === 'function') {
            const bg = P.getComputedStyle(doc.body).backgroundColor || '';
            const m = bg.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*([0-9.]+))?\s*\)/i);
            if (m) {
              const alpha = m[4] == null ? 1 : parseFloat(m[4]);
              if (alpha > 0.1) {
                const luma = (0.299 * Number(m[1]) + 0.587 * Number(m[2]) + 0.114 * Number(m[3])) / 255;
                if (luma > 0.6) return true;
              }
            }
          }
        }
      } catch (e) {}
      return false;
    }

    function getSdPortraitCandidates(name, mood) {
      const charName = String(name || '主角').trim() || '主角';
      const expr = String(mood || '微笑').trim() || '微笑';
      const list = [];
      const pushUnique = u => {
        const s = String(u || '').trim();
        if (s && list.indexOf(s) < 0) list.push(s);
      };
      try {
        if (typeof getNeonPortraitCandidates === 'function') {
          const arr = getNeonPortraitCandidates(charName, expr);
          if (Array.isArray(arr)) arr.forEach(pushUnique);
        }
      } catch (e) {}
      try {
        const diffMod = getSdGlobal('ChordDiff');
        if (diffMod && typeof diffMod.url === 'function') {
          const u = diffMod.url(charName, expr);
          if (typeof u === 'string') pushUnique(u);
          else if (u && typeof u === 'object') {
            pushUnique(u.primary);
            pushUnique(u.fallback);
            if (Array.isArray(u.fallbacks)) u.fallbacks.forEach(pushUnique);
          }
        }
      } catch (e) {}
      pushUnique('/img/chord_diff/' + encodeURIComponent(charName) + '/' + encodeURIComponent(expr) + '.webp');
      pushUnique('/img/chord_diff/' + encodeURIComponent(charName) + '/' + encodeURIComponent('微笑') + '.webp');
      return list;
    }

    function buildSdFallbackSvg(roleText) {
      const r = String(roleText || '');
      if (/鼓|drum/i.test(r)) {
        return '<svg class="nj-neon-sd-fb-svg" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="square" aria-hidden="true">' +
          '<line x1="12" y1="14" x2="52" y2="50"/><line x1="52" y1="14" x2="12" y2="50"/>' +
          '<circle cx="12" cy="14" r="3.5" fill="currentColor"/><circle cx="52" cy="14" r="3.5" fill="currentColor"/>' +
          '<rect x="16" y="42" width="32" height="12"/>' +
        '</svg>';
      }
      if (/吉他|贝斯|guitar|bass/i.test(r)) {
        return '<svg class="nj-neon-sd-fb-svg" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="square" aria-hidden="true">' +
          '<line x1="46" y1="10" x2="26" y2="30"/><rect x="44" y="6" width="10" height="8" transform="rotate(45 44 6)"/>' +
          '<polygon points="10,42 22,26 38,42 24,56"/>' +
          '<circle cx="24" cy="41" r="4" fill="currentColor"/>' +
        '</svg>';
      }
      if (/键盘|合成|key|synth/i.test(r)) {
        return '<svg class="nj-neon-sd-fb-svg" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="square" aria-hidden="true">' +
          '<rect x="8" y="18" width="48" height="28"/>' +
          '<line x1="20" y1="18" x2="20" y2="46"/><line x1="32" y1="18" x2="32" y2="46"/><line x1="44" y1="18" x2="44" y2="46"/>' +
          '<rect x="17" y="18" width="6" height="15" fill="currentColor"/><rect x="29" y="18" width="6" height="15" fill="currentColor"/><rect x="41" y="18" width="6" height="15" fill="currentColor"/>' +
        '</svg>';
      }
      return '<svg class="nj-neon-sd-fb-svg" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="square" aria-hidden="true">' +
        '<rect x="23" y="10" width="18" height="26" rx="2"/>' +
        '<path d="M15 28v4a17 17 0 0 0 34 0v-4"/>' +
        '<line x1="32" y1="49" x2="32" y2="57"/><line x1="21" y1="57" x2="43" y2="57"/>' +
      '</svg>';
    }

    function renderSdPortraitHtml(name, mood, fbNum, fbRole, slotId) {
      const candidates = getSdPortraitCandidates(name, mood);
      const cachedOk = candidates.find(u => _sdOkUrls.has(u)) || '';
      const numStr = String(fbNum || '01');
      const roleStr = String(fbRole || '演出成员');
      const cls = cachedOk ? 'nj-neon-sd-portrait' : 'nj-neon-sd-portrait is-fallback';
      const slotAttr = slotId ? ` data-sd-pslot="${esc(slotId)}"` : '';
      return `<div class="${cls}"${slotAttr} data-sd-pname="${esc(name)}" data-sd-pmood="${esc(mood)}">` +
        `<img class="nj-neon-sd-portrait-img" loading="lazy" decoding="async"${cachedOk ? ` src="${esc(cachedOk)}"` : ''} alt="${esc(name)}">` +
        `<div class="nj-neon-sd-portrait-fb">` +
          `<span class="nj-neon-sd-fb-num">${esc(numStr)}</span>` +
          buildSdFallbackSvg(roleStr) +
          `<span class="nj-neon-sd-fb-role">${esc(roleStr)}</span>` +
        `</div>` +
      `</div>`;
    }

    function preloadSdPortraitSlot(wrap, name, mood, sessionGen) {
      if (!wrap || !wrap.isConnected) return;
      const img = wrap.querySelector('.nj-neon-sd-portrait-img');
      if (!img) return;
      const key = String(name || '') + '|' + String(mood || '');
      wrap.setAttribute('data-sd-pname', String(name || ''));
      wrap.setAttribute('data-sd-pmood', String(mood || ''));
      const candidates = getSdPortraitCandidates(name, mood).filter(u => !_sdBadUrls.has(u));
      if (!candidates.length) {
        wrap.classList.add('is-fallback');
        return;
      }
      const cachedOk = candidates.find(u => _sdOkUrls.has(u));
      if (cachedOk) {
        if (img.getAttribute('src') !== cachedOk) img.src = cachedOk;
        wrap.classList.remove('is-fallback');
        wrap._sdLoadedKey = key;
        return;
      }
      if (wrap._sdPendingKey === key) return;
      wrap._sdPendingKey = key;
      const tryAt = idx => {
        if (sessionGen !== _sdSessionGen || !wrap.isConnected || wrap._sdPendingKey !== key) return;
        if (idx >= candidates.length) {
          if (!img.getAttribute('src')) wrap.classList.add('is-fallback');
          return;
        }
        const url = candidates[idx];
        if (_sdBadUrls.has(url)) { tryAt(idx + 1); return; }
        const probe = new Image();
        probe.addEventListener('load', () => {
          cacheSdUrl(_sdOkUrls, url);
          if (sessionGen !== _sdSessionGen || !wrap.isConnected || wrap._sdPendingKey !== key) return;
          if (img.getAttribute('src') !== url) img.src = url;
          wrap.classList.remove('is-fallback');
          wrap._sdLoadedKey = key;
        });
        probe.addEventListener('error', () => {
          cacheSdUrl(_sdBadUrls, url);
          tryAt(idx + 1);
        });
        probe.src = url;
      };
      tryAt(0);
    }

    function hydrateSdPortraits(root, sessionGen) {
      if (!root || typeof root.querySelectorAll !== 'function') return;
      root.querySelectorAll('.nj-neon-sd-portrait').forEach(wrap => {
        const nm = wrap.getAttribute('data-sd-pname') || '';
        const md = wrap.getAttribute('data-sd-pmood') || '微笑';
        preloadSdPortraitSlot(wrap, nm, md, sessionGen);
      });
    }

    function normalizeSdMembers(rawMembers, band, playerName) {
      const list = Array.isArray(rawMembers) ? rawMembers : [];
      const out = [];
      const seen = new Set();
      for (let i = 0; i < list.length && out.length < 4; i++) {
        const item = list[i];
        if (!item) continue;
        let name = '';
        let explicitRole = '';
        if (typeof item === 'object') {
          name = String(item['名'] || item['姓名'] || item.name || item['角色'] || '').trim();
          explicitRole = String(item['司职'] || item['分工'] || item.role || '').trim();
        } else {
          name = String(item).trim();
        }
        if (!name || seen.has(name)) continue;
        seen.add(name);
        let role = explicitRole;
        if (!role) {
          try {
            if (typeof getBandMemberRole === 'function') {
              const mapped = String(getBandMemberRole(band, name, out.length) || '').trim();
              if (mapped && mapped !== '主') role = mapped;
            }
          } catch (e) {}
        }
        if (!role || role === '主') {
          role = SD_DEFAULT_ROLES[out.length % SD_DEFAULT_ROLES.length];
        }
        out.push({
          idxLabel: String(out.length + 1).padStart(2, '0'),
          name,
          role,
          soloCount: 0,
          contrib: 0,
          jealous: false
        });
      }
      if (!out.length) {
        const fallbackNames = [
          { name: String(playerName || '主角').trim() || '主角', role: '主唱' },
          { name: '主音吉他手', role: '主音吉他' },
          { name: '节奏吉他手', role: '节奏吉他' },
          { name: '鼓手', role: '鼓手' }
        ];
        fallbackNames.forEach((f, idx) => {
          out.push({
            idxLabel: String(idx + 1).padStart(2, '0'),
            name: f.name,
            role: f.role,
            soloCount: 0,
            contrib: 0,
            jealous: false
          });
        });
      }
      return out;
    }

    function resolveSafeRival(mode, rawRival, bandName, playerName, members) {
      const cand = String(rawRival || '').trim();
      const forbidden = new Set(
        [bandName, playerName, '主角', '霓虹无名乐队']
          .concat((members || []).map(m => m && m.name))
          .map(x => String(x || '').trim())
          .filter(Boolean)
      );
      const isInvalid = !cand || forbidden.has(cand);
      if (mode === 'idol_clash') {
        if (!isInvalid) {
          const matched = SD_CLASH_RIVAL_POOL.find(r => r.name === cand || r.title === cand || r.band === cand);
          if (matched) return { name: matched.name, title: matched.title };
          return { name: cand, title: cand };
        }
        const picked = SD_CLASH_RIVAL_POOL.find(r => !forbidden.has(r.name) && !forbidden.has(r.band)) || SD_CLASH_RIVAL_POOL[0];
        return { name: picked.name, title: picked.title };
      }
      if (!isInvalid) return { name: cand, title: cand };
      const pickedPk = SD_PK_RIVAL_POOL.find(n => !forbidden.has(n)) || SD_PK_RIVAL_POOL[0];
      return { name: pickedPk, title: pickedPk };
    }

    function buildPkEqSvg(tug, step) {
      const heat = Math.max(0.25, Math.min(1, (Math.abs(tug - 50) * 1.4 + step * 18) / 100));
      const baseH = [0.46, 0.82, 1.0, 0.74, 0.52];
      const bars = baseH.map((ratio, idx) => {
        const h = Math.max(6, Math.round(28 * ratio * (0.55 + heat * 0.45)));
        const y = 30 - h;
        return `<rect class="nj-neon-sd-eq-bar" x="${idx * 8 + 2}" y="${y}" width="5" height="${h}" data-bar="${idx}"/>`;
      }).join('');
      return `<svg class="nj-neon-sd-eq" viewBox="0 0 42 30" aria-hidden="true">${bars}</svg>`;
    }

    function buildClashWaveSvg(tug, resonance) {
      const pts = [];
      const amp = 4 + Math.round((resonance / 100) * 11);
      const phase = (tug - 50) * 0.12;
      for (let i = 0; i <= 24; i++) {
        const x = i * 8;
        const env = Math.sin((i / 24) * Math.PI);
        const y = 18 + Math.round(Math.sin(i * 1.15 + phase) * amp * env);
        pts.push(`${x},${y}`);
      }
      return `<svg class="nj-neon-sd-wave" viewBox="0 0 192 36" preserveAspectRatio="none" aria-hidden="true">` +
        `<line class="nj-neon-sd-wave-axis" x1="0" y1="18" x2="192" y2="18"/>` +
        `<polyline class="nj-neon-sd-wave-line" points="${pts.join(' ')}"/>` +
      `</svg>`;
    }

    function playSdAudioCue(kind) {
      try {
        const audioGlobal = getSdGlobal('ChordAudio');
        const audio = (audioGlobal && typeof audioGlobal === 'object')
          ? audioGlobal
          : (host && host.battle && host.battle.audio ? host.battle.audio : null);
        if (!audio) return;
        if (kind === 'encore' || kind === 'stage') {
          if (typeof audio.crossfadeTo === 'function') audio.crossfadeTo(kind);
          else if (typeof audio.playBgm === 'function') audio.playBgm(kind);
        } else if (typeof audio.playSfx === 'function') {
          audio.playSfx(kind);
        }
      } catch (e) {}
    }

    function fillSdChatInput(text) {
      const msg = String(text || '').trim();
      if (!msg) return false;
      try {
        if (host && typeof host.fillInput === 'function') {
          host.fillInput(msg, 'neon_showdown_result');
          return true;
        }
      } catch (e) {}
      try {
        const ta = doc.querySelector('#send_textarea, textarea[name="msg"], textarea');
        if (ta) {
          ta.value = msg;
          ta.dispatchEvent(new Event('input', { bubbles: true }));
          ta.focus();
          return true;
        }
      } catch (e) {}
      return false;
    }

    function findBlackmarketDirt(sd, extraList) {
      const pickDirtName = it => {
        if (!it) return '';
        if (typeof it === 'string') return it.trim();
        if (typeof it === 'object') return String(it.name || it['名称'] || it.title || '').trim();
        return '';
      };
      if (Array.isArray(extraList) && extraList.length) {
        for (let i = 0; i < extraList.length; i++) {
          const nm = pickDirtName(extraList[i]);
          if (nm) return nm;
        }
      }
      const alArc = sd && sd['区域机制'] && sd['区域机制']['极乐霓虹界']
        && sd['区域机制']['极乐霓虹界']['暗巷']
        && sd['区域机制']['极乐霓虹界']['暗巷']['档案'];
      const dirtLib = alArc && alArc['黑料库'];
      if (Array.isArray(dirtLib) && dirtLib.length) {
        for (let i = 0; i < dirtLib.length; i++) {
          const nm = pickDirtName(dirtLib[i]);
          if (nm) return nm;
        }
      }
      const hitRe = /黑稿|录屏|母盘|溯源|黑料|把柄|dirt|bm_dirt/i;
      const bags = [sd && sd['背包'], sd && sd['主角'] && sd['主角']['背包']].filter(Boolean);
      for (let b = 0; b < bags.length; b++) {
        const bag = bags[b];
        if (Array.isArray(bag)) {
          const found = bag.find(it => hitRe.test(String(it || '')));
          if (found) return String(found);
        } else if (bag && typeof bag === 'object') {
          const keys = Object.keys(bag);
          for (let i = 0; i < keys.length; i++) {
            const val = bag[keys[i]];
            const valStr = (val && typeof val === 'object') ? (String(val['效果'] || '') + ' ' + String(val['类别'] || '')) : String(val || '');
            if (hitRe.test(keys[i]) || hitRe.test(valStr)) return keys[i];
          }
        }
      }
      const bought = alArc && alArc['黑市已购'];
      if (Array.isArray(bought)) {
        const found = bought.find(it => hitRe.test(String(it || '')));
        if (found) return String(found);
      }
      return '';
    }

    function computeMoodPair(tug, shockRival) {
      if (shockRival) return { ally: '得意', rival: '震惊' };
      if (tug >= 68) return { ally: '得意', rival: '慌张' };
      if (tug >= 54) return { ally: '微笑', rival: '生气' };
      if (tug <= 32) return { ally: '慌张', rival: '得意' };
      if (tug <= 46) return { ally: '生气', rival: '微笑' };
      return { ally: '微笑', rival: '微笑' };
    }

    function sdTrackTimer(sdState, fn, ms) {
      const id = setTimeout(() => {
        if (sdState && sdState.timers) sdState.timers.delete(id);
        fn();
      }, ms);
      if (sdState && sdState.timers) sdState.timers.add(id);
      return id;
    }

    function createSdMiniKit() {
      return {
        lerp: (a, b, t) => a + (b - a) * t,
        easeOutCubic: t => 1 - Math.pow(1 - t, 3),
        easeOutExpo: t => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t)),
        createRng: seed => {
          let s = (Number(seed) || 1337) >>> 0;
          return () => {
            s = (s * 1664525 + 1013904223) >>> 0;
            return s / 4294967296;
          };
        }
      };
    }

    // 轻量内置 120FPS 兜底渲染（当 ChordFxCanvas 尚未挂载时启用，每帧 save/restore <= 3）
    function drawFallbackStoryboard(archetypeId, ctx, w, h, t, reduced) {
      const pink = '#FF176B';
      const cyan = '#00F5D4';
      const gold = '#FFD166';
      const cx = w * 0.5;
      const cy = h * 0.5;
      ctx.clearRect(0, 0, w, h);

      if (archetypeId === 'elysium_neon_pk_burst') {
        ctx.save();
        const skew = w * 0.08;
        ctx.globalAlpha = 0.28 * (1 - t * 0.35);
        ctx.fillStyle = cyan;
        ctx.beginPath();
        ctx.moveTo(0, 0); ctx.lineTo(cx + skew, 0); ctx.lineTo(cx - skew, h); ctx.lineTo(0, h);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = pink;
        ctx.beginPath();
        ctx.moveTo(cx + skew, 0); ctx.lineTo(w, 0); ctx.lineTo(w, h); ctx.lineTo(cx - skew, h);
        ctx.closePath(); ctx.fill();
        ctx.globalAlpha = 0.92;
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(cx + skew, 0); ctx.lineTo(cx - skew, h);
        ctx.stroke();
        ctx.restore();

        ctx.save();
        const r = Math.min(w, h) * (0.12 + t * 0.45);
        ctx.globalAlpha = Math.max(0.15, 1 - t * 0.72);
        ctx.strokeStyle = gold;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = cyan;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const y = h * (0.18 + i * 0.09);
          const dir = i % 2 === 0 ? 1 : -1;
          const p = reduced ? 0.5 : ((t * 1.4 + i * 0.11) % 1);
          const hx = dir > 0 ? p * (cx + 24) : w - p * (cx + 24);
          ctx.moveTo(hx - dir * 56, y);
          ctx.lineTo(hx, y);
        }
        ctx.stroke();
        ctx.restore();
        return;
      }

      ctx.save();
      const bars = 15;
      const span = w * 0.72;
      const startX = cx - span * 0.5;
      const step = span / bars;
      const bw = step * 0.65;
      const baseY = h * 0.78;
      const cols = [pink, cyan, gold];
      for (let g = 0; g < 3; g++) {
        ctx.fillStyle = cols[g];
        ctx.globalAlpha = 0.80;
        for (let i = g; i < bars; i += 3) {
          const pulse = reduced ? 0.65 : (0.38 + 0.62 * Math.abs(Math.sin(t * 16 + i * 0.6)));
          const bh = (28 + 92 * (1 - Math.abs(i - 7) / 8)) * pulse;
          ctx.fillRect(startX + i * step, baseY - bh, bw, bh);
        }
      }
      ctx.restore();

      ctx.save();
      const starR = Math.min(w, h) * (0.16 + Math.sin(Math.min(1, t * 1.4) * Math.PI * 0.5) * 0.22);
      ctx.globalAlpha = Math.max(0.2, 1 - t * 0.45);
      ctx.fillStyle = gold;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const ang = (i * Math.PI) / 4 + (reduced ? 0 : t * 1.6);
        const rad = i % 2 === 0 ? starR : starR * 0.3;
        const px = cx + Math.cos(ang) * rad;
        const py = cy - 10 + Math.sin(ang) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    function playNeonShowdownFx(sdState, archetypeId, onDone) {
      // FX: OFF 时严格 0 分镜直出结果
      if (!sdState || sdState.fxOff || !sdState.fxLayer) {
        if (typeof onDone === 'function') onDone();
        return;
      }
      const layer = sdState.fxLayer;
      layer.innerHTML = '';
      layer.classList.add('is-playing');
      const canvas = doc.createElement('canvas');
      layer.appendChild(canvas);
      const rect = layer.getBoundingClientRect ? layer.getBoundingClientRect() : { width: 640, height: 320 };
      const w = Math.max(320, Math.round(rect.width || 640));
      const h = Math.max(220, Math.round(rect.height || 320));
      const dpr = Math.min(2, Number(P.devicePixelRatio) || 1);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      const ctx = canvas.getContext && canvas.getContext('2d');
      if (!ctx) {
        layer.classList.remove('is-playing');
        if (typeof onDone === 'function') onDone();
        return;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const reduced = sdPrefersReducedMotion();
      const fxMod = getSdGlobal('ChordFxCanvas');
      const sbFn = fxMod && fxMod.STORYBOARDS && typeof fxMod.STORYBOARDS[archetypeId] === 'function'
        ? fxMod.STORYBOARDS[archetypeId]
        : null;
      const kit = (fxMod && fxMod.kit) || createSdMiniKit();
      const animState = {
        w, h, t: 0, tier: reduced ? 1 : 2,
        seed: Date.now() & 65535,
        palette: { core: '#FFFFFF' },
        cam: { zoom: 1 },
        particles: null
      };

      playSdAudioCue(archetypeId === 'elysium_idol_encore' ? 'encore' : 'flash');

      const finish = () => {
        if (sdState.rafId) {
          sdCaf(sdState.rafId);
          sdState.rafId = 0;
        }
        sdState.fxPlaying = false;
        layer.classList.remove('is-playing');
        layer.innerHTML = '';
        if (typeof onDone === 'function') onDone();
      };

      sdState.fxPlaying = true;
      if (reduced) {
        ctx.clearRect(0, 0, w, h);
        animState.t = 0.78;
        if (sbFn) {
          try { sbFn(ctx, animState, kit); } catch (e) { drawFallbackStoryboard(archetypeId, ctx, w, h, 0.78, true); }
        } else {
          drawFallbackStoryboard(archetypeId, ctx, w, h, 0.78, true);
        }
        sdTrackTimer(sdState, finish, 480);
        return;
      }

      const durationMs = 1350;
      let startTs = 0;
      let pausedAccum = 0;
      let pauseAt = 0;
      const stepFrame = ts => {
        if (_activeNeonSd !== sdState) return;
        if (doc.hidden) {
          if (!pauseAt) pauseAt = ts;
          sdState.rafId = sdRaf(stepFrame);
          return;
        }
        if (pauseAt) {
          pausedAccum += (ts - pauseAt);
          pauseAt = 0;
        }
        if (!startTs) startTs = ts;
        const elapsed = ts - startTs - pausedAccum;
        const progress = clamp(elapsed / durationMs, 0, 1);
        ctx.clearRect(0, 0, w, h);
        animState.t = progress;
        if (sbFn) {
          try { sbFn(ctx, animState, kit); } catch (e) { drawFallbackStoryboard(archetypeId, ctx, w, h, progress, false); }
        } else {
          drawFallbackStoryboard(archetypeId, ctx, w, h, progress, false);
        }
        if (progress < 1) {
          sdState.rafId = sdRaf(stepFrame);
        } else {
          finish();
        }
      };
      sdState.rafId = sdRaf(stepFrame);
    }

    function clearSdSnipeTimer(sdState) {
      if (sdState && sdState.snipeInterval) {
        try { clearInterval(sdState.snipeInterval); } catch (e) {}
        sdState.snipeInterval = 0;
      }
    }

    function cancelAllRollRafs(sdState) {
      if (!sdState || !sdState.rollRafs) return;
      Object.keys(sdState.rollRafs).forEach(k => {
        const id = sdState.rollRafs[k];
        if (id) {
          sdCaf(id);
        }
        delete sdState.rollRafs[k];
      });
    }

    function safeResolveProfile(sd, name, roleHint) {
      try {
        if (typeof resolveActorStageProfile === 'function') {
          const res = resolveActorStageProfile(sd, name, roleHint);
          if (res && typeof res === 'object') return res;
        }
      } catch (e) {}
      return {
        name: String(name || '主角'),
        roleHint: String(roleHint || ''),
        stats: { STR: 10, DEX: 10, CON: 10, INT: 10, WIS: 10, CHA: 10 },
        rankLv: 1,
        san: 80,
        growth: { '唱功': 48, '台风': 48, '控场': 48, '心态': 72, '粉丝': 120, '绝活': '', '舞台默契': 25, '偏心计数': 0, '历史MVP': 0 },
        traitTags: [],
        skillRoots: [],
        bonus: { tugAddPct: 0, critPct: 10, riskMul: 1, wisReveal: false, firstStrike: false, conLowOverload: false },
        badgeLine: '标准发挥',
        gildedActKey: '',
        gildedTitle: '',
        gildedSub: ''
      };
    }

    function safeRollIntent(mode, actIdx, state) {
      try {
        if (typeof rollNeonRivalIntent === 'function') {
          const res = rollNeonRivalIntent(mode, actIdx, state);
          if (res && typeof res === 'object') return res;
        }
      } catch (e) {}
      if (mode === 'live_pk') {
        if (actIdx >= 3) {
          return { id: 'snipe_charge', icon: '⚡', label: '蓄力偷塔', threatTxt: '反噬-16｜需反制或稳场', backlashTug: 16, backlashRisk: 4, counterKeys: ['snipe', 'boost', 'dirt'], isHighDanger: true, nextHint: '' };
        }
        return actIdx === 1
          ? { id: 'rush_rank', icon: '🔥', label: '冲榜硬拼', threatTxt: '反噬-10', backlashTug: 10, backlashRisk: 0, counterKeys: ['sing'], isHighDanger: false, nextHint: '' }
          : { id: 'bait_drama', icon: '🗡', label: '带节奏挖坑', threatTxt: '反噬-11/舆情+6', backlashTug: 11, backlashRisk: 6, counterKeys: ['provoke', 'dirt'], isHighDanger: false, nextHint: '下拍高危预警：对手正在蓄力偷塔，建议留气势或底牌！' };
      }
      if (actIdx === 3) {
        return { id: 'freq_jam', icon: '⚠', label: '暗扰频段', threatTxt: '反噬-14/裂痕+8', backlashTug: 14, backlashRisk: 8, counterKeys: ['crisis_harmony', 'crisis_icebreak', 'crisis_rift'], isHighDanger: true, nextHint: '' };
      }
      if (actIdx === 4) {
        return { id: 'encore_wall', icon: '🎸', label: '强音压场', threatTxt: '反噬-12', backlashTug: 12, backlashRisk: 0, counterKeys: ['encore_finale', 'ballad'], isHighDanger: false, nextHint: '' };
      }
      return actIdx === 1
        ? { id: 'wall_sound', icon: '🎸', label: '强音压场', threatTxt: '反噬-10', backlashTug: 10, backlashRisk: 0, counterKeys: ['ballad'], isHighDanger: false, nextHint: '' }
        : { id: 'solo_steal', icon: '✨', label: '华彩抢镜', threatTxt: '反噬-11', backlashTug: 11, backlashRisk: 0, counterKeys: ['ensemble'], isHighDanger: false, nextHint: '下拍高危预警：第3幕对手将暗扰频段叠加重力场！' };
    }

    function safeCalcTurn(ctx) {
      try {
        if (typeof calcNeonShowdownTurn === 'function') {
          const res = calcNeonShowdownTurn(ctx);
          if (res && typeof res === 'object') return res;
        }
      } catch (e) {}
      const intent = ctx.intent || {};
      const counterKeys = Array.isArray(intent.counterKeys) ? intent.counterKeys : [];
      const isSteady = ctx.actKey === 'steady';
      const countered = !isSteady && counterKeys.indexOf(ctx.actKey) >= 0;
      const isSameMove = !isSteady && Boolean(ctx.lastAct && ctx.lastAct === ctx.actKey);
      const bonus = (ctx.profile && ctx.profile.bonus) || {};
      const addPct = clamp(Number(bonus.tugAddPct) || 0, -0.20, 0.45);
      const critHit = !isSteady && (Math.random() * 100 < clamp(Number(bonus.critPct) || 10, 5, 55));
      let rawTug = Number(ctx.baseSwing) || 8;
      if (isSteady) {
        const reducedBacklash = intent.isHighDanger ? 5 : 3;
        return {
          countered: false, counterTxt: '', critHit: false, isSameMove: false,
          tugDelta: -reducedBacklash, rivalBacklash: reducedBacklash,
          beatDelta: 1, riskDelta: 0, riftDelta: -2, encoreDelta: 12,
          logLine: `紧急稳场顶住高危反扑（反噬压低至 -${reducedBacklash}，回 1 气势）`,
          toastTxt: `紧急稳场：反噬压至 -${reducedBacklash}，气势 +1`,
          stampTxt: ''
        };
      }
      const mult = (1 + addPct) * (countered ? 1.45 : 1.0) * (isSameMove ? 0.7 : 1.0) * (critHit ? 1.2 : 1.0);
      const rivalBacklash = countered ? 0 : Math.round((Number(intent.backlashTug) || 8) * 0.55);
      const tugDelta = clamp(Math.round(rawTug * mult) - rivalBacklash, -18, 24);
      const riskDelta = countered ? 0 : Math.round((Number(intent.backlashRisk) || 0) * (Number(bonus.riskMul) || 1));
      return {
        countered,
        counterTxt: countered ? 'COUNTER! 破势反打' : '',
        critHit,
        isSameMove,
        tugDelta,
        rivalBacklash,
        beatDelta: countered ? 1 : (ctx.batonPass ? 1 : 0),
        riskDelta,
        riftDelta: 0,
        encoreDelta: countered ? 28 : 20,
        logLine: `${countered ? '【COUNTER! 破势反打】' : ''}${critHit ? '【魅力暴击】' : ''}拉锯 ${tugDelta >= 0 ? '+' : ''}${tugDelta}${isSameMove ? '（同招疲劳×0.7）' : ''}`,
        toastTxt: countered ? `COUNTER! 破势反打 · 拉锯 ${tugDelta >= 0 ? '+' : ''}${tugDelta}` : `拉锯 ${tugDelta >= 0 ? '+' : ''}${tugDelta}${critHit ? ' · 魅力暴击' : ''}`,
        stampTxt: countered ? 'COUNTER! // 破势反打' : ''
      };
    }

    function safeCheckOfficialSlot(sd, mode) {
      try {
        if (typeof checkNeonOfficialMatchSlot === 'function') {
          const res = checkNeonOfficialMatchSlot(sd, mode);
          if (res && typeof res === 'object') return res;
        }
      } catch (e) {}
      return { isOfficial: true, curSlot: '' };
    }

    function safeMarkOfficialSlot(sd, mode) {
      try {
        if (typeof markNeonOfficialMatchSlot === 'function') {
          markNeonOfficialMatchSlot(sd, mode);
        }
      } catch (e) {}
    }

    function safeApplyMvpGrowth(sd, mode, mvpName, win, stakeInfo, isOfficial) {
      try {
        if (typeof applyNeonShowdownMvpGrowth === 'function') {
          const res = applyNeonShowdownMvpGrowth(sd, mode, mvpName, win, stakeInfo, isOfficial);
          if (res && typeof res === 'object') return res;
        }
      } catch (e) {}
      return {
        mvpName: String(mvpName || '主角'),
        fansAdd: isOfficial ? (win ? 220 : 80) : 0,
        bondAdd: isOfficial ? 5 : 0,
        statKey: mode === 'live_pk' ? '控场' : '唱功',
        summaryLine: isOfficial ? `MVP:${mvpName}` : '自由切磋（0永久收益）',
        promptSuffix: isOfficial ? `本场MVP为「${mvpName}」` : '（自由切磋演练，无永久数值变动）'
      };
    }

    function resolveNeonStageFxHost(shellEl) {
      if (!shellEl) return null;
      try {
        if (typeof shellEl.querySelector === 'function') {
          const heroHost = shellEl.querySelector('.nj-neon-sd-pk-stage.nj-neon-sd-hero')
            || shellEl.querySelector('.nj-neon-sd-hero')
            || shellEl.querySelector('.nj-neon-sd-clash-stage')
            || shellEl.querySelector('.nj-neon-sd-pk-stage');
          if (heroHost) return heroHost;
        }
      } catch (e) {}
      return shellEl;
    }

    function triggerNeonStageFx(shellEl, sdState, fxId, extraOpts) {
      if (!shellEl || !fxId || (sdState && sdState.fxOff)) return;
      const api = (P && P.ChordNeonStageFx) || (typeof window !== 'undefined' && window.ChordNeonStageFx) || null;
      if (!api || typeof api.play !== 'function') return;
      try {
        const targetEl = resolveNeonStageFxHost(shellEl) || shellEl;
        const baseOpts = {
          side: 'left',
          splitPct: sdState ? sdState.tug : 50,
          memberCount: (sdState && Array.isArray(sdState.members)) ? sdState.members.length : 4,
          isLight: Boolean(sdState && sdState.isLight),
          intensity: 1
        };
        api.play(targetEl, fxId, Object.assign(baseOpts, extraOpts || {}));
      } catch (e) {}
    }

    function stopAndClearNeonStageFx(shellEl) {
      const api = (P && P.ChordNeonStageFx) || (typeof window !== 'undefined' && window.ChordNeonStageFx) || null;
      if (!api || !shellEl) return;
      const targets = [shellEl];
      try {
        if (typeof shellEl.querySelectorAll === 'function') {
          shellEl.querySelectorAll('.nj-neon-sd-hero, .nj-neon-sd-pk-stage, .nj-neon-sd-clash-stage').forEach(el => targets.push(el));
        }
      } catch (e) {}
      targets.forEach(t => {
        try { if (typeof api.stop === 'function') api.stop(t); } catch (e) {}
        try { if (typeof api.clear === 'function') api.clear(t); } catch (e) {}
      });
    }

    function closeNeonShowdown() {
      _sdSessionGen += 1;
      const cur = _activeNeonSd;
      _activeNeonSd = null;
      if (cur) {
        stopAndClearNeonStageFx(cur.shellEl);
        clearSdSnipeTimer(cur);
        cancelAllRollRafs(cur);
        if (cur.rafId) {
          sdCaf(cur.rafId);
          cur.rafId = 0;
        }
        if (cur.timers) {
          cur.timers.forEach(id => { try { clearTimeout(id); } catch (e) {} });
          cur.timers.clear();
        }
        if (cur.keyDownHandler) {
          try { doc.removeEventListener('keydown', cur.keyDownHandler); } catch (e) {}
        }
        if (cur.visChangeHandler) {
          try { doc.removeEventListener('visibilitychange', cur.visChangeHandler); } catch (e) {}
        }
        if (cur.fxSyncHandler) {
          try { if (P) P.removeEventListener('nj:fx-toggle', cur.fxSyncHandler); } catch (e) {}
          try { if (typeof window !== 'undefined' && window !== P) window.removeEventListener('nj:fx-toggle', cur.fxSyncHandler); } catch (e) {}
        }
        if (cur.vvSyncHandler) {
          try {
            if (P && P.visualViewport) {
              P.visualViewport.removeEventListener('resize', cur.vvSyncHandler);
              P.visualViewport.removeEventListener('scroll', cur.vvSyncHandler);
            }
            if (P && P.removeEventListener) P.removeEventListener('resize', cur.vvSyncHandler);
          } catch (e) {}
        }
        if (cur.maskEl && cur.maskEl.parentNode) {
          cur.maskEl.parentNode.removeChild(cur.maskEl);
        }
        cur.keyDownHandler = null;
        cur.visChangeHandler = null;
        cur.fxSyncHandler = null;
        cur.vvSyncHandler = null;
        cur.shellEl = null;
        cur.maskEl = null;
        cur.fxLayer = null;
      }
      try { if (doc && doc.body) doc.body.classList.remove('nj-neon-sd-open'); } catch (e) {}
      const stray = doc && doc.getElementById ? doc.getElementById(NEON_SD_MASK_ID) : null;
      if (stray) {
        stopAndClearNeonStageFx(stray);
        if (stray.parentNode) stray.parentNode.removeChild(stray);
      }
      try {
        if (host && host.battle && host.battle.audio && typeof host.battle.audio.fadeOutAndStop === 'function') {
          host.battle.audio.fadeOutAndStop(220);
        }
      } catch (e) {}
    }

    function openNeonShowdown(opts) {
      closeNeonShowdown();
      const sessionGen = _sdSessionGen;
      const cfg = (opts && typeof opts === 'object') ? opts : {};
      const mode = (String(cfg.mode || '').toLowerCase() === 'idol_clash') ? 'idol_clash' : 'live_pk';
      const sd = readLatestStat(true) || {};
      const nodes = ensureNeonPlayNodes(JSON.parse(JSON.stringify(sd)));
      const nz = (nodes && nodes.nz) || {};
      const band = (nodes && nodes.band) || {};
      const agency = (nodes && nodes.agency) || {};

      const playerName = String(cfg.allyName || un(sd['主角'] && sd['主角']['姓名'], '') || '主角').trim() || '主角';
      const bandName = String(cfg.bandName || un(band['队名'], '霓虹无名乐队') || '霓虹无名乐队').trim();
      const songName = String(cfg.songName || (band['档案'] && band['档案']['当前曲目'] && band['档案']['当前曲目']['曲名']) || '').trim();

      const rawMembers = (Array.isArray(cfg.members) && cfg.members.length)
        ? cfg.members.filter(Boolean)
        : (typeof getBandMembers === 'function' ? getBandMembers(band) : []);
      const members = normalizeSdMembers(rawMembers, band, playerName);

      // 强防撞宿敌校验：严禁对手等于己方队名、主角名或成员名
      const rivalObj = resolveSafeRival(mode, cfg.rival || cfg.opponent || cfg.target, bandName, playerName, members);
      const rivalName = rivalObj.name;
      const rivalTitle = rivalObj.title;

      const exposure = clamp(readNeon(nz, '当前曝光度', '曝光度', 0), 0, 100);
      const stakesObj = (cfg.stakes && typeof cfg.stakes === 'object') ? cfg.stakes : {};
      const pkStreak = clamp(stakesObj.streak !== undefined ? Number(stakesObj.streak) : un(agency['PK连胜'], 0), 0, 99);
      const { signed: sdSigned, counts } = getActiveSignedPassives(sd);
      const signed = (Array.isArray(cfg.signedArtists) && cfg.signedArtists.length)
        ? cfg.signedArtists.filter(Boolean).slice(0, 3)
        : sdSigned;
      const pkMult = (Number(stakesObj.multiplier) > 0)
        ? Number(stakesObj.multiplier)
        : getNeonPkMultiplier(pkStreak, counts.pk || 0);
      const dirtItem = findBlackmarketDirt(sd, cfg.blackMaterials);
      const coinsNow = getPlayerCoins(sd);

      const bandRehearsal = clamp(cfg.rehearsal !== undefined ? Number(cfg.rehearsal) : un(band['排练度'], 0), 0, 100);
      const bandSynergy = clamp(cfg.bond !== undefined ? Number(cfg.bond) : un(band['默契'], 30), 0, 100);
      const bandRift = clamp(cfg.crack !== undefined ? Number(cfg.crack) : un(band['裂痕'], 0), 0, 100);
      const bandIcebreak = cfg.icebreak !== undefined ? Boolean(cfg.icebreak) : Boolean(un(band['破冰蓄势'], false));
      const gLv = clamp(Number(band['档案'] && band['档案']['器材等级']) || 0, 0, BAND_GEARS.length - 1);
      const vLv = clamp(Number(band['档案'] && band['档案']['场馆等级']) || 0, 0, BAND_VENUES.length - 1);
      const venueDisplayName = String(cfg.venue || (BAND_VENUES[vLv] && BAND_VENUES[vLv].name) || (mode === 'live_pk' ? '表频直播间' : 'STARRY')).trim();

      const slotInfo = safeCheckOfficialSlot(sd, mode);
      const isOfficial = Boolean(slotInfo && slotInfo.isOfficial);
      const activeActorName = mode === 'idol_clash' ? (members[0] ? members[0].name : playerName) : playerName;
      const activeRoleHint = mode === 'idol_clash' ? (members[0] ? members[0].role : '主唱') : '主播';
      const initProfile = safeResolveProfile(sd, activeActorName, activeRoleHint);
      const teamSyn = (typeof getNeonTeamSynergyState === 'function')
        ? getNeonTeamSynergyState(sd, members.map(m => m.name))
        : { balanced: false, dualSkillName: '', favoredName: '', neglectedNames: [], maxGap: 0 };

      const firstStrikeAdd = (initProfile && initProfile.bonus && initProfile.bonus.firstStrike) ? 3 : 0;
      const initTug = mode === 'live_pk'
        ? clamp(50 + Math.min(3, pkStreak) + firstStrikeAdd, 45, 55)
        : clamp(50 + (bandRehearsal >= 70 ? 2 : 0) + (bandIcebreak ? 2 : 0) - (bandRift >= 60 ? 2 : 0) + firstStrikeAdd, 45, 55);

      const state = {
        sessionGen,
        mode,
        isOfficial,
        curSlot: String((slotInfo && slotInfo.curSlot) || ''),
        sdSnapshot: sd,
        fxOff: readSdGlobalFxOff(),
        isLight: detectSdLightTheme(),
        allyName: mode === 'idol_clash' ? bandName : playerName,
        allyPortraitName: activeActorName,
        rivalName,
        rivalTitle,
        step: 1,
        maxStep: mode === 'live_pk' ? 3 : 4,
        tug: initTug,
        combo: Math.max(1, Math.min(9, pkStreak + 1)),
        allyScore: Math.round(1200 + initTug * 18),
        rivalScore: Math.round(1200 + (100 - initTug) * 18),
        resonance: (mode === 'idol_clash' && bandIcebreak) ? 40 : 22,
        beat: 1,
        maxBeat: 3,
        stakeType: 'normal',
        matchStarted: false,
        lastAct: '',
        lastStyleAct: '',
        actionLockUntil: 0,
        activeProfile: initProfile,
        teamSyn,
        intent: null,
        exposure,
        pkStreak,
        pkMult,
        signed,
        dirtItem,
        dirtUsed: false,
        boostUsed: false,
        rocketSpent: 0,
        coinsNow,
        opinionDelta: 0,
        rehearsal: bandRehearsal,
        synergy: bandSynergy,
        rift: bandRift,
        synergyDelta: 0,
        riftDelta: 0,
        icebreakReady: bandIcebreak,
        icebreakConsumed: false,
        venueLv: vLv,
        venueName: venueDisplayName,
        songName,
        gearLv: gLv,
        onDone: (typeof cfg.onDone === 'function') ? cfg.onDone : null,
        doneFired: false,
        members,
        selectedMemberIdx: 0,
        lastSoloIdx: -1,
        pkContrib: { [playerName]: 1 },
        shockRival: false,
        snipeMsLeft: 4500,
        snipeInterval: 0,
        gravityEvent: SD_GRAVITY_EVENTS[(hashNeonSeed(bandName + rivalName + Date.now()) % SD_GRAVITY_EVENTS.length)],
        giftBanner: mode === 'live_pk'
          ? (isOfficial
            ? (pkStreak > 0 ? `榜一大哥全息火箭预热 · 当前 ${pkStreak} 连胜（×${pkMult}）` : '双屏连麦信号锁定 · 看穿对手意图触发 COUNTER! 破势反打')
            : '自由切磋演练场 · 本时段正赛已完成（0永久收益）')
          : (isOfficial
            ? (bandIcebreak ? '破冰蓄势已就绪 · 第 3 幕重力场可一键超级逆转' : `${venueDisplayName} 现场灯海就位 · 切 C 位触发 BATON PASS 接力回气势`)
            : '自由对邦演练场 · 本时段正赛已完成（0永久收益）'),
        scAmount: mode === 'live_pk' ? `${initProfile.badgeLine || '标准发挥'}` : `共鸣 ${bandIcebreak ? 40 : 22}%`,
        feed: [
          mode === 'live_pk'
            ? { fan: '耀粉', tag: isOfficial ? '正赛' : '切磋', text: `「${playerName}」VS「${rivalName}」双屏连麦开镜！${initProfile.badgeLine ? `（${initProfile.badgeLine}）` : ''}`, cls: 'is-cyan' }
            : { fan: '现场', tag: isOfficial ? '对邦' : '切磋', text: `「${bandName}」VS「${rivalTitle}」四幕对邦开演！排练 ${bandRehearsal} / 默契 ${bandSynergy} / 裂痕 ${bandRift}。`, cls: 'is-gold' }
        ],
        settled: false,
        settlement: null,
        fxPlaying: false,
        rafId: 0,
        rollRafs: {},
        timers: new Set(),
        maskEl: null,
        shellEl: null,
        fxLayer: null,
        keyDownHandler: null,
        visChangeHandler: null,
        fxSyncHandler: null
      };

      state.intent = safeRollIntent(state.mode, state.step, state);

      const mask = doc.createElement('div');
      mask.id = NEON_SD_MASK_ID;
      mask.className = 'nj-neon-sd-mask' + (state.isLight ? ' nj-neon-light' : '');
      mask.setAttribute('data-theme', state.isLight ? 'light' : 'dark');
      mask.setAttribute('data-fx', state.fxOff ? 'off' : 'on');
      const shell = doc.createElement('div');
      shell.className = 'nj-neon-sd-shell' + (state.isLight ? ' nj-neon-light' : '');
      shell.setAttribute('data-sd-mode', mode);
      shell.setAttribute('data-theme', state.isLight ? 'light' : 'dark');
      shell.setAttribute('data-fx', state.fxOff ? 'off' : 'on');
      mask.appendChild(shell);
      (doc.body || doc.documentElement).appendChild(mask);
      try { doc.body.classList.add('nj-neon-sd-open'); } catch (e) {}

      state.vvSyncHandler = () => {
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
      state.vvSyncHandler();
      try {
        if (P && P.visualViewport) {
          P.visualViewport.addEventListener('resize', state.vvSyncHandler, { passive: true });
          P.visualViewport.addEventListener('scroll', state.vvSyncHandler, { passive: true });
        }
        if (P && P.addEventListener) P.addEventListener('resize', state.vvSyncHandler, { passive: true });
      } catch (e) {}

      state.maskEl = mask;
      state.shellEl = shell;
      _activeNeonSd = state;

      const handleAbortOrClose = (afterFn) => {
        if (state.fxPlaying) return;
        if (state.matchStarted && !state.settled) {
          // 首拍出招后中途强退：判主动认输，封死逃单 SL 漏洞
          const stakeObj = SD_STAKES.find(s => s.id === state.stakeType) || SD_STAKES[0];
          if (state.isOfficial) {
            writeNeonStat(s => {
              const nd = ensureNeonPlayNodes(s);
              if (!nd) return false;
              const { agency: ag } = nd;
              safeMarkOfficialSlot(s, state.mode);
              if (stakeObj.id === 'coins' && stakeObj.cost > 0) {
                spendPlayerCoins(s, stakeObj.cost);
              }
              if (state.mode === 'live_pk') {
                ag['PK连胜'] = 0;
              }
              const penaltyTxt = stakeObj.id === 'coins' ? `（认输实扣押注 -${stakeObj.cost}币）` : '（中途离场判负）';
              if (typeof upsertNeonSlotSummary === 'function') {
                upsertNeonSlotSummary(s, '演出', `${state.mode === 'live_pk' ? '连麦PK' : '对邦'}中途离场判负vs${state.rivalName}${penaltyTxt}`);
              } else {
                syncNeonDeskSummary(s, `${state.mode === 'live_pk' ? '连麦PK' : '对邦'}中途认输vs${state.rivalName}`);
              }
              if (typeof syncNeonPhoneBadge === 'function') syncNeonPhoneBadge(s);
              return true;
            });
            notifySdTip(`中途离场判认输${stakeObj.id === 'coins' ? '，已扣押注 300 币' : ''}${state.mode === 'live_pk' ? '（PK连胜归零）' : ''}`);
          }
        }
        closeNeonShowdown();
        if (typeof afterFn === 'function') afterFn();
      };

      state.keyDownHandler = e => {
        if (e && e.key === 'Escape' && !state.fxPlaying) handleAbortOrClose();
      };
      state.visChangeHandler = () => {};
      state.fxSyncHandler = e => {
        const det = e && e.detail;
        const nextOff = (det && typeof det.fxOff === 'boolean') ? det.fxOff : readSdGlobalFxOff();
        if (state.fxOff !== nextOff) {
          state.fxOff = nextOff;
          mask.setAttribute('data-fx', nextOff ? 'off' : 'on');
          shell.setAttribute('data-fx', nextOff ? 'off' : 'on');
          const fxBtn = shell.querySelector('.nj-neon-sd-fx-btn');
          if (fxBtn) {
            fxBtn.textContent = nextOff ? 'FX: OFF' : 'FX: ON';
            fxBtn.setAttribute('aria-pressed', String(!nextOff));
          }
          if (nextOff) {
            clearSdSnipeTimer(state);
            stopAndClearNeonStageFx(shell);
          }
          else if (state.mode === 'live_pk' && state.step === 3 && !state.settled) startSnipeCountdownIfNeeded();
        }
      };
      doc.addEventListener('keydown', state.keyDownHandler);
      doc.addEventListener('visibilitychange', state.visChangeHandler);
      try { if (P) P.addEventListener('nj:fx-toggle', state.fxSyncHandler); } catch (e) {}
      try { if (typeof window !== 'undefined' && window !== P) window.addEventListener('nj:fx-toggle', state.fxSyncHandler); } catch (e) {}

      playSdAudioCue('stage');

      const rollSdNumber = (key, el, fromVal, toVal, fmtFn, durMs) => {
        if (!el) return;
        const from = Number(fromVal) || 0;
        const to = Number(toVal) || 0;
        const fmt = typeof fmtFn === 'function' ? fmtFn : (v => String(Math.round(v)));
        if (state.rollRafs[key]) {
          sdCaf(state.rollRafs[key]);
          delete state.rollRafs[key];
        }
        if (state.fxOff || sdPrefersReducedMotion() || from === to) {
          el.textContent = fmt(to);
          return;
        }
        const dur = clamp(Number(durMs) || 360, 220, 480);
        const startTs = (P && P.performance && P.performance.now) ? P.performance.now() : performance.now();
        const stepRoll = now => {
          if (state.sessionGen !== _sdSessionGen || _activeNeonSd !== state || !el.isConnected) {
            delete state.rollRafs[key];
            return;
          }
          const p = clamp((now - startTs) / dur, 0, 1);
          const eased = 1 - Math.pow(1 - p, 3);
          el.textContent = fmt(from + (to - from) * eased);
          if (p < 1) {
            state.rollRafs[key] = sdRaf(stepRoll);
          } else {
            el.textContent = fmt(to);
            delete state.rollRafs[key];
          }
        };
        state.rollRafs[key] = sdRaf(stepRoll);
      };

      const sdDoubleRafClass = (el, addClasses, afterAdd) => {
        if (!el) return;
        const list = Array.isArray(addClasses) ? addClasses : [addClasses];
        const gen = state.sessionGen;
        sdRaf(() => {
          if (state.sessionGen !== gen || !el.isConnected) return;
          sdRaf(() => {
            if (state.sessionGen !== gen || !el.isConnected) return;
            list.forEach(c => { if (c) el.classList.add(c); });
            if (typeof afterAdd === 'function') afterAdd();
          });
        });
      };

      const triggerTransientClass = (el, cls, ms) => {
        if (!el || state.fxOff) return;
        const list = Array.isArray(cls) ? cls : [cls];
        list.forEach(c => el.classList.remove(c));
        sdDoubleRafClass(el, list, () => {
          sdTrackTimer(state, () => {
            if (state.sessionGen !== _sdSessionGen || !el.isConnected) return;
            list.forEach(c => el.classList.remove(c));
          }, ms || 420);
        });
      };

      const spawnSdDeltaFlyout = (anchorEl, deltaVal, suffix) => {
        if (!anchorEl || state.fxOff || !deltaVal) return;
        const el = doc.createElement('span');
        const isPos = deltaVal > 0;
        el.className = 'nj-neon-sd-delta ' + (isPos ? 'is-pos' : 'is-neg');
        el.textContent = `${isPos ? '+' : ''}${Math.round(deltaVal)}${suffix || ''}`;
        anchorEl.appendChild(el);
        sdTrackTimer(state, () => {
          if (el.parentNode) el.parentNode.removeChild(el);
        }, 540);
      };

      const showSdToast = (msg) => {
        const text = String(msg || '').trim();
        if (!text) return;
        const toastEl = shell.querySelector('.nj-neon-sd-toast');
        if (!toastEl) return;
        toastEl.textContent = text;
        toastEl.classList.remove('is-show');
        if (state._toastTimer) {
          try { clearTimeout(state._toastTimer); } catch (e) {}
          state.timers.delete(state._toastTimer);
          state._toastTimer = 0;
        }
        sdDoubleRafClass(toastEl, 'is-show', () => {
          state._toastTimer = sdTrackTimer(state, () => {
            if (toastEl.isConnected) toastEl.classList.remove('is-show');
            state._toastTimer = 0;
          }, 2200);
        });
      };

      const showSdStamp = (text, variant) => {
        if (!text || state.fxOff) return;
        const stampEl = shell.querySelector('.nj-neon-sd-stamp');
        if (!stampEl) return;
        stampEl.textContent = text;
        stampEl.classList.remove('is-show', 'is-counter', 'is-icebreak');
        sdDoubleRafClass(stampEl, ['is-show', variant === 'icebreak' ? 'is-icebreak' : 'is-counter'], () => {
          sdTrackTimer(state, () => {
            if (stampEl.isConnected) stampEl.classList.remove('is-show', 'is-counter', 'is-icebreak');
          }, 280);
        });
      };

      const pushFeed = (fan, tag, text, cls) => {
        const item = { fan: fan || '吃瓜', tag: tag || '现场', text, cls: cls || '' };
        state.feed.push(item);
        if (state.feed.length > 6) state.feed.shift();
        const feedEl = shell.querySelector('.nj-neon-sd-feed');
        if (feedEl) {
          const row = doc.createElement('div');
          row.className = 'nj-neon-sd-danmaku ' + (item.cls || '');
          row.innerHTML = `<span class="nj-neon-sd-fan-tag">${esc(item.fan)}</span>` +
            `<span class="nj-neon-sd-danmaku-author">${esc(item.tag)}</span>` +
            `<span class="nj-neon-sd-danmaku-txt">${esc(item.text)}</span>`;
          feedEl.appendChild(row);
          while (feedEl.children.length > 4) feedEl.removeChild(feedEl.firstChild);
          feedEl.scrollTop = feedEl.scrollHeight;
        }
        const tickerTxt = shell.querySelector('.nj-neon-sd-ticker-txt');
        if (tickerTxt) tickerTxt.textContent = `[${item.tag}] ${item.text}`;
      };

      const applyTug = (delta, allyPts, rivalPts) => {
        state.tug = clamp(Math.round(state.tug + delta), 5, 95);
        state.allyScore = Math.max(0, Math.round(state.allyScore + (allyPts || 0)));
        state.rivalScore = Math.max(0, Math.round(state.rivalScore + (rivalPts || 0)));
        if (delta > 0) state.combo = clamp(state.combo + 1, 1, 99);
        else if (delta < 0) state.combo = 1;
      };

      const startSnipeCountdownIfNeeded = () => {
        clearSdSnipeTimer(state);
        if (state.mode !== 'live_pk' || state.step !== 3 || state.settled || state.fxOff) return;
        state.snipeMsLeft = 4500;
        let timerEl = shell.querySelector('.nj-neon-sd-hud-timer');
        let snipeClock = shell.querySelector('.nj-neon-sd-snipe-clock');
        state.snipeInterval = setInterval(() => {
          if (_activeNeonSd !== state || state.settled || state.step !== 3) {
            clearSdSnipeTimer(state);
            return;
          }
          state.snipeMsLeft = Math.max(0, state.snipeMsLeft - 100);
          if (!timerEl || !timerEl.isConnected) timerEl = shell.querySelector('.nj-neon-sd-hud-timer');
          if (!snipeClock || !snipeClock.isConnected) snipeClock = shell.querySelector('.nj-neon-sd-snipe-clock');
          const secText = (state.snipeMsLeft / 1000).toFixed(1) + 's';
          if (timerEl) timerEl.textContent = '偷塔 ' + secText;
          if (snipeClock) snipeClock.textContent = state.snipeMsLeft > 0 ? secText : '压哨!';
          if (state.snipeMsLeft <= 0) {
            clearSdSnipeTimer(state);
          }
        }, 100);
      };

      const pickShowdownMvp = () => {
        if (state.mode === 'idol_clash') {
          let best = state.members[0] || { name: state.allyName, contrib: 0 };
          state.members.forEach(m => {
            if ((m.contrib || 0) > (best.contrib || 0)) best = m;
          });
          return best.name || state.allyName;
        }
        let bestName = state.allyName;
        let bestScore = -1;
        Object.keys(state.pkContrib || {}).forEach(nm => {
          const v = Number(state.pkContrib[nm]) || 0;
          if (v > bestScore) { bestScore = v; bestName = nm; }
        });
        return bestName;
      };

      const finalizeShowdown = () => {
        if (state.settled) return;
        clearSdSnipeTimer(state);
        state.settled = true;
        const won = state.tug >= 50;
        const stakeObj = SD_STAKES.find(s => s.id === state.stakeType) || SD_STAKES[0];
        const mvpName = pickShowdownMvp();
        const official = Boolean(state.isOfficial);
        let summaryText = '';
        let promptText = '';
        let coinGain = 0;
        let repGain = 0;
        let expGain = 0;
        let metaChips = [];
        let mvpRes = { mvpName, fansAdd: 0, bondAdd: 0, statKey: '', summaryLine: '', promptSuffix: '' };

        if (state.mode === 'live_pk') {
          const nextStreak = official ? (won ? clamp(state.pkStreak + 1, 0, 99) : 0) : state.pkStreak;
          const stakeRepMult = stakeObj.id === 'hot_punish' ? 1.5 : 1.0;
          const baseCoins = Math.round(((won ? 260 : 90) + state.tug * 2.5) * state.pkMult);
          const stakeDeltaCoins = stakeObj.id === 'coins' ? (won ? stakeObj.cost : -stakeObj.cost) : 0;
          coinGain = official ? Math.max(0, baseCoins + (won ? stakeDeltaCoins : 0)) : 0;
          const coinCostTotal = official ? (state.rocketSpent + (!won && stakeObj.id === 'coins' ? stakeObj.cost : 0)) : 0;
          repGain = official ? Math.round(((won ? 80 : 24) + (state.tug >= 70 ? 30 : 0)) * state.pkMult * stakeRepMult) : 0;
          expGain = official ? Math.round((won ? 14 : 7) * stakeRepMult) : 0;
          const popSelf = official ? (won ? Math.round(35 + state.tug * 0.6) : 12) : 0;
          const popRival = official ? (state.dirtUsed ? -45 : (won ? -18 : 28)) : 0;
          const trendTag = won
            ? `#${state.allyName}连麦绝杀${state.rivalName}#`
            : `#${state.rivalName}连麦险胜${state.allyName}#`;

          writeNeonStat(s => {
            const nd = ensureNeonPlayNodes(s);
            if (!nd) return false;
            const { nz: n, agency: ag } = nd;
            if (official) {
              safeMarkOfficialSlot(s, 'live_pk');
              if (coinCostTotal > 0) spendPlayerCoins(s, coinCostTotal);
              if (coinGain > 0) addPlayerCoins(s, coinGain);
              const nextRep = clamp(readNeon(n, '当前声望', '主角声望', 0) + repGain, 0, 10000);
              n['当前声望'] = nextRep;
              n['当前段位'] = resolveRepTier(nextRep).cur.name;
              n['当前曝光度'] = clamp(readNeon(n, '当前曝光度', '曝光度', 0) + expGain, 0, 100);
              if (!n['人气变动'] || typeof n['人气变动'] !== 'object') n['人气变动'] = {};
              n['人气变动'][state.allyName] = (Number(un(n['人气变动'][state.allyName], 0)) || 0) + popSelf;
              n['人气变动'][state.rivalName] = (Number(un(n['人气变动'][state.rivalName], 0)) || 0) + popRival;
              if (!Array.isArray(n['热搜词条'])) n['热搜词条'] = [];
              n['热搜词条'] = [trendTag].concat(n['热搜词条'].filter(x => x !== trendTag)).slice(0, 6);
              ag['PK连胜'] = nextStreak;
              if (state.opinionDelta !== 0) {
                if (typeof syncNeonOpinionCrisis === 'function') {
                  syncNeonOpinionCrisis(s, state.opinionDelta);
                } else {
                  const nextOp = clamp(un(ag['舆情'], 0) + state.opinionDelta, 0, 100);
                  ag['舆情'] = nextOp;
                  ag['危机'] = deriveCrisisFromOpinion(nextOp, ag['危机'], false);
                }
              }
              mvpRes = safeApplyMvpGrowth(s, 'live_pk', mvpName, won, stakeObj, true);
              const netCoins = coinGain - coinCostTotal;
              const logLine = `${won ? '胜' : '负'} ${state.tug}:${100 - state.tug} · 打赏${netCoins >= 0 ? '+' : ''}${netCoins}🪙 / 声望+${repGain} / 曝光+${expGain} / MVP:${mvpRes.mvpName}`;
              ag['档案']['上次PK结算'] = logLine;
              if (typeof upsertNeonSlotSummary === 'function') {
                upsertNeonSlotSummary(s, '演出', `连麦PK${won ? '胜' : '负'}vs${state.rivalName}(${state.tug}:${100 - state.tug})|MVP:${mvpRes.mvpName}${stakeObj.id === 'hot_punish' ? '|热搜惩罚局' : ''}`);
              } else {
                syncNeonDeskSummary(s, `连麦PK${won ? '胜' : '负'}vs${state.rivalName}:${netCoins >= 0 ? '+' : ''}${netCoins}币/+${repGain}声望`);
              }
              if (typeof syncNeonPhoneBadge === 'function') syncNeonPhoneBadge(s);
            } else {
              mvpRes = safeApplyMvpGrowth(s, 'live_pk', mvpName, won, stakeObj, false);
            }
            return true;
          });

          metaChips = official
            ? [
                `拉锯 ${state.tug}:${100 - state.tug}`,
                `打赏 +${coinGain}币`,
                `声望 +${repGain}`,
                `MVP ${mvpRes.mvpName}`,
                `连胜 ${nextStreak}`,
                trendTag
              ]
            : [`自由切磋`, `拉锯 ${state.tug}:${100 - state.tug}`, `MVP ${mvpName}`, `0永久收益`];
          summaryText = official
            ? `${won ? '连麦 PK 获胜' : '连麦 PK 惜败'}（${state.tug}:${100 - state.tug}）｜打赏 +${coinGain}币${coinCostTotal ? `（支出 -${coinCostTotal}币）` : ''} · 声望 +${repGain} · 曝光 +${expGain} · MVP「${mvpRes.mvpName}」${mvpRes.fansAdd ? `（粉+${mvpRes.fansAdd}/默契+${mvpRes.bondAdd}）` : ''} · ${trendTag}`
            : `自由切磋完成（${state.tug}:${100 - state.tug}）｜本时段正赛已完成，不发放永久属性与弦币，可一键填入聊天框演绎互动。`;
          const punishLine = (stakeObj.id === 'hot_punish') ? `（本局为热搜惩罚局，${won ? state.rivalName : state.allyName}须当场履约惩罚：${stakeObj.punish}）` : '';
          promptText = `【演艺台/演出余波】我方「${state.allyName}」与「${state.rivalName}」在双屏连麦PK中以 ${state.tug}:${100 - state.tug} ${won ? '绝杀夺胜' : '遗憾惜败'}（热搜：${trendTag}；本场MVP：${mvpRes.mvpName}${state.dirtUsed ? '；期间甩出黑市猛料引爆公屏' : ''}）${punishLine}。前端已落账禁复算，请紧接描绘赛后连麦名场面、双方反应与满屏弹幕余波。`;
        } else {
          const venue = BAND_VENUES[state.venueLv] || BAND_VENUES[0];
          const iceMult = (won && state.icebreakConsumed) ? 1.25 : 1.0;
          const stakeRepMult = stakeObj.id === 'hot_punish' ? 1.5 : 1.0;
          const baseCoins = Math.round(((won ? 320 : 120) * venue.mult + state.tug * 2.8) * iceMult);
          coinGain = official ? Math.max(0, baseCoins + (won && stakeObj.id === 'coins' ? stakeObj.cost : 0)) : 0;
          const coinCostTotal = official ? (!won && stakeObj.id === 'coins' ? stakeObj.cost : 0) : 0;
          repGain = official ? Math.round(((won ? 90 : 26) * (1 + venue.repBonus) + (state.tug >= 70 ? 30 : 0)) * iceMult * stakeRepMult) : 0;
          expGain = official ? Math.round((won ? 13 : 6) * stakeRepMult) : 0;
          const finalRiftDelta = official ? (state.riftDelta + (won ? (state.icebreakConsumed ? -16 : -8) : 9)) : 0;
          const finalSynDelta = official ? (state.synergyDelta + (won ? 5 : 1)) : 0;

          writeNeonStat(s => {
            const nd = ensureNeonPlayNodes(s);
            if (!nd) return false;
            const { nz: n, band: bd } = nd;
            if (official) {
              safeMarkOfficialSlot(s, 'idol_clash');
              if (coinCostTotal > 0) spendPlayerCoins(s, coinCostTotal);
              if (coinGain > 0) addPlayerCoins(s, coinGain);
              const nextRep = clamp(readNeon(n, '当前声望', '主角声望', 0) + repGain, 0, 10000);
              n['当前声望'] = nextRep;
              n['当前段位'] = resolveRepTier(nextRep).cur.name;
              n['当前曝光度'] = clamp(readNeon(n, '当前曝光度', '曝光度', 0) + expGain, 0, 100);
              if (!n['人气变动'] || typeof n['人气变动'] !== 'object') n['人气变动'] = {};
              n['人气变动'][state.rivalName] = (Number(un(n['人气变动'][state.rivalName], 0)) || 0) + (won ? -15 : 24);
              bd['默契'] = clamp(un(bd['默契'], 30) + finalSynDelta, 0, 100);
              bd['裂痕'] = clamp(un(bd['裂痕'], 0) + finalRiftDelta, 0, 100);
              bd['排练度'] = 20;
              bd['状态'] = '空闲';
              if (state.icebreakConsumed || (won && un(bd['破冰蓄势'], false))) {
                bd['破冰蓄势'] = false;
              }
              updateBandIcebreak(bd);
              mvpRes = safeApplyMvpGrowth(s, 'idol_clash', mvpName, won, stakeObj, true);
              const logLine = `${won ? '胜' : '负'} ${state.tug}:${100 - state.tug} · 票房+${coinGain}🪙 / 声望+${repGain} / MVP:${mvpRes.mvpName}`;
              bd['档案']['上次对邦结算'] = logLine;
              if (typeof upsertNeonSlotSummary === 'function') {
                upsertNeonSlotSummary(s, '演出', `对邦${won ? '胜' : '负'}vs${state.rivalName}(${state.tug}:${100 - state.tug})|MVP:${mvpRes.mvpName}${stakeObj.id === 'hot_punish' ? '|热搜惩罚局' : ''}`);
              } else {
                syncNeonDeskSummary(s, `Livehouse对邦${won ? '胜' : '负'}vs${state.rivalName}:+${coinGain}币/+${repGain}声望`);
              }
              if (typeof syncNeonPhoneBadge === 'function') syncNeonPhoneBadge(s);
            } else {
              mvpRes = safeApplyMvpGrowth(s, 'idol_clash', mvpName, won, stakeObj, false);
            }
            return true;
          });

          metaChips = official
            ? [
                `${venue.name}`,
                `灯海 ${state.tug}:${100 - state.tug}`,
                `票房 +${coinGain}币`,
                `声望 +${repGain}`,
                `MVP ${mvpRes.mvpName}`,
                `裂痕 ${finalRiftDelta >= 0 ? '+' : ''}${finalRiftDelta}`
              ]
            : [`自由切磋`, `灯海 ${state.tug}:${100 - state.tug}`, `MVP ${mvpName}`, `0永久收益`];
          summaryText = official
            ? `${won ? 'Livehouse 对邦大胜' : 'Livehouse 对邦落败'}（灯海 ${state.tug}:${100 - state.tug}）｜票房 +${coinGain}币${coinCostTotal ? `（押注 -${coinCostTotal}币）` : ''} · 声望 +${repGain} · 默契 ${finalSynDelta >= 0 ? '+' : ''}${finalSynDelta} · 裂痕 ${finalRiftDelta >= 0 ? '+' : ''}${finalRiftDelta} · MVP「${mvpRes.mvpName}」${state.icebreakConsumed ? ' · 破冰逆转已兑现' : ''}`
            : `自由对邦演练完成（灯海 ${state.tug}:${100 - state.tug}）｜本时段正赛已完成，不发放永久属性与票房，可一键填入聊天框演绎谢幕。`;
          const punishLine = (stakeObj.id === 'hot_punish') ? `（本局为热搜惩罚局，${won ? state.rivalTitle : state.allyName}须当场履约惩罚：${stakeObj.punish}）` : '';
          promptText = `【演艺台/演出余波】我方乐队「${state.allyName}」在 ${venue.name} 与「${state.rivalTitle}」完成四幕同台对邦（第3幕历经「${state.gravityEvent.title}」），最终以灯海声浪 ${state.tug}:${100 - state.tug} ${won ? '燃炸全场夺胜' : '惜败收官'}，本场MVP为「${mvpRes.mvpName}」${state.icebreakConsumed ? '，并兑现了破冰蓄势大逆转' : ''}${punishLine}。前端已落账禁复算，请描绘谢幕返场、成员后台互动与情绪余韵。`;
        }

        state.settlement = { won, summaryText, promptText, metaChips, mvpName: mvpRes.mvpName || mvpName };
        renderShell();
        if (typeof state.onDone === 'function' && !state.doneFired) {
          state.doneFired = true;
          try { state.onDone(state.settlement); } catch (e) {}
        }
      };

      const commitTurnFeedback = (prevSnap, turnRes, needFullRender, stampVariant) => {
        if (needFullRender) {
          renderShell();
        } else {
          patchStageInPlace(prevSnap, turnRes);
        }
        const heroEl = shell.querySelector('.nj-neon-sd-hero');
        const vsEl = shell.querySelector('.nj-neon-sd-vs, .nj-neon-sd-clash-vs');
        const comboEl = shell.querySelector('.nj-neon-sd-combo');
        const scFoilEl = shell.querySelector('.nj-neon-sd-sc-foil');
        const isPos = (turnRes.tugDelta || 0) >= 0;
        triggerTransientClass(heroEl, isPos ? 'surge-left' : 'surge-right', 520);
        triggerTransientClass(vsEl, 'is-hit', 300);
        if (isPos && comboEl) triggerTransientClass(comboEl, 'is-pop', 340);
        triggerTransientClass(scFoilEl, isPos ? 'flash-left' : 'flash-right', 560);
        const anchor = shell.querySelector('.nj-neon-sd-pk-left .nj-neon-sd-pct, .nj-neon-sd-film-code');
        spawnSdDeltaFlyout(anchor, turnRes.tugDelta, '%');
        if (turnRes.toastTxt) showSdToast(turnRes.toastTxt);
        if (turnRes.stampTxt) showSdStamp(turnRes.stampTxt, stampVariant || (turnRes.countered ? 'counter' : ''));
      };

      const handlePkAction = act => {
        if (state.settled || state.fxPlaying) return;
        const now = Date.now();
        if (now < state.actionLockUntil) return;
        state.actionLockUntil = now + 180;
        playSdAudioCue('click');

        const prevSnap = { tug: state.tug, allyScore: state.allyScore, rivalScore: state.rivalScore, resonance: state.resonance, step: state.step };
        state.matchStarted = true;
        state.shockRival = false;
        let baseSwing = 10;
        let beatCost = 0;
        let extraOpinion = 0;
        let actorContribName = state.allyName;
        let feedFan = '耀粉';
        let feedTag = '才艺清唱';
        let feedCls = 'is-cyan';
        let feedBody = '';

        if (act === 'sing') {
          baseSwing = 10 + (state.exposure >= 50 ? 2 : 0);
          feedFan = '耀粉'; feedTag = '才艺清唱'; feedCls = 'is-cyan';
          feedBody = `「${state.allyName}」开麦清唱副歌稳住音准，弹幕刷满灯牌！`;
        } else if (act === 'provoke') {
          baseSwing = 13 + (state.step === 2 ? 2 : 0);
          extraOpinion = 4;
          feedFan = '吃瓜'; feedTag = '整活挑衅'; feedCls = 'is-hot';
          feedBody = `「${state.allyName}」当麦整活互呛火药味拉满！`;
        } else if (act === 'boost') {
          if (state.boostUsed) return;
          if (!state.signed.length && state.coinsNow < 200) {
            showSdToast('弦币不足 200，无法自费刷火箭');
            return;
          }
          state.boostUsed = true;
          beatCost = state.beat >= 1 ? 1 : 0;
          if (state.signed.length) {
            const guest = state.signed[0];
            actorContribName = guest;
            baseSwing = 15;
            feedFan = 'K/DA'; feedTag = '艺人空降'; feedCls = 'is-gold';
            feedBody = `签约艺人「${guest}」空降连麦连刷星穹火箭助阵！`;
          } else {
            state.coinsNow -= 200;
            state.rocketSpent += 200;
            baseSwing = 14;
            feedFan = '榜一大哥'; feedTag = '全息火箭'; feedCls = 'is-gold';
            feedBody = `自费 200 弦币刷出全息火箭横幅压场！`;
          }
        } else if (act === 'dirt') {
          if (!state.dirtItem || state.dirtUsed) return;
          state.dirtUsed = true;
          extraOpinion = 12;
          baseSwing = 18;
          feedFan = '暗网'; feedTag = '黑料核弹'; feedCls = 'is-hot';
          feedBody = `当麦甩出「${state.dirtItem}」！公屏词条瞬间爆搜！`;
        } else if (act === 'snipe') {
          clearSdSnipeTimer(state);
          const goldWindow = (!state.fxOff && state.snipeMsLeft > 0 && state.snipeMsLeft <= 3000);
          beatCost = state.beat >= 1 ? 1 : 0;
          baseSwing = 16 + (goldWindow ? 4 : 0) + (beatCost ? 3 : 0);
          feedFan = '榜一大哥'; feedTag = '偷塔绝杀'; feedCls = 'is-gold';
          feedBody = `${goldWindow ? '黄金 3 秒压哨偷塔！' : '终局偷塔冲锋！'}全息火箭合击压哨！`;
        } else if (act === 'steady') {
          baseSwing = 0;
          feedFan = '控场'; feedTag = '紧急稳场'; feedCls = 'is-cyan';
          feedBody = `「${state.allyName}」0 气势冷静稳盘控场，死死压住对手反扑！`;
        } else {
          return;
        }

        const turnRes = safeCalcTurn({
          mode: 'live_pk',
          actKey: act,
          baseSwing,
          intent: state.intent,
          beat: state.beat,
          lastAct: state.lastAct,
          profile: state.activeProfile,
          isBandSolo: false,
          batonPass: false,
          stakeType: state.stakeType
        });

        state.beat = clamp(state.beat - beatCost + (Number(turnRes.beatDelta) || 0) + (act === 'sing' ? 1 : 0), 0, state.maxBeat);
        state.opinionDelta += extraOpinion + (Number(turnRes.riskDelta) || 0);
        if (turnRes.countered || act === 'dirt' || act === 'snipe') state.shockRival = true;
        const allyPts = Math.max(120, Math.round(520 + Math.max(0, turnRes.tugDelta) * 58));
        const rivalPts = Math.max(100, Math.round(320 + Math.max(0, turnRes.rivalBacklash || 0) * 45));
        applyTug(turnRes.tugDelta, allyPts, rivalPts);
        state.pkContrib[actorContribName] = (Number(state.pkContrib[actorContribName]) || 0) + Math.max(4, (turnRes.tugDelta || 0) + (turnRes.countered ? 12 : 4));
        state.lastAct = act;
        state.giftBanner = (state.intent && state.intent.nextHint)
          ? state.intent.nextHint
          : (turnRes.countered ? `COUNTER! 破势反打命中 · 对手节奏被打断` : `${feedTag}结算 · ${turnRes.logLine}`);
        state.scAmount = `${turnRes.tugDelta >= 0 ? '+' : ''}${turnRes.tugDelta}% 拉锯`;
        pushFeed(feedFan, feedTag, `${feedBody} ${turnRes.logLine}`, turnRes.countered ? 'is-gold' : feedCls);

        let pkStageFxId = 'pk_sc_barrage';
        if (turnRes.countered) pkStageFxId = 'pk_counter_clash';
        else if (act === 'snipe' || (act === 'steady' && state.step === 3)) pkStageFxId = 'pk_snipe_countdown';
        else if (act === 'boost') pkStageFxId = 'pk_rocket_airdrop';
        else if (act === 'dirt' || act === 'provoke') pkStageFxId = 'pk_dirt_nuke';
        triggerNeonStageFx(shell, state, pkStageFxId, {
          splitPct: state.tug,
          label: feedTag,
          subText: turnRes.stampTxt || turnRes.toastTxt || ''
        });

        if (state.step >= state.maxStep || act === 'snipe') {
          commitTurnFeedback(prevSnap, turnRes, false, turnRes.countered ? 'counter' : '');
          playNeonShowdownFx(state, 'elysium_neon_pk_burst', finalizeShowdown);
          return;
        }

        state.step += 1;
        state.intent = safeRollIntent('live_pk', state.step, state);
        const enteringStep3 = state.step === 3;
        commitTurnFeedback(prevSnap, turnRes, enteringStep3, turnRes.countered ? 'counter' : '');
        if (enteringStep3) {
          startSnipeCountdownIfNeeded();
          if (pkStageFxId !== 'pk_snipe_countdown') {
            triggerNeonStageFx(shell, state, 'pk_snipe_countdown', { splitPct: state.tug, label: '最后30秒偷塔' });
          }
        }
      };

      const applyMemberSpotlight = (triggerSoloBonus, actKey) => {
        const idx = clamp(state.selectedMemberIdx, 0, state.members.length - 1);
        const mem = state.members[idx];
        if (!mem) return { name: state.allyName, role: '主唱', jealousTriggered: false, batonPass: false };
        const isOnePersonBand = state.members.length <= 1;
        const sameAsLast = !isOnePersonBand && state.lastSoloIdx === idx && state.lastSoloIdx >= 0;
        const switchedMember = !isOnePersonBand && state.lastSoloIdx >= 0 && state.lastSoloIdx !== idx;
        const switchedStyle = isOnePersonBand && Boolean(state.lastStyleAct && actKey && state.lastStyleAct !== actKey);
        const batonPass = switchedMember || switchedStyle;
        state.lastSoloIdx = idx;
        if (actKey) state.lastStyleAct = actKey;
        mem.soloCount += 1;
        if (triggerSoloBonus && sameAsLast) {
          state.riftDelta += 7;
          state.members.forEach((m, i) => { if (i !== idx) m.jealous = true; });
          return { name: mem.name, role: mem.role, jealousTriggered: true, batonPass: false };
        }
        if (batonPass || triggerSoloBonus) {
          state.synergyDelta += batonPass ? 4 : 2;
          state.members.forEach(m => { m.jealous = false; });
        }
        return { name: mem.name, role: mem.role, jealousTriggered: false, batonPass };
      };

      const handleClashAction = act => {
        if (state.settled || state.fxPlaying) return;
        const now = Date.now();
        if (now < state.actionLockUntil) return;
        state.actionLockUntil = now + 180;
        playSdAudioCue('click');

        const prevSnap = { tug: state.tug, allyScore: state.allyScore, rivalScore: state.rivalScore, resonance: state.resonance, step: state.step };
        state.matchStarted = true;
        state.shockRival = false;
        const curSyn = clamp(state.synergy + state.synergyDelta, 0, 100);
        const curRift = clamp(state.rift + state.riftDelta, 0, 100);
        const selMem = state.members[clamp(state.selectedMemberIdx, 0, state.members.length - 1)] || { name: state.allyName, role: '主唱' };
        const prevSoloIdx = state.lastSoloIdx >= 0 ? state.lastSoloIdx : state.selectedMemberIdx;
        state.activeProfile = safeResolveProfile(state.sdSnapshot, selMem.name, selMem.role);
        const isGildedAct = Boolean(state.activeProfile && state.activeProfile.gildedActKey && state.activeProfile.gildedActKey === act);

        let baseSwing = 10;
        let beatCost = 0;
        let spot = { name: selMem.name, role: selMem.role, jealousTriggered: false, batonPass: false };
        let feedTag = selMem.name;
        let feedFan = '演出';
        let feedCls = 'is-cyan';
        let feedBody = '';
        let stampVariant = 'counter';

        if (act === 'rock') {
          spot = applyMemberSpotlight(true, act);
          baseSwing = 11 + Math.round(state.rehearsal * 0.05);
          feedFan = '燃场'; feedCls = spot.jealousTriggered ? 'is-hot' : 'is-cyan';
          feedBody = spot.jealousTriggered
            ? `「${spot.name}」连霸 C 位重鼓压场（裂痕 +7）！`
            : `「${spot.name}」领衔重鼓失真压场${spot.batonPass ? '（BATON PASS 接力 +1 气势）' : ''}！`;
        } else if (act === 'ballad') {
          spot = applyMemberSpotlight(false, act);
          baseSwing = 9 + Math.round(curSyn * 0.05);
          state.riftDelta -= 4;
          feedFan = '共鸣'; feedCls = 'is-cyan';
          feedBody = `「${spot.name}」领唱副歌和声咬合（裂痕 -4）${spot.batonPass ? '· BATON PASS 接力' : ''}！`;
        } else if (act === 'ensemble') {
          spot = applyMemberSpotlight(false, act);
          state.members.forEach(m => { m.jealous = false; });
          baseSwing = 10 + Math.round(curSyn * 0.05);
          state.riftDelta -= 6;
          state.synergyDelta += 4;
          feedFan = '合奏'; feedTag = '全员'; feedCls = 'is-gold';
          feedBody = `以「${spot.name}」为轴全员轮转合奏稳住裂痕（裂痕 -6 / 默契 +4）！`;
        } else if (act === 'icebreak_charge') {
          if (state.beat < 1) {
            showSdToast('气势不足 1 格，先用稳招或接力攒气势');
            return;
          }
          beatCost = 1;
          spot = applyMemberSpotlight(true, act);
          baseSwing = 13 + (state.icebreakReady ? 3 : 0);
          feedFan = '蓄势'; feedCls = 'is-gold';
          feedBody = `「${spot.name}」消耗 1 气势引爆安可前奏蓄势！`;
        } else if (act === 'crisis_force') {
          baseSwing = 12;
          state.riftDelta += 10;
          feedFan = '硬顶'; feedTag = '危机'; feedCls = 'is-hot';
          feedBody = `无视故障硬顶节拍强冲（裂痕 +10）！`;
        } else if (act === 'crisis_harmony') {
          spot = applyMemberSpotlight(false, act);
          baseSwing = 10 + Math.round(curSyn * 0.05);
          state.riftDelta -= 6;
          state.synergyDelta += 4;
          state.members.forEach(m => { m.jealous = false; });
          feedFan = '救场'; feedTag = '和声'; feedCls = 'is-gold';
          feedBody = `全员秒级眼神补位和声化解故障（裂痕 -6 / 默契 +4）！`;
        } else if (act === 'crisis_rift') {
          if (state.beat >= 2) beatCost = 2;
          baseSwing = 14 + (curRift >= 40 ? 3 : 0) + (beatCost >= 2 ? 4 : 0);
          state.riftDelta -= 3;
          state.shockRival = true;
          feedFan = '破冰'; feedTag = '对撞'; feedCls = 'is-hot';
          feedBody = `将台下压抑化作嘶吼对撞${beatCost >= 2 ? '（2气势无伤反杀）' : ''}！`;
          stampVariant = 'icebreak';
        } else if (act === 'crisis_icebreak') {
          if (!state.icebreakReady) return;
          state.icebreakConsumed = true;
          state.icebreakReady = false;
          state.shockRival = true;
          state.riftDelta -= 14;
          state.synergyDelta += 8;
          state.resonance = 100;
          state.members.forEach(m => { m.jealous = false; });
          baseSwing = 20;
          feedFan = '破冰蓄势'; feedTag = '逆转'; feedCls = 'is-gold';
          feedBody = `兑现【破冰蓄势】全员视线重逢合奏，共鸣拉满 100%！`;
          stampVariant = 'icebreak';
        } else if (act === 'steady') {
          baseSwing = 0;
          feedFan = '稳场'; feedTag = '危机'; feedCls = 'is-cyan';
          feedBody = `0 气势紧急稳住监听节拍，硬扛暗扰反扑并回 1 气势！`;
        } else if (act === 'encore_finale' || act === 'encore_chorus') {
          const isMax = state.resonance >= 80 || act === 'encore_finale';
          if (act === 'encore_finale' && state.beat >= 1) beatCost = 1;
          baseSwing = (isMax ? 16 : 11) + (beatCost ? 3 : 0);
          state.shockRival = isMax;
          feedFan = '安可'; feedTag = '终幕'; feedCls = 'is-gold';
          feedBody = `【安可狂潮】全场应援灯海齐声合唱终曲！`;
          stampVariant = 'icebreak';
        } else {
          return;
        }

        const turnRes = safeCalcTurn({
          mode: 'idol_clash',
          actKey: act,
          baseSwing,
          intent: state.intent,
          beat: state.beat,
          lastAct: state.lastAct,
          profile: state.activeProfile,
          isBandSolo: state.members.length <= 1,
          batonPass: spot.batonPass,
          stakeType: state.stakeType
        });

        if (act === 'crisis_icebreak') {
          turnRes.stampTxt = 'ICEBREAK // 破冰共鸣';
          turnRes.encoreDelta = 100;
        }
        state.beat = clamp(state.beat - beatCost + (Number(turnRes.beatDelta) || 0) + (act === 'ballad' || act === 'ensemble' ? 1 : 0), 0, state.maxBeat);
        state.riftDelta += Number(turnRes.riftDelta) || 0;
        state.resonance = clamp(state.resonance + (Number(turnRes.encoreDelta) || 20), 0, 100);
        if (turnRes.countered) state.shockRival = true;
        const allyPts = Math.max(140, Math.round(540 + Math.max(0, turnRes.tugDelta) * 56));
        const rivalPts = Math.max(100, Math.round(340 + Math.max(0, turnRes.rivalBacklash || 0) * 44));
        applyTug(turnRes.tugDelta, allyPts, rivalPts);
        if (selMem && typeof selMem === 'object') {
          selMem.contrib = (Number(selMem.contrib) || 0) + Math.max(4, (turnRes.tugDelta || 0) + (turnRes.countered ? 12 : 4));
        }
        state.lastAct = act;
        pushFeed(feedFan, feedTag, `${feedBody} ${turnRes.logLine}`, turnRes.countered ? 'is-gold' : feedCls);

        const curSeatIdx = clamp(state.selectedMemberIdx, 0, Math.max(0, state.members.length - 1));
        let bandFxId = 'band_light_sea';
        const bandFxOpts = { toIdx: curSeatIdx, splitPct: state.tug, label: feedTag, subText: turnRes.stampTxt || turnRes.toastTxt || '' };
        if (act === 'crisis_icebreak' || act === 'icebreak_charge' || act === 'encore_finale' || act === 'encore_chorus') {
          bandFxId = 'band_icebreak_encore';
        } else if (isGildedAct) {
          bandFxId = 'band_guitar_shred';
        } else if (spot.jealousTriggered || act === 'crisis_force' || act === 'crisis_rift' || (Number(turnRes.riftDelta) || 0) > 0) {
          bandFxId = 'band_gravity_glitch';
        } else if (spot.batonPass) {
          bandFxId = 'band_solo_spotlight';
          bandFxOpts.fromIdx = prevSoloIdx;
        }
        triggerNeonStageFx(shell, state, bandFxId, bandFxOpts);

        if (state.step >= state.maxStep || act === 'encore_finale' || act === 'encore_chorus') {
          commitTurnFeedback(prevSnap, turnRes, false, stampVariant);
          playNeonShowdownFx(state, 'elysium_idol_encore', finalizeShowdown);
          return;
        }

        state.step += 1;
        state.intent = safeRollIntent('idol_clash', state.step, state);
        const needPhaseRedraw = state.step === 3 || state.step === 4;
        commitTurnFeedback(prevSnap, turnRes, needPhaseRedraw, stampVariant);
        if (state.step === 3 && bandFxId !== 'band_gravity_glitch') {
          triggerNeonStageFx(shell, state, 'band_gravity_glitch', {
            toIdx: curSeatIdx,
            splitPct: state.tug,
            label: (state.gravityEvent && state.gravityEvent.title) || '重力场突发'
          });
        }
      };

      const buildIntentHtml = () => {
        if (!state.intent || !state.intent.label) {
          state.intent = safeRollIntent(state.mode, state.step, state);
        }
        const it = state.intent || {};
        const wisReveal = Boolean(state.activeProfile && state.activeProfile.bonus && state.activeProfile.bonus.wisReveal);
        const dangerCls = it.isHighDanger ? ' is-danger' : '';
        const threatHtml = wisReveal && it.threatTxt ? `<em>${esc(it.threatTxt)}</em>` : '';
        return `<div class="nj-neon-sd-intent${dangerCls}" data-sd-intent-slot="1" title="对手本拍意图（看穿并克制可触发 COUNTER! 破势反打）">` +
          `<span>${esc(it.icon || '⚡')} 意图·${esc(it.label || '冲榜硬拼')}</span>${threatHtml}` +
        `</div>`;
      };

      const buildBeatHtml = () => {
        let pips = '';
        for (let i = 0; i < state.maxBeat; i++) {
          pips += `<span class="nj-neon-sd-beat-pip${i < state.beat ? ' is-on' : ''}"></span>`;
        }
        return `<div class="nj-neon-sd-beat-bar" title="气势点（0~3 格）：稳招/反制/接力回气势，爆发与反偷塔耗气势">` +
          `<span>气势</span>${pips}<b>${state.beat}/${state.maxBeat}</b>` +
        `</div>`;
      };

      const buildStakesHtml = () => {
        const curStake = SD_STAKES.find(s => s.id === state.stakeType) || SD_STAKES[0];
        if (!state.isOfficial) {
          return `<div class="nj-neon-sd-stakes"><span class="nj-neon-sd-stake-chip is-active">自由切磋·0收益</span></div>`;
        }
        if (state.matchStarted || state.settled) {
          return `<div class="nj-neon-sd-stakes"><span class="nj-neon-sd-stake-chip is-active">赌约:${esc(curStake.short)}</span></div>`;
        }
        return `<div class="nj-neon-sd-stakes">` + SD_STAKES.map(st => {
          const disabled = st.id === 'coins' && state.coinsNow < st.cost;
          const active = state.stakeType === st.id;
          return `<button type="button" class="nj-neon-sd-stake-chip${active ? ' is-active' : ''}${disabled ? ' is-disabled' : ''}" data-sd-stake="${esc(st.id)}"${disabled ? ' disabled' : ''} title="${esc(st.label)}">${esc(st.short)}</button>`;
        }).join('') + `</div>`;
      };

      const buildActionBtnHtml = (cfgBtn) => {
        const it = state.intent || {};
        const wisReveal = Boolean(state.activeProfile && state.activeProfile.bonus && state.activeProfile.bonus.wisReveal);
        const isCounter = wisReveal && Array.isArray(it.counterKeys) && it.counterKeys.indexOf(cfgBtn.act) >= 0;
        const isGilded = Boolean(state.activeProfile && state.activeProfile.gildedActKey && state.activeProfile.gildedActKey === cfgBtn.act);
        const title = isGilded && state.activeProfile.gildedTitle ? state.activeProfile.gildedTitle : cfgBtn.title;
        const meta = isGilded && state.activeProfile.gildedSub
          ? state.activeProfile.gildedSub
          : (isCounter ? `✦克制×1.45｜${cfgBtn.meta}` : cfgBtn.meta);
        const clsList = ['nj-neon-sd-btn'];
        if (cfgBtn.cls) clsList.push(cfgBtn.cls);
        if (isCounter) clsList.push('is-counter-lit');
        if (isGilded) clsList.push('is-gilded');
        return `<button type="button" class="${clsList.join(' ')}" data-sd-act="${esc(cfgBtn.act)}"${cfgBtn.disabled ? ' disabled' : ''}>` +
          `<span class="nj-neon-sd-btn-in"><strong>${esc(title)}</strong><span class="nj-neon-sd-btn-meta">${esc(meta)}</span></span>` +
        `</button>`;
      };

      const buildPkActionBtnsHtml = () => {
        const boostDisabled = state.boostUsed || (!state.signed.length && state.coinsNow < 200);
        const boostTitle = state.signed.length ? `艺人空降·${state.signed[0].slice(0, 5)}` : '全息火箭助阵';
        const boostMeta = state.boostUsed
          ? '本场已用'
          : (state.signed.length ? '签约免费｜高拉票' : `-200币｜余${state.coinsNow}`);
        const dirtDisabled = !state.dirtItem || state.dirtUsed;
        const dirtMeta = state.dirtUsed ? '已引爆' : (state.dirtItem ? '黑料×1｜风险+12' : '无黑料');
        const needSteadyGuard = state.step === 3 && state.beat <= 0 && (boostDisabled && dirtDisabled);
        const btns = [
          { act: 'sing', title: '才艺清唱控场', meta: '0耗·气势+1｜稳拉票', cls: '', disabled: false },
          { act: 'provoke', title: '整活挑衅拉火药', meta: '舆情+4｜克带节奏', cls: 'is-risk', disabled: false },
          { act: 'boost', title: boostTitle, meta: boostMeta, cls: 'is-gold', disabled: boostDisabled },
          needSteadyGuard
            ? { act: 'steady', title: '紧急稳场防偷塔', meta: '0气势保底｜反噬压至-5', cls: '', disabled: false }
            : (state.step === 3 && dirtDisabled
              ? { act: 'steady', title: '紧急稳场防偷塔', meta: '0气势保底｜气势+1', cls: '', disabled: false }
              : { act: 'dirt', title: '黑料核弹绝杀', meta: dirtMeta, cls: 'is-risk', disabled: dirtDisabled })
        ];
        return `<div class="nj-neon-sd-actions">${btns.map(buildActionBtnHtml).join('')}</div>`;
      };

      const buildClashActionBtnsHtml = () => {
        const curSyn = clamp(state.synergy + state.synergyDelta, 0, 100);
        const selMem = state.members[clamp(state.selectedMemberIdx, 0, state.members.length - 1)] || { name: state.allyName };
        if (state.step === 3) {
          const fourthBtn = state.icebreakReady
            ? { act: 'crisis_icebreak', title: '✦ 破冰蓄势·逆转', meta: '共鸣100%｜裂痕-14', cls: 'is-icebreak', disabled: false }
            : { act: 'steady', title: '紧急稳场保节拍', meta: '0气势保底｜反噬压至-5', cls: '', disabled: false };
          const btns = [
            { act: 'crisis_force', title: '硬顶强拉节奏', meta: '保声浪｜裂痕+10', cls: 'is-risk', disabled: false },
            { act: 'crisis_harmony', title: '全员和声救场', meta: '裂痕-6｜默契+4', cls: '', disabled: false },
            { act: 'crisis_rift', title: '撕开矛盾破冰', meta: state.beat >= 2 ? '耗2气势无伤反杀' : '共鸣+36%｜强反冲', cls: 'is-risk', disabled: false },
            fourthBtn
          ];
          return `<div class="nj-neon-sd-actions is-crisis">${btns.map(buildActionBtnHtml).join('')}</div>`;
        }
        if (state.step === 4) {
          const btns = [
            { act: 'encore_finale', title: '安可终曲·全场爆发', meta: `共鸣${state.resonance}%｜耗1气势`, cls: 'is-ult', disabled: false },
            { act: 'encore_chorus', title: '灯海大合唱收尾', meta: '稳态收官｜票根结算', cls: '', disabled: false },
            { act: 'ballad', title: '副歌和声拉锯', meta: `默契${curSyn}｜稳拉票`, cls: '', disabled: false },
            { act: 'steady', title: '稳守终幕收束', meta: '0耗保底｜降反噬', cls: '', disabled: false }
          ];
          return `<div class="nj-neon-sd-actions is-finale">${btns.map(buildActionBtnHtml).join('')}</div>`;
        }
        const oneManTip = state.members.length <= 1 ? '切曲风接力+1气势' : `C位:${selMem.name.slice(0, 4)}`;
        const btns = [
          { act: 'rock', title: '燃场摇滚压声浪', meta: `排练${state.rehearsal}｜${oneManTip}`, cls: '', disabled: false },
          { act: 'ballad', title: '抒情共鸣稳心境', meta: `气势+1｜裂痕-4`, cls: '', disabled: false },
          { act: 'ensemble', title: '全员合奏稳裂痕', meta: `气势+1｜默契+4`, cls: '', disabled: false },
          { act: 'icebreak_charge', title: '破冰蓄势·爆发', meta: state.beat >= 1 ? '耗1气势｜高能充能' : '需1气势', cls: 'is-gold', disabled: state.beat < 1 }
        ];
        return `<div class="nj-neon-sd-actions">${btns.map(buildActionBtnHtml).join('')}</div>`;
      };

      const patchStageInPlace = (prevSnap, turnRes) => {
        const moods = computeMoodPair(state.tug, state.shockRival);
        const curSyn = clamp(state.synergy + state.synergyDelta, 0, 100);
        const curRift = clamp(state.rift + state.riftDelta, 0, 100);
        const splitPct = clamp(state.tug, 5, 95);

        // 1. 更新拉锯 --split 与 rAF 数字滚动
        const pkStage = shell.querySelector('.nj-neon-sd-pk-stage');
        if (pkStage) pkStage.style.setProperty('--split', splitPct + '%');
        const leftPctEl = shell.querySelector('.nj-neon-sd-pk-left .nj-neon-sd-pct');
        const rightPctEl = shell.querySelector('.nj-neon-sd-pk-right .nj-neon-sd-pct');
        rollSdNumber('tugL', leftPctEl, prevSnap.tug, state.tug, v => Math.round(v) + '%', 360);
        rollSdNumber('tugR', rightPctEl, 100 - prevSnap.tug, 100 - state.tug, v => Math.round(v) + '%', 360);

        const leftNameEl = shell.querySelector('.nj-neon-sd-pk-left .nj-neon-sd-side-name');
        const rightNameEl = shell.querySelector('.nj-neon-sd-pk-right .nj-neon-sd-side-name');
        rollSdNumber('scoreL', leftNameEl, prevSnap.allyScore, state.allyScore, v => `${state.allyName} · ${Math.round(v).toLocaleString()}票`, 420);
        rollSdNumber('scoreR', rightNameEl, prevSnap.rivalScore, state.rivalScore, v => `${state.rivalName} · ${Math.round(v).toLocaleString()}票`, 420);

        const comboEl = shell.querySelector('.nj-neon-sd-combo');
        if (comboEl) comboEl.textContent = `COMBO ×${state.combo}`;

        // 2. 更新 SC 金箔条、HUD、气势灯、赌注收折、意图贴纸
        const scTxt = shell.querySelector('.nj-neon-sd-sc-txt');
        const scAmt = shell.querySelector('.nj-neon-sd-sc-amt');
        if (scTxt) scTxt.textContent = state.giftBanner;
        if (scAmt) scAmt.textContent = state.scAmount;
        const hudCoins = shell.querySelector('.nj-neon-sd-hud-coins');
        if (hudCoins) hudCoins.textContent = `弦币 ${state.coinsNow}`;
        const hudTimer = shell.querySelector('.nj-neon-sd-hud-timer');
        if (hudTimer && state.mode === 'live_pk') {
          hudTimer.textContent = state.step === 3 && !state.settled
            ? (state.fxOff ? '终局偷塔' : ('偷塔 ' + (state.snipeMsLeft / 1000).toFixed(1) + 's'))
            : (`第 ${state.step}/3 拍`);
        }
        const beatSlot = shell.querySelector('[data-sd-beat-slot]');
        if (beatSlot) beatSlot.innerHTML = buildBeatHtml();
        const stakeSlot = shell.querySelector('[data-sd-stakes-slot]');
        if (stakeSlot) stakeSlot.innerHTML = buildStakesHtml();
        const intentSlot = shell.querySelector('[data-sd-intent-slot]');
        if (intentSlot) intentSlot.outerHTML = buildIntentHtml();

        // 3. 更新步骤尺
        shell.querySelectorAll('.nj-neon-sd-ruler .nj-neon-sd-step').forEach((el, idx) => {
          const stId = idx + 1;
          el.classList.toggle('is-done', state.settled || stId < state.step);
          el.classList.toggle('is-active', !state.settled && stId === state.step);
        });

        // 4. 对邦专属局部刷新（共鸣槽/波形/胶片状态/宿敌百分比）
        if (state.mode === 'idol_clash') {
          const encoreLbl = shell.querySelector('.nj-neon-sd-encore-lbl');
          rollSdNumber('encore', encoreLbl, prevSnap.resonance, state.resonance, v => `安可共鸣 ${Math.round(v)}%`, 380);
          const litCells = Math.round(state.resonance / 10);
          shell.querySelectorAll('.nj-neon-sd-encore-cell').forEach((c, i) => {
            c.classList.toggle('is-lit', i < litCells);
          });
          const rivalTag = shell.querySelector('.nj-neon-sd-rival-tag');
          if (rivalTag) rivalTag.textContent = `RIVAL // ${100 - state.tug}%`;
          const filmCode = shell.querySelector('.nj-neon-sd-film-code');
          if (filmCode) {
            filmCode.innerHTML = `<span>${esc(state.allyName)} ${state.tug}% (${state.allyScore}) VS ${state.rivalScore} (${100 - state.tug}%)</span>` +
              `<span>排练${state.rehearsal}｜默契${curSyn}｜裂痕${curRift}</span>`;
          }
          shell.querySelectorAll('.nj-neon-sd-strip').forEach((strip, idx) => {
            const m = state.members[idx];
            if (!m) return;
            const isSolo = idx === state.selectedMemberIdx;
            const showRiftWarn = m.jealous || (curRift >= 30 && !isSolo && idx === state.members.length - 1);
            strip.classList.toggle('is-solo', isSolo);
            strip.classList.toggle('has-rift', showRiftWarn);
            const topTag = strip.querySelector('.nj-neon-sd-strip-top');
            if (topTag) topTag.textContent = isSolo ? 'SELECTED VOCALIST' : 'SUPPORT';
            let soloTag = strip.querySelector('.nj-neon-sd-solo-tag');
            if (isSolo) {
              if (!soloTag) {
                soloTag = doc.createElement('span');
                soloTag.className = 'nj-neon-sd-solo-tag';
                soloTag.textContent = '★ SOLO // C-POS';
                const footEl = strip.querySelector('.nj-neon-sd-strip-foot');
                if (footEl) strip.insertBefore(soloTag, footEl);
                else strip.appendChild(soloTag);
              }
            } else if (soloTag) {
              soloTag.remove();
            }
            const pWrap = strip.querySelector('.nj-neon-sd-portrait');
            const memMood = showRiftWarn ? '生气' : (isSolo || state.tug >= 60 ? '得意' : '微笑');
            preloadSdPortraitSlot(pWrap, m.name, memMood, state.sessionGen);
          });
        } else {
          preloadSdPortraitSlot(shell.querySelector('[data-sd-pslot="ally"]'), state.allyPortraitName, moods.ally, state.sessionGen);
        }
        preloadSdPortraitSlot(shell.querySelector('[data-sd-pslot="rival"]'), state.rivalName, moods.rival, state.sessionGen);

        // 5. 仅刷新底部 4 钮区域（保留主舞台 DOM 零重绘）
        const actSlot = shell.querySelector('[data-sd-actions-slot]');
        if (actSlot && !state.settled) {
          actSlot.innerHTML = state.mode === 'live_pk' ? buildPkActionBtnsHtml() : buildClashActionBtnsHtml();
        }
      };

      const renderShell = () => {
        state.isLight = detectSdLightTheme();
        const themeVal = state.isLight ? 'light' : 'dark';
        mask.classList.toggle('nj-neon-light', state.isLight);
        mask.setAttribute('data-theme', themeVal);
        shell.classList.toggle('nj-neon-light', state.isLight);
        shell.setAttribute('data-theme', themeVal);
        const moods = computeMoodPair(state.tug, state.shockRival);
        const curSyn = clamp(state.synergy + state.synergyDelta, 0, 100);
        const curRift = clamp(state.rift + state.riftDelta, 0, 100);
        const fxLabel = state.fxOff ? 'FX: OFF' : 'FX: ON';
        const splitPct = clamp(state.tug, 5, 95);

        if (state.mode === 'live_pk') {
          const rulerHtml = SD_PK_STEPS.map(st => {
            const cls = state.settled || st.id < state.step ? 'is-done' : (st.id === state.step ? 'is-active' : '');
            return `<div class="nj-neon-sd-step ${cls}">${esc(st.title)}</div>`;
          }).join('');

          const feedHtml = state.feed.slice(-4).map(it =>
            `<div class="nj-neon-sd-danmaku ${it.cls || ''}">` +
              `<span class="nj-neon-sd-fan-tag">${esc(it.fan)}</span>` +
              `<span class="nj-neon-sd-danmaku-author">${esc(it.tag)}</span>` +
              `<span class="nj-neon-sd-danmaku-txt">${esc(it.text)}</span>` +
            `</div>`
          ).join('');

          let bottomHtml = '';
          if (state.settled && state.settlement) {
            const chipsHtml = (state.settlement.metaChips || []).map(c => `<span class="nj-neon-sd-res-chip">${esc(c)}</span>`).join('');
            bottomHtml = `<div class="nj-neon-sd-result ${state.settlement.won ? 'is-win' : 'is-lose'}">` +
              `<div class="nj-neon-sd-res-head">` +
                `<span class="nj-neon-sd-res-stamp">${state.settlement.won ? 'WIN // 绝杀登顶' : 'LOSE // 惜败收官'}</span>` +
                `<div class="nj-neon-sd-res-chips">${chipsHtml}</div>` +
              `</div>` +
              `<p class="nj-neon-sd-res-desc">${esc(state.settlement.summaryText)}</p>` +
              `<div class="nj-neon-sd-actions is-settle">` +
                `<button type="button" class="nj-neon-sd-btn is-ult" data-sd-fill="1"><span class="nj-neon-sd-btn-in"><strong>一键填入聊天框</strong><span class="nj-neon-sd-btn-meta">紧接描绘赛后名场面</span></span></button>` +
                `<button type="button" class="nj-neon-sd-btn" data-sd-close="1"><span class="nj-neon-sd-btn-in"><strong>返回霓虹界</strong><span class="nj-neon-sd-btn-meta">关闭对决台</span></span></button>` +
              `</div>` +
            `</div>`;
          } else {
            const snipeBarHtml = (state.step === 3)
              ? `<div class="nj-neon-sd-snipe-bar">` +
                  `<span class="nj-neon-sd-snipe-title">FINAL 30s // 偷塔绝杀窗口</span>` +
                  `<span class="nj-neon-sd-snipe-clock">${state.fxOff ? '直出模式' : ((state.snipeMsLeft / 1000).toFixed(1) + 's')}</span>` +
                  `<button type="button" class="nj-neon-sd-snipe-go" data-sd-act="snipe">⚡ 压哨偷塔绝杀</button>` +
                `</div>`
              : '';
            bottomHtml = snipeBarHtml + `<div data-sd-actions-slot="1">${buildPkActionBtnsHtml()}</div>`;
          }

          shell.innerHTML =
            `<div class="nj-neon-sd-sprocket"><span>NOAH // LIVE-PK · V3</span><span>${esc(state.venueName)}${state.isOfficial ? '' : ' · 自由切磋'}</span></div>` +
            `<div class="nj-neon-sd-head">` +
              `<div class="nj-neon-sd-title">双屏连麦 PK 直播间</div>` +
              `<div class="nj-neon-sd-ruler">${rulerHtml}</div>` +
              `<div class="nj-neon-sd-head-acts">` +
                `<button type="button" class="nj-neon-sd-switch" data-sd-switch="1"><span class="nj-neon-sd-sw-full">连麦PK ⇄ 偶像对邦</span><span class="nj-neon-sd-sw-mini">⇄ 对邦</span></button>` +
                `<button type="button" class="nj-neon-sd-fx-btn" data-sd-fx="1" aria-pressed="${!state.fxOff}">${fxLabel}</button>` +
                `<button type="button" class="nj-neon-sd-close" data-sd-close="1" aria-label="关闭对决台">×</button>` +
              `</div>` +
            `</div>` +
            `<div class="nj-neon-sd-hud">` +
              `<span class="nj-neon-sd-hud-vs">${esc(state.allyName)} VS ${esc(state.rivalName)}</span>` +
              `<span data-sd-beat-slot="1">${buildBeatHtml()}</span>` +
              `<span data-sd-stakes-slot="1">${buildStakesHtml()}</span>` +
              `<span class="nj-neon-sd-hud-coins">弦币 ${state.coinsNow}</span>` +
              `<span class="nj-neon-sd-hud-timer">${state.step === 3 && !state.settled ? (state.fxOff ? '终局偷塔' : ('偷塔 ' + (state.snipeMsLeft / 1000).toFixed(1) + 's')) : ('第 ' + state.step + '/3 拍')}</span>` +
            `</div>` +
            `<div class="nj-neon-sd-body">` +
              `<div class="nj-neon-sd-pk-stage nj-neon-sd-hero" style="--split:${splitPct}%;">` +
                `<div class="nj-neon-sd-pk-left">` +
                  `<span class="nj-neon-sd-onair">ON AIR</span>` +
                  renderSdPortraitHtml(state.allyPortraitName, moods.ally, 'P1', '连麦主播', 'ally') +
                  `<div class="nj-neon-sd-side-meta">` +
                    `<div class="nj-neon-sd-pct">${state.tug}%</div>` +
                    `<div class="nj-neon-sd-side-name">${esc(state.allyName)} · ${state.allyScore.toLocaleString()}票</div>` +
                  `</div>` +
                `</div>` +
                `<div class="nj-neon-sd-pk-right">` +
                  renderSdPortraitHtml(state.rivalName, moods.rival, 'VS', '对手主播', 'rival') +
                  `<div class="nj-neon-sd-side-meta is-right">` +
                    `<div class="nj-neon-sd-pct">${100 - state.tug}%</div>` +
                    `<div class="nj-neon-sd-side-name">${esc(state.rivalName)} · ${state.rivalScore.toLocaleString()}票</div>` +
                  `</div>` +
                `</div>` +
                `<div class="nj-neon-sd-seam" aria-hidden="true"></div>` +
                `<div class="nj-neon-sd-combo">COMBO ×${state.combo}</div>` +
                `<div class="nj-neon-sd-vs">VS</div>` +
                buildIntentHtml() +
                buildPkEqSvg(state.tug, state.step) +
              `</div>` +
              `<div class="nj-neon-sd-sc-foil">` +
                `<span class="nj-neon-sd-sc-badge">SC // FOIL</span>` +
                `<span class="nj-neon-sd-sc-txt">${esc(state.giftBanner)}</span>` +
                `<span class="nj-neon-sd-sc-amt">${esc(state.scAmount)}</span>` +
              `</div>` +
              `<div class="nj-neon-sd-feed">${feedHtml}</div>` +
              bottomHtml +
            `</div>` +
            `<div class="nj-neon-sd-stamp" aria-hidden="true"></div>` +
            `<div class="nj-neon-sd-toast" role="status" aria-live="polite"></div>` +
            `<div class="nj-neon-sd-fx-layer"></div>`;
        } else {
          const actsHtml = SD_CLASH_STEPS.map(st => {
            const cls = state.settled || st.id < state.step ? 'is-done' : (st.id === state.step ? 'is-active' : '');
            return `<div class="nj-neon-sd-step ${cls}"><span class="nj-neon-sd-step-num">${st.code}</span><span>${esc(st.title.replace(/^\d+\s*/, ''))}</span></div>`;
          }).join('');

          const litCells = Math.round(state.resonance / 10);
          let gaugeCells = '';
          for (let i = 0; i < 10; i++) {
            gaugeCells += `<span class="nj-neon-sd-encore-cell${i < litCells ? ' is-lit' : ''}"></span>`;
          }

          const stripsHtml = state.members.slice(0, 4).map((m, idx) => {
            const isSolo = idx === state.selectedMemberIdx;
            const showRiftWarn = m.jealous || (curRift >= 30 && !isSolo && idx === state.members.length - 1);
            const memMood = showRiftWarn ? '生气' : (isSolo || state.tug >= 60 ? '得意' : '微笑');
            return `<button type="button" class="nj-neon-sd-strip${isSolo ? ' is-solo' : ''}${showRiftWarn ? ' has-rift' : ''}" data-sd-mem="${idx}">` +
              `<span class="nj-neon-sd-strip-top">${isSolo ? 'SELECTED VOCALIST' : 'SUPPORT'}</span>` +
              renderSdPortraitHtml(m.name, memMood, m.idxLabel, m.role, 'mem_' + idx) +
              (isSolo ? '<span class="nj-neon-sd-solo-tag">★ SOLO // C-POS</span>' : '') +
              `<div class="nj-neon-sd-strip-foot">` +
                `<span class="nj-neon-sd-strip-idx">${esc(m.idxLabel)}</span>` +
                `<span class="nj-neon-sd-strip-name">${esc(m.name)} · ${esc(m.role)}</span>` +
              `</div>` +
              (showRiftWarn ? '<span class="nj-neon-sd-rift-warn">CAUTION // 裂痕警报</span>' : '') +
            `</button>`;
          }).join('');

          const latestLog = state.feed[state.feed.length - 1] || { tag: 'Livehouse', text: '现场灯海就位！' };

          let crisisHtml = '';
          if (!state.settled && state.step === 3) {
            crisisHtml = `<div class="nj-neon-sd-crisis">` +
              `<span class="nj-neon-sd-crisis-tag">ACT 03 // 重力场突发</span>` +
              `<strong>${esc(state.gravityEvent.title)}</strong>` +
              `<span>${esc(state.gravityEvent.desc)}</span>` +
            `</div>`;
          }

          let bottomHtml = '';
          if (state.settled && state.settlement) {
            const chipsHtml = (state.settlement.metaChips || []).map(c => `<span class="nj-neon-sd-res-chip">${esc(c)}</span>`).join('');
            bottomHtml = `<div class="nj-neon-sd-result is-ticket ${state.settlement.won ? 'is-win' : 'is-lose'}">` +
              `<div class="nj-neon-sd-res-head">` +
                `<span class="nj-neon-sd-res-stamp">${state.settlement.won ? 'TICKET // 对邦大胜' : 'TICKET // 对邦惜败'}</span>` +
                `<div class="nj-neon-sd-res-chips">${chipsHtml}</div>` +
              `</div>` +
              `<p class="nj-neon-sd-res-desc">${esc(state.settlement.summaryText)}</p>` +
              `<div class="nj-neon-sd-actions is-settle">` +
                `<button type="button" class="nj-neon-sd-btn is-ult" data-sd-fill="1"><span class="nj-neon-sd-btn-in"><strong>一键填入聊天框</strong><span class="nj-neon-sd-btn-meta">紧接描绘谢幕与后台余韵</span></span></button>` +
                `<button type="button" class="nj-neon-sd-btn" data-sd-close="1"><span class="nj-neon-sd-btn-in"><strong>返回霓虹界</strong><span class="nj-neon-sd-btn-meta">收起票根退场</span></span></button>` +
              `</div>` +
            `</div>`;
          } else {
            bottomHtml = `<div data-sd-actions-slot="1">${buildClashActionBtnsHtml()}</div>`;
          }

          shell.innerHTML =
            `<div class="nj-neon-sd-head is-clash">` +
              `<div class="nj-neon-sd-masthead">` +
                `<span class="nj-neon-sd-mast-en">LIVEHOUSE</span>` +
                `<strong class="nj-neon-sd-mast-cn">四幕对邦台 //</strong>` +
                `<span class="nj-neon-sd-mast-venue">${esc(state.venueName)}</span>` +
              `</div>` +
              `<div class="nj-neon-sd-film-acts">` +
                `<div class="nj-neon-sd-ruler is-film">${actsHtml}</div>` +
                `<div class="nj-neon-sd-film-code">` +
                  `<span>${esc(state.allyName)} ${state.tug}% (${state.allyScore}) VS ${state.rivalScore} (${100 - state.tug}%)</span>` +
                  `<span>排练${state.rehearsal}｜默契${curSyn}｜裂痕${curRift}</span>` +
                `</div>` +
              `</div>` +
              `<div class="nj-neon-sd-clash-right">` +
                `<div class="nj-neon-sd-head-acts">` +
                  `<button type="button" class="nj-neon-sd-switch" data-sd-switch="1"><span class="nj-neon-sd-sw-full">偶像对邦 ⇄ 连麦PK</span><span class="nj-neon-sd-sw-mini">⇄ PK</span></button>` +
                  `<button type="button" class="nj-neon-sd-fx-btn" data-sd-fx="1" aria-pressed="${!state.fxOff}">${fxLabel}</button>` +
                  `<button type="button" class="nj-neon-sd-close" data-sd-close="1" aria-label="关闭对决台">×</button>` +
                `</div>` +
                `<div class="nj-neon-sd-clash-meters">` +
                  buildClashWaveSvg(state.tug, state.resonance) +
                  `<div class="nj-neon-sd-encore-gauge">` +
                    `<span class="nj-neon-sd-encore-lbl">安可共鸣 ${state.resonance}%</span>` +
                    `<div class="nj-neon-sd-encore-steps">${gaugeCells}</div>` +
                  `</div>` +
                `</div>` +
              `</div>` +
            `</div>` +
            `<div class="nj-neon-sd-hud">` +
              `<span data-sd-beat-slot="1">${buildBeatHtml()}</span>` +
              `<span data-sd-stakes-slot="1">${buildStakesHtml()}</span>` +
              `<span class="nj-neon-sd-hud-coins">弦币 ${state.coinsNow}</span>` +
              `<span class="nj-neon-sd-hud-streak">${esc(state.activeProfile && state.activeProfile.badgeLine ? state.activeProfile.badgeLine : '全员待命')}</span>` +
            `</div>` +
            `<div class="nj-neon-sd-body">` +
              `<div class="nj-neon-sd-clash-stage nj-neon-sd-hero">` +
                `<div class="nj-neon-sd-strips">${stripsHtml}</div>` +
                `<div class="nj-neon-sd-clash-vs" aria-hidden="true"><span>VS</span></div>` +
                `<div class="nj-neon-sd-rival-card">` +
                  `<span class="nj-neon-sd-rival-tag">RIVAL // ${100 - state.tug}%</span>` +
                  renderSdPortraitHtml(state.rivalName, moods.rival, 'VS', '对邦宿敌', 'rival') +
                  buildIntentHtml() +
                  `<div class="nj-neon-sd-rival-name">${esc(state.rivalTitle)}</div>` +
                `</div>` +
              `</div>` +
              `<div class="nj-neon-sd-ticker">` +
                `<span class="nj-neon-sd-ticker-badge${state.icebreakReady ? ' is-ready' : ''}">${state.icebreakReady ? '✦ 破冰蓄势' : esc(state.songName || state.allyName)}</span>` +
                `<span class="nj-neon-sd-ticker-txt">[${esc(latestLog.tag)}] ${esc(latestLog.text)}</span>` +
              `</div>` +
              crisisHtml +
              bottomHtml +
            `</div>` +
            `<div class="nj-neon-sd-stamp" aria-hidden="true"></div>` +
            `<div class="nj-neon-sd-toast" role="status" aria-live="polite"></div>` +
            `<div class="nj-neon-sd-fx-layer"></div>`;
        }

        state.fxLayer = shell.querySelector('.nj-neon-sd-fx-layer');
        hydrateSdPortraits(shell, state.sessionGen);
        const feedEl = shell.querySelector('.nj-neon-sd-feed');
        if (feedEl) feedEl.scrollTop = feedEl.scrollHeight;
      };

      // 根容器事件委托仅绑定 1 次
      shell.addEventListener('click', e => {
        const target = e.target && e.target.closest ? e.target.closest('[data-sd-close],[data-sd-switch],[data-sd-fx],[data-sd-act],[data-sd-mem],[data-sd-fill],[data-sd-stake]') : null;
        if (!target) return;
        if (target.hasAttribute('data-sd-close')) {
          handleAbortOrClose();
          return;
        }
        if (target.hasAttribute('data-sd-fx')) {
          const nextOff = writeSdGlobalFxOff(!state.fxOff);
          state.fxOff = nextOff;
          mask.setAttribute('data-fx', nextOff ? 'off' : 'on');
          shell.setAttribute('data-fx', nextOff ? 'off' : 'on');
          target.textContent = nextOff ? 'FX: OFF' : 'FX: ON';
          target.setAttribute('aria-pressed', String(!nextOff));
          if (nextOff) {
            clearSdSnipeTimer(state);
            stopAndClearNeonStageFx(shell);
          }
          else if (state.mode === 'live_pk' && state.step === 3 && !state.settled) startSnipeCountdownIfNeeded();
          return;
        }
        if (target.hasAttribute('data-sd-switch')) {
          stopAndClearNeonStageFx(shell);
          const nextMode = state.mode === 'live_pk' ? 'idol_clash' : 'live_pk';
          handleAbortOrClose(() => openNeonShowdown({ mode: nextMode }));
          return;
        }
        if (target.hasAttribute('data-sd-fill')) {
          if (state.settlement && state.settlement.promptText) {
            fillSdChatInput(state.settlement.promptText);
          }
          closeNeonShowdown();
          return;
        }
        if (target.hasAttribute('data-sd-stake')) {
          if (state.matchStarted || state.settled || !state.isOfficial || target.disabled) return;
          const stakeId = target.getAttribute('data-sd-stake');
          const picked = SD_STAKES.find(s => s.id === stakeId);
          if (!picked) return;
          if (picked.id === 'coins' && state.coinsNow < picked.cost) {
            showSdToast('弦币不足 300，无法开启弦币加码');
            return;
          }
          state.stakeType = picked.id;
          playSdAudioCue('click');
          const stakeSlot = shell.querySelector('[data-sd-stakes-slot]');
          if (stakeSlot) stakeSlot.innerHTML = buildStakesHtml();
          showSdToast(`已选定战前彩头：${picked.label}`);
          return;
        }
        if (target.hasAttribute('data-sd-mem')) {
          const idx = Number(target.getAttribute('data-sd-mem'));
          if (!Number.isNaN(idx) && idx >= 0 && idx < state.members.length && state.selectedMemberIdx !== idx) {
            const prevIdx = state.selectedMemberIdx;
            state.selectedMemberIdx = idx;
            const mem = state.members[idx];
            state.activeProfile = safeResolveProfile(state.sdSnapshot, mem.name, mem.role);
            playSdAudioCue('click');
            patchStageInPlace({ tug: state.tug, allyScore: state.allyScore, rivalScore: state.rivalScore, resonance: state.resonance, step: state.step }, { tugDelta: 0 });
            triggerNeonStageFx(shell, state, 'band_solo_spotlight', { fromIdx: prevIdx, toIdx: idx, label: mem.name });
            showSdToast(`C位切至「${mem.name}（${mem.role}）」${state.activeProfile.badgeLine ? ' · ' + state.activeProfile.badgeLine : ''}`);
          }
          return;
        }
        const act = target.getAttribute('data-sd-act');
        if (act) {
          if (state.mode === 'live_pk') handlePkAction(act);
          else handleClashAction(act);
        }
      });

      renderShell();
      return state;
    }

    const _sdApi = {
      open: openNeonShowdown,
      close: closeNeonShowdown
    };
    P.ChordNeonShowdown = _sdApi;
    try {
      if (typeof window !== 'undefined' && window !== P) window.ChordNeonShowdown = _sdApi;
    } catch (e) {}

    /* >>> MODULE: 04c_showdown_stage_fx.js >>> */
/* 04c_showdown_stage_fx.js — 极乐霓虹界 · 偶像与直播 PK 实机舞台特效引擎 + Group A (5大PK特效)
 * 遵循 IDOL_STAGE_FX_CONTRACT.md：
 * - 0 毛玻璃滤镜 / 0 外挂投影 / 0 灰度滤镜 / 0 逐帧光晕模糊（离屏径向光晕缓存替代）
 * - 单帧 ctx.save/restore <= 6（粒子循环零 save/restore）
 * - 0 跨区角色名写死，暗/浅双模高对比暗衬防发白，Node 无 DOM 自动 no-op
 * - 兼容 build_elysium.py 单一 IIFE 与独立 HTML <script src> 加载
 */
(function initChordNeonStageFx(root) {
  'use strict';

  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  var P = root || (function resolveStageHost() {
    try {
      if (window.top && window.top.document && window.top.document.body) return window.top;
    } catch (e) {}
    try {
      if (window.parent && window.parent.document) return window.parent;
    } catch (e) {}
    return window;
  })();

  var TAU = Math.PI * 2;
  var RECIPES = Object.create(null);
  var INSTANCES = typeof WeakMap === 'function' ? new WeakMap() : null;
  var GLOW_CACHE = typeof Map === 'function' ? new Map() : null;
  var speedScale = 1.0;

  // ---------- 基础数学与缓动 ----------
  function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }
  function clamp01(v) { return v <= 0 ? 0 : (v >= 1 ? 1 : v); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function seg(t, a, b) { return b <= a ? (t >= b ? 1 : 0) : clamp01((t - a) / (b - a)); }
  function easeOutCubic(t) { t = clamp01(t); return 1 - Math.pow(1 - t, 3); }
  function easeInCubic(t) { t = clamp01(t); return t * t * t; }
  function easeOutExpo(t) { t = clamp01(t); return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t); }
  function easeOutBack(t) {
    t = clamp01(t);
    var c1 = 1.70158, c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  }
  function rand(seed) {
    var x = Math.sin((Number(seed) || 0) * 12.9898 + 78.233) * 43758.5453;
    return x - Math.floor(x);
  }

  function hexToRgba(hex, alpha) {
    var a = clamp01(alpha == null ? 1 : alpha);
    if (typeof hex !== 'string') return 'rgba(0,245,212,' + a.toFixed(3) + ')';
    var s = hex.trim();
    if (s.indexOf('rgb') === 0) return s;
    var h = s.charAt(0) === '#' ? s.slice(1) : s;
    var full = h.length === 3 ? (h[0] + h[0] + h[1] + h[1] + h[2] + h[2]) : h;
    var n = parseInt(full, 16);
    if (full.length !== 6 || isNaN(n)) return 'rgba(0,245,212,' + a.toFixed(3) + ')';
    return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a.toFixed(3) + ')';
  }

  // ---------- 全局 FX 开关检测 ----------
  function checkGlobalFxOff(containerEl) {
    try {
      if (P.ChordFxCanvas && typeof P.ChordFxCanvas.isFxOff === 'function' && P.ChordFxCanvas.isFxOff()) return true;
      if (window.ChordFxCanvas && typeof window.ChordFxCanvas.isFxOff === 'function' && window.ChordFxCanvas.isFxOff()) return true;
    } catch (_) {}
    try {
      var ownerWin = (containerEl && containerEl.ownerDocument && containerEl.ownerDocument.defaultView) || P || window;
      var ls = (ownerWin && ownerWin.localStorage) || (P && P.localStorage) || (typeof localStorage !== 'undefined' ? localStorage : null);
      if (ls && ls.getItem('nj_global_fx_off') === '1') return true;
    } catch (_) {}
    if (containerEl && typeof containerEl.getAttribute === 'function') {
      if (containerEl.getAttribute('data-fx') === 'off') return true;
    }
    return false;
  }

  function detectIsLight(containerEl, opts) {
    if (opts && opts.isLight != null) return !!opts.isLight;
    try {
      if (containerEl && containerEl.closest && containerEl.closest('.theme-light,.nj-light,.nj-neon-light,[data-theme="light"]')) return true;
      var hostDoc = (containerEl && containerEl.ownerDocument) || (P && P.document) || document;
      if (hostDoc && hostDoc.body && (hostDoc.body.classList.contains('theme-light') || hostDoc.body.classList.contains('nj-light') || hostDoc.body.getAttribute('data-theme') === 'light')) return true;
    } catch (_) {}
    return false;
  }

  // ---------- 离屏径向光晕缓存 ----------
  function drawGlowStamp(ctx, x, y, r, color, alpha) {
    if (!ctx || !(r > 1)) return;
    var a = clamp01(alpha == null ? 0.8 : alpha);
    if (a <= 0.005) return;
    var key = String(color || '#00F5D4');
    var sprite = GLOW_CACHE ? GLOW_CACHE.get(key) : null;
    if (!sprite) {
      var offDoc = (ctx.canvas && ctx.canvas.ownerDocument) || (P && P.document) || (typeof document !== 'undefined' ? document : null);
      if (offDoc && typeof offDoc.createElement === 'function') {
        var off = offDoc.createElement('canvas');
        off.width = 64;
        off.height = 64;
        var octx = off.getContext('2d');
        if (octx) {
          var g = octx.createRadialGradient(32, 32, 1, 32, 32, 32);
          g.addColorStop(0, hexToRgba(key, 1));
          g.addColorStop(0.38, hexToRgba(key, 0.48));
          g.addColorStop(1, hexToRgba(key, 0));
          octx.fillStyle = g;
          octx.fillRect(0, 0, 64, 64);
        }
        sprite = off;
        if (GLOW_CACHE) {
          if (GLOW_CACHE.size >= 18) {
            var first = GLOW_CACHE.keys().next().value;
            if (first) GLOW_CACHE.delete(first);
          }
          GLOW_CACHE.set(key, sprite);
        }
      }
    }
    if (sprite) {
      var prevA = ctx.globalAlpha;
      ctx.globalAlpha = prevA * a;
      ctx.drawImage(sprite, x - r, y - r, r * 2, r * 2);
      ctx.globalAlpha = prevA;
    }
  }

  function isCoarsePointer(ownerWin) {
    try {
      var win = ownerWin || P || window;
      return !!(win && win.matchMedia && win.matchMedia('(pointer:coarse)').matches);
    } catch (_) {
      return false;
    }
  }

  function relRectFrom(cr, targetEl) {
    if (!cr || !targetEl || !targetEl.getBoundingClientRect) return null;
    var tr = targetEl.getBoundingClientRect();
    if (tr.width <= 0 || tr.height <= 0) return null;
    var x = tr.left - cr.left;
    var y = tr.top - cr.top;
    return { x: x, y: y, w: tr.width, h: tr.height, cx: x + tr.width * 0.5, cy: y + tr.height * 0.5 };
  }

  // ---------- 容器画布单例、rAF 节流 ResizeObserver 与布局缓存 ----------
  function getInstance(containerEl, createIfMissing) {
    if (!containerEl) return null;
    var st = INSTANCES ? INSTANCES.get(containerEl) : containerEl.__njNeonStageFxInst;
    if (st || !createIfMissing) return st || null;

    var ownerDoc = containerEl.ownerDocument || (P && P.document) || document;
    var ownerWin = (ownerDoc && ownerDoc.defaultView) || P || window;

    try {
      var cs = (ownerWin && ownerWin.getComputedStyle) ? ownerWin.getComputedStyle(containerEl) : null;
      if (cs && cs.position === 'static') containerEl.style.position = 'relative';
    } catch (_) {}

    var canvas = containerEl.querySelector(':scope > canvas.nj-neon-sd-fx-canvas');
    if (!canvas) {
      canvas = ownerDoc.createElement('canvas');
      canvas.className = 'nj-neon-sd-fx-canvas';
      canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;overflow:hidden;z-index:25;display:block;';
      containerEl.appendChild(canvas);
    }

    st = {
      el: containerEl,
      doc: ownerDoc,
      win: ownerWin,
      canvas: canvas,
      ctx: canvas.getContext('2d'),
      w: Math.max(1, containerEl.clientWidth || 640),
      h: Math.max(1, containerEl.clientHeight || 260),
      dpr: 1,
      rafId: 0,
      resizeRaf: 0,
      anims: [],
      ro: null,
      layout: { hero: null, vsCx: null, rival: null, members: [] }
    };

    function syncSizeAndLayout() {
      var cr = containerEl.getBoundingClientRect ? containerEl.getBoundingClientRect() : null;
      var w = Math.max(1, Math.round((cr && cr.width) || containerEl.clientWidth || 640));
      var h = Math.max(1, Math.round((cr && cr.height) || containerEl.clientHeight || 260));
      var maxDpr = (w < 460 || isCoarsePointer(ownerWin)) ? 1.5 : 2.0;
      var dpr = Math.min(maxDpr, Math.max(1, (ownerWin && ownerWin.devicePixelRatio) || 1));
      st.w = w;
      st.h = h;
      st.dpr = dpr;
      var tw = Math.round(w * dpr);
      var th = Math.round(h * dpr);
      if (canvas.width !== tw || canvas.height !== th) {
        canvas.width = tw;
        canvas.height = th;
      }

      // 一次性缓存全部舞台锚点矩形（动画帧循环内零 getBoundingClientRect 回流）
      var heroEl = containerEl.classList && (containerEl.classList.contains('nj-neon-sd-hero') || containerEl.classList.contains('nj-neon-sd-stage'))
        ? containerEl
        : containerEl.querySelector('.nj-neon-sd-hero, .nj-neon-sd-stage');
      var heroRect = relRectFrom(cr, heroEl) || { x: 0, y: 0, w: w, h: h, cx: w * 0.5, cy: h * 0.5 };
      var vsEl = containerEl.querySelector('.nj-neon-sd-vs, .nj-neon-sd-clash-vs');
      var vsRect = relRectFrom(cr, vsEl);
      var rvEl = containerEl.querySelector('.nj-neon-sd-rival-card, .nj-neon-sd-side-R, .nj-neon-sd-pk-right');
      var rvRect = relRectFrom(cr, rvEl);

      var members = [];
      var list = containerEl.querySelectorAll('.nj-neon-sd-strip, .nj-neon-sd-member');
      if (list && list.length) {
        for (var i = 0; i < list.length; i++) {
          var node = list[i];
          var mr = relRectFrom(cr, node);
          if (!mr) continue;
          var attr = node.getAttribute ? (node.getAttribute('data-sd-idx') || node.getAttribute('data-sd-mem') || node.getAttribute('data-idx')) : null;
          var slot = attr != null && attr !== '' && !isNaN(Number(attr)) ? Math.max(0, Math.round(Number(attr))) : i;
          members[slot] = mr;
        }
      }

      st.layout.hero = heroRect;
      st.layout.vsCx = vsRect ? vsRect.cx : null;
      st.layout.rival = rvRect;
      st.layout.members = members;
    }

    function scheduleResize() {
      if (st.resizeRaf) return;
      var raf = (ownerWin && ownerWin.requestAnimationFrame) || window.requestAnimationFrame;
      st.resizeRaf = raf(function () {
        st.resizeRaf = 0;
        syncSizeAndLayout();
      });
    }

    function onVisibilityChange() {
      if (ownerDoc && ownerDoc.hidden) {
        if (st.rafId) {
          var caf = (ownerWin && ownerWin.cancelAnimationFrame) || window.cancelAnimationFrame;
          caf(st.rafId);
          st.rafId = 0;
        }
      } else if (st.anims.length && !st.rafId) {
        var nowTs = (ownerWin && ownerWin.performance && ownerWin.performance.now)
          ? ownerWin.performance.now()
          : ((typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now());
        for (var i = 0; i < st.anims.length; i++) st.anims[i].lastNow = nowTs;
        startLoop(st);
      }
    }

    syncSizeAndLayout();
    var RO = (ownerWin && ownerWin.ResizeObserver) || (typeof ResizeObserver === 'function' ? ResizeObserver : null);
    if (typeof RO === 'function') {
      try {
        st.ro = new RO(scheduleResize);
        st.ro.observe(containerEl);
      } catch (_) {}
    } else if (ownerWin && ownerWin.addEventListener) {
      ownerWin.addEventListener('resize', scheduleResize, { passive: true });
    }
    if (ownerDoc && typeof ownerDoc.addEventListener === 'function') {
      ownerDoc.addEventListener('visibilitychange', onVisibilityChange);
    }
    st.syncSize = syncSizeAndLayout;
    st.scheduleResize = scheduleResize;
    st.onVisibilityChange = onVisibilityChange;

    if (INSTANCES) INSTANCES.set(containerEl, st);
    else containerEl.__njNeonStageFxInst = st;
    return st;
  }

  function buildApi(st, opts) {
    var cachedLight = detectIsLight(st.el, opts);
    function getHeroRect() {
      return st.layout.hero || { x: 0, y: 0, w: st.w, h: st.h, cx: st.w * 0.5, cy: st.h * 0.5 };
    }
    function getSplitX(splitPct) {
      if (st.layout.vsCx != null) return st.layout.vsCx;
      var hero = getHeroRect();
      var pct = splitPct != null ? Number(splitPct) : (opts && opts.splitPct != null ? Number(opts.splitPct) : 50);
      if (isNaN(pct)) pct = 50;
      return hero.x + hero.w * clamp(pct / 100, 0.15, 0.85);
    }
    function getMemberRect(idx) {
      var i = Math.max(0, Math.round(Number(idx) || 0));
      if (st.layout.members && st.layout.members[i]) return st.layout.members[i];
      var hero = getHeroRect();
      var count = Math.max(1, Number(opts && opts.memberCount) || 4);
      var cw = hero.w / count;
      var x = hero.x + clamp(i, 0, count - 1) * cw;
      return { x: x, y: hero.y, w: cw, h: hero.h, cx: x + cw * 0.5, cy: hero.y + hero.h * 0.5 };
    }
    function getRivalRect() {
      if (st.layout.rival) return st.layout.rival;
      var hero = getHeroRect();
      var sx = getSplitX(opts && opts.splitPct);
      var rw = Math.max(40, hero.x + hero.w - sx);
      return { x: sx, y: hero.y, w: rw, h: hero.h, cx: sx + rw * 0.5, cy: hero.y + hero.h * 0.5 };
    }

    return {
      get w() { return st.w; },
      get h() { return st.h; },
      get dpr() { return st.dpr; },
      get isCompact() { return st.w < 460; },
      get isLight() { return cachedLight; },
      getSplitX: getSplitX,
      getHeroRect: getHeroRect,
      getMemberRect: getMemberRect,
      getRivalRect: getRivalRect,
      drawGlowStamp: drawGlowStamp,
      rand: rand
    };
  }

  function startLoop(st) {
    if (st.rafId) return;
    if (st.doc && st.doc.hidden) return;
    function tick(now) {
      if (st.doc && st.doc.hidden) {
        st.rafId = 0;
        return;
      }
      if (!st.anims.length) {
        st.rafId = 0;
        if (st.ctx) st.ctx.clearRect(0, 0, st.w * st.dpr, st.h * st.dpr);
        return;
      }
      var ctx = st.ctx;
      if (!ctx) { st.anims.length = 0; st.rafId = 0; return; }
      ctx.setTransform(st.dpr, 0, 0, st.dpr, 0, 0);
      ctx.clearRect(0, 0, st.w, st.h);

      for (var i = st.anims.length - 1; i >= 0; i--) {
        var anim = st.anims[i];
        var dt = now - anim.lastNow;
        anim.lastNow = now;
        if (dt < 0 || dt > 120) dt = 16;
        anim.elapsed += dt * speedScale;
        var t = clamp01(anim.elapsed / Math.max(80, anim.dur));
        try {
          anim.fn(ctx, anim.api, t, anim.opts);
        } catch (_) {}
        if (t >= 1) {
          st.anims.splice(i, 1);
          try { anim.resolve({ ok: true, id: anim.id }); } catch (_) {}
        }
      }

      if (st.anims.length) {
        var rafNext = (st.win && st.win.requestAnimationFrame) || window.requestAnimationFrame;
        st.rafId = rafNext(tick);
      } else {
        st.rafId = 0;
        ctx.clearRect(0, 0, st.w, st.h);
      }
    }
    var rafStart = (st.win && st.win.requestAnimationFrame) || window.requestAnimationFrame;
    st.rafId = rafStart(tick);
  }

  // ---------- Group A 公共绘图原语（零 save/restore，深墨外衬 #07080B） ----------
  var INK = '#07080B';
  var PK_CONF_COLS = ['#FFE28A', '#00F5D4', '#FF176B'];

  function drawDarkOutlinedText(ctx, text, x, y, font, fillCol, outlineCol, align) {
    ctx.font = font;
    ctx.textAlign = align || 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = outlineCol || INK;
    ctx.lineWidth = 4.2;
    ctx.strokeText(text, x, y);
    ctx.fillStyle = fillCol || '#FFFFFF';
    ctx.fillText(text, x, y);
  }

  function drawSkewStamp(ctx, text, cx, cy, boxW, boxH, bgCol, borderCol, textCol, alpha, lw) {
    if (alpha <= 0.01) return;
    var slant = 12 * lw;
    var x0 = cx - boxW * 0.5;
    var y0 = cy - boxH * 0.5;
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.moveTo(x0 + slant, y0);
    ctx.lineTo(x0 + boxW, y0);
    ctx.lineTo(x0 + boxW - slant, y0 + boxH);
    ctx.lineTo(x0, y0 + boxH);
    ctx.closePath();
    ctx.fillStyle = bgCol || INK;
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4.2 * lw;
    ctx.stroke();
    ctx.strokeStyle = borderCol || '#00F5D4';
    ctx.lineWidth = 2.0 * lw;
    ctx.stroke();
    drawDarkOutlinedText(ctx, text, cx, cy + 0.5, '900 ' + Math.round(12 * lw) + 'px Consolas,monospace', textCol || '#FFE28A', INK, 'center');
  }

  function drawStar(ctx, x, y, outerR, innerR, pts, rot) {
    ctx.beginPath();
    for (var i = 0; i < pts * 2; i++) {
      var r = (i % 2 === 0) ? outerR : innerR;
      var a = rot + (i / (pts * 2)) * TAU;
      var px = x + Math.cos(a) * r;
      var py = y + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }

  function drawJaggedBolt(ctx, x1, y1, x2, y2, segs, jitter, seed, outerCol, innerCol, lw) {
    var dx = x2 - x1, dy = y2 - y1;
    var dist = Math.hypot(dx, dy) || 1;
    var nx = -dy / dist, ny = dx / dist;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    for (var i = 1; i < segs; i++) {
      var f = i / segs;
      var off = (rand(seed + i * 19.3) - 0.5) * 2 * jitter * Math.sin(f * Math.PI);
      ctx.lineTo(x1 + dx * f + nx * off, y1 + dy * f + ny * off);
    }
    ctx.lineTo(x2, y2);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5.4 * lw;
    ctx.stroke();
    ctx.strokeStyle = outerCol;
    ctx.lineWidth = 3.0 * lw;
    ctx.stroke();
    ctx.strokeStyle = innerCol || '#FFFFFF';
    ctx.lineWidth = 1.3 * lw;
    ctx.stroke();
  }

  // =========================================================================
  // 1. pk_rocket_airdrop (1350ms) — 金属星穹火箭航迹尾焰 + 全息金箔彩带雨 + SC 鎏金扫光
  // =========================================================================
  function fxPkRocketAirdrop(ctx, api, t, opts) {
    opts = opts || {};
    var hero = api.getHeroRect();
    var splitX = api.getSplitX(opts.splitPct);
    var lw = api.isCompact ? 0.7 : 1;
    var pMul = api.isCompact ? 0.5 : 1;
    var sideDir = (opts.side === 'right') ? -1 : 1;

    var startX = sideDir > 0 ? hero.x + 16 : hero.x + hero.w - 16;
    var startY = hero.y + hero.h - 14;
    var burstX = clamp(lerp(splitX, hero.cx, 0.35), hero.x + 58, hero.x + hero.w - 58);
    var burstY = hero.y + Math.min(34, hero.h * 0.14);

    ctx.save();
    // 1) 金属星穹火箭斜穿双屏 + 多层航迹尾焰 (0 ~ 0.44)
    if (t < 0.44) {
      var fp = easeOutCubic(seg(t, 0, 0.42));
      var rx = lerp(startX, burstX, fp);
      var ry = lerp(startY, burstY, fp) - Math.sin(fp * Math.PI) * 16;
      var prevFp = Math.max(0, fp - 0.08);
      var px0 = lerp(startX, burstX, prevFp);
      var py0 = lerp(startY, burstY, prevFp) - Math.sin(prevFp * Math.PI) * 16;
      var ang = Math.atan2(ry - py0, rx - px0);
      var ca = Math.cos(ang), sa = Math.sin(ang);
      var nx = -sa, ny = ca;
      var rFade = t < 0.38 ? 1 : (1 - seg(t, 0.38, 0.44));

      // 金属航迹长尾焰（深墨外鞘 + 电青离子流 + 鎏金炽焰 + 亮白喷芯）
      var trailLen = (72 + 24 * fp) * lw;
      var tx = rx - ca * trailLen;
      var ty = ry - sa * trailLen;
      ctx.lineCap = 'round';
      ctx.globalAlpha = 0.92 * rFade;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 11.5 * lw;
      ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(rx, ry); ctx.stroke();
      ctx.strokeStyle = '#00F5D4';
      ctx.lineWidth = 6.8 * lw;
      ctx.stroke();
      ctx.strokeStyle = '#FFE28A';
      ctx.lineWidth = 3.6 * lw;
      ctx.stroke();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.6 * lw;
      ctx.beginPath(); ctx.moveTo(rx - ca * trailLen * 0.55, ry - sa * trailLen * 0.55); ctx.lineTo(rx, ry); ctx.stroke();

      // 航迹喷射火星点
      var plumeN = Math.max(5, Math.round(10 * pMul));
      for (var k = 0; k < plumeN; k++) {
        var kf = (k + 0.5) / plumeN;
        var spX = lerp(rx, tx, kf) + nx * (rand(k * 19 + Math.floor(t * 28)) - 0.5) * 14 * lw;
        var spY = lerp(ry, ty, kf) + ny * (rand(k * 31 + Math.floor(t * 28)) - 0.5) * 14 * lw;
        var sr = (2.2 + (1 - kf) * 2.4) * lw;
        ctx.fillStyle = INK;
        ctx.fillRect(spX - sr - 0.8, spY - sr - 0.8, (sr + 0.8) * 2, (sr + 0.8) * 2);
        ctx.fillStyle = k % 2 === 0 ? '#FFE28A' : '#00F5D4';
        ctx.fillRect(spX - sr, spY - sr, sr * 2, sr * 2);
      }

      // 金属双翼星穹火箭体（暗墨描边 + 银白机身 + 鎏金尾翼 + 电青整流罩）
      var rLen = 24 * lw, rWid = 8 * lw;
      // 鎏金尾翼
      ctx.fillStyle = '#FFE28A';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.0 * lw;
      ctx.beginPath();
      ctx.moveTo(rx - ca * rLen * 0.32 + nx * rWid * 0.7, ry - sa * rLen * 0.32 + ny * rWid * 0.7);
      ctx.lineTo(rx - ca * rLen * 0.82 + nx * rWid * 1.65, ry - sa * rLen * 0.82 + ny * rWid * 1.65);
      ctx.lineTo(rx - ca * rLen * 0.78 + nx * rWid * 0.4, ry - sa * rLen * 0.78 + ny * rWid * 0.4);
      ctx.closePath();
      ctx.fill(); ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(rx - ca * rLen * 0.32 - nx * rWid * 0.7, ry - sa * rLen * 0.32 - ny * rWid * 0.7);
      ctx.lineTo(rx - ca * rLen * 0.82 - nx * rWid * 1.65, ry - sa * rLen * 0.82 - ny * rWid * 1.65);
      ctx.lineTo(rx - ca * rLen * 0.78 - nx * rWid * 0.4, ry - sa * rLen * 0.78 - ny * rWid * 0.4);
      ctx.closePath();
      ctx.fill(); ctx.stroke();

      // 金属箭身
      ctx.beginPath();
      ctx.moveTo(rx + ca * rLen, ry + sa * rLen);
      ctx.lineTo(rx - ca * rLen * 0.35 + nx * rWid, ry - sa * rLen * 0.35 + ny * rWid);
      ctx.lineTo(rx - ca * rLen * 0.72, ry - sa * rLen * 0.72);
      ctx.lineTo(rx - ca * rLen * 0.35 - nx * rWid, ry - sa * rLen * 0.35 - ny * rWid);
      ctx.closePath();
      ctx.fillStyle = '#E2E8F0';
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.2 * lw;
      ctx.stroke();

      // 电青舷窗高光
      ctx.fillStyle = '#00F5D4';
      ctx.beginPath();
      ctx.arc(rx + ca * rLen * 0.12, ry + sa * rLen * 0.12, 3.2 * lw, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.2 * lw;
      ctx.stroke();

      api.drawGlowStamp(ctx, rx, ry, 28 * lw, '#00F5D4', 0.68 * rFade);
    }

    // 2) 顶空全息金箔彩带雨 (#FFE28A/#00F5D4/#FF176B) + SC 鎏金扫光 + 皇冠徽章 (0.38 ~ 1.0)
    if (t >= 0.38) {
      var bp = seg(t, 0.38, 1.0);
      var bFade = 1 - easeInCubic(seg(bp, 0.65, 1.0));
      var expP = easeOutExpo(seg(bp, 0, 0.45));

      // SC 鎏金斜向扫光（低不透明度 <= 0.18，绝不糊脸）
      var sweepX = lerp(hero.x - 40, hero.x + hero.w + 40, easeOutCubic(seg(bp, 0, 0.55)));
      if (bp < 0.62) {
        ctx.globalAlpha = 0.18 * (1 - seg(bp, 0.35, 0.62));
        ctx.fillStyle = '#FFE28A';
        ctx.beginPath();
        ctx.moveTo(sweepX, hero.y);
        ctx.lineTo(sweepX + 46 * lw, hero.y);
        ctx.lineTo(sweepX + 12 * lw, hero.y + hero.h);
        ctx.lineTo(sweepX - 34 * lw, hero.y + hero.h);
        ctx.closePath();
        ctx.fill();
      }

      api.drawGlowStamp(ctx, burstX, burstY, (46 + 34 * expP) * lw, '#FFE28A', 0.55 * bFade);
      // 皇冠徽章高光闪（停靠顶部 10% 内，绝不糊五官）
      var crownA = Math.sin(seg(bp, 0, 0.85) * Math.PI);
      if (crownA > 0.02) {
        var cw = 19 * lw, ch = 13 * lw;
        ctx.globalAlpha = crownA;
        ctx.beginPath();
        ctx.moveTo(burstX - cw, burstY + ch * 0.5);
        ctx.lineTo(burstX - cw * 1.15, burstY - ch * 0.6);
        ctx.lineTo(burstX - cw * 0.42, burstY - ch * 0.05);
        ctx.lineTo(burstX, burstY - ch);
        ctx.lineTo(burstX + cw * 0.42, burstY - ch * 0.05);
        ctx.lineTo(burstX + cw * 1.15, burstY - ch * 0.6);
        ctx.lineTo(burstX + cw, burstY + ch * 0.5);
        ctx.closePath();
        ctx.fillStyle = '#FFE28A';
        ctx.fill();
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.2 * lw;
        ctx.stroke();
        if (opts.label) {
          drawDarkOutlinedText(ctx, String(opts.label).slice(0, 14), burstX, burstY + ch + 10, '800 ' + Math.round(11 * lw) + 'px Consolas,monospace', '#FFFBEB', INK, 'center');
        }
      }

      // 全息金箔礼花 + 翻面彩带雨
      var rays = Math.max(14, Math.round(28 * pMul));
      ctx.globalAlpha = bFade;
      for (var i = 0; i < rays; i++) {
        var ang2 = (i / rays) * TAU + rand(i * 17) * 0.25;
        var dist = (16 + 105 * expP * (0.62 + rand(i * 31) * 0.55)) * lw;
        var px = burstX + Math.cos(ang2) * dist + Math.sin(bp * 10 + i) * 8 * lw;
        var py = burstY + Math.sin(ang2) * dist * 0.52 + bp * bp * (hero.h * 0.58);
        var flip = Math.cos(t * 18 + i * 2.1);
        var sz = (4.2 + rand(i * 43) * 3.8) * lw;
        var col = Math.abs(flip) > 0.84 ? '#FFFFFF' : PK_CONF_COLS[i % 3];
        var fh = Math.max(1.5, Math.abs(flip) * sz * 0.75);
        ctx.fillStyle = col;
        ctx.fillRect(px - sz * 0.65, py - fh * 0.5, sz * 1.3, fh);
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.1;
        ctx.strokeRect(px - sz * 0.65, py - fh * 0.5, sz * 1.3, fh);
      }
    }
    ctx.restore();
  }
  fxPkRocketAirdrop.defaultDuration = 1350;

  // =========================================================================
  // 2. pk_sc_barrage (950ms) — 电青声波均衡柱 + 五线音符轨 + 星心礼物粒子流
  // =========================================================================
  function fxPkScBarrage(ctx, api, t, opts) {
    opts = opts || {};
    var hero = api.getHeroRect();
    var splitX = api.getSplitX(opts.splitPct);
    var lw = api.isCompact ? 0.7 : 1;
    var pMul = api.isCompact ? 0.5 : 1;
    var fade = t < 0.76 ? 1 : (1 - easeInCubic(seg(t, 0.76, 1.0)));

    ctx.save();
    // 1) 底部电青/洋红声波均衡柱（贴底沿，不遮人物面部）
    var bars = api.isCompact ? 14 : 26;
    var barW = (hero.w * 0.88) / bars;
    var baseX = hero.x + hero.w * 0.06;
    var baseY = hero.y + hero.h - 4;
    ctx.globalAlpha = 0.92 * fade;
    for (var b = 0; b < bars; b++) {
      var wave = 0.32 + 0.68 * Math.abs(Math.sin(t * 15 + b * 0.62));
      var bh = (9 + wave * Math.min(34, hero.h * 0.21)) * lw;
      var bx = baseX + b * barW + 1.5;
      var bw = Math.max(3, barW - 3);
      ctx.fillStyle = INK;
      ctx.fillRect(bx - 1.2, baseY - bh - 1.2, bw + 2.4, bh + 2.4);
      ctx.fillStyle = b % 3 === 0 ? '#00F5D4' : (b % 3 === 1 ? '#38BDF8' : '#FF2A85');
      ctx.fillRect(bx, baseY - bh, bw, bh);
      // 顶部白帽高光
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(bx, baseY - bh, bw, 2 * lw);
    }

    // 2) 五线谱音符轨沿中下部推进（位于 62%~76% 纵带，完全绕开上部 10%~48% 脸区）
    var staffBaseY = hero.y + hero.h * 0.68;
    var staffGap = Math.max(3.5, 4.8 * lw);
    var staffReach = lerp(hero.x + 12, hero.x + hero.w - 12, easeOutExpo(seg(t, 0, 0.35)));
    ctx.globalAlpha = 0.82 * fade;
    for (var ln = 0; ln < 5; ln++) {
      var sy0 = staffBaseY + (ln - 2) * staffGap;
      ctx.beginPath();
      for (var s = 0; s <= 18; s++) {
        var sf = s / 18;
        var sx0 = lerp(hero.x + 12, staffReach, sf);
        var syWave = sy0 + Math.sin(sf * TAU * 1.8 - t * 10 + ln * 0.25) * 4.5 * lw;
        if (s === 0) ctx.moveTo(sx0, syWave);
        else ctx.lineTo(sx0, syWave);
      }
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.6 * lw;
      ctx.stroke();
      ctx.strokeStyle = ln === 2 ? '#FFE28A' : '#00F5D4';
      ctx.lineWidth = 1.1 * lw;
      ctx.stroke();
    }

    // 3) 沿五线轨与底缘上升的发光音符与星心礼物粒子流冲击中缝
    var count = Math.max(8, Math.round(16 * pMul));
    for (var i = 0; i < count; i++) {
      var p = (t * 1.45 + rand(i * 23)) % 1;
      var sx = lerp(hero.x + hero.w * (0.14 + rand(i * 41) * 0.72), splitX + (rand(i * 13) - 0.5) * 24, easeInCubic(p));
      var sy = i % 2 === 1
        ? staffBaseY + Math.sin(p * TAU * 1.8 - t * 10) * 8 * lw + (rand(i * 17) - 0.5) * staffGap * 4
        : lerp(hero.y + hero.h - 14, hero.y + hero.h * 0.52, p);
      var pa = Math.sin(p * Math.PI) * fade;
      var sz = (6 + rand(i * 59) * 3.2) * lw;
      var col = i % 3 === 0 ? '#FFE28A' : (i % 2 === 0 ? '#00F5D4' : '#FF2A85');

      ctx.globalAlpha = pa;
      if (i % 2 === 0) {
        drawStar(ctx, sx, sy, sz, sz * 0.45, 5, t * 4 + i);
        ctx.fillStyle = col;
        ctx.fill();
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.7 * lw;
        ctx.stroke();
      } else {
        ctx.fillStyle = col;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.8 * lw;
        ctx.beginPath();
        ctx.ellipse(sx, sy, sz * 0.65, sz * 0.45, -0.35, 0, TAU);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(sx + sz * 0.45, sy);
        ctx.lineTo(sx + sz * 0.45, sy - sz * 1.45);
        ctx.lineTo(sx + sz * 1.05, sy - sz * 1.12);
        ctx.strokeStyle = INK;
        ctx.lineWidth = 3.6 * lw;
        ctx.stroke();
        ctx.strokeStyle = col;
        ctx.lineWidth = 2.0 * lw;
        ctx.stroke();
      }
    }
    // 微暖舞台光晕锚定中缝下缘，避开人物面部（alpha <= 0.22）
    api.drawGlowStamp(ctx, splitX, hero.y + hero.h * 0.72, 46 * lw, '#FFE28A', 0.22 * fade);
    ctx.restore();
  }
  fxPkScBarrage.defaultDuration = 950;

  // =========================================================================
  // 3. pk_dirt_nuke (1250ms) — 红黑 BREAKING // 黑料曝光 扫描线 + 3 拍狗仔快门白闪取景四角标
  // =========================================================================
  function fxPkDirtNuke(ctx, api, t, opts) {
    opts = opts || {};
    var hero = api.getHeroRect();
    var rival = api.getRivalRect();
    var lw = api.isCompact ? 0.7 : 1;
    var fade = t < 0.78 ? 1 : (1 - easeInCubic(seg(t, 0.78, 1.0)));

    ctx.save();
    // 1) 右屏红黑故障扫描线与 RGB 色差撕裂条（面部中区降透明，边带强撕裂）
    var bars = api.isCompact ? 6 : 12;
    for (var i = 0; i < bars; i++) {
      var seed = Math.floor(t * 26) * 17 + i * 31;
      var yFrac = rand(seed);
      var inFaceBand = yFrac > 0.12 && yFrac < 0.48;
      var by = rival.y + yFrac * Math.max(12, rival.h - 10);
      var bh = (2.5 + rand(seed + 5) * (inFaceBand ? 3.5 : 7.5)) * lw;
      var bx = rival.x + (rand(seed + 9) - 0.5) * 18;
      var barW = rival.w * (0.45 + rand(seed + 11) * 0.55);
      ctx.globalAlpha = (inFaceBand ? 0.22 : 0.86) * fade;
      // RGB 错位撕裂双条
      ctx.fillStyle = '#00F5D4';
      ctx.fillRect(bx - 3 * lw, by, barW, bh * 0.65);
      ctx.fillStyle = i % 3 === 0 ? '#FF1F4B' : (i % 3 === 1 ? INK : '#FF176B');
      ctx.fillRect(bx, by, barW, bh);
    }

    // 2) 全幅顶部红黑 BREAKING // 黑料曝光 警戒封条（停靠顶缘，绝不遮脸）
    var bannerY = hero.y + 16;
    var slide = easeOutExpo(seg(t, 0, 0.20));
    var bw = Math.min(hero.w * 0.94, 356 * lw) * slide;
    var bh2 = 23 * lw;
    var bx2 = clamp(rival.cx - bw * 0.5, hero.x + 6, hero.x + hero.w - bw - 6);

    ctx.globalAlpha = fade;
    ctx.fillStyle = INK;
    ctx.fillRect(bx2, bannerY - bh2 * 0.5, bw, bh2);
    ctx.strokeStyle = '#FF1F4B';
    ctx.lineWidth = 2.2 * lw;
    ctx.strokeRect(bx2, bannerY - bh2 * 0.5, bw, bh2);
    if (slide > 0.45) {
      drawDarkOutlinedText(ctx, String((opts.label) || 'BREAKING // 黑料曝光').slice(0, 20), bx2 + bw * 0.5, bannerY + 0.5, '900 ' + Math.round(11.5 * lw) + 'px Consolas,monospace', '#FF1F4B', INK, 'center');
    }

    // 3) 3 拍狗仔快门白闪（含深墨外衬取景四角标，脸区叠层 <= 0.22 防糊脸）
    var f1 = t >= 0.18 && t < 0.27 ? Math.sin(seg(t, 0.18, 0.27) * Math.PI) : 0;
    var f2 = t >= 0.44 && t < 0.53 ? Math.sin(seg(t, 0.44, 0.53) * Math.PI) : 0;
    var f3 = t >= 0.68 && t < 0.77 ? Math.sin(seg(t, 0.68, 0.77) * Math.PI) : 0;
    var fl = Math.max(f1, f2, f3);
    if (fl > 0.02) {
      // 脸区安全柔和瞬白（<= 0.22）
      ctx.globalAlpha = 0.22 * fl;
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(rival.x, rival.y, rival.w, rival.h);

      // 高对比快门取景框四角标（深墨外衬 #07080B + 锐白内线）
      var pad = 5 * lw;
      var cr = Math.min(20, rival.w * 0.16) * lw;
      var x1 = rival.x + pad, y1 = rival.y + pad;
      var x2 = rival.x + rival.w - pad, y2 = rival.y + rival.h - pad;
      var traceFinder = function () {
        ctx.beginPath();
        ctx.moveTo(x1, y1 + cr); ctx.lineTo(x1, y1); ctx.lineTo(x1 + cr, y1);
        ctx.moveTo(x2 - cr, y1); ctx.lineTo(x2, y1); ctx.lineTo(x2, y1 + cr);
        ctx.moveTo(x1, y2 - cr); ctx.lineTo(x1, y2); ctx.lineTo(x1 + cr, y2);
        ctx.moveTo(x2 - cr, y2); ctx.lineTo(x2, y2); ctx.lineTo(x2, y2 - cr);
        ctx.stroke();
      };
      ctx.globalAlpha = 0.96 * fl;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 5.4 * lw;
      traceFinder();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2.4 * lw;
      traceFinder();

      // 右上角红点 REC 指示
      ctx.fillStyle = '#FF1F4B';
      ctx.beginPath();
      ctx.arc(x2 - 10 * lw, y1 + 10 * lw, 3.6 * lw, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.4 * lw;
      ctx.stroke();
    }
    ctx.restore();
  }
  fxPkDirtNuke.defaultDuration = 1250;

  // =========================================================================
  // 4. pk_counter_clash (900ms) — 中缝电青/洋红高压碰撞 + 45ms 反色顿帧 + 斜切 STEAL // COUNTER
  // =========================================================================
  function fxPkCounterClash(ctx, api, t, opts) {
    opts = opts || {};
    var hero = api.getHeroRect();
    var splitX = api.getSplitX(opts.splitPct);
    var cy = hero.cy;
    var lw = api.isCompact ? 0.7 : 1;

    ctx.save();
    // 1) 电青 vs 洋红高压电弧中缝对撞 (0 ~ 0.44)
    if (t < 0.46) {
      var p1 = seg(t, 0, 0.42);
      var fSeed = Math.floor(t * 32);
      var bolts = api.isCompact ? 2 : 3;
      for (var k = 0; k < bolts; k++) {
        var yOff = (k - (bolts - 1) * 0.5) * 20;
        drawJaggedBolt(ctx, hero.x + 12, cy + yOff, splitX, cy, 5, 14 * lw, fSeed + k * 19, '#00F5D4', '#FFFFFF', lw);
        drawJaggedBolt(ctx, hero.x + hero.w - 12, cy + yOff, splitX, cy, 5, 14 * lw, fSeed + k * 37, '#FF176B', '#FFFFFF', lw);
      }
      api.drawGlowStamp(ctx, splitX, cy, (34 + 30 * p1) * lw, '#FFFFFF', 0.75);
    }

    // 2) 45ms 高对比反色顿帧 (0.39 ~ 0.44 ≈ 45ms/900ms，仅锁定中缝与边缘，脸区 <= 0.22)
    if (t >= 0.39 && t < 0.445) {
      var invert = t < 0.418;
      ctx.globalAlpha = 0.20;
      ctx.fillStyle = invert ? '#FFFFFF' : INK;
      ctx.fillRect(hero.x, hero.y, hero.w, hero.h);

      ctx.globalAlpha = 0.96;
      ctx.fillStyle = invert ? INK : '#00F5D4';
      ctx.fillRect(splitX - 4 * lw, hero.y, 8 * lw, hero.h);
      ctx.strokeStyle = invert ? '#00F5D4' : '#FF176B';
      ctx.lineWidth = 4 * lw;
      ctx.strokeRect(hero.x + 2, hero.y + 2, hero.w - 4, hero.h - 4);
    }

    // 3) 击碎意图贴纸 + 右推冲击波 + 斜切 STEAL // COUNTER 硬边印章 (0.44 ~ 1.0)
    if (t >= 0.44) {
      var p2 = seg(t, 0.44, 1.0);
      var fade2 = 1 - easeInCubic(seg(p2, 0.58, 1.0));
      var pushX = lerp(splitX, hero.x + hero.w - 14, easeOutExpo(p2));

      ctx.globalAlpha = fade2;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 7.4 * lw;
      ctx.beginPath();
      ctx.moveTo(pushX - 18 * lw, hero.y + 8);
      ctx.quadraticCurveTo(pushX + 28 * lw, cy, pushX - 18 * lw, hero.y + hero.h - 8);
      ctx.stroke();
      ctx.strokeStyle = '#00F5D4';
      ctx.lineWidth = 3.6 * lw;
      ctx.stroke();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.4 * lw;
      ctx.stroke();

      var stampText = String(opts.label || 'STEAL // COUNTER').slice(0, 20);
      drawSkewStamp(ctx, stampText, clamp(splitX, hero.x + 95 * lw, hero.x + hero.w - 95 * lw), hero.y + 20, 178 * lw, 24 * lw, INK, '#00F5D4', '#FFE28A', fade2, lw);
    }
    ctx.restore();
  }
  fxPkCounterClash.defaultDuration = 900;

  // =========================================================================
  // 5. pk_snipe_countdown (1100ms) — 心跳红青脉冲 + 45ms 反色顿帧 + 斜切 STEAL // COUNTER 激光推进
  // =========================================================================
  function fxPkSnipeCountdown(ctx, api, t, opts) {
    opts = opts || {};
    var hero = api.getHeroRect();
    var rival = api.getRivalRect();
    var splitX = api.getSplitX(opts.splitPct);
    var cy = hero.cy;
    var lw = api.isCompact ? 0.7 : 1;

    ctx.save();
    // 1) 心跳红青边缘脉冲 + 中缝雷达扩散环 + 准星骤缩 (0 ~ 0.50)
    if (t < 0.52) {
      var p1 = seg(t, 0, 0.50);
      var fade1 = 1 - easeInCubic(seg(t, 0.44, 0.52));
      var pulseEdge = 0.45 + 0.55 * Math.abs(Math.sin(t * 24));
      ctx.globalAlpha = 0.85 * fade1 * pulseEdge;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 5 * lw;
      ctx.strokeRect(hero.x + 2, hero.y + 2, hero.w - 4, hero.h - 4);
      ctx.strokeStyle = Math.floor(t * 14) % 2 === 0 ? '#FF1F4B' : '#00F5D4';
      ctx.lineWidth = 2.4 * lw;
      ctx.strokeRect(hero.x + 2, hero.y + 2, hero.w - 4, hero.h - 4);

      for (var r = 0; r < 3; r++) {
        var rp = (p1 * 1.5 + r * 0.33) % 1;
        var rad = (12 + rp * 60) * lw;
        ctx.globalAlpha = (1 - rp) * 0.85 * fade1;
        ctx.strokeStyle = r % 2 === 0 ? '#FF1F4B' : '#00F5D4';
        ctx.lineWidth = 2.2 * lw;
        ctx.beginPath(); ctx.arc(splitX, cy, rad, 0, TAU); ctx.stroke();
      }
      var lockR = lerp(48, 15, easeOutCubic(p1)) * lw;
      ctx.globalAlpha = fade1;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4.4 * lw;
      ctx.beginPath();
      ctx.arc(splitX, cy, lockR, 0, TAU);
      ctx.moveTo(splitX - lockR - 10, cy); ctx.lineTo(splitX - lockR + 5, cy);
      ctx.moveTo(splitX + lockR - 5, cy); ctx.lineTo(splitX + lockR + 10, cy);
      ctx.stroke();
      ctx.strokeStyle = '#FFE28A';
      ctx.lineWidth = 2.0 * lw;
      ctx.stroke();
    }

    // 2) 45ms 高对比反色顿帧 (0.475 ~ 0.516 ≈ 45ms/1100ms，脸区 <= 0.22)
    if (t >= 0.475 && t < 0.52) {
      var inv = t < 0.498;
      ctx.globalAlpha = 0.20;
      ctx.fillStyle = inv ? '#FFFFFF' : INK;
      ctx.fillRect(hero.x, hero.y, hero.w, hero.h);
      ctx.globalAlpha = 0.96;
      ctx.fillStyle = inv ? INK : '#FF176B';
      ctx.fillRect(splitX - 4 * lw, hero.y, 8 * lw, hero.h);
    }

    // 3) 青金激光横扫推进 + 斜切 STEAL // COUNTER 印章 (0.48 ~ 1.0)
    if (t >= 0.48) {
      var p2 = seg(t, 0.48, 1.0);
      var fade2 = 1 - easeInCubic(seg(p2, 0.65, 1.0));
      var beamX = lerp(splitX, rival.x + rival.w - 8, easeOutExpo(seg(p2, 0, 0.45)));
      var beamW = (13 - p2 * 7.5) * lw;
      var beamY = hero.y + hero.h * 0.72;

      ctx.globalAlpha = fade2;
      ctx.strokeStyle = INK;
      ctx.lineWidth = beamW + 6 * lw;
      ctx.beginPath(); ctx.moveTo(hero.x + 12, beamY); ctx.lineTo(beamX, beamY); ctx.stroke();
      ctx.strokeStyle = '#00F5D4';
      ctx.lineWidth = beamW;
      ctx.stroke();
      ctx.strokeStyle = '#FFE28A';
      ctx.lineWidth = Math.max(2, beamW * 0.42);
      ctx.stroke();
      api.drawGlowStamp(ctx, beamX, beamY, 34 * lw, '#00F5D4', 0.75 * fade2);

      var sLabel = String(opts.label || 'STEAL // COUNTER').slice(0, 20);
      drawSkewStamp(ctx, sLabel, clamp(splitX, hero.x + 95 * lw, hero.x + hero.w - 95 * lw), hero.y + 20, 178 * lw, 24 * lw, INK, '#FF1F4B', '#FFE28A', fade2, lw);
    }
    ctx.restore();
  }
  fxPkSnipeCountdown.defaultDuration = 1100;

  // ---------- 注册与引擎导出 ----------
  function registerStageFx(id, fn) {
    if (!id || typeof fn !== 'function') return false;
    RECIPES[String(id)] = fn;
    return true;
  }

  function listStageFx() {
    return Object.keys(RECIPES);
  }

  function stop(containerEl) {
    var st = getInstance(containerEl, false);
    if (!st) return;
    var caf = (st.win && st.win.cancelAnimationFrame) || window.cancelAnimationFrame;
    if (st.rafId) {
      caf(st.rafId);
      st.rafId = 0;
    }
    var pending = st.anims.splice(0, st.anims.length);
    for (var i = 0; i < pending.length; i++) {
      try { pending[i].resolve({ stopped: true, id: pending[i].id }); } catch (_) {}
    }
    if (st.ctx) st.ctx.clearRect(0, 0, st.w, st.h);
  }

  function clear(containerEl) {
    var st = getInstance(containerEl, false);
    if (!st) return;
    stop(containerEl);
    var caf = (st.win && st.win.cancelAnimationFrame) || window.cancelAnimationFrame;
    if (st.resizeRaf) {
      caf(st.resizeRaf);
      st.resizeRaf = 0;
    }
    if (st.ro) {
      try { st.ro.disconnect(); } catch (_) {}
      st.ro = null;
    } else if (st.scheduleResize && st.win && st.win.removeEventListener) {
      try { st.win.removeEventListener('resize', st.scheduleResize); } catch (_) {}
    }
    if (st.doc && st.onVisibilityChange) {
      try { st.doc.removeEventListener('visibilitychange', st.onVisibilityChange); } catch (_) {}
    }
    if (st.canvas) {
      st.canvas.width = 0;
      st.canvas.height = 0;
    }
    if (INSTANCES) INSTANCES.delete(containerEl);
    else if (containerEl) containerEl.__njNeonStageFxInst = null;
  }

  function play(containerEl, fxId, opts) {
    opts = opts || {};
    if (!containerEl || checkGlobalFxOff(containerEl)) {
      return Promise.resolve({ skipped: true, reason: 'fx_off', id: fxId });
    }
    var fn = RECIPES[String(fxId || '')];
    if (typeof fn !== 'function') {
      return Promise.resolve({ skipped: true, reason: 'unknown_fx', id: fxId });
    }
    var st = getInstance(containerEl, true);
    if (!st || !st.ctx) return Promise.resolve({ skipped: true, reason: 'no_ctx', id: fxId });
    st.syncSize();
    var dur = Number(opts.duration) > 0 ? Number(opts.duration) : (Number(fn.defaultDuration) || 1000);
    var api = buildApi(st, opts);

    return new Promise(function (resolve) {
      st.anims.push({
        id: String(fxId),
        fn: fn,
        opts: opts,
        api: api,
        dur: dur,
        elapsed: 0,
        lastNow: (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now(),
        resolve: resolve
      });
      startLoop(st);
    });
  }

  registerStageFx('pk_rocket_airdrop', fxPkRocketAirdrop);
  registerStageFx('pk_sc_barrage', fxPkScBarrage);
  registerStageFx('pk_dirt_nuke', fxPkDirtNuke);
  registerStageFx('pk_counter_clash', fxPkCounterClash);
  registerStageFx('pk_snipe_countdown', fxPkSnipeCountdown);

  function drainPending(host) {
    var q = host && host.__njNeonStageFxPending;
    if (!q || typeof q !== 'object') return;
    if (Array.isArray(q)) {
      for (var i = 0; i < q.length; i++) {
        var item = q[i];
        if (Array.isArray(item) && item.length >= 2 && typeof item[1] === 'function') {
          registerStageFx(item[0], item[1]);
        } else if (item && typeof item === 'object' && item.id && typeof item.fn === 'function') {
          registerStageFx(item.id, item.fn);
        }
      }
    } else {
      Object.keys(q).forEach(function (id) {
        if (typeof q[id] === 'function') registerStageFx(id, q[id]);
      });
    }
    host.__njNeonStageFxPending = null;
  }

  var apiObj = {
    registerStageFx: registerStageFx,
    listStageFx: listStageFx,
    play: play,
    setSpeedScale: function (s) {
      var n = Number(s);
      if (isFinite(n) && n > 0) speedScale = clamp(n, 0.1, 4);
    },
    stop: stop,
    clear: clear
  };

  P.ChordNeonStageFx = apiObj;
  if (window !== P) window.ChordNeonStageFx = apiObj;
  drainPending(P);
  if (window !== P) drainPending(window);
})(typeof window !== 'undefined' ? window : globalThis);

    /* >>> MODULE: 04d_showdown_band_fx.js >>> */
/**
 * 04d_showdown_band_fx.js
 * 极乐霓虹界 · Livehouse 偶像与乐队实机舞台特效包（Group B · 5 大特效）
 * 遵循 IDOL_STAGE_FX_CONTRACT.md：
 * - 兼顾合包单一 IIFE 与独立 HTML 直接引入，注册至 P.ChordNeonStageFx 或暂存 P.__njNeonStageFxPending
 * - 精准锚定 api.getMemberRect(0..3) 与 api.getRivalRect()，暗浅双模带深墨外衬、追光与彩带不糊脸
 * - 零跨区角色名、零逐帧模糊阴影、单帧 save/restore 为 0（<= 6），Node 无 DOM 自动安全 no-op
 */
(function initNeonShowdownBandFx(rootHost) {
  'use strict';

  const TAU = Math.PI * 2;
  const C_CYAN = '#00F5D4';
  const C_PINK = '#FF2E93';
  const C_GOLD = '#FFD166';
  const C_VIOLET = '#A855F7';
  const C_CRIMSON = '#FF1F4B';
  const C_SILVER = '#E2E8F0';
  const C_WHITE = '#FFFFFF';
  const C_INK = '#07080B';
  const C_INK_RED = '#260610';
  const C_INK_GOLD = '#2B1904';

  const BAND_COLORS = [C_CYAN, C_PINK, C_GOLD, C_VIOLET];
  const LIGHT_BEAM_COLORS = [C_CYAN, C_PINK, C_GOLD, C_CYAN];
  const STICK_COLORS = [C_CYAN, C_PINK, C_GOLD];
  const RAY_COLORS = [C_CYAN, C_GOLD, C_PINK];
  const CONF_COLORS = [C_SILVER, C_GOLD, C_CYAN, C_PINK];
  const REUSE_MEMBERS = [null, null, null, null];
  const REUSE_CRACK_X = new Float32Array(20);
  const REUSE_CRACK_Y = new Float32Array(20);

  // ---------- 轻量数学与色彩工具 ----------
  function clamp(v, lo, hi) {
    return v < lo ? lo : (v > hi ? hi : v);
  }
  function clamp01(v) {
    return v <= 0 ? 0 : (v >= 1 ? 1 : v);
  }
  function lerp(a, b, t) {
    return a + (b - a) * t;
  }
  function seg(t, a, b) {
    if (b <= a) return t >= b ? 1 : 0;
    return clamp01((t - a) / (b - a));
  }
  function easeOutCubic(t) {
    t = clamp01(t);
    return 1 - Math.pow(1 - t, 3);
  }
  function easeInCubic(t) {
    t = clamp01(t);
    return t * t * t;
  }
  function easeOutExpo(t) {
    t = clamp01(t);
    return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t);
  }
  function easeInOutQuad(t) {
    t = clamp01(t);
    return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  }

  function safeRand(api, seed) {
    if (api && typeof api.rand === 'function') {
      const v = api.rand(seed);
      if (isFinite(v)) return v - Math.floor(v);
    }
    const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
    return x - Math.floor(x);
  }

  function hexToRgba(hex, alpha) {
    const a = clamp01(alpha == null ? 1 : alpha);
    if (typeof hex !== 'string') return 'rgba(226,232,240,' + a.toFixed(3) + ')';
    const s = hex.trim();
    if (s.indexOf('rgb') === 0) return s;
    const h = s.charAt(0) === '#' ? s.slice(1) : s;
    const full = h.length === 3 ? (h[0] + h[0] + h[1] + h[1] + h[2] + h[2]) : h;
    const n = parseInt(full, 16);
    if (full.length !== 6 || isNaN(n)) return 'rgba(226,232,240,' + a.toFixed(3) + ')';
    return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a.toFixed(3) + ')';
  }

  // ---------- 安全 API 封装 ----------
  function safeMemberRect(api, idx, total) {
    const n = Math.max(1, Math.min(4, Math.round(Number(total) || 4)));
    const safeIdx = clamp(Math.round(Number(idx) || 0), 0, n - 1);
    if (api && typeof api.getMemberRect === 'function') {
      const r = api.getMemberRect(safeIdx);
      if (r && isFinite(r.cx) && isFinite(r.cy) && r.w > 4) return r;
    }
    const w = (api && api.w) || 680;
    const h = (api && api.h) || 320;
    const bandW = w * 0.68;
    const cw = bandW / n;
    const x = 16 + safeIdx * cw;
    const y = h * 0.16;
    const ch = h * 0.66;
    return { x, y, w: cw - 8, h: ch, cx: x + (cw - 8) * 0.5, cy: y + ch * 0.5 };
  }

  function safeRivalRect(api) {
    if (api && typeof api.getRivalRect === 'function') {
      const r = api.getRivalRect();
      if (r && isFinite(r.cx) && isFinite(r.cy) && r.w > 4) return r;
    }
    const w = (api && api.w) || 680;
    const h = (api && api.h) || 320;
    const rw = w * 0.24;
    const rh = h * 0.66;
    const x = w - rw - 14;
    const y = h * 0.16;
    return { x, y, w: rw, h: rh, cx: x + rw * 0.5, cy: y + rh * 0.5 };
  }

  function safeHeroRect(api) {
    if (api && typeof api.getHeroRect === 'function') {
      const r = api.getHeroRect();
      if (r && isFinite(r.cx) && isFinite(r.cy) && r.w > 4) return r;
    }
    const w = (api && api.w) || 680;
    const h = (api && api.h) || 320;
    return { x: 0, y: 0, w, h, cx: w * 0.5, cy: h * 0.5 };
  }

  function safeGlow(api, ctx, x, y, r, color, alpha) {
    if (r <= 0.5 || alpha <= 0.005) return;
    if (api && typeof api.drawGlowStamp === 'function') {
      api.drawGlowStamp(ctx, x, y, r, color, alpha);
      return;
    }
    ctx.fillStyle = hexToRgba(color, alpha * 0.34);
    ctx.beginPath();
    ctx.arc(x, y, r * 0.55, 0, TAU);
    ctx.fill();
  }

  // ---------- 通用高对比绘制原语（0 save/restore、暗浅双模清晰） ----------
  function tracePoly(ctx, cx, cy, r, sides, rot, yScale) {
    const sy = yScale == null ? 1 : yScale;
    ctx.beginPath();
    for (let i = 0; i < sides; i++) {
      const a = rot + (i / sides) * TAU;
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r * sy;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }

  function drawCrossStar(ctx, x, y, armLen, thickness, rot, color, inkColor, alpha) {
    if (alpha <= 0.01 || armLen <= 1) return;
    for (let d = 0; d < 2; d++) {
      const a = rot + d * Math.PI * 0.5;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      const nx = -sa;
      const ny = ca;

      // 深墨外衬防浅色背景发白
      ctx.fillStyle = hexToRgba(inkColor || C_INK, alpha * 0.84);
      ctx.beginPath();
      ctx.moveTo(x - ca * (armLen + 2), y - sa * (armLen + 2));
      ctx.lineTo(x + nx * (thickness * 1.48), y + ny * (thickness * 1.48));
      ctx.lineTo(x + ca * (armLen + 2), y + sa * (armLen + 2));
      ctx.lineTo(x - nx * (thickness * 1.48), y - ny * (thickness * 1.48));
      ctx.closePath();
      ctx.fill();

      // 主色光芒
      ctx.fillStyle = hexToRgba(color, alpha * 0.95);
      ctx.beginPath();
      ctx.moveTo(x - ca * armLen, y - sa * armLen);
      ctx.lineTo(x + nx * thickness, y + ny * thickness);
      ctx.lineTo(x + ca * armLen, y + sa * armLen);
      ctx.lineTo(x - nx * thickness, y - ny * thickness);
      ctx.closePath();
      ctx.fill();

      // 纯白锐芯
      ctx.fillStyle = hexToRgba(C_WHITE, alpha);
      ctx.beginPath();
      ctx.moveTo(x - ca * armLen * 0.8, y - sa * armLen * 0.8);
      ctx.lineTo(x + nx * thickness * 0.42, y + ny * thickness * 0.42);
      ctx.lineTo(x + ca * armLen * 0.8, y + sa * armLen * 0.8);
      ctx.lineTo(x - nx * thickness * 0.42, y - ny * thickness * 0.42);
      ctx.closePath();
      ctx.fill();
    }
  }

  function drawSpotlightCone(ctx, api, ox, oy, tx, ty, spreadHalfW, color, alpha, isLight, lw) {
    if (alpha <= 0.006) return;
    // 顶部灯头窄口 -> 底部宽光锥（双光束叠加面部区仍 <= 0.21，绝不糊脸）
    const topHalf = Math.max(4, 7 * lw);
    const fillAlpha = (isLight ? 0.08 : 0.11) * alpha;
    ctx.fillStyle = hexToRgba(color, fillAlpha);
    ctx.beginPath();
    ctx.moveTo(ox - topHalf, oy);
    ctx.lineTo(ox + topHalf, oy);
    ctx.lineTo(tx + spreadHalfW, ty);
    ctx.lineTo(tx - spreadHalfW, ty);
    ctx.closePath();
    ctx.fill();

    // 清晰两侧光束边界（浅色模式加极细深墨描边提清晰度）
    if (isLight) {
      ctx.strokeStyle = hexToRgba(C_INK, alpha * 0.24);
      ctx.lineWidth = 2.2 * lw;
      ctx.beginPath();
      ctx.moveTo(ox - topHalf, oy);
      ctx.lineTo(tx - spreadHalfW, ty);
      ctx.moveTo(ox + topHalf, oy);
      ctx.lineTo(tx + spreadHalfW, ty);
      ctx.stroke();
    }
    ctx.strokeStyle = hexToRgba(color, alpha * 0.48);
    ctx.lineWidth = 1.2 * lw;
    ctx.beginPath();
    ctx.moveTo(ox - topHalf, oy);
    ctx.lineTo(tx - spreadHalfW, ty);
    ctx.moveTo(ox + topHalf, oy);
    ctx.lineTo(tx + spreadHalfW, ty);
    ctx.stroke();

    // 顶部桁架灯头光晕
    safeGlow(api, ctx, ox, oy + 4, 24 * lw, color, alpha * 0.65);
  }

  function drawNoteGlyph(ctx, x, y, size, color, alpha, lw) {
    if (alpha <= 0.01) return;
    const r = size * 0.36;
    // 深墨外衬
    ctx.fillStyle = hexToRgba(C_INK, alpha * 0.85);
    ctx.beginPath();
    ctx.arc(x, y, r + 1.5 * lw, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = hexToRgba(C_INK, alpha * 0.85);
    ctx.lineWidth = 3.2 * lw;
    ctx.beginPath();
    ctx.moveTo(x + r * 0.7, y);
    ctx.lineTo(x + r * 0.7, y - size * 1.15);
    ctx.lineTo(x + r * 0.7 + size * 0.58, y - size * 0.85);
    ctx.stroke();

    // 亮色音符主体
    ctx.fillStyle = hexToRgba(color, alpha);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = hexToRgba(C_WHITE, alpha * 0.95);
    ctx.lineWidth = 1.5 * lw;
    ctx.beginPath();
    ctx.moveTo(x + r * 0.7, y);
    ctx.lineTo(x + r * 0.7, y - size * 1.15);
    ctx.lineTo(x + r * 0.7 + size * 0.58, y - size * 0.85);
    ctx.stroke();
  }

  function drawPickGlyph(ctx, x, y, size, rot, color, alpha, lw) {
    if (alpha <= 0.01) return;
    tracePoly(ctx, x, y, size, 3, rot, 1);
    ctx.fillStyle = hexToRgba(C_INK_GOLD, alpha * 0.88);
    ctx.fill();
    ctx.strokeStyle = hexToRgba(C_INK, alpha * 0.9);
    ctx.lineWidth = 2.4 * lw;
    ctx.stroke();

    tracePoly(ctx, x, y, size * 0.78, 3, rot, 1);
    ctx.fillStyle = hexToRgba(color, alpha * 0.95);
    ctx.fill();
    ctx.strokeStyle = hexToRgba(C_WHITE, alpha * 0.9);
    ctx.lineWidth = 1.0 * lw;
    ctx.stroke();
  }

  // =========================================================================
  // 1. band_light_sea (1150ms) — 全场应援灯海波浪 & 摇滚声浪
  // =========================================================================
  function fxBandLightSea(ctx, api, t, opts) {
    const w = (api && api.w) || 680;
    const h = (api && api.h) || 320;
    const isCompact = !!(api && api.isCompact);
    const isLight = !!(api && api.isLight) || !!(opts && opts.isLight);
    const lw = isCompact ? 0.75 : 1;
    const memberCount = clamp(Math.round(Number(opts && opts.memberCount) || 4), 1, 4);

    const env = easeOutCubic(seg(t, 0, 0.14)) * (1 - easeInCubic(seg(t, 0.82, 1)));
    if (env <= 0.005) return;

    // 1) 顶部桁架 4 道交错旋转聚光灯束扫过 4 位乐手（绝不糊脸）
    for (let b = 0; b < 4; b++) {
      const mIdx = b % memberCount;
      const rm = safeMemberRect(api, mIdx, memberCount);
      const ox = w * (0.16 + b * 0.226);
      const oy = 0;
      const sweep = Math.sin(t * TAU * 1.35 + b * 1.55) * (rm.w * 0.75);
      const tx = clamp(rm.cx + sweep, 18, w - 18);
      const ty = h;
      const spreadW = Math.max(26, rm.w * 0.42);
      drawSpotlightCone(ctx, api, ox, oy, tx, ty, spreadW, LIGHT_BEAM_COLORS[b], env * 0.92, isLight, lw);
    }

    // 2) 底部摇滚声浪双色波形丝带（紧贴底沿，不遮挡乐手卡）
    const waveY = h - (isCompact ? 26 : 34);
    const segs = isCompact ? 24 : 44;
    const beatAmp = (6 + 5 * Math.abs(Math.sin(t * TAU * 3.5))) * lw * env;
    for (let pass = 0; pass < 3; pass++) {
      ctx.beginPath();
      for (let i = 0; i <= segs; i++) {
        const f = i / segs;
        const px = lerp(12, w - 12, f);
        const py = waveY + Math.sin(f * TAU * 3.2 - t * 14) * beatAmp + Math.cos(f * TAU * 7.0 + t * 9) * (beatAmp * 0.35);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      if (pass === 0) {
        ctx.strokeStyle = hexToRgba(C_INK, env * 0.72);
        ctx.lineWidth = 4.6 * lw;
      } else if (pass === 1) {
        ctx.strokeStyle = hexToRgba(C_CYAN, env * 0.85);
        ctx.lineWidth = 2.4 * lw;
      } else {
        ctx.strokeStyle = hexToRgba(C_GOLD, env * 0.9);
        ctx.lineWidth = 1.1 * lw;
      }
      ctx.stroke();
    }

    // 3) 舞台底沿 48~64 根（窄屏 28 根）青/洋红/鎏金三色应援棒灯海波浪
    const stickCount = isCompact ? 28 : 56;
    const baseY = h + 2;
    const stickLen = (isCompact ? 24 : 32) * lw;

    ctx.lineCap = 'round';
    for (let i = 0; i < stickCount; i++) {
      const f = stickCount > 1 ? i / (stickCount - 1) : 0.5;
      const bx = lerp(12, w - 12, f) + (safeRand(api, i * 17.3) - 0.5) * 6;
      const by = baseY - safeRand(api, i * 29.1) * (isCompact ? 5 : 8);
      const wavePhase = t * TAU * 2.15 - f * 4.4;
      const ang = -Math.PI * 0.5 + Math.sin(wavePhase) * 0.48;
      const prevAng = -Math.PI * 0.5 + Math.sin(wavePhase - 0.42) * 0.48;
      const col = STICK_COLORS[i % 3];

      const tipX = bx + Math.cos(ang) * stickLen;
      const tipY = by + Math.sin(ang) * stickLen;
      const pTipX = bx + Math.cos(prevAng) * stickLen;
      const pTipY = by + Math.sin(prevAng) * stickLen;

      // 挥动光弧拖尾
      ctx.strokeStyle = hexToRgba(col, env * 0.34);
      ctx.lineWidth = 3.2 * lw;
      ctx.beginPath();
      ctx.moveTo(pTipX, pTipY);
      ctx.quadraticCurveTo(bx + Math.cos((ang + prevAng) * 0.5) * (stickLen * 1.06), by + Math.sin((ang + prevAng) * 0.5) * (stickLen * 1.06), tipX, tipY);
      ctx.stroke();

      // 深墨外衬棒身（浅色盘不发白）
      ctx.strokeStyle = hexToRgba(C_INK, env * 0.86);
      ctx.lineWidth = 4.6 * lw;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(tipX, tipY);
      ctx.stroke();

      // 三色荧光棒身
      ctx.strokeStyle = hexToRgba(col, env * 0.96);
      ctx.lineWidth = 2.6 * lw;
      ctx.stroke();

      // 亮白灯芯
      ctx.strokeStyle = hexToRgba(C_WHITE, env * 0.92);
      ctx.lineWidth = 1.05 * lw;
      ctx.beginPath();
      ctx.moveTo(lerp(bx, tipX, 0.25), lerp(by, tipY, 0.25));
      ctx.lineTo(tipX, tipY);
      ctx.stroke();

      if (i % 7 === 0) {
        safeGlow(api, ctx, tipX, tipY, 22 * lw, col, env * 0.42);
      }
    }
  }
  fxBandLightSea.defaultDuration = 1150;

  // =========================================================================
  // 2. band_solo_spotlight (1050ms) — SOLO/C 位高光 & BATON PASS 接力
  // =========================================================================
  function fxBandSoloSpotlight(ctx, api, t, opts) {
    const isCompact = !!(api && api.isCompact);
    const isLight = !!(api && api.isLight) || !!(opts && opts.isLight);
    const lw = isCompact ? 0.75 : 1;
    const memberCount = clamp(Math.round(Number(opts && opts.memberCount) || 4), 1, 4);

    const toIdx = clamp(Math.round(opts && opts.toIdx != null ? Number(opts.toIdx) : 0), 0, memberCount - 1);
    const hasFrom = opts && opts.fromIdx != null && isFinite(Number(opts.fromIdx));
    const fromIdx = hasFrom ? clamp(Math.round(Number(opts.fromIdx)), 0, memberCount - 1) : toIdx;
    const isBatonPass = hasFrom && fromIdx !== toIdx;

    const rTo = safeMemberRect(api, toIdx, memberCount);
    const rFrom = isBatonPass ? safeMemberRect(api, fromIdx, memberCount) : null;

    const env = easeOutCubic(seg(t, 0, 0.14)) * (1 - easeInCubic(seg(t, 0.80, 1)));
    if (env <= 0.005) return;

    // 1) BATON PASS 弹性电青金双轨接力光带（fromIdx !== toIdx）
    if (isBatonPass && rFrom) {
      const passP = easeInOutQuad(seg(t, 0.04, 0.56));
      const trailFade = 1 - easeInCubic(seg(t, 0.52, 0.78));
      if (passP > 0 && trailFade > 0.01) {
        const sx = rFrom.cx;
        const sy = rFrom.y + rFrom.h * 0.08;
        const ex = rTo.cx;
        const ey = rTo.y + rTo.h * 0.08;
        const midX = (sx + ex) * 0.5;
        const arcLift = Math.max(28, Math.abs(ex - sx) * 0.24);
        const ctrlY = Math.max(10, Math.min(sy, ey) - arcLift);

        const steps = 22;
        const headIdx = Math.max(1, Math.floor(passP * steps));
        const tailIdx = Math.max(0, Math.floor(Math.max(0, passP - 0.55) * steps));

        // 双轨光带（上轨电青、下轨鎏金，带深墨外衬，零逐点对象分配）
        ctx.lineCap = 'round';
        for (let r = 0; r < 2; r++) {
          const railOff = (r === 0 ? -3.5 : 3.5) * lw;
          const railCol = r === 0 ? C_CYAN : C_GOLD;
          const traceRail = () => {
            ctx.beginPath();
            for (let i = tailIdx; i <= headIdx; i++) {
              const f = i / steps;
              const u = 1 - f;
              const px = u * u * sx + 2 * u * f * midX + f * f * ex;
              const py = u * u * sy + 2 * u * f * ctrlY + f * f * ey + railOff;
              if (i === tailIdx) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            }
            ctx.stroke();
          };
          ctx.strokeStyle = hexToRgba(C_INK, trailFade * 0.85);
          ctx.lineWidth = 6.0 * lw;
          traceRail();
          ctx.strokeStyle = hexToRgba(railCol, trailFade * 0.96);
          ctx.lineWidth = 3.2 * lw;
          traceRail();
          ctx.strokeStyle = hexToRgba(C_WHITE, trailFade);
          ctx.lineWidth = 1.2 * lw;
          traceRail();
        }

        // 跃弧彗星光头 + 交棒中段清晰锐利小标「BATON PASS」（贴顶绕开立绘脸区）
        const hu = 1 - passP;
        const headX = hu * hu * sx + 2 * hu * passP * midX + passP * passP * ex;
        const headY = hu * hu * sy + 2 * hu * passP * ctrlY + passP * passP * ey;
        safeGlow(api, ctx, headX, headY, 26 * lw, C_GOLD, trailFade * 0.65);
        drawCrossStar(ctx, headX, headY, 18 * lw, 3.0 * lw, t * 5, C_CYAN, C_INK, trailFade);

        const badgeA = easeOutCubic(seg(t, 0.10, 0.20)) * (1 - easeInCubic(seg(t, 0.52, 0.68)));
        if (badgeA > 0.02) {
          const bw = isCompact ? 86 : 104;
          const bh = isCompact ? 18 : 20;
          const bx = clamp(midX, bw * 0.5 + 8, ((api && api.w) || 680) - bw * 0.5 - 8);
          const by = Math.max(bh * 0.5 + 4, ctrlY - 2);
          ctx.save();
          ctx.globalAlpha = badgeA;
          ctx.translate(bx, by);
          ctx.transform(1, 0, -0.16, 1, 0, 0);
          ctx.fillStyle = C_INK;
          ctx.fillRect(-bw * 0.5 + 2.5, -bh * 0.5 + 2.5, bw, bh);
          ctx.fillStyle = C_INK;
          ctx.fillRect(-bw * 0.5, -bh * 0.5, bw, bh);
          ctx.strokeStyle = C_CYAN;
          ctx.lineWidth = 1.6 * lw;
          ctx.strokeRect(-bw * 0.5, -bh * 0.5, bw, bh);
          ctx.fillStyle = C_GOLD;
          ctx.font = '900 ' + (isCompact ? 10 : 11) + 'px Consolas, "Microsoft YaHei", sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('BATON PASS', 0, 0.5);
          ctx.restore();
        }
      }
    }

    // 2) 顶部垂落电青金追光束精准罩住新 C 位（接力时于落点后全亮）
    const spotIn = isBatonPass ? easeOutExpo(seg(t, 0.36, 0.62)) : easeOutExpo(seg(t, 0, 0.24));
    const spotAlpha = spotIn * (1 - easeInCubic(seg(t, 0.80, 1)));

    if (spotAlpha > 0.01) {
      const coneW = rTo.w * (0.48 + 0.14 * spotIn);
      drawSpotlightCone(ctx, api, rTo.cx, 0, rTo.cx, rTo.y + rTo.h + 4, coneW, C_GOLD, spotAlpha, isLight, lw);
      drawSpotlightCone(ctx, api, rTo.cx, 0, rTo.cx, rTo.y + rTo.h + 4, coneW * 0.68, C_CYAN, spotAlpha * 0.85, isLight, lw);

      // 卡片四角高光瞄准框（仅框边缘，绝不盖脸）
      const pad = 3;
      const br = Math.min(14, rTo.w * 0.18);
      const x1 = rTo.x - pad;
      const y1 = rTo.y - pad;
      const x2 = rTo.x + rTo.w + pad;
      const y2 = rTo.y + rTo.h + pad;
      const traceBrackets = () => {
        ctx.beginPath();
        ctx.moveTo(x1, y1 + br); ctx.lineTo(x1, y1); ctx.lineTo(x1 + br, y1);
        ctx.moveTo(x2 - br, y1); ctx.lineTo(x2, y1); ctx.lineTo(x2, y1 + br);
        ctx.moveTo(x1, y2 - br); ctx.lineTo(x1, y2); ctx.lineTo(x1 + br, y2);
        ctx.moveTo(x2 - br, y2); ctx.lineTo(x2, y2); ctx.lineTo(x2, y2 - br);
        ctx.stroke();
      };
      ctx.strokeStyle = hexToRgba(C_INK, spotAlpha * 0.88);
      ctx.lineWidth = 4.4 * lw;
      traceBrackets();
      ctx.strokeStyle = hexToRgba(C_GOLD, spotAlpha);
      ctx.lineWidth = 2.0 * lw;
      traceBrackets();

      // 3) 底部旋转棱镜星环
      const ringX = rTo.cx;
      const ringY = rTo.y + rTo.h - 4;
      const rx = rTo.w * 0.56 * (0.75 + 0.25 * spotIn);
      const ry = Math.max(9, Math.min(18, rTo.h * 0.13));

      safeGlow(api, ctx, ringX, ringY, rx * 1.1, C_CYAN, spotAlpha * 0.42);
      ctx.strokeStyle = hexToRgba(C_INK, spotAlpha * 0.82);
      ctx.lineWidth = 4.0 * lw;
      ctx.beginPath();
      ctx.ellipse(ringX, ringY, rx, ry, 0, 0, TAU);
      ctx.stroke();
      ctx.strokeStyle = hexToRgba(C_CYAN, spotAlpha * 0.96);
      ctx.lineWidth = 1.9 * lw;
      ctx.stroke();

      tracePoly(ctx, ringX, ringY, rx * 0.88, 6, t * 3.8, ry / Math.max(1, rx));
      if (isLight) {
        ctx.strokeStyle = hexToRgba(C_INK, spotAlpha * 0.85);
        ctx.lineWidth = 3.0 * lw;
        ctx.stroke();
      }
      ctx.strokeStyle = hexToRgba(C_GOLD, spotAlpha * 0.95);
      ctx.lineWidth = 1.4 * lw;
      ctx.stroke();

      // 落入新 C 位迸出的环绕星火
      const sparkStart = isBatonPass ? 0.50 : 0.14;
      const sparkP = seg(t, sparkStart, sparkStart + 0.42);
      if (sparkP > 0 && sparkP < 1) {
        const sc = isCompact ? 7 : 14;
        const sa = 1 - easeInCubic(sparkP);
        for (let s = 0; s < sc; s++) {
          const ang = (s / sc) * TAU + safeRand(api, s * 13.7) * 0.4;
          const dist = (14 + 44 * easeOutCubic(sparkP)) * lw;
          const sx = rTo.cx + Math.cos(ang) * dist;
          const sy = rTo.y + rTo.h * 0.78 + Math.sin(ang) * dist * 0.45;
          drawCrossStar(ctx, sx, sy, (5 + 5 * (1 - sparkP)) * lw, 1.5 * lw, ang, s % 2 === 0 ? C_GOLD : C_CYAN, C_INK, sa);
        }
      }
    }
  }
  fxBandSoloSpotlight.defaultDuration = 1050;

  // =========================================================================
  // 3. band_guitar_shred (1250ms) — 鎏金绝活·电吉他/主唱过载音爆
  // =========================================================================
  function fxBandGuitarShred(ctx, api, t, opts) {
    const isCompact = !!(api && api.isCompact);
    const lw = isCompact ? 0.75 : 1;
    const memberCount = clamp(Math.round(Number(opts && opts.memberCount) || 4), 1, 4);
    const soloIdx = clamp(Math.round(opts && opts.toIdx != null ? Number(opts.toIdx) : (opts && opts.fromIdx != null ? Number(opts.fromIdx) : 0)), 0, memberCount - 1);

    const rSolo = safeMemberRect(api, soloIdx, memberCount);
    const rRival = safeRivalRect(api);
    const sx = rSolo.cx;
    const sy = rSolo.cy;
    const rx = rRival.cx;
    const ry = rRival.cy;
    const aimAng = Math.atan2(ry - sy, rx - sx);

    const env = easeOutCubic(seg(t, 0, 0.10)) * (1 - easeInCubic(seg(t, 0.84, 1)));
    if (env <= 0.005) return;

    // 1) 自选中 C 位爆发 3 道鎏金 + 电青高频锯齿 EQ 声浪弧
    for (let wIdx = 0; wIdx < 3; wIdx++) {
      const wp = seg(t, wIdx * 0.14, wIdx * 0.14 + 0.50);
      if (wp <= 0 || wp >= 1) continue;
      const wa = Math.sin(wp * Math.PI);
      const rad = (24 + 120 * easeOutCubic(wp)) * lw;
      const span = 1.35;
      const pts = isCompact ? 18 : 28;
      const col = wIdx % 2 === 0 ? C_GOLD : C_CYAN;

      const traceEqArc = () => {
        ctx.beginPath();
        for (let i = 0; i <= pts; i++) {
          const f = i / pts;
          const a = aimAng - span * 0.5 + f * span;
          const saw = ((i % 2 === 0 ? 1 : -1) * (6 + 9 * Math.sin(f * Math.PI)) * lw) * (1 - wp * 0.35);
          const rr = rad + saw;
          const px = sx + Math.cos(a) * rr;
          const py = sy + Math.sin(a) * rr;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
      };
      ctx.lineJoin = 'miter';
      ctx.strokeStyle = hexToRgba(C_INK_GOLD, wa * 0.86);
      ctx.lineWidth = 5.4 * lw;
      traceEqArc();
      ctx.strokeStyle = hexToRgba(col, wa * 0.96);
      ctx.lineWidth = 2.8 * lw;
      traceEqArc();
      ctx.strokeStyle = hexToRgba(C_WHITE, wa);
      ctx.lineWidth = 1.15 * lw;
      traceEqArc();
    }

    // 2) 飞溅拨片与发光音符火花（自 C 位向宿敌方向弧线迸发）
    const pCount = isCompact ? 9 : 18;
    for (let i = 0; i < pCount; i++) {
      const delay = (i / pCount) * 0.32;
      const lp = seg(t, 0.06 + delay, 0.72 + delay);
      if (lp <= 0 || lp >= 1) continue;
      const pa = Math.sin(lp * Math.PI);
      const spread = (safeRand(api, i * 21.7) - 0.5) * 1.15;
      const ang = aimAng + spread;
      const dist = (24 + (135 + safeRand(api, i * 37.3) * 95) * easeOutCubic(lp)) * lw;
      const px = sx + Math.cos(ang) * dist;
      const py = sy + Math.sin(ang) * dist - Math.sin(lp * Math.PI) * 28 * lw;
      const col = i % 3 === 0 ? C_GOLD : (i % 3 === 1 ? C_CYAN : C_PINK);

      if (i % 2 === 0) {
        drawPickGlyph(ctx, px, py, (6.5 + safeRand(api, i * 7.1) * 3) * lw, t * 10 + i, col, pa, lw);
      } else {
        drawNoteGlyph(ctx, px, py, (8.5 + safeRand(api, i * 11.3) * 3) * lw, col, pa, lw);
      }
    }

    // 3) 3 道高对比频闪光束直轰宿敌卡 api.getRivalRect()
    for (let b = 0; b < 3; b++) {
      const bStart = 0.22 + b * 0.14;
      const bp = seg(t, bStart, bStart + 0.30);
      if (bp <= 0 || bp >= 1) continue;
      const ba = Math.sin(bp * Math.PI);
      const yOff = (b - 1) * (rRival.h * 0.22);
      const tx = rx + (b - 1) * 8;
      const ty = ry + yOff;
      const reach = easeOutExpo(seg(bp, 0, 0.35));
      const curX = lerp(sx, tx, reach);
      const curY = lerp(sy, ty, reach);
      const col = b === 1 ? C_CYAN : C_GOLD;
      const beamW = (11 - b * 1.4) * lw * (0.65 + 0.35 * Math.sin(bp * Math.PI * 5));

      ctx.lineCap = 'round';
      ctx.strokeStyle = hexToRgba(C_INK, ba * 0.88);
      ctx.lineWidth = beamW + 4.5 * lw;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(curX, curY);
      ctx.stroke();

      ctx.strokeStyle = hexToRgba(col, ba * 0.96);
      ctx.lineWidth = beamW;
      ctx.stroke();

      ctx.strokeStyle = hexToRgba(C_WHITE, ba);
      ctx.lineWidth = Math.max(1.5, beamW * 0.42);
      ctx.stroke();

      // 宿敌卡命中爆裂星芒与冲击环
      if (reach > 0.85) {
        safeGlow(api, ctx, tx, ty, 38 * lw, col, ba * 0.6);
        drawCrossStar(ctx, tx, ty, (24 + 14 * bp) * lw, 3.8 * lw, b * 0.5, col, C_INK, ba);
        ctx.strokeStyle = hexToRgba(C_INK, ba * 0.72);
        ctx.lineWidth = 3.2 * lw;
        ctx.beginPath();
        ctx.arc(tx, ty, (12 + 34 * easeOutCubic(bp)) * lw, 0, TAU);
        ctx.stroke();
        ctx.strokeStyle = hexToRgba(C_WHITE, ba * 0.92);
        ctx.lineWidth = 1.5 * lw;
        ctx.stroke();
      }
    }
  }
  fxBandGuitarShred.defaultDuration = 1250;

  // =========================================================================
  // 4. band_icebreak_encore (1600ms) — 破冰蓄势·全员安可大爆发
  // =========================================================================
  function fxBandIcebreakEncore(ctx, api, t, opts) {
    const w = (api && api.w) || 680;
    const h = (api && api.h) || 320;
    const isCompact = !!(api && api.isCompact);
    const isLight = !!(api && api.isLight) || !!(opts && opts.isLight);
    const lw = isCompact ? 0.75 : 1;
    const memberCount = clamp(Math.round(Number(opts && opts.memberCount) || 4), 1, 4);
    const hero = safeHeroRect(api);

    // -----------------------------------------------------------------------
    // 初段 (0 ~ 0.34): 洋红裂痕冰晶炸碎成青金棱镜碎片
    // -----------------------------------------------------------------------
    if (t < 0.20) {
      const formP = easeOutExpo(seg(t, 0, 0.11));
      const crackP = seg(t, 0.08, 0.19);
      const r = Math.min(hero.w, hero.h) * 0.24 * formP;
      safeGlow(api, ctx, hero.cx, hero.cy, r * 1.6, C_PINK, 0.22 * formP);

      // 冰晶多面体（面部区通透 <= 0.16 绝不糊脸 + 深墨硬边）
      tracePoly(ctx, hero.cx, hero.cy, r, 6, Math.PI / 6, 1);
      ctx.fillStyle = hexToRgba(C_CYAN, 0.16 * formP);
      ctx.fill();
      ctx.strokeStyle = hexToRgba(C_INK, 0.88 * formP);
      ctx.lineWidth = 4.2 * lw;
      ctx.stroke();
      ctx.strokeStyle = hexToRgba(C_PINK, 0.96 * formP);
      ctx.lineWidth = 2.0 * lw;
      ctx.stroke();

      // 蔓延的洋红裂痕
      if (crackP > 0) {
        const rays = 6;
        for (let i = 0; i < rays; i++) {
          const a = (i / rays) * TAU + 0.3;
          const len = r * crackP;
          const mx = hero.cx + Math.cos(a + 0.18) * (len * 0.52);
          const my = hero.cy + Math.sin(a + 0.18) * (len * 0.52);
          const ex = hero.cx + Math.cos(a) * len;
          const ey = hero.cy + Math.sin(a) * len;
          ctx.strokeStyle = hexToRgba(C_INK_RED, 0.85);
          ctx.lineWidth = 3.6 * lw;
          ctx.beginPath();
          ctx.moveTo(hero.cx, hero.cy);
          ctx.lineTo(mx, my);
          ctx.lineTo(ex, ey);
          ctx.stroke();
          ctx.strokeStyle = hexToRgba(C_WHITE, 0.96);
          ctx.lineWidth = 1.5 * lw;
          ctx.stroke();
        }
      }
    }

    // 冰晶炸碎成青金棱镜碎片 (0.18 ~ 0.48)
    if (t >= 0.18 && t < 0.50) {
      const shP = seg(t, 0.18, 0.50);
      const sa = 1 - easeInCubic(shP);
      const shardCount = isCompact ? 11 : 22;
      for (let i = 0; i < shardCount; i++) {
        const ang = (i / shardCount) * TAU + safeRand(api, i * 19.3) * 0.35;
        const speed = (65 + safeRand(api, i * 43.1) * 140) * lw;
        const dist = speed * easeOutCubic(shP);
        const sx = hero.cx + Math.cos(ang) * dist;
        const sy = hero.cy + Math.sin(ang) * dist + shP * shP * 38 * lw;
        const size = (6 + safeRand(api, i * 13.9) * 6) * lw * (1 - shP * 0.35);
        const col = i % 3 === 0 ? C_CYAN : (i % 3 === 1 ? C_GOLD : C_PINK);

        tracePoly(ctx, sx, sy, size, 3, ang + shP * 7, 0.72);
        ctx.fillStyle = hexToRgba(col, sa * 0.92);
        ctx.fill();
        ctx.strokeStyle = hexToRgba(C_INK, sa * 0.88);
        ctx.lineWidth = 1.8 * lw;
        ctx.stroke();
      }
    }

    // -----------------------------------------------------------------------
    // 中段 (0.24 ~ 0.62): 4 位乐手卡间亮起四色颤动和弦共鸣光弦依次串联汇流
    // -----------------------------------------------------------------------
    if (t >= 0.24 && t < 0.68) {
      const chordFade = 1 - easeInCubic(seg(t, 0.56, 0.68));
      for (let m = 0; m < memberCount; m++) {
        REUSE_MEMBERS[m] = safeMemberRect(api, m, memberCount);
      }
      // 连线锚定在成员卡下半缘（腰线处，绝不遮挡立绘面部）
      const links = Math.max(1, memberCount - 1);
      for (let i = 0; i < links; i++) {
        const linkStart = 0.24 + i * 0.08;
        const lp = easeOutExpo(seg(t, linkStart, linkStart + 0.12));
        if (lp <= 0.01) continue;
        const rA = REUSE_MEMBERS[i];
        const rB = REUSE_MEMBERS[Math.min(memberCount - 1, i + 1)];
        const ax = rA.cx;
        const ay = rA.y + rA.h * 0.74;
        const bx = lerp(ax, rB.cx, lp);
        const by = lerp(ay, rB.y + rB.h * 0.74, lp);
        const col = BAND_COLORS[i % BAND_COLORS.length];

        // 高频拨弦颤动曲线
        const vib = Math.sin(t * 78 + i * 2.1) * (7 * lw) * chordFade;
        const mx = (ax + bx) * 0.5;
        const my = (ay + by) * 0.5 + vib;

        ctx.strokeStyle = hexToRgba(C_INK, chordFade * 0.85);
        ctx.lineWidth = 6.2 * lw;
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.quadraticCurveTo(mx, my, bx, by);
        ctx.stroke();

        ctx.strokeStyle = hexToRgba(col, chordFade * 0.96);
        ctx.lineWidth = 3.2 * lw;
        ctx.stroke();

        ctx.strokeStyle = hexToRgba(C_WHITE, chordFade);
        ctx.lineWidth = 1.25 * lw;
        ctx.stroke();
      }

      // 4 位乐手节点星芒汇流
      for (let m = 0; m < memberCount; m++) {
        const mp = easeOutCubic(seg(t, 0.24 + m * 0.07, 0.36 + m * 0.07));
        if (mp <= 0.01) continue;
        const rm = REUSE_MEMBERS[m];
        const nx = rm.cx;
        const ny = rm.y + rm.h * 0.74;
        const col = BAND_COLORS[m % BAND_COLORS.length];
        safeGlow(api, ctx, nx, ny, 28 * lw * mp, col, chordFade * 0.62);
        drawCrossStar(ctx, nx, ny, 14 * lw * mp, 2.4 * lw, t * 4 + m, col, C_INK, chordFade);
      }
    }

    // -----------------------------------------------------------------------
    // 爆点与终段 (0.56 ~ 1.0): 1 帧白闪 + 丁达尔神光柱 + 金属银带与金箔彩带雨
    // -----------------------------------------------------------------------
    if (t >= 0.56) {
      const encoreFade = 1 - easeInCubic(seg(t, 0.86, 1.0));
      const rayIn = easeOutExpo(seg(t, 0.56, 0.66));

      // 顶部齐射青/金/粉丁达尔神光柱（保持面部通透清晰）
      const rayCount = isCompact ? 4 : 7;
      for (let r = 0; r < rayCount; r++) {
        const f = rayCount > 1 ? r / (rayCount - 1) : 0.5;
        const ox = lerp(w * 0.08, w * 0.92, f);
        const tilt = (f - 0.5) * w * 0.28 + Math.sin(t * 4 + r) * 14;
        const tx = ox + tilt;
        const spreadW = (28 + (r % 2) * 16) * lw * rayIn;
        drawSpotlightCone(ctx, api, ox, 0, tx, h, spreadW, RAY_COLORS[r % 3], encoreFade * rayIn * 0.95, isLight, lw);
      }

      // 满场飞舞带高光翻面的金属银带与金箔演唱会彩带雨
      const confP = seg(t, 0.56, 1.0);
      const confCount = isCompact ? 22 : 44;
      for (let c = 0; c < confCount; c++) {
        const sx = safeRand(api, c * 31.7) * w;
        const drift = Math.sin(confP * TAU * 1.6 + c * 1.3) * (22 * lw);
        const px = sx + drift;
        const speedY = 0.72 + safeRand(api, c * 47.3) * 0.75;
        const py = -14 + confP * (h + 44) * speedY;
        if (py > h + 16) continue;

        const flip = Math.cos(t * 16 + c * 2.1);
        const isRibbon = c % 4 === 0;
        const col = isRibbon ? (c % 8 === 0 ? C_SILVER : C_GOLD) : CONF_COLORS[c % CONF_COLORS.length];
        const ca = encoreFade * (0.86 + 0.14 * Math.abs(flip));

        if (isRibbon) {
          // 金属银带/金带飘舞折段
          const rLen = (18 + safeRand(api, c * 11.1) * 10) * lw;
          const rAng = 0.6 + Math.sin(t * 9 + c) * 0.7;
          const dx = Math.cos(rAng) * rLen;
          const dy = Math.sin(rAng) * rLen;
          ctx.strokeStyle = hexToRgba(C_INK, ca * 0.75);
          ctx.lineWidth = 4.6 * lw;
          ctx.beginPath();
          ctx.moveTo(px - dx * 0.5, py - dy * 0.5);
          ctx.quadraticCurveTo(px + dy * 0.25, py - dx * 0.25, px + dx * 0.5, py + dy * 0.5);
          ctx.stroke();
          ctx.strokeStyle = hexToRgba(Math.abs(flip) > 0.78 ? C_WHITE : col, ca);
          ctx.lineWidth = 2.4 * lw;
          ctx.stroke();
        } else {
          // 带高光翻面的金箔/彩片（深墨细框保证浅色模式同样璀璨）
          const cw = (6.5 + safeRand(api, c * 17.9) * 4) * lw;
          const ch = Math.max(1.6, Math.abs(flip) * cw * 0.65);
          const rot = t * 7 + c * 1.7;
          const caR = Math.cos(rot);
          const saR = Math.sin(rot);
          const hw = cw * 0.5;
          const hh = ch * 0.5;

          ctx.beginPath();
          ctx.moveTo(px - caR * hw + saR * hh, py - saR * hw - caR * hh);
          ctx.lineTo(px + caR * hw + saR * hh, py + saR * hw - caR * hh);
          ctx.lineTo(px + caR * hw - saR * hh, py + saR * hw + caR * hh);
          ctx.lineTo(px - caR * hw - saR * hh, py - saR * hw + caR * hh);
          ctx.closePath();

          ctx.fillStyle = hexToRgba(Math.abs(flip) > 0.82 ? C_WHITE : col, ca);
          ctx.fill();
          ctx.strokeStyle = hexToRgba(C_INK, ca * 0.7);
          ctx.lineWidth = 1.0 * lw;
          ctx.stroke();
        }
      }

      // 爆点 1 帧白闪 (0.56 ~ 0.585)
      if (t < 0.585) {
        const fa = 1 - seg(t, 0.56, 0.585);
        ctx.fillStyle = 'rgba(255,255,255,' + (0.68 * fa).toFixed(3) + ')';
        ctx.fillRect(0, 0, w, h);
      }
    }
  }
  fxBandIcebreakEncore.defaultDuration = 1600;

  // =========================================================================
  // 5. band_gravity_glitch (1050ms) — 第 3 幕重力场突发·吃醋裂痕/暗扰频段
  // =========================================================================
  function fxBandGravityGlitch(ctx, api, t, opts) {
    const w = (api && api.w) || 680;
    const h = (api && api.h) || 320;
    const isCompact = !!(api && api.isCompact);
    const isLight = !!(api && api.isLight) || !!(opts && opts.isLight);
    const lw = isCompact ? 0.75 : 1;
    const memberCount = clamp(Math.round(Number(opts && opts.memberCount) || 4), 1, 4);
    const targetIdx = clamp(Math.round(opts && opts.toIdx != null ? Number(opts.toIdx) : (opts && opts.fromIdx != null ? Number(opts.fromIdx) : 0)), 0, memberCount - 1);

    const rMem = safeMemberRect(api, targetIdx, memberCount);
    const rRival = safeRivalRect(api);

    const env = easeOutCubic(seg(t, 0, 0.10)) * (1 - easeInCubic(seg(t, 0.84, 1)));
    if (env <= 0.005) return;

    // 1) 闪烁故障舞台顶灯（忽明忽暗的绯红/冷白故障灯束）
    const tick = Math.floor(t * 28);
    for (let l = 0; l < 3; l++) {
      const flickerOn = safeRand(api, tick * 13.7 + l * 41.3) > 0.36;
      if (!flickerOn) continue;
      const ox = w * (0.22 + l * 0.28);
      const tx = l === 0 ? rMem.cx : (l === 2 ? rRival.cx : (rMem.cx + rRival.cx) * 0.5);
      const col = l === 1 ? C_SILVER : C_CRIMSON;
      drawSpotlightCone(ctx, api, ox, 0, tx, h, 38 * lw, col, env * 0.85, isLight, lw);
    }

    // 顶/底缘短暂故障扫描横条（避开人脸中带）
    const barCount = isCompact ? 3 : 5;
    for (let b = 0; b < barCount; b++) {
      if (safeRand(api, tick * 19.1 + b * 23.7) < 0.45) continue;
      const isTop = b % 2 === 0;
      const by = isTop ? (6 + safeRand(api, tick + b * 7) * (h * 0.14)) : (h * 0.80 + safeRand(api, tick + b * 11) * (h * 0.14));
      const bw = w * (0.18 + safeRand(api, tick * 3 + b) * 0.35);
      const bx = safeRand(api, tick * 5 + b * 17) * (w - bw);
      const bh = (2.5 + safeRand(api, b * 13) * 3.5) * lw;
      ctx.fillStyle = hexToRgba(C_INK_RED, env * 0.72);
      ctx.fillRect(bx - 1, by - 1, bw + 2, bh + 2);
      ctx.fillStyle = hexToRgba(b % 3 === 0 ? C_WHITE : C_CRIMSON, env * 0.82);
      ctx.fillRect(bx, by, bw, bh);
    }

    // 2) 围绕指定成员卡与宿敌间蔓延的暗红碎裂纹路
    const growP = easeOutExpo(seg(t, 0.04, 0.46));
    const sx = rMem.x + rMem.w * 0.85;
    const sy = rMem.y + rMem.h * 0.62;
    const ex = rRival.x + rRival.w * 0.15;
    const ey = rRival.y + rRival.h * 0.52;
    const dx = ex - sx;
    const dy = ey - sy;
    const dist = Math.hypot(dx, dy) || 1;
    const nx = -dy / dist;
    const ny = dx / dist;

    const mainSegs = isCompact ? 6 : 12;
    const activeSegs = Math.max(1, Math.floor(mainSegs * growP));
    const ptCount = activeSegs + 1;
    for (let i = 0; i < ptCount; i++) {
      const f = i / mainSegs;
      const jit = (i === 0 || i === mainSegs) ? 0 : (safeRand(api, i * 37.3 + 5) - 0.5) * 28 * lw;
      REUSE_CRACK_X[i] = sx + dx * f + nx * jit;
      REUSE_CRACK_Y[i] = sy + dy * f + ny * jit;
    }

    const traceMainCrack = () => {
      ctx.beginPath();
      ctx.moveTo(REUSE_CRACK_X[0], REUSE_CRACK_Y[0]);
      for (let i = 1; i < ptCount; i++) ctx.lineTo(REUSE_CRACK_X[i], REUSE_CRACK_Y[i]);
      ctx.stroke();
    };
    ctx.lineJoin = 'miter';
    ctx.strokeStyle = hexToRgba(C_INK_RED, env * 0.94);
    ctx.lineWidth = 5.2 * lw;
    traceMainCrack();
    ctx.strokeStyle = hexToRgba(C_CRIMSON, env * 0.96);
    ctx.lineWidth = 2.6 * lw;
    traceMainCrack();
    ctx.strokeStyle = hexToRgba('#FECDD3', env * 0.9);
    ctx.lineWidth = 1.0 * lw;
    traceMainCrack();

    // 分叉碎裂支纹（向成员卡边角与宿敌卡边缘放射）
    for (let i = 1; i < ptCount - 1; i += 2) {
      const bx = REUSE_CRACK_X[i];
      const by = REUSE_CRACK_Y[i];
      const side = (i % 2 === 0) ? 1 : -1;
      const bLen = (18 + safeRand(api, i * 39.4) * 24) * lw * growP;
      const bAng = Math.atan2(dy, dx) + side * (0.75 + safeRand(api, i * 22.6) * 0.45);
      const tx = bx + Math.cos(bAng) * bLen;
      const ty = by + Math.sin(bAng) * bLen;
      ctx.strokeStyle = hexToRgba(C_INK_RED, env * 0.85);
      ctx.lineWidth = 3.2 * lw;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(tx, ty);
      ctx.stroke();
      ctx.strokeStyle = hexToRgba(C_CRIMSON, env * 0.9);
      ctx.lineWidth = 1.4 * lw;
      ctx.stroke();
    }

    // 受影响成员卡与宿敌卡边缘绯红告警框脉冲
    const pulse = 0.55 + 0.45 * Math.sin(t * 36);
    for (let c = 0; c < 2; c++) {
      const rc = c === 0 ? rMem : rRival;
      ctx.strokeStyle = hexToRgba(C_INK_RED, env * 0.82);
      ctx.lineWidth = 3.8 * lw;
      ctx.strokeRect(rc.x + 1, rc.y + 1, rc.w - 2, rc.h - 2);
      ctx.strokeStyle = hexToRgba(C_CRIMSON, env * pulse);
      ctx.lineWidth = 1.7 * lw;
      ctx.strokeRect(rc.x + 1, rc.y + 1, rc.w - 2, rc.h - 2);
    }

    // 裂痕成员卡底沿斜纹告警条「CAUTION // CRACK」（锚定底沿，绝不遮挡面部）
    const warnH = isCompact ? 15 : 18;
    const warnX = rMem.x + 2;
    const warnY = rMem.y + rMem.h - warnH - 2;
    const warnW = Math.max(44, rMem.w - 4);
    ctx.save();
    ctx.globalAlpha = env * (0.78 + 0.22 * pulse);
    ctx.beginPath();
    ctx.rect(warnX, warnY, warnW, warnH);
    ctx.clip();
    ctx.fillStyle = C_INK;
    ctx.fillRect(warnX, warnY, warnW, warnH);
    ctx.fillStyle = hexToRgba(C_CRIMSON, 0.86);
    const stepS = isCompact ? 10 : 12;
    const shiftS = (t * 48) % stepS;
    for (let sxW = warnX - warnH - stepS; sxW < warnX + warnW + warnH; sxW += stepS) {
      ctx.beginPath();
      ctx.moveTo(sxW + shiftS, warnY + warnH);
      ctx.lineTo(sxW + shiftS + 5, warnY + warnH);
      ctx.lineTo(sxW + shiftS + 5 + warnH * 0.65, warnY);
      ctx.lineTo(sxW + shiftS + warnH * 0.65, warnY);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = hexToRgba(C_INK, 0.72);
    ctx.fillRect(warnX + 4, warnY + 2, warnW - 8, warnH - 4);
    ctx.fillStyle = C_WHITE;
    ctx.font = '900 ' + (isCompact ? 8 : 9) + 'px Consolas, "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(warnW < 78 ? 'CAUTION' : 'CAUTION // CRACK', warnX + warnW * 0.5, warnY + warnH * 0.52);
    ctx.restore();
    ctx.strokeStyle = hexToRgba(C_CRIMSON, env * pulse);
    ctx.lineWidth = 1.4 * lw;
    ctx.strokeRect(warnX, warnY, warnW, warnH);

    // 3) 底部红色锯齿失真 / 断频心电波形跳动
    const ecgY = h - (isCompact ? 18 : 24);
    const ecgSegs = isCompact ? 32 : 56;
    const traceEcg = () => {
      ctx.beginPath();
      for (let i = 0; i <= ecgSegs; i++) {
        const f = i / ecgSegs;
        const px = lerp(10, w - 10, f);
        const phase = (f * 5.0 - t * 3.8) % 1;
        let spike = 0;
        if (Math.abs(phase - 0.5) < 0.08) {
          spike = (phase < 0.5 ? -1 : 1) * (15 + 7 * safeRand(api, tick + i)) * lw;
        } else {
          spike = (safeRand(api, tick * 7 + i * 13) - 0.5) * 5.5 * lw;
        }
        const py = ecgY + spike;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    };
    ctx.strokeStyle = hexToRgba(C_INK_RED, env * 0.9);
    ctx.lineWidth = 4.6 * lw;
    traceEcg();
    ctx.strokeStyle = hexToRgba(C_CRIMSON, env * 0.96);
    ctx.lineWidth = 2.2 * lw;
    traceEcg();
    ctx.strokeStyle = hexToRgba('#FFE4E6', env * 0.88);
    ctx.lineWidth = 1.0 * lw;
    traceEcg();
  }
  fxBandGravityGlitch.defaultDuration = 1050;

  // =========================================================================
  // 注册全部 Group B 5 大 Livehouse 舞台特效（支持直调与待注册队列）
  // =========================================================================
  const RECIPES = {
    band_light_sea: fxBandLightSea,
    band_solo_spotlight: fxBandSoloSpotlight,
    band_guitar_shred: fxBandGuitarShred,
    band_icebreak_encore: fxBandIcebreakEncore,
    band_gravity_glitch: fxBandGravityGlitch,
  };

  try {
    const host = rootHost || (typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : null));
    const stageFx =
      (host && host.ChordNeonStageFx) ||
      (typeof window !== 'undefined' && window.ChordNeonStageFx) ||
      (typeof globalThis !== 'undefined' && globalThis.ChordNeonStageFx) ||
      null;

    if (stageFx && typeof stageFx.registerStageFx === 'function') {
      Object.keys(RECIPES).forEach((id) => {
        stageFx.registerStageFx(id, RECIPES[id]);
      });
    } else if (host) {
      if (Array.isArray(host.__njNeonStageFxPending)) {
        Object.keys(RECIPES).forEach((id) => {
          host.__njNeonStageFxPending.push([id, RECIPES[id]]);
        });
      } else {
        host.__njNeonStageFxPending = Object.assign(
          host.__njNeonStageFxPending || {},
          RECIPES
        );
      }
      if (typeof window !== 'undefined' && window !== host) {
        if (Array.isArray(window.__njNeonStageFxPending)) {
          Object.keys(RECIPES).forEach((id) => {
            window.__njNeonStageFxPending.push([id, RECIPES[id]]);
          });
        } else {
          window.__njNeonStageFxPending = Object.assign(
            window.__njNeonStageFxPending || {},
            RECIPES
          );
        }
      }
    }
  } catch (_) {}
})(
  typeof P !== 'undefined' && P
    ? P
    : (typeof window !== 'undefined'
        ? (function resolveStageHost() {
            try {
              if (window.top && window.top.document && window.top.document.body) {
                return window.top;
              }
            } catch (_) {}
            try {
              if (window.parent && window.parent !== window && window.parent.document) {
                return window.parent;
              }
            } catch (_) {}
            return window;
          })()
        : (typeof globalThis !== 'undefined' ? globalThis : {}))
);

    /* >>> MODULE: 05_stage_3d_fx.js >>> */
    /* =====================================================================
       5. 极乐霓虹界 21 套 3D 地块视觉与解析器 + 2 套 120FPS 电影分镜
       （由 04_battle_stage.js 的 registerNeonBattle() 首段调用 registerNeonStage3dAndFx(host)）
       ===================================================================== */
    function registerNeonCellVisuals(hostArg) {
      const ch = P.ChordHost;
      const bHost = (hostArg && hostArg.battle) || (host && host.battle) || null;
      const regVisual = (ch && typeof ch.registerCellVisual === 'function')
        ? ch.registerCellVisual.bind(ch)
        : (bHost && typeof bHost.registerCellVisual === 'function' ? bHost.registerCellVisual.bind(bHost) : null);
      const regResolver = (ch && typeof ch.registerCellTileResolver === 'function')
        ? ch.registerCellTileResolver.bind(ch)
        : (bHost && typeof bHost.registerCellTileResolver === 'function' ? bHost.registerCellTileResolver.bind(bHost) : null);
      const unregResolver = (ch && typeof ch.unregisterCellTileResolver === 'function')
        ? ch.unregisterCellTileResolver.bind(ch)
        : (bHost && typeof bHost.unregisterCellTileResolver === 'function' ? bHost.unregisterCellTileResolver.bind(bHost) : null);
      if (!regVisual && !regResolver) return false;

      const PACK_ID = 'neon_stage_v2';
      const NEON_CELL_VISUALS = [
        {
          id: 'elysium_stage',
          name: '极乐霓虹全息EQ舞台',
          category: 'district',
          district: '极乐霓虹界',
          mode: 'static',
          frames: 1,
          gasPreset: 'dryice',
          file: 'static/elysium_stage.webp',
          roles: ['district', 'stage', 'landmark'],
          sceneTags: ['elysium', 'neon', 'stage', 'eq'],
          seamlessX: false,
          qaProfile: 'tall_edge',
          planA: 'stage',
          elevated: false,
          bright: true
        },
        {
          id: 'elysium_dome_center',
          name: '星穹巨蛋·主C聚光舞台',
          category: 'district',
          district: '极乐霓虹界',
          mode: 'sprite',
          frames: 4,
          gasPreset: 'dryice',
          file: 'sprites/elysium_dome_center.webp',
          roles: ['terrain:聚光灯', 'terrain:主舞台'],
          sceneTags: ['dome', 'center_stage'],
          seamlessX: false,
          qaProfile: 'flat',
          planA: 'spotlight',
          elevated: false,
          bright: true
        },
        {
          id: 'elysium_runway',
          name: '巨蛋延伸T台·应援灯海',
          category: 'district',
          district: '极乐霓虹界',
          mode: 'static',
          frames: 1,
          gasPreset: 'dryice',
          file: 'static/elysium_runway.webp',
          roles: ['terrain:T台', 'terrain:应援灯海'],
          sceneTags: ['dome', 'runway'],
          seamlessX: true,
          qaProfile: 'flat',
          planA: 'runway',
          elevated: false,
          bright: true
        },
        {
          id: 'elysium_speaker_rig',
          name: '悬空音箱与主控灯架',
          category: 'district',
          district: '极乐霓虹界',
          mode: 'static',
          frames: 1,
          gasPreset: 'dryice',
          file: 'static/elysium_speaker_rig.webp',
          roles: ['terrain:主控灯架', 'prop:音箱塔'],
          sceneTags: ['dome', 'livehouse'],
          seamlessX: false,
          qaProfile: 'tall_edge',
          planA: 'prop',
          elevated: false,
          bright: false
        },
        {
          id: 'elysium_stream_pod',
          name: '全息连麦直播舱',
          category: 'district',
          district: '极乐霓虹界',
          mode: 'sprite',
          frames: 4,
          gasPreset: 'nebula',
          file: 'sprites/elysium_stream_pod.webp',
          roles: ['terrain:直播舱', 'prop:全息台'],
          sceneTags: ['street', 'live_pk'],
          seamlessX: false,
          qaProfile: 'tall_edge',
          planA: 'stream',
          elevated: false,
          bright: true
        },
        {
          id: 'elysium_neon_crosswalk',
          name: '霓虹雨夜斑马线',
          category: 'district',
          district: '极乐霓虹界',
          mode: 'static',
          frames: 1,
          gasPreset: 'mist',
          file: 'static/elysium_neon_crosswalk.webp',
          roles: ['terrain:霓虹街', 'terrain:斑马线'],
          sceneTags: ['street', 'neon_avenue'],
          seamlessX: true,
          qaProfile: 'flat',
          planA: 'street',
          elevated: false,
          bright: true
        },
        {
          id: 'elysium_mirror_gate',
          name: '双机位切镜传送门',
          category: 'district',
          district: '极乐霓虹界',
          mode: 'sprite',
          frames: 4,
          gasPreset: 'nebula',
          file: 'sprites/elysium_mirror_gate.webp',
          roles: ['mod:portal', 'terrain:切镜门'],
          sceneTags: ['street', 'live_pk'],
          seamlessX: false,
          qaProfile: 'tall_edge',
          planA: 'portal',
          elevated: false,
          bright: true
        },
        {
          id: 'elysium_rodin_alley',
          name: 'L4罗丹酒吧·酸雨霓虹暗巷',
          category: 'district',
          district: '极乐霓虹界',
          mode: 'sprite',
          frames: 4,
          gasPreset: 'mist',
          file: 'sprites/elysium_rodin_alley.webp',
          roles: ['terrain:积水', 'district:l4_alley'],
          sceneTags: ['l4_undercity', 'rodin_bar', 'street'],
          seamlessX: true,
          qaProfile: 'flat',
          planA: 'water',
          elevated: false,
          bright: false
        },
        {
          id: 'elysium_server_blockade',
          name: '算力封锁·全息机柜掩体',
          category: 'district',
          district: '极乐霓虹界',
          mode: 'static',
          frames: 1,
          gasPreset: 'smoke',
          file: 'static/elysium_server_blockade.webp',
          roles: ['terrain:掩体', 'district:blockade'],
          sceneTags: ['l4_undercity', 'blockade', 'cyber'],
          seamlessX: false,
          qaProfile: 'tall_edge',
          planA: 'cover',
          elevated: false,
          bright: false
        },
        {
          id: 'elysium_overload_floor',
          name: '爆音过载·霓虹碎裂舞台',
          category: 'district',
          district: '极乐霓虹界',
          mode: 'sprite',
          frames: 4,
          gasPreset: 'smoke',
          file: 'sprites/elysium_overload_floor.webp',
          roles: ['terrain:过载光幕', 'fusion:音+霓虹'],
          sceneTags: ['l4_undercity', 'overload', 'stage'],
          seamlessX: false,
          qaProfile: 'bright_fx',
          planA: 'overload',
          elevated: false,
          bright: true
        },
        {
          id: 'elysium_livehouse_rehearsal',
          name: 'Livehouse排练室·隔音木台',
          category: 'district',
          district: '极乐霓虹界',
          mode: 'static',
          frames: 1,
          gasPreset: 'dryice',
          file: 'static/elysium_livehouse_rehearsal.webp',
          roles: ['terrain:平地', 'terrain:音浪混响', 'district:livehouse'],
          sceneTags: ['livehouse', 'rehearsal', 'band'],
          seamlessX: false,
          qaProfile: 'flat',
          planA: 'stage',
          elevated: false,
          bright: false
        },
        {
          id: 'elysium_drum_riser',
          name: '乐队鼓台·双层节奏高台',
          category: 'district',
          district: '极乐霓虹界',
          mode: 'static',
          frames: 1,
          gasPreset: 'dryice',
          file: 'static/elysium_drum_riser.webp',
          roles: ['elevation:高台', 'district:drum_riser'],
          sceneTags: ['livehouse', 'band', 'stage'],
          seamlessX: false,
          qaProfile: 'elevated',
          planA: 'highground',
          elevated: true,
          bright: false
        },
        {
          id: 'elysium_encore_beacon',
          name: '安可爆点·金粉聚光预告台',
          category: 'district',
          district: '极乐霓虹界',
          mode: 'static',
          frames: 1,
          gasPreset: 'dryice',
          file: 'static/elysium_encore_beacon.webp',
          roles: ['mod:countdown', 'countdown:drop', 'district:encore'],
          sceneTags: ['dome', 'livehouse', 'stage', 'encore'],
          seamlessX: false,
          qaProfile: 'flat',
          planA: 'encore',
          elevated: false,
          bright: true
        },
        {
          id: 'elysium_skybridge',
          name: 'L2全息广告天桥·悬浮滑道',
          category: 'district',
          district: '极乐霓虹界',
          mode: 'sprite',
          frames: 4,
          gasPreset: 'nebula',
          file: 'sprites/elysium_skybridge.webp',
          roles: ['mod:shift', 'elevation:高台', 'district:skybridge'],
          sceneTags: ['l2_commercial', 'street', 'shift'],
          seamlessX: false,
          qaProfile: 'elevated',
          planA: 'shift',
          elevated: true,
          bright: false
        },
        {
          id: 'elysium_idol_dressing',
          name: '星穹后台·镜灯化妆间',
          category: 'district',
          district: '极乐霓虹界',
          mode: 'static',
          frames: 1,
          gasPreset: 'mist',
          file: 'static/elysium_idol_dressing.webp',
          roles: ['terrain:清域', 'district:backstage'],
          sceneTags: ['dome', 'backstage', 'idol'],
          seamlessX: false,
          qaProfile: 'tall_edge',
          planA: 'clean',
          elevated: false,
          bright: true
        },
        {
          id: 'elysium_vinyl_vault',
          name: 'L4地下黑胶工坊·声波调律台',
          category: 'district',
          district: '极乐霓虹界',
          mode: 'sprite',
          frames: 6,
          gasPreset: 'dryice',
          file: 'sprites/elysium_vinyl_vault.webp',
          roles: ['prop:control', 'terrain:音浪混响', 'district:vinyl_vault'],
          sceneTags: ['l4_undercity', 'livehouse', 'dj_console'],
          seamlessX: false,
          qaProfile: 'tall_edge',
          planA: 'console',
          elevated: false,
          bright: false
        },
        {
          id: 'elysium_idol_lift',
          name: '星形偶像升降独唱高台',
          category: 'district',
          district: '极乐霓虹界',
          mode: 'sprite',
          frames: 4,
          gasPreset: 'dryice',
          file: 'sprites/elysium_idol_lift.webp',
          roles: ['terrain:高台', 'district:极乐霓虹界', 'stage:idol_lift'],
          sceneTags: ['idol_show', 'concert', 'solo_stage'],
          seamlessX: false,
          qaProfile: 'elevated',
          planA: 'highground',
          elevated: true,
          bright: true
        },
        {
          id: 'elysium_pyro_cannon',
          name: '舞台冷焰火与彩带发射台',
          category: 'district',
          district: '极乐霓虹界',
          mode: 'sprite',
          frames: 4,
          gasPreset: 'smoke',
          file: 'sprites/elysium_pyro_cannon.webp',
          roles: ['terrain:燃烧', 'hazard:pyro', 'district:极乐霓虹界'],
          sceneTags: ['idol_show', 'concert', 'pyro'],
          seamlessX: false,
          qaProfile: 'bright_fx',
          planA: 'pyro',
          elevated: false,
          bright: true
        },
        {
          id: 'elysium_camera_crane',
          name: '导播摇臂摄像机·特写机位',
          category: 'district',
          district: '极乐霓虹界',
          mode: 'static',
          frames: 1,
          gasPreset: 'dryice',
          file: 'static/elysium_camera_crane.webp',
          roles: ['prop:camera', 'district:极乐霓虹界'],
          sceneTags: ['idol_show', 'concert', 'broadcast'],
          seamlessX: false,
          qaProfile: 'tall_edge',
          planA: 'prop',
          elevated: false,
          bright: false
        },
        {
          id: 'elysium_light_truss_gate',
          name: '应援激光门廊·星光登场道',
          category: 'district',
          district: '极乐霓虹界',
          mode: 'sprite',
          frames: 4,
          gasPreset: 'dryice',
          file: 'sprites/elysium_light_truss_gate.webp',
          roles: ['terrain:聚光灯', 'mod:portal', 'district:极乐霓虹界'],
          sceneTags: ['idol_show', 'concert', 'entrance'],
          seamlessX: false,
          qaProfile: 'tall_edge',
          planA: 'portal',
          elevated: false,
          bright: true
        },
        {
          id: 'elysium_crowd_barrier',
          name: '前排铁马护栏与应援手幅海',
          category: 'district',
          district: '极乐霓虹界',
          mode: 'static',
          frames: 1,
          gasPreset: 'dryice',
          file: 'static/elysium_crowd_barrier.webp',
          roles: ['terrain:掩体', 'district:极乐霓虹界'],
          sceneTags: ['idol_show', 'concert', 'frontline'],
          seamlessX: false,
          qaProfile: 'tall_edge',
          planA: 'cover',
          elevated: false,
          bright: false
        }
      ];

      if (regVisual) {
        NEON_CELL_VISUALS.forEach(spec => {
          try { regVisual(spec, PACK_ID); } catch (e) {}
        });
      }

      if (regResolver) {
        if (unregResolver) {
          try { unregResolver(PACK_ID); } catch (e) {}
        }
        const resolverFn = (cell, battle) => {
          if (!cell || typeof cell !== 'object') return null;
          if (cell.assetId && String(cell.assetId).trim()) return String(cell.assetId).trim();

          const terr = String(cell.terrain || '').trim();
          const elev = String(cell.elevation || '').trim();
          const label = String(cell.label || cell.name || '').trim();

          // 保留非极乐通用地形（深渊/冰面/浓雾/碎石/泥沼/油污/碎玻璃）交由引擎通用解析器兜底
          if (elev === '深渊' || /^(深渊|冰面|浓雾|碎石|泥沼|油污|碎玻璃)$/.test(terr)) {
            return null;
          }

          const b = battle || {};
          const sceneTxt = [
            b.title, b.scene, b.subtitle, b.location, b.stageMode, b._neonStageMode,
            Array.isArray(b.sceneTags) ? b.sceneTags.join(' ') : '',
            Array.isArray(b.tags) ? b.tags.join(' ') : '',
            label
          ].filter(Boolean).join(' ');

          const isDome = /巨蛋|dome|星穹|主舞台|center_stage/i.test(sceneTxt);
          const isIdolShow = /偶像|idol|演唱会|concert|打榜|独唱/i.test(sceneTxt);
          const isLivehouse = /livehouse|排练|乐队|band|对邦|idol_clash|rehearsal/i.test(sceneTxt) || b._neonStageMode === 'idol_clash';
          const isLivePk = /直播|连麦|pk|live_pk|stream|霓虹街|斑马线|crosswalk/i.test(sceneTxt) || b._neonStageMode === 'live_pk';
          const isUndercity = /l4|罗丹|暗巷|地下|undercity|rodin|封锁|overload|过载|黑胶/i.test(sceneTxt);
          const isBackstage = /后台|化妆|backstage|dressing/i.test(sceneTxt);

          if (cell.portal || /传送|切镜|portal/i.test(terr)) {
            return (isIdolShow || isDome || /登场|门廊|truss/i.test(label)) ? 'elysium_light_truss_gate' : 'elysium_mirror_gate';
          }
          if (cell.countdown || /安可|倒计时|encore|drop/i.test(terr + ' ' + label)) {
            return 'elysium_encore_beacon';
          }
          if (cell.shift || /滑移|天桥|shift|传送带/i.test(terr)) {
            return 'elysium_skybridge';
          }
          if (elev === '高台' || /高台|升降|鼓台/i.test(terr)) {
            return (isLivehouse && !isIdolShow) ? 'elysium_drum_riser' : 'elysium_idol_lift';
          }
          if (terr === '掩体' || cell.cover || /铁马|护栏|封锁|机柜/i.test(terr + ' ' + label)) {
            return (isUndercity || isLivePk || /封锁|机柜|server/i.test(label)) ? 'elysium_server_blockade' : 'elysium_crowd_barrier';
          }
          if (cell.propName || (Array.isArray(cell.props) && cell.props.some(pr => pr && (pr.hp === undefined || pr.hp > 0)))) {
            const propTxt = [
              cell.propName,
              Array.isArray(cell.props) ? cell.props.map(pr => pr && (pr.name || pr.mode || pr.id)).join(' ') : '',
              label
            ].filter(Boolean).join(' ');
            if (/音响|音箱|扬声|低音|阵列|speaker/i.test(propTxt)) return 'elysium_speaker_rig';
            if (/摇臂|摄像|camera|机位/i.test(propTxt)) return 'elysium_camera_crane';
            if (/主控|调音|control|黑胶|vinyl|dj/i.test(propTxt)) return 'elysium_vinyl_vault';
            if (/直播|连麦|麦|stream/i.test(propTxt)) return 'elysium_stream_pod';
            if (isIdolShow) return 'elysium_camera_crane';
            if (isUndercity) return 'elysium_vinyl_vault';
            return 'elysium_speaker_rig';
          }
          if (terr === '燃烧' || terr === '过载光幕' || cell.hazard || /焰火|过载|爆音/i.test(terr + ' ' + label)) {
            return (isUndercity || /过载|光幕|碎裂/i.test(terr + ' ' + label)) ? 'elysium_overload_floor' : 'elysium_pyro_cannon';
          }
          if (terr === '积水') {
            return 'elysium_rodin_alley';
          }
          if (terr === '聚光灯') {
            return (isIdolShow && /登场|入口|门廊/i.test(label)) ? 'elysium_light_truss_gate' : 'elysium_dome_center';
          }
          if (terr === '音浪混响') {
            if (isUndercity) return 'elysium_vinyl_vault';
            if (isLivehouse) return 'elysium_livehouse_rehearsal';
            if (isLivePk) return 'elysium_stream_pod';
            return 'elysium_stage';
          }
          if (terr === '清域') {
            return (isBackstage || isDome || isIdolShow) ? 'elysium_idol_dressing' : null;
          }
          if (!terr || terr === '平地' || terr === '普通') {
            if (isBackstage) return 'elysium_idol_dressing';
            if (isUndercity) return 'elysium_rodin_alley';
            if (isLivePk) return /斑马线|街|大道|路/i.test(label) ? 'elysium_neon_crosswalk' : 'elysium_stream_pod';
            if (isLivehouse) return 'elysium_livehouse_rehearsal';
            if (isDome) {
              const totalCells = Array.isArray(b.cells) && b.cells.length ? b.cells.length : 9;
              return (cell.index === Math.floor(totalCells / 2) && !/t台|延伸/i.test(label)) ? 'elysium_dome_center' : 'elysium_runway';
            }
            if (isIdolShow) return /t台|延伸/i.test(label) ? 'elysium_runway' : 'elysium_stage';
            return 'elysium_stage';
          }
          return null;
        };
        try { regResolver('极乐霓虹界', resolverFn, PACK_ID, 60); } catch (e) {}
      }
      return true;
    }

    function scheduleNeonCellVisualRetry(hostArg) {
      if (P.__njNeonCellVisualsReady) return;
      [150, 600, 1600, 3500].forEach(ms => {
        setTimeout(() => {
          if (P.__njNeonCellVisualsReady) return;
          if (registerNeonCellVisuals(hostArg || host)) P.__njNeonCellVisualsReady = true;
        }, ms);
      });
    }

    function registerNeonStoryboards() {
      const fx = (P && P.ChordFxCanvas) || (typeof window !== 'undefined' && window.ChordFxCanvas) || null;
      if (!fx || typeof fx.registerStoryboardArchetype !== 'function') return false;
      const sb = fx.STORYBOARDS || null;
      if (P.__njNeonStoryboardsReady && sb && sb.elysium_idol_encore && sb.elysium_neon_pk_burst) {
        return true;
      }

      const nClamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
      const nLerp = (a, b, t) => a + (b - a) * t;
      const nEaseOutCubic = (t) => 1 - Math.pow(1 - nClamp(t, 0, 1), 3);
      const nEaseOutExpo = (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * nClamp(t, 0, 1)));
      const nRng = (seed) => {
        let s = (Number(seed) || 1337) >>> 0;
        return () => {
          s = (s * 1664525 + 1013904223) >>> 0;
          return s / 4294967296;
        };
      };
      const isReducedMotion = () => {
        try {
          return !!(P && P.matchMedia && P.matchMedia('(prefers-reduced-motion: reduce)').matches);
        } catch (e) {
          return false;
        }
      };
      const emitStage = (state, label) => {
        if (!state || typeof state.onStageChange !== 'function' || !label) return;
        if (state._njLastStage === label) return;
        state._njLastStage = label;
        try { state.onStageChange(label); } catch (e) {}
      };
      const safeKit = (k) => ({
        lerp: (k && typeof k.lerp === 'function') ? k.lerp : nLerp,
        easeOutCubic: (k && typeof k.easeOutCubic === 'function') ? k.easeOutCubic : nEaseOutCubic,
        easeOutExpo: (k && typeof k.easeOutExpo === 'function') ? k.easeOutExpo : nEaseOutExpo,
        createRng: (k && typeof k.createRng === 'function') ? k.createRng : nRng,
        spawnSpark: (k && typeof k.spawnSpark === 'function') ? k.spawnSpark : null,
        spawnRing: (k && typeof k.spawnRing === 'function') ? k.spawnRing : null,
        spawnSmoke: (k && typeof k.spawnSmoke === 'function') ? k.spawnSmoke : null,
        drawSpeedlines: (k && typeof k.drawSpeedlines === 'function') ? k.drawSpeedlines : null,
        drawAudioWave: (k && typeof k.drawAudioWave === 'function') ? k.drawAudioWave : null,
        drawMagicCircle: (k && typeof k.drawMagicCircle === 'function') ? k.drawMagicCircle : null,
      });
      const drawStarPath = (ctx, x, y, rOuter, rInner, pts, rot, fill, alpha) => {
        ctx.globalAlpha = nClamp(alpha, 0, 1);
        ctx.fillStyle = fill;
        ctx.beginPath();
        for (let i = 0; i < pts * 2; i++) {
          const r = (i % 2 === 0) ? rOuter : rInner;
          const a = rot + (i * Math.PI) / pts;
          if (i === 0) ctx.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
          else ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
        }
        ctx.closePath();
        ctx.fill();
      };

      // 极乐专属分镜 1：星穹巨蛋安可终幕 (elysium_idol_encore)
      // Gate C 120FPS 性能合批：缓存渐变、按颜色批处理应援棒与金箔，每帧 save/restore 压至 <= 6 次
      fx.registerStoryboardArchetype('elysium_idol_encore', function (ctx, state, rawKit) {
        if (!ctx || !state) return;
        const sk = safeKit(rawKit);
        const w = state.w || 640;
        const h = state.h || 280;
        const t = nClamp(state.t || 0, 0, 1);
        const tier = Number(state.tier) || 2;
        const pal = state.palette || {};
        const cam = state.cam || {};
        const particles = state.particles;
        const pink = '#FF176B';
        const cyan = '#00F5D4';
        const gold = '#FFD166';
        const core = pal.core || '#FFFFFF';
        const cx = w * 0.5;
        const cy = h * 0.52;
        const reduced = isReducedMotion();

        if (!state._encoreInit) {
          state._encoreInit = true;
          const rng = sk.createRng((state.seed || 77) + 601);
          const crowdCount = tier >= 3 ? 34 : (tier === 2 ? 22 : 14);
          const stickGroups = [[], [], []];
          for (let i = 0; i < crowdCount; i++) {
            const gIdx = i % 3;
            stickGroups[gIdx].push({
              x: w * (0.05 + (i / Math.max(1, crowdCount - 1)) * 0.90) + (rng() - 0.5) * 10,
              y: h * (0.80 + gIdx * 0.055),
              phase: rng() * Math.PI * 2,
            });
          }
          state._stickGroups = stickGroups;
          const petalCount = tier >= 3 ? 28 : (tier === 2 ? 14 : 0);
          const rainGroups = [[], [], []];
          for (let i = 0; i < petalCount; i++) {
            const rCol = rng();
            const gIdx = rCol < 0.55 ? 2 : (rCol < 0.8 ? 0 : 1);
            rainGroups[gIdx].push({
              x: rng() * w,
              y: -rng() * h * 0.6,
              vy: 85 + rng() * 110,
              vx: (rng() - 0.5) * 48,
              hw: (4 + rng() * 5) * 0.5,
              hh: (2 + rng() * 3) * 0.5,
              rot: rng() * Math.PI * 2,
              vr: (rng() - 0.5) * 8,
            });
          }
          state._rainGroups = rainGroups;
        }
        if (!state._beamGrads || state._beamGradW !== w || state._beamGradH !== h) {
          const gPink = ctx.createLinearGradient(0, 0, 0, h * 0.92);
          gPink.addColorStop(0, 'rgba(255,23,107,0.42)');
          gPink.addColorStop(1, 'rgba(255,209,102,0.0)');
          const gCyan = ctx.createLinearGradient(0, 0, 0, h * 0.92);
          gCyan.addColorStop(0, 'rgba(0,245,212,0.42)');
          gCyan.addColorStop(1, 'rgba(255,209,102,0.0)');
          state._beamGrads = [gPink, gCyan];
          state._beamGradW = w;
          state._beamGradH = h;
        }

        // 底部全息应援灯海（单次 save/restore + 按 3 色批处理，0 逐根上下文压栈）
        const waveBoost = t < 0.34 ? 0.8 : (t < 0.70 ? 1.25 : 1.5);
        const paletteArr = [pink, cyan, gold];
        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineWidth = tier >= 3 ? 3.2 : 2.5;
        ctx.globalAlpha = 0.78;
        for (let g = 0; g < 3; g++) {
          const grp = state._stickGroups[g];
          if (!grp.length) continue;
          ctx.strokeStyle = paletteArr[g];
          ctx.beginPath();
          for (let i = 0; i < grp.length; i++) {
            const st = grp[i];
            const ang = reduced ? 0 : Math.sin(t * 14 * waveBoost + st.phase) * 0.35;
            const sn = Math.sin(ang);
            const cs = Math.cos(ang);
            ctx.moveTo(st.x - sn * 8, st.y + cs * 8);
            ctx.lineTo(st.x + sn * 10, st.y - cs * 10);
          }
          ctx.stroke();
        }
        ctx.fillStyle = core;
        ctx.globalAlpha = 0.92;
        ctx.beginPath();
        for (let g = 0; g < 3; g++) {
          const grp = state._stickGroups[g];
          for (let i = 0; i < grp.length; i++) {
            const st = grp[i];
            const ang = reduced ? 0 : Math.sin(t * 14 * waveBoost + st.phase) * 0.35;
            const tx = st.x + Math.sin(ang) * 11;
            const ty = st.y - Math.cos(ang) * 11;
            ctx.moveTo(tx + 2.1, ty);
            ctx.arc(tx, ty, 2.1, 0, Math.PI * 2);
          }
        }
        ctx.fill();
        ctx.restore();

        if (t < 0.34) {
          emitStage(state, '01 · 聚光开幕 // 全息应援灯海');
          const u = t / 0.34;
          if (cam && !reduced) cam.zoom = sk.lerp(1.06, 1.02, sk.easeOutCubic(u));
          if (!reduced) {
            const beamCount = tier >= 3 ? 4 : 2;
            ctx.save();
            for (let i = 0; i < beamCount; i++) {
              const side = i % 2 === 0 ? -1 : 1;
              const originX = w * (0.14 + (i / Math.max(1, beamCount - 1)) * 0.72);
              const sweep = Math.sin(u * Math.PI * 1.4 + i * 1.3) * (w * 0.22) * side;
              const targetX = cx + sweep;
              ctx.fillStyle = state._beamGrads[i % 2];
              ctx.beginPath();
              ctx.moveTo(originX - 8, 0);
              ctx.lineTo(originX + 8, 0);
              ctx.lineTo(targetX + 58, h * 0.92);
              ctx.lineTo(targetX - 58, h * 0.92);
              ctx.closePath();
              ctx.fill();
            }
            ctx.restore();
          }
          if (sk.drawAudioWave) {
            sk.drawAudioWave(ctx, w * 0.14, cy + 28, w * 0.72, 16 * u, 6, u * 10, cyan, 2, 0.72);
          }
        } else if (t < 0.70) {
          emitStage(state, '02 · 巨蛋共鸣 // EQ声浪飙升');
          const u = (t - 0.34) / 0.36;
          if (cam && !reduced) cam.zoom = sk.lerp(1.12, 0.94, sk.easeOutCubic(u));
          const bars = tier >= 3 ? 21 : (tier === 2 ? 15 : 11);
          const span = w * (tier >= 3 ? 0.78 : 0.64);
          const startX = cx - span * 0.5;
          const bw = (span / bars) * 0.68;
          const step = span / bars;
          const baseY = h * 0.72;
          const envScale = sk.easeOutExpo(Math.min(1, u * 1.4));
          ctx.save();
          for (let g = 0; g < 3; g++) {
            ctx.fillStyle = paletteArr[g];
            ctx.globalAlpha = 0.82;
            for (let i = g; i < bars; i += 3) {
              const distCenter = 1 - Math.abs((i - (bars - 1) * 0.5) / ((bars - 1) * 0.5 + 0.01));
              const pulse = 0.45 + 0.55 * Math.abs(Math.sin(u * 14 + i * 0.55));
              const barH = (26 + distCenter * (tier >= 3 ? 132 : 96)) * pulse * envScale;
              ctx.fillRect(startX + i * step, baseY - barH, bw, barH);
            }
          }
          ctx.fillStyle = core;
          ctx.globalAlpha = 0.95;
          for (let i = 0; i < bars; i++) {
            const distCenter = 1 - Math.abs((i - (bars - 1) * 0.5) / ((bars - 1) * 0.5 + 0.01));
            const pulse = 0.45 + 0.55 * Math.abs(Math.sin(u * 14 + i * 0.55));
            const barH = (26 + distCenter * (tier >= 3 ? 132 : 96)) * pulse * envScale;
            ctx.fillRect(startX + i * step, baseY - barH - 4, bw, 3);
          }
          ctx.restore();
          if (sk.drawMagicCircle && tier >= 2) {
            sk.drawMagicCircle(ctx, cx, cy - 18, Math.min(w, h) * 0.24 * sk.easeOutExpo(u), u * 2.8, pink, cyan, 0.62, 1);
          }
          if (sk.spawnSpark && particles && tier !== 1 && !reduced && Math.random() < (tier >= 3 ? 0.55 : 0.3)) {
            sk.spawnSpark(particles, {
              x: cx + (Math.random() - 0.5) * span * 0.8,
              y: baseY - 20,
              vx: (Math.random() - 0.5) * 90,
              vy: -130 - Math.random() * 140,
              color: Math.random() < 0.5 ? pink : cyan,
              core,
              shape: 'star',
              size: 4.5,
              maxLife: 0.48,
            });
          }
        } else {
          emitStage(state, '03 · 安可终幕 // 星芒金箔绽放');
          const u = (t - 0.70) / 0.30;
          if (cam && !reduced) cam.zoom = sk.lerp(0.95, 1.0, sk.easeOutCubic(u));
          if (!state._encoreBurst) {
            state._encoreBurst = true;
            if (!reduced && tier !== 1 && cam && typeof cam.impulse === 'function') cam.impulse(tier >= 3 ? 12 : 7);
            if (!reduced && cam && typeof cam.triggerHitstop === 'function' && tier >= 3) cam.triggerHitstop(42);
            if (!reduced && tier !== 1 && cam && typeof cam.triggerFlash === 'function') cam.triggerFlash(tier >= 3 ? 0.42 : 0.26, gold);
            if (sk.spawnRing && particles) {
              sk.spawnRing(particles, { x: cx, y: cy - 8, size: 16, endSize: Math.min(w, h) * 0.58, color: pink, maxLife: 0.48, lineWidth: 4.5 });
              if (tier !== 1) {
                sk.spawnRing(particles, { x: cx, y: cy - 8, size: 12, endSize: Math.min(w, h) * 0.42, color: cyan, maxLife: 0.40, lineWidth: 3.5 });
                sk.spawnRing(particles, { x: cx, y: cy - 8, size: 8, endSize: Math.min(w, h) * 0.28, color: gold, maxLife: 0.32, lineWidth: 2.5 });
              }
            }
            if (sk.spawnSpark && particles && tier !== 1 && !reduced) {
              const burstN = tier >= 3 ? 28 : 14;
              for (let i = 0; i < burstN; i++) {
                const a = (i / burstN) * Math.PI * 2;
                const spd = 150 + Math.random() * 240;
                const c = i % 3 === 0 ? pink : (i % 3 === 1 ? cyan : gold);
                sk.spawnSpark(particles, { x: cx, y: cy - 8, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, color: c, core, shape: 'star', size: 6, maxLife: 0.55 });
              }
            }
          }
          if (sk.drawSpeedlines && !reduced && tier !== 1) {
            sk.drawSpeedlines(ctx, w, h, cx, cy - 8, tier >= 3 ? 36 : 18, gold, 0.30 * (1 - u * 0.7), state.seed || 7, t);
          }
          const starR = Math.min(w, h) * (tier >= 3 ? 0.28 : 0.20) * sk.easeOutExpo(Math.min(1, u * 1.5));
          ctx.save();
          drawStarPath(ctx, cx, cy - 8, starR, starR * 0.34, 4, u * 0.9, pink, (1 - u * 0.55) * 0.65);
          drawStarPath(ctx, cx, cy - 8, starR * 0.76, starR * 0.26, 4, -u * 1.2 + Math.PI * 0.25, cyan, (1 - u * 0.55) * 0.78);
          drawStarPath(ctx, cx, cy - 8, starR * 0.48, starR * 0.18, 4, u * 1.6, gold, (1 - u * 0.4) * 0.95);
          ctx.restore();

          // 金箔雨飘落（Tier >= 2 启用，单次 save/restore + 按 3 色批处理多边形）
          if (tier >= 2) {
            ctx.save();
            ctx.globalAlpha = (1 - u * 0.65) * 0.92;
            for (let g = 0; g < 3; g++) {
              const grp = state._rainGroups[g];
              if (!grp.length) continue;
              ctx.fillStyle = paletteArr[g];
              ctx.beginPath();
              for (let i = 0; i < grp.length; i++) {
                const p = grp[i];
                const py = ((p.y + u * p.vy * 1.9 + h * 1.2) % (h + 24)) - 12;
                const px = (p.x + u * p.vx * 1.4 + w) % w;
                const a = p.rot + u * p.vr;
                const cs = Math.cos(a);
                const sn = Math.sin(a);
                const x1 = -p.hw * cs + p.hh * sn;
                const y1 = -p.hw * sn - p.hh * cs;
                const x2 = p.hw * cs + p.hh * sn;
                const y2 = p.hw * sn - p.hh * cs;
                ctx.moveTo(px + x1, py + y1);
                ctx.lineTo(px + x2, py + y2);
                ctx.lineTo(px - x1, py - y1);
                ctx.lineTo(px - x2, py - y2);
                ctx.closePath();
              }
              ctx.fill();
            }
            ctx.restore();
          }
        }
      }, {
        subEn: 'STARDOME ENCORE // FULL RESONANCE',
        stages: ['01 · 聚光开幕 // 全息应援灯海', '02 · 巨蛋共鸣 // EQ声浪飙升', '03 · 安可终幕 // 星芒金箔绽放']
      });

      // 极乐专属分镜 2：霓虹双频连麦 PK 爆点 (elysium_neon_pk_burst)
      fx.registerStoryboardArchetype('elysium_neon_pk_burst', function (ctx, state, rawKit) {
        if (!ctx || !state) return;
        const sk = safeKit(rawKit);
        const w = state.w || 640;
        const h = state.h || 280;
        const t = nClamp(state.t || 0, 0, 1);
        const tier = Number(state.tier) || 2;
        const pal = state.palette || {};
        const cam = state.cam || {};
        const particles = state.particles;
        const pink = '#FF176B';
        const cyan = '#00F5D4';
        const gold = '#FFD166';
        const core = pal.core || '#FFFFFF';
        const cx = w * 0.5;
        const cy = h * 0.5;
        const reduced = isReducedMotion();

        if (!state._pkInit) {
          state._pkInit = true;
          const rng = sk.createRng((state.seed || 99) + 808);
          const laneCount = tier === 1 ? 4 : (tier >= 3 ? 14 : 8);
          state._danmaku = Array.from({ length: laneCount }, (_, i) => ({
            dir: i % 2 === 0 ? 1 : -1,
            y: h * (0.18 + (i / Math.max(1, laneCount - 1)) * 0.64),
            len: 36 + rng() * 68,
            speed: 0.75 + rng() * 0.85,
            offset: rng() * 0.45,
            color: i % 2 === 0 ? pink : cyan,
          }));
        }

        // 顶部直播热度 PK 进度条
        const heatFill = nClamp(0.28 + t * 0.92, 0.28, 1);
        const barW = w * 0.74;
        const barX = (w - barW) * 0.5;
        const barY = 18;
        ctx.save();
        ctx.fillStyle = 'rgba(10,14,24,0.78)';
        ctx.fillRect(barX, barY, barW, 10);
        const clashX = barX + barW * (0.5 + (reduced ? 0 : Math.sin(t * 22) * 0.06));
        ctx.fillStyle = pink;
        ctx.globalAlpha = 0.88;
        ctx.fillRect(barX, barY, (clashX - barX) * heatFill, 10);
        ctx.fillStyle = cyan;
        ctx.fillRect(clashX, barY, (barX + barW - clashX) * heatFill, 10);
        ctx.fillStyle = gold;
        ctx.fillRect(clashX - 3, barY - 2, 6, 14);
        ctx.restore();

        if (t < 0.34) {
          emitStage(state, '01 · 双频连麦 // 粉青对角分屏');
          const u = t / 0.34;
          if (cam && !reduced) cam.zoom = sk.lerp(1.0, 1.07, sk.easeOutCubic(u));
          const skew = w * 0.08;
          ctx.save();
          ctx.globalAlpha = 0.24 * u;
          ctx.fillStyle = pink;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(cx + skew, 0);
          ctx.lineTo(cx - skew, h);
          ctx.lineTo(0, h);
          ctx.closePath();
          ctx.fill();

          ctx.fillStyle = cyan;
          ctx.beginPath();
          ctx.moveTo(cx + skew, 0);
          ctx.lineTo(w, 0);
          ctx.lineTo(w, h);
          ctx.lineTo(cx - skew, h);
          ctx.closePath();
          ctx.fill();

          ctx.globalAlpha = 0.92;
          ctx.strokeStyle = core;
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(cx + skew, 0);
          ctx.lineTo(cx - skew, h);
          ctx.stroke();
          ctx.restore();
        } else if (t < 0.72) {
          emitStage(state, '02 · 弹幕交锋 // 光轨高速对撞');
          const u = (t - 0.34) / 0.38;
          if (cam && !reduced) cam.zoom = sk.lerp(1.07, 1.02, u);
          ctx.save();
          ctx.lineCap = 'round';
          ctx.lineWidth = tier >= 3 ? 5 : 3.5;
          ctx.globalAlpha = 0.85;
          for (let pass = 0; pass < 2; pass++) {
            const col = pass === 0 ? pink : cyan;
            ctx.strokeStyle = col;
            ctx.beginPath();
            for (let i = 0; i < state._danmaku.length; i++) {
              const dm = state._danmaku[i];
              if (dm.color !== col) continue;
              const p = nClamp((u * dm.speed + dm.offset) % 1, 0, 1);
              const headX = dm.dir > 0 ? sk.lerp(-20, cx + 12, p) : sk.lerp(w + 20, cx - 12, p);
              const tailX = headX - dm.dir * dm.len;
              ctx.moveTo(tailX, dm.y);
              ctx.lineTo(headX, dm.y);
            }
            ctx.stroke();
          }
          ctx.strokeStyle = core;
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          for (let i = 0; i < state._danmaku.length; i++) {
            const dm = state._danmaku[i];
            const p = nClamp((u * dm.speed + dm.offset) % 1, 0, 1);
            const headX = dm.dir > 0 ? sk.lerp(-20, cx + 12, p) : sk.lerp(w + 20, cx - 12, p);
            ctx.moveTo(headX - dm.dir * dm.len * 0.35, dm.y);
            ctx.lineTo(headX, dm.y);
          }
          ctx.stroke();
          ctx.restore();
          if (sk.spawnSpark && particles && tier !== 1 && !reduced && Math.random() < (tier >= 3 ? 0.65 : 0.35)) {
            const a = Math.random() * Math.PI * 2;
            const spd = 120 + Math.random() * 190;
            sk.spawnSpark(particles, {
              x: cx + (Math.random() - 0.5) * 14,
              y: cy + (Math.random() - 0.5) * 44,
              vx: Math.cos(a) * spd,
              vy: Math.sin(a) * spd,
              color: Math.random() < 0.5 ? pink : cyan,
              core,
              shape: 'diamond',
              size: 5,
              maxLife: 0.34,
            });
          }
        } else {
          emitStage(state, '03 · 金箔SC爆裂 // 榜一冲击波');
          const u = (t - 0.72) / 0.28;
          if (cam && !reduced) cam.zoom = sk.lerp(1.09, 1.0, sk.easeOutCubic(u));
          if (!state._pkBurst) {
            state._pkBurst = true;
            if (!reduced && tier !== 1 && cam && typeof cam.impulse === 'function') cam.impulse(tier >= 3 ? 14 : 9);
            if (!reduced && cam && typeof cam.triggerHitstop === 'function' && tier >= 3) cam.triggerHitstop(46);
            if (!reduced && tier !== 1 && cam && typeof cam.triggerFlash === 'function') cam.triggerFlash(tier >= 3 ? 0.46 : 0.28, gold);
            if (sk.spawnRing && particles) {
              sk.spawnRing(particles, { x: cx, y: cy, size: 12, endSize: Math.min(w, h) * 0.62, color: gold, maxLife: 0.46, lineWidth: 5 });
              if (tier !== 1) {
                sk.spawnRing(particles, { x: cx, y: cy, size: 10, endSize: Math.min(w, h) * 0.45, color: pink, maxLife: 0.38, lineWidth: 3.5 });
              }
            }
            if (sk.spawnSmoke && particles && tier >= 2) {
              sk.spawnSmoke(particles, { x: cx, y: cy, size: 16, endSize: 64, color: 'rgba(255,209,102,0.35)', maxLife: 0.48 });
            }
            if (sk.spawnSpark && particles && tier !== 1 && !reduced) {
              const scCount = tier >= 3 ? 26 : 14;
              for (let i = 0; i < scCount; i++) {
                const a = (i / scCount) * Math.PI * 2;
                const spd = 180 + Math.random() * 260;
                const c = i % 3 === 0 ? gold : (i % 3 === 1 ? pink : cyan);
                sk.spawnSpark(particles, { x: cx, y: cy, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, color: c, core, shape: 'star', size: 6.5, maxLife: 0.52 });
              }
            }
          }
          if (sk.drawSpeedlines && !reduced && tier !== 1) {
            sk.drawSpeedlines(ctx, w, h, cx, cy, tier >= 3 ? 40 : 20, gold, 0.34 * (1 - u * 0.65), (state.seed || 9) + 5, t);
          }
          // 金箔 SC 卡片光框爆裂余晖（缓存渐变，零逐帧分配）
          if (!state._scFrameGrad || state._scGradW !== w || state._scGradH !== h) {
            const gSc = ctx.createLinearGradient(cx - w * 0.25, cy - h * 0.15, cx + w * 0.25, cy + h * 0.15);
            gSc.addColorStop(0, 'rgba(255,209,102,0.22)');
            gSc.addColorStop(0.5, 'rgba(255,23,107,0.14)');
            gSc.addColorStop(1, 'rgba(0,245,212,0.20)');
            state._scFrameGrad = gSc;
            state._scGradW = w;
            state._scGradH = h;
          }
          const cardW = sk.lerp(42, w * (tier >= 3 ? 0.46 : 0.34), sk.easeOutExpo(Math.min(1, u * 1.8)));
          const cardH = sk.lerp(24, h * 0.28, sk.easeOutExpo(Math.min(1, u * 1.8)));
          ctx.save();
          ctx.globalAlpha = (1 - u * 0.72) * 0.9;
          ctx.strokeStyle = gold;
          ctx.lineWidth = 3;
          ctx.strokeRect(cx - cardW * 0.5, cy - cardH * 0.5, cardW, cardH);
          ctx.fillStyle = state._scFrameGrad;
          ctx.fillRect(cx - cardW * 0.5, cy - cardH * 0.5, cardW, cardH);
          ctx.restore();
        }
      }, {
        subEn: 'NEON DUAL-STREAM // PK CLASH',
        stages: ['01 · 双频连麦 // 粉青对角分屏', '02 · 弹幕交锋 // 光轨高速对撞', '03 · 金箔SC爆裂 // 榜一冲击波']
      });

      // 特性探测接入通用 120FPS 分镜路由槽（零主引擎硬编码）
      const regSbResolver = (typeof fx.registerStoryboardResolver === 'function')
        ? fx.registerStoryboardResolver.bind(fx)
        : (host && host.battle && typeof host.battle.registerStoryboardResolver === 'function'
            ? host.battle.registerStoryboardResolver.bind(host.battle)
            : null);
      if (regSbResolver) {
        try {
          regSbResolver('neon_stage_storyboard_router', raw => {
            const b = (raw && raw.battle) || P.__njActiveNeonBattle || null;
            if (!b || !b.isStageMode) return null;
            const sk = raw && raw.skill;
            const txt = String([
              raw && raw.skillName, raw && raw.name, raw && raw.title, raw && raw.desc, raw && raw.text,
              sk && sk.name, sk && sk.desc
            ].filter(Boolean).join(' '));
            if (b._neonStageMode === 'live_pk' || /连麦|打赏|火箭|弹幕|空投|SC|刷屏|带节奏/i.test(txt)) {
              if (b._neonStageMode !== 'live_pk' && /安可|encore|终曲|合奏/i.test(txt)) {
                return 'elysium_idol_encore';
              }
              return 'elysium_neon_pk_burst';
            }
            if (b.encoreReady || /安可|encore|终曲|合奏|solo|独奏|聚光|副歌|炸场/i.test(txt) || (sk && sk.isUlt)) {
              return 'elysium_idol_encore';
            }
            return null;
          }, 40);
        } catch (e) {}
      }

      P.__njNeonStoryboardsReady = true;
      return true;
    }

    function scheduleNeonStoryboardRetry() {
      if (P.__njNeonStoryboardsReady) return;
      [150, 600, 1600, 3500].forEach(ms => {
        setTimeout(() => {
          if (P.__njNeonStoryboardsReady) return;
          registerNeonStoryboards();
        }, ms);
      });
    }

    function registerNeonStage3dAndFx(hostArg) {
      const targetHost = hostArg || host;
      if (registerNeonCellVisuals(targetHost)) {
        P.__njNeonCellVisualsReady = true;
      } else {
        scheduleNeonCellVisualRetry(targetHost);
      }
      if (!registerNeonStoryboards()) {
        scheduleNeonStoryboardRetry();
      }
    }

    bootNeonDistrict();
  });
})();
