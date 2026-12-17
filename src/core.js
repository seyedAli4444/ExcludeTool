import Papa from 'papaparse';

export const supported = ['.csv', '.xlsx', '.xls'];

export function parseCsvData(text) {
  const parsed = Papa.parse(text.replace(/^\uFEFF/, ''), { header: true, skipEmptyLines: 'greedy', dynamicTyping: false });
  const issue = parsed.errors.find(error => error.code !== 'UndetectableDelimiter');
  if (issue) throw new Error(issue.message);
  return { headers: parsed.meta.fields || [], rows: parsed.data };
}

export function normalize(value, trim = true, caseSensitive = true) {
  let result = value == null ? '' : String(value);
  if (trim) result = result.trim();
  return caseSensitive ? result : result.toLocaleLowerCase();
}

export function excludeRows(masterRows, column, childRows, options = {}) {
  const { trim = true, caseSensitive = true } = options;
  const excluded = new Set(childRows.flatMap(rows => rows.map(row => normalize(row[column], trim, caseSensitive))).filter(Boolean));
  return masterRows.filter(row => !excluded.has(normalize(row[column], trim, caseSensitive)));
}

export function commonRows(masterRows, column, childRows, options = {}) {
  const { trim = true, caseSensitive = true } = options;
  if (!childRows.length) return [];
  const sets = childRows.map(rows => new Set(rows.map(row => normalize(row[column], trim, caseSensitive)).filter(Boolean)));
  return masterRows.filter(row => {
    const key = normalize(row[column], trim, caseSensitive);
    return key !== '' && sets.every(set => set.has(key));
  });
}

export function delimit(text, delimiter = ',', prefix = '', suffix = '') {
  return text.split(/\r?\n/).map(value => value.trim()).filter(Boolean).map(value => `${prefix}${value}${suffix}`).join(delimiter);
}

export function undelimit(text, delimiter = ',', prefix = '', suffix = '') {
  if (!delimiter) throw new Error('جداکننده نمی‌تواند خالی باشد.');
  return text.split(delimiter).map(value => {
    let item = value.trim();
    if (prefix && item.startsWith(prefix)) item = item.slice(prefix.length);
    if (suffix && item.endsWith(suffix)) item = item.slice(0, -suffix.length);
    return item.trim();
  }).filter(Boolean).join('\n');
}
