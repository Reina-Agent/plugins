#!/usr/bin/env bash
# Reina preToolUse hook for run_shell. Hands the call to `rtk hook claude`,
# which rewrites the commands rtk knows (`git status` becomes
# `rtk git status`) so their output reaches the model condensed, and leaves
# every other field of the call as it was.
#
# Reina runs this before every shell call, and a preToolUse hook that times
# out or cannot start blocks the call. So it stays small, and it always exits
# 0: when anything goes wrong, the command runs as the model sent it.

# rtk is not installed: change nothing. Read the payload anyway, so Reina's
# write to stdin never meets a closed pipe.
command -v rtk >/dev/null 2>&1 || { cat >/dev/null; exit 0; }

input=$(cat)

# rtk prints a command's output only once the command exits, so a server, a
# watcher or a PTY session must run as it is. Reina writes compact JSON and
# sets runsInBackground for all of these; the other keys are run_shell's own
# fields, for Reina versions that don't set it. Quotes inside the command
# string are escaped, so these can only match real keys.
case $input in
  *'"runsInBackground":true'* | *'"runInBackground":true'* | \
  *'"run_in_background":true'* | *'"pty":true'*) exit 0 ;;
esac

# rtk reads Claude Code's payload, where the shell tool is called Bash, so
# its rules for shell commands apply to run_shell too.
from='"tool_name":"run_shell"'
to='"tool_name":"Bash"'
input=${input/"$from"/$to}

reply=$(printf '%s\n' "$input" | rtk hook claude 2>/dev/null) || exit 0

# rtk asks for approval of a few rewrites (a fish script it wraps, or a task
# one of its pipeline rules starts under a Claude Code ask rule). Reina can't
# ask from a hook and would block the call, so run those as sent.
case $reply in
  *'"permissionDecision":"ask"'*) exit 0 ;;
esac

[ -n "$reply" ] && printf '%s\n' "$reply"
exit 0
