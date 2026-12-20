# LearnSphere AI handoff

## Run
`npm install`, then `npm run api` and `npm run dev` in two terminals. `npm test`, `npm run build`.
Copy `.env.example` to `.env` and set `GEMINI_API_KEY` and `GEMINI_MODEL`. Without them the tutor runs in labelled demo mode.

## Completed Stages
- **Stage 1:** Project audit (`docs/PROJECT_AUDIT.md`), competitor analysis (`docs/COMPETITIVE_ANALYSIS.md`), modular `features/` + `components/` refactor, design system, responsive Dashboard with real `localStorage` metrics, lazy-loaded `model-viewer`.
- **Stage 2:** Flagship **Human Heart Anatomy** 3D workspace (`/#/lesson/human-heart`) using the real **NIH Human Reference Atlas `VH_M_Heart` v1.2 GLB** (CC BY 4.0, 14 individually selectable meshes, 164K tris), Three.js raycast selection, per-mesh visibility toggles, oxygen-coded coloring, projected 2D labels, 7 guided steps, 15-stop blood circulation simulator, component-aware `/api/tutor` integration, and component-based quiz.
- **Stage 3:** **8-mode Context-Aware AI Tutor** (`backend/tutor.js`, `backend/server.js`, `TutorConversation.tsx`) with distinct system instructions, multi-turn `sessionStorage` chat, wrong-answer awareness, suggested follow-ups, copy/retry/clear UX, grounding rules, validation, per-IP rate limiting, timeout handling, Stage 4 `adaptiveMeta`, and comprehensive unit tests.
- **Stage 4:** **Adaptive Learning & Intelligence Engine** (`frontend/src/adaptive/`) with 10 Human Heart concepts, distinct 6-item Pre-Test & Post-Test banks, transparent `HeuristicMasteryEstimator` (BKT-ready interface), percentage-point comparison screen, evidence-based recommendations, simple spaced-repetition revision queue, live `/#/analytics` dashboard, downloadable `.md`/`.json` learning reports, versioned `ls_adaptive_v1` store, and 12 new unit tests.
- **Stage 5 / 5.1:** **Scan-to-Learn AR** (`/#/scan`) with reusable `arExperiences` registry, real scannable SVG markers (`heart-marker.svg`, `earth-marker.svg`), continuous `jsQR` 4-corner tracking (~15 fps), `pose.ts` 2.5D marker-relative pose estimation (`object-cover` mapping, centroid projection, apparent scale, roll, foreshortening, EMA smoothing), live green corner quad, `900ms` tracking-loss hiding, Lock View toggle, strict camera track cleanup, and fallback to the 3D Heart Lab. (Honest note: 2.5D marker-anchored tracking, not calibrated 6-DoF PnP/SLAM.)
- **Stage 6:** **Onboarding & Learner Profile** (`/#/onboarding` + upgraded `/#/settings`, persisted in `ls_profile_v1` with no fake auth), **English & Tamil (`en`/`ta`) Localisation** (`I18nContext`, `translations.ts`, `Noto Sans Tamil`, persisted in `ls_locale_v1`), **enriched 5 pathways** (all lessons now have 3+ concept-tagged MCQs), and accessibility polish (skip link, `aria-current`, dynamic `<html lang>`).
- **Stage 7:** **Final QA & Judge Preparation** — created `JUDGE_DEFENSE.md` (26 Q&As), `DEMO_SCRIPT.md` (5–7 min + backup plan), `LIMITATIONS_AND_FUTURE_SCOPE.md`, `TESTING_AND_VALIDATION.md`, and `RESEARCH_REFERENCES.md`.
- **Heart Lab 2.0:** Upgraded `/#/lesson/human-heart` into a 7-tab interactive anatomy lab (`Overview | 3D Anatomy | Blood Flow | Guided Learning | Compare | Clinical Cases | Challenges`) with Isolate mesh control, Simple/Advanced explanations, 10 progressive lessons, 5 comparisons, 5 educational clinical scenarios, ordering & matching challenges, playback speed control, and real progress tracking (`ls_heart_lab_v1`).
- **Stage 8 (Visual Learning Ecosystem):** Added central `visualRegistry.ts`, lazy-loaded `VisualLabPage` (`/#/lab/:labId`) with 6 new interactive labs across every pathway (**Solar System 3D Orrery**, **3D Geometric Solids**, **CS Algorithms Visualizer**, **Compound vs. Simple Interest**, **Photosynthesis Light Simulator**, **Spaced Repetition Curve Lab**), upgraded `/#/explore` discovery gallery with honest `Real GLB 3D` / `Procedural 3D` / `Interactive Sim` / `AR Ready` badges, and full AI Tutor integration.

## Key Docs
- `docs/PROJECT_AUDIT.md`
- `docs/COMPETITIVE_ANALYSIS.md`
- `docs/HEART_MODEL_ASSET_REPORT.md`
- `docs/HEART_LEARNING_IMPLEMENTATION.md`
- `docs/AI_TUTOR_IMPLEMENTATION.md`
- `docs/ADAPTIVE_LEARNING_AUDIT.md`
- `docs/ADAPTIVE_LEARNING_IMPLEMENTATION.md`
- `docs/MASTERY_ALGORITHM.md`
- `docs/ASSESSMENT_EVALUATION.md`
- `docs/AR_IMPLEMENTATION_AUDIT.md`
- `docs/AR_IMPLEMENTATION.md`
- `docs/AR_DEVICE_COMPATIBILITY.md`
- `docs/AR_MARKER_GUIDE.md`
- `docs/STAGE_6_AUDIT.md`
- `docs/STAGE_6_IMPLEMENTATION.md`
- `docs/LOCALIZATION_GUIDE.md`
- `docs/MOBILE_AND_ACCESSIBILITY_AUDIT.md`
- `docs/JUDGE_DEFENSE.md`
- `docs/DEMO_SCRIPT.md`
- `docs/LIMITATIONS_AND_FUTURE_SCOPE.md`
- `docs/TESTING_AND_VALIDATION.md`
- `docs/RESEARCH_REFERENCES.md`
- `docs/TECHNICAL_ARCHITECTURE.md`

## Status
All 7 planned development stages are implemented and verified by automated checks (`30/30` tests passing, clean production build). Manual checks pending: live Gemini API test with `.env`, interactive desktop WebGL inspection, physical Android/iOS camera AR test, and screen-reader walkthrough.

## Untested
Live Gemini calls (no `.env`), interactive browser WebGL visual inspection, AR on physical devices.
