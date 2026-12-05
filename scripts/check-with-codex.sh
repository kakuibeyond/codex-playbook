#!/usr/bin/env bash
# 固定检查输入；产物单次独立存放，保留 Codex 的退出状态。
set -eu
project_root="$(cd "$(dirname "$0")/.." && pwd)"
mkdir -p "$project_root/artifacts"
run_dir="$(mktemp -d "$project_root/artifacts/codex-check.XXXXXX")"
printf '报告目录：%s\n' "$run_dir"
run_status=0
codex exec -C "$project_root" --sandbox read-only --ephemeral --json \
  -o "$run_dir/report.md" - \
  < "$project_root/docs/tasks/category-filter/check-prompt.md" \
  > "$run_dir/events.jsonl" 2> "$run_dir/stderr.log" || run_status=$?
printf '%s\n' "$run_status" > "$run_dir/exit-code.txt"
printf 'Codex 退出状态：%s\n' "$run_status"
if [ -s "$run_dir/report.md" ]; then
  cat "$run_dir/report.md"
else
  printf '没有最终报告，请检查 stderr.log 与 events.jsonl\n' >&2
fi
exit "$run_status"
