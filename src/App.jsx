import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Header from './components/layout/Header';
import Dashboard from './pages/Dashboard';
import InstanceDetail from './pages/InstanceDetail';
import AlertsPage from './pages/AlertsPage';
import SettingsPage from './pages/SettingsPage';
import GroupsPage from './pages/GroupsPage';
import LoginRedirect from './pages/LoginRedirect';
import AuthDebug from './pages/AuthDebug';
import AuthGuard from './components/auth/AuthGuard';
import './components/auth/AuthGuard.css';
import './pages/LoginRedirect.css';
import './pages/AuthDebug.css';
import './styles/index.css';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public routes (no auth required) */}
        <Route path="/auth-debug" element={<AuthDebug />} />
        
        {/* Protected routes */}
        <Route path="/" element={
          <AuthGuard>
            <Header />
            <main className="main">
              <Dashboard />
            </main>
          </AuthGuard>
        } />
        <Route path="/device/:ip/instance/:instanceName" element={
          <AuthGuard>
            <Header />
            <main className="main">
              <InstanceDetail />
            </main>
          </AuthGuard>
        } />
        <Route path="/alerts" element={
          <AuthGuard>
            <Header />
            <main className="main">
              <AlertsPage />
            </main>
          </AuthGuard>
        } />
        <Route path="/settings" element={
          <AuthGuard>
            <Header />
            <main className="main">
              <SettingsPage />
            </main>
          </AuthGuard>
        } />
        <Route path="/groups" element={
          <AuthGuard>
            <Header />
            <main className="main">
              <GroupsPage />
            </main>
          </AuthGuard>
        } />
        <Route path="/login-redirect" element={<LoginRedirect />} />
      </Routes>
    </BrowserRouter>
  );
}
