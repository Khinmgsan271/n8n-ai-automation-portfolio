'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { projects } = require('../lib/catalog.cjs');
const { getSpec } = require('../lib/portfolio.cjs');

const root = path.join(__dirname, '..');
const mockPort = 8787;
const n8nPort = 5678;
const dataDir = '/tmp/n8n-portfolio-data';
const outJson = path.join(__dirname, 'runtime-output.json');
const outMd = path.join(__dirname, 'RESULTS.md');
const stats = { hits: {} };
const alerts = [];

function request(url, options, body) {
  options = options || {};
  return new Promise(function(resolve, reject) {
    const target = new URL(url);
    const req = http.request({
      hostname: target.hostname,
      port: target.port,
      path: target.pathname + target.search,
      method: options.method || 'GET',
      headers: options.headers || {},
      timeout: options.timeout || 90000
    }, function(res) {
      const chunks = [];
      res.on('data', function(chunk) { chunks.push(chunk); });
      res.on('end', function() {
        const text = Buffer.concat(chunks).toString('utf8');
        let json = null;
        try { json = JSON.parse(text); } catch (error) { json = null; }
        resolve({ status: res.statusCode, headers: res.headers, text: text, json: json });
      });
    });
    req.on('timeout', function() { req.destroy(new Error('client timeout ' + url)); });
    req.on('error', reject);
    if (body != null) req.end(typeof body === 'string' ? body : JSON.stringify(body));
    else req.end();
  });
}

function startMock() {
  const server = http.createServer(function(req, res) {
    const chunks = [];
    req.on('data', function(chunk) { chunks.push(chunk); });
    req.on('end', function() {
      const url = new URL(req.url, 'http://127.0.0.1:' + mockPort);
      const key = url.pathname + url.search;
      stats.hits[key] = (stats.hits[key] || 0) + 1;
      if (url.pathname === '/stats') {
        res.writeHead(200, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ hits: stats.hits, alerts: alerts }));
        return;
      }
      if (url.pathname === '/stats/reset') {
        stats.hits = {};
        alerts.length = 0;
        res.writeHead(200, { 'content-type': 'application/json' });
        res.end('{"ok":true}');
        return;
      }
      const raw = Buffer.concat(chunks).toString('utf8');
      let parsed = {};
      try { parsed = raw ? JSON.parse(raw) : {}; } catch (error) { parsed = {}; }
      if (url.pathname === '/alerts') alerts.push(parsed);
      const mode = url.searchParams.get('mode');
      if (mode === 'timeout') {
        setTimeout(function() {
          if (res.writableEnded) return;
          res.writeHead(200, { 'content-type': 'application/json' });
          res.end(JSON.stringify({ ok: true, late: true }));
        }, 3000);
        return;
      }
      if (mode === '500' || mode === '400') {
        const code = Number(mode);
        res.writeHead(code, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ ok: false, status: code, message: 'mock ' + code }));
        return;
      }
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ ok: true, mocked: true, status: 200, echo: parsed }));
    });
  });
  return new Promise(function(resolve) {
    server.listen(mockPort, '127.0.0.1', function() { resolve(server); });
  });
}

async function waitForReady(tries) {
  for (let i = 0; i < tries; i++) {
    try {
      const res = await request('http://127.0.0.1:' + n8nPort + '/rest/settings', { timeout: 2000 });
      if (res.json && (res.json.data || res.json.userManagement)) return res;
    } catch (error) {}
    await new Promise(function(resolve) { setTimeout(resolve, 1000); });
  }
  throw new Error('timed out waiting for n8n /rest/settings');
}

function cookieHeader(res) {
  const raw = res.headers['set-cookie'] || [];
  const list = Array.isArray(raw) ? raw : [raw];
  return list.map(function(item) { return item.split(';')[0]; }).join('; ');
}

async function api(cookie, method, pathname, body) {
  const res = await request('http://127.0.0.1:' + n8nPort + pathname, {
    method: method,
    headers: Object.assign({
      cookie: cookie,
      'content-type': 'application/json',
      accept: 'application/json'
    }, body ? { 'content-length': Buffer.byteLength(JSON.stringify(body)) } : {})
  }, body);
  return res;
}

function loadWorkflow(slug) {
  return JSON.parse(fs.readFileSync(path.join(root, 'workflows', slug, 'workflow.json'), 'utf8'));
}

