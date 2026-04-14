const http = require('http');
const fs = require('fs');
const path = require('path');

const port = 3006;

// 数据文件路径
const dataDir = path.join(__dirname, 'data');
const studentsFile = path.join(dataDir, 'students.json');

// 确保数据目录存在
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

// 从文件加载数据
function loadData() {
  try {
    if (fs.existsSync(studentsFile)) {
      const data = fs.readFileSync(studentsFile, 'utf8');
      return JSON.parse(data);
    }
  } catch (error) {
    console.error('加载数据失败:', error);
  }
  return [];
}

// 保存数据到文件
function saveData(data) {
  try {
    fs.writeFileSync(studentsFile, JSON.stringify(data, null, 2));
  } catch (error) {
    console.error('保存数据失败:', error);
  }
}

// 模拟数据
let students = loadData();

// 处理静态文件
function serveStaticFile(res, filePath, contentType) {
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
}

const server = http.createServer((req, res) => {
  console.log('接收到请求:', req.url);
  
  // 处理API请求
  if (req.url.startsWith('/api/students/import') && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => {
      body += chunk.toString();
    });
    req.on('end', () => {
      try {
        const { students: importedStudents } = JSON.parse(body);
        let importedCount = 0;
        for (const student of importedStudents) {
          const existingStudent = students.find(s => s.phone === student.phone);
          if (existingStudent) {
            existingStudent.name = student.name;
            existingStudent.remaining_sessions = student.sessions || 12;
            existingStudent.total_sessions = student.sessions || 12;
            existingStudent.updated_at = new Date().toISOString();
          } else {
            const newStudent = {
              id: students.length + 1,
              phone: student.phone,
              name: student.name,
              remaining_sessions: student.sessions || 12,
              total_sessions: student.sessions || 12,
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString()
            };
            students.push(newStudent);
          }
          importedCount++;
        }
        // 保存数据到文件
        saveData(students);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: true, message: `成功导入 ${importedCount} 名学员` }));
      } catch (error) {
        console.error('导入学员失败:', error);
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: false, message: '导入学员失败' }));
      }
    });
    return;
  } else if (req.url.startsWith('/api/query')) {
    // 解析查询参数
    const url = new URL(req.url, `http://localhost:${port}`);
    const phone = url.searchParams.get('phone');
    
    if (!phone) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: false, message: '请提供手机号' }));
      return;
    }
    
    // 从students数组中查询学员
    const student = students.find(s => s.phone === phone);
    
    if (!student) {
      res.writeHead(404, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: false, message: '未找到该学员' }));
      return;
    }
    
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      success: true,
      data: {
        student,
        attendance: [],
        status: student.remaining_sessions > 0 ? 'active' : 'expired'
      }
    }));
    return;
  } else if (req.url === '/api/students') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ success: true, data: students }));
    return;
  } else if (req.url === '/api/courses') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ success: true, data: [] }));
    return;
  }
  
  // 处理静态文件请求
  let filePath;
  
  // 简化静态文件路由
  if (req.url === '/' || req.url === '/index.html') {
    filePath = path.join(__dirname, 'public', 'index.html');
  } else if (req.url.startsWith('/admin')) {
    filePath = path.join(__dirname, 'public', 'admin.html');
  } else if (req.url.startsWith('/query')) {
    filePath = path.join(__dirname, 'public', 'query.html');
  } else {
    // 其他静态文件
    filePath = path.join(__dirname, 'public', req.url);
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
  serveStaticFile(res, filePath, contentType);
});

// 处理服务器错误
server.on('error', (error) => {
  console.error('服务器错误:', error);
});

// 启动服务器
server.listen(port, '0.0.0.0', () => {
  console.log(`服务器运行在 http://localhost:${port}`);
  console.log(`其他设备可以通过 http://${require('os').networkInterfaces().Ethernet?.[0]?.address || '127.0.0.1'}:${port} 访问`);
});

// 处理进程终止
process.on('SIGINT', () => {
  console.log('正在关闭服务器...');
  server.close(() => {
    console.log('服务器已关闭');
    process.exit(0);
  });
});
