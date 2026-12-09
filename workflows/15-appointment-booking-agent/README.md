# 15 Appointment Booking and Follow-up Agent

Portfolio demo by **Khin Mg San**. This is not client work and not a production deployment.

## Problem

A booker that ignores STOP, or offers a slot already marked busy, creates no-shows and compliance issues.

## What this workflow does

The requested slot is available only when it is not in busy and the message is not STOP. Alternatives are the slots that are not busy. SMS is not sent in the demo. Timezone defaults to UTC when you do not pass one.

## Fixture result

Input:

```json
{
  "requested": "10:00",
  "busy": [
    "10:00"
  ],
  "slots": [
    "10:00",
    "11:00"
  ]
}
```

Domain result (extra fields live under `advanced` at runtime):

```json
{
  "available": false,
  "alternatives": [
    "11:00"
  ]
}
```

## What changed

Rewritten from the Twilio and Cal.com appointment template in the Enes Cingoz collection. The original n8n.io author was not confidently matched. Opt-out is explicit. No SMS credential is required to run the fixture.

## Attribution

This is a modified work. Copyright (c) 2024-2026 Enes Cingoz. The collection is [enescingoz/awesome-n8n-templates](https://github.com/enescingoz/awesome-n8n-templates), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Changes were made. The creator has not endorsed this modification.
Template: Handling Appointment Leads and Follow-up With Twilio, Cal.com and AI (`Other_Integrations_and_Use_Cases/Handling Appointment Leads and Follow-up With Twilio, Cal.com and AI.json`).
n8n.io search did not return a confident title match.

## How to run

1. Import `workflow.json` into n8n 2.50 (also valid node versions for late 1.x exports: webhook 2.1, code 2, HTTP Request 4.4).
2. Import `workflows/00-error-handler/workflow.json` and set it as this workflow’s error workflow.
3. For a local demo, set `PORTFOLIO_ALLOW_UNAUTHENTICATED=true` and `MOCK_BASE_URL` to a mock you control. The checked-in tests use `http://127.0.0.1:8787`.
4. Production should set `PORTFOLIO_WEBHOOK_TOKEN` and `PORTFOLIO_ALLOW_UNAUTHENTICATED=false`.
5. Create an n8n Header Auth credential named `15 Calendar or SMS (Header Auth)` only when you set `useLive: true` and `LIVE_API_BASE_URL`.

Webhook path: `khin-15-appointment-booking-agent`.

Intended free-tier services, not called by the demo path: Cal.com free, Twilio trial, Gemini free.

## Tests

Offline checks and the n8n runtime log are in `tests/RESULTS.md`. This README does not claim a runtime pass by itself.
