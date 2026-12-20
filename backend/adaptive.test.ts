import test from 'node:test';
import assert from 'node:assert';
import {
  HeuristicMasteryEstimator,
  buildLearningReportMarkdown,
  comparePrePost,
  generateRecommendations,
  scheduleRevision,
} from '../frontend/src/adaptive/engine.ts';
import { validateAdaptiveStore } from '../frontend/src/adaptive/store.ts';
import { heartConcepts } from '../frontend/src/adaptive/heartBank.ts';
import type { AnswerRecord, AssessmentAttempt } from '../frontend/src/adaptive/types.ts';

const est = new HeuristicMasteryEstimator();
const now = new Date('2026-12-20T12:00:00Z');

test('unassessed concept returns null score and unassessed status', () => {
  const m = est.estimate('left-ventricle', 'human-heart', [], now);
  assert.equal(m.score, null);
  assert.equal(m.status, 'unassessed');
  assert.equal(m.confidence, 'none');
  assert.equal(m.evidenceCount, 0);
});

test('single correct answer does not assign 100% mastery', () => {
  const ans: AnswerRecord[] = [
    {
      questionId: 'q1',
      conceptIds: ['left-ventricle'],
      difficulty: 'medium',
      selectedIndex: 1,
      correct: true,
      timestamp: now.toISOString(),
    },
  ];
  const m = est.estimate('left-ventricle', 'human-heart', ans, now);
  assert.ok(m.score !== null && m.score > 50 && m.score < 80);
  assert.equal(m.confidence, 'low');
  assert.equal(m.evidenceCount, 1);
});

test('repeated correct answers raise score and confidence', () => {
  const ans: AnswerRecord[] = [1, 2, 3, 4].map((i) => ({
    questionId: `q${i}`,
    conceptIds: ['heart-valves'],
    difficulty: 'medium',
    selectedIndex: 0,
    correct: true,
    timestamp: now.toISOString(),
  }));
  const m = est.estimate('heart-valves', 'human-heart', ans, now);
  assert.ok(m.score !== null && m.score >= 80);
  assert.equal(m.status, 'strong');
  assert.equal(m.confidence, 'high');
});

test('incorrect answers lower mastery and classify as weak', () => {
  const ans: AnswerRecord[] = [1, 2, 3].map((i) => ({
    questionId: `q${i}`,
    conceptIds: ['pulmonary-circulation'],
    difficulty: 'medium',
    selectedIndex: 2,
    correct: false,
    timestamp: now.toISOString(),
  }));
  const m = est.estimate('pulmonary-circulation', 'human-heart', ans, now);
  assert.ok(m.score !== null && m.score < 40);
  assert.equal(m.status, 'weak');
});

test('difficulty weighting gives more weight to hard questions', () => {
  const easyOnly: AnswerRecord[] = [
    { questionId: 'e', conceptIds: ['c'], difficulty: 'easy', selectedIndex: 0, correct: true, timestamp: now.toISOString() },
  ];
  const hardOnly: AnswerRecord[] = [
    { questionId: 'h', conceptIds: ['c'], difficulty: 'hard', selectedIndex: 0, correct: true, timestamp: now.toISOString() },
  ];
  const mEasy = est.estimate('c', 'human-heart', easyOnly, now);
  const mHard = est.estimate('c', 'human-heart', hardOnly, now);
  assert.ok((mHard.score ?? 0) > (mEasy.score ?? 0));
});

test('recency decay pulls older evidence back toward prior', () => {
  const recent: AnswerRecord[] = [
    { questionId: 'r', conceptIds: ['c'], difficulty: 'medium', selectedIndex: 0, correct: true, timestamp: now.toISOString() },
  ];
  const oldTs = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000).toISOString();
  const old: AnswerRecord[] = [
    { questionId: 'o', conceptIds: ['c'], difficulty: 'medium', selectedIndex: 0, correct: true, timestamp: oldTs },
  ];
  const mRecent = est.estimate('c', 'human-heart', recent, now);
  const mOld = est.estimate('c', 'human-heart', old, now);
  assert.ok((mRecent.score ?? 0) > (mOld.score ?? 0));
});

