from peft import PeftModel, PeftConfig
import os

LORA = "./outputs/ayucare_lora/epoch_3"

print("📂 Files in LoRA folder:")
print(os.listdir(LORA))

print("\n🔍 Reading adapter_config.json…")
try:
    cfg = PeftConfig.from_pretrained(LORA)
    print("SUCCESS:", cfg)
except Exception as e:
    print("ERROR:", e)
