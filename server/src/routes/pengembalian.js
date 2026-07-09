const express = require('express');
const pool    = require('../config/db');
const { authMiddleware, adminOnly } = require('../middleware/auth');
const router  = express.Router();

// GET /api/pengembalian — list pengembalian
router.get('/', authMiddleware, async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT kb.*, p.id_pinjam, p.batas_kembali,
             s.nama_lengkap AS nama_siswa,
             b.judul AS judul_buku
      FROM pengembalian kb
      JOIN peminjaman p ON kb.id_peminjaman = p.id
      JOIN siswa      s ON p.id_siswa = s.id
      JOIN buku       b ON p.id_buku  = b.id
      ORDER BY kb.tanggal_kembali DESC
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/pengembalian — proses pengembalian (admin)
router.post('/', authMiddleware, adminOnly, async (req, res) => {
  const { id_kembali, id_peminjaman, tanggal_kembali, kondisi_buku, keterangan } = req.body;

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [[pinjam]] = await conn.query('SELECT * FROM peminjaman WHERE id=?', [id_peminjaman]);
    if (!pinjam) {
      await conn.rollback();
      return res.status(404).json({ message: 'Data peminjaman tidak ditemukan' });
    }

    const batas   = new Date(pinjam.batas_kembali);
    const kembali = new Date(tanggal_kembali);
    const selisih = Math.max(0, Math.floor((kembali - batas) / (1000 * 60 * 60 * 24)));
    const denda   = selisih * 1000; // Rp 1.000/hari

    await conn.query(
      'INSERT INTO pengembalian (id_kembali,id_peminjaman,tanggal_kembali,kondisi_buku,denda,keterangan) VALUES (?,?,?,?,?,?)',
      [id_kembali, id_peminjaman, tanggal_kembali, kondisi_buku, denda, keterangan || null]
    );

    const statusBaru = kondisi_buku === 'Hilang' ? 'Hilang' : 'Dikembalikan';
    await conn.query('UPDATE peminjaman SET status=? WHERE id=?', [statusBaru, id_peminjaman]);

    if (kondisi_buku !== 'Hilang') {
      await conn.query('UPDATE buku SET stok_tersedia = stok_tersedia + 1 WHERE id=?', [pinjam.id_buku]);
    }

    await conn.commit();
    res.status(201).json({ message: 'Pengembalian berhasil dicatat', denda });
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ message: err.message });
  } finally {
    conn.release();
  }
});

module.exports = router;
