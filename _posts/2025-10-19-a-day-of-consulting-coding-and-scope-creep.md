---
layout: post
title: "A Day of Consulting, Coding, and Scope Creep"
date: 2025-10-19
source_draft: "drafts/191025"
---

Today I had a call with a startup consultant about an idea of mine, then an unexpected call where I advised a team on an LLM solution, and at the end of the day I fixed a personal project that has been buggy for a while.

*   I wanted feedback on a bigger idea I've been thinking about, and the consultant call was a free way to get it from someone with experience. The idea is B2G (Business-to-Government). The consultant went straight to the business model, market size, sales cycle and competitors. The idea itself is maybe 0.1% of the work.
*   The team I advised is building a custom chatbot. They were putting huge amounts of text into a single prompt and getting bad results. That's a case for RAG (Retrieval-Augmented Generation), pulling the right info from their documents. I also suggested fine-tuning a model to capture one specific person's writing style. I've felt like an imposter with this stuff, and now I can actually help other people with it.
*   My synagogue YouTube scraper has been running and freezing for ages. Today I started over. With some back-and-forth between GPT and Claude I got it working. It now pulls all the videos from the target playlists.
*   Now I want a simple local UI to search the scraped videos, with an option to download compressed versions.

Next: Time to start building out that local UI for the video scraper.

---
*Tags: llm, startup, python, rag, side-projects, learning-in-public*
