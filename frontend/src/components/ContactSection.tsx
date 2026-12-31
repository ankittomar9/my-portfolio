import React, { useState } from 'react';
import { ArrowUpRight, Copy, Github, Linkedin, Mail, Radio, Send } from 'lucide-react';
import { usePortfolio } from '@/context/PortfolioContext';
import { isSafeUrl } from '@/lib/commandEngine';

type FeedbackKind = 'ok' | 'warn' | 'err';

export const ContactSection: React.FC = () => {
  const { data, backendMode, webhookConfigured, showToast } = usePortfolio();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState(''); // honeypot
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: FeedbackKind; text: string } | null>(null);

  const safeGithub = isSafeUrl(data.social.github, false) ? data.social.github : '';
  const safeLinkedin = isSafeUrl(data.social.linkedin, false) ? data.social.linkedin : '';
  const canSubmitServer = backendMode === 'FASTAPI_LIVE' && webhookConfigured;

  const buildMailtoHref = () => {
    const subject = `Portfolio inquiry from ${name.trim() || 'Visitor'}`;
    const body = `${message.trim() || 'Hi Ankit,'}\n\n— ${name.trim() || 'Visitor'} (${email.trim() || 'no email provided'})`;
    return `mailto:${data.meta.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(data.meta.email);
      showToast(`Copied email: ${data.meta.email}`);
    } catch {
      showToast(`Email: ${data.meta.email}`);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    if (!name.trim() || !email.trim() || !message.trim()) {
      setFeedback({ kind: 'err', text: 'Please fill in your name, email, and message.' });
      return;
    }

    // A7: In e-mail mode (static or no webhook), open the visitor's mail client with sender details intact.
    if (!canSubmitServer) {
      window.location.href = buildMailtoHref();
      setFeedback({
        kind: 'warn',
        text: 'Opened your email client with the message pre-filled. Your draft has been kept here.',
      });
      return;
    }

    setSending(true);
    try {
      const res = await fetch('/api/v1/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          message: message.trim(),
          website,
        }),
      });
      const body = (await res.json()) as { status?: string; detail?: string };
      if (!res.ok) {
        setFeedback({
          kind: res.status === 502 ? 'warn' : 'err',
          text: body.detail ?? 'Message could not be delivered. Please use email directly.',
        });
        return;
      }

      if (body.status === 'DELIVERED_WEBHOOK' || body.status === 'SAVED_LOCAL') {
        setFeedback({
          kind: 'ok',
          text: body.detail ?? 'Message sent successfully. Thank you for reaching out.',
        });
        setName('');
        setEmail('');
        setMessage('');
        setWebsite('');
      } else {
        // A7: Never clear the form or show success green for NOT_CONFIGURED / non-delivery statuses.
        setFeedback({
          kind: 'warn',
          text: body.detail ?? 'Direct email delivery is active. Your message was kept below.',
        });
      }
    } catch {
      setFeedback({
        kind: 'warn',
        text: `Could not reach the message relay. Please email ${data.meta.email} directly.`,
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
        <h2 className="ds-pixel-title text-base sm:text-2xl text-ds-text">CONNECT &amp; COLLAB</h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.2fr] gap-6 items-start">
        <div className="ds-card p-6">
          <h3 className="font-mono-ds text-sm font-bold text-ds-text mb-2">DIRECT LINKS</h3>
          <p className="text-xs sm:text-sm text-ds-text-muted mb-5 leading-relaxed">
            Direct links to my GitHub, LinkedIn and e-mail.
          </p>
          <div className="space-y-3">
            <a
              href={safeGithub || '#contact'}
              target="_blank"
              rel="noreferrer"
              className="ds-btn-ghost flex items-center justify-between px-4 py-3 text-xs font-bold min-h-11"
            >
              <span className="flex items-center gap-2.5">
                <Github className="h-4 w-4 text-ds-accent" />
                GitHub · ankittomar9
              </span>
              <ArrowUpRight className="h-4 w-4 text-ds-text-muted" />
            </a>
            <a
              href={safeLinkedin || '#contact'}
              target="_blank"
              rel="noreferrer"
              className="ds-btn-ghost flex items-center justify-between px-4 py-3 text-xs font-bold min-h-11"
            >
              <span className="flex items-center gap-2.5">
                <Linkedin className="h-4 w-4 text-ds-accent-2" />
                LinkedIn Profile
              </span>
              <ArrowUpRight className="h-4 w-4 text-ds-text-muted" />
            </a>
            <a
              href={`mailto:${data.meta.email}?subject=Portfolio%20Inquiry`}
              className="ds-btn-ghost flex items-center justify-between px-4 py-3 text-xs font-bold min-h-11"
            >
              <span className="flex items-center gap-2.5 break-all">
                <Mail className="h-4 w-4 text-ds-accent-3 shrink-0" />
                {data.meta.email}
              </span>
              <ArrowUpRight className="h-4 w-4 text-ds-text-muted shrink-0" />
            </a>
            <button
              type="button"
              onClick={handleCopyEmail}
              className="ds-btn-ghost w-full flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-bold min-h-11"
            >
              <Copy className="h-3.5 w-3.5 text-ds-accent" />
              COPY EMAIL ADDRESS
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="ds-card p-6 space-y-4">
          <div className="border-b border-ds-border pb-3">
            <h3 className="font-mono-ds text-sm font-bold text-ds-text">SEND MESSAGE</h3>
            {!canSubmitServer && (
              <p className="text-xs text-ds-text-muted mt-1">
                E-mail mode: submitting opens your default mail client with your message pre-filled.
              </p>
            )}
          </div>

          {/* Honeypot field hidden from human users */}
          <div className="hidden" aria-hidden="true">
            <label>
              Website
              <input
                type="text"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block font-mono-ds text-xs text-ds-text-muted">
              NAME
              <input
                type="text"
                required
                maxLength={100}
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Recruiter / Engineer"
                className="mt-1.5 w-full border-2 border-ds-border bg-ds-bg-alt px-3 py-2 text-sm text-ds-text rounded-ds focus:border-ds-accent"
              />
            </label>
            <label className="block font-mono-ds text-xs text-ds-text-muted">
              EMAIL ADDRESS
              <input
                type="email"
                required
                maxLength={150}
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                className="mt-1.5 w-full border-2 border-ds-border bg-ds-bg-alt px-3 py-2 text-sm text-ds-text rounded-ds focus:border-ds-accent"
              />
            </label>
          </div>

          <label className="block font-mono-ds text-xs text-ds-text-muted">
            MESSAGE
            <textarea
              rows={4}
              required
              maxLength={2000}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Tell me about the role, project, or collaboration..."
              className="mt-1.5 w-full border-2 border-ds-border bg-ds-bg-alt px-3 py-2 text-sm text-ds-text rounded-ds focus:border-ds-accent resize-y"
            />
          </label>

          {feedback && (
            <div
              role="status"
              className={`border-2 px-3 py-2 font-mono-ds text-xs rounded-ds ${
                feedback.kind === 'ok'
                  ? 'border-ds-ok bg-ds-chip text-ds-ok'
                  : feedback.kind === 'warn'
                    ? 'border-ds-accent-2 bg-ds-chip text-ds-accent-2'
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
              className="ds-btn-primary inline-flex items-center gap-2 px-4 py-2.5 text-xs min-h-11 disabled:opacity-60"
            >
              {canSubmitServer ? (
                <Send className="h-3.5 w-3.5" />
              ) : (
                <Mail className="h-3.5 w-3.5" />
              )}
              {sending
                ? 'SENDING...'
                : canSubmitServer
                  ? 'SEND MESSAGE'
                  : 'COMPOSE IN EMAIL CLIENT'}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
};
