---
layout: post
title: "Building a content sync pipeline: The struggle with large files and CI"
date: 2026-05-12
source_draft: "drafts/halachot-orvishua"
tags: [content-sync, CI/CD, git, large-files, automation, data-management]
---

I started the `halachot-orvishua` project. It's a pipeline that pulls Jewish law content from `orvishua.net`, checks for new content on its own, downloads it, and tells me what changed, especially which "mega-files" need re-uploading. Basically a local copy that stays up to date.

Most of the time went into the core infrastructure and how the content should flow.

*   First decision: a scripts-only repo, with the actual content on Google Drive and not in Git. That caused problems right away.
*   My first CI setup downloaded content, which didn't fit the scripts-only decision or the size of the content. I switched the workflow to a "detect-only" mode that doesn't pull down the actual files.
*   Change detection and notifications. The system now reports *which* sources need re-uploading and *exactly which mega-files* were affected. That's the main point of the project.
*   The content strategy kept changing. I realized I needed *some* version of the output in Git for tracking, so I added syncing the output to a git-tracked directory. Later I reorganized: scripts into `scripts/`, tracked content into `content/`, with `new_content/` and `content_index.json` to manage it.
*   Line endings. Added `.gitattributes` and normalized them to LF.

First successful sync run: 2 new Q&A items pulled down, 0 new articles.

The content layout is where I kept going back and forth. The mega-files don't belong in Git, but I still need to track *metadata* about them somewhere, and I changed the layout while building as that became clear.

Next: Refine the notification content and potentially add more robust error handling.
