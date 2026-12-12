import test from 'node:test';
import assert from 'node:assert/strict';
import { downloadCsv } from '../src/download.mjs';
function browser() {
  const events=[]; const deferred=[];
  const link={click(){events.push('click');},remove(){events.push('remove');}};
  return {events,deferred,link, deps:{Blob,document:{createElement(){return link;},body:{append(){events.push('append');}}},URL:{createObjectURL(blob){events.push(blob);return 'blob:test';},revokeObjectURL(url){events.push(url);}},defer(fn){deferred.push(fn);}}};
}
test('下载固定文件名 MIME 并延迟清理 URL', async () => {
  const b=browser(); downloadCsv('\uFEFFname,city,category\r\n', b.deps);
  assert.equal(b.link.download,'places.csv');assert.equal(b.link.href,'blob:test');
  assert.equal(b.events[0].type,'text/csv;charset=utf-8');
  assert.deepEqual([...new Uint8Array(await b.events[0].arrayBuffer())].slice(0,3),[239,187,191]);
  assert.deepEqual(b.events.slice(1),['append','click','remove']);
  assert.equal(b.deferred.length,1);b.deferred[0]();assert.equal(b.events.at(-1),'blob:test');
});
test('下载各阶段异常不遗留资源，清理不覆盖原始错误', () => {
  for(const stage of ['blob','url','element','append','click','remove','defer']) {
    const b=browser();const error=Error(stage);
    if(stage==='blob')b.deps.Blob=class{constructor(){throw error;}};
    if(stage==='url')b.deps.URL.createObjectURL=()=>{throw error;};
    if(stage==='element')b.deps.document.createElement=()=>{throw error;};
    if(stage==='append')b.deps.document.body.append=()=>{throw error;};
    if(stage==='click'){b.link.click=()=>{throw error;};b.link.remove=()=>{throw Error('cleanup');};}
    if(stage==='remove')b.link.remove=()=>{throw error;};
    if(stage==='defer')b.deps.defer=()=>{throw error;};
    assert.throws(()=>downloadCsv('csv',b.deps),e=>e===error);
    if(!['blob','url'].includes(stage))assert.equal(b.events.at(-1),'blob:test',stage);
  }
});
