'use strict';

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { projects } = require('../lib/catalog.cjs');
const { getSpec, bundleSource } = require('../lib/portfolio.cjs');

const root = path.join(__dirname, '..');
const ERROR_NAME = '00 Portfolio Error Handler';

function uuid(seed) {
  const h = crypto.createHash('sha256').update(String(seed)).digest('hex');
  return h.slice(0, 8) + '-' + h.slice(8, 12) + '-4' + h.slice(13, 16) + '-a' + h.slice(17, 20) + '-' + h.slice(20, 32);
}

function link(map, from, to, outputIndex) {
  const index = outputIndex || 0;
  if (!map[from]) map[from] = { main: [] };
  while (map[from].main.length <= index) map[from].main.push([]);
  map[from].main[index].push({ node: to, type: 'main', index: 0 });
}

function base(name, type, version, parameters, position, extra) {
  const node = {
    parameters: parameters,
    id: uuid(name + '|' + type + '|' + JSON.stringify(position)),
    name: name,
    type: type,
    typeVersion: version,
    position: position
  };
  if (extra) Object.assign(node, extra);
  return node;
}

function ifNode(name, expression, position) {
  return base(name, 'n8n-nodes-base.if', 2.2, {
    conditions: {
      options: { version: 2, leftValue: '', caseSensitive: true, typeValidation: 'strict' },
      combinator: 'and',
      conditions: [{
        id: uuid(name + '|cond'),
        leftValue: expression,
        rightValue: '',
        operator: { type: 'boolean', operation: 'true', singleValue: true }
      }]
    }
  }, position);
}

function codeNode(name, js, position) {
  return base(name, 'n8n-nodes-base.code', 2, {
    mode: 'runOnceForAllItems',
    language: 'javaScript',
    jsCode: js
  }, position);
}

function httpNode(name, urlExpr, position, credentialName) {
  const parameters = {
    method: 'POST',
    url: urlExpr,
    sendBody: true,
    specifyBody: 'json',
    jsonBody: '={{ JSON.stringify($json.integration.body) }}',
    options: { timeout: 800 }
  };
  const extra = { retryOnFail: true, maxTries: 2, waitBetweenTries: 100, onError: 'continueErrorOutput' };
  if (credentialName) {
    parameters.authentication = 'genericCredentialType';
    parameters.genericAuthType = 'httpHeaderAuth';
    extra.credentials = { httpHeaderAuth: { id: uuid('cred|' + credentialName), name: credentialName } };
  }
  return base(name, 'n8n-nodes-base.httpRequest', 4.4, parameters, position, extra);
}

function respond(name, status, position) {
  return base(name, 'n8n-nodes-base.respondToWebhook', 1.4, {
    respondWith: 'json',
    responseBody: '={{ JSON.stringify($json) }}',
    options: {
      responseCode: status,
      responseHeaders: { entries: [{ name: 'Cache-Control', value: 'no-store' }] }
    }
  }, position);
}

const READ_ENV = [
  'function readEnv(name, fallback) {',
  '  try {',
  '    if (typeof $env !== "undefined" && $env && $env[name] != null && String($env[name]) !== "") return String($env[name]);',
  '  } catch (e) {}',
  '  return fallback;',
  '}'
].join('\n');

function shapeLabels(shape) {
  const labels = {
    agent: ['Hold for a person', 'Continue'],
    policy: ['Deny or escalate', 'Allow'],
    quality: ['Quarantine', 'Accept'],
    approval: ['Queue for a person', 'Ready to proceed'],
    monitor: ['Raise alert', 'Healthy path']
  };
  return labels[shape];
}

