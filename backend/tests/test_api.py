"""Honest-Judge (G4) pytest suite for hardened FastAPI backend (V1.4)."""

from __future__ import annotations

import json
import shutil
from pathlib import Path

import httpx
from fastapi.testclient import TestClient

from backend import main as backend_main


def _client_with_temp_data(tmp_path: Path, monkeypatch) -> tuple[TestClient, Path]:
    src = Path(__file__).resolve().parent.parent.parent / "data" / "portfolio.json"
    dst = tmp_path / "portfolio.json"
    shutil.copyfile(src, dst)
    monkeypatch.setattr(backend_main, "PORTFOLIO_PATH", dst)
    monkeypatch.setattr(backend_main, "INBOX_PATH", tmp_path / "inbox.jsonl")
    return TestClient(backend_main.create_app()), dst


def test_health_cors_and_portfolio_known_good(tmp_path: Path, monkeypatch) -> None:
    monkeypatch.setenv("ALLOWED_ORIGINS", "https://allowed.example.com")
    client, _ = _client_with_temp_data(tmp_path, monkeypatch)

    r_health = client.get("/api/v1/health", headers={"Origin": "https://allowed.example.com"})
    assert r_health.status_code == 200
    assert r_health.json()["mode"] == "FASTAPI_LIVE"
    assert r_health.headers.get("access-control-allow-origin") == "https://allowed.example.com"

    # Deliberate-fail: disallowed origin gets no ACAO header
    r_bad_origin = client.get("/api/v1/health", headers={"Origin": "https://evil.example.com"})
    assert r_bad_origin.headers.get("access-control-allow-origin") is None

    r_data = client.get("/api/v1/portfolio")
    assert r_data.status_code == 200
    body = r_data.json()
    boss_titles = [p["title"] for p in body["bossProjects"]]
    assert "AI Interview OS" in boss_titles
    assert "GateLMS" in boss_titles
    assert "+91" not in json.dumps(body)


def test_docs_disabled_in_production(tmp_path: Path, monkeypatch) -> None:
    monkeypatch.setenv("PORTFOLIO_ENV", "production")
    monkeypatch.delenv("ENABLE_API_DOCS", raising=False)
    client, _ = _client_with_temp_data(tmp_path, monkeypatch)
    assert client.get("/api/docs").status_code == 404


def test_url_validator_rejects_empty_host_schemes() -> None:
    assert backend_main._is_safe_url("https://github.com/ankittomar9") is True
    assert backend_main._is_safe_url("mailto:tomarankit78@gmail.com") is True
    assert backend_main._is_safe_url("http:evil") is False
    assert backend_main._is_safe_url("https:foo") is False
    assert backend_main._is_safe_url("javascript:alert(1)") is False


def test_command_fails_closed_and_validates_fields(tmp_path: Path, monkeypatch) -> None:
    monkeypatch.delenv("PORTFOLIO_ADMIN_TOKEN", raising=False)
    client, dst = _client_with_temp_data(tmp_path, monkeypatch)
    assert (
        client.post(
            "/api/v1/portfolio/command",
            json={"action": "set", "path": "meta.tagline", "value": "unauthorized"},
        ).status_code
        == 403
    )

    monkeypatch.setenv("PORTFOLIO_ADMIN_TOKEN", "test-secret-token")
    headers = {"X-Admin-Token": "test-secret-token"}

    ok = client.post(
        "/api/v1/portfolio/command",
        headers=headers,
        json={"action": "set", "path": "meta.tagline", "value": "Updated via FastAPI"},
    )
    assert ok.status_code == 200
    assert ok.json()["persisted"] is True
    assert json.loads(dst.read_text(encoding="utf-8"))["meta"]["tagline"] == "Updated via FastAPI"

    # Deliberate-fail: wrong token, proto key, meta.toString, bad email, bad URL
    assert (
        client.post(
            "/api/v1/portfolio/command",
            headers={"X-Admin-Token": "wrong"},
            json={"action": "set", "path": "meta.tagline", "value": "nope"},
        ).status_code
        == 403
    )
    for path, val in [
        ("__proto__.polluted", "yes"),
        ("meta.toString", "broken"),
        ("meta.email", "javascript:alert(1)"),
        ("social.linkedin", "http:evil"),
    ]:
        resp = client.post(
            "/api/v1/portfolio/command",
            headers=headers,
            json={"action": "set", "path": path, "value": val},
        )
        assert resp.status_code == 400, f"expected 400 for {path}={val}"

    # Read-only filesystem reports READ_ONLY_FS honestly
    monkeypatch.setattr(backend_main, "_save_portfolio", lambda _data, _path=None: False)
    ro = client.post(
        "/api/v1/portfolio/command",
        headers=headers,
        json={"action": "set", "path": "meta.tagline", "value": "RO test"},
    )
    assert ro.status_code == 200
    assert ro.json()["status"] == "READ_ONLY_FS"
    assert ro.json()["persisted"] is False


