import { Link } from 'react-router-dom';
import { ExternalLink, Download, Lock } from 'lucide-react';
import { RELEASE_META } from '../data/infraguard';
import { BrandLogo } from './BrandLogo';

export function Footer() {
  return (
    <footer
      className="border-t transition-colors duration-200"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5">
              <BrandLogo className="h-8 w-8" />
              <span className="font-display text-lg font-bold text-primary">InfraGuard</span>
              <span className="surface-alt rounded px-2 py-0.5 font-mono text-[11px] text-secondary">
                {RELEASE_META.milestone}
              </span>
            </div>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-secondary">
              A fail-closed, Linux-hardened infrastructure security auditor built in Go.
              Current milestone M1-A implements host qualification, descriptor-locked file
              reading, strict YAML validation, and bounded secret redaction—with zero
              network or subprocess execution capability.
            </p>
            <div className="mt-4 inline-flex items-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-xs text-accent-amber">
              <Lock className="h-3.5 w-3.5 shrink-0" />
              <span>
                A valid configuration is not an authorization, and exit 0 never proves a system is
                secure.
              </span>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-primary">Pages</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-secondary">
              <li>
                <Link to="/" className="transition-colors hover:text-accent-amber">
                  Overview
                </Link>
              </li>
              <li>
                <Link to="/architecture" className="transition-colors hover:text-accent-amber">
                  Trust Architecture &amp; openat2
                </Link>
              </li>
              <li>
                <Link to="/simulator" className="transition-colors hover:text-accent-amber">
                  Config &amp; Exit Simulator
                </Link>
              </li>
              <li>
                <Link to="/verification" className="transition-colors hover:text-accent-amber">
                  Verification &amp; Roadmap
                </Link>
              </li>
              <li>
                <Link
                  to="/setup"
                  className="inline-flex items-center gap-1.5 font-semibold text-accent-amber transition-colors hover:underline"
                >
                  <Download className="h-3.5 w-3.5" />
                  Setup &amp; Binary Downloads
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-primary">
              Build Artifacts
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-secondary">
              <li className="font-mono text-xs">
                Go {RELEASE_META.goVersion} · {RELEASE_META.license}
              </li>
              <li className="font-mono text-xs">HEAD: {RELEASE_META.commit}</li>
              <li>
                <a
                  href="/downloads/SHA256SUMS.txt"
                  download
                  className="transition-colors hover:text-accent-amber"
                >
                  SHA256SUMS.txt
                </a>
              </li>
              <li>
                <a
                  href="/downloads/example.yaml"
                  download
                  className="transition-colors hover:text-accent-amber"
                >
                  example.yaml
                </a>
              </li>
              <li>
                <a
                  href="/downloads/LICENSE"
                  download
                  className="transition-colors hover:text-accent-amber"
                >
                  Apache-2.0 LICENSE
                </a>
              </li>
              <li>
                <a
                  href={RELEASE_META.repoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 transition-colors hover:text-accent-amber"
                >
                  <span>GitHub Repository</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div
          className="mt-10 flex flex-col items-start justify-between gap-4 border-t pt-6 text-xs text-muted sm:flex-row sm:items-center"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <p>
            Licensed under {RELEASE_META.license}. Binary SHA-256:{' '}
            <code className="text-secondary">{RELEASE_META.binarySha256.slice(0, 16)}…</code>
          </p>
          <p>Linux 5.6+ (amd64 primary · arm64 preview · macOS/Windows compile-only)</p>
        </div>
      </div>
    </footer>
  );
}
