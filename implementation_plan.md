# ElliraAI — Delivery Plan and Current Status

## Product decision

**Final product name: ElliraAI.**

ElliraAI is an embeddable AI voice assistant SaaS. The owner configures an assistant in the dashboard and installs it on a website with a single JavaScript snippet.

## Current repository baseline

- Client: React 19 + Vite.
- API: Node.js 20+ + Express 5.
- Identity: Firebase Authentication / Firebase Admin.
- Persistence: Cloud Firestore.
- AI: Gemini Developer API, customer-provided API key.
- Voice: browser Speech Recognition and Speech Synthesis.
- Widget: standalone JavaScript and CSS assets.
- Billing: Cashfree PG SDK, INR Pro plan.
- Hosting configuration: Vercel client and Render API.

## Work completed on the production-hardening branch

1. Sanitized the committed `.env.example` on `main` so it contains placeholders rather than credential values.
2. Changed Google sign-in so the browser sends a Firebase ID token and the API verifies it with Firebase Admin.
3. Changed logout to POST.
4. Made Firebase Admin and JWT configuration fail closed when required credentials are missing.
5. Validated assistant settings and site-relative navigation paths.
6. Removed plaintext fallback when saving/decrypting Gemini API keys.
7. Restricted public assistant configuration responses to widget-required fields.
8. Added atomic Firestore reservation for free-plan AI messages.
9. Added request timeouts, safer API-key headers, and a configurable Gemini model.
10. Updated the widget to use the configured API origin, send the current page path, reject cross-origin navigation, and render customer-provided names as text rather than HTML.
11. Updated the Builder's embed snippet to include `data-api-url`.
12. Re-enabled Cashfree order creation and server-side verification, with order ownership and amount/currency checks.
13. Added mobile-number collection to the billing UI.
14. Updated Render environment configuration and removed the unused Razorpay script from the client HTML.
15. Added a product README and a GitHub Actions workflow for client lint/build and server syntax checks.

## Remaining delivery phases

### Phase A — Security and identity

- Rotate any credential that was committed in Git history.
- Coordinate a history rewrite to purge old secret values, then verify no forks or copies still contain them.
- Rotate the Gemini encryption key; users with previously encrypted or plaintext keys must re-enter their key.
- Configure Firebase authorized domains and production Google sign-in.
- Verify cookie, CORS, session expiry, and logout behaviour in the deployed domains.

### Phase B — Widget and AI workflow

- Run the widget from a separate HTTPS test website.
- Confirm script, CSS, logo, microphone asset, API URL, and configuration load correctly.
- Test microphone permission denial, unsupported browser APIs, recognition errors, AI errors, and repeated interactions.
- Validate business context and navigation keyword matching.
- Add usage monitoring and stronger abuse controls after real-world traffic patterns are known.

### Phase C — Billing

- Configure Cashfree sandbox credentials and test all payment states.
- Verify that a payment activates Pro only after server-side confirmation.
- Verify wrong-user order IDs and repeated callbacks cannot activate another account or extend a plan twice.
- Switch to production credentials only after sandbox checks and merchant account approval.

### Phase D — Quality and deployment

- Run client lint and production build.
- Run server syntax checks and integration tests.
- Configure GitHub Actions CI.
- Set Vercel and Render environment variables.
- Test health endpoint, authentication, Builder, embed widget, AI requests, and billing against deployed services.
- Update screenshots and documentation only after the deployed flow is verified.

## Release criteria

ElliraAI is production-ready only when the security rotation is complete, CI is green, the widget works on a separate website, the Gemini flow passes expected error cases, Cashfree sandbox verification succeeds, and deployed Vercel/Render services pass end-to-end smoke tests.

## Known operational constraint

Changing `GEMINI_ENCRYPTION_KEY` invalidates ciphertext created with the previous key. Plan a controlled re-entry or migration before rotating it. Do not silently fall back to plaintext storage.
