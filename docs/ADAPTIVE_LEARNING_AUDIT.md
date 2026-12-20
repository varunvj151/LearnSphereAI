# Stage 4 — Adaptive Learning Audit

**Date:** 2026-12-20

## Existing Systems Inspected
- **[storage.ts](file:///c:/projects/LearnSphereAI/frontend/src/lib/storage.ts):** Stores `path`, flat `progress` (`Record<lessonId, score>`), `ls_goal_v1`, `ls_last_lesson_v1`, `ls_active_days_v1`, and `ls_activity_v1` (last 20 events).
- **[lessons.ts](file:///c:/projects/LearnSphereAI/frontend/src/data/lessons.ts):** Lessons include `concepts: string[]` (display labels, not stable IDs) and inline `quiz: QuizQuestion[]` without difficulty weights, pre/post separation, or attempt history.
- **[QuizSection.tsx](file:///c:/projects/LearnSphereAI/frontend/src/features/lesson/QuizSection.tsx):** Single-pass quiz saving only the latest numeric score to `progress[lessonId]` and appending missed question text to `sessionStorage` (`ls_wrong_<lessonId>`).
- **[heartAnatomy.ts](file:///c:/projects/LearnSphereAI/frontend/src/data/heartAnatomy.ts):** 14 verified GLB meshes, 5 conceptual vessels, 7 guided steps, 15 circulation stops, and 6 MCQs.
- **[TutorConversation.tsx](file:///c:/projects/LearnSphereAI/frontend/src/components/TutorConversation.tsx) & [tutor.js](file:///c:/projects/LearnSphereAI/backend/tutor.js):** Already returns `adaptiveMeta` (`lessonId`, `componentId`, `mode`, `hintRequested`, `quizRequested`, `hasIncorrectContext`, `timestamp`) and reads `ls_wrong_<lessonId>`.

## Gaps Identified
1. **No stable concept IDs** mapping questions, 3D components, recommendations, and mastery records together.
2. **No pre-assessment / post-assessment separation** — impossible to compute valid percentage-point gains without repeating the same questions.
3. **No attempt-level evidence log** — `progress` overwrites a single integer with no timestamp, difficulty, or per-concept breakdown.
4. **No mastery heuristic or BKT-ready interface** — cannot distinguish unassessed concepts from mastered or weak concepts.
5. **No recommendation engine or spaced-repetition revision queue.**
6. **Analytics route (`/analytics`)** is currently a placeholder.

## Reuse Strategy
- Keep `path`, `progress`, and `ls_activity_v1` untouched for full backward compatibility with Stages 1–3.
- Add a versioned store (`ls_adaptive_v1`) under `frontend/src/adaptive/` that also updates `progress` and `ls_activity_v1` on completed assessments so Dashboard cards stay automatically in sync.
- Keep AI tutor interactions **strictly separate** from verified mastery evidence.
