# 30 Enterprise Workflow Health Monitor

Portfolio demo by **Khin Mg San**. This is not client work and not a production deployment.

## Problem

Dividing a queue by zero workers produces a nonsense scale flag, and three failures should be an incident a person can see.

## What this workflow does

workers must be greater than zero or the payload is rejected. scaleReview is queue/workers above 5. incident is failed at least 3. Severity is page, ticket, or ok. Self-heal is false in the demo so this monitor does not restart executions by itself.

## Fixture result

Input:

```json
{
  "queue": 12,
  "failed": 3,
  "workers": 2
}
```

Domain result (extra fields live under `advanced` at runtime):

```json
{
  "scaleReview": true,
  "incident": true
}
```

## What changed

Rewritten from “n8n Silent Workflow Check”, whose notes link to duskwatch.me. The n8n.io author was not confidently matched. The original portfolio divide-by-zero case is now a validation error. The shared error-handler workflow is the other half of this design.

## Attribution

This is a modified work. Copyright (c) 2024-2026 Enes Cingoz. The collection is [enescingoz/awesome-n8n-templates](https://github.com/enescingoz/awesome-n8n-templates), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Changes were made. The creator has not endorsed this modification.
Template: n8n Silent Workflow Check (`devops/n8n Silent Workflow Check.json`).
The export links to duskwatch.me. n8n.io search did not confidently match that title to a user, so no person is named.

## How to run

1. Import `workflow.json` into n8n 2.50 (also valid node versions for late 1.x exports: webhook 2.1, code 2, HTTP Request 4.4).
2. Import `workflows/00-error-handler/workflow.json` and set it as this workflow’s error workflow.
3. For a local demo, set `PORTFOLIO_ALLOW_UNAUTHENTICATED=true` and `MOCK_BASE_URL` to a mock you control. The checked-in tests use `http://127.0.0.1:8787`.
4. Production should set `PORTFOLIO_WEBHOOK_TOKEN` and `PORTFOLIO_ALLOW_UNAUTHENTICATED=false`.
5. Create an n8n Header Auth credential named `30 n8n API (Header Auth)` only when you set `useLive: true` and `LIVE_API_BASE_URL`.

Webhook path: `khin-30-workflow-health-monitor`.

Intended free-tier services, not called by the demo path: n8n API on your own instance, Telegram or Slack, Supabase.

## Tests

Offline checks and the n8n runtime log are in `tests/RESULTS.md`. This README does not claim a runtime pass by itself.
