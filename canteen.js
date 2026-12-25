'use strict';
// 食堂: good habits at mealtime.
// 1) wash hands  2) bring food to teammates (counting)  3) build a balanced plate
// 4) eat with focus (ignore toys)  5) return the tray.
(() => {
// 从地图进来先去门口唱歌（singing.js），唱完接着吃饭；singing 还是占位时会自动跳过
defActivity({
  id: 'canteen', name: '食堂', icon: 'act.canteen', zone: 'camp', order: 1, roof: '#4a7aa8',
  scenes: ['singing'], entry: { scene: 'singing', opts: { next: { scene: 'canteen' } } },
});

const FOODS = [
  { e: '🍚', n: '米饭', m: '碗', g: 'zhu' }, { e: '🥟', n: '饺子', m: '个', g: 'zhu' },
  { e: '🥦', n: '西兰花', m: '朵', g: 'cai' }, { e: '🥕', n: '胡萝卜', m: '根', g: 'cai' },
  { e: '🍗', n: '鸡腿', m: '个', g: 'rou' }, { e: '🥚', n: '鸡蛋', m: '个', g: 'rou' },
  { e: '🍎', n: '苹果', m: '个', g: 'guo' }, { e: '🥛', n: '牛奶', m: '杯', g: 'guo' },
  { e: '🍭', n: '棒棒糖', m: '个', g: 'tang' },
];
const GROUPS = [
  { g: 'zhu', name: '主食', hint: '🍚' }, { g: 'cai', name: '蔬菜', hint: '🥦' },
  { g: 'rou', name: '鸡蛋或肉', hint: '🍗' }, { g: 'guo', name: '水果或牛奶', hint: '🍎' },
];
const TOYS = ['🚗', '⚽', '🦋', '📺', '🧸', '🤖'];

defScene('canteen', {
  enter() {
    this.dishes = FOODS.map((f, i) => ({ f, x: 62 + i * 104, y: 300, bounce: 0 }));
    this.round = 0; this.total = 3; this.mistakes = 0; this.tray = []; this.t = 0;
    this.lock = true; this.flyT = 0; this.thanks = 0;
    this.mode = 'wash'; this.rubs = 0; this.bubbles = [];
    say('开饭前，先洗手！点一点小手，搓出泡泡！');
    later(2.5, () => { this.lock = false; });
  },
  next() {
    this.round++; this.tray = []; this.thanks = 0;
    if (this.round > this.total) { this.startPlate(); return; }
    this.mode = 'order';
    this.count = randi(this.round === 1 ? 1 : 2, this.round === 1 ? 3 : 5);
    const choices = this.dishes.filter(d => d.f.g !== 'tang');
    this.target = choices[randi(0, choices.length - 1)].f;
    this.mate = this.round % 2 ? 'mate' : 'me';
    this.lock = false;
    say('战友想要' + NUM_ZH[this.count] + this.target.m + this.target.n + '！');
  },
  startPlate() {
    this.mode = 'mine'; this.plate = {}; this.lock = false;
    say('现在给自己配一盘饭！主食、蔬菜、鸡蛋或肉、水果或牛奶，每样选一个！');
  },
  startEat() {
    this.mode = 'eat'; this.bites = 0; this.toys = []; this.distracted = 0; this.lock = false; this.toyClock = 2;
    say('坐好，专心吃饭！点盘子吃一口。玩具来了也不要理它哦！');
  },
  update(dt) {
    this.t += dt;
    this.dishes.forEach(d => d.bounce = Math.max(0, d.bounce - dt * 4));
    if (this.mode === 'deliver') this.flyT = Math.min(1, this.flyT + dt * 1.5);
    this.bubbles.forEach(b => { b.y -= 30 * dt; b.life -= dt; });
    this.bubbles = this.bubbles.filter(b => b.life > 0);
    if (this.mode === 'eat' && !this.lock) {
      this.toyClock -= dt;
      if (this.toyClock <= 0 && this.toys.length < 2) {
        this.toyClock = rand(2, 3.5);
        this.toys.push({ e: TOYS[randi(0, TOYS.length - 1)], x: rand(120, 840), y: rand(110, 200), life: 3.5, ph: rand(0, 6) });
      }
      this.toys.forEach(ty => ty.life -= dt);
      this.toys = this.toys.filter(ty => ty.life > 0);
    }
  },

  // ---------- drawing ----------
  drawRoom() {
    ctx.fillStyle = '#f3e3c3'; ctx.fillRect(0, 0, W, 260);
    ctx.fillStyle = '#e8d3a8';
    for (let x = 0; x < W; x += 48) for (let y = 0; y < 260; y += 48) if ((x + y) / 48 % 2 === 0) ctx.fillRect(x, y, 48, 48);
    ctx.fillStyle = '#c99a62'; ctx.fillRect(0, 360, W, H - 360);
    ctx.fillStyle = '#b8894f';
    for (let x = 0; x < W; x += 64) ctx.fillRect(x, 360, 3, H - 360);
    ctx.fillStyle = '#e8322b'; rr(330, 20, 300, 56, 10); ctx.fill();
    text('八一食堂', W / 2, 50, 34, '#ffd23f', 'center', null);
  },
  drawCounter() {
    drawSoldier('mate', 870, 250, 4, 0, -1);
    ctx.fillStyle = '#fff'; ctx.fillRect(846, 168, 48, 18); ctx.beginPath(); ctx.arc(870, 166, 20, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#8a5a2b'; ctx.fillRect(0, 250, W, 110);
    ctx.fillStyle = '#a8703a'; ctx.fillRect(0, 250, W, 18);
    this.dishes.forEach(d => {
      const by = d.y - d.bounce * 14;
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(d.x, by + 22, 48, 18, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#2b1d14'; ctx.lineWidth = 3; ctx.stroke();
      emoji(d.f.e, d.x - 10, by - 2, 40); emoji(d.f.e, d.x + 12, by + 6, 40);
      text(d.f.n, d.x, by + 50, 18, '#fff');
    });
  },
  drawTray(tx, ty, w) {
    ctx.fillStyle = '#9aa7b0'; rr(tx - w / 2, ty - 40, w, 90, 14); ctx.fill();
    ctx.strokeStyle = '#2b1d14'; ctx.lineWidth = 3; ctx.stroke();
  },
  draw() {
    this.drawRoom();
    if (this.mode === 'wash') return this.drawWash();
    if (this.mode === 'eat' || this.mode === 'clean') return this.drawEat();
    this.drawCounter();
    ctx.fillStyle = '#6b4a2b'; rr(60, 455, 340, 30, 8); ctx.fill();
    ctx.fillRect(80, 485, 14, 50); ctx.fillRect(366, 485, 14, 50);
    if (this.mode === 'order' || this.mode === 'deliver') {
      drawSoldier(this.mate, 120, 470, 4, 0, 1);
      ctx.fillStyle = '#fff'; rr(30, 370, 230, 76, 16); ctx.fill();
      ctx.strokeStyle = '#2b1d14'; ctx.lineWidth = 3; ctx.stroke();
      text(String(this.count), 70, 408, 50, '#e8322b');
      emoji(this.target.e, 150, 408, 48);
      text(this.target.m, 220, 408, 26, '#2b1d14', 'center', null);
      if (this.thanks > 0) text('谢谢！❤', 140, 345, 28, '#e8322b');
      let trayX = 640, trayY = 450;
      if (this.mode === 'deliver') { trayX += (260 - 640) * this.flyT; trayY += (440 - 450) * this.flyT; }
      this.drawTray(trayX, trayY, 340);
      this.tray.forEach((f, i) => emoji(f.e, trayX - 130 + i * 64, trayY + 4, 44));
      if (this.mode === 'order') text(this.tray.length + ' / ' + this.count, 860, 454, 34, '#fff');
    }
    if (this.mode === 'mine') {
      drawSoldier('me', 120, 470, 4, 0, 1);
      // plate with 4 sections
      const px = 620, py = 450;
      ctx.fillStyle = '#fff'; rr(px - 250, py - 70, 500, 140, 30); ctx.fill();
      ctx.strokeStyle = '#2b1d14'; ctx.lineWidth = 4; ctx.stroke();
      GROUPS.forEach((gr, i) => {
        const cx = px - 187 + i * 125;
        ctx.strokeStyle = '#d0d0d0'; ctx.lineWidth = 3;
        if (i > 0) { ctx.beginPath(); ctx.moveTo(cx - 62, py - 60); ctx.lineTo(cx - 62, py + 60); ctx.stroke(); }
        const got = this.plate[gr.g];
        if (got) emoji(got.e, cx, py - 6, 64);
        else { ctx.globalAlpha = 0.25; emoji(gr.hint, cx, py - 6, 56); ctx.globalAlpha = 1; }
        text(gr.name, cx, py + 46, 17, got ? '#4f9a3a' : '#999', 'center', null);
      });
    }
    drawStarCount();
  },
  drawWash() {
    // sink
    ctx.fillStyle = '#cfd8dc'; rr(280, 300, 400, 120, 20); ctx.fill();
    ctx.strokeStyle = '#2b1d14'; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = '#90a4ae'; ctx.fillRect(470, 180, 20, 90); ctx.fillRect(470, 180, 80, 20);
    ctx.fillStyle = '#8fd3ff';
    for (let i = 0; i < 6; i++) ctx.fillRect(536, 205 + ((this.t * 200 + i * 20) % 100), 8, 12);
    // hands
    const wob = Math.sin(this.t * 20) * (this.rubs > 0 ? 6 : 0);
    emoji('🙌', 480 + wob, 300, 110);
    emoji('🧼', 340, 270, 60);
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
    // table close-up
    drawSoldier('me', 480, 360, 7, 0, 1);
    ctx.fillStyle = '#8a5a2b'; ctx.fillRect(0, 330, W, H - 330);
    ctx.fillStyle = '#a8703a'; ctx.fillRect(0, 330, W, 16);
    const px = 480, py = 430;
    this.drawTray(px, py, 440);
    const left = this.mode === 'clean' ? 0 : 1 - this.bites / 10;
    GROUPS.forEach((gr, i) => {
      const f = this.plate[gr.g];
      if (f && left > 0.05) emoji(f.e, px - 150 + i * 100, py + 4, 64 * (0.35 + 0.65 * left));
    });
    if (this.mode === 'eat') {
      // bite counter
      for (let i = 0; i < 10; i++) {
        ctx.fillStyle = i < this.bites ? '#4f9a3a' : 'rgba(255,255,255,0.6)';
        ctx.beginPath(); ctx.arc(255 + i * 50, 515, 16, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#2b1d14'; ctx.lineWidth = 2; ctx.stroke();
        text(String(i + 1), 255 + i * 50, 516, 16, '#2b1d14', 'center', null);
      }
      text('点盘子，吃一口', W / 2, 130, 32, '#2b1d14', 'center', null);
      this.toys.forEach(ty => {
        const s = 1 + Math.sin(this.t * 10 + ty.ph) * 0.15;
        ctx.globalAlpha = clamp(ty.life, 0, 1);
        emoji(ty.e, ty.x + Math.sin(this.t * 5 + ty.ph) * 20, ty.y, 64 * s);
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

  // ---------- input ----------
  auto() {
    if (this.lock) return null;
    if (this.mode === 'wash') return { x: 480, y: 300 };
    if (this.mode === 'eat') return { x: 480, y: 440 };
    if (this.mode === 'clean') return { x: 820, y: 190 };
    const d = this.mode === 'order' ? this.dishes.find(d => d.f === this.target)
      : this.dishes.find(d => d.f.g !== 'tang' && !this.plate[d.f.g]);
    return d ? { x: d.x, y: d.y } : null;
  },
  tap(x, y) {
    if (this.lock) return;
    if (this.mode === 'wash') {
      this.rubs++; sfx.pop();
      for (let i = 0; i < 5; i++) this.bubbles.push({ x: 480 + rand(-80, 80), y: 300 + rand(-40, 20), r: rand(8, 20), life: rand(1, 2) });
      say(NUM_ZH[this.rubs]);
      if (this.rubs >= 6) {
        this.lock = true;
        later(0.8, () => say('小手洗干净了！'));
        later(2.4, () => { say('战友们饿了，帮他们拿饭吧！'); });
        later(5, () => this.next());
      }
      return;
    }
    if (this.mode === 'eat') return this.tapEat(x, y);
    if (this.mode === 'clean') {
      if (x > 700 && y < 280) {
        this.lock = true; sfx.win();
        say('把餐盘送回去，真是好习惯！');
        burst(820, 190, ['#ffd23f', '#fff'], 20);
        const stars = this.mistakes + this.distracted <= 1 ? 3 : this.mistakes + this.distracted <= 4 ? 2 : 1;
        later(2.4, () => done({ title: '吃饱啦！好习惯！', stars }));
      } else say('把餐盘送到右边的窗口哦');
      return;
    }
    const d = this.dishes.find(d => Math.abs(d.x - x) < 52 && Math.abs(d.y - y) < 60);
    if (!d) return;
    d.bounce = 1;
    if (this.mode === 'order') {
      if (d.f !== this.target) { this.mistakes++; sfx.wrong(); say('这是' + d.f.n + '，战友要' + this.target.n); return; }
      this.tray.push(d.f); sfx.pop();
      say(NUM_ZH[this.tray.length]);
      if (this.tray.length >= this.count) {
        this.lock = true;
        later(0.9, () => { say('够了！送给战友！'); this.mode = 'deliver'; this.flyT = 0; });
        later(2.2, () => { this.thanks = 1; sfx.win(); burst(140, 400, ['#ff7aa8', '#ffd23f'], 16); });
        later(3.6, () => this.next());
      }
    } else if (this.mode === 'mine') {
      const f = d.f;
      if (f.g === 'tang') { sfx.wrong(); say('糖吃多了牙齿会疼，我们先选健康的饭菜吧！'); return; }
      if (this.plate[f.g]) {
        const missing = GROUPS.find(gr => !this.plate[gr.g]);
        sfx.wrong(); say('已经有' + GROUPS.find(gr => gr.g === f.g).name + '了，再选一样' + missing.name + '吧！');
        return;
      }
      this.plate[f.g] = f; sfx.pop();
      const missing = GROUPS.filter(gr => !this.plate[gr.g]);
      if (missing.length) say(f.n + '！还要' + missing.map(m => m.name).join('、'));
      else {
        this.lock = true;
        say('营养搭配真棒！什么都吃，长得壮壮的！');
        later(3.5, () => this.startEat());
      }
    }
  },
  tapEat(x, y) {
    const toy = this.toys.find(ty => Math.hypot(ty.x - x, ty.y - y) < 50);
    if (toy) {
      this.distracted++; sfx.wrong();
      this.toys = this.toys.filter(t => t !== toy);
      say('吃饭的时候不玩玩具，坐好专心吃哦！');
      return;
    }
    if (y > 360 && Math.abs(x - 480) < 240) {
      this.bites++; tone(400 + this.bites * 40, 0.1, 'triangle', 0.06);
      say(NUM_ZH[this.bites]);
      if (this.bites >= 10) {
        this.lock = true; this.toys = [];
        later(0.8, () => { say('吃得干干净净！现在把餐盘送回去！'); this.mode = 'clean'; this.lock = false; });
      }
    }
  },
});
})();
