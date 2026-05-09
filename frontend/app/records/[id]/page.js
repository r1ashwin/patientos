"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { FileText } from "lucide-react";

export default function PersonRecords() {
  const { id } = useParams();
  const [records, setRecords] = useState([]);
  const [person, setPerson] = useState(null);

  // Fetch person details
  useEffect(() => {
    fetch("http://localhost:8000/profiles")
      .then((res) => res.json())
      .then((d) => {
        const p = (d.people || []).find((x) => x.id === id);
        setPerson(p || {});
      });
  }, [id]);

  // Fetch EHR
  useEffect(() => {
    fetch(`http://localhost:8000/ehr/${id}`)
      .then((res) => res.json())
      .then((data) => setRecords(data || []));
  }, [id]);

  return (
    <div className="min-h-screen bg-[#F3F8FF] p-6 pb-24">
      {person && (
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          {person.name}'s Records
        </h1>
      )}

      <p className="text-gray-600 mb-6">All your uploaded and parsed medical history.</p>

      {records.length === 0 ? (
        <div className="text-center text-gray-500 mt-20">
          No records found.
        </div>
      ) : (
        <div className="space-y-4">
          {records.map((r, i) => (
            <div
              key={i}
              className="bg-white p-5 rounded-2xl shadow border"
            >
              <div className="flex items-center gap-3 mb-3">
                <FileText size={32} className="text-blue-500" />
                <p className="text-lg font-semibold text-gray-800">
                  Record {i + 1}
                </p>
              </div>

              <div className="text-gray-700 space-y-1 text-sm">
                {Object.keys(r).map((key, idx) => (
                  <p key={idx}>
                    <span className="font-semibold text-gray-900">{key}:</span>{" "}
                    {String(r[key])}
                  </p>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
