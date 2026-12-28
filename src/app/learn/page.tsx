"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BrainCircuit,
  Send,
  Sparkles,
  Loader2,
  User,
  Moon,
  Sun,
  Layers,
  MessageSquareText,
} from "lucide-react";

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

const LEVELS = ["Başlangıç", "Orta", "İleri"];
const STYLES = ["Basit ve sade", "Örneklerle", "Adım adım", "Detaylı"];

function formatInline(text: string, dark: boolean) {
  const cleaned = text.replace(/\$/g, "");
  const parts = cleaned.split(/(\*\*.*?\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong
          key={i}
          className={dark ? "font-bold text-white" : "font-bold text-[#10172A]"}
        >
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={i}>{part}</span>;
  });
}

function FormattedMessage({
  content,
  dark,
}: {
  content: string;
  dark: boolean;
}) {
  const lines = content.split("\n");

  return (
    <div className="space-y-1.5">
      {lines.map((rawLine, index) => {
        const line = rawLine.trim();

        if (!line) {
          return <div key={index} className="h-1.5" />;
        }

        if (line.startsWith("### ")) {
          return (
            <h3
              key={index}
              className={`text-base font-extrabold pt-2 pb-0.5 ${
                dark ? "text-[#60A5FA]" : "text-[#10172A]"
              }`}
            >
              {formatInline(line.slice(4), dark)}
            </h3>
          );
        }

        if (line.startsWith("## ")) {
          return (
            <h2
              key={index}
              className={`text-lg font-extrabold pt-2 pb-0.5 ${
                dark ? "text-[#60A5FA]" : "text-[#10172A]"
              }`}
            >
              {formatInline(line.slice(3), dark)}
            </h2>
          );
        }

        if (line.startsWith("* ") || line.startsWith("- ")) {
          return (
            <div key={index} className="flex gap-2 pl-2">
              <span className="text-[#60A5FA] font-bold">•</span>
              <span className="flex-1">{formatInline(line.slice(2), dark)}</span>
            </div>
          );
        }

        const numMatch = line.match(/^(\d+)\.\s+(.*)/);
        if (numMatch) {
          return (
            <div key={index} className="flex gap-2 pl-2">
              <span
                className={`font-bold min-w-[1.2rem] ${
                  dark ? "text-[#60A5FA]" : "text-[#10172A]"
                }`}
              >
                {numMatch[1]}.
              </span>
              <span className="flex-1">{formatInline(numMatch[2], dark)}</span>
            </div>
          );
        }

        return <p key={index}>{formatInline(line, dark)}</p>;
      })}
    </div>
  );
}

