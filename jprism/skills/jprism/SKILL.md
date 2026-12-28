---
name: jprism
description: Pure-Rust Java & Android binary analysis, bytecode call-graph navigation (.jidx), on-demand decompilation, DEX/JImage conversion, and Java ObjectStream serialization codec. Use when inspecting, auditing, or reverse-engineering .class, .jar, .war, .ear, .aar, .jmod, JDK lib/modules (JImage), .dex, .apk, .aab, .apks, .xapk, .apkm, or Java serialized payloads (rO0AB / AC ED 00 05).
---

# jprism — Java & Android Binary Toolkit

`jprism` is a standalone, pure-Rust binary (no JDK, ANTLR, or `dex2jar` runtime required) for analyzing JVM and Android artifacts.

## 1. Check or Install `jprism`

Before running commands, check whether `jprism` is on `PATH`:

```bash
command -v jprism && jprism --version
```

If already installed but older than `0.1.2` (e.g. missing `index --add` or `nav show` method wildcards), upgrade in place (SHA-256 verified):

```bash
jprism update
```

If missing, install the prebuilt binary (verifies SHA-256 against `checksums.txt`, installs to `~/.local/bin` by default):

- **macOS / Linux**:
  ```bash
  curl -fsSL https://github.com/7-e1even/jprism/releases/latest/download/install.sh | sh
  ```
- **Windows (PowerShell)**:
  ```powershell
  irm https://github.com/7-e1even/jprism/releases/latest/download/install.ps1 | iex
  ```

If `~/.local/bin` is not yet in `PATH`, invoke `"$HOME/.local/bin/jprism"` directly or export `PATH="$HOME/.local/bin:$PATH"`.

## 2. Recommended Workflow: Index First, Decompile On Demand

When analyzing a JAR, WAR, EAR, APK, JImage, or a directory of libraries (`WEB-INF/lib/`), **do not blindly decompile every class to disk first**. Instead, build a compact `.jidx` structural index, navigate the call graph, and decompile only the exact methods or classes you need:

```bash
# 1. Build a compact binary call-graph & symbol index (supports nested archives, directories, and APK/DEX)
jprism index app.war -o /tmp/app.jidx
# Incrementally add newly discovered dependency JARs into the SAME index (no fragmented per-JAR .jidx files!)
jprism index --add extra-dep.jar libs/ -o /tmp/app.jidx
export JPRISM_INDEX=/tmp/app.jidx

# 2. Survey scope, entrypoints, annotations, and class hierarchy
jprism nav stats
jprism nav find "*Controller" --defined-only
jprism nav find "@RequestMapping"
jprism nav hierarchy javax.servlet.http.HttpServlet --down

# 3. Inspect class outlines (pure bytecode, instant, low tokens)
jprism nav outline com.example.web.AuthFilter

# 4. Trace callers, callees, and shortest source-to-sink paths
jprism nav callers "java.lang.Runtime#exec" --mode rta --depth 2
jprism nav callees "com.example.web.ApiController#handle" --depth 2
jprism nav path --from "com.example.web.ApiController#handle" --to "java.lang.Runtime#exec" --max-depth 8

# 5. Find field, class, or annotation references
jprism nav refs "@RequestMapping"
jprism nav refs "com.example.Config#secretKey"
jprism nav refs "javax.naming.InitialContext"

# 6. On-demand decompile ONLY the target method(s) or class directly from the indexed archive
jprism nav show "com.example.web.AuthFilter#doFilter"
jprism nav show "org.apache.cxf.jaxrs.utils.JAXRSUtils#*Path*"
jprism nav show "com.example.web.AuthFilter"
```

### Navigation Tips

- **Dispatch modes (`--mode`)**:
  - `rta` *(default)*: expands virtual/interface calls to instantiated subtypes — best signal-to-noise for application audits.
  - `cha`: expands to all subtypes in the index — switch to `cha` when classes are instantiated via reflection, Spring DI, or XML configs so RTA might miss concrete implementations.
  - `strict`: direct static/bytecode call edges only (no polymorphic expansion).
