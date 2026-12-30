import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Layout from './layouts/Layout';
import AuthPage from './pages/AuthPage';
import Dashboard from './pages/Dashboard';
import ComplaintsPage from './pages/ComplaintsPage';
import ComplaintDetail from './pages/ComplaintDetail';
import ComplaintForm from './pages/ComplaintForm';
import StudentsPage from './pages/StudentsPage';
const ReportsPage = React.lazy(() => import('./pages/ReportsPage'));
import { Loading } from './components/UI';
function Protected({ role, children }) {
  const { user, loading } = useAuth();
  if (loading) return <Loading />;
  if (!user) return <Navigate to="/login" replace />;
  if (role && user.role !== role) return <Navigate to="/" replace />;
  return children;
}
function Guest({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <Loading />;
  return user ? <Navigate to="/" replace /> : children;
}
export default function App() {
  return <Routes>
    <Route path="/login" element={<Guest><AuthPage /></Guest>} />
    <Route path="/register" element={<Guest><AuthPage register /></Guest>} />
    <Route element={<Protected><Layout /></Protected>}>
      <Route index element={<Dashboard />} />
      <Route path="complaints" element={<ComplaintsPage />} />
      <Route path="complaints/new" element={<Protected role="student"><ComplaintForm /></Protected>} />
      <Route path="complaints/:id" element={<ComplaintDetail />} />
      <Route path="complaints/:id/edit" element={<Protected role="student"><ComplaintForm /></Protected>} />
      <Route path="students" element={<Protected role="admin"><StudentsPage /></Protected>} />
      <Route path="reports" element={<Protected role="admin"><React.Suspense fallback={<Loading/>}><ReportsPage /></React.Suspense></Protected>} />
    </Route>
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>;
}