---
layout: post
title: "My Epic Battle with yt-dlp, Bash, and a Mountain of YouTube JSON"
date: 2025-10-14
---

I'm writing a script to pull metadata for Hebrew children's videos from YouTube: `yt-dlp` for the data, pipe the JSON output to Python for filtering, save everything as a clean TSV. It took several days of debugging, mostly because I ran it inside Git Bash on Windows.

*   My minimal MINGW64 environment was missing `wget`, `sudo`, `jq` and `stdbuf`. I spent hours on workarounds: `curl` instead of `wget`, a Bash wrapper for the `jq.exe` binary, and `PYTHONUNBUFFERED=1` to get real-time output since `stdbuf` wasn't there.

*   On a large channel playlist, `yt-dlp` tried to load the whole list of videos into memory before printing anything, so it hung. The `--lazy-playlist` and `--flat-playlist` flags make it go through the playlist one item at a time.

*   The script kept dying with "Broken pipe" or "Invalid argument" errors. My Python script was reading `stdin` itself, so the data piped from `yt-dlp` had nowhere to go. I changed it to pass file paths to the Python script as arguments (`python -c '...' "$OUT_FILE"`) instead of using standard input.

*   My first searches for Hebrew kids' content returned a lot of irrelevant videos. A small Python function that checks whether the video title or uploader name has any characters in the Hebrew Unicode range (`\u0590` to `\u05FF`) filtered them out more precisely than I expected.

Most of the time went into the shell environment, process buffering and API quirks, not the script itself.

Next: Now that the data extraction is reliable, I might try converting the videos to audio and using an LLM to help me review the content.

---
*Tags: bash, python, yt-dlp, data-engineering, cli, debugging*
