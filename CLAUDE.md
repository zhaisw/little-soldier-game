# 小小梦想家：开发规则和公共接口

给 4 岁多孩子玩的网页游戏，多个主题世界（军营、航天中心……）。代码结构：core.js 引擎，icons.js 公用图标，world-*.js 世界和区，map.js 标题/世界选择/地图，boot.js 最后加载并启动，其余每个文件是一个活动或场景。本地打开 index.html 即可运行。

## 1. 通用规则

**玩家**：4 岁多，不识字，在 iPad（触屏）和 Windows 电脑上玩，中文语音。
- 所有选择都靠图标 + 语音。文字只做装饰，去掉全部文字也要能玩。
- 点击目标至少 88x88 逻辑像素（主页按钮除外）。只用点、按住、拖三种手势，不用双击和多指。
- 不会失败出局。出错只有温和提示，然后再来；每局至少 1 颗星。
- 一局 1 到 3 分钟。一次只给一个指令；6 秒没操作就重说一遍并让目标闪一下。
- 语音每句不超过 15 个字。重要语音说完再开始计时或刷出目标。
- 不出现血、尸体、伤亡。敌人被打中变成星星或举白旗，小鸟被打中掉几根羽毛笑着飞走。
- 每一局都要和上一局明显不同：至少两个维度随机（内容、场景、天气、顺序），用 `pickFresh` 避免连续重复。

**风格**：星露谷式暖色像素。
- 角色、道具、蔬菜都用像素图标（`defIcon`），不再新增 emoji。食堂的食物例外：家长要求逼真，用 `food/` 里的立体图片，见 canteen.js 的 `pic`。旧 emoji 在 iPad 和 Windows 上长得不一样，较新的（如 🪖）在老系统上会显示成方块。
- 主色沿用 game.js 现有取值：描边 #2b1d14，草 #7cbf4a，土路 #d9b77a，木 #8a5a2b，米黄 #f7e6b5，红 #e8322b，金 #ffd23f。太空场景用深蓝 #141a3a 打底，同样粗描边、大色块。
- 每个场景至少有前、中、后三层，加两处小动态（云、旗、草、鸟、水波）。

**代码**
- 场景对象上这些名字有特殊含义，不要拿来存数据：`menu`（只有标题、地图这类没有主页按钮的画面写 `true`）`stub enter update draw exit tap down move up auto sig`。
- 每个文件整体包在 `(() => { 'use strict'; ... })();` 里。经典 script 共享顶层作用域，两个文件都写 `const SONGS` 会让后一个文件整个加载失败。
- 只改自己名下的文件。占位文件整个重写即可，但保留里面的 `defActivity` 行（id、zone、order 不变）。游戏名用 `GAME_NAME`，不要写死。需要改 core 时，在 PR 里写明，由整合任务处理，不要自己改。
- 不改 index.html：地基任务已把所有文件的 script 标签和占位场景放好。
- 粒子、背景先画到离屏 canvas；目标是 iPad 上 60 帧。
- 每帧代码只用传入的 `dt`，不用 `Date.now()`。

**完成标准（每块都一样）**
1. `node tools/smoke.js <scene>` 通过：能从头玩到结算，控制台无报错。它会自动跑 1 级桌面、5 级 iPad 比例和 5 次进入。场景必须提供 `auto()`，有随机内容的还要提供 `sig()`，见第 2 节末尾。
2. 1 级和 5 级都跑过；连续进入 5 次，内容不全相同。
3. 关键画面截图（桌面 960x540 和 iPad 1180x820 比例各一套）放到 `/mnt/project-files/plan-v2/shots/<scene>/`，不提交进仓库；smoke 的 `--shots 目录` 可直接输出。
4. 自己在截图里检查：文字不溢出，图标不出框，字幕条（底部 70px）和主页按钮（左上 18,16,74x74）不挡关键操作。

**分支**：集成分支 `v2`，由 P0 从 main 建立。每块从 `v2` 开分支，PR 的 base 是 `v2`。main 是正在给孩子玩的线上版本，全部整合测试后由 P13 一次合入。

## 2. 公共接口（P0 已实现，在 core.js 末尾统一挂到 window）

沿用旧名：`rand randi clamp shuffle tone sfx say later burst starBurst text button rr inside sky hills cloud chinaFlag drawSoldier starShape helicopter drawStarCount makeSprite soldierSprites SPR PAL_ME PAL_MATE PAL_ENEMY NUM_ZH W H ctx`。
`button({x,y,w,h,label,color,size,icon})` 可带图标。`emoji` 只给旧场景用，新内容不用。

