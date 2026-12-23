import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ExternalLink, Menu, Moon, Sun, X } from 'lucide-react';
import { RELEASE_META } from '../data/infraguard';
import { BrandLogo } from './BrandLogo';
import { useTheme } from '../context/useTheme';
import { preload } from '../routes';

const LINKS = [
  { label: 'Docs', to: '/docs' },
  { label: 'Install', to: '/downloads' },
  { label: 'Security', to: '/security' },
  { label: 'Changelog', to: '/changelog' },
] as const;

export function Navbar() {
  const { pathname } = useLocation();
  // Holding the path, not a flag, closes the menu on navigation.
  const [openPath, setOpenPath] = useState<string | null>(null);
  const open = openPath === pathname;
  const { theme, toggleTheme } = useTheme();

  const link = (item: (typeof LINKS)[number], size: string) => (
    <Link
      key={item.to}
      to={item.to}
      onPointerEnter={() => preload(item.to)}
      onFocus={() => preload(item.to)}
      aria-current={pathname === item.to ? 'page' : undefined}
      className={`whitespace-nowrap px-3 py-2 ${size} ${
        pathname === item.to ? 'bg-accent/12 font-semibold text-primary' : 'font-medium text-secondary hover:text-primary'
      }`}
    >
      {item.label}
    </Link>
  );

  return (
    <header
      className="nav-backdrop sticky top-0 z-50 border-b border-rule backdrop-blur-xl"
      onKeyDown={(e) => e.key === 'Escape' && setOpenPath(null)}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-3">
          <BrandLogo className="h-9 w-9" />
          <span className="font-display text-lg font-bold text-primary">InfraGuard</span>
        </Link>

        <nav aria-label="Primary navigation" className="hidden items-center gap-1 md:flex">
          {LINKS.map((item) => link(item, 'text-sm'))}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            className="keycap-secondary inline-flex h-9 w-9 items-center justify-center text-primary"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" aria-hidden="true" /> : <Moon className="h-4 w-4" aria-hidden="true" />}
          </button>
          <a
            href={RELEASE_META.repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="keycap-primary hidden items-center gap-1.5 px-4 py-2 text-sm font-semibold sm:inline-flex"
          >
            GitHub
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </a>
          <button
            type="button"
            onClick={() => setOpenPath(open ? null : pathname)}
            aria-expanded={open}
            aria-label="Toggle navigation menu"
            className="keycap-secondary inline-flex h-9 w-9 items-center justify-center text-primary md:hidden"
          >
            {open ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {open && (
        <nav aria-label="Mobile navigation" className="flex flex-col gap-1 border-t border-rule bg-paper px-4 py-3 md:hidden">
          {LINKS.map((item) => link(item, 'text-base'))}
          <a href={RELEASE_META.repoUrl} target="_blank" rel="noopener noreferrer" className="px-3 py-2 text-base font-medium text-secondary">
            GitHub
          </a>
        </nav>
      )}
    </header>
  );
}
