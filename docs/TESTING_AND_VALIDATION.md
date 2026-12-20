# Testing and Validation Report

**Date:** 2026-12-20

> **Honesty rule:** Only tests actually executed in this workspace are marked **Passed**. Manual browser, physical-device AR, and live Gemini API checks that were not performed here are explicitly marked **Pending manual test**.

---

## 1. Automated Unit Tests (`npm test`) — **PASSED (30/30)**
Executed with Node.js `v24.14.1` built-in test runner (`node --test backend/*.test.js backend/*.test.ts`):

| Suite | File | Count | Status | What Is Verified |
|---|---|---:|:---:|---|
| AI Tutor Backend | [tutor.test.js](file:///c:/projects/LearnSphereAI/backend/tutor.test.js) | 8 | **Passed** | All 8 modes exist with distinct system instructions & demo outputs, alias resolution, component & wrong-answer prompt injection, multi-turn history forwarding, request validation, provider errors, `429` rate limiting |
| Adaptive Engine | [adaptive.test.ts](file:///c:/projects/LearnSphereAI/backend/adaptive.test.ts) | 12 | **Passed** | Unassessed concepts return `null`, single answer damped below 80%, repeated evidence raises confidence, incorrect answers lower score, difficulty weighting, recency decay, exact percentage-point change, skipped pre-test handling, recommendation prioritization, revision intervals, store recovery, honest report labels |
| AR Registry & Pose | [ar.test.ts](file:///c:/projects/LearnSphereAI/backend/ar.test.ts) | 7 | **Passed** | Ready experiences, case-insensitive payload lookup, planned-marker exclusion, marker SVGs exist on disk, `object-cover` mapping, centroid/scale/roll estimation, EMA smoothing, tracking-loss expiry |
| i18n & Pathways | [i18n.test.ts](file:///c:/projects/LearnSphereAI/backend/i18n.test.ts) | 3 | **Passed** | Exact EN/TA translation key parity, Tamil string lookup, all 6 lessons have ≥ 3 MCQs and ≥ 2 objectives |

---

## 2. Production Build & TypeScript Check (`npm run build`) — **PASSED**
Executed `tsc --noEmit && vite build`:
- **TypeScript errors:** `0`
- **Build output (code-split):**
  - `dist/index.html` — `0.90 kB` (gzip `0.51 kB`)
  - `dist/assets/index-BJ97DQmF.css` — `42.82 kB` (gzip `8.07 kB`)
  - `dist/assets/HeartViewer3D-*.js` — `29.64 kB` (gzip `8.06 kB`, lazy-loaded)
  - `dist/assets/ARMarkerScanner-*.js` — `144.23 kB` (gzip `52.88 kB`, lazy-loaded)
  - `dist/assets/ModelViewerInner-*.js` — `331.59 kB` (gzip `112.08 kB`, lazy-loaded)
  - `dist/assets/index-*.js` — `361.50 kB` (gzip `107.49 kB`)
  - `dist/assets/GLTFLoader-*.js` — `577.09 kB` (gzip `146.31 kB`, shared lazy chunk)
- **Known non-blocking warnings:**
  - Vite 8 emits deprecation notices from `@vitejs/plugin-react` 4.3.4 (`esbuild` / `optimizeDeps.esbuildOptions`).
  - `GLTFLoader` shared lazy chunk exceeds Vite's default `500 kB` advisory threshold.

---

## 3. Manual Verification Status (Pending — Not Yet Executed Here)

| Check | Status | Exact Procedure to Verify |
|---|---|---|
| Live Gemini API calls | **Pending manual test** | Set valid `GEMINI_API_KEY` and `GEMINI_MODEL` in `.env`, run `npm run api`, verify `GET /api/health` returns `"mode":"live"`, and test Left Ventricle prompts across all 8 modes. |
| Interactive Desktop WebGL visual check | **Pending manual test** | Run `npm run dev`, open `/#/lesson/human-heart`, verify orbit/zoom/pan, click all 4 chambers + 4 valves, toggle eye icons, run circulation Play/Pause. |
| Physical-device AR (Android Chrome / iOS Safari) | **Pending manual test** | Serve over HTTPS, open `/#/scan`, grant camera permission, point at `heart-marker.svg`, test moving closer/farther/tilting, cover marker for >1s (confirm model hides), click **Exit AR** (confirm camera LED/indicator turns off). |
| Screen-reader & keyboard walkthrough | **Pending manual test** | Tab through skip-to-content link, sidebar, EN/தமிழ் toggle, quiz options, and onboarding wizard using NVDA / TalkBack. |
| Browser refresh persistence | **Pending manual test** | Complete Pre-Test, switch to Tamil, reload page, verify profile, language, and Pre-Test score remain stored. |
