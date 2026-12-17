---
layout: post
title: "My First AI-Powered Workflow: Automating My Blog"
date: 2025-10-05
author: Seithx
---
I wanted less effort between having a thought and posting it here. Writing and formatting even a short post takes just enough work that sometimes I skip it. So today I wrote a script that takes my raw notes and turns them into a formatted blog post using the Gemini 1.5 Pro API. It's my first real AI workflow, as opposed to using AI in a web UI.

*   My first prompt was too simple ("turn this into a blog post"). The output was generic and robotic. I had to add specific rules about tone, voice, structure and word count before it sounded anything like me.
*   The code around the API call is about half the work: read the source file, make the call, handle errors, write the result to a new `.md` file.
*   Iterating is quick. I change the prompt, run the script again and see the result in seconds.
*   The script doesn't write my ideas. It takes away the formatting and editing, and with that gone I *want* to write more.

I'll use it regularly.

Next: I'm going to experiment with adding a voice-to-text pipeline so I can go from spoken thoughts to a draft post.

---
*Tags: AI, Automation, Gemini, Developer Workflow, Blogging, Python*
