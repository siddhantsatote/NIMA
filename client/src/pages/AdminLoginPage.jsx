import { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Loader2,
  Lock,
  ShieldCheck,
  User,
} from 'lucide-react';
import { FullscreenLayout } from '../components/FullscreenLayout.jsx';
import { loginAdmin } from '../services/adminService.js';
import { getHealthStatus } from '../services/api.js';

export function AdminLoginPage({ onComplete }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    getHealthStatus(true).catch(() => {});
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const result = await loginAdmin({ username, password });
      onComplete(result);
    } catch (err) {
      setError(err.message || 'Could not log in. Try again.');
    } finally {
      setSubmitting(false);
    }
  }

  const navActions = (
    <a className="btn alt dash-nav-btn" href="#home">
      <ArrowLeft size={16} strokeWidth={2.2} />
      <span>Home</span>
    </a>
  );

  return (
    <FullscreenLayout
      narrow
      navActions={navActions}
      footerNote="NIMA Power 2026 · Admin Portal"
    >
      <div className="dashboard-hero form-hero">
        <div>
          <h1 className="dash-title">
            Admin <i>login</i>
          </h1>
          <p className="sub dash-sub">
            Sign in to view registration totals, search attendees, and print 1×1 in QR codes.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <label>
          <span className="field-label">
            <User size={14} strokeWidth={2.2} />
            <span>Username</span>
          </span>
          <input
            name="username"
            type="text"
            placeholder="Enter admin username"
            autoComplete="username"
            required
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
        </label>

        <label>
          <span className="field-label">
            <Lock size={14} strokeWidth={2.2} />
            <span>Password</span>
          </span>
          <input
            name="password"
            type="password"
            placeholder="Enter admin password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>

        <button className="btn" type="submit" disabled={submitting}>
          {submitting ? (
            <>
              <Loader2 size={18} className="spin" />
              <span>Signing in...</span>
            </>
          ) : (
            <>
              <ShieldCheck size={18} strokeWidth={2.2} />
              <span>Open Admin Dashboard</span>
              <ArrowRight size={18} strokeWidth={2.2} className="btn-arrow" />
            </>
          )}
        </button>

        {error && (
          <p className="err" role="alert">
            <AlertCircle size={16} strokeWidth={2.2} />
            <span>{error}</span>
          </p>
        )}
      </form>
    </FullscreenLayout>
  );
}
