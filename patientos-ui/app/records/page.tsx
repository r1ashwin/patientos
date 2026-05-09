"use client";

import { useState } from "react";
import axios from "axios";
import Back from "../../components/Back";
import Toast from "../../components/Toast";
import { apiUrl } from "../../lib/api";
import { getActiveUserId } from "../../lib/session";

type ParsedMedicine = {
  name?: string;
  dose?: string;
  frequency?: string;
  duration?: string;
  meal_time?: string;
};

export default function MedicalRecords() {
  const [file, setFile] = useState<File | null>(null);
  const [scanType, setScanType] = useState<"prescription" | "lab" | null>(null);
  const [ocrRaw, setOcrRaw] = useState("");
  const [parsed, setParsed] = useState<{ medicines?: ParsedMedicine[] } | null>(null);
  const [loading, setLoading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewName, setPreviewName] = useState("");
  const [previewIsImage, setPreviewIsImage] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [recordId, setRecordId] = useState("");
  const [followupQuestions, setFollowupQuestions] = useState<string[]>([]);
  const [followupAnswers, setFollowupAnswers] = useState<string[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [showFollowupModal, setShowFollowupModal] = useState(false);
  const [savingInterview, setSavingInterview] = useState(false);

  async function upload() {
    if (!file || !scanType) {
      setToast("Choose a file and scan type.");
      return;
    }
    setLoading(true);
    try {
      const form = new FormData();
      form.append("file", file);

      const userId = getActiveUserId();
      const res = await axios.post(
        apiUrl(
          `/upload/medical_record?user_id=${encodeURIComponent(userId)}&scan_type=${encodeURIComponent(
            scanType
          )}`
        ),
        form,
        { headers: { "Content-Type": "multipart/form-data" } }
      );

      setOcrRaw(String(res.data.ocr_raw ?? ""));
      setParsed((res.data.ocr_parsed as { medicines?: ParsedMedicine[] }) ?? null);
      const rid = String(res.data.record?.id ?? "");
      setRecordId(rid);
      if (rid) {
        try {
          const q = await axios.post(apiUrl("/records/followup-questions"), {
            user_id: userId,
            record_id: rid,
          });
          const questions = Array.isArray(q.data?.questions)
            ? q.data.questions
            : [q.data?.question].filter(Boolean);
          const normalizedQuestions =
            questions.length > 0
              ? questions
              : ["What key symptom or concern should I save for this report?"];
          setFollowupQuestions(normalizedQuestions.slice(0, 3));
          setFollowupAnswers(new Array(normalizedQuestions.slice(0, 3).length).fill(""));
          setCurrentQuestionIndex(0);
          setShowFollowupModal(true);
        } catch {
          const fallbackQuestions = [
            "What key symptom or concern should I save for this report?",
            "When did this start, and is it improving or worsening?",
          ];
          setFollowupQuestions(fallbackQuestions);
          setFollowupAnswers(new Array(fallbackQuestions.length).fill(""));
          setCurrentQuestionIndex(0);
          setShowFollowupModal(true);
        }
      }
      setToast("Record processed successfully.");
    } catch (err: unknown) {
      const message =
        axios.isAxiosError(err) && err.response?.data?.detail
          ? String(err.response.data.detail)
          : "Upload failed. Check backend and try again.";
      setOcrRaw(`Error: ${message}`);
    } finally {
      setLoading(false);
    }
  }

  async function addAllMedicines() {
    if (!parsed?.medicines?.length) return;
    const userId = getActiveUserId();

    await axios.post(apiUrl("/caregiver/add_from_ocr"), {
      user_id: userId,
      medicines: parsed.medicines,
    });

    setToast("Medicines added to your list!");
  }

  function updateCurrentAnswer(value: string) {
    setFollowupAnswers((prev) => {
      const next = [...prev];
      next[currentQuestionIndex] = value;
      return next;
    });
  }

  function nextQuestion() {
    if (!followupAnswers[currentQuestionIndex]?.trim()) {
      setToast("Please enter a short answer before continuing.");
      return;
    }
    setCurrentQuestionIndex((prev) => Math.min(prev + 1, followupQuestions.length - 1));
  }

  async function saveInterviewAndClose() {
    if (!recordId) return;
    const userId = getActiveUserId();
    const items = followupQuestions.map((question, index) => ({
      question,
      answer: followupAnswers[index] || "",
    }));
    setSavingInterview(true);
    try {
      await axios.post(apiUrl(`/users/${encodeURIComponent(userId)}/records/${encodeURIComponent(recordId)}/context-interview`), {
        items,
      });
      setShowFollowupModal(false);
      setToast("Details saved to Patient Data.");
    } catch {
      setToast("Could not save details right now.");
    } finally {
      setSavingInterview(false);
    }
  }

  return (
    <div className="pb-10 relative">
      <Back />
      <h1 className="text-2xl font-bold mb-2">Medical Records</h1>
      <p className="text-gray-600 mb-4">
        Upload prescriptions or lab reports and extract structured data.
      </p>

      {/* SCAN TYPE */}
      <div className="flex gap-2 mb-4">
        <button
          onClick={() => setScanType("prescription")}
          className={`px-3 py-2 rounded-lg border ${
            scanType === "prescription"
              ? "bg-blue-600 text-white"
              : "bg-white text-gray-800"
          }`}
        >
          Prescription
        </button>

        <button
          onClick={() => setScanType("lab")}
          className={`px-3 py-2 rounded-lg border ${
            scanType === "lab"
              ? "bg-blue-600 text-white"
              : "bg-white text-gray-800"
          }`}
        >
          Lab Report
        </button>
      </div>

      {/* FILE UPLOAD */}
      <input
        type="file"
        accept="image/*,.pdf"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (!f) return;

          const stable = new File([f], f.name, { type: f.type });
          setFile(stable);
          const isImage = stable.type.startsWith("image/");
          setPreviewIsImage(isImage);
          setPreviewName(stable.name);
          setPreviewUrl(isImage ? URL.createObjectURL(stable) : null);
        }}
        className="border p-2 bg-white rounded w-full"
      />

      {previewIsImage && previewUrl && (
        <img src={previewUrl} className="w-full mt-3 rounded-xl shadow" alt="preview" />
      )}
      {!previewIsImage && previewName && (
        <div className="mt-3 rounded-lg border bg-gray-50 p-3 text-sm text-gray-700">
          Selected file: <span className="font-semibold">{previewName}</span>
        </div>
      )}

      {/* SCAN BUTTON */}
      <button
        onClick={upload}
        className="bg-blue-600 text-white px-4 py-2 rounded mt-4 w-full active:scale-95"
      >
        Scan Document
      </button>

      {loading && (
        <p className="mt-4 text-blue-500">🔍 Scanning...</p>
      )}

      {ocrRaw && (
        <details className="mt-3 rounded bg-gray-100 p-2 text-xs text-gray-700">
          <summary className="cursor-pointer font-semibold">Raw OCR output</summary>
          <pre className="mt-2 max-h-28 overflow-y-auto whitespace-pre-wrap">{ocrRaw}</pre>
        </details>
      )}

      {showFollowupModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-4 shadow-xl">
            <h2 className="text-base font-bold">Save More Context</h2>
            <p className="mt-1 text-xs text-gray-600">
              Question {currentQuestionIndex + 1} of {followupQuestions.length}
            </p>
            <div className="mt-3 rounded bg-blue-50 p-3 text-sm text-blue-900">
              {followupQuestions[currentQuestionIndex]}
            </div>
            <textarea
              className="mt-3 h-24 w-full rounded border p-2"
              placeholder="Type your answer..."
              value={followupAnswers[currentQuestionIndex] || ""}
              onChange={(e) => updateCurrentAnswer(e.target.value)}
            />

            <div className="mt-3 flex gap-2">
              <button
                onClick={() => setShowFollowupModal(false)}
                className="w-1/2 rounded border px-3 py-2 text-sm font-semibold text-gray-700"
              >
                Cancel
              </button>
              {currentQuestionIndex < followupQuestions.length - 1 ? (
                <button
                  onClick={nextQuestion}
                  className="w-1/2 rounded bg-blue-600 px-3 py-2 text-sm font-semibold text-white"
                >
                  Next
                </button>
              ) : (
                <button
                  onClick={saveInterviewAndClose}
                  disabled={savingInterview}
                  className="w-1/2 rounded bg-emerald-600 px-3 py-2 text-sm font-semibold text-white disabled:opacity-60"
                >
                  {savingInterview ? "Saving..." : "Save & Close"}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* RAW OCR
      {ocrRaw && (
        <div className="mt-6">
          <h2 className="font-bold text-xl mb-2">Raw OCR Output</h2>
          <pre className="bg-gray-200 p-3 rounded whitespace-pre-wrap max-h-56 overflow-y-auto">
            {ocrRaw}
          </pre>
        </div>
      )} */}

      {/* PARSED MEDS */}
      {parsed?.medicines && parsed.medicines.length > 0 && (
        <div className="mt-6">
          <h2 className="font-bold text-xl mb-2">Extracted Medicines</h2>

          <ul className="space-y-3">
            {parsed.medicines.map((m, i: number) => (
              <li key={i} className="bg-green-100 p-3 rounded shadow-sm">
                <b>{m.name}</b> {m.dose && `(${m.dose})`}
                <div className="text-sm text-gray-700">
                  {m.frequency} • {m.duration}
                  <br />
                  {m.meal_time}
                </div>
              </li>
            ))}
          </ul>

          <button
            onClick={addAllMedicines}
            className="bg-green-600 text-white px-4 py-2 rounded mt-4 w-full active:scale-95"
          >
            Add All Medicines to My List
          </button>
        </div>
      )}

      {/* TOAST — MUST BE INSIDE RETURN */}
      {toast && <Toast message={toast} onClose={() => setToast(null)} />}
    </div>
  );
}
