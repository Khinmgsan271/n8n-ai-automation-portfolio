# 03 Outbound Voice Agent (Real-Estate Leads)

Portfolio demo by **Khin Mg San**. This is not client work and not a production deployment.

## Problem

An outbound calling bot that dials without consent, quiet hours, or a do-not-call check will create legal and trust problems before it books anyone.

## What this workflow does

Intent is classified from the transcript. A call is marked ready only when consent is true, the number is not on the DNC flag, and the local hour is 09:00–19:59. The demo never places a call.

## Fixture result

Input:

```json
{
  "transcript": "book appointment",
  "phone": "123"
}
```

Domain result (extra fields live under `advanced` at runtime):

```json
{
  "intent": "booking",
  "callback": "123"
}
```

## What changed

Adapted from Awais Ali’s MIT voice-agent workflow. The upstream file contained a hard-coded bearer token and account resource ids; those were redacted in sources/ and are not in this workflow. Calendly and Vapi URLs were not copied.

## Attribution

Copyright (c) 2025 Awais Ali. MIT License. The copyright and permission notice are kept in `sources/voice-agent-real-estate-vapi/LICENSE`.
Source: [Awaisali36/Outbound-Real-State-Voice-AI-Agent-](https://github.com/Awaisali36/Outbound-Real-State-Voice-AI-Agent-).
Template: Protect_fortunes_voice_agent.
Original n8n community author: Awais Ali (https://github.com/Awaisali36/Outbound-Real-State-Voice-AI-Agent-).

## How to run

1. Import `workflow.json` into n8n 2.50 (also valid node versions for late 1.x exports: webhook 2.1, code 2, HTTP Request 4.4).
2. Import `workflows/00-error-handler/workflow.json` and set it as this workflow’s error workflow.
3. For a local demo, set `PORTFOLIO_ALLOW_UNAUTHENTICATED=true` and `MOCK_BASE_URL` to a mock you control. The checked-in tests use `http://127.0.0.1:8787`.
4. Production should set `PORTFOLIO_WEBHOOK_TOKEN` and `PORTFOLIO_ALLOW_UNAUTHENTICATED=false`.
5. Create an n8n Header Auth credential named `03 Voice provider (Header Auth)` only when you set `useLive: true` and `LIVE_API_BASE_URL`.

Webhook path: `khin-03-outbound-voice-agent`.

Intended free-tier services, not called by the demo path: Vapi or Twilio trial, Airtable or Postgres, Telegram.

## Tests

Offline checks and the n8n runtime log are in `tests/RESULTS.md`. This README does not claim a runtime pass by itself.
