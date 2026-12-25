#!/usr/bin/env node
'use strict';
// 自动试玩：node tools/smoke.js <scene|all|tour|core> [--level 3] [--speed 4] [--shots 目录] [--set id=mars] [--timeout 240]
//   <scene>  1 级（桌面）和 5 级（iPad 比例）各玩到结算，再连续进入 5 次比较内容
//   tour     从标题走一遍所有世界、区和建筑
//   core     检查公共接口（存档、难度、pickFresh、语音、手势、占位跳过）
//   all      以上全部 + 每个活动
// 场景要提供 auto()，返回下一步操作：
//   null                               现在不用操作
//   {x, y}                             点一下；加 hold: 秒 表示按住
//   {path: [[x,y], [x,y], ...], time}  从第一个点拖到最后一个点，time 是秒（默认 0.4）
// 可选 sig()：返回代表“本局内容”的字符串，用来检查 5 次进入不全相同。
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');

const root = path.join(__dirname, '..');
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf('--' + k); return i < 0 ? d : args.splice(i, 2)[1]; };
const onlyLevel = +opt('level', 0), speed = +opt('speed', 4), limit = +opt('timeout', 240);
const shots = path.resolve(opt('shots', '/tmp/smoke-shots')), set = opt('set', '');
const target = args[0];
if (!target) { console.log('用法：node tools/smoke.js <scene|all|tour|core> [--level 1] [--speed 4] [--shots 目录] [--set k=v]'); process.exit(2); }

