import { Link } from 'react-router-dom';
import { ExternalLink, Download, Lock } from 'lucide-react';
import { RELEASE_META } from '../data/infraguard';
import { BrandLogo } from './BrandLogo';
import { usePortalMode } from '../context/usePortalMode';

export function Footer() {
  const { isM10Preview } = usePortalMode();
  return (
    <footer className="border-t border-rule bg-paper-2 transition-colors">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="min-w-0 md:col-span-4">
            <div className="flex items-center gap-2.5">
              <BrandLogo className="h-8 w-8" />
              <span className="font-display text-lg font-bold text-primary">InfraGuard</span>
              <span className="surface-alt rounded px-2 py-0.5 font-mono text-xs text-accent-emerald">
                {isM10Preview ? 'M10 Preview' : RELEASE_META.currentMilestone}
              </span>
            </div>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-secondary">
              Go infrastructure security tool under Apache-2.0. Current builds verify host
              syscalls, validate strict YAML configs, and compute offline plans using{' '}
              <code className="text-primary">validate</code>,{' '}
              <code className="text-primary">plan</code>, and{' '}
              <code className="text-primary">doctor</code>.
            </p>
            <div className="mt-4 inline-flex items-center gap-2 rounded-xl border border-warn/25 bg-warn/10 px-3 py-1.5 text-xs text-accent-amber">
              <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                A valid configuration is not an authorization, and exit 0 never proves a system is
                secure.
              </span>
            </div>
          </div>

          <div className="md:col-span-2">
            <h3 className="text-sm font-semibold text-primary">Product</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-secondary">
              <li>
                <Link to="/" className="transition-colors hover:text-accent-emerald">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/features" className="transition-colors hover:text-accent-emerald">
                  Features
                </Link>
              </li>
              <li>
                <Link to="/use-cases" className="transition-colors hover:text-accent-emerald">
                  Use Cases
                </Link>
              </li>
              <li>
                <Link to="/integrations" className="transition-colors hover:text-accent-emerald">
                  Integrations
                </Link>
              </li>
              <li>
                <Link to="/playground" className="transition-colors hover:text-accent-emerald">
                  Playground
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-sm font-semibold text-primary">
              Architecture &amp; Docs
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-secondary">
              <li>
                <Link to="/architecture" className="transition-colors hover:text-accent-emerald">
                  Architecture Explorer
                </Link>
              </li>
              <li>
                <Link to="/docs" className="transition-colors hover:text-accent-emerald">
                  Documentation
                </Link>
              </li>
              <li>
                <Link to="/security" className="transition-colors hover:text-accent-emerald">
                  Security &amp; Threat Model
                </Link>
              </li>
              <li>
                <Link to="/roadmap" className="transition-colors hover:text-accent-emerald">
                  Roadmap &amp; Gates
                </Link>
              </li>
              <li>
                <Link to="/changelog" className="transition-colors hover:text-accent-emerald">
                  Changelog
                </Link>
              </li>
            </ul>
          </div>

          <div className="min-w-0 md:col-span-3">
            <h3 className="text-sm font-semibold text-primary">
              Artifacts
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-secondary">
              <li>
                <Link
                  to="/downloads"
                  className="inline-flex items-center gap-1.5 font-semibold text-accent-emerald transition-colors hover:underline"
                >
                  <Download className="h-3.5 w-3.5" />
                  Downloads
                </Link>
              </li>
              <li>
                <a
                  href="/downloads/SHA256SUMS.txt"
                  download
                  className="transition-colors hover:text-accent-emerald"
                >
                  SHA256SUMS.txt
                </a>
              </li>
              <li>
                <a
                  href="/downloads/example.yaml"
                  download
                  className="transition-colors hover:text-accent-emerald"
                >
                  example.yaml
                </a>
              </li>
              <li>
                <a
                  href="/downloads/LICENSE"
                  download
                  className="transition-colors hover:text-accent-emerald"
                >
                  Apache-2.0 LICENSE
                </a>
              </li>
              <li>
                <a
                  href={RELEASE_META.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 transition-colors hover:text-accent-emerald"
                >
                  <span>GitHub</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-rule pt-6 text-xs text-muted sm:flex-row sm:items-center">
          <p>
            Licensed under {RELEASE_META.license}, Go {RELEASE_META.goVersion},{' '}
            {isM10Preview
              ? 'viewing M10 Complete Preview (simulated target capabilities).'
              : 'pre-release (no network assessment implemented).'}
          </p>
          <p>Linux 5.6+ (openat2 + renameat2)</p>
        </div>
      </div>
    </footer>
  );
}
