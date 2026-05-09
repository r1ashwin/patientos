"use client";

import Link from "next/link";
import {
  Camera,
  FileText,
  Pill,
  ShieldAlert,
  Sparkles,
  UserRound,
  Volume2,
} from "lucide-react";

export default function Home() {
  const items = [
    {
      title: "Medical Records",
      icon: FileText,
      gradient: "from-blue-400 to-blue-500",
      route: "/records",
    },
    {
      title: "Ayurvedic Advice",
      icon: Sparkles,
      gradient: "from-amber-300 to-amber-500",
      route: "/ayurveda",
    },
    {
      title: "Medical Images",
      icon: Camera,
      gradient: "from-violet-400 to-violet-600",
      route: "/medical-images",
    },
    {
      title: "Medications",
      icon: Pill,
      gradient: "from-cyan-300 to-cyan-500",
      route: "/medications",
    },
    {
      title: "Accessibility",
      icon: Volume2,
      gradient: "from-pink-300 to-pink-500",
      route: "/accessibility",
    },
    {
      title: "Emergency",
      icon: ShieldAlert,
      gradient: "from-rose-400 to-rose-600",
      route: "/emergency",
    },
  ];

  return (
    <div className="min-h-full w-full bg-white px-2 pt-4 pb-6">
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-teal-100">
            <img src="/logo.png" alt="PatientOS Icon" className="h-7 w-7 object-contain" />
          </div>
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900">PatientOS</h1>
            <p className="text-xs text-slate-500">Your Health, Simplified</p>
          </div>
        </div>
        <Link
          href="/profile"
          className="rounded-full border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700"
        >
          <span className="inline-flex items-center gap-1">
            <UserRound size={14} /> Profile
          </span>
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {items.map((item, index) => (
          <Link
            key={index}
            href={item.route}
            className={`bg-gradient-to-br ${item.gradient} rounded-2xl shadow-lg hover:shadow-xl flex flex-col items-center justify-center py-6 px-3 active:scale-95 hover:scale-105 transition-all duration-200 group relative overflow-hidden`}
          >
            <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/20 to-white/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

            <item.icon
              size={34}
              color="white"
              strokeWidth={2.2}
              className="relative z-10 group-hover:scale-110 transition-transform duration-200"
            />
            <p className="relative z-10 mt-2 text-center text-sm font-semibold leading-tight text-white">
              {item.title}
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}