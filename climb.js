'use strict';
// 攀岩：按 1 到 6 的顺序往上爬。单独训练，也是作战任务的一段（opts.inMission）。
(() => {
defActivity({ id: 'climb', name: '攀岩训练', icon: 'act.climb', zone: 'field', order: 4, roof: '#7a6a5a' });

defScene('climb', {
  enter() {
    this.level = 0; this.lock = false; this.mistakes = 0;
    this.rows = Array.from({ length: 6 }, (_, i) => {
      const n = i + 1;
      let other = randi(1, 9); while (other === n) other = randi(1, 9);
      const leftIsRight = Math.random() < 0.5;
      return { y: 455 - i * 66, holds: [{ x: 400, n: leftIsRight ? n : other }, { x: 560, n: leftIsRight ? other : n }] };
    });
    this.cx = 480; this.cy = 520; this.tx = 480; this.ty = 520;
    say('爬悬崖！按顺序找数字，先找一！');
  },
  update(dt) {
    this.cx += (this.tx - this.cx) * Math.min(1, dt * 8);
    this.cy += (this.ty - this.cy) * Math.min(1, dt * 8);
  },
  draw() {
    sky('#ffcf8a', '#ffe9c2');
    ctx.fillStyle = '#9c6b3f'; ctx.fillRect(300, 60, 360, 480);
    ctx.fillStyle = '#87592f';
    for (let i = 0; i < 40; i++) ctx.fillRect(300 + (i * 97) % 340, 60 + (i * 53) % 460, 20, 12);
    ctx.fillStyle = '#7cbf4a'; ctx.fillRect(290, 40, 380, 24);
    ctx.fillStyle = '#7cbf4a'; ctx.fillRect(0, 500, W, 40);
    this.rows.forEach((r, i) => r.holds.forEach(h => {
      const done = i < this.level;
      ctx.fillStyle = done ? '#bbb' : '#d9d9d9'; ctx.beginPath(); ctx.ellipse(h.x, r.y, 44, 26, 0, 0, Math.PI * 2); ctx.fill();
      ctx.lineWidth = 3; ctx.strokeStyle = '#2b1d14'; ctx.stroke();
      text(String(h.n), h.x, r.y + 2, 34, i === this.level ? '#e8322b' : '#555', 'center', null);
    }));
    drawSoldier('me', this.cx, this.cy, 4, Math.floor(this.cy / 20), 1);
    if (this.level < 6) text('找 ' + (this.level + 1), 140, 120, 56, '#e8322b');
  },
  sig() { return this.rows.map(r => r.holds.map(h => h.n).join()).join('|'); },
  auto() {
    if (this.lock || Math.abs(this.cy - this.ty) > 4) return null;
    const r = this.rows[this.level], h = r.holds.find(h => h.n === this.level + 1);
    return { x: h.x, y: r.y };
  },
  tap(x, y) {
    if (this.lock) return;
    const r = this.rows[this.level];
    const h = r.holds.find(h => Math.hypot(h.x - x, r.y - y) < 60);
    if (!h) {
      const other = this.rows.findIndex(rw => rw.holds.some(hh => Math.hypot(hh.x - x, rw.y - y) < 60));
      if (other >= 0) say('先找数字' + NUM_ZH[this.level + 1]);
      return;
    }
    if (h.n !== this.level + 1) { this.mistakes++; sfx.wrong(); say('这是' + NUM_ZH[h.n] + '，找' + NUM_ZH[this.level + 1]); return; }
    this.tx = h.x; this.ty = r.y + 30; sfx.jump(); this.level++;
    if (this.level >= 6) {
      this.lock = true; say('六！爬到山顶了！');
      later(2, () => done({ title: '爬到山顶了！', stars: this.mistakes <= 1 ? 3 : this.mistakes <= 3 ? 2 : 1, mistakes: this.mistakes }));
    } else say(NUM_ZH[this.level] + '！');
  },
});
})();
