---
layout: post
title: "Browser automation: Fighting for stability"
date: 2026-05-01
tags: [browser automation, playwright, reliability, testing, debugging, stateful systems]
---

This project gives my other tools a programmatic interface to a web application. This past week I worked on making it reliable.

*   We dropped our custom client for a community SDK. That removed a lot of code I had to maintain.
*   I now tell real errors apart from temporary network glitches, with backoff on repeated failures.
*   The biggest change was running everything through one persistent browser instance instead of starting over each time. The logic got much simpler and more stable.
*   I ran 24-hour endurance tests. They're slow, but that's how you find long-tail problems like memory leaks or services quietly dropping connections after a few hours.

No new features this week. For a while things would stop working after an hour and I didn't know why. The endurance tests now run for 24 hours without a problem.

Next: Scaling for concurrent users and proper process supervision with Docker.
