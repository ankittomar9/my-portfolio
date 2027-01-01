import React, { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Cpu,
  Gamepad2,
  LayoutGrid,
  Menu,
  Monitor,
  Palette,
  Terminal,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { DESIGN_META, VALID_DESIGNS, VALID_LAYOUTS, useDesign } from '@/context/DesignContext';
import { usePortfolio } from '@/context/PortfolioContext';
import type { LayoutVariant } from '@/types/portfolio';

const NAV_LINKS = [
  { id: 'boss', label: 'PROJECTS' },
  { id: 'quests', label: 'LABS' },
  { id: 'skills', label: 'SKILLS' },
  { id: 'achievements', label: 'CERTS' },
  { id: 'experience', label: 'EXPERIENCE' },
  { id: 'devops', label: 'DEVOPS' },
  { id: 'contact', label: 'CONTACT' },
];

const LAYOUT_ICONS: Record<LayoutVariant, React.ReactNode> = {
  arcade: <Gamepad2 className="h-3.5 w-3.5" />,
  bento: <LayoutGrid className="h-3.5 w-3.5" />,
  editorial: <BookOpen className="h-3.5 w-3.5" />,
};

export const Header: React.FC = () => {
  const {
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
  } = useDesign();
  const { data, overrideCount, setTerminalOpen } = usePortfolio();

  const [designOpen, setDesignOpen] = useState(false);
  const [layoutOpen, setLayoutOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const controlsRef = useRef<HTMLDivElement>(null);
  const designTriggerRef = useRef<HTMLButtonElement>(null);
  const layoutTriggerRef = useRef<HTMLButtonElement>(null);
  const menuTriggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (controlsRef.current && !controlsRef.current.contains(e.target as Node)) {
        setDesignOpen(false);
        setLayoutOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (designOpen) {
          setDesignOpen(false);
          designTriggerRef.current?.focus();
        } else if (layoutOpen) {
          setLayoutOpen(false);
          layoutTriggerRef.current?.focus();
        } else if (menuOpen) {
          setMenuOpen(false);
          menuTriggerRef.current?.focus();
        }
      }
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [designOpen, layoutOpen, menuOpen]);

  const handleRadioArrow = (
    e: React.KeyboardEvent<HTMLDivElement>,
    selector = '[role="radio"]'
  ) => {
    if (!['ArrowDown', 'ArrowUp', 'ArrowRight', 'ArrowLeft'].includes(e.key)) return;
    e.preventDefault();
    const items = Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>(selector));
    if (items.length === 0) return;
    const idx = items.indexOf(document.activeElement as HTMLButtonElement);
    const delta = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : -1;
    const next = items[(idx + delta + items.length) % items.length];
    next.focus();
  };

  return (
    <header className="sticky top-0 z-[45] border-b-2 border-ds-border bg-ds-bg/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 py-2.5 sm:px-6">
        <a
          href="#home"
          className="flex items-center gap-2 text-ds-text hover:text-ds-accent transition-colors shrink-0"
        >
          <span className="flex h-8 w-8 items-center justify-center border-2 border-ds-border-strong bg-ds-surface text-ds-accent rounded-ds">
            <Cpu className="h-4 w-4" />
          </span>
          <span className="ds-pixel-title text-xs sm:text-sm">{data.meta.handle}</span>
        </a>

        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-1">
          {NAV_LINKS.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className="px-2.5 py-1.5 font-mono-ds text-xs font-semibold text-ds-text-muted hover:text-ds-accent hover:bg-ds-surface rounded-ds transition-colors"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div ref={controlsRef} className="flex items-center gap-1.5 sm:gap-2">
          {/* Theme Switcher */}
          <div className="relative hidden sm:block">
            <button
              ref={designTriggerRef}
              type="button"
              aria-haspopup="true"
              aria-expanded={designOpen}
              aria-controls="theme-popover"
              aria-label="Switch retro theme"
              onClick={(e) => {
                e.stopPropagation();
                setDesignOpen((v) => !v);
                setLayoutOpen(false);
              }}
              className="ds-btn-ghost flex items-center gap-2 px-2.5 py-2 text-xs min-h-10 cursor-pointer"
            >
              <Palette className="h-3.5 w-3.5 text-ds-accent" />
              <span className="hidden md:inline font-semibold">
                {DESIGN_META[design].shortLabel}
              </span>
              <span className="flex items-center gap-0.5" aria-hidden="true">
                {DESIGN_META[design].swatch.map((color) => (
                  <span
                    key={color}
                    className="h-2.5 w-2.5 rounded-full border border-ds-border"
                    style={{ backgroundColor: color }}
                  />
                ))}
              </span>
            </button>

            {designOpen && (
              <div
                id="theme-popover"
                role="radiogroup"
                tabIndex={-1}
                aria-label="Select visual theme"
                onKeyDown={handleRadioArrow}
                className="ds-card absolute right-0 mt-2 w-72 p-2 z-50"
              >
                <div className="px-2 py-1 font-mono-ds text-xs uppercase tracking-wider text-ds-text-muted border-b border-ds-border mb-1">
                  Select Theme (3)
                </div>
                {VALID_DESIGNS.map((preset) => {
                  const meta = DESIGN_META[preset];
                  const active = preset === design;
                  return (
                    <button
                      key={preset}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => {
                        setDesign(preset);
                        setDesignOpen(false);
                        designTriggerRef.current?.focus();
                      }}
                      className={`flex w-full items-start justify-between gap-2 px-2.5 py-2 text-left rounded-ds transition-colors ${
                        active
                          ? 'bg-ds-chip border border-ds-border-strong'
                          : 'hover:bg-ds-surface-hover border border-transparent'
                      }`}
                    >
                      <div>
                        <div className="font-mono-ds text-xs font-bold text-ds-text">
                          {meta.label}
                          {active && <span className="ml-2 text-ds-accent">[ACTIVE]</span>}
                        </div>
                        <div className="text-xs text-ds-text-muted mt-0.5">{meta.description}</div>
                      </div>
                      <span className="flex items-center gap-1 pt-0.5 shrink-0" aria-hidden="true">
                        {meta.swatch.map((c) => (
                          <span
                            key={c}
                            className="h-3 w-3 rounded-full border border-ds-border"
                            style={{ backgroundColor: c }}
                          />
                        ))}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Independent Layout Switcher */}
          <div className="relative hidden sm:block">
            <button
              ref={layoutTriggerRef}
              type="button"
              aria-haspopup="true"
              aria-expanded={layoutOpen}
              aria-controls="layout-popover"
              aria-label="Switch layout variant"
              onClick={(e) => {
                e.stopPropagation();
                setLayoutOpen((v) => !v);
                setDesignOpen(false);
              }}
              className="ds-btn-ghost flex items-center gap-1.5 px-2.5 py-2 text-xs min-h-10 cursor-pointer"
            >
              {LAYOUT_ICONS[layout]}
              <span className="hidden md:inline uppercase font-semibold">{layout}</span>
            </button>

            {layoutOpen && (
              <div
                id="layout-popover"
                role="radiogroup"
                tabIndex={-1}
                aria-label="Select layout variant"
                onKeyDown={handleRadioArrow}
                className="ds-card absolute right-0 mt-2 w-56 p-1.5 z-50"
              >
                <div className="px-2 py-1 font-mono-ds text-xs uppercase tracking-wider text-ds-text-muted border-b border-ds-border mb-1">
                  Layout Override
                </div>
                {VALID_LAYOUTS.map((variant) => {
                  const active = variant === layout;
                  return (
                    <button
                      key={variant}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => {
                        setLayout(variant);
                        setLayoutOpen(false);
                        layoutTriggerRef.current?.focus();
                      }}
                      className={`flex w-full items-center justify-between px-2.5 py-2 font-mono-ds text-xs rounded-ds transition-colors ${
                        active
                          ? 'bg-ds-chip text-ds-accent font-bold'
                          : 'text-ds-text hover:bg-ds-surface-hover'
                      }`}
                    >
                      <span className="flex items-center gap-2 uppercase">
                        {LAYOUT_ICONS[variant]}
                        {variant}
                      </span>
                      {active && <span>●</span>}
                    </button>
                  );
                })}
                {layoutOverridden && (
                  <button
                    type="button"
                    onClick={() => {
                      resetToPairedLayout();
                      setLayoutOpen(false);
                      layoutTriggerRef.current?.focus();
                    }}
                    className="mt-1 w-full border-t border-ds-border px-2.5 py-2 text-left font-mono-ds text-xs font-bold text-ds-accent-2 hover:bg-ds-surface-hover rounded-ds"
                  >
                    USE PAIRED LAYOUT
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Scanlines Toggle (desktop) */}
          <button
            type="button"
            onClick={() => setScanlines(!scanlines)}
            aria-pressed={scanlines}
            aria-label="Toggle CRT scanlines"
            title={scanlines ? 'CRT Scanlines ON' : 'CRT Scanlines OFF'}
            className={`ds-btn-ghost hidden sm:flex items-center justify-center px-2.5 py-2 text-xs min-h-10 min-w-10 ${
              scanlines ? 'text-ds-accent border-ds-accent' : 'text-ds-text-muted'
            }`}
          >
            <Monitor className="h-3.5 w-3.5" />
          </button>

          {/* 8-bit SFX Toggle (desktop) */}
          <button
            type="button"
            onClick={() => setSfxEnabled(!sfxEnabled)}
            aria-pressed={sfxEnabled}
            aria-label="Toggle 8-bit sound effects"
            title={sfxEnabled ? '8-bit SFX ON' : '8-bit SFX OFF (muted)'}
            className={`ds-btn-ghost hidden sm:flex items-center justify-center px-2.5 py-2 text-xs min-h-10 min-w-10 ${
              sfxEnabled ? 'text-ds-accent-2 border-ds-accent-2' : 'text-ds-text-muted'
            }`}
          >
            {sfxEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
          </button>

          {/* Command Shell Trigger */}
          <button
            type="button"
            onClick={() => setTerminalOpen(true)}
            className="ds-btn-primary flex items-center gap-1.5 px-3 py-2 text-xs min-h-11"
            aria-label="Open command shell"
          >
            <Terminal className="h-3.5 w-3.5" />
            <span>CMD</span>
            {overrideCount > 0 && (
              <span className="ml-0.5 px-1 bg-ds-bg text-ds-accent text-xs rounded-ds">
                {overrideCount}
              </span>
            )}
          </button>

          {/* Mobile Menu Trigger (< lg) */}
          <button
            ref={menuTriggerRef}
            type="button"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-sheet"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMenuOpen((v) => !v)}
            className="ds-btn-ghost lg:hidden flex items-center justify-center px-3 py-2 text-xs min-h-11 min-w-11"
          >
            {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Sheet */}
      {menuOpen && (
        <div
          id="mobile-nav-sheet"
          className="lg:hidden border-t-2 border-ds-border bg-ds-bg-alt px-4 py-4 space-y-4"
        >
          <nav aria-label="Mobile navigation" className="grid grid-cols-2 gap-2">
            {NAV_LINKS.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={() => setMenuOpen(false)}
                className="ds-btn-ghost flex items-center justify-center px-3 py-2.5 text-xs font-bold min-h-11"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="border-t border-ds-border pt-3 space-y-3">
            <div>
              <p className="font-mono-ds text-xs font-bold text-ds-text-muted mb-2">THEME</p>
              <div className="grid grid-cols-3 gap-2">
                {VALID_DESIGNS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    aria-pressed={design === preset}
                    onClick={() => setDesign(preset)}
                    className={`px-2 py-2 font-mono-ds text-xs font-bold rounded-ds border-2 min-h-11 ${
                      design === preset
                        ? 'bg-ds-accent text-ds-accent-ink border-ds-border-strong'
                        : 'bg-ds-surface text-ds-text border-ds-border'
                    }`}
                  >
                    {DESIGN_META[preset].shortLabel}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {VALID_LAYOUTS.map((variant) => (
                <button
                  key={variant}
                  type="button"
                  aria-pressed={layout === variant}
                  onClick={() => setLayout(variant)}
                  className={`px-3 py-2 font-mono-ds text-xs uppercase rounded-ds border-2 min-h-11 ${
                    layout === variant
                      ? 'bg-ds-chip text-ds-accent border-ds-accent font-bold'
                      : 'bg-ds-surface text-ds-text-muted border-ds-border'
                  }`}
                >
                  {variant}
                </button>
              ))}
              {layoutOverridden && (
                <button
                  type="button"
                  onClick={resetToPairedLayout}
                  className="px-3 py-2 font-mono-ds text-xs font-bold text-ds-accent-2 border-2 border-ds-border rounded-ds min-h-11"
                >
                  PAIRED
                </button>
              )}
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                aria-pressed={scanlines}
                onClick={() => setScanlines(!scanlines)}
                className="ds-btn-ghost flex-1 py-2 text-xs font-bold min-h-11"
              >
                SCANLINES: {scanlines ? 'ON' : 'OFF'}
              </button>
              <button
                type="button"
                aria-pressed={sfxEnabled}
                onClick={() => setSfxEnabled(!sfxEnabled)}
                className="ds-btn-ghost flex-1 py-2 text-xs font-bold min-h-11"
              >
                SFX: {sfxEnabled ? 'ON' : 'OFF'}
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
