import React from 'react';
import { ArrowDownRight, Github, Linkedin, Mail, Terminal, Zap } from 'lucide-react';
import { useDesign } from '@/context/DesignContext';
import { usePortfolio } from '@/context/PortfolioContext';
import { isSafeUrl } from '@/lib/commandEngine';

export const HeroSection: React.FC = () => {
  const { layout } = useDesign();
  const { data, setTerminalOpen } = usePortfolio();
  const xpPct = Math.min(100, Math.round((data.meta.xp / Math.max(1, data.meta.xpMax)) * 100));

  const safeGithub = isSafeUrl(data.social.github, false) ? data.social.github : '#contact';
  const safeLinkedin = isSafeUrl(data.social.linkedin, false) ? data.social.linkedin : '#contact';

  return (
    <section id="home" className="mx-auto max-w-7xl px-4 pt-10 pb-8 sm:px-6 sm:pt-14">
      <div
        className={`grid gap-6 ${
          layout === 'bento'
            ? 'lg:grid-cols-12'
            : layout === 'editorial'
            ? 'lg:grid-cols-[1.45fr_1fr]'
            : 'lg:grid-cols-[1.35fr_0.95fr]'
        }`}
      >
        {/* Primary Player Card */}
        <div className={`ds-card-featured p-6 sm:p-8 ${layout === 'bento' ? 'lg:col-span-8' : ''}`}>
          <div className="flex flex-wrap items-center gap-2 mb-5">
            <span className="inline-flex items-center gap-2 border border-ds-border-strong bg-ds-chip px-2.5 py-1 font-mono-ds text-[11px] font-bold text-ds-accent rounded-ds">
              <span className="h-2 w-2 rounded-full bg-ds-accent ds-blink" />
              {data.meta.availability}
            </span>
            <span className="border border-ds-border bg-ds-bg-alt px-2.5 py-1 font-mono-ds text-[11px] text-ds-text-muted rounded-ds">
              {data.meta.location}
            </span>
          </div>

          <p className="font-mono-ds text-xs uppercase tracking-widest text-ds-accent-2 mb-2">
            PLAYER 1 READY · {data.meta.class}
          </p>

          <h1 className="ds-pixel-title text-2xl sm:text-3xl lg:text-4xl text-ds-text mb-4">
            {data.meta.playerName}
          </h1>

          <p className="font-mono-ds text-sm sm:text-base font-semibold text-ds-accent mb-3">
            &gt; {data.meta.title}
          </p>

          <p className="text-base sm:text-lg text-ds-text-muted leading-relaxed max-w-2xl mb-6">
            {data.meta.tagline}
          </p>

          <div className="flex flex-wrap items-center gap-3 mb-7">
            <a href="#boss" className="ds-btn-primary inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm">
              <Zap className="h-4 w-4" />
              VIEW BOSS BUILDS
            </a>
            <button
              type="button"
              onClick={() => setTerminalOpen(true)}
              className="ds-btn-ghost inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm"
            >
              <Terminal className="h-4 w-4 text-ds-accent" />
              EDIT VIA TERMINAL
            </button>
            <a
              href={safeGithub}
              target="_blank"
              rel="noreferrer"
              className="ds-btn-ghost inline-flex items-center gap-1.5 px-3 py-2.5 text-xs"
              aria-label="GitHub profile"
            >
              <Github className="h-4 w-4" />
              <span className="hidden sm:inline">GitHub</span>
            </a>
            <a
              href={safeLinkedin}
              target="_blank"
              rel="noreferrer"
              className="ds-btn-ghost inline-flex items-center gap-1.5 px-3 py-2.5 text-xs"
              aria-label="LinkedIn profile"
            >
              <Linkedin className="h-4 w-4" />
              <span className="hidden sm:inline">LinkedIn</span>
            </a>
            <a
              href={`mailto:${data.meta.email}`}
              className="ds-btn-ghost inline-flex items-center gap-1.5 px-3 py-2.5 text-xs"
              aria-label="Send email"
            >
              <Mail className="h-4 w-4" />
              <span className="hidden sm:inline">Email</span>
            </a>
          </div>

          <p className="text-xs sm:text-sm text-ds-text-muted border-t border-ds-border pt-4 leading-relaxed">
            {data.meta.summary}
          </p>
        </div>

        {/* Character Sheet HUD */}
        <aside className={`ds-card p-6 flex flex-col justify-between gap-5 ${layout === 'bento' ? 'lg:col-span-4' : ''}`}>
          <div>
            <div className="flex items-center justify-between border-b border-ds-border pb-3 mb-4">
              <span className="ds-pixel-title text-[11px] text-ds-accent-2">CHARACTER SHEET</span>
              <span className="font-mono-ds text-xs font-bold bg-ds-chip border border-ds-border px-2 py-0.5 text-ds-text rounded-ds">
                LVL {data.meta.level}
              </span>
            </div>

            <div className="mb-5">
              <div className="flex justify-between font-mono-ds text-[11px] text-ds-text-muted mb-1.5">
                <span>EXPERIENCE (XP)</span>
                <span className="text-ds-accent font-bold">
                  {data.meta.xp.toLocaleString()} / {data.meta.xpMax.toLocaleString()}
                </span>
              </div>
              <div className="h-3 w-full border border-ds-border bg-ds-bg-alt rounded-ds overflow-hidden">
                <div
                  className="h-full bg-ds-accent transition-all duration-300"
                  style={{ width: `${xpPct}%` }}
                />
              </div>
            </div>

            <div className="space-y-3">
              {data.coreStats.map((stat) => (
                <div key={stat.id}>
                  <div className="flex justify-between font-mono-ds text-[11px] mb-1">
                    <span className="text-ds-text font-semibold">{stat.label}</span>
                    <span className="text-ds-accent-2 font-bold">{stat.value}/100</span>
                  </div>
                  <div className="h-2.5 w-full border border-ds-border bg-ds-bg-alt rounded-ds overflow-hidden">
                    <div
                      className="h-full bg-ds-accent-2 transition-all duration-300"
                      style={{ width: `${Math.min(100, Math.max(0, stat.value))}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-ds-border pt-4 flex items-center justify-between gap-2">
            <span className="font-mono-ds text-[11px] text-ds-text-muted">
              TIP: Try <kbd className="px-1.5 py-0.5 bg-ds-chip border border-ds-border rounded-ds text-ds-text">Ctrl+K</kbd> or{' '}
              <kbd className="px-1.5 py-0.5 bg-ds-chip border border-ds-border rounded-ds text-ds-text">konami</kbd>
            </span>
            <a
              href="#achievements"
              className="inline-flex items-center gap-1 font-mono-ds text-[11px] font-bold text-ds-accent hover:underline"
            >
              TROPHIES <ArrowDownRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </aside>
      </div>

      {/* Hero Counters */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
        {data.heroCounters.map((counter) => (
          <div key={counter.id} className="ds-card p-4">
            <div className="font-mono-ds text-[10px] tracking-wider uppercase text-ds-text-muted">
              {counter.label}
            </div>
            <div className="ds-pixel-title text-xl sm:text-2xl text-ds-accent mt-2 mb-1">
              {counter.value}
            </div>
            <div className="font-mono-ds text-[11px] text-ds-text-muted">{counter.hint}</div>
          </div>
        ))}
      </div>

      {/* Retro Ticker Strip */}
      <div className="mt-6 overflow-hidden border-y-2 border-ds-border bg-ds-bg-alt py-2">
        <div className="ds-marquee flex w-max gap-10 whitespace-nowrap font-mono-ds text-[11px] uppercase tracking-wider text-ds-text-muted">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center gap-10">
              <span className="text-ds-accent">★ BOSS-01: AI INTERVIEW OS (116 FILES / 2,605 ASSERTIONS)</span>
              <span>◆ BOSS-02: GATELMS (KOTLIN + SPRING BOOT 3.4 + 4 THEMES)</span>
              <span className="text-ds-accent-2">▲ 3 RETRO THEMES: CRT ARCADE · 16-BIT MIDNIGHT · RETRO HANDHELD</span>
              <span>● MULTI-AGENT COLLAB PROTOCOL (G1–G10)</span>
              <span className="text-ds-accent-3">■ TYPE &quot;help&quot; IN COMMAND SHELL [CTRL+K]</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
