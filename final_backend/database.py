# import json
# import os

# DB_FILE = "db.json"

# def init_db():
#     if not os.path.exists(DB_FILE):
#         empty = {
#             "caregiver": {},
#             "users": {},
#             "records": {}
#         }
#         with open(DB_FILE, "w") as f:
#             json.dump(empty, f, indent=4)

# def load_db():
#     with open(DB_FILE, "r") as f:
#         return json.load(f)

# def save_db(data):
#     with open(DB_FILE, "w") as f:
#         json.dump(data, f, indent=4)

import json
import os
from copy import deepcopy
from typing import Any

DB_FILE = "db.json"

DEFAULT_USER = {
    "profile": {
        "display_name": "",
        "age": "",
        "gender": "",
        "blood_group": "",
        "allergies": "",
        "chronic_conditions": "",
    },
    "emergency": {
        "primary_contact_name": "",
        "primary_contact_phone": "",
        "relationship": "",
        "preferred_hospital": "",
        "notes": "",
    },
    "accessibility": {
        "font_scale": 1.0,
        "high_contrast": False,
        "voice_assist": False,
        "language": "en",
    },
}

DEFAULT_DB = {
    "caregiver": {},
    "users": {},
    "records": {},
}


def _deep_merge(defaults: dict[str, Any], data: dict[str, Any]) -> dict[str, Any]:
    merged: dict[str, Any] = deepcopy(defaults)
    for key, value in data.items():
        if key in merged and isinstance(merged[key], dict) and isinstance(value, dict):
            merged[key] = _deep_merge(merged[key], value)
        else:
            merged[key] = value
    return merged


def init_db():
    if not os.path.exists(DB_FILE):
        save_db(DEFAULT_DB)
        return

    db = load_db()
    merged = _deep_merge(DEFAULT_DB, db)
    if merged != db:
        save_db(merged)


def load_db():
    with open(DB_FILE, "r", encoding="utf-8") as f:
        return json.load(f)


def save_db(data):
    with open(DB_FILE, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=4)


def ensure_user_data(db: dict[str, Any], user_id: str):
    db.setdefault("users", {})
    db.setdefault("caregiver", {})
    db.setdefault("records", {})

    if user_id not in db["users"]:
        db["users"][user_id] = deepcopy(DEFAULT_USER)
    else:
        db["users"][user_id] = _deep_merge(DEFAULT_USER, db["users"][user_id])

    db["caregiver"].setdefault(user_id, {"medications": []})
    db["records"].setdefault(user_id, [])
    return db["users"][user_id]
