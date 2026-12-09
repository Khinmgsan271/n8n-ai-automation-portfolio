# 22 E-commerce Support and Shipment Tracking

Portfolio demo by **Khin Mg San**. This is not client work and not a production deployment.

## Problem

A delayed parcel needs a person, but the demo must not text the customer just because a fixture says the shipment is late.

## What this workflow does

Escalate is true when status is delayed and daysLate is at least 2. notify stays false unless the payload sets allowNotify. The original portfolio expectation notify:false is preserved. Carrier, tracking and order id are optional context.

## Fixture result

Input:

```json
{
  "status": "delayed",
  "daysLate": 2
}
```

Domain result (extra fields live under `advanced` at runtime):

```json
{
  "escalate": true,
  "notify": false
}
```

## What changed

The shipment rule comes from Khin’s earlier portfolio logic. The support-and-tracking framing follows the WooCommerce support-agent template in the Enes Cingoz collection; that template’s n8n.io author was not confidently matched, so the collection and title are credited without a guessed username. DHL-specific calls were not copied. Customer notification is off.

## Attribution

This is a modified work. Copyright (c) 2024-2026 Enes Cingoz. The collection is [enescingoz/awesome-n8n-templates](https://github.com/enescingoz/awesome-n8n-templates), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Changes were made. The creator has not endorsed this modification.
Template: AI-powered WooCommerce Support-Agent (`OpenAI_and_LLMs/AI-powered WooCommerce Support-Agent.json`).
n8n.io search did not return a confident title match for the WooCommerce support agent. Shipment rules also include Khin’s original portfolio logic.

## How to run

1. Import `workflow.json` into n8n 2.50 (also valid node versions for late 1.x exports: webhook 2.1, code 2, HTTP Request 4.4).
2. Import `workflows/00-error-handler/workflow.json` and set it as this workflow’s error workflow.
3. For a local demo, set `PORTFOLIO_ALLOW_UNAUTHENTICATED=true` and `MOCK_BASE_URL` to a mock you control. The checked-in tests use `http://127.0.0.1:8787`.
4. Production should set `PORTFOLIO_WEBHOOK_TOKEN` and `PORTFOLIO_ALLOW_UNAUTHENTICATED=false`.
5. Create an n8n Header Auth credential named `22 Carrier API (Header Auth)` only when you set `useLive: true` and `LIVE_API_BASE_URL`.

Webhook path: `khin-22-ecommerce-support-shipment`.

Intended free-tier services, not called by the demo path: WooCommerce test store, Gemini free, 17track or AfterShip free tier, Supabase.

## Tests

Offline checks and the n8n runtime log are in `tests/RESULTS.md`. This README does not claim a runtime pass by itself.
