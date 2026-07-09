import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';

/* ── Helpers ─────────────────────────────────── */
function initials(name = '') {
  return name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
}

function Badge({ status }) {
  const map = {
    Dipinjam: 'badge-amber', Dikembalikan: 'badge-green',
    Terlambat: 'badge-red',  Hilang: 'badge-red',
    Tersedia: 'badge-green', Habis: 'badge-red',
  };
  return <span className={`badge ${map[status] || 'badge-slate'}`}>{status}</span>;
}

/* ── Top Navigation ──────────────────────────── */
const NAVS = [
  { id: 'dashboard',    label: 'Beranda' },
  { id: 'ketersediaan', label: 'Katalog Buku' },
  { id: 'peminjaman',   label: 'Peminjaman' },
  { id: 'pengembalian', label: 'Pengembalian' },
  { id: 'laporan',      label: 'Laporan' },
];

function TopNav({ page, setPage }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const ref = useRef();

  useEffect(() => {
    const h = e => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  return (
    <header className="top-nav">
      <div className="top-nav-brand" onClick={() => setPage('dashboard')}>
        PerpustakaanKu
      </div>
      <nav className="top-nav-links">
        {NAVS.map(n => (
          <button
            key={n.id}
            className={page === n.id ? 'active' : ''}
            onClick={() => setPage(n.id)}
          >
            {n.label}
          </button>
        ))}
      </nav>
      <div className="top-nav-right">
        <span style={{ fontSize: 13, color: 'var(--ink-3)' }}>{user?.idAnggota}</span>
        <div className="drop-wrap" ref={ref}>
          <div className="tb-avatar" onClick={() => setOpen(o => !o)}>
            {initials(user?.nama || 'S')}
          </div>
          {open && (
            <div className="drop-menu">
              <div style={{ padding: '10px 16px 6px', fontSize: 12, color: 'var(--ink-3)', fontWeight: 600 }}>
                {user?.nama}
              </div>
              <div className="drop-divider" />
              <button className="danger" onClick={() => { logout(); navigate('/login-siswa'); }}>
                Keluar
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

/* ── Beranda ─────────────────────────────────── */
function PageDashboard({ setPage }) {
  const { user } = useAuth();
  const [stats, setStats] = useState({ total: 0, kembali: 0, aktif: 0 });

  useEffect(() => {
    api.get('/peminjaman').then(r => {
      const data = r.data;
      setStats({
        total:   data.length,
        kembali: data.filter(p => p.status === 'Dikembalikan').length,
        aktif:   data.filter(p => p.status === 'Dipinjam').length,
      });
    }).catch(() => {});
  }, []);

  return (
    <>
      <div className="hero-strip">
        <div className="hero-strip-photo" />
        <div className="hero-strip-content">
          <div className="eyebrow">PerpustakaanKu — Portal Siswa</div>
          <h1>Selamat Datang,<br />{user?.nama || 'Siswa'}</h1>
          <p>Temukan, pinjam, dan kembalikan buku favorit kamu dengan mudah.</p>
        </div>
      </div>

      {/* Quick stats */}
      <div className="stat-grid" style={{ marginBottom: 36 }}>
        <div className="stat-card" onClick={() => setPage('peminjaman')}>
          <div className="stat-label">Total Dipinjam</div>
          <div className="stat-value accent">{stats.total}</div>
        </div>
        <div className="stat-card" onClick={() => setPage('pengembalian')}>
          <div className="stat-label">Sedang Dipinjam</div>
          <div className="stat-value amber">{stats.aktif}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Sudah Dikembalikan</div>
          <div className="stat-value green">{stats.kembali}</div>
        </div>
      </div>

      {/* Benefits */}
      <p className="section-heading">Manfaat Membaca Buku</p>
      <div className="benefit-grid">
        {[
          ['https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400', 'Menambah wawasan'],
          ['https://images.unsplash.com/photo-1516627145497-ae6968895b74?w=400', 'Melatih fokus'],
          ['https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=400', 'Menambah kosakata'],
          ['https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=400', 'Mengurangi stres'],
          ['https://images.unsplash.com/photo-1517842645767-c639042777db?w=400', 'Berpikir kritis'],
        ].map(([src, label]) => (
          <div className="benefit-card" key={label}>
            <img src={src} alt={label} loading="lazy" />
            <div className="bc-label">{label}</div>
          </div>
        ))}
      </div>

      {/* Process steps */}
      <p className="section-heading">Alur Peminjaman Buku</p>
      <div className="step-grid">
        {[
          ['01', 'Cek Katalog',  'Cari buku yang tersedia di halaman Katalog Buku.'],
          ['02', 'Ambil Buku',   'Ambil buku dari rak perpustakaan.'],
          ['03', 'Ajukan',       'Ajukan peminjaman ke petugas atau melalui portal ini.'],
          ['04', 'Kembalikan',   'Kembalikan buku sebelum batas waktu untuk menghindari denda.'],
        ].map(([num, title, desc]) => (
          <div className="step-card" key={num}>
            <div className="step-num">{num}</div>
            <h4>{title}</h4>
            <p>{desc}</p>
          </div>
        ))}
      </div>
    </>
  );
}

/* ── Katalog / Ketersediaan ──────────────────── */
function PageKetersediaan() {
  const [buku, setBuku]       = useState([]);
  const [query, setQuery]     = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/buku').then(r => setBuku(r.data)).finally(() => setLoading(false));
  }, []);

  const filtered = buku.filter(b =>
    b.judul.toLowerCase().includes(query.toLowerCase()) ||
    b.penulis.toLowerCase().includes(query.toLowerCase()) ||
    (b.isbn || '').includes(query) ||
    b.kategori.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <>
      <div className="page-header" style={{ marginBottom: 20 }}>
        <h1>Katalog Buku</h1>
      </div>

      <div className="table-card">
        <div className="table-card-head">
          <h3>Koleksi Perpustakaan ({filtered.length})</h3>
          <div className="table-card-toolbar">
            <input
              className="search-input"
              placeholder="Cari judul, penulis, ISBN, atau kategori..."
              value={query}
              onChange={e => setQuery(e.target.value)}
            />
          </div>
        </div>
        <div className="t-wrap">
          <table>
            <thead>
              <tr>
                <th>Kode</th><th>Judul</th><th>Penulis</th><th>Kategori</th><th>Ketersediaan</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr className="loading-row"><td colSpan={5}>Memuat katalog...</td></tr>
              ) : filtered.length === 0 ? (
                <tr className="empty-row"><td colSpan={5}>Buku tidak ditemukan.</td></tr>
              ) : filtered.map(b => (
                <tr key={b.id}>
                  <td><span className="tag-mono">{b.kode_buku}</span></td>
                  <td className="td-bold">{b.judul}</td>
                  <td>{b.penulis}</td>
                  <td>{b.kategori}</td>
                  <td><Badge status={b.stok_tersedia > 0 ? 'Tersedia' : 'Habis'} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

/* ── Peminjaman Siswa ────────────────────────── */
function PagePeminjaman() {
  const { user }              = useAuth();
  const [list, setList]       = useState([]);
  const [buku, setBuku]       = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal]     = useState(false);
  const [form, setForm]       = useState({ id_pinjam: '', id_buku: '', tanggal_pinjam: '', durasi_hari: 7 });
  const [alert, setAlert]     = useState(null); // { type: 'success'|'error', msg }

  const load = () => {
    setLoading(true);
    Promise.all([api.get('/peminjaman'), api.get('/buku')])
      .then(([p, b]) => { setList(p.data); setBuku(b.data); })
      .finally(() => setLoading(false));
  };
  useEffect(load, []);

  async function ajukan(e) {
    e.preventDefault();
    setAlert(null);
    try {
      await api.post('/peminjaman', { ...form, id_siswa: user.id });
      setAlert({ type: 'success', msg: 'Peminjaman berhasil diajukan.' });
      setModal(false);
      load();
    } catch (err) {
      setAlert({ type: 'error', msg: err.response?.data?.message || 'Gagal mengajukan peminjaman.' });
    }
  }

  return (
    <>
      <div className="page-header" style={{ marginBottom: 20 }}>
        <h1>Peminjaman Saya</h1>
        <button className="btn btn-dark" onClick={() => setModal(true)}>Ajukan Pinjam</button>
      </div>

      {alert && (
        <div className={`alert alert-${alert.type}`} style={{ marginBottom: 16 }}>
          {alert.msg}
        </div>
      )}

      <div className="table-card">
        <div className="table-card-head">
          <h3>Riwayat Peminjaman ({list.length})</h3>
        </div>
        <div className="t-wrap">
          <table>
            <thead>
              <tr>
                <th>ID Pinjam</th><th>Judul Buku</th><th>Tgl Pinjam</th><th>Batas Kembali</th><th>Durasi</th><th>Status</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr className="loading-row"><td colSpan={6}>Memuat data...</td></tr>
              ) : list.length === 0 ? (
                <tr className="empty-row"><td colSpan={6}>Belum ada riwayat peminjaman.</td></tr>
              ) : list.map(p => (
                <tr key={p.id}>
                  <td><span className="tag-mono">{p.id_pinjam}</span></td>
                  <td className="td-bold">{p.judul_buku}</td>
                  <td>{p.tanggal_pinjam?.slice(0, 10)}</td>
                  <td>{p.batas_kembali?.slice(0, 10)}</td>
                  <td>{p.durasi_hari} hari</td>
                  <td><Badge status={p.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {modal && (
        <div className="modal-backdrop" onClick={() => setModal(false)}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Formulir Peminjaman</h2>
              <button className="modal-close" onClick={() => setModal(false)}>&#x2715;</button>
            </div>
            <div className="modal-body">
              <form id="form-ajukan" onSubmit={ajukan}>
                <div className="form-group">
                  <label>ID Pinjam</label>
                  <input type="text" placeholder="cth: PJ-120" required value={form.id_pinjam}
                    onChange={e => setForm(f => ({ ...f, id_pinjam: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label>Pilih Buku</label>
                  <select required value={form.id_buku} onChange={e => setForm(f => ({ ...f, id_buku: e.target.value }))}>
                    <option value="">Pilih buku yang tersedia...</option>
                    {buku.filter(b => b.stok_tersedia > 0).map(b => (
                      <option key={b.id} value={b.id}>{b.kode_buku} — {b.judul}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Tanggal Pinjam</label>
                  <input type="date" required value={form.tanggal_pinjam}
                    onChange={e => setForm(f => ({ ...f, tanggal_pinjam: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label>Durasi Peminjaman</label>
                  <select value={form.durasi_hari} onChange={e => setForm(f => ({ ...f, durasi_hari: e.target.value }))}>
                    <option value={3}>3 Hari</option>
                    <option value={7}>7 Hari</option>
                    <option value={14}>14 Hari</option>
                  </select>
                </div>
              </form>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setModal(false)}>Batal</button>
              <button className="btn btn-dark" form="form-ajukan" type="submit">Ajukan</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

/* ── Pengembalian Siswa ──────────────────────── */
function PagePengembalian() {
  const [list, setList]       = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/peminjaman')
      .then(r => setList(r.data.filter(p => p.status === 'Dipinjam')))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <div className="page-header" style={{ marginBottom: 20 }}>
        <h1>Pengembalian Buku</h1>
      </div>

      <div className="table-card">
        <div className="table-card-head">
          <h3>Buku yang Sedang Dipinjam ({list.length})</h3>
        </div>
        <div className="t-wrap">
          <table>
            <thead>
              <tr>
                <th>Judul Buku</th><th>Tanggal Pinjam</th><th>Batas Pengembalian</th><th>Status</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr className="loading-row"><td colSpan={4}>Memuat data...</td></tr>
              ) : list.length === 0 ? (
                <tr className="empty-row"><td colSpan={4}>Tidak ada buku yang sedang dipinjam.</td></tr>
              ) : list.map(p => {
                const isLate = new Date() > new Date(p.batas_kembali);
                return (
                  <tr key={p.id}>
                    <td className="td-bold">{p.judul_buku}</td>
                    <td>{p.tanggal_pinjam?.slice(0, 10)}</td>
                    <td className={isLate ? 'late-text' : ''}>
                      {p.batas_kembali?.slice(0, 10)}
                      {isLate && <span style={{ marginLeft: 8, fontSize: 11 }}>TERLAMBAT</span>}
                    </td>
                    <td><Badge status={p.status} /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <p className="info-note">
        Untuk mencatat pengembalian, hubungi petugas perpustakaan. Denda keterlambatan Rp 1.000 per hari.
      </p>
    </>
  );
}

/* ── Laporan Siswa ───────────────────────────── */
function PageLaporan() {
  const [pinjam, setPinjam]   = useState([]);
  const [kembali, setKembali] = useState([]);

  useEffect(() => {
    api.get('/peminjaman').then(r => setPinjam(r.data));
    api.get('/pengembalian').then(r => setKembali(r.data));
  }, []);

  const totalDenda = kembali.reduce((s, k) => s + Number(k.denda || 0), 0);

  return (
    <>
      <div className="page-header" style={{ marginBottom: 20 }}>
        <h1>Laporan Aktivitas</h1>
      </div>

      <div className="rstat-row">
        <div className="rstat-card">
          <div className="rv">{pinjam.length}</div>
          <div className="rl">Total Dipinjam</div>
        </div>
        <div className="rstat-card">
          <div className="rv">{pinjam.filter(p => p.status === 'Dikembalikan').length}</div>
          <div className="rl">Sudah Dikembalikan</div>
        </div>
        <div className="rstat-card">
          <div className="rv">{pinjam.filter(p => p.status === 'Dipinjam').length}</div>
          <div className="rl">Sedang Dibaca</div>
        </div>
        <div className="rstat-card">
          <div className="rv" style={{ color: totalDenda > 0 ? 'var(--red)' : 'var(--ink)', fontSize: 22 }}>
            Rp {totalDenda.toLocaleString('id-ID')}
          </div>
          <div className="rl">Total Denda</div>
        </div>
      </div>

      <div className="table-card">
        <div className="table-card-head"><h3>Riwayat Lengkap</h3></div>
        <div className="t-wrap">
          <table>
            <thead>
              <tr><th>ID Pinjam</th><th>Judul Buku</th><th>Tgl Pinjam</th><th>Batas Kembali</th><th>Status</th></tr>
            </thead>
            <tbody>
              {pinjam.length === 0 ? (
                <tr className="empty-row"><td colSpan={5}>Belum ada data riwayat.</td></tr>
              ) : pinjam.map(p => (
                <tr key={p.id}>
                  <td><span className="tag-mono">{p.id_pinjam}</span></td>
                  <td className="td-bold">{p.judul_buku}</td>
                  <td>{p.tanggal_pinjam?.slice(0, 10)}</td>
                  <td>{p.batas_kembali?.slice(0, 10)}</td>
                  <td><Badge status={p.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

/* ── Footer ──────────────────────────────────── */
function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-top">
        <div>
          <h4>PerpustakaanKu</h4>
          <p>Sistem informasi perpustakaan sekolah yang memudahkan pengelolaan koleksi buku dan layanan peminjaman secara digital.</p>
        </div>
        <div>
          <h4>Alamat</h4>
          <p>Jl. Contoh Alamat No. 123<br />Jakarta, Indonesia</p>
        </div>
        <div>
          <h4>Kontak</h4>
          <ul>
            <li>Telepon: (021) 123-4567</li>
            <li>Email: perpustakaan@sekolah.sch.id</li>
            <li>Jam Operasional: Sen–Jum, 07.00–15.00</li>
          </ul>
        </div>
      </div>
      <div className="footer-bottom">
        &copy; 2026 PerpustakaanKu
      </div>
    </footer>
  );
}

/* ══ ROOT ════════════════════════════════════════ */
const SISWA_PAGE_NAMES = {
  dashboard: 'Beranda', ketersediaan: 'Katalog Buku',
  peminjaman: 'Peminjaman', pengembalian: 'Pengembalian', laporan: 'Laporan',
};

export default function DashboardSiswa() {
  const [page, setPage] = useState('dashboard');

  useEffect(() => {
    document.title = `${SISWA_PAGE_NAMES[page]} — PerpustakaanKu`;
  }, [page]);

  const pageMap = {
    dashboard:    <PageDashboard setPage={setPage} />,
    ketersediaan: <PageKetersediaan />,
    peminjaman:   <PagePeminjaman />,
    pengembalian: <PagePengembalian />,
    laporan:      <PageLaporan />,
  };

  return (
    <div className="siswa-root">
      <TopNav page={page} setPage={setPage} />
      <main className="siswa-body">
        {pageMap[page] || <PageDashboard setPage={setPage} />}
      </main>
      <SiteFooter />
    </div>
  );
}
