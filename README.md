# Reina plugins

Reina 的官方插件目录。Reina 设置里的「插件 → 插件目录」和 `reina plugin catalog` 直接列出这个仓库里的插件，不需要另外维护列表。

Official plugins for [Reina](https://github.com/Reina-Agent/Reina). Reina's plugin catalog (Settings → Plugins → Catalog, and `reina plugin catalog`) lists what this repository holds; there is no list file to keep.

## 添加插件 / Adding a plugin

一个插件一个文件夹，清单放在 `.reina-plugin/plugin.json`。推到默认分支后，十分钟内出现在 Reina 的插件目录里（点「刷新」立即出现）。也认 Claude Code 的 `.claude-plugin/plugin.json` 和 Codex 的 `.codex-plugin/plugin.json`。

One folder per plugin, with its manifest at `.reina-plugin/plugin.json`. Once it is on the default branch, it shows up in Reina's catalog within ten minutes (Refresh shows it at once). Claude Code's `.claude-plugin/plugin.json` and Codex's `.codex-plugin/plugin.json` work too.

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
- 至少声明一项 `skills`、`mcpServers` 或 `hooks` / declare at least one of `skills`, `mcpServers` or `hooks`.
- 清单里的路径都在插件自己的文件夹里，不能带安装脚本 / every path stays inside the plugin's folder; no install scripts.

## 安装和更新 / Installing and updating

安装前，Reina 会列出插件会运行的每条命令（MCP 服务器、钩子），用户同意后才装。从这里装的插件会自动更新；运行的命令有变化时，会先请用户审核。

Before installing, Reina shows every command a plugin runs (MCP servers, hooks) and installs it only once the user agrees. Plugins installed from here update by themselves; when the commands they run change, the user reviews the update first.
