---
layout: post
title: "From Spreadsheets to Instant Quotes: My Latest Dev Adventure"
date: 2026-04-03
source_draft: "drafts/shipping-calculator"
tags: [React, TypeScript, Desktop App, Vitest, Refactoring, Logistics]
---

This month I finished a shipping cost calculator for a logistics company. Their sales team spent too much time cross-referencing Excel spreadsheets to work out rates, especially for multi-item shipments and dimensional weight rules. I built a React + TypeScript desktop app that does it instantly and gives tips like 'reduce one dimension by 3cm to avoid the oversized surcharge.'

Most of the month went into hardening the code:

*   Broke the huge `App.tsx` into 6 smaller components.
*   Fixed all 52 TypeScript strict-mode errors. The code used `any` a lot before.
*   Wrote 74 Vitest tests for weight ranges, zones, and edge cases in the pricing logic.
*   Added `localStorage` so the form state persists after a restart.
*   Made a custom app icon for the Windows EXE build.
*   ESLint v9 came out in the middle of the refactor and broke my config. That took too long to fix.
*   Windows GitBash mangled `npm` output again, so I redirected output to temp files. This keeps happening on my setup.

The pricing logic was the hard part: dimensional weight comparisons, pallet thresholds, and zones that change every quarter. The 74 tests check every calculation.

Next: Starting on some new backend tech for an upcoming project.
