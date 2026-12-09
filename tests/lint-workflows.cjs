'use strict';

const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..', 'workflows');
const allowed = {
  'n8n-nodes-base.manualTrigger': new Set([1]),
  'n8n-nodes-base.webhook': new Set([2, 2.1, 2.2]),
  'n8n-nodes-base.code': new Set([2]),
  'n8n-nodes-base.if': new Set([2.2]),
  'n8n-nodes-base.stopAndError': new Set([1]),
  'n8n-nodes-base.respondToWebhook': new Set([1.4]),
  'n8n-nodes-base.noOp': new Set([1]),
  'n8n-nodes-base.httpRequest': new Set([4.2, 4.3, 4.4, 4.5]),
  'n8n-nodes-base.wait': new Set([1.1]),
  'n8n-nodes-base.stickyNote': new Set([1]),
  'n8n-nodes-base.errorTrigger': new Set([1])
};
const triggers = new Set([
  'n8n-nodes-base.manualTrigger',
  'n8n-nodes-base.webhook',
  'n8n-nodes-base.errorTrigger'
]);
const secretPatterns = [
  [/(?<![A-Za-z0-9])sk-(?:proj-)?[A-Za-z0-9_\-]{16,}/g, 'openai-like secret'],
  [/xox[baprs]-[A-Za-z0-9-]{10,}/g, 'slack token'],
  [/ghp_[A-Za-z0-9]{20,}/g, 'github token'],
  [/AIza[0-9A-Za-z\-_]{20,}/g, 'google api key'],
  [/Bearer\s+(?!REDACTED\b)[A-Za-z0-9\-._~+/]{12,}/g, 'bearer token'],
  [/api\.apollo\.io/gi, 'apollo host'],
  [/linkedin\.com/gi, 'linkedin host'],
  [/api\.apify\.com/gi, 'apify host'],
  [/scrapingbee\.com/gi, 'scrapingbee host'],
  [/linkedin-profile-scraper/gi, 'linkedin scraper']
];

function walk(value, visit, trail) {
  if (value && typeof value === 'object') {
    if (Array.isArray(value)) {
      value.forEach(function(item, index) { walk(item, visit, trail.concat(String(index))); });
      return;
    }
    Object.keys(value).forEach(function(key) { walk(value[key], visit, trail.concat(key)); });
    return;
  }
  visit(value, trail);
}

