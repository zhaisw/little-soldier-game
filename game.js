'use strict';
// 小小特种兵 — a simple pixel-style game for a 4-year-old.
// Plain canvas + JavaScript, no libraries. Logical screen is 960x540.

const W = 960, H = 540;
const FONT = '"PingFang SC","Hiragino Sans GB","Microsoft YaHei","Noto Sans SC",sans-serif';
const NUM_ZH = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];

const cv = document.getElementById('game');
const ctx = cv.getContext('2d');
let K = 1;
function resize() {
  const s = Math.min(innerWidth / W, innerHeight / H);
  const dpr = window.devicePixelRatio || 1;
  K = s * dpr;
  cv.width = Math.round(W * K);
  cv.height = Math.round(H * K);
  cv.style.width = (W * s) + 'px';
  cv.style.height = (H * s) + 'px';
}
addEventListener('resize', resize);
resize();

const rand = (a, b) => a + Math.random() * (b - a);
const randi = (a, b) => Math.floor(rand(a, b + 1));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = randi(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; }

// ---------- save ----------
const SAVE_KEY = 'xiaoxiao-tezhongbing-v1';
const save = { stars: 0, best: {}, music: true };
try { Object.assign(save, JSON.parse(localStorage.getItem(SAVE_KEY) || '{}')); } catch (e) {}
function persist() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) {} }
function addStars(n) { save.stars += n; persist(); }

// ---------- sound ----------
let AC = null;
function audio() {
  if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } }
  if (AC.state === 'suspended') AC.resume();
  return AC;
}
function tone(freq, dur, type = 'square', vol = 0.06, slideTo = 0, delay = 0) {
  const ac = audio(); if (!ac) return;
  const t0 = ac.currentTime + delay;
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t0);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(vol, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(ac.destination);
  o.start(t0); o.stop(t0 + dur + 0.02);
}
const sfx = {
  tap() { tone(660, 0.07, 'square', 0.04); },
  step() { tone(220, 0.04, 'triangle', 0.03); },
  pop() { tone(300, 0.15, 'square', 0.07, 1200); },
  shot() { tone(900, 0.08, 'sawtooth', 0.04, 200); },
  jump() { tone(300, 0.25, 'square', 0.05, 900); },
  wrong() { tone(260, 0.18, 'triangle', 0.07, 180); },
  win() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.18, 'square', 0.05, 0, i * 0.12)); },
  go() { tone(880, 0.3, 'square', 0.06); },
  beep() { tone(440, 0.15, 'square', 0.05); },
};

// ---------- speech (Chinese) ----------
let zhVoice = null;
function pickVoice() {
  if (!window.speechSynthesis) return;
  const vs = speechSynthesis.getVoices();
  zhVoice = vs.find(v => /zh[-_]CN/i.test(v.lang) && /Xiaoxiao|Tingting|Huihui|Google/i.test(v.name))
    || vs.find(v => /zh[-_]CN/i.test(v.lang))
    || vs.find(v => /^zh/i.test(v.lang)) || null;
}
if (window.speechSynthesis) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
let subtitle = { text: '', t: 0 };
function say(t) {
  subtitle = { text: t, t: 3 };
  if (!window.speechSynthesis) return;
  try {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(t);
    u.lang = 'zh-CN'; if (zhVoice) u.voice = zhVoice;
    u.rate = 0.95; u.pitch = 1.15;
    speechSynthesis.speak(u);
  } catch (e) {}
}

// ---------- pixel sprites ----------
function makeSprite(rows, pal) {
  const h = rows.length, w = rows[0].length;
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d');
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const ch = rows[y][x];
    if (ch !== '.' && pal[ch]) { g.fillStyle = pal[ch]; g.fillRect(x, y, 1, 1); }
  }
  return c;
}
const SOLDIER_TOP = [
  '...KKKKKK...',
  '..KGGGRGGK..',
  '.KGGRRRRRGK.',
  '.KGGGRRRGGK.',
  '.KGGRRGRRGK.',
  'KKKKKKKKKKKK',
  '.KSSSSSSSSK.',
  '.KSEESSEESK.',
  '.KSSSSSSSSK.',
  '..KSSMMSSK..',
  '.KUUUUUUUUK.',
  'KSUUDUUDUUSK',
  'KSUBBYBBBUSK',
  '.KPPPPPPPPK.',
];
const LEGS_A = ['.KPPK..KPPK.', '.KOOK..KOOK.', '.KKKK..KKKK.'];
const LEGS_B = ['.KPPKKPPK...', 'KOOK..KOOK..', 'KKKK..KKKK..'];
const PAL_ME = { K: '#2b1d14', G: '#4f7a2e', R: '#e8322b', S: '#f4c79a', E: '#2b1d14', M: '#d9776b', U: '#5f8f3a', D: '#456b28', B: '#8a5a2b', Y: '#ffd23f', P: '#4c7530', O: '#3b2a1c' };
const PAL_MATE = Object.assign({}, PAL_ME, { G: '#5b7f3a', U: '#6f9a48', P: '#587f3a', S: '#e9b98a' });
const PAL_ENEMY = Object.assign({}, PAL_ME, { G: '#555b66', R: '#555b66', U: '#7a7f8c', D: '#5e636e', P: '#5e636e', Y: '#999' });
function soldierSprites(pal) {
  return [makeSprite(SOLDIER_TOP.concat(LEGS_A), pal), makeSprite(SOLDIER_TOP.concat(LEGS_B), pal)];
}
const SPR = { me: soldierSprites(PAL_ME), mate: soldierSprites(PAL_MATE), enemy: soldierSprites(PAL_ENEMY) };
// draws a soldier with feet at (x, y)
function drawSoldier(kind, x, y, scale = 4, frame = 0, face = 1) {
  const s = SPR[kind][Math.abs(Math.floor(frame)) % 2];
  const w = s.width * scale, h = s.height * scale;
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  ctx.beginPath(); ctx.ellipse(x, y, w * 0.4, scale * 2, 0, 0, Math.PI * 2); ctx.fill();
  ctx.translate(Math.round(x), Math.round(y));
  if (face < 0) ctx.scale(-1, 1);
  ctx.drawImage(s, -w / 2, -h, w, h);
  ctx.restore();
}

