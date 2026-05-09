"use client";

import { Volume2, Type, Eye } from "lucide-react";
import { useState } from "react";

export default function AccessibilityPage() {
  const [fontSize, setFontSize] = useState(16);
  const [contrast, setContrast] = useState(false);

  return (
    <div className={`min-h-screen pb-24 ${contrast ? "bg-black" : "bg-[#FFF7F7]"}`}>

      <div
        className={`p-4 shadow-sm flex items-center justify-center ${
          contrast ? "bg-black text-white" : "bg-white text-gray-800"
        }`}
      >
        <h1 className="text-xl font-semibold">Accessibility</h1>
      </div>

      <div className="p-6 space-y-6">

        {/* TEXT SIZE */}
        <div className="bg-white p-6 rounded-xl shadow border flex gap-4 items-center">
          <Type size={36} className="text-pink-500" />
          <div className="flex-1">
            <p className="font-semibold">Text Size</p>
            <p className="text-gray-500 text-sm">Adjust app font size</p>
          </div>

          <button
            onClick={() => setFontSize(fontSize + 2)}
            className="bg-pink-500 text-white px-4 py-2 rounded-xl font-semibold shadow"
          >
            A+
          </button>
          <button
            onClick={() => setFontSize(fontSize - 2)}
            className="bg-gray-300 px-4 py-2 rounded-xl font-semibold shadow"
          >
            A−
          </button>
        </div>

        {/* HIGH CONTRAST */}
        <div className="bg-white p-6 rounded-xl shadow border flex gap-4 items-center">
          <Eye size={36} className="text-purple-500" />
          <div className="flex-1">
            <p className="font-semibold">High Contrast Mode</p>
            <p className="text-gray-500 text-sm">Better visibility</p>
          </div>

          <button
            onClick={() => setContrast(!contrast)}
            className="bg-purple-500 text-white px-4 py-2 rounded-xl font-semibold shadow"
          >
            {contrast ? "Disable" : "Enable"}
          </button>
        </div>

        {/* TEXT-TO-SPEECH */}
        <div className="bg-white p-6 rounded-xl shadow border flex gap-4 items-center">
          <Volume2 size={36} className="text-blue-500" />
          <div className="flex-1">
            <p className="font-semibold">Text to Speech</p>
            <p className="text-gray-500 text-sm">Read medical records aloud</p>
          </div>

          <button className="bg-blue-500 text-white px-4 py-2 rounded-xl font-semibold shadow">
            Start
          </button>
        </div>
      </div>
    </div>
  );
}
