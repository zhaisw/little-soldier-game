'use strict';
// 攀岩：选对岩点往上爬，山顶插红旗。单独训练，也是作战任务的一段（opts.inMission，长度减半）。
// 每局随机：路线主题（石头/藤蔓/冰壁/鸟窝/化石）× 找法（数字/颜色/形状/动物叫声/单双数）× 途中事件。
(() => {
defActivity({ id: 'climb', name: '攀岩训练', icon: 'act.climb', zone: 'field', order: 4, roof: '#7a6a5a' });

// ---------- 图标 ----------
defIcon('climb.cat', [
  '.O........O...', '.OO......OO...', '.OOOOOOOOOO...', 'OOOOOOOOOOOO..', 'OOKWOOOOKWOO..', 'OOKKOOOOKKOO..',
  'OOOOOMMOOOOO..', 'WWOOWKKWOOWW..', '.OOWWWWWWOO...', '..OOOOOOOO....',
]);
defIcon('climb.dog', [
  '..TTTTTTTT....', 'ttTTTTTTTTtt..', 'ttTTTTTTTTtt..', 'ttTKWTTKWTtt..', 'ttTKKTTKKTtt..', 'ttTCCCCCCTtt..',
  '..CCCKKCCC....', '..CCCKKCCC....', '...CCRRCC.....', '.....RR.......',
]);
defIcon('climb.duck', [
  '....YYYY......', '...YYYYYY.....', '..YYKWYYYY....', '..YYKKYYYY....', 'OOOOYYYYYY....', '.OOOYYYYY.....',
  '....YYYYYYYYY.', '...YYYYyyyYYYY', '...YYYYYyyyYY.', '....YYYYYYYY..', '.....O...O....', '....OO..OO....',
]);
defIcon('climb.frog', [
  '.LLL....LLL...', 'LWWWL..LWWWL..', 'LWKWLLLLWKWL..', 'LLLLLLLLLLLL..', 'LLLLLLLLLLLL..', 'LMLLLLLLLLML..',
  'LLKKKKKKKKLL..', '.LLLLLLLLLL...', '..GG....GG....', '.GGG....GGG...',
]);
defIcon('climb.cow', [
  'C..........C..', 'CC........CC..', '.CWWWWWWWWC...', 'tWWWWWWWWWWt..', 'ttWKKWWDDDtt..', '..WKKWWDDD....',
  '..WWWWWWWW....', '..MMMMMMMM....', '..MKMMMMKM....', '...MMMMMM.....',
]);
defIcon('climb.sheep', [
  '...WW.WW.W....', '..WWWWWWWWW...', '.WWwWWWWwWWW..', 'SSWSSSSSSWSS..', 'SSSSKSSKSSSS..', '.WSSSSSSSSW...',
  '.WSSSMMSSSW...', '.WWSSKKSSWW...', '..WWSSSSWW....', '...WWWWWW.....',
]);
defIcon('climb.speaker', [
  '......KK......', '.....KYK..K...', '....KYYK...K..', 'KKKKYYYK.K..K.', 'KYYYYYYK..K.K.', 'KYYYYYYK..K.K.',
  'KYYYYYYK..K.K.', 'KKKKYYYK.K..K.', '....KYYK...K..', '.....KYK..K...', '......KK......',
], { outline: false });
defIcon('climb.bird', [
  '......BBB.....', '.....BBBBB....', '.....BKWBBOO..', '.....BBBBB....', 'BB..BBBCCB....', 'BBBBbbbCCC....',
  '.BBBbbbbCC....', '...BBbbCC.....', '.....O..O.....',
]);
defIcon('climb.eagle', [
  'tt..........tt', 'ttt...WW...ttt', 'tttt.WWWW.tttt', '.tttTWKWWTttt.', '..tttTWYTttt..', '...ttTYYTtt...',
  '.....TTTT.....', '....tWWWWt....', '....Y....Y....',
]);

// ---------- 内容 ----------
const COLORS = [
  { id: 'red', zh: '红色', c: '#e8322b' }, { id: 'yellow', zh: '黄色', c: '#ffd23f' }, { id: 'blue', zh: '蓝色', c: '#2f6fe0' },
  { id: 'green', zh: '绿色', c: '#3f9a3a' }, { id: 'purple', zh: '紫色', c: '#9a4fd6' }, { id: 'white', zh: '白色', c: '#ffffff' },
];
const SHAPES = [
  { id: 'circle', zh: '圆形' }, { id: 'square', zh: '方形' }, { id: 'triangle', zh: '三角形' },
  { id: 'star', zh: '星星' }, { id: 'heart', zh: '爱心' }, { id: 'diamond', zh: '菱形' },
];
const ANIMALS = [
  { id: 'cat', zh: '小猫', cry: '喵喵喵', f: [700, 950] }, { id: 'dog', zh: '小狗', cry: '汪汪汪', f: [330, 220] },
  { id: 'duck', zh: '小鸭子', cry: '嘎嘎嘎', f: [420, 330] }, { id: 'frog', zh: '青蛙', cry: '呱呱呱', f: [200, 300] },
  { id: 'cow', zh: '奶牛', cry: '哞哞哞', f: [150, 130] }, { id: 'sheep', zh: '小羊', cry: '咩咩咩', f: [500, 430] },
];
const THEMES = [
  { id: 'stone', zh: '石头', cliff: ['#a8774a', '#93653d', '#bd8c5c', '#6f4a2c'], rock: ['#cfc4ae', '#efe7d4', '#968a75'], ink: '#3b2a1c' },
  { id: 'vine', zh: '藤蔓', cliff: ['#6d7f4a', '#5c6c3d', '#83975a', '#414f2c'], rock: ['#d9b77a', '#f2d9a4', '#a8814e'], ink: '#3b2a1c' },
  { id: 'ice', zh: '冰壁', cliff: ['#9fd0ea', '#86bcdd', '#cdeaf8', '#5d93bd'], rock: ['#e3f6ff', '#ffffff', '#a9d6ee'], ink: '#16386b' },
  { id: 'nest', zh: '鸟窝', cliff: ['#c2704a', '#ab5d3b', '#d68a60', '#83422a'], rock: ['#f3e3bb', '#fff5da', '#c9ab72'], ink: '#4a2a14' },
  { id: 'shell', zh: '化石', cliff: ['#b39a78', '#9c8263', '#c9b291', '#735c43'], rock: ['#e6d3ae', '#f8ecd0', '#b49a70'], ink: '#4a3820' },
];
const RULES = ['number', 'color', 'shape', 'animal', 'parity'];
const zh = n => n <= 10 ? NUM_ZH[n] : n < 20 ? '十' + NUM_ZH[n - 10] : '二十';

// ---------- 像素贴图 ----------
const PX = 4;   // 一个像素画成 4x4
function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
// 不规则岩块：先算出形状，再按上亮下暗上色，最后补描边
function blob(w, h, colors, deco) {
  const c = canvas(w, h), g = c.getContext('2d');
  const a = rand(0, 7), b = rand(0, 7);
  const inB = (x, y) => {
    const dx = (x + 0.5 - w / 2) / (w / 2 - 1), dy = (y + 0.5 - h / 2) / (h / 2 - 1);
    const t = Math.atan2(dy, dx);
    return Math.hypot(dx, dy) <= 0.93 + 0.07 * Math.sin(t * 3 + a) + 0.05 * Math.sin(t * 5 + b);
  };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (!inB(x, y)) continue;
    const edge = !inB(x - 1, y) || !inB(x + 1, y) || !inB(x, y - 1) || !inB(x, y + 1);
    let col = colors[0];
    if (!inB(x - 2, y - 2)) col = colors[1];
    else if (!inB(x + 2, y + 3)) col = colors[2];
    else if (Math.random() < 0.05) col = colors[2];
    g.fillStyle = edge ? '#2b1d14' : col; g.fillRect(x, y, 1, 1);
  }
  if (deco) deco(g, w, h);
  return c;
}
const dot = (g, x, y, col, w = 1, h = 1) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), w, h); };
function holdSprite(theme) {
  return blob(29, 24, theme.rock, (g, w, h) => {
    if (theme.id === 'vine') for (let i = 0; i < 7; i++) {
      const x = i < 4 ? rand(1, 7) : rand(20, 26), y = i % 2 ? rand(0, 5) : rand(17, 21);
      dot(g, x, y, '#2f6b22', 3, 2); dot(g, x + 1, y, '#8fd05a', 1, 1);
    }
    if (theme.id === 'ice') {
      for (let i = 0; i < 5; i++) dot(g, 5 + i, 8 - i, '#ffffff', 2, 1);
      [8, 14, 20].forEach(x => { dot(g, x, h - 3, '#cdeaf8', 2, 3); dot(g, x, h - 1, '#86bcdd'); });
    }
    if (theme.id === 'nest') for (let i = 0; i < 34; i++) {
      const x = rand(1, w - 6), y = rand(h - 7, h - 2);
      dot(g, x, y, i % 3 ? '#8a5a2b' : '#6b4a2b', randi(3, 6), 1);
    }
    if (theme.id === 'shell') for (let i = 0; i < 26; i++) {   // 角上的螺旋化石
      const t = i * 0.55, r = 0.6 + i * 0.13;
      dot(g, 5 + Math.cos(t) * r, 6 + Math.sin(t) * r, '#8a6a45');
    }
    if (theme.id === 'stone') { dot(g, 4, 17, '#7cbf4a', 4, 2); dot(g, 6, 16, '#8fd05a', 2, 1); }
  });
}
function cliffSprite(theme) {
  const w = 135, h = 270, c = canvas(w, h), g = c.getContext('2d');
  const [base, dark, light, crack] = theme.cliff;
  const edge = y => 3 + Math.round(3 * Math.sin(y * Math.PI * 2 / 90) + 2 * Math.sin(y * Math.PI * 2 / 27));
  for (let y = 0; y < h; y++) {
    const l = edge(y), r = w - edge(y + 41);
    dot(g, l, y, base, r - l, 1); dot(g, l, y, '#2b1d14', 2, 1); dot(g, r - 2, y, '#2b1d14', 2, 1); dot(g, l + 2, y, light, 3, 1); dot(g, r - 8, y, dark, 6, 1);
  }
  for (let i = 0; i < 70; i++) {
    const x = rand(10, w - 26), y = rand(0, h - 8), bw = randi(6, 16);
    const col = i % 3 ? dark : light;
    dot(g, x, y, col, bw, 2); dot(g, x + 2, y + 2, col, bw - 3, 2);
  }
  for (let i = 0; i < 9; i++) {
    let x = rand(14, w - 20), y = rand(0, h - 30);
    for (let k = 0; k < 18; k++) { dot(g, x, y + k, crack); if (Math.random() < 0.4) x += randi(-1, 1); }
  }
  if (theme.id === 'vine') for (let v = 0; v < 6; v++) {
    const x0 = 14 + v * 21 + rand(-4, 4), ph = rand(0, 6);
    for (let y = 0; y < h; y++) {
      const x = x0 + Math.sin(y * Math.PI * 2 / 90 + ph) * 4;
      dot(g, x, y, '#2f6b22', 2, 1);
      if (y % 11 === v) { dot(g, x + (y % 2 ? 2 : -3), y, '#4f9a3a', 3, 2); dot(g, x + (y % 2 ? 3 : -2), y, '#8fd05a'); }
    }
  }
  if (theme.id === 'ice') for (let i = 0; i < 40; i++) {
    const x = rand(10, w - 20), y = rand(0, h - 14);
    for (let k = 0; k < 7; k++) dot(g, x + k, y + 7 - k, '#ffffff');
  }
  if (theme.id === 'shell') for (let y = 20; y < h; y += 54) { dot(g, 8, y, crack, w - 16, 1); dot(g, 8, y + 1, light, w - 16, 3); }
  if (theme.id === 'nest') for (let i = 0; i < 16; i++) {
    const x = rand(12, w - 24), y = rand(0, h - 8);
    dot(g, x, y + 3, '#6b4a2b', 11, 2); dot(g, x + 2, y + 1, '#f7e6b5', 3, 2); dot(g, x + 6, y + 1, '#bfe0f0', 3, 2);
  }
  return c;
}
const blit = (c, x, y, k = PX) => ctx.drawImage(c, Math.round(x), Math.round(y), c.width * k, c.height * k);
const blitC = (c, x, y, k = PX) => blit(c, x - c.width * k / 2, y - c.height * k / 2, k);