// ---------- drawing helpers ----------
function rr(x, y, w, h, r) {
  ctx.beginPath(); ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function text(s, x, y, size, color = '#fff', align = 'center', stroke = '#2b1d14') {
  ctx.font = `bold ${size}px ${FONT}`; ctx.textAlign = align; ctx.textBaseline = 'middle';
  if (stroke) { ctx.lineWidth = Math.max(3, size / 6); ctx.strokeStyle = stroke; ctx.lineJoin = 'round'; ctx.strokeText(s, x, y); }
  ctx.fillStyle = color; ctx.fillText(s, x, y);
}
function emoji(ch, x, y, size) {
  ctx.font = `${size}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#000';
  ctx.fillText(ch, x, y);
}
function starShape(x, y, r, fill = '#ffd23f', stroke = '#b8860b') {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? r * 0.45 : r;
    ctx.lineTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad);
  }
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
  if (stroke) { ctx.lineWidth = 3; ctx.strokeStyle = stroke; ctx.stroke(); }
}
function button(b) {
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; rr(b.x, b.y + 6, b.w, b.h, 18); ctx.fill();
  ctx.fillStyle = b.color || '#e8322b'; rr(b.x, b.y, b.w, b.h, 18); ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = '#2b1d14'; ctx.stroke();
  text(b.label, b.x + b.w / 2, b.y + b.h / 2 + 2, b.size || 34);
}
const inside = (b, x, y) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h;
function sky(top = '#8fd3ff', bottom = '#d8f1ff') {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, top); g.addColorStop(1, bottom);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
function cloud(x, y, s = 1) {
  ctx.fillStyle = '#fff';
  [[0, 0, 40], [35, -15, 34], [70, 0, 38], [35, 10, 36]].forEach(([dx, dy, r]) => {
    ctx.beginPath(); ctx.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2); ctx.fill();
  });
}
function hills(off, color, base, amp) {
  ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(0, H);
  for (let x = 0; x <= W; x += 16) ctx.lineTo(x, base - Math.sin((x + off) / 120) * amp - Math.sin((x + off) / 47) * amp * 0.3);
  ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
}
function chinaFlag(x, y, w, wave) {
  const h = w * 2 / 3;
  ctx.fillStyle = '#de2910';
  ctx.beginPath(); ctx.moveTo(x, y);
  for (let i = 0; i <= 10; i++) ctx.lineTo(x + w * i / 10, y + Math.sin(wave + i * 0.6) * 3);
  for (let i = 10; i >= 0; i--) ctx.lineTo(x + w * i / 10, y + h + Math.sin(wave + i * 0.6) * 3);
  ctx.closePath(); ctx.fill();
  starShape(x + w * 0.17, y + h * 0.28, w * 0.11, '#ffde00', null);
  [[0.33, 0.1], [0.4, 0.2], [0.4, 0.35], [0.33, 0.45]].forEach(([a, b]) => starShape(x + w * a, y + h * b, w * 0.035, '#ffde00', null));
}

// ---------- particles, timers, home button ----------
let parts = [];
function burst(x, y, colors, n = 18, speed = 260) {
  for (let i = 0; i < n; i++) {
    const a = rand(0, Math.PI * 2), v = rand(speed * 0.3, speed);
    parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 80, life: rand(0.5, 1), max: 1, c: colors[i % colors.length], s: randi(4, 9) });
  }
}
function starBurst(x, y) {
  for (let i = 0; i < 6; i++) {
    const a = rand(-Math.PI, 0);
    parts.push({ x, y, vx: Math.cos(a) * 200, vy: Math.sin(a) * 250, life: 1, max: 1, star: true, s: 14 });
  }
}
let timers = [];
function later(sec, fn) { timers.push({ t: sec, fn, scene }); }
const HOME = { x: 18, y: 16, w: 74, h: 74 };
function drawHome() {
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; rr(HOME.x, HOME.y + 5, HOME.w, HOME.h, 16); ctx.fill();
  ctx.fillStyle = '#f7e6b5'; rr(HOME.x, HOME.y, HOME.w, HOME.h, 16); ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = '#2b1d14'; ctx.stroke();
  const cx = HOME.x + 37, cy = HOME.y + 40;
  ctx.fillStyle = '#e8322b';
  ctx.beginPath(); ctx.moveTo(cx - 24, cy - 2); ctx.lineTo(cx, cy - 24); ctx.lineTo(cx + 24, cy - 2); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#8a5a2b'; ctx.fillRect(cx - 16, cy - 2, 32, 24);
  ctx.fillStyle = '#2b1d14'; ctx.fillRect(cx - 5, cy + 8, 10, 14);
}
function drawStarCount() {
  const x = W - 150, y = 8;
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; rr(x, y, 132, 60, 30); ctx.fill();
  starShape(x + 32, y + 30, 22);
  text(String(save.stars), x + 90, y + 32, 32);
}

// ---------- result panel ----------
let result = null;
function showResult(title, stars, retrySceneName) {
  result = { title, stars, retry: retrySceneName, t: 0, shown: 0 };
  save.best = save.best || {};
  save.best[retrySceneName] = Math.max(save.best[retrySceneName] || 0, stars);
  addStars(stars);
  sfx.win();
  say(title + ' 你得到了' + NUM_ZH[stars] + '颗星星！');
}
const R_RETRY = { x: 250, y: 380, w: 210, h: 80, label: '再玩一次', color: '#4f9a3a' };
const R_HOME = { x: 500, y: 380, w: 210, h: 80, label: '回营地', color: '#e8322b' };
function drawResult() {
  ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#f7e6b5'; rr(200, 90, 560, 400, 28); ctx.fill();
  ctx.lineWidth = 6; ctx.strokeStyle = '#2b1d14'; ctx.stroke();
  text(result.title, W / 2, 150, 46, '#e8322b');
  for (let i = 0; i < 3; i++) {
    const on = i < result.shown;
    const pulse = on ? 1 + Math.max(0, 0.3 - (result.t - 0.5 - i * 0.45)) : 1;
    starShape(W / 2 + (i - 1) * 120, 265, 46 * pulse, on ? '#ffd23f' : '#d8c9a0', on ? '#b8860b' : '#b5a57f');
  }
  if (result.t > 0.8) { button(R_RETRY); button(R_HOME); }
}
function updateResult(dt) {
  result.t += dt;
  const n = Math.min(result.stars, Math.floor((result.t - 0.5) / 0.45) + 1);
  if (n > result.shown && result.t > 0.5) { result.shown = n; tone(700 + n * 150, 0.15, 'square', 0.05); burst(W / 2 + (n - 2) * 120, 265, ['#ffd23f', '#fff'], 14); }
}
function tapResult(x, y) {
  if (result.t < 0.8) return;
  if (inside(R_RETRY, x, y)) { const r = result.retry; result = null; sfx.tap(); go(r); }
  else if (inside(R_HOME, x, y)) { result = null; sfx.tap(); go('camp'); }
}

// ---------- scene manager ----------
const scenes = {};
let scene = null, nextScene = null, fade = 0, fadeDir = 0;
function go(name) { if (fadeDir) return; nextScene = scenes[name]; fadeDir = 1; }

// ================= TITLE =================
scenes.title = {
  t: 0,
  enter() { this.t = 0; },
  update(dt) { this.t += dt; },
  draw() {
    sky('#ffb36b', '#ffe3a8');
    hills(this.t * 10, '#7cae4a', 430, 30);
    hills(this.t * 25 + 300, '#5f9438', 470, 22);
    chinaFlag(700, 90, 150, this.t * 4);
    ctx.fillStyle = '#6b4a2b'; ctx.fillRect(694, 90, 8, 300);
    text('小小特种兵', W / 2, 150, 92, '#ffd23f', 'center', '#7a1d12');
    for (let i = 0; i < 3; i++) {
      const fr = Math.floor(this.t * 4 + i) % 2;
      drawSoldier(i === 1 ? 'me' : 'mate', 340 + i * 140, 420 + (fr ? -3 : 0), 6, fr, 1);
    }
    const p = 1 + Math.sin(this.t * 4) * 0.04;
    ctx.save(); ctx.translate(W / 2, 485); ctx.scale(p, p);
    button({ x: -130, y: -40, w: 260, h: 80, label: '点我开始', color: '#e8322b', size: 38 });
    ctx.restore();
  },
  tap() { audio(); sfx.go(); say('小小特种兵，出发！'); go('camp'); },
};

// ================= CAMP =================
const BUILD_W = 180, BUILD_H = 120;
const BOARD = { x: 640, y: 236, w: 96, h: 74 };
const MUSIC_BTN = { x: 18, y: 448, w: 74, h: 74 };
function drawMusicBtn() {
  const b = MUSIC_BTN;
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; rr(b.x, b.y + 5, b.w, b.h, 16); ctx.fill();
  ctx.fillStyle = save.music ? '#f7e6b5' : '#bbb'; rr(b.x, b.y, b.w, b.h, 16); ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = '#2b1d14'; ctx.stroke();
  emoji(save.music ? '🎵' : '🔇', b.x + b.w / 2, b.y + b.h / 2 + 2, 38);
}
scenes.camp = {
  buildings: [
    { name: '跑步训练', icon: '🏃', x: 50, y: 100, scene: 'run', roof: '#b5462f' },
    { name: '跳高训练', icon: '🤸', x: 390, y: 100, scene: 'jump', roof: '#c76b2a' },
    { name: '射击靶场', icon: '🎯', x: 730, y: 100, scene: 'shoot', roof: '#8a3b2a' },
    { name: '食堂', icon: '🍚', x: 50, y: 370, scene: 'canteen', roof: '#4a7aa8' },
    { name: '娱乐室', icon: '⚽', x: 390, y: 370, scene: 'fun', roof: '#7a5aa8' },
    { name: '作战任务', icon: '🚁', x: 730, y: 370, scene: 'mission', roof: '#4f6b3a' },
  ],
  bg: null, greeted: false, t: 0,
  player: { x: 470, y: 300, tx: 470, ty: 300, face: 1, walk: 0, target: null },
  npcs: [
    { x: 300, y: 290, tx: 300, ty: 290, wait: 1, walk: 0, face: 1 },
    { x: 650, y: 310, tx: 650, ty: 310, wait: 2, walk: 0, face: -1 },
  ],
  marker: null,
  enter() {
    if (!this.bg) this.bg = this.makeBg();
    const p = this.player; p.target = null; p.tx = p.x; p.ty = p.y;
    if (p.y < 230) { p.y = p.ty = 240; }
    if (p.y > 480) { p.y = p.ty = 330; }
    if (!this.greeted) { this.greeted = true; later(0.6, () => say('欢迎来到特种兵营地！点一点房子，去训练吧！')); }
  },
  makeBg() {
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d');
    g.fillStyle = '#7cbf4a'; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 900; i++) {
      g.fillStyle = Math.random() < 0.5 ? '#6fb041' : '#89c95a';
      g.fillRect(randi(0, W / 4) * 4, randi(0, H / 4) * 4, 4, 4);
    }
    // dirt paths
    g.fillStyle = '#d9b77a';
    g.fillRect(0, 232, W, 72);
    this.buildings.forEach(b => {
      const dx = b.x + BUILD_W / 2 - 28;
      if (b.y < 200) g.fillRect(dx, b.y + BUILD_H, 56, 232 - (b.y + BUILD_H));
      else g.fillRect(dx, 304, 56, b.y - 304 + 10);
    });
    g.fillStyle = '#c9a466';
    for (let i = 0; i < 160; i++) g.fillRect(randi(0, W / 4) * 4, randi(58, 75) * 4, 4, 4);
    // flowers
    const fl = ['#ffffff', '#ffd23f', '#ff7aa8', '#ff5a3c'];
    for (let i = 0; i < 70; i++) {
      const x = randi(0, W / 4) * 4, y = randi(0, H / 4) * 4;
      if (y > 220 && y < 316) continue;
      g.fillStyle = fl[i % 4]; g.fillRect(x, y, 4, 4);
    }
    return c;
  },
  drawTree(x, y) {
    ctx.fillStyle = '#6b4a2b'; ctx.fillRect(x - 6, y - 24, 12, 26);
    ctx.fillStyle = '#3f7a2a'; ctx.beginPath(); ctx.arc(x, y - 44, 30, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#56993a'; ctx.beginPath(); ctx.arc(x - 8, y - 52, 18, 0, Math.PI * 2); ctx.fill();
  },
  drawBuilding(b) {
    const { x, y } = b, w = BUILD_W, h = BUILD_H;
    ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.fillRect(x + 8, y + h - 6, w, 12);
    ctx.fillStyle = '#c8945a'; ctx.fillRect(x + 10, y + 40, w - 20, h - 40);
    ctx.fillStyle = '#b07d48';
    for (let yy = y + 52; yy < y + h; yy += 14) ctx.fillRect(x + 10, yy, w - 20, 3);
    ctx.fillStyle = b.roof;
    for (let i = 0; i < 5; i++) ctx.fillRect(x + i * 8, y + 8 + i * 8, w - i * 16, 10);
    ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.fillRect(x, y + 48, w, 4);
    // door + windows
    ctx.fillStyle = '#5a3a1e'; ctx.fillRect(x + w / 2 - 18, y + h - 46, 36, 46);
    ctx.fillStyle = '#ffd23f'; ctx.fillRect(x + w / 2 + 8, y + h - 26, 5, 5);
    ctx.fillStyle = '#9fd8ff'; ctx.fillRect(x + 26, y + 64, 30, 24); ctx.fillRect(x + w - 56, y + 64, 30, 24);
    ctx.strokeStyle = '#5a3a1e'; ctx.lineWidth = 3; ctx.strokeRect(x + 26, y + 64, 30, 24); ctx.strokeRect(x + w - 56, y + 64, 30, 24);
    // sign
    ctx.fillStyle = '#f7e6b5'; rr(x + 14, y - 22, w - 28, 40, 8); ctx.fill();
    ctx.strokeStyle = '#2b1d14'; ctx.lineWidth = 3; ctx.stroke();
    ctx.font = `30px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText(b.icon, x + 20, y - 1);
    text(b.name, x + w / 2 + 16, y - 1, 24, '#2b1d14', 'center', null);
    if (b.locked) {
      ctx.fillStyle = 'rgba(80,80,80,0.35)'; ctx.fillRect(x + 10, y + 40, w - 20, h - 40);
      ctx.fillStyle = '#f2b632'; rr(x + w / 2 - 50, y + 50, 100, 30, 8); ctx.fill();
      ctx.strokeStyle = '#2b1d14'; ctx.lineWidth = 2; ctx.stroke();
      text('建设中', x + w / 2, y + 66, 20, '#2b1d14', 'center', null);
    }
  },
  door(b) { return { x: b.x + BUILD_W / 2, y: b.y < 200 ? b.y + BUILD_H + 22 : b.y + BUILD_H + 16 }; },
  moveActor(a, speed, dt) {
    const dx = a.tx - a.x, dy = a.ty - a.y, d = Math.hypot(dx, dy);
    if (d < 3) { a.x = a.tx; a.y = a.ty; return true; }
    const s = Math.min(d, speed * dt);
    a.x += dx / d * s; a.y += dy / d * s;
    if (Math.abs(dx) > 2) a.face = dx > 0 ? 1 : -1;
    a.walk += s;
    return false;
  },
  update(dt) {
    this.t += dt;
    const p = this.player;
    const prevStep = Math.floor(p.walk / 40);
    const arrived = this.moveActor(p, 230, dt);
    if (Math.floor(p.walk / 40) !== prevStep) sfx.step();
    if (arrived && p.target) {
      const b = p.target; p.target = null;
      if (b.locked) say(b.name + '还在建设中，过几天再来吧！');
      else go(b.scene);
    }
    this.npcs.forEach(n => {
      if (this.moveActor(n, 70, dt)) {
        n.wait -= dt;
        if (n.wait <= 0) { n.tx = rand(120, 840); n.ty = rand(250, 300); n.wait = rand(1.5, 4); }
      }
    });
    if (this.marker) { this.marker.t -= dt; if (this.marker.t <= 0) this.marker = null; }
  },
  draw() {
    ctx.drawImage(this.bg, 0, 0, W, H);
    [[20, 230], [940, 230], [20, 535], [940, 535], [300, 215], [690, 215], [300, 535], [690, 535]].forEach(([x, y]) => this.drawTree(x, y));
    this.buildings.forEach(b => this.drawBuilding(b));
    // flagpole in the middle
    ctx.fillStyle = '#9a9a9a'; ctx.fillRect(555, 170, 6, 140);
    ctx.fillStyle = '#777'; ctx.fillRect(545, 306, 26, 8);
    chinaFlag(561, 172, 66, this.t * 4);
    if (this.marker) {
      ctx.strokeStyle = `rgba(255,255,255,${this.marker.t * 2})`; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.ellipse(this.marker.x, this.marker.y, 22 * (1.3 - this.marker.t), 9 * (1.3 - this.marker.t), 0, 0, Math.PI * 2); ctx.stroke();
    }
    const actors = this.npcs.map(n => ({ a: n, kind: 'mate' })).concat([{ a: this.player, kind: 'me' }]);
    actors.sort((u, v) => u.a.y - v.a.y).forEach(({ a, kind }) => {
      const moving = a.x !== a.tx || a.y !== a.ty;
      drawSoldier(kind, a.x, a.y, 4, moving ? Math.floor(a.walk / 20) : 0, a.face);
    });
    // arrow over the player
    const p = this.player, bob = Math.sin(this.t * 6) * 4;
    ctx.fillStyle = '#ffd23f'; ctx.strokeStyle = '#2b1d14'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(p.x - 12, p.y - 92 + bob); ctx.lineTo(p.x + 12, p.y - 92 + bob); ctx.lineTo(p.x, p.y - 78 + bob); ctx.closePath(); ctx.fill(); ctx.stroke();
    drawStarCount();
    this.drawBoard();
    drawMusicBtn();
  },
  drawBoard() {
    const b = BOARD;
    ctx.fillStyle = '#6b4a2b'; ctx.fillRect(b.x + 10, b.y + 40, 8, 34); ctx.fillRect(b.x + b.w - 18, b.y + 40, 8, 34);
    ctx.fillStyle = '#e8322b'; rr(b.x, b.y, b.w, 48, 8); ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = '#2b1d14'; ctx.stroke();
    starShape(b.x + 18, b.y + 24, 11, '#ffd23f', null);
    text('光荣榜', b.x + b.w / 2 + 10, b.y + 25, 18, '#ffd23f', 'center', null);
  },
  tap(x, y) {
    sfx.tap();
    const p = this.player;
    if (inside(MUSIC_BTN, x, y)) { toggleMusic(); return; }
    if (inside(BOARD, x, y)) { p.tx = BOARD.x + BOARD.w / 2; p.ty = BOARD.y + 90; p.target = { name: '光荣榜', scene: 'medals' }; say('光荣榜'); return; }
    for (const b of this.buildings) {
      if (x >= b.x && x <= b.x + BUILD_W && y >= b.y - 24 && y <= b.y + BUILD_H) {
        const d = this.door(b); p.tx = d.x; p.ty = d.y; p.target = b;
        say(b.name);
        return;
      }
    }
    for (const n of this.npcs) {
      if (Math.abs(x - n.x) < 30 && y < n.y + 10 && y > n.y - 75) { say('你好，战友！'); n.wait = 2; n.tx = n.x; n.ty = n.y; n.face = p.x < n.x ? -1 : 1; return; }
    }
    p.target = null;
    p.tx = clamp(x, 30, W - 30); p.ty = clamp(y, 210, 520);
    this.marker = { x: p.tx, y: p.ty, t: 0.5 };
  },
};

