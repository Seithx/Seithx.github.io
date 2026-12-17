---
layout: post
title: "Deployment grind and basic fixes"
date: 2026-05-15
source_draft: "drafts/floorsight"
tags: [deployment, coolify, docker, python, debugging, video-analysis]
---

FloorSight Video Analysis takes raw video and pulls out information like activity patterns or object tracking, so hours of footage nobody will watch become usable data. This week was mostly deployment, with a few bug fixes.

*   Video uploads were crashing because I forgot to include the `width` and `height` fields in the `VideoInfo` object. A basic data check I missed.
*   Getting the Coolify deployment to work took most of the week. I documented its API in `CLAUDE.md`, wrote a `coolify_manager.py` script for debugging, and went through environment variables like `COOLIFY_API_TOKEN`.
*   Adding `PYTHONUNBUFFERED=1` to the Dockerfile was the most useful change of the week. Before that the logs came in late and debugging was slow. Now I get them in real time.
*   Cleaned up some schema validation errors that kept coming back. Made the user-facing error messages more polite and stopped showing internal model names to users.

Fix one deployment problem and another shows up. Almost no feature work this week, only configuration and environment issues.

Next: Continue stabilizing deployment, and maybe, just maybe, some actual feature work.
