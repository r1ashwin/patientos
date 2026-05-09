# import os
# import subprocess
# from medicine_parser import parse_medicines

# SCAN_MODEL = "qwen2.5vl:cuda"     # or your CPU model
# SCAN_OUTPUT_DIR = "scan_output"
# os.makedirs(SCAN_OUTPUT_DIR, exist_ok=True)

# # ---------------------------------------------------------
# # Check llama-scan installation
# # ---------------------------------------------------------
# def check_llama_scan():
#     try:
#         subprocess.run(
#             ["llama-scan", "--help"],
#             stdout=subprocess.PIPE,
#             stderr=subprocess.PIPE
#         )
#         return True
#     except FileNotFoundError:
#         return False


# # ---------------------------------------------------------
# # Run llama-scan EXACTLY like your standalone script
# # ---------------------------------------------------------
# def run_llama_scan(image_path: str):
#     """
#     Runs llama-scan on an image and returns raw extracted text.
#     EXACT behavior of your script.
#     """

#     if not os.path.exists(image_path):
#         return f"[ERROR] File not found: {image_path}"

#     if not check_llama_scan():
#         return (
#             "❌ llama-scan is not installed.\n"
#             "Install using:\n"
#             "pip install llama-scan"
#         )

#     print("🔍 Running llama-scan...\n")

#     cmd = [
#         "llama-scan",
#         image_path,
#         "--output", SCAN_OUTPUT_DIR,
#         "--model", SCAN_MODEL,
#         "--stdout"
#     ]

#     process = subprocess.Popen(
#         cmd,
#         stdout=subprocess.PIPE,
#         stderr=subprocess.PIPE,
#         text=True
#     )

#     raw_text = ""

#     for line in process.stdout:
#         print(line, end="")
#         raw_text += line

#     process.wait()

#     print("\n\n🎉 Finished. Output saved to:", SCAN_OUTPUT_DIR)

#     return raw_text.strip()


# # ---------------------------------------------------------
# # Chat wrapper used by FastAPI endpoint
# # ---------------------------------------------------------
# def medical_records_chat(user_id: str, image_path: str):
#     """
#     Runs llama-scan once → parses medicines → returns structured OCR.
#     """
#     # ONLY ONE SCAN (not two)
#     raw_ocr = run_llama_scan(image_path)

#     # Parse extracted text
#     parsed = parse_medicines(raw_ocr)

#     return {
#         "user_id": user_id,
#         "ocr_raw": raw_ocr,
#         "ocr_parsed": parsed
#     }



import base64
import mimetypes
import os

import requests

from medicine_parser import parse_medicines

try:
    from dotenv import load_dotenv
except ImportError:
    load_dotenv = None

if load_dotenv:
    load_dotenv()
    load_dotenv("../.env")

CLAUDE_API_KEY = os.getenv("CLAUDE_API_KEY")
CLAUDE_MESSAGES_URL = os.getenv("CLAUDE_BASE_URL", "https://api.anthropic.com/v1/messages")
CLAUDE_MODELS_URL = os.getenv("CLAUDE_MODELS_URL", "https://api.anthropic.com/v1/models")
CLAUDE_OCR_MODEL = os.getenv("CLAUDE_OCR_MODEL", "")
_MODEL_CACHE = None


def _discover_model():
    global _MODEL_CACHE
    if _MODEL_CACHE:
        return _MODEL_CACHE
    if CLAUDE_OCR_MODEL:
        _MODEL_CACHE = CLAUDE_OCR_MODEL
        return _MODEL_CACHE
    if not CLAUDE_API_KEY:
        return None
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
            return None
        models = [m.get("id") for m in response.json().get("data", []) if m.get("id")]
        preferred = [m for m in models if "sonnet" in m] + [m for m in models if "haiku" in m] + models
        _MODEL_CACHE = preferred[0] if preferred else None
        return _MODEL_CACHE
    except Exception:
        return None


def run_claude_ocr(file_path: str):
    if not os.path.exists(file_path):
        return f"[ERROR] File not found: {file_path}"
    if not CLAUDE_API_KEY:
        return "[ERROR] CLAUDE_API_KEY not configured"

    model = _discover_model()
    if not model:
        return "[ERROR] Claude OCR model unavailable"

    with open(file_path, "rb") as f:
        content_bytes = f.read()

    media_type = mimetypes.guess_type(file_path)[0] or "application/octet-stream"
    encoded = base64.b64encode(content_bytes).decode("utf-8")

    if media_type.startswith("image/"):
        attachment = {
            "type": "image",
            "source": {"type": "base64", "media_type": media_type, "data": encoded},
        }
    elif media_type == "application/pdf":
        attachment = {
            "type": "document",
            "source": {"type": "base64", "media_type": media_type, "data": encoded},
        }
    else:
        return f"[ERROR] Unsupported media type for OCR: {media_type}"

    try:
        response = requests.post(
            CLAUDE_MESSAGES_URL,
            headers={
                "x-api-key": CLAUDE_API_KEY,
                "anthropic-version": "2023-06-01",
                "content-type": "application/json",
            },
            json={
                "model": model,
                "max_tokens": 1200,
                "messages": [
                    {
                        "role": "user",
                        "content": [
                            {
                                "type": "text",
                                "text": (
                                    "Extract all visible medical text from this file. "
                                    "Return plain text only, preserving line breaks. "
                                    "Do not summarize."
                                ),
                            },
                            attachment,
                        ],
                    }
                ],
            },
            timeout=45,
        )
        if response.status_code >= 400:
            return f"[ERROR] Claude OCR failed: {response.status_code}"

        parts = response.json().get("content", [])
        raw = "".join(part.get("text", "") for part in parts if part.get("type") == "text")
        return raw.strip()
    except Exception as e:
        return f"[ERROR] Claude OCR exception: {e}"


# -------------------------------------------------------
# FIXED — THIS MUST EXIST FOR main.py to import it
# -------------------------------------------------------
def medical_records_chat(user_id: str, image_path: str):
    """
    Performs OCR → parses medicines → returns structured output.
    """
    raw_ocr = run_claude_ocr(image_path)
    parsed = parse_medicines(raw_ocr)

    return {
        "user_id": user_id,
        "ocr_raw": raw_ocr,
        "ocr_parsed": parsed
    }
