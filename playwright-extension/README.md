# Playwright Extension

让 Agent 通过 [Playwright Extension](https://github.com/microsoft/playwright/tree/main/packages/extension) 操作你自己的 Chrome：用你已登录的网站，在单独的「Reina」标签组里后台操作，不抢你的窗口。

Lets the agent use your own Chrome through the [Playwright Extension](https://github.com/microsoft/playwright/tree/main/packages/extension): your signed-in sites, in a "Reina" tab group of its own, in the background without taking over your window.

## 先装这两样 / Install these first

1. **Node.js 20 或更高版本**。插件用 `npx` 运行 Playwright MCP。/ **Node.js 20 or later.** The plugin runs Playwright MCP with `npx`.

   ```bash
   brew install node
   ```

   没有 Homebrew 的话，从 https://nodejs.org/en/download 下载。/ Without Homebrew, download it from https://nodejs.org/en/download.

2. **Chrome 里的 Playwright Extension**，从 [Chrome 应用商店](https://chromewebstore.google.com/detail/playwright-extension/mmlmfjhmonkocbjadbfplnigmagldckm)安装。装进你的主配置文件，也就是 `chrome://version` 里「个人资料路径」以 `Default` 结尾的那个。/ **The Playwright Extension in Chrome**, from the [Chrome Web Store](https://chromewebstore.google.com/detail/playwright-extension/mmlmfjhmonkocbjadbfplnigmagldckm). Add it to your main profile: the one whose Profile Path at `chrome://version` ends in `Default`.

Reina 里这个插件的配置页有这两样的安装按钮。/ This plugin's configuration page in Reina has a button for each.

## 怎么用 / How it works

- 默认情况下，Agent 第一次用浏览器时，Chrome 会打开扩展的连接页。你在那里同意连接，并选它能控制什么：一个标签组、几个标签页，或者都不选（它就开一个新的空白标签页）。连接页等你两分钟。保存了令牌就不弹这个页面，见下文。/ By default, the first time the agent uses the browser, Chrome opens the extension's connect page. Approve there and pick what it may control: a tab group, some tabs, or nothing (it then opens a new blank tab). The page waits two minutes for you. With a saved token there is no such page; see below.
- Agent 只能碰它自己的标签页：你选给它的、它自己开的、你拖进「Reina」标签组的。点扩展图标可以看到连着的客户端，随时断开。/ The agent reaches only its own tabs: the ones you picked, the ones it opens and the ones you drag into the "Reina" group. Click the extension's icon to see connected clients and disconnect them.
- 它开的标签页在后台，不会切走你正在用的窗口。断开后标签组变灰、保留，方便你回看。/ Tabs it opens stay in the background, so it doesn't pull you away from your window. When it disconnects, the group turns gray and stays, so you can look back at what it did.
- 插件带的技能要求 Agent 在自己开的标签页里打开网页；你分享的标签页，只有你让它在那个页面上操作时才动。/ The plugin's skill tells the agent to open pages in tabs of its own, and to act in a tab you shared only when you ask it to work in that page.
- 技能还要求 Agent 在发消息、付款、删除、上传下载、改设置之前先问你，也不替你输入密码和验证码。/ It also tells the agent to ask before it sends, pays, deletes, uploads or downloads, or changes settings, and never to type passwords or codes for you.

## 插件里有什么 / What it holds

- MCP 服务器 `sh run.sh npx -y @playwright/mcp@0.0.87 --extension …`，安装时由你确认。版本是固定的，换版本会让你重新确认。`run.sh` 只做一件事：保存了令牌就把它交给 Playwright MCP，然后运行后面的命令。参数的意思：/ The MCP server `sh run.sh npx -y @playwright/mcp@0.0.87 --extension …`, which you approve when installing. The version is pinned, so a new version asks for your review again. `run.sh` does one thing: it passes the saved token, if any, to Playwright MCP and runs the rest of the command. Its options:
  - `--extension`：连到你开着的 Chrome，而不是另起一个浏览器 / connect to your running Chrome instead of starting another browser;
  - `--background`：不激活标签页，不把 Chrome 提到前面 / don't activate its tabs or bring Chrome to the front;
  - `--session-name Reina`：标签组的名字 / the title of its tab group;
  - `--cdp-timeout 120000`：等你在连接页同意的时间 / how long it waits for you on the connect page;
  - `--file-paths absolute`：快照和截图给完整路径，Agent 才能打开 / full paths for snapshots and screenshots, so the agent can open them.
- 关掉了 `browser_run_code_unsafe`：它在 MCP 进程里直接跑代码，绕过 Reina 的命令确认。/ `browser_run_code_unsafe` is turned off: it runs code straight in the MCP process, around Reina's command approval.
- 技能 `playwright-extension`：怎么连接，以及哪些操作要先问你。/ The skill `playwright-extension`: how connecting works and what to ask you about first.

快照和截图存在 MCP 服务器工作目录下的 `.playwright-mcp` 文件夹里，工具结果里有完整路径。/ Snapshots and screenshots go into a `.playwright-mcp` folder in the MCP server's working folder; tool results give the full path.

## 不想每次都确认连接 / Skipping the connect page

点扩展图标打开管理页，上面有 `PLAYWRIGHT_MCP_EXTENSION_TOKEN`。在 Reina 里这个插件的配置页点「保存令牌」，在弹出的终端里粘贴它。之后 Agent 连你的 Chrome 不再弹确认页，每次从一个空白标签页开始。令牌存在 `~/.reina/playwright-extension/token`，只有你的账号能读；「删除令牌」可以撤销。

Click the extension's icon to open its manage page, which shows a `PLAYWRIGHT_MCP_EXTENSION_TOKEN`. On this plugin's configuration page in Reina, click "Save the token" and paste it in the terminal that opens. From then on the agent connects to your Chrome without the connect page and starts with a blank tab. The token is stored in `~/.reina/playwright-extension/token`, readable only by your account; "Remove the token" undoes it.

有了令牌，本机任何能读这个文件的程序都能不经确认地控制你的浏览器，所以只在你信任本机程序时保存。令牌泄露了，就在扩展管理页换一个新的，再保存一次。

With the token, any program on this computer that can read the file can control your browser without asking, so save it only if you trust the programs here. If it leaks, rotate it on the extension's manage page and save the new one.

## 来源和许可 / Origin and license

- Playwright MCP 和 Playwright Extension 来自微软的 [microsoft/playwright-mcp](https://github.com/microsoft/playwright-mcp) 和 [microsoft/playwright](https://github.com/microsoft/playwright)，Apache-2.0。插件不带它们的代码，`npx` 从 npm 下载。/ Playwright MCP and the Playwright Extension come from Microsoft's [microsoft/playwright-mcp](https://github.com/microsoft/playwright-mcp) and [microsoft/playwright](https://github.com/microsoft/playwright), Apache-2.0. The plugin holds none of their code; `npx` downloads it from npm.
- 图标是扩展自己的 `packages/extension/icons/icon-128.png`，来自 microsoft/playwright。/ The logo is the extension's own `packages/extension/icons/icon-128.png`, from microsoft/playwright.
- 插件文件按 Apache-2.0 发布，见 [LICENSE](LICENSE)。/ The plugin's files are released under Apache-2.0; see [LICENSE](LICENSE).
