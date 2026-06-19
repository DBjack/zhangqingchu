const http = require('http');
const fs = require('fs');

const boundary = '----WebKitFormBoundary' + Math.random().toString(36).substr(2);
const filePath = 'd:/app/小程序设计实现/docs/微信支付账单流水文件(20260318-20260618)_20260618221614.xlsx';

fs.readFile(filePath, (err, fileBuffer) => {
  if (err) {
    console.error('读取文件失败:', err);
    return;
  }

  const modifiedBuffer = Buffer.alloc(fileBuffer.length + 1);
  fileBuffer.copy(modifiedBuffer);
  modifiedBuffer[fileBuffer.length] = 0;

  const fileName = `微信支付账单流水文件_测试副本_${Date.now()}.xlsx`;

  const body = Buffer.concat([
    Buffer.from(`--${boundary}\r\n`),
    Buffer.from(`Content-Disposition: form-data; name="file"; filename="${fileName}"\r\n`),
    Buffer.from('Content-Type: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet\r\n\r\n'),
    modifiedBuffer,
    Buffer.from(`\r\n--${boundary}--\r\n`),
  ]);

  const options = {
    hostname: '127.0.0.1',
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
      console.log(`Status: ${res.statusCode}`);
      try {
        const result = JSON.parse(data);
        console.log('Response:', JSON.stringify(result, null, 2));
      } catch {
        console.log('Response:', data);
      }
    });
  });

  req.on('error', (e) => {
    console.error('请求失败:', e);
  });

  req.write(body);
  req.end();
});