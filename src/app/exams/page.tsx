"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Target,
  Sparkles,
  Loader2,
  CheckCircle2,
  Circle,
  RotateCcw,
  CalendarDays,
  Clock,
  Moon,
  Sun,
  ImagePlus,
  X,
  BookOpenCheck,
} from "lucide-react";

type DayPlan = {
  day: number;
  focus: string;
  tasks: string[];
};

type StudyPlan = {
  title: string;
  summary: string;
  sourceNote?: string;
  kazanimlar?: string[];
  days: DayPlan[];
};

const EXAMS = ["Okul Sınavı", "TYT", "AYT", "LGS"];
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
const EXAM_NUMBERS = ["1. Yazılı", "2. Yazılı"];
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
const DAY_OPTIONS = [5, 7, 10, 14];
const HOUR_OPTIONS = [1, 2, 3, 4];
const STORAGE_KEY = "lumora_exam_plan";
const DONE_KEY = "lumora_exam_done";

function detectCurrentTerm(): string {
  const month = new Date().getMonth() + 1; // 1-12
  return month >= 2 && month <= 7 ? "2. Dönem" : "1. Dönem";
}

function compressImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxWidth = 1000;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(reader.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.78));
      };
      img.onerror = reject;
      img.src = reader.result as string;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function ExamsPage() {
  const [dark, setDark] = useState(true);
  const [examType, setExamType] = useState("Okul Sınavı");
  const [grade, setGrade] = useState("9. Sınıf");
  const [term, setTerm] = useState("1. Dönem");
  const [examNumber, setExamNumber] = useState("2. Yazılı");
  const [subject, setSubject] = useState("Fizik");
  const [daysLeft, setDaysLeft] = useState(7);
  const [dailyHours, setDailyHours] = useState(2);
  const [weakTopics, setWeakTopics] = useState("");
  const [syllabusImage, setSyllabusImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [plan, setPlan] = useState<StudyPlan | null>(null);
  const [doneTasks, setDoneTasks] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setTerm(detectCurrentTerm());
    try {
      const savedPlan = localStorage.getItem(STORAGE_KEY);
      const savedDone = localStorage.getItem(DONE_KEY);
      if (savedPlan) setPlan(JSON.parse(savedPlan));
      if (savedDone) setDoneTasks(JSON.parse(savedDone));
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    const handlePaste = async (e: ClipboardEvent) => {
      if (plan) return;
      const items = e.clipboardData?.items;
      if (!items) return;
      for (const item of Array.from(items)) {
        if (item.type.startsWith("image/")) {
          const file = item.getAsFile();
          if (file) {
            e.preventDefault();
            try {
              const compressed = await compressImage(file);
              setSyllabusImage(compressed);
            } catch {
              setError("Görsel yapıştırılamadı.");
            }
            break;
          }
        }
      }
    };
    window.addEventListener("paste", handlePaste);
    return () => window.removeEventListener("paste", handlePaste);
  }, [plan]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImage(file);
      setSyllabusImage(compressed);
      setError(null);
    } catch {
      setError("Görsel yüklenemedi.");
    }
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;

    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/exams", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          examType,
          grade,
          term,
          examNumber,
          subject,
          daysLeft,
          dailyHours,
          weakTopics: weakTopics.trim(),
          syllabusImage,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Plan oluşturulamadı.");
        return;
      }

      setPlan(data.plan);
      setDoneTasks({});
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data.plan));
      localStorage.setItem(DONE_KEY, JSON.stringify({}));
    } catch {
      setError("Sunucuya bağlanılamadı. Lütfen tekrar dene.");
    } finally {
      setLoading(false);
    }
  };

  const toggleTask = (key: string) => {
    setDoneTasks((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      try {
        localStorage.setItem(DONE_KEY, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const resetPlan = () => {
    setPlan(null);
    setDoneTasks({});
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(DONE_KEY);
  };

  const totalTasks = plan
    ? plan.days.reduce((acc, d) => acc + d.tasks.length, 0)
    : 0;
  const completedCount = Object.values(doneTasks).filter(Boolean).length;
  const progress =
    totalTasks > 0 ? Math.round((completedCount / totalTasks) * 100) : 0;

  return (
    <div
      className={`min-h-screen flex flex-col transition-colors duration-200 ${
        dark ? "bg-[#11151B] text-[#E6EDF3]" : "bg-[#F5F7FB] text-zinc-900"
      }`}
    >
      <header
        className={`border-b px-4 sm:px-6 py-3.5 flex items-center justify-between ${
          dark ? "bg-[#1A2028] border-[#2A323D]" : "bg-white border-zinc-200"
        }`}
      >
        <div className="flex items-center gap-3">
          <Link href="/dashboard" className={`inline-flex items-center gap-1.5 text-sm font-medium transition-colors ${dark ? "text-[#C9D1D9] hover:text-white" : "text-zinc-600 hover:text-zinc-900"}`}>
            <ArrowLeft className="w-4 h-4"/>
            Panel
          </Link>
          <span className={`h-5 w-px ${dark ? "bg-zinc-700" : "bg-zinc-200"}`} />
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-xl bg-[#3B82F6]/15 border border-[#3B82F6]/30 flex items-center justify-center">
              <Target className="w-4 h-4 text-[#60A5FA]"/>
            </span>
            <h1 className="text-base sm:text-lg font-extrabold tracking-tight">
              Sınav Hazırlık Merkezi
            </h1>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setDark((prev) => !prev)}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
            dark
              ? "bg-[#222933] border-[#2A323D] text-[#93C5FD] hover:bg-[#2A323D]"
              : "bg-zinc-50 border-zinc-200 text-zinc-700 hover:bg-zinc-100"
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
        {!plan ? (
          <form
            onSubmit={handleGenerate}
            className={`rounded-2xl p-6 sm:p-8 border shadow-sm space-y-6 ${
              dark
                ? "bg-[#1A2028] border-[#2A323D]"
                : "bg-white border-zinc-200"
            }`}
          >
            <div>
              <h2 className="text-2xl font-extrabold">
                Kazanım Odaklı Çalışma Planı
              </h2>
              <p
                className={`mt-1.5 text-sm ${
                  dark ? "text-[#8B949E]" : "text-zinc-600"
                }`}
              >
                Sınıfını, dönemini ve dersini seç. İstersen MEB/öğretmen konu
                dağılım tablosunu yükle; yüklemezsen güncel MEB kazanımlarına
                göre plan hazırlansın.
              </p>
            </div>

            {/* Sınav Türü */}
            <div className="space-y-2">
              <span className="block text-xs font-bold uppercase tracking-wider text-[#60A5FA]">
                Sınav Türü
              </span>
              <div
                className={`inline-flex flex-wrap p-1 rounded-xl border ${
                  dark
                    ? "bg-[#11151B] border-[#2A323D]"
                    : "bg-zinc-100 border-zinc-200"
                }`}
              >
                {EXAMS.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setExamType(item)}
                    className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                      examType === item
                        ? "bg-gradient-to-r from-[#3B82F6] to-[#2563EB] text-white shadow-sm"
                        : dark
                          ? "text-[#C9D1D9] hover:text-white"
                          : "text-zinc-600 hover:text-zinc-900"
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            {/* Sınıf, Ders, Dönem, Yazılı */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-[#8B949E]">
                  Sınıf
                </label>
                <select
                  value={grade}
                  onChange={(e) => setGrade(e.target.value)}
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none ${
                    dark
                      ? "bg-[#11151B] border-[#2A323D] text-white focus:border-[#3B82F6]"
                      : "bg-white border-zinc-300 text-zinc-900"
                  }`}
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
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none ${
                    dark
                      ? "bg-[#11151B] border-[#2A323D] text-white focus:border-[#3B82F6]"
                      : "bg-white border-zinc-300 text-zinc-900"
                  }`}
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
                  Dönem (Otomatik)
                </label>
                <div
                  className={`flex p-1 rounded-xl border ${
                    dark
                      ? "bg-[#11151B] border-[#2A323D]"
                      : "bg-zinc-100 border-zinc-200"
                  }`}
                >
                  {TERMS.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setTerm(t)}
                      className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                        term === t
                          ? "bg-gradient-to-r from-[#3B82F6] to-[#2563EB] text-white"
                          : dark
                            ? "text-[#8B949E] hover:text-white"
                            : "text-zinc-600"
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-[#8B949E]">
                  Yazılı
                </label>
                <div
                  className={`flex p-1 rounded-xl border ${
                    dark
                      ? "bg-[#11151B] border-[#2A323D]"
                      : "bg-zinc-100 border-zinc-200"
                  }`}
                >
                  {EXAM_NUMBERS.map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setExamNumber(n)}
                      className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                        examNumber === n
                          ? "bg-gradient-to-r from-[#3B82F6] to-[#2563EB] text-white"
                          : dark
                            ? "text-[#8B949E] hover:text-white"
                            : "text-zinc-600"
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Süreler */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-6">
              <div className="space-y-2">
                <span
                  className={`inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider ${
                    dark ? "text-[#8B949E]" : "text-[#6E7681]"
                  }`}
                >
                  <CalendarDays className="w-3.5 h-3.5 text-[#60A5FA]"/>
                  Plan Süresi
                </span>
                <div
                  className={`flex p-1 rounded-xl border w-fit ${
                    dark
                      ? "bg-[#11151B] border-[#2A323D]"
                      : "bg-zinc-100 border-zinc-200"
                  }`}
                >
                  {DAY_OPTIONS.map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setDaysLeft(d)}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                        daysLeft === d
                          ? "bg-gradient-to-r from-[#3B82F6] to-[#2563EB] text-white shadow-sm"
                          : dark
                            ? "text-[#C9D1D9] hover:text-white"
                            : "text-zinc-600 hover:text-zinc-900"
                      }`}
                    >
                      {d} Gün
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <span
                  className={`inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider ${
                    dark ? "text-[#8B949E]" : "text-[#6E7681]"
                  }`}
                >
                  <Clock className="w-3.5 h-3.5 text-[#60A5FA]"/>
                  Günlük Süre
                </span>
                <div
                  className={`flex p-1 rounded-xl border w-fit ${
                    dark
                      ? "bg-[#11151B] border-[#2A323D]"
                      : "bg-zinc-100 border-zinc-200"
                  }`}
                >
                  {HOUR_OPTIONS.map((h) => (
                    <button
                      key={h}
                      type="button"
                      onClick={() => setDailyHours(h)}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                        dailyHours === h
                          ? "bg-gradient-to-r from-[#3B82F6] to-[#2563EB] text-white shadow-sm"
                          : dark
                            ? "text-[#C9D1D9] hover:text-white"
                            : "text-zinc-600 hover:text-zinc-900"
                      }`}
                    >
                      {h} Saat
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Konu / Kazanım Tablosu Yükleme */}
            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#60A5FA]">
                MEB / Öğretmen Konu &amp; Kazanım Tablosu (İsteğe Bağlı)
              </label>
              <label
                className={`flex items-center justify-center gap-2 px-4 py-3.5 rounded-xl border border-dashed text-sm font-semibold cursor-pointer transition-colors ${
                  dark
                    ? "bg-[#11151B] border-[#2A323D] text-[#C9D1D9] hover:border-[#3B82F6]"
                    : "bg-zinc-50 border-zinc-300 text-zinc-700 hover:border-[#3B82F6]"
                }`}
              >
                <ImagePlus className="w-4 h-4 text-[#60A5FA]"/>
                Görsel Seç veya Ctrl+V ile Yapıştır (Boş bırakılırsa MEB müfredatı alınır)
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>

              {syllabusImage && (
                <div className="relative rounded-xl overflow-hidden border border-[#3B82F6]/30 bg-black/20 p-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSyllabusImage(null);
                      if (fileInputRef.current) fileInputRef.current.value = "";
                    }}
                    className="absolute top-3 right-3 p-1.5 rounded-lg bg-zinc-900/90 text-[#C9D1D9] hover:bg-red-500/80 transition-colors"
                  >
                    <X className="w-4 h-4"/>
                  </button>
                  <img
                    src={syllabusImage}
                    alt="Kazanım tablosu önizleme"
                    className="max-h-56 mx-auto rounded-lg object-contain"
                  />
                </div>
              )}
            </div>

            {/* Ek Not / Konular */}
            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#8B949E]">
                Ekstra Konu veya Eksik Notu (İsteğe Bağlı)
              </label>
              <input
                type="text"
                value={weakTopics}
                onChange={(e) => setWeakTopics(e.target.value)}
                placeholder="Örn: Vektörlerde zorlanıyorum, Newton yasalarına ağırlık ver..."
                className={`w-full px-4 py-3 rounded-xl border text-sm outline-none transition-colors ${
                  dark
                    ? "bg-[#11151B] border-[#2A323D] text-white placeholder:text-[#6E7681] focus:border-[#3B82F6]"
                    : "bg-white border-zinc-300 text-zinc-900 placeholder:text-[#8B949E] focus:border-indigo-500"
                }`}
              />
            </div>

            {error && (
              <div className="rounded-xl bg-red-500/10 border border-red-500/30 px-4 py-3 text-sm text-red-400">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full sm:w-auto px-6 py-3 rounded-xl bg-gradient-to-r from-[#3B82F6] to-[#2563EB] hover:from-[#60A5FA] hover:to-[#3B82F6] text-white text-sm font-bold disabled:opacity-50 transition-all inline-flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin"/>
                  Kazanımlar Analiz Ediliyor...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4"/>
                  Kazanım Odaklı Plan Oluştur
                </>
              )}
            </button>
          </form>
        ) : (
          <div className="space-y-6">
            <div
              className={`rounded-2xl p-6 border space-y-4 ${
                dark
                  ? "bg-[#1A2028] border-[#2A323D]"
                  : "bg-white border-zinc-200 shadow-sm"
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap gap-2 mb-2">
                    <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#3B82F6]/15 text-[#93C5FD] text-xs font-bold">
                      {grade} • {term} • {examNumber} • {subject}
                    </span>
                    {plan.sourceNote && (
                      <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#222933] text-[#C9D1D9] text-xs font-medium">
                        {plan.sourceNote}
                      </span>
                    )}
                  </div>
                  <h2 className="text-xl font-extrabold">{plan.title}</h2>
                  <p
                    className={`mt-1 text-sm ${
                      dark ? "text-[#8B949E]" : "text-zinc-600"
                    }`}
                  >
                    {plan.summary}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={resetPlan}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors shrink-0 ${
                    dark
                      ? "border-[#2A323D] text-[#C9D1D9] hover:bg-[#222933]"
                      : "border-zinc-200 text-zinc-700 hover:bg-zinc-100"
                  }`}
                >
                  <RotateCcw className="w-3.5 h-3.5"/>
                  Yeni Plan
                </button>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className={dark ? "text-[#8B949E]" : "text-zinc-600"}>
                    İlerleme: {completedCount} / {totalTasks} görev
                  </span>
                  <span className="text-[#60A5FA]">%{progress}</span>
                </div>
                <div
                  className={`h-2 rounded-full overflow-hidden ${
                    dark ? "bg-[#222933]" : "bg-zinc-200"
                  }`}
                >
                  <div
                    className="h-full bg-gradient-to-r from-[#3B82F6] to-[#2563EB] transition-all duration-300"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            </div>

            {plan.kazanimlar && plan.kazanimlar.length > 0 && (
              <div
                className={`rounded-2xl p-5 border space-y-3 ${
                  dark
                    ? "bg-[#1A2028] border-[#2A323D]"
                    : "bg-white border-zinc-200 shadow-sm"
                }`}
              >
                <h3 className="text-sm font-extrabold text-[#60A5FA] flex items-center gap-2">
                  <BookOpenCheck className="w-4 h-4"/>
                  Bu Sınavda Çıkacak Konular ve Kazanımlar
                </h3>
                <ul className="space-y-1.5">
                  {plan.kazanimlar.map((k, idx) => (
                    <li
                      key={idx}
                      className={`text-sm flex items-start gap-2 ${
                        dark ? "text-[#C9D1D9]" : "text-zinc-700"
                      }`}
                    >
                      <span className="text-[#60A5FA] font-bold">•</span>
                      <span>{k}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="grid grid-cols-1 gap-4">
              {plan.days.map((d) => (
                <div
                  key={d.day}
                  className={`rounded-2xl p-5 border space-y-3 ${
                    dark
                      ? "bg-[#1A2028] border-[#2A323D]"
                      : "bg-white border-zinc-200 shadow-sm"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="px-3 py-1 rounded-lg bg-[#3B82F6]/15 text-[#93C5FD] text-xs font-extrabold">
                      {d.day}. Gün
                    </span>
                    <h3 className="text-sm sm:text-base font-bold">{d.focus}</h3>
                  </div>

                  <div className="space-y-2">
                    {d.tasks.map((task, idx) => {
                      const key = `${d.day}-${idx}`;
                      const checked = !!doneTasks[key];
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => toggleTask(key)}
                          className={`w-full text-left p-3 rounded-xl border text-sm transition-all flex items-start gap-2.5 ${
                            checked
                              ? dark
                                ? "bg-indigo-500/10 border-[#3B82F6]/30 text-[#8B949E] line-through"
                                : "bg-indigo-50 border-indigo-200 text-[#6E7681] line-through"
                              : dark
                                ? "bg-[#11151B] border-[#2A323D] text-[#C9D1D9] hover:border-[#3B82F6]/40"
                                : "bg-zinc-50 border-zinc-200 text-zinc-800 hover:border-[#3B82F6]"
                          }`}
                        >
                          {checked ? (
                            <CheckCircle2 className="w-4 h-4 text-[#60A5FA] shrink-0 mt-0.5"/>
                          ) : (
                            <Circle className="w-4 h-4 text-[#6E7681] shrink-0 mt-0.5"/>
                          )}
                          <span>{task}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}







