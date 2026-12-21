# Vue

用 ref 获取起点、终点，列表用业务 ID 作 key。复用现有 @click、v-model、computed；在更新前捕获可能被移除的卡片位置，必要时 nextTick 后测终点。避免在 Element 组件外再套一个 button。Vue 2 在 beforeDestroy、Vue 3 在 onBeforeUnmount 清理动画与监听。
