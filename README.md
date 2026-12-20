# ElliraAI

**Build, customize, and embed an AI voice assistant on your website.**

ElliraAI is a full-stack assistant platform. A site owner signs in, configures an assistant with business context and navigation keywords, and embeds a floating voice widget on a website with a single script tag.

> **Project status:** Active development. Core dashboard, Firebase-backed user configuration, Gemini request flow, browser speech widget, and Cashfree integration code are present. Complete sandbox payment and end-to-end deployment verification before describing the platform as production-ready.

## Product flow

1. The owner signs in with Google through Firebase Authentication.
2. The dashboard saves the assistant name, business context, response tone, visual theme, Gemini API key, optional allowed website hostnames, voice/navigation preferences, and site navigation pages. The widget retains a small bounded conversation history for follow-up questions during the current page session.
3. The backend encrypts the user's Gemini API key before saving it to Firestore.
4. The owner copies the generated embed snippet into their website.
5. The widget loads public assistant configuration, captures visitor speech with the browser Speech Recognition API, calls the ElliraAI API, and reads the response with Speech Synthesis.
6. Navigation commands are matched against configured site-relative paths.
7. The owner can upgrade from the free quota to a 90-day Pro plan through Cashfree checkout.

## Architecture

| Layer | Technology | Responsibility |
|---|---|---|
| Dashboard | React 19, Vite, Tailwind CSS | Authentication, assistant builder, preview, billing |
| API | Node.js 20+, Express 5 | Authentication, assistant configuration, AI requests, billing |
| Identity | Firebase Authentication + Firebase Admin | Google sign-in and server-side ID-token verification |
| Data | Cloud Firestore | User settings, usage counters, billing records |
| AI | Gemini Developer API | Contextual short-form assistant responses |
| Widget | Vanilla JavaScript + CSS | Embeddable UI, browser speech input/output, navigation |
| Payments | Cashfree PG Node SDK | Pro-plan order creation and server-side payment verification |
| Hosting | Vercel + Render configuration | Static client and API hosting |

## Repository layout

```text
Client/
  public/
    assistant.js       # Embeddable browser widget
    assistant.css      # Widget styling
    logo.png
    mic.svg
  src/
    Components/
    pages/
    utils/firebase.js
  vercel.json
Server/
  Configs/             # Firebase, Gemini, encryption, Cashfree, JWT
  Controllers/         # Auth, user, assistant, billing
  Middleware/          # Authentication and rate limiting
  Routes/
  index.js
.env.example
render.yaml
implementation_plan.md
```

## Local development

Requirements: Node.js 20 or newer, npm, a Firebase project with Google sign-in enabled, a Firestore database, and a Gemini API key.

### 1. Configure server environment

Copy the root template to `Server/.env` and replace placeholders locally. Do not commit the resulting file.

Required server values:

- `PORT` (default `8000`)
- `NODE_ENV`
- `FIREBASE_PROJECT_ID`
- `FIREBASE_CLIENT_EMAIL`
- `FIREBASE_PRIVATE_KEY` (preserve escaped newlines as `\\n`), or `FIREBASE_SERVICE_ACCOUNT_KEY` containing the service-account JSON
- `JWT_SECRET` (at least 32 characters; use a cryptographically random value)
- `GEMINI_ENCRYPTION_KEY` (64 hexadecimal characters / 32 random bytes)
- `ALLOWED_ORIGINS` (comma-separated dashboard origins)
- `CLIENT_URL` (dashboard origin used for payment return URLs)
- `GEMINI_MODEL` (defaults to `gemini-3.8-flash`)

Cashfree variables are required only when enabling Pro checkout:

- `CASHFREE_APP_ID`
- `CASHFREE_SECRET_KEY`
- `CASHFREE_ENVIRONMENT` (`SANDBOX` or `PRODUCTION`)

### 2. Configure client environment

Create `Client/.env` with:

- `VITE_SERVER_URL` — deployed Render API origin in production; use `http://localhost:8000` locally
- `VITE_CLIENT_URL` — dashboard origin, for example `http://localhost:5173`
- `VITE_FIREBASE_API_KEY` — Firebase web API key (public client configuration)
- `VITE_CASHFREE_ENVIRONMENT` — `sandbox` or `production`

