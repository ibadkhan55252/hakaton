# AI Fitness Coach — Complete Implementation Plan

## Current Status
- ✅ Phase 0: Scaffold
- ✅ Phase 1: Auth & RBAC  
- ✅ Phase 2: Onboarding
- ✅ Phase 3: Plans
- ⏳ Phase 4: Tracker & Dashboard (in progress)
- ❌ Phase 5: Chatbot
- ❌ Phase 6: Progress
- ❌ Phase 7: Admin Panel
- ❌ Phase 8: Realtime & Polish

---

## Phase 4: Tracker & Dashboard

### Models to Create
- [ ] HabitLog model (`models/habit-log.js`)
- [ ] ProgressEntry model (`models/progress-entry.js`)

### Logic Functions
- [ ] `lib/logic/streak.js` — streak calculation + unit tests
- [ ] `lib/logic/fitness-score.js` — fitness score calculation + unit tests

### API Endpoints
- [ ] PUT `/api/habits` — upsert HabitLog
- [ ] GET `/api/habits?from&to` — history range
- [ ] GET `/api/progress` — all entries  
- [ ] POST `/api/progress` — create entry
- [ ] POST `/api/progress/[id]/insights` — generate insights

### Pages
- [ ] Complete `/tracker` page (daily logging UI)
- [ ] Complete `/progress` page (weekly entries + charts)
- [ ] Update `/dashboard` with real data

---

## Phase 5: Chatbot

### Models
- [ ] ChatMessage model (`models/chat-message.js`)

### Logic
- [ ] `lib/ai/chat.js` — streaming chat + context assembly
- [ ] System prompt template management

### API Endpoints  
- [ ] POST `/api/chat` — streaming chat endpoint
- [ ] GET `/api/chat/history?cursor` — paginated history

### Pages
- [ ] Create `/chat` page with streaming UI

---

## Phase 6: Progress

### Features
- [ ] Weight tracking chart (recharts)
- [ ] Photo comparison UI
- [ ] AI insights generation

### API Updates
- [ ] Photo upload to progress endpoint
- [ ] Insights generation with rate limit

---

## Phase 7: Admin Panel

### Models
- [ ] AdminLog model
- [ ] Flag model

### Pages
- [ ] `/admin` — analytics dashboard
- [ ] `/admin/users` — user management table
- [ ] `/admin/users/[id]` — user detail page
- [ ] `/admin/ai-outputs` — plan monitoring
- [ ] `/admin/prompts` — template editor
- [ ] `/admin/moderation` — images + chat moderation tabs
- [ ] `/admin/plans` — plan override UI
- [ ] `/admin/logs` — activity/AI/system logs

### API Endpoints (Admin)
- [ ] GET `/api/admin/analytics` — aggregated metrics
- [ ] GET/PATCH `/api/admin/users*` — user management
- [ ] GET/PATCH `/api/admin/plans*` — plan management
- [ ] GET/PUT `/api/admin/prompts` — template management
- [ ] GET/PATCH `/api/admin/moderation/*` — moderation queue
- [ ] GET `/api/admin/logs` — audit trails

---

## Phase 8: Realtime & Polish

### Features
- [ ] Custom `server.js` with Socket.IO
- [ ] Live dashboard updates
- [ ] Live admin stats
- [ ] Complete empty/loading/error states
- [ ] Mobile responsiveness pass
- [ ] README documentation

---

## Implementation Order (Recommended)

1. **Phase 4.1** — Create models & core logic (streak, fitness score)
2. **Phase 4.2** — Build tracker UI & API
3. **Phase 4.3** — Complete dashboard with real data
4. **Phase 5** — Chatbot with streaming
5. **Phase 6** — Progress tracking
6. **Phase 7** — Admin panel (largest phase)
7. **Phase 8** — Realtime features

---

## Success Criteria

- ✅ All 27 API endpoints implemented
- ✅ All 13 pages functional
- ✅ All models in database
- ✅ All logic functions unit tested
- ✅ Build & lint passing
- ✅ Demo user has all data types
- ✅ Security requirements met
- ✅ Medical disclaimers displayed
