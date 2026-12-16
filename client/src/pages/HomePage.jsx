import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Building2,
  Calendar,
  Cog,
  Factory,
  Gauge,
  LogIn,
  Mail,
  MapPin,
  Phone,
  Sparkles,
  Ticket,
  Users,
  Zap,
} from 'lucide-react';
import { EVENT, HERO_IMAGES, LOGO_SRC } from '../config/event.js';

const SLIDE_ICONS = [Zap, Cog, Gauge];

export function HomePage() {
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_IMAGES.length);
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="dashboard-screen home-screen">
      <header className="dashboard-nav">
        <div className="dashboard-nav-inner">
          <a href="#home" className="dashboard-brand">
            <img
              className="dash-nav-logo"
              alt="Nashik Industries and Manufacturers' Association"
              src={LOGO_SRC}
            />
            <span className="dash-brand-tag">NIMA POWER 2026</span>
          </a>
          <div className="dash-nav-actions">
            <a className="btn alt dash-nav-btn" href="#login">
              <LogIn size={16} strokeWidth={2.2} />
              <span>Exhibitor Login</span>
            </a>
          </div>
        </div>
      </header>

      <section className="home-stage">
        <div className="home-bg-media" aria-hidden="true">
          {HERO_IMAGES.map((img, idx) => (
            <img
              key={img.src}
              src={img.src}
              alt=""
              className={`home-bg-slide${idx === activeSlide ? ' is-active' : ''}`}
            />
          ))}
          <div className="home-bg-blend" />
        </div>

        <div className="home-inner">
          <div className="home-main">
            <div className="home-kicker">
              <Sparkles size={14} strokeWidth={2.2} />
              <span>{EVENT.tagline} · {EVENT.edition}</span>
            </div>

            <h1 className="home-title">
              Welcome to <i>NIMA Power</i>
            </h1>

            <div className="home-meta-row">
              <span>
                <Calendar size={15} strokeWidth={2.1} />
                <span>{EVENT.dates}</span>
              </span>
              <span>
                <MapPin size={15} strokeWidth={2.1} />
                <span>{EVENT.venue}</span>
              </span>
            </div>

            <div className="home-cta-group">
              <a className="btn home-cta-btn" href="#attendee">
                <Ticket size={18} strokeWidth={2.2} />
                <span>Register as Attendee</span>
                <ArrowRight size={18} strokeWidth={2.2} className="btn-arrow" />
              </a>
              <a className="btn home-cta-btn" href="#exhibitor">
                <Factory size={18} strokeWidth={2.2} />
                <span>Register as Exhibitor</span>
                <ArrowRight size={18} strokeWidth={2.2} className="btn-arrow" />
              </a>
              <a className="btn alt home-cta-btn home-cta-glass" href="#login">
                <LogIn size={18} strokeWidth={2.1} />
                <span>Login as Exhibitor</span>
              </a>
            </div>

            <div className="home-bottom-bar">
              <div className="home-stats">
                <span className="home-stat">
                  <Building2 size={16} strokeWidth={2.2} />
                  <strong>{EVENT.exhibitorsCount}</strong>
                  <span>Exhibitors</span>
                </span>
                <span className="home-stat-sep" aria-hidden="true" />
                <span className="home-stat">
                  <Users size={16} strokeWidth={2.2} />
                  <strong>{EVENT.visitorsCount}</strong>
                  <span>Business visitors</span>
                </span>
              </div>

              <div className="slide-pills home-slide-pills" role="tablist" aria-label="Expo highlights">
                {HERO_IMAGES.map((img, idx) => {
                  const Icon = SLIDE_ICONS[idx] || Zap;
                  return (
                    <button
                      key={img.src}
                      type="button"
                      role="tab"
                      aria-selected={idx === activeSlide}
                      className={`slide-pill home-pill${idx === activeSlide ? ' is-active' : ''}`}
                      onClick={() => setActiveSlide(idx)}
                    >
                      <Icon size={13} strokeWidth={2.2} />
                      <span>{img.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="home-contact">
              <span>
                <Phone size={14} strokeWidth={2.1} />
                <span>Booking: {EVENT.bookingPhones}</span>
              </span>
              <a href={`mailto:${EVENT.bookingEmail}`}>
                <Mail size={14} strokeWidth={2.1} />
                <span>{EVENT.bookingEmail}</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
