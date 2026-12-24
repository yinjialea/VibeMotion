# VibeMotion · 小尹的交互实验室

把仓库地址发给 AI 编程助手，让它按你已有的界面挑选交互，或指定一个效果。18 个原生 HTML / CSS / JavaScript 示例，不用安装组件库。

**本期：[打开海岸手账，试玩完整工作台](https://yinjialea.github.io/VibeMotion/coast/)**

点灯塔照片 → 贴胶带 → 试着拖动 → 撕胶带再拖。删除手稿后点撤销，或用「＋ 照片」体验吐片显影（每轮一张，重置可重试）。图片在本地处理，刷新清空。建议用电脑体验拖拽。

只要单个效果？首页选「手账」→ 点「复制给 AI」。以下是轻量独立示例，[完整工作台](coast/) 包含多对象联动、相册、音效和本地照片导入。

|交互|适配建议|源码|
|---|---|---|
|[胶带锁定](https://yinjialea.github.io/VibeMotion/interactions/tape/demo.html)|锁定后阻止拖动，解锁保留原位置。|[tape](interactions/tape/)|
|[揉纸撤销](https://yinjialea.github.io/VibeMotion/interactions/crumple/demo.html)|保留原内容和顺序，删除成功再揉纸，恢复成功再展开。|[crumple](interactions/crumple/)|
|[吐片显影](https://yinjialea.github.io/VibeMotion/interactions/develop/demo.html)|将相纸背景替换为本地预览或已加载的图片，及时释放临时地址。|[develop](interactions/develop/)|
|[拖入相册](https://yinjialea.github.io/VibeMotion/interactions/stow/demo.html)|命中目标再移动，取消拖动则复位，保留键盘入口。|[stow](interactions/stow/)|
|[一键整理](https://yinjialea.github.io/VibeMotion/interactions/tidy/demo.html)|按业务规则归类，保存原排序以便撤销。|[tidy](interactions/tidy/)|
|[盖邮戳](https://yinjialea.github.io/VibeMotion/interactions/postmark/demo.html)|用真实完成时间，明确是否允许撤销。|[postmark](interactions/postmark/)|

**[在线体验](https://yinjialea.github.io/VibeMotion/) · [交互索引](catalog.json) · [Agent 接入指南](AGENTS.md) · [MIT 许可证](LICENSE)**

![画廊预览](assets/preview.png)

## 把下面任意一段发给 Codex、Trae 等编程助手

在自己的项目里新开对话。需要助手能访问 GitHub 并读取你的项目；只有你同意改代码后才需要写权限。

**先挑效果**

> 请读取 https://github.com/yinjialea/VibeMotion 的 AGENTS.md 和 catalog.json，分析当前项目，推荐最多 3 处值得加动效的操作。给出控件、效果 ID 和理由。先别改代码。

**确认后接入**

> 只实现第 1 项。按需读取对应 demo.html，适配我的技术栈，保留原业务逻辑与布局，完成后运行项目检查并说明如何验收。

**直接指定**

> 参考 https://github.com/yinjialea/VibeMotion 的 interactions/star/demo.html，让当前页面的收藏星星飞进真实收藏夹，保留原有计数和取消收藏，完成后验证。

也可以在体验站点选「复制给 AI」。无法联网时，下载单个示例，或从「查看源码」复制 HTML 给助手。仓库提供可读的参考实现，不是自动修改业务代码的安装器。

## 交互目录

|体验|适用场景|参考文件|
|---|---|---|
|[纸飞机发送](https://yinjialea.github.io/VibeMotion/interactions/plane/demo.html)|输入框与发送键|[plane](interactions/plane/)|
|[变形确认](https://yinjialea.github.io/VibeMotion/interactions/save/demo.html)|有返回状态的按钮|[save](interactions/save/)|
|[文件收纳](https://yinjialea.github.io/VibeMotion/interactions/folder/demo.html)|文档和目标文件夹|[folder](interactions/folder/)|
|[黑洞删除](https://yinjialea.github.io/VibeMotion/interactions/orbit/demo.html)|可撤销的素材卡片|[orbit](interactions/orbit/)|
|[拍立得相册](https://yinjialea.github.io/VibeMotion/interactions/album/demo.html)|缩略图与相册区域|[album](interactions/album/)|
|[液体滑块](https://yinjialea.github.io/VibeMotion/interactions/wave/demo.html)|可连续调整的数值控件|[wave](interactions/wave/)|
|[收藏入袋](https://yinjialea.github.io/VibeMotion/interactions/star/demo.html)|收藏按钮和可见收藏夹|[star](interactions/star/)|
|[拉绳切夜](https://yinjialea.github.io/VibeMotion/interactions/cord/demo.html)|现有明暗切换控件|[cord](interactions/cord/)|
|[碎纸机](https://yinjialea.github.io/VibeMotion/interactions/shred/demo.html)|可丢弃的文档|[shred](interactions/shred/)|
|[扫描归档](https://yinjialea.github.io/VibeMotion/interactions/scan/demo.html)|文件和上传结果状态|[scan](interactions/scan/)|
|[丝滑删除](https://yinjialea.github.io/VibeMotion/interactions/swipe/demo.html)|可撤销的列表项|[swipe](interactions/swipe/)|
|[任务联动](https://yinjialea.github.io/VibeMotion/interactions/tasks/demo.html)|任务列表与统计|[tasks](interactions/tasks/)|

## 开发与验收

直接打开 index.html。现场演示可用「演示模式」，按 Esc 退出。示例中的删除和上传只模拟界面反馈，不操作磁盘或服务器。相册在本地预览图片，不上传。

- 维护：修改 index.html 中的模板、场景样式与 builders，更新 catalog.json，执行 `node scripts/export.cjs` 同步派生文件，不要只改导出物。
- 验收：本机需有 Chrome 与 Node.js，安装测试依赖 `npm install --no-save --no-package-lock playwright-core` 后运行 `node check.cjs`。
- [适配约定](docs/integration.md) · [Vue](docs/vue.md) · [React](docs/react.md)
