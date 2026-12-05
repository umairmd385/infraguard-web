import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Download, Terminal, Menu, X, ExternalLink, Sun, Moon } from 'lucide-react';
import { RELEASE_META } from '../data/infraguard';
import { BrandLogo } from './BrandLogo';
import { useTheme } from '../context/useTheme';

const NAV_ITEMS = [
  { label: 'Overview', to: '/' },
  { label: 'Architecture', to: '/architecture' },
  { label: 'Simulator', to: '/simulator' },
  { label: 'Verification', to: '/verification' },
  { label: 'Setup', to: '/setup' },
] as const;

export function Navbar() {
  const { pathname } = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();

  const isSetup = pathname === '/setup';

  return (
    <header
      className="sticky top-0 z-50 border-b backdrop-blur-xl transition-colors duration-200"
      style={{
        backgroundColor:
          theme === 'dark' ? 'rgba(9, 9, 11, 0.86)' : 'rgba(250, 250, 249, 0.88)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="group flex items-center gap-3"
        >
          <div className="flex h-9 w-9 items-center justify-center transition-transform duration-300 group-hover:scale-105">
            <BrandLogo className="h-9 w-9 drop-shadow-[0_0_12px_rgba(245,158,11,0.22)]" />
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <span className="font-display text-lg font-bold tracking-tight text-primary">
                InfraGuard
              </span>
              <span className="rounded-md border border-amber-500/35 bg-amber-500/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-accent-amber">
                M1-A
              </span>
            </div>
            <span className="hidden text-[11px] text-secondary sm:block">
              Fail-Closed Security Auditor
            </span>
          </div>
        </Link>

        {/* Multi-Page Navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-1 rounded-full p-1 lg:flex"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                aria-current={active ? 'page' : undefined}
                className={`relative rounded-full px-3.5 py-1.5 text-xs transition-colors ${
                  active
                    ? 'font-semibold text-accent-amber'
                    : 'font-medium text-secondary hover:text-primary'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="active-nav-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-full border border-amber-500/35 bg-amber-500/12"
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Right Action Cluster */}
        <div className="hidden items-center gap-2 md:flex">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            title={theme === 'dark' ? 'Switch to Archival Light theme' : 'Switch to Carbon Dark theme'}
            className="surface-alt inline-flex h-9 w-9 items-center justify-center rounded-xl text-secondary transition-colors hover:border-amber-500/45 hover:text-primary"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4 text-amber-400" />
            ) : (
              <Moon className="h-4 w-4 text-zinc-700" />
            )}
          </button>

          <a
            href={RELEASE_META.repoUrl}
            target="_blank"
            rel="noreferrer"
            className="surface-alt inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium text-secondary transition-colors hover:border-amber-500/45 hover:text-primary"
          >
            <Terminal className="h-3.5 w-3.5 text-accent-amber" />
            <span>GitHub</span>
            <ExternalLink className="h-3 w-3 opacity-60" />
          </a>

          <Link
            to="/setup"
            aria-current={isSetup ? 'page' : undefined}
            className={`btn-primary inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-all duration-200 ${
              isSetup ? 'ring-2 ring-amber-400/50' : ''
            }`}
          >
            <Download className="h-3.5 w-3.5" />
            <span>Get Binary</span>
          </Link>
        </div>

        {/* Mobile menu trigger */}
        <div className="flex items-center gap-2 md:hidden">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            className="surface-alt inline-flex h-9 w-9 items-center justify-center rounded-lg text-secondary"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4 text-amber-400" />
            ) : (
              <Moon className="h-4 w-4 text-zinc-700" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-expanded={mobileOpen}
            aria-label="Toggle navigation menu"
            className="surface-alt inline-flex items-center justify-center rounded-lg p-2 text-secondary hover:text-primary"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Nav Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden border-t md:hidden"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <div className="space-y-1 px-4 py-4">
              {NAV_ITEMS.map((item) => {
                const active = pathname === item.to;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    aria-current={active ? 'page' : undefined}
                    className={`block rounded-lg px-3 py-2.5 text-sm font-medium ${
                      active
                        ? 'border border-amber-500/30 bg-amber-500/10 font-semibold text-accent-amber'
                        : 'text-secondary hover:text-primary'
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
              <a
                href={RELEASE_META.repoUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-2 flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium text-secondary hover:text-primary"
              >
                <span>GitHub Repository</span>
                <ExternalLink className="h-4 w-4" />
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
