'use strict';
// 作战任务（营救）：每次随机拼一条路线
// 简报 → 渗透（游泳 / 伞降）→ 地形（攀岩 / 丛林）→ 搜索（四选一）→ 撤离（直升机绳梯）。
// 伞降和攀岩是别的场景，用 go(..., {inMission, next}) 接出去再接回来；本局内容放在 opts.m 里带着走。
// 调试：?scene=mission&stage=swim|jungle|search|evac&target=dog&weather=rain&time=night&search=scope
(() => {
defActivity({ id: 'mission', name: '作战任务', icon: 'act.mission', zone: 'field', order: 7, roof: '#4f6b3a' });

// ---------- 图标 ----------
defIcon('mission.dog', [
  '..tt......tt..', '.tTTt....tTTt.', '.tTTTTTTTTTTt.', '.tTTTTTTTTTTt.', '..TTKTTTTKTT..',
  '..TTTTTTTTTT..', '..TTTCCCCTTT..', '...TCCKKCCT...', '...TCCCCCCT...', '....CCMMCC....',
  '.....RRRR.....', '....TTYYTT....', '...TTCCCCTT...', '...TT.TT.TT...',
]);
defIcon('mission.bear', [
  '..TTT....TTT..', '..TSTTTTTTST..', '..TTTTTTTTTT..', '.TTTTTTTTTTTT.', '.TTKTTTTTTKTT.',
  '.TTTTCCCCTTTT.', '.TTTCCKKCCTTT.', '..TTCCCCCCTT..', '...TTCCCCTT...', '..TTTTTTTTTT..',
  '.TTTCCCCCCTTT.', '.TT.CCCCCC.TT.', '....TTTTTT....', '...TTT..TTT...',
]);
defIcon('mission.dolphin', [
  '......B.......', '.....BB.......', '....BBBBBB....', '..BBBBBBBBBB..', '.BBBBBBBBKBBB.',
  'BBBBBBBBBBBBBB', 'BBBbbbbbbbbbb.', 'BB.bbbbbbb....', 'B....BB.......', 'BB............',
]);
defIcon('mission.sunny', [
  '......Y.......', '..Y...Y...Y...', '...Y.....Y....', '.....YYY......', '....YYYYY.....',
  'YY.YYYYYYY.YY.', '....YYYYY.....', '.....YYY......', '...Y.....Y....', '..Y...Y...Y...', '......Y.......',
]);
defIcon('mission.rain', [
  '.....www......', '...wwwwwww....', '..wwwwwwwwww..', '.wwwwwwwwwwww.', '.wwwwwwwwwwww.',
  '..wwwwwwwwww..', '..............', '..B...B...B...', '.B...B...B....', '..............', '....B...B.....', '...B...B......',
]);
defIcon('mission.snow', [
  '......b.......', '...b..b..b....', '....b.b.b.....', '.....bbb......', '.bbbbbWbbbbb..',
  '.....bbb......', '....b.b.b.....', '...b..b..b....', '......b.......',
]);
defIcon('mission.fog', [
  '..wwwwwwww....', '..............', '.....wwwwwwww.', '..............', 'wwwwwwwwww....',
  '..............', '....wwwwwwwww.', '..............', '..wwwwwwww....',
]);
defIcon('mission.day', [
  '....YYYY......', '..YYYYYYYY....', '..YYYYYYYY....', '.YYYYYYYYYY...', '.YYYYYYYYYY...',
  '..YYYYYYYY....', '..YYYYYYYY....', '....YYYY......', '..............', 'GGGGGGGGGGGGGG', 'GGGGGGGGGGGGGG',
]);
defIcon('mission.dusk', [
  '..............', '..............', '..............', '.....OOOO.....', '...OOOOOOOO...',
  '..OOOOOOOOOO..', '.OOOOOOOOOOOO.', 'uuuuuuuuuuuuuu', 'uuuuuuuuuuuuuu', '.rrrrrrrrrrrr.',
]);
defIcon('mission.night', [
  '.....YYY......', '...YYY........', '..YYY.....W...', '..YY..........', '.YYY..........',
  '.YYY........W.', '.YYYY.........', '..YYYY.....Y..', '..YYYYYYYYYY..', '...YYYYYYYY...', '.....YYYY.....',
]);
defIcon('mission.swim', [
  '......SSS.....', '.....GRGG.....', '.....SKSK.....', '......SS......', '..SS.UUUU.SS..',
  '....SSUUSS....', 'BBBBBBBBBBBBBB', 'bbBBbbBBbbBBbb', 'BBBBBBBBBBBBBB',
]);
defIcon('mission.jungle', [
  '....FFFFF.....', '..FFGGFGGFF...', '.FGGF.T.FGGF..', '.GF...T...FG..', '......T.......',
  '......T.......', '......T.......', '..gg..T..ggg..', '.gggg...ggggg.', 'uuuuuuuuuuuuuu', 'uuuuuuuuuuuuuu',
]);
defIcon('mission.heli', [
  'DDDDDDDDDDDD..', '.....DD.......', '...UUUUUU....U', '..bbUUUUUUUUUU', '.bbbUURRUUUUUU',
  '.bbUUURRUU....', '..UUUUUUUU....', '...D....D.....', '.DDDDDDDDDD...',
]);
defIcon('mission.lens', [
  '....DDDD......', '..DDbbbbDD....', '..DbWbbbbD....', '.DbWbbbbbbD...', '.DbbbbbbbbD...',
  '..DbbbbbbD....', '..DDbbbbDD....', '....DDDDTT....', '.........TT...', '..........TT..', '...........TT.',
]);
defIcon('mission.ear', [
  '....SSSS......', '..SSSSSSSS..Y.', '.SSSooooSSS..Y', '.SSoSSSSoSS.Y.', '.SSSSooSSSS.Y.',
  '.SSSoSSSSS..Y.', '..SSSoSSS...Y.', '...SSSSS...Y..', '....SSS.......',
]);
defIcon('mission.print.boot', [
  '....tttt......', '...tttttt.....', '...tCCCCt.....', '...tttttt.....', '...tCCCCt.....',
  '...tttttt.....', '....tttt......', '..............', '....tttt......', '....tttt......',
]);
defIcon('mission.print.dog', [
  '....tt..tt....', '....tt..tt....', '.tt........tt.', '.tt........tt.', '..............',
  '....tttttt....', '...tttttttt...', '...tttttttt...', '....tt..tt....',
]);
defIcon('mission.print.bear', [
  '.K...KK...K...', '.t...tt...t...', 'ttt.tttt.ttt..', 'ttt.tttt.ttt..', '..............',
  '..ttttttttt...', '.ttttttttttt..', '.ttttttttttt..', '.ttttttttttt..', '..ttttttttt...', '...tttttttt...',
]);
defIcon('mission.print.star', [
  '......t.......', '.....ttt......', '.....ttt......', 'ttttttttttttt.', '..ttttttttt...',
  '....ttttt.....', '...ttttttt....', '...ttt.ttt....', '..tt.....tt...',
]);
defIcon('mission.print.bird', [
  '......t.......', '......t.......', '..t...t...t...', '...t..t..t....', '....t.t.t.....',
  '.....ttt......', '......t.......', '......t.......',
]);
defIcon('mission.arrow', ['....YYYY....', '....YYYY....', '....YYYY....', 'YYYYYYYYYYYY', '.YYYYYYYYYY.', '..YYYYYYYY..', '...YYYYYY...', '....YYYY....', '.....YY.....']);

// ---------- 数据 ----------
const TARGETS = {
  mate: { name: '战友', print: 'mission.print.boot' },
  dog: { name: '军犬', print: 'mission.print.dog' },
  bear: { name: '小熊', print: 'mission.print.bear' },
  pilot: { name: '飞行员', print: 'mission.print.star' },
};
const WEATHERS = { sunny: '晴天', rain: '下雨了', snow: '下雪了', fog: '起雾了' };
const TIMES = {
  day: { name: '白天', sky: ['#7ec8f5', '#d8f1ff'], far: '#8fbf7a', mid: '#5f9438', tint: null },
  dusk: { name: '傍晚', sky: ['#f08a5a', '#ffe0a8'], far: '#a9885f', mid: '#6f7a34', tint: 'rgba(255,120,40,0.12)' },
  night: { name: '晚上', sky: ['#141a3a', '#3a4a7a'], far: '#2f4a4a', mid: '#2c4a30', tint: 'rgba(10,20,60,0.28)' },
};
const SEARCHES = {
  bushes: { icon: 'zone.farm', intro: '看数字找草丛！' },
  sound: { icon: 'mission.ear', intro: '竖起耳朵听哨声！' },
  tracks: { icon: 'mission.print.boot', intro: '跟着脚印去找！' },
  scope: { icon: 'mission.lens', intro: '用望远镜找一找！' },
};
const INFIL = { swim: { icon: 'mission.swim' }, parachute: { icon: 'act.parachute' } };
const TERRAIN = { climb: { icon: 'act.climb' }, jungle: { icon: 'mission.jungle' } };
const COLORS = [
  { name: '红色', c: '#e8322b' }, { name: '黄色', c: '#ffd23f' }, { name: '蓝色', c: '#3d7ad6' }, { name: '白色', c: '#ffffff' },
];

const PILOT = soldierSprites(Object.assign({}, PAL_ME, { G: '#8a5a2b', U: '#3d7ad6', D: '#1f3f8a', P: '#2f5aa8', E: '#8fd3ff' }));
const FRIEND = soldierSprites(Object.assign({}, PAL_ME, { G: '#3f6b5a', U: '#4f8a78', D: '#356558', P: '#3f6b5a', S: '#e9b98a', Y: '#fff' }));

// 画一个角色，脚在 (x, y)
function sprite(img, x, y, scale, face = 1) {
  ctx.save(); ctx.translate(Math.round(x), Math.round(y));
  if (face < 0) ctx.scale(-1, 1);
  ctx.drawImage(img, -img.width * scale / 2, -img.height * scale, img.width * scale, img.height * scale);
  ctx.restore();
}
function drawTarget(kind, x, y, scale = 4) {
  if (kind === 'dog') icon('mission.dog', x, y - 8 * scale, 16 * scale);
  else if (kind === 'bear') icon('mission.bear', x, y - 8.5 * scale, 18 * scale);
  else if (kind === 'pilot') sprite(PILOT[0], x, y, scale);
  else sprite(FRIEND[0], x, y, scale);
}
function panel(x, y, w, h, fill = '#f7e6b5') {
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; rr(x, y + 5, w, h, 18); ctx.fill();
  ctx.fillStyle = fill; rr(x, y, w, h, 18); ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = '#2b1d14'; ctx.stroke();
}
function ring(x, y, r, t, color = '#ffd23f') {
  ctx.strokeStyle = color; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(x, y, r + Math.sin(t * 8) * 5, 0, Math.PI * 2); ctx.stroke();
}
function dots(x, y, n, color = '#e8322b') {   // 每行 5 个
  for (let i = 0; i < n; i++) {
    const row = Math.floor(i / 5), inRow = Math.min(5, n - row * 5);
    ctx.fillStyle = color; ctx.beginPath();
    ctx.arc(x - (inRow - 1) * 9 + (i % 5) * 18, y + row * 18, 7, 0, Math.PI * 2); ctx.fill();
  }
}
const zh = n => (n <= 10 ? NUM_ZH[n] : (n < 20 ? '' : NUM_ZH[Math.floor(n / 10)]) + '十' + (n % 10 ? NUM_ZH[n % 10] : ''));
// 两句话接着说
const talk = (a, ...more) => { say(a); more.forEach(t => say(t, { queue: true })); };

// ---------- 背景（画到离屏画布，每段只画一次） ----------
const bgCanvas = document.createElement('canvas'); bgCanvas.width = W; bgCanvas.height = H;
function paintBg(kind, m) {
  const g = bgCanvas.getContext('2d'), tm = TIMES[m.time], snow = m.weather === 'snow';
  const sk = g.createLinearGradient(0, 0, 0, 320);
  sk.addColorStop(0, tm.sky[0]); sk.addColorStop(1, tm.sky[1]);
  g.fillStyle = sk; g.fillRect(0, 0, W, H);
  if (m.time === 'night') {
    for (let i = 0; i < 70; i++) { g.fillStyle = i % 4 ? '#fff' : '#ffd23f'; g.fillRect((i * 137) % W, (i * 71) % 230, 4, 4); }
    g.fillStyle = '#fff3b0'; g.beginPath(); g.arc(800, 100, 34, 0, Math.PI * 2); g.fill();
    g.fillStyle = tm.sky[0]; g.beginPath(); g.arc(816, 90, 30, 0, Math.PI * 2); g.fill();
  } else {
    g.fillStyle = m.time === 'dusk' ? '#ffd23f' : '#fff0a0';
    g.beginPath(); g.arc(800, m.time === 'dusk' ? 200 : 95, 38, 0, Math.PI * 2); g.fill();
  }
  const range = (color, base, amp, off) => {
    g.fillStyle = color; g.beginPath(); g.moveTo(0, H);
    for (let x = 0; x <= W; x += 16) g.lineTo(x, base - Math.sin((x + off) / 120) * amp - Math.sin((x + off) / 47) * amp * 0.3);
    g.lineTo(W, H); g.closePath(); g.fill();
  };
  range(snow ? '#c9d8de' : tm.far, 250, 36, 40);
  const tree = (x, y, s) => {
    g.fillStyle = '#6b4a2b'; g.fillRect(x - 5 * s, y - 20 * s, 10 * s, 22 * s);
    g.fillStyle = m.time === 'night' ? '#1f3a26' : '#2f6b22';
    for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(x - (34 - i * 7) * s, y - (18 + i * 24) * s); g.lineTo(x, y - (60 + i * 24) * s); g.lineTo(x + (34 - i * 7) * s, y - (18 + i * 24) * s); g.fill(); }
    if (snow) { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(x - 9 * s, y - 92 * s); g.lineTo(x, y - 108 * s); g.lineTo(x + 9 * s, y - 92 * s); g.fill(); }
  };
  if (kind === 'water') {
    range(snow ? '#e8f0f4' : tm.mid, 268, 14, 0);
    for (let x = 40; x < W; x += 130) tree(x, 262, 0.7);
    return;
  }
  range(snow ? '#dfe9ee' : tm.mid, 300, 22, 200);
  for (let x = 30; x < W; x += 105) tree(x + ((x * 7) % 40), 300 + ((x * 3) % 18), 0.75);
  if (kind === 'swamp') {
    g.fillStyle = m.time === 'night' ? '#23352c' : '#5b6b33'; g.fillRect(0, 320, W, H - 320);
    g.fillStyle = m.time === 'night' ? '#2c4436' : '#6f8240';
    for (let i = 0; i < 70; i++) g.fillRect((i * 151) % W, 330 + (i * 47) % 200, 40, 6);
    return;
  }
  g.fillStyle = snow ? '#eef5f8' : m.time === 'night' ? '#35552f' : '#7cbf4a'; g.fillRect(0, 320, W, H - 320);
  g.fillStyle = snow ? '#d5e2e8' : m.time === 'night' ? '#2c4a28' : '#6fb041';
  for (let i = 0; i < 500; i++) g.fillRect(((i * 193) % 240) * 4, 320 + ((i * 89) % 55) * 4, 4, 8);
}

defScene('mission', {
  enter(opts) {
    this.t = 0; this.lv = level('mission'); this.flash = 0; this.hint = ''; this.lock = true; this.heli = null; this.enemy = null;
    if (opts.m) {   // 从伞降 / 攀岩回来
      this.m = opts.m;
      this.m.mistakes += (opts.prev && +opts.prev.mistakes) || 0;
      this.startStage(opts.at);
      return;
    }
    const pick = (key, table) => (table[opts[key]] !== undefined ? opts[key] : pickFresh('mission.' + key, Object.keys(table)));
    // 渗透和地形各只有两种，分开抽会同步交替，永远只出两条路线；所以四种组合一起抽
    const [infil, terrain] = pickFresh('mission.route', Object.keys(INFIL).flatMap(a => Object.keys(TERRAIN).map(b => a + ' ' + b))).split(' ');
    this.m = {
      target: pick('target', TARGETS), weather: pick('weather', WEATHERS), time: pick('time', TIMES),
      infil: INFIL[opts.infil] ? opts.infil : infil, terrain: TERRAIN[opts.terrain] ? opts.terrain : terrain, search: pick('search', SEARCHES),
      foes: shuffle(['hide', 'run', 'car']).slice(0, 2), mistakes: 0,
    };
    const stages = [this.m.infil, this.m.terrain, 'search', 'evac'];
    if (opts.stage) {   // 调试：直接跳到某一段
      if (opts.stage === 'swim') this.m.infil = 'swim';
      if (opts.stage === 'jungle') this.m.terrain = 'jungle';
      this.startStage(Math.max(0, [this.m.infil, this.m.terrain, 'search', 'evac'].indexOf(opts.stage)));
      return;
    }
    this.stage = 'brief'; this.lock = false; this.route = stages;
    paintBg('land', this.m);
    this.hint = '点大按钮，出发！';
    const t = TARGETS[this.m.target];
    talk('紧急任务！去救' + t.name + '！', TIMES[this.m.time].name + '，' + WEATHERS[this.m.weather] + '。', '点大按钮，出发！');
  },

  startStage(i) {
    this.at = i; this.flash = 0; this.lock = false; this.enemy = null;
    const kind = [this.m.infil, this.m.terrain, 'search', 'evac'][i];
    if (kind === 'parachute' || kind === 'climb') {
      this.stage = 'link'; this.lock = true; paintBg('land', this.m);
      go(kind, { inMission: true, next: { scene: 'mission', opts: { m: this.m, at: i + 1 } } });
      return;
    }
    this.stage = kind;
    paintBg(kind === 'swim' ? 'water' : kind === 'jungle' ? 'swamp' : 'land', this.m);
    if (kind === 'swim') this.startSwim();
    else if (kind === 'jungle') this.startJungle();
    else if (kind === 'search') this.startSearch();
    else this.startEvac();
  },
  nextStage(sec = 2) { this.lock = true; later(sec, () => this.startStage(this.at + 1)); },
  ask(line) { this.hint = line; say(line); },
  oops(line) { this.m.mistakes++; sfx.wrong(); say(line); },

  // ================= 游泳 =================
  startSwim() {
    const lv = this.lv;
    this.x = 100; this.v = 0; this.d = 0; this.going = false; this.helper = null; this.stroke = 0;
    this.sinkTime = [2.6, 2.4, 2.2, 2, 1.8][lv - 1];
    this.kick = [80, 74, 68, 64, 60][lv - 1];
    // 漂木在水面从右边漂过来；不点屏幕沉下去就能躲开
    this.logs = [{ at: 280, x: 1010 }, { at: 560, x: 1010 }].slice(0, lv < 2 ? 1 : 2).map(l => Object.assign(l, { on: false, hit: false }));
    this.bubbles = [300, 470, 660].map(x => ({ x: x + rand(-40, 40), d: rand(0.35, 0.65), got: false }));
    this.lock = true; this.hint = '一直点，才能浮起来！';
    say('要过河啦！不点会沉下去。', { then: () => { this.lock = false; this.going = true; this.ask('一直点，才能浮起来！'); } });
  },
  swimY() { return 290 + this.d * 140; },   // 脚的高度：水面时下半身在水里
  updateSwim(dt) {
    this.stroke = Math.max(0, this.stroke - dt * 3);
    if (!this.going) return;
    this.v -= this.v * 1.7 * dt;
    if (this.helper) {
      const h = this.helper; h.t += dt;
      this.d = Math.max(0, this.d - dt * 0.9);
      if (h.t > 1.5 && this.d <= 0) { this.helper = null; this.ask('接着点，游过去！'); }
    } else {
      this.d = Math.min(1, this.d + dt / this.sinkTime);
      this.x = Math.min(870, this.x + this.v * dt);
      if (this.d >= 1) {
        const dolphin = Math.random() < 0.5;
        this.helper = { t: 0, dolphin };
        this.m.mistakes++; tone(500, 0.3, 'sine', 0.07, 1100);
        say(dolphin ? '海豚把你顶上来啦！' : '战友把你托上来啦！');
      }
    }
    if (Math.random() < dt * (2 + this.d * 8)) this.pop = { x: this.x + 14, y: this.swimY() - 60, t: 0 };
    if (this.pop) { this.pop.t += dt; this.pop.y -= dt * 90; if (this.pop.y < 260) this.pop = null; }
    this.logs.forEach(l => {
      if (!l.on && this.x > l.at - 90) { l.on = true; l.x = this.x + 420; say('漂木来了！别点，潜下去！'); }
      if (!l.on) return;
      l.x -= 130 * dt;
      if (!l.hit && Math.abs(l.x - this.x) < 55 && this.d < 0.3 && !this.helper) {
        l.hit = true; this.v = -140; this.d = 0.35; this.oops('哎呀，撞到木头啦！');
      }
    });
    this.bubbles.forEach(b => {
      if (b.got || Math.abs(b.x - this.x) > 40 || Math.abs(this.d - b.d) > 0.3) return;
      b.got = true; sfx.pop(); burst(b.x, 280 + b.d * 140, ['#fff', '#8fd3ff'], 14, 160); starBurst(b.x, 280 + b.d * 140);
      this.d = Math.max(0, this.d - 0.3);
    });
    if (this.x >= 830 && !this.lock) {
      this.going = false; this.d = 0; sfx.win(); say('游过来啦！真勇敢！'); this.nextStage(2.2);
    }
  },
  drawSwim() {
    const t = this.t, surf = 262, night = this.m.time === 'night';
    ctx.fillStyle = night ? '#1d3f6e' : '#3d8fd6'; ctx.fillRect(0, surf, W, H - surf);
    ctx.fillStyle = night ? '#173259' : '#2f74b8'; ctx.fillRect(0, 380, W, 160);
    ctx.fillStyle = '#c9a866'; ctx.fillRect(0, 448, W, 92);   // 河底
    for (let i = 0; i < 9; i++) {
      const x = 90 + i * 100;
      ctx.strokeStyle = '#2f7a3a'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(x, 452);
      ctx.quadraticCurveTo(x + Math.sin(t * 2 + i) * 16, 425, x + Math.sin(t * 2 + i + 1) * 12, 396); ctx.stroke();
      const fx = (i * 211 + t * (i % 2 ? 30 : -24) + 9600) % 1000 - 20;
      if (i < 5) { ctx.fillStyle = i % 2 ? '#ff8c1a' : '#ffd23f'; ctx.beginPath(); ctx.ellipse(fx, 320 + (i * 37) % 110, 16, 8, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillRect(fx + (i % 2 ? -22 : 14), 314 + (i * 37) % 110, 8, 12); }
    }
    // 两岸
    ctx.fillStyle = '#7cbf4a'; ctx.fillRect(0, surf - 8, 56, 200); ctx.fillRect(904, surf - 8, 56, 200);
    this.bubbles.forEach(b => {
      if (b.got) return;
      const y = 265 + b.d * 140 + Math.sin(t * 3 + b.x) * 4;
      ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.beginPath(); ctx.arc(b.x, y, 20, 0, Math.PI * 2); ctx.fill();
      ctx.lineWidth = 3; ctx.strokeStyle = '#fff'; ctx.stroke();
      text('氧', b.x, y + 1, 20, '#1f3f8a', 'center', null);
    });
    const x = this.x, y = this.swimY(), kicking = this.stroke > 0;
    ctx.save(); ctx.translate(x, y - 34); ctx.rotate(0.18);
    sprite(SPR.me[kicking ? Math.floor(t * 12) % 2 : 0], 0, 34, 4);
    // 划水的手
    ctx.fillStyle = '#f4c79a';
    const a = kicking ? this.stroke * Math.PI * 2 : Math.sin(t * 2) * 0.4;
    ctx.fillRect(20 + Math.cos(a) * 16, -8 + Math.sin(a) * 16, 14, 10);
    ctx.fillRect(-34 - Math.cos(a) * 16, -8 - Math.sin(a) * 16, 14, 10);
    ctx.restore();
    if (this.helper) {
      const h = this.helper, hy = y + 26 + Math.max(0, 0.4 - h.t) * 120;
      if (h.dolphin) icon('mission.dolphin', x, hy, 120, { rot: -0.2 });
      else sprite(FRIEND[Math.floor(t * 8) % 2], x - 34, hy + 34, 4);
    }
    // 水盖在身上
    ctx.fillStyle = night ? 'rgba(29,63,110,0.5)' : 'rgba(61,143,214,0.55)'; ctx.fillRect(0, surf, W, 186);
    ctx.fillStyle = '#bfe8ff';
    for (let i = 0; i < 24; i++) ctx.fillRect(i * 42 + Math.sin(t * 2 + i) * 8, surf - 2 + Math.sin(t * 3 + i) * 3, 28, 5);
    if (this.d < 0.3) {
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(x, surf + 2, 40 + this.stroke * 14, 9, 0, 0, Math.PI * 2); ctx.stroke();
      if (kicking) { ctx.fillStyle = '#fff'; [-1, 1].forEach(s => { for (let k = 0; k < 3; k++) ctx.fillRect(x + s * (36 + k * 10), surf - 8 - this.stroke * (30 - k * 7), 7, 7); }); }
    }
    if (this.pop) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(this.pop.x, this.pop.y, 6, 0, Math.PI * 2); ctx.stroke(); }
    this.logs.forEach(l => {
      if (!l.on || l.x < -80) return;
      const ly = surf - 16 + Math.sin(t * 4 + l.at) * 4;
      ctx.fillStyle = '#8a5a2b'; rr(l.x - 46, ly, 92, 34, 16); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#2b1d14'; ctx.stroke();
      ctx.fillStyle = '#c8945a'; ctx.beginPath(); ctx.ellipse(l.x - 32, ly + 17, 9, 14, 0, 0, Math.PI * 2); ctx.fill();
    });
    ctx.fillStyle = '#6b4a2b'; ctx.fillRect(925, 140, 6, 116);
    ctx.fillStyle = '#e8322b'; ctx.fillRect(890 - Math.sin(t * 4) * 3, 142, 36, 28);
    if (this.d > 0.15) { ctx.fillStyle = `rgba(5,15,45,${(this.d - 0.15) * 0.55})`; ctx.fillRect(0, 0, W, H); }
    // 进度条
    panel(280, 26, 400, 36);
    ctx.fillStyle = '#ffd23f'; rr(286, 32, Math.max(24, 388 * clamp((x - 100) / 730, 0, 1)), 24, 12); ctx.fill();
    icon('mission.swim', 286 + 376 * clamp((x - 100) / 730, 0, 1), 44, 44);
    if (this.going && !this.lock && (this.d > 0.45 || this.flash > 0) && !this.logs.some(l => l.on && Math.abs(l.x - x) < 180)) {
      icon('ui.hand', x + 70, y - 70 + Math.sin(t * 14) * 8, 70);
    }
  },

  // ================= 丛林：踩石头过沼泽 =================
  startJungle() {
    const lv = this.lv;
    this.mode = pickFresh('mission.stones', ['num', 'color']);
    const steps = 5, choices = lv < 3 ? 2 : 3;
    const max = lv < 2 ? 5 : lv < 3 ? 9 : 10;
    this.first = this.mode === 'num' && lv >= 2 ? randi(1, max - steps + 1) : 1;
    this.cols = Array.from({ length: steps }, (_, i) => {
      const want = this.mode === 'num' ? this.first + i : randi(0, COLORS.length - 1);
      const pool = this.mode === 'num' ? Array.from({ length: max }, (_, k) => k + 1) : COLORS.map((c, k) => k);
      const vals = shuffle([want, ...shuffle(pool.filter(v => v !== want)).slice(0, choices - 1)]);
      const ys = choices === 2 ? [285, 410] : [230, 332, 434];
      return { want, stones: vals.map((v, k) => ({ v, x: 240 + i * 135 + rand(-10, 10), y: ys[k], sink: 0 })) };
    });
    this.step = 0; this.pos = { x: 90, y: 360 }; this.hop = null;
    this.lock = true;
    say('沼泽！踩着石头走过去。', { then: () => this.askStone() });
  },
  askStone() {
    this.lock = false; this.flash = 0;
    const c = this.cols[this.step];
    this.ask(this.mode === 'num' ? '踩' + zh(c.want) + '号石头！' : '踩' + COLORS[c.want].name + '石头！');
  },
  tapStone(x, y) {
    const c = this.cols[this.step], s = c.stones.find(s => Math.abs(s.x - x) < 66 && Math.abs(s.y - y) < 52);
    if (!s) return;
    if (s.v !== c.want) {
      s.sink = 1; tone(160, 0.25, 'sine', 0.08, 80); burst(s.x, s.y, ['#6f8240', '#a9c060'], 10, 120);
      this.oops(this.mode === 'num' ? '这是' + zh(s.v) + '，找' + zh(c.want) + '！' : '这是' + COLORS[s.v].name + '，再看看！');
      return;
    }
    this.lock = true; sfx.jump();
    this.hop = { from: Object.assign({}, this.pos), to: { x: s.x, y: s.y }, t: 0 };
  },
  updateJungle(dt) {
    this.cols.forEach(c => c.stones.forEach(s => { s.sink = Math.max(0, s.sink - dt); }));
    const h = this.hop;
    if (!h) return;
    h.t = Math.min(1, h.t + dt * 1.8);
    this.pos = { x: h.from.x + (h.to.x - h.from.x) * h.t, y: h.from.y + (h.to.y - h.from.y) * h.t - Math.sin(h.t * Math.PI) * 80 };
    if (h.t < 1) return;
    this.hop = null; tone(220, 0.1, 'triangle', 0.08); this.step++;
    if (this.step < this.cols.length) { this.askStone(); return; }
    if (this.step === this.cols.length) {
      sfx.win(); say('过来啦！脚步真稳！');
      this.hop = { from: Object.assign({}, this.pos), to: { x: 900, y: 360 }, t: 0 };
    } else this.nextStage(1.5);
  },
  drawJungle() {
    const t = this.t;
    ctx.fillStyle = '#7cbf4a'; ctx.fillRect(0, 300, 140, 180); ctx.fillRect(850, 300, 110, 180);
    // 藤蔓
    for (let i = 0; i < 8; i++) {
      const x = 120 + i * 120, sw = Math.sin(t * 1.3 + i) * 10, len = 70 + (i * 37) % 60;
      ctx.strokeStyle = '#2f6b22'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(x, 0); ctx.quadraticCurveTo(x + sw * 2, len / 2, x + sw, len); ctx.stroke();
      ctx.fillStyle = '#4f9a3a'; ctx.beginPath(); ctx.ellipse(x + sw, len + 6, 18, 10, i, 0, Math.PI * 2); ctx.fill();
    }
    // 鳄鱼眼睛
    [[120, 505], [850, 500]].forEach(([x, y], i) => {
      const bx = x + Math.sin(t * 0.7 + i * 3) * 30;
      ctx.fillStyle = '#3f6b2a'; rr(bx - 46, y - 8, 92, 24, 12); ctx.fill();
      [-18, 8].forEach(dx => { ctx.fillStyle = '#ffd23f'; ctx.fillRect(bx + dx, y - 18, 12, 12); ctx.fillStyle = '#2b1d14'; ctx.fillRect(bx + dx + 4, y - 16, 4, 8); });
    });
    this.cols.forEach((c, i) => c.stones.forEach(s => {
      const past = i < this.step, y = s.y + Math.sin(s.sink * Math.PI) * 18;
      ctx.fillStyle = '#6b737e'; ctx.beginPath(); ctx.ellipse(s.x, y + 10, 58, 30, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = past ? '#aeb6bf' : '#c3cad1'; ctx.beginPath(); ctx.ellipse(s.x, y, 58, 30, 0, 0, Math.PI * 2); ctx.fill();
      ctx.lineWidth = 4; ctx.strokeStyle = '#2b1d14'; ctx.stroke();
      if (i === this.step) {   // 只有眼前这一列亮出数字 / 颜色，免得认错
        if (this.mode === 'num') text(String(s.v), s.x, y + 2, 40, '#2b1d14', 'center', null);
        else { ctx.fillStyle = COLORS[s.v].c; ctx.beginPath(); ctx.ellipse(s.x, y, 34, 17, 0, 0, Math.PI * 2); ctx.fill(); ctx.lineWidth = 3; ctx.stroke(); }
      }
      if (i === this.step && !this.lock && s.v === c.want && (this.lv === 1 || this.flash > 0)) ring(s.x, y, 56, t);
    }));
    drawSoldier('me', this.pos.x, this.pos.y + 6, 4, this.hop ? 1 : 0, 1);
    if (this.step < this.cols.length) {
      const c = this.cols[this.step];
      panel(410, 18, 140, 96);
      if (this.mode === 'num') { text(String(c.want), 480, c.want <= 10 ? 50 : 66, 48, '#e8322b', 'center', null); if (c.want <= 10) dots(480, 82, c.want); }
      else { ctx.fillStyle = COLORS[c.want].c; ctx.beginPath(); ctx.arc(480, 66, 34, 0, Math.PI * 2); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#2b1d14'; ctx.stroke(); }
    }
  },

  // ================= 搜索 =================
  startSearch() {
    this.round = 0; this.found = false; this.clue = null; this.enemy = null;
    this.lock = true;
    say(SEARCHES[this.m.search].intro, { then: () => this.newClue() });
  },
  // 前两轮找到的是敌人，第三轮找到要救的对象
  newClue() {
    const lv = this.lv, kind = this.m.search, last = this.round === 2, name = TARGETS[this.m.target].name;
    this.lock = false; this.flash = 0; this.enemy = null;
    if (kind === 'bushes') {
      const max = lv === 1 ? 5 : lv === 2 ? 9 : lv === 4 ? 10 : 20;
      const count = lv === 1 ? 5 : 6;
      const want = randi(lv >= 4 ? 2 : 1, max);
      const others = shuffle(Array.from({ length: max }, (_, i) => i + 1).filter(n => n !== want)).slice(0, count - 1);
      const nums = [want, ...others].sort((a, b) => a - b);
      const spots = nums.map((n, i) => ({ n, x: 100 + i * (760 / (count - 1)), y: i % 2 ? 420 : 340, shake: 0 }));
      let q = null;
      if (lv >= 4) {
        const sub = lv === 5 && want < 18 && Math.random() < 0.5;
        const a = sub ? randi(want + 1, Math.min(20, want + 9)) : randi(1, want - 1);
        q = sub ? { a, op: '−', b: a - want } : { a, op: '+', b: want - a };
      }
      this.clue = { spots, want, q };
      this.ask(q ? zh(q.a) + (q.op === '+' ? '加' : '减') + zh(q.b) + '，是几号？' : (last ? name + '在' : '去') + zh(want) + '号草丛！');
    } else if (kind === 'sound') {
      const spots = [{ x: 160, kind: 'tree' }, { x: 480, kind: 'rock' }, { x: 800, kind: 'tent' }].map((s, i) => Object.assign(s, { y: 370, pan: i - 1, shake: 0 }));
      this.clue = { spots, want: randi(0, 2), ripple: 0, wait: 0.2 };
      this.ask(last ? name + '在吹哨！在哪？' : '听，哨声在哪里？');
    } else if (kind === 'tracks') {
      const n = lv < 3 ? 2 : 3;
      const mine = TARGETS[this.m.target].print;
      const rest = shuffle([...Object.values(TARGETS).map(v => v.print), 'mission.print.bird'].filter(p => p !== mine)).slice(0, n - 1);
      const prints = shuffle([mine, ...rest]);
      const xs = n === 2 ? [280, 680] : [180, 480, 780];
      this.clue = { spots: prints.map((p, i) => ({ print: p, x: xs[i], y: 300, shake: 0 })), want: prints.indexOf(mine) };
      this.ask('找和图上一样的脚印！');
    } else {
      const places = shuffle([[170, 260], [370, 330], [600, 250], [800, 340], [280, 420], [690, 425]]).slice(0, 4);
      this.clue = { spots: places.map(([x, y], i) => ({ x, y, shake: 0, who: i === 0 })), want: 0, lx: 480, ly: 300, r: [130, 118, 108, 98, 90][lv - 1], seen: 0 };
      this.ask(last ? '拖望远镜，找' + name + '！' : '拖望远镜，找敌人！');
    }
  },
  whistle() {
    const c = this.clue, ac = audio();
    c.ripple = [1.6, 1.4, 1.2, 1, 0.8][this.lv - 1];
    if (!ac || !ac.createStereoPanner) { tone(1500, 0.25, 'square', 0.05, 2000); return; }
    const pan = ac.createStereoPanner(); pan.pan.value = c.spots[c.want].pan; pan.connect(bus('sfx'));
    [0, 0.22].forEach(d => {
      const o = ac.createOscillator(), g = ac.createGain(), t0 = ac.currentTime + d;
      o.type = 'square'; o.frequency.setValueAtTime(1500, t0); o.frequency.exponentialRampToValueAtTime(2100, t0 + 0.16);
      g.gain.setValueAtTime(0.06, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.18);
      o.connect(g); g.connect(pan); o.start(t0); o.stop(t0 + 0.2);
    });
  },
  hit(s) {   // 找对了
    this.lock = true;
    if (this.round === 2) {
      this.found = { x: clamp(s.x, 120, 840), y: clamp(s.y + 40, 300, 450) };
      sfx.win(); burst(this.found.x, this.found.y - 40, ['#ff7aa8', '#ffd23f', '#fff'], 30);
      talk('找到' + TARGETS[this.m.target].name + '啦！', '快叫直升机！');
      this.nextStage(3.4);
      return;
    }
    const kind = this.m.foes[this.round], dir = s.x < 480 ? 1 : -1;
    const y = clamp(s.y, 300, 420);
    this.enemy = { kind, x: clamp(s.x, 160, 800), y, dir, t: 0, speed: [70, 100, 130, 160, 190][this.lv - 1], up: 0 };
    sfx.beep();
    say(kind === 'hide' ? '敌人躲箱子后面！点他！' : kind === 'run' ? '敌人跑啦！点他！' : '敌人开车啦！点他！');
    this.lock = false; this.hint = '点一点敌人！';
  },
  miss(s, line) { s.shake = 1; this.oops(line); },
  enemyPoint() {
    const e = this.enemy;
    return { x: e.x, y: e.kind === 'hide' ? e.y - 30 - e.up * 40 : e.y - 40 };
  },
  tapSearch(x, y) {
    if (this.enemy) {
      const p = this.enemyPoint();
      sfx.shot(); burst(x, y, ['#fff', '#ffd23f'], 4, 90);
      if (Math.hypot(p.x - x, p.y - y) > 75) return;
      this.enemy = null; this.lock = true; sfx.pop(); burst(p.x, p.y, ['#ffd23f', '#fff'], 24); starBurst(p.x, p.y);
      say(this.round === 0 ? '敌人变成星星啦！' : '又打中啦！真准！');
      this.round++;
      later(1.8, () => this.newClue());
      return;
    }
    const c = this.clue, kind = this.m.search;
    if (kind === 'bushes') {
      const s = c.spots.find(s => Math.abs(s.x - x) < 68 && Math.abs(s.y - y) < 64);
      if (!s) return;
      sfx.tap();
      if (s.n === c.want) this.hit(s); else this.miss(s, '这是' + zh(s.n) + '号，再找找！');
    } else if (kind === 'sound') {
      if (Math.hypot(x - 480, y - 150) < 62) { this.whistle(); return; }
      const i = c.spots.findIndex(s => Math.abs(s.x - x) < 100 && y > 250 && y < 470);
      if (i < 0) return;
      if (i === c.want) this.hit(c.spots[i]); else { this.miss(c.spots[i], '不在这里，再听听！'); this.whistle(); }
    } else if (kind === 'tracks') {
      const i = c.spots.findIndex(s => Math.abs(s.x - x) < 100 && y > 180 && y < 470);
      if (i < 0) return;
      sfx.step();
      if (i === c.want) this.hit(c.spots[i]); else this.miss(c.spots[i], '脚印不一样，再看看！');
    } else {
      const s = c.spots[c.want];
      if (Math.hypot(s.x - x, s.y - 30 - y) < 70 && Math.hypot(s.x - c.lx, s.y - 30 - c.ly) < c.r) this.hit(s);
      else { c.lx = x; c.ly = y; }
    }
  },
  updateSearch(dt) {
    const c = this.clue, e = this.enemy;
    if (!c) return;
    c.spots.forEach(s => { s.shake = Math.max(0, s.shake - dt * 3); });
    if (this.m.search === 'sound' && !e && !this.lock) {
      c.ripple = Math.max(0, c.ripple - dt);
      c.wait -= dt;
      if (c.wait <= 0) { c.wait = 3; this.whistle(); }
    }
    if (!e) return;
    e.t += dt;
    if (e.kind === 'hide') e.up = clamp(Math.sin(e.t * [1.6, 1.9, 2.2, 2.6, 3][this.lv - 1]) * 1.6 + 0.7, 0, 1);
    else {
      e.x += e.dir * e.speed * (e.kind === 'car' ? 1.2 : 1) * dt;
      if (e.x > 860) e.dir = -1; else if (e.x < 100) e.dir = 1;
    }
  },
  drawEnemy() {
    const e = this.enemy, t = this.t;
    if (e.kind === 'hide') {
      sprite(SPR.enemy[0], e.x, e.y + 16 - e.up * 44, 4);
      ctx.fillStyle = '#a8703a'; ctx.fillRect(e.x - 48, e.y - 28, 96, 66); ctx.lineWidth = 4; ctx.strokeStyle = '#2b1d14'; ctx.strokeRect(e.x - 48, e.y - 28, 96, 66);
      ctx.beginPath(); ctx.moveTo(e.x - 48, e.y - 28); ctx.lineTo(e.x + 48, e.y + 38); ctx.stroke();
    } else if (e.kind === 'run') {
      drawSoldier('enemy', e.x, e.y - Math.abs(Math.sin(t * 10)) * 8, 4, t * 8, e.dir);
    } else {
      sprite(SPR.enemy[0], e.x - e.dir * 8, e.y - 20, 4, e.dir);
      ctx.fillStyle = '#7a7f8c'; rr(e.x - 62, e.y - 34, 124, 40, 10); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#2b1d14'; ctx.stroke();
      ctx.fillStyle = '#9fd8ff'; ctx.fillRect(e.x + e.dir * 26 - 6, e.y - 54, 12, 20);
      [-38, 38].forEach(dx => {
        ctx.fillStyle = '#2b1d14'; ctx.beginPath(); ctx.arc(e.x + dx, e.y + 8, 17, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#d3d8dc'; ctx.fillRect(e.x + dx + Math.cos(t * 12) * 7 - 3, e.y + 8 + Math.sin(t * 12) * 7 - 3, 6, 6);
      });
    }
    const p = this.enemyPoint();
    if (this.lv === 1 || this.flash > 0) ring(p.x, p.y, 52, t, '#e8322b');
  },
  bush(x, y, shake) {
    const sx = Math.sin(this.t * 40) * 6 * shake, dark = this.m.time === 'night';
    ctx.fillStyle = dark ? '#1f4a20' : '#2f6b22';
    [[-34, 6, 32], [0, -10, 42], [34, 6, 32]].forEach(([dx, dy, r]) => { ctx.beginPath(); ctx.arc(x + dx + sx, y + dy, r, 0, Math.PI * 2); ctx.fill(); });
    ctx.fillStyle = this.m.weather === 'snow' ? '#eef5f8' : dark ? '#2f5f28' : '#4f9a3a';
    [[-26, -8, 18], [14, -28, 18]].forEach(([dx, dy, r]) => { ctx.beginPath(); ctx.arc(x + dx + sx, y + dy, r, 0, Math.PI * 2); ctx.fill(); });
  },
  drawSearch() {
    const c = this.clue, t = this.t, kind = this.m.search, e = this.enemy;
    if (!c) { drawSoldier('me', 440, 450, 4, 0, 1); drawSoldier('mate', 530, 450, 4, 0, -1); return; }
    const want = c.spots[c.want] || c.spots.find(s => s.n === c.want);
    const hint = !e && !this.lock && this.flash > 0;
    if (kind === 'bushes') {
      c.spots.forEach(s => {
        this.bush(s.x, s.y, s.shake);
        panel(s.x - 30, s.y + 2, 60, 46);
        text(String(s.n), s.x, s.y + 27, 32, '#e8322b', 'center', null);
        if (!e && !this.lock && s.n === c.want && (this.lv === 1 || this.flash > 0)) ring(s.x, s.y, 62, t);
      });
      if (!e && !this.lock) {
        panel(360, 18, 240, 100);
        if (c.q) text(`${c.q.a} ${c.q.op} ${c.q.b} = ?`, 480, 68, 44, '#e8322b', 'center', null);
        else { text(String(c.want), 480, c.want <= 10 ? 52 : 70, 52, '#e8322b', 'center', null); if (c.want <= 10) dots(480, 88, c.want); }
      }
    } else if (kind === 'sound') {
      c.spots.forEach((s, i) => {
        const x = s.x + Math.sin(t * 40) * 6 * s.shake;
        if (s.kind === 'tree') {
          ctx.fillStyle = '#6b4a2b'; ctx.fillRect(x - 16, s.y - 10, 32, 80);
          ctx.fillStyle = '#2f6b22'; [[-40, -20, 44], [40, -20, 44], [0, -60, 56]].forEach(([dx, dy, r]) => { ctx.beginPath(); ctx.arc(x + dx, s.y + dy, r, 0, Math.PI * 2); ctx.fill(); });
        } else if (s.kind === 'rock') {
          ctx.fillStyle = '#8f98a3'; ctx.beginPath(); ctx.moveTo(x - 90, s.y + 66); ctx.lineTo(x - 56, s.y - 20); ctx.lineTo(x + 10, s.y - 52); ctx.lineTo(x + 70, s.y - 4); ctx.lineTo(x + 92, s.y + 66); ctx.closePath(); ctx.fill();
          ctx.lineWidth = 4; ctx.strokeStyle = '#2b1d14'; ctx.stroke();
        } else {
          ctx.fillStyle = '#cf641a'; ctx.beginPath(); ctx.moveTo(x - 94, s.y + 66); ctx.lineTo(x, s.y - 60); ctx.lineTo(x + 94, s.y + 66); ctx.closePath(); ctx.fill();
          ctx.lineWidth = 4; ctx.strokeStyle = '#2b1d14'; ctx.stroke();
          ctx.fillStyle = '#2b1d14'; ctx.beginPath(); ctx.moveTo(x - 30, s.y + 66); ctx.lineTo(x, s.y - 4); ctx.lineTo(x + 30, s.y + 66); ctx.fill();
        }
        if (!e && !this.lock && i === c.want && (c.ripple > 0 || hint)) {
          ctx.strokeStyle = '#fff'; ctx.lineWidth = 6;
          for (let k = 0; k < 3; k++) { const r = 60 + ((t * 70 + k * 30) % 90); ctx.beginPath(); ctx.arc(x, s.y - 50, r, Math.PI * 1.2, Math.PI * 1.8); ctx.stroke(); }
          icon('ui.note', x + Math.sin(t * 6) * 14, s.y - 100, 48);
        }
      });
      if (!e && !this.lock) { panel(420, 90, 120, 116); icon('mission.ear', 480, 148 + Math.sin(t * 6) * 3, 84); }
    } else if (kind === 'tracks') {
      c.spots.forEach((s, i) => {
        ctx.strokeStyle = '#d9b77a'; ctx.lineWidth = 120; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(480, 540); ctx.quadraticCurveTo(480 + (s.x - 480) * 0.3, 420, s.x, 250); ctx.stroke();
        const sx = Math.sin(t * 40) * 6 * s.shake;
        for (let k = 0; k < 3; k++) icon(s.print, s.x - (s.x - 480) * k * 0.16 + (k % 2 ? 18 : -18) + sx, 270 + k * 62, 56 + k * 6);
        if (hint && i === c.want) ring(s.x, 300, 66, t);
      });
      if (!e && !this.lock) {
        panel(360, 16, 240, 112);
        drawTarget(this.m.target, 420, 110, 4);
        icon(TARGETS[this.m.target].print, 540, 72, 84);
      }
    } else {
      // 望远镜：镜头外面是暗的
      c.spots.forEach(s => {
        if (s.who && !this.lock && !e) { if (this.round === 2) drawTarget(this.m.target, s.x, s.y + 4, 3); else sprite(SPR.enemy[0], s.x, s.y + 4, 3); }
        this.bush(s.x, s.y + 4, s.shake);
      });
      if (!e && !this.lock) {
        ctx.fillStyle = 'rgba(8,12,24,0.88)'; ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.arc(c.lx, c.ly, c.r, 0, Math.PI * 2, true); ctx.fill('evenodd');
        ctx.strokeStyle = '#8f98a3'; ctx.lineWidth = 14; ctx.beginPath(); ctx.arc(c.lx, c.ly, c.r, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(c.lx - c.r, c.ly); ctx.lineTo(c.lx - c.r + 30, c.ly); ctx.moveTo(c.lx + c.r, c.ly); ctx.lineTo(c.lx + c.r - 30, c.ly); ctx.stroke();
        if (Math.hypot(want.x - c.lx, want.y - 30 - c.ly) < c.r * 0.7) ring(want.x, want.y - 30, 50, t);
        else if (hint) icon('mission.arrow', want.x, want.y - 110 + Math.sin(t * 8) * 10, 64);
        icon('mission.lens', c.lx + c.r * 0.82, c.ly + c.r * 0.82, 66);
      }
    }
    if (e) this.drawEnemy();
    if (this.found) {
      drawTarget(this.m.target, this.found.x, this.found.y - Math.abs(Math.sin(t * 6)) * 14, 5);
      icon('ui.star', this.found.x + 56, this.found.y - 100, 44);
    }
    if (!e && !this.lock && kind !== 'tracks') drawSoldier('me', 56, 470, 3, 0, 1);
    // 第几个
    for (let i = 0; i < 3; i++) starShape(830 + i * 44, 40, 16, i < this.round ? '#ffd23f' : '#fff3', '#2b1d14');
  },

  // ================= 撤离 =================
  startEvac() {
    this.heli = { k: 0, t: 0, x: 620 };
    this.loop = sfxLoop('heli'); this.loop.set(0.05);
    this.crew = [{ who: 'me', x: 250 }, { who: 'buddy', x: 140 }, { who: 'target', x: 350 }].map(p => Object.assign(p, { y: 452, up: 0, in: false }));
    this.n = 0; this.phase = 'come'; this.drag = null; this.rope = 0; this.door = 0;
    this.taps = [5, 5, 6, 7, 8][this.lv - 1];
    this.lock = true;
    say('听！直升机来接我们啦！');
  },
  ropeEnd() { return { x: this.heli.x, y: 190 + this.rope * 230 }; },
  hoist() {   // 当前上升者的脚
    const p = this.crew[this.n];
    return { x: this.heli.x + Math.sin(this.t * 4) * 26 * (1 - p.up * 0.7), y: 440 - p.up * 230 };
  },
  startClimb() {
    this.phase = 'pull'; this.lock = false;
    this.ask(this.n === 0 ? '点屏幕，把小兵拉上去！' : '再点点，拉上来！');
  },
  updateEvac(dt) {
    const h = this.heli; h.t += dt;
    if (this.phase === 'come') {
      h.k = Math.min(1, h.t / 4.5);
      this.loop.set(0.05 + h.k * 0.95);
      if (h.k >= 1) { this.phase = 'rope'; say('绳子放下来啦！'); }
    } else if (this.phase === 'rope') {
      this.rope = Math.min(1, this.rope + dt);
      if (this.rope >= 1) { this.phase = 'grab'; this.lock = false; this.ask('按住小兵，拖到绳子上！'); }
    } else if (this.phase === 'pull') {
      const p = this.crew[this.n];
      p.up = Math.min(p.goal || 0, p.up + dt * 1.2);
      if (p.up >= 1) {
        p.in = true; sfx.pop(); burst(h.x, 200, ['#ffd23f', '#fff'], 16);
        say(NUM_ZH[this.n + 1] + '！');
        this.n++; this.lock = true; this.phase = 'wait';
        if (this.n < this.crew.length) later(1.2, () => { this.crew[this.n].x = h.x; this.startClimb(); });
        else later(1.2, () => { this.phase = 'leave'; h.t = 0; say('都上来啦！关门，起飞！'); });
      }
    } else if (this.phase === 'leave') {
      this.rope = Math.max(0, this.rope - dt * 1.5);
      this.door = Math.min(1, this.door + dt);
      if (h.t > 1.5) { h.k = Math.max(0, h.k - dt / 3); h.x += dt * 110; this.loop.set(h.k); }
      if (h.t > 4.2) {
        this.phase = 'end';
        const n = this.m.mistakes;
        done({ title: '救援成功！', stars: n <= 2 ? 3 : n <= 6 ? 2 : 1 });
      }
    }
  },
  tapEvac() {
    if (this.phase !== 'pull' || this.lock) return;
    const p = this.crew[this.n], need = this.n === 0 ? this.taps : 3;
    p.goal = Math.min(1, (p.goal || 0) + 1 / need + 0.001);
    tone(260 + p.goal * 400, 0.12, 'square', 0.06);
  },
  down(x, y) {
    if (this.stage === 'search' && this.clue && this.m.search === 'scope' && !this.enemy) this.lensDrag = true;
    if (this.stage !== 'evac' || this.phase !== 'grab' || this.lock) return;
    const p = this.crew[0];
    if (Math.abs(x - p.x) < 60 && y > p.y - 120 && y < p.y + 30) { this.drag = { x, y }; sfx.tap(); }
  },
  move(x, y) {
    if (this.lensDrag && this.clue && !this.lock && !this.enemy) { this.clue.lx = x; this.clue.ly = y; }
    if (this.drag) this.drag = { x, y };
  },
  up(x, y, cancelled) {
    this.lensDrag = false;
    if (!this.drag) return;
    this.drag = null;
    if (cancelled) return;
    const end = this.ropeEnd();
    if (Math.abs(x - end.x) < 100 && y > 180 && y < 500) {
      this.crew[0].x = this.heli.x; sfx.win(); this.startClimb();
    } else { this.crew[0].x = clamp(x, 80, 880); say('拖到绳子这里来！'); }
  },
  drawHeli(x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); helicopter(0, 0, this.t);
    ctx.fillStyle = '#2b1d14'; ctx.fillRect(-12, -2, 44, 36);
    ctx.fillStyle = '#6f8a52'; ctx.fillRect(-12, -2, 44 * this.door, 36);
    ctx.restore();
  },
  crewDraw(p, x, y) {
    if (p.who === 'me') drawSoldier('me', x, y, 4, 0, 1);
    else if (p.who === 'buddy') drawSoldier('mate', x, y, 4, 0, 1);
    else drawTarget(this.m.target, x, y, 4);
  },
  drawEvac() {
    const t = this.t, h = this.heli, k = h.k, e = k * k * (3 - 2 * k);
    const hx = 960 - (960 - h.x) * e, hy = 70 + 60 * e + Math.sin(t * 3) * 4, s = 0.22 + 0.98 * e;
    // 草被螺旋桨吹倒
    ctx.strokeStyle = this.m.weather === 'snow' ? '#b5c9d2' : '#4f9a3a'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    for (let i = 0; i < 48; i++) {
      const x = 12 + i * 20, y = 440 + (i * 29) % 34, d = x - h.x;
      const blow = e * Math.max(0, 1 - Math.abs(d) / 380) * (this.phase === 'leave' ? k : 1);
      const bend = Math.sin(t * 2 + i) * 4 + Math.sign(d || 1) * blow * (26 + Math.sin(t * 24 + i) * 6);
      ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x, y - 18, x + bend, y - 32 + blow * 16); ctx.stroke();
    }
    this.drawHeli(hx, hy, s);
    if (this.rope > 0 && this.phase !== 'come') {
      const end = this.ropeEnd();
      let bx = end.x, by = end.y;
      if (this.phase === 'pull') { const q = this.hoist(); bx = q.x; by = q.y - 66; }
      ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(h.x + 8, hy + 34); ctx.lineTo(bx + 8, by); ctx.stroke();
      if (this.phase === 'grab') { ring(end.x, end.y, 40, t); icon('ui.hand', end.x + 60, end.y - 10, 56); }
    }
    this.crew.forEach((p, i) => {
      if (p.in) return;
      if (i === this.n && this.phase === 'pull') { const q = this.hoist(); this.crewDraw(p, q.x, q.y); return; }
      if (i === 0 && this.drag) { this.crewDraw(p, this.drag.x, this.drag.y + 36); return; }
      this.crewDraw(p, p.x, p.y);
      if (i === 0 && this.phase === 'grab' && (this.lv === 1 || this.flash > 0)) ring(p.x, p.y - 36, 50, t);
    });
    if (this.phase === 'pull' && (this.flash > 0 || this.crew[this.n].up === 0)) icon('ui.hand', 780, 340 + Math.sin(t * 12) * 10, 90);
    // 上去了几个
    panel(720, 18, 220, 68);
    for (let i = 0; i < 3; i++) { if (i < this.n) text(String(i + 1), 760 + i * 70, 54, 44, '#e8322b', 'center', null); else starShape(760 + i * 70, 52, 18, '#d8c9a0', '#b5a57f'); }
  },

  // ================= 通用 =================
  update(dt) {
    this.t += dt;
    this.flash = Math.max(0, this.flash - dt);
    if (!this.lock && this.hint && idle() > 6) { this.flash = 3; say(this.hint); if (this.stage === 'search' && this.m.search === 'sound' && this.clue && !this.enemy) this.whistle(); }
    if (this.stage === 'swim') this.updateSwim(dt);
    else if (this.stage === 'jungle') this.updateJungle(dt);
    else if (this.stage === 'search') this.updateSearch(dt);
    else if (this.stage === 'evac') this.updateEvac(dt);
  },
  weatherFx() {
    const t = this.t, w = this.m.weather, tint = TIMES[this.m.time].tint;
    if (tint) { ctx.fillStyle = tint; ctx.fillRect(0, 0, W, H); }
    if (w === 'rain') {
      ctx.strokeStyle = 'rgba(200,230,255,0.55)'; ctx.lineWidth = 2; ctx.beginPath();
      for (let i = 0; i < 90; i++) { const x = (i * 173 + 9600 - t * 90) % W, y = (i * 97 + t * 620) % H; ctx.moveTo(x, y); ctx.lineTo(x - 4, y + 18); }
      ctx.stroke();
    } else if (w === 'snow') {
      ctx.fillStyle = '#fff';
      for (let i = 0; i < 80; i++) ctx.fillRect((i * 131 + Math.sin(t + i) * 26 + W) % W, (i * 89 + t * (30 + i % 4 * 12)) % H, 5, 5);
    } else if (w === 'fog') {
      ctx.fillStyle = 'rgba(235,240,245,0.2)';
      for (let i = 0; i < 5; i++) { const x = (i * 260 + t * 18) % 1400 - 220; ctx.beginPath(); ctx.ellipse(x, 130 + (i * 83) % 300, 220, 44, 0, 0, Math.PI * 2); ctx.fill(); }
    }
  },
  draw() {
    const t = this.t;
    ctx.drawImage(bgCanvas, 0, 0);
    if (this.stage !== 'swim' && this.stage !== 'jungle' && this.m.weather !== 'fog') {
      ctx.globalAlpha = this.m.time === 'night' ? 0.25 : 0.9;
      cloud((t * 14 + 120) % 1200 - 140, 70, 0.6); cloud((t * 9 + 700) % 1200 - 140, 130, 0.45);
      ctx.globalAlpha = 1;
    }
    this.weatherFx();
    if (this.stage === 'brief') this.drawBrief();
    else if (this.stage === 'swim') this.drawSwim();
    else if (this.stage === 'jungle') this.drawJungle();
    else if (this.stage === 'search') this.drawSearch();
    else if (this.stage === 'evac') this.drawEvac();
  },
  drawBrief() {
    const t = this.t, m = this.m;
    panel(130, 24, 700, 440);
    // 要救谁
    panel(160, 50, 220, 190, '#bfe3ff');
    drawTarget(m.target, 270, 228 + Math.sin(t * 3) * 3, 7);
    text(TARGETS[m.target].name, 270, 68, 26);
    // 时间和天气
    [['mission.' + m.time, 490, TIMES[m.time].name], ['mission.' + m.weather, 690, WEATHERS[m.weather]]].forEach(([ic, x, label]) => {
      panel(x - 85, 50, 170, 190, m.time === 'night' && ic === 'mission.' + m.time ? '#3a4a7a' : '#bfe3ff');
      icon(ic, x, 135, 104);
      text(label, x, 214, 26);
    });
    // 路线
    const route = [INFIL[m.infil].icon, TERRAIN[m.terrain].icon, m.search === 'tracks' ? TARGETS[m.target].print : SEARCHES[m.search].icon, 'mission.heli'];
    route.forEach((ic, i) => {
      const x = 225 + i * 170;
      panel(x - 48, 262, 96, 92, '#fff');
      icon(ic, x, 308, 70);
      if (i < 3) icon('ui.right', x + 85, 308, 40);
    });
    const s = 1 + Math.sin(t * 6) * 0.03;
    ctx.save(); ctx.translate(480, 412); ctx.scale(s, s);
    button({ x: -130, y: -44, w: 260, h: 88, label: '出发', icon: 'mission.heli', color: '#4f9a3a', size: 40 });
    ctx.restore();
  },

  sig() { const m = this.m; return [m.target, m.weather, m.time, m.infil, m.terrain, m.search, ...m.foes].join(); },
  auto() {
    if (this.lock) return null;
    if (this.stage === 'brief') return { x: 480, y: 412 };
    if (this.stage === 'swim') return this.going && !this.helper && !this.logs.some(l => l.on && l.x - this.x > -50 && l.x - this.x < 110) ? { x: 480, y: 380 } : null;
    if (this.stage === 'jungle') {
      const c = this.cols[this.step]; if (!c || this.hop) return null;
      const s = c.stones.find(s => s.v === c.want);
      return { x: s.x, y: s.y };
    }
    if (this.stage === 'search') {
      if (this.enemy) return this.enemyPoint();
      const c = this.clue; if (!c) return null;
      const kind = this.m.search;
      if (kind === 'bushes') { const s = c.spots.find(s => s.n === c.want); return { x: s.x, y: s.y }; }
      const s = c.spots[c.want];
      if (kind === 'sound') return { x: s.x, y: 370 };
      if (kind === 'tracks') return { x: s.x, y: 320 };
      if (Math.hypot(s.x - c.lx, s.y - 30 - c.ly) > 40) return { path: [[c.lx, c.ly], [s.x, s.y - 30]], time: 0.4 };
      return { x: s.x, y: s.y - 30 };
    }
    if (this.stage === 'evac') {
      if (this.phase === 'grab') { const p = this.crew[0], end = this.ropeEnd(); return { path: [[p.x, p.y - 40], [end.x, end.y]], time: 0.5 }; }
      if (this.phase === 'pull') return { x: 780, y: 340 };
    }
    return null;
  },
  tap(x, y) {
    if (this.stage === 'brief') {
      if (!this.lock && inside({ x: 340, y: 360, w: 280, h: 110 }, x, y)) { this.lock = true; sfx.go(); say('出发！'); later(0.6, () => this.startStage(0)); }
      return;
    }
    if (this.lock) return;
    if (this.stage === 'swim') {
      if (!this.going || this.helper) return;
      this.v = Math.min(240, this.v + this.kick); this.d = Math.max(0, this.d - 0.22); this.stroke = 1;
      tone(300, 0.08, 'sine', 0.06, 150);
    } else if (this.stage === 'jungle') { if (!this.hop) this.tapStone(x, y); }
    else if (this.stage === 'search') { if (this.clue) this.tapSearch(x, y); }
    else if (this.stage === 'evac') this.tapEvac();
  },
});
})();
