# 05 Recruiting Screener with Bias Guard

Portfolio demo by **Khin Mg San**. This is not client work and not a production deployment.

## Problem

Keyword screens reject candidates silently, and a model that sees age or religion language should not be the one who says no.

## What this workflow does

Required skills are matched deterministically. humanReview is always true and autoReject is always false. Optional CV text is redacted for emails and phone numbers, and protected-attribute language raises a bias flag.

## Fixture result

Input:

```json
{
  "required": [
    "n8n",
    "api"
  ],
  "skills": [
    "n8n",
    "python"
  ]
}
```

Domain result (extra fields live under `advanced` at runtime):

```json
{
  "matched": [
    "n8n"
  ],
  "humanReview": true
}
```

## What changed

Rewritten from n3witalia’s “AI Automated HR Workflow for CV Analysis and Candidate Evaluation” (n8n.io/workflows/2860). The demo does not email a rejection and does not send the raw CV to a model.

## Attribution

This is a modified work. Copyright (c) 2024-2026 Enes Cingoz. The collection is [enescingoz/awesome-n8n-templates](https://github.com/enescingoz/awesome-n8n-templates), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Changes were made. The creator has not endorsed this modification.
Template: AI Automated HR Workflow for CV Analysis and Candidate Evaluation (`OpenAI_and_LLMs/AI Automated HR Workflow for CV Analysis and Candidate Evaluation.json`).
Original n8n community author: n3witalia (https://n8n.io/workflows/2860).

## How to run

1. Import `workflow.json` into n8n 2.50 (also valid node versions for late 1.x exports: webhook 2.1, code 2, HTTP Request 4.4).
2. Import `workflows/00-error-handler/workflow.json` and set it as this workflow’s error workflow.
3. For a local demo, set `PORTFOLIO_ALLOW_UNAUTHENTICATED=true` and `MOCK_BASE_URL` to a mock you control. The checked-in tests use `http://127.0.0.1:8787`.
4. Production should set `PORTFOLIO_WEBHOOK_TOKEN` and `PORTFOLIO_ALLOW_UNAUTHENTICATED=false`.
5. Create an n8n Header Auth credential named `05 LLM API (OpenAI-compatible)` only when you set `useLive: true` and `LIVE_API_BASE_URL`.

Webhook path: `khin-05-recruiting-screener`.

Intended free-tier services, not called by the demo path: Gemini or Groq free, Google Sheets, Cal.com free.

## Tests

Offline checks and the n8n runtime log are in `tests/RESULTS.md`. This README does not claim a runtime pass by itself.
