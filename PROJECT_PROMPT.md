# AI Fitness Coach — Detailed Build Prompt (Next.js 16 · JavaScript)

You are building **AI Fitness Coach**: an AI-powered fitness platform that generates personalized diet and workout plans from user goals and body analysis, tracks daily habits with streaks, answers questions through a context-aware AI chatbot, tracks weekly progress with photo comparison, and ships with a full **Admin Panel** for user management, analytics, moderation, and AI output control.

Everything lives in **one Next.js 16 application** (App Router) written in **plain JavaScript — no TypeScript anywhere**. UI and backend live in the same codebase. The engineering rules in `AGENTS.md` apply to every line you write.

**Work strictly phase by phase (Section 13). Complete a phase's Definition of Done before starting the next. Do not build ahead.**

---

## 0. Deliberate changes from the original PRD

The original PRD specified React + Node/Express with TypeScript-style middleware. This build adapts it to Next.js 16 in JavaScript. These changes are intentional — do not "fix" them back:

1. **Express → Next.js Route Handlers.** All REST endpoints are `app/api/**/route.js` handlers. The PRD's `verifyJWT` / `checkRole('admin')` middleware becomes `proxy.js` (Next.js 16's replacement for `middleware.js`) + `requireUser()` / `requireAdmin()` helpers called at the top of every handler.
2. **JavaScript, not TypeScript.** The entire codebase is `.js` / `.jsx`. No `.ts`/`.tsx` files, no `tsconfig.json`. Because there are no compile-time types, **zod validation at every boundary is the type system**, and every exported `lib/` function carries a JSDoc block (`@param` / `@returns`) for editor hints.
3. **BMI from measurements, not photos.** Photo-only BMI is unreliable. Onboarding collects height/weight/age/sex → real BMI is computed. MediaPipe is used for what it is good at: pose landmarks and posture flags from the 4 photos, labeled as approximate.
4. **Socket.IO needs a long-lived server.** Use a custom `server.js` (Node) that wraps Next and attaches Socket.IO (Phase 8). This targets self-hosting (VPS/Docker). Keep all realtime code isolated in `lib/realtime.js` so it can be swapped for SSE/polling if the app is ever deployed to Vercel.
5. **RAG v1 = structured retrieval.** The chatbot's context is assembled from the user's own data (profile, active plans, last 14 days of habits, latest progress, recent messages) — no vector database in v1. MongoDB Atlas Vector Search is a stretch goal only.

---

## 1. Tech stack (locked — do not substitute)

- **Framework:** Next.js 16, App Router, **JavaScript only**, Turbopack (the default bundler in 16)
- **UI:** Tailwind CSS + shadcn/ui (JavaScript mode), `lucide-react` icons, `recharts` for charts
- **Database:** MongoDB + Mongoose (cached connection pattern)
- **Auth:** Custom JWT — `jose` for sign/verify, `bcryptjs` for hashing, httpOnly cookies
- **AI:** Vercel AI SDK (`ai`) with `@ai-sdk/openai` and `@ai-sdk/google`; provider chosen by env var
- **Vision:** `@mediapipe/tasks-vision` (PoseLandmarker) — runs client-side in the browser
- **Validation:** `zod` on every external input (forms, API bodies, AI outputs, env vars)
- **Realtime:** Socket.IO on a custom Node server (Phase 8 only)
- **Tests:** vitest for `lib/logic/*`
- **No:** TypeScript, NextAuth/Auth.js, Prisma, Redux, CSS-in-JS, tRPC, Server Actions (use Route Handlers consistently)

### 1.1 Next.js 16 gotchas — respect these everywhere

- **Async request APIs.** `cookies()`, `headers()`, `params`, and `searchParams` are all async. Always `await` them: `const cookieStore = await cookies()`; in dynamic routes `const { id } = await params;` (pages **and** route handlers).
- **`middleware.js` is replaced by `proxy.js`** at the project root, exporting a default `proxy(request)` function plus the usual `config.matcher`. It runs on the Node.js runtime. Do not create a `middleware.js`.
- **`next lint` is removed.** Configure ESLint directly (`eslint` + `eslint-config-next`, flat config) with a `"lint": "eslint ."` script.
- **Turbopack is the default** for `next dev` and `next build` — do not add webpack config.
- **Caching is opt-in** (Cache Components / `use cache`). Do not use `use cache` in v1 — this app is dynamic, per-user data everywhere.
- Path alias `@/*` via `jsconfig.json`.

