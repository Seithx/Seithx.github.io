---
layout: post
title: "Excel, my old foe: Adding an agent to a spreadsheet workflow"
date: 2026-06-02
tags: [agent, excel, planning, backtesting, ux, workflow]
---

I'm working on an AI agent that adds recommendations to an existing Excel workflow. The people who use the sheet know it by heart, so the agent has to fit in, not the other way around. I worked on several parts of it this week.

*   I added the agent columns straight onto the main sheet. It broke the existing filters. I moved the agent review to its *own* tab so the original sheet stays as it was.
*   Making one simple rule the primary one raised backtest accuracy from 66% to 90%.
*   There is a lot of domain knowledge to learn. Transcribing manual flowcharts and confirming baselines was slow.
*   I made a lot of roadmap versions (swimlane, sequential, Hebrew, English, with and without emojis) for different audiences. That took longer than I expected.

I went through the requirements with the people who use it, and they helped a lot.

Next: Time to start thinking about the next set of rules and expanding the agent's scope.
