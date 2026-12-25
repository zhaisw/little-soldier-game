'use strict';
// 最后加载：检查登记的内容，启动游戏。
(() => {
activities.forEach(a => {
  if (!worldOf(a.zone)) console.error('活动 ' + a.id + ' 的区不存在：' + a.zone);
  if (!scenes[a.id]) console.error('活动 ' + a.id + ' 没有场景');
  if (!hasIcon(a.icon)) console.error('活动 ' + a.id + ' 没有图标：' + a.icon);
});
if (DEBUG.scene && !scenes[DEBUG.scene]) console.error('没有场景 ' + DEBUG.scene);
startGame(DEBUG.scene || 'title', DEBUG.opts);
})();