function buildProject(project) {
  const spec = getSpec(project.slug);
  const labels = shapeLabels(project.shape);
  const bundle = bundleSource();
  const nodes = [];
  const connections = {};
  const sticky = [
    '## ' + project.title,
    '',
    'Portfolio workflow by Khin Mg San. This is a demo design, not a client deployment.',
    '',
    project.changes,
    '',
    'Credential name (live branch only): ' + project.credential,
    'Error workflow name: ' + ERROR_NAME,
    'Demo HTTP calls use MOCK_BASE_URL (fallback http://127.0.0.1:8787) and never a pasted secret.',
    project.license === 'CC-BY-4.0' ? 'Changes were made. License: https://creativecommons.org/licenses/by/4.0/' : 'See CREDITS.md.'
  ].join('\n');
  nodes.push(base('Design notes', 'n8n-nodes-base.stickyNote', 1, { content: sticky, height: 420, width: 420, color: 5 }, [-720, -160]));
  nodes.push(base('Manual Trigger', 'n8n-nodes-base.manualTrigger', 1, {}, [0, 0]));
  nodes.push(codeNode('Demo fixture', 'const body = ' + JSON.stringify(spec.demo) + ';\nreturn [{ json: { body: body, headers: {}, _channel: "manual", _respond: false } }];', [240, 0]));
  nodes.push(base('Webhook', 'n8n-nodes-base.webhook', 2.1, {
    httpMethod: 'POST',
    path: project.webhook,
    authentication: 'none',
    responseMode: 'responseNode',
    options: {}
  }, [0, 240], { webhookId: uuid('hook|' + project.slug) }));
  nodes.push(codeNode('Unwrap request', [
    'const item = $input.first().json;',
    'if (item && (item._channel === "manual" || item._channel === "webhook") && Object.prototype.hasOwnProperty.call(item, "body")) {',
    '  return [{ json: item }];',
    '}',
    'const body = item && Object.prototype.hasOwnProperty.call(item, "body") ? item.body : item;',
    'return [{ json: { body: body, headers: (item && item.headers) || {}, _channel: "webhook", _respond: true } }];'
  ].join('\n'), [480, 120]));
  nodes.push(codeNode('Validate and decide', bundle + '\nconst SLUG = ' + JSON.stringify(project.slug) + ';\nconst item = $input.first().json;\nreturn [{ json: decide(SLUG, item) }];', [760, 120]));
  nodes.push(ifNode('IF unhandled error', '={{ $json.forceUnhandled === true }}', [1040, 120]));
  nodes.push(base('Stop and Error', 'n8n-nodes-base.stopAndError', 1, {
    errorType: 'errorMessage',
    errorMessage: 'Forced unhandled error for error-workflow test'
  }, [1300, 300]));
  nodes.push(ifNode('IF input valid', '={{ $json.valid === true }}', [1300, 40]));
  nodes.push(ifNode('IF validation responds', '={{ $json._respond === true }}', [1560, 220]));
  nodes.push(ifNode('IF client error 401', '={{ $json.httpStatus === 401 }}', [1820, 220]));
  nodes.push(respond('Respond 401', 401, [2080, 140]));
  nodes.push(respond('Respond 400', 400, [2080, 320]));
  nodes.push(base('Validation result', 'n8n-nodes-base.noOp', 1, {}, [1820, 420]));
  nodes.push(ifNode('IF domain gate', '={{ $json.gate === true }}', [1560, -40]));
  nodes.push(codeNode(labels[0], 'const item = $input.first().json;\nreturn [{ json: Object.assign({}, item, { branch: "hold" }) }];', [1820, -140]));
  nodes.push(codeNode(labels[1], 'const item = $input.first().json;\nreturn [{ json: Object.assign({}, item, { branch: "continue" }) }];', [1820, 40]));
  nodes.push(codeNode('Prepare integration', READ_ENV + '\n' + [
    'const item = $input.first().json;',
    'const baseUrl = readEnv("MOCK_BASE_URL", "http://127.0.0.1:8787").replace(/\\/$/, "");',
    'const liveBase = readEnv("LIVE_API_BASE_URL", "").replace(/\\/$/, "");',
    'const ctrl = item.control || {};',
    'let path = "/integration/" + item.project;',
    'if (ctrl.forceHttpTimeout) path += "?mode=timeout";',
    'else if (ctrl.forceHttpStatus) path += "?mode=" + encodeURIComponent(String(ctrl.forceHttpStatus));',
    'return [{ json: Object.assign({}, item, { integration: {',
    '  url: baseUrl + path,',
    '  liveUrl: liveBase ? liveBase + path : "",',
    '  body: { project: item.project, runId: item.runId, result: item.result, branch: item.branch || null }',
    '} }) }];'
  ].join('\n'), [2100, -40]));
  nodes.push(ifNode('IF live provider', '={{ $json.control.useLive === true }}', [2360, -40]));
  nodes.push(base('Rate limit wait', 'n8n-nodes-base.wait', 1.1, { resume: 'timeInterval', amount: 1, unit: 'seconds' }, [2620, 120]));
  nodes.push(httpNode('Live HTTP', '={{ $json.integration.liveUrl }}', [2880, 120], project.credential));
  nodes.push(httpNode('Mock HTTP', '={{ $json.integration.url }}', [2620, -80], null));
  const composeOk = [
    'let prior = null;',
    'try { prior = $("Prepare integration").first().json; } catch (e) { prior = null; }',
    'const response = $input.first().json || {};',
    'const echoed = response.echo || {};',
    'const project = (prior && prior.project) || echoed.project || null;',
    'const result = (prior && prior.result) || echoed.result || null;',
    'return [{ json: {',
    '  ok: true,',
    '  project: project,',
    '  runId: (prior && prior.runId) || echoed.runId || null,',
    '  result: result,',
    '  advanced: (prior && prior.advanced) || null,',
    '  branch: (prior && prior.branch) || echoed.branch || null,',
    '  integration: { ok: true, status: 200, alert: null, mocked: response.mocked === true },',
    '  alerts: [],',
    '  httpStatus: 200,',
    '  _respond: prior ? prior._respond : true',
    '} }];'
  ].join('\n');
  const composeBad = [
    'let prior = null;',
    'try { prior = $("Prepare integration").first().json; } catch (e) { prior = null; }',
    'const failure = $input.first().json || {};',
    'const raw = String((failure.error && (failure.error.message || failure.error.description)) || failure.message || "Integration request failed");',
    'const message = raw.replace(/(?:bearer|token|api[_-]?key|password|authorization)\\s*[:=]\\s*\\S+/gi, "[credential redacted]").slice(0, 240);',
    'const status = Number((failure.error && (failure.error.httpCode || failure.error.status)) || (prior && prior.control && prior.control.forceHttpStatus) || 500);',
    'return [{ json: {',
    '  ok: false,',
    '  project: prior && prior.project,',
    '  runId: prior && prior.runId,',
    '  result: prior && prior.result,',
    '  advanced: prior && prior.advanced,',
    '  branch: prior && prior.branch,',
    '  integration: { ok: false, status: status, alert: "integration_failed", message: message },',
    '  alerts: ["integration_failed"],',
    '  error: message,',
    '  httpStatus: 502,',
    '  _respond: prior ? prior._respond : true',
    '} }];'
  ].join('\n');
  nodes.push(codeNode('Compose success', composeOk, [3140, -80]));
  nodes.push(codeNode('Compose failure', composeBad, [3140, 160]));
  nodes.push(ifNode('IF send webhook response', '={{ $json._respond === true }}', [3400, 40]));
  nodes.push(ifNode('IF integration ok', '={{ $json.integration.ok === true }}', [3660, -20]));
  nodes.push(respond('Respond 200', 200, [3920, -120]));
  nodes.push(respond('Respond 502', 502, [3920, 40]));
  nodes.push(base('Manual result', 'n8n-nodes-base.noOp', 1, {}, [3660, 180]));

  link(connections, 'Manual Trigger', 'Demo fixture', 0);
  link(connections, 'Demo fixture', 'Unwrap request', 0);
  link(connections, 'Webhook', 'Unwrap request', 0);
  link(connections, 'Unwrap request', 'Validate and decide', 0);
  link(connections, 'Validate and decide', 'IF unhandled error', 0);
  link(connections, 'IF unhandled error', 'Stop and Error', 0);
  link(connections, 'IF unhandled error', 'IF input valid', 1);
  link(connections, 'IF input valid', 'IF domain gate', 0);
  link(connections, 'IF input valid', 'IF validation responds', 1);
  link(connections, 'IF validation responds', 'IF client error 401', 0);
  link(connections, 'IF validation responds', 'Validation result', 1);
  link(connections, 'IF client error 401', 'Respond 401', 0);
  link(connections, 'IF client error 401', 'Respond 400', 1);
  link(connections, 'IF domain gate', labels[0], 0);
  link(connections, 'IF domain gate', labels[1], 1);
  link(connections, labels[0], 'Prepare integration', 0);
  link(connections, labels[1], 'Prepare integration', 0);
  link(connections, 'Prepare integration', 'IF live provider', 0);
  link(connections, 'IF live provider', 'Rate limit wait', 0);
  link(connections, 'IF live provider', 'Mock HTTP', 1);
  link(connections, 'Rate limit wait', 'Live HTTP', 0);
  link(connections, 'Live HTTP', 'Compose success', 0);
  link(connections, 'Live HTTP', 'Compose failure', 1);
  link(connections, 'Mock HTTP', 'Compose success', 0);
  link(connections, 'Mock HTTP', 'Compose failure', 1);
  link(connections, 'Compose success', 'IF send webhook response', 0);
  link(connections, 'Compose failure', 'IF send webhook response', 0);
  link(connections, 'IF send webhook response', 'IF integration ok', 0);
  link(connections, 'IF send webhook response', 'Manual result', 1);
  link(connections, 'IF integration ok', 'Respond 200', 0);
  link(connections, 'IF integration ok', 'Respond 502', 1);

  return {
    name: 'Khin | ' + project.num + ' ' + project.title,
    nodes: nodes,
    connections: connections,
    pinData: {},
    active: false,
    settings: { executionOrder: 'v1', callerPolicy: 'workflowsFromSameOwner', timezone: 'UTC', saveManualExecutions: true },
    meta: {
      templateCredsSetupCompleted: false,
      portfolio: {
        author: 'Khin Mg San',
        slug: project.slug,
        errorWorkflowName: ERROR_NAME,
        adaptedFrom: project.templateTitle,
        license: project.license
      }
    },
    tags: []
  };
}

