import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { LocaleProvider } from '@/context/LocaleContext';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import Welcome from '@/pages/Welcome';
import Login from '@/pages/Login';
import Dashboard from '@/pages/Dashboard';
import AdminDashboard from '@/pages/admin/Dashboard';
import UsersPage from '@/pages/admin/Users';
import RolesPage from '@/pages/admin/Roles';
import PermissionsPage from '@/pages/admin/Permissions';
import ConfigPage from '@/pages/admin/Config';

function AdminHomeRedirect() {
  const { isAdmin, hasPermission } = useAuth();
  if (isAdmin || hasPermission('admin.access')) {
    return <Navigate to="/admin" replace />;
  }
  return <Navigate to="/dashboard" replace />;
}

export default function App() {
  return (
    <LocaleProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Welcome />} />
            <Route path="/login" element={<Login />} />

            <Route element={<ProtectedRoute />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/home" element={<AdminHomeRedirect />} />
            </Route>

            <Route element={<ProtectedRoute permission="admin.access" />}>
              <Route path="/admin" element={<AdminDashboard />} />
            </Route>
            <Route element={<ProtectedRoute permission="users.manage" />}>
              <Route path="/admin/users" element={<UsersPage />} />
            </Route>
            <Route element={<ProtectedRoute permission="roles.manage" />}>
              <Route path="/admin/roles" element={<RolesPage />} />
            </Route>
            <Route element={<ProtectedRoute permission="permissions.manage" />}>
              <Route path="/admin/permissions" element={<PermissionsPage />} />
            </Route>
            <Route element={<ProtectedRoute permission="config.manage" />}>
              <Route path="/admin/config" element={<ConfigPage />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </LocaleProvider>
  );
}
