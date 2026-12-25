'use strict';
// 小队拉练：跟着“一二一”点屏幕，遇水坑和木头点一下全队跳，捡 5 面旗，终点敬礼。
// 由紧急集合 go('march', {card, gear, mistakes}) 进来；穿装备的小兵 squadSoldier 在 assembly.js。
(() => {
defIcon('march.flag', [
  'TRRRRRRRRR....',
  'TRRYRRRRRRRR..',
  'TRYYYRRRRRRRRR',
  'TRRYRRRRRRRR..',
  'TRRRRRRRRR....',
  'T.............',
  'T.............',
  'T.............',
  'T.............',
  'T.............',
]);
defIcon('march.step', [
  '...SSS........',
  '..SSSSS.......',
  '..SSSSS..SSS..',
  '..SSSSS.SSSSS.',
  '...SSS..SSSSS.',
  '...SSS..SSSSS.',
  '...SSS...SSS..',
  '.........SSS..',
  '.........SSS..',
], { S: '#ffffff' });

const GROUND = 430;
const MATES = [0, 1, 2, 3].map(i => 110 + i * 105);   // 最后一个（最右）是领头的小朋友
const LEAD = MATES[3];
const BUTTON = { x: 850, y: 390, r: 72 };
const THEMES = {
  rain: { sky: ['#7f8fa3', '#c3d0da'], far: '#7f9a86', near: '#5f8a5a', ground: '#8a7a5a', top: '#6f9a48', tree: 'round', line: '下雨路滑，出发！' },
  night: { sky: ['#0f1738', '#33467a'], far: '#1f2f4f', near: '#1b3a35', ground: '#4a4438', top: '#2f5238', tree: 'pine', line: '打开手电，出发！' },
  snow: { sky: ['#a9cbe0', '#eef6fb'], far: '#c4d8e8', near: '#e4eef5', ground: '#cdd9e4', top: '#ffffff', tree: 'pine', line: '踩着雪地，出发！' },
  rescue: { sky: ['#8fd3ff', '#d8f1ff'], far: '#6f9a58', near: '#3f7a32', ground: '#a8794a', top: '#7cbf4a', tree: 'round', line: '穿过树林，出发！' },
};
const DEFAULT_GEAR = ['helmet', 'canteen', 'backpack', 'boot', 'glove'];

// 天空、远景、近景、地面各画一次到离屏画布，之后只平移
function layers(th, id) {
  const make = (h, fn) => { const c = document.createElement('canvas'); c.width = W; c.height = h; fn(c.getContext('2d')); return c; };
  const tree = (g, x, y, s, color) => {
    g.fillStyle = '#5a3a1c'; g.fillRect(x - 5 * s, y - 30 * s, 10 * s, 30 * s);
    g.fillStyle = color;
    if (th.tree === 'pine') for (let i = 0; i < 3; i++) {
      g.beginPath(); g.moveTo(x, y - (110 - i * 24) * s); g.lineTo(x - (24 + i * 9) * s, y - (62 - i * 22) * s); g.lineTo(x + (24 + i * 9) * s, y - (62 - i * 22) * s); g.fill();
    } else [[0, -62, 34], [-22, -46, 24], [22, -46, 24]].forEach(([dx, dy, r]) => { g.beginPath(); g.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2); g.fill(); });
  };
  const sky = make(H, g => {
    const gr = g.createLinearGradient(0, 0, 0, 380); gr.addColorStop(0, th.sky[0]); gr.addColorStop(1, th.sky[1]);
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
  });
  // 远山：周期是整屏宽，左右能接上
  const far = make(H, g => {
    g.fillStyle = th.far; g.beginPath(); g.moveTo(0, H);
    for (let x = 0; x <= W; x += 8) g.lineTo(x, 280 - Math.sin(x / W * Math.PI * 4) * 40 - Math.sin(x / W * Math.PI * 10) * 14);
    g.lineTo(W, H); g.fill();
  });
  const near = make(H, g => {
    g.fillStyle = th.near; g.fillRect(0, 330, W, 60);
    const n = id === 'rescue' ? 14 : 8;
    for (let i = 0; i < n; i++) tree(g, 50 + i * (W - 100) / (n - 1), 345 + (i % 3) * 8, i % 2 ? 1.2 : 0.9, th.near);
  });
  const ground = make(H, g => {
    g.fillStyle = th.top; g.fillRect(0, 372, W, H - 372);
    g.fillStyle = th.ground; g.fillRect(0, 400, W, 80);
    for (let i = 0; i < 90; i++) { g.fillStyle = i % 2 ? 'rgba(0,0,0,0.15)' : 'rgba(255,255,255,0.2)'; g.fillRect((i * 137) % (W - 8), 402 + (i * 31) % 72, 8, 4); }
    for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect((i * 211) % (W - 12), 490 + (i * 17) % 44, 12, 8); }
  });
  return { sky, far, near, ground };
}

