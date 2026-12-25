'use strict';
// 射击靶场：听口令打对应数字的靶子。
(() => {
defActivity({ id: 'shoot', name: '射击靶场', icon: 'act.shoot', zone: 'field', order: 3, roof: '#8a3b2a' });

defScene('shoot', {
  enter() {
    this.round = 0; this.total = 10; this.correct = 0; this.shots = []; this.targets = []; this.t = 0;
    this.aim = { x: W / 2, y: 250 };
    say('射击训练！听口令，打对的数字！');
    this.lock = true;
    later(2.6, () => this.next());
  },
  next() {
    this.round++;
    if (this.round > this.total) {
      const stars = this.correct >= 9 ? 3 : this.correct >= 6 ? 2 : 1;
      done({ title: '射击训练完成！', stars });
      return;
    }
    const maxN = this.round <= 5 ? 5 : 9;
    const count = this.round <= 3 ? 3 : 4;
    const nums = shuffle(Array.from({ length: maxN }, (_, i) => i + 1)).slice(0, count);
    this.answer = nums[randi(0, count - 1)];
    const gap = W / (count + 1);
    this.targets = nums.map((n, i) => ({ n, x: gap * (i + 1), baseY: 240, y: 240, ph: rand(0, 6), wob: 0, alive: true, rise: 0 }));
    this.firstTry = true; this.lock = false;
    say('打数字' + NUM_ZH[this.answer] + '！');
  },
  update(dt) {
    this.t += dt;
    this.targets.forEach(tg => {
      tg.rise = Math.min(1, tg.rise + dt * 3);
      tg.y = tg.baseY + Math.sin(this.t * 2 + tg.ph) * 12 + (1 - tg.rise) * 200;
      tg.wob = Math.max(0, tg.wob - dt * 2);
    });
    this.shots.forEach(s => s.t -= dt);
    this.shots = this.shots.filter(s => s.t > 0);
  },
  draw() {
    sky('#a8d8ff', '#e9f6ff');
    hills(100, '#9ccc6a', 300, 18);
    ctx.fillStyle = '#d9b77a'; ctx.fillRect(0, 330, W, H - 330);
    ctx.fillStyle = '#8a5a2b';
    for (let x = 0; x < W; x += 48) ctx.fillRect(x, 300, 30, 44);
    ctx.fillStyle = '#6b4a2b'; ctx.fillRect(0, 310, W, 6);
    this.targets.forEach(tg => {
      if (!tg.alive) return;
      const wx = Math.sin(tg.wob * 30) * 10 * tg.wob;
      const x = tg.x + wx, y = tg.y;
      ctx.fillStyle = '#6b4a2b'; ctx.fillRect(tg.x - 5, y + 40, 10, 420 - y);
      [['#fff', 60], ['#e8322b', 50], ['#fff', 38], ['#e8322b', 26]].forEach(([c, r]) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); });
      ctx.lineWidth = 4; ctx.strokeStyle = '#2b1d14'; ctx.beginPath(); ctx.arc(x, y, 60, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, 30, 0, Math.PI * 2); ctx.fill();
      text(String(tg.n), x, y + 3, 48, '#2b1d14', 'center', null);
    });
    // sandbags
    ctx.fillStyle = '#b89a5e';
    for (let x = -20; x < W; x += 70) { rr(x, 470, 80, 40, 16); ctx.fill(); }
    ctx.fillStyle = '#a3874f';
    for (let x = 15; x < W; x += 70) { rr(x, 495, 80, 45, 16); ctx.fill(); }
    // shots
    this.shots.forEach(s => {
      ctx.strokeStyle = `rgba(255,230,120,${s.t * 4})`; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(s.x0, s.y0); ctx.lineTo(s.x, s.y); ctx.stroke();
    });
    // gun at the bottom, pointing at the last aim point
    const gx = W / 2, gy = 540;
    const ang = Math.atan2(this.aim.y - gy, this.aim.x - gx);
    ctx.save(); ctx.translate(gx, gy); ctx.rotate(ang);
    ctx.fillStyle = '#3b4a2a'; ctx.fillRect(0, -14, 120, 28);
    ctx.fillStyle = '#2b2b2b'; ctx.fillRect(110, -8, 50, 16);
    ctx.fillStyle = '#8a5a2b'; ctx.fillRect(-30, -18, 40, 36);
    ctx.restore();
    // crosshair
    ctx.strokeStyle = '#e8322b'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(this.aim.x, this.aim.y, 18, 0, Math.PI * 2);
    ctx.moveTo(this.aim.x - 28, this.aim.y); ctx.lineTo(this.aim.x + 28, this.aim.y);
    ctx.moveTo(this.aim.x, this.aim.y - 28); ctx.lineTo(this.aim.x, this.aim.y + 28); ctx.stroke();
    // order bubble: number + dots
    if (this.answer && this.round <= this.total) {
      ctx.fillStyle = '#f7e6b5'; rr(W / 2 - 150, 14, 300, 120, 20); ctx.fill();
      ctx.lineWidth = 4; ctx.strokeStyle = '#2b1d14'; ctx.stroke();
      text('打', W / 2 - 100, 58, 40, '#2b1d14', 'center', null);
      text(String(this.answer), W / 2 - 20, 58, 64, '#e8322b');
      for (let i = 0; i < this.answer; i++) {
        ctx.fillStyle = '#e8322b'; ctx.beginPath(); ctx.arc(W / 2 - ((this.answer - 1) * 26) / 2 + i * 26, 112, 9, 0, Math.PI * 2); ctx.fill();
      }
      text(this.round + '/' + this.total, W / 2 + 95, 58, 26, '#2b1d14', 'center', null);
    }
    drawStarCount();
  },
  sig() { return this.targets.map(t => t.n).join() + '>' + this.answer; },
  auto() {
    const t = !this.lock && this.targets.find(t => t.n === this.answer);
    return t ? { x: t.x, y: t.y } : null;
  },
  tap(x, y) {
    this.aim = { x, y };
    this.shots.push({ x0: W / 2, y0: 520, x, y, t: 0.25 });
    sfx.shot();
    if (this.lock) return;
    const tg = this.targets.find(t => t.alive && Math.hypot(t.x - x, t.y - y) < 66);
    if (!tg) { burst(x, y, ['#c9a466', '#fff'], 6, 120); return; }
    if (tg.n === this.answer) {
      tg.alive = false; this.lock = true;
      if (this.firstTry) this.correct++;
      sfx.pop(); burst(tg.x, tg.y, ['#e8322b', '#fff', '#ffd23f'], 28); starBurst(tg.x, tg.y);
      say('打中' + NUM_ZH[tg.n] + '了！' + ['真准！', '太棒了！', '好样的！'][randi(0, 2)]);
      later(1.6, () => this.next());
    } else {
      tg.wob = 1; this.firstTry = false; sfx.wrong();
      say('这是' + NUM_ZH[tg.n] + '，再找找' + NUM_ZH[this.answer]);
    }
  },
});
})();
