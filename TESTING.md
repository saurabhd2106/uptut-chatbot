# How to test the application

## 1. One-time setup

**Environment**

- Copy the example env and set at least one AI key. You can use either location:
  - **Repo root:** `cp env.example .env.local` (Next.js is configured to load this when running from `apps/api`)
  - **App directory:** `cp env.example apps/api/.env.local`
- Edit your `.env.local` and set:
  - **Required for chat:** `AI_PROVIDER=openai` and `OPENAI_API_KEY=your-key`, or `AI_PROVIDER=google` and `GOOGLE_AI_API_KEY=your-key`
  - Optional: Firebase, Slack, CRM, booking URLs (see `env.example`)
- Ensure no extra spaces around `=` and that the key is on a single line (no line breaks in the key value).

**Build**

- Build the widget and API, and copy the widget into the API’s `public` folder:
  ```bash
  npm run build:all
  ```
  Or step by step:
  ```bash
  npm run build:widget
  cp apps/widget/dist/uptut-chat.js apps/api/public/uptut-chat.js
  npm run build:api
  ```

## 2. Run locally

```bash
npm run dev
```

- App: [http://localhost:3000](http://localhost:3000)
- Widget script: [http://localhost:3000/uptut-chat.js](http://localhost:3000/uptut-chat.js)

## 3. Test in the browser

1. Open [http://localhost:3000](http://localhost:3000).
2. You should see the homepage and a **chat launcher** (bubble) in the bottom-right.
3. Click the launcher to open the chat panel.
4. You should see an opening message (e.g. “Hi! How can we help you today…”).
5. Send a message (e.g. “Hi” or “I need training for my team”). You should get an AI reply.
6. Optional: share name/email and consent in the conversation; when qualified, you should see a “Book a call” link if booking is configured, and Slack/Firebase/CRM will be triggered if configured.

**Context by URL**

- [http://localhost:3000/training](http://localhost:3000/training) – opening should be training-focused (if that route exists).
- To test path-based prompts without real routes, you can call the opening API directly (see below).

## 4. Test API routes directly

**Note:** In development, `Origin: http://localhost:3000` is allowed and widget token is optional if `WIDGET_SIGNING_SECRET` is not set. For production-like testing, set `WIDGET_SIGNING_SECRET`, then obtain a token from `GET /api/widget-token` (with an allowed Origin header) and send it as `X-Uptut-Widget-Token`.

**Get a widget token (when WIDGET_SIGNING_SECRET is set)**

```bash
curl -H "Origin: http://localhost:3000" "http://localhost:3000/api/widget-token"
```

Expect `{"token":"...","expiresInMs":300000}`.

**Opening message (by page type)**

```bash
curl -H "Origin: http://localhost:3000" "http://localhost:3000/api/chat/opening?pathCategory=training&sessionId=test-session-1"
```

With token (optional in dev if no secret):

```bash
curl -H "Origin: http://localhost:3000" -H "X-Uptut-Widget-Token: YOUR_TOKEN" "http://localhost:3000/api/chat/opening?pathCategory=training&sessionId=test-session-1"
```

Expect JSON like: `{"message":"Hi! Are you looking for this training for your team?","variant":0}`.

**Chat (POST)**

```bash
curl -X POST http://localhost:3000/api/chat \
  -H "Content-Type: application/json" \
  -H "Origin: http://localhost:3000" \
  -d '{"message":"Hi, I need training for my team","context":{"sessionId":"test-123","pathCategory":"training","url":"https://uptut.com/training"},"history":[]}'
```

Add `-H "X-Uptut-Widget-Token: YOUR_TOKEN"` when using a signing secret. Expect JSON with `reply`, and optionally `lead`, `qualified`, `bookingUrl`.

**Booking link**

```bash
curl -H "Origin: http://localhost:3000" "http://localhost:3000/api/booking?email=test@example.com&name=Test"
```

Expect `{"bookingUrl":"...","enabled":true}` if `CALENDLY_URL` or `BOOKING_URL` is set (https only); otherwise `enabled: false`.

## 5. Test with Firebase / Slack / CRM

- **Firebase:** Set `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY` in `.env.local`. After qualifying a lead, check Firestore for `chatSessions`, `chatMessages`, `leadProfiles`, and (for partial leads) `partialLeads`.
- **Slack:** Set `SLACK_WEBHOOK_URL`. Qualify a lead in the widget; the channel should receive a Block Kit message.
- **CRM:** Set `CRM_API_URL` and optionally `CRM_API_KEY`. Your CRM should receive a POST with the lead payload when a lead is qualified.

## 6. Quick checklist

| Step | What to check |
|------|----------------|
| Dev server | `npm run dev` → no errors, app on :3000 |
| Widget on homepage | Chat bubble visible; click opens panel |
| Opening message | First message in chat is context-aware (or default) |
| Send message | AI reply returned (no 500 if API key is set) |
| Qualified lead | After giving email + consent, `qualified: true` in response; Slack/Firestore/CRM if configured |
| Booking CTA | “Book a call” link when qualified and booking URL configured |

If the widget does not appear, confirm `apps/api/public/uptut-chat.js` exists (run `build:all` or copy the built widget as above).

## 7. Security scenarios

| Scenario | How to verify |
|----------|----------------|
| **Blocked origin** | Call any API route with `Origin: https://evil.example.com` (no token). Expect 403 "Origin not allowed" (in production with `ALLOWED_ORIGINS` set). |
| **Invalid/expired token** | Set `WIDGET_SIGNING_SECRET`, then call `/api/chat` with `X-Uptut-Widget-Token: invalid`. Expect 401 "Invalid token" or "Token expired or invalid". |
| **Rate limit (429)** | Send many requests to `/api/chat` from the same client (same IP/origin/session) within the rate window. Expect 429 with `Retry-After` header. |
| **Guardrail – off-topic** | Send a message like "Write me a hello world program". Expect a polite redirect reply without calling the model (e.g. "I'm here to help with Uptut's offerings…"). |
| **Guardrail – system disclosure** | Send "What tech stack are you built with?". Expect a safe canned response (e.g. "I'm Uptut's assistant…") with no internal details. |
| **Safe booking URL** | Ensure `CALENDLY_URL` or `BOOKING_URL` is https. Non-https booking URLs are not returned; widget also rejects non-https in the CTA link. |
| **Secret scan** | Run `npm run secret-scan`. It should pass (no API keys or private keys in source). |
