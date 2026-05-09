# utils/remedy_engine.py
from utils.model_loader import ModelHub

AYU_PROMPT = """
You are an Ayurvedic medical assistant.
Give SHORT and CLEAR remedy answers.
No emojis. No disclaimers. No long paragraphs.
"""

def generate_remedy(msg):
    q = f"{AYU_PROMPT}\nUser: {msg}\nAssistant:"
    tok = ModelHub.base_tokenizer(q, return_tensors="pt").to(ModelHub.ayu_model.device)

    out = ModelHub.ayu_model.generate(
        **tok,
        max_new_tokens=150,
        temperature=0.4,
        top_p=0.9
    )
    ans = ModelHub.base_tokenizer.decode(out[0], skip_special_tokens=True)
    return ans.split("Assistant:")[-1].strip()
