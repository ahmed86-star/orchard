import fs from 'node:fs/promises';
import path from 'node:path';

const FILE = process.env.LEADERBOARD_FILE || path.resolve('data/leaderboard.json');

async function pgStore(url) {
  const { default: pg } = await import('pg');
  const pool = new pg.Pool({ connectionString: url, max: 4 });
  await pool.query(`create table if not exists submissions (
    id text primary key, status text not null, created_at timestamptz not null default now(), entry jsonb not null)`);
  return {
    kind: 'postgres',
    async add(row) { await pool.query('insert into submissions (id,status,entry) values ($1,$2,$3)', [row.id, row.status, row.entry]); },
    async published() {
      const r = await pool.query("select id,created_at,entry from submissions where status='published' order by created_at desc limit 500");
      return r.rows.map((x) => ({ id: x.id, createdAt: x.created_at, ...x.entry }));
    },
    async pending() { return (await pool.query("select id,entry from submissions where status='review' limit 200")).rows; },
    async setStatus(id, status) { return (await pool.query('update submissions set status=$2 where id=$1', [id, status])).rowCount > 0; },
  };
}

function fileStore() {
  let queue = Promise.resolve();
  const read = async () => {
    try { return JSON.parse(await fs.readFile(FILE, 'utf8')); } catch (e) { if (e.code === 'ENOENT') return []; throw e; }
  };
  const change = (fn) => {
    const next = queue.then(async () => {
      const rows = await read();
      const result = fn(rows);
      await fs.mkdir(path.dirname(FILE), { recursive: true });
      await fs.writeFile(FILE + '.tmp', JSON.stringify(rows));
      await fs.rename(FILE + '.tmp', FILE);
      return result;
    });
    queue = next.catch(() => {});
    return next;
  };
  return {
    kind: 'file',
    add: (row) => change((rows) => { rows.push({ ...row, createdAt: new Date().toISOString() }); }),
    published: async () => (await read()).filter((r) => r.status === 'published').reverse().slice(0, 500)
      .map((r) => ({ id: r.id, createdAt: r.createdAt, ...r.entry })),
    pending: async () => (await read()).filter((r) => r.status === 'review').map(({ id, entry }) => ({ id, entry })),
    setStatus: (id, status) => change((rows) => {
      const row = rows.find((r) => r.id === id);
      if (row) row.status = status;
      return !!row;
    }),
  };
}

export const openStore = () => (process.env.DATABASE_URL ? pgStore(process.env.DATABASE_URL) : fileStore());
