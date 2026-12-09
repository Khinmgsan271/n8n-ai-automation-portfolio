# 31 Restaurant Voice Ordering Agent

Portfolio demo by **Khin Mg San**. This is not client work and not a production deployment.

## Problem

A phone agent that adds a nut cake to the ticket after the caller declared a nut allergy is a safety failure, and it should not fire the kitchen printer by itself.

## What this workflow does

Menu names found in the utterance become lines. Declared allergies refuse those items with a reason. An empty ticket sets handoff. sendToKitchen is always false until a person or a later approved step says otherwise.

## Fixture result

Input:

```json
{
  "caller": "+15551212",
  "utterance": "two margherita please",
  "menu": [
    {
      "sku": "pz-m",
      "name": "margherita",
      "price": 12,
      "allergens": [
        "gluten"
      ]
    },
    {
      "sku": "cake",
      "name": "nut cake",
      "price": 6,
      "allergens": [
        "nuts"
      ]
    }
  ],
  "allergies": [
    "nuts"
  ]
}
```

Domain result (extra fields live under `advanced` at runtime):

```json
{
  "lines": [
    {
      "sku": "pz-m",
      "name": "margherita",
      "qty": 2,
      "price": 12
    }
  ],
  "refused": [],
  "handoff": false,
  "sendToKitchen": false
}
```

## What changed

New project for this portfolio, rewritten from n3witalia’s ElevenLabs restaurant voice template (n8n.io/workflows/2846). The widget script and OpenAI calls were not copied. Allergen refusal and the kitchen hold are Khin’s additions.

## Attribution

This is a modified work. Copyright (c) 2024-2026 Enes Cingoz. The collection is [enescingoz/awesome-n8n-templates](https://github.com/enescingoz/awesome-n8n-templates), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Changes were made. The creator has not endorsed this modification.
Template: AI Voice Chatbot with ElevenLabs & OpenAI for Customer Service and Restaurants (`OpenAI_and_LLMs/AI Voice Chatbot with ElevenLabs & OpenAI for Customer Service and Restaurants.json`).
Original n8n community author: n3witalia (https://n8n.io/workflows/2846).

## How to run

1. Import `workflow.json` into n8n 2.50 (also valid node versions for late 1.x exports: webhook 2.1, code 2, HTTP Request 4.4).
2. Import `workflows/00-error-handler/workflow.json` and set it as this workflow’s error workflow.
3. For a local demo, set `PORTFOLIO_ALLOW_UNAUTHENTICATED=true` and `MOCK_BASE_URL` to a mock you control. The checked-in tests use `http://127.0.0.1:8787`.
4. Production should set `PORTFOLIO_WEBHOOK_TOKEN` and `PORTFOLIO_ALLOW_UNAUTHENTICATED=false`.
5. Create an n8n Header Auth credential named `31 Voice or LLM (Header Auth)` only when you set `useLive: true` and `LIVE_API_BASE_URL`.

Webhook path: `khin-31-restaurant-voice-ordering`.

Intended free-tier services, not called by the demo path: ElevenLabs free tier, Gemini or Groq free, Google Sheets, Telegram.

## Tests

Offline checks and the n8n runtime log are in `tests/RESULTS.md`. This README does not claim a runtime pass by itself.
