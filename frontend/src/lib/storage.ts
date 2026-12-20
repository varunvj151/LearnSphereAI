import type { ActivityEvent, DashboardSnapshot, PathwayId, ProgressMap } from '../types.ts';
import { lessons } from '../data/lessons.ts';

const KEYS = {
  path: 'path',
  progress: 'progress',
  activity: 'ls_activity_v1',
  goal: 'ls_goal_v1',
  lastLesson: 'ls_last_lesson_v1',
  activeDays: 'ls_active_days_v1',
  profile: 'ls_profile_v1',
} as const;

export interface LearnerProfile {
  displayName: string;
  learningLevel: 'beginner' | 'intermediate' | 'advanced';
  interests: string[];
  onboardingCompleted: boolean;
}

const DEFAULT_PROFILE: LearnerProfile = {
  displayName: '',
  learningLevel: 'beginner',
  interests: [],
  onboardingCompleted: false,
};

export function getLearnerProfile(): LearnerProfile {
  const raw = safeParse<unknown>(KEYS.profile, DEFAULT_PROFILE);
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return DEFAULT_PROFILE;
  const obj = raw as Partial<LearnerProfile>;
  return {
    displayName: typeof obj.displayName === 'string' ? obj.displayName.slice(0, 60) : '',
    learningLevel:
      obj.learningLevel === 'intermediate' || obj.learningLevel === 'advanced'
        ? obj.learningLevel
        : 'beginner',
    interests: Array.isArray(obj.interests)
      ? obj.interests.filter((x): x is string => typeof x === 'string').slice(0, 10)
      : [],
    onboardingCompleted: Boolean(obj.onboardingCompleted),
  };
}

export function saveLearnerProfile(profile: LearnerProfile): LearnerProfile {
  const clean: LearnerProfile = {
    displayName: profile.displayName.trim().slice(0, 60),
    learningLevel: profile.learningLevel,
    interests: profile.interests.slice(0, 10),
    onboardingCompleted: profile.onboardingCompleted,
  };
  safeSave(KEYS.profile, clean);
  return clean;
}

function safeParse<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeSave(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private-mode failures
  }
}

function toDayKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getPath(): PathwayId | '' {
  const raw = safeParse<string>(KEYS.path, '');
  if (['children', 'school', 'college', 'adults', 'lifelong'].includes(raw)) {
    return raw as PathwayId;
  }
  return '';
}

export function setPath(path: PathwayId): void {
  safeSave(KEYS.path, path);
  recordActivity({
    type: 'pathway_changed',
    label: `Switched pathway to ${path}`,
  });
}

export function getGoal(): string {
  return safeParse<string>(KEYS.goal, '');
}

export function setGoal(goal: string): void {
  const trimmed = goal.trim().slice(0, 120);
  safeSave(KEYS.goal, trimmed);
  if (trimmed) {
    recordActivity({
      type: 'goal_updated',
      label: 'Updated learning goal',
      detail: trimmed,
    });
  }
}

export function getProgress(): ProgressMap {
  const raw = safeParse<unknown>(KEYS.progress, {});
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  return raw as ProgressMap;
}

export function saveLessonScore(lessonId: string, lessonTitle: string, score: number, total: number): ProgressMap {
  const prev = getProgress();
  const next: ProgressMap = { ...prev, [lessonId]: score };
  safeSave(KEYS.progress, next);
  markActiveToday();
  recordActivity({
    type: 'quiz_completed',
    label: `Completed quiz: ${lessonTitle}`,
    lessonId,
    detail: `Score ${score}/${total}`,
  });
  return next;
}

export function markLessonOpened(lessonId: string, lessonTitle: string): void {
  safeSave(KEYS.lastLesson, lessonId);
  markActiveToday();
  const existing = getActivity();
  const latest = existing[0];
  if (latest && latest.type === 'lesson_opened' && latest.lessonId === lessonId) {
    return;
  }
  recordActivity({
    type: 'lesson_opened',
    label: `Opened lesson: ${lessonTitle}`,
    lessonId,
  });
}

export function getLastLessonId(): string | null {
  const val = safeParse<string | null>(KEYS.lastLesson, null);
  if (val && lessons.some((l) => l.id === val)) return val;
  return null;
}

function getActiveDays(): string[] {
  const raw = safeParse<unknown>(KEYS.activeDays, []);
  if (!Array.isArray(raw)) return [];
  return raw.filter((x): x is string => typeof x === 'string');
}

function markActiveToday(): void {
  const today = toDayKey();
  const days = getActiveDays();
  if (!days.includes(today)) {
    const next = [...days, today].sort().slice(-90);
    safeSave(KEYS.activeDays, next);
  }
}

function computeStreak(days: string[]): number {
  if (!days.length) return 0;
  const set = new Set(days);
  const cursor = new Date();
  const today = toDayKey(cursor);
  if (!set.has(today)) {
    cursor.setDate(cursor.getDate() - 1);
    if (!set.has(toDayKey(cursor))) return 0;
  }
  let streak = 0;
  while (set.has(toDayKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function getActivity(): ActivityEvent[] {
  const raw = safeParse<unknown>(KEYS.activity, []);
  if (!Array.isArray(raw)) return [];
  return raw.slice(0, 20) as ActivityEvent[];
}

export function recordActivity(event: Omit<ActivityEvent, 'id' | 'timestamp'>): void {
  const current = getActivity();
  const entry: ActivityEvent = {
    ...event,
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: new Date().toISOString(),
  };
  safeSave(KEYS.activity, [entry, ...current].slice(0, 20));
}

export function getDashboardSnapshot(): DashboardSnapshot {
  const progress = getProgress();
  const completedLessons = lessons.filter((l) => l.id in progress);
  const quizCorrectTotal = completedLessons.reduce((acc, l) => acc + (progress[l.id] ?? 0), 0);
  const quizQuestionTotal = completedLessons.reduce((acc, l) => acc + l.quiz.length, 0);
  const accuracyPercent =
    quizQuestionTotal > 0 ? Math.round((quizCorrectTotal / quizQuestionTotal) * 100) : null;
  const activeDays = getActiveDays();

  return {
    progress,
    completedCount: completedLessons.length,
    totalLessons: lessons.length,
    quizCorrectTotal,
    quizQuestionTotal,
    accuracyPercent,
    streakDays: computeStreak(activeDays),
    activeDaysCount: activeDays.length,
    lastLessonId: getLastLessonId(),
    recentActivity: getActivity(),
    goal: getGoal(),
    path: getPath(),
  };
}
