import React from "react";
import Link from "next/link";

interface CardProps {
  title: string;
  color: string;
  icon: React.ReactNode;
  href: string;
}

export default function Card({ title, color, icon, href }: CardProps) {
  return (
    <Link href={href}>
      <div
        className="rounded-xl shadow-md p-5 flex flex-col justify-center items-center 
        text-white font-semibold text-lg cursor-pointer active:scale-95 transition"
        style={{ backgroundColor: color }}
      >
        <div className="text-5xl mb-2">{icon}</div>
        {title}
      </div>
    </Link>
  );
}
