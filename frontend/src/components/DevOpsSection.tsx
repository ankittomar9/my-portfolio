import React from 'react';
import { Activity, GitBranch, Lock, ServerCog, ShieldCheck, Workflow } from 'lucide-react';
import { usePortfolio } from '@/context/PortfolioContext';
import { isSafeUrl } from '@/lib/commandEngine';

const PIPELINE_STAGES = [
  {
    step: '01',
    title: 'Feature Branch & PR',
    detail: 'Isolated feature branches with code review before merge — no direct commits to main.',
    icon: GitBranch,
  },
  {
    step: '02',
    title: 'Automated Gates',
    detail:
      'GitHub Actions runs frontend and backend tests, the production build, a design-token lint and a secret scan on every push.',
    icon: ShieldCheck,
  },
  {
    step: '03',
    title: 'Terraform IaC',
    detail:
      'Validates Vercel project config plus optional Cloudflare DNS and bot rate-limiting WAF rules.',
    icon: ServerCog,
  },
  {
    step: '04',
    title: 'Zero-Cost Deployment',
    detail:
      'Vercel Hobby ($0/mo) serves the SPA and FastAPI serverless API once repository secrets are connected.',
    icon: Workflow,
  },
  {
    step: '05',
    title: 'Private Analytics',
    detail:
      'Cookieless owner-only dashboards (Cloudflare / Vercel) plus token-gated, bot-filtered FastAPI metrics.',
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
          <h2 className="ds-pixel-title text-base sm:text-2xl text-ds-text">
            HOW THIS SITE DEPLOYS (CI/CD)
          </h2>
        </div>
        <div className="inline-flex items-center gap-2 border border-ds-border bg-ds-chip px-3 py-1 font-mono-ds text-xs text-ds-accent-2 rounded-ds">
          <Lock className="h-3.5 w-3.5" />
          AUTOMATED CI/CD · PRIVATE ANALYTICS
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-5">
        {PIPELINE_STAGES.map((stage) => {
          const Icon = stage.icon;
          return (
            <article key={stage.step} className="ds-card p-4 flex flex-col gap-2.5">
              <div className="flex items-center justify-between">
                <span className="font-mono-ds text-xs font-bold px-2 py-0.5 bg-ds-chip border border-ds-border text-ds-accent rounded-ds">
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

      <div className="grid grid-cols-1 lg:grid-cols-[1.4fr_1fr] items-start gap-5">
        <div className="ds-card p-5 flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <p className="font-mono-ds text-xs font-bold text-ds-text">
              INFRASTRUCTURE FILES:{' '}
              <span className="text-ds-accent">.github/workflows/ci-cd.yml</span> ·{' '}
              <span className="text-ds-accent-2">Jenkinsfile</span> ·{' '}
              <span className="text-ds-accent-3">infra/terraform/</span>
            </p>
            <p className="text-xs sm:text-sm text-ds-text-muted leading-relaxed">
              Every push runs automated build, test, lint, design-token, and secret-scanning checks
              via GitHub Actions (mirrored in <code className="text-ds-text">Jenkinsfile</code> for
              enterprise runners). Live production deploys run automatically once Vercel credentials
              are connected ($0/mo Hobby tier).
            </p>
          </div>
          {safeRepo && (
            <div>
              <a
                href={safeRepo}
                target="_blank"
                rel="noreferrer"
                className="ds-btn-ghost inline-flex items-center px-3.5 py-2 font-mono-ds text-xs font-bold min-h-11"
              >
                INSPECT PIPELINE →
              </a>
            </div>
          )}
        </div>

        <article className="ds-card p-5">
          <h3 className="font-mono-ds text-xs font-bold text-ds-accent uppercase mb-3">
            Site changelog
          </h3>
          <div className="space-y-3">
            {data.changelog.slice(0, 3).map((entry, idx) => (
              <div key={`cl-${idx}`} className="border-l-2 border-ds-border-strong pl-3">
                <div className="font-mono-ds text-xs font-bold text-ds-accent-2">
                  {entry.version} · {entry.date}
                </div>
                <p className="text-xs text-ds-text-muted mt-0.5 leading-relaxed">{entry.note}</p>
              </div>
            ))}
          </div>
        </article>
      </div>
    </section>
  );
};
