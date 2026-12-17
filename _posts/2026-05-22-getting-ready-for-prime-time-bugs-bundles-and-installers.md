---
layout: post
title: "Getting ready for prime time: Bugs, bundles, and installers"
date: 2026-05-22
source_draft: "drafts/enhanchedsynagouge"
tags: [desktop app, installer, data persistence, debugging, date time, Inno Setup]
---

I worked on getting the Synagogue Display System ready for real deployment. It's a custom app that shows service times, announcements and Yahrzeit info in lobbies, and it should be easy to manage without a browser. This round was bug fixes and turning it into an installable application.

*   A midnight UTC date bug was messing up the Yahrzeit calculations. UTC versus local time always gets me, and it took a while to find. I also fixed glitches with image drag and scale, sorted the memorial ordering, and got the general and Yahrzeit slideshows working together.
*   I realized updates would wipe out all the user data, including the memorial data people had entered by hand. I moved user data, specifically the memorial list, outside the application bundle into `%APPDATA%`, so updates don't delete it. I hadn't done that before.
*   Documentation took longer than I expected, as usual. I added demo videos showing how to use it, and updated the TODO list with backup links and the distribution roadmap.
*   Built an Inno Setup installer. The important part was Task Scheduler autostart, so the app launches on its own when the computer boots with no manual clicks. The Task Scheduler part took some trial and error.

It's now a desktop application I can deploy, not a collection of scripts.

Next: Final testing and initial pilot deployment.
