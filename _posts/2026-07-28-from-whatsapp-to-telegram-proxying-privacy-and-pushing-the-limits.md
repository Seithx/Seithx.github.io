---
layout: post
title: "From WhatsApp to Telegram: Proxying, privacy, and pushing the limits"
date: 2026-07-28
source_draft: "drafts/hebrew-tts-bot"
tags: [TTS, Telegram, WhatsApp, Proxy, Privacy, Load Testing]
---

I got my Hebrew Text-to-Speech bot ready for real use. It started as a WhatsApp-only project because I needed decent Hebrew audio myself. I imported the initial bot, set up a deploy script, and went straight to cost: optimizing the OGG re-encoding and routing requests to cheaper providers like Hugging Face first, overflowing to RunPod only when needed.

*   Added guards against duplicate webhooks and poison pills, and fixed some ordering issues in the reconciler. I load tested it up to 359 jobs with no drift. Throttling became the limit, which is what I want for stability.
*   For Telegram I planned the integration and wired up the transport, and then found that Telegram blocks Hugging Face datacenter IPs for outgoing messages. So I needed a proxy. First a Cloudflare Worker, then a Deno Deploy proxy because Cloudflare itself got blocked. Telegram is live now. Two proxies is a bit hacky, but it works.
*   I wrote a detailed privacy policy. Working out data retention and what to be transparent about took more thinking than I expected. I also moved usage stats logging from SQLite to append-only JSONL files, split by channel so it scales better.
*   Audited the docs for gaps, then built a load-test harness for abuse scenarios. I ran dual-channel stress tests to make sure the bot won't break or cost a fortune if someone tries to misuse it.

Most of the work this week was network infrastructure, scaling, cost and privacy, not the bot code.

Next: Refine the Telegram integration and keep monitoring for abuse vectors.
