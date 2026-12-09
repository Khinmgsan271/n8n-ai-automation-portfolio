# 09 Invoice OCR, Validation and Approval

Portfolio demo by **Khin Mg San**. This is not client work and not a production deployment.

## Problem

An invoice total that does not equal subtotal plus tax should never be marked valid, and a large bill should wait for a person.

## What this workflow does

valid is true only when subtotal + tax matches total within one cent. Totals at or above 1000, duplicates, or a failed check raise the gate. The demo takes numbers directly; OCR is the live branch.

## Fixture result

Input:

```json
{
  "subtotal": 100,
  "tax": 7,
  "total": 107
}
```

Domain result (extra fields live under `advanced` at runtime):

```json
{
  "valid": true
}
```

## What changed

Rewritten from the LlamaParse invoice template in the Enes Cingoz collection. A similar n8n.io template uses a different model stack, so that username is not credited. Synthetic totals are the fixture, not a scanned customer invoice.

## Attribution

This is a modified work. Copyright (c) 2024-2026 Enes Cingoz. The collection is [enescingoz/awesome-n8n-templates](https://github.com/enescingoz/awesome-n8n-templates), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Changes were made. The creator has not endorsed this modification.
Template: Invoice data extraction with LlamaParse and OpenAI (`PDF_and_Document_Processing/Invoice data extraction with LlamaParse and OpenAI.json`).
n8n.io search returned a related LlamaParse template with a different model stack. That author is not credited as the source of this file.

## How to run

1. Import `workflow.json` into n8n 2.50 (also valid node versions for late 1.x exports: webhook 2.1, code 2, HTTP Request 4.4).
2. Import `workflows/00-error-handler/workflow.json` and set it as this workflow’s error workflow.
3. For a local demo, set `PORTFOLIO_ALLOW_UNAUTHENTICATED=true` and `MOCK_BASE_URL` to a mock you control. The checked-in tests use `http://127.0.0.1:8787`.
4. Production should set `PORTFOLIO_WEBHOOK_TOKEN` and `PORTFOLIO_ALLOW_UNAUTHENTICATED=false`.
5. Create an n8n Header Auth credential named `09 Parser or LLM (Header Auth)` only when you set `useLive: true` and `LIVE_API_BASE_URL`.

Webhook path: `khin-09-invoice-ocr-approval`.

Intended free-tier services, not called by the demo path: LlamaParse free tier or a local parser, Gemini free, Google Sheets.

## Tests

Offline checks and the n8n runtime log are in `tests/RESULTS.md`. This README does not claim a runtime pass by itself.
