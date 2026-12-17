---
layout: post
title: "An Unexpected Day of APIs and Data Scraping"
date: 2025-10-30
source_draft: "drafts/301025"
---

I wasn't planning to code on my day off, but a quick request came in: which neighborhood are thousands of Jerusalem addresses in. After that I started on web scraping for a new RAG project.

*   The request was the neighborhood for ~4,000 addresses. I thought an AI agent would be very slow and unreliable at that scale. A quick search with Claude confirmed it, and the OpenStreetMap API was the right tool.
*   I used Claude for the whole mini-project: finding the API, parsing the ugly JSON response (it pointed out that the `suburb` field was the one I needed), and writing the full Python script in a Google Colab notebook. It ran with very little debugging.
*   The output wasn't 100% right because the input address list wasn't clean. For a quick-and-dirty job it was good enough.
*   Then I started a RAG system for a Rabbi's website, which has a huge amount of text. Getting access was easy. Extracting the content is the hard part.
*   On the site, questions and their answers are stored as separate files. I need a reliable way to merge them, and the whole project depends on it.

The address job went fast because there was a clear API. The scraping one will take longer.

Next: Keep working on the web scraping and figure out how to properly link all the questions and answers for the RAG dataset.

---
*Tags: API, Python, Web Scraping, RAG, Claude, OpenStreetMap*
