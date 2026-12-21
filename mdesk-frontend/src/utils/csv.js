/** Downloads rows as a CSV file. columns: [[field, heading], ...] */
export function downloadCsv(filename, columns, rows) {
  const text = [columns.map(c => c[1]).join(','), ...rows.map(r => columns.map(c => JSON.stringify(r[c[0]] ?? '')).join(','))].join('\n');
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([text], { type: 'text/csv' }));
  link.download = filename;
  link.click();
}
