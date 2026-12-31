import React, { useState } from 'react';
import { ArrowUpRight, Github, Linkedin, Mail, Radio, Send } from 'lucide-react';
import { usePortfolio } from '@/context/PortfolioContext';
import { isSafeUrl } from '@/lib/commandEngine';

export const ContactSection: React.FC = () => {
  const { data, backendMode } = usePortfolio();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const safeGithub = isSafeUrl(data.social.github, false) ? data.social.github : '';
  const safeLinkedin = isSafeUrl(data.social.linkedin, false) ? data.social.linkedin : '';

  const githubHref = backendMode === 'FASTAPI_LIVE' ? '/go/github' : safeGithub || '#contact';
  const linkedinHref = backendMode === 'FASTAPI_LIVE' ? '/go/linkedin' : safeLinkedin || '#contact';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    if (!name.trim() || !email.trim() || !message.trim()) {
      setFeedback({ ok: false, text: 'All fields are required to transmit your message.' });
      return;
    }

    if (backendMode !== 'FASTAPI_LIVE') {
      setFeedback({
        ok: true,
        text: `Static $0 mode active — backend API is not connected here. Click "OPEN EMAIL CLIENT" to send directly to ${data.meta.email}.`,
      });
      return;
    }

    setSending(true);
    try {
      const res = await fetch('/api/v1/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim(), email: email.trim(), message: message.trim() }),
      });
      const body = (await res.json()) as { status?: string; detail?: string };
      if (!res.ok) {
        setFeedback({ ok: false, text: body.detail ?? 'Message rejected by server validation.' });
      } else {
        setFeedback({
          ok: true,
          text: `TRANSMISSION STATUS: ${body.status ?? 'RECEIVED'} — ${body.detail ?? 'Thank you for reaching out.'}`,
        });
        setName('');
        setEmail('');
        setMessage('');
      }
    } catch {
      setFeedback({
        ok: false,
        text: `Could not reach FastAPI backend. Please email ${data.meta.email} directly.`,
      });
    } finally {
      setSending(false);
    }
  };

  return (
    <section id="contact" className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <div className="mb-6">
        <p className="font-mono-ds text-xs uppercase tracking-widest text-ds-accent flex items-center gap-2 mb-1">
          <Radio className="h-4 w-4" />
          FINAL STAGE · TRANSMISSION LINK
        </p>
        <h2 className="ds-pixel-title text-lg sm:text-2xl text-ds-text">CONNECT &amp; COLLAB</h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.2fr] gap-6">
        <div className="space-y-4">
          <div className="ds-card p-6">
            <h3 className="font-mono-ds text-sm font-bold text-ds-text mb-2">DIRECT WARP LINKS</h3>
            <p className="text-xs text-ds-text-muted mb-5 leading-relaxed">
              Fast redirects powered by FastAPI <code className="text-ds-accent">/go/*</code> when online, or direct verified HTTPS links in zero-cost static mode.
            </p>
            <div className="space-y-3">
              <a
                href={githubHref}
                target="_blank"
                rel="noreferrer"
                className="ds-btn-ghost flex items-center justify-between px-4 py-3 text-xs font-bold"
              >
                <span className="flex items-center gap-2.5">
                  <Github className="h-4 w-4 text-ds-accent" />
                  GitHub · ankittomar9
                </span>
                <ArrowUpRight className="h-4 w-4 text-ds-text-muted" />
              </a>
              <a
                href={linkedinHref}
                target="_blank"
                rel="noreferrer"
                className="ds-btn-ghost flex items-center justify-between px-4 py-3 text-xs font-bold"
              >
                <span className="flex items-center gap-2.5">
                  <Linkedin className="h-4 w-4 text-ds-accent-2" />
                  LinkedIn Profile
                </span>
                <ArrowUpRight className="h-4 w-4 text-ds-text-muted" />
              </a>
              <a
                href={`mailto:${data.meta.email}?subject=Portfolio%20Inquiry`}
                className="ds-btn-ghost flex items-center justify-between px-4 py-3 text-xs font-bold"
              >
                <span className="flex items-center gap-2.5">
                  <Mail className="h-4 w-4 text-ds-accent-3" />
                  {data.meta.email}
                </span>
                <ArrowUpRight className="h-4 w-4 text-ds-text-muted" />
              </a>
            </div>
          </div>

          <div className="ds-card p-5 font-mono-ds text-xs text-ds-text-muted">
            <div className="text-ds-accent-2 font-bold mb-1">UPDATE LINKS IN 1 COMMAND</div>
            <code>set social.linkedin &quot;https://linkedin.com/in/your-handle&quot;</code>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="ds-card p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-ds-border pb-3">
            <h3 className="font-mono-ds text-sm font-bold text-ds-text">SEND MESSAGE</h3>
            <span className="font-mono-ds text-[10px] px-2 py-0.5 bg-ds-chip border border-ds-border rounded-ds text-ds-text-muted">
              {backendMode === 'FASTAPI_LIVE' ? 'FASTAPI /api/v1/contact' : 'STATIC FALLBACK'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block font-mono-ds text-xs text-ds-text-muted">
              PLAYER NAME
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Recruiter / Engineer"
                className="mt-1.5 w-full border-2 border-ds-border bg-ds-bg-alt px-3 py-2 text-sm text-ds-text rounded-ds focus:outline-none focus:border-ds-accent"
              />
            </label>
            <label className="block font-mono-ds text-xs text-ds-text-muted">
              EMAIL ADDRESS
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                className="mt-1.5 w-full border-2 border-ds-border bg-ds-bg-alt px-3 py-2 text-sm text-ds-text rounded-ds focus:outline-none focus:border-ds-accent"
              />
            </label>
          </div>

          <label className="block font-mono-ds text-xs text-ds-text-muted">
            QUEST BRIEF / MESSAGE
            <textarea
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Tell me about the role, project, or collaboration..."
              className="mt-1.5 w-full border-2 border-ds-border bg-ds-bg-alt px-3 py-2 text-sm text-ds-text rounded-ds focus:outline-none focus:border-ds-accent resize-y"
            />
          </label>

          {feedback && (
            <div
              role="status"
              className={`border-2 px-3 py-2 font-mono-ds text-xs rounded-ds ${
                feedback.ok
                  ? 'border-ds-ok bg-ds-chip text-ds-ok'
                  : 'border-ds-danger bg-ds-bg-alt text-ds-danger'
              }`}
            >
              {feedback.text}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={sending}
              className="ds-btn-primary inline-flex items-center gap-2 px-4 py-2.5 text-xs disabled:opacity-60"
            >
              <Send className="h-3.5 w-3.5" />
              {sending ? 'TRANSMITTING...' : 'TRANSMIT MESSAGE'}
            </button>
            <a
              href={`mailto:${data.meta.email}?subject=${encodeURIComponent(
                `Hello Ankit from ${name || 'Portfolio Visitor'}`
              )}&body=${encodeURIComponent(message)}`}
              className="ds-btn-ghost inline-flex items-center gap-2 px-4 py-2.5 text-xs"
            >
              OPEN EMAIL CLIENT
            </a>
          </div>
        </form>
      </div>
    </section>
  );
};
