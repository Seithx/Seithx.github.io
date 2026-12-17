---
layout: post
title: "WhatsApp bot: From zero to (almost) hero"
date: 2026-07-14
source_draft: "drafts/notebooklm-whatsapp-bot"
tags: [whatsapp, bot, rag, kapso, ux, monitoring]
---

I started making our internal RAG system available over WhatsApp. A layer I'm calling "Kapso" is the bridge: WhatsApp -> Kapso -> RAG -> Kapso -> WhatsApp. The goal is quick, conversational access to our knowledge base. Most of the week went into getting the core bot running and then hardening it.

*   I got the core Kapso-to-RAG flow working. Audio messages get referred to "Eliezer" for now. New users get a welcome message, but only once per user, ever. Then small UX fixes: read receipts, and moving the typing indicator so it shows *after* the initial ack, not before. Before that change the bot felt janky.
*   I implemented the 3900-character WhatsApp limit and per-user serialization, so two messages from the same user can't be handled out of order. A `/reset` command clears the context. I also added "wait-fillers" with fun facts or openers, styled, that show during longer RAG queries.
*   Kapso send failures (especially 429 rate limits) are now logged instead of dropped silently. The RAG's `[1][2]` citation markers were being stripped out, and without them the answers have no grounding. I fixed that. I also added a "queued-ack" for when a user sends a follow-up before the previous answer is ready, so they know it's coming.
*   I set up a wrapper health monitor with a liveness probe and a daily "DOM-drift canary." The canary checks that Kapso's key UI elements are still where they should be, because their web-based wrapper breaks easily. Pushover alerts for `***-py` version drift and Kapso number health were quick to add.

The typing indicator not showing and the messages failing silently took the longest to debug.

Next: Exploring more advanced conversational flows and integrating more RAG sources.
