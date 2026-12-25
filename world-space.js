'use strict';
// 航天中心世界。目前一个区，以后可以再加。
(() => {
defWorld({
  id: 'space', name: '航天中心', icon: 'world.space', order: 2, colors: ['#141a3a', '#5b6585'],
  greet: '欢迎来到航天中心！去发射火箭吧！',
  zones: [
    {
      id: 'space', name: '航天中心', icon: 'zone.space', path: '#9aa3b8', pathDots: '#8b94aa', trees: false,
      paint(g) {
        // 夜空
        g.fillStyle = '#141a3a'; g.fillRect(0, 0, W, 190);
        g.fillStyle = '#1f2850'; g.fillRect(0, 110, W, 80);
        for (let i = 0; i < 90; i++) { g.fillStyle = i % 5 ? '#cfd8ff' : '#ffd23f'; g.fillRect(randi(0, W / 4) * 4, randi(0, 40) * 4, i % 7 ? 2 : 4, i % 7 ? 2 : 4); }
        // 水泥地面
        g.fillStyle = '#5b6585'; g.fillRect(0, 180, W, H - 180);
        g.fillStyle = '#525c7a';
        for (let y = 180; y < H; y += 48) for (let x = (y / 48 % 2) * 60; x < W; x += 120) g.fillRect(x, y, 58, 46);
        // 发射台
        g.fillStyle = '#2b1d14'; g.fillRect(596, 482, 288, 28);
        g.fillStyle = '#d3d8dc'; g.fillRect(600, 486, 280, 20);
        for (let x = 600; x < 880; x += 40) { g.fillStyle = '#ffd23f'; g.fillRect(x, 486, 20, 20); }
      },
      decor(t) {
        // 月亮和雷达
        ctx.fillStyle = '#f7e6b5'; ctx.beginPath(); ctx.arc(170, 76, 34, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#e0cc92'; ctx.fillRect(152, 62, 12, 12); ctx.fillRect(176, 84, 16, 10); ctx.fillRect(168, 48, 8, 8);
        ctx.fillStyle = '#4a4f5a'; ctx.fillRect(243, 400, 14, 76); ctx.fillRect(216, 470, 68, 14);
        ctx.save(); ctx.translate(250, 396); ctx.rotate(-0.5 + Math.sin(t * 0.8) * 0.5);
        ctx.fillStyle = '#d3d8dc'; ctx.strokeStyle = '#2b1d14'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(0, 0, 52, 0, Math.PI); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#e8322b'; ctx.fillRect(-3, -28, 6, 28); ctx.fillRect(-7, -34, 14, 10);
        ctx.restore();
        // 塔架和火箭
        ctx.fillStyle = '#a81f1a'; ctx.fillRect(800, 326, 12, 160); ctx.fillRect(842, 326, 12, 160);
        for (let y = 336; y < 480; y += 28) ctx.fillRect(800, y, 54, 7);
        icon('zone.space', 726, 404, 164);
        const puff = (t * 0.6) % 1;
        ctx.fillStyle = `rgba(255,255,255,${0.5 * (1 - puff)})`;
        [-46, 44].forEach(dx => { ctx.beginPath(); ctx.arc(726 + dx * (1 + puff), 474 - puff * 16, 12 + puff * 18, 0, Math.PI * 2); ctx.fill(); });
        if (Math.sin(t * 5) > 0) { ctx.fillStyle = '#ff5a3c'; ctx.fillRect(821, 314, 12, 12); }
      },
    },
  ],
});
})();
