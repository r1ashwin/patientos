"use client";

import { Phone, MapPin, AlertTriangle } from "lucide-react";

export default function EmergencyPage() {
  return (
    <div className="min-h-screen bg-[#FFF5F5] pb-24">

      {/* HEADER */}
      <div className="p-4 shadow-sm bg-white flex items-center justify-center">
        <h1 className="text-xl font-semibold text-red-600">Emergency</h1>
      </div>

      <div className="p-6 space-y-6">

        {/* IMMEDIATE HELP */}
        <div className="bg-red-500 text-white p-6 rounded-2xl shadow-lg text-center">
          <AlertTriangle size={48} className="mx-auto mb-2" />
          <h2 className="text-2xl font-bold">Immediate Help Needed?</h2>
          <p className="mt-1 text-lg">Call emergency services right now.</p>

          <a
            href="tel:112"
            className="mt-4 inline-block bg-white text-red-600 px-6 py-3 rounded-xl font-semibold shadow"
          >
            Call 112
          </a>
        </div>

        {/* NEAREST HOSPITAL */}
        <div className="bg-white p-6 rounded-xl shadow border flex gap-4 items-center">
          <MapPin size={40} className="text-red-500" />
          <div>
            <h3 className="font-semibold text-lg text-gray-800">Find Nearest Hospital</h3>
            <p className="text-gray-500 text-sm">Based on your current location</p>
          </div>
        </div>

        {/* AMBULANCE */}
        <div className="bg-white p-6 rounded-xl shadow border flex gap-4 items-center">
          <Phone size={40} className="text-red-500" />
          <div>
            <h3 className="font-semibold text-lg text-gray-800">Call Ambulance</h3>
            <p className="text-gray-500 text-sm">Fastest emergency assistance</p>
          </div>
        </div>
      </div>
    </div>
  );
}
