'use strict';
// 核心引擎：画面、存档、声音、语音、图标、场景切换、结算、难度。
// 对外接口在文件末尾一次性挂到 window；说明见 CLAUDE.md。
(() => {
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

// 游戏名字只写在 index.html 的 <title> 里
const GAME_NAME = document.title;
const appTitle = document.createElement('meta');
appTitle.name = 'apple-mobile-web-app-title'; appTitle.content = GAME_NAME;
document.head.appendChild(appTitle);

// ---------- debug (?scene=xx&level=3&seed=7&mute=1&speed=3，其余参数原样传给 enter) ----------
const DEBUG = { on: false, scene: '', level: 0, seed: null, mute: false, speed: 1, opts: {}, log: [] };
new URLSearchParams(location.search).forEach((v, k) => {
  if (k === 'scene') DEBUG.scene = v;
  else if (k === 'level') DEBUG.level = Math.max(1, Math.min(5, +v || 1));
  else if (k === 'seed') DEBUG.seed = +v || 0;
  else if (k === 'mute') DEBUG.mute = v !== '0';
  else if (k === 'speed') DEBUG.speed = Math.max(1, Math.min(8, Math.round(+v) || 1));
  else DEBUG.opts[k] = v;
});
DEBUG.on = !!(DEBUG.scene || DEBUG.level || DEBUG.seed !== null || DEBUG.speed > 1);

// 带 seed 时换成可复现的随机数；每次进场景重新播种，这样帧率不影响本局内容
let seedRuns = 0;
function reseed() {
  if (DEBUG.seed === null) return;
  let a = (DEBUG.seed * 7919 + seedRuns++ * 104729) >>> 0;
  Math.random = () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
reseed();

const rand = (a, b) => a + Math.random() * (b - a);
const randi = (a, b) => Math.floor(rand(a, b + 1));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = randi(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; }

// ---------- save ----------
// 调试网址用单独的存档，不会动孩子的星星
const SAVE_KEY = 'xiaoxiao-tezhongbing-v1' + (DEBUG.on ? '-debug' : '');
const freshSave = () => ({
  stars: 0, best: {}, music: true,
  lv: {}, streak: {}, plays: {}, playCount: 0,
  fresh: {}, pantry: {}, farm: {}, planets: {}, stickers: {},
  settings: { musicVol: 1, voice: true, fixedLv: {} },
});
const save = freshSave();
function mergeSave(into, from) {
  Object.keys(from).forEach(k => {
    const d = into[k], v = from[k];
    if (v === null || v === undefined) return;
    if (d === undefined) into[k] = v;
    else if (typeof d === 'object') {
      if (typeof v !== 'object') return;
      if (Array.isArray(v)) into[k] = v; else mergeSave(d, v);
    } else if (typeof d === typeof v) into[k] = v;
  });
}
try { mergeSave(save, JSON.parse(localStorage.getItem(SAVE_KEY) || '{}')); } catch (e) {}
function persist() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) {} }
function resetSave() { Object.keys(save).forEach(k => delete save[k]); Object.assign(save, freshSave()); persist(); }

// ---------- random without repeats ----------
// 不传 n：返回一个元素；传了 n（包括 1）：返回数组
const freshId = v => String(v !== null && typeof v === 'object' ? (v.id ?? v.name ?? v.n ?? JSON.stringify(v)) : v);
function pickFresh(key, list, n, keep = 2) {
  const want = Math.min(n ?? 1, list.length);
  const past = Array.isArray(save.fresh[key]) ? save.fresh[key] : [];   // 最近的在最前
  const recent = past.slice(0, keep);
  // 没出现过的排最前；不够时先补最久以前出现的
  const age = v => { const i = recent.findIndex(r => r.includes(freshId(v))); return i < 0 ? keep : i; };
  const got = shuffle(list.slice()).sort((a, b) => age(b) - age(a)).slice(0, want);
  save.fresh[key] = [got.map(freshId), ...past].slice(0, Math.max(1, keep));
  persist();
  return n === undefined || n === null ? got[0] : shuffle(got);
}

// ---------- vegetables and pantry ----------
const VEG = {
  carrot: { id: 'carrot', name: '胡萝卜', unit: '根', icon: 'veg.carrot' },
  tomato: { id: 'tomato', name: '番茄', unit: '个', icon: 'veg.tomato' },
  cabbage: { id: 'cabbage', name: '白菜', unit: '棵', icon: 'veg.cabbage' },
  potato: { id: 'potato', name: '土豆', unit: '个', icon: 'veg.potato' },
  corn: { id: 'corn', name: '玉米', unit: '根', icon: 'veg.corn' },
  pumpkin: { id: 'pumpkin', name: '南瓜', unit: '个', icon: 'veg.pumpkin' },
};
const pantry = {
  count(veg) { return save.pantry[veg] || 0; },
  add(veg, n = 1) {
    if (!VEG[veg]) { console.warn('pantry: 没有这种菜 ' + veg); return 0; }
    save.pantry[veg] = this.count(veg) + n; persist(); return save.pantry[veg];
  },
  // 够才扣，返回是否成功
  take(veg, n = 1) {
    if (this.count(veg) < n) return false;
    save.pantry[veg] -= n; persist(); return true;
  },
};

// ---------- sound ----------
let AC = null, buses = {}, loops = [], noiseBuf = null;
function audio() {
  if (DEBUG.mute) return null;
  if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } }
  // iPad 切到后台或来电后状态是 interrupted，不只是 suspended
  if (AC.state !== 'running' && AC.state !== 'closed' && !document.hidden) { const p = AC.resume(); if (p && p.catch) p.catch(() => {}); }
  return AC;
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    if (window.speechSynthesis) speechSynthesis.cancel();
    if (AC && AC.state === 'running') AC.suspend().catch(() => {});
  } else if (AC) audio();
});
addEventListener('pageshow', () => { if (AC) audio(); });
// 触屏上抬手才算“用户操作”，按下时可能还不允许出声
['pointerup', 'touchend', 'click'].forEach(ev => addEventListener(ev, () => audio(), { passive: true }));

