---
layout: post
title: "Catching silent failures with dead-man switches and Healthchecks.io"
date: 2026-12-04
source_draft: "drafts/waha-monitor-20261202"
tags: [devops, healthchecks, self-hosted, python, monitoring, automations]
---

One of the scheduled tasks in my Personal Information Hub had been crashing for almost a month and I didn't notice. It ran once locally, so I assumed it was fine. I added telemetry and dead-man switches with Healthchecks.io so cron jobs and daemons on the server can't fail silently anymore.

* Integrated Healthchecks.io heartbeats across the hub's scheduled tasks, starting with the weekly summary "drasha" job (#82).
* Moved the ping logic into a reusable ops helper module that handles status payloads and timeouts, instead of a quick inline HTTP request.
* Wired up a 5-minute watchdog dead-man ping to monitor the core daemon (#83). If the main loop freezes, I know fast.
* Adjusted the grace period settings in Healthchecks.io. A 5-minute window on a home server gets noisy when there's a short network blip or a CPU spike, so cutting the false positives took some trial and error.

Next: Hook up the remaining nightly sync jobs to the ops helper and route failure alerts straight to my chat app.
