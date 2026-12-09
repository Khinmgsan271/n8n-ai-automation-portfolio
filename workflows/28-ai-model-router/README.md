# 28 AI Model Router with Fallback and Cost Log

Portfolio demo by **Khin Mg San**. This is not client work and not a production deployment.

## Problem

A router that sends every prompt to a paid model will burn a budget, and a failed 429 should have a named fallback instead of a silent stop.

## What this workflow does

Tier is premium only when complexity is above 5 and budget is at least 0.1. Otherwise it is economy. forcePaid with a budget under 0.1 is blocked and no model name is chosen. The cost log in the demo is zero because no model is called. The HTTP step is the mock, and its error path is the fallback signal.

## Fixture result

Input:

```json
{
  "complexity": 2,
  "budget": 0.05
}
```

Domain result (extra fields live under `advanced` at runtime):

```json
{
  "tier": "economy"
}
```

## What changed

Rewritten from “Claude Smart Webhook AI Router” in the Enes Cingoz collection. The upstream file called Anthropic with an env key and no error branch. This version does not call Anthropic and does not put a key in the JSON. The original author was not confidently matched on n8n.io.

## Attribution

This is a modified work. Copyright (c) 2024-2026 Enes Cingoz. The collection is [enescingoz/awesome-n8n-templates](https://github.com/enescingoz/awesome-n8n-templates), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Changes were made. The creator has not endorsed this modification.
Template: Claude Smart Webhook AI Router (`OpenAI_and_LLMs/Claude Smart Webhook AI Router.json`).
n8n.io search did not return a confident title match.

## How to run

1. Import `workflow.json` into n8n 2.50 (also valid node versions for late 1.x exports: webhook 2.1, code 2, HTTP Request 4.4).
2. Import `workflows/00-error-handler/workflow.json` and set it as this workflow’s error workflow.
3. For a local demo, set `PORTFOLIO_ALLOW_UNAUTHENTICATED=true` and `MOCK_BASE_URL` to a mock you control. The checked-in tests use `http://127.0.0.1:8787`.
4. Production should set `PORTFOLIO_WEBHOOK_TOKEN` and `PORTFOLIO_ALLOW_UNAUTHENTICATED=false`.
5. Create an n8n Header Auth credential named `28 LLM API (OpenAI-compatible)` only when you set `useLive: true` and `LIVE_API_BASE_URL`.

Webhook path: `khin-28-ai-model-router`.

Intended free-tier services, not called by the demo path: Gemini free, Groq free, OpenRouter free models, Supabase.

## Tests

Offline checks and the n8n runtime log are in `tests/RESULTS.md`. This README does not claim a runtime pass by itself.
