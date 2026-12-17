---
layout: post
title: "Maintenance Mode: Small Wins, Big Impact"
date: 2026-04-03
source_draft: "drafts/side-projects-roundup"
tags: [Electron, Python, DevOps, Maintenance, Productivity, SEO]
---

In Jan-Feb I didn't build anything big. I went through small tasks I'd been putting off across several side projects.

*   Fixed a bug in my Electron desktop audio converter. The MP3 bitrate calculation was off when targeting a specific file size, because I was using the wrong formula for variable bitrate (VBR).
*   Learned that Windows `.ico` files need multiple resolutions embedded to look sharp at different display scales. Regenerated the converter's app icon with them.
*   Built a Python project template to start *any* new project from. It has structured JSON logging (readable by humans and machines), environment-based configuration management, a basic CI workflow, and VS Code settings with Python analysis. I don't want to set these up from scratch again. It already saved me time on two new projects.
*   Updated my GitHub profile README so it says more, and added an MIT license to the profile repo.
*   Set up `og:image` and meta keywords on the blog for SEO.

Next: Some deeper architectural refactors.
