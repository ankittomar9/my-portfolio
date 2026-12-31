// Silent, cookieless, owner-only analytics wiring — ZERO public counters or cookie popups.
// Supports:
// 1. Cloudflare Web Analytics (VITE_CF_ANALYTICS_TOKEN) -> private Cloudflare dashboard
// 2. Vercel Web Analytics (VITE_VERCEL_ANALYTICS=true)   -> private Vercel dashboard
// 3. Optional FastAPI private hit beacon (VITE_ENABLE_API=true) -> GET /api/v1/admin/metrics

let initialized = false;

export function initPrivateAnalytics(): void {
  if (initialized || typeof window === 'undefined' || typeof document === 'undefined') return;
  initialized = true;

  // 1. Cloudflare Web Analytics beacon (private dashboard, cookieless, bot-resistant)
  const cfToken = import.meta.env.VITE_CF_ANALYTICS_TOKEN?.trim();
  if (cfToken && /^[A-Za-z0-9_-]{8,128}$/.test(cfToken)) {
    const script = document.createElement('script');
    script.defer = true;
    script.src = 'https://static.cloudflareinsights.com/beacon.min.js';
    script.setAttribute('data-cf-beacon', JSON.stringify({ token: cfToken }));
    document.head.appendChild(script);
  }

  // 2. Vercel Web Analytics (private Vercel dashboard, cookieless)
  if (import.meta.env.VITE_VERCEL_ANALYTICS === 'true') {
    const script = document.createElement('script');
    script.defer = true;
    script.src = '/_vercel/insights/script.js';
    document.head.appendChild(script);
  }
}

export function reportPrivateHit(path = '/'): void {
  if (typeof window === 'undefined') return;
  if (import.meta.env.VITE_ENABLE_API !== 'true') return;

  const payload = JSON.stringify({
    path: path.slice(0, 120),
    referrer: (document.referrer || '').slice(0, 300),
  });

  try {
    if (navigator.sendBeacon) {
      const blob = new Blob([payload], { type: 'application/json' });
      navigator.sendBeacon('/api/v1/hit', blob);
      return;
    }
    void fetch('/api/v1/hit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: payload,
      keepalive: true,
    });
  } catch {
    // Analytics must never interrupt UX.
  }
}
