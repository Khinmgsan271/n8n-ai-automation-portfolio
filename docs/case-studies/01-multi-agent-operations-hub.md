# 01 Multi-Agent Operations Hub

Case study by Khin Mg San. Portfolio and demo project. No client, employer, or revenue is claimed.

## Business problem

A small team asks one assistant to research, draft and check an operations brief, then loses the trail when the budget needs a person to approve it.

## Approach

Khin split the decision into a supervisor plus research, writer and QA steps. The demo runs the routing locally. A paid model is only on the live branch, behind a named credential, and a human gate opens when the budget is 50 or below.

## Workflow design

Manual Trigger and Webhook both unwrap into one payload. `Validate and decide` checks the shape, the webhook token policy, required fields, and the domain rules. A domain gate then takes either the hold path or the continue path. Both paths prepare one integration call. The demo path POSTs to the mock server with retry and an error output. The live path waits one second, then calls `LIVE_API_BASE_URL` with the Header Auth credential named `01 LLM API (OpenAI-compatible)`. Failures return HTTP 502 with `integration.alert` set to `integration_failed`. Unhandled throws are for the shared error workflow.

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

Import the workflow and the error handler. Create the header-auth credential only when you enable useLive. Point LIVE_API_BASE_URL at a Gemini or Groq OpenAI-compatible endpoint. Approve held briefs in Slack before anyone treats the draft as final.

Use your own n8n instance. Giving a client the n8n editor, or hosting n8n for them, is outside the Sustainable Use License. This portfolio does not do that.

## Example impact

Example only: a weekly research brief might drop from a half day of copy-paste to a reviewed draft. That is an illustration, not a measured client result.

## Attribution

Copyright (c) 2025 Zie619. MIT License. The copyright and permission notice are kept in `sources/multi-agent-handbook-orchestration/LICENSE`.
Source: [Zie619/n8n-workflows](https://github.com/Zie619/n8n-workflows).
Template: generate-collaborative-handbooks-with-gpt4o-multi-agent-orchestration-human-review.
The exported JSON names the workflow Pyragogy AI Village and does not name a person. An n8n.io title search did not return a confident match, so no individual is credited as the original author.
