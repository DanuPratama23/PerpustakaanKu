import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import LoginAdmin from './pages/LoginAdmin';
import LoginSiswa from './pages/LoginSiswa';
import DashboardAdmin from './pages/admin/DashboardAdmin';
import DashboardSiswa from './pages/siswa/DashboardSiswa';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/"             element={<LoginAdmin />} />
          <Route path="/login-siswa"  element={<LoginSiswa />} />
          <Route
            path="/admin/*"
            element={
              <ProtectedRoute role="admin">
                <DashboardAdmin />
              </ProtectedRoute>
            }
          />
          <Route
            path="/siswa/*"
            element={
              <ProtectedRoute role="siswa">
                <DashboardSiswa />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
