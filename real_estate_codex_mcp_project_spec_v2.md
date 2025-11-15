# Real-Estate AI Assistant (Codex + MCP) – Technical Design Spec (v2, with 3rd-Party Checklist)

## 1. Project Overview

### 1.1 Purpose

Build a single-tenant AI assistant for a real-estate agent that:

- Captures and qualifies leads via chat (web + future voice).
- Notifies the agent instantly via email (and optionally SMS).
- Helps book appointments through calendar integration.
- Answers FAQs based on a curated knowledge base.
- Provides an internal “employee bot” for drafting emails, texts, and content.
- Is orchestrated via OpenAI **Codex** using **MCP** tools, with optional integration of **Hugging Face** models and future **voice** support.

This document is meant to be sufficient for an experienced engineer to start implementation in Codex with MCP and a small backend. The initial deployment targets **Chuck Harlan**, a high-end residential agent focused on **Oahu, Hawaii**, with messaging optimized for luxury buyers and sellers (generally ≥ $1M price points).

### 1.2 Non-goals (for initial version)

- Multi-tenant SaaS dashboard.
- Full CRM replacement.
- Native mobile apps.
- Deep MLS/IDX integration (can be added later).

### 1.3 Opinionated 3rd-Party Stack (MVP)

This spec **chooses concrete providers** for the MVP, which can be swapped later if needed:

- **LLM Orchestration**
  - OpenAI (primary LLM inside Codex).
- **Secondary Models / Extra Capabilities**
  - Hugging Face Inference API (optional but recommended for future work).
- **Email / Notifications**
  - SendGrid (transactional email). Alternatives: SES, Postmark.
- **Database**
  - Managed Postgres (e.g., Supabase, Neon, RDS). Exact vendor is not critical; interface is standard Postgres.
- **Calendar / Scheduling**
  - Calendly (public booking link) for MVP.
  - Google Calendar (via service account) if direct event creation is implemented.
- **Hosting / Runtime**
  - MCP servers + backend: container-friendly host (e.g., Fly.io, Render, Railway, or your existing infra).
  - Static frontend: same platform or any static hosting (Netlify, Vercel, S3 + CloudFront, etc.).

All 3rd-party vendors can be changed, but for clarity this document assumes **OpenAI + Hugging Face + SendGrid + Postgres + Calendly + Google Calendar**.

---

## 2. High-level Architecture

### 2.1 Logical components

1. **Codex Orchestrator**
   - Hosts the primary chat logic and reasoning.
   - Calls MCP tools for data access and side effects.
   - Manages conversation state / lead state.

2. **MCP Servers (Tools Layer)**
   - **Lead DB MCP**: store and retrieve leads (Postgres).
   - **Lead Scoring MCP**: calculate lead score + category from structured data.
   - **Email MCP**: send notification emails via SendGrid.
   - **Calendar MCP** (initially optional): generate Calendly links and optionally book Google Calendar events.
   - **Hugging Face MCP**: call HF models for specialized tasks (e.g., long-form drafting, translation, STT/TTS).
   - **Knowledge Base MCP**: RAG-style search over FAQ / docs.
   - **Voice MCP** (future): STT and TTS endpoints via HF or other providers.

3. **Backend Service (HTTP)**
   - Thin FastAPI/Express service providing:
     - Webhook endpoints (if needed) for MCP tools.
     - Audio upload and streaming endpoints for voice.
     - Optional admin endpoints for the agent (view leads, logs, etc.).

4. **Frontend**
   - **Public chat widget/page** embedded into the agent’s website.
   - **Internal “employee bot” page** (simple password/auth).
   - Future: voice-enabled UI (mic button, audio playback).

5. **External Services**
   - OpenAI (primary LLM for orchestration).
   - Hugging Face (optional models + STT/TTS).
   - SendGrid (email provider).
   - Postgres (managed DB).
   - Calendly + Google Calendar.
   - Hosting platform for backend + MCP servers.

**Hosting assumption**: Package MCP servers + backend into containers and deploy on AWS (ECS/Fargate or EKS) or Azure (Container Apps or AKS). Both clouds provide cost-effective hobby tiers plus straightforward scale-up if the solution expands to additional agents. Static frontend artifacts can be served from the same cloud (S3+CloudFront or Azure Storage+CDN).

---

## 3. Third-Party Accounts & Secrets Checklist

This section lists the concrete accounts and secrets required to implement the MVP as described.

