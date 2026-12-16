import { LOGO_SRC } from '../config/event.js';

export function FullscreenLayout({
  children,
  navActions,
  footerNote,
  narrow = false,
}) {
  return (
    <div className="dashboard-screen">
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
          {navActions && <div className="dash-nav-actions">{navActions}</div>}
        </div>
      </header>

      <main
        className={`dashboard-content${narrow ? ' form-screen-content' : ''}`}
      >
        {children}
        {footerNote && <p className="demo dash-demo">{footerNote}</p>}
      </main>
    </div>
  );
}
