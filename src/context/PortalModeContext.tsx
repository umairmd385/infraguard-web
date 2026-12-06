import { useEffect, useState, type ReactNode } from 'react';
import { PortalModeContext, type PortalMode } from './usePortalMode';

const STORAGE_KEY = 'infraguard-portal-mode';

export function PortalModeProvider({ children }: { children: ReactNode }) {
  const [portalMode, setPortalMode] = useState<PortalMode>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'm10' || saved === 'current') return saved;
    } catch {
      // ignore storage unavailability
    }
    return 'current';
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, portalMode);
    } catch {
      // ignore storage unavailability
    }
  }, [portalMode]);

  const togglePortalMode = () =>
    setPortalMode((prev) => (prev === 'current' ? 'm10' : 'current'));

  return (
    <PortalModeContext.Provider
      value={{
        portalMode,
        isM10Preview: portalMode === 'm10',
        setPortalMode,
        togglePortalMode,
      }}
    >
      {children}
    </PortalModeContext.Provider>
  );
}
