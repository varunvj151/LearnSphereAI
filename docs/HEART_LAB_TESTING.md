# Human Heart Lab 2.0 — Testing & Validation

## Automated Tests (`heartLab2.test.ts`)
- All 19 heart structures have both simple and advanced explanations (`>20` chars each).
- All 10 guided heart lessons are sequentially ordered with valid knowledge-check answers.
- All 5 structure comparisons have ≥ 3 rows.
- All 5 clinical scenarios have valid options and answer indexes.
- Blood-flow ordering items cover ranks `1..6` and function matching has 5 unique functions.

## Pending Manual Browser Checks
- Visually verify Isolate / Show all toggle across all 14 selectable GLB meshes.
- Verify `slow` / `normal` / `fast` circulation playback pulsing speed.
- Verify cross-tab `"Show in 3D"` / `"Highlight"` transitions on desktop & mobile widths.
- Verify live Gemini responses inside the inspector with `.env` configured.
