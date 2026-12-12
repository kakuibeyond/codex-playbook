import test from 'node:test';
import assert from 'node:assert/strict';
import { snapshotPlaces, toCsv } from '../src/csv.mjs';
const row = { name: '湖畔公园', city: '杭州', category: '公园', id: 'ignored' };
test('CSV 保持三列、原顺序、中文 BOM 与 CRLF', () => {
  const text = toCsv([row, { name: '江边', city: '南京', category: '' }]);
  assert.equal(text, '\uFEFFname,city,category\r\n湖畔公园,杭州,公园\r\n江边,南京,\r\n');
  assert.deepEqual([...Buffer.from(text).subarray(0, 3)], [239,187,191]);
});
test('CSV 原样保留空白、逗号、双引号和字段内 CR LF', () => {
  assert.equal(toCsv([{name:' 书店,"甲" ',city:'杭\r州',category:'茶\n室'}]),
    '\uFEFFname,city,category\r\n" 书店,""甲"" ","杭\r州","茶\n室"\r\n');
});
test('快照独立复制字段且不改变原始输入', () => {
  const input=[{...row}]; const before=structuredClone(input); const snap=snapshotPlaces(input);
  assert.deepEqual(input,before); assert.deepEqual(snap,[{name:row.name,city:row.city,category:row.category}]);
  input[0].name='changed';input.reverse();assert.equal(snap[0].name,'湖畔公园');
});
test('全部记录校验：缺失 null 非文本整次失败，空字符串合法', () => {
  for (const key of ['name','city','category']) for (const value of [undefined,null,42,{},false]) {
    assert.throws(() => toCsv([row,{...row,[key]:value}]), TypeError);
  }
  assert.equal(toCsv([{name:'',city:'',category:''}]),'\uFEFFname,city,category\r\n,,\r\n');
});
