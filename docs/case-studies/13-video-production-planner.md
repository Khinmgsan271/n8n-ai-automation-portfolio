# 13 Video Production Planner

Case study by Khin Mg San. Portfolio and demo project. No client, employer, or revenue is claimed.

## Business problem

A shot list with a zero scene count divides by zero, and an unapproved storyboard should not be sent to a renderer.

## Approach

This one is in-house. Scenes must be a positive integer up to 200. Shot start and end times split the duration evenly. approvalRequired stays true, so the gate holds the plan.

## Workflow design

Manual Trigger and Webhook both unwrap into one payload. `Validate and decide` checks the shape, the webhook token policy, required fields, and the domain rules. A domain gate then takes either the hold path or the continue path. Both paths prepare one integration call. The demo path POSTs to the mock server with retry and an error output. The live path waits one second, then calls `LIVE_API_BASE_URL` with the Header Auth credential named `13 Render API (Header Auth)`. Failures return HTTP 502 with `integration.alert` set to `integration_failed`. Unhandled throws are for the shared error workflow.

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

Hand the held storyboard to an editor. Add a render credential only after a person approves the shot list.

Use your own n8n instance. Giving a client the n8n editor, or hosting n8n for them, is outside the Sustainable Use License. This portfolio does not do that.

## Example impact

Example only: a consistent shot grid for a 30-second demo. Not a production-house metric.

## Attribution

Original portfolio logic by Khin Mg San. No third-party workflow was copied.
Original n8n community author: Khin Mg San.
