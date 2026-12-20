# LearnSphere AI — Judge Defense Q&A (26 Questions)

Every answer below reflects **what is actually implemented in this repository** and clearly separates implemented features from planned future work.

---

### 1. What problem does LearnSphere AI solve?
Traditional textbooks and flat slide decks make spatial STEM subjects (such as human heart anatomy) hard to visualize. Existing 3D apps often stop at viewing a model, while standalone AI chatbots lack knowledge of *which exact structure* the student is inspecting or *which concepts* they missed. LearnSphere AI connects **Scan → Visualize → Explore → Understand → Ask AI → Assess → Adapt → Improve** inside one browser-first workflow.

### 2. Why is another educational platform necessary?
We do not claim to invent 3D viewers, AR markers, AI tutors, or quizzes individually. The platform's value comes from **tight integration**: selecting a real 3D heart chamber immediately updates the AI tutor's system context, and quiz mistakes directly drive concept-level recommendations and revision scheduling.

### 3. How is it different from Assemblr EDU?
Assemblr EDU emphasizes teacher-authored K–12 3D scenes and classroom management with paid Pro tiers. LearnSphere AI is built around a **closed-loop learner workflow** linking component-aware 8-mode AI tutoring to transparent Pre-Test → Post-Test comparison and concept mastery across five pathways (Children through Lifelong Learners).

### 4. How is it different from Merge EDU?
Merge EDU centers on physical foam/paper Merge Cubes for K–12 science, and shared lab licenses do not include individual student tracking or AI creator suites. LearnSphere AI is **browser-first with no proprietary cube required**, uses standard printable QR markers for 2.5D AR, and keeps mastery scoring transparent and auditable.

### 5. How is it different from TutAR?
TutAR is primarily a teacher-facing AI/AR smart-board presentation tool for classrooms. LearnSphere AI is **learner-centric**, focusing on self-directed exploration, adaptive concept assessment, and Pre/Post improvement measurement.

### 6. How is it different from Khan Academy / Khanmigo?
Khanmigo provides strong Socratic tutoring tightly tethered to Khan Academy's 2D exercise library. LearnSphere AI pairs **multi-mode, guardrailed AI tutoring with interactive 3D anatomy** so the tutor knows *which exact GLB mesh* the student clicked.

### 7. What is the main technical innovation / contribution?
The **integrated context pipeline**: a single click on one of 14 verified GLB meshes (`VH_M_heart_left_ventricle`, etc.) updates the 3D highlight, anatomical inspector, guided learning step, **and** the structured JSON payload sent to `POST /api/tutor`, alongside an honest, BKT-ready concept mastery engine.