// ================= RUNNING RACE =================
const LANES = [330, 385, 440];
scenes.run = {
  enter() {
    this.len = 3000;
    this.runners = [
      { x: 0, v: 0, lane: 0, kind: 'mate', base: rand(150, 175), done: false },
      { x: 0, v: 0, lane: 1, kind: 'me', me: true, done: false },
      { x: 0, v: 0, lane: 2, kind: 'mate', base: rand(140, 170), done: false },
    ];
    this.me = this.runners[1];
    this.state = 'count'; this.t = 0; this.cdIdx = -1;
    this.order = []; this.flag = 0; this.cam = 0; this.btnPulse = 0;
    say('跑步比赛！一直点屏幕，跑得更快！');
  },
  sx(wx) { return wx - this.cam + 140; },
  update(dt) {
    this.t += dt; this.btnPulse = Math.max(0, this.btnPulse - dt * 4);
    if (this.state === 'count') {
      const idx = Math.floor((this.t - 2.2) / 0.9);
      if (idx > this.cdIdx && idx >= 0) {
        this.cdIdx = idx;
        if (idx < 3) { say(NUM_ZH[3 - idx]); sfx.beep(); }
        else { say('出发！'); sfx.go(); this.state = 'go'; }
      }
      return;
    }
    this.runners.forEach((r, i) => {
      if (r.me) {
        if (this.state === 'go') r.v += (40 - r.v) * 1.2 * dt; else r.v *= 0.97;
      } else {
        const target = r.done ? 60 : r.base + Math.sin(this.t * 1.3 + i) * 20;
        r.v += (target - r.v) * 2 * dt;
      }
      r.x += r.v * dt;
      if (!r.done && r.x >= this.len) { r.done = true; this.order.push(r); }
    });
    const me = this.me;
    while (this.flag < 5 && me.x >= (this.flag + 1) * 500) { this.flag++; say(NUM_ZH[this.flag]); tone(500 + this.flag * 80, 0.1, 'square', 0.04); }
    if (this.state === 'go' && me.done) {
      this.state = 'done';
      const rank = this.order.indexOf(me) + 1;
      say('到终点了！你是第' + NUM_ZH[rank] + '名！');
      burst(this.sx(me.x), LANES[me.lane] - 40, ['#ffd23f', '#e8322b', '#fff', '#4f9a3a'], 30);
      later(2.2, () => showResult(rank === 1 ? '第一名！太棒了！' : '跑完啦！真厉害！', 4 - rank, 'run'));
    }
    this.cam = Math.max(0, me.x - 240);
  },
  draw() {
    sky();
    cloud(800 - (this.cam * 0.05) % 1200, 90, 0.9); cloud(300 - (this.cam * 0.05) % 1200 + 1200, 70, 0.7);
    hills(this.cam * 0.2, '#9ccc6a', 250, 25);
    // stands with flags
    ctx.fillStyle = '#7cbf4a'; ctx.fillRect(0, 260, W, 50);
    const off = (this.cam * 0.6) % 120;
    for (let x = -off; x < W; x += 120) { ctx.fillStyle = x % 240 < 120 ? '#e8322b' : '#ffd23f'; ctx.fillRect(x, 268, 60, 10); }
    // track
    ctx.fillStyle = '#c8553d'; ctx.fillRect(0, 300, W, 165);
    ctx.fillStyle = '#fff'; [357, 412].forEach(y => ctx.fillRect(0, y, W, 4));
    ctx.fillStyle = '#7cbf4a'; ctx.fillRect(0, 465, W, 75);
    ctx.fillStyle = '#6fb041';
    for (let x = -(this.cam % 60); x < W; x += 60) ctx.fillRect(x, 480, 30, 8);
    // start line
    const sl = this.sx(0); if (sl > -20 && sl < W) { ctx.fillStyle = '#fff'; ctx.fillRect(sl, 300, 6, 165); }
    // number flags
    for (let i = 1; i <= 5; i++) {
      const x = this.sx(i * 500);
      if (x < -80 || x > W + 80) continue;
      ctx.fillStyle = '#6b4a2b'; ctx.fillRect(x, 200, 6, 100);
      ctx.fillStyle = i <= this.flag ? '#ffd23f' : '#fff'; ctx.fillRect(x + 6, 200, 64, 48);
      ctx.strokeStyle = '#2b1d14'; ctx.lineWidth = 3; ctx.strokeRect(x + 6, 200, 64, 48);
      text(String(i), x + 38, 226, 38, '#e8322b');
    }
    // finish line
    const fx = this.sx(this.len);
    if (fx > -40 && fx < W + 40) {
      for (let yy = 300; yy < 465; yy += 15) for (let k = 0; k < 2; k++) {
        ctx.fillStyle = ((yy / 15) + k) % 2 < 1 ? '#fff' : '#222'; ctx.fillRect(fx + k * 15, yy, 15, 15);
      }
      ctx.fillStyle = '#6b4a2b'; ctx.fillRect(fx - 4, 150, 8, 150); ctx.fillRect(fx + 30, 150, 8, 150);
      ctx.fillStyle = '#e8322b'; ctx.fillRect(fx - 4, 150, 42, 36);
      text('终点', fx + 17, 168, 22, '#fff', 'center', null);
    }
    this.runners.forEach(r => {
      const x = this.sx(r.x), y = LANES[r.lane];
      const fr = this.state === 'count' ? 0 : Math.floor(r.x / 28);
      drawSoldier(r.kind, x, y + (fr % 2 ? -3 : 0), 4, fr, 1);
      if (r.me) {
        ctx.fillStyle = '#ffd23f'; ctx.strokeStyle = '#2b1d14'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(x - 12, y - 96); ctx.lineTo(x + 12, y - 96); ctx.lineTo(x, y - 82); ctx.closePath(); ctx.fill(); ctx.stroke();
      }
    });
    // progress bar
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; rr(260, 30, 440, 28, 14); ctx.fill();
    ctx.fillStyle = '#ffd23f'; rr(264, 34, Math.max(20, 432 * clamp(this.me.x / this.len, 0, 1)), 20, 10); ctx.fill();
    if (this.state === 'count' && this.cdIdx >= 0 && this.cdIdx < 3) text(String(3 - this.cdIdx), W / 2, 180, 140, '#ffd23f');
    if (this.state === 'go') {
      const s = 1 + this.btnPulse * 0.25;
      ctx.save(); ctx.translate(840, 450); ctx.scale(s, s);
      ctx.fillStyle = '#e8322b'; ctx.beginPath(); ctx.arc(0, 0, 70, 0, Math.PI * 2); ctx.fill();
      ctx.lineWidth = 5; ctx.strokeStyle = '#2b1d14'; ctx.stroke();
      text('快跑!', 0, 2, 36);
      ctx.restore();
    }
  },
  tap() {
    if (this.state !== 'go') return;
    this.me.v = Math.min(330, this.me.v + 60);
    this.btnPulse = 1; sfx.step();
  },
};

