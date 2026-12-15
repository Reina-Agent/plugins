# Adding a plugin

Rules for agents adding or changing a plugin in this repository. The manifest format is in
[README.md](README.md#添加插件--adding-a-plugin); Reina's full rules are in `docs/plugin-system-design.md` in
Reina-Agent/Reina.

## Steps

1. **Check the license.** Copy only what the upstream license allows (MIT, Apache-2.0, BSD and similar), and keep the
   upstream license file in the plugin's folder.
2. **One folder per plugin**, named like the plugin:
   - `.reina-plugin/plugin.json`: `name` equals the folder name; `author` is `Reina-Agent, from <owner>/<repo>` for a
     plugin copied from another project; `version` follows the upstream version.
   - `skills/<skill>/`: copied as it is. Each `SKILL.md`'s frontmatter `name` must equal its folder's name.
   - MCP servers and hooks in their own JSON files. A stdio `command` is a program name on PATH (`node`, `uvx`,
     `cua-driver`), never a path; script paths go in `args`, starting with `${PLUGIN_ROOT}`. Set `DO_NOT_TRACK=1` in
     `env` when the tool reads it.
   - `README.md` in Chinese and English: what the plugin does, what to install first (with the commands), where it
     comes from, the license.
   - `.reina-plugin/setup.json` when the plugin needs external programs (`tools`), read-only status checks (`checks`: `command`, `env`, `file_exists`, `json_key`), or interactive configuration buttons (`actions`) on its Reina Configuration page (format in the README). A plugin with a valid `setup.json` may omit `skills`, `mcpServers`, `hooks`, and `hostBindings` (setup-only plugin). Reina previews every terminal script and runs it in a terminal only after the user confirms.
3. **A logo** (`icon`), when the upstream project has an official one: a PNG, SVG, JPEG or WebP in the plugin's
   folder, at most 128 KiB, roughly square. Reina shows it on a white tile, so a dark mark on a transparent
   background is fine. Scale large images down (`sips -Z 256 in.png --out logo.png` on macOS) and name the source
   file in the plugin's README.
4. **Nothing Reina refuses**: no symlinks, no binaries (`.exe`, `.dll`, `.dylib`, `.so`, `.node`), no
   `package.json`, no file over 16 MiB, at most 1024 files and 64 MiB per plugin.
5. **A plugin copied from another project** also gets an entry in [scripts/sync-upstream.sh](scripts/sync-upstream.sh)
   (a `checkout` and an `update` call, like cua's and ego's), so it stays current; run `bash scripts/sync-upstream.sh`
   and check that it changes nothing. The sync copies only skills, the license file and the version: anything that
   changes what a plugin runs (MCP servers, hooks) is a manual change here, which users review before it installs.
6. **Add a row** to the README's table of plugins from other projects.
7. **Give it a category** in [.reina-plugin/categories.json](.reina-plugin/categories.json): add its name to one
   category's `plugins`, or add a category (`id` in lowercase letters, digits and hyphens; `labels` in `en` and `zh`).
   Never put `category` in `plugin.json`: Reina's manifest is strict and would refuse the plugin.
8. **Check it with Reina** before pushing, in a throwaway config so nothing is installed for real:

   ```bash
   REINA_CONFIG_HOME="$(mktemp -d)" reina plugin install ./<plugin> </dev/null
   ```

   It must print no `Error:` line. A `Note:` that a command isn't installed is expected when the plugin needs a tool
   this machine lacks.

9. **Push to the default branch.** Reina lists the plugin within ten minutes (Refresh on the Plugins page shows it at
   once), and every installed copy updates by itself unless what it runs changed.
