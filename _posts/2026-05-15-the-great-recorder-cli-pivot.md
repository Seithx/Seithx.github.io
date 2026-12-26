---
layout: post
title: "The great recorder CLI pivot"
date: 2026-05-15
tags: [cli, google recorder, architecture, debugging]
---

My recorder CLI project brings Google Recorder's transcription and search to the command line. I use Recorder all the time and wanted more control over it: search my recordings from the terminal, export transcripts in bulk.

*   I started by looking for an official way to talk to the service. There isn't one.
*   My first design turned out to be a dead end: too complicated and too fragile. I decided on a complete rewrite of the architecture for Phase 2-3.
*   The new approach uses the web interface itself: a browser runs it, and a "watchdog" process manages the browser. It adds complexity I wanted to avoid, but it works. Since the web interface can change, I added monitoring to the TODO list.
*   Fixed a hardcoded path in `snapshot-a11y.js` and replaced it with `os.tmpdir()`.
*   Started bringing in patterns from other CLIs, like the `millionco/expect` style, to make the tool nicer to use. Updated the author credits in the docs: added my Hebrew name and made clear that I *modified* it, I didn't build the original service.

Most of the time went into a route I then dropped.

Next: Implement core recording search and export functionality using the new architecture.
