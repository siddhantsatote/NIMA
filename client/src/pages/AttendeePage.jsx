import { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Briefcase,
  Building2,
  Loader2,
  Mail,
  Phone,
  User,
} from 'lucide-react';
import { FullscreenLayout } from '../components/FullscreenLayout.jsx';
import { RegistrationTabs } from '../components/RegistrationTabs.jsx';
import { registerAttendee } from '../services/registrationService.js';

const ROLES = [
  'Business owner',
  'Working professional',
  'Student',
  'Other',
];

export function AttendeePage({ onComplete }) {
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    org: '',
    role: ROLES[0],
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
      const result = await registerAttendee(form);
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
            Visitor <i>registration</i>
          </h1>
          <p className="sub dash-sub">Get your pass for NIMA Power 2026.</p>
        </div>
      </div>

      <RegistrationTabs activeTab="attendee" />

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
              <span>Company or college</span>
            </span>
            <input
              name="org"
              type="text"
              placeholder="Where are you from?"
              required
              value={form.org}
              onChange={update('org')}
            />
          </label>

          <label className="form-span-full">
            <span className="field-label">
              <Briefcase size={14} strokeWidth={2.2} />
              <span>I am a</span>
            </span>
            <select name="role" value={form.role} onChange={update('role')}>
              {ROLES.map((role) => (
                <option key={role} value={role}>
                  {role}
                </option>
              ))}
            </select>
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
              <span>Generating pass...</span>
            </>
          ) : (
            <>
              <span>Get my pass</span>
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
