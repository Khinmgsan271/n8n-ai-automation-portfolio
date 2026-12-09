# 25 Software Test and Visual Regression Pipeline

Portfolio demo by **Khin Mg San**. This is not client work and not a production deployment.

## Problem

A pipeline that deploys when one named test failed, or when a screenshot drifted past the threshold, ships a broken build.

## What this workflow does

deploy is true only when every test passes and an optional pixelDiff is not above the threshold (default 0.02). Failed names are listed. A single failure is marked as a flaky-retry candidate, not as an automatic rerun.

## Fixture result

Input:

```json
{
  "tests": [
    {
      "name": "unit",
      "pass": true
    },
    {
      "name": "integration",
      "pass": false
    }
  ]
}
```

Domain result (extra fields live under `advanced` at runtime):

```json
{
  "deploy": false,
  "failed": [
    "integration"
  ]
}
```

## What changed

Rewritten from jimleuk’s “Visual Regression Testing with Apify and AI Vision Model” (n8n.io/workflows/2419). Apify is not called. The demo takes test results you already have. Issue creation stays off.

## Attribution

This is a modified work. Copyright (c) 2024-2026 Enes Cingoz. The collection is [enescingoz/awesome-n8n-templates](https://github.com/enescingoz/awesome-n8n-templates), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Changes were made. The creator has not endorsed this modification.
Template: Visual Regression Testing with Apify and AI Vision Model (`AI_Research_RAG_and_Data_Analysis/Visual Regression Testing with Apify and AI Vision Model.json`).
Original n8n community author: Jimleuk (n8n.io jimleuk) (https://n8n.io/workflows/2419).

## How to run

1. Import `workflow.json` into n8n 2.50 (also valid node versions for late 1.x exports: webhook 2.1, code 2, HTTP Request 4.4).
2. Import `workflows/00-error-handler/workflow.json` and set it as this workflow’s error workflow.
3. For a local demo, set `PORTFOLIO_ALLOW_UNAUTHENTICATED=true` and `MOCK_BASE_URL` to a mock you control. The checked-in tests use `http://127.0.0.1:8787`.
4. Production should set `PORTFOLIO_WEBHOOK_TOKEN` and `PORTFOLIO_ALLOW_UNAUTHENTICATED=false`.
5. Create an n8n Header Auth credential named `25 Vision or tracker (Header Auth)` only when you set `useLive: true` and `LIVE_API_BASE_URL`.

Webhook path: `khin-25-visual-regression-pipeline`.

Intended free-tier services, not called by the demo path: GitHub Actions free, Gemini vision free tier, Linear free, Google Drive.

## Tests

Offline checks and the n8n runtime log are in `tests/RESULTS.md`. This README does not claim a runtime pass by itself.
