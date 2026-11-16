const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
//   host: 'localhost',
  host: '127.0.0.1',
  user: 'root',
  password: '', // Điền mật khẩu SQL của bạn
  database: 'ecommerce_db',
  waitForConnections: true,
  connectionLimit: 10
});

module.exports = pool;
