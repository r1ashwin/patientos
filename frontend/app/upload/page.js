"use client";

import { useState, useEffect } from "react";
import { Upload, Users } from "lucide-react";

export default function UploadRecordPage() {
  const [file, setFile] = useState(null);
  const [ocrText, setOcrText] = useState("");
  const [profiles, setProfiles] = useState([]);
  const [selectedPerson, setSelectedPerson] = useState("");
  const [loading, setLoading] = useState(false);

  // Fetch profiles
  useEffect(() => {
    fetch("http://localhost:8000/profiles")
      .then((res) => res.json())
      .then((data) => setProfiles(data.people || []));
  }, []);

  // Upload to OCR API
  const extractOCR = async () => {
    if (!file) return alert("Please upload a file first");

    setLoading(true);

    const form = new FormData();
    form.append("file", file);

    const res = await fetch("http://localhost:8000/api/ocr", {
      method: "POST",
      body: form,
    }).then((r) => r.json());

    setOcrText(res.text);
    setLoading(false);
  };

  // Save parsed EHR
  const saveToEHR = async () => {
    if (!selectedPerson) return alert("Select a person");
    if (!ocrText) return alert("No OCR text available");

    await fetch("http://localhost:8000/ehr/parse-and-save", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        person_id: selectedPerson,
        text: ocrText,
      }),
    });

    window.location.href = `/records/${selectedPerson}`;
  };

  return (
    <div className="min-h-screen bg-[#F1F6FF] p-6 pb-24">

      <h1 className="text-2xl font-bold text-gray-900 mb-6">
        Upload Medical Record
      </h1>

      {/* FILE UPLOAD BOX */}
      <div className="bg-white p-6 rounded-2xl border shadow text-center">
        <label className="block cursor-pointer">
          <div className="flex flex-col items-center space-y-3">
            <Upload size={40} className="text-blue-500" />
            <p className="text-gray-700 font-medium">Tap to upload PDF or Image</p>
          </div>
          <input
            type="file"
            className="hidden"
            accept="image/*,.pdf"
            onChange={(e) => setFile(e.target.files[0])}
          />
        </label>

        {file && (
          <p className="mt-4 text-gray-600 text-sm">
            Selected: {file.name}
          </p>
        )}

        {/* EXTRACT BUTTON */}
        <button
          onClick={extractOCR}
          className="w-full mt-6 bg-blue-600 text-white py-3 rounded-xl shadow"
        >
          {loading ? "Extracting OCR…" : "Extract Text"}
        </button>
      </div>

      {/* OCR RESULT */}
      {ocrText && (
        <div className="mt-6 bg-white border shadow p-4 rounded-2xl">
          <h2 className="text-lg font-semibold mb-2">Extracted Text</h2>
          <textarea
            className="w-full h-40 p-3 border rounded-xl"
            value={ocrText}
            onChange={(e) => setOcrText(e.target.value)}
          />
        </div>
      )}

      {/* SELECT PERSON */}
      {ocrText && (
        <div className="mt-6 bg-white p-5 border rounded-2xl shadow">
          <div className="flex items-center gap-3 mb-3">
            <Users size={28} className="text-blue-500" />
            <h3 className="font-semibold text-gray-800">Assign To</h3>
          </div>

          <select
            className="w-full p-3 border rounded-xl"
            onChange={(e) => setSelectedPerson(e.target.value)}
          >
            <option value="">Select Family Member</option>
            {profiles.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>

          {/* SAVE BUTTON */}
          <button
            onClick={saveToEHR}
            className="w-full mt-4 bg-green-600 text-white py-3 rounded-xl shadow"
          >
            Save to Medical Records
          </button>
        </div>
      )}

    </div>
  );
}
