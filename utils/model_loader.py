# utils/model_loader.py

import torch
from transformers import AutoTokenizer, AutoModelForCausalLM
from peft import PeftModel


class ModelHub:
    phi_tokenizer = None
    phi_model = None
    ayu_tokenizer = None
    ayu_model = None

    @staticmethod
    def load():

        print("🔵 Loading Phi-3-mini-4k-instruct...")
        ModelHub.phi_tokenizer = AutoTokenizer.from_pretrained(
            "./models/Phi-3-mini-4k-instruct",
            trust_remote_code=True
        )
        ModelHub.phi_model = AutoModelForCausalLM.from_pretrained(
            "./models/Phi-3-mini-4k-instruct",
            device_map="auto",
            torch_dtype=torch.float16
        )

        print("🟢 Loading Qwen2.5-1.5B + Ayurvedic LoRA...")
        base_path = "./models/Qwen2.5-1.5B"
        lora_path = "./outputs/ayucare_lora/epoch_3"

        ModelHub.ayu_tokenizer = AutoTokenizer.from_pretrained(
            base_path, trust_remote_code=True
        )

        base_model = AutoModelForCausalLM.from_pretrained(
            base_path,
            torch_dtype=torch.float16,
            device_map="auto",
            trust_remote_code=True
        )

        ModelHub.ayu_model = PeftModel.from_pretrained(base_model, lora_path)
        ModelHub.ayu_model.eval()

        print("✅ All models loaded successfully.")
