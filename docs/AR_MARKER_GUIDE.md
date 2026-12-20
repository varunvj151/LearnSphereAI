# AR Marker Sheet & Target Guide

## Registered Ready Markers
| Experience | Marker Asset | Encoded Payload | 3D Model |
|---|---|---|---|
| Human Heart Anatomy AR | [heart-marker.svg](file:///c:/projects/LearnSphereAI/frontend/public/markers/heart-marker.svg) | `learnsphere:human-heart` | `/models/human-heart.glb` |
| Planet Earth Globe AR | [earth-marker.svg](file:///c:/projects/LearnSphereAI/frontend/public/markers/earth-marker.svg) | `learnsphere:planet-earth` | `/models/earth.glb` |

## Regenerating Markers
Run `node scripts/generate_markers.js` after adding new entries to `scripts/generate_markers.js` and `frontend/src/ar/registry.ts`.

## Adding Future Subjects
1. Add the GLB model to `frontend/public/models/`.
2. Add an entry to `arExperiences` in `frontend/src/ar/registry.ts` with `markerPayload`, `markerAsset`, `modelAsset`, `modelScale`, `lessonRoute`, and `tutorRoute`.
3. Regenerate marker SVGs via `node scripts/generate_markers.js`.
4. (Optional MindAR image targets) Compile `.mind` target files with MindAR's compiler tool, store in `frontend/public/targets/`, and attach `imageTargetAsset`. Never initialize MindAR and the `jsQR` scanner simultaneously.
