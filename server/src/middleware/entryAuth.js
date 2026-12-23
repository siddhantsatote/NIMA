import crypto from 'node:crypto';

export const ADMIN_USER = process.env.ENTRY_ADMIN_USER || 'admin';
export const ADMIN_PASS = process.env.ENTRY_ADMIN_PASS || 'admin123';
const TOKEN_SECRET =
  process.env.ENTRY_AUTH_SECRET ||
  process.env.FIREBASE_PRIVATE_KEY ||
  'nima-power-2026-entry-secret';

export function signAdminToken(username) {
  const payload = Buffer.from(
    JSON.stringify({ username, iat: Date.now() })
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', TOKEN_SECRET)
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

export function verifyAdminToken(token) {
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

export function requireAdminAuth(req, res, next) {
  const authHeader = String(req.headers.authorization || '');
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const decoded = verifyAdminToken(token);
  if (!decoded) {
    return res.status(401).json({ error: 'Admin login required.' });
  }
  req.entryAdmin = decoded;
  next();
}
