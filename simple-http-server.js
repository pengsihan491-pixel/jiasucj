const http = require('http');
const fs = require('fs');
const path = require('path');

const port = 3002;

// 模拟数据
const mockData = {
  students: [],
  courses: [],
  attendance: []
};

const server = http.createServer((req, res) => {
  console.log('接收到请求:', req.url);
  
  // 处理API请求
  if (req.url.startsWith('/api/')) {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    
    if (req.url === '/api/students') {
      res.end(JSON.stringify({ success: true, data: mockData.students }));
    } else if (req.url === '/api/courses') {
      res.end(JSON.stringify({ success: true, data: mockData.courses }));
    } else if (req.url.startsWith('/api/students/import') && req.method === 'POST') {
      let body = '';
      req.on('data', chunk => {
        body += chunk.toString();
      });
      req.on('end', () => {
        const { students } = JSON.parse(body);
        let importedCount = 0;
        for (const student of students) {
          const existingStudent = mockData.students.find(s => s.phone === student.phone);
          if (existingStudent) {
            existingStudent.name = student.name;
            existingStudent.remaining_sessions = student.sessions || 12;
            existingStudent.total_sessions = student.sessions || 12;
            existingStudent.updated_at = new Date().toISOString();
          } else {
            const newStudent = {
              id: mockData.students.length + 1,
              phone: student.phone,
              name: student.name,
              remaining_sessions: student.sessions || 12,
              total_sessions: student.sessions || 12,
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString()
            };
            mockData.students.push(newStudent);
          }
          importedCount++;
        }
        res.end(JSON.stringify({ success: true, message: `成功导入 ${importedCount} 名学员` }));
      });
    } else {
      res.end(JSON.stringify({ success: true, data: [] }));
    }
    return;
  }
  
  // 处理静态文件请求
  let filePath = '.' + req.url;
  if (filePath === './') {
    filePath = './public/index.html';
  } else if (filePath === './admin') {
    filePath = './public/admin.html';
  } else if (filePath === './query') {
    filePath = './public/query.html';
  } else {
    filePath = './public' + req.url;
  }
  
  const extname = String(path.extname(filePath)).toLowerCase();
  const mimeTypes = {
    '.html': 'text/html',
    '.js': 'text/javascript',
    '.css': 'text/css',
    '.json': 'application/json',
    '.png': 'image/png',
    '.jpg': 'image/jpg',
    '.gif': 'image/gif',
    '.svg': 'image/svg+xml',
    '.wav': 'audio/wav',
    '.mp4': 'video/mp4',
    '.woff': 'application/font-woff',
    '.ttf': 'application/font-ttf',
    '.eot': 'application/vnd.ms-fontobject',
    '.otf': 'application/font-otf',
    '.wasm': 'application/wasm'
  };
  
  const contentType = mimeTypes[extname] || 'application/octet-stream';
  
  fs.readFile(filePath, (error, content) => {
    if (error) {
      if (error.code === 'ENOENT') {
        res.writeHead(404, { 'Content-Type': 'text/html' });
        res.end('<h1>404 Not Found</h1>', 'utf-8');
      } else {
        res.writeHead(500, { 'Content-Type': 'text/html' });
        res.end('<h1>500 Internal Server Error</h1>', 'utf-8');
      }
    } else {
      res.writeHead(200, { 'Content-Type': contentType });
      res.end(content, 'utf-8');
    }
  });
});

server.listen(port, () => {
  console.log(`服务器运行在 http://localhost:${port}`);
});