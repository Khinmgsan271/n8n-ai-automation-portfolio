# 26 Security Alert Triage and Enrichment

Portfolio demo by **Khin Mg San**. This is not client work and not a production deployment.

## Problem

An automated response that isolates a host because a score was high can take down production. Triage should stop at a recommendation.

## What this workflow does

Severity at least 8 on a critical asset is P1, otherwise P2. humanReview is always true. containmentBlocked stays true unless the payload already has humanApproved. A demo MITRE id is attached for the ticket text. Detail text is redacted.

## Fixture result

Input:

```json
{
  "severity": 9,
  "assetCritical": true
}
```

Domain result (extra fields live under `advanced` at runtime):

```json
{
  "priority": "P1",
  "humanReview": true
}
```

## What changed

Rewritten from djangelic’s SIEM enrichment template (n8n.io/workflows/2840). Zendesk and live Qdrant calls are not in the demo. Fixtures are synthetic. This workflow does not perform containment.

## Attribution

This is a modified work. Copyright (c) 2024-2026 Enes Cingoz. The collection is [enescingoz/awesome-n8n-templates](https://github.com/enescingoz/awesome-n8n-templates), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Changes were made. The creator has not endorsed this modification.
Template: Automate SIEM Alert Enrichment with MITRE ATT&CK, Qdrant & Zendesk in n8n (`Other_Integrations_and_Use_Cases/Automate SIEM Alert Enrichment with MITRE ATT&CK, Qdrant & Zendesk in n8n.json`).
Original n8n community author: djangelic (https://n8n.io/workflows/2840).

## How to run

1. Import `workflow.json` into n8n 2.50 (also valid node versions for late 1.x exports: webhook 2.1, code 2, HTTP Request 4.4).
2. Import `workflows/00-error-handler/workflow.json` and set it as this workflow’s error workflow.
3. For a local demo, set `PORTFOLIO_ALLOW_UNAUTHENTICATED=true` and `MOCK_BASE_URL` to a mock you control. The checked-in tests use `http://127.0.0.1:8787`.
4. Production should set `PORTFOLIO_WEBHOOK_TOKEN` and `PORTFOLIO_ALLOW_UNAUTHENTICATED=false`.
5. Create an n8n Header Auth credential named `26 Tracker (Header Auth)` only when you set `useLive: true` and `LIVE_API_BASE_URL`.

Webhook path: `khin-26-security-alert-triage`.

Intended free-tier services, not called by the demo path: Qdrant Cloud free, Gemini free, Linear or GitHub Issues, Slack.

## Tests

Offline checks and the n8n runtime log are in `tests/RESULTS.md`. This README does not claim a runtime pass by itself.
