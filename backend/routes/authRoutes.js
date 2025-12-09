// backend/routes/authRoutes.js
const express = require('express');
const router = express.Router();
const db = require('../db');
const bcrypt = require('bcryptjs');

// REGISTER
router.post('/register', (req, res) => {
  const { phone, email, password } = req.body;

  const hashed = bcrypt.hashSync(password, 10);

  db.query(
    'INSERT INTO users (phone, email, password) VALUES (?, ?, ?)',
    [phone, email, hashed],
    (err) => {
      if (err) {
        console.log(err);
        return res.status(500).json({ message: 'Error register' });
      }
      res.json({ message: 'Register sukses' });
    }
  );
});

// LOGIN STEP 1: cek password & buat OTP
router.post('/login', (req, res) => {
  const { phone, password } = req.body;

  db.query('SELECT * FROM users WHERE phone = ?', [phone], (err, results) => {
    if (err) return res.status(500).json({ message: 'DB error' });
    if (results.length === 0) return res.status(400).json({ message: 'User tidak ditemukan' });

    const user = results[0];

    const valid = bcrypt.compareSync(password, user.password);
    if (!valid) return res.status(401).json({ message: 'Password salah' });

    // generate OTP 6 digit
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    // simpan OTP ke DB
    db.query('UPDATE users SET otp = ? WHERE id = ?', [otp, user.id], (err2) => {
      if (err2) return res.status(500).json({ message: 'Gagal set OTP' });

      console.log('OTP untuk', phone, ':', otp); // SEMENTARA: tampil di console backend

      res.json({ message: 'OTP telah dibuat, cek console server', phone });
    });
  });
});

// LOGIN STEP 2: verifikasi OTP
router.post('/verify-otp', (req, res) => {
  const { phone, otp } = req.body;

  db.query('SELECT * FROM users WHERE phone = ? AND otp = ?', [phone, otp], (err, results) => {
    if (err) return res.status(500).json({ message: 'DB error' });
    if (results.length === 0) return res.status(400).json({ message: 'OTP salah' });

    // set verified & hapus otp
    db.query(
      'UPDATE users SET is_verified = 1, otp = NULL WHERE phone = ?',
      [phone],
      (err2) => {
        if (err2) return res.status(500).json({ message: 'Gagal update verified' });

        res.json({ message: 'Login sukses', phone });
      }
    );
  });
});

module.exports = router;
