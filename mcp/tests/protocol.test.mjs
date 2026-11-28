import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';
import { Client } from '@modelcontextprotocol/client';
import { StdioClientTransport } from '@modelcontextprotocol/client/stdio';

const serverPath = fileURLToPath(new URL('../server.mjs', import.meta.url));

test('STDIO 地点工具遵循查询契约', { timeout: 15000 }, async (t) => {
  const client = new Client({ name: 'place-test', version: '1.0.0' });
  const transport = new StdioClientTransport({
    command: process.execPath, args: [serverPath], cwd: tmpdir(), stderr: 'pipe',
  });
  t.after(async () => { await client.close(); });
  await client.connect(transport);
  const { tools } = await client.listTools();
  assert.deepEqual(tools.map((tool) => tool.name), ['query_places']);
  assert.equal(tools[0].annotations.readOnlyHint, true);
  const query = (args) => client.callTool({ name: 'query_places', arguments: args });
  const data = (result) => {
    assert.notEqual(result.isError, true);
    assert.deepEqual(JSON.parse(result.content[0].text), result.structuredContent);
    return result.structuredContent;
  };
  await t.test('默认返回全部六个虚构地点', async () => {
    const value = data(await query({}));
    assert.equal(value.count, 6);
    assert.equal(value.source, 'fictional-local-fixtures');
    assert.equal(value.places.length, 6);
  });
  await t.test('城市与关键词取交集并忽略关键词两端空白', async () => {
    const value = data(await query({ city: '南京', keyword: ' 公园 ' }));
    assert.equal(value.count, 1);
    assert.deepEqual(value.places.map((p) => p.id), ['nj-park']);
  });
  await t.test('无匹配与未知城市均为正常空结果', async () => {
    for (const args of [{ city: '苏州', keyword: '公园' }, { city: '不存在的城市' }]) {
      const value = data(await query(args));
      assert.equal(value.count, 0);
      assert.deepEqual(value.places, []);
    }
  });
  await t.test('拒绝错误类型与未知字段', async () => {
    for (const args of [{ city: 42 }, { keyword: null }, { path: '/etc/passwd' }]) {
      assert.equal((await query(args)).isError, true);
    }
  });
  await t.test('未知工具为协议错误', async () => {
    await assert.rejects(client.callTool({ name: 'missing_tool', arguments: {} }));
  });
  await t.test('错误后仍可查询且数据未被改变', async () => {
    assert.equal(data(await query({})).count, 6);
  });
});
