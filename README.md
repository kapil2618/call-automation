# Synq - AI Voice Receptionist & Missed-Call Automation

Production voice automation pipeline for inbound call handling, real-time appointment booking, and structured post-call logging. Built to capture missed calls with sub-second voice turnaround (~500 ms response target), book directly into Google Calendar, and persist call transcripts and metadata in Supabase.

**Live deployment:** [call-automation-ochre.vercel.app](https://call-automation-ochre.vercel.app/)

---

## Problem & Scope

Service businesses lose high-intent leads when calls go unanswered or hit voicemail. Standard IVR menus increase hang-up rates, while manual callback workflows introduce hours of delay and unlogged context.

This system replaces voicemail with a low-latency conversational agent that:
1. Answers inbound calls and qualifies caller intent in natural speech.
2. Checks live availability and books appointments directly into Google Calendar.
3. Dispatches post-call webhooks through n8n to normalize and store full transcripts, call outcomes, and caller details in Supabase.
4. Exposes a web interface on Next.js for product demonstration, call triggers, and status visibility.

---

## System Architecture

```mermaid
flowchart LR
    Caller([Inbound Caller]) -->|PSTN / Web Call| Retell[Retell AI Voice Agent]
    Retell <-->|Tool Call: Availability & Booking| GCal[(Google Calendar API)]
    Retell -->|Post-Call Webhook| N8N[n8n Workflow Engine]
    N8N -->|Normalized Transcript & Metadata| Supa[(Supabase / PostgreSQL)]
    User([Web Visitor / Operator]) -->|HTTPS| Next[Next.js Frontend on Vercel]
    Next -->|API Routes / Edge Calls| Retell
    Next -->|Read Call Logs| Supa
```

### Component Responsibilities

| Layer | Technology | Responsibility |
| :--- | :--- | :--- |
| Frontend & API Surface | Next.js, TypeScript, Tailwind CSS | Landing interface, interactive demo trigger, and server-side API handlers deployed on Vercel. |
| Telephony & Voice Runtime | Retell AI | Speech-to-text, LLM turn-taking, interruption handling, and text-to-speech orchestration. |
| Workflow Orchestration | n8n | Decoupled webhook ingestion, payload transformation, retry logic, and downstream routing. |
| Scheduling | Google Calendar API | Live free/busy verification and event creation during active calls. |
| Persistence | Supabase (PostgreSQL) | Durable storage for call records, raw transcripts, extracted fields, and booking status. |

---

## Engineering Decisions & Trade-offs

* **Decoupled webhook processing via n8n instead of fat Next.js API routes:** Serverless functions have strict execution timeouts and limited retry visibility. Routing post-call webhooks through n8n isolates downstream failures (database blips or schema mismatches) from the live call path and makes payload replay trivial.
* **Managed voice orchestration over custom WebSocket pipelines:** Maintaining custom Twilio + STT + LLM + TTS streaming pipelines introduces jitter, barge-in bugs, and heavy operational overhead. Delegating real-time media streaming to Retell AI keeps median turn latency near 500 ms while focusing engineering effort on business logic and data reliability.
* **Relational storage in Supabase for post-call state:** Storing structured call metadata alongside raw transcripts in PostgreSQL supports clean auditing, idempotent upserts by `call_id`, and straightforward SQL reporting without introducing a separate document store.

---

## Reliability & Failure Modes

Voice pipelines fail silently if edge cases are ignored. Key operational considerations in this architecture:

* **Webhook Idempotency:** Retell AI and upstream providers may deliver duplicate post-call webhooks on network retries. Database writes should upsert on the unique `call_id` to prevent duplicate transcript rows.
* **Calendar Race Conditions:** Concurrent callers requesting the same slot must re-verify slot availability immediately prior to event insertion.
* **Partial / Dropped Calls:** Callers frequently disconnect mid-conversation. Post-call n8n workflows must tolerate missing booking fields (`null` appointment times or incomplete contact info) without failing the transcript insert.
* **Webhook Authentication:** All inbound webhook endpoints should verify provider signatures or shared secrets before processing payloads or mutating calendar/database state.

---

## Repository Structure

> Adjust paths below if your current directory layout differs.

```text
call-automation/
├── app/                # Next.js App Router pages and API routes
├── components/         # UI components and interactive demo controls
├── lib/                # API clients, validation helpers, and config
├── public/             # Static assets
├── .env.example        # Environment variable template
├── next.config.*       # Next.js runtime configuration
└── package.json        # Dependencies and scripts
```

---

## Local Development

### Prerequisites

* Node.js 20+
* npm (or pnpm)
* Active Retell AI agent, n8n webhook URL, Google Calendar credentials, and Supabase project

### Setup

```bash
git clone [https://github.com/kapil2618/call-automation.git](https://github.com/kapil2618/call-automation.git)
cd call-automation
npm install
cp .env.example .env.local
```

Populate `.env.local` with your environment variables (verify exact key names against your codebase):

| Variable | Required | Description |
| :--- | :--- | :--- |
| `RETELL_API_KEY` | Yes | Server-side API key for creating web/phone calls |
| `RETELL_AGENT_ID` | Yes | Target Retell AI voice agent identifier |
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Supabase project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes | Server-side key for call log persistence |
| `N8N_WEBHOOK_URL` | Optional | Endpoint for triggering or forwarding automation events |

Run the development server:

```bash
npm run dev
```

Open `http://localhost:3000` in your browser.

---

## Deployment Verification Checklist

After deploying to Vercel or updating the n8n workflow, verify the full loop rather than checking the frontend alone:

1. **Frontend health:** Confirm `https://call-automation-ochre.vercel.app/` loads with zero console or 500 errors on API routes.
2. **Voice latency & booking:** Place a test call, interrupt the agent mid-sentence to verify barge-in handling, and book a test slot.
3. **Calendar write:** Confirm the appointment appears on the target Google Calendar with the correct timezone and caller details.
4. **Post-call persistence:** End the call, check the n8n execution log for a `200 OK` webhook delivery, and verify the transcript row exists in Supabase with matching `call_id`.

---

## Author

Built and maintained by [Kapil Paudel](https://github.com/kapil2618).