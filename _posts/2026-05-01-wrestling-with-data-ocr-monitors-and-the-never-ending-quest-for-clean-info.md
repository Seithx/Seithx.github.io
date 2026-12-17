---
layout: post
title: "Wrestling with data: OCR, monitors, and the never-ending quest for clean info"
date: 2026-05-01
source_draft: "drafts/mikyab-rag-pipeline"
tags: [RAG, data engineering, OCR, content monitor, data pipeline, Hebrew]
---

I worked on the RAG knowledge base pipeline this week. It ingests different kinds of content (articles, Q&As, transcripts) and makes it searchable for our RAG models. Most of the work is getting clean data in.

*   Hebrew OCR. A lot of the source material is scanned documents or images in Hebrew, and I finally got to it. I put together a notebook as a base and linked the backup info for the processed files, so that output doesn't get lost.
*   A new content monitor for a specific source. It downloads new content and pushes it through our conversion pipeline.
    *   Switched the URL matching to be manifest-based. My first approach was much less reliable.
    *   Added canonical URL checks so we don't download duplicates and store the same data twice.
    *   Changed `convert_all.py` so it handles Q&A content differently from regular articles.
    *   Fixed date parsing for answers. An author prefix sometimes broke it, so now I strip the prefix and fall back to the published date when needed.
*   Making the monitor reliable took the most time. Downloading some of the new content is easy. Getting all of it every run, without breaking or duplicating, took a lot of "fix monitor" commits.
*   About 2,000 online lesson transcripts are waiting, but that's blocked on someone else.

Next: Get those ~2,000 online lesson transcripts processed once they're unblocked.
