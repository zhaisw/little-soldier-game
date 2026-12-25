'use strict';
// 投弹训练：像弹弓一样往后拉，松手投出手榴弹，炸开敌人的积木堡垒，气球兵举白旗投降。
// 一局 3 关。用完手榴弹自动补 3 颗（威力变大），不会输。
(() => {
defActivity({ id: 'grenade', name: '投弹训练', icon: 'act.grenade', zone: 'field', order: 5, roof: '#6b7f3a' });

const GY = 440;                       // 地面
const CELL = 44;                      // 积木边长
const AX = 222, AY = 344;             // 弹弓皮兜的位置，手榴弹从这里飞出
const G = 900;                        // 重力
const POW = 6.7, MAXPULL = 130, MINPULL = 30;
const STAGES = 3, AMMO = 5, REFILL = 3;
const STEP = 1 / 120;                 // 弹道碰撞检查的时间步
const TWO = n => (n === 2 ? '两' : NUM_ZH[n]);

// 从上到下。W 木头 S 沙袋 B 砖石 R 屋顶 G 窗户 E 气球兵位置（优先用前面的）F 敌方旗子
// 每个格子下面都要有东西撑着
const FORTS = [
  { id: 'hut', rows: ['..E...', '..RR..', '.RRRR.', '.WGGW.', 'EWEEWE'] },
  { id: 'sandbag', rows: ['E.....E', 'S..E..S', 'SS.S.SS', 'SSSSSSS'] },
  { id: 'bunker', rows: ['..E.E..', '.BBBBB.', 'BBEBEBB', 'BBBBBBB'] },
  { id: 'tower', rows: ['.E.', 'RRR', 'WEW', 'BBB', 'BEB', 'BBB'] },
  { id: 'gate', rows: ['E..F..E', 'B.BBB.B', 'BBBBBBB', 'BBEWEBB', 'BBWWWBB'] },
  { id: 'twin', rows: ['E....E', 'R....R', 'WE..EW', 'WW..WW', 'BBWWBB'] },
  { id: 'steps', rows: ['...F...', '..EBE..', '..BBB..', 'EBBBBBE', 'BBBBBBB'] },
  { id: 'watch', rows: ['..E..', '.RRR.', '.WEW.', '.W.W.', '.W.W.', 'EW.WE'] },
  { id: 'crates', rows: ['.E....', '.W..E.', 'WW..W.', 'WWE.WW', 'WWWEWW'] },
  { id: 'wall', rows: ['E.E.E.E', 'B.B.B.B', 'BBBBBBB', 'BSBSBSB'] },
];

const BGS = [
  { id: 'grass', sky: ['#8fd3ff', '#e6f6ff'], far: '#a9d47a', mid: '#8cc35c', ground: '#7cbf4a', dirt: '#d9b77a', deco: '#4f9a3a' },
  { id: 'desert', sky: ['#ffd9a0', '#fff0cf'], far: '#e8c27a', mid: '#dba95c', ground: '#eccb84', dirt: '#d9a860', deco: '#5f8f3a' },
  { id: 'snow', sky: ['#b9d4ee', '#eef6ff'], far: '#cfdcec', mid: '#e3edf7', ground: '#ffffff', dirt: '#d3e0ee', deco: '#3f6b4a' },
  { id: 'dusk', sky: ['#5a4a8a', '#ffb27a'], far: '#7a5a80', mid: '#5f6f4a', ground: '#6f9a45', dirt: '#b98a5e', deco: '#3f5f30' },
];

defIcon('gr.bomb', [
  '......YY....',
  '.....gY.....',
  '....ggg.....',
  '...DDDDD....',
  '..UUUUUUU...',
  '.UUuUUuUUU..',
  '.UUuUUuUUU..',
  '.uuuuuuuuu..',
  '.UUuUUuUUU..',
  '..UuUUuUU...',
  '...UUUUU....',
]);

// ---------- 背景：每关画一次 ----------
const back = document.createElement('canvas'); back.width = W; back.height = H;
function paintBack(bg) {
  const g = back.getContext('2d');
  const sk = g.createLinearGradient(0, 0, 0, GY); sk.addColorStop(0, bg.sky[0]); sk.addColorStop(1, bg.sky[1]);
  g.fillStyle = sk; g.fillRect(0, 0, W, H);
  if (bg.id === 'dusk') { g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(380, 300, 46, 0, Math.PI * 2); g.fill(); }
  const ridge = (color, base, amp, off) => {
    g.fillStyle = color; g.beginPath(); g.moveTo(0, H);
    for (let x = 0; x <= W; x += 12) g.lineTo(x, base - Math.round((Math.sin((x + off) / 110) * amp + Math.sin((x + off) / 43) * amp * 0.3) / 6) * 6);
    g.lineTo(W, H); g.fill();
  };
  ridge(bg.far, 320, 34, 40);
  ridge(bg.mid, 378, 20, 260);
  g.fillStyle = bg.ground; g.fillRect(0, GY - 26, W, H - GY + 26);
  g.fillStyle = bg.dirt; g.fillRect(0, GY, W, H - GY);
  g.fillStyle = '#2b1d14'; g.fillRect(0, GY, W, 4);
  // 小草小石子和远处的树
  for (let i = 0; i < 70; i++) {
    const x = (i * 137) % W, y = GY + 12 + (i * 53) % 90;
    g.fillStyle = i % 3 ? 'rgba(0,0,0,0.12)' : 'rgba(255,255,255,0.25)'; g.fillRect(x, y, 8, 4);
  }
  [[36, 368], [356, 392], [402, 384], [930, 376]].forEach(([x, y]) => {
    g.fillStyle = '#6b4a2b'; g.fillRect(x - 4, y, 8, 24);
    g.fillStyle = bg.deco;
    g.fillRect(x - 10, y - 30, 20, 10); g.fillRect(x - 17, y - 20, 34, 12); g.fillRect(x - 24, y - 8, 48, 12);
    if (bg.id === 'snow') { g.fillStyle = '#fff'; g.fillRect(x - 10, y - 30, 20, 4); g.fillRect(x - 17, y - 20, 8, 4); g.fillRect(x + 9, y - 20, 8, 4); }
  });
}

// ---------- 积木 ----------
const COLORS = { W: ['#b5793c', '#8a5a2b'], S: ['#d2b678', '#a3874f'], B: ['#a9adb5', '#7d828c'], R: ['#d9533b', '#a53a28'], G: ['#b5793c', '#8a5a2b'] };
const blockArt = {};
function blockImage(ch) {
  if (blockArt[ch]) return blockArt[ch];
  const c = document.createElement('canvas'); c.width = c.height = CELL;
  const g = c.getContext('2d'), [a, b] = COLORS[ch];
  const box = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  box(0, 0, CELL, CELL, '#2b1d14');
  box(3, 3, CELL - 6, CELL - 6, a);
  if (ch === 'W') { box(3, 14, 38, 3, b); box(3, 28, 38, 3, b); box(8, 7, 4, 4, '#2b1d14'); box(32, 33, 4, 4, '#2b1d14'); }
  else if (ch === 'S') { box(3, 21, 38, 3, b); box(20, 3, 4, 18, b); box(8, 24, 4, 17, b); box(8, 8, 8, 3, '#ead29a'); }
  else if (ch === 'B') { box(3, 14, 38, 3, b); box(3, 28, 38, 3, b); box(20, 3, 3, 11, b); box(11, 17, 3, 11, b); box(31, 17, 3, 11, b); box(20, 31, 3, 10, b); }
  else if (ch === 'R') { for (let y = 6; y < 40; y += 12) { box(3, y + 6, 38, 4, b); for (let x = 8; x < 40; x += 14) box(x, y, 3, 8, b); } }
  else { box(9, 9, 26, 26, '#2b1d14'); box(12, 12, 20, 20, '#8fd3ff'); box(20, 12, 4, 20, b); box(12, 20, 20, 4, b); }
  return (blockArt[ch] = c);
}

function buildFort(def, mirror, want) {
  const rows = def.rows.map(r => (mirror ? r.split('').reverse().join('') : r).split(''));
  const nR = rows.length, nC = rows[0].length;
  // 气球兵位置按原图顺序取前 want 个，多出来的位置：上面有东西就填积木，没有就空着
  const spots = [];
  def.rows.forEach((r, y) => r.split('').forEach((ch, x) => { if (ch === 'E') spots.push([y, mirror ? nC - 1 - x : x]); }));
  const chosen = shuffle(spots.slice()).slice(0, want).map(s => s.join());
  const x0 = clamp(Math.round(680 - nC * CELL / 2 + rand(-40, 60)), 450, W - 14 - nC * CELL);
  const cells = [];
  for (let y = nR - 1; y >= 0; y--) for (let x = 0; x < nC; x++) {
    let ch = rows[y][x];
    if (ch === '.') continue;
    if (ch === 'E' && !chosen.includes([y, x].join())) {
      if (y > 0 && rows[y - 1][x] !== '.') ch = 'S'; else continue;
    }
    cells.push({ ch, c: x, r: nR - 1 - y, dy: 0, vy: 0, bob: rand(0, 6) });
  }
  return { x0, cells };
}
const isTarget = c => c.ch === 'E' || c.ch === 'F';

// ---------- 弹道 ----------
function flyPos(vx, vy, wind, t) { return [AX + vx * t + wind * t * t / 2, AY + vy * t + G * t * t / 2]; }
function hitAt(fort, x, y) {
  if (y >= GY - 8) return true;
  return fort.cells.some(k => {
    const bx = fort.x0 + k.c * CELL, by = GY - (k.r + 1) * CELL;
    return x > bx - 8 && x < bx + CELL + 8 && y > by - 8 && y < by + CELL + 8;
  });
}
// 返回飞行时间；飞出画面右边返回 null
function flightTime(fort, vx, vy, wind) {
  for (let t = STEP; t < 5; t += STEP) {
    const [x, y] = flyPos(vx, vy, wind, t);
    if (hitAt(fort, x, y)) return t;
    if (x > W + 20) return null;
  }
  return null;
}

function boom() {
  const ac = audio(); if (!ac) return;
  const t = ac.currentTime, len = 0.45;
  const buf = ac.createBuffer(1, Math.floor(ac.sampleRate * len), ac.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 2);
  const src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  src.buffer = buf; f.type = 'lowpass'; f.frequency.value = 420; g.gain.value = 0.35;
  src.connect(f); f.connect(g); g.connect(bus('sfx')); src.start(t);
  tone(130, 0.35, 'triangle', 0.18, 45);
}

defScene('grenade', {
  enter() {
    this.lv = level();
    const forts = pickFresh('grenade.fort', FORTS, STAGES);
    const bgs = pickFresh('grenade.bg', BGS, STAGES);
    this.plan = forts.map((f, i) => ({ fort: f, bg: bgs[i], mirror: Math.random() < 0.5 }));
    this.stage = 0; this.throws = 0; this.t = 0; this.shake = 0; this.thrown = false;
    this.startStage();
    say('投弹训练！按住小兵往后拉！');
  },
  startStage() {
    const p = this.plan[this.stage];
    this.bg = p.bg; paintBack(p.bg);
    this.fort = buildFort(p.fort, p.mirror, [2, 2, 3, 3, 4][this.lv - 1]);
    this.total = this.fort.cells.filter(isTarget).length;
    this.ammo = AMMO; this.refills = 0; this.state = 'aim';
    this.pull = null; this.ball = null; this.debris = []; this.flyers = []; this.rings = []; this.trail = [];
    this.wind = this.lv >= 3 ? (Math.random() < 0.5 ? -1 : 1) * rand(30, 30 + this.lv * 16) : 0;
  },
  left() { return this.fort.cells.filter(isTarget).length; },
  // 爆炸半径：低级别大一些，补过弹药后更大
  radius() { return [92, 84, 76, 72, 68][this.lv - 1] + Math.min(2, this.refills) * 24; },

  // ---------- 手势 ----------
  down(x, y) {
    if (this.state !== 'aim') return;
    if (x < 370 && y > 200) { this.pull = { sx: x, sy: y, x: 0, y: 0, notch: 0 }; sfx.tap(); }
    else { sfx.tap(); say('按住小兵，往后拉！'); }
  },
  move(x, y) {
    const p = this.pull; if (!p) return;
    let dx = x - p.sx, dy = y - p.sy;
    const len = Math.hypot(dx, dy);
    if (len > MAXPULL) { dx *= MAXPULL / len; dy *= MAXPULL / len; }
    p.x = dx; p.y = dy;
    const notch = Math.floor(Math.min(len, MAXPULL) / 26);
    if (notch > p.notch) tone(180 + notch * 60, 0.06, 'triangle', 0.05);
    p.notch = notch;
  },
  up(x, y, cancelled) {
    if (!this.pull) return;
    if (!cancelled) this.move(x, y);
    const p = this.pull; this.pull = null;
    if (cancelled || this.state !== 'aim') return;
    if (Math.hypot(p.x, p.y) < MINPULL) { say('往后拉长一点！'); return; }
    if (p.x > -8) { sfx.wrong(); say('要往后面拉哦！'); return; }
    this.fire(-p.x * POW, -p.y * POW);
  },
  fire(vx, vy) {
    this.ammo--; this.throws++; this.thrown = true; this.state = 'fly';
    this.ball = { vx, vy, t: 0, x: AX, y: AY };
    this.trail = [];
    tone(320, 0.3, 'triangle', 0.09, 900);
  },

  explode(x, y) {
    const R = this.radius(), fort = this.fort;
    boom(); this.shake = 0.35;
    burst(x, y, ['#ffd23f', '#ff8c1a', '#e8322b', '#fff'], 34, 340);
    this.rings.push({ x, y, t: 0, R });
    const gone = new Set(), surrendered = [];
    fort.cells.forEach(k => {
      const cx = fort.x0 + (k.c + 0.5) * CELL, cy = GY - (k.r + 0.5) * CELL;
      const d = Math.hypot(cx - x, cy - y);
      if (isTarget(k)) { if (d < R * 1.25) surrendered.push(k); }
      else if (d < R) {
        gone.add(k);
        const a = Math.atan2(cy - y - 30, cx - x);
        this.debris.push({ ch: k.ch, x: cx, y: cy, vx: Math.cos(a) * rand(180, 420), vy: Math.sin(a) * rand(180, 420) - 140, a: 0, va: rand(-9, 9) });
      }
    });
    // 按列下落；气球兵脚下空了也算被震到
    const drop = k => fort.cells.filter(o => o.c === k.c && o.r < k.r && (gone.has(o) || surrendered.includes(o))).length;
    fort.cells.forEach(k => { if (isTarget(k) && !surrendered.includes(k) && drop(k) > 0) surrendered.push(k); });
    const moved = fort.cells.filter(k => !gone.has(k) && !surrendered.includes(k)).map(k => [k, drop(k)]);
    fort.cells = moved.map(([k, n]) => { k.r -= n; k.dy -= n * CELL; return k; });
    surrendered.forEach((k, i) => this.flyers.push({ flag: k.ch === 'F', x: fort.x0 + (k.c + 0.5) * CELL, y: GY - k.r * CELL, t: -i * 0.25, ph: rand(0, 6) }));
    this.state = 'boom';
    later(1.25, () => this.after(surrendered.length));
  },
  after(got) {
    const n = this.left();
    if (n === 0) {
      this.state = 'clear';
      this.cheer();
      const last = this.stage === STAGES - 1;
      say(last ? '全部堡垒都攻下啦！' : '敌人都投降啦！', {
        then: () => later(0.8, () => {
          if (last) {
            const stars = this.throws <= 9 ? 3 : this.throws <= 15 ? 2 : 1;
            done({ title: '投弹训练完成！', stars });
          } else {
            this.stage++; this.startStage();
            say(this.wind ? '下一座！看看风往哪吹！' : '下一座堡垒！瞄准啦！');
          }
        }),
      });
      return;
    }
    if (this.ammo <= 0) {
      this.ammo = REFILL; this.refills++;
      sfx.win();
      say('送来三颗大手榴弹！');
    } else if (got) say(TWO(got) + '个投降！还有' + TWO(n) + '个！');
    else say(['差一点，再来！', '再试一次！', '瞄准气球兵！'][randi(0, 2)]);
    this.state = 'aim';
  },
  cheer() {
    sfx.win();
    for (let i = 0; i < 5; i++) later(i * 0.3, () => {
      const x = rand(360, 880), y = rand(110, 260);
      burst(x, y, [['#e8322b', '#ffd23f'], ['#3d7ad6', '#8fd3ff'], ['#4f9a3a', '#ffd23f'], ['#ff7aa8', '#fff']][i % 4], 26);
      starBurst(x, y); tone(500 + i * 90, 0.15, 'square', 0.04, 900);
    });
  },

  update(dt) {
    this.t += dt;
    this.shake = Math.max(0, this.shake - dt);
    const b = this.ball;
    if (b) {
      const end = b.t + dt;
      while (b.t < end && this.ball) {
        b.t = Math.min(end, b.t + STEP);
        [b.x, b.y] = flyPos(b.vx, b.vy, this.wind, b.t);
        if (hitAt(this.fort, b.x, b.y)) { this.ball = null; this.explode(b.x, b.y); }
        else if (b.x > W + 20) { this.ball = null; this.state = 'boom'; later(0.4, () => this.after(0)); }
      }
      if (this.ball && (!this.trail.length || b.t - this.trail[this.trail.length - 1].t > 0.07)) this.trail.push({ x: b.x, y: b.y, t: b.t });
    }
    this.fort.cells.forEach(k => {
      if (k.dy < 0) { k.vy += 1100 * dt; k.dy = Math.min(0, k.dy + k.vy * dt); if (k.dy === 0) { k.vy = 0; tone(110, 0.08, 'triangle', 0.05); } }
    });
    this.debris.forEach(d => { d.vy += 800 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.a += d.va * dt; });
    this.debris = this.debris.filter(d => d.y < H + 60);
    this.flyers.forEach(f => {
      const was = f.t; f.t += dt;
      if (was < 0.1 && f.t >= 0.1) tone(880, 0.18, 'square', 0.04, 1320);
      if (f.t > 0.9) f.y -= (40 + (f.t - 0.9) * 60) * dt;
    });
    this.flyers = this.flyers.filter(f => f.y > -70);
    this.rings.forEach(r => r.t += dt);
    this.rings = this.rings.filter(r => r.t < 0.45);
    if (this.state === 'aim' && !this.pull && idle() > 6) say('按住小兵，往后拉！');
  },

  // ---------- 画面 ----------
  drawEnemy(x, feet, sway, surrender) {
    // 头顶绑着小气球的玩具敌兵
    const bx = x + 13 + Math.sin(this.t * 2 + sway) * 3, by = feet - (surrender ? 82 : 56);
    ctx.strokeStyle = '#2b1d14'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x + 9, feet - 18); ctx.lineTo(bx, by + 10); ctx.stroke();
    ctx.fillStyle = surrender ? '#ffd23f' : '#b45ad0';
    ctx.beginPath(); ctx.ellipse(bx, by, surrender ? 17 : 10, surrender ? 20 : 12, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.fillRect(bx - 5, by - 7, 4, 4);
    drawSoldier('enemy', x, feet, 2.6, 0, -1);
    if (surrender) {
      const w = Math.sin(this.t * 14) * 4;
      ctx.fillStyle = '#6b4a2b'; ctx.fillRect(x - 24, feet - 62, 4, 44);
      ctx.fillStyle = '#fff'; ctx.fillRect(x - 52 + w, feet - 62, 30 - w, 20);
      ctx.strokeRect(x - 52 + w, feet - 62, 30 - w, 20);
    }
  },
  drawFort() {
    const { x0, cells } = this.fort;
    cells.forEach(k => {
      const x = x0 + k.c * CELL, y = GY - (k.r + 1) * CELL + k.dy;
      if (k.ch === 'E') this.drawEnemy(x + CELL / 2, y + CELL, k.bob, false);
      else if (k.ch === 'F') {
        ctx.fillStyle = '#2b1d14'; ctx.fillRect(x + 8, y - 8, 5, CELL + 8);
        ctx.fillStyle = '#7a7f8c';
        const w = Math.sin(this.t * 5 + k.bob) * 3;
        ctx.beginPath(); ctx.moveTo(x + 13, y - 6); ctx.lineTo(x + 46 + w, y + 6); ctx.lineTo(x + 13, y + 20); ctx.closePath(); ctx.fill();
        ctx.lineWidth = 3; ctx.strokeStyle = '#2b1d14'; ctx.stroke();
      } else ctx.drawImage(blockImage(k.ch), x, y);
    });
    // 目标发光：低级别让孩子知道炸哪里
    if (this.lv <= 2 && this.state === 'aim') cells.filter(isTarget).forEach(k => {
      const x = x0 + (k.c + 0.5) * CELL, y = GY - (k.r + 1) * CELL - 24 - Math.abs(Math.sin(this.t * 4 + k.bob)) * 8;
      ctx.fillStyle = '#ffd23f'; ctx.strokeStyle = '#2b1d14'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(x - 11, y - 12); ctx.lineTo(x + 11, y - 12); ctx.lineTo(x, y + 4); ctx.closePath(); ctx.fill(); ctx.stroke();
    });
  },
  drawSling() {
    const p = this.pull;
    const px = AX + (p ? p.x : 0), py = AY + (p ? p.y : 0);
    const fork = (x1, y1, x2, y2, w, col) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); };
    const post = (col, w) => { fork(AX + 14, GY, AX + 14, AY + 36, w, col); fork(AX + 14, AY + 40, AX - 16, AY - 8, w, col); fork(AX + 14, AY + 40, AX + 40, AY - 8, w, col); };
    fork(AX + 40, AY - 6, px, py, 7, '#7a2a1e');          // 后面的皮筋
    post('#2b1d14', 20); post('#8a5a2b', 13);
    // 小兵跟着皮兜往后仰
    drawSoldier('me', clamp(px - 46, 46, AX - 46), GY, 5, p ? 1 : 0, 1);
    fork(AX - 16, AY - 6, px, py, 7, '#c0442f');          // 前面的皮筋
    ctx.fillStyle = '#6b4a2b'; ctx.beginPath(); ctx.arc(px, py, 13, 0, Math.PI * 2); ctx.fill();
    if (this.state === 'aim') icon('gr.bomb', px + 3, py - 4, 44);
    ctx.lineCap = 'butt';
  },
  drawAim() {
    const p = this.pull;
    if (!p || Math.hypot(p.x, p.y) < MINPULL || p.x > -8) return;
    const vx = -p.x * POW, vy = -p.y * POW;
    const T = flightTime(this.fort, vx, vy, this.wind) || 2;
    const show = T * [1, 0.8, 0.62, 0.46, 0.34][this.lv - 1];
    for (let t = 0.05, i = 0; t <= show; t += 0.055, i++) {
      const [x, y] = flyPos(vx, vy, this.wind, t);
      if (x > W) break;
      const s = 10 - Math.min(4, i * 0.3);
      ctx.fillStyle = '#2b1d14'; ctx.fillRect(x - s / 2 - 2, y - s / 2 - 2, s + 4, s + 4);
      ctx.fillStyle = i % 2 ? '#fff' : '#ffd23f'; ctx.fillRect(x - s / 2, y - s / 2, s, s);
    }
    if (this.lv === 1) {   // 落点圈
      const [x, y] = flyPos(vx, vy, this.wind, T);
      ctx.strokeStyle = '#e8322b'; ctx.lineWidth = 5; ctx.setLineDash([10, 8]);
      ctx.beginPath(); ctx.arc(x, y, 26, this.t * 3, this.t * 3 + Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
    }
  },
  drawHud() {
    const panel = (x, w) => { ctx.fillStyle = '#f7e6b5'; rr(x, 12, w, 66, 18); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#2b1d14'; ctx.stroke(); };
    // 剩下的手榴弹
    panel(108, 232);
    for (let i = 0; i < AMMO; i++) icon('gr.bomb', 134 + i * 44, 45, 40, { alpha: i < this.ammo ? 1 : 0.18 });
    // 还没投降的目标
    const n = this.total, left = this.left();
    panel(352, n * 40 + 20);
    for (let i = 0; i < n; i++) {
      const x = 382 + i * 40;
      if (i < left) drawSoldier('enemy', x, 68, 2.6, 0, 1);
      else { ctx.fillStyle = '#2b1d14'; ctx.fillRect(x - 12, 26, 4, 40); ctx.fillStyle = '#fff'; ctx.fillRect(x - 8, 26, 22, 16); ctx.strokeStyle = '#2b1d14'; ctx.lineWidth = 2; ctx.strokeRect(x - 8, 26, 22, 16); }
    }
    // 第几座堡垒：攻下的插上红旗
    for (let i = 0; i < STAGES; i++) {
      const x = W - 134 + i * 46, taken = i < this.stage + (this.state === 'clear' ? 1 : 0);
      ctx.save(); ctx.globalAlpha = taken || i === this.stage ? 1 : 0.45;
      ctx.drawImage(blockImage('B'), x - 16, 92, 32, 24);
      ctx.fillStyle = '#2b1d14'; ctx.fillRect(x - 16, 85, 9, 9); ctx.fillRect(x - 4, 85, 9, 9); ctx.fillRect(x + 8, 85, 8, 9);
      if (taken) { ctx.fillRect(x - 1, 70, 3, 18); ctx.fillStyle = '#e8322b'; ctx.fillRect(x + 2, 70, 16, 10); }
      ctx.restore();
    }
    // 风向旗
    if (this.wind) {
      const x = 590, d = Math.sign(this.wind), strong = Math.abs(this.wind) / 110;
      panel(x - 10, 150);
      const fx = x + 66, len = 30 + strong * 26, w = Math.sin(this.t * 9) * 4;
      ctx.fillStyle = '#2b1d14'; ctx.fillRect(fx - 2, 20, 5, 52);
      ctx.fillStyle = '#e8322b'; ctx.beginPath(); ctx.moveTo(fx, 22); ctx.lineTo(fx + d * len, 32 + w); ctx.lineTo(fx, 44); ctx.closePath(); ctx.fill(); ctx.stroke();
      for (let i = 0; i < 3; i++) icon(d > 0 ? 'ui.right' : 'ui.left', x + 30 + i * 36, 61, 22, { alpha: i < Math.ceil(strong * 3) ? 1 : 0.2 });
    }
    drawStarCount();
  },
  draw() {
    ctx.save();
    if (this.shake > 0) ctx.translate(rand(-1, 1) * this.shake * 16, rand(-1, 1) * this.shake * 16);
    ctx.drawImage(back, 0, 0);
    const drift = this.t * (10 + this.wind * 0.3);
    const wrap = v => ((v % (W + 200)) + W + 200) % (W + 200) - 100;
    cloud(wrap(260 + drift), 140, 0.6); cloud(wrap(760 + drift), 105, 0.5);
    // 飞过的小鸟
    ctx.strokeStyle = '#2b1d14'; ctx.lineWidth = 3;
    for (let i = 0; i < 3; i++) {
      const x = wrap(this.t * 34 + i * 42), y = 190 + i * 13 + Math.sin(this.t * 2 + i) * 6, f = Math.sin(this.t * 8 + i) * 6;
      ctx.beginPath(); ctx.moveTo(x - 10, y - f); ctx.lineTo(x, y); ctx.lineTo(x + 10, y - f); ctx.stroke();
    }
    chinaFlag(56, 262, 54, this.t * 5); ctx.fillStyle = '#6b4a2b'; ctx.fillRect(52, 260, 5, GY - 260);
    this.drawFort();
    this.debris.forEach(d => { ctx.save(); ctx.translate(d.x, d.y); ctx.rotate(d.a); ctx.drawImage(blockImage(d.ch), -CELL / 2, -CELL / 2); ctx.restore(); });
    this.drawSling();
    this.rings.forEach(r => {
      const q = r.t / 0.45;
      ctx.globalAlpha = 1 - q;
      [['#e8322b', 1], ['#ff8c1a', 0.74], ['#ffd23f', 0.5], ['#fff', 0.26]].forEach(([c, k]) => {
        const s = r.R * k * (0.5 + q * 0.7);
        ctx.fillStyle = c; ctx.fillRect(r.x - s, r.y - s * 0.55, s * 2, s * 1.1); ctx.fillRect(r.x - s * 0.55, r.y - s, s * 1.1, s * 2);
      });
      ctx.globalAlpha = 1;
    });
    this.flyers.forEach(f => {
      const x = f.x + (f.t > 0.9 ? Math.sin(f.t * 3 + f.ph) * 14 : 0);
      if (f.flag) { ctx.fillStyle = '#2b1d14'; ctx.fillRect(x - 2, f.y - 46, 5, 46); ctx.fillStyle = '#fff'; ctx.fillRect(x + 3, f.y - 46, 30, 20); ctx.lineWidth = 2; ctx.strokeStyle = '#2b1d14'; ctx.strokeRect(x + 3, f.y - 46, 30, 20); }
      else this.drawEnemy(x, f.y, f.ph, f.t >= 0);
    });
    ctx.restore();
    this.drawHud();
    // 弹道和飞行中的手榴弹画在面板上面，飞得高也看得见
    this.drawAim();
    this.trail.forEach(p => { ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.fillRect(p.x - 3, p.y - 3, 6, 6); });
    if (this.ball) icon('gr.bomb', this.ball.x, this.ball.y, 40, { rot: this.ball.t * 9 });
    // 手指示范：还没投过，或停了一会儿
    if (this.state === 'aim' && !this.pull && (!this.thrown || idle() > 3)) {
      const q = Math.min(1, (this.t % 1.8) / 1.2);
      icon('ui.hand', AX + 14 - q * 90, AY + 20 + q * 50, 54);
    }
  },

  sig() { return this.plan.map(p => p.fort.id + (p.mirror ? '<' : '>') + p.bg.id).join(); },
  // 给自动试玩：找一条能打到第一个目标附近的弹道
  auto() {
    if (this.state !== 'aim' || this.pull || this.fort.cells.some(k => k.dy < 0)) return null;
    const k = this.fort.cells.find(isTarget); if (!k) return null;
    const tx = this.fort.x0 + (k.c + 0.5) * CELL, ty = GY - (k.r + 0.5) * CELL;
    let best = null;
    for (let T = 0.6; T <= 1.8; T += 0.05) {
      const vx = (tx - AX - this.wind * T * T / 2) / T, vy = (ty - AY - G * T * T / 2) / T;
      const px = -vx / POW, py = -vy / POW;
      if (Math.hypot(px, py) > MAXPULL || Math.hypot(px, py) < MINPULL) continue;
      const hit = flightTime(this.fort, vx, vy, this.wind);
      if (hit === null) continue;
      const [x, y] = flyPos(vx, vy, this.wind, hit), miss = Math.hypot(x - tx, y - ty);
      if (!best || miss < best.miss) best = { miss, path: [[AX, AY], [AX + px, AY + py]] };
    }
    return best ? { path: best.path, time: 0.3 } : { path: [[AX, AY], [AX - 90, AY + 90]], time: 0.3 };
  },
});
})();
