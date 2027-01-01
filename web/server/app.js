import crypto from 'node:crypto';
import express from 'express';
import { parseSubmission } from './submission.js';

const ALPHABET = 'abcdefghijklmnopqrstuvwxyz23456789';
const newId = () => Array.from({ length: 10 }, () => ALPHABET[crypto.randomInt(ALPHABET.length)]).join('');
const sameToken = (a, b) => {
  const h = (s) => crypto.createHash('sha256').update(s).digest();
  return crypto.timingSafeEqual(h(a), h(b));
};

export function createApp(store, { adminToken = '', perHour = 10 } = {}) {
  const app = express();
  const seen = new Map();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use('/api', express.json({ limit: '256kb' }));

  app.get(['/api', '/api/health'], (_req, res) => res.json({ ok: true, store: store.kind }));
  app.get('/api/v1/benchmarks', async (_req, res) => res.json({ results: await store.published() }));

  app.post('/api/v1/submissions', async (req, res) => {
    const now = Date.now();
    for (const [ip, times] of seen) if (times.at(-1) < now - 3600e3) seen.delete(ip);
    const mine = (seen.get(req.ip) || []).filter((t) => t > now - 3600e3);
    if (mine.length >= perHour) {
      return res.status(429).json({ error: 'rate_limited', message: 'Too many submissions from here. Try again later.', retryAfter: 3600 });
    }
    const parsed = parseSubmission(req.body);
    if (parsed.error) return res.status(400).json({ error: 'schema_invalid', message: parsed.error });
    seen.set(req.ip, [...mine, now]);
    const id = newId();
    await store.add({ id, status: 'review', entry: parsed.entry });
    res.status(202).json({ id, status: 'review' });
  });

  const admin = (req, res, next) => {
    const given = (req.get('authorization') || '').replace(/^Bearer /, '');
    if (!adminToken || !sameToken(given, adminToken)) return res.status(401).json({ error: 'unauthorized' });
    next();
  };
  app.get('/api/v1/admin/pending', admin, async (_req, res) => res.json({ results: await store.pending() }));
  app.post('/api/v1/admin/:id/:status', admin, async (req, res) => {
    if (!['published', 'refused'].includes(req.params.status)) return res.status(400).json({ error: 'bad_status' });
    res.status(await store.setStatus(req.params.id, req.params.status) ? 200 : 404).json({ id: req.params.id, status: req.params.status });
  });

  app.use('/api', (_req, res) => res.status(404).json({ error: 'not_found' }));
  app.use('/api', (err, _req, res, _next) => {
    const status = err.status >= 400 && err.status < 500 ? err.status : 500;
    if (status === 500) console.error(err);
    res.status(status).json({ error: status === 500 ? 'server_error' : 'bad_request' });
  });
  return app;
}
