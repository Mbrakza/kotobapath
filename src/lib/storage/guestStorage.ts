import {
  GamificationState,
  GuestAccountState,
  MistakeItem,
  UserPathConfig,
} from '../../types/curriculum';

const STORAGE_KEY = 'kotobapath_guest_state_v1';

export interface StorageAdapter {
  loadState(): GuestAccountState;
  saveState(state: GuestAccountState): void;
  resetState(): GuestAccountState;
}

function generateSessionId(): string {
  return `guest_${Math.random().toString(36).slice(2, 10)}`;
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
    sessionId: generateSessionId(),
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
      const defaults = createDefaultState();
      const today = getLocalDateKey();
      const rawGami = {
        ...defaults.gamification,
        ...(parsed.gamification || {}),
      };
      // Reset daily count if date rolled over
      if (rawGami.dailyDate !== today) {
        rawGami.dailyCount = 0;
        rawGami.dailyDate = today;
      }

      return {
        ...defaults,
        ...parsed,
        mode: parsed.mode === 'authenticated' ? 'authenticated' : 'guest',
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
    } catch {
      return createDefaultState();
    }
  }

  saveState(state: GuestAccountState): void {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      window.dispatchEvent(new CustomEvent('kotobapath:state-changed'));
    } catch {
      // Ignore quota errors in restricted environments
    }
  }

  resetState(): GuestAccountState {
    const fresh = createDefaultState();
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
  // 120 XP per level for crisp early progression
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
