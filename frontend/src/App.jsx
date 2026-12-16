import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ToastProvider } from './components/Toast';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import VerifyPage from './pages/VerifyPage';
import DashboardPage from './pages/DashboardPage';
import AdminPage from './pages/AdminPage';
import DevDashboardPreviewPage from './pages/DevDashboardPreviewPage';
import { TermsPage, PrivacyPage } from './pages/LegalPage';

/**
 * ClassDB — App Root
 * Handles client-side routing between Home, Login, Verify, Dashboard, and Admin.
 */
export default function App() {
  const isLocalPreviewHost =
    typeof window !== 'undefined' &&
    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

  return (
    <ToastProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/verify" element={<VerifyPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route
            path="/__dev/dashboard-preview"
            element={isLocalPreviewHost ? <DevDashboardPreviewPage /> : <HomePage />}
          />
        </Routes>
      </BrowserRouter>
    </ToastProvider>
  );
}
