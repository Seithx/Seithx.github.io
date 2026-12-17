---
layout: post
title: "A Day of Yak Shaving: Parsing Old Emails for a RAG Project"
date: 2025-10-05
---

The plan today was a proof-of-concept for a RAG project on my old email archives: query years of messages and pull out achievements, important discussions and answers to hard questions. I didn't get to it. Most of the day went into getting the data out.

*   My email archives are big `.PST` and `.OST` files, so first I had to figure out how to parse them at all. I moved them to a separate drive so they wouldn't slow down my main machine.
*   Extracting the data needed the Python library `pypff`, and that needed a Linux environment. My WSL installation broke right then, so I reinstalled it. The libraries for these email files are old and badly documented. It took a lot of back-and-forth with ChatGPT and Claude to get something working.
*   My `.ost` file is corrupted. One attempt to process it ended in a Blue Screen of Death. I switched to the smaller `.pst` file and I'm running `scanpst.exe` on it now. That file has my most important archives, so I hope the repair works.
*   Separately, I tested my RTL Chrome extension some more. It applies right-to-left styling in Claude now. There are still some copy-paste edge cases. I added more symbols for it to handle but haven't tested those changes properly yet.

Nothing went into the actual RAG logic today, only setup and debugging. The repair is still running on the archive file.

Next: Hopefully, finish the data extraction and actually start building the RAG POC.

---
*Tags: RAG, Data Processing, Python, WSL, PST Files, Chrome Extension*
