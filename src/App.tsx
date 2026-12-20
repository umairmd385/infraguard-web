import { Component, Suspense, lazy, useEffect, type ReactNode } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { LandingPage } from './pages/LandingPage';
import { ThemeProvider } from './context/ThemeContext';
import { PortalModeProvider } from './context/PortalModeContext';

const FeaturesPage = lazy(() =>
  import('./pages/FeaturesPage').then((m) => ({ default: m.FeaturesPage })),
);
const ArchitecturePage = lazy(() =>
  import('./pages/ArchitecturePage').then((m) => ({ default: m.ArchitecturePage })),
);
const UseCasesPage = lazy(() =>
  import('./pages/UseCasesPage').then((m) => ({ default: m.UseCasesPage })),
);
const IntegrationsPage = lazy(() =>
  import('./pages/IntegrationsPage').then((m) => ({ default: m.IntegrationsPage })),
);
const DocsPage = lazy(() =>
  import('./pages/DocsPage').then((m) => ({ default: m.DocsPage })),
);
const PlaygroundPage = lazy(() =>
  import('./pages/PlaygroundPage').then((m) => ({ default: m.PlaygroundPage })),
);
const DownloadsPage = lazy(() =>
  import('./pages/DownloadsPage').then((m) => ({ default: m.DownloadsPage })),
);
const RoadmapPage = lazy(() =>
  import('./pages/RoadmapPage').then((m) => ({ default: m.RoadmapPage })),
);
const SecurityPage = lazy(() =>
  import('./pages/SecurityPage').then((m) => ({ default: m.SecurityPage })),
);
const ChangelogPage = lazy(() =>
  import('./pages/ChangelogPage').then((m) => ({ default: m.ChangelogPage })),
);
const NotFoundPage = lazy(() =>
  import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })),
);

class ErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean }> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: unknown) {
    console.error('InfraGuard web: unexpected rendering error', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Something went wrong rendering this page. Try reloading.
          </p>
        </div>
      );
    }
    return this.props.children;
  }
}

function ScrollManager() {
  const { pathname, hash, key } = useLocation();

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname, hash, key]);

  return null;
}

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <PortalModeProvider>
          <BrowserRouter>
            <ScrollManager />
            <div
              className="flex min-h-[100dvh] flex-col transition-colors duration-200"
              style={{ backgroundColor: 'var(--bg-canvas)', color: 'var(--text-primary)' }}
            >
              <a
                href="#main-content"
                className="fixed left-4 top-4 z-[60] -translate-y-20 rounded-md bg-accent px-4 py-2 text-sm font-semibold text-accent-ink shadow-lg transition-transform focus:translate-y-0"
              >
                Skip to content
              </a>
              <Navbar />
              <div className="scroll-spine" aria-hidden="true" />
              <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
                <ErrorBoundary>
                  <Suspense
                    fallback={
                      <div
                        role="status"
                        aria-label="Loading page"
                        className="mx-auto flex min-h-[40vh] max-w-7xl items-center px-4 sm:px-6 lg:px-8"
                      >
                        <div className="w-full max-w-3xl animate-pulse space-y-4" aria-hidden="true">
                          <div className="h-3 w-24 rounded bg-paper-3" />
                          <div className="h-10 w-2/3 rounded bg-paper-3" />
                          <div className="h-4 w-full max-w-xl rounded bg-paper-3" />
                          <div className="h-4 w-4/5 max-w-lg rounded bg-paper-3" />
                        </div>
                        <span className="sr-only">Loading page content</span>
                      </div>
                    }
                  >
                    <Routes>
                      <Route path="/" element={<LandingPage />} />
                      <Route path="/features" element={<FeaturesPage />} />
                      <Route path="/architecture" element={<ArchitecturePage />} />
                      <Route path="/use-cases" element={<UseCasesPage />} />
                      <Route path="/integrations" element={<IntegrationsPage />} />
                      <Route path="/docs" element={<DocsPage />} />
                      <Route path="/playground" element={<PlaygroundPage />} />
                      <Route path="/downloads" element={<DownloadsPage />} />
                      <Route path="/roadmap" element={<RoadmapPage />} />
                      <Route path="/security" element={<SecurityPage />} />
                      <Route path="/changelog" element={<ChangelogPage />} />
                      <Route path="/simulator" element={<Navigate to="/playground" replace />} />
                      <Route path="/setup" element={<Navigate to="/downloads" replace />} />
                      <Route path="/verification" element={<Navigate to="/roadmap" replace />} />
                      <Route path="*" element={<NotFoundPage />} />
                    </Routes>
                  </Suspense>
                </ErrorBoundary>
              </main>
              <Footer />
            </div>
          </BrowserRouter>
        </PortalModeProvider>
      </ThemeProvider>
    </MotionConfig>
  );
}

export default App;