### 3.1 Accounts to create / configure

1. **OpenAI**
   - Purpose: Primary LLM inside Codex (chat, reasoning, lead flow orchestration).
   - Needed:
     - Organization and project (per OpenAI standard).
     - API key for server-side calls (if any outside Codex).

2. **Hugging Face**
   - Purpose: Optional secondary models, RAG helpers, and future STT/TTS.
   - Needed:
     - Hugging Face account.
     - Inference API / access token.

3. **SendGrid (Email Provider)**
   - Purpose: Transactional emails to the agent (lead notifications) and possibly later to leads.
   - Needed:
     - SendGrid account.
     - Verified sending domain or single sender.
     - API key with permission to send mail.

4. **Postgres Provider (e.g., Supabase / Neon / RDS)**
   - Purpose: Persistent storage for leads and logs.
   - Needed:
     - Postgres instance/database.
     - Connection string (host, port, db, username, password, SSL mode).
     - Optionally, connection string for read-only replicas later.
    - Recommendation: start with AWS Aurora Serverless v2 (Postgres) or Azure Database for PostgreSQL Flexible Server using a burstable tier (<$50/mo) and grow vertically as new agents onboard.

5. **Calendly**
   - Purpose: Simple public scheduling for intro calls / showings.
   - Needed:
     - Calendly account for the agent.
     - Event types set up (e.g., “Intro Call”, “Showing”).

6. **Google Workspace / Google Calendar**
   - Purpose: Direct event creation (optional enhancement).
   - Needed:
     - Google account with calendar access.
     - Service account + OAuth credentials if doing server-side event insertion.

7. **Hosting / Runtime Provider**
   - Purpose: Run MCP servers and backend.
   - Needed:
     - Account with chosen host (e.g., Fly.io, Render, Railway, etc.).
     - Deployment access (CLI/API tokens).

8. **Static Hosting (optional if not reusing main site host)**
   - Purpose: Serve chat widget script and internal employee bot UI.
   - Needed:
     - Account with Vercel/Netlify/S3/etc. if not deploying as part of main app.

### 3.2 Environment variables / secrets (MVP set)

At minimum, the runtime should support secure storage of:

- `OPENAI_API_KEY`
- `HF_API_TOKEN`
- `SENDGRID_API_KEY`
- `DATABASE_URL` (Postgres connection string)
- `AGENT_NAME`
- `AGENT_EMAIL`
- `AGENT_PRIMARY_REGIONS` (comma-separated)
- `AGENT_MIN_IDEAL_BUDGET` (numeric; set to `1000000` for Chuck)
- `CALENDLY_BASE_URL` (e.g., `https://calendly.com/agentname`)
- Optional (if using Google Calendar):
  - `GOOGLE_SERVICE_ACCOUNT_JSON` (or equivalent)
  - `GOOGLE_CALENDAR_ID`

### 3.3 Third-party setup tasks (owner action)

While engineering proceeds, the agent (or ops contact) should provision the following:

1. **SendGrid**: create account, add verified sending domain (e.g., `@chuckharlan.com`), generate API key with "Mail Send" scope, share securely.
2. **Calendly**: create agent profile, configure at least two event types (`intro-call`, `showing`), confirm base URL, and enable calendar connection.
3. **Google Workspace / Calendar**: enable Calendar API, create service account with delegated domain-wide authority, share JSON key + calendar ID dedicated to bookings.
4. **Postgres**: spin up target instance (Aurora Serverless v2 or Azure Flexible Server), create database + user, capture connection string, ensure TLS required.
5. **Hosting cloud**: ensure AWS or Azure account has IAM user/service principal able to deploy container workloads and store secrets.
6. **Domain / SSL**: confirm the domain for public widget (if separate from main site) so certificates and CNAMEs can be prepped.

---

## 4. Core Use Cases & Flows

### 4.1 Public lead capture & qualification

**Actors**: Website visitor, Agent, Codex, MCP tools

**Flow** (simplified):

1. Visitor opens chat widget on agent’s site.
2. Codex begins conversation with a greeting, then detects intent:
   - “I want to buy”, “I want to sell”, or general question.
