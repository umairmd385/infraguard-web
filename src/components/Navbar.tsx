import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Download,
  Terminal,
  Menu,
  X,
  ExternalLink,
  Sun,
  Moon,
  ChevronDown,
} from 'lucide-react';
import { PRODUCT_STATUS, RELEASE_META } from '../data/infraguard';
import { BrandLogo } from './BrandLogo';
import { useTheme } from '../context/useTheme';
import { usePortalMode } from '../context/usePortalMode';

const PRODUCT_MENU = [
  { label: 'Overview', desc: 'Framework introduction & benefits', to: '/' },
  { label: 'Features', desc: 'Implemented today vs. planned gates', to: '/features' },
  { label: 'Use Cases', desc: 'DevOps, Cloud, K8s & security teams', to: '/use-cases' },
  { label: 'Integrations', desc: 'Candidate tools & native modules', to: '/integrations' },
  { label: 'Playground', desc: 'Safe YAML builder & CLI simulator', to: '/playground' },
  { label: 'Security', desc: 'Authorization model & limitations', to: '/security' },
  { label: 'Changelog', desc: 'Verified milestone progression', to: '/changelog' },
] as const;

const TOP_LINKS = [
  { label: 'Architecture', to: '/architecture' },
  { label: 'Documentation', to: '/docs' },
  { label: 'Roadmap', to: '/roadmap' },
] as const;

