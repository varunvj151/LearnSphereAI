import type {
  AnswerRecord,
  AssessmentAttempt,
  Concept,
  ConceptComparisonDelta,
  ConceptMastery,
  ConfidenceLevel,
  Difficulty,
  MasteryEstimator,
  MasteryStatus,
  PrePostComparison,
  RevisionItem,
  RevisionRecommendation,
} from './types.ts';

export const DIFFICULTY_WEIGHTS: Record<Difficulty, number> = {
  easy: 0.85,
  medium: 1.0,
  hard: 1.25,
};

/** Neutral prior pseudocount preventing a single answer from claiming 100% mastery */
const PRIOR_WEIGHT = 2.0;
const PRIOR_MEAN = 0.5;
/** Recency exponential decay constant (in days; half-life ≈ 20.8 days) */
const DECAY_DAYS = 30;

function daysBetween(olderIso: string, newer: Date): number {
  const diff = newer.getTime() - new Date(olderIso).getTime();
  return Math.max(0, diff / (1000 * 60 * 60 * 24));
}

function classifyConfidence(evidenceCount: number): ConfidenceLevel {
  if (evidenceCount === 0) return 'none';
  if (evidenceCount === 1) return 'low';
  if (evidenceCount <= 3) return 'medium';
  return 'high';
}

function classifyStatus(score: number | null, evidenceCount: number): MasteryStatus {
  if (score === null || evidenceCount === 0) return 'unassessed';
  if (score < 60) return 'weak';
  if (score < 80) return 'developing';
  return 'strong';
}

/**
 * Transparent evidence-weighted heuristic mastery estimator.
 * NOTE: This is an application heuristic, NOT Bayesian Knowledge Tracing (BKT).
 * The MasteryEstimator interface allows BKT to replace this class in a future release.
 */
export class HeuristicMasteryEstimator implements MasteryEstimator {
  readonly id = 'heuristic-v1';

  estimate(
    conceptId: string,
    lessonId: string,
    allEvidence: AnswerRecord[],
    now: Date = new Date(),
  ): ConceptMastery {
    const evidence = allEvidence.filter((a) => a.conceptIds.includes(conceptId));
    if (evidence.length === 0) {
      return {
        conceptId,
        lessonId,
        score: null,
        status: 'unassessed',
        confidence: 'none',
        evidenceCount: 0,
        correctCount: 0,
        incorrectCount: 0,
        lastAssessedAt: null,
        estimator: this.id,
      };
    }

    let weightedCorrect = PRIOR_WEIGHT * PRIOR_MEAN;
    let totalWeight = PRIOR_WEIGHT;
    let correctCount = 0;
    let incorrectCount = 0;
    let latestTs: string | null = null;

    for (const ans of evidence) {
      const diffW = DIFFICULTY_WEIGHTS[ans.difficulty] ?? 1.0;
      const ageDays = daysBetween(ans.timestamp, now);
      const recencyW = Math.exp(-ageDays / DECAY_DAYS);
      const w = diffW * recencyW;

      totalWeight += w;
      if (ans.correct) {
        weightedCorrect += w;
        correctCount += 1;
      } else {
        incorrectCount += 1;
      }

      if (!latestTs || new Date(ans.timestamp).getTime() > new Date(latestTs).getTime()) {
        latestTs = ans.timestamp;
      }
    }

    const score = Math.round((weightedCorrect / totalWeight) * 100);
    const clamped = Math.max(0, Math.min(100, score));

    return {
      conceptId,
      lessonId,
      score: clamped,
      status: classifyStatus(clamped, evidence.length),
      confidence: classifyConfidence(evidence.length),
      evidenceCount: evidence.length,
      correctCount,
      incorrectCount,
      lastAssessedAt: latestTs,
      estimator: this.id,
    };
  }
}

export const defaultEstimator: MasteryEstimator = new HeuristicMasteryEstimator();

export function computeAllConceptMastery(
  concepts: Concept[],
  attempts: AssessmentAttempt[],
  estimator: MasteryEstimator = defaultEstimator,
  now: Date = new Date(),
): ConceptMastery[] {
  const allAnswers = attempts.flatMap((a) => a.answers);
  return concepts.map((c) => estimator.estimate(c.id, c.lessonId, allAnswers, now));
}

function conceptAccuracy(attempt: AssessmentAttempt | null, conceptId: string): number | null {
  if (!attempt) return null;
  const relevant = attempt.answers.filter((a) => a.conceptIds.includes(conceptId));
  if (relevant.length === 0) return null;
  const correct = relevant.filter((a) => a.correct).length;
  return Math.round((correct / relevant.length) * 100);
}

/**
 * Compares pre-test and post-test attempts using percentage-point change
 * (postPercent - prePercent). Never fabricates a baseline when pre is absent.
 */
