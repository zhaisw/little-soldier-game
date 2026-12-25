'use strict';
// 发射塔：穿航天服 → 坐电梯 → 倒计时 → 点火 → 六次分离 → 入轨，然后进驾驶舱。
// 发射过一次以后，进门可以选“坐火箭”或“从空间站出发”。
(() => {
defActivity({ id: 'launch', name: '发射塔', icon: 'act.launch', zone: 'space', order: 1, roof: '#5a6a9a', scenes: ['cockpit', 'planet'] });

// ================= 图标 =================
defIcon('launch.suit', [
  '...WWWWWWWW...',
  '..WWWggggWWw..',
  '.WWWWWWWWWWWw.',
  'WWWBBWWWWRRWWw',
  'WWWBBWWWWRRWWw',
  'WWgWWWWWWWWgWw',
  'WW.WDDDDDDw.Ww',
  'BB.WDLRYDDw.BB',
  '...WDDDDDDw...',
  '...WWWWWWWw...',
  '...WWWggWWw...',
  '...WWW..WWw...',
  '...WWW..WWw...',
  '...ggg..ggg...',
]);
defIcon('launch.boots', [
  '.WWWWw..WWWWw.',
  '.WWWWw..WWWWw.',
  '.BBBBB..BBBBB.',
  '.WWWWw..WWWWw.',
  '.WWWWw..WWWWw.',
  '.WWWWWw.WWWWWw',
  'WWWWWWwWWWWWWw',
  'WWWWWWwWWWWWWw',
  'DDDDDDDDDDDDDD',
  'DDDDDDDDDDDDDD',
]);
defIcon('launch.gloves', [
  '.WgWg....gWgW.',
  '.WgWg....gWgW.',
  '.WWWw....wWWW.',
  '.WWWwW..WwWWW.',
  '.WWWWW..WWWWW.',
  '.WWWWw..wWWWW.',
  '.WWWw....wWWW.',
  '.DDDD....DDDD.',
  '.BBBB....BBBB.',
  '.BBBB....BBBB.',
  '.WWWw....wWWW.',
]);
defIcon('launch.helmet', [
  '....WWWWWW....',
  '..WWWWRRWWWw..',
  '.WWWWWRRWWWWw.',
  '.WWNNNNNNNNWw.',
  'WWNNNNNNNNNNWw',
  'WWNbbNNNNNNNWw',
  'WWNbNNNNNNNNWw',
  'WWNNNNNNNNNNWw',
  'WWNNNNNNNbNNWw',
  '.WWNNNNNNNNWw.',
  '.WWWWWWWWWWww.',
  '..ggggggggggg.',
]);
defIcon('launch.sunhat', [
  '.....HHHH.....',
  '....HHCHHH....',
  '...HHCHHHHH...',
  '...HCHHHHHT...',
  '...RRRRRRRR...',
  '...RRRRRRRr...',
  '.HHHHHHHHHHHT.',
  'HHCHHHCHHHHHHT',
  '.TTTTTTTTTTTT.',
]);
defIcon('launch.umbrella', [
  '......Y.......',
  '....MMMMMM....',
  '..MMMMWWMMMM..',
  '.MMMMWWWWMMMM.',
  'MMMMMWWWWMMMMM',
  'M.MM.WTTW.MM.M',
  '......TT......',
  '......TT......',
  '......TT......',
  '......TT......',
  '...T..TT......',
  '...TTTT.......',
]);
defIcon('launch.slippers', [
  '..MMM....MMM..',
  '.MMMMM..MMMMM.',
  '.MMWMM..MMWMM.',
  '.MWMWM..MWMWM.',
  '.WMMMW..WMMMW.',
  '.WMMMW..WMMMW.',
  '.MMMMM..MMMMM.',
  '.MMMMM..MMMMM.',
  '.MMMMM..MMMMM.',
  '..MMM....MMM..',
]);
// 六次分离：每张图都是“这一步会发生什么”
defIcon('launch.tower', [
  '......RR......',
  '......RR..Y...',
  '......RR.YYY..',
  '.....RRRRY.Y..',
  '......OO......',
  '..............',
  '.....WWWW.....',
  '....WWWWWw....',
  '....WWWWWw....',
  '....WWWWWw....',
  '....BBBBBB....',
  '....WWWWWw....',
  '....WWWWWw....',
  '....WWWWWw....',
]);
defIcon('launch.booster', [
  '......RR......',
  '.....WWWw.....',
  '.....WWWw.....',
  '.....WWWw.....',
  '.W...WWWw...W.',
  'WWw..WWWw..WWw',
  'WWw..BBBB..WWw',
  'WWw..WWWw..WWw',
  'WWw..WWWw..WWw',
  'RRr..WWWw..RRr',
  'WWw..WWWw..WWw',
  '.D...DDDD...D.',
  'Y.....OO.....Y',
  'YY....OO....YY',
]);
defIcon('launch.stage', [
  '......WW......',
  '.....WWWw.....',
  '....WWWWWw....',
  '....BBBBBB....',
  '....WWWWWw....',
  '....DDDDDD....',
  '.....OYYO.....',
  '......OO......',
  '..............',
  '....WWWWWw....',
  '....RRRRRr....',
  '....WWWWWw....',
  '....WWWWWw....',
  '....DDDDDD....',
]);
defIcon('launch.fairing', [
  '...W......W...',
  '..WW......WW..',
  '.WWW..bb..WWw.',
  'WWWW.gbbg.WWWw',
  'WWWW.gggg.WWWw',
  'WWWW.gYYg.WWWw',
  'RRRR.gYYg.RRRr',
  'WWWW.gggg.WWWw',
  'WWWW.gggg.WWWw',
  '.WW...DD...WW.',
  '....WWWWWw....',
  '....BBBBBB....',
  '....WWWWWw....',
]);
defIcon('launch.ship', [
  '.....gggg.....',
  '.....gbbg.....',
  '....gggggg....',
  '...gggYYggg...',
  '...gggYYggg...',
  '....gggggg....',
  '....gggggg....',
  '.....DDDD.....',
  '..Y........Y..',
  '..............',
  '....WWWWWw....',
  '....BBBBBB....',
  '....WWWWWw....',
  '....WWWWWw....',
]);
defIcon('launch.panel', [
  '......gg......',
  '.....gbbg.....',
  '.....gggg.....',
  'BbB..gggg..BbB',
  'bBb..gYYg..bBb',
  'BbBDDgYYgDDBbB',
  'bBb..gggg..bBb',
  'BbB..gggg..BbB',
  '.....gggg.....',
  '......DD......',
]);
// 同行的小玩偶（真的航天员也会挂一个，飘起来就说明失重了）和飘浮小物件
defIcon('launch.bear', [
  '..TT......TT..',
  '.TTTT....TTTT.',
  '.TCTTTTTTTTCT.',
  '..TTTTTTTTTT..',
  '..TKTTTTTTKT..',
  '..TTTCCCCTTT..',
  '..TTTCKKCTTT..',
  '...TTTCCTTT...',
  '..TTRRRRRRTT..',
  '.TTTTCCCCTTTT.',
  '.TT.TCCCCT.TT.',
  '....TTTTTT....',
  '...TTT..TTT...',
]);
defIcon('launch.rabbit', [
  '...WW....WW...',
  '...WMW..WMW...',
  '...WMW..WMW...',
  '...WMW..WMW...',
  '...WWWWWWWW...',
  '..WWWWWWWWWW..',
  '..WKWWWWWWKW..',
  '..WMWWMMWWMW..',
  '...WWWWWWWW...',
  '..WWBBBBBBWW..',
  '.WWWWWWWWWWWW.',
  '....WWWWWW....',
  '...WWW..WWW...',
]);
defIcon('launch.panda', [
  '..DD......DD..',
  '.DDDWWWWWWDDD.',
  '.DWWWWWWWWWWD.',
  '..WDDWWWWDDW..',
  '..WDKDWWDKDW..',
  '..WDDWWWWDDW..',
  '..WWWWDDWWWW..',
  '...WWWWWWWW...',
  '..DDDGGGGDDD..',
  '.DDDWWWWWWDDD.',
  '.DD.WWWWWW.DD.',
  '....WWWWWW....',
  '...DDD..DDD...',
]);
defIcon('launch.dino', [
  '.....GGGGGG...',
  '....GGGGGGGG..',
  '....GWKGGGGG..',
  '....GGGGGGGG..',
  '.O..GGGWGWG...',
  '..OGGGG.......',
  '.OGGGGLLL.G...',
  'G.OGGGLLLGG...',
  'GGOGGGLLL.....',
  '.GGGGGLLL.....',
  '..GGGGGGG.....',
  '...GG.GG......',
  '...GGGGGG.....',
]);
defIcon('launch.drop', [
  '...bbbbb...',
  '.bbWWbbbbb.',
  '.bWWbbbbbB.',
  'bbWbbbbbbbB',
  'bbbbbbbbbbB',
  'bbbbbbbbbBB',
  '.bbbbbbbBB.',
  '.bbbbbbBBB.',
  '...BBBBB...',
]);
defIcon('launch.banana', [
  '..........TT..',
  '.........YYT..',
  '.........YYY..',
  '.........YYy..',
  '........YYYy..',
  '.......YYYYy..',
  '......YYYYy...',
  '....YYYYYyy...',
  '.YYYYYYYyy....',
  'TYYYYYyyy.....',
  '..yyyyy.......',
]);
defIcon('launch.pen', [
  '...........MM.',
  '..........MMMM',
  '.........wwMM.',
  '........YYww..',
  '.......YYYy...',
  '......YYYy....',
  '.....YYYy.....',
  '....YYYy......',
  '...YYYy.......',
  '..CCYy........',
  '..CCC.........',
  '.DC...........',
]);
defIcon('launch.dumpling', [
  '....CCCCCC....',
  '..CCWCWCWCCC..',
  '.CWCWCWCWCWCH.',
  'CCCCCCCCCCCCCH',
  'CCWWCCCCCCCCCH',
  'CCWCCCCCCCCCHH',
  '.CCCCCCCCCCHH.',
  '..HHHHHHHHHH..',
]);
defIcon('launch.station', [
  'BbB...gg...BbB',
  'bBb...gg...bBb',
  'BbB..WWWw..BbB',
  'bBbDDWbbwDDbBb',
  'BbB..WWWw..BbB',
  '.....WWWw.....',
  '.WWWWWWWWWWWw.',
  'WWbWWWYYWWWbWw',
  '.wwwwWWWwwwww.',
  '.....WWWw.....',
  'BbB..WWWw..BbB',
  'bBbDDWbbwDDbBb',
  'BbB..wwww..BbB',
]);
defIcon('launch.medal', [
  '..RRR....RRR..',
  '..RRRR..RRRR..',
  '...RRRRRRRR...',
  '....RRYYRR....',
  '....YYYYYY....',
  '..YYYNNNNYYy..',
  '..YYNNNWNNYy..',
  '.YYNNNWWWNNYy.',
  '.YYNNWWbWNNYy.',
  '.YYNRWWWNNNYy.',
  '.YYNNOWRNNNYy.',
  '..YYNNNNNNYy..',
  '..yYYNNNNYyy..',
  '....yyyyyy....',
]);
// 路上遇见的
defIcon('launch.bird', ['..WW....WW..', '.WWWW..WWWW.', 'WW..WWWW..WW', '....WWWW....', '....KWWOO...', '.....WW.....']);
defIcon('launch.plane', ['.B............', 'BB......WWW...', 'WBWWWWWWWbbW..', 'WWWWWWWWWWWWW.', '.wwwwwBBwwww..', '......BBB.....', '.......BBB....']);
defIcon('launch.balloon', ['...RRRRRR...', '..RRYRRYRR..', '.RRYRRRRYRR.', '.RRYRRRRYRR.', '.RRYRRRRYRR.', '..RRYRRYRR..', '...RRYYRR...', '....T..T....', '....TTTT....', '....HHHH....', '....TTTT....']);
defIcon('launch.sat', ['BbB.......BbB', 'bBb..YYY..bBb', 'BbBDDYyYDDBbB', 'bBb..YYY..bBb', 'BbB..www..BbB', '......D......', '.....www.....']);

// ================= 画图工具（发射和驾驶舱共用） =================
const LINE = '#2b1d14';
// 画 w×h 个小像素，用时放大
function px(w, h, paint) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  paint(c.getContext('2d')); return c;
}
const blit = (c, x, y, s) => { ctx.imageSmoothingEnabled = false; ctx.drawImage(c, x, y, c.width * s, c.height * s); };
const disc = (x, y, r, color) => { ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
function box(x, y, w, h, r, fill, line = 5) {
  ctx.fillStyle = fill; rr(x, y, w, h, r); ctx.fill();
  if (line) { ctx.lineWidth = line; ctx.strokeStyle = LINE; ctx.stroke(); }
}
// 发亮的外圈，提示点这里
function glow(x, y, w, h, t, r = 20) {
  const p = 5 + Math.sin(t * 6) * 4;
  ctx.lineWidth = 7; ctx.strokeStyle = '#ffd23f'; rr(x - p, y - p, w + p * 2, h + p * 2, r + p); ctx.stroke();
}
// 飞船内壁：整个画面涂满，中间留一个圆角大窗
function hull(x, y, w, h, r, color) {
  ctx.fillStyle = color; ctx.beginPath(); ctx.rect(0, 0, W, H);
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); ctx.fill('evenodd');
  ctx.lineWidth = 6; ctx.strokeStyle = '#8b94aa'; rr(x - 8, y - 8, w + 16, h + 16, r + 8); ctx.stroke();
  ctx.lineWidth = 10; ctx.strokeStyle = LINE; rr(x, y, w, h, r); ctx.stroke();
}
// 横向无缝星空，off 是滚动距离，dy 往下移
const STARS = px(W / 2, H / 2, g => {
  let a = 77; const r = n => { a = (a * 1103515245 + 12345) & 0x7fffffff; return Math.floor(a / 0x7fffffff * n); };
  for (let i = 0; i < 170; i++) {
    g.fillStyle = i % 9 ? ['#cfd8ff', '#ffffff', '#8f9ad6'][i % 3] : '#ffd23f';
    const s = i % 8 ? 1 : 2; g.fillRect(r(W / 2 - 2), r(H / 2 - 2), s, s);
  }
});
function drawStars(off = 0, alpha = 1, dy = 0) {
  ctx.save(); ctx.globalAlpha *= alpha;
  const x = -(((off % W) + W) % W), y = ((dy % H) + H) % H;
  for (const yy of y > 0 ? [y, y - H] : [0]) { blit(STARS, x, yy, 2); if (x < 0) blit(STARS, x + W, yy, 2); }
  ctx.restore();
}

// ================= 小航天员 =================
// 在小兵身上一层一层穿；按行画，自动补一圈描边
function layer(rows) {
  return px(16, 20, g => {
    const at = (x, y) => { const ch = (rows[y - 1] || '')[x - 1]; return ch && ch !== '.' ? ch : ''; };
    for (let y = 0; y < 20; y++) for (let x = 0; x < 16; x++) {
      const ch = at(x, y);
      if (ch) g.fillStyle = ICON_PAL[ch];
      else if (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1)) g.fillStyle = LINE;
      else continue;
      g.fillRect(x, y, 1, 1);
    }
  });
}
const blank = n => Array(n).fill('');
const FULL = ['suit', 'boots', 'gloves', 'helmet'];
const WEAR = {
  suit: layer([...blank(11),
    '..WWWWWWWWww..',
    '.WWWBBWWRRWWw.',
    '.WWWBBWWRRWww.',
    '..WWWWWWWWww..',
    '..WWWw..WWWw..',
    '..WWWw..WWWw..',
    '..WWWw..WWWw..']),
  boots: layer([...blank(16), '.BBBBB..BBBBB.', '.DDDDD..DDDDD.']),
  gloves: layer([...blank(12), 'BB..........BB', 'BB..........BB']),
  helmet: layer([
    '....WWWWWW....',
    '..WWWWRRWWWw..',
    '.WWWWWWWWWWWw.',
    '.WWggggggggWw.',
    '.WgSSSSSSSSgw.',
    'WWgSSSSSSSSgww',
    'WWgSKKSSKKSgww',
    'WWgSSSSSSSSgww',
    '.WgbSSrrSSbgw.',
    '.WWggggggggww.',
    '..WWWWWWWWww..']),
};
const dressed = {};
function astroSprite(worn) {
  const key = worn.join();
  return dressed[key] = dressed[key] || px(16, 20, g => {
    g.drawImage(SPR.me[0], 2, 2);
    FULL.forEach(k => { if (worn.includes(k)) g.drawImage(WEAR[k], 0, 0); });
  });
}
// 脚底中心在 (x, y)
function drawAstro(x, y, s, worn = FULL, rot = 0) {
  ctx.save(); ctx.translate(x, y - 10 * s); ctx.rotate(rot);
  blit(astroSprite(worn), -8 * s, -10 * s, s);
  ctx.restore();
}