```js
// ---- 场景 ----
defScene(id, obj)        // 登记场景，同名覆盖。可选方法：enter(opts) update(dt) draw() exit() tap down move up auto sig
defStub(id, name, icon)  // 占位场景
go(name, opts)           // 进入场景。正在离开时再调用无效（先到的算数）。目标是占位场景且带 opts.next 时自动跳到 next
done({title, stars, ...其他})
  // 本场景结束，stars 1..3。enter 收到过 opts.next = {scene, opts} 就直接接下一段：不弹结算、不计星、不升降级；
  // 下一段的 enter 会收到 opts.prev = {scene, title, stars, ...其他}，任务可据此累计失误。
  // next 是占位且后面没有可玩的场景时，按没有 next 处理，弹结算。
  // “再玩”会 go(活动 id)，不带参数。
later(sec, fn)           // 换场景后自动作废
idle()                   // 多少秒没操作也没说话；if (idle() > 6) 重说一遍（说话会自动清零）

// ---- 手势 ----
// tap(x,y)：每根手指按下都触发。down/move/up(x,y)：只跟第一根手指到它松开；up 的第三个参数 true 表示被系统打断。
// 场景同时有 tap 和 down 时，按下会先 tap 再 down。手指滑出画面时坐标夹在边上，松手仍会收到 up。

// ---- 世界和活动 ----
defWorld({id, name, icon, order, greet, colors: [天空, 地面], zones: [{id, name, icon, paint(g), decor(t), path, pathDots, trees}]})
  // 主题世界，出现在世界选择页。加新世界：新建 world-xxx.js 调用它，在 index.html 加一行 script，不用改 core 和 map。
defActivity({id, name, icon, zone, order, roof, scenes, entry, medal})
  // 地图建筑和光荣榜都从这里读。zone 是区 id，由区决定属于哪个世界：
  //   军营 army：camp | field | farm；航天中心 space：space
  // scenes: ['march'] 同属这个活动的其他场景，星星和难度记在本活动上
  // entry: {scene, opts} 从地图进入时先去的场景；medal: false 不进光荣榜；roof 屋顶颜色
worlds, activities, worldOf(zone)        // 只读
go('map', {zone})  go('worlds')          // 回某个区的地图 / 世界选择。没有 'camp' 场景了

// ---- 图标 ----
defIcon(name, rows, pal) // 像素图标，名字带前缀，如 'food.dumpling'。主体画 14x14 左右，深色描边自动补（pal.outline = false 关掉）
                         // 色板 ICON_PAL 已有常用字母（R 红 O 橙 Y 黄 G 绿 L 浅绿 B 蓝 b 浅蓝 T 木 C 米黄 W 白 K 描边色……），pal 只写新增或覆盖的
icon(name, x, y, size, {alpha, rot, flip})  // 中心对齐，size 是长边；没有登记时画问号框并 console.warn
hasIcon(name)
// 已有：veg.*（六种菜）；ui.star left right home retry note mute hand build lock；
//       act.run jump shoot climb grenade parachute mission canteen band assembly medals farm launch；
//       world.army world.space；zone.camp field farm space

// ---- 难度和随机 ----
level(id)                // 1..5，不写 id 就是当前活动。家长固定的级别（save.settings.fixedLv[id]）优先
pickFresh(key, list)            // 返回一个元素，避开最近 2 次出现过的
pickFresh(key, list, n, keep=2) // 写了 n（包括 1）就返回数组。元素是对象时按 id / name / n 识别

// ---- 数据 ----
VEG                      // 对象，按 id 取：VEG.carrot = {id, name, unit, icon}；六种 carrot tomato cabbage potato corn pumpkin
pantry.add(veg, n=1)     // 返回新数量
pantry.take(veg, n=1)    // 够才扣，返回 true/false
pantry.count(veg)
save, persist(), resetSave()

// ---- 声音 ----
say(text, {then, queue}) // 默认打断上一句；queue 排在后面。then 一定触发一次（无语音按字数估时，被打断按原时长），换场景后作废
tone(freq, dur, type, vol, slideTo, delay, 'sfx'|'music')
sfxLoop('heli'|'rocket'|'wind'|'water') -> {stop(), set(0..1)}   // 换场景或结算时自动停
audio()                  // AudioContext 或 null（静音时）。不要自己 new
bus('sfx'|'music')       // 音量总线。自己建的节点接到这里，不要接 destination；音乐在说话时会自动变轻
onTick(fn)               // 每帧 fn(dt)，不随场景消失，给播放器用
music.play(songId, {loop, onBeat(拍号，从 0), onEnd}) / music.stop() / music.toggle()   // music.js，P1 换掉实现、保持接口
SONGS                    // songs.js
```

**调试网址** `?scene=xx&level=3&seed=7&mute=1&speed=4`：直接进场景；其余参数原样传给 enter，如 `?scene=planet&id=mars`、`?scene=climb&inMission=1`（值都是字符串）。带 scene、level、seed 或 speed 时用单独的调试存档，不动孩子的星星。

**给 smoke 的两个方法**
- `auto()` 返回下一步操作：`null` 不用动；`{x, y}` 点；`{x, y, hold: 秒}` 按住；`{path: [[x,y], ...], time: 秒}` 拖。每约 25 毫秒问一次，还在播动画时返回 null。
- `sig()` 返回代表本局内容的字符串（如菜单、布局编号）。进场 4 秒后读取，5 次进入不能全相同。
- 其他用法：`node tools/smoke.js tour`（走遍地图）、`core`（公共接口）、`all`（全部）、`--set id=mars`、`--level 3`。

难度：`done` 弹结算时自动记录。连续两次 3 星升一级，连续两次 1 星降一级，范围 1..5，默认 1。
各级共同含义：1 = 数到 5，速度慢，只有正确目标会发光；2 = 数到 9；3 = 数到 20，干扰增加；4 = 10 以内加法和比大小；5 = 20 以内加减、简单汉字。
没有数字内容的场景，把级别映射为速度、数量、容错。

存档：沿用键 `xiaoxiao-tezhongbing-v1`，旧存档的 stars、best、music 保留。
- core 负责写：`stars best lv streak fresh pantry`，`plays`（{活动 id: 玩过次数}），`playCount`（总次数，每次结算加 1；菜园用它算长了几段）。
- 各块只写自己那一项：`farm planets stickers`（都是对象）。
- 家长设置（P12 写）：`settings = {musicVol: 0..1, voice: true/false, fixedLv: {活动 id: 级别}}`，core 已经会读。
- 改完调用 `persist()`。

歌曲数据格式：
`{id, name, icon, bpm, beats, notes:[[度数, 拍数], ...], chords}`，度数 1..7，低八度为负数（-5），高八度加 10（11 = 高音 1），0 = 休止。
