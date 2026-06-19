const fs = require('fs');
const path = require('path');
const http = require('http');

const boundary = '----WebKitFormBoundary' + Math.random().toString(16);
const filePath = 'd:/app/小程序设计实现/docs/微信支付账单流水文件(20260318-20260618)_20260618221614.xlsx';

fs.readFile(filePath, (err, fileBuffer) => {
  if (err) {
    console.error('Error reading file:', err);
    return;
  }

  const fileName = path.basename(filePath);
  
  const body = Buffer.concat([
    Buffer.from(`--${boundary}\r\n`),
    Buffer.from(`Content-Disposition: form-data; name="file"; filename="${fileName}"\r\n`),
    Buffer.from('Content-Type: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet\r\n\r\n'),
    fileBuffer,
    Buffer.from(`\r\n--${boundary}\r\n`),
    Buffer.from('Content-Disposition: form-data; name="userId"\r\n\r\n1'),
    Buffer.from(`\r\n--${boundary}--\r\n`),
  ]);

  const options = {
    hostname: 'localhost',
    port: 3030,
    path: '/api/v1/imports/upload',
    method: 'POST',
    headers: {
      'Content-Type': `multipart/form-data; boundary=${boundary}`,
      'Content-Length': body.length,
    },
  };

  const req = http.request(options, (res) => {
    let data = '';
    res.on('data', (chunk) => {
      data += chunk;
    });
    res.on('end', () => {
      console.log('Response:', data);
    });
  });

  req.on('error', (e) => {
    console.error('Request error:', e);
  });

  req.write(body);
  req.end();
});
