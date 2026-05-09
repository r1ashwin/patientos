"use client";

import { useState, useEffect, useRef } from "react";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";
import Image from "next/image";
import { useRouter } from "next/navigation";

export default function ChatPage() {
  const { user } = useAuth();
  const router = useRouter();

  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);

  const bottomRef = useRef();

  useEffect(() => {
    if (!user) {
      router.push("/login");
      return;
    }

    // Load chat history
    api.history(user.username).then((res) => {
      setMessages(res.data.history);
      scroll();
    });
  }, [user]);

  const scroll = () => {
    setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }), 50);
  };

  const send = async () => {
    if (!input.trim()) return;

    const human = { sender: "user", message: input };
    setMessages((p) => [...p, human]);
    scroll();
    const msg = input;
    setInput("");
    setTyping(true);

    const res = await api.chat({ message: msg, person_id: user.username });

    const bot = { sender: "bot", message: res.data.reply };
    setTyping(false);
    setMessages((p) => [...p, bot]);
    scroll();
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-[#F5F7FA] flex flex-col pb-28">

      <div className="p-4 bg-white shadow text-center font-semibold text-gray-800">
        Ayurvedic Assistant
      </div>

      <div className="flex-1 p-4 space-y-4 overflow-y-auto">
        {messages.map((m, i) => (
          <div key={i} className={`flex items-start gap-2 ${m.sender === "user" ? "justify-end" : "justify-start"}`}>
            {m.sender === "bot" && (
              <Image src="/avatar-bot.png" width={36} height={36} alt="bot" className="rounded-full shadow" />
            )}
            <div className={`p-3 rounded-2xl max-w-[75%] ${m.sender === "user" ? "bg-blue-500 text-white" : "bg-white shadow text-gray-700"}`}>
              {m.message}
            </div>
          </div>
        ))}

        {typing && (
          <div className="flex items-center gap-2">
            <Image src="/avatar-bot.png" width={36} height={36} alt="bot" className="rounded-full shadow" />
            <div className="p-3 bg-white rounded-2xl shadow w-20 flex justify-center items-center">
              <div className="flex space-x-1">
                <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></span>
                <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-100"></span>
                <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-200"></span>
              </div>
            </div>
          </div>
        )}

        <div ref={bottomRef}></div>
      </div>

      <div className="fixed bottom-0 left-0 right-0 p-3 bg-white border-t flex gap-2">
        <input
          className="flex-1 border rounded-xl p-3 bg-gray-50"
          placeholder="Ask PatientOS…"
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />

        <button className="bg-green-500 text-white px-5 rounded-xl" onClick={send}>
          Send
        </button>
      </div>
    </div>
  );
}
