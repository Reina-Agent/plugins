#!/usr/bin/env bash
# Copies the skills of the plugins that come from other projects into this
# repository, from the default branch of each project. Run every day by
# .github/workflows/sync-upstream.yml.
#
# It changes only a plugin's skill folder, its license file and the version in
# its manifest, never its MCP servers or hooks: Reina installs such an update
# by itself, while one that changed what a plugin runs would wait for the
# user's review.
#
# Prints one line for each plugin that changed, for the commit message.
set -euo pipefail

root="$(cd "$(dirname "$0")/.." && pwd)"
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT

# checkout <repo> <folder>...: a shallow clone of the default branch with only
# those folders and the files at the top of the repository. Prints where it is.
checkout() {
  local dir="$work/${1//\//_}"
  git clone --quiet --depth 1 --filter=blob:none --sparse "https://github.com/$1.git" "$dir" >&2
  git -C "$dir" sparse-checkout set "${@:2}" >&2
  echo "$dir"
}

# check <skill folder>: the rules Reina applies when it reads a plugin
# (docs/plugin-system-design.md §3.4 in Reina-Agent/Reina), so that an
# upstream change Reina would refuse fails here instead of on users' machines.
check() {
  local dir="$1" problems declared
  problems="$(
    cd "$dir"
    find . -mindepth 1 \( -type l -o -size +16M -o -name '*.exe' -o -name '*.dll' -o -name '*.dylib' \
      -o -name '*.so' -o -name '*.node' -o -name package.json \)
    find . -mindepth 1 | LC_ALL=C grep -vE '^\./[A-Za-z0-9._-]+(/[A-Za-z0-9._-]+)*$' || true
  )"
  if [ -n "$problems" ]; then
    printf '%s: Reina would refuse these files:\n%s\n' "$dir" "$problems" >&2
    return 1
  fi
  if [ "$(find "$dir" -type f | wc -l)" -gt 1024 ] || [ "$(du -sk "$dir" | cut -f1)" -gt 65536 ]; then
    echo "$dir: more than 1024 files or 64 MiB, which Reina refuses." >&2
    return 1
  fi
  declared="$(awk 'NR == 1 && $0 != "---" { exit } NR > 1 && $0 == "---" { exit }
    NR > 1 && sub(/^name:[ \t]*/, "") { print; exit }' "$dir/SKILL.md" | tr -d "\"'")"
  if [ "$declared" != "$(basename "$dir")" ]; then
    echo "$dir/SKILL.md: the skill's name \"$declared\" is not its folder's, which Reina requires." >&2
    return 1
  fi
}

# update <plugin> <skill folder> <license file> <version> <origin>
update() {
  local plugin="$1" skill="$2" license="$3" version="$4" origin="$5"
  local dest="$root/$plugin/skills/$(basename "$skill")" manifest="$root/$plugin/.reina-plugin/plugin.json" tmp
  check "$skill"
  rm -rf "$dest"
  cp -R "$skill" "$dest"
  cp "$license" "$root/$plugin/$(basename "$license")"
  if [[ "$version" =~ ^[0-9]+\.[0-9]+\.[0-9]+(-[0-9A-Za-z.-]+)?(\+[0-9A-Za-z.-]+)?$ ]]; then
    tmp="$(mktemp)"
    jq --arg version "$version" '.version = $version' "$manifest" > "$tmp"
    mv "$tmp" "$manifest"
  else
    echo "$plugin: \"$version\" is not a SemVer version, so the plugin keeps its version." >&2
  fi
  icon="$(jq -r '.icon // empty' "$manifest")"
  if [ -n "$icon" ] && [ ! -f "$root/$plugin/$icon" ]; then
    echo "$plugin: its logo $icon is no longer there; Reina shows its first letter instead." >&2
  fi
  if [ -n "$(git -C "$root" status --porcelain -- "$plugin")" ]; then
    echo "$plugin $(jq -r .version "$manifest"): $origin"
  fi
}

cua="$(checkout trycua/cua libs/cua-driver/rust/Skills/cua-driver)"
cua_skill="$cua/libs/cua-driver/rust/Skills/cua-driver"
update cua "$cua_skill" "$cua/LICENSE.md" \
  "$(awk '/^  version:/ { print $2; exit }' "$cua_skill/SKILL.md")" \
  "trycua/cua@$(git -C "$cua" rev-parse --short HEAD)"

ego="$(checkout citrolabs/ego-lite plugins/ego)"
update ego "$ego/plugins/ego/skills/ego-browser" "$ego/plugins/ego/LICENSE" \
  "$(jq -r .version "$ego/plugins/ego/.claude-plugin/plugin.json")" \
  "citrolabs/ego-lite@$(git -C "$ego" rev-parse --short HEAD)"

jprism="$(checkout 7-e1even/jprism skills/jprism .reina-plugin)"
update jprism "$jprism/skills/jprism" "$jprism/LICENSE" \
  "$(jq -r .version "$jprism/.reina-plugin/plugin.json")" \
  "7-e1even/jprism@$(git -C "$jprism" rev-parse --short HEAD)"

# One plugin for each of anthropics/skills' document skills.
docs="$(checkout anthropics/skills skills/docx skills/xlsx skills/pptx skills/pdf)"
docs_version="$(git -C "$docs" show HEAD:.claude-plugin/marketplace.json | jq -r .metadata.version)"
for pair in word:docx excel:xlsx ppt:pptx pdf:pdf; do
  update "${pair%%:*}" "$docs/skills/${pair#*:}" "$docs/skills/${pair#*:}/LICENSE.txt" "$docs_version" \
    "anthropics/skills@$(git -C "$docs" rev-parse --short HEAD)"
done