test('comparePrePost calculates exact percentage-point change', () => {
  const pre: AssessmentAttempt = {
    attemptId: 'pre-1',
    lessonId: 'human-heart',
    kind: 'pre',
    correctCount: 2,
    totalQuestions: 5,
    scorePercent: 40,
    startedAt: now.toISOString(),
    completedAt: now.toISOString(),
    answers: [],
  };
  const post: AssessmentAttempt = {
    attemptId: 'post-1',
    lessonId: 'human-heart',
    kind: 'post',
    correctCount: 4,
    totalQuestions: 5,
    scorePercent: 80,
    startedAt: now.toISOString(),
    completedAt: now.toISOString(),
    answers: [],
  };
  const cmp = comparePrePost(pre, post, heartConcepts);
  assert.equal(cmp.hasValidPreTest, true);
  assert.equal(cmp.percentagePointChange, 40);
});

test('comparePrePost handles skipped pre-test without fabricating gain', () => {
  const post: AssessmentAttempt = {
    attemptId: 'post-1',
    lessonId: 'human-heart',
    kind: 'post',
    correctCount: 5,
    totalQuestions: 6,
    scorePercent: 83,
    startedAt: now.toISOString(),
    completedAt: now.toISOString(),
    answers: [],
  };
  const cmp = comparePrePost(null, post, heartConcepts);
  assert.equal(cmp.hasValidPreTest, false);
  assert.equal(cmp.preScorePercent, null);
  assert.equal(cmp.percentagePointChange, null);
});

test('recommendations prioritize weak concepts over strong concepts', () => {
  const mastery = [
    {
      conceptId: 'left-ventricle',
      lessonId: 'human-heart',
      score: 90,
      status: 'strong' as const,
      confidence: 'high' as const,
      evidenceCount: 5,
      correctCount: 5,
      incorrectCount: 0,
      lastAssessedAt: now.toISOString(),
      estimator: 'heuristic-v1',
    },
    {
      conceptId: 'heart-valves',
      lessonId: 'human-heart',
      score: 35,
      status: 'weak' as const,
      confidence: 'medium' as const,
      evidenceCount: 3,
      correctCount: 0,
      incorrectCount: 3,
      lastAssessedAt: now.toISOString(),
      estimator: 'heuristic-v1',
    },
  ];
  const recs = generateRecommendations(mastery, heartConcepts);
  assert.equal(recs[0].conceptId, 'heart-valves');
  assert.equal(recs[0].priority, 'high');
  assert.equal(recs[1].priority, 'low');
});

test('scheduleRevision assigns shorter interval to weak concepts', () => {
  const weak = scheduleRevision(
    {
      conceptId: 'heart-valves',
      lessonId: 'human-heart',
      score: 35,
      status: 'weak',
      confidence: 'low',
      evidenceCount: 1,
      correctCount: 0,
      incorrectCount: 1,
      lastAssessedAt: now.toISOString(),
      estimator: 'heuristic-v1',
    },
    undefined,
    now,
  );
  const strong = scheduleRevision(
    {
      conceptId: 'left-ventricle',
      lessonId: 'human-heart',
      score: 90,
      status: 'strong',
      confidence: 'high',
      evidenceCount: 4,
      correctCount: 4,
      incorrectCount: 0,
      lastAssessedAt: now.toISOString(),
      estimator: 'heuristic-v1',
    },
    undefined,
    now,
  );
  assert.equal(weak?.intervalDays, 1);
  assert.equal(strong?.intervalDays, 14);
});

test('validateAdaptiveStore recovers safely from corrupt or wrong-version data', () => {
  assert.equal(validateAdaptiveStore(null).schemaVersion, 1);
  assert.equal(validateAdaptiveStore({ schemaVersion: 99 }).attempts.length, 0);
  const partial = validateAdaptiveStore({
    schemaVersion: 1,
    attempts: [{ bad: true }, { attemptId: 'ok-1', lessonId: 'human-heart', kind: 'pre', answers: [] }],
  });
  assert.equal(partial.attempts.length, 1);
});

test('learning report markdown includes honest non-fabricated labels', () => {
  const md = buildLearningReportMarkdown({
    lessonTitle: 'Human Heart Anatomy',
    attempts: [],
    comparison: null,
    masteryList: [],
    concepts: heartConcepts,
    recommendations: [],
    generatedAt: now.toISOString(),
  });
  assert.match(md, /heuristic-v1/);
  assert.match(md, /NOT BKT/i);
  assert.match(md, /No completed assessments recorded yet/);
});
