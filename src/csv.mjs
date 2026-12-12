const fields = ['name', 'city', 'category'];

export function snapshotPlaces(records) {
  return records.map((record) => Object.fromEntries(fields.map((field) => {
    if (typeof record?.[field] !== 'string') throw new TypeError(`Invalid ${field}`);
    return [field, record[field]];
  })));
}

export function toCsv(records) {
  const rows = snapshotPlaces(records);
  const escape = (value) => /[,"\r\n]/.test(value) ? `"${value.replaceAll('"', '""')}"` : value;
  return '\uFEFF' + [fields.join(','), ...rows.map((row) => fields.map((field) => escape(row[field])).join(','))].join('\r\n') + '\r\n';
}
