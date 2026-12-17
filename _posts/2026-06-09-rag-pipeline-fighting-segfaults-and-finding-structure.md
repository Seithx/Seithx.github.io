---
layout: post
title: "RAG pipeline: Fighting segfaults and finding structure"
date: 2026-06-09
source_draft: "drafts/bidi-doc-rag-pipeline"
tags: [RAG, pipeline, debugging, segfaults, document processing, data quality]
---

I started building my "bidi-doc-rag-pipeline". It's for complex, cross-referenced documentation like manuals or technical specs, where the context isn't linear. The goal is accurate answers out of dense, messy documents.

*   I set up the repo and started the "corpus expansion pipeline," which finds related content and pulls it in to grow the knowledge base. I also started the "cross-reference graph." It maps how sections and documents link to each other, which the "bidirectional" part depends on. Without it, RAG just pulls isolated chunks.
*   My first extraction methods fell apart on the messier inputs. The worst was "segfault protection." I was getting hard crashes, probably from underlying C/C++ libraries hitting bad memory or malformed data. I spent a long time on why it was crashing. The fix was defensive programming, different parsing strategies, and more error handling. Fixing one crash usually showed me the next one.
*   I couldn't trust the output, so I added an auto quality check. It uses heuristics to make sure the extracted text isn't garbled, missing big chunks, or nonsense, so garbage doesn't go into the RAG system.
*   For structured documents you need to know what's a main heading, what's a subheading and what's body text, or the context is bad. The extractor was bad at this at first. Now it's much better, which should help retrieval quality.

The quality check already flags bad extractions correctly.

Next: Integrating refined extraction with the cross-reference graph for initial RAG queries.
