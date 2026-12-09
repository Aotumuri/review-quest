import { readDraft } from './draft.ts';
import type { Language } from './exercises.ts';

export type ProgressStatus = 'new' | 'drafting' | 'reviewed';

export const progressKey = 'review-quest:v1:progress';

export const progressLabels: Record<ProgressStatus, string> = {
  new: '未着手',
  drafting: '下書き中',
  reviewed: '答え合わせ済み',
};

export type Progress = Record<string, { reviewedAt: string }>;

export function draftKey(id: string, language: Language) {
  return 'review-quest:v1:' + id + ':' + language;
}

export function readProgress(read: () => string | null): Progress {
  try {
    const saved = read();
    if (!saved) return {};
    const item = JSON.parse(saved);
    if (!item || typeof item !== 'object' || Array.isArray(item)) return {};
    const progress: Progress = {};
    for (const [id, entry] of Object.entries(item)) {
      const reviewedAt = (entry as { reviewedAt?: unknown } | null)?.reviewedAt;
      if (typeof reviewedAt === 'string') progress[id] = { reviewedAt };
    }
    return progress;
  } catch {
    return {};
  }
}

export function markReviewed(progress: Progress, id: string, now: Date): Progress {
  if (progress[id]) return progress;
  return { ...progress, [id]: { reviewedAt: now.toISOString() } };
}

function hasDraft(id: string, language: Language, read: (key: string) => string | null) {
  const { draft } = readDraft(() => read(draftKey(id, language)));
  return draft.summary.trim() !== '' || draft.comments.length > 0;
}

export function resumeLanguage(
  exercise: { id: string; languages: Language[] },
  read: (key: string) => string | null,
): Language {
  return exercise.languages.find((language) => hasDraft(exercise.id, language, read)) ?? exercise.languages[0];
}

export function exerciseStatus(
  exercise: { id: string; languages: Language[] },
  progress: Progress,
  read: (key: string) => string | null,
): ProgressStatus {
  if (progress[exercise.id]) return 'reviewed';
  const drafting = exercise.languages.some((language) => hasDraft(exercise.id, language, read));
  return drafting ? 'drafting' : 'new';
}

export function loadProgress(): Progress {
  return readProgress(() => localStorage.getItem(progressKey));
}

export function saveReviewed(id: string): void {
  try {
    localStorage.setItem(progressKey, JSON.stringify(markReviewed(loadProgress(), id, new Date())));
  } catch {
    return;
  }
}

function readStorage(key: string) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function storedStatus(exercise: { id: string; languages: Language[] }): ProgressStatus {
  return exerciseStatus(exercise, loadProgress(), readStorage);
}

export function storedResumeLanguage(exercise: { id: string; languages: Language[] }): Language {
  return resumeLanguage(exercise, readStorage);
}

export function nextExercise<T extends { id: string }>(items: T[], statuses: Map<string, ProgressStatus>): T | undefined {
  return items.find((item) => statuses.get(item.id) === 'drafting')
    ?? items.find((item) => statuses.get(item.id) !== 'reviewed');
}
