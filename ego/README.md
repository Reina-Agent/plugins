# ego lite

让 Agent 用 [ego lite](https://lite.ego.app/) 浏览网页。它是专为 Agent 做的浏览器，能用你已登录的状态，又不碰你自己的标签页。

Lets the agent browse with [ego lite](https://lite.ego.app/), a browser built for agents: it can use your signed-in sessions without touching your own tabs.

## 先装 ego lite / Install ego lite first

从 https://lite.ego.app/ 下载（macOS、Windows），打开后走完首次引导；引导会把 `ego-browser` 命令放进 `~/.local/bin`。技能里也带着 ego 官方的安装步骤，Agent 找不到 `ego-browser` 时会照着做。

Download it from https://lite.ego.app/ (macOS, Windows), open it and finish the first-run onboarding, which puts the `ego-browser` command in `~/.local/bin`. The skill also carries ego's own install steps, which the agent follows when it can't find `ego-browser`.

## 插件里有什么 / What it holds

- ego 自己的技能 `ego-browser`，原样照搬。它先运行 `ego-browser skill`，按装好的 ego lite 版本取用法说明。/ ego's own `ego-browser` skill, unchanged. It first runs `ego-browser skill`, which prints the guide for the installed ego lite version.
- 没有 MCP 服务器和钩子，安装和更新都不用确认命令。/ No MCP servers or hooks, so installing and updating need no command review.

## 更新 / Updates

技能每天从 citrolabs/ego-lite 同步到这里，Reina 会自动装上新版本。ego lite 本身用 `ego-browser upgrade` 更新。

The skill is copied here from citrolabs/ego-lite every day, and Reina installs the new version by itself. ego lite itself updates with `ego-browser upgrade`.

## 许可 / License

MIT，版权归 CitroLabs，见 [LICENSE](LICENSE)。/ MIT, © CitroLabs; see [LICENSE](LICENSE).