// ================= 火箭 =================
const PAINTS = [
  { id: 'red', a: '#e8322b', b: '#a81f1a' }, { id: 'blue', a: '#3d7ad6', b: '#1f3f8a' },
  { id: 'orange', a: '#ff8c1a', b: '#cf641a' }, { id: 'green', a: '#4f9a3a', b: '#2f6b22' },
];
const S = 4;   // 火箭的一个像素
function tube(g, x, y, w, h) {   // 带描边和明暗的圆柱
  g.fillStyle = LINE; g.fillRect(x, y, w, h);
  g.fillStyle = '#fff'; g.fillRect(x + 1, y, w - 2, h);
  g.fillStyle = '#d3d8dc'; g.fillRect(x + w - 4, y, 3, h);
  g.fillStyle = '#8f98a3'; g.fillRect(x + w - 2, y, 1, h);
}
const bell = (g, x, y, w) => { g.fillStyle = LINE; g.fillRect(x, y, w, 3); g.fillStyle = '#4a4f5a'; g.fillRect(x + 1, y, w - 2, 2); };
function cone(g, w, h) {   // 圆头
  for (let i = 0; i < h; i++) {
    const half = Math.max(1, Math.round(w / 2 * Math.sqrt((i + 1) / h))), x = w / 2 - half, shade = Math.ceil(half / 2);
    g.fillStyle = LINE; g.fillRect(x, i, half * 2, 1);
    if (half > 1 && i) { g.fillStyle = '#fff'; g.fillRect(x + 1, i, half * 2 - 2, 1); g.fillStyle = '#d3d8dc'; g.fillRect(x + half * 2 - 1 - shade, i, shade, 1); }
  }
}
function makeRocket(p) {
  const band = (g, x, y, w, h) => { g.fillStyle = p.a; g.fillRect(x + 1, y, w - 2, h); g.fillStyle = p.b; g.fillRect(x + w - 4, y, 3, h); };
  const fairing = px(16, 20, g => { cone(g, 16, 9); tube(g, 0, 9, 16, 11); band(g, 0, 13, 16, 3); g.fillStyle = '#d3d8dc'; g.fillRect(7, 2, 1, 18); });
  const half = side => px(8, 20, g => { g.drawImage(fairing, side ? -8 : 0, 0); g.fillStyle = LINE; g.fillRect(side ? 0 : 7, 1, 1, 19); });
  return {
    tower: px(6, 12, g => { g.fillStyle = LINE; g.fillRect(2, 0, 2, 12); g.fillRect(1, 2, 4, 6); g.fillStyle = p.a; g.fillRect(2, 1, 2, 7); g.fillStyle = '#ffd23f'; g.fillRect(2, 8, 2, 2); g.fillStyle = LINE; g.fillRect(0, 10, 6, 2); }),
    fairing, left: half(0), right: half(1),
    stage2: px(14, 18, g => { tube(g, 0, 0, 14, 16); band(g, 0, 11, 14, 2); bell(g, 4, 15, 6); g.fillStyle = '#de2910'; g.fillRect(3, 4, 7, 5); g.fillStyle = '#ffde00'; g.fillRect(4, 5, 2, 2); }),
    stage1: px(14, 30, g => { tube(g, 0, 0, 14, 27); band(g, 0, 0, 14, 2); band(g, 0, 20, 14, 4); bell(g, 1, 27, 5); bell(g, 8, 27, 5); }),
    booster: px(6, 26, g => { cone(g, 6, 5); tube(g, 0, 5, 6, 18); g.fillStyle = p.a; g.fillRect(1, 17, 4, 3); bell(g, 1, 23, 4); }),
  };
}
const SHIP = px(12, 20, g => {
  const body = (x, y, w, h, c, d) => { g.fillStyle = LINE; g.fillRect(x, y, w, h); g.fillStyle = c; g.fillRect(x + 1, y + 1, w - 2, h - 2); g.fillStyle = d; g.fillRect(x + w - 3, y + 1, 2, h - 2); };
  body(4, 0, 4, 2, '#8f98a3', '#4a4f5a'); body(2, 1, 8, 6, '#d3d8dc', '#8f98a3');
  body(2, 6, 8, 3, '#8f98a3', '#4a4f5a'); body(1, 8, 10, 5, '#d3d8dc', '#8f98a3');
  g.fillStyle = '#8fd3ff'; g.fillRect(4, 3, 2, 2); g.fillStyle = '#ffd23f'; g.fillRect(4, 10, 2, 2);
  body(1, 12, 10, 6, '#fff', '#d3d8dc'); g.fillStyle = '#de2910'; g.fillRect(3, 14, 3, 2);
  g.fillStyle = LINE; g.fillRect(4, 18, 4, 2);
});
const PANEL = px(20, 7, g => {
  g.fillStyle = LINE; g.fillRect(0, 0, 20, 7);
  for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#3d7ad6' : '#1f3f8a'; g.fillRect(1 + i * 3, 1, 3, 5); }
  g.fillStyle = '#8fd3ff'; g.fillRect(1, 1, 18, 1);
});
function drawFlame(x, y, w, len, t) {
  [['#ff5a3c', 1, 1], ['#ff8c1a', 0.75, 0.8], ['#ffd23f', 0.5, 0.58], ['#fff', 0.25, 0.32]].forEach(([c, ww, ll], i) => {
    ctx.fillStyle = c;
    const n = 5, L = len * ll * (0.88 + 0.12 * Math.sin(t * 40 + i * 2 + x));
    for (let k = 0; k < n; k++) { const hw = Math.max(2, Math.round(w * ww / 2 * (1 - k / n) / 2) * 2); ctx.fillRect(x - hw, y + L * k / n, hw * 2, L / n + 1); }
  });
}
// 飞船，中心在 (x, y)，太阳翼张开 open 0..1
function drawShip(x, y, s, open) {
  if (open > 0) [-1, 1].forEach(d => {
    ctx.save(); ctx.translate(x + d * 5 * s, y + 5 * s); ctx.scale(d * open, 1); blit(PANEL, 0, -3.5 * s, s); ctx.restore();
  });
  blit(SHIP, x - 6 * s, y - 10 * s, s);
}
// 每个部件底边离火箭底部的高度（像素格）
const BASE = { booster: 0, stage1: 0, stage2: 28, fairing: 43, ship: 43, tower: 62 };
// (x, y) 是火箭底部中心；on 是还连着的部件
function drawRocket(art, x, y, on, fire, t, open) {
  const at = (c, dx, base) => blit(c, x + dx * S - c.width * S / 2, y - (base + c.height) * S, S);
  if (fire > 0) {
    if (on.has('stage1')) { drawFlame(x - 14, y - 4, 24, 100 * fire, t); drawFlame(x + 14, y - 4, 24, 100 * fire, t + 1); }
    else if (on.has('stage2')) drawFlame(x, y - BASE.stage2 * S, 26, 80 * fire, t);
    if (on.has('booster')) [-10, 10].forEach(d => drawFlame(x + d * S, y - 2, 20, 86 * fire, t + d));
  }
  if (!on.has('fairing')) drawShip(x, y - (BASE.ship + 10) * S, S, open);
  if (on.has('stage2')) at(art.stage2, 0, BASE.stage2 - 1);
  if (on.has('stage1')) at(art.stage1, 0, 0);
  if (on.has('booster')) { at(art.booster, -10, 0); at(art.booster, 10, 0); }
  if (on.has('fairing')) at(art.fairing, 0, BASE.fairing);
  if (on.has('tower')) at(art.tower, 0, BASE.tower);
}