function buildErrorHandler() {
  const nodes = [];
  const connections = {};
  nodes.push(base('Design notes', 'n8n-nodes-base.stickyNote', 1, {
    content: '## Portfolio error handler\n\nRuns when another portfolio workflow fails in production.\nPosts a sanitized alert to MOCK_BASE_URL/alerts and always keeps a logged message on the error output.\nDo not set this workflow as its own error workflow.',
    height: 260,
    width: 420,
    color: 3
  }, [-480, -80]));
  nodes.push(base('Error Trigger', 'n8n-nodes-base.errorTrigger', 1, {}, [0, 80]));
  nodes.push(codeNode('Format alert', READ_ENV + '\n' + [
    'const item = $input.first().json || {};',
    'const execution = item.execution || {};',
    'const error = execution.error || {};',
    'const message = String(error.message || "Workflow failed").slice(0, 300);',
    'const workflowName = (item.workflow && item.workflow.name) || "unknown";',
    'const baseUrl = readEnv("MOCK_BASE_URL", "http://127.0.0.1:8787").replace(/\\/$/, "");',
    'return [{ json: {',
    '  alert: "error_workflow",',
    '  message: message,',
    '  workflowName: workflowName,',
    '  executionId: execution.id || null,',
    '  integration: {',
    '    url: baseUrl + "/alerts",',
    '    body: { alert: "error_workflow", message: message, workflowName: workflowName, executionId: execution.id || null }',
    '  }',
    '} }];'
  ].join('\n'), [260, 80]));
  nodes.push(httpNode('Alert HTTP', '={{ $json.integration.url }}', [560, 80], null));
  nodes.push(codeNode('Alert record', 'const item = $input.first().json || {};\nlet prior = null;\ntry { prior = $("Format alert").first().json; } catch (e) { prior = null; }\nreturn [{ json: { alert: "error_workflow", message: (prior && prior.message) || "Workflow failed", workflowName: prior && prior.workflowName, delivered: item.ok === true || item.mocked === true } }];', [860, 0]));
  nodes.push(codeNode('Alert delivery failed', 'let prior = null;\ntry { prior = $("Format alert").first().json; } catch (e) { prior = null; }\nconst failure = $input.first().json || {};\nconst raw = String((failure.error && failure.error.message) || failure.message || "Alert delivery failed");\nreturn [{ json: { alert: "error_workflow", message: (prior && prior.message) || "Workflow failed", workflowName: prior && prior.workflowName, delivered: false, deliveryError: raw.slice(0, 240) } }];', [860, 200]));
  link(connections, 'Error Trigger', 'Format alert', 0);
  link(connections, 'Format alert', 'Alert HTTP', 0);
  link(connections, 'Alert HTTP', 'Alert record', 0);
  link(connections, 'Alert HTTP', 'Alert delivery failed', 1);
  return {
    name: ERROR_NAME,
    nodes: nodes,
    connections: connections,
    pinData: {},
    active: false,
    settings: { executionOrder: 'v1', timezone: 'UTC', saveManualExecutions: true },
    meta: { templateCredsSetupCompleted: false, portfolio: { author: 'Khin Mg San', slug: '00-error-handler', role: 'error-handler' } },
    tags: []
  };
}

