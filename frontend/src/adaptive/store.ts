import type { AdaptiveStoreV1, AssessmentAttempt, Concept, RevisionItem } from './types.ts';
import { computeAllConceptMastery, scheduleRevision } from './engine.ts';
import { recordActivity, saveLessonScore } from '../lib/storage.ts';

const ADAPTIVE_KEY = 'ls_adaptive_v1';

function emptyStore(): AdaptiveStoreV1 {
  return {
    schemaVersion: 1,
    attempts: [],
    skippedPreTestLessons: [],
    revisionItems: {},
    completedRecommendationIds: [],
  };
}

export function validateAdaptiveStore(raw: unknown): AdaptiveStoreV1 {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return emptyStore();
  const obj = raw as Partial<AdaptiveStoreV1>;
  if (obj.schemaVersion !== 1) return emptyStore();
  return {
    schemaVersion: 1,
    attempts: Array.isArray(obj.attempts)
      ? obj.attempts.filter(
          (a): a is AssessmentAttempt =>
            Boolean(a && typeof a.attemptId === 'string' && Array.isArray(a.answers)),
        )
      : [],
    skippedPreTestLessons: Array.isArray(obj.skippedPreTestLessons)
      ? obj.skippedPreTestLessons.filter((x): x is string => typeof x === 'string')
      : [],
    revisionItems:
      obj.revisionItems && typeof obj.revisionItems === 'object' && !Array.isArray(obj.revisionItems)
        ? (obj.revisionItems as Record<string, RevisionItem>)
        : {},
    completedRecommendationIds: Array.isArray(obj.completedRecommendationIds)
      ? obj.completedRecommendationIds.filter((x): x is string => typeof x === 'string')
      : [],
  };
}

export function loadAdaptiveStore(): AdaptiveStoreV1 {
  try {
    const raw = localStorage.getItem(ADAPTIVE_KEY);
    if (!raw) return emptyStore();
    return validateAdaptiveStore(JSON.parse(raw));
  } catch {
    return emptyStore();
  }
}

export function saveAdaptiveStore(store: AdaptiveStoreV1): void {
  try {
    localStorage.setItem(ADAPTIVE_KEY, JSON.stringify(store));
  } catch {
    // Ignore storage quota or private-mode failures
  }
}

export function addAssessmentAttempt(
  store: AdaptiveStoreV1,
  attempt: AssessmentAttempt,
  concepts: Concept[],
): AdaptiveStoreV1 {
  // Guard against duplicate attempt submissions
  if (store.attempts.some((a) => a.attemptId === attempt.attemptId)) {
    return store;
  }
  const attempts = [...store.attempts, attempt];
  const masteryList = computeAllConceptMastery(concepts, attempts);
  const nextRevisions: Record<string, RevisionItem> = { ...store.revisionItems };
  for (const m of masteryList) {
    const sched = scheduleRevision(m, nextRevisions[m.conceptId]);
    if (sched) nextRevisions[m.conceptId] = sched;
  }
  return {
    ...store,
    attempts,
    revisionItems: nextRevisions,
  };
}

export function recordAssessmentAttempt(
  attempt: AssessmentAttempt,
  lessonTitle: string,
  concepts: Concept[],
): AdaptiveStoreV1 {
  const prev = loadAdaptiveStore();
  const next = addAssessmentAttempt(prev, attempt, concepts);
  if (next !== prev) {
    saveAdaptiveStore(next);
    // Keep existing flat progress & activity feed in sync
    if (attempt.kind === 'post' || attempt.kind === 'quiz') {
      saveLessonScore(attempt.lessonId, lessonTitle, attempt.correctCount, attempt.totalQuestions);
    } else {
      recordActivity({
        type: 'quiz_completed',
        label: `Completed ${attempt.kind.toUpperCase()} assessment: ${lessonTitle}`,
        lessonId: attempt.lessonId,
        detail: `Score ${attempt.scorePercent}% (${attempt.correctCount}/${attempt.totalQuestions})`,
      });
    }
  }
  return next;
}

export function markPreTestSkipped(lessonId: string): AdaptiveStoreV1 {
  const store = loadAdaptiveStore();
  if (store.skippedPreTestLessons.includes(lessonId)) return store;
  const next: AdaptiveStoreV1 = {
    ...store,
    skippedPreTestLessons: [...store.skippedPreTestLessons, lessonId],
  };
  saveAdaptiveStore(next);
  return next;
}

export function markRevisionComplete(conceptId: string, source: string): AdaptiveStoreV1 {
  const store = loadAdaptiveStore();
  const existing = store.revisionItems[conceptId];
  if (!existing) return store;
  const now = new Date().toISOString();
  const next: AdaptiveStoreV1 = {
    ...store,
    revisionItems: {
      ...store.revisionItems,
      [conceptId]: {
        ...existing,
        status: 'completed',
        lastCompletedAt: now,
        history: [...existing.history, { completedAt: now, source }],
      },
    },
  };
  saveAdaptiveStore(next);
  return next;
}

export function getLatestAttempt(
  store: AdaptiveStoreV1,
  lessonId: string,
  kind: AssessmentAttempt['kind'],
): AssessmentAttempt | null {
  const matches = store.attempts.filter((a) => a.lessonId === lessonId && a.kind === kind);
  if (matches.length === 0) return null;
  return matches[matches.length - 1];
}