export default function LearnPage() {
  const [level, setLevel] = useState("Orta");
  const [style, setStyle] = useState("Basit ve sade");
  const [dark, setDark] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content:
        "Merhaba! Ben LUMORA AI Öğretmen. Yukarıdan seviyeni ve anlatım stilini seçip bana istediğin dersi, konuyu veya soruyu yazabilirsin.",
    },
  ]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userText = input.trim();
    setInput("");
    setError(null);
    setMessages((prev) => [...prev, { role: "user", content: userText }]);
    setLoading(true);

    try {
      const res = await fetch("/api/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userText, level, style }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Bir hata oluştu.");
        return;
      }

      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.reply },
      ]);
    } catch {
      setError("Sunucuya bağlanılamadı. Lütfen tekrar dene.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className={`min-h-screen flex flex-col transition-colors duration-200 ${
        dark ? "bg-[#11151B] text-[#E6EDF3]" : "bg-[#F5F7FB] text-[#10172A]"
      }`}
    >
      {/* Üst Başlık */}
      <header
        className={`border-b px-4 sm:px-6 py-3.5 flex items-center justify-between transition-colors ${
          dark
            ? "bg-[#1A2028] border-[#2A323D]"
            : "bg-white border-[#2A323D]"
        }`}
      >
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard"
            className={`inline-flex items-center gap-1.5 text-sm font-medium transition-colors ${
              dark
                ? "text-[#C9D1D9] hover:text-white"
                : "text-slate-600 hover:text-[#10172A]"
            }`}
          >
            <ArrowLeft className="w-4 h-4" />
            Panel
          </Link>
          <span
            className={`h-5 w-px ${dark ? "bg-slate-700" : "bg-slate-200"}`}
          />
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-xl bg-[#1A2028] border border-[#3B82F6]/30 flex items-center justify-center shadow-sm">
              <BrainCircuit className="w-4 h-4 text-[#60A5FA]" />
            </span>
            <h1
              className={`text-base sm:text-lg font-extrabold tracking-tight ${
                dark ? "text-white" : "text-[#10172A]"
              }`}
            >
              AI Öğretmen
            </h1>
          </div>
        </div>

        {/* Tema Değiştirici */}
        <button
          type="button"
          onClick={() => setDark((prev) => !prev)}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
            dark
              ? "bg-[#222933] border-[#2A323D] text-[#93C5FD] hover:bg-[#2A323D]"
              : "bg-slate-50 border-[#2A323D] text-slate-700 hover:bg-slate-100"
          }`}
          title="Temayı değiştir"
        >
          {dark ? (
            <>
              <Sun className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Açık</span>
            </>
          ) : (
            <>
              <Moon className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Koyu</span>
            </>
          )}
        </button>
      </header>

      {/* Modern Seviye & Anlatım Kontrol Çubuğu */}
      <div
        className={`border-b px-4 sm:px-6 py-3 transition-colors ${
          dark
            ? "bg-[#1A2028]/85 border-[#2A323D]"
            : "bg-white/80 backdrop-blur border-[#2A323D]"
        }`}
      >
        <div className="max-w-4xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          {/* Seviye Segmenti */}
          <div className="flex items-center gap-2.5 flex-wrap">
            <span
              className={`inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider ${
                dark ? "text-[#8B949E]" : "text-[#6E7681]"
              }`}
            >
              <Layers className="w-3.5 h-3.5 text-[#60A5FA]" />
              Seviye
            </span>
            <div
              className={`inline-flex p-1 rounded-xl border ${
                dark
                  ? "bg-[#11151B] border-[#2A323D]"
                  : "bg-slate-100 border-[#2A323D]/70"
              }`}
            >
              {LEVELS.map((item) => {
                const active = level === item;
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setLevel(item)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                      active
                        ? dark
                          ? "bg-gradient-to-r from-[#3B82F6] to-[#2563EB] text-white shadow-sm"
                          : "bg-[#1A2028] text-white shadow-sm"
                        : dark
                          ? "text-[#C9D1D9] hover:text-white"
                          : "text-slate-600 hover:text-[#10172A]"
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Anlatım Segmenti */}
          <div className="flex items-center gap-2.5 flex-wrap">
            <span
              className={`inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider ${
                dark ? "text-[#8B949E]" : "text-[#6E7681]"
              }`}
            >
              <MessageSquareText className="w-3.5 h-3.5 text-[#60A5FA]" />
              Anlatım
            </span>
            <div
              className={`inline-flex p-1 rounded-xl border flex-wrap ${
                dark
                  ? "bg-[#11151B] border-[#2A323D]"
                  : "bg-slate-100 border-[#2A323D]/70"
              }`}
            >
              {STYLES.map((item) => {
                const active = style === item;
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setStyle(item)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                      active
                        ? "bg-gradient-to-r from-[#3B82F6] to-[#2563EB] text-white shadow-sm"
                        : dark
                          ? "text-[#C9D1D9] hover:text-white"
                          : "text-slate-600 hover:text-[#10172A]"
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Sohbet Alanı */}
      <main className="flex-1 overflow-y-auto px-4 sm:px-6 py-6">
        <div className="max-w-4xl mx-auto space-y-4">
          {messages.map((msg, index) => (
            <div
              key={index}
              className={`flex gap-3 ${
                msg.role === "user" ? "justify-end" : "justify-start"
              }`}
            >
              {msg.role === "assistant" && (
                <span className="w-8 h-8 rounded-xl bg-[#1A2028] border border-[#3B82F6]/30 flex items-center justify-center shrink-0 mt-0.5">
                  <Sparkles className="w-4 h-4 text-[#60A5FA]" />
                </span>
              )}

              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3.5 text-sm leading-relaxed ${
                  msg.role === "user"
                    ? dark
                      ? "bg-gradient-to-r from-[#3B82F6] to-[#2563EB] text-white font-medium whitespace-pre-wrap"
                      : "bg-[#1A2028] text-white whitespace-pre-wrap shadow-sm"
                    : dark
                      ? "bg-[#1A2028] border border-[#2A323D] text-[#C9D1D9] shadow-sm"
                      : "bg-white border border-[#2A323D] text-[#10172A] shadow-sm"
                }`}
              >
                {msg.role === "assistant" ? (
                  <FormattedMessage content={msg.content} dark={dark} />
                ) : (
                  msg.content
                )}
              </div>

              {msg.role === "user" && (
                <span
                  className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                    dark ? "bg-[#222933] text-[#60A5FA]" : "bg-indigo-500/20 text-[#10172A]"
                  }`}
                >
                  <User className="w-4 h-4" />
                </span>
              )}
            </div>
          ))}

          {loading && (
            <div className="flex gap-3 justify-start">
              <span className="w-8 h-8 rounded-xl bg-[#1A2028] border border-[#3B82F6]/30 flex items-center justify-center shrink-0">
                <Sparkles className="w-4 h-4 text-[#60A5FA]" />
              </span>
              <div
                className={`rounded-2xl px-4 py-3 text-sm flex items-center gap-2 shadow-sm border ${
                  dark
                    ? "bg-[#1A2028] border-[#2A323D] text-[#C9D1D9]"
                    : "bg-white border-[#2A323D] text-slate-600"
                }`}
              >
                <Loader2 className="w-4 h-4 animate-spin text-[#60A5FA]" />
                Düşünüyor...
              </div>
            </div>
          )}

          {error && (
            <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}
        </div>
      </main>

      {/* Mesaj Gönderme Alanı */}
      <footer
        className={`border-t px-4 sm:px-6 py-4 transition-colors ${
          dark
            ? "bg-[#1A2028] border-[#2A323D]"
            : "bg-white border-[#2A323D]"
        }`}
      >
        <form onSubmit={handleSend} className="max-w-4xl mx-auto flex gap-2.5">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Örn: Newton'un hareket yasalarını günlük hayattan örneklerle anlat..."
            className={`flex-1 px-4 py-3 rounded-xl border text-sm outline-none transition-colors ${
              dark
                ? "bg-[#11151B] border-[#2A323D] text-white placeholder:text-[#6E7681] focus:border-indigo-500"
                : "bg-white border-slate-300 text-[#10172A] placeholder:text-[#8B949E] focus:border-indigo-500 focus:ring-2 focus:ring-[#35D6C5]/25"
            }`}
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className={`px-5 py-3 rounded-xl text-sm font-semibold disabled:opacity-50 transition-colors inline-flex items-center gap-2 ${
              dark
                ? "bg-gradient-to-r from-[#3B82F6] to-[#2563EB] text-white hover:from-[#60A5FA] hover:to-[#3B82F6]"
                : "bg-[#1A2028] text-white hover:bg-[#1E293B]"
            }`}
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">Gönder</span>
          </button>
        </form>
      </footer>
    </div>
  );
}