Only public Firebase web configuration belongs in Vite variables. Never put Firebase Admin credentials, JWT secrets, Gemini API keys, Cashfree secrets, or the encryption key in a `VITE_` variable.

### 3. Install and run

Terminal 1:

```bash
cd Server
npm install
npm run dev
```

Terminal 2:

```bash
cd Client
npm install
npm run dev
```

The API health endpoint is `GET /health`.

## Embedding the widget

The Builder generates a script similar to:

```html
<script
  src="https://YOUR-CLIENT-DOMAIN/assistant.js"
  data-api-url="https://YOUR-API-DOMAIN"
  data-user-id="YOUR_ASSISTANT_ID">
</script>
```

Place it before the closing `</body>` tag. Keep both URLs on HTTPS in production. The widget uses the script host for its CSS and static assets, and `data-api-url` for API requests.

Browser speech recognition and synthesis depend on browser support, microphone permission, and a secure context (HTTPS, or localhost during development).

## Security controls in the current code

- Google sign-in sends a Firebase ID token; the API verifies it with Firebase Admin before issuing its own HTTP-only session cookie.
- JWT, Firebase Admin, and Gemini encryption configuration fail closed when required secrets are absent.
- Gemini API keys are encrypted with AES-256-GCM and are never returned by user APIs.
- Public widget configuration returns only the fields needed to render the widget.
- Assistant messages and page navigation inputs are validated; navigation is restricted to site-relative paths.
- Owners can configure an exact hostname allowlist for the public widget API. Add every hostname/subdomain that embeds the widget; leaving the list empty preserves the legacy open-embed behaviour.
- Free-plan message reservations use a Firestore transaction to avoid concurrent quota overspend.
- Express security headers, request limits, CORS, logging, compression, and graceful shutdown are configured.
- Cashfree order verification checks the authenticated owner, order amount, currency, and successful payment before activating Pro.

## Important credential-rotation notice

An earlier version of the public environment template contained credential-like values. The current template has placeholders, but editing a file does **not** remove its old contents from Git history. Revoke and rotate any real Firebase service-account key, JWT secret, Gemini encryption key, or Cashfree credential that was ever committed. Review the repository history and remove exposed values from historical commits using a coordinated history rewrite if needed.

Rotating `GEMINI_ENCRYPTION_KEY` makes existing encrypted Gemini keys unreadable. After rotating it, affected users must enter and save their Gemini API key again. Do not restore plaintext fallback storage.

## Deployment checklist

### Render API

- Set the server environment variables in the Render service.
- Set `CLIENT_URL` to the deployed Vercel origin.
- Set `ALLOWED_ORIGINS` to the exact deployed dashboard origin.
- Set Firebase Admin, JWT, and encryption secrets in Render's secret environment settings.
- Start with Cashfree sandbox credentials and `CASHFREE_ENVIRONMENT=SANDBOX`.
- Confirm `/health` returns an OK response.

### Vercel client

- Set the Vercel project root directory to `Client` to use `Client/vercel.json`, or keep the repository root and use the root `vercel.json` build configuration.
- Set `VITE_SERVER_URL` to the Render API origin.
- Set `VITE_CLIENT_URL` to the Vercel origin.
- Set the Firebase web API key and Cashfree JS SDK environment.
- Redeploy after environment changes.
- Test the generated widget snippet from a separate HTTPS website.
- In the Builder, add the exact hostnames where the widget will be embedded to the Website Security allowlist.

## Automated checks

The GitHub Actions workflow runs reproducible npm installs, high-severity dependency audits, client lint/build, server JavaScript syntax checks, and 12 Node tests covering hostname allowlists, safe navigation paths, bounded conversation history, Gemini system-instruction payloads and provider errors, AES-GCM key encryption, Firebase Admin SDK imports, and Cashfree SDK methods.

## Verification still required

- Fresh Google login and logout using a verified Firebase ID token.
- Save and reload assistant settings with an encrypted Gemini key.
- Test successful, invalid-key, quota-exceeded, and network-failure Gemini responses.
- Test voice input/output in current Chrome, Edge, and Safari versions.
- Test navigation on a separate website and verify external redirects are rejected.
- Complete Cashfree sandbox payment, pending payment, failed payment, repeated verification, and wrong-user order checks.
- Confirm Render and Vercel production environment variables and perform an end-to-end smoke test.

Do not treat deployment or payment integration as complete until these checks pass.
