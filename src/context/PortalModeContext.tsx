import { useState, type ReactNode } from 'react';
import { PortalModeContext, type PortalMode } from './usePortalMode';

export function PortalModeProvider({ children }: { children: ReactNode }) {
  const [portalMode, setPortalMode] = useState<PortalMode>('m10');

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
