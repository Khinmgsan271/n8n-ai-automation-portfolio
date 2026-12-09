# 17 WhatsApp Support and Lead Router

Portfolio demo by **Khin Mg San**. This is not client work and not a production deployment.

## Problem

A WhatsApp bot that replies to “free money” the same way it replies to “where is my order” wastes agents and can spam people.

## What this workflow does

Order language routes to the orders queue. Giveaway language is spam and opens the gate. send is always false in the result, so the demo does not message anyone. Business hours are recorded when you pass localHour.

## Fixture result

Input:

```json
{
  "message": "where is my order"
}
```

Domain result (extra fields live under `advanced` at runtime):

```json
{
  "queue": "orders",
  "send": false
}
```

## What changed

Rewritten from the Meta Cloud API qualification template whose notes link to finamatik.com/work/whatsapp-lead-agent. The n8n.io user was not confidently matched. HMAC-style provider verification belongs in front of this workflow in production; the demo router assumes the body is already your normalized message.

## Attribution

This is a modified work. Copyright (c) 2024-2026 Enes Cingoz. The collection is [enescingoz/awesome-n8n-templates](https://github.com/enescingoz/awesome-n8n-templates), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Changes were made. The creator has not endorsed this modification.
Template: Qualify WhatsApp leads with an AI agent on the Meta Cloud API with handoff and follow-ups (`WhatsApp/Qualify WhatsApp leads with an AI agent on the Meta Cloud API with handoff and follow-ups.json`).
Original n8n community author: Finamatik (named in the template notes) (https://finamatik.com/work/whatsapp-lead-agent).

## How to run

1. Import `workflow.json` into n8n 2.50 (also valid node versions for late 1.x exports: webhook 2.1, code 2, HTTP Request 4.4).
2. Import `workflows/00-error-handler/workflow.json` and set it as this workflow’s error workflow.
3. For a local demo, set `PORTFOLIO_ALLOW_UNAUTHENTICATED=true` and `MOCK_BASE_URL` to a mock you control. The checked-in tests use `http://127.0.0.1:8787`.
4. Production should set `PORTFOLIO_WEBHOOK_TOKEN` and `PORTFOLIO_ALLOW_UNAUTHENTICATED=false`.
5. Create an n8n Header Auth credential named `17 WhatsApp Cloud API (Header Auth)` only when you set `useLive: true` and `LIVE_API_BASE_URL`.

Webhook path: `khin-17-whatsapp-lead-router`.

Intended free-tier services, not called by the demo path: Meta WhatsApp Cloud API test number, Supabase, Google Sheets, Slack.

## Tests

Offline checks and the n8n runtime log are in `tests/RESULTS.md`. This README does not claim a runtime pass by itself.
