# 07 Inventory and Data ETL Sync

Portfolio demo by **Khin Mg San**. This is not client work and not a production deployment.

## Problem

Stock sync jobs fail quietly, and a negative available count should not be written as if it were healthy.

## What this workflow does

Available is stock minus reserved. Reorder is true when available is under the threshold. Negative available is quarantined. The HTTP step retries and, on 4xx/5xx, records integration_failed instead of dropping the row.

## Fixture result

Input:

```json
{
  "stock": 8,
  "reserved": 3,
  "threshold": 6
}
```

Domain result (extra fields live under `advanced` at runtime):

```json
{
  "available": 5,
  "reorder": true
}
```

## What changed

Rewritten from “Resilient REST API Sync with Retries, Validation, and Sanitized Errors”. The original n8n.io author was not confidently identified, so only the template title and Enes Cingoz’s collection are credited. Error text is sanitized before it is returned.

## Attribution

This is a modified work. Copyright (c) 2024-2026 Enes Cingoz. The collection is [enescingoz/awesome-n8n-templates](https://github.com/enescingoz/awesome-n8n-templates), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Changes were made. The creator has not endorsed this modification.
Template: Resilient REST API Sync with Retries, Validation, and Sanitized Errors (`Other_Integrations_and_Use_Cases/Resilient REST API Sync with Retries, Validation, and Sanitized Errors.json`).
n8n.io search did not return a confident title match.

## How to run

1. Import `workflow.json` into n8n 2.50 (also valid node versions for late 1.x exports: webhook 2.1, code 2, HTTP Request 4.4).
2. Import `workflows/00-error-handler/workflow.json` and set it as this workflow’s error workflow.
3. For a local demo, set `PORTFOLIO_ALLOW_UNAUTHENTICATED=true` and `MOCK_BASE_URL` to a mock you control. The checked-in tests use `http://127.0.0.1:8787`.
4. Production should set `PORTFOLIO_WEBHOOK_TOKEN` and `PORTFOLIO_ALLOW_UNAUTHENTICATED=false`.
5. Create an n8n Header Auth credential named `07 Sheets or Postgres (Header Auth)` only when you set `useLive: true` and `LIVE_API_BASE_URL`.

Webhook path: `khin-07-inventory-etl-sync`.

Intended free-tier services, not called by the demo path: Supabase Postgres, Google Sheets, Airtable free.

## Tests

Offline checks and the n8n runtime log are in `tests/RESULTS.md`. This README does not claim a runtime pass by itself.
