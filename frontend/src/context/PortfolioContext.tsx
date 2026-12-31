import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import canonicalData from '@data/portfolio.json';
import type { PortfolioData } from '@/types/portfolio';
import { validateImportedPortfolio } from '@/lib/commandEngine';
import { initPrivateAnalytics, reportPrivateHit } from '@/lib/analytics';

export const PORTFOLIO_STORAGE_KEY = 'portfolio_overrides_v1';
export const PORTFOLIO_OVERRIDES_COUNT_KEY = 'portfolio_override_count_v1';
export const PORTFOLIO_BACKUP_KEY = 'portfolio_overrides_backup_v1';

export type BackendMode = 'LOCAL_STATIC' | 'FASTAPI_LIVE';

interface PortfolioState {
  data: PortfolioData;
  overrideCount: number;
  hasLocalOverrides: boolean;
}

interface PortfolioContextType {
  data: PortfolioData;
  backendMode: BackendMode;
  webhookConfigured: boolean;
  overrideCount: number;
  hasLocalOverrides: boolean;
  hasImportBackup: boolean;
  terminalOpen: boolean;
  importModalOpen: boolean;
  resumeOpen: boolean;
  toast: string | null;
  setTerminalOpen: (open: boolean) => void;
  setImportModalOpen: (open: boolean) => void;
  setResumeOpen: (open: boolean) => void;
  showToast: (msg: string) => void;
  updatePortfolio: (updater: (prev: PortfolioData) => PortfolioData) => void;
  replacePortfolio: (raw: unknown) => { ok: boolean; reason?: string };
  undoLastImport: () => boolean;
  resetPortfolio: () => void;
  exportJson: () => void;
  unlockKonami: () => boolean;
}

const PortfolioContext = createContext<PortfolioContextType | undefined>(undefined);

function clearCorruptOverrides(): void {
  try {
    window.localStorage.removeItem(PORTFOLIO_STORAGE_KEY);
    window.localStorage.removeItem(PORTFOLIO_OVERRIDES_COUNT_KEY);
  } catch {
    // Ignore storage access errors.
  }
}

function loadInitialState(): PortfolioState {
  try {
    const saved = window.localStorage.getItem(PORTFOLIO_STORAGE_KEY);
    if (saved) {
      const parsed: unknown = JSON.parse(saved);
      const valid = validateImportedPortfolio(parsed);
      if (valid.ok) {
        const savedCount = Number(
          window.localStorage.getItem(PORTFOLIO_OVERRIDES_COUNT_KEY) ?? '1'
        );
        return {
          data: valid.data,
          overrideCount: Number.isInteger(savedCount) && savedCount > 0 ? savedCount : 1,
          hasLocalOverrides: true,
        };
      }
      // A1: Auto-clean invalid persisted overrides so a bad import can never brick the site.
      clearCorruptOverrides();
    }
  } catch {
    clearCorruptOverrides();
  }
  return {
    data: canonicalData as PortfolioData,
    overrideCount: 0,
    hasLocalOverrides: false,
  };
}

