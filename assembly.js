'use strict';
// 紧急集合：抽一张任务卡，在宿舍里找装备，一件件穿到小兵身上，再集合报数去拉练（march.js）。
// 这里还提供 march.js 要用的：穿好装备的小兵 squadSoldier(gear, ...)。
(() => {
defActivity({ id: 'assembly', name: '紧急集合', icon: 'act.assembly', zone: 'camp', order: 3, roof: '#b5462f', scenes: ['march'] });

// ---------- 装备图标 ----------
defIcon('gear.helmet', [
  '....GGGGGG....',
  '..GGLLGGGGGG..',
  '.GGLGGRRGGGGG.',
  '.GLGGRRRRGGGG.',
  'GGGGGGRRGGGGGG',
  'GGGGGRGGRGGGGG',
  'FFFFFFFFFFFFFF',
  '.T..........T.',
  '..T........T..',
  '...TTTTTTTT...',
]);
defIcon('gear.hat', [
  '....uuuuuu....',
  '..uuuuuuuuuu..',
  '.uuuuRRuuuuuu.',
  '.HHHHHHHHHHHH.',
  'HHCHHCHHCHHCHH',
  'HHH........HHH',
  'HCH........HCH',
  'HHH........HHH',
  '.H..........H.',
]);
defIcon('gear.canteen', [
  '.....DDDD.....',
  '......gg......',
  '....GGGGGG....',
  '..GGLLGGGGGG..',
  '.GGLGGGGGGGGG.',
  '.TTTTTTTTTTTT.',
  '.GGGGGYYGGGGG.',
  '.GGGGGYYGGGGG.',
  '.TTTTTTTTTTTT.',
  '.GGGGGGGGGGGF.',
  '..GGGGGGGGFF..',
  '....FFFFFF....',
]);
defIcon('gear.backpack', [
  '.....tttt.....',
  '....t....t....',
  '..GGGGGGGGGG..',
  '.GGLGGGGGGGGG.',
  '.GLGGGRRGGGGG.',
  'uGGGGRRRRGGGGu',
  'uFFFFFFFFFFFFu',
  'uGGGYGGGGYGGGu',
  'uGuuuuuuuuuuGu',
  'uGuGGGGGGGGuGu',
  'uGuuuuuuuuuuGu',
  '.GGGGGGGGGGGG.',
  '..FFFFFFFFFF..',
]);
const BOOT = [
  '...TTTTTT.....',
  '...TttttT.....',
  '...TTYTTT.....',
  '...TTTTTT.....',
  '...TTYTTT.....',
  '...TTTTTT.....',
  '...TTYTTTT....',
  '...TTTTTTTTT..',
  '...TTTTTTTTTT.',
  '...TTTTTTTTTT.',
  '...DDDDDDDDDD.',
  '...DD.DD.DD.D.',
];
defIcon('gear.boot', BOOT, { T: '#8a5a2b', t: '#5a3a1c' });
defIcon('gear.rainboot', [
  '...YYYYYY.....',
  '...yyyyyy.....',
  '...YWYYYY.....',
  '...YWYYYY.....',
  '...YWYYYY.....',
  '...YYYYYY.....',
  '...YYYYYYY....',
  '...YYYYYYYYY..',
  '...YYYYYYYYYY.',
  '...YYYYYYYYYY.',
  '...yyyyyyyyyy.',
]);
const GLOVE = [
  '.....AA.......',
  '....AAAA.AA...',
  '...AAAAAAAA...',
  '...AAAAAAAAAA.',
  '.AAAAAAAAAAAA.',
  '.AAAAAAAAAAAA.',
  '.AAAAAAAAAAA..',
  '..AAAAAAAAAA..',
  '...AAAAAAAA...',
  '...EEEEEEEE...',
  '...EEEEEEEE...',
];
defIcon('gear.glove', GLOVE, { A: '#8a5a2b', E: '#4c7530' });
defIcon('gear.mitten', GLOVE, { A: '#e8322b', E: '#ffffff' });
defIcon('gear.biscuit', [
  '.HHHHHHHHHHHH.',
  'HHCHHHHHHHHCHH',
  'HCHtHHtHHtHHHT',
  'HHHHHHHHHHHHHT',
  'HHHtHHtHHtHHHT',
  'HHHHHHHHHHHHHT',
  'HHHtHHtHHtHHHT',
  'HHHHHHHHHHHHHT',
  'HHCHHHHHHHHCTT',
  '.TTTTTTTTTTTT.',
]);
defIcon('gear.raincoat', [
  '.....yyyy.....',
  '....yYYYYy....',
  '....yYSSYy....',
  '..YYYYyyYYYY..',
  '.YYWYYKYYYYYY.',
  'YYYWYYYYYYYyYY',
  'YY.WYYKYYYYyYY',
  'YY.YYYYYYYY.YY',
  '...YYYKYYYY...',
  '..YYYYYYYYYY..',
  '..YYYYKYYYYY..',
  '.YYYYYYYYYYYY.',
  '.yyyyyyyyyyyy.',
]);
defIcon('gear.flashlight', [
  '.........YYY..',
  '........gYYYY.',
  '.......ggWWYY.',
  '......gggWWY..',
  '.....ggggg....',
  '....RRggg.....',
  '....RRRg......',
  '...RRRR.......',
  '..RRRR........',
  '.DDRR.........',
  '.DDD..........',
]);
defIcon('gear.glow', [
  '..........Y...',
  '.Y.......LL...',
  '........LWL...',
  '.......LWL..Y.',
  '......LWL.....',
  '.....LWL......',
  '....LWL.......',
  '...LWL........',
  '..LLL....Y....',
  '.DDL..........',
  '.DD...........',
]);
defIcon('gear.medkit', [
  '.....DDDD.....',
  '.....D..D.....',
  '.WWWWWWWWWWWW.',
  'WWWWWWRRWWWWWW',
  'WWWWWWRRWWWWWW',
  'WWWWRRRRRRWWWW',
  'WWWWRRRRRRWWWW',
  'WWWWWWRRWWWWWW',
  'WWWWWWRRWWWWWW',
  'wwwwwwwwwwwwww',
]);
defIcon('gear.bandage', [
  '....WWWWWW....',
  '..WWWWWWWWWW..',
  '.WWWwwwwwwWWW.',
  '.WWwwWWWWwwWW.',
  'WWwwWWttWWwwWW',
  'WWwwWttttWwwWW',
  'WWwwWWttWWwwWW',
  '.WWwwWWWWwwWW.',
  '.WWWwwwwwwWWWW',
  '..WWWWWWWWWWWW',
  '....WWWWWW.WWW',
]);
defIcon('gear.teddy', [
  '.TT......TT...',
  'TCCT....TCCT..',
  'TCTTTTTTTTCT..',
  '.TTTTTTTTTT...',
  '.TTKTTTTKTT...',
  '.TTTCCCCTTT...',
  '..TTCKKCTT....',
  '...TTTTTT.....',
  '.TTTTRRTTTT...',
  'TT.TCCCCT.TT..',
  '...TCCCCT.....',
  '..TTTTTTTT....',
  '.TTTT..TTTT...',
]);
defIcon('gear.pillow', [
  'WW..........WW',
  'WWWWWWWWWWWWWW',
  '.WWbbWWWWbbWW.',
  '.WbbbbWWbbbbW.',
  '.WWbbWWWWbbWW.',
  '.WWWWWbbWWWWW.',
  '.WWWWbbbbWWWW.',
  'WWWWWWbbWWWWww',
  'ww.wwwwwwww.ww',
]);
defIcon('gear.melon', [
  'FF..........FF',
  'FGLLLLLLLLLLGF',
  'FGWWWWWWWWWWGF',
  '.FGRRRRRRRRGF.',
  '.FGRRKRRKRRGF.',
  '..FGRRRRRRGF..',
  '..FGRKRRKRGF..',
  '...FGRRRRGF...',
  '....FGRRGF....',
  '.....FGGF.....',
]);
defIcon('gear.duck', [
  '.....YYYY.....',
  '....YYKYYY....',
  '..OOOYYYYY....',
  '....YYYYY.....',
  '.....YYY....Y.',
  '...YYYYYYYYYY.',
  '..YYYyyyYYYYY.',
  '..YYYYyyYYYYY.',
  '...YYYYYYYYY..',
  '....yyyyyyy...',
]);
defIcon('gear.ball', [
  '....RRRRRR....',
  '..RRRRRRWWRR..',
  '.RRRRRRRRWWRR.',
  '.WWWWRRRRRRRR.',
  'WWWWWWWWRRRRRR',
  'BBBWWWWWWWRRRR',
  'BBBBBBBWWWWWWW',
  '.BBBBBBBBWWWW.',
  '.BBBBBBBBBBBB.',
  '..BBBBBBBBBB..',
  '....BBBBBB....',
]);
defIcon('gear.rain', [
  '.....wwww.....',
  '...wwwwwwww...',
  '..wwwwwwwwwww.',
  'wwwwwwwwwwwwww',
  'gggggggggggggg',
  '.gggggggggggg.',
  '..............',
  '..B...B...B...',
  '.BB..BB..BB...',
  '....B...B...B.',
  '...BB..BB..BB.',
]);
defIcon('gear.moon', [
  '.....YYYY.....',
  '...YYYY.....Y.',
  '..YYYY........',
  '.YYYY.........',
  '.YYYY....Y....',
  '.YYYY.........',
  '.YYYYY......Y.',
  '.YYYYYY....YY.',
  '..YYYYYYYYYY..',
  '...YYYYYYYY...',
  '.....YYYY.....',
]);
defIcon('gear.snow', [
  '......bb......',
  '...b..bb..b...',
  '....b.bb.b....',
  '.b...bbbb...b.',
  '..bb..bb..bb..',
  'bbbbbbWWbbbbbb',
  '..bb..bb..bb..',
  '.b...bbbb...b.',
  '....b.bb.b....',
  '...b..bb..b...',
  '......bb......',
]);
defIcon('gear.whistle', [
  '.........Y....',
  '....Y...Y..Y..',
  '.....Y....Y...',
  '.gggggggg.....',
  '.gWWgggggggggg',
  '.gggggggggggDD',
  '.ggggggg......',
  'gggKKggg......',
  'gggKKggg......',
  '.gggggg.......',
  '..gggg........',
]);

// ---------- 穿装备的小兵 ----------
// 16x21 的像素小兵，按穿了什么一层层画；frame 0/1 是跑步两帧，salute 是敬礼
const PAL = Object.assign({}, PAL_ME, {
  H: '#6b4a2b', W: '#ffffff', w: '#d3d8dc', C: '#f7e6b5', T: '#8a5a2b', t: '#5a3a1c',
  r: '#a81f1a', y: '#d99f1c', L: '#8fd05a', g: '#8f98a3', F: '#2f6b22', Q: '#b98a55',
});
const BODY = [
  '................',
  '................',
  '.....KKKKKK.....',
  '....KHHHHHHK....',
  '...KHHHHHHHHK...',
  '...KHSSSSSSHK...',
  '...KSSSSSSSSK...',
  '...KSEESSEESK...',
  '...KSSSSSSSSK...',
  '....KSSMMSSK....',
  '...KUUUUUUUUK...',
  '..KUUUDUUDUUUK..',
  '.KUUKUUUUUUKUUK.',
  '.KSSKBBYYBBKSSK.',
  '.KSSKUUUUUUKSSK.',
  '....KPPPPPPK....',
  '....KPPPPPPK....',
];
// [左上角列, 行, 图]，只盖住非 '.' 的格子
const LAYERS = {
  helmet: [2, 0, ['...KKKKKK...', '..KGGGGGGK..', '.KGGGRRGGGK.', 'KGGGRRRRGGGK', 'KGGGGRRGGGGK', 'KKKKKKKKKKKK']],
  hat: [2, 0, ['...KKKKKK...', '..KUUUUUUK..', '.KUUURRUUUK.', 'KQCQCQCQCQCK', 'KCQCQCQCQCQK', 'KQK......KQK', 'KQK......KQK', 'KCK......KCK', '.K........K.']],
  straps: [5, 10, ['t....t', 't....t', 't....t']],
  canteen: [10, 14, ['.DD.', 'KGGK', 'KGYK', 'KGGK', '.KK.']],
  medkit: [2, 14, ['.DD.', 'WWWW', 'WRRW', 'WWWW']],
  flashlight: [12, 12, ['.YY.', 'YWWY', '.gg.', '.RR.', '.RR.']],
  glow: [0, 10, ['.L.', 'LWL', 'LWL', 'LWL', '.L.']],
  bandage: [1, 11, ['WW', 'WR']],
};
const BACKPACK = ['..KKKKKKKKKKKK..', '.KFFFFFFFFFFFFK.', 'KFFFFFFFFFFFFFFK', 'KFtFFFFFFFFFFtFK', 'KFFFFFFFFFFFFFFK', 'KFFFFFFFFFFFFFFK', 'KFtFFFFFFFFFFtFK', '.KKKKKKKKKKKKKK.'];
const cache = {};
function sprite(gear, frame, salute, mate) {
  const key = [...gear].sort().join(',') + frame + (salute ? 's' : '') + (mate ? 'm' : '');
  if (cache[key]) return cache[key];
  const has = g => gear.includes(g);
  const grid = Array.from({ length: 21 }, () => Array(16).fill('.'));
  const put = (x, y, rows) => rows.forEach((r, j) => [...r].forEach((ch, i) => { if (ch !== '.' && grid[y + j]) grid[y + j][x + i] = ch; }));
  if (has('backpack')) put(0, 8, BACKPACK);
  const coat = has('raincoat'), glove = has('mitten') ? 'R' : has('glove') ? 'T' : 'S';
  put(0, 0, BODY.map((r, y) => {
    if (y >= 10) r = r.replace(/U/g, coat ? 'Y' : 'U').replace(/D/g, coat ? 'y' : 'D');
    if (y === 13 || y === 14) r = r.replace(/S/g, glove);
    return r;
  }));
  if (coat) put(4, 15, ['YYYYYYYY', 'yyyyyyyy']);
  const foot = has('rainboot') ? 'Y' : has('boot') ? 't' : 'W';
  const legs = frame
    ? ['...KPPKKPPK.....', '..KffK..KffK....', '..KffK..KffK....', '..KKKK..KKKK....']
    : ['....KPPKKPPK....', '....KffKKffK....', '...KfffKKfffK...', '...KKKKKKKKKK...'];
  put(0, 17, legs.map(r => r.replace(/f/g, foot)));
  if (has('backpack') && !coat) put(...LAYERS.straps);
  ['helmet', 'hat', 'canteen', 'medkit', 'flashlight', 'glow', 'bandage'].forEach(g => { if (has(g)) put(...LAYERS[g]); });
  if (salute) {   // 右手抬到眉边
    for (let y = 12; y <= 14; y++) for (let x = 11; x <= 15; x++) if (x > 11 || y > 12) grid[y][x] = '.';
    put(11, 6, ['.' + glove + glove + '..', '..' + (coat ? 'Y' : 'U') + glove + '.', '..K' + (coat ? 'Y' : 'U') + 'K', '...' + (coat ? 'Y' : 'U') + 'K', '..' + (coat ? 'Y' : 'U') + (coat ? 'Y' : 'U') + 'K']);
  }
  const pal = mate ? Object.assign({}, PAL, { S: '#e9b98a', H: '#2b1d14', U: PAL_MATE.U, P: PAL_MATE.P }) : PAL;
  return (cache[key] = makeSprite(grid.map(r => r.join('')), pal));
}
// 脚底中心在 (x, y)
window.squadSoldier = function (gear, x, y, scale, { frame = 0, salute = false, mate = false, face = 1 } = {}) {
  const s = sprite(gear, Math.abs(Math.floor(frame)) % 2, salute, mate);
  const w = s.width * scale, h = s.height * scale;
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  ctx.beginPath(); ctx.ellipse(x, y, w * 0.34, scale * 1.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.translate(Math.round(x), Math.round(y));
  if (face < 0) ctx.scale(-1, 1);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(s, -w / 2, -h, w, h);
  ctx.restore();
};

// ---------- 装备和任务卡 ----------
// spot：放在宿舍哪里；unit：量词；n：固定数量
const GEAR = {
  helmet: { name: '头盔', unit: '个', n: 1, icon: 'gear.helmet', spot: 'shelf' },
  hat: { name: '棉帽', unit: '顶', n: 1, icon: 'gear.hat', spot: 'shelf' },
  canteen: { name: '水壶', unit: '个', n: 1, icon: 'gear.canteen', spot: 'table' },
  backpack: { name: '背包', unit: '个', n: 1, icon: 'gear.backpack', spot: 'hook' },
  boot: { name: '靴子', unit: '只', n: 2, pair: true, icon: 'gear.boot', spot: 'bed' },
  rainboot: { name: '雨靴', unit: '只', n: 2, pair: true, icon: 'gear.rainboot', spot: 'bed' },
  glove: { name: '手套', unit: '只', n: 2, pair: true, icon: 'gear.glove', spot: 'box' },
  mitten: { name: '棉手套', unit: '只', n: 2, pair: true, icon: 'gear.mitten', spot: 'box' },
  biscuit: { name: '压缩饼干', short: '饼干', unit: '块', icon: 'gear.biscuit', spot: 'table' },
  raincoat: { name: '雨衣', unit: '件', n: 1, icon: 'gear.raincoat', spot: 'hook' },
  flashlight: { name: '手电筒', unit: '个', n: 1, icon: 'gear.flashlight', spot: 'table' },
  glow: { name: '荧光棒', unit: '根', n: 1, icon: 'gear.glow', spot: 'box' },
  medkit: { name: '急救包', unit: '个', n: 1, icon: 'gear.medkit', spot: 'box' },
  bandage: { name: '绷带', unit: '卷', n: 1, icon: 'gear.bandage', spot: 'table' },
};
const CARDS = [
  { id: 'rain', icon: 'gear.rain', intro: '下雨啦！紧急集合！', color: '#7f97ad', gear: ['helmet', 'canteen', 'backpack', 'glove', 'biscuit', 'raincoat', 'rainboot'] },
  { id: 'night', icon: 'gear.moon', intro: '天黑了！紧急集合！', color: '#2c3a6b', gear: ['helmet', 'canteen', 'backpack', 'boot', 'glove', 'biscuit', 'flashlight', 'glow'] },
  { id: 'snow', icon: 'gear.snow', intro: '下雪啦！紧急集合！', color: '#a9cbe0', gear: ['hat', 'canteen', 'backpack', 'boot', 'mitten', 'biscuit'] },
  { id: 'rescue', icon: 'gear.medkit', intro: '去救护！紧急集合！', color: '#6f9a48', gear: ['helmet', 'canteen', 'backpack', 'boot', 'glove', 'biscuit', 'medkit', 'bandage'] },
];
const SILLY = [
  { id: 'teddy', name: '玩具熊', icon: 'gear.teddy', spot: 'bed2' },
  { id: 'pillow', name: '枕头', icon: 'gear.pillow', spot: 'bed2' },
  { id: 'melon', name: '西瓜', icon: 'gear.melon', spot: 'floor' },
  { id: 'duck', name: '小鸭子', icon: 'gear.duck', spot: 'floor' },
  { id: 'ball', name: '皮球', icon: 'gear.ball', spot: 'floor' },
];
// 每个地方能放东西的位置（中心点）。同一处放不下就溢到地板上
const SPOTS = {
  shelf: [[160, 156], [255, 156]],
  table: [[655, 318], [748, 318], [841, 318], [920, 318], [702, 232], [795, 232], [888, 232]],
  hook: [[680, 142], [800, 142]],
  bed: [[80, 420], [175, 420]],
  bed2: [[95, 300], [205, 300]],
  box: [[668, 438], [762, 438], [856, 438]],
  floor: [[320, 430], [320, 310], [575, 420], [325, 190], [590, 195]],
};
const ME = { x: 480, y: 440, scale: 11 };

// 宿舍背景只画一次
let room = null;
function roomCanvas() {
  if (room) return room;
  room = document.createElement('canvas'); room.width = W; room.height = H;
  const g = room.getContext('2d');
  const box = (x, y, w, h, c) => { g.fillStyle = '#2b1d14'; g.fillRect(x - 4, y - 4, w + 8, h + 8); g.fillStyle = c; g.fillRect(x, y, w, h); };
  g.fillStyle = '#e6dcb8'; g.fillRect(0, 0, W, 350);
  g.fillStyle = '#d9cda3'; for (let x = 20; x < W; x += 48) g.fillRect(x, 0, 12, 350);
  g.fillStyle = '#b98a55'; g.fillRect(0, 350, W, H - 350);
  g.fillStyle = '#a8794a'; for (let y = 372; y < H; y += 28) g.fillRect(0, y, W, 4);
  g.fillStyle = '#8a5a2b'; g.fillRect(0, 344, W, 10);
  // 窗户
  box(350, 118, 260, 130, '#8fd3ff');
  g.fillStyle = '#f7e6b5'; g.fillRect(476, 118, 8, 130); g.fillRect(350, 180, 260, 8);
  // 架子
  box(104, 200, 204, 14, '#8a5a2b');
  g.fillStyle = '#6b4a2b'; g.fillRect(120, 214, 10, 24); g.fillRect(282, 214, 10, 24);
  // 挂钩
  box(622, 88, 244, 12, '#8a5a2b');
  g.fillStyle = '#2b1d14'; [680, 800].forEach(x => g.fillRect(x - 4, 98, 8, 14));
  // 床
  box(26, 330, 236, 40, '#6f9a48');
  g.fillStyle = '#89b463'; g.fillRect(26, 330, 236, 10);
  box(30, 300, 16, 26, '#8a5a2b');
  box(26, 374, 10, 90, '#6b4a2b'); box(250, 374, 10, 90, '#6b4a2b');
  g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(36, 374, 214, 90);
  // 桌子
  box(610, 362, 342, 16, '#a8703a');
  box(622, 380, 12, 36, '#6b4a2b'); box(928, 380, 12, 36, '#6b4a2b');
  // 桌上的小层板
  box(664, 272, 270, 10, '#8a5a2b');
  // 木箱
  box(624, 466, 278, 44, '#a8703a');
  g.fillStyle = '#6b4a2b'; for (let x = 634; x < 900; x += 46) g.fillRect(x, 470, 6, 36);
  return room;
}

defScene('assembly', {
  enter(opts) {
    this.opts = opts || {};
    const lv = level();
    this.lv = lv;
    this.card = pickFresh('assembly.card', CARDS);
    // 背包先拿还是后拿、顺序都随机
    this.orders = shuffle(this.card.gear.slice()).map(id => {
      const o = { id, n: GEAR[id].n };
      if (id === 'biscuit') {
        o.n = randi(1, 3);
        if (lv >= 4) { o.n = randi(2, 3); o.a = randi(1, o.n - 1); }   // 4 级起：加法
      }
      return o;
    });
    const used = {};
    const place = (def, id) => {
      let spot = def.spot, i = used[spot] || 0;
      if (i >= SPOTS[spot].length) { spot = 'floor'; i = used[spot] || 0; }
      used[spot] = i + 1;
      const [x, y] = SPOTS[spot][i];
      return { id, def, x: x + rand(-4, 4), y, shake: 0 };
    };
    this.items = [];
    const silly = shuffle(SILLY.slice()).slice(0, lv >= 3 ? 3 : 2);
    silly.forEach(s => this.items.push(Object.assign(place(s, s.id), { silly: true })));
    shuffle(this.orders.slice()).forEach(o => {
      const n = o.id === 'biscuit' ? 3 : o.n;
      for (let i = 0; i < n; i++) this.items.push(place(GEAR[o.id], o.id));
    });
    this.worn = []; this.flying = []; this.step = -1; this.got = 0; this.mistakes = 0;
    this.state = 'intro'; this.t = 0; this.beat = 0; this.called = 0; this.hint = false;
    say(this.card.intro, { then: () => later(0.3, () => this.next()) });
  },
  prompt() {
    const o = this.orders[this.step], g = GEAR[o.id];
    if (o.a) return '拿' + NUM_ZH[o.a] + '加' + NUM_ZH[o.n - o.a] + '块饼干！';
    if (g.pair) return '拿一双' + g.name + '，两' + g.unit + '！';
    return '拿' + (o.n === 2 ? '两' : NUM_ZH[o.n]) + g.unit + g.name + '！';
  },
  next() {
    this.step++; this.got = 0; this.hint = false;
    if (this.step >= this.orders.length) { this.rollCall(); return; }
    this.state = 'pick';
    say(this.prompt(), { queue: true });
  },
  rollCall() {
    this.state = 'whistle'; this.t = 0;
    for (let i = 0; i < 3; i++) { tone(2100, 0.25, 'square', 0.05, 2400, i * 0.45); tone(2150, 0.25, 'square', 0.03, 2450, i * 0.45); }
    say('穿好啦！小队集合！', { then: () => later(0.3, () => this.count(1)) });
  },
  count(i) {
    this.state = 'count'; this.called = i; this.calledAt = this.t; sfx.beep();
    say(NUM_ZH[i] + '！', { then: () => later(0.15, () => {
      if (i < 4) this.count(i + 1);
      else say('出发，去拉练！', { then: () => go('march', Object.assign({}, this.opts, { card: this.card.id, gear: this.worn, mistakes: this.mistakes })) });
    }) });
  },
  update(dt) {
    this.t += dt;
    this.items.forEach(it => it.shake = Math.max(0, it.shake - dt));
    this.flying.forEach(f => {
      f.p = Math.min(1, f.p + dt * 2.2);
      if (f.p >= 1 && !this.worn.includes(f.id)) { this.worn.push(f.id); burst(f.tx, f.ty, ['#ffd23f', '#fff'], 10, 160); }
    });
    this.flying = this.flying.filter(f => f.p < 1);
    if (this.state === 'intro' || this.state === 'pick') {
      this.beat -= dt; if (this.beat <= 0) { this.beat = 0.8; tone(110, 0.08, 'triangle', 0.04); }
    }
    if (this.state === 'pick' && idle() > 6) { this.hint = true; say(this.prompt()); }
  },
  draw() {
    ctx.drawImage(roomCanvas(), 0, 0);
    // 窗外的天气
    const id = this.card.id;
    ctx.save(); ctx.beginPath(); ctx.rect(350, 118, 260, 130); ctx.clip();
    ctx.fillStyle = id === 'night' ? '#1c2752' : id === 'rain' ? '#8ea3b5' : id === 'snow' ? '#cfe3f2' : '#8fd3ff';
    ctx.fillRect(350, 118, 260, 130);
    if (id === 'night') { icon('gear.moon', 560, 150, 46); for (let i = 0; i < 8; i++) starShape(365 + i * 33, 135 + (i * 47) % 90, 3 + Math.sin(this.t * 3 + i), '#fff', null); }
    else if (id === 'rain') { ctx.fillStyle = '#3d7ad6'; for (let i = 0; i < 30; i++) ctx.fillRect(355 + (i * 37) % 250, 118 + (i * 53 + this.t * 240) % 130, 3, 12); }
    else if (id === 'snow') { ctx.fillStyle = '#fff'; for (let i = 0; i < 24; i++) ctx.fillRect(355 + (i * 41) % 250 + Math.sin(this.t * 2 + i) * 6, 118 + (i * 59 + this.t * 40) % 130, 6, 6); }
    else { cloud(380 + (this.t * 12) % 220, 165, 0.45); ctx.fillStyle = '#4f9a3a'; ctx.fillRect(350, 222, 260, 26); }
    ctx.restore();
    ctx.fillStyle = '#f7e6b5'; ctx.fillRect(476, 118, 8, 130); ctx.fillRect(350, 180, 260, 8);
    // 警灯
    const alarm = this.state === 'intro' || this.state === 'pick';
    ctx.fillStyle = alarm && Math.sin(this.t * 8) > 0 ? '#ff3b30' : '#7a2020';
    ctx.beginPath(); ctx.arc(924, 44, 24, Math.PI, 0); ctx.fill(); ctx.fillRect(896, 44, 56, 10);

    if (this.state === 'whistle' || this.state === 'count') { this.drawSquad(); return; }

    const o = this.state === 'pick' && this.orders[this.step];
    this.items.forEach(it => {
      const right = o && it.id === o.id;
      if (right && (this.lv === 1 || this.hint)) {
        ctx.fillStyle = `rgba(255,210,63,${0.35 + Math.sin(this.t * 6) * 0.2})`;
        ctx.beginPath(); ctx.arc(it.x, it.y, 50, 0, Math.PI * 2); ctx.fill();
      }
      icon(it.def.icon, it.x, it.y, 80, { rot: it.shake ? Math.sin(this.t * 40) * 0.25 : 0, flip: it.def.pair && this.items.some(i => i !== it && i.id === it.id && i.x < it.x) });
    });
    squadSoldier(this.worn, ME.x, ME.y + (alarm ? Math.abs(Math.sin(this.t * 4)) * -4 : 0), ME.scale);
    this.flying.forEach(f => {
      const x = f.x0 + (f.tx - f.x0) * f.p, y = f.y0 + (f.ty - f.y0) * f.p - Math.sin(f.p * Math.PI) * 90;
      icon(f.icon, x, y, 80 - 24 * f.p, { rot: f.p * 4 });
    });
    this.drawCard();
  },
  drawCard() {
    if (this.state === 'intro') {
      const s = Math.min(1, this.t * 4);
      ctx.save(); ctx.translate(W / 2, 230); ctx.scale(s, s);
      ctx.fillStyle = '#f7e6b5'; rr(-150, -130, 300, 260, 24); ctx.fill();
      ctx.lineWidth = 6; ctx.strokeStyle = '#2b1d14'; ctx.stroke();
      ctx.fillStyle = this.card.color; rr(-126, -106, 252, 212, 16); ctx.fill();
      icon(this.card.icon, 0, 0, 170);
      ctx.restore();
      return;
    }
    const o = this.orders[this.step]; if (!o) return;
    const g = GEAR[o.id];
    ctx.fillStyle = '#f7e6b5'; rr(250, 8, 460, 100, 20); ctx.fill();
    ctx.lineWidth = 4; ctx.strokeStyle = '#2b1d14'; ctx.stroke();
    ctx.fillStyle = this.card.color; rr(262, 20, 76, 76, 12); ctx.fill();
    icon(this.card.icon, 300, 58, 60);
    icon(g.icon, 392, 52, 68);
    text(g.short || g.name, 392, 94, 18, '#2b1d14', 'center', null);
    text(o.a ? o.a + '+' + (o.n - o.a) : String(o.n), 478, 58, o.a ? 42 : 58, '#e8322b');
    // 一个圆圈代表一件，拿到一件点亮一个
    for (let i = 0; i < o.n; i++) {
      const x = 562 + i * 54;
      ctx.fillStyle = i < this.got ? '#fff0b0' : '#d8c9a0';
      ctx.beginPath(); ctx.arc(x, 58, 24, 0, Math.PI * 2); ctx.fill();
      ctx.lineWidth = 3; ctx.strokeStyle = '#2b1d14'; ctx.stroke();
      icon(g.icon, x, 58, 40, { alpha: i < this.got ? 1 : 0.25 });
    }
  },
  drawSquad() {
    for (let i = 0; i < 4; i++) {
      const x = 180 + i * 200, jump = this.called === i + 1 ? Math.sin(Math.min(1, (this.t - this.calledAt) * 2.5) * Math.PI) * 40 : 0;
      squadSoldier(this.worn, x, 440 - jump, 9, { mate: i > 0, salute: this.called >= i + 1 });
      if (this.called >= i + 1) {
        ctx.fillStyle = '#f7e6b5'; ctx.beginPath(); ctx.arc(x, 180 - jump, 40, 0, Math.PI * 2); ctx.fill();
        ctx.lineWidth = 4; ctx.strokeStyle = '#2b1d14'; ctx.stroke();
        text(String(i + 1), x, 183 - jump, 52, '#e8322b');
      }
    }
    if (this.state === 'whistle') icon('gear.whistle', W / 2, 90, 100, { rot: Math.sin(this.t * 20) * 0.15 });
  },
  sig() { return this.card.id + ':' + this.orders.map(o => o.id + o.n).join(','); },
  auto() {
    if (this.state !== 'pick' || this.got >= this.orders[this.step].n) return null;
    const it = this.items.find(it => it.id === this.orders[this.step].id);
    return it ? { x: it.x, y: it.y } : null;
  },
  tap(x, y) {
    if (this.state !== 'pick') return;
    const o = this.orders[this.step]; if (this.got >= o.n) return;
    let it = null, best = 58;
    this.items.forEach(i => { const d = Math.hypot(i.x - x, i.y - y); if (d < best) { best = d; it = i; } });
    if (!it) return;
    if (it.id !== o.id) {
      it.shake = 0.5;
      if (it.silly) {
        this.mistakes++; tone(500, 0.12, 'square', 0.04, 800); tone(700, 0.12, 'square', 0.04, 400, 0.14);
        say('哈哈，这个不用带！');
      } else if (this.orders.slice(0, this.step).some(p => p.id === it.id)) {
        say('这个已经够啦！');
      } else {
        this.mistakes++; sfx.wrong();
        say('这是' + it.def.name + '，等一下再拿');
      }
      return;
    }
    this.items = this.items.filter(i => i !== it);
    const bag = o.id === 'biscuit';
    const ty = { helmet: 250, hat: 260, boot: 420, rainboot: 420 }[o.id] || 340;
    this.flying.push({ id: o.id, icon: it.def.icon, x0: it.x, y0: it.y, tx: ME.x + (bag ? 50 : 0), ty, p: 0 });
    this.got++; this.hint = false; sfx.pop(); say(NUM_ZH[this.got]);
    if (this.got >= o.n) later(1, () => this.next());
  },
});
})();
