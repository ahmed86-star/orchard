# Quickstart

1. **Add your Macs.** Open **Add machines** and use SSH, AirDrop or a 6-digit code.
2. **Download a model.** **Models > Downloads** shows what fits on your Macs.
3. **Launch it.** Leave the mode on **Auto** and Orchard picks how to split the model.
4. **Connect your tools** to `http://localhost:47300/v1`.

## Send your first request

List the loaded model, then use its name:

```sh
curl -s http://localhost:47300/v1/models

curl http://localhost:47300/v1/chat/completions \
  -H 'Content-Type: application/json' \
  -d '{"model": "<model-id>", "messages": [{"role": "user", "content": "Hello"}]}'
```

## From another device

Use `http://orchard.local:47300/v1`. Once your Macs are in a cluster, other devices must send the cluster's API key. You'll find it in the Cluster panel.

## Use it with Claude Code

```sh
export ANTHROPIC_BASE_URL="http://127.0.0.1:47300"
export ANTHROPIC_AUTH_TOKEN="orchard-local"
export ANTHROPIC_MODEL="<model-id>"
claude
```

Setup for Codex, Pi and OpenCode is in [CLIENTS.md](https://github.com/ahmed86-star/orchard/blob/main/engine/docs/CLIENTS.md).
