const HEART_LAB_KEY = 'ls_heart_lab_v1';

export interface HeartLabProgress {
  structuresExplored: string[];
  completedLessonIds: string[];
  circulationCompleted: boolean;
  completedChallenges: string[];
}

const EMPTY_PROGRESS: HeartLabProgress = {
  structuresExplored: [],
  completedLessonIds: [],
  circulationCompleted: false,
  completedChallenges: [],
};

export function loadHeartLabProgress(): HeartLabProgress {
  try {
    const raw = localStorage.getItem(HEART_LAB_KEY);
    if (!raw) return { ...EMPTY_PROGRESS };
    const obj = JSON.parse(raw) as Partial<HeartLabProgress>;
    return {
      structuresExplored: Array.isArray(obj.structuresExplored) ? obj.structuresExplored : [],
      completedLessonIds: Array.isArray(obj.completedLessonIds) ? obj.completedLessonIds : [],
      circulationCompleted: Boolean(obj.circulationCompleted),
      completedChallenges: Array.isArray(obj.completedChallenges) ? obj.completedChallenges : [],
    };
  } catch {
    return { ...EMPTY_PROGRESS };
  }
}

function saveHeartLabProgress(progress: HeartLabProgress): HeartLabProgress {
  try {
    localStorage.setItem(HEART_LAB_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota failures
  }
  return progress;
}

export function recordStructureExplored(id: string): HeartLabProgress {
  const prev = loadHeartLabProgress();
  if (prev.structuresExplored.includes(id)) return prev;
  return saveHeartLabProgress({
    ...prev,
    structuresExplored: [...prev.structuresExplored, id],
  });
}

export function recordHeartLessonDone(lessonId: string): HeartLabProgress {
  const prev = loadHeartLabProgress();
  if (prev.completedLessonIds.includes(lessonId)) return prev;
  return saveHeartLabProgress({
    ...prev,
    completedLessonIds: [...prev.completedLessonIds, lessonId],
  });
}

export function recordCirculationCompleted(): HeartLabProgress {
  const prev = loadHeartLabProgress();
  if (prev.circulationCompleted) return prev;
  return saveHeartLabProgress({ ...prev, circulationCompleted: true });
}

export function recordChallengeDone(challengeId: string): HeartLabProgress {
  const prev = loadHeartLabProgress();
  if (prev.completedChallenges.includes(challengeId)) return prev;
  return saveHeartLabProgress({
    ...prev,
    completedChallenges: [...prev.completedChallenges, challengeId],
  });
}
