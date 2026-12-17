---
layout: post
title: "Hardening my home server so it stops waking me up"
date: 2026-12-08
source_draft: "drafts/waha-monitor-20261206"
tags: [ubuntu, docker, self-hosted, monitoring, devops]
---

My Personal Information Hub runs on a local Ubuntu server, tracking daily data and running background automations. Lately it was eating disk space and crashing without telling me, so I stopped adding features and worked on ops.

* Shrinking an Ubuntu VM disk while services are still writing to the database corrupts state. I rewrote the maintenance scripts so the app services stop gracefully *before* the virtual disk gets compacted.
* Session state now lives in a persistent Docker named volume instead of container memory, so normal restarts don't wipe active logins anymore.
* The nightly 4 AM database snapshots were freezing the main watchdog thread. The backup took just long enough to miss the healthchecks.io reporting windows. I moved the snapshot to a background job with a 90-minute window and the watchdog doesn't lock up anymore.
* Added logic to hold back backend alerts during Shabbat so my phone doesn't buzz during downtime.
* Wrote regex redaction rules for the watchdog forensic dumps. Tedious, but I found sensitive tokens sitting in plain-text error logs.

I don't want to be on call 24/7 for my own home server.

Next: Run a full recovery drill using one of the new 4 AM DB snapshots to prove the restore process actually works.
