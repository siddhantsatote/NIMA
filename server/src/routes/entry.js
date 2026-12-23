import crypto from 'node:crypto';
import { Router } from 'express';
import { db } from '../config/firebase.js';
import { requireFirebase } from '../middleware/requireFirebase.js';
import { buildScanRecord, extractPassId } from '../utils/passHelpers.js';

const router = Router();
const REGISTRATIONS_COLLECTION = 'registrations';
const ENTRY_SCANS_COLLECTION = 'entry_scans';

const ADMIN_USER = process.env.ENTRY_ADMIN_USER || 'admin';
const ADMIN_PASS = process.env.ENTRY_ADMIN_PASS || 'admin123';
const TOKEN_SECRET =
  process.env.ENTRY_AUTH_SECRET ||
  process.env.FIREBASE_PRIVATE_KEY ||
  'nima-power-2026-entry-secret';

function signEntryToken(username) {
  const payload = Buffer.from(
    JSON.stringify({ username, iat: Date.now() })
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', TOKEN_SECRET)
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

function verifyEntryToken(token) {
  if (!token || !token.includes('.')) return null;
  const [payload, sig] = token.split('.');
  const expected = crypto
    .createHmac('sha256', TOKEN_SECRET)
    .update(payload)
    .digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) return null;
  try {
    return JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
  } catch {
    return null;
  }
}

function requireEntryAuth(req, res, next) {
  const authHeader = String(req.headers.authorization || '');
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const decoded = verifyEntryToken(token);
  if (!decoded) {
    return res.status(401).json({ error: 'Entry gate login required.' });
  }
  req.entryAdmin = decoded;
  next();
}

router.use(requireFirebase);

router.post('/login', async (req, res, next) => {
  try {
    const username = String(req.body?.username || '').trim();
    const password = String(req.body?.password || '');

    if (username !== ADMIN_USER || password !== ADMIN_PASS) {
      return res.status(401).json({ error: 'Invalid admin username or password.' });
    }

    const token = signEntryToken(username);
    const snapshot = await db
      .collection(ENTRY_SCANS_COLLECTION)
      .orderBy('scannedAt', 'desc')
      .limit(50)
      .get();
    const scans = snapshot.docs.map((doc) => ({
      scanId: doc.id,
      ...doc.data(),
    }));

    return res.json({
      admin: { username },
      token,
      scans,
    });
  } catch (err) {
    next(err);
  }
});

router.get('/scans', requireEntryAuth, async (_req, res, next) => {
  try {
    const snapshot = await db
      .collection(ENTRY_SCANS_COLLECTION)
      .orderBy('scannedAt', 'desc')
      .limit(100)
      .get();
    const scans = snapshot.docs.map((doc) => ({
      scanId: doc.id,
      ...doc.data(),
    }));
    return res.json({ scans });
  } catch (err) {
    next(err);
  }
});

router.post('/scan', requireEntryAuth, async (req, res, next) => {
  try {
    const passId = extractPassId(req.body?.qrData).toUpperCase();
    if (!passId) {
      return res.status(400).json({ error: 'QR code or Pass ID is required.' });
    }

    const [attendeeSnap, priorScansSnap] = await Promise.all([
      db.collection(REGISTRATIONS_COLLECTION).doc(passId).get(),
      db
        .collection(ENTRY_SCANS_COLLECTION)
        .where('passId', '==', passId)
        .get(),
    ]);

    if (!attendeeSnap.exists) {
      return res.status(404).json({
        error: `No registered pass found for ID "${passId}".`,
      });
    }

    const priorCount = priorScansSnap.size;
    const entryRecord = {
      ...buildScanRecord(attendeeSnap.data(), passId),
      scannedBy: req.entryAdmin?.username || 'admin',
      entryNumber: priorCount + 1,
      alreadyCheckedIn: priorCount > 0,
    };

    const docRef = await db.collection(ENTRY_SCANS_COLLECTION).add(entryRecord);
    const saved = { scanId: docRef.id, ...entryRecord };

    return res.status(201).json({ scan: saved });
  } catch (err) {
    next(err);
  }
});

export default router;
