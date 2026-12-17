---
layout: post
title: "RAG's dirty secret: data prep is the real fight"
date: 2026-04-28
source_draft: "drafts/rag-document-cleanup"
tags: [RAG, LLM, data quality, data pipeline, Gemini, Python]
---

I've been building RAG knowledge bases for a couple of projects. Everyone talks about retrieval and generation, but for me the hardest part has been data preparation. My source documents are a mess: scanned PDFs with OCR artifacts, inconsistent formatting, broken tables, duplicate content, irrelevant boilerplate. Fed in raw, they give mediocre answers at best.

So I built a cleanup pipeline that runs every document through Gemini to fix OCR errors, standardize formatting and remove noise, with strict guardrails so the model doesn't change the meaning.

*   Everything converts to clean Markdown first. Then each document gets a RAG-readiness score, duplicate content is detected, and the LLM cleanup runs through Gemini. I used async concurrent chunk processing for speed.
*   The most important decision was a 105% quality gate. Any chunk where the output was longer than 105% of the input got rejected. Without it, the LLM would "helpfully" paraphrase and expand, which you don't want for reference material. I also had to tell the model explicitly not to reconstruct mathematical formulas, because it kept "fixing" notation that was already correct.
*   I built a benchmark to compare different AI platforms on Hebrew questions. The differences in multilingual support were large. Some platforms clearly put more work into it than others.
*   When you process multiple files sequentially with async code, you *have* to reset the Google SDK client between event loop runs. If you don't, you get connection pool errors that look like network issues. That cost me hours.

At the end of this phase I archived 75 one-off scripts. The root directory now has only the pipeline scripts and docs.

Most of the work was the pipeline around the model: validation, quality gates, fallbacks, monitoring.

Next: Integrating this cleanup pipeline into our main ingestion flow.
