---
layout: post
title: "Automating the brain: Daily syncs and GitHub Actions fun"
date: 2026-04-24
source_draft: "drafts/rationalbelief-rag-pipeline"
tags: [RAG, GitHub Actions, automation, CI/CD, Python, knowledge base]
---

My RAG Knowledge Base Pipeline project is a queryable "brain" for a specific domain. It pulls in information, processes it, and lets me ask questions. I want it to stay up to date without me running it by hand. This past week I worked on the automation for that.

*   The daily content sync now runs fully automated with GitHub Actions on a schedule. I don't start scripts by hand anymore.
*   Hooked up email notifications. They started out bare. Now they show direct URLs to new content, who commented, and which "mega-files" (my term for aggregated content) were affected.
*   My `sync_new_content.py` script would write an output file, and in the next GitHub Actions step it was gone. I had to explicitly "dual-write" to a `sync_output/` directory that's configured to persist. Works on my machine, not in CI.
*   Line endings came up again. A `.gitattributes` addition and a normalization commit fixed it.
*   A small refactor lined up the sync output layout with an internal pattern.

I learned how GitHub Actions passes state and files between steps, and that CI/CD can run whole processes, not only tests. The system now updates itself every day and emails me.

Next: I want to explore more sophisticated content change detection.
