"use client";

import { useParams } from "next/navigation";
import { useState } from "react";

export default function AddReminder() {
  const { person_id } = useParams();
  const [form, setForm] = useState({
    title: "",
    time: "",
  });

  const update = (k, v) => setForm({ ...form, [k]: v });

  const saveReminder = async () => {
    await fetch("http://localhost:8000/reminders/add", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        person_id,
        title: form.title,
        time: form.time,
      }),
    });

    window.location.href = `/reminders/${person_id}`;
  };

  return (
    <div className="min-h-screen bg-[#F0F6FF] p-6">

      <h1 className="text-2xl font-semibold text-gray-900 mb-6">
        Add Reminder
      </h1>

      <div className="space-y-4">

        <input
          placeholder="Medicine Name"
          className="w-full p-3 border rounded-2xl"
          onChange={(e) => update("title", e.target.value)}
        />

        <input
          type="time"
          className="w-full p-3 border rounded-2xl"
          onChange={(e) => update("time", e.target.value)}
        />

        <button
          onClick={saveReminder}
          className="w-full bg-blue-600 text-white p-3 rounded-2xl shadow mt-4"
        >
          Save
        </button>
      </div>
    </div>
  );
}
