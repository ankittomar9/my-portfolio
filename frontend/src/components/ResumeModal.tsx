import React, { useCallback } from 'react';
import { Download, Printer, X } from 'lucide-react';
import { usePortfolio } from '@/context/PortfolioContext';
import { useDialogFocus } from '@/lib/useDialogFocus';

export const ResumeModal: React.FC = () => {
  const { data, resumeOpen, setResumeOpen } = usePortfolio();
  const handleClose = useCallback(() => setResumeOpen(false), [setResumeOpen]);
  const dialogRef = useDialogFocus(resumeOpen, handleClose);

  if (!resumeOpen) return null;

  return (
    <div
      className="ds-print-resume-overlay fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="resume-modal-title"
    >
      <button
        type="button"
        aria-label="Close resume modal backdrop"
        onClick={handleClose}
        tabIndex={-1}
        className="ds-no-print fixed inset-0 bg-ds-scrim backdrop-blur-sm border-0 cursor-default"
      />
      <div
        ref={dialogRef}
        className="relative z-10 ds-print-resume-sheet ds-card-featured w-full max-w-4xl max-h-[88vh] overflow-y-auto p-6 sm:p-8 space-y-5"
      >
        <div className="ds-no-print flex flex-wrap items-center justify-between gap-3 border-b-2 border-ds-border pb-4">
          <h2 id="resume-modal-title" className="font-mono-ds text-sm font-bold text-ds-accent">
            PRINTABLE RÉSUMÉ (GENERATED FROM PORTFOLIO DATA)
          </h2>
          <div className="flex flex-wrap items-center gap-2">
            <a
              href="/Ankit_Singh_Tomar_Resume.pdf"
              download="Ankit_Singh_Tomar_Resume.pdf"
              className="ds-btn-ghost inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold"
            >
              <Download className="h-3.5 w-3.5 text-ds-accent" />
              DOWNLOAD PDF
            </a>
            <button
              type="button"
              data-autofocus="true"
              onClick={() => window.print()}
              className="ds-btn-primary inline-flex items-center gap-1.5 px-3 py-2 text-xs"
            >
              <Printer className="h-3.5 w-3.5" />
              PRINT / SAVE PDF
            </button>
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close printable resume"
              className="ds-btn-ghost p-2 min-h-10 min-w-10 flex items-center justify-center"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="space-y-4 text-sm">
          <div className="border-b border-ds-border pb-3">
            <h1 className="text-2xl font-bold text-ds-text">{data.meta.playerName}</h1>
            <p className="font-mono-ds text-xs text-ds-accent mt-0.5">{data.meta.title}</p>
            <p className="text-xs text-ds-text-muted mt-1">
              {data.meta.location} · {data.meta.email} · {data.social.linkedin} ·{' '}
              {data.social.github}
            </p>
          </div>

          <section>
            <h3 className="font-mono-ds text-xs font-bold uppercase text-ds-accent-2 mb-1">
              Summary
            </h3>
            <p className="text-xs text-ds-text leading-relaxed">{data.meta.summary}</p>
          </section>

          <section>
            <h3 className="font-mono-ds text-xs font-bold uppercase text-ds-accent-2 mb-2">
              Experience
            </h3>
            <div className="space-y-3">
              {data.experience.map((exp) => (
                <div key={exp.id}>
                  <div className="flex flex-wrap justify-between gap-2 text-xs font-bold text-ds-text">
                    <span>
                      {exp.company} — {exp.role}
                    </span>
                    <span className="font-mono-ds text-ds-text-muted">{exp.period}</span>
                  </div>
                  <p className="text-xs text-ds-text-muted mb-1">{exp.client}</p>
                  <ul className="list-disc pl-5 space-y-1 text-xs text-ds-text">
                    {exp.highlights.map((h, i) => (
                      <li key={`${exp.id}-rh-${i}`}>{h}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h3 className="font-mono-ds text-xs font-bold uppercase text-ds-accent-2 mb-2">
              Flagship Projects
            </h3>
            <div className="space-y-2.5">
              {data.bossProjects.map((p) => (
                <div key={p.id}>
                  <div className="text-xs font-bold text-ds-text">
                    {p.title} — {p.subtitle}
                    {p.repoUrl ? ` (${p.repoUrl})` : ''}
                  </div>
                  <p className="text-xs text-ds-text-muted mt-0.5">{p.summary}</p>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h3 className="font-mono-ds text-xs font-bold uppercase text-ds-accent-2 mb-1">
              Education &amp; Certifications
            </h3>
            {data.education.map((edu, i) => (
              <p key={`edu-r-${i}`} className="text-xs text-ds-text">
                <strong>{edu.degree}</strong> — {edu.institution} ({edu.period}, {edu.score})
              </p>
            ))}
            <p className="text-xs text-ds-text-muted mt-1">
              {data.achievements
                .slice(0, 6)
                .map((a) => `${a.title} (${a.date})`)
                .join(' · ')}
            </p>
          </section>
        </div>
      </div>
    </div>
  );
};
