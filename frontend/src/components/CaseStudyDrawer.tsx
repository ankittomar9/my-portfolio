import React, { useCallback } from 'react';
import { ExternalLink, Layers, X } from 'lucide-react';
import type { BossProject } from '@/types/portfolio';
import { isSafeUrl } from '@/lib/commandEngine';
import { useDialogFocus } from '@/lib/useDialogFocus';

interface CaseStudyDrawerProps {
  project: BossProject | null;
  onClose: () => void;
}

const InterviewOsDiagram: React.FC = () => (
  <svg
    viewBox="0 0 680 185"
    className="w-full h-auto border border-ds-border bg-ds-bg rounded-ds"
    role="img"
    aria-label="AI Interview OS microservices architecture diagram"
  >
    <defs>
      <marker
        id="arr-ios"
        viewBox="0 0 10 10"
        refX="8"
        refY="5"
        markerWidth="6"
        markerHeight="6"
        orient="auto"
      >
        <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--ds-accent)" />
      </marker>
    </defs>
    {/* Client */}
    <rect
      x="16"
      y="64"
      width="110"
      height="54"
      rx="4"
      fill="var(--ds-surface)"
      stroke="var(--ds-accent)"
      strokeWidth="2"
    />
    <text
      x="71"
      y="88"
      textAnchor="middle"
      fill="var(--ds-text)"
      fontSize="11"
      fontFamily="monospace"
      fontWeight="700"
    >
      React 19
    </text>
    <text
      x="71"
      y="104"
      textAnchor="middle"
      fill="var(--ds-text-muted)"
      fontSize="9.5"
      fontFamily="monospace"
    >
      Monaco + Flow
    </text>
    {/* Gateway */}
    <rect
      x="162"
      y="64"
      width="118"
      height="54"
      rx="4"
      fill="var(--ds-surface)"
      stroke="var(--ds-accent-2)"
      strokeWidth="2"
    />
    <text
      x="221"
      y="88"
      textAnchor="middle"
      fill="var(--ds-text)"
      fontSize="11"
      fontFamily="monospace"
      fontWeight="700"
    >
      API Gateway
    </text>
    <text
      x="221"
      y="104"
      textAnchor="middle"
      fill="var(--ds-text-muted)"
      fontSize="9.5"
      fontFamily="monospace"
    >
      Spring Cloud
    </text>
    {/* Orchestrator */}
    <rect
      x="318"
      y="18"
      width="150"
      height="44"
      rx="4"
      fill="var(--ds-chip)"
      stroke="var(--ds-accent)"
      strokeWidth="1.5"
    />
    <text
      x="393"
      y="38"
      textAnchor="middle"
      fill="var(--ds-text)"
      fontSize="10.5"
      fontFamily="monospace"
      fontWeight="700"
    >
      AI Orchestrator
    </text>
    <text
      x="393"
      y="52"
      textAnchor="middle"
      fill="var(--ds-text-muted)"
      fontSize="9"
      fontFamily="monospace"
    >
      3-LLM Failover
    </text>
    {/* Sandboxes */}
    <rect
      x="318"
      y="72"
      width="150"
      height="44"
      rx="4"
      fill="var(--ds-chip)"
      stroke="var(--ds-accent-2)"
      strokeWidth="1.5"
    />
    <text
      x="393"
      y="92"
      textAnchor="middle"
      fill="var(--ds-text)"
      fontSize="10.5"
      fontFamily="monospace"
      fontWeight="700"
    >
      Sandboxes
    </text>
    <text
      x="393"
      y="106"
      textAnchor="middle"
      fill="var(--ds-text-muted)"
      fontSize="9"
      fontFamily="monospace"
    >
      Judge0 / Offline Maven
    </text>
    {/* Proctor + Eval */}
    <rect
      x="318"
      y="126"
      width="150"
      height="44"
      rx="4"
      fill="var(--ds-chip)"
      stroke="var(--ds-accent-3)"
      strokeWidth="1.5"
    />
    <text
      x="393"
      y="146"
      textAnchor="middle"
      fill="var(--ds-text)"
      fontSize="10.5"
      fontFamily="monospace"
      fontWeight="700"
    >
      Proctor + Eval
    </text>
    <text
      x="393"
      y="160"
      textAnchor="middle"
      fill="var(--ds-text-muted)"
      fontSize="9"
      fontFamily="monospace"
    >
      Whisper + AutoVault
    </text>
    {/* Storage + Obs */}
    <rect
      x="510"
      y="32"
      width="150"
      height="52"
      rx="4"
      fill="var(--ds-surface)"
      stroke="var(--ds-border-strong)"
      strokeWidth="1.5"
    />
    <text
      x="585"
      y="55"
      textAnchor="middle"
      fill="var(--ds-text)"
      fontSize="10.5"
      fontFamily="monospace"
      fontWeight="700"
    >
      PG + MongoDB
    </text>
    <text
      x="585"
      y="71"
      textAnchor="middle"
      fill="var(--ds-text-muted)"
      fontSize="9"
      fontFamily="monospace"
    >
      Ledgers + GridFS
    </text>
    <rect
      x="510"
      y="102"
      width="150"
      height="52"
      rx="4"
      fill="var(--ds-surface)"
      stroke="var(--ds-accent-2)"
      strokeWidth="1.5"
    />
    <text
      x="585"
      y="125"
      textAnchor="middle"
      fill="var(--ds-text)"
      fontSize="10.5"
      fontFamily="monospace"
      fontWeight="700"
    >
      Observability
    </text>
    <text
      x="585"
      y="141"
      textAnchor="middle"
      fill="var(--ds-text-muted)"
      fontSize="9"
      fontFamily="monospace"
    >
      Prom / Grafana / Loki
    </text>
    {/* Connectors */}
    <line
      x1="126"
      y1="91"
      x2="158"
      y2="91"
      stroke="var(--ds-accent)"
      strokeWidth="2"
      markerEnd="url(#arr-ios)"
    />
    <line
      x1="280"
      y1="80"
      x2="314"
      y2="42"
      stroke="var(--ds-accent)"
      strokeWidth="1.5"
      markerEnd="url(#arr-ios)"
    />
    <line
      x1="280"
      y1="91"
      x2="314"
      y2="94"
      stroke="var(--ds-accent)"
      strokeWidth="1.5"
      markerEnd="url(#arr-ios)"
    />
    <line
      x1="280"
      y1="102"
      x2="314"
      y2="146"
      stroke="var(--ds-accent)"
      strokeWidth="1.5"
      markerEnd="url(#arr-ios)"
    />
    <line
      x1="468"
      y1="44"
      x2="506"
      y2="54"
      stroke="var(--ds-accent)"
      strokeWidth="1.5"
      markerEnd="url(#arr-ios)"
    />
    <line
      x1="468"
      y1="94"
      x2="506"
      y2="62"
      stroke="var(--ds-accent)"
      strokeWidth="1.5"
      markerEnd="url(#arr-ios)"
    />
    <line
      x1="468"
      y1="146"
      x2="506"
      y2="128"
      stroke="var(--ds-accent)"
      strokeWidth="1.5"
      markerEnd="url(#arr-ios)"
    />
  </svg>
);

