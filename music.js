'use strict';
// 音乐播放器：旋律 + 低音 + 小鼓三轨，用 AudioContext 时间提前排音（静音时用游戏时间走拍子）。
//   music.play(songId, {loop, onBeat(拍号), onEnd, from, to})   music.stop()   music.toggle() 背景音乐开关
//   music.pos() 现在唱到第几拍（没在放时是 -1）   music.freq(度数)   music.note(度数, 秒) 按键用的单音
(() => {
const DEG = [0, 261.6, 293.7, 329.6, 349.2, 392, 440, 493.9];
const freq = d => { const n = Math.abs(d) % 10; return DEG[n] * (d < 0 ? 0.5 : d > 10 ? 2 : 1); };
const AHEAD = 0.2;   // 提前排多少秒

// 自编的背景进行曲：标题、世界、地图和光荣榜
const BGM = {
  id: 'bgm', bpm: 140, beats: 4, chords: [1, 1, 4, 1], vol: 0.3,
  notes: [5, 0, 5, 3, 1, 0, 3, 5, 6, 0, 6, 5, 3, 0, 0, 0, 5, 0, 5, 3, 2, 0, 3, 2, 1, 0, 1, 0, 0, 0, 0, 0].map(d => [d, 0.5]),
};
const BGM_SCENES = ['title', 'worlds', 'map', 'medals'];

let noise = null;
function voice(out, f, t, dur, type, vol) {
  const ac = out.context, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.value = f;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.015);
  g.gain.setValueAtTime(vol, t + dur * 0.5);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + 0.02);
}
function drum(out, t, strong) {
  const ac = out.context;
  if (!noise) {
    noise = ac.createBuffer(1, ac.sampleRate * 0.2, ac.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ac.sampleRate * 0.025));
  }
  const s = ac.createBufferSource(), g = ac.createGain();
  s.buffer = noise; g.gain.value = strong ? 0.07 : 0.03; s.connect(g); g.connect(out); s.start(t);
  if (strong) voice(out, 75, t, 0.12, 'sine', 0.12);
}

// 把一首歌变成按时间排好的事件
function events(song, from, to) {
  const ev = [], v = song.vol || 1;
  let at = 0;
  for (const [d, len] of song.notes) {
    if (d && at >= from - 1e-6 && at < to - 1e-6) ev.push({ at: at - from, len, d, f: freq(d) * 2, type: 'triangle', vol: 0.11 * v, lead: true });
    at += len;
  }
  for (let b = Math.ceil(from); b < to - 1e-6; b++) {
    const inBar = b % song.beats, root = (song.chords || [])[Math.floor(b / song.beats)];
    if (root) {
      // 小节第一拍弹根音，中间弹五度
      if (inBar === 0) ev.push({ at: b - from, len: 0.9, f: DEG[root] / 2, type: 'triangle', vol: 0.09 * v });
      else if (inBar === 2) ev.push({ at: b - from, len: 0.8, f: DEG[root] / 2 * (root <= 4 ? 1.5 : 0.75), type: 'triangle', vol: 0.07 * v });
    }
    ev.push({ at: b - from, drum: true, strong: inBar === 0, v });
  }
  return ev.sort((a, b) => a.at - b.at);
}

function start(song, opts) {
  const from = opts.from || 0;
  const total = song.notes.reduce((s, n) => s + n[1], 0), to = Math.min(opts.to || total, total);
  return { song, opts, ev: events(song, from, to), len: to - from, pos: -0.1, beat: -1, i: 0, t0: null, out: null };
}
function hush(m) {
  if (!m || !m.out) return;
  const g = m.out, ac = g.context;
  g.gain.setTargetAtTime(0, ac.currentTime, 0.03);
  setTimeout(() => g.disconnect(), 300);
}
// 走一帧；放完返回 true
function advance(m, dt) {
  const bps = m.song.bpm / 60, ac = audio();
  if (ac && ac.state === 'running') {
    if (m.t0 === null) { m.t0 = ac.currentTime - m.pos / bps; m.out = ac.createGain(); m.out.connect(bus('music')); }
    m.pos = (ac.currentTime - m.t0) * bps;
  } else { m.pos += dt * bps; }
  // 静音时不排音，但事件照样往前走
  while (m.i < m.ev.length && m.ev[m.i].at <= m.pos + AHEAD * bps) {
    const e = m.ev[m.i++];
    if (!m.out || e.at < m.pos - 0.25) continue;
    const t = Math.max(ac.currentTime, m.t0 + e.at / bps);
    if (e.drum) drum(m.out, t, e.strong);
    else {
      voice(m.out, e.f, t, e.len / bps * 0.92, e.type, e.vol);
      if (e.lead) voice(m.out, e.f * 2, t, Math.min(0.2, e.len / bps), 'sine', e.vol * 0.25);
    }
  }
  return m.pos >= m.len;
}

let now = null, bgm = null;
const music = {
  play(songId, opts = {}) {
    hush(now); now = null;
    const song = SONGS.find(s => s.id === songId);
    if (!song) { console.warn('music.play: 没有这首歌 ' + songId); return; }
    now = start(song, opts); now.scene = currentScene();
  },
  stop() { hush(now); now = null; },
  pos() { return now ? now.pos : -1; },
  freq,
  note(d, dur = 0.45) { tone(freq(d) * 2, dur, 'triangle', 0.13); tone(freq(d) * 4, dur * 0.4, 'sine', 0.03); },
  toggle() {
    save.music = !save.music; persist();
    say(save.music ? '音乐打开' : '音乐关掉');
  },
};
window.music = music;

onTick(dt => {
  const wantBgm = !now && save.music && BGM_SCENES.includes(currentScene());
  if (!wantBgm && bgm) { hush(bgm); bgm = null; }
  if (now) {
    const m = now;
    if (m.scene !== currentScene()) { music.stop(); return; }
    const over = advance(m, dt);
    while (m.beat < Math.floor(Math.min(m.pos, m.len - 0.01))) {
      m.beat++;
      if (m.opts.onBeat) m.opts.onBeat(m.beat);
      if (now !== m) return;
    }
    if (!over) return;
    if (m.opts.loop) { now = start(m.song, m.opts); now.scene = m.scene; }
    else { now = null; if (m.opts.onEnd) m.opts.onEnd(); }   // 最后几个音自己收尾
    return;
  }
  if (wantBgm) {
    if (!bgm) bgm = start(BGM, {});
    if (advance(bgm, dt)) bgm = null;
  }
});
})();
