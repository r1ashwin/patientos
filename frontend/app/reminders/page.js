"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Bell } from "lucide-react";

export default function ReminderHome() {
  const [profiles, setProfiles] = useState([]);

  useEffect(() => {
    fetch("http://localhost:8000/profiles")
      .then((res) => res.json())
      .then((data) => setProfiles(data.people || []));
  }, []);

  return (
    <div className="min-h-screen bg-[#F6FAFF] p-6 pb-24">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Medicine Reminders</h1>
      <p className="text-gray-600 mb-6">Choose a family member to manage reminders.</p>

      <div className="space-y-4">
        {profiles.map((p) => (
          <Link
            key={p.id}
            href={`/reminders/${p.id}`}
            className="bg-white border p-4 rounded-2xl shadow flex items-center gap-4 hover:bg-gray-50 transition"
          >
            <Bell size={32} className="text-blue-600" />
            <div>
              <p className="text-lg font-semibold text-gray-900">{p.name}</p>
              <p className="text-sm text-gray-500">Age {p.age} — {p.sex}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