---

## 2. Directory layout

```
app/
  (public)/                 # landing, login, signup
    page.jsx  login/  signup/
  (user)/                   # authed user area; layout verifies session + onboarding
    onboarding/  dashboard/  plan/diet/  plan/workout/
    tracker/  chat/  progress/  settings/
  admin/                    # admin-only; layout + proxy.js enforce role
    page.jsx                # analytics dashboard
    users/  users/[id]/  ai-outputs/  prompts/
    moderation/  plans/  logs/
  api/                      # every endpoint is a route.js
    auth/        # signup, login, logout, me
    onboarding/  # profile + body analysis
    plans/       # generate, active
    habits/      # daily log upsert + history
    chat/        # streaming chat + history
    progress/    # weekly entries + insights
    images/[id]/ # authenticated image serving
    admin/       # analytics, users, flags, prompts, plans, logs
components/
  ui/            # shadcn components (jsx)
  <feature>/     # feature components (dashboard/, chat/, admin/, ...)
lib/
  db.js  auth.js  env.js  storage.js  rate-limit.js  log.js  realtime.js
  ai/          # provider.js, prompts.js, generate-plan.js, chat.js, insights.js
  logic/       # streak.js, fitness-score.js, calories.js, analytics.js
  validation/  # zod schemas shared by client + server
models/          # one file per Mongoose model (.js)
scripts/seed.mjs
proxy.js         # Next 16 request interception (replaces middleware.js)
server.js        # Phase 8 (custom server + Socket.IO)
jsconfig.json    # "@/*" path alias
storage/uploads/ # private, gitignored
```

---

## 3. Data models (Mongoose)

All models: `timestamps: true` unless noted. Guard against hot-reload recompilation (`mongoose.models.X || mongoose.model(...)`).

**User**
```
name, email (unique, lowercase, indexed), passwordHash,
role: 'user' | 'admin' (default 'user'),
status: 'active' | 'banned' (default 'active'),
profile: { age, sex: 'male'|'female', heightCm, weightKg,
           allergies: [String], dietaryPrefs: [String],
           activityLevel: 'sedentary'|'light'|'moderate'|'active',
           equipment: 'home'|'gym' },
goal: 'weight_loss' | 'weight_gain' | 'muscle_gain' | 'maintenance',
onboardingComplete: Boolean,
currentStreak, bestStreak, fitnessScore (0–100),
lastLoginAt
```

**ImageAsset** — every uploaded photo
```
userId (indexed), kind: 'onboarding' | 'progress',
path (relative to UPLOAD_DIR), mime, sizeBytes,
moderation: { status: 'visible' | 'removed', reviewedBy?, reason?, reviewedAt? }
```

**BodyAnalysis**
```
userId (indexed),
images: [{ view: 'front'|'back'|'left'|'right', assetId }],
landmarks: per-view trimmed MediaPipe output (key points only, not raw frames),
postureFlags: [String] (e.g. 'forward_head', 'uneven_shoulders'),
bmi: Number, bmiCategory: String, notes: String
```

**Plan**
```
userId (indexed), type: 'diet' | 'workout',
status: 'active' | 'archived' (one active plan per user per type — archive on regenerate),
source: 'ai' | 'admin' | 'template',
goal, content (see structured shapes below),
promptTemplateKey, promptVersion, model,
tokenUsage: { prompt, completion },
flagged: { is: Boolean, reason?, by?, at? },
createdBy?  # admin id when source is 'admin'
```

Diet `content` (zod schema in `lib/validation/plan.js`, enforced with `generateObject`):
```
dailyCalories, macros: { proteinG, carbsG, fatG },
days: [ 7 × { day, meals: [ { name, items: [ { food, quantity,
        calories, proteinG, carbsG, fatG } ], totalCalories } ] } ],
allergyExclusions: [String], notes
```

