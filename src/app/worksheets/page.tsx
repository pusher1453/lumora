"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  FileDown,
  Sparkles,
  Loader2,
  Printer,
  BookOpen,
  CheckCircle2,
  Eye,
  EyeOff,
  ArrowDown,
} from "lucide-react";

type DiagramBranch = {
  label: string;
  formula?: string;
  desc: string;
};

type Worksheet = {
  title: string;
  subtitle: string;
  learningOutcomes: string[];
  diagram?: {
    centerTitle: string;
    centerSub?: string;
    caption?: string;
    branches: DiagramBranch[];
  };
  summary: { heading: string; content: string }[];
  solvedExamples: { question: string; solution: string }[];
  practiceQuestions: {
    question: string;
    options: string[];
    answer: string;
    explanation: string;
  }[];
};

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
const TERMS = ["1. Dönem", "2. Dönem"];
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
const SHEET_TYPES = [
  "Konu Föyü + Çözümlü Örnekler",
  "Yazılı Hazırlık Föyü",
  "Sadece Soru Testi",
];
const DIFFICULTIES = ["Kolay", "Orta", "Zor"];

const BRANCH_COLORS = [
  "border-blue-300 bg-blue-50/70 text-blue-800",
  "border-emerald-300 bg-emerald-50/70 text-emerald-800",
  "border-violet-300 bg-violet-50/70 text-violet-800",
  "border-amber-300 bg-amber-50/70 text-amber-800",
];

const BRANCH_BADGES = [
  "bg-blue-600 text-white",
  "bg-emerald-600 text-white",
  "bg-violet-600 text-white",
  "bg-amber-600 text-white",
];

