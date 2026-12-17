---
layout: post
title: "From a Simple RTL Fix to Compressing Files in Termux"
date: 2025-10-10
---

I wanted to use the Claude Android app with proper right-to-left (RTL) text for Hebrew, because I prefer the native app to the browser. I ended up somewhere else entirely.

*   Android's Developer Options has a "Force RTL layout direction" setting. Turning it on fixed the Hebrew text in Claude, but it also flipped the *entire* app UI, which was just as unusable.
*   I only wanted the text flipped, not the layout. I started working out with Claude a simple accessibility overlay app that would find and fix only the text elements. Other people might use it too.
*   To build an Android app I needed the Android IDE. I didn't have the 5GB of free space it needs.
*   So the task became freeing up disk space. I've had trouble before finding good tools to compress files (especially APKs) on the phone itself. This time I asked Perplexity, and the answer was Termux: a Linux environment on the phone where I can run compression scripts directly.

The RTL issue isn't solved yet. I did learn how to use Termux for system tasks on the phone.

Next: Finish compressing my files to free up 5-7GB and *finally* install the Android IDE.

---
*Tags: Android, RTL, yak shaving, Termux, accessibility, developer log*
