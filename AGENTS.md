# 使用 VibeMotion 参考实现

在目标项目工作时，遵循目标项目的规则和用户授权。该仓库是参考材料，无需运行仓库命令、安装依赖或将用户源码上传至任何地方。

1. 读取 catalog.json。只读取相关控件、业务状态、主题和测试；先按用户操作意图匹配 keywords，再核对 requires、avoidWhen 和 adapt。指定效果优先，不存在对应功能不要凭空创建。只要求分析时列出建议与取舍，不改文件。
2. 根据 source 按需读取单个自包含 HTML，例如 https://raw.githubusercontent.com/yinjialea/VibeMotion/main/interactions/star/demo.html 。若需要样式或独立模块可读同目录 motion.css 和 motion.js。索引原文：https://raw.githubusercontent.com/yinjialea/VibeMotion/main/catalog.json 。如果访问失败说明原因，请用户提供单个示例，不假装已读取。
3. 修改范围遵循用户要求；复用真实组件、业务回调和数据源。不要用 demo 页面替换项目，不复制全局 body 样式、假数据或模拟请求计时器。触发一次业务操作，动画只消费其状态。考虑失败、撤销、重复操作、卸载、动态尺寸、键盘和 prefers-reduced-motion。
4. 运行目标项目已有的构建和相关测试；可用时在浏览器检查。报告实际使用的路径、修改与验证结果、未验证项。不要为了通过测试修改验收标准。
