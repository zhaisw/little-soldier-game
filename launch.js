'use strict';
// 发射塔（占位，由 P10 实现）。
(() => {
defActivity({ id: 'launch', name: '发射塔', icon: 'act.launch', zone: 'space', order: 1, roof: '#5a6a9a', scenes: ['cockpit', 'planet'] });

defStub('launch', '发射塔', 'act.launch');
})();
