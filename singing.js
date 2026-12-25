'use strict';
// 饭前唱歌：小队在食堂门口列队，孩子选一首，跟着节拍点屏幕打拍子。唱完接着去吃饭。
(() => {
const POOL = SONGS.filter(s => s.id !== 'drill' && s.id !== 'meal' && s.id !== 'birthday').map(s => s.id);
const SKIES = [
  { id: 'morning', top: '#ffd9a0', bot: '#fff0cf', hill: '#9ccc6a', ground: '#d9b77a' },
  { id: 'noon', top: '#8fd3ff', bot: '#d8f1ff', hill: '#7cbf4a', ground: '#d9b77a' },
  { id: 'dusk', top: '#f08a5a', bot: '#ffd23f', hill: '#5f9438', ground: '#c9a466' },
];
const AIR = ['clouds', 'petals', 'leaves', 'snow'];
const SKIP = { x: W - 108, y: 12, w: 94, h: 94 };
const DRUM = { x: 480, y: 418, r: 52 };
const SQUAD = [150, 252, 354, 606, 708, 810];

function mouth(x, y, s, open) {
  ctx.fillStyle = '#7a1d12';
  ctx.beginPath(); ctx.ellipse(x, y - 7.6 * s, s * 1.3, s * (0.25 + open), 0, 0, Math.PI * 2); ctx.fill();
}
function noteShape(x, y, s, color) {
  ctx.fillStyle = color; ctx.strokeStyle = '#2b1d14'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(x, y, s, s * 0.75, -0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillRect(x + s * 0.6, y - s * 3, s * 0.4, s * 3); ctx.fillRect(x + s * 0.6, y - s * 3, s * 1.5, s * 0.7);
}

defScene('singing', {
  enter() {
    this.t = 0; this.phase = 'pick'; this.song = null; this.hits = 0; this.beats = 0; this.lastHit = -9;
    this.sky = pickFresh('sing.sky', SKIES); this.air = pickFresh('sing.air', AIR);
    // 一首军营歌 + 三首儿歌
    const ids = shuffle([pickFresh('sing.army', ['drill', 'meal'], 1, 1)[0], ...pickFresh('sing.song', POOL, 3, 1)]);
    this.cards = ids.map((id, i) => ({ song: SONGS.find(s => s.id === id), x: 90 + i * 200, y: 116, w: 180, h: 150 }));
    this.notes = []; this.shout = 0; this.flash = 0;
    this.bits = Array.from({ length: 24 }, () => ({ x: rand(0, W), y: rand(0, 380), v: rand(20, 55), ph: rand(0, 6) }));
    say('开饭前唱首歌！选一首吧！');
  },
  pick(c) {
    this.song = c.song; this.phase = 'ready'; sfx.pop();
    say(c.song.name + '！跟着鼓点拍一拍！', { then: () => this.begin() });
  },
  begin() {
    const s = this.song, total = s.notes.reduce((a, n) => a + n[1], 0);
    const [from, to] = s.sing || [0, total];
    // 每唱一两个乐句齐喊一次
    const size = s.phrase * (s.phrase * 60 / s.bpm < 6 ? 2 : 1);
    this.parts = [];
    for (let a = from; a < to - 0.01; a += size) this.parts.push([a, Math.min(to, a + size)]);
    this.part = 0; this.sing();
  },
  sing() {
    const [from, to] = this.parts[this.part];
    this.phase = 'sing'; this.lastHit = -9;
    music.play(this.song.id, {
      from, to,
      onBeat: () => { this.beats++; this.flash = 1; },
      onEnd: () => this.cheer(),
    });
  },
  cheer() {
    this.phase = 'shout'; this.shout = 1.6; this.part++;
    const last = this.part >= this.parts.length;
    say('一二三四！', {
      then: () => {
        if (!last) { this.sing(); return; }
        this.phase = 'end';
        const r = this.hits / Math.max(1, this.beats);
        const stars = r >= 0.4 ? 3 : r >= 0.15 ? 2 : 1;
        say('唱得真响亮！开饭啦！', { then: () => done({ title: '唱得真响亮！', stars }) });
      },
    });
  },
  update(dt) {
    this.t += dt; this.flash = Math.max(0, this.flash - dt * 4); this.shout = Math.max(0, this.shout - dt);
    this.bits.forEach(b => { b.y += b.v * dt; if (b.y > 400) { b.y = -10; b.x = rand(0, W); } });
    this.notes.forEach(n => { n.y -= 90 * dt; n.life -= dt; });
    this.notes = this.notes.filter(n => n.life > 0);
    if (this.phase === 'pick' && idle() > 6) say('点一个图画，选一首歌！');
  },
  draw() {
    const t = this.t, k = this.sky;
    sky(k.top, k.bot);
    cloud(120 + Math.sin(t * 0.2) * 40, 70, 0.6); cloud(800 + Math.sin(t * 0.17) * 40, 130, 0.5);
    hills(60, k.hill, 330, 24);
    ctx.fillStyle = k.ground; ctx.fillRect(0, 360, W, 180);
    // 食堂
    ctx.fillStyle = '#f7e6b5'; ctx.fillRect(250, 190, 460, 180);
    ctx.fillStyle = '#4a7aa8';
    for (let i = 0; i < 5; i++) ctx.fillRect(280 - i * 14, 140 + i * 12, 400 + i * 28, 13);
    ctx.fillStyle = '#8a5a2b'; ctx.fillRect(620, 112, 30, 50);
    for (let i = 0; i < 3; i++) {
      const p = (t * 0.4 + i / 3) % 1;
      ctx.fillStyle = `rgba(255,255,255,${0.8 - p * 0.8})`; ctx.beginPath(); ctx.arc(636 + p * 30, 104 - p * 60, 8 + p * 14, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#5a3a1e'; ctx.fillRect(440, 262, 80, 108);
    ctx.fillStyle = '#e8322b'; ctx.fillRect(424, 250, 112, 16);
    [290, 360, 556, 626].forEach(x => {
      ctx.fillStyle = '#ffe27a'; ctx.fillRect(x, 270, 46, 40);
      ctx.strokeStyle = '#2b1d14'; ctx.lineWidth = 4; ctx.strokeRect(x, 270, 46, 40);
    });
    icon('act.canteen', 480, 214, 68);
    chinaFlag(150, 150, 70, t * 4); ctx.fillStyle = '#9a9a9a'; ctx.fillRect(144, 146, 6, 226);
    // 小队
    const singing = this.phase === 'sing', beat = music.pos();
    SQUAD.forEach((x, i) => {
      const sway = singing ? Math.sin(beat * Math.PI + (i % 2 ? Math.PI : 0)) * 6 : 0;
      const jump = this.shout > 0 ? Math.abs(Math.sin(this.shout * 8)) * 16 : 0;
      drawSoldier(i === 2 ? 'me' : 'mate', x + sway, 400 - jump, 5, 0, 1);
      if (singing) mouth(x + sway, 400, 5, 0.3 + Math.abs(Math.sin(beat * Math.PI * 2 + i)) * 0.9);
      else if (this.shout > 0) mouth(x, 400 - jump, 5, 1.3);
    });
    this.notes.forEach(n => noteShape(n.x + Math.sin(n.life * 6) * 10, n.y, n.s, n.c));
    this.drawAir();
    if (this.phase === 'pick') this.cards.forEach((c, i) => {
      const y = c.y + Math.sin(t * 3 + i) * 4;
      ctx.fillStyle = 'rgba(0,0,0,0.25)'; rr(c.x, y + 6, c.w, c.h, 20); ctx.fill();
      ctx.fillStyle = '#fff6da'; rr(c.x, y, c.w, c.h, 20); ctx.fill();
      ctx.lineWidth = 5; ctx.strokeStyle = '#2b1d14'; ctx.stroke();
      icon(c.song.icon, c.x + c.w / 2, y + 63, 100);
      text(c.song.name, c.x + c.w / 2, y + 130, c.song.name.length > 5 ? 22 : 26, '#2b1d14', 'center', null);
    });
    else {
      icon(this.song.icon, 480, 74, 100 + this.flash * 14);
      if (this.shout > 0) text('一二三四！', 480, 152, 54, '#ffd23f', 'center', '#7a1d12');
      // 鼓：每一拍亮一下
      const r = DRUM.r + this.flash * 10;
      ctx.fillStyle = '#e8322b'; ctx.beginPath(); ctx.arc(DRUM.x, DRUM.y, r, 0, Math.PI * 2); ctx.fill();
      ctx.lineWidth = 6; ctx.strokeStyle = '#2b1d14'; ctx.stroke();
      ctx.fillStyle = this.flash > 0.5 ? '#ffffff' : '#f7e6b5'; ctx.beginPath(); ctx.arc(DRUM.x, DRUM.y, r - 16, 0, Math.PI * 2); ctx.fill();
      icon('ui.hand', DRUM.x + 8, DRUM.y + 10 - this.flash * 10, 56);
    }
    // 跳过：进去吃饭
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; rr(SKIP.x, SKIP.y + 5, SKIP.w, SKIP.h, 18); ctx.fill();
    ctx.fillStyle = '#f7e6b5'; rr(SKIP.x, SKIP.y, SKIP.w, SKIP.h, 18); ctx.fill();
    ctx.lineWidth = 4; ctx.strokeStyle = '#2b1d14'; ctx.stroke();
    icon('act.canteen', SKIP.x + 42, SKIP.y + 44, 62); icon('ui.right', SKIP.x + 66, SKIP.y + 68, 40);
  },
  drawAir() {
    if (this.air === 'clouds') { cloud(((this.t * 18) % 1200) - 120, 60, 0.45); return; }
    const color = { petals: '#ff9ac0', leaves: '#d9822b', snow: '#ffffff' }[this.air];
    this.bits.forEach(b => { ctx.fillStyle = color; ctx.fillRect(b.x + Math.sin(this.t * 2 + b.ph) * 14, b.y, 7, this.air === 'snow' ? 7 : 5); });
  },
  tap(x, y) {
    if (inside(SKIP, x, y)) {
      if (this.phase === 'skip') return;
      this.phase = 'skip'; music.stop(); sfx.go(); say('进去吃饭！');
      done({ title: '开饭啦！', stars: 1 });
      return;
    }
    if (this.phase === 'pick') { const c = this.cards.find(c => inside(c, x, y)); if (c) this.pick(c); return; }
    if (this.phase !== 'sing') return;
    // 离哪一拍近就算哪一拍，每拍只算一次
    const p = music.pos(), b = Math.round(p), win = [0.45, 0.4, 0.35, 0.3, 0.25][level() - 1];
    sfx.step();
    if (Math.abs(p - b) <= win && b !== this.lastHit) {
      this.lastHit = b; this.hits++;
      const s = SQUAD[randi(0, 5)], c = ['#ffd23f', '#ff7aa8', '#8fd3ff', '#8fd05a'];
      for (let i = 0; i < 2; i++) this.notes.push({ x: s + i * 40 - 20, y: 300 - i * 20, s: rand(8, 12), c: c[randi(0, 3)], life: 1.6 });
      burst(DRUM.x, DRUM.y - 30, c, 6, 180);
    }
  },
  auto() {
    if (this.phase === 'pick') { const c = this.cards[randi(0, 3)]; return this.t > 1 ? { x: c.x + 90, y: c.y + 70 } : null; }
    if (this.phase !== 'sing') return null;
    const p = music.pos(), b = Math.round(p);
    return b !== this.lastHit && Math.abs(p - b) < 0.2 ? { x: DRUM.x, y: DRUM.y } : null;
  },
  sig() { return [this.sky.id, this.air, ...this.cards.map(c => c.song.id)].join(','); },
});
})();
