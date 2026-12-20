import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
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

const PRODUCT_MENU = [
  { label: 'Overview', desc: 'Framework overview & attack-path proof', to: '/' },
  { label: 'Features', desc: '12 CLI commands & snapshot checks', to: '/features' },
  { label: 'Use Cases', desc: 'DevOps, Cloud, K8s & security workflows', to: '/use-cases' },
  { label: 'Integrations', desc: 'Sandboxed adapters & snapshot modules', to: '/integrations' },
  { label: 'Playground', desc: 'Interactive YAML builder & simulator', to: '/playground' },
  { label: 'Security', desc: 'Authorization model & open pre-v1.0 gates', to: '/security' },
  { label: 'Changelog', desc: 'M0 through M10 + R1 to R3 history', to: '/changelog' },
] as const;

const TOP_LINKS = [
  { label: 'Architecture', to: '/architecture' },
  { label: 'Documentation', to: '/docs' },
  { label: 'Roadmap', to: '/roadmap' },
] as const;

export function Navbar() {
  const shouldReduceMotion = useReducedMotion();
  const { pathname } = useLocation();
  const [mobileOpenPath, setMobileOpenPath] = useState<string | null>(null);
  const [productOpenPath, setProductOpenPath] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const { theme, toggleTheme } = useTheme();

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
              <span className="tabular-nums rounded border border-accent/35 bg-accent/10 px-1.5 py-0.5 text-xs font-semibold whitespace-nowrap text-accent-emerald">
                {PRODUCT_STATUS.currentMilestone}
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
              className={`inline-flex items-center gap-1 whitespace-nowrap rounded px-3 py-1.5 text-xs transition-colors active:scale-[0.97] ${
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
                  initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.97, y: 4 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={shouldReduceMotion ? undefined : { opacity: 0, scale: 0.97, y: 4 }}
                  transition={
                    shouldReduceMotion ? { duration: 0 } : { duration: 0.15, ease: [0.16, 1, 0.3, 1] }
                  }
                  style={{ transformOrigin: 'top left' }}
                  className="cut-panel absolute left-0 top-full mt-2 w-72 overflow-hidden p-1.5"
                >
                  {PRODUCT_MENU.map((item) => {
                    const active = pathname === item.to;
                    return (
                      <Link
                        key={item.to}
                        to={item.to}
                        aria-current={active ? 'page' : undefined}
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
        <div className="hidden items-center gap-2 lg:flex">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            title={theme === 'dark' ? 'Switch to Light theme' : 'Switch to Dark theme'}
            className="keycap-secondary inline-flex h-9 w-9 items-center justify-center text-secondary hover:text-primary active:scale-[0.97]"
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
            className="keycap-secondary inline-flex items-center gap-1.5 whitespace-nowrap px-3 py-2 text-xs font-medium text-secondary hover:text-primary active:scale-[0.97]"
          >
            <Terminal className="h-3.5 w-3.5 text-accent-cyan" aria-hidden="true" />
            <span>GitHub</span>
            <ExternalLink className="h-3 w-3 opacity-60" aria-hidden="true" />
          </a>

          <Link
            to="/downloads"
            aria-current={isDownloads ? 'page' : undefined}
            className={`keycap-primary inline-flex items-center gap-2 whitespace-nowrap px-4 py-2 text-xs font-semibold active:scale-[0.97] ${
              isDownloads ? 'ring-2 ring-focus/45' : ''
            }`}
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Downloads</span>
          </Link>
        </div>

        {/* Mobile menu trigger */}
        <div className="flex items-center gap-2 lg:hidden">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            className="surface-alt inline-flex h-9 w-9 items-center justify-center rounded-lg text-secondary active:scale-[0.97]"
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
            className="surface-alt inline-flex items-center justify-center rounded-lg p-2 text-secondary hover:text-primary active:scale-[0.97]"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Nav Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0, y: -6 }}
            transition={
              shouldReduceMotion ? { duration: 0 } : { duration: 0.18, ease: [0.16, 1, 0.3, 1] }
            }
            className="border-t lg:hidden"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <nav
              aria-label="Mobile navigation"
              className="max-h-[75vh] space-y-1 overflow-y-auto px-4 py-4"
            >
              <div className="px-3 pb-1 text-xs font-medium text-muted">
                Product &amp; Capabilities
              </div>
              {PRODUCT_MENU.map((item) => {
                const active = pathname === item.to;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    aria-current={active ? 'page' : undefined}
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
                      aria-current={active ? 'page' : undefined}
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
    </header>
  );
}
