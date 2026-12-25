'use strict';
// 军乐队：跟着亮起的数字键弹歌，也可以自由弹。
(() => {
defActivity({ id: 'band', name: '军乐队', icon: 'act.band', zone: 'camp', order: 2, roof: '#7a5aa8' });

const NOTE_F = [0, 523, 587, 659, 698, 784, 880, 988];
const KEY_COLORS = ['', '#e8322b', '#ff8c1a', '#ffd23f', '#4f9a3a', '#3d9ad6', '#3d5ad6', '#9a4fd6'];
// 每首歌只用音高；完整歌曲和时值由 songs.js 提供
const TUNES = SONGS.map(s => ({ name: s.name, notes: s.notes.map(n => n[0]).filter(n => n) }));
function playNote(n) {
  tone(NOTE_F[n], 0.35, 'triangle', 0.09);
  tone(NOTE_F[n] * 2, 0.15, 'sine', 0.03);
}
defScene('band', {
  enter() {
    this.song = null; this.pos = 0; this.t = 0; this.press = {}; this.dance = 0;
    this.keys = Array.from({ length: 7 }, (_, i) => ({ n: i + 1, x: 75 + i * 118, y: 300, w: 104, h: 190 - i * 12 }));
    this.songBtns = TUNES.map((s, i) => ({ x: 250 + i * 250, y: 110, w: 220, h: 66, label: s.name, color: i ? '#4f9a3a' : '#3d7ad6', size: 30, song: s }));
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
  auto() {
    if (this.dance > 0.4) return null;
    if (!this.song) { const b = this.songBtns[0]; return this.t > 1 ? { x: b.x + 100, y: b.y + 30 } : null; }
    const k = this.keys.find(k => k.n === this.song.notes[this.pos]);
    return k ? { x: k.x + k.w / 2, y: k.y + 60 } : null;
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
        later(0.6, () => done({ title: name + '弹完了！', stars: 3 }));
      }
    }
  },
});
})();
