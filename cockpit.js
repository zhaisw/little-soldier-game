'use strict';
// 驾驶舱：太阳系图上选行星 → 推推杆出发 → 飞过去 → go('planet', {id})。
// 行星玩完回到这里 go('cockpit', {from: id})，点亮徽章；回家降落时结算一次。
// 存档：save.planets[id] = 去过的次数；八颗都去过后 save.space.astronaut = true。
(() => {
const { px, blit, disc, box, glow, hull, mid, drawStars, drawAstro, drawShip } = spaceArt;

// r 是图上的半径：做了压缩，但大小次序是真的（木 > 土 > 天王 > 海王 > 地 > 金 > 火 > 水）
const PLANETS = [
  { id: 'mercury', name: '水星', r: 10, fact: '它最小，离太阳最近。', find: '最小的', pal: ['#77706c', '#a39b94', '#c9c1b8'] },
  { id: 'venus', name: '金星', r: 16, fact: '它最热，云像厚被子。', find: '最热的', pal: ['#d99f3c', '#f0c46a', '#fbe6a8'] },
  { id: 'earth', name: '地球', r: 18, fact: '这是我们的家！', pal: ['#3d7ad6', '#4f9a3a', '#ffffff'] },
  { id: 'mars', name: '火星', r: 13, fact: '它红红的，有大火山。', find: '红色的', pal: ['#a8432a', '#d9663c', '#f0a070'] },
  { id: 'jupiter', name: '木星', r: 43, fact: '它最大，红斑是大风暴。', find: '最大的', pal: ['#b5794a', '#e0b483', '#f7e6cf'] },
  { id: 'saturn', name: '土星', r: 32, fact: '它有漂亮的大光环。', find: '光环最大的', pal: ['#c99a55', '#e8c987', '#f7e6b5'] },
  { id: 'uranus', name: '天王星', r: 26, fact: '它躺着转圈圈。', find: '躺着转的', pal: ['#6fc4cc', '#8fdde0', '#c4f2f0'] },
  { id: 'neptune', name: '海王星', r: 23, fact: '它最远，风特别大。', find: '离太阳最远的', pal: ['#2747a8', '#3d66d6', '#a8c4ff'] },
];
PLANETS.forEach((p, i) => { p.n = i + 1; p.orbit = 128 + i * 100; p.lim = Math.min(0.6, Math.asin(Math.min(1, 92 / (p.orbit * 0.85)))); });
const planet = id => PLANETS.find(p => p.id === id);

// ================= 像素行星 =================
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
function noise(u, v, n) {   // u 方向首尾相接，转起来没有接缝
  const x = (u - Math.floor(u)) * n, y = v * n / 2 + 50, x0 = Math.floor(x), y0 = Math.floor(y), s = t => t * t * (3 - 2 * t);
  const a = s(x - x0), b = s(y - y0), at = (i, j) => hash((x0 + i) % n, y0 + j);
  return (at(0, 0) * (1 - a) + at(1, 0) * a) * (1 - b) + (at(0, 1) * (1 - a) + at(1, 1) * a) * b;
}
// 每颗行星的表面：u 经度 0..1，v 纬度 -1..1
const SURFACE = {
  mercury: (u, v, c) => { const k = noise(u, v, 14); return c[k > 0.66 ? 2 : k > 0.36 ? 1 : 0]; },
  venus: (u, v, c) => c[Math.floor(clamp(noise(u + v * 0.12, v * 2.4, 6) * 3, 0, 2))],
  earth: (u, v, c) => (Math.abs(v) > 0.84 || noise(u + 0.3, v * 1.6, 9) > 0.72 ? c[2] : noise(u, v, 7) > 0.52 ? c[1] : c[0]),
  mars: (u, v, c) => (v < -0.86 ? '#ffffff' : c[Math.floor(clamp(noise(u, v, 8) * 3.2, 0, 2))]),
  jupiter: (u, v, c) => {
    const du = ((u % 1 + 1) % 1) - 0.5;
    if ((du / 0.1) ** 2 + ((v - 0.34) / 0.17) ** 2 < 1) return '#d9502f';
    return c[[1, 2, 0, 2, 1, 0, 2, 1][Math.floor((v + 1 + (noise(u, v, 16) - 0.5) * 0.1) * 3.99) & 7]];
  },
  saturn: (u, v, c) => c[[0, 1, 2, 1, 2, 1, 0, 1][Math.floor((v + 1) * 3.99)]],
  uranus: (u, v, c) => c[v < -0.6 ? 2 : Math.abs(v - 0.2) < 0.16 ? 0 : 1],
  neptune: (u, v, c) => (noise(u, v * 3, 7) > 0.8 ? c[2] : c[noise(u, v * 2, 5) > 0.45 ? 1 : 0]),
};
const shade = (hex, k) => `rgb(${[1, 3, 5].map(i => Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * k)))})`;
// 画到小画布 g 上，直径 d 个像素；光从左边（太阳那边）来
function paintPlanet(g, p, d, rot) {
  const m = g.canvas.width, R = d / 2, o = m / 2, ring = p.id === 'saturn';
  g.clearRect(0, 0, m, m);
  for (let y = 0; y < m; y++) for (let x = 0; x < m; x++) {
    const a = (x + 0.5 - o) / R, b = (y + 0.5 - o) / R, rr2 = a * a + b * b;
    if (ring) {
      const e = Math.hypot(a, (b - a * 0.16) / 0.3), front = b - a * 0.16 > 0;
      if (e > 1.28 && e < 1.85 && (front || rr2 > 1)) { g.fillStyle = e > 1.58 && e < 1.65 ? '#6b4a2b' : e > 1.58 ? '#d9b77a' : '#f7e6b5'; g.fillRect(x, y, 1, 1); continue; }
    }
    if (rr2 > 1) continue;
    if (rr2 > (1 - 1.1 / R) ** 2) { g.fillStyle = '#2b1d14'; g.fillRect(x, y, 1, 1); continue; }
    const [s, v] = p.id === 'uranus' ? [b, -a] : [a, b];
    const u = Math.asin(clamp(s / Math.sqrt(1 - v * v), -1, 1)) / (Math.PI * 2) + rot;
    const l = -a * 0.65 - b * 0.35 + Math.sqrt(1 - rr2) * 0.6;
    g.fillStyle = shade(SURFACE[p.id](u, v, p.pal), l > 0.35 ? 1.06 : l > -0.05 ? 0.86 : 0.6); g.fillRect(x, y, 1, 1);
  }
}
const sizeFor = (p, d) => p.id === 'saturn' ? Math.ceil(d * 1.92) : d + 2;
const still = {};
// 静止的行星图，中心 (x, y)，半径 r 逻辑像素，cell 是一个像素的大小
function drawPlanet(p, x, y, r, cell = 2, alpha = 1) {
  const d = Math.max(8, Math.round(r * 2 / cell)), key = p.id + d;
  if (!still[key]) { const m = sizeFor(p, d); still[key] = px(m, m, g => paintPlanet(g, p, d, 0.12)); }
  const c = still[key], s = r * 2 / d;
  ctx.save(); ctx.globalAlpha *= alpha; blit(c, x - c.width * s / 2, y - c.height * s / 2, s); ctx.restore();
}

// ================= 小图标 =================
defIcon('cockpit.rock', [
  '....ggggg.....',
  '..gggwwgggg...',
  '.ggwwwgggggD..',
  '.gwwggggDDgD..',
  'ggwgggggDDggD.',
  'gggggDggggggD.',
  'ggggDDDgggggDD',
  '.gggDDggggwgDD',
  '.ggggggggwwgD.',
  '..ggggggggDDD.',
  '...DgggDDDD...',
  '.....DDDD.....',
]);
defIcon('cockpit.comet', [
  '..........bbb.',
  '........bbWWbb',
  '..b...bbbWWWWb',
  '.bbbbbbbWWWWWb',
  'bb.bbbbbbWWWWb',
  '..bbbbbbbbWWbb',
  '.b..bbb.bbbbb.',
  '...b.....bbb..',
]);
defIcon('cockpit.probe', [
  '...WWWWWW.....',
  '..WWWWWWWW....',
  '...wwwwww.....',
  '.....DD.......',
  'D...YYYY......',
  '.DDDYyyYDDDDD.',
  'D...YYYY....R.',
  '.....DD.......',
  '......DD......',
]);
const CHUTE = px(56, 24, g => {
  for (let y = 0; y < 22; y++) {
    const w = Math.round(28 * Math.sqrt(1 - ((21 - y) / 22) ** 2));
    for (let x = 28 - w; x < 28 + w; x++) {
      const k = Math.floor((x - 28) / Math.max(1, w) * 3.5 + 3.5), edge = y === 21 || x === 28 - w || x === 27 + w || y < 1;
      g.fillStyle = edge ? '#2b1d14' : k % 2 ? '#fff' : '#e8322b'; g.fillRect(x, y, 1, 1);
    }
  }
});
const CAPSULE = px(18, 17, g => {
  for (let y = 0; y < 17; y++) {
    const w = y < 2 ? 4 : y < 14 ? Math.min(8, 4 + Math.round(y * 0.4)) : 9 - (y - 14);
    g.fillStyle = '#2b1d14'; g.fillRect(9 - w, y, w * 2, 1); if (!y || y === 16) continue;
    g.fillStyle = y > 12 ? '#6b4a2b' : '#d3d8dc'; g.fillRect(10 - w, y, w * 2 - 2, 1);
    g.fillStyle = y > 12 ? '#4a4f5a' : '#8f98a3'; g.fillRect(7 + w - 3, y, 3, 1);
  }
  g.fillStyle = '#1f3f8a'; g.fillRect(6, 5, 4, 4); g.fillStyle = '#8fd3ff'; g.fillRect(6, 5, 2, 2);
});

// ================= 布局 =================
const WIN = { x: 14, y: 10, w: 932, h: 320 }, SUN = { x: 40, y: 172, r: 66 };
const MON = { x: 20, y: 344, w: 300, h: 128 }, CARD = { x: 334, y: 344, w: 136, h: 128 };
const LEVER = { x: 800, y: 340, w: 144, h: 134 }, OPEN = { x: 660, y: 170, w: 200, h: 200 };
const NEED = 70;   // 推杆要推多高（像素）
const EXTRA = {
  comet: { say: '看，拖着长尾巴的彗星！', icon: 'cockpit.comet', size: 200 },
  probe: { say: '探测器在跟你打招呼！', icon: 'cockpit.probe', size: 110 },
  station: { say: '空间站，你好呀！', icon: 'launch.station', size: 170 },
};

// 任务：级别越高，线索越要动脑筋。孩子想去别的星球也可以
function makeMission(L) {
  const away = PLANETS.filter(p => p.id !== 'earth'), fresh = away.filter(p => !save.planets[p.id]);   // 从地球出发，所以不派去地球
  const p = pickFresh('cockpit.mission', fresh.length > 2 ? fresh : away), name = '第' + NUM_ZH[p.n];
  if (L === 0) return { p, kind: 'pic', say: `今天去${p.name}！找一找。` };
  if (L === 1) return { p, kind: 'num', label: String(p.n), say: `请飞去${name}颗行星！` };
  if (L === 2) return Math.random() < 0.5 ? { p, kind: 'num', label: '?', say: `找${p.find}行星！` } : { p, kind: 'num', label: String(p.n), say: `请飞去${name}颗行星！` };
  if (L === 3 && p.n > 1) { const q = PLANETS[p.n - 2]; return { p, kind: 'next', q, say: `${q.name}后面，是哪一颗？` }; }
  const a = randi(1, Math.max(1, p.n - 1)), b = p.n - a;
  return b > 0 ? { p, kind: 'num', label: `${a}+${b}`, say: `第${NUM_ZH[a]}加${NUM_ZH[b]}颗，是哪颗？` } : { p, kind: 'num', label: '3-2', say: '第三减二颗，是哪颗？' };
}

let trip = null;   // 一趟旅行：跨过行星场景，直到回家
defScene('cockpit', {
  enter({ from, launched, mistakes, stars } = {}) {
    this.t = 0; this.L = level() - 1; this.sel = null; this.lever = 0; this.drag = null; this.nag = 0; this.badge = null; this.busy = false;
    this.mode = 'map';
    this.screen = px(sizeFor(planet('saturn'), 46), sizeFor(planet('saturn'), 46), () => {}).getContext('2d'); this.spin = 0; this.frame = 0;
    const back = planet(from);
    if (!back || !trip) trip = { at: 'earth', visited: [], mistakes: mistakes || 0, got: 0, all: 0, mission: makeMission(this.L), hit: false };
    this.pos = PLANETS.map(p => rand(0, p.lim));
    if (back) { this.arrived(back, stars); return; }
    say(launched ? '坐好啦，这是驾驶舱！' : '欢迎来到空间站！', { then: () => { say('八颗行星，绕着太阳转！'); say(trip.mission.say, { queue: true }); } });
  },
  sig() { return [trip.mission.p.id, trip.mission.say, this.pos.map(a => a.toFixed(1))].join(); },
  // 从行星回来：点亮徽章
  arrived(p, stars) {
    if (stars === 1) trip.mistakes++;
    const first = !save.planets[p.id];
    save.planets[p.id] = (save.planets[p.id] || 0) + 1; persist();
    trip.at = p.id; trip.visited.push(p.id); this.badge = { p, t: 0 }; this.busy = true;
    sfx.win();
    say(first ? `${p.name}徽章，点亮啦！` : `又去了一次${p.name}！`, { then: () => { this.busy = false; say('回家，还是再去一颗？'); } });
  },

  // ----- 选星球 -----
  at(i) { const p = PLANETS[i], a = this.pos[i]; return { x: SUN.x + Math.cos(a) * p.orbit, y: SUN.y + Math.sin(a) * p.orbit * 0.85 }; },
  choose(p) {
    this.sel = p; this.nag = 0; this.spin = 0; this.frame = 0; sfx.pop();
    say(`第${NUM_ZH[p.n]}颗，${p.name}！`); say(p.fact, { queue: true }); say('往上推推杆，出发！', { queue: true });
  },
  repeat() {
    if (this.sel) say('往上推推杆，出发！');
    else say(trip.visited.length ? '回家，还是再去一颗？' : trip.mission.say);
  },
  tapMap(x, y) {
    if (this.busy) return;
    if (inside(CARD, x, y)) { if (trip.visited.length) this.goHome(); else { sfx.tap(); say(trip.mission.say); } return; }
    if (inside(LEVER, x, y) && !this.sel) { sfx.tap(); say('先点一颗星球！'); return; }
    if (y > WIN.y + WIN.h) { if (inside(MON, x, y) && this.sel) this.choose(this.sel); return; }
    let best = null, near = 62;
    PLANETS.forEach((p, i) => { const q = this.at(i), d = Math.hypot(q.x - x, q.y - y); if (d < near) { near = d; best = p; } });
    if (best) this.choose(best);
    else if (Math.hypot(SUN.x - x, SUN.y - y) < SUN.r + 14) { sfx.tap(); say('太阳太烫啦，不能去！'); }
  },
  up_map(dt) {
    PLANETS.forEach((p, i) => { this.pos[i] -= 0.02 * (PLANETS[0].orbit / p.orbit) ** 1.5 * dt; if (this.pos[i] < -p.lim) this.pos[i] = p.lim; });
    if (!this.drag) this.lever = Math.max(0, this.lever - dt * 3);
    if (this.badge) this.badge.t += dt;
    if (this.sel) {
      this.spin += dt;
      if (this.spin >= this.frame * 0.12) { this.frame++; paintPlanet(this.screen, this.sel, 46, this.frame * 0.012); }
    }
    if (idle() > 6 && !this.busy) { this.nag++; this.repeat(); }
  },

  // ----- 飞过去 -----
  depart() {
    const p = this.sel, i = PLANETS.indexOf(p), j = PLANETS.indexOf(planet(trip.at));
    if (p === trip.mission.p && !trip.visited.length) trip.hit = true;
    this.mode = 'fly'; this.drag = null; this.ft = 0; this.len = 17 + this.L * 1.5; this.dir = i < j ? -1 : 1;   // 往太阳方向飞就朝左
    this.y = this.ty = 250; this.things = []; this.next = 2.5; this.off = 0; this.bump = 0;
    this.belt = (i > 3) !== (j > 3);   // 小行星带在火星和木星之间
    this.extra = { k: pickFresh('cockpit.extra', Object.keys(EXTRA)), on: false, x: W + 160 };
    const loop = sfxLoop('rocket'); loop.set(0.35);
    say(i === j ? `绕着${p.name}飞一圈！` : `出发，去${p.name}！`, { then: () => say(this.belt ? '小行星带！躲开石头！' : '拖动飞船，收集星光！') });
  },
  spawn() {
    const y = rand(90, 430), rock = Math.random() < 0.22 + this.L * 0.06 + (this.belt ? 0.18 : 0);
    if (rock) this.things.push({ rock: true, x: W + 60, y, s: rand(70, 100), r: rand(0, 6) });
    else { const bend = rand(-40, 40); for (let i = 0; i < 3; i++) { this.things.push({ x: W + 60 + i * 70, y: clamp(y + bend * i, 80, 440), s: 48, r: 0 }); trip.all++; } }
    this.next = rand(0.9, 1.2) - this.L * 0.07 + (rock ? 0 : 0.5);
  },
  up_fly(dt) {
    this.ft += dt; this.next -= dt; this.bump = Math.max(0, this.bump - dt);
    const v = (240 + this.L * 40) * (this.bump ? 0.6 : 1) * Math.min(1, this.ft);
    this.off += v * dt; this.y += (this.ty - this.y) * Math.min(1, dt * 7);
    if (this.next <= 0 && this.ft < this.len - 4.5) this.spawn();
    this.things.forEach(o => {
      o.x -= v * dt; if (o.rock) o.r += dt;
      if (o.hit) return;
      const d = Math.hypot(o.x - 230, o.y - this.y);
      if (!o.rock && d < 62) { o.hit = true; o.x = -200; trip.got++; tone(880 + (trip.got % 5) * 110, 0.12, 'triangle', 0.07); starBurst(this.sx(230), this.y); }
      if (o.rock && d < 40 + o.s * 0.3) { o.hit = true; this.bump = 1; sfx.wrong(); burst(this.sx(260), this.y, ['#8f98a3', '#d3d8dc', '#8fd3ff'], 14); say('没关系，有护盾！'); }
    });
    this.things = this.things.filter(o => o.x > -120);
    const e = this.extra;
    if (!e.on && this.ft > this.len * 0.45) { e.on = true; say(EXTRA[e.k].say); }
    if (e.on) e.x -= v * 0.8 * dt;
    if (this.ft > this.len && !this.busy) { this.busy = true; this.land(); }
  },
  land() {
    const id = this.sel.id;
    say(`${this.sel.name}到啦！`, { then: () => {
      if (!scenes.planet || scenes.planet.stub) go('cockpit', { from: id });   // 行星场景还没做好时，看一眼就回来
      else go('planet', { id });
    } });
  },
  sx(x) { return this.dir > 0 ? x : W - x; },

  // ----- 回家 -----
  goHome() {
    this.mode = 'home'; this.step = 'burn'; this.ht = 0; this.chute = 0; this.nag = 0; this.sel = null; sfx.pop();
    this.crew = PLANETS.every(p => save.planets[p.id]);
    this.wind = sfxLoop('wind');
    say('坐稳了，我们回地球！', { then: () => later(1.2, () => { this.step = 'ask'; say('点一点，打开降落伞！'); }) });
  },
  openChute() {
    this.step = 'float'; this.ht = 0; sfx.jump(); burst(300, 160, ['#e8322b', '#fff'], 16); this.wind.set(0.3);
    say('降落伞打开啦！');
  },
  up_home(dt) {
    this.ht += dt; if (this.step === 'float') this.chute = Math.min(1, this.chute + dt * 2);
    if (this.step === 'ask' && idle() > 6) { this.nag++; say('点一点，打开降落伞！'); }
    if (this.step === 'float' && this.ht > 6) {
      this.step = 'down'; this.ht = 0; this.wind.stop(); tone(110, 0.3, 'triangle', 0.12, 60); burst(480, 420, ['#d9b77a', '#fff'], 20);
      say('平安落地，欢迎回家！', { then: () => (this.crew && !(save.space || {}).astronaut ? this.award() : this.finish()) });
    }
  },
  award() {
    save.space = Object.assign({}, save.space, { astronaut: true }); persist();
    this.step = 'medal'; this.ht = 0; sfx.win(); starBurst(300, 200); starBurst(660, 200);
    say('八颗行星，你都去过啦！'); say('送你小航天员奖章！', { queue: true, then: () => later(1, () => this.finish()) });
  },
  finish() {
    const pts = [trip.hit, trip.all > 0 && trip.got / trip.all >= 0.5, trip.mistakes <= 3, trip.visited.length > 1].filter(Boolean).length;
    trip = null;
    done({ title: '太空旅行完成！', stars: pts >= 2 ? 3 : pts ? 2 : 1 });
  },

  update(dt) { this.t += dt; this['up_' + this.mode](dt); },

  // ================= 画面 =================
  draw() { this['dr_' + this.mode](); },
  dr_map() {
    ctx.fillStyle = '#141a3a'; ctx.fillRect(0, 0, W, H); drawStars(this.t * 2);
    const c = (this.t * 60) % 1700; icon('cockpit.comet', 1060 - c, 40 + c * 0.04, 54, { alpha: 0.7, flip: true });   // 彗星尾巴总是背对太阳
    PLANETS.forEach(p => { ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(143,211,255,0.4)'; ctx.beginPath(); ctx.ellipse(SUN.x, SUN.y, p.orbit, p.orbit * 0.85, 0, -1.3, 1.3); ctx.stroke(); });
    const pulse = Math.sin(this.t * 2) * 3;
    disc(SUN.x, SUN.y, SUN.r + 16 + pulse, 'rgba(255,140,26,0.35)'); disc(SUN.x, SUN.y, SUN.r, '#ff8c1a'); disc(SUN.x - 4, SUN.y - 4, SUN.r - 12, '#ffd23f'); disc(SUN.x - 8, SUN.y - 8, SUN.r - 34, '#fff0b0');
    const m = trip.mission, hint = !trip.visited.length && !this.sel && (this.L === 0 || this.nag > 1);
    PLANETS.forEach((p, i) => {
      const q = this.at(i), edge = clamp((p.lim - Math.abs(this.pos[i])) * p.orbit / 12, 0, 1), on = this.sel === p;
      if (on || (hint && p === m.p)) { ctx.lineWidth = 6; ctx.strokeStyle = '#ffd23f'; ctx.beginPath(); ctx.arc(q.x, q.y, Math.max(26, p.r + 10) + Math.sin(this.t * 6) * 4, 0, Math.PI * 2); ctx.stroke(); }
      drawPlanet(p, q.x, q.y, p.r * (on ? 1.15 : 1), 2, 0.25 + 0.75 * edge);
      if (p.id === trip.at) icon('launch.panel', q.x, q.y - p.r - 24 + Math.sin(this.t * 3) * 3, 40);
    });
    hull(WIN.x, WIN.y, WIN.w, WIN.h, 30, '#5b6b9a');
    this.dash();
  },
  dash() {
    // 显示屏：选中的行星慢慢转，第几颗就亮第几个点
    box(MON.x, MON.y, MON.w, MON.h, 16, '#0f2a33', 6);
    if (this.sel) {
      const c = this.screen.canvas, s = 2, p = this.sel;
      ctx.save(); rr(MON.x + 3, MON.y + 3, MON.w - 6, MON.h - 6, 14); ctx.clip(); blit(c, MON.x + 82 - c.width * s / 2, MON.y + 64 - c.height * s / 2, s); ctx.restore();
      text(String(p.n), MON.x + 226, MON.y + 40, 58, '#ffd23f');
      text(p.name, MON.x + 226, MON.y + 82, 26);
      PLANETS.forEach((q, i) => disc(MON.x + 173 + i * 15, MON.y + 109, 5, i < p.n ? '#ffd23f' : '#4a4f5a'));
    } else {
      ctx.lineWidth = 3; ctx.strokeStyle = '#2f7f6a'; [22, 44].forEach(r => { ctx.beginPath(); ctx.arc(MON.x + 80, MON.y + 64, r, 0, Math.PI * 2); ctx.stroke(); });
      ctx.beginPath(); ctx.moveTo(MON.x + 80, MON.y + 64); ctx.lineTo(MON.x + 80 + Math.cos(this.t * 2) * 48, MON.y + 64 + Math.sin(this.t * 2) * 48); ctx.stroke();
      icon('ui.hand', MON.x + 210, MON.y + 64 + Math.sin(this.t * 4) * 8, 76);
    }
    // 任务卡；去过一颗以后变成“回家”
    const home = trip.visited.length > 0, m = trip.mission, cx = CARD.x + CARD.w / 2, cy = CARD.y + CARD.h / 2;
    box(CARD.x, CARD.y, CARD.w, CARD.h, 18, home ? '#4f9a3a' : '#f7e6b5', 6);
    if (home) { if (!this.busy && !this.sel) glow(CARD.x, CARD.y, CARD.w, CARD.h, this.t, 18); drawPlanet(planet('earth'), cx - 22, cy + 8, 40, 3); icon('ui.home', cx + 30, cy - 18, 62); }
    else if (m.kind === 'pic') drawPlanet(m.p, cx, cy, m.p.id === 'saturn' ? 27 : 42, 3);
    else if (m.kind === 'next') { drawPlanet(m.q, cx - 36, cy, m.q.id === 'saturn' ? 13 : 24, 2); icon('ui.right', cx + 6, cy, 26); text('?', cx + 42, cy + 2, 54, '#ffd23f'); }
    else text(m.label, cx, cy + 3, m.label.length > 1 ? 50 : 84, '#ffd23f');
    // 八枚徽章
    PLANETS.forEach((p, i) => {
      const x = 522 + (i % 4) * 72, y = 376 + Math.floor(i / 4) * 64, got = save.planets[p.id];
      disc(x, y, 29, '#2b1d14'); disc(x, y, 25, got ? '#ffd23f' : '#33405f');
      const b = this.badge && this.badge.p === p ? this.badge.t : 9, r = p.id === 'saturn' ? 10 : 17;
      if (got) drawPlanet(p, x, y, r * (1 + Math.max(0, 1 - b) * 2), 2); else { ctx.fillStyle = '#4a5a80'; ctx.fillRect(x - 6, y - 6, 12, 12); }
      if (b < 1.6) { ctx.lineWidth = 5; ctx.strokeStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, 30 + b * 24, 0, Math.PI * 2); ctx.stroke(); }
    });
    // 推杆
    const on = !!this.sel, L = LEVER, k = this.lever, demo = on && !this.drag ? Math.max(0, Math.sin(this.t * 3)) * 14 : 0, ky = L.y + L.h - 34 - k * NEED - demo;
    box(L.x, L.y, L.w, L.h, 18, '#33405f', 6); if (on && !this.drag) glow(L.x, L.y, L.w, L.h, this.t, 18);
    box(L.x + 60, L.y + 14, 24, L.h - 28, 10, '#141a3a', 4);
    [0, 1, 2].forEach(i => { ctx.fillStyle = on && k * 3 > i ? '#8fd05a' : '#5b6b9a'; ctx.fillRect(L.x + 100, L.y + 84 - i * 28, 26, 16); });
    if (on) icon('ui.right', L.x + 32, L.y + 58 - demo, 42, { rot: -Math.PI / 2 });
    box(L.x + 34, ky - 18, 76, 40, 14, on ? '#e8322b' : '#8f98a3', 5);
  },
  dr_fly() {
    const f = this.dir, p = this.sel, near = clamp((this.ft - this.len + 5) / 5, 0, 1);
    ctx.fillStyle = '#141a3a'; ctx.fillRect(0, 0, W, H); drawStars(this.off * 0.08 * f, 0.8);
    if (f < 0) disc(30, 270, 50 + near * 70, '#ffd23f');   // 往里飞，太阳越来越大
    ctx.fillStyle = 'rgba(207,216,255,0.5)';
    for (let i = 0; i < 16; i++) { const x = ((i * 137 - this.off * 1.4) % 1100 + 1100) % 1100 - 70; ctx.fillRect(this.sx(x), 40 + i * 89 % 420, 26, 3); }
    if (near) { const r = (40 + near * 150) * (p.id === 'saturn' ? 0.7 : 1); this.close(p, this.sx(1080 - near * 260), 250, r); }
    const e = this.extra; if (e.on && e.x > -200) icon(EXTRA[e.k].icon, this.sx(e.x), 150 + Math.sin(this.t) * 12, EXTRA[e.k].size, { flip: e.k === 'comet', alpha: 0.9 });
    this.things.forEach(o => {
      if (o.rock) icon('cockpit.rock', this.sx(o.x), o.y, o.s, { rot: o.r * 0.8 });
      else { disc(this.sx(o.x), o.y, 28, 'rgba(255,210,63,0.25)'); starShape(this.sx(o.x), o.y, 21 + Math.sin(this.t * 6 + o.x * 0.02) * 2); }
    });
    const x = this.sx(230), y = this.y + Math.sin(this.t * 3) * 4;
    ctx.save(); ctx.translate(x + (this.bump ? Math.sin(this.t * 50) * 6 : 0), y); ctx.rotate(f * Math.PI / 2 + clamp((this.ty - this.y) / 400, -0.3, 0.3) * f);
    [['#ff8c1a', 9, 44], ['#ffd23f', 5, 28]].forEach(([c, w, l]) => { ctx.fillStyle = c; ctx.fillRect(-w, 34, w * 2, l + Math.sin(this.t * 40) * 6); });
    drawShip(0, 0, 3.6, 0.75); ctx.restore();
    if (this.bump) { ctx.lineWidth = 7; ctx.strokeStyle = `rgba(143,211,255,${this.bump})`; ctx.beginPath(); ctx.arc(x, y, 80, 0, Math.PI * 2); ctx.stroke(); }
    // 路程：从哪颗飞到哪颗
    const from = planet(trip.at), k = clamp(this.ft / this.len, 0, 1);
    box(250, 24, 460, 22, 11, '#33405f', 4); ctx.fillStyle = '#8fd05a'; ctx.fillRect(f > 0 ? 262 : 698 - 436 * k, 31, 436 * k, 8);
    [[from, f > 0 ? 240 : 720], [p, f > 0 ? 720 : 240]].forEach(([q, x]) => drawPlanet(q, x, 35, q.id === 'saturn' ? 13 : 20, 2));
    icon('launch.panel', f > 0 ? 262 + 436 * k : 698 - 436 * k, 35, 38);
  },
  // 靠近时的大图：只画一次，然后放大
  close(p, x, y, r) { const d = 64, key = p.id + 'big'; if (!still[key]) { const m = sizeFor(p, d); still[key] = px(m, m, g => paintPlanet(g, p, d, 0.12)); } const c = still[key], s = r * 2 / d; blit(c, x - c.width * s / 2, y - c.height * s / 2, s); },
  dr_home() {
    const s = this.step, low = s === 'down' || s === 'medal', fall = s === 'float' ? clamp(this.ht / 6, 0, 1) : low ? 1 : 0;
    if (s === 'burn') { ctx.fillStyle = '#1f2850'; ctx.fillRect(0, 0, W, H); drawStars(0, 0.8, -this.t * 260); disc(480, 1130, 760, '#3d7ad6'); }
    else sky('#6fc3f7', '#d8f1ff');
    if (s !== 'burn') [[120, 0.8, 0], [700, 1, 260], [420, 0.6, 430]].forEach(([x, k, o]) => cloud(x, low ? 60 + o * 0.25 : 700 - (this.t * (s === 'float' ? 70 : 260) + o * 1.4) % 860, k));
    const gy = 540 - 150 * (fall * fall);
    if (fall) {
      ctx.save(); ctx.translate(0, gy - 390); hills(100, '#9ccc6a', 400, 20); ctx.fillStyle = '#7cbf4a'; ctx.fillRect(0, 420, W, 300);
      ctx.fillStyle = '#5f9438'; for (let i = 0; i < 24; i++) ctx.fillRect(i * 43 % 960, 440 + i * 37 % 90, 10 + Math.sin(this.t * 2 + i) * 2, 5);
      [50, 125, 750, 830].forEach((x, i) => drawSoldier('mate', x, 470 - (low ? Math.abs(Math.sin(this.t * 6 + i)) * 12 : 0), 4, this.t * 4, x < 480 ? 1 : -1));
      ctx.fillStyle = '#2b1d14'; ctx.fillRect(896, 330, 5, 140); chinaFlag(901, 332, 56, this.t * 4); ctx.restore();
    }
    const x = 480 + (low ? 0 : Math.sin(this.t * 1.3) * (s === 'float' ? 26 : 8)), y = low ? 418 : 270 + fall * 148;
    if (s === 'burn') [['#ff5a3c', 64, 60], ['#ff8c1a', 50, 46], ['#ffd23f', 34, 34]].forEach(([c, w, h]) => { ctx.fillStyle = c; const j = Math.sin(this.t * 40 + w) * 5; ctx.fillRect(x - w, y - 10, w * 2, h + 10 + j); ctx.fillRect(x - w - 8, y - 80 + j, 12, 90); ctx.fillRect(x + w - 4, y - 80 - j, 12, 90); });
    if (this.chute && !low) {
      const k = this.chute; ctx.lineWidth = 3; ctx.strokeStyle = '#2b1d14';
      [-100, -40, 40, 100].forEach(d => { ctx.beginPath(); ctx.moveTo(x, y - 34); ctx.lineTo(x + d * k, y - 130); ctx.stroke(); });
      ctx.save(); ctx.translate(x, y - 126); ctx.scale(k, k); blit(CHUTE, -112, -88, 4); ctx.restore();
    }
    if (low) { ctx.save(); ctx.translate(300, 452); ctx.scale(1.2, 0.35); blit(CHUTE, -112, -96, 4); ctx.restore(); }
    blit(CAPSULE, x - 45, y - 42, 5);
    if (low) drawAstro(590, 466 - Math.abs(Math.sin(this.t * 5)) * 10, 6);
    if (s === 'ask') { const b = OPEN; box(b.x, b.y, b.w, b.h, 40, '#ff8c1a', 7); glow(b.x, b.y, b.w, b.h, this.t, 40); blit(CHUTE, b.x + 16, b.y + 44, 3); ctx.fillStyle = '#2b1d14'; ctx.fillRect(b.x + 84, b.y + 112, 32, 30); }
    if (s === 'medal') { disc(480, 190, 130 + Math.sin(this.t * 4) * 8, 'rgba(255,210,63,0.45)'); icon('launch.medal', 480, 190, 210 * Math.min(1, this.ht * 2)); }
  },

  // ================= 操作 =================
  tap(x, y) {
    if (this.mode === 'map') this.tapMap(x, y);
    else if (this.mode === 'home' && this.step === 'ask' && inside(OPEN, x, y)) this.openChute();
  },
  down(x, y) {
    if (this.mode === 'fly') this.steer(y);
    if (this.mode === 'map' && this.sel && !this.busy && inside(LEVER, x, y)) this.drag = { y, last: 0 };
  },
  move(x, y) {
    if (this.mode === 'fly') { this.steer(y); return; }
    if (!this.drag) return;
    this.lever = clamp((this.drag.y - y) / NEED, 0, 1);
    const n = Math.floor(this.lever * 4); if (n > this.drag.last) { this.drag.last = n; tone(300 + n * 80, 0.08, 'square', 0.05); }
    if (this.lever >= 0.95) this.depart();
  },
  up(x, y, cancelled) {
    const d = this.drag; this.drag = null;
    if (d && !cancelled && this.mode === 'map') say('再往上推一点！');
  },
  steer(y) { this.ty = clamp(y, 80, 440); },
  auto() {
    if (this.mode === 'home') return this.step === 'ask' ? mid(OPEN) : null;
    if (this.mode === 'fly') { const o = this.things.filter(o => !o.rock && o.x > 230).sort((a, b) => a.x - b.x)[0]; return o && Math.abs(o.y - this.ty) > 6 ? { x: 480, y: o.y } : null; }
    if (this.busy || this.t < 5) return null;
    if (trip.visited.length) return mid(CARD);
    const i = PLANETS.indexOf(trip.mission.p);
    if (!this.sel) return this.at(i);
    const x = LEVER.x + LEVER.w / 2, y = LEVER.y + 100; return { path: [[x, y], [x, y - 90]], time: 0.5 };
  },
});
})();
