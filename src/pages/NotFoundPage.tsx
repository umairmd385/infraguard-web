import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { usePageMeta } from '../hooks/usePageMeta';

export function NotFoundPage() {
  usePageMeta({
    title: 'Page not found — InfraGuard',
    description: 'The page you requested does not exist.',
  });

  return (
    <div className="bg-security-grid flex min-h-[65vh] flex-col items-center justify-center px-4 text-center">
      <p className="font-mono text-sm font-semibold text-accent-cyan">404 · ROUTE NOT FOUND</p>
      <h1 className="mt-3 font-display text-3xl font-bold text-primary sm:text-4xl">
        Page not found
      </h1>
      <p className="mt-2 max-w-md text-sm text-secondary">
        The page you requested doesn&apos;t exist. Choose a route below to continue exploring
        InfraGuard.
      </p>

      <div className="mt-7 flex flex-wrap items-center justify-center gap-2.5">
        <Link
          to="/"
          className="btn-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Home</span>
        </Link>
        {[
          { label: 'Architecture', to: '/architecture' },
          { label: 'Documentation', to: '/docs' },
          { label: 'Playground', to: '/playground' },
          { label: 'Roadmap', to: '/roadmap' },
          { label: 'Downloads', to: '/downloads' },
        ].map((item) => (
          <Link
            key={item.to}
            to={item.to}
            className="surface-card rounded-xl px-4 py-2 text-xs font-medium text-secondary transition-colors hover:border-[#43D9B5]/45 hover:text-primary"
          >
            {item.label}
          </Link>
        ))}
      </div>
    </div>
  );
}
