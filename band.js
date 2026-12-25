'use strict';
// 军乐队：看图选歌（先试听两句），然后听小乐队演奏、跟着落下的音符弹，或者自由弹。
(() => {
defActivity({ id: 'band', name: '军乐队', icon: 'act.band', zone: 'camp', order: 2, roof: '#7a5aa8' });

const KEYS = [-5, -6, -7, 1, 2, 3, 4, 5, 6, 7, 11];
const KW = W / KEYS.length;
const COLORS = { '-5': '#2f9a9a', '-6': '#7a6ad6', '-7': '#c64fb0', 1: '#e8322b', 2: '#ff8c1a', 3: '#e0b21f', 4: '#4f9a3a', 5: '#3d9ad6', 6: '#3d5ad6', 7: '#9a4fd6', 11: '#ff5a7a' };
const KEY_TOP = 340, KEY_H = 132, LINE = KEY_TOP - 30;
const keyX = d => KEYS.indexOf(d) * KW;
const CARDS = SONGS.map((song, i) => ({ song, x: 30 + (i % 6) * 152, y: 108 + Math.floor(i / 6) * 138, w: 140, h: 126 }));
const FREE = { x: W - 108, y: 10, w: 94, h: 90 };
const BACK = { x: W - 108, y: 10, w: 94, h: 90 };
const MODES = [
  { id: 'listen', name: '听', icon: 'mode.ear', color: '#3d7ad6', x: 210 },
  { id: 'follow', name: '跟我弹', icon: 'ui.hand', color: '#4f9a3a', x: 410 },
  { id: 'free', name: '自由弹', icon: 'act.band', color: '#7a5aa8', x: 610 },
].map(m => Object.assign(m, { y: 386, w: 140, h: 88 }));
const STAGES = [
  { id: 'hall', top: '#2d3a6b', bot: '#4a5aa0', floor: '#7a4a2a', dots: 'rgba(255,255,255,0.5)' },
  { id: 'field', top: '#8fd3ff', bot: '#d8f1ff', floor: '#6fb041', dots: '#ffffff' },
  { id: 'sunset', top: '#f08a5a', bot: '#ffd23f', floor: '#8a5a2b', dots: '#fff0cf' },
  { id: 'night', top: '#141a3a', bot: '#2d3a6b', floor: '#3b4a2a', dots: '#ffd23f' },
];
const PLAYERS = ['drum', 'horn', 'cymbal', 'flag'];

function card(b, color, lit) {
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; rr(b.x, b.y + 5, b.w, b.h, 18); ctx.fill();
  ctx.fillStyle = color; rr(b.x, b.y, b.w, b.h, 18); ctx.fill();
  ctx.lineWidth = lit ? 8 : 4; ctx.strokeStyle = lit ? '#e8322b' : '#2b1d14'; ctx.stroke();
}
// 简谱记号：低音下面点一点，高音上面点一点
function jianpu(d, x, y, size) {
  text(String(Math.abs(d) % 10), x, y, size, '#fff');
  if (d < 0 || d > 10) {
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y + (d < 0 ? size * 0.68 : -size * 0.68), size * 0.11, 0, Math.PI * 2); ctx.fill();
  }
}
function player(kind, x, y, s, beat) {
  const hit = beat >= 0 ? Math.max(0, 1 - (beat % 1) * 3) : 0, bob = beat >= 0 ? Math.abs(Math.sin(beat * Math.PI)) * 8 : 0;
  const yy = y - bob;
  drawSoldier('mate', x, yy, s, beat >= 0 ? Math.floor(beat * 2) : 0, 1);
  ctx.lineWidth = 3; ctx.strokeStyle = '#2b1d14';
  if (kind === 'drum') {
    ctx.fillStyle = '#e8322b'; ctx.fillRect(x - 26, yy - 30, 52, 28); ctx.strokeRect(x - 26, yy - 30, 52, 28);
    ctx.fillStyle = '#f7e6b5'; ctx.fillRect(x - 26, yy - 34, 52, 7);
    ctx.fillStyle = '#a8703a'; ctx.fillRect(x - 30, yy - 52 + hit * 14, 6, 22); ctx.fillRect(x + 24, yy - 38 - hit * 14, 6, 22);
  } else if (kind === 'horn') {
    ctx.fillStyle = '#ffd23f'; ctx.fillRect(x + 4, yy - 40, 36, 8);
    ctx.beginPath(); ctx.moveTo(x + 40, yy - 36); ctx.lineTo(x + 58, yy - 52 - hit * 5); ctx.lineTo(x + 58, yy - 20 + hit * 5); ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (kind === 'cymbal') {
    const gap = 16 - hit * 14;
    ctx.fillStyle = '#ffd23f';
    [-1, 1].forEach(a => { ctx.beginPath(); ctx.ellipse(x + a * (gap + 5), yy - 30, 7, 20, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); });
  } else {
    ctx.fillStyle = '#8a5a2b'; ctx.fillRect(x + 22, yy - 96, 5, 80);
    chinaFlag(x + 27, yy - 96, 40, (beat >= 0 ? beat : 0) * 3);
  }
}

defScene('band', {
  enter() {
    this.t = 0; this.mode = 'pick'; this.song = null; this.press = {}; this.dance = 0; this.ended = false; this.nag = 0;
    this.stage = pickFresh('band.stage', STAGES);
    this.lineup = pickFresh('band.lineup', PLAYERS, 4);
    say('军乐队！点一个图画，选歌！');
  },
  toPick() { music.stop(); this.mode = 'pick'; this.nag = 0; sfx.tap(); say('再选一首歌吧！'); },
  choose(song) {
    this.song = song; sfx.tap();
    say(song.name, { then: () => { if (this.mode === 'pick' && this.song === song) music.play(song.id, { to: song.phrase * (song.phrase * 60 / song.bpm < 6 ? 2 : 1) }); } });
    music.stop();
  },
  start(mode) {
    music.stop(); this.mode = mode; this.nag = 0; sfx.go();
    if (mode === 'free') { say('自由弹！随便点琴键！'); return; }
    if (mode === 'listen') {
      say('听小乐队演奏！', {
        then: () => {
          if (this.mode !== 'listen') return;
          music.play(this.song.id, { onEnd: () => { this.mode = 'pick'; burst(W / 2, 250, ['#ffd23f', '#e8322b', '#fff'], 30, 320); say('演奏完啦！鼓掌！'); } });
        },
      });
      return;
    }
    // 跟弹：把歌排成一串要弹的音
    let at = 0;
    this.seq = [];
    this.song.notes.forEach(([d, len]) => { if (d) this.seq.push({ d, at, len }); at += len; });
    this.i = 0; this.pos = -3; this.wrong = 0; this.wait = 0; this.ended = false;
    this.any = level() === 1;
    say(this.any ? '音符落下来，点琴键！' : '点亮着的琴键！');
  },
  play(d) { music.note(d); this.press[d] = 1; this.dance = 0.7; },
  hit(d) {
    const n = this.seq[this.i];
    if (!n || n.at - this.pos > 0.7) { this.play(d); return; }   // 音符还没落到，随便响一下
    if (!this.any && d !== n.d) { this.play(d); this.wrong++; this.wait = 0; return; }
    this.play(n.d);
    burst(keyX(n.d) + KW / 2, LINE, [COLORS[n.d], '#fff'], 8, 180);
    this.pos = Math.max(this.pos, n.at); this.i++; this.wait = 0;
    const next = this.seq[this.i];
    if (!next) { this.finish(); return; }
    const p = this.song.phrase;
    if (Math.floor(next.at / p + 1e-6) > Math.floor(n.at / p + 1e-6)) starBurst(W / 2, 200);
  },
  finish() {
    if (this.ended) return;
    this.ended = true;
    const stars = this.wrong <= this.seq.length * 0.2 ? 3 : this.wrong <= this.seq.length * 0.6 ? 2 : 1;
    const name = this.song.name;
    later(1, () => done({ title: name + '弹完啦！', stars }));
  },
  update(dt) {
    this.t += dt; this.dance = Math.max(0, this.dance - dt);
    for (const k in this.press) this.press[k] = Math.max(0, this.press[k] - dt * 4);
    if (this.mode === 'pick' && !this.song && this.nag < 2 && idle() > 6) { this.nag++; say('点一个图画，选歌！'); }
    if (this.mode !== 'follow' || this.ended) return;
    const n = this.seq[this.i];
    // 音符落到线上就停住等孩子
    const speed = this.song.bpm / 60 * [0.6, 0.7, 0.8, 0.9, 1][level() - 1];
    this.pos = Math.min(this.pos + dt * speed, n.at);
    if (this.pos >= n.at) {
      this.wait += dt;
      if (this.wait > 6) { this.wait = 0; say('点一点亮着的琴键！'); }
    }
  },
  draw() {
    const s = this.stage, t = this.t;
    sky(s.top, s.bot);
    for (let i = 0; i < 30; i++) { ctx.fillStyle = s.dots; ctx.fillRect((i * 137) % W, (i * 71) % 260 + Math.sin(t + i) * 3, 4, 4); }
    ctx.fillStyle = s.floor; ctx.fillRect(0, 440, W, 100);
    const beat = music.pos() >= 0 ? music.pos() : this.dance > 0 ? t * 2 : -1;
    if (this.mode === 'pick') this.drawPick(beat);
    else if (this.mode === 'listen') {
      icon(this.song.icon, W / 2, 130 + Math.sin(t * 3) * 6, 150);
      this.lineup.forEach((k, i) => player(k, 180 + i * 200, 440, 7, beat));
      for (let i = 0; i < 5; i++) if (beat >= 0) icon('ui.note', 100 + i * 190 + Math.sin(t * 2 + i) * 20, 280 - ((beat * 30 + i * 53) % 190), 34, { alpha: 0.8 });
      text(this.song.name, W / 2, 232, 36, '#ffd23f');
    } else this.drawKeys();
    if (this.mode !== 'pick') { card(BACK, '#f7e6b5'); icon('ui.left', BACK.x + 47, BACK.y + 45, 60); }
  },
  drawPick(beat) {
    CARDS.forEach(c => {
      const on = this.song === c.song;
      card(c, on ? '#ffe27a' : '#fff6da', on);
      icon(c.song.icon, c.x + c.w / 2, c.y + 54 - (on ? Math.abs(Math.sin(this.t * 6)) * 6 : 0), 88);
      text(c.song.name, c.x + c.w / 2, c.y + 111, c.song.name.length > 5 ? 17 : 21, '#2b1d14', 'center', null);
    });
    card(FREE, '#7a5aa8'); icon('act.band', FREE.x + 47, FREE.y + 45, 66);
    if (this.song) {
      MODES.forEach((m, i) => {
        card(m, m.color);
        icon(m.icon, m.x + 70, m.y + 36 + Math.sin(this.t * 4 + i) * 2, 56);
        text(m.name, m.x + 70, m.y + 74, 20, '#fff');
      });
      player(this.lineup[0], 90, 470, 5, beat); player(this.lineup[1], 850, 470, 5, beat);
    } else this.lineup.forEach((k, i) => player(k, 180 + i * 200, 462, 5, beat));
    text('军乐队', W / 2, 52, 44, '#ffd23f');
  },
  drawKeys() {
    const t = this.t, follow = this.mode === 'follow', n = follow && this.seq[this.i];
    this.lineup.slice(0, 2).forEach((k, i) => player(k, i ? 740 : 220, 100, 4, this.dance > 0 ? t * 2 : -1));
    if (follow) {
      icon(this.song.icon, W / 2, 46, 76);
      ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(330, 90, 300, 12);
      ctx.fillStyle = '#ffd23f'; ctx.fillRect(330, 90, 300 * this.i / this.seq.length, 12);
      ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fillRect(0, LINE - 2, W, 4);
      for (let j = this.i; j < this.seq.length; j++) {
        const m = this.seq[j], y = LINE - (m.at - this.pos) * 90;
        if (y < 112) break;
        const x = keyX(m.d) + KW / 2;
        ctx.fillStyle = COLORS[m.d]; ctx.beginPath(); ctx.arc(x, y, j === this.i ? 28 : 23, 0, Math.PI * 2); ctx.fill();
        ctx.lineWidth = j === this.i ? 6 : 3; ctx.strokeStyle = j === this.i ? '#fff' : '#2b1d14'; ctx.stroke();
        jianpu(m.d, x, y + 1, 26);
      }
    } else text('自由弹', W / 2, 160, 44, '#ffd23f');
    KEYS.forEach((d, i) => {
      const p = this.press[d] || 0, x = i * KW + 3, y = KEY_TOP + p * 8;
      ctx.fillStyle = 'rgba(0,0,0,0.3)'; rr(x, y + 7, KW - 6, KEY_H, 12); ctx.fill();
      ctx.fillStyle = COLORS[d]; rr(x, y, KW - 6, KEY_H, 12); ctx.fill();
      ctx.lineWidth = 4; ctx.strokeStyle = '#2b1d14'; ctx.stroke();
      if (n && n.d === d) {
        ctx.lineWidth = 8; ctx.strokeStyle = `rgba(255,255,255,${0.55 + Math.sin(t * 10) * 0.45})`; rr(x, y, KW - 6, KEY_H, 12); ctx.stroke();
        icon('ui.hand', x + KW / 2, y + 36 + Math.sin(t * 8) * 6, 52);
      }
      jianpu(d, x + KW / 2 - 3, y + 88, 46);
    });
  },
  tap(x, y) {
    this.nag = 0;
    if (this.mode === 'pick') {
      if (inside(FREE, x, y)) { this.start('free'); return; }
      const c = CARDS.find(c => inside(c, x, y));
      if (c) { this.choose(c.song); return; }
      const m = this.song && MODES.find(m => inside(m, x, y));
      if (m) this.start(m.id);
      return;
    }
    if (inside(BACK, x, y)) { this.toPick(); return; }
    if (this.mode === 'listen' || this.ended || y < KEY_TOP - 60 || y > KEY_TOP + KEY_H + 8) return;
    const d = KEYS[clamp(Math.floor(x / KW), 0, KEYS.length - 1)];
    if (this.mode === 'follow') this.hit(d); else this.play(d);
  },
  auto() {
    if (this.t < 1) return null;
    if (this.mode === 'pick') {
      if (!this.song) { const c = CARDS[randi(0, CARDS.length - 1)]; return { x: c.x + 70, y: c.y + 60 }; }
      return { x: MODES[1].x + 70, y: MODES[1].y + 44 };
    }
    const n = this.mode === 'follow' && !this.ended && this.seq[this.i];
    return n && this.pos >= n.at - 0.05 ? { x: keyX(n.d) + KW / 2, y: KEY_TOP + 70 } : null;
  },
  sig() { return [this.stage.id, ...this.lineup].join(','); },
});
})();
