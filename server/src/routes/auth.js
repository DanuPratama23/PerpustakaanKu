const express   = require('express');
const jwt       = require('jsonwebtoken');
const pool      = require('../config/db');
const router    = express.Router();

// POST /api/auth/login-admin
router.post('/login-admin', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password)
    return res.status(400).json({ message: 'Username dan password wajib diisi' });

  try {
    const [rows] = await pool.query(
      'SELECT * FROM admin WHERE username = ?', [username]
    );
    if (rows.length === 0)
      return res.status(401).json({ message: 'Username atau password salah' });

    const admin = rows[0];
    if (admin.password !== password)
      return res.status(401).json({ message: 'Username atau password salah' });

    const token = jwt.sign(
      { id: admin.id, nama: admin.nama_lengkap, role: 'admin' },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN }
    );
    res.json({ token, nama: admin.nama_lengkap, role: 'admin' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// POST /api/auth/login-siswa
router.post('/login-siswa', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password)
    return res.status(400).json({ message: 'Username dan password wajib diisi' });

  try {
    const [rows] = await pool.query(
      'SELECT * FROM siswa WHERE username = ?', [username]
    );
    if (rows.length === 0)
      return res.status(401).json({ message: 'Username atau password salah' });

    const siswa = rows[0];
    if (siswa.password !== password)
      return res.status(401).json({ message: 'Username atau password salah' });

    if (siswa.status === 'Non-Aktif')
      return res.status(403).json({ message: 'Akun siswa tidak aktif' });

    const token = jwt.sign(
      { id: siswa.id, nama: siswa.nama_lengkap, idAnggota: siswa.id_anggota, role: 'siswa' },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN }
    );
    res.json({ token, nama: siswa.nama_lengkap, idAnggota: siswa.id_anggota, role: 'siswa' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;
