import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { LanguageProvider } from './context/LanguageContext';
import { ToastProvider } from './context/ToastContext';
import FloatingActions from './components/layout/FloatingActions';
import HomePage from './pages/HomePage';
import AuthPlaceholderPage from './pages/AuthPlaceholderPage';
import StudentDashboardPage from './pages/StudentDashboardPage';

function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0);
    }
  }, [pathname, hash]);

  return null;
}

export default function App() {
  return (
    <LanguageProvider>
      <ToastProvider>
        <BrowserRouter>
          <ScrollToTop />
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/register" element={<AuthPlaceholderPage mode="register" />} />
            <Route path="/login" element={<AuthPlaceholderPage mode="login" />} />
            <Route path="/dashboard" element={<StudentDashboardPage />} />
          <Route path="/dashboard/:hub" element={<StudentDashboardPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          <FloatingActions />
        </BrowserRouter>
      </ToastProvider>
    </LanguageProvider>
  );
}
