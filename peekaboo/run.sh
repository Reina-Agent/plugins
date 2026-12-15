# Starts Peekaboo's MCP server against Peekaboo.app, which holds the macOS
# permissions, so Reina itself needs no Screen Recording or Accessibility.
# Without --allow-foreground the server acts only in the background.
version=4.9.12
sock="$HOME/Library/Application Support/Peekaboo/bridge.sock"

if ! pgrep -xq Peekaboo; then
  # -g keeps the menu bar app from coming to the front.
  if ! open -g -a Peekaboo 2>/dev/null; then
    echo "Peekaboo.app is not installed. In Reina, open the Peekaboo plugin's configuration page and click Install Peekaboo." >&2
    exit 1
  fi
fi
i=0
while [ ! -S "$sock" ] && [ "$i" -lt 60 ]; do
  sleep 0.25
  i=$((i + 1))
done
exec npx -y "@steipete/peekaboo@$version" mcp --bridge-socket "$sock"
