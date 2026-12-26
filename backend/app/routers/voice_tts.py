import asyncio
from collections import OrderedDict
import logging
import re
from typing import Optional

from fastapi import APIRouter, HTTPException, Response, status
from pydantic import BaseModel, Field

try:
    import edge_tts
except ImportError:  # pragma: no cover - handled cleanly at runtime
    edge_tts = None  # type: ignore[assignment]

logger = logging.getLogger(__name__)

router = APIRouter()

MAX_TTS_CHARS = 600
MAX_CACHE_ENTRIES = 64
MAX_CACHED_BYTES = 250_000
TTS_TIMEOUT_SECONDS = 12.0

# Curated Microsoft Neural Studio Voices mapped to all 10 GrowthAI languages.
# Strictly allowlisted to prevent arbitrary parameter injection.
STUDIO_VOICES: list[dict[str, str]] = [
    # English (US) — Default
    {"id": "en-US-AriaNeural", "lang": "en", "label": "Aria (US Studio Female)", "gender": "Female", "style": "Expressive & Crisp"},
    {"id": "en-US-AndrewMultilingualNeural", "lang": "en", "label": "Andrew (Multilingual Male)", "gender": "Male", "style": "Warm & Executive"},
    {"id": "en-US-AvaMultilingualNeural", "lang": "en", "label": "Ava (Multilingual Female)", "gender": "Female", "style": "Natural & Conversational"},
    # Arabic (UAE)
    {"id": "ar-AE-FatimaNeural", "lang": "ar", "label": "Fatima (UAE Arabic Female)", "gender": "Female", "style": "Clear & Executive"},
    {"id": "ar-AE-HamdanNeural", "lang": "ar", "label": "Hamdan (UAE Arabic Male)", "gender": "Male", "style": "Calm & Professional"},
    # French (Canada)
    {"id": "fr-CA-SylvieNeural", "lang": "fr", "label": "Sylvie (Canada French Female)", "gender": "Female", "style": "Warm & Clear"},
    {"id": "fr-CA-JeanNeural", "lang": "fr", "label": "Jean (Canada French Male)", "gender": "Male", "style": "Confident & Modern"},
    # Russian
    {"id": "ru-RU-SvetlanaNeural", "lang": "ru", "label": "Svetlana (Russian Female)", "gender": "Female", "style": "Crisp & Natural"},
    {"id": "ru-RU-DmitryNeural", "lang": "ru", "label": "Dmitry (Russian Male)", "gender": "Male", "style": "Deep & Clear"},
    # Spanish
    {"id": "es-ES-ElviraNeural", "lang": "es", "label": "Elvira (Spanish Female)", "gender": "Female", "style": "Energetic & Clear"},
    {"id": "es-ES-AlvaroNeural", "lang": "es", "label": "Alvaro (Spanish Male)", "gender": "Male", "style": "Warm & Assured"},
    # German
    {"id": "de-DE-TanjaNeural", "lang": "de", "label": "Tanja (German Female)", "gender": "Female", "style": "Precise & Friendly"},
    {"id": "de-DE-ChristophNeural", "lang": "de", "label": "Christoph (German Male)", "gender": "Male", "style": "Executive & Clear"},
    # Chinese
    {"id": "zh-CN-XiaoxiaoNeural", "lang": "zh", "label": "Xiaoxiao (Mandarin Female)", "gender": "Female", "style": "Expressive & Natural"},
    {"id": "zh-CN-YunxiNeural", "lang": "zh", "label": "Yunxi (Mandarin Male)", "gender": "Male", "style": "Modern & Smooth"},
    # Hindi (#8)
    {"id": "hi-IN-SwaraNeural", "lang": "hi", "label": "Swara (Hindi Studio Female)", "gender": "Female", "style": "Warm & Human-Like"},
    {"id": "hi-IN-MadhurNeural", "lang": "hi", "label": "Madhur (Hindi Studio Male)", "gender": "Male", "style": "Clear & Confident"},
    # Portuguese
    {"id": "pt-BR-FranciscaNeural", "lang": "pt", "label": "Francisca (Portuguese Female)", "gender": "Female", "style": "Friendly & Bright"},
    {"id": "pt-BR-AntonioNeural", "lang": "pt", "label": "Antonio (Portuguese Male)", "gender": "Male", "style": "Smooth & Clear"},
    # Japanese
    {"id": "ja-JP-NanamiNeural", "lang": "ja", "label": "Nanami (Japanese Female)", "gender": "Female", "style": "Clear & Polite"},
    {"id": "ja-JP-KeitaNeural", "lang": "ja", "label": "Keita (Japanese Male)", "gender": "Male", "style": "Calm & Crisp"},
]

ALLOWED_VOICE_IDS: set[str] = {v["id"] for v in STUDIO_VOICES}

DEFAULT_VOICE_BY_LANG: dict[str, str] = {
    "en": "en-US-AriaNeural",
    "ar": "ar-AE-FatimaNeural",
    "fr": "fr-CA-SylvieNeural",
    "ru": "ru-RU-SvetlanaNeural",
    "es": "es-ES-ElviraNeural",
    "de": "de-DE-TanjaNeural",
    "zh": "zh-CN-XiaoxiaoNeural",
    "hi": "hi-IN-SwaraNeural",
    "pt": "pt-BR-FranciscaNeural",
    "ja": "ja-JP-NanamiNeural",
}