// ================= HIGH JUMP =================
const GROUND = 440, BAR_X = 600, ZONE_A = 380, ZONE_B = 515;
scenes.jump = {
  enter() {
    this.level = 1; this.fails = 0; this.reset(true);
  },
  barH() { return 40 + this.level * 22; },
  reset(first) {
    this.x = 90; this.y = GROUND; this.state = 'ready'; this.t = 0; this.barDrop = 0; this.walk = 0;
    if (first) say('跳高训练！跑到黄色的地方，就点一下！');
    else say('高度' + NUM_ZH[this.level] + '，准备！');
    later(first ? 3.2 : 1.6, () => { this.state = 'run'; });
  },
  startJump(good) {
    this.state = 'jump'; this.t = 0; this.good = good;
    this.jx0 = this.x; this.jx1 = 740;
    this.peak = good ? this.barH() + 50 : this.barH() * 0.45;
    sfx.jump();
  },
  update(dt) {
    this.t += dt;
    if (this.state === 'run') {
      this.x += 185 * dt; this.walk += 185 * dt;
      if (this.x > ZONE_B) {
        this.state = 'stop'; sfx.wrong();
        say('要在黄色的地方点哦！再来一次！');
        later(2, () => this.reset(false));
      }
    } else if (this.state === 'jump') {
      const T = 0.9, p = Math.min(1, this.t / T);
      this.x = this.jx0 + (this.jx1 - this.jx0) * p;
      this.y = GROUND - 4 * this.peak * p * (1 - p) - (p > 0.75 ? 0 : 0);
      if (!this.good && this.x > BAR_X - 20 && this.barDrop === 0) { this.barDrop = 0.01; tone(150, 0.3, 'triangle', 0.08); }
      if (p >= 1) {
        this.y = GROUND - 26; this.state = 'land';
        if (this.good) {
          say(this.level === 5 ? '最高的也跳过去了！' : '跳过去了！真棒！');
          sfx.pop(); burst(this.x, this.y - 40, ['#ffd23f', '#fff', '#e8322b'], 24); starBurst(this.x, this.y - 60);
          later(2, () => {
            if (this.level >= 5) {
              const stars = this.fails <= 2 ? 3 : this.fails <= 5 ? 2 : 1;
              showResult('跳高完成！', stars, 'jump');
            } else { this.level++; this.reset(false); }
          });
        } else {
          this.fails++;
          say('哎呀，碰到杆子了！再试一次！');
          later(2.2, () => this.reset(false));
        }
      }
    } else if (this.state === 'stop' || this.state === 'ready') {
      // idle
    }
    if (this.barDrop > 0) this.barDrop = Math.min(1, this.barDrop + dt * 3);
  },
  draw() {
    sky('#9fdcff', '#e6f6ff');
    cloud(200, 90, 0.8); cloud(700, 60, 0.6);
    hills(0, '#a6d672', 330, 20);
    ctx.fillStyle = '#7cbf4a'; ctx.fillRect(0, 360, W, H - 360);
    ctx.fillStyle = '#c8553d'; ctx.fillRect(0, GROUND - 6, 620, 30);
    // yellow take-off zone
    const inZone = this.state === 'run' && this.x >= ZONE_A && this.x <= ZONE_B;
    const flash = inZone ? (Math.sin(this.t * 20) > 0 ? 1 : 0.6) : 0.7;
    ctx.fillStyle = `rgba(255,210,63,${flash})`; ctx.fillRect(ZONE_A, GROUND - 6, ZONE_B - ZONE_A, 30);
    ctx.strokeStyle = '#b8860b'; ctx.lineWidth = 3; ctx.strokeRect(ZONE_A, GROUND - 6, ZONE_B - ZONE_A, 30);
    // mat
    ctx.fillStyle = '#3d7ad6'; rr(640, GROUND - 30, 200, 42, 10); ctx.fill();
    ctx.fillStyle = '#5d95e8'; ctx.fillRect(650, GROUND - 26, 180, 10);
    // posts with number marks
    const postsX = [BAR_X - 20, BAR_X + 20];
    postsX.forEach((px, i) => {
      ctx.fillStyle = '#ddd'; ctx.fillRect(px - 4, GROUND - 170, 8, 170);
      ctx.strokeStyle = '#2b1d14'; ctx.lineWidth = 2; ctx.strokeRect(px - 4, GROUND - 170, 8, 170);
      if (i === 1) for (let l = 1; l <= 5; l++) {
        const yy = GROUND - (40 + l * 22);
        ctx.fillStyle = '#2b1d14'; ctx.fillRect(px + 4, yy - 1, 8, 3);
        text(String(l), px + 26, yy, 18, l === this.level ? '#ffd23f' : '#fff');
      }
    });
    const bh = this.barH() * (1 - this.barDrop);
    ctx.strokeStyle = '#e8322b'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(postsX[0] - 6, GROUND - bh); ctx.lineTo(postsX[1] + 6, GROUND - bh); ctx.stroke();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 8; ctx.setLineDash([8, 8]);
    ctx.beginPath(); ctx.moveTo(postsX[0] - 6, GROUND - bh); ctx.lineTo(postsX[1] + 6, GROUND - bh); ctx.stroke();
    ctx.setLineDash([]);
    // soldier
    const fr = this.state === 'run' ? Math.floor(this.walk / 24) : (this.state === 'jump' ? 1 : 0);
    drawSoldier('me', this.x, this.y, 4, fr, 1);
    if (inZone) {
      const s = 1 + Math.sin(this.t * 16) * 0.1;
      ctx.save(); ctx.translate(this.x, GROUND - 130); ctx.scale(s, s);
      text('点!', 0, 0, 60, '#ffd23f'); ctx.restore();
    }
    text('高度 ' + this.level, W / 2, 50, 40, '#fff');
    for (let i = 0; i < 5; i++) starShape(W / 2 - 80 + i * 40, 95, 14, i < this.level - (this.state === 'land' && this.good ? 0 : 1) ? '#ffd23f' : '#ccc', '#2b1d14');
  },
  tap() {
    if (this.state !== 'run') return;
    if (this.x >= ZONE_A && this.x <= ZONE_B) this.startJump(true);
    else this.startJump(false);
  },
};

