import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { createApp } from './app.js';
import { openStore } from './store.js';

const production = process.env.NODE_ENV === 'production';
const port = Number(process.env.PORT) || (production ? 5173 : 3001);
const app = createApp(await openStore(), { adminToken: process.env.ADMIN_TOKEN || '' });

if (production) {
  const dist = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist');
  app.use(express.static(dist, { maxAge: '1h', index: false }));
  app.use((_req, res) => res.sendFile(path.join(dist, 'index.html')));
}
app.listen(port, '0.0.0.0', () => console.log(`Orchard web on ${port}`));
