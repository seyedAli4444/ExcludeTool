import Papa from 'papaparse';
import * as XLSX from 'xlsx';

export async function readSplitFile(file) {
  const extension = file.name.slice(file.name.lastIndexOf('.')).toLowerCase();
  if (!['.csv', '.xlsx', '.xls'].includes(extension)) throw new Error('فرمت فایل پشتیبانی نمی‌شود.');
  let data, sheetName = 'Sheet1', delimiter = ',';
  if (extension === '.csv') {
    const parsed = Papa.parse((await file.text()).replace(/^\uFEFF/, ''), { skipEmptyLines: false });
    const issue = parsed.errors.find(error => error.code !== 'UndetectableDelimiter');
    if (issue) throw new Error(issue.message);
    data = parsed.data;
    delimiter = parsed.meta.delimiter || ',';
    if (data.length > 1 && data.at(-1).length === 1 && data.at(-1)[0] === '') data.pop();
  } else {
    const workbook = XLSX.read(await file.arrayBuffer(), { type: 'array', cellDates: true });
    sheetName = workbook.SheetNames[0];
    if (!sheetName) throw new Error('در این فایل برگه‌ای پیدا نشد.');
    data = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName], { header: 1, raw: true, defval: '', blankrows: true });
  }
  if (data.length < 2) throw new Error('فایل باید علاوه بر عنوان ستون‌ها حداقل یک ردیف داده داشته باشد.');
  return { headers: data[0], rows: data.slice(1), sheetName, delimiter, extension, fileName: file.name };
}

export function splitRows(rows, mode, amount) {
  if (!Number.isSafeInteger(amount) || amount < 1) throw new Error('عدد واردشده باید یک عدد صحیح مثبت باشد.');
  if (!rows.length) throw new Error('فایل ردیفی برای تقسیم ندارد.');
  if (mode === 'parts' && amount > rows.length) throw new Error('تعداد قسمت‌ها نمی‌تواند بیشتر از تعداد ردیف‌ها باشد.');
  if (!['parts', 'rows'].includes(mode)) throw new Error('روش تقسیم نامعتبر است.');
  const size = mode === 'parts' ? Math.floor(rows.length / amount) : amount;
  const count = mode === 'parts' ? amount : Math.ceil(rows.length / amount);
  return Array.from({ length: count }, (_, i) => rows.slice(i * size, mode === 'parts' && i === count - 1 ? rows.length : (i + 1) * size));
}

export function createSplitFiles(sheet, mode, amount) {
  const base = sheet.fileName.slice(0, sheet.fileName.lastIndexOf('.'));
  return splitRows(sheet.rows, mode, amount).map((rows, i) => {
    const data = [sheet.headers, ...rows];
    let bytes;
    if (sheet.extension === '.csv') {
      bytes = new TextEncoder().encode('\uFEFF' + Papa.unparse(data, { delimiter: sheet.delimiter }));
    } else {
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet(data), sheet.sheetName);
      bytes = new Uint8Array(XLSX.write(workbook, { bookType: sheet.extension.slice(1), type: 'array', cellDates: true }));
    }
    return { name: `${base}-part${i + 1}${sheet.extension}`, bytes };
  });
}