// ================= SHOOTING RANGE =================
scenes.shoot = {
  enter() {
    this.round = 0; this.total = 10; this.correct = 0; this.shots = []; this.targets = []; this.t = 0;
    this.aim = { x: W / 2, y: 250 };
    say('射击训练！听口令，打对的数字！');
    this.lock = true;
    later(2.6, () => this.next());
  },
  next() {
    this.round++;
    if (this.round > this.total) {
      const stars = this.correct >= 9 ? 3 : this.correct >= 6 ? 2 : 1;
      showResult('射击训练完成！', stars, 'shoot');
      return;
    }
    const maxN = this.round <= 5 ? 5 : 9;
    const count = this.round <= 3 ? 3 : 4;
    const nums = shuffle(Array.from({ length: maxN }, (_, i) => i + 1)).slice(0, count);
    this.answer = nums[randi(0, count - 1)];
    const gap = W / (count + 1);
    this.targets = nums.map((n, i) => ({ n, x: gap * (i + 1), baseY: 240, y: 240, ph: rand(0, 6), wob: 0, alive: true, rise: 0 }));
    this.firstTry = true; this.lock = false;
    say('打数字' + NUM_ZH[this.answer] + '！');
  },
  update(dt) {
    this.t += dt;
    this.targets.forEach(tg => {
      tg.rise = Math.min(1, tg.rise + dt * 3);
      tg.y = tg.baseY + Math.sin(this.t * 2 + tg.ph) * 12 + (1 - tg.rise) * 200;
      tg.wob = Math.max(0, tg.wob - dt * 2);
    });
    this.shots.forEach(s => s.t -= dt);
    this.shots = this.shots.filter(s => s.t > 0);
  },
  draw() {
    sky('#a8d8ff', '#e9f6ff');
    hills(100, '#9ccc6a', 300, 18);
    ctx.fillStyle = '#d9b77a'; ctx.fillRect(0, 330, W, H - 330);
    ctx.fillStyle = '#8a5a2b';
    for (let x = 0; x < W; x += 48) ctx.fillRect(x, 300, 30, 44);
    ctx.fillStyle = '#6b4a2b'; ctx.fillRect(0, 310, W, 6);
    this.targets.forEach(tg => {
      if (!tg.alive) return;
      const wx = Math.sin(tg.wob * 30) * 10 * tg.wob;
      const x = tg.x + wx, y = tg.y;
      ctx.fillStyle = '#6b4a2b'; ctx.fillRect(tg.x - 5, y + 40, 10, 420 - y);
      [['#fff', 60], ['#e8322b', 50], ['#fff', 38], ['#e8322b', 26]].forEach(([c, r]) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); });
      ctx.lineWidth = 4; ctx.strokeStyle = '#2b1d14'; ctx.beginPath(); ctx.arc(x, y, 60, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, 30, 0, Math.PI * 2); ctx.fill();
      text(String(tg.n), x, y + 3, 48, '#2b1d14', 'center', null);
    });
    // sandbags
    ctx.fillStyle = '#b89a5e';
    for (let x = -20; x < W; x += 70) { rr(x, 470, 80, 40, 16); ctx.fill(); }
    ctx.fillStyle = '#a3874f';
    for (let x = 15; x < W; x += 70) { rr(x, 495, 80, 45, 16); ctx.fill(); }
    // shots
    this.shots.forEach(s => {
      ctx.strokeStyle = `rgba(255,230,120,${s.t * 4})`; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(s.x0, s.y0); ctx.lineTo(s.x, s.y); ctx.stroke();
    });
    // gun at the bottom, pointing at the last aim point
    const gx = W / 2, gy = 540;
    const ang = Math.atan2(this.aim.y - gy, this.aim.x - gx);
    ctx.save(); ctx.translate(gx, gy); ctx.rotate(ang);
    ctx.fillStyle = '#3b4a2a'; ctx.fillRect(0, -14, 120, 28);
    ctx.fillStyle = '#2b2b2b'; ctx.fillRect(110, -8, 50, 16);
    ctx.fillStyle = '#8a5a2b'; ctx.fillRect(-30, -18, 40, 36);
    ctx.restore();
    // crosshair
    ctx.strokeStyle = '#e8322b'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(this.aim.x, this.aim.y, 18, 0, Math.PI * 2);
    ctx.moveTo(this.aim.x - 28, this.aim.y); ctx.lineTo(this.aim.x + 28, this.aim.y);
    ctx.moveTo(this.aim.x, this.aim.y - 28); ctx.lineTo(this.aim.x, this.aim.y + 28); ctx.stroke();
    // order bubble: number + dots
    if (this.answer && this.round <= this.total) {
      ctx.fillStyle = '#f7e6b5'; rr(W / 2 - 150, 14, 300, 120, 20); ctx.fill();
      ctx.lineWidth = 4; ctx.strokeStyle = '#2b1d14'; ctx.stroke();
      text('打', W / 2 - 100, 58, 40, '#2b1d14', 'center', null);
      text(String(this.answer), W / 2 - 20, 58, 64, '#e8322b');
      for (let i = 0; i < this.answer; i++) {
        ctx.fillStyle = '#e8322b'; ctx.beginPath(); ctx.arc(W / 2 - ((this.answer - 1) * 26) / 2 + i * 26, 112, 9, 0, Math.PI * 2); ctx.fill();
      }
      text(this.round + '/' + this.total, W / 2 + 95, 58, 26, '#2b1d14', 'center', null);
    }
    drawStarCount();
  },
  tap(x, y) {
    this.aim = { x, y };
    this.shots.push({ x0: W / 2, y0: 520, x, y, t: 0.25 });
    sfx.shot();
    if (this.lock) return;
    const tg = this.targets.find(t => t.alive && Math.hypot(t.x - x, t.y - y) < 66);
    if (!tg) { burst(x, y, ['#c9a466', '#fff'], 6, 120); return; }
    if (tg.n === this.answer) {
      tg.alive = false; this.lock = true;
      if (this.firstTry) this.correct++;
      sfx.pop(); burst(tg.x, tg.y, ['#e8322b', '#fff', '#ffd23f'], 28); starBurst(tg.x, tg.y);
      say('打中' + NUM_ZH[tg.n] + '了！' + ['真准！', '太棒了！', '好样的！'][randi(0, 2)]);
      later(1.6, () => this.next());
    } else {
      tg.wob = 1; this.firstTry = false; sfx.wrong();
      say('这是' + NUM_ZH[tg.n] + '，再找找' + NUM_ZH[this.answer]);
    }
  },
};

