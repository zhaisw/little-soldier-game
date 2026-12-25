'use strict';
// 光荣榜和家长设置。
// 光荣榜：按世界、区分页，活动奖牌、行星徽章、菜园菜篮、歌曲贴纸墙；军衔 8 级，升级有动画。
// 家长设置：长按右上角齿轮 3 秒进入。游戏难度（固定或自动）、音乐音量、语音开关、清空存档（二次确认）。
(() => {
defActivity({ id: 'medals', name: '光荣榜', icon: 'act.medals', zone: 'camp', order: 4, roof: '#e8322b', medal: false });

// 齿轮图标（家长设置入口）
defIcon('ui.gear', [
  '.....gggg.....', '.gg..gwwg..gg.', '.gwggwwwwggwg.', '..gwwwwwwwwg..', '..gwwgggwwwg..', 'ggwwg...gwwwgg', 'gwwwg...gwwwwg',
  'gwwwg...gwwwwg', 'ggwwg...gwwwgg', '..gwwgggwwwg..', '..gwwwwwwwwg..', '.gwggwwwwggwg.', '.gg..gwwg..gg.', '.....gggg.....',
]);

const MEDAL = [
  { c: '#cfcfcf', s: '#999', name: '' }, { c: '#cd7f32', s: '#8a5222', name: '铜' },
  { c: '#e0e0e0', s: '#8a8a8a', name: '银' }, { c: '#ffd23f', s: '#b8860b', name: '金' },
];
// 军衔：按累计星星数升级，共 8 级
const RANKS = [
  { n: 0, name: '新兵' }, { n: 5, name: '列兵' }, { n: 12, name: '上等兵' }, { n: 20, name: '小班长' },
  { n: 30, name: '班长' }, { n: 45, name: '排长' }, { n: 65, name: '连长' }, { n: 90, name: '特种兵队长' },
];
const rankOf = stars => { let r = 0; RANKS.forEach((k, i) => { if (stars >= k.n) r = i; }); return r; };

const PLANETS = [
  { id: 'mercury', name: '水星', c: '#9a9a9a' }, { id: 'venus', name: '金星', c: '#e8c35a' },
  { id: 'earth', name: '地球', c: '#3f8fd6' }, { id: 'mars', name: '火星', c: '#d4623a' },
  { id: 'jupiter', name: '木星', c: '#d9a06a' }, { id: 'saturn', name: '土星', c: '#e6d19a' },
  { id: 'uranus', name: '天王星', c: '#8fd6d6' }, { id: 'neptune', name: '海王星', c: '#3d5fc4' },
];

// 所有有奖牌的活动，按世界、区的顺序
const games = () => worlds.flatMap(w => w.zones).flatMap(z => activities.filter(a => a.zone === z.id && a.medal !== false));
const goldCount = () => games().filter(a => (save.best[a.id] || 0) >= 3).length;
const hit = (r, x, y) => inside(r, x, y);

// 光荣榜的页：每个区一页，军营世界最后加一页歌曲贴纸墙
function buildPages() {
  const pages = [];
  worlds.forEach(w => {
    w.zones.forEach(z => pages.push({ kind: 'zone', zone: z }));
    if (w.id === 'army') pages.push({ kind: 'stickers', zone: { id: 'stickers', name: '歌曲贴纸墙', icon: 'act.band' } });
  });
  return pages;
}
const cardPos = i => ({ cx: 200 + (i % 4) * 170, cy: i < 4 ? 226 : 386 });
const PLANET_POS = i => ({ cx: 120 + i * 110, cy: 350 });
const VEG_POS = i => ({ cx: 150 + i * 140, cy: 380 });
const STICKER_POS = i => ({ cx: 170 + (i % 5) * 150, cy: 214 + Math.floor(i / 5) * 150 });
const ARROW_L = { x: 0, y: 230, w: 100, h: 120 }, ARROW_R = { x: W - 100, y: 230, w: 100, h: 120 };
const GEAR = { x: W - 110, y: 0, w: 110, h: 110 };
const SONG_SHOW = 10;

const UP_COLORS = ['#ffd23f', '#e8322b', '#4f9a3a', '#f7e6b5', '#3f8fd6'];

defScene('medals', {
  t: 0, p: 0, pages: [], rankUp: null,
  enter() {
    this.t = 0; this.p = 0; this.rankUp = null;
    this.pages = buildPages();
    const cur = rankOf(save.stars);
    const seen = save.medals && typeof save.medals.rank === 'number' ? save.medals.rank : cur;
    if (cur > seen) this.rankUp = { t: 0, beat: -1, rank: RANKS[cur].name };
    save.medals = Object.assign({}, save.medals, { rank: cur }); persist();
    if (this.rankUp) say('升级啦！你现在是' + RANKS[cur].name + '！');
    else say('这是你的光荣榜！你有' + save.stars + '颗星星，' + goldCount() + '块金牌！你是' + RANKS[cur].name + '！');
  },
  update(dt) {
    this.t += dt;
    const u = this.rankUp; if (!u) return;
    u.t += dt;
    const beat = Math.floor(u.t / 0.5);
    if (beat > u.beat && u.t < 4) {   // 每半秒放一次彩带
      u.beat = beat;
      burst(W / 2 + rand(-300, 300), rand(90, 260), UP_COLORS, 24);
      starBurst(W / 2 + rand(-260, 260), rand(120, 300));
      if (beat % 2 === 0) sfx.win();
    }
    if (u.t >= 4) this.rankUp = null;
  },
  draw() {
    ctx.fillStyle = '#7a1d12'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#8f2618';
    for (let i = 0; i < 12; i++) { ctx.beginPath(); ctx.moveTo(W / 2, 130); ctx.arc(W / 2, 130, 900, i * Math.PI / 6 + this.t * 0.1, i * Math.PI / 6 + Math.PI / 12 + this.t * 0.1); ctx.fill(); }

    text('光荣榜', W / 2, 46, 40, '#ffd23f');
    icon('ui.gear', GEAR.x + 55, 50, 56, { alpha: 0.9 });

    // 军衔行：星星数、当前军衔、离下一级还差几颗
    const r = rankOf(save.stars), next = RANKS[r + 1];
    starShape(W / 2 - 200, 98, 16);
    text(save.stars + ' 颗星星 · ' + RANKS[r].name + (next ? '（再攒 ' + (next.n - save.stars) + ' 颗升' + next.name + '）' : '（最高军衔！）'), W / 2 - 176, 100, 24, '#fff', 'left');

    if (!this.pages.length) return;
    const p = this.pages[this.p];
    icon(p.zone.icon, W / 2 - 170, 136, 40);
    text(p.zone.name, W / 2 - 130, 137, 30, '#fff', 'left');
    if (this.pages.length > 1) {
      text((this.p + 1) + ' / ' + this.pages.length, W / 2 + 200, 137, 22, '#ffd23f');
      icon('ui.left', 52, 290, 64); icon('ui.right', W - 52, 290, 64);
    }

    if (p.kind === 'stickers') this.drawStickers();
    else this.drawZone(p.zone);

    if (this.rankUp) {
      const u = this.rankUp, k = Math.min(1, u.t * 4), wv = 540 * k;
      ctx.fillStyle = 'rgba(0,0,0,0.25)'; rr(W / 2 - wv / 2, 262, wv, 130, 24); ctx.fill();
      ctx.fillStyle = '#ffd23f'; rr(W / 2 - wv / 2, 256, wv, 130, 24); ctx.fill();
      ctx.lineWidth = 5; ctx.strokeStyle = '#2b1d14'; ctx.stroke();
      if (k >= 1) {
        text('升级啦！', W / 2, 300, 44, '#7a1d12', 'center', null);
        text(u.rank, W / 2, 352, 40, '#2b1d14', 'center', null);
      }
    }
  },
  drawZone(zone) {
    const items = games().filter(a => a.zone === zone.id);
    items.forEach((a, i) => {
      const { cx, cy } = cardPos(i);
      const b = save.best[a.id] || 0, m = MEDAL[b];
      ctx.fillStyle = '#e8322b'; ctx.fillRect(cx - 14, cy - 64, 12, 30); ctx.fillStyle = '#ffd23f'; ctx.fillRect(cx + 2, cy - 64, 12, 30);
      ctx.fillStyle = m.c; ctx.beginPath(); ctx.arc(cx, cy, 40, 0, Math.PI * 2); ctx.fill();
      ctx.lineWidth = 5; ctx.strokeStyle = m.s; ctx.stroke();
      if (b) icon(a.icon, cx, cy, 48); else text('?', cx, cy, 44, '#999', 'center', null);
      text(a.name, cx, cy + 58, 20, '#fff');
    });
    if (zone.id === 'space') {
      PLANETS.forEach((pl, i) => {
        const { cx, cy } = PLANET_POS(i), n = (save.planets || {})[pl.id] || 0;
        ctx.fillStyle = n ? pl.c : '#555'; ctx.beginPath(); ctx.arc(cx, cy, 28, 0, Math.PI * 2); ctx.fill();
        ctx.lineWidth = 4; ctx.strokeStyle = '#2b1d14'; ctx.stroke();
        if (!n) text('?', cx, cy, 30, '#bbb', 'center', null);
        if (n && hasIcon('launch.medal')) icon('launch.medal', cx, cy, 36);
        text(pl.name, cx, cy + 46, 20, '#fff');
      });
      const astro = !!((save.space || {}).astronaut);
      if (astro && hasIcon('launch.medal')) icon('launch.medal', 860, 226, 64);
      else if (astro) { starShape(860, 226, 26); }
    }
    if (zone.id === 'farm') {
      Object.keys(VEG).forEach((k, i) => {
        const { cx, cy } = VEG_POS(i), v = VEG[k];
        icon(v.icon, cx, cy, 60);
        text(v.name + ' ' + pantry.count(k) + v.unit, cx, cy + 48, 20, '#fff');
      });
    }
  },
  drawStickers() {
    const songs = (typeof SONGS !== 'undefined' ? SONGS : []).slice(0, SONG_SHOW);
    songs.forEach((s, i) => {
      const { cx, cy } = STICKER_POS(i), got = !!(save.stickers || {})[s.id];
      ctx.fillStyle = got ? '#fff7d6' : 'rgba(0,0,0,0.3)';
      ctx.beginPath(); ctx.arc(cx, cy, 46, 0, Math.PI * 2); ctx.fill();
      ctx.lineWidth = 4; ctx.strokeStyle = got ? '#b8860b' : '#555'; ctx.stroke();
      if (hasIcon(s.icon)) icon(s.icon, cx, cy, 56, { alpha: got ? 1 : 0.25 });
      if (got) starShape(cx + 34, cy - 34, 12);
      else icon('ui.lock', cx + 34, cy - 34, 26);
      text(s.name, cx, cy + 60, 20, '#fff');
    });
  },
  tap(x, y) {
    if (!this.pages.length) return;
    if (hit(ARROW_L, x, y) && this.pages.length > 1) { this.p = (this.p + this.pages.length - 1) % this.pages.length; sfx.tap(); say(this.pages[this.p].zone.name); return; }
    if (hit(ARROW_R, x, y) && this.pages.length > 1) { this.p = (this.p + 1) % this.pages.length; sfx.tap(); say(this.pages[this.p].zone.name); return; }
    const p = this.pages[this.p];
    if (p.kind === 'stickers') {
      ((typeof SONGS !== 'undefined' ? SONGS : []).slice(0, SONG_SHOW)).forEach((s, i) => {
        const { cx, cy } = STICKER_POS(i);
        if (Math.hypot(cx - x, cy - y) < 60) say((save.stickers || {})[s.id] ? s.name + '，贴纸拿到啦！' : s.name + '，还没有贴纸，多唱几次吧！');
      });
      return;
    }
    games().filter(a => a.zone === p.zone.id).forEach((a, i) => {
      const { cx, cy } = cardPos(i);
      if (Math.hypot(cx - x, cy - y) < 60) {
        const b = save.best[a.id] || 0;
        say(b ? a.name + '，' + MEDAL[b].name + '牌！' : a.name + '，还没有奖牌，去玩一玩吧！');
      }
    });
    if (p.zone.id === 'space') PLANETS.forEach((pl, i) => {
      const { cx, cy } = PLANET_POS(i);
      if (Math.hypot(cx - x, cy - y) < 40) say((save.planets || {})[pl.id] ? pl.name + '，你去过啦！' : pl.name + '，还没有去过，快去看看！');
    });
    if (p.zone.id === 'farm') Object.keys(VEG).forEach((k, i) => {
      const { cx, cy } = VEG_POS(i);
      if (Math.hypot(cx - x, cy - y) < 50) say('菜篮里有' + pantry.count(k) + VEG[k].unit + VEG[k].name + '。');
    });
  },
});

// ---------- 家长设置 ----------
const TABS = [{ id: 'level', label: '游戏难度', x: 150 }, { id: 'sound', label: '声音', x: 390 }, { id: 'reset', label: '清空存档', x: 630 }];
const LV_PER_PAGE = 5;
const VOLS = [{ v: 0, label: '静音' }, { v: 1 / 3, label: '小' }, { v: 2 / 3, label: '中' }, { v: 1, label: '大' }];
const levelRows = () => activities.filter(a => a.medal !== false);

defScene('parent', {
  menu: true, tab: 'level', lvPage: 0, wipe: false, from: 'map',
  enter(opts) {
    this.tab = 'level'; this.lvPage = 0; this.wipe = false;
    this.from = (opts && opts.from) || 'map';
    say('家长设置。');
  },
  draw() {
    sky('#cde8f5', '#f7e6b5');
    text('家长设置', W / 2, 52, 40, '#7a1d12', 'center', null);
    button({ x: 14, y: 14, w: 150, h: 70, label: '返回', icon: 'ui.left', color: '#8a5a2b', size: 28 });
    TABS.forEach(t => button({ x: t.x, y: 100, w: 180, h: 56, label: t.label, color: this.tab === t.id ? '#4f9a3a' : '#8a5a2b', size: 24 }));
    if (this.tab === 'level') this.drawLevel();
    else if (this.tab === 'sound') this.drawSound();
    else this.drawReset();
  },
  drawLevel() {
    const rows = levelRows(), pages = Math.max(1, Math.ceil(rows.length / LV_PER_PAGE));
    this.lvPage = clamp(this.lvPage, 0, pages - 1);
    rows.slice(this.lvPage * LV_PER_PAGE, this.lvPage * LV_PER_PAGE + LV_PER_PAGE).forEach((a, i) => {
      const y = 172 + i * 50, fixed = save.settings.fixedLv[a.id];
      text(a.name + '（现在' + level(a.id) + '级）', 40, y + 20, 24, '#2b1d14', 'left', null);
      ['自动', 1, 2, 3, 4, 5].forEach((v, k) => {
        const on = v === '自动' ? !fixed : fixed === v;
        button({ x: 360 + k * 98, y, w: 90, h: 40, label: String(v), color: on ? '#4f9a3a' : '#8a5a2b', size: 22 });
      });
    });
    button({ x: 190, y: 444, w: 170, h: 50, label: '上一页', color: '#8a5a2b', size: 22 });
    text((this.lvPage + 1) + ' / ' + pages, W / 2, 470, 24, '#2b1d14', 'center', null);
    button({ x: 600, y: 444, w: 170, h: 50, label: '下一页', color: '#8a5a2b', size: 22 });
  },
  drawSound() {
    text('音乐音量', W / 2, 190, 32, '#2b1d14', 'center', null);
    VOLS.forEach((o, k) => {
      const on = Math.abs(save.settings.musicVol - o.v) < 0.1;
      button({ x: 150 + k * 180, y: 214, w: 150, h: 80, label: o.label, color: on ? '#4f9a3a' : '#8a5a2b', size: 28 });
    });
    text('语音提示（读出来的声音）', W / 2, 352, 32, '#2b1d14', 'center', null);
    button({ x: W / 2 - 160, y: 378, w: 320, h: 80, label: save.settings.voice ? '语音：开' : '语音：关', color: save.settings.voice ? '#4f9a3a' : '#8a5a2b', size: 28 });
  },
  drawReset() {
    if (!this.wipe) {
      button({ x: W / 2 - 220, y: 230, w: 440, h: 100, label: '清空所有星星', color: '#e8322b', size: 34 });
      text('清空后要从头开始玩哦', W / 2, 380, 26, '#2b1d14', 'center', null);
      return;
    }
    text('确定要清空所有星星和奖牌吗？', W / 2, 230, 34, '#7a1d12', 'center', null);
    button({ x: 180, y: 290, w: 280, h: 100, label: '确定清空', color: '#e8322b', size: 30 });
    button({ x: 500, y: 290, w: 280, h: 100, label: '不清空', color: '#4f9a3a', size: 30 });
  },
  tap(x, y) {
    if (hit({ x: 14, y: 14, w: 150, h: 70 }, x, y)) { sfx.tap(); go(this.from === 'parent' ? 'map' : this.from); return; }
    const tab = TABS.find(t => hit({ x: t.x, y: 100, w: 180, h: 56 }, x, y));
    if (tab) { sfx.tap(); this.tab = tab.id; this.wipe = false; return; }
    if (this.tab === 'level') return this.tapLevel(x, y);
    if (this.tab === 'sound') return this.tapSound(x, y);
    this.tapReset(x, y);
  },
  tapLevel(x, y) {
    const rows = levelRows(), pages = Math.max(1, Math.ceil(rows.length / LV_PER_PAGE));
    if (hit({ x: 190, y: 444, w: 170, h: 50 }, x, y)) { this.lvPage = (this.lvPage + pages - 1) % pages; sfx.tap(); return; }
    if (hit({ x: 600, y: 444, w: 170, h: 50 }, x, y)) { this.lvPage = (this.lvPage + 1) % pages; sfx.tap(); return; }
    rows.slice(this.lvPage * LV_PER_PAGE, this.lvPage * LV_PER_PAGE + LV_PER_PAGE).forEach((a, i) => {
      const y0 = 172 + i * 50;
      ['自动', 1, 2, 3, 4, 5].forEach((v, k) => {
        if (!hit({ x: 360 + k * 98, y: y0, w: 90, h: 40 }, x, y)) return;
        if (v === '自动') delete save.settings.fixedLv[a.id]; else save.settings.fixedLv[a.id] = v;
        persist(); sfx.tap();
        say(v === '自动' ? a.name + '，难度自动变化。' : a.name + '，固定' + v + '级。');
      });
    });
  },
  tapSound(x, y) {
    VOLS.forEach((o, k) => {
      if (!hit({ x: 150 + k * 180, y: 214, w: 150, h: 80 }, x, y)) return;
      save.settings.musicVol = o.v; persist(); sfx.tap();
    });
    if (hit({ x: W / 2 - 160, y: 378, w: 320, h: 80 }, x, y)) {
      save.settings.voice = !save.settings.voice; persist(); sfx.tap();
      if (save.settings.voice) say('语音打开啦。');
    }
  },
  tapReset(x, y) {
    if (!this.wipe) {
      if (hit({ x: W / 2 - 220, y: 230, w: 440, h: 100 }, x, y)) { this.wipe = true; sfx.tap(); }
      return;
    }
    if (hit({ x: 180, y: 290, w: 280, h: 100 }, x, y)) { resetSave(); say('存档已清空。'); go('title'); return; }
    if (hit({ x: 500, y: 290, w: 280, h: 100 }, x, y)) { this.wipe = false; sfx.tap(); }
  },
});

// ---------- 长按右上角齿轮 3 秒进入家长设置 ----------
// 只在标题、地图等菜单画面和光荣榜里生效；在游戏里不会误触发
let hold = null;
const canvasPos = e => {
  const r = cv.getBoundingClientRect();
  return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H];
};
cv.addEventListener('pointerdown', e => {
  const name = currentScene(), s = scenes[name];
  if (!s || name === 'parent' || !(s.menu === true || name === 'medals')) return;
  const [x, y] = canvasPos(e);
  if (hit(GEAR, x, y)) hold = { id: e.pointerId, t: 0, x, y, scene: name };
}, { passive: true });
addEventListener('pointermove', e => {
  if (!hold || e.pointerId !== hold.id) return;
  const [x, y] = canvasPos(e);
  if (Math.hypot(x - hold.x, y - hold.y) > 30) hold = null;
});
['pointerup', 'pointercancel'].forEach(ev => addEventListener(ev, e => {
  if (hold && e.pointerId === hold.id) hold = null;
}));
onTick(dt => {
  if (!hold) return;
  if (currentScene() !== hold.scene) { hold = null; return; }
  hold.t += dt;
  if (hold.t >= 3) { const from = hold.scene; hold = null; go('parent', { from }); }
});
})();
