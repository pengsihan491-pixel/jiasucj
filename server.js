const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
const studentRoutes = require('./routes/students');
const courseRoutes = require('./routes/courses');
const queryRoutes = require('./routes/query');

const app = express();
const PORT = process.env.PORT || 3002;

app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

app.use(express.static(path.join(__dirname, 'public')));

app.use('/api/students', studentRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/query', queryRoutes);

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});

app.get('/query', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'query.html'));
});

app.listen(PORT, () => {
  console.log(`服务器运行在 http://localhost:${PORT}`);
}).on('error', (error) => {
  console.error('服务器启动失败:', error);
  process.exit(1);
});

// 全局错误处理
process.on('uncaughtException', (error) => {
  console.error('未捕获的异常:', error);
  console.error('错误堆栈:', error.stack);
  // 不立即退出，让服务器继续运行
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('未处理的Promise拒绝:', reason);
  if (reason instanceof Error) {
    console.error('错误堆栈:', reason.stack);
  }
  // 不立即退出，让服务器继续运行
});