// ---------- input ----------
cv.addEventListener('pointerdown', e => {
  e.preventDefault();
  const r = cv.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * H;
  audio();
  if (fadeDir) return;
  if (result) { tapResult(x, y); return; }
  if (scene !== scenes.title && scene !== scenes.camp && inside(HOME, x, y)) { sfx.tap(); go('camp'); return; }
  scene.tap && scene.tap(x, y);
});
document.addEventListener('gesturestart', e => e.preventDefault());
document.addEventListener('contextmenu', e => e.preventDefault());

// ---------- main loop ----------
let last = performance.now();
function frame(now) {
  const dt = clamp((now - last) / 1000, 0, 0.05); last = now;
  if (fadeDir === 1) {
    fade += dt * 3;
    if (fade >= 1) { fade = 1; timers = []; parts = []; scene = nextScene; scene.enter && scene.enter(); fadeDir = -1; }
  } else if (fadeDir === -1) {
    fade -= dt * 3; if (fade <= 0) { fade = 0; fadeDir = 0; }
  }
  timers.forEach(t => t.t -= dt);
  const due = timers.filter(t => t.t <= 0 && t.scene === scene);
  timers = timers.filter(t => t.t > 0 && t.scene === scene);
  due.forEach(t => t.fn());
  scene.update && scene.update(dt);
  if (result) updateResult(dt);
  parts.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 500 * dt; p.life -= dt; });
  parts = parts.filter(p => p.life > 0);
  if (subtitle.t > 0) subtitle.t -= dt;

  ctx.setTransform(K, 0, 0, K, 0, 0);
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = '#1e2a16'; ctx.fillRect(0, 0, W, H);
  scene.draw();
  parts.forEach(p => {
    ctx.globalAlpha = clamp(p.life / p.max, 0, 1);
    if (p.star) starShape(p.x, p.y, p.s, '#ffd23f', null);
    else { ctx.fillStyle = p.c; ctx.fillRect(p.x - p.s / 2, p.y - p.s / 2, p.s, p.s); }
  });
  ctx.globalAlpha = 1;
  if (scene !== scenes.title && scene !== scenes.camp) drawHome();
  if (subtitle.t > 0 && subtitle.text && !result) {
    ctx.globalAlpha = clamp(subtitle.t, 0, 1);
    ctx.font = `bold 28px ${FONT}`;
    const w = ctx.measureText(subtitle.text).width + 50;
    ctx.fillStyle = 'rgba(0,0,0,0.55)'; rr(W / 2 - w / 2, H - 70, w, 52, 26); ctx.fill();
    text(subtitle.text, W / 2, H - 43, 28, '#fff', 'center', null);
    ctx.globalAlpha = 1;
  }
  if (result) drawResult();
  if (fade > 0) { ctx.fillStyle = `rgba(0,0,0,${fade})`; ctx.fillRect(0, 0, W, H); }
  requestAnimationFrame(frame);
}
scene = scenes.title; scene.enter();
requestAnimationFrame(frame);
