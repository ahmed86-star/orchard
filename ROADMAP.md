# Roadmap

These are planned, not built, unless a line says otherwise. Smart Planner and Model Hub come first.

## 1. Smart Planner

Simulate every run mode on the current Macs, pick the fastest, and re-plan when a Mac joins or leaves.

Start from `engine/supervisor/planner.c`, which already sizes shares and picks a mode. `docs/NODE_LOSS.md` says a returning Mac never silently rejoins a run, so live re-planning needs a decision there.

## 2. Model Hub

Find compatible GGUF and MLX models on Hugging Face, see if they fit, and install them in one click.

The engine loads specific model families (`SUPPORT_MATRIX.md`), so most GGUF files won't run. MLX needs a converter.

## 3. Support 16 to 32 GB Macs

Make small Macs useful with smaller quantized models and SSD streaming.

The smallest supported model today is 51 GiB on disk and needs 64 GB. This probably needs a new, smaller model family.

## 4. Linux and NVIDIA workers

Let a Linux PC with an NVIDIA GPU join for prefill or extra experts.

Metal is the only inference backend. This needs a CUDA backend and a Linux build of the supervisor, so it is the largest item here.

## 5. iPhone and iPad companion

Watch the cluster, chat with the model and wake sleeping Macs from a phone.

`mobile/` holds a starter with a Mac list and non-streaming chat.

## 6. Chat with local folders and PDFs

Ask questions about local files using a private index kept on the cluster.

Needs an embedding model that runs locally and a place to store vectors.

## 7. Agent mode and MCP server

A built-in coding agent, plus an MCP server for Claude Code, Cursor and other tools.

The app already bundles the `omp` coding agent (`app/clients/`). The MCP server is the new part.

## 8. Heat, battery and power aware scheduling

Balance work by temperature, battery level and power draw.

macOS limits which sensors an app can read. Check that before designing the schedule.

## 9. Team mode

Share a cluster with separate API keys, usage limits and a request queue.

Today a cluster has one API key. See `engine/supervisor/access.c` and `docs/CLUSTER.md`.

## 10. Benchmarks 2.0

A public leaderboard and one-click comparisons with exo, Jucee and llama.cpp.

`web/server/` has the leaderboard API with manual review. The app needs its address through `ORCHARD_BENCH_URL`.
