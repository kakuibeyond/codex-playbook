import test from 'node:test';
import assert from 'node:assert/strict';
import { createExportController } from '../src/export-controller.mjs';
const row=(name='甲')=>({name,city:'杭州',category:'公园'});
test('点击快照与下次结果独立，完整 CSV 才交给下载', async () => {
  let data=[row()];let release;const files=[];
  const c=createExportController({getResults:()=>data,generate:async(snap)=>{await new Promise(r=>release=r);return snap[0].name;},download:t=>files.push(t)});
  const first=c.run();data[0].name='改变';data=[row('乙')];release();await first;
  assert.deepEqual(files,['甲']);const second=c.run();release();await second;assert.deepEqual(files,['甲','乙']);
});
test('正常路径保持同步下载，不等待人为延迟', () => {
  const files=[];const c=createExportController({getResults:()=>[row()],download:t=>files.push(t)});
  c.run();assert.deepEqual(files,['\uFEFFname,city,category\r\n甲,杭州,公园\r\n']);
});
test('零结果不生成，挂起期间十次请求不排队并同步通知 busy', { timeout: 1000 }, async () => {
  let data=[];let release;let calls=0;let downloads=0;const states=[];
  const c=createExportController({getResults:()=>data,generate:()=>{calls++;return new Promise(r=>release=r);},download:()=>downloads++,onChange:s=>states.push(s)});
  const empty=c.run();assert.equal(calls,0);await empty;
  data=[row()];const first=c.run();assert.equal(c.getState().busy,true);
  for(let i=0;i<10;i++) await c.run();assert.equal(calls,1);
  data=[];release('csv');await first;assert.equal(downloads,1);assert.equal(c.getState().busy,false);
  assert.deepEqual(states.map(s=>s.busy),[true,false]);
});
test('所有可检测失败恢复 busy，保留错误到下次有效导出，重试取新快照', async () => {
  for (const stage of ['read','invalid','generate','download']) {
    let fail=true;let data=[row()];const files=[];
    const c=createExportController({getResults:()=>{if(fail&&stage==='read')throw Error('read');return fail&&stage==='invalid'?[{...row(),city:null}]:data;},
      generate:r=>{if(fail&&stage==='generate')throw Error('generate');return r[0].name;},
      download:t=>{if(fail&&stage==='download')throw Error('download');files.push(t);}});
    await c.run();assert.equal(c.getState().busy,false);assert.equal(c.getState().error,'导出失败，请重试');assert.deepEqual(files,[]);
    fail=false;data=[];await c.run();assert.equal(c.getState().error,'导出失败，请重试');
    data=[row('新')];await c.run();assert.deepEqual(files,['新']);assert.deepEqual(c.getState(),{busy:false,error:''});
  }
});
test('异步连续失败后可重试，busy 重入不提前释放状态', async () => {
  let reject;let data=[row()];const files=[];
  const c=createExportController({getResults:()=>data,generate:()=>new Promise((_,r)=>reject=r),download:t=>files.push(t)});
  for(let i=0;i<2;i++) {
    const pending=c.run();await c.run();assert.equal(c.getState().busy,true);data=[];reject(Error('failed'));await pending;
    assert.deepEqual(c.getState(),{busy:false,error:'导出失败，请重试'});data=[row()];
  }
  assert.deepEqual(files,[]);
});