const GateLmsDiagram: React.FC = () => (
  <svg
    viewBox="0 0 680 175"
    className="w-full h-auto border border-ds-border bg-ds-bg rounded-ds"
    role="img"
    aria-label="GateLMS architecture diagram"
  >
    <defs>
      <marker
        id="arr-gate"
        viewBox="0 0 10 10"
        refX="8"
        refY="5"
        markerWidth="6"
        markerHeight="6"
        orient="auto"
      >
        <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--ds-accent)" />
      </marker>
    </defs>
    <rect
      x="20"
      y="58"
      width="136"
      height="58"
      rx="4"
      fill="var(--ds-surface)"
      stroke="var(--ds-accent)"
      strokeWidth="2"
    />
    <text
      x="88"
      y="83"
      textAnchor="middle"
      fill="var(--ds-text)"
      fontSize="11"
      fontFamily="monospace"
      fontWeight="700"
    >
      React 19 SPA
    </text>
    <text
      x="88"
      y="99"
      textAnchor="middle"
      fill="var(--ds-text-muted)"
      fontSize="9.5"
      fontFamily="monospace"
    >
      4 Themes · KaTeX
    </text>

    <rect
      x="200"
      y="58"
      width="144"
      height="58"
      rx="4"
      fill="var(--ds-surface)"
      stroke="var(--ds-accent-2)"
      strokeWidth="2"
    />
    <text
      x="272"
      y="83"
      textAnchor="middle"
      fill="var(--ds-text)"
      fontSize="11"
      fontFamily="monospace"
      fontWeight="700"
    >
      Spring Boot API
    </text>
    <text
      x="272"
      y="99"
      textAnchor="middle"
      fill="var(--ds-text-muted)"
      fontSize="9.5"
      fontFamily="monospace"
    >
      Java 21 · /api/v1
    </text>

    <rect
      x="392"
      y="20"
      width="132"
      height="50"
      rx="4"
      fill="var(--ds-chip)"
      stroke="var(--ds-border-strong)"
      strokeWidth="1.5"
    />
    <text
      x="458"
      y="42"
      textAnchor="middle"
      fill="var(--ds-text)"
      fontSize="10.5"
      fontFamily="monospace"
      fontWeight="700"
    >
      Scoring Engine
    </text>
    <text
      x="458"
      y="57"
      textAnchor="middle"
      fill="var(--ds-text-muted)"
      fontSize="9"
      fontFamily="monospace"
    >
      MCQ / MSQ / NAT
    </text>

    <rect
      x="392"
      y="98"
      width="132"
      height="50"
      rx="4"
      fill="var(--ds-chip)"
      stroke="var(--ds-accent-3)"
      strokeWidth="1.5"
    />
    <text
      x="458"
      y="120"
      textAnchor="middle"
      fill="var(--ds-text)"
      fontSize="10.5"
      fontFamily="monospace"
      fontWeight="700"
    >
      AI Studio BYOK
    </text>
    <text
      x="458"
      y="135"
      textAnchor="middle"
      fill="var(--ds-text-muted)"
      fontSize="9"
      fontFamily="monospace"
    >
      Gemini / OpenAI
    </text>

    <rect
      x="556"
      y="58"
      width="108"
      height="58"
      rx="4"
      fill="var(--ds-surface)"
      stroke="var(--ds-accent)"
      strokeWidth="1.5"
    />
    <text
      x="610"
      y="83"
      textAnchor="middle"
      fill="var(--ds-text)"
      fontSize="10.5"
      fontFamily="monospace"
      fontWeight="700"
    >
      PostgreSQL
    </text>
    <text
      x="610"
      y="99"
      textAnchor="middle"
      fill="var(--ds-text-muted)"
      fontSize="9"
      fontFamily="monospace"
    >
      Flyway SQL
    </text>

    <line
      x1="156"
      y1="87"
      x2="196"
      y2="87"
      stroke="var(--ds-accent)"
      strokeWidth="2"
      markerEnd="url(#arr-gate)"
    />
    <line
      x1="344"
      y1="76"
      x2="388"
      y2="48"
      stroke="var(--ds-accent)"
      strokeWidth="1.5"
      markerEnd="url(#arr-gate)"
    />
    <line
      x1="344"
      y1="98"
      x2="388"
      y2="122"
      stroke="var(--ds-accent)"
      strokeWidth="1.5"
      markerEnd="url(#arr-gate)"
    />
    <line
      x1="524"
      y1="48"
      x2="552"
      y2="76"
      stroke="var(--ds-accent)"
      strokeWidth="1.5"
      markerEnd="url(#arr-gate)"
    />
    <line
      x1="524"
      y1="122"
      x2="552"
      y2="98"
      stroke="var(--ds-accent)"
      strokeWidth="1.5"
      markerEnd="url(#arr-gate)"
    />
  </svg>
);

