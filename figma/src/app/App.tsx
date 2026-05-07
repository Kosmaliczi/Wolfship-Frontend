import { useEffect, useMemo, useState } from 'react';
import { Navigation } from './components/Navigation';
import { Hero } from './components/Hero';
import { HomeView } from './components/HomeView';
import { TrackingView } from './components/TrackingView';
import { DashboardView } from './components/DashboardView';
import { AdminView } from './components/AdminView';
import { LoginScreen } from './components/LoginScreen';
import { ShipmentsView } from './components/ShipmentsView';
import { TasksView } from './components/TasksView';
import { ScanView } from './components/ScanView';
import { RoutingView } from './components/RoutingView';
import { OperationsView } from './components/OperationsView';
import { ChangePasswordView } from './components/ChangePasswordView';
import type { Role, SectionId } from './data';
import { roleSections } from './data';
import { authService, tokenManager } from './services/apiClient';

const normalizeRole = (roleName?: string): Role => {
  const n = roleName?.toUpperCase();
  if (n === 'ROLE_ADMIN' || n === 'ADMIN') return 'admin';
  if (n === 'ROLE_COURIER' || n === 'COURIER') return 'courier';
  return 'recipient';
};

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [role, setRole] = useState<Role>('recipient');
  const [currentView, setCurrentView] = useState<SectionId>('home');
  const [userEmail, setUserEmail] = useState('');
  const [userName, setUserName] = useState('');
  const [loading, setLoading] = useState(true);
  const [forcePasswordChange, setForcePasswordChange] = useState(false);
  const [trackingTarget, setTrackingTarget] = useState('');

  const activeSections = useMemo(() => roleSections[role], [role]);

  const defaultView = (r: Role): SectionId =>
    r === 'recipient' ? 'home' : 'dashboard';

  useEffect(() => {
    const token = tokenManager.getAccessToken();
    const user = tokenManager.getUser();
    if (token && user) {
      setIsLoggedIn(true);
      setUserEmail(user.email ?? '');
      setUserName(user.firstName ?? '');
      const r = normalizeRole(user.roles?.[0]);
      setRole(r);
      setForcePasswordChange(user.forcePasswordChange === true);
      setCurrentView(defaultView(r));
    }
    setLoading(false);
  }, []);

  const handleLogin = (mappedRole: Role) => {
    const user = tokenManager.getUser();
    setRole(mappedRole);
    setIsLoggedIn(true);
    if (user) {
      setUserEmail(user.email ?? '');
      setUserName(user.firstName ?? '');
      setForcePasswordChange(user.forcePasswordChange === true);
    }
    setCurrentView(defaultView(mappedRole));
  };

  const handlePasswordChanged = () => {
    const user = tokenManager.getUser();
    if (user) tokenManager.setUser({ ...user, forcePasswordChange: false });
    setForcePasswordChange(false);
    setCurrentView(defaultView(role));
  };

  const handleLogout = async () => {
    setLoading(true);
    await authService.logout();
    setIsLoggedIn(false);
    setRole('recipient');
    setCurrentView('home');
    setUserEmail('');
    setUserName('');
    setForcePasswordChange(false);
    setLoading(false);
  };

  const renderView = () => {
    if (!isLoggedIn) {
      switch (currentView) {
        case 'tracking':
        case 'track':
          return <TrackingView isPublic onNavigate={setCurrentView} />;
        case 'login':
          return <LoginScreen onLogin={handleLogin} />;
        default:
          return <Hero onNavigate={setCurrentView} onLogin={() => setCurrentView('login')} />;
      }
    }

    switch (currentView) {
      case 'home':
        return <HomeView role={role} userName={userName} onNavigate={setCurrentView} />;

      case 'tracking':
      case 'track':
        return <TrackingView isPublic={false} onNavigate={setCurrentView} initialTrackingNumber={trackingTarget} />;

      case 'shipments':
        return <ShipmentsView
          onNavigate={setCurrentView}
          onTrack={(tn) => { setTrackingTarget(tn); setCurrentView('tracking'); }}
        />;

      case 'tasks':
        return role === 'courier'
          ? <TasksView />
          : <HomeView role={role} userName={userName} onNavigate={setCurrentView} />;

      case 'scan':
        return role === 'courier'
          ? <ScanView />
          : <HomeView role={role} userName={userName} onNavigate={setCurrentView} />;

      case 'users':
        return role === 'admin'
          ? <AdminView role={role} onNavigate={setCurrentView} />
          : <HomeView role={role} userName={userName} onNavigate={setCurrentView} />;

      case 'routing':
        return role === 'admin'
          ? <RoutingView />
          : <HomeView role={role} userName={userName} onNavigate={setCurrentView} />;

      case 'operations':
        return role === 'admin'
          ? <OperationsView />
          : <HomeView role={role} userName={userName} onNavigate={setCurrentView} />;

      case 'dashboard':
        return <DashboardView role={role} onNavigate={setCurrentView} />;

      default:
        return <HomeView role={role} userName={userName} onNavigate={setCurrentView} />;
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#050608] text-white/60">
        Ładowanie…
      </div>
    );
  }

  if (isLoggedIn && forcePasswordChange) {
    return (
      <div className="min-h-screen bg-[#050608] text-white">
        <ChangePasswordView email={userEmail} onSuccess={handlePasswordChanged} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050608] text-white">
      {isLoggedIn && (
        <Navigation
          role={role}
          sections={activeSections}
          currentView={currentView}
          onNavigate={setCurrentView}
          onLogout={handleLogout}
          userEmail={userEmail}
          userName={userName}
        />
      )}
      {renderView()}
    </div>
  );
}
