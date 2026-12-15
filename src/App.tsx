import { useCallback, useEffect, useRef, useState } from 'react';
import { GuestAccountState, MistakeItem, UserPathConfig } from './types/curriculum';
import {
  createDefaultState,
  storageAdapter,
  upsertMistake,
} from './lib/storage/guestStorage';
import { navigate, parseRoute, usePathname } from './lib/router';
import {
  auth,
  onAuthStateChanged,
  signOutFirebase,
  testFirestoreConnection,
} from './lib/firebase/client';
import {
  clearMistakesInCloud,
  deleteMistakeFromCloud,
  loadAndMergeCloudAccount,
  resetUserProgressInCloud,
  syncDrilledSlugsToCloud,
  syncPathConfigToCloud,
  syncStudiedSlugsToCloud,
  upsertMistakeToCloud,
} from './lib/firebase/userSync';
import { TopNav } from './components/layout/TopNav';
import { SignInModal } from './components/auth/SignInModal';
import { HomePage } from './components/pages/HomePage';
import { OnboardingPage } from './components/pages/OnboardingPage';
import { PathPage } from './components/pages/PathPage';
import { StudyPage } from './components/pages/StudyPage';
import { DrillPage } from './components/pages/DrillPage';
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
  const [authReady, setAuthReady] = useState(false);
  const [signInOpen, setSignInOpen] = useState(false);
  const [isWelcomePrompt, setIsWelcomePrompt] = useState(false);
  const accountRef = useRef<GuestAccountState>(account);
  accountRef.current = account;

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

  // Boot Firestore connection check & Auth readiness gate
  useEffect(() => {
    void testFirestoreConnection();

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        // Already logged in -> never show welcome popup
        setIsWelcomePrompt(false);
        setSignInOpen(false);
        try {
          const merged = await loadAndMergeCloudAccount(
            firebaseUser,
            accountRef.current
          );
          setAccount(merged);
          storageAdapter.saveState(merged);
        } catch (err) {
          console.error('Failed to sync cloud account on auth change:', err);
        } finally {
          setAuthReady(true);
        }
      } else {
        setAuthReady(true);
        if (!hasDismissedWelcomePrompt()) {
          setIsWelcomePrompt(true);
          setSignInOpen(true);
        }
      }
    });

    return () => unsubscribe();
  }, []);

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

  const handleSignOut = async () => {
    try {
      await signOutFirebase();
      const guestFresh = createDefaultState();
      storageAdapter.saveState(guestFresh);
      setAccount(guestFresh);
      markWelcomePromptDismissed();
    } catch (err) {
      console.error('Failed to sign out:', err);
    }
  };

  const handleCompleteOnboarding = (config: UserPathConfig) => {
    updateAccount((prev) => {
      const next = { ...prev, pathConfig: config };
      if (prev.mode === 'authenticated' && prev.uid) {
        void syncPathConfigToCloud(prev.uid, config);
      }
      return next;
    });
  };

  const handleToggleStudied = (slug: string) => {
    updateAccount((prev) => {
      const exists = prev.progress.studiedSlugs.includes(slug);
      const studiedSlugs = exists
        ? prev.progress.studiedSlugs.filter((s) => s !== slug)
        : [...prev.progress.studiedSlugs, slug];

      if (prev.mode === 'authenticated' && prev.uid) {
        void syncStudiedSlugsToCloud(prev.uid, studiedSlugs);
      }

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
    updateAccount((prev) => {
      const nextConfig = {
        ...prev.pathConfig,
        showHints: !prev.pathConfig.showHints,
      };
      if (prev.mode === 'authenticated' && prev.uid) {
        void syncPathConfigToCloud(prev.uid, nextConfig);
      }
      return {
        ...prev,
        pathConfig: nextConfig,
      };
    });
  };

  const handleUpdatePreferences = (patch: {
    showHints?: boolean;
    autoPlayAudio?: boolean;
  }) => {
    updateAccount((prev) => {
      const nextConfig = {
        ...prev.pathConfig,
        ...patch,
      };
      if (prev.mode === 'authenticated' && prev.uid) {
        void syncPathConfigToCloud(prev.uid, nextConfig);
      }
      return {
        ...prev,
        pathConfig: nextConfig,
      };
    });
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

        if (prev.mode === 'authenticated' && prev.uid) {
          void syncDrilledSlugsToCloud(prev.uid, updatedDrilled);
          if (!isCorrect && mistake) {
            const savedMistake = updatedMistakes.find((m) => m.id === mistake.id);
            if (savedMistake) {
              void upsertMistakeToCloud(prev.uid, savedMistake);
            }
          }
        }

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
    updateAccount((prev) => {
      if (prev.mode === 'authenticated' && prev.uid) {
        void deleteMistakeFromCloud(prev.uid, id);
      }
      return {
        ...prev,
        mistakes: prev.mistakes.filter((m) => m.id !== id),
      };
    });
  };

  const handleClearAllMistakes = () => {
    updateAccount((prev) => {
      if (prev.mode === 'authenticated' && prev.uid) {
        void clearMistakesInCloud(
          prev.uid,
          prev.mistakes.map((m) => m.id)
        );
      }
      return {
        ...prev,
        mistakes: [],
      };
    });
  };

  const handleResetAll = () => {
    const prev = accountRef.current;
    const fresh = storageAdapter.resetState();
    if (prev.mode === 'authenticated' && prev.uid) {
      const preservedAuthState: GuestAccountState = {
        ...fresh,
        sessionId: prev.sessionId,
        uid: prev.uid,
        mode: 'authenticated',
        displayName: prev.displayName,
        email: prev.email,
        photoURL: prev.photoURL,
      };
      storageAdapter.saveState(preservedAuthState);
      setAccount(preservedAuthState);
      void resetUserProgressInCloud(
        prev.uid,
        preservedAuthState,
        prev.mistakes.map((m) => m.id)
      );
      return;
    }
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
            onSignOut={() => void handleSignOut()}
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
              Akun &amp; Sync
            </button>
          </div>
        </div>
      </footer>

      {authReady && (
        <SignInModal
          open={signInOpen}
          isWelcomePrompt={isWelcomePrompt}
          onClose={handleCloseSignInModal}
          onContinueAsGuest={handleContinueAsGuest}
          account={account}
        />
      )}
    </div>
  );
}
