'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { projects } = require('../lib/catalog.cjs');
const { getSpec } = require('../lib/portfolio.cjs');

const root = path.join(__dirname, '..', 'workflows');
let checks = 0;

function loadApi(js) {
  const cut = js.indexOf('\nconst SLUG = ');
  assert.ok(cut > 0, 'bundle marker missing');
  return new Function(js.slice(0, cut) + '\nreturn { decide, processProject, validateProject };')();
}

for (const project of projects) {
  const file = path.join(root, project.slug, 'workflow.json');
  const workflow = JSON.parse(fs.readFileSync(file, 'utf8'));
  const node = workflow.nodes.find(function(item) { return item.name === 'Validate and decide'; });
  assert.ok(node, project.slug);
  const api = loadApi(node.parameters.jsCode);
  const spec = getSpec(project.slug);
  const decided = api.decide(project.slug, { body: spec.demo, headers: {}, _channel: 'webhook', _respond: true });
  assert.equal(decided.valid, true, project.slug + ' ' + decided.error);
  assert.deepEqual(decided.result, spec.expected);
  const empty = api.decide(project.slug, { body: {}, headers: {}, _channel: 'webhook', _respond: true });
  assert.equal(empty.alert, 'validation_failed');
  const names = new Set(workflow.nodes.map(function(item) { return item.name; }));
  for (const source of Object.keys(workflow.connections)) {
    assert.ok(names.has(source));
    for (const group of workflow.connections[source].main || []) {
      for (const edge of group || []) assert.ok(names.has(edge.node));
    }
  }
  const mock = workflow.nodes.find(function(item) { return item.name === 'Mock HTTP'; });
  assert.equal(mock.retryOnFail, true);
  assert.equal(mock.onError, 'continueErrorOutput');
  checks += 4;
  console.log('PASS ' + project.slug + ' embedded logic');
}

const errorWorkflow = JSON.parse(fs.readFileSync(path.join(root, '00-error-handler', 'workflow.json'), 'utf8'));
assert.ok(errorWorkflow.nodes.some(function(node) { return node.type === 'n8n-nodes-base.errorTrigger'; }));
console.log('PASS 00-error-handler structure');
console.log(checks + ' integration checks passed; embedded Code nodes, not the n8n runtime');
