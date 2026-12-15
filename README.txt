reGoggles App 与 Web 原型代码

运行：
1. 解压后进入 prototype-web 目录。
2. 执行 python3 -m http.server 8765
3. 浏览器打开 http://127.0.0.1:8765/ ，切换 App 原型 / Web 原型。

点击顶部导航的「全局画板」，或直接访问 http://127.0.0.1:8765/board.html 。
画板支持拖动平移、滚轮缩放、搜索和按端筛选。点击页面可高亮连线、查看跳转操作并打开对应的原型状态。

顶部导航的「设计稿」收录设备控制台与文件管理。点图查看原稿，点「打开交互稿」体验对应页面。
打开 studio.html 可体验设备控制台。采集按钮下方的「实时预览」进入预览页，底栏的「文件」进入文件管理。

移动端视觉规则见 DESIGN.md，主题色、字号、间距和控件尺寸在 prototype-web/studio-tokens.css 中集中维护。

Web 设备演示密码：regoggles

此包为 HTML/CSS/JavaScript 前端原型，包含素材及 Docker 部署文件。
设备连接、控制、固件更新及部分导出操作为模拟交互，不含真实硬件接口或 Flutter App 源码。
