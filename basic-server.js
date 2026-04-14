const http = require('http');

const server = http.createServer((req, res) => {
  res.statusCode = 200;
  res.setHeader('Content-Type', 'text/plain');
  res.end('Hello World!\n');
});

const PORT = 3003;
server.listen(PORT, () => {
  console.log(`基本服务器运行在 http://localhost:${PORT}`);
});
