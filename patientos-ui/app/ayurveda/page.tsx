"use client";

import { useEffect, useRef, useState } from "react";
import { Mic, Send, Sparkles, Leaf } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import Back from "../../components/Back";
import { apiUrl } from "../../lib/api";
import { getActiveUserId } from "../../lib/session";

type SpeechResultAlternative = { transcript: string };
type SpeechRecognitionEventLike = {
  results: ArrayLike<ArrayLike<SpeechResultAlternative>>;
};

type SpeechRecognitionLike = {
  interimResults: boolean;
  continuous: boolean;
  lang: string;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
  start: () => void;
  stop: () => void;
};

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;
type SpeechWindow = Window & {
  SpeechRecognition?: SpeechRecognitionCtor;
  webkitSpeechRecognition?: SpeechRecognitionCtor;
};

const SPEECH_LANG_MAP: Record<string, string> = {
  en: "en-IN",
  hi: "hi-IN",
  bn: "bn-IN",
  te: "te-IN",
  ta: "ta-IN",
  gu: "gu-IN",
  kn: "kn-IN",
  ml: "ml-IN",
  mr: "mr-IN",
  pa: "pa-IN",
  ur: "ur-IN",
};

export default function AyurvedaChat() {
  const [messages, setMessages] = useState([
    {
      sender: "bot",
      text: "🌿 Namaste! How can I help you with Ayurvedic guidance today?",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [voiceAssist, setVoiceAssist] = useState(false);
  const [preferredLanguage, setPreferredLanguage] = useState("en");
  const [listening, setListening] = useState(false);

  const chatEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  useEffect(() => {
    async function loadAccessibility() {
      try {
        const userId = getActiveUserId();
        const res = await fetch(apiUrl(`/users/${userId}/accessibility`));
        const data = await res.json();
        setVoiceAssist(Boolean(data?.accessibility?.voice_assist));
        setPreferredLanguage(data?.accessibility?.language || "en");
      } catch {
        // Silent fallback for demo resilience.
      }
    }
    void loadAccessibility();
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const speechWindow = window as SpeechWindow;
    const SpeechRecognition =
      speechWindow.SpeechRecognition || speechWindow.webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    const recognition = new SpeechRecognition();
    recognition.interimResults = false;
    recognition.continuous = false;
    recognition.lang = SPEECH_LANG_MAP[preferredLanguage] || "en-IN";
    recognition.onresult = (event: SpeechRecognitionEventLike) => {
      const transcript = event?.results?.[0]?.[0]?.transcript || "";
      setInput(transcript);
    };
    recognition.onend = () => setListening(false);
    recognition.onerror = () => setListening(false);
    recognitionRef.current = recognition;

    return () => {
      try {
        recognition.stop();
      } catch {
        // no-op
      }
    };
  }, [preferredLanguage]);

  function speakResponse(text: string) {
    if (!voiceAssist || typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const utterance = new SpeechSynthesisUtterance(text.replace(/^🌿\s*/, ""));
    utterance.lang = SPEECH_LANG_MAP[preferredLanguage] || "en-IN";
    utterance.rate = 1;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  }

  function normalizeBotMarkdown(text: string) {
    return text
      .replace(/\r\n/g, "\n")
      .replace(/\n{3,}/g, "\n\n")
      .replace(/[ \t]+\n/g, "\n")
      .trim();
  }

  function startListening() {
    const recognition = recognitionRef.current;
    if (!recognition) {
      setMessages((prev) => [
        ...prev,
        { sender: "bot", text: "⚠️ Voice input is not supported in this browser." },
      ]);
      return;
    }
    recognition.lang = SPEECH_LANG_MAP[preferredLanguage] || "en-IN";
    setListening(true);
    recognition.start();
  }

  async function toggleVoiceAssist() {
    const next = !voiceAssist;
    setVoiceAssist(next);

    if (!next) {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      if (listening) {
        try {
          recognitionRef.current?.stop();
        } catch {
          // no-op
        }
        setListening(false);
      }
    }

    try {
      const userId = getActiveUserId();
      await fetch(apiUrl(`/users/${userId}/accessibility`), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ voice_assist: next }),
      });
    } catch {
      // Keep UI responsive even if save fails.
    }
  }

  async function sendMessage() {
    if (!input.trim()) return;

    const userMsg = { sender: "user", text: input };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch(apiUrl("/ayurveda/chat"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_id: getActiveUserId(),
          message: userMsg.text,
        }),
      });

      const data = await res.json();
      const botMsg = {
        sender: "bot",
        text: data.response || "🌱 I'm here to help.",
      };

      setMessages((prev) => [...prev, botMsg]);
      speakResponse(botMsg.text);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          sender: "bot",
          text: "⚠️ Could not connect to Ayurvedic AI. Please try again.",
        },
      ]);
    }

    setLoading(false);
  }

  return (
    <div className="flex min-h-full flex-col bg-gradient-to-br from-emerald-50 via-green-50 to-teal-50 px-2 py-2">
      <Back />

      {/* Header */}
      <div className="flex items-center justify-center gap-2 mb-4 pt-2">
        <div className="relative">
          <div className="absolute inset-0 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full blur-lg opacity-40"></div>
          <div className="relative bg-gradient-to-br from-green-500 to-emerald-600 p-2.5 rounded-full shadow-lg">
            <Leaf size={20} color="white" strokeWidth={2.5} />
          </div>
        </div>
        <h1 className="text-xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
          Ayurvedic Assistant
        </h1>
      </div>
      <div className="mb-3 flex items-center justify-center gap-2">
        <p className="text-center text-xs text-gray-600">
          Voice assist: {voiceAssist ? `On (${preferredLanguage.toUpperCase()})` : "Off"}
        </p>
        <button
          onClick={toggleVoiceAssist}
          className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
            voiceAssist
              ? "bg-emerald-600 text-white"
              : "bg-gray-200 text-gray-700"
          }`}
        >
          {voiceAssist ? "Turn Off" : "Turn On"}
        </button>
      </div>

      {/* Chat Window */}
      <div className="flex-1 overflow-y-auto space-y-3 p-4 rounded-2xl bg-white/60 backdrop-blur-sm shadow-xl border border-white/50">

        {messages.map((m, i) => (
          <div
            key={i}
            className={`flex ${
              m.sender === "user" ? "justify-end" : "justify-start"
            }`}
          >
            <div
              className={`px-4 py-3 rounded-2xl max-w-[85%] leading-relaxed break-words shadow-md
              ${
                m.sender === "user"
                  ? "bg-gradient-to-br from-green-500 to-emerald-600 text-white rounded-br-md whitespace-pre-wrap"
                  : "bg-white text-gray-800 rounded-bl-md border border-gray-100 whitespace-normal"
              }`}
            >
              {m.sender === "bot" ? (
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  components={{
                    h1: ({ children }) => <h1 className="mb-1.5 text-base font-bold leading-snug">{children}</h1>,
                    h2: ({ children }) => <h2 className="mb-1.5 text-sm font-semibold leading-snug">{children}</h2>,
                    h3: ({ children }) => <h3 className="mb-1 text-sm font-semibold leading-snug">{children}</h3>,
                    p: ({ children }) => <p className="mb-1.5 text-sm leading-relaxed">{children}</p>,
                    ul: ({ children }) => <ul className="mb-1.5 list-disc pl-5 text-sm leading-relaxed">{children}</ul>,
                    ol: ({ children }) => <ol className="mb-1.5 list-decimal pl-5 text-sm leading-relaxed">{children}</ol>,
                    li: ({ children }) => <li className="mb-0.5">{children}</li>,
                    hr: () => <hr className="my-1.5 border-gray-200" />,
                    blockquote: ({ children }) => (
                      <blockquote className="my-1.5 border-l-4 border-green-200 pl-3 text-sm text-gray-700">
                        {children}
                      </blockquote>
                    ),
                  }}
                >
                  {normalizeBotMarkdown(m.text)}
                </ReactMarkdown>
              ) : (
                m.text
              )}
            </div>
          </div>
        ))}

        {/* Typing Indicator */}
        {loading && (
          <div className="flex items-center gap-2 ml-2">
            <div className="flex gap-1">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-bounce"></div>
              <div className="w-2 h-2 bg-green-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
              <div className="w-2 h-2 bg-green-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
            </div>
            <span className="text-gray-500 text-sm">AyurCare AI is thinking...</span>
          </div>
        )}

        <div ref={chatEndRef}></div>
      </div>

      {/* Input Bar */}
      <div className="mt-3 flex gap-2 items-end">
        <div className="flex-1 relative">
          <input
            className="w-full p-3.5 pr-12 border-2 border-gray-200 rounded-2xl shadow-sm focus:outline-none focus:ring-2 focus:ring-green-400 focus:border-transparent bg-white transition-all"
            placeholder="Ask about herbs, doshas, wellness..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
          />
          <Sparkles size={18} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400" />
        </div>
        <button
          onClick={startListening}
          disabled={listening}
          className="bg-white border border-gray-200 text-gray-700 p-3.5 rounded-2xl active:scale-95 transition-all disabled:opacity-50"
          title="Voice input"
        >
          <Mic size={20} className={listening ? "text-red-500" : ""} />
        </button>
        <button
          onClick={sendMessage}
          disabled={!input.trim()}
          className="bg-gradient-to-br from-green-500 to-emerald-600 text-white p-3.5 rounded-2xl active:scale-95 hover:scale-105 shadow-lg hover:shadow-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 group"
        >
          <Send size={20} className="group-hover:translate-x-0.5 transition-transform" />
        </button>
      </div>
    </div>
  );
}