import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import Dashboard from './pages/Dashboard';
import Applications from './pages/Applications';
import Login from './pages/Login';
import NotFound from './pages/NotFound';
import Register from './pages/Register';

const toastOptions = {
  style: {
    background: '#ffffff',
    color: 'var(--color-ink)',
    border: '1px solid var(--color-border)',
    borderRadius: '6px',
    boxShadow: 'none',
    fontSize: '13px',
    padding: '10px 14px',
  },
};

function RoutedApp() {
  const { pathname } = useLocation();
  const isAuthRoute = pathname === '/login' || pathname === '/register';

  return (
    <div className={`page-shell${isAuthRoute ? ' auth-page-shell' : ''}`}>
      {!isAuthRoute && <Navbar />}
      <main className={isAuthRoute ? 'auth-route-content' : 'main-content'}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route element={<ProtectedRoute />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/applications" element={<Applications />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Toaster position="top-right" toastOptions={toastOptions} />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <RoutedApp />
      </BrowserRouter>
    </AuthProvider>
  );
}
