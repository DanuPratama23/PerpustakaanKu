import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

export default function LoginSiswa() {
  const { login }   = useAuth();
  const navigate    = useNavigate();
  const [form, setForm]         = useState({ username: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [error, setError]       = useState('');
  const [loading, setLoading]   = useState(false);

  useEffect(() => { document.title = 'Login Siswa — PerpustakaanKu'; }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (!form.username || !form.password) { setError('Username dan password wajib diisi'); return; }
    setLoading(true);
    try {
      const { data } = await api.post('/auth/login-siswa', form);
      login({ nama: data.nama, idAnggota: data.idAnggota, role: data.role }, data.token);
      navigate('/siswa');
    } catch (err) {
      setError(err.response?.data?.message || 'Username atau password salah');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-root">
      {/* Left panel — photo only */}
      <div className="auth-panel-left">
        <div className="auth-left-photo" />
      </div>

      {/* Right panel — form */}
      <div className="auth-panel-right">
        <div className="auth-form-wrap">
          <h2 className="form-title">Masuk sebagai Siswa</h2>
          <p className="form-subtitle">Gunakan username dan password akun siswa.</p>

          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-field">
              <label htmlFor="username">Username</label>
              <input
                id="username"
                type="text"
                placeholder="Masukkan username"
                autoComplete="username"
                value={form.username}
                onChange={e => setForm(f => ({ ...f, username: e.target.value }))}
              />
            </div>

            <div className="form-field">
              <label htmlFor="pass-siswa">Password</label>
              <div className="pass-wrap">
                <input
                  id="pass-siswa"
                  type={showPass ? 'text' : 'password'}
                  placeholder="Masukkan password"
                  autoComplete="current-password"
                  value={form.password}
                  onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                />
                <button type="button" className="pass-toggle" onClick={() => setShowPass(s => !s)}>
                  {showPass ? 'SEMBUNYIKAN' : 'TAMPILKAN'}
                </button>
              </div>
            </div>

            <button className="btn-submit" type="submit" disabled={loading}>
              {loading ? 'Memverifikasi...' : 'Masuk'}
            </button>
          </form>

          <div className="auth-alt" style={{ marginTop: 24 }}>
            Login sebagai admin?{' '}
            <Link to="/">Klik di sini</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
