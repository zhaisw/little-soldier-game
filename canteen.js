'use strict';
// 食堂（P2）：每次开饭都不一样。
// 流程：洗手 → 开局（三选一：给战友打饭 / 按今日菜谱配餐 / 包饺子）→ 自己配一盘 → 坐好吃饭 → 送餐盘。
// 菜单每次 8 或 9 样（主食、菜、肉蛋豆、水果奶各 2 样，偶尔吃最多 1 样），用 pickFresh 轮换。第一次进入主食里必有饺子。
(() => {
// 从地图进来先去门口唱歌（singing.js），唱完接着吃饭；singing 还是占位时会自动跳过
defActivity({
  id: 'canteen', name: '食堂', icon: 'act.canteen', zone: 'camp', order: 1, roof: '#4a7aa8',
  scenes: ['singing'], entry: { scene: 'singing', opts: { next: { scene: 'canteen' } } },
});

// ---------- 像素图标（食物、玩具、食堂小物件）----------
defIcon('food.rice', [
  '....WWWW....', '..WWWWWWWW..', '.WWWWWWWWWW.', '.RRRRRRRRRR.', '..RRRRRRRR..', '...RRRRRR...',
]);
defIcon('food.dumpling', [
  '....CCCC....', '..CCCCCCCC..', '.CCHCCHCCHC.', 'CCCCCCCCCCCC', 'CCCCCCCCCCCC', '.CCCCCCCCCC.', '..CCCCCCCC..',
]);
defIcon('food.noodle', [
  '..YYYYYYYY..', '.YYYYYYYYYY.', '.YYTYYYYTYY.', '.YYYYYTYYYY.', 'RRRRRRRRRRRR', '.RRRRRRRRRR.', '..RRRRRRRR..',
]);
defIcon('food.bun', [
  '...WWWWWW...', '..WWWWWWWW..', '.WWWWWRWWWW.', '.WWWWWWWWWW.', '.WWWWWWWWWW.', '..WWWWWWWW..', '...WWWWWW...',
]);
defIcon('food.mantou', [
  '...CCCCCC...', '..CCCCCCCC..', '.CCCCCCCCCC.', '.CCCCCCCCCC.', '.CCCCCCCCCC.', '..CCCCCCCC..', '...CCCCCC...',
]);
defIcon('food.huajuan', [
  '...CCCCCC...', '..CTCCCCTC..', '.CTCTTTTCTC.', '.CTCTCCTCTC.', '.CTCTTTTCTC.', '..CTCCCCTC..', '...CCCCCC...',
]);
defIcon('food.porridge', [
  '.....YY.....', '..WWWWWWWW..', '.WWWWWWWWWW.', '.CCCCCCCCCC.', '..CCCCCCCC..', '...RRRRRR...',
]);
defIcon('food.broccoli', [
  '..GLLG......', '.GLGLLGG....', 'GLGGLGLGG...', '.GGLGGLGG...', '..FFGGFF....', '....FF......',
]);
defIcon('food.cucumber', [
  '.GGGGGGGGGG.', 'GLGGLGGLGLGG', 'GGLGGLGGLGGG', '.GGGGGGGGGG.',
]);
defIcon('food.beans', [
  '.FFFFFFFFFF.', 'FGGGGGGGGGGF', 'FFGGGGGGGGFF', '.FFFFFFFFFF.',
]);
defIcon('food.drumstick', [
  '.........WW.', '....oooo.WW.', '..ooooooo.WW', '.ooooooooo..', 'oooooooooo..', '.ooooooo....',
]);
defIcon('food.egg', [
  '....WWWW....', '...WWWWWW...', '..WWWYYWWW..', '..WWWYYWWW..', '..WWWWWWWW..', '...WWWWWW...',
]);
defIcon('food.fish', [
  '...bbbbb....', '..bbbbbbbb..', '.bbbbbbbbbb.', 'bbWbbbbbbbbB', '.bbbbbbbbbbB', '..bbbbbbbb..',
]);
defIcon('food.beef', [
  '..RRRRRRRR..', '.RRRRMRRRRR.', 'RRMRRRRRRRR.', 'RRRRRRMRRRR.', '.RRRRRRRRRR.', '..RRRRRRRR..',
]);
defIcon('food.shrimp', [
  '.OOOO.......', 'OOOOOO......', 'OWOOOOOO....', '.OOOOOOOOO..', '..OOOOOO....', '....OOOO....',
]);
defIcon('food.tofu', [
  '.CCCCCCCCCC.', 'CCCWCCCCCCCC', 'CCCCCCWCCCCC', 'CWCCCCCCCWCC', '.CCCCCCCCCC.',
]);
defIcon('food.apple', [
  '.....T......', '....GGG.....', '..RRRRRRRR..', '.RRWRRRRRRR.', 'RRRRRRRRRRRR', 'RRRRRRRRRRRR', '.RRRRRRRRRR.', '..RRRRRRRR..',
]);
defIcon('food.banana', [
  '.........YY.', '.......YYYY.', '.....YYYY...', '...YYYYY....', '..YYYYY.....', '.YYYY.......',
]);
defIcon('food.orange', [
  '.....G.......', '...OOOOOO....', '..OOOOOOOO...', '.OOOOOOOOOO..', '.OOOOOOOOOO..', '.OOOOOOOOOO..', '..OOOOOOOO...', '...OOOOOO....',
]);
defIcon('food.watermelon', [
  'GGGGGGGGGGGG', 'GRRRRRRRRRRG', 'GRKRRRRRKRRG', 'GRRRKRRRRRRG', '.GGGGGGGGGG.',
]);
defIcon('food.milk', [
  '..BBBBBBBB..', '..WWWWWWWW..', '..WWWWWWWW..', '..WWWBBWWW..', '..WWWWWWWW..', '..WWWWWWWW..',
]);
defIcon('food.yogurt', [
  'MMMMMMMMMMMM', 'WWWWWWWWWWWW', 'MMMMMMMMMMMM', '.MMMMMMMMMM.', '..MMMMMMMM..',
]);
defIcon('food.lollipop', [
  '...MMMMMM...', '..MMMWMMMM..', '.MMMWMMMMMM.', '.MMMMMMMMMM.', '..MMMMMMMM..', '...MMMMMM...', '.....C.......', '.....C.......',
]);
defIcon('food.fries', [
  '.YY.YYY.YY..', '.YYYYYYYYY..', 'YYYYYYYYYYY.', 'RRRRRRRRRRRR', '.RRRRRRRRRR.', '..RRRRRRRR..',
]);
defIcon('food.skin', [
  '...CCCCCC...', '..CCCCCCCC..', '.CCCCCCCCCC.', '.CCCCCCCCCC.', '.CCCCCCCCCC.', '..CCCCCCCC..', '...CCCCCC...',
]);
defIcon('food.filling', [
  '..MMMMMMMM..', '.MMGMMMMMGM.', 'MMMMMGMMMMMM', '.MMMGMMMMMM.', '..MMMMMMMM..',
]);
defIcon('food.pot', [
  '..DDDDDDDD..', '.DDDDDDDDDD.', 'DDgDDDDDDDDD', 'DDDDDDDDDDDD', 'DDDDDDDDDDDD', '.DDDDDDDDDD.', '..DDDDDDDD..',
]);
defIcon('canteen.leaf', [
  '....LLLL....', '..LLLLLLL...', '.LLLLLLLL...', '.LLLLLLL....', '...LLLF.....', '....FF......',
]);
defIcon('canteen.soap', [
  'WWWWWWWWWW', 'WbbbbbbbbW', 'WWWWWWWWWW', 'WbbbbbbbbW', 'WWWWWWWWWW',
]);
defIcon('toy.ball', [
  '...RRRRRR...', '..RRWRRRRR..', '.RRWRRRRRRR.', '.RRRRRRRRRR.', '.RRRRRRRRRR.', '..RRRRRRRR..', '...RRRRRR...',
]);
defIcon('toy.butterfly', [
  'PPPP....PPPP', 'PPPPP..PPPPP', 'PPPPKKKKPPPP', 'PPPPPKKPPPPP', 'PPPPKKKKPPPP', 'PPPP.KK.PPPP', 'MMMM....MMMM', 'MMM......MMM',
]);
defIcon('toy.bear', [
  'TT........TT', 'TTTTTTTTTTTT', 'TTTHHHHHHTTT', 'TTHHHHHHHHTT', 'TTTHHHHHHTTT', 'TTTTTTTTTTTT',
]);

// ---------- 菜单 ----------
// [id, 名字, 量词, 图标, 自己种的菜（pantry 里的 id）]
const POOL = {
  zhu: [
    ['rice', '米饭', '碗', 'food.rice'], ['dumpling', '饺子', '个', 'food.dumpling'],
    ['noodle', '面条', '碗', 'food.noodle'], ['bun', '包子', '个', 'food.bun'],
    ['mantou', '馒头', '个', 'food.mantou'], ['huajuan', '花卷', '个', 'food.huajuan'],
    ['corn', '玉米', '根', 'veg.corn', 'corn'], ['porridge', '粥', '碗', 'food.porridge'],
  ],
  cai: [
    ['broccoli', '西兰花', '朵', 'food.broccoli'], ['carrot', '胡萝卜', '根', 'veg.carrot', 'carrot'],
    ['tomato', '番茄', '个', 'veg.tomato', 'tomato'], ['cabbage', '白菜', '棵', 'veg.cabbage', 'cabbage'],
    ['potato', '土豆', '个', 'veg.potato', 'potato'], ['pumpkin', '南瓜', '块', 'veg.pumpkin', 'pumpkin'],
    ['cucumber', '黄瓜', '根', 'food.cucumber'], ['beans', '豆角', '把', 'food.beans'],
  ],
  rou: [
    ['drumstick', '鸡腿', '个', 'food.drumstick'], ['egg', '鸡蛋', '个', 'food.egg'],
    ['fish', '鱼', '条', 'food.fish'], ['beef', '牛肉', '块', 'food.beef'],
    ['shrimp', '虾', '只', 'food.shrimp'], ['tofu', '豆腐', '块', 'food.tofu'],
  ],
  guo: [
    ['apple', '苹果', '个', 'food.apple'], ['banana', '香蕉', '根', 'food.banana'],
    ['orange', '橙子', '个', 'food.orange'], ['watermelon', '西瓜', '块', 'food.watermelon'],
    ['milk', '牛奶', '杯', 'food.milk'], ['yogurt', '酸奶', '杯', 'food.yogurt'],
  ],
  tang: [['lollipop', '棒棒糖', '个', 'food.lollipop'], ['fries', '薯条', '根', 'food.fries']],
};
const GROUPS = [
  { g: 'zhu', name: '主食', hint: 'food.rice' }, { g: 'cai', name: '蔬菜', hint: 'food.broccoli' },
  { g: 'rou', name: '鸡蛋或肉', hint: 'food.drumstick' }, { g: 'guo', name: '水果或牛奶', hint: 'food.apple' },
];
const dish = (g, [id, n, m, f, grow]) => ({ id, n, m, f, g, grow: grow || null });
const DUMP = dish('zhu', POOL.zhu[1]);
const TOY_KINDS = ['toy.ball', 'toy.butterfly', 'toy.bear'];
const box = (x, y, cx, cy, w, h) => Math.abs(x - cx) < w / 2 && Math.abs(y - cy) < h / 2;

// 每次开饭的菜单：主食、蔬菜、肉蛋豆、水果奶各 2 样；偶尔有 1 样零食
function buildMenu(first) {
  const zhuPool = POOL.zhu.map(a => dish('zhu', a));
  // 第一次进入：主食里必有饺子
  const zhu = first
    ? [DUMP, ...pickFresh('canteen.zhu', zhuPool.filter(d => d.id !== 'dumpling'), 1)]
    : pickFresh('canteen.zhu', zhuPool, 2);
  const cai = pickFresh('canteen.cai', POOL.cai.map(a => dish('cai', a)), 2);
  const rou = pickFresh('canteen.rou', POOL.rou.map(a => dish('rou', a)), 2);
  const guo = pickFresh('canteen.guo', POOL.guo.map(a => dish('guo', a)), 2);
  const extra = pickFresh('canteen.occ', ['no', 'no', 'yes']) === 'yes'
    ? [dish('tang', pickFresh('canteen.tang', POOL.tang, 1)[0])] : [];
  return shuffle([...zhu, ...cai, ...rou, ...guo, ...extra]);
}

defScene('canteen', {
  enter() {
    this.foods = buildMenu(!((save.plays || {}).canteen));
    const n = this.foods.length, sp = Math.min(112, 900 / n);
    this.dishes = this.foods.map((f, i) => ({ f, x: W / 2 + (i - (n - 1) / 2) * sp, y: 300, bounce: 0 }));
    this.open = pickFresh('canteen.open', ['serve', 'recipe', 'dumpling']);   // 开局
    this.wash = pickFresh('canteen.wash', [0, 1, 2]);                        // 洗手动画
    this.toyStyle = pickFresh('canteen.toy', [0, 1, 2]);                     // 玩具干扰动画
    this.mateDishes = GROUPS.map(gr => pickFresh('canteen.mate.' + gr.g, this.foods.filter(d => d.g === gr.g)));
    this.mistakes = 0; this.distracted = 0; this.t = 0; this.flashT = 0; this.prompt = '';
    this.mode = 'wash'; this.rubs = 0; this.bubbles = [];
    this.plate = {}; this.tray = []; this.round = 0; this.rounds = 2; this.thanks = 0; this.flyT = 0;
    this.toys = []; this.toyClock = 2; this.bites = 0; this.shelf = []; this.made = 0; this.dStep = 'skin';
    this.lock = true;
    this.speak('开饭前先洗手！点小手搓泡泡！');
    later(2.5, () => { this.lock = false; });
  },
  speak(s) { this.prompt = s; say(s); },   // 说话会重置 idle()，6 秒没操作时重说 prompt
  sig() { return [this.open, this.foods.map(d => d.id).sort().join(','), this.wash, this.toyStyle].join('|'); },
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
  // 三种玩具干扰：小球滚过桌面、蝴蝶飞来、小熊探头
  newToy() {
    const s = this.toyStyle;
    if (s === 0) return { kind: 'toy.ball', x: -60, y: 372, vx: 200, life: 5 };
    if (s === 1) return { kind: 'toy.butterfly', x: rand(160, 800), y: 190, life: 3.5 };
    return { kind: 'toy.bear', x: rand(160, 800), y: 330, life: 2.5 };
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
    this.target = pickFresh('canteen.target', this.foods.filter(d => d.g !== 'tang'));
    this.lock = false;
    this.speak('战友想要' + NUM_ZH[this.count] + this.target.m + this.target.n + '！');
  },
  // 今日菜谱：三张图片按顺序找菜，选中的直接成为盘子里的菜
  startRecipe() {
    const groups = pickFresh('canteen.recipe', GROUPS.map(gr => gr.g), 3);
    this.recipeList = groups.map(g => pickFresh('canteen.rd.' + g, this.foods.filter(d => d.g === g)));
    this.recipeIdx = 0; this.mode = 'recipe'; this.lock = false;
    this.speak('看今日菜谱，按图片找菜！');
  },
  // 包饺子：面皮 → 馅 → 捏合，包 N 个下锅，当作主食
  startDough() {
    this.need = level() >= 2 ? 3 : 2; this.made = 0; this.shelf = []; this.dStep = 'skin';
    this.mode = 'dough'; this.lock = false;
    this.speak('今天包饺子！先拿一张面皮！');
  },
  startPlate() {
    this.mode = 'mine'; this.lock = false;
    this.speak('自己配一盘，每样选一个！');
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
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(d.x, by + 22, 44, 16, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#2b1d14'; ctx.lineWidth = 3; ctx.stroke();
      icon(d.f.f, d.x, by - 6, 74);
      if (d.f.grow && pantry.count(d.f.grow) > 0) icon('canteen.leaf', d.x + 32, by - 36, 30);   // 自己种的
      if (hot) { ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 6; rr(d.x - 46, by - 46, 92, 96, 16); ctx.stroke(); }
      text(d.f.n, d.x, by + 52, 18, '#fff');
    });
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
    this.drawCounter();
    ctx.fillStyle = '#6b4a2b'; rr(60, 455, 340, 30, 8); ctx.fill();
    ctx.fillRect(80, 485, 14, 50); ctx.fillRect(366, 485, 14, 50);
    if (this.mode === 'order' || this.mode === 'deliver' || this.mode === 'recipe') {
      drawSoldier('mate', 120, 470, 4, 0, 1);
      ctx.fillStyle = '#fff'; rr(30, 370, 230, 76, 16); ctx.fill();
      ctx.strokeStyle = '#2b1d14'; ctx.lineWidth = 3; ctx.stroke();
      if (this.mode === 'order' || this.mode === 'deliver') {
        text(String(this.count), 70, 408, 50, '#e8322b');
        icon(this.target.f, 150, 408, 56);
        text(this.target.m, 220, 408, 26, '#2b1d14', 'center', null);
        if (this.thanks > 0) text('谢谢！', 140, 345, 28, '#e8322b');
      } else {
        const want = this.recipeList[this.recipeIdx];
        if (want) icon(want.f, 146, 408, 64);
        else text('好了！', 146, 408, 36, '#4f9a3a');
      }
      let trayX = 640, trayY = 450;
      if (this.mode === 'deliver') { trayX += (260 - 640) * this.flyT; trayY += (440 - 450) * this.flyT; }
      this.drawTray(trayX, trayY, 340);
      this.tray.forEach((f, i) => icon(f.f, trayX - 130 + i * 64, trayY + 4, 52));
      if (this.mode === 'order') text(this.tray.length + ' / ' + this.count, 860, 454, 34, '#fff');
    }
    if (this.mode === 'mine') {
      drawSoldier('me', 120, 470, 4, 0, 1);
      const px = 620, py = 450;
      ctx.fillStyle = '#fff'; rr(px - 250, py - 70, 500, 140, 30); ctx.fill();
      ctx.strokeStyle = '#2b1d14'; ctx.lineWidth = 4; ctx.stroke();
      GROUPS.forEach((gr, i) => {
        const cx = px - 187 + i * 125;
        ctx.strokeStyle = '#d0d0d0'; ctx.lineWidth = 3;
        if (i > 0) { ctx.beginPath(); ctx.moveTo(cx - 62, py - 60); ctx.lineTo(cx - 62, py + 60); ctx.stroke(); }
        const got = this.plate[gr.g];
        if (got) icon(got.f, cx, py - 6, 70);
        else icon(gr.hint, cx, py - 6, 56, { alpha: 0.25 });
        text(gr.name, cx, py + 46, 17, got ? '#4f9a3a' : '#999', 'center', null);
      });
    }
    drawStarCount();
  },
  drawDough() {
    this.drawTable();
    icon('food.skin', 200, 386, 120); text('面皮', 200, 452, 20, '#fff');
    icon('food.filling', 700, 386, 120); text('馅', 700, 452, 20, '#fff');
    if (this.dStep === 'fill' || this.dStep === 'pinch') icon('food.skin', 460, 380, 140);
    if (this.dStep === 'pinch') icon('food.filling', 460, 370, 64);
    if (this.made >= this.need && this.lock) {     // 下锅
      icon('food.pot', 480, 386, 180);
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      for (let i = 0; i < 3; i++) ctx.fillRect(420 + i * 60, 330 - ((this.t * 60 + i * 30) % 60), 10, 10);
    }
    this.shelf.forEach((s, i) => icon('food.dumpling', 300 + i * 100, 214, 64));
    text('包好 ' + this.made + ' / ' + this.need, 480, 150, 30, '#ffd23f');
  },
  drawWash() {
    // sink
    ctx.fillStyle = '#cfd8dc'; rr(280, 300, 400, 120, 20); ctx.fill();
    ctx.strokeStyle = '#2b1d14'; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = '#90a4ae'; ctx.fillRect(470, 180, 20, 90); ctx.fillRect(470, 180, 80, 20);
    const v = this.wash;
    if (v === 1) {   // 水龙头
      ctx.fillStyle = '#8fd3ff';
      for (let i = 0; i < 6; i++) ctx.fillRect(536, 205 + ((this.t * 200 + i * 20) % 100), 8, 12);
    } else if (v === 2) {   // 肥皂
      icon('canteen.soap', 360, 260 + Math.sin(this.t * 6) * 6, 90, { rot: Math.sin(this.t * 4) * 0.2 });
    }   // v === 0：泡泡（气泡在 bubbles 里画）
    // hands
    const wob = Math.sin(this.t * 14) * (this.rubs > 0 ? 8 : 2);
    [[440 + wob, 290], [500 - wob, 290]].forEach(([x, y]) => {
      ctx.fillStyle = '#f4c79a'; rr(x, y, 80, 48, 22); ctx.fill();
      ctx.strokeStyle = '#2b1d14'; ctx.lineWidth = 3; ctx.stroke();
    });
    this.bubbles.forEach(b => {
      ctx.globalAlpha = clamp(b.life, 0, 1);
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.fillStyle = 'rgba(200,235,255,0.6)';
      ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.globalAlpha = 1;
    });
    for (let i = 0; i < 6; i++) starShape(330 + i * 60, 470, 20, i < this.rubs ? '#8fd3ff' : '#ddd', '#2b1d14');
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
      if (f && left > 0.05) icon(f.f, px - 150 + i * 100, py + 4, 74 * (0.35 + 0.65 * left));
    });
    // 战友的盘子：每次都不一样
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(830, 445, 70, 44, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#2b1d14'; ctx.lineWidth = 3; ctx.stroke();
    this.mateDishes.forEach((f, i) => icon(f.f, 800 + (i % 2) * 60, 425 + Math.floor(i / 2) * 40, 36));
    if (this.mode === 'eat') {
      for (let i = 0; i < 10; i++) {
        ctx.fillStyle = i < this.bites ? '#4f9a3a' : 'rgba(255,255,255,0.6)';
        ctx.beginPath(); ctx.arc(255 + i * 50, 368, 15, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#2b1d14'; ctx.lineWidth = 2; ctx.stroke();
        text(String(i + 1), 255 + i * 50, 369, 16, '#2b1d14', 'center', null);
      }
      text('点盘子，吃一口', W / 2, 130, 32, '#2b1d14', 'center', null);
      this.toys.forEach(ty => {
        const bob = ty.kind === 'toy.butterfly' ? Math.sin(ty.ph * 5) * 30 : 0;
        const grow = ty.kind === 'toy.bear' ? Math.min(1, (3 - ty.life) * 2) : 1;
        ctx.globalAlpha = clamp(ty.life, 0, 1);
        icon(ty.kind, ty.x, ty.y + bob, 90 * grow);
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
    const want = this.mode === 'mine' ? this.dishes.find(d => d.f.g !== 'tang' && !this.plate[d.f.g])
      : this.dishes.find(d => d.f === this.hint());
    return want ? { x: want.x, y: want.y } : null;
  },
  tap(x, y) {
    if (this.lock) return;
    if (this.mode === 'wash') return this.tapWash();
    if (this.mode === 'eat') return this.tapEat(x, y);
    if (this.mode === 'clean') return this.tapClean(x, y);
    if (this.mode === 'dough') return this.tapDough(x, y);
    const d = this.dishes.find(d => Math.abs(d.x - x) < 52 && Math.abs(d.y - y) < 60);
    if (!d) return;
    d.bounce = 1;
    if (this.mode === 'order') return this.tapOrder(d);
    if (this.mode === 'recipe') return this.tapRecipe(d);
    if (this.mode === 'mine') return this.tapMine(d);
  },
  tapWash() {
    this.rubs++; sfx.pop();
    for (let i = 0; i < 5; i++) this.bubbles.push({ x: 480 + rand(-80, 80), y: 300 + rand(-40, 20), r: rand(8, 20), life: rand(1, 2) });
    say(NUM_ZH[this.rubs]);
    if (this.rubs >= 6) {
      this.lock = true;
      later(0.8, () => say('小手洗干净了！'));
      later(2.4, () => say('战友们饿了，帮他们做饭吧！'));
      later(5, () => this.startOpen());
    }
  },
  tapOrder(d) {
    if (d.f !== this.target) { this.mistakes++; sfx.wrong(); say('这是' + d.f.n + '，战友要' + this.target.n); return; }
    const grown = this.useGrown(d.f);
    this.tray.push(d.f); sfx.pop();
    say(grown ? '这是你种的' + d.f.n + '！' : NUM_ZH[this.tray.length]);
    if (this.tray.length >= this.count) {
      this.lock = true;
      later(0.9, () => { say('够了！送给战友！'); this.mode = 'deliver'; this.flyT = 0; });
      later(2.2, () => { this.thanks = 1; sfx.win(); burst(140, 400, ['#ff7aa8', '#ffd23f'], 16); });
      later(3.6, () => this.nextOrder());
    }
  },
  tapRecipe(d) {
    const want = this.recipeList[this.recipeIdx];
    if (d.f !== want) { this.mistakes++; sfx.wrong(); say('看菜谱，找这个图片的菜！'); return; }
    if (this.useGrown(d.f)) say('这是你种的' + d.f.n + '！');
    this.plate[d.f.g] = d.f; this.recipeIdx++; sfx.pop();
    if (this.recipeIdx >= this.recipeList.length) {
      this.lock = true;
      later(1, () => { say('菜谱配好啦！'); this.startPlate(); });
      return;
    }
    say(NUM_ZH[this.recipeIdx] + '！还有' + (this.recipeList.length - this.recipeIdx) + '样');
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
      } else { say(NUM_ZH[this.made] + '个饺子！再拿一张面皮！'); }
    }
  },
  tapMine(d) {
    if (d.f.g === 'tang') { sfx.wrong(); say('糖吃多了牙疼，选健康的吧！'); return; }
    if (this.plate[d.f.g]) { sfx.wrong(); say('这一类已经选过啦，换一样吧！'); return; }
    const grown = this.useGrown(d.f);
    this.plate[d.f.g] = d.f; sfx.pop();
    const missing = GROUPS.filter(gr => !this.plate[gr.g]);
    if (grown) say('这是你种的' + d.f.n + '！');
    else if (missing.length) say(d.f.n + '！还差' + missing[0].name + '哦');
    if (!missing.length) {
      this.lock = true;
      say('营养搭配真棒！长得壮壮的！');
      later(3.5, () => this.startEat());
    }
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
