# 19 Translation Quality Gate

Portfolio demo by **Khin Mg San**. This is not client work and not a production deployment.

## Problem

A translation that drops {name} will ship a broken string, even if the sentence reads well.

## What this workflow does

In-house. Placeholder tokens are extracted, sorted and compared. An optional glossary must appear in the translation. The gate opens when either check fails. No machine-translation vendor is called in the demo.

## Fixture result

Input:

```json
{
  "source": "Hello {name}",
  "translation": "Bonjour {name}"
}
```

Domain result (extra fields live under `advanced` at runtime):

```json
{
  "placeholdersPreserved": true
}
```

## What changed

No community workflow was copied. The original portfolio comparison is kept and extended with a glossary check and a rough length-ratio score.

## Attribution

Original portfolio logic by Khin Mg San. No third-party workflow was copied.
Original n8n community author: Khin Mg San.

## How to run

1. Import `workflow.json` into n8n 2.50 (also valid node versions for late 1.x exports: webhook 2.1, code 2, HTTP Request 4.4).
2. Import `workflows/00-error-handler/workflow.json` and set it as this workflow’s error workflow.
3. For a local demo, set `PORTFOLIO_ALLOW_UNAUTHENTICATED=true` and `MOCK_BASE_URL` to a mock you control. The checked-in tests use `http://127.0.0.1:8787`.
4. Production should set `PORTFOLIO_WEBHOOK_TOKEN` and `PORTFOLIO_ALLOW_UNAUTHENTICATED=false`.
5. Create an n8n Header Auth credential named `19 Translation API (Header Auth)` only when you set `useLive: true` and `LIVE_API_BASE_URL`.

Webhook path: `khin-19-translation-quality-gate`.

Intended free-tier services, not called by the demo path: Gemini or Groq free, Google Sheets.

## Tests

Offline checks and the n8n runtime log are in `tests/RESULTS.md`. This README does not claim a runtime pass by itself.
