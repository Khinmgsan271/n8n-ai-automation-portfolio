# 14 CRM Auto-Enrichment and Sync

Portfolio demo by **Khin Mg San**. This is not client work and not a production deployment.

## Problem

A pipeline total that is a gut feel cannot be reconciled, and writing an AI note twice creates duplicate CRM noise.

## What this workflow does

Weighted pipeline is the sum of value times probability. An idempotency key is built from those pairs. The demo does not write to Pipedrive. The live branch is the only place a CRM credential is used, and writes stay blocked until you change that flag in a later review.

## Fixture result

Input:

```json
{
  "deals": [
    {
      "value": 1000,
      "probability": 0.5
    },
    {
      "value": 2000,
      "probability": 0.25
    }
  ]
}
```

Domain result (extra fields live under `advanced` at runtime):

```json
{
  "weightedPipeline": 1000
}
```

## What changed

Rewritten from dataki’s Pipedrive enrichment template (n8n.io/workflows/2318). The upstream Slack and OpenAI nodes are not on the demo path. A provider-agnostic key replaces a hard-coded Pipedrive note.

## Attribution

This is a modified work. Copyright (c) 2024-2026 Enes Cingoz. The collection is [enescingoz/awesome-n8n-templates](https://github.com/enescingoz/awesome-n8n-templates), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Changes were made. The creator has not endorsed this modification.
Template: Enrich Pipedrive's Organization Data with OpenAI GPT-4o & Notify it in Slack (`Slack/Enrich Pipedrive_s Organization Data with OpenAI GPT-4o & Notify it in Slack.json`).
Original n8n community author: dataki (https://n8n.io/workflows/2318).

## How to run

1. Import `workflow.json` into n8n 2.50 (also valid node versions for late 1.x exports: webhook 2.1, code 2, HTTP Request 4.4).
2. Import `workflows/00-error-handler/workflow.json` and set it as this workflow’s error workflow.
3. For a local demo, set `PORTFOLIO_ALLOW_UNAUTHENTICATED=true` and `MOCK_BASE_URL` to a mock you control. The checked-in tests use `http://127.0.0.1:8787`.
4. Production should set `PORTFOLIO_WEBHOOK_TOKEN` and `PORTFOLIO_ALLOW_UNAUTHENTICATED=false`.
5. Create an n8n Header Auth credential named `14 CRM API (Header Auth)` only when you set `useLive: true` and `LIVE_API_BASE_URL`.

Webhook path: `khin-14-crm-enrichment-sync`.

Intended free-tier services, not called by the demo path: HubSpot free CRM or Pipedrive trial, Slack free, Gemini free, Supabase.

## Tests

Offline checks and the n8n runtime log are in `tests/RESULTS.md`. This README does not claim a runtime pass by itself.
