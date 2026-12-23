import { useEffect, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { AdminDashboardPage } from './pages/AdminDashboardPage.jsx';
import { AdminLoginPage } from './pages/AdminLoginPage.jsx';
import { AttendeePage } from './pages/AttendeePage.jsx';
import { DashboardPage } from './pages/DashboardPage.jsx';
import { EntryLoginPage } from './pages/EntryLoginPage.jsx';
import { EntryScannerPage } from './pages/EntryScannerPage.jsx';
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
  'entry-login',
  'entry-scanner',
  'admin',
  'admin-login',
  'admin-dashboard',
]);

function getRouteFromHash(sessionUser, entrySession) {
  const hash = window.location.hash.slice(1);
  if (!VALID_VIEWS.has(hash)) return 'home';
  if (hash === 'pass' && !sessionUser) return 'home';
  if (hash === 'dashboard' && sessionUser?.type !== 'Exhibitor') return 'home';
  if (hash === 'entry-scanner' && !entrySession?.token) return 'entry-login';
  if (hash === 'admin' || hash === 'admin-dashboard') {
    return entrySession?.token ? 'admin-dashboard' : 'admin-login';
  }
  return hash;
}

export default function App() {
  const [session, setSession] = useState(null);
  const [entrySession, setEntrySession] = useState(null);
  const [view, setView] = useState(() => getRouteFromHash(null, null));

  useEffect(() => {
    const syncRoute = () => {
      setView(getRouteFromHash(session?.user, entrySession));
      window.scrollTo(0, 0);
    };

    syncRoute();
    window.addEventListener('hashchange', syncRoute);
    return () => window.removeEventListener('hashchange', syncRoute);
  }, [session, entrySession]);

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

  function handleEntryLogin(result) {
    setEntrySession(result);
    window.location.hash = 'entry-scanner';
  }

  function handleAdminLogin(result) {
    setEntrySession(result);
    window.location.hash = 'admin-dashboard';
  }

  function handleAdminLogout() {
    setEntrySession(null);
    window.location.hash = 'home';
  }

  let page;
  switch (view) {
    case 'attendee':
      page = <AttendeePage onComplete={handleRegistrationComplete} />;
      break;
    case 'exhibitor':
      page = <ExhibitorPage onComplete={handleRegistrationComplete} />;
      break;
    case 'login':
      page = <LoginPage onComplete={handleExhibitorLogin} />;
      break;
    case 'dashboard':
      page = (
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
      break;
    case 'pass':
      page = (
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
      break;
    case 'entry-login':
      page = <EntryLoginPage onComplete={handleEntryLogin} />;
      break;
    case 'entry-scanner':
      page = (
        <EntryScannerPage
          session={entrySession}
          onLogout={handleAdminLogout}
        />
      );
      break;
    case 'admin-login':
      page = <AdminLoginPage onComplete={handleAdminLogin} />;
      break;
    case 'admin-dashboard':
      page = (
        <AdminDashboardPage
          session={entrySession}
          onLogout={handleAdminLogout}
        />
      );
      break;
    default:
      page = <HomePage />;
      break;
  }

  const showEntryFab =
    view !== 'entry-login' &&
    view !== 'entry-scanner' &&
    view !== 'admin-login' &&
    view !== 'admin-dashboard';

  return (
    <>
      {page}
      {showEntryFab && (
        <a
          href={entrySession?.token ? '#entry-scanner' : '#entry-login'}
          className="entry-fab"
          aria-label="Open Entry Gate Scanner"
        >
          <ShieldCheck size={16} strokeWidth={2.2} />
          <span>Entry Scan</span>
        </a>
      )}
    </>
  );
}
