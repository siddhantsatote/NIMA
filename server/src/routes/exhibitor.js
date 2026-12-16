import { Router } from 'express';
import { db } from '../config/firebase.js';
import { requireFirebase } from '../middleware/requireFirebase.js';

const router = Router();
const COLLECTION = 'registrations';

function extractPassId(rawInput) {
  const trimmed = String(rawInput || '').trim();
  if (!trimmed) return '';
  if (trimmed.includes('|')) {
    const parts = trimmed.split('|').map((p) => p.trim()).filter(Boolean);
    return parts[parts.length - 1] || '';
  }
  return trimmed;
}

router.use(requireFirebase);

router.get('/scans/:exhibitorId', async (req, res, next) => {
  try {
    const exhibitorId = String(req.params.exhibitorId || '').trim();
    if (!exhibitorId) {
      return res.status(400).json({ error: 'Exhibitor ID is required.' });
    }

    const snapshot = await db
      .collection(COLLECTION)
      .doc(exhibitorId)
      .collection('scans')
      .orderBy('scannedAt', 'desc')
      .get();

    const scans = snapshot.docs.map((doc) => doc.data());
    return res.json({ scans });
  } catch (err) {
    next(err);
  }
});

router.post('/scan', async (req, res, next) => {
  try {
    const exhibitorId = String(req.body?.exhibitorId || '').trim();
    const passId = extractPassId(req.body?.qrData).toUpperCase();

    if (!exhibitorId || !passId) {
      return res.status(400).json({ error: 'Exhibitor ID and QR/Pass ID are required.' });
    }

    const attendeeSnap = await db.collection(COLLECTION).doc(passId).get();
    if (!attendeeSnap.exists) {
      return res.status(404).json({
        error: `No registered attendee found for Pass ID "${passId}".`,
      });
    }

    const attendee = attendeeSnap.data();
    const scanRecord = {
      passId: attendee.id || passId,
      name: attendee.name || '',
      email: attendee.email || '',
      phone: attendee.phone || '',
      org: attendee.org || '',
      role: attendee.role || '',
      type: attendee.type || 'Visitor',
      registeredDate: attendee.date || '',
      scannedAt: new Date().toISOString(),
    };

    await db
      .collection(COLLECTION)
      .doc(exhibitorId)
      .collection('scans')
      .doc(scanRecord.passId)
      .set(scanRecord);

    return res.json({ scan: scanRecord });
  } catch (err) {
    next(err);
  }
});

export default router;
