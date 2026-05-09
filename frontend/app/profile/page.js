"use client";

import { useState, useEffect } from "react";

export default function Profile() {
  const [profiles, setProfiles] = useState([]);
  const [person, setPerson] = useState({
    id: "",
    name: "",
    age: "",
    sex: "",
  });

  async function loadProfiles() {
    const res = await fetch("http://127.0.0.1:8000/profiles");
    const data = await res.json();
    setProfiles(data.people || []);
  }

  async function saveProfile() {
    if (!person.id) return alert("Add an ID");

    await fetch("http://127.0.0.1:8000/profiles/add", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(person),
    });

    loadProfiles();
    alert("Profile saved.");
  }

  useEffect(() => {
    loadProfiles();
  }, []);

  return (
    <div className="p-4">
      <h1 className="text-2xl font-semibold mb-4">Profile</h1>

      <div className="space-y-2">
        <input
          type="text"
          placeholder="ID (e.g., ashwin)"
          className="border p-2 w-full rounded"
          value={person.id}
          onChange={(e) => setPerson({ ...person, id: e.target.value })}
        />
        <input
          type="text"
          placeholder="Name"
          className="border p-2 w-full rounded"
          value={person.name}
          onChange={(e) => setPerson({ ...person, name: e.target.value })}
        />
        <input
          type="number"
          placeholder="Age"
          className="border p-2 w-full rounded"
          value={person.age}
          onChange={(e) => setPerson({ ...person, age: e.target.value })}
        />
        <input
          type="text"
          placeholder="Sex"
          className="border p-2 w-full rounded"
          value={person.sex}
          onChange={(e) => setPerson({ ...person, sex: e.target.value })}
        />

        <button
          onClick={saveProfile}
          className="px-4 py-2 bg-teal-600 text-white rounded-md"
        >
          Save Profile
        </button>
      </div>

      <div className="mt-6">
        <h2 className="text-xl font-semibold">Saved Profiles:</h2>
        <ul className="mt-2 pl-4 list-disc">
          {profiles.map((p) => (
            <li key={p.id}>{p.name} ({p.id})</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
