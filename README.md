# Reina plugins

Reina 的官方插件目录。Reina 的插件页和 `reina plugin catalog` 直接列出这个仓库里的插件，不需要另外维护列表。

Official plugins for [Reina](https://github.com/Reina-Agent/Reina). Reina's Plugins page and `reina plugin catalog` list what this repository holds; there is no list file to keep.

## 添加插件 / Adding a plugin

一个插件一个文件夹，清单放在 `.reina-plugin/plugin.json`。推到默认分支后，十分钟内出现在 Reina 的插件目录里（点「刷新」立即出现）。也认 Claude Code 的 `.claude-plugin/plugin.json` 和 Codex 的 `.codex-plugin/plugin.json`。

One folder per plugin, with its manifest at `.reina-plugin/plugin.json`. Once it is on the default branch, it shows up in Reina's catalog within ten minutes (Refresh shows it at once). Claude Code's `.claude-plugin/plugin.json` and Codex's `.codex-plugin/plugin.json` work too.

完整步骤（许可、图标、同步脚本、发布前检查）见 [AGENTS.md](AGENTS.md)。/ The full steps (license, logo, sync script, checking before you push) are in [AGENTS.md](AGENTS.md).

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
- 至少声明一项 `skills`、`mcpServers` 或 `hooks` / declare at least one of `skills`, `mcpServers` or `hooks`.
- 清单里的路径都在插件自己的文件夹里；不能有带 install 脚本的 `package.json` / every path stays inside the plugin's folder; no `package.json` with install scripts.

插件要用到需要用户另外安装的程序时，加一个 `.reina-plugin/setup.json`（可选，清单里不用列）。Reina 发现程序不在 PATH 上时，会在插件页给出安装命令：用户看过命令、点了确认，才在终端窗口里运行。只有网址的程序（比如要下载的 App）显示「打开官网」。

When a plugin needs a program the user installs separately, add `.reina-plugin/setup.json` (optional, not listed in the manifest). When the program isn't on PATH, Reina's plugin page shows its install commands and runs them in a terminal window only after the user has seen them and said yes. A program with only a `url` (an app to download, say) gets an Open website button.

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
  ]
}
```

- `command`：程序在 PATH 上的名字 / the program's name on PATH.
- `install`（可选）：按系统写（`macos`、`windows`、`linux`），macOS 和 Linux 用 bash，Windows 用 PowerShell；多行用 `\n` 分开 / optional, per system: bash on macOS and Linux, PowerShell on Windows; separate lines with `\n`.
- `url`（可选）：https 网址，下载页或安装说明 / optional: an https page to download it or read how to install it. `install` 和 `url` 至少写一个 / give at least one of `install` and `url`.

## 安装和更新 / Installing and updating

安装前，Reina 会列出插件会运行的每条命令（MCP 服务器、钩子），用户同意后才装。从这里装的插件会自动更新；运行的命令有变化时，会先请用户审核。

Before installing, Reina shows every command a plugin runs (MCP servers, hooks) and installs it only once the user agrees. Plugins installed from here update by themselves; when the commands they run change, the user reviews the update first.

## 本仓库维护的插件 / Maintained here

| 插件 / Plugin | 做什么 / What it does |
| --- | --- |
| [t3code](t3code/) | 一键安装并配置 T3 Code 接入 Reina ACP，续接桌面端会话 / Install T3 Code and connect Reina over ACP to continue desktop sessions |

## 来自其他项目的插件 / Plugins from other projects

这些插件的技能照搬自原项目，[sync-upstream](.github/workflows/sync-upstream.yml) 每天同步一次。同步只改技能、许可文件和版本号，不改插件运行的命令，所以 Reina 会自动装上。原项目里出现 Reina 不接受的文件时，同步会失败，不会推给用户。

The skills of these plugins come from their own projects, and [sync-upstream](.github/workflows/sync-upstream.yml) copies them again every day. It changes only skills, license files and versions, never the commands a plugin runs, so Reina installs each update by itself. An upstream change that Reina would refuse fails the sync instead of reaching users.

| 插件 / Plugin | 做什么 / What it does | 原项目 / Project | 许可 / License |
| --- | --- | --- | --- |
| [cua](cua/) | 操作这台电脑上的应用 / Uses the apps on this computer | [trycua/cua](https://github.com/trycua/cua) | MIT |
| [ego](ego/) | 用 ego lite 浏览网页 / Browses with ego lite | [citrolabs/ego-lite](https://github.com/citrolabs/ego-lite) | MIT |
