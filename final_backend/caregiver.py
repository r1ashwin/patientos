# from database import load_db, save_db

# def caregiver_chat(user_id, message):

#     db = load_db()

#     if user_id not in db["caregiver"]:
#         db["caregiver"][user_id] = {
#             "medications": []
#         }

#     # -------------------------
#     # Add medicine
#     # -------------------------
#     if message.lower().startswith("add medicine"):
#         try:
#             # example: add medicine paracetamol 500mg twice
#             parts = message.split(" ", 2)[2]
#             db["caregiver"][user_id]["medications"].append(parts)
#             save_db(db)
#             return f"Added medicine: {parts}"
#         except:
#             return "Format: add medicine <name dose frequency>"

#     # -------------------------
#     # View medicines
#     # -------------------------
#     if "show medicines" in message.lower():
#         meds = db["caregiver"][user_id]["medications"]
#         if not meds:
#             return "No medicines added."
#         return "\n".join(meds)

#     # -------------------------
#     # Default response
#     # -------------------------
#     return "You can say:\n- add medicine paracetamol 500mg twice\n- show medicines"



# from database import load_db, save_db

# def add_medicines_from_ocr(user_id, medicines):
#     db = load_db()

#     # Ensure user exists
#     if user_id not in db["caregiver"]:
#         db["caregiver"][user_id] = {"medications": []}

#     # Add each parsed medicine to caregiver list
#     for med in medicines:
#         formatted = (
#             f"{med.get('name', '')} "
#             f"{med.get('dose', '')} | "
#             f"{med.get('frequency', '')} | "
#             f"{med.get('duration', '')} | "
#             f"{med.get('meal_time', '')}"
#         )
#         db["caregiver"][user_id]["medications"].append(formatted)

#     save_db(db)
#     return True

from database import ensure_user_data, load_db, save_db

def caregiver_chat(user_id, message):
    db = load_db()
    ensure_user_data(db, user_id)

    msg = message.lower()

    if msg.startswith("add medicine"):
        try:
            parts = message.split(" ", 2)[2]
            db["caregiver"][user_id]["medications"].append(parts)
            save_db(db)
            return f"Added medicine: {parts}"
        except (IndexError, TypeError):
            return "Format: add medicine <name dose frequency>"

    if "show medicines" in msg:
        meds = db["caregiver"][user_id]["medications"]
        if not meds:
            return "No medicines added."
        return "\n".join(meds)

    return "You can say:\n- add medicine paracetamol 500mg twice\n- show medicines"


def add_manual_medicine(user_id, med):
    db = load_db()
    ensure_user_data(db, user_id)

    formatted = (
        f"{med.get('name','')} {med.get('dose','')} | "
        f"{med.get('frequency','')} | {med.get('duration','')} | "
        f"{med.get('meal_time','')}"
    )

    db["caregiver"][user_id]["medications"].append(formatted)

    save_db(db)
    return True


def add_medicines_from_ocr(user_id, medicines):
    db = load_db()
    ensure_user_data(db, user_id)

    existing = db["caregiver"][user_id]["medications"]

    for med in medicines:
        formatted = (
            f"{med.get('name', '')} {med.get('dose', '')} | "
            f"{med.get('frequency', '')} | {med.get('duration', '')} | "
            f"{med.get('meal_time', '')}"
        )

        # ✅ skip duplicate
        if formatted in existing:
            continue

        existing.append(formatted)

    save_db(db)
    return True
