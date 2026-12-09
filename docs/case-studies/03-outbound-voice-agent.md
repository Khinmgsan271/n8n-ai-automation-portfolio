# 03 Outbound Voice Agent (Real-Estate Leads)

Case study by Khin Mg San. Portfolio and demo project. No client, employer, or revenue is claimed.

## Business problem

An outbound calling bot that dials without consent, quiet hours, or a do-not-call check will create legal and trust problems before it books anyone.

## Approach

Intent is classified from the transcript. A call is marked ready only when consent is true, the number is not on the DNC flag, and the local hour is 09:00–19:59. The demo never places a call.

## Workflow design

Manual Trigger and Webhook both unwrap into one payload. `Validate and decide` checks the shape, the webhook token policy, required fields, and the domain rules. A domain gate then takes either the hold path or the continue path. Both paths prepare one integration call. The demo path POSTs to the mock server with retry and an error output. The live path waits one second, then calls `LIVE_API_BASE_URL` with the Header Auth credential named `03 Voice provider (Header Auth)`. Failures return HTTP 502 with `integration.alert` set to `integration_failed`. Unhandled throws are for the shared error workflow.

```mermaid
flowchart LR
  WH[Webhook] --> V[Validate and decide]
  M[Manual fixture] --> V
  V -->|invalid| E400[Respond 400 or 401]
  V -->|force error| STOP[Stop and Error]
  V -->|valid| G{Domain gate}
  G --> P[Prepare integration]
  P -->|demo| MOCK[Mock HTTP retry]
  P -->|useLive| LIVE[Wait then Live HTTP]
  MOCK -->|error output| ALERT[integration_failed]
  STOP --> ERR[00 error handler]
```

## Edge cases

- Empty object, a JSON array, and a missing required field return `validation_failed`.
- `__forceUnhandled: true` throws so the error workflow can run.
- `forceHttpStatus` 400 or 500, and `forceHttpTimeout`, exercise the HTTP error output after retry.

## Test evidence

The fixture and the edge cases above are checked by `tests/run.cjs` and by the copy of the same logic embedded in `workflow.json` (`tests/integration.cjs`). Static structure, node versions, retries, and secret scan are `tests/lint-workflows.cjs`. Whether this workflow was executed inside n8n, only import-validated, or failed is written in `tests/RESULTS.md` from the run that produced that file. Do not treat this page as a pass.

## How a client would deploy it

Put the provider token in the n8n credential named above. Keep PORTFOLIO_ALLOW_UNAUTHENTICATED false in production and require the webhook token. Do not enable useLive until consent, DNC and the call window are fed from your CRM.

Use your own n8n instance. Giving a client the n8n editor, or hosting n8n for them, is outside the Sustainable Use License. This portfolio does not do that.

## Example impact

Example only: fewer unsolicited dials. Not a claim about any brokerage’s conversion rate.

## Attribution

Copyright (c) 2025 Awais Ali. MIT License. The copyright and permission notice are kept in `sources/voice-agent-real-estate-vapi/LICENSE`.
Source: [Awaisali36/Outbound-Real-State-Voice-AI-Agent-](https://github.com/Awaisali36/Outbound-Real-State-Voice-AI-Agent-).
Template: Protect_fortunes_voice_agent.
Original n8n community author: Awais Ali (https://github.com/Awaisali36/Outbound-Real-State-Voice-AI-Agent-).
