# ElliraAI

ElliraAI is a customizable voice assistant platform with a React dashboard, an embeddable website widget, Firebase authentication and Firestore-backed user settings, Gemini-powered responses, and Cashfree billing integration.

## Production hosting

The repository is configured to deploy **both frontend and backend on Render** from the `main` branch using the root `render.yaml` Blueprint.

| Service | Render type | Root directory | Build command | Output / start |
|---|---|---|---|---|
| `ellira-ai-frontend` | Static site | `Client` | `npm ci && npm run build` | `dist` |
| `ellira-ai-server` | Node web service | `Server` | `npm ci` | `npm start` |

Both services use automatic deployment from `main`. The frontend is a Vite static site served through Render's CDN; the Express API runs as a separate Render web service.

### Create or sync the Render Blueprint

1. Open the [Render Dashboard](https://dashboard.render.com/).
2. Choose **New → Blueprint** and connect this GitHub repository.
3. Select the `main` branch and the repository's root `render.yaml`.
4. During the initial Blueprint setup, provide the secret values listed below.
5. Deploy the Blueprint. Render creates the API and frontend services.
6. Confirm the public `onrender.com` URLs shown in Render. If Render assigns a different URL than the default service names below, update `VITE_SERVER_URL` on the frontend and `ALLOWED_ORIGINS` on the backend to the exact URLs, then redeploy both services.

Expected default URLs (confirm these in the Render Dashboard):
- Frontend: `https://ellira-ai-frontend.onrender.com`
- API: `https://ellira-ai-server.onrender.com`

### Backend environment variables

Set these on the `ellira-ai-server` service:

| Variable | Value |
|---|---|
| `NODE_ENV` | `production` |
| `FIREBASE_SERVICE_ACCOUNT_KEY` | Firebase service-account JSON, minified to one line |
| `JWT_SECRET` | A long, random secret (Render Blueprint generates one on first creation) |
| `GEMINI_ENCRYPTION_KEY` | Exactly 64 hexadecimal characters (32 random bytes) |
| `CASHFREE_APP_ID` | Cashfree app ID |
| `CASHFREE_SECRET_KEY` | Cashfree secret key |
| `CASHFREE_ENVIRONMENT` | `SANDBOX` for testing; `PRODUCTION` only after payment verification |
| `ALLOWED_ORIGINS` | Exact frontend origin, e.g. `https://ellira-ai-frontend.onrender.com` |

Never commit service-account JSON, API keys, JWT secrets, or encryption keys. Do not paste secrets into GitHub source files or chat.

### Frontend environment variables

Set these on the `ellira-ai-frontend` static site:

| Variable | Value |
|---|---|
| `VITE_SERVER_URL` | Public API origin, e.g. `https://ellira-ai-server.onrender.com` |
| `VITE_CLIENT_URL` | Public frontend origin, e.g. `https://ellira-ai-frontend.onrender.com` |
| `VITE_FIREBASE_API_KEY` | Firebase Web API key for the existing Firebase project |
| `VITE_CASHFREE_ENVIRONMENT` | `sandbox` while testing |

Vite environment variables are embedded at build time. Redeploy the static site after changing them.

### Health check

After deployment, open:

- `https://ellira-ai-server.onrender.com/health`

The API should return JSON with `status: "ok"`.

### Automatic deployment

After Render has connected the Blueprint, every push to `main` triggers the configured frontend and backend deployments. A failed build does not replace the last successful deployment.

## Local development

### API

```bash
cd Server
npm ci
npm run dev
```

### Frontend

```bash
cd Client
npm ci
npm run dev
```

For local development, configure the appropriate Firebase web settings and backend environment variables in local `.env` files. Never commit those files.

## Important current application limitations

- The current `main` branch billing controller returns HTTP 503 while the payment gateway is disabled. A successful hosting deployment does not mean Cashfree checkout is enabled. Re-enable and test billing separately before offering paid plans.
- Browser speech recognition support and microphone permission depend on the visitor's browser and HTTPS origin.
- Firebase Google sign-in requires the deployed frontend hostname to be authorized in Firebase Authentication's **Authorized domains** list.
- Set the exact frontend origin in the backend's `ALLOWED_ORIGINS` variable so cookie-based dashboard API requests pass CORS.

## Hosting

- Frontend and API: [Render](https://render.com/)
- Source: [GitHub repository](https://github.com/Sarthak149-uni/voice-agent)
