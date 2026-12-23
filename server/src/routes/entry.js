import { Router } from 'express';
import { db } from '../config/firebase.js';
import {
  ADMIN_PASS,
  ADMIN_USER,
  requireAdminAuth,
  signAdminToken,
} from '../middleware/entryAuth.js';
import { requireFirebase } from '../middleware/requireFirebase.js';
import { buildScanRecord, extractPassId } from '../utils/passHelpers.js';

const router = Router();
const REGISTRATIONS_COLLECTION = 'registrations';
const ENTRY_SCANS_COLLECTION = 'entry_scans';

router.use(requireFirebase);

router.post('/login', async (req, res, next) => {
  try {
    const username = String(req.body?.username || '').trim();
    const password = String(req.body?.password || '');

    if (username !== ADMIN_USER || password !== ADMIN_PASS) {
      return res.status(401).json({ error: 'Invalid admin username or password.' });
    }

    const token = signAdminToken(username);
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

router.get('/scans', requireAdminAuth, async (_req, res, next) => {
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

router.post('/scan', requireAdminAuth, async (req, res, next) => {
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
