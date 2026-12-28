"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  GraduationCap,
  FileCheck2,
  Table2,
  CalendarClock,
  Sparkles,
  Loader2,
  Printer,
  Copy,
  Check,
} from "lucide-react";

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
  "Sosyal Bilgiler",
];

const TOOLS = [
  { id: "exam", label: "Yazılı Sorusu & Cevap", icon: FileCheck2 },
  { id: "rubric", label: "Değerlendirme Rubriği", icon: Table2 },
  { id: "lesson", label: "40 Dk Ders Planı", icon: CalendarClock },
] as const;

export default function TeacherPage() {
  const [tool, setTool] = useState<"exam" | "rubric" | "lesson">("exam");
  const [grade, setGrade] = useState("9. Sınıf");
  const [subject, setSubject] = useState("Matematik");
  const [topic, setTopic] = useState("");
  const [details, setDetails] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [content, setContent] = useState("");
  const [copied, setCopied] = useState(false);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim() || loading) return;

    setLoading(true);
    setError(null);
    setContent("");

    try {
      const res = await fetch("/api/teacher", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tool,
          grade,
          subject,
          topic: topic.trim(),
          details: details.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "İçerik üretilemedi.");
        return;
      }
      setContent(data.content);
    } catch {
      setError("Sunucuya bağlanılamadı.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!content) return;
    await navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="min-h-screen bg-[#11151B] text-[#E6EDF3] flex flex-col print:bg-white print:text-black">
      <header className="bg-[#1A2028] border-b border-[#2A323D] px-4 sm:px-6 py-3.5 flex items-center justify-between print:hidden">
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
            <span className="w-8 h-8 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center">
              <GraduationCap className="w-4 h-4 text-emerald-400" />
            </span>
            <h1 className="text-base sm:text-lg font-extrabold">
              Öğretmen Paneli
            </h1>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-8 space-y-6 print:p-0 print:max-w-none">
        <form
          onSubmit={handleGenerate}
          className="bg-[#1A2028] border border-[#2A323D] rounded-2xl p-6 space-y-5 print:hidden"
        >
          <div>
            <h2 className="text-xl font-extrabold">
              Öğretmen İçerik &amp; Ölçme Stüdyosu
            </h2>
            <p className="mt-1 text-sm text-[#8B949E]">
              Maarif Modeli uyumlu yazılı sınavı, puanlı rubrik veya 40 dakikalık
              ders planını saniyeler içinde hazırla.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {TOOLS.map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTool(t.id)}
                  className={`flex items-center justify-center gap-2 px-4 py-3 rounded-xl border text-xs font-bold transition-all ${
                    tool === t.id
                      ? "bg-emerald-500/15 border-emerald-500/50 text-emerald-300"
                      : "bg-[#11151B] border-[#2A323D] text-[#9BA6B2] hover:text-white"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {t.label}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#8B949E]">
                Sınıf
              </label>
              <select
                value={grade}
                onChange={(e) => setGrade(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#2A323D] bg-[#11151B] text-sm text-white outline-none focus:border-emerald-500"
              >
                {GRADES.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#8B949E]">
                Ders
              </label>
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#2A323D] bg-[#11151B] text-sm text-white outline-none focus:border-emerald-500"
              >
                {SUBJECTS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-emerald-400">
              Ünite / Konu / Kazanım
            </label>
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="Örn: Üçgende Benzerlik, Gazel ve Kaside, Mol Kavramı..."
              className="w-full px-4 py-3 rounded-xl border border-[#2A323D] bg-[#11151B] text-sm text-white placeholder:text-[#6E7681] outline-none focus:border-emerald-500"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-[#8B949E]">
              Ek Not (İsteğe Bağlı)
            </label>
            <input
              type="text"
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="Örn: 5 açık uçlu soru olsun, toplam 100 puan üzerinden..."
              className="w-full px-4 py-2.5 rounded-xl border border-[#2A323D] bg-[#11151B] text-sm text-white placeholder:text-[#6E7681] outline-none focus:border-emerald-500"
            />
          </div>

          {error && (
            <div className="rounded-xl bg-red-500/10 border border-red-500/30 px-4 py-3 text-sm text-red-400">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || !topic.trim()}
            className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold disabled:opacity-50 inline-flex items-center gap-2 transition-colors"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Hazırlanıyor...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                İçeriği Oluştur
              </>
            )}
          </button>
        </form>

        {content && (
          <div className="space-y-3">
            <div className="flex items-center justify-end gap-2 print:hidden">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#2A323D] bg-[#1A2028] text-xs font-bold text-[#C9D1D9] hover:text-white"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    Kopyalandı
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    Metni Kopyala
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold"
              >
                <Printer className="w-3.5 h-3.5" />
                Yazdır / PDF
              </button>
            </div>

            <article className="bg-[#1A2028] text-[#E6EDF3] border border-[#2A323D] rounded-2xl p-8 whitespace-pre-wrap text-sm leading-relaxed shadow-sm print:shadow-none print:rounded-none print:p-6">
              {content}
            </article>
          </div>
        )}
      </main>
    </div>
  );
}



