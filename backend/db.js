// backend/db.js
const mysql = require('mysql2');

const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',     // default XAMPP
  password: '',     // kalau kamu pakai password MySQL, isi di sini
  database: 'wa_web'
});

db.connect((err) => {
  if (err) {
    console.error('DB error:', err);
  } else {
    console.log('Database connected');
  }
});

module.exports = db;
