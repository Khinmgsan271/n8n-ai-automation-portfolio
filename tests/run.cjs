'use strict';

const assert = require('node:assert/strict');
const { projects } = require('../lib/catalog.cjs');
const { getSpec, validateProject, processProject, decide, hmacSha256 } = require('../lib/portfolio.cjs');

let checks = 0;
function check(name, fn) {
  fn();
  checks += 1;
  console.log('PASS ' + name);
}

for (const project of projects) {
  const spec = getSpec(project.slug);
  assert.ok(spec, project.slug);
  check(project.slug + ' fixture', function() {
    const valid = validateProject(project.slug, spec.demo);
    assert.equal(valid.ok, true, valid.error);
    const out = processProject(project.slug, spec.demo);
    assert.deepEqual(out.result, spec.expected);
    assert.equal(typeof out.gate, 'boolean');
    const decided = decide(project.slug, { body: spec.demo, headers: {}, _channel: 'manual', _respond: false });
    assert.equal(decided.valid, true);
    assert.deepEqual(decided.result, spec.expected);
  });
  check(project.slug + ' empty object', function() {
    const out = decide(project.slug, { body: {}, headers: {}, _channel: 'webhook', _respond: true });
    assert.equal(out.valid, false);
    assert.equal(out.alert, 'validation_failed');
    assert.match(out.error, /Missing required field|must be/);
  });
  check(project.slug + ' json array', function() {
    const out = decide(project.slug, { body: [], headers: {}, _channel: 'webhook', _respond: true });
    assert.equal(out.error, 'Expected a JSON object');
  });
  check(project.slug + ' missing first field', function() {
    const body = Object.assign({}, spec.demo);
    delete body[spec.fields[0][0]];
    const out = decide(project.slug, { body: body, headers: {}, _channel: 'manual', _respond: false });
    assert.equal(out.valid, false);
    assert.match(out.error, new RegExp(spec.fields[0][0]));
  });
  check(project.slug + ' forced error flag', function() {
    const out = decide(project.slug, { body: { __forceUnhandled: true }, _channel: 'webhook', _respond: true });
    assert.equal(out.forceUnhandled, true);
  });
  for (const edge of spec.edges || []) {
    check(project.slug + ' edge ' + edge.name, function() {
      const valid = validateProject(project.slug, edge.body);
      if (edge.error) {
        assert.equal(valid.ok, false);
        assert.ok(String(valid.error).indexOf(edge.error) !== -1, valid.error);
        return;
      }
      assert.equal(valid.ok, true, valid.error);
      const out = processProject(project.slug, edge.body);
      assert.deepEqual(out.result, edge.expected);
      if (edge.gate != null) assert.equal(out.gate, edge.gate);
    });
  }
}

check('seo sort does not mutate input', function() {
  const keywords = [{ term: 'n8n', volume: 1000, difficulty: 20 }, { term: 'AI', volume: 2000, difficulty: 80 }];
  const before = JSON.stringify(keywords);
  processProject('21-seo-research-agent', { keywords: keywords });
  assert.equal(JSON.stringify(keywords), before);
});

check('hmac rejects a forged signature and accepts a fresh one', function() {
  const now = Date.now();
  const slug = '27-mcp-tool-policy-gateway';
  const bad = processProject(slug, { tool: 'search_jobs', args: { query: 'n8n' }, signature: '00', signedAt: now });
  assert.equal(bad.result.allowed, false);
  const goodSig = hmacSha256('demo-secret', String(now) + '.search_jobs');
  const good = processProject(slug, { tool: 'search_jobs', args: { query: 'n8n' }, signature: goodSig, signedAt: now });
  assert.equal(good.result.allowed, true);
  const stale = processProject(slug, { tool: 'search_jobs', args: { query: 'n8n' }, signature: goodSig, signedAt: now - 600000 });
  assert.equal(stale.result.allowed, false);
});

console.log(checks + ' offline checks passed');
