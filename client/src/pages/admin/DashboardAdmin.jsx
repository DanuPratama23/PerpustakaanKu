import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';

/* ── Helpers ─────────────────────────────────── */
function initials(name = '') {
  return name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
}

function Badge({ status }) {
  const map = {
    Dipinjam:       'badge-amber',
    Dikembalikan:   'badge-green',
    Terlambat:      'badge-red',
    Hilang:         'badge-red',
    Aktif:          'badge-green',
    'Non-Aktif':    'badge-slate',
    Baik:           'badge-green',
    'Rusak Ringan': 'badge-amber',
    'Rusak Berat':  'badge-red',
    Tersedia:       'badge-green',
    Habis:          'badge-red',
  };
  return <span className={`badge ${map[status] || 'badge-slate'}`}>{status}</span>;
}

function Modal({ title, onClose, children, footer }) {
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-box" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{title}</h2>
          <button className="modal-close" onClick={onClose}>&#x2715;</button>
        </div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-footer">{footer}</div>}
      </div>
    </div>
  );
}

/* ── Topbar ──────────────────────────────────── */
function Topbar({ nama, pageName, onToggleSidebar }) {
  const { logout } = useAuth();
  const navigate   = useNavigate();
  const [open, setOpen] = useState(false);
  const ref = useRef();

  useEffect(() => {
    const h = e => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  return (
    <div className="topbar">
      <div className="topbar-left">
        <button className="sb-toggle" onClick={onToggleSidebar} title="Toggle sidebar">
          <span className="ham"><span/><span/><span/></span>
        </button>
        <span>Dashboard Admin &nbsp;/&nbsp; <strong>{pageName}</strong></span>
      </div>
      <div className="topbar-right">
        <span className="tb-name">{nama}</span>
        <div className="drop-wrap" ref={ref}>
          <div className="tb-avatar" onClick={() => setOpen(o => !o)}>
            {initials(nama)}
          </div>
          {open && (
            <div className="drop-menu">
              <button onClick={() => { logout(); navigate('/'); }} className="danger">
                Keluar
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ── Sidebar ─────────────────────────────────── */
const MENUS = [
  { id: 'home',         label: 'Dashboard',         section: null },
  { id: 'buku',         label: 'Koleksi Buku',       section: 'DATA' },
  { id: 'anggota',      label: 'Anggota',            section: null },
  { id: 'peminjaman',   label: 'Peminjaman',         section: 'TRANSAKSI' },
  { id: 'pengembalian', label: 'Pengembalian',       section: null },
  { id: 'laporan',      label: 'Laporan',            section: 'LAPORAN' },
];

function Sidebar({ active, onSelect, collapsed }) {
  return (
    <aside className={`sidebar${collapsed ? ' collapsed' : ''}`}>
      <div className="sb-brand">
        <span className="brand-name">PerpustakaanKu</span>
      </div>
      <nav className="sb-nav">
        {MENUS.map((m, i) => (
          <div key={m.id}>
            {m.section && (
              <div className="sb-section-label">{m.section}</div>
            )}
            <button
              className={`sb-item${active === m.id ? ' active' : ''}`}
              onClick={() => onSelect(m.id)}
            >
              <span className="sb-item-dot" />
              <span className="sb-label">{m.label}</span>
            </button>
          </div>
        ))}
      </nav>
    </aside>
  );
}

/* ══ PAGES ═══════════════════════════════════════ */

/* ── Home / Dashboard ────────────────────────── */
function PageHome({ onNav }) {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api.get('/peminjaman/stats').then(r => setStats(r.data)).catch(() => {});
  }, []);

  const chartData = (() => {
    if (!stats) return [];
    const map = {};
    (stats.chartData   || []).forEach(d => { map[d.bulan] = { bulan: d.bulan, Peminjaman: Number(d.peminjaman) }; });
    (stats.chartKembali|| []).forEach(d => { map[d.bulan] = { ...(map[d.bulan] || { bulan: d.bulan }), Pengembalian: Number(d.pengembalian) }; });
    return Object.values(map);
  })();

  const cards = [
    { label: 'Ketersediaan Buku',  value: stats?.totalBuku    ?? '—', desc: 'Total stok tersedia',     nav: 'buku',         cls: 'accent' },
    { label: 'Sedang Dipinjam',    value: stats?.totalPinjam  ?? '—', desc: 'Buku belum dikembalikan', nav: 'peminjaman',   cls: 'amber'  },
    { label: 'Total Dikembalikan', value: stats?.totalKembali ?? '—', desc: 'Sepanjang waktu',         nav: 'pengembalian', cls: 'green'  },
    { label: 'Kerusakan / Hilang', value: stats?.totalDendaRusak ?? '—', desc: 'Kasus tercatat',      nav: null,           cls: 'red'    },
  ];

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Dashboard</h1>
          <p>Selamat datang. Berikut ringkasan aktivitas perpustakaan.</p>
        </div>
      </div>

      <div className="stat-grid">
        {cards.map(c => (
          <div className={`stat-card ${c.cls}`} key={c.label} onClick={() => c.nav && onNav(c.nav)}>
            <div className="stat-label">{c.label}</div>
            <div className={`stat-value ${c.cls}`}>{c.value}</div>
            <div className="stat-desc">{c.desc}</div>
          </div>
        ))}
      </div>

      <div className="chart-card">
        <div className="card-heading">Statistik Bulanan</div>
        <div className="card-subheading">Peminjaman &amp; Pengembalian per bulan</div>
        {chartData.length === 0 ? (
          <p style={{ color: 'var(--ink-3)', fontSize: 13 }}>Belum ada data grafik.</p>
        ) : (
          <ResponsiveContainer width="100%" height={320}>
            <LineChart data={chartData} margin={{ top: 8, right: 32, left: 0, bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--line-2)" vertical={false} />
              <XAxis dataKey="bulan" tick={{ fontSize: 12, fill: 'var(--ink-3)' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: 'var(--ink-3)' }} axisLine={false} tickLine={false} allowDecimals={false} width={28} />
              <Tooltip
                contentStyle={{ fontSize: 13, borderRadius: 4, border: '1px solid var(--line)', background: 'var(--white)' }}
                labelStyle={{ fontWeight: 600, marginBottom: 4, color: 'var(--ink)' }}
              />
              <Legend wrapperStyle={{ fontSize: 12, paddingTop: 12 }} />
              <Line type="monotone" dataKey="Peminjaman"   stroke="var(--crimson)" strokeWidth={2.5} dot={{ r: 4, fill: 'var(--crimson)' }} activeDot={{ r: 6 }} />
              <Line type="monotone" dataKey="Pengembalian" stroke="var(--green)"   strokeWidth={2.5} dot={{ r: 4, fill: 'var(--green)'   }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>
    </>
  );
}

/* ── Buku ────────────────────────────────────── */
function PageBuku() {
  const [buku, setBuku]       = useState([]);
  const [query, setQuery]     = useState('');
  const [loading, setLoading] = useState(true);
  const [modal, setModal]     = useState(false);
  const [form, setForm]       = useState({});
  const [editId, setEditId]   = useState(null);

  const load = () => {
    setLoading(true);
    api.get('/buku').then(r => setBuku(r.data)).finally(() => setLoading(false));
  };
  useEffect(load, []);

  const filtered = buku.filter(b =>
    b.judul.toLowerCase().includes(query.toLowerCase()) ||
    b.penulis.toLowerCase().includes(query.toLowerCase()) ||
    b.kode_buku.toLowerCase().includes(query.toLowerCase())
  );

  function openAdd()   { setForm({ stok_total: 1, stok_tersedia: 1 }); setEditId(null); setModal(true); }
  function openEdit(b) { setForm(b); setEditId(b.id); setModal(true); }

  async function save(e) {
    e.preventDefault();
    try {
      if (editId) await api.put(`/buku/${editId}`, form);
      else        await api.post('/buku', form);
      setModal(false);
      load();
    } catch (err) { alert(err.response?.data?.message || 'Gagal menyimpan'); }
  }

  async function hapus(id) {
    if (!confirm('Hapus buku ini?')) return;
    try { await api.delete(`/buku/${id}`); load(); }
    catch (err) { alert(err.response?.data?.message || 'Gagal menghapus'); }
  }

  const fields = [
    { key: 'kode_buku',    label: 'Kode Buku',     type: 'text',   req: true  },
    { key: 'judul',        label: 'Judul',          type: 'text',   req: true  },
    { key: 'penulis',      label: 'Penulis',        type: 'text',   req: true  },
    { key: 'penerbit',     label: 'Penerbit',       type: 'text',   req: false },
    { key: 'tahun_terbit', label: 'Tahun Terbit',   type: 'number', req: false },
    { key: 'isbn',         label: 'ISBN',           type: 'text',   req: false },
    { key: 'kategori',     label: 'Kategori',       type: 'text',   req: true  },
    { key: 'stok_total',   label: 'Stok Total',     type: 'number', req: true  },
    { key: 'stok_tersedia',label: 'Stok Tersedia',  type: 'number', req: true  },
  ];

  return (
    <>
      <div className="page-header">
        <h1>Koleksi Buku</h1>
        <button className="btn btn-dark" onClick={openAdd}>Tambah Buku</button>
      </div>

      <div className="table-card">
        <div className="table-card-head">
          <h3>Daftar Buku ({filtered.length})</h3>
          <div className="table-card-toolbar">
            <input
              className="search-input"
              placeholder="Cari judul, penulis, atau kode..."
              value={query}
              onChange={e => setQuery(e.target.value)}
            />
          </div>
        </div>
        <div className="t-wrap">
          <table>
            <thead>
              <tr>
                <th>No</th><th>Kode</th><th>Judul</th><th>Penulis</th>
                <th>Kategori</th><th>Stok Total</th><th>Tersedia</th><th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr className="loading-row"><td colSpan={8}>Memuat data...</td></tr>
              ) : filtered.length === 0 ? (
                <tr className="empty-row"><td colSpan={8}>Tidak ada data buku.</td></tr>
              ) : filtered.map((b, i) => (
                <tr key={b.id}>
                  <td>{i + 1}</td>
                  <td><span className="tag-mono">{b.kode_buku}</span></td>
                  <td className="td-bold">{b.judul}</td>
                  <td>{b.penulis}</td>
                  <td>{b.kategori}</td>
                  <td>{b.stok_total}</td>
                  <td>
                    <Badge status={b.stok_tersedia > 0 ? 'Tersedia' : 'Habis'} />
                    <span style={{ marginLeft: 6, fontSize: 12, color: 'var(--ink-3)' }}>({b.stok_tersedia})</span>
                  </td>
                  <td>
                    <button className="btn btn-outline btn-sm" style={{ marginRight: 6 }} onClick={() => openEdit(b)}>Edit</button>
                    <button className="btn btn-danger btn-sm" onClick={() => hapus(b.id)}>Hapus</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {modal && (
        <Modal
          title={editId ? 'Edit Buku' : 'Tambah Buku Baru'}
          onClose={() => setModal(false)}
          footer={
            <>
              <button className="btn btn-outline" onClick={() => setModal(false)}>Batal</button>
              <button className="btn btn-dark" form="form-buku" type="submit">Simpan</button>
            </>
          }
        >
          <form id="form-buku" onSubmit={save}>
            {fields.map(f => (
              <div className="form-group" key={f.key}>
                <label>{f.label}</label>
                <input
                  type={f.type}
                  required={f.req}
                  value={form[f.key] ?? ''}
                  onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))}
                />
              </div>
            ))}
          </form>
        </Modal>
      )}
    </>
  );
}

/* ── Anggota ─────────────────────────────────── */
const EMPTY_SISWA = { id_anggota: '', nisn: '', username: '', nama_lengkap: '', kelas: '', email: '', password: '' };

function PageAnggota() {
  const [list, setList]       = useState([]);
  const [query, setQuery]     = useState('');
  const [loading, setLoading] = useState(true);
  const [modal, setModal]     = useState(false);
  const [form, setForm]       = useState(EMPTY_SISWA);
  const [saving, setSaving]   = useState(false);
  const [formErr, setFormErr] = useState('');

  const load = () => {
    setLoading(true);
    api.get('/siswa').then(r => setList(r.data)).finally(() => setLoading(false));
  };
  useEffect(load, []);

  const filtered = list.filter(s =>
    s.nama_lengkap.toLowerCase().includes(query.toLowerCase()) ||
    s.nisn.includes(query) ||
    s.id_anggota.toLowerCase().includes(query.toLowerCase())
  );

  async function toggleStatus(item) {
    const newStatus = item.status === 'Aktif' ? 'Non-Aktif' : 'Aktif';
    try { await api.put(`/siswa/${item.id}/status`, { status: newStatus }); load(); }
    catch (err) { alert(err.response?.data?.message || 'Gagal'); }
  }

  function openModal() { setForm(EMPTY_SISWA); setFormErr(''); setModal(true); }

  async function handleSave(e) {
    e.preventDefault();
    setFormErr('');
    setSaving(true);
    try {
      await api.post('/siswa', form);
      setModal(false);
      load();
    } catch (err) {
      setFormErr(err.response?.data?.message || 'Gagal menyimpan data');
    } finally {
      setSaving(false);
    }
  }

  const f = (key, label, type = 'text', req = true) => (
    <div className="form-field" key={key}>
      <label>{label}{req && ' *'}</label>
      <input
        type={type}
        value={form[key]}
        placeholder={`Masukkan ${label.toLowerCase()}`}
        onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
        required={req}
      />
    </div>
  );

  return (
    <>
      <div className="page-header">
        <h1>Data Anggota</h1>
        <button className="btn btn-dark" onClick={openModal}>Tambah Anggota</button>
      </div>

      <div className="table-card">
        <div className="table-card-head">
          <h3>Daftar Siswa ({filtered.length})</h3>
          <div className="table-card-toolbar">
            <input
              className="search-input"
              placeholder="Cari nama, NISN, atau ID anggota..."
              value={query}
              onChange={e => setQuery(e.target.value)}
            />
          </div>
        </div>
        <div className="t-wrap">
          <table>
            <thead>
              <tr>
                <th>No</th><th>ID Anggota</th><th>NISN</th><th>Nama Lengkap</th>
                <th>Kelas</th><th>Email</th><th>Status</th><th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr className="loading-row"><td colSpan={8}>Memuat data...</td></tr>
              ) : filtered.length === 0 ? (
                <tr className="empty-row"><td colSpan={8}>Tidak ada data anggota.</td></tr>
              ) : filtered.map((s, i) => (
                <tr key={s.id}>
                  <td>{i + 1}</td>
                  <td><span className="tag-mono">{s.id_anggota}</span></td>
                  <td>{s.nisn}</td>
                  <td className="td-bold">{s.nama_lengkap}</td>
                  <td>{s.kelas}</td>
                  <td>{s.email || '—'}</td>
                  <td><Badge status={s.status} /></td>
                  <td>
                    <button
                      className={`btn btn-sm ${s.status === 'Aktif' ? 'btn-danger' : 'btn-success'}`}
                      onClick={() => toggleStatus(s)}
                    >
                      {s.status === 'Aktif' ? 'Non-Aktifkan' : 'Aktifkan'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {modal && (
        <Modal
          title="Tambah Anggota Baru"
          onClose={() => setModal(false)}
          footer={
            <>
              <button className="btn btn-ghost" onClick={() => setModal(false)}>Batal</button>
              <button className="btn btn-dark" form="form-siswa" type="submit" disabled={saving}>
                {saving ? 'Menyimpan...' : 'Simpan'}
              </button>
            </>
          }
        >
          <form id="form-siswa" onSubmit={handleSave}>
            {formErr && <div className="alert alert-error" style={{ marginBottom: 16 }}>{formErr}</div>}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 20px' }}>
              {f('id_anggota',   'ID Anggota')}
              {f('nisn',         'NISN')}
              {f('username',     'Username')}
              {f('nama_lengkap', 'Nama Lengkap')}
              {f('kelas',        'Kelas')}
              {f('email',        'Email', 'email', false)}
            </div>
            {f('password', 'Password', 'password')}
          </form>
        </Modal>
      )}
    </>
  );
}

/* ── Peminjaman ──────────────────────────────── */
function PagePeminjaman() {
  const [list, setList]       = useState([]);
  const [buku, setBuku]       = useState([]);
  const [siswa, setSiswa]     = useState([]);
  const [query, setQuery]     = useState('');
  const [loading, setLoading] = useState(true);
  const [modal, setModal]     = useState(false);
  const [form, setForm]       = useState({ id_pinjam: '', id_siswa: '', id_buku: '', tanggal_pinjam: '', durasi_hari: 7 });

  const load = () => {
    setLoading(true);
    Promise.all([api.get('/peminjaman'), api.get('/buku'), api.get('/siswa')])
      .then(([p, b, s]) => { setList(p.data); setBuku(b.data); setSiswa(s.data); })
      .finally(() => setLoading(false));
  };
  useEffect(load, []);

  const filtered = list.filter(p =>
    p.nama_siswa?.toLowerCase().includes(query.toLowerCase()) ||
    p.judul_buku?.toLowerCase().includes(query.toLowerCase()) ||
    p.id_pinjam?.toLowerCase().includes(query.toLowerCase())
  );

  async function save(e) {
    e.preventDefault();
    try { await api.post('/peminjaman', form); setModal(false); load(); }
    catch (err) { alert(err.response?.data?.message || 'Gagal menyimpan'); }
  }

  return (
    <>
      <div className="page-header">
        <h1>Peminjaman Buku</h1>
        <button className="btn btn-dark" onClick={() => setModal(true)}>Catat Peminjaman</button>
      </div>

      <div className="table-card">
        <div className="table-card-head">
          <h3>Transaksi Peminjaman ({filtered.length})</h3>
          <div className="table-card-toolbar">
            <input
              className="search-input"
              placeholder="Cari nama, judul, atau ID pinjam..."
              value={query}
              onChange={e => setQuery(e.target.value)}
            />
          </div>
        </div>
        <div className="t-wrap">
          <table>
            <thead>
              <tr>
                <th>No</th><th>ID Pinjam</th><th>Anggota</th><th>Judul Buku</th>
                <th>Tgl Pinjam</th><th>Batas Kembali</th><th>Durasi</th><th>Status</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr className="loading-row"><td colSpan={8}>Memuat data...</td></tr>
              ) : filtered.length === 0 ? (
                <tr className="empty-row"><td colSpan={8}>Tidak ada data peminjaman.</td></tr>
              ) : filtered.map((p, i) => (
                <tr key={p.id}>
                  <td>{i + 1}</td>
                  <td><span className="tag-mono">{p.id_pinjam}</span></td>
                  <td>
                    <span className="td-bold">{p.nama_siswa}</span>
                    <br />
                    <span style={{ fontSize: 11, color: 'var(--ink-3)' }}>{p.id_anggota}</span>
                  </td>
                  <td>{p.judul_buku}</td>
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
        <Modal
          title="Catat Peminjaman Baru"
          onClose={() => setModal(false)}
          footer={
            <>
              <button className="btn btn-outline" onClick={() => setModal(false)}>Batal</button>
              <button className="btn btn-dark" form="form-pinjam" type="submit">Simpan</button>
            </>
          }
        >
          <form id="form-pinjam" onSubmit={save}>
            <div className="form-group">
              <label>ID Pinjam</label>
              <input type="text" placeholder="cth: PJ-115" required value={form.id_pinjam}
                onChange={e => setForm(f => ({ ...f, id_pinjam: e.target.value }))} />
            </div>
            <div className="form-group">
              <label>Anggota Siswa</label>
              <select required value={form.id_siswa} onChange={e => setForm(f => ({ ...f, id_siswa: e.target.value }))}>
                <option value="">Pilih siswa...</option>
                {siswa.filter(s => s.status === 'Aktif').map(s => (
                  <option key={s.id} value={s.id}>{s.id_anggota} — {s.nama_lengkap}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Buku</label>
              <select required value={form.id_buku} onChange={e => setForm(f => ({ ...f, id_buku: e.target.value }))}>
                <option value="">Pilih buku...</option>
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
        </Modal>
      )}
    </>
  );
}

/* ── Pengembalian ────────────────────────────── */
function PagePengembalian() {
  const [list, setList]         = useState([]);
  const [pinjaman, setPinjaman] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [modal, setModal]       = useState(false);
  const [form, setForm]         = useState({ id_kembali: '', id_peminjaman: '', tanggal_kembali: '', kondisi_buku: 'Baik', keterangan: '' });

  const load = () => {
    setLoading(true);
    Promise.all([api.get('/pengembalian'), api.get('/peminjaman')])
      .then(([k, p]) => { setList(k.data); setPinjaman(p.data.filter(x => x.status === 'Dipinjam')); })
      .finally(() => setLoading(false));
  };
  useEffect(load, []);

  async function save(e) {
    e.preventDefault();
    try { await api.post('/pengembalian', form); setModal(false); load(); }
    catch (err) { alert(err.response?.data?.message || 'Gagal menyimpan'); }
  }

  return (
    <>
      <div className="page-header">
        <h1>Pengembalian Buku</h1>
        <button className="btn btn-dark" onClick={() => setModal(true)}>Catat Pengembalian</button>
      </div>

      <div className="table-card">
        <div className="table-card-head">
          <h3>Log Pengembalian ({list.length})</h3>
        </div>
        <div className="t-wrap">
          <table>
            <thead>
              <tr>
                <th>No</th><th>ID Kembali</th><th>ID Pinjam</th><th>Anggota</th>
                <th>Judul Buku</th><th>Tgl Kembali</th><th>Kondisi</th><th>Denda</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr className="loading-row"><td colSpan={8}>Memuat data...</td></tr>
              ) : list.length === 0 ? (
                <tr className="empty-row"><td colSpan={8}>Belum ada data pengembalian.</td></tr>
              ) : list.map((k, i) => (
                <tr key={k.id}>
                  <td>{i + 1}</td>
                  <td><span className="tag-mono">{k.id_kembali}</span></td>
                  <td><span className="tag-mono">{k.id_pinjam}</span></td>
                  <td className="td-bold">{k.nama_siswa}</td>
                  <td>{k.judul_buku}</td>
                  <td>{k.tanggal_kembali?.slice(0, 10)}</td>
                  <td><Badge status={k.kondisi_buku} /></td>
                  <td className={k.denda > 0 ? 'late-text' : ''}>
                    {k.denda > 0 ? `Rp ${Number(k.denda).toLocaleString('id-ID')}` : 'Rp 0'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {modal && (
        <Modal
          title="Catat Pengembalian"
          onClose={() => setModal(false)}
          footer={
            <>
              <button className="btn btn-outline" onClick={() => setModal(false)}>Batal</button>
              <button className="btn btn-success" form="form-kembali" type="submit">Simpan</button>
            </>
          }
        >
          <form id="form-kembali" onSubmit={save}>
            <div className="form-group">
              <label>ID Kembali</label>
              <input type="text" placeholder="cth: KB-210" required value={form.id_kembali}
                onChange={e => setForm(f => ({ ...f, id_kembali: e.target.value }))} />
            </div>
            <div className="form-group">
              <label>Data Peminjaman</label>
              <select required value={form.id_peminjaman} onChange={e => setForm(f => ({ ...f, id_peminjaman: e.target.value }))}>
                <option value="">Pilih peminjaman aktif...</option>
                {pinjaman.map(p => (
                  <option key={p.id} value={p.id}>{p.id_pinjam} — {p.nama_siswa} ({p.judul_buku})</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Tanggal Kembali</label>
              <input type="date" required value={form.tanggal_kembali}
                onChange={e => setForm(f => ({ ...f, tanggal_kembali: e.target.value }))} />
            </div>
            <div className="form-group">
              <label>Kondisi Buku</label>
              <select value={form.kondisi_buku} onChange={e => setForm(f => ({ ...f, kondisi_buku: e.target.value }))}>
                {['Baik', 'Rusak Ringan', 'Rusak Berat', 'Hilang'].map(k => <option key={k}>{k}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Keterangan</label>
              <textarea value={form.keterangan} placeholder="Opsional..."
                onChange={e => setForm(f => ({ ...f, keterangan: e.target.value }))} />
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}

/* ── Laporan ─────────────────────────────────── */
function PageLaporan() {
  const [pinjam, setPinjam]   = useState([]);
  const [kembali, setKembali] = useState([]);

  useEffect(() => {
    api.get('/peminjaman').then(r => setPinjam(r.data));
    api.get('/pengembalian').then(r => setKembali(r.data));
  }, []);

  const terlambat  = kembali.filter(k => Number(k.denda) > 0);
  const totalDenda = kembali.reduce((s, k) => s + Number(k.denda || 0), 0);

  return (
    <>
      <div className="page-header"><h1>Laporan</h1></div>

      {/* Summary strip */}
      <div className="stat-grid" style={{ marginBottom: 28 }}>
        <div className="stat-card">
          <div className="stat-label">Total Transaksi</div>
          <div className="stat-value accent">{pinjam.length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Sedang Dipinjam</div>
          <div className="stat-value amber">{pinjam.filter(p => p.status === 'Dipinjam').length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Sudah Dikembalikan</div>
          <div className="stat-value green">{pinjam.filter(p => p.status === 'Dikembalikan').length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Total Denda Terkumpul</div>
          <div className="stat-value red" style={{ fontSize: 20 }}>
            Rp {totalDenda.toLocaleString('id-ID')}
          </div>
        </div>
      </div>

      {/* Peminjaman table */}
      <div className="table-card" style={{ marginBottom: 24 }}>
        <div className="table-card-head"><h3>Rekap Peminjaman</h3></div>
        <div className="t-wrap">
          <table>
            <thead><tr><th>Total</th><th>Dipinjam</th><th>Dikembalikan</th><th>Terlambat</th><th>Hilang</th></tr></thead>
            <tbody>
              <tr>
                <td className="td-bold">{pinjam.length}</td>
                <td>{pinjam.filter(p => p.status === 'Dipinjam').length}</td>
                <td>{pinjam.filter(p => p.status === 'Dikembalikan').length}</td>
                <td>{pinjam.filter(p => p.status === 'Terlambat').length}</td>
                <td>{pinjam.filter(p => p.status === 'Hilang').length}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Pengembalian table */}
      <div className="table-card">
        <div className="table-card-head"><h3>Rekap Pengembalian</h3></div>
        <div className="t-wrap">
          <table>
            <thead><tr><th>Total Kembali</th><th>Tepat Waktu</th><th>Terlambat</th><th>Total Denda</th></tr></thead>
            <tbody>
              <tr>
                <td className="td-bold">{kembali.length}</td>
                <td>{kembali.length - terlambat.length}</td>
                <td>{terlambat.length}</td>
                <td className={totalDenda > 0 ? 'late-text' : ''}>
                  Rp {totalDenda.toLocaleString('id-ID')}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

/* ══ ROOT ════════════════════════════════════════ */
const PAGE_NAMES = {
  home: 'Dashboard', buku: 'Koleksi Buku', anggota: 'Data Anggota',
  peminjaman: 'Peminjaman', pengembalian: 'Pengembalian', laporan: 'Laporan',
};

export default function DashboardAdmin() {
  const { user }                      = useAuth();
  const [page, setPage]               = useState('home');
  const [collapsed, setCollapsed]     = useState(false);

  useEffect(() => {
    document.title = `${PAGE_NAMES[page]} — PerpustakaanKu`;
  }, [page]);

  const pageMap = {
    home:         <PageHome onNav={setPage} />,
    buku:         <PageBuku />,
    anggota:      <PageAnggota />,
    peminjaman:   <PagePeminjaman />,
    pengembalian: <PagePengembalian />,
    laporan:      <PageLaporan />,
  };

  return (
    <div className="admin-root">
      <Sidebar
        active={page}
        onSelect={setPage}
        collapsed={collapsed}
      />
      <div className={`admin-main${collapsed ? ' collapsed' : ''}`}>
        <Topbar
          nama={user?.nama || 'Admin'}
          pageName={PAGE_NAMES[page]}
          onToggleSidebar={() => setCollapsed(c => !c)}
        />
        <div className="page-body">
          {pageMap[page] || <PageHome onNav={setPage} />}
        </div>
      </div>
    </div>
  );
}