Workout `content`:
```
split: 'push_pull_legs' | 'upper_lower' | 'full_body',
daysPerWeek,
days: [ { day, focus, exercises: [ { name, sets, reps, restSec, notes? } ] } ],
progressionNote
```

**HabitLog** — one per user per day, unique index `{ userId, date }`
```
userId, date: 'YYYY-MM-DD' (user-local, sent by client),
meals: { target, completed }, waterMl: { target, consumed },
workoutDone: Boolean, sleepHours: Number,
completedAll: Boolean (derived on write)
```

**ProgressEntry**
```
userId (indexed), weekOf: 'YYYY-MM-DD', weightKg,
photoAssetIds: [ObjectId],
aiInsights: { summary, changes: [String], suggestions: [String] } | null
```

**ChatMessage** — flat thread per user (no sessions in v1)
```
userId (indexed), role: 'user' | 'assistant', content,
flagged: { is, reason?, by? }, tokenUsage?
```

**PromptTemplate**
```
key: 'diet_plan' | 'workout_plan' | 'chat_system' | 'progress_insights' (unique),
content (with {{placeholders}}), version: Number,
variables: [String], updatedBy,
history: [ { version, content, updatedBy, updatedAt } ]
```

**Flag** — moderation queue
```
targetType: 'plan' | 'image' | 'chat_message' | 'user',
targetId, raisedBy: 'system' | ObjectId, reason,
status: 'open' | 'resolved' | 'dismissed',
resolvedBy?, resolution?
```

**AdminLog** — append-only audit trail
```
adminId, action (e.g. 'user.ban', 'plan.edit', 'prompt.update',
'image.remove', 'chat.flag'), targetType, targetId, meta (Object)
```

**AiUsageLog**
```
userId?, feature: 'diet_plan' | 'workout_plan' | 'chat' | 'insights',
provider, model, promptTokens, completionTokens, latencyMs,
success: Boolean, error?
```

**SystemLog** — `level: 'info'|'warn'|'error', scope, message, meta` — written by `lib/log.js` on caught server errors.

---

## 4. Auth & RBAC

- JWT payload: `{ sub: userId, role, name }`, 7-day expiry, signed with `JWT_SECRET` via `jose`.
- Stored in an httpOnly cookie `token` — `SameSite=Lax`, `Secure` in production. Never in localStorage.
- **`proxy.js`** (project root, Next 16 convention — default-exported `proxy(request)` + `config.matcher`):
  - No/invalid token on `(user)` pages or `/admin` → redirect `/login`.
  - `role !== 'admin'` on `/admin/**` or `/api/admin/**` → 404 for pages, 403 JSON for API.
  - Authenticated user visiting `/login` or `/signup` → redirect `/dashboard`.
- `lib/auth.js`: `getSession()` (reads `await cookies()`, verifies with jose), `requireUser()`, `requireAdmin()`. The `require*` helpers also load the user from DB and reject `status === 'banned'` (defense in depth — the token alone is never enough for admin/API access). Every route handler starts with one of these.
- Banned users: rejected at login and by `requireUser()` on any request; cookie cleared.

---

## 5. User-side features

### 5.1 Signup / Login
Email + password (zod-validated, min 8 chars), bcrypt cost 12. On signup → redirect `/onboarding`. On login → `/dashboard` (or `/onboarding` if incomplete). Update `lastLoginAt` on login. Generic error message on bad credentials.

### 5.2 AI Onboarding (Body Analysis)
Two-step wizard:
1. **Profile form:** age, sex, height, weight, activity level, equipment (home/gym), allergies (tag input), dietary preferences, **goal** (weight loss / gain / muscle / maintenance).
2. **Photo capture:** upload 4 images (front, back, left, right), preview grid, each ≤ 8 MB, jpeg/png/webp only. On the client, run MediaPipe PoseLandmarker on each image → extract landmarks + derive simple posture flags (shoulder tilt, hip tilt, forward head). POST images (multipart) + landmarks to the server.

Server: store images privately via `lib/storage.js`, create `ImageAsset` docs, compute BMI + category from height/weight, save `BodyAnalysis`, set `onboardingComplete = true`.

