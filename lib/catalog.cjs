'use strict';

const CC = 'CC-BY-4.0';
const ENES = 'enescingoz/awesome-n8n-templates';
const ENES_URL = 'https://github.com/enescingoz/awesome-n8n-templates';
const CC_URL = 'https://creativecommons.org/licenses/by/4.0/';

function cc(extra) {
  return Object.assign({
    license: CC,
    licenseUrl: CC_URL,
    collection: ENES,
    collectionUrl: ENES_URL,
    copyright: 'Copyright (c) 2024-2026 Enes Cingoz'
  }, extra);
}
function mit(extra) {
  return Object.assign({ license: 'MIT', licenseUrl: 'https://opensource.org/licenses/MIT' }, extra);
}

const projects = [
  {
    num:'01', slug:'01-multi-agent-operations-hub', title:'Multi-Agent Operations Hub', category:'AI agents', shape:'agent',
    webhook:'khin-01-multi-agent-operations-hub',
    credential:'01 LLM API (OpenAI-compatible)',
    services:['Gemini or Groq free API','Supabase Postgres','Slack free'],
    problem:'A small team asks one assistant to research, draft and check an operations brief, then loses the trail when the budget needs a person to approve it.',
    approach:'Khin split the decision into a supervisor plus research, writer and QA steps. The demo runs the routing locally. A paid model is only on the live branch, behind a named credential, and a human gate opens when the budget is 50 or below.',
    changes:'Rebuilt from the Pyragogy multi-agent handbook template. The upstream export had an empty connections object, so nothing was wired. This version has a real graph, a cost log that stays at zero until a live model is enabled, Postgres-ready memory fields, and no pasted API key.',
    deploy:'Import the workflow and the error handler. Create the header-auth credential only when you enable useLive. Point LIVE_API_BASE_URL at a Gemini or Groq OpenAI-compatible endpoint. Approve held briefs in Slack before anyone treats the draft as final.',
    impact:'Example only: a weekly research brief might drop from a half day of copy-paste to a reviewed draft. That is an illustration, not a measured client result.',
    ...mit({ collection:'Zie619/n8n-workflows', collectionUrl:'https://github.com/Zie619/n8n-workflows', copyright:'Copyright (c) 2025 Zie619', templateTitle:'generate-collaborative-handbooks-with-gpt4o-multi-agent-orchestration-human-review', templatePath:'workflows/Deep/generate-collaborative-handbooks-with-gpt4o-multi-agent-orchestration-human-review.json', sourceSlug:'multi-agent-handbook-orchestration', author:null, authorNote:'The exported JSON names the workflow Pyragogy AI Village and does not name a person. An n8n.io title search did not return a confident match, so no individual is credited as the original author.' })
  },
  {
    num:'02', slug:'02-support-rag-citations', title:'Support RAG Bot with Citations', category:'Support', shape:'agent',
    webhook:'khin-02-support-rag-citations',
    credential:'02 LLM API (OpenAI-compatible)',
    services:['Gemini free tier','Supabase pgvector or Sheets','Telegram'],
    problem:'Support staff paste the same policy answer, and a chatbot that cannot show its source is worse than no bot.',
    approach:'The demo retriever keeps a document only when the question text appears in it, returns that quote as a citation, and opens a human ticket when confidence is below 0.4. A vector store and Gemini sit on the live branch.',
    changes:'Rewritten from Mihai Farcas’s “RAG chatbot for company documents using Google Drive and Gemini” (n8n.io/workflows/2753), collected by Enes Cingoz. Drive and Pinecone calls were removed from the demo path. Unanswered questions are logged on the result instead of being invented.',
    deploy:'Load policy rows into the docs array for the demo, or point the live branch at your Drive index. Keep the confidence fallback until a person has reviewed real transcripts.',
    impact:'Example only: fewer repeated “what is the refund window?” lookups. Not a measured support metric.',
    ...cc({ templateTitle:'RAG Chatbot for Company Documents using Google Drive and Gemini', templatePath:'Google_Drive_and_Google_Sheets/RAG Chatbot for Company Documents using Google Drive and Gemini.json', sourceSlug:'rag-company-docs-gdrive-gemini', author:'Mihai Farcas (n8n.io mihailtd)', authorUrl:'https://n8n.io/workflows/2753', authorNote:'Exact title match on n8n.io template 2753.' })
  },
  {
    num:'03', slug:'03-outbound-voice-agent', title:'Outbound Voice Agent (Real-Estate Leads)', category:'Voice', shape:'policy',
    webhook:'khin-03-outbound-voice-agent',
    credential:'03 Voice provider (Header Auth)',
    services:['Vapi or Twilio trial','Airtable or Postgres','Telegram'],
    problem:'An outbound calling bot that dials without consent, quiet hours, or a do-not-call check will create legal and trust problems before it books anyone.',
    approach:'Intent is classified from the transcript. A call is marked ready only when consent is true, the number is not on the DNC flag, and the local hour is 09:00–19:59. The demo never places a call.',
    changes:'Adapted from Awais Ali’s MIT voice-agent workflow. The upstream file contained a hard-coded bearer token and account resource ids; those were redacted in sources/ and are not in this workflow. Calendly and Vapi URLs were not copied.',
    deploy:'Put the provider token in the n8n credential named above. Keep PORTFOLIO_ALLOW_UNAUTHENTICATED false in production and require the webhook token. Do not enable useLive until consent, DNC and the call window are fed from your CRM.',
    impact:'Example only: fewer unsolicited dials. Not a claim about any brokerage’s conversion rate.',
    ...mit({ collection:'Awaisali36/Outbound-Real-State-Voice-AI-Agent-', collectionUrl:'https://github.com/Awaisali36/Outbound-Real-State-Voice-AI-Agent-', copyright:'Copyright (c) 2025 Awais Ali', templateTitle:'Protect_fortunes_voice_agent', templatePath:'n8n workflow /Protect_fortunes_voice_agent.json', sourceSlug:'voice-agent-real-estate-vapi', author:'Awais Ali', authorUrl:'https://github.com/Awaisali36/Outbound-Real-State-Voice-AI-Agent-', authorNote:'Tier A: the repository owner authored the workflow.' })
  },
  {
    num:'04', slug:'04-lead-gen-enrichment', title:'Lead Gen + Enrichment Engine', category:'Sales', shape:'quality',
    webhook:'khin-04-lead-gen-enrichment',
    credential:'04 Enrichment API (Header Auth)',
    services:['Airtable free','Google Sheets','Gemini free','HubSpot free CRM'],
    problem:'Inbound leads are scored inconsistently, and duplicate emails create double outreach.',
    approach:'A transparent point score uses budget, employee count and whether the email contains @. A stricter mailbox check sets emailValid. The dedupe key is domain plus email. Enrichment in the public demo is synthetic.',
    changes:'The MIT base from Awais Ali scraped Apollo and LinkedIn profiles through Apify. That scraping is not in this workflow. The upstream bearer token was redacted in the archive and is not used. Failed mailbox checks can be dead-lettered instead of emailed.',
    deploy:'Feed your own opted-in leads. If you add a live enrichment API, use one whose terms allow that use, and store the key in the named credential.',
    impact:'Example only: a cleaner weekly lead list. Not a revenue figure.',
    ...mit({ collection:'Awaisali36/50k-lead-generation-system', collectionUrl:'https://github.com/Awaisali36/50k-lead-generation-system', copyright:'Copyright (c) 2025 Awais Ali', templateTitle:'Lead Generation System', templatePath:'n8n workflow/Lead Generation System.json', sourceSlug:'lead-gen-apollo-linkedin-enrichment', author:'Awais Ali', authorUrl:'https://github.com/Awaisali36/50k-lead-generation-system', authorNote:'Tier A. Public demo does not include the upstream scraping steps.' })
  },
  {
    num:'05', slug:'05-recruiting-screener', title:'Recruiting Screener with Bias Guard', category:'HR', shape:'approval',
    webhook:'khin-05-recruiting-screener',
    credential:'05 LLM API (OpenAI-compatible)',
    services:['Gemini or Groq free','Google Sheets','Cal.com free'],
    problem:'Keyword screens reject candidates silently, and a model that sees age or religion language should not be the one who says no.',
    approach:'Required skills are matched deterministically. humanReview is always true and autoReject is always false. Optional CV text is redacted for emails and phone numbers, and protected-attribute language raises a bias flag.',
    changes:'Rewritten from n3witalia’s “AI Automated HR Workflow for CV Analysis and Candidate Evaluation” (n8n.io/workflows/2860). The demo does not email a rejection and does not send the raw CV to a model.',
    deploy:'Keep a person on the approval gate. Store CVs in a private sheet. Add Cal.com only after that person chooses to invite.',
    impact:'Example only: a shorter shortlist for a reviewer. Not a hiring-rate claim.',
    ...cc({ templateTitle:'AI Automated HR Workflow for CV Analysis and Candidate Evaluation', templatePath:'OpenAI_and_LLMs/AI Automated HR Workflow for CV Analysis and Candidate Evaluation.json', sourceSlug:'recruiting-cv-analysis', author:'n3witalia', authorUrl:'https://n8n.io/workflows/2860', authorNote:'Exact title match on n8n.io template 2860.' })
  },
  {
    num:'06', slug:'06-ecommerce-order-routing', title:'E-commerce Order Routing and Fulfilment', category:'Commerce', shape:'quality',
    webhook:'khin-06-ecommerce-order-routing',
    credential:'06 Supplier API (Header Auth)',
    services:['Supabase','Telegram','Shopify dev store or a local mock'],
    problem:'An order router that always “approves” even when every supplier is out of stock will promise goods you cannot ship.',
    approach:'Suppliers with enough stock are sorted by cost without mutating the input list. approval is true only when a supplier id exists. Otherwise the order is a backorder and the gate holds it for a person.',
    changes:'Rewritten from the store-order template whose notes link to finamatik.com. n8n.io template 19447 by hamza-finamatik is a close title match and is credited as the likely author. The original bug of approval:true with a null supplier is fixed. Supplier calls go to the mock unless useLive is set.',
    deploy:'Map your supplier API onto the live branch. Keep the idempotency key (sku, quantity, order id) so retries do not double-buy.',
    impact:'Example only: fewer oversells on a small catalogue. Not a GMV number.',
    ...cc({ templateTitle:'Process store orders from webhook to supplier, shipping, CRM and ERP with stock checks', templatePath:'Other_Integrations_and_Use_Cases/Process store orders from webhook to supplier, shipping, CRM and ERP with stock checks.json', sourceSlug:'ecommerce-order-routing-erp', author:'hamza-finamatik (Finamatik)', authorUrl:'https://n8n.io/workflows/19447', authorNote:'The export links to finamatik.com/work/order-to-fulfilment. n8n.io 19447 is a close title match by hamza-finamatik, not a byte-for-byte title match.' })
  },
  {
    num:'07', slug:'07-inventory-etl-sync', title:'Inventory and Data ETL Sync', category:'Data', shape:'quality',
    webhook:'khin-07-inventory-etl-sync',
    credential:'07 Sheets or Postgres (Header Auth)',
    services:['Supabase Postgres','Google Sheets','Airtable free'],
    problem:'Stock sync jobs fail quietly, and a negative available count should not be written as if it were healthy.',
    approach:'Available is stock minus reserved. Reorder is true when available is under the threshold. Negative available is quarantined. The HTTP step retries and, on 4xx/5xx, records integration_failed instead of dropping the row.',
    changes:'Rewritten from “Resilient REST API Sync with Retries, Validation, and Sanitized Errors”. The original n8n.io author was not confidently identified, so only the template title and Enes Cingoz’s collection are credited. Error text is sanitized before it is returned.',
    deploy:'Point the live branch at your sheet or Postgres upsert. Keep a quarantine table for rows the check function rejects.',
    impact:'Example only: a nightly count you can reconcile. Not a warehouse KPI from a real tenant.',
    ...cc({ templateTitle:'Resilient REST API Sync with Retries, Validation, and Sanitized Errors', templatePath:'Other_Integrations_and_Use_Cases/Resilient REST API Sync with Retries, Validation, and Sanitized Errors.json', sourceSlug:'resilient-rest-api-sync', author:null, authorNote:'n8n.io search did not return a confident title match.' })
  },
  {
    num:'08', slug:'08-email-triage-approval', title:'Email Triage with Approval Queue', category:'Support', shape:'approval',
    webhook:'khin-08-email-triage-approval',
    credential:'08 Gmail or LLM (Header Auth)',
    services:['Gmail API','Gemini free','Telegram'],
    problem:'An autoresponder that sends to a new vendor because the subject said “urgent” will mail the wrong commitment.',
    approach:'Subject rules set finance vs general and high vs normal. autoSend is always false and draftOnly is always true. High priority opens the approval gate. The live branch is where Gmail would create a draft, not send it.',
    changes:'Rewritten from n3witalia’s approval autoresponder (n8n.io/workflows/2861). The demo does not connect IMAP or SMTP and will not mail a new external domain by itself.',
    deploy:'In production, create drafts in Gmail and require a Telegram or Slack approve step before send. Keep the SLA field as a label, not as an automatic send timer, until you have tested the clock.',
    impact:'Example only: a smaller inbox to triage by hand. Not a measured response-time SLA.',
    ...cc({ templateTitle:'AI-powered email processing autoresponder and response approval (Yes/No)', templatePath:'Gmail_and_Email_Automation/AI-powered email processing autoresponder and response approval (Yes_No).json', sourceSlug:'email-autoresponder-human-approval', author:'n3witalia', authorUrl:'https://n8n.io/workflows/2861', authorNote:'Exact-enough title match on n8n.io template 2861.' })
  },
  {
    num:'09', slug:'09-invoice-ocr-approval', title:'Invoice OCR, Validation and Approval', category:'Finance', shape:'quality',
    webhook:'khin-09-invoice-ocr-approval',
    credential:'09 Parser or LLM (Header Auth)',
    services:['LlamaParse free tier or a local parser','Gemini free','Google Sheets'],
    problem:'An invoice total that does not equal subtotal plus tax should never be marked valid, and a large bill should wait for a person.',
    approach:'valid is true only when subtotal + tax matches total within one cent. Totals at or above 1000, duplicates, or a failed check raise the gate. The demo takes numbers directly; OCR is the live branch.',
    changes:'Rewritten from the LlamaParse invoice template in the Enes Cingoz collection. A similar n8n.io template uses a different model stack, so that username is not credited. Synthetic totals are the fixture, not a scanned customer invoice.',
    deploy:'Send parsed fields into this schema. Write exceptions to a sheet. Do not post to an accounting ledger until needsApproval is cleared.',
    impact:'Example only: catching a transposed tax line before it is paid. Not a recovered-cash figure.',
    ...cc({ templateTitle:'Invoice data extraction with LlamaParse and OpenAI', templatePath:'PDF_and_Document_Processing/Invoice data extraction with LlamaParse and OpenAI.json', sourceSlug:'invoice-extraction-llamaparse', author:null, authorNote:'n8n.io search returned a related LlamaParse template with a different model stack. That author is not credited as the source of this file.' })
  },
  {
    num:'10', slug:'10-financial-reporting', title:'Financial Reporting and Month-End Pack', category:'Finance', shape:'monitor',
    webhook:'khin-10-financial-reporting',
    credential:'10 Sheets or LLM (Header Auth)',
    services:['Google Sheets','Gemini free','Supabase','Gmail'],
    problem:'A month-end commentary that invents a number the trial balance does not contain will mislead the person who signs the pack.',
    approach:'Revenue, expenses and profit are sums of the arrays you send. The commentary sentence is built only from those three figures, then checked so every number in the sentence is one of them. Sending stays blocked until approval.',
    changes:'Rewritten from the month-end pack whose notes link to finamatik.com/work/month-end-close-pack. The n8n.io username was not confidently matched. AI commentary in the demo cannot introduce a fourth figure.',
    deploy:'Replace the arrays with a sheet range. Keep the grounded flag in the approval message. Mail the pack only after a person clears the gate.',
    impact:'Example only: one less spreadsheet sum to redo. Not a close-cycle benchmark from a finance team.',
    ...cc({ templateTitle:'Run month end close checks and send a management pack with AI commentary', templatePath:'Other_Integrations_and_Use_Cases/Run month end close checks and send a management pack with AI commentary.json', sourceSlug:'month-end-close-management-pack', author:'Finamatik (named in the template notes)', authorUrl:'https://finamatik.com/work/month-end-close-pack', authorNote:'The export names Finamatik. A specific n8n.io user was not confidently matched.' })
  },
  {
    num:'11', slug:'11-market-research-agent', title:'Market Research and Ranking Agent', category:'Research', shape:'agent',
    webhook:'khin-11-market-research-agent',
    credential:'11 Search or LLM (Header Auth)',
    services:['Brave Search free tier','Gemini free','OpenRouter free models','Supabase'],
    problem:'A research list that is sorted once and then edited in place surprises the next node, and sources without scores are hard to defend.',
    approach:'Each source gets relevance × 0.4 plus credibility × 0.6. The sort runs on a copy. Names come back in rank order with the scores kept beside them for a citation list.',
    changes:'Rewritten from mind-front’s “Intelligent Web Query and Semantic Re-Ranking Flow using Brave and Google Gemini” (n8n.io/workflows/2643). The demo does not call Brave. The live branch is where that search would go, with a free-model fallback named in the advanced log.',
    deploy:'Pass sources from your own search export. Cache the rank in Postgres if you run it on a schedule. Do not present demo scores as live web results.',
    impact:'Example only: a ranked reading list. Not a traffic or revenue forecast.',
    ...cc({ templateTitle:'Intelligent Web Query and Semantic Re-Ranking Flow using Brave and Google Gemini', templatePath:'AI_Research_RAG_and_Data_Analysis/Intelligent Web Query and Semantic Re-Ranking Flow using Brave and Google Gemini.json', sourceSlug:'web-research-semantic-reranking', author:'mind-front', authorUrl:'https://n8n.io/workflows/2643', authorNote:'Exact title match on n8n.io template 2643.' })
  },
  {
    num:'12', slug:'12-social-content-pipeline', title:'Social Content Pipeline (Human-Approved)', category:'Content', shape:'approval',
    webhook:'khin-12-social-content-pipeline',
    credential:'12 Content API (Header Auth)',
    services:['Telegram','Gemini free','Supabase'],
    problem:'A trend bot that posts to Instagram by itself can publish off-brand copy, and scraping Instagram to find trends often breaks the platform’s terms.',
    approach:'Each channel gets a draft with approved:false. The gate always holds the draft. A small banned-phrase check flags the topic. Trends in the public workflow are whatever you pass in, or a synthetic label, never a scraper.',
    changes:'Rewritten from mustafakendiguzel’s Instagram trend template (n8n.io/workflows/2803). RapidAPI Instagram scraping and Replicate calls from the upstream file are not in this workflow. Nothing is published.',
    deploy:'Review drafts in Telegram. Only a later, separate workflow you control should call a scheduler such as Buffer, and only after approved is true.',
    impact:'Example only: a draft queue instead of a blank page. Not a follower or sales claim.',
    ...cc({ templateTitle:'Generate Instagram Content from Top Trends with AI Image Generation', templatePath:'Instagram_Twitter_Social_Media/Generate Instagram Content from Top Trends with AI Image Generation.json', sourceSlug:'social-instagram-trend-content', author:'mustafakendiguzel', authorUrl:'https://n8n.io/workflows/2803', authorNote:'Exact title match on n8n.io template 2803.' })
  },
  {
    num:'13', slug:'13-video-production-planner', title:'Video Production Planner', category:'Content', shape:'approval',
    webhook:'khin-13-video-production-planner',
    credential:'13 Render API (Header Auth)',
    services:['Google Sheets','Telegram'],
    problem:'A shot list with a zero scene count divides by zero, and an unapproved storyboard should not be sent to a renderer.',
    approach:'This one is in-house. Scenes must be a positive integer up to 200. Shot start and end times split the duration evenly. approvalRequired stays true, so the gate holds the plan.',
    changes:'No third-party workflow was copied. The original portfolio prototype’s shot maths is kept and guarded. There is no video-generation API on the demo path.',
    deploy:'Hand the held storyboard to an editor. Add a render credential only after a person approves the shot list.',
    impact:'Example only: a consistent shot grid for a 30-second demo. Not a production-house metric.',
    license:'original', licenseUrl:null, collection:null, collectionUrl:null, copyright:'Copyright (c) 2026 Khin Mg San',
    templateTitle:null, templatePath:null, sourceSlug:null, author:'Khin Mg San', authorUrl:null,
    authorNote:'In-house. No permissive community template was copied.'
  },
  {
    num:'14', slug:'14-crm-enrichment-sync', title:'CRM Auto-Enrichment and Sync', category:'Sales', shape:'quality',
    webhook:'khin-14-crm-enrichment-sync',
    credential:'14 CRM API (Header Auth)',
    services:['HubSpot free CRM or Pipedrive trial','Slack free','Gemini free','Supabase'],
    problem:'A pipeline total that is a gut feel cannot be reconciled, and writing an AI note twice creates duplicate CRM noise.',
    approach:'Weighted pipeline is the sum of value times probability. An idempotency key is built from those pairs. The demo does not write to Pipedrive. The live branch is the only place a CRM credential is used, and writes stay blocked until you change that flag in a later review.',
    changes:'Rewritten from dataki’s Pipedrive enrichment template (n8n.io/workflows/2318). The upstream Slack and OpenAI nodes are not on the demo path. A provider-agnostic key replaces a hard-coded Pipedrive note.',
    deploy:'Map HubSpot or Pipedrive onto the live credential. Require a Slack approval before the write flag is turned on.',
    impact:'Example only: a pipeline number you can recompute. Not a forecast from a real CRM.',
    ...cc({ templateTitle:"Enrich Pipedrive's Organization Data with OpenAI GPT-4o & Notify it in Slack", templatePath:'Slack/Enrich Pipedrive_s Organization Data with OpenAI GPT-4o & Notify it in Slack.json', sourceSlug:'crm-pipedrive-org-enrichment', author:'dataki', authorUrl:'https://n8n.io/workflows/2318', authorNote:'Title match on n8n.io template 2318.' })
  },
  {
    num:'15', slug:'15-appointment-booking-agent', title:'Appointment Booking and Follow-up Agent', category:'Ops', shape:'policy',
    webhook:'khin-15-appointment-booking-agent',
    credential:'15 Calendar or SMS (Header Auth)',
    services:['Cal.com free','Twilio trial','Gemini free'],
    problem:'A booker that ignores STOP, or offers a slot already marked busy, creates no-shows and compliance issues.',
    approach:'The requested slot is available only when it is not in busy and the message is not STOP. Alternatives are the slots that are not busy. SMS is not sent in the demo. Timezone defaults to UTC when you do not pass one.',
    changes:'Rewritten from the Twilio and Cal.com appointment template in the Enes Cingoz collection. The original n8n.io author was not confidently matched. Opt-out is explicit. No SMS credential is required to run the fixture.',
    deploy:'Connect Cal.com on the live branch after you verify the webhook. Honour STOP by writing the number to your suppression list before any reminder cadence runs.',
    impact:'Example only: a held booking instead of a double-booked slot. Not a clinic’s show-rate.',
    ...cc({ templateTitle:'Handling Appointment Leads and Follow-up With Twilio, Cal.com and AI', templatePath:'Other_Integrations_and_Use_Cases/Handling Appointment Leads and Follow-up With Twilio, Cal.com and AI.json', sourceSlug:'appointment-leads-twilio-calcom', author:null, authorNote:'n8n.io search did not return a confident title match.' })
  },
  {
    num:'16', slug:'16-document-qa-assistant', title:'Document Extraction and Q&A Assistant', category:'Documents', shape:'agent',
    webhook:'khin-16-document-qa-assistant',
    credential:'16 Embeddings or LLM (Header Auth)',
    services:['Qdrant Cloud free','Gemini or Mistral free tier','Google Drive'],
    problem:'An extractor that returns an invoice number it did not see in the text will poison the ledger.',
    approach:'Invoice id and total are regular expressions over the text you send. A grounded flag checks that the invoice id and the printed total actually occur in that text. Page and citation fields are ready for a later chunker.',
    changes:'Rewritten from jimleuk’s “Build a Financial Documents Assistant using Qdrant and Mistral.ai” (n8n.io/workflows/2335). The demo does not embed files and does not read a local disk trigger.',
    deploy:'Replace the regex step with your parser if you need line items. Keep the grounded check on whatever the model returns. Re-ingest with the invoice id as the key.',
    impact:'Example only: a total that matches the page. Not an accounts-payable saving from a client.',
    ...cc({ templateTitle:'Build a Financial Documents Assistant using Qdrant and Mistral.ai', templatePath:'AI_Research_RAG_and_Data_Analysis/Build a Financial Documents Assistant using Qdrant and Mistral.ai.json', sourceSlug:'financial-docs-qdrant-assistant', author:'Jimleuk (n8n.io jimleuk)', authorUrl:'https://n8n.io/workflows/2335', authorNote:'Exact title match on n8n.io template 2335.' })
  },
  {
    num:'17', slug:'17-whatsapp-lead-router', title:'WhatsApp Support and Lead Router', category:'Support', shape:'policy',
    webhook:'khin-17-whatsapp-lead-router',
    credential:'17 WhatsApp Cloud API (Header Auth)',
    services:['Meta WhatsApp Cloud API test number','Supabase','Google Sheets','Slack'],
    problem:'A WhatsApp bot that replies to “free money” the same way it replies to “where is my order” wastes agents and can spam people.',
    approach:'Order language routes to the orders queue. Giveaway language is spam and opens the gate. send is always false in the result, so the demo does not message anyone. Business hours are recorded when you pass localHour.',
    changes:'Rewritten from the Meta Cloud API qualification template whose notes link to finamatik.com/work/whatsapp-lead-agent. The n8n.io user was not confidently matched. HMAC-style provider verification belongs in front of this workflow in production; the demo router assumes the body is already your normalized message.',
    deploy:'Verify Meta’s signature before this workflow. Use a template message outside the 24-hour window. Write the handoff to Slack rather than auto-replying to spam.',
    impact:'Example only: spam held back from the orders queue. Not a WhatsApp conversion rate.',
    ...cc({ templateTitle:'Qualify WhatsApp leads with an AI agent on the Meta Cloud API with handoff and follow-ups', templatePath:'WhatsApp/Qualify WhatsApp leads with an AI agent on the Meta Cloud API with handoff and follow-ups.json', sourceSlug:'whatsapp-lead-qualification-meta-cloud', author:'Finamatik (named in the template notes)', authorUrl:'https://finamatik.com/work/whatsapp-lead-agent', authorNote:'The export links to Finamatik. A specific n8n.io user was not confidently matched.' })
  },
  {
    num:'18', slug:'18-telegram-assistant', title:'Telegram Personal and Business Assistant', category:'AI agents', shape:'agent',
    webhook:'khin-18-telegram-assistant',
    credential:'18 Telegram Bot (Header Auth)',
    services:['Telegram Bot API','Supabase','Gemini or Groq free'],
    problem:'A bot that treats every slash command as allowed will run status lookups for strangers.',
    approach:'The message is split into a command and an id. Only /status and /help are allowed. An optional chatId must match allowChatId when you send one. Memory is not written in the demo.',
    changes:'Rewritten from joe’s long-term-memory Telegram agent (n8n.io/workflows/2872). Google Docs and OpenAI nodes from the upstream file are not on the demo path. The allow-list is explicit.',
    deploy:'Set the bot token as the named credential. Restrict chat ids. Add Postgres memory on the live branch after the command gate.',
    impact:'Example only: a bot that refuses unknown commands. Not a user-count claim.',
    ...cc({ templateTitle:'AI Agent Chatbot + LONG TERM Memory + Note Storage + Telegram', templatePath:'Telegram/🤖🧠 AI Agent Chatbot + LONG TERM Memory + Note Storage + Telegram.json', sourceSlug:'telegram-agent-long-term-memory', author:'joe', authorUrl:'https://n8n.io/workflows/2872', authorNote:'Title match on n8n.io template 2872.' })
  },
  {
    num:'19', slug:'19-translation-quality-gate', title:'Translation Quality Gate', category:'Content', shape:'policy',
    webhook:'khin-19-translation-quality-gate',
    credential:'19 Translation API (Header Auth)',
    services:['Gemini or Groq free','Google Sheets'],
    problem:'A translation that drops {name} will ship a broken string, even if the sentence reads well.',
    approach:'In-house. Placeholder tokens are extracted, sorted and compared. An optional glossary must appear in the translation. The gate opens when either check fails. No machine-translation vendor is called in the demo.',
    changes:'No community workflow was copied. The original portfolio comparison is kept and extended with a glossary check and a rough length-ratio score.',
    deploy:'Run this gate after your translator and before you write strings to the product. Do not auto-publish a failed gate.',
    impact:'Example only: one saved placeholder in a UI string. Not a localization-budget figure.',
    license:'original', licenseUrl:null, collection:null, collectionUrl:null, copyright:'Copyright (c) 2026 Khin Mg San',
    templateTitle:null, templatePath:null, sourceSlug:null, author:'Khin Mg San', authorUrl:null,
    authorNote:'In-house. No permissive community template was copied.'
  },
  {
    num:'20', slug:'20-website-monitoring', title:'Website and Information Monitoring Alerts', category:'Ops', shape:'monitor',
    webhook:'khin-20-website-monitoring',
    credential:'20 Alert channel (Header Auth)',
    services:['Jina Reader free key','Slack','Telegram','Google Sheets'],
    problem:'A 503 and a slow 200 are both incidents, but paging on every repeat of the same 503 will wake people for nothing.',
    approach:'Alert is true when status is 500 or more, or latency is over 1000 ms. Severity is critical, warning, or ok. If the previous alert had the same severity, flapSuppressed is true and the gate stays quiet.',
    changes:'Rewritten from dataki’s Jina and Slack monitoring template (n8n.io/workflows/2799). The demo accepts a probe result you already measured. It does not scrape a site. The live branch is the alert channel.',
    deploy:'Probe your URL in a separate step or on the live branch, then post status and latency here. Route critical alerts to Slack or Telegram. Store the dedupe key so the next run can suppress flaps.',
    impact:'Example only: one page instead of five for the same outage. Not an uptime SLA from a hosted client.',
    ...cc({ templateTitle:'AI-Powered Information Monitoring with OpenAI, Google Sheets, Jina AI and Slack', templatePath:'Slack/AI-Powered Information Monitoring with OpenAI, Google Sheets, Jina AI and Slack.json', sourceSlug:'info-monitoring-jina-slack', author:'dataki', authorUrl:'https://n8n.io/workflows/2799', authorNote:'Title match on n8n.io template 2799.' })
  },
  {
    num:'21', slug:'21-seo-research-agent', title:'SEO Research and Reporting Agent', category:'Research', shape:'agent',
    webhook:'khin-21-seo-research-agent',
    credential:'21 Search Console (Header Auth)',
    services:['Google Search Console API','Supabase','Gemini free','Telegram'],
    problem:'Sorting a keyword array in place changes the caller’s data, and a text-to-SQL tool without a LIMIT is one bad prompt away from a full table scan.',
    approach:'Priority is volume divided by difficulty plus one, sorted on a copy. If you also send a query, it must be a single SELECT with a numeric LIMIT and no comment or write keyword. Anything else is rejected and the gate opens.',
    changes:'Rewritten from dataki’s Search Console agent (n8n.io/workflows/2541). The demo does not connect to Google. The SQL guard is the piece Khin added in front of any future read-only tool.',
    deploy:'Export Search Console into Postgres, then ask questions through the guard. Keep the database user read-only anyway. The guard is not a substitute for database permissions.',
    impact:'Example only: a keyword order you can explain. Not an organic-traffic result.',
    ...cc({ templateTitle:'AI Agent to chat with you Search Console Data, using OpenAI and Postgres', templatePath:'OpenAI_and_LLMs/AI Agent to chat with you Search Console Data, using OpenAI and Postgres.json', sourceSlug:'search-console-sql-agent', author:'dataki', authorUrl:'https://n8n.io/workflows/2541', authorNote:'Title match on n8n.io template 2541.' })
  },
  {
    num:'22', slug:'22-ecommerce-support-shipment', title:'E-commerce Support and Shipment Tracking', category:'Commerce', shape:'monitor',
    webhook:'khin-22-ecommerce-support-shipment',
    credential:'22 Carrier API (Header Auth)',
    services:['WooCommerce test store','Gemini free','17track or AfterShip free tier','Supabase'],
    problem:'A delayed parcel needs a person, but the demo must not text the customer just because a fixture says the shipment is late.',
    approach:'Escalate is true when status is delayed and daysLate is at least 2. notify stays false unless the payload sets allowNotify. The original portfolio expectation notify:false is preserved. Carrier, tracking and order id are optional context.',
    changes:'The shipment rule comes from Khin’s earlier portfolio logic. The support-and-tracking framing follows the WooCommerce support-agent template in the Enes Cingoz collection; that template’s n8n.io author was not confidently matched, so the collection and title are credited without a guessed username. DHL-specific calls were not copied. Customer notification is off.',
    deploy:'Normalize carrier webhooks into status and daysLate. Turn on allowNotify only after a person has approved the message template. Mask emails before they hit the log.',
    impact:'Example only: a late parcel raised to a queue. Not a delivery-rate claim.',
    ...cc({ templateTitle:'AI-powered WooCommerce Support-Agent', templatePath:'OpenAI_and_LLMs/AI-powered WooCommerce Support-Agent.json', sourceSlug:'woocommerce-support-agent', author:null, authorNote:'n8n.io search did not return a confident title match for the WooCommerce support agent. Shipment rules also include Khin’s original portfolio logic.' })
  },
  {
    num:'23', slug:'23-knowledge-base-sync', title:'Knowledge Base Sync (Notion to pgvector)', category:'Data', shape:'quality',
    webhook:'khin-23-knowledge-base-sync',
    credential:'23 Notion or Supabase (Header Auth)',
    services:['Notion free','Supabase pgvector','Gemini embeddings free tier'],
    problem:'Re-embedding every page on every run is slow, and a remote page that moved forward a version should not be ignored.',
    approach:'A remote row is upserted when no local row has the same id and a version greater than or equal to it. Local ids missing remotely are listed as removed. Chunk hashes are derived from the id so a later embed step can skip duplicates.',
    changes:'Rewritten from octionic’s “Upsert huge documents in a vector store with Supabase and Notion” (n8n.io/workflows/2568). The demo does not call Notion. Removal handling is explicit.',
    deploy:'Store last_edited_time as version. Run the live branch to embed only the upsert ids. Delete vectors for removed ids.',
    impact:'Example only: two pages marked for embed instead of the whole workspace. Not a search-quality score.',
    ...cc({ templateTitle:'Upsert huge documents in a vector store with Supabase and Notion', templatePath:'Notion/Upsert huge documents in a vector store with Supabase and Notion.json', sourceSlug:'notion-supabase-vector-upsert', author:'octionic', authorUrl:'https://n8n.io/workflows/2568', authorNote:'Exact title match on n8n.io template 2568.' })
  },
  {
    num:'24', slug:'24-employee-onboarding-helpdesk', title:'Employee Onboarding and Helpdesk Bot', category:'HR', shape:'approval',
    webhook:'khin-24-employee-onboarding-helpdesk',
    credential:'24 Helpdesk model (Header Auth)',
    services:['Telegram','Supabase','Groq speech-to-text free tier','Sheets'],
    problem:'A new developer should not receive repository access because a bot listed the task. Someone has to approve it.',
    approach:'Everyone gets HR paperwork and security training. Developers also get a repository-access review task. approval is true and the gate holds the checklist. Access is not granted in the demo.',
    changes:'Rewritten from occult’s “HR & IT helpdesk chatbot with audio transcription” (n8n.io/workflows/2752). Audio transcription is not executed here. The checklist is deterministic and the manager gate is mandatory for the access task.',
    deploy:'Track checklist state in Postgres. Send the held list to a manager. Only their approval should call your IdP.',
    impact:'Example only: a standard first-day list. Not an HRIS time-to-productivity figure.',
    ...cc({ templateTitle:'HR & IT Helpdesk Chatbot with Audio Transcription', templatePath:'HR_and_Recruitment/HR & IT Helpdesk Chatbot with Audio Transcription.json', sourceSlug:'hr-it-helpdesk-audio', author:'occult', authorUrl:'https://n8n.io/workflows/2752', authorNote:'Exact title match on n8n.io template 2752.' })
  },
  {
    num:'25', slug:'25-visual-regression-pipeline', title:'Software Test and Visual Regression Pipeline', category:'Engineering', shape:'monitor',
    webhook:'khin-25-visual-regression-pipeline',
    credential:'25 Vision or tracker (Header Auth)',
    services:['GitHub Actions free','Gemini vision free tier','Linear free','Google Drive'],
    problem:'A pipeline that deploys when one named test failed, or when a screenshot drifted past the threshold, ships a broken build.',
    approach:'deploy is true only when every test passes and an optional pixelDiff is not above the threshold (default 0.02). Failed names are listed. A single failure is marked as a flaky-retry candidate, not as an automatic rerun.',
    changes:'Rewritten from jimleuk’s “Visual Regression Testing with Apify and AI Vision Model” (n8n.io/workflows/2419). Apify is not called. The demo takes test results you already have. Issue creation stays off.',
    deploy:'Have GitHub Actions post the test JSON here. Open a Linear or GitHub issue on the live branch only when the gate says the build is blocked.',
    impact:'Example only: a blocked deploy when integration is red. Not a defect-escape rate.',
    ...cc({ templateTitle:'Visual Regression Testing with Apify and AI Vision Model', templatePath:'AI_Research_RAG_and_Data_Analysis/Visual Regression Testing with Apify and AI Vision Model.json', sourceSlug:'visual-regression-ai-vision', author:'Jimleuk (n8n.io jimleuk)', authorUrl:'https://n8n.io/workflows/2419', authorNote:'Exact title match on n8n.io template 2419.' })
  },
  {
    num:'26', slug:'26-security-alert-triage', title:'Security Alert Triage and Enrichment', category:'Security', shape:'approval',
    webhook:'khin-26-security-alert-triage',
    credential:'26 Tracker (Header Auth)',
    services:['Qdrant Cloud free','Gemini free','Linear or GitHub Issues','Slack'],
    problem:'An automated response that isolates a host because a score was high can take down production. Triage should stop at a recommendation.',
    approach:'Severity at least 8 on a critical asset is P1, otherwise P2. humanReview is always true. containmentBlocked stays true unless the payload already has humanApproved. A demo MITRE id is attached for the ticket text. Detail text is redacted.',
    changes:'Rewritten from djangelic’s SIEM enrichment template (n8n.io/workflows/2840). Zendesk and live Qdrant calls are not in the demo. Fixtures are synthetic. This workflow does not perform containment.',
    deploy:'Send alerts from your own collector. Open a ticket on the live branch. Do not connect a firewall action to this graph.',
    impact:'Example only: a P1 label for a person to read. Not a detection-rate claim. Defensive use only.',
    ...cc({ templateTitle:'Automate SIEM Alert Enrichment with MITRE ATT&CK, Qdrant & Zendesk in n8n', templatePath:'Other_Integrations_and_Use_Cases/Automate SIEM Alert Enrichment with MITRE ATT&CK, Qdrant & Zendesk in n8n.json', sourceSlug:'siem-alert-enrichment-mitre', author:'djangelic', authorUrl:'https://n8n.io/workflows/2840', authorNote:'Title match on n8n.io template 2840.' })
  },
  {
    num:'27', slug:'27-mcp-tool-policy-gateway', title:'MCP and Tool Policy Gateway', category:'Security', shape:'policy',
    webhook:'khin-27-mcp-tool-policy-gateway',
    credential:'27 Tool gateway (Header Auth)',
    services:['n8n webhook','Supabase','Slack'],
    problem:'A tool gateway that allows every function name, or that accepts a replayed signature, is an open door in front of an agent.',
    approach:'Only search_jobs and get_job are on the allow-list. If a signature and signedAt are present, they must match HMAC-SHA256 of signedAt.tool using MCP_HMAC_SECRET, or the demo secret when that env var is unset, and the timestamp must be within five minutes. Unknown tools are denied. The demo secret is not a production key.',
    changes:'Rewritten from “Signed Webhook HMAC Guard with Timestamp Window”. The original author was not confidently matched. HMAC is pure JavaScript so the Code-node sandbox does not need Node’s crypto module. Forged signatures were tested offline.',
    deploy:'Set MCP_HMAC_SECRET and remove the demo fallback by setting the secret before you expose the webhook. Put this gate in front of any MCP or tool dispatcher. Deny by default.',
    impact:'Example only: a forged signature rejected in a fixture. Not a pentest result.',
    ...cc({ templateTitle:'Signed Webhook HMAC Guard with Timestamp Window', templatePath:'Other_Integrations_and_Use_Cases/Signed Webhook HMAC Guard with Timestamp Window.json', sourceSlug:'signed-webhook-hmac-guard', author:null, authorNote:'n8n.io search returned other HMAC templates with different titles. Those authors are not credited.' })
  },
  {
    num:'28', slug:'28-ai-model-router', title:'AI Model Router with Fallback and Cost Log', category:'AI agents', shape:'monitor',
    webhook:'khin-28-ai-model-router',
    credential:'28 LLM API (OpenAI-compatible)',
    services:['Gemini free','Groq free','OpenRouter free models','Supabase'],
    problem:'A router that sends every prompt to a paid model will burn a budget, and a failed 429 should have a named fallback instead of a silent stop.',
    approach:'Tier is premium only when complexity is above 5 and budget is at least 0.1. Otherwise it is economy. forcePaid with a budget under 0.1 is blocked and no model name is chosen. The cost log in the demo is zero because no model is called. The HTTP step is the mock, and its error path is the fallback signal.',
    changes:'Rewritten from “Claude Smart Webhook AI Router” in the Enes Cingoz collection. The upstream file called Anthropic with an env key and no error branch. This version does not call Anthropic and does not put a key in the JSON. The original author was not confidently matched on n8n.io.',
    deploy:'Point the live credential at Groq, Gemini’s OpenAI-compatible endpoint, or an OpenRouter free model. Log tokens when you turn that branch on. Keep the budget ceiling.',
    impact:'Example only: an economy route for a simple prompt. Not a token-bill from a production app.',
    ...cc({ templateTitle:'Claude Smart Webhook AI Router', templatePath:'OpenAI_and_LLMs/Claude Smart Webhook AI Router.json', sourceSlug:'ai-model-router-webhook', author:null, authorNote:'n8n.io search did not return a confident title match.' })
  },
  {
    num:'29', slug:'29-construction-project-tracker', title:'Construction Project Tracker and Photo Reports', category:'Ops', shape:'monitor',
    webhook:'khin-29-construction-project-tracker',
    credential:'29 Sheets or Drive (Header Auth)',
    services:['Telegram','Google Drive or Sheets','Supabase','Gemini vision free tier'],
    problem:'A site report that only lives in a giant sheet is hard to escalate when progress is behind plan and the budget is thin.',
    approach:'Schedule variance is actual minus planned. Budget remaining is budget minus spent. Review is true when actual is below planned, which matches the original portfolio rule for these percent-style fixtures. Photo notes are redacted and not sent to a vision model in the demo.',
    changes:'The numbers follow Khin’s original tracker. The photo-report framing is adapted from DataDrivenConstruction’s MIT project (111 nodes in the upstream file). Those nodes were not copied. The graph here is a small, testable design instead of a modularised dump of the 111-node original.',
    deploy:'Post weekly actuals from a sheet. Escalate on the live branch to Telegram when review is true and budget remaining is negative. Keep photos in Drive, not in the workflow JSON.',
    impact:'Example only: a variance of -15 points flagged for review. Not a project-cost saving from a job site.',
    ...mit({ collection:'datadrivenconstruction/Project-management-n8n-with-task-management-and-photo-reports', collectionUrl:'https://github.com/datadrivenconstruction/Project-management-n8n-with-task-management-and-photo-reports', copyright:'Copyright (c) 2025 DataDrivenConstruction', templateTitle:'Project-management-n8n-with-task-management-and-photo-reports', templatePath:'Project-management-n8n-with-task-management-and-photo-reports .json', sourceSlug:'construction-project-photo-reports', author:'DataDrivenConstruction', authorUrl:'https://github.com/datadrivenconstruction/Project-management-n8n-with-task-management-and-photo-reports', authorNote:'Tier A: repository owner. The runnable workflow is a rewrite, not the 111-node export.' })
  },
  {
    num:'30', slug:'30-workflow-health-monitor', title:'Enterprise Workflow Health Monitor', category:'Ops', shape:'monitor',
    webhook:'khin-30-workflow-health-monitor',
    credential:'30 n8n API (Header Auth)',
    services:['n8n API on your own instance','Telegram or Slack','Supabase'],
    problem:'Dividing a queue by zero workers produces a nonsense scale flag, and three failures should be an incident a person can see.',
    approach:'workers must be greater than zero or the payload is rejected. scaleReview is queue/workers above 5. incident is failed at least 3. Severity is page, ticket, or ok. Self-heal is false in the demo so this monitor does not restart executions by itself.',
    changes:'Rewritten from “n8n Silent Workflow Check”, whose notes link to duskwatch.me. The n8n.io author was not confidently matched. The original portfolio divide-by-zero case is now a validation error. The shared error-handler workflow is the other half of this design.',
    deploy:'Poll your n8n API on the live branch and map counts into queue, failed and workers. Page only on severity page. Do not turn on self-heal until you have tested it on a staging instance.',
    impact:'Example only: a clear incident flag when three runs fail. Not an uptime percentage for a company.',
    ...cc({ templateTitle:'n8n Silent Workflow Check', templatePath:'devops/n8n Silent Workflow Check.json', sourceSlug:'n8n-silent-workflow-check', author:null, authorNote:'The export links to duskwatch.me. n8n.io search did not confidently match that title to a user, so no person is named.' })
  },
  {
    num:'31', slug:'31-restaurant-voice-ordering', title:'Restaurant Voice Ordering Agent', category:'Voice', shape:'agent',
    webhook:'khin-31-restaurant-voice-ordering',
    credential:'31 Voice or LLM (Header Auth)',
    services:['ElevenLabs free tier','Gemini or Groq free','Google Sheets','Telegram'],
    problem:'A phone agent that adds a nut cake to the ticket after the caller declared a nut allergy is a safety failure, and it should not fire the kitchen printer by itself.',
    approach:'Menu names found in the utterance become lines. Declared allergies refuse those items with a reason. An empty ticket sets handoff. sendToKitchen is always false until a person or a later approved step says otherwise.',
    changes:'New project for this portfolio, rewritten from n3witalia’s ElevenLabs restaurant voice template (n8n.io/workflows/2846). The widget script and OpenAI calls were not copied. Allergen refusal and the kitchen hold are Khin’s additions.',
    deploy:'Put the voice provider on the live branch. Keep the allergy list on the caller profile. Alert the kitchen in Telegram only after the hold is cleared.',
    impact:'Example only: a two-pizza ticket with the nut cake left off. Not a restaurant’s order volume.',
    ...cc({ templateTitle:'AI Voice Chatbot with ElevenLabs & OpenAI for Customer Service and Restaurants', templatePath:'OpenAI_and_LLMs/AI Voice Chatbot with ElevenLabs & OpenAI for Customer Service and Restaurants.json', sourceSlug:'voice-agent-elevenlabs-restaurant', author:'n3witalia', authorUrl:'https://n8n.io/workflows/2846', authorNote:'Title match on n8n.io template 2846.' })
  },
  {
    num:'32', slug:'32-spend-approval-escalation', title:'Spend Approval with Escalation', category:'Finance', shape:'approval',
    webhook:'khin-32-spend-approval-escalation',
    credential:'32 Slack or Sheets (Header Auth)',
    services:['Slack free','Google Sheets','Supabase'],
    problem:'A 1200-dollar software request should not auto-approve, and a single approver is a weak control at that amount.',
    approach:'Under 200 auto-approves. From 200 to under 1000 the manager is pending. At 1000 and above the director is pending and fourEyes is true. Out-of-office switches the approver name to a deputy. The demo does not post to Slack.',
    changes:'New project for this portfolio, rewritten from the spend-routing template whose notes link to finamatik.com/work/approval-workflow. The n8n.io user was not confidently matched. Thresholds and the four-eyes flag are explicit and tested with a 40-dollar auto-approve edge.',
    deploy:'Store the policy table in Sheets or Postgres if the thresholds change. Connect Slack buttons on the live branch. Write an append-only audit row for every decision, including auto-approvals.',
    impact:'Example only: a 1200-dollar request held for two people. Not a procurement saving from a company.',
    ...cc({ templateTitle:'Route spend requests to approvers by threshold with deputies, reminders and escalation', templatePath:'Other_Integrations_and_Use_Cases/Route spend requests to approvers by threshold with deputies, reminders and escalation.json', sourceSlug:'spend-approval-escalation', author:'Finamatik (named in the template notes)', authorUrl:'https://finamatik.com/work/approval-workflow', authorNote:'The export links to Finamatik. A specific n8n.io user was not confidently matched.' })
  }
];

const bySlug = {};
for (const project of projects) bySlug[project.slug] = project;

module.exports = { projects, bySlug };
