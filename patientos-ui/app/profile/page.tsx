"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import Back from "../../components/Back";
import { apiUrl } from "../../lib/api";
import { getActiveUserId, setActiveUserId } from "../../lib/session";

type ProfileForm = {
  display_name: string;
  age: string;
  gender: string;
  blood_group: string;
  allergies: string;
  chronic_conditions: string;
};

type UserRecord = {
  id: string;
  original_name: string;
  created_at: string;
  record_type?: string;
  module?: string;
  scan_type?: string;
  ocr_parsed?: { medicines?: Array<{ name?: string }> };
  image_analysis?: { findings?: string; confidence?: number };
  user_concerns?: Array<{ message?: string; created_at?: string }>;
};

const EMPTY_PROFILE: ProfileForm = {
  display_name: "",
  age: "",
  gender: "",
  blood_group: "",
  allergies: "",
  chronic_conditions: "",
};

const DEMO_PROFILE: ProfileForm = {
  display_name: "Riya Sharma",
  age: "42",
  gender: "Female",
  blood_group: "B+",
  allergies: "Penicillin",
  chronic_conditions: "Hypertension",
};

export default function ProfilePage() {
  const [userId, setUserId] = useState("");
  const [form, setForm] = useState<ProfileForm>(EMPTY_PROFILE);
  const [records, setRecords] = useState<UserRecord[]>([]);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState("");
  const [activeFilter, setActiveFilter] = useState<
    "all" | "prescription" | "lab_report" | "medical_image" | "uploaded_document"
  >("all");

  useEffect(() => {
    const active = getActiveUserId();
    setUserId(active);
    void loadProfile(active);
  }, []);

  async function loadProfile(activeUserId: string) {
    try {
      const [profileRes, recordsRes] = await Promise.all([
        axios.get(apiUrl(`/users/${activeUserId}/profile`)),
        axios.get(apiUrl(`/users/${activeUserId}/records`)),
      ]);
      const loaded = { ...EMPTY_PROFILE, ...profileRes.data.profile };
      const withDemoFallback: ProfileForm = {
        display_name: loaded.display_name || DEMO_PROFILE.display_name,
        age: loaded.age || DEMO_PROFILE.age,
        gender: loaded.gender || DEMO_PROFILE.gender,
        blood_group: loaded.blood_group || DEMO_PROFILE.blood_group,
        allergies: loaded.allergies || DEMO_PROFILE.allergies,
        chronic_conditions: loaded.chronic_conditions || DEMO_PROFILE.chronic_conditions,
      };
      setForm(withDemoFallback);
      setRecords((recordsRes.data.records as UserRecord[]) || []);
    } catch {
      // Demo-friendly fallback so profile fields are ready to save.
      setForm(DEMO_PROFILE);
      setStatus("Using demo profile defaults. Click Save Profile.");
    }
  }

  function onChange(field: keyof ProfileForm, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function saveProfile() {
    if (!userId) return;
    setSaving(true);
    setStatus("");

    try {
      await axios.post(apiUrl(`/users/${userId}/profile`), form);
      setActiveUserId(userId);
      setStatus("Profile saved.");
      await loadProfile(userId);
    } catch {
      setStatus("Could not save profile.");
    } finally {
      setSaving(false);
    }
  }

  async function deleteRecord(recordId: string) {
    const active = getActiveUserId();
    setStatus("");
    try {
      await axios.delete(apiUrl(`/users/${active}/records/${recordId}`));
      setRecords((prev) => prev.filter((r) => r.id !== recordId));
      setStatus("Record deleted from Patient Data.");
    } catch {
      setStatus("Could not delete record.");
    }
  }

  const grouped = {
    prescription: records.filter((r) => r.record_type === "prescription"),
    lab_report: records.filter((r) => r.record_type === "lab_report"),
    medical_image: records.filter((r) => r.record_type === "medical_image"),
    uploaded_document: records.filter(
      (r) => !["prescription", "lab_report", "medical_image"].includes(r.record_type || "")
    ),
  };

  const totalUploads = records.length;
  const filteredRecords =
    activeFilter === "all"
      ? records
      : records.filter((r) =>
          activeFilter === "uploaded_document"
            ? !["prescription", "lab_report", "medical_image"].includes(r.record_type || "")
            : (r.record_type || "") === activeFilter
        );

  return (
    <div className="pb-10">
      <Back />
      <h1 className="mb-4 text-2xl font-bold">Profile</h1>

      <div className="space-y-3 rounded-xl bg-white p-4 shadow">
        <p className="rounded bg-slate-50 px-3 py-2 text-xs text-slate-600">
          Patient ID: <span className="font-semibold text-slate-800">{userId}</span>
        </p>

        <label className="text-sm font-medium text-gray-700">
          Full name
          <input
            value={form.display_name}
            onChange={(e) => onChange("display_name", e.target.value)}
            className="mt-1 w-full rounded border p-2"
          />
        </label>

        <div className="grid grid-cols-2 gap-3">
          <label className="text-sm font-medium text-gray-700">
            Age
            <input
              value={form.age}
              onChange={(e) => onChange("age", e.target.value)}
              className="mt-1 w-full rounded border p-2"
            />
          </label>
          <label className="text-sm font-medium text-gray-700">
            Gender
            <select
              value={form.gender}
              onChange={(e) => onChange("gender", e.target.value)}
              className="mt-1 w-full rounded border p-2"
            >
              <option value="">Select</option>
              <option value="Female">Female</option>
              <option value="Male">Male</option>
              <option value="Other">Other</option>
              <option value="Prefer not to say">Prefer not to say</option>
            </select>
          </label>
        </div>

        <label className="text-sm font-medium text-gray-700">
          Blood group
          <input
            value={form.blood_group}
            onChange={(e) => onChange("blood_group", e.target.value)}
            className="mt-1 w-full rounded border p-2"
          />
        </label>

        <label className="text-sm font-medium text-gray-700">
          Allergies
          <input
            value={form.allergies}
            onChange={(e) => onChange("allergies", e.target.value)}
            className="mt-1 w-full rounded border p-2"
          />
        </label>

        <label className="text-sm font-medium text-gray-700">
          Chronic conditions
          <input
            value={form.chronic_conditions}
            onChange={(e) => onChange("chronic_conditions", e.target.value)}
            className="mt-1 w-full rounded border p-2"
          />
        </label>

        <button
          onClick={saveProfile}
          disabled={saving}
          className="w-full rounded bg-blue-600 px-4 py-2 font-semibold text-white disabled:opacity-60"
        >
          {saving ? "Saving..." : "Save Profile"}
        </button>
        {status && <p className="text-sm text-gray-600">{status}</p>}
      </div>

      <div className="mt-5 space-y-3 rounded-xl bg-white p-4 shadow">
        <h2 className="text-lg font-bold">Patient Data</h2>
        <p className="text-xs text-gray-600">
          This section keeps all uploaded records and medical context in one place for continuity of care.
        </p>
        <div className="grid grid-cols-2 gap-2 text-sm">
          <button
            onClick={() => setActiveFilter("prescription")}
            className={`rounded px-2 py-1 text-left ${
              activeFilter === "prescription" ? "bg-blue-600 text-white" : "bg-blue-50"
            }`}
          >
            Prescription: {grouped.prescription.length}
          </button>
          <button
            onClick={() => setActiveFilter("lab_report")}
            className={`rounded px-2 py-1 text-left ${
              activeFilter === "lab_report" ? "bg-amber-500 text-white" : "bg-amber-50"
            }`}
          >
            Lab Reports: {grouped.lab_report.length}
          </button>
          <button
            onClick={() => setActiveFilter("medical_image")}
            className={`rounded px-2 py-1 text-left ${
              activeFilter === "medical_image" ? "bg-violet-600 text-white" : "bg-violet-50"
            }`}
          >
            Medical Images: {grouped.medical_image.length}
          </button>
          <button
            onClick={() => setActiveFilter("uploaded_document")}
            className={`rounded px-2 py-1 text-left ${
              activeFilter === "uploaded_document" ? "bg-slate-700 text-white" : "bg-slate-100"
            }`}
          >
            Other Docs: {grouped.uploaded_document.length}
          </button>
        </div>
        <div className="flex items-center justify-between">
          <p className="text-xs font-semibold text-gray-700">Total uploads: {totalUploads}</p>
          <button
            onClick={() => setActiveFilter("all")}
            className={`rounded px-2 py-1 text-xs font-semibold ${
              activeFilter === "all" ? "bg-emerald-600 text-white" : "bg-emerald-50 text-emerald-800"
            }`}
          >
            Show All
          </button>
        </div>

        <ul className="space-y-2">
          {filteredRecords.length === 0 && (
            <li className="rounded border border-dashed p-3 text-sm text-gray-500">
              No records in this filter yet.
            </li>
          )}
          {filteredRecords.map((r) => (
            <li key={r.id} className="rounded border p-3">
              <div className="flex items-start justify-between gap-2">
                <p className="text-sm font-semibold">{r.original_name}</p>
                <button
                  onClick={() => void deleteRecord(r.id)}
                  className="rounded bg-red-50 px-2 py-1 text-xs font-semibold text-red-700 hover:bg-red-100"
                >
                  Delete
                </button>
              </div>
              <p className="text-xs text-gray-500">
                {(r.record_type || "uploaded_document").replace("_", " ")} via {r.module || "module"} •{" "}
                {new Date(r.created_at).toLocaleString()}
              </p>
              {r.ocr_parsed?.medicines && r.ocr_parsed.medicines.length > 0 && (
                <p className="mt-1 text-xs text-green-700">
                  OCR medicines: {r.ocr_parsed.medicines.map((m) => m.name).filter(Boolean).join(", ")}
                </p>
              )}
              {r.image_analysis?.findings && (
                <p className="mt-1 text-xs text-violet-700">Image finding: {r.image_analysis.findings}</p>
              )}
              {r.user_concerns && r.user_concerns.length > 0 && (
                <div className="mt-2 rounded bg-emerald-50 p-2">
                  <p className="text-xs font-semibold text-emerald-800">Saved patient concerns:</p>
                  <ul className="mt-1 list-disc pl-4 text-xs text-emerald-900">
                    {r.user_concerns.map((c, idx) => (
                      <li key={idx}>
                        {c.message}{" "}
                        {c.created_at ? (
                          <span className="text-emerald-700">
                            ({new Date(c.created_at).toLocaleString()})
                          </span>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