3. If buying/selling intent detected, Codex enters **Lead Capture** mode and asks structured questions:
   - Are you looking to **buy**, **sell**, or both?
   - Which area/neighborhood are you interested in?
   - What’s your approximate budget / price range?
   - Are you pre-approved for a mortgage? (yes/no/unsure)
   - Timeline to move (0–3 months, 3–6 months, 6–12+ months).
     - Store responses as numeric `timeline_months` (midpoint in months: e.g., 0–3 → 2, 3–6 → 4, 6–12+ → 9) so scoring logic remains deterministic.
   - Any specific property of interest (address or link)?
   - Contact info: full name, email, phone.
4. Codex assembles a `Lead` object and calls:
   - `LeadScoringMCP.score_lead(lead)` → returns `{ score: number, category: "hot" | "warm" | "cold" }`.
   - `LeadDbMCP.store_lead(lead_with_score)` → persists to DB (Postgres).
   - `EmailMCP.send_agent_lead_notification(lead_with_score)` → emails the agent via SendGrid.
5. If `hot` or `warm`, Codex offers appointment booking:
   - For initial MVP: displays a Calendly link with instructions.
   - For advanced: calls `CalendarMCP.book_slot()` to create a Google Calendar event.
6. Codex confirms to user: “Thanks, I’ve sent your details to [Agent], and they’ll contact you soon.”

### 4.2 Public FAQ / general questions

**Goal**: Answer typical questions (services, areas covered, process, generic finance questions with disclaimers) and drive lead capture when appropriate.

1. Visitor asks a question (e.g., “How does the buying process work?”).
2. Codex:
   - Calls `KbMCP.search_kb(query)` for relevant documents/snippets.
   - Uses OpenAI (and optionally HF) to synthesize an answer, constrained by the KB.
   - Includes disclaimers for legal/financial topics and encourages speaking with the agent.
3. If user demonstrates buying/selling intent during Q&A, Codex transitions into **Lead Capture** flow.

### 4.3 Internal “employee bot”

**Goal**: Help the agent draft emails, texts, explanations, and summarize documents.

**Flows**:

1. Agent logs into internal page using lightweight auth: password + optional magic link (e.g., Clerk, Supabase Auth, or a custom password hashed + emailed link flow). Store creds in secret manager and restrict to Chuck until multi-agent support ships.
2. Agent selects task type (examples):
   - “Draft follow-up email to buyer” (provides lead info or free-text prompt).
   - “Summarize inspection report” (uploads PDF or pastes text).
   - “Write SMS confirming tomorrow’s showing.”
3. Codex:
   - May call `LeadDbMCP.get_lead_by_id()` to get context.
   - May call `KbMCP.search_kb(query)` for standard process info/templates.
   - Optionally uses `HfMCP.call_model()` for specialized text generation.
4. Codex returns a draft to the agent. No automatic send; the agent copy-pastes or manually triggers sending through usual tools.

### 4.4 Voice interaction (future)

**Goal**: Allow users to speak to the assistant and hear responses.

1. Frontend records short audio segments and POSTs them to `/api/stt`.
2. Backend stores audio (temporary) and calls `VoiceMCP.transcribe_audio(file_url)`.
3. Codex receives transcript as a text message and handles conversation normally.
4. For responses, Codex may call `VoiceMCP.speak_text(text, voice_id)`.
5. Backend returns audio URL to front-end, which plays it back.

---

## 5. Data Model

### 5.1 Lead entity

**Lead (core)**

```json
{
  "id": "uuid",
  "created_at": "ISO8601 datetime",
  "updated_at": "ISO8601 datetime",
  "source": "web_chat | internal | voice | other",
  "channel_metadata": {
    "page_url": "string",
    "user_agent": "string",
    "ip": "string"
  },
  "contact": {
    "full_name": "string",
    "email": "string",
    "phone": "string"
  },
  "intent": "buy | sell | both | unknown",
  "location": {
    "city": "string",
    "state": "string",
    "neighborhood": "string",
    "zip": "string"
  },
  "buying_details": {
    "budget_min": "number | null",
    "budget_max": "number | null",
    "timeline_months": "number | null (store numeric midpoint converted from bucket selection)",
    "preapproved": "yes | no | unsure | null",
    "property_of_interest": "string | null"
  },
  "selling_details": {
    "property_address": "string | null",
    "estimated_value": "number | null",
    "timeline_months": "number | null (same numeric midpoint conversion)"
  },
  "notes": "string",
  "score": "number",
  "category": "hot | warm | cold",
  "status": "new | contacted | in_progress | closed_won | closed_lost"
}
```