function creditBlock(project) {
  const lines = [];
  if (project.license === 'original') {
    lines.push('Original portfolio logic by Khin Mg San. No third-party workflow was copied.');
  } else if (project.license === 'CC-BY-4.0') {
    lines.push('This is a modified work. Copyright (c) 2024-2026 Enes Cingoz. The collection is [' + project.collection + '](' + project.collectionUrl + '), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Changes were made. The creator has not endorsed this modification.');
    lines.push('Template: ' + project.templateTitle + ' (`' + project.templatePath + '`).');
  } else {
    lines.push(project.copyright + '. MIT License. The copyright and permission notice are kept in `sources/' + project.sourceSlug + '/LICENSE`.');
    lines.push('Source: [' + project.collection + '](' + project.collectionUrl + ').');
    if (project.templateTitle) lines.push('Template: ' + project.templateTitle + '.');
  }
  if (project.author) lines.push('Original n8n community author: ' + project.author + (project.authorUrl ? ' (' + project.authorUrl + ')' : '') + '.');
  else lines.push(project.authorNote);
  return lines.join('\n');
}

function readme(project) {
  const spec = getSpec(project.slug);
  return [
    '# ' + project.num + ' ' + project.title,
    '',
    'Portfolio demo by **Khin Mg San**. This is not client work and not a production deployment.',
    '',
    '## Problem',
    '',
    project.problem,
    '',
    '## What this workflow does',
    '',
    project.approach,
    '',
    '## Fixture result',
    '',
    'Input:',
    '',
    '```json',
    JSON.stringify(spec.demo, null, 2),
    '```',
    '',
    'Domain result (extra fields live under `advanced` at runtime):',
    '',
    '```json',
    JSON.stringify(spec.expected, null, 2),
    '```',
    '',
    '## What changed',
    '',
    project.changes,
    '',
    '## Attribution',
    '',
    creditBlock(project),
    '',
    '## How to run',
    '',
    '1. Import `workflow.json` into n8n 2.50 (also valid node versions for late 1.x exports: webhook 2.1, code 2, HTTP Request 4.4).',
    '2. Import `workflows/00-error-handler/workflow.json` and set it as this workflow’s error workflow.',
    '3. For a local demo, set `PORTFOLIO_ALLOW_UNAUTHENTICATED=true` and `MOCK_BASE_URL` to a mock you control. The checked-in tests use `http://127.0.0.1:8787`.',
    '4. Production should set `PORTFOLIO_WEBHOOK_TOKEN` and `PORTFOLIO_ALLOW_UNAUTHENTICATED=false`.',
    '5. Create an n8n Header Auth credential named `' + project.credential + '` only when you set `useLive: true` and `LIVE_API_BASE_URL`.',
    '',
    'Webhook path: `' + project.webhook + '`.',
    '',
    'Intended free-tier services, not called by the demo path: ' + project.services.join(', ') + '.',
    '',
    '## Tests',
    '',
    'Offline checks and the n8n runtime log are in `tests/RESULTS.md`. This README does not claim a runtime pass by itself.',
    ''
  ].join('\n');
}

