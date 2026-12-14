---
name: rtk
description: Shell commands here run through rtk, which condenses their output (git, ls, cat, grep, find, tests, builds and more). Read this when a command's output looks empty, cut short or at odds with its exit code, or when you need its exact raw text.
---

# Condensed shell output (rtk)

The rtk plugin rewrites many `run_shell` commands before they run: `git status` runs as `rtk git status`, `cat file`
as `rtk read file`, `cargo test` as `rtk cargo test`. rtk runs the real command and keeps what matters (errors, failures,
changed files, counts) while it drops progress bars, boilerplate and repeated lines.

Take condensed output as the full result. Run commands as you normally would: don't add `rtk` yourself, and don't
avoid a command because of it. Group related commands into one call where you can.

## Output that was cut short

When rtk leaves lines out, the output says so and names the command that brings them back, for example
`[+383 hidden: rtk recall 8a546cead0fffd4a]`. Run it to see what was left out:

- `rtk recall <hash>`: the lines that were hidden.
- `rtk recall <hash> --grep <regex>`, or `--from <line> --lines <n>`: only the part you need.
- `rtk recall <hash> --full`: the whole output.

## Output you can't use

Run the command again as `rtk bypass <command>`, which skips all filtering, only when the condensed result:

- is empty though the command should have printed something;
- contradicts its exit code: a failure with no error shown, or errors with exit code 0;
- is garbled, or lacks text you need exactly as printed (a patch to apply, values to parse, exact formatting).

Don't bypass by habit: it spends the tokens rtk saves.

Commands that run in the background (servers, watchers, PTY sessions) are never rewritten, because rtk prints only once
a command exits. Their output is raw.
