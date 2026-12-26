import pytest
from fastapi import FastAPI, HTTPException
from fastapi.testclient import TestClient

from app.routers import voice_tts


def _make_app() -> FastAPI:
    app = FastAPI()
    app.include_router(voice_tts.router, prefix="/api/voice")
    return app


def test_all_10_languages_have_allowlisted_defaults():
    expected = {"en", "ar", "fr", "ru", "es", "de", "zh", "hi", "pt", "ja"}
    assert set(voice_tts.DEFAULT_VOICE_BY_LANG.keys()) == expected
    for lang, voice_id in voice_tts.DEFAULT_VOICE_BY_LANG.items():
        assert voice_id in voice_tts.ALLOWED_VOICE_IDS, f"Missing allowlist voice for {lang}"


def test_resolve_voice_and_reject_unknown():
    assert voice_tts.resolve_voice("en", None) == "en-US-AriaNeural"
    assert voice_tts.resolve_voice("hi-IN", None) == "hi-IN-SwaraNeural"
    assert voice_tts.resolve_voice("xx", None) == "en-US-AriaNeural"
    assert voice_tts.resolve_voice("en", "hi-IN-MadhurNeural") == "hi-IN-MadhurNeural"
    with pytest.raises(HTTPException) as exc:
        voice_tts.resolve_voice("en", "evil-voice-injection")
    assert exc.value.status_code == 400


def test_format_rate_and_pitch_clamping():
    assert voice_tts.format_rate(0) == "+0%"
    assert voice_tts.format_rate(12) == "+12%"
    assert voice_tts.format_rate(-15) == "-15%"
    assert voice_tts.format_rate(999) == "+40%"
    assert voice_tts.format_rate(-999) == "-30%"
    assert voice_tts.format_pitch(0) == "+0Hz"
    assert voice_tts.format_pitch(50) == "+20Hz"
    assert voice_tts.format_pitch(-50) == "-20Hz"


def test_sanitize_tts_text_cleans_and_truncates():
    cleaned = voice_tts.sanitize_tts_text("Hello **GrowthAI** https://example.com  #live\x00!")
    assert "https://" not in cleaned
    assert "**" not in cleaned
    assert "#" not in cleaned
    assert "\x00" not in cleaned

    long_text = " ".join(["GrowthAI"] * 200)
    truncated = voice_tts.sanitize_tts_text(long_text)
    assert len(truncated) <= voice_tts.MAX_TTS_CHARS

    with pytest.raises(HTTPException) as exc:
        voice_tts.sanitize_tts_text("   https://only-url.example  ")
    assert exc.value.status_code == 400


def test_tts_endpoint_caches_and_lists_voices(monkeypatch):
    voice_tts._audio_cache.clear()
    calls = {"count": 0}
    fake_mp3 = b"ID3\x04\x00\x00\x00\x00\x00\x00" + b"\xff\xfb\x90\x00" * 40

    async def fake_synth(text: str, voice: str, rate: str, pitch: str) -> bytes:
        calls["count"] += 1
        assert voice == "hi-IN-SwaraNeural"
        assert rate == "+4%"
        return fake_mp3

    monkeypatch.setattr(voice_tts, "synthesize_edge_mp3", fake_synth)

    client = TestClient(_make_app())

    r_voices = client.get("/api/voice/voices")
    assert r_voices.status_code == 200
    assert len(r_voices.json()["voices"]) >= 20

    r_status = client.get("/api/voice/status")
    assert r_status.status_code == 200
    assert r_status.json()["engine"] == "edge-tts"

    r1 = client.post(
        "/api/voice/tts",
        json={"text": "Namaste GrowthAI!", "lang": "hi", "rate_percent": 4},
    )
    assert r1.status_code == 200
    assert r1.headers["content-type"].startswith("audio/mpeg")
    assert r1.headers["x-voice-cache"] == "miss"
    assert r1.headers["x-voice-name"] == "hi-IN-SwaraNeural"
    assert r1.content == fake_mp3

    r2 = client.post(
        "/api/voice/tts",
        json={"text": "Namaste GrowthAI!", "lang": "hi", "rate_percent": 4},
    )
    assert r2.status_code == 200
    assert r2.headers["x-voice-cache"] == "hit"
    assert calls["count"] == 1


def test_tts_endpoint_returns_503_on_upstream_error(monkeypatch):
    voice_tts._audio_cache.clear()

    async def broken_synth(text: str, voice: str, rate: str, pitch: str) -> bytes:
        raise RuntimeError("network down")

    monkeypatch.setattr(voice_tts, "synthesize_edge_mp3", broken_synth)
    client = TestClient(_make_app())

    r = client.post("/api/voice/tts", json={"text": "Hello failure test", "lang": "en"})
    assert r.status_code == 503
