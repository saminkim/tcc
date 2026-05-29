# TCC Sunday Schedule

Church Sunday rota app: Preaching, Leading, Music, Kids, and Meals.

## Features

- Shared schedule synced for all users (with Supabase)
- Password sign-in (password stored **only** on the server, not in the app code)
- Availability, role capabilities, auto-assign, ICS export per role
- **History & backups** — every save is logged; restore from the History button

## Hosting

| Part | Where | Type |
|------|--------|------|
| React app (`dist/`) | Vercel, Netlify, Cloudflare Pages | **Static** |
| Database + API | [Supabase](https://supabase.com) | **Dynamic** (Postgres + Edge Functions) |

The frontend stays static. Supabase holds the shared data, session tokens, and audit log.

---

## One-time Supabase setup

### 1. Create a project

1. Go to [supabase.com](https://supabase.com) → New project  
2. Note **Project URL** and **anon public** key (Settings → API)

### 2. Run the database migration

Install [Supabase CLI](https://supabase.com/docs/guides/cli), then:

```bash
supabase login
supabase link --project-ref YOUR_PROJECT_REF
supabase db push
```

Or paste `supabase/migrations/20260529000000_initial.sql` into the SQL Editor and run it.

### 3. Deploy Edge Functions

```bash
supabase secrets set APP_PASSWORD=your-chosen-password
supabase functions deploy auth
supabase functions deploy state
supabase functions deploy audit
```

`APP_PASSWORD` is the sign-in password — it never goes in the frontend or git.

### 4. Configure the frontend

```bash
cp .env.example .env
```

Edit `.env`:

```
VITE_SUPABASE_URL=https://xxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbG...
```

### 5. Deploy the site

**Vercel / Netlify:**

- Build command: `npm run build`  
- Output directory: `dist`  
- Add the same `VITE_*` environment variables in the dashboard  

---

## Local development

```bash
npm install
cp .env.example .env
# fill in Supabase URL + anon key after setup above
npm run dev
```

Without `.env`, the app will not sign in (except dev fallback is disabled for production builds).

For local Edge Functions:

```bash
supabase functions serve --env-file supabase/.env.local
```

Create `supabase/.env.local`:

```
APP_PASSWORD=foulds
SUPABASE_URL=http://127.0.0.1:54321
SUPABASE_SERVICE_ROLE_KEY=your-local-service-role-key
```

---

## How data is stored

| Data | Location |
|------|----------|
| Schedule (roles, availability, assignments) | Supabase `schedule_state` table (one shared row) |
| Sign-in password | Supabase Edge Function secret `APP_PASSWORD` |
| Session token | Browser `sessionStorage` (per device) |
| Audit / backups | Supabase `audit_log` table (snapshot on each save) |
| Local cache | `localStorage` (offline cache only; cloud is source of truth) |

---

## Google Calendar

On the **Calendar** page, use **Export ICS** for the active role tab, then import into Google Calendar (Settings → Import).
