# 32 Spend Approval with Escalation

Case study by Khin Mg San. Portfolio and demo project. No client, employer, or revenue is claimed.

## Business problem

A 1200-dollar software request should not auto-approve, and a single approver is a weak control at that amount.

## Approach

Under 200 auto-approves. From 200 to under 1000 the manager is pending. At 1000 and above the director is pending and fourEyes is true. Out-of-office switches the approver name to a deputy. The demo does not post to Slack.

## Workflow design

Manual Trigger and Webhook both unwrap into one payload. `Validate and decide` checks the shape, the webhook token policy, required fields, and the domain rules. A domain gate then takes either the hold path or the continue path. Both paths prepare one integration call. The demo path POSTs to the mock server with retry and an error output. The live path waits one second, then calls `LIVE_API_BASE_URL` with the Header Auth credential named `32 Slack or Sheets (Header Auth)`. Failures return HTTP 502 with `integration.alert` set to `integration_failed`. Unhandled throws are for the shared error workflow.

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

- small auto approval
- Empty object, a JSON array, and a missing required field return `validation_failed`.
- `__forceUnhandled: true` throws so the error workflow can run.
- `forceHttpStatus` 400 or 500, and `forceHttpTimeout`, exercise the HTTP error output after retry.

## Test evidence

The fixture and the edge cases above are checked by `tests/run.cjs` and by the copy of the same logic embedded in `workflow.json` (`tests/integration.cjs`). Static structure, node versions, retries, and secret scan are `tests/lint-workflows.cjs`. Whether this workflow was executed inside n8n, only import-validated, or failed is written in `tests/RESULTS.md` from the run that produced that file. Do not treat this page as a pass.

## How a client would deploy it

Store the policy table in Sheets or Postgres if the thresholds change. Connect Slack buttons on the live branch. Write an append-only audit row for every decision, including auto-approvals.

Use your own n8n instance. Giving a client the n8n editor, or hosting n8n for them, is outside the Sustainable Use License. This portfolio does not do that.

## Example impact

Example only: a 1200-dollar request held for two people. Not a procurement saving from a company.

## Attribution

This is a modified work. Copyright (c) 2024-2026 Enes Cingoz. The collection is [enescingoz/awesome-n8n-templates](https://github.com/enescingoz/awesome-n8n-templates), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Changes were made. The creator has not endorsed this modification.
Template: Route spend requests to approvers by threshold with deputies, reminders and escalation (`Other_Integrations_and_Use_Cases/Route spend requests to approvers by threshold with deputies, reminders and escalation.json`).
Original n8n community author: Finamatik (named in the template notes) (https://finamatik.com/work/approval-workflow).
