---
layout: post
title: "Agents, anonymization, and the DOCX deep dive"
date: 2026-04-21
source_draft: "drafts/weaverai_agents_mcp"
tags: [agents, AI, n8n, Flowise, DOCX, anonymization, vector database, debugging]
---

Weaverai_Agents_MCP is my AI agent system. The agents should handle multi-step tasks on real data, with Flowise orchestrated together with n8n for workflow automation. This week I worked on the n8n skill library, the anonymizer, and DOCX translation.

*   Got the basic Flowise and n8n structure running, then built the n8n workflow vector database, which is the agent's "skill library." I ingested 6902 workflows. There was a small Windows encoding problem early on. I integrated Voyage's rerank-2.5-lite, which improved search relevance, and built a "workflow build loop" that constructs n8n workflows on the fly.
*   Most of the effort went into the WAIP (Weaverai Anonymizer Pipeline): a full anonymization service with n8n helpers and a LiteLLM skill. The main goal was getting DOCX translation to work together with the anonymizer.
*   For DOCX translation I had to go into the document's XML to handle RTL/LTR bidirectional text, stripping it from styles, section properties, and even table visual properties. I hadn't touched these XML and document standards in ages. Debugging the prompts for `supergemma` and the `translate-docx` workflow was tricky too. The model had to reason properly without overthinking every request.
*   Added a `/deploy` endpoint for remote updates, for continuous integration. Raised the Code node deadline to 290s because of task runner timeouts.

I kept switching between vector databases, prompts, n8n workflows and low-level document parsing. The hardest part was the DOCX handling and making the anonymizer work across different document structures and languages. The system can now find, build and run workflows and anonymize and translate documents.

Next: Refine the anonymizer's accuracy and expand its capabilities to more document types.
