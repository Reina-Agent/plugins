# T3 Code

把 Reina 接入 [T3 Code](https://t3.codes)（通过 ACP），让你在 T3 Code 的桌面端、Web 或手机客户端里直接导入并继续 Reina 桌面端的历史会话。

Connects Reina to [T3 Code](https://t3.codes) over ACP so you can import Reina desktop sessions and continue them from T3 Code (desktop, web, or mobile).

## 安装与一键配置 / Install & configure

先确认 Reina 桌面端已开启命令行（`设置 → 通用 → 命令行 → 安装`），使 `reina` 可用。装上本插件后，如果电脑还没有 `t3`，Reina 插件页会显示一键安装按钮，执行后会自动完成三步：

1. 安装 T3 Code CLI（`t3`）；
2. 自动把 Reina 幂等写入 `~/.t3/userdata/settings.json`（T3 Code 热重载生效）；
3. 启动 `t3 up` 引导安装后台常驻服务与手机远程方式（T3 Connect 穿透，或局域网 / Tailscale 免账号直连）。

Make sure the `reina` CLI is enabled in Reina Desktop (`Settings → General → Command line → Install`). Once this plugin is installed, Reina's Plugins page shows a one-click install button whenever `t3` is not on `PATH`:

1. Installs the T3 Code CLI (`t3`);
2. Registers Reina in `~/.t3/userdata/settings.json` (hot-reloaded by T3 Code);
3. Launches `t3 up` to install the background service and configure mobile/remote access (T3 Connect, or account-free LAN / Tailscale).

### macOS

```bash
curl -fsSL https://t3.codes/install.sh | sh
```

也可以装桌面版应用 / Or install the desktop app: `brew install --cask t3-code`，或前往 [t3.codes/download](https://t3.codes/download)。

### Linux

```bash
curl -fsSL https://t3.codes/install.sh | sh
```

### Windows (PowerShell)

```powershell
irm https://t3.codes/install.ps1 | iex
```

也可以用 `winget install T3Tools.T3Code` 或从 [t3.codes/download](https://t3.codes/download) 下载桌面版。

### 如果已经装过 T3 Code / Already installed T3 Code

在 Reina 插件页点开 **T3 Code** → 点 `t3code:t3code` 右侧的 **使用** 按钮直接发送即可自动完成检测、配置与手机远程引导（也可以在对话里输入 `$t3code`），或手工运行插件自带脚本：

Open the **T3 Code** plugin details in Reina and click **Use** next to `t3code:t3code` (then send) to auto-detect, configure Reina ACP, and set up mobile/remote access—or run the bundled script directly:

```bash
node ~/.reina/plugins/t3code/skills/t3code/scripts/configure-t3code.mjs
```

脚本会幂等合并下面这项到本地 `~/.t3/userdata/settings.json`（保留你已有的其他配置和 Provider）：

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

## 续接桌面端会话 / Continue desktop sessions

1. 在 T3 Code 里添加和 Reina 桌面端**同一个项目目录**。
2. 打开 **Settings → Providers**，展开 **Reina** 卡片，在 **Native sessions** 里选定项目，点 **List sessions**，对要继续的会话点 **Import**。
3. 切到 T3 Code 续聊前，建议先在 Reina 桌面端关闭该会话，避免双进程同时写入同一个会话导致内存状态不同步。

1. Add the **same workspace folder** in T3 Code as in Reina Desktop.
2. Open **Settings → Providers**, expand the **Reina** card, choose the project under **Native sessions**, click **List sessions**, and click **Import**.
3. Close the session in Reina Desktop before continuing it in T3 Code so two processes do not edit the same in-memory session concurrently.

## 插件里有什么 / What it holds

- `.reina-plugin/setup.json`：检测 `t3`，在插件页提供跨平台一键安装与自动写入配置，以及官方下载页入口。
- 技能 `t3code` 与配置脚本 `configure-t3code.mjs`：随时检查环境、写入/移除配置、排查连接问题或指定开发版 `reina` 路径。
- 不含常驻 MCP 服务器或钩子。

- `.reina-plugin/setup.json`: checks for `t3`, provides one-click cross-platform install + auto-configuration and a download link in Reina's Plugins page.
- Skill `t3code` and `configure-t3code.mjs`: check status, write/remove configuration, troubleshoot, or point to a custom/dev `reina` path.
- Runs no background MCP server or hooks.

> 本插件为 Reina 社区集成插件，与 T3 Tools, Inc. 无官方隶属关系。/ This is an unofficial Reina integration plugin and is not affiliated with or endorsed by T3 Tools, Inc.

## 许可 / License

MIT，见 [LICENSE](LICENSE)。/ MIT; see [LICENSE](LICENSE).