defScene('march', {
  enter(opts) {
    opts = opts || {};
    const lv = level();
    this.lv = lv;
    this.cardId = THEMES[opts.card] ? opts.card : pickFresh('march.card', Object.keys(THEMES));
    this.th = THEMES[this.cardId];
    this.gear = Array.isArray(opts.gear) ? opts.gear : DEFAULT_GEAR;
    this.mistakes = Number(opts.mistakes) || 0;
    this.bg = layers(this.th, this.cardId);
    this.period = [0.8, 0.75, 0.7, 0.65, 0.6][lv - 1];
    this.len = 4200;
    // 3 到 4 个障碍，旗子插在障碍之间
    const n = lv >= 3 ? 4 : 3;
    this.obstacles = Array.from({ length: n }, (_, i) => ({
      x: 700 + i * (3300 / n) + rand(0, 200), type: Math.random() < 0.5 ? 'puddle' : 'log', state: 'wait', said: false,
    }));
    this.flags = Array.from({ length: 5 }, (_, i) => ({ x: 420 + i * 760 + rand(-60, 60), got: false, p: 0 }));
    this.dist = 0; this.v = 0; this.t = 0; this.state = 'ready'; this.clock = 0; this.beatNo = 0;
    this.lastTap = -9; this.tappedBeat = -1; this.streak = 0; this.jump = -1; this.count = 0; this.hop = 0; this.notes = [];
    say(this.th.line, { then: () => say('跟着一二一，点屏幕！', { then: () => { this.state = 'run'; } }) });
  },
  // 离最近拍子的秒数（负数表示还没到）
  offBeat() { const p = this.clock / this.period, n = Math.round(p); return { n, d: (p - n) * this.period }; },
  ahead() { return this.obstacles.find(o => o.state === 'wait'); },
  // 障碍在领头小兵前面多远
  gap(o) { return o.x - this.dist; },
  update(dt) {
    this.t += dt; this.hop = Math.max(0, this.hop - dt * 4);
    this.notes.forEach(n => { n.y -= 90 * dt; n.life -= dt; });
    this.notes = this.notes.filter(n => n.life > 0);
    this.flags.forEach(f => { if (f.got) f.p = Math.min(1, f.p + dt * 2); });
    if (this.jump >= 0) { this.jump += dt; if (this.jump > 0.9) this.jump = -1; }
    if (this.state === 'run') this.run(dt);
    else if (this.state === 'finish' && idle() > 4) this.salute();
  },
  run(dt) {
    const prev = Math.floor(this.clock / this.period);
    this.clock += dt;
    const now = Math.floor(this.clock / this.period);
    if (now !== prev) {   // 打拍子：一、二、一……
      this.beatNo = now;
      tone(now % 2 ? 165 : 220, 0.12, 'triangle', 0.09);
      tone(now % 2 ? 330 : 440, 0.06, 'square', 0.025);
    }
    const o = this.ahead();
    const stepping = this.clock - this.lastTap < this.period * 1.8;
    let target = stepping ? 190 : 80;
    if (o) {
      const gap = this.gap(o);
      if (gap < 240 && !o.said) { o.said = true; say(o.type === 'puddle' ? '有水坑！点一下跳！' : '有木头！点一下跳！'); }
      // 1、2 级停在障碍前面等；3 级起没跳就踩过去
      if (this.lv <= 2 && gap < 80) {
        target = 0; this.v = 0;
        if (idle() > 6) say('点一下，跳过去！');
      } else if (this.lv > 2 && gap < 0) {
        o.state = 'missed'; this.mistakes += 0.5; this.v = 40;
        burst(LEAD, GROUND, o.type === 'puddle' ? ['#8fd3ff', '#3d7ad6'] : ['#a8703a', '#f7e6b5'], 22);
        sfx.wrong(); say(o.type === 'puddle' ? '哗啦！踩到水啦' : '哎呀，绊了一下');
      }
    }
    if (this.jump >= 0) target = 230;
    this.v += (target - this.v) * Math.min(1, 4 * dt);
    this.dist = Math.min(this.len, this.dist + this.v * dt);
    this.flags.forEach(f => { if (!f.got && this.dist >= f.x) this.grab(f); });
    if (this.dist >= this.len) {
      this.state = 'finish'; this.v = 0;
      say('到终点啦！敬礼！');
      burst(LEAD, 260, ['#ffd23f', '#e8322b', '#fff', '#4f9a3a'], 30);
    }
  },
  grab(f) {
    f.got = true; f.fromX = LEAD + f.x - this.dist; this.count++;
    say(NUM_ZH[this.count] + '面旗！', { queue: true });
    tone(523 + this.count * 90, 0.15, 'square', 0.05);
  },
  salute() {
    if (this.state !== 'finish') return;
    this.state = 'salute'; sfx.go();
    say('敬礼！你们真棒！', { then: () => later(0.6, () => done({
      title: '拉练完成！', stars: this.mistakes <= 1 ? 3 : this.mistakes <= 4 ? 2 : 1,
    })) });
  },
  tap(x, y) {
    if (this.state === 'finish') { this.salute(); return; }
    if (this.state !== 'run') return;
    // 点旗子直接收下
    const f = this.flags.find(f => !f.got && Math.hypot(LEAD + f.x - this.dist - x, 300 - y) < 60);
    if (f) { this.grab(f); return; }
    const o = this.ahead();
    if (o && this.gap(o) < 190 && this.jump < 0) {
      o.state = 'jumped'; this.jump = 0; this.lastTap = this.clock; sfx.jump(); return;
    }
    const b = this.offBeat();
    this.lastTap = this.clock; this.hop = 1;
    if (Math.abs(b.d) < this.period * 0.3 && b.n !== this.tappedBeat) {
      this.tappedBeat = b.n; this.streak++;
      this.notes.push({ x: LEAD + rand(-200, 30), y: 240, life: 0.9 });
      tone(880 + (b.n % 2) * 220, 0.08, 'square', 0.04);
      if (this.streak === 8) { this.streak = 0; say('步子真整齐！'); burst(BUTTON.x, BUTTON.y, ['#ffd23f', '#fff'], 14); }
    } else { this.streak = 0; sfx.step(); }
  },
  auto() {
    if (this.state === 'finish') return { x: BUTTON.x, y: BUTTON.y };
    if (this.state !== 'run') return null;
    const o = this.ahead();
    if (o && this.gap(o) < 160 && this.jump < 0) return { x: 480, y: 200 };
    const b = this.offBeat();
    return Math.abs(b.d) < this.period * 0.25 && b.n !== this.tappedBeat ? { x: BUTTON.x, y: BUTTON.y } : null;
  },
  sig() { return this.cardId + ':' + this.obstacles.map(o => o.type[0] + Math.round(o.x / 100)).join(','); },
  strip(c, k) {
    const off = Math.round((this.dist * k) % W);
    ctx.drawImage(c, -off, 0); ctx.drawImage(c, W - off, 0);
  },
  draw() {
    const id = this.cardId, t = this.t;
    ctx.drawImage(this.bg.sky, 0, 0);
    if (id === 'night') {
      icon('gear.moon', 760, 130, 90);
      for (let i = 0; i < 24; i++) starShape((i * 173) % W, 20 + (i * 67) % 190, 3 + Math.sin(t * 3 + i) * 1.5, '#fff', null);
    } else {
      cloud(900 - (t * 14) % 1100, 90, 0.8); cloud(900 - (t * 9 + 500) % 1100, 160, 0.55);
    }
    this.strip(this.bg.far, 0.15);
    // 林子里飞过的小鸟
    if (id === 'rescue') {
      const bx = W - (t * 90) % (W + 200), flap = Math.sin(t * 14) * 8;
      ctx.strokeStyle = '#2b1d14'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(bx - 14, 150 - flap); ctx.lineTo(bx, 150); ctx.lineTo(bx + 14, 150 - flap); ctx.stroke();
    }
    this.strip(this.bg.near, 0.45);
    this.strip(this.bg.ground, 1);
    // 终点门
    const gx = LEAD + 80 + this.len - this.dist;
    if (gx < W + 80) {
      ctx.fillStyle = '#6b4a2b'; ctx.fillRect(gx - 8, 190, 16, 240); ctx.fillRect(gx + 100, 190, 16, 240);
      ctx.fillStyle = '#e8322b'; ctx.fillRect(gx - 8, 190, 124, 52);
      starShape(gx + 54, 216, 20);
      chinaFlag(gx + 112, 130, 66, t * 5);
    }
    this.obstacles.forEach(o => {
      // 障碍画在领头小兵脚前一点
      const x = LEAD + 40 + o.x - this.dist;
      if (x < -80 || x > W + 80) return;
      if (o.type === 'puddle') {
        ctx.fillStyle = '#2b1d14'; ctx.beginPath(); ctx.ellipse(x, GROUND + 4, 56, 17, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#4f9ae0'; ctx.beginPath(); ctx.ellipse(x, GROUND + 4, 51, 13, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#cfeaff'; ctx.fillRect(x - 24 + Math.sin(t * 4) * 6, GROUND, 26, 4);
      } else {
        ctx.fillStyle = '#2b1d14'; rr(x - 40, GROUND - 32, 80, 42, 18); ctx.fill();
        ctx.fillStyle = '#a8703a'; rr(x - 36, GROUND - 28, 72, 34, 15); ctx.fill();
        ctx.fillStyle = '#e0b878'; ctx.beginPath(); ctx.ellipse(x - 22, GROUND - 11, 12, 15, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#6b4a2b'; ctx.fillRect(x, GROUND - 20, 28, 4); ctx.fillRect(x - 4, GROUND - 6, 20, 4);
      }
    });
    this.flags.forEach(f => {
      if (f.got) return;
      const x = LEAD + f.x - this.dist;
      if (x > -60 && x < W + 60) icon('march.flag', x + 10, 300 + Math.sin(t * 4 + f.x) * 6, 80);
    });
    // 小队
    const running = this.state === 'run' && this.v > 5;
    MATES.forEach((x, i) => {
      // 跳的时候从领头往后依次起跳
      const jt = this.jump - (3 - i) * 0.07;
      const up = this.jump >= 0 && jt > 0 ? Math.max(0, Math.sin(Math.min(1, jt / 0.65) * Math.PI)) * 90 : 0;
      const frame = running ? Math.floor(this.dist / 30) : 0;
      const y = GROUND - up - (running && frame % 2 ? 4 : 0);
      squadSoldier(this.gear, x, y, 6, { mate: i < 3, frame, salute: this.state === 'salute' });
      if (id === 'night' && this.gear.includes('flashlight') && i === 3 && this.state === 'run') {
        ctx.fillStyle = 'rgba(255,240,160,0.22)';
        ctx.beginPath(); ctx.moveTo(x + 40, y - 46); ctx.lineTo(x + 300, y - 100); ctx.lineTo(x + 300, y + 12); ctx.fill();
      }
    });
    // 领头的是小朋友
    ctx.fillStyle = '#ffd23f'; ctx.strokeStyle = '#2b1d14'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(LEAD - 14, 266); ctx.lineTo(LEAD + 14, 266); ctx.lineTo(LEAD, 286); ctx.closePath(); ctx.fill(); ctx.stroke();
    this.notes.forEach(n => icon('ui.note', n.x, n.y, 38, { alpha: clamp(n.life * 2, 0, 1) }));
    this.weather();
    // 捡到的旗子
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; rr(270, 14, 420, 72, 36); ctx.fill();
    const landed = this.count - this.flags.filter(f => f.got && f.p < 1).length;
    for (let i = 0; i < 5; i++) icon('march.flag', 322 + i * 79, 50, 52, { alpha: i < landed ? 1 : 0.25 });
    this.flags.forEach(f => {
      if (!f.got || f.p >= 1) return;
      icon('march.flag', f.fromX + (480 - f.fromX) * f.p, 300 - 250 * f.p, 80 - 28 * f.p, { rot: f.p * 6 });
    });
    this.drawButton();
  },
  weather() {
    const t = this.t;
    if (this.cardId === 'rain') {
      ctx.fillStyle = 'rgba(210,230,255,0.7)';
      for (let i = 0; i < 80; i++) ctx.fillRect((i * 127 + 1000 - (t * 120) % 1000) % 1000 - 20, (i * 83 + t * 520) % H, 3, 16);
    } else if (this.cardId === 'snow') {
      ctx.fillStyle = '#fff';
      for (let i = 0; i < 60; i++) ctx.fillRect((i * 149) % W + Math.sin(t * 1.5 + i) * 14, (i * 97 + t * 70) % H, 6, 6);
    } else if (this.cardId === 'night' && this.gear.includes('glow')) {
      for (let i = 0; i < 8; i++) starShape((i * 131 + t * 20) % W, 330 + Math.sin(t * 2 + i) * 40, 4, '#c8ff70', null);
    }
  },
  drawButton() {
    if (this.state !== 'run' && this.state !== 'finish') return;
    const { x, y, r } = BUTTON, finish = this.state === 'finish';
    const o = !finish && this.ahead(), jumpNow = o && this.gap(o) < 190;
    if (!finish && !jumpNow) {   // 圈缩到按钮上就是点的时候
      const left = 1 - (this.clock / this.period) % 1;
      ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 6; ctx.globalAlpha = 1 - left * 0.6;
      ctx.beginPath(); ctx.arc(x, y, r + left * 40, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1;
    }
    const pulse = 1 + this.hop * 0.12 + (jumpNow || finish ? Math.sin(this.t * 9) * 0.08 : 0);
    ctx.save(); ctx.translate(x, y); ctx.scale(pulse, pulse);
    ctx.fillStyle = jumpNow ? '#4f9a3a' : '#e8322b'; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = 5; ctx.strokeStyle = '#2b1d14'; ctx.stroke();
    if (finish) icon('ui.hand', 0, 0, 90);
    else if (jumpNow) icon('act.jump', 0, 0, 96);
    else {
      icon('march.step', 0, -12, 68, { flip: this.beatNo % 2 === 1 });
      text(this.beatNo % 2 ? '二' : '一', 0, 42, 34);
    }
    ctx.restore();
  },
});
})();
