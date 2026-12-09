# 13 Video Production Planner

Portfolio demo by **Khin Mg San**. This is not client work and not a production deployment.

## Problem

A shot list with a zero scene count divides by zero, and an unapproved storyboard should not be sent to a renderer.

## What this workflow does

This one is in-house. Scenes must be a positive integer up to 200. Shot start and end times split the duration evenly. approvalRequired stays true, so the gate holds the plan.

## Fixture result

Input:

```json
{
  "duration": 30,
  "scenes": 3
}
```

Domain result (extra fields live under `advanced` at runtime):

```json
{
  "shots": [
    {
      "scene": 1,
      "start": 0,
      "end": 10
    },
    {
      "scene": 2,
      "start": 10,
      "end": 20
    },
    {
      "scene": 3,
      "start": 20,
      "end": 30
    }
  ]
}
```

## What changed

No third-party workflow was copied. The original portfolio prototype’s shot maths is kept and guarded. There is no video-generation API on the demo path.

## Attribution

Original portfolio logic by Khin Mg San. No third-party workflow was copied.
Original n8n community author: Khin Mg San.

## How to run

1. Import `workflow.json` into n8n 2.50 (also valid node versions for late 1.x exports: webhook 2.1, code 2, HTTP Request 4.4).
2. Import `workflows/00-error-handler/workflow.json` and set it as this workflow’s error workflow.
3. For a local demo, set `PORTFOLIO_ALLOW_UNAUTHENTICATED=true` and `MOCK_BASE_URL` to a mock you control. The checked-in tests use `http://127.0.0.1:8787`.
4. Production should set `PORTFOLIO_WEBHOOK_TOKEN` and `PORTFOLIO_ALLOW_UNAUTHENTICATED=false`.
5. Create an n8n Header Auth credential named `13 Render API (Header Auth)` only when you set `useLive: true` and `LIVE_API_BASE_URL`.

Webhook path: `khin-13-video-production-planner`.

Intended free-tier services, not called by the demo path: Google Sheets, Telegram.

## Tests

Offline checks and the n8n runtime log are in `tests/RESULTS.md`. This README does not claim a runtime pass by itself.
