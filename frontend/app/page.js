import {
  FolderOpen,
  Leaf,
  Image as ImageIcon,
  Pill,
  Accessibility,
  Ambulance,
} from "lucide-react";

const tiles = [
  {
    title: "Medical Records",
    icon: <FolderOpen size={42} color="white" />,
    color: "#69C0FF",
    href: "/upload",
  },
  {
    title: "Ayurvedic Advice",
    icon: <Leaf size={42} color="white" />,
    color: "#FFB54C",
    href: "/chat",
  },
  {
    title: "Medical Images",
    icon: <ImageIcon size={42} color="white" />,
    color: "#B28DFF",
    href: "/upload",
  },
  {
    title: "Medications",
    icon: <Pill size={42} color="white" />,
    color: "#5DD1C1",
    href: "/reminders",
  },
  {
    title: "Accessibility",
    icon: <Accessibility size={42} color="white" />,
    color: "#FF6F91",
    href: "/accessibility",
  },
  {
    title: "Emergency",
    icon: <Ambulance size={42} color="white" />,
    color: "#FF6B6B",
    href: "/emergency",
  },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-[#FDFDFE] flex flex-col pb-24">

      {/* HEADER */}
      <div className="flex items-center gap-3 p-5">
        <div className="bg-[#39C3AA] w-12 h-12 rounded-full flex items-center justify-center">
          <svg width="24" height="24" fill="white" viewBox="0 0 24 24">
            <path d="M12 2a10 10 0 1 0 .001 20.001A10 10 0 0 0 12 2zm-.75 5h1.5v3.25H16v1.5h-3.25V15h-1.5v-3.25H8v-1.5h3.25V7z"/>
          </svg>
        </div>
        <h1 className="text-3xl font-bold text-gray-900">PatientOS</h1>
      </div>

      {/* GRID TILES */}
      <div className="grid grid-cols-2 gap-5 px-5">
        {tiles.map((item) => (
          <a
            key={item.title}
            href={item.href}
            className="rounded-2xl p-5 flex flex-col items-center justify-center shadow-md"
            style={{ backgroundColor: item.color }}
          >
            {item.icon}
            <p className="text-white font-semibold mt-2 text-center">
              {item.title}
            </p>
          </a>
        ))}
      </div>

      {/* BOTTOM NAV */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t shadow-sm flex justify-around py-3">
        <a href="/" className="flex flex-col items-center text-blue-600">
          <svg width="28" height="28" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 12l9-9 9 9"/>
            <path d="M9 21V9h6v12"/>
          </svg>
          <span className="text-xs mt-1">Home</span>
        </a>

        <a href="/chat" className="flex flex-col items-center text-green-500">
          <svg width="28" height="28" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10"/>
            <path d="M12 8v4l2 2"/>
          </svg>
          <span className="text-xs mt-1">Chat</span>
        </a>

        <a href="/upload" className="flex flex-col items-center text-red-500">
          <svg width="28" height="28" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 5v14"/>
            <path d="M5 12h14"/>
          </svg>
          <span className="text-xs mt-1">Add</span>
        </a>
      </div>
    </div>
  );
}
