---
layout: post
title: "Catching silent failures with dead-man switches and Healthchecks.io"
date: 2026-12-04
source_draft: "drafts/waha-monitor-20261202"
tags: [devops, healthchecks, self-hosted, python, monitoring, automations]
---

Running background cron jobs and daemon processes on a self-hosted server has a dirty secret: they love to fail completely silently. I recently realized one of my scheduled tasks in my Personal Information Hub had been crashing for almost a month without me noticing. Classic developer delusion on my part: it ran locally once, so it must be fine forever. To fix my blind spots, I spent some time adding proper telemetry and dead-man switches using Healthchecks.io.

Here is what went into the fix:

* Integrated Healthchecks.io heartbeats across the hub's scheduled tasks, starting with the weekly summary "drasha" job (#82).
* Extracted the ping logic into a reusable ops helper module. I was tempted to just hack together a quick inline HTTP request, but forcing myself to build a clean helper for status payloads and timeouts was worth the discipline.
* Wired up a **5-minute watchdog dead-man ping** to monitor the core daemon (#83). If the main loop freezes, I know fast.
* Adjusted the grace period settings in Healthchecks.io. A 5-minute window on a home server gets noisy fast if there is a brief network blip or a CPU spike, so tuning out false positives took some trial and error.

Working on unsexy operational plumbing feels surprisingly satisfying. I usually just want to build shiny frontend features, but setting up dead-man switches makes the whole hub feel far more reliable. My new rule is simple: if a background script doesn't explicitly report its status, I assume it's already dead. Moving from reactive triage ("why is this data missing from three weeks ago?") to proactive monitoring is a solid upgrade for my dev habits.

Next: Hook up the remaining nightly sync jobs to the ops helper and route failure alerts straight to my chat app.
