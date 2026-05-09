"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Pill, Plus } from "lucide-react";

export default function PersonReminders() {
  const { person_id } = useParams();
  const [reminders, setReminders] = useState([]);
  const [person, setPerson] = useState(null);

  useEffect(() => {
    fetch("http://localhost:8000/profiles")
      .then((r) => r.json())
      .then((p) => {
        const match = (p.people || []).find((x) => x.id === person_id);
        setPerson(match);
      });

    fetch(`http://localhost:8000/reminders/${person_id}`)
      .then((r) => r.json())
      .then((data) => setReminders(data || []));
  }, [person_id]);

  return (
    <div className="min-h-screen bg-[#F3F7FF] p-6 pb-24">

      <h1 className="text-2xl font-bold text-gray-800 mb-2">
        {person ? person.name : "Loading..."}'s Reminders
      </h1>

      <p className="text-gray-600 mb-6">Active medication reminders</p>

      {reminders.length === 0 ? (
        <div className="text-center text-gray-500 mt-12">
          No reminders yet.
        </div>
      ) : (
        <div className="space-y-4">
          {reminders.map((r, i) => (
            <div
              key={i}
              className="bg-white border p-4 rounded-2xl shadow flex items-center gap-4"
            >
              <Pill size={36} className="text-blue-500" />
              <div>
                <p className="font-semibold text-gray-900">{r.title}</p>
                <p className="text-gray-500 text-sm">{r.time}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add new reminder */}
      <Link
        href={`/reminders/${person_id}/add`}
        className="fixed bottom-24 right-6 bg-blue-600 text-white p-4 rounded-full shadow-xl"
      >
        <Plus size={26} />
      </Link>
    </div>
  );
}
