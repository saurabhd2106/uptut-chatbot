# Uptut AI Lead Chatbot

Context-aware lead-generation chatbot for [uptut.com](https://uptut.com), embeddable on Webflow and Next.js. Uses a model-agnostic AI gateway, Firebase, Slack, and optional custom CRM + booking.

## Quick start

1. **Install and build**
   ```bash
   npm install
   npm run build:widget
   cp apps/widget/dist/uptut-chat.js apps/api/public/uptut-chat.js
   npm run build:api
   ```

2. **Configure env** (copy `env.example` to `apps/api/.env.local`):
   - `GOOGLE_AI_API_KEY` or `OPENAI_API_KEY` (and `AI_PROVIDER=google` or `openai`)
   - **Production only:** `ALLOWED_ORIGINS` (comma-separated frontend origins), `WIDGET_SIGNING_SECRET` (for signed widget requests)
   - `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY` (optional; enables persistence)
   - `SLACK_WEBHOOK_URL` (optional; notifies a channel on qualified lead)
   - `CRM_API_URL` + `CRM_API_KEY` (optional; custom CRM sync)
   - `CALENDLY_URL` or `BOOKING_URL` (optional; must be https; in-chat “Book a call” CTA)

3. **Run**
   ```bash
   npm run dev
   ```
   API: `http://localhost:3000`. Widget: `http://localhost:3000/uptut-chat.js`.

4. **Embed on site**
   - **Webflow:** Footer custom code:  
     `<script src="https://your-api-domain.com/uptut-chat.js" async></script>`  
     then `window.UptutChat && window.UptutChat.init({ apiBase: 'https://your-api-domain.com', autoOpenDelayMs: 10000 });`
   - **Next.js:** Use `next/script` to load the same URL and call `UptutChat.init({ apiBase: '...' })`.

## MVP validation (training / consulting pages)

- Add the script to a **training** or **consulting** page (or use path containing `/training` or `/consulting`).
- Open chat; confirm the opening message is context-specific (e.g. “Looking for this training for your team?”).
- Complete a short flow and provide name/email/consent; confirm:
  - **Firestore:** `leadProfiles` and `chatMessages` (if Firebase env is set).
  - **Slack:** A message in the configured channel (if `SLACK_WEBHOOK_URL` is set).
  - **CRM:** Lead received by your CRM (if `CRM_API_URL` is set).
- If booking is configured, a “Book a call” link appears for qualified leads.

## Metrics (funnel)

- **Sessions:** `chatSessions` in Firestore (or count by `sessionId` in `chatMessages`).
- **Qualified leads:** `leadProfiles` (or `leadEvents` where `event === 'qualified'`).
- **Qualification rate:** qualified / sessions (compute in dashboard or BigQuery export).
- **Top source pages:** aggregate `landingPath` or `sourcePage` from `leadProfiles`.

## Project layout

- `apps/widget` – Embeddable chat UI and context collection (builds to `dist/uptut-chat.js`).
- `apps/api` – Next.js app: `/api/chat`, `/api/chat/opening`, `/api/booking`; serve widget from `public/uptut-chat.js`.
- `packages/shared` – Zod schemas and shared types.
- `firebase/` – Firestore rules (and indexes if needed).

## Lead routing

Set optional env vars to route by tier to different Slack channels:

- `SLACK_WEBHOOK_URL_HOT`
- `SLACK_WEBHOOK_URL_WARM`
- `SLACK_WEBHOOK_URL_NURTURE`

If unset, all qualified leads use `SLACK_WEBHOOK_URL`.

## Abandoned chat recovery

Partial leads (email captured but not qualified) are stored in the `partialLeads` collection. Use a scheduled job or manual process to query `partialLeads` and run email follow-up or other nurture flows.

## Security

- **API keys:** All provider and integration keys are server-only (never sent to the client). Use `.env.local` and never commit secrets.
- **Production:** Set `ALLOWED_ORIGINS` and `WIDGET_SIGNING_SECRET`; the widget fetches a short-lived signed token from `GET /api/widget-token` and sends it on every request. Unauthorized origins receive 403.
- **Rate limiting:** Chat and opening endpoints are rate-limited per client (configurable via `CHAT_RATE_LIMIT_*` and `OPENING_RATE_LIMIT_*`). Optional Turnstile CAPTCHA when `TURNSTILE_SECRET_KEY` is set.
- **Guardrails:** Input length and history size are bounded; off-topic and system-disclosure prompts receive safe canned responses without calling the model.
- **Secret scan:** Run `npm run secret-scan` (e.g. in CI) to detect accidental commits of API keys or private keys in source.
