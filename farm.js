'use strict';
// 菜园：捉虫拔草 → 浇水长大 → 拔菜收获 → 翻地播种 → 数菜 → 推小车送到炊事班。
// 存档只写 save.farm：{ plots: [{tilled, veg, stage, watered, at}], basket: {} }
(() => {
defActivity({ id: 'farm', name: '菜园', icon: 'act.farm', zone: 'farm', order: 1, roof: '#4f9a3a' });

// ---------- 图标 ----------
defIcon('farm.hoe', [
  '.gggggg.......',
  'gwwwwwgg......',
  'ggggggTTg.....',
  'gg....TTT.....',
  'g......TTT....',
  '........TTT...',
  '.........TTT..',
  '..........TTT.',
  '...........TTT',
  '............TT',
]);
defIcon('farm.can', [
  '.......BBBB....',
  '......B....B...',
  'b....BBBBBBBB..',
  'bb...BbBBBBBBB.',
  '.BB..BbBBBBB..B',
  '..BB.BbBBBBB..B',
  '...BBBbBBBBBBB.',
  '....BBbBBBBB...',
  '.....BBBBBBB...',
  '.....NNNNNNN...',
]);
defIcon('farm.bag', [
  '....TT..TT....',
  '.....TTTT.....',
  '.....RRRR.....',
  '...HHHHHHHH...',
  '..HCCCCCCCCH..',
  '.HCCCCCCCCCCH.',
  '.HCCCCCCCCCCH.',
  '.HCCCCCCCCCCH.',
  '.HCCCCCCCCCCH.',
  '.HCCCCCCCCCCH.',
  '.HHCCCCCCCCHH.',
  '..HHHHHHHHHH..',
]);
defIcon('farm.bug', [
  '..K......K..',
  '...K....K...',
  '....LLLL....',
  '...LKLLKL...',
  '...LLLLLL...',
  '..GLLLLLLG..',
  '.K.LLLLLL.K.',
  '..GLLLLLLG..',
  '.K.GLLLLG.K.',
  '....GGGG....',
]);
defIcon('farm.weed', [
  'L....L.....L',
  'LL...LL...LL',
  '.LL..LL..LL.',
  '.GL..LG..LG.',
  '..GL.LG.LG..',
  '..GG.GG.GG..',
  '...GGGGGG...',
  '....GFFG....',
  '....tttt....',
]);
defIcon('farm.fly', [
  '.OO..K..K..OO.',
  'OYYO..KK..OYYO',
  'OYWYO.KK.OYWYO',
  'OYYYYOKKOYYYYO',
  '.OOOOOKKOOOOO.',
  '..OYYOKKOYYO..',
  '.OYYO.KK.OYYO.',
  '..OO..KK..OO..',
]);
defIcon('farm.chef', [
  '....WWWWWW....',
  '..WWWWWWWWWW..',
  '..WWWwWWwWWW..',
  '...WWWWWWWW...',
  '...WwWwWwWW...',
  '..SSSSSSSSSS..',
  '..SSKSSSSKSS..',
  '..SSSSSSSSSS..',
  '...SSRRRRSS...',
  '....SSSSSS....',
  '..WWWRRRRWWW..',
  '.WWWWWRRWWWWW.',
  '.WWKWWWWWWKWW.',
  '.SSWWWWWWWWSS.',
]);

// ---------- 六种菜的生长样子：32x36 的像素画，底边是地面 ----------
const PW = 32, PH = 36, PS = 4;
const FACT = {
  carrot: '胡萝卜是长在土里的根。',
  tomato: '番茄先开小黄花再结果。',
  cabbage: '白菜叶子一层层包起来。',
  potato: '土豆长在地下，是一种茎。',
  corn: '玉米粒藏在绿叶子里。',
  pumpkin: '南瓜的藤在地上爬呀爬。',
};
function plantSprite(veg, stage) {
  const c = document.createElement('canvas'); c.width = PW; c.height = PH;
  const g = c.getContext('2d');
  const box = (col, x, y, w, h) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  const oval = (col, cx, cy, rx, ry) => {
    g.fillStyle = col;
    for (let y = -ry; y <= ry; y++) { const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y * y) / ((ry + 0.5) * (ry + 0.5))))); g.fillRect(cx - w, cy + y, w * 2, 1); }
  };
  const leaf = (x, y, w, col = '#4f9a3a') => { oval(col, x, y, w, Math.max(1, Math.round(w * 0.55))); box('#8fd05a', x - Math.round(w / 2), y, w, 1); };
  const G = '#4f9a3a', D = '#2f6b22', L = '#8fd05a', Y = '#ffd23f', R = '#e8322b', O = '#ff8c1a';
  const B = PH - 1;   // 地面那一行
  if (stage === 0) {
    oval('#6b4a2b', 16, B - 2, 6, 2); box('#f7e6b5', 13, B - 4, 2, 2); box('#f7e6b5', 18, B - 3, 2, 2);
  } else if (stage === 1) {
    box(G, 15, B - 7, 2, 7); leaf(12, B - 8, 3, L); leaf(20, B - 8, 3, L);
  } else if (veg === 'carrot' || veg === 'potato') {
    // 长在地下：地上是叶子，成熟了露出一点
    const tall = stage === 2 ? 12 : stage === 3 ? 17 : 19;
    if (veg === 'carrot') {
      [-7, -3, 1, 5].forEach((dx, i) => {
        const h = tall - (i === 0 || i === 3 ? 4 : 0);
        for (let k = 0; k < h; k++) { const x = 16 + Math.round(dx * k / h); box(G, x, B - k - 3, 2, 1); if (k > 4 && k % 3 === 0) { box(L, x - 2, B - k - 3, 2, 1); box(L, x + 2, B - k - 4, 2, 1); } }
      });
      if (stage === 4) { oval(O, 16, B - 2, 6, 4); box('#cf641a', 13, B - 3, 4, 1); box('#cf641a', 17, B - 1, 3, 1); }
    } else {
      box(G, 15, B - tall, 2, tall);
      for (let k = 4; k <= tall; k += 4) { leaf(11, B - k, 4); leaf(21, B - k - 1, 4); }
      leaf(16, B - tall, 4);
      if (stage === 3) [[12, B - 19], [20, B - 18], [16, B - 21]].forEach(([x, y]) => { oval('#ffffff', x, y, 2, 2); box(Y, x - 1, y, 2, 1); });
      if (stage === 4) { oval('#d9b77a', 9, B - 2, 5, 3); oval('#d9b77a', 22, B - 2, 6, 3); oval('#c9a266', 16, B - 1, 4, 2); box('#a8703a', 8, B - 3, 1, 1); box('#a8703a', 23, B - 2, 1, 1); }
    }
  } else if (veg === 'tomato') {
    const tall = stage === 2 ? 18 : 27;
    box('#a8703a', 7, B - 29, 2, 30); box('#a8703a', 23, B - 29, 2, 30); box('#a8703a', 7, B - 25, 18, 1); box('#a8703a', 7, B - 13, 18, 1);
    box(G, 15, B - tall, 2, tall);
    for (let k = 6; k <= tall; k += 6) { leaf(11, B - k, 4); leaf(21, B - k - 2, 4); }
    leaf(16, B - tall, 3);
    if (stage === 3) [[11, B - 20], [20, B - 14], [19, B - 25]].forEach(([x, y]) => { box(Y, x - 1, y - 2, 2, 5); box(Y, x - 2, y - 1, 5, 2); });
    if (stage === 4) [[11, B - 20], [21, B - 16], [20, B - 26], [12, B - 9]].forEach(([x, y]) => { oval(R, x, y, 4, 3); box('#ffffff', x - 2, y - 1, 1, 1); box(D, x - 1, y - 4, 2, 1); });
  } else if (veg === 'corn') {
    const tall = stage === 2 ? 19 : stage === 3 ? 30 : 32;
    box(G, 15, B - tall, 3, tall);
    for (let k = 6; k < tall - 3; k += 7) for (let i = 0; i < 9; i++) {
      const dy = Math.round(i * i / 14) - i;
      box(G, 14 - i, B - k + dy, 2, 2); box(L, 17 + i, B - k - 3 + dy, 2, 2);
    }
    if (stage >= 3) for (let i = -2; i <= 2; i++) box(Y, 16 + i * 2, B - tall - 3 + Math.abs(i), 1, 4);
    if (stage === 4) [[11, B - 17], [21, B - 21]].forEach(([x, y]) => { oval(Y, x, y, 2, 6); box('#d99f1c', x - 1, y - 3, 1, 1); box('#d99f1c', x, y, 1, 1); box('#d99f1c', x - 1, y + 3, 1, 1); box(G, x - 3, y + 1, 2, 7); box(G, x + 2, y + 1, 2, 7); box('#a8703a', x, y - 8, 2, 2); });
  } else if (veg === 'cabbage') {
    if (stage === 2) { leaf(11, B - 4, 5); leaf(21, B - 4, 5); leaf(16, B - 8, 5, L); }
    else {
      const r = stage === 3 ? 9 : 13;
      oval(G, 16 - r + 3, B - 6, 5, 6); oval(G, 16 + r - 3, B - 6, 5, 6);
      oval(L, 16, B - r + 2, r - 1, r - 2);
      oval('#bfe88a', 16, B - r + 2, r - 4, r - 3);
      if (stage === 4) { oval('#f4ffe0', 16, B - r + 2, 5, 9); box(L, 16, B - 19, 1, 16); box(L, 13, B - 13, 1, 10); box(L, 19, B - 13, 1, 10); }
      oval(G, 16, B - 2, r - 2, 2);
    }
  } else if (veg === 'pumpkin') {
    for (let x = 3; x < 29; x++) box(D, x, B - 3 - Math.round(Math.abs(Math.sin(x / 4)) * 3), 1, 2);
    leaf(6, B - 9, 4); leaf(26, B - 8, 4); leaf(16, B - 11, 4);
    if (stage === 3) [[9, B - 6], [23, B - 7]].forEach(([x, y]) => { box(Y, x - 3, y - 1, 6, 3); box(Y, x - 1, y - 3, 2, 7); box(O, x - 1, y, 2, 1); });
    if (stage === 4) { oval(O, 16, B - 7, 11, 7); [-6, 0, 6].forEach(dx => box('#cf641a', 16 + dx, B - 12, 1, 11)); box('#ffd23f', 8, B - 9, 2, 3); box(D, 15, B - 17, 3, 4); }
  }
  // 补一圈深色描边
  const d = g.getImageData(0, 0, PW, PH).data, on = (x, y) => x >= 0 && y >= 0 && x < PW && y < PH && d[(y * PW + x) * 4 + 3] > 0;
  g.fillStyle = '#2b1d14';
  for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) if (!on(x, y) && (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1))) g.fillRect(x, y, 1, 1);
  return c;
}
const spriteCache = {};
const sprite = (veg, stage) => spriteCache[veg + stage] || (spriteCache[veg + stage] = plantSprite(veg, stage));

