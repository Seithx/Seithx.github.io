---
layout: post
title: "VisionMaker: Growing pains and pruning gains"
date: 2026-05-12
source_draft: "drafts/visionmaker"
tags: [computer vision, monorepo, YOLO, SSIM, refactoring, data annotation]
---

VisionMaker is a pipeline for annotating visual data, specifically for material science work involving silica. It's meant to help our ARAD team by automating image and video frame labeling. A lot changed this week.

*   We got the first ARAD silica pipeline running and hit the data volume right away. I added SSIM (Structural Similarity Index Measure) for frame deduplication. At a 0.95 threshold it verified a ~40% drop in frames, which cuts processing time and storage.
*   VisionMaker had outgrown its original structure, so I moved everything into a monorepo with a per-project layout. That meant rethinking how the components talk to each other, and checking that nothing broke along the way.
*   Cleanup. I dropped an old "junction" component that caused more trouble than it was worth. Standardized the labeling naming conventions and set up consistent subfolder reports. Removed the older `cluster` and `silica_filter` tools and some outdated `reports/` and `references/` directories.
*   We retired OWLv2 and brought in YOLO for object detection. I set up training and prediction pipelines for YOLO and restructured the docs to match the changes.

Most of the week was restructuring and removing old pieces, not new features.

Next: Integrating new data sources and refining the YOLO models further.
