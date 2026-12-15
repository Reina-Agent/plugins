---
name: pptx-setup
description: Read this before running any script or command from the pptx skill. On this computer the programs and packages it uses live in ~/.reina/document-skills; this says how to reach them and what to do when they are missing.
---

# Running the pptx skill in Reina

The pptx skill comes from anthropics/skills and was written for Claude's own sandbox. Where it says a package is
preinstalled, or mentions the sandbox, read it as described here.

## Before each command

Start every shell command that runs `python`, `node`, `soffice` or one of the skill's scripts with:

```bash
export PATH="$HOME/.reina/document-skills/venv/bin:$PATH" NODE_PATH="$HOME/.reina/document-skills/node/node_modules"
```

Each shell call starts fresh, so put it in front of every one, joined with `&&`. It gives you:

- `python` and `python3` with defusedxml, lxml, Pillow and python-pptx.
- `require("pptxgenjs")` and `require("jszip")` in Node scripts. `NODE_PATH` works only for `require`, so write CommonJS (`.js` or `.cjs`), not `import`.
- `soffice`, which runs LibreOffice. Call it through the skill's `scripts/office/soffice.py` as it says.
- `pdftoppm`, `pdftotext` and `pdfimages` (Poppler), from Homebrew when the setup could install them.

The skill writes its scripts as `scripts/...`, relative to its own folder. Run them by their full path and keep
working in the user's folder, so the files you make land there.

## When something is missing

If `~/.reina/document-skills/ppt.ready` doesn't exist, the setup hasn't run: ask the user to click Install on the
PPT plugin's Configuration page (Plugins in the sidebar), then continue.

Never run `pip install` against the system Python (Homebrew's refuses it) and never `npm install` in the user's project. When one more package would help, add it to the plugin's own environment and tell the user what you added:

- Python: `"$HOME/.reina/document-skills/venv/bin/python" -m pip install <package>`
- Node: `npm install --prefix "$HOME/.reina/document-skills/node" <package>`
