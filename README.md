# Khin Mg San — n8n AI Automation Engineer

Portfolio of 32 n8n workflows for job applications and client conversations. Khin designed and tested these demos. They are not past client projects, and they do not describe an employer or a revenue number.

The live site is intended at https://khinmgsan271.github.io/n8n-ai-automation-portfolio/ once GitHub Pages is set to deploy with GitHub Actions.

## Skills this repo shows

- Webhook workflows with a shared error handler, retries, and a visible failure message
- Input validation and human approval gates
- Deterministic scoring, citation-style retrieval, HMAC checks, and shipment or invoice rules
- Credential references by name, with secrets kept out of git
- Free-tier service shapes (Sheets, Slack, Telegram, Groq or Gemini-compatible HTTP, Supabase) on a live branch that stays off until you add credentials

## Projects

| # | Project | Area | Workflow | Case study |
| --- | --- | --- | --- | --- |
| 01 | [Multi-Agent Operations Hub](workflows/01-multi-agent-operations-hub/README.md) | AI agents | [JSON](workflows/01-multi-agent-operations-hub/workflow.json) | [Case study](docs/case-studies/01-multi-agent-operations-hub.md) |
| 02 | [Support RAG Bot with Citations](workflows/02-support-rag-citations/README.md) | Support | [JSON](workflows/02-support-rag-citations/workflow.json) | [Case study](docs/case-studies/02-support-rag-citations.md) |
| 03 | [Outbound Voice Agent (Real-Estate Leads)](workflows/03-outbound-voice-agent/README.md) | Voice | [JSON](workflows/03-outbound-voice-agent/workflow.json) | [Case study](docs/case-studies/03-outbound-voice-agent.md) |
| 04 | [Lead Gen + Enrichment Engine](workflows/04-lead-gen-enrichment/README.md) | Sales | [JSON](workflows/04-lead-gen-enrichment/workflow.json) | [Case study](docs/case-studies/04-lead-gen-enrichment.md) |
| 05 | [Recruiting Screener with Bias Guard](workflows/05-recruiting-screener/README.md) | HR | [JSON](workflows/05-recruiting-screener/workflow.json) | [Case study](docs/case-studies/05-recruiting-screener.md) |
| 06 | [E-commerce Order Routing and Fulfilment](workflows/06-ecommerce-order-routing/README.md) | Commerce | [JSON](workflows/06-ecommerce-order-routing/workflow.json) | [Case study](docs/case-studies/06-ecommerce-order-routing.md) |
| 07 | [Inventory and Data ETL Sync](workflows/07-inventory-etl-sync/README.md) | Data | [JSON](workflows/07-inventory-etl-sync/workflow.json) | [Case study](docs/case-studies/07-inventory-etl-sync.md) |
| 08 | [Email Triage with Approval Queue](workflows/08-email-triage-approval/README.md) | Support | [JSON](workflows/08-email-triage-approval/workflow.json) | [Case study](docs/case-studies/08-email-triage-approval.md) |
| 09 | [Invoice OCR, Validation and Approval](workflows/09-invoice-ocr-approval/README.md) | Finance | [JSON](workflows/09-invoice-ocr-approval/workflow.json) | [Case study](docs/case-studies/09-invoice-ocr-approval.md) |
| 10 | [Financial Reporting and Month-End Pack](workflows/10-financial-reporting/README.md) | Finance | [JSON](workflows/10-financial-reporting/workflow.json) | [Case study](docs/case-studies/10-financial-reporting.md) |
| 11 | [Market Research and Ranking Agent](workflows/11-market-research-agent/README.md) | Research | [JSON](workflows/11-market-research-agent/workflow.json) | [Case study](docs/case-studies/11-market-research-agent.md) |
| 12 | [Social Content Pipeline (Human-Approved)](workflows/12-social-content-pipeline/README.md) | Content | [JSON](workflows/12-social-content-pipeline/workflow.json) | [Case study](docs/case-studies/12-social-content-pipeline.md) |
| 13 | [Video Production Planner](workflows/13-video-production-planner/README.md) | Content | [JSON](workflows/13-video-production-planner/workflow.json) | [Case study](docs/case-studies/13-video-production-planner.md) |
| 14 | [CRM Auto-Enrichment and Sync](workflows/14-crm-enrichment-sync/README.md) | Sales | [JSON](workflows/14-crm-enrichment-sync/workflow.json) | [Case study](docs/case-studies/14-crm-enrichment-sync.md) |
| 15 | [Appointment Booking and Follow-up Agent](workflows/15-appointment-booking-agent/README.md) | Ops | [JSON](workflows/15-appointment-booking-agent/workflow.json) | [Case study](docs/case-studies/15-appointment-booking-agent.md) |
| 16 | [Document Extraction and Q&A Assistant](workflows/16-document-qa-assistant/README.md) | Documents | [JSON](workflows/16-document-qa-assistant/workflow.json) | [Case study](docs/case-studies/16-document-qa-assistant.md) |
| 17 | [WhatsApp Support and Lead Router](workflows/17-whatsapp-lead-router/README.md) | Support | [JSON](workflows/17-whatsapp-lead-router/workflow.json) | [Case study](docs/case-studies/17-whatsapp-lead-router.md) |
| 18 | [Telegram Personal and Business Assistant](workflows/18-telegram-assistant/README.md) | AI agents | [JSON](workflows/18-telegram-assistant/workflow.json) | [Case study](docs/case-studies/18-telegram-assistant.md) |
| 19 | [Translation Quality Gate](workflows/19-translation-quality-gate/README.md) | Content | [JSON](workflows/19-translation-quality-gate/workflow.json) | [Case study](docs/case-studies/19-translation-quality-gate.md) |
| 20 | [Website and Information Monitoring Alerts](workflows/20-website-monitoring/README.md) | Ops | [JSON](workflows/20-website-monitoring/workflow.json) | [Case study](docs/case-studies/20-website-monitoring.md) |
| 21 | [SEO Research and Reporting Agent](workflows/21-seo-research-agent/README.md) | Research | [JSON](workflows/21-seo-research-agent/workflow.json) | [Case study](docs/case-studies/21-seo-research-agent.md) |
| 22 | [E-commerce Support and Shipment Tracking](workflows/22-ecommerce-support-shipment/README.md) | Commerce | [JSON](workflows/22-ecommerce-support-shipment/workflow.json) | [Case study](docs/case-studies/22-ecommerce-support-shipment.md) |
| 23 | [Knowledge Base Sync (Notion to pgvector)](workflows/23-knowledge-base-sync/README.md) | Data | [JSON](workflows/23-knowledge-base-sync/workflow.json) | [Case study](docs/case-studies/23-knowledge-base-sync.md) |
| 24 | [Employee Onboarding and Helpdesk Bot](workflows/24-employee-onboarding-helpdesk/README.md) | HR | [JSON](workflows/24-employee-onboarding-helpdesk/workflow.json) | [Case study](docs/case-studies/24-employee-onboarding-helpdesk.md) |
| 25 | [Software Test and Visual Regression Pipeline](workflows/25-visual-regression-pipeline/README.md) | Engineering | [JSON](workflows/25-visual-regression-pipeline/workflow.json) | [Case study](docs/case-studies/25-visual-regression-pipeline.md) |
| 26 | [Security Alert Triage and Enrichment](workflows/26-security-alert-triage/README.md) | Security | [JSON](workflows/26-security-alert-triage/workflow.json) | [Case study](docs/case-studies/26-security-alert-triage.md) |
| 27 | [MCP and Tool Policy Gateway](workflows/27-mcp-tool-policy-gateway/README.md) | Security | [JSON](workflows/27-mcp-tool-policy-gateway/workflow.json) | [Case study](docs/case-studies/27-mcp-tool-policy-gateway.md) |
| 28 | [AI Model Router with Fallback and Cost Log](workflows/28-ai-model-router/README.md) | AI agents | [JSON](workflows/28-ai-model-router/workflow.json) | [Case study](docs/case-studies/28-ai-model-router.md) |
| 29 | [Construction Project Tracker and Photo Reports](workflows/29-construction-project-tracker/README.md) | Ops | [JSON](workflows/29-construction-project-tracker/workflow.json) | [Case study](docs/case-studies/29-construction-project-tracker.md) |
| 30 | [Enterprise Workflow Health Monitor](workflows/30-workflow-health-monitor/README.md) | Ops | [JSON](workflows/30-workflow-health-monitor/workflow.json) | [Case study](docs/case-studies/30-workflow-health-monitor.md) |
| 31 | [Restaurant Voice Ordering Agent](workflows/31-restaurant-voice-ordering/README.md) | Voice | [JSON](workflows/31-restaurant-voice-ordering/workflow.json) | [Case study](docs/case-studies/31-restaurant-voice-ordering.md) |
| 32 | [Spend Approval with Escalation](workflows/32-spend-approval-escalation/README.md) | Finance | [JSON](workflows/32-spend-approval-escalation/workflow.json) | [Case study](docs/case-studies/32-spend-approval-escalation.md) |

Shared error handler: [workflows/00-error-handler](workflows/00-error-handler/README.md).

## How to run the checks

```bash
node tests/lint-workflows.cjs
node tests/run.cjs
node tests/integration.cjs
```

Those three do not need n8n. They check structure, secrets, and the domain logic, including the copy embedded in each workflow.

To execute the workflows inside n8n, install Node 24 and n8n 2.50, then:

```bash
node tests/runtime.cjs
```

That command starts a mock HTTP server, imports every workflow, activates it, and posts fixture, empty, malformed, 400, 500, timeout, and forced-error requests. The pass and fail table is written to `tests/RESULTS.md` by that run. Do not edit the table by hand.

## How to open the site

Open `index.html` from this repository, or run `node scripts/build-site.cjs` after changing copy. The Pages workflow publishes the same pages.

## Layout

- `workflows/` runnable n8n JSON, one folder per project, ready for a 33rd
- `sources/` redacted upstream JSON and licenses, not executed
- `docs/case-studies/` the written studies
- `lib/` the domain logic that is copied into the Code nodes
- `tests/` lint, offline checks, runtime runner, and `RESULTS.md`

Attribution: [CREDITS.md](CREDITS.md) and [docs/ATTRIBUTION.md](docs/ATTRIBUTION.md).
