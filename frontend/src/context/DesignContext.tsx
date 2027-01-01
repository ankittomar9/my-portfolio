import React, { createContext, useContext, useEffect, useState } from 'react';
import type { DesignPreset, LayoutVariant } from '@/types/portfolio';
import { playSfx } from '@/lib/sfx';

export const DESIGN_STORAGE_KEY = 'portfolio_design';
export const LAYOUT_STORAGE_KEY = 'portfolio_layout';
export const LAYOUT_OVERRIDE_KEY = 'portfolio_layout_override';
export const SCANLINES_STORAGE_KEY = 'portfolio_scanlines';
export const SFX_STORAGE_KEY = 'portfolio_sfx';

export const DEFAULT_DESIGN: DesignPreset = 'handheld';
export const VALID_DESIGNS: DesignPreset[] = ['arcade', 'cyber', 'handheld'];
export const VALID_LAYOUTS: LayoutVariant[] = ['arcade', 'bento', 'editorial'];

export const DESIGN_META: Record<
  DesignPreset,
  {
    label: string;
    shortLabel: string;
    description: string;
    pairedLayout: LayoutVariant;
    themeColor: string;
    swatch: [string, string, string];
  }
> = {
  arcade: {
    label: 'CRT Arcade',
    shortLabel: 'ARCADE',
    description: 'Dark neon cabinet HUD with phosphor green & amber',
    pairedLayout: 'arcade',
    themeColor: '#07080d',
    swatch: ['#07080d', '#39ff14', '#ffb800'],
  },
  cyber: {
    label: '16-Bit Midnight',
    shortLabel: 'CYBER',
    description: 'Midnight indigo cyberdeck bento with electric cyan',
    pairedLayout: 'bento',
    themeColor: '#090e1f',
    swatch: ['#090e1f', '#00e5ff', '#b873f9'],
  },
  handheld: {
    label: 'Retro Handheld',
    shortLabel: 'HANDHELD',
    description: 'Light olive/cream dot-matrix cartridge manual',
    pairedLayout: 'editorial',
    themeColor: '#e8ebd5',
    swatch: ['#e8ebd5', '#314f23', '#a52f22'],
  },
};

export interface DesignContextType {
  design: DesignPreset;
  layout: LayoutVariant;
  layoutOverridden: boolean;
  scanlines: boolean;
  sfxEnabled: boolean;
  setDesign: (preset: DesignPreset) => void;
  setLayout: (layout: LayoutVariant) => void;
  resetToPairedLayout: () => void;
  setScanlines: (on: boolean) => void;
  setSfxEnabled: (on: boolean) => void;
}

const DesignContext = createContext<DesignContextType | undefined>(undefined);

function readStorage(key: string): string | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage.getItem(key);
    }
  } catch {
    return null;
  }
  return null;
}

function writeStorage(key: string, value: string): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(key, value);
    }
  } catch {
    // Ignore storage errors (private mode / quota).
  }
}

function removeStorage(key: string): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(key);
    }
  } catch {
    // Ignore storage errors.
  }
}

function prefersReducedMotion(): boolean {
  try {
    return Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  } catch {
    return false;
  }
}

export function resolveDesign(raw: string | null): DesignPreset {
  if (raw && (VALID_DESIGNS as string[]).includes(raw)) {
    return raw as DesignPreset;
  }
  return DEFAULT_DESIGN;
}

export function resolveLayout(raw: string | null, fallbackDesign: DesignPreset): LayoutVariant {
  if (raw && (VALID_LAYOUTS as string[]).includes(raw)) {
    return raw as LayoutVariant;
  }
  return DESIGN_META[fallbackDesign].pairedLayout;
}

function resolveDefaultScanlines(design: DesignPreset): boolean {
  return design === 'arcade' && !prefersReducedMotion();
}

