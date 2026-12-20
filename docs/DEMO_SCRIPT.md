# LearnSphere AI — Live Demo Script (5–7 Minutes)

## Pre-Demo Checklist
1. Start backend (`npm run api`) and frontend (`npm run dev`) in two terminals.
2. Open the local URL shown by Vite (usually `http://localhost:5173`).
3. Confirm `http://localhost:8787/api/health` returns `ok: true` (`live` or `demo`).
4. Optional for AR: keep `frontend/public/markers/heart-marker.svg` open on a second phone or printed on paper.

---

## Segment 1 — Problem & Vision (0:45)
- **Show:** Dashboard (`/#/`).
- **Explain:** "Most STEM apps separate 3D visualization, AI chatbots, and quizzes. LearnSphere AI connects them in one loop: **Scan → Visualize → Explore → Understand → Ask AI → Assess → Adapt → Improve** across five learning pathways."

## Segment 2 — Onboarding & Tamil Localisation (0:45)
- **Click:** Topbar `தமிழ்` toggle, then back to `EN`. Briefly show `/#/onboarding` or `/#/settings`.
- **Explain:** "Learners personalize their optional display name, pathway, level, interests, goal, and English/Tamil UI language locally — no fake login required. Scientific terms stay clear in English."

## Segment 3 — Flagship 3D Human Heart Lab (1:45)
- **Click:** Sidebar **Open Heart Lab** (`/#/lesson/human-heart`).
- **Show:**
  1. Rotate and zoom the **NIH Human Reference Atlas `VH_M_Heart` v1.2** (CC BY 4.0, 14 real segmented meshes).
  2. Click **Left Ventricle** directly on the 3D mesh → show the right inspector (location, thick muscular wall fact, related structures).
  3. Toggle the **eye icon** on outer chambers (or click **Guided Step 3: The Four Valves**) → reveal the 4 interior valves and septum.
  4. Point out the 5 major vessels badged **Ref / Conceptual (no mesh)** → emphasize engineering honesty.
  5. Press **Play** on the **15-stop Blood Circulation Simulator** → show oxygen-poor (blue) vs. oxygen-rich (red) pulsing synced to the 3D model.

## Segment 4 — Context-Aware 8-Mode AI Tutor (1:00)
- **Click:** In the right inspector (with **Left Ventricle** selected), click **Explain Simply** or **Explain with an Analogy**, then **Quiz Me**.
- **Explain:** "Because the tutor receives `componentId`, `componentName`, reference text, pathway level, mode, history, and session wrong answers, it answers *specifically about the Left Ventricle* — not a generic heart summary. API keys stay strictly on the Express backend with validation, rate limiting, and timeouts."

## Segment 5 — Adaptive Assessment & Analytics (1:15)
- **Click:** **Start Pre-Test** (or show a completed attempt) → explain the distinct **6-item Pre-Test & Post-Test** matched to the same objectives.
- **Click:** Sidebar **Analytics** (`/#/analytics`).
- **Show:** 10 Human Heart concepts, evidence count separate from score, `heuristic-v1` transparency note (NOT BKT), prioritized recommendations, Smart Revision Queue, and **Report (.md)** / **Export (.json)** buttons.
- **Key judge takeaway:** "We report **percentage-point change** (`Post% − Pre%`), never fabricate baselines when Pre-Test is skipped, and never show fake charts for empty learners."

## Segment 6 — Scan-to-Learn AR & Wrap-Up (0:45–1:00)
- **Click:** Sidebar **Scan AR** (`/#/scan`).
- **Show:** Browser readiness check, downloadable printable SVG markers (`heart-marker.svg`, `earth-marker.svg`), honest 2.5D marker-tracking note. If webcam/phone is available, click **Open AR Scanner**, hold up the Heart marker, show the live green corner quad + 3D heart following movement, then click **Exit AR** to show clean camera shutdown.
- **Close:** "All 30 automated unit tests and TypeScript production builds pass. Thank you — happy to take questions."

---

## Backup Plan (No Internet / No API Key / No Camera)
- **No Gemini API key or Wi-Fi:** Keep `npm run api` running without keys — the tutor transparently runs in **Demo Mode**, demonstrating all 8 modes, component-specific context, follow-ups, and revision hints offline.
- **No camera / insecure HTTP:** On `/#/scan`, show the printable markers + click **Open 3D Heart Fallback** to demonstrate the full interactive lesson seamlessly.
