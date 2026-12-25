/**
 * Neutralize spreadsheet formula injection and escape a value for RFC-4180 CSV output.
 * Prefixes values starting with =, +, -, @, tab, or CR with a single quote.
 *
 * @param {unknown} value
 * @returns {string}
 */
export function sanitizeCsvCell(value) {
  if (value === null || value === undefined) {
    return '""';
  }
  let str = String(value);
  if (/^[=+\-@\t\r]/.test(str)) {
    str = "'" + str;
  }
  const escaped = str.replace(/"/g, '""');
  return `"${escaped}"`;
}

/**
 * Build a UTF-8 BOM CSV string from headers and row arrays.
 *
 * @param {string[]} headers
 * @param {Array<Array<unknown>>} rows
 * @returns {string}
 */
export function buildCsvContent(headers, rows) {
  const headerLine = headers.map((h) => sanitizeCsvCell(h)).join(',');
  const bodyLines = rows.map((row) => row.map((cell) => sanitizeCsvCell(cell)).join(','));
  return '\uFEFF' + [headerLine, ...bodyLines].join('\r\n');
}

/**
 * Trigger a browser download of a CSV file using a Blob URL.
 * Safe against '#' truncation and large datasets (unlike encodeURI data URIs).
 *
 * @param {string} filename
 * @param {string[]} headers
 * @param {Array<Array<unknown>>} rows
 */
export function downloadCsvFile(filename, headers, rows) {
  const csv = buildCsvContent(headers, rows);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
