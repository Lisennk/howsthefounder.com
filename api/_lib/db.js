// Anonymous response storage.
//
// With DATABASE_URL set, responses go to Postgres (table auto-created).
// Without it, an in-memory store keeps the app functional — per-instance and
// non-persistent, which is fine for local dev and acceptable as a degraded
// mode in production.

import pg from "pg";

const MAX_AGGREGATED_ROWS = 5000;

let pool = null;
let tableReady = null;
const memoryStore = new Map();

function getPool() {
  if (!process.env.DATABASE_URL) return null;
  if (!pool) {
    pool = new pg.Pool({
      connectionString: process.env.DATABASE_URL,
      max: 3,
      ssl: process.env.DATABASE_URL.includes("localhost") ? false : { rejectUnauthorized: false },
    });
  }
  return pool;
}

async function ensureTable(db) {
  if (!tableReady) {
    tableReady = db.query(`
      CREATE TABLE IF NOT EXISTS responses (
        id BIGSERIAL PRIMARY KEY,
        client_id TEXT UNIQUE NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
        answers JSONB NOT NULL
      )
    `);
  }
  return tableReady;
}

// Upsert keyed by a random, client-generated response id so partial runs are
// saved as the founder goes and later answers replace the same row. The id
// groups one response set; it carries no information about the person.
export async function saveResponse(clientId, answers) {
  const db = getPool();
  if (!db) {
    memoryStore.set(clientId, answers);
    if (memoryStore.size > MAX_AGGREGATED_ROWS) {
      memoryStore.delete(memoryStore.keys().next().value);
    }
    return;
  }
  await ensureTable(db);
  await db.query(
    `INSERT INTO responses (client_id, answers) VALUES ($1, $2)
     ON CONFLICT (client_id) DO UPDATE SET answers = EXCLUDED.answers`,
    [clientId, JSON.stringify(answers)]
  );
}

export async function getStats() {
  let rows;
  const db = getPool();
  if (!db) {
    rows = [...memoryStore.values()];
  } else {
    await ensureTable(db);
    const result = await db.query(
      "SELECT answers FROM responses ORDER BY id DESC LIMIT $1",
      [MAX_AGGREGATED_ROWS]
    );
    rows = result.rows.map((r) => r.answers);
  }

  const counts = {};
  for (const answers of rows) {
    for (const [qid, value] of Object.entries(answers)) {
      counts[qid] ??= {};
      counts[qid][value] = (counts[qid][value] ?? 0) + 1;
    }
  }
  return { total: rows.length, counts };
}
