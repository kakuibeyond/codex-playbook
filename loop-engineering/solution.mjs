// 练习修复参考；页面仍使用 src/csv.mjs。
const fields = ['name', 'city', 'category'];
export function toCsv(records) {
  const escape = (value) => {
    if (typeof value !== 'string') throw new TypeError('CSV fields must be strings');
    return /[,"\r\n]/.test(value) ? `"${value.replaceAll('"', '""')}"` : value;
  };
  const rows = records.map((row) => fields.map((field) => escape(row[field])).join(','));
  return '\uFEFF' + [fields.join(','), ...rows].join('\r\n') + '\r\n';
}