// ---------- 布局 ----------
const PLOTS = 6;
const plotBox = i => ({ x: 150 + (i % 3) * 196, y: 196 + Math.floor(i / 3) * 144, w: 180, h: 108 });
const baseOf = i => { const b = plotBox(i); return { x: b.x + b.w / 2, y: b.y + 86 }; };
const TOOL = { x: 790, y: 250, w: 130, h: 130 };
const bagBox = k => ({ x: 800, y: 130 + k * 112, w: 106, h: 102 });
const CART0 = { x: 250, y: 370 }, KITCHEN_X = 600;
const B_EAT = { x: 210, y: 330, w: 250, h: 116, label: '去吃饭', icon: 'act.canteen', color: '#c76b2a' };
const B_END = { x: 500, y: 330, w: 250, h: 116, label: '完成', icon: 'ui.star', color: '#4f9a3a' };
const cellBox = (k, n) => {
  const cols = Math.min(5, n), rows = Math.ceil(n / 5);
  return { x: 480 - cols * 50 + (k % 5) * 100 + 2, y: 272 - rows * 45 + Math.floor(k / 5) * 90, w: 96, h: 88 };
};
const optBox = k => ({ x: 222 + k * 180, y: 320, w: 156, h: 116 });

// ---------- 背景 ----------
const bg = document.createElement('canvas'); bg.width = W; bg.height = H;
function paintBg(weather) {
  const g = bg.getContext('2d'), box = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const skies = { sun: ['#8fd3ff', '#d8f1ff'], cloudy: ['#a9c6d8', '#e3edf2'], dusk: ['#ff9d6b', '#ffe0a8'], rain: ['#7d93a8', '#b7c6d2'] };
  const gr = g.createLinearGradient(0, 0, 0, 170); gr.addColorStop(0, skies[weather][0]); gr.addColorStop(1, skies[weather][1]);
  g.fillStyle = gr; g.fillRect(0, 0, W, 170);
  if (weather === 'sun') { box('#ffd23f', 690, 26, 48, 48); box('#ffe98a', 700, 36, 28, 28); }
  // 远山、栅栏、草地
  for (let x = 0; x < W; x += 8) { const h = 40 + Math.sin(x / 110) * 18 + Math.sin(x / 41) * 6; box('#8fbf66', x, 160 - h, 8, h + 10); }
  box('#7cbf4a', 0, 150, W, H - 150);
  for (let i = 0; i < 700; i++) box(i % 2 ? '#6fb041' : '#89c95a', randi(0, 239) * 4, randi(38, 134) * 4, 4, 4);
  for (let x = 4; x < W; x += 44) { box('#2b1d14', x - 2, 130, 14, 40); box('#b07d48', x, 132, 10, 36); }
  box('#b07d48', 0, 140, W, 7); box('#b07d48', 0, 156, W, 7);
  // 工具台
  box('#2b1d14', 772, 126, 168, 340); box('#d9b77a', 776, 130, 160, 332);
  for (let y = 180; y < 460; y += 56) box('#c4a265', 776, y, 160, 4);
  for (let i = 0; i < 40; i++) box(['#ffffff', '#ffd23f', '#ff7aa8'][i % 3], randi(0, 34) * 4, randi(44, 134) * 4, 4, 4);
}

