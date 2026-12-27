# Reina plugins

Reina 的官方插件目录。Reina 的插件页和 `reina plugin catalog` 直接列出这个仓库里的插件，不需要另外维护列表。

Official plugins for [Reina](https://github.com/Reina-Agent/Reina). Reina's Plugins page and `reina plugin catalog` list what this repository holds; there is no list file to keep.

## 添加插件 / Adding a plugin

一个插件一个文件夹，清单放在 `.reina-plugin/plugin.json`。推到默认分支后，十分钟内出现在 Reina 的插件目录里（点「刷新」立即出现）。也认 Claude Code 的 `.claude-plugin/plugin.json` 和 Codex 的 `.codex-plugin/plugin.json`。

One folder per plugin, with its manifest at `.reina-plugin/plugin.json`. Once it is on the default branch, it shows up in Reina's catalog within ten minutes (Refresh shows it at once). Claude Code's `.claude-plugin/plugin.json` and Codex's `.codex-plugin/plugin.json` work too.

完整步骤（许可、图标、同步脚本、发布前检查）见 [AGENTS.md](AGENTS.md)。/ The full steps (license, logo, sync script, checking before you push) are in [AGENTS.md](AGENTS.md).

插件页按分类显示插件。分类写在仓库根目录的 [.reina-plugin/categories.json](.reina-plugin/categories.json)，按其中的顺序显示；新插件记得放进一个分类，没放的显示在「其他」里。分类不写在插件清单里，因为 Reina 的清单不接受多余的字段。旧版 Reina 不读这个文件，照旧显示一个列表。

The Plugins page groups plugins by category. The categories are in [.reina-plugin/categories.json](.reina-plugin/categories.json) at the top of the repository, shown in its order; put a new plugin in one, or it shows under Other. The manifest has no category, since Reina's manifest refuses unknown keys. Older Reina versions don't read the file and show one list as before.

```text
web-browser/
  .reina-plugin/plugin.json
  skills/browse/SKILL.md
  mcp.json
  server.js
```

`.reina-plugin/plugin.json`:

```json
{
  "schemaVersion": 1,
  "name": "web-browser",
  "version": "0.1.0",
  "description": "Lets the agent open pages and read them.",
  "author": "Reina-Agent",
  "skills": ["skills/browse/SKILL.md"],
  "mcpServers": ["mcp.json"]
}
```

`mcp.json`（`${PLUGIN_ROOT}` 是插件装好后所在的文件夹 / the installed plugin's folder）:

```json
{
  "schemaVersion": 1,
  "mcpServers": {
    "browser": { "command": "node", "args": ["${PLUGIN_ROOT}/server.js"] }
  }
}
```

- `name`：小写字母、数字和连字符 / lowercase letters, digits and hyphens.
- `version`：完整的 SemVer，例如 1.2.3 / a full SemVer version, such as 1.2.3.
- `icon`（可选）：插件文件夹里的 PNG、SVG、JPEG 或 WebP 图标，最大 128 KiB，显示在 Reina 的插件列表里 / optional: a PNG, SVG, JPEG or WebP logo in the plugin's folder, at most 128 KiB, shown in Reina's plugin list.
- 至少声明一项 `skills`、`mcpServers`、`hooks`、`hostBindings`，或者提供有效的 `.reina-plugin/setup.json`（纯配置页插件） / declare at least one of `skills`, `mcpServers`, `hooks`, `hostBindings`, or provide a valid `.reina-plugin/setup.json` (configuration-only plugin).
- 清单里的路径都在插件自己的文件夹里；不能有带 install 脚本的 `package.json` / every path stays inside the plugin's folder; no `package.json` with install scripts.

插件需要用户另外安装程序、检查本机配置状态或提供一键配置动作时，加一个 `.reina-plugin/setup.json`（可选，清单里不用列）。Reina 会在插件的详情配置页里展示环境状态（只读检测，不自动执行任何命令）和快捷操作按钮；所有终端命令都在用户看过完整脚本并确认后才在终端窗口里运行。只有网址的程序或动作显示打开链接按钮。

When a plugin needs a program installed separately, read-only status checks, or one-click configuration actions, add `.reina-plugin/setup.json` (optional, not listed in the manifest). Reina renders a dedicated Configuration page for the plugin showing live read-only status and action buttons; every terminal script is shown to the user for confirmation before opening in a terminal window. Link-only entries open their `https://` URL.

```json
{
  "schemaVersion": 1,
  "tools": [
    {
      "command": "cua-driver",
      "name": "Cua Driver",
      "install": {
        "macos": "/bin/bash -c \"$(curl -fsSL https://cua.ai/driver/install.sh)\"",
        "windows": "irm https://cua.ai/driver/install.ps1 | iex",
        "linux": "/bin/bash -c \"$(curl -fsSL https://cua.ai/driver/install.sh)\""
      },
      "url": "https://cua.ai/docs/cua-driver/quickstart"
    }
  ],
  "checks": [
    {
      "id": "reina-acp",
      "label": "Reina ACP 配置",
      "type": "json_key",
      "path": "~/.t3/userdata/settings.json",
      "key": "providerInstances.acpRegistry_reina.enabled",
      "equals": true
    }
  ],
  "actions": [
    {
      "id": "configure-acp",
      "label": "写入 Reina ACP 配置",
      "buttonLabel": "一键配置",
      "variant": "primary",
      "satisfiesCheck": "reina-acp",
      "run": { "macos": "…", "windows": "…", "linux": "…" }
    }
  ]
}
```

- `tools`（可选）：外部依赖程序（`command`、`name`、`description`、`install`、`url`）。
- `checks`（可选）：只读环境检查，支持 `command`、`env`、`file_exists`、`json_key`（路径必须在 `~/` 下或通过 `envDir` 指定，从不执行命令）。
- `actions`（可选）：交互式配置动作（`id`、`label`、`description`、`buttonLabel`、`variant`、`icon`、`requires`、`satisfiesCheck`、`run`、`url`），`tools`/`checks`/`actions` 至少写一项。

## 安装和更新 / Installing and updating

安装前，Reina 会列出插件会运行的每条命令（MCP 服务器、钩子），用户同意后才装。从这里装的插件会自动更新；运行的命令有变化时，会先请用户审核。

Before installing, Reina shows every command a plugin runs (MCP servers, hooks) and installs it only once the user agrees. Plugins installed from here update by themselves; when the commands they run change, the user reviews the update first.

## 本仓库维护的插件 / Maintained here

| 插件 / Plugin | 做什么 / What it does |
| --- | --- |
| [peekaboo](peekaboo/) | 通过 Peekaboo 在后台看见并操作 Mac 上的应用，权限只给 Peekaboo.app / Sees and uses the apps on your Mac in the background through Peekaboo, with the permissions held by Peekaboo.app |
| [playwright-extension](playwright-extension/) | 通过 Playwright Extension 操作你自己的 Chrome，用你已登录的网站 / Uses your own Chrome, with your signed-in sites, through the Playwright Extension |
| [rtk](rtk/) | shell 命令经过 rtk 运行，输出压缩后再进上下文，节省 token / Runs shell commands through rtk, which condenses their output to save tokens |
| [t3code](t3code/) | 一键安装并配置 T3 Code 接入 Reina ACP，续接桌面端会话 / Install T3 Code and connect Reina over ACP to continue desktop sessions |

## 来自其他项目的插件 / Plugins from other projects

这些插件的技能照搬自原项目，[sync-upstream](.github/workflows/sync-upstream.yml) 每天同步一次。同步只改技能、许可文件和版本号，不改插件运行的命令，所以 Reina 会自动装上。原项目里出现 Reina 不接受的文件时，同步会失败，不会推给用户。

The skills of these plugins come from their own projects, and [sync-upstream](.github/workflows/sync-upstream.yml) copies them again every day. It changes only skills, license files and versions, never the commands a plugin runs, so Reina installs each update by itself. An upstream change that Reina would refuse fails the sync instead of reaching users.

| 插件 / Plugin | 做什么 / What it does | 原项目 / Project | 许可 / License |
| --- | --- | --- | --- |
| [cua](cua/) | 操作这台电脑上的应用 / Uses the apps on this computer | [trycua/cua](https://github.com/trycua/cua) | MIT |
| [ego](ego/) | 用 ego lite 浏览网页 / Browses with ego lite | [citrolabs/ego-lite](https://github.com/citrolabs/ego-lite) | MIT |
| [excel](excel/) | 创建、读取和修改 Excel 表格 / Creates, reads and edits Excel spreadsheets | [anthropics/skills](https://github.com/anthropics/skills) | Apache-2.0 |
| [jprism](jprism/) | 纯 Rust Java/Android 反编译、字节码调用图导航与序列化编解码 / Pure-Rust Java/Android decompiler, call-graph navigator, and ObjectStream codec | [7-e1even/jprism](https://github.com/7-e1even/jprism) | MIT |
| [pdf](pdf/) | 读取、生成、合并和拆分 PDF，填写表单 / Reads, creates, merges and splits PDFs, and fills in forms | [anthropics/skills](https://github.com/anthropics/skills) | Apache-2.0 |
| [ppt](ppt/) | 创建、读取和修改 PowerPoint 演示文稿 / Creates, reads and edits PowerPoint decks | [anthropics/skills](https://github.com/anthropics/skills) | Apache-2.0 |
| [word](word/) | 创建、读取和修改 Word 文档 / Creates, reads and edits Word documents | [anthropics/skills](https://github.com/anthropics/skills) | Apache-2.0 |
