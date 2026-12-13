---
name: t3code
description: Install T3 Code and configure Reina as a local ACP provider in T3 Code so you can import Reina desktop sessions and continue them from T3 Code (desktop, web, or mobile).
---

# T3 Code Integration for Reina

Use this skill when the user wants to install T3 Code, connect Reina to T3 Code over ACP, import Reina desktop sessions into T3 Code, or troubleshoot the T3 Code ↔ Reina connection.

## 1. Check current environment first

Run the bundled inspection script (located next to this skill at `scripts/configure-t3code.mjs`):

```bash
node "<this-skill-dir>/scripts/configure-t3code.mjs" --check
```

This reports:
- Whether T3 Code CLI (`t3`) or desktop app is installed
- Whether `reina` CLI is on `PATH` (or installed inside `Reina.app` / standard locations)
- The resolved T3 Code settings path (`$T3CODE_HOME/userdata/settings.json`, default `~/.t3/userdata/settings.json`)
- Whether `acpRegistry_reina` is already configured

## 2. Install T3 Code (if missing)

Ask the user before running an external installer if they have not already asked you to install it:

- **macOS (desktop app)**: `brew install --cask t3-code` (or download from `https://t3.codes/download`)
- **macOS / Linux (CLI + Web server)**: `curl -fsSL https://t3.codes/install.sh | sh`
- **Windows (desktop app)**: `winget install T3Tools.T3Code` or `scoop install extras/t3code`
- **Windows (CLI, PowerShell)**: `irm https://t3.codes/install.ps1 | iex`

Desktop and CLI share the same `~/.t3/userdata/settings.json`, and T3 Code hot-reloads changes automatically.

## 3. Configure Reina as a local ACP provider

Run the bundled idempotent configuration script:

```bash
node "<this-skill-dir>/scripts/configure-t3code.mjs"
```

Useful flags:
- `--command <path> --arg <arg>` (repeatable `--arg`) to point T3 Code at a custom/dev Reina build (for example `--command node --arg /path/to/dist/packages/cli/reina.cjs --arg acp`).
- `--t3-home <dir>` if the user runs T3 Code with a custom `T3CODE_HOME`.
- `--remove` to cleanly remove only `acpRegistry_reina` without touching other providers or settings.

If `reina` is not on `PATH` yet:
- Ask the user to enable **Settings → General → Command line → Install** in Reina Desktop (or install the standalone Reina CLI), then re-run the configuration script so `commandPath` stays clean as `"reina"`.

## 4. Set up remote / mobile access automatically

When the user asks to connect from their phone or remotely:

1. Check `--check` output (including `tailscalePath` and `t3.status`).
2. Ask the user which remote mode they prefer (one single-choice question if they didn't specify):
   - **T3 Connect** (works over 4G/5G from anywhere, free T3 account for up to 3 hosts, uses `cloudflared` tunnel)
   - **Tailscale** (works over 4G/5G from anywhere, **no T3 account needed**, requires Tailscale on both devices)
   - **LAN only** (same Wi-Fi, **no account needed**)
3. Run the corresponding commands automatically:
   - **LAN only (no account)**:
     ```bash
     t3 up --no-connect --lan --yes
     t3 pair
     ```
     Show the generated pairing URL / QR code so the user can scan it in the T3 Code mobile app.
   - **Tailscale (no T3 account)**:
     ```bash
     t3 up --no-connect --lan --yes
     t3 pair --tailscale
     ```
     Show the generated Tailscale HTTPS pairing URL / QR code.
   - **T3 Connect (anywhere, free T3 account)**:
     ```bash
     t3 up --connect --lan --yes
     ```
     Surface the printed sign-in link for the user to approve once, then tell them to sign into the same T3 account in the T3 Code mobile app (iOS App Store / Google Play) or `https://app.t3.codes`.
4. Verify with `t3 status`.
5. On macOS, if the user's projects live under `Desktop`, `Documents`, or `Downloads` and background runs fail with permission errors, remind them to grant **Full Disk Access** to the `t3` binary path listed in `~/Library/LaunchAgents/com.t3tools.t3code.service.plist`.

## 5. Import and continue Reina desktop sessions in T3 Code

Guide the user through these steps:

1. Open T3 Code (desktop app, web, or paired mobile app).
2. Add the **same workspace folder** in T3 Code that they used in Reina Desktop (T3 Code filters `session/list` by project root).
3. Go to **Settings → Providers**, expand the **Reina** provider card, open **Native sessions**, select the project, click **List sessions**, and click **Import** on any desktop session.
4. Open the imported thread to continue chatting with Reina's full saved context, thinking history, models, modes, skills, slash commands, forms (`elicitation/create`), and thread forking (`session/fork`).

## 6. Important caveats to mention

- **Don't send prompts to the same session simultaneously** from both Reina Desktop and T3 Code: both share the same local SQLite database (`reina.db`), so turns persist cleanly across both, but each process holds its own in-memory engine cache. Close the session in Reina Desktop before continuing it in T3 Code (and vice versa).
- **Keep the host awake**: the phone is a remote control; the host machine running the `t3` background service must stay powered on and awake (screen lock is fine; don't log out on macOS/Windows).
