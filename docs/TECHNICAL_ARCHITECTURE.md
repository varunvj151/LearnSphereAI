# LearnSphere AI — Technical Architecture

## 1. High-Level Architecture

```
Browser / Capacitor WebView
  ├── React 18 + TypeScript + Vite 8 + Tailwind CSS 3
  │     ├── HashRouter (static & WebView compatible)
  │     ├── AppShell (responsive sidebar + topbar + mobile nav)
  │     ├── Lazy 3D Engine 1: @google/model-viewer (earth.glb)
  │     ├── Lazy 3D Engine 2: Three.js + GLTFLoader + OrbitControls (human-heart.glb)
  │     └── Local Persistence: frontend/src/lib/storage.ts (localStorage)
  │
  └── Vite /api proxy ──► Express Backend (backend/server.js, 127.0.0.1:8787)
                            ├── GET  /api/health
                            └── POST /api/tutor (input validation + demo fallback)
                                  └── Gemini REST API (server-side GEMINI_API_KEY)
```

## 2. Code-Splitting & Performance
- The main dashboard bundle stays small because both 3D engines are **dynamically imported** (`React.lazy` + `Suspense`):
  - `ModelViewerInner` wraps `@google/model-viewer` for Planet Earth.
  - `HeartViewer3D` wraps `three`, `GLTFLoader`, and `OrbitControls` for the Human Heart.

## 3. Data Flow — Context-Aware 8-Mode AI Tutoring
1. Learner clicks a 3D mesh (via Three.js `Raycaster`) or a component in the left anatomy panel.
2. `HeartWorkspacePage` resolves the `HeartComponent` record (exact GLB `meshName`, location, function, relationship, fact).
3. `TutorConversation` (reused by `HeartTutorPanel` and `TutorSection`) posts structured JSON to `POST /api/tutor`:
   - Required: `question`, `lesson`, `level`, `context`
   - Optional: `lessonId`, `subject`, `pathway`, `componentId`, `componentName`, `componentExplanation`, `mode` (8 distinct IDs), `history` (up to 12 turns stored in `sessionStorage`), `incorrectAnswers` (session quiz mistakes).
4. `backend/server.js` applies per-IP sliding-window rate limiting (`30/min` default), `24kb` payload limit, and `validateTutorRequest`.
5. `backend/tutor.js` builds mode-specific grounded system instructions, applies an `AbortController` timeout (`15s` default), calls Gemini REST API (or returns labelled demo mode), and returns `answer`, `referenceBasis`, `suggestedFollowUps`, and Stage 4 `adaptiveMeta`.

## 4. Persistence Schema (`localStorage`)
- `path`: active learner pathway ID (backward-compatible with v0.1).
- `progress`: `Record<lessonId, bestOrLatestScore>` (backward-compatible with v0.1).
- `ls_goal_v1`: user-entered learning goal.
- `ls_last_lesson_v1`: last opened lesson ID.
- `ls_active_days_v1`: ISO day keys (`YYYY-MM-DD`) used to compute real streak count.
- `ls_activity_v1`: latest 20 timestamped activity events.
- `ls_adaptive_v1`: versioned adaptive store (`schemaVersion: 1`, `attempts`, `skippedPreTestLessons`, `revisionItems`, `completedRecommendationIds`).
- `ls_profile_v1`: optional display name, learning level, subject interests, onboarding flag.
- `ls_locale_v1`: active UI language (`en` | `ta`).
- `ls_heart_lab_v1`: real Heart Lab 2.0 activity (structures explored, guided lessons completed, circulation cycle flag, challenges completed).
- Note: `localStorage` is local browser persistence, not cloud sync or authentication.

## 5. Security & Reliability
- `GEMINI_API_KEY` stays strictly server-side in `backend/tutor.js`.
- Request payload capped at `24kb`; all required and optional fields validated; per-IP rate limiting (`30/min` default).
- Camera AR (`ARMarkerScanner.tsx`) runs only on HTTPS/`localhost`, handles permission denial gracefully, stops all `MediaStreamTrack`s on exit/unmount, and never loads conflicting AR frameworks simultaneously.
- Missing keys or offline API never crash the frontend — the UI degrades gracefully to explicit demo mode or actionable error states.
