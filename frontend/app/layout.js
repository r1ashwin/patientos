import "./globals.css";
import BottomNav from "./ui/BottomNav";
import Script from "next/script";
import { AuthProvider } from "@/context/AuthContext";

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="relative min-h-screen bg-[#F5F7FA]">
        <AuthProvider>
          <div className="pb-20">{children}</div>
          <BottomNav />
        </AuthProvider>

        <Script id="sw" strategy="afterInteractive">
          {`
            if ("serviceWorker" in navigator) {
              navigator.serviceWorker.register("/service-worker.js");
            }
          `}
        </Script>
      </body>
    </html>
  );
}
