import { describe, expect, it } from 'vitest';
import Papa from 'papaparse';
import * as XLSX from 'xlsx';
import { createSplitFiles, readSplitFile, splitRows } from './split';

describe('splitting files', () => {
  const rows = Array.from({ length: 11 }, (_, i) => [i + 1, `value ${i + 1}`]);
  it('puts the remainder in the last of the requested parts', () => {
    const parts = splitRows(rows, 'parts', 5);
    expect(parts.map(part => part.length)).toEqual([2, 2, 2, 2, 3]);
    expect(parts.flat()).toEqual(rows);
  });
  it('calculates the number of parts from rows per file', () => {
    expect(splitRows(rows, 'rows', 2).map(part => part.length)).toEqual([2, 2, 2, 2, 2, 1]);
  });
  it('rejects invalid numbers and more parts than rows', () => {
    for (const value of [0, -1, 1.5, NaN, 12]) expect(() => splitRows(rows, 'parts', value)).toThrow();
  });
  it('preserves duplicate and empty column names and all CSV values', async () => {
    const text = 'name,name,,extra\n"a,b",x,,1\nsecond,y,z,2';
    const sheet = await readSplitFile({ name: 'data.csv', text: async () => text });
    const files = createSplitFiles(sheet, 'rows', 1);
    expect(files.map(f => f.name)).toEqual(['data-part1.csv', 'data-part2.csv']);
    expect(files.map(f => Papa.parse(new TextDecoder().decode(f.bytes)).data)).toEqual([
      [['name', 'name', '', 'extra'], ['a,b', 'x', '', '1']],
      [['name', 'name', '', 'extra'], ['second', 'y', 'z', '2']]
    ]);
  });
  it.each(['xlsx', 'xls'])('preserves column names and values in %s', async extension => {
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet([['same', 'same', '', 'آخر'], ...rows.map(r => [...r, '', 'داده'])]), 'Data');
    const bytes = XLSX.write(workbook, { bookType: extension, type: 'array' });
    const sheet = await readSplitFile({ name: `input.${extension}`, arrayBuffer: async () => bytes });
    const files = createSplitFiles(sheet, 'parts', 5);
    const result = files.flatMap(file => {
      const out = XLSX.read(file.bytes, { type: 'array' });
      const data = XLSX.utils.sheet_to_json(out.Sheets.Data, { header: 1, defval: '' });
      expect(data[0]).toEqual(['same', 'same', '', 'آخر']);
      return data.slice(1);
    });
    expect(result).toEqual(rows.map(r => [...r, '', 'داده']));
  });
});
