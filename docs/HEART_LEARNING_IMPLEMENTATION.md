# Stage 2 — Human Heart Learning Implementation

## Overview
The flagship **Human Anatomy — The Human Heart** workspace lives at `/#/lesson/human-heart` and integrates a real, CC BY 4.0 anatomical 3D model (`VH_M_Heart.glb`) with interactive mesh selection, guided learning, a 15-stop blood circulation simulator, component-aware AI tutoring, and concept-tagged quizzes.

## Architecture & Key Modules
| File | Responsibility |
|---|---|
| [human-heart.glb](file:///c:/projects/LearnSphereAI/frontend/public/models/human-heart.glb) | NIH Human Reference Atlas `VH_M_Heart` v1.2 (3.88 MB, 14 meshes, 164,119 tris, CC BY 4.0) |
| [inspect_heart_glb.py](file:///c:/projects/LearnSphereAI/scripts/inspect_heart_glb.py) | Reproducible GLB hierarchy & triangle inspection script |
| [heartAnatomy.ts](file:///c:/projects/LearnSphereAI/frontend/src/data/heartAnatomy.ts) | 14 verified mesh definitions, 5 conceptual great vessels, 7 guided steps, 15 circulation stops, 6 quiz items, misconceptions |
| [HeartViewer3D.tsx](file:///c:/projects/LearnSphereAI/frontend/src/features/heart/HeartViewer3D.tsx) | Three.js renderer with `GLTFLoader`, `OrbitControls`, raycast picking, per-mesh material cloning, oxygen coloring, visibility toggles, projected 2D labels, and pulsing highlight |
| [HeartViewerLazy.tsx](file:///c:/projects/LearnSphereAI/frontend/src/features/heart/HeartViewerLazy.tsx) | `React.lazy` + `Suspense` + `ErrorBoundary` wrapper keeping Three.js off the initial bundle |
| [BloodCirculationSim.tsx](file:///c:/projects/LearnSphereAI/frontend/src/features/heart/BloodCirculationSim.tsx) | Play/pause/step/restart 15-stop circulation simulator syncing directly with the 3D viewer |
| [HeartTutorPanel.tsx](file:///c:/projects/LearnSphereAI/frontend/src/features/heart/HeartTutorPanel.tsx) | 6-mode AI tutor sending selected component context to `POST /api/tutor` |
| [HeartWorkspacePage.tsx](file:///c:/projects/LearnSphereAI/frontend/src/features/heart/HeartWorkspacePage.tsx) | 3-column medical education workspace uniting structure tree, 3D viewer, inspector, circulation sim, objectives, misconceptions, and quiz |

## Heart Lab 2.0 Upgrade
See [HEART_LAB_2_IMPLEMENTATION.md](file:///c:/projects/LearnSphereAI/docs/HEART_LAB_2_IMPLEMENTATION.md) for the tabbed Lab 2.0 modes (`Overview`, `3D Anatomy`, `Blood Flow`, `Guided Learning` with 10 lessons, `Compare` with 5 tables, `Clinical Cases` with 5 educational scenarios, and `Challenges` with ordering/matching + Pre/Post adaptive assessment), Isolate mesh control, Simple/Advanced explanations, and circulation speed toggle.

## Honest Scope Notes
- All **4 chambers**, **4 valves**, **interventricular septum**, and **5 papillary muscles** are genuinely selectable 3D meshes verified directly against the GLB JSON header.
- The **5 major blood vessels** (aorta, pulmonary artery, pulmonary veins, superior/inferior vena cava) do **not** exist as separate meshes in `VH_M_Heart.glb` and are clearly badged `"Conceptual (no mesh)"` / `"Ref"`.
- Blood circulation uses **pulsing emissive mesh highlights** and step-by-step explanations — it does not claim animated physical valve opening/closing.
