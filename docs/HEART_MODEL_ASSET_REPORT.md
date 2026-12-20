# Human Heart 3D Model Asset Report

**Date:** 2026-12-20  
**Selected Asset:** `frontend/public/models/human-heart.glb`  
**Inspection Script:** [inspect_heart_glb.py](file:///c:/projects/LearnSphereAI/scripts/inspect_heart_glb.py)

---

## 1. Candidate Models Evaluated

| Candidate | Source | Licence | Decision & Notes |
|---|---|---|---|
| **NIH Human Reference Atlas — Heart, Male (`3DPX-021000` / `VH_M_Heart.glb`)** | `https://cdn.humanatlas.io/hra-releases/v1.2/models/VH_M_Heart.glb` (NIH 3D / HuBMAP HRA) | **CC BY 4.0** | **Selected.** Real anatomical reference model derived from the National Library of Medicine Visible Human Male dataset. Contains **14 individually named, segmented meshes** (all 4 chambers, all 4 valves, interventricular septum, and 5 papillary muscles). Direct CDN download verified. |
| NIH 3D `3DPX-022787` ("Human Heart 3d Model") | https://3d.nih.gov/entries/3DPX-022787 | Public Domain / CC0 | Not selected — simplified K–12 printable heart; lacks HRA anatomical sub-mesh segmentation. |
| Sketchfab Human Heart (`5da08bb137014f0392c69f9997f777cd`) | https://sketchfab.com/3d-models/human-heart-3d-model-anatomy-medical-project-5da08bb137014f0392c69f9997f777cd | Sketchfab page licence (requires manual verification/login) | Not selected — requires authenticated Sketchfab download; could not programmatically inspect GLB hierarchy. |
| aizity Heart Cross-Section | https://aizity.com/assets/free-3d-model-download/human-heart-cross-section-3d-model | Referenced as CC BY 4.0 | Not selected — direct GLB and mesh hierarchy could not be programmatically verified. |

---

## 2. Selected Model Metadata & Attribution

- **Title:** Human Reference Atlas (HRA) 3D Reference Organ — Heart, Male (`v1.2`)
- **File path:** `frontend/public/models/human-heart.glb`
- **File size:** `4,071,500` bytes (**3.88 MB**)
- **Format:** glTF 2.0 binary (`.glb`)
- **Generator:** `babylon.js glTF exporter for Autodesk MAYA 2022.2 v20211115.1`
- **Licence:** **Creative Commons Attribution 4.0 International (CC BY 4.0)** — https://creativecommons.org/licenses/by/4.0/
- **Required Attribution:** *Human Reference Atlas (HRA) 3D Reference Organ: Heart, Male (`VH_M_Heart`, v1.2) by Kristen Browne and Heidi Schlehlein, HuBMAP / NIH 3D (`3DPX-021000`), derived from the NLM Visible Human Male dataset. Licensed under CC BY 4.0. Modifications: LearnSphere AI clones the shared material per mesh at runtime for interactive anatomical highlighting and oxygen-coded educational coloring.*

---

## 3. Verified GLB Scene & Mesh Hierarchy

Running `python scripts/inspect_heart_glb.py` confirms:
- **Nodes:** 18 total (4 group nodes, 14 mesh nodes)
- **Meshes:** 14 separate meshes
- **Materials:** 1 shared material (`heart_mat`, `baseColor=[0.5882, 0.1764, 0.1647, 1.0]`)
- **Total triangles:** **164,119**

| Node # | Exact GLB Mesh / Node Name | Group | Triangles | Selectable in LearnSphere? |
|---:|---|---|---:|:---:|
| 2 | `VH_M_mitral_valve` | `VH_M_heart_valve` | 6,468 | Yes |
| 3 | `VH_M_tricuspid_valve` | `VH_M_heart_valve` | 12,490 | Yes |
| 4 | `VH_M_aortic_valve` | `VH_M_heart_valve` | 2,680 | Yes |
| 5 | `VH_M_pulmonary_valve` | `VH_M_heart_valve` | 13,288 | Yes |
| 7 | `VH_M_papillary_muscle_of_heart_anterior` | `VH_M_papillary_muscle_of_heart` | 638 | Yes |
| 8 | `VH_M_papillary_muscle_of_heart_anterolateral` | `VH_M_papillary_muscle_of_heart` | 518 | Yes |
| 9 | `VH_M_papillary_muscle_of_heart_medial` | `VH_M_papillary_muscle_of_heart` | 152 | Yes |
| 10 | `VH_M_papillary_muscle_of_heart_posterior` | `VH_M_papillary_muscle_of_heart` | 131 | Yes |
| 11 | `VH_M_papillary_muscle_of_heart_posteromedial` | `VH_M_papillary_muscle_of_heart` | 576 | Yes |
| 13 | `VH_M_left_cardiac_atrium` | `VH_M_cardiac_chamber` | 33,946 | Yes |
| 14 | `VH_M_right_cardiac_atrium` | `VH_M_cardiac_chamber` | 48,186 | Yes |
| 15 | `VH_M_heart_right_ventricle` | `VH_M_cardiac_chamber` | 27,622 | Yes |
| 16 | `VH_M_interventricular_septum` | `VH_M_cardiac_chamber` | 8,074 | Yes |
| 17 | `VH_M_heart_left_ventricle` | `VH_M_cardiac_chamber` | 9,350 | Yes |

Group nodes: `VH_M_heart` (`node[0]`), `VH_M_heart_valve` (`node[1]`), `VH_M_papillary_muscle_of_heart` (`node[6]`), `VH_M_cardiac_chamber` (`node[12]`).

---

## 4. Known Limitations (Disclosed Honestly)

1. **No separate great-vessel meshes:** `VH_M_Heart.glb` does **not** include separate selectable meshes for the **aorta**, **pulmonary artery**, **pulmonary veins**, **superior vena cava**, or **inferior vena cava**. In LearnSphere AI, these five vessels are explicitly labelled as **conceptual reference structures (no separate 3D mesh in this model)** and are included accurately in the lesson explanations, guided exploration, and blood-flow simulation.
2. **Single shared base material:** The GLB ships with one flat red-brown material (`heart_mat`). At runtime, `HeartViewer3D` clones the material per mesh so learners can toggle visibility, dim surrounding structures, and apply optional oxygen-coded colors (blue tint for right-side deoxygenated chambers, red tint for left-side oxygenated chambers, ivory for valves).
3. **Triangle count (164K):** Renders smoothly on modern desktop and mid-range mobile GPUs, though low-end devices may take 1–2 seconds to parse and upload geometry. Future optimization can add Draco or Meshopt compression after verifying `three` decoder compatibility.
4. **Static geometry:** The mesh does not include skeletal/morph-target heartbeat animation. The blood circulation simulator uses emissive pulsing highlights and step-by-step path progression rather than pretending the valves physically open/close.
