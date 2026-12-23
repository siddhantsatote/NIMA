import { Router } from 'express';
import { db } from '../config/firebase.js';
import {
  ADMIN_PASS,
  ADMIN_USER,
  requireAdminAuth,
  signAdminToken,
} from '../middleware/entryAuth.js';
import { requireFirebase } from '../middleware/requireFirebase.js';

const router = Router();
const REGISTRATIONS_COLLECTION = 'registrations';
const ENTRY_SCANS_COLLECTION = 'entry_scans';

async function getDashboardStats() {
  const [regCountSnap, scanCountSnap] = await Promise.all([
    db.collection(REGISTRATIONS_COLLECTION).count().get(),
    db.collection(ENTRY_SCANS_COLLECTION).count().get(),
  ]);

  return {
    totalRegistrations: regCountSnap.data().count || 0,
    totalCheckIns: scanCountSnap.data().count || 0,
  };
}

router.use(requireFirebase);

router.post('/login', async (req, res, next) => {
  try {
    const username = String(req.body?.username || '').trim();
    const password = String(req.body?.password || '');

    if (username !== ADMIN_USER || password !== ADMIN_PASS) {
      return res.status(401).json({ error: 'Invalid admin username or password.' });
    }

    const token = signAdminToken(username);
    const stats = await getDashboardStats();

    return res.json({
      admin: { username },
      token,
      stats,
    });
  } catch (err) {
    next(err);
  }
});

router.get('/stats', requireAdminAuth, async (_req, res, next) => {
  try {
    const stats = await getDashboardStats();
    return res.json({ stats });
  } catch (err) {
    next(err);
  }
});

router.get('/search', requireAdminAuth, async (req, res, next) => {
  try {
    const rawQuery = String(req.query?.q || '').trim().toLowerCase();
    if (!rawQuery) {
      return res.status(400).json({ error: 'Enter a name or Pass ID to search.' });
    }

    const snapshot = await db
      .collection(REGISTRATIONS_COLLECTION)
      .select(
        'id',
        'type',
        'name',
        'email',
        'phone',
        'org',
        'role',
        'stall',
        'date',
        'qrData'
      )
      .get();

    const matched = snapshot.docs
      .map((doc) => doc.data())
      .filter((item) => {
        const haystack = [
          item.name,
          item.id,
          item.email,
          item.phone,
          item.org,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        return haystack.includes(rawQuery);
      })
      .slice(0, 20);

    const enriched = await Promise.all(
      matched.map(async (item) => {
        const checkInSnap = await db
          .collection(ENTRY_SCANS_COLLECTION)
          .where('passId', '==', item.id)
          .get();

        const checkInCount = checkInSnap.size;
        const lastCheckInAt = checkInSnap.docs
          .map((d) => d.data()?.scannedAt)
          .filter(Boolean)
          .sort()
          .pop();

        return {
          ...item,
          qrData: item.qrData || `NIMA|NIMA POWER 2026|${item.id}`,
          checkInCount,
          lastCheckInAt: lastCheckInAt || null,
        };
      })
    );

    return res.json({ results: enriched });
  } catch (err) {
    next(err);
  }
});

export default router;
