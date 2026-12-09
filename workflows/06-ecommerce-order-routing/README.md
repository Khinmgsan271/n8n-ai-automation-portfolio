# 06 E-commerce Order Routing and Fulfilment

Portfolio demo by **Khin Mg San**. This is not client work and not a production deployment.

## Problem

An order router that always “approves” even when every supplier is out of stock will promise goods you cannot ship.

## What this workflow does

Suppliers with enough stock are sorted by cost without mutating the input list. approval is true only when a supplier id exists. Otherwise the order is a backorder and the gate holds it for a person.

## Fixture result

Input:

```json
{
  "sku": "A",
  "quantity": 2,
  "suppliers": [
    {
      "id": "S1",
      "stock": 3,
      "cost": 8
    },
    {
      "id": "S2",
      "stock": 5,
      "cost": 7
    }
  ]
}
```

Domain result (extra fields live under `advanced` at runtime):

```json
{
  "supplier": "S2",
  "approval": true
}
```

## What changed

Rewritten from the store-order template whose notes link to finamatik.com. n8n.io template 19447 by hamza-finamatik is a close title match and is credited as the likely author. The original bug of approval:true with a null supplier is fixed. Supplier calls go to the mock unless useLive is set.

## Attribution

This is a modified work. Copyright (c) 2024-2026 Enes Cingoz. The collection is [enescingoz/awesome-n8n-templates](https://github.com/enescingoz/awesome-n8n-templates), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Changes were made. The creator has not endorsed this modification.
Template: Process store orders from webhook to supplier, shipping, CRM and ERP with stock checks (`Other_Integrations_and_Use_Cases/Process store orders from webhook to supplier, shipping, CRM and ERP with stock checks.json`).
Original n8n community author: hamza-finamatik (Finamatik) (https://n8n.io/workflows/19447).

## How to run

1. Import `workflow.json` into n8n 2.50 (also valid node versions for late 1.x exports: webhook 2.1, code 2, HTTP Request 4.4).
2. Import `workflows/00-error-handler/workflow.json` and set it as this workflow’s error workflow.
3. For a local demo, set `PORTFOLIO_ALLOW_UNAUTHENTICATED=true` and `MOCK_BASE_URL` to a mock you control. The checked-in tests use `http://127.0.0.1:8787`.
4. Production should set `PORTFOLIO_WEBHOOK_TOKEN` and `PORTFOLIO_ALLOW_UNAUTHENTICATED=false`.
5. Create an n8n Header Auth credential named `06 Supplier API (Header Auth)` only when you set `useLive: true` and `LIVE_API_BASE_URL`.

Webhook path: `khin-06-ecommerce-order-routing`.

Intended free-tier services, not called by the demo path: Supabase, Telegram, Shopify dev store or a local mock.

## Tests

Offline checks and the n8n runtime log are in `tests/RESULTS.md`. This README does not claim a runtime pass by itself.
