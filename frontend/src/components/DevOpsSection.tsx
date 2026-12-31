import React from 'react';
import { Activity, GitBranch, Lock, ServerCog, ShieldCheck, Workflow } from 'lucide-react';
import { usePortfolio } from '@/context/PortfolioContext';
import { isSafeUrl } from '@/lib/commandEngine';

const PIPELINE_STAGES = [
  {
    step: '01',
    title: 'Git Push / PR',
    detail: 'Branch-hygiene enforced (G9): feature branches cut from master, zero direct commits.',
    icon: GitBranch,
  },
  {
    step: '02',
    title: 'Automated Gates',
    detail: 'GitHub Actions (mirrored in Jenkinsfile) runs Vitest, pytest, Vite build, hex purge & G5 secret scan.',
    icon: ShieldCheck,
  },
  {
    step: '03',
    title: 'Terraform IaC',
    detail: 'Validates Vercel project config + optional Cloudflare DNS & bot rate-limit WAF rules.',
    icon: ServerCog,
  },
  {
    step: '04',
    title: 'Zero-Cost Auto-Deploy',
    detail: 'Instant production rollout to Vercel Hobby ($0/mo) with preview URLs on every PR.',
    icon: Workflow,
  },
  {
    step: '05',
    title: 'Private Analytics',
    detail: 'Cookieless owner-only dashboards (Cloudflare / Vercel) + token-gated FastAPI bot-filtered metrics.',
    icon: Activity,
  },
];

export const DevOpsSection: React.FC = () => {
  const { data } = usePortfolio();
  const safeRepo = isSafeUrl(data.social.github, false)
    ? `${data.social.github.replace(/\/$/, '')}/my-portfolio`
    : '';

  return (
    <section id="devops" className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div>
          <p className="font-mono-ds text-xs uppercase tracking-widest text-ds-accent flex items-center gap-2 mb-1">
            <Workflow className="h-4 w-4" />
            BONUS STAGE · PRODUCTION ENGINEERING
          </p>
          <h2 className="ds-pixel-title text-lg sm:text-2xl text-ds-text">
            HOW THIS SITE DEPLOYS (CI/CD)
          </h2>
        </div>
        <div className="inline-flex items-center gap-2 border border-ds-border bg-ds-chip px-3 py-1 font-mono-ds text-[11px] text-ds-accent-2 rounded-ds">
          <Lock className="h-3.5 w-3.5" />
          $0/MO · NO PUBLIC HIT COUNTER
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-5">
        {PIPELINE_STAGES.map((stage) => {
          const Icon = stage.icon;
          return (
            <article key={stage.step} className="ds-card p-4 flex flex-col gap-2.5">
              <div className="flex items-center justify-between">
                <span className="font-mono-ds text-[10px] font-bold px-2 py-0.5 bg-ds-chip border border-ds-border text-ds-accent rounded-ds">
                  STEP {stage.step}
                </span>
                <Icon className="h-4 w-4 text-ds-accent-2" />
              </div>
              <h3 className="font-mono-ds text-xs font-bold text-ds-text">{stage.title}</h3>
              <p className="text-xs text-ds-text-muted leading-relaxed">{stage.detail}</p>
            </article>
          );
        })}
      </div>

      <div className="ds-card p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1 max-w-3xl">
          <p className="font-mono-ds text-xs font-bold text-ds-text">
            FULL DEVOPS STACK: <span className="text-ds-accent">.github/workflows/ci-cd.yml</span> ·{' '}
            <span className="text-ds-accent-2">Jenkinsfile</span> ·{' '}
            <span className="text-ds-accent-3">infra/terraform/</span>
          </p>
          <p className="text-xs text-ds-text-muted leading-relaxed">
            Every commit updates the live site automatically via GitHub Actions → Vercel Hobby ($0/mo), while{' '}
            <code className="text-ds-text">Jenkinsfile</code> mirrors the identical stages for enterprise environments and{' '}
            <code className="text-ds-text">GET /api/v1/admin/metrics</code> stays fail-closed (HTTP 403) with bot filtering and salted daily visitor hashes — zero raw IPs stored.
          </p>
        </div>
        {safeRepo && (
          <a
            href={safeRepo}
            target="_blank"
            rel="noreferrer"
            className="ds-btn-ghost px-3.5 py-2 font-mono-ds text-xs font-bold"
          >
            INSPECT PIPELINE →
          </a>
        )}
      </div>
    </section>
  );
};
