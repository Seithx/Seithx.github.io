---
layout: post
title: "Taming alert noise and speeding up Docker builds"
date: 2026-12-22
source_draft: "drafts/waha-monitor-20261220"
tags: [docker, self-hosted, backend, devops, alert-fatigue]
---

My self-hosted info hub aggregates events, streams messages, and routes notifications across my devices. It runs continuously, but as event volume grew, maintaining it started taking way too much of my time. This sprint was all about fixing friction points instead of adding shiny new features.

* **Safer upgrades.** Bumped core from 2026.9.2 to 2026.11.1, but changed the workflow to notify me instead of auto-upgrading. Waking up to a broken service because an automated script ran overnight is not my idea of a fun morning.
* Docker build speedup. I isolated heavy dependency packages into a named base image. Application updates now trigger fast code-only rebuilds. Re-downloading packages every time I touched a line of backend logic was a silly oversight that ruined my focus.
* Added diagnostic probe logging to catch weird group "Status" posts arriving as normal messages. Once I could see their payload structure, I added a skip condition to drop them before they hit storage or push notifications.
* Built a simple admin endpoint to delete specific stored messages by ID so I can clear out bad data manually.
* **Silenced disk alerts.** The disk space checker was pushing real-time Pushover alerts to my phone over tiny fluctuations. Alert fatigue is real, even when you wrote the alerts yourself. I switched it to log warnings instead.

This work felt less like building and more like paying off operational tech debt. Honestly, hushing noisy notifications and fixing slow container builds made me feel much more in control of my infrastructure. Progress isn't always a new feature. Sometimes it is just making your local loop faster and keeping your phone quiet when everything is actually fine.

Next: Look into cleaning up old message retention policies and tuning memory usage on the backend base image.
