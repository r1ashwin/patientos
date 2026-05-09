"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import Back from "../../components/Back";
import { apiUrl } from "../../lib/api";
import { getActiveUserId } from "../../lib/session";

type EmergencyForm = {
  primary_contact_name: string;
  primary_contact_phone: string;
  relationship: string;
  preferred_hospital: string;
  notes: string;
};

const EMPTY_EMERGENCY: EmergencyForm = {
  primary_contact_name: "",
  primary_contact_phone: "",
  relationship: "",
  preferred_hospital: "",
  notes: "",
};

export default function Emergency() {
  const [form, setForm] = useState<EmergencyForm>(EMPTY_EMERGENCY);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState("");

  useEffect(() => {
    void loadEmergency();
  }, []);

  async function loadEmergency() {
    try {
      const userId = getActiveUserId();
      const res = await axios.get(apiUrl(`/users/${userId}/emergency`));
      setForm({ ...EMPTY_EMERGENCY, ...res.data.emergency });
    } catch {
      setStatus("Could not load emergency profile.");
    }
  }

  function updateField(field: keyof EmergencyForm, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function saveEmergency() {
    const userId = getActiveUserId();
    setSaving(true);
    setStatus("");
    try {
      await axios.post(apiUrl(`/users/${userId}/emergency`), form);
      setStatus("Emergency profile saved.");
    } catch {
      setStatus("Could not save emergency profile.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="pb-10">
      <Back />
      <h1 className="text-2xl font-bold">Emergency</h1>
      <p className="mt-1 text-sm text-gray-600">
        Keep emergency contact and hospital details ready for one-tap access.
      </p>

      <div className="mt-4 space-y-3 rounded-xl bg-white p-4 shadow">
        <input
          className="w-full rounded border p-2"
          placeholder="Primary contact name"
          value={form.primary_contact_name}
          onChange={(e) => updateField("primary_contact_name", e.target.value)}
        />
        <input
          className="w-full rounded border p-2"
          placeholder="Primary contact phone"
          value={form.primary_contact_phone}
          onChange={(e) => updateField("primary_contact_phone", e.target.value)}
        />
        <input
          className="w-full rounded border p-2"
          placeholder="Relationship"
          value={form.relationship}
          onChange={(e) => updateField("relationship", e.target.value)}
        />
        <input
          className="w-full rounded border p-2"
          placeholder="Preferred hospital"
          value={form.preferred_hospital}
          onChange={(e) => updateField("preferred_hospital", e.target.value)}
        />
        <input
          className="w-full rounded border p-2"
          placeholder="Critical notes (allergies/conditions)"
          value={form.notes}
          onChange={(e) => updateField("notes", e.target.value)}
        />

        <button
          onClick={saveEmergency}
          disabled={saving}
          className="w-full rounded bg-red-600 px-4 py-2 font-semibold text-white disabled:opacity-60"
        >
          {saving ? "Saving..." : "Save Emergency Details"}
        </button>

        <a
          href="tel:108"
          className="block w-full rounded bg-red-700 px-4 py-3 text-center text-lg font-bold text-white"
        >
          Call 108
        </a>
        {form.primary_contact_phone && (
          <a
            href={`tel:${form.primary_contact_phone}`}
            className="block w-full rounded bg-rose-100 px-4 py-3 text-center font-semibold text-rose-700"
          >
            Call {form.primary_contact_name || "Emergency Contact"}
          </a>
        )}
        {status && <p className="text-sm text-gray-600">{status}</p>}
      </div>
    </div>
  );
}
