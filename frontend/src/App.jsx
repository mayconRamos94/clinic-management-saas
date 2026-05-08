import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/layout/Layout';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Agenda from './pages/Agenda';
import { Patients, Professionals, Services } from './pages/InternalPages';
import Settings from './pages/Settings';
import PublicBooking from './pages/public/PublicBooking';

function Private({ children }) {
  const { clinic } = useAuth();
  if (!clinic) return <Navigate to="/login" replace />;
  return <Layout>{children}</Layout>;
}

function AppRoutes() {
  const { clinic } = useAuth();
  return (
    <Routes>
      <Route path="/login" element={clinic ? <Navigate to="/dashboard" /> : <Login />} />
      <Route path="/registro" element={clinic ? <Navigate to="/dashboard" /> : <Register />} />
      <Route path="/agendar/:slug" element={<PublicBooking />} />
      <Route path="/dashboard" element={<Private><Dashboard /></Private>} />
      <Route path="/agenda" element={<Private><Agenda /></Private>} />
      <Route path="/pacientes" element={<Private><Patients /></Private>} />
      <Route path="/profissionais" element={<Private><Professionals /></Private>} />
      <Route path="/servicos" element={<Private><Services /></Private>} />
      <Route path="/configuracoes" element={<Private><Settings /></Private>} />
      <Route path="*" element={<Navigate to="/dashboard" />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster position="top-right" toastOptions={{ style: { fontFamily: 'Inter, sans-serif', fontSize: 13, background: '#fff', border: '1px solid #e2e8f0', color: '#0f172a' } }} />
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
