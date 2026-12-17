---
layout: post
title: "The great recorder CLI pivot"
date: 2026-05-15
source_draft: "drafts/google-recorder-cli"
tags: [cli, google recorder, api, headless browser, architecture, debugging]
---

My `google-recorder-cli` project brings Google Recorder's transcription and search to the command line. I use Recorder all the time and wanted more control over it: search my recordings from the terminal, export transcripts in bulk.

*   I started by mapping the service's API in a "live discovery session", going through network requests and writing down endpoints, requests and responses. I ended up with a pretty full API surface documented.
*   Talking to the API directly turned out to be a dead end. Auth was complicated, the payloads were messy, and I kept running into anti-bot measures. I decided on a complete rewrite of the architecture for Phase 2-3.
*   The new approach is "browser-as-runtime": a headless browser drives the web interface, and a "watchdog" process manages it. It adds complexity I wanted to avoid, but it works. Since the web interface can change, I added an API monitoring strategy to the TODO list.
*   Fixed a hardcoded path in `snapshot-a11y.js` and replaced it with `os.tmpdir()`.
*   Started bringing in patterns from other CLIs, like the `millionco/expect` style, to make the tool nicer to use. Updated the author credits in the docs: added my Hebrew name and made clear that I *modified* it, I didn't build the original service.

Most of the time went into API discovery for a route I then dropped.

Next: Implement core recording search and export functionality using the new architecture.
