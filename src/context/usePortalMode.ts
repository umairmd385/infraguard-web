import { createContext, useContext } from 'react';

export type PortalMode = 'current' | 'm10';

export interface PortalModeContextValue {
  portalMode: PortalMode;
  isM10Preview: boolean;
  setPortalMode: (mode: PortalMode) => void;
  togglePortalMode: () => void;
}

export const PortalModeContext = createContext<PortalModeContextValue>({
  portalMode: 'current',
  isM10Preview: false,
  setPortalMode: () => {},
  togglePortalMode: () => {},
});

export function usePortalMode() {
  return useContext(PortalModeContext);
}
