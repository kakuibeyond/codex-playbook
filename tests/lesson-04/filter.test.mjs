import test from 'node:test';
import assert from 'node:assert/strict';
import { filterPlaces } from '../../exercises/place-list/filter.mjs';

// Independent fixtures: expected IDs express the contract, not the implementation.
const places = Object.freeze([
  Object.freeze({ id: 'a', name: '湖畔公园', city: '杭州' }),
  Object.freeze({ id: 'b', name: '街角书店', city: '杭州' }),
  Object.freeze({ id: 'c', name: '江边公园', city: '南京' }),
  Object.freeze({ id: 'd', name: 'North Cafe', city: '苏州' }),
]);
const ids = (result) => result.map((place) => place.id);

test('默认条件保留全部地点及顺序', () => {
  assert.deepEqual(ids(filterPlaces(places)), ['a', 'b', 'c', 'd']);
});
test('关键词按名称匹配', () => {
  assert.deepEqual(ids(filterPlaces(places, { keyword: '公园' })), ['a', 'c']);
});
test('关键词去掉首尾空白且忽略英文大小写', () => {
  assert.deepEqual(ids(filterPlaces(places, { keyword: ' CAFE ' })), ['d']);
});
test('无匹配与空数据均返回空列表', () => {
  assert.deepEqual(filterPlaces(places, { keyword: '不存在' }), []);
  assert.deepEqual(filterPlaces([], { keyword: '公园' }), []);
});
