# Demo Runbook

## 1) Backend
From `E:/projects/llm_engineering/major/final_backend`:

```bash
pip install -r requirements.txt
python main.py
```

Backend runs on `http://127.0.0.1:8000`.

## 2) Frontend
From `E:/projects/llm_engineering/major/patientos-ui`:

```bash
npm install
npm run dev
```

Frontend runs on `http://127.0.0.1:3000`.

## 3) Optional demo seed data
Use the same `user_id` you will use in Profile (default: `patient_demo_1`):

```bash
curl -X POST http://127.0.0.1:8000/demo/seed/patient_demo_1
```

## 4) Module checklist before recording
- Profile saves and reopens correctly
- Record upload returns OCR output and parsed medicines
- Add-to-medications works and appears in Medications page
- Ayurveda chat responds using configured model path
- Accessibility toggles apply visual effect
- Emergency contact save + call links visible
- Medical image analysis returns findings and confidence