export function Navbar() {
  const { pathname } = useLocation();
  const [mobileOpenPath, setMobileOpenPath] = useState<string | null>(null);
  const [productOpenPath, setProductOpenPath] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const { theme, toggleTheme } = useTheme();
  const { portalMode, isM10Preview, setPortalMode } = usePortalMode();

  const productOpen = productOpenPath === pathname;
  const mobileOpen = mobileOpenPath === pathname;
  const isProductActive = PRODUCT_MENU.some((item) => item.to === pathname) || pathname === '/simulator';
  const isDownloads = pathname === '/downloads' || pathname === '/setup';

  useEffect(() => {
    const onPointerDown = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setProductOpenPath(null);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setProductOpenPath(null);
        setMobileOpenPath(null);
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  return (
    <header className="nav-backdrop sticky top-0 z-50 border-b border-rule backdrop-blur-xl transition-colors">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link to="/" className="group flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center transition-transform motion-reduce:transition-none group-hover:scale-105">
            <BrandLogo className="h-9 w-9" />
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <span className="font-display text-lg font-bold tracking-tight text-primary">
                InfraGuard
              </span>
              <span
                className={`tabular-nums rounded border px-1.5 py-0.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                  isM10Preview
                    ? 'border-cloud/45 bg-cloud/15 text-accent-cyan'
                    : 'border-accent/35 bg-accent/10 text-accent-emerald'
                }`}
              >
                {isM10Preview ? 'M10 Preview' : PRODUCT_STATUS.currentMilestone}
              </span>
            </div>
            <span className="hidden text-xs text-secondary sm:block">
              Security assessment framework
            </span>
          </div>
        </Link>

        {/* Compact Primary Navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-0.5 rounded-md border border-rule bg-paper-2 p-1 lg:flex"
        >
          {/* Product Dropdown */}
          <div ref={dropdownRef} className="relative">
            <button
              type="button"
              onClick={() => setProductOpenPath((prev) => (prev === pathname ? null : pathname))}
              aria-expanded={productOpen}
              aria-haspopup="true"
              className={`inline-flex items-center gap-1 whitespace-nowrap rounded px-3 py-1.5 text-xs transition-colors ${
                isProductActive
                  ? 'bg-accent/12 font-semibold text-accent-emerald'
                  : 'font-medium text-secondary hover:text-primary'
              }`}
            >
              <span>Product</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform motion-reduce:transition-none ${productOpen ? 'rotate-180' : ''}`}
              />
            </button>

            <AnimatePresence>
              {productOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 4 }}
                  transition={{ duration: 0.15 }}
                  className="cut-panel absolute left-0 top-full mt-2 w-72 overflow-hidden p-1.5"
                >
                  {PRODUCT_MENU.map((item) => {
                    const active = pathname === item.to;
                    return (
                      <Link
                        key={item.to}
                        to={item.to}
                        onClick={() => setProductOpenPath(null)}
                        className={`block rounded px-3 py-2 transition-colors ${
                          active
                            ? 'bg-accent/12 text-accent-emerald'
                            : 'hover:bg-paper-3'
                        }`}
                      >
                        <div className="text-xs font-semibold text-primary">{item.label}</div>
                        <div className="mt-0.5 text-xs text-secondary">{item.desc}</div>
                      </Link>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {TOP_LINKS.map((item) => {
            const active = pathname === item.to || (item.to === '/roadmap' && pathname === '/verification');
            return (
              <Link
                key={item.to}
                to={item.to}
                aria-current={active ? 'page' : undefined}
                className={`whitespace-nowrap rounded px-3 py-1.5 text-xs transition-colors ${
                  active
                    ? 'bg-accent/12 font-semibold text-accent-emerald'
                    : 'font-medium text-secondary hover:text-primary'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Action Cluster */}
        <div className="hidden items-center gap-2 md:flex">
          <div
            role="group"
            aria-label="Portal roadmap view mode"
            className="surface-alt relative inline-flex items-center rounded-md p-0.5 text-xs"
          >
            <button
              type="button"
              aria-pressed={!isM10Preview}
              onClick={() => setPortalMode('current')}
              className={`tabular-nums relative z-10 whitespace-nowrap rounded px-2.5 py-1.5 font-semibold transition-colors ${
                !isM10Preview ? 'text-accent-ink' : 'text-secondary hover:text-primary'
              }`}
            >
              {!isM10Preview && (
                <motion.span
                  layoutId="portal-mode-pill"
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute inset-0 -z-10 rounded bg-accent"
                />
              )}
              <span>M1-E-R1</span>
            </button>
            <button
              type="button"
              aria-pressed={isM10Preview}
              onClick={() => setPortalMode('m10')}
              className={`relative z-10 whitespace-nowrap rounded px-2.5 py-1.5 font-semibold transition-colors ${
                isM10Preview ? 'text-accent-ink' : 'text-secondary hover:text-primary'
              }`}
            >
              {isM10Preview && (
                <motion.span
                  layoutId="portal-mode-pill"
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute inset-0 -z-10 rounded bg-cloud"
                />
              )}
              <span>M10 Preview</span>
            </button>
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            title={theme === 'dark' ? 'Switch to Light theme' : 'Switch to Midnight Slate Dark theme'}
            className="keycap-secondary inline-flex h-9 w-9 items-center justify-center text-secondary hover:text-primary"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4 text-warn" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4 text-primary" aria-hidden="true" />
            )}
          </button>

          <a
            href={RELEASE_META.repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="keycap-secondary inline-flex items-center gap-1.5 whitespace-nowrap px-3 py-2 text-xs font-medium text-secondary hover:text-primary"
          >
            <Terminal className="h-3.5 w-3.5 text-accent-cyan" aria-hidden="true" />
            <span>GitHub</span>
            <ExternalLink className="h-3 w-3 opacity-60" aria-hidden="true" />
          </a>

          <Link
            to="/downloads"
            aria-current={isDownloads ? 'page' : undefined}
            className={`keycap-primary inline-flex items-center gap-2 whitespace-nowrap px-4 py-2 text-xs font-semibold ${
              isDownloads ? 'ring-2 ring-focus/45' : ''
            }`}
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Downloads</span>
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
              <Sun className="h-4 w-4 text-warn" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4 text-primary" aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpenPath((prev) => (prev === pathname ? null : pathname))}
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
            <nav
              aria-label="Mobile navigation"
              className="max-h-[75vh] space-y-1 overflow-y-auto px-4 py-4"
            >
              <div className="mb-3 rounded-xl border border-rule p-2.5">
                <div className="px-1 pb-1.5 text-xs font-medium text-muted">
                  Portal view mode
                </div>
                <div className="grid grid-cols-2 gap-1.5 text-xs">
                  <button
                    type="button"
                    aria-pressed={portalMode === 'current'}
                    onClick={() => setPortalMode('current')}
                    className={`whitespace-nowrap rounded-lg px-2.5 py-1.5 font-mono font-semibold transition-colors ${
                      portalMode === 'current'
                        ? 'bg-accent text-accent-ink'
                        : 'surface-alt text-secondary'
                    }`}
                  >
                    Current (M1-E-R1)
                  </button>
                  <button
                    type="button"
                    aria-pressed={portalMode === 'm10'}
                    onClick={() => setPortalMode('m10')}
                    className={`whitespace-nowrap rounded-lg px-2.5 py-1.5 font-semibold transition-colors ${
                      portalMode === 'm10'
                        ? 'bg-cloud text-accent-ink'
                        : 'surface-alt text-secondary'
                    }`}
                  >
                    M10 Preview
                  </button>
                </div>
              </div>

              <div className="px-3 pb-1 text-xs font-medium text-muted">
                Product &amp; Capabilities
              </div>
              {PRODUCT_MENU.map((item) => {
                const active = pathname === item.to;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={`block rounded-lg px-3 py-2 text-sm font-medium ${
                      active
                        ? 'bg-accent/12 font-semibold text-accent-emerald'
                        : 'text-secondary hover:text-primary'
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}

              <div className="my-2 border-t border-rule pt-2">
                <div className="px-3 pb-1 text-xs font-medium text-muted">
                  Technical portal
                </div>
                {[...TOP_LINKS, { label: 'Downloads', to: '/downloads' }].map((item) => {
                  const active = pathname === item.to;
                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      className={`block rounded-lg px-3 py-2 text-sm font-medium ${
                        active
                          ? 'bg-accent/12 font-semibold text-accent-emerald'
                          : 'text-secondary hover:text-primary'
                      }`}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </div>

              <a
                href={RELEASE_META.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium text-secondary hover:text-primary"
              >
                <span>GitHub Repository</span>
                <ExternalLink className="h-4 w-4" />
              </a>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Transparent M10 Roadmap Preview Banner */}
      <AnimatePresence>
        {isM10Preview && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden border-t border-rule bg-cloud/10"
          >
            <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2 text-xs sm:px-6 lg:px-8">
              <span className="text-primary">
                <strong className="font-mono text-accent-cyan">M10 Roadmap Preview Mode:</strong>{' '}
                Visualizing full <code className="text-primary">M0-M10</code> architecture (netguard,
                sandboxes, AWS/K8s/Docker modules and signed SBOM). Live core repo stays at{' '}
                <code className="text-accent-emerald">{PRODUCT_STATUS.currentMilestone}</code>.
              </span>
              <button
                type="button"
                onClick={() => setPortalMode('current')}
                className="shrink-0 whitespace-nowrap font-mono text-xs font-semibold text-accent-emerald hover:underline"
              >
                Exit preview
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
