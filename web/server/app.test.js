import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

process.env.LEADERBOARD_FILE = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'orchard-')), 'l.json');
delete process.env.DATABASE_URL;
const { createApp } = await import('./app.js');
const { openStore } = await import('./store.js');

const good = () => ({
  schema: 'orchard.bench.v1', model: { name: 'Mistral 5 Nano', quant: 'MXFP4' },
  setup: { strategy: 'single', machines: [{ product: 'Mac Studio', chip: 'M3 Ultra', memoryGB: 256 }] },
  performance: { rows: [{ tokensPerSecond: 90, prefillTokensPerSecond: 1200, ttftSeconds: 0.9 }] },
});

test('a submission waits for review, then shows once approved', async (t) => {
  const server = createApp(await openStore(), { adminToken: 'x', perHour: 3 }).listen(0);
  t.after(() => server.close());
  const at = `http://127.0.0.1:${server.address().port}/api`;
  const post = (body) => fetch(`${at}/v1/submissions`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
  const list = async () => (await (await fetch(`${at}/v1/benchmarks`)).json()).results;

  assert.equal((await fetch(at)).status, 200);
  const made = await post(good());
  assert.equal(made.status, 202);
  const { id } = await made.json();
  assert.match(id, /^[a-z2-9]{10}$/);
  assert.equal((await list()).length, 0);
  assert.equal((await fetch(`${at}/v1/admin/${id}/published`, { method: 'POST' })).status, 401);
  assert.equal((await fetch(`${at}/v1/admin/${id}/published`, { method: 'POST', headers: { authorization: 'Bearer x' } })).status, 200);
  assert.equal((await list())[0].tps, 90);

  assert.equal((await post({ ...good(), schema: 'nope' })).status, 400);
  const bad = good(); bad.model.name = '<script>';
  assert.equal((await post(bad)).status, 400);
  await post(good()); await post(good());
  assert.equal((await post(good())).status, 429);
  assert.equal((await fetch(`${at}/nope`)).status, 404);
});
