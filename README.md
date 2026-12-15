<div align="center">
  <img src="icon.svg" width="76" height="76" alt="Islands UI" />
  <h1>Islands UI</h1>
  <p><strong>为 DeepSeek Harness 打造的浮岛式界面皮肤</strong></p>
  <p>圆角岛屿 · 常驻左侧栏 · 置顶聚合 · 可调强调色</p>
  <p>
    <a href="https://www.npmjs.com/package/dsh-islands-ui"><img alt="npm" src="https://img.shields.io/npm/v/dsh-islands-ui?style=flat-square" /></a>
    <a href="https://www.npmjs.com/package/dsh-islands-ui"><img alt="downloads" src="https://img.shields.io/npm/dm/dsh-islands-ui?style=flat-square" /></a>
    <a href="https://github.com/DawnCHL/dsh-islands-ui"><img alt="GitHub" src="https://img.shields.io/badge/GitHub-DawnCHL%2Fdsh--islands--ui-3b3b3b?style=flat-square" /></a>
    <a href="LICENSE"><img alt="License" src="https://img.shields.io/npm/l/dsh-islands-ui?style=flat-square" /></a>
    <img alt="DSH 0.2.2-rc.1–0.3.0-rc.1" src="https://img.shields.io/badge/DeepSeek%20Harness-0.2.2--rc.1%E2%80%930.3.0--rc.1-4f7cff?style=flat-square" />
    <img alt="Platform: macOS, Windows, Linux" src="https://img.shields.io/badge/platform-macOS%20%7C%20Windows%20%7C%20Linux-3b3b3b?style=flat-square" />
  </p>
</div>

<p align="center">
  <img src="assets/all-panels.png" alt="Islands UI 主界面：左侧栏、会话区、右侧栏与底部面板" width="100%" />
</p>

Islands UI 把 Harness 的三栏界面重新组织成一组悬浮在纯色画布上的圆角岛屿：左侧常驻图标栏、独立的工作区列表、主会话区、右侧工作台和底部面板各自成块，用 5px 的画布间隙与发丝描边分层。它不修改 Harness 的会话、设置或插件逻辑，只重绘界面。

---

## 安装

```bash
# 桌面端默认 profile
dsh plugin --profile desktop add dsh-islands-ui

# 浏览器 / 远程场景使用的 web profile
dsh plugin --profile web add dsh-islands-ui
```

安装后刷新页面（`⌘R` / `Ctrl+R`）。皮肤默认开启；可在 **设置 → Islands UI** 关闭，关闭后立即恢复 Harness 默认外观，偏好和强调色会保留。

> 支持 DSH `0.2.2-rc.1` 起的 `0.2.x` 与 `0.3.x`（含预发布，`>=0.2.2-rc.1 <0.4.0-0`）；区间外的版本不会加载，已在 `0.3.0-rc.1` 实测。DSH 升级后如果界面结构发生变化，皮肤可能自动停用并提示，更新插件后刷新即可恢复。

离线或手动安装本地包：

```bash
dsh plugin --profile desktop add ./dsh-islands-ui-<version>.tgz
```

### 更新

重新执行安装命令，或从插件商店更新，然后刷新页面。如果提示已安装，可先卸载再安装。

### 卸载

```bash
dsh plugin --profile desktop remove dsh-islands-ui
```

卸载后刷新页面；皮肤偏好仍保存在本机，重新安装会沿用。

---

## 宣传图

<p align="center">
  <img src="assets/promo-cover.png" width="32%" alt="Islands UI 宣传图：更现代的界面，更完整的交互" />
  <img src="assets/promo-themes.png" width="32%" alt="Islands UI 宣传图：亮暗主题，自由选择" />
  <img src="assets/promo-install.png" width="32%" alt="Islands UI 宣传图：三步安装" />
</p>

---

## 界面预览

| 新会话 | 工作区折叠 |
| :---: | :---: |
| ![新会话](assets/new_session.png) | ![工作区折叠](assets/workspace-closed.png) |
| **置顶与定位** | **设置 · Islands UI** |
| ![置顶与定位](assets/pin-session.png) | ![设置](assets/settings.png) |

---

## 功能

