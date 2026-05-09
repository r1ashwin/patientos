"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { House, FileText, Pill, ShieldAlert } from "lucide-react";

const ITEMS = [
  { href: "/", label: "Home", icon: House },
  { href: "/records", label: "Records", icon: FileText },
  { href: "/medications", label: "Meds", icon: Pill },
  { href: "/emergency", label: "Emergency", icon: ShieldAlert },
];

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="absolute bottom-0 left-0 right-0 border-t border-gray-200 bg-white/95 backdrop-blur">
      <ul className="grid grid-cols-4">
        {ITEMS.map((item) => {
          const active = pathname === item.href;
          const Icon = item.icon;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                className={`flex flex-col items-center justify-center py-2 text-xs ${
                  active ? "text-blue-600" : "text-gray-500"
                }`}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
