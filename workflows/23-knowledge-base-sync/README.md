# 23 Knowledge Base Sync (Notion to pgvector)

Portfolio demo by **Khin Mg San**. This is not client work and not a production deployment.

## Problem

Re-embedding every page on every run is slow, and a remote page that moved forward a version should not be ignored.

## What this workflow does

A remote row is upserted when no local row has the same id and a version greater than or equal to it. Local ids missing remotely are listed as removed. Chunk hashes are derived from the id so a later embed step can skip duplicates.

## Fixture result

Input:

```json
{
  "local": [
    {
      "id": "a",
      "version": 1
    }
  ],
  "remote": [
    {
      "id": "a",
      "version": 2
    },
    {
      "id": "b",
      "version": 1
    }
  ]
}
```

Domain result (extra fields live under `advanced` at runtime):

```json
{
  "upsert": [
    "a",
    "b"
  ]
}
```

## What changed

Rewritten from octionic’s “Upsert huge documents in a vector store with Supabase and Notion” (n8n.io/workflows/2568). The demo does not call Notion. Removal handling is explicit.

## Attribution

This is a modified work. Copyright (c) 2024-2026 Enes Cingoz. The collection is [enescingoz/awesome-n8n-templates](https://github.com/enescingoz/awesome-n8n-templates), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Changes were made. The creator has not endorsed this modification.
Template: Upsert huge documents in a vector store with Supabase and Notion (`Notion/Upsert huge documents in a vector store with Supabase and Notion.json`).
Original n8n community author: octionic (https://n8n.io/workflows/2568).

## How to run

1. Import `workflow.json` into n8n 2.50 (also valid node versions for late 1.x exports: webhook 2.1, code 2, HTTP Request 4.4).
2. Import `workflows/00-error-handler/workflow.json` and set it as this workflow’s error workflow.
3. For a local demo, set `PORTFOLIO_ALLOW_UNAUTHENTICATED=true` and `MOCK_BASE_URL` to a mock you control. The checked-in tests use `http://127.0.0.1:8787`.
4. Production should set `PORTFOLIO_WEBHOOK_TOKEN` and `PORTFOLIO_ALLOW_UNAUTHENTICATED=false`.
5. Create an n8n Header Auth credential named `23 Notion or Supabase (Header Auth)` only when you set `useLive: true` and `LIVE_API_BASE_URL`.

Webhook path: `khin-23-knowledge-base-sync`.

Intended free-tier services, not called by the demo path: Notion free, Supabase pgvector, Gemini embeddings free tier.

## Tests

Offline checks and the n8n runtime log are in `tests/RESULTS.md`. This README does not claim a runtime pass by itself.
