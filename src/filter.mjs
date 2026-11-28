export function filterPlaces(places, { keyword = '' } = {}) {
  const query = keyword.trim().toLowerCase();
  return places.filter((place) => place.name.toLowerCase().includes(query));
}
