import { useEffect, useState } from 'react';

export function navigate(to: string) {
  if (window.location.pathname === to) return;
  window.history.pushState({}, '', to);
  window.dispatchEvent(new PopStateEvent('popstate'));
  window.scrollTo({ top: 0, behavior: 'instant' });
}

export function usePathname(): string {
  const [pathname, setPathname] = useState<string>(() => {
    return window.location.pathname || '/';
  });

  useEffect(() => {
    const handlePop = () => {
      setPathname(window.location.pathname || '/');
    };
    window.addEventListener('popstate', handlePop);
    return () => window.removeEventListener('popstate', handlePop);
  }, []);

  return pathname;
}

export interface ParsedRoute {
  name:
    | 'home'
    | 'onboarding'
    | 'path'
    | 'study'
    | 'drill'
    | 'mistakes'
    | 'account'
    | 'not-found';
  slug?: string;
}

export function parseRoute(pathname: string): ParsedRoute {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/') return { name: 'home' };
  if (clean === '/onboarding') return { name: 'onboarding' };
  if (clean === '/path') return { name: 'path' };
  if (clean === '/mistakes') return { name: 'mistakes' };
  if (clean === '/account') return { name: 'account' };

  if (clean.startsWith('/study/')) {
    const slug = clean.slice('/study/'.length);
    if (slug) return { name: 'study', slug };
  }
  if (clean.startsWith('/drill/')) {
    const slug = clean.slice('/drill/'.length);
    if (slug) return { name: 'drill', slug };
  }

  return { name: 'not-found' };
}
