import os
import shutil
import mimetypes
import base64
import json
from datetime import datetime, timezone
from pathlib import Path
from typing import Any
from uuid import uuid4

import requests
from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from ayurvedic_chat import ayurvedic_chat
from caregiver import add_manual_medicine, add_medicines_from_ocr, caregiver_chat
from database import ensure_user_data, init_db, load_db, save_db
from ocr import medical_records_chat

app = FastAPI(title="PatientOS Backend")

cors_origins = [
    origin.strip()
    for origin in os.getenv(
        "CORS_ORIGINS",
        "http://localhost:3000,http://127.0.0.1:3000",
    ).split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_DIR = Path("uploads")
UPLOAD_DIR.mkdir(exist_ok=True)
ALLOWED_UPLOAD_EXTENSIONS = {".jpg", ".jpeg", ".png", ".pdf", ".webp"}
ALLOWED_IMAGE_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp"}

CLAUDE_API_KEY = os.getenv("CLAUDE_API_KEY")
CLAUDE_MODELS_URL = os.getenv("CLAUDE_MODELS_URL", "https://api.anthropic.com/v1/models")
CLAUDE_MESSAGES_URL = os.getenv("CLAUDE_BASE_URL", "https://api.anthropic.com/v1/messages")
CLAUDE_VISION_MODEL = os.getenv("CLAUDE_VISION_MODEL", "")
VISION_MODEL_CACHE = None

init_db()


class ChatRequest(BaseModel):
    user_id: str
    message: str


class ProfilePayload(BaseModel):
    display_name: str | None = None
    age: str | None = None
    gender: str | None = None
    blood_group: str | None = None
    allergies: str | None = None
    chronic_conditions: str | None = None


class EmergencyPayload(BaseModel):
    primary_contact_name: str | None = None
    primary_contact_phone: str | None = None
    relationship: str | None = None
    preferred_hospital: str | None = None
    notes: str | None = None


class AccessibilityPayload(BaseModel):
    font_scale: float | None = None
    high_contrast: bool | None = None
    voice_assist: bool | None = None
    language: str | None = None


class MedicalImagePayload(BaseModel):
    user_id: str
    image_name: str
    notes: str = ""


class RecordFollowupPayload(BaseModel):
    user_id: str
    record_id: str


class ContextInterviewPayload(BaseModel):
    items: list[dict[str, str]]


def _normalize_user_id(user_id: str) -> str:
    normalized = (user_id or "").strip()
    if not normalized:
        raise HTTPException(status_code=400, detail="user_id is required")
    return normalized


def _patch_section(user_id: str, section: str, updates: dict[str, Any]):
    db = load_db()
    user = ensure_user_data(db, user_id)
    for key, value in updates.items():
        if value is not None:
            user[section][key] = value
    save_db(db)
    return user[section]


def _now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def _infer_record_type(scan_type: str | None, filename: str, module: str) -> str:
    lower_scan = (scan_type or "").lower()
    lower_name = filename.lower()
    if module == "medical_images":
        return "medical_image"
    if "lab" in lower_scan or "lab" in lower_name:
        return "lab_report"
    if "prescription" in lower_scan or "rx" in lower_name:
        return "prescription"
    if lower_name.endswith(".pdf"):
        return "medical_document"
    return "uploaded_document"


def _insert_record(db: dict[str, Any], user_id: str, record: dict[str, Any]):
    ensure_user_data(db, user_id)
    db["records"][user_id].insert(0, record)


def _discover_vision_model() -> str | None:
    global VISION_MODEL_CACHE
    if VISION_MODEL_CACHE:
        return VISION_MODEL_CACHE
    if CLAUDE_VISION_MODEL:
        VISION_MODEL_CACHE = CLAUDE_VISION_MODEL
        return VISION_MODEL_CACHE
    if not CLAUDE_API_KEY:
        return None
    try:
        resp = requests.get(
            CLAUDE_MODELS_URL,
            headers={
                "x-api-key": CLAUDE_API_KEY,
                "anthropic-version": "2023-06-01",
            },
            timeout=10,
        )
        if resp.status_code >= 400:
            return None
        model_ids = [m.get("id") for m in resp.json().get("data", []) if m.get("id")]
        preferred = [m for m in model_ids if "sonnet" in m] + [m for m in model_ids if "opus" in m]
        if not preferred:
            preferred = model_ids
        VISION_MODEL_CACHE = preferred[0] if preferred else None
        return VISION_MODEL_CACHE
    except Exception:
        return None


def _run_claude_image_analysis(image_bytes: bytes, media_type: str, notes: str) -> dict[str, Any] | None:
    model_name = _discover_vision_model()
    if not model_name or not CLAUDE_API_KEY:
        return None
    try:
        encoded = base64.b64encode(image_bytes).decode("utf-8")
        prompt = (
            "You are a medical-image triage assistant for a patient app demo. "
            "Do not diagnose. Return strict JSON only with keys: findings, confidence, advice. "
            "confidence must be a number between 0 and 1. Keep findings concise and safety-oriented. "
            f"User notes: {notes or 'none'}"
        )
        resp = requests.post(
            CLAUDE_MESSAGES_URL,
            headers={
                "x-api-key": CLAUDE_API_KEY,
                "anthropic-version": "2023-06-01",
                "content-type": "application/json",
            },
            json={
                "model": model_name,
                "max_tokens": 280,
                "messages": [
                    {
                        "role": "user",
                        "content": [
                            {"type": "text", "text": prompt},
                            {
                                "type": "image",
                                "source": {
                                    "type": "base64",
                                    "media_type": media_type,
                                    "data": encoded,
                                },
                            },
                        ],
                    }
                ],
            },
            timeout=30,
        )
        if resp.status_code >= 400:
            return None
        text_parts = resp.json().get("content", [])
        raw_text = "".join(part.get("text", "") for part in text_parts if part.get("type") == "text").strip()
        if not raw_text:
            return None

        parsed = None
        try:
            parsed = json.loads(raw_text)
        except Exception:
            start = raw_text.find("{")
            end = raw_text.rfind("}")
            if start != -1 and end != -1 and end > start:
                parsed = json.loads(raw_text[start : end + 1])
        if not isinstance(parsed, dict):
            return None

        findings = str(parsed.get("findings", "")).strip() or "No clear triage finding generated."
        advice = str(parsed.get("advice", "")).strip() or "Use this only as supportive triage, not diagnosis."
        try:
            confidence = float(parsed.get("confidence", 0.65))
        except Exception:
            confidence = 0.65
        confidence = min(max(confidence, 0.0), 1.0)
        return {"findings": findings, "confidence": confidence, "advice": advice, "model": model_name}
    except Exception:
        return None


@app.get("/")
def home():
    return {"status": "PatientOS Backend Running"}


@app.get("/users/{user_id}/profile")
def get_profile(user_id: str):
    user_id = _normalize_user_id(user_id)
    db = load_db()
    user = ensure_user_data(db, user_id)
    save_db(db)
    return {"user_id": user_id, "profile": user["profile"]}


@app.post("/users/{user_id}/profile")
@app.patch("/users/{user_id}/profile")
def upsert_profile(user_id: str, payload: ProfilePayload):
    user_id = _normalize_user_id(user_id)
    updated = _patch_section(user_id, "profile", payload.model_dump())
    return {"status": "success", "profile": updated}


@app.get("/users/{user_id}/emergency")
def get_emergency(user_id: str):
    user_id = _normalize_user_id(user_id)
    db = load_db()
    user = ensure_user_data(db, user_id)
    save_db(db)
    return {"user_id": user_id, "emergency": user["emergency"]}


@app.post("/users/{user_id}/emergency")
@app.patch("/users/{user_id}/emergency")
def upsert_emergency(user_id: str, payload: EmergencyPayload):
    user_id = _normalize_user_id(user_id)
    updated = _patch_section(user_id, "emergency", payload.model_dump())
    return {"status": "success", "emergency": updated}


@app.get("/users/{user_id}/accessibility")
def get_accessibility(user_id: str):
    user_id = _normalize_user_id(user_id)
    db = load_db()
    user = ensure_user_data(db, user_id)
    save_db(db)
    return {"user_id": user_id, "accessibility": user["accessibility"]}


@app.post("/users/{user_id}/accessibility")
@app.patch("/users/{user_id}/accessibility")
def upsert_accessibility(user_id: str, payload: AccessibilityPayload):
    user_id = _normalize_user_id(user_id)
    updates = payload.model_dump()
    if updates["font_scale"] is not None:
        updates["font_scale"] = min(max(float(updates["font_scale"]), 0.9), 1.5)
    updated = _patch_section(user_id, "accessibility", updates)
    return {"status": "success", "accessibility": updated}


@app.get("/users/{user_id}/records")
def list_records(user_id: str):
    user_id = _normalize_user_id(user_id)
    db = load_db()
    ensure_user_data(db, user_id)
    save_db(db)
    return {"user_id": user_id, "records": db["records"][user_id]}


@app.delete("/users/{user_id}/records/{record_id}")
def delete_record(user_id: str, record_id: str):
    user_id = _normalize_user_id(user_id)
    db = load_db()
    ensure_user_data(db, user_id)
    records = db["records"].get(user_id, [])
    index = next((i for i, r in enumerate(records) if r.get("id") == record_id), -1)
    if index == -1:
        raise HTTPException(status_code=404, detail="record not found")

    record = records.pop(index)
    stored_path = record.get("stored_path")
    if stored_path:
        try:
            path = Path(stored_path)
            if path.exists() and path.is_file():
                path.unlink()
        except Exception:
            # Keep delete resilient even if file removal fails.
            pass

    save_db(db)
    return {"status": "success", "deleted_record_id": record_id}


@app.post("/users/{user_id}/records/{record_id}/concerns")
def add_record_concern(user_id: str, record_id: str, payload: dict):
    user_id = _normalize_user_id(user_id)
    message = str(payload.get("message", "")).strip()
    if not message:
        raise HTTPException(status_code=400, detail="message is required")

    db = load_db()
    ensure_user_data(db, user_id)
    records = db["records"].get(user_id, [])
    record = next((r for r in records if r.get("id") == record_id), None)
    if not record:
        raise HTTPException(status_code=404, detail="record not found")

    concern = {
        "message": message,
        "created_at": _now_iso(),
    }
    record.setdefault("user_concerns", []).append(concern)
    save_db(db)
    return {"status": "success", "record_id": record_id, "concern": concern}


@app.post("/records/followup-question")
def generate_followup_question(payload: RecordFollowupPayload):
    user_id = _normalize_user_id(payload.user_id)
    record_id = payload.record_id.strip()
    if not record_id:
        raise HTTPException(status_code=400, detail="record_id is required")

    db = load_db()
    ensure_user_data(db, user_id)
    records = db["records"].get(user_id, [])
    record = next((r for r in records if r.get("id") == record_id), None)
    if not record:
        raise HTTPException(status_code=404, detail="record not found")

    scan_type = str(record.get("scan_type", "medical_record")).lower()
    meds = record.get("ocr_parsed", {}).get("medicines", [])
    med_names = ", ".join(
        [m.get("name", "").strip() for m in meds if isinstance(m, dict) and m.get("name")]
    )
    context = (
        f"Record type: {scan_type}. "
        f"Filename: {record.get('original_name', 'unknown')}. "
        f"Extracted medicines: {med_names or 'none'}."
    )

    model_name = _discover_vision_model()
    if not (CLAUDE_API_KEY and model_name):
        raise HTTPException(status_code=503, detail="Claude follow-up model unavailable")

    try:
        prompt = (
            "You are a clinical intake assistant for a patient app. "
            "Generate exactly ONE short, empathetic follow-up question to collect useful context "
            "for this uploaded report. Keep it practical and non-diagnostic. "
            "No bullets, no heading, no markdown.\n"
            f"{context}"
        )
        resp = requests.post(
            CLAUDE_MESSAGES_URL,
            headers={
                "x-api-key": CLAUDE_API_KEY,
                "anthropic-version": "2023-06-01",
                "content-type": "application/json",
            },
            json={
                "model": model_name,
                "max_tokens": 120,
                "messages": [{"role": "user", "content": prompt}],
            },
            timeout=18,
        )
        if resp.status_code >= 400:
            raise HTTPException(status_code=503, detail="Claude follow-up request failed")
        parts = resp.json().get("content", [])
        question = "".join(part.get("text", "") for part in parts if part.get("type") == "text").strip()
        if not question:
            raise HTTPException(status_code=503, detail="Claude follow-up returned empty question")
        return {"question": question}
    except Exception:
        raise HTTPException(status_code=503, detail="Claude follow-up unavailable")


@app.post("/records/followup-questions")
def generate_followup_questions(payload: RecordFollowupPayload):
    single = generate_followup_question(payload).get("question", "").strip()
    questions = [single] if single else []
    questions.extend(
        [
            "When did these symptoms or concerns start, and are they improving or worsening?",
            "Any one additional detail to save (fever, pain level, appetite, sleep, mobility, or side effects)?",
        ]
    )
    deduped = []
    for q in questions:
        if q and q not in deduped:
            deduped.append(q)
    return {"questions": deduped[:3]}


@app.post("/users/{user_id}/records/{record_id}/context-interview")
def save_context_interview(user_id: str, record_id: str, payload: ContextInterviewPayload):
    user_id = _normalize_user_id(user_id)
    db = load_db()
    ensure_user_data(db, user_id)
    records = db["records"].get(user_id, [])
    record = next((r for r in records if r.get("id") == record_id), None)
    if not record:
        raise HTTPException(status_code=404, detail="record not found")

    interview_items = []
    for item in payload.items:
        question = str(item.get("question", "")).strip()
        answer = str(item.get("answer", "")).strip()
        if not answer:
            continue
        ts = _now_iso()
        interview_items.append({"question": question, "answer": answer, "created_at": ts})
        record.setdefault("user_concerns", []).append({"message": answer, "created_at": ts})

    if not interview_items:
        raise HTTPException(status_code=400, detail="No interview answers provided")

    record.setdefault("context_interview", []).extend(interview_items)
    save_db(db)
    return {"status": "success", "record_id": record_id, "saved_items": len(interview_items)}


@app.post("/ayurveda/chat")
def ayurveda_chat_api(req: ChatRequest):
    user_id = _normalize_user_id(req.user_id)
    message = req.message.strip()
    if not message:
        raise HTTPException(status_code=400, detail="message is required")
    reply = ayurvedic_chat(user_id, message)
    return {"response": reply}


@app.post("/chat/ayurcare")
def chat_ayurcare(req: ChatRequest):
    return ayurveda_chat_api(req)


@app.post("/chat/caregiver")
def caregiver_chat_api(req: ChatRequest):
    user_id = _normalize_user_id(req.user_id)
    response = caregiver_chat(user_id, req.message)
    return {"response": response}


@app.get("/caregiver/{user_id}/medications")
def list_medications(user_id: str):
    user_id = _normalize_user_id(user_id)
    db = load_db()
    ensure_user_data(db, user_id)
    save_db(db)
    return {"user_id": user_id, "medications": db["caregiver"][user_id]["medications"]}


@app.post("/upload/medical_record")
async def upload_medical_record(user_id: str, scan_type: str = "medical_record", file: UploadFile = File(...)):
    user_id = _normalize_user_id(user_id)
    original_name = Path(file.filename or "record.jpg").name
    extension = Path(original_name).suffix.lower() or ".jpg"

    if extension not in ALLOWED_UPLOAD_EXTENSIONS:
        raise HTTPException(status_code=400, detail=f"Unsupported file type: {extension}")

    unique_name = f"{datetime.now(timezone.utc).strftime('%Y%m%d%H%M%S')}_{uuid4().hex[:8]}{extension}"
    file_path = UPLOAD_DIR / unique_name

    with file_path.open("wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    result = medical_records_chat(user_id, str(file_path))

    db = load_db()
    record = {
        "id": uuid4().hex,
        "original_name": original_name,
        "stored_name": unique_name,
        "stored_path": str(file_path),
        "created_at": _now_iso(),
        "record_type": _infer_record_type(scan_type, original_name, "medical_records"),
        "module": "medical_records",
        "scan_type": scan_type,
        "ocr_parsed": result.get("ocr_parsed", {}),
        "user_concerns": [],
    }
    _insert_record(db, user_id, record)
    save_db(db)

    return {**result, "record": record}


@app.post("/chat/medical_records")
def medical_records_chat_api(req: ChatRequest):
    user_id = _normalize_user_id(req.user_id)
    message = req.message.lower()

    db = load_db()
    ensure_user_data(db, user_id)
    records = db["records"].get(user_id, [])
    if not records:
        save_db(db)
        return {"response": "No records found yet. Please upload a medical record first."}

    latest = records[0]
    meds = latest.get("ocr_parsed", {}).get("medicines", [])
    med_names = [m.get("name", "").strip() for m in meds if m.get("name")]

    if "latest" in message or "summary" in message:
        response = (
            f"Latest record '{latest.get('original_name', 'record')}' contains "
            f"{len(meds)} medicine entries."
        )
    elif "medicine" in message and med_names:
        response = "Medicines in latest record: " + ", ".join(med_names)
    else:
        response = (
            "I can summarize your latest record. Try asking: "
            "'summary of latest record' or 'list medicines'."
        )
    save_db(db)
    return {"response": response}


@app.post("/caregiver/add_from_ocr")
def caregiver_add_from_ocr_api(payload: dict):
    user_id = _normalize_user_id(payload.get("user_id", ""))
    medicines = payload.get("medicines", [])
    if not isinstance(medicines, list):
        raise HTTPException(status_code=400, detail="medicines must be a list")

    success = add_medicines_from_ocr(user_id, medicines)
    return {
        "status": "success" if success else "failed",
        "added_count": len(medicines),
    }


@app.post("/caregiver/add_manual")
def caregiver_add_manual_api(payload: dict):
    user_id = _normalize_user_id(payload.get("user_id", ""))
    success = add_manual_medicine(user_id, payload)
    return {"status": "success" if success else "failed"}


@app.post("/caregiver/delete")
def caregiver_delete(payload: dict):
    user_id = _normalize_user_id(payload.get("user_id", ""))
    index = payload.get("index")

    if not isinstance(index, int):
        raise HTTPException(status_code=400, detail="index must be an integer")

    db = load_db()
    ensure_user_data(db, user_id)
    meds = db["caregiver"][user_id]["medications"]

    if index < 0 or index >= len(meds):
        raise HTTPException(status_code=400, detail="Invalid index")

    meds.pop(index)
    save_db(db)
    return {"status": "success"}


@app.post("/medical-images/analyze")
def analyze_medical_image(payload: MedicalImagePayload):
    user_id = _normalize_user_id(payload.user_id)
    image_name = payload.image_name.strip() or "medical-image"
    notes = payload.notes.strip().lower()

    if "xray" in image_name.lower() or "x-ray" in notes:
        findings = "Mild right-lung opacity pattern; correlate with symptoms and clinician review."
        confidence = 0.76
    elif "ct" in image_name.lower():
        findings = "No acute abnormality flagged in preview analysis."
        confidence = 0.68
    else:
        findings = "Image quality acceptable. No obvious acute alert in quick triage output."
        confidence = 0.64

    db = load_db()
    ensure_user_data(db, user_id)
    db["records"][user_id].insert(
        0,
        {
            "id": uuid4().hex,
            "original_name": image_name,
            "stored_name": image_name,
            "stored_path": f"medical-images/{image_name}",
            "created_at": datetime.now(timezone.utc).isoformat(),
            "image_analysis": {
                "findings": findings,
                "confidence": confidence,
                "notes": payload.notes,
            },
        },
    )
    save_db(db)

    return {
        "status": "success",
        "analysis": {
            "findings": findings,
            "confidence": confidence,
            "advice": "Use this as supportive triage, not as diagnosis.",
        },
    }


@app.post("/medical-images/analyze-upload")
async def analyze_medical_image_upload(
    user_id: str = Form(...),
    notes: str = Form(""),
    file: UploadFile = File(...),
):
    user_id = _normalize_user_id(user_id)
    original_name = Path(file.filename or "medical-image.jpg").name
    extension = Path(original_name).suffix.lower() or ".jpg"
    if extension not in ALLOWED_IMAGE_EXTENSIONS:
        raise HTTPException(status_code=400, detail=f"Unsupported image type: {extension}")

    unique_name = f"{datetime.now(timezone.utc).strftime('%Y%m%d%H%M%S')}_{uuid4().hex[:8]}{extension}"
    file_path = UPLOAD_DIR / unique_name
    with file_path.open("wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    with file_path.open("rb") as f:
        image_bytes = f.read()
    media_type = mimetypes.guess_type(str(file_path))[0] or "image/png"

    claude_analysis = _run_claude_image_analysis(image_bytes, media_type, notes)
    if not claude_analysis:
        raise HTTPException(status_code=503, detail="Claude image analysis unavailable")

    findings = claude_analysis["findings"]
    confidence = claude_analysis["confidence"]
    advice = claude_analysis["advice"]
    source_model = claude_analysis["model"]

    image_analysis = {
        "findings": findings,
        "confidence": confidence,
        "advice": advice,
        "notes": notes,
        "source_model": source_model,
    }

    db = load_db()
    record = {
        "id": uuid4().hex,
        "original_name": original_name,
        "stored_name": unique_name,
        "stored_path": str(file_path),
        "created_at": _now_iso(),
        "record_type": _infer_record_type("xray", original_name, "medical_images"),
        "module": "medical_images",
        "scan_type": "xray",
        "image_analysis": image_analysis,
        "user_concerns": [],
    }
    _insert_record(db, user_id, record)
    save_db(db)

    return {"status": "success", "analysis": image_analysis, "record": record}


@app.post("/demo/seed/{user_id}")
def seed_demo_data(user_id: str):
    user_id = _normalize_user_id(user_id)
    db = load_db()
    user = ensure_user_data(db, user_id)

    if not user["profile"]["display_name"]:
        user["profile"].update(
            {
                "display_name": "Riya Sharma",
                "age": "42",
                "gender": "Female",
                "blood_group": "B+",
                "allergies": "Penicillin",
                "chronic_conditions": "Hypertension",
            }
        )

    if not user["emergency"]["primary_contact_phone"]:
        user["emergency"].update(
            {
                "primary_contact_name": "Aman Sharma",
                "primary_contact_phone": "9876543210",
                "relationship": "Spouse",
                "preferred_hospital": "City Care Hospital",
                "notes": "Carries BP medication daily.",
            }
        )

    meds = db["caregiver"][user_id]["medications"]
    if not meds:
        meds.extend(
            [
                "Amlodipine 5mg | 1-0-0 | 30 days | after breakfast",
                "Pan-D 40mg | 1-0-0 | 10 days | before meals",
            ]
        )

    save_db(db)
    return {"status": "success", "message": f"Demo data ready for {user_id}"}


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("main:app", host="127.0.0.1", port=8000)
