# 32 Spend Approval with Escalation

Portfolio demo by **Khin Mg San**. This is not client work and not a production deployment.

## Problem

A 1200-dollar software request should not auto-approve, and a single approver is a weak control at that amount.

## What this workflow does

Under 200 auto-approves. From 200 to under 1000 the manager is pending. At 1000 and above the director is pending and fourEyes is true. Out-of-office switches the approver name to a deputy. The demo does not post to Slack.

## Fixture result

Input:

```json
{
  "requester": "a@example.com",
  "amount": 1200,
  "currency": "USD",
  "category": "software"
}
```

Domain result (extra fields live under `advanced` at runtime):

```json
{
  "tier": "director",
  "approver": "director",
  "status": "pending_approval",
  "fourEyes": true
}
```

## What changed

New project for this portfolio, rewritten from the spend-routing template whose notes link to finamatik.com/work/approval-workflow. The n8n.io user was not confidently matched. Thresholds and the four-eyes flag are explicit and tested with a 40-dollar auto-approve edge.

## Attribution

This is a modified work. Copyright (c) 2024-2026 Enes Cingoz. The collection is [enescingoz/awesome-n8n-templates](https://github.com/enescingoz/awesome-n8n-templates), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Changes were made. The creator has not endorsed this modification.
Template: Route spend requests to approvers by threshold with deputies, reminders and escalation (`Other_Integrations_and_Use_Cases/Route spend requests to approvers by threshold with deputies, reminders and escalation.json`).
Original n8n community author: Finamatik (named in the template notes) (https://finamatik.com/work/approval-workflow).

## How to run

1. Import `workflow.json` into n8n 2.50 (also valid node versions for late 1.x exports: webhook 2.1, code 2, HTTP Request 4.4).
2. Import `workflows/00-error-handler/workflow.json` and set it as this workflow’s error workflow.
3. For a local demo, set `PORTFOLIO_ALLOW_UNAUTHENTICATED=true` and `MOCK_BASE_URL` to a mock you control. The checked-in tests use `http://127.0.0.1:8787`.
4. Production should set `PORTFOLIO_WEBHOOK_TOKEN` and `PORTFOLIO_ALLOW_UNAUTHENTICATED=false`.
5. Create an n8n Header Auth credential named `32 Slack or Sheets (Header Auth)` only when you set `useLive: true` and `LIVE_API_BASE_URL`.

Webhook path: `khin-32-spend-approval-escalation`.

Intended free-tier services, not called by the demo path: Slack free, Google Sheets, Supabase.

## Tests

Offline checks and the n8n runtime log are in `tests/RESULTS.md`. This README does not claim a runtime pass by itself.
