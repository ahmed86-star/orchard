# Run modes

**Auto** is the right choice for most people. Pick a mode yourself when you want to compare.

| Mode | What it does | Good for |
| --- | --- | --- |
| Single | One Mac holds the whole model | Models that fit on your best Mac |
| Pipeline | Each Mac holds some of the layers, in order | Fitting a model that no single Mac can hold |
| Tensor | Every Mac works on each layer at once, with shares sized to its memory and speed | Speed on large models over Thunderbolt |
| Co-Prefill | Macs read the prompt together, then one writes the answer | Long prompts, such as coding agents |

## When a model is bigger than memory

Orchard can keep part of the model on the SSD and read experts as they're needed. It's slower, but it lets a 64 GB Mac run Mistral 5 Nano.

## If a Mac drops out

If a Mac sleeps or disconnects, Pipeline and Co-Prefill runs shrink to the Macs that are left, as long as the model still fits. A Tensor run survives losing one of several cables. Losing a whole Mac can end it when the model is split across them.

A Mac that returns doesn't rejoin the run on its own. Launch again to include it.
