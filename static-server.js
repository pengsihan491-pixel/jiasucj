const express = require('express');
const app = express();
const port = 3002;

// 提供静态文件
app.use(express.static('public'));

app.listen(port, () => {
  console.log(`静态文件服务器运行在 http://localhost:${port}`);
});