const SIZES = { pc: { width: 960, height: 540 }, ipad: { width: 1180, height: 820 } };
const MIME = { '.html': 'text/html', '.js': 'text/javascript' };
const server = http.createServer((q, r) => {
  const f = path.join(root, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html'));
  if (!f.startsWith(root) || !fs.existsSync(f)) { r.writeHead(404); r.end(); return; }
  r.writeHead(200, { 'content-type': (MIME[path.extname(f)] || 'application/octet-stream') + '; charset=utf-8' }); r.end(fs.readFileSync(f));
});
const sleep = ms => new Promise(r => setTimeout(r, ms));
let browser, base, failed = 0;
const ok = (good, msg) => { if (!good) failed++; console.log((good ? '  ✓ ' : '  ✗ ') + msg); return good; };

async function open(query, size = 'pc', init) {
  const ctx = await browser.newContext({ viewport: SIZES[size] });
  const page = await ctx.newPage();
  page.errors = [];
  page.on('pageerror', e => page.errors.push(String(e.stack || e)));
  page.on('console', m => { if (['error', 'warning'].includes(m.type()) && !/favicon|404/.test(m.text())) page.errors.push(m.text()); });
  if (init) await page.addInitScript(init);
  await page.goto(base + '/?' + new URLSearchParams(Object.assign({ mute: 1 }, query)));
  await page.waitForFunction(() => window.DEBUG && DEBUG.state && DEBUG.state().scene);
  page.at = async (x, y) => { const b = await page.locator('#game').boundingBox(); return [b.x + x / 960 * b.width, b.y + y / 540 * b.height]; };
  page.act = async a => {
    if (a.path) {
      const pts = a.path, per = (a.time || 0.4) * 1000 / speed / Math.max(1, pts.length - 1);
      await page.mouse.move(...await page.at(...pts[0])); await page.mouse.down();
      for (let i = 1; i < pts.length; i++) { await page.mouse.move(...await page.at(...pts[i]), { steps: 4 }); await sleep(per); }
      await page.mouse.up();
    } else {
      await page.mouse.move(...await page.at(a.x, a.y)); await page.mouse.down();
      if (a.hold) await sleep(a.hold * 1000 / speed);
      await page.mouse.up();
    }
  };
  page.state = () => page.evaluate(() => DEBUG.state());
  page.until = async (fn, arg, ms = 8000) => { try { await page.waitForFunction(fn, arg, { timeout: ms }); return true; } catch (e) { return false; } };
  page.shot = async n => { fs.mkdirSync(shots, { recursive: true }); await page.screenshot({ path: path.join(shots, n + '.png') }); };
  page.close2 = () => ctx.close();
  return page;
}
const extra = () => Object.fromEntries(new URLSearchParams(set));

async function play(scene, level, size) {
  const page = await open(Object.assign({ scene, level, speed }, extra()), size);
  const tag = `${scene}-L${level}-${size}`;
  const info = await page.evaluate(s => ({ exists: !!scenes[s], stub: !!(scenes[s] || {}).stub, auto: !!(scenes[s] || {}).auto, view: activities.some(a => a.id === s && a.medal === false) }), scene);
  if (!info.exists) { ok(false, '没有场景 ' + scene); await page.close2(); return info; }
  if (info.stub || info.view) {
    await sleep(1200); await page.shot(tag);
    ok(!page.errors.length, `${tag}：${info.stub ? '占位场景' : '没有结算的场景'}，能打开` + page.errors.map(e => '\n      ' + e).join(''));
    await page.close2(); return info;
  }
  if (!info.auto) { ok(false, scene + ' 没有 auto()，无法自动试玩'); await page.close2(); return info; }
  const t0 = Date.now(); let n = 0, shot = 0, res = null, lastShot = t0;
  while (Date.now() - t0 < limit * 1000) {
    const s = await page.evaluate(() => Object.assign(DEBUG.state(), { todo: DEBUG.auto() }));
    if (s.result) { res = s.result; break; }
    if (Date.now() - lastShot > 2500 && shot < 8 && !s.fading) { lastShot = Date.now(); await page.shot(`${tag}-${++shot}`); }
    if (s.todo) { await page.act(s.todo); n++; }
    await sleep(25);
  }
  if (res) { await sleep(700); await page.shot(tag + '-end'); }
  ok(res, `${tag}：${res ? `玩到结算，${res.stars} 颗星，操作 ${n} 次，约 ${Math.round((Date.now() - t0) / 1000 * speed)} 秒游戏时间` : `${limit} 秒内没有结算（操作了 ${n} 次）`}`);
  ok(!page.errors.length, `${tag}：控制台无报错` + [...new Set(page.errors)].map(e => '\n      ' + e).join(''));
  await page.close2();
  return info;
}
async function variety(scene) {
  const page = await open(Object.assign({ scene, speed }, extra()));
  if (!await page.evaluate(s => !!scenes[s].sig, scene)) { console.log('  - ' + scene + ' 没有 sig()，跳过“5 次内容不同”检查'); await page.close2(); return; }
  const got = [];
  for (let i = 0; i < 5; i++) {
    if (i) { await page.evaluate(s => go(s, DEBUG.opts), scene); await sleep(100); }
    await page.until(() => !DEBUG.state().fading);
    await sleep(4000 / speed);
    got.push(await page.evaluate(s => String(scenes[s].sig()), scene));
  }
  ok(new Set(got).size > 1, `${scene}：进入 5 次有 ${new Set(got).size} 种内容`);
  await page.act({ x: 55, y: 53 });
  ok(await page.until(() => DEBUG.state().scene === 'map'), scene + '：主页按钮能回地图');
  await page.close2();
}
async function one(scene) {
  console.log('\n' + scene);
  const runs = onlyLevel ? [[onlyLevel, 'pc'], [onlyLevel, 'ipad']] : [[1, 'pc'], [5, 'ipad']];
  let info;
  for (const [l, s] of runs) { info = await play(scene, l, s); if (info.stub || info.view) break; }
  if (info.exists && !info.stub && !info.view) await variety(scene);
}

async function tour() {
  console.log('\n地图');
  const page = await open({ speed }, 'ipad');
  const tap = (x, y) => page.act({ x, y });
  const settled = s => page.until(n => { const t = DEBUG.state(); return t.scene === n && !t.fading; }, s);
  await sleep(300); await page.shot('map-title');
  await tap(480, 485); ok(await settled('worlds'), '标题 → 世界选择');
  const list = await page.evaluate(() => worlds.map(w => ({ id: w.id, zones: w.zones.map(z => z.id) })));
  await sleep(200); await page.shot('map-worlds');
  for (const w of list) {
    const c = await page.evaluate(id => { const c = scenes.worlds.cards.find(c => c.world.id === id); return [c.x + c.w / 2, c.y + c.h / 2]; }, w.id);
    await tap(...c); await settled('map');
    for (let i = 0; i < w.zones.length; i++) {
      const z = await page.evaluate(() => scenes.map.zone.id);
      ok(z === w.zones[i], `${w.id} 世界的第 ${i + 1} 区：${z}`);
      await sleep(250); await page.shot('map-' + z);
      for (const b of await page.evaluate(() => scenes.map.blds.map(b => ({ id: b.a.id, x: b.x + 85, y: b.y + 40 })))) {
        await tap(b.x, b.y);
        const went = await page.until(id => { const t = DEBUG.state(); return t.activity === id && t.scene !== 'map' && !t.fading; }, b.id);
        const at = await page.state();
        ok(went, `点 ${b.id} → ${at.scene}`);
        await tap(55, 53); if (!await settled('map')) ok(false, '主页按钮没有回到地图');
      }
      if (w.zones.length > 1) { await tap(910, 250); await page.until(o => scenes.map.zone.id !== o && !DEBUG.state().fading, z); }
    }
    await tap(55, 53); ok(await settled('worlds'), '左上角回世界选择');
  }
  // 全屏按钮；世界选择页和地图上的齿轮
  const full = () => page.evaluate(() => !!document.fullscreenElement);
  await tap(902, 482); await sleep(500);
  ok(await full() && (await page.state()).scene === 'worlds', '点全屏按钮进入全屏，仍在原页面');
  await tap(902, 482); await sleep(500); ok(!await full(), '再点一次退出全屏');
  await page.evaluate(() => go('map', { zone: 'field' })); await settled('map');
  await tap(918, 38); await sleep(300);
  ok((await page.state()).scene === 'map', '短按齿轮没有反应');
  await page.act({ x: 918, y: 38, hold: 4 }); ok(await settled('parent'), '长按齿轮进入家长设置');
  ok(!page.errors.length, '控制台无报错' + [...new Set(page.errors)].map(e => '\n      ' + e).join(''));
  await page.close2();
}

async function core() {
  console.log('\n公共接口');
  // 旧存档升级（不带调试参数，用正式存档键）
  let page = await open({}, 'pc', () => localStorage.setItem('xiaoxiao-tezhongbing-v1', JSON.stringify({ stars: 37, best: { run: 3, canteen: 2 }, music: false })));
  let r = await page.evaluate(() => { persist(); return JSON.parse(localStorage.getItem('xiaoxiao-tezhongbing-v1')); });
  ok(r.stars === 37 && r.best.run === 3 && r.best.canteen === 2 && r.music === false && r.lv && r.pantry && r.settings.voice === true, '旧存档的星星、成绩、音乐开关都保留，新字段补齐');
  await page.close2();

  page = await open({ scene: 'map', seed: 7, speed: 4 });
  r = await page.evaluate(() => {
    const out = {}, list = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    let clash = 0, prev = [];
    for (let i = 0; i < 40; i++) { const g = pickFresh('t', list, 3); if (g.some(v => prev.flat().includes(v)) || new Set(g).size !== 3) clash++; prev = [g, ...prev].slice(0, 2); }
    out.clash = clash;
    out.single = typeof pickFresh('u', list) === 'number' && Array.isArray(pickFresh('u', list, 1));
    out.small = pickFresh('v', ['a', 'b'], 5).length === 2;
    pantry.add('carrot', 2);
    out.pantry = pantry.take('carrot', 3) === false && pantry.take('carrot') === true && pantry.count('carrot') === 1;
    return out;
  });
  ok(!r.clash && r.single && r.small, 'pickFresh：40 次都避开最近两次；数量不够时不出错');
  ok(r.pantry, 'pantry 加、扣、不够不扣');

  // 难度：两次 3 星升级，两次 1 星降级
  r = await page.evaluate(async () => {
    const wait = f => new Promise(res => { const id = setInterval(() => { if (f()) { clearInterval(id); res(); } }, 10); });
    const lv = [];
    for (const stars of [3, 3, 3, 2, 3, 3, 1, 1, 1, 1, 1, 1]) {
      go('run'); await wait(() => DEBUG.state().scene === 'run' && !DEBUG.state().fading);
      done({ title: '测试', stars }); lv.push(level('run'));
      go('map'); await wait(() => DEBUG.state().scene === 'map' && !DEBUG.state().fading);
    }
    return { lv: lv.join(''), plays: save.plays.run, count: save.playCount, stars: save.stars };
  });
  ok(r.lv === '122223322111', '难度升降：' + r.lv);
  ok(r.plays === 12 && r.count === 12 && r.stars === 23, '次数和星星累计');

  // 串联、占位跳过、语音回调、手势
  r = await page.evaluate(async () => {
    const wait = (f, ms = 6000) => new Promise(res => { const t0 = performance.now(), id = setInterval(() => { if (f() || performance.now() - t0 > ms) { clearInterval(id); res(); } }, 10); });
    const out = {}, ev = [];
    const at = s => () => DEBUG.state().scene === s && !DEBUG.state().fading;
    let got;
    defStub('t.stub', '测试', 'ui.star');
    defScene('t.a', { enter() {}, draw() {} });
    defScene('t.b', { enter(o) { got = o; }, draw() {}, down: (x, y) => ev.push('d'), move: () => ev.push('m'), up: (x, y, c) => ev.push(c ? 'c' : 'u') });
    const stars = save.stars;
    go('t.stub', { next: { scene: 't.a', opts: { next: { scene: 't.stub', opts: { next: { scene: 't.b', opts: { k: 1 } } } } } } });
    await wait(at('t.a')); out.skip = DEBUG.state().scene === 't.a';
    done({ stars: 2, mistakes: 4 }); await wait(at('t.b'));
    out.chain = got && got.k === 1 && got.prev.scene === 't.a' && got.prev.stars === 2 && got.prev.mistakes === 4 && save.stars === stars;
    // then：说完、排队、被打断都要触发一次
    const log = [];
    say('第一句', { then: () => log.push('a') }); say('第二句', { queue: true, then: () => log.push('b') });
    await wait(() => log.length === 2); out.queue = log.join('') === 'ab';
    say('一句会被打断的话', { then: () => log.push('c') }); say('打断', { then: () => log.push('d') });
    await wait(() => log.length === 4); await new Promise(r => setTimeout(r, 300));
    out.cut = log.length === 4 && log.includes('c') && log.includes('d');
    say('换场景后不该触发', { then: () => log.push('x') }); go('t.a'); await wait(at('t.a')); await new Promise(r => setTimeout(r, 1200));
    out.gone = !log.includes('x');
    go('t.b'); await wait(at('t.b')); ev.length = 0; window.__ev = ev;
    return out;
  });
  ok(r.skip && r.chain, '占位场景自动跳过；串联带上 prev，不重复计星');
  ok(r.queue && r.cut && r.gone, 'say 的 then：排队、被打断都触发一次，换场景后不触发');
  await page.mouse.move(400, 300); await page.mouse.down(); await page.mouse.move(700, 300, { steps: 5 }); await page.mouse.move(1200, 300); await page.mouse.up();
  r = await page.evaluate(() => __ev.join(''));
  ok(/^dm+u$/.test(r), '按下、拖动、滑出画面松手：' + r);
  await page.mouse.move(400, 300); await page.mouse.down();
  await page.evaluate(() => done({ stars: 3 })); r = await page.evaluate(() => __ev.join('')); await page.mouse.up();
  ok(/uc?dc$/.test(r) || r.endsWith('dc'), '拖动中途结算会收到取消的 up');
  ok(!page.errors.length, '控制台无报错' + page.errors.map(e => '\n      ' + e).join(''));
  await page.close2();

  // 场景出错不卡死
  page = await open({ scene: 'map', speed: 4 });
  await page.evaluate(() => { defScene('t.bad', { enter() {}, draw() { throw new Error('故意出错'); } }); go('t.bad'); });
  await page.until(() => DEBUG.state().scene === 't.bad');
  ok(await page.until(() => DEBUG.state().scene === 'map' && !DEBUG.state().fading), '场景一直出错时自动回地图');
  await page.close2();

  // 开声音：音频时钟在走，持续音效能开关，从后台回来能恢复
  page = await open({ scene: 'map', mute: 0, speed: 1 });
  await page.act({ x: 480, y: 270 });
  r = await page.evaluate(async () => {
    const ac = audio(), zz = ms => new Promise(r => setTimeout(r, ms)), out = {};
    await zz(300); out.run = ac.state;
    ['heli', 'rocket', 'wind', 'water'].forEach(n => { const l = sfxLoop(n); l.set(0.5); l.stop(); l.stop(); });
    await ac.suspend(); document.dispatchEvent(new Event('visibilitychange')); await zz(300); out.back = ac.state;
    return out;
  });
  ok(r.run === 'running' && r.back === 'running' && !page.errors.length, '声音能播放，切回来后恢复' + page.errors.map(e => '\n      ' + e).join(''));
  await page.close2();
}

(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  base = 'http://127.0.0.1:' + server.address().port;
  browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  try {
    if (target === 'core' || target === 'all') await core();
    if (target === 'tour' || target === 'all') await tour();
    if (target === 'all') {
      const page = await open({ scene: 'map' }); const ids = await page.evaluate(() => activities.map(a => a.id)); await page.close2();
      for (const id of ids) await one(id);
    } else if (target !== 'core' && target !== 'tour') await one(target);
  } finally { await browser.close(); server.close(); }
  console.log(failed ? `\n${failed} 项没通过` : '\n全部通过', '  截图：' + shots);
  process.exit(failed ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
