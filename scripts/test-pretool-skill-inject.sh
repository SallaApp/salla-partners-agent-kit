#!/usr/bin/env bash
# Tests for hooks/pretool-skill-inject: each Salla MCP tool maps to its owning skill, for every
# MCP prefix form, with the Claude and Cursor load directives, once per (session, tool).
# Run: bash scripts/test-pretool-skill-inject.sh  (exits non-zero on any failure)

set -uo pipefail

HOOK="$(cd "$(dirname "$0")/.." && pwd)/hooks/pretool-skill-inject"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT
export TMPDIR="$WORK" # dedup markers go here, never into the real temp dir

pass=0
fail=0

# run_hook <tool_name> [cursor] → hook stdout. A fresh session per call unless SESSION is set
# (runs in a $(...) subshell, so the id is derived from the arguments, not a counter).
run_hook() {
  local session="${SESSION:-$1-${2:-claude}}"
  local payload="{\"tool_name\":\"$1\",\"session_id\":\"$session\",\"tool_input\":{\"action\":\"get\"}}"
  if [ "${2:-}" = "cursor" ]; then
    printf '%s' "$payload" | CURSOR_PLUGIN_ROOT=/x bash "$HOOK"
  else
    printf '%s' "$payload" | env -u CURSOR_PLUGIN_ROOT bash "$HOOK"
  fi
}

check() { # check <name> <actual> <expected>
  if [ "$2" = "$3" ]; then
    pass=$((pass + 1))
  else
    fail=$((fail + 1))
    printf 'FAIL %s\n  expected: %s\n  actual:   %s\n' "$1" "$3" "$2"
  fi
}

claude() { printf '{"hookSpecificOutput": {"hookEventName": "PreToolUse", "additionalContext": "You must run the Skill(%s) tool."}}' "$1"; }
cursor() { printf '{"additional_context": "Load the /%s skill."}' "$1"; }
NOOP_CLAUDE='{"continue": true}'
NOOP_CURSOR='{}'

# Every mapped tool → its skill.
MAP="
salla_settings salla-app-settings
salla_functions salla-app-functions
salla_snippets salla-snippets
salla_events salla-webhooks
app_publish salla-publication-consistency
app_review_checks salla-publication-consistency
app_page_builder salla-app-ui-builder
salla_apps salla-app-builder
salla_private_apps salla-app-builder
salla_themes salla-theme-builder
salla_ready_stores salla-ready-store
salla_themes_docs salla-docs
"

while read -r tool skill; do
  [ -z "$tool" ] && continue
  for name in "$tool" "mcp__salla-partners__$tool" "mcp__plugin_salla-partners_salla-partners__$tool"; do
    check "$name (claude)" "$(run_hook "$name")" "$(claude "$skill")"
    check "$name (cursor)" "$(run_hook "$name" cursor)" "$(cursor "$skill")"
  done
done <<< "$MAP"

# Once per (session, tool): the second call in the same session is a no-op.
check "app_review_checks first call" "$(SESSION=dedup run_hook mcp__salla-partners__app_review_checks)" "$(claude salla-publication-consistency)"
check "app_review_checks repeat call" "$(SESSION=dedup run_hook mcp__salla-partners__app_review_checks)" "$NOOP_CLAUDE"
check "app_publish in the same session still loads" "$(SESSION=dedup run_hook mcp__salla-partners__app_publish)" "$(claude salla-publication-consistency)"

# Not a Salla tool, or no tool name: never injects.
check "unknown tool (claude)" "$(run_hook Bash)" "$NOOP_CLAUDE"
check "unknown tool (cursor)" "$(run_hook Read cursor)" "$NOOP_CURSOR"
check "empty payload" "$(printf '' | env -u CURSOR_PLUGIN_ROOT bash "$HOOK")" "$NOOP_CLAUDE"

printf '%d passed, %d failed\n' "$pass" "$fail"
[ "$fail" -eq 0 ]
