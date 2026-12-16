import { fetchApi } from './api.js';

const DEMO_STORAGE_KEY = 'nima-demo';

export function readDemoStore() {
  try {
    return JSON.parse(localStorage.getItem(DEMO_STORAGE_KEY)) || { users: [] };
  } catch {
    return { users: [] };
  }
}

export function saveDemoStore(store) {
  try {
    localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Ignore storage quota or private mode failures
  }
}

async function hashLocalPassword(value) {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return [...new Uint8Array(digest)]
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function shouldFallbackToDemo(err) {
  if (import.meta.env.PROD) {
    return false;
  }
  return (
    err?.name === 'TypeError' ||
    (err?.status === 503 && err?.code === 'FIREBASE_NOT_CONFIGURED')
  );
}

async function registerLocally(payload, type) {
  const store = readDemoStore();
  const email = payload.email.trim().toLowerCase();

  if (store.users.some((u) => u.type === type && u.email === email)) {
    throw new Error('This email is already registered on this device.');
  }

  const user = {
    type,
    email,
    name: payload.name.trim(),
    phone: payload.phone ? payload.phone.trim() : '',
    org: payload.org.trim(),
    role: payload.role,
    stall: type === 'Exhibitor' ? payload.stall || '' : '',
    id: `DEMO-${Date.now().toString(36).toUpperCase().slice(-6)}`,
    date: new Date().toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }),
  };

  if (type === 'Exhibitor' && payload.password) {
    user.hash = await hashLocalPassword(`${email}|${payload.password}`);
  }

  store.users.push(user);
  saveDemoStore(store);

  const { hash: _omitted, ...publicUser } = user;
  return { user: publicUser, isDemo: true };
}

async function loginLocally(emailInput, password) {
  const store = readDemoStore();
  const email = emailInput.trim().toLowerCase();
  const found = store.users.find(
    (u) => u.type === 'Exhibitor' && u.email === email
  );

  if (!found || found.hash !== (await hashLocalPassword(`${email}|${password}`))) {
    throw new Error(
      'Email or password is wrong. Local demo mode only knows accounts created on this device.'
    );
  }

  const { hash: _omitted, ...publicUser } = found;
  let scans = [];
  try {
    const map = JSON.parse(localStorage.getItem('nima-demo-scans')) || {};
    if (Array.isArray(map[publicUser.id])) scans = map[publicUser.id];
  } catch {
    scans = [];
  }
  return { user: publicUser, scans, isDemo: true };
}

export async function registerAttendee(payload) {
  try {
    const data = await fetchApi('/api/registrations/attendee', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return { user: data.user, isDemo: false };
  } catch (err) {
    if (shouldFallbackToDemo(err)) {
      return registerLocally(payload, 'Visitor');
    }
    throw err;
  }
}

export async function registerExhibitor(payload) {
  try {
    const data = await fetchApi('/api/registrations/exhibitor', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return { user: data.user, isDemo: false };
  } catch (err) {
    if (shouldFallbackToDemo(err)) {
      return registerLocally(payload, 'Exhibitor');
    }
    throw err;
  }
}

export async function loginExhibitor({ email, password }) {
  try {
    const data = await fetchApi('/api/registrations/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    return { user: data.user, scans: data.scans || [], isDemo: false };
  } catch (err) {
    if (shouldFallbackToDemo(err)) {
      return loginLocally(email, password);
    }
    throw err;
  }
}