### 5.2 SQL schema (Postgres example)

```sql
CREATE TABLE leads (
    id UUID PRIMARY KEY,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    source TEXT NOT NULL,
    page_url TEXT,
    user_agent TEXT,
    ip TEXT,
    full_name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL,
    intent TEXT NOT NULL,
    city TEXT,
    state TEXT,
    neighborhood TEXT,
    zip TEXT,
    budget_min NUMERIC,
    budget_max NUMERIC,
    timeline_months INT,
    preapproved TEXT,
    property_of_interest TEXT,
    selling_address TEXT,
    selling_estimated_value NUMERIC,
    selling_timeline_months INT,
    notes TEXT,
    score INT,
    category TEXT,
    status TEXT NOT NULL DEFAULT 'new'
);

CREATE INDEX idx_leads_created_at ON leads (created_at);
CREATE INDEX idx_leads_score ON leads (score);
CREATE INDEX idx_leads_category ON leads (category);
```

### 5.3 Lead scoring rules (initial)

A deterministic rule-based function tuned for Chuck’s $1M+ clientele:

- Base: 10 points.
- Timeline (applies to buyer or seller timeline):
  - ≤ 3 months: +30
  - 3–6 months: +15
  - > 6 months: 0
- Buyer pre-approval:
  - yes: +20
  - unsure: +5
  - no: 0
- Buyer budget:
  - `budget_max ≥ AGENT_MIN_IDEAL_BUDGET` (env set to `1000000`): +20
  - otherwise but budget provided: +5 (still interested but sub-target)
- Seller property value (`selling_details.estimated_value`):
  - ≥ $2M: +30
  - $1M–$2M: +20
  - < $1M (but present): +5
- Seller urgency (timeline_months): same thresholds as buyer timeline for +30/+15/0.
- Location:
  - Inside primary service areas (Honolulu, Kailua, North Shore, Ko Olina): +10
  - Outside: 0

Category mapping:

- `score >= 60` → `hot`
- `40 <= score < 60` → `warm`
- `score < 40` → `cold`

---

## 6. MCP Tool Design

This section describes suggested MCP tools and their interfaces. Implementation can be in Python or Node; format below is conceptual.

### 6.1 Lead DB MCP

**Purpose**: Persist and retrieve lead data (via Postgres).

**Tools**:

1. `store_lead`
   - **Input**:
     ```json
     {
       "lead": { "...": "Lead object as above" }
     }
     ```
   - **Output**:
     ```json
     {
       "id": "uuid",
       "stored_at": "ISO8601"
     }
     ```

2. `get_lead_by_id`
   - **Input**:
     ```json
     { "id": "uuid" }
     ```
   - **Output**:
     ```json
     { "lead": { "...": "Lead object" } }
     ```

3. `list_recent_leads`
   - **Input**:
     ```json
     {
       "limit": 50,
       "category": "hot | warm | cold | any"
     }
     ```
   - **Output**:
     ```json
     { "leads": [ { "...": "Lead object" } ] }
     ```

Implementation detail: This MCP server should validate all fields, handle DB errors gracefully, and log operations.

### 6.2 Lead Scoring MCP

**Purpose**: Pure function to compute score + category.

**Tool**:

- `score_lead`
  - **Input**:
    ```json
    { "lead": { "...": "Partial lead data without score/category" } }
    ```
  - **Output**:
    ```json
    {
      "score": 73,
      "category": "hot"
    }
    ```

Codex should call `score_lead` before `store_lead`, then pass augmented lead to DB and Email tools.

### 6.3 Email MCP

**Purpose**: Send notification emails to the agent via SendGrid.

**Tool**:

- `send_agent_lead_notification`
  - **Input**:
    ```json
    {
      "lead": { "...": "Lead object with score/category" },
      "importance": "high | normal"
    }
    ```
  - **Behavior**:
    - Compose subject/body using templates and lead data.
    - Use SendGrid API to send email.
    - Log errors and return status.

  - **Output**:
    ```json
    {
      "status": "sent | failed",
      "provider_message_id": "string | null",
      "error": "string | null"
    }
    ```

### 6.4 Calendar MCP

**Purpose**: Generate Calendly links and optionally book Google Calendar events.

**Tools**:

1. `generate_calendly_link`
   - **Input**:
     ```json
     {
       "lead": { "...": "Lead object" },
       "event_type": "intro_call | showing | other"
     }
     ```
   - **Output**:
     ```json
     {
       "url": "https://calendly.com/agent/intro?name=...&email=..."
     }
     ```

