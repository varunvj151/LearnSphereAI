# Mastery Algorithm Specification (`heuristic-v1`)

> **Transparency Notice:** The initial mastery estimator implemented in [engine.ts](file:///c:/projects/LearnSphereAI/frontend/src/adaptive/engine.ts) is an **application heuristic**, **not** Bayesian Knowledge Tracing (BKT) and **not** a clinically validated measure of intelligence.

## Formula
For a concept $c$ and evidence records $E_c = \{e_1, \dots, e_n\}$:

1. **Difficulty weight $d_i$:** `easy = 0.85`, `medium = 1.0`, `hard = 1.25`.
2. **Recency weight $r_i$:** Exponential decay based on age in days $\Delta t_i$:
   $$r_i = e^{-\Delta t_i / 30}$$
   (half-life $\approx 20.8$ days).
3. **Combined weight:** $w_i = d_i \cdot r_i$.
4. **Evidence-damped mastery score (0–100):**
   $$M(c) = \text{round}\left(100 \cdot \frac{k \cdot \mu_0 + \sum_{i} w_i \cdot y_i}{k + \sum_{i} w_i}\right)$$
   where prior pseudocount $k = 2.0$, neutral prior $\mu_0 = 0.5$, and $y_i \in \{0, 1\}$.

## Why Priors Matter
- **Unassessed concepts ($n = 0$)** return `score: null` and `status: "unassessed"`, never `0` or `100`.
- **A single correct answer** yields roughly `65–72/100` (`low` confidence), preventing false mastery claims.
- Repeated evidence increases `confidence` (`none` → `low` → `medium` → `high`).

## Status Thresholds
- `unassessed`: $n = 0$
- `weak`: $M < 60$
- `developing`: $60 \le M < 80$
- `strong`: $M \ge 80$

## Future BKT Replacement
`HeuristicMasteryEstimator` implements the `MasteryEstimator` interface, enabling a calibrated Bayesian Knowledge Tracing implementation to drop in later without changing UI, storage, or recommendation consumers.
