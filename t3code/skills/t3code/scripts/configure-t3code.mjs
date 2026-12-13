#!/usr/bin/env node
// Idempotently inspects or writes Reina as a local ACP provider in T3 Code's
// settings.json (`$T3CODE_HOME/userdata/settings.json`, default `~/.t3/userdata/settings.json`).
// Zero external dependencies; works on macOS, Linux, and Windows.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, renameSync, statSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";

const INSTANCE_ID = "acpRegistry_reina";

function parseArgs(argv) {
  const opts = {
    check: false,
    remove: false,
    json: false,
    t3Home: undefined,
    command: undefined,
    args: [],
    displayName: "Reina",
  };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--check") opts.check = true;
    else if (arg === "--remove") opts.remove = true;
    else if (arg === "--json") opts.json = true;
    else if (arg === "--t3-home" && i + 1 < argv.length) opts.t3Home = argv[++i];
    else if (arg === "--command" && i + 1 < argv.length) opts.command = argv[++i];
    else if (arg === "--arg" && i + 1 < argv.length) opts.args.push(argv[++i]);
    else if (arg === "--display-name" && i + 1 < argv.length) opts.displayName = argv[++i];
    else if (arg === "-h" || arg === "--help") {
      console.log(
        [
          "Usage: node configure-t3code.mjs [options]",
          "",
          "  --check                 Inspect Reina CLI, T3 Code, and settings.json without modifying files",
          "  --remove                Remove the Reina ACP entry from T3 Code settings.json",
          "  --command <path>        Override commandPath (default: auto-detect 'reina')",
          "  --arg <value>           Repeatable commandArgs entry (default: 'acp')",
          "  --display-name <name>   Display name in T3 Code (default: 'Reina')",
          "  --t3-home <dir>         Override T3CODE_HOME (default: $T3CODE_HOME or ~/.t3)",
          "  --json                  Print machine-readable JSON output",
        ].join("\n"),
      );
      process.exit(0);
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }
  return opts;
}

function findOnPath(command) {
  const pathEnv = process.env.PATH || "";
  const sep = process.platform === "win32" ? ";" : ":";
  const exts =
    process.platform === "win32"
      ? (process.env.PATHEXT || ".COM;.EXE;.BAT;.CMD")
          .split(";")
          .filter(Boolean)
          .map((e) => e.toLowerCase())
      : [""];
  for (const dir of pathEnv.split(sep)) {
    if (!dir) continue;
    for (const ext of exts) {
      const candidate = path.join(dir, `${command}${ext}`);
      try {
        if (statSync(candidate).isFile()) return candidate;
      } catch {
        // continue
      }
    }
  }
  return undefined;
}

function detectReinaCommand() {
  const onPath = findOnPath("reina");
  if (onPath) return { commandPath: "reina", resolvedPath: onPath, onPath: true };

  const candidates = [];
  if (process.platform === "darwin") {
    candidates.push(
      "/usr/local/bin/reina",
      path.join(os.homedir(), ".local", "bin", "reina"),
      "/Applications/Reina.app/Contents/Resources/bin/reina",
      path.join(os.homedir(), "Applications", "Reina.app", "Contents", "Resources", "bin", "reina"),
    );
  } else if (process.platform === "win32") {
    const localAppData = process.env.LOCALAPPDATA || path.join(os.homedir(), "AppData", "Local");
    candidates.push(
      path.join(localAppData, "Programs", "reina-cli", "reina.exe"),
      path.join(localAppData, "Programs", "Reina", "resources", "bin", "reina.cmd"),
    );
  } else {
    candidates.push(path.join(os.homedir(), ".local", "bin", "reina"), "/usr/local/bin/reina");
  }
  for (const candidate of candidates) {
    try {
      if (statSync(candidate).isFile()) {
        return { commandPath: candidate, resolvedPath: candidate, onPath: false };
      }
    } catch {
      // continue
    }
  }
  return { commandPath: "reina", resolvedPath: undefined, onPath: false };
}

function detectT3Code(t3Home) {
  const cliPath = findOnPath("t3");
  const desktopPaths = [];
  if (process.platform === "darwin") {
    desktopPaths.push("/Applications/T3 Code.app", path.join(os.homedir(), "Applications", "T3 Code.app"));
  }
  const desktopPath = desktopPaths.find((p) => existsSync(p));
  const tailscalePath =
    findOnPath("tailscale") ||
    (process.platform === "darwin" && existsSync("/Applications/Tailscale.app/Contents/MacOS/Tailscale")
      ? "/Applications/Tailscale.app/Contents/MacOS/Tailscale"
      : undefined);
  let status = null;
  if (cliPath) {
    try {
      const out = execFileSync(cliPath, ["status", "--json", "--base-dir", t3Home], {
        encoding: "utf8",
        timeout: 3000,
        stdio: ["ignore", "pipe", "ignore"],
      }).trim();
      if (out) status = JSON.parse(out);
    } catch {
      // Server/status not initialized yet.
    }
  }
  return {
    cliPath: cliPath ?? null,
    desktopPath: desktopPath ?? null,
    installed: Boolean(cliPath || desktopPath),
    tailscalePath: tailscalePath ?? null,
    status,
  };
}

