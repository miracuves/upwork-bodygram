# Bodygram Scan Web App

Mobile-friendly web app: single-use access codes, branded Bodygram scan flow (camera + instructions), backend proxy (no API keys in frontend), staff email with results, and confirmation screen.

## Flow

1. **Access code** — User enters code; validated against `codes` table.
2. **Data capture** — Name, email, height, consent.
3. **Scan** — Bodygram widget (session created by backend; only SSID sent to frontend).
4. **Complete** — Backend fetches results, marks code used, emails staff, shows confirmation.

## Setup guide

### 1. Where to add or edit access codes

- **Option A (recommended):** Run the seed script. By default it adds **100 demo codes** (`DEMO-001` through `DEMO-100`). To use custom codes:
  ```bash
  SEED_CODES=YOUR-CODE-1,YOUR-CODE-2 npm run db:seed
  ```
  Without `SEED_CODES`, `npm run db:seed` creates `DEMO-001`, `DEMO-002`, … `DEMO-100`.
- **Option B:** Insert directly into the database. Table: `codes`. Columns: `code` (unique), `used_at` (NULL until used), `created_at`. Example (SQLite):
  ```sql
  INSERT INTO codes (code) VALUES ('MY-ACCESS-CODE');
  ```
- The SQLite file is created at `data/bodygram.db` by default (see `DATABASE_URL` below).

### 2. Where to set Bodygram credentials

- **Environment variable:** `BODYGRAM_CLIENT_ID`
- Get your Client ID from Bodygram. **Keep it secret:** it is only used on the server (create-session and get-results). Never expose it in the frontend.

### 3. Where to set staff email

- **Environment variable:** `STAFF_EMAIL` — address that receives scan notifications (customer name, email, code used, session ID, measurement JSON).
- **Email delivery** — choose one:
  - **Resend:** set `RESEND_API_KEY` (and optionally `RESEND_FROM`).
  - **SMTP:** set `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, and optionally `SMTP_FROM`.

### 4. Other environment variables

Copy `.env.example` to `.env` and fill in:

| Variable | Description |
|----------|-------------|
| `BODYGRAM_CLIENT_ID` | Bodygram client ID (server-only). |
| `STAFF_EMAIL` | Staff notification recipient. |
| `RESEND_API_KEY` or SMTP_* | Email delivery (see above). |
| `DATABASE_URL` | SQLite: `file:./data/bodygram.db`. For Vercel use Postgres (see Deployment). |
| `JWT_SECRET` | Secret for signed session token (min 32 characters). |
| `RESULTS_EMAIL_HOURS` | Optional; hours shown on confirmation (default 24). |
| `NEXT_PUBLIC_RESULTS_EMAIL_HOURS` | Same value for frontend (optional). |

## Run locally

```bash
npm install
cp .env.example .env
# Edit .env with your Bodygram client ID, staff email, and email config.
npm run db:seed
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Use a seeded code (e.g. `DEMO-001` or `DEMO-100`) to test.

## Deployment

### Railway (from GitHub)

1. **Connect repo** — In Railway, create a new project from your GitHub repo (e.g. `miracuves/upwork-bodygram`).
2. **Start command** — In the service settings, set **Start Command** to: `npm run start:seed`. This runs the seed (100 demo codes: `DEMO-001` … `DEMO-100`) then starts the app. Existing codes are not duplicated.
3. **Persist the database** — Add a **Volume** and mount it at your app root (e.g. so `./data` is on the volume). Set `DATABASE_URL=file:./data/bodygram.db` so the SQLite file survives redeploys.
4. **Env vars** — Set `BODYGRAM_CLIENT_ID`, `STAFF_EMAIL`, `JWT_SECRET`, and email (Resend or SMTP) in the Railway dashboard.
5. **Demo codes** — After deploy, use any of `DEMO-001` through `DEMO-100` to sign in.

### Other hosts

- **Vercel:** This app uses SQLite (file-based). Vercel serverless does not support writable SQLite. For production on Vercel, use **Vercel Postgres** (or another Postgres) and set `DATABASE_URL` to the Postgres connection string. You would need to replace the SQLite layer in `lib/db.ts` with a Postgres client (e.g. `@vercel/postgres` or `pg`).
- **Render / Fly.io:** Use Start Command `npm run start:seed` and a persistent disk for `data/` so the SQLite DB persists.
- Set all env vars in the host’s dashboard. Do not commit `.env`.

## Testing on mobile

- **iPhone Safari:** Test access code, form, camera permission, widget load, and confirmation. On iOS, audio guidance in the scan may require a user gesture first (Bodygram limitation).
- **Android Chrome:** Same flow; ensure camera and storage permissions if needed.

### Known limitations

- **iOS:** Audio guidance during scan may be missing until the user taps (browser autoplay rules). Bodygram recommends a tap overlay before scan on iOS if audio is required.
- **Hardware:** Mobile device with front-facing camera (~720p), gyro sensors, and stable internet (per Bodygram docs).
- **Vercel:** File-based SQLite is not supported; use Postgres and adapt `lib/db.ts` for serverless deployment.

## Project structure

- `app/` — Next.js App Router: pages (`, `/form`, `/scan`, `/done`) and API routes (`/api/validate-code`, `/api/scan/session`, `/api/scan/complete`).
- `lib/` — DB (`db.ts`), auth (`auth.ts`), Bodygram client (`bodygram.ts`), email (`email.ts`), rate limit (`rate-limit.ts`).
- `scripts/seed-codes.ts` — Seed access codes.

## License

Private / as per your terms.
