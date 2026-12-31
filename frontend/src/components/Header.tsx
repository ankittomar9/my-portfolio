import React, { useEffect, useRef, useState } from 'react';
import {
  Gamepad2,
  LayoutGrid,
  Monitor,
  Palette,
  Terminal,
  Volume2,
  VolumeX,
  BookOpen,
  Cpu,
} from 'lucide-react';
import {
  DESIGN_META,
  VALID_DESIGNS,
  VALID_LAYOUTS,
  useDesign,
} from '@/context/DesignContext';
import { usePortfolio } from '@/context/PortfolioContext';
import type { LayoutVariant } from '@/types/portfolio';

const NAV_LINKS = [
  { id: 'boss', label: 'BOSS' },
  { id: 'quests', label: 'LABS' },
  { id: 'skills', label: 'SKILLS' },
  { id: 'achievements', label: 'TROPHIES' },
  { id: 'experience', label: 'LOG' },
  { id: 'devops', label: 'DEVOPS' },
  { id: 'contact', label: 'CONTACT' },
];

const LAYOUT_ICONS: Record<LayoutVariant, React.ReactNode> = {
  arcade: <Gamepad2 className="h-3.5 w-3.5" />,
  bento: <LayoutGrid className="h-3.5 w-3.5" />,
  editorial: <BookOpen className="h-3.5 w-3.5" />,
};

export const Header: React.FC = () => {
  const { design, layout, scanlines, sfxEnabled, setDesign, setLayout, setScanlines, setSfxEnabled } =
    useDesign();
  const { data, backendMode, overrideCount, setTerminalOpen } = usePortfolio();
  const [designOpen, setDesignOpen] = useState(false);
  const [layoutOpen, setLayoutOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setDesignOpen(false);
        setLayoutOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  return (
    <header className="sticky top-0 z-30 border-b-2 border-ds-border bg-ds-bg/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <a
          href="#home"
          className="flex items-center gap-2.5 text-ds-text hover:text-ds-accent transition-colors"
        >
          <span className="flex h-8 w-8 items-center justify-center border-2 border-ds-border-strong bg-ds-surface text-ds-accent rounded-ds">
            <Cpu className="h-4 w-4" />
          </span>
          <span className="ds-pixel-title text-xs sm:text-sm">{data.meta.handle}</span>
          <span
            className="hidden sm:inline-flex items-center gap-1.5 border border-ds-border bg-ds-chip px-2 py-0.5 font-mono-ds text-[10px] text-ds-text-muted rounded-ds"
            title={
              backendMode === 'FASTAPI_LIVE'
                ? 'FastAPI backend connected'
                : 'Zero-cost static mode (instant load, edits saved locally)'
            }
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                backendMode === 'FASTAPI_LIVE' ? 'bg-ds-ok' : 'bg-ds-accent-2'
              }`}
            />
            {backendMode === 'FASTAPI_LIVE' ? 'API LIVE' : 'STATIC $0'}
          </span>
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

        <div ref={menuRef} className="flex items-center gap-2">
          {/* Theme Switcher (GateLMS-style data-design popover) */}
          <div className="relative">
            <button
              type="button"
              aria-haspopup="menu"
              aria-expanded={designOpen}
              aria-label="Switch retro theme"
              onClick={() => {
                setDesignOpen((v) => !v);
                setLayoutOpen(false);
              }}
              className="ds-btn-ghost flex items-center gap-2 px-2.5 py-1.5 text-xs"
            >
              <Palette className="h-3.5 w-3.5 text-ds-accent" />
              <span className="hidden sm:inline font-semibold">{DESIGN_META[design].shortLabel}</span>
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
                role="radiogroup"
                aria-label="Select visual theme"
                className="ds-card absolute right-0 mt-2 w-72 p-2 z-50"
              >
                <div className="px-2 py-1 font-mono-ds text-[10px] uppercase tracking-wider text-ds-text-muted border-b border-ds-border mb-1">
                  Select Cartridge Theme (3)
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
                        <div className="text-[11px] text-ds-text-muted mt-0.5">{meta.description}</div>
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
          <div className="relative">
            <button
              type="button"
              aria-haspopup="menu"
              aria-expanded={layoutOpen}
              aria-label="Switch layout variant"
              onClick={() => {
                setLayoutOpen((v) => !v);
                setDesignOpen(false);
              }}
              className="ds-btn-ghost flex items-center gap-1.5 px-2.5 py-1.5 text-xs"
            >
              {LAYOUT_ICONS[layout]}
              <span className="hidden md:inline uppercase font-semibold">{layout}</span>
            </button>

            {layoutOpen && (
              <div
                role="radiogroup"
                aria-label="Select layout variant"
                className="ds-card absolute right-0 mt-2 w-48 p-1.5 z-50"
              >
                <div className="px-2 py-1 font-mono-ds text-[10px] uppercase tracking-wider text-ds-text-muted border-b border-ds-border mb-1">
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
                      }}
                      className={`flex w-full items-center justify-between px-2.5 py-1.5 font-mono-ds text-xs rounded-ds transition-colors ${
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
              </div>
            )}
          </div>

          {/* Scanlines Toggle */}
          <button
            type="button"
            onClick={() => setScanlines(!scanlines)}
            aria-pressed={scanlines}
            aria-label="Toggle CRT scanlines"
            title={scanlines ? 'CRT Scanlines ON' : 'CRT Scanlines OFF'}
            className={`ds-btn-ghost px-2 py-1.5 text-xs ${scanlines ? 'text-ds-accent border-ds-accent' : 'text-ds-text-muted'}`}
          >
            <Monitor className="h-3.5 w-3.5" />
          </button>

          {/* 8-bit SFX Toggle */}
          <button
            type="button"
            onClick={() => setSfxEnabled(!sfxEnabled)}
            aria-pressed={sfxEnabled}
            aria-label="Toggle 8-bit sound effects"
            title={sfxEnabled ? '8-bit SFX ON' : '8-bit SFX OFF (muted)'}
            className={`ds-btn-ghost px-2 py-1.5 text-xs ${sfxEnabled ? 'text-ds-accent-2 border-ds-accent-2' : 'text-ds-text-muted'}`}
          >
            {sfxEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
          </button>

          {/* Command Shell Trigger */}
          <button
            type="button"
            onClick={() => setTerminalOpen(true)}
            className="ds-btn-primary flex items-center gap-1.5 px-3 py-1.5 text-xs"
            aria-label="Open command shell"
          >
            <Terminal className="h-3.5 w-3.5" />
            <span>CMD</span>
            {overrideCount > 0 && (
              <span className="ml-0.5 px-1 bg-ds-bg text-ds-accent text-[10px] rounded-ds">
                {overrideCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
