---
layout: post
title: "Excel, my old foe: Planning agent progress & roadmaps"
date: 2026-06-02
source_draft: "drafts/planner-agent"
tags: [agent, excel, planning, backtesting, ux, workflow]
---

The planner agent project is meant to help our planners make better and faster inventory decisions in their "Hold/Release" process. I worked on several parts of it this week.

*   I added the agent columns straight onto the planner's main sheet. It broke their existing filters. I moved the agent review to its *own* tab so their sheet stays as it was.
*   Making the "buy-window" the primary rule raised backtest accuracy from 66% to 90%. We also added NDO enrichment with ABC intervals and neutralizations, which are metrics the planners rely on.
*   There is a lot of planning domain to learn: "NDO enrichment", the details of "Hold/Release" decisions. Transcribing the manual flowcharts and confirming baselines was slow.
*   I made a lot of roadmap versions (swimlane, sequential, Hebrew, English, with and without emojis) for different audiences. That took longer than I expected.

I went through the requirements with the planners, the planners, and they helped a lot.

Next: Time to start thinking about the next set of rules and expanding the agent's scope.
