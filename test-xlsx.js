const XLSX = require('xlsx');
const fs = require('fs');

const filePath = 'd:/app/小程序设计实现/docs/微信支付账单流水文件(20260318-20260618)_20260618221614.xlsx';

try {
  const buffer = fs.readFileSync(filePath);
  console.log('File size:', buffer.length, 'bytes');
  
  const workbook = XLSX.read(buffer, { type: 'buffer' });
  console.log('Sheet names:', workbook.SheetNames);
  
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  const rows = XLSX.utils.sheet_to_json(sheet);
  
  console.log('Total rows:', rows.length);
  if (rows.length > 0) {
    console.log('First 5 rows:');
    for (let i = 0; i < Math.min(5, rows.length); i++) {
      console.log(`Row ${i + 1}:`, JSON.stringify(rows[i]));
    }
  } else {
    console.log('No rows found!');
    const range = XLSX.utils.decode_range(sheet['!ref'] || 'A1:A1');
    console.log('Sheet range:', sheet['!ref']);
    for (let row = range.s.r; row <= range.e.r; row++) {
      const rowData = [];
      for (let col = range.s.c; col <= range.e.c; col++) {
        const cell = sheet[XLSX.utils.encode_cell({ r: row, c: col })];
        rowData.push(cell ? cell.v : '');
      }
      console.log(`Row ${row + 1}:`, rowData.join(' | '));
    }
  }
} catch (error) {
  console.error('Error:', error);
}
