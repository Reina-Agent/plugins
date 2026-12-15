---
name: pdf-setup
description: Read this before running any script or command from the pdf skill. On this computer the programs and packages it uses live in ~/.reina/document-skills; this says how to reach them and what to do when they are missing.
---

# Running the pdf skill in Reina

The pdf skill comes from anthropics/skills and was written for Claude's own sandbox. Where it says a package is
preinstalled, or mentions the sandbox, read it as described here.

## Before each command

Start every shell command that runs `python` or one of the skill's scripts with:

```bash
export PATH="$HOME/.reina/document-skills/venv/bin:$PATH"
```

Each shell call starts fresh, so put it in front of every one, joined with `&&`. It gives you:

- `python` and `python3` with pypdf, pdfplumber, pypdfium2, pdf2image, reportlab, pytesseract, Pillow and pandas.
- `pdftoppm`, `pdftotext` and `pdfimages` (Poppler) and `qpdf`, from Homebrew when the setup could install them.

The skill writes its scripts as `scripts/...`, relative to its own folder. Run them by their full path and keep
working in the user's folder, so the files you make land there.

## When something is missing

If `~/.reina/document-skills/pdf.ready` doesn't exist, the setup hasn't run: ask the user to click Install on the
PDF plugin's Configuration page (Plugins in the sidebar), then continue.

Never run `pip install` against the system Python (Homebrew's refuses it). When one more package would help, add it to the plugin's own environment and tell the user what you added:

- Python: `"$HOME/.reina/document-skills/venv/bin/python" -m pip install <package>`

OCR with pytesseract also needs the `tesseract` program (`brew install tesseract`); ask the user before installing it.
