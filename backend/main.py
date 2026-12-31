"""Lightweight FastAPI backend for ANKIT.DEV Retro Gaming Portfolio.

Zero-cost deployment ready:
- Works locally via `uvicorn backend.main:app --reload --port 8000`
- Works on Vercel Python Serverless via `api/index.py` + `vercel.json` ($0 Hobby)
- Works on Render Free Tier via `render.yaml` ($0 Web Service)

Security & Honesty Guardrails (G2 / G4 / G5):
- No wildcard CORS (`ALLOWED_ORIGINS` env allowlist).
- Admin command endpoint fails closed (403) when `PORTFOLIO_ADMIN_TOKEN` is unset or wrong.
- Strict dot-path allowlist & URL scheme validation blocking prototype keys and `javascript:`.
- Contact endpoint reports honest delivery status (`DELIVERED_WEBHOOK` | `SAVED_LOCAL` | `NOT_CONFIGURED`).
"""

from __future__ import annotations

import hashlib
import hmac
import json
import os
import re
from collections import Counter, deque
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
EDITABLE_ROOTS = {"meta", "social"}
URL_FIELDS = {"social.github", "social.linkedin", "social.email"}
EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
FIELD_RE = re.compile(r"^[a-zA-Z][a-zA-Z0-9]*$")
BOT_UA_RE = re.compile(
    r"(bot|crawler|spider|slurp|mediapartners|facebookexternalhit|linkedinbot|"
    r"whatsapp|telegrambot|discordbot|curl|wget|python-requests|httpx|axios|"
    r"go-http-client|headlesschrome|phantomjs|puppeteer|playwright|lighthouse)",
    re.IGNORECASE,
)
MAX_HIT_EVENTS = 1000


class CommandRequest(BaseModel):
    action: str = Field(..., pattern="^set$")
    path: str = Field(..., min_length=3, max_length=64)
    value: str = Field(..., min_length=1, max_length=400)


