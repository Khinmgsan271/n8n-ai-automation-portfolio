# 16 Document Extraction and Q&A Assistant

Portfolio demo by **Khin Mg San**. This is not client work and not a production deployment.

## Problem

An extractor that returns an invoice number it did not see in the text will poison the ledger.

## What this workflow does

Invoice id and total are regular expressions over the text you send. A grounded flag checks that the invoice id and the printed total actually occur in that text. Page and citation fields are ready for a later chunker.

## Fixture result

Input:

```json
{
  "text": "Invoice: INV-123 Total: 99.50"
}
```

Domain result (extra fields live under `advanced` at runtime):

```json
{
  "invoice": "INV-123",
  "total": 99.5
}
```

## What changed

Rewritten from jimleuk’s “Build a Financial Documents Assistant using Qdrant and Mistral.ai” (n8n.io/workflows/2335). The demo does not embed files and does not read a local disk trigger.

## Attribution

This is a modified work. Copyright (c) 2024-2026 Enes Cingoz. The collection is [enescingoz/awesome-n8n-templates](https://github.com/enescingoz/awesome-n8n-templates), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Changes were made. The creator has not endorsed this modification.
Template: Build a Financial Documents Assistant using Qdrant and Mistral.ai (`AI_Research_RAG_and_Data_Analysis/Build a Financial Documents Assistant using Qdrant and Mistral.ai.json`).
Original n8n community author: Jimleuk (n8n.io jimleuk) (https://n8n.io/workflows/2335).

## How to run

1. Import `workflow.json` into n8n 2.50 (also valid node versions for late 1.x exports: webhook 2.1, code 2, HTTP Request 4.4).
2. Import `workflows/00-error-handler/workflow.json` and set it as this workflow’s error workflow.
3. For a local demo, set `PORTFOLIO_ALLOW_UNAUTHENTICATED=true` and `MOCK_BASE_URL` to a mock you control. The checked-in tests use `http://127.0.0.1:8787`.
4. Production should set `PORTFOLIO_WEBHOOK_TOKEN` and `PORTFOLIO_ALLOW_UNAUTHENTICATED=false`.
5. Create an n8n Header Auth credential named `16 Embeddings or LLM (Header Auth)` only when you set `useLive: true` and `LIVE_API_BASE_URL`.

Webhook path: `khin-16-document-qa-assistant`.

Intended free-tier services, not called by the demo path: Qdrant Cloud free, Gemini or Mistral free tier, Google Drive.

## Tests

Offline checks and the n8n runtime log are in `tests/RESULTS.md`. This README does not claim a runtime pass by itself.
