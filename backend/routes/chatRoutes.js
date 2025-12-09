// backend/routes/chatRoutes.js
const express = require('express');
const router = express.Router();
const db = require('../db');
const multer = require('multer');
const path = require('path');

// config multer: simpan file ke folder uploads/
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '..', 'uploads'));
  },
  filename: (req, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, unique + path.extname(file.originalname));
  }
});
const upload = multer({ storage });

// =============================
// 1. HISTORY ANTAR 2 ORANG
// =============================
router.get('/history', (req, res) => {
  const { me, friend } = req.query;

  db.query(
    `SELECT * FROM messages 
     WHERE (sender_phone = ? AND receiver_phone = ?)
        OR (sender_phone = ? AND receiver_phone = ?)
     ORDER BY created_at ASC`,
    [me, friend, friend, me],
    (err, results) => {
      if (err) return res.status(500).json({ message: 'DB error' });
      res.json(results);
    }
  );
});

// =============================
// 2. DAFTAR SEMUA KONTAK CHAT
// =============================
router.get('/history-all', (req, res) => {
  const me = req.query.me;

  db.query(
    `
    SELECT 
      IF(sender_phone = ?, receiver_phone, sender_phone) AS friend
    FROM messages
    WHERE sender_phone = ? OR receiver_phone = ?
    GROUP BY friend
    ORDER BY MAX(created_at) DESC
    `,
    [me, me, me],
    (err, results) => {
      if (err) return res.status(500).json({ error: err });
      res.json(results);
    }
  );
});

// =============================
// 3. UPLOAD FILE
// =============================
router.post('/upload', upload.single('file'), (req, res) => {
  const fileUrl = '/uploads/' + req.file.filename;
  res.json({ fileUrl });
});

// =============================
// 4. SIMPAN PESAN
// =============================
router.post('/save', (req, res) => {
  const { sender, receiver, type, content, file_url } = req.body;

  db.query(
    'INSERT INTO messages (sender_phone, receiver_phone, type, content, file_url) VALUES (?, ?, ?, ?, ?)',
    [sender, receiver, type || 'text', content || '', file_url || null],
    (err) => {
      if (err) return res.status(500).json({ message: 'DB error' });
      res.json({ message: 'Pesan tersimpan' });
    }
  );
});

module.exports = router;