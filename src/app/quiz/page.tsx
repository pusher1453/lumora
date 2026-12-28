"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ClipboardCheck,
  Sparkles,
  Loader2,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Trophy,
  Moon,
  Sun,
  Layers,
} from "lucide-react";

type Question = {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
};

const LEVELS = ["Başlangıç", "Orta", "İleri"];
const COUNTS = [5, 10];
const LETTERS = ["A", "B", "C", "D"];

export default function QuizPage() {
  const [dark, setDark] = useState(true);
  const [topic, setTopic] = useState("");
  const [level, setLevel] = useState("Orta");
  const [count, setCount] = useState(5);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [finished, setFinished] = useState(false);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim() || loading) return;

    setLoading(true);
    setError(null);
    setQuestions([]);
    setAnswers({});
    setFinished(false);

    try {
      const res = await fetch("/api/quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: topic.trim(), level, count }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Test oluşturulamadı.");
        return;
      }

      setQuestions(data.questions);
    } catch {
      setError("Sunucuya bağlanılamadı. Lütfen tekrar dene.");
    } finally {
      setLoading(false);
    }
  };

  const handleSelect = (qIndex: number, optIndex: number) => {
    if (finished || answers[qIndex] !== undefined) return;
    setAnswers((prev) => ({ ...prev, [qIndex]: optIndex }));
  };

  const correctCount = questions.reduce(
    (acc, q, idx) => acc + (answers[idx] === q.correctIndex ? 1 : 0),
    0
  );
  const answeredCount = Object.keys(answers).length;
  const scorePercent =
    questions.length > 0 ? Math.round((correctCount / questions.length) * 100) : 0;

  const resetQuiz = () => {
    setQuestions([]);
    setAnswers({});
    setFinished(false);
    setError(null);
  };

  return (
    <div
      className={`min-h-screen flex flex-col transition-colors duration-200 ${
        dark ? "bg-[#11151B] text-[#E6EDF3]" : "bg-[#F5F7FB] text-[#10172A]"
      }`}
    >
      {/* Üst Çubuk */}
      <header
        className={`border-b px-4 sm:px-6 py-3.5 flex items-center justify-between ${
          dark ? "bg-[#1A2028] border-[#2A323D]" : "bg-white border-[#2A323D]"
        }`}
      >
        <div className="flex items-center gap-3">
          <Link href="/dashboard" className={`inline-flex items-center gap-1.5 text-sm font-medium transition-colors ${dark ? "text-[#C9D1D9] hover:text-white" : "text-slate-600 hover:text-[#10172A]"}`}>
            <ArrowLeft className="w-4 h-4"/>
            Panel
          </Link>
          <span className={`h-5 w-px ${dark ? "bg-slate-700" : "bg-slate-200"}`} />
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-xl bg-[#1A2028] border border-[#3B82F6]/30 flex items-center justify-center">
              <ClipboardCheck className="w-4 h-4 text-[#60A5FA]"/>
            </span>
            <h1 className="text-base sm:text-lg font-extrabold tracking-tight">
              Akıllı Test Sistemi
            </h1>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setDark((prev) => !prev)}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
            dark
              ? "bg-[#222933] border-[#2A323D] text-[#93C5FD] hover:bg-[#2A323D]"
              : "bg-slate-50 border-[#2A323D] text-slate-700 hover:bg-slate-100"
          }`}
        >
          {dark ? (
            <>
              <Sun className="w-3.5 h-3.5"/>
              <span className="hidden sm:inline">Açık</span>
            </>
          ) : (
            <>
              <Moon className="w-3.5 h-3.5"/>
              <span className="hidden sm:inline">Koyu</span>
            </>
          )}
        </button>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-8 space-y-6">
        {/* Test Oluşturma Formu */}
        {questions.length === 0 && (
          <form
            onSubmit={handleGenerate}
            className={`rounded-2xl p-6 sm:p-8 border shadow-sm space-y-6 ${
              dark
                ? "bg-[#1A2028] border-[#2A323D]"
                : "bg-white border-[#2A323D]"
            }`}
          >
            <div>
              <h2 className="text-2xl font-extrabold">Kişisel Testini Oluştur</h2>
              <p
                className={`mt-1.5 text-sm ${
                  dark ? "text-[#8B949E]" : "text-slate-600"
                }`}
              >
                Konuyu yaz, seviyeni ve soru sayısını seç; yapay zekâ senin için anında test hazırlasın.
              </p>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#60A5FA]">
                Konu veya Ders
              </label>
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="Örn: Fotosentez, İkinci Dereceden Denklemler, Osmanlı Tarihi..."
                className={`w-full px-4 py-3 rounded-xl border text-sm outline-none transition-colors ${
                  dark
                    ? "bg-[#11151B] border-[#2A323D] text-white placeholder:text-[#6E7681] focus:border-indigo-500"
                    : "bg-white border-slate-300 text-[#10172A] placeholder:text-[#8B949E] focus:border-indigo-500"
                }`}
              />
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-6">
              <div className="space-y-2">
                <span
                  className={`inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider ${
                    dark ? "text-[#8B949E]" : "text-[#6E7681]"
                  }`}
                >
                  <Layers className="w-3.5 h-3.5 text-[#60A5FA]"/>
                  Seviye
                </span>
                <div
                  className={`flex p-1 rounded-xl border w-fit ${
                    dark
                      ? "bg-[#11151B] border-[#2A323D]"
                      : "bg-slate-100 border-[#2A323D]/70"
                  }`}
                >
                  {LEVELS.map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setLevel(item)}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                        level === item
                          ? "bg-gradient-to-r from-[#3B82F6] to-[#2563EB] text-white shadow-sm"
                          : dark
                            ? "text-[#C9D1D9] hover:text-white"
                            : "text-slate-600 hover:text-[#10172A]"
                      }`}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <span
                  className={`block text-xs font-bold uppercase tracking-wider ${
                    dark ? "text-[#8B949E]" : "text-[#6E7681]"
                  }`}
                >
                  Soru Sayısı
                </span>
                <div
                  className={`flex p-1 rounded-xl border w-fit ${
                    dark
                      ? "bg-[#11151B] border-[#2A323D]"
                      : "bg-slate-100 border-[#2A323D]/70"
                  }`}
                >
                  {COUNTS.map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setCount(num)}
                      className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                        count === num
                          ? "bg-gradient-to-r from-[#3B82F6] to-[#2563EB] text-white shadow-sm"
                          : dark
                            ? "text-[#C9D1D9] hover:text-white"
                            : "text-slate-600 hover:text-[#10172A]"
                      }`}
                    >
                      {num} Soru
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
              className="w-full sm:w-auto px-6 py-3 rounded-xl bg-gradient-to-r from-[#3B82F6] to-[#2563EB] text-white text-sm font-bold hover:from-[#60A5FA] hover:to-[#3B82F6] disabled:opacity-50 transition-colors inline-flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin"/>
                  Sorular Hazırlanıyor...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4"/>
                  Testi Başlat
                </>
              )}
            </button>
          </form>
        )}

        {/* Test Soruları */}
        {questions.length > 0 && (
          <div className="space-y-6">
            <div
              className={`rounded-2xl p-5 border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                dark
                  ? "bg-[#1A2028] border-[#2A323D]"
                  : "bg-white border-[#2A323D]"
              }`}
            >
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#60A5FA]">
                  {level} • {questions.length} Soru
                </p>
                <h2 className="text-xl font-extrabold">{topic}</h2>
              </div>

              <div className="flex items-center gap-3">
                <span
                  className={`text-sm font-semibold ${
                    dark ? "text-[#C9D1D9]" : "text-slate-600"
                  }`}
                >
                  Cevaplanan: {answeredCount} / {questions.length}
                </span>
                <button
                  type="button"
                  onClick={resetQuiz}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                    dark
                      ? "border-[#2A323D] text-[#C9D1D9] hover:bg-[#222933]"
                      : "border-[#2A323D] text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  <RotateCcw className="w-3.5 h-3.5"/>
                  Yeni Test
                </button>
              </div>
            </div>

            {questions.map((q, qIndex) => {
              const selected = answers[qIndex];
              const isAnswered = selected !== undefined;

              return (
                <div
                  key={qIndex}
                  className={`rounded-2xl p-6 border space-y-4 ${
                    dark
                      ? "bg-[#1A2028] border-[#2A323D]"
                      : "bg-white border-[#2A323D] shadow-sm"
                  }`}
                >
                  <div className="flex gap-3">
                    <span className="w-7 h-7 rounded-lg bg-[#3B82F6]/15 text-[#60A5FA] text-xs font-extrabold flex items-center justify-center shrink-0">
                      {qIndex + 1}
                    </span>
                    <h3 className="text-base font-bold leading-relaxed">
                      {q.question}
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pl-0 sm:pl-10">
                    {q.options.map((opt, optIndex) => {
                      const isCorrect = optIndex === q.correctIndex;
                      const isSelected = selected === optIndex;

                      let btnStyle = dark
                        ? "bg-[#11151B] border-[#2A323D] text-[#C9D1D9] hover:border-[#3B82F6]/60"
                        : "bg-slate-50 border-[#2A323D] text-[#10172A] hover:border-indigo-500";

                      if (isAnswered) {
                        if (isCorrect) {
                          btnStyle =
                            "bg-emerald-500/15 border-emerald-500 text-emerald-400 font-semibold";
                        } else if (isSelected && !isCorrect) {
                          btnStyle =
                            "bg-red-500/15 border-red-500 text-red-400 font-semibold";
                        } else {
                          btnStyle = dark
                            ? "bg-[#11151B] border-[#2A323D] text-[#6E7681] opacity-70"
                            : "bg-slate-50 border-[#2A323D] text-[#8B949E] opacity-70";
                        }
                      }

                      return (
                        <button
                          key={optIndex}
                          type="button"
                          onClick={() => handleSelect(qIndex, optIndex)}
                          disabled={isAnswered}
                          className={`p-3.5 rounded-xl border text-left text-sm transition-all flex items-center gap-2.5 ${btnStyle}`}
                        >
                          <span className="font-extrabold">{LETTERS[optIndex]})</span>
                          <span className="flex-1">{opt}</span>
                          {isAnswered && isCorrect && (
                            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0"/>
                          )}
                          {isAnswered && isSelected && !isCorrect && (
                            <XCircle className="w-4 h-4 text-red-500 shrink-0"/>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {isAnswered && (
                    <div
                      className={`sm:ml-10 rounded-xl p-3.5 text-sm border ${
                        selected === q.correctIndex
                          ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
                          : "bg-amber-500/10 border-amber-500/30 text-amber-300"
                      }`}
                    >
                      <span className="font-bold">Açıklama: </span>
                      <span className={dark ? "text-[#C9D1D9]" : "text-slate-800"}>
                        {q.explanation}
                      </span>
                    </div>
                  )}
                </div>
              );
            })}

            {/* Sonuç Kartı */}
            {answeredCount === questions.length && (
              <div
                className={`rounded-2xl p-8 border-2 border-indigo-500 text-center space-y-4 ${
                  dark ? "bg-[#1A2028]" : "bg-white"
                }`}
              >
                <div className="w-14 h-14 rounded-2xl bg-[#3B82F6]/15 text-[#60A5FA] mx-auto flex items-center justify-center">
                  <Trophy className="w-7 h-7"/>
                </div>
                <h2 className="text-2xl font-extrabold">
                  Test Tamamlandı! %{scorePercent} Başarı
                </h2>
                <p
                  className={`text-sm ${
                    dark ? "text-[#C9D1D9]" : "text-slate-600"
                  }`}
                >
                  {questions.length} sorudan{" "}
                  <strong className="text-emerald-400">{correctCount} doğru</strong>,{" "}
                  <strong className="text-red-400">
                    {questions.length - correctCount} yanlış
                  </strong>{" "}
                  yaptın.
                </p>
                <button
                  type="button"
                  onClick={resetQuiz}
                  className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#3B82F6] to-[#2563EB] text-white text-sm font-bold hover:from-[#60A5FA] hover:to-[#3B82F6] transition-colors inline-flex items-center gap-2"
                >
                  <RotateCcw className="w-4 h-4"/>
                  Yeni Test Çöz
                </button>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}








