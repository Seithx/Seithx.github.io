---
layout: post
title: "My AI digest project: From weekend hack to operational beast"
date: 2026-05-08
source_draft: "drafts/information-hub"
tags: [AI, LLM, Docker, Windows, Automation, Personal Project, Gemini, Debugging]
---

I'm in dozens of messaging groups, from professional communities to neighborhood chats, and I couldn't keep up. I'd open the app and see 500+ unread messages across 30 groups, mostly noise. So I built a monitor that watches my groups and produces an AI digest: a short summary of what matters, organized by topic. Gemini does the AI part.

Then it grew. Now it also:

*   Pulls in email newsletters by IMAP polling and adds them to the digest.
*   Filters online articles, with the LLM judging relevance against my interest profile.
*   Has separate digest pipelines for different content categories (tech, community, religious content).
*   Auto-forwards the daily digest to relevant groups at randomized times.
*   Follows schedule constraints like holidays and off-hours.
*   Sends push notifications when something critical happens, like session loss or system failures.

Keeping it running was half the work, maybe more.

*   It runs in Docker on my Windows desktop. Docker Desktop crashes sometimes, and Windows goes to sleep or installs updates when it wants. I had to build a keep-awake system to stop the PC from sleeping.
*   A watchdog with escalating recovery: restart the container, then restart Docker, then alert me.
*   Catch-up after downtime. The system has to process the messages it missed without creating duplicates. Before dedup worked I had over 2000 duplicate records from the early days to clean up.
*   Prompts. Getting the digest quality right took a lot of iterations. Gemini was either too verbose or missed important things. In the end I gave the prompt the group names and content categories as context, and told it to be as long as needed and only skip content that's really redundant.
*   Some messaging groups return API responses that are permanently broken, with no fix upstream. I handle those errors without crashing.

It started as a weekend hack. Now it's the first thing I check every morning. A friend saw it and said "you built a product." It's the most complex system I've built on my own.

Next: Migrating it to a Raspberry Pi so it doesn't depend on my desktop being awake.
