# utils/ocr.py
import subprocess

def run_llama_scan(file_path: str) -> str:
    """
    Calls llama-scan CLI to extract text from PDF/image using Ollama.
    Returns extracted text or error message.
    """

    try:
        result = subprocess.run(
            ["llama-scan", file_path, "--stdout"],
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            text=True
        )

        if result.returncode != 0:
            return f"OCR Error: {result.stderr.strip()}"

        output = result.stdout.strip()
        return output if output else "No text extracted."

    except Exception as e:
        return f"OCR Exception: {str(e)}"