function caseStudy(project) {
  const spec = getSpec(project.slug);
  const edges = (spec.edges || []).map(function(edge) { return '- ' + edge.name; });
  edges.push('- Empty object, a JSON array, and a missing required field return `validation_failed`.');
  edges.push('- `__forceUnhandled: true` throws so the error workflow can run.');
  edges.push('- `forceHttpStatus` 400 or 500, and `forceHttpTimeout`, exercise the HTTP error output after retry.');
  return [
    '# ' + project.num + ' ' + project.title,
    '',
    'Case study by Khin Mg San. Portfolio and demo project. No client, employer, or revenue is claimed.',
    '',
    '## Business problem',
    '',
    project.problem,
    '',
    '## Approach',
    '',
    project.approach,
    '',
    '## Workflow design',
    '',
    'Manual Trigger and Webhook both unwrap into one payload. `Validate and decide` checks the shape, the webhook token policy, required fields, and the domain rules. A domain gate then takes either the hold path or the continue path. Both paths prepare one integration call. The demo path POSTs to the mock server with retry and an error output. The live path waits one second, then calls `LIVE_API_BASE_URL` with the Header Auth credential named `' + project.credential + '`. Failures return HTTP 502 with `integration.alert` set to `integration_failed`. Unhandled throws are for the shared error workflow.',
    '',
    '```mermaid',
    'flowchart LR',
    '  WH[Webhook] --> V[Validate and decide]',
    '  M[Manual fixture] --> V',
    '  V -->|invalid| E400[Respond 400 or 401]',
    '  V -->|force error| STOP[Stop and Error]',
    '  V -->|valid| G{Domain gate}',
    '  G --> P[Prepare integration]',
    '  P -->|demo| MOCK[Mock HTTP retry]',
    '  P -->|useLive| LIVE[Wait then Live HTTP]',
    '  MOCK -->|error output| ALERT[integration_failed]',
    '  STOP --> ERR[00 error handler]',
    '```',
    '',
    '## Edge cases',
    '',
    edges.join('\n'),
    '',
    '## Test evidence',
    '',
    'The fixture and the edge cases above are checked by `tests/run.cjs` and by the copy of the same logic embedded in `workflow.json` (`tests/integration.cjs`). Static structure, node versions, retries, and secret scan are `tests/lint-workflows.cjs`. Whether this workflow was executed inside n8n, only import-validated, or failed is written in `tests/RESULTS.md` from the run that produced that file. Do not treat this page as a pass.',
    '',
    '## How a client would deploy it',
    '',
    project.deploy,
    '',
    'Use your own n8n instance. Giving a client the n8n editor, or hosting n8n for them, is outside the Sustainable Use License. This portfolio does not do that.',
    '',
    '## Example impact',
    '',
    project.impact,
    '',
    '## Attribution',
    '',
    creditBlock(project),
    ''
  ].join('\n');
}

