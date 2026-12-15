import {
  GamificationState,
  GuestAccountState,
  MistakeItem,
  UserPathConfig,
} from '../../types/curriculum';

const STORAGE_KEY = 'kotobapath_guest_state_v1';
const PROFILES_STORAGE_KEY = 'kotobapath_profiles_v1';

export type LearningTrackChoice = 'zero_to_n5' | 'n5_to_n4';

export interface StorageAdapter {
  loadState(): GuestAccountState;
  saveState(state: GuestAccountState): void;
  resetState(): GuestAccountState;
}

function generateSessionId(prefix = 'guest'): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
}

export function getLocalDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function createDefaultGamification(): GamificationState {
  return {
    xp: 0,
    streakDays: 0,
    lastActiveDate: null,
    dailyCount: 0,
    dailyDate: getLocalDateKey(),
    dailyGoal: 15,
    bestCombo: 0,
    soundFxEnabled: true,
  };
}

export function createDefaultState(): GuestAccountState {
  return {
    sessionId: generateSessionId('guest'),
    mode: 'guest',
    displayName: 'Pembelajar Guest',
    createdAt: new Date().toISOString(),
    pathConfig: {
      onboardingCompleted: false,
      startingPoint: 'zero',
      targetFocus: 'n5',
      showHints: true,
      autoPlayAudio: true,
      recommendedSlug: 'hiragana',
    },
    progress: {
      studiedSlugs: [],
      drilledSlugs: {},
      masteredKanaIds: [],
    },
    mistakes: [],
    gamification: createDefaultGamification(),
  };
}

export function getTrackPathConfig(
  track: LearningTrackChoice,
  existing?: Partial<UserPathConfig>
): UserPathConfig {
  if (track === 'n5_to_n4') {
    return {
      onboardingCompleted: true,
      startingPoint: 'kana_done',
      targetFocus: 'n4',
      showHints: existing?.showHints ?? true,
      autoPlayAudio: existing?.autoPlayAudio ?? true,
      recommendedSlug: 'n4-bab-26',
    };
  }
  return {
    onboardingCompleted: true,
    startingPoint: 'zero',
    targetFocus: 'n5',
    showHints: existing?.showHints ?? true,
    autoPlayAudio: existing?.autoPlayAudio ?? true,
    recommendedSlug: 'hiragana',
  };
}

export function getTrackLabel(config: UserPathConfig): string {
  if (config.targetFocus === 'n4') return 'Target N5 → JLPT N4';
  if (config.targetFocus === 'n5') return 'Target 0 → JLPT N5';
  return 'Belajar Bebas (N5–N4)';
}

function normalizeLoadedState(parsed: Partial<GuestAccountState>): GuestAccountState {
  const defaults = createDefaultState();
  const today = getLocalDateKey();
  const rawGami = {
    ...defaults.gamification,
    ...(parsed.gamification || {}),
  };
  if (rawGami.dailyDate !== today) {
    rawGami.dailyCount = 0;
    rawGami.dailyDate = today;
  }

  const rawMode = parsed.mode as string | undefined;
  const normalizedMode: 'guest' | 'profile' =
    rawMode === 'profile' || rawMode === 'authenticated' ? 'profile' : 'guest';

  return {
    ...defaults,
    ...parsed,
    mode: normalizedMode,
    displayName:
      parsed.displayName && parsed.displayName.trim()
        ? parsed.displayName.trim()
        : normalizedMode === 'profile'
        ? 'Pembelajar'
        : defaults.displayName,
    pathConfig: {
      ...defaults.pathConfig,
      ...(parsed.pathConfig || {}),
    },
    progress: {
      ...defaults.progress,
      ...(parsed.progress || {}),
      studiedSlugs: parsed.progress?.studiedSlugs || [],
      drilledSlugs: parsed.progress?.drilledSlugs || {},
      masteredKanaIds: parsed.progress?.masteredKanaIds || [],
    },
    mistakes: Array.isArray(parsed.mistakes) ? parsed.mistakes : [],
    gamification: rawGami,
  };
}

export function loadSavedProfiles(): GuestAccountState[] {
  try {
    const raw = window.localStorage.getItem(PROFILES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is Partial<GuestAccountState> => Boolean(item && typeof item === 'object'))
      .map((item) => ({
        ...normalizeLoadedState(item),
        mode: 'profile' as const,
      }));
  } catch {
    return [];
  }
}

function upsertSavedProfile(profile: GuestAccountState): void {
  if (profile.mode !== 'profile') return;
  try {
    const existing = loadSavedProfiles();
    const idx = existing.findIndex((p) => p.sessionId === profile.sessionId);
    const next = idx >= 0
      ? existing.map((p, i) => (i === idx ? profile : p))
      : [profile, ...existing];
    window.localStorage.setItem(PROFILES_STORAGE_KEY, JSON.stringify(next.slice(0, 12)));
  } catch {
    // Ignore storage quota errors
  }
}

export function removeSavedProfile(sessionId: string): GuestAccountState[] {
  try {
    const next = loadSavedProfiles().filter((p) => p.sessionId !== sessionId);
    window.localStorage.setItem(PROFILES_STORAGE_KEY, JSON.stringify(next));
    return next;
  } catch {
    return [];
  }
}

