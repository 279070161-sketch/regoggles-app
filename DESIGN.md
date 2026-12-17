# reGoggles 移动端设计规范

以当前设备控制台为视觉和交互样板。界面使用浅蓝灰设备区、白色操作区、烟黑文字和 **#8DC21F** 主绿，优先让人看清设备状态、识别下一步操作。当前的控制台、实时预览和文件管理都可作为后续页面的组件参考。[控制台样板截图](design-concepts/studio/console-style-baseline.png) · [打开移动端交互稿](https://regoggles-prototype.deluxepangolin7.chatgpt.site/?design=studio)

## 如何使用这套规范

`DESIGN.md` 记录组件用途、页面布局和交互规则。[studio-tokens.css](prototype-web/studio-tokens.css) 是网页配色、尺寸、字级和动效时长的取值来源。[studio.css](prototype-web/studio.css) 保留可复用的控制台、预览和文件组件实现。设计和开发都按语义命名取值，例如“主操作色”和“设备背景”，便于后续改主题时统一更新。方法参考 Spectrum 的语义设计令牌，跨工具交换可沿用 DTCG 的字段结构。[Spectrum Design Tokens](https://spectrum.adobe.com/page/design-tokens/) · [DTCG 2025.10](https://www.designtokens.org/TR/2025.10/format/)

1. 从原型提取功能、数据、入口和返回路径，核对每个操作的前置条件和结果。
2. 按用户最常做的事重新组织页面。先确定主要任务和高频操作，再决定信息层级、布局与组件。
3. 先复用项目已有组件。新页面的通用交互优先采用 Ionic Core 的 iOS 组件，通过 `studio-tokens.css` 映射项目主题。Figma 变量按同样的语义命名，例如 `color/accent`、`color/device-surface`、`size/navigation-icon`。
4. 先用 390 × 844 的尺寸对照样板，再用 360 px 的窄屏验证内容、点击和返回。遇到新的可复用模式时，把使用条件和状态补进这份规范。

## 色彩

| 角色 | 变量 | 用法 |
| --- | --- | --- |
| 主题绿 **#8DC21F** | `--studio-accent` | 主操作、选中图标、存储进度、模组状态点、信号强度 |
| 主操作交互 | `--studio-action-fill` | 默认用主题绿，悬停使用 `--studio-accent-hover`，按下使用 `--studio-accent-pressed`（#79AB16）。状态点和进度条不跟随按钮变色 |
| 深绿文字 **#507600** | `--studio-accent-ink` | 白底分段控件的选中文字、浅绿底标签和选项标题 |
| 浅底图标 **#689410** | `--studio-accent-icon` | 白色和浅绿色背景上的文件、连接、更新检查等信息图标 |
| 主题绿色面和边框 | `--studio-accent-soft` / `--studio-accent-line` | 次级筛选和设备选择卡。由主题绿与白色按固定比例混合 |
| 绿色上的文字 | `--studio-on-accent` | 深色文字和图标，用于绿色按钮与选中容器 |
| 设备表面 | `--studio-device-surface` | 控制台设备区和采集圆形图标底色 |
| 应用底色与操作区 | `--studio-surface` / `--studio-page-surface` / `--studio-white` | 页面底色、Ionic 页面底色、白色操作区和分组表面 |
| 主文字、辅助文字 | `--studio-ink` / `--studio-muted` | 标题、动作标签、说明。冷灰设备区使用对应的 `--studio-device-ink` 和 `--studio-device-muted` |
| 弱分隔线 | `--studio-nav-line` | 底栏上沿使用 1 px 极浅灰线 |
| 取景背景、录制状态 | `--studio-camera` / `--studio-recording` | 取景用深色衬底。录像用红色和录制文字或计时标明 |

主绿用在关键节点上。状态同时用文字、图形或不同的选中形态表达，例如绿色填充图标搭配加粗标签、绿点搭配「正常」。主文字与背景的对比目标为至少 4.5:1，绿色按钮使用深色标签。[WCAG 颜色使用](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html) · [WCAG 文字对比度](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)

## 字体与数字

中文用思源黑体，英文和数字用 Montserrat，最高字重为 Bold 700。数值、容量、码率和时间使用等宽数字。数字和单位应一起阅读，辅助说明放到读数下方。

| 层级 | 建议规格 | 参考位置 |
| --- | --- | --- |
| 页面大标题 | 22 px，700 | 登录子页、核心页面标题 |
| 模块标题 | 16 px，700 | 采集控制、文件记录、弹层标题 |
| 核心数据 | 18–20 px，700 | 存储占用、温度、连接模式 |
| 正文、操作标签 | 14 px，500–650 | 采集按钮、列表正文 |
| 状态、导航标签 | 12 px，500–650 | 已连接、底栏标签。选中标签可用 700 |
| 指标脚注 | 10–11 px，500 | 存储容量、状态正常、信号强度。通常比指标标题小一档 |

## 布局、间距与图片

- 采用 4、8、12、16、20 px 的常用间距。控件内用 4–8 px，相关项之间用 8–12 px，页面分区之间用 16–20 px。现有内容区主要由 `--studio-gutter` 控制外侧留白。
- 设备面板圆角 17 px，常规按钮、筛选器和紧凑控件约 13 px，底部弹层上沿 22 px。边界主要靠底色和留白，列表、预览入口和底栏可使用单条细线。
- 控制台沿用设备信息、产品图、状态读数、采集、实时预览、底栏的阅读顺序。一屏聚焦一个主任务，高频控件靠近用户的阅读和触达路径。
- 产品图使用真实硬件的可识别视角，优先正面和能说明功能的细节。产品图留出呼吸空间，状态文字和按钮放在图像之外。取景页使用实际场景画面或清晰的模拟预览素材。
- 固定底栏避让系统安全区，正文可纵向滚动。缩窄屏幕时先缩小间距和辅助信息，保留关键读数、控件标签和可点击区域。

## 组件与交互

| 组件 | 延用方式与状态 |
| --- | --- |
| 设备选择 | 控制台与文件页共用同一个设备头部，包括状态栏样式、设备名称、连接方式及右侧设置，尺寸和间距一致。设备名可打开切换列表，连接、重连和离线各用明确标签 |
| 状态指标 | 标签在上，读数和图形居中，说明在下。存储环跟随百分比，信号条表示等级。模组使用状态点和状态文字 |
| 采集控制 | 拍照、录像、录音并排，圆形图标在上、动作标签在下。录像和录音进行中显示停止动作和计时，错误或受限时说明原因 |
| 实时预览入口 | 统一使用图标、标题、画面参数和「打开」。预览页将镜头选择、取景和采集控件分层，Wi-Fi 未连接时提供连接入口 |
| 文件列表 | 先选「眼镜内」或「手机内」，再浏览和按类型筛选文件。设备容量随存储位置呈现，列表显示当前数量。底部固定导出任务，进入多选后切换为批量操作条 |
| 个人中心 | 页首直接显示账户信息或登录入口，下面按设置、安全、帮助与社区、关于分组。账户相关操作根据登录状态显示 |
| 底部导航 | 控制台、文件、我的分别用 `gauge`、`folder-simple`、`user`。默认描边，选中用同名的主绿填充图标和加粗标签。底栏基准高 68 px，左右统一使用 `--studio-gutter`（17 px），上沿一条极浅灰线。标签下方预留 12 px，并叠加系统底部安全区 |
| 底部弹层与反馈 | 弹层使用明确的标题和操作。确认、忙碌、空列表、失败和完成状态各提供相应文字，提供重试、返回或关闭方式 |

### Ionic Core 组件

[文件管理](https://regoggles-prototype.deluxepangolin7.chatgpt.site/?design=studio&screen=files) 和 [我的](https://regoggles-prototype.deluxepangolin7.chatgpt.site/?design=studio&screen=profile) 是组件样板。当前项目使用本地打包的 Ionic Core 8.7.5，统一使用 `ios` 模式，组件按页面加载。公共样式在 [studio-ionic.css](prototype-web/studio-ionic.css)，通过 Ionic CSS 变量和公开的 Shadow Parts 做主题适配。

| 场景 | 组件 | 使用方式 |
| --- | --- | --- |
| 存储位置和单选筛选 | `ion-segment` / `ion-segment-button` | 两组分段控件的底槽共用 `--studio-device-surface`，等宽排列，白底表示选中。使用 `ionChange` 同步业务状态。[分段控件](https://ionicframework.com/docs/api/segment) |
| 文件与设置列表 | `ion-list` / `ion-item` | 同类记录放在一张白卡中。左侧图标或缩略图、中间内容、右侧状态或进入标记按行对齐。[列表](https://ionicframework.com/docs/api/list) · [列表项](https://ionicframework.com/docs/api/item) |
| 格式和采集模组 | `ion-badge` | 每个标签有独立的浅蓝灰底色，间隔 4 px，空间不足时换行。标签用于展示信息，筛选动作放在分段控件。[标签](https://ionicframework.com/docs/api/badge) |
| 存储和导出进度 | `ion-card` / `ion-progress-bar` | 用主绿表示已用容量或已完成进度，保留百分比和容量文字。导出暂停和继续分别使用 Phosphor `pause-fill` 和 `play-fill`。[进度条](https://ionicframework.com/docs/api/progress-bar) |
| 文件预览与详情 | `ion-modal` | 底部弹层提供拖拽手柄和可点击的关闭按钮，接着呈现详情和相关操作。验证关闭后焦点返回入口。[弹层](https://ionicframework.com/docs/api/modal) |
| 页面主操作 | `ion-button` | 主操作用主绿底和深色文字，悬停和按下使用主题绿的明暗变化，键盘焦点使用深色轮廓，按钮高度至少 44 px。退出登录采用文字按钮，与账户设置分开呈现。[按钮](https://ionicframework.com/docs/api/button) |

## 图标、动效与可访问性

- 使用 [Phosphor Icons](https://phosphoricons.com/) 的 Regular / Fill 配对。同一功能跨页面使用同名图标。设备状态图标 18 px，设置图标 22 px，底栏图标 24 px。设置、返回和独立图标按钮的目标点击区域为至少 44 × 44 px。
- 切换底栏时图标在 180 ms 内轻微上提回弹。系统启用减少动态效果时直接显示选中态。表示任务进度的动画与实际进度同步。
- 采集按压反馈用 90 ms，切页与状态变化用 180 ms，底部弹层用 240 ms 进入、140 ms 退出。切换弹层时直接替换旧弹层，避免遮挡新操作。
- 触屏点击时，轻选择振动 8 ms，拍照 14 ms，开始录制或录音 18 ms，停止时短振两次。仅在浏览器支持振动、页面可见且系统未启用减少动态效果时触发。设计稿缩略图与程序模拟点击不触发振动。
- 可操作图标用可见标签或辅助名称，选中状态同步到 `aria-current` 或对应的控件状态。键盘焦点用清晰的深色轮廓，危险操作同时提供文字提示和确认。

## 新页面交付检查

- 对照控制台确认主绿、字体字重、分组、圆角和图标体系一致，调整内容层级使主读数和主操作容易扫读。
- 在 390 px 和 360 px 宽度运行原型，实际点一遍入口、主操作、失败恢复、返回和底栏切换。
- 检查长设备名、长文件名、大数字、空列表、离线、加载和错误状态。涉及硬件状态时，显示确切数据或使用明确的模拟数据。
- 设计图和交互稿一起收录到 [设计稿列表](prototype-web/mobile-design.html)，以页面名称组织。
