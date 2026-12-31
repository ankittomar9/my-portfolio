import React, { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { usePortfolio } from '@/context/PortfolioContext';

export const SkillsAndStats: React.FC = () => {
  const { data } = usePortfolio();
  const [activeCategory, setActiveCategory] = useState<string>('all');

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
          <h2 className="ds-pixel-title text-lg sm:text-2xl text-ds-text">SKILLS &amp; STACK</h2>
        </div>

        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter skill categories">
          <button
            type="button"
            role="tab"
            aria-selected={activeCategory === 'all'}
            onClick={() => setActiveCategory('all')}
            className={`px-3 py-1 font-mono-ds text-xs rounded-ds border-2 transition-colors ${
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
              role="tab"
              aria-selected={activeCategory === group.category}
              onClick={() => setActiveCategory(group.category)}
              className={`px-3 py-1 font-mono-ds text-xs uppercase rounded-ds border-2 transition-colors ${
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

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {visibleGroups.map((group) => (
          <div key={group.category} className="ds-card p-5">
            <div className="flex items-center justify-between border-b border-ds-border pb-2.5 mb-4">
              <h3 className="font-mono-ds text-xs uppercase tracking-wider font-bold text-ds-accent-2">
                {group.label}
              </h3>
              <span className="font-mono-ds text-[10px] text-ds-text-muted">
                {group.items.length} NODES
              </span>
            </div>

            <div className="space-y-3">
              {group.items.map((item) => (
                <div key={item.name}>
                  <div className="flex justify-between font-mono-ds text-xs mb-1">
                    <span className="text-ds-text font-medium">{item.name}</span>
                    <span className="text-ds-accent font-bold">{item.level}%</span>
                  </div>
                  <div className="h-2 w-full bg-ds-bg-alt border border-ds-border rounded-ds overflow-hidden">
                    <div
                      className="h-full bg-ds-accent transition-all duration-300"
                      style={{ width: `${Math.min(100, Math.max(0, item.level))}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
