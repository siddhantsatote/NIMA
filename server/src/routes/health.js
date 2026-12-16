import { Router } from 'express';
import { db, firebaseInitError, isFirebaseConfigured } from '../config/firebase.js';

const router = Router();

router.get('/', async (req, res) => {
  if (req.query.warm === '1' && isFirebaseConfigured && db) {
    await db.collection('registrations').limit(1).get().catch(() => {});
  }

  res.json({
    status: 'ok',
    service: 'nima-registration-server',
    firebaseAdminConnected: isFirebaseConfigured,
    ...(firebaseInitError ? { firebaseInitError } : {}),
    timestamp: new Date().toISOString(),
  });
});

export default router;
