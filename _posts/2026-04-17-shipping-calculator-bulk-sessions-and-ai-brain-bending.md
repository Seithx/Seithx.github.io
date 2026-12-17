---
layout: post
title: "Shipping calculator: Bulk, sessions, and AI brain-bending"
date: 2026-04-17
source_draft: "drafts/ups-shipping-calculator"
tags: [shipping, bulk upload, session management, AI integration, debugging, web development]
---

The shipping cost calculator gives quick estimates: you enter dimensions, weight and destination and get a ballpark figure for logistics or product pricing. It started as a simple form. This sprint added bulk calculations, sessions and some AI groundwork.

*   Before, it handled one item at a time. Now users can upload files or enter multiple items. Parsing the data, handling errors on individual items, and getting the UI to show everything took a lot of work. I lost too much time on an off-by-one error that only showed up with exactly 17 items. I still don't know why 17.
*   Sessions keep state for multi-item calculations, so the tool remembers user choices across steps and navigation. The hard part was balancing persistence against backend complexity and security. A misconfigured session store almost wiped my test data.
*   Added Claude settings for AI integration. I'm not sure yet what I'll use it for (packaging suggestions, route optimization?). The setup was easier than I expected. Getting useful, consistent output from the API will take prompt engineering.
*   Bulk uploads mean more bad data, so I started writing validation scripts to catch problems early. I'm also still normalizing line endings in 2024.

Bulk processing made me think more about scalability and error handling and about edge cases in longer user flows.

Next: More work on the AI integration with Claude.