| | 功能 | 说明 |
| :---: | --- | --- |
| 🏝 | **浮岛布局** | 画布、主会话、工作区、右侧栏、底部面板各自独立；扁平无投影，以色块 + 1px 发丝线分隔 |
| 🧭 | **常驻左侧栏** | 工作区与全部插件图标直接排列；首页按钮只作会话 / 工作区抽屉触发器、不占选中态（hover 浅色反馈、点击半透明涟漪）；面板图标点击切换，按住拖动排序（浮动预览跟随鼠标），右键显示 / 隐藏图标；悬停图标时右侧浮出名称气泡（暗底白字，跟随亮 / 暗主题反转） |
| ⚙️ | **独立设置页** | 设置 → Islands UI：皮肤开关单列；基础设置（强调色、模型选择器覆写、接管 ⌘B / Ctrl+B）、输入设置（平滑光标）、图标设置（统一工作区图标）分层排列 |
| 📌 | **置顶聚合** | 置顶会话同时保留在原工作区，并聚合到「新会话」与「工作区」标题之间；分类可折叠 |
| 🎨 | **工作区图标** | 右键工作区 →「更改图标…」，从 69 个精选 Lucide 图标中选择（可搜索）或恢复默认；所有工作区默认都是 `folder`（新装时现存工作区一并种上），设置页还可一键全部改为 `folder`；每个工作区独立保存，只影响侧栏显示 |
| 🌙 | **深色模式** | 完整深色配色：近黑画布、深灰岛屿、白色透明交互层与深色阴影 |
| 🔄 | **桌面更新入口** | 设置齿轮上方常驻；发现新版本、下载、校验、安装与失败各有独立状态；30px 圆钮，下载按宿主百分比画进度环，校验匀速绕圈、安装加快并呼吸 |
| ⌨️ | **快捷键** | `⌘B` 折叠工作区（可在设置里关闭接管）、`⌥⌘B` 右侧栏、`⌘,` 设置、`⌘⇧M` 模型弹层（开启覆写后）；按钮悬停显示当前键位 |

所有改动都在界面层完成；左侧栏图标排序与显隐、置顶聚合、定位和设置页不会修改 Harness 的会话、设置或插件数据。

### 设计语言

| 层级 | 规则 |
| --- | --- |
| 画布 | 纯色 `#f7f7f7`（深色 `#0f1012`），不透明、无毛玻璃 |
| 岛屿 | 白色 / 深灰表面，16–20px 圆角，1px 发丝描边，无投影 |
| 间距 | 所有岛屿统一 5px 间隙，左右、顶部、底部、底部面板四周一致 |
| 顶部栏 | 40px 窗口栏，承载对话工具组和右侧栏开关；macOS 避开红绿灯，Linux 从 8px 开始，浏览器（web profile）没有窗口装饰，折叠按钮对齐工作区岛的列。Windows 不渲染该顶栏：标题栏保留原生侧栏开关，右侧工具回到会话头原生位置 |
| 强调色 | 默认品牌蓝，可改为紫 / 绿 / 橙 / 粉 / 红或任意取色 |
| 模型选择器 | 默认使用 DSH 原生弹层，保留「启用智能体团队协作」等原生选项；可在设置里开启 Islands 的模型 / 推理菜单覆写 |
| 输入光标 | 对话输入框使用平滑光标：同一行内随选区滑动、换行直达，颜色跟随强调色；可在设置中关闭 |

### 常用快捷键

| 快捷键 | 功能 |
| --- | --- |
| `⌘B` / `Ctrl+B` | 折叠 / 展开工作区（可在设置 · Islands UI 里关闭接管） |
| `⌥⌘B` / `Ctrl+Alt+B` | 打开 / 关闭右侧栏 |
| `⌘,` / `Ctrl+,` | 打开设置 |
| `⌘⇧M` / `Ctrl+Shift+M` | 打开 Islands 模型 / 推理弹层（需开启「覆写模型选择器」） |
| `⌘N` / `Ctrl+N` | 新会话 |
| `⌘K` / `Ctrl+K` | 搜索会话 |
| `⌘/` / `Ctrl+/` | 快捷键向导 |

> 快捷键沿用 Harness 的绑定系统，可在「设置 → 快捷键」里重新绑定；悬停对应按钮会显示当前键位。

> 工作区折叠默认由皮肤接管这两个组合键；关掉设置 · Islands UI 里的「接管 ⌘B / Ctrl+B」后皮肤不再拦截，交还给 Harness 自己的「收起左侧栏」绑定（Web 端默认是 `⌥⌘B`，可改绑成 `⌘B`）。

---

## 平台支持

| 平台 | 状态 |
| --- | --- |
| macOS | ✅ 已实测 |
| Windows | ✅ 已实测（原生标题栏布局） |
| Linux | 🟡 按原生窗口装饰适配，尚未实测 |