class ContactRequest(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    email: str = Field(..., min_length=5, max_length=150)
    message: str = Field(..., min_length=5, max_length=2000)


class HitRequest(BaseModel):
    path: str = Field(..., min_length=1, max_length=120)
    referrer: str = Field(default="", max_length=300)


def _classify_bot(user_agent: str) -> bool:
    ua = (user_agent or "").strip()
    if not ua or len(ua) < 12:
        return True
    return bool(BOT_UA_RE.search(ua))


def _hash_daily_visitor(ip: str, user_agent: str, utc_date: str) -> str:
    salt = os.getenv("METRICS_SALT", os.getenv("PORTFOLIO_ADMIN_TOKEN", "local-ephemeral-salt"))
    digest = hashlib.sha256(f"{salt}|{utc_date}|{ip}|{user_agent}".encode("utf-8")).hexdigest()
    return digest[:16]


def _extract_referrer_host(raw_referrer: str) -> str:
    trimmed = (raw_referrer or "").strip()
    if not trimmed:
        return "direct"
    try:
        parsed = urlparse(trimmed)
        return parsed.netloc.lower() or "direct"
    except ValueError:
        return "direct"


async def _upstash_incr(commands: list[list[str]]) -> bool:
    url = os.getenv("UPSTASH_REDIS_REST_URL", "").strip().rstrip("/")
    token = os.getenv("UPSTASH_REDIS_REST_TOKEN", "").strip()
    if not url or not token:
        return False
    try:
        async with httpx.AsyncClient(timeout=3.0) as client:
            resp = await client.post(
                f"{url}/pipeline",
                headers={"Authorization": f"Bearer {token}"},
                json=commands,
            )
        return 200 <= resp.status_code < 300
    except httpx.HTTPError:
        return False


def _verify_admin_token(x_admin_token: str | None) -> None:
    expected = os.getenv("PORTFOLIO_ADMIN_TOKEN", "")
    if not expected or not x_admin_token or not hmac.compare_digest(x_admin_token, expected):
        raise HTTPException(
            status_code=403,
            detail="Admin token missing, invalid, or PORTFOLIO_ADMIN_TOKEN not configured (fail-closed).",
        )


def _allowed_origins() -> list[str]:
    raw = os.getenv("ALLOWED_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173")
    origins = [o.strip() for o in raw.split(",") if o.strip() and o.strip() != "*"]
    return origins or ["http://localhost:5173"]


def _is_safe_url(value: str, allow_mailto: bool = True) -> bool:
    try:
        parsed = urlparse(value.strip())
    except ValueError:
        return False
    allowed = {"http", "https"} | ({"mailto"} if allow_mailto else set())
    return parsed.scheme.lower() in allowed and bool(parsed.netloc or parsed.path)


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
    app = FastAPI(
        title="ANKIT.DEV Retro Portfolio API",
        version="1.0.0",
        docs_url="/api/docs",
        openapi_url="/api/openapi.json",
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=_allowed_origins(),
        allow_credentials=False,
        allow_methods=["GET", "POST", "OPTIONS"],
        allow_headers=["Content-Type", "X-Admin-Token"],
    )

    hit_events: deque[dict[str, Any]] = deque(maxlen=MAX_HIT_EVENTS)

    def _record_event(kind: str, path: str, referrer: str, request: Request) -> dict[str, Any]:
        now = datetime.now(timezone.utc)
        utc_date = now.strftime("%Y-%m-%d")
        ua = request.headers.get("user-agent", "")
        ip = request.client.host if request.client else "unknown"
        event = {
            "kind": kind,
            "path": path[:120],
            "referrer": _extract_referrer_host(referrer),
            "isBot": _classify_bot(ua),
            "visitorHash": _hash_daily_visitor(ip, ua, utc_date),
            "date": utc_date,
            "ts": now.isoformat(),
        }
        hit_events.append(event)
        return event

    @app.get("/api/v1/health")
    def health() -> dict[str, Any]:
        return {
            "status": "ok",
            "version": app.version,
            "mode": "FASTAPI_LIVE",
            "adminConfigured": bool(os.getenv("PORTFOLIO_ADMIN_TOKEN")),
            "webhookConfigured": bool(os.getenv("CONTACT_WEBHOOK_URL")),
            "upstashConfigured": bool(
                os.getenv("UPSTASH_REDIS_REST_URL") and os.getenv("UPSTASH_REDIS_REST_TOKEN")
            ),
            "timestamp": datetime.now(timezone.utc).isoformat(),
        }

    @app.post("/api/v1/hit", status_code=202)
    async def record_hit(payload: HitRequest, request: Request) -> dict[str, str]:
        # Silent owner-only ingestion — never echoes visitor hash or counters publicly.
        event = _record_event("pageview", payload.path, payload.referrer, request)
        bucket = "bots" if event["isBot"] else "humans"
        await _upstash_incr(
            [
                ["INCR", "portfolio:hits:total"],
                ["INCR", f"portfolio:hits:{bucket}"],
                ["INCR", f"portfolio:path:{event['path']}"],
                ["INCR", f"portfolio:ref:{event['referrer']}"],
                ["SADD", f"portfolio:uniques:{event['date']}", event["visitorHash"]],
            ]
        )
        return {"status": "recorded"}

    @app.get("/api/v1/admin/metrics")
    def get_admin_metrics(
        x_admin_token: str | None = Header(default=None, alias="X-Admin-Token"),
    ) -> dict[str, Any]:
        _verify_admin_token(x_admin_token)
        events = list(hit_events)
        human_events = [e for e in events if not e["isBot"]]
        bot_events = [e for e in events if e["isBot"]]
        redirects = [e for e in events if e["kind"] == "redirect"]
        return {
            "storageMode": (
                "UPSTASH_REDIS"
                if (os.getenv("UPSTASH_REDIS_REST_URL") and os.getenv("UPSTASH_REDIS_REST_TOKEN"))
                else "IN_MEMORY_EPHEMERAL"
            ),
            "windowCapacity": MAX_HIT_EVENTS,
            "totalHits": len(events),
            "humanHits": len(human_events),
            "botHits": len(bot_events),
            "uniqueDailyVisitors": len({(e["date"], e["visitorHash"]) for e in human_events}),
            "topPaths": dict(Counter(e["path"] for e in human_events).most_common(10)),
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
        if root_key not in EDITABLE_ROOTS or not FIELD_RE.match(field_key):
            raise HTTPException(status_code=400, detail="Only safe meta.* and social.* fields are editable.")

        if payload.path in URL_FIELDS and not _is_safe_url(payload.value, allow_mailto=True):
            raise HTTPException(status_code=400, detail="Invalid URL scheme. Only http, https, or mailto allowed.")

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
            target_obj[field_key] = payload.value

        persisted = _save_portfolio(data)
        return {
            "status": "PERSISTED" if persisted else "READ_ONLY_FS",
            "path": payload.path,
            "value": target_obj[field_key],
            "persisted": persisted,
        }

    @app.post("/api/v1/contact")
    async def submit_contact(payload: ContactRequest, request: Request) -> JSONResponse:
        if not EMAIL_RE.match(payload.email.strip()):
            raise HTTPException(status_code=400, detail="Invalid email address format.")

        record = {
            "name": payload.name.strip(),
            "email": payload.email.strip(),
            "message": payload.message.strip(),
            "receivedAt": datetime.now(timezone.utc).isoformat(),
            "clientIp": request.client.host if request.client else "unknown",
        }

        webhook_url = os.getenv("CONTACT_WEBHOOK_URL", "").strip()
        if webhook_url:
            if not _is_safe_url(webhook_url, allow_mailto=False):
                return JSONResponse(
                    status_code=500,
                    content={"status": "WEBHOOK_MISCONFIGURED", "detail": "Webhook URL must use http/https."},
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
                "detail": "No CONTACT_WEBHOOK_URL set. Please configure a webhook or use the email button.",
            },
        )

    @app.get("/go/{target}")
    def redirect_target(target: str, request: Request) -> RedirectResponse:
        data = _load_portfolio()
        social = data.get("social", {})
        targets = {
            "github": social.get("github", ""),
            "linkedin": social.get("linkedin", ""),
            "email": social.get("email", ""),
            "ai-interview-os": next(
                (p.get("repoUrl", "") for p in data.get("bossProjects", []) if p.get("id") == "ai-interview-os"),
                "",
            ),
        }
        key = target.lower()
        url = targets.get(key, "")
        if not url or not _is_safe_url(url, allow_mailto=True):
            raise HTTPException(status_code=404, detail=f"Unknown or unconfigured redirect target: {target}")
        _record_event("redirect", f"/go/{key}", request.headers.get("referer", ""), request)
        return RedirectResponse(url=url, status_code=307)

    return app


app = create_app()
