---
layout: post
title: "Wrangling yt-dlp: A Debugging Log for My YouTube Scraper"
date: 2025-10-12
---

I wanted a small automation to pull video metadata from YouTube, mainly for a Hebrew kids' channel and some general searches, using `yt-dlp`, Bash and Python. It wasn't a priority, but it took hours of debugging.

*   I'm scripting on Windows with Git Bash. Commands like `sudo`, `wget` and `stdbuf` were missing. For `jq` I had to write a custom Bash wrapper just to call the `.exe` file from my scripts.
*   The script would often run and then stop, with no errors and no progress. There were two causes: I/O buffering and huge channel playlists. The fix was setting `PYTHONUNBUFFERED=1` and adding the `--lazy-playlist` flag to `yt-dlp`, so it streams the video metadata instead of loading everything into memory.
*   I lost a lot of time on a silent failure caused by `set -e` together with a tiny syntax error. Another one was a typo: `$-flat-playlist` instead of `$COOKIES --flat-playlist`. The shell read `$-` as a special variable. I only found these by tracing with `bash -x`.
*   At one point my Python script was reading the standard input meant for `yt-dlp`, and I got a string of "Broken pipe" errors. I changed it to pass the data as arguments (`python -c '...' "$VAR"`) instead of through a pipe.
*   My searches for Hebrew kids' content brought in lots of irrelevant videos. A small Python function that checks whether the title or uploader name has any characters in the Hebrew Unicode range (`\u0590` to `\u05FF`) fixed that.

I got it working by splitting the pipeline into pieces and testing each one by hand. It runs reliably now.

Next: Now that the data extraction is solid, I might try using an LLM to review the video metadata for content suitability.

---
*Tags: bash, python, yt-dlp, data-engineering, cli, debugging*
