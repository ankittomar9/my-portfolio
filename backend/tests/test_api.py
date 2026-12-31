"""Honest-Judge (G4) pytest suite for ANKIT.DEV FastAPI backend."""

from __future__ import annotations

import json
import shutil
from pathlib import Path

from fastapi.testclient import TestClient

from backend import main as backend_main


def _client_with_temp_data(tmp_path: Path, monkeypatch) -> tuple[TestClient, Path]:
    src = Path(__file__).resolve().parent.parent.parent / "data" / "portfolio.json"
    dst = tmp_path / "portfolio.json"
    shutil.copyfile(src, dst)
    monkeypatch.setattr(backend_main, "PORTFOLIO_PATH", dst)
    monkeypatch.setattr(backend_main, "INBOX_PATH", tmp_path / "inbox.jsonl")
    return TestClient(backend_main.create_app()), dst


def test_health_and_portfolio_known_good(tmp_path: Path, monkeypatch) -> None:
    client, _ = _client_with_temp_data(tmp_path, monkeypatch)
    r_health = client.get("/api/v1/health")
    assert r_health.status_code == 200
    assert r_health.json()["mode"] == "FASTAPI_LIVE"

    r_data = client.get("/api/v1/portfolio")
    assert r_data.status_code == 200
    body = r_data.json()
    boss_titles = [p["title"] for p in body["bossProjects"]]
    assert "AI Interview OS" in boss_titles
    assert "GateLMS" in boss_titles
    assert "+91" not in json.dumps(body)


def test_command_fails_closed_without_admin_token(tmp_path: Path, monkeypatch) -> None:
    monkeypatch.delenv("PORTFOLIO_ADMIN_TOKEN", raising=False)
    client, _ = _client_with_temp_data(tmp_path, monkeypatch)
    resp = client.post(
        "/api/v1/portfolio/command",
        json={"action": "set", "path": "meta.tagline", "value": "unauthorized"},
    )
    assert resp.status_code == 403


def test_command_honest_judge_valid_and_malicious_inputs(tmp_path: Path, monkeypatch) -> None:
    monkeypatch.setenv("PORTFOLIO_ADMIN_TOKEN", "test-secret-token")
    client, dst = _client_with_temp_data(tmp_path, monkeypatch)
    headers = {"X-Admin-Token": "test-secret-token"}

    # Known-good PASS
    ok = client.post(
        "/api/v1/portfolio/command",
        headers=headers,
        json={"action": "set", "path": "meta.tagline", "value": "Updated via FastAPI"},
    )
    assert ok.status_code == 200
    assert ok.json()["persisted"] is True
    assert json.loads(dst.read_text(encoding="utf-8"))["meta"]["tagline"] == "Updated via FastAPI"

    # Deliberate-fail: wrong token
    bad_tok = client.post(
        "/api/v1/portfolio/command",
        headers={"X-Admin-Token": "wrong"},
        json={"action": "set", "path": "meta.tagline", "value": "nope"},
    )
    assert bad_tok.status_code == 403

    # Deliberate-fail: prototype pollution key
    bad_key = client.post(
        "/api/v1/portfolio/command",
        headers=headers,
        json={"action": "set", "path": "__proto__.polluted", "value": "yes"},
    )
    assert bad_key.status_code == 400

    # Deliberate-fail: javascript URL scheme
    bad_url = client.post(
        "/api/v1/portfolio/command",
        headers=headers,
        json={"action": "set", "path": "social.linkedin", "value": "javascript:alert(1)"},
    )
    assert bad_url.status_code == 400


def test_contact_validation_and_honest_status(tmp_path: Path, monkeypatch) -> None:
    monkeypatch.delenv("CONTACT_WEBHOOK_URL", raising=False)
    monkeypatch.setenv("ALLOW_LOCAL_INBOX", "false")
    client, _ = _client_with_temp_data(tmp_path, monkeypatch)

    # Deliberate-fail: invalid email
    bad = client.post(
        "/api/v1/contact",
        json={"name": "Alex", "email": "not-an-email", "message": "Hello world!"},
    )
    assert bad.status_code == 400

    # Honest NOT_CONFIGURED when no webhook & local inbox off
    nc = client.post(
        "/api/v1/contact",
        json={"name": "Alex", "email": "alex@example.com", "message": "Hello world!"},
    )
    assert nc.status_code == 202
    assert nc.json()["status"] == "NOT_CONFIGURED"

    # Local inbox enabled -> SAVED_LOCAL
    monkeypatch.setenv("ALLOW_LOCAL_INBOX", "true")
    saved = client.post(
        "/api/v1/contact",
        json={"name": "Alex", "email": "alex@example.com", "message": "Testing local inbox"},
    )
    assert saved.status_code == 201
    assert saved.json()["status"] == "SAVED_LOCAL"


def test_redirects_known_good_and_deliberate_fail(tmp_path: Path, monkeypatch) -> None:
    client, _ = _client_with_temp_data(tmp_path, monkeypatch)
    r_gh = client.get("/go/github", follow_redirects=False)
    assert r_gh.status_code == 307
    assert r_gh.headers["location"] == "https://github.com/ankittomar9"

    r_missing = client.get("/go/nonexistent-target", follow_redirects=False)
    assert r_missing.status_code == 404


def test_private_metrics_fail_closed_and_filter_bots(tmp_path: Path, monkeypatch) -> None:
    monkeypatch.delenv("PORTFOLIO_ADMIN_TOKEN", raising=False)
    monkeypatch.delenv("UPSTASH_REDIS_REST_URL", raising=False)
    monkeypatch.delenv("UPSTASH_REDIS_REST_TOKEN", raising=False)
    client, _ = _client_with_temp_data(tmp_path, monkeypatch)

    # Deliberate-fail: admin metrics blocked when token unset
    denied = client.get("/api/v1/admin/metrics")
    assert denied.status_code == 403

    monkeypatch.setenv("PORTFOLIO_ADMIN_TOKEN", "metrics-test-token")
    monkeypatch.setenv("METRICS_SALT", "unit-test-salt")

    # Record 1 human hit, 1 bot hit, and 1 redirect click
    r_human = client.post(
        "/api/v1/hit",
        headers={"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/131.0"},
        json={"path": "/", "referrer": "https://github.com/ankittomar9?tab=repositories"},
    )
    assert r_human.status_code == 202
    assert r_human.json() == {"status": "recorded"}

    r_bot = client.post(
        "/api/v1/hit",
        headers={"User-Agent": "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)"},
        json={"path": "/robots.txt", "referrer": ""},
    )
    assert r_bot.status_code == 202

    r_go = client.get(
        "/go/github",
        headers={"User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X) Safari/605.1"},
        follow_redirects=False,
    )
    assert r_go.status_code == 307

    # Wrong token still rejected (403)
    bad = client.get("/api/v1/admin/metrics", headers={"X-Admin-Token": "wrong"})
    assert bad.status_code == 403

    # Valid token returns aggregate, bot-filtered, privacy-hashed metrics with NO raw IP
    ok = client.get("/api/v1/admin/metrics", headers={"X-Admin-Token": "metrics-test-token"})
    assert ok.status_code == 200
    body = ok.json()
    assert body["totalHits"] == 3
    assert body["humanHits"] == 2
    assert body["botHits"] == 1
    assert body["uniqueDailyVisitors"] == 2
    assert body["topReferrers"]["github.com"] == 1
    assert body["redirectClicks"]["/go/github"] == 1
    assert "testclient" not in json.dumps(body)
    assert "127.0.0.1" not in json.dumps(body)
