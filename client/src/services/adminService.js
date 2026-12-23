import { fetchApi } from './api.js';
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

function getLocalStats() {
  const store = readDemoStore();
  const scans = readDemoEntryScans();
  return {
    totalRegistrations: store.users.length,
    totalCheckIns: scans.length,
  };
}

function searchLocalRegistrations(rawQuery) {
  const q = rawQuery.trim().toLowerCase();
  const store = readDemoStore();
  const scans = readDemoEntryScans();

  return store.users
    .filter((item) => {
      const haystack = [item.name, item.id, item.email, item.phone, item.org]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    })
    .slice(0, 20)
    .map((item) => {
      const matchedScans = scans.filter((s) => s.passId === item.id);
      return {
        id: item.id,
        type: item.type,
        name: item.name,
        email: item.email,
        phone: item.phone || '—',
        org: item.org,
        role: item.role,
        stall: item.stall || '',
        date: item.date || '',
        qrData: `DEMO|NIMA POWER 2026|${item.id}`,
        checkInCount: matchedScans.length,
        lastCheckInAt: matchedScans[0]?.scannedAt || null,
      };
    });
}

export async function loginAdmin({ username, password }) {
  try {
    const data = await fetchApi('/api/admin/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
    return {
      admin: data.admin,
      token: data.token,
      stats: data.stats,
      isDemo: false,
    };
  } catch (err) {
    if (shouldFallbackToDemo(err)) {
      if (username.trim() !== 'admin' || password !== 'admin123') {
        throw new Error('Invalid admin username or password.');
      }
      return {
        admin: { username: 'admin' },
        token: 'demo-entry-token',
        stats: getLocalStats(),
        isDemo: true,
      };
    }
    throw err;
  }
}

export async function fetchAdminStats(token, isDemo) {
  if (isDemo) {
    return getLocalStats();
  }
  try {
    const data = await fetchApi('/api/admin/stats', {
      headers: { Authorization: `Bearer ${token}` },
    });
    return data.stats;
  } catch (err) {
    if (shouldFallbackToDemo(err)) {
      return getLocalStats();
    }
    throw err;
  }
}

export async function searchAttendees(token, query, isDemo) {
  if (isDemo) {
    return searchLocalRegistrations(query);
  }
  try {
    const data = await fetchApi(
      `/api/admin/search?q=${encodeURIComponent(query.trim())}`,
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );
    return data.results || [];
  } catch (err) {
    if (shouldFallbackToDemo(err)) {
      return searchLocalRegistrations(query);
    }
    throw err;
  }
}
