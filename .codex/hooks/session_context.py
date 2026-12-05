"""Emit current checkout facts for a Codex SessionStart hook; never write files."""
import json
from pathlib import Path
import subprocess
import sys


def main():
    event = json.load(sys.stdin)
    if event.get('hook_event_name') != 'SessionStart':
        raise ValueError('expected SessionStart')
    cwd = Path(event['cwd']).resolve(strict=True)
    def git(*args):
        return subprocess.run(
            ['git', '-C', str(cwd), *args], check=True,
            capture_output=True, text=True, timeout=3,
        ).stdout.strip()
    root = git('rev-parse', '--show-toplevel')
    branch = git('symbolic-ref', '--quiet', '--short', 'HEAD') if git('branch', '--show-current') else 'detached HEAD'
    head = git('rev-parse', '--short', 'HEAD')
    state = '有未提交改动' if git('status', '--porcelain') else '工作目录干净'
    context = f'工作目录：{cwd}\n仓库根目录：{root}\n分支：{branch}\n提交：{head}\n状态：{state}\n开始前读取 README.md、AGENTS.md 和当前任务文档，验证当前目录对应的页面。'
    print(json.dumps({'hookSpecificOutput': {'hookEventName':'SessionStart', 'additionalContext':context}}, ensure_ascii=False))


if __name__ == '__main__':
    try:
        main()
    except (ValueError, KeyError, TypeError, OSError, subprocess.SubprocessError) as error:
        print(f'session_context: {error}', file=sys.stderr)
        sys.exit(1)
