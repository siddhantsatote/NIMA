import { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Building2,
  Factory,
  Loader2,
  Lock,
  Mail,
  Maximize2,
  Phone,
  User,
} from 'lucide-react';
import { FullscreenLayout } from '../components/FullscreenLayout.jsx';
import { RegistrationTabs } from '../components/RegistrationTabs.jsx';
import { registerExhibitor } from '../services/registrationService.js';

const INDUSTRIES = [
  'Manufacturing',
  'Engineering',
  'Electrical and power',
  'Technology',
  'Other',
];

const STALL_SIZES = ['3 × 3 m', '6 × 3 m', '6 × 6 m'];

export function ExhibitorPage({ onComplete }) {
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    org: '',
    role: INDUSTRIES[0],
    stall: STALL_SIZES[0],
    password: '',
    agreed: false,
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const update = (field) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!form.name.trim()) {
      setError('Enter your full name.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await registerExhibitor(form);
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
            Book your <i>stall</i>
          </h1>
          <p className="sub dash-sub">Exhibit at NIMA Power 2026.</p>
        </div>
      </div>

      <RegistrationTabs activeTab="exhibitor" />

      <form onSubmit={handleSubmit}>
        <div className="form-grid">
          <label>
            <span className="field-label">
              <User size={14} strokeWidth={2.2} />
              <span>Full name</span>
            </span>
            <input
              name="name"
              type="text"
              placeholder="Enter your name"
              maxLength={40}
              required
              value={form.name}
              onChange={update('name')}
            />
          </label>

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
              value={form.email}
              onChange={update('email')}
            />
          </label>

          <label>
            <span className="field-label">
              <Phone size={14} strokeWidth={2.2} />
              <span>Mobile number</span>
            </span>
            <input
              name="phone"
              type="tel"
              placeholder="10 digit number"
              pattern="[0-9+ ]{10,15}"
              required
              value={form.phone}
              onChange={update('phone')}
            />
          </label>

          <label>
            <span className="field-label">
              <Building2 size={14} strokeWidth={2.2} />
              <span>Company name</span>
            </span>
            <input
              name="org"
              type="text"
              placeholder="Enter company name"
              maxLength={40}
              required
              value={form.org}
              onChange={update('org')}
            />
          </label>

          <label>
            <span className="field-label">
              <Factory size={14} strokeWidth={2.2} />
              <span>Industry</span>
            </span>
            <select name="role" value={form.role} onChange={update('role')}>
              {INDUSTRIES.map((industry) => (
                <option key={industry} value={industry}>
                  {industry}
                </option>
              ))}
            </select>
          </label>

          <label>
            <span className="field-label">
              <Maximize2 size={14} strokeWidth={2.2} />
              <span>Stall size</span>
            </span>
            <select name="stall" value={form.stall} onChange={update('stall')}>
              {STALL_SIZES.map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </label>

          <label className="form-span-full">
            <span className="field-label">
              <Lock size={14} strokeWidth={2.2} />
              <span>Password</span>
            </span>
            <input
              name="password"
              type="password"
              placeholder="Create a password"
              minLength={6}
              autoComplete="new-password"
              required
              value={form.password}
              onChange={update('password')}
            />
          </label>
        </div>

        <label className="check">
          <input
            type="checkbox"
            required
            checked={form.agreed}
            onChange={update('agreed')}
          />
          I agree to be contacted about this event.
        </label>

        <button className="btn" type="submit" disabled={submitting}>
          {submitting ? (
            <>
              <Loader2 size={18} className="spin" />
              <span>Booking stall...</span>
            </>
          ) : (
            <>
              <span>Book stall</span>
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
        Already registered? <a href="#login">Log in</a>
      </p>
    </FullscreenLayout>
  );
}
