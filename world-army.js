'use strict';
// 军营世界：营地、训练场、菜园三个区。
(() => {
const speckle = (g, colors, n, x0, y0, x1, y1) => {
  for (let i = 0; i < n; i++) { g.fillStyle = colors[i % colors.length]; g.fillRect(randi(x0 / 4, x1 / 4 - 1) * 4, randi(y0 / 4, y1 / 4 - 1) * 4, 4, 4); }
};
function grass(g) {
  g.fillStyle = '#7cbf4a'; g.fillRect(0, 0, W, H);
  speckle(g, ['#6fb041', '#89c95a'], 900, 0, 0, W, H);
}
function flowers(g) { speckle(g, ['#ffffff', '#ffd23f', '#ff7aa8', '#ff5a3c'], 70, 0, 0, W, H); }

defWorld({
  id: 'army', name: '军营', icon: 'world.army', order: 1, colors: ['#8fd3ff', '#7cbf4a'],
  greet: '欢迎来到军营！点房子去玩吧！',
  zones: [
    {
      id: 'camp', name: '营地', icon: 'zone.camp',
      paint(g) { grass(g); flowers(g); },
      decor(t) {
        ctx.fillStyle = '#777'; ctx.fillRect(466, 200, 28, 8);
        ctx.fillStyle = '#9a9a9a'; ctx.fillRect(477, 70, 6, 134);
        chinaFlag(483, 72, 72, t * 4);
      },
    },
    {
      id: 'field', name: '训练场', icon: 'zone.field',
      paint(g) {
        grass(g);
        // 沙地操场和跑道线
        g.fillStyle = '#cfae72'; g.fillRect(24, 40, W - 48, 190); g.fillRect(24, 300, W - 48, 200);
        speckle(g, ['#c4a265', '#dabb82'], 500, 24, 40, W - 24, 230);
        speckle(g, ['#c4a265', '#dabb82'], 500, 24, 300, W - 24, 500);
      },
      decor(t) {
        [[300, 190], [509, 190], [718, 190]].forEach(([x, y], i) => {
          ctx.fillStyle = '#6b4a2b'; ctx.fillRect(x + 6, y - 56, 4, 60);
          ctx.fillStyle = i % 2 ? '#ffd23f' : '#e8322b';
          const w = 22 + Math.sin(t * 5 + i) * 4;
          ctx.fillRect(x + 10, y - 56, w, 16);
        });
      },
    },
    {
      id: 'farm', name: '菜园', icon: 'zone.farm', trees: [[345, 214], [650, 214], [880, 200], [150, 528], [930, 528]],
      paint(g) {
        grass(g); flowers(g);
        // 菜地和栅栏
        for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) {
          const x = 180 + c * 156, y = 350 + r * 58;
          g.fillStyle = '#6b4a2b'; g.fillRect(x, y, 132, 44);
          g.fillStyle = '#8a5a2b'; for (let k = 0; k < 3; k++) g.fillRect(x + 4, y + 6 + k * 13, 124, 6);
        }
        g.fillStyle = '#b07d48';
        for (let x = 140; x <= 800; x += 44) { g.fillRect(x, 322, 8, 26); if (x < 800) { g.fillRect(x, 328, 44, 5); g.fillRect(x, 338, 44, 5); } }
        // 池塘
        g.fillStyle = '#3d8fd6'; g.fillRect(120, 90, 180, 84); g.fillRect(136, 78, 148, 108);
      },
      decor(t) {
        const v = Object.values(VEG);
        for (let i = 0; i < 8; i++) {
          const x = 180 + (i % 4) * 156 + 66, y = 350 + Math.floor(i / 4) * 58;
          icon(v[i % v.length].icon, x - 32, y + 14, 40, { rot: Math.sin(t * 2 + i) * 0.06 });
          icon(v[i % v.length].icon, x + 32, y + 14, 40, { rot: Math.sin(t * 2 + i + 1) * 0.06 });
        }
        ctx.fillStyle = '#8fd3ff';
        for (let i = 0; i < 5; i++) ctx.fillRect(150 + i * 24 + Math.sin(t * 2 + i) * 6, 100 + (i % 3) * 26, 24, 4);
      },
    },
  ],
});
})();
