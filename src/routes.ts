/** Lazy route chunks, kept here so the navigation can fetch one before the click. */
export const ROUTE_CHUNKS = {
  '/docs': () => import('./pages/DocsPage'),
  '/downloads': () => import('./pages/DownloadsPage'),
  '/security': () => import('./pages/SecurityPage'),
  '/changelog': () => import('./pages/ChangelogPage'),
} as const;

export function preload(path: keyof typeof ROUTE_CHUNKS) {
  // A failed prefetch is not an error: the click retries and reports it.
  void ROUTE_CHUNKS[path]().catch(() => {});
}