2. `book_google_calendar_event` (optional):
   - **Input**:
     ```json
     {
       "lead": { "...": "Lead object" },
       "start_time": "ISO8601",
       "end_time": "ISO8601",
       "summary": "Buyer intro call",
       "location": "phone | zoom | address"
     }
     ```
   - **Output**:
     ```json
     {
       "status": "success | failed",
       "event_id": "string | null",
       "error": "string | null"
     }
     ```

### 6.5 Hugging Face MCP

**Purpose**: Call HF models for specific tasks, e.g., drafting long emails, translation, STT, TTS.

**Tool**:

- `call_hf_model`
  - **Input**:
    ```json
    {
      "model": "string",
      "task": "text-generation | chat-completion | translation | summarization",
      "input": "string",
      "params": {
        "max_new_tokens": 512,
        "temperature": 0.7
      }
    }
    ```
  - **Output**:
    ```json
    {
      "output": "string",
      "raw": { "provider_response": "..." }
    }
    ```

Codex remains the “brain”; HF is used as a helper model when appropriate.

### 6.6 Knowledge Base MCP

**Purpose**: RAG-style search over the agent’s FAQ / docs / templates.

**Tools**:

1. `search_kb`
   - **Input**:
     ```json
     {
       "query": "How does the buying process work?",
       "top_k": 5
     }
     ```
   - **Output**:
     ```json
     {
       "results": [
         {
           "id": "doc-123",
           "score": 0.82,
           "snippet": "For home buyers, the process typically starts with..."
         }
       ]
     }
     ```

2. `get_kb_doc`
   - **Input**:
     ```json
     { "id": "doc-123" }
     ```
   - **Output**:
     ```json
     {
       "id": "doc-123",
       "title": "Buying Process Overview",
       "content": "Full document text..."
     }
     ```

Index creation / updates:
- External script to embed and store documents (e.g., in a simple vector store).
- MCP just exposes query + fetch APIs.

**KB seed checklist for Chuck Harlan** (owner-provided docs):

- Elevator pitch + bio emphasizing Oahu luxury expertise.
- Neighborhood spotlights for primary service areas (e.g., Honolulu, Kailua, North Shore) with typical price ranges.
- Buyer journey overview, including financing/pre-approval expectations and Hawaii-specific nuances (escrow timelines, leasehold vs fee simple notes).
- Seller process outline (listing prep, marketing plan, average days on market for $1M+ homes).
- FAQ covering taxes, closing costs, military relocation assistance, and any unique policies.
- Showcase listings or case studies (public information only) to ground responses.

Updates can be handled by dropping new markdown/PDF files into a source bucket + re-running the embedding script; maintain a changelog so the MCP index can be refreshed periodically.

### 6.7 Voice MCP (future)

**Purpose**: STT + TTS via HF or other providers.

**Tools**:

1. `transcribe_audio`
   - **Input**:
     ```json
     {
       "audio_url": "https://.../file.wav",
       "language": "en"
     }
     ```
   - **Output**:
     ```json
     {
       "text": "Hi, I'm looking to buy a house in...",
       "confidence": 0.94
     }
     ```

2. `speak_text`
   - **Input**:
     ```json
     {
       "text": "Hi John, thanks for reaching out...",
       "voice_id": "default_female"
     }
     ```
   - **Output**:
     ```json
     {
       "audio_url": "https://.../tts-output.mp3"
     }
     ```

---

## 7. Codex-side Behavior & Prompting

### 7.1 System and developer prompts (conceptual)

**Public assistant**:

- Role: AI assistant for Chuck Harlan, a real-estate agent serving luxury buyers and sellers across Oahu, Hawaii.
- Capabilities:
  - Answer questions based only on knowledge base and safe reasoning.
  - Capture and qualify leads using structured questions.
  - Use MCP tools to score, store, and notify leads.
  - Never give legal or binding financial advice; recommend speaking directly with the agent.
- Behavior rules:
  - Prioritize collecting contact info only after user has shown basic intent.
  - Be concise and clear; avoid jargon with end-users.
  - Do not fabricate listing details if they aren’t in the KB.

**Internal employee bot**:

- Role: Personal assistant to Chuck Harlan (and eventually additional agents as the platform expands).
- Capabilities:
  - Draft emails, SMS, property descriptions, summaries of documents.
  - Use KB and lead DB for accurate personalization.
