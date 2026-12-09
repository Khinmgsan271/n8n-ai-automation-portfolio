'use strict';

// Portable domain logic for Khin Mg San's n8n portfolio.
// The block between the markers is copied into every workflow's Code node.
// Do not use Node-only APIs inside the marker block.

// PORTFOLIO_BUNDLE_START
function sha256Bytes(bytes) {
  function rotr(n, x) { return (x >>> n) | (x << (32 - n)); }
  const K = [0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
  const data = bytes.slice();
  const bitLen = data.length * 8;
  data.push(0x80);
  while ((data.length % 64) !== 56) data.push(0);
  const hi = Math.floor(bitLen / 0x100000000);
  const lo = bitLen >>> 0;
  for (let i = 3; i >= 0; i--) data.push((hi >>> (i * 8)) & 0xff);
  for (let i = 3; i >= 0; i--) data.push((lo >>> (i * 8)) & 0xff);
  let h0=0x6a09e667,h1=0xbb67ae85,h2=0x3c6ef372,h3=0xa54ff53a,h4=0x510e527f,h5=0x9b05688c,h6=0x1f83d9ab,h7=0x5be0cd19;
  const w = new Array(64);
  for (let i = 0; i < data.length; i += 64) {
    for (let t = 0; t < 16; t++) w[t] = ((data[i+t*4]<<24)|(data[i+t*4+1]<<16)|(data[i+t*4+2]<<8)|data[i+t*4+3]) >>> 0;
    for (let t = 16; t < 64; t++) {
      const s0 = (rotr(7,w[t-15]) ^ rotr(18,w[t-15]) ^ (w[t-15]>>>3)) >>> 0;
      const s1 = (rotr(17,w[t-2]) ^ rotr(19,w[t-2]) ^ (w[t-2]>>>10)) >>> 0;
      w[t] = (w[t-16] + s0 + w[t-7] + s1) >>> 0;
    }
    let a=h0,b=h1,c=h2,d=h3,e=h4,f=h5,g=h6,h=h7;
    for (let t = 0; t < 64; t++) {
      const S1 = (rotr(6,e) ^ rotr(11,e) ^ rotr(25,e)) >>> 0;
      const ch = ((e & f) ^ (~e & g)) >>> 0;
      const temp1 = (h + S1 + ch + K[t] + w[t]) >>> 0;
      const S0 = (rotr(2,a) ^ rotr(13,a) ^ rotr(22,a)) >>> 0;
      const maj = ((a & b) ^ (a & c) ^ (b & c)) >>> 0;
      const temp2 = (S0 + maj) >>> 0;
      h=g; g=f; f=e; e=(d+temp1)>>>0; d=c; c=b; b=a; a=(temp1+temp2)>>>0;
    }
    h0=(h0+a)>>>0; h1=(h1+b)>>>0; h2=(h2+c)>>>0; h3=(h3+d)>>>0; h4=(h4+e)>>>0; h5=(h5+f)>>>0; h6=(h6+g)>>>0; h7=(h7+h)>>>0;
  }
  const out=[];
  for (const x of [h0,h1,h2,h3,h4,h5,h6,h7]) for (let i=3;i>=0;i--) out.push((x>>>(i*8))&0xff);
  return out;
}
function hex(bytes){return bytes.map(function(b){return b.toString(16).padStart(2,'0');}).join('');}
function enc(s){const a=[]; const str=String(s); for (let i=0;i<str.length;i++) a.push(str.charCodeAt(i)&0xff); return a;}
function hmacSha256(key, message) {
  let k = enc(key);
  if (k.length > 64) k = sha256Bytes(k);
  while (k.length < 64) k.push(0);
  const ip = k.map(function(b){return b ^ 0x36;});
  const op = k.map(function(b){return b ^ 0x5c;});
  const inner = sha256Bytes(ip.concat(enc(message)));
  return hex(sha256Bytes(op.concat(inner)));
}
function readEnv(name, fallback) {
  try {
    if (typeof $env !== 'undefined' && $env && $env[name] != null && String($env[name]) !== '') return String($env[name]);
  } catch (e) {}
  return fallback;
}
function runIdFor(slug, data) {
  const s = slug + '|' + JSON.stringify(data);
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return 'run_' + (h >>> 0).toString(16);
}
function redactPii(text) {
  return String(text == null ? '' : text)
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, '[email]')
    .replace(/\+?\d[\d\s().-]{7,}\d/g, '[phone]');
}
function num(v) { return typeof v === 'number' && Number.isFinite(v); }
function str(v) { return typeof v === 'string'; }
function arr(v) { return Array.isArray(v); }
function fail(field, message) { return { ok:false, error: message || ('Missing required field: ' + field), alert:'validation_failed', httpStatus:400 }; }
function checkFields(data, fields) {
  for (let i = 0; i < fields.length; i++) {
    const field = fields[i][0];
    const type = fields[i][1];
    const value = data[field];
    if (value == null || value === '') return fail(field);
    if (type === 'string' && !str(value)) return fail(field, field + ' must be a string');
    if (type === 'number' && !num(value)) return fail(field, field + ' must be a finite number');
    if (type === 'boolean' && typeof value !== 'boolean') return fail(field, field + ' must be a boolean');
    if (type === 'array' && !arr(value)) return fail(field, field + ' must be an array');
    if (type === 'object' && (typeof value !== 'object' || arr(value))) return fail(field, field + ' must be an object');
  }
  return null;
}
function rate(batch) {
  return { batchSize: batch || 10, waitMsRecommended: 1000, applied: false, note: 'The live branch waits 1s before the provider call. The demo path does not sleep.' };
}
function getSpec(slug) {
  const menu = [
    { sku:'pz-m', name:'margherita', price:12, allergens:['gluten'] },
    { sku:'cake', name:'nut cake', price:6, allergens:['nuts'] }
  ];
  const specs = {
    '01-multi-agent-operations-hub': {
      fields:[['request','string'],['budget','number']],
      demo:{ request:'research suppliers', budget:100 },
      expected:{ route:'research', approval:true },
      compute: function(d) {
        const route = /research/i.test(d.request) ? 'research' : 'planning';
        const approval = d.budget > 50;
        const research = { agent:'research', selected: route === 'research', brief: d.request };
        const writer = { agent:'writer', draft: route + ' brief: ' + d.request };
        const qa = { agent:'qa', pass: d.request.trim().length > 0, issues:[] };
        const needsHuman = !approval || !qa.pass;
        return { result:{ route:route, approval:approval }, advanced:{ research:research, writer:writer, qa:qa, needsHuman:needsHuman, costLog:{ estimatedUsd:0, tier:'demo-no-llm', inputChars:d.request.length }, memory:'postgres-ready' }, gate: needsHuman };
      }
    },
    '02-support-rag-citations': {
      fields:[['question','string'],['docs','array']],
      demo:{ question:'refund', docs:[{ text:'refund within 30 days' },{ text:'shipping takes 5 days' }] },
      expected:{ matches:[{ text:'refund within 30 days' }] },
      check: function(d) {
        for (let i=0;i<d.docs.length;i++) if (!d.docs[i] || !str(d.docs[i].text)) return 'docs[' + i + '].text must be a string';
        return null;
      },
      edges:[{ name:'no citation fallback', body:{ question:'warranty', docs:[{ text:'refund within 30 days' }] }, expected:{ matches:[] }, gate:true }],
      compute: function(d) {
        const q = d.question.toLowerCase();
        const matches = d.docs.filter(function(x){ return String(x.text).toLowerCase().indexOf(q) !== -1; });
        const confidence = matches.length ? Math.min(1, 0.55 + matches.length * 0.15) : 0;
        const citations = matches.map(function(m, i){ return { source: m.source || ('doc-' + (i+1)), quote: m.text }; });
        const fallbackHuman = confidence < 0.4;
        return { result:{ matches:matches }, advanced:{ citations:citations, confidence:confidence, fallbackHuman:fallbackHuman, unanswered: fallbackHuman ? d.question : null }, gate: fallbackHuman };
      }
    },
    '03-outbound-voice-agent': {
      fields:[['transcript','string'],['phone','string']],
      demo:{ transcript:'book appointment', phone:'123' },
      expected:{ intent:'booking', callback:'123' },
      compute: function(d) {
        const intent = /book/i.test(d.transcript) ? 'booking' : 'support';
        const consent = d.consent === true;
        const dnc = d.dnc === true;
        const hour = d.localHour == null ? null : Number(d.localHour);
        const inWindow = hour != null && hour >= 9 && hour < 20;
        const callAllowed = consent && !dnc && inWindow;
        return { result:{ intent:intent, callback:d.phone }, advanced:{ consent:consent, dnc:dnc, inWindow:inWindow, callAllowed:callAllowed, callPlaced:false, reason: callAllowed ? 'ready_for_provider' : 'blocked_until_consent_dnc_and_call_window_pass', handoff: intent === 'support' }, gate: !callAllowed };
      }
    },
    '04-lead-gen-enrichment': {
      fields:[['budget','number'],['employees','number'],['email','string']],
      demo:{ budget:5000, employees:20, email:'a@example.com' },
      expected:{ score:100 },
      edges:[{ name:'invalid mailbox still scores', body:{ budget:5000, employees:20, email:'not-an-email' }, expected:{ score:80 } }],
      compute: function(d) {
        const email = String(d.email).trim().toLowerCase();
        const emailValid = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email);
        const score = (d.budget >= 1000 ? 50 : 0) + (d.employees >= 10 ? 30 : 0) + (email.indexOf('@') !== -1 ? 20 : 0);
        const domain = email.indexOf('@') === -1 ? '' : email.split('@')[1];
        return { result:{ score:score }, advanced:{ emailValid:emailValid, domain:domain, dedupeKey: domain + '|' + email, enrichment:{ source:'synthetic-demo', compliant:true, note:'No Apollo or LinkedIn scraping. Connect a licensed enrichment API on the live branch.' }, deadLetter: !emailValid, rate: rate(25) }, gate: !emailValid || score < 70 };
      }
    },
    '05-recruiting-screener': {
      fields:[['required','array'],['skills','array']],
      demo:{ required:['n8n','api'], skills:['n8n','python'] },
      expected:{ matched:['n8n'], humanReview:true },
      check: function(d) {
        if (!d.required.every(function(s){ return str(s); })) return 'required must be an array of strings';
        if (!d.skills.every(function(s){ return str(s); })) return 'skills must be an array of strings';
        return null;
      },
      compute: function(d) {
        const matched = d.required.filter(function(s){ return d.skills.indexOf(s) !== -1; });
        const cv = d.cvText ? redactPii(d.cvText) : '';
        const biasHits = [];
        const raw = String(d.cvText || '') + ' ' + d.skills.join(' ');
        if (/\b(age|gender|religion|pregnant|nationality)\b/i.test(raw)) biasHits.push('protected_attribute_language');
        return { result:{ matched:matched, humanReview:true }, advanced:{ rubric:{ matched:matched.length, required:d.required.length }, piiRedacted: cv, biasFlags: biasHits, autoReject:false, interviewLink:null }, gate:true };
      }
    },
    '06-ecommerce-order-routing': {
      fields:[['sku','string'],['quantity','number'],['suppliers','array']],
      demo:{ sku:'A', quantity:2, suppliers:[{ id:'S1', stock:3, cost:8 },{ id:'S2', stock:5, cost:7 }] },
      expected:{ supplier:'S2', approval:true },
      check: function(d) {
        if (d.quantity <= 0) return 'quantity must be greater than 0';
        for (let i=0;i<d.suppliers.length;i++) {
          const s = d.suppliers[i];
          if (!s || !str(s.id) || !num(s.stock) || !num(s.cost)) return 'suppliers[' + i + '] needs id, stock and cost';
        }
        return null;
      },
      edges:[{ name:'no supplier in stock', body:{ sku:'A', quantity:9, suppliers:[{ id:'S1', stock:3, cost:8 }] }, expected:{ supplier:null, approval:false }, gate:true }],
      compute: function(d) {
        const ranked = d.suppliers.filter(function(s){ return s.stock >= d.quantity; }).slice().sort(function(a,b){ return a.cost - b.cost; });
        const supplier = ranked[0] ? ranked[0].id : null;
        const approval = supplier != null;
        return { result:{ supplier:supplier, approval:approval }, advanced:{ backorder: !approval, idempotencyKey: d.sku + ':' + d.quantity + ':' + (d.orderId || 'demo'), signatureRequired:true, rate: rate(20) }, gate: !approval };
      }
    },
    '07-inventory-etl-sync': {
      fields:[['stock','number'],['reserved','number'],['threshold','number']],
      demo:{ stock:8, reserved:3, threshold:6 },
      expected:{ available:5, reorder:true },
      check: function(d) { if (d.reserved < 0 || d.stock < 0) return 'stock and reserved must be zero or positive'; return null; },
      edges:[{ name:'bad row quarantined by type', body:{ stock:'8', reserved:3, threshold:6 }, error:'stock must be a finite number' }],
      compute: function(d) {
        const available = d.stock - d.reserved;
        const reorder = available < d.threshold;
        const quarantine = available < 0;
        return { result:{ available:available, reorder:reorder }, advanced:{ quarantine:quarantine, cursor: d.cursor || null, upsert: !quarantine, reconciliation:{ sourceCount:1, accepted: quarantine ? 0 : 1 } }, gate: quarantine || reorder };
      }
    },
    '08-email-triage-approval': {
      fields:[['subject','string'],['sender','string']],
      demo:{ subject:'Urgent invoice', sender:'vendor@example.com' },
      expected:{ category:'finance', priority:'high' },
      compute: function(d) {
        const category = /invoice/i.test(d.subject) ? 'finance' : 'general';
        const priority = /urgent/i.test(d.subject) ? 'high' : 'normal';
        const external = String(d.sender).indexOf('@') !== -1;
        return { result:{ category:category, priority:priority }, advanced:{ draftOnly:true, autoSend:false, slaHours: priority === 'high' ? 1 : 24, approval:'required', blockedNewExternalDomain: external }, gate: priority === 'high' };
      }
    },
    '09-invoice-ocr-approval': {
      fields:[['subtotal','number'],['tax','number'],['total','number']],
      demo:{ subtotal:100, tax:7, total:107 },
      expected:{ valid:true },
      edges:[{ name:'tax mismatch', body:{ subtotal:100, tax:7, total:120 }, expected:{ valid:false }, gate:true }],
      compute: function(d) {
        const valid = Math.abs(d.subtotal + d.tax - d.total) < 0.01;
        const needsApproval = !valid || d.total >= 1000;
        const duplicate = d.duplicateOf ? true : false;
        return { result:{ valid:valid }, advanced:{ needsApproval:needsApproval, duplicate:duplicate, poMatch: d.poNumber ? true : null, vendorAllowed: d.vendor ? true : null, exceptionQueue: !valid || duplicate }, gate: needsApproval || duplicate };
      }
    },
    '10-financial-reporting': {
      fields:[['revenue','array'],['expenses','array']],
      demo:{ revenue:[100,200], expenses:[80,50] },
      expected:{ revenue:300, expenses:130, profit:170 },
      check: function(d) {
        const all = d.revenue.concat(d.expenses);
        for (let i=0;i<all.length;i++) if (!num(all[i])) return 'revenue and expenses must contain only finite numbers';
        return null;
      },
      compute: function(d) {
        const sum = function(a){ return a.reduce(function(x,y){ return x + y; }, 0); };
        const revenue = sum(d.revenue), expenses = sum(d.expenses), profit = revenue - expenses;
        const commentary = 'Revenue ' + revenue + ', expenses ' + expenses + ', profit ' + profit + '.';
        const figures = commentary.match(/-?\d+(?:\.\d+)?/g).map(Number);
        const grounded = figures.every(function(n){ return n === revenue || n === expenses || n === profit; });
        return { result:{ revenue:revenue, expenses:expenses, profit:profit }, advanced:{ commentary:commentary, grounded:grounded, sendBlockedUntilApproval:true }, gate: profit < 0 || !grounded };
      }
    },
    '11-market-research-agent': {
      fields:[['sources','array']],
      demo:{ sources:[{ name:'A', relevance:8, credibility:9 },{ name:'B', relevance:9, credibility:3 }] },
      expected:{ ranked:['A','B'] },
      check: function(d) {
        for (let i=0;i<d.sources.length;i++) {
          const s = d.sources[i];
          if (!s || !str(s.name) || !num(s.relevance) || !num(s.credibility)) return 'sources[' + i + '] needs name, relevance and credibility';
        }
        return null;
      },
      compute: function(d) {
        const ranked = d.sources.map(function(s){ return { name:s.name, score: s.relevance * 0.4 + s.credibility * 0.6 }; }).sort(function(a,b){ return b.score - a.score; });
        return { result:{ ranked: ranked.map(function(s){ return s.name; }) }, advanced:{ scores: ranked, citations: ranked.map(function(s){ return s.name; }), cache:'postgres-ready', fallbackModel:'groq-or-openrouter-free' }, gate:false };
      }
    },
    '12-social-content-pipeline': {
      fields:[['topic','string'],['channels','array']],
      demo:{ topic:'automation', channels:['LinkedIn','Instagram'] },
      expected:{ drafts:[{ channel:'LinkedIn', brief:'automation', approved:false },{ channel:'Instagram', brief:'automation', approved:false }] },
      check: function(d) { if (!d.channels.every(str)) return 'channels must be an array of strings'; return null; },
      compute: function(d) {
        const banned = /(guaranteed returns|act now or else)/i.test(d.topic);
        const drafts = d.channels.map(function(channel){ return { channel:channel, brief:d.topic, approved:false }; });
        return { result:{ drafts:drafts }, advanced:{ brandBlocked: banned, publish:false, queue:'postgres', trends:'synthetic-only' }, gate: true };
      }
    },
    '13-video-production-planner': {
      fields:[['duration','number'],['scenes','number']],
      demo:{ duration:30, scenes:3 },
      expected:{ shots:[{ scene:1, start:0, end:10 },{ scene:2, start:10, end:20 },{ scene:3, start:20, end:30 }] },
      check: function(d) {
        if (!Number.isInteger(d.scenes) || d.scenes <= 0 || d.scenes > 200) return 'scenes must be a positive integer up to 200';
        if (d.duration <= 0) return 'duration must be greater than 0';
        return null;
      },
      compute: function(d) {
        const shots = [];
        for (let i=0;i<d.scenes;i++) shots.push({ scene:i+1, start:i*d.duration/d.scenes, end:(i+1)*d.duration/d.scenes });
        return { result:{ shots:shots }, advanced:{ approvalRequired:true, storyboard: shots.map(function(s){ return 'Scene ' + s.scene; }), inHouse:true }, gate:true };
      }
    },
    '14-crm-enrichment-sync': {
      fields:[['deals','array']],
      demo:{ deals:[{ value:1000, probability:0.5 },{ value:2000, probability:0.25 }] },
      expected:{ weightedPipeline:1000 },
      check: function(d) {
        for (let i=0;i<d.deals.length;i++) {
          const x = d.deals[i];
          if (!x || !num(x.value) || !num(x.probability)) return 'deals[' + i + '] needs numeric value and probability';
        }
        return null;
      },
      compute: function(d) {
        const weightedPipeline = d.deals.reduce(function(s,x){ return s + x.value * x.probability; }, 0);
        const key = d.deals.map(function(x){ return x.value + '@' + x.probability; }).join('|');
        return { result:{ weightedPipeline:weightedPipeline }, advanced:{ idempotencyKey:key, confidence: d.enrich === false ? 0 : 0.8, provider:'hubspot-or-pipedrive-via-live-branch', writeBlockedUntilApproval:true }, gate:false };
      }
    },
    '15-appointment-booking-agent': {
      fields:[['requested','string'],['busy','array'],['slots','array']],
      demo:{ requested:'10:00', busy:['10:00'], slots:['10:00','11:00'] },
      expected:{ available:false, alternatives:['11:00'] },
      compute: function(d) {
        const text = String(d.message || '');
        const optOut = /\bstop\b/i.test(text);
        const available = !optOut && d.busy.indexOf(d.requested) === -1;
        const alternatives = d.slots.filter(function(x){ return d.busy.indexOf(x) === -1; });
        return { result:{ available:available, alternatives:alternatives }, advanced:{ optOut:optOut, timezone:d.timezone || 'UTC', reminderCadenceHours:[24,2], smsSent:false }, gate: !available || optOut };
      }
    },
    '16-document-qa-assistant': {
      fields:[['text','string']],
      demo:{ text:'Invoice: INV-123 Total: 99.50' },
      expected:{ invoice:'INV-123', total:99.5 },
      compute: function(d) {
        const invoice = (String(d.text).match(/INV-\d+/) || [null])[0];
        const totalMatch = String(d.text).match(/Total: (\d+\.\d+)/);
        const total = totalMatch ? Number(totalMatch[1]) : 0;
        const grounded = (invoice == null || d.text.indexOf(invoice) !== -1) && (total === 0 || d.text.indexOf(total.toFixed(2)) !== -1);
        return { result:{ invoice:invoice, total:total }, advanced:{ page: d.page || null, citation: invoice, grounded:grounded, reingestKey: invoice || 'unparsed' }, gate: !grounded };
      }
    },
    '17-whatsapp-lead-router': {
      fields:[['message','string']],
      demo:{ message:'where is my order' },
      expected:{ queue:'orders', send:false },
      compute: function(d) {
        const spam = /\b(crypto giveaway|free money)\b/i.test(d.message);
        const queue = /order/i.test(d.message) ? 'orders' : 'general';
        const intent = spam ? 'spam' : (queue === 'orders' ? 'support' : 'sales');
        const hour = d.localHour == null ? null : Number(d.localHour);
        const open = hour == null ? null : (hour >= 9 && hour < 18);
        return { result:{ queue:queue, send:false }, advanced:{ intent:intent, businessHours:open, templateFallback: open === false, handoff: spam || intent === 'sales', state:'postgres' }, gate: spam };
      }
    },
    '18-telegram-assistant': {
      fields:[['message','string']],
      demo:{ message:'/status 123' },
      expected:{ command:'/status', id:'123', allowed:true },
      compute: function(d) {
        const parts = d.message.trim().split(/\s+/);
        const command = parts[0];
        const id = parts.length > 1 ? parts[1] : null;
        const allowed = command === '/status' || command === '/help';
        const chatAllowed = d.chatId == null ? true : String(d.chatId) === String(d.allowChatId || d.chatId);
        return { result:{ command:command, id:id, allowed: allowed && chatAllowed }, advanced:{ memoryWrite:false, rateLimited:false, voiceNote:false }, gate: !(allowed && chatAllowed) };
      }
    },
    '19-translation-quality-gate': {
      fields:[['source','string'],['translation','string']],
      demo:{ source:'Hello {name}', translation:'Bonjour {name}' },
      expected:{ placeholdersPreserved:true },
      edges:[{ name:'dropped placeholder', body:{ source:'Hello {name}', translation:'Bonjour' }, expected:{ placeholdersPreserved:false }, gate:true }],
      compute: function(d) {
        const tokens = function(s){ return (String(s).match(/\{[^}]+\}/g) || []).slice().sort().join(); };
        const placeholdersPreserved = tokens(d.source) === tokens(d.translation);
        const ratio = d.translation.length / Math.max(1, d.source.length);
        const glossaryOk = !d.glossary || d.glossary.every(function(term){ return d.translation.toLowerCase().indexOf(String(term).toLowerCase()) !== -1; });
        return { result:{ placeholdersPreserved:placeholdersPreserved }, advanced:{ qualityScore: placeholdersPreserved && glossaryOk ? Math.max(0, 1 - Math.abs(1 - ratio)) : 0, glossaryOk:glossaryOk, inHouse:true }, gate: !placeholdersPreserved || !glossaryOk };
      }
    },
    '20-website-monitoring': {
      fields:[['status','number'],['latencyMs','number']],
      demo:{ status:503, latencyMs:1500 },
      expected:{ alert:true },
      edges:[{ name:'healthy probe', body:{ status:200, latencyMs:80 }, expected:{ alert:false }, gate:false }],
      compute: function(d) {
        const alert = d.status >= 500 || d.latencyMs > 1000;
        const severity = d.status >= 500 ? 'critical' : (d.latencyMs > 1000 ? 'warning' : 'ok');
        const flap = d.previousAlert === true && alert === true && d.previousSeverity === severity;
        return { result:{ alert:alert }, advanced:{ severity:severity, flapSuppressed: flap, dedupeKey: severity + ':' + d.status, target:d.url || 'configured-at-runtime' }, gate: alert && !flap };
      }
    },
    '21-seo-research-agent': {
      fields:[['keywords','array']],
      demo:{ keywords:[{ term:'n8n', volume:1000, difficulty:20 },{ term:'AI', volume:2000, difficulty:80 }] },
      expected:{ priority:['n8n','AI'] },
      check: function(d) {
        for (let i=0;i<d.keywords.length;i++) {
          const k = d.keywords[i];
          if (!k || !str(k.term) || !num(k.volume) || !num(k.difficulty)) return 'keywords[' + i + '] needs term, volume and difficulty';
        }
        return null;
      },
      compute: function(d) {
        const copy = d.keywords.map(function(k){ return { term:k.term, volume:k.volume, difficulty:k.difficulty, score: k.volume / (k.difficulty + 1) }; });
        copy.sort(function(a,b){ return b.score - a.score; });
        let sqlGuard = null;
        if (d.query) {
          const q = String(d.query);
          sqlGuard = /^\s*select\b/i.test(q) && /\blimit\s+\d+/i.test(q) && !/(;|--|\/\*|\b(insert|update|delete|drop|alter)\b)/i.test(q);
          if (!sqlGuard) return { result:{ priority: copy.map(function(k){ return k.term; }) }, advanced:{ sqlGuard:false, rejectedQuery:true }, gate:true };
        }
        return { result:{ priority: copy.map(function(k){ return k.term; }) }, advanced:{ scores: copy.map(function(k){ return { term:k.term, score:k.score }; }), sqlGuard: sqlGuard, limitEnforced:true }, gate:false };
      }
    },
    '22-ecommerce-support-shipment': {
      fields:[['status','string'],['daysLate','number']],
      demo:{ status:'delayed', daysLate:2 },
      expected:{ escalate:true, notify:false },
      compute: function(d) {
        const escalate = d.status === 'delayed' && d.daysLate >= 2;
        const notify = d.allowNotify === true && escalate;
        return { result:{ escalate:escalate, notify:notify }, advanced:{ carrier:d.carrier || 'carrier-agnostic', tracking:d.tracking || null, orderId:d.orderId || null, piiMasked:true, customerMessageSent:false }, gate: escalate };
      }
    },
    '23-knowledge-base-sync': {
      fields:[['local','array'],['remote','array']],
      demo:{ local:[{ id:'a', version:1 }], remote:[{ id:'a', version:2 },{ id:'b', version:1 }] },
      expected:{ upsert:['a','b'] },
      check: function(d) {
        const lists = [['local', d.local], ['remote', d.remote]];
        for (let p=0;p<lists.length;p++) {
          for (let i=0;i<lists[p][1].length;i++) {
            const row = lists[p][1][i];
            if (!row || !str(row.id) || !num(row.version)) return lists[p][0] + '[' + i + '] needs id and version';
          }
        }
        return null;
      },
      compute: function(d) {
        const upsert = d.remote.filter(function(r){ return !d.local.some(function(l){ return l.id === r.id && l.version >= r.version; }); }).map(function(r){ return r.id; });
        const removed = d.local.filter(function(l){ return !d.remote.some(function(r){ return r.id === l.id; }); }).map(function(l){ return l.id; });
        const hashes = upsert.map(function(id){ return id + ':' + runIdFor('chunk', { id:id }).slice(-6); });
        return { result:{ upsert:upsert }, advanced:{ removed:removed, chunkHashes:hashes, incremental:true }, gate:false };
      }
    },
    '24-employee-onboarding-helpdesk': {
      fields:[['role','string'],['start','string']],
      demo:{ role:'developer', start:'2027-01-01' },
      expected:{ tasks:['HR paperwork','Security training','Repository access review'], approval:true },
      compute: function(d) {
        const tasks = ['HR paperwork','Security training'].concat(d.role === 'developer' ? ['Repository access review'] : []);
        return { result:{ tasks:tasks, approval:true }, advanced:{ checklist:{ total:tasks.length, done:0 }, accessRequestNeedsManager: d.role === 'developer', reminder:true }, gate:true };
      }
    },
    '25-visual-regression-pipeline': {
      fields:[['tests','array']],
      demo:{ tests:[{ name:'unit', pass:true },{ name:'integration', pass:false }] },
      expected:{ deploy:false, failed:['integration'] },
      check: function(d) {
        for (let i=0;i<d.tests.length;i++) if (!d.tests[i] || !str(d.tests[i].name) || typeof d.tests[i].pass !== 'boolean') return 'tests[' + i + '] needs name and pass';
        return null;
      },
      compute: function(d) {
        const deploy = d.tests.every(function(t){ return t.pass; });
        const failed = d.tests.filter(function(t){ return !t.pass; }).map(function(t){ return t.name; });
        const diff = num(d.pixelDiff) ? d.pixelDiff : null;
        const visualFail = diff != null && diff > (num(d.diffThreshold) ? d.diffThreshold : 0.02);
        return { result:{ deploy: deploy && !visualFail, failed: failed.concat(visualFail ? ['visual'] : []) }, advanced:{ pixelDiff:diff, flakyRetry: failed.length === 1, issueOpened:false }, gate: !(deploy && !visualFail) };
      }
    },
    '26-security-alert-triage': {
      fields:[['severity','number'],['assetCritical','boolean']],
      demo:{ severity:9, assetCritical:true },
      expected:{ priority:'P1', humanReview:true },
      compute: function(d) {
        const priority = d.severity >= 8 && d.assetCritical ? 'P1' : 'P2';
        const technique = d.severity >= 8 ? 'T1110' : 'T1046';
        return { result:{ priority:priority, humanReview:true }, advanced:{ mitre:technique, containmentBlocked: d.humanApproved !== true, redacted: redactPii(d.detail || ''), ticket:'not-created-in-demo' }, gate:true };
      }
    },
    '27-mcp-tool-policy-gateway': {
      fields:[['tool','string'],['args','object']],
      demo:{ tool:'search_jobs', args:{ query:'n8n' } },
      expected:{ allowed:true, requiresApproval:false },
      compute: function(d) {
        const allowList = ['search_jobs','get_job'];
        const listed = allowList.indexOf(d.tool) !== -1;
        let hmac = { checked:false, valid:null };
        if (d.signature != null || d.signedAt != null) {
          const secret = readEnv('MCP_HMAC_SECRET', 'demo-secret');
          const expected = hmacSha256(secret, String(d.signedAt) + '.' + String(d.tool));
          const fresh = num(d.signedAt) && Math.abs(Date.now() - d.signedAt) <= 300000;
          hmac = { checked:true, valid: !!(fresh && expected === String(d.signature).toLowerCase()), fresh:fresh };
        }
        const allowed = listed && (!hmac.checked || hmac.valid === true);
        return { result:{ allowed:allowed, requiresApproval: !allowed }, advanced:{ hmac:hmac, denyByDefault:true, audit:true }, gate: !allowed };
      }
    },
    '28-ai-model-router': {
      fields:[['complexity','number'],['budget','number']],
      demo:{ complexity:2, budget:0.05 },
      expected:{ tier:'economy' },
      edges:[{ name:'premium when budget allows', body:{ complexity:8, budget:0.2 }, expected:{ tier:'premium' } }],
      compute: function(d) {
        const tier = d.complexity > 5 && d.budget >= 0.1 ? 'premium' : 'economy';
        const paidRequested = d.forcePaid === true;
        const budgetBlocked = paidRequested && d.budget < 0.1;
        const model = budgetBlocked ? null : (tier === 'premium' ? 'larger-free-fallback' : 'gemini-flash-or-groq-free');
        return { result:{ tier:tier }, advanced:{ model:model, fallback:['gemini-flash-free','groq-free','openrouter-free'], budgetBlocked:budgetBlocked, estimatedUsd:0, circuit:'closed' }, gate: budgetBlocked };
      }
    },
    '29-construction-project-tracker': {
      fields:[['planned','number'],['actual','number'],['budget','number'],['spent','number']],
      demo:{ planned:80, actual:65, budget:1000, spent:900 },
      expected:{ scheduleVariance:-15, budgetRemaining:100, review:true },
      compute: function(d) {
        const scheduleVariance = d.actual - d.planned;
        const budgetRemaining = d.budget - d.spent;
        const review = d.actual < d.planned;
        const overdue = scheduleVariance < 0;
        return { result:{ scheduleVariance:scheduleVariance, budgetRemaining:budgetRemaining, review:review }, advanced:{ overdue:overdue, photoSummary: d.photoNote ? redactPii(d.photoNote) : null, escalation: overdue && budgetRemaining < 0 }, gate: review };
      }
    },
    '30-workflow-health-monitor': {
      fields:[['queue','number'],['failed','number'],['workers','number']],
      demo:{ queue:12, failed:3, workers:2 },
      expected:{ scaleReview:true, incident:true },
      check: function(d) { if (d.workers <= 0) return 'workers must be greater than 0'; if (d.queue < 0 || d.failed < 0) return 'queue and failed must be zero or positive'; return null; },
      edges:[{ name:'zero workers rejected', body:{ queue:1, failed:0, workers:0 }, error:'workers must be greater than 0' }],
      compute: function(d) {
        const scaleReview = d.queue / d.workers > 5;
        const incident = d.failed >= 3;
        const severity = incident ? 'page' : (scaleReview ? 'ticket' : 'ok');
        return { result:{ scaleReview:scaleReview, incident:incident }, advanced:{ severity:severity, silent: incident, selfHeal:false, digest: severity !== 'ok' }, gate: incident || scaleReview };
      }
    },
    '31-restaurant-voice-ordering': {
      fields:[['caller','string'],['utterance','string'],['menu','array']],
      demo:{ caller:'+15551212', utterance:'two margherita please', menu:menu, allergies:['nuts'] },
      expected:{ lines:[{ sku:'pz-m', name:'margherita', qty:2, price:12 }], refused:[], handoff:false, sendToKitchen:false },
      check: function(d) {
        for (let i=0;i<d.menu.length;i++) {
          const item = d.menu[i];
          if (!item || !str(item.sku) || !str(item.name) || !num(item.price)) return 'menu[' + i + '] needs sku, name and price';
        }
        return null;
      },
      compute: function(d) {
        const allergies = (d.allergies || []).map(function(a){ return String(a).toLowerCase(); });
        const utterance = d.utterance.toLowerCase();
        const lines = [];
        const refused = [];
        d.menu.forEach(function(item) {
          const name = String(item.name).toLowerCase();
          if (!name || utterance.indexOf(name) === -1) return;
          const allergens = (item.allergens || []).map(function(a){ return String(a).toLowerCase(); });
          const hit = allergens.filter(function(a){ return allergies.indexOf(a) !== -1; });
          if (hit.length) { refused.push({ sku:item.sku, name:item.name, allergens:hit, reason:'allergen_refusal' }); return; }
          let qty = 1;
          const match = utterance.match(new RegExp('(\\d+)\\s+' + name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
          if (match) qty = Number(match[1]);
          else if (utterance.indexOf('two ' + name) !== -1) qty = 2;
          lines.push({ sku:item.sku, name:item.name, qty:qty, price:item.price });
        });
        const handoff = lines.length === 0;
        return { result:{ lines:lines, refused:refused, handoff:handoff, sendToKitchen:false }, advanced:{ allergenRule:'refuse declared allergens', approvalRequired:true }, gate: handoff || refused.length > 0 };
      }
    },
    '32-spend-approval-escalation': {
      fields:[['requester','string'],['amount','number'],['currency','string'],['category','string']],
      demo:{ requester:'a@example.com', amount:1200, currency:'USD', category:'software' },
      expected:{ tier:'director', approver:'director', status:'pending_approval', fourEyes:true },
      check: function(d) { if (d.amount < 0) return 'amount must be zero or positive'; return null; },
      edges:[{ name:'small auto approval', body:{ requester:'a@example.com', amount:40, currency:'USD', category:'snacks' }, expected:{ tier:'auto', approver:'auto', status:'auto_approved', fourEyes:false }, gate:false }],
      compute: function(d) {
        let tier = 'auto';
        if (d.amount >= 1000) tier = 'director';
        else if (d.amount >= 200) tier = 'manager';
        const fourEyes = d.amount >= 1000;
        const ooo = d.outOfOffice === true;
        const approver = tier === 'auto' ? 'auto' : (ooo ? tier + '-deputy' : tier);
        const status = tier === 'auto' && !ooo ? 'auto_approved' : 'pending_approval';
        return { result:{ tier:tier, approver:approver, status:status, fourEyes:fourEyes }, advanced:{ slaHours: tier === 'director' ? 8 : 24, audit:'append-only', currency:d.currency, category:d.category }, gate: status !== 'auto_approved' };
      }
    }
  };
  return specs[slug] || null;
}
function validateProject(slug, data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return { ok:false, error:'Expected a JSON object', alert:'validation_failed', httpStatus:400 };
  const spec = getSpec(slug);
  if (!spec) return { ok:false, error:'Unknown project ' + slug, alert:'validation_failed', httpStatus:400 };
  const missing = checkFields(data, spec.fields);
  if (missing) return missing;
  if (typeof spec.check === 'function') {
    const extra = spec.check(data);
    if (extra) return { ok:false, error:extra, alert:'validation_failed', httpStatus:400 };
  }
  return { ok:true, data:data, runId: runIdFor(slug, data) };
}
function processProject(slug, data) {
  const spec = getSpec(slug);
  const built = spec.compute(data);
  return { result: built.result, advanced: built.advanced, gate: !!built.gate, runId: runIdFor(slug, data) };
}
function headerToken(headers) {
  const h = headers || {};
  return h['x-portfolio-token'] || h['X-Portfolio-Token'] || '';
}
function checkAuth(headers, channel) {
  if (channel !== 'webhook') return null;
  const token = readEnv('PORTFOLIO_WEBHOOK_TOKEN', '');
  const allow = readEnv('PORTFOLIO_ALLOW_UNAUTHENTICATED', 'true') === 'true';
  if (token) {
    if (headerToken(headers) !== token) return 'Unauthorized webhook: X-Portfolio-Token does not match the configured token';
    return null;
  }
  if (!allow) return 'Webhook is fail-closed. Set PORTFOLIO_WEBHOOK_TOKEN, or PORTFOLIO_ALLOW_UNAUTHENTICATED=true for a local demo.';
  return null;
}
function decide(slug, item) {
  const channel = item._channel || 'webhook';
  const headers = item.headers || {};
  const respond = !!item._respond;
  const body = item.body;
  const base = { _respond: respond, _channel: channel, project: slug };
  if (body && typeof body === 'object' && !Array.isArray(body) && body.__forceUnhandled === true) {
    return Object.assign({ forceUnhandled:true, valid:false, errorMessage:'Forced unhandled error for error-workflow test' }, base);
  }
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return Object.assign({ forceUnhandled:false, valid:false, ok:false, httpStatus:400, alert:'validation_failed', error:'Expected a JSON object' }, base);
  }
  if (JSON.stringify(body).length > 65536) {
    return Object.assign({ forceUnhandled:false, valid:false, ok:false, httpStatus:400, alert:'validation_failed', error:'Payload too large' }, base);
  }
  const authError = checkAuth(headers, channel);
  if (authError) {
    return Object.assign({ forceUnhandled:false, valid:false, ok:false, httpStatus:401, alert:'unauthorized', error:authError }, base);
  }
  const control = {};
  const data = {};
  const keys = Object.keys(body);
  for (let i=0;i<keys.length;i++) data[keys[i]] = body[keys[i]];
  if ('forceHttpStatus' in data) { control.forceHttpStatus = Number(data.forceHttpStatus); delete data.forceHttpStatus; }
  if (data.forceHttpTimeout) { control.forceHttpTimeout = true; delete data.forceHttpTimeout; }
  if (data.useLive === true) { control.useLive = true; delete data.useLive; }
  delete data.__forceUnhandled;
  delete data.runId;
  const checked = validateProject(slug, data);
  if (!checked.ok) {
    return Object.assign({ forceUnhandled:false, valid:false, ok:false, httpStatus:400, alert:'validation_failed', error:checked.error }, base);
  }
  const built = processProject(slug, checked.data);
  return Object.assign({ forceUnhandled:false, valid:true, ok:true, httpStatus:200, data:checked.data, control:control, result:built.result, advanced:built.advanced, gate:built.gate, runId:built.runId }, base);
}
// PORTFOLIO_BUNDLE_END

const fs = require('node:fs');
const path = require('node:path');

function bundleSource() {
  const src = fs.readFileSync(__filename, 'utf8');
  const start = src.indexOf('// PORTFOLIO_BUNDLE_START');
  const end = src.indexOf('// PORTFOLIO_BUNDLE_END');
  if (start < 0 || end < 0) throw new Error('portfolio bundle markers missing');
  return src.slice(start + '// PORTFOLIO_BUNDLE_START'.length, end).trim();
}

module.exports = {
  getSpec,
  validateProject,
  processProject,
  decide,
  hmacSha256,
  readEnv,
  bundleSource,
  specSlugs: function() { return Object.keys(require('./catalog.cjs').bySlug); }
};
