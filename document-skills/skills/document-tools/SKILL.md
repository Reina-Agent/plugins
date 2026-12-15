---
name: document-tools
description: Read this before running any script or command from the docx, xlsx, pptx or pdf skills. On this computer the Python packages, Node packages and LibreOffice they use live in ~/.reina/document-skills; this says how to reach them and what to do when they are missing.
---

# Running the document skills in Reina

The docx, xlsx, pptx and pdf skills come from anthropics/skills and were written for Claude's own sandbox. Where they
say a package is preinstalled, or mention the sandbox, read them as described here.

## Before each command

Start every shell command that runs `python`, `node`, `soffice`, `markitdown` or one of the skills' scripts with:

```bash
export PATH="$HOME/.reina/document-skills/venv/bin:$PATH" NODE_PATH="$HOME/.reina/document-skills/node/node_modules"
```

Each shell call starts fresh, so put it in front of every one, joined with `&&`. It gives you:

- `python` and `python3` with openpyxl, pandas, markitdown, pypdf, pdfplumber, pypdfium2, pdf2image, reportlab,
  python-pptx, Pillow, lxml, defusedxml and pytesseract.
- `require("docx")`, `require("pptxgenjs")` and `require("jszip")` in Node scripts. `NODE_PATH` works only for
  `require`, so write CommonJS (`.js` or `.cjs`), not `import`.
- `soffice`, which runs LibreOffice. Call it through the skills' `scripts/office/soffice.py` as they say.
- `pdftoppm`, `pdftotext` and `pdfimages` (Poppler), `qpdf` and `pandoc`, when the setup could install them.

The skills write their scripts as `scripts/...`, relative to the skill's own folder. Run them by their full path and
keep working in the user's folder, so the files you make land there.

## When something is missing

If `~/.reina/document-skills/ready` doesn't exist, the setup hasn't run: ask the user to click Install on the
Document Skills plugin's Configuration page (Plugins in the sidebar), then continue.

Never run `pip install` against the system Python (Homebrew's refuses it) and never `npm install` in the user's
project. When one more package would help, add it to this plugin's own environments and tell the user what you added:

- Python: `"$HOME/.reina/document-skills/venv/bin/python" -m pip install <package>`
- Node: `npm install --prefix "$HOME/.reina/document-skills/node" <package>`

OCR with pytesseract also needs the `tesseract` program (`brew install tesseract`); ask the user before installing it.
