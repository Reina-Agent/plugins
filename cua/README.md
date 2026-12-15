# Cua Driver

让 Agent 通过 [Cua Driver](https://github.com/trycua/cua) 看见并操作这台电脑上的应用（macOS、Windows、Linux）。默认在后台操作窗口，不抢你的鼠标和焦点。

Lets the agent see and use the apps on this computer (macOS, Windows, Linux) through [Cua Driver](https://github.com/trycua/cua). By default it works on windows in the background, without taking over your mouse or focus.

## 先装 Cua Driver / Install Cua Driver first

macOS:

```bash
/bin/bash -c "$(curl -fsSL https://cua.ai/driver/install.sh)"
cua-driver permissions grant
```

在系统设置里给 CuaDriver 打开「辅助功能」和「屏幕与系统录音」。/ In System Settings, switch on Accessibility and Screen & System Audio Recording for CuaDriver.

Windows (PowerShell):

```powershell
irm https://cua.ai/driver/install.ps1 | iex
cua-driver autostart kick
```

Linux：运行上面 macOS 的安装命令，再在桌面会话里保持 `cua-driver serve` 运行。/ Run the macOS install line above, then keep `cua-driver serve` running in your desktop session. 详见 / See [Cua's quickstart](https://cua.ai/docs/cua-driver/quickstart).

安装程序把 `cua-driver` 放在 `~/.local/bin`。Reina 启动时读你登录 shell 的 PATH，所以终端里能运行 `cua-driver`，Reina 就能找到它；安装程序改了 shell 配置的话，重开 Reina。/ The installer puts `cua-driver` in `~/.local/bin`. Reina reads your login shell's PATH when it starts, so if `cua-driver` runs in a terminal, Reina finds it; restart Reina if the installer changed your shell files.

## 插件里有什么 / What it holds

- MCP 服务器 `cua-driver mcp`，安装时由你确认。/ The MCP server `cua-driver mcp`, which you approve when installing.
- Cua 自己的技能 `cua-driver`，原样照搬。/ Cua's own `cua-driver` skill, unchanged.
- [background-only.yaml](background-only.yaml)：让 Cua Driver 只在后台操作的策略，见下文。/ [background-only.yaml](background-only.yaml): the policy that keeps Cua Driver in the background; see below.

Reina 启动的 MCP 进程带 `DO_NOT_TRACK=1`，它自己不发遥测。macOS 上它把请求转给 CuaDriver 应用，应用的遥测用 `cua-driver telemetry disable` 关闭。

The MCP process Reina starts has `DO_NOT_TRACK=1`, so it sends no telemetry itself. On macOS it hands requests to the CuaDriver app; `cua-driver telemetry disable` turns that app's telemetry off.

## 只在后台操作 / Background only

Cua Driver 默认就在后台操作，但 Agent 可以要求前台操作：把窗口提到最前（`bring_to_front`）、`delivery_mode: "foreground"`、整个桌面的输入、`run_steps` 的 `foreground_fallback`。这些会切走你的焦点，还可能移动你的鼠标。插件用 [background-only.yaml](background-only.yaml) 把它们关掉：Reina 启动的 `cua-driver mcp` 带着 `CUA_DRIVER_POLICY_FILE`，由 Cua Driver 自己拒绝这些调用；`bring_to_front` 也从 Agent 的工具列表里拿掉了。只影响 Reina，别的程序用 Cua Driver 不受影响。

Cua Driver works in the background by default, but the agent can ask for the foreground: bringing a window to the front (`bring_to_front`), `delivery_mode: "foreground"`, desktop-wide input, or run_steps' `foreground_fallback`. Those take your focus and may move your pointer. The plugin turns them off with [background-only.yaml](background-only.yaml): the `cua-driver mcp` that Reina starts has `CUA_DRIVER_POLICY_FILE`, so Cua Driver itself refuses those calls, and `bring_to_front` is out of the agent's tool list. Only Reina is affected; other programs using Cua Driver are not.

限制 / Limits:

- `run_steps` 的步骤和 `run_script` 里的调用在 Cua Driver 的后台服务里执行，这个文件管不到那里，所以嵌套在里面的前台操作不会被拒绝。Cua 的技能要求 Agent 被拒绝后不要换个办法绕过去。/ The steps of `run_steps` and the calls inside `run_script` run in Cua Driver's daemon, which this file doesn't reach, so a foreground action nested there isn't refused. Cua's skill tells the agent not to work around a refusal.
- Electron、LibreOffice 等不接受后台输入的应用，有些操作会做不了。这时 Agent 会告诉你被拒绝了。/ Some actions in apps that ignore background input (Electron, LibreOffice and others) can't be done; the agent then tells you it was refused.
- 文件里没列的工具会被拒绝。Cua Driver 加了新工具，要在这里补上。/ A tool the file doesn't list is refused, so new Cua Driver tools need adding here.

## 更新 / Updates

技能每天从 trycua/cua 同步到这里，Reina 会自动装上新版本。Cua Driver 本身不会自动更新，用 `cua-driver update --apply` 更新。

The skill is copied here from trycua/cua every day, and Reina installs the new version by itself. Cua Driver itself doesn't update on its own: run `cua-driver update --apply`.

`logo.png` 是 Cua Driver 的图标（trycua/cua 的 `docs/src/assets/cua-driver-icon-black.png`），缩到 256 像素。/ `logo.png` is Cua Driver's icon (`docs/src/assets/cua-driver-icon-black.png` in trycua/cua), scaled to 256 pixels.

## 许可 / License

MIT，版权归 Cua AI, Inc.，见 [LICENSE.md](LICENSE.md)。/ MIT, © Cua AI, Inc.; see [LICENSE.md](LICENSE.md).
