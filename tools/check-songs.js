#!/usr/bin/env node
'use strict';
// 检查曲谱：总拍数 = 小节数 x 每小节拍数，音符不跨小节线，音高在琴键范围内，乐句长度合理。
const path = require('path');
global.window = global; global.defIcon = () => {};
require(path.join(__dirname, '..', 'songs.js'));
const KEYS = [-5, -6, -7, 1, 2, 3, 4, 5, 6, 7, 11, 0];
let bad = 0;
for (const s of window.SONGS) {
  const errs = [];
  let at = 0;
  for (const [d, len] of s.notes) {
    if (!KEYS.includes(d) || !(len > 0)) errs.push(`第 ${at} 拍：音符 ${d}:${len} 不对`);
    const bar = Math.floor(at / s.beats + 1e-6);
    at += len;
    if (at > (bar + 1) * s.beats + 1e-6) errs.push(`第 ${bar + 1} 小节超拍`);
  }
  if (Math.abs(at - s.chords.length * s.beats) > 1e-6) errs.push(`总拍数 ${at}，应为 ${s.chords.length} 小节 x ${s.beats} 拍`);
  if (s.sing && !(s.sing[0] >= 0 && s.sing[1] <= at + 1e-6)) errs.push('sing 范围超出');
  if (!(s.phrase >= s.beats && s.phrase % s.beats === 0)) errs.push('phrase 应是整小节');
  bad += errs.length;
  const sec = ((s.sing ? s.sing[1] - s.sing[0] : at) * 60 / s.bpm).toFixed(0);
  console.log(`${errs.length ? '✗' : '✓'} ${s.name}：${s.chords.length} 小节，${s.notes.length} 个音，饭前唱 ${sec} 秒${errs.map(e => '\n    ' + e).join('')}`);
}
process.exit(bad ? 1 : 0);
