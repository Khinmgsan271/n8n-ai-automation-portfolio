# 01 Multi-Agent Operations Hub

Portfolio demo by **Khin Mg San**. This is not client work and not a production deployment.

## Problem

A small team asks one assistant to research, draft and check an operations brief, then loses the trail when the budget needs a person to approve it.

## What this workflow does

Khin split the decision into a supervisor plus research, writer and QA steps. The demo runs the routing locally. A paid model is only on the live branch, behind a named credential, and a human gate opens when the budget is 50 or below.

## Fixture result

Input:

```json
{
  "request": "research suppliers",
  "budget": 100
}
```

Domain result (extra fields live under `advanced` at runtime):

```json
{
  "route": "research",
  "approval": true
}
```

## What changed

Rebuilt from the Pyragogy multi-agent handbook template. The upstream export had an empty connections object, so nothing was wired. This version has a real graph, a cost log that stays at zero until a live model is enabled, Postgres-ready memory fields, and no pasted API key.

## Attribution

Copyright (c) 2025 Zie619. MIT License. The copyright and permission notice are kept in `sources/multi-agent-handbook-orchestration/LICENSE`.
Source: [Zie619/n8n-workflows](https://github.com/Zie619/n8n-workflows).
Template: generate-collaborative-handbooks-with-gpt4o-multi-agent-orchestration-human-review.
The exported JSON names the workflow Pyragogy AI Village and does not name a person. An n8n.io title search did not return a confident match, so no individual is credited as the original author.

## How to run

1. Import `workflow.json` into n8n 2.50 (also valid node versions for late 1.x exports: webhook 2.1, code 2, HTTP Request 4.4).
2. Import `workflows/00-error-handler/workflow.json` and set it as this workflow’s error workflow.
3. For a local demo, set `PORTFOLIO_ALLOW_UNAUTHENTICATED=true` and `MOCK_BASE_URL` to a mock you control. The checked-in tests use `http://127.0.0.1:8787`.
4. Production should set `PORTFOLIO_WEBHOOK_TOKEN` and `PORTFOLIO_ALLOW_UNAUTHENTICATED=false`.
5. Create an n8n Header Auth credential named `01 LLM API (OpenAI-compatible)` only when you set `useLive: true` and `LIVE_API_BASE_URL`.

Webhook path: `khin-01-multi-agent-operations-hub`.

Intended free-tier services, not called by the demo path: Gemini or Groq free API, Supabase Postgres, Slack free.

## Tests

Offline checks and the n8n runtime log are in `tests/RESULTS.md`. This README does not claim a runtime pass by itself.
