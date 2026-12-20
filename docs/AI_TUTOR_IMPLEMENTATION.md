# Stage 3 — Context-Aware AI Tutor Implementation

## Overview
The AI tutor backend (`backend/tutor.js`, `backend/server.js`) and reusable frontend (`frontend/src/components/TutorConversation.tsx`) now implement a grounded, multi-turn, **8-mode** educational assistant scoped to the learner's pathway, active lesson, selected 3D anatomical component, and session quiz mistakes.

## Eight Teaching Modes
Each mode has a distinct system instruction, pedagogical objective, follow-up suggestions, and demo-mode fallback:
1. `explain_simply` — **Explain Simply**: plain language, short sentences, minimal jargon.
2. `explain_detail` — **Explain in Detail**: structured mechanism, cause-and-effect, relationships.
3. `real_world_example` — **Real-World Example**: everyday, clinical, or engineering scenarios.
4. `analogy` — **Explain with an Analogy**: memorable analogy with explicit limits.
5. `quiz_me` — **Quiz Me**: one concept-checking question without revealing the answer.
6. `hint` — **Give Me a Hint**: progressive clue guiding the learner without spoiling.
7. `summarize` — **Summarize**: crisp 3–5 bullet summary anchored to reference content.
8. `follow_up` — **Ask a Follow-up Question**: connects the active structure to the wider system.

## Grounding & Reliability
- Curated lesson/component reference text is injected as the primary grounding source.
- System instructions explicitly prohibit inventing anatomical facts or fake citations, and ask the model to distinguish reference facts from general AI elaboration.
- When `GEMINI_API_KEY` or `GEMINI_MODEL` are absent, the API returns a clearly labelled **demo mode** response.
- API keys remain strictly server-side; request payloads are capped at `24kb`, validated rigorously (`validateTutorRequest`), rate-limited per IP (default `30/min`), and protected by an `AbortController` timeout (default `15s`).

## Future Adaptive Learning Metadata (Stage 4 Ready)
Every response includes `adaptiveMeta`:
- `lessonId`, `componentId`, `mode`, `hintRequested`, `quizRequested`, `hasIncorrectContext`, `timestamp`.
- *Note:* LearnSphere AI does **not** claim to measure mastery from chat conversation alone; Stage 4 will combine quiz evidence with optional study signals transparently.
