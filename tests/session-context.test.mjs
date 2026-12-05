import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const script = fileURLToPath(new URL('../.codex/hooks/session_context.py', import.meta.url));
test('启动上下文反映当前仓库，且不修改文件', () => {
  const before = spawnSync('git', ['status', '--porcelain'], {encoding: 'utf8'}).stdout;
  const result = spawnSync('python3', [script], { input: JSON.stringify({hook_event_name:'SessionStart', cwd:process.cwd(), source:'startup'}), encoding:'utf8'});
  assert.equal(result.status, 0, result.stderr);
  const output = JSON.parse(result.stdout).hookSpecificOutput;
  assert.equal(output.hookEventName, 'SessionStart');
  assert.ok(output.additionalContext.includes(process.cwd()));
  assert.ok(output.additionalContext.includes('README.md'));
  assert.equal(spawnSync('git', ['status', '--porcelain'], {encoding:'utf8'}).stdout, before);
});
test('错误输入不会生成成功上下文', () => {
  const result = spawnSync('python3', [script], {input:'not-json', encoding:'utf8'});
  assert.notEqual(result.status, 0);
  assert.equal(result.stdout, '');
});
