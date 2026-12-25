'use strict';
// 跳高：跑到黄色区域时点一下起跳，高度 1 到 5。
(() => {
defActivity({ id: 'jump', name: '跳高训练', icon: 'act.jump', zone: 'field', order: 2, roof: '#c76b2a' });

const GROUND = 440, BAR_X = 600, ZONE_A = 380, ZONE_B = 515;
defScene('jump', {
  enter() {
    this.level = 1; this.fails = 0; this.reset(true);
  },
  barH() { return 40 + this.level * 22; },
  reset(first) {
    this.x = 90; this.y = GROUND; this.state = 'ready'; this.t = 0; this.barDrop = 0; this.walk = 0;
    if (first) say('跳高训练！跑到黄色的地方，就点一下！');
    else say('高度' + NUM_ZH[this.level] + '，准备！');
    later(first ? 3.2 : 1.6, () => { this.state = 'run'; });
  },
  startJump(good) {
    this.state = 'jump'; this.t = 0; this.good = good;
    this.jx0 = this.x; this.jx1 = 740;
    this.peak = good ? this.barH() + 50 : this.barH() * 0.45;
    sfx.jump();
  },
  update(dt) {
    this.t += dt;
    if (this.state === 'run') {
      this.x += 185 * dt; this.walk += 185 * dt;
      if (this.x > ZONE_B) {
        this.state = 'stop'; sfx.wrong();
        say('要在黄色的地方点哦！再来一次！');
        later(2, () => this.reset(false));
      }
    } else if (this.state === 'jump') {
      const T = 0.9, p = Math.min(1, this.t / T);
      this.x = this.jx0 + (this.jx1 - this.jx0) * p;
      this.y = GROUND - 4 * this.peak * p * (1 - p) - (p > 0.75 ? 0 : 0);
      if (!this.good && this.x > BAR_X - 20 && this.barDrop === 0) { this.barDrop = 0.01; tone(150, 0.3, 'triangle', 0.08); }
      if (p >= 1) {
        this.y = GROUND - 26; this.state = 'land';
        if (this.good) {
          say(this.level === 5 ? '最高的也跳过去了！' : '跳过去了！真棒！');
          sfx.pop(); burst(this.x, this.y - 40, ['#ffd23f', '#fff', '#e8322b'], 24); starBurst(this.x, this.y - 60);
          later(2, () => {
            if (this.level >= 5) {
              const stars = this.fails <= 2 ? 3 : this.fails <= 5 ? 2 : 1;
              done({ title: '跳高完成！', stars });
            } else { this.level++; this.reset(false); }
          });
        } else {
          this.fails++;
          say('哎呀，碰到杆子了！再试一次！');
          later(2.2, () => this.reset(false));
        }
      }
    } else if (this.state === 'stop' || this.state === 'ready') {
      // idle
    }
    if (this.barDrop > 0) this.barDrop = Math.min(1, this.barDrop + dt * 3);
  },
  draw() {
    sky('#9fdcff', '#e6f6ff');
    cloud(200, 90, 0.8); cloud(700, 60, 0.6);
    hills(0, '#a6d672', 330, 20);
    ctx.fillStyle = '#7cbf4a'; ctx.fillRect(0, 360, W, H - 360);
    ctx.fillStyle = '#c8553d'; ctx.fillRect(0, GROUND - 6, 620, 30);
    // yellow take-off zone
    const inZone = this.state === 'run' && this.x >= ZONE_A && this.x <= ZONE_B;
    const flash = inZone ? (Math.sin(this.t * 20) > 0 ? 1 : 0.6) : 0.7;
    ctx.fillStyle = `rgba(255,210,63,${flash})`; ctx.fillRect(ZONE_A, GROUND - 6, ZONE_B - ZONE_A, 30);
    ctx.strokeStyle = '#b8860b'; ctx.lineWidth = 3; ctx.strokeRect(ZONE_A, GROUND - 6, ZONE_B - ZONE_A, 30);
    // mat
    ctx.fillStyle = '#3d7ad6'; rr(640, GROUND - 30, 200, 42, 10); ctx.fill();
    ctx.fillStyle = '#5d95e8'; ctx.fillRect(650, GROUND - 26, 180, 10);
    // posts with number marks
    const postsX = [BAR_X - 20, BAR_X + 20];
    postsX.forEach((px, i) => {
      ctx.fillStyle = '#ddd'; ctx.fillRect(px - 4, GROUND - 170, 8, 170);
      ctx.strokeStyle = '#2b1d14'; ctx.lineWidth = 2; ctx.strokeRect(px - 4, GROUND - 170, 8, 170);
      if (i === 1) for (let l = 1; l <= 5; l++) {
        const yy = GROUND - (40 + l * 22);
        ctx.fillStyle = '#2b1d14'; ctx.fillRect(px + 4, yy - 1, 8, 3);
        text(String(l), px + 26, yy, 18, l === this.level ? '#ffd23f' : '#fff');
      }
    });
    const bh = this.barH() * (1 - this.barDrop);
    ctx.strokeStyle = '#e8322b'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(postsX[0] - 6, GROUND - bh); ctx.lineTo(postsX[1] + 6, GROUND - bh); ctx.stroke();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 8; ctx.setLineDash([8, 8]);
    ctx.beginPath(); ctx.moveTo(postsX[0] - 6, GROUND - bh); ctx.lineTo(postsX[1] + 6, GROUND - bh); ctx.stroke();
    ctx.setLineDash([]);
    // soldier
    const fr = this.state === 'run' ? Math.floor(this.walk / 24) : (this.state === 'jump' ? 1 : 0);
    drawSoldier('me', this.x, this.y, 4, fr, 1);
    if (inZone) {
      const s = 1 + Math.sin(this.t * 16) * 0.1;
      ctx.save(); ctx.translate(this.x, GROUND - 130); ctx.scale(s, s);
      text('点!', 0, 0, 60, '#ffd23f'); ctx.restore();
    }
    text('高度 ' + this.level, W / 2, 50, 40, '#fff');
    for (let i = 0; i < 5; i++) starShape(W / 2 - 80 + i * 40, 95, 14, i < this.level - (this.state === 'land' && this.good ? 0 : 1) ? '#ffd23f' : '#ccc', '#2b1d14');
  },
  auto() { return this.state === 'run' && this.x > ZONE_A + 20 && this.x < ZONE_B - 30 ? { x: 480, y: 300 } : null; },
  tap() {
    if (this.state !== 'run') return;
    if (this.x >= ZONE_A && this.x <= ZONE_B) this.startJump(true);
    else this.startJump(false);
  },
});
})();
