---
layout: post
title: "From Meeting Mayhem to Prompt Precision"
date: 2025-11-27
source_draft: "drafts/261125"
---

Today was back-to-back meetings with a lot of information. I felt like the only one in the room who couldn't connect all the theoretical ideas to anything practical. If I hadn't recorded the calls, I wouldn't know how to write a summary.

After I got through the meeting notes (with a lot of help from AI), I went back to the video analysis project. The goal is to process a full hour of video without the model hallucinating. I'm getting close.

*   Long meetings are hard for me. I record them now and have an AI pull out the key points, then I work from the tasks.
*   For long videos I split them into 10-minute chunks and process each one separately. The hard part is stitching the results back together without errors or weird artifacts.
*   I use two prompts: a main prompt for the overall task and a secondary, dynamic prompt for each segment. Code injects the relevant context into the secondary prompt for each chunk, which keeps the model on track.
*   Some small hallucinations still get through. I think the *structure* of the prompt may matter as much as the instructions. Adding more instructions to one block doesn't help. I need to check how different formats change the output.

I'm also still building trust with a new manager.

Next: Systematically test different prompt structures on the same video to see what minimizes hallucinations the most.

Tags: AI, Prompt Engineering, Video Analysis, LLMs, Developer Life, Productivity
