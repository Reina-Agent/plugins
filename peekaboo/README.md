# Peekaboo

让 Agent 通过 [Peekaboo](https://github.com/openclaw/Peekaboo) 看见并操作这台 Mac 上的应用：截图、读界面、点击、输入、菜单和对话框。全部在后台进行，不把窗口提到前面，不动你的鼠标。

Lets the agent see and use the apps on this Mac through [Peekaboo](https://github.com/openclaw/Peekaboo): screenshots, reading the UI, clicks, typing, menus and dialogs. Everything happens in the background, without bringing windows forward or moving your pointer.

## 配置 / Setting up

需要 macOS 15 或更高版本和 Node.js 22 或更高版本（插件用 `npx` 运行 Peekaboo）。没有 Node.js 的话，配置页有安装按钮，或者运行 `brew install node`。

It needs macOS 15 or later and Node.js 22 or later (the plugin runs Peekaboo with `npx`). Without Node.js, use the install button on the configuration page, or run `brew install node`.

在 Reina 插件页装上插件后，点它配置页上的「安装并授权 Peekaboo」：

1. 下载 Peekaboo.app 4.9.12，核对校验和与签名（OpenClaw Foundation，FWJYW4S8P8），装到 `~/Applications`。已经装过就跳过。
2. 打开 Peekaboo.app，它是菜单栏应用。在它的权限清单里给它打开「屏幕录制」和「辅助功能」（新版 macOS 叫「设备控制与数据访问」）。「事件合成」可选，有了它 Agent 能在后台按回车和快捷键。
3. 脚本等到两项权限都有了就结束。

Once the plugin is installed from Reina's Plugins page, click "Install Peekaboo" on its configuration page:

1. It downloads Peekaboo.app 4.9.12, checks its checksum and signature (OpenClaw Foundation, FWJYW4S8P8) and installs it in `~/Applications`, unless it is already installed.
2. It opens Peekaboo.app, a menu bar app. In its permission checklist, allow Screen Recording and Accessibility (Device Control and Data Access on newer macOS). Event Synthesizing is optional: with it the agent can press Return and shortcuts in the background.
3. The script finishes once both permissions are there.

## 为什么要 Peekaboo.app / Why Peekaboo.app

macOS 把屏幕录制和辅助功能权限记在启动程序的那个应用上。插件直接让 Reina 运行 Peekaboo 的话，权限就得给 Reina，Agent 在 shell 里跑的每条命令也就有了这些权限，可以截你的屏、在前台操作。所以插件让 Peekaboo.app 持有权限，MCP 服务器通过 `--bridge-socket` 只找它干活，Reina 自己不需要任何权限。Peekaboo.app 没在运行时，插件会在后台把它打开。

macOS records Screen Recording and Accessibility against the app that starts a program. If Reina ran Peekaboo directly, the permissions would have to go to Reina, and every shell command the agent runs would get them too, able to capture your screen and act in the foreground. So Peekaboo.app holds the permissions, the MCP server works only through it (`--bridge-socket`), and Reina itself needs none. When Peekaboo.app isn't running, the plugin opens it in the background.

## 只在后台操作 / Background only

Peekaboo 的 MCP 服务器不带 `--allow-foreground` 时只在后台操作，由 Peekaboo 自己在执行前拒绝：`foreground: true`、冷启动应用、切换焦点、只指定应用或 PID 的按键、移动鼠标。插件的技能要求 Agent 被拒绝后不要换个办法绕过去，而是告诉你哪一步要在前台做。

Without `--allow-foreground`, Peekaboo's MCP server acts only in the background, and Peekaboo refuses before dispatch: `foreground: true`, cold-launching apps, focus switches, key presses aimed only at an app or PID, pointer moves. The plugin's skill tells the agent not to work around a refusal but to tell you which step needs the foreground.

限制 / Limits:

- 应用没在运行，Peekaboo 打不开它。Agent 会请你打开，或者用 `open -g -a` 在后台启动。/ Peekaboo can't start an app that isn't running; the agent asks you to open it, or starts it behind your windows with `open -g -a`.
- 有些应用不接受后台输入，那一步会做不了。/ Some apps ignore background input, and that step can't be done.

## 插件里有什么 / What it holds

- MCP 服务器：`sh ${PLUGIN_ROOT}/run.sh`，在需要时后台打开 Peekaboo.app，再运行 `npx -y @steipete/peekaboo@4.9.12 mcp --bridge-socket <Peekaboo.app 的 socket>`。安装时由你确认。/ The MCP server: `sh ${PLUGIN_ROOT}/run.sh` opens Peekaboo.app in the background when needed, then runs `npx -y @steipete/peekaboo@4.9.12 mcp --bridge-socket <Peekaboo.app's socket>`. You approve it when installing.
- 关掉的工具：`agent` 和 `analyze` 要另配 AI 服务商，Agent 本身就能做；`browser` 要 Chrome 开远程调试，网页交给浏览器插件。/ Turned off: `agent` and `analyze` need an AI provider of their own and duplicate the agent; `browser` needs Chrome's remote debugging, and web pages belong to a browser plugin.
- 技能 `peekaboo`：后台操作的规则、观察—操作—核对的流程、哪些事先问你。Peekaboo 自己的技能讲的是命令行，这里用不上，所以技能是这个仓库写的。/ The `peekaboo` skill: the background-only rules, the observe–act–verify loop, and what to ask you first. Peekaboo's own skill covers its command line, which this plugin doesn't use, so this one is written here.
- `.reina-plugin/setup.json`：安装按钮。它在 `~/.reina/peekaboo/ready` 记下上次检查通过；你在系统设置里关掉权限的话，再点一次。/ `.reina-plugin/setup.json`: the install button. It notes the last good check in `~/.reina/peekaboo/ready`; if you turn a permission off in System Settings, click it again.

Peekaboo 的 MCP 日志默认写到 `/tmp/peekaboo-mcp.log`。/ Peekaboo's MCP log goes to `/tmp/peekaboo-mcp.log` by default.

## 卸载 / Removing it

在 Reina 里卸载插件，再删掉 `~/Applications/Peekaboo.app`，在系统设置里关掉 Peekaboo 的权限。/ Uninstall the plugin in Reina, delete `~/Applications/Peekaboo.app`, and turn off Peekaboo's permissions in System Settings.

## 来源和许可 / Origin and license

Peekaboo 来自 [openclaw/Peekaboo](https://github.com/openclaw/Peekaboo)，MIT 许可，见 [LICENSE](LICENSE)。图标是 Peekaboo 应用的图标（`Apps/Mac/Peekaboo/Assets.xcassets/AppIcon.appiconset/icon_128x128.png`）。插件的其余文件由 Reina-Agent 编写。

Peekaboo comes from [openclaw/Peekaboo](https://github.com/openclaw/Peekaboo) under the MIT license; see [LICENSE](LICENSE). The logo is the Peekaboo app's icon (`Apps/Mac/Peekaboo/Assets.xcassets/AppIcon.appiconset/icon_128x128.png`). The plugin's other files are written by Reina-Agent.