function lintWorkflow(file, workflow, issues) {
  const where = path.relative(path.join(__dirname, '..'), file);
  function bad(message) { issues.push(where + ': ' + message); }
  if (!workflow || typeof workflow !== 'object') { bad('not an object'); return; }
  if (!workflow.name) bad('missing name');
  if (!Array.isArray(workflow.nodes) || workflow.nodes.length === 0) bad('missing nodes');
  if (!workflow.connections) bad('missing connections');
  if (!workflow.settings || workflow.settings.executionOrder !== 'v1') bad('settings.executionOrder must be v1');
  if (workflow.active !== false) bad('active must be false in git');
  const names = new Set();
  const byName = {};
  for (const node of workflow.nodes || []) {
    if (!node.name || names.has(node.name)) bad('duplicate or missing node name ' + node.name);
    names.add(node.name);
    byName[node.name] = node;
    if (!allowed[node.type] || !allowed[node.type].has(node.typeVersion)) bad(node.name + ' has unsupported type ' + node.type + '@' + node.typeVersion);
    if (!Array.isArray(node.position) || node.position.length !== 2) bad(node.name + ' missing position');
    if (!/^[0-9a-f-]{36}$/.test(node.id || '')) bad(node.name + ' missing id');
    if (node.type === 'n8n-nodes-base.code') {
      if (node.parameters.mode !== 'runOnceForAllItems') bad(node.name + ' code mode');
      if (node.parameters.language !== 'javaScript') bad(node.name + ' language');
      if (!node.parameters.jsCode || !String(node.parameters.jsCode).trim()) bad(node.name + ' empty code');
    }
    if (node.type === 'n8n-nodes-base.httpRequest') {
      if (node.retryOnFail !== true || !(node.maxTries >= 2)) bad(node.name + ' must retry at least twice');
      if (!node.waitBetweenTries || node.waitBetweenTries < 50) bad(node.name + ' missing retry backoff');
      if (node.onError !== 'continueErrorOutput') bad(node.name + ' must continue on the error output');
      const url = String(node.parameters.url || '');
      if (!url.startsWith('={{')) bad(node.name + ' URL must be an expression');
      const outs = (workflow.connections[node.name] || {}).main || [];
      if (!outs[1] || !outs[1].length) bad(node.name + ' error output is not connected');
    }
    if (node.type === 'n8n-nodes-base.webhook') {
      if (!node.parameters.path || !node.parameters.httpMethod) bad(node.name + ' webhook path');
      if (node.parameters.authentication && node.parameters.authentication !== 'none' && !(node.credentials && Object.keys(node.credentials).length)) {
        bad(node.name + ' authenticated webhook is missing a named credential');
      }
    }
    if (node.credentials) {
      for (const kind of Object.keys(node.credentials)) {
        const cred = node.credentials[kind];
        if (!cred || !cred.name) bad(node.name + ' credential ' + kind + ' missing name');
        if (cred && (cred.data || cred.password || cred.value || cred.token)) bad(node.name + ' credential contains a secret field');
      }
    }
    const sticky = node.type === 'n8n-nodes-base.stickyNote';
    walk(node.parameters, function(value) {
      if (typeof value !== 'string') return;
      if (!sticky) {
        const urls = value.match(/https?:\/\/[^\s"'`)]+/g) || [];
        for (const url of urls) {
          if (url.indexOf('http://127.0.0.1:8787') === 0 || url.indexOf('http://localhost') === 0) continue;
          bad(node.name + ' hard-coded URL ' + url.slice(0, 80));
        }
      }
      if (value.includes('{{')) {
        const opens = (value.match(/\{\{/g) || []).length;
        const closes = (value.match(/\}\}/g) || []).length;
        if (opens !== closes) bad(node.name + ' unbalanced expression braces');
      }
      const refs = value.match(/\$\(\s*['"]([^'"]+)['"]\s*\)/g) || [];
      refs.forEach(function(ref) {
        const target = ref.replace(/^\$\(\s*['"]/, '').replace(/['"]\s*\)$/, '');
        if (!names.has(target) && !(workflow.nodes || []).some(function(n) { return n.name === target; })) {
          bad(node.name + ' references missing node ' + target);
        }
      });
    }, [node.name]);
  }
  // second pass for refs now that all names are known
  for (const node of workflow.nodes || []) {
    const blob = JSON.stringify(node.parameters || {});
    const refs = blob.match(/\$\(\s*['"]([^'"]+)['"]\s*\)/g) || [];
    refs.forEach(function(ref) {
      const target = ref.replace(/^\$\(\s*['"]/, '').replace(/['"]\s*\)$/, '');
      if (!names.has(target)) bad(node.name + ' references missing node ' + target);
    });
  }
  for (const source of Object.keys(workflow.connections || {})) {
    if (!names.has(source)) bad('connection from unknown node ' + source);
    const mains = workflow.connections[source].main || [];
    mains.forEach(function(group) {
      (group || []).forEach(function(edge) {
        if (!edge || !names.has(edge.node)) bad('connection to unknown node ' + (edge && edge.node));
      });
    });
  }
  const seen = new Set();
  const queue = (workflow.nodes || []).filter(function(node) { return triggers.has(node.type); }).map(function(node) { return node.name; });
  if (!queue.length) bad('no trigger');
  while (queue.length) {
    const name = queue.shift();
    if (seen.has(name)) continue;
    seen.add(name);
    const mains = ((workflow.connections || {})[name] || {}).main || [];
    mains.forEach(function(group) {
      (group || []).forEach(function(edge) { if (edge && edge.node) queue.push(edge.node); });
    });
  }
  for (const node of workflow.nodes || []) {
    if (node.type === 'n8n-nodes-base.stickyNote') continue;
    if (!seen.has(node.name)) bad('unreachable node ' + node.name);
  }
  for (const trigger of (workflow.nodes || []).filter(function(node) { return triggers.has(node.type); })) {
    const outs = ((workflow.connections || {})[trigger.name] || {}).main || [];
    const linked = outs.some(function(group) { return group && group.length; });
    if (!linked) bad('trigger ' + trigger.name + ' has no outgoing connection');
  }
  const text = JSON.stringify(workflow);
  for (const pattern of secretPatterns) {
    pattern[0].lastIndex = 0;
    if (pattern[0].test(text)) bad('secret or forbidden source pattern: ' + pattern[1]);
  }
  const role = workflow.meta && workflow.meta.portfolio && workflow.meta.portfolio.role;
  if (role === 'error-handler') {
    if (!(workflow.nodes || []).some(function(node) { return node.type === 'n8n-nodes-base.errorTrigger'; })) bad('error handler missing Error Trigger');
  } else {
    if (!workflow.meta || !workflow.meta.portfolio || workflow.meta.portfolio.errorWorkflowName !== '00 Portfolio Error Handler') {
      bad('missing errorWorkflowName');
    }
    if (!(workflow.nodes || []).some(function(node) { return /validat/i.test(node.name); })) bad('missing validation node');
    if (!(workflow.nodes || []).some(function(node) { return /error|fail|alert/i.test(node.name); })) bad('missing error or alert node');
  }
}

function main() {
  const issues = [];
  const dirs = fs.readdirSync(root).filter(function(name) { return fs.existsSync(path.join(root, name, 'workflow.json')); }).sort();
  const paths = new Set();
  if (dirs.length < 33) issues.push('expected 33 workflow folders, found ' + dirs.length);
  for (const dir of dirs) {
    const file = path.join(root, dir, 'workflow.json');
    let workflow;
    try { workflow = JSON.parse(fs.readFileSync(file, 'utf8')); }
    catch (error) { issues.push(dir + ': invalid JSON ' + error.message); continue; }
    lintWorkflow(file, workflow, issues);
    for (const node of workflow.nodes || []) {
      if (node.type === 'n8n-nodes-base.webhook') {
        if (paths.has(node.parameters.path)) issues.push('duplicate webhook path ' + node.parameters.path);
        paths.add(node.parameters.path);
      }
    }
  }
  if (issues.length) {
    console.error(issues.length + ' lint issues');
    issues.slice(0, 80).forEach(function(issue) { console.error('FAIL ' + issue); });
    process.exit(1);
  }
  console.log('PASS lint ' + dirs.length + ' workflows, 0 issues');
}

main();
