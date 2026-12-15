# PPT

让 Agent 创建、读取和修改 PowerPoint 演示文稿（.pptx），包括模板、主题和备注。技能 `pptx` 原样来自 [anthropics/skills](https://github.com/anthropics/skills)，插件再加一个说明怎么在这台电脑上运行它的技能 `pptx-setup`。

Lets the agent create, read and edit PowerPoint decks (.pptx), including templates, themes and speaker notes. The `pptx` skill comes unchanged from [anthropics/skills](https://github.com/anthropics/skills); the plugin adds one more skill, `pptx-setup`, that tells the agent how to run it on this computer.

同一来源的还有 [Word](../word/)、[Excel](../excel/)、[PPT](../ppt/) 和 [PDF](../pdf/)，按需要装，它们共用 `~/.reina/document-skills` 里的环境。/ From the same source: [Word](../word/), [Excel](../excel/), [PPT](../ppt/) and [PDF](../pdf/). Install the ones you need; they share the environment in `~/.reina/document-skills`.

## 配置 / Setting up

在 Reina 插件页装上插件后，点它配置页上的「安装 PPT 工具」，脚本会：

1. 在 `~/.reina/document-skills/venv` 建一个专用的 Python 环境（有 [uv](https://docs.astral.sh/uv/) 就用 uv，否则用 Python 3.10 或更高版本自带的 venv），装上 defusedxml、lxml、Pillow、python-pptx。Homebrew 的 Python 不让往系统里 pip install，所以单独建一个。
2. 把 Node 包 pptxgenjs、jszip 装到 `~/.reina/document-skills/node`。需要 Node.js，配置页有安装按钮，或者运行 `brew install node`。
3. 缺 Poppler（`pdftoppm`、`pdftotext`） 时用 Homebrew 装上。
4. 找到 LibreOffice（`/Applications` 或 `~/Applications`），没有就用 `brew install --cask libreoffice` 装（约 350 MB）。macOS 版 LibreOffice 不把 `soffice` 放进 PATH，脚本在 Python 环境的 `bin` 里放一个转发到它的 `soffice`。
5. 检查都能用，写下 `~/.reina/document-skills/ppt.ready`，配置页就显示已装好。

Once the plugin is installed from Reina's Plugins page, click "Install PPT tools" on its configuration page. The script:

1. Creates a Python environment of its own in `~/.reina/document-skills/venv` (with [uv](https://docs.astral.sh/uv/) when it is installed, otherwise with the venv of Python 3.10 or later) and installs defusedxml, lxml, Pillow and python-pptx. Homebrew's Python refuses `pip install` into the system, hence the separate environment.
2. Installs the Node packages pptxgenjs and jszip in `~/.reina/document-skills/node`. It needs Node.js: use the install button on the configuration page, or run `brew install node`.
3. Installs Poppler (`pdftoppm`, `pdftotext`) with Homebrew when missing.
4. Finds LibreOffice in `/Applications` or `~/Applications`, or installs it with `brew install --cask libreoffice` (about 350 MB). LibreOffice for macOS doesn't put `soffice` on PATH, so the script adds a `soffice` that forwards to it in the Python environment's `bin`.
5. Checks that everything runs and writes `~/.reina/document-skills/ppt.ready`, which the configuration page shows as set up.

再点一次会把这些包更新到最新版本。/ Clicking again updates the packages to their latest versions.

## Agent 怎么用 / How the agent uses it

`pptx` 技能是给 Claude 自己的沙箱写的，说包都「预装好了」。`pptx-setup` 技能告诉 Agent，在这台电脑上先运行下面这行，再调用技能里的命令和脚本：

The `pptx` skill was written for Claude's own sandbox and says its packages are preinstalled. The `pptx-setup` skill tells the agent to run this line before it calls the skill's commands and scripts on this computer:

```bash
export PATH="$HOME/.reina/document-skills/venv/bin:$PATH" NODE_PATH="$HOME/.reina/document-skills/node/node_modules"
```

它还要求 Agent 不往系统 Python 里 pip install、不在你的项目里 npm install；要加包就装进插件自己的环境，并告诉你。

It also tells the agent never to `pip install` into the system Python or `npm install` in your project: an extra package goes into the plugin's own environment, and the agent tells you.

## 插件里有什么 / What's inside

- `skills/pptx`：原样复制自 anthropics/skills，每天由 `scripts/sync-upstream.sh` 同步。/ Copied as it is from anthropics/skills, synced every day by `scripts/sync-upstream.sh`.
- `skills/pptx-setup`：Reina 写的，说明上面的环境。/ Written for Reina; describes the environment above.
- `.reina-plugin/setup.json`：配置页的检查和安装按钮。/ The configuration page's check and install button.

插件不运行 MCP 服务器，也没有钩子。/ The plugin runs no MCP server and has no hooks.

## 删除 / Removing

在插件页卸载插件。Word、Excel、PPT、PDF 插件都不用了的话，再删掉它们共用的环境：/ Uninstall the plugin from the Plugins page. Once none of the Word, Excel, PPT and PDF plugins is in use, delete the environment they share:

```bash
rm -rf ~/.reina/document-skills
```

LibreOffice and Poppler 留着；不要的话用 `brew uninstall` 删。/ LibreOffice and Poppler stay; remove them with `brew uninstall` if you don't want them.

## 图标 / Logo

`logo.png` 是 Reina-Agent 为这个插件画的，不是 Microsoft 或 Anthropic 的标志。/ `logo.png` was drawn by Reina-Agent for this plugin; it is not a Microsoft or Anthropic mark.

## 来源和许可 / Origin and license

`pptx` 技能来自 [anthropics/skills](https://github.com/anthropics/skills) 的 `skills/pptx`，按 Apache License 2.0 发布，许可全文在 [LICENSE.txt](LICENSE.txt)，技能文件夹里也有一份。

The `pptx` skill comes from `skills/pptx` in [anthropics/skills](https://github.com/anthropics/skills) under the Apache License 2.0; the full text is in [LICENSE.txt](LICENSE.txt), and the skill's folder holds a copy.