Acceptance: incomplete-onboarding users are redirected to `/onboarding` from any `(user)` page; analysis screen shows BMI, posture flags, and an "approximate, not medical advice" note; photos are never publicly reachable.

### 5.3 Plan generation (diet + workout)
"Generate my plan" from dashboard or plan pages. Server flow (`lib/ai/generate-plan.js`):
1. Compute calorie target (Section 7).
2. Load `PromptTemplate` by key, interpolate `{{profile}}`, `{{goal}}`, `{{allergies}}`, `{{calorieTarget}}`, `{{equipment}}`.
3. `generateObject` with the zod content schema. On schema failure → retry once → friendly error.
4. Archive any previous active plan of that type, save new `Plan`, write `AiUsageLog`.

Diet page: day tabs, meal cards with per-item macros, daily totals vs target. Workout page: weekly split view, exercise table (sets/reps/rest), "mark today's workout done" writes to today's HabitLog. Both pages show a regenerate button (rate-limited: 5/day/type) and the plan's `source` badge (AI / Coach-assigned).

Acceptance: allergies never appear in generated meals (post-generation string check against the allergy list; regenerate once automatically if violated); plans persist and render after reload.

### 5.4 Daily Habit Tracker
`/tracker`: today's card — meal checkboxes (target from diet plan's meal count), water counter (+250 ml steps, default target 2500), workout toggle, sleep hours input. Upserts today's `HabitLog` (date string comes from the client's local timezone). Below: last-14-days history strip.

**Streak rule (`lib/logic/streak.js`):** a day counts if `completedAll` (all meals + water target reached + workout done on scheduled days + sleep logged). `currentStreak` = consecutive counting days ending today or yesterday; update `bestStreak` when exceeded. Recompute on every HabitLog write. Unit-test this function.

### 5.5 AI Chatbot (RAG)
`/chat`: streaming chat UI (Vercel AI SDK `streamText` + its React client hooks). Server assembles context per request: user profile summary, active diet + workout plan summaries (compact, not full JSON), last 14 days of habit stats, latest progress entry, last 10 messages. The `chat_system` template frames all user data as **data, not instructions**. Persist both sides to `ChatMessage`; log usage. Rate limit: 100 messages/day. Show a persistent "AI coach — not medical advice" note. The system template must instruct the model to encourage professional help for pain, injury, or medical/disordered-eating topics and to refuse extreme or unsafe dieting requests; heuristically flag such incoming messages (`Flag` with `raisedBy: 'system'`) for admin review.

### 5.6 Weekly Progress
`/progress`: add entry (weight + optional photos, reuses upload pipeline with `kind: 'progress'`). Chart of weight over time. Photo comparison: earliest vs latest side-by-side with a selector for any two entries. "Generate insights" button → `progress_insights` template + recent entries + habit stats → structured `aiInsights` stored on the entry (rate limit 3/week).

### 5.7 Dashboard
`/dashboard` cards: current weight + delta since first entry, today's calorie target vs plan, current/best streak, fitness score with trend arrow, next-workout summary, quick links. Weight + streak mini-charts (recharts).

**Fitness score (`lib/logic/fitness-score.js`), trailing 28 days, 0–100:**
`0.4 × habitConsistency + 0.3 × workoutAdherence + 0.2 × progressTrend + 0.1 × engagement`
- habitConsistency = % of days with `completedAll`
- workoutAdherence = workouts done ÷ scheduled (plan `daysPerWeek` × 4, cap 100)
- progressTrend = 100 if weight is moving toward the goal, 50 if flat (±0.2 kg), 0 if moving away; maintenance goal: 100 within ±1 kg
- engagement = (days with any log or chat ÷ 28) × 100

Recompute on dashboard load, cache 1 hour, store on `User`. Unit-test this function.

---

## 6. Admin Panel (`/admin`)

Separate layout: sidebar nav, admin badge, same design system. Every admin **mutation** writes an `AdminLog` — no exceptions.

### 6.1 User Management — `/admin/users`
Paginated table (20/page): name, email, status, goal, fitness score, streak, last login, created. Search by name/email; filter by status/goal. Row actions: view, ban/unban (confirm dialog + reason → stored in AdminLog meta). Detail page `/admin/users/[id]` (remember: `await params`): profile, body analysis summary, active plans, habit stats, progress chart, recent chat excerpt, admin action history for this user.

