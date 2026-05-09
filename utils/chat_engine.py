# utils/chat_engine.py

import torch
from utils.intent_engine import detect_intent
from utils.ayurveda_tool import ask_ayurveda
from utils.model_loader import ModelHub


def patient_reply(user_msg: str):
    intent = detect_intent(user_msg)

    # ---------------- GREETING ----------------
    if intent == "greeting":
        return "hey"

    # ---------------- MEDICAL -----------------
    if intent == "medical":
        ayu_raw = ask_ayurveda(user_msg)

        phi_prompt = f"""
Rewrite the following into 2–3 clear, simple medical sentences.
Do NOT add extra information.

Content: {ayu_raw}

Answer:
"""

        tok = ModelHub.phi_tokenizer
        model = ModelHub.phi_model

        inputs = tok(phi_prompt, return_tensors="pt").to(model.device)

        with torch.no_grad():
            out = model.generate(
                **inputs,
                max_new_tokens=120,
                temperature=0.4
            )

        return tok.decode(out[0], skip_special_tokens=True).split("Answer:")[-1].strip()

    # ---------------- NORMAL -----------------
    prompt = f"""
You are a natural conversational assistant. Respond casually and shortly.

User: {user_msg}
Assistant:
"""

    tok = ModelHub.phi_tokenizer
    model = ModelHub.phi_model

    inputs = tok(prompt, return_tensors="pt").to(model.device)

    with torch.no_grad():
        out = model.generate(
            **inputs,
            max_new_tokens=80,
            temperature=0.7
        )

    return tok.decode(out[0], skip_special_tokens=True).split("Assistant:")[-1].strip()
