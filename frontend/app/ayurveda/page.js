"use client";

import { useState } from "react";
import { Send } from "lucide-react";

export default function AyurvedaChat() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");

  const sendMsg = async () => {
    if (!input.trim()) return;

    const userMessage = { sender: "user", text: input };
    setMessages((prev) => [...prev, userMessage]);

    const res = await fetch("http://localhost:8000/ayurveda/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: input }),
    }).then((r) => r.json());

    const botMessage = {
      sender: "bot",
      text: res.response,
    };

    setMessages((prev) => [...prev, botMessage]);
    setInput("");
  };

  return (
    <div className="min-h-screen bg-[#F7FAFF] pb-24 flex flex-col">

      {/* HEADER */}
      <div className="p-4 bg-white shadow flex justify-center">
        <h1 className="text-xl font-semibold text-gray-800">Ayurvedic Advisor</h1>
      </div>

      {/* CHAT */}
      <div className="flex-1 p-4 space-y-4 overflow-y-auto">
        {messages.map((m, i) => (
          <div
            key={i}
            className={`max-w-[80%] p-3 rounded-2xl shadow ${
              m.sender === "user"
                ? "bg-blue-500 text-white ml-auto"
                : "bg-white text-gray-800"
            }`}
          >
            {m.text}
          </div>
        ))}
      </div>

      {/* INPUT BAR */}
      <div className="fixed bottom-16 left-0 right-0 px-4">
        <div className="bg-white flex items-center gap-3 p-3 rounded-2xl shadow-lg border">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask anything about Ayurveda…"
            className="flex-1 outline-none text-gray-800"
          />

          <button
            onClick={sendMsg}
            className="bg-blue-500 p-3 rounded-xl text-white shadow"
          >
            <Send size={20} />
          </button>
        </div>
      </div>
    </div>
  );
}
