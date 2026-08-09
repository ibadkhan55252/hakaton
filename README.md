# AI Fitness Coach

A full-stack AI-powered fitness coaching app built with **Next.js 16 (App Router)**, **MongoDB Atlas**, and the **AI SDK**. Users get a personalized onboarding wizard, AI-generated diet & workout plans, a daily habit tracker with streaks, a context-aware AI coach chat, and weekly photo progress tracking with AI insights.

## Features

- **Onboarding wizard** — goal, stats, lifestyle, and dietary preferences drive every AI output
- **AI diet & workout plans** — 7-day meal plans (per-meal macros, allergy-safe) and weekly training splits generated with Gemini / OpenAI, validated against a strict schema, with graceful mock fallback
- **AI Coach chat** — streaming responses grounded in the user's profile, active plans, habits, and progress (rate-limited, 100 msgs/day)
- **Daily tracker** — meals, water, workout, and sleep logging with streak calculation
- **Progress photos** — weekly uploads stored in MongoDB, before/after comparison slider, AI-generated weekly insights
- **Dashboard** — streak, fitness score, weight trend, and habit consistency charts
- **RBAC** — user/admin roles, protected routes, admin-only endpoints
- **Prompt template system** — AI prompts stored in the DB and editable without code changes

## Tech Stack

- **Next.js 16** (App Router, Turbopack, React Compiler) — plain JavaScript
- **MongoDB + Mongoose** — users, plans, habit logs, progress entries, chat messages, AI usage logs, prompt templates
- **AI SDK v7** — `streamText` / `generateObject` with Google Gemini (default) or OpenAI
- **Zod** — schema validation (API + AI output)
- **Tailwind CSS + shadcn/ui** — emerald/amber design system
- **Vitest + Playwright** — unit and E2E tests

## Getting Started

### 1. Environment variables

Copy `.env.example` to `.env.local` and fill in real values:

```bash
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>/ai-fitness-coach
JWT_SECRET=<long-random-string>
AI_PROVIDER=google            # openai | google
AI_MODEL=gemini-2.0-flash     # or gpt-4o-mini
GOOGLE_GENERATIVE_AI_API_KEY= # or OPENAI_API_KEY
ADMIN_EMAIL=admin@fitness.local
ADMIN_PASSWORD=change-me
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 2. Install & seed

```bash
npm install
npm run seed        # creates admin + demo users, demo plans, prompt templates
npm run dev         # http://localhost:3000
```

### 3. Demo accounts

| Role  | Email                 | Password    |
| ----- | --------------------- | ----------- |
| Admin | `admin@fitness.local` | `change-me` |
| Demo  | `demo@fitness.local`  | `demo1234`  |

> Change `ADMIN_PASSWORD` in `.env.local` before deploying, then re-run `npm run seed` (or update the user in MongoDB) to apply it.

## Scripts

```bash
npm run dev        # development server
npm run build      # production build
npm run start      # production server
npm run lint       # ESLint
npm run test       # Vitest unit tests
npm run test:e2e   # Playwright E2E tests
npm run seed       # idempotent DB seed
```

## Project Structure

```
src/
├── app/
│   ├── (app)/            # authenticated pages: dashboard, plan, tracker, chat, progress, onboarding
│   ├── (public)/         # landing, login, signup
│   └── api/              # auth, profile, plans, habits, chat, progress, onboarding
├── components/           # app shell, onboarding gate, progress photo grid, comparison slider, ui/
├── lib/
│   ├── ai/               # chat, plan generation, progress insights, prompts, provider
│   ├── logic/            # calories, streaks, fitness score (+ unit tests)
│   └── auth.js, db.js, env.js, http.js, rate-limit.js, token.js, validation/
├── models/               # Mongoose models
├── proxy.js              # request interception (auth redirects, admin guards)
└── middleware.js         # (legacy, unused)
```

## Deployment (Vercel)

1. Push this repo to GitHub and import it in Vercel.
2. Add the environment variables from `.env.example` (real values) in **Project → Settings → Environment Variables**.
3. Deploy. Run `npm run seed` once against your production database (e.g. via a one-off script or locally with the production `MONGODB_URI`).

> Photos are stored as data-URLs in MongoDB, so no persistent filesystem is required on serverless.

## Security Notes

- `.env.local` is gitignored — never commit real secrets.
- Admin routes are protected by the proxy and DB-backed `requireAdmin`.
- AI usage is rate-limited per user per feature.