// ---------- 画内容 ----------
function shape(id, x, y, r, fill) {
  if (id === 'star') { starShape(x, y, r * 1.15, fill, '#2b1d14'); return; }
  ctx.beginPath();
  if (id === 'circle') ctx.arc(x, y, r * 0.9, 0, Math.PI * 2);
  else if (id === 'square') ctx.rect(x - r * 0.8, y - r * 0.8, r * 1.6, r * 1.6);
  else if (id === 'triangle') { ctx.moveTo(x, y - r); ctx.lineTo(x + r, y + r * 0.75); ctx.lineTo(x - r, y + r * 0.75); }
  else if (id === 'diamond') { ctx.moveTo(x, y - r * 1.1); ctx.lineTo(x + r * 0.8, y); ctx.lineTo(x, y + r * 1.1); ctx.lineTo(x - r * 0.8, y); }
  else {   // heart
    ctx.moveTo(x, y + r * 0.9);
    ctx.bezierCurveTo(x - r * 1.7, y - r * 0.2, x - r * 0.7, y - r * 1.4, x, y - r * 0.4);
    ctx.bezierCurveTo(x + r * 0.7, y - r * 1.4, x + r * 1.7, y - r * 0.2, x, y + r * 0.9);
  }
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = 3; ctx.lineJoin = 'round'; ctx.strokeStyle = '#2b1d14'; ctx.stroke();
}
// 刻在石头上的字：上沿阴影、下沿高光
function carve(s, x, y, size, ink) {
  text(s, x, y + 2, size, 'rgba(255,255,255,0.85)', 'center', null);
  text(s, x, y, size, ink, 'center', null);
}
function dots(n, x, y, r, col) {
  const rows = Math.ceil(n / 5);
  ctx.fillStyle = col;
  for (let i = 0; i < n; i++) {
    const row = Math.floor(i / 5), inRow = Math.min(5, n - row * 5);
    ctx.beginPath(); ctx.arc(x + (i % 5 - (inRow - 1) / 2) * r * 2.8, y + (row - (rows - 1) / 2) * r * 2.8, r, 0, Math.PI * 2); ctx.fill();
  }
}
function face(h, x, y, ink) {
  if (h.n !== undefined) {
    if (h.hanzi) carve(NUM_ZH[h.n], x, y + 2, 46, ink);
    else if (h.dots) { carve(String(h.n), x, y - 10, 40, ink); dots(h.n, x, y + 23, 3.6, ink); }
    else carve(String(h.n), x, y + 2, 46, ink);
  } else if (h.animal) icon('climb.' + h.animal, x, y, 66);
  else shape(h.shape || 'circle', x, y, h.shape ? 27 : 30, h.color ? h.color.c : ink);
}

