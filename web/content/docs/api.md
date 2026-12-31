# API reference

Orchard serves the loaded model at one address: `http://localhost:47300`.

| Endpoint | Format |
| --- | --- |
| `GET /v1/models` | OpenAI model list |
| `POST /v1/chat/completions` | OpenAI Chat Completions |
| `POST /v1/responses` | OpenAI Responses |
| `POST /v1/messages` | Anthropic Messages |

OpenAI clients use the address with `/v1`. Anthropic clients use it without.

## Keys

On the same Mac, no key is needed. From another device, a clustered Orchard expects its API key:

```sh
curl http://orchard.local:47300/v1/models -H "Authorization: Bearer $ORCHARD_API_KEY"
```

## Send a benchmark to the leaderboard

In the app, export a finished run as **Shareable JSON**, then post it to this website:

```sh
curl -X POST "$ORCHARD_SITE/api/v1/submissions" \
  -H 'Content-Type: application/json' --data-binary @result.json
```

`ORCHARD_SITE` is the address of this website. The reply carries an `id` and `"status": "review"`. A person approves each result before it is listed. We keep the model, mode, Mac models, memory and average speeds, and drop everything else in the file.

`GET /api/v1/benchmarks` returns the approved results.