// 声音总线：'sfx' 或 'music'。所有声音都接到这里，音量设置才管得到
function bus(name = 'sfx') {
  const ac = audio(); if (!ac) return null;
  if (!buses[name]) { buses[name] = ac.createGain(); buses[name].level = 1; buses[name].connect(ac.destination); }
  return buses[name];
}
function mixMusic() {   // 家长设置的音量；说话时音乐自动变轻
  const b = buses.music; if (!b) return;
  const v = clamp(save.settings.musicVol, 0, 1) * (speech.cur && speech.cur.voice ? 0.45 : 1);
  if (v !== b.level) { b.level = v; b.gain.setTargetAtTime(v, AC.currentTime, 0.08); }
}
function tone(freq, dur, type = 'square', vol = 0.06, slideTo = 0, delay = 0, out = 'sfx') {
  const ac = audio(); if (!ac) return;
  const t0 = ac.currentTime + delay;
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t0);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(vol, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(bus(out));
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
// 持续音效。换场景或结算时自动停
const LOOPS = {
  heli: { type: 'lowpass', freq: 420, open: 500, q: 1, vol: 0.5, lfo: 11, wave: 'square', depth: 0.45, hum: 55 },
  rocket: { type: 'lowpass', freq: 220, open: 700, q: 0.7, vol: 0.55, lfo: 17, wave: 'triangle', depth: 0.15, hum: 38 },
  wind: { type: 'bandpass', freq: 380, open: 500, q: 1.2, vol: 0.3, lfo: 0.25, wave: 'sine', depth: 0.4 },
  water: { type: 'bandpass', freq: 800, open: 300, q: 0.8, vol: 0.16, lfo: 0.8, wave: 'sine', depth: 0.35 },
};
function sfxLoop(name) {
  const d = LOOPS[name], ac = audio();
  if (!d) console.warn('sfxLoop: 没有这个声音 ' + name);
  if (!d || !ac) return { stop() {}, set() {} };
  if (!noiseBuf) {
    noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
    const data = noiseBuf.getChannelData(0);
    let s = 12345;
    for (let i = 0; i < data.length; i++) { s = (s * 1103515245 + 12345) & 0x7fffffff; data[i] = s / 0x3fffffff - 1; }
  }
  const src = ac.createBufferSource(), f = ac.createBiquadFilter(), amp = ac.createGain(), vol = ac.createGain();
  const lfo = ac.createOscillator(), depth = ac.createGain();
  src.buffer = noiseBuf; src.loop = true;
  f.type = d.type; f.frequency.value = d.freq; f.Q.value = d.q;
  amp.gain.value = 1 - d.depth; lfo.type = d.wave; lfo.frequency.value = d.lfo; depth.gain.value = d.depth;
  vol.gain.value = 0;
  src.connect(f); f.connect(amp); lfo.connect(depth); depth.connect(amp.gain); amp.connect(vol); vol.connect(bus('sfx'));
  const nodes = [src, lfo];
  if (d.hum) {
    const h = ac.createOscillator(), hg = ac.createGain();
    h.type = 'triangle'; h.frequency.value = d.hum; hg.gain.value = 0.35;
    h.connect(hg); hg.connect(amp); nodes.push(h);
  }
  nodes.forEach(n => n.start());
  let over = false;
  const api = {
    set(v) {   // 0..1：越大越响、越亮
      if (over) return;
      v = clamp(v, 0, 1);
      vol.gain.setTargetAtTime(v * d.vol, ac.currentTime, 0.08);
      f.frequency.setTargetAtTime(d.freq + d.open * v, ac.currentTime, 0.1);
    },
    stop() {
      if (over) return;
      over = true; loops = loops.filter(l => l !== api);
      vol.gain.setTargetAtTime(0, ac.currentTime, 0.1);
      nodes.forEach(n => n.stop(ac.currentTime + 0.6));
      src.onended = () => vol.disconnect();
    },
  };
  loops.push(api); api.set(1);
  return api;
}
const stopLoops = () => loops.slice().forEach(l => l.stop());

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
const speech = { cur: null, queue: [] };
const sayTime = t => 0.7 + t.length * 0.24;   // 按字数估计的朗读秒数
// say(text, {then, queue})。then 一定会被调用一次（除非已经换了场景）：
// 说完时；没有语音时按字数估时；被下一句打断时按原定时长。
function say(t, { then, queue } = {}) {
  const item = { text: String(t), then, scene, age: 0, est: sayTime(String(t)), voice: false, ended: false };
  quiet = 0;
  if (queue && speech.cur) { speech.queue.push(item); return; }
  if (speech.cur) {
    let wait = 0;
    [speech.cur, ...speech.queue].forEach(o => {
      wait += Math.max(0.05, o.est - o.age);
      if (o.then) timers.push({ t: wait, fn: o.then, scene: o.scene });
    });
    speech.queue = [];
  }
  speak(item);
}
function speak(item) {
  speech.cur = item;
  subtitle = { text: item.text, t: Math.max(3, item.est + 0.5) };
  if (DEBUG.mute || !save.settings.voice || !window.speechSynthesis) return;
  try {
    speechSynthesis.cancel();
    const u = item.u = new SpeechSynthesisUtterance(item.text);   // 留住引用，否则 onend 可能丢
    u.lang = 'zh-CN'; if (zhVoice) u.voice = zhVoice;
    u.rate = 0.95; u.pitch = 1.15;
    u.onend = () => { item.ended = true; };
    u.onerror = () => { item.voice = false; };
    item.voice = true;
    speechSynthesis.speak(u);
  } catch (e) { item.voice = false; }
}
function updateSpeech(dt) {
  const c = speech.cur; if (!c) return;
  c.age += dt; quiet = 0;
  if (!c.ended && c.age < (c.voice ? c.est * 1.6 + 1.5 : c.est)) return;
  speech.cur = null;
  if (speech.queue.length) speak(speech.queue.shift());
  if (c.then && c.scene === scene) c.then();
}
// 多少秒没有操作也没有说话了；用来做“6 秒没动就再说一遍”
let quiet = 0;
const idle = () => quiet;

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

// ---------- pixel icons ----------
const icons = {};
// 公用色板，defIcon 的 pal 只需写要覆盖或增加的字母
const ICON_PAL = {
  K: '#2b1d14', W: '#ffffff', w: '#d3d8dc', g: '#8f98a3', D: '#4a4f5a',
  R: '#e8322b', r: '#a81f1a', O: '#ff8c1a', o: '#cf641a', Y: '#ffd23f', y: '#d99f1c',
  G: '#4f9a3a', L: '#8fd05a', F: '#2f6b22', B: '#3d7ad6', b: '#8fd3ff', N: '#1f3f8a',
  T: '#a8703a', t: '#6b4a2b', C: '#f7e6b5', S: '#f4c79a', P: '#9a4fd6', M: '#ff7aa8',
  U: '#5f8f3a', u: '#456b28', H: '#d9b77a',
};
// 画主体即可，四周自动补一圈深色描边；pal.outline = false 关掉，或给一个颜色
function defIcon(name, rows, pal = {}) {
  const p = Object.assign({}, ICON_PAL, pal), line = pal.outline === undefined ? ICON_PAL.K : pal.outline;
  const w = Math.max(...rows.map(r => r.length)) + 2, h = rows.length + 2;
  const at = (x, y) => { const ch = (rows[y - 1] || '')[x - 1]; return ch && ch !== '.' && ch !== ' ' ? ch : ''; };
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d');
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const ch = at(x, y);
    if (ch) {
      if (!p[ch]) console.warn('defIcon ' + name + ': 色板里没有 ' + ch);
      g.fillStyle = p[ch] || '#f0f'; g.fillRect(x, y, 1, 1);
    } else if (line && (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1))) { g.fillStyle = line; g.fillRect(x, y, 1, 1); }
  }
  icons[name] = c;
}
const missing = {};
// 以 (x, y) 为中心；size 是长边的像素数
function icon(name, x, y, size, { alpha = 1, rot = 0, flip = false } = {}) {
  const c = icons[name];
  ctx.save();
  ctx.globalAlpha *= alpha; ctx.translate(x, y);
  if (rot) ctx.rotate(rot);
  if (flip) ctx.scale(-1, 1);
  if (c) {
    const k = size / Math.max(c.width, c.height), w = c.width * k, h = c.height * k;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(c, -w / 2, -h / 2, w, h);
  } else {
    if (!missing[name]) { missing[name] = true; console.warn('icon: 没有登记 ' + name); }
    ctx.fillStyle = '#f7e6b5'; ctx.fillRect(-size / 2, -size / 2, size, size);
    ctx.strokeStyle = '#2b1d14'; ctx.lineWidth = 3; ctx.strokeRect(-size / 2, -size / 2, size, size);
    text('?', 0, 2, size * 0.7, '#e8322b', 'center', null);
  }
  ctx.restore();
}
const hasIcon = name => !!icons[name];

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
// 旧场景还在用；新内容请用 defIcon + icon，不再加 emoji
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
  const cy = b.y + b.h / 2;
  if (b.icon) { const s = b.h * 0.6; icon(b.icon, b.x + 16 + s / 2, cy, s); text(b.label, b.x + (b.w + s + 12) / 2, cy + 2, b.size || 34); }
  else text(b.label, b.x + b.w / 2, cy + 2, b.size || 34);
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
function helicopter(x, y, t) {
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = '#4f6b3a';
  ctx.beginPath(); ctx.ellipse(0, 0, 90, 42, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(60, -14, 120, 20);
  ctx.fillRect(168, -40, 14, 40);
  ctx.fillStyle = '#9fd8ff'; ctx.beginPath(); ctx.ellipse(-45, -8, 32, 22, 0, 0, Math.PI * 2); ctx.fill();
  starShape(20, 0, 16, '#e8322b', null);
  ctx.fillStyle = '#333'; ctx.fillRect(-4, -60, 8, 20);
  const r = Math.abs(Math.cos(t * 30)) * 130;
  ctx.fillRect(-r, -62, r * 2, 6);
  ctx.fillRect(-60, 42, 120, 6); ctx.fillRect(-40, 34, 6, 10); ctx.fillRect(34, 34, 6, 10);
  ctx.restore();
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
const ticks = [];
function onTick(fn) { ticks.push(fn); }   // 每帧都调用 fn(dt)，不随场景消失（播放器用）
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
function drawStarCount(right = W - 18) {   // right：右边缘的 x
  const x = right - 132, y = 8;
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; rr(x, y, 132, 60, 30); ctx.fill();
  starShape(x + 32, y + 30, 22);
  text(String(save.stars), x + 90, y + 32, 32);
}

// ---------- worlds ----------
// 主题世界（军营、航天中心……）。新增一个世界：新建文件调用 defWorld，再在 index.html 加一行 script。
// {id, name, icon, order, greet, colors: [天空, 地面], zones: [zone]}
// zone: {id, name, icon, paint(g), decor(t), path, pathDots, trees}，paint 画一次背景，decor 每帧画会动的东西；
//   path/pathDots 是路的颜色，trees 是树的位置 [[x,y],...] 或 false。前三项以外都可省略
const worlds = [];
function defWorld(w) {
  const i = worlds.findIndex(o => o.id === w.id);
  if (i >= 0) worlds[i] = w; else worlds.push(w);
  worlds.sort((p, q) => (p.order || 0) - (q.order || 0));
}
const worldOf = zone => worlds.find(w => w.zones.some(z => z.id === zone));

// ---------- activities, difficulty ----------
const activities = [];
// zone 是某个世界里的区：camp | field | farm（军营），space（航天中心）。可选：
//   scenes: ['march']  同属这个活动的其他场景，星星和难度算在本活动上
//   entry: {scene, opts} 从地图进入时先去的场景（默认就是 id）
//   medal: false       不是游戏，不进光荣榜
//   roof: '#b5462f'    地图上屋顶的颜色
function defActivity(a) {
  const i = activities.findIndex(o => o.id === a.id);
  if (i >= 0) activities[i] = a; else activities.push(a);
  activities.sort((p, q) => (p.order || 0) - (q.order || 0));
}
const ownerOf = name => activities.find(a => a.id === name) || activities.find(a => (a.scenes || []).includes(name));
let activity = '';   // 当前活动 id
function level(id = activity) {
  if (DEBUG.level) return DEBUG.level;
  return clamp(save.settings.fixedLv[id] || save.lv[id] || 1, 1, 5);
}
function recordPlay(id, stars) {
  save.best[id] = Math.max(save.best[id] || 0, stars);
  save.stars += stars;
  save.plays[id] = (save.plays[id] || 0) + 1;
  save.playCount++;
  if (!save.settings.fixedLv[id]) {
    // streak 为正：连续 3 星的次数；为负：连续 1 星的次数
    const s = save.streak[id] || 0;
    let n = stars === 3 ? Math.max(0, s) + 1 : stars === 1 ? Math.min(0, s) - 1 : 0;
    if (Math.abs(n) >= 2) { save.lv[id] = clamp((save.lv[id] || 1) + Math.sign(n), 1, 5); n = 0; }
    save.streak[id] = n;
  }
  persist();
}

// ---------- result panel ----------
let result = null;
// 场景结束。enter 收到过 opts.next 就直接接下一段（不结算、不计星），否则记录并弹出结算。
// info 里其余字段会原样放进下一段的 opts.prev
function done(info = {}) {
  if (result || fadeDir === 1) return;
  const stars = clamp(Math.round(info.stars || 1), 1, 3), title = info.title || '完成啦！';
  const next = sceneOpts.next && skipStubs(sceneOpts.next.scene, sceneOpts.next.opts);
  DEBUG.log.push({ done: sceneId, activity, stars, chained: !!(next && !next.stub) });
  if (next && !next.stub) { go(next.name, Object.assign({}, next.opts, { prev: Object.assign({}, info, { scene: sceneId, stars }) })); return; }
  const id = activity || sceneId;
  releasePointer(true); stopLoops();
  result = { title, stars, retry: id, t: 0, shown: 0 };
  recordPlay(id, stars);
  sfx.win();
  say(title + ' 你得到了' + NUM_ZH[stars] + '颗星星！');
}
const R_RETRY = { x: 240, y: 366, w: 230, h: 96, label: '再玩', icon: 'ui.retry', color: '#4f9a3a' };
const R_HOME = { x: 490, y: 366, w: 230, h: 96, label: '回地图', icon: 'ui.home', color: '#e8322b' };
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
  else if (inside(R_HOME, x, y)) { result = null; sfx.tap(); go('map'); }
}

// ---------- scene manager ----------
const scenes = {};
let scene = null, sceneId = '', sceneOpts = {}, nextUp = null, fade = 0, fadeDir = 0;
function defScene(id, obj) { scenes[id] = obj; }
// 占位场景：显示图标和“还在建设中”。真正的场景用 defScene 换掉它
function defStub(id, name, iconName) {
  defScene(id, {
    stub: true, t: 0,
    enter() { this.t = 0; say(name + '还在建设中！'); },
    update(dt) { this.t += dt; },
    draw() {
      sky('#ffd9a0', '#fff0cf');
      cloud(180 + Math.sin(this.t * 0.3) * 30, 110, 0.7); cloud(720 - Math.sin(this.t * 0.25) * 30, 80, 0.8);
      hills(80, '#9ccc6a', 400, 24);
      ctx.fillStyle = '#7cbf4a'; ctx.fillRect(0, 430, W, 110);
      ctx.fillStyle = '#6b4a2b'; ctx.fillRect(360, 330, 18, 120); ctx.fillRect(582, 330, 18, 120);
      ctx.fillStyle = '#c8945a'; rr(320, 120, 320, 230, 18); ctx.fill();
      ctx.lineWidth = 6; ctx.strokeStyle = '#2b1d14'; ctx.stroke();
      icon(iconName, W / 2, 210 + Math.sin(this.t * 3) * 5, 128);
      text('还在建设中', W / 2, 314, 32, '#ffd23f');
      icon('ui.build', 250, 420, 80); icon('ui.build', 710, 420, 80);
      drawSoldier('mate', 800, 470, 5, this.t * 2, -1);
    },
    tap() { sfx.tap(); go('map'); },
  });
}
// 顺着 next 跳过占位场景；全是占位时返回最后一个并标 stub
function skipStubs(name, opts) {
  opts = opts || {};
  while (scenes[name] && scenes[name].stub && opts.next) { name = opts.next.scene; opts = opts.next.opts || {}; }
  return { name, opts, stub: !scenes[name] || !!scenes[name].stub };
}
function go(name, opts) {
  if (fadeDir === 1) return;   // 已经在离开了，先到的算数
  const to = skipStubs(name, opts);
  if (!scenes[to.name]) { console.error('go: 没有场景 ' + to.name); to.name = 'map'; to.opts = {}; }
  nextUp = to; fadeDir = 1;
}
function enterScene({ name, opts }) {
  releasePointer(true);
  if (scene && scene.exit) guard(() => scene.exit());
  stopLoops();
  timers = []; parts = []; result = null;
  speech.queue = []; if (speech.cur) speech.cur.then = null;
  scene = scenes[name]; sceneId = name; sceneOpts = opts || {}; faults = 0; quiet = 0;
  if (!sceneOpts.inMission || !activity) { const o = ownerOf(name); activity = o ? o.id : ''; }
  DEBUG.log.push({ enter: name, opts: sceneOpts });
  reseed();
  guard(() => scene.enter && scene.enter(sceneOpts));
}
const currentScene = () => sceneId;

// 某个场景出错时不让整个游戏卡死：报错，一直错就送回营地
let faults = 0;
function guard(fn) {
  try { fn(); return true; } catch (e) {
    if (faults++ === 0) console.error('场景 ' + sceneId + ' 出错：', e);
    if (faults === 60 && sceneId !== 'map') { fadeDir = 0; go('map'); }
    return false;
  }
}

// ---------- input ----------
// tap(x,y)：任何手指按下都触发。down/move/up：只跟第一根手指，直到它松开。
// 手指滑出画面后坐标会夹在画面边上；被系统打断也会收到 up(x, y, true)
let pointer = null;
const isMap = () => !!(scene && scene.menu === true);   // 标题、世界选择、地图：没有主页按钮
function pos(e) {
  const r = cv.getBoundingClientRect();
  return [clamp((e.clientX - r.left) / r.width * W, 0, W), clamp((e.clientY - r.top) / r.height * H, 0, H)];
}
function releasePointer(cancelled) {
  if (!pointer) return;
  const p = pointer; pointer = null;
  if (scene && scene.up) guard(() => scene.up(p.x, p.y, !!cancelled));
}
cv.addEventListener('pointerdown', e => {
  e.preventDefault();
  if (e.button > 0) return;
  const [x, y] = pos(e);
  audio(); quiet = 0;
  if (fadeDir) return;
  if (result) { tapResult(x, y); return; }
  if (!isMap() && x <= HOME.x + HOME.w + 7 && y <= HOME.y + HOME.h + 7) { sfx.tap(); go('map'); return; }
  const first = !pointer;
  if (first) { pointer = { id: e.pointerId, x, y }; try { cv.setPointerCapture(e.pointerId); } catch (err) {} }
  if (scene.tap) guard(() => scene.tap(x, y));
  if (first && pointer && scene.down) guard(() => scene.down(x, y));
});
addEventListener('pointermove', e => {
  if (!pointer || e.pointerId !== pointer.id) return;
  [pointer.x, pointer.y] = pos(e); quiet = 0;
  if (scene.move) guard(() => scene.move(pointer.x, pointer.y));
});
const lift = cancelled => e => {
  if (!pointer || e.pointerId !== pointer.id) return;
  if (!cancelled) [pointer.x, pointer.y] = pos(e);
  releasePointer(cancelled);
};
addEventListener('pointerup', lift(false));
addEventListener('pointercancel', lift(true));
addEventListener('blur', () => releasePointer(true));
document.addEventListener('gesturestart', e => e.preventDefault());
document.addEventListener('contextmenu', e => e.preventDefault());

// ---------- main loop ----------
function step(dt) {
  if (fadeDir === 1) {
    fade += dt * 3;
    if (fade >= 1) { fade = 1; fadeDir = -1; const to = nextUp; nextUp = null; enterScene(to); }
  } else if (fadeDir === -1) {
    fade -= dt * 3; if (fade <= 0) { fade = 0; fadeDir = 0; }
  }
  quiet += dt;
  updateSpeech(dt);
  timers.forEach(t => t.t -= dt);
  const due = timers.filter(t => t.t <= 0 && t.scene === scene);
  timers = timers.filter(t => t.t > 0 && t.scene === scene);
  due.forEach(t => guard(t.fn));
  if (scene.update) guard(() => scene.update(dt));
  ticks.forEach(fn => guard(() => fn(dt)));
  if (result) updateResult(dt);
  parts.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 500 * dt; p.life -= dt; });
  parts = parts.filter(p => p.life > 0);
  if (subtitle.t > 0) subtitle.t -= dt;
}
function drawSubtitle() {
  ctx.globalAlpha = clamp(subtitle.t, 0, 1);
  let size = 28;
  ctx.font = `bold ${size}px ${FONT}`;
  let w = ctx.measureText(subtitle.text).width;
  if (w > 880) { size *= 880 / w; w = 880; }
  ctx.fillStyle = 'rgba(0,0,0,0.55)'; rr(W / 2 - w / 2 - 25, H - 62, w + 50, 50, 25); ctx.fill();
  text(subtitle.text, W / 2, H - 36, size, '#fff', 'center', null);
  ctx.globalAlpha = 1;
}
let last = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = clamp((now - last) / 1000, 0, 0.05); last = now;
  for (let i = 0; i < DEBUG.speed; i++) step(dt);
  mixMusic();

  ctx.setTransform(K, 0, 0, K, 0, 0);
  ctx.globalAlpha = 1;
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = '#1e2a16'; ctx.fillRect(0, 0, W, H);
  ctx.save();
  guard(() => scene.draw());
  ctx.restore();
  ctx.setTransform(K, 0, 0, K, 0, 0); ctx.globalAlpha = 1;
  parts.forEach(p => {
    ctx.globalAlpha = clamp(p.life / p.max, 0, 1);
    if (p.star) starShape(p.x, p.y, p.s, '#ffd23f', null);
    else { ctx.fillStyle = p.c; ctx.fillRect(p.x - p.s / 2, p.y - p.s / 2, p.s, p.s); }
  });
  ctx.globalAlpha = 1;
  if (!isMap()) drawHome();
  if (subtitle.t > 0 && subtitle.text && !result) drawSubtitle();
  if (result) drawResult();
  if (fade > 0) { ctx.fillStyle = `rgba(0,0,0,${fade})`; ctx.fillRect(0, 0, W, H); }
}
// 由最后加载的 boot.js 调用
function startGame(name, opts) {
  enterScene({ name: scenes[name] ? name : 'title', opts });
  last = performance.now();
  requestAnimationFrame(frame);
}
// 给 tools/smoke.js 看的内部状态
DEBUG.state = () => ({ scene: sceneId, stub: !!(scene && scene.stub), activity, fading: !!fadeDir, result: result && { title: result.title, stars: result.stars, ready: result.t > 0.8 } });
DEBUG.auto = () => (fadeDir || result || !scene.auto ? null : scene.auto());

Object.assign(window, {
  GAME_NAME, W, H, FONT, NUM_ZH, cv, ctx, DEBUG,
  rand, randi, clamp, shuffle, pickFresh,
  save, persist, resetSave, VEG, pantry,
  audio, bus, tone, sfx, sfxLoop, say, idle,
  makeSprite, soldierSprites, SPR, PAL_ME, PAL_MATE, PAL_ENEMY, drawSoldier,
  defIcon, icon, hasIcon, ICON_PAL,
  rr, text, emoji, starShape, button, inside, sky, cloud, hills, chinaFlag, helicopter,
  burst, starBurst, later, onTick, drawStarCount,
  worlds, defWorld, worldOf, activities, defActivity, level, done,
  scenes, defScene, defStub, go, currentScene, startGame,
});
})();