// ---------- 出题 ----------
const others = (list, x, k) => shuffle(list.filter(v => v !== x)).slice(0, k);
function range(a, b) { return Array.from({ length: b - a + 1 }, (_, i) => a + i); }
function makeSteps(rule, lv, half, odd) {
  let N = rule === 'number' ? [5, 9, 10, 8, 10][lv - 1] : [5, 7, 8, 8, 9][lv - 1];
  if (half) N = Math.ceil(N / 2);
  const K = [2, 3, 4, 3, 4][lv - 1];   // 每一层几个岩点
  const start = lv === 3 ? randi(6, 11) : 1;
  const max = [5, 9, 20, 20, 20][lv - 1];
  const useDots = lv <= 3;
  const hold = n => ({ n, dots: useDots && n <= 10 });
  let last = null;
  const next = list => { const v = shuffle(list.filter(x => x !== last))[0]; last = v; return v; };
  return range(0, N - 1).map(i => {
    let ask, hint, good, bad, card;
    if (rule === 'number' && lv <= 3) {
      const n = start + i;
      good = hold(n); bad = others(range(1, Math.max(max, n + 2)), n, K - 1).map(hold);
      ask = '找数字' + zh(n); hint = '找' + zh(n); card = { n }; good.say = zh(n);
      bad.forEach(h => { h.say = zh(h.n); });
    } else if (rule === 'number') {
      const kind = lv === 4 ? (i % 3 === 2 ? 'big' : 'add') : ['add', 'sub', 'hanzi'][i % 3];
      const top = lv === 4 ? 10 : 20;
      let n;
      if (kind === 'add') {
        n = randi(lv === 4 ? 3 : 8, top); const a = randi(1, n - 1);
        ask = zh(a) + '加' + zh(n - a) + '是几？'; card = { sum: a + '+' + (n - a) };
      } else if (kind === 'sub') {
        const a = randi(8, 20), b = randi(1, a - 1); n = a - b;
        ask = zh(a) + '减' + zh(b) + '是几？'; card = { sum: a + '-' + b };
      } else if (kind === 'hanzi') {
        n = randi(1, 10); ask = '找汉字' + zh(n); card = { n };
      } else { n = randi(4, 10); ask = '找最大的数！'; card = { big: true }; }
      const pool = kind === 'big' ? range(1, n - 1) : range(1, kind === 'hanzi' ? 10 : top);
      const h = v => ({ n: v, hanzi: kind === 'hanzi', say: zh(v) });
      good = h(n); bad = others(pool, n, K - 1).map(h); hint = ask;
    } else if (rule === 'parity') {
      const all = range(1, max < 10 ? 10 : max);
      const n = shuffle(all.filter(v => v % 2 === (odd ? 1 : 0)))[0];
      const h = v => ({ n: v, dots: v <= 10, say: zh(v) });
      good = h(n); bad = shuffle(all.filter(v => v % 2 === (odd ? 0 : 1))).slice(0, K - 1).map(h);
      ask = odd ? '找单数！' : '找双数！'; hint = odd ? '单数两个两个数多一个' : '双数正好两两成对'; card = { parity: odd };
    } else if (rule === 'animal') {
      const a = next(ANIMALS);
      const h = v => ({ animal: v.id, say: v.zh });
      good = h(a); bad = others(ANIMALS, a, K - 1).map(h);
      ask = lv === 1 ? a.cry + '！找' + a.zh : a.cry + '！谁在叫？'; hint = a.cry + '！找' + a.zh; card = { cry: a };
    } else {
      const byColor = rule === 'color';
      const cols = lv === 1 ? COLORS.slice(0, 4) : COLORS;
      const shps = lv === 1 ? SHAPES.slice(0, 4) : SHAPES;
      const c = byColor || lv >= 4 ? (byColor ? next(cols) : shuffle(cols.slice())[0]) : null;
      const s = !byColor || lv >= 4 ? (!byColor ? next(shps) : shuffle(shps.slice())[0]) : null;
      const h = (cc, ss) => ({ color: cc, shape: ss && ss.id, say: (cc ? cc.zh + (ss ? '的' : '') : '') + (ss ? ss.zh : '') });
      good = h(c, s);
      if (c && s) {   // 两个条件：干扰项只对一个
        const oc = others(cols, c, 3), os = others(shps, s, 3);
        bad = [h(c, os[0]), h(oc[0], s), h(oc[1], os[1])].slice(0, K - 1);
      } else bad = c ? others(cols, c, K - 1).map(v => h(v, null)) : others(shps, s, K - 1).map(v => h(null, v));
      ask = '找' + good.say; hint = ask; card = good;
    }
    good.good = true;
    return { ask, hint, card, holds: shuffle([good, ...bad]) };
  });
}