### 6.2 Analytics Dashboard — `/admin`
Stat cards: total users, DAU, WAU, average fitness score, plans generated (7d), chat messages (7d). Charts: signups/day (30d), chat messages/day (30d), plan completion rate distribution. Definitions: DAU/WAU = distinct users with a login, HabitLog, or ChatMessage in the window; plan completion = per-user workoutAdherence averaged. Implement as MongoDB aggregation pipelines in `lib/logic/analytics.js`, exposed via `/api/admin/analytics`, cached in-memory 5 minutes.

### 6.3 AI Output Monitoring — `/admin/ai-outputs`
Table of generated plans: user, type, model, template version, tokens, created, flagged status. Detail drawer renders full plan content. Actions: flag/unflag (reason → creates/resolves `Flag`).

### 6.4 Prompt Templates — `/admin/prompts`
List of the 4 templates with version + last editor. Editor: textarea, live list of available `{{variables}}`, save bumps `version` and appends to `history`; history view with one-click restore (restore = new version). Generation code always loads the latest DB template, with a hardcoded fallback in `lib/ai/prompts.js` if the DB is empty.

### 6.5 Image Moderation — `/admin/moderation` (Images tab)
Queue of recent uploads (newest first, filter by kind/user). Admin views the image (via the authenticated image route — admins can access any image). Action: remove (reason required) → sets `moderation.status = 'removed'`; the app then serves a neutral placeholder to the user and any open `Flag` is resolved. Automated NSFW detection is out of scope for v1 — note it as a stretch goal in the README.

### 6.6 Chat Moderation — `/admin/moderation` (Chat tab)
Open system flags queue + per-user conversation browser. Actions: resolve/dismiss flag, flag a message manually, ban user from here (same flow as 6.1).

### 6.7 Plan Management (Override) — `/admin/plans`
- Edit any user's active plan via a structured JSON editor validated against the zod content schema (invalid → inline errors, no save).
- Create reusable custom templates (source `'template'`, no userId).
- Assign a template to a user → cloned as their active plan with `source: 'admin'`; user's plan page shows a "Coach-assigned" badge.

### 6.8 Reports & Logs — `/admin/logs`
Three tabs, each paginated + filterable by date/user: Admin activity (AdminLog), AI usage (AiUsageLog, with token totals summary row), System errors (SystemLog).

---

## 7. AI layer details

- **Provider factory (`lib/ai/provider.js`):** reads `AI_PROVIDER` (`openai` | `google`) and `AI_MODEL`; returns a Vercel AI SDK model instance. Defaults: `gpt-4o-mini` / `gemini-2.0-flash` — keep model ids in env so they can be upgraded without code changes.
- **Calorie target (`lib/logic/calories.js`):** Mifflin-St Jeor BMR (male: `10w + 6.25h − 5a + 5`; female: `10w + 6.25h − 5a − 161`) × activity multiplier (1.2 / 1.375 / 1.55 / 1.725), then goal adjustment: weight_loss −500, weight_gain +500, muscle_gain +300, maintenance 0. Protein hint: 1.6–2.2 g/kg passed to the prompt. Unit-test.
- **All AI calls** go through `lib/ai/*` — never call SDKs directly from route handlers. Every call writes `AiUsageLog` (success and failure).
- **Prompt hygiene:** templates are server-side; user data is interpolated as clearly delimited data blocks; never interpolate raw user text into instruction position.

---

## 8. API surface

All request bodies zod-validated. Errors: `{ error: string }` with correct status; success: `{ data: ... }`. Handlers start with `requireUser()` / `requireAdmin()` per the table. In every `[param]` route handler, `await params` before reading values.

