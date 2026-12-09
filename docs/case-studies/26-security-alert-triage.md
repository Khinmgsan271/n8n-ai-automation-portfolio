# 26 Security Alert Triage and Enrichment

Case study by Khin Mg San. Portfolio and demo project. No client, employer, or revenue is claimed.

## Business problem

An automated response that isolates a host because a score was high can take down production. Triage should stop at a recommendation.

## Approach

Severity at least 8 on a critical asset is P1, otherwise P2. humanReview is always true. containmentBlocked stays true unless the payload already has humanApproved. A demo MITRE id is attached for the ticket text. Detail text is redacted.

## Workflow design

Manual Trigger and Webhook both unwrap into one payload. `Validate and decide` checks the shape, the webhook token policy, required fields, and the domain rules. A domain gate then takes either the hold path or the continue path. Both paths prepare one integration call. The demo path POSTs to the mock server with retry and an error output. The live path waits one second, then calls `LIVE_API_BASE_URL` with the Header Auth credential named `26 Tracker (Header Auth)`. Failures return HTTP 502 with `integration.alert` set to `integration_failed`. Unhandled throws are for the shared error workflow.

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

Send alerts from your own collector. Open a ticket on the live branch. Do not connect a firewall action to this graph.

Use your own n8n instance. Giving a client the n8n editor, or hosting n8n for them, is outside the Sustainable Use License. This portfolio does not do that.

## Example impact

Example only: a P1 label for a person to read. Not a detection-rate claim. Defensive use only.

## Attribution

This is a modified work. Copyright (c) 2024-2026 Enes Cingoz. The collection is [enescingoz/awesome-n8n-templates](https://github.com/enescingoz/awesome-n8n-templates), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Changes were made. The creator has not endorsed this modification.
Template: Automate SIEM Alert Enrichment with MITRE ATT&CK, Qdrant & Zendesk in n8n (`Other_Integrations_and_Use_Cases/Automate SIEM Alert Enrichment with MITRE ATT&CK, Qdrant & Zendesk in n8n.json`).
Original n8n community author: djangelic (https://n8n.io/workflows/2840).
