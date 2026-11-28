import { places } from './places.mjs';

export function mountPlaceList(filterPlaces) {
  const keyword = document.querySelector('#keyword');
  const city = document.querySelector('#city');
  const form = document.querySelector('#filters');
  const list = document.querySelector('#places');
  const empty = document.querySelector('#empty');
  const count = document.querySelector('#count');

  function render() {
    const results = filterPlaces(places, {
      keyword: keyword.value,
      city: city?.value ?? '',
    });
    const cards = results.map((place) => {
      const item = document.createElement('li');
      item.className = 'place-card';
      item.dataset.id = place.id;
      const category = document.createElement('span');
      category.className = 'category';
      category.textContent = place.category;
      const title = document.createElement('h2');
      title.textContent = place.name;
      const location = document.createElement('p');
      location.className = 'city';
      location.textContent = place.city;
      const description = document.createElement('p');
      description.className = 'description';
      description.textContent = place.description;
      item.append(category, title, location, description);
      return item;
    });
    list.replaceChildren(...cards);
    count.textContent = `${results.length} 个地点`;
    empty.hidden = results.length !== 0;
  }

  form.addEventListener('submit', (event) => event.preventDefault());
  keyword.addEventListener('input', render);
  city?.addEventListener('change', render);
  document.querySelector('#clear').addEventListener('click', () => {
    keyword.value = '';
    if (city) city.value = '';
    render();
    keyword.focus();
  });
  render();
}