// ---------- 场景 ----------
const garden = () => save.farm.plots;
const NEW_PLOTS = [1, 2, 2, 2, 3];
const TOTALS = [[3, 5], [5, 9], [10, 18], [4, 7], [8, 14]];

defScene('farm', {
  enter() {
    const lv = this.lv = level('farm');
    this.prepareSave();
    const first = !save.farm.visited;
    save.farm.visited = true;
    this.weather = pickFresh('farm.sky', first ? ['sun'] : ['sun', 'cloudy', 'dusk', 'rain']);
    this.pest = pickFresh('farm.pest', ['bug', 'weed'], undefined, 1);
    this.seeds = pickFresh('farm.seeds', Object.keys(VEG), 3, 1);
    this.total = randi(...TOTALS[lv - 1]);
    paintBg(this.weather);
    const P = garden();

    // 保证这次至少有一株能收：没有快熟的，就让长得最好的那株变成快熟
    if (!P.some(p => p.veg && p.stage >= 3)) {
      let p = P.filter(q => q.veg).sort((a, b) => b.stage - a.stage)[0];
      if (!p) { p = P[randi(0, PLOTS - 1)]; Object.assign(p, { tilled: true, veg: this.seeds[0] }); }
      Object.assign(p, { stage: 3, watered: true, at: save.playCount });
    }
    // 要浇水的：快熟的排前面，最多 3 株（下雨就全部自动浇了）
    const rain = this.weather === 'rain';
    const growing = P.map((p, i) => i).filter(i => P[i].veg && P[i].stage < 4).sort((a, b) => P[b].stage - P[a].stage);
    this.toWater = growing.slice(0, 3);
    if (rain) { growing.forEach(i => this.water(i)); this.toWater = []; }
    persist();

    this.step = ''; this.wait = 0; this.t = 0; this.mistakes = 0; this.got = []; this.drag = null;
    this.pests = []; this.pick = null; this.targets = []; this.cart = { x: CART0.x, y: CART0.y };
    this.fly = rain ? null : { x: -60, y: 200, a: rand(0, 6), happy: 0 };
    this.drops = rain ? Array.from({ length: 70 }, () => ({ x: rand(0, W), y: rand(0, H) })) : [];
    if (rain) sfxLoop('water').set(0.6);
    const hello = rain ? '下雨啦，不用浇水！' : this.weather === 'dusk' ? '太阳下山啦，去菜园！' : '小菜农，我们去种菜！';
    this.say1 = '';
    say(hello, { then: () => this.startPest() });
    this.wait = 99;
  },
  prepareSave() {
    const f = save.farm;
    if (!Array.isArray(f.plots) || f.plots.length !== PLOTS) {
      f.plots = Array.from({ length: PLOTS }, () => ({ tilled: false, veg: '', stage: 0, watered: false, at: 0 }));
      const two = shuffle(Object.keys(VEG));
      Object.assign(f.plots[randi(0, 2)], { tilled: true, veg: two[0], stage: 3, watered: true, at: save.playCount });
      Object.assign(f.plots[randi(3, 5)], { tilled: true, veg: two[1], stage: 1, watered: true, at: save.playCount });
    }
    // 上次摘了没送到的菜，直接进菜篮
    Object.keys(f.basket || {}).forEach(v => pantry.add(v, f.basket[v]));
    f.basket = {};
    f.plots.forEach(p => {
      p.boosted = false;
      if (p.veg && !VEG[p.veg]) p.veg = '';
      // 浇过水的菜，每玩完一个活动长一阶段
      if (p.veg && p.watered) p.stage = Math.min(4, p.stage + Math.max(0, save.playCount - p.at));
      p.at = save.playCount;
    });
  },
  // 返回是否长大了一阶段
  water(i) {
    const p = garden()[i];
    let grew = false;
    if (p.watered && !p.boosted && p.stage < 4) { p.stage++; grew = true; }
    p.watered = true; p.boosted = true; p.at = save.playCount; persist();
    return grew;
  },

  // ---------- 步骤 ----------
  ask(t) { this.say1 = t; say(t); },
  set(step, line) { this.step = step; this.wait = 0; this.drag = null; this.prog = 0; if (line) this.ask(line); },
  startPest() {
    const n = Math.min(5, this.lv + 1);
    const spots = shuffle([0, 1, 2, 3, 4, 5]).slice(0, n);
    if (this.pest === 'bug') {
      const planted = shuffle(garden().map((p, i) => i).filter(i => garden()[i].veg));
      this.pests = Array.from({ length: n }, (_, k) => {
        const i = planted.length ? planted[k % planted.length] : spots[k], b = baseOf(i);
        return { x: b.x + (k % 2 ? 36 : -36) + rand(-8, 8), y: b.y - 30 - Math.floor(k / 2) * 22, ph: rand(0, 6) };
      });
      this.set('bug', '菜叶上有虫子，点一点！');
    } else {
      this.pests = spots.map(i => { const b = plotBox(i); return { x: b.x + (i % 2 ? 20 : b.w - 20), y: b.y + b.h - 22, ph: rand(0, 6) }; });
      this.set('weed', '长杂草啦，往上拔掉！');
    }
  },
  startWater(first) {
    this.targets = (first || this.toWater).filter(i => garden()[i].veg && !(garden()[i].boosted));
    if (!this.targets.length) { first ? this.startCount() : this.startHarvest(); return; }
    this.waterNew = !!first;
    this.set('water', first ? '给种子浇浇水吧！' : '按住水壶，拖到菜上浇水！');
  },
  startHarvest() {
    this.targets = garden().map((p, i) => i).filter(i => garden()[i].veg && garden()[i].stage === 4).slice(0, Math.min(3, this.total));
    if (!this.targets.length) { this.startTill(); return; }
    // 把这次的总数分给要收的几株
    this.yield = {};
    this.targets.forEach(i => this.yield[i] = 1);
    for (let k = this.targets.length; k < this.total; k++) this.yield[this.targets[randi(0, this.targets.length - 1)]]++;
    this.set('harvest', '菜熟啦！抓住往上拔！');
  },
  startTill() {
    const empty = shuffle(garden().map((p, i) => i).filter(i => !garden()[i].veg));
    this.sow = empty.slice(0, NEW_PLOTS[this.lv - 1]).sort((a, b) => a - b);
    this.targets = this.sow.filter(i => !garden()[i].tilled);
    if (!this.sow.length) { this.startCount(); return; }
    if (!this.targets.length) { this.startSow(); return; }
    this.set('till', '拿起锄头，翻翻土！');
  },
  startSow() {
    this.targets = this.sow.filter(i => !garden()[i].veg);
    this.pick = null;
    if (!this.targets.length) {
      if (this.weather === 'rain') { this.sow.forEach(i => this.water(i)); this.startCount(); } else this.startWater(this.sow);
      return;
    }
    this.set('seed', '选一袋种子吧！');
  },
  startCount() {
    const list = [];
    Object.keys(save.farm.basket).forEach(v => { for (let k = 0; k < save.farm.basket[v]; k++) list.push({ veg: v, n: 0 }); });
    this.list = list; this.counted = 0;
    if (!list.length) { this.startCart(); return; }
    this.set('count', '点一点，数数收了多少！');
  },
  startQuiz() {
    const n = this.list.length, kinds = Object.keys(save.farm.basket);
    let q = null;
    if (this.lv === 4 && kinds.length === 2 && save.farm.basket[kinds[0]] !== save.farm.basket[kinds[1]] && Math.random() < 0.6) {
      const [a, b] = kinds;
      q = { type: 'more', opts: [a, b], right: save.farm.basket[a] > save.farm.basket[b] ? a : b, line: '哪一种菜多？点一点！' };
    } else if (this.lv >= 4) {
      const minus = this.lv === 5 && Math.random() < 0.5;
      const m = minus ? randi(2, Math.min(6, n - 1)) : randi(1, this.lv === 4 ? Math.max(1, 10 - n) : Math.min(6, 20 - n));
      const ans = minus ? n - m : n + m;
      const opts = [ans];
      while (opts.length < 3) { const v = ans + randi(-3, 3); if (v >= 0 && !opts.includes(v)) opts.push(v); }
      q = { type: 'num', minus, n, m, opts: shuffle(opts), right: ans, veg: this.list[0].veg,
        line: (minus ? '吃掉' : '又摘来') + numZh(m, true) + '个，' + (minus ? '还剩几个？' : '一共几个？') };
    }
    if (!q) { this.startCart(); return; }
    this.q = q; this.set('quiz', q.line);
  },
  startCart() {
    this.cart = { x: CART0.x, y: CART0.y };
    this.set('cart', '推着小车，送给炊事班！');
  },
  arrive() {
    const got = Object.assign({}, save.farm.basket);
    Object.keys(got).forEach(v => pantry.add(v, got[v]));
    save.farm.basket = {}; persist();
    this.delivered = got; this.step = 'thanks'; this.wait = 99; this.drag = null;
    sfx.win(); starBurst(720, 250);
    say('炊事班长：谢谢小菜农！', { then: () => { this.set('choice', '去吃饭，还是结束？'); } });
  },
  finish(eat) {
    this.step = 'end';
    done({ title: '大丰收！', stars: this.mistakes === 0 ? 3 : this.mistakes <= 2 ? 2 : 1 });
    if (eat) go('canteen');   // 星星已经记好，直接去食堂
  },

  // ---------- 操作 ----------
  plotAt(x, y, list) { return list.find(i => { const b = plotBox(i); return x >= b.x && x <= b.x + b.w && y >= b.y - 50 && y <= b.y + b.h; }); },
  tap(x, y) {
    const f = this.fly;
    if (f && Math.hypot(x - f.x, y - f.y) < 48 && !f.happy) { f.happy = 3; sfx.pop(); starBurst(f.x, f.y); if (this.step === 'choice') return; say('蝴蝶帮小花传花粉。', { then: () => this.say1 && this.ask(this.say1) }); return; }
    if (this.wait > 0) return;
    if (this.step === 'bug') {
      const k = this.pests.findIndex(p => Math.hypot(x - p.x, y - p.y) < 50);
      if (k >= 0) this.clearPest(k, '抓完啦，菜叶安全了！');
    } else if (this.step === 'seed' || this.step === 'sow') {
      const k = this.seeds.findIndex((v, k) => inside(bagBox(k), x, y));
      if (k >= 0) { this.pick = this.seeds[k]; sfx.tap(); this.set('sow', VEG[this.pick].name + '！点小坑种下去。'); return; }
      const i = this.plotAt(x, y, this.targets);
      if (i === undefined) return;
      if (this.step === 'seed') { this.ask('先选一袋种子吧！'); return; }
      Object.assign(garden()[i], { veg: this.pick, stage: 0, watered: false, boosted: false, tilled: true, at: save.playCount });
      persist(); sfx.pop(); burst(baseOf(i).x, baseOf(i).y, ['#f7e6b5', '#8a5a2b'], 12, 160);
      this.startSow();
    } else if (this.step === 'count') {
      const k = this.list.findIndex((v, k) => !v.n && inside(cellBox(k, this.list.length), x, y));
      if (k < 0) return;
      this.list[k].n = ++this.counted;
      tone(440 + this.counted * 30, 0.15, 'square', 0.05);
      if (this.counted < this.list.length) say(numZh(this.counted));
      else { this.wait = 99; say(numZh(this.counted) + '！一共' + numZh(this.counted, true) + '个！', { then: () => this.startQuiz() }); }
    } else if (this.step === 'quiz') {
      const k = this.q.opts.findIndex((v, k) => inside(optBox(k), x, y));
      if (k < 0) return;
      const v = this.q.opts[k];
      if (v === this.q.right) {
        this.wait = 99; sfx.win(); starBurst(optBox(k).x + 78, optBox(k).y + 40);
        say(this.q.type === 'more' ? '对啦！' + VEG[v].name + '多！' : '对啦！是' + numZh(v, true) + '个！', { then: () => this.startCart() });
      } else { this.mistakes++; sfx.wrong(); say('再数一数看！', { then: () => this.ask(this.q.line) }); }
    } else if (this.step === 'choice') {
      if (inside(B_EAT, x, y)) this.finish(true);
      else if (inside(B_END, x, y)) this.finish(false);
    }
  },
  clearPest(k, last) {
    const p = this.pests.splice(k, 1)[0];
    sfx.pop(); starBurst(p.x, p.y);
    if (this.pests.length) say('还有' + numZh(this.pests.length, true) + '个！');
    else { this.wait = 99; say(last, { then: () => this.startWater() }); }
  },
  down(x, y) {
    if (this.wait > 0) return;
    const s = this.step;
    if (s === 'weed') {
      const k = this.pests.findIndex(p => Math.hypot(x - p.x, y - p.y) < 52);
      if (k >= 0) this.drag = { k, y0: y, x, y };
    } else if (s === 'water' || s === 'till') {
      // 按在工具上或直接按在地里都可以
      if (inside(TOOL, x, y) || this.plotAt(x, y, this.targets) !== undefined) this.drag = { x, y, lx: x, ly: y };
    } else if (s === 'harvest') {
      const i = this.plotAt(x, y, this.targets);
      if (i !== undefined) this.drag = { i, y0: y, x, y };
    } else if (s === 'cart') {
      if (Math.hypot(x - this.cart.x, y - this.cart.y) < 110) this.drag = { dx: this.cart.x - x, dy: this.cart.y - y };
    }
  },
  move(x, y) {
    const d = this.drag; if (!d || this.wait > 0) return;
    if (this.step === 'cart') {
      this.cart.x = clamp(x + d.dx, 120, KITCHEN_X + 60); this.cart.y = clamp(y + d.dy, 300, 420);
      if (this.cart.x >= KITCHEN_X) this.arrive();
      return;
    }
    d.x = x; d.y = y;
    if (this.step === 'weed' && d.y0 - y > 50) { this.drag = null; this.clearPest(d.k, '拔干净啦！'); }
    else if (this.step === 'harvest' && d.y0 - y > 60) this.pull(d.i);
  },
  up(x, y, cancelled) {
    const d = this.drag; this.drag = null;
    if (d && !cancelled && (this.step === 'harvest' || this.step === 'weed') && this.wait <= 0 && d.y0 - y < 30) say('按住，往上拔！');
  },
  pull(i) {
    const p = garden()[i], v = p.veg, n = this.yield[i], b = baseOf(i);
    this.drag = null; this.targets = this.targets.filter(k => k !== i);
    Object.assign(p, { veg: '', stage: 0, watered: false, tilled: false });
    save.farm.basket[v] = (save.farm.basket[v] || 0) + n; persist();
    for (let k = 0; k < n; k++) this.got.push({ veg: v, x: b.x + rand(-30, 30), y: b.y - rand(20, 80), t: -k * 0.08 });
    sfx.pop(); burst(b.x, b.y, ['#8a5a2b', '#6b4a2b'], 16); starBurst(b.x, b.y - 60);
    this.wait = 99;
    say(FACT[v], { then: () => { if (this.targets.length) this.set('harvest', '还有熟了的菜，拔！'); else this.startTill(); } });
  },

  update(dt) {
    this.t += dt;
    if (this.wait > 0 && this.wait < 99) this.wait -= dt;
    this.got.forEach(g => g.t += dt);
    this.got = this.got.filter(g => g.t < 0.9);
    this.drops.forEach(d => { d.y += 480 * dt; d.x -= 80 * dt; if (d.y > H) { d.y = -10; d.x = rand(0, W + 90); } });
    const f = this.fly;
    if (f) {
      f.a += dt * 0.6; f.happy = Math.max(0, f.happy - dt);
      const tx = 450 + Math.sin(f.a) * 330, ty = 150 + Math.sin(f.a * 2.3) * 55;
      f.x += (tx - f.x) * Math.min(1, dt); f.y += (ty - f.y) * Math.min(1, dt);
    }
    // 按住不动或轻轻晃都能干活
    const d = this.drag;
    if (d && this.wait <= 0 && (this.step === 'water' || this.step === 'till')) {
      const i = this.plotAt(d.x, d.y, this.targets);
      const moved = Math.min(40, Math.hypot(d.x - d.lx, d.y - d.ly));
      d.lx = d.x; d.ly = d.y;
      if (i !== d.on) { d.on = i; this.prog = 0; }
      if (i !== undefined) {
        this.prog += dt * (this.step === 'water' ? 0.9 : 0.6) + (this.step === 'till' ? moved / 220 : 0);
        if (Math.random() < dt * 8) {
          if (this.step === 'water') tone(500 + rand(0, 500), 0.05, 'sine', 0.04);
          else { sfx.step(); burst(d.x, d.y + 20, ['#8a5a2b', '#6b4a2b'], 3, 140); }
        }
        if (this.prog >= 1) this.worked(i);
      }
    }
    if (this.wait <= 0 && this.step && this.step !== 'end' && !this.drag && idle() > 6) this.ask(this.say1);
  },
  worked(i) {
    this.prog = 0; this.targets = this.targets.filter(k => k !== i);
    const b = baseOf(i);
    if (this.step === 'till') {
      garden()[i].tilled = true; persist(); sfx.pop(); starBurst(b.x, b.y - 20);
      if (!this.targets.length) this.startSow();
      return;
    }
    const grew = this.water(i);
    if (grew) { sfx.jump(); burst(b.x, b.y - 60, ['#8fd05a', '#ffd23f', '#ffffff'], 22); } else { sfx.pop(); burst(b.x, b.y - 10, ['#8fd3ff', '#ffffff'], 14, 160); }
    if (this.targets.length) { if (grew) say('哇，长大啦！'); return; }
    this.drag = null; this.wait = 99;
    const isNew = this.waterNew;
    say(isNew ? '等它慢慢长大吧！' : '哇，菜长大啦！', { then: () => isNew ? this.startCount() : this.startHarvest() });
  },

  // ---------- 画 ----------
  draw() {
    const t = this.t;
    if (this.step === 'cart' || this.step === 'thanks' || this.step === 'choice' || this.step === 'end') { this.drawKitchen(t); return; }
    ctx.drawImage(bg, 0, 0);
    cloud(180 + Math.sin(t * 0.2) * 60, 60, 0.6); cloud(520 - Math.sin(t * 0.17) * 70, 46, 0.5);
    chinaFlag(880, 56, 54, t * 4); ctx.fillStyle = '#9a9a9a'; ctx.fillRect(876, 52, 5, 80);
    this.drawPlots(t);
    this.drawBasket();
    this.drawTools(t);
    this.got.forEach(g => {
      if (g.t < 0) return;
      const k = Math.min(1, g.t / 0.8);
      icon(VEG[g.veg].icon, g.x + (70 - g.x) * k, g.y + (400 - g.y) * k - Math.sin(k * Math.PI) * 120, 54);
    });
    if (this.fly) icon('farm.fly', this.fly.x, this.fly.y, 52, { rot: Math.sin(t * 14) * 0.12 });
    if (this.drops.length) { ctx.fillStyle = 'rgba(210,235,255,0.7)'; this.drops.forEach(d => ctx.fillRect(d.x, d.y, 3, 14)); }
    if (this.step === 'count' || this.step === 'quiz') this.drawCount(t);
  },
  drawPlots(t) {
    const P = garden(), want = this.wait <= 0 ? this.targets : [];
    for (let i = 0; i < PLOTS; i++) {
      const p = P[i], b = plotBox(i), base = baseOf(i);
      ctx.fillStyle = '#2b1d14'; ctx.fillRect(b.x - 4, b.y - 4, b.w + 8, b.h + 8);
      ctx.fillStyle = p.tilled ? (p.boosted && p.watered ? '#5a3a20' : '#8a5a2b') : '#b58a55'; ctx.fillRect(b.x, b.y, b.w, b.h);
      ctx.fillStyle = p.tilled ? 'rgba(0,0,0,0.25)' : '#a67c48';
      if (p.tilled) for (let k = 0; k < 4; k++) ctx.fillRect(b.x + 8, b.y + 16 + k * 24, b.w - 16, 8);
      else for (let k = 0; k < 9; k++) ctx.fillRect(b.x + 14 + (k % 5) * 34, b.y + 20 + Math.floor(k / 5) * 46 + (k % 2) * 12, 12, 6);
      const flash = want.includes(i) && ['till', 'sow', 'water', 'harvest', 'seed'].includes(this.step);
      if (flash) {
        ctx.strokeStyle = `rgba(255,210,63,${0.55 + Math.sin(t * 5) * 0.4})`; ctx.lineWidth = 7;
        ctx.strokeRect(b.x - 6, b.y - 6, b.w + 12, b.h + 12);
      }
      if (this.step === 'sow' && want.includes(i)) { ctx.fillStyle = '#3b2a1c'; ctx.beginPath(); ctx.ellipse(base.x, base.y - 10, 28, 14, 0, 0, Math.PI * 2); ctx.fill(); }
      if (p.veg) {
        const d = this.drag, pulling = this.step === 'harvest' && d && d.i === i;
        const lift = pulling ? clamp(d.y0 - d.y, 0, 60) : 0;
        const sway = this.step === 'harvest' && want.includes(i) ? Math.sin(t * 6) * 3 : Math.sin(t * 2 + i) * 1.5;
        ctx.drawImage(sprite(p.veg, p.stage), Math.round(base.x - PW * PS / 2 + sway), Math.round(base.y - PH * PS + 8 - lift), PW * PS, PH * PS);
      }
      if ((this.step === 'water' || this.step === 'till') && this.drag && this.drag.on === i) {
        ctx.fillStyle = '#2b1d14'; ctx.fillRect(b.x + 30, b.y + b.h - 16, 120, 14);
        ctx.fillStyle = this.step === 'water' ? '#8fd3ff' : '#ffd23f'; ctx.fillRect(b.x + 33, b.y + b.h - 13, 114 * Math.min(1, this.prog), 8);
      }
    }
    if (this.step === 'bug') this.pests.forEach(p => icon('farm.bug', p.x + Math.sin(t * 3 + p.ph) * 7, p.y, 52, { rot: Math.sin(t * 6 + p.ph) * 0.25 }));
    if (this.step === 'weed') this.pests.forEach((p, k) => {
      const d = this.drag, lift = d && d.k === k ? clamp(d.y0 - d.y, 0, 50) : 0;
      icon('farm.weed', p.x, p.y - lift + Math.sin(t * 4 + p.ph) * 2, 66);
    });
  },
  drawBasket() {
    const b = save.farm.basket, list = Object.keys(b).flatMap(v => Array(b[v]).fill(v));
    list.slice(0, 9).forEach((v, k) => icon(VEG[v].icon, 40 + (k % 3) * 34, 384 - Math.floor(k / 3) * 24, 40));
    ctx.fillStyle = '#2b1d14'; ctx.fillRect(16, 388, 118, 58);
    ctx.fillStyle = '#c8945a'; ctx.fillRect(20, 392, 110, 50);
    ctx.fillStyle = '#8a5a2b'; for (let x = 28; x < 124; x += 18) ctx.fillRect(x, 392, 7, 50);
    drawSoldier('me', 74, 300, 5, this.wait > 0 ? this.t * 4 : 0);
  },
  drawTools(t) {
    const s = this.step, d = this.drag;
    if (s === 'seed' || s === 'sow') {
      this.seeds.forEach((v, k) => {
        const b = bagBox(k), on = this.pick === v;
        if (on) { ctx.fillStyle = '#ffd23f'; rr(b.x - 4, b.y - 4, b.w + 8, b.h + 8, 16); ctx.fill(); }
        const bob = s === 'seed' ? Math.sin(t * 4 + k) * 3 : 0;
        icon('farm.bag', b.x + b.w / 2, b.y + b.h / 2 + bob, 100);
        icon(VEG[v].icon, b.x + b.w / 2, b.y + b.h / 2 + 14 + bob, 48);
      });
      return;
    }
    const tool = s === 'till' ? 'farm.hoe' : s === 'water' ? 'farm.can' : s === 'harvest' ? 'ui.hand' : '';
    if (!tool) { icon('farm.can', 855, 300, 100); icon('farm.hoe', 855, 400, 90); return; }
    if (s === 'harvest') {
      icon(tool, 855, 340 - Math.abs(Math.sin(t * 3)) * 50, 100);
      return;
    }
    if (d) {
      const tilt = s === 'water' ? -0.45 : Math.sin(t * 14) * 0.45;
      if (s === 'water') { ctx.fillStyle = '#8fd3ff'; for (let k = 0; k < 10; k++) { const q = (t * 2 + k / 10) % 1; ctx.fillRect(d.x - 4 + ((k * 13) % 34) - 17 - q * 10, d.y - 18 + q * 56, 5, 10); } }
      icon(tool, d.x + (s === 'water' ? 42 : 24), d.y - 46, 104, { rot: tilt });
    } else {
      ctx.fillStyle = '#f7e6b5'; rr(TOOL.x, TOOL.y, TOOL.w, TOOL.h, 20); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#2b1d14'; ctx.stroke();
      icon(tool, 855, 315 + Math.sin(t * 4) * 5, 108);
    }
  },
  drawCount(t) {
    ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#f7e6b5'; rr(190, 82, 580, 376, 24); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#2b1d14'; ctx.stroke();
    if (this.step === 'count') {
      this.list.forEach((v, k) => {
        const b = cellBox(k, this.list.length);
        ctx.fillStyle = v.n ? '#ffe28a' : '#e8d29c'; rr(b.x, b.y, b.w, b.h, 14); ctx.fill();
        icon(VEG[v.veg].icon, b.x + 48, b.y + 44 + (v.n ? 0 : Math.sin(t * 4 + k) * 3), 66);
        if (v.n) text(String(v.n), b.x + 74, b.y + 68, 32);
      });
      return;
    }
    const q = this.q;
    if (q.type === 'more') {
      q.opts.forEach((v, k) => {
        const x = 220 + k * 270, n = save.farm.basket[v];
        for (let j = 0; j < n; j++) icon(VEG[v].icon, x + 45 + (j % 4) * 55, 140 + Math.floor(j / 4) * 55, 48);
        const b = optBox(k);
        button({ x: b.x, y: b.y, w: b.w, h: b.h, label: '', color: '#d9b77a' });
        icon(VEG[v].icon, b.x + b.w / 2, b.y + b.h / 2, 84);
      });
      return;
    }
    // 画出算式里的菜，方便数
    const total = q.minus ? q.n : q.n + q.m;
    for (let j = 0; j < total; j++) {
      const x = 260 + (j % 10) * 49, y = 130 + Math.floor(j / 10) * 56;
      const extra = j >= (q.minus ? q.n - q.m : q.n);
      icon(VEG[q.veg].icon, x, y, 42);
      if (extra && q.minus) { ctx.strokeStyle = '#e8322b'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x - 18, y - 18); ctx.lineTo(x + 18, y + 18); ctx.moveTo(x + 18, y - 18); ctx.lineTo(x - 18, y + 18); ctx.stroke(); }
      else if (extra) { ctx.strokeStyle = '#4f9a3a'; ctx.lineWidth = 4; ctx.strokeRect(x - 23, y - 24, 46, 48); }
    }
    text(`${q.n} ${q.minus ? '−' : '+'} ${q.m} = ?`, 480, 268, 56, '#e8322b');
    q.opts.forEach((v, k) => { const b = optBox(k); button({ x: b.x, y: b.y, w: b.w, h: b.h, label: String(v), size: 60, color: '#3d7ad6' }); });
  },
  drawKitchen(t) {
    sky(this.weather === 'dusk' ? '#ff9d6b' : '#8fd3ff', '#ffefcf');
    cloud(150 + Math.sin(t * 0.2) * 40, 80, 0.8); cloud(430 - Math.sin(t * 0.25) * 40, 130, 0.6);
    hills(t * 3, '#9ccc6a', 320, 26);
    ctx.fillStyle = '#7cbf4a'; ctx.fillRect(0, 340, W, 200);
    ctx.fillStyle = '#d9b77a'; ctx.fillRect(0, 390, 720, 80);
    // 炊事班小屋
    ctx.fillStyle = '#f7e6b5'; ctx.fillRect(660, 190, 270, 240);
    ctx.fillStyle = '#b5462f'; ctx.beginPath(); ctx.moveTo(635, 196); ctx.lineTo(795, 96); ctx.lineTo(955, 196); ctx.closePath(); ctx.fill();
    ctx.lineWidth = 5; ctx.strokeStyle = '#2b1d14'; ctx.stroke(); ctx.strokeRect(660, 196, 270, 234);
    ctx.fillStyle = '#6b4a2b'; ctx.fillRect(820, 290, 80, 140);
    ctx.fillStyle = '#9fd8ff'; ctx.fillRect(690, 226, 80, 60); ctx.strokeRect(690, 226, 80, 60);
    for (let i = 0; i < 3; i++) { ctx.fillStyle = 'rgba(255,255,255,0.7)'; const q = (t * 0.5 + i / 3) % 1; ctx.beginPath(); ctx.arc(880 + Math.sin(q * 6) * 8, 130 - q * 90, 8 + q * 14, 0, Math.PI * 2); ctx.fill(); }
    icon('act.canteen', 795, 156, 58);
    icon('farm.chef', 730, 366 + Math.sin(t * 3) * 3, 130);
    const arrived = this.step !== 'cart';
    const load = arrived ? this.delivered : save.farm.basket;
    const list = Object.keys(load || {}).flatMap(v => Array(load[v]).fill(v));
    const cx = arrived ? 560 : this.cart.x, cy = arrived ? 390 : this.cart.y;
    drawSoldier('me', cx - 120, cy + 70, 6, this.drag ? t * 8 : 0);
    list.slice(0, 15).forEach((v, k) => icon(VEG[v].icon, cx - 56 + (k % 5) * 28, cy - 24 - Math.floor(k / 5) * 26, 46));
    ctx.fillStyle = '#c8945a'; ctx.fillRect(cx - 78, cy - 14, 156, 58); ctx.lineWidth = 5; ctx.strokeStyle = '#2b1d14'; ctx.strokeRect(cx - 78, cy - 14, 156, 58);
    ctx.fillStyle = '#8a5a2b'; ctx.fillRect(cx - 110, cy - 4, 34, 10);
    [-46, 46].forEach(dx => { ctx.fillStyle = '#2b1d14'; ctx.beginPath(); ctx.arc(cx + dx, cy + 52, 22, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#9a9a9a'; ctx.beginPath(); ctx.arc(cx + dx, cy + 52, 9, 0, Math.PI * 2); ctx.fill(); });
    if (this.step === 'cart') icon('ui.right', 500 + Math.abs(Math.sin(t * 3)) * 30, 270, 90);
    if (this.step === 'choice') {
      [B_EAT, B_END].forEach(b => button(Object.assign({}, b, { label: '', icon: undefined })));
      icon('act.canteen', B_EAT.x + 125, B_EAT.y + 58, 94); icon('ui.star', B_END.x + 125, B_END.y + 58 + Math.sin(t * 4) * 3, 90);
    }
  },

  // ---------- 自动试玩 ----------
  auto() {
    if (this.wait > 0) return null;
    const mid = i => { const b = plotBox(i); return [b.x + b.w / 2, b.y + 60]; };
    switch (this.step) {
      case 'bug': { const p = this.pests[0]; return p ? { x: p.x, y: p.y } : null; }
      case 'weed': { const p = this.pests[0]; return p ? { path: [[p.x, p.y], [p.x, p.y - 90]], time: 0.3 } : null; }
      case 'water': case 'till': {
        const i = this.targets[0]; if (i === undefined) return null;
        const [x, y] = mid(i);
        return this.step === 'water' ? { x, y, hold: 1.6 } : { path: [[855, 315], [x - 50, y], [x + 50, y], [x - 50, y], [x + 50, y], [x, y]], time: 2.4 };
      }
      case 'harvest': { const i = this.targets[0]; if (i === undefined) return null; const [x, y] = mid(i); return { path: [[x, y], [x, y - 100]], time: 0.3 }; }
      case 'seed': { const b = bagBox(randi(0, 2)); return { x: b.x + 50, y: b.y + 50 }; }
      case 'sow': { const [x, y] = mid(this.targets[0]); return { x, y }; }
      case 'count': { const k = this.list.findIndex(v => !v.n); if (k < 0) return null; const b = cellBox(k, this.list.length); return { x: b.x + 48, y: b.y + 44 }; }
      case 'quiz': { const b = optBox(this.q.opts.indexOf(this.q.right)); return { x: b.x + 78, y: b.y + 58 }; }
      case 'cart': return { path: [[this.cart.x, this.cart.y], [this.cart.x + 450, this.cart.y]], time: 0.8 };
      case 'choice': return { x: B_END.x + 125, y: B_END.y + 58 };
      default: return null;
    }
  },
  sig() { return [this.weather, this.pest, this.seeds.join(), this.total].join('|'); },
});

// 0 到 20 的中文读法（core 的 NUM_ZH 只到十）
function numZh(n, ge) { return ge && n === 2 ? '两' : n <= 10 ? NUM_ZH[n] : n < 20 ? '十' + NUM_ZH[n - 10] : n === 20 ? '二十' : String(n); }
})();
