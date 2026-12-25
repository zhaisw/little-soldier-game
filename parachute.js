'use strict';
// 伞降训练：机舱里选伞、跳出 → 自由落体收星星 → 看高度数字开伞 → 控制降落伞落到靶心。
// 单独训练，也是作战任务的一段（opts.inMission，时间减半左右）。
(() => {
defActivity({ id: 'parachute', name: '伞降训练', icon: 'act.parachute', zone: 'field', order: 6, roof: '#3d7ad6' });

// ---------- 图标 ----------
// 四种伞：半圆伞面按函数上色
function dome(name, paint) {
  const w = 26, h = 12, rows = [];
  for (let y = 0; y < h; y++) {
    let r = '';
    for (let x = 0; x < w; x++) {
      const dx = (x + 0.5 - w / 2) / (w / 2), dy = (h - y - 0.5) / h;
      const inDome = dx * dx + dy * dy <= 1.02;
      const scallop = y === h - 1 && (x % 6 === 2 || x % 6 === 3);   // 下沿的波浪
      r += inDome && !scallop ? paint(x, y, dx) : '.';
    }
    rows.push(r);
  }
  defIcon(name, rows);
}
const CHUTES = ['para.stripe', 'para.stars', 'para.rainbow', 'para.ladybug'];
dome('para.stripe', x => Math.floor((x + 2) / 5) % 2 ? 'W' : 'R');
dome('para.stars', (x, y) => {
  const d = (cx, cy) => Math.abs(x - cx) + Math.abs(y - cy) <= 1;
  return d(7, 5) || d(13, 2) || d(18, 6) || d(12, 8) ? 'Y' : 'B';
});
dome('para.rainbow', (x, y, dx) => {
  const d = Math.sqrt(dx * dx + ((12 - y - 0.5) / 12) ** 2);
  return d > 0.84 ? 'R' : d > 0.68 ? 'O' : d > 0.52 ? 'Y' : d > 0.36 ? 'L' : d > 0.2 ? 'b' : 'P';
});
dome('para.ladybug', (x, y) => [[6, 6], [12, 3], [19, 5], [10, 9], [17, 9]].some(([a, b]) => Math.abs(x - a) <= 1 && Math.abs(y - b) <= 1) ? 'K' : 'R');

// 张开手脚的小兵
defIcon('para.diver', [
  '.......GGGG.......',
  '......GGRRGG......',
  '.SS..GGRRRRGG..SS.',
  '.SUU..SSSSSS..UUS.',
  '..UUU.SKSSKS.UUU..',
  '...UUUSSMMSSUUU...',
  '....UUUUUUUUUU....',
  '......UBBBBU......',
  '......BBYYBB......',
  '......UUUUUU......',
  '.....PPP..PPP.....',
  '....PPP....PPP....',
  '...PPP......PPP...',
  '..TTT........TTT..',
], { P: '#4c7530' });
defIcon('para.bird1', [
  '..bb........',
  '..bbb.......',
  '...bbbBBB...',
  'B...BBBBBKW.',
  'BBBBBBBBBBOO',
  '..BBCCCCBB..',
  '....CCCC....',
  '.....O.O....',
]);
defIcon('para.bird2', [
  '............',
  '............',
  '......BBB...',
  'B...BBBBBKW.',
  'BBBBBbbBBBOO',
  '..BbbbCCBB..',
  '...bbCCC....',
  '.....O.O....',
]);
defIcon('para.goose1', [
  '....WW........',
  '....WWW.......',
  '.....WWW...WW.',
  '......WWW..WKO',
  'W..WWWWWWWWW..',
  '.WWWWWWWWWW...',
  '...wwwwwww....',
]);
defIcon('para.goose2', [
  '..............',
  '...........WW.',
  '...........WKO',
  'W..WWWWWWWWW..',
  '.WWWWWWWWWW...',
  '...wwWWWww....',
  '......WWW.....',
]);
defIcon('para.bearballoon', [
  '.....RRYYRR.....',
  '...RRRYYYYRRR...',
  '..RRRRYYYYRRRR..',
  '.RRRRYYYYYYRRRR.',
  '.RRRRYYYYYYRRRR.',
  '.RRRRYYYYYYRRRR.',
  '..RRRRYYYYRRRR..',
  '...RRRYYYYRRR...',
  '....RRRYYRRR....',
  '.....t.TT.t.....',
  '.....tTTTTTT....',
  '......TKTTKTTT..',
  '......TTCCTT.T..',
  '.....HHHHHHHH...',
  '.....HtHtHtHH...',
  '......HHHHHH....',
]);

// ---------- 数字 ----------
const zh = n => n <= 10 ? NUM_ZH[n] : n < 20 ? '十' + NUM_ZH[n - 10] : '二十';
// 每级的高度读数：from 开始往下数，open 是开伞的数字
function altitude(lv) {
  if (lv <= 2) return { from: lv === 1 ? 5 : 9, open: 0, step: 1.3, ask: '听口令，数到零就开伞', sign: '' };
  if (lv === 3) { const open = randi(4, 8); return { from: 20, open, step: 0.9, ask: '数字到' + zh(open) + '，就开伞', sign: String(open) }; }
  if (lv === 4) { const a = randi(1, 4), b = randi(1, 4); return { from: 10, open: a + b, step: 1.3, ask: '到' + zh(a) + '加' + zh(b) + '，就开伞', sign: a + '+' + b }; }
  const a = randi(11, 18), b = randi(3, 8);
  return { from: 20, open: a - b, step: 1.1, ask: '到' + zh(a) + '减' + zh(b) + '，就开伞', sign: a + '−' + b };
}

// ---------- 场地和趣事 ----------
const LANDS = [
  { id: 'grass', name: '草地', sky: ['#8fd3ff', '#d8f1ff'] },
  { id: 'deck', name: '甲板', sky: ['#7ec4f5', '#ffe9c2'] },
  { id: 'snow', name: '雪地', sky: ['#a9c9ee', '#eef6ff'] },
  { id: 'farm', name: '农场', sky: ['#ffc58a', '#fff0cf'] },
];
const EVENTS = [
  { id: 'cloud', line: '钻进云朵里啦！', dur: 3.5 },
  { id: 'birds', line: '小鸟停在伞上啦！', dur: 9, only: 'canopy' },
  { id: 'rainbow', line: '快看，彩虹！', dur: 7 },
  { id: 'bear', line: '小熊在跟你招手！', dur: 8 },
  { id: 'geese', line: '大雁排成人字啦！', dur: 8 },
  { id: 'fireworks', line: '放烟花啦！', dur: 5 },
  { id: 'rain', line: '下小雨啦！', dur: 6 },
];

const LIGHT = { x: 700, y: 170, w: 180, h: 180 };               // 机舱里的绿灯
const PICK = i => ({ x: 170 + i * 122, y: 130, w: 108, h: 108 }); // 选伞
const OPEN = { x: 680, y: 260, w: 230, h: 170 };                // 开伞按钮
const GROUND = 436, LAND_R = [110, 100, 85, 72, 60];

function layer(h, paint) {
  const c = document.createElement('canvas'); c.width = W; c.height = h;
  paint(c.getContext('2d'));
  return c;
}
function puff(g, x, y, s, color) {
  g.fillStyle = color;
  [[-2, 0, 5, 2], [-1, -1, 3, 1], [0, -2, 2, 1], [-3, 1, 7, 1]].forEach(([a, b, w, h]) => g.fillRect(x + a * s, y + b * s, w * s, h * s));
}
// 降落场地：上面 90px 是远景，下面是地面（y=90 处是地平线）
function paintLand(id) {
  return layer(200, g => {
    const box = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
    const speck = (c, n, y0, y1, s) => { g.fillStyle = c; for (let i = 0; i < n; i++) g.fillRect(randi(0, W), randi(y0, y1), s, s); };
    const ridge = (c, base, amp, k) => { for (let x = 0; x < W; x += 16) box(c, x, Math.round((base - Math.abs(Math.sin(x / k)) * amp) / 4) * 4, 16, 100); };
    if (id === 'grass') {
      ridge('#8fc46a', 70, 34, 150); ridge('#6faf52', 86, 18, 70);
      box('#7cbf4a', 0, 90, W, 110); speck('#94d45e', 260, 92, 190, 6); speck('#ffffff', 30, 100, 190, 5); speck('#ffd23f', 30, 100, 190, 5);
    } else if (id === 'deck') {
      box('#3d8fd6', 0, 50, W, 150); speck('#8fd3ff', 90, 54, 86, 14);
      box('#8f98a3', 0, 90, W, 110); box('#4a4f5a', 0, 90, W, 8);
      for (let x = 0; x < W; x += 80) box('#7d8691', x, 98, 4, 102);
      for (let x = 30; x < W; x += 70) box('#ffd23f', x, 180, 40, 8);
      box('#4a4f5a', 40, 30, 80, 60); box('#d3d8dc', 60, 6, 30, 30); box('#e8322b', 74, 0, 4, 12);
    } else if (id === 'snow') {
      ridge('#b9cbe6', 74, 56, 110);
      for (let x = 0; x < W; x += 16) { const y = 74 - Math.abs(Math.sin(x / 110)) * 56; if (y < 44) box('#ffffff', x, Math.round(y / 4) * 4, 16, 12); }
      box('#eef6ff', 0, 90, W, 110); speck('#cfdcf0', 200, 96, 190, 8);
      [60, 150, 830, 900].forEach(x => { for (let i = 0; i < 4; i++) box('#2f6b22', x - 8 - i * 7, 46 + i * 12, 16 + i * 14, 12); box('#6b4a2b', x - 5, 94, 10, 14); box('#ffffff', x - 8, 46, 16, 5); });
    } else {
      ridge('#c9b45a', 76, 20, 130);
      box('#d9b77a', 0, 90, W, 110); for (let y = 108; y < 200; y += 22) box('#8a5a2b', 0, y, W, 6);
      speck('#4f9a3a', 200, 96, 190, 8);
      box('#b5462f', 70, 40, 110, 60); box('#7a2f20', 60, 26, 130, 18); box('#f7e6b5', 108, 62, 32, 38);
      for (let x = 780; x < 950; x += 30) box('#8a5a2b', x, 66, 8, 34); box('#8a5a2b', 780, 74, 160, 6);
    }
  });
}

defScene('parachute', {
  enter(opts) {
    this.inMission = !!opts.inMission;
    this.lv = level();
    this.alt = altitude(this.lv);
    this.land = pickFresh('parachute.land', LANDS);
    // 第一件趣事在自由落体时，其余在伞下；小鸟只能停在打开的伞上
    const ev = pickFresh('parachute.events', EVENTS, this.inMission ? 2 : 3);
    ev.sort((a, b) => (a.only ? 1 : 0) - (b.only ? 1 : 0));
    this.plan = {
      fall: [{ at: this.inMission ? 2 : 6, e: ev[0] }],
      canopy: ev.slice(1).map((e, i) => ({ at: (this.inMission ? 2 : 3) + i * 11, e })),
    };
    this.eventIds = ev.map(e => e.id);
    this.fallTime = this.inMission ? 9 : 20;
    this.canopyTime = this.inMission ? 12 : 24;
    this.chute = pickFresh('parachute.chute', CHUTES);
    this.windDir = Math.random() < 0.5 ? -1 : 1;
    this.wind = this.lv >= 3 ? [14, 18, 24][this.lv - 3] * this.windDir : 0;
    this.targetX = Math.random() < 0.5 ? randi(130, 330) : randi(630, 830);

    this.sprites = {
      far: layer(H, g => { for (let i = 0; i < 9; i++) puff(g, randi(40, 920), 30 + i * 58, randi(8, 13), 'rgba(255,255,255,0.55)'); }),
      mid: layer(H, g => { for (let i = 0; i < 4; i++) puff(g, i % 2 ? randi(40, 240) : randi(720, 920), 60 + i * 130, randi(18, 24), '#ffffff'); }),
      fog: layer(H, g => { for (let i = 0; i < 46; i++) puff(g, (i % 8) * 130 + randi(-30, 30), Math.floor(i / 8) * 100 + randi(0, 50), randi(26, 40), i % 3 ? '#ffffff' : '#e6f0fa'); }),
      land: paintLand(this.land.id),
    };

    this.t = 0; this.pt = 0; this.x = W / 2; this.tx = W / 2; this.y = 210;
    this.stars = []; this.got = 0; this.shown = 0; this.spawn = 0.5; this.mistakes = 0; this.opened = false;
    this.event = null; this.ready = false; this.phase = 'plane';
    this.engine = sfxLoop('heli'); this.engine.set(0.25);
    this.air = null;
    say('选一把伞，点绿灯跳出去！', { then: () => { this.ready = true; } });
    later(5, () => { this.ready = true; });
  },

  toPhase(p) { this.phase = p; this.pt = 0; },

  jump() {
    this.toPhase('fall');
    this.engine.stop(); this.air = sfxLoop('wind'); this.air.set(0.9);
    sfx.jump(); burst(W / 2, 250, ['#fff', '#8fd3ff'], 20);
    this.x = this.tx = W / 2; this.y = 200;
    say('拖一拖，去接星星！');
  },

  startCount() {
    this.toPhase('count');
    this.stars = []; this.num = this.alt.from; this.tick = 0; this.wait = 0; this.ready = false;
    say(this.alt.ask, { then: () => { this.ready = true; this.tick = this.alt.step; } });
  },

  openChute() {
    this.opened = true; this.toPhase('canopy');
    this.air.set(0.25);
    sfx.pop(); tone(180, 0.4, 'triangle', 0.09, 90);
    burst(this.x, this.y - 130, ['#fff', '#ffd23f'], 26);
    say('拖一拖，飞到靶子上！');
  },

  touchdown() {
    this.toPhase('land'); this.event = null;
    this.air.stop();
    const d = Math.abs(this.x - this.targetX), r = LAND_R[this.lv - 1];
    this.hit = d <= r;
    tone(130, 0.2, 'triangle', 0.1, 60);
    burst(this.x, GROUND, this.land.id === 'snow' ? ['#fff', '#cfdcf0'] : ['#d9b77a', '#fff'], 16, 170);
    if (this.hit) { starBurst(this.x, GROUND - 90); sfx.win(); say('正好落到靶心，太棒啦！'); }
    else say('安全着陆！下次对准靶子。');
    const enough = this.got >= (this.inMission ? 2 : 6);
    const score = (this.hit ? 1 : 0) + (enough ? 1 : 0) + (this.mistakes <= 1 ? 1 : 0);
    const stars = Math.max(1, score);
    later(3, () => done({ title: '伞降成功！', stars, mistakes: this.mistakes }));
  },

  startEvent(e) {
    this.event = { id: e.id, t: 0, dur: e.dur, poked: 0, boom: 0 };
    say(e.line, { queue: true });
    if (e.id === 'geese') [0, 0.35, 0.9].forEach(d => tone(420, 0.18, 'sawtooth', 0.04, 300, d));
    if (e.id === 'birds') [0, 0.15, 0.3].forEach(d => tone(1500, 0.08, 'square', 0.03, 2100, d));
  },

  update(dt) {
    this.t += dt; this.pt += dt;
    const p = this.phase;
    // 左右移动：伞下慢一些
    if (p === 'fall' || p === 'count' || p === 'canopy') {
      if (p === 'canopy') { this.x += this.wind * dt; this.tx += this.wind * dt; }
      this.tx = clamp(this.tx, 90, W - 90);
      const sp = (p === 'canopy' ? 190 : 420) * dt;
      this.lean = clamp((this.tx - this.x) / 120, -1, 1);
      this.x = clamp(this.x + clamp(this.tx - this.x, -sp, sp), 90, W - 90);
    }
    if (this.event) {
      const e = this.event; e.t += dt;
      if (e.id === 'fireworks') {
        e.boom -= dt;
        if (e.boom <= 0) {
          e.boom = 0.7;
          const x = Math.random() < 0.5 ? randi(130, 300) : randi(660, 830), y = randi(120, 260);
          burst(x, y, [['#e8322b', '#ffd23f'], ['#3d7ad6', '#8fd3ff'], ['#9a4fd6', '#ff7aa8'], ['#8fd05a', '#fff']][randi(0, 3)], 30, 220);
          tone(200, 0.25, 'triangle', 0.07, 80);
        }
      }
      if (e.t >= e.dur) this.event = null;
    }
    const plan = this.plan[p];
    if (plan) plan.forEach(s => { if (!s.done && this.pt >= s.at) { s.done = true; this.startEvent(s.e); } });

    if (p === 'plane') {
      if (idle() > 6) say('点绿灯，跳出去！');
    } else if (p === 'fall') {
      this.spawn -= dt;
      if (this.spawn <= 0 && this.pt < this.fallTime - 2) {
        this.spawn = this.lv <= 2 ? 1.1 : 0.9;
        const near = this.lv === 1 ? 180 : 420;
        this.stars.push({ x: clamp(this.x + rand(-near, near), 100, W - 100), y: H + 30 });
      }
      this.stars.forEach(s => {
        s.y -= (this.lv <= 1 ? 170 : 170 + this.lv * 20) * dt;
        if (!s.got && Math.hypot(s.x - this.x, s.y - this.y) < (this.lv === 1 ? 80 : 62)) {
          s.got = true; this.got++; tone(880 + Math.min(this.got, 12) * 60, 0.12, 'square', 0.05);
          burst(s.x, s.y, ['#ffd23f', '#fff'], 10, 160);
        }
      });
      this.stars = this.stars.filter(s => !s.got && s.y > -40);
      if (idle() > 6) say('拖一拖，接星星！');
      if (this.pt >= this.fallTime) this.startCount();
    } else if (p === 'count') {
      if (!this.ready) return;
      if (this.num > this.alt.open) {
        this.tick -= dt;
        if (this.tick <= 0) {
          this.num--; this.tick = this.alt.step; sfx.beep();
          if (this.lv <= 2 && this.num >= 1 && this.num <= 3) say(zh(this.num));
          if (this.lv <= 2 && this.num === 0) say('开伞！');
        }
      } else {
        const before = this.wait; this.wait += dt;
        // 高级别先让孩子自己认数字，过一会儿才提示
        if (before < 5 && this.wait >= 5) say('就是现在，开伞！');
        if (this.wait > 8 && idle() > 6) say('点大按钮，开伞！');
        if (this.wait > 16) this.openChute();
      }
    } else if (p === 'canopy') {
      const k = Math.min(1, this.pt / this.canopyTime);
      this.y = 250 + (GROUND - 250) * k;
      if (idle() > 6) say('拖一拖，飞向靶子！');
      if (k >= 1) this.touchdown();
    }
  },

  // ---------- 画面 ----------
  draw() {
    if (this.phase === 'plane') { this.drawPlane(); return; }
    const p = this.phase, land = this.land;
    sky(land.sky[0], land.sky[1]);
    const falling = p === 'fall' || p === 'count';
    const scroll = (img, speed) => {
      const off = (this.t * speed) % H;
      ctx.drawImage(img, 0, -off); ctx.drawImage(img, 0, H - off);
    };
    const e = this.event;
    if (e && e.id === 'rainbow') this.drawRainbow(e);
    scroll(this.sprites.far, falling ? 90 : p === 'land' ? 0 : 20);
    // 伞下的大云放在靶子和趣事后面，免得挡住
    if (p === 'canopy') scroll(this.sprites.mid, 45);

    // 地面：快落地时升上来
    const k = p === 'canopy' ? clamp((this.pt / this.canopyTime - 0.4) / 0.6, 0, 1) : p === 'land' ? 1 : 0;
    const top = H + 10 - (H + 10 - (GROUND - 100)) * k;
    if (k > 0) { ctx.drawImage(this.sprites.land, 0, Math.round(top)); this.drawTarget(top + 110); }
    else if (p === 'canopy') {
      const b = Math.sin(this.t * 5) * 8;
      this.drawTarget(440 + b, 0.6);
      icon('ui.right', this.targetX, 390 + b, 56, { rot: Math.PI / 2 });
    }

    if (e) this.drawEvent(e);
    this.stars.forEach(s => icon('ui.star', s.x, s.y, 54, { rot: Math.sin(this.t * 4 + s.x) * 0.2 }));

    if (falling) {
      // 风线
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      for (let i = 0; i < 14; i++) {
        const x = (i * 197) % W, y = H - ((this.t * (600 + (i % 4) * 90) + i * 131) % (H + 60));
        ctx.fillRect(x, y, 4, 34);
      }
      icon('para.diver', this.x, this.y + Math.sin(this.t * 9) * 4, 130, { rot: (this.lean || 0) * 0.3 });
    } else if (p === 'canopy') {
      this.drawChute(this.x, this.y, Math.sin(this.t * 2) * 0.05 + (this.lean || 0) * 0.12, 1);
    } else {
      const fold = Math.min(1, this.pt / 0.8), side = this.x > W / 2 ? -1 : 1;
      icon(this.chute, this.x + side * (40 + fold * 90), GROUND - 100 + fold * 88, 190 - fold * 70, { rot: side * fold * 0.5 });
      const hop = this.hit ? Math.abs(Math.sin(this.pt * 6)) * 26 : 0;
      drawSoldier('me', this.x, GROUND - hop, 5, this.pt * 4, 1);
    }

    if (e && e.id === 'cloud') {
      ctx.globalAlpha = clamp(Math.sin(Math.PI * e.t / e.dur) * 1.5, 0, 0.93);
      ctx.drawImage(this.sprites.fog, 0, 0);
      ctx.globalAlpha = 1;
    }
    if (falling) scroll(this.sprites.mid, 330);
    if (p === 'fall') this.drawScore();
    if (p === 'count') this.drawGauge();
  },

  drawPlane() {
    ctx.fillStyle = '#5b6b4a'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#4a5a3c'; for (let x = 0; x < W; x += 120) ctx.fillRect(x, 0, 14, 440);
    ctx.fillStyle = '#6d7d5a'; ctx.fillRect(0, 70, W, 10); ctx.fillRect(0, 260, W, 10);
    // 舷窗
    [180, 330, 480].forEach((x, i) => {
      ctx.fillStyle = '#2b1d14'; rr(x - 46, 270, 92, 92, 26); ctx.fill();
      ctx.save(); rr(x - 40, 276, 80, 80, 22); ctx.clip();
      ctx.fillStyle = '#8fd3ff'; ctx.fillRect(x - 40, 276, 80, 80);
      cloud(x + 90 - ((this.t * 40 + i * 70) % 220), 320, 0.4);
      ctx.restore();
    });
    // 地板和战友
    ctx.fillStyle = '#7d8691'; ctx.fillRect(0, 440, W, 100);
    ctx.fillStyle = '#4a4f5a'; for (let x = 0; x < W; x += 64) ctx.fillRect(x, 440, 6, 100);
    ctx.fillStyle = '#8a5a2b'; ctx.fillRect(60, 410, 480, 16);
    [130, 280, 430].forEach((x, i) => drawSoldier('mate', x, 440 + Math.sin(this.t * 8 + i) * 2, 5, 0, 1));
    // 舱门
    ctx.fillStyle = '#2b1d14'; ctx.fillRect(560, 100, 130, 345);
    ctx.fillStyle = '#8fd3ff'; ctx.fillRect(570, 110, 110, 330);
    ctx.save(); ctx.beginPath(); ctx.rect(570, 110, 110, 330); ctx.clip();
    cloud(720 - (this.t * 90 % 260), 200, 0.6); cloud(760 - ((this.t * 60 + 130) % 300), 370, 0.5);
    ctx.restore();
    drawSoldier('me', 625, 440 + Math.sin(this.t * 3) * 3, 6, 0, 1);
    // 绿灯
    const cx = LIGHT.x + 90, cy = LIGHT.y + 90, on = this.ready;
    const pulse = on ? 1 + Math.sin(this.t * 6) * 0.06 : 1;
    if (on) { ctx.fillStyle = 'rgba(143,208,90,0.35)'; ctx.beginPath(); ctx.arc(cx, cy, 108 * pulse, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#2b1d14'; ctx.beginPath(); ctx.arc(cx, cy, 86, 0, 7); ctx.fill();
    ctx.fillStyle = on ? '#4fd64a' : '#a81f1a'; ctx.beginPath(); ctx.arc(cx, cy, 72 * pulse, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.fillRect(cx - 36, cy - 44, 24, 12);
    if (on) icon('para.diver', cx, cy + 4, 96);
    // 选伞
    CHUTES.forEach((c, i) => {
      const b = PICK(i), sel = c === this.chute;
      ctx.fillStyle = sel ? '#ffd23f' : '#f7e6b5'; rr(b.x, b.y, b.w, b.h, 18); ctx.fill();
      ctx.lineWidth = sel ? 7 : 4; ctx.strokeStyle = '#2b1d14'; ctx.stroke();
      icon(c, b.x + b.w / 2, b.y + b.h / 2, sel ? 96 : 84);
    });
  },

  drawChute(x, y, rot, s) {
    // (x, y) 是脚底
    ctx.save(); ctx.translate(x, y - 40); ctx.rotate(rot); ctx.scale(s, s);
    ctx.strokeStyle = '#2b1d14'; ctx.lineWidth = 2;
    [-92, -46, 46, 92].forEach(dx => { ctx.beginPath(); ctx.moveTo(dx, -102); ctx.lineTo(dx > 0 ? 16 : -16, 0); ctx.stroke(); });
    icon(this.chute, 0, -140, 210);
    ctx.restore();
    drawSoldier('me', x, y, 4, 0, 1);
  },

  drawTarget(y, alpha = 1) {
    const r = LAND_R[this.lv - 1], x = this.targetX;
    ctx.save(); ctx.globalAlpha = alpha;
    if (this.lv === 1) {
      ctx.fillStyle = `rgba(255,210,63,${0.35 + Math.sin(this.t * 6) * 0.2})`;
      ctx.beginPath(); ctx.ellipse(x, y, r + 22, 32, 0, 0, 7); ctx.fill();
    }
    [[1, '#e8322b'], [0.68, '#ffffff'], [0.36, '#e8322b']].forEach(([k, c]) => {
      ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, r * k, 24 * k, 0, 0, 7); ctx.fill();
    });
    starShape(x, y, 9, '#ffd23f', null);
    ctx.fillStyle = '#6b4a2b'; ctx.fillRect(x + r + 4, y - 66, 6, 70);
    ctx.fillStyle = '#e8322b'; ctx.fillRect(x + r + 10, y - 66, 34 + Math.sin(this.t * 7) * 5, 22);
    ctx.restore();
  },

  drawRainbow(e) {
    ctx.save();
    ctx.globalAlpha = clamp(Math.min(e.t, e.dur - e.t), 0, 1) * 0.85;
    ctx.lineWidth = 22;
    ['#e8322b', '#ff8c1a', '#ffd23f', '#8fd05a', '#8fd3ff', '#3d7ad6', '#9a4fd6'].forEach((c, i) => {
      ctx.strokeStyle = c; ctx.beginPath(); ctx.arc(W / 2, 560, 470 - i * 21, Math.PI, Math.PI * 2); ctx.stroke();
    });
    ctx.restore();
  },

  // 趣事里会动的东西在哪儿（画和点都用它）
  eventSpot(e) {
    const k = e.t / e.dur;
    if (e.id === 'bear') return { x: this.x < W / 2 ? 790 : 180, y: 420 - k * 250 };
    if (e.id === 'geese') return { x: W + 80 - k * (W + 400), y: 150 };
    return null;
  },

  drawEvent(e) {
    const flap = Math.floor(this.t * 6) % 2 + 1;
    if (e.id === 'bear') {
      const s = this.eventSpot(e);
      icon('para.bearballoon', s.x + Math.sin(this.t) * 14, s.y, 170, { rot: Math.sin(this.t * 7) * (e.poked ? 0.18 : 0.05) });
    } else if (e.id === 'geese') {
      const s = this.eventSpot(e);
      [[0, 0], [70, -38], [70, 38], [140, -76], [140, 76]].forEach(([dx, dy], i) =>
        icon('para.goose' + ((flap + i) % 2 + 1), s.x + dx, s.y + dy + Math.sin(this.t * 3 + i) * 6, 68, { flip: true }));
    } else if (e.id === 'birds') {
      // 飞过来、停在伞上、再飞走
      const inK = clamp(e.t / 1.5, 0, 1), out = clamp((e.t - e.dur + 1.5) / 1.5, 0, 1);
      [-70, 0, 70].forEach((dx, i) => {
        const side = i === 1 ? 1 : Math.sign(dx);
        const px = this.x + dx, py = this.y - (dx ? 228 : 246);
        const x = px + side * ((1 - inK) * 420 + out * 420), y = py - (1 - inK) * 60 - out * 140 - (e.poked ? Math.abs(Math.sin(this.t * 10 + i)) * 16 : 0);
        const sitting = inK === 1 && out === 0;
        icon('para.bird' + (sitting ? 1 : flap), x, y, 56, { flip: out ? side < 0 : side > 0 });
      });
    } else if (e.id === 'rain') {
      ctx.fillStyle = `rgba(40,60,110,${0.22 * clamp(Math.min(e.t, e.dur - e.t), 0, 1)})`; ctx.fillRect(0, 0, W, H);
      cloud(200 + e.t * 20, 40, 1.3); cloud(620 - e.t * 15, 20, 1.5);
      ctx.fillStyle = '#8fd3ff';
      for (let i = 0; i < 60; i++) ctx.fillRect((i * 167 + e.t * 40) % W, (i * 89 + this.t * 420) % H, 4, 16);
    }
  },

  drawScore() {
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; rr(W - 170, 14, 150, 66, 33); ctx.fill();
    icon('ui.star', W - 135, 47, 46);
    text(String(this.got), W - 70, 49, 36);
  },

  drawGauge() {
    const at = this.num <= this.alt.open;
    // 高度表
    ctx.fillStyle = '#2b1d14'; ctx.beginPath(); ctx.arc(200, 230, 108, 0, 7); ctx.fill();
    ctx.fillStyle = '#f7e6b5'; ctx.beginPath(); ctx.arc(200, 230, 96, 0, 7); ctx.fill();
    text(String(this.num), 200, 236, 110, at && this.lv <= 2 ? '#e8322b' : '#3d7ad6');
    icon('act.parachute', 200, 98, 60);
    if (this.alt.sign) {
      ctx.fillStyle = '#ffd23f'; rr(100, 356, 200, 74, 18); ctx.fill();
      ctx.lineWidth = 4; ctx.strokeStyle = '#2b1d14'; ctx.stroke();
      icon('act.parachute', 130, 393, 44);
      text(this.alt.sign, 228, 395, 48, '#e8322b', 'center', null);
    }
    // 开伞按钮：低级别到点就闪，高级别过几秒才闪
    const glow = at && (this.lv <= 2 || this.wait > 5);
    const s = glow ? Math.sin(this.t * 10) * 7 : 0;
    ctx.fillStyle = glow ? '#ffd23f' : 'rgba(0,0,0,0.25)'; rr(OPEN.x - 8 - s, OPEN.y - 8 - s, OPEN.w + 16 + s * 2, OPEN.h + 16 + s * 2, 34); ctx.fill();
    ctx.fillStyle = this.lv <= 2 && !at ? '#8f98a3' : '#e8322b'; rr(OPEN.x, OPEN.y, OPEN.w, OPEN.h, 28); ctx.fill();
    ctx.lineWidth = 5; ctx.strokeStyle = '#2b1d14'; ctx.stroke();
    icon(this.chute, OPEN.x + OPEN.w / 2, OPEN.y + 70, 130);
    text('开伞', OPEN.x + OPEN.w / 2, OPEN.y + 138, 40);
  },

  // ---------- 操作 ----------
  tap(x, y) {
    const p = this.phase;
    if (p === 'plane') {
      const i = CHUTES.findIndex((c, i) => inside(PICK(i), x, y));
      if (i >= 0) { this.chute = CHUTES[i]; sfx.pop(); return; }
      if (inside(LIGHT, x, y)) { if (this.ready) this.jump(); else sfx.tap(); }
      return;
    }
    if (p === 'count') {
      if (!inside(OPEN, x, y)) return;
      if (this.ready && this.num <= this.alt.open) this.openChute();
      else { this.mistakes++; sfx.wrong(); say(this.ready ? '还没到哦，再等等' : this.alt.ask, this.ready ? {} : { then: () => { this.ready = true; this.tick = this.alt.step; } }); }
      return;
    }
    const e = this.event;
    if (!e) return;
    const s = e.id === 'birds' ? { x: this.x, y: this.y - 240 } : this.eventSpot(e);
    if (s && Math.hypot(s.x - x, s.y - y) < 110) { e.poked++; tone(1200, 0.12, 'square', 0.04, 1900); starBurst(x, y); }
  },
  down(x) { if (this.phase === 'fall' || this.phase === 'canopy') this.tx = x; },
  move(x) { if (this.phase === 'fall' || this.phase === 'canopy') this.tx = x; },

  sig() { return this.land.id + ':' + this.eventIds.join(',') + ':' + this.alt.sign; },

  auto() {
    const p = this.phase;
    if (p === 'plane') return this.ready ? { x: LIGHT.x + 90, y: LIGHT.y + 90 } : null;
    if (p === 'count') return this.ready && this.num <= this.alt.open ? { x: OPEN.x + 100, y: OPEN.y + 80 } : null;
    let goal = null;
    if (p === 'fall') { const s = this.stars.filter(s => s.y > this.y - 20).sort((a, b) => a.y - b.y)[0]; if (s) goal = s.x; }
    if (p === 'canopy') goal = this.targetX - this.wind * 0.3;
    if (goal === null || Math.abs(goal - this.tx) < 24) return null;
    return { path: [[this.tx, 300], [goal, 300]], time: 0.2 };
  },
});
})();
