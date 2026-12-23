import crypto from 'node:crypto';
import { Router } from 'express';
import { db } from '../config/firebase.js';
import { requireFirebase } from '../middleware/requireFirebase.js';

const router = Router();
const COLLECTION = 'registrations';

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, keyHex] = storedHash.split(':');
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

function createPassId() {
  const timePart = Date.now().toString(36).toUpperCase().slice(-4);
  const randPart = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `NIMA-${timePart}${randPart}`;
}

function formatRegistrationDate() {
  return new Date().toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function toPublicUser(docData) {
  const { passwordHash: _omitted, ...publicUser } = docData;
  return publicUser;
}

async function createRegistration(req, res, type) {
  const { name, email, phone, org, role, stall, password } = req.body || {};
  const cleanEmail = String(email || '').trim().toLowerCase();
  const cleanName = String(name || '').trim();
  const cleanOrg = String(org || '').trim();
  const cleanPhone = String(phone || '').trim();

  if (!cleanName || !cleanEmail || !cleanPhone || !cleanOrg || !role) {
    return res.status(400).json({ error: 'All required fields must be filled.' });
  }

  if (type === 'Exhibitor' && (!password || String(password).length < 6)) {
    return res
      .status(400)
      .json({ error: 'Password must be at least 6 characters.' });
  }

  const existing = await db
    .collection(COLLECTION)
    .where('email', '==', cleanEmail)
    .get();

  if (existing.docs.some((doc) => doc.data()?.type === type)) {
    return res.status(409).json({
      error: `This email is already registered as ${type === 'Exhibitor' ? 'an exhibitor' : 'an attendee'}.`,
    });
  }

  const passId = createPassId();
  const record = {
    type,
    email: cleanEmail,
    name: cleanName,
    phone: cleanPhone,
    org: cleanOrg,
    role: String(role),
    stall: type === 'Exhibitor' ? String(stall || '') : '',
    id: passId,
    qrData: `NIMA|NIMA POWER 2026|${passId}`,
    date: formatRegistrationDate(),
    createdAt: new Date().toISOString(),
  };

  if (type === 'Exhibitor') {
    record.passwordHash = hashPassword(String(password));
  }

  await db.collection(COLLECTION).doc(record.id).set(record);
  return res.status(201).json({ user: toPublicUser(record) });
}

router.use(requireFirebase);

router.post('/attendee', async (req, res, next) => {
  try {
    return await createRegistration(req, res, 'Visitor');
  } catch (err) {
    next(err);
  }
});

router.post('/exhibitor', async (req, res, next) => {
  try {
    return await createRegistration(req, res, 'Exhibitor');
  } catch (err) {
    next(err);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const cleanEmail = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');

    if (!cleanEmail || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const snapshot = await db
      .collection(COLLECTION)
      .where('email', '==', cleanEmail)
      .get();

    const exhibitorDoc = snapshot.docs.find(
      (doc) => doc.data()?.type === 'Exhibitor'
    );

    if (!exhibitorDoc) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const docData = exhibitorDoc.data();
    if (!verifyPassword(password, docData.passwordHash)) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const scansSnapshot = await exhibitorDoc.ref
      .collection('scans')
      .orderBy('scannedAt', 'desc')
      .get();
    const scans = scansSnapshot.docs.map((doc) => doc.data());

    return res.json({ user: toPublicUser(docData), scans });
  } catch (err) {
    next(err);
  }
});

export default router;
