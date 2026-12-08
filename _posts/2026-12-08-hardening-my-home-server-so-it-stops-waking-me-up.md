---
layout: post
title: "Hardening my home server so it stops waking me up"
date: 2026-12-08
source_draft: "drafts/waha-monitor-20261206"
tags: [ubuntu, docker, self-hosted, monitoring, devops]
---

My Personal Information Hub runs on a local Ubuntu server, quietly tracking daily data and running background automations. Or at least, it is *supposed* to sit quietly. Recently it reached a point where it was eating disk space and quietly crashing. Time to stop adding flashy features and spend time on actual operational engineering.

Here is what broke and how I fixed it:

* **The compaction trap:** Shrinking an Ubuntu VM disk while active services are writing to the database is a fast track to state corruption. I had to rewrite the maintenance scripts to guarantee app services stop gracefully *before* squeezing the virtual disk.
* Session state now lives in a persistent Docker named volume instead of container memory, so standard restarts do not wipe active logins anymore.
* Nightly 4 AM database snapshots were freezing the main watchdog thread. The backup took just long enough to miss healthchecks.io reporting windows. I moved the snapshot to a background job with a 90-minute window so the watchdog stops locking up.
* Coded logic to hold back backend alerts during Shabbat so my phone does not buzz during downtime. 
* Writing regex redaction rules for watchdog forensic dumps was tedious, but catching sensitive tokens sitting inside plain-text error logs was a quick wake-up call.

Building features is easy when you are staring at the console, but making sure a system stays alive at 4 AM without corrupting its own data takes a different muscle. My home setup should run quietly in the background, not demand 24/7 on-call duty for myself.

Next: Run a full recovery drill using one of the new 4 AM DB snapshots to prove the restore process actually works.
