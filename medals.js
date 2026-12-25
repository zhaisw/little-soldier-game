'use strict';
// 光荣榜：每个活动的最好成绩和军衔，列表来自 defActivity。
(() => {
defActivity({ id: 'medals', name: '光荣榜', icon: 'act.medals', zone: 'camp', order: 4, roof: '#e8322b', medal: false });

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

// 按世界、区的顺序排
const games = () => worlds.flatMap(w => w.zones).flatMap(z => activities.filter(a => a.zone === z.id && a.medal !== false));
const place = i => ({ cx: 105 + (i % 6) * 150, cy: 235 + Math.floor(i / 6) * 160 });

defScene('medals', {
  t: 0,
  enter() {
    this.t = 0;
    const gold = games().filter(a => (save.best[a.id] || 0) >= 3).length;
    say('这是你的光荣榜！你有' + save.stars + '颗星星，' + gold + '块金牌！你是' + rankName(save.stars) + '！');
  },
  update(dt) { this.t += dt; },
  draw() {
    ctx.fillStyle = '#7a1d12'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#8f2618';
    for (let i = 0; i < 12; i++) { ctx.beginPath(); ctx.moveTo(W / 2, 130); ctx.arc(W / 2, 130, 900, i * Math.PI / 6 + this.t * 0.1, i * Math.PI / 6 + Math.PI / 12 + this.t * 0.1); ctx.fill(); }
    text('光荣榜', W / 2, 60, 56, '#ffd23f');
    starShape(W / 2 - 110, 120, 18);
    text(save.stars + '   ' + rankName(save.stars), W / 2 + 10, 122, 30, '#fff');
    games().forEach((a, i) => {
      const { cx, cy } = place(i);
      const b = save.best[a.id] || 0;
      const m = MEDAL[b];
      ctx.fillStyle = '#e8322b'; ctx.fillRect(cx - 14, cy - 74, 12, 36); ctx.fillStyle = '#ffd23f'; ctx.fillRect(cx + 2, cy - 74, 12, 36);
      ctx.fillStyle = m.c; ctx.beginPath(); ctx.arc(cx, cy, 46, 0, Math.PI * 2); ctx.fill();
      ctx.lineWidth = 5; ctx.strokeStyle = m.s; ctx.stroke();
      if (b) icon(a.icon, cx, cy, 56); else text('?', cx, cy, 50, '#999', 'center', null);
      text(a.name, cx, cy + 66, 22, '#fff');
    });
  },
  tap(x, y) {
    games().forEach((a, i) => {
      const { cx, cy } = place(i);
      if (Math.hypot(cx - x, cy - y) < 60) {
        const b = save.best[a.id] || 0;
        say(b ? a.name + '，' + MEDAL[b].name + '牌！' : a.name + '，还没有奖牌，去玩一玩吧！');
      }
    });
  },
});
})();
