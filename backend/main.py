"""Hardened FastAPI backend for Ankit Singh Tomar's portfolio.

Security & Honesty Guardrails:
- Strict CORS allowlist (`ALLOWED_ORIGINS`, never wildcard `*`).
- Admin endpoints (`POST /api/v1/portfolio/command`, `GET /api/v1/admin/metrics`) fail closed (403)
  when `PORTFOLIO_ADMIN_TOKEN` is unset or mismatched.
- Strict URL validation (`http://`/`https://` require valid hostname; `mailto:` requires email).
- Explicit field allowlists + `meta.email` validation on command edits.
- Per-IP sliding-window rate limits (contact: 5/min, hit: 30/min) + contact honeypot field.
  Note: in-memory counters reset across serverless cold starts; Cloudflare WAF is the durable layer.
- Privacy: raw IPs are NEVER stored or forwarded — only daily SHA-256 salted hashes.
  When `METRICS_SALT` / `PORTFOLIO_ADMIN_TOKEN` are unset, a random per-process salt is generated.
- Honest Upstash Redis metrics: reads Redis when configured, falls back honestly to
  `UPSTASH_FALLBACK_MEMORY` if Redis read fails, or `IN_MEMORY_EPHEMERAL` when unconfigured.
- API docs (`/api/docs`, `/api/openapi.json`) disabled when `PORTFOLIO_ENV=production`.
"""

from __future__ import annotations

import hashlib
import hmac
import json
import os
import re
import secrets
import time
from collections import Counter, defaultdict, deque
from datetime import datetime, timezone
from pathlib import Path
from typing import Any
from urllib.parse import urlparse

import httpx
from fastapi import FastAPI, Header, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, RedirectResponse
from pydantic import BaseModel, Field

REPO_ROOT = Path(__file__).resolve().parent.parent
PORTFOLIO_PATH = Path(os.getenv("PORTFOLIO_DATA_PATH", str(REPO_ROOT / "data" / "portfolio.json")))
INBOX_PATH = REPO_ROOT / "data" / "inbox.jsonl"

FORBIDDEN_SEGMENTS = {"__proto__", "prototype", "constructor"}
ALLOWED_META_FIELDS = {
    "playerName",
    "handle",
    "title",
    "class",
    "location",
    "email",
    "availability",
    "tagline",
    "summary",
    "level",
    "xp",
    "xpMax",
    "copyright",
}
ALLOWED_SOCIAL_FIELDS = {"github", "linkedin", "email"}
URL_FIELDS = {"social.github", "social.linkedin", "social.email"}
ALLOWED_HIT_PATHS = {
    "/",
    "/#home",
    "/#boss",
    "/#quests",
    "/#skills",
    "/#achievements",
    "/#experience",
    "/#devops",
    "/#contact",
    "/#resume",
}
EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
HOST_RE = re.compile(r"^[a-zA-Z0-9.-]+$")
BOT_UA_RE = re.compile(
    r"(bot|crawler|spider|slurp|mediapartners|facebookexternalhit|linkedinbot|"
    r"whatsapp|telegrambot|discordbot|curl|wget|python-requests|httpx|axios|"
    r"go-http-client|headlesschrome|phantomjs|puppeteer|playwright|lighthouse)",
    re.IGNORECASE,
)
MAX_HIT_EVENTS = 1000
CONTACT_LIMIT_PER_MIN = 5
HIT_LIMIT_PER_MIN = 30
REDIS_TTL_SECONDS = 90 * 24 * 3600


class CommandRequest(BaseModel):
    action: str = Field(..., pattern="^set$")
    path: str = Field(..., min_length=3, max_length=64)
    value: str = Field(..., min_length=1, max_length=400)


