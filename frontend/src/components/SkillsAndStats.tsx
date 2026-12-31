import React, { useState } from 'react';
import { ChevronDown, Sparkles } from 'lucide-react';
import { usePortfolio } from '@/context/PortfolioContext';

function getSkillTier(level: number): { label: string; width: string } {
  if (level >= 88) return { label: 'EXPERT', width: '100%' };
  if (level >= 78) return { label: 'ADVANCED', width: '72%' };
  return { label: 'WORKING', width: '48%' };
}

export const SkillsAndStats: React.FC = () => {
  const { data } = usePortfolio();
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [openMobileCat, setOpenMobileCat] = useState<string>(data.skills[0]?.category ?? '');

  const visibleGroups =
    activeCategory === 'all'
      ? data.skills
      : data.skills.filter((g) => g.category === activeCategory);

  return (
    <section id="skills" className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div>
          <p className="font-mono-ds text-xs uppercase tracking-widest text-ds-accent flex items-center gap-2 mb-1">
            <Sparkles className="h-4 w-4" />
            STAGE 03 · ABILITY TREE
          </p>
          <h2 className="ds-pixel-title text-base sm:text-2xl text-ds-text">SKILLS &amp; STACK</h2>
        </div>

        <div className="hidden md:flex flex-wrap gap-2" aria-label="Filter skill categories">
          <button
            type="button"
            aria-pressed={activeCategory === 'all'}
            onClick={() => setActiveCategory('all')}
            className={`px-3 py-1.5 font-mono-ds text-xs rounded-ds border-2 transition-colors ${
              activeCategory === 'all'
                ? 'bg-ds-accent text-ds-accent-ink border-ds-border-strong font-bold'
                : 'bg-ds-surface text-ds-text-muted border-ds-border hover:border-ds-accent'
            }`}
          >
            ALL
          </button>
          {data.skills.map((group) => (
            <button
              key={group.category}
              type="button"
              aria-pressed={activeCategory === group.category}
              onClick={() => setActiveCategory(group.category)}
              className={`px-3 py-1.5 font-mono-ds text-xs uppercase rounded-ds border-2 transition-colors ${
                activeCategory === group.category
                  ? 'bg-ds-accent text-ds-accent-ink border-ds-border-strong font-bold'
                  : 'bg-ds-surface text-ds-text-muted border-ds-border hover:border-ds-accent'
              }`}
            >
              {group.category}
            </button>
          ))}
        </div>
      </div>

      {/* Mobile accordion (< md) to keep mobile page compact (<= 10,000 px) */}
      <div className="md:hidden space-y-3">
        {data.skills.map((group) => {
          const isOpen = openMobileCat === group.category;
          return (
            <div key={group.category} className="ds-card overflow-hidden">
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenMobileCat(isOpen ? '' : group.category)}
                className="flex w-full items-center justify-between px-4 py-3.5 text-left font-mono-ds text-xs font-bold text-ds-accent-2 min-h-11"
              >
                <span className="uppercase tracking-wider">{group.label}</span>
                <span className="flex items-center gap-2 text-ds-text-muted">
                  <span>{group.items.length}</span>
                  <ChevronDown
                    className={`h-4 w-4 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                  />
                </span>
              </button>
              {isOpen && (
                <div className="border-t border-ds-border px-4 pb-4 pt-3 space-y-3">
                  {group.items.map((item, idx) => {
                    const tier = getSkillTier(item.level);
                    return (
                      <div key={`${group.category}-m-${idx}`}>
                        <div className="flex justify-between gap-2 font-mono-ds text-xs mb-1">
                          <span className="text-ds-text font-medium">{item.name}</span>
                          <span className="text-ds-accent font-bold shrink-0">{tier.label}</span>
                        </div>
                        <div className="h-2 w-full bg-ds-bg-alt border border-ds-border rounded-ds overflow-hidden">
                          <div
                            className="h-full bg-ds-accent transition-all duration-300"
                            style={{ width: tier.width }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Tablet / Desktop grid */}
      <div className="hidden md:grid md:grid-cols-2 xl:grid-cols-3 gap-5">
        {visibleGroups.map((group) => (
          <div key={group.category} className="ds-card p-5">
            <div className="flex items-center justify-between border-b border-ds-border pb-2.5 mb-4">
              <h3 className="font-mono-ds text-xs uppercase tracking-wider font-bold text-ds-accent-2">
                {group.label}
              </h3>
              <span className="font-mono-ds text-xs text-ds-text-muted">
                {group.items.length} NODES
              </span>
            </div>

            <div className="space-y-3">
              {group.items.map((item, idx) => {
                const tier = getSkillTier(item.level);
                return (
                  <div key={`${group.category}-d-${idx}`}>
                    <div className="flex justify-between gap-2 font-mono-ds text-xs mb-1">
                      <span className="text-ds-text font-medium">{item.name}</span>
                      <span className="text-ds-accent font-bold shrink-0">{tier.label}</span>
                    </div>
                    <div className="h-2 w-full bg-ds-bg-alt border border-ds-border rounded-ds overflow-hidden">
                      <div
                        className="h-full bg-ds-accent transition-all duration-300"
                        style={{ width: tier.width }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
