# 29 Construction Project Tracker and Photo Reports

Portfolio demo by **Khin Mg San**. This is not client work and not a production deployment.

## Problem

A site report that only lives in a giant sheet is hard to escalate when progress is behind plan and the budget is thin.

## What this workflow does

Schedule variance is actual minus planned. Budget remaining is budget minus spent. Review is true when actual is below planned, which matches the original portfolio rule for these percent-style fixtures. Photo notes are redacted and not sent to a vision model in the demo.

## Fixture result

Input:

```json
{
  "planned": 80,
  "actual": 65,
  "budget": 1000,
  "spent": 900
}
```

Domain result (extra fields live under `advanced` at runtime):

```json
{
  "scheduleVariance": -15,
  "budgetRemaining": 100,
  "review": true
}
```

## What changed

The numbers follow Khin’s original tracker. The photo-report framing is adapted from DataDrivenConstruction’s MIT project (111 nodes in the upstream file). Those nodes were not copied. The graph here is a small, testable design instead of a modularised dump of the 111-node original.

## Attribution

Copyright (c) 2025 DataDrivenConstruction. MIT License. The copyright and permission notice are kept in `sources/construction-project-photo-reports/LICENSE`.
Source: [datadrivenconstruction/Project-management-n8n-with-task-management-and-photo-reports](https://github.com/datadrivenconstruction/Project-management-n8n-with-task-management-and-photo-reports).
Template: Project-management-n8n-with-task-management-and-photo-reports.
Original n8n community author: DataDrivenConstruction (https://github.com/datadrivenconstruction/Project-management-n8n-with-task-management-and-photo-reports).

## How to run

1. Import `workflow.json` into n8n 2.50 (also valid node versions for late 1.x exports: webhook 2.1, code 2, HTTP Request 4.4).
2. Import `workflows/00-error-handler/workflow.json` and set it as this workflow’s error workflow.
3. For a local demo, set `PORTFOLIO_ALLOW_UNAUTHENTICATED=true` and `MOCK_BASE_URL` to a mock you control. The checked-in tests use `http://127.0.0.1:8787`.
4. Production should set `PORTFOLIO_WEBHOOK_TOKEN` and `PORTFOLIO_ALLOW_UNAUTHENTICATED=false`.
5. Create an n8n Header Auth credential named `29 Sheets or Drive (Header Auth)` only when you set `useLive: true` and `LIVE_API_BASE_URL`.

Webhook path: `khin-29-construction-project-tracker`.

Intended free-tier services, not called by the demo path: Telegram, Google Drive or Sheets, Supabase, Gemini vision free tier.

## Tests

Offline checks and the n8n runtime log are in `tests/RESULTS.md`. This README does not claim a runtime pass by itself.