_URL_RE = re.compile(r"https?://\S+")
_MD_RE = re.compile(r"[`*_#>~]+")
_WS_RE = re.compile(r"\s+")
_CTRL_RE = re.compile(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]")

_audio_cache: "OrderedDict[tuple[str, str, str, str], bytes]" = OrderedDict()


class TTSRequest(BaseModel):
    text: str = Field(..., min_length=1, max_length=1000)
    lang: str = Field(default="en", min_length=2, max_length=10)
    voice: Optional[str] = Field(default=None, max_length=80)
    rate_percent: int = Field(default=2, ge=-30, le=40)
    pitch_hz: int = Field(default=0, ge=-20, le=20)


def sanitize_tts_text(raw: str) -> str:
    text = _CTRL_RE.sub("", raw or "")
    text = _URL_RE.sub("", text)
    text = _MD_RE.sub(" ", text)
    text = _WS_RE.sub(" ", text).strip()
    if not text:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Text must not be empty.",
        )
    if len(text) > MAX_TTS_CHARS:
        text = text[:MAX_TTS_CHARS].rsplit(" ", 1)[0].strip() or text[:MAX_TTS_CHARS]
    return text


def resolve_voice(lang: str, requested_voice: Optional[str]) -> str:
    if requested_voice:
        clean_voice = requested_voice.strip()
        if clean_voice not in ALLOWED_VOICE_IDS:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Unsupported studio voice selected.",
            )
        return clean_voice
    short_lang = (lang or "en").strip().lower().split("-")[0]
    return DEFAULT_VOICE_BY_LANG.get(short_lang, DEFAULT_VOICE_BY_LANG["en"])


def format_rate(rate_percent: int) -> str:
    clamped = max(-30, min(40, int(rate_percent)))
    return f"+{clamped}%" if clamped >= 0 else f"{clamped}%"


def format_pitch(pitch_hz: int) -> str:
    clamped = max(-20, min(20, int(pitch_hz)))
    return f"+{clamped}Hz" if clamped >= 0 else f"{clamped}Hz"


def _cache_get(key: tuple[str, str, str, str]) -> Optional[bytes]:
    data = _audio_cache.get(key)
    if data is not None:
        _audio_cache.move_to_end(key)
    return data


def _cache_put(key: tuple[str, str, str, str], data: bytes) -> None:
    if not data or len(data) > MAX_CACHED_BYTES:
        return
    _audio_cache[key] = data
    _audio_cache.move_to_end(key)
    while len(_audio_cache) > MAX_CACHE_ENTRIES:
        _audio_cache.popitem(last=False)


async def synthesize_edge_mp3(text: str, voice: str, rate: str, pitch: str) -> bytes:
    if edge_tts is None:
        raise RuntimeError("edge-tts package is not installed")
    communicate = edge_tts.Communicate(text=text, voice=voice, rate=rate, pitch=pitch)
    chunks: list[bytes] = []
    async for chunk in communicate.stream():
        if chunk.get("type") == "audio":
            audio_data = chunk.get("data")
            if isinstance(audio_data, (bytes, bytearray)):
                chunks.append(bytes(audio_data))
    return b"".join(chunks)


@router.get("/status")
async def voice_status():
    return {
        "engine": "edge-tts",
        "provider": "Microsoft Neural Studio Voices",
        "cost": "$0 (unlimited, no API key required)",
        "installed": edge_tts is not None,
        "voices_count": len(STUDIO_VOICES),
        "languages_count": len(DEFAULT_VOICE_BY_LANG),
        "cached_phrases": len(_audio_cache),
    }


@router.get("/voices")
async def list_studio_voices():
    return {
        "engine": "edge-tts",
        "defaults": DEFAULT_VOICE_BY_LANG,
        "voices": STUDIO_VOICES,
    }


@router.post("/tts")
async def generate_studio_tts(payload: TTSRequest):
    text = sanitize_tts_text(payload.text)
    voice = resolve_voice(payload.lang, payload.voice)
    rate = format_rate(payload.rate_percent)
    pitch = format_pitch(payload.pitch_hz)

    cache_key = (voice, rate, pitch, text)
    cached = _cache_get(cache_key)
    if cached is not None:
        return Response(
            content=cached,
            media_type="audio/mpeg",
            headers={
                "Cache-Control": "public, max-age=3600",
                "X-Voice-Engine": "edge-tts",
                "X-Voice-Name": voice,
                "X-Voice-Cache": "hit",
            },
        )

    try:
        audio_bytes = await asyncio.wait_for(
            synthesize_edge_mp3(text=text, voice=voice, rate=rate, pitch=pitch),
            timeout=TTS_TIMEOUT_SECONDS,
        )
    except asyncio.TimeoutError:
        logger.warning("edge-tts timed out for voice=%s", voice)
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Studio voice engine timed out. Falling back to browser voice.",
        )
    except Exception as exc:
        logger.warning("edge-tts synthesis failed for voice=%s: %s", voice, exc)
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Studio voice engine temporarily unavailable.",
        )

    if not audio_bytes:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Studio voice engine returned empty audio.",
        )

    _cache_put(cache_key, audio_bytes)

    return Response(
        content=audio_bytes,
        media_type="audio/mpeg",
        headers={
            "Cache-Control": "public, max-age=3600",
            "X-Voice-Engine": "edge-tts",
            "X-Voice-Name": voice,
            "X-Voice-Cache": "miss",
        },
    )