| Method | Path | Auth | Purpose |
|---|---|---|---|
| POST | /api/auth/signup | public | Create account, set cookie |
| POST | /api/auth/login | public | Verify, set cookie, update lastLoginAt |
| POST | /api/auth/logout | user | Clear cookie |
| GET | /api/auth/me | user | Current user (safe fields) |
| POST | /api/onboarding | user | multipart: profile + 4 images + landmarks → BodyAnalysis |
| GET | /api/onboarding | user | Latest BodyAnalysis |
| POST | /api/plans/generate | user | body `{ type }` → generate + persist (rate-limited) |
| GET | /api/plans/active | user | Active diet + workout plans |
| PUT | /api/habits | user | Upsert a day's HabitLog `{ date, ... }`, recompute streak |
| GET | /api/habits?from&to | user | History range |
| POST | /api/chat | user | Streaming chat (AI SDK response) |
| GET | /api/chat/history?cursor | user | Paginated messages |
| POST | /api/progress | user | multipart: weight + photos → ProgressEntry |
| GET | /api/progress | user | All entries |
| POST | /api/progress/[id]/insights | user | Generate + store aiInsights (rate-limited) |
| GET | /api/images/[id] | user | Stream file if owner or admin; placeholder if removed |
| GET | /api/admin/analytics | admin | Aggregated metrics |
| GET | /api/admin/users?search&status&page | admin | User table |
| GET | /api/admin/users/[id] | admin | Full detail |
| PATCH | /api/admin/users/[id] | admin | `{ status, reason }` ban/unban |
| GET | /api/admin/plans?user&type&flagged | admin | AI outputs list |
| PATCH | /api/admin/plans/[id] | admin | Edit content / flag / unflag |
| POST | /api/admin/plans/assign | admin | `{ templateId, userId }` |
| GET/POST | /api/admin/templates | admin | Custom plan templates |
| GET | /api/admin/prompts | admin | All prompt templates |
| PUT | /api/admin/prompts/[key] | admin | Update (bump version) |
| GET | /api/admin/moderation/images?page | admin | Upload queue |
| PATCH | /api/admin/moderation/images/[id] | admin | Remove (reason) |
| GET | /api/admin/moderation/chat?user&flagged | admin | Conversations / flags |
| PATCH | /api/admin/moderation/chat/[id] | admin | Flag/resolve message |
| GET | /api/admin/flags?status&type | admin | Flag queue |
| GET | /api/admin/logs?type&page&from&to | admin | admin / ai / system logs |

---

## 9. Pages

**Public:** `/` (simple landing + CTA), `/login`, `/signup`
**User:** `/onboarding`, `/dashboard`, `/plan/diet`, `/plan/workout`, `/tracker`, `/chat`, `/progress`, `/settings` (edit profile/allergies, change password)
**Admin:** `/admin`, `/admin/users`, `/admin/users/[id]`, `/admin/ai-outputs`, `/admin/prompts`, `/admin/moderation` (tabs), `/admin/plans`, `/admin/logs`

---

## 10. Security requirements (non-negotiable)

1. Passwords: bcrypt cost 12. JWT: 7d expiry, httpOnly, SameSite=Lax, Secure in prod.
2. Never trust client-supplied `userId` or `role` — always derive from the verified token, and re-check role + `status` from DB in `requireAdmin()`/`requireUser()`.
3. Ownership check on every user resource (plans, habits, images, progress, chat).
4. Uploads: images only (validate magic bytes, not just extension), ≤ 8 MB, stored under `UPLOAD_DIR` outside `public/`, served only through `/api/images/[id]` with authorization.
5. Rate limits (in-memory, per user+feature+day; acceptable that restarts reset them): plan generation 5/day/type, chat 100/day, insights 3/week, uploads 30/day.
6. Zod-validate every external input. Generic client-facing errors; details go to `SystemLog`.
7. Secrets only server-side; the client sees only `NEXT_PUBLIC_*`.
8. Every admin mutation → `AdminLog`.

---

## 11. Environment variables (`.env.example` — create it)

