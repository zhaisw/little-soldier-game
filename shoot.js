'use strict';
// 射击靶场：每局 4 小关，从 6 种玩法里抽不重复的 4 种。
// 调试：?scene=shoot&mode=birds（targets birds balloons cans moles night）让第一关固定为这种玩法。
(() => {
defActivity({ id: 'shoot', name: '射击靶场', icon: 'act.shoot', zone: 'field', order: 3, roof: '#8a3b2a' });

const OUT = '#2b1d14';
const ROUNDS = 4;

// ---------- 图标 ----------
const BIRD_UP = [
  '....WWW.......',
  '....aWWW......',
  '.....aWW......',
  '......aaaa....',
  '.....aaaaaaa..',
  'a...aaaaaKWa..',
  'aaaaaaaaaaaaOO',
  '.aaaaCCCCaaaO.',
  '...aaCCCCCaa..',
  '....aaCCCaa...',
  '......O..O....',
];
const BIRD_DOWN = [
  '..............',
  '..............',
  '..............',
  '......aaaa....',
  '.....aaaaaaa..',
  'a...aaaaaKWa..',
  'aaaaWWWaaaaaOO',
  '.aaaaWWWCaaaO.',
  '...aaaWWCCaa..',
  '....aaaWWaa...',
  '.....WWWWO....',
];
const COLORS = [
  { id: 'red', zh: '红色', c: '#e8322b' },
  { id: 'blue', zh: '蓝色', c: '#3d7ad6' },
  { id: 'yellow', zh: '黄色', c: '#ffd23f' },
  { id: 'green', zh: '绿色', c: '#4f9a3a' },
  { id: 'purple', zh: '紫色', c: '#9a4fd6' },
];
COLORS.forEach(col => {
  const pal = { a: col.c, C: '#f7e6b5', W: '#ffffff' };
  defIcon('shoot.bird.' + col.id, BIRD_UP, pal);
  defIcon('shoot.bird2.' + col.id, BIRD_DOWN, pal);
  defIcon('shoot.balloon.' + col.id, [
    '....aaaaaa....',
    '..aaaaaaaaaa..',
    '.aaWWaaaaaaaa.',
    '.aWWaaaaaaaaa.',
    'aaWaaaaaaaaaaa',
    'aaaaaaaaaaaaaa',
    'aaaaaaaaaaaaaa',
    'aaaaaaaaaaaaaa',
    '.aaaaaaaaaaaa.',
    '.aaaaaaaaaaaa.',
    '..aaaaaaaaaa..',
    '...aaaaaaaa...',
    '.....aaaa.....',
    '......aa......',
    '.....aaaa.....',
  ], { a: col.c });
});
defIcon('shoot.dog', [
  '.TT........TT.',
  'TTTT......TTTT',
  'TTTTHHHHHHTTTT',
  'TTTHHHHHHHHTTT',
  '.TTHKHHHHKHTT.',
  '..HHHHHHHHHH..',
  '..HHCCKKCCHH..',
  '..HCCCKKCCCH..',
  '...CCCCCCCC...',
  '....CCMMCC....',
  '.....CMMC.....',
  '...HHHHHHHH...',
]);
defIcon('shoot.can', [
  '..wwwwwwwwww..',
  '.wggggggggggw.',
  '.RRRRRRRRRRRr.',
  '.RWRRRRRRRRRr.',
  '.RWRRRYYRRRRr.',
  '.CWCCYYYYCCCC.',
  '.CWCCCYYCCCCC.',
  '.CWCCYCCYCCCC.',
  '.RWRRRRRRRRRr.',
  '.RWRRRRRRRRRr.',
  '.RRRRRRRRRRRr.',
  '.wggggggggggw.',
  '..wwwwwwwwww..',
]);
defIcon('shoot.owl', [
  '.TT........TT.',
  '.TTTTTTTTTTTT.',
  'TTYYYTTTTYYYTT',
  'TYYKYYTTYYKYYT',
  'TYKKKYTTYKKKYT',
  'TTYYYTOOTYYYTT',
  'TTTTTTOOTTTTTT',
  'tTTCCCCCCCCTTt',
  'ttTCtCCtCCCTtt',
  'ttTCCCtCCtCTtt',
  '.tTCtCCCCCCTt.',
  '..TTCCCCCCTT..',
  '....OO..OO....',
]);
defIcon('shoot.flag', [
  'tWWWWWWWW....',
  'tWWWWWWWWWWW.',
  'tWWWWWWWWWWW.',
  'tWWWWWWWWWWW.',
  'tWWWWWWWWWWW.',
  't...WWWWWWWW.',
  't............',
  't............',
  't............',
  't............',
]);
defIcon('shoot.feather', [
  '.....aaa',
  '....aaWa',
  '...aaWaa',
  '..aaWaa.',
  '.aaWaa..',
  '.aWaa...',
  '.Wa.....',
  'W.......',
], { a: '#f7e6b5' });
defIcon('shoot.torch', [
  '..........YY..',
  '....ggg..YYYY.',
  '....gggggYYY.Y',
  'DDDDgWWWgYYYYY',
  'DRDDgWWWgYYYYY',
  'DDDDgggggYYY.Y',
  '....ggg..YYYY.',
  '..........YY..',
]);
defIcon('shoot.rifle', [
  '.............D....',
  '......DDD....D....',
  'TTT.DDDDDDDDDDDDDD',
  'TTTTTGGGGGDDDDDDD.',
  'TTTTTTTGG.DD......',
  'TT.....GG.DD......',
  '..........DD......',
]);
defIcon('shoot.water', [
  '....bbbbbb......',
  '....bBbbbb......',
  '....bbbbbb......',
  'OOOOOOOOOOOOYY..',
  'OWOOOOOOOOOOYYYY',
  'OOOOOOOOOOOOYY..',
  '.GGG..G.........',
  '.GGG.G..........',
  '.GGG............',
]);
defIcon('shoot.sling', [
  'TTT......TTT',
  'RTT......TTR',
  '.RRR....RRR.',
  '.TTRRggRRTT.',
  '.TTT.gg.TTT.',
  '..TTT..TTT..',
  '...TTTTTT...',
  '....TTTT....',
  '.....tt.....',
  '.....tt.....',
  '.....tt.....',
  '.....tt.....',
]);

// ---------- 数字和题目 ----------
const numZh = n => n <= 10 ? NUM_ZH[n] : n < 20 ? '十' + NUM_ZH[n - 10] : '二十';
const counterZh = n => n === 2 ? '两' : numZh(n);   // “两只”
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const maxNum = lv => [5, 9, 20, 10, 20][lv - 1];

// 出一道数字题：{answer, say, show: 面板上的大字, dots}
function numberQuestion(lv) {
  if (lv <= 3) {
    const n = randi(1, maxNum(lv));
    return { answer: n, say: '打数字' + numZh(n) + '！', show: String(n), dots: n };
  }
  if (lv === 4) {
    const n = randi(3, 10), a = randi(1, n - 1);
    return { answer: n, say: numZh(a) + '加' + numZh(n - a) + '是几？', show: a + '+' + (n - a), sum: [a, n - a] };
  }
  const kind = randi(0, 2);
  if (kind === 0) {
    const n = randi(6, 20), a = randi(1, n - 1);
    return { answer: n, say: numZh(a) + '加' + numZh(n - a) + '是几？', show: a + '+' + (n - a) };
  }
  if (kind === 1) {
    const a = randi(6, 20), b = randi(1, a - 1);
    return { answer: a - b, say: numZh(a) + '减' + numZh(b) + '是几？', show: a + '-' + b };
  }
  const n = randi(1, 10);
  return { answer: n, say: '看看这个字，打数字！', show: NUM_ZH[n], hanzi: true };
}
// answer 加上 count-1 个不同的干扰数
function options(answer, count, lv) {
  const top = Math.max(maxNum(lv), count);
  const others = shuffle(range(1, top).filter(n => n !== answer)).slice(0, count - 1);
  return shuffle([answer, ...others]);
}
// “打几个”的数量
function quantity(lv) {
  const n = [randi(2, 3), randi(2, 4), randi(3, 5), randi(3, 5), randi(4, 6)][lv - 1];
  const a = lv >= 4 ? randi(1, n - 1) : 0;
  return { n, zh: a ? numZh(a) + '加' + numZh(n - a) : counterZh(n), show: a ? a + '+' + (n - a) : String(n), sum: !!a };
}

// ---------- 背景 ----------
const THEMES = {
  grass: { sky: ['#8fd3ff', '#e4f5ff'], far: '#a9cf7a', mid: '#8cbd55', ground: '#7cbf4a', dot: '#5f9a35', sun: '#ffe27a' },
  desert: { sky: ['#ffd59a', '#fff1d0'], far: '#e6bd7c', mid: '#dba95f', ground: '#e8c583', dot: '#c29555', sun: '#fff3b0' },
  snow: { sky: ['#b9d4ee', '#eef6ff'], far: '#cfdcec', mid: '#e3ecf5', ground: '#f4f8fc', dot: '#c3d3e4', sun: '#ffffff' },
  dusk: { sky: ['#6a5a9a', '#ffb27a'], far: '#8a6a7a', mid: '#6f7a4a', ground: '#8a8a44', dot: '#66662f', sun: '#ff8c4a' },
  night: { sky: ['#0d1230', '#2a3366'], far: '#1f2a48', mid: '#1d3330', ground: '#24402c', dot: '#163020', sun: '#f7f1d0' },
};
function paintBg(name) {
  const t = THEMES[name], c = document.createElement('canvas');
  c.width = W * 2; c.height = H * 2;
  const g = c.getContext('2d'); g.scale(2, 2);
  const grad = g.createLinearGradient(0, 0, 0, 340); grad.addColorStop(0, t.sky[0]); grad.addColorStop(1, t.sky[1]);
  g.fillStyle = grad; g.fillRect(0, 0, W, H);
  g.fillStyle = t.sun; g.beginPath(); g.arc(150, 150, 34, 0, Math.PI * 2); g.fill();
  const ridge = (color, base, amp, off) => {
    g.fillStyle = color; g.beginPath(); g.moveTo(0, H);
    for (let x = 0; x <= W; x += 16) g.lineTo(x, base - Math.sin((x + off) / 120) * amp - Math.sin((x + off) / 47) * amp * 0.3);
    g.lineTo(W, H); g.fill();
  };
  ridge(t.far, 300, 30, 40); ridge(t.mid, 350, 16, 260);
  g.fillStyle = t.ground; g.fillRect(0, 390, W, H - 390);
  g.fillStyle = t.dot;
  for (let i = 0; i < 90; i++) g.fillRect((i * 137) % W, 396 + (i * 53) % 140, 8, 4);
  // 中景小物件
  [[60, 366], [905, 372], [760, 352]].forEach(([x, y]) => {
    if (name === 'desert') {
      g.fillStyle = '#4f8a3a'; g.fillRect(x - 8, y - 56, 16, 70); g.fillRect(x - 28, y - 36, 14, 26); g.fillRect(x - 28, y - 18, 24, 10);
      g.fillRect(x + 16, y - 46, 14, 26); g.fillRect(x + 6, y - 28, 20, 10);
    } else {
      g.fillStyle = '#6b4a2b'; g.fillRect(x - 6, y - 12, 12, 30);
      g.fillStyle = name === 'night' ? '#11261c' : name === 'dusk' ? '#4d5a30' : '#3f7a2e';
      for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(x - 34 + k * 6, y - 8 - k * 22); g.lineTo(x, y - 48 - k * 22); g.lineTo(x + 34 - k * 6, y - 8 - k * 22); g.fill(); }
      if (name === 'snow') { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(x - 14, y - 76); g.lineTo(x, y - 92); g.lineTo(x + 14, y - 76); g.fill(); }
    }
  });
  if (name === 'night') { g.fillStyle = '#fff'; for (let i = 0; i < 60; i++) g.fillRect((i * 211) % W, (i * 97) % 250, 3, 3); }
  return c;
}
const bgCache = {};
const bg = name => bgCache[name] || (bgCache[name] = paintBg(name));

function animateBg(theme, t) {
  if (theme !== 'night') {
    cloud((t * 14 + 200) % 1200 - 150, 170, 0.6); cloud((t * 9 + 760) % 1200 - 150, 120, 0.45);
  }
  // 红旗
  ctx.fillStyle = '#6b4a2b'; ctx.fillRect(14, 268, 6, 122);
  chinaFlag(20, 270, 60, t * 5);
  if (theme === 'snow') {
    ctx.fillStyle = '#fff';
    for (let i = 0; i < 40; i++) ctx.fillRect((i * 97 + Math.sin(t + i) * 30 + W) % W, (i * 71 + t * 50) % H, 5, 5);
  } else {
    // 蝴蝶 / 萤火虫
    for (let i = 0; i < 3; i++) {
      const x = 120 + i * 340 + Math.sin(t * 0.7 + i * 2) * 60, y = 420 + Math.sin(t * 1.9 + i) * 18;
      ctx.fillStyle = theme === 'night' ? '#ffe27a' : ['#ff7aa8', '#fff', '#ffd23f'][i];
      const w = theme === 'night' ? 3 : 3 + Math.abs(Math.sin(t * 12 + i)) * 5;
      ctx.fillRect(x - w, y, w, 6); ctx.fillRect(x + 1, y, w, 6);
    }
  }
}

// ---------- 武器：只影响弹道样子和声音 ----------
const WEAPONS = {
  rifle: { icon: 'shoot.rifle', life: 0.22, sound() { sfx.shot(); } },
  water: { icon: 'shoot.water', life: 0.4, sound() { tone(500, 0.18, 'sine', 0.07, 1400); tone(900, 0.12, 'triangle', 0.04, 300, 0.06); } },
  sling: { icon: 'shoot.sling', life: 0.32, sound() { tone(180, 0.16, 'triangle', 0.09, 520); tone(700, 0.06, 'square', 0.03, 200, 0.12); } },
};
const GUN = { x: W / 2, y: 505 };
function drawShot(s) {
  const k = 1 - s.t / s.max;   // 0 → 1
  if (s.w === 'rifle') {
    ctx.strokeStyle = `rgba(255,230,120,${clamp(s.t * 5, 0, 1)})`; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(GUN.x, GUN.y); ctx.lineTo(s.x, s.y); ctx.stroke();
    return;
  }
  const arc = s.w === 'sling' ? 70 : 45;
  const at = u => [GUN.x + (s.x - GUN.x) * u, GUN.y + (s.y - GUN.y) * u - Math.sin(u * Math.PI) * arc];
  if (s.w === 'water') {
    ctx.fillStyle = '#5ab8ff';
    for (let i = 0; i < 10; i++) {
      const u = k * 2 - i * 0.08; if (u < 0 || u > 1) continue;
      const [x, y] = at(u); ctx.beginPath(); ctx.arc(x, y, 9 - i * 0.5, 0, Math.PI * 2); ctx.fill();
    }
  } else {
    const [x, y] = at(Math.min(1, k * 1.6));
    ctx.fillStyle = '#8f98a3'; ctx.beginPath(); ctx.arc(x, y, 10, 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = OUT; ctx.stroke();
  }
}

// ---------- 共用画法 ----------
function glow(x, y, r, t) {
  ctx.save();
  ctx.globalAlpha = 0.55 + Math.sin(t * 7) * 0.25;
  ctx.strokeStyle = '#fff27a'; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.arc(x, y, r + Math.sin(t * 7) * 5, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
}
function sign(x, y, label, w = 84, h = 56) {
  ctx.fillStyle = '#f7e6b5'; rr(x - w / 2, y - h / 2, w, h, 12); ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = OUT; ctx.stroke();
  text(label, x, y + 3, h * 0.72, OUT, 'center', null);
}
function dots(cx, cy, n, color) {
  const per = n > 10 ? 10 : n;
  for (let i = 0; i < n; i++) {
    const row = Math.floor(i / per), inRow = Math.min(per, n - row * per);
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.arc(cx - (inRow - 1) * 11 + (i % per) * 22, cy + row * 20, 8, 0, Math.PI * 2); ctx.fill();
  }
}
function feathers(s, x, y, color) {
  for (let i = 0; i < 5; i++) s.fx.push({ kind: 'feather', x: x + rand(-30, 30), y: y + rand(-20, 20), vx: rand(-60, 60), vy: rand(-90, -20), t: 1.4 });
  burst(x, y, [color, '#fff'], 10, 160);
}
const near = (o, x, y, r) => Math.hypot(o.x - x, o.y - y) < r;

// ---------- 六种玩法 ----------
// 每种：orders 这一关几道口令；order(s) 出题并返回 {say, need, panel}；
// update(s, dt) draw(s) shoot(s, x, y) target(s) 给 auto 和提示用
const MODES = {
  // 1. 数字靶
  targets: {
    icon: 'act.shoot', intro: '打数字靶！', orders: 3,
    order(s) {
      const q = numberQuestion(s.lv), count = s.lv <= 1 ? 3 : s.lv <= 2 ? 4 : 5;
      const nums = options(q.answer, count, s.lv), gap = 800 / count;
      s.answer = q.answer;
      s.items = nums.map((n, i) => ({ n, baseX: 80 + gap * (i + 0.5), x: 0, y: 700, ph: rand(0, 6), wob: 0, rise: 0 }));
      return { say: q.say, need: 1, panel: q };
    },
    update(s, dt) {
      s.items.forEach(o => {
        o.rise = Math.min(1, o.rise + dt * 2.5);
        o.x = o.baseX + (s.lv >= 3 ? Math.sin(s.t * 0.9) * 30 : 0);
        o.y = 270 + Math.sin(s.t * 2 + o.ph) * (s.lv >= 2 ? 24 : 10) + (1 - o.rise) * 300;
        o.wob = Math.max(0, o.wob - dt * 2);
      });
    },
    draw(s) {
      s.items.forEach(o => {
        const x = o.x + Math.sin(o.wob * 30) * 10 * o.wob;
        ctx.fillStyle = '#6b4a2b'; ctx.fillRect(x - 6, o.y + 40, 12, Math.max(0, 440 - o.y - 40));
        [['#fff', 62], ['#e8322b', 52], ['#fff', 41], ['#e8322b', 31]].forEach(([c, r]) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, o.y, r, 0, Math.PI * 2); ctx.fill(); });
        ctx.lineWidth = 4; ctx.strokeStyle = OUT; ctx.beginPath(); ctx.arc(x, o.y, 62, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, o.y, 32, 0, Math.PI * 2); ctx.fill();
        text(String(o.n), x, o.y + 3, 46, OUT, 'center', null);
      });
    },
    target(s) { const o = s.items.find(o => o.n === s.answer); return o && { x: o.x, y: o.y, r: 66 }; },
    shoot(s, x, y) {
      const o = s.items.find(o => near(o, x, y, 68));
      if (!o) return false;
      if (o.n !== s.answer) { o.wob = 1; s.miss('这是' + numZh(o.n) + '，再找找'); return true; }
      s.items.splice(s.items.indexOf(o), 1); starBurst(o.x, o.y); burst(o.x, o.y, ['#e8322b', '#fff', '#ffd23f'], 26);
      s.hit('打中' + numZh(o.n) + '了！');
      return true;
    },
  },

  // 2. 打小鸟
  birds: {
    icon: 'shoot.bird.red', intro: '打小鸟啦！', orders: 2,
    order(s) {
      const cols = shuffle(COLORS.slice(0, s.lv >= 3 ? 4 : 3));
      const col = cols[0], q = quantity(s.lv);
      s.cols = cols; s.want = col; s.items = []; s.dog = null; s.dogIn = rand(1.5, 3);
      for (let i = 0; i < 5; i++) this.spawn(s, i % 3, 150 + i * 160 + rand(-30, 30));
      return { say: '打' + q.zh + '只' + col.zh + '小鸟！', need: q.n, panel: { icon: 'shoot.bird.' + col.id, show: q.show } };
    },
    spawn(s, lane, x) {
      const dir = lane === 1 ? -1 : 1;
      const flying = s.items.filter(o => !o.down && o.col === s.want).length;
      const col = flying < 2 ? s.want : s.cols[randi(0, s.cols.length - 1)];
      s.items.push({ col, lane, dir, x: x ?? (dir > 0 ? -60 : W + 60), y: 0, base: 200 + lane * 90, ph: rand(0, 6), down: false, spin: 0, shy: 0 });
    },
    update(s, dt) {
      const speed = 60 + s.lv * 22;
      s.items.forEach(o => {
        if (o.down) { o.spin += dt * 14; o.x += o.dir * 260 * dt; o.y -= 240 * dt; return; }
        o.shy = Math.max(0, o.shy - dt);
        o.x += o.dir * speed * (1 + o.lane * 0.12) * (o.shy ? 2 : 1) * dt;
        o.y = o.base + Math.sin(s.t * 2.4 + o.ph) * 16;
      });
      s.items = s.items.filter(o => o.x > -90 && o.x < W + 90 && o.y > -90);
      const lanes = shuffle([0, 1, 2]);
      const lane = lanes.find(l => !s.items.some(o => !o.down && o.lane === l && (o.dir > 0 ? o.x < 140 : o.x > W - 140)));
      if (lane !== undefined && s.items.filter(o => !o.down).length < 6) this.spawn(s, lane);
      // 草丛里的小狗探头
      s.dogIn -= dt;
      if (s.dogIn <= 0 && !s.dog) s.dog = { x: [150, 330, 640, 810][randi(0, 3)], t: 0, barked: false };
      if (s.dog) { s.dog.t += dt; if (s.dog.t > 2.6) { s.dog = null; s.dogIn = rand(2, 4); } }
    },
    draw(s) {
      if (s.dog) {
        const up = Math.min(1, s.dog.t * 4, (2.6 - s.dog.t) * 4);
        icon('shoot.dog', s.dog.x, 470 - up * 44, 84, { rot: s.dog.barked ? Math.sin(s.t * 20) * 0.12 : 0 });
      }
      for (let x = 20; x < W; x += 46) {
        ctx.fillStyle = x % 92 === 20 ? '#4f9a3a' : '#67ad45';
        ctx.beginPath(); ctx.moveTo(x - 34, 486); ctx.lineTo(x - 12, 436); ctx.lineTo(x, 468); ctx.lineTo(x + 14, 428); ctx.lineTo(x + 34, 486); ctx.fill();
      }
      ctx.fillStyle = '#4f9a3a'; ctx.fillRect(0, 482, W, 58);
      s.items.forEach(o => {
        const flap = Math.floor(s.t * 8 + o.ph) % 2 ? 'shoot.bird2.' : 'shoot.bird.';
        icon(flap + o.col.id, o.x, o.y, o.down ? 80 : 100, { flip: o.dir < 0, rot: o.spin });
      });
    },
    target(s) {
      const list = s.items.filter(o => !o.down && o.col === s.want && o.x > 110 && o.x < W - 110);
      const o = list.sort((a, b) => Math.abs(a.x - W / 2) - Math.abs(b.x - W / 2))[0];
      return o && { x: o.x, y: o.y, r: 58 };
    },
    shoot(s, x, y) {
      const hits = s.items.filter(o => !o.down && near(o, x, y, 64));
      const o = hits.find(o => o.col === s.want) || hits[0];
      if (!o) {
        if (s.dog && near({ x: s.dog.x, y: 430 }, x, y, 60)) { s.dog.barked = true; tone(420, 0.09, 'square', 0.07, 280); tone(420, 0.09, 'square', 0.07, 280, 0.14); return true; }
        return false;
      }
      if (o.col !== s.want) { o.shy = 0.8; s.miss('这是' + o.col.zh + '的小鸟'); return true; }
      o.down = true; feathers(s, o.x, o.y, o.col.c); tone(1200, 0.08, 'sine', 0.05, 1800); tone(1500, 0.1, 'sine', 0.05, 2100, 0.1);
      s.hit();
      return true;
    },
  },

  // 3. 气球
  balloons: {
    icon: 'shoot.balloon.red', intro: '打气球啦！', orders: 3,
    order(s) {
      const byColor = s.orderNo % 2 === s.colorFirst;
      const xs = shuffle([150, 315, 480, 645, 810]);
      let q, cols = shuffle(COLORS.slice()), nums = [];
      if (byColor) {
        s.answer = null; s.want = cols[0];
        q = { say: '打' + cols[0].zh + '的气球！', panel: { icon: 'shoot.balloon.' + cols[0].id } };
      } else {
        const n = numberQuestion(s.lv);
        s.answer = n.answer; s.want = null; nums = options(n.answer, 5, s.lv);
        q = { say: n.say, panel: n };
      }
      s.items = xs.map((x, i) => ({ col: cols[i], n: nums[i], x, baseX: x, y: 360 - (i % 3) * 60, ph: rand(0, 6), wob: 0 }));
      return Object.assign(q, { need: 1 });
    },
    update(s, dt) {
      s.items.forEach(o => {
        o.y -= (22 + s.lv * 9) * dt;
        if (o.y < 195) o.y = 440;
        o.x = o.baseX + Math.sin(s.t * 1.3 + o.ph) * 18;
        o.wob = Math.max(0, o.wob - dt * 2);
      });
    },
    draw(s) {
      s.items.forEach(o => {
        const x = o.x + Math.sin(o.wob * 30) * 10 * o.wob;
        ctx.strokeStyle = OUT; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(x, o.y + 55); ctx.quadraticCurveTo(x + 12, o.y + 75, x, o.y + 96); ctx.stroke();
        icon('shoot.balloon.' + o.col.id, x, o.y, 118);
        if (o.n !== undefined) sign(x, o.y - 8, String(o.n), 60, 46);
      });
    },
    isRight(s, o) { return s.want ? o.col === s.want : o.n === s.answer; },
    target(s) { const o = s.items.find(o => this.isRight(s, o)); return o && { x: o.x, y: o.y, r: 66 }; },
    shoot(s, x, y) {
      const hits = s.items.filter(o => near(o, x, y, 62));
      const o = hits.find(o => this.isRight(s, o)) || hits[0];
      if (!o) return false;
      if (!this.isRight(s, o)) { o.wob = 1; s.miss(s.want ? '这是' + o.col.zh + '，再找找' : '这是' + numZh(o.n) + '，再找找'); return true; }
      s.items.splice(s.items.indexOf(o), 1);
      burst(o.x, o.y, [o.col.c, '#fff'], 30, 320); tone(160, 0.1, 'square', 0.09, 60);
      s.hit('砰！打中啦！');
      return true;
    },
  },

  // 4. 易拉罐塔
  cans: {
    icon: 'shoot.can', intro: '打易拉罐！', orders: 3,
    order(s) {
      const q = numberQuestion(s.lv), nums = options(q.answer, 3, s.lv);
      const shapes = s.lv <= 1 ? [[2, 1], [1, 1], [2]] : [[3, 2, 1], [2, 1], [1, 1, 1], [2, 2]];
      s.answer = q.answer; s.items = [];
      nums.forEach((n, i) => {
        const x = 185 + i * 295, shape = shapes[randi(0, shapes.length - 1)];
        shape.forEach((cnt, row) => {
          for (let c = 0; c < cnt; c++) s.items.push({ tower: i, n, row, x: x + (c - (cnt - 1) / 2) * 88, y: 352 - row * 80, wob: 0, fall: null });
        });
      });
      return { say: q.say, need: 1, panel: q };
    },
    update(s, dt) {
      s.items.forEach(o => {
        o.wob = Math.max(0, o.wob - dt * 2);
        const f = o.fall; if (!f) return;
        if (f.wait > 0) { f.wait -= dt; return; }
        f.vy += 900 * dt; o.x += f.vx * dt; o.y += f.vy * dt; f.rot += f.vr * dt;
      });
      s.items = s.items.filter(o => o.y < H + 80);
    },
    draw(s) {
      ctx.fillStyle = '#8a5a2b'; ctx.fillRect(40, 394, 880, 18);
      ctx.fillStyle = '#6b4a2b'; ctx.fillRect(70, 412, 18, 78); ctx.fillRect(872, 412, 18, 78);
      ctx.lineWidth = 4; ctx.strokeStyle = OUT; ctx.strokeRect(40, 394, 880, 18);
      const seen = [];
      s.items.forEach(o => {
        icon('shoot.can', o.x + Math.sin(o.wob * 30) * 8 * o.wob, o.y, 84, { rot: o.fall ? o.fall.rot : 0 });
        if (!o.fall && !seen[o.tower]) seen[o.tower] = o.n;
      });
      seen.forEach((n, i) => { if (n !== undefined) sign(185 + i * 295, 424, String(n), 80, 46); });
    },
    target(s) {
      const o = s.items.find(o => !o.fall && o.n === s.answer);   // 先出现的是最下面一层
      return o && { x: o.x, y: o.y, r: 48 };
    },
    shoot(s, x, y) {
      // 塔下的号码牌也算打到底层
      let o = s.items.find(o => !o.fall && Math.abs(o.x - x) < 46 && Math.abs(o.y - y) < 45);
      if (!o && y > 394 && y < 460) o = s.items.find(o => !o.fall && Math.abs(185 + o.tower * 295 - x) < 70);
      if (!o) return false;
      const mine = s.items.filter(p => p.tower === o.tower);
      if (o.n !== s.answer) { mine.forEach(p => { p.wob = 1; }); s.miss('这是' + numZh(o.n) + '号，再找找'); return true; }
      const drop = (p, wait) => { p.fall = { wait, vx: (p.x - x) * 2 + rand(-60, 60), vy: wait ? 0 : -320, vr: rand(-9, 9), rot: 0 }; };
      drop(o, 0);
      // 下面的罐子没了，压在上面的也跟着掉
      mine.sort((a, b) => a.row - b.row).forEach(p => {
        if (!p.fall && mine.some(q => q.fall && q.row === p.row - 1 && Math.abs(q.x - p.x) < 60)) drop(p, 0.08 * (p.row - o.row));
      });
      tone(1300, 0.07, 'square', 0.05, 700); tone(900, 0.09, 'square', 0.04, 500, 0.08); tone(1100, 0.07, 'square', 0.03, 600, 0.18);
      burst(o.x, o.y, ['#fff', '#ffd23f'], 12);
      if (mine.every(p => p.fall)) s.hit('全倒啦！'); else s.praiseHit();
      return true;
    },
  },

  // 5. 木箱后的敌人
  moles: {
    icon: null, intro: '小心，敌人来了！', orders: 1,
    order(s) {
      // 这一关只有一道口令，数量多给一个
      const q = quantity(s.lv), n = q.sum ? q.n : q.n + 1;
      const zh = q.sum ? q.zh : counterZh(n);
      s.items = []; s.popIn = 0.2; s.since = 0;
      return { say: '打' + zh + '个灰帽子敌人！', need: n, panel: { kind: 'enemy', show: q.sum ? q.show : String(n) } };
    },
    xs: [130, 305, 480, 655, 830],
    update(s, dt) {
      const stay = 3.6 - s.lv * 0.4, most = s.lv >= 3 ? 3 : 2;
      s.popIn -= dt;
      if (s.popIn <= 0 && s.items.filter(o => !o.down).length < most) {
        const free = range(0, 4).filter(i => !s.items.some(o => o.i === i));
        // 连着两个战友之后一定出敌人
        const friend = s.since < 2 && Math.random() < 0.3;
        s.since = friend ? s.since + 1 : 0;
        s.items.push({ i: free[randi(0, free.length - 1)], friend, t: 0, stay: friend ? stay * 0.8 : stay, down: 0 });
        s.popIn = rand(0.4, 0.9);
      }
      s.items.forEach(o => { o.t += dt; if (o.down) o.down += dt; });
      s.items = s.items.filter(o => o.down ? o.down < 1.1 : o.t < o.stay);
    },
    up: o => o.down ? 1 : Math.max(0, Math.min(1, o.t * 5, (o.stay - o.t) * 5)),
    draw(s) {
      s.items.forEach(o => {
        const x = this.xs[o.i], up = this.up(o), foot = 476 - up * 108;
        ctx.save(); ctx.beginPath(); ctx.rect(x - 80, 130, 160, 240); ctx.clip();
        drawSoldier(o.friend ? 'mate' : 'enemy', x, foot, 6.5, 0);
        if (o.friend) starShape(x, foot - 118, 17);
        ctx.restore();
        if (o.down) icon('shoot.flag', x + 52, foot - 90, 66, { rot: Math.sin(s.t * 12) * 0.12 });
      });
      this.xs.forEach(x => {
        ctx.fillStyle = '#c8945a'; ctx.fillRect(x - 66, 362, 132, 92);
        ctx.lineWidth = 5; ctx.strokeStyle = OUT; ctx.strokeRect(x - 66, 362, 132, 92);
        ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 9;
        ctx.beginPath(); ctx.moveTo(x - 58, 370); ctx.lineTo(x + 58, 446); ctx.moveTo(x + 58, 370); ctx.lineTo(x - 58, 446); ctx.stroke();
      });
    },
    target(s) {
      const o = s.items.find(o => !o.friend && !o.down && this.up(o) > 0.8);
      return o && { x: this.xs[o.i], y: 310, r: 66 };
    },
    shoot(s, x, y) {
      const o = s.items.find(o => !o.down && this.up(o) > 0.35 && Math.abs(this.xs[o.i] - x) < 75 && y > 220 && y < 400);
      if (!o) return false;
      if (o.friend) { o.stay = Math.min(o.stay, o.t + 0.3); s.miss('这是战友，不能打'); return true; }
      o.down = 0.001; starBurst(this.xs[o.i], 290); burst(this.xs[o.i], 300, ['#ffd23f', '#fff'], 16);
      s.hit();
      return true;
    },
  },

  // 6. 夜间靶：手指就是手电筒，松手开枪
  night: {
    icon: 'shoot.torch', intro: '天黑啦，打开手电筒！', orders: 3, onRelease: true,
    order(s) {
      const q = numberQuestion(s.lv), count = s.lv <= 1 ? 3 : s.lv <= 3 ? 4 : 5;
      const nums = options(q.answer, count, s.lv);
      const spots = shuffle([[140, 230], [370, 200], [600, 235], [820, 205], [250, 385], [490, 370], [730, 390]]);
      s.answer = q.answer;
      s.items = nums.map((n, i) => ({ n, x: spots[i][0] + rand(-20, 20), y: spots[i][1] + rand(-12, 12), wob: 0 }));
      return { say: q.say, need: 1, panel: q };
    },
    update(s, dt) { s.items.forEach(o => { o.wob = Math.max(0, o.wob - dt * 2); }); },
    draw(s) {
      s.items.forEach(o => {
        const x = o.x + Math.sin(o.wob * 30) * 10 * o.wob;
        icon('shoot.owl', x, o.y - 14, 96);
        sign(x, o.y + 40, String(o.n), 66, 46);
      });
      // 黑夜和手电光圈
      const r = 170 - s.lv * 12, l = s.light;
      const g = ctx.createRadialGradient(l.x, l.y, r * 0.65, l.x, l.y, r);
      g.addColorStop(0, 'rgba(5,8,26,0)'); g.addColorStop(1, 'rgba(5,8,26,0.93)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      // 猫头鹰的眼睛在黑暗里一眨一眨
      s.items.forEach((o, i) => {
        if (near(o, l.x, l.y, r * 0.8) || Math.sin(s.t * 1.7 + i * 2.3) > 0.93) return;
        ctx.fillStyle = '#ffd23f';
        ctx.fillRect(o.x - 24, o.y - 34, 11, 11); ctx.fillRect(o.x + 13, o.y - 34, 11, 11);
      });
    },
    target(s) { const o = s.items.find(o => o.n === s.answer); return o && { x: o.x, y: o.y, r: 68 }; },
    shoot(s, x, y) {
      const o = s.items.find(o => near(o, x, y, 70));
      if (!o) return false;
      if (o.n !== s.answer) { o.wob = 1; s.miss('这是' + numZh(o.n) + '，再找找'); return true; }
      s.items.splice(s.items.indexOf(o), 1); feathers(s, o.x, o.y, '#a8703a'); starBurst(o.x, o.y);
      tone(520, 0.2, 'sine', 0.07, 380); tone(520, 0.3, 'sine', 0.07, 340, 0.25);
      s.hit('找到啦！');
      return true;
    },
  },
};
function modeIcon(id, x, y, size) {
  if (MODES[id].icon) icon(MODES[id].icon, x, y, size);
  else drawSoldier('enemy', x, y + size / 2, size / 17, 0);
}

// ---------- 场景 ----------
defScene('shoot', {
  enter(opts) {
    this.lv = level('shoot');
    this.modes = pickFresh('shoot.modes', Object.keys(MODES), ROUNDS, 1);
    const forced = opts && opts.mode;
    if (MODES[forced]) this.modes = [forced, ...this.modes.filter(m => m !== forced)].slice(0, ROUNDS);
    const first = pickFresh('shoot.weapon', Object.keys(WEAPONS));
    this.weapons = [first, ...shuffle(Object.keys(WEAPONS).filter(w => w !== first))];
    this.themes = shuffle(['grass', 'desert', 'snow', 'dusk']);
    this.themes.forEach(bg);
    this.round = -1; this.t = 0; this.mistakes = 0; this.combo = 0; this.comboT = 0;
    this.shots = []; this.fx = []; this.items = []; this.light = { x: W / 2, y: 280 };
    this.colorFirst = randi(0, 1);
    this.phase = 'wait'; this.cur = null;
    say('射击训练开始！', { then: () => this.nextRound() });
  },
  nextRound() {
    this.round++;
    if (this.round >= ROUNDS) {
      const stars = this.mistakes <= 2 ? 3 : this.mistakes <= 6 ? 2 : 1;
      done({ title: '射击训练完成！', stars });
      return;
    }
    this.modeId = this.modes[this.round];
    this.mode = MODES[this.modeId];
    this.theme = this.modeId === 'night' ? 'night' : this.themes[this.round];
    bg(this.theme);
    this.weapon = this.weapons[this.round % this.weapons.length];
    this.items = []; this.shots = []; this.fx = []; this.dog = null; this.cur = null;
    this.orderNo = 0; this.phase = 'intro'; this.introT = 0;
    sfx.go();
    say(this.mode.intro, { then: () => this.nextOrder() });
  },
  nextOrder() {
    if (this.orderNo >= this.mode.orders) {
      this.phase = 'wait';
      later(0.3, () => this.nextRound());
      return;
    }
    this.cur = this.mode.order(this);
    this.cur.got = 0;
    this.orderNo++;
    this.phase = 'talk'; this.wrongs = 0; this.hintT = 0; this.gap = 0;
    this.light = { x: W / 2, y: 290 };
    const cur = this.cur;
    say(cur.say, { then: () => { if (this.cur === cur && this.phase === 'talk') this.phase = 'play'; } });
  },
  // 打对了一个
  praiseHit() {
    this.combo++;
    if (this.combo >= 3) {
      this.comboT = 1.4;
      [784, 988, 1175].forEach((f, i) => tone(f, 0.12, 'square', 0.04, 0, 0.1 + i * 0.08));
      if (this.combo % 3 === 0) { starBurst(W / 2 - 180, 240); starBurst(W / 2 + 180, 240); }
    }
  },
  hit(cheer) {
    this.praiseHit();
    const cur = this.cur; cur.got++;
    if (cur.got < cur.need) { say(numZh(cur.got) + '！'); return; }
    this.phase = 'wait';
    const praise = ['真准！', '太棒了！', '好样的！'][randi(0, 2)];
    say(cur.need > 1 ? numZh(cur.got) + '！' + praise : cheer || praise, { then: () => later(0.5, () => this.nextOrder()) });
  },
  miss(msg) {
    this.combo = 0; this.comboT = 0;
    this.mistakes++; this.wrongs++;
    sfx.wrong();
    say(msg);
  },
  fire(x, y) {
    const w = WEAPONS[this.weapon];
    w.sound();
    this.shots.push({ w: this.weapon, x, y, t: w.life, max: w.life });
    // 口令还没说完也可以打，打对照样算
    if (this.phase !== 'play' && this.phase !== 'talk') return;
    if (!this.mode.shoot(this, x, y)) burst(x, y, this.weapon === 'water' ? ['#5ab8ff', '#fff'] : ['#c9a466', '#fff'], 7, 130);
    else this.hintT = 0;
  },
  tap(x, y) {
    if (!this.mode || this.mode.onRelease) return;
    this.fire(x, y);
  },
  down(x, y) { this.light = { x, y }; this.pressed = this.round; },
  move(x, y) { this.light = { x, y }; },
  up(x, y, cancelled) {
    this.light = { x, y };
    if (!cancelled && this.mode && this.mode.onRelease && this.pressed === this.round) this.fire(x, y);
  },
  update(dt) {
    this.t += dt; this.introT += dt;
    this.comboT = Math.max(0, this.comboT - dt);
    this.shots.forEach(s => { s.t -= dt; });
    this.shots = this.shots.filter(s => s.t > 0);
    this.fx.forEach(f => { f.t -= dt; f.x += (f.vx + Math.sin(f.t * 9) * 60) * dt; f.y += f.vy * dt; f.vy += 110 * dt; });
    this.fx = this.fx.filter(f => f.t > 0);
    if (!this.cur) return;
    this.mode.update(this, dt);
    this.hintT = Math.max(0, this.hintT - dt);
    if (this.phase === 'play' && idle() > 6) { this.hintT = 3; say(this.cur.say); }
  },
  draw() {
    const theme = this.theme || this.themes[0];
    ctx.drawImage(bg(theme), 0, 0, W, H);
    animateBg(theme, this.t);
    if (this.cur) {
      this.mode.draw(this);
      const hint = this.phase === 'play' && (this.lv <= 1 || this.hintT > 0 || this.wrongs >= 2) && this.mode.target(this);
      if (hint) glow(hint.x, hint.y, hint.r, this.t);
    }
    this.fx.forEach(f => icon('shoot.feather', f.x, f.y, 30, { alpha: clamp(f.t, 0, 1), rot: Math.sin(f.t * 8) }));
    this.shots.forEach(drawShot);
    if (this.weapon) this.drawGun();
    if (this.phase === 'intro') this.drawIntro();
    if (this.cur) this.drawPanel();
    this.drawProgress();
    if (this.comboT > 0) {
      const k = 1 + Math.max(0, this.comboT - 1.15) * 1.6;
      starShape(W - 90, 200, 52 * k);
      text(String(this.combo), W - 90, 204, 42 * k, '#e8322b', 'center', '#fff');
    }
    drawStarCount();
  },
  drawGun() {
    const aim = this.mode.onRelease ? this.light : this.shots.length ? this.shots[this.shots.length - 1] : { x: W / 2, y: 100 };
    const a = Math.atan2(Math.min(-40, aim.y - GUN.y), aim.x - GUN.x);
    const kick = this.shots.length ? this.shots[this.shots.length - 1].t * 30 : 0;
    const x = GUN.x - Math.cos(a) * kick, y = GUN.y - Math.sin(a) * kick;
    if (this.weapon === 'sling') icon('shoot.sling', x, y, 96, { rot: a + Math.PI / 2 });
    else icon(WEAPONS[this.weapon].icon, x, y, 130, { rot: a });
  },
  drawIntro() {
    const k = Math.min(1, this.introT * 4);
    ctx.save(); ctx.translate(W / 2, 270); ctx.scale(k, k);
    ctx.fillStyle = '#f7e6b5'; rr(-170, -120, 340, 240, 30); ctx.fill();
    ctx.lineWidth = 6; ctx.strokeStyle = OUT; ctx.stroke();
    modeIcon(this.modeId, -50, -8, 150);
    icon(WEAPONS[this.weapon].icon, 90, 40, 110);
    text(String(this.round + 1), 100, -55, 72, '#e8322b');
    ctx.restore();
  },
  // 口令面板：不识字也能看懂（大图标或数字 + 圆点 / 进度格）
  drawPanel() {
    const p = this.cur.panel, need = this.cur.need;
    ctx.fillStyle = '#f7e6b5'; rr(280, 10, 400, 124, 20); ctx.fill();
    ctx.lineWidth = 4; ctx.strokeStyle = OUT; ctx.stroke();
    if (need > 1) {
      if (p.kind === 'enemy') drawSoldier('enemy', 345, 94, 4, 0);
      else icon(p.icon, 345, 56, 76);
      text(p.show, 500, 54, 52, '#e8322b');
      for (let i = 0; i < need; i++) {
        const x = 480 - (need - 1) * 21 + i * 42;
        if (i < this.cur.got) starShape(x, 108, 17);
        else { ctx.fillStyle = '#d8c9a0'; ctx.beginPath(); ctx.arc(x, 108, 13, 0, Math.PI * 2); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = OUT; ctx.stroke(); }
      }
    } else if (p.icon) {
      icon(p.icon, 480, 72, 108);
    } else {
      const small = p.dots || p.sum;
      text(p.show, 480, small ? 52 : 74, small ? 62 : 74, '#e8322b');
      if (p.dots) dots(480, p.dots > 10 ? 96 : 106, p.dots, '#e8322b');
      if (p.sum) {
        const [a, b] = p.sum;
        for (let i = 0; i < a + b; i++) {
          ctx.fillStyle = i < a ? '#e8322b' : '#3d7ad6';
          ctx.beginPath(); ctx.arc(480 - (a + b) * 10 + 4 + i * 20 + (i < a ? 0 : 12), 108, 8, 0, Math.PI * 2); ctx.fill();
        }
      }
    }
  },
  // 右侧 4 个小格：打到第几关
  drawProgress() {
    this.modes.forEach((m, i) => {
      const x = 716 + i * 58, y = 78;
      ctx.fillStyle = i === this.round ? '#ffd23f' : i < this.round ? '#8fd05a' : 'rgba(247,230,181,0.75)';
      rr(x, y, 50, 50, 10); ctx.fill();
      ctx.lineWidth = 3; ctx.strokeStyle = OUT; ctx.stroke();
      if (i <= this.round) modeIcon(m, x + 25, y + 25, 40);
      else text('?', x + 25, y + 27, 28, OUT, 'center', null);
    });
  },
  sig() { return [this.modes.join(), this.weapons[0], this.themes.join()].join('|'); },
  auto() {
    if (this.phase !== 'play') return null;
    const o = this.mode.target(this);
    return o ? { x: Math.round(o.x), y: Math.round(o.y) } : null;
  },
});
})();
