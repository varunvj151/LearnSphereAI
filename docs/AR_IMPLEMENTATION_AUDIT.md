# Stage 5 — Scan-to-Learn AR Implementation Audit

**Date:** 2026-12-20

## 1. Existing Implementation Inspected
- **Route:** `/#/scan` currently renders `StagePlaceholder` in [main.tsx](file:///c:/projects/LearnSphereAI/frontend/src/main.tsx).
- **3D Assets Available:**
  - `frontend/public/models/human-heart.glb` — NIH HRA `VH_M_Heart` v1.2 (3.88 MB, 14 selectable meshes, CC BY 4.0).
  - `frontend/public/models/earth.glb` — Stylised procedural globe (170 KB, original project asset).
- **3D Libraries Already Installed:**
  - `@google/model-viewer@4.0.0` (WebXR / Android Scene Viewer / iOS Quick Look).
  - `three@0.169.0` with `GLTFLoader` and `OrbitControls`.

## 2. Technology Evaluation

| Option | Strength | Risk / Limitation | Decision |
|---|---|---|---|
| **AR.js** (`@ar-js-org/ar.js`) | Classic Hiro/custom `.patt` marker tracking | Ships older bundled Three.js/A-Frame globals; frequent version conflicts with `three@0.169.0` and Vite 8/Rolldown | Documented as pluggable future engine; avoid forcing global Three.js downgrade |
| **MindAR** (`mind-ar-js`) | True image-target tracking using compiled `.mind` descriptors | Requires offline compiler step for `.mind` target files; heavier WASM/TFJS bundle | Documented architecture & compilation guide; not loaded simultaneously with other engines |
| **Google `model-viewer`** | Native OS surface placement AR (Scene Viewer / Quick Look) | Depends on ARCore/ARKit hardware and HTTPS; no custom printed-marker detection | **Used** as the secondary "Surface AR" mode for supported mobile devices |
| **Live Camera + Real Marker Detection + Three.js Overlay** | Zero Three.js conflicts, works in standard Vite 8, real `getUserMedia` camera stream, strict track cleanup, decodes genuine printed/on-screen fiducial/QR markers (`BarcodeDetector` API where supported + lazy fallback) | Detects registered 2D markers, **not** unrestricted real-world 3D object recognition or full 6-DoF SLAM | **Primary Scan-to-Learn implementation** |

## 3. Security & Honest Scope Rules
- Camera access requires **HTTPS** or **`http://localhost`**.
- Exiting the scanner or unmounting the component **always stops every `MediaStreamTrack`** and disposes the Three.js WebGL renderer.
- Only **one** camera/AR session can run at a time.
- Marker/QR recognition is clearly labelled as **registered marker tracking**, never unrestricted object recognition.
- Unsupported browsers/devices receive a clear fallback straight to the interactive 3D Human Heart Lab or Planet Earth viewer.
