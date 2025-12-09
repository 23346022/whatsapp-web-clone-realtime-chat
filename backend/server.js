// backend/server.js
const express = require('express');
const app = express();
const http = require('http').createServer(app);
const cors = require('cors');
const path = require('path');
const io = require('socket.io')(http, {
  cors: { origin: "*" }
});

const db = require('./db'); // koneksi DB
const authRoutes = require('./routes/authRoutes');
const chatRoutes = require('./routes/chatRoutes');

app.use(cors());
app.use(express.json());

// folder static untuk file upload
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// routing REST API
app.use('/auth', authRoutes);
app.use('/chat', chatRoutes);

// ===== SOCKET.IO BAGIAN REALTIME =====
const onlineUsers = {}; // phone -> socket.id

io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  // client akan kirim nomor HP setelah login
  socket.on('registerPhone', (phone) => {
    onlineUsers[phone] = socket.id;
    console.log('Registered phone:', phone);
  });

  // kirim pesan realtime
  socket.on('sendMessage', (msg) => {
    // msg: { sender, receiver, type, content, file_url }
    const targetSocket = onlineUsers[msg.receiver];
    if (targetSocket) {
      io.to(targetSocket).emit('newMessage', msg);
    }
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
    // (optional) bisa kita hapus dari onlineUsers kalau mau lebih rapi
  });
});

const PORT = 3000;
http.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});