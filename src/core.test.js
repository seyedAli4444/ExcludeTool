import { describe, expect, it } from 'vitest';
import { commonRows, delimit, excludeRows, parseCsvData, undelimit } from './core';

describe('spreadsheet matching', () => {
  const master = [{ id: ' A ' }, { id: 'B' }, { id: 'C' }];
  it('excludes values found in any secondary file', () => {
    expect(excludeRows(master, 'id', [[{ id: 'A' }], [{ id: 'C' }]])).toEqual([{ id: 'B' }]);
  });
  it('keeps values present in every secondary file', () => {
    expect(commonRows(master, 'id', [[{ id: 'A' }, { id: 'B' }], [{ id: 'A' }, { id: 'C' }]])).toEqual([{ id: ' A ' }]);
  });
});

describe('CSV parsing', () => {
  it('accepts a single-column CSV when delimiter detection falls back to comma', () => {
    expect(parseCsvData('email\na@example.com\nb@example.com')).toEqual({
      headers: ['email'],
      rows: [{ email: 'a@example.com' }, { email: 'b@example.com' }]
    });
  });
});

describe('delimiter conversion', () => {
  it('adds separator and wrappers to each line', () => expect(delimit('alpha\nbeta', '&', "'", "'")).toBe("'alpha'&'beta'"));
  it('removes wrappers and splits into lines', () => expect(undelimit("'alpha'&'beta'", '&', "'", "'")).toBe('alpha\nbeta'));
});
