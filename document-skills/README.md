# Document Skills

让 Agent 创建、读取和修改 Word、Excel、PowerPoint 和 PDF 文件。四个技能 docx、xlsx、pptx、pdf 原样来自 [anthropics/skills](https://github.com/anthropics/skills)，插件再加一个说明怎么在这台电脑上运行它们的技能 `document-tools`。

Lets the agent create, read and edit Word, Excel, PowerPoint and PDF files. The four skills docx, xlsx, pptx and pdf come unchanged from [anthropics/skills](https://github.com/anthropics/skills); the plugin adds one more skill, `document-tools`, that tells the agent how to run them on this computer.

## 配置 / Setting up

技能要用 Python 包、Node 包和 LibreOffice。在 Reina 插件页装上插件后，点它配置页上的「安装文档工具」，脚本会：

1. 在 `~/.reina/document-skills/venv` 建一个专用的 Python 环境（有 [uv](https://docs.astral.sh/uv/) 就用 uv，否则用 Python 3.10 或更高版本自带的 venv），装上 openpyxl、pandas、markitdown、pypdf、pdfplumber、pypdfium2、pdf2image、reportlab、python-pptx、Pillow、lxml、defusedxml 和 pytesseract。Homebrew 的 Python 不让往系统里 pip install，所以单独建一个。
2. 把 Node 包 docx、pptxgenjs 和 jszip 装到 `~/.reina/document-skills/node`。需要 Node.js，配置页有安装按钮，或者运行 `brew install node`。
3. 缺 Poppler（`pdftoppm`、`pdftotext`）、qpdf 或 pandoc 时用 Homebrew 装上。
4. 找到 LibreOffice（`/Applications` 或 `~/Applications`），没有就用 `brew install --cask libreoffice` 装（约 350 MB）。macOS 版 LibreOffice 不把 `soffice` 放进 PATH，脚本在 Python 环境的 `bin` 里放一个转发到它的 `soffice`。
5. 检查都能用，写下 `~/.reina/document-skills/ready`，配置页就显示已装好。

The skills use Python packages, Node packages and LibreOffice. Once the plugin is installed from Reina's Plugins page, click "Install document tools" on its configuration page. The script:

1. Creates a Python environment of its own in `~/.reina/document-skills/venv` (with [uv](https://docs.astral.sh/uv/) when it is installed, otherwise with the venv of Python 3.10 or later) and installs openpyxl, pandas, markitdown, pypdf, pdfplumber, pypdfium2, pdf2image, reportlab, python-pptx, Pillow, lxml, defusedxml and pytesseract. Homebrew's Python refuses `pip install` into the system, hence the separate environment.
2. Installs the Node packages docx, pptxgenjs and jszip in `~/.reina/document-skills/node`. It needs Node.js: use the install button on the configuration page, or run `brew install node`.
3. Installs Poppler (`pdftoppm`, `pdftotext`), qpdf and pandoc with Homebrew when they are missing.
4. Finds LibreOffice in `/Applications` or `~/Applications`, or installs it with `brew install --cask libreoffice` (about 350 MB). LibreOffice for macOS doesn't put `soffice` on PATH, so the script adds a `soffice` that forwards to it in the Python environment's `bin`.
5. Checks that everything runs and writes `~/.reina/document-skills/ready`, which the configuration page shows as set up.

再点一次会把这些包更新到最新版本。/ Clicking again updates the packages to their latest versions.

扫描件的文字识别（OCR）还要 `tesseract`，脚本不装它：需要时运行 `brew install tesseract`。/ Text recognition in scanned PDFs (OCR) also needs `tesseract`, which the script doesn't install: run `brew install tesseract` when you need it.

## Agent 怎么用 / How the agent uses it

四个技能是给 Claude 自己的沙箱写的，说包都「预装好了」。`document-tools` 技能告诉 Agent，在这台电脑上先运行下面这行，再调用 `python`、`node`、`soffice` 和技能里的脚本：

The four skills were written for Claude's own sandbox and say their packages are preinstalled. The `document-tools` skill tells the agent to run this line before it calls `python`, `node`, `soffice` or the skills' scripts on this computer:

```bash
export PATH="$HOME/.reina/document-skills/venv/bin:$PATH" NODE_PATH="$HOME/.reina/document-skills/node/node_modules"
```

它还要求 Agent 不往系统 Python 里 pip install、不在你的项目里 npm install；要加包就装进插件自己的环境，并告诉你。

It also tells the agent never to `pip install` into the system Python or `npm install` in your project: an extra package goes into the plugin's own environments, and the agent tells you.

## 插件里有什么 / What's inside

- `skills/docx`、`skills/xlsx`、`skills/pptx`、`skills/pdf`：原样复制自 anthropics/skills，每天由 `scripts/sync-upstream.sh` 同步。/ Copied as they are from anthropics/skills, synced every day by `scripts/sync-upstream.sh`.
- `skills/document-tools`：Reina 写的，说明上面的环境。/ Written for Reina; describes the environment above.
- `.reina-plugin/setup.json`：配置页的检查和安装按钮。/ The configuration page's check and install button.

插件不运行 MCP 服务器，也没有钩子。/ The plugin runs no MCP server and has no hooks.

## 删除 / Removing

在插件页卸载插件，再删掉它装的环境：/ Uninstall the plugin from the Plugins page, then delete the environments it set up:

```bash
rm -rf ~/.reina/document-skills
```

LibreOffice、Poppler、qpdf 和 pandoc 留着；不要的话用 `brew uninstall` 删。/ LibreOffice, Poppler, qpdf and pandoc stay; remove them with `brew uninstall` if you don't want them.

## 来源和许可 / Origin and license

docx、xlsx、pptx、pdf 四个技能来自 [anthropics/skills](https://github.com/anthropics/skills) 的 `skills/` 文件夹，按 Apache License 2.0 发布，许可全文在 [LICENSE.txt](LICENSE.txt)，每个技能的文件夹里也有一份。

The docx, xlsx, pptx and pdf skills come from the `skills/` folder of [anthropics/skills](https://github.com/anthropics/skills) under the Apache License 2.0; the full text is in [LICENSE.txt](LICENSE.txt), and each skill's folder holds a copy.
