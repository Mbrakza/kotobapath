import { useState } from 'react';
import { Menu, User, X } from 'lucide-react';
import { navigate } from '../../lib/router';
import { GuestAccountState } from '../../types/curriculum';

interface TopNavProps {
  currentPath: string;
  mistakeCount: number;
  account: GuestAccountState;
  onOpenSignIn: () => void;
}

export function TopNav({ currentPath, mistakeCount, account, onOpenSignIn }: TopNavProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const isAuthenticated = account.mode === 'authenticated' && Boolean(account.uid);
  const shortName = account.displayName.split(' ')[0] || 'Akun';

  const navItems = [
    { label: 'Alur Belajar', href: '/path' },
    { label: 'Hiragana', href: '/study/hiragana' },
    { label: 'Katakana', href: '/study/katakana' },
    {
      label: mistakeCount > 0 ? `Latihan Salah (${mistakeCount})` : 'Latihan Salah',
      href: '/mistakes',
    },
    { label: 'Akun', href: '/account' },
  ];

  const isActive = (href: string) => {
    if (href === '/path' && currentPath === '/path') return true;
    return currentPath.startsWith(href) && href !== '/';
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            navigate('/');
            setMobileOpen(false);
          }}
          className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#6B1AF6] rounded"
        >
          KotobaPath
        </a>

        <nav aria-label="Navigasi utama" className="hidden md:flex items-center gap-6 text-sm font-semibold">
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={(e) => {
                e.preventDefault();
                navigate(item.href);
              }}
              className={`whitespace-nowrap shrink-0 transition-colors ${
                isActive(item.href)
                  ? 'text-slate-900 underline decoration-orange-500 decoration-2 underline-offset-8'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          {isAuthenticated ? (
            <button
              type="button"
              onClick={() => navigate('/account')}
              className="btn-tactile hidden sm:inline-flex items-center gap-2 rounded-xl border-2 border-b-4 border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-800 hover:bg-slate-50 active:border-b-2 whitespace-nowrap shrink-0"
            >
              {account.photoURL ? (
                <img
                  src={account.photoURL}
                  alt={account.displayName}
                  referrerPolicy="no-referrer"
                  className="h-5 w-5 rounded-full object-cover"
                />
              ) : (
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-orange-500 text-[10px] font-bold text-white">
                  <User className="h-3 w-3" />
                </span>
              )}
              <span>{shortName}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenSignIn}
              className="btn-tactile hidden sm:inline-flex items-center justify-center rounded-xl border-2 border-b-4 border-[#5212C2] bg-[#6B1AF6] px-4 py-1.5 text-xs font-bold text-white hover:bg-[#7A2FF8] active:border-b-2 whitespace-nowrap shrink-0"
            >
              Masuk / Daftar
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Tutup menu' : 'Buka menu'}
            aria-expanded={mobileOpen}
            className="inline-flex md:hidden items-center justify-center rounded-xl border-2 border-slate-200 bg-white p-2 text-slate-700 hover:bg-slate-50"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-3 md:hidden">
          <nav className="flex flex-col gap-1">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault();
                  navigate(item.href);
                  setMobileOpen(false);
                }}
                className={`rounded-xl px-3.5 py-2.5 text-sm font-semibold whitespace-nowrap ${
                  isActive(item.href)
                    ? 'bg-slate-100 text-slate-900'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                {item.label}
              </a>
            ))}
            {isAuthenticated ? (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  navigate('/account');
                }}
                className="btn-tactile mt-2 w-full rounded-xl border-2 border-b-4 border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-800 hover:bg-slate-50 active:border-b-2 whitespace-nowrap"
              >
                Akun ({shortName})
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenSignIn();
                }}
                className="btn-tactile mt-2 w-full rounded-xl border-2 border-b-4 border-[#5212C2] bg-[#6B1AF6] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#7A2FF8] active:border-b-2 whitespace-nowrap"
              >
                Masuk / Daftar dengan Google
              </button>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
