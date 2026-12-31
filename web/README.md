# Orchard website

React, Vite and Tailwind, with a small Express API for the benchmark leaderboard.

```sh
npm install
npm run dev     # site on 5173, API on 3001
npm test
npm run build && npm start
```

| Variable | Use |
| --- | --- |
| `DATABASE_URL` | Postgres for submissions. Without it they go to `data/leaderboard.json`, which hosts such as Replit Autoscale do not keep |
| `ADMIN_TOKEN` | Lets you approve submissions. Nothing can be approved while it is empty |

Approve a result with `POST /api/v1/admin/<id>/published` and the token as a bearer token. `GET /api/v1/admin/pending` lists what is waiting.

The planner on this site is a rough estimate in `src/lib/planner.js`. The app's own planner is `engine/supervisor/planner.c`.
