import test from 'node:test';
import assert from 'node:assert/strict';

import { filterPlaces } from '../../exercises/place-list/filter.mjs';

test('南京 + 公园只返回南京的公园', () => {
  const places = [
    { id: 'hz-park', name: '湖畔公园', city: '杭州' },
    { id: 'nj-park', name: '江边公园', city: '南京' },
    { id: 'nj-book', name: '街角书店', city: '南京' },
  ];
  assert.deepEqual(
    filterPlaces(places, { city: '南京', keyword: '公园' }).map((place) => place.id),
    ['nj-park'],
  );
});
