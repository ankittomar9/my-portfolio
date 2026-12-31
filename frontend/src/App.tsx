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

const PortfolioShell: React.FC = () => {
  const { sfxEnabled } = useDesign();
  const { data, toast, unlockKonami } = usePortfolio();
  const bufferRef = useRef<string[]>([]);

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
      <Header />
      <main className="flex-1">
        <HeroSection />
        <BossProjects />
        <SideQuests />
        <SkillsAndStats />
        <AchievementsAndLog />
        <DevOpsSection />
        <ContactSection />
      </main>
      <footer className="border-t-2 border-ds-border bg-ds-bg-alt py-6 px-4 text-center font-mono-ds text-[11px] text-ds-text-muted">
        {data.meta.copyright}
      </footer>

      {toast && (
        <div
          role="status"
          className="ds-card-featured fixed bottom-20 right-5 z-50 px-4 py-2.5 font-mono-ds text-xs font-bold text-ds-accent"
        >
          {toast}
        </div>
      )}

      <CommandTerminal />
      <ImportModal />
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
