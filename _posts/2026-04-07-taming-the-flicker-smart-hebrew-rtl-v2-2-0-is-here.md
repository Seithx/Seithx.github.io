---
layout: post
title: "Taming the Flicker: `smart-hebrew-rtl` v2.2.0 is Here!"
date: 2026-04-07
source_draft: "drafts/smart-hebrew-rtl"
tags: [browser extension, RTL, flicker-free, MutationObserver, web development, side project]
---

`smart-hebrew-rtl` v2.2.0 is out. The browser extension detects Hebrew text on web platforms and reformats it so it displays correctly Right-to-Left (RTL) without breaking the other languages around it. The main goal for v2.2.0 was *instant*, *flicker-free* RTL rendering, especially for streaming content. It took a few months, more than I expected.

*   Flicker-free RTL for streaming content was the hardest part. I tried "sticky CSS", native `dir` attributes and other things, and ended up with a "two-phase streaming RTL" approach. Most fixes solved one problem and exposed another.
*   A bug made input fields (like ChatGPT's) freeze. Observing `characterData` mutations was too aggressive. I removed that observer and now skip *all* mutations from editable areas. The extension watches less and is more stable.
*   To debug the streaming issues I built a diagnostic tool on the Chrome DevTools Protocol (CDP). I used it for cross-platform testing, simulating rendering speeds, and inspecting DOM changes, especially on Claude.ai.
*   Chrome rejected the manifest a few times (non-numeric suffixes, `_comment` key warnings).
*   Outside the code: rewrote the Chrome Web Store description, added feedback links and post-update notifications to the popup, and reorganized the project structure.

The diagnostic tool is what let me see the flicker problem and fix it.

Next: Monitor feedback and plan for minor bug fixes.
