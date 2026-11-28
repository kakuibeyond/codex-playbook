export function filterPlaces(places, { keyword = '', city = '' } = {}) {
  const query = keyword.trim().toLowerCase();
  return places.filter((place) =>
    (!city || place.city === city) && place.name.toLowerCase().includes(query),
  );
}
