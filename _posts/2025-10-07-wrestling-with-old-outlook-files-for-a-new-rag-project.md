---
layout: post
title: "Wrestling with Old Outlook Files for a New RAG Project"
date: 2025-10-07
---

I wanted to start a proof-of-concept for a RAG project on my own email archives today: query years of Outlook data for achievements, hard questions and important moments. A personal, messy dataset seemed like a good test for RAG. I spent the whole day trying to get the data out instead.

*   `.ost` and `.pst` files are big and not made for export. I found a Python library, `pypff`, but it needs a Linux environment.
*   My WSL installation stopped working, and I still don't know why. After some troubleshooting with ChatGPT and Claude, the simplest fix was a full reinstall.
*   My main `.ost` file is corrupted. At one point the extraction caused a Blue Screen of Death, probably because of corrupted attachments.
*   I switched to my smaller `.pst` archive file, which also seems to have problems. I'm running the old `scanpst.exe` utility on it now and hoping it repairs enough to get the contents out.
*   I tested my RTL Chrome extension some more. It now applies RTL styling correctly in Claude's UI. Some copy-paste edge cases are still left.

The RAG part itself hasn't started. Everything today was extraction and environment setup.

Next: See if the `.pst` file repair worked and if I can finally extract my emails.

---
*Tags: RAG, Data Engineering, Python, Outlook, WSL, Learning Log*