export const DesignProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [design, setDesignState] = useState<DesignPreset>(() =>
    resolveDesign(readStorage(DESIGN_STORAGE_KEY))
  );
  const [layoutOverridden, setLayoutOverridden] = useState<boolean>(
    () => readStorage(LAYOUT_OVERRIDE_KEY) === 'true'
  );
  const [layout, setLayoutState] = useState<LayoutVariant>(() => {
    const initialDesign = resolveDesign(readStorage(DESIGN_STORAGE_KEY));
    if (readStorage(LAYOUT_OVERRIDE_KEY) === 'true') {
      return resolveLayout(readStorage(LAYOUT_STORAGE_KEY), initialDesign);
    }
    return DESIGN_META[initialDesign].pairedLayout;
  });
  const [scanlines, setScanlinesState] = useState<boolean>(() => {
    const stored = readStorage(SCANLINES_STORAGE_KEY);
    if (stored === 'on') return true;
    if (stored === 'off') return false;
    return resolveDefaultScanlines(resolveDesign(readStorage(DESIGN_STORAGE_KEY)));
  });
  const [sfxEnabled, setSfxEnabledState] = useState<boolean>(
    () => readStorage(SFX_STORAGE_KEY) === 'on'
  );

  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.documentElement.setAttribute('data-design', design);
    document.documentElement.setAttribute('data-layout', layout);
    document.documentElement.setAttribute('data-scanlines', scanlines ? 'on' : 'off');
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', DESIGN_META[design].themeColor);
    }
  }, [design, layout, scanlines]);

  const setDesign = (preset: DesignPreset) => {
    const valid = resolveDesign(preset);
    setDesignState(valid);
    writeStorage(DESIGN_STORAGE_KEY, valid);

    // A8: Preserve manual layout override when switching theme.
    if (!layoutOverridden) {
      const paired = DESIGN_META[valid].pairedLayout;
      setLayoutState(paired);
      writeStorage(LAYOUT_STORAGE_KEY, paired);
    }

    // B1: If user has not explicitly picked a scanlines setting, follow theme default.
    const explicitScanlines = readStorage(SCANLINES_STORAGE_KEY);
    if (explicitScanlines !== 'on' && explicitScanlines !== 'off') {
      setScanlinesState(resolveDefaultScanlines(valid));
    }

    playSfx('select', sfxEnabled);
  };

  const setLayout = (nextLayout: LayoutVariant) => {
    const valid = resolveLayout(nextLayout, design);
    setLayoutState(valid);
    setLayoutOverridden(true);
    writeStorage(LAYOUT_STORAGE_KEY, valid);
    writeStorage(LAYOUT_OVERRIDE_KEY, 'true');
    playSfx('blip', sfxEnabled);
  };

  const resetToPairedLayout = () => {
    const paired = DESIGN_META[design].pairedLayout;
    setLayoutState(paired);
    setLayoutOverridden(false);
    removeStorage(LAYOUT_OVERRIDE_KEY);
    writeStorage(LAYOUT_STORAGE_KEY, paired);
    playSfx('blip', sfxEnabled);
  };

  const setScanlines = (on: boolean) => {
    setScanlinesState(on);
    writeStorage(SCANLINES_STORAGE_KEY, on ? 'on' : 'off');
    playSfx('blip', sfxEnabled);
  };

  const setSfxEnabled = (on: boolean) => {
    setSfxEnabledState(on);
    writeStorage(SFX_STORAGE_KEY, on ? 'on' : 'off');
    if (on) {
      playSfx('coin', true);
    }
  };

  return (
    <DesignContext.Provider
      value={{
        design,
        layout,
        layoutOverridden,
        scanlines,
        sfxEnabled,
        setDesign,
        setLayout,
        resetToPairedLayout,
        setScanlines,
        setSfxEnabled,
      }}
    >
      {children}
    </DesignContext.Provider>
  );
};

export function useDesign(): DesignContextType {
  const ctx = useContext(DesignContext);
  if (!ctx) {
    throw new Error('useDesign must be used within a DesignProvider');
  }
  return ctx;
}
