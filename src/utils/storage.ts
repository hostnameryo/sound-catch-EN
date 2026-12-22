import type { CustomDataset, StudyProgress } from '../types/learning';

const PROGRESS_KEY = 'soundcatch_us_progress_v1';
const CUSTOM_DATA_KEY = 'soundcatch_us_custom_data_v1';

const DEFAULT_PROGRESS: StudyProgress = {
  completedIds: [],
  levelFilter: 'Mix',
  mode: 'qa',
  speed: 1,
};

export function loadProgress(): StudyProgress {
  if (typeof window === 'undefined') return DEFAULT_PROGRESS;
  try {
    const raw = window.localStorage.getItem(PROGRESS_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<StudyProgress>;
    return {
      completedIds: Array.isArray(parsed.completedIds)
        ? parsed.completedIds.filter((id): id is string => typeof id === 'string')
        : [],
      levelFilter:
        parsed.levelFilter === 'A2' ||
        parsed.levelFilter === 'B1' ||
        parsed.levelFilter === 'B2' ||
        parsed.levelFilter === 'Mix'
          ? parsed.levelFilter
          : 'Mix',
      mode: parsed.mode === 'qa' || parsed.mode === 'conversation' || parsed.mode === 'drill'
        ? parsed.mode
        : 'qa',
      speed: parsed.speed === 0.75 || parsed.speed === 1 ? parsed.speed : 1,
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveProgress(progress: StudyProgress): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadCustomDataset(): CustomDataset {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(CUSTOM_DATA_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as CustomDataset;
    return {
      qa: Array.isArray(parsed.qa) ? parsed.qa : [],
      conversations: Array.isArray(parsed.conversations) ? parsed.conversations : [],
      drills: Array.isArray(parsed.drills) ? parsed.drills : [],
    };
  } catch {
    return {};
  }
}

export function saveCustomDataset(dataset: CustomDataset): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(CUSTOM_DATA_KEY, JSON.stringify(dataset));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function clearCustomDataset(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(CUSTOM_DATA_KEY);
  } catch {
    // Ignore
  }
}