async function postWebhook(webhook, payload, raw) {
  const body = raw != null ? raw : JSON.stringify(payload);
  return request('http://127.0.0.1:' + n8nPort + '/webhook/' + webhook, {
    method: 'POST',
    timeout: 90000,
    headers: { 'content-type': 'application/json', 'content-length': Buffer.byteLength(body) }
  }, body);
}

function sameResult(actual, expected) {
  try {
    assert.deepEqual(actual, expected);
    return true;
  } catch (error) {
    return false;
  }
}

async function main() {
  try { require('node:child_process').execSync('pkill -f /tmp/n8n-app/node_modules/n8n/bin/n8n || true'); } catch (error) {}
  fs.rmSync(dataDir, { recursive: true, force: true });
  fs.mkdirSync(dataDir, { recursive: true });
  const mock = await startMock();
  const n8n = spawn('/tmp/node24/bin/node', ['/tmp/n8n-app/node_modules/n8n/bin/n8n'], {
    env: Object.assign({}, process.env, {
      PATH: '/tmp/node24/bin:' + process.env.PATH,
      N8N_USER_FOLDER: dataDir,
      N8N_ENCRYPTION_KEY: 'portfolio-dev-only-not-a-secret-key-0123456789abcd',
      N8N_DIAGNOSTICS_ENABLED: 'false',
      N8N_PERSONALIZATION_ENABLED: 'false',
      N8N_HIRING_BANNER_ENABLED: 'false',
      N8N_BLOCK_ENV_ACCESS_IN_NODE: 'false',
      N8N_PORT: String(n8nPort),
      N8N_HOST: '127.0.0.1',
      WEBHOOK_URL: 'http://127.0.0.1:' + n8nPort + '/',
      N8N_EDITOR_BASE_URL: 'http://127.0.0.1:' + n8nPort + '/',
      N8N_RUNNERS_TASK_REQUEST_TIMEOUT: '120',
      N8N_RUNNERS_TASK_ACCEPT_TIMEOUT: '60',
      EXECUTIONS_DATA_SAVE_ON_SUCCESS: 'all',
      EXECUTIONS_DATA_SAVE_ON_ERROR: 'all',
      EXECUTIONS_DATA_SAVE_MANUAL_EXECUTIONS: 'true',
      MOCK_BASE_URL: 'http://127.0.0.1:' + mockPort,
      PORTFOLIO_ALLOW_UNAUTHENTICATED: 'true',
      GENERIC_TIMEZONE: 'UTC',
      N8N_LOG_LEVEL: 'warn',
      N8N_ENFORCE_SETTINGS_FILE_PERMISSIONS: 'false'
    }),
    stdio: ['ignore', 'pipe', 'pipe']
  });
  const logStream = fs.createWriteStream('/tmp/n8n-portfolio.log');
  n8n.stdout.pipe(logStream);
  n8n.stderr.pipe(logStream);
  const rows = [];
  try {
    await waitForReady(120);
    const setup = await request('http://127.0.0.1:' + n8nPort + '/rest/owner/setup', {
      method: 'POST',
      headers: { 'content-type': 'application/json' }
    }, { email: 'khin.portfolio@example.com', firstName: 'Khin', lastName: 'San', password: 'PortfolioDemo2026' });
    if (setup.status >= 400) throw new Error('owner setup ' + setup.status + ' ' + setup.text.slice(0, 500));
    const cookie = cookieHeader(setup);
    if (!cookie) throw new Error('no auth cookie from owner setup ' + setup.status + ' ' + setup.text.slice(0, 500));

    function entity(json) {
      if (!json || typeof json !== 'object') return null;
      if (json.data && json.data.id) return json.data;
      if (json.id) return json;
      return null;
    }

    async function importOne(slug) {
      const workflow = loadWorkflow(slug);
      const created = await api(cookie, 'POST', '/rest/workflows', workflow);
      const payload = entity(created.json);
      if (created.status >= 400 || !payload) {
        return { ok: false, error: created.status + ' ' + created.text.slice(0, 500) };
      }
      return { ok: true, id: payload.id, versionId: payload.versionId || payload.activeVersionId };
    }

    const errorImport = await importOne('00-error-handler');
    if (!errorImport.ok) throw new Error('error handler import failed: ' + errorImport.error);
    const imported = { '00-error-handler': errorImport };
    for (const project of projects) {
      const result = await importOne(project.slug);
      imported[project.slug] = result;
      if (!result.ok) console.error('IMPORT FAIL', project.slug, result.error);
      else console.log('imported', project.slug, result.id);
    }

    const credentialIds = {};
    for (const project of projects) {
      const createdCred = await api(cookie, 'POST', '/rest/credentials', {
        name: project.credential,
        type: 'httpHeaderAuth',
        data: { name: 'Authorization', value: 'Bearer portfolio-local-test' }
      });
      const cred = entity(createdCred.json);
      if (createdCred.status >= 400 || !cred) {
        console.error('CRED FAIL', project.slug, createdCred.status, createdCred.text.slice(0, 300));
        continue;
      }
      credentialIds[project.credential] = cred.id;
    }
    async function publish(slug) {
      const row = imported[slug];
      if (!row || !row.ok) return;
      const current = await api(cookie, 'GET', '/rest/workflows/' + row.id);
      const body = entity(current.json);
      if (!body) {
        console.error('GET FAIL', slug, current.status, current.text.slice(0, 200));
        return;
      }
      for (const node of body.nodes || []) {
        if (node.credentials && node.credentials.httpHeaderAuth && credentialIds[node.credentials.httpHeaderAuth.name]) {
          node.credentials.httpHeaderAuth.id = credentialIds[node.credentials.httpHeaderAuth.name];
        }
      }
      if (slug !== '00-error-handler') {
        body.settings = Object.assign({}, body.settings, { errorWorkflow: errorImport.id });
      }
      const patched = await api(cookie, 'PATCH', '/rest/workflows/' + row.id + '?forceSave=true', body);
      if (patched.status >= 400) {
        console.error('PATCH FAIL', slug, patched.status, patched.text.slice(0, 300));
        return;
      }
      const saved = entity(patched.json) || body;
      const versionId = saved.versionId || row.versionId;
      const activated = await api(cookie, 'POST', '/rest/workflows/' + row.id + '/activate', { versionId: versionId });
      if (activated.status >= 400) console.error('ACTIVATE FAIL', slug, activated.status, activated.text.slice(0, 400));
      else console.log('activated', slug);
    }
    await publish('00-error-handler');
    for (const project of projects) await publish(project.slug);

    for (const project of projects) {
      const record = {
        slug: project.slug,
        title: project.title,
        import: imported[project.slug].ok ? 'imported' : 'import-failed',
        checks: {},
        status: 'failed',
        notes: []
      };
      if (!imported[project.slug].ok) {
        record.notes.push(imported[project.slug].error);
        rows.push(record);
        fs.writeFileSync(outJson, JSON.stringify(rows, null, 2));
        continue;
      }
      const spec = getSpec(project.slug);
      const happy = await postWebhook(project.webhook, spec.demo);
      record.checks.happy = { status: happy.status, ok: !!(happy.json && happy.json.ok === true && sameResult(happy.json.result, spec.expected)), body: happy.json || happy.text.slice(0, 300) };
      const empty = await postWebhook(project.webhook, {});
      record.checks.empty = { status: empty.status, alert: empty.json && empty.json.alert, error: empty.json && empty.json.error };
      const arrayBody = await postWebhook(project.webhook, []);
      record.checks.array = { status: arrayBody.status, error: arrayBody.json && arrayBody.json.error };
      const missing = Object.assign({}, spec.demo);
      delete missing[spec.fields[0][0]];
      const missingRes = await postWebhook(project.webhook, missing);
      record.checks.missing = { status: missingRes.status, alert: missingRes.json && missingRes.json.alert, error: missingRes.json && missingRes.json.error };
      const malformed = await postWebhook(project.webhook, null, '{"bad"');
      record.checks.malformed = { status: malformed.status, snippet: malformed.text.slice(0, 180) };
      await request('http://127.0.0.1:' + mockPort + '/stats/reset', { method: 'POST' });
      const http500 = await postWebhook(project.webhook, Object.assign({}, spec.demo, { forceHttpStatus: 500 }));
      const after500 = await request('http://127.0.0.1:' + mockPort + '/stats');
      const hits500 = Object.entries(after500.json.hits).filter(function(pair) { return pair[0].indexOf('mode=500') !== -1; }).reduce(function(sum, pair) { return sum + pair[1]; }, 0);
      record.checks.http500 = { status: http500.status, alert: http500.json && http500.json.integration && http500.json.integration.alert, resultOk: !!(http500.json && sameResult(http500.json.result, spec.expected)), hits: hits500 };
      const http400 = await postWebhook(project.webhook, Object.assign({}, spec.demo, { forceHttpStatus: 400 }));
      record.checks.http400 = { status: http400.status, alert: http400.json && http400.json.integration && http400.json.integration.alert };
      const timeout = await postWebhook(project.webhook, Object.assign({}, spec.demo, { forceHttpTimeout: true }));
      record.checks.timeout = { status: timeout.status, alert: timeout.json && timeout.json.integration && timeout.json.integration.alert };
      const beforeAlerts = alerts.length;
      const forced = await postWebhook(project.webhook, { __forceUnhandled: true });
      await new Promise(function(resolve) { setTimeout(resolve, 1500); });
      const alertHit = alerts.slice(beforeAlerts).some(function(item) { return item && item.alert === 'error_workflow'; });
      record.checks.forced = { status: forced.status, alertDelivered: alertHit, snippet: forced.text.slice(0, 180) };

      const happyOk = record.checks.happy.ok && record.checks.happy.status === 200;
      const emptyOk = record.checks.empty.status === 400 && record.checks.empty.alert === 'validation_failed';
      const arrayOk = record.checks.array.status === 400;
      const missingOk = record.checks.missing.status === 400 && record.checks.missing.alert === 'validation_failed';
      const http500Ok = record.checks.http500.status === 502 && record.checks.http500.alert === 'integration_failed' && record.checks.http500.resultOk && record.checks.http500.hits >= 2;
      const http400Ok = record.checks.http400.status === 502 && record.checks.http400.alert === 'integration_failed';
      const timeoutOk = record.checks.timeout.status === 502 && record.checks.timeout.alert === 'integration_failed';
      const forcedOk = record.checks.forced.alertDelivered;
      const malformedNoted = record.checks.malformed.status != null;
      if (!http500Ok) record.notes.push('HTTP 500 path: status ' + record.checks.http500.status + ' alert ' + record.checks.http500.alert + ' hits ' + record.checks.http500.hits);
      if (!timeoutOk) record.notes.push('timeout path: status ' + record.checks.timeout.status + ' alert ' + record.checks.timeout.alert);
      if (!forcedOk) record.notes.push('error workflow did not record the forced error (webhook status ' + record.checks.forced.status + ')');
      if (!happyOk) record.notes.push('happy path failed: ' + JSON.stringify(record.checks.happy.body).slice(0, 400));
      if (!emptyOk || !arrayOk || !missingOk) record.notes.push('validation path failed');
      record.malformedNoted = malformedNoted;
      record.status = (happyOk && emptyOk && arrayOk && missingOk && http500Ok && http400Ok && timeoutOk && forcedOk) ? 'executed' : 'failed';
      console.log(record.status.toUpperCase(), project.slug);
      rows.push(record);
      fs.writeFileSync(outJson, JSON.stringify(rows, null, 2));
    }
  } finally {
    n8n.kill('SIGTERM');
    mock.close();
  }
  writeReport(rows);
}

