---
layout: post
title: "Automating invoices with Apps Script and Gemini"
date: 2026-05-05
source_draft: "drafts/invoice-processing"
tags: [google-apps-script, gemini-ai, automation, pdf-extraction, accounting, rtl-support]
---

A client's accounting team was entering supplier invoices by hand. Every week they opened dozens of PDFs, read the details and typed them into their ERP, 15-30 minutes per invoice. I built a system that automates this, and it runs entirely on Google Apps Script.

There are no servers, no deployment pipeline and nothing to maintain, and the team already works in Google Sheets all day. A file watcher monitors their inbox and Gemini AI pulls out structured data. If the fast model isn't confident, it moves up to a larger one. Results go into a spreadsheet and the system generates ERP export files. There's also a Hebrew web dashboard for review.

What took the most work:

*   Multi-invoice PDFs. Some suppliers put five or more invoices in one file. I had to detect these, split them, pull out the unique invoice numbers, and merge rows for an invoice that runs across pages.
*   Gemini sometimes made up dates. I added validation ranges, and a date that looks suspicious gets re-extracted with the stronger model.
*   Hebrew RTL in the review dashboard. Hebrew mixed with numbers and English text broke in ways I didn't expect, and it took a while to sort out.
*   The Apps Script 6-minute timeout. With dozens of invoices I hit the execution limit, so I built a checkpoint and resume system that continues processing across multiple runs.
*   The ERP import format: specific tab delimiters, DD/MM/YY dates, exact column positions. One wrong character and the import fails silently, which makes it slow to debug.

Flash gets about 85% of invoices right. The ones it struggles with (bad handwriting, unusual layouts) go to the bigger model automatically. I save both model responses so I can compare them and improve the prompts over time.

It started as "just parse some PDFs" and ended up as full accounts payable automation. The client went from 30 minutes per batch to a 5-minute review.

Next: Refine prompt engineering for edge cases.
