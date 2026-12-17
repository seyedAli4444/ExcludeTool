import { describe, expect, it } from 'vitest';
import { commonRows, delimit, excludeRows, undelimit } from './core';

describe('spreadsheet matching', () => {
  const master = [{ id: ' A ' }, { id: 'B' }, { id: 'C' }];
  it('excludes values found in any secondary file', () => {
    expect(excludeRows(master, 'id', [[{ id: 'A' }], [{ id: 'C' }]])).toEqual([{ id: 'B' }]);
  });
  it('keeps values present in every secondary file', () => {
    expect(commonRows(master, 'id', [[{ id: 'A' }, { id: 'B' }], [{ id: 'A' }, { id: 'C' }]])).toEqual([{ id: ' A ' }]);
  });
});

describe('delimiter conversion', () => {
  it('adds separator and wrappers to each line', () => expect(delimit('alpha\nbeta', '&', "'", "'")).toBe("'alpha'&'beta'"));
  it('removes wrappers and splits into lines', () => expect(undelimit("'alpha'&'beta'", '&', "'", "'")).toBe('alpha\nbeta'));
});
