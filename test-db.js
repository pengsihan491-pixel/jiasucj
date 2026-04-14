const mysql = require('mysql2');

const db = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: 'penthree',
  database: 'finance_course',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// 测试数据库连接
db.promise().query('SELECT 1')
  .then(([results]) => {
    console.log('数据库连接成功:', results);
  })
  .catch((error) => {
    console.error('数据库连接失败:', error);
  })
  .finally(() => {
    db.end();
  });
