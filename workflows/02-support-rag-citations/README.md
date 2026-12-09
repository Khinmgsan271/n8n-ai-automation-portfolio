# 02 Support RAG Bot with Citations

Portfolio demo by **Khin Mg San**. This is not client work and not a production deployment.

## Problem

Support staff paste the same policy answer, and a chatbot that cannot show its source is worse than no bot.

## What this workflow does

The demo retriever keeps a document only when the question text appears in it, returns that quote as a citation, and opens a human ticket when confidence is below 0.4. A vector store and Gemini sit on the live branch.

## Fixture result

Input:

```json
{
  "question": "refund",
  "docs": [
    {
      "text": "refund within 30 days"
    },
    {
      "text": "shipping takes 5 days"
    }
  ]
}
```

Domain result (extra fields live under `advanced` at runtime):

```json
{
  "matches": [
    {
      "text": "refund within 30 days"
    }
  ]
}
```

## What changed

Rewritten from Mihai Farcas’s “RAG chatbot for company documents using Google Drive and Gemini” (n8n.io/workflows/2753), collected by Enes Cingoz. Drive and Pinecone calls were removed from the demo path. Unanswered questions are logged on the result instead of being invented.

## Attribution

This is a modified work. Copyright (c) 2024-2026 Enes Cingoz. The collection is [enescingoz/awesome-n8n-templates](https://github.com/enescingoz/awesome-n8n-templates), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Changes were made. The creator has not endorsed this modification.
Template: RAG Chatbot for Company Documents using Google Drive and Gemini (`Google_Drive_and_Google_Sheets/RAG Chatbot for Company Documents using Google Drive and Gemini.json`).
Original n8n community author: Mihai Farcas (n8n.io mihailtd) (https://n8n.io/workflows/2753).

## How to run

1. Import `workflow.json` into n8n 2.50 (also valid node versions for late 1.x exports: webhook 2.1, code 2, HTTP Request 4.4).
2. Import `workflows/00-error-handler/workflow.json` and set it as this workflow’s error workflow.
3. For a local demo, set `PORTFOLIO_ALLOW_UNAUTHENTICATED=true` and `MOCK_BASE_URL` to a mock you control. The checked-in tests use `http://127.0.0.1:8787`.
4. Production should set `PORTFOLIO_WEBHOOK_TOKEN` and `PORTFOLIO_ALLOW_UNAUTHENTICATED=false`.
5. Create an n8n Header Auth credential named `02 LLM API (OpenAI-compatible)` only when you set `useLive: true` and `LIVE_API_BASE_URL`.

Webhook path: `khin-02-support-rag-citations`.

Intended free-tier services, not called by the demo path: Gemini free tier, Supabase pgvector or Sheets, Telegram.

## Tests

Offline checks and the n8n runtime log are in `tests/RESULTS.md`. This README does not claim a runtime pass by itself.
