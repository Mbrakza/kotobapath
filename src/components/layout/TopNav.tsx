import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { navigate } from '../../lib/router';

interface TopNavProps {
  currentPath: string;
  mistakeCount: number;
  onOpenSignIn: () => void;
}

export function TopNav({ currentPath, mistakeCount, onOpenSignIn }: TopNavProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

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
    <header className="sticky top-0 z-40 border-b-2 border-purple-100 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-3 sm:px-6">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            navigate('/');
            setMobileOpen(false);
          }}
          className="font-display text-xl font-bold tracking-tight text-purple-700 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-purple-600 rounded"
        >
          KotobaPath
        </a>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav aria-label="Navigasi utama" className="hidden md:flex items-center gap-6 text-sm font-semibold">
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={(e) => {
                e.preventDefault();
                navigate(item.href);
              }}
              className={`whitespace-nowrap shrink-0 transition-colors hover:text-purple-700 hover:underline underline-offset-4 ${
                isActive(item.href)
                  ? 'text-orange-600 underline decoration-orange-500 decoration-2 underline-offset-4'
                  : 'text-slate-600'
              }`}
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: 1 primary action + mobile menu toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenSignIn}
            className="btn-tactile hidden sm:inline-flex items-center justify-center rounded-xl border-2 border-b-4 border-orange-700 bg-orange-500 px-4 py-1.5 text-xs font-bold text-white hover:bg-orange-400 active:border-b-2 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-orange-500"
          >
            Sign In / Sync
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Tutup menu' : 'Buka menu'}
            aria-expanded={mobileOpen}
            className="inline-flex md:hidden items-center justify-center rounded-xl border-2 border-b-4 border-purple-200 bg-white p-2 text-purple-700 hover:bg-purple-50 active:border-b-2"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t-2 border-purple-100 bg-white px-4 py-3 md:hidden">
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
                    ? 'bg-orange-50 text-orange-700'
                    : 'text-slate-700 hover:bg-purple-50 hover:text-purple-700'
                }`}
              >
                {item.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenSignIn();
              }}
              className="btn-tactile mt-2 w-full rounded-xl border-2 border-b-4 border-orange-700 bg-orange-500 px-4 py-2.5 text-sm font-bold text-white active:border-b-2 whitespace-nowrap"
            >
              Sign In / Sync
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
