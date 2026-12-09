# 08 Email Triage with Approval Queue

Portfolio demo by **Khin Mg San**. This is not client work and not a production deployment.

## Problem

An autoresponder that sends to a new vendor because the subject said “urgent” will mail the wrong commitment.

## What this workflow does

Subject rules set finance vs general and high vs normal. autoSend is always false and draftOnly is always true. High priority opens the approval gate. The live branch is where Gmail would create a draft, not send it.

## Fixture result

Input:

```json
{
  "subject": "Urgent invoice",
  "sender": "vendor@example.com"
}
```

Domain result (extra fields live under `advanced` at runtime):

```json
{
  "category": "finance",
  "priority": "high"
}
```

## What changed

Rewritten from n3witalia’s approval autoresponder (n8n.io/workflows/2861). The demo does not connect IMAP or SMTP and will not mail a new external domain by itself.

## Attribution

This is a modified work. Copyright (c) 2024-2026 Enes Cingoz. The collection is [enescingoz/awesome-n8n-templates](https://github.com/enescingoz/awesome-n8n-templates), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Changes were made. The creator has not endorsed this modification.
Template: AI-powered email processing autoresponder and response approval (Yes/No) (`Gmail_and_Email_Automation/AI-powered email processing autoresponder and response approval (Yes_No).json`).
Original n8n community author: n3witalia (https://n8n.io/workflows/2861).

## How to run

1. Import `workflow.json` into n8n 2.50 (also valid node versions for late 1.x exports: webhook 2.1, code 2, HTTP Request 4.4).
2. Import `workflows/00-error-handler/workflow.json` and set it as this workflow’s error workflow.
3. For a local demo, set `PORTFOLIO_ALLOW_UNAUTHENTICATED=true` and `MOCK_BASE_URL` to a mock you control. The checked-in tests use `http://127.0.0.1:8787`.
4. Production should set `PORTFOLIO_WEBHOOK_TOKEN` and `PORTFOLIO_ALLOW_UNAUTHENTICATED=false`.
5. Create an n8n Header Auth credential named `08 Gmail or LLM (Header Auth)` only when you set `useLive: true` and `LIVE_API_BASE_URL`.

Webhook path: `khin-08-email-triage-approval`.

Intended free-tier services, not called by the demo path: Gmail API, Gemini free, Telegram.

## Tests

Offline checks and the n8n runtime log are in `tests/RESULTS.md`. This README does not claim a runtime pass by itself.
