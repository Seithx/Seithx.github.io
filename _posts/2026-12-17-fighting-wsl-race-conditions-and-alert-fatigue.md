---
layout: post
title: "Fighting WSL race conditions and alert fatigue"
date: 2026-12-17
source_draft: "drafts/waha-monitor-20261213"
tags: [wsl, docker, monitoring, homelab, devops, hyper-v]
---

My Personal Information Hub is the self-hosted command center where I run my daily services, RSS aggregators, and local dashboards. Running a homelab stack as a team of one means infrastructure upkeep can swallow my free time if I let it. This week was all about fixing quiet script failures and turning down the noise on my alerts.

Key learnings and fixes:

* **WSL disk compaction fix (#94):** I spent way too long wondering why my automated `.vhdx` compaction script kept crashing with file lock errors. Turns out `wsl --shutdown` returns instantly in the CLI, but the background Hyper-V process takes several seconds to actually drop file handles. Talk about fighting the OS. I had to add a polling loop to wait until the VM process truly exits.
* Tuning watchdog alerts (#95) to stop false alarms. Quick Docker daemon restarts were sending panic pages to my phone, only to follow up with a "Docker recovered" notification 10 seconds later.
* High-priority pages now wait for a continuous 10-minute outage threshold before bothering me.
* Killed the recovery notifications entirely. If a container recovers on its own in seconds, I don't need two separate texts about it.

I felt a bit ridiculous spending my evening debugging WSL state machines and tweaking notification timers instead of shipping cool features for my hub. But if your own monitoring annoys you, you end up muting it, which defeats the whole point. Reliability isn't just high availability; it's also about keeping maintenance low enough that you don't desensitize yourself to actual outages.

Next: Set up container log rotation so disk usage doesn't trigger compaction loops so often.