function readSettingsFile(settingsPath) {
  if (!existsSync(settingsPath)) return { exists: false, data: {} };
  const raw = readFileSync(settingsPath, "utf8").replace(/^\uFEFF/, "").trim();
  if (!raw) return { exists: true, data: {} };
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch (error) {
    throw new Error(`Could not parse ${settingsPath} as JSON: ${error.message}`);
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error(`${settingsPath} must contain a JSON object.`);
  }
  return { exists: true, data: parsed };
}

function writeJsonAtomically(filePath, data) {
  mkdirSync(path.dirname(filePath), { recursive: true });
  const tmpPath = `${filePath}.${process.pid}.tmp`;
  writeFileSync(tmpPath, `${JSON.stringify(data, null, 2)}\n`, "utf8");
  renameSync(tmpPath, filePath);
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  const t3Home = path.resolve(opts.t3Home || process.env.T3CODE_HOME || path.join(os.homedir(), ".t3"));
  const settingsPath = path.join(t3Home, "userdata", "settings.json");
  const reina = detectReinaCommand();
  const t3 = detectT3Code(t3Home);
  const { exists, data } = readSettingsFile(settingsPath);
  const existingInstances =
    data.providerInstances && typeof data.providerInstances === "object" && !Array.isArray(data.providerInstances)
      ? data.providerInstances
      : {};
  const existingEntry = existingInstances[INSTANCE_ID] ?? null;

  if (opts.check) {
    const report = {
      settingsPath,
      settingsExists: exists,
      t3Code: t3,
      reina: {
        onPath: reina.onPath,
        detectedCommandPath: reina.commandPath,
        resolvedPath: reina.resolvedPath ?? null,
      },
      configured: Boolean(existingEntry),
      currentEntry: existingEntry,
    };
    if (opts.json) {
      console.log(JSON.stringify(report, null, 2));
    } else {
      console.log(`T3 Code settings: ${settingsPath} (${exists ? "exists" : "not created yet"})`);
      console.log(
        `T3 Code installed: ${t3.installed ? "yes" : "no"}${t3.cliPath ? ` (CLI: ${t3.cliPath})` : ""}${t3.desktopPath ? ` (App: ${t3.desktopPath})` : ""}`,
      );
      console.log(`Tailscale: ${t3.tailscalePath ? t3.tailscalePath : "not found"}`);
      if (t3.status) console.log(`T3 status: ${JSON.stringify(t3.status)}`);
      console.log(
        `Reina CLI: ${reina.resolvedPath ? `${reina.resolvedPath}${reina.onPath ? " (on PATH)" : " (not on PATH)"}` : "not found — enable in Reina -> Settings -> General -> Command line"}`,
      );
      console.log(`Reina ACP configured: ${existingEntry ? "yes" : "no"}`);
      if (existingEntry) console.log(JSON.stringify(existingEntry, null, 2));
    }
    return;
  }

  if (opts.remove) {
    if (!existingEntry) {
      console.log(opts.json ? JSON.stringify({ removed: false, settingsPath }) : `No ${INSTANCE_ID} entry in ${settingsPath}.`);
      return;
    }
    const nextInstances = { ...existingInstances };
    delete nextInstances[INSTANCE_ID];
    writeJsonAtomically(settingsPath, { ...data, providerInstances: nextInstances });
    console.log(opts.json ? JSON.stringify({ removed: true, settingsPath }) : `Removed ${INSTANCE_ID} from ${settingsPath}.`);
    return;
  }

  const commandPath = opts.command || reina.commandPath;
  const commandArgs = opts.args.length > 0 ? opts.args : ["acp"];
  const nextEntry = {
    driver: "acpRegistry",
    displayName: opts.displayName,
    enabled: true,
    config: {
      source: "local",
      commandPath,
      commandArgs,
    },
  };
  const nextData = {
    ...data,
    providerInstances: {
      ...existingInstances,
      [INSTANCE_ID]: nextEntry,
    },
  };
  writeJsonAtomically(settingsPath, nextData);

  const result = {
    configured: true,
    settingsPath,
    instanceId: INSTANCE_ID,
    entry: nextEntry,
    reinaFound: Boolean(opts.command || reina.resolvedPath),
    t3Installed: t3.installed,
  };
  if (opts.json) {
    console.log(JSON.stringify(result, null, 2));
  } else {
    console.log(`Configured Reina ACP (${INSTANCE_ID}) in ${settingsPath}`);
    console.log(`  commandPath: ${commandPath}`);
    console.log(`  commandArgs: ${JSON.stringify(commandArgs)}`);
    if (!opts.command && !reina.resolvedPath) {
      console.log("Note: `reina` was not found yet. Turn it on in Reina -> Settings -> General -> Command line.");
    }
    if (!t3.installed) {
      console.log("Note: T3 Code was not found yet. Install it from https://t3.codes/download or via the plugin setup.");
    }
  }
}

try {
  main();
} catch (error) {
  console.error(`Error: ${error instanceof Error ? error.message : String(error)}`);
  process.exit(1);
}
