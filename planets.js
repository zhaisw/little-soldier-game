'use strict';
// 八大行星：一个通用框架 + 八份数据和八个小互动。进入：go('planet', {id})。
// 流程：看大图（和地球比大小）→ 点它听第一句 → 出发 → 小互动里听后两句 → 点火箭回驾驶舱。
// 离开用 go('cockpit', {from, stars})，不调用 done（结算由驾驶舱做）；驾驶舱还是占位时才自己结算。
(() => {
const TAU = Math.PI * 2;
const ORDER = ['mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune'];
const NTH = ['第一个', '第二个', '第三个', '第四个', '第五个', '第六个', '第七个', '第八个'];
const num = n => (n <= 10 ? NUM_ZH[n] : '十' + NUM_ZH[n - 10]);

// ---------- 球面像素画 ----------
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
function noise(x, y) {
  const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
const hex = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16));
const pal = list => list.map(hex);
// 用经纬度单位向量取噪声，经度接缝处不会断开
const n3 = (lat, lon, f) => noise(Math.cos(lat) * Math.cos(lon) * f + lat * f, Math.cos(lat) * Math.sin(lon) * f + 17);
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));

const CRATERS = Array.from({ length: 34 }, (_, i) => [hash(i, 1) * 2.4 - 1.2, hash(i, 2) * TAU, 0.06 + hash(i, 3) * 0.14]);
const MERC = pal(['#9a948c', '#aaa49b', '#7f7a73', '#c4beb4', '#625e59']);
const VENUS = pal(['#f0cf7a', '#e6b85a', '#f8e3a6', '#d99f45']);
const MARS = pal(['#cf5a2e', '#b8482a', '#e0713c', '#8f3a24', '#f4ece2', '#ff9a5a']);
const JUP = pal(['#d9b38c', '#b07a52', '#efe0c4', '#c8946a', '#e8d1ae', '#9c6844', '#d94a2a', '#f08a5a']);
const SAT = pal(['#e8d29a', '#d4b574', '#f2e2b4', '#c4a266']);
const URA = pal(['#9fe0e0', '#8fd4d8', '#b4ecea']);
const NEP = pal(['#3660c8', '#2c4ea8', '#4a7ade', '#e8f2ff', '#1f3a86']);

// 地球：粗略的大陆轮廓（经度, 纬度）
const LANDS = [
  // 欧亚
  [[-10, 36], [-10, 44], [-2, 49], [5, 58], [15, 70], [40, 68], [70, 73], [105, 77], [140, 73], [180, 68], [170, 60], [155, 58], [140, 54], [135, 43], [129, 35], [122, 39], [122, 30], [115, 22], [108, 19], [106, 9], [100, 3], [98, 9], [92, 22], [85, 20], [80, 8], [73, 20], [66, 25], [57, 25], [52, 17], [43, 13], [34, 29], [36, 36], [27, 37], [23, 36], [15, 39], [8, 44], [0, 39]],
  // 非洲
  [[-17, 15], [-10, 30], [-5, 35], [10, 37], [20, 32], [32, 31], [35, 24], [43, 12], [51, 11], [40, -5], [40, -16], [33, -27], [20, -35], [14, -23], [9, -2], [8, 4], [-8, 4], [-17, 12]],
  // 北美
  [[-168, 66], [-156, 71], [-120, 70], [-95, 72], [-80, 70], [-60, 55], [-55, 47], [-70, 43], [-76, 35], [-81, 25], [-84, 30], [-97, 27], [-97, 18], [-87, 21], [-83, 10], [-79, 8], [-95, 16], [-106, 23], [-115, 30], [-124, 40], [-124, 49], [-135, 58], [-150, 60], [-165, 55]],
  // 南美
  [[-79, 8], [-62, 11], [-50, 0], [-35, -7], [-40, -22], [-53, -34], [-65, -43], [-72, -53], [-75, -45], [-70, -30], [-70, -18], [-81, -5]],
  // 澳洲
  [[114, -22], [122, -17], [130, -12], [137, -12], [142, -11], [146, -19], [153, -27], [150, -37], [140, -38], [131, -32], [115, -34]],
  // 格陵兰
  [[-55, 60], [-43, 60], [-22, 70], [-20, 81], [-60, 81], [-55, 70]],
  // 南极
  [[-180, -68], [-90, -72], [0, -69], [90, -66], [180, -68], [180, -90], [-180, -90]],
];
const EARTH = pal(['#2f7fd6', '#3a8ee0', '#4fa83c', '#3f9032', '#d9b45a', '#f4f8ff']);
let earthMap = null;
function landAt(lat, lon) {   // 返回 0 海 1 陆地 2 冰
  if (!earthMap) {
    const c = document.createElement('canvas'); c.width = 180; c.height = 90;
    const g = c.getContext('2d');
    LANDS.forEach((p, i) => {
      g.fillStyle = i >= 5 ? '#00f' : '#f00'; g.beginPath();
      p.forEach(([x, y]) => g.lineTo((x + 180) / 2, (90 - y) / 2));
      g.closePath(); g.fill();
    });
    earthMap = g.getImageData(0, 0, 180, 90).data;
  }
  const x = Math.floor((wrap(lon) / TAU + 0.5) * 179.99), y = Math.floor(clamp(0.5 - lat / Math.PI, 0, 0.999) * 90);
  const i = (y * 180 + x) * 4;
  return earthMap[i + 3] < 128 ? 0 : earthMap[i + 2] > 128 ? 2 : 1;
}

const TEX = {
  mercury(lat, lon) {
    for (const [a, b, r] of CRATERS) {
      const dx = wrap(lon - b) * Math.cos(lat), dy = lat - a, d = Math.hypot(dx, dy);
      if (d < r) return d > r * 0.7 ? MERC[dy > 0 ? 3 : 4] : MERC[2];
    }
    return MERC[n3(lat, lon, 5) > 0.55 ? 1 : 0];
  },
  venus(lat, lon) {
    const s = Math.sin(lat * 9 + n3(lat, lon, 2.5) * 5 + lon);
    return VENUS[s > 0.6 ? 2 : s < -0.7 ? 3 : n3(lat, lon, 6) > 0.5 ? 0 : 1];
  },
  earth(lat, lon) {
    const l = landAt(lat, lon);
    if (l === 2 || Math.abs(lat) > 1.32) return EARTH[5];
    if (n3(lat * 2.2, lon, 4) > 0.76) return EARTH[5];   // 白云
    if (l) return EARTH[n3(lat, lon, 7) > 0.64 ? 4 : n3(lat, lon, 11) > 0.5 ? 3 : 2];
    return EARTH[n3(lat, lon, 3) > 0.5 ? 1 : 0];
  },
  mars(lat, lon) {
    if (Math.abs(lat) > 1.25) return MARS[4];
    const v = Math.hypot(wrap(lon + 0.5) * Math.cos(lat), lat - 0.3);
    if (v < 0.2) return v < 0.05 ? MARS[3] : MARS[5];   // 大火山
    if (Math.abs(lat + 0.15 - Math.sin(lon * 2) * 0.05) < 0.035 && Math.abs(wrap(lon - 0.35)) < 0.6) return MARS[3];   // 大峡谷
    const n = n3(lat, lon, 3);
    return MARS[n > 0.62 ? 3 : n > 0.5 ? 1 : n < 0.3 ? 2 : 0];
  },
  jupiter(lat, lon) {
    const d = Math.hypot(wrap(lon - 0.25) / 0.36, (lat + 0.38) / 0.17);
    if (d < 1) return JUP[d > 0.72 ? 7 : 6];
    if (d < 1.35) return JUP[2];
    const b = Math.floor((lat + Math.sin(lon * 7 + lat * 20) * 0.025 + n3(lat, lon, 8) * 0.07) * 7.5 + 20);
    return JUP[b % 6];
  },
  saturn(lat, lon) { return SAT[(Math.floor(lat * 8 + n3(lat, lon, 5) * 0.6 + 20)) % 4]; },
  uranus(lat) { return URA[lat > 0.9 ? 2 : Math.floor(lat * 5 + 20) % 2]; },
  neptune(lat, lon) {
    if (Math.hypot(wrap(lon + 0.4) / 0.3, (lat + 0.33) / 0.13) < 1) return NEP[4];
    if (n3(lat * 5, lon * 0.5, 3) > 0.74) return NEP[3];
    return NEP[Math.floor(lat * 4 + n3(lat, lon, 3) + 20) % 3];
  },
};

