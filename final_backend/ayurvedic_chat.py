import os
import re

import requests

try:
    from dotenv import load_dotenv
except ImportError:
    load_dotenv = None


def _load_env_file(path: str):
    if not os.path.exists(path):
        return
    with open(path, "r", encoding="utf-8") as f:
        for line in f:
            raw = line.strip()
            if not raw or raw.startswith("#") or "=" not in raw:
                continue
            key, value = raw.split("=", 1)
            key = key.strip()
            value = value.strip().strip('"').strip("'")
            if key and key not in os.environ:
                os.environ[key] = value


if load_dotenv:
    load_dotenv()
    load_dotenv("../.env")
else:
    _load_env_file(".env")
    _load_env_file("../.env")

CLAUDE_API_KEY = os.getenv("CLAUDE_API_KEY")
CLAUDE_MODEL = os.getenv("CLAUDE_MODEL", "")
CLAUDE_BASE_URL = os.getenv("CLAUDE_BASE_URL", "https://api.anthropic.com/v1/messages")
CLAUDE_MODELS_URL = os.getenv("CLAUDE_MODELS_URL", "https://api.anthropic.com/v1/models")
CLAUDE_MODEL_CANDIDATES = []
CLAUDE_WORKING_MODEL = None

CHAT_MEMORY = {}


def _discover_claude_models():
    if not CLAUDE_API_KEY:
        return []
    try:
        response = requests.get(
            CLAUDE_MODELS_URL,
            headers={
                "x-api-key": CLAUDE_API_KEY,
                "anthropic-version": "2023-06-01",
            },
            timeout=10,
        )
        if response.status_code >= 400:
            return []
        data = response.json().get("data", [])
        return [m.get("id") for m in data if m.get("id")]
    except Exception:
        return []


def _resolve_models():
    global CLAUDE_MODEL_CANDIDATES
    if CLAUDE_MODEL_CANDIDATES:
        return CLAUDE_MODEL_CANDIDATES
    discovered = _discover_claude_models()
    ordered = []
    if CLAUDE_MODEL:
        ordered.append(CLAUDE_MODEL)
    if CLAUDE_WORKING_MODEL:
        ordered.append(CLAUDE_WORKING_MODEL)
    ordered.extend([m for m in discovered if "sonnet" in m])
    ordered.extend([m for m in discovered if "haiku" in m])
    ordered.extend(discovered)
    deduped = []
    for model_name in ordered:
        if model_name and model_name not in deduped:
            deduped.append(model_name)
    CLAUDE_MODEL_CANDIDATES = deduped
    return CLAUDE_MODEL_CANDIDATES


def clean_response(text: str) -> str:
    text = text or ""
    text = re.sub(r"\n{3,}", "\n\n", text).strip()
    if len(text) < 5:
        text = "Here are some gentle Ayurvedic suggestions that may help."
    if not text.startswith("🌿"):
        text = "🌿 " + text
    return text


def ayurvedic_chat(user_id: str, message: str):
    if not CLAUDE_API_KEY:
        return "🌿 Claude API key is missing. Please set CLAUDE_API_KEY in the server environment."

    memory = CHAT_MEMORY.get(user_id, [])
    payload_messages = []
    for turn in memory[-4:]:
        payload_messages.append({"role": "user", "content": turn["user"]})
        payload_messages.append({"role": "assistant", "content": turn["bot"]})
    payload_messages.append({"role": "user", "content": message})

    system_prompt = (
        "You are AyurCare AI, a senior Ayurvedic wellness guide with deep practical knowledge. "
        "Give specific, actionable, context-aware Ayurvedic advice using terms like dosha, dinacharya, ahara-vihara, "
        "and suitable herbs/remedies where relevant. Keep responses clear, practical, and safe. "
        "Do not provide definitive diagnosis or emergency claims."
    )

    models = _resolve_models()
    if not models:
        return "🌿 Claude model list is unavailable right now. Please check API key/model access."

    global CLAUDE_WORKING_MODEL
    last_error = "Claude request failed."
    for model_name in models:
        try:
            response = requests.post(
                CLAUDE_BASE_URL,
                headers={
                    "x-api-key": CLAUDE_API_KEY,
                    "anthropic-version": "2023-06-01",
                    "content-type": "application/json",
                },
                json={
                    "model": model_name,
                    "max_tokens": 320,
                    "system": system_prompt,
                    "messages": payload_messages,
                },
                timeout=25,
            )
            if response.status_code >= 400:
                last_error = f"{response.status_code}: {response.text[:120]}"
                continue

            data = response.json()
            parts = data.get("content", [])
            raw = "".join(part.get("text", "") for part in parts if part.get("type") == "text")
            reply = clean_response(raw)
            CLAUDE_WORKING_MODEL = model_name
            CHAT_MEMORY.setdefault(user_id, []).append({"user": message, "bot": reply})
            return reply
        except Exception as e:
            last_error = str(e)
            continue

    return f"🌿 Claude could not respond right now ({last_error}). Please try again."
