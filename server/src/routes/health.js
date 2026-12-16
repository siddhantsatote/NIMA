import { Router } from 'express';
import { isFirebaseConfigured } from '../config/firebase.js';

const router = Router();

router.get('/', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'nima-registration-server',
    firebaseAdminConnected: isFirebaseConfigured,
    timestamp: new Date().toISOString(),
  });
});

export default router;