export function comparePrePost(
  preAttempt: AssessmentAttempt | null,
  postAttempt: AssessmentAttempt,
  concepts: Concept[],
): PrePostComparison {
  const hasValidPreTest = Boolean(preAttempt && preAttempt.totalQuestions > 0);
  const preScorePercent = hasValidPreTest ? preAttempt!.scorePercent : null;
  const postScorePercent = postAttempt.scorePercent;
  const percentagePointChange =
    hasValidPreTest && preScorePercent !== null ? postScorePercent - preScorePercent : null;

  const conceptDeltas: ConceptComparisonDelta[] = concepts.map((c) => {
    const prePct = conceptAccuracy(hasValidPreTest ? preAttempt : null, c.id);
    const postPct = conceptAccuracy(postAttempt, c.id);
    if (postPct === null && prePct === null) {
      return {
        conceptId: c.id,
        conceptName: c.name,
        prePercent: null,
        postPercent: null,
        deltaPoints: null,
        status: 'not-assessed',
      };
    }
    if (!hasValidPreTest || prePct === null) {
      return {
        conceptId: c.id,
        conceptName: c.name,
        prePercent: null,
        postPercent: postPct,
        deltaPoints: null,
        status: 'no-baseline',
      };
    }
    if (postPct === null) {
      return {
        conceptId: c.id,
        conceptName: c.name,
        prePercent: prePct,
        postPercent: null,
        deltaPoints: null,
        status: 'not-assessed',
      };
    }
    const delta = postPct - prePct;
    return {
      conceptId: c.id,
      conceptName: c.name,
      prePercent: prePct,
      postPercent: postPct,
      deltaPoints: delta,
      status: delta > 0 ? 'improved' : delta < 0 ? 'declined' : 'unchanged',
    };
  });

  const remainingWeakConceptIds = concepts
    .filter((c) => {
      const postPct = conceptAccuracy(postAttempt, c.id);
      return postPct !== null && postPct < 60;
    })
    .map((c) => c.id);

  return {
    lessonId: postAttempt.lessonId,
    hasValidPreTest,
    preScorePercent,
    postScorePercent,
    preCorrect: hasValidPreTest ? preAttempt!.correctCount : null,
    preTotal: hasValidPreTest ? preAttempt!.totalQuestions : null,
    postCorrect: postAttempt.correctCount,
    postTotal: postAttempt.totalQuestions,
    percentagePointChange,
    conceptDeltas,
    remainingWeakConceptIds,
  };
}

export function generateRecommendations(
  masteryList: ConceptMastery[],
  concepts: Concept[],
  completedIds: string[] = [],
): RevisionRecommendation[] {
  const completedSet = new Set(completedIds);
  const conceptMap = new Map(concepts.map((c) => [c.id, c]));
  const recs: RevisionRecommendation[] = [];

  for (const m of masteryList) {
    if (m.status === 'unassessed') continue;
    const concept = conceptMap.get(m.conceptId);
    if (!concept) continue;

    const id = `rec-${m.lessonId}-${m.conceptId}`;
    if (m.status === 'weak') {
      const actionMap = {
        'heart-3d': `Explore ${concept.name} in the 3D Heart Viewer`,
        circulation: `Trace ${concept.name} in the Circulation Simulator`,
        tutor: `Ask the AI Tutor about ${concept.name}`,
        practice: `Practice targeted questions on ${concept.name}`,
      };
      recs.push({
        id,
        conceptId: concept.id,
        conceptName: concept.name,
        lessonId: concept.lessonId,
        priority: 'high',
        reason: `Heuristic mastery is ${m.score}/100 (${m.correctCount}/${m.evidenceCount} correct). Needs review.`,
        actionLabel: actionMap[concept.recommendedSection],
        targetSection: concept.recommendedSection,
        targetComponentId: concept.componentId,
        tutorMode: concept.recommendedTutorMode,
        completed: completedSet.has(id),
      });
    } else if (m.status === 'developing') {
      recs.push({
        id,
        conceptId: concept.id,
        conceptName: concept.name,
        lessonId: concept.lessonId,
        priority: 'medium',
        reason: `Heuristic mastery is ${m.score}/100 (${m.confidence} confidence). Reinforce with one more check.`,
        actionLabel: `Strengthen ${concept.name} with targeted practice`,
        targetSection: concept.recommendedSection,
        targetComponentId: concept.componentId,
        tutorMode: 'quiz_me',
        completed: completedSet.has(id),
      });
    } else if (m.status === 'strong') {
      recs.push({
        id,
        conceptId: concept.id,
        conceptName: concept.name,
        lessonId: concept.lessonId,
        priority: 'low',
        reason: `Strong evidence (${m.score}/100, ${m.evidenceCount} attempts). Ready for connected concepts.`,
        actionLabel: `Explore related concepts or quiz further`,
        targetSection: 'heart-3d',
        targetComponentId: concept.componentId,
        tutorMode: 'follow_up',
        completed: completedSet.has(id),
      });
    }
  }

  const priorityRank = { high: 0, medium: 1, low: 2 };
  return recs.sort((a, b) => priorityRank[a.priority] - priorityRank[b.priority]);
}

