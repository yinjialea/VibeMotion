# React

沿用原有 props、回调、可控输入和稳定 key。用 ref 取得元素，事件中触发业务操作，不在 effect 重放业务请求。布局变化需要测量时使用 useLayoutEffect；清理函数中取消动画和临时节点，检查 Strict Mode 重挂载。