function creditsMd() {
  const lines = [
    '# Credits',
    '',
    'These workflows are portfolio demos by Khin Mg San. They are modified works where a community template was the base. Khin does not claim the original templates as his own, and he does not claim client engagements.',
    '',
    'The runnable files are `workflows/*/workflow.json`. Upstream JSON, with secrets redacted, is archived under `sources/` and is not imported by the tests.',
    '',
    '## CC BY 4.0: enescingoz/awesome-n8n-templates',
    '',
    'Copyright (c) 2024-2026 Enes Cingoz. Licensed under Creative Commons Attribution 4.0 International (https://creativecommons.org/licenses/by/4.0/). Source: https://github.com/enescingoz/awesome-n8n-templates. **Changes were made** to every derived workflow (graph rewritten, credentials removed from JSON, validation, retries, error branches, and tests added). The creator has not endorsed these modified works.',
    ''
  ];
  for (const project of projects.filter(function(p) { return p.license === 'CC-BY-4.0'; })) {
    lines.push('- **' + project.title + '** based on "' + project.templateTitle + '" (`' + project.templatePath + '`). ' + (project.author ? 'n8n community author: ' + project.author + (project.authorUrl ? ' — ' + project.authorUrl : '') + '.' : project.authorNote));
  }
  const groups = {};
  for (const project of projects.filter(function(p) { return p.license === 'MIT'; })) {
    const key = project.copyright + '|' + project.collection;
    if (!groups[key]) groups[key] = { project: project, items: [] };
    groups[key].items.push(project);
  }
  for (const key of Object.keys(groups)) {
    const group = groups[key];
    lines.push('', '## MIT: ' + group.project.collection, '', group.project.copyright + '. MIT License (' + group.project.collectionUrl + '). The LICENSE file is stored under each `sources/` directory.', '');
    for (const project of group.items) {
      lines.push('- **' + project.title + '** based on ' + (project.templateTitle || project.collection) + '. ' + (project.author ? project.author : group.project.authorNote));
    }
  }
  lines.push('', '## Original to this portfolio', '');
  for (const project of projects.filter(function(p) { return p.license === 'original'; })) {
    lines.push('- **' + project.title + '**: ' + project.authorNote);
  }
  lines.push('', '## Studied, not copied', '', 'n8n itself is under the Sustainable Use License and was not copied. Ideas about node versions came from running n8n 2.50.8 locally. Repositories without a license were not used.', '');
  return lines.join('\n');
}

