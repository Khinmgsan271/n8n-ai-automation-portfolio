# Deploy

## n8n

Tested with n8n 2.50.8. The workflow JSON uses node versions that 2.50.8 accepts (webhook 2.1, code 2, HTTP Request 4.4, IF 2.2, Respond to Webhook 1.4). A separate n8n 1.x process was not installed here.

1. Copy `.env.example` to `.env` and set `N8N_ENCRYPTION_KEY` to a unique random string.
2. For a local demo, leave `PORTFOLIO_ALLOW_UNAUTHENTICATED=true`. Before any public webhook, set `PORTFOLIO_WEBHOOK_TOKEN` and `PORTFOLIO_ALLOW_UNAUTHENTICATED=false`.
3. `docker compose up -d` binds n8n to `127.0.0.1:5678`. Put TLS and authentication in front of it before exposing it.
4. Import `workflows/00-error-handler/workflow.json`, then each project workflow. In workflow settings, choose **00 Portfolio Error Handler** as the error workflow.
5. Create Header Auth credentials with the names in `.env.example` only when you enable the live branch (`useLive: true` and `LIVE_API_BASE_URL`).

The demo path calls `MOCK_BASE_URL` and does not need those credentials.

## Portfolio site

GitHub Actions workflow `.github/workflows/pages.yml` publishes with `actions/deploy-pages`. The site is intended at:

https://khinmgsan271.github.io/n8n-ai-automation-portfolio/

In the repository settings, **Pages → Build and deployment → Source** must be **GitHub Actions**. If that source is still “Deploy from a branch”, the workflow cannot publish until it is switched.

## Tests

```bash
node tests/lint-workflows.cjs
node tests/run.cjs
node tests/integration.cjs
node tests/runtime.cjs
```

`runtime.cjs` needs Node 24 and a local n8n 2.50 install. It rewrites `tests/RESULTS.md` from the run. Do not mark a workflow executed unless that file says so.