export const PortfolioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Q4: Lazy initializer so localStorage is parsed only once on mount.
  const [state, setState] = useState<PortfolioState>(() => loadInitialState());
  const [backendMode, setBackendMode] = useState<BackendMode>('LOCAL_STATIC');
  const [webhookConfigured, setWebhookConfigured] = useState(false);
  const [terminalOpen, setTerminalOpen] = useState(false);
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [resumeOpen, setResumeOpen] = useState(false);
  const [hasImportBackup, setHasImportBackup] = useState<boolean>(() => {
    try {
      return Boolean(window.localStorage.getItem(PORTFOLIO_BACKUP_KEY));
    } catch {
      return false;
    }
  });
  const [toast, setToast] = useState<string | null>(null);
  const didMountRef = useRef(false);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3400);
    return () => window.clearTimeout(t);
  }, [toast]);

  // Q4: Persist committed override state in an effect (never inside a state updater).
  useEffect(() => {
    if (!didMountRef.current) {
      didMountRef.current = true;
      return;
    }
    try {
      if (state.hasLocalOverrides) {
        window.localStorage.setItem(PORTFOLIO_STORAGE_KEY, JSON.stringify(state.data));
        window.localStorage.setItem(PORTFOLIO_OVERRIDES_COUNT_KEY, String(state.overrideCount));
      } else {
        window.localStorage.removeItem(PORTFOLIO_STORAGE_KEY);
        window.localStorage.removeItem(PORTFOLIO_OVERRIDES_COUNT_KEY);
      }
    } catch {
      // Ignore quota/private-mode errors.
    }
  }, [state]);

  // B2: Single VITE_ENABLE_API flag governs both /api/v1/health probe and /api/v1/hit beacon.
  useEffect(() => {
    initPrivateAnalytics();
    if (import.meta.env.VITE_ENABLE_API !== 'true') {
      return;
    }
    const controller = new AbortController();
    fetch('/api/v1/health', { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error('health failed'))))
      .then((body: { webhookConfigured?: boolean }) => {
        setBackendMode('FASTAPI_LIVE');
        setWebhookConfigured(Boolean(body?.webhookConfigured));
        reportPrivateHit(window.location.pathname || '/');
      })
      .catch(() => {
        setBackendMode('LOCAL_STATIC');
        setWebhookConfigured(false);
      });
    return () => controller.abort();
  }, []);

  const updatePortfolio = useCallback((updater: (prev: PortfolioData) => PortfolioData) => {
    setState((prev) => ({
      data: updater(prev.data),
      overrideCount: prev.overrideCount + 1,
      hasLocalOverrides: true,
    }));
  }, []);

  const replacePortfolio = useCallback(
    (raw: unknown): { ok: boolean; reason?: string } => {
      const check = validateImportedPortfolio(raw);
      if (!check.ok) return { ok: false, reason: check.reason };
      setState((prev) => {
        try {
          window.localStorage.setItem(PORTFOLIO_BACKUP_KEY, JSON.stringify(prev.data));
          setHasImportBackup(true);
        } catch {
          // Ignore backup failure.
        }
        return {
          data: check.data,
          overrideCount: prev.overrideCount + 1,
          hasLocalOverrides: true,
        };
      });
      showToast('Imported portfolio.json successfully.');
      return { ok: true };
    },
    [showToast]
  );

  const undoLastImport = useCallback((): boolean => {
    try {
      const rawBackup = window.localStorage.getItem(PORTFOLIO_BACKUP_KEY);
      if (!rawBackup) return false;
      const parsed: unknown = JSON.parse(rawBackup);
      const valid = validateImportedPortfolio(parsed);
      if (!valid.ok) return false;
      window.localStorage.removeItem(PORTFOLIO_BACKUP_KEY);
      setHasImportBackup(false);
      setState((prev) => ({
        data: valid.data,
        overrideCount: Math.max(0, prev.overrideCount - 1),
        hasLocalOverrides: true,
      }));
      showToast('Reverted to previous portfolio snapshot.');
      return true;
    } catch {
      return false;
    }
  }, [showToast]);

  const resetPortfolio = useCallback(() => {
    try {
      window.localStorage.removeItem(PORTFOLIO_BACKUP_KEY);
    } catch {
      // Ignore.
    }
    setHasImportBackup(false);
    setState({
      data: canonicalData as PortfolioData,
      overrideCount: 0,
      hasLocalOverrides: false,
    });
    showToast('Restored canonical portfolio.json.');
  }, [showToast]);

  const exportJson = useCallback(() => {
    const blob = new Blob([JSON.stringify(state.data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'portfolio.json';
    a.click();
    // Q7: Delay revokeObjectURL so Firefox never cancels the download.
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast('Downloaded portfolio.json.');
  }, [showToast, state.data]);

  const unlockKonami = useCallback((): boolean => {
    const id = 'secret-konami';
    if (state.data.achievements.some((a) => a.id === id)) {
      return false;
    }
    updatePortfolio((prev) => ({
      ...prev,
      meta: { ...prev.meta, xp: Math.min(prev.meta.xpMax, prev.meta.xp + 500) },
      achievements: [
        {
          id,
          title: 'Konami Code Breaker',
          issuer: 'Secret Easter Egg',
          date: 'UNLOCKED',
          tier: 'SECRET',
          detail: 'Entered ↑ ↑ ↓ ↓ ← → ← → B A (or typed "konami") inside the retro console.',
        },
        ...prev.achievements,
      ],
    }));
    showToast('Secret trophy unlocked: Konami Code Breaker (+500 XP)');
    return true;
  }, [showToast, state.data.achievements, updatePortfolio]);

  return (
    <PortfolioContext.Provider
      value={{
        data: state.data,
        backendMode,
        webhookConfigured,
        overrideCount: state.overrideCount,
        hasLocalOverrides: state.hasLocalOverrides,
        hasImportBackup,
        terminalOpen,
        importModalOpen,
        resumeOpen,
        toast,
        setTerminalOpen,
        setImportModalOpen,
        setResumeOpen,
        showToast,
        updatePortfolio,
        replacePortfolio,
        undoLastImport,
        resetPortfolio,
        exportJson,
        unlockKonami,
      }}
    >
      {children}
    </PortfolioContext.Provider>
  );
};

export function usePortfolio(): PortfolioContextType {
  const ctx = useContext(PortfolioContext);
  if (!ctx) {
    throw new Error('usePortfolio must be used within a PortfolioProvider');
  }
  return ctx;
}
