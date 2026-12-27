# jprism

让 Agent 通过 [jprism](https://github.com/7-e1even/jprism) 分析、反编译与导航 Java / Android 二进制文件（`.class` / `.jar` / `.war` / `.ear` / `.jmod` / JDK `lib/modules` / `.dex` / `.apk` / `.aab`），并无损编解码 Java 原生序列化（`ObjectStream`）数据。纯 Rust 原生二进制，运行时不依赖 JDK。

Lets the agent inspect, decompile, and navigate call graphs across Java and Android binaries (`.class`, `.jar`, `.war`, `.ear`, `.jmod`, JDK `lib/modules`, `.dex`, `.apk`, `.aab`) and transcode Java `ObjectStream` payloads through [jprism](https://github.com/7-e1even/jprism). Pure-Rust native binary with zero JDK runtime dependency.

## 先装 jprism / Install jprism first

也可以直接在 Reina 的插件详情页点击一键安装按钮。/ You can also use the one-click Install button on the plugin's Configuration page in Reina.

macOS / Linux:

```bash
curl -fsSL https://github.com/7-e1even/jprism/releases/latest/download/install.sh | sh
```

Windows (PowerShell):

```powershell
irm https://github.com/7-e1even/jprism/releases/latest/download/install.ps1 | iex
```

安装脚本默认将 `jprism` 装到 `~/.local/bin` 并自动校验 `checksums.txt` 的 SHA-256。Reina 启动时读取你登录 shell 的 PATH，确保 `~/.local/bin` 在 PATH 中即可；如果刚改了 shell 配置，重开 Reina。/ The installer places `jprism` in `~/.local/bin` and verifies its SHA-256 against `checksums.txt`. Reina reads your login shell's PATH on startup; restart Reina if you just updated your shell profile.

## 插件里有什么 / What it holds

- `jprism` 技能，来自 [7-e1even/jprism](https://github.com/7-e1even/jprism) 的 `skills/jprism`，引导 Agent 默认采用低 Token 的「先建 `.jidx` 索引、再导航调用链、最后按需单方法反编译」工作流。/ The `jprism` skill copied from `skills/jprism` in [7-e1even/jprism](https://github.com/7-e1even/jprism), guiding agents to use the token-frugal index-first (`jprism index` + `jprism nav` + on-demand `nav show`) workflow.
- `.reina-plugin/setup.json`：在 Reina 配置页中提供 `jprism` 安装状态只读检测、一键安装与一键更新按钮。/ `.reina-plugin/setup.json`: provides read-only installation status checks plus one-click install and update buttons on Reina's Configuration page.

## 更新 / Updates

技能每天从 `7-e1even/jprism` 同步到这里，Reina 会自动更新。`jprism` 二进制本身可在插件配置页点击「更新 / Update」或重新运行上面的安装脚本。

The skill syncs daily from `7-e1even/jprism` and updates automatically in Reina. To update the `jprism` binary itself, click **Update** on the Configuration page or re-run the install command above.

`logo.svg` 来自 `7-e1even/jprism` 的 `assets/logo.svg`。/ `logo.svg` comes from `assets/logo.svg` in `7-e1even/jprism`.

## 许可 / License

MIT，版权归 7-e1even，见 [LICENSE](LICENSE)。/ MIT, © 7-e1even; see [LICENSE](LICENSE).
