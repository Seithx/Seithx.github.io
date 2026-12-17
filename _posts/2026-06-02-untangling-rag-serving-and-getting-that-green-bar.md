---
layout: post
title: "Untangling RAG serving and getting that green bar"
date: 2026-06-02
source_draft: "drafts/docs_rag_project"
tags: [RAG, QMS, microservices, deployment, Claude, refactoring]
---

I moved the QMS RAG Service's serving logic out of a bigger AI agent platform into its own service. The service lets people ask questions about our internal Quality Management System documents and get answers.

*   `feat(serving): consolidate QMS RAG serving tier` is the main change. The RAG serving components came out of a monolithic AI agent system into their own service, so QMS has clearer ownership and can scale on its own.
*   Pulling the dependencies out of the larger agent system was harder than I expected. It was mostly careful refactoring, checking I didn't break something basic.
*   Deployment had problems with environment variables and network configs. Those took time to debug before `/search` responded.
*   `docs: mark QMS serving verify bar green (deploy + /search confirmed)` means the standalone service is up and the `/search` endpoint works. That endpoint is the core of the RAG system.
*   I added `CLAUDE.md` to describe how the serving tier integrates, then cleaned it up so the root `CLAUDE.md` is the canonical source. Also a quick `chore: update local Claude Code permission allowlist` to keep things secure.

Next: Expand capabilities and integrate more deeply with user-facing applications.
