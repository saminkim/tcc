# TCC Sunday Schedule

Church Sunday rota app: Preaching, Leading, Music, Kids, and Meals.

Runs entirely in the browser — no backend required.

## Features

- Password sign-in (`foulds`)
- View-only calendar with five role tabs
- Availability and scheduling pages
- Auto-assign, ICS export per role
- Data saved in the browser (`localStorage`)

## Local development

```bash
npm install
npm run dev
```

Open http://localhost:5173/

## Deploy (static hosting)

```bash
npm run build
```

Upload the `dist/` folder to Vercel, Netlify, or Cloudflare Pages.

**GitHub Pages:** https://saminkim.github.io/tcc/ — pushes to `main` deploy automatically (see `.github/workflows/deploy.yml`). In repo **Settings → Pages**, set source to **GitHub Actions**.

| Setting | Value |
|---------|--------|
| Build command | `npm run build` |
| Output directory | `dist` |

## How data is stored

| Data | Location |
|------|----------|
| Schedule (roles, availability, assignments) | Browser `localStorage` (`tcc-sunday-schedule-v3`) |
| Sign-in session | Browser `sessionStorage` (`tcc-auth`) until tab closes |

Each device/browser has its own copy of the schedule. For a shared rota across everyone, you would need cloud sync (not included in this version).

## Google Calendar

On the **Calendar** page, use **Export ICS** for the active role tab, then import into Google Calendar (Settings → Import).
