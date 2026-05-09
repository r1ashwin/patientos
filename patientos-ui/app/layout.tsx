import "./globals.css";

import type { ReactNode } from "react";
import BottomNav from "../components/BottomNav";

export const metadata = {
  title: "PatientOS",
  description: "Unified AI medical assistant",
  icons: {
    icon: "/logo.png",
    shortcut: "/logo.png",
    apple: "/logo.png",
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-gray-900 flex justify-center items-center min-h-screen transition-colors">

        <div className="w-[390px] h-[844px] bg-[#f7f7f7] rounded-3xl shadow-2xl overflow-hidden border border-gray-700 relative">
          <div className="h-full overflow-y-auto pb-24 px-4 pt-4">{children}</div>
          <BottomNav />
        </div>

      </body>
    </html>
  );
}