const STAGES = [
  { id: 'tower', part: 'tower', ask: '按一按，逃逸塔分离！', after: '飞得很稳，不用逃逸塔啦！' },
  { id: 'booster', part: 'booster', ask: '助推器没油了，分离！', after: '变轻了，飞得更快！' },
  { id: 'stage', part: 'stage1', ask: '一级火箭，分离！', after: '二级火箭接着推！' },
  { id: 'fairing', part: 'fairing', ask: '打开整流罩！', after: '哇，看见太空啦！' },
  { id: 'ship', part: 'stage2', ask: '飞船和火箭分开！', after: '谢谢你，大火箭！' },
  { id: 'panel', ask: '张开太阳翼！', after: '晒太阳，就有电啦！' },
].map((s, i) => Object.assign(s, { x: 664 + (i % 2) * 136, y: 82 + Math.floor(i / 2) * 130, w: 122, h: 116 }));

// ================= 发射场 =================
const TIMES = [
  { id: 'morning', say: '早上好！', sky: ['#ffb7a0', '#ffe3b8'], dim: 0, stars: 0 },
  { id: 'noon', say: '天气真好！', sky: ['#6fc3f7', '#d8f1ff'], dim: 0, stars: 0 },
  { id: 'dusk', say: '太阳要下山啦！', sky: ['#7a4f9a', '#ff9a5c'], dim: 0.12, stars: 0.3 },
  { id: 'night', say: '星星出来啦！', sky: ['#141a3a', '#33407a'], dim: 0.3, stars: 1 },
];
const SITES = [
  { id: 'desert', say: '今天在沙漠发射！', far: '#d9a066', mid: '#e8bd7a', near: '#d9b77a', dot: '#c49a58' },
  { id: 'sea', say: '今天在海边发射！', far: '#3d9ad6', mid: '#2f7fc0', near: '#efd9a0', dot: '#d9b77a' },
  { id: 'hill', say: '今天在大山里发射！', far: '#6a9a6a', mid: '#4f8a3f', near: '#7cbf4a', dot: '#5f9438' },
];
const RX = 250, GROUND = 452;   // 火箭的位置和发射台高度
function paintSite(site) {
  return px(W / 2, 220, g => {   // 高 440，画在 y=100..540
    const Y = v => (v - 100) / 2;
    const ridge = (c, base, amp, f) => { g.fillStyle = c; for (let x = 0; x < W / 2; x += 2) { const h = Math.round((Math.sin(x / f) + Math.sin(x / f * 2.7 + 1) * 0.4) * amp / 2) * 2; g.fillRect(x, Y(base) - h, 2, 220); } };
    if (site.id === 'sea') {
      g.fillStyle = site.far; g.fillRect(0, Y(350), W / 2, 100);
      g.fillStyle = site.mid; for (let i = 0; i < 40; i++) g.fillRect(i * 37 % 470, Y(360) + i * 13 % 28, 14, 1);
    } else { const hill = site.id === 'hill'; ridge(site.far, 350, hill ? 34 : 14, 38); ridge(site.mid, 390, hill ? 16 : 8, 23); }
    g.fillStyle = site.near; g.fillRect(0, Y(416), W / 2, 100);
    g.fillStyle = site.dot; for (let i = 0; i < 70; i++) g.fillRect(i * 83 % 480, Y(424) + i * 29 % 56, 4, 2);
    const plant = (x, y) => {
      const r = (c, a, b, w, h) => { g.fillStyle = c; g.fillRect(x + a, y + b, w, h); };
      if (site.id === 'desert') { r(LINE, -3, -21, 7, 21); r(LINE, -9, -16, 6, 9); r(LINE, 4, -18, 6, 9); r('#4f9a3a', -2, -20, 5, 20); r('#4f9a3a', -8, -15, 3, 6); r('#4f9a3a', -6, -11, 5, 3); r('#4f9a3a', 6, -17, 3, 6); r('#4f9a3a', 3, -13, 5, 3); }
      else if (site.id === 'sea') { r(LINE, -2, -28, 5, 28); r('#a8703a', -1, -28, 3, 28); [[-14, -31, 13], [2, -31, 13], [-10, -36, 9], [3, -36, 9]].forEach(([a, b, w]) => { r(LINE, a - 1, b - 1, w + 2, 6); r('#4f9a3a', a, b, w, 4); }); }
      else { r(LINE, -2, -8, 5, 8); r('#a8703a', -1, -8, 3, 8); [[-9, 19, -16], [-7, 15, -23], [-4, 9, -30]].forEach(([a, w, b]) => { r(LINE, a - 1, b - 1, w + 2, 9); r('#2f6b22', a, b, w, 7); }); }
    };
    plant(20, Y(440)); plant(405, Y(436)); plant(452, Y(452)); plant(345, Y(428));
    // 发射台
    g.fillStyle = LINE; g.fillRect(RX / 2 - 62, Y(GROUND), 170, 16);
    g.fillStyle = '#8f98a3'; g.fillRect(RX / 2 - 61, Y(GROUND) + 1, 168, 14);
    for (let i = 0; i < 14; i++) { g.fillStyle = i % 2 ? LINE : '#ffd23f'; g.fillRect(RX / 2 - 61 + i * 12, Y(GROUND) + 1, 12, 4); }
  });
}
// 塔架，电梯在里面上下
const TX = 356, TOP = 130, RISE = GROUND - 8 - 236;
function drawGantry(dy, arm) {
  ctx.fillStyle = LINE; ctx.fillRect(TX - 4, TOP - 14 + dy, 92, GROUND - TOP + 14);
  ctx.fillStyle = '#33405f'; ctx.fillRect(TX + 8, TOP - 2 + dy, 68, GROUND - TOP + 2);
  ctx.fillStyle = '#e8322b'; ctx.fillRect(TX, TOP - 10 + dy, 10, GROUND - TOP + 10); ctx.fillRect(TX + 74, TOP - 10 + dy, 10, GROUND - TOP + 10);
  for (let y = TOP - 10; y < GROUND; y += 54) ctx.fillRect(TX, y + dy, 84, 8);
  const w = 70 * arm;   // 登机桥
  if (w > 1) { ctx.fillStyle = LINE; ctx.fillRect(TX - w, 238 + dy, w, 22); ctx.fillStyle = '#ffd23f'; ctx.fillRect(TX - w, 242 + dy, w, 12); }
}
const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);

