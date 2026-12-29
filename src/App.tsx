import { useCallback, useEffect, useState } from 'react';
import { Analytics } from '@vercel/analytics/react';
import { GuestAccountState, MistakeItem, UserPathConfig } from './types/curriculum';
import {
  createDefaultState,
  createProfileFromState,
  getTrackPathConfig,
  LearningTrackChoice,
  storageAdapter,
  upsertMistake,
} from './lib/storage/guestStorage';
import { navigate, parseRoute, usePathname } from './lib/router';
import { TopNav } from './components/layout/TopNav';
import { SignInModal } from './components/auth/SignInModal';
import { HomePage } from './components/pages/HomePage';
import { OnboardingPage } from './components/pages/OnboardingPage';
import { PathPage } from './components/pages/PathPage';
import { StudyPage } from './components/pages/StudyPage';
import { DrillPage } from './components/pages/DrillPage';
import { FlashcardPage } from './components/pages/FlashcardPage';
import { WriteSentencePage } from './components/pages/WriteSentencePage';
import { MistakesPage } from './components/pages/MistakesPage';
import { AccountPage } from './components/pages/AccountPage';

const WELCOME_PROMPT_DISMISSED_KEY = 'kotobapath_guest_prompt_seen_v1';

function hasDismissedWelcomePrompt(): boolean {
  try {
    return window.sessionStorage.getItem(WELCOME_PROMPT_DISMISSED_KEY) === '1';
  } catch {
    return false;
  }
}

function markWelcomePromptDismissed(): void {
  try {
    window.sessionStorage.setItem(WELCOME_PROMPT_DISMISSED_KEY, '1');
  } catch {
    // Ignore storage restriction
  }
}

