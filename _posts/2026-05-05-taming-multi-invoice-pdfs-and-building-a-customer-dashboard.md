---
layout: post
title: "Taming multi-invoice PDFs and building a customer dashboard"
date: 2026-05-05
source_draft: "drafts/invoice-system"
tags: [AI, LLM, Google Apps Script, data extraction, invoice processing, automation, dashboard, debugging]
---

This round on the invoice processing project was about multi-invoice PDFs and a customer dashboard. The system uses AI to pull the supplier, amounts and line items out of invoices and writes structured files for the accounting systems, so there's less manual data entry and fewer human errors.

*   AI extraction. I turned on the LLM's "thinking mode", made the date prompts clearer, and added validations (9-digit supplier HP, total has to match subtotal + VAT). If validation fails or key fields are missing, it falls back to a stronger model or flags the invoice for review.
*   File management and auditing. I wrote an `auditInvoiceFiles()` function that scans folders, hashes files and finds duplicates. It can resume where it stopped and has a timeout. Fixed a bug with empty audit arrays. Added inbox utilities that move unique files, trash duplicates and keep track of full file paths.
*   Multi-invoice PDFs. I redid the data model, added `parent_row_id`, and made child rows inherit their sources. The re-processing logic took the longest: handling existing child rows, deleting old data, merging. It only came together once I broke it into smaller pieces. Now these go to the Pro model, duplicates are skipped, and the tricky batches export.
*   TXT export. Dates are now `DD/MM/YY` (existing files needed a one-time fix) and the export is tab-delimited. It now includes allocation numbers and the Google Drive URL of the original invoice.
*   Customer web dashboard in Google Apps Script (GAS). Full Hebrew UI, translated messages, direct data editing. I added fallback chains for expense accounts, split settings and per-status guidance. Users can edit line items, rename suppliers and compare amounts. Fixed a few UI bugs along the way.

The multi-invoice logic and getting the GAS UI to behave were where I got stuck the most. Both work now.

Next: Address remaining TODOs and refine the dashboard's user experience.
