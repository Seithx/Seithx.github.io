---
layout: post
title: "Taming the Repo Chaos: Building a Cross-Device Git Sync Automation"
date: 2026-04-07
tags: [Git, Automation, PowerShell, DevOps]
---

I have over 30 side projects (RAG pipelines, Chrome extensions and others) spread across three machines: a Work PC, a Work Laptop, and a Personal Laptop. The code was scattered and the branches were out of sync. The past few days went into an automated sync that keeps them in line without wiping out uncommitted local work. It took more than I expected.

*   Repositories were scattered across desktop roots, with duplicate folders and nested `.git` wrappers hiding the actual code. I wrote a PowerShell audit and consolidation script that moves, merges and cleans everything into one strict `Projects` directory structure on all three machines.
*   A push rejection froze my `EnhanchedSynagouge` repo. 500MB+ Docker executables and 300MB `.tar` files had ended up in the commit history and hit GitHub's file size limits. I used `git reset --soft` and `git rm --cached` to rewrite the local history, and the heavy binaries are ignored now. The repo is smaller and pushes are faster.
*   Locked `index.lock` files crashed operations, my YouTube archive project had detached HEADs, and I got `refusing to merge unrelated histories` errors after re-cloning. Each one is small, but they add up when you sync 30+ repositories at once.
*   For the daily sync I wrote a PowerShell background automation. It doesn't auto-commit. It runs daily via Windows Task Scheduler, fetches updates (skipping repos that are already clean), pulls new remote changes, and writes a daily Markdown report. If some repos are dirty and need me, it shows a persistent Windows Toast notification and drops a clickable shortcut on my desktop.

I spent a lot of these days on Git conflict errors, 1.5GB orphaned build folders and rebases that went in circles. Now all three computers are in sync and check themselves every day.

Next: Monitor the daily sync reports and get back to building things.

---
**GitHub**
**LinkedIn**
asaflecht@gmail.com
*Developer learning journal by Asaf Lecht. AI automation, browser tooling, RAG pipelines, and Hebrew tech.*
