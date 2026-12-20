// 独立缺陷起点：内部双引号尚未加倍，不供页面调用。
const fields = ['name', 'city', 'category'];
export function toCsv(records) {
  const escape = (value) => {
    if (typeof value !== 'string') throw new TypeError('CSV fields must be strings');
    return /[,"\r\n]/.test(value) ? `"${value}"` : value;
  };
  const rows = records.map((row) => fields.map((field) => escape(row[field])).join(','));
  return '\uFEFF' + [fields.join(','), ...rows].join('\r\n') + '\r\n';
}
