# Stage 5 / 5.1 — Scan-to-Learn AR Implementation & Tracking Validation

## Overview
`/scan` (`ScanPage.tsx`) provides a lazy-loaded, single-engine marker-based WebAR experience connecting printed/screen LearnSphere markers to real GLB models (`human-heart.glb` and `earth.glb`).

## Stage 5.1 Audit Findings (Before Fix)
- Stage 5 originally read **only `code.data`** from `jsQR` and stopped scanning after the first detection.
- The 3D model stayed centered at `(0, 0, 0)` with fixed scale and constant rotation — it was a **camera-center overlay**, not anchored to the marker, and did not hide when tracking was lost.

## Stage 5.1 Improvements (Implemented)
- **Continuous tracking (~15 fps)** in [ARMarkerScanner.tsx](file:///c:/projects/LearnSphereAI/frontend/src/features/ar/ARMarkerScanner.tsx): reads all 4 corner coordinates (`code.location`) every frame and draws a live green corner quad around the detected marker.
- **2.5D marker-relative pose helper** ([pose.ts](file:///c:/projects/LearnSphereAI/frontend/src/ar/pose.ts)):
  - Maps frame pixels accurately through CSS `object-cover` cropping (`mapFramePointToViewport`).
  - Projects marker centroid `(ndcX, ndcY)` into the Three.js camera plane (`z = 0`).
  - Scales the 3D model proportionally to apparent marker size (`relativeSize`).
  - Aligns in-plane roll (`rollRad = -atan2(...)`) and light damped foreshortening (`yawApproxRad`, `pitchApproxRad`).
  - Applies EMA smoothing (`alpha = 0.28`) to suppress jitter.
- **Tracking-loss handling:** Hides the 3D model automatically after `900ms` without marker detection (`isTrackingFresh`) and shows a re-acquire prompt; re-acquires seamlessly when the marker returns.
- **Lock View toggle:** Allows learners to pin the model at screen center for comfortable reading without holding the paper steady.

## Honest Capability Boundary
This implementation provides **2.5D marker-relative tracking** (centroid position, apparent scale, in-plane roll, and light foreshortening) with **zero extra heavy AR dependencies**. It is **not** calibrated 6-DoF PnP pose estimation (e.g., OpenCV `solvePnP` / AR.js / MindAR SLAM). The smallest reliable future upgrade to true 6-DoF planar pose is passing the 4 QR corners + camera intrinsics into a lightweight PnP solver or compiled MindAR `.mind` targets.
