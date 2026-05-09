# utils/intent_engine.py

import torch
from utils.model_loader import ModelHub


def detect_intent(msg: str):
    prompt = f"""
Classify this into exactly ONE of these:
- greeting
- medical
- normal

Return only the label.

Message: "{msg}"
Intent:
"""

    tok = ModelHub.phi_tokenizer
    model = ModelHub.phi_model

    inputs = tok(prompt, return_tensors="pt").to(model.device)

    with torch.no_grad():
        out = model.generate(
            **inputs,
            max_new_tokens=5,
            temperature=0.2
        )

    result = tok.decode(out[0], skip_special_tokens=True).strip().split()[-1].lower()

    if result not in ["greeting", "medical", "normal"]:
        return "normal"

    return result
