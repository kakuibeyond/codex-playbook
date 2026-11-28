import test from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { mkdtemp, cp, mkdir, readFile, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'node:http';
const exec = promisify(execFile);
const repo = fileURLToPath(new URL('../', import.meta.url));

async function fixture(t) {
  const root = await mkdtemp(join(tmpdir(), 'place list test '));
  await cp(join(repo, 'scripts'), join(root, 'scripts'), { recursive: true });
  await cp(join(repo, 'src'), join(root, 'src'), { recursive: true });
  const server = createServer((req, res) => res.end('occupied'));
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const port = server.address().port;
  await new Promise(resolve => server.close(resolve));
  const run = async (action, env = {}) => {
    try {
      const result = await exec('bash', [join(root, 'scripts/dev.sh'), action], {
        cwd: tmpdir(), env: { ...process.env, PORT: String(port), ...env }, timeout: 10000,
      });
      return { code: 0, ...result };
    } catch (error) { return { code: error.code, stdout: error.stdout, stderr: error.stderr }; }
  };
  t.after(async () => { await run('stop'); await rm(root, { recursive: true, force: true }); });
  return { root, port, run, server, url: `http://127.0.0.1:${port}/` };
}

test('服务支持异地启动、重复启动、重启、状态与幂等停止', async t => {
  const { root, port, run, url } = await fixture(t);
  assert.equal((await run('start')).code, 0);
  assert.match(await (await fetch(url)).text(), /地点清单/);
  assert.equal((await fetch(url + 'AGENTS.md')).status, 404);
  const statePath = join(root, 'artifacts/runtime', String(port), 'server.json');
  const initial = JSON.parse(await readFile(statePath));
  assert.equal((await run('status')).code, 0);
  assert.equal((await run('start')).code, 0);
  assert.equal(JSON.parse(await readFile(statePath)).pid, initial.pid);
  assert.equal((await run('restart')).code, 0);
  assert.notEqual(JSON.parse(await readFile(statePath)).pid, initial.pid);
  assert.match(await (await fetch(url)).text(), /地点清单/);
  assert.equal((await run('stop')).code, 0);
  assert.equal((await run('status')).code, 3);
  await assert.rejects(fetch(url));
  assert.equal((await run('stop')).code, 0);
});

test('端口被其他服务占用时拒绝启动且保留其他服务', async t => {
  const { run, port, server, url } = await fixture(t);
  await new Promise(resolve => server.listen(port, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));
  const result = await run('start');
  assert.notEqual(result.code, 0);
  assert.match(result.stderr, /端口|启动失败/);
  assert.equal(await (await fetch(url)).text(), 'occupied');
  assert.equal((await run('stop')).code, 0);
  assert.equal(await (await fetch(url)).text(), 'occupied');
});

test('不停止状态文件中无法确认身份的进程', async t => {
  const { root, port, run } = await fixture(t);
  const dir = join(root, 'artifacts/runtime', String(port));
  await mkdir(dir, { recursive: true });
  await writeFile(join(dir, 'server.json'), JSON.stringify({ pid: process.pid, token: 'stale-state' }));
  const result = await run('stop');
  assert.notEqual(result.code, 0);
  assert.match(result.stderr, /身份|确认/);
  process.kill(process.pid, 0);
});

test('参数错误返回使用说明，非法端口不启动服务', async t => {
  const { run } = await fixture(t);
  assert.equal((await run('unknown')).code, 2);
  assert.equal((await run('start', { PORT: 'not-a-port' })).code, 2);
});
