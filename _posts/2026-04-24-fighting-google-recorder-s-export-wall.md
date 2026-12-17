---
layout: post
title: "Fighting Google Recorder's export wall"
date: 2026-04-24
source_draft: "drafts/recorder-cli"
tags: [nodejs, cli, web scraping, accessibility, google recorder, devtools]
---

Google Recorder transcribes meetings well, but getting recordings *out* of it is hard. I had dozens of recordings in there for a transcription project, and the web app only lets you download one at a time.

So I spent a couple of days on a CLI tool in Node.js. It authenticates using saved browser credentials, lists all my recordings, and batch-downloads the audio files along with their speaker diarization data.

*   I used `commander.js` for the command-line interface. It's straightforward. The main problem was the authentication flow without a public API.
*   Instead of parsing the web app's HTML with CSS selectors, which would break every time Google updates something, I queried the browser's accessibility tree. It gives a clean, structured view of the page content and is much more stable than the underlying DOM. I've used a11y trees for testing before, but I hadn't thought of using them to pull data out when there's no API.
*   I integrated the Chrome DevTools Protocol during development. I could inspect the live page state and interact with the browser while my script was running, so debugging went much faster.

I'll use the accessibility tree approach again for web apps that don't have proper APIs. My recordings are out now.

Next: Clean up the code and maybe open-source it.
