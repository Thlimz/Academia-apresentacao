import { ReactNode } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Landing from './pages/Landing';
import Login from './pages/Login';
import AdminLayout from './components/admin/AdminLayout';
import Dashboard from './pages/admin/Dashboard';
import Leads from './pages/admin/Leads';
import Students from './pages/admin/Students';
import Attendance from './pages/admin/Attendance';
import Graduation from './pages/admin/Graduation';
import WeightCategory from './pages/admin/WeightCategory';
import Competitions from './pages/admin/Competitions';
import Financial from './pages/admin/Financial';
import Users from './pages/admin/Users';
import Loja from './pages/admin/Loja';
import { useAuth } from './lib/auth';

function RequireAuth({ children }: { children: ReactNode }) {
  const user = useAuth();
  const location = useLocation();
  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }
  return <>{children}</>;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route
        path="/admin"
        element={
          <RequireAuth>
            <AdminLayout />
          </RequireAuth>
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="leads" element={<Leads />} />
        <Route path="students" element={<Students />} />
        <Route path="attendance" element={<Attendance />} />
        <Route path="graduation" element={<Graduation />} />
        <Route path="weight" element={<WeightCategory />} />
        <Route path="competitions" element={<Competitions />} />
        <Route path="financial" element={<Financial />} />
        <Route path="users" element={<Users />} />
        <Route path="loja" element={<Loja />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
