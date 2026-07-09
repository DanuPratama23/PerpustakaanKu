const express = require('express');
const pool    = require('../config/db');
const { authMiddleware, adminOnly } = require('../middleware/auth');
const router  = express.Router();

// GET /api/buku — semua buku (publik untuk siswa)
router.get('/', authMiddleware, async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM buku ORDER BY kode_buku');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/buku — tambah buku (admin only)
router.post('/', authMiddleware, adminOnly, async (req, res) => {
  const { kode_buku, judul, penulis, penerbit, tahun_terbit, isbn, kategori, stok_total } = req.body;
  try {
    await pool.query(
      'INSERT INTO buku (kode_buku,judul,penulis,penerbit,tahun_terbit,isbn,kategori,stok_total,stok_tersedia) VALUES (?,?,?,?,?,?,?,?,?)',
      [kode_buku, judul, penulis, penerbit, tahun_terbit, isbn, kategori, stok_total, stok_total]
    );
    res.status(201).json({ message: 'Buku berhasil ditambahkan' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/buku/:id — edit buku (admin only)
router.put('/:id', authMiddleware, adminOnly, async (req, res) => {
  const { judul, penulis, penerbit, tahun_terbit, isbn, kategori, stok_total, stok_tersedia } = req.body;
  try {
    await pool.query(
      'UPDATE buku SET judul=?,penulis=?,penerbit=?,tahun_terbit=?,isbn=?,kategori=?,stok_total=?,stok_tersedia=? WHERE id=?',
      [judul, penulis, penerbit, tahun_terbit, isbn, kategori, stok_total, stok_tersedia, req.params.id]
    );
    res.json({ message: 'Buku berhasil diperbarui' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/buku/:id — hapus buku (admin only)
router.delete('/:id', authMiddleware, adminOnly, async (req, res) => {
  try {
    await pool.query('DELETE FROM buku WHERE id=?', [req.params.id]);
    res.json({ message: 'Buku berhasil dihapus' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
