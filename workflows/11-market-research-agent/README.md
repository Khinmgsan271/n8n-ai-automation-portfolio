# 11 Market Research and Ranking Agent

Portfolio demo by **Khin Mg San**. This is not client work and not a production deployment.

## Problem

A research list that is sorted once and then edited in place surprises the next node, and sources without scores are hard to defend.

## What this workflow does

Each source gets relevance × 0.4 plus credibility × 0.6. The sort runs on a copy. Names come back in rank order with the scores kept beside them for a citation list.

## Fixture result

Input:

```json
{
  "sources": [
    {
      "name": "A",
      "relevance": 8,
      "credibility": 9
    },
    {
      "name": "B",
      "relevance": 9,
      "credibility": 3
    }
  ]
}
```

Domain result (extra fields live under `advanced` at runtime):

```json
{
  "ranked": [
    "A",
    "B"
  ]
}
```

## What changed

Rewritten from mind-front’s “Intelligent Web Query and Semantic Re-Ranking Flow using Brave and Google Gemini” (n8n.io/workflows/2643). The demo does not call Brave. The live branch is where that search would go, with a free-model fallback named in the advanced log.

## Attribution

This is a modified work. Copyright (c) 2024-2026 Enes Cingoz. The collection is [enescingoz/awesome-n8n-templates](https://github.com/enescingoz/awesome-n8n-templates), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Changes were made. The creator has not endorsed this modification.
Template: Intelligent Web Query and Semantic Re-Ranking Flow using Brave and Google Gemini (`AI_Research_RAG_and_Data_Analysis/Intelligent Web Query and Semantic Re-Ranking Flow using Brave and Google Gemini.json`).
Original n8n community author: mind-front (https://n8n.io/workflows/2643).

## How to run

1. Import `workflow.json` into n8n 2.50 (also valid node versions for late 1.x exports: webhook 2.1, code 2, HTTP Request 4.4).
2. Import `workflows/00-error-handler/workflow.json` and set it as this workflow’s error workflow.
3. For a local demo, set `PORTFOLIO_ALLOW_UNAUTHENTICATED=true` and `MOCK_BASE_URL` to a mock you control. The checked-in tests use `http://127.0.0.1:8787`.
4. Production should set `PORTFOLIO_WEBHOOK_TOKEN` and `PORTFOLIO_ALLOW_UNAUTHENTICATED=false`.
5. Create an n8n Header Auth credential named `11 Search or LLM (Header Auth)` only when you set `useLive: true` and `LIVE_API_BASE_URL`.

Webhook path: `khin-11-market-research-agent`.

Intended free-tier services, not called by the demo path: Brave Search free tier, Gemini free, OpenRouter free models, Supabase.

## Tests

Offline checks and the n8n runtime log are in `tests/RESULTS.md`. This README does not claim a runtime pass by itself.