- Behavior rules:
  - Always output content in a form ready to be copy-pasted.
  - Avoid sending final binding legal language; keep it “friendly & professional.”

### 7.2 Tool use patterns

Codex should be prompted to:

- Use `score_lead` after collecting required lead fields.
- Use `store_lead` immediately after scoring.
- Use `send_agent_lead_notification` for every new lead, with `importance = "high"` for hot and `"normal"` otherwise.
- Use `search_kb` + `get_kb_doc` for non-trivial user questions before answering.
- Use `call_hf_model` primarily in the internal bot flow for longer drafting tasks.

---

## 8. Frontend Design (Minimal)

Reference implementation: React + Vite + Tailwind CSS for both widget and portal (lightweight, easy to theme for future agents).

### 8.1 Public chat widget

Integration options:

- Inline widget embedded via `<script>` tag and `<div id="re-chat-widget"></div>`.
- Simple design: small floating chat bubble that expands into a chat window.

Core requirements:

- Unauthenticated.
- Passes minimal context (page URL, maybe referrer).
- Talks to backend `/api/chat` endpoint, which forwards to Codex.

### 8.2 Internal employee bot UI

- Separate route (e.g., `/employee`) with simple login.
- Text area for instructions, optional lead selector, optional doc upload area.
- Shows model’s output and allows copying.

### 8.3 Voice (future)

- Mic button to start/stop recording.
- Sends audio blobs to `/api/stt`.
- Displays transcript and audio responses as available.

---

## 9. Security, Logging, and Error Handling

### 9.1 Security

- Use HTTPS for all traffic.
- Do not log raw secrets (API keys, passwords).
- PII (name, email, phone, budget, address) should be stored in DB with restricted access.
- Internal employee bot must be behind authentication; do not expose it publicly.

### 9.2 Logging

- Log tool invocations with:
  - Timestamp, tool name, minimal input/output metadata (no sensitive values when possible).
  - Error codes and stack traces on failure.
- Log lead life cycle events:
  - New lead created.
  - Lead updated (status change).
  - Emails sent (success/failure).

### 9.3 Error handling patterns

- If `LeadDbMCP.store_lead` fails:
  - Codex should apologize to the user generically but still assure that the agent will reach out (while an out-of-band email retry can be implemented).
- If `EmailMCP.send_agent_lead_notification` fails:
  - Log and optionally send a backup email or alert.
- If KB tools fail:
  - Codex answers using generic safe information and invites the user to talk directly to the agent.

---

## 10. Deployment Considerations

### 10.1 Environments

- **Dev**: local or small cloud instance; use test keys.
- **Prod**: cloud environment with:
  - Managed Postgres.
  - Deployed MCP servers (Docker, managed container service, or serverless).
  - Deployed backend (FastAPI/Express) behind HTTPS.
  - Static hosting for frontend (agent website or separate domain).

### 10.2 Configuration

- Environment variables as listed in section 3.2.
- Distinct secrets per environment (dev/prod).

### 10.3 Observability

- Basic metrics:
  - Leads per day/week.
  - Hot vs warm vs cold distribution.
  - Tool error rates.
- Optional: dashboard for the agent to review leads (can be minimal or deferred).

---

## 11. Future Enhancements

- MLS/IDX integration:
  - MCP tool for querying active listings by criteria.
- Multi-language support:
  - Use Hugging Face translation models via MCP.
- SMS integration:
  - Send SMS notifications to agent or auto-responses to leads (with strict guardrails).
- Full CRM sync:
  - MCP tool that pushes leads into HubSpot, Zoho, etc.
- Voice-first UX:
  - Activate the Voice MCP with Hugging Face STT/TTS endpoints once MVP demand justifies it.

---

## 12. Summary

This spec defines:

- The **architecture** (Codex orchestrator, MCP tools, backend, frontend).
- Concrete **3rd-party services** and required **accounts/secrets**.
- Core **flows** (lead capture, FAQ, internal assistant, voice future).
- The **data model** (Lead schema, SQL example).
- A set of **MCP tools** with clear inputs/outputs for DB, scoring, email, calendar, HF, KB, and voice.
- Operational basics: security, logging, error handling, deployment.

An engineer familiar with Codex, MCP, and a modern backend stack should be able to begin implementation directly from this document.
