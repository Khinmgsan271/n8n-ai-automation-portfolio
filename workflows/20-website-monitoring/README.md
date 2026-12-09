# 20 Website and Information Monitoring Alerts

Portfolio demo by **Khin Mg San**. This is not client work and not a production deployment.

## Problem

A 503 and a slow 200 are both incidents, but paging on every repeat of the same 503 will wake people for nothing.

## What this workflow does

Alert is true when status is 500 or more, or latency is over 1000 ms. Severity is critical, warning, or ok. If the previous alert had the same severity, flapSuppressed is true and the gate stays quiet.

## Fixture result

Input:

```json
{
  "status": 503,
  "latencyMs": 1500
}
```

Domain result (extra fields live under `advanced` at runtime):

```json
{
  "alert": true
}
```

## What changed

Rewritten from dataki’s Jina and Slack monitoring template (n8n.io/workflows/2799). The demo accepts a probe result you already measured. It does not scrape a site. The live branch is the alert channel.

## Attribution

This is a modified work. Copyright (c) 2024-2026 Enes Cingoz. The collection is [enescingoz/awesome-n8n-templates](https://github.com/enescingoz/awesome-n8n-templates), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Changes were made. The creator has not endorsed this modification.
Template: AI-Powered Information Monitoring with OpenAI, Google Sheets, Jina AI and Slack (`Slack/AI-Powered Information Monitoring with OpenAI, Google Sheets, Jina AI and Slack.json`).
Original n8n community author: dataki (https://n8n.io/workflows/2799).

## How to run

1. Import `workflow.json` into n8n 2.50 (also valid node versions for late 1.x exports: webhook 2.1, code 2, HTTP Request 4.4).
2. Import `workflows/00-error-handler/workflow.json` and set it as this workflow’s error workflow.
3. For a local demo, set `PORTFOLIO_ALLOW_UNAUTHENTICATED=true` and `MOCK_BASE_URL` to a mock you control. The checked-in tests use `http://127.0.0.1:8787`.
4. Production should set `PORTFOLIO_WEBHOOK_TOKEN` and `PORTFOLIO_ALLOW_UNAUTHENTICATED=false`.
5. Create an n8n Header Auth credential named `20 Alert channel (Header Auth)` only when you set `useLive: true` and `LIVE_API_BASE_URL`.

Webhook path: `khin-20-website-monitoring`.

Intended free-tier services, not called by the demo path: Jina Reader free key, Slack, Telegram, Google Sheets.

## Tests

Offline checks and the n8n runtime log are in `tests/RESULTS.md`. This README does not claim a runtime pass by itself.