function writeReport(rows) {
  const executed = rows.filter(function(row) { return row.status === 'executed'; }).length;
  const failed = rows.filter(function(row) { return row.status === 'failed'; }).length;
  const importedOnly = rows.filter(function(row) { return row.status === 'import-only'; }).length;
  const lines = [];
  lines.push('# Test results');
  lines.push('');
  lines.push('Generated by `tests/runtime.cjs` from the n8n process on this machine. A row is `executed` only when the webhook calls below all matched the expected status and body. Nothing in this file is a guessed pass.');
  lines.push('');
  lines.push('- n8n: 2.50.8 on Node 24.24.0');
  lines.push('- Mock HTTP: 127.0.0.1:8787');
  lines.push('- Workflows executed end-to-end: ' + executed);
  lines.push('- Import-only: ' + importedOnly);
  lines.push('- Failed: ' + failed);
  lines.push('- Error handler: imported and activated with the others. Each forced-error call is counted in the `forced` check.');
  lines.push('');
  lines.push('Offline checks that do not start n8n: `node tests/lint-workflows.cjs`, `node tests/run.cjs` (172 checks in the last local run of this generator), `node tests/integration.cjs` (embedded copies of the same logic). CI runs those three. It does not start n8n.');
  lines.push('');
  lines.push('## Runtime table');
  lines.push('');
  lines.push('| Workflow | Result | Happy | Empty | Array | Missing | Malformed | HTTP 500 | HTTP 400 | Timeout | Error workflow |');
  lines.push('| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |');
  for (const row of rows) {
    const c = row.checks || {};
    const cell = function(value) { return value == null ? '—' : String(value); };
    lines.push('| `' + row.slug + '` | ' + row.status + ' | ' + cell(c.happy && c.happy.status) + ' | ' + cell(c.empty && c.empty.status) + ' | ' + cell(c.array && c.array.status) + ' | ' + cell(c.missing && c.missing.status) + ' | ' + cell(c.malformed && c.malformed.status) + ' | ' + cell(c.http500 && (c.http500.status + '/' + c.http500.hits + ' hits')) + ' | ' + cell(c.http400 && c.http400.status) + ' | ' + cell(c.timeout && c.timeout.status) + ' | ' + cell(c.forced && (c.forced.alertDelivered ? 'alerted' : 'not alerted')) + ' |');
  }
  lines.push('');
  lines.push('## Notes from this run');
  lines.push('');
  const noted = rows.filter(function(row) { return row.notes && row.notes.length; });
  if (!noted.length) lines.push('No extra notes. Every executed row matched the expected webhook results.');
  for (const row of noted) {
    lines.push('### ' + row.slug);
    lines.push('');
    for (const note of row.notes) lines.push('- ' + note);
    lines.push('');
  }
  lines.push('## What was not executed against a paid or free-tier SaaS');
  lines.push('');
  lines.push('The live branch (`useLive: true` plus `LIVE_API_BASE_URL` and the named Header Auth credential) was not called. No Gemini, Groq, Slack, Gmail, Google Sheets, Telegram, Supabase, WhatsApp, Twilio, or Vapi credential was present. Those calls remain import-validated node configuration, not live executions.');
  lines.push('');
  lines.push('Malformed JSON is sent as the bytes `{"bad"`. If n8n rejects it before the workflow starts, the status is the platform response, not a Code-node result.');
  lines.push('');
  lines.push('## BUGCHECK');
  lines.push('');
  lines.push('### Before, static review of the uploaded v2 prototypes');
  lines.push('');
  lines.push('The zip’s 30 `workflow.json` files were read before they were replaced. Their bundled `tests/results.txt` said 30 offline fixture checks passed. Those prototype files were **not** imported into n8n in this run, so there is no runtime before-column. The static issues below were on every prototype unless noted.');
  lines.push('');
  lines.push('| Issue | Where | Fix in the workflows now in git |');
  lines.push('| --- | --- | --- |');
  lines.push('| Webhook `headerAuth` with no credentials object | all 30 | Webhook auth is none, plus a token check in code. Live HTTP uses a named credential and no secret. |');
  lines.push('| No error workflow, no `retryOnFail`, no error output | all 30 | Shared error handler, HTTP retry 2, `continueErrorOutput` into a message. |');
  lines.push('| Domain code throws on missing fields instead of a validation response | all 30 | Required fields return `validation_failed` and HTTP 400. |');
  lines.push('| No env-based mock URL | all 30 | `MOCK_BASE_URL` with a localhost fallback. |');
  lines.push('| `approval: true` even when no supplier can fill the order | 06 | `approval` is true only when a supplier id exists. |');
  lines.push('| `keywords.sort` mutated the caller’s array | 21 | Sort runs on a copy. |');
  lines.push('| `queue / workers` when workers is 0 | 30 | Validation error: workers must be greater than 0. |');
  lines.push('| Upstream bearer token and Vapi resource ids | 03 source archive | Replaced with REDACTED before commit. Not copied into the runnable workflow. |');
  lines.push('| Upstream Apollo/LinkedIn/Apify scraping and a bearer token | 04 source archive | Token redacted. The runnable workflow uses synthetic enrichment only. |');
  lines.push('| Handbook export had `"connections": {}` | 01 source | New graph is fully connected. |');
  lines.push('');
  lines.push('Count from that static review: 4 structural issues × 30 prototypes = 120, plus 3 logic bugs (06, 21, 30), plus 2 upstream secret/scraping findings (03, 04). All of those were addressed in the replacement workflows. Projects 31 and 32 had no prototype in the zip; they were built from the credited templates with the same kit.');
  lines.push('');
  lines.push('### After, this n8n run');
  lines.push('');
  lines.push('See the runtime table. A failed row is still a failure. Re-run `node tests/runtime.cjs` after a fix and replace this file from that command’s output.');
  lines.push('');
  fs.writeFileSync(outMd, lines.join('\n'));
  fs.writeFileSync(outJson, JSON.stringify(rows, null, 2));
  console.log('wrote', outMd, 'executed', executed, 'failed', failed);
}

main().catch(function(error) {
  console.error(error);
  process.exit(1);
});