export function createProfileFromState(
  current: GuestAccountState,
  name: string,
  track: LearningTrackChoice
): GuestAccountState {
  const trimmedName = name.trim().slice(0, 50) || 'Pembelajar';
  const nextPath = getTrackPathConfig(track, current.pathConfig);

  // If currently in guest mode, carry over any local guest progress into the new profile.
  if (current.mode === 'guest') {
    const nextProfile: GuestAccountState = {
      ...current,
      sessionId: generateSessionId('profile'),
      mode: 'profile',
      displayName: trimmedName,
      pathConfig: nextPath,
    };
    storageAdapter.saveState(nextProfile);
    return nextProfile;
  }

  // If already in a profile, create a fresh profile with that name & target.
  const fresh = createDefaultState();
  const nextProfile: GuestAccountState = {
    ...fresh,
    sessionId: generateSessionId('profile'),
    mode: 'profile',
    displayName: trimmedName,
    pathConfig: nextPath,
  };
  storageAdapter.saveState(nextProfile);
  return nextProfile;
}

class LocalStorageAdapter implements StorageAdapter {
  loadState(): GuestAccountState {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const fresh = createDefaultState();
        this.saveState(fresh);
        return fresh;
      }
      const parsed = JSON.parse(raw) as Partial<GuestAccountState>;
      const normalized = normalizeLoadedState(parsed);
      if (normalized.mode === 'profile') {
        upsertSavedProfile(normalized);
      }
      return normalized;
    } catch {
      return createDefaultState();
    }
  }

  saveState(state: GuestAccountState): void {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      if (state.mode === 'profile') {
        upsertSavedProfile(state);
      }
      window.dispatchEvent(new CustomEvent('kotobapath:state-changed'));
    } catch {
      // Ignore quota errors in restricted environments
    }
  }

  resetState(): GuestAccountState {
    const current = this.loadState();
    const fresh = createDefaultState();
    if (current.mode === 'profile') {
      const resetProfile: GuestAccountState = {
        ...fresh,
        sessionId: current.sessionId,
        mode: 'profile',
        displayName: current.displayName,
        createdAt: current.createdAt,
        pathConfig: current.pathConfig,
      };
      this.saveState(resetProfile);
      return resetProfile;
    }
    this.saveState(fresh);
    return fresh;
  }
}

export const storageAdapter: StorageAdapter = new LocalStorageAdapter();

export function computeRecommendedSlug(
  config: Pick<UserPathConfig, 'startingPoint' | 'targetFocus'>
): string {
  if (config.startingPoint === 'zero') return 'hiragana';
  if (config.startingPoint === 'hiragana_done') return 'katakana';
  if (config.targetFocus === 'n4') return 'n4-bab-26';
  return 'n5-bab-01';
}

export function upsertMistake(
  mistakes: MistakeItem[],
  incoming: Omit<MistakeItem, 'wrongCount' | 'lastMissedAt'>
): MistakeItem[] {
  const idx = mistakes.findIndex((m) => m.id === incoming.id);
  const now = new Date().toISOString();
  if (idx >= 0) {
    const next = [...mistakes];
    next[idx] = {
      ...next[idx],
      ...incoming,
      wrongCount: next[idx].wrongCount + 1,
      lastMissedAt: now,
    };
    return next;
  }
  return [
    {
      ...incoming,
      wrongCount: 1,
      lastMissedAt: now,
    },
    ...mistakes,
  ];
}

export interface LevelInfo {
  level: number;
  title: string;
  currentLevelXp: number;
  nextLevelXp: number;
  progressPercent: number;
}

const RANK_TITLES = [
  'Pemula Aksara',
  'Penjelajah Kana',
  'Pelajar Minna I',
  'Perangkai Kalimat',
  'Pejuang JLPT N5',
  'Penakluk Bunpou',
  'Pelajar Minna II',
  'Pengembara JLPT N4',
  'Master Keigo',
];

export function getLevelInfo(xp: number): LevelInfo {
  const safeXp = Math.max(0, xp);
  const xpPerLevel = 120;
  const level = Math.floor(safeXp / xpPerLevel) + 1;
  const currentLevelXp = safeXp % xpPerLevel;
  const title = RANK_TITLES[Math.min(level - 1, RANK_TITLES.length - 1)];
  return {
    level,
    title,
    currentLevelXp,
    nextLevelXp: xpPerLevel,
    progressPercent: Math.round((currentLevelXp / xpPerLevel) * 100),
  };
}

export function applyActivityGamification(
  prev: GamificationState,
  xpEarned: number,
  comboCount = 0,
  countsTowardDaily = true
): GamificationState {
  const today = getLocalDateKey();
  const yesterdayDate = new Date();
  yesterdayDate.setDate(yesterdayDate.getDate() - 1);
  const yesterday = getLocalDateKey(yesterdayDate);

  let streakDays = prev.streakDays;
  if (prev.lastActiveDate !== today) {
    if (prev.lastActiveDate === yesterday) {
      streakDays = Math.max(1, prev.streakDays + 1);
    } else {
      streakDays = 1;
    }
  }

  const dailyCount =
    (prev.dailyDate === today ? prev.dailyCount : 0) + (countsTowardDaily ? 1 : 0);

  return {
    ...prev,
    xp: prev.xp + Math.max(0, xpEarned),
    streakDays,
    lastActiveDate: today,
    dailyDate: today,
    dailyCount,
    bestCombo: Math.max(prev.bestCombo, comboCount),
  };
}
