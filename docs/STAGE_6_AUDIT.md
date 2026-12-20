# Stage 6 — Platform Expansion & Product Polish Audit

**Date:** 2026-12-20

## Findings Across Existing Routes & Modules
| Area | Current State | Gap to Close in Stage 6 |
|---|---|---|
| **Onboarding / Learner Profile** | No onboarding flow; `PreferencesPage` only edits pathway and goal | Add `/#/onboarding` wizard (display name, language EN/TA, pathway/level, subject interests, goal, 3-step intro walkthrough) and extend `/settings` without fake auth |
| **Localisation (`en` / `ta`)** | English-only hardcoded UI; Tamil noted as planned | Build central `translations.ts` + `I18nContext` + `Noto Sans Tamil` font; wire live language switching across shell, dashboard, onboarding, settings, workflow, and buttons; preserve scientific terms clearly |
| **Non-Heart Pathways** | `planet-earth`, `photosynthesis`, `binary-search`, `compound-interest`, and `learning-habits` only have **1 MCQ each** | Expand each to **3 meaningful concept-tagged MCQs** so every pathway provides real assessment evidence and recommendations |
| **Accessibility & Mobile** | Good base responsiveness, clean contrast | Add skip-to-content link, `aria-current="page"`, accessible language switcher, improved touch targets, and document remaining manual checks |

## Preserved Working Systems
- Flagship 3D **Human Heart Anatomy** lab (`/#/lesson/human-heart`, 14 meshes, 7 guided steps, 15-stop circulation).
- **8-mode Context-Aware AI Tutor** (`backend/tutor.js`, `TutorConversation.tsx`).
- **Adaptive Learning Engine** (`heuristic-v1`, Pre/Post comparison, `/#/analytics`, `.md`/`.json` export).
- **Scan-to-Learn AR** (`/#/scan`, `jsQR` 2.5D marker tracking, real SVG markers, camera cleanup).
