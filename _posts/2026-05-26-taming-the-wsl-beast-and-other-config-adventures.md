---
layout: post
title: "Taming the WSL beast (and other config adventures)"
date: 2026-05-26
source_draft: "drafts/claude-config"
tags: [wsl, config, dotfiles, dev environment, memory management, windows]
---

My `claude-config` repo holds my dev environment: dotfiles, system settings, small tweaks. It's my own "infrastructure as code" for my machines, so setting up a new laptop or coming back from a fresh OS install is easier.

This week had a lot of `auto-sync` commits, which means the automation that keeps the repo in sync with my live configs is working. The one real change was adding the `wslconfig` reference.

WSL had a memory problem that went both ways. Either it took so much RAM that the Windows host slowed down, or it reclaimed memory too aggressively and my dev tools inside WSL stuttered and froze.

*   I added `8GB cap` and `autoMemoryReclaim=gradual` to the config. 8GB works on my machine: WSL has enough room for most tasks and Windows doesn't run short.
*   `gradual` reclaim made the biggest difference. Before, when WSL freed memory, everything would pause for a moment. With `gradual` I barely notice it.
*   I had tried only capping the memory before, but the sudden drops were still there. I didn't know about the `gradual` option until now.

Next: Keep an eye out for other system configs that could use some love and optimization.