function rootReadme() {
  const rows = projects.map(function(project) {
    return '| ' + project.num + ' | [' + project.title + '](workflows/' + project.slug + '/README.md) | ' + project.category + ' | [JSON](workflows/' + project.slug + '/workflow.json) | [Case study](docs/case-studies/' + project.slug + '.md) |';
  });
  return [
    '# Khin Mg San — n8n AI Automation Engineer',
    '',
    'Portfolio of 32 n8n workflows for job applications and client conversations. Khin designed and tested these demos. They are not past client projects, and they do not describe an employer or a revenue number.',
    '',
    'The live site is intended at https://khinmgsan271.github.io/n8n-ai-automation-portfolio/ once GitHub Pages is set to deploy with GitHub Actions.',
    '',
    '## Skills this repo shows',
    '',
    '- Webhook workflows with a shared error handler, retries, and a visible failure message',
    '- Input validation and human approval gates',
    '- Deterministic scoring, citation-style retrieval, HMAC checks, and shipment or invoice rules',
    '- Credential references by name, with secrets kept out of git',
    '- Free-tier service shapes (Sheets, Slack, Telegram, Groq or Gemini-compatible HTTP, Supabase) on a live branch that stays off until you add credentials',
    '',
    '## Projects',
    '',
    '| # | Project | Area | Workflow | Case study |',
    '| --- | --- | --- | --- | --- |',
    rows.join('\n'),
    '',
    'Shared error handler: [workflows/00-error-handler](workflows/00-error-handler/README.md).',
    '',
    '## How to run the checks',
    '',
    '```bash',
    'node tests/lint-workflows.cjs',
    'node tests/run.cjs',
    'node tests/integration.cjs',
    '```',
    '',
    'Those three do not need n8n. They check structure, secrets, and the domain logic, including the copy embedded in each workflow.',
    '',
    'To execute the workflows inside n8n, install Node 24 and n8n 2.50, then:',
    '',
    '```bash',
    'node tests/runtime.cjs',
    '```',
    '',
    'That command starts a mock HTTP server, imports every workflow, activates it, and posts fixture, empty, malformed, 400, 500, timeout, and forced-error requests. The pass and fail table is written to `tests/RESULTS.md` by that run. Do not edit the table by hand.',
    '',
    '## How to open the site',
    '',
    'Open `index.html` from this repository, or run `node scripts/build-site.cjs` after changing copy. The Pages workflow publishes the same pages.',
    '',
    '## Layout',
    '',
    '- `workflows/` runnable n8n JSON, one folder per project, ready for a 33rd',
    '- `sources/` redacted upstream JSON and licenses, not executed',
    '- `docs/case-studies/` the written studies',
    '- `lib/` the domain logic that is copied into the Code nodes',
    '- `tests/` lint, offline checks, runtime runner, and `RESULTS.md`',
    '',
    'Attribution: [CREDITS.md](CREDITS.md) and [docs/ATTRIBUTION.md](docs/ATTRIBUTION.md).',
    ''
  ].join('\n');
}

