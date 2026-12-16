import { db, isFirebaseConfigured } from '../config/firebase.js';

/**
 * Guard routes that require Firebase Admin Firestore to be initialized.
 */
export function requireFirebase(_req, res, next) {
  if (!isFirebaseConfigured || !db) {
    return res.status(503).json({
      error: 'Firebase Admin SDK is not configured on the server.',
      code: 'FIREBASE_NOT_CONFIGURED',
    });
  }
  next();
}
