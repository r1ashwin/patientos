# PatientOS One-Minute Demo Script

Use this script to match the official guideline sections while staying under 60 seconds.

## 0:00 - 0:08 Introduction
- "I am Ashwin, enrollment 22102159, presenting PatientOS under Dr. Manika Jha."
- "PatientOS is a multilingual, patient-side health companion for records, adherence, and emergency readiness."

## 0:08 - 0:14 Background / Concept
- "The problem is fragmented health data and low patient interpretability."
- "We combine OCR, AI chat for Ayurvedic guidance, medication support, and emergency profile in one app."

## 0:14 - 0:40 Working + Demonstration (Input -> Process -> Output)
1. Open `Profile`: save patient details and set active user.
2. Open `Medical Records`: upload prescription image.
   - Input: prescription image.
   - Process: OCR extraction + medicine parsing.
   - Output: structured medicines + saved record ID.
3. Tap `Add All Medicines`, then open `Medications` to show list and delete action.
4. Open `Ayurvedic Advice`: ask one symptom-based lifestyle query and show contextual response.
5. Open `Accessibility`: toggle large text / high contrast.
6. Open `Emergency`: show saved contact and one-tap call action.
7. Open `Medical Images`: upload an image name and show triage analysis output.

## 0:40 - 0:52 Results & Analysis
- "The app now provides end-to-end patient flow across seven modules."
- "We also track response quality in offline evaluation metrics available in `evaluation/test_metrics.json`."

## 0:52 - 1:00 Conclusion
- "PatientOS demonstrates a unified patient journey from record ingestion to guidance and emergency readiness."
- "Current limitations include deeper clinical validation, richer multilingual speech support, and full production hardening."
- "Future scope includes stronger medical image models, ABHA integration, and robust offline-first deployment."
