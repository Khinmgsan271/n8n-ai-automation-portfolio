# 18 Telegram Personal and Business Assistant

Portfolio demo by **Khin Mg San**. This is not client work and not a production deployment.

## Problem

A bot that treats every slash command as allowed will run status lookups for strangers.

## What this workflow does

The message is split into a command and an id. Only /status and /help are allowed. An optional chatId must match allowChatId when you send one. Memory is not written in the demo.

## Fixture result

Input:

```json
{
  "message": "/status 123"
}
```

Domain result (extra fields live under `advanced` at runtime):

```json
{
  "command": "/status",
  "id": "123",
  "allowed": true
}
```

## What changed

Rewritten from joe’s long-term-memory Telegram agent (n8n.io/workflows/2872). Google Docs and OpenAI nodes from the upstream file are not on the demo path. The allow-list is explicit.

## Attribution

This is a modified work. Copyright (c) 2024-2026 Enes Cingoz. The collection is [enescingoz/awesome-n8n-templates](https://github.com/enescingoz/awesome-n8n-templates), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Changes were made. The creator has not endorsed this modification.
Template: AI Agent Chatbot + LONG TERM Memory + Note Storage + Telegram (`Telegram/🤖🧠 AI Agent Chatbot + LONG TERM Memory + Note Storage + Telegram.json`).
Original n8n community author: joe (https://n8n.io/workflows/2872).

## How to run

1. Import `workflow.json` into n8n 2.50 (also valid node versions for late 1.x exports: webhook 2.1, code 2, HTTP Request 4.4).
2. Import `workflows/00-error-handler/workflow.json` and set it as this workflow’s error workflow.
3. For a local demo, set `PORTFOLIO_ALLOW_UNAUTHENTICATED=true` and `MOCK_BASE_URL` to a mock you control. The checked-in tests use `http://127.0.0.1:8787`.
4. Production should set `PORTFOLIO_WEBHOOK_TOKEN` and `PORTFOLIO_ALLOW_UNAUTHENTICATED=false`.
5. Create an n8n Header Auth credential named `18 Telegram Bot (Header Auth)` only when you set `useLive: true` and `LIVE_API_BASE_URL`.

Webhook path: `khin-18-telegram-assistant`.

Intended free-tier services, not called by the demo path: Telegram Bot API, Supabase, Gemini or Groq free.

## Tests

Offline checks and the n8n runtime log are in `tests/RESULTS.md`. This README does not claim a runtime pass by itself.
