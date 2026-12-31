import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import canonicalData from '@data/portfolio.json';
import type { PortfolioData } from '@/types/portfolio';
import { validateImportedPortfolio } from '@/lib/commandEngine';
import { initPrivateAnalytics, reportPrivateHit } from '@/lib/analytics';

export const PORTFOLIO_STORAGE_KEY = 'portfolio_overrides_v1';
export const PORTFOLIO_OVERRIDES_COUNT_KEY = 'portfolio_override_count_v1';

export type BackendMode = 'LOCAL_STATIC' | 'FASTAPI_LIVE' | 'FASTAPI_OFFLINE';

interface PortfolioContextType {
  data: PortfolioData;
  backendMode: BackendMode;
  overrideCount: number;
  terminalOpen: boolean;
  importModalOpen: boolean;
  toast: string | null;
  setTerminalOpen: (open: boolean) => void;
  setImportModalOpen: (open: boolean) => void;
  showToast: (msg: string) => void;
  updatePortfolio: (updater: (prev: PortfolioData) => PortfolioData) => void;
  replacePortfolio: (raw: unknown) => { ok: boolean; reason?: string };
  resetPortfolio: () => void;
  exportJson: () => void;
  unlockKonami: () => boolean;
}

const PortfolioContext = createContext<PortfolioContextType | undefined>(undefined);

function loadInitialPortfolio(): { data: PortfolioData; count: number } {
  try {
    const saved = window.localStorage.getItem(PORTFOLIO_STORAGE_KEY);
    const savedCount = Number(window.localStorage.getItem(PORTFOLIO_OVERRIDES_COUNT_KEY) ?? '0');
    if (saved) {
      const parsed: unknown = JSON.parse(saved);
      const valid = validateImportedPortfolio(parsed);
      if (valid.ok) {
        return { data: valid.data, count: Number.isFinite(savedCount) && savedCount > 0 ? savedCount : 1 };
      }
    }
  } catch {
    // Fallback cleanly to bundled canonical JSON.
  }
  return { data: canonicalData as PortfolioData, count: 0 };
}

export const PortfolioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initial = loadInitialPortfolio();
  const [data, setData] = useState<PortfolioData>(initial.data);
  const [overrideCount, setOverrideCount] = useState<number>(initial.count);
  const [backendMode, setBackendMode] = useState<BackendMode>('LOCAL_STATIC');
  const [terminalOpen, setTerminalOpen] = useState(false);
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(t);
  }, [toast]);

  // Soft probe FastAPI health only when API mode is enabled or in production build.
  // Keeps static local dev console 100% free of aborted proxy errors.
  useEffect(() => {
    initPrivateAnalytics();
    const shouldProbe =
      import.meta.env.VITE_ENABLE_API === 'true' || import.meta.env.PROD;
    if (!shouldProbe) {
      setBackendMode('LOCAL_STATIC');
      return;
    }
    const controller = new AbortController();
    fetch('/api/v1/health', { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error('not ok'))))
      .then(() => {
        setBackendMode('FASTAPI_LIVE');
        reportPrivateHit(window.location.pathname || '/');
      })
      .catch(() => setBackendMode('LOCAL_STATIC'));
    return () => controller.abort();
  }, []);

  const persist = useCallback((next: PortfolioData, count: number) => {
    try {
      window.localStorage.setItem(PORTFOLIO_STORAGE_KEY, JSON.stringify(next));
      window.localStorage.setItem(PORTFOLIO_OVERRIDES_COUNT_KEY, String(count));
    } catch {
      // Ignore storage failures.
    }
  }, []);

  const updatePortfolio = useCallback(
    (updater: (prev: PortfolioData) => PortfolioData) => {
      setData((prev) => {
        const next = updater(prev);
        const nextCount = overrideCount + 1;
        setOverrideCount(nextCount);
        persist(next, nextCount);
        return next;
      });
    },
    [overrideCount, persist]
  );

  const replacePortfolio = useCallback(
    (raw: unknown): { ok: boolean; reason?: string } => {
      const check = validateImportedPortfolio(raw);
      if (!check.ok) return { ok: false, reason: check.reason };
      setData(check.data);
      const nextCount = overrideCount + 1;
      setOverrideCount(nextCount);
      persist(check.data, nextCount);
      showToast('IMPORTED portfolio.json SUCCESSFULLY');
      return { ok: true };
    },
    [overrideCount, persist, showToast]
  );

  const resetPortfolio = useCallback(() => {
    setData(canonicalData as PortfolioData);
    setOverrideCount(0);
    try {
      window.localStorage.removeItem(PORTFOLIO_STORAGE_KEY);
      window.localStorage.removeItem(PORTFOLIO_OVERRIDES_COUNT_KEY);
    } catch {
      // Ignore.
    }
    showToast('RESTORED CANONICAL portfolio.json');
  }, [showToast]);

  const exportJson = useCallback(() => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'portfolio.json';
    a.click();
    URL.revokeObjectURL(url);
    showToast('DOWNLOADED portfolio.json');
  }, [data, showToast]);

  const unlockKonami = useCallback((): boolean => {
    const id = 'secret-konami';
    if (data.achievements.some((a) => a.id === id)) {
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
    showToast('SECRET TROPHY UNLOCKED: KONAMI CODE BREAKER (+500 XP)');
    return true;
  }, [data.achievements, showToast, updatePortfolio]);

  return (
    <PortfolioContext.Provider
      value={{
        data,
        backendMode,
        overrideCount,
        terminalOpen,
        importModalOpen,
        toast,
        setTerminalOpen,
        setImportModalOpen,
        showToast,
        updatePortfolio,
        replacePortfolio,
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
