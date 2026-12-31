import React, { useEffect, useRef } from 'react';
import { DesignProvider, useDesign } from '@/context/DesignContext';
import { PortfolioProvider, usePortfolio } from '@/context/PortfolioContext';
import { Header } from '@/components/Header';
import { HeroSection } from '@/components/HeroSection';
import { BossProjects } from '@/components/BossProjects';
import { SideQuests } from '@/components/SideQuests';
import { SkillsAndStats } from '@/components/SkillsAndStats';
import { AchievementsAndLog } from '@/components/AchievementsAndLog';
import { DevOpsSection } from '@/components/DevOpsSection';
import { ContactSection } from '@/components/ContactSection';
import { CommandTerminal } from '@/components/CommandTerminal';
import { ImportModal } from '@/components/ImportModal';
import { ResumeModal } from '@/components/ResumeModal';
import { playSfx } from '@/lib/sfx';

const KONAMI_SEQ = [
  'arrowup',
  'arrowup',
  'arrowdown',
  'arrowdown',
  'arrowleft',
  'arrowright',
  'arrowleft',
  'arrowright',
  'b',
  'a',
];

const KNOWN_SECTIONS = new Set([
  'home',
  'boss',
  'quests',
  'skills',
  'achievements',
  'experience',
  'devops',
  'contact',
]);

const PortfolioShell: React.FC = () => {
  const { sfxEnabled } = useDesign();
  const { data, toast, unlockKonami, setResumeOpen } = usePortfolio();
  const bufferRef = useRef<string[]>([]);

  // A5: Support deep links (/#contact, /#resume) on initial load and hashchange.
  useEffect(() => {
    const handleHash = () => {
      const hash = window.location.hash.replace(/^#/, '').toLowerCase();
      if (!hash) return;
      if (hash === 'resume') {
        setResumeOpen(true);
        return;
      }
      if (KNOWN_SECTIONS.has(hash)) {
        const el = document.getElementById(hash);
        if (el) {
          el.scrollIntoView?.({ behavior: 'auto' });
        }
      }
    };
    const timer = window.setTimeout(handleHash, 80);
    window.addEventListener('hashchange', handleHash);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('hashchange', handleHash);
    };
  }, [setResumeOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      const key = e.key.toLowerCase();
      bufferRef.current = [...bufferRef.current, key].slice(-KONAMI_SEQ.length);
      if (KONAMI_SEQ.every((k, i) => bufferRef.current[i] === k)) {
        bufferRef.current = [];
        const unlocked = unlockKonami();
        if (unlocked) playSfx('powerup', sfxEnabled);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [sfxEnabled, unlockKonami]);

  return (
    <div className="min-h-screen flex flex-col">
      <a href="#main-content" className="ds-skip-link">
        Skip to content
      </a>
      <Header />
      <main id="main-content" className="flex-1">
        <HeroSection />
        <BossProjects />
        <SideQuests />
        <SkillsAndStats />
        <AchievementsAndLog />
        <DevOpsSection />
        <ContactSection />
      </main>
      <footer className="border-t-2 border-ds-border bg-ds-bg-alt py-6 px-4 text-center font-mono-ds text-xs text-ds-text-muted">
        {data.meta.copyright}
      </footer>

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="ds-card-featured fixed bottom-20 right-5 z-50 px-4 py-2.5 font-mono-ds text-xs font-bold text-ds-accent"
        >
          {toast}
        </div>
      )}

      <CommandTerminal />
      <ImportModal />
      <ResumeModal />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <DesignProvider>
      <PortfolioProvider>
        <PortfolioShell />
      </PortfolioProvider>
    </DesignProvider>
  );
};

export default App;
