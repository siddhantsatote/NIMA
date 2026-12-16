import { useEffect, useState } from 'react';
import {
  AlertCircle,
  BadgeCheck,
  Building2,
  Clock,
  FileSpreadsheet,
  IdCard,
  LogOut,
  Mail,
  Phone,
  QrCode,
  ScanLine,
  Users,
} from 'lucide-react';
import { FullscreenLayout } from '../components/FullscreenLayout.jsx';
import { QrScannerPanel } from '../components/QrScannerPanel.jsx';
import {
  exportScansToExcel,
  fetchExhibitorScans,
  scanAttendeePass,
} from '../services/exhibitorService.js';

function getInitials(name) {
  return String(name || 'A')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');
}

function formatScanTime(isoDate) {
  if (!isoDate) return '';
  return new Date(isoDate).toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function DashboardPage({
  user,
  initialScans,
  isDemo,
  onViewPass,
  onLogout,
}) {
  const [scans, setScans] = useState(() => initialScans || []);
  const [loading, setLoading] = useState(() => !Array.isArray(initialScans));
  const [scannerOpen, setScannerOpen] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [latestScan, setLatestScan] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (Array.isArray(initialScans)) {
      setScans(initialScans);
      setLoading(false);
      return;
    }

    let active = true;
    setLoading(true);
    fetchExhibitorScans(user.id, isDemo)
      .then((list) => {
        if (active) setScans(list);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Could not load scanned passes.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user.id, isDemo, initialScans]);

  async function handleScanDetected(qrData) {
    setError('');
    setScanning(true);
    try {
      const result = await scanAttendeePass(user.id, qrData, isDemo);
      const scanned = result.scan;
      setLatestScan(scanned);
      setScans((prev) => [
        scanned,
        ...prev.filter((item) => item.passId !== scanned.passId),
      ]);
      setScannerOpen(false);
    } catch (err) {
      setError(err.message || 'Could not look up attendee pass.');
    } finally {
      setScanning(false);
    }
  }

  function handleExportExcel() {
    if (scans.length === 0) return;
    exportScansToExcel(scans, user);
  }

  const previewScans = scans.slice(0, 2);

  const navActions = (
    <>
      <button type="button" className="btn alt dash-nav-btn" onClick={onViewPass}>
        <IdCard size={16} strokeWidth={2.2} />
        <span>My Pass</span>
      </button>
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

  const footerNote = isDemo
    ? 'Local demo mode active. Configure Firebase + start Node.js server to persist registrations.'
    : 'NIMA Power 2026 · Nashik Industries and Manufacturers’ Association';

  return (
    <FullscreenLayout navActions={navActions} footerNote={footerNote}>
      <div className="dashboard-hero">
        <div>
          <h1 className="dash-title">
            Exhibitor <i>dashboard</i>
          </h1>
          <p className="sub dash-sub">
            {user.org}
            {user.stall ? ` · Stall ${user.stall}` : ''} · {scans.length} attendee
            {scans.length === 1 ? '' : 's'} scanned
          </p>
        </div>

        <div className="dash-actions">
          <button
            type="button"
            className="btn"
            onClick={() => {
              setError('');
              setScannerOpen((prev) => !prev);
            }}
          >
            <QrCode size={18} strokeWidth={2.2} />
            <span>{scannerOpen ? 'Hide Scanner' : 'Scan Attendee Pass'}</span>
          </button>

          <button
            type="button"
            className="btn alt"
            onClick={handleExportExcel}
            disabled={scans.length === 0}
            title={
              scans.length === 0
                ? 'Scan at least one attendee pass to export'
                : 'Download all scanned attendees as Excel (.xlsx)'
            }
          >
            <FileSpreadsheet size={18} strokeWidth={2.2} />
            <span>Export Excel</span>
          </button>
        </div>
      </div>

      {scannerOpen && (
        <QrScannerPanel
          onDetected={handleScanDetected}
          onClose={() => setScannerOpen(false)}
          busy={scanning}
        />
      )}

      {error && (
        <p className="err dash-err" role="alert">
          <AlertCircle size={16} strokeWidth={2.2} />
          <span>{error}</span>
        </p>
      )}

      {latestScan && (
        <div className="scanned-highlight">
          <div className="scanned-highlight-title">
            <BadgeCheck size={16} strokeWidth={2.3} />
            <span>Attendee Verified</span>
            <span className="pass-pill">{latestScan.passId}</span>
          </div>
          <strong>{latestScan.name}</strong>
          <span className="scanned-org">
            {latestScan.org} · {latestScan.role}
          </span>
          <div className="scanned-contact">
            <span>
              <Mail size={14} />
              <span>{latestScan.email}</span>
            </span>
            <span>
              <Phone size={14} />
              <span>{latestScan.phone || '—'}</span>
            </span>
          </div>
        </div>
      )}

      <section className="preview-section">
        <div className="preview-header">
          <span className="preview-title">
            <Users size={16} strokeWidth={2.2} />
            <span>Top 2 Recent Scans</span>
          </span>
          <span className="preview-count">
            {scans.length > 0
              ? `Showing ${previewScans.length} of ${scans.length}`
              : '0 records'}
          </span>
        </div>

        {loading ? (
          <p className="preview-empty">Loading scanned records...</p>
        ) : previewScans.length === 0 ? (
          <div className="preview-empty">
            <ScanLine size={26} strokeWidth={1.8} />
            <p>
              No attendee passes scanned yet. Click{' '}
              <strong>Scan Attendee Pass</strong> above to capture visitor info.
            </p>
          </div>
        ) : (
          <div className="preview-grid">
            {previewScans.map((item) => (
              <article key={item.passId} className="preview-card">
                <div className="preview-avatar">{getInitials(item.name)}</div>
                <div className="preview-body">
                  <div className="preview-top">
                    <strong>{item.name}</strong>
                    <span className="pass-pill">{item.passId}</span>
                  </div>
                  <div className="preview-meta">
                    <span>
                      <Building2 size={14} />
                      <span>
                        {item.org} · {item.role}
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
                    {item.scannedAt && (
                      <span>
                        <Clock size={14} />
                        <span>Scanned {formatScanTime(item.scannedAt)}</span>
                      </span>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </FullscreenLayout>
  );
}
