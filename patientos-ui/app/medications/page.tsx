"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import Link from "next/link";
import Back from "../../components/Back";
import { apiUrl } from "../../lib/api";
import { getActiveUserId } from "../../lib/session";

export default function Medications() {
  const [meds, setMeds] = useState<string[]>([]);
  const [status, setStatus] = useState("");

  const load = async () => {
    try {
      const userId = getActiveUserId();
      const res = await axios.get(apiUrl(`/caregiver/${userId}/medications`));
      setMeds((res.data.medications as string[]) || []);
    } catch {
      setStatus("Could not load medicines.");
    }
  };

  async function remove(index: number) {
    const userId = getActiveUserId();
    await axios.post(apiUrl("/caregiver/delete"), {
      user_id: userId,
      index
    });

    // update UI
    setMeds((prev) => prev.filter((_, i) => i !== index));
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, []);

  return (
    <div className="pb-10">
      <Back />
      <h1 className="text-2xl font-bold mb-4">My Medicines</h1>
      <Link
        href="/medications/add"
        className="mb-4 inline-block rounded bg-blue-600 px-3 py-2 text-sm font-semibold text-white"
      >
        + Add Medicine
      </Link>

      {meds.length === 0 && <p className="text-gray-500">No medicines added yet.</p>}
      {status && <p className="mb-3 text-sm text-red-600">{status}</p>}

      <ul className="space-y-3">
        {meds.map((m, i) => (
          <li
            key={i}
            className="flex justify-between items-center bg-white shadow p-3 rounded-lg"
          >
            <span>{m}</span>

            {/* DELETE BUTTON */}
            <button
              onClick={() => remove(i)}
              className="text-red-600 font-bold text-xl px-2"
            >
              ✕
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
