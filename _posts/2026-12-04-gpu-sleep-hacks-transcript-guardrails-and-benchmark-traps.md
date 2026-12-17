---
layout: post
title: "GPU sleep hacks, transcript guardrails, and benchmark traps"
date: 2026-12-04
source_draft: "drafts/weaverai_agents_mcp-20261201"
tags: [vllm, devops, benchmarking, llmops, local-ai]
---

Our on-premise AI platform runs self-hosted microservices for local LLMs, document generation, internal search, and speech-to-text, all on our own hardware so internal data stays secure and fast. Most of this stretch was infrastructure work, plus dealing with LLMs that made up facts.

- Cold starts went from 211 seconds to 0.4s. I built a GPU slice manager using vLLM's sleep mode. Wake times are now under 400ms (under a second on the biggest models), and it frees VRAM on idle nodes.
- Qwen 27B kept throwing service timeouts during evaluation. It wasn't the network. The Mamba-hybrid architecture together with prefix caching was silently crashing vLLM. I dropped the model and added sanity checks so failed runs don't fail silently anymore.
- I asked a model to "clean up transcription errors" and it made up meeting content. I switched to a strictly constrained word-substitution engine with Hebrew prefix logic, so the LLM only works as a phonetic spelling fixer.
- Three of our "gold standard" benchmark answers were double-counting totals rows, so our baseline scores were wrong the whole time. I threw out the old bake-off results, fixed the data parser, and re-baselined the whole suite.
- Container updates were failing silently in production, because nodes didn't pull new images when the tag string stayed the same. I updated 20+ deploy scripts to check SHA digests instead of trusting floating tags.

Model wake times went from almost four minutes to milliseconds. The rest was days of Docker digest drift and broken eval scripts.

Next: Set up OS-level outage watchers and run WhisperX benchmarks for the transcription pipeline.
