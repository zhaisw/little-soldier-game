'use strict';
// 光荣榜 (medal board) and background march music.

const ACTIVITIES = [
  { id: 'run', name: '跑步', icon: '🏃' }, { id: 'jump', name: '跳高', icon: '🤸' },
  { id: 'shoot', name: '射击', icon: '🎯' }, { id: 'canteen', name: '食堂', icon: '🍚' },
  { id: 'assembly', name: '紧急集合', icon: '🎒' }, { id: 'band', name: '军乐队', icon: '🥁' },
  { id: 'mission', name: '作战任务', icon: '🚁' },
];
const MEDAL = [
  { c: '#cfcfcf', s: '#999', name: '' }, { c: '#cd7f32', s: '#8a5222', name: '铜' },
  { c: '#e0e0e0', s: '#8a8a8a', name: '银' }, { c: '#ffd23f', s: '#b8860b', name: '金' },
];
function rankName(stars) {
  if (stars >= 60) return '特种兵队长';
  if (stars >= 30) return '特种兵';
  if (stars >= 10) return '小班长';
  return '新兵';
}

scenes.medals = {
  t: 0,
  enter() {
    this.t = 0;
    const gold = ACTIVITIES.filter(a => (save.best[a.id] || 0) >= 3).length;
    say('这是你的光荣榜！你有' + save.stars + '颗星星，' + gold + '块金牌！你是' + rankName(save.stars) + '！');
  },
  update(dt) { this.t += dt; },
  draw() {
    ctx.fillStyle = '#7a1d12'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#8f2618';
    for (let i = 0; i < 12; i++) { ctx.beginPath(); ctx.moveTo(W / 2, 130); ctx.arc(W / 2, 130, 900, i * Math.PI / 6 + this.t * 0.1, i * Math.PI / 6 + Math.PI / 12 + this.t * 0.1); ctx.fill(); }
    text('光荣榜', W / 2, 60, 56, '#ffd23f');
    text('⭐ ' + save.stars + '   ' + rankName(save.stars), W / 2, 122, 30, '#fff');
    ACTIVITIES.forEach((a, i) => {
      const col = i % 4, row = Math.floor(i / 4);
      const cx = row === 0 ? 150 + col * 220 : 260 + col * 220, cy = 225 + row * 160;
      const b = save.best[a.id] || 0;
      const m = MEDAL[b];
      ctx.fillStyle = '#e8322b'; ctx.fillRect(cx - 14, cy - 80, 12, 40); ctx.fillStyle = '#ffd23f'; ctx.fillRect(cx + 2, cy - 80, 12, 40);
      ctx.fillStyle = m.c; ctx.beginPath(); ctx.arc(cx, cy, 50, 0, Math.PI * 2); ctx.fill();
      ctx.lineWidth = 5; ctx.strokeStyle = m.s; ctx.stroke();
      if (b) emoji(a.icon, cx, cy, 52); else text('?', cx, cy, 50, '#999', 'center', null);
      text(a.name, cx, cy + 72, 24, '#fff');
    });
  },
  tap(x, y) {
    ACTIVITIES.forEach((a, i) => {
      const col = i % 4, row = Math.floor(i / 4);
      const cx = row === 0 ? 150 + col * 220 : 260 + col * 220, cy = 225 + row * 160;
      if (Math.hypot(cx - x, cy - y) < 60) {
        const b = save.best[a.id] || 0;
        say(b ? a.name + '，' + MEDAL[b].name + '牌！' : a.name + '，还没有奖牌，去玩一玩吧！');
      }
    });
  },
};

// ---------- background march (plays on title, camp and medal screens) ----------
// An original simple tune; numbers are 简谱 degrees, 0 = rest.
const MARCH = [5, 0, 5, 3, 1, 0, 3, 5, 6, 0, 6, 5, 3, 0, 0, 0, 5, 0, 5, 3, 2, 0, 3, 2, 1, 0, 1, 0, 0, 0, 0, 0];
const MARCH_BASS = [1, 5, 1, 5, 4, 1, 5, 1];
const DEG = [0, 262, 294, 330, 349, 392, 440, 494];
let musicStep = 0;
function toggleMusic() {
  save.music = !save.music; persist();
  say(save.music ? '音乐打开' : '音乐关掉');
}
setInterval(() => {
  if (!save.music || !AC || AC.state !== 'running' || document.hidden) return;
  if (scene !== scenes.camp && scene !== scenes.title && scene !== scenes.medals) return;
  const n = MARCH[musicStep % MARCH.length];
  if (n) tone(DEG[n] * 2, 0.16, 'square', 0.012);
  if (musicStep % 4 === 0) tone(DEG[MARCH_BASS[(musicStep / 4) % MARCH_BASS.length]] / 2, 0.14, 'triangle', 0.035);
  if (musicStep % 2 === 0) tone(80, 0.05, 'triangle', 0.02);
  musicStep++;
}, 210);
