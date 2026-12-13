import test from 'node:test';
import assert from 'node:assert/strict';
const { toCsv } = await import(process.env.CSV_MODULE || './solution.mjs');
const record = (name) => ({ name, city: '杭州', category: '书店' });

test('普通文本保留三列、BOM 与 CRLF', () => {
  assert.equal(toCsv([record('湖畔')]), '\uFEFFname,city,category\r\n湖畔,杭州,书店\r\n');
});
test('逗号字段使用双引号包裹', () => {
  assert.equal(toCsv([record('湖畔,书屋')]), '\uFEFFname,city,category\r\n"湖畔,书屋",杭州,书店\r\n');
});
test('字段内每个双引号写成两个双引号', () => {
  assert.equal(toCsv([record('湖畔"书屋"')]), '\uFEFFname,city,category\r\n"湖畔""书屋""",杭州,书店\r\n');
});
test('字段内换行保留在包裹引号中', () => {
  assert.equal(toCsv([record('湖畔\n书屋')]), '\uFEFFname,city,category\r\n"湖畔\n书屋",杭州,书店\r\n');
});
test('拒绝非文本字段', () => {
  assert.throws(() => toCsv([record(null)]), TypeError);
});
test('保留记录顺序、空字段且不修改输入', () => {
  const rows = [record('乙'), record('')];
  const before = structuredClone(rows);
  assert.equal(toCsv(rows), '\uFEFFname,city,category\r\n乙,杭州,书店\r\n,杭州,书店\r\n');
  assert.deepEqual(rows, before);
});
