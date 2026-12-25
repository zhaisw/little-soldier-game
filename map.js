'use strict';
// 标题、世界选择、区地图。内容来自 defWorld 和 defActivity，加世界或活动不用改这里。
(() => {
// ================= 全屏按钮（标题、世界选择、地图的右下角）=================
// 浏览器做不到，或已经从桌面图标全屏打开时，不显示
const FULL_BTN = { x: W - 102, y: 438, w: 88, h: 88 };
const root = document.documentElement;
const reqFull = root.requestFullscreen || root.webkitRequestFullscreen;
const exitFull = document.exitFullscreen || document.webkitExitFullscreen;
const fullNow = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
const installed = navigator.standalone === true || ['standalone', 'fullscreen'].some(m => matchMedia(`(display-mode: ${m})`).matches);
const canFull = !!(reqFull && exitFull && !installed && (document.fullscreenEnabled || document.webkitFullscreenEnabled));
defIcon('ui.full', [
  'WWWWW....WWWWW', 'WWWWW....WWWWW', 'WW..........WW', 'WW..........WW', 'WW..........WW', '..............', '..............',
  '..............', '..............', 'WW..........WW', 'WW..........WW', 'WW..........WW', 'WWWWW....WWWWW', 'WWWWW....WWWWW',
]);
defIcon('ui.unfull', [
  '...WW....WW...', '...WW....WW...', '...WW....WW...', 'WWWWW....WWWWW', 'WWWWW....WWWWW', '..............', '..............',
  '..............', '..............', 'WWWWW....WWWWW', 'WWWWW....WWWWW', '...WW....WW...', '...WW....WW...', '...WW....WW...',
]);
const onFullBtn = (x, y) => canFull && inside(FULL_BTN, x, y);
function drawFullBtn() {
  if (!canFull) return;
  panel(FULL_BTN, '#f7e6b5');
  icon(fullNow() ? 'ui.unfull' : 'ui.full', FULL_BTN.x + 44, FULL_BTN.y + 44, 54);
}
// 浏览器只在 click 里允许全屏，场景的 tap 是按下就触发，所以单独监听
cv.addEventListener('click', e => {
  const s = scenes[currentScene()], r = cv.getBoundingClientRect();
  if (!s || !s.menu || !onFullBtn((e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H)) return;
  sfx.tap();
  const p = fullNow() ? exitFull.call(document) : reqFull.call(root);
  if (p && p.catch) p.catch(() => {});
});

// ================= 标题 =================
defScene('title', {
  menu: true, t: 0,
  enter() { this.t = 0; },
  update(dt) { this.t += dt; },
  draw() {
    sky('#ffb36b', '#ffe3a8');
    cloud(150 + Math.sin(this.t * 0.3) * 30, 250, 0.6); cloud(720 - Math.sin(this.t * 0.25) * 30, 230, 0.7);
    hills(this.t * 10, '#7cae4a', 430, 30);
    hills(this.t * 25 + 300, '#5f9438', 470, 22);
    text(GAME_NAME, W / 2, 130, 92, '#ffd23f', 'center', '#7a1d12');
    // 每个世界的图标围着主角
    worlds.forEach((w, i) => {
      const side = i % 2 ? 1 : -1, ring = Math.floor(i / 2);
      icon(w.icon, W / 2 + side * (190 + ring * 130), 310 + Math.sin(this.t * 2 + i * 2) * 12, 110);
    });
    drawSoldier('me', W / 2, 420 + (Math.floor(this.t * 4) % 2 ? -3 : 0), 8, this.t * 4, 1);
    const p = 1 + Math.sin(this.t * 4) * 0.04;
    ctx.save(); ctx.translate(W / 2, 485); ctx.scale(p, p);
    button({ x: -140, y: -46, w: 280, h: 92, label: '开始', icon: 'ui.right', color: '#e8322b', size: 42 });
    ctx.restore();
    drawFullBtn();
  },
  tap(x, y) { if (onFullBtn(x, y)) return; audio(); sfx.go(); say(GAME_NAME + '，出发！'); go('worlds'); },
});

// ================= 世界选择 =================
// 一排最多 3 张卡片，超过就分两排
function worldCards() {
  const rows = worlds.length <= 3 ? [worlds] : [worlds.slice(0, Math.ceil(worlds.length / 2)), worlds.slice(Math.ceil(worlds.length / 2))];
  const h = rows.length === 1 ? 300 : 190, out = [];
  rows.forEach((row, r) => {
    const w = Math.min(320, (W - 60 - (row.length - 1) * 30) / row.length), all = row.length * w + (row.length - 1) * 30;
    row.forEach((world, c) => out.push({ world, x: (W - all) / 2 + c * (w + 30), y: rows.length === 1 ? 120 : 60 + r * (h + 16), w, h }));
  });
  return out;
}
defScene('worlds', {
  menu: true, t: 0,
  enter() { this.t = 0; this.nag = 0; this.cards = worldCards(); this.picked = null; say('你想去哪里玩？'); },
  update(dt) {
    this.t += dt;
    if (this.nag < 2 && idle() > 6) { this.nag++; say('点一点，选一个地方！'); }
  },
  draw() {
    sky('#8fd3ff', '#fff0cf');
    cloud(120 + Math.sin(this.t * 0.2) * 40, 60, 0.7); cloud(560 + Math.sin(this.t * 0.17) * 40, 50, 0.6);
    hills(this.t * 6, '#9ccc6a', 420, 26); hills(this.t * 12 + 200, '#7cbf4a', 470, 18);
    this.cards.forEach((c, i) => {
      const big = this.picked === c ? 1.06 : 1 + Math.sin(this.t * 2.5 + i * 2) * 0.012;
      ctx.save(); ctx.translate(c.x + c.w / 2, c.y + c.h / 2); ctx.scale(big, big);
      ctx.fillStyle = 'rgba(0,0,0,0.25)'; rr(-c.w / 2, -c.h / 2 + 9, c.w, c.h, 26); ctx.fill();
      ctx.save();
      rr(-c.w / 2, -c.h / 2, c.w, c.h, 26); ctx.clip();
      ctx.fillStyle = c.world.colors[0]; ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
      ctx.fillStyle = c.world.colors[1]; ctx.fillRect(-c.w / 2, c.h * 0.12, c.w, c.h);
      ctx.restore();
      rr(-c.w / 2, -c.h / 2, c.w, c.h, 26); ctx.lineWidth = 6; ctx.strokeStyle = '#2b1d14'; ctx.stroke();
      icon(c.world.icon, 0, -c.h * 0.1 + Math.sin(this.t * 3 + i) * 5, c.h * 0.58);
      text(c.world.name, 0, c.h * 0.36, 40, '#ffd23f');
      ctx.restore();
    });
    drawTopRight();
    drawMusicBtn();
    drawFullBtn();
  },
  tap(x, y) {
    if (onFullBtn(x, y)) return;
    if (inside(MUSIC_BTN, x, y)) { sfx.tap(); music.toggle(); return; }
    const c = this.cards.find(c => inside(c, x, y));
    if (!c) return;
    this.picked = c; sfx.pop(); say(c.world.name + '！');
    go('map', { zone: c.world.zones[0].id });
  },
});

// ================= 区地图 =================
const BW = 170, BH = 104;                 // 建筑大小；连牌子的点击区是 170x134
const PATH_Y = 216, PATH_H = 96;
const MUSIC_BTN = { x: 14, y: 438, w: 88, h: 88 };
const WORLDS_BTN = { x: 14, y: 10, w: 88, h: 88 };
const SIGN_W = 92, SIGN_H = 112, SIGN_Y = 206;

function panel(b, color) {
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; rr(b.x, b.y + 5, b.w, b.h, 16); ctx.fill();
  ctx.fillStyle = color; rr(b.x, b.y, b.w, b.h, 16); ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = '#2b1d14'; ctx.stroke();
}
function drawMusicBtn() {
  panel(MUSIC_BTN, save.music ? '#f7e6b5' : '#c9c4b8');
  icon(save.music ? 'ui.note' : 'ui.mute', MUSIC_BTN.x + 44, MUSIC_BTN.y + 44, 58);
}
// 右上角：星星数和家长设置齿轮（长按 3 秒进入，逻辑在 medals.js）。
// 齿轮画得小、点了没反应，孩子不会误进
const GEAR_BOX = { x: W - 76, y: 0, w: 76, h: 66 };
function drawTopRight() {
  drawStarCount(W - 84);
  icon('ui.gear', W - 42, 38, 50, { alpha: 0.85 });
}
// 分上下两排；只有一个时放上排中间。上排多于两个时让开左上角的按钮
function layout(list) {
  const top = Math.ceil(list.length / 2), row = (items, x0, x1, y) =>
    items.map((a, i) => ({ a, y, x: x0 + (x1 - x0) * (i + 0.5) / items.length - BW / 2 }));
  return [...row(list.slice(0, top), top > 2 ? 104 : 0, top > 2 ? W - 20 : W, 96), ...row(list.slice(top), 110, W - 60, 356)];
}
function drawTree(x, y) {
  ctx.fillStyle = '#6b4a2b'; ctx.fillRect(x - 6, y - 24, 12, 26);
  ctx.fillStyle = '#3f7a2a'; ctx.beginPath(); ctx.arc(x, y - 44, 30, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#56993a'; ctx.beginPath(); ctx.arc(x - 8, y - 52, 18, 0, Math.PI * 2); ctx.fill();
}
function drawBuilding(b, t, lit) {
  const { x, y, a } = b, w = BW, h = BH;
  ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.fillRect(x + 8, y + h - 6, w, 12);
  ctx.fillStyle = '#c8945a'; ctx.fillRect(x + 10, y + 34, w - 20, h - 34);
  ctx.fillStyle = '#b07d48';
  for (let yy = y + 46; yy < y + h; yy += 14) ctx.fillRect(x + 10, yy, w - 20, 3);
  ctx.fillStyle = a.roof || '#b5462f';
  for (let i = 0; i < 5; i++) ctx.fillRect(x + (4 - i) * 6, y + 4 + i * 8, w - (4 - i) * 12, 9);
  ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.fillRect(x, y + 44, w, 4);
  ctx.fillStyle = '#5a3a1e'; ctx.fillRect(x + w / 2 - 17, y + h - 44, 34, 44);
  ctx.fillStyle = '#ffd23f'; ctx.fillRect(x + w / 2 + 7, y + h - 24, 5, 5);
  ctx.strokeStyle = '#5a3a1e'; ctx.lineWidth = 3;
  [x + 24, x + w - 52].forEach(wx => { ctx.fillStyle = '#9fd8ff'; ctx.fillRect(wx, y + 58, 28, 22); ctx.strokeRect(wx, y + 58, 28, 22); });
  if (scenes[a.id] && scenes[a.id].stub) icon('ui.build', x + w - 26, y + h - 16, 40);
  // 牌子：图标为主，文字只是装饰
  const bob = lit ? Math.sin(t * 10) * 4 : 0;
  ctx.fillStyle = lit ? '#ffe27a' : '#f7e6b5'; rr(x + 2, y - 30 + bob, w - 4, 50, 10); ctx.fill();
  ctx.strokeStyle = '#2b1d14'; ctx.lineWidth = 3; ctx.stroke();
  icon(a.icon, x + 30, y - 5 + bob, 44);
  text(a.name, x + w / 2 + 25, y - 4 + bob, 24, '#2b1d14', 'center', null);
}

defScene('map', {
  menu: true, t: 0, zone: null, bgs: {}, greeted: {},
  player: { x: 480, y: 270, tx: 480, ty: 270, face: 1, walk: 0, then: null },
  enter(opts) {
    const id = opts.zone || (this.zone && this.zone.id) || worlds[0].zones[0].id;
    const moved = !this.zone || this.zone.id !== id;
    this.world = worldOf(id) || worlds[0];
    const zones = this.world.zones;
    this.zone = zones.find(z => z.id === id) || zones[0];
    this.blds = layout(activities.filter(a => a.zone === this.zone.id));
    if (!this.bgs[this.zone.id]) this.bgs[this.zone.id] = this.makeBg();
    // 左右木牌：环形，走到头再绕回来
    const i = zones.indexOf(this.zone), n = zones.length;
    this.signs = n < 2 ? [] : [
      { side: -1, x: 4, zone: zones[(i + n - 1) % n] },
      { side: 1, x: W - SIGN_W - 4, zone: zones[(i + 1) % n] },
    ];
    const p = this.player; p.then = null; p.lit = null;
    if (moved) { p.x = opts.side ? (opts.side > 0 ? 130 : W - 130) : 480; p.y = 270; p.face = opts.side || 1; }
    p.tx = p.x; p.ty = p.y;
    this.npcs = [300, 660].map(x => ({ x, y: rand(250, 300), tx: x, ty: 275, wait: rand(1, 3), walk: 0, face: 1 }));
    this.fly = Array.from({ length: 3 }, () => ({ x: rand(100, 860), y: rand(240, 480), ph: rand(0, 6) }));
    this.marker = null; this.nag = 0;
    if (!this.greeted[this.world.id]) { this.greeted[this.world.id] = true; say(this.world.greet || this.world.name); }
    else if (moved) say(this.zone.name);
  },
  makeBg() {
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d'), z = this.zone;
    g.fillStyle = '#7cbf4a'; g.fillRect(0, 0, W, H);
    if (z.paint) z.paint(g);
    g.fillStyle = z.path || '#d9b77a';
    g.fillRect(0, PATH_Y, W, PATH_H);
    this.blds.forEach(b => { if (b.y < PATH_Y) g.fillRect(b.x + BW / 2 - 26, b.y + BH, 52, PATH_Y - b.y - BH); else g.fillRect(b.x + BW / 2 - 26, PATH_Y + PATH_H, 52, b.y - PATH_Y - PATH_H); });
    g.fillStyle = z.pathDots || '#c9a466';
    for (let i = 0; i < 160; i++) g.fillRect(randi(0, W / 4) * 4, randi(PATH_Y / 4, (PATH_Y + PATH_H) / 4 - 1) * 4, 4, 4);
    return c;
  },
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
    const p = this.player, was = Math.floor(p.walk / 40);
    const arrived = this.moveActor(p, 300, dt);
    if (Math.floor(p.walk / 40) !== was) sfx.step();
    if (arrived && p.then) { const f = p.then; p.then = null; f(); }
    this.npcs.forEach(n => {
      if (!this.moveActor(n, 70, dt)) return;
      n.wait -= dt;
      if (n.wait <= 0) { n.tx = rand(140, 820); n.ty = rand(250, 300); n.wait = rand(1.5, 4); }
    });
    if (this.marker) { this.marker.t -= dt; if (this.marker.t <= 0) this.marker = null; }
    if (this.nag < 2 && idle() > 8) { this.nag++; say('点一点房子，去玩吧！'); }
  },
  draw() {
    const t = this.t, z = this.zone;
    ctx.drawImage(this.bgs[z.id], 0, 0, W, H);
    if (z.decor) z.decor(t);
    if (z.trees !== false) {
      // 树只种在建筑之间的空隙里
      (z.trees || [[240, 214], [720, 214], [150, 528], [330, 528], [600, 528], [930, 528]]).forEach(([x, y]) => {
        if (!this.blds.some(b => x > b.x - 24 && x < b.x + BW + 24 && y > b.y && y - 80 < b.y + BH)) drawTree(x, y);
      });
    }
    this.blds.forEach(b => drawBuilding(b, t, this.player.lit === b));
    this.signs.forEach(s => this.drawSign(s));
    if (this.marker) {
      const m = this.marker;
      ctx.strokeStyle = `rgba(255,255,255,${m.t * 2})`; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.ellipse(m.x, m.y, 22 * (1.3 - m.t), 9 * (1.3 - m.t), 0, 0, Math.PI * 2); ctx.stroke();
    }
    const actors = this.npcs.map(n => ({ a: n, kind: 'mate' })).concat([{ a: this.player, kind: 'me' }]);
    actors.sort((u, v) => u.a.y - v.a.y).forEach(({ a, kind }) => {
      const moving = a.x !== a.tx || a.y !== a.ty;
      drawSoldier(kind, a.x, a.y, 4, moving ? Math.floor(a.walk / 20) : 0, a.face);
    });
    const p = this.player, bob = Math.sin(t * 6) * 4;
    ctx.fillStyle = '#ffd23f'; ctx.strokeStyle = '#2b1d14'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(p.x - 12, p.y - 92 + bob); ctx.lineTo(p.x + 12, p.y - 92 + bob); ctx.lineTo(p.x, p.y - 78 + bob); ctx.closePath(); ctx.fill(); ctx.stroke();
    // 蝴蝶
    if (z.trees !== false) this.fly.forEach((f, i) => {
      const x = f.x + Math.sin(t * 0.7 + f.ph) * 60, y = f.y + Math.sin(t * 1.9 + f.ph) * 18, s = Math.abs(Math.sin(t * 9 + f.ph)) * 7 + 2;
      ctx.fillStyle = ['#ff7aa8', '#ffffff', '#ffd23f'][i % 3]; ctx.fillRect(x - s, y - 4, s, 8); ctx.fillRect(x + 2, y - 4, s, 8);
      ctx.fillStyle = '#2b1d14'; ctx.fillRect(x, y - 4, 2, 9);
    });
    panel(WORLDS_BTN, '#f7e6b5');
    worlds.slice(0, 2).forEach((w, i) => icon(w.icon, WORLDS_BTN.x + 30 + i * 28, WORLDS_BTN.y + 32 + i * 24, 42));
    drawTopRight();
    drawMusicBtn();
    drawFullBtn();
  },
  drawSign(s) {
    const x = s.x, y = SIGN_Y, cx = x + SIGN_W / 2, bob = Math.sin(this.t * 4) * 3 * s.side;
    ctx.fillStyle = '#6b4a2b'; ctx.fillRect(cx - 6, y + 80, 12, SIGN_H - 80);
    ctx.fillStyle = '#c8945a'; rr(x, y, SIGN_W, 88, 10); ctx.fill();
    ctx.lineWidth = 4; ctx.strokeStyle = '#2b1d14'; ctx.stroke();
    icon(s.zone.icon, cx, y + 34, 56);
    icon(s.side < 0 ? 'ui.left' : 'ui.right', cx + bob, y + 72, 38);
  },
  walk(x, y, then, lit) { const p = this.player; p.tx = x; p.ty = y; p.then = then || null; p.lit = lit || null; },
  tap(x, y) {
    if (inside(GEAR_BOX, x, y) || onFullBtn(x, y)) return;
    sfx.tap(); this.nag = 0;
    if (inside(MUSIC_BTN, x, y)) { music.toggle(); return; }
    if (inside(WORLDS_BTN, x, y)) { go('worlds'); return; }
    const s = this.signs.find(s => inside({ x: s.x, y: SIGN_Y, w: SIGN_W, h: SIGN_H }, x, y));
    if (s) { say(s.zone.name); this.walk(s.side < 0 ? 60 : W - 60, 285, () => go('map', { zone: s.zone.id, side: s.side })); return; }
    const b = this.blds.find(b => inside({ x: b.x, y: b.y - 30, w: BW, h: BH + 30 }, x, y));
    if (b) {
      say(b.a.name);
      const to = b.a.entry || { scene: b.a.id };
      this.walk(b.x + BW / 2, b.y < PATH_Y ? 234 : 308, () => go(to.scene, to.opts), b);
      return;
    }
    const n = this.npcs.find(n => Math.abs(x - n.x) < 30 && y < n.y + 10 && y > n.y - 75);
    if (n) { say('你好，战友！'); n.wait = 2; n.tx = n.x; n.ty = n.y; n.face = this.player.x < n.x ? -1 : 1; return; }
    this.walk(clamp(x, 30, W - 30), clamp(y, 234, 306));
    this.marker = { x: this.player.tx, y: this.player.ty, t: 0.5 };
  },
});
})();
