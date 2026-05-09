# utils/ayurveda_tool.py

import torch
from utils.model_loader import ModelHub


def ask_ayurveda(question: str):
    prompt = f"### Instruction:\n{question}\n### Response:\n"

    tok = ModelHub.ayu_tokenizer
    model = ModelHub.ayu_model

    inputs = tok(prompt, return_tensors="pt").to(model.device)

    with torch.no_grad():
        out = model.generate(
            **inputs,
            max_new_tokens=200,
            temperature=0.3,
            top_p=0.9,
            do_sample=True,
            pad_token_id=tok.eos_token_id
        )

    resp = tok.decode(out[0], skip_special_tokens=True)
    return resp.split("### Response:")[-1].strip()