### 8. Is the 3D Human Heart model real and properly licensed?
Yes. It is the **NIH Human Reference Atlas (`VH_M_Heart`, v1.2, `3DPX-021000`)** derived from the NLM Visible Human Male dataset under **CC BY 4.0** (`3.88 MB`, `164,119` triangles, **14 individually named meshes**). Its hierarchy was verified programmatically via [inspect_heart_glb.py](file:///c:/projects/LearnSphereAI/scripts/inspect_heart_glb.py).

### 9. Are the major blood vessels selectable 3D meshes in the heart model?
No — and we disclose this openly. `VH_M_Heart.glb` contains the 4 chambers, 4 valves, interventricular septum, and 5 papillary muscles, **not** separate meshes for the aorta, pulmonary artery, pulmonary veins, or venae cavae. In the UI, those 5 vessels are explicitly badged `"Conceptual (no mesh)"` / `"Ref"`.

### 10. How does the AI tutor understand lesson and component context?
`TutorConversation.tsx` sends structured JSON (`question`, `lesson`, `lessonId`, `subject`, `pathway`, `level`, `context`, `componentId`, `componentName`, `componentExplanation`, `mode`, `history`, and session `incorrectAnswers`) to `POST /api/tutor`. `backend/tutor.js` builds mode-specific grounded system instructions and forwards up to 10 turns of conversation history to Gemini.

### 11. How do the 8 tutor modes differ technically?
Each of the 8 modes (`explain_simply`, `explain_detail`, `real_world_example`, `analogy`, `quiz_me`, `hint`, `summarize`, `follow_up`) has a **distinct system instruction**, tailored demo-mode response, and contextual follow-up chips — verified by unit test in `backend/tutor.test.js`.

### 12. How do you prevent AI hallucinations and fake citations?
System instructions ground the tutor primarily in curated lesson/component reference text, explicitly instruct it **not** to invent anatomical facts or fake external citations, ask it to separate curated reference facts from general elaboration, and tell it to state uncertainty when context is insufficient.

### 13. How are API keys protected?
`GEMINI_API_KEY` and `GEMINI_MODEL` exist strictly on the Express backend (`backend/tutor.js`). The frontend only calls `/api/tutor`. The server adds `24kb` JSON limits, `validateTutorRequest`, per-IP rate limiting (`30/min`), and `15s` `AbortController` timeouts.

### 14. How is learner mastery calculated?
Using a transparent, documented **heuristic (`heuristic-v1`)** inside `HeuristicMasteryEstimator`:
- Difficulty weights: `easy = 0.85`, `medium = 1.0`, `hard = 1.25`
- Recency decay: $e^{-\Delta t / 30}$ days
- Neutral prior pseudocount: $k = 2.0$, $\mu_0 = 0.5$ so **one correct answer never yields 100% mastery**.
Unassessed concepts return `score: null` (`unassessed`).

### 15. Why use a heuristic instead of Bayesian Knowledge Tracing (BKT) or deep learning?
BKT and deep knowledge tracing (DKT) require calibrated transition/guess/slip parameters fitted on large student response datasets. Without multi-participant data, claiming trained BKT/DKT would be misleading. We designed a clean `MasteryEstimator` interface so BKT can replace `HeuristicMasteryEstimator` once real participant data exists.

### 16. How does the adaptive engine identify weak concepts and recommend actions?
Every assessment question maps to stable concept IDs (10 concepts for the Human Heart). Concepts with heuristic score `< 60` are classified `weak` (`high` priority), `60–79` `developing` (`medium`), and `≥ 80` `strong` (`low`), linking directly to the 3D Heart viewer, Circulation Simulator, or AI Tutor.

### 17. How do you measure learning improvement accurately?
Through a **Pre-Test (6 items) → Interactive Lesson → Post-Test (6 distinct items covering the same objectives & difficulty mix) → Comparison** flow. Gains are reported as **percentage-point change** (`Post% − Pre%`), never confused with relative percentage change. If a learner skips the Pre-Test, no baseline is fabricated.

### 18. Does the app claim statistically significant learning gains?
No. Individual demo runs are illustrative only. Establishing statistical significance requires a controlled multi-participant study using the exportable `.md`/`.json` learning reports from `/#/analytics`.

### 19. Why browser-based WebAR instead of Unity?
Browser-first WebAR runs instantly via URL or Capacitor WebView without multi-gigabyte installs, supports rapid cross-device access on modest college hardware, and integrates directly with React, Three.js, and the Express AI backend.

### 20. Is the AR implementation true 6-DoF tracking?
**No.** After auditing Stage 5 in Stage 5.1, we upgraded `jsQR` to read all 4 QR corner coordinates continuously (~15 fps) and implemented **2.5D marker-relative pose estimation** (`object-cover` mapping, centroid projection, apparent distance scale, in-plane roll, light foreshortening, EMA smoothing, green corner quad, and `900ms` tracking-loss hiding). It is **not** calibrated 6-DoF PnP or SLAM.

### 21. What happens to the camera when a user leaves the AR scanner?
Exiting AR or unmounting `ARMarkerScanner` calls `track.stop()` on every `MediaStreamTrack`, cancels `requestAnimationFrame`, detaches `<video>.srcObject`, and disposes Three.js geometries, materials, and the WebGL renderer.

### 22. What happens without an internet connection or Gemini API key?
The dashboard, local progress, 3D Heart Lab, Earth viewer, quizzes, adaptive mastery, analytics, and downloadable reports all work locally once loaded (fonts fall back to system fonts). Without `GEMINI_API_KEY`/`GEMINI_MODEL` or when offline, the AI tutor degrades gracefully to a clearly labelled **demo mode** or retryable error state.

### 23. How is learner data stored and is it private?
All learner state is stored locally in the browser (`localStorage` + `sessionStorage` for active tutor chat): `path`, `progress`, `ls_goal_v1`, `ls_activity_v1`, `ls_adaptive_v1`, `ls_profile_v1`, and `ls_locale_v1`. No unnecessary personal data is collected, and we explicitly do **not** claim `localStorage` is cloud sync or authentication.

### 24. How complete is English and Tamil localisation?
The UI chrome (navigation, header, mobile nav, onboarding, settings, dashboard labels, buttons) supports live `EN | தமிழ்` switching with exact key parity verified by unit test and `Noto Sans Tamil`. Deep scientific/anatomical lesson prose remains in English for terminology clarity.

### 25. What are the biggest current limitations?
2.5D (not calibrated 6-DoF) AR, physical Android/iOS camera testing pending, partial Tamil localisation for deep lesson prose, heuristic (not BKT) mastery estimation, local-only persistence, and no multi-student efficacy study yet.

### 26. How can the system scale?
Replace `localStorage` behind `storage.ts` / `store.ts` with PostgreSQL/Supabase + real auth, deploy the Express API with Redis-backed rate limiting, plug calibrated BKT into `MasteryEstimator`, add compiled MindAR `.mind` image targets to `arExperiences`, and expand reusable lesson packs (cells, solar system, physics, circuits) without changing the engine.
