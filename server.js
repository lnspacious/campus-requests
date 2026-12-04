import { createApp } from './app.js';
import { createStore } from './database.js';

if (!process.env.DATABASE_URL) {
  console.error('Set DATABASE_URL to your managed PostgreSQL connection string before starting.');
  process.exit(1);
}
const store = createStore(process.env.DATABASE_URL);
try { await store.init(); }
catch { console.error('Database initialization failed. Check DATABASE_URL, TLS, and database access.'); await store.close(); process.exit(1); }
const server = createApp(store).listen(process.env.PORT || 3000, '0.0.0.0', () => console.log('Campus Requests is ready.'));
for (const signal of ['SIGTERM', 'SIGINT']) process.on(signal, () => {
  server.close(async () => { await store.close(); process.exit(0); });
  setTimeout(() => process.exit(1), 10000).unref();
});
