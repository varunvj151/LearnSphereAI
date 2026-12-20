# Limitations and Future Scope

## Current Limitations (Honest Assessment)
1. **2.5D AR, not calibrated 6-DoF SLAM:** The marker scanner tracks QR corner centroid, apparent distance scale, in-plane roll, and light foreshortening via `jsQR`. It does **not** perform OpenCV `solvePnP` 6-DoF pose estimation, SLAM, or unrestricted real-world 3D object recognition.
2. **Physical-device AR verification pending:** Math helpers, registry lookups, and production builds are verified automatically; live testing on physical Android Chrome and iOS Safari devices remains a manual pre-release step.
3. **Great-vessel meshes absent in `VH_M_Heart.glb`:** The selected CC BY 4.0 NIH model segments chambers, valves, septum, and papillary muscles (14 meshes) but does not include separate meshes for the aorta, pulmonary artery, pulmonary veins, or venae cavae.
4. **Partial Tamil localisation:** Core UI chrome, navigation, onboarding, settings, and dashboard labels support live English/Tamil switching. Deep anatomical/medical lesson prose remains in English for terminology clarity.
5. **Heuristic mastery estimator (not BKT):** `heuristic-v1` uses difficulty weights, recency decay, and a neutral prior rather than calibrated probabilistic Bayesian Knowledge Tracing or deep knowledge tracing.
6. **Local browser persistence only:** All state resides in `localStorage` / `sessionStorage`. There is no user authentication, cross-device cloud sync, or multi-student classroom backend yet.
7. **Gemini API dependency for live AI:** Live generative explanations require backend internet connectivity plus `GEMINI_API_KEY` and `GEMINI_MODEL`. Without them, the tutor falls back to clearly labelled demo mode.
8. **No controlled learning-efficacy study yet:** The evaluation framework (Pre-Test → Lesson → Post-Test → `.md`/`.json` export) is ready for participant testing, but no statistically significant learning gain is claimed yet.

## Realistic Future Scope
- **Calibrated 6-DoF planar tracking / MindAR:** Integrate compiled `.mind` image targets or a lightweight PnP solver as a single swappable AR engine behind `arExperiences`.
- **Educator-reviewed Tamil lesson content:** Translate Heart prose, guided steps, and assessments with bilingual medical terminology tooltips.
- **Database & Classroom Module:** Replace `localStorage` with PostgreSQL/Supabase, real auth, teacher-created groups, and aggregated weak-concept heatmaps.
- **Calibrated BKT Mastery:** Collect anonymized Pre/Post participant data and fit a real Bayesian Knowledge Tracing model behind the existing `MasteryEstimator` interface.
- **Mesh optimization:** Apply Draco/Meshopt compression to reduce `human-heart.glb` below 1.5 MB for low-end mobile networks.
- **Additional flagship 3D subjects:** Solar system, plant/animal cell, physics circuits, and engineering mechanisms reusing the exact same lesson + AR + tutor + adaptive architecture.
