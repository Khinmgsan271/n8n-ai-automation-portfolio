'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { projects } = require('../lib/catalog.cjs');
const { getSpec } = require('../lib/portfolio.cjs');

const root = path.join(__dirname, '..');
const SITE = 'https://khinmgsan271.github.io/n8n-ai-automation-portfolio';

const css = `
:root {
  --paper: #f3ecdf;
  --paper-2: #fffaf3;
  --ink: #1c1712;
  --muted: #5e564c;
  --line: #e2d5c3;
  --teal: #0f5f56;
  --teal-2: #18786c;
  --copper: #a24b2d;
  --shadow: 0 18px 40px rgba(48, 32, 14, 0.08);
}
* { box-sizing: border-box; }
html { scroll-behavior: smooth; }
body {
  margin: 0;
  color: var(--ink);
  background:
    radial-gradient(1200px 500px at 90% -10%, rgba(162, 75, 45, 0.12), transparent 50%),
    radial-gradient(900px 400px at -10% 0%, rgba(15, 95, 86, 0.12), transparent 45%),
    var(--paper);
  font-family: "Avenir Next", "Segoe UI", sans-serif;
  line-height: 1.55;
}
a { color: var(--teal); }
a:hover { color: var(--copper); }
img { max-width: 100%; }
.wrap { width: min(1120px, calc(100% - 32px)); margin: 0 auto; }
header.site {
  display: flex; justify-content: space-between; align-items: center;
  padding: 22px 0 8px;
}
.brand { font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; font-size: 13px; color: var(--ink); text-decoration: none; }
nav a { margin-left: 18px; text-decoration: none; color: var(--muted); font-size: 15px; }
.hero { padding: 28px 0 10px; }
.kicker { color: var(--copper); font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; font-size: 12px; margin: 0 0 10px; }
h1, h2, h3 { font-family: Georgia, "Iowan Old Style", serif; font-weight: 600; letter-spacing: -0.03em; line-height: 1.05; }
h1 { font-size: clamp(42px, 7vw, 78px); margin: 0 0 16px; }
.lede { font-size: 20px; max-width: 740px; color: var(--muted); }
.row { display: flex; flex-wrap: wrap; gap: 10px; margin: 22px 0; }
.chip, button.chip {
  border: 1px solid var(--line); background: var(--paper-2); color: var(--ink);
  border-radius: 999px; padding: 8px 14px; font: inherit; cursor: pointer;
}
button.chip[aria-pressed="true"], .chip.on { background: var(--teal); color: white; border-color: var(--teal); }
input[type="search"] {
  flex: 1; min-width: 220px; border: 1px solid var(--line); background: var(--paper-2);
  border-radius: 12px; padding: 12px 14px; font: inherit;
}
.skills, .grid { display: grid; gap: 14px; }
.skills { grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); margin: 10px 0 34px; }
.skills article, .card, .panel {
  background: var(--paper-2); border: 1px solid var(--line); border-radius: 18px; padding: 18px 18px 16px;
  box-shadow: var(--shadow);
}
.skills h2 { font-size: 22px; margin: 0 0 6px; }
.skills p, .card p { margin: 0; color: var(--muted); }
.grid { grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); margin-bottom: 48px; }
.card { display: flex; flex-direction: column; gap: 8px; text-decoration: none; color: inherit; min-height: 210px; }
.card:hover { border-color: var(--teal); }
.num { color: var(--copper); font-variant-numeric: tabular-nums; font-size: 13px; letter-spacing: 0.08em; }
.card h2 { font-size: 28px; margin: 0; }
.meta { margin-top: auto; color: var(--teal); font-size: 14px; }
.panel { margin: 12px 0 28px; }
.panel h2 { margin-top: 0; }
svg.flow { width: 100%; height: auto; background: #f7f1e7; border-radius: 12px; }
pre, code { font-family: "SFMono-Regular", ui-monospace, monospace; }
pre { overflow: auto; background: #231e19; color: #f6efe4; padding: 14px; border-radius: 12px; }
footer { border-top: 1px solid var(--line); padding: 28px 0 48px; color: var(--muted); }
footer a { color: var(--teal); }
.hidden { display: none; }
@media (max-width: 720px) {
  nav { display: none; }
  h1 { font-size: 40px; }
}
`;