// 把星球画到小画布上，再放大，就是像素风。只在需要时重画
function globe(id, res) {
  const c = document.createElement('canvas'); c.width = c.height = res;
  const g = c.getContext('2d'), img = g.createImageData(res, res), tex = TEX[id];
  let lastRot = null;
  return {
    canvas: c,
    render(rot = 0, tilt = 0) {
      if (lastRot !== null && Math.abs(rot - lastRot) < 0.03) return c;
      lastRot = rot;
      const r = res / 2, cs = Math.cos(tilt), sn = Math.sin(tilt), d = img.data;
      for (let y = 0; y < res; y++) for (let x = 0; x < res; x++) {
        const px = (x + 0.5 - r) / r, py = (y + 0.5 - r) / r, q = px * px + py * py, i = (y * res + x) * 4;
        if (q > 1) { d[i + 3] = 0; continue; }
        const nz = Math.sqrt(1 - q), nx = px * cs + py * sn, ny = -px * sn + py * cs;
        const col = tex(Math.asin(clamp(-ny, -1, 1)), Math.atan2(nx, nz) + rot);
        const light = -px * 0.45 - py * 0.35 + nz * 0.82;
        const k = q > 0.93 ? 0.55 : light > 0.75 ? 1.06 : light > 0.35 ? 0.92 : 0.7;
        d[i] = col[0] * k; d[i + 1] = col[1] * k; d[i + 2] = col[2] * k; d[i + 3] = 255;
      }
      g.putImageData(img, 0, 0);
      return c;
    },
  };
}
function ringHalf(x, y, R, rot, front, thin) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  const bands = thin ? [[1.6, 0.06, '#dff'], [1.75, 0.02, '#bde']] : [[1.35, 0.12, '#a98f66'], [1.55, 0.22, '#e8d6a8'], [1.85, 0.05, '#6b5a48'], [2.02, 0.16, '#cbb48a']];
  bands.forEach(([k, w, col]) => {
    ctx.strokeStyle = col; ctx.lineWidth = w * R;
    ctx.beginPath(); ctx.ellipse(0, 0, R * k, R * k * 0.3, 0, front ? 0 : Math.PI, front ? Math.PI : TAU); ctx.stroke();
  });
  ctx.restore();
}
function drawPlanet(g, id, x, y, R, rot, tilt = 0) {
  const ring = id === 'saturn' ? [-0.3, false] : id === 'uranus' ? [1.71, true] : null;
  if (ring) ringHalf(x, y, R, ring[0], false, ring[1]);
  ctx.drawImage(g.render(rot, tilt), x - R, y - R, R * 2, R * 2);
  if (ring) ringHalf(x, y, R, ring[0], true, ring[1]);
}

// ---------- 数据 ----------
// size：直径相对地球；facts：三句话；rocky：能不能落地
const PLANETS = {
  mercury: { name: '水星', size: 0.38, rocky: true, dot: '#9a948c', facts: ['它离太阳最近，也最小。', '白天比烤箱还热！', '晚上比冰箱冷得多！'] },
  venus: { name: '金星', size: 0.95, rocky: true, dot: '#f0cf7a', facts: ['金星穿着厚厚的云衣。', '它是最热的行星！', '厚云像被子，热气跑不掉。'] },
  earth: { name: '地球', size: 1, rocky: true, dot: '#3a8ee0', facts: ['地球是我们的家。', '大海里有好多水。', '这里有空气，有生命。'] },
  mars: { name: '火星', size: 0.53, rocky: true, dot: '#cf5a2e', facts: ['火星是红色的星球。', '这里比冰箱冷得多！', '这是太阳系最高的火山！'] },
  jupiter: { name: '木星', size: 11.2, dot: '#d9b38c', facts: ['木星是最大的行星！', '大红斑是一场大风暴。', '这个风暴比地球还大！'] },
  saturn: { name: '土星', size: 9.45, dot: '#e8d29a', facts: ['土星有漂亮的大光环。', '光环是冰块和石头做的。', '土星是气体大星球。'] },
  uranus: { name: '天王星', size: 4, dot: '#9fe0e0', facts: ['天王星是蓝绿色的。', '它是躺着转的！', '它像皮球一样滚着走。'] },
  neptune: { name: '海王星', size: 3.9, dot: '#3660c8', facts: ['海王星离太阳最远。', '这里的风特别特别大！', '这里冷极了！'] },
};

