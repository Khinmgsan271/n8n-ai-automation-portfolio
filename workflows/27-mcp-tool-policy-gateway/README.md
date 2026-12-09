# 27 MCP and Tool Policy Gateway

Portfolio demo by **Khin Mg San**. This is not client work and not a production deployment.

## Problem

A tool gateway that allows every function name, or that accepts a replayed signature, is an open door in front of an agent.

## What this workflow does

Only search_jobs and get_job are on the allow-list. If a signature and signedAt are present, they must match HMAC-SHA256 of signedAt.tool using MCP_HMAC_SECRET, or the demo secret when that env var is unset, and the timestamp must be within five minutes. Unknown tools are denied. The demo secret is not a production key.

## Fixture result

Input:

```json
{
  "tool": "search_jobs",
  "args": {
    "query": "n8n"
  }
}
```

Domain result (extra fields live under `advanced` at runtime):

```json
{
  "allowed": true,
  "requiresApproval": false
}
```

## What changed

Rewritten from “Signed Webhook HMAC Guard with Timestamp Window”. The original author was not confidently matched. HMAC is pure JavaScript so the Code-node sandbox does not need Node’s crypto module. Forged signatures were tested offline.

## Attribution

This is a modified work. Copyright (c) 2024-2026 Enes Cingoz. The collection is [enescingoz/awesome-n8n-templates](https://github.com/enescingoz/awesome-n8n-templates), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Changes were made. The creator has not endorsed this modification.
Template: Signed Webhook HMAC Guard with Timestamp Window (`Other_Integrations_and_Use_Cases/Signed Webhook HMAC Guard with Timestamp Window.json`).
n8n.io search returned other HMAC templates with different titles. Those authors are not credited.

## How to run

1. Import `workflow.json` into n8n 2.50 (also valid node versions for late 1.x exports: webhook 2.1, code 2, HTTP Request 4.4).
2. Import `workflows/00-error-handler/workflow.json` and set it as this workflow’s error workflow.
3. For a local demo, set `PORTFOLIO_ALLOW_UNAUTHENTICATED=true` and `MOCK_BASE_URL` to a mock you control. The checked-in tests use `http://127.0.0.1:8787`.
4. Production should set `PORTFOLIO_WEBHOOK_TOKEN` and `PORTFOLIO_ALLOW_UNAUTHENTICATED=false`.
5. Create an n8n Header Auth credential named `27 Tool gateway (Header Auth)` only when you set `useLive: true` and `LIVE_API_BASE_URL`.

Webhook path: `khin-27-mcp-tool-policy-gateway`.

Intended free-tier services, not called by the demo path: n8n webhook, Supabase, Slack.

## Tests

Offline checks and the n8n runtime log are in `tests/RESULTS.md`. This README does not claim a runtime pass by itself.
