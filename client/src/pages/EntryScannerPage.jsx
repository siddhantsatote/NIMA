import { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  BadgeCheck,
  Building2,
  CheckCircle2,
  Clock,
  FileSpreadsheet,
  LogOut,
  Mail,
  Phone,
  QrCode,
  ScanLine,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { FullscreenLayout } from '../components/FullscreenLayout.jsx';
import { QrScannerPanel } from '../components/QrScannerPanel.jsx';
import { scanEntryPass } from '../services/entryService.js';
import { exportScansToExcel } from '../services/exhibitorService.js';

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
    second: '2-digit',
  });
}

export function EntryScannerPage({ session, onLogout }) {
  const [scans, setScans] = useState(() => session?.scans || []);
  const [scannerOpen, setScannerOpen] = useState(true);
  const [scanning, setScanning] = useState(false);
  const [lastResult, setLastResult] = useState(null);
  const [error, setError] = useState('');

  async function handleScanDetected(qrData) {
    setError('');
    setScanning(true);
    try {
      const result = await scanEntryPass(session.token, qrData, session.isDemo);
      const saved = result.scan;
      setLastResult(saved);
      setScans((prev) => [saved, ...prev]);
      setScannerOpen(false);
    } catch (err) {
      setError(err.message || 'Could not verify pass.');
    } finally {
      setScanning(false);
    }
  }

  function handleExportExcel() {
    if (scans.length === 0) return;
    exportScansToExcel(scans, { org: 'entry-gate' });
  }

  const navActions = (
    <>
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
    ? 'Local demo mode active. Entry scans stored in browser storage.'
    : 'NIMA Power 2026 · Entry Gate Scanner connected to Firebase Firestore';

  const recentScans = scans.slice(0, 6);

  return (
    <FullscreenLayout navActions={navActions} footerNote={footerNote}>
      <div className="dashboard-hero">
        <div>
          <div className="entry-badge">
            <ShieldCheck size={14} strokeWidth={2.2} />
            <span>Gate Admin: {session.admin?.username || 'admin'}</span>
          </div>
          <h1 className="dash-title">
            Entry gate <i>scanner</i>
          </h1>
          <p className="sub dash-sub">
            {scans.length} total entry check-in{scans.length === 1 ? '' : 's'} saved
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
            <span>
              {scannerOpen
                ? 'Hide Scanner'
                : lastResult
                  ? 'Scan Next Pass'
                  : 'Open Scanner'}
            </span>
          </button>

          <button
            type="button"
            className="btn alt"
            onClick={handleExportExcel}
            disabled={scans.length === 0}
          >
            <FileSpreadsheet size={18} strokeWidth={2.2} />
            <span>Export Excel</span>
          </button>
        </div>
      </div>

      {lastResult && (
        <div
          className={`entry-success-banner${lastResult.alreadyCheckedIn ? ' is-repeat' : ''}`}
          role="status"
        >
          <div className="entry-success-head">
            <span className="entry-success-status">
              <CheckCircle2 size={18} strokeWidth={2.4} />
              <span>
                {lastResult.alreadyCheckedIn
                  ? `Entry Verified · Repeat Scan (Check-in #${lastResult.entryNumber})`
                  : 'Entry Granted · Saved to Database'}
              </span>
            </span>
            <span className="pass-pill">{lastResult.passId}</span>
          </div>

          <div className="entry-success-name-row">
            <strong>{lastResult.name}</strong>
            <span className="entry-type-tag">{lastResult.type}</span>
          </div>

          <div className="entry-success-details">
            <span>
              <Building2 size={14} />
              <span>
                {lastResult.org} · {lastResult.stall || lastResult.role}
              </span>
            </span>
            <span>
              <Mail size={14} />
              <span>{lastResult.email}</span>
            </span>
            <span>
              <Phone size={14} />
              <span>{lastResult.phone || '—'}</span>
            </span>
            <span>
              <Clock size={14} />
              <span>Checked in at {formatScanTime(lastResult.scannedAt)}</span>
            </span>
          </div>

          {!scannerOpen && (
            <button
              type="button"
              className="btn entry-next-btn"
              onClick={() => {
                setError('');
                setScannerOpen(true);
              }}
            >
              <QrCode size={17} strokeWidth={2.2} />
              <span>Scan Next Attendee</span>
            </button>
          )}
        </div>
      )}

      {error && (
        <p className="err dash-err" role="alert">
          <AlertCircle size={16} strokeWidth={2.2} />
          <span>{error}</span>
        </p>
      )}

      {scannerOpen && (
        <QrScannerPanel
          onDetected={handleScanDetected}
          onClose={() => setScannerOpen(false)}
          busy={scanning}
        />
      )}

      <section className="preview-section">
        <div className="preview-header">
          <span className="preview-title">
            <Users size={16} strokeWidth={2.2} />
            <span>Recent Gate Check-ins</span>
          </span>
          <span className="preview-count">
            {scans.length > 0
              ? `Showing latest ${recentScans.length} of ${scans.length}`
              : '0 check-ins'}
          </span>
        </div>

        {recentScans.length === 0 ? (
          <div className="preview-empty">
            <ScanLine size={26} strokeWidth={1.8} />
            <p>
              Ready to scan. Open the camera, upload a pass image, or enter a Pass ID
              above to check in attendees.
            </p>
          </div>
        ) : (
          <div className="preview-grid">
            {recentScans.map((item) => (
              <article key={item.scanId || `${item.passId}-${item.scannedAt}`} className="preview-card">
                <div className="preview-avatar">{getInitials(item.name)}</div>
                <div className="preview-body">
                  <div className="preview-top">
                    <strong>{item.name}</strong>
                    <span className="pass-pill">{item.passId}</span>
                  </div>
                  <div className="preview-meta">
                    <span>
                      <BadgeCheck size={14} />
                      <span>
                        {item.type} · Entry #{item.entryNumber || 1}
                      </span>
                    </span>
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
                    {item.scannedAt && (
                      <span>
                        <Clock size={14} />
                        <span>Checked in {formatScanTime(item.scannedAt)}</span>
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
