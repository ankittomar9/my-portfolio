import React, { useState } from 'react';
import { CheckCircle2, ExternalLink, ShieldCheck, Swords } from 'lucide-react';
import { useDesign } from '@/context/DesignContext';
import { usePortfolio } from '@/context/PortfolioContext';
import { isSafeUrl } from '@/lib/commandEngine';

export const BossProjects: React.FC = () => {
  const { layout } = useDesign();
  const { data } = usePortfolio();
  const [selectedId, setSelectedId] = useState<string>(data.bossProjects[0]?.id ?? '');

  const gridClass =
    layout === 'editorial'
      ? 'grid-cols-1'
      : layout === 'bento'
      ? 'grid-cols-1 xl:grid-cols-2'
      : 'grid-cols-1 lg:grid-cols-2';

  return (
    <section id="boss" className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div>
          <p className="font-mono-ds text-xs uppercase tracking-widest text-ds-accent-3 flex items-center gap-2 mb-1">
            <Swords className="h-4 w-4" />
            STAGE 01 · FLAGSHIP ARENA
          </p>
          <h2 className="ds-pixel-title text-lg sm:text-2xl text-ds-text">BOSS PROJECTS</h2>
        </div>
        <p className="font-mono-ds text-xs text-ds-text-muted max-w-md">
          Production-grade flagship architectures built with strict G1–G10 multi-agent governance and honest-judge test verification.
        </p>
      </div>

      <div className={`grid ${gridClass} gap-6`}>
        {data.bossProjects.map((project) => {
          const isSelected = project.id === selectedId;
          const safeRepo = isSafeUrl(project.repoUrl, false) ? project.repoUrl : '';
          return (
            <article
              key={project.id}
              onClick={() => setSelectedId(project.id)}
              className={`${isSelected ? 'ds-card-featured' : 'ds-card'} p-6 flex flex-col justify-between gap-5 cursor-pointer`}
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2">
                    <span className="bg-ds-accent text-ds-accent-ink px-2 py-0.5 font-mono-ds text-[11px] font-bold rounded-ds">
                      {project.code}
                    </span>
                    <span className="border border-ds-border bg-ds-chip px-2 py-0.5 font-mono-ds text-[10px] text-ds-accent-2 font-semibold rounded-ds">
                      LVL {project.level}
                    </span>
                    <span className="border border-ds-border bg-ds-bg-alt px-2 py-0.5 font-mono-ds text-[10px] text-ds-text-muted rounded-ds">
                      {project.visibility}
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1 font-mono-ds text-[11px] font-bold text-ds-ok">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    {project.status}
                  </span>
                </div>

                <h3 className="ds-pixel-title text-base sm:text-lg text-ds-text mb-1.5">
                  {project.title}
                </h3>
                <p className="font-mono-ds text-xs font-semibold text-ds-accent mb-3">
                  {project.subtitle}
                </p>
                <p className="text-sm text-ds-text-muted leading-relaxed mb-4">
                  {project.summary}
                </p>

                {/* Verified Metrics Strip */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-5">
                  {project.metrics.map((metric) => (
                    <div
                      key={metric.label}
                      className="border border-ds-border bg-ds-bg-alt p-2.5 text-center rounded-ds"
                    >
                      <div className="font-mono-ds text-base font-bold text-ds-accent-2">
                        {metric.value}
                      </div>
                      <div className="font-mono-ds text-[9px] uppercase tracking-wider text-ds-text-muted mt-0.5">
                        {metric.label}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Architecture Pillars */}
                <ul className="space-y-2 mb-5">
                  {project.pillars.map((pillar) => (
                    <li key={pillar} className="flex items-start gap-2 text-xs sm:text-sm text-ds-text leading-snug">
                      <CheckCircle2 className="h-4 w-4 text-ds-accent shrink-0 mt-0.5" />
                      <span>{pillar}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <div className="flex flex-wrap gap-1.5 mb-4">
                  {project.stack.map((tech) => (
                    <span
                      key={tech}
                      className="border border-ds-border bg-ds-chip px-2 py-0.5 font-mono-ds text-[10px] text-ds-text rounded-ds"
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-ds-border pt-3">
                  {safeRepo ? (
                    <a
                      href={safeRepo}
                      target="_blank"
                      rel="noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="ds-btn-primary inline-flex items-center gap-1.5 px-3 py-1.5 text-xs"
                    >
                      VIEW REPOSITORY <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  ) : (
                    <span className="font-mono-ds text-[11px] text-ds-text-muted border border-ds-border bg-ds-bg-alt px-2.5 py-1 rounded-ds">
                      PRIVATE / SEPARATE WORKSPACE REPO
                    </span>
                  )}
                  <span className="font-mono-ds text-[10px] text-ds-text-muted">
                    {isSelected ? '▶ ACTIVE DOSSIER' : 'CLICK TO FOCUS'}
                  </span>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
};
