# 10 Financial Reporting and Month-End Pack

Portfolio demo by **Khin Mg San**. This is not client work and not a production deployment.

## Problem

A month-end commentary that invents a number the trial balance does not contain will mislead the person who signs the pack.

## What this workflow does

Revenue, expenses and profit are sums of the arrays you send. The commentary sentence is built only from those three figures, then checked so every number in the sentence is one of them. Sending stays blocked until approval.

## Fixture result

Input:

```json
{
  "revenue": [
    100,
    200
  ],
  "expenses": [
    80,
    50
  ]
}
```

Domain result (extra fields live under `advanced` at runtime):

```json
{
  "revenue": 300,
  "expenses": 130,
  "profit": 170
}
```

## What changed

Rewritten from the month-end pack whose notes link to finamatik.com/work/month-end-close-pack. The n8n.io username was not confidently matched. AI commentary in the demo cannot introduce a fourth figure.

## Attribution

This is a modified work. Copyright (c) 2024-2026 Enes Cingoz. The collection is [enescingoz/awesome-n8n-templates](https://github.com/enescingoz/awesome-n8n-templates), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Changes were made. The creator has not endorsed this modification.
Template: Run month end close checks and send a management pack with AI commentary (`Other_Integrations_and_Use_Cases/Run month end close checks and send a management pack with AI commentary.json`).
Original n8n community author: Finamatik (named in the template notes) (https://finamatik.com/work/month-end-close-pack).

## How to run

1. Import `workflow.json` into n8n 2.50 (also valid node versions for late 1.x exports: webhook 2.1, code 2, HTTP Request 4.4).
2. Import `workflows/00-error-handler/workflow.json` and set it as this workflow’s error workflow.
3. For a local demo, set `PORTFOLIO_ALLOW_UNAUTHENTICATED=true` and `MOCK_BASE_URL` to a mock you control. The checked-in tests use `http://127.0.0.1:8787`.
4. Production should set `PORTFOLIO_WEBHOOK_TOKEN` and `PORTFOLIO_ALLOW_UNAUTHENTICATED=false`.
5. Create an n8n Header Auth credential named `10 Sheets or LLM (Header Auth)` only when you set `useLive: true` and `LIVE_API_BASE_URL`.

Webhook path: `khin-10-financial-reporting`.

Intended free-tier services, not called by the demo path: Google Sheets, Gemini free, Supabase, Gmail.

## Tests

Offline checks and the n8n runtime log are in `tests/RESULTS.md`. This README does not claim a runtime pass by itself.
