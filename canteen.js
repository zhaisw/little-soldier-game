'use strict';
// 食堂：每次开饭都不一样。
// 流程：洗手 → 开局（三选一：给战友打饭 / 按今日菜谱给战友配餐 / 包饺子）→ 自己配一盘 → 坐好吃饭 → 送餐盘。
// 配餐一次只选一类（主食 → 蔬菜 → 鸡蛋或肉 → 水果或牛奶），每类摆 4 样大图；最后一类总是 3 种水果加 1 杯牛奶。
// 食物用 food/ 里的立体图片（来源见 food/LICENSE.txt），iPad 和 Windows 上长得一样。
(() => {
defActivity({ id: 'canteen', name: '食堂', icon: 'act.canteen', zone: 'camp', order: 1, roof: '#4a7aa8' });

// ---------- 图片 ----------
const PICS = {};
const load = id => {
  if (PICS[id]) return;
  const im = PICS[id] = new Image();
  im.onerror = () => console.warn('canteen: 图片没有加载 ' + id);
  im.src = 'food/' + id + '.png';
};
// 中心对齐，size 是长边。还没加载好时先不画
function pic(id, x, y, size, { alpha = 1, rot = 0 } = {}) {
  const im = PICS[id];
  if (!im || !im.complete || !im.naturalWidth) return;
  const k = size / Math.max(im.naturalWidth, im.naturalHeight), w = im.naturalWidth * k, h = im.naturalHeight * k;
  ctx.save();
  ctx.globalAlpha *= alpha; ctx.translate(x, y); if (rot) ctx.rotate(rot);
  ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(im, -w / 2, -h / 2, w, h);
  ctx.restore();
}
defIcon('canteen.leaf', [
  '....LLLL....', '..LLLLLLL...', '.LLLLLLLL...', '.LLLLLLL....', '...LLLF.....', '....FF......',
]);

// ---------- 菜单 ----------
// [id（也是图片名）, 名字, 量词, 自己种的菜（pantry 里的 id）]
const POOL = {
  zhu: [
    ['rice', '米饭', '碗'], ['dumpling', '饺子', '个'], ['noodle', '面条', '碗'], ['bun', '包子', '个'],
    ['mantou', '馒头', '个'], ['corn', '玉米', '根', 'corn'], ['sweetpotato', '红薯', '个'], ['bread', '面包', '个'],
  ],
  cai: [
    ['broccoli', '西兰花', '朵'], ['carrot', '胡萝卜', '根', 'carrot'], ['tomato', '番茄', '个', 'tomato'],
    ['cabbage', '白菜', '棵', 'cabbage'], ['potato', '土豆', '个', 'potato'], ['pumpkin', '南瓜', '个', 'pumpkin'],
    ['cucumber', '黄瓜', '根'], ['beans', '豌豆', '个'], ['eggplant', '茄子', '个'], ['pepper', '青椒', '个'],
    ['mushroom', '蘑菇', '个'],
  ],
  rou: [
    ['drumstick', '鸡腿', '个'], ['egg', '鸡蛋', '个'], ['fish', '鱼', '条'], ['beef', '牛肉', '块'],
    ['shrimp', '虾', '只'], ['tofu', '豆腐', '块'],
  ],
  guo: [
    ['apple', '苹果', '个'], ['banana', '香蕉', '根'], ['orange', '橘子', '个'], ['watermelon', '西瓜', '块'],
    ['grapes', '葡萄', '串'], ['strawberry', '草莓', '个'], ['pear', '梨', '个'], ['peach', '桃子', '个'],
    ['pineapple', '菠萝', '个'], ['kiwi', '猕猴桃', '个'], ['cherry', '樱桃', '串'],
  ],
  nai: [['milk', '牛奶', '杯']],
  tang: [['lollipop', '棒棒糖', '个'], ['fries', '薯条', '份'], ['donut', '甜甜圈', '个'], ['icecream', '冰淇淋', '个'], ['candy', '糖果', '颗']],
};
const GROUPS = [
  { g: 'zhu', name: '主食', ask: '先选主食，选一个！', hint: 'rice' },
  { g: 'cai', name: '蔬菜', ask: '再选一样蔬菜！', hint: 'broccoli' },
  { g: 'rou', name: '鸡蛋或肉', ask: '选一样鸡蛋或肉！', hint: 'drumstick' },
  { g: 'guo', name: '水果或牛奶', ask: '最后选水果或牛奶！', hint: 'apple' },
];
const dish = (g, [id, n, m, grow]) => ({ id, n, m, g, grow: grow || null });
const FOOD = {};
for (const g in POOL) FOOD[g] = POOL[g].map(a => dish(g === 'nai' ? 'guo' : g, a));
const DUMP = FOOD.zhu.find(d => d.id === 'dumpling'), MILK = FOOD.nai[0];
// 三种玩具干扰：滚过桌面、飞来、探头
const TOYS = [['ball', 'car'], ['butterfly'], ['bear', 'robot', 'tv']];
window.addEventListener('load', () => {
  [...Object.values(FOOD).flat().map(d => d.id), ...TOYS.flat(), 'hands', 'soap', 'skin', 'filling', 'stew'].forEach(load);
});
// 手上的泥点（相对小手图片中心）：[x, y, 半径]
const DIRT = [[-62, 34, 13], [58, 24, 12], [-46, 8, 9], [72, 48, 10], [-74, 58, 9], [44, 52, 8]];
const cnt = n => n === 2 ? '两' : NUM_ZH[n];   // 量词前面说“两”
const box = (x, y, cx, cy, w, h) => Math.abs(x - cx) < w / 2 && Math.abs(y - cy) < h / 2;

// 打饭窗口的菜单：主食、蔬菜、肉蛋豆各 2 样，水果 1 样，再加牛奶或另一种水果
function buildMenu(first) {
  const zhu = first
    ? [DUMP, ...pickFresh('canteen.zhu', FOOD.zhu.filter(d => d !== DUMP), 1)]   // 第一次进入必有饺子
    : pickFresh('canteen.zhu', FOOD.zhu, 2);
  const guo = pickFresh('canteen.guo', FOOD.guo, 2);
  if (Math.random() < 0.5) guo[1] = MILK;
  return shuffle([...zhu, ...pickFresh('canteen.cai', FOOD.cai, 2), ...pickFresh('canteen.rou', FOOD.rou, 2), ...guo]);
}
// 自己配餐时一类里的 4 样
function buildChoices(g, first) {
  if (g === 'guo') return shuffle([...pickFresh('canteen.my.guo', FOOD.guo, 3, 1), MILK]);
  const got = pickFresh('canteen.my.' + g, FOOD[g], 4, 1);
  const must = g === 'zhu' && first ? DUMP
    : shuffle(FOOD[g].filter(d => d.grow && pantry.count(d.grow) > 0))[0];   // 自己种的菜一定端上来
  if (must && !got.includes(must)) got[randi(0, 3)] = must;
  return got;
}

defScene('canteen', {
  enter() {
    this.first = !((save.plays || {}).canteen);
    this.foods = buildMenu(this.first);
    const n = this.foods.length, sp = Math.min(112, 900 / n);
    this.dishes = this.foods.map((f, i) => ({ f, x: W / 2 + (i - (n - 1) / 2) * sp, y: 300, bounce: 0 }));
    this.open = pickFresh('canteen.open', ['serve', 'recipe', 'dumpling']);   // 开局
    this.toyStyle = pickFresh('canteen.toy', [0, 1, 2]);                      // 玩具干扰
    this.treatAt = pickFresh('canteen.treat', ['zhu', 'cai', 'rou', 'no']);   // 哪一类旁边混进一样零食
    this.mateDishes = GROUPS.map(gr => pickFresh('canteen.mate.' + gr.g, this.foods.filter(d => d.g === gr.g)));
    this.cards = []; this.step = null; this.cardT = 0; this.fly = null; this.soapT = 0;
    this.mistakes = 0; this.distracted = 0; this.t = 0; this.flashT = 0; this.prompt = '';
    this.mode = 'wash'; this.rubs = 0; this.bubbles = [];
    this.plate = {}; this.tray = []; this.round = 0; this.rounds = 2; this.thanks = 0; this.flyT = 0;
    this.toys = []; this.toyClock = 2; this.bites = 0; this.shelf = []; this.made = 0; this.dStep = 'skin';
    this.lock = true;
    this.speak('开饭前先洗手，点小手！');
    later(2.5, () => { this.lock = false; });
  },
  speak(s) { this.prompt = s; say(s); },   // 说话会重置 idle()，6 秒没操作时重说 prompt
  sig() { return [this.open, this.foods.map(d => d.id).sort().join(','), this.toyStyle, this.treatAt].join('|'); },
  hint() {
    if (this.mode === 'order') return this.target;
    if (this.mode === 'recipe') return this.recipeList[this.recipeIdx];
    return null;
  },
  update(dt) {
    this.t += dt;
    this.dishes.forEach(d => d.bounce = Math.max(0, d.bounce - dt * 4));
    this.flashT = Math.max(0, this.flashT - dt);
    if (this.mode === 'deliver') this.flyT = Math.min(1, this.flyT + dt * 1.5);
    this.soapT = Math.max(0, this.soapT - dt * 2.5);
    this.cardT = Math.min(1, this.cardT + dt * 2.5);
    this.cards.forEach(c => c.bounce = Math.max(0, c.bounce - dt * 4));
    if (this.fly) { this.fly.t += dt * 2; if (this.fly.t >= 1) { this.plate[this.fly.f.g] = this.fly.f; this.fly = null; } }
    this.bubbles.forEach(b => { b.y -= 30 * dt; b.life -= dt; });
    this.bubbles = this.bubbles.filter(b => b.life > 0);
    if (!this.lock && this.prompt && idle() > 6) { this.speak(this.prompt); this.flashT = 1.5; }
    if (this.mode === 'eat' && !this.lock) {
      this.toyClock -= dt;
      if (this.toyClock <= 0 && this.toys.length < 2) { this.toyClock = rand(3, 4.5); this.toys.push(this.newToy()); }
      this.toys.forEach(ty => { ty.x += (ty.vx || 0) * dt; ty.life -= dt; ty.ph = (ty.ph || 0) + dt; });
      this.toys = this.toys.filter(ty => ty.life > 0);
    }
  },
  newToy() {
    const s = this.toyStyle, id = TOYS[s][randi(0, TOYS[s].length - 1)];
    if (s === 0) return { s, id, x: 1020, y: 372, vx: -200, life: 5.6 };   // 小汽车的图片车头朝左
    if (s === 1) return { s, id, x: rand(160, 800), y: 190, life: 3.5 };
    return { s, id, x: rand(160, 800), y: 330, life: 2.5 };
  },

  // ---------- 开局 ----------
  startOpen() {
    if (this.open === 'serve') { this.round = 0; this.nextOrder(); }
    else if (this.open === 'recipe') this.startRecipe();
    else this.startDough();
  },
  // 给战友打饭：两轮，每轮战友要几样
  nextOrder() {
    this.round++; this.tray = []; this.thanks = 0;
    if (this.round > this.rounds) return this.startPlate();
    const lv = level();
    this.mode = 'order';
    this.count = randi(1, lv <= 1 ? 2 : lv === 2 ? 3 : 4);
    this.target = pickFresh('canteen.target', this.foods);
    this.lock = false;
    this.speak('战友想要' + cnt(this.count) + this.target.m + this.target.n + '！');
  },
  // 今日菜谱：照着三张图片按顺序找菜，配好端给战友
  startRecipe() {
    const groups = pickFresh('canteen.recipe', GROUPS.map(gr => gr.g), 3);
    this.recipeList = groups.map(g => pickFresh('canteen.rd.' + g, this.foods.filter(d => d.g === g)));
    this.recipeIdx = 0; this.tray = []; this.thanks = 0; this.count = 3; this.mode = 'recipe'; this.lock = false;
    this.speak('照着菜谱，帮战友找菜！');
  },
  // 包饺子：面皮 → 馅 → 捏合，包 N 个下锅，当作主食
  startDough() {
    this.need = level() >= 2 ? 3 : 2; this.made = 0; this.shelf = []; this.dStep = 'skin';
    this.mode = 'dough'; this.lock = false;
    this.speak('今天包饺子！先拿一张面皮！');
  },
  // 自己配一盘：一次只选一类
  startPlate() {
    this.mode = 'mine';
    say('现在给自己配一盘饭！', { then: () => this.nextStep() });
  },
  nextStep() {
    const gr = this.step = GROUPS.find(gr => !this.plate[gr.g]);
    if (!gr) {
      this.cards = [];
      say('营养搭配真棒！长得壮壮的！', { then: () => this.startEat() });
      return;
    }
    const list = buildChoices(gr.g, this.first);
    if (this.treatAt === gr.g) list.splice(randi(0, 4), 0, pickFresh('canteen.tang', FOOD.tang));
    const sp = list.length > 4 ? 184 : 228;
    this.cards = list.map((f, i) => ({ f, x: W / 2 + (i - (list.length - 1) / 2) * sp, y: 208, w: sp - 14, h: 188, bounce: 0 }));
    this.cardT = 0; this.lock = false;
    this.speak(gr.ask);
  },
  startEat() {
    this.mode = 'eat'; this.bites = 0; this.toys = []; this.distracted = 0; this.lock = false; this.toyClock = 2;
    this.speak('坐好，专心吃饭！点盘子吃一口。');
  },
  // 自己种的菜：从菜篮拿出来，扣 1
  useGrown(f) {
    if (f.grow && pantry.count(f.grow) > 0) { pantry.take(f.grow, 1); return true; }
    return false;
  },

  // ---------- 画面 ----------
  drawRoom() {
    ctx.fillStyle = '#f3e3c3'; ctx.fillRect(0, 0, W, 360);
    ctx.fillStyle = '#e8d3a8';
    for (let x = 0; x < W; x += 48) for (let y = 0; y < 360; y += 48) if ((x + y) / 48 % 2 === 0) ctx.fillRect(x, y, 48, 48);
    ctx.fillStyle = '#c99a62'; ctx.fillRect(0, 360, W, H - 360);
    ctx.fillStyle = '#b8894f';
    for (let x = 0; x < W; x += 64) ctx.fillRect(x, 360, 3, H - 360);
    ctx.fillStyle = '#e8322b'; rr(330, 20, 300, 56, 10); ctx.fill();
    text('八一食堂', W / 2, 50, 34, '#ffd23f', 'center', null);
  },
  drawCounter(showDishes = true) {
    drawSoldier('mate', 870, 250, 4, 0, -1);
    ctx.fillStyle = '#fff'; ctx.fillRect(846, 168, 48, 18); ctx.beginPath(); ctx.arc(870, 166, 20, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#8a5a2b'; ctx.fillRect(0, 250, W, 110);
    ctx.fillStyle = '#a8703a'; ctx.fillRect(0, 250, W, 18);
    if (!showDishes) return;
    this.dishes.forEach(d => {
      const by = d.y - d.bounce * 14, hot = this.flashT > 0 && this.hint() === d.f;
      this.drawDish(d.x, by + 24, 48, 17);
      pic(d.f.id, d.x, by - 8, 82);
      if (d.f.grow && pantry.count(d.f.grow) > 0) icon('canteen.leaf', d.x + 32, by - 36, 30);   // 自己种的
      if (hot) { ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 6; rr(d.x - 46, by - 46, 92, 96, 16); ctx.stroke(); }
      text(d.f.n, d.x, by + 52, 18, '#fff');
    });
  },
  drawDish(x, y, rx, ry) {
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#2b1d14'; ctx.lineWidth = 3; ctx.stroke();
  },
  drawTray(tx, ty, w) {
    ctx.fillStyle = '#9aa7b0'; rr(tx - w / 2, ty - 40, w, 90, 14); ctx.fill();
    ctx.strokeStyle = '#2b1d14'; ctx.lineWidth = 3; ctx.stroke();
  },
  drawTable() {
    ctx.fillStyle = '#8a5a2b'; ctx.fillRect(0, 330, W, H - 330);
    ctx.fillStyle = '#a8703a'; ctx.fillRect(0, 330, W, 16);
  },
  draw() {
    this.drawRoom();
    if (this.mode === 'wash') { this.drawWash(); return; }
    if (this.mode === 'eat' || this.mode === 'clean') { this.drawEat(); return; }
    if (this.mode === 'dough') {
      this.drawCounter(false); this.drawDough(); drawStarCount(); return;
    }
    if (this.mode === 'mine') { this.drawMine(); drawStarCount(); return; }
    this.drawCounter();
    ctx.fillStyle = '#6b4a2b'; rr(60, 455, 340, 30, 8); ctx.fill();
    ctx.fillRect(80, 485, 14, 50); ctx.fillRect(366, 485, 14, 50);
    if (this.mode === 'order' || this.mode === 'deliver' || this.mode === 'recipe') {
      drawSoldier('mate', 58, 455, 5, 0, 1);
      ctx.fillStyle = '#fff'; rr(110, 370, 230, 76, 16); ctx.fill();
      ctx.strokeStyle = '#2b1d14'; ctx.lineWidth = 3; ctx.stroke();
      if (this.thanks > 0) text('谢谢！', 60, 352, 28, '#e8322b');
      if (this.open === 'recipe') {
        this.recipeList.forEach((f, i) => {
          const x = 154 + i * 72, on = i === this.recipeIdx;
          if (on) { ctx.fillStyle = '#ffe27a'; rr(x - 34, 374, 68, 68, 12); ctx.fill(); }
          pic(f.id, x, 408, 58, { alpha: i < this.recipeIdx ? 0.35 : 1 });
          if (i < this.recipeIdx) text('✓', x, 408, 40, '#4f9a3a', 'center', '#fff');
        });
      } else {
        text(String(this.count), 150, 408, 50, '#e8322b');
        pic(this.target.id, 230, 408, 64);
        text(this.target.m, 300, 408, 26, '#2b1d14', 'center', null);
      }
      let trayX = 640, trayY = 450;
      if (this.mode === 'deliver') { trayX += (260 - 640) * this.flyT; trayY += (462 - 450) * this.flyT; }
      this.drawTray(trayX, trayY, 340);
      this.tray.forEach((f, i) => pic(f.id, trayX - 130 + i * 68, trayY + 2, 64));
      if (this.mode !== 'deliver') text(this.tray.length + ' / ' + this.count, 860, 454, 34, '#fff');
    }
    drawStarCount();
  },
  slotX(g) { return 312 + GROUPS.findIndex(gr => gr.g === g) * 142; },
  drawMine() {
    drawSoldier('me', 120, 440, 5, 0, 1);
    // 一类 4 样大图
    const pop = 1 - Math.pow(1 - this.cardT, 3);
    this.cards.forEach((c, i) => {
      const y = c.y - c.bounce * 12 - (1 - pop) * (60 + i * 30), hot = this.flashT > 0 && c.f.g !== 'tang';
      ctx.save(); ctx.globalAlpha = pop;
      ctx.fillStyle = 'rgba(0,0,0,0.22)'; rr(c.x - c.w / 2, y - c.h / 2 + 6, c.w, c.h, 22); ctx.fill();
      ctx.fillStyle = '#fff6da'; rr(c.x - c.w / 2, y - c.h / 2, c.w, c.h, 22); ctx.fill();
      ctx.lineWidth = hot ? 8 : 5; ctx.strokeStyle = hot ? '#ffb400' : '#8a5a2b'; ctx.stroke();
      ctx.lineWidth = 3;
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(c.x, y + 36, c.w * 0.43, 24, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#d9c39a'; ctx.stroke();
      pic(c.f.id, c.x, y - 18, 128);
      if (c.f.grow && pantry.count(c.f.grow) > 0) icon('canteen.leaf', c.x + c.w / 2 - 26, y - c.h / 2 + 26, 40);   // 自己种的
      text(c.f.n, c.x, y + 76, 24, '#2b1d14', 'center', null);
      ctx.restore();
    });
    // 四格餐盘：正在选的一格亮起来
    ctx.fillStyle = '#dfe6ea'; rr(232, 330, 586, 134, 26); ctx.fill();
    ctx.strokeStyle = '#2b1d14'; ctx.lineWidth = 4; ctx.stroke();
    GROUPS.forEach(gr => {
      const x = this.slotX(gr.g), got = this.plate[gr.g], on = this.step === gr && !got && !this.fly;
      ctx.fillStyle = on ? '#fff3b0' : '#fff'; rr(x - 66, 340, 132, 114, 18); ctx.fill();
      ctx.lineWidth = on ? 6 : 2; ctx.strokeStyle = on ? '#ffb400' : '#aab7bf'; ctx.stroke();
      if (got) pic(got.id, x, 386, 82);
      else pic(gr.hint, x, 386, on ? 70 + Math.sin(this.t * 5) * 5 : 62, { alpha: 0.25 });
      text(gr.name, x, 440, 18, got ? '#4f9a3a' : '#7a6a58', 'center', null);
    });
    if (this.fly) {
      const f = this.fly, p = f.t * f.t * (3 - 2 * f.t);
      pic(f.f.id, f.x + (this.slotX(f.f.g) - f.x) * p, 190 + 196 * p - Math.sin(p * Math.PI) * 50, 128 - 46 * p);
    }
  },
  drawDough() {
    this.drawTable();
    pic('skin', 206, 392, 118, { alpha: 0.95 }); pic('skin', 200, 382, 118); text('面皮', 200, 452, 20, '#fff');
    this.drawDish(700, 404, 78, 28); pic('filling', 700, 384, 118); text('馅', 700, 452, 20, '#fff');
    if (this.dStep === 'fill' || this.dStep === 'pinch') pic('skin', 460, 380, 150);
    if (this.dStep === 'pinch') pic('filling', 460, 374, 76);
    if (this.made >= this.need && this.lock) {     // 下锅
      pic('stew', 460, 400, 210);
      this.shelf.forEach((d, i) => pic('dumpling', 460 + (i - (this.shelf.length - 1) / 2) * 44, 372 + Math.sin(this.t * 6 + i * 2) * 5, 58));
      return;
    }
    this.shelf.forEach((s, i) => pic('dumpling', W / 2 + (i - (this.need - 1) / 2) * 120, 220, 92));
    text('包好 ' + this.made + ' / ' + this.need, 480, 150, 30, '#ffd23f');
  },
  drawWash() {
    // sink
    ctx.fillStyle = '#cfd8dc'; rr(280, 300, 400, 120, 20); ctx.fill();
    ctx.strokeStyle = '#2b1d14'; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = '#90a4ae'; ctx.fillRect(470, 164, 20, 110); ctx.fillRect(470, 164, 92, 20); ctx.fillRect(542, 164, 20, 34);
    // 小手和手上的泥点：搓一下少一块；肥皂跟着搓过来
    const wob = this.rubs > 0 && this.rubs < 6 ? Math.sin(this.t * 20) * 6 : 0;
    pic('hands', 480 + wob, 290, 210);
    ctx.fillStyle = 'rgba(105,66,34,0.75)';
    DIRT.slice(this.rubs).forEach(([dx, dy, r]) => {
      ctx.beginPath(); ctx.ellipse(480 + wob + dx, 290 + dy, r, r * 0.75, dx, 0, Math.PI * 2); ctx.fill();
    });
    ctx.fillStyle = 'rgba(143,211,255,0.85)';
    for (let i = 0; i < 9; i++) { const d = (this.t * 200 + i * 20) % 180; ctx.fillRect(544 + (i % 2) * 8, 200 + d, 8, 14); }
    const k = Math.sin(this.soapT * Math.PI);
    pic('soap', 330 + k * 130, 262 + k * 40, 92, { rot: Math.sin(this.soapT * 12) * 0.25 });
    this.bubbles.forEach(b => {
      ctx.globalAlpha = clamp(b.life, 0, 1);
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.fillStyle = 'rgba(200,235,255,0.6)';
      ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.globalAlpha = 1;
    });
    for (let i = 0; i < 6; i++) starShape(330 + i * 60, 444, 20, i < this.rubs ? '#8fd3ff' : '#ddd', '#2b1d14');
    text('洗手', W / 2, 130, 44, '#fff');
  },
  drawEat() {
    drawSoldier('me', 200, 360, 6, 0, 1);
    drawSoldier('mate', 830, 360, 6, 0, -1);
    this.drawTable();
    const px = 480, py = 430;
    this.drawTray(px, py, 440);
    const left = this.mode === 'clean' ? 0 : 1 - this.bites / 10;
    GROUPS.forEach((gr, i) => {
      const f = this.plate[gr.g];
      if (f && left > 0.05) pic(f.id, px - 156 + i * 104, py + 4, 88 * (0.35 + 0.65 * left));
    });
    // 战友的盘子：每次都不一样
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(830, 445, 70, 44, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#2b1d14'; ctx.lineWidth = 3; ctx.stroke();
    this.mateDishes.forEach((f, i) => pic(f.id, 802 + (i % 2) * 56, 426 + Math.floor(i / 2) * 38, 46));
    if (this.mode === 'eat') {
      for (let i = 0; i < 10; i++) {
        ctx.fillStyle = i < this.bites ? '#4f9a3a' : 'rgba(255,255,255,0.6)';
        ctx.beginPath(); ctx.arc(255 + i * 50, 368, 15, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#2b1d14'; ctx.lineWidth = 2; ctx.stroke();
        text(String(i + 1), 255 + i * 50, 369, 16, '#2b1d14', 'center', null);
      }
      text('点盘子，吃一口', W / 2, 130, 32, '#2b1d14', 'center', null);
      this.toys.forEach(ty => {
        const bob = ty.s === 1 ? Math.sin(ty.ph * 5) * 30 : 0;
        const grow = ty.s === 2 ? Math.min(1, (2.6 - ty.life) * 3) : 1;
        ctx.globalAlpha = clamp(ty.life, 0, 1);
        pic(ty.id, ty.x, ty.y + bob, 96 * grow, { rot: ty.id === 'ball' ? -ty.ph * 5 : 0 });
        ctx.globalAlpha = 1;
      });
    }
    if (this.mode === 'clean') {
      // tray return window
      ctx.fillStyle = '#5a3a1e'; rr(720, 120, 200, 140, 12); ctx.fill();
      ctx.fillStyle = '#2b1d14'; ctx.fillRect(740, 150, 160, 90);
      const p = 1 + Math.sin(this.t * 6) * 0.05;
      ctx.save(); ctx.translate(820, 100); ctx.scale(p, p);
      text('餐盘送这里', 0, 0, 24, '#ffd23f'); ctx.restore();
    }
  },

  // ---------- 操作 ----------
  auto() {
    if (this.lock) return null;
    if (this.mode === 'wash') return { x: 480, y: 300 };
    if (this.mode === 'eat') return { x: 480, y: 440 };
    if (this.mode === 'clean') return { x: 820, y: 190 };
    if (this.mode === 'dough') return this.dStep === 'skin' ? { x: 200, y: 386 } : this.dStep === 'fill' ? { x: 700, y: 386 } : { x: 460, y: 380 };
    const want = this.mode === 'mine' ? this.cards.find(c => c.f.g !== 'tang') : this.dishes.find(d => d.f === this.hint());
    return want ? { x: want.x, y: want.y } : null;
  },
  tap(x, y) {
    if (this.lock) return;
    if (this.mode === 'wash') return this.tapWash();
    if (this.mode === 'eat') return this.tapEat(x, y);
    if (this.mode === 'clean') return this.tapClean(x, y);
    if (this.mode === 'dough') return this.tapDough(x, y);
    if (this.mode === 'mine') return this.tapMine(this.cards.find(c => box(x, y, c.x, c.y, c.w, c.h)));
    const d = this.dishes.find(d => Math.abs(d.x - x) < 52 && Math.abs(d.y - y) < 60);
    if (!d) return;
    d.bounce = 1;
    if (this.mode === 'order') return this.tapOrder(d);
    if (this.mode === 'recipe') return this.tapRecipe(d);
  },
  tapWash() {
    this.rubs++; this.soapT = 1; sfx.pop();
    for (let i = 0; i < 5; i++) this.bubbles.push({ x: 480 + rand(-80, 80), y: 300 + rand(-40, 20), r: rand(8, 20), life: rand(1, 2) });
    say(NUM_ZH[this.rubs]);
    if (this.rubs >= 6) {
      this.lock = true;
      later(0.8, () => { say('小手洗干净了！'); starBurst(480, 280); });
      later(2.4, () => say('战友们饿了，帮他们做饭吧！'));
      later(5, () => this.startOpen());
    }
  },
  tapOrder(d) {
    if (d.f !== this.target) { this.mistakes++; sfx.wrong(); say('这是' + d.f.n + '，战友要' + this.target.n); return; }
    const grown = this.useGrown(d.f);
    this.tray.push(d.f); sfx.pop();
    say(grown ? '这是你种的' + d.f.n + '！' : NUM_ZH[this.tray.length]);
    if (this.tray.length >= this.count) this.deliver('够了！送给战友！', () => this.nextOrder());
  },
  tapRecipe(d) {
    if (d.f !== this.hint()) { this.mistakes++; sfx.wrong(); say('看菜谱，找这个图片的菜！'); return; }
    const grown = this.useGrown(d.f);
    this.tray.push(d.f); this.recipeIdx++; sfx.pop();
    const left = this.count - this.recipeIdx;
    if (!left) { this.deliver('配好了！送给战友！', () => this.startPlate()); return; }
    say(grown ? '这是你种的' + d.f.n + '！' : d.f.n + '！还有' + cnt(left) + '样');
  },
  deliver(words, next) {
    this.lock = true;
    later(0.9, () => { say(words); this.mode = 'deliver'; this.flyT = 0; });
    later(2.2, () => { this.thanks = 1; sfx.win(); burst(140, 400, ['#ff7aa8', '#ffd23f'], 16); });
    later(3.6, next);
  },
  tapDough(x, y) {
    if (this.dStep === 'skin' && box(x, y, 200, 386, 130, 140)) {
      this.dStep = 'fill'; sfx.pop(); this.speak('放一勺馅！');
    } else if (this.dStep === 'fill' && box(x, y, 700, 386, 130, 140)) {
      this.dStep = 'pinch'; sfx.pop(); this.speak('捏一捏，封好口！');
    } else if (this.dStep === 'pinch' && box(x, y, 460, 380, 150, 150)) {
      this.made++; this.shelf.push(1); this.dStep = 'skin'; sfx.win();
      if (this.made >= this.need) {
        this.lock = true; this.speak('下锅煮，马上就好！');
        later(3.2, () => { this.plate.zhu = DUMP; this.startPlate(); });
      } else { say(cnt(this.made) + '个饺子！再拿一张面皮！'); }
    }
  },
  tapMine(c) {
    if (!c) return;
    c.bounce = 1;
    if (c.f.g === 'tang') { sfx.wrong(); say('这是零食，选健康的吧！'); return; }
    this.lock = true; sfx.pop();
    const grown = this.useGrown(c.f);
    this.fly = { f: c.f, x: c.x, t: 0 };
    this.cards = this.cards.filter(o => o !== c);
    say(grown ? '这是你种的' + c.f.n + '！' : c.f.n + '！');
    later(1.3, () => this.nextStep());
  },
  tapEat(x, y) {
    const toy = this.toys.find(ty => Math.hypot(ty.x - x, ty.y - y) < 60);
    if (toy) {
      this.distracted++; sfx.wrong();
      this.toys = this.toys.filter(t => t !== toy);
      say('坐好专心吃饭，不玩玩具！');
      return;
    }
    if (y > 360 && Math.abs(x - 480) < 240) {
      this.bites++; tone(400 + this.bites * 40, 0.1, 'triangle', 0.06);
      say(NUM_ZH[this.bites]);
      if (this.bites >= 10) {
        this.lock = true; this.toys = [];
        later(0.8, () => { say('吃得干干净净！把餐盘送回去！'); this.mode = 'clean'; this.lock = false; });
      }
    }
  },
  tapClean(x, y) {
    if (x > 700 && y < 280) {
      this.lock = true; sfx.win();
      say('把餐盘送回去，真是好习惯！');
      burst(820, 190, ['#ffd23f', '#fff'], 20);
      const stars = this.mistakes + this.distracted <= 1 ? 3 : this.mistakes + this.distracted <= 4 ? 2 : 1;
      later(2.4, () => done({ title: '吃饱啦！好习惯！', stars }));
    } else say('把餐盘送到右边的窗口哦');
  },
});
})();
