import { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Loader2,
  Lock,
  LogIn,
  Mail,
} from 'lucide-react';
import { FullscreenLayout } from '../components/FullscreenLayout.jsx';
import { getHealthStatus } from '../services/api.js';
import { loginExhibitor } from '../services/registrationService.js';

export function LoginPage({ onComplete }) {
  const [email, setEmail] = useState('');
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
      const result = await loginExhibitor({ email, password });
      onComplete(result);
    } catch (err) {
      setError(err.message || 'Something went wrong. Try again.');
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
      footerNote="NIMA Power 2026 · Nashik Industries and Manufacturers’ Association"
    >
      <div className="dashboard-hero form-hero">
        <div>
          <h1 className="dash-title">
            Exhibitor <i>login</i>
          </h1>
          <p className="sub dash-sub">Open your exhibitor dashboard and pass.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <label>
          <span className="field-label">
            <Mail size={14} strokeWidth={2.2} />
            <span>Email address</span>
          </span>
          <input
            name="email"
            type="email"
            placeholder="Enter your email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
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
            placeholder="Enter your password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>

        <button className="btn" type="submit" disabled={submitting}>
          {submitting ? (
            <>
              <Loader2 size={18} className="spin" />
              <span>Logging in...</span>
            </>
          ) : (
            <>
              <LogIn size={18} strokeWidth={2.2} />
              <span>Log in</span>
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

      <p className="foot">
        New exhibitor? <a href="#exhibitor">Register</a>
      </p>
    </FullscreenLayout>
  );
}
