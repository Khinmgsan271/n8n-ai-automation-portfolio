# 12 Social Content Pipeline (Human-Approved)

Portfolio demo by **Khin Mg San**. This is not client work and not a production deployment.

## Problem

A trend bot that posts to Instagram by itself can publish off-brand copy, and scraping Instagram to find trends often breaks the platform’s terms.

## What this workflow does

Each channel gets a draft with approved:false. The gate always holds the draft. A small banned-phrase check flags the topic. Trends in the public workflow are whatever you pass in, or a synthetic label, never a scraper.

## Fixture result

Input:

```json
{
  "topic": "automation",
  "channels": [
    "LinkedIn",
    "Instagram"
  ]
}
```

Domain result (extra fields live under `advanced` at runtime):

```json
{
  "drafts": [
    {
      "channel": "LinkedIn",
      "brief": "automation",
      "approved": false
    },
    {
      "channel": "Instagram",
      "brief": "automation",
      "approved": false
    }
  ]
}
```

## What changed

Rewritten from mustafakendiguzel’s Instagram trend template (n8n.io/workflows/2803). RapidAPI Instagram scraping and Replicate calls from the upstream file are not in this workflow. Nothing is published.

## Attribution

This is a modified work. Copyright (c) 2024-2026 Enes Cingoz. The collection is [enescingoz/awesome-n8n-templates](https://github.com/enescingoz/awesome-n8n-templates), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Changes were made. The creator has not endorsed this modification.
Template: Generate Instagram Content from Top Trends with AI Image Generation (`Instagram_Twitter_Social_Media/Generate Instagram Content from Top Trends with AI Image Generation.json`).
Original n8n community author: mustafakendiguzel (https://n8n.io/workflows/2803).

## How to run

1. Import `workflow.json` into n8n 2.50 (also valid node versions for late 1.x exports: webhook 2.1, code 2, HTTP Request 4.4).
2. Import `workflows/00-error-handler/workflow.json` and set it as this workflow’s error workflow.
3. For a local demo, set `PORTFOLIO_ALLOW_UNAUTHENTICATED=true` and `MOCK_BASE_URL` to a mock you control. The checked-in tests use `http://127.0.0.1:8787`.
4. Production should set `PORTFOLIO_WEBHOOK_TOKEN` and `PORTFOLIO_ALLOW_UNAUTHENTICATED=false`.
5. Create an n8n Header Auth credential named `12 Content API (Header Auth)` only when you set `useLive: true` and `LIVE_API_BASE_URL`.

Webhook path: `khin-12-social-content-pipeline`.

Intended free-tier services, not called by the demo path: Telegram, Gemini free, Supabase.

## Tests

Offline checks and the n8n runtime log are in `tests/RESULTS.md`. This README does not claim a runtime pass by itself.
