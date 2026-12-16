import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, CheckCircle2, Download, LayoutDashboard } from 'lucide-react';
import { FullscreenLayout } from '../components/FullscreenLayout.jsx';
import { EVENT, HERO_BG_SRC, LOGO_SRC } from '../config/event.js';
import qrcode from '../utils/qrcode.js';

async function renderPassCanvas(canvas, user, isDemo) {
  const ctx = canvas.getContext('2d');
  const logoImg = new Image();
  const artImg = new Image();
  logoImg.src = LOGO_SRC;
  artImg.src = HERO_BG_SRC;

  await Promise.all([
    logoImg.decode(),
    artImg.decode(),
    document.fonts.load('700 40px "Syne"'),
    document.fonts.load('600 24px "Outfit"'),
    document.fonts.load('700 24px "JetBrains Mono"'),
  ]).catch(() => {});

  const drawText = (
    text,
    py,
    size,
    color,
    weight = 600,
    px = 360,
    maxWidth = 640,
    align = 'center',
    family = '"Outfit"'
  ) => {
    ctx.fillStyle = color;
    ctx.textAlign = align;
    let currentSize = size;
    do {
      ctx.font = `${weight} ${currentSize}px ${family},system-ui,sans-serif`;
    } while (ctx.measureText(text).width > maxWidth && --currentSize > 12);
    ctx.fillText(text, px, py);
  };

  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, 720, 1180);

  if (logoImg.width > 0) {
    ctx.drawImage(logoImg, 160, 44, 400, (400 * logoImg.height) / logoImg.width);
  }
  if (artImg.width > 0 && artImg.height > 0) {
    const destW = 720;
    const destH = 200;
    const targetRatio = destW / destH;
    const srcW = artImg.width;
    const srcH = srcW / targetRatio;
    const srcY = Math.max(0, (artImg.height - srcH) / 2);
    ctx.drawImage(artImg, 0, srcY, srcW, srcH, 0, 210, destW, destH);
  }

  ctx.fillStyle = 'rgba(70,14,6,.6)';
  ctx.fillRect(0, 210, 720, 200);

  drawText(EVENT.name, 305, 54, '#fff', 700, 360, 640, 'center', '"Syne"');
  drawText(EVENT.tagline, 358, 25, '#ffd9a0', 700, 360, 640, 'center', '"JetBrains Mono"');
  drawText(user.name, 495, 56, '#23252b', 700, 360, 640, 'center', '"Syne"');
  drawText(user.org, 538, 28, '#6f6a67');

  const gradient = ctx.createLinearGradient(200, 0, 520, 0);
  gradient.addColorStop(0, '#e1251b');
  gradient.addColorStop(1, '#f39229');
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.roundRect(220, 564, 280, 58, 29);
  ctx.fill();
  drawText(user.type.toUpperCase(), 603, 26, '#fff', 700, 360, 260, 'center', '"JetBrains Mono"');

  const cell = (label, value, px, py, maxWidth = 300, valueFamily = '"Outfit"') => {
    drawText(label, py, 20, '#c7400d', 700, px, maxWidth, 'left', '"Outfit"');
    drawText(value, py + 34, 25, '#23252b', 600, px, maxWidth, 'left', valueFamily);
  };

  cell('Event dates', EVENT.dates, 54, 672);
  cell('Registered on', user.date, 430, 672, 250);
  cell('Venue', EVENT.venue, 54, 752, 612);
  cell(user.stall ? 'Stall size' : 'Visitor type', user.stall || user.role, 54, 832);
  cell('Pass ID', user.id, 430, 832, 250, '"JetBrains Mono"');

  const qr = qrcode(0, 'M');
  qr.addData(`${isDemo ? 'DEMO' : 'NIMA'}|${EVENT.name}|${user.id}`);
  qr.make();
  const count = qr.getModuleCount();
  const moduleSize = Math.floor(190 / count);
  const offset = 360 - (count * moduleSize) / 2;
  ctx.fillStyle = '#23252b';
  for (let r = 0; r < count; r++) {
    for (let c = 0; c < count; c++) {
      if (qr.isDark(r, c)) {
        ctx.fillRect(offset + c * moduleSize, 910 + r * moduleSize, moduleSize, moduleSize);
      }
    }
  }

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 1120, 720, 60);
  drawText(
    isDemo ? 'DEMO · NOT VALID FOR ENTRY' : 'NIMA POWER 2026 · ENTRY PASS',
    1159,
    28,
    '#fff',
    800
  );
}

export function PassPage({ user, isDemo, onOpenDashboard }) {
  const canvasRef = useRef(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!canvasRef.current || !user) return;
    let active = true;
    setReady(false);

    renderPassCanvas(canvasRef.current, user, isDemo).then(() => {
      if (active) setReady(true);
    });

    return () => {
      active = false;
    };
  }, [user, isDemo]);

  function handleDownload() {
    if (!canvasRef.current || !user) return;
    const link = document.createElement('a');
    link.href = canvasRef.current.toDataURL();
    link.download = `nima-pass-${user.id}.png`;
    link.click();
  }

  const navActions = (
    <>
      {onOpenDashboard && (
        <button type="button" className="btn alt dash-nav-btn" onClick={onOpenDashboard}>
          <LayoutDashboard size={16} strokeWidth={2.2} />
          <span>Dashboard</span>
        </button>
      )}
      <a className="btn alt dash-nav-btn" href="#home">
        <ArrowLeft size={16} strokeWidth={2.2} />
        <span>Home</span>
      </a>
    </>
  );

  const footerNote = isDemo
    ? 'Local demo mode active. Configure Firebase + start Node.js server to persist registrations.'
    : 'NIMA Power 2026 · Nashik Industries and Manufacturers’ Association';

  return (
    <FullscreenLayout narrow navActions={navActions} footerNote={footerNote}>
      <div className="dashboard-hero form-hero">
        <div>
          <h1 className="dash-title">
            Your pass is <i>ready</i>
          </h1>
          <p className="sub dash-sub">
            {isDemo
              ? 'Demo pass (local browser mode — connect Firebase for live storage).'
              : 'Saved to Firebase. Present this QR pass at the venue.'}
          </p>
        </div>
      </div>

      <div className="pass-layout">
        <canvas
          ref={canvasRef}
          width={720}
          height={1180}
          role="img"
          aria-label="Event pass"
        />
        <div className="stack pass-actions">
          <button className="btn" type="button" onClick={handleDownload} disabled={!ready}>
            <Download size={18} strokeWidth={2.2} />
            <span>Download pass</span>
          </button>
          {onOpenDashboard && (
            <button className="btn alt" type="button" onClick={onOpenDashboard}>
              <LayoutDashboard size={18} strokeWidth={2.1} />
              <span>Open Exhibitor Dashboard</span>
            </button>
          )}
          <a className="btn alt" href="#home">
            <CheckCircle2 size={18} strokeWidth={2.1} />
            <span>Done</span>
          </a>
        </div>
      </div>
    </FullscreenLayout>
  );
}