def test_contact_honeypot_rate_limit_no_raw_ip_and_webhook_paths(tmp_path: Path, monkeypatch) -> None:
    monkeypatch.delenv("CONTACT_WEBHOOK_URL", raising=False)
    monkeypatch.setenv("ALLOW_LOCAL_INBOX", "false")
    client, _ = _client_with_temp_data(tmp_path, monkeypatch)

    # Honeypot trap -> 400
    spam = client.post(
        "/api/v1/contact",
        json={"name": "Bot", "email": "bot@example.com", "message": "Spam!", "website": "http://spam"},
    )
    assert spam.status_code == 400

    # Invalid email -> 400
    bad = client.post(
        "/api/v1/contact",
        json={"name": "Alex", "email": "not-an-email", "message": "Hello world!"},
    )
    assert bad.status_code == 400

    # No webhook & local inbox off -> 202 NOT_CONFIGURED
    nc = client.post(
        "/api/v1/contact",
        json={"name": "Alex", "email": "alex@example.com", "message": "Hello world!"},
    )
    assert nc.status_code == 202
    assert nc.json()["status"] == "NOT_CONFIGURED"

    # Webhook DELIVERED_WEBHOOK (mock httpx) & assert no raw IP forwarded
    captured_payloads = []

    class FakeResp:
        def __init__(self, code: int) -> None:
            self.status_code = code

    async def fake_post(self, url, json=None):
        captured_payloads.append(json)
        return FakeResp(200)

    monkeypatch.setenv("CONTACT_WEBHOOK_URL", "https://hooks.example.com/contact")
    monkeypatch.setattr(httpx.AsyncClient, "post", fake_post)
    ok = client.post(
        "/api/v1/contact",
        headers={"X-Forwarded-For": "203.0.113.42"},
        json={"name": "Alex", "email": "alex@example.com", "message": "Webhook delivery test"},
    )
    assert ok.status_code == 200
    assert ok.json()["status"] == "DELIVERED_WEBHOOK"
    assert "clientIp" not in captured_payloads[0]
    assert "203.0.113.42" not in json.dumps(captured_payloads[0])

    # Webhook upstream 500 -> 502 WEBHOOK_FAILED
    async def fail_post(self, url, json=None):
        return FakeResp(500)

    monkeypatch.setattr(httpx.AsyncClient, "post", fail_post)
    wf = client.post(
        "/api/v1/contact",
        headers={"X-Forwarded-For": "203.0.113.55"},
        json={"name": "Alex", "email": "alex@example.com", "message": "Failure test"},
    )
    assert wf.status_code == 502
    assert wf.json()["status"] == "WEBHOOK_FAILED"

    # Rate limit: 6th request from same IP in a minute -> 429
    monkeypatch.delenv("CONTACT_WEBHOOK_URL", raising=False)
    same_ip = {"X-Forwarded-For": "198.51.100.99"}
    for _ in range(5):
        r = client.post(
            "/api/v1/contact",
            headers=same_ip,
            json={"name": "Alex", "email": "alex@example.com", "message": "Burst check"},
        )
        assert r.status_code == 202
    limited = client.post(
        "/api/v1/contact",
        headers=same_ip,
        json={"name": "Alex", "email": "alex@example.com", "message": "6th burst"},
    )
    assert limited.status_code == 429


