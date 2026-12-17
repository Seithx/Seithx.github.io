---
layout: post
title: "The Unseen Hurdle of RAG: Parsing Corrupt Outlook Files"
date: 2025-10-05
---

Today's plan was a proof-of-concept for a RAG project on my own emails, to query years of my history for achievements and interesting threads. I didn't touch the LLM part. The whole day went into getting the data out of my old Outlook `.ost` and `.pst` files.

*   The libraries for these formats, like `pypff`, are dated and need a specific setup. There aren't many modern alternatives.
*   The extraction needs a Linux environment, and my WSL installation stopped working today. I had to do a full reinstall before I could start.
*   My main `.ost` file is corrupt. The extraction script didn't just fail, it caused a blue screen of death. My smaller `.pst` archive also needed repairs with the old `scanpst.exe` tool.
*   Since the live `.ost` file is the bigger one and causes more problems, I switched to repairing and extracting the archived `.pst` file. It has some very important emails in it, so I hope the repair works.

I haven't finished the extraction yet. I did make a bit of progress on my RTL Chrome extension.

Next: Hopefully, get a clean export from the repaired `.pst` file so I can finally start indexing.

Tags: RAG, Data Engineering, Python, Outlook, WSL, Learning in Public
