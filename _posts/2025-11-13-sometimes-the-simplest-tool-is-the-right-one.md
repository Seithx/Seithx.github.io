---
layout: post
title: "Sometimes the Simplest Tool is the Right One"
date: 2025-11-13
source_draft: "drafts/131125"
---

The last couple of days I've been on several things at work: standardizing some internal processes, quick fixes for manual work, and the video analysis project.

*   An employee spends 3-10 hours comparing printed invoices against our inventory in Excel by hand. My first thought was OCR. After a quick look, we just need to get the invoice from the supplier as an Excel file and use `XLOOKUP`. A five-minute fix, no AI.
*   We had a meeting with senior management on the video analysis project and got the green light. We bought three GoPros to start documenting our assembly lines. The goal is to calculate standard times for tasks automatically, which we need right now.
*   Open questions on the video pipeline: how to handle very long video files, whether processing runs locally or in the cloud, and where to store the data. I'm also worried that if a browser tab crashes mid-analysis, the results will be lost.
*   I've been using Claude to make standardized, visual process flows for our assembly steps. The feedback has been positive, but I don't know yet how to measure what they're worth in practice.

Next: Start mapping out the video analysis pipeline, focusing on how to handle long files and where to store the data.

---
*Tags: process automation, AI, Excel, video analysis, problem solving, lean manufacturing*
