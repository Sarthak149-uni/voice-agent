# ElliraAI

ElliraAI is a customizable voice-assistant platform with a React dashboard, embeddable website widget, Supabase Authentication and PostgreSQL, Gemini-powered responses, and Cashfree billing integration (checkout currently disabled).

## Stack

- Frontend: React + Vite
- Authentication: Supabase Auth (Google OAuth)
- Database: Supabase PostgreSQL
- API: Node.js + Express
- AI: Google Gemini API (user-provided keys encrypted at rest)
- Hosting: Render frontend static site + Render API service

## Supabase setup (required)

1. Create a new Supabase project.
2. Open **SQL Editor** and run the complete script in [supabase/schema.sql](supabase/schema.sql).
3. In **Authentication → Providers**, enable Google and configure the Google OAuth client credentials.
4. In **Authentication → URL Configuration**, add the deployed Render frontend URL to Site URL / Redirect URLs, plus `http://localhost:5173` for local development.
5. Copy the Project URL and the publishable/anon key from **Project Settings → API**.
6. Copy the service-role key for the backend only. Never put this key in frontend variables, GitHub, or chat.

The SQL creates the `profiles` and `billing_orders` tables, a trigger that creates a profile for each new Supabase Auth user, and Row Level Security policies. The Express API uses the service-role key only on the server and validates every dashboard access token with Supabase Auth.

**Fresh start:** existing Firebase users and records are not migrated. Users sign in again through Supabase and receive a new profile.

## Render deployment

The root `render.yaml` defines both services on the `main` branch:

| Service | Root | Build | Run / publish |
|---|---|---|---|
| `ellira-ai-server` | `Server` | `npm install` | `npm start` |
| `ellira-ai-frontend` | `Client` | `npm install && npm run build` | `dist` |

Set the following environment variables in Render.

### API service

| Variable | Value |
|---|---|
| `NODE_ENV` | `production` |
| `SUPABASE_URL` | Supabase Project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase server-only service-role key |
| `GEMINI_ENCRYPTION_KEY` | Exactly 64 hexadecimal characters |
| `ALLOWED_ORIGINS` | Exact frontend origin, e.g. `https://ellira-ai-frontend-03bh.onrender.com` |
| `CASHFREE_APP_ID`, `CASHFREE_SECRET_KEY` | Optional until checkout is re-enabled |

### Frontend static site

| Variable | Value |
|---|---|
| `VITE_SERVER_URL` | API origin |
| `VITE_CLIENT_URL` | Frontend origin |
| `VITE_SUPABASE_URL` | Supabase Project URL |
| `VITE_SUPABASE_ANON_KEY` | Supabase publishable/anon key |

Vite variables are embedded at build time; redeploy the frontend after changing them.

## Local development

Create local environment files using [.env.example](.env.example) as a guide. Do not commit real credentials.

API:
```bash
cd Server
npm install
npm run dev
```

Frontend:
```bash
cd Client
npm install
npm run dev
```

## Notes

- Firebase SDK and Firebase Admin are no longer used by the application.
- The Cashfree controller intentionally returns HTTP 503 until payment checkout and verification are safely re-enabled and tested.
- The API health check is `/health`.
- Configure Google OAuth redirect URLs in Supabase to match the exact deployed frontend hostname.
