"""Choosing, per meeting, whether it is processed locally (GPU) or in the cloud."""

from types import SimpleNamespace

import pytest
from fastapi.testclient import TestClient

from app.config import Settings
from app.pipeline.llm_clients import ClaudeClient, OllamaClient, make_llm_client
from app.pipeline.runner import meeting_settings


def _with_local_models(monkeypatch: pytest.MonkeyPatch, installed: bool) -> None:
    monkeypatch.setattr("importlib.util.find_spec", lambda name: object() if installed else None)


def test_providers_offered_depend_on_models_and_keys(monkeypatch: pytest.MonkeyPatch) -> None:
    keys = {"assemblyai_api_key": "aai-test", "anthropic_api_key": "sk-test"}
    _with_local_models(monkeypatch, installed=True)
    assert Settings(ai_mode="real", **keys).available_providers == ["local", "cloud"]
    assert Settings(ai_mode="real").available_providers == ["local"]
    assert Settings(ai_mode="fake", **keys).available_providers == []
    _with_local_models(monkeypatch, installed=False)  # e.g. the small cloud server
    assert Settings(ai_mode="real", **keys).available_providers == ["cloud"]


def test_for_provider_switches_only_the_provider() -> None:
    base = Settings(ai_mode="real", ai_provider="cloud", anthropic_api_key="sk-test")
    local = base.for_provider("local")
    assert local.ai_provider == "local" and not local.uses_cloud_ai
    assert local.anthropic_api_key == "sk-test"
    assert base.ai_provider == "cloud"  # the shared settings are not changed
    assert base.for_provider(None) is base
    assert isinstance(make_llm_client(local, "llm"), OllamaClient)
    assert isinstance(make_llm_client(base, "llm"), ClaudeClient)


def test_meeting_uses_its_chosen_provider_when_available(monkeypatch: pytest.MonkeyPatch) -> None:
    _with_local_models(monkeypatch, installed=True)
    server = Settings(ai_mode="real", ai_provider="cloud", assemblyai_api_key="a", anthropic_api_key="b")

    def meeting(config: dict) -> SimpleNamespace:
        return SimpleNamespace(job=SimpleNamespace(configuration=config))

    assert meeting_settings(server, meeting({"ai_provider": "local"})).ai_provider == "local"  # type: ignore[arg-type]
    assert meeting_settings(server, meeting({})).ai_provider == "cloud"  # type: ignore[arg-type]
    _with_local_models(monkeypatch, installed=False)
    # A choice the server can no longer honour falls back to the server default.
    assert meeting_settings(server, meeting({"ai_provider": "local"})).ai_provider == "cloud"  # type: ignore[arg-type]


def test_upload_rejects_a_provider_the_server_does_not_offer(client: TestClient, auth: dict[str, str]) -> None:
    assert client.get("/api/config").json()["providers"] == []  # tests run in fake mode
    resp = client.post(
        "/api/meetings",
        headers=auth,
        files={"file": ("standup.mp3", b"ID3fake-audio-bytes", "audio/mpeg")},
        data={"title": "Weekly sync", "model": "llm", "provider": "cloud"},
    )
    assert resp.status_code == 400
    assert "not set up" in resp.json()["detail"]