export default function App() {
  const pathname = usePathname();
  const route = parseRoute(pathname);

  const [account, setAccount] = useState<GuestAccountState>(() =>
    storageAdapter.loadState()
  );
  const [signInOpen, setSignInOpen] = useState<boolean>(() => {
    const initial = storageAdapter.loadState();
    return initial.mode === 'guest' && !hasDismissedWelcomePrompt();
  });
  const [isWelcomePrompt, setIsWelcomePrompt] = useState<boolean>(() => {
    const initial = storageAdapter.loadState();
    return initial.mode === 'guest' && !hasDismissedWelcomePrompt();
  });

  const updateAccount = useCallback(
    (updater: (prev: GuestAccountState) => GuestAccountState) => {
      setAccount((prev) => {
        const next = updater(prev);
        storageAdapter.saveState(next);
        return next;
      });
    },
    []
  );

  useEffect(() => {
    const onExternalChange = () => {
      setAccount(storageAdapter.loadState());
    };
    window.addEventListener('kotobapath:state-changed', onExternalChange);
    return () =>
      window.removeEventListener('kotobapath:state-changed', onExternalChange);
  }, []);

  const handleOpenManualSignIn = () => {
    setIsWelcomePrompt(false);
    setSignInOpen(true);
  };

  const handleContinueAsGuest = () => {
    markWelcomePromptDismissed();
    setIsWelcomePrompt(false);
    setSignInOpen(false);
  };

  const handleCloseSignInModal = () => {
    if (isWelcomePrompt) {
      markWelcomePromptDismissed();
    }
    setIsWelcomePrompt(false);
    setSignInOpen(false);
  };

  const handleCreateProfile = (name: string, track: LearningTrackChoice) => {
    const nextProfile = createProfileFromState(account, name, track);
    setAccount(nextProfile);
    markWelcomePromptDismissed();
    setIsWelcomePrompt(false);
    setSignInOpen(false);
  };

  const handleSelectSavedProfile = (profile: GuestAccountState) => {
    const activated: GuestAccountState = {
      ...profile,
      mode: 'profile',
    };
    storageAdapter.saveState(activated);
    setAccount(activated);
    markWelcomePromptDismissed();
    setIsWelcomePrompt(false);
    setSignInOpen(false);
  };

  const handleUpdateProfile = (name: string, track: LearningTrackChoice) => {
    updateAccount((prev) => ({
      ...prev,
      mode: 'profile',
      displayName: name.trim().slice(0, 50) || prev.displayName,
      pathConfig: getTrackPathConfig(track, prev.pathConfig),
    }));
  };

  const handleSignOut = () => {
    // Save current profile snapshot (handled automatically on save), then switch active state to Guest.
    const guestFresh = createDefaultState();
    storageAdapter.saveState(guestFresh);
    setAccount(guestFresh);
    markWelcomePromptDismissed();
  };

  const handleCompleteOnboarding = (config: UserPathConfig) => {
    updateAccount((prev) => ({
      ...prev,
      pathConfig: config,
    }));
  };

  const handleToggleStudied = (slug: string) => {
    updateAccount((prev) => {
      const exists = prev.progress.studiedSlugs.includes(slug);
      const studiedSlugs = exists
        ? prev.progress.studiedSlugs.filter((s) => s !== slug)
        : [...prev.progress.studiedSlugs, slug];

      return {
        ...prev,
        progress: {
          ...prev.progress,
          studiedSlugs,
        },
      };
    });
  };

  const handleToggleHints = () => {
    updateAccount((prev) => ({
      ...prev,
      pathConfig: {
        ...prev.pathConfig,
        showHints: !prev.pathConfig.showHints,
      },
    }));
  };

  const handleUpdatePreferences = (patch: {
    showHints?: boolean;
    autoPlayAudio?: boolean;
  }) => {
    updateAccount((prev) => ({
      ...prev,
      pathConfig: {
        ...prev.pathConfig,
        ...patch,
      },
    }));
  };

  const handleRecordResult = useCallback(
    (
      slug: string,
      isCorrect: boolean,
      mistake?: Omit<MistakeItem, 'wrongCount' | 'lastMissedAt'>
    ) => {
      updateAccount((prev) => {
        const existing = prev.progress.drilledSlugs[slug] || {
          attempts: 0,
          correct: 0,
          lastDrilledAt: new Date().toISOString(),
        };
        const updatedDrilled = {
          ...prev.progress.drilledSlugs,
          [slug]: {
            attempts: existing.attempts + 1,
            correct: existing.correct + (isCorrect ? 1 : 0),
            lastDrilledAt: new Date().toISOString(),
          },
        };

        const updatedMistakes =
          !isCorrect && mistake
            ? upsertMistake(prev.mistakes, mistake)
            : prev.mistakes;

        return {
          ...prev,
          progress: {
            ...prev.progress,
            drilledSlugs: updatedDrilled,
          },
          mistakes: updatedMistakes,
        };
      });
    },
    [updateAccount]
  );

  const handleRemoveMistake = (id: string) => {
    updateAccount((prev) => ({
      ...prev,
      mistakes: prev.mistakes.filter((m) => m.id !== id),
    }));
  };

  const handleClearAllMistakes = () => {
    updateAccount((prev) => ({
      ...prev,
      mistakes: [],
    }));
  };

  const handleResetAll = () => {
    const fresh = storageAdapter.resetState();
    setAccount(fresh);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <TopNav
        currentPath={pathname}
        mistakeCount={account.mistakes.length}
        account={account}
        onOpenSignIn={handleOpenManualSignIn}
      />

      <div className="flex-1">
        {route.name === 'home' && (
          <HomePage account={account} onOpenSignIn={handleOpenManualSignIn} />
        )}
        {route.name === 'onboarding' && (
          <OnboardingPage
            initialConfig={account.pathConfig}
            onComplete={handleCompleteOnboarding}
          />
        )}
        {route.name === 'path' && <PathPage account={account} />}
        {route.name === 'study' && route.slug && (
          <StudyPage
            slug={route.slug}
            account={account}
            onToggleStudied={handleToggleStudied}
            onToggleHints={handleToggleHints}
          />
        )}
        {route.name === 'drill' && route.slug && (
          <DrillPage
            slug={route.slug}
            account={account}
            onRecordResult={handleRecordResult}
            onUpdatePreferences={handleUpdatePreferences}
          />
        )}
        {route.name === 'flashcards' && (
          <FlashcardPage
            slug={route.slug}
            account={account}
            onRecordResult={handleRecordResult}
            onToggleHints={handleToggleHints}
          />
        )}
        {route.name === 'write' && (
          <WriteSentencePage
            slug={route.slug}
            account={account}
            onRecordResult={handleRecordResult}
          />
        )}
        {route.name === 'mistakes' && (
          <MistakesPage
            account={account}
            onRemoveMistake={handleRemoveMistake}
            onClearAllMistakes={handleClearAllMistakes}
          />
        )}
        {route.name === 'account' && (
          <AccountPage
            account={account}
            onOpenSignIn={handleOpenManualSignIn}
            onUpdateProfile={handleUpdateProfile}
            onSignOut={handleSignOut}
            onResetAll={handleResetAll}
          />
        )}
        {route.name === 'not-found' && (
          <main className="mx-auto max-w-2xl px-4 py-16 text-center">
            <h1 className="font-display text-2xl font-bold text-slate-900">
              Halaman tidak ditemukan
            </h1>
            <button
              type="button"
              onClick={() => navigate('/path')}
              className="btn-tactile mt-6 rounded-xl border-2 border-b-4 border-orange-700 bg-orange-500 px-5 py-2.5 text-sm font-bold text-white hover:bg-orange-400 active:border-b-2"
            >
              Buka Learning Path
            </button>
          </main>
        )}
      </div>

      <footer className="border-t border-slate-200 bg-white py-6 text-xs text-slate-500">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 sm:px-6">
          <span className="font-medium text-slate-600">
            KotobaPath · Belajar Bahasa Jepang Zero to JLPT N4
          </span>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => navigate('/path')}
              className="hover:text-slate-900 transition-colors"
            >
              Learning Path
            </button>
            <button
              type="button"
              onClick={() => navigate('/flashcards')}
              className="hover:text-slate-900 transition-colors"
            >
              Flashcard
            </button>
            <button
              type="button"
              onClick={() => navigate('/write')}
              className="hover:text-slate-900 transition-colors"
            >
              Tulis Kalimat
            </button>
            <button
              type="button"
              onClick={() => navigate('/study/hiragana')}
              className="hover:text-slate-900 transition-colors"
            >
              Hiragana
            </button>
            <button
              type="button"
              onClick={() => navigate('/study/katakana')}
              className="hover:text-slate-900 transition-colors"
            >
              Katakana
            </button>
            <button
              type="button"
              onClick={() => navigate('/account')}
              className="hover:text-slate-900 transition-colors"
            >
              Profil &amp; Progres
            </button>
          </div>
        </div>
      </footer>

      <SignInModal
        open={signInOpen}
        isWelcomePrompt={isWelcomePrompt}
        onClose={handleCloseSignInModal}
        onCreateProfile={handleCreateProfile}
        onSelectSavedProfile={handleSelectSavedProfile}
        onContinueAsGuest={handleContinueAsGuest}
        account={account}
      />
      <Analytics />
    </div>
  );
}
