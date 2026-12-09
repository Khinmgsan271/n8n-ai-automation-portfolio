# 21 SEO Research and Reporting Agent

Portfolio demo by **Khin Mg San**. This is not client work and not a production deployment.

## Problem

Sorting a keyword array in place changes the caller’s data, and a text-to-SQL tool without a LIMIT is one bad prompt away from a full table scan.

## What this workflow does

Priority is volume divided by difficulty plus one, sorted on a copy. If you also send a query, it must be a single SELECT with a numeric LIMIT and no comment or write keyword. Anything else is rejected and the gate opens.

## Fixture result

Input:

```json
{
  "keywords": [
    {
      "term": "n8n",
      "volume": 1000,
      "difficulty": 20
    },
    {
      "term": "AI",
      "volume": 2000,
      "difficulty": 80
    }
  ]
}
```

Domain result (extra fields live under `advanced` at runtime):

```json
{
  "priority": [
    "n8n",
    "AI"
  ]
}
```

## What changed

Rewritten from dataki’s Search Console agent (n8n.io/workflows/2541). The demo does not connect to Google. The SQL guard is the piece Khin added in front of any future read-only tool.

## Attribution

This is a modified work. Copyright (c) 2024-2026 Enes Cingoz. The collection is [enescingoz/awesome-n8n-templates](https://github.com/enescingoz/awesome-n8n-templates), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Changes were made. The creator has not endorsed this modification.
Template: AI Agent to chat with you Search Console Data, using OpenAI and Postgres (`OpenAI_and_LLMs/AI Agent to chat with you Search Console Data, using OpenAI and Postgres.json`).
Original n8n community author: dataki (https://n8n.io/workflows/2541).

## How to run

1. Import `workflow.json` into n8n 2.50 (also valid node versions for late 1.x exports: webhook 2.1, code 2, HTTP Request 4.4).
2. Import `workflows/00-error-handler/workflow.json` and set it as this workflow’s error workflow.
3. For a local demo, set `PORTFOLIO_ALLOW_UNAUTHENTICATED=true` and `MOCK_BASE_URL` to a mock you control. The checked-in tests use `http://127.0.0.1:8787`.
4. Production should set `PORTFOLIO_WEBHOOK_TOKEN` and `PORTFOLIO_ALLOW_UNAUTHENTICATED=false`.
5. Create an n8n Header Auth credential named `21 Search Console (Header Auth)` only when you set `useLive: true` and `LIVE_API_BASE_URL`.

Webhook path: `khin-21-seo-research-agent`.

Intended free-tier services, not called by the demo path: Google Search Console API, Supabase, Gemini free, Telegram.

## Tests

Offline checks and the n8n runtime log are in `tests/RESULTS.md`. This README does not claim a runtime pass by itself.
