const express = require('express');
const pool    = require('../config/db');
const { authMiddleware, adminOnly } = require('../middleware/auth');
const router  = express.Router();

// GET /api/siswa — daftar anggota (admin only)
router.get('/', authMiddleware, adminOnly, async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, id_anggota, nisn, username, nama_lengkap, kelas, email, status, created_at FROM siswa ORDER BY id_anggota'
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/siswa — tambah anggota baru (admin only)
router.post('/', authMiddleware, adminOnly, async (req, res) => {
  const { id_anggota, nisn, username, nama_lengkap, kelas, email, password } = req.body;
  if (!id_anggota || !nisn || !username || !nama_lengkap || !kelas || !password)
    return res.status(400).json({ message: 'Semua field wajib diisi' });
  try {
    await pool.query(
      'INSERT INTO siswa (id_anggota, nisn, username, nama_lengkap, kelas, email, password) VALUES (?,?,?,?,?,?,?)',
      [id_anggota, nisn, username, nama_lengkap, kelas, email || null, password]
    );
    res.status(201).json({ message: 'Anggota berhasil ditambahkan' });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY')
      return res.status(409).json({ message: 'ID Anggota, NISN, atau username sudah digunakan' });
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/siswa/:id/status — ubah status aktif/nonaktif (admin only)
router.put('/:id/status', authMiddleware, adminOnly, async (req, res) => {
  const { status } = req.body;
  try {
    await pool.query('UPDATE siswa SET status=? WHERE id=?', [status, req.params.id]);
    res.json({ message: 'Status berhasil diperbarui' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
