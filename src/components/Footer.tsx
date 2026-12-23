import { Link } from 'react-router-dom';
import { RELEASE_META } from '../data/infraguard';
import { BrandLogo } from './BrandLogo';

export function Footer() {
  const repo = RELEASE_META.repoUrl;
  return (
    <footer className="border-t border-rule bg-paper-2">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-10 sm:px-6 md:flex-row md:justify-between lg:px-8">
        <div className="min-w-0">
          <div className="flex items-center gap-2.5">
            <BrandLogo className="h-8 w-8" />
            <span className="font-display text-lg font-bold text-primary">InfraGuard</span>
          </div>
          <p className="mt-3 max-w-md text-sm text-secondary">
            {RELEASE_META.license}, {RELEASE_META.stage}. A valid configuration is not an authorization.
          </p>
        </div>
        <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-secondary">
          <li><Link to="/docs" className="hover:text-primary">Docs</Link></li>
          <li><Link to="/downloads" className="hover:text-primary">Install</Link></li>
          <li><Link to="/security" className="hover:text-primary">Security</Link></li>
          <li><Link to="/changelog" className="hover:text-primary">Changelog</Link></li>
          <li><a href={repo} className="hover:text-primary">GitHub</a></li>
          <li><a href={`${repo}/blob/main/LICENSE`} className="hover:text-primary">License</a></li>
        </ul>
      </div>
    </footer>
  );
}
