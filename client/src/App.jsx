import { useEffect, useState } from 'react';
import { AttendeePage } from './pages/AttendeePage.jsx';
import { DashboardPage } from './pages/DashboardPage.jsx';
import { ExhibitorPage } from './pages/ExhibitorPage.jsx';
import { HomePage } from './pages/HomePage.jsx';
import { LoginPage } from './pages/LoginPage.jsx';
import { PassPage } from './pages/PassPage.jsx';

const VALID_VIEWS = new Set([
  'home',
  'attendee',
  'exhibitor',
  'login',
  'pass',
  'dashboard',
]);

function getRouteFromHash(sessionUser) {
  const hash = window.location.hash.slice(1);
  if (!VALID_VIEWS.has(hash)) return 'home';
  if (hash === 'pass' && !sessionUser) return 'home';
  if (hash === 'dashboard' && sessionUser?.type !== 'Exhibitor') return 'home';
  return hash;
}

export default function App() {
  const [session, setSession] = useState(null);
  const [view, setView] = useState(() => getRouteFromHash(null));

  useEffect(() => {
    const syncRoute = () => {
      setView(getRouteFromHash(session?.user));
      window.scrollTo(0, 0);
    };

    syncRoute();
    window.addEventListener('hashchange', syncRoute);
    return () => window.removeEventListener('hashchange', syncRoute);
  }, [session]);

  function handleRegistrationComplete(result) {
    setSession(result);
    window.location.hash = 'pass';
  }

  function handleExhibitorLogin(result) {
    setSession(result);
    window.location.hash = 'dashboard';
  }

  function handleLogout() {
    setSession(null);
    window.location.hash = 'home';
  }

  switch (view) {
    case 'attendee':
      return <AttendeePage onComplete={handleRegistrationComplete} />;
    case 'exhibitor':
      return <ExhibitorPage onComplete={handleRegistrationComplete} />;
    case 'login':
      return <LoginPage onComplete={handleExhibitorLogin} />;
    case 'dashboard':
      return (
        <DashboardPage
          user={session.user}
          initialScans={session.scans}
          isDemo={session.isDemo}
          onViewPass={() => {
            window.location.hash = 'pass';
          }}
          onLogout={handleLogout}
        />
      );
    case 'pass':
      return (
        <PassPage
          user={session.user}
          isDemo={session.isDemo}
          onOpenDashboard={
            session.user.type === 'Exhibitor'
              ? () => {
                  window.location.hash = 'dashboard';
                }
              : undefined
          }
        />
      );
    default:
      return <HomePage />;
  }
}
