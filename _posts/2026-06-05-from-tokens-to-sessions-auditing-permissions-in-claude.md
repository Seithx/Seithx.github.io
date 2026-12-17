---
layout: post
title: "From tokens to sessions: auditing permissions in Claude"
date: 2026-06-05
source_draft: "drafts/claude-session-audit"
tags: [claude, audit, permissions, sessions, debugging, javascript]
---

My `claude-session-audit` project started as `claude-token-audit` and only looked at tokens. That wasn't enough, so I renamed it and widened it to whole sessions. The goal is the same: show what's going on with permissions in the Claude system and make sure access is secure and well defined.

*   The rename reflects the change in scope from tokens to whole sessions. The first scope was wrong.
*   I landed `permission_audit.mjs`. It checks for "coverage gaps" in our `permissions.allow` definitions. Defining what a "gap" *is* was tricky. It's not only allowed or denied, it's what *should* be allowed based on expected behavior.
*   `permission_friction.mjs` tries to find where users run into friction because of permissions. Putting a number on "friction" is hard. I'm still tuning the heuristics so they skip false positives and catch the real pain points.
*   Usability work: a smoother first-time install, per-file progress bars (scans feel faster), and better "sub-agent walk" logic. The walk logic caused nasty recursion issues across different states.

The audit results are starting to make sense now.

Next: Refine friction detection and start visualizing the audit results.
