import fs from 'node:fs';
import path from 'node:path';
import admin from 'firebase-admin';

let firebaseApp = null;

/**
 * Initialize Firebase Admin SDK from a service account file or environment variables.
 * Returns null if credentials are not configured yet so local health checks still run.
 */
function initFirebaseAdmin() {
  if (admin.apps.length > 0) {
    return admin.app();
  }

  const serviceAccountPath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH;
  if (serviceAccountPath) {
    const resolvedPath = path.resolve(process.cwd(), serviceAccountPath);
    if (fs.existsSync(resolvedPath)) {
      const serviceAccount = JSON.parse(fs.readFileSync(resolvedPath, 'utf8'));
      return admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
      });
    }
  }

  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n');

  if (projectId && clientEmail && privateKey) {
    return admin.initializeApp({
      credential: admin.credential.cert({
        projectId,
        clientEmail,
        privateKey,
      }),
    });
  }

  console.warn(
    '[firebase] Admin SDK not initialized: add server/serviceAccountKey.json or set FIREBASE_* env vars.'
  );
  return null;
}

firebaseApp = initFirebaseAdmin();

export const isFirebaseConfigured = Boolean(firebaseApp);
export const db = firebaseApp ? admin.firestore() : null;
export const auth = firebaseApp ? admin.auth() : null;
export default admin;
