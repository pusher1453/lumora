"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Lightbulb,
  Send,
  Loader2,
  RotateCcw,
  Sparkles,
} from "lucide-react";

type Msg = { role: "user" | "assistant"; content: string };

const GRADES = [
  "5. Sınıf",
  "6. Sınıf",
  "7. Sınıf",
  "8. Sınıf",
  "9. Sınıf",
  "10. Sınıf",
  "11. Sınıf",
  "12. Sınıf",
];
const SUBJECTS = [
  "Matematik",
  "Fizik",
  "Kimya",
  "Biyoloji",
  "Türk Dili ve Edebiyatı",
  "Tarih",
  "Coğrafya",
  "İngilizce",
  "Fen Bilimleri",
];

export default function SocraticPage() {
  const [grade, setGrade] = useState("9. Sınıf");
  const [subject, setSubject] = useState("Matematik");
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([
    {
      role: "assistant",
      content:
        "Merhaba! Ben Sokratik Öğretmenin. Sana cevabı doğrudan vermek yerine adım adım ipuçlarıyla çözümü senin bulmanı sağlayacağım. Hangi soru veya konu üzerine düşünelim?",
    },
  ]);

  const sendMessage = async (textToSend?: string) => {
    const content = (textToSend ?? input).trim();
    if (!content || loading) return;

    const nextMessages: Msg[] = [...messages, { role: "user", content }];
    setMessages(nextMessages);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/socratic", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: nextMessages,
          grade,
          subject,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessages((prev) => [
          ...prev,
          { role: "assistant", content: data.error || "Bir hata oluştu." },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          { role: "assistant", content: data.reply },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "Sunucuya bağlanılamadı." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage();
  };

  const handleReset = () => {
    setMessages([
      {
        role: "assistant",
        content:
          "Yeni bir başlangıç yapalım! Hangi soruyu veya konuyu birlikte keşfedelim?",
      },
    ]);
  };

  return (
    <div className="min-h-screen bg-[#11151B] text-[#E6EDF3] flex flex-col">
      <header className="bg-[#1A2028] border-b border-[#2A323D] px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#C9D1D9] hover:text-white"
          >
            <ArrowLeft className="w-4 h-4" />
            Panel
          </Link>
          <span className="h-5 w-px bg-[#2A323D]" />
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center">
              <Lightbulb className="w-4 h-4 text-amber-400" />
            </span>
            <h1 className="text-base sm:text-lg font-extrabold">
              Sokratik Mod
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={grade}
            onChange={(e) => setGrade(e.target.value)}
            className="px-3 py-1.5 rounded-xl bg-[#11151B] border border-[#2A323D] text-xs font-semibold text-white outline-none"
          >
            {GRADES.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
          <select
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="px-3 py-1.5 rounded-xl bg-[#11151B] border border-[#2A323D] text-xs font-semibold text-white outline-none"
          >
            {SUBJECTS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={handleReset}
            className="p-2 rounded-xl bg-[#222933] border border-[#2A323D] text-[#9BA6B2] hover:text-white"
            title="Sohbeti Sıfırla"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 py-6 flex flex-col gap-4">
        <div className="flex-1 space-y-3 overflow-y-auto">
          {messages.map((m, i) => (
            <div
              key={i}
              className={`flex ${
                m.role === "user" ? "justify-end" : "justify-start"
              }`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line ${
                  m.role === "user"
                    ? "bg-[#3B82F6] text-white"
                    : "bg-[#1A2028] border border-[#2A323D] text-[#E6EDF3]"
                }`}
              >
                {m.role === "assistant" && (
                  <span className="flex items-center gap-1 text-[11px] font-bold text-amber-400 mb-1">
                    <Sparkles className="w-3 h-3" /> Sokratik Rehber
                  </span>
                )}
                {m.content}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start">
              <div className="rounded-2xl px-4 py-3 bg-[#1A2028] border border-[#2A323D] text-sm text-[#9BA6B2] flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-amber-400" />
                İpucu hazırlanıyor...
              </div>
            </div>
          )}
        </div>

        <div className="space-y-2 pt-2">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => sendMessage("Biraz daha basit bir ipucu verir misin?")}
              className="px-3 py-1.5 rounded-full bg-[#222933] border border-[#2A323D] text-xs font-semibold text-[#C9D1D9] hover:border-amber-500/50"
            >
              Bir ipucu daha ver
            </button>
            <button
              type="button"
              onClick={() => sendMessage("Pes ettim, çözümü adım adım açıklar mısın?")}
              className="px-3 py-1.5 rounded-full bg-[#222933] border border-[#2A323D] text-xs font-semibold text-[#C9D1D9] hover:border-amber-500/50"
            >
              Pes ettim, cevabı göster
            </button>
          </div>

          <form onSubmit={handleSubmit} className="flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Sorunu veya düşündüğün ilk adımı yaz..."
              className="flex-1 px-4 py-3 rounded-xl bg-[#1A2028] border border-[#2A323D] text-sm text-white placeholder:text-[#6E7681] outline-none focus:border-amber-500"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="px-5 py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-[#11151B] font-bold text-sm disabled:opacity-50 inline-flex items-center gap-1.5 transition-colors"
            >
              <Send className="w-4 h-4" />
              Gönder
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}



