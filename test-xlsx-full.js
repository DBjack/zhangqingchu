const XLSX = require('xlsx');
const fs = require('fs');

const filePath = 'd:/app/小程序设计实现/docs/微信支付账单流水文件(20260318-20260618)_20260618221614.xlsx';

try {
  const buffer = fs.readFileSync(filePath);
  const workbook = XLSX.read(buffer, { type: 'buffer' });
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  const rows = XLSX.utils.sheet_to_json(sheet);
  
  console.log('Total rows:', rows.length);
  console.log('\n--- First 20 rows ---');
  for (let i = 0; i < Math.min(20, rows.length); i++) {
    const row = rows[i];
    const keys = Object.keys(row);
    console.log(`Row ${i + 1}: keys=${keys.join(', ')}`);
    console.log(`      values=${JSON.stringify(row)}`);
  }
  
  console.log('\n--- Searching for header row ---');
  const wechatHeaders = ['交易时间', '交易类型', '交易对方', '商品', '金额', '支付方式'];
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const rowKeys = Object.keys(row);
    const matched = wechatHeaders.filter(h => rowKeys.includes(h));
    if (matched.length > 0) {
      console.log(`Row ${i + 1} has ${matched.length} matching headers: ${matched.join(', ')}`);
      console.log(`      keys: ${rowKeys.join(', ')}`);
    }
  }
} catch (error) {
  console.error('Error:', error);
}
