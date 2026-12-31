import React from 'react';
import { Award, Briefcase, GraduationCap, ScrollText, Trophy } from 'lucide-react';
import { usePortfolio } from '@/context/PortfolioContext';
import type { AchievementItem } from '@/types/portfolio';

const TIER_STYLES: Record<AchievementItem['tier'], string> = {
  LEGENDARY: 'border-ds-accent-2 text-ds-accent-2 bg-ds-chip',
  EPIC: 'border-ds-accent-3 text-ds-accent-3 bg-ds-chip',
  RARE: 'border-ds-accent text-ds-accent bg-ds-chip',
  SECRET: 'border-ds-border-strong text-ds-accent-ink bg-ds-accent',
};

export const AchievementsAndLog: React.FC = () => {
  const { data } = usePortfolio();

  return (
    <>
      <section id="achievements" className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <p className="font-mono-ds text-xs uppercase tracking-widest text-ds-accent-2 flex items-center gap-2 mb-1">
              <Trophy className="h-4 w-4" />
              STAGE 04 · TROPHY CABINET
            </p>
            <h2 className="ds-pixel-title text-base sm:text-2xl text-ds-text">
              CERTIFICATIONS &amp; AWARDS
            </h2>
          </div>
          <p className="font-mono-ds text-xs text-ds-text-muted">
            {data.achievements.length} CERTIFICATIONS &amp; AWARDS
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {data.achievements.map((item) => (
            <article key={item.id} className="ds-card p-5 flex flex-col justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <span
                    className={`inline-flex items-center gap-1 border px-2 py-0.5 font-mono-ds text-xs font-bold rounded-ds ${TIER_STYLES[item.tier]}`}
                  >
                    <Award className="h-3 w-3" />
                    {item.tier}
                  </span>
                  <span className="font-mono-ds text-xs text-ds-text-muted">{item.date}</span>
                </div>
                <h3 className="font-mono-ds text-sm font-bold text-ds-text mb-1">{item.title}</h3>
                <p className="font-mono-ds text-xs text-ds-accent mb-2">{item.issuer}</p>
                <p className="text-xs text-ds-text-muted leading-relaxed">{item.detail}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section id="experience" className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="mb-6">
          <p className="font-mono-ds text-xs uppercase tracking-widest text-ds-accent-3 flex items-center gap-2 mb-1">
            <ScrollText className="h-4 w-4" />
            STAGE 05 · QUEST LOG
          </p>
          <h2 className="ds-pixel-title text-base sm:text-2xl text-ds-text">
            EXPERIENCE &amp; EDUCATION
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1.45fr_0.95fr] gap-6 items-start">
          <div className="space-y-5">
            {data.experience.map((exp) => (
              <article key={exp.id} className="ds-card p-6">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <span className="inline-flex items-center gap-2 font-mono-ds text-xs font-bold text-ds-accent">
                    <Briefcase className="h-4 w-4" />
                    {exp.company}
                  </span>
                  <span className="font-mono-ds text-xs font-bold bg-ds-chip border border-ds-border px-2 py-0.5 text-ds-accent-2 rounded-ds">
                    {exp.xpGain}
                  </span>
                </div>
                <h3 className="font-mono-ds text-base font-bold text-ds-text">{exp.role}</h3>
                <p className="font-mono-ds text-xs text-ds-text-muted mb-4">
                  {exp.period} · {exp.client}
                </p>
                <ul className="space-y-2 text-xs sm:text-sm text-ds-text">
                  {exp.highlights.map((line, i) => (
                    <li key={`${exp.id}-hl-${i}`} className="flex items-start gap-2">
                      <span className="text-ds-accent font-mono-ds mt-0.5">▸</span>
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>

          <aside className="space-y-5 lg:sticky lg:top-24">
            {data.education.map((edu, idx) => (
              <article key={`edu-${idx}`} className="ds-card p-6">
                <div className="inline-flex items-center gap-2 font-mono-ds text-xs font-bold text-ds-accent-2 mb-2">
                  <GraduationCap className="h-4 w-4" />
                  EDUCATION
                </div>
                <h3 className="font-mono-ds text-sm font-bold text-ds-text mb-1">{edu.degree}</h3>
                <p className="text-xs text-ds-text-muted mb-3">{edu.institution}</p>
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono-ds text-xs border-t border-ds-border pt-3">
                  <span className="text-ds-text-muted">{edu.period}</span>
                  <span className="font-bold text-ds-accent">{edu.score}</span>
                </div>
              </article>
            ))}
          </aside>
        </div>

        {/* Dedicated full-width How I Work strip (eliminates sidebar void) */}
        {data.howIWork && data.howIWork.length > 0 && (
          <div className="mt-8">
            <h3 className="font-mono-ds text-xs uppercase tracking-widest font-bold text-ds-accent mb-4">
              HOW I WORK
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {data.howIWork.map((principle) => (
                <article key={principle.id} className="ds-card p-5">
                  <span className="inline-block font-mono-ds text-xs font-bold px-2 py-0.5 bg-ds-chip border border-ds-border text-ds-accent-2 rounded-ds mb-2">
                    {principle.code}
                  </span>
                  <h4 className="font-mono-ds text-sm font-bold text-ds-text mb-1.5">
                    {principle.title}
                  </h4>
                  <p className="text-xs sm:text-sm text-ds-text-muted leading-relaxed">
                    {principle.detail}
                  </p>
                </article>
              ))}
            </div>
          </div>
        )}
      </section>
    </>
  );
};
