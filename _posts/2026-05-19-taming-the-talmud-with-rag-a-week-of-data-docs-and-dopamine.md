---
layout: post
title: "Taming the Talmud with RAG: A week of data, docs, and dopamine"
date: 2026-05-19
source_draft: "drafts/gemara-page-rag-experiment"
tags: [RAG, Talmud, Gemara, NLP, LLM, data engineering, evaluation]
---

The `gemara-page-rag-experiment` is a RAG system for the Gemara (Talmud): you ask a hard question about the text and get a coherent answer with references. The text is dense and has a lot of layers.

*   I started with the "sugya" structure, a thematic unit in the Gemara. For retrieval to work I need to know how these discussions are bounded, nested and parallel to each other.
*   I put up a RAG v0 proof-of-concept using what I learned in earlier experiments (per-line tags, Sefaria topics). I expanded the content to include Rashi and Tosafot, keeping the text structure. Supporting both English and Hebrew meant parallel file structures and evaluations split by language.
*   Data collection. I collected hundreds of real Gemara questions, including Hebrew ones from otzar.org. The main result was a gold standard dataset for Bava Batra (2a-25b): I downloaded 87 Toshba PDFs and used a Gemini-Pro vision pipeline to extract 539 Bagrut questions and answers. A lot of PDF parsing, but I need it for evaluation.
*   An evaluation framework: L2 Sefaria benchmarks, corpus ablation, L3 retrieval metrics, L4 end-to-end, and L5 LLM-as-judge evaluations. Versioned experiments with locked baselines. I tested HyDE, RAPTOR and a hybrid dense+BM25 RRF.
*   What went wrong. Parsing Gemara references, especially multi-page ones or prefixes with several citations. "Drift cases" in the gold data that I had to fix against live Sefaria. Dashboards that kept needing tweaks so the text wouldn't overlap. Dead ends like `v2_top_k_20 (LOST)`, which I dropped.

The v3 Voyage reranker was the first change that made a real difference: almost 10 percentage points better on L5 quality.

Next: Integrate the Schottenstein edition and refine the LLM audit process.
