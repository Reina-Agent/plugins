#!/bin/sh
# Runs the command it is given (Playwright MCP). When the person saved the
# extension's token with this plugin's "Save token" action, it passes the token
# along, so connections skip the extension's connect page.
token_file="$HOME/.reina/playwright-extension/token"
if [ -z "${PLAYWRIGHT_MCP_EXTENSION_TOKEN:-}" ] && [ -r "$token_file" ]; then
  token="$(tr -d '[:space:]' < "$token_file")"
  token="${token#PLAYWRIGHT_MCP_EXTENSION_TOKEN=}"
  if [ -n "$token" ]; then
    PLAYWRIGHT_MCP_EXTENSION_TOKEN="$token"
    export PLAYWRIGHT_MCP_EXTENSION_TOKEN
  fi
fi
exec "$@"
