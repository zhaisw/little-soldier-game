'use strict';
// 作战任务: rescue a teammate. swim -> climb by numbers -> search numbered bushes
// (cartoon enemies pop out, tap them and they turn into stars) -> helicopter home.

function helicopter(x, y, t) {
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = '#4f6b3a';
  ctx.beginPath(); ctx.ellipse(0, 0, 90, 42, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(60, -14, 120, 20);
  ctx.fillRect(168, -40, 14, 40);
  ctx.fillStyle = '#9fd8ff'; ctx.beginPath(); ctx.ellipse(-45, -8, 32, 22, 0, 0, Math.PI * 2); ctx.fill();
  starShape(20, 0, 16, '#e8322b', null);
  ctx.fillStyle = '#333'; ctx.fillRect(-4, -60, 8, 20);
  const r = Math.abs(Math.cos(t * 30)) * 130;
  ctx.fillRect(-r, -62, r * 2, 6);
  ctx.fillRect(-60, 42, 120, 6); ctx.fillRect(-40, 34, 6, 10); ctx.fillRect(34, 34, 6, 10);
  ctx.restore();
}

scenes.mission = {
  enter() {
    this.t = 0; this.mistakes = 0; this.stage = 'brief'; this.lock = true;
    say('紧急任务！一位战友在山上等我们去救他！先游过小河！');
    later(4, () => this.startSwim());
  },
  // ---------- swim ----------
  startSwim() {
    this.stage = 'swim'; this.x = 110; this.v = 0; this.lock = false; this.fish = Array.from({ length: 4 }, () => ({ x: rand(150, 800), y: rand(400, 510), d: Math.random() < 0.5 ? 1 : -1 }));
    say('点屏幕划水，游到对岸！');
  },
  // ---------- climb ----------
  startClimb() {
    this.stage = 'climb'; this.level = 0; this.lock = false;
    this.rows = Array.from({ length: 6 }, (_, i) => {
      const n = i + 1;
      let other = randi(1, 9); while (other === n) other = randi(1, 9);
      const leftIsRight = Math.random() < 0.5;
      return { y: 455 - i * 66, holds: [{ x: 400, n: leftIsRight ? n : other }, { x: 560, n: leftIsRight ? other : n }] };
    });
    this.cx = 480; this.cy = 520; this.tx = 480; this.ty = 520;
    say('爬悬崖！按顺序找数字，先找一！');
  },
  // ---------- search ----------
  startSearch() {
    this.stage = 'search'; this.lock = false;
    this.bushes = Array.from({ length: 6 }, (_, i) => ({ n: i + 1, x: 110 + i * 148, y: 400 + (i % 2) * 40, open: null, shake: 0 }));
    const order = shuffle([1, 2, 3, 4, 5, 6]);
    this.plan = [{ n: order[0], who: 'enemy' }, { n: order[1], who: 'enemy' }, { n: order[2], who: 'mate' }];
    this.step = 0; this.enemy = null;
    say('到山顶了！小心，敌人藏在草丛里！');
    this.lock = true;
    later(3, () => this.prompt());
  },
  prompt() {
    const p = this.plan[this.step];
    this.lock = false;
    say(this.step === 2 ? '听！战友在' + NUM_ZH[p.n] + '号草丛喊救命！' : '去' + NUM_ZH[p.n] + '号草丛看看！');
  },
  startFly() {
    this.stage = 'fly'; this.heliY = -100; this.flyT = 0; this.lock = true;
    say('直升机来接我们了！');
    later(5.5, () => showResult('救援成功！你是英雄！', this.mistakes <= 2 ? 3 : this.mistakes <= 5 ? 2 : 1, 'mission'));
  },

  update(dt) {
    this.t += dt;
    if (this.stage === 'swim') {
      this.v += (0 - this.v) * 1.5 * dt;
      this.x = Math.min(880, this.x + this.v * dt);
      this.fish.forEach(f => { f.x += f.d * 40 * dt; if (f.x < 140 || f.x > 820) f.d *= -1; });
      if (this.x >= 830 && !this.lock) {
        this.lock = true; sfx.win();
        say('游过来了！真勇敢！');
        later(2.5, () => this.startClimb());
      }
    } else if (this.stage === 'climb') {
      this.cx += (this.tx - this.cx) * Math.min(1, dt * 8);
      this.cy += (this.ty - this.cy) * Math.min(1, dt * 8);
    } else if (this.stage === 'search') {
      this.bushes.forEach(b => b.shake = Math.max(0, b.shake - dt * 3));
      if (this.enemy) this.enemy.x += Math.sin(this.t * 3) * 60 * dt;
    } else if (this.stage === 'fly') {
      this.flyT += dt;
      if (this.flyT < 2) this.heliY = -100 + (230 - -100) * Math.min(1, this.flyT / 1.8);
      else if (this.flyT > 3) this.heliY = 230 - (this.flyT - 3) * 160;
    }
  },

  draw() {
    if (this.stage === 'brief' || this.stage === 'swim') this.drawSwim();
    else if (this.stage === 'climb') this.drawClimb();
    else this.drawSearch();
  },
  drawSwim() {
    sky('#7ec8f5', '#cdeeff');
    hills(0, '#5f9438', 300, 20);
    ctx.fillStyle = '#7cbf4a'; ctx.fillRect(0, 300, 130, 240); ctx.fillRect(840, 300, 120, 240);
    ctx.fillStyle = '#3d8fd6'; ctx.fillRect(130, 330, 710, 210);
    ctx.fillStyle = '#5aa8ea';
    for (let x = 130; x < 840; x += 40) ctx.fillRect(x + (Math.sin(this.t * 2 + x) * 6), 340 + (x % 80 === 0 ? 0 : 10), 22, 4);
    if (this.fish) this.fish.forEach(f => { ctx.save(); ctx.translate(f.x, f.y); ctx.scale(-f.d, 1); emoji('🐟', 0, 0, 40); ctx.restore(); });
    const x = this.x || 110;
    const inWater = x > 130 && x < 840;
    const y = inWater ? 372 + Math.sin(this.t * 6) * 4 : 310;
    drawSoldier('me', x, y, 4, Math.floor(x / 25), 1);
    if (inWater) {
      ctx.fillStyle = 'rgba(61,143,214,0.85)'; ctx.fillRect(x - 40, 340, 80, 40);
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(x, 345, 34, 8, 0, 0, Math.PI * 2); ctx.stroke();
    }
    // goal flag on far bank
    ctx.fillStyle = '#6b4a2b'; ctx.fillRect(900, 200, 6, 100);
    ctx.fillStyle = '#e8322b'; ctx.fillRect(906, 200, 40, 28);
    if (this.stage === 'swim') {
      ctx.fillStyle = 'rgba(0,0,0,0.3)'; rr(260, 30, 440, 28, 14); ctx.fill();
      ctx.fillStyle = '#ffd23f'; rr(264, 34, Math.max(20, 432 * clamp((x - 110) / 720, 0, 1)), 20, 10); ctx.fill();
      text('点屏幕划水', W / 2, 100, 34, '#fff');
    }
  },
  drawClimb() {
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
  drawSearch() {
    sky('#9fd8ff', '#e0f4ff');
    hills(50, '#6fa84a', 280, 30);
    ctx.fillStyle = '#5f9438'; ctx.fillRect(0, 300, W, H - 300);
    for (let i = 0; i < 6; i++) { ctx.fillStyle = '#3f7a2a'; ctx.beginPath(); ctx.arc(60 + i * 170, 290, 50, Math.PI, 0); ctx.fill(); }
    if (this.stage === 'fly') {
      helicopter(W / 2, this.heliY, this.t);
      if (this.flyT < 2.4) {
        drawSoldier('me', W / 2 - 60, 470, 4, 0, 1); drawSoldier('mate', W / 2 + 60, 470, 4, 0, -1);
      }
      return;
    }
    this.bushes.forEach(b => {
      const sx = Math.sin(this.t * 40) * 6 * b.shake;
      if (b.open === 'mate') { drawSoldier('mate', b.x, b.y, 4, 0, 1); text('❤', b.x, b.y - 90, 30, '#e8322b', 'center', null); }
      ctx.fillStyle = '#2f6b22';
      [[-40, 0, 40], [0, -20, 48], [40, 0, 40]].forEach(([dx, dy, r]) => { ctx.beginPath(); ctx.arc(b.x + dx + sx, b.y + dy - 10, r, 0, Math.PI * 2); ctx.fill(); });
      ctx.fillStyle = '#3f8a2e';
      [[-30, -10, 24], [20, -36, 22]].forEach(([dx, dy, r]) => { ctx.beginPath(); ctx.arc(b.x + dx + sx, b.y + dy - 10, r, 0, Math.PI * 2); ctx.fill(); });
      ctx.fillStyle = '#f7e6b5'; rr(b.x - 22, b.y + 18, 44, 36, 8); ctx.fill();
      ctx.strokeStyle = '#2b1d14'; ctx.lineWidth = 3; ctx.stroke();
      text(String(b.n), b.x, b.y + 37, 28, '#e8322b', 'center', null);
      if (b.open === 'empty') text('?', b.x, b.y - 80, 34, '#fff');
    });
    if (this.enemy) {
      const e = this.enemy;
      drawSoldier('enemy', e.x, e.y, 4, Math.floor(this.t * 4), 1);
      ctx.strokeStyle = '#e8322b'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(e.x, e.y - 40, 40 + Math.sin(this.t * 8) * 4, 0, Math.PI * 2); ctx.stroke();
    }
    drawSoldier('me', 480, 530, 4, 0, 1);
    if (this.plan && this.step < 3) {
      ctx.fillStyle = '#f7e6b5'; rr(W / 2 - 110, 14, 220, 80, 18); ctx.fill();
      ctx.lineWidth = 4; ctx.strokeStyle = '#2b1d14'; ctx.stroke();
      text(this.enemy ? '打敌人!' : this.plan[this.step].n + ' 号', W / 2, 55, 40, '#e8322b', 'center', null);
    }
  },

  tap(x, y) {
    if (this.lock) return;
    if (this.stage === 'swim') {
      this.v = Math.min(260, this.v + 55); tone(300, 0.08, 'sine', 0.06, 150);
      burst(this.x - 30, 360, ['#fff', '#9fd8ff'], 5, 120);
      return;
    }
    if (this.stage === 'climb') {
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
        later(2, () => this.startSearch());
      } else say(NUM_ZH[this.level] + '！');
      return;
    }
    if (this.stage === 'search') {
      if (this.enemy) {
        const e = this.enemy;
        sfx.shot();
        if (Math.hypot(e.x - x, e.y - 40 - y) < 70) {
          this.enemy = null; sfx.pop();
          burst(e.x, e.y - 40, ['#ffd23f', '#fff'], 24); starBurst(e.x, e.y - 40);
          say(['敌人投降了！', '变成星星啦！'][this.step % 2]);
          this.step++; this.lock = true;
          later(2, () => this.prompt());
        }
        return;
      }
      const b = this.bushes.find(b => Math.abs(b.x - x) < 70 && y > b.y - 80 && y < b.y + 60);
      if (!b) return;
      b.shake = 1; sfx.tap();
      const p = this.plan[this.step];
      if (b.n !== p.n) {
        this.mistakes++;
        say('这是' + NUM_ZH[b.n] + '号，去' + NUM_ZH[p.n] + '号看看');
        return;
      }
      if (p.who === 'enemy') {
        this.enemy = { x: b.x, y: b.y - 40 };
        say('有敌人！快点他！');
      } else {
        b.open = 'mate'; this.lock = true; sfx.win();
        burst(b.x, b.y - 50, ['#ff7aa8', '#ffd23f', '#fff'], 30);
        say('找到战友了！谢谢你救了我！');
        this.step++;
        later(3, () => this.startFly());
      }
    }
  },
};