// ---------- 布局 ----------
const STEP = 130;                          // 两层之间的高度
const BASE = 320;                          // 起点时镜头的偏移，脚不被字幕挡住
const XS = { 2: [375, 585], 3: [330, 480, 630], 4: [300, 420, 540, 660] };
const SIGN = { x: 772, y: 100, w: 172, h: 168 };
const FLAG = { x: 610, y: 230, w: 130, h: 200 };
const LIMBS = ['lh', 'rh', 'lf', 'rf'];
const INTRO = { number: '今天按数字爬！', color: '今天看颜色爬！', shape: '今天看形状爬！', animal: '听听是谁在叫！', parity: '今天找单数双数！' };

defScene('climb', {
  enter(opts = {}) {
    const lv = level();
    const rule = pickFresh('climb.rule', lv >= 3 ? RULES : RULES.filter(r => r !== 'parity'), 1, lv >= 3 ? 2 : 1)[0];
    this.lv = lv; this.rule = rule; this.inMission = !!opts.inMission;
    this.theme = pickFresh('climb.theme', THEMES);
    this.odd = rule === 'parity' && pickFresh('climb.odd', ['odd', 'even'], 1, 1)[0] === 'odd';
    this.steps = makeSteps(rule, lv, this.inMission, this.odd);
    const N = this.N = this.steps.length;
    this.steps.forEach((s, i) => {
      const xs = XS[s.holds.length];
      s.y = -(i + 1) * STEP;
      s.holds.forEach((h, j) => {
        h.x = xs[j] + randi(-6, 6); h.y = s.y + (s.holds.length === 4 ? (j % 2 ? 7 : -7) : randi(-7, 7));
        h.spr = holdSprite(this.theme); h.shake = 0;
      });
    });
    // 途中事件：放在某几层之后
    const evs = pickFresh('climb.event', ['bird', 'rocks', 'eagle'], this.inMission ? 1 : 2, 1);
    const at = shuffle(range(1, Math.max(1, N - 2))).slice(0, evs.length);
    this.events = {}; at.forEach((k, i) => { this.events[k] = evs[i]; });
    this.cliff = cliffSprite(this.theme);
    this.footRock = blob(11, 7, this.theme.rock);
    this.pine = this.makePine();
    this.topY = -N * STEP - 70;

    this.k = 0; this.mistakes = 0; this.t = 0; this.busy = false; this.ev = null; this.summit = false; this.planted = 0;
    this.glow = 0; this.token = 0; this.hand = 0; this.pebbles = []; this.slip = 0; this.nag = 0;
    this.body = { x: 480, y: 62 };
    this.lim = { lh: { x: 448, y: 62 }, rh: { x: 512, y: 62 }, lf: { x: 455, y: 140 }, rf: { x: 505, y: 140 } };
    this.to = { body: { ...this.body } }; LIMBS.forEach(n => { this.to[n] = { ...this.lim[n] }; });
    this.cam = BASE;
    const tk = ++this.token;
    say((this.inMission ? '爬上这座山！' : INTRO[rule]), { then: () => { if (tk === this.token) this.askNow(); } });
  },

  makePine() {
    const c = canvas(30, 56), g = c.getContext('2d');
    dot(g, 13, 44, '#6b4a2b', 4, 12);
    [[2, 10], [14, 13], [28, 15]].forEach(([top, half]) => {
      for (let y = 0; y < 18; y++) {
        const w = Math.round((y + 1) / 18 * half);
        dot(g, 15 - w, top + y, '#2f6b22', w * 2, 1); dot(g, 15 - w, top + y, '#4f9a3a', w, 1);
      }
    });
    return c;
  },

  // ---------- 流程 ----------
  askNow() {
    const s = this.steps[this.k]; if (!s || this.ev) return;
    say(s.ask);
    if (s.card.cry) s.card.cry.f.concat(s.card.cry.f[0]).forEach((f, i) => tone(f, 0.16, 'triangle', 0.07, f * 0.85, 1.2 + i * 0.2));
  },
  move(name, x, y) { this.to[name] = { x, y }; },
  // 爬到第 k 层的某个岩点：先伸手，再拉身体，最后蹬腿
  climbTo(h, after) {
    this.busy = true; this.glow = 0;
    const lead = this.hand++ % 2 ? 'rh' : 'lh', other = lead === 'lh' ? 'rh' : 'lh';
    this.move(lead, h.x + (lead === 'lh' ? -40 : 40), h.y - 6); sfx.tap();
    later(0.3, () => {
      sfx.jump(); this.move('body', h.x, h.y + 66); this.move(other, h.x + (other === 'lh' ? -40 : 40), h.y - 6);
    });
    later(0.55, () => { this.move('lf', h.x - 36, h.y + STEP + 2); sfx.step(); });
    later(0.75, () => { this.move('rf', h.x + 36, h.y + STEP + 2); sfx.step(); });
    later(1.1, () => { this.busy = false; after(); });
  },
  pass(h, line) {
    this.k++; h.done = true; this.token++;
    burst(h.x, h.y + this.cam, ['#ffd23f', '#fff', '#8fd05a'], 12, 180);
    say(line || h.say + '！');
    this.climbTo(h, () => this.arrive());
  },
  arrive() {
    if (this.k >= this.N) return this.toSummit();
    const e = this.events[this.k];
    if (e) { delete this.events[this.k]; return this.startEvent(e); }
    const tk = ++this.token;
    later(0.3, () => { if (tk === this.token) this.askNow(); });
  },
  startEvent(type) {
    const b = this.to.body;
    this.ev = { type, t: 0, x: -80, y: 0, tx: 0, ty: 0, ready: false, gone: 0 };
    if (type === 'bird') {
      this.ev.x = -80; this.ev.y = 60; this.ev.tx = b.x + 62; this.ev.ty = b.y + this.targetCam() - 34;
      say('小鸟飞来啦！点点它'); [1400, 1800, 1500].forEach((f, i) => tone(f, 0.1, 'sine', 0.06, f * 1.3, 0.6 + i * 0.15));
    } else if (type === 'eagle') {
      this.ev.x = W + 90; this.ev.y = 40; this.ev.tx = b.x > 560 ? b.x - 105 : b.x + 105; this.ev.ty = 80;
      say('老鹰送绳子！抓住它'); tone(1500, 0.5, 'sawtooth', 0.04, 700, 0.3);
    } else {
      this.pebbles = [];
      say('掉石头啦！先停一停');
      tone(110, 0.5, 'sawtooth', 0.05, 60);
    }
  },
  endEvent(line) {
    this.ev = null;
    const tk = ++this.token;
    say(line, { then: () => { if (tk === this.token) this.askNow(); } });
  },
  toSummit() {
    this.busy = true; this.summit = true; this.token++;
    const y = this.topY;
    this.move('lh', 448, y); this.move('rh', 512, y); this.move('body', 480, y + 20);
    later(0.6, () => { sfx.jump(); this.move('body', 480, y - 76); this.move('lf', 462, y); this.move('rf', 498, y); this.move('lh', 436, y - 56); this.move('rh', 524, y - 56); });
    later(1.3, () => { this.busy = false; say('到山顶啦！点红旗！'); });
  },
  plant() {
    this.planted = 0.01; this.busy = true; sfx.win();
    this.move('rh', 560, this.topY - 120);
    burst(FLAG.x + 40, 260, ['#e8322b', '#ffd23f', '#fff'], 40, 320);
    say('太棒了！爬到山顶啦！');
    later(2.4, () => done({ title: '爬到山顶了！', stars: this.mistakes <= 1 ? 3 : this.mistakes <= 3 ? 2 : 1, mistakes: this.mistakes }));
  },
  targetCam() { return this.summit ? 420 - this.topY : BASE + this.k * STEP; },

  update(dt) {
    this.t += dt;
    const ease = (p, q, v) => { const a = Math.min(1, dt * v); p.x += (q.x - p.x) * a; p.y += (q.y - p.y) * a; };
    ease(this.body, this.to.body, 7); LIMBS.forEach(n => ease(this.lim[n], this.to[n], 11));
    this.cam += (this.targetCam() - this.cam) * Math.min(1, dt * 3.2);
    this.slip = Math.max(0, this.slip - dt);
    this.glow = Math.max(0, this.glow - dt);
    if (this.planted) this.planted = Math.min(1, this.planted + dt * 1.2);
    this.steps.forEach(s => s.holds.forEach(h => { h.shake = Math.max(0, h.shake - dt); }));

    const e = this.ev;
    if (e) {
      e.t += dt;
      if (e.type === 'rocks') {
        if (e.t < 2.6 && Math.random() < dt * 9) this.pebbles.push({ x: rand(260, 700), y: -20, v: rand(200, 330), r: rand(7, 13), a: rand(0, 6) });
        if (e.t > 3.4) this.endEvent('好啦，继续爬！');
      } else {
        const a = Math.min(1, dt * 2.6);
        const tx = e.gone ? (e.type === 'bird' ? W + 150 : -200) : e.tx, ty = e.gone ? -80 : e.ty;
        e.x += (tx - e.x) * a; e.y += (ty - e.y) * a;
        if (!e.gone && e.t > 0.9) e.ready = true;
        if (e.gone) { e.gone += dt; if (e.gone > 1 && e.type === 'bird') this.endEvent('小鸟再见！继续爬'); }
      }
      if (this.ev && !e.gone && idle() > 6) say(e.type === 'bird' ? '点点小鸟！' : e.type === 'eagle' ? '点点绳子！' : '停一停！');
    } else if (!this.busy && !this.planted && idle() > 6) {
      this.glow = 3;
      if (this.summit) say('点点红旗！');
      else if (this.nag++ % 2) say(this.steps[this.k].hint); else this.askNow();
    }
    this.pebbles.forEach(p => { p.y += p.v * dt; p.a += dt * 6; });
    this.pebbles = this.pebbles.filter(p => p.y < H + 30);
  },

  tap(x, y) {
    if (this.planted) return;
    const e = this.ev;
    if (e) {
      if (e.type === 'bird' && e.ready && !e.gone && Math.hypot(x - e.x, y - e.y) < 75) {
        e.gone = 0.01; sfx.pop(); starBurst(e.x, e.y); tone(1600, 0.2, 'sine', 0.06, 2200);
      } else if (e.type === 'eagle' && e.ready && !e.gone && Math.abs(x - e.x) < 75 && y > e.y - 50 && y < e.y + 260) {
        e.gone = 0.01; this.ev = null; sfx.pop();
        const g = this.steps[this.k].holds.find(h => h.good);
        this.pass(g, '抓稳啦！飞上去！');
      } else if (e.type === 'rocks') { sfx.tap(); say('等石头掉完哦'); }
      return;
    }
    if (inside(SIGN, x, y) && !this.summit) { sfx.tap(); this.glow = this.lv === 1 ? 2 : 0; this.askNow(); return; }
    if (this.busy) return;
    if (this.summit) { if (inside(FLAG, x, y)) this.plant(); return; }
    const s = this.steps[this.k];
    const h = s.holds.find(h => Math.hypot(h.x - x, h.y + this.cam - y) < 62);
    if (!h) return;
    if (h.good) return this.pass(h);
    // 选错：伸手过去，脚下一滑，被保险绳拉住
    this.mistakes++; this.busy = true; this.token++; h.shake = 0.6; this.slip = 1.1;
    sfx.wrong(); say('这是' + h.say + (this.rule === 'parity' ? (this.odd ? '，是双数' : '，是单数') : '，再找找'));
    const b = { ...this.to.body }, lim = {}; LIMBS.forEach(n => { lim[n] = { ...this.to[n] }; });
    this.move('body', b.x, b.y + 34);
    LIMBS.forEach(n => this.move(n, lim[n].x, lim[n].y + (n[1] === 'h' ? 22 : 30)));
    later(0.6, () => { this.move('body', b.x, b.y); LIMBS.forEach(n => this.move(n, lim[n].x, lim[n].y)); });
    later(1.2, () => { this.busy = false; this.glow = 2; const tk = ++this.token; later(0.8, () => { if (tk === this.token && !this.ev) this.askNow(); }); });
  },

  auto() {
    if (this.planted) return null;
    const e = this.ev;
    if (e) {
      if (e.type === 'rocks' || e.gone || !e.ready) return null;
      return e.type === 'bird' ? { x: e.x, y: e.y } : { x: e.x, y: e.y + 120 };
    }
    if (this.busy || Math.abs(this.cam - this.targetCam()) > 3) return null;
    if (this.summit) return { x: FLAG.x + FLAG.w / 2, y: FLAG.y + FLAG.h / 2 };
    const h = this.steps[this.k].holds.find(h => h.good);
    return { x: h.x, y: h.y + this.cam };
  },
  sig() {
    return [this.theme.id, this.rule, this.steps.map(s => s.holds.map(h => h.say).join()).join('|'), JSON.stringify(this.events)].join(';');
  },

  // ---------- 画面 ----------
  draw() {
    const cam = this.cam, p = clamp((cam - BASE) / (420 - this.topY - BASE), 0, 1);
    this.drawSky(p);
    this.drawCliff(cam);
    if (this.theme.id === 'ice') for (let i = 0; i < 26; i++) {
      ctx.fillStyle = 'rgba(255,255,255,0.8)';
      ctx.fillRect((i * 137 + Math.sin(this.t + i) * 30) % W, (i * 89 + this.t * 50 + cam * 0.3) % H, 4, 4);
    }
    this.drawRope(cam);
    this.drawHolds(cam);
    this.drawClimber(cam);
    this.drawFront(p, cam);
    if (this.summit) this.drawFlag();
    this.drawMeter();
    if (!this.summit) this.drawSign();
    this.drawEvent(cam);
  },
  drawSky(p) {
    const mix = (a, b, t) => {
      const v = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), x = v(a), y = v(b);
      return 'rgb(' + x.map((c, i) => Math.round(c + (y[i] - c) * t)).join() + ')';
    };
    const up = clamp((p - 0.55) / 0.45, 0, 1);
    sky(mix('#8fd3ff', '#6a5aa8', up), mix('#e2f6ff', '#ffc27a', up));
    if (up > 0) {   // 山顶日出
      const sy = 520 - up * 290;
      ctx.save(); ctx.translate(150, sy);
      ctx.globalAlpha = up * 0.45; ctx.fillStyle = '#fff0b0';
      for (let i = 0; i < 12; i++) { ctx.rotate(Math.PI / 6); ctx.beginPath(); ctx.moveTo(-9, 76); ctx.lineTo(9, 76); ctx.lineTo(0, 130 + Math.sin(this.t * 2 + i) * 10); ctx.fill(); }
      ctx.globalAlpha = 1; ctx.beginPath(); ctx.arc(0, 0, 66, 0, Math.PI * 2); ctx.fillStyle = '#ffd23f'; ctx.fill();
      ctx.beginPath(); ctx.arc(0, 0, 48, 0, Math.PI * 2); ctx.fillStyle = '#ffe98a'; ctx.fill();
      ctx.restore();
    }
    hills(60, mix('#8ab8c8', '#8a6a9a', up), 360 + p * 330, 45);
    hills(400, mix('#6aa05a', '#6a5a70', up), 430 + p * 420, 30);
    const off = this.t * 14;
    for (let i = 0; i < 7; i++) {
      const y = -260 + i * 110 + p * 420;
      if (y > -60 && y < H + 40) cloud((i * 271 + off * (1 + i % 3 * 0.4)) % (W + 260) - 130, y, 0.6 + (i % 3) * 0.25);
    }
  },
  drawCliff(cam) {
    const c = this.cliff, th = c.height * PX, x = 480 - c.width * PX / 2;
    const top = this.topY + cam;
    ctx.save(); ctx.beginPath(); ctx.rect(0, Math.max(0, top), W, H); ctx.clip();
    for (let y = ((cam % th) + th) % th - th; y < H; y += th) blit(c, x, y);
    ctx.restore();
    if (top > -40) {   // 山顶草地
      ctx.fillStyle = '#2b1d14'; ctx.fillRect(x - 14, top - 8, c.width * PX + 28, 34);
      ctx.fillStyle = this.theme.id === 'ice' ? '#ffffff' : '#7cbf4a'; ctx.fillRect(x - 10, top - 4, c.width * PX + 20, 24);
      for (let i = 0; i < 24; i++) {
        const gx = x + i * 23, s = Math.sin(this.t * 2 + i) * 3;
        ctx.fillRect(gx + s, top - 14, 5, 12); ctx.fillRect(gx - 4, top + 20, 12, 6 + (i % 3) * 5);
      }
    }
  },
  drawHolds(cam) {
    for (let i = 0; i < this.k; i++) { const s = this.steps[i]; const h = s.holds.find(h => h.good); if (h.y + cam < H + 60) this.drawHold(h, cam, false); }
    // 脚踩的小石头
    if (this.k > 0 && !this.summit) ['lf', 'rf'].forEach(n => blitC(this.footRock, this.to[n].x, this.to[n].y + 14, PX));
    for (let i = this.k; i < this.N; i++) {
      const s = this.steps[i];
      if (s.y + cam < -70) break;
      s.holds.forEach(h => this.drawHold(h, cam, i === this.k && !this.ev));
    }
  },
  drawHold(h, cam, active) {
    const x = h.x + Math.sin(h.shake * 60) * h.shake * 10, y = h.y + cam;
    const flash = active && h.good && (this.glow > 0 || this.lv === 1) && !this.busy;
    if (flash) {
      ctx.globalAlpha = 0.45 + 0.35 * Math.sin(this.t * 7);
      ctx.fillStyle = '#fff27a'; ctx.beginPath(); ctx.ellipse(x, y, 72, 62, 0, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
    }
    blitC(h.spr, x, y);
    if (active) face(h, x, y, this.theme.ink);
    else if (h.done) starShape(x, y, 14, '#ffd23f', '#2b1d14');
  },
  swing() { return Math.sin(this.t * 2.2) * 3 + Math.sin(this.slip * 14) * this.slip * 16; },
  drawRope(cam) {
    const bx = this.body.x + this.swing(), by = this.body.y + cam, ay = Math.max(-20, this.topY + cam);
    ctx.lineWidth = 9; ctx.strokeStyle = '#2b1d14';
    ctx.beginPath(); ctx.moveTo(480, ay); ctx.quadraticCurveTo(480 + (bx - 480) * 0.2 + 46, (ay + by) / 2, bx, by + 22); ctx.stroke();
    ctx.lineWidth = 5; ctx.strokeStyle = '#ffd23f'; ctx.stroke();
  },
  drawClimber(cam) {
    const t = this.t;
    const bx = this.body.x + this.swing(), by = this.body.y + cam + Math.sin(t * 3) * 1.5;
    const L = n => ({ x: this.lim[n].x, y: this.lim[n].y + cam });
    const lh = L('lh'), rh = L('rh'), lf = L('lf'), rf = L('rf');
    // 休息时偶尔蹬一下腿
    if (!this.summit && this.k > 0 && !this.busy && t % 5 > 4.4) rf.x += Math.sin((t % 5 - 4.4) * 20) * 12;
    const limb = (x0, y0, x1, y1, bend, col, end, r) => {
      const d = Math.hypot(x1 - x0, y1 - y0) || 1, over = Math.max(0, 78 - d) * 0.45;
      const mx = (x0 + x1) / 2 + bend * (over + 8), my = (y0 + y1) / 2 + over * 0.3;
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(mx, my); ctx.lineTo(x1, y1);
      ctx.lineWidth = 17; ctx.strokeStyle = '#2b1d14'; ctx.stroke();
      ctx.lineWidth = 10; ctx.strokeStyle = col; ctx.stroke();
      ctx.fillStyle = '#2b1d14'; ctx.fillRect(x1 - r - 3, y1 - r - 3, r * 2 + 6, r * 2 + 6);
      ctx.fillStyle = end; ctx.fillRect(x1 - r, y1 - r, r * 2, r * 2);
    };
    limb(bx - 14, by + 24, lf.x, lf.y - 6, -1, PAL_ME.P, PAL_ME.O, 8);
    limb(bx + 14, by + 24, rf.x, rf.y - 6, 1, PAL_ME.P, PAL_ME.O, 8);
    ctx.fillStyle = '#2b1d14'; ctx.fillRect(bx - 27, by - 14, 54, 48);
    ctx.fillStyle = PAL_ME.U; ctx.fillRect(bx - 23, by - 10, 46, 40);
    ctx.fillStyle = PAL_ME.D; ctx.fillRect(bx - 14, by - 10, 6, 28); ctx.fillRect(bx + 8, by - 10, 6, 28);
    ctx.fillStyle = PAL_ME.B; ctx.fillRect(bx - 23, by + 17, 46, 9);
    ctx.fillStyle = PAL_ME.Y; ctx.fillRect(bx - 5, by + 17, 10, 9);
    limb(bx - 22, by - 3, lh.x, lh.y, -1, PAL_ME.U, PAL_ME.S, 7);
    limb(bx + 22, by - 3, rh.x, rh.y, 1, PAL_ME.U, PAL_ME.S, 7);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(SPR.me[0], 0, 0, 12, 10, Math.round(bx - 30), Math.round(by - 58), 60, 50);
  },
  drawFront(p, cam) {
    // 起点的树林和地面
    const gy = 140 + cam;
    if (gy < H + 60) {
      ctx.fillStyle = '#2b1d14'; ctx.fillRect(0, gy - 4, W, 4);
      ctx.fillStyle = '#7cbf4a'; ctx.fillRect(0, gy, W, H);
      ctx.fillStyle = '#d9b77a'; ctx.fillRect(390, gy, 180, H);
      for (let i = 0; i < 16; i++) { ctx.fillStyle = i % 2 ? '#e8322b' : '#ffd23f'; ctx.fillRect((i * 193) % W, gy + 14 + (i * 29) % 40, 6, 6); }
    }
    const base = 500 + (cam - BASE) * 0.6;
    [[10, 0, 4], [100, 30, 3], [760, 24, 3], [850, -6, 4], [190, 44, 2], [720, 46, 2]].forEach(([x, dy, k], i) => {
      const y = base + dy - 56 * k;
      if (y < H) blit(this.pine, x + Math.sin(this.t * 1.3 + i) * 2, y, k);
    });
    if (p > 0.3 && p < 0.75) {   // 穿过云层
      ctx.globalAlpha = 0.55 * (1 - Math.abs(p - 0.52) / 0.23);
      for (let i = 0; i < 3; i++) cloud((i * 430 + this.t * 40) % (W + 300) - 150, 150 + i * 150 + (p - 0.5) * 300, 1.3);
      ctx.globalAlpha = 1;
    }
  },
  drawFlag() {
    const x = FLAG.x + 30, ground = this.topY + this.cam;
    const h = 60 + this.planted * 150;
    ctx.fillStyle = '#2b1d14'; ctx.fillRect(x - 6, ground - h - 4, 12, h + 4);
    ctx.fillStyle = '#d3d8dc'; ctx.fillRect(x - 3, ground - h, 6, h);
    chinaFlag(x + 4, ground - h, 100, this.t * 5);
    if (!this.planted && !this.busy) icon('ui.hand', x + 50, ground - 30 + Math.sin(this.t * 5) * 8, 54);
  },
  drawEvent(cam) {
    this.pebbles.forEach(p => {
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a);
      ctx.fillStyle = '#2b1d14'; ctx.fillRect(-p.r - 3, -p.r - 3, p.r * 2 + 6, p.r * 2 + 6);
      ctx.fillStyle = '#968a75'; ctx.fillRect(-p.r, -p.r, p.r * 2, p.r * 2);
      ctx.fillStyle = '#cfc4ae'; ctx.fillRect(-p.r, -p.r, p.r, p.r);
      ctx.restore();
    });
    const e = this.ev; if (!e) return;
    if (e.type === 'rocks') {   // 停止手势牌
      const s = 1 + Math.sin(e.t * 8) * 0.05;
      ctx.fillStyle = '#e8322b'; ctx.beginPath(); ctx.arc(856, 370, 64 * s, 0, Math.PI * 2); ctx.fill();
      ctx.lineWidth = 6; ctx.strokeStyle = '#2b1d14'; ctx.stroke();
      icon('ui.hand', 856, 370, 86);
    } else if (e.type === 'bird') {
      icon('climb.bird', e.x, e.y + Math.sin(e.t * (e.gone ? 20 : 5)) * 5, 72, { flip: e.gone > 0 });
    } else {
      const x = e.x + Math.sin(e.t * 2) * 5;
      ctx.lineWidth = 12; ctx.strokeStyle = '#2b1d14'; ctx.beginPath(); ctx.moveTo(x, e.y + 20); ctx.lineTo(x, e.y + 200); ctx.stroke();
      ctx.lineWidth = 7; ctx.strokeStyle = '#ffd23f'; ctx.stroke();
      ctx.lineWidth = 12; ctx.strokeStyle = '#2b1d14'; ctx.beginPath(); ctx.arc(x, e.y + 222, 24, 0, Math.PI * 2); ctx.stroke();
      ctx.lineWidth = 7; ctx.strokeStyle = '#ffd23f'; ctx.stroke();
      icon('climb.eagle', x, e.y + Math.sin(e.t * 9) * 6, 130);
      if (e.ready) icon('ui.hand', x + 46, e.y + 240 + Math.sin(e.t * 6) * 8, 56);
    }
  },
  drawMeter() {
    // 左边的高度条
    const x = 52, y0 = 440, y1 = 150, at = i => y0 - (y0 - y1) * i / this.N;
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; rr(x - 22, y1 - 40, 44, y0 - y1 + 58, 22); ctx.fill();
    ctx.fillStyle = '#f7e6b5'; ctx.fillRect(x - 3, y1, 6, y0 - y1);
    for (let i = 1; i <= this.N; i++) { ctx.fillStyle = i <= this.k ? '#ffd23f' : '#c9b98f'; ctx.beginPath(); ctx.arc(x, at(i), 7, 0, Math.PI * 2); ctx.fill(); }
    starShape(x, y1 - 22, 14, this.planted ? '#ffd23f' : '#e8322b', '#2b1d14');
    ctx.drawImage(SPR.me[0], 0, 0, 12, 10, x - 18, at(this.k) - 15, 36, 30);
  },
  drawSign() {
    const { x, y, w, h } = SIGN, cx = x + w / 2, cy = y + h / 2;
    ctx.fillStyle = '#6b4a2b'; ctx.fillRect(cx - 9, y + h - 6, 18, 50);
    ctx.fillStyle = '#f7e6b5'; rr(x, y, w, h, 20); ctx.fill();
    ctx.lineWidth = 8; ctx.strokeStyle = '#8a5a2b'; ctx.stroke();
    ctx.lineWidth = 3; ctx.strokeStyle = '#2b1d14'; rr(x - 4, y - 4, w + 8, h + 8, 23); ctx.stroke();
    const s = this.steps[Math.min(this.k, this.N - 1)];
    if (this.ev || this.k >= this.N) { icon('ui.hand', cx, cy, 80, { alpha: 0.5 }); return; }
    const c = s.card, ink = '#3b2a1c';
    if (c.sum) { text(c.sum, cx, cy - 22, 52, ink, 'center', null); text('= ?', cx, cy + 40, 44, '#e8322b', 'center', null); }
    else if (c.big) {
      [34, 62, 100].forEach((bh, i) => { ctx.fillStyle = i === 2 ? '#e8322b' : '#c9b98f'; ctx.fillRect(cx - 54 + i * 40, cy + 52 - bh, 30, bh); });
      starShape(cx + 41, cy - 62, 15);
    } else if (c.parity !== undefined) {   // 成对的点：单数多出一个
      for (let i = 0; i < (c.parity ? 5 : 6); i++) {
        ctx.fillStyle = c.parity && i === 4 ? '#e8322b' : '#3d7ad6';
        ctx.beginPath(); ctx.arc(cx - 36 + Math.floor(i / 2) * 36, cy - 30 + (i % 2) * 30, 12, 0, Math.PI * 2); ctx.fill();
      }
      text(c.parity ? '单数' : '双数', cx, cy + 46, 36, ink, 'center', null);
    } else if (c.cry) {
      icon('climb.speaker', cx, cy - 14, 96 + Math.sin(this.t * 5) * 4);
      text(c.cry.cry, cx, cy + 56, 30, ink, 'center', null);
    } else if (c.n !== undefined) {
      text(String(c.n), cx, cy - (c.n <= 10 ? 16 : 0), 92, '#e8322b', 'center', '#2b1d14');
      if (c.n <= 10) dots(c.n, cx, cy + 54, 6, ink);
    } else shape(c.shape || 'circle', cx, cy, c.shape ? 50 : 56, c.color ? c.color.c : '#8a5a2b');
  },
});
})();
