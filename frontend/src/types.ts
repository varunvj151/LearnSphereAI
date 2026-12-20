export type PathwayId = 'children' | 'school' | 'college' | 'adults' | 'lifelong';

export interface PathwayMeta {
  id: PathwayId;
  label: string;
  shortLabel: string;
  description: string;
  accent: string;
  badgeClass: string;
  iconName: 'sparkles' | 'book' | 'graduation' | 'briefcase' | 'compass';
}

export interface QuizQuestion {
  id: string;
  q: string;
  options: string[];
  answer: number;
  why: string;
  concept?: string;
}

export interface ModelAsset {
  src: string;
  alt: string;
  attribution: string;
  licence: string;
  caption: string;
  isStylised?: boolean;
}

export interface Lesson {
  id: string;
  path: PathwayId;
  subject: string;
  level: string;
  title: string;
  intro: string;
  objectives: string[];
  points: string[];
  concepts: string[];
  durationMinutes: number;
  model?: string;
  modelMeta?: ModelAsset;
  quiz: QuizQuestion[];
  featured?: boolean;
}

export interface ActivityEvent {
  id: string;
  type: 'lesson_opened' | 'quiz_completed' | 'pathway_changed' | 'goal_updated';
  label: string;
  lessonId?: string;
  detail?: string;
  timestamp: string;
}

export interface UserPreferences {
  path: PathwayId | '';
  goal: string;
  preferredLanguage: 'en' | 'ta';
}

export type ProgressMap = Record<string, number>;

export interface DashboardSnapshot {
  progress: ProgressMap;
  completedCount: number;
  totalLessons: number;
  quizCorrectTotal: number;
  quizQuestionTotal: number;
  accuracyPercent: number | null;
  streakDays: number;
  activeDaysCount: number;
  lastLessonId: string | null;
  recentActivity: ActivityEvent[];
  goal: string;
  path: PathwayId | '';
}
