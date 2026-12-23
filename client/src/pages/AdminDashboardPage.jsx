import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  BadgeCheck,
  Building2,
  Calendar,
  CheckCircle2,
  Download,
  Loader2,
  LogOut,
  Mail,
  Phone,
  Printer,
  RefreshCw,
  Search,
  ShieldCheck,
  UserCheck,
  Users,
} from 'lucide-react';
import { FullscreenLayout } from '../components/FullscreenLayout.jsx';
import { fetchAdminStats, searchAttendees } from '../services/adminService.js';
import { generateQrPngDataUrl } from '../utils/qrImage.js';

export function AdminDashboardPage({ session, onLogout }) {
  const [stats, setStats] = useState(
    () =>
      session?.stats || {
        totalRegistrations: 0,
        totalCheckIns: 0,
      }
  );
  const [refreshingStats, setRefreshingStats] = useState(false);

  const [query, setQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [results, setResults] = useState([]);
  const [error, setError] = useState('');
  const [printQrSrc, setPrintQrSrc] = useState('');

  useEffect(() => {
    if (session?.stats) {
      setStats(session.stats);
      return;
    }
    let active = true;
    fetchAdminStats(session.token, session.isDemo)
      .then((s) => {
        if (active && s) setStats(s);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [session.token, session.isDemo, session.stats]);

  const qrDataUrls = useMemo(() => {
    const map = {};
    for (const item of results) {
      const payload = item.qrData || `NIMA|NIMA POWER 2026|${item.id}`;
      map[item.id] = generateQrPngDataUrl(payload, 300);
    }
    return map;
  }, [results]);

  async function handleRefreshStats() {
    setRefreshingStats(true);
    try {
      const updated = await fetchAdminStats(session.token, session.isDemo);
      if (updated) setStats(updated);
    } catch (err) {
      setError(err.message || 'Could not refresh totals.');
    } finally {
      setRefreshingStats(false);
    }
  }

  async function handleSearch(e) {
    e.preventDefault();
    const trimmed = query.trim();
    setError('');
    if (!trimmed) {
      setHasSearched(false);
      setResults([]);
      return;
    }

    setSearching(true);
    try {
      const matched = await searchAttendees(session.token, trimmed, session.isDemo);
      setResults(matched);
      setHasSearched(true);
    } catch (err) {
      setError(err.message || 'Search failed. Please try again.');
    } finally {
      setSearching(false);
    }
  }

  function handleSaveQr(item) {
    const src = qrDataUrls[item.id];
    if (!src) return;
    const link = document.createElement('a');
    link.href = src;
    link.download = `qr-${item.id}.png`;
    link.click();
  }

  function handlePrintQr(item) {
    const src = qrDataUrls[item.id];
    if (!src) return;
    setPrintQrSrc(src);
    setTimeout(() => {
      window.print();
    }, 60);
  }

  const navActions = (
    <>
      <a className="btn alt dash-nav-btn" href="#entry-scanner">
        <ShieldCheck size={16} strokeWidth={2.2} />
        <span>Entry Scanner</span>
      </a>
      <a className="btn alt dash-nav-btn" href="#home">
        <ArrowLeft size={16} strokeWidth={2.2} />
        <span>Home</span>
      </a>
      <button
        type="button"
        className="btn alt dash-nav-btn logout-btn"
        onClick={onLogout}
      >
        <LogOut size={16} strokeWidth={2.2} />
        <span>Log out</span>
      </button>
    </>
  );

  const footerNote = session?.isDemo
    ? 'Local demo mode active. Stats & search use browser storage.'
    : 'NIMA Power 2026 · Admin Dashboard connected to Firebase Firestore';

  return (
    <>
      <FullscreenLayout navActions={navActions} footerNote={footerNote}>
        <div className="dashboard-hero">
          <div>
            <div className="entry-badge">
              <ShieldCheck size={14} strokeWidth={2.2} />
              <span>Admin: {session.admin?.username || 'admin'}</span>
            </div>
            <h1 className="dash-title">
              Admin <i>dashboard</i>
            </h1>
            <p className="sub dash-sub">
              Event overview, attendee search, and 1×1 inch QR label printing.
            </p>
          </div>

          <button
            type="button"
            className="btn alt admin-refresh-btn"
            onClick={handleRefreshStats}
            disabled={refreshingStats}
          >
            <RefreshCw
              size={16}
              strokeWidth={2.2}
              className={refreshingStats ? 'spin' : undefined}
            />
            <span>Refresh Totals</span>
          </button>
        </div>

        <section className="admin-stats-grid" aria-label="Event totals">
          <div className="admin-stat-card">
            <span className="admin-stat-icon">
              <Users size={22} strokeWidth={2.2} />
            </span>
            <div>
              <span className="admin-stat-label">Total Registrations</span>
              <strong className="admin-stat-value">
                {stats.totalRegistrations}
              </strong>
            </div>
          </div>

          <div className="admin-stat-card is-checkin">
            <span className="admin-stat-icon">
              <UserCheck size={22} strokeWidth={2.2} />
            </span>
            <div>
              <span className="admin-stat-label">Total Check-ins</span>
              <strong className="admin-stat-value">{stats.totalCheckIns}</strong>
            </div>
          </div>
        </section>

        <form className="admin-search-form" onSubmit={handleSearch}>
          <label className="admin-search-label">
            <span className="field-label">
              <Search size={14} strokeWidth={2.2} />
              <span>Search attendee by name (or Pass ID / mobile / email)</span>
            </span>
            <div className="admin-search-row">
              <input
                type="search"
                placeholder="Type attendee name..."
                value={query}
                onChange={(e) => {
                  const val = e.target.value;
                  setQuery(val);
                  if (!val.trim()) {
                    setHasSearched(false);
                    setResults([]);
                  }
                }}
              />
              <button
                type="submit"
                className="btn admin-search-btn"
                disabled={searching || !query.trim()}
              >
                {searching ? (
                  <>
                    <Loader2 size={17} className="spin" />
                    <span>Searching...</span>
                  </>
                ) : (
                  <>
                    <Search size={17} strokeWidth={2.2} />
                    <span>Search</span>
                  </>
                )}
              </button>
            </div>
          </label>
        </form>

        {error && (
          <p className="err dash-err" role="alert">
            <AlertCircle size={16} strokeWidth={2.2} />
            <span>{error}</span>
          </p>
        )}

        <section className="preview-section">
          {!hasSearched ? (
            <div className="preview-empty">
              <Search size={24} strokeWidth={1.8} />
              <p>
                Search an attendee name above to load only matching registration
                details and print their 1×1 inch QR code.
              </p>
            </div>
          ) : results.length === 0 ? (
            <div className="preview-empty">
              <AlertCircle size={24} strokeWidth={1.8} />
              <p>No matching attendee found for &ldquo;{query.trim()}&rdquo;.</p>
            </div>
          ) : (
            <>
              <div className="preview-header">
                <span className="preview-title">
                  <BadgeCheck size={16} strokeWidth={2.2} />
                  <span>Matched Attendees</span>
                </span>
                <span className="preview-count">
                  {results.length} match{results.length === 1 ? '' : 'es'}
                </span>
              </div>

              <div className="admin-results-list">
                {results.map((item) => (
                  <article key={item.id} className="admin-result-card">
                    <div className="admin-result-info">
                      <div className="admin-result-head">
                        <strong>{item.name}</strong>
                        <span className="entry-type-tag">{item.type}</span>
                        <span className="pass-pill">{item.id}</span>
                        <span
                          className={`checkin-pill${item.checkInCount > 0 ? ' is-in' : ''}`}
                        >
                          <CheckCircle2 size={12} />
                          <span>
                            {item.checkInCount > 0
                              ? `Checked in (${item.checkInCount})`
                              : 'Not checked in'}
                          </span>
                        </span>
                      </div>

                      <div className="admin-result-meta">
                        <span>
                          <Building2 size={14} />
                          <span>
                            {item.org} · {item.stall || item.role}
                          </span>
                        </span>
                        <span>
                          <Mail size={14} />
                          <span>{item.email}</span>
                        </span>
                        <span>
                          <Phone size={14} />
                          <span>{item.phone || '—'}</span>
                        </span>
                        {item.date && (
                          <span>
                            <Calendar size={14} />
                            <span>Registered {item.date}</span>
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="admin-qr-box">
                      <div className="admin-qr-preview">
                        <img
                          src={qrDataUrls[item.id]}
                          alt={`QR code for ${item.name}`}
                          className="qr-one-inch"
                        />
                        <span className="qr-size-tag">1 × 1 in QR</span>
                      </div>

                      <div className="admin-qr-actions">
                        <button
                          type="button"
                          className="btn alt admin-qr-btn"
                          onClick={() => handleSaveQr(item)}
                        >
                          <Download size={15} strokeWidth={2.2} />
                          <span>Save QR</span>
                        </button>
                        <button
                          type="button"
                          className="btn admin-qr-btn"
                          onClick={() => handlePrintQr(item)}
                        >
                          <Printer size={15} strokeWidth={2.2} />
                          <span>Print QR</span>
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </>
          )}
        </section>
      </FullscreenLayout>

      {printQrSrc && (
        <div className="print-qr-sheet" aria-hidden="true">
          <img src={printQrSrc} alt="" />
        </div>
      )}
    </>
  );
}