// 路上的小事件：from..to 是第几次分离之后可以出现
const EVENTS = {
  birds: { from: 1, to: 1, say: '小鸟，你们好！' }, balloon: { from: 1, to: 1, say: '热气球在招手！' }, plane: { from: 1, to: 1, say: '比飞机飞得还高！' },
  meteor: { from: 3, to: 5, say: '流星飞过去啦！' }, sat: { from: 3, to: 5, say: '一颗卫星在飞！' }, aurora: { from: 3, to: 5, say: '看，漂亮的极光！' },
};
// 各级（1..5）的设定
const FLOORS = [3, 4, 5, 6, 7];   // 电梯几层
const ODD = [0, 1, 2, 2, 3];      // 不该带的东西有几件
const HINT = [0, 0, 4, 5, 6];     // 等几秒才发亮；0 = 一开始就亮
const CARD = [{ x: 140, y: 110, w: 320, h: 320 }, { x: 500, y: 110, w: 320, h: 320 }];
const LIFT = { x: 620, y: 180, w: 200, h: 220 };
const NUM = { x: 560, y: 180, w: 220, h: 220 };
const FIRE = { x: 690, y: 300, r: 130 };
const mid = b => ({ x: b.x + b.w / 2, y: b.y + b.h / 2 });
const launched = () => (save.space || {}).launched || 0;

