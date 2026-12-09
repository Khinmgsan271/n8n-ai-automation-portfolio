# 04 Lead Gen + Enrichment Engine

Portfolio demo by **Khin Mg San**. This is not client work and not a production deployment.

## Problem

Inbound leads are scored inconsistently, and duplicate emails create double outreach.

## What this workflow does

A transparent point score uses budget, employee count and whether the email contains @. A stricter mailbox check sets emailValid. The dedupe key is domain plus email. Enrichment in the public demo is synthetic.

## Fixture result

Input:

```json
{
  "budget": 5000,
  "employees": 20,
  "email": "a@example.com"
}
```

Domain result (extra fields live under `advanced` at runtime):

```json
{
  "score": 100
}
```

## What changed

The MIT base from Awais Ali scraped Apollo and LinkedIn profiles through Apify. That scraping is not in this workflow. The upstream bearer token was redacted in the archive and is not used. Failed mailbox checks can be dead-lettered instead of emailed.

## Attribution

Copyright (c) 2025 Awais Ali. MIT License. The copyright and permission notice are kept in `sources/lead-gen-apollo-linkedin-enrichment/LICENSE`.
Source: [Awaisali36/50k-lead-generation-system](https://github.com/Awaisali36/50k-lead-generation-system).
Template: Lead Generation System.
Original n8n community author: Awais Ali (https://github.com/Awaisali36/50k-lead-generation-system).

## How to run

1. Import `workflow.json` into n8n 2.50 (also valid node versions for late 1.x exports: webhook 2.1, code 2, HTTP Request 4.4).
2. Import `workflows/00-error-handler/workflow.json` and set it as this workflow’s error workflow.
3. For a local demo, set `PORTFOLIO_ALLOW_UNAUTHENTICATED=true` and `MOCK_BASE_URL` to a mock you control. The checked-in tests use `http://127.0.0.1:8787`.
4. Production should set `PORTFOLIO_WEBHOOK_TOKEN` and `PORTFOLIO_ALLOW_UNAUTHENTICATED=false`.
5. Create an n8n Header Auth credential named `04 Enrichment API (Header Auth)` only when you set `useLive: true` and `LIVE_API_BASE_URL`.

Webhook path: `khin-04-lead-gen-enrichment`.

Intended free-tier services, not called by the demo path: Airtable free, Google Sheets, Gemini free, HubSpot free CRM.

## Tests

Offline checks and the n8n runtime log are in `tests/RESULTS.md`. This README does not claim a runtime pass by itself.
