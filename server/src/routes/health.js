import { Router } from 'express';
import { firebaseInitError, isFirebaseConfigured } from '../config/firebase.js';

const router = Router();

router.get('/', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'nima-registration-server',
    firebaseAdminConnected: isFirebaseConfigured,
    ...(firebaseInitError ? { firebaseInitError } : {}),
    timestamp: new Date().toISOString(),
  });
});

export default router;
