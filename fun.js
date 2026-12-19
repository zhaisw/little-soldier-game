'use strict';
// 娱乐室: a small hub with 紧急集合 (pack gear by count) and 军乐队 (play number songs).

scenes.fun = {
  cards: [
    { x: 130, y: 150, w: 320, h: 300, name: '紧急集合', icon: '🎒', scene: 'assembly', color: '#e8322b' },
    { x: 510, y: 150, w: 320, h: 300, name: '军乐队', icon: '🥁', scene: 'band', color: '#3d7ad6' },
  ],
  t: 0,
  enter() { this.t = 0; say('娱乐室！你想玩紧急集合，还是军乐队？'); },
  update(dt) { this.t += dt; },
  draw() {
    ctx.fillStyle = '#ffe9c2'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#f5d9a6';
    for (let x = 0; x < W; x += 60) ctx.fillRect(x, 0, 30, H);
    text('娱乐室', W / 2, 80, 52, '#7a5aa8');
    this.cards.forEach((c, i) => {
      const s = 1 + Math.sin(this.t * 3 + i * 2) * 0.02;
      ctx.save(); ctx.translate(c.x + c.w / 2, c.y + c.h / 2); ctx.scale(s, s);
      ctx.fillStyle = 'rgba(0,0,0,0.2)'; rr(-c.w / 2, -c.h / 2 + 8, c.w, c.h, 26); ctx.fill();
      ctx.fillStyle = c.color; rr(-c.w / 2, -c.h / 2, c.w, c.h, 26); ctx.fill();
      ctx.lineWidth = 5; ctx.strokeStyle = '#2b1d14'; ctx.stroke();
      emoji(c.icon, 0, -30, 130);
      text(c.name, 0, 100, 42);
      ctx.restore();
    });
  },
  tap(x, y) {
    const c = this.cards.find(c => inside(c, x, y));
    if (c) { sfx.tap(); say(c.name); go(c.scene); }
  },
};

// ---------- 紧急集合 ----------
const GEAR = [
  { e: '🪖', n: '头盔' }, { e: '🥾', n: '靴子' }, { e: '🔦', n: '手电筒' },
  { e: '🧭', n: '指南针' }, { e: '📻', n: '对讲机' }, { e: '🧤', n: '手套' },
];
scenes.assembly = {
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
      later(3, () => showResult('紧急集合完成！', this.mistakes <= 1 ? 3 : this.mistakes <= 4 ? 2 : 1, 'assembly'));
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
};

// ---------- 军乐队: numbered xylophone (简谱 1–7) ----------
const NOTE_F = [0, 523, 587, 659, 698, 784, 880, 988];
const KEY_COLORS = ['', '#e8322b', '#ff8c1a', '#ffd23f', '#4f9a3a', '#3d9ad6', '#3d5ad6', '#9a4fd6'];
const SONGS = [
  { name: '小星星', notes: [1, 1, 5, 5, 6, 6, 5, 4, 4, 3, 3, 2, 2, 1] },
  { name: '两只老虎', notes: [1, 2, 3, 1, 1, 2, 3, 1, 3, 4, 5, 3, 4, 5] },
];
function playNote(n) {
  tone(NOTE_F[n], 0.35, 'triangle', 0.09);
  tone(NOTE_F[n] * 2, 0.15, 'sine', 0.03);
}
scenes.band = {
  enter() {
    this.song = null; this.pos = 0; this.t = 0; this.press = {}; this.dance = 0;
    this.keys = Array.from({ length: 7 }, (_, i) => ({ n: i + 1, x: 75 + i * 118, y: 300, w: 104, h: 190 - i * 12 }));
    this.songBtns = SONGS.map((s, i) => ({ x: 250 + i * 250, y: 110, w: 220, h: 66, label: s.name, color: i ? '#4f9a3a' : '#3d7ad6', size: 30, song: s }));
    say('军乐队！点上面的歌，跟着亮的数字弹。也可以随便弹！');
  },
  update(dt) {
    this.t += dt; this.dance = Math.max(0, this.dance - dt);
    for (const k in this.press) this.press[k] = Math.max(0, this.press[k] - dt * 4);
  },
  draw() {
    ctx.fillStyle = '#2d3a6b'; ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 30; i++) { ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.fillRect((i * 137) % W, (i * 71) % 200, 3, 3); }
    ctx.fillStyle = '#7a4a2a'; ctx.fillRect(0, 500, W, 40);
    text('军乐队', W / 2, 50, 44, '#ffd23f');
    this.songBtns.forEach(b => button(b));
    const next = this.song ? this.song.notes[this.pos] : 0;
    this.keys.forEach(k => {
      const p = this.press[k.n] || 0;
      const y = k.y + p * 8;
      ctx.fillStyle = 'rgba(0,0,0,0.3)'; rr(k.x, y + 8, k.w, k.h, 14); ctx.fill();
      ctx.fillStyle = KEY_COLORS[k.n]; rr(k.x, y, k.w, k.h, 14); ctx.fill();
      ctx.lineWidth = 4; ctx.strokeStyle = '#2b1d14'; ctx.stroke();
      if (next === k.n) {
        const g = 0.5 + Math.sin(this.t * 10) * 0.5;
        ctx.lineWidth = 8; ctx.strokeStyle = `rgba(255,255,255,${g})`; rr(k.x - 6, y - 6, k.w + 12, k.h + 12, 18); ctx.stroke();
        text('👇', k.x + k.w / 2, y - 34, 34, '#fff', 'center', null);
      }
      text(String(k.n), k.x + k.w / 2, y + 50, 56, '#fff');
    });
    if (this.song) {
      // song progress as numbers
      const ns = this.song.notes, sx = W / 2 - (ns.length * 30) / 2;
      ns.forEach((n, i) => text(String(n), sx + i * 30 + 15, 205, 24, i < this.pos ? '#ffd23f' : i === this.pos ? '#fff' : '#8090c0', 'center', null));
    }
    // dancing soldiers
    const fr = this.dance > 0 ? Math.floor(this.t * 10) : 0;
    drawSoldier('mate', 40, 520, 3, fr, 1);
    drawSoldier('me', 920, 520 - (this.dance > 0 ? Math.abs(Math.sin(this.t * 12)) * 10 : 0), 3, fr, -1);
  },
  tap(x, y) {
    const b = this.songBtns.find(b => inside(b, x, y));
    if (b) { sfx.tap(); this.song = b.song; this.pos = 0; say('一起弹' + b.song.name + '！跟着手指弹。'); return; }
    const k = this.keys.find(k => inside(k, x, y));
    if (!k) return;
    playNote(k.n); this.press[k.n] = 1; this.dance = 0.6;
    burst(k.x + k.w / 2, k.y, [KEY_COLORS[k.n], '#fff'], 6, 160);
    if (this.song && this.song.notes[this.pos] === k.n) {
      this.pos++;
      if (this.pos >= this.song.notes.length) {
        const name = this.song.name; this.song = null;
        later(0.6, () => showResult(name + '弹完了！', 3, 'band'));
      }
    }
  },
};
