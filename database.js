import pg from 'pg';

export function createStore(connectionString) {
  const pool = new pg.Pool({ connectionString, max: 5, connectionTimeoutMillis: 10000, query_timeout: 10000 });
  pool.on('error', () => console.error('Idle database connection failed.'));
  return {
    async init() {
      await pool.query(`CREATE TABLE IF NOT EXISTS requests (
        id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        title VARCHAR(100) NOT NULL,
        category VARCHAR(20) NOT NULL CHECK (category IN ('Facilities', 'Technology', 'Library', 'Other')),
        description VARCHAR(1000) NOT NULL,
        urgency VARCHAR(10) NOT NULL CHECK (urgency IN ('normal', 'urgent')),
        priority VARCHAR(10) NOT NULL CHECK (priority IN ('standard', 'high')),
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )`);
    },
    async list() { return (await pool.query('SELECT * FROM requests ORDER BY created_at DESC, id DESC LIMIT 100')).rows; },
    async add(item) {
      return (await pool.query(`INSERT INTO requests (title, category, description, urgency, priority)
        VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [item.title, item.category, item.description, item.urgency, item.priority])).rows[0];
    },
    async ping() { await pool.query('SELECT 1'); },
    async close() { await pool.end(); }
  };
}
