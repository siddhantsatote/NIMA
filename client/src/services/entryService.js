import { fetchApi } from './api.js';
import { extractPassId } from './exhibitorService.js';
import { readDemoStore, shouldFallbackToDemo } from './registrationService.js';

const DEMO_ENTRY_KEY = 'nima-demo-entry-scans';

function readDemoEntryScans() {
  try {
    const parsed = JSON.parse(localStorage.getItem(DEMO_ENTRY_KEY));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveDemoEntryScans(scans) {
  try {
    localStorage.setItem(DEMO_ENTRY_KEY, JSON.stringify(scans));
  } catch {
    // Ignore storage quota errors
  }
}

function loginEntryLocally(username, password) {
  if (username.trim() !== 'admin' || password !== 'admin123') {
    throw new Error('Invalid admin username or password.');
  }
  return {
    admin: { username: 'admin' },
    token: 'demo-entry-token',
    scans: readDemoEntryScans(),
    isDemo: true,
  };
}

function scanEntryLocally(qrData) {
  const passId = extractPassId(qrData).toUpperCase();
  if (!passId) {
    throw new Error('QR code or Pass ID is required.');
  }

  const store = readDemoStore();
  const attendee = store.users.find(
    (u) => String(u.id || '').toUpperCase() === passId
  );

  if (!attendee) {
    throw new Error(`No registered pass found for ID "${passId}".`);
  }

  const existing = readDemoEntryScans();
  const priorCount = existing.filter((s) => s.passId === attendee.id).length;

  const scan = {
    scanId: `${attendee.id}-${Date.now()}`,
    passId: attendee.id,
    name: attendee.name,
    email: attendee.email,
    phone: attendee.phone || '—',
    org: attendee.org,
    role: attendee.role,
    stall: attendee.stall || '',
    type: attendee.type || 'Visitor',
    registeredDate: attendee.date || '',
    scannedAt: new Date().toISOString(),
    scannedBy: 'admin',
    entryNumber: priorCount + 1,
    alreadyCheckedIn: priorCount > 0,
  };

  saveDemoEntryScans([scan, ...existing]);
  return { scan, isDemo: true };
}

export async function loginEntryAdmin({ username, password }) {
  try {
    const data = await fetchApi('/api/entry/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
    return {
      admin: data.admin,
      token: data.token,
      scans: data.scans || [],
      isDemo: false,
    };
  } catch (err) {
    if (shouldFallbackToDemo(err)) {
      return loginEntryLocally(username, password);
    }
    throw err;
  }
}

export async function fetchEntryScans(token, isDemo) {
  if (isDemo) {
    return readDemoEntryScans();
  }
  try {
    const data = await fetchApi('/api/entry/scans', {
      headers: { Authorization: `Bearer ${token}` },
    });
    return data.scans || [];
  } catch (err) {
    if (shouldFallbackToDemo(err)) {
      return readDemoEntryScans();
    }
    throw err;
  }
}

export async function scanEntryPass(token, qrData, isDemo) {
  if (isDemo) {
    return scanEntryLocally(qrData);
  }
  try {
    const data = await fetchApi('/api/entry/scan', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({ qrData }),
    });
    return { scan: data.scan, isDemo: false };
  } catch (err) {
    if (shouldFallbackToDemo(err)) {
      return scanEntryLocally(qrData);
    }
    throw err;
  }
}
