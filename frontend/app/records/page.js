"use client";

import { useState } from "react";

export default function MedicalRecords() {
  const [file, setFile] = useState(null);
  const [ocrText, setOcrText] = useState("");
  const [loading, setLoading] = useState(false);
  const [personId, setPersonId] = useState("");

  async function handleUpload() {
    if (!file) return alert("Select a file first.");
    if (!personId) return alert("Select a profile.");

    setLoading(true);

    try {
      // Upload for OCR
      const formData = new FormData();
      formData.append("file", file);

      const ocrRes = await fetch("http://127.0.0.1:8000/api/ocr", {
        method: "POST",
        body: formData,
      });

      const ocrData = await ocrRes.json();
      setOcrText(ocrData.text);

      // Save parsed EHR
      await fetch("http://127.0.0.1:8000/ehr/parse-and-save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          person_id: personId,
          text: ocrData.text,
        }),
      });

      alert("EHR Saved Successfully!");

    } catch (err) {
      console.error(err);
      alert("Upload failed.");
    }

    setLoading(false);
  }

  return (
    <div className="p-4">
      <h1 className="text-2xl font-semibold mb-4">Upload Medical Record</h1>

      <div className="mb-4">
        <label className="font-medium">Select Family Member:</label>
        <select
          value={personId}
          onChange={(e) => setPersonId(e.target.value)}
          className="border p-2 w-full rounded"
        >
          <option value="">Choose...</option>
          <option value="ashwin">Ashwin</option>
          <option value="mom">Mom</option>
          <option value="dad">Dad</option>
        </select>
      </div>

      <input
        type="file"
        accept="image/*,.pdf"
        onChange={(e) => setFile(e.target.files[0])}
        className="mb-4"
      />

      <button
        onClick={handleUpload}
        disabled={loading}
        className="px-4 py-2 bg-teal-600 text-white rounded-md"
      >
        {loading ? "Processing..." : "Upload & Extract OCR"}
      </button>

      {ocrText && (
        <div className="mt-6">
          <h2 className="text-xl font-semibold">Extracted Text:</h2>
          <p className="whitespace-pre-wrap mt-2 p-3 border rounded bg-gray-50">{ocrText}</p>
        </div>
      )}
    </div>
  );
}