defScene('launch', {
  enter() {
    this.t = 0; this.err = 0; this.L = level() - 1;
    this.time = pickFresh('launch.time', TIMES); this.site = pickFresh('launch.site', SITES);
    this.paint = pickFresh('launch.paint', PAINTS); this.toy = pickFresh('launch.toy', ['bear', 'rabbit', 'panda', 'dino']);
    this.evs = [pickFresh('launch.ev1', ['birds', 'balloon', 'plane']), pickFresh('launch.ev2', ['meteor', 'sat', 'aurora'])];
    this.floats = pickFresh('launch.float', ['drop', 'banana', 'pen', 'dumpling'], 2);
    this.art = makeRocket(this.paint); this.ground = paintSite(this.site);
    this.on = new Set(['tower', 'booster', 'stage1', 'stage2', 'fairing']);
    this.fly = 0; this.alt = 0; this.fire = 0; this.shake = 0; this.open = 0; this.arm = 1; this.lift = 0;
    this.ry = this.restY(); this.bits = []; this.smoke = []; this.worn = []; this.want = null; this.ev = null; this.ready = false;
    if (launched()) { this.set('choose'); say('坐火箭，还是去空间站？'); }
    else this.startDress();
  },
  sig() { return [this.time.id, this.site.id, this.paint.id, this.toy, this.evs].join(); },
  set(phase) { this.phase = phase; this.pt = 0; this.nag = 0; },
  hinting() { const h = HINT[this.L]; return !h || this.nag > 0 || idle() > h; },
  // 6 秒没动就再说一遍
  remind(msg) { if (idle() > 6) { this.nag++; say(msg); } },
  wrong(msg) { this.err++; this.nag++; sfx.wrong(); say(msg); },

  // ----- 穿航天服 -----
  startDress() {
    this.set('dress');
    const odd = shuffle(['sunhat', 'umbrella', 'slippers']).slice(0, ODD[this.L]);
    const spots = shuffle([[190, 190], [190, 340], [330, 260], [630, 260], [770, 190], [770, 340], [890, 265]]);
    this.items = [...FULL, ...odd].map((id, i) => ({ id, x: spots[i][0], y: spots[i][1], fly: 0, wob: 0, got: false }));
    say(this.time.say + '先穿航天服。', { then: () => this.askWear() });
  },
  askWear() {
    this.want = FULL[this.worn.length];
    say({ suit: '点一点航天服！', boots: '再穿上航天靴！', gloves: '戴上航天手套！', helmet: '最后戴上头盔！' }[this.want]);
  },
  tapDress(x, y) {
    const it = this.items.find(i => !i.got && !i.fly && Math.abs(i.x - x) < 60 && Math.abs(i.y - y) < 60);
    if (!it || !this.want) return;
    if (it.id !== this.want) {
      it.wob = 0.6;
      this.wrong({ sunhat: '太空里不戴草帽哦！', umbrella: '太空里不下雨哦！', slippers: '拖鞋留在家里吧！' }[it.id] || '这个等一下再穿！');
      return;
    }
    it.fly = 0.001; this.want = null; sfx.pop();
  },
  up_dress(dt) {
    if (this.want && idle() > 6) { this.nag++; this.askWear(); }
    this.items.forEach(i => {
      i.wob = Math.max(0, i.wob - dt);
      if (!i.fly || i.got) return;
      i.fly += dt * 2.4;
      if (i.fly < 1) return;
      i.got = true; this.worn.push(i.id); this.nag = 0; sfx.win(); starBurst(480, 260);
      if (this.worn.length < FULL.length) this.askWear();
      else say('哇，小小航天员！', { then: () => this.startLift() });
    });
  },

  // ----- 电梯 -----
  startLift() {
    this.set('lift'); this.floor = 1; this.hold = false; this.riding = false;
    say(this.site.say, { then: () => { this.riding = true; say('按住箭头，坐电梯！'); } });
  },
  up_lift(dt) {
    const n = FLOORS[this.L];
    if (!this.riding || this.floor >= n) return;
    if (!this.hold) { this.remind('按住箭头，不要松手！'); return; }
    this.lift = Math.min(1, this.lift + dt * 0.75 / (n - 1));
    const f = 1 + Math.floor(this.lift * (n - 1) + 0.001);
    if (f === this.floor) return;
    this.floor = f; tone(500 + f * 60, 0.12, 'square', 0.05);
    if (f < n) say(NUM_ZH[f] + '楼！');
    else { this.hold = false; say(NUM_ZH[f] + '楼到啦，进飞船！', { then: () => this.startCount() }); }
  },

  // ----- 倒计时 -----
  startCount() {
    this.set('count'); this.n = 10; this.nums = [];
    if (this.L > 0) {
      const order = Array.from({ length: 10 }, (_, i) => 10 - i);
      const sums = shuffle(order.slice()).slice(0, [0, 0, 0, 3, 5][this.L]);
      this.nums = (this.L > 1 ? shuffle(order) : order).map((n, i) => {
        let label = String(n);
        if (sums.includes(n)) {
          const a = randi(1, Math.max(1, n - 1)), b = randi(1, 10);
          label = n === 1 || (this.L === 4 && Math.random() < 0.5) ? `${n + b}-${b}` : `${a}+${n - a}`;
        }
        return { n, label, x: 456 + (i % 5) * 98, y: 176 + Math.floor(i / 5) * 128, w: 90, h: 112, off: false };
      });
    }
    say('倒计时！从十数到一！');
  },
  tapCount(x, y) {
    const hit = this.nums.length ? this.nums.find(b => !b.off && inside(b, x, y)) : inside(NUM, x, y) && { n: this.n };
    if (!hit) return;
    if (hit.n !== this.n) { this.wrong('找一找，' + NUM_ZH[this.n] + '在哪里？'); return; }
    hit.off = true; this.nag = 0; tone(330 + (10 - this.n) * 45, 0.16, 'square', 0.06);
    say(NUM_ZH[this.n] + '！'); this.n--;
    if (!this.n) { this.set('ignite'); say('按大红按钮，点火！', { queue: true }); }
  },
  up_count(dt) { this.arm = Math.max(0, this.arm - dt * 0.6); this.remind(NUM_ZH[this.n] + '在哪里？点一点！'); },
  up_ignite() { this.remind('按大红按钮，点火！'); },

  // ----- 升空和分离 -----
  startFly() {
    this.set('fly'); this.stage = 0; this.arm = 0; this.fire = 0.4; this.shake = 1;
    this.snd = sfxLoop('rocket'); say('点火！起飞！');
    burst(RX, GROUND, ['#ffd23f', '#ff8c1a', '#fff'], 30, 320);
    later(6, () => this.askStage());
  },
  askStage() { this.ready = true; say(STAGES[this.stage].ask); },
  tapFly(x, y) {
    if (this.ev && Math.hypot(this.ev.x - x, this.ev.y - y) < 80) { starBurst(this.ev.x, this.ev.y); sfx.pop(); return; }
    const i = STAGES.findIndex(b => inside(b, x, y)); if (i < 0) return;
    if (i < this.stage || !this.ready) { sfx.tap(); return; }
    if (i !== this.stage) { this.wrong('不对哦，再找一找！'); return; }
    this.ready = false; this.nag = 0; this.separate(STAGES[i]);
    say(STAGES[i].after, { then: () => this.nextStage() });
  },
  nextStage() {
    this.stage++;
    if (this.stage === STAGES.length) { later(1.2, () => this.startOrbit()); return; }
    const k = this.evs.find(k => this.stage >= EVENTS[k].from && this.stage <= EVENTS[k].to);
    if (!k) { later(1.4, () => this.askStage()); return; }
    this.evs = this.evs.filter(e => e !== k); this.ev = { k, t: 0, x: -80, y: 150 };
    say(EVENTS[k].say, { then: () => later(1, () => this.askStage()) });
  },
  separate({ id, part }) {
    const A = this.art, { x, y } = this.rocketAt();
    const drop = (c, dx, base, vx, vy, vr) => this.bits.push({ c, x: x + dx * S, y: y - (base + c.height / 2) * S, vx, vy, vr, r: 0 });
    this.on.delete(part); tone(180, 0.25, 'square', 0.08, 60); this.shake = 0.6;
    if (id === 'tower') drop(A.tower, 0, BASE.tower, 60, -330, 1);
    if (id === 'booster') { drop(A.booster, -10, 0, -90, 60, -1.2); drop(A.booster, 10, 0, 90, 60, 1.2); }
    if (id === 'stage') drop(A.stage1, 0, 0, -14, 90, -0.3);
    if (id === 'fairing') { drop(A.left, -4, BASE.fairing, -120, 40, -1.1); drop(A.right, 4, BASE.fairing, 120, 40, 1.1); }
    if (id === 'ship') { drop(A.stage2, 0, BASE.stage2, 10, 80, 0.25); this.fire = 0; this.snd.set(0.06); }
    if (id === 'panel') { this.open = 0.01; [523, 659, 784].forEach((f, i) => tone(f, 0.25, 'triangle', 0.07, 0, i * 0.15)); }
  },
  // 让剩下的部件停在画面中间时，火箭底部的 y
  restY() {
    const on = this.on, low = on.has('stage1') ? 0 : on.has('stage2') ? BASE.stage2 : BASE.ship;
    return 262 + (low + (on.has('tower') ? 74 : 63)) / 2 * S;
  },
  // 离地后慢慢移到画面中间
  rocketAt() {
    if (this.phase !== 'fly') return { x: RX, y: GROUND };
    const u = clamp((this.pt - 3) / 3, 0, 1), k = u * u * (3 - 2 * u);
    return { x: RX + 60 * k, y: (GROUND - Math.min(40, this.fly)) * (1 - k) + this.ry * k };
  },
  up_fly(dt) {
    if (this.on.has('stage2')) this.fire = Math.min(1, this.fire + dt * 0.6);
    this.fly += clamp((this.pt - 1.6) * 90, 0, 420) * dt;
    this.alt += (Math.min(1, Math.min(1, this.fly / 900) * 0.15 + this.stage * 0.17) - this.alt) * dt * 0.8;
    this.ry += (this.restY() - this.ry) * Math.min(1, dt * 1.8);
    if (this.fire) { this.snd.set(clamp(1 - this.alt * 0.75, 0.2, 1)); this.shake = Math.max(this.shake, 0.25 + 0.5 * Math.max(0, 1 - this.fly / 700)); }
    if (this.fly < 260 && this.smoke.length < 40) [-1, 1].forEach(d => this.smoke.push({ x: RX + d * rand(0, 30), y: rand(-10, 22), vx: d * rand(60, 200), s: rand(10, 22), life: rand(0.8, 1.6) }));
    if (this.open) this.open = Math.min(1, this.open + dt * 0.7);
    if (this.ready) this.remind(STAGES[this.stage].ask);
    const e = this.ev;
    if (e) { e.t += dt; e.x = -80 + e.t * 190; e.y = 150 + Math.sin(e.t * 2) * 24; if (e.x > 640) this.ev = null; }
  },

  // ----- 入轨，东西飘起来 -----
  startOrbit() {
    this.set('orbit'); this.snd.stop();
    save.space = Object.assign({}, save.space, { launched: launched() + 1 }); persist();
    this.things = [this.toy, ...this.floats].map((id, i) => ({ id, bx: 250 + i * 230, by: 190 + (i % 2) * 90, p: i * 2, x: 0, y: 0, got: 0 }));
    this.up_orbit(0);
    say('到太空啦！东西都飘起来了！', { then: () => say('抓住飘着的东西！') });
  },
  tapOrbit(x, y) {
    const o = this.things.find(o => !o.got && Math.hypot(o.x - x, o.y - y) < 72); if (!o) return;
    o.got = 0.01; sfx.pop(); starBurst(o.x, o.y);
    const n = this.things.filter(o => o.got).length;
    if (n < this.things.length) say(NUM_ZH[n] + '个！');
    else say('真棒！去驾驶舱吧！', { then: () => go('cockpit', { launched: true, mistakes: this.err }) });
  },
  up_orbit(dt) {
    this.things.forEach(o => {
      o.x = o.bx + Math.sin(this.t * 0.7 + o.p) * 60; o.y = o.by + Math.sin(this.t * 0.9 + o.p * 1.7) * 44;
      if (o.got) o.got = Math.min(1, o.got + dt * 2);
    });
    if (this.things.some(o => !o.got)) this.remind('抓住飘着的东西！');
  },
  up_choose() { this.remind('坐火箭，还是去空间站？'); },

  update(dt) {
    this.t += dt; this.pt += dt;
    this.shake = Math.max(0, this.shake - dt * 1.5);
    this['up_' + this.phase](dt);
    this.bits.forEach(b => { b.x += b.vx * dt; b.y += b.vy * dt; b.vy += (b.vy > 0 ? 130 : -60) * dt; b.r += b.vr * dt; });
    this.bits = this.bits.filter(b => b.y < H + 160 && b.y > -160);
    this.smoke.forEach(p => { p.x += p.vx * dt; p.s += 34 * dt; p.life -= dt; }); this.smoke = this.smoke.filter(p => p.life > 0);
  },

  // ================= 画面 =================
  draw() { this['dr_' + this.phase](); },
  dr_choose() {
    ctx.fillStyle = '#141a3a'; ctx.fillRect(0, 0, W, H); drawStars(this.t * 8);
    disc(W / 2, 1240, 780, '#3d7ad6');
    ctx.fillStyle = '#4f9a3a'; [[250, 505, 120], [610, 490, 160]].forEach(([x, y, w]) => ctx.fillRect(x, y, w, 14));
    [['act.launch', '坐火箭'], ['launch.station', '空间站']].forEach(([ic, label], i) => {
      const b = CARD[i];
      box(b.x, b.y, b.w, b.h, 26, '#33407a', 6); glow(b.x, b.y, b.w, b.h, this.t + i, 26);
      icon(ic, b.x + b.w / 2, b.y + b.h / 2 - 24 + Math.sin(this.t * 2.5 + i * 2) * 7, 180);
      text(label, b.x + b.w / 2, b.y + b.h - 38, 34, '#ffd23f');
    });
  },
  dr_dress() {
    // 更衣室：墙、窗、地板
    ctx.fillStyle = '#5b6b9a'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#66779f'; for (let x = 0; x < W; x += 80) ctx.fillRect(x, 0, 40, 430);
    box(396, 20, 168, 96, 12, this.time.sky[0]);
    ctx.save(); rr(399, 23, 162, 90, 10); ctx.clip(); if (this.time.stars) drawStars(0, this.time.stars);
    cloud(400 + (this.t * 6) % 200 - 40, 50, 0.25); icon('act.launch', 480, 76, 70); ctx.restore();
    ctx.fillStyle = '#8b94aa'; ctx.fillRect(0, 430, W, 110); ctx.fillStyle = '#7a839c'; for (let i = 0; i < 8; i++) ctx.fillRect(i * 120 + (i % 2) * 20, 452, 60, 8);
    ctx.fillStyle = LINE; ctx.fillRect(0, 426, W, 6);
    // 聚光和圆台
    ctx.fillStyle = 'rgba(255,240,180,0.18)'; ctx.beginPath(); ctx.moveTo(440, 116); ctx.lineTo(520, 116); ctx.lineTo(600, 440); ctx.lineTo(360, 440); ctx.fill();
    [[122, 26, 448, LINE], [116, 20, 444, '#ffd23f']].forEach(([a, b, y, c]) => { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(480, y, a, b, 0, 0, Math.PI * 2); ctx.fill(); });
    icon('launch.' + this.toy, 640, 424 - Math.abs(Math.sin(this.t * 3)) * 6, 60);
    drawAstro(480, 452 + Math.sin(this.t * 4) * 2, 13, this.worn);
    this.items.forEach(i => {
      if (i.got) return;
      let x = i.x, y = i.y, s = 84;
      if (i.fly) { x += (480 - x) * i.fly; y += (300 - y) * i.fly; s += 40 * i.fly; }
      else {
        const lit = i.id === this.want && this.hinting();
        box(x - 56, y - 56, 112, 112, 18, lit ? '#fff0b0' : '#c8d0e0');
        if (lit) glow(x - 56, y - 56, 112, 112, this.t);
        if (i.wob) x += Math.sin(i.wob * 40) * 7;
      }
      icon('launch.' + i.id, x, y, s);
    });
  },
  // 天空和发射场。火箭升多高，地面就往下退多少
  scenery(astroY) {
    const a = this.alt, dy = this.fly, k = clamp((a - 0.12) * 1.6, 0, 1), day = this.time.sky.map(rgb), high = this.time.id === 'night' ? day : [[31, 63, 138], [90, 130, 200]], space = [[11, 15, 38], [31, 40, 80]];
    // 先变深蓝，再变黑
    const tint = j => (k < 0.5 ? mix(day[j], high[j], k * 2) : mix(high[j], space[j], k * 2 - 1)), top = tint(0), low = tint(1);
    for (let i = 0; i < 9; i++) { ctx.fillStyle = `rgb(${mix(top, low, i / 8).map(Math.round)})`; ctx.fillRect(-6, i * 60, W + 12, 61); }
    drawStars(0, Math.max(this.time.stars * (1 - k), k), dy * 0.12);
    ctx.globalAlpha = 1 - k;
    if (k < 1) {
      disc(850, 70 + dy * 0.15, 38, this.time.id === 'night' ? '#f7e6b5' : '#ffd23f');
      [[80, 170, 0.6, 0.5], [540, 40, 0.5, 0.8], [420, -260, 0.9, 1], [20, -420, 1.1, 1.1], [500, -700, 0.8, 1.2]].forEach(([x, y, s, p]) => cloud(x + Math.sin(this.t * 0.2 + y) * 24, y + dy * p, s));
    }
    ctx.globalAlpha = 1;
    if (this.phase === 'fly' && a > 0.6) {   // 地球的弧线
      const y = H + 960 - (a - 0.6) * 343;
      disc(310, y, 908, '#8fd3ff'); disc(310, y, 900, '#3d7ad6');
    }
    if (dy > 560) return;
    blit(this.ground, 0, 100 + dy, 2);
    if (this.site.id === 'sea') { ctx.fillStyle = '#fff'; [0, 1, 2].forEach(i => ctx.fillRect(520 + i * 150 + Math.sin(this.t + i) * 20, 376 + i * 12 + dy, 40, 4)); }
    drawGantry(dy, this.arm);
    ctx.fillStyle = LINE; ctx.fillRect(875, 360 + dy, 5, 100); chinaFlag(880, 362 + dy, 56, this.t * 4);
    if (astroY) {
      ctx.fillStyle = LINE; ctx.fillRect(TX + 10, astroY - 78, 64, 84); ctx.fillStyle = '#f7e6b5'; ctx.fillRect(TX + 14, astroY - 74, 56, 76);
      drawAstro(TX + 42, astroY + 2, 3.4);
    }
  },
  outside(astroY) {
    ctx.save();
    if (this.shake) ctx.translate(Math.sin(this.t * 47) * this.shake * 5, Math.cos(this.t * 53) * this.shake * 5);
    this.scenery(astroY);
    if (this.time.dim && !this.fly) { ctx.fillStyle = `rgba(20,26,58,${this.time.dim})`; ctx.fillRect(-6, -6, W + 12, H + 12); }
    if (this.ev) this.drawEvent(this.ev);
    const r = this.rocketAt();
    drawRocket(this.art, r.x, r.y, this.on, this.fire, this.t, this.open);
    this.bits.forEach(b => { ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.r); blit(b.c, -b.c.width * S / 2, -b.c.height * S / 2, S); ctx.restore(); });
    this.smoke.forEach(p => { ctx.fillStyle = `rgba(255,255,255,${Math.min(0.85, p.life)})`; const s = Math.round(p.s / 4) * 4; ctx.fillRect(p.x - s, GROUND + p.y + this.fly - s, s * 2, s * 2); });
    ctx.restore();
  },
  drawEvent(e) {
    if (e.k === 'birds') [[0, 0], [-50, 26], [-50, -26], [-100, 48]].forEach(([dx, dy], i) => icon('launch.bird', e.x + dx, e.y + dy + Math.sin(this.t * 9 + i) * 5, 48));
    if (e.k === 'balloon') icon('launch.balloon', e.x, e.y + 20, 110, { rot: Math.sin(this.t * 3) * 0.05 });
    if (e.k === 'plane') icon('launch.plane', e.x, e.y, 130);
    if (e.k === 'sat') icon('launch.sat', e.x, e.y, 100, { rot: this.t * 0.4 });
    if (e.k === 'meteor') for (let i = 8; i >= 0; i--) { ctx.fillStyle = i < 2 ? '#fff' : i < 5 ? '#ffd23f' : 'rgba(255,140,26,0.6)'; const s = 18 - i * 1.7; ctx.fillRect(e.x - i * 17, e.y - i * 9, s, s); }
    if (e.k === 'aurora') {
      const on = clamp(Math.min(e.t, 3.6 - e.t), 0, 1) * 0.4;
      for (let i = 0; i < 38; i++) { ctx.fillStyle = i % 3 ? `rgba(120,240,170,${on})` : `rgba(190,130,255,${on})`; ctx.fillRect(i * 16, 110 + Math.sin(i * 0.4 + this.t * 1.5) * 30, 14, 150 + Math.sin(i + this.t * 2) * 26); }
    }
  },
  dr_lift() {
    const n = FLOORS[this.L], b = LIFT;
    this.outside(GROUND - 8 - this.lift * RISE);
    for (let f = 1; f <= n; f++) {   // 楼层灯
      const y = GROUND - 44 - (f - 1) / (n - 1) * RISE, on = f <= this.floor;
      box(TX + 94, y - 15, 36, 30, 8, on ? '#ffd23f' : '#4a4f5a', 3); text(String(f), TX + 112, y + 1, 20, on ? LINE : '#fff', 'center', null);
    }
    box(b.x, b.y, b.w, b.h, 30, this.hold ? '#2f6b22' : '#4f9a3a', 6);
    if (this.riding && !this.hold && this.floor < n) glow(b.x, b.y, b.w, b.h, this.t, 30);
    icon('ui.right', b.x + b.w / 2, b.y + b.h / 2 + (this.hold ? 6 : Math.sin(this.t * 5) * 6), 120, { rot: -Math.PI / 2 });
  },
  lamps(n) {   // 十盏灯，数一个亮一盏
    box(450, 84, 490, 62, 20, '#33405f', 5);
    for (let i = 0; i < 10; i++) {
      const x = 474 + i * 49, lit = i < 10 - n;
      disc(x, 115, 20, LINE); disc(x, 115, 15, lit ? (i < 6 ? '#8fd05a' : i < 9 ? '#ffd23f' : '#ff5a3c') : '#4a4f5a');
      if (lit) { ctx.fillStyle = '#fff'; ctx.fillRect(x - 8, 106, 6, 6); }
    }
  },
  dr_count() {
    this.outside(); this.lamps(this.n);
    if (!this.nums.length) {
      const b = NUM;
      box(b.x, b.y, b.w, b.h, 40, '#3d7ad6', 7); glow(b.x, b.y, b.w, b.h, this.t, 40);
      text(String(this.n), b.x + b.w / 2, b.y + b.h / 2 + 6, 130);
    }
    this.nums.forEach(b => {
      if (b.off) return;
      box(b.x, b.y, b.w, b.h, 18, '#3d7ad6', 5);
      if (b.n === this.n && this.hinting()) glow(b.x, b.y, b.w, b.h, this.t, 18);
      text(b.label, b.x + b.w / 2, b.y + b.h / 2 + 3, b.label.length > 3 ? 32 : b.label.length > 2 ? 36 : 52);
    });
  },
  dr_ignite() {
    this.outside(); this.lamps(0);
    const p = 1 + Math.sin(this.t * 6) * 0.05;
    ctx.save(); ctx.translate(FIRE.x, FIRE.y); ctx.scale(p, p);
    disc(0, 0, 126, LINE); disc(0, 0, 118, '#ffd23f'); disc(0, 0, 100, LINE); disc(0, 0, 94, '#a81f1a'); disc(0, -8, 86, '#e8322b');
    icon('act.launch', 0, -10, 120); ctx.restore();
  },
  dr_fly() {
    this.outside();
    // 高度表
    box(604, 84, 32, 376, 14, '#33405f', 5);
    ['#8fd3ff', '#3d7ad6', '#1f2850'].forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(610, 330 - i * 120, 20, 122); });
    icon('act.launch', 620, 440 - this.alt * 330, 50);
    STAGES.forEach((b, i) => {
      const did = i < this.stage || (b.part ? !this.on.has(b.part) : this.open > 0), lit = i === this.stage && this.ready && this.hinting();
      box(b.x, b.y, b.w, b.h, 20, did ? '#4f9a3a' : lit ? '#fff0b0' : '#5b6b9a');
      if (lit) glow(b.x, b.y, b.w, b.h, this.t);
      icon('launch.' + b.id, b.x + b.w / 2, b.y + b.h / 2, 92, { alpha: did || lit ? 1 : 0.8 });
      if (did) starShape(b.x + b.w - 20, b.y + 20, 15);
    });
  },
  dr_orbit() {
    // 舱内：舷窗外是转动的地球
    ctx.fillStyle = '#141a3a'; ctx.fillRect(0, 0, W, H); drawStars(this.t * 14);
    disc(480, 1010, 712, '#8fd3ff');
    ctx.save(); disc(480, 1010, 700, '#3d7ad6'); ctx.clip();
    for (let i = 0; i < 7; i++) {
      const x = ((i * 190 - this.t * 22) % 1330 + 1330) % 1330 - 190, y = 340 + (i * 47) % 70;
      ctx.fillStyle = '#4f9a3a'; ctx.fillRect(x, y, 120, 34); ctx.fillRect(x + 24, y - 18, 60, 76);
      ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.fillRect(x + 90, y + 14, 90, 12);
    }
    ctx.restore();
    hull(110, 60, 740, 370, 90, '#5b6b9a');
    [[60, 200], [60, 300], [900, 200], [900, 300]].forEach(([x, y], i) => box(x - 18, y - 18, 36, 36, 10, Math.sin(this.t * 3 + i * 2) > 0 ? ['#8fd05a', '#ffd23f', '#ff5a3c', '#8fd3ff'][i] : '#4a4f5a', 4));
    drawAstro(480 + Math.sin(this.t * 0.6) * 30, 450 + Math.sin(this.t * 0.8) * 14, 8, FULL, Math.sin(this.t * 0.5) * 0.25);
    this.things.forEach((o, i) => {
      const k = o.got;
      if (!k) disc(o.x, o.y, 60 + Math.sin(this.t * 5) * 5, 'rgba(255,210,63,0.25)');
      icon('launch.' + o.id, o.x + (390 + i * 90 - o.x) * k, o.y + (440 - o.y) * k, 92 - 20 * k, { rot: Math.sin(this.t * 0.8 + o.p) * 0.6 * (1 - k) });
    });
  },

  // ================= 操作 =================
  tap(x, y) {
    switch (this.phase) {
      case 'choose':
        if (inside(CARD[0], x, y)) { sfx.pop(); this.startDress(); }
        else if (inside(CARD[1], x, y)) { sfx.pop(); go('cockpit', { station: true }); }
        break;
      case 'dress': this.tapDress(x, y); break;
      case 'count': this.tapCount(x, y); break;
      case 'ignite': if (Math.hypot(x - FIRE.x, y - FIRE.y) < FIRE.r) this.startFly(); break;
      case 'fly': this.tapFly(x, y); break;
      case 'orbit': this.tapOrbit(x, y); break;
    }
  },
  down(x, y) { if (this.phase === 'lift' && this.riding && this.floor < FLOORS[this.L] && inside(LIFT, x, y)) this.hold = true; },
  up() { this.hold = false; },
  auto() {
    switch (this.phase) {
      case 'choose': return mid(CARD[0]);
      case 'dress': { const i = this.want && this.items.find(i => i.id === this.want); return i ? { x: i.x, y: i.y } : null; }
      case 'lift': return this.riding && this.floor < FLOORS[this.L] ? Object.assign(mid(LIFT), { hold: 2 }) : null;
      case 'count': return mid(this.nums.find(b => b.n === this.n) || NUM);
      case 'ignite': return FIRE;
      case 'fly': return this.ready ? mid(STAGES[this.stage]) : null;
      case 'orbit': { const o = this.things.find(o => !o.got); return this.pt > 1 && o ? { x: o.x, y: o.y } : null; }
    }
    return null;
  },
});

// 给 cockpit.js 用（两个文件同属一个活动）
window.spaceArt = { px, blit, disc, box, glow, hull, mid, drawStars, drawAstro, drawShip };
})();