// ---------- 公用小画 ----------
let t = 0, P = null;   // P：本局状态
const starsBg = Array.from({ length: 110 }, (_, i) => [hash(i, 7) * W, hash(i, 8) * H, i % 9 ? 2 : 4, hash(i, 9) * 6]);
function space() {
  ctx.fillStyle = '#141a3a'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#1b2350'; ctx.beginPath(); ctx.ellipse(W * 0.6, H * 0.5, 560, 150, -0.35, 0, TAU); ctx.fill();
  starsBg.forEach(([x, y, s, p]) => { ctx.fillStyle = Math.sin(t * 2 + p) > 0.6 ? '#ffd23f' : '#cfd8ff'; ctx.fillRect(x, y, s, s); });
  // 流星
  const k = (t * 0.22 + P.meteor) % 1;
  if (k < 0.25) { ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 3; const x = 900 - k * 1600, y = 30 + k * 400; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 50, y - 12); ctx.stroke(); }
}
function box(x, y, w, h, color, r = 8) {
  ctx.fillStyle = color; rr(x, y, w, h, r); ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = '#2b1d14'; ctx.stroke();
}
function disc(x, y, r, color, line = true) {
  ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  if (line) { ctx.lineWidth = 4; ctx.strokeStyle = '#2b1d14'; ctx.stroke(); }
}
function astronaut(x, y, frame, face = 1, kind = 'me') {
  drawSoldier(kind, x, y, 6, frame, face);
  ctx.fillStyle = 'rgba(190,230,255,0.28)'; ctx.beginPath(); ctx.arc(x, y - 72, 40, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.stroke();
}
function ship(x, y, rot = 0, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  const flame = 14 + Math.sin(t * 30) * 5;
  ctx.fillStyle = '#ff8c1a'; ctx.beginPath(); ctx.moveTo(-14, 40); ctx.lineTo(0, 46 + flame); ctx.lineTo(14, 40); ctx.fill();
  ctx.fillStyle = '#e8322b'; ctx.strokeStyle = '#2b1d14'; ctx.lineWidth = 4;
  [-1, 1].forEach(d => { ctx.beginPath(); ctx.moveTo(d * 18, 8); ctx.lineTo(d * 40, 42); ctx.lineTo(d * 16, 38); ctx.closePath(); ctx.fill(); ctx.stroke(); });
  ctx.fillStyle = '#eef1f4'; ctx.beginPath(); ctx.moveTo(0, -52); ctx.quadraticCurveTo(34, -18, 20, 40); ctx.lineTo(-20, 40); ctx.quadraticCurveTo(-34, -18, 0, -52); ctx.fill(); ctx.stroke();
  disc(0, -6, 14, '#8fd3ff');
  ctx.restore();
}
function glow(x, y, r) {   // 闪动的提示圈
  ctx.strokeStyle = `rgba(255,210,63,${0.55 + Math.sin(t * 8) * 0.4})`; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.arc(x, y, r + Math.sin(t * 6) * 5, 0, TAU); ctx.stroke();
}
function hand(x, y) { icon('ui.hand', x + 20, y + 30 + Math.sin(t * 6) * 8, 64); }
const flash = () => P.hint > 0;

// ---------- 流程 ----------
let token = 0;
function talk(lines, then) {
  P.talking = true;
  const mine = ++token, p = P;
  lines.forEach((s, i) => say(s, {
    queue: i > 0,
    then: i === lines.length - 1 ? () => { if (p !== P || mine !== token) return; P.talking = false; if (then) then(); } : undefined,
  }));
}
function order(line) { P.line = line; }   // 当前指令：6 秒没动就重说
function chime() { tone(660, 0.1, 'square', 0.05); tone(990, 0.16, 'square', 0.05, 0, 0.09); }
function fact(i, then, before = [], after = []) {
  P.heard = Math.max(P.heard, i + 1);
  chime();
  talk([...before, PLANETS[P.id].facts[i], ...after], then);
}
function oops(line) { P.mistakes++; sfx.wrong(); talk([line]); }
function finish() {
  P.phase = 'home'; order('点火箭，回飞船。');
  talk([P.line]);
  burst(W / 2, 200, ['#ffd23f', '#fff', '#8fd3ff'], 40, 360);
}
function leave() {
  if (P.left) return;
  P.left = true; sfx.go();
  const stars = P.mistakes <= 1 ? 3 : P.mistakes <= 4 ? 2 : 1;
  if (scenes.cockpit && !scenes.cockpit.stub) go('cockpit', { from: P.id, stars });
  else done({ title: PLANETS[P.id].name + '探险成功！', stars });
}
function startPlay() {
  P.phase = 'play'; P.skip = true; sfx.go();
  const info = PLANETS[P.id];
  P.game.start(info.rocky ? (P.id === 'earth' ? [] : ['我们降落啦！']) : ['这里没有地面。', '我们坐飞船飘着看。']);
}

// ---------- 八个小互动 ----------
// 每个：start(开场白) update(dt) draw() tap/down/move/up auto()
const GAMES = {};

// 水星：按住走到亮面和暗面，看温度计
GAMES.mercury = () => {
  const flip = Math.random() < 0.5;   // 太阳在左还是右
  const hotFirst = Math.random() < 0.5;
  const sunX = flip ? 860 : 190, hotX = flip ? 760 : 240, coldX = flip ? 240 : 760;
  const goals = hotFirst ? ['hot', 'cold'] : ['cold', 'hot'];
  const craters = Array.from({ length: 9 }, () => [randi(60, 900), randi(350, 450), randi(22, 60)]);
  let x = W / 2, target = null, holding = false, step = 0, face = 1;
  const goalX = () => (goals[step] === 'hot' ? hotX : coldX);
  const ask = () => (goals[step] === 'hot' ? '走到亮亮的地方。' : '走到黑黑的地方。');
  return {
    sig: [flip, hotFirst, craters[0][0]].join(),
    start(open) { order(ask()); talk([...open, ask()]); },
    update(dt) {
      if (target !== null) {
        const d = target - x;
        if (Math.abs(d) > 4) { face = Math.sign(d); x += face * Math.min(Math.abs(d), (230 - level() * 10) * dt); }
        else if (!holding) target = null;
      }
      if (step < 2 && !P.talking && Math.abs(x - goalX()) < 80) {
        const g = goals[step++];
        starBurst(x, 300); target = null;
        fact(g === 'hot' ? 1 : 2, () => { if (step < 2) { order(ask()); talk([ask()]); } else finish(); });
      }
    },
    draw() {
      ctx.fillStyle = '#0b0f26'; ctx.fillRect(0, 0, W, H);
      starsBg.forEach(([sx, sy, s]) => { if (flip ? sx < 520 : sx > 440) { ctx.fillStyle = '#cfd8ff'; ctx.fillRect(sx, sy * 0.55, s, s); } });
      const gl = ctx.createRadialGradient(sunX, 110, 40, sunX, 110, 420);
      gl.addColorStop(0, 'rgba(255,200,80,0.75)'); gl.addColorStop(1, 'rgba(255,160,40,0)');
      ctx.fillStyle = gl; ctx.fillRect(0, 0, W, H);
      disc(sunX, 110, 66 + Math.sin(t * 3) * 3, '#ffd23f');
      hills(120, '#59544f', 300, 30);
      ctx.fillStyle = '#948e86'; ctx.fillRect(0, 320, W, 220);
      craters.forEach(([cx, cy, r]) => {
        ctx.fillStyle = '#c4beb4'; ctx.beginPath(); ctx.ellipse(cx, cy + 4, r, r * 0.36, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = '#69645e'; ctx.beginPath(); ctx.ellipse(cx, cy, r * 0.82, r * 0.27, 0, 0, TAU); ctx.fill();
      });
      // 暗面的阴影
      const g = ctx.createLinearGradient(360, 0, 600, 0);
      g.addColorStop(flip ? 0 : 1, 'rgba(5,8,30,0.72)'); g.addColorStop(flip ? 1 : 0, 'rgba(5,8,30,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 210, W, 330);
      if (step < 2) { if (flash() || level() === 1) glow(goalX(), 400, 56); icon('ui.star', goalX(), 400 + Math.sin(t * 4) * 6, 52); }
      astronaut(x, 420, target === null ? 0 : t * 8, face);
      // 温度计
      const k = clamp((x - coldX) / (hotX - coldX), 0, 1), temp = Math.round((-180 + 610 * k) / 10) * 10;
      box(446, 30, 68, 220, '#f7e6b5', 30);
      box(470, 52, 20, 150, '#fff', 10);
      ctx.fillStyle = k > 0.5 ? '#e8322b' : '#3d7ad6'; ctx.fillRect(473, 196 - 140 * k, 14, 140 * k + 6);
      disc(480, 210, 22, ctx.fillStyle);
      text(temp + '度', 480, 268, 30, k > 0.5 ? '#ff8c5a' : '#8fd3ff');
    },
    down(px) { holding = true; target = clamp(px, 120, 840); },
    move(px) { if (holding) target = clamp(px, 120, 840); },
    up() { holding = false; },
    auto() { return step < 2 && !P.talking ? { x: goalX(), y: 400 } : null; },
  };
};

// 金星：用手擦开浓云
GAMES.venus = () => {
  const clouds = document.createElement('canvas'); clouds.width = W; clouds.height = H;
  const g = clouds.getContext('2d');
  g.fillStyle = '#e6b85a'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 260; i++) {
    g.fillStyle = ['#f0cf7a', '#f8e3a6', '#d99f45', '#ecc468'][i % 4];
    g.beginPath(); g.ellipse(rand(0, W), rand(0, H), rand(40, 110), rand(16, 42), rand(-0.2, 0.2), 0, TAU); g.fill();
  }
  const kinds = shuffle(['volcano', 'lava', 'probe', 'mountain']).slice(0, level() >= 3 ? 4 : 3);
  const slots = shuffle([[200, 250], [420, 370], [620, 220], [790, 370]]);
  const things = kinds.map((k, i) => ({ k, x: slots[i][0] + randi(-30, 30), y: slots[i][1] + randi(-20, 20), found: false }));
  const R = level() >= 3 ? 56 : 72;
  let last = null, found = 0, saidHot = false, ending = false;
  function wipe(a, b) {
    g.globalCompositeOperation = 'destination-out';
    g.lineCap = 'round'; g.lineWidth = R * 2; g.strokeStyle = '#000'; g.beginPath(); g.moveTo(...a); g.lineTo(b[0] + 0.1, b[1]); g.stroke();
    things.forEach(o => {
      const dx = b[0] - a[0], dy = b[1] - a[1], k = clamp(((o.x - a[0]) * dx + (o.y - a[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1);
      if (!o.found && Math.hypot(a[0] + dx * k - o.x, a[1] + dy * k - o.y) < R * 0.7) {
        o.found = true; found++; starBurst(o.x, o.y - 30); chime();
        if (!P.talking && found < things.length && saidHot) say(num(found) + '！');
      }
    });
    if (Math.random() < 0.15) tone(rand(200, 400), 0.08, 'sine', 0.02);
  }
  function thing(o) {
    ctx.save(); ctx.translate(o.x, o.y);
    ctx.strokeStyle = '#2b1d14'; ctx.lineWidth = 4; ctx.lineJoin = 'round';
    const tri = (w, h, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(-w, 34); ctx.lineTo(-w * 0.2, -h); ctx.lineTo(w * 0.2, -h); ctx.lineTo(w, 34); ctx.closePath(); ctx.fill(); ctx.stroke(); };
    if (o.k === 'volcano') { tri(66, 36, '#8f4a2a'); [0, 1, 2].forEach(i => disc(Math.sin(t * 2 + i) * 8, -50 - ((t * 26 + i * 18) % 54), 9 + i * 2, '#cfc4b8', false)); ctx.fillStyle = '#ff5a1a'; ctx.fillRect(-12, -36, 24, 10); }
    else if (o.k === 'mountain') { tri(50, 46, '#a8603a'); ctx.translate(46, 10); tri(38, 24, '#8f4a2a'); }
    else if (o.k === 'lava') { ctx.fillStyle = '#ff5a1a'; ctx.beginPath(); ctx.ellipse(0, 10, 68, 30, 0, 0, TAU); ctx.fill(); ctx.stroke(); [-30, 6, 34].forEach((bx, i) => disc(bx, 10, 6 + Math.abs(Math.sin(t * 3 + i * 2)) * 7, '#ffd23f', false)); }
    else { disc(0, 0, 28, '#d3d8dc'); box(-44, 20, 88, 14, '#8f98a3'); box(-3, -52, 6, 26, '#4a4f5a', 2); disc(0, -54, 7, '#e8322b'); disc(0, -2, 10, '#8fd3ff'); }
    ctx.restore();
  }
  return {
    sig: things.map(o => o.k + o.x).join(),
    start(open) { order('用手指擦开云朵。'); talk([...open, '云太厚了！', P.line]); },
    update() {
      if (!saidHot && found >= 1 && !P.talking) { saidHot = true; order('再擦一擦，找找看。'); fact(1); }
      if (!ending && saidHot && found === things.length && !P.talking) { ending = true; order(''); fact(2, finish); }
    },
    draw() {
      const gr = ctx.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#b8581f'); gr.addColorStop(1, '#f0a03a');
      ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
      hills(40, '#a04a24', 250, 40); hills(300, '#7a3820', 330, 26);
      ctx.fillStyle = '#8a4226'; ctx.fillRect(0, 350, W, 190);
      ctx.fillStyle = '#6b301c'; for (let i = 0; i < 40; i++) ctx.fillRect(hash(i, 3) * W, 360 + hash(i, 4) * 170, 16, 8);
      things.forEach(thing);
      if (P.phase === 'play') {
        ctx.globalAlpha = 0.96; ctx.drawImage(clouds, 0, 0); ctx.globalAlpha = 1;
        const next = things.find(o => !o.found);
        if (next && (flash() || level() === 1)) { glow(next.x, next.y, 50); if (flash()) hand(next.x, next.y); }
      }
      things.forEach((o, i) => disc(420 + i * 44, 44, 14, o.found ? '#ffd23f' : '#a8703a'));
    },
    down(x, y) { last = [x, y]; wipe(last, last); },
    move(x, y) { if (last) { wipe(last, [x, y]); last = [x, y]; } },
    up() { last = null; },
    auto() {
      const o = things.find(o => !o.found);
      return o ? { path: [[o.x - 80, o.y - 30], [o.x + 80, o.y], [o.x - 60, o.y + 20]], time: 0.6 } : null;
    },
  };
};

// 地球：拖动转地球，找大海、陆地、中国
GAMES.earth = () => {
  const R = 200, cx = 480, cy = 255, earth = globe('earth', 100);
  const spots = { sea: { ask: '找一找大海，点蓝色。' }, land: { ask: '找一找陆地，点绿色。' }, home: { ask: '转一转，找找中国。' } };
  const list = [...shuffle(['sea', 'land']), 'home'];
  let rot = rand(0, TAU), step = 0, drag = null;
  const HOME_LL = [0.61, 1.83];   // 纬度、经度（弧度）
  function toScreen(lat, lon) {
    const a = wrap(lon - rot);
    return Math.cos(a) > 0.35 ? [cx + Math.sin(a) * Math.cos(lat) * R, cy - Math.sin(lat) * R] : null;
  }
  function at(x, y) {
    const px = (x - cx) / R, py = (y - cy) / R, q = px * px + py * py;
    if (q > 1) return null;
    return [Math.asin(-py), Math.atan2(px, Math.sqrt(1 - q)) + rot];
  }
  function pick(x, y) {
    const want = list[step], ll = at(x, y);
    if (!want || P.talking) return;
    const h = toScreen(...HOME_LL);
    const good = want === 'home' ? h && Math.hypot(x - h[0], y - h[1]) < 56
      : ll && (landAt(...ll) === (want === 'sea' ? 0 : 1));
    if (!good) { if (ll) oops(want === 'home' ? '再转一转地球。' : want === 'sea' ? '大海是蓝色的。' : '陆地是绿色的。'); return; }
    step++; starBurst(x, y);
    const next = () => { const s = spots[list[step]]; if (s) { order(s.ask); talk([s.ask]); } else finish(); };
    if (want === 'sea') fact(1, next);
    else if (want === 'land') { chime(); talk(['这是陆地，我们住这里。'], next); }
    else fact(2, next, ['这是中国！']);
  }
  return {
    sig: [list.join(), rot.toFixed(1)].join(),
    start(open) { order(spots[list[0]].ask); talk([...open, P.line]); },
    update(dt) { if (!drag && list[step] !== 'home') rot += dt * 0.12; },
    draw() {
      space();
      const m = t * 0.4;
      const moon = () => { disc(cx + Math.cos(m) * 330, cy + Math.sin(m) * 90, 34, '#d3d8dc'); disc(cx + Math.cos(m) * 330 - 10, cy + Math.sin(m) * 90 - 6, 8, '#a8aeb5', false); };
      if (Math.sin(m) < 0) moon();
      disc(cx, cy, R + 8, 'rgba(140,200,255,0.35)', false);
      ctx.drawImage(earth.render(rot), cx - R, cy - R, R * 2, R * 2);
      if (Math.sin(m) >= 0) moon();
      const h = toScreen(...HOME_LL);
      if (h) {
        chinaFlag(h[0] + 2, h[1] - 40, 40, t * 5); ctx.fillStyle = '#2b1d14'; ctx.fillRect(h[0] - 1, h[1] - 42, 5, 42);
        if (list[step] === 'home' && (flash() || level() === 1)) glow(h[0], h[1], 34);
      }
      list.forEach((k, i) => {
        const x = 872, y = 150 + i * 100, got = i < step;
        box(x - 44, y - 44, 88, 88, got ? '#ffd23f' : i === step ? '#f7e6b5' : '#8f98a3', 18);
        if (k === 'home') chinaFlag(x - 27, y - 18, 54, t * 4);
        else { disc(x, y, 28, k === 'sea' ? '#2f7fd6' : '#4fa83c'); ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; if (k === 'sea') { ctx.beginPath(); ctx.arc(x - 9, y, 9, Math.PI, 0); ctx.arc(x + 9, y, 9, Math.PI, 0, true); ctx.stroke(); } }
        if (got) icon('ui.star', x + 34, y - 32, 36);
      });
      if (step === 0 && flash()) hand(cx, cy);
    },
    down(x, y) { drag = { x, y, last: x, moved: 0 }; },
    move(x) { if (!drag) return; const d = x - drag.last; drag.last = x; drag.moved += Math.abs(d); rot -= d / R; },
    up(x, y, cancel) { if (drag && !cancel && drag.moved < 14) pick(x, y); drag = null; },
    auto() {
      if (P.talking || !list[step]) return null;
      if (list[step] === 'home') {
        const h = toScreen(...HOME_LL);
        if (h && Math.abs(h[0] - cx) < 100) return { x: h[0], y: h[1] };
        const d = clamp(-wrap(HOME_LL[1] - rot) * R, -250, 250);
        return { path: [[cx - d / 2, cy + 60], [cx + d / 2, cy + 60]], time: 0.5 };
      }
      const want = list[step] === 'sea' ? 0 : 1;
      for (let r = 0; r < R * 0.85; r += 14) for (let a = 0; a < TAU; a += 0.5) {
        const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r, ll = at(x, y);
        if (landAt(...ll) === want) return { x, y };
      }
      return { path: [[cx + 100, cy], [cx - 100, cy]], time: 0.5 };
    },
  };
};

// 火星：开火星车收集石头，再去看大火山
GAMES.mars = () => {
  const n = [3, 5, 7, 8, 9][level() - 1];
  const rocks = [];
  for (let i = 0; rocks.length < n && i < 400; i++) {
    const r = { x: randi(120, 840), y: randi(300, 450), got: false, s: randi(0, 2) };
    if (rocks.every(o => Math.hypot(o.x - r.x, o.y - r.y) > 80) && Math.hypot(r.x - 160, r.y - 420) > 110) rocks.push(r);
  }
  const volX = pickFresh('planet.mars.vol', [250, 700]);
  const car = { x: 160, y: 420, tx: null, ty: null, face: 1 };
  let got = 0, holding = false, saidCold = false, volcano = false, ending = false;
  const aim = (x, y) => { car.tx = clamp(x, 100, 860); car.ty = clamp(y, 300, 455); };
  return {
    sig: rocks.slice(0, 3).map(r => r.x).join() + volX,
    start(open) { order('开小车，捡石头。'); talk([...open, P.line]); },
    update(dt) {
      if (car.tx !== null) {
        const dx = car.tx - car.x, dy = car.ty - car.y, d = Math.hypot(dx, dy);
        if (d > 3) { const s = Math.min(d, 260 * dt); car.x += dx / d * s; car.y += dy / d * s; if (Math.abs(dx) > 3) car.face = Math.sign(dx); }
        else if (!holding) car.tx = null;
      }
      rocks.forEach(r => {
        if (r.got || Math.hypot(r.x - car.x, r.y - car.y) > 52) return;
        r.got = true; got++; sfx.pop(); starBurst(r.x, r.y - 20);
        if (!P.talking) say(num(got) + '！');
      });
      if (!saidCold && got >= Math.ceil(n / 2) && !P.talking) { saidCold = true; fact(1); }
      if (!volcano && saidCold && got === n && !P.talking) { volcano = true; order('点一点大火山。'); talk([P.line]); }
    },
    draw() {
      const gr = ctx.createLinearGradient(0, 0, 0, 300); gr.addColorStop(0, '#c9805a'); gr.addColorStop(1, '#f2c094');
      ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
      disc(volX > 480 ? 170 : 800, 70, 22, '#fff0d8', false);
      // 大火山：又宽又高的缓坡
      ctx.fillStyle = '#a8452a'; ctx.strokeStyle = '#2b1d14'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(volX - 300, 290); ctx.quadraticCurveTo(volX - 140, 210, volX - 60, 96); ctx.lineTo(volX - 24, 108); ctx.lineTo(volX + 22, 98); ctx.lineTo(volX + 60, 94); ctx.quadraticCurveTo(volX + 140, 210, volX + 300, 290); ctx.closePath(); ctx.fill(); ctx.stroke();
      hills(200, '#b8522c', 290, 16);
      ctx.fillStyle = '#cf5a2e'; ctx.fillRect(0, 290, W, 250);
      ctx.fillStyle = '#b8482a'; for (let i = 0; i < 60; i++) ctx.fillRect(hash(i, 5) * W, 300 + hash(i, 6) * 230, 20, 6);
      // 小尘卷风
      const dx = (t * 60) % 1200 - 100;
      for (let i = 0; i < 6; i++) { ctx.fillStyle = 'rgba(255,215,180,0.35)'; ctx.beginPath(); ctx.ellipse(dx + Math.sin(t * 8 + i) * 8, 300 - i * 16, 10 + i * 5, 7, 0, 0, TAU); ctx.fill(); }
      rocks.forEach(r => {
        if (r.got) return;
        if (flash() || level() === 1) glow(r.x, r.y, 30);
        box(r.x - 22, r.y - 14, 44, 30, ['#6b2c1c', '#8f98a3', '#d99f1c'][r.s], 13);
        ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fillRect(r.x - 10, r.y - 9, 10, 6);
      });
      // 火星车
      const { x, y, face } = car, roll = car.tx === null ? 0 : t * 12;
      box(x - 48, y - 42, 96, 30, '#eef1f4');
      box(x - 40, y - 64, 62, 10, '#3d7ad6', 3);
      box(x + face * 30 - 4, y - 80, 8, 40, '#8f98a3', 2);
      box(x + face * 30 - 13, y - 92, 26, 18, '#f7e6b5', 4);
      [-36, 0, 36].forEach(w => { disc(x + w, y - 6, 15, '#4a4f5a'); ctx.fillStyle = '#d3d8dc'; ctx.fillRect(x + w + Math.cos(roll) * 7 - 3, y - 6 + Math.sin(roll) * 7 - 3, 6, 6); });
      if (volcano && !ending) { glow(volX, 160, 70); hand(volX, 160); }
      box(330, 20, 300, 50, 'rgba(0,0,0,0.35)', 25);
      for (let i = 0; i < n; i++) disc(355 + i * (250 / Math.max(1, n - 1)), 45, 11, i < got ? '#ffd23f' : '#7a5a4a');
    },
    tap(x, y) {
      if (volcano && !ending && y < 280 && Math.abs(x - volX) < 220) { ending = true; order(''); starBurst(x, y); fact(2, finish); }
    },
    down(x, y) { if (volcano && y < 280) return; holding = true; aim(x, y); },
    move(x, y) { if (holding) aim(x, y); },
    up() { holding = false; },
    auto() {
      if (ending) return null;
      if (volcano) return P.talking ? null : { x: volX, y: 170 };
      const r = rocks.find(r => !r.got);
      return r && car.tx === null ? { x: r.x, y: r.y } : null;
    },
  };
};

// 木星：拖着飞船绕大红斑飞一圈
GAMES.jupiter = () => {
  const n = [5, 7, 9, 10, 12][level() - 1], cx = 480, cy = 265, rx = 320, ry = 160;
  const dir = Math.random() < 0.5 ? 1 : -1, a0 = rand(0, TAU);
  const marks = Array.from({ length: n }, (_, i) => { const a = a0 + dir * (i + 1) * TAU / (n + 1); return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });
  const pos = { x: cx + Math.cos(a0) * rx, y: cy + Math.sin(a0) * ry, a: 0 };
  let tx = pos.x, ty = pos.y, got = 0, half = false, ending = false, holding = false;
  return {
    sig: [dir, a0.toFixed(2)].join(),
    start(open) { order('拖着飞船，去追星星。'); talk([...open, P.line]); },
    update(dt) {
      const dx = tx - pos.x, dy = ty - pos.y, d = Math.hypot(dx, dy);
      if (d > 3) { const s = Math.min(d, 330 * dt); pos.x += dx / d * s; pos.y += dy / d * s; pos.a = Math.atan2(dx, -dy); }
      if (got < n && Math.hypot(pos.x - marks[got][0], pos.y - marks[got][1]) < 56) {
        starBurst(...marks[got]); got++; chime();
        if (!P.talking) say(num(got) + '！');
      }
      if (!half && got >= Math.ceil(n / 2) && !P.talking) { half = true; fact(1); }
      if (!ending && half && got === n && !P.talking) { ending = true; order(''); fact(2, finish); }
    },
    draw() {
      const cols = ['#d9b38c', '#b07a52', '#efe0c4', '#c8946a', '#e8d1ae', '#9c6844'];
      for (let i = -1; i < 12; i++) {
        ctx.fillStyle = cols[(i + 6) % 6]; ctx.beginPath(); ctx.moveTo(0, H);
        for (let x = 0; x <= W; x += 24) ctx.lineTo(x, i * 52 + Math.sin(x / 90 + i * 2 + t * (i % 2 ? 1 : -1)) * 10);
        ctx.lineTo(W, H); ctx.fill();
      }
      // 大红斑：一圈圈转的风暴
      ['#efe0c4', '#f08a5a', '#d94a2a', '#e8623a', '#c23c22', '#f08a5a'].forEach((c, i) => {
        ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(cx, cy, 240 - i * 38, 110 - i * 18, 0, 0, TAU); ctx.fill();
      });
      ctx.strokeStyle = 'rgba(255,240,220,0.7)'; ctx.lineWidth = 6;
      for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse(cx, cy, 190 - i * 42, 86 - i * 19, 0, t * (1 + i * 0.3) + i, t * (1 + i * 0.3) + i + 1.6); ctx.stroke(); }
      marks.forEach(([x, y], i) => {
        if (i < got) return;
        if (i === got && (flash() || level() < 3)) glow(x, y, 34);
        icon('ui.star', x, y, i === got ? 54 : 34, { alpha: i === got ? 1 : 0.6 });
      });
      ship(pos.x, pos.y, pos.a, 0.9);
    },
    down(x, y) { holding = true; tx = x; ty = y; },
    move(x, y) { if (holding) { tx = x; ty = y; } },
    up() { holding = false; },
    auto() { return got < n && Math.hypot(tx - marks[got][0], ty - marks[got][1]) > 5 ? { x: marks[got][0], y: marks[got][1] } : null; },
  };
};

// 土星：穿过光环数冰块
GAMES.saturn = () => {
  const lv = level(), n = lv === 1 ? randi(4, 5) : lv === 2 ? randi(6, 9) : randi(9, 12);
  const items = [];
  const total = n + (lv >= 3 ? 4 : 0);
  for (let i = 0; i < 600 && items.length < total; i++) {
    const o = { x: randi(130, 830), y: randi(140, 420), ice: items.length < n, got: false, p: rand(0, TAU) };
    if (items.every(q => Math.hypot(q.x - o.x, q.y - o.y) > (i < 400 ? 104 : 90))) items.push(o);
  }
  const need = items.filter(o => o.ice).length;
  let got = 0, first = false, ending = false;
  const where = o => [o.x + Math.sin(t * 0.7 + o.p) * 10, o.y + Math.cos(t * 0.9 + o.p) * 8];
  const g = globe('saturn', 90);
  return {
    sig: items.slice(0, 3).map(o => o.x).join() + need,
    start(open) { order(lv >= 3 ? '只数白白的冰块。' : '点一点冰块，数一数。'); talk([...open, P.line]); },
    update() {
      if (!ending && got === need && !P.talking) { ending = true; order(''); fact(2, finish, ['一共' + (need === 2 ? '两' : num(need)) + '块冰！']); }
    },
    draw() {
      space();
      ctx.globalAlpha = 0.9; drawPlanet(g, 'saturn', 800, -10, 170, 0); ctx.globalAlpha = 1;
      // 身边的光环：斜斜的碎石带
      ctx.save(); ctx.translate(480, 285); ctx.rotate(-0.1);
      [['#4a4466', 330], ['#6b5f7a', 250], ['#5a5070', 130]].forEach(([c, h]) => { ctx.fillStyle = c; ctx.globalAlpha = 0.55; ctx.fillRect(-600, -h / 2, 1200, h); });
      ctx.globalAlpha = 1;
      for (let i = 0; i < 140; i++) { ctx.fillStyle = i % 2 ? '#cbb48a' : '#9a8a78'; ctx.fillRect((hash(i, 11) * 1100 + t * (8 + i % 5 * 4)) % 1100 - 550, hash(i, 12) * 300 - 150, 6, 5); }
      ctx.restore();
      items.forEach(o => {
        const [x, y] = where(o);
        if (o.ice) {
          if (!o.got && (flash() || lv === 1)) glow(x, y, 40);
          ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t + o.p) * 0.25);
          box(-32, -30, 64, 60, o.got ? '#ffd23f' : '#cdeeff', 14);
          ctx.fillStyle = '#fff'; ctx.fillRect(-20, -20, 18, 10); ctx.fillRect(-20, -8, 8, 10);
          ctx.restore();
          if (o.got) text(String(o.no), x, y + 2, 34);
        } else { disc(x, y, 30, '#7a5a44'); disc(x - 8, y - 6, 8, '#5a4030', false); }
      });
      ship(70 + Math.sin(t) * 8, 440, 1.2, 0.8);
    },
    tap(x, y) {
      const o = items.find(o => { const [ox, oy] = where(o); return Math.hypot(x - ox, y - oy) < 48; });
      if (!o || o.got) return;
      if (!o.ice) { oops('这是石头，找冰块。'); return; }
      o.got = true; o.no = ++got; starBurst(x, y); tone(400 + got * 60, 0.14, 'square', 0.05);
      if (!first) { first = true; fact(1, undefined, [num(got) + '！']); }
      else if (!P.talking) say(num(got) + '！');
    },
    auto() {
      const o = items.find(o => o.ice && !o.got);
      if (!o) return null;
      const [x, y] = where(o); return { x, y };
    },
  };
};

// 天王星：拖动把飞船转到和星球一样斜
GAMES.uranus = () => {
  const side = Math.random() < 0.5 ? 1 : -1;   // 往哪边倒
  const tol = [0.32, 0.27, 0.22, 0.18, 0.15][level() - 1];
  // 先学一个斜一点的（地球），再学躺倒的（天王星）
  const rounds = [{ id: 'earth', a: side * 23 * Math.PI / 180 }, { id: 'uranus', a: side * 98 * Math.PI / 180 }];
  const gs = { earth: globe('earth', 70), uranus: globe('uranus', 80) };
  let i = 0, rot = -side * rand(0.7, 1.2), hold = 0, drag = false, ending = false, roll = 0;
  const sx = 700, sy = 270;
  const angleOf = (x, y) => Math.atan2(x - sx, sy - y);
  const tip = a => [sx + Math.sin(a) * 140, sy - Math.cos(a) * 140];
  function axis(x, y, a, len, col) {
    ctx.strokeStyle = col; ctx.lineWidth = 8; ctx.setLineDash([16, 10]);
    ctx.beginPath(); ctx.moveTo(x - Math.sin(a) * len, y + Math.cos(a) * len); ctx.lineTo(x + Math.sin(a) * len, y - Math.cos(a) * len); ctx.stroke(); ctx.setLineDash([]);
    disc(x + Math.sin(a) * len, y - Math.cos(a) * len, 11, col);
  }
  const ask = () => (i === 0 ? '转飞船，和地球一样斜。' : '天王星躺着，你也躺下！');
  return {
    sig: [side, rot.toFixed(2)].join(),
    start(open) { order(ask()); talk([...open, ask()]); },
    update(dt) {
      if (i > 1) { roll += dt * 2.5; return; }
      const near = Math.abs(wrap(rot - rounds[i].a)) < tol;
      hold = near && !P.talking ? hold + dt : 0;
      if (hold > (drag ? 0.7 : 0.25)) {
        hold = 0; rot = rounds[i].a; starBurst(sx, sy); i++;
        if (i === 1) { chime(); talk(['对啦！地球只斜一点。'], () => { order(ask()); talk([ask()]); }); }
        else { ending = true; order(''); fact(1, () => fact(2, finish)); }
      }
    },
    draw() {
      space();
      const r = rounds[Math.min(i, 1)];
      const px = 260, py = 260, R = 110;
      drawPlanet(gs[r.id], r.id, px, py, R, r.id === 'earth' ? t * 0.4 : 0, r.a);
      // 绕着斜轴转的小亮点
      ctx.save(); ctx.translate(px, py); ctx.rotate(r.a);
      for (let k = 0; k < 3; k++) { const q = t * 1.6 + roll + k * 2.1; if (Math.cos(q) > 0) disc(Math.sin(q) * R * 0.9, (k - 1) * 40, 8, '#fff', false); }
      ctx.restore();
      axis(px, py, r.a, 160, '#ffd23f');
      if (i < 2) {
        const good = Math.abs(wrap(rot - r.a)) < tol;
        axis(sx, sy, rot, 140, good ? '#8fd05a' : '#fff');
        if (flash() || level() === 1) { ctx.globalAlpha = 0.45; axis(sx, sy, r.a, 140, '#ffd23f'); ctx.globalAlpha = 1; }
        if (flash()) hand(...tip(r.a));
      }
      ship(sx, sy, rot, 1.4);
    },
    down(x, y) { drag = true; rot = angleOf(x, y); },
    move(x, y) { if (drag && Math.hypot(x - sx, y - sy) > 20) rot = angleOf(x, y); },
    up() { drag = false; },
    auto() { return i < 2 && !P.talking ? { path: [tip(rot), tip(rounds[i].a)], time: 0.6 } : null; },
  };
};

// 海王星：顶着大风稳住飞船
GAMES.neptune = () => {
  const need = [5, 6, 8, 9, 10][level() - 1], push = [70, 95, 120, 140, 160][level() - 1];
  const dir = Math.random() < 0.5 ? 1 : -1, phase = rand(0, TAU), cx = 480, cy = 260, R = 120 - level() * 6;
  const pos = { x: cx, y: cy };
  let target = null, held = 0, clock = 0, half = false, ending = false, started = false, wind = null;
  return {
    sig: [dir, phase.toFixed(2)].join(),
    start(open) { order('按住飞船，留在圈圈里。'); wind = sfxLoop('wind'); talk([...open, P.line], () => { started = true; }); },
    update(dt) {
      if (!started || ending) return;
      clock += dt;
      const gust = 0.7 + 0.5 * Math.sin(clock * 1.7 + phase);
      pos.x = clamp(pos.x + dir * push * gust * dt, 110, 850);
      pos.y = clamp(pos.y + Math.sin(clock * 2.3 + phase) * push * 0.6 * dt, 130, 420);
      if (target) {
        const dx = target[0] - pos.x, dy = target[1] - pos.y, d = Math.hypot(dx, dy);
        if (d > 2) { const s = Math.min(d, 340 * dt); pos.x += dx / d * s; pos.y += dy / d * s; }
      }
      wind.set(clamp(gust * 0.6, 0, 1));
      if (Math.hypot(pos.x - cx, pos.y - cy) < R) held = Math.min(need, held + dt);
      if (!half && held >= need / 2) { half = true; fact(1); }
      if (half && held >= need && !P.talking) { ending = true; order(''); wind.stop(); starBurst(pos.x, pos.y); fact(2, finish); }
    },
    draw() {
      const gr = ctx.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#1f3a86'); gr.addColorStop(1, '#4a7ade');
      ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#2c4ea8'; ctx.beginPath(); ctx.ellipse(250 + Math.sin(t * 0.3) * 40, 410, 150, 44, 0, 0, TAU); ctx.fill();
      for (let i = 0; i < 26; i++) {
        const v = 260 + i % 5 * 90, x = ((hash(i, 13) * 1200 + t * v) % 1200) - 120;
        ctx.fillStyle = i % 3 ? 'rgba(255,255,255,0.35)' : 'rgba(255,255,255,0.8)';
        ctx.fillRect(dir > 0 ? x : W - x - 90, 20 + hash(i, 14) * 500, 40 + i % 4 * 26, i % 3 ? 5 : 10);
      }
      const inRing = Math.hypot(pos.x - cx, pos.y - cy) < R;
      ctx.strokeStyle = inRing ? '#8fd05a' : '#ffd23f'; ctx.lineWidth = 10; ctx.setLineDash([22, 14]);
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
      ship(pos.x, pos.y, dir * 0.25 + Math.sin(t * 9) * 0.07);
      if (flash()) hand(cx, cy);
      box(330, 24, 300, 34, '#f7e6b5', 17);
      ctx.fillStyle = '#4f9a3a'; rr(336, 30, Math.max(22, 288 * held / need), 22, 11); ctx.fill();
    },
    down(x, y) { target = [x, y]; },
    move(x, y) { if (target) target = [x, y]; },
    up() { target = null; },
    auto() { return started && !ending ? { x: cx - dir * 20, y: cy, hold: 0.8 } : null; },
  };
};

// ---------- 场景 ----------
const GO = { x: 440, y: 310, w: 220, h: 92, label: '出发', icon: 'act.launch', color: '#4f9a3a' };
const BACK = { x: 340, y: 220, w: 280, h: 120, label: '回飞船', icon: 'act.launch', color: '#e8322b' };

// 大图页：这颗星和地球（地球用火星来比）按真实大小并排
function layout(id) {
  const info = PLANETS[id], other = id === 'earth' ? 'mars' : 'earth';
  const a = info.size, b = PLANETS[other].size;
  const k = 125 / Math.max(a, b) * (id === 'saturn' || id === 'uranus' ? 0.78 : 1);   // 有光环的画小一点
  const R = a * k, r = b * k;
  return { other, R, r, main: { x: 330, y: 204, R }, cmp: { x: 770, y: 204, R: r } };
}
const hit = (s, x, y) => Math.hypot(x - s.x, y - s.y) < Math.max(56, s.R);

defScene('planet', {
  enter(opts = {}) {
    const id = PLANETS[opts.id] ? opts.id : pickFresh('planet.id', ORDER);
    t = 0;
    const lay = layout(id);
    P = { id, phase: 'look', mistakes: 0, heard: 0, line: '点一点它！', hint: 0, talking: false, meteor: Math.random(), lay, quiz: level() >= 4, ready: false, left: false, skip: false };
    P.globe = globe(id, Math.round(clamp(lay.R * 0.66, 30, 100)));
    P.cmpGlobe = globe(lay.other, Math.round(clamp(lay.r * 0.66, 12, 100)));
    P.game = GAMES[id]();
    const info = PLANETS[id], size = id === 'earth' ? '它比火星大。' : info.size > 1 ? '它比地球大。' : '它比地球小。';
    const p = P;
    talk(['这是' + info.name + '！', '从太阳数，' + NTH[ORDER.indexOf(id)] + '。', ...(P.quiz ? [] : [size]), '点一点它！'], () => { if (p === P) P.talking = false; });
  },
  update(dt) {
    t += dt;
    P.hint = Math.max(0, P.hint - dt);
    if (idle() > 6 && P.line) { P.hint = 3; say(P.line); }
    if (P.phase === 'play') P.game.update(dt);
  },
  draw() {
    const info = PLANETS[P.id];
    if (P.phase === 'play') P.game.draw();
    else if (P.phase === 'home') {
      space();
      drawPlanet(P.globe, P.id, 800, 330, P.id === 'saturn' ? 76 : 120, t * 0.2);
      ship(170, 300 + Math.sin(t * 2) * 14, 0.5, 1.3);
      astronaut(480, 190, 0);
      glow(W / 2, BACK.y + BACK.h / 2, 150);
      button(BACK);
    } else {
      space();
      const { main, cmp, other } = P.lay;
      drawPlanet(P.globe, P.id, main.x, main.y, main.R, t * 0.2);
      drawPlanet(P.cmpGlobe, other, cmp.x, cmp.y, cmp.R, t * 0.2);
      text(info.name, main.x, 52, 46, '#ffd23f');
      text(PLANETS[other].name, cmp.x, 356, 28);
      if (P.phase === 'look') { if (flash() || !P.heard) hand(main.x, main.y); }
      else if (P.phase === 'quiz') { if (flash()) { const b = P.lay.R >= P.lay.r ? main : cmp; glow(b.x, b.y, Math.max(40, b.R)); } }
      else if (P.ready) { glow(GO.x + GO.w / 2, GO.y + GO.h / 2, 110); button(GO); }
      // 在太阳系里的位置
      const y = 450;
      if (P.phase !== 'look' || !P.talking) {
        box(150, y - 40, 660, 56, 'rgba(0,0,0,0.45)', 20);
        disc(182, y - 12, 22, '#ffd23f', false);
        ORDER.forEach((k, i) => {
          const x = 250 + i * 72, r = k === 'jupiter' ? 18 : k === 'saturn' ? 15 : k === 'uranus' || k === 'neptune' ? 12 : k === 'mercury' ? 6 : 9;
          disc(x, y - 12, r, PLANETS[k].dot, false);
          if (k === P.id) glow(x, y - 12, 24);
        });
      }
    }
    // 听过几句
    for (let i = 0; i < 3; i++) icon('ui.star', 800 + i * 56, 36, 44, { alpha: i < P.heard ? 1 : 0.22 });
  },
  tap(x, y) {
    if (P.phase === 'look') {
      if (!hit(P.lay.main, x, y)) return;
      starBurst(x, y); sfx.pop();
      const p = P;
      if (P.quiz) {
        P.phase = 'quiz'; P.heard = 1; order('哪个更大？点大的。'); chime();
        talk([PLANETS[P.id].facts[0], P.line]);
      } else {
        P.phase = 'intro'; order('');
        fact(0, () => { if (p === P) { P.ready = true; order('点出发，去看看！'); talk([P.line]); } });
      }
    } else if (P.phase === 'quiz') {
      const { main, cmp, R, r } = P.lay, pickMain = hit(main, x, y), pickCmp = hit(cmp, x, y);
      if (!pickMain && !pickCmp) return;
      if (pickMain === (R >= r)) { starBurst(x, y); chime(); P.phase = 'intro'; P.ready = true; order('点出发，去看看！'); talk(['对啦！', P.line]); }
      else oops('再看看，哪个大？');
    } else if (P.phase === 'intro') {
      if (P.ready && inside(GO, x, y)) startPlay();
    } else if (P.phase === 'home') {
      if (inside(BACK, x, y)) leave();
    } else if (P.game.tap) P.game.tap(x, y);
  },
  down(x, y) { if (P.skip) { P.skip = false; return; } if (P.phase === 'play' && P.game.down) P.game.down(x, y); },
  move(x, y) { if (P.phase === 'play' && P.game.move) P.game.move(x, y); },
  up(x, y, cancel) { P.skip = false; if (P.phase === 'play' && P.game.up) P.game.up(x, y, cancel); },
  sig() { return P.id + ':' + P.game.sig; },
  auto() {
    const mid = b => ({ x: b.x + b.w / 2, y: b.y + b.h / 2 });
    if (P.phase === 'look') return { x: P.lay.main.x, y: P.lay.main.y };
    if (P.phase === 'quiz') { const b = P.lay.R >= P.lay.r ? P.lay.main : P.lay.cmp; return P.talking ? null : { x: b.x, y: b.y }; }
    if (P.phase === 'intro') return P.ready ? mid(GO) : null;
    if (P.phase === 'home') return P.left ? null : mid(BACK);
    return P.game.auto();
  },
});
})();
