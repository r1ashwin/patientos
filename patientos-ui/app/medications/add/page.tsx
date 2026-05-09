"use client";

import { useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import Back from "../../../components/Back";
import { apiUrl } from "../../../lib/api";
import { getActiveUserId } from "../../../lib/session";

type MedicineForm = {
  name: string;
  dose: string;
  frequency: string;
  duration: string;
  meal_time: string;
};

export default function AddMedicinePage() {
  const router = useRouter();
  const [form, setForm] = useState<MedicineForm>({
    name: "",
    dose: "",
    frequency: "",
    duration: "",
    meal_time: "",
  });
  const [status, setStatus] = useState("");
  const [saving, setSaving] = useState(false);

  function handleChange(field: keyof MedicineForm, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function addMedicine() {
    setSaving(true);
    setStatus("");
    try {
      await axios.post(apiUrl("/caregiver/add_manual"), {
        user_id: getActiveUserId(),
        ...form,
      });
      router.push("/medications");
    } catch {
      setStatus("Could not save medicine.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="pb-10">
      <Back />
      <h1 className="mb-4 text-xl font-bold">Add Medicine</h1>

      <div className="rounded-xl bg-white p-4 shadow">
        <input
          className="mb-3 w-full rounded border p-2"
          placeholder="Name"
          value={form.name}
          onChange={(e) => handleChange("name", e.target.value)}
        />
        <input
          className="mb-3 w-full rounded border p-2"
          placeholder="Dose"
          value={form.dose}
          onChange={(e) => handleChange("dose", e.target.value)}
        />
        <input
          className="mb-3 w-full rounded border p-2"
          placeholder="Frequency"
          value={form.frequency}
          onChange={(e) => handleChange("frequency", e.target.value)}
        />
        <input
          className="mb-3 w-full rounded border p-2"
          placeholder="Duration"
          value={form.duration}
          onChange={(e) => handleChange("duration", e.target.value)}
        />
        <input
          className="mb-3 w-full rounded border p-2"
          placeholder="Meal Time"
          value={form.meal_time}
          onChange={(e) => handleChange("meal_time", e.target.value)}
        />

        <button
          onClick={addMedicine}
          disabled={saving}
          className="w-full rounded bg-blue-600 px-4 py-2 font-semibold text-white disabled:opacity-60"
        >
          {saving ? "Saving..." : "Save"}
        </button>
        {status && <p className="mt-2 text-sm text-red-600">{status}</p>}
      </div>
    </div>
  );
}
