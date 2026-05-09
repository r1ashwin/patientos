import re

# def parse_medicines(ocr_text: str):
#     """
#     Parses raw OCR text from llama-scan into structured medicine entries.
#     """

#     lines = [line.strip() for line in ocr_text.split("\n") if line.strip()]
#     medicines = []

#     i = 0
#     while i < len(lines):
#         line = lines[i]

#         # Detect medicine start lines: "Tab. Augmentin 625mg"
#         if line.lower().startswith(("tab", "cap", "inj", "adv")):
#             entry = {}

#             # ----------------------------
#             # Medicine Name + Dose
#             # ----------------------------
#             name_match = re.match(r"(?:Tab\.|Cap\.|Inj\.|Adv:?)\s*(.*)", line, re.IGNORECASE)
#             if name_match:
#                 full = name_match.group(1)
#                 parts = full.split()
#                 entry["name"] = parts[0]

#                 # If second token is mg/ml dose
#                 entry["dose"] = parts[1] if len(parts) > 1 and re.search(r"\d+mg|\d+ml", parts[1]) else ""

#             # ----------------------------
#             # Next line: frequency + duration (example: 1 - 0 - 1 x 5 days)
#             # ----------------------------
#             if i + 1 < len(lines) and "x" in lines[i+1]:
#                 freq_line = lines[i+1]
#                 freq_match = re.match(r"(.*)\s*x\s*(.*)", freq_line)

#                 if freq_match:
#                     entry["frequency"] = freq_match.group(1).strip()
#                     entry["duration"] = freq_match.group(2).strip()

#             # ----------------------------
#             # Third line: meal instructions (after meals / before meals)
#             # ----------------------------
#             if i + 2 < len(lines) and ("meal" in lines[i+2].lower()):
#                 entry["meal_time"] = lines[i+2]
#             else:
#                 entry["meal_time"] = ""

#             medicines.append(entry)

#         i += 1

#     return {"medicines": medicines}from database import load_db, save_db


# ---------------------------------------------------------
# CAREGIVER CHAT (manual text commands)
# ---------------------------------------------------------import re

def parse_medicines(ocr_text: str):
    """
    Parses raw OCR text from llama-scan into structured medicine entries.
    """

    if not ocr_text:
        return {"medicines": []}

    lines = [line.strip() for line in ocr_text.split("\n") if line.strip()]
    medicines = []

    i = 0
    while i < len(lines):
        line = lines[i].lower()

        # Detect lines like:
        # Tab. Augmentin 625mg
        # Cap. Dolo 650
        # Inj. XYZ 2ml
        if line.startswith(("tab", "cap", "inj", "adv")):
            entry = {}

            # Extract name & dose
            name_match = re.match(r"(?:tab\.|cap\.|inj\.|adv:?)\s*(.*)", lines[i], re.IGNORECASE)
            if name_match:
                parts = name_match.group(1).split()
                entry["name"] = parts[0] if len(parts) > 0 else ""
                entry["dose"] = parts[1] if len(parts) > 1 else ""

            # Extract freq & duration: "1 - 0 - 1 x 5 days"
            if i + 1 < len(lines) and "x" in lines[i + 1]:
                freq_line = lines[i + 1]
                freq_match = re.match(r"(.*)\s*x\s*(.*)", freq_line)

                if freq_match:
                    entry["frequency"] = freq_match.group(1).strip()
                    entry["duration"] = freq_match.group(2).strip()
                else:
                    entry["frequency"] = ""
                    entry["duration"] = ""

            # Extract meal-time instructions
            if i + 2 < len(lines) and ("meal" in lines[i + 2].lower()):
                entry["meal_time"] = lines[i + 2]
            else:
                entry["meal_time"] = ""

            medicines.append(entry)

        i += 1

    return {"medicines": medicines}
