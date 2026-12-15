# PDF

让 Agent 读取、生成、合并、拆分 PDF，提取文字和表格，填写表单。技能 `pdf` 原样来自 [anthropics/skills](https://github.com/anthropics/skills)，插件再加一个说明怎么在这台电脑上运行它的技能 `pdf-setup`。

Lets the agent read, create, merge and split PDFs, extract text and tables, and fill in forms. The `pdf` skill comes unchanged from [anthropics/skills](https://github.com/anthropics/skills); the plugin adds one more skill, `pdf-setup`, that tells the agent how to run it on this computer.

同一来源的还有 [Word](../word/)、[Excel](../excel/)、[PPT](../ppt/) 和 [PDF](../pdf/)，按需要装，它们共用 `~/.reina/document-skills` 里的环境。/ From the same source: [Word](../word/), [Excel](../excel/), [PPT](../ppt/) and [PDF](../pdf/). Install the ones you need; they share the environment in `~/.reina/document-skills`.

## 配置 / Setting up

在 Reina 插件页装上插件后，点它配置页上的「安装 PDF 工具」，脚本会：

1. 在 `~/.reina/document-skills/venv` 建一个专用的 Python 环境（有 [uv](https://docs.astral.sh/uv/) 就用 uv，否则用 Python 3.10 或更高版本自带的 venv），装上 pypdf、pdfplumber、pypdfium2、pdf2image、reportlab、pytesseract、Pillow、pandas。Homebrew 的 Python 不让往系统里 pip install，所以单独建一个。
2. 缺 Poppler（`pdftoppm`、`pdftotext`）、qpdf 时用 Homebrew 装上。
3. 检查都能用，写下 `~/.reina/document-skills/pdf.ready`，配置页就显示已装好。

Once the plugin is installed from Reina's Plugins page, click "Install PDF tools" on its configuration page. The script:

1. Creates a Python environment of its own in `~/.reina/document-skills/venv` (with [uv](https://docs.astral.sh/uv/) when it is installed, otherwise with the venv of Python 3.10 or later) and installs pypdf, pdfplumber, pypdfium2, pdf2image, reportlab, pytesseract, Pillow and pandas. Homebrew's Python refuses `pip install` into the system, hence the separate environment.
2. Installs Poppler (`pdftoppm`, `pdftotext`) and qpdf with Homebrew when missing.
3. Checks that everything runs and writes `~/.reina/document-skills/pdf.ready`, which the configuration page shows as set up.

再点一次会把这些包更新到最新版本。/ Clicking again updates the packages to their latest versions.

扫描件的文字识别（OCR）还要 `tesseract`，脚本不装它：需要时运行 `brew install tesseract`。/ Text recognition in scanned PDFs (OCR) also needs `tesseract`, which the script doesn't install: run `brew install tesseract` when you need it.

## Agent 怎么用 / How the agent uses it

`pdf` 技能是给 Claude 自己的沙箱写的，说包都「预装好了」。`pdf-setup` 技能告诉 Agent，在这台电脑上先运行下面这行，再调用技能里的命令和脚本：

The `pdf` skill was written for Claude's own sandbox and says its packages are preinstalled. The `pdf-setup` skill tells the agent to run this line before it calls the skill's commands and scripts on this computer:

```bash
export PATH="$HOME/.reina/document-skills/venv/bin:$PATH"
```

它还要求 Agent 不往系统 Python 里 pip install；要加包就装进插件自己的环境，并告诉你。

It also tells the agent never to `pip install` into the system Python: an extra package goes into the plugin's own environment, and the agent tells you.

## 插件里有什么 / What's inside

- `skills/pdf`：原样复制自 anthropics/skills，每天由 `scripts/sync-upstream.sh` 同步。/ Copied as it is from anthropics/skills, synced every day by `scripts/sync-upstream.sh`.
- `skills/pdf-setup`：Reina 写的，说明上面的环境。/ Written for Reina; describes the environment above.
- `.reina-plugin/setup.json`：配置页的检查和安装按钮。/ The configuration page's check and install button.

插件不运行 MCP 服务器，也没有钩子。/ The plugin runs no MCP server and has no hooks.

## 删除 / Removing

在插件页卸载插件。Word、Excel、PPT、PDF 插件都不用了的话，再删掉它们共用的环境：/ Uninstall the plugin from the Plugins page. Once none of the Word, Excel, PPT and PDF plugins is in use, delete the environment they share:

```bash
rm -rf ~/.reina/document-skills
```

Poppler and qpdf 留着；不要的话用 `brew uninstall` 删。/ Poppler and qpdf stay; remove them with `brew uninstall` if you don't want them.

## 图标 / Logo

`logo.png` 是 Reina-Agent 为这个插件画的，不是 Microsoft 或 Anthropic 的标志。/ `logo.png` was drawn by Reina-Agent for this plugin; it is not a Microsoft or Anthropic mark.

## 来源和许可 / Origin and license

`pdf` 技能来自 [anthropics/skills](https://github.com/anthropics/skills) 的 `skills/pdf`，按 Apache License 2.0 发布，许可全文在 [LICENSE.txt](LICENSE.txt)，技能文件夹里也有一份。

The `pdf` skill comes from `skills/pdf` in [anthropics/skills](https://github.com/anthropics/skills) under the Apache License 2.0; the full text is in [LICENSE.txt](LICENSE.txt), and the skill's folder holds a copy.
