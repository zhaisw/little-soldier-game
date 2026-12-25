'use strict';
// 曲谱。只收传统曲调、已过保护期的作品和本项目自编的曲子（仓库是公开的）。
// notes: [[度数, 拍数], ...]，1..7，低八度为负数（-5），高八度加 10（11 = 高音 1），0 = 休止
// beats 每小节几拍；chords 每小节一个低音度数（0 = 这小节不要低音）；phrase 一个乐句几拍；
// sing 是饭前唱歌时唱哪一段 [起拍, 止拍]，不写就唱整首。改完跑 node tools/check-songs.js
(() => {
// "1 1 5 5 5:2 -5:.5 | ..." → 音符数组；冒号后是拍数，默认 1
const N = s => s.split(/[\s|]+/).filter(Boolean).map(t => {
  const [d, len] = t.split(':');
  const [a, b] = (len || '1').split('/');
  return [+d, b ? a / b : +a];
});
const C = s => s.split(/\s+/).map(Number);
const song = (id, name, icon, bpm, beats, phrase, chords, notes, extra) =>
  Object.assign({ id, name, icon, bpm, beats, phrase, chords: C(chords), notes: N(notes) }, extra);

window.SONGS = [
  song('star', '小星星', 'song.star', 100, 4, 8, '1 1 4 1 1 5 1 5 1 1 4 1',
    `1 1 5 5 | 6 6 5:2 | 4 4 3 3 | 2 2 1:2 |
     5 5 4 4 | 3 3 2:2 | 5 5 4 4 | 3 3 2:2 |
     1 1 5 5 | 6 6 5:2 | 4 4 3 3 | 2 2 1:2`),
  song('tiger', '两只老虎', 'song.tiger', 112, 4, 8, '1 1 1 1 1 1 1 1',
    `1 2 3 1 | 1 2 3 1 | 3 4 5:2 | 3 4 5:2 |
     5:.5 6:.5 5:.5 4:.5 3 1 | 5:.5 6:.5 5:.5 4:.5 3 1 | 1 -5 1:2 | 1 -5 1:2`),
  song('lamb', '小羊羔', 'song.lamb', 112, 4, 8, '1 1 5 1 1 1 5 1',
    `3 2 1 2 | 3 3 3:2 | 2 2 2:2 | 3 5 5:2 |
     3 2 1 2 | 3 3 3 3 | 2 2 3 2 | 1:4`),
  song('bridge', '伦敦桥', 'song.bridge', 112, 4, 8, '1 1 5 1 1 1 5 1',
    `5:1.5 6:.5 5 4 | 3 4 5:2 | 2 3 4:2 | 3 4 5:2 |
     5:1.5 6:.5 5 4 | 3 4 5:2 | 2:2 5:2 | 3 1:3`),
  song('bell', '铃儿响叮当', 'song.bell', 132, 4, 16, '1 1 1 4 4 5 5 1 1 1 1 4 4 5 5 1 1 1 1 1 4 1 2 5 1 1 1 1 4 1 5 1',
    `-5 3 2 1 | -5:3 -5:.5 -5:.5 | -5 3 2 1 | -6:4 |
     -6 4 3 2 | -7:4 | 5 5 4 2 | 3:4 |
     -5 3 2 1 | -5:4 | -5 3 2 1 | -6:3 -6 |
     -6 4 3 2 | 5 5 5 5 | 6 5 4 2 | 1:2 5:2 |
     3 3 3:2 | 3 3 3:2 | 3 5 1:1.5 2:.5 | 3:4 |
     4 4 4:1.5 4:.5 | 4 3 3 3:.5 3:.5 | 3 2 2 1 | 2:2 5:2 |
     3 3 3:2 | 3 3 3:2 | 3 5 1:1.5 2:.5 | 3:4 |
     4 4 4:1.5 4:.5 | 4 3 3 3:.5 3:.5 | 5 5 4 2 | 1:4`, { sing: [64, 128] }),
  song('joy', '欢乐颂', 'song.joy', 112, 4, 16, '1 5 1 5 1 5 1 1 5 5 5 5 1 5 1 1',
    `3 3 4 5 | 5 4 3 2 | 1 1 2 3 | 3:1.5 2:.5 2:2 |
     3 3 4 5 | 5 4 3 2 | 1 1 2 3 | 2:1.5 1:.5 1:2 |
     2 2 3 1 | 2 3:.5 4:.5 3 1 | 2 3:.5 4:.5 3 2 | 1 2 -5:2 |
     3 3 4 5 | 5 4 3 2 | 1 1 2 3 | 2:1.5 1:.5 1:2`),
  song('bee', '小蜜蜂', 'song.bee', 112, 4, 8, '1 5 1 1 1 5 1 1 5 5 1 1 1 5 1 1',
    `5 3 3:2 | 4 2 2:2 | 1 2 3 4 | 5 5 5:2 |
     5 3 3:2 | 4 2 2:2 | 1 3 5 5 | 3:4 |
     2 2 2 2 | 2 3 4:2 | 3 3 3 3 | 3 4 5:2 |
     5 3 3:2 | 4 2 2:2 | 1 3 5 5 | 1:4`),
  song('boat', '划小船', 'song.boat', 66, 2, 4, '1 1 1 1 1 1 5 1',
    `1 1 | 1:2/3 2:1/3 3 | 3:2/3 2:1/3 3:2/3 4:1/3 | 5:2 |
     11:1/3 11:1/3 11:1/3 5:1/3 5:1/3 5:1/3 | 3:1/3 3:1/3 3:1/3 1:1/3 1:1/3 1:1/3 | 5:2/3 4:1/3 3:2/3 2:1/3 | 1:2`),
  song('cow', '王老先生有块地', 'song.cow', 116, 4, 16, '1 4 1 1 1 4 1 1 1 1 1 1 1 4 1 1',
    `1 1 1 -5 | -6 -6 -5:2 | 3 3 2 2 | 1:3 -5 |
     1 1 1 -5 | -6 -6 -5:2 | 3 3 2 2 | 1:3 -5:.5 -5:.5 |
     1 1 1 -5:.5 -5:.5 | 1 1 1:2 | 1:.5 1:.5 1 1:.5 1:.5 1 | 1:.5 1:.5 1:.5 1:.5 1 1 |
     1 1 1 -5 | -6 -6 -5:2 | 3 3 2 2 | 1:4`),
  song('birthday', '生日快乐', 'song.cake', 96, 3, 6, '0 1 5 5 1 1 4 1 1',
    `0:2 -5:.75 -5:.25 | -6 -5 1 | -7:2 -5:.75 -5:.25 | -6 -5 2 |
     1:2 -5:.75 -5:.25 | 5 3 1 | -7 -6 4:.75 4:.25 | 3 1 2 | 1:3`),
  // 下面两首是本项目自编的军营歌
  song('drill', '小兵出操歌', 'song.horn', 116, 4, 16, '1 1 4 1 4 1 2 5 1 1 4 1 4 4 5 1',
    `1 1 3 5 | 11:2 5:2 | 6 6 5 3 | 5:4 |
     4 4 6 4 | 3 3 5 3 | 2 2 3 4 | 5:4 |
     1 1 3 5 | 11:2 5:2 | 6 6 5 3 | 5:4 |
     6:1.5 6:.5 5 3 | 4 4 2:2 | 5 5 4 2 | 1:3 0`),
  song('meal', '开饭啦', 'song.rice', 108, 4, 8, '1 1 4 5 1 4 5 1 1 1 4 5 1 4 5 1',
    `5 3 5 3 | 1 2 3:2 | 4 2 4 2 | -7 1 2:2 |
     5 3 5 3 | 6 6 5:2 | 4 3 2 -7 | 1:2 1:2 |
     3 3 5 5 | 6 5 3:2 | 4 4 6 4 | 5 3 2:2 |
     5 3 5 3 | 6 6 5:2 | 4 3 2 -7 | 1:2 1:2`),
];

// ---------- 歌曲图标 ----------
defIcon('song.star', [
  '......YY......', '......YY......', '.....YYYY.....', '.....YYYY.....', 'YYYYYYYYYYYYYY', '.YYYKYYYYKYYY.', '..YYKYYYYKYY..',
  '...YYYYYYYY...', '...YYMYYMYY...', '...YYYMMYYY...', '..YYYYYYYYYY..', '..YYYY..YYYY..', '.YYY......YYY.', '.Y..........Y.',
]);
defIcon('song.tiger', [
  '.OO........OO.', 'OMMO......OMMO', 'OOOOOOOOOOOOOO', 'OOOKOOKKOOKOOO', 'OOOOOOKKOOOOOO', 'OKOOOOOOOOOOKO', 'OOOWKOOOOWKOOO',
  'KKOKKOOOOKKOKK', 'OOOOOOOOOOOOOO', 'OOWWWWMMWWWWOO', '.OWWWWKKWWWWO.', '.OWWWKWWKWWWO.', '..OWWWWWWWWO..', '....OOOOOO....',
]);
defIcon('song.lamb', [
  '....WWWWWW....', '..WWWWWWWWWW..', '.WWwWWWWWWwWW.', '.WWWCCCCCCWWW.', 'WWWCCCCCCCCWWW', 'SSCCKCCCCKCCSS', 'SSCCKCCCCKCCSS',
  '.SCCCCCCCCCCS.', '..CCMCCCCMCC..', '..CCCCMMCCCC..', '...CCCCCCCC...', '....WWWWWW....', '...WWwWWwWW...', '....WWWWWW....',
]);
defIcon('song.bridge', [
  '...R......R...', '..RRR....RRR..', '..TTT....TTT..', '..TKT....TKT..', '..TTT....TTT..', 'HHTTTHHHHTTTHH', 'HTTTTTTTTTTTTH',
  'TTTTTTTTTTTTTT', 'TT...TTTT...TT', 'T.....TT.....T', 'T.....TT.....T', 'bbbbbbbbbbbbbb', 'BBbbBBBBbbBBBB', 'BBBBBbbBBBBbbB',
]);
defIcon('song.bell', [
  '......RR......', '....RRRRRR....', '......RR......', '.....YYYY.....', '....YYWYYY....', '...YYWYYYYY...', '...YWYYYYYY...',
  '...YWYYYYYY...', '..YYYYYYYYYY..', '..YYYYYYYYYY..', '.YYYYYYYYYYYY.', 'yyyyyyyyyyyyyy', '......tt......', '.....tttt.....',
]);
defIcon('song.joy', [
  '....YYYYYY....', '..YYYYYYYYYY..', '.YYYYYYYYYYYY.', '.YYKKYYYYKKYY.', 'YYKYYKYYKYYKYY', 'YYYYYYYYYYYYYY', 'YMMYYYYYYYYMMY',
  'YYKKKKKKKKKKYY', 'YYKRRRRRRRRKYY', '.YYKRRMMRRKYY.', '.YYYKKKKKKYYY.', '..YYYYYYYYYY..', '....YYYYYY....', '..............',
]);
defIcon('song.bee', [
  '...K......K...', '....K....K....', '..bb.K..K.bb..', '.bWWb....bWWb.', '.bWWWbYYbWWWb.', '..bbbYYYYbbb..', '....YKYYKY....',
  '....YYYYYY....', '...KKKKKKKK...', '...YYYYYYYY...', '...KKKKKKKK...', '....YYYYYY....', '.....YYYY.....', '......KK......',
]);
defIcon('song.boat', [
  '......t.......', '......tRRR....', '.....WtRRRRR..', '....WWtRRR....', '...WWWt.......', '..WWWWtWW.....', '.WWWWWtWWW....',
  '......t.......', 'TTTTTTTTTTTTTT', '.TTTTTTTTTTTT.', '..tttttttttt..', 'bbBBbbBBbbBBbb', 'BBBBBBBBBBBBBB', '..............',
]);
defIcon('song.cow', [
  '.HH........HH.', '..HH......HH..', '...WWWWWWWW...', 'KKWKKWWWWWWWKK', 'KKWKKWWWWWWWKK', '..WKKWWWWKWW..', '..WWKWWWWKWW..',
  '..WWWWWWWWWW..', '..MMMMMMMMMM..', '.MMMKMMMMKMMM.', '.MMMKMMMMKMMM.', '.MMMMMMMMMMMM.', '..MMMMMMMMMM..', '..............',
]);
defIcon('song.cake', [
  '..Y....Y...Y..', '..O....O...O..', '..B....R...G..', '..B....R...G..', '.MMMMMMMMMMMM.', 'MMMMMMMMMMMMMM', 'MWWMMWWMMWWMMW',
  'CWWCCWWCCWWCCW', 'CCCCCCCCCCCCCC', 'RRRRRRRRRRRRRR', 'CCCCCCCCCCCCCC', 'CCCCCCCCCCCCCC', 'gggggggggggggg', '..............',
]);
defIcon('song.horn', [
  '..............', '..........YY..', '.........YYY..', '.......YYYYY..', 'YYYYYYYYYYYY..', 'yYYYYYYYYYYY..', '..YRRRYYYYYY..',
  '..YRRRY..YYY..', '..yyyyy...YY..', '...RRR........', '...RRR........', '...RYR........', '...R.R........', '..............',
]);
defIcon('song.rice', [
  '....g...g.....', '.....g...g....', '....g...g.....', '..............', '....WWWWWW....', '..WWWWwWWWWW..', '.WWwWWWWWwWWW.',
  'RRRRRRRRRRRRRR', 'RYRRYRRYRRYRRR', '.RRRRRRRRRRRR.', '.RRRRRRRRRRRR.', '..RRRRRRRRRR..', '....rrrrrr....', '..............',
]);
defIcon('mode.ear', [
  '.....SSSSS....', '...SSSSSSSS...', '..SSStttSSSS..', '..SStSSSttSS..', '..SStSStSStS..', '..SStSSStStS..', '..SSSSSStSSS..',
  '...SSSSStSS...', '....SSStSSS...', '.....SStSS....', '.....SSSSS....', '......SSSS....', '......SSS.....', '..............',
]);
})();
