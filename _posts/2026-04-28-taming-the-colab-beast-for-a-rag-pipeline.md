---
layout: post
title: "Taming the Colab beast for a RAG pipeline"
date: 2026-04-28
source_draft: "drafts/rabbai_oury_cherki_rag"
tags: [rag, colab, environment, python, debugging, data pipeline]
---

My "Rav Oury Cherki RAG pipeline" project is about making his teachings accessible. The basic RAG idea was easy. This past week went into making it run in Google Colab and getting the data ingestion solid.

*   I had to pin `lightning-fabric` to a specific version, deal with some weird `partial-numpy` swaps after an install cascade, and switch to `%pip` magic because regular `pip` was causing issues. Then I needed "runtime shims" for things like `torchaudio.info` and `numpy.NAN`. Every fix seemed to open a new problem.
*   Getting `pyannote` (for diarization) to work consistently across different Colab runtimes and local `venv` setups was the worst of it, mostly because of `numpy`. I read up on how `venv` works just to understand why things were breaking.
*   On the ingestion side I built `playlist recovery` to grab content, a `WhatsApp chat parser` (trickier than I expected), and `name-variation search`. A `batch diarize notebook` is working, and the `GDrive downloader` finally works, which I need for source material. I also added `candidate review tools` and fixed `needs_transcription` regeneration.
*   I had to bypass SSL certificate verification for some URL shorteners just to follow redirects. Not ideal, but it was the only way to get the data.

I finally got a "successful E2E run." Environment setup took most of the time on a project that looked simple.

Next: Focus on improving RAG retrieval quality and expanding data sources.