export default function WorksheetsPage() {
  const [grade, setGrade] = useState("9. Sınıf");
  const [term, setTerm] = useState("1. Dönem");
  const [subject, setSubject] = useState("Kimya");
  const [topic, setTopic] = useState("");
  const [sheetType, setSheetType] = useState(SHEET_TYPES[0]);
  const [difficulty, setDifficulty] = useState("Orta");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [worksheet, setWorksheet] = useState<Worksheet | null>(null);
  const [showAnswers, setShowAnswers] = useState(true);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim() || loading) return;

    setLoading(true);
    setError(null);
    setWorksheet(null);

    try {
      const res = await fetch("/api/worksheets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          grade,
          term,
          subject,
          topic: topic.trim(),
          sheetType,
          difficulty,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Föy oluşturulamadı.");
        return;
      }
      setWorksheet(data.worksheet);
    } catch {
      setError("Sunucuya bağlanılamadı. Lütfen tekrar dene.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#11151B] text-[#E6EDF3] flex flex-col print:bg-white print:text-black">
      <header className="bg-[#1A2028] border-b border-[#2A323D] px-4 sm:px-6 py-3.5 flex items-center justify-between print:hidden">
        <div className="flex items-center gap-3">
          <Link className="inline-flex items-center gap-1.5 text-sm font-medium text-[#C9D1D9] hover:text-white transition-colors" href="/dashboard">
            <ArrowLeft className="w-4 h-4"/>
            Panel
          </Link>
          <span className="h-5 w-px bg-[#2A323D]" />
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center">
              <FileDown className="w-4 h-4 text-rose-400"/>
            </span>
            <h1 className="text-base sm:text-lg font-extrabold tracking-tight">
              PDF Föy Merkezi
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
              Şemalı, Özgün PDF Çalışma Föyü Üret
            </h2>
            <p className="mt-1 text-sm text-[#8B949E]">
              Sınıf, ders ve konuyu seç; Maarif Modeli uyumlu konu özeti,
              taşmayan düzenli kavram şeması, çözümlü örnekler ve test
              sorularından oluşan PDF föyü hazırla.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#8B949E]">
                Sınıf
              </label>
              <select
                value={grade}
                onChange={(e) => setGrade(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#2A323D] bg-[#11151B] text-sm text-white outline-none focus:border-[#3B82F6]"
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
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#2A323D] bg-[#11151B] text-sm text-white outline-none focus:border-[#3B82F6]"
              >
                {SUBJECTS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#8B949E]">
                Dönem
              </label>
              <div className="flex p-1 rounded-xl border border-[#2A323D] bg-[#11151B]">
                {TERMS.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTerm(t)}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                      term === t
                        ? "bg-[#3B82F6] text-white"
                        : "text-[#8B949E] hover:text-white"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-[#60A5FA]">
              Ünite / Konu Adı
            </label>
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="Örn: Mol Kavramı, Üçgende Açılar, Kuvvet ve Hareket..."
              className="w-full px-4 py-3 rounded-xl border border-[#2A323D] bg-[#11151B] text-sm text-white placeholder:text-[#6E7681] outline-none focus:border-[#3B82F6]"
            />
          </div>

          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#8B949E]">
                Föy Türü
              </label>
              <select
                value={sheetType}
                onChange={(e) => setSheetType(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#2A323D] bg-[#11151B] text-sm text-white outline-none focus:border-[#3B82F6]"
              >
                {SHEET_TYPES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#8B949E]">
                Zorluk
              </label>
              <div className="flex p-1 rounded-xl border border-[#2A323D] bg-[#11151B]">
                {DIFFICULTIES.map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDifficulty(d)}
                    className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                      difficulty === d
                        ? "bg-[#3B82F6] text-white"
                        : "text-[#8B949E] hover:text-white"
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {error && (
            <div className="rounded-xl bg-red-500/10 border border-red-500/30 px-4 py-3 text-sm text-red-400">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || !topic.trim()}
            className="px-6 py-3 rounded-xl bg-[#3B82F6] hover:bg-[#2563EB] text-white text-sm font-bold disabled:opacity-50 inline-flex items-center gap-2 transition-colors"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin"/>
                Föy ve Şema Hazırlanıyor...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4"/>
                PDF Föyü Oluştur
              </>
            )}
          </button>
        </form>

        {worksheet && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-end gap-2 print:hidden">
              <button
                type="button"
                onClick={() => setShowAnswers((prev) => !prev)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#2A323D] bg-[#1A2028] text-xs font-bold text-[#C9D1D9] hover:bg-[#222933]"
              >
                {showAnswers ? (
                  <>
                    <EyeOff className="w-3.5 h-3.5"/>
                    Cevap Anahtarını Gizle
                  </>
                ) : (
                  <>
                    <Eye className="w-3.5 h-3.5"/>
                    Cevap Anahtarını Göster
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#10B981] hover:bg-[#059669] text-white text-xs font-bold transition-colors"
              >
                <Printer className="w-3.5 h-3.5"/>
                PDF Olarak İndir / Yazdır
              </button>
            </div>

            <article className="bg-[#1A2028] text-[#E6EDF3] border border-[#2A323D] rounded-2xl p-8 sm:p-10 shadow-sm space-y-6 print:shadow-none print:rounded-none print:p-6">
              <div className="border-b-2 border-[#2563EB] pb-4 flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-extrabold uppercase tracking-widest text-[#2563EB]">
                    LUMORA • Özgün Çalışma Föyü
                  </p>
                  <h2 className="text-2xl font-extrabold mt-1">
                    {worksheet.title}
                  </h2>
                  <p className="text-sm text-slate-600 mt-0.5">
                    {worksheet.subtitle} • Zorluk: {difficulty}
                  </p>
                </div>
                <span className="px-3 py-1 rounded-lg bg-blue-50 text-[#2563EB] text-xs font-bold shrink-0">
                  {grade} • {subject}
                </span>
              </div>

              {worksheet.learningOutcomes?.length > 0 && (
                <div className="bg-blue-50/70 border border-blue-100 rounded-xl p-4 space-y-1.5">
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#2563EB] flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5"/>
                    Kazanımlar / Öğrenme Çıktıları (Maarif Modeli)
                  </h3>
                  <ul className="text-sm text-slate-800 space-y-1 list-disc pl-5">
                    {worksheet.learningOutcomes.map((o, i) => (
                      <li key={i}>{o}</li>
                    ))}
                  </ul>
                </div>
              )}

              {worksheet.diagram && worksheet.diagram.branches?.length > 0 && (
                <figure className="bg-[#F8FAFC] border border-[#2A323D] rounded-2xl p-5 space-y-4 break-inside-avoid">
                  <div className="max-w-md mx-auto text-center rounded-xl bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] text-white px-5 py-3 shadow-sm">
                    <p className="text-base font-extrabold">
                      {worksheet.diagram.centerTitle}
                    </p>
                    {worksheet.diagram.centerSub && (
                      <p className="text-xs text-blue-100 mt-0.5">
                        {worksheet.diagram.centerSub}
                      </p>
                    )}
                  </div>

                  <div className="flex justify-center">
                    <ArrowDown className="w-5 h-5 text-slate-400"/>
                  </div>

                  <div
                    className={`grid grid-cols-1 gap-3 ${
                      worksheet.diagram.branches.length === 3
                        ? "sm:grid-cols-3"
                        : "sm:grid-cols-2"
                    }`}
                  >
                    {worksheet.diagram.branches.map((b, i) => {
                      const style = BRANCH_COLORS[i % BRANCH_COLORS.length];
                      const badge = BRANCH_BADGES[i % BRANCH_BADGES.length];
                      return (
                        <div
                          key={i}
                          className={`rounded-xl border p-4 space-y-1.5 ${style}`}
                        >
                          <div className="flex items-center gap-2">
                            <span
                              className={`w-6 h-6 rounded-lg text-xs font-extrabold flex items-center justify-center shrink-0 ${badge}`}
                            >
                              {i + 1}
                            </span>
                            <h4 className="text-sm font-extrabold">{b.label}</h4>
                          </div>
                          {b.formula && (
                            <p className="text-xs font-bold bg-white/80 border border-black/10 rounded-lg px-2.5 py-1.5 font-mono text-white">
                              {b.formula}
                            </p>
                          )}
                          <p className="text-xs text-slate-700 leading-relaxed">
                            {b.desc}
                          </p>
                        </div>
                      );
                    })}
                  </div>

                  {worksheet.diagram.caption && (
                    <figcaption className="text-xs text-center text-slate-600 font-medium pt-1">
                      {worksheet.diagram.caption}
                    </figcaption>
                  )}
                </figure>
              )}

              {worksheet.summary?.length > 0 && (
                <section className="space-y-3">
                  <h3 className="text-base font-extrabold text-white border-b border-[#2A323D] pb-1">
                    1. Konu Özeti
                  </h3>
                  <div className="space-y-3">
                    {worksheet.summary.map((s, i) => (
                      <div key={i}>
                        <h4 className="text-sm font-bold text-[#2563EB]">
                          {s.heading}
                        </h4>
                        <p className="text-sm text-slate-700 leading-relaxed">
                          {s.content}
                        </p>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {worksheet.solvedExamples?.length > 0 && (
                <section className="space-y-3">
                  <h3 className="text-base font-extrabold text-white border-b border-[#2A323D] pb-1">
                    2. Çözümlü Örnekler
                  </h3>
                  <div className="space-y-3">
                    {worksheet.solvedExamples.map((ex, i) => (
                      <div
                        key={i}
                        className="border border-[#2A323D] rounded-xl p-4 space-y-2 break-inside-avoid"
                      >
                        <p className="text-sm font-bold text-white">
                          Örnek {i + 1}: {ex.question}
                        </p>
                        <p className="text-sm text-slate-700 bg-slate-50 rounded-lg p-3 whitespace-pre-line">
                          <span className="font-bold text-[#059669]">
                            Çözüm:{" "}
                          </span>
                          {ex.solution}
                        </p>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {worksheet.practiceQuestions?.length > 0 && (
                <section className="space-y-3">
                  <h3 className="text-base font-extrabold text-white border-b border-[#2A323D] pb-1">
                    3. Sıra Sende (Özgün Sorular)
                  </h3>
                  <div className="space-y-4">
                    {worksheet.practiceQuestions.map((q, i) => (
                      <div
                        key={i}
                        className="border border-[#2A323D] rounded-xl p-4 space-y-2 break-inside-avoid"
                      >
                        <p className="text-sm font-bold text-white">
                          {i + 1}. {q.question}
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-sm text-slate-700 pl-2">
                          {q.options.map((opt, j) => (
                            <p key={j}>{opt}</p>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {showAnswers && worksheet.practiceQuestions?.length > 0 && (
                <section className="border-t-2 border-[#2A323D] pt-4 space-y-2 break-inside-avoid">
                  <h3 className="text-sm font-extrabold text-[#059669] flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4"/>
                    Cevap Anahtarı
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-700">
                    {worksheet.practiceQuestions.map((q, i) => (
                      <p key={i}>
                        <span className="font-bold text-white">
                          {i + 1}. {q.answer}
                        </span>{" "}
                        — {q.explanation}
                      </p>
                    ))}
                  </div>
                </section>
              )}
            </article>
          </div>
        )}
      </main>
    </div>
  );
}





