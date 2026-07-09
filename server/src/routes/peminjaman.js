const express = require('express');
const pool    = require('../config/db');
const { authMiddleware, adminOnly } = require('../middleware/auth');
const router  = express.Router();

// GET /api/peminjaman — list peminjaman
router.get('/', authMiddleware, async (req, res) => {
  try {
    let sql = `
      SELECT p.*, s.nama_lengkap AS nama_siswa, s.id_anggota,
             b.judul AS judul_buku, b.kode_buku
      FROM peminjaman p
      JOIN siswa s ON p.id_siswa = s.id
      JOIN buku  b ON p.id_buku  = b.id
    `;
    const params = [];
    if (req.user.role === 'siswa') {
      sql += ' WHERE p.id_siswa = ?';
      params.push(req.user.id);
    }
    sql += ' ORDER BY p.tanggal_pinjam DESC';
    const [rows] = await pool.query(sql, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/peminjaman/stats — statistik untuk dashboard admin
router.get('/stats', authMiddleware, adminOnly, async (req, res) => {
  try {
    const [[{ totalBuku }]]        = await pool.query('SELECT SUM(stok_tersedia) AS totalBuku FROM buku');
    const [[{ totalPinjam }]]      = await pool.query("SELECT COUNT(*) AS totalPinjam FROM peminjaman WHERE status='Dipinjam'");
    const [[{ totalKembali }]]     = await pool.query("SELECT COUNT(*) AS totalKembali FROM pengembalian");
    const [[{ totalDendaRusak }]]  = await pool.query("SELECT COUNT(*) AS totalDendaRusak FROM pengembalian WHERE kondisi_buku != 'Baik'");

    const [chartData] = await pool.query(`
      SELECT DATE_FORMAT(tanggal_pinjam,'%b %Y') AS bulan,
             COUNT(*) AS peminjaman
      FROM peminjaman
      WHERE tanggal_pinjam >= DATE_SUB(CURDATE(), INTERVAL 6 MONTH)
      GROUP BY DATE_FORMAT(tanggal_pinjam,'%Y-%m')
      ORDER BY tanggal_pinjam
    `);
    const [chartKembali] = await pool.query(`
      SELECT DATE_FORMAT(tanggal_kembali,'%b %Y') AS bulan,
             COUNT(*) AS pengembalian
      FROM pengembalian
      WHERE tanggal_kembali >= DATE_SUB(CURDATE(), INTERVAL 6 MONTH)
      GROUP BY DATE_FORMAT(tanggal_kembali,'%Y-%m')
      ORDER BY tanggal_kembali
    `);

    res.json({ totalBuku, totalPinjam, totalKembali, totalDendaRusak, chartData, chartKembali });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/peminjaman — catat peminjaman baru (admin)
router.post('/', authMiddleware, adminOnly, async (req, res) => {
  const { id_pinjam, id_siswa, id_buku, tanggal_pinjam, durasi_hari } = req.body;
  const batasKembali = new Date(tanggal_pinjam);
  batasKembali.setDate(batasKembali.getDate() + parseInt(durasi_hari));
  const batas = batasKembali.toISOString().split('T')[0];

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [[buku]] = await conn.query('SELECT stok_tersedia FROM buku WHERE id=? FOR UPDATE', [id_buku]);
    if (!buku || buku.stok_tersedia < 1) {
      await conn.rollback();
      return res.status(400).json({ message: 'Stok buku tidak tersedia' });
    }
    await conn.query(
      'INSERT INTO peminjaman (id_pinjam,id_siswa,id_buku,tanggal_pinjam,durasi_hari,batas_kembali,status) VALUES (?,?,?,?,?,?,?)',
      [id_pinjam, id_siswa, id_buku, tanggal_pinjam, durasi_hari, batas, 'Dipinjam']
    );
    await conn.query('UPDATE buku SET stok_tersedia = stok_tersedia - 1 WHERE id=?', [id_buku]);
    await conn.commit();
    res.status(201).json({ message: 'Peminjaman berhasil dicatat' });
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ message: err.message });
  } finally {
    conn.release();
  }
});

module.exports = router;