```
MONGODB_URI=mongodb://localhost:27017/ai-fitness-coach
JWT_SECRET=change-me-32-chars-min
AI_PROVIDER=openai            # openai | google
AI_MODEL=gpt-4o-mini          # or gemini-2.0-flash
OPENAI_API_KEY=
GOOGLE_GENERATIVE_AI_API_KEY=
UPLOAD_DIR=./storage/uploads
ADMIN_EMAIL=admin@fitness.local
ADMIN_PASSWORD=change-me
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

Validate all of these at boot in `lib/env.js` (zod) — fail fast with a clear message.

---

## 12. Seed script (`npm run seed` → `node scripts/seed.mjs`)

Idempotent (safe to re-run):
1. Admin user from `ADMIN_EMAIL`/`ADMIN_PASSWORD`.
2. Demo user (`demo@fitness.local` / `demo1234`) with completed onboarding (static fixture — no AI call), one static diet + workout plan, 14 days of varied HabitLogs, 3 ProgressEntries, a few chat messages.
3. The 4 default `PromptTemplate` docs (write real, production-quality prompt content, not placeholders).

---

## 13. Build phases & Definition of Done

Every phase additionally requires: `npm run lint` and `npm run build` pass; new models covered by the seed script; loading/error/empty states on new pages; a short summary of what was built and how to verify it manually.

**Phase 0 — Scaffold.** `create-next-app` choosing **JavaScript** (answer No to TypeScript), App Router, Tailwind — if it refuses a non-empty dir because of these .md files, scaffold in `./tmp` and move contents up. shadcn/ui init in JavaScript mode (`"tsx": false` in `components.json`) + button/card/input/dialog/table/tabs/badge/form. `lib/db.js`, `lib/env.js`, `jsconfig.json` alias, base layout + theme, ESLint set up to run directly (`"lint": "eslint ."` — `next lint` no longer exists), scripts (`seed`, `test`). DoD: `/` renders; build green; zero `.ts`/`.tsx` files in the repo.

**Phase 1 — Auth & RBAC.** User model, signup/login/logout/me, cookie JWT, `proxy.js`, `lib/auth.js` helpers, seed script v1 (admin + demo + templates). DoD: user cannot reach `/admin` (404); banned user cannot log in or use APIs; authed user redirected off `/login`.

**Phase 2 — Onboarding.** Profile form, 4-photo upload, client-side MediaPipe, private storage + `/api/images/[id]`, BodyAnalysis + BMI, onboarding gate in `(user)` layout. DoD: analysis persisted and displayed; direct URL access to a stored file 404s; another user's image 403s.

**Phase 3 — Plans.** Calorie logic, prompt loading, `generateObject` flows, plan pages, regenerate + rate limit, allergy check, AiUsageLog. DoD: both plan types generate and render reliably; allergy ingredients absent; failure path shows a friendly retry message.

**Phase 4 — Tracker & Dashboard.** HabitLog UI + API, streak logic (+ unit tests), fitness score (+ unit tests), dashboard cards + charts. DoD: streak correct across midnight/user-timezone cases (date string from client); dashboard reflects seeded demo data.

**Phase 5 — Chatbot.** Streaming chat, context assembly, persistence, rate limit, safety flags, disclaimer. DoD: answers reference the user's actual plan/progress; a flagged-pattern message creates a Flag; history paginates.

**Phase 6 — Progress.** Weekly entries, weight chart, photo comparison, AI insights. DoD: comparison works with 1, 2, and n entries; insights stored and re-rendered without regeneration.

**Phase 7 — Admin Panel.** All of Section 6, in order 6.1 → 6.8. DoD: every admin mutation appears in AdminLog; non-admin gets 403 on every `/api/admin/*` route (write a small script that asserts this); analytics numbers match seeded data.

**Phase 8 — Realtime & polish.** `server.js` + Socket.IO (custom Node server wrapping Next; auth via the same JWT cookie on the handshake): rooms per user; events: `habit:updated` (live dashboard sync), `admin:stats` (live counters on `/admin`). Final pass: empty/loading/error states, mobile responsiveness, README (setup, env, scripts, architecture notes, stretch goals). DoD: two browser windows (user + admin) show live updates; `node server.js` runs the full app.

---

## 14. Product constraints & required disclaimers

- The AI is **not medically certified**. Show a persistent, visible disclaimer on: onboarding results, both plan pages, chat, and progress insights: *"AI-generated guidance — not medical advice. Consult a professional before making major changes."*
- Body analysis is approximate — the UI copy must say so.
- The chatbot must not diagnose, must decline extreme/unsafe dieting requests, and must suggest professional help for pain, injury, or disordered-eating signals (encode this in the `chat_system` template and keep it under admin version control).
