import React from 'react';
import { BookMarked, Compass, ExternalLink } from 'lucide-react';
import { useDesign } from '@/context/DesignContext';
import { usePortfolio } from '@/context/PortfolioContext';
import { isSafeUrl } from '@/lib/commandEngine';

export const SideQuests: React.FC = () => {
  const { layout } = useDesign();
  const { data } = usePortfolio();

  const colsClass =
    layout === 'editorial' ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1 md:grid-cols-2';

  return (
    <section id="quests" className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div>
          <p className="font-mono-ds text-xs uppercase tracking-widest text-ds-accent-2 flex items-center gap-2 mb-1">
            <Compass className="h-4 w-4" />
            STAGE 02 · PRACTICE &amp; ARCHITECTURE LABS
          </p>
          <h2 className="ds-pixel-title text-base sm:text-2xl text-ds-text">
            SIDE-QUESTS (LEARNING PROJECTS)
          </h2>
        </div>
        <p className="font-mono-ds text-xs text-ds-text-muted max-w-md">
          Hands-on microservices and automation labs built to master distributed patterns,
          messaging, auth, and workflows — clearly separated from flagship Boss Builds.
        </p>
      </div>

      <div className={`grid ${colsClass} gap-5`}>
        {data.sideQuests.map((quest, idx) => {
          const safeRepo = quest.repoUrl && isSafeUrl(quest.repoUrl, false) ? quest.repoUrl : '';
          const orphanLast = data.sideQuests.length % 2 === 1 && idx === data.sideQuests.length - 1;
          return (
            <article
              key={quest.id}
              className={`ds-card p-5 flex flex-col justify-between gap-4 ${
                orphanLast && layout !== 'editorial' ? 'md:col-span-2' : ''
              }`}
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <span className="font-mono-ds text-xs font-bold px-2 py-0.5 border border-ds-border bg-ds-bg-alt text-ds-text-muted rounded-ds">
                    {quest.code}
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono-ds text-xs font-bold px-2 py-0.5 border border-ds-border bg-ds-chip text-ds-accent-2 rounded-ds">
                    <BookMarked className="h-3 w-3" />
                    {quest.badge}
                  </span>
                </div>

                <h3 className="font-mono-ds text-base font-bold text-ds-text mb-1">
                  {quest.title}
                </h3>
                <p className="font-mono-ds text-xs text-ds-accent mb-2.5">{quest.type}</p>
                <p className="text-sm text-ds-text-muted leading-relaxed mb-3">{quest.summary}</p>

                <ul className="space-y-1.5 text-xs text-ds-text">
                  {quest.highlights.map((h, hIdx) => (
                    <li key={`${quest.id}-h-${hIdx}`} className="flex items-start gap-2">
                      <span className="text-ds-accent font-mono-ds">▸</span>
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-3 border-t border-ds-border space-y-3">
                <div className="flex flex-wrap gap-1.5">
                  {quest.stack.map((tech, tIdx) => (
                    <span
                      key={`${quest.id}-st-${tIdx}`}
                      className="font-mono-ds text-xs px-2 py-0.5 bg-ds-bg-alt border border-ds-border text-ds-text-muted rounded-ds"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
                {safeRepo && (
                  <a
                    href={safeRepo}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 font-mono-ds text-xs font-bold text-ds-accent hover:underline"
                  >
                    VIEW LAB REPO <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
};
