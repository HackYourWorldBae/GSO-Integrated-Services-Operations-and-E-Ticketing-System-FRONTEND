import { describe, it, expect } from 'vitest';
import { sanitizeCsvCell, buildCsvContent } from '../csvExport';

describe('csvExport utility', () => {
  it('escapes quotes and wraps values in double quotes', () => {
    expect(sanitizeCsvCell('Hello "World"')).toBe('"Hello ""World"""');
    expect(sanitizeCsvCell('Plain text')).toBe('"Plain text"');
    expect(sanitizeCsvCell(null)).toBe('""');
    expect(sanitizeCsvCell(undefined)).toBe('""');
  });

  it('neutralizes spreadsheet formula injection prefixes', () => {
    expect(sanitizeCsvCell('=SUM(A1:A5)')).toBe('"\'=SUM(A1:A5)"');
    expect(sanitizeCsvCell('+cmd|/C calc')).toBe('"\'+cmd|/C calc"');
    expect(sanitizeCsvCell('-1+1')).toBe('"\'-1+1"');
    expect(sanitizeCsvCell('@HYPERLINK("evil")')).toBe('"\'@HYPERLINK(""evil"")"');
    expect(sanitizeCsvCell('\t=1+1')).toBe('"\'\t=1+1"');
  });

  it('builds UTF-8 BOM CSV content preserving # characters and commas', () => {
    const csv = buildCsvContent(['ID', 'Details'], [['#123', 'Room A, Floor 2']]);
    expect(csv.startsWith('\uFEFF')).toBe(true);
    expect(csv).toContain('"ID","Details"\r\n"#123","Room A, Floor 2"');
  });
});
