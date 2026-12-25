'use strict';
// 跑步：一直点屏幕加速，路过数字旗 1 到 5。
(() => {
defActivity({ id: 'run', name: '跑步训练', icon: 'act.run', zone: 'field', order: 1, roof: '#b5462f' });

const LANES = [330, 385, 440];
defScene('run', {
  enter() {
    this.len = 3000;
    this.runners = [
      { x: 0, v: 0, lane: 0, kind: 'mate', base: rand(150, 175), done: false },
      { x: 0, v: 0, lane: 1, kind: 'me', me: true, done: false },
      { x: 0, v: 0, lane: 2, kind: 'mate', base: rand(140, 170), done: false },
    ];
    this.me = this.runners[1];
    this.state = 'count'; this.t = 0; this.cdIdx = -1;
    this.order = []; this.flag = 0; this.cam = 0; this.btnPulse = 0;
    say('跑步比赛！一直点屏幕，跑得更快！');
  },
  sx(wx) { return wx - this.cam + 140; },
  update(dt) {
    this.t += dt; this.btnPulse = Math.max(0, this.btnPulse - dt * 4);
    if (this.state === 'count') {
      const idx = Math.floor((this.t - 2.2) / 0.9);
      if (idx > this.cdIdx && idx >= 0) {
        this.cdIdx = idx;
        if (idx < 3) { say(NUM_ZH[3 - idx]); sfx.beep(); }
        else { say('出发！'); sfx.go(); this.state = 'go'; }
      }
      return;
    }
    this.runners.forEach((r, i) => {
      if (r.me) {
        if (this.state === 'go') r.v += (40 - r.v) * 1.2 * dt; else r.v *= 0.97;
      } else {
        const target = r.done ? 60 : r.base + Math.sin(this.t * 1.3 + i) * 20;
        r.v += (target - r.v) * 2 * dt;
      }
      r.x += r.v * dt;
      if (!r.done && r.x >= this.len) { r.done = true; this.order.push(r); }
    });
    const me = this.me;
    while (this.flag < 5 && me.x >= (this.flag + 1) * 500) { this.flag++; say(NUM_ZH[this.flag]); tone(500 + this.flag * 80, 0.1, 'square', 0.04); }
    if (this.state === 'go' && me.done) {
      this.state = 'done';
      const rank = this.order.indexOf(me) + 1;
      say('到终点了！你是第' + NUM_ZH[rank] + '名！');
      burst(this.sx(me.x), LANES[me.lane] - 40, ['#ffd23f', '#e8322b', '#fff', '#4f9a3a'], 30);
      later(2.2, () => done({ title: rank === 1 ? '第一名！太棒了！' : '跑完啦！真厉害！', stars: 4 - rank }));
    }
    this.cam = Math.max(0, me.x - 240);
  },
  draw() {
    sky();
    cloud(800 - (this.cam * 0.05) % 1200, 90, 0.9); cloud(300 - (this.cam * 0.05) % 1200 + 1200, 70, 0.7);
    hills(this.cam * 0.2, '#9ccc6a', 250, 25);
    // stands with flags
    ctx.fillStyle = '#7cbf4a'; ctx.fillRect(0, 260, W, 50);
    const off = (this.cam * 0.6) % 120;
    for (let x = -off; x < W; x += 120) { ctx.fillStyle = x % 240 < 120 ? '#e8322b' : '#ffd23f'; ctx.fillRect(x, 268, 60, 10); }
    // track
    ctx.fillStyle = '#c8553d'; ctx.fillRect(0, 300, W, 165);
    ctx.fillStyle = '#fff'; [357, 412].forEach(y => ctx.fillRect(0, y, W, 4));
    ctx.fillStyle = '#7cbf4a'; ctx.fillRect(0, 465, W, 75);
    ctx.fillStyle = '#6fb041';
    for (let x = -(this.cam % 60); x < W; x += 60) ctx.fillRect(x, 480, 30, 8);
    // start line
    const sl = this.sx(0); if (sl > -20 && sl < W) { ctx.fillStyle = '#fff'; ctx.fillRect(sl, 300, 6, 165); }
    // number flags
    for (let i = 1; i <= 5; i++) {
      const x = this.sx(i * 500);
      if (x < -80 || x > W + 80) continue;
      ctx.fillStyle = '#6b4a2b'; ctx.fillRect(x, 200, 6, 100);
      ctx.fillStyle = i <= this.flag ? '#ffd23f' : '#fff'; ctx.fillRect(x + 6, 200, 64, 48);
      ctx.strokeStyle = '#2b1d14'; ctx.lineWidth = 3; ctx.strokeRect(x + 6, 200, 64, 48);
      text(String(i), x + 38, 226, 38, '#e8322b');
    }
    // finish line
    const fx = this.sx(this.len);
    if (fx > -40 && fx < W + 40) {
      for (let yy = 300; yy < 465; yy += 15) for (let k = 0; k < 2; k++) {
        ctx.fillStyle = ((yy / 15) + k) % 2 < 1 ? '#fff' : '#222'; ctx.fillRect(fx + k * 15, yy, 15, 15);
      }
      ctx.fillStyle = '#6b4a2b'; ctx.fillRect(fx - 4, 150, 8, 150); ctx.fillRect(fx + 30, 150, 8, 150);
      ctx.fillStyle = '#e8322b'; ctx.fillRect(fx - 4, 150, 42, 36);
      text('终点', fx + 17, 168, 22, '#fff', 'center', null);
    }
    this.runners.forEach(r => {
      const x = this.sx(r.x), y = LANES[r.lane];
      const fr = this.state === 'count' ? 0 : Math.floor(r.x / 28);
      drawSoldier(r.kind, x, y + (fr % 2 ? -3 : 0), 4, fr, 1);
      if (r.me) {
        ctx.fillStyle = '#ffd23f'; ctx.strokeStyle = '#2b1d14'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(x - 12, y - 96); ctx.lineTo(x + 12, y - 96); ctx.lineTo(x, y - 82); ctx.closePath(); ctx.fill(); ctx.stroke();
      }
    });
    // progress bar
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; rr(260, 30, 440, 28, 14); ctx.fill();
    ctx.fillStyle = '#ffd23f'; rr(264, 34, Math.max(20, 432 * clamp(this.me.x / this.len, 0, 1)), 20, 10); ctx.fill();
    if (this.state === 'count' && this.cdIdx >= 0 && this.cdIdx < 3) text(String(3 - this.cdIdx), W / 2, 180, 140, '#ffd23f');
    if (this.state === 'go') {
      const s = 1 + this.btnPulse * 0.25;
      ctx.save(); ctx.translate(840, 450); ctx.scale(s, s);
      ctx.fillStyle = '#e8322b'; ctx.beginPath(); ctx.arc(0, 0, 70, 0, Math.PI * 2); ctx.fill();
      ctx.lineWidth = 5; ctx.strokeStyle = '#2b1d14'; ctx.stroke();
      text('快跑!', 0, 2, 36);
      ctx.restore();
    }
  },
  auto() { return this.state === 'go' ? { x: 840, y: 440 } : null; },
  tap() {
    if (this.state !== 'go') return;
    this.me.v = Math.min(330, this.me.v + 60);
    this.btnPulse = 1; sfx.step();
  },
});
})();
