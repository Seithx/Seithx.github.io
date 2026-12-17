---
layout: post
title: "Auto-GIT: Trusting the machine (or, how I learned to stop worrying and love the auto-commit)"
date: 2026-06-09
source_draft: "drafts/auto-git"
tags: [git, automation, devops, workflow, ssh, config]
---

I worked on automating my personal Git workflow, which I'm calling "Auto-GIT." I forget to push. I want my personal work always backed up and my dev environment configs (like my `~/.claude` setup) the same on all my machines without thinking about it, so I don't lose a day's work.

*   The installer now generates SSH keys, rewrites existing HTTPS remotes to SSH (needed for unattended automation), and opens GitHub so I can add the new key. To keep it idempotent it only opens the browser if it generated a *new* key.
*   I started syncing my `~/.claude` config to a dedicated repo. It was daily at first. I moved it to hourly and added a "time-aware push window" so it doesn't push while I'm working or at odd hours.
*   Hourly auto-commits for my personal repos. This is the part I was worried about. I added "tier-3 safety": a local backup before any push, a dry-run mode, a "big-diff guard" that stops huge unintended changes, and a 7-day push window.
*   What counts as a "big diff" for the guard is a heuristic, not an exact rule. The 7-day window logic needed care so it doesn't push old stuff or miss new changes. Idempotency and time zones caused some surprises too.

I'm giving a script permission to commit and push my work, so the safeguards have to be good enough that I *can* trust it.

Next: Refining the safety features and expanding to more config files.