function attributionMd() {
  return [
    '# Attribution',
    '',
    'This site presents portfolio demos by Khin Mg San. Where a workflow adapts a community template, the project page and CREDITS.md name the collection, the license, and the original author when a confident n8n.io title match or the template’s own notes identified one.',
    '',
    'CC BY 4.0 workflows: Copyright (c) 2024-2026 Enes Cingoz. License: https://creativecommons.org/licenses/by/4.0/. Changes were made. The creator has not endorsed the modifications.',
    '',
    'MIT workflows keep the upstream copyright and permission notice in `sources/`.',
    '',
    'Two projects, the video planner and the translation gate, are original to this portfolio.',
    ''
  ].join('\n');
}

function errorReadme() {
  return [
    '# 00 Portfolio Error Handler',
    '',
    'n8n runs this workflow when another portfolio workflow throws in production. It formats the execution error and POSTs it to `MOCK_BASE_URL/alerts`. If that POST fails, the error output still returns `alert: error_workflow` and the original message.',
    '',
    'Do not assign this workflow as its own error workflow.',
    '',
    'Khin Mg San wrote this handler for the portfolio. It is not based on a copied template.',
    ''
  ].join('\n');
}

function writeFile(rel, contents) {
  const full = path.join(root, rel);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, contents.endsWith('\n') ? contents : contents + '\n');
}

function main() {
  const check = process.argv.indexOf('--check') !== -1;
  const files = [];
  function emit(rel, contents) {
    const text = contents.endsWith('\n') ? contents : contents + '\n';
    files.push([rel, text]);
  }
  emit('workflows/00-error-handler/workflow.json', JSON.stringify(buildErrorHandler(), null, 2));
  emit('workflows/00-error-handler/README.md', errorReadme());
  for (const project of projects) {
    emit('workflows/' + project.slug + '/workflow.json', JSON.stringify(buildProject(project), null, 2));
    emit('workflows/' + project.slug + '/README.md', readme(project));
    emit('docs/case-studies/' + project.slug + '.md', caseStudy(project));
  }
  emit('CREDITS.md', creditsMd());
  emit('README.md', rootReadme());
  emit('docs/ATTRIBUTION.md', attributionMd());
  let mismatches = 0;
  for (const pair of files) {
    const full = path.join(root, pair[0]);
    if (check) {
      const current = fs.existsSync(full) ? fs.readFileSync(full, 'utf8') : '';
      if (current !== pair[1]) {
        console.error('DRIFT ' + pair[0]);
        mismatches += 1;
      }
    } else {
      writeFile(pair[0], pair[1]);
    }
  }
  if (check) {
    if (mismatches) {
      console.error(mismatches + ' generated files drifted. Run node scripts/generate-workflows.cjs');
      process.exit(1);
    }
    console.log('generate-workflows check ok (' + files.length + ' files)');
  } else {
    console.log('wrote ' + files.length + ' files');
  }
}

main();