/** Simple documented spaced-repetition interval policy (not claimed as scientifically optimal) */
export function scheduleRevision(
  mastery: ConceptMastery,
  existing?: RevisionItem,
  now: Date = new Date(),
): RevisionItem | null {
  if (mastery.status === 'unassessed') return null;
  const intervalDays =
    mastery.status === 'weak' ? 1 : mastery.status === 'developing' ? 3 : mastery.evidenceCount >= 4 ? 14 : 7;
  const dueDate = new Date(now.getTime() + intervalDays * 24 * 60 * 60 * 1000);
  return {
    conceptId: mastery.conceptId,
    lessonId: mastery.lessonId,
    status: mastery.status === 'weak' ? 'due' : 'scheduled',
    intervalDays,
    dueAt: dueDate.toISOString(),
    lastCompletedAt: existing?.lastCompletedAt ?? null,
    history: existing?.history ?? [],
  };
}

export function buildLearningReportMarkdown({
  lessonTitle,
  attempts,
  comparison,
  masteryList,
  concepts,
  recommendations,
  generatedAt = new Date().toISOString(),
}: {
  lessonTitle: string;
  attempts: AssessmentAttempt[];
  comparison: PrePostComparison | null;
  masteryList: ConceptMastery[];
  concepts: Concept[];
  recommendations: RevisionRecommendation[];
  generatedAt?: string;
}): string {
  const cMap = new Map(concepts.map((c) => [c.id, c.name]));
  const lines: string[] = [
    `# LearnSphere AI — Learning Evaluation Report`,
    ``,
    `- **Lesson:** ${lessonTitle}`,
    `- **Generated:** ${new Date(generatedAt).toLocaleString()}`,
    `- **Data source:** Actual local browser assessment records (no fabricated values)`,
    `- **Mastery algorithm:** \`heuristic-v1\` (evidence-weighted with difficulty & recency decay; NOT BKT)`,
    ``,
    `## Assessment Attempts (${attempts.length})`,
  ];

  if (attempts.length === 0) {
    lines.push(`No completed assessments recorded yet.`);
  } else {
    lines.push(`| Type | Score | Correct / Total | Completed |`);
    lines.push(`|---|---:|---:|---|`);
    for (const a of attempts) {
      lines.push(
        `| ${a.kind.toUpperCase()} | ${a.scorePercent}% | ${a.correctCount}/${a.totalQuestions} | ${new Date(a.completedAt).toLocaleString()} |`,
      );
    }
  }

  lines.push(``, `## Pre-Test vs. Post-Test Comparison`);
  if (!comparison) {
    lines.push(`Complete a Post-Assessment to generate a comparison.`);
  } else if (!comparison.hasValidPreTest) {
    lines.push(
      `No valid Pre-Test baseline exists (skipped or not taken). Post-Test score: **${comparison.postScorePercent}%** (${comparison.postCorrect}/${comparison.postTotal}). Learning gain is **not** calculated without a baseline.`,
    );
  } else {
    const sign = (comparison.percentagePointChange ?? 0) >= 0 ? '+' : '';
    lines.push(
      `- **Pre-Test:** ${comparison.preScorePercent}% (${comparison.preCorrect}/${comparison.preTotal})`,
      `- **Post-Test:** ${comparison.postScorePercent}% (${comparison.postCorrect}/${comparison.postTotal})`,
      `- **Change:** **${sign}${comparison.percentagePointChange} percentage points**`,
    );
  }

  lines.push(``, `## Concept-Level Mastery`);
  lines.push(`| Concept | Score | Status | Confidence | Evidence (Correct/Total) |`);
  lines.push(`|---|---:|---|---|---:|`);
  for (const m of masteryList) {
    lines.push(
      `| ${cMap.get(m.conceptId) ?? m.conceptId} | ${m.score === null ? '—' : `${m.score}/100`} | ${m.status} | ${m.confidence} | ${m.correctCount}/${m.evidenceCount} |`,
    );
  }

  lines.push(``, `## Evidence-Based Revision Recommendations`);
  if (recommendations.length === 0) {
    lines.push(`No recommendations yet. Complete an assessment to generate personalized guidance.`);
  } else {
    for (const r of recommendations) {
      lines.push(`- **[${r.priority.toUpperCase()}] ${r.conceptName}:** ${r.reason} → ${r.actionLabel}`);
    }
  }

  return lines.join('\n');
}
