import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Download, Terminal, Menu, X, ExternalLink, Sun, Moon } from 'lucide-react';
import { RELEASE_META } from '../data/infraguard';
import { BrandLogo } from './BrandLogo';
import { useTheme } from '../context/useTheme';

export function Navbar() {
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();

  const isSetup = location.pathname === '/setup';

  const navItems = [
    { label: 'Overview', to: '/' },
    { label: 'Architecture', to: '/#architecture' },
    { label: 'Simulator', to: '/#simulator' },
    { label: 'Verification', to: '/#verification' },
  ];

  const handleNavClick = (to: string) => {
    setMobileOpen(false);
    if (to.startsWith('/#') && location.pathname === '/') {
      const id = to.slice(2);
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header
      className="sticky top-0 z-50 border-b backdrop-blur-xl transition-colors duration-200"
      style={{
        backgroundColor: theme === 'dark' ? 'rgba(4, 7, 14, 0.8)' : 'rgba(248, 250, 252, 0.85)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link to="/" className="group flex items-center gap-3">
          <div className="relative flex h-9 w-9 items-center justify-center transition-transform duration-300 group-hover:scale-105">
            <BrandLogo className="h-9 w-9 drop-shadow-[0_0_12px_rgba(16,185,129,0.28)]" />
            <span className="absolute -right-0.5 -top-0.5 flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
            </span>
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <span className="font-display text-lg font-bold tracking-tight text-primary">
                InfraGuard
              </span>
              <span className="rounded-md border border-emerald-500/35 bg-emerald-500/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-emerald-500">
                M1-A
              </span>
            </div>
            <span className="hidden text-[11px] text-secondary sm:block">
              Fail-Closed Infrastructure Auditor
            </span>
          </div>
        </Link>

        {/* Centered Pill Navigation */}
        <nav
          className="hidden items-center gap-1 rounded-full p-1 lg:flex"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          {navItems.map((item) => {
            const active =
              item.to === '/'
                ? location.pathname === '/' && !location.hash
                : location.hash === item.to.slice(1);
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => handleNavClick(item.to)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-all ${
                  active
                    ? 'bg-emerald-500/15 text-emerald-500 font-semibold'
                    : 'text-secondary hover:text-primary'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Action Cluster */}
        <div className="hidden items-center gap-2 md:flex">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle color theme"
            title={theme === 'dark' ? 'Switch to Light theme' : 'Switch to Obsidian Dark theme'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl transition-colors surface-alt text-secondary hover:text-primary"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4 text-amber-400" />
            ) : (
              <Moon className="h-4 w-4 text-slate-700" />
            )}
          </button>

          <a
            href={RELEASE_META.repoUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium transition-colors surface-alt text-secondary hover:text-primary"
          >
            <Terminal className="h-3.5 w-3.5 text-cyan-500" />
            <span>Source</span>
            <ExternalLink className="h-3 w-3 opacity-60" />
          </a>

          <Link
            to="/setup"
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-all duration-200 ${
              isSetup
                ? 'bg-emerald-500 text-slate-950 shadow-[0_0_24px_rgba(16,185,129,0.4)]'
                : 'bg-emerald-500 text-slate-950 hover:bg-emerald-400 shadow-[0_4px_20px_rgba(16,185,129,0.28)]'
            }`}
          >
            <Download className="h-3.5 w-3.5" />
            <span>Setup &amp; Binaries</span>
          </Link>
        </div>

        {/* Mobile menu trigger */}
        <div className="flex items-center gap-2 md:hidden">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle color theme"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg surface-alt text-secondary"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4 text-amber-400" />
            ) : (
              <Moon className="h-4 w-4 text-slate-700" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="inline-flex items-center justify-center rounded-lg p-2 surface-alt text-secondary hover:text-primary"
            aria-label="Toggle navigation menu"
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
              {navItems.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => handleNavClick(item.to)}
                  className="block rounded-lg px-3 py-2.5 text-sm font-medium text-secondary hover:text-primary"
                >
                  {item.label}
                </Link>
              ))}
              <Link
                to="/setup"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-between rounded-lg bg-emerald-500/15 border border-emerald-500/35 px-3 py-2.5 text-sm font-semibold text-emerald-500"
              >
                <span>Setup &amp; Binaries</span>
                <Download className="h-4 w-4" />
              </Link>
              <a
                href={RELEASE_META.repoUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium text-secondary hover:text-primary"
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
