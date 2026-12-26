---
layout: post
title: "From WhatsApp to Telegram: Privacy, cost, and pushing the limits"
date: 2026-07-28
tags: [TTS, Telegram, WhatsApp, Privacy, Load Testing]
---

I got my Hebrew Text-to-Speech bot ready for real use. It started as a WhatsApp-only project because I needed decent Hebrew audio myself. I imported the initial bot, set up a deploy script, and went straight to cost: optimizing the OGG re-encoding and sending requests to the cheaper provider first.

*   Added guards against duplicate webhooks and poison pills, and fixed some ordering issues in the reconciler. I load tested it up to 359 jobs with no drift. Throttling became the limit, which is what I want for stability.
*   For Telegram I planned the integration and wired up the transport, and then outgoing messages didn't arrive reliably from my hosting. It took a few rounds of network changes to fix. Telegram is live now.
*   I wrote a detailed privacy policy. Working out data retention and what to be transparent about took more thinking than I expected. I also moved usage stats logging from SQLite to append-only JSONL files, split by channel so it scales better.
*   Audited the docs for gaps, then built a load-test harness for abuse scenarios. I ran dual-channel stress tests to make sure the bot won't break or cost a fortune if someone tries to misuse it.

Most of the work this week was network infrastructure, scaling, cost and privacy, not the bot code.

Next: Refine the Telegram integration and keep monitoring for abuse vectors.