- **Structured output**: pass `--json` to `jprism index`, `classinfo`, `inspect`, or any `jprism nav` subcommand when scripting or filtering.
- **Token safety**: use `-l <N>` (`--limit`, default `50`) and `--defined-only` (in `nav find`) to avoid flooding context.
- **Shell quoting**: always quote targets containing `#`, `*`, `@`, or `()` (e.g. `"com.foo.Bar#baz(String)"`).
- **Overloaded, wildcard & batched `nav show`**:
  - Prefer `nav outline <Class>` + `nav show "Class#method"` (or method wildcards like `"JAXRSUtils#*Path*"`) on large utility classes instead of dumping the whole class.
  - `jprism nav show "pkg.Cls#method"` automatically decompiles **all overloads** of `method` on `Cls` in one call (narrow with parameter types like `"pkg.Cls#a(Node, String)"` or paste `"pkg.Cls#a(Node, String) -> Properties"` directly from `callers`/`refs`). Pass multiple targets in a single invocation (`jprism nav show "Cls#m1" "Cls#m2"`) and use `"Cls#static"` for static initializers (`<clinit>`).
- **Incremental cross-JAR indexing**: pass a directory (`jprism index WEB-INF/lib/ -o /tmp/app.jidx`) or grow an existing index with `jprism index --add new.jar -o /tmp/app.jidx` instead of creating separate `.jidx` files per JAR — this keeps cross-JAR `callers`/`path`/`show` unified and avoids `class is external` errors.
- **Bare field refs**: `jprism nav refs` accepts bare field names (`jprism nav refs "secretKey"`) in addition to `Class#field`, `Class`, and `@Annotation`.

## 3. Full Decompilation & Full-Text Search with `rg`

`jprism` intentionally omits full-text search so it pairs cleanly with `rg`. Use full decompilation when you need regex/literal search across decompiled Java source or bundled resources (`web.xml`, `application.yml`, `.properties`):

```bash
# Structured layout: sources/, resources/, manifest.json
jprism decompile app.war --structured -o /tmp/app_src/

# Merge a directory of JARs with shared cross-JAR type resolution
jprism decompile WEB-INF/lib/ --merge -o /tmp/libs_src/

# Search decompiled Java and resources with ripgrep
rg -n "ProcessBuilder|ObjectInputStream|ScriptEngine" /tmp/app_src/
```

Useful `decompile` flags:
- `--target-release 21`: resolve JEP 238 Multi-Release JAR entries for a specific Java version.
- `--module java.base`: filter a JDK 9+ JImage (`$JAVA_HOME/lib/modules`) to one module.
- `--no-nested`: skip nested JAR/WAR/EAR archives inside an archive.
- `-j <N>`: parallel worker threads (defaults to CPU count).
- `--fail-fast`: abort on first error instead of emitting per-method fail-closed stubs.

## 4. Quick Inventory & Format Conversion

```bash
# Single .class summary (version, flags, annotations, fields, methods)
jprism classinfo Foo.class [--json]

# Read-only archive / JImage / APK / directory inventory
jprism inspect app.jar [--json] [--no-nested] [--target-release 21] [--module java.base]

# Deterministic JDK 9+ JImage -> standard .jar
jprism jimage2jar "$JAVA_HOME/lib/modules" --module java.base -o java.base.jar

# Deterministic Android .dex / .apk / .aab / .apks / .xapk / .apkm -> standard .jar
jprism dex2jar app.apk -o app.jar [--strict]
```

## 5. Java Serialization (`ObjectStream`) Codec

Decode Java native serialized streams (`AC ED 00 05` / `rO0AB...`) to byte-faithful JSON for inspection or gadget/payload analysis, and re-encode modified JSON back to exact bytes:

```bash
# Decode from file or stdin (-), raw binary / --hex / --base64
jprism serial tojson payload.bin
printf '%s' "rO0ABXNy..." | jprism serial tojson - --base64 > payload.json

# Re-encode JSON back to binary file, hex (default stdout), or --base64
jprism serial fromjson payload.json -o modified.bin
jprism serial fromjson payload.json --base64
```

## 6. Quick Command Selection

| Goal | Command |
| --- | --- |
| Quick overview of a single `.class` | `jprism classinfo Foo.class` |
| List classes, resources, and nested JARs without unpacking | `jprism inspect app.war --json` |
| Find entrypoints, sinks, callers, and shortest call chains | `jprism index ... -o app.jidx` + `jprism nav ...` |
| Read source of one class or method cleanly | `jprism nav -i app.jidx show "pkg.Cls#method"` |
| Full-text grep across decompiled Java + config resources | `jprism decompile ... --structured -o out/` + `rg` |
| Convert APK/DEX or JDK `lib/modules` to `.jar` | `jprism dex2jar` / `jprism jimage2jar` |
| Inspect or modify Java `rO0AB...` serialized payloads | `jprism serial tojson` / `jprism serial fromjson` |
