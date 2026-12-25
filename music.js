'use strict';
// 音乐播放器（占位，由 P1 换成提前调度的三轨播放器；对外接口保持不变）
//   music.play(songId, {loop, onBeat(拍号), onEnd})   music.stop()   music.toggle() 背景音乐开关
(() => {
const DEG = [0, 262, 294, 330, 349, 392, 440, 494];
const freq = d => { const n = Math.abs(d) % 10; return DEG[n] * (d < 0 ? 0.5 : d > 10 ? 2 : 1); };

let now = null;
const music = {
  play(songId, opts = {}) {
    const song = SONGS.find(s => s.id === songId);
    if (!song) console.warn('music.play: 没有这首歌 ' + songId);
    now = { song: song || { bpm: 120, notes: [[0, 1]] }, opts, scene: currentScene(), pos: 0, beat: -1, i: 0, at: 0 };
  },
  stop() { now = null; },
  toggle() {
    save.music = !save.music; persist();
    say(save.music ? '音乐打开' : '音乐关掉');
  },
};
window.music = music;

// 用游戏时间推进：没有声音时 onBeat / onEnd 也照常触发
onTick(dt => {
  const m = now;
  if (m) {
    if (m.scene !== currentScene()) { now = null; return; }
    m.pos += dt * m.song.bpm / 60;
    while (m.beat < Math.floor(m.pos)) {
      m.beat++;
      if (m.opts.onBeat) m.opts.onBeat(m.beat);
      if (now !== m) return;
    }
    while (m.i < m.song.notes.length && m.pos >= m.at) {
      const [d, len] = m.song.notes[m.i++]; m.at += len;
      if (d) tone(freq(d) * 2, len * 60 / m.song.bpm * 0.9, 'triangle', 0.08, 0, 0, 'music');
    }
    if (m.i >= m.song.notes.length && m.pos >= m.at) {
      if (m.opts.loop) { m.pos = 0; m.beat = -1; m.i = 0; m.at = 0; }
      else { now = null; if (m.opts.onEnd) m.opts.onEnd(); }
    }
    return;
  }
  march(dt);
});

// ---------- 背景进行曲：标题、世界、地图和光荣榜 ----------
// 自编小调，数字是简谱度数，0 = 休止
const MARCH = [5, 0, 5, 3, 1, 0, 3, 5, 6, 0, 6, 5, 3, 0, 0, 0, 5, 0, 5, 3, 2, 0, 3, 2, 1, 0, 1, 0, 0, 0, 0, 0];
const MARCH_BASS = [1, 5, 1, 5, 4, 1, 5, 1];
const BGM_SCENES = ['title', 'worlds', 'map', 'medals'];
let step = 0, clock = 0;
function march(dt) {
  if (!save.music || !BGM_SCENES.includes(currentScene())) return;
  clock += dt;
  if (clock < 0.21) return;
  clock = Math.min(clock - 0.21, 0.1);
  const n = MARCH[step % MARCH.length];
  if (n) tone(DEG[n] * 2, 0.16, 'square', 0.012, 0, 0, 'music');
  if (step % 4 === 0) tone(DEG[MARCH_BASS[(step / 4) % MARCH_BASS.length]] / 2, 0.14, 'triangle', 0.035, 0, 0, 'music');
  if (step % 2 === 0) tone(80, 0.05, 'triangle', 0.02, 0, 0, 'music');
  step++;
}
})();
