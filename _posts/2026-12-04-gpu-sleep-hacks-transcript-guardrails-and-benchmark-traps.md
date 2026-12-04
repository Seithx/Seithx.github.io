---
layout: post
title: "GPU sleep hacks, transcript guardrails, and benchmark traps"
date: 2026-12-04
source_draft: "drafts/weaverai_agents_mcp-20261201"
tags: [vllm, devops, benchmarking, llmops, local-ai]
---

Our on-premise AI platform runs a stack of self-hosted microservices for local LLMs, document generation, internal search, and speech-to-text. We keep everything on our own hardware to keep internal data secure and fast. This stretch was a mix of unsexy infrastructure work and wrestling with LLMs that kept trying to invent their own facts.

A few key learnings and headaches from the work:

- **Slashed cold starts from 211 seconds to 0.4s.** Built a GPU slice manager using vLLM's sleep mode. Wake times dropped to under 400ms (and under a second on 70B models), freeing roughly 39GB of VRAM per idle node. Seeing that latency chart drop felt amazing.
- Qwen 27B kept throwing mysterious service timeouts during evaluation. Turns out it was not a network issue. The Mamba-hybrid architecture combined with prefix caching was silently crashing vLLM under the hood. Dumped the model and added sanity checks so failed runs stop failing silently.
- **LLMs cannot be trusted with open-ended transcript editing.** Asking a model to "clean up transcription errors" resulted in blatant fabrications of meeting content. Shifted to a strictly constrained word-substitution engine with Hebrew prefix logic that forces the LLM to act purely as a phonetic spelling fixer.
- Realized three of our "gold standard" benchmark answers were double-counting totals rows. Our baseline scores were wrong the whole time. Had to scrap the old bake-off results, fix the data parser, and re-baseline the whole suite.
- **Docker digests over floating tags.** Container updates were failing silently in production because nodes did not pull new images when the tag string stayed identical. Updated 20+ deploy scripts to verify SHA digests instead of trusting floating tags.

Spending days chasing Docker digest drift or fixing broken eval scripts isn't headline work, but watching our model wake times drop from nearly four minutes to milliseconds made it worth it. Building reliable internal AI comes down to runtime tuning, trustworthy evals, and putting hard constraints on outputs so models don't hallucinate in front of users.

Next: Set up OS-level outage watchers and run WhisperX benchmarks for the transcription pipeline.
