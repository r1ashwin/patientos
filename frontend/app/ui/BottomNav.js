"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  MessageSquare,
  FileText,
  Bell,
  User,
} from "lucide-react";

export default function BottomNav() {
  const pathname = usePathname();

  const navItems = [
    { name: "Home", href: "/", icon: Home },
    { name: "Chat", href: "/chat", icon: MessageSquare },
    { name: "Records", href: "/records", icon: FileText },
    { name: "Reminders", href: "/reminders", icon: Bell },
    { name: "Profile", href: "/profile", icon: User },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t shadow-md py-2 px-4 flex justify-between z-50">
      {navItems.map((item) => {
        const Icon = item.icon;
        const active = pathname === item.href;

        return (
          <Link key={item.name} href={item.href} className="flex-1">
            <div className="flex flex-col items-center text-xs">
              <Icon
                size={24}
                className={`transition ${
                  active ? "text-green-600 scale-110" : "text-gray-500"
                }`}
              />
              <span
                className={`mt-1 ${
                  active ? "text-green-600 font-medium" : "text-gray-500"
                }`}
              >
                {item.name}
              </span>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
