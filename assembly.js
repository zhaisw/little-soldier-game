'use strict';
// 紧急集合：按数量把装备装进背包。
(() => {
defActivity({ id: 'assembly', name: '紧急集合', icon: 'act.assembly', zone: 'camp', order: 3, roof: '#b5462f', scenes: ['march'] });

const GEAR = [
  { e: '🪖', n: '头盔' }, { e: '🥾', n: '靴子' }, { e: '🔦', n: '手电筒' },
  { e: '🧭', n: '指南针' }, { e: '📻', n: '对讲机' }, { e: '🧤', n: '手套' },
];
defScene('assembly', {
  enter() {
    this.round = 0; this.total = 4; this.mistakes = 0; this.items = []; this.flying = []; this.t = 0; this.beat = 0;
    this.lock = true; this.done = false;
    say('嘀嘀嘀！紧急集合！快把装备装进背包！');
    later(3, () => this.next());
  },
  next() {
    this.round++;
    if (this.round > this.total) {
      this.done = true; this.lock = true; this.items = [];
      say('装备齐了！紧急集合完成！出发！');
      later(3, () => done({ title: '紧急集合完成！', stars: this.mistakes <= 1 ? 3 : this.mistakes <= 4 ? 2 : 1 }));
      return;
    }
    this.count = randi(1, this.round <= 2 ? 2 : 3);
    const types = shuffle(GEAR.slice()).slice(0, 3);
    this.target = types[0];
    const list = [];
    for (let i = 0; i < this.count + 1; i++) list.push(types[0]);
    for (let i = 0; i < 2; i++) { list.push(types[1]); list.push(types[2]); }
    const cells = shuffle(Array.from({ length: 16 }, (_, i) => i)).slice(0, list.length);
    this.items = list.map((g, i) => {
      const c = cells[i];
      return { g, x: 110 + (c % 8) * 105 + rand(-15, 15), y: 170 + Math.floor(c / 8) * 120 + rand(-10, 10), rot: rand(-0.4, 0.4) };
    });
    this.got = 0; this.lock = false;
    say('拿' + NUM_ZH[this.count] + '个' + this.target.n + '！');
  },
  update(dt) {
    this.t += dt;
    if (!this.done) { this.beat -= dt; if (this.beat <= 0) { this.beat = 0.8; tone(110, 0.08, 'triangle', 0.05); } }
    this.flying.forEach(f => f.p = Math.min(1, f.p + dt * 2.5));
    this.flying = this.flying.filter(f => f.p < 1);
  },
  draw() {
    // dorm room
    ctx.fillStyle = '#dfe7d2'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#c9b48a'; ctx.fillRect(0, 380, W, H - 380);
    ctx.fillStyle = '#6b8f4a'; ctx.fillRect(40, 340, 200, 40); ctx.fillStyle = '#fff'; ctx.fillRect(50, 330, 70, 20);
    // flashing alarm light
    ctx.fillStyle = Math.sin(this.t * 10) > 0 && !this.done ? '#ff3b30' : '#7a2020';
    ctx.beginPath(); ctx.arc(W - 60, 50, 24, 0, Math.PI * 2); ctx.fill();
    if (this.target && !this.done) {
      ctx.fillStyle = '#f7e6b5'; rr(W / 2 - 170, 14, 340, 90, 20); ctx.fill();
      ctx.lineWidth = 4; ctx.strokeStyle = '#2b1d14'; ctx.stroke();
      text('拿', W / 2 - 120, 59, 36, '#2b1d14', 'center', null);
      text(String(this.count), W / 2 - 55, 59, 56, '#e8322b');
      emoji(this.target.e, W / 2 + 30, 59, 56);
      text(this.got + '/' + this.count, W / 2 + 120, 59, 28, '#2b1d14', 'center', null);
    }
    this.items.forEach(it => {
      ctx.save(); ctx.translate(it.x, it.y); ctx.rotate(it.rot + (it.shake ? Math.sin(this.t * 40) * 0.2 : 0));
      emoji(it.g.e, 0, 0, 72); ctx.restore();
    });
    // backpack
    emoji('🎒', W / 2, 460, 120);
    this.flying.forEach(f => {
      const x = f.x0 + (W / 2 - f.x0) * f.p, y = f.y0 + (460 - f.y0) * f.p - Math.sin(f.p * Math.PI) * 80;
      emoji(f.e, x, y, 72 * (1 - f.p * 0.6));
    });
    if (this.done) {
      const x = ((this.t * 300) % (W + 200)) - 100;
      drawSoldier('me', x, 380, 5, Math.floor(this.t * 8), 1);
    }
  },
  sig() { return this.target ? this.count + this.target.n : ''; },
  auto() {
    const it = !this.lock && this.items.find(it => it.g === this.target && !this.items.some(o => o !== it && Math.hypot(o.x - it.x, o.y - it.y) < 50));
    return it ? { x: it.x, y: it.y } : null;
  },
  tap(x, y) {
    if (this.lock) return;
    const it = this.items.slice().reverse().find(it => Math.hypot(it.x - x, it.y - y) < 50);
    if (!it) return;
    if (it.g !== this.target) {
      this.mistakes++; sfx.wrong(); it.shake = true; later(0.4, () => it.shake = false);
      say('这是' + it.g.n + '，要拿' + this.target.n);
      return;
    }
    this.items = this.items.filter(i => i !== it);
    this.flying.push({ e: it.g.e, x0: it.x, y0: it.y, p: 0 });
    this.got++; sfx.pop(); say(NUM_ZH[this.got]);
    if (this.got >= this.count) {
      this.lock = true;
      later(0.9, () => { say('装好了！'); burst(W / 2, 440, ['#ffd23f', '#fff'], 16); });
      later(2.2, () => this.next());
    }
  },
});
})();
