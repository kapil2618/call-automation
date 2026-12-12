# Synq

Frontend application, WebRTC call-broker API, and trial onboarding flow for **Synq**, an AI missed-call receptionist built for home-service businesses.

**Live deployment:** [call-automation-ochre.vercel.app](https://call-automation-ochre.vercel.app/)

---

## Scope & System Boundary

This repository contains the Next.js App Router frontend, the server-side Retell WebRTC session route (`/api/create-web-call`), and the integrated trial signup flow (`/start`), deployed on Vercel.

Live voice orchestration, edge calendar proxying, and post-call data pipelines run in decoupled external services (Retell AI, Cloudflare Workers, n8n, and Supabase) to keep the web tier stateless and isolate real-time telephony from downstream database work.

---

## Key Capabilities

* **Live Browser Receptionist Demo (`Test the receptionist live`):** Opens a real-time WebRTC audio session directly from the browser via `components/RetellButton.tsx`. The agent runs as **ClearFlow Plumbing** (a demo service company) and supports live tool calls for `check_availability`, `book_appointment`, and `end_call`.
* **Low-Latency Edge Calendar Booking:** In-call availability checks and bookings route through a Cloudflare Worker proxy to Google Calendar rather than hitting slower cold-starting endpoints, keeping voice turn latency tight during active conversations.
* **Automated Post-Call Pipeline:** When a call concludes, Retell AI dispatches a webhook to n8n, which normalizes the transcript, caller metadata, and booking outcome before writing structured records to Supabase.
* **Native Trial Onboarding (`Start your 2-week trial`):** Clicking the CTA routes to `/start` (`app/start/page.tsx`), a native multi-field intake form integrated with Web3Forms so prospective customers never leave the application for an external form provider.
* **Production UI Foundation:** Built with accessible `shadcn/ui` primitives, light/dark theme switching (`components/theme-switcher.tsx`), Open Graph preview metadata, and an interactive `SYNQ` SVG display wordmark with blue hover glow (`components/velora/text-hover-effect.tsx`).

---

## End-to-End Request & Data Flow

1. **WebRTC Session Setup:** A visitor clicks **Test the receptionist live** in `RetellButton.tsx`. The client sends a `POST` request to `/api/create-web-call`, which authenticates server-side with Retell AI and returns a short-lived WebRTC access token to the browser.
2. **In-Call Tool Execution:** While speaking as ClearFlow Plumbing, the Retell agent invokes `check_availability`, `book_appointment`, or `end_call`. Calendar tool calls hit Cloudflare Workers at the edge, which handle Google OAuth credentials and calendar read/write operations with minimal cold-start delay.
3. **Post-Call Ingestion:** Once `end_call` executes or the caller disconnects, Retell fires a post-call webhook to n8n. n8n validates and formats the payload and persists the structured call record and transcript to Supabase.
4. **Trial Intake:** Visitors clicking **Start your 2-week trial** submit their details on `/start`, posting directly to Web3Forms without requiring custom SMTP infrastructure.

---

## Architecture Decisions & Trade-offs

* **Cloudflare Workers as the Google Calendar edge layer:** Voice agents feel broken the moment a tool call stalls for several seconds. Running calendar lookups and bookings on V8 isolates at the edge avoids serverless cold-start spikes, keeps Google OAuth token refresh logic out of the voice-agent layer, and returns compact slot responses quickly enough to preserve natural conversation cadence.
* **Thin server-side token broker (`/api/create-web-call`):** Retell API credentials never reach the client bundle. Keeping the Next.js API surface limited to ephemeral WebRTC token creation keeps the Vercel deployment minimal, predictable, and easy to audit.
* **Decoupled post-call ETL (n8n -> Supabase):** Transcript formatting and database persistence sit completely outside the live audio path. If Supabase experiences transient latency or a schema change occurs, active calls remain unaffected and failed webhook executions can be replayed cleanly from n8n.
* **Integrated Web3Forms intake over third-party form links:** Embedding the 2-week trial flow at `/start` preserves page speed, styling consistency, and conversion rates without maintaining a dedicated backend mailer or lead database for top-of-funnel inquiries.

---

## Operational Edge Cases & Reliability

* **Dropped or incomplete calls:** Callers frequently hang up before finishing a booking. The n8n ingestion workflow must handle partial payloads (`null` booking fields or missing contact details) gracefully so raw transcripts still land in Supabase.
* **Duplicate post-call webhooks:** Network retries can deliver the same webhook more than once. Persisting records in Supabase with idempotent upserts keyed on Retell's `call_id` prevents duplicate rows.
* **Concurrent booking collisions:** `book_appointment` must confirm slot availability immediately before writing to Google Calendar to prevent double-booking when overlapping calls request the same window.
* **Client audio state:** `RetellButton.tsx` must surface clear UI states for denied microphone permissions, dropped WebRTC connections, and active call teardown.

---

## Tech Stack

| Boundary | Components |
| :--- | :--- |
| **In This Repository** | Next.js (App Router), TypeScript, Tailwind CSS, `shadcn/ui`, Web3Forms, Vercel |
| **External Runtime** | Retell AI (WebRTC voice agent), Cloudflare Workers (calendar proxy), Google Calendar API, n8n (webhook ETL), Supabase (PostgreSQL storage) |

---

## Repository Structure

```text
.
├── app/
│   ├── api/
│   │   └── create-web-call/
│   │       └── route.ts          # Server-side Retell WebRTC access token broker
│   ├── start/
│   │   └── page.tsx              # Native 2-week trial intake page (Web3Forms)
│   ├── globals.css               # Global styles and Tailwind tokens
│   ├── layout.tsx                # Root layout, fonts, and metadata
│   ├── opengraph-image.png       # Social share preview card
│   ├── page.tsx                  # Main Synq landing page
│   └── providers.tsx             # Client context and theme providers
├── components/
│   ├── RetellButton.tsx          # Live ClearFlow Plumbing WebRTC call trigger
│   ├── hero.tsx                  # Above-the-fold pitch and primary CTAs
│   ├── navbar.tsx                # Top navigation bar
│   ├── partners.tsx              # Technology / ecosystem strip
│   ├── pricing.tsx               # Plan breakdown and trial entry points
│   ├── stats.tsx                 # Performance and operational metrics
│   ├── testimonials.tsx          # Social proof section
│   ├── faq.tsx                   # Frequently asked questions
│   ├── footer.tsx                # Site footer and contact links
│   ├── theme-switcher.tsx        # Light/dark theme toggle
│   ├── ui/                       # Reusable shadcn/ui primitives
│   └── velora/
│       └── text-hover-effect.tsx # Interactive SYNQ wordmark with blue hover glow
├── lib/
│   └── utils.ts                  # Classname merging and shared helpers
├── components.json               # shadcn/ui configuration
├── next.config.mjs               # Next.js runtime configuration
├── postcss.config.mjs            # PostCSS configuration
├── tsconfig.json                 # TypeScript compiler configuration
├── package.json                  # Dependencies and npm scripts
└── license.txt                   # Repository license
```

---

## Local Development

### Prerequisites

* Node.js 20+ and npm
* Retell AI API key and configured agent ID (with `check_availability`, `book_appointment`, and `end_call` tools wired to your Cloudflare Worker)
* Web3Forms access key for the `/start` trial form

### Setup

```bash
git clone [https://github.com/kapil2618/call-automation.git](https://github.com/kapil2618/call-automation.git)
cd call-automation
npm install
```

Create a `.env.local` file in the project root with your local keys (verify exact variable names against `app/api/create-web-call/route.ts` and `app/start/page.tsx`):

| Variable | Scope | Purpose |
| :--- | :--- | :--- |
| `RETELL_API_KEY` | Server-only | Authenticates requests in `/api/create-web-call` |
| `RETELL_AGENT_ID` | Server-only | Target Retell AI agent for the ClearFlow Plumbing demo |
| `NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY` | Client / Form | Delivers submissions from the `/start` trial form |

Start the development server:

```bash
npm run dev
```

Open `http://localhost:3000` in your browser.

---

## Production Verification Checklist

Run through the full loop after any deployment to Vercel or change to the external workflow:

1. **WebRTC demo call:** Click **Test the receptionist live**, grant microphone access, and confirm ClearFlow Plumbing responds with low latency and handles mid-sentence interruptions.
2. **Edge calendar check & booking:** Request an open time slot during the call and confirm the event writes cleanly to Google Calendar via the Cloudflare Worker.
3. **Post-call persistence:** End the call, inspect the n8n execution history for a successful webhook run, and verify the formatted transcript row appears in Supabase.
4. **Trial form submission:** Navigate to `/start`, submit a test inquiry, and confirm delivery through Web3Forms.

---

## License & Author

See [`license.txt`](./license.txt) for license details.

Built and maintained by [Kapil Paudel](https://github.com/kapil2618).