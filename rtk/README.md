# rtk

让 Agent 的 shell 命令经过 [rtk](https://github.com/rtk-ai/rtk) 运行。rtk 运行原命令，把输出压缩后再交给模型：保留错误、失败、改动和数量，去掉进度条、样板和重复行，节省 token。

Runs the agent's shell commands through [rtk](https://github.com/rtk-ai/rtk). rtk runs the real command and condenses its output before the model reads it: errors, failures, changes and counts stay, progress bars, boilerplate and repeated lines go, and that saves tokens.

## 先装 rtk / Install rtk first

macOS:

```bash
brew install rtk
```

Linux（或没有 Homebrew 的 macOS / or macOS without Homebrew）:

```bash
curl -fsSL https://raw.githubusercontent.com/rtk-ai/rtk/refs/heads/master/install.sh | sh
```

安装脚本把 `rtk` 放在 `~/.local/bin`。Reina 启动时读你登录 shell 的 PATH，所以终端里能运行 `rtk`，Reina 就能找到它。插件的配置页也能安装和更新 rtk。

The install script puts `rtk` in `~/.local/bin`. Reina reads your login shell's PATH when it starts, so if `rtk` runs in a terminal, Reina finds it. The plugin's configuration page can install and update rtk too.

不用运行 `rtk init`：那是给 Claude Code 等其他 Agent 用的，这个插件替它接好了 Reina。/ You don't need `rtk init`: it sets up Claude Code and other agents, and this plugin does that part for Reina.

只想要 Apache-2.0 版（不含 BUSL 授权的 pipeline 引擎）的话，装 `rtk-oss`：`brew install rtk-ai/tap/rtk-oss`，或在安装脚本前加 `RTK_EDITION=oss`。/ For the Apache-2.0-only edition (without the BUSL-licensed pipeline engine), install `rtk-oss`: `brew install rtk-ai/tap/rtk-oss`, or put `RTK_EDITION=oss` before the install script's `sh`.

## 插件里有什么 / What it holds

- `hooks/hooks.json`, `hooks/rtk-rewrite.sh`：`run_shell` 的 `preToolUse` 钩子。它把调用交给 `rtk hook claude`，后者把 rtk 认识的命令改写成 rtk 版本（`git status` 变成 `rtk git status`），其他字段不动。以下情况原样运行：没装 rtk；命令在后台运行（服务器、watcher、PTY），因为 rtk 要等命令结束才输出；rtk 要求确认改写，因为钩子没法在 Reina 里请用户确认。
  A `preToolUse` hook on `run_shell`. It hands the call to `rtk hook claude`, which rewrites the commands rtk knows into their rtk form (`git status` becomes `rtk git status`) and leaves the other fields alone. A command runs as sent when rtk isn't installed; when it runs in the background (a server, watcher or PTY), since rtk prints only once a command exits; or when rtk asks to confirm the rewrite, which a hook can't do in Reina.
- `skills/rtk/`：告诉模型输出被压缩了，被截断时怎么用 `rtk recall` 取回，输出没法用时怎么用 `rtk bypass` 重跑。/ Tells the model that output is condensed, how to get cut lines back with `rtk recall`, and when to rerun with `rtk bypass`.
- `.reina-plugin/setup.json`：配置页上的 rtk 安装、检查和更新。/ Installing, checking and updating rtk from the configuration page.

需要 Reina 0.0.41 或更新：从这个版本起，Reina 告诉钩子哪些命令在后台运行，被钩子改写过的服务器命令也照样放到后台。/ Needs Reina 0.0.41 or later, which tells hooks which commands run in the background and keeps a server in the background after a hook rewrites its command.

0.0.40 的命令行不检查版本要求，也不告诉钩子这些，所以钩子自己按 Reina 放到后台的规则（`npm run dev`、`next dev`、`tail -f` 等）识别服务器和 watcher，原样运行。/ The 0.0.40 CLI doesn't check that requirement or tell hooks this, so the hook also recognizes the servers and watchers Reina backgrounds by itself (`npm run dev`, `next dev`, `tail -f` and the like), by Reina's own rules, and runs them as sent.

rtk 的遥测默认关闭，不同意就不发送任何数据（`rtk telemetry status`）。/ rtk's telemetry is off unless you opt in (`rtk telemetry status`).

## 来源和许可 / Origin and license

本插件是 Reina 为 rtk 写的，rtk 本身没有提供 Reina 插件。技能参考了 rtk 的 [`hooks/rtk-awareness.md`](https://github.com/rtk-ai/rtk/blob/develop/hooks/rtk-awareness.md)（Apache-2.0），文字是重写的。`logo.jpg` 是 GitHub 上 [rtk-ai](https://github.com/rtk-ai) 组织的头像。本插件与 RTK AI Labs 无隶属或背书关系。

Reina wrote this plugin for rtk, which ships none for Reina. The skill draws on rtk's [`hooks/rtk-awareness.md`](https://github.com/rtk-ai/rtk/blob/develop/hooks/rtk-awareness.md) (Apache-2.0), in new words. `logo.jpg` is the avatar of the [rtk-ai](https://github.com/rtk-ai) organization on GitHub. This plugin is not affiliated with or endorsed by RTK AI Labs.

插件本身用 MIT 许可（见 [LICENSE](LICENSE)）。插件不带 rtk；rtk 由你自己安装，许可是 Apache-2.0 加 BUSL-1.1（pipeline 引擎），见 [rtk 的说明](https://github.com/rtk-ai/rtk#editions-and-licence)。

The plugin is MIT-licensed (see [LICENSE](LICENSE)). It doesn't include rtk, which you install yourself and which is licensed Apache-2.0 plus BUSL-1.1 for its pipeline engine; see [rtk's editions and licence](https://github.com/rtk-ai/rtk#editions-and-licence).
