"use client";

import { useState } from "react";

export default function AddProfile() {
  const [form, setForm] = useState({
    id: "",
    name: "",
    age: "",
    sex: "",
  });

  const update = (k, v) => setForm({ ...form, [k]: v });

  const submit = async () => {
    await fetch("http://localhost:8000/profiles/add", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    window.location.href = "/profile";
  };

  return (
    <div className="min-h-screen bg-[#F0F7FF] p-6">
      <h1 className="text-2xl font-semibold text-gray-900 mb-6">Add Family Member</h1>

      <div className="space-y-4">

        <input
          placeholder="Unique ID (ashwin / mom / dad)"
          className="w-full p-3 border rounded-xl"
          onChange={(e) => update("id", e.target.value)}
        />
        <input
          placeholder="Full Name"
          className="w-full p-3 border rounded-xl"
          onChange={(e) => update("name", e.target.value)}
        />
        <input
          placeholder="Age"
          className="w-full p-3 border rounded-xl"
          type="number"
          onChange={(e) => update("age", e.target.value)}
        />

        <select
          className="w-full p-3 border rounded-xl"
          onChange={(e) => update("sex", e.target.value)}
        >
          <option value="">Select Sex</option>
          <option>male</option>
          <option>female</option>
          <option>other</option>
        </select>

        <button
          onClick={submit}
          className="bg-[#0A84FF] text-white px-6 py-3 rounded-xl font-semibold mt-4 w-full"
        >
          Save
        </button>
      </div>
    </div>
  );
}
