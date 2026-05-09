# utils/ehr_parser.py
import re
from datetime import datetime

def clean_text(text):
    return text.replace("\n", " ").replace("\t", " ").strip()


def extract_date(text):
    patterns = [
        r"(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4})",
        r"(\d{4}[\/\-]\d{1,2}[\/\-]\d{1,2})",
        r"(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s*\d{1,2},?\s*\d{4}"
    ]

    for p in patterns:
        m = re.search(p, text, re.I)
        if m:
            return m.group(1)
    return None


def extract_doctor(text):
    m = re.search(r"(Dr\.?\s*[A-Za-z ]+)", text)
    return m.group(1).strip() if m else None


def extract_name(text):
    patterns = [
        r"(Patient Name|Name)\s*[:\-]\s*([A-Za-z ]+)",
        r"Name\s*:\s*([A-Za-z ]+)"
    ]
    for p in patterns:
        m = re.search(p, text, re.I)
        if m:
            return m.group(2).strip() if len(m.groups()) > 1 else m.group(1).strip()
    return None


def extract_diagnosis(text):
    keywords = [
        "fever", "cold", "cough", "infection", "asthma", "diabetes", "hypertension",
        "rash", "allergy", "flu", "migraine", "pain"
    ]
    found = [k for k in keywords if k.lower() in text.lower()]
    return list(set(found))


def extract_medicines(text):
    # patterns: Paracetamol 500mg, Cetirizine 10 mg, etc.
    pattern = r"([A-Za-z]+)\s*(\d+mg|\d+ ml|\d+mcg)?"
    matches = re.findall(pattern, text)

    meds = []
    for name, dose in matches:
        if len(name) < 3:
            continue
        meds.append({
            "name": name,
            "dose": dose if dose else None
        })

    return meds


def parse_ehr_text(text: str):
    text = clean_text(text)

    return {
        "raw_text": text,
        "date": extract_date(text),
        "doctor": extract_doctor(text),
        "patient_name_in_doc": extract_name(text),  # not linked to profile automatically
        "diagnosis": extract_diagnosis(text),
        "medicines": extract_medicines(text)
    }