Windows 使用 DSH 原生标题栏，不渲染插件的 40px 顶栏；工作区折叠由标题栏左上角的原生侧栏按钮控制，右侧栏开关与会话工具留在 DSH 原生会话头位置。macOS / Linux 使用同一套 40px 顶栏；Linux 的窗口装饰因桌面环境而异。

浏览器里没有窗口装饰，也没有红绿灯可让：皮肤给 `<html>` 写 `data-islands-web`，顶栏的左侧留白改用「轨道 + 两段 5px 内缩 + 工作区岛的 6px 行距」，折叠按钮因此落在工作区岛第一行上方，而不是贴在窗口左上角。桌面壳（`dsh-app:` 协议并带 `dshDesktop` 桥）不会写这个标记，macOS / Linux / Windows 的顶栏布局保持原样。

> 反馈时请附上系统版本、DSH 版本、窗口尺寸和截图，方便定位问题。

---

## 数据与隐私

皮肤只重绘界面，不会修改或上传你的会话、设置或插件数据。

总开关、强调色、模型选择器覆写、工作区快捷键接管、平滑光标开关、置顶折叠、左侧栏顺序和工作区图标保存在本机浏览器存储中；关闭皮肤不会删除这些偏好。需要重置时，可在设置中改回默认，或清除该站点的本地存储。

---

## 兼容性

- 支持 DSH `0.2.2-rc.1` 起的 `0.2.x` 与 `0.3.x`（含预发布，`>=0.2.2-rc.1 <0.4.0-0`）；区间外的版本不会加载，已在 `0.3.0-rc.1` 实测。
- 如果 DSH 升级改变了关键界面结构，皮肤会自动停用并提示；更新 Islands UI 后刷新页面即可恢复。确认界面正常时，可在 **设置 → Islands UI** 临时重新启用。
- 深色模式跟随 DSH；强调色会同时作用于皮肤和原生按钮。
- 不建议同时启用多个主题/皮肤：它们会修改同一批界面配色和布局规则，后加载的会覆盖先加载的。
- 工作区图标与 `dsh-workspace-icons` 二选一：两者都装饰工作区行的前置文件夹格，同时启用会争用同一个位置。
- Windows 使用原生标题栏；Linux 使用原生窗口装饰，不同桌面环境的表现可能有差异。

---

## 常见问题

**安装后没有变化？**

先确认当前 DSH 配置（profile）中插件已启用，并刷新页面（`⌘R` / `Ctrl+R`）。如果 DSH 版本低于 `0.2.2-rc.1` 或超出插件声明的支持区间，插件不会被加载，请升级 DSH 或更新插件；也可以到 **设置 → Islands UI** 查看皮肤状态。

**会修改我的会话、设置或插件数据吗？**

不会。皮肤只重绘界面；总开关、强调色、模型选择器覆写、平滑光标开关、置顶折叠和左侧栏顺序保存在本机浏览器存储中。

**怎么彻底恢复默认外观？**

在 **设置 → Islands UI** 关闭总开关即可立即恢复。需要连偏好一起重置时，清除该站点的本地存储。

**可以和别的主题/皮肤同时开吗？**

不建议。多个皮肤会同时修改同一批界面配色和布局规则，后加载的会覆盖前一个。

**为什么某些界面还是旧样式？**

DSH 升级可能改变界面结构；皮肤检测到关键界面不匹配时会自动停用，避免出现双栏重叠。更新 Islands UI 到适配当前 DSH 的版本后刷新即可恢复；确认界面正常时，也可以在设置页点「仍然启用」临时开启（下次启动会重新检测）。

**Windows / Linux 能用吗？**

Windows 已实测，使用原生标题栏布局；Linux 按原生窗口装饰适配，尚未实测。遇到标题栏、拖拽区或窗口按钮问题，欢迎反馈。

---

## 反馈

- 遇到 Bug 或兼容性问题：[提交 Issue](https://github.com/DawnCHL/dsh-islands-ui/issues)
- 反馈时请附上系统版本、DSH 版本、窗口尺寸和截图。
- 功能建议也欢迎在 Issues 中提出。
- 安全漏洞：请不要开公开 Issue，按 [SECURITY.md](https://github.com/DawnCHL/dsh-islands-ui/blob/main/SECURITY.md) 私密报告。

## License

[MIT](LICENSE) © DawnCHL

<p align="center"><sub>Made for DeepSeek Harness · Islands UI</sub></p>
