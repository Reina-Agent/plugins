# T3 Code for Reina

把 [Reina](https://github.com/Reina-Agent/Reina) 通过 **ACP** 接入 [T3 Code](https://t3.codes/)，让你可以在 T3 Code 桌面端、Web 端和手机 App 里直接导入并续接 Reina 桌面端的历史对话。

Connects [Reina](https://github.com/Reina-Agent/Reina) to [T3 Code](https://t3.codes/) over **ACP**, so you can import and continue Reina Desktop sessions across T3 Code desktop, web, and mobile.

> 本插件为纯配置页插件：不添加任何 Skill、MCP 或 Hook，不占用对话提示词上下文。安装后直接点开本插件页面，即可查看环境状态并一键操作。  
> This is a configuration-only plugin: it adds no skills, MCP servers, or hooks, and uses zero prompt context. Open its page in Reina's Plugins view to check status and run one-click actions.

## 快速开始 / Quick Start

1. 在 Reina 左侧边栏打开 **插件** → 点击 **T3 Code** 进入配置页。
2. 在 **环境与状态** 中确认：
   - **T3 Code (`t3`)**：未安装时点击「安装 T3 Code」，在弹出的终端中自动安装 `t3` 并注册 Reina ACP。
   - **Reina 命令行 (`reina`)**：如未在 `PATH` 中，请在 **Reina → 设置 → 通用 → 命令行** 开启（macOS 也会自动回退到 `/Applications/Reina.app/Contents/Resources/bin/reina`）。
   - **Reina ACP 接入配置**：如果显示「待配置」，点击下方 **快捷配置 → 一键配置**，自动写入 `~/.t3/userdata/settings.json`（T3 Code 热加载，无需重启）。
3. 完成后点击 **重新检查**，看到全部就绪即可。

## 在 T3 Code 里续接 Reina 桌面端会话 / Continue Reina Desktop Sessions

1. 打开 T3 Code（桌面端、Web 或手机 App），把你在 Reina 桌面端工作过的项目目录添加进去。
2. 进入 **Settings → Providers → Reina → Native sessions → List sessions**，点击 **Import** 导入对应的 Reina 桌面端会话。
3. 之后即可像原生线程一样继续追问、查看工具调用与 diff、响应权限审批和交互提问。

## 手机远程接入 / Mobile & Remote Access

本机桌面使用 T3 Code **不需要登录账号**。如果需要用手机远程操作本机 Reina，在配置页的 **快捷配置** 中点击：

- **配置远程（`t3 up`）**：交互式配置后台常驻服务，并选择两种远程方式之一：
  - **免账号（局域网 / Tailscale）**：同一 Wi-Fi 或安装 Tailscale 后直连，无需注册 T3 账号。
  - **T3 Connect（登录账号）**：通过加密中继实现手机 4G/5G 公网随时直连。
- **扫码配对（`t3 pair`）**：在终端生成配对二维码与链接，用手机 T3 Code App（[iOS](https://apps.apple.com/us/app/t3-code-remote-claude-more/id6787819824) / [Android](https://play.google.com/store/apps/details?id=com.t3tools.t3code)）扫码即连。

## 写入了什么配置 / What Gets Configured

配置动作只会向 `$T3CODE_HOME/userdata/settings.json`（默认 `~/.t3/userdata/settings.json`）写入 `providerInstances.acpRegistry_reina`，不会覆盖你的其他配置：

```json
{
  "providerInstances": {
    "acpRegistry_reina": {
      "driver": "acpRegistry",
      "displayName": "Reina",
      "enabled": true,
      "config": {
        "source": "local",
        "commandPath": "reina",
        "commandArgs": ["acp"]
      }
    }
  }
}
```

随时可以点击配置页里的 **移除配置** 安全清理该条目。

## 声明与许可 / Disclaimer & License

- `logo.png` 为 T3 Code 官方应用图标（来源：`pingdotgg/t3code` 的 `assets/prod/t3-black-web-apple-touch-180.png`）。/ `logo.png` is T3 Code's official app icon (`assets/prod/t3-black-web-apple-touch-180.png` in `pingdotgg/t3code`).
- 本插件为 Reina 维护的非官方集成插件，与 T3 Tools, Inc. 无隶属或背书关系。T3 Code、T3 Connect 及其图标为 T3 Tools, Inc. 的商标。
- This is an unofficial integration plugin maintained by Reina-Agent and is not affiliated with or endorsed by T3 Tools, Inc. T3 Code, T3 Connect, and their logo are trademarks of T3 Tools, Inc.
- 许可 / License：MIT，见 [LICENSE](LICENSE)。