export const CaseStudyDrawer: React.FC<CaseStudyDrawerProps> = ({ project, onClose }) => {
  const handleClose = useCallback(() => onClose(), [onClose]);
  const dialogRef = useDialogFocus(Boolean(project), handleClose);

  if (!project || !project.caseStudy) return null;
  const safeRepo = isSafeUrl(project.repoUrl, false) ? project.repoUrl : '';
  const safeDemo = isSafeUrl(project.demoUrl, false) ? project.demoUrl : '';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="case-study-title"
    >
      <button
        type="button"
        aria-label="Close architecture dossier backdrop"
        onClick={handleClose}
        tabIndex={-1}
        className="fixed inset-0 bg-ds-scrim backdrop-blur-sm border-0 cursor-default"
      />
      <div
        ref={dialogRef}
        className="relative z-10 ds-card-featured h-full w-full max-w-2xl overflow-y-auto p-6 sm:p-8 flex flex-col gap-6 rounded-none border-y-0 border-r-0"
      >
        <div className="flex items-start justify-between gap-4 border-b-2 border-ds-border pb-4">
          <div>
            <p className="font-mono-ds text-xs font-bold text-ds-accent-2 flex items-center gap-1.5 mb-1">
              <Layers className="h-4 w-4" />
              {project.code} · ARCHITECTURE DOSSIER
            </p>
            <h3 id="case-study-title" className="ds-pixel-title text-base sm:text-lg text-ds-text">
              {project.title}
            </h3>
          </div>
          <button
            type="button"
            data-autofocus="true"
            onClick={handleClose}
            aria-label="Close architecture dossier"
            className="ds-btn-ghost p-2 min-h-11 min-w-11 flex items-center justify-center"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div>
          <p className="font-mono-ds text-xs font-bold text-ds-accent mb-2">SYSTEM DIAGRAM</p>
          {project.caseStudy.diagramKind === 'interview-os' ? (
            <InterviewOsDiagram />
          ) : (
            <GateLmsDiagram />
          )}
        </div>

        <div className="grid grid-cols-1 gap-4">
          <div className="border border-ds-border bg-ds-bg-alt p-4 rounded-ds">
            <h4 className="font-mono-ds text-xs font-bold text-ds-accent-3 mb-1">PROBLEM</h4>
            <p className="text-sm text-ds-text leading-relaxed">{project.caseStudy.problem}</p>
          </div>
          <div className="border border-ds-border bg-ds-bg-alt p-4 rounded-ds">
            <h4 className="font-mono-ds text-xs font-bold text-ds-accent mb-1">APPROACH</h4>
            <p className="text-sm text-ds-text leading-relaxed">{project.caseStudy.approach}</p>
          </div>
          <div className="border border-ds-border bg-ds-bg-alt p-4 rounded-ds">
            <h4 className="font-mono-ds text-xs font-bold text-ds-accent-2 mb-1">RESULT</h4>
            <p className="text-sm text-ds-text leading-relaxed">{project.caseStudy.result}</p>
          </div>
        </div>

        <div>
          <h4 className="font-mono-ds text-xs font-bold text-ds-accent mb-2">KEY TRADE-OFFS</h4>
          <ul className="space-y-2 text-sm text-ds-text">
            {project.caseStudy.tradeoffs.map((t, idx) => (
              <li key={`${project.id}-tradeoff-${idx}`} className="flex items-start gap-2">
                <span className="text-ds-accent font-mono-ds">▸</span>
                <span>{t}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-auto flex flex-wrap gap-3 border-t-2 border-ds-border pt-4">
          {safeRepo && (
            <a
              href={safeRepo}
              target="_blank"
              rel="noreferrer"
              className="ds-btn-primary inline-flex items-center gap-1.5 px-4 py-2.5 text-xs"
            >
              VIEW REPOSITORY <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
          {safeDemo && (
            <a
              href={safeDemo}
              target="_blank"
              rel="noreferrer"
              className="ds-btn-ghost inline-flex items-center gap-1.5 px-4 py-2.5 text-xs"
            >
              LIVE DEMO <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
};