const js = `
const buttons = document.querySelectorAll('[data-filter]');
const cards = document.querySelectorAll('[data-card]');
const search = document.querySelector('#q');
let filter = 'all';
function apply() {
  const q = (search && search.value || '').trim().toLowerCase();
  cards.forEach(function(card) {
    const okFilter = filter === 'all' || card.dataset.category === filter;
    const okText = !q || card.textContent.toLowerCase().includes(q);
    card.classList.toggle('hidden', !(okFilter && okText));
  });
}
buttons.forEach(function(button) {
  button.addEventListener('click', function() {
    filter = button.dataset.filter;
    buttons.forEach(function(item) { item.setAttribute('aria-pressed', item === button ? 'true' : 'false'); });
    apply();
  });
});
if (search) search.addEventListener('input', apply);
`;

function write(rel, contents) {
  const full = path.join(root, rel);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, contents);
}

function esc(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function layout(opts) {
  return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>' + esc(opts.title) + '</title>\n<meta name="description" content="' + esc(opts.description) + '">\n<link rel="canonical" href="' + esc(opts.canonical) + '">\n<meta property="og:title" content="' + esc(opts.title) + '">\n<meta property="og:description" content="' + esc(opts.description) + '">\n<meta property="og:url" content="' + esc(opts.canonical) + '">\n<meta property="og:type" content="website">\n<meta name="twitter:card" content="summary">\n<link rel="icon" href="' + opts.asset + 'favicon.svg">\n<link rel="stylesheet" href="' + opts.asset + 'site.css">\n</head>\n<body>\n<div class="wrap">\n<header class="site"><a class="brand" href="' + opts.home + '">Khin Mg San</a><nav><a href="' + opts.home + '#work">Work</a><a href="' + opts.home + '#skills">Skills</a><a href="' + opts.credits + '">Credits</a></nav></header>\n' + opts.body + '\n<footer><p>Portfolio demos by Khin Mg San. Not client work. Adapted templates are credited in <a href="' + opts.credits + '">CREDITS</a>. <a href="' + opts.attribution + '">Attribution note</a>.</p></footer>\n</div>\n' + (opts.script || '') + '\n</body>\n</html>\n';
}

function flowSvg(project) {
  const labels = {
    agent: ['Hold', 'Continue'],
    policy: ['Deny', 'Allow'],
    quality: ['Quarantine', 'Accept'],
    approval: ['Queue', 'Ready'],
    monitor: ['Alert', 'Healthy']
  }[project.shape];
  const boxes = [
    ['Webhook', 20],
    ['Validate', 150],
    [labels[0] + ' / ' + labels[1], 300],
    ['Mock or live HTTP', 470],
    ['Respond', 660]
  ];
  const rects = boxes.map(function(box, index) {
    return '<rect x="' + box[1] + '" y="36" width="120" height="52" rx="10" fill="#fffaf3" stroke="#0f5f56"/>' +
      '<text x="' + (box[1] + 60) + '" y="66" text-anchor="middle" font-size="12" fill="#1c1712">' + esc(box[0]) + '</text>' +
      (index < boxes.length - 1 ? '<path d="M' + (box[1] + 120) + ' 62 H' + (boxes[index + 1][1] - 8) + '" stroke="#a24b2d" marker-end="url(#arrow)"/>' : '');
  }).join('');
  return '<svg class="flow" viewBox="0 0 800 120" role="img" aria-label="Architecture of ' + esc(project.title) + '">' +
    '<defs><marker id="arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6" fill="#a24b2d"/></marker></defs>' +
    '<text x="20" y="22" font-size="13" fill="#5e564c">Shared hardening plus the ' + esc(project.shape) + ' gate for this project</text>' +
    rects + '</svg>';
}

function nodeSvg(workflow) {
  const nodes = workflow.nodes.filter(function(node) { return node.type !== 'n8n-nodes-base.stickyNote'; });
  const width = 920;
  const colW = 150;
  const rowH = 54;
  const perRow = 6;
  const height = 46 + Math.ceil(nodes.length / perRow) * rowH;
  const body = nodes.map(function(node, index) {
    const col = index % perRow;
    const row = Math.floor(index / perRow);
    const x = 16 + col * colW;
    const y = 28 + row * rowH;
    return '<rect x="' + x + '" y="' + y + '" width="140" height="40" rx="8" fill="#fffaf3" stroke="#c8b8a4"/>' +
      '<text x="' + (x + 70) + '" y="' + (y + 24) + '" text-anchor="middle" font-size="10" fill="#1c1712">' + esc(node.name.slice(0, 22)) + '</text>';
  }).join('');
  return '<svg class="flow" viewBox="0 0 ' + width + ' ' + height + '" role="img" aria-label="Nodes in the n8n workflow">' + body + '</svg>';
}

function indexPage() {
  const categories = Array.from(new Set(projects.map(function(project) { return project.category; })));
  const chips = '<button class="chip" data-filter="all" aria-pressed="true">All</button>' + categories.map(function(category) {
    return '<button class="chip" data-filter="' + esc(category) + '" aria-pressed="false">' + esc(category) + '</button>';
  }).join('');
  const cards = projects.map(function(project) {
    return '<a class="card" data-card data-category="' + esc(project.category) + '" href="projects/' + project.slug + '.html"><span class="num">' + project.num + ' / ' + esc(project.category).toUpperCase() + '</span><h2>' + esc(project.title) + '</h2><p>' + esc(project.problem) + '</p><span class="meta">Case study and workflow</span></a>';
  }).join('');
  const body = [
    '<main>',
    '<section class="hero"><p class="kicker">n8n AI automation engineer</p><h1>Workflows with a gate, a retry, and a paper trail.</h1><p class="lede">Khin Mg San’s public portfolio: 32 n8n demos for support, finance, commerce, voice, and ops. They are exercises and adapted templates he tested, not a client list.</p></section>',
    '<section id="skills"><h2>Skills on show</h2><div class="skills">',
    '<article><h2>Workflow design</h2><p>Webhooks, validation, human gates, retries, and one shared error handler.</p></article>',
    '<article><h2>Domain rules</h2><p>Scoring, citations, HMAC, invoices, shipments, and approval thresholds you can recompute.</p></article>',
    '<article><h2>Credential hygiene</h2><p>Names only in JSON. Tokens stay in n8n credentials and <code>.env</code>.</p></article>',
    '<article><h2>Honest tests</h2><p>Offline checks in CI. n8n execution results live in the repo’s RESULTS file, including what did not run live.</p></article>',
    '</div></section>',
    '<section id="work"><h2>Projects</h2><div class="row">' + chips + '<input id="q" type="search" placeholder="Search projects" aria-label="Search projects"></div><div class="grid">' + cards + '</div></section>',
    '</main>'
  ].join('\n');
  return layout({
    title: 'Khin Mg San — n8n AI Automation Engineer',
    description: 'Portfolio of 32 n8n automation workflows by Khin Mg San: agents, RAG, voice, finance, and ops. Demos with tests, not invented client results.',
    canonical: SITE + '/',
    asset: 'assets/',
    home: 'index.html',
    credits: 'CREDITS.md',
    attribution: 'docs/ATTRIBUTION.md',
    body: body,
    script: '<script src="assets/site.js"></script>'
  });
}

function projectPage(project) {
  const spec = getSpec(project.slug);
  const workflow = JSON.parse(fs.readFileSync(path.join(root, 'workflows', project.slug, 'workflow.json'), 'utf8'));
  const credit = project.author
    ? esc(project.author) + (project.authorUrl ? ' · <a href="' + esc(project.authorUrl) + '">source page</a>' : '')
    : esc(project.authorNote);
  const body = [
    '<main>',
    '<p class="kicker">' + project.num + ' · ' + esc(project.category) + '</p>',
    '<h1>' + esc(project.title) + '</h1>',
    '<p class="lede">' + esc(project.problem) + '</p>',
    '<section class="panel"><h2>Solution</h2><p>' + esc(project.approach) + '</p></section>',
    '<section class="panel"><h2>Architecture</h2>' + flowSvg(project) + '<h3>Nodes in the imported workflow</h3>' + nodeSvg(workflow) + '</section>',
    '<section class="panel"><h2>Fixture result</h2><p>This is the deterministic demo output, not a client metric.</p><pre>' + esc(JSON.stringify(spec.expected, null, 2)) + '</pre></section>',
    '<section class="panel"><h2>What changed</h2><p>' + esc(project.changes) + '</p><p><strong>Example impact.</strong> ' + esc(project.impact) + '</p></section>',
    '<section class="panel"><h2>Deploy notes</h2><p>' + esc(project.deploy) + '</p><p>Free-tier services named for a later live branch: ' + esc(project.services.join(', ')) + '. The demo path calls a local mock.</p></section>',
    '<section class="panel"><h2>Links</h2><p><a href="../workflows/' + project.slug + '/workflow.json">workflow.json</a> · <a href="../workflows/' + project.slug + '/README.md">README</a> · <a href="../case-studies/' + project.slug + '.html">Case study</a> · <a href="../docs/case-studies/' + project.slug + '.md">Markdown</a></p><p>Credit: ' + credit + '</p></section>',
    '</main>'
  ].join('\n');
  return layout({
    title: project.title + ' — Khin Mg San',
    description: project.problem,
    canonical: SITE + '/projects/' + project.slug + '.html',
    asset: '../assets/',
    home: '../index.html',
    credits: '../CREDITS.md',
    attribution: '../docs/ATTRIBUTION.md',
    body: body
  });
}

function mdToHtml(markdown) {
  const lines = markdown.split('\n');
  let html = '';
  let inCode = false;
  let list = false;
  function closeList() { if (list) { html += '</ul>'; list = false; } }
  for (const line of lines) {
    if (line.startsWith('```')) {
      closeList();
      if (inCode) { html += '</pre>'; inCode = false; }
      else { html += '<pre>'; inCode = true; }
      continue;
    }
    if (inCode) { html += esc(line) + '\n'; continue; }
    if (line.startsWith('- ')) {
      if (!list) { html += '<ul>'; list = true; }
      html += '<li>' + inline(line.slice(2)) + '</li>';
      continue;
    }
    closeList();
    if (!line.trim()) continue;
    if (line.startsWith('# ')) html += '<h1>' + inline(line.slice(2)) + '</h1>';
    else if (line.startsWith('## ')) html += '<h2>' + inline(line.slice(3)) + '</h2>';
    else if (line.startsWith('### ')) html += '<h3>' + inline(line.slice(4)) + '</h3>';
    else html += '<p>' + inline(line) + '</p>';
  }
  closeList();
  if (inCode) html += '</pre>';
  return html;
}

function inline(text) {
  return esc(text)
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/`([^`]+)`/g, '<code>$1</code>');
}

function casePage(project) {
  const markdown = fs.readFileSync(path.join(root, 'docs', 'case-studies', project.slug + '.md'), 'utf8');
  const body = '<main class="panel">' + mdToHtml(markdown) + '<p><a href="../projects/' + project.slug + '.html">Back to the project</a></p></main>';
  return layout({
    title: project.title + ' case study — Khin Mg San',
    description: project.problem,
    canonical: SITE + '/case-studies/' + project.slug + '.html',
    asset: '../assets/',
    home: '../index.html',
    credits: '../CREDITS.md',
    attribution: '../docs/ATTRIBUTION.md',
    body: body
  });
}

function main() {
  write('assets/site.css', css.trim() + '\n');
  write('assets/site.js', js.trim() + '\n');
  write('assets/favicon.svg', '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="6" fill="#0f5f56"/><path d="M8 22 V10 h4 l4 7 4-7 h4 v12 h-3 v-7 l-3.5 6 h-3 L11 15 v7z" fill="#f3ecdf"/></svg>\n');
  write('index.html', indexPage());
  for (const project of projects) {
    write('projects/' + project.slug + '.html', projectPage(project));
    write('case-studies/' + project.slug + '.html', casePage(project));
  }
  console.log('site built for ' + projects.length + ' projects');
}

main();
