# 24 Employee Onboarding and Helpdesk Bot

Portfolio demo by **Khin Mg San**. This is not client work and not a production deployment.

## Problem

A new developer should not receive repository access because a bot listed the task. Someone has to approve it.

## What this workflow does

Everyone gets HR paperwork and security training. Developers also get a repository-access review task. approval is true and the gate holds the checklist. Access is not granted in the demo.

## Fixture result

Input:

```json
{
  "role": "developer",
  "start": "2027-01-01"
}
```

Domain result (extra fields live under `advanced` at runtime):

```json
{
  "tasks": [
    "HR paperwork",
    "Security training",
    "Repository access review"
  ],
  "approval": true
}
```

## What changed

Rewritten from occult’s “HR & IT helpdesk chatbot with audio transcription” (n8n.io/workflows/2752). Audio transcription is not executed here. The checklist is deterministic and the manager gate is mandatory for the access task.

## Attribution

This is a modified work. Copyright (c) 2024-2026 Enes Cingoz. The collection is [enescingoz/awesome-n8n-templates](https://github.com/enescingoz/awesome-n8n-templates), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Changes were made. The creator has not endorsed this modification.
Template: HR & IT Helpdesk Chatbot with Audio Transcription (`HR_and_Recruitment/HR & IT Helpdesk Chatbot with Audio Transcription.json`).
Original n8n community author: occult (https://n8n.io/workflows/2752).

## How to run

1. Import `workflow.json` into n8n 2.50 (also valid node versions for late 1.x exports: webhook 2.1, code 2, HTTP Request 4.4).
2. Import `workflows/00-error-handler/workflow.json` and set it as this workflow’s error workflow.
3. For a local demo, set `PORTFOLIO_ALLOW_UNAUTHENTICATED=true` and `MOCK_BASE_URL` to a mock you control. The checked-in tests use `http://127.0.0.1:8787`.
4. Production should set `PORTFOLIO_WEBHOOK_TOKEN` and `PORTFOLIO_ALLOW_UNAUTHENTICATED=false`.
5. Create an n8n Header Auth credential named `24 Helpdesk model (Header Auth)` only when you set `useLive: true` and `LIVE_API_BASE_URL`.

Webhook path: `khin-24-employee-onboarding-helpdesk`.

Intended free-tier services, not called by the demo path: Telegram, Supabase, Groq speech-to-text free tier, Sheets.

## Tests

Offline checks and the n8n runtime log are in `tests/RESULTS.md`. This README does not claim a runtime pass by itself.
