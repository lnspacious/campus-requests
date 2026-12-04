import express from 'express';
import { fileURLToPath } from 'node:url';

export function createApp(store) {
  const app = express();
  app.disable('x-powered-by');
  app.use((_req, res, next) => {
    res.set('X-Content-Type-Options', 'nosniff');
    res.set('Content-Security-Policy', "default-src 'self'; style-src 'self'; script-src 'self'; frame-ancestors 'none'; base-uri 'self'");
    next();
  });
  app.use(express.json({ limit: '16kb' }));
  app.get('/api/health', async (_req, res) => {
    try { await store.ping(); res.json({ status: 'ok', database: 'connected' }); }
    catch { res.status(503).json({ error: 'Database unavailable.' }); }
  });
  app.get('/api/items', async (_req, res) => {
    try { res.set('Cache-Control', 'no-store').json({ items: await store.list() }); }
    catch { res.status(503).json({ error: 'Could not load requests. Please try again.' }); }
  });
  app.post('/api/items', async (req, res) => {
    const body = req.body;
    if (!body || Array.isArray(body) || typeof body !== 'object') return res.status(400).json({ error: 'Send a JSON object.' });
    const { category, urgency } = body;
    const title = typeof body.title === 'string' ? body.title.trim() : '';
    const description = typeof body.description === 'string' ? body.description.trim() : '';
    if (title.length < 3 || title.length > 100 || description.length < 10 || description.length > 1000 ||
      !['Facilities', 'Technology', 'Library', 'Other'].includes(category) || !['normal', 'urgent'].includes(urgency)) {
      return res.status(400).json({ error: 'Use a 3–100 character title, a 10–1000 character description, a valid category, and normal or urgent urgency.' });
    }
    // Priority is derived on the server; a client cannot override this rule.
    const priority = urgency === 'urgent' ? 'high' : 'standard';
    try { res.status(201).json({ item: await store.add({ title, category, description, urgency, priority }) }); }
    catch { res.status(503).json({ error: 'Could not save your request. Please try again.' }); }
  });
  app.use('/api', (_req, res) => res.status(404).json({ error: 'API route not found.' }));
  app.use(express.static(fileURLToPath(new URL('./public', import.meta.url))));
  app.use((err, _req, res, _next) => {
    if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Invalid JSON.' });
    if (err.type === 'entity.too.large') return res.status(413).json({ error: 'Request is too large.' });
    res.status(500).json({ error: 'Unexpected server error.' });
  });
  return app;
}