def test_redirects_all_targets_and_private_metrics_security(tmp_path: Path, monkeypatch) -> None:
    monkeypatch.delenv("PORTFOLIO_ADMIN_TOKEN", raising=False)
    monkeypatch.delenv("METRICS_SALT", raising=False)
    monkeypatch.delenv("UPSTASH_REDIS_REST_URL", raising=False)
    monkeypatch.delenv("UPSTASH_REDIS_REST_TOKEN", raising=False)

    # Q3: Random per-process salt produces different hashes across app instances
    h1 = backend_main._hash_daily_visitor("1.2.3.4", "Browser/1.0", "2026-12-31", "salt-a")
    h2 = backend_main._hash_daily_visitor("1.2.3.4", "Browser/1.0", "2026-12-31", "salt-b")
    assert h1 != h2

    client, _ = _client_with_temp_data(tmp_path, monkeypatch)
    assert client.get("/api/v1/admin/metrics").status_code == 403

    monkeypatch.setenv("PORTFOLIO_ADMIN_TOKEN", "metrics-test-token")
    monkeypatch.setenv("METRICS_SALT", "unit-test-salt")

    assert client.get("/go/github", follow_redirects=False).status_code == 307
    assert client.get("/go/ai-interview-os", follow_redirects=False).status_code == 307
    assert client.get("/go/gatelms", follow_redirects=False).status_code == 307
    assert client.get("/go/nonexistent-target", follow_redirects=False).status_code == 404

    # httpx 0.28 rejects mailto: in redirect helper; verify /go/email directly via raw ASGI scope
    import asyncio

    status_out = {}

    async def _call_email():
        sent = []

        async def _recv():
            return {"type": "http.request", "body": b"", "more_body": False}

        async def _send(msg):
            sent.append(msg)

        scope = {
            "type": "http",
            "asgi": {"version": "3.0"},
            "http_version": "1.1",
            "method": "GET",
            "scheme": "http",
            "path": "/go/email",
            "raw_path": b"/go/email",
            "query_string": b"",
            "headers": [],
            "client": ("127.0.0.1", 12345),
        }
        await client.app(scope, _recv, _send)
        start = next(m for m in sent if m["type"] == "http.response.start")
        status_out["code"] = start["status"]
        status_out["location"] = dict(start["headers"]).get(b"location", b"").decode()

    asyncio.run(_call_email())
    assert status_out["code"] == 307
    assert status_out["location"] == "mailto:tomarankit78@gmail.com"

    # Unknown hit path normalizes to /other (Q2)
    client.post(
        "/api/v1/hit",
        headers={"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/131.0"},
        json={"path": "/random-attack-path-12345", "referrer": "https://github.com/ankittomar9"},
    )
    client.post(
        "/api/v1/hit",
        headers={"User-Agent": "Mozilla/5.0 (compatible; Googlebot/2.1; +http://google.com/bot)"},
        json={"path": "/", "referrer": ""},
    )

    ok = client.get("/api/v1/admin/metrics", headers={"X-Admin-Token": "metrics-test-token"})
    assert ok.status_code == 200
    body = ok.json()
    assert body["storageMode"] == "IN_MEMORY_EPHEMERAL"
    assert "/other" in body["topPaths"]
    assert "/random-attack-path-12345" not in body["topPaths"]
    assert body["botHits"] >= 1
    assert "testclient" not in json.dumps(body)

    # Redis unreachable -> honest UPSTASH_FALLBACK_MEMORY
    monkeypatch.setenv("UPSTASH_REDIS_REST_URL", "https://redis.invalid")
    monkeypatch.setenv("UPSTASH_REDIS_REST_TOKEN", "bad")

    async def fail_redis(cmds):
        return None

    monkeypatch.setattr(backend_main, "_upstash_pipeline", fail_redis)
    fb = client.get("/api/v1/admin/metrics", headers={"X-Admin-Token": "metrics-test-token"})
    assert fb.status_code == 200
    assert fb.json()["storageMode"] == "UPSTASH_FALLBACK_MEMORY"

    # Hit rate limit: 31st request from same IP -> 429
    monkeypatch.delenv("UPSTASH_REDIS_REST_URL", raising=False)
    monkeypatch.delenv("UPSTASH_REDIS_REST_TOKEN", raising=False)
    burst_ip = {"X-Forwarded-For": "198.51.100.77"}
    for _ in range(30):
        rh = client.post(
            "/api/v1/hit",
            headers={**burst_ip, "User-Agent": "Mozilla/5.0 Chrome/131.0"},
            json={"path": "/"},
        )
        assert rh.status_code == 202
    assert (
        client.post(
            "/api/v1/hit",
            headers={**burst_ip, "User-Agent": "Mozilla/5.0 Chrome/131.0"},
            json={"path": "/"},
        ).status_code
        == 429
    )
