import app from '../server/src/app.js';

export default function handler(req, res) {
  if (req.url && req.url.startsWith('/api/index.mjs')) {
    const url = new URL(req.url, 'http://localhost');
    const path = url.searchParams.get('__path') || '';
    url.searchParams.delete('__path');
    const qs = url.searchParams.toString();
    req.url = `/api/${path}${qs ? `?${qs}` : ''}`;
  }
  return app(req, res);
}
