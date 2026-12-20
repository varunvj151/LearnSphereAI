export type Difficulty = 'easy' | 'medium' | 'hard';
export type AssessmentKind = 'pre' | 'post' | 'practice' | 'quiz';
export type MasteryStatus = 'unassessed' | 'weak' | 'developing' | 'strong';
export type ConfidenceLevel = 'none' | 'low' | 'medium' | 'high';

export interface Concept {
  id: string;
  lessonId: string;
  name: string;
  description: string;
  componentId?: string;
  recommendedSection: 'heart-3d' | 'circulation' | 'tutor' | 'practice';
  recommendedTutorMode?: string;
  relatedConceptIds: string[];
}

export interface AdaptiveQuestion {
  id: string;
  lessonId: string;
  kind: AssessmentKind;
  conceptIds: string[];
  difficulty: Difficulty;
  prompt: string;
  options: string[];
  answerIndex: number;
  explanation: string;
  hint?: string;
}

export interface AnswerRecord {
  questionId: string;
  conceptIds: string[];
  difficulty: Difficulty;
  selectedIndex: number;
  correct: boolean;
  timestamp: string;
}

export interface AssessmentAttempt {
  attemptId: string;
  lessonId: string;
  kind: AssessmentKind;
  answers: AnswerRecord[];
  correctCount: number;
  totalQuestions: number;
  scorePercent: number;
  startedAt: string;
  completedAt: string;
}

export interface ConceptMastery {
  conceptId: string;
  lessonId: string;
  /** 0–100 heuristic estimate; null when unassessed */
  score: number | null;
  status: MasteryStatus;
  confidence: ConfidenceLevel;
  evidenceCount: number;
  correctCount: number;
  incorrectCount: number;
  lastAssessedAt: string | null;
  /** Algorithm identifier for transparency */
  estimator: string;
}

export interface MasteryEstimator {
  readonly id: string;
  estimate(conceptId: string, lessonId: string, evidence: AnswerRecord[], now?: Date): ConceptMastery;
}

export interface RevisionRecommendation {
  id: string;
  conceptId: string;
  conceptName: string;
  lessonId: string;
  priority: 'high' | 'medium' | 'low';
  reason: string;
  actionLabel: string;
  targetSection: 'heart-3d' | 'circulation' | 'tutor' | 'practice';
  targetComponentId?: string;
  tutorMode?: string;
  completed: boolean;
}

export interface RevisionItem {
  conceptId: string;
  lessonId: string;
  status: 'due' | 'scheduled' | 'completed';
  intervalDays: number;
  dueAt: string;
  lastCompletedAt: string | null;
  history: Array<{ completedAt: string; source: string }>;
}

export interface ConceptComparisonDelta {
  conceptId: string;
  conceptName: string;
  prePercent: number | null;
  postPercent: number | null;
  deltaPoints: number | null;
  status: 'improved' | 'unchanged' | 'declined' | 'no-baseline' | 'not-assessed';
}

export interface PrePostComparison {
  lessonId: string;
  hasValidPreTest: boolean;
  preScorePercent: number | null;
  postScorePercent: number;
  preCorrect: number | null;
  preTotal: number | null;
  postCorrect: number;
  postTotal: number;
  /** Percentage-point change (postPercent - prePercent); null if no valid pre-test */
  percentagePointChange: number | null;
  conceptDeltas: ConceptComparisonDelta[];
  remainingWeakConceptIds: string[];
}

export interface AdaptiveStoreV1 {
  schemaVersion: 1;
  attempts: AssessmentAttempt[];
  skippedPreTestLessons: string[];
  revisionItems: Record<string, RevisionItem>;
  completedRecommendationIds: string[];
}
