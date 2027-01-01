<p align="center"><img src="app/Resources/AppIcon.png" alt="Orchard" width="130"></p>
<h1 align="center">Orchard</h1>
<p align="center"><b>Grow one giant AI out of all your Macs.</b></p>

<p align="center"><a href="https://orchard-ahmed86-star.replit.app">Website</a> · <a href="https://orchard-ahmed86-star.replit.app/docs">Docs</a> · <a href="https://orchard-ahmed86-star.replit.app/dashboard">Demo</a></p>

Orchard joins the Macs you own into one private cluster and runs open models too large for any one of them. It is a fork of [Jucee by Bitnaut](https://github.com/bitnautlabs/jucee).

**Status:** early. The rename and restructure are done, there is no signed release yet, and the features in [`ROADMAP.md`](ROADMAP.md) are planned rather than built.

## What it does

- **Splits one model across Macs of different sizes.** Single, Pipeline, Tensor and Co-Prefill modes, with each Mac's share sized to its memory and measured speed.
- **Uses Thunderbolt 5 RDMA** over every cable you plug in, or your regular network.
- **Recovers when a Mac sleeps or a cable comes loose**, where the model still fits on what is left.
- **Streams from the SSD** when a model is bigger than memory, with prompt caches in memory and on disk.
- **Serves OpenAI and Anthropic APIs** at one address, with vision, tool calls and batching.
- **Stays local.** No telemetry. Benchmark uploads and remote notices are off by default.

## Build it

You need an Apple Silicon Mac on macOS 15 or later, 64 GB of memory, and the Xcode Command Line Tools.

```sh
git clone https://github.com/ahmed86-star/orchard.git
cd orchard
make dmg
open app/Orchard.dmg
```

To sign it, pass your own identity: `make -C app dmg SIGN_ID="Developer ID Application: ..." TEAM_ID=...`

## Connect your tools

Point OpenAI clients at `http://localhost:47300/v1` and Anthropic clients at `http://localhost:47300`. From another device, use `orchard.local`. Setup for Claude Code, Codex, Pi and OpenCode is in [`engine/docs/CLIENTS.md`](engine/docs/CLIENTS.md).

## What's where

| Folder | Contents |
| --- | --- |
| [`engine/`](engine/README.md) | C and Metal inference engine, the C supervisor that runs the cluster, and model recipes |
| [`app/`](app/README.md) | macOS app, the console it shows, client plugins and benchmark data |
| [`mobile/`](mobile/README.md) | iPhone and iPad companion, a starter |
| [`web/`](web/README.md) | Website, docs, demo dashboard and leaderboard API |
| [`docs/`](docs/README.md) | Architecture and contracts |
| `scripts/`, `tests/` | Repository checks and test suites |

## Models

Orchard downloads models from the Jucee project's Hugging Face account, [huggingface.co/jucee](https://huggingface.co/jucee). Sizes and formats are in [`SUPPORT_MATRIX.md`](SUPPORT_MATRIX.md).

## Contributing

See [`CONTRIBUTING.md`](CONTRIBUTING.md). Report security problems privately, as [`SECURITY.md`](SECURITY.md) describes.

## Credits and license

Orchard is Apache 2.0 ([`LICENSE`](LICENSE), [`NOTICE`](NOTICE)), and the engine keeps its MIT license ([`engine/LICENSE`](engine/LICENSE)). Jucee is by Bitnaut, LLC. Its engine began as DwarfStar by Salvatore Sanfilippo and contributors, which builds on llama.cpp and GGML. Other code is credited in [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md). Orchard is not affiliated with or endorsed by Bitnaut.