class ContactRequest(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    email: str = Field(..., min_length=5, max_length=150)
    message: str = Field(..., min_length=5, max_length=2000)
    website: str = Field(default="", max_length=200)  # honeypot — must remain empty


class HitRequest(BaseModel):
    path: str = Field(..., min_length=1, max_length=120)
    referrer: str = Field(default="", max_length=300)


def _allowed_origins() -> list[str]:
    raw = os.getenv("ALLOWED_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173")
    origins = [o.strip() for o in raw.split(",") if o.strip() and o.strip() != "*"]
    return origins or ["http://localhost:5173"]


def _is_safe_url(value: str, allow_mailto: bool = True) -> bool:
    trimmed = (value or "").strip()
    if not trimmed:
        return False
    try:
        parsed = urlparse(trimmed)
    except ValueError:
        return False
    scheme = parsed.scheme.lower()
    if scheme in {"http", "https"}:
        if not trimmed.lower().startswith(("http://", "https://")):
            return False
        host = parsed.hostname or ""
        return bool(host and HOST_RE.match(host) and ("." in host or host == "localhost"))
    if allow_mailto and scheme == "mailto":
        return not parsed.netloc and bool(EMAIL_RE.match(parsed.path.strip()))
    return False


def _client_ip(request: Request) -> str:
    cf_ip = request.headers.get("cf-connecting-ip", "").strip()
    if cf_ip:
        return cf_ip[:64]
    xff = request.headers.get("x-forwarded-for", "").strip()
    if xff:
        return xff.split(",")[0].strip()[:64]
    return request.client.host if request.client else "unknown"


def _classify_bot(user_agent: str) -> bool:
    ua = (user_agent or "").strip()
    if not ua or len(ua) < 12:
        return True
    return bool(BOT_UA_RE.search(ua))


def _hash_daily_visitor(ip: str, user_agent: str, utc_date: str, process_salt: str) -> str:
    salt = os.getenv("METRICS_SALT", "") or os.getenv("PORTFOLIO_ADMIN_TOKEN", "") or process_salt
    digest = hashlib.sha256(f"{salt}|{utc_date}|{ip}|{user_agent}".encode("utf-8")).hexdigest()
    return digest[:16]


def _extract_referrer_host(raw_referrer: str) -> str:
    trimmed = (raw_referrer or "").strip()
    if not trimmed:
        return "direct"
    try:
        parsed = urlparse(trimmed)
        host = (parsed.hostname or "").lower()[:64]
        return host if host and HOST_RE.match(host) else "direct"
    except ValueError:
        return "direct"


def _normalize_hit_path(raw_path: str) -> str:
    trimmed = (raw_path or "").strip()
    if trimmed in ALLOWED_HIT_PATHS:
        return trimmed
    return "/other"


def _upstash_creds() -> tuple[str, str]:
    url = os.getenv("UPSTASH_REDIS_REST_URL", "").strip().rstrip("/")
    token = os.getenv("UPSTASH_REDIS_REST_TOKEN", "").strip()
    return url, token


async def _upstash_pipeline(commands: list[list[Any]]) -> list[Any] | None:
    url, token = _upstash_creds()
    if not url or not token:
        return None
    try:
        async with httpx.AsyncClient(timeout=3.0) as client:
            resp = await client.post(
                f"{url}/pipeline",
                headers={"Authorization": f"Bearer {token}"},
                json=commands,
            )
        if 200 <= resp.status_code < 300:
            body = resp.json()
            if isinstance(body, list):
                return body
        return None
    except (httpx.HTTPError, ValueError):
        return None


def _verify_admin_token(x_admin_token: str | None) -> None:
    expected = os.getenv("PORTFOLIO_ADMIN_TOKEN", "")
    if not expected or not x_admin_token or not hmac.compare_digest(x_admin_token, expected):
        raise HTTPException(
            status_code=403,
            detail="Admin token missing, invalid, or PORTFOLIO_ADMIN_TOKEN not configured (fail-closed).",
        )


def _load_portfolio(path: Path | None = None) -> dict[str, Any]:
    target = path if path is not None else PORTFOLIO_PATH
    with target.open("r", encoding="utf-8") as f:
        return json.load(f)


def _save_portfolio(data: dict[str, Any], path: Path | None = None) -> bool:
    target = path if path is not None else PORTFOLIO_PATH
    try:
        target.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        return True
    except OSError:
        return False


def create_app() -> FastAPI:
    is_prod = os.getenv("PORTFOLIO_ENV", "development").lower() == "production"
    enable_docs = os.getenv("ENABLE_API_DOCS", "false" if is_prod else "true").lower() == "true"

    app = FastAPI(
        title="Ankit Singh Tomar — Portfolio API",
        version="1.4.0",
        docs_url="/api/docs" if enable_docs else None,
        openapi_url="/api/openapi.json" if enable_docs else None,
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=_allowed_origins(),
        allow_credentials=False,
        allow_methods=["GET", "POST", "OPTIONS"],
        allow_headers=["Content-Type", "X-Admin-Token"],
    )

    process_salt = secrets.token_hex(16)
    hit_events: deque[dict[str, Any]] = deque(maxlen=MAX_HIT_EVENTS)
    rate_buckets: dict[str, deque[float]] = defaultdict(deque)

    def _check_rate_limit(scope: str, ip: str, limit: int, window_sec: float = 60.0) -> None:
        now = time.monotonic()
        key = f"{scope}:{ip}"
        q = rate_buckets[key]
        while q and now - q[0] >= window_sec:
            q.popleft()
        if len(q) >= limit:
            raise HTTPException(
                status_code=429,
                detail=f"Rate limit exceeded ({limit} requests per minute). Please try again shortly.",
            )
        q.append(now)

    def _record_event(kind: str, path: str, referrer: str, request: Request) -> dict[str, Any]:
        now = datetime.now(timezone.utc)
        utc_date = now.strftime("%Y-%m-%d")
        ua = request.headers.get("user-agent", "")
        ip = _client_ip(request)
        norm_path = path if kind == "redirect" else _normalize_hit_path(path)
        event = {
            "kind": kind,
            "path": norm_path[:64],
            "referrer": _extract_referrer_host(referrer),
            "isBot": _classify_bot(ua),
            "visitorHash": _hash_daily_visitor(ip, ua, utc_date, process_salt),
            "date": utc_date,
            "ts": now.isoformat(),
        }
        hit_events.append(event)
        return event

    async def _persist_event_redis(event: dict[str, Any]) -> bool:
        bucket = "bots" if event["isBot"] else "humans"
        cmds: list[list[Any]] = [
            ["INCR", "portfolio:hits:total"],
            ["INCR", f"portfolio:hits:{bucket}"],
            ["SADD", f"portfolio:uniques:{event['date']}", event["visitorHash"]],
            ["EXPIRE", f"portfolio:uniques:{event['date']}", REDIS_TTL_SECONDS],
        ]
        if event["kind"] == "redirect":
            cmds.extend(
                [
                    ["INCR", f"portfolio:redirect:{event['path']}"],
                    ["EXPIRE", f"portfolio:redirect:{event['path']}", REDIS_TTL_SECONDS],
                ]
            )
        else:
            cmds.extend(
                [
                    ["INCR", f"portfolio:path:{event['path']}"],
                    ["EXPIRE", f"portfolio:path:{event['path']}", REDIS_TTL_SECONDS],
                    ["INCR", f"portfolio:ref:{event['referrer']}"],
                    ["EXPIRE", f"portfolio:ref:{event['referrer']}", REDIS_TTL_SECONDS],
                ]
            )
        return (await _upstash_pipeline(cmds)) is not None

    @app.get("/api/v1/health")
    def health() -> dict[str, Any]:
        url, token = _upstash_creds()
        return {
            "status": "ok",
            "version": app.version,
            "mode": "FASTAPI_LIVE",
            "adminConfigured": bool(os.getenv("PORTFOLIO_ADMIN_TOKEN")),
            "webhookConfigured": bool(os.getenv("CONTACT_WEBHOOK_URL")),
            "upstashConfigured": bool(url and token),
            "timestamp": datetime.now(timezone.utc).isoformat(),
        }

    @app.post("/api/v1/hit", status_code=202)
    async def record_hit(payload: HitRequest, request: Request) -> dict[str, str]:
        _check_rate_limit("hit", _client_ip(request), HIT_LIMIT_PER_MIN)
        event = _record_event("pageview", payload.path, payload.referrer, request)
        await _persist_event_redis(event)
        return {"status": "recorded"}

    @app.get("/api/v1/admin/metrics")
    async def get_admin_metrics(
        x_admin_token: str | None = Header(default=None, alias="X-Admin-Token"),
    ) -> dict[str, Any]:
        _verify_admin_token(x_admin_token)
        events = list(hit_events)
        human_events = [e for e in events if not e["isBot"]]
        bot_events = [e for e in events if e["isBot"]]
        redirects = [e for e in events if e["kind"] == "redirect"]
        today = datetime.now(timezone.utc).strftime("%Y-%m-%d")

        total_hits = len(events)
        human_hits = len(human_events)
        bot_hits = len(bot_events)
        unique_daily = len({(e["date"], e["visitorHash"]) for e in human_events})

        url, token = _upstash_creds()
        storage_mode = "IN_MEMORY_EPHEMERAL"
        if url and token:
            res = await _upstash_pipeline(
                [
                    ["GET", "portfolio:hits:total"],
                    ["GET", "portfolio:hits:humans"],
                    ["GET", "portfolio:hits:bots"],
                    ["SCARD", f"portfolio:uniques:{today}"],
                ]
            )
            if res is not None and len(res) == 4:
                def _as_int(item: Any) -> int:
                    val = item.get("result") if isinstance(item, dict) else None
                    try:
                        return int(val) if val is not None else 0
                    except (TypeError, ValueError):
                        return 0

                total_hits = _as_int(res[0])
                human_hits = _as_int(res[1])
                bot_hits = _as_int(res[2])
                unique_daily = _as_int(res[3])
                storage_mode = "UPSTASH_REDIS"
            else:
                storage_mode = "UPSTASH_FALLBACK_MEMORY"

        return {
            "storageMode": storage_mode,
            "windowCapacity": MAX_HIT_EVENTS,
            "totalHits": total_hits,
            "humanHits": human_hits,
            "botHits": bot_hits,
            "uniqueDailyVisitors": unique_daily,
            "topPaths": dict(Counter(e["path"] for e in human_events if e["kind"] == "pageview").most_common(10)),
            "topReferrers": dict(Counter(e["referrer"] for e in human_events).most_common(10)),
            "redirectClicks": dict(Counter(e["path"] for e in redirects).most_common(10)),
            "privacyNote": "Only SHA-256 daily salted visitor hashes are retained; raw IPs are never stored.",
        }

    @app.get("/api/v1/portfolio")
    def get_portfolio() -> dict[str, Any]:
        return _load_portfolio()

    @app.post("/api/v1/portfolio/command")
    def apply_command(
        payload: CommandRequest,
        x_admin_token: str | None = Header(default=None, alias="X-Admin-Token"),
    ) -> dict[str, Any]:
        _verify_admin_token(x_admin_token)

        segments = [s.strip() for s in payload.path.split(".")]
        if len(segments) != 2 or any(not s for s in segments):
            raise HTTPException(status_code=400, detail="Path must have exact format meta.<field> or social.<field>.")
        if any(s in FORBIDDEN_SEGMENTS for s in segments):
            raise HTTPException(status_code=400, detail="Forbidden path segment blocked.")

        root_key, field_key = segments
        if root_key == "meta" and field_key not in ALLOWED_META_FIELDS:
            raise HTTPException(status_code=400, detail=f"Field meta.{field_key} is not editable.")
        if root_key == "social" and field_key not in ALLOWED_SOCIAL_FIELDS:
            raise HTTPException(status_code=400, detail=f"Field social.{field_key} is not editable.")
        if root_key not in {"meta", "social"}:
            raise HTTPException(status_code=400, detail="Only safe meta.* and social.* fields are editable.")

        if payload.path == "meta.email" and not EMAIL_RE.match(payload.value.strip()):
            raise HTTPException(status_code=400, detail="Invalid email address for meta.email.")
        if payload.path in URL_FIELDS and not _is_safe_url(payload.value, allow_mailto=True):
            raise HTTPException(status_code=400, detail="Invalid URL scheme or hostname.")

        data = _load_portfolio()
        target_obj = data.get(root_key)
        if not isinstance(target_obj, dict) or field_key not in target_obj:
            raise HTTPException(status_code=404, detail=f"Unknown field: {payload.path}")

        if isinstance(target_obj[field_key], (int, float)) and not isinstance(target_obj[field_key], bool):
            try:
                num = int(payload.value)
            except ValueError as exc:
                raise HTTPException(status_code=400, detail=f"{payload.path} requires an integer value.") from exc
            if num < 0:
                raise HTTPException(status_code=400, detail=f"{payload.path} cannot be negative.")
            target_obj[field_key] = num
        else:
            target_obj[field_key] = payload.value.strip()

        persisted = _save_portfolio(data)
        return {
            "status": "PERSISTED" if persisted else "READ_ONLY_FS",
            "path": payload.path,
            "value": target_obj[field_key],
            "persisted": persisted,
        }

    @app.post("/api/v1/contact")
    async def submit_contact(payload: ContactRequest, request: Request) -> JSONResponse:
        if payload.website.strip():
            raise HTTPException(status_code=400, detail="Submission rejected.")
        ip = _client_ip(request)
        _check_rate_limit("contact", ip, CONTACT_LIMIT_PER_MIN)

        if not EMAIL_RE.match(payload.email.strip()):
            raise HTTPException(status_code=400, detail="Invalid email address format.")

        now = datetime.now(timezone.utc)
        ua = request.headers.get("user-agent", "")
        record = {
            "name": payload.name.strip(),
            "email": payload.email.strip(),
            "message": payload.message.strip(),
            "receivedAt": now.isoformat(),
            "senderHash": _hash_daily_visitor(ip, ua, now.strftime("%Y-%m-%d"), process_salt),
        }

        webhook_url = os.getenv("CONTACT_WEBHOOK_URL", "").strip()
        if webhook_url:
            if not _is_safe_url(webhook_url, allow_mailto=False):
                return JSONResponse(
                    status_code=500,
                    content={"status": "WEBHOOK_MISCONFIGURED", "detail": "Webhook URL must use http:// or https://."},
                )
            try:
                async with httpx.AsyncClient(timeout=6.0) as client:
                    resp = await client.post(webhook_url, json=record)
                if 200 <= resp.status_code < 300:
                    return JSONResponse(
                        status_code=200,
                        content={"status": "DELIVERED_WEBHOOK", "detail": "Message dispatched successfully."},
                    )
                return JSONResponse(
                    status_code=502,
                    content={"status": "WEBHOOK_FAILED", "detail": f"Upstream returned HTTP {resp.status_code}."},
                )
            except httpx.HTTPError:
                return JSONResponse(
                    status_code=502,
                    content={"status": "WEBHOOK_UNREACHABLE", "detail": "Could not reach configured webhook."},
                )

        if os.getenv("ALLOW_LOCAL_INBOX", "false").lower() == "true":
            try:
                INBOX_PATH.parent.mkdir(parents=True, exist_ok=True)
                with INBOX_PATH.open("a", encoding="utf-8") as f:
                    f.write(json.dumps(record, ensure_ascii=False) + "\n")
                return JSONResponse(
                    status_code=201,
                    content={"status": "SAVED_LOCAL", "detail": "Stored in local gitignored data/inbox.jsonl."},
                )
            except OSError:
                pass

        return JSONResponse(
            status_code=202,
            content={
                "status": "NOT_CONFIGURED",
                "detail": "Direct email delivery is active because no webhook is configured.",
            },
        )

    @app.get("/go/{target}")
    async def redirect_target(target: str, request: Request) -> RedirectResponse:
        data = _load_portfolio()
        social = data.get("social", {})
        boss_by_id = {p.get("id"): p.get("repoUrl", "") for p in data.get("bossProjects", [])}
        targets = {
            "github": social.get("github", ""),
            "linkedin": social.get("linkedin", ""),
            "email": social.get("email", ""),
            "ai-interview-os": boss_by_id.get("ai-interview-os", ""),
            "gatelms": boss_by_id.get("gatelms", ""),
        }
        key = target.lower()
        url = targets.get(key, "")
        if not url or not _is_safe_url(url, allow_mailto=True):
            raise HTTPException(status_code=404, detail=f"Unknown or unconfigured redirect target: {target}")
        event = _record_event("redirect", f"/go/{key}", request.headers.get("referer", ""), request)
        await _persist_event_redis(event)
        return RedirectResponse(url=url, status_code=307)

    return app


app = create_app()
