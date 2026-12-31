# Clients

## The Orchard Provider for OMP and pi (`app/clients/orchard-models.ts`)

`app/clients/orchard-models.ts` registers the `orchard` provider in OMP and pi coding agents, polling Orchard every few seconds so the picker tracks loaded models, blends, and failover across machines without restarting the agent:
- Moves an open session off a stopped model once between turns (preserving `-chat` alias and thinking level) while leaving saved defaults untouched; follows a model without the running mark when the running badge toggles.
- Discovers the serving supervisor locally first, then peers (`ORCHARD_BASE_URL` / `ORCHARD_ORIGIN` override; `ORCHARD_API_KEY` authenticates clustered remote hosts per `docs/CLUSTER.md`).
- Publishes context window, output ceiling, `vision` input capability, and family reasoning levels (`high`/`max` for GLM-5.3 and DeepSeek V4/V4.1; `low`/`medium`/`high` for Qwen3.8; `-chat` disables reasoning).

Install into detected agents with `app/clients/install.sh` (or `omp` / `pi`), backing up prior copies and logging to `~/.orchard/agent-extension.log`. Verify end-to-end with `node app/clients/orchard-models.e2e.mjs [extension.ts]`.

## The DeepSeek Harness (`app/clients/dsh-orchard`)

Cordis plugin installed by `app/clients/install.sh dsh` (from `~/.orchard/dsh-orchard`) that keeps the `orchard` OpenAI-compatible route synced with the local supervisor (reloading stopped models on next request). In the desktop app, install `~/.orchard/dsh-orchard` via **Plugins** in the sidebar and restart.

## Shared CLI Clients

All clients talk only to the supervisor HTTP API and print full usage when invoked with no arguments:
- `app/clients/jw.py` — supervisor control, benchmark, profile, kernel-test, and reach CLI (`python3 app/clients/jw.py` lists all subcommands).
- `app/clients/nll.py` — per-token logprob and mean NLL via `score_continuation`.
- `app/clients/jcurl` — `curl` wrapper resolving `~/.orchard/port` (`ORCHARD_PORT`) and attaching `ORCHARD_API_KEY`.
- `app/clients/xtable.py` / `app/clients/gpu_busy.py` — decode `xctrace export` tables and Metal GPU busy intervals.
