"use client";

import { useState } from "react";
import axios from "axios";
import Back from "../../components/Back";
import { apiUrl } from "../../lib/api";
import { getActiveUserId } from "../../lib/session";

type AnalysisResult = {
  findings: string;
  confidence: number;
  advice: string;
  source_model?: string;
};

export default function MedicalImages() {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [status, setStatus] = useState("");
  const [recordId, setRecordId] = useState("");
  const [followupQuestions, setFollowupQuestions] = useState<string[]>([]);
  const [followupAnswers, setFollowupAnswers] = useState<string[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [showFollowupModal, setShowFollowupModal] = useState(false);
  const [savingInterview, setSavingInterview] = useState(false);

  async function runAnalysis() {
    if (!file) {
      setStatus("Please choose an image first.");
      return;
    }

    setLoading(true);
    setStatus("");
    try {
      const form = new FormData();
      form.append("user_id", getActiveUserId());
      form.append("notes", notes);
      form.append("file", file);
      const res = await axios.post(apiUrl("/medical-images/analyze-upload"), form, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setAnalysis(res.data.analysis as AnalysisResult);
      const rid = String(res.data.record?.id ?? "");
      setRecordId(rid);
      if (rid) {
        try {
          const q = await axios.post(apiUrl("/records/followup-questions"), {
            user_id: getActiveUserId(),
            record_id: rid,
          });
          const questions = Array.isArray(q.data?.questions)
            ? q.data.questions
            : [q.data?.question].filter(Boolean);
          const normalizedQuestions =
            questions.length > 0
              ? questions
              : ["What key symptom or concern should I save for this image?"];
          setFollowupQuestions(normalizedQuestions.slice(0, 3));
          setFollowupAnswers(new Array(normalizedQuestions.slice(0, 3).length).fill(""));
          setCurrentQuestionIndex(0);
          setShowFollowupModal(true);
        } catch {
          const fallbackQuestions = [
            "What symptom or concern made you upload this image?",
            "When did this start, and is it improving or worsening?",
          ];
          setFollowupQuestions(fallbackQuestions);
          setFollowupAnswers(new Array(fallbackQuestions.length).fill(""));
          setCurrentQuestionIndex(0);
          setShowFollowupModal(true);
        }
      }
    } catch {
      setStatus("Could not analyze image right now.");
    } finally {
      setLoading(false);
    }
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
      setStatus("Please enter a short answer before continuing.");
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
    setStatus("");
    try {
      await axios.post(
        apiUrl(`/users/${encodeURIComponent(userId)}/records/${encodeURIComponent(recordId)}/context-interview`),
        { items }
      );
      setShowFollowupModal(false);
      setStatus("Details saved to Patient Data.");
    } catch {
      setStatus("Could not save details right now.");
    } finally {
      setSavingInterview(false);
    }
  }

  return (
    <div className="pb-10">
      <Back />
      <h1 className="text-2xl font-bold">Medical Images</h1>
      <p className="mt-1 text-sm text-gray-600">
        Upload an image and run quick triage-style analysis output for demo.
      </p>

      <div className="mt-4 space-y-3 rounded-xl bg-white p-4 shadow">
        <input
          type="file"
          accept="image/*"
          onChange={(e) => {
            const selected = e.target.files?.[0] ?? null;
            setFile(selected);
            if (!selected) {
              setPreviewUrl(null);
              return;
            }
            setPreviewUrl(selected.type.startsWith("image/") ? URL.createObjectURL(selected) : null);
          }}
          className="w-full rounded border p-2"
        />
        {previewUrl && (
          <img
            src={previewUrl}
            alt="xray-preview"
            className="w-full rounded-xl border border-violet-100 object-contain shadow-sm"
          />
        )}
        <textarea
          className="h-20 w-full rounded border p-2"
          placeholder="Optional notes: X-ray chest PA view, cough for 3 days..."
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
        <button
          onClick={runAnalysis}
          disabled={loading}
          className="w-full rounded bg-violet-600 px-4 py-2 font-semibold text-white disabled:opacity-60"
        >
          {loading ? "Analyzing..." : "Analyze Image"}
        </button>

        {analysis && (
          <div className="rounded border bg-violet-50 p-3 text-sm">
            <p>
              <span className="font-semibold">Findings:</span> {analysis.findings}
            </p>
            <p>
              <span className="font-semibold">Confidence:</span>{" "}
              {(analysis.confidence * 100).toFixed(0)}%
            </p>
            <p>
              <span className="font-semibold">Advisory:</span> {analysis.advice}
            </p>
          </div>
        )}

        {status && <p className="text-sm text-gray-600">{status}</p>}
      </div>

      {showFollowupModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-4 shadow-xl">
            <h2 className="text-base font-bold">Save More Context</h2>
            <p className="mt-1 text-xs text-gray-600">
              Question {currentQuestionIndex + 1} of {followupQuestions.length}
            </p>
            <div className="mt-3 rounded bg-violet-50 p-3 text-sm text-violet-900">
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
                  className="w-1/2 rounded bg-violet-600 px-3 py-2 text-sm font-semibold text-white"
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
    </div>
  );
}
