// Agent-run page-state checks for the current feature branch.
// Exercises real DOM event handlers. Does not replace manual keyboard/visual checks.
(() => {
  const keyword = document.querySelector('#keyword');
  const city = document.querySelector('#city');
  const clear = document.querySelector('#clear');
  const report = [];
  function check(name, expected) {
    const actual = [...document.querySelectorAll('#places > li')].map((node) => node.dataset.id);
    if (JSON.stringify(actual) !== JSON.stringify(expected)) {
      throw new Error(`${name}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
    }
    if (document.querySelector('#empty').hidden !== (expected.length !== 0)) {
      throw new Error(`${name}: empty state mismatch`);
    }
    if (document.querySelector('#count').textContent !== `${expected.length} 个地点`) {
      throw new Error(`${name}: count mismatch`);
    }
    if (document.querySelector('#export').disabled !== (expected.length === 0)) {
      throw new Error(`${name}: export disabled state mismatch`);
    }
    if (document.querySelector('#export-status').textContent !== '') {
      throw new Error(`${name}: unexpected export error`);
    }
    report.push({ name, result: 'pass', ids: actual });
  }
  function set(element, value, event) {
    element.value = value;
    element.dispatchEvent(new Event(event, { bubbles: true }));
  }
  const all = ['hz-park', 'hz-book', 'nj-park', 'nj-cafe', 'sz-gallery', 'sz-tea'];
  if (keyword.value !== '' || city.value !== '') throw new Error('Initial controls must be empty');
  check('默认显示全部', all);
  set(city, '南京', 'change');
  check('南京筛选', ['nj-park', 'nj-cafe']);
  set(keyword, '公园', 'input');
  check('城市与关键词取交集', ['nj-park']);
  set(city, '苏州', 'change');
  check('无匹配清空旧列表', []);
  set(city, '', 'change');
  if (keyword.value !== '公园') throw new Error('Changing city erased keyword');
  check('全部城市保留关键词', ['hz-park', 'nj-park']);
  clear.click();
  if (keyword.value !== '' || city.value !== '') throw new Error('Clear did not reset controls');
  check('清除全部恢复默认', all);
  set(city, '杭州', 'change');
  set(keyword, '书店', 'input');
  check('再次组合筛选', ['hz-book']);
  clear.click();
  check('再次清除', all);
  return { passed: report.length, report };
})()
