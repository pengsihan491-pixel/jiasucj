const { Pool } = require('pg');

// 创建PostgreSQL连接池
const pool = new Pool({
  host: 'localhost',
  user: 'postgres',
  password: 'penthree',
  database: 'finance_course',
  port: 5432,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000
});

// 转换为Promise接口
const db = {
  promise: () => pool
};

module.exports = db;