# 29 Construction Project Tracker and Photo Reports

Case study by Khin Mg San. Portfolio and demo project. No client, employer, or revenue is claimed.

## Business problem

A site report that only lives in a giant sheet is hard to escalate when progress is behind plan and the budget is thin.

## Approach

Schedule variance is actual minus planned. Budget remaining is budget minus spent. Review is true when actual is below planned, which matches the original portfolio rule for these percent-style fixtures. Photo notes are redacted and not sent to a vision model in the demo.

## Workflow design

Manual Trigger and Webhook both unwrap into one payload. `Validate and decide` checks the shape, the webhook token policy, required fields, and the domain rules. A domain gate then takes either the hold path or the continue path. Both paths prepare one integration call. The demo path POSTs to the mock server with retry and an error output. The live path waits one second, then calls `LIVE_API_BASE_URL` with the Header Auth credential named `29 Sheets or Drive (Header Auth)`. Failures return HTTP 502 with `integration.alert` set to `integration_failed`. Unhandled throws are for the shared error workflow.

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

Post weekly actuals from a sheet. Escalate on the live branch to Telegram when review is true and budget remaining is negative. Keep photos in Drive, not in the workflow JSON.

Use your own n8n instance. Giving a client the n8n editor, or hosting n8n for them, is outside the Sustainable Use License. This portfolio does not do that.

## Example impact

Example only: a variance of -15 points flagged for review. Not a project-cost saving from a job site.

## Attribution

Copyright (c) 2025 DataDrivenConstruction. MIT License. The copyright and permission notice are kept in `sources/construction-project-photo-reports/LICENSE`.
Source: [datadrivenconstruction/Project-management-n8n-with-task-management-and-photo-reports](https://github.com/datadrivenconstruction/Project-management-n8n-with-task-management-and-photo-reports).
Template: Project-management-n8n-with-task-management-and-photo-reports.
Original n8n community author: DataDrivenConstruction (https://github.com/datadrivenconstruction/Project-management-n8n-with-task-management-and-photo-reports).
