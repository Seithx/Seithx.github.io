---
layout: post
title: "Building my personal AI code hooks"
date: 2026-06-05
tags: [AI, developer tools, bash, claude, python, workflow, debugging, documentation]
---

I use AI assistants a lot, and some of the patterns and scripts I built are useful in any project. `claude-hooks` takes the generic parts out into a personal toolkit. I want AI inside my dev workflow, so I can get quick answers, refactor suggestions, or an explanation of complex code without leaving the terminal.

*   I ported `rtk` and its helper `rtk_report.py` into the new setup. The hook generates summaries based on code context. I left it out of the very first commit by mistake.
*   The `rtk` hook messed up the output of `grep` or `find` commands. My workaround is `exclude_commands`. It's clunky but it fixes it for now. This bug took me a while to figure out.
*   Installing `claude-hooks` had some traps. I documented a "read-once copy-not-junction" approach (don't symlink, just copy the files) to avoid weird issues. I also added a note on `tiktoken` for API cost management, and another general `rtk` gotcha.
*   I added `smart-ask-bash`, which gives AI help right in the bash shell, for things like "how do I do X with Y command?" It started from an older config of mine and needed some changes to make it generic.

Making code from one specific context generic means going through every dependency and assumption it has. The install docs are mostly for future me.

Next: Refine existing hooks and explore adding more AI-powered refactoring tools.
