---
layout: post
title: "Kicking off the LLM code token toolkit"
date: 2026-05-29
source_draft: "drafts/claude-code-token-toolkit"
tags: [LLM, tokenization, side project, developer tools, code analysis, personal project]
---

I started the LLM code token toolkit I've been thinking about for a while. It's called `claude-code-token-toolkit`. I keep running into context window limits when I work with code, and I want a tool that shows me the token cost of a codebase, breaks it down, and maybe helps optimize it for different LLMs.

*   The first commit, "Initial commit: catalog + analyzer", was a couple of empty files. The "catalog" is for organizing code and the "analyzer" is for counting tokens.
*   I went through five names before settling on `claude-code-token-toolkit`. It says what it does, but it's a bit clunky.
*   The README took more time than I expected. I added a "vision" section and an "honest current-state" section. Writing them helped me sort out what I actually want from it. I also started a basic TODO list.
*   I had the idea for ages and kept not starting. Turning it into code, even placeholders, was slow. I kept the initial scope small: token counting first, nothing else.

Now there's something in the repo, even if it's tiny.

Next: Implement the actual tokenization logic.
