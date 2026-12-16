import * as XLSX from 'xlsx';
import { fetchApi } from './api.js';
import { readDemoStore, shouldFallbackToDemo } from './registrationService.js';

const DEMO_SCANS_KEY = 'nima-demo-scans';

export function extractPassId(rawInput) {
  const trimmed = String(rawInput || '').trim();
  if (!trimmed) return '';
  if (trimmed.includes('|')) {
    const parts = trimmed
      .split('|')
      .map((part) => part.trim())
      .filter(Boolean);
    return parts[parts.length - 1] || '';
  }
  return trimmed;
}

function readDemoScansMap() {
  try {
    return JSON.parse(localStorage.getItem(DEMO_SCANS_KEY)) || {};
  } catch {
    return {};
  }
}

function saveDemoScansMap(map) {
  try {
    localStorage.setItem(DEMO_SCANS_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota errors
  }
}

function listLocalScans(exhibitorId) {
  const map = readDemoScansMap();
  return Array.isArray(map[exhibitorId]) ? map[exhibitorId] : [];
}

function saveLocalScan(exhibitorId, qrData) {
  const passId = extractPassId(qrData).toUpperCase();
  if (!passId) {
    throw new Error('Invalid pass QR code or Pass ID.');
  }

  const store = readDemoStore();
  const attendee = store.users.find(
    (u) => String(u.id || '').toUpperCase() === passId
  );

  if (!attendee) {
    throw new Error(
      `No attendee found for Pass ID "${passId}". Register an attendee on this device first.`
    );
  }

  const scan = {
    passId: attendee.id,
    name: attendee.name,
    email: attendee.email,
    phone: attendee.phone || '—',
    org: attendee.org,
    role: attendee.role,
    type: attendee.type,
    registeredDate: attendee.date,
    scannedAt: new Date().toISOString(),
  };

  const map = readDemoScansMap();
  const existing = Array.isArray(map[exhibitorId]) ? map[exhibitorId] : [];
  const filtered = existing.filter((item) => item.passId !== scan.passId);
  map[exhibitorId] = [scan, ...filtered];
  saveDemoScansMap(map);

  return scan;
}

export async function fetchExhibitorScans(exhibitorId, isDemo) {
  if (isDemo) {
    return listLocalScans(exhibitorId);
  }
  try {
    const data = await fetchApi(`/api/exhibitor/scans/${encodeURIComponent(exhibitorId)}`);
    return data.scans || [];
  } catch (err) {
    if (shouldFallbackToDemo(err)) {
      return listLocalScans(exhibitorId);
    }
    throw err;
  }
}

export async function scanAttendeePass(exhibitorId, qrData, isDemo) {
  if (isDemo) {
    return { scan: saveLocalScan(exhibitorId, qrData), isDemo: true };
  }
  try {
    const data = await fetchApi('/api/exhibitor/scan', {
      method: 'POST',
      body: JSON.stringify({ exhibitorId, qrData }),
    });
    return { scan: data.scan, isDemo: false };
  } catch (err) {
    if (shouldFallbackToDemo(err)) {
      return { scan: saveLocalScan(exhibitorId, qrData), isDemo: true };
    }
    throw err;
  }
}

export function exportScansToExcel(scans, exhibitor) {
  const rows = scans.map((scan, index) => ({
    'Sr. No.': index + 1,
    'Pass ID': scan.passId,
    'Full Name': scan.name,
    Email: scan.email,
    'Mobile Number': scan.phone || '—',
    'Company / College': scan.org,
    'Role / Category': scan.role,
    'Pass Type': scan.type || 'Visitor',
    'Registered On': scan.registeredDate || '',
    'Scanned At': scan.scannedAt
      ? new Date(scan.scannedAt).toLocaleString('en-IN')
      : '',
  }));

  const worksheet = XLSX.utils.json_to_sheet(rows);
  worksheet['!cols'] = [
    { wch: 8 },
    { wch: 14 },
    { wch: 24 },
    { wch: 28 },
    { wch: 16 },
    { wch: 26 },
    { wch: 22 },
    { wch: 12 },
    { wch: 15 },
    { wch: 22 },
  ];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Attendee Scans');

  const safeOrg = String(exhibitor?.org || 'exhibitor')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

  XLSX.writeFile(workbook, `nima-power-2026-scans-${safeOrg || 'leads'}.xlsx`);
}
