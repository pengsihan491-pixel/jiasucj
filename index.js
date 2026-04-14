const http = require('http');
const fs = require('fs');
const path = require('path');

// 数据文件路径
const dataDir = path.join(process.cwd(), 'data');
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
  try {
    const content = fs.readFileSync(filePath);
    res.writeHead(200, { 'Content-Type': contentType });
    res.end(content, 'utf-8');
  } catch (error) {
    if (error.code === 'ENOENT') {
      res.writeHead(404, { 'Content-Type': 'text/html' });
      res.end('<h1>404 Not Found</h1>', 'utf-8');
    } else {
      res.writeHead(500, { 'Content-Type': 'text/html' });
      res.end('<h1>500 Internal Server Error</h1>', 'utf-8');
    }
  }
}

// 创建HTTP服务器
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
    const url = new URL(req.url, `http://localhost`);
    const phone = url.searchParams.get('phone');
    
    if (!phone) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: false, message: '请提供手机号' }));
      return;
    }
    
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
  } else if (req.url === '/health') {
    // 健康检查端点
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ status: 'ok', timestamp: new Date().toISOString() }));
    return;
  }
  
  // 处理静态文件请求
  let filePath;
  
  console.log('请求路径:', req.url);
  
  if (req.url === '/' || req.url === '/index.html') {
    filePath = path.join(process.cwd(), 'public', 'index.html');
  } else if (req.url.startsWith('/admin')) {
    filePath = path.join(process.cwd(), 'public', 'admin.html');
  } else if (req.url.startsWith('/query')) {
    filePath = path.join(process.cwd(), 'public', 'query.html');
  } else {
    filePath = path.join(process.cwd(), 'public', req.url);
  }
  
  console.log('文件路径:', filePath);
  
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

// 启动服务器
// 新浪云环境变量可能不同，需要适配
const port = process.env.PORT || process.env.HTTP_PORT || process.env.SERVER_PORT || 3006;
console.log(`正在启动服务器，监听端口 ${port}`);
console.log(`环境变量 PORT: ${process.env.PORT}`);
console.log(`环境变量 HTTP_PORT: ${process.env.HTTP_PORT}`);
console.log(`环境变量 SERVER_PORT: ${process.env.SERVER_PORT}`);
console.log(`当前工作目录: ${process.cwd()}`);

server.on('error', (error) => {
  console.error('服务器错误:', error);
  // 确保进程不会因为错误而退出
  if (error.code === 'EADDRINUSE') {
    console.error('端口已被占用，尝试使用其他端口...');
    server.listen(0, '0.0.0.0');
  }
});

server.on('listening', () => {
  const address = server.address();
  const actualPort = address.port;
  console.log(`服务器运行在 http://localhost:${actualPort}`);
  console.log(`服务器运行在 http://0.0.0.0:${actualPort}`);
  console.log(`健康检查端点: http://localhost:${actualPort}/health`);
  console.log(`管理端: http://localhost:${actualPort}/admin`);
  console.log(`查询端: http://localhost:${actualPort}/query`);
});

// 新浪云可能需要特定的监听地址
const host = process.env.HOST || process.env.HTTP_HOST || '0.0.0.0';
console.log(`服务器监听地址: ${host}`);

server.listen(port, host, () => {
  console.log(`服务器已启动，监听 ${host}:${port}`);
  console.log(`服务器启动成功，等待请求...`);
});

// 保持进程运行
process.on('SIGINT', () => {
  console.log('收到 SIGINT 信号，正在关闭服务器...');
  server.close(() => {
    console.log('服务器已关闭');
    process.exit(0);
  });
});

process.on('SIGTERM', () => {
  console.log('收到 SIGTERM 信号，正在关闭服务器...');
  server.close(() => {
    console.log('服务器已关闭');
    process.exit(0);
  });
});

// 防止进程因为未捕获的异常而退出
process.on('unhandledRejection', (reason, promise) => {
  console.error('未处理的拒绝:', reason);
});

process.on('uncaughtException', (error) => {
  console.error('未捕获的异常:', error);
  console.error('异常堆栈:', error.stack);
});

console.log('服务器启动脚本执行完毕');
console.log('等待服务器启动...');
