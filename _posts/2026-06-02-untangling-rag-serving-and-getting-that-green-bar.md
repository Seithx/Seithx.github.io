---
layout: post
title: "Untangling RAG serving and getting that green bar"
date: 2026-06-02
tags: [RAG, microservices, deployment, Claude, refactoring]
---

I moved the serving logic of a RAG search service out of a bigger AI agent platform into its own service. It lets people ask questions about a set of documents and get answers.

*   The RAG serving components came out of a monolithic system into their own service, so it has clearer ownership and can scale on its own.
*   Pulling the dependencies out of the larger system was harder than I expected. It was mostly careful refactoring, checking I didn't break something basic.
*   Deployment had problems with environment variables and network configs. Those took time to debug before search responded.
*   I added a `CLAUDE.md` to describe how the serving tier integrates, then cleaned it up so the root one is the canonical source.

The standalone service is up and search works. That's the core of a RAG system.

Next: Expand capabilities and integrate more deeply with user-facing applications.
