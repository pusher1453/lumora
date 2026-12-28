"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Archive,
  Upload,
  Sparkles,
  Loader2,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Moon,
  Sun,
  ImagePlus,
  Clock,
  Lightbulb,
} from "lucide-react";

type SimilarQuestion = {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
};

type PhotoQuestion = {
  id: string;
  topic: string;
  imageData: string;
  reviewCount: number;
  lastReviewed: string;
  createdAt: string;
  detectedTopic?: string;
  solution?: string;
  similarQuestions?: SimilarQuestion[];
};

const STORAGE_KEY = "lumora_photo_archive";
const LETTERS = ["A", "B", "C", "D"];

function compressImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxWidth = 900;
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
        resolve(canvas.toDataURL("image/jpeg", 0.72));
      };
      img.onerror = reject;
      img.src = reader.result as string;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function ArchivePage() {
  const [dark, setDark] = useState(true);
  const [items, setItems] = useState<PhotoQuestion[]>([]);
  const [topic, setTopic] = useState("");
  const [preview, setPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loadingSimilarId, setLoadingSimilarId] = useState<string | null>(null);
  const [loadingSolveId, setLoadingSolveId] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        setItems(JSON.parse(saved));
      }
    } catch {
      setItems([]);
    }
  }, []);

  const processImageFile = async (file: File) => {
    setError(null);
    setUploading(true);
    try {
      const compressed = await compressImage(file);
      setPreview(compressed);
    } catch {
      setError("Fotoğraf yüklenemedi. Lütfen tekrar dene.");
    } finally {
      setUploading(false);
    }
  };

  useEffect(() => {
    const handlePaste = async (e: ClipboardEvent) => {
      const clipboardItems = e.clipboardData?.items;
      if (!clipboardItems) return;

      for (const item of Array.from(clipboardItems)) {
        if (item.type.startsWith("image/")) {
          const file = item.getAsFile();
          if (file) {
            e.preventDefault();
            await processImageFile(file);
            break;
          }
        }
      }
    };

    window.addEventListener("paste", handlePaste);
    return () => window.removeEventListener("paste", handlePaste);
  }, []);

  const persist = (updated: PhotoQuestion[]) => {
    setItems(updated);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch {
      setError("Tarayıcı depolama alanı doldu. Daha küçük boyutlu bir fotoğraf dene.");
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    await processImageFile(file);
  };

  const handleAddToArchive = (e: React.FormEvent) => {
    e.preventDefault();
    if (!preview) {
      setError("Önce yanlış yaptığın sorunun fotoğrafını seç veya Ctrl+V ile yapıştır.");
      return;
    }

    const now = new Date().toLocaleDateString("tr-TR");
    const newItem: PhotoQuestion = {
      id: `${Date.now()}`,
      topic: topic.trim() || "Deneme Yanlışı",
      imageData: preview,
      reviewCount: 0,
      lastReviewed: "Henüz tekrar edilmedi",
      createdAt: now,
    };

    persist([newItem, ...items]);
    setTopic("");
    setPreview(null);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleReview = (id: string) => {
    const now = new Date().toLocaleDateString("tr-TR");
    const updated = items.map((item) =>
      item.id === id
        ? {
            ...item,
            reviewCount: item.reviewCount + 1,
            lastReviewed: now,
          }
        : item
    );
    persist(updated);
  };

  const handleSolve = async (item: PhotoQuestion) => {
    setLoadingSolveId(item.id);
    setError(null);

    try {
      const res = await fetch("/api/solve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageData: item.imageData,
          topic: item.detectedTopic || item.topic,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Soru çözülemedi.");
        return;
      }

      const updated = items.map((x) =>
        x.id === item.id ? { ...x, solution: data.solution } : x
      );
      persist(updated);
    } catch {
      setError("Sunucuya bağlanılamadı. Lütfen tekrar dene.");
    } finally {
      setLoadingSolveId(null);
    }
  };

  const handleGenerateSimilar = async (item: PhotoQuestion) => {
    setLoadingSimilarId(item.id);
    setError(null);

    try {
      const res = await fetch("/api/similar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageData: item.imageData,
          topic: item.topic,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Benzer sorular üretilemedi.");
        return;
      }

      const updated = items.map((x) =>
        x.id === item.id
          ? {
              ...x,
              detectedTopic: data.detectedTopic,
              similarQuestions: data.questions,
            }
          : x
      );
      persist(updated);
    } catch {
      setError("Sunucuya bağlanılamadı. Lütfen tekrar dene.");
    } finally {
      setLoadingSimilarId(null);
    }
  };

  const handleSelectAnswer = (key: string, optIndex: number) => {
    if (answers[key] !== undefined) return;
    setAnswers((prev) => ({ ...prev, [key]: optIndex }));
  };

  return (
    <div
      className={`min-h-screen flex flex-col transition-colors duration-200 ${
        dark ? "bg-[#11151B] text-[#E6EDF3]" : "bg-[#F5F7FB] text-[#10172A]"
      }`}
    >
      <header
        className={`border-b px-4 sm:px-6 py-3.5 flex items-center justify-between ${
          dark ? "bg-[#1A2028] border-[#2A323D]" : "bg-white border-[#2A323D]"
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
            <span className="w-8 h-8 rounded-xl bg-[#1A2028] border border-[#3B82F6]/30 flex items-center justify-center">
              <Archive className="w-4 h-4 text-[#60A5FA]" />
            </span>
            <h1 className="text-base sm:text-lg font-extrabold tracking-tight">
              Yanlış Soru Arşivi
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

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-8 space-y-8">
        <form
          onSubmit={handleAddToArchive}
          className={`rounded-2xl p-6 border shadow-sm space-y-5 ${
            dark ? "bg-[#1A2028] border-[#2A323D]" : "bg-white border-[#2A323D]"
          }`}
        >
          <div>
            <h2 className="text-xl font-extrabold">
              Deneme Yanlışını Fotoğrafla Arşivle
            </h2>
            <p
              className={`mt-1 text-sm ${
                dark ? "text-[#8B949E]" : "text-slate-600"
              }`}
            >
              Eklediğin soruları inceleyebilir, tekrarlayabilir veya silebilirsin. Fotoğraf seçebilir ya da ekran
              görüntüsü alıp doğrudan{" "}
              <strong className="text-[#60A5FA]">Ctrl + V</strong> ile
              yapıştırabilirsin.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#60A5FA]">
                Ders / Konu (İsteğe Bağlı)
              </label>
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="Örn: TYT Matematik - Problemler"
                className={`w-full px-4 py-3 rounded-xl border text-sm outline-none transition-colors ${
                  dark
                    ? "bg-[#11151B] border-[#2A323D] text-white placeholder:text-[#6E7681] focus:border-indigo-500"
                    : "bg-white border-slate-300 text-[#10172A] placeholder:text-[#8B949E] focus:border-indigo-500"
                }`}
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#60A5FA]">
                Soru Fotoğrafı
              </label>
              <label
                className={`flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-dashed text-sm font-semibold cursor-pointer transition-colors ${
                  dark
                    ? "bg-[#11151B] border-[#2A323D] text-[#C9D1D9] hover:border-indigo-500"
                    : "bg-slate-50 border-slate-300 text-slate-700 hover:border-indigo-500"
                }`}
              >
                <ImagePlus className="w-4 h-4 text-[#60A5FA]" />
                {uploading ? "Hazırlanıyor..." : "Fotoğraf Seç veya Ctrl+V Yapıştır"}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          {preview && (
            <div className="rounded-xl overflow-hidden border border-[#3B82F6]/30 bg-black/20 p-2">
              <img
                src={preview}
                alt="Yüklenecek soru önizlemesi"
                className="max-h-72 mx-auto rounded-lg object-contain"
              />
            </div>
          )}

          {error && (
            <div className="rounded-xl bg-red-500/10 border border-red-500/30 px-4 py-3 text-sm text-red-400">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={!preview || uploading}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#3B82F6] to-[#2563EB] text-white text-sm font-bold hover:from-[#60A5FA] hover:to-[#3B82F6] disabled:opacity-50 transition-colors inline-flex items-center gap-2"
          >
            <Upload className="w-4 h-4" />
            Kalıcı Arşive Ekle
          </button>
        </form>

        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold">
              Kalıcı Soru Arşivin ({items.length})
            </h2>
            <span className="text-xs font-semibold px-3 py-1 rounded-full bg-[#3B82F6]/15 text-[#60A5FA]">
              Yönetilebilir Arşiv
            </span>
          </div>

          {items.length === 0 ? (
            <div
              className={`rounded-2xl p-8 border text-center text-sm ${
                dark
                  ? "bg-[#1A2028] border-[#2A323D] text-[#8B949E]"
                  : "bg-white border-[#2A323D] text-slate-600"
              }`}
            >
              Henüz fotoğraf yüklemedin. Yukarıdan fotoğraf seçebilir veya ekran
              görüntüsü alıp Ctrl + V ile yapıştırabilirsin.
            </div>
          ) : (
            items.map((item) => {
              const isGenerating = loadingSimilarId === item.id;
              const isSolving = loadingSolveId === item.id;
              return (
                <div
                  key={item.id}
                  className={`rounded-2xl p-6 border space-y-5 ${
                    dark
                      ? "bg-[#1A2028] border-[#2A323D]"
                      : "bg-white border-[#2A323D] shadow-sm"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-3 py-1 rounded-full bg-[#3B82F6]/15 text-[#60A5FA] text-xs font-bold">
                        {item.detectedTopic || item.topic}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 text-xs font-medium ${
                          dark ? "text-[#8B949E]" : "text-[#6E7681]"
                        }`}
                      >
                        <Clock className="w-3.5 h-3.5" />
                        Eklendi: {item.createdAt}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-1 rounded-lg bg-amber-500/15 text-amber-400 text-xs font-bold">
                        {item.reviewCount} kez tekrar edildi
                      </span>
                    </div>
                  </div>

                  <div className="rounded-xl overflow-hidden border border-[#2A323D] bg-black/20 p-2">
                    <img
                      src={item.imageData}
                      alt={item.topic}
                      className="max-h-96 mx-auto rounded-lg object-contain"
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span
                      className={`text-xs ${
                        dark ? "text-[#8B949E]" : "text-[#6E7681]"
                      }`}
                    >
                      Son tekrar: {item.lastReviewed}
                    </span>

                    <div className="flex flex-wrap gap-2.5">
                      <button
                        type="button"
                        onClick={() => handleReview(item.id)}
                        className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold border transition-colors ${
                          dark
                            ? "border-[#2A323D] text-[#E6EDF3] hover:bg-[#222933]"
                            : "border-slate-300 text-[#10172A] hover:bg-slate-100"
                        }`}
                      >
                        <RefreshCw className="w-3.5 h-3.5 text-[#60A5FA]" />
                        Tekrar Ettim (+1)
                      </button>

                      <button
                        type="button"
                        onClick={() => handleSolve(item)}
                        disabled={isSolving}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500/15 border border-amber-500/40 text-amber-300 text-xs font-bold hover:bg-amber-500/25 disabled:opacity-50 transition-colors"
                      >
                        {isSolving ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            Çözülüyor...
                          </>
                        ) : (
                          <>
                            <Lightbulb className="w-3.5 h-3.5" />
                            {item.solution ? "Çözümü Yenile" : "Adım Adım Çöz"}
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleGenerateSimilar(item)}
                        disabled={isGenerating}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#3B82F6] to-[#2563EB] text-white text-xs font-bold hover:from-[#60A5FA] hover:to-[#3B82F6] disabled:opacity-50 transition-colors"
                      >
                        {isGenerating ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            Üretiliyor...
                          </>
                        ) : (
                          <>
                            <Sparkles className="w-3.5 h-3.5" />
                            Benzer Örnekler Getir
                          </>
                        )}
                      </button>
                    <button type="button" onClick={() => handleDelete(item.id)} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-red-500/15 hover:bg-red-500/25 border border-red-500/40 text-xs font-bold text-red-300 transition-colors"><Trash2 className="w-3.5 h-3.5" />Sil</button>
                    </div>
                  </div>

                  {item.solution && (
                    <div
                      className={`rounded-xl p-5 border space-y-2 ${
                        dark
                          ? "bg-[#11151B] border-amber-500/30"
                          : "bg-amber-50 border-amber-200"
                      }`}
                    >
                      <h3 className="text-sm font-extrabold text-amber-400 flex items-center gap-2">
                        <Lightbulb className="w-4 h-4" />
                        Adım Adım Çözüm
                      </h3>
                      <div
                        className={`text-sm leading-relaxed whitespace-pre-line ${
                          dark ? "text-[#C9D1D9]" : "text-slate-800"
                        }`}
                      >
                        {item.solution}
                      </div>
                    </div>
                  )}

                  {item.similarQuestions && item.similarQuestions.length > 0 && (
                    <div
                      className={`pt-4 border-t space-y-4 ${
                        dark ? "border-[#2A323D]" : "border-[#2A323D]"
                      }`}
                    >
                      <h3 className="text-sm font-extrabold text-[#60A5FA] flex items-center gap-2">
                        <Sparkles className="w-4 h-4" />
                        Bu Soruya Benzer Örnek Sorular
                      </h3>

                      {item.similarQuestions.map((sq, sqIdx) => {
                        const ansKey = `${item.id}-${sqIdx}`;
                        const selected = answers[ansKey];
                        const isAnswered = selected !== undefined;

                        return (
                          <div
                            key={ansKey}
                            className={`rounded-xl p-4 border space-y-3 ${
                              dark
                                ? "bg-[#11151B] border-[#2A323D]"
                                : "bg-slate-50 border-[#2A323D]"
                            }`}
                          >
                            <p className="text-sm font-bold leading-relaxed">
                              {sqIdx + 1}. {sq.question}
                            </p>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                              {sq.options.map((opt, optIdx) => {
                                const isCorrect = optIdx === sq.correctIndex;
                                const isSelected = selected === optIdx;

                                let btnStyle = dark
                                  ? "bg-[#1A2028] border-[#2A323D] text-[#C9D1D9] hover:border-[#3B82F6]/60"
                                  : "bg-white border-slate-300 text-[#10172A] hover:border-indigo-500";

                                if (isAnswered) {
                                  if (isCorrect) {
                                    btnStyle =
                                      "bg-emerald-500/15 border-emerald-500 text-emerald-400 font-semibold";
                                  } else if (isSelected && !isCorrect) {
                                    btnStyle =
                                      "bg-red-500/15 border-red-500 text-red-400 font-semibold";
                                  } else {
                                    btnStyle = "opacity-60 border-[#2A323D]";
                                  }
                                }

                                return (
                                  <button
                                    key={optIdx}
                                    type="button"
                                    onClick={() => handleSelectAnswer(ansKey, optIdx)}
                                    disabled={isAnswered}
                                    className={`p-3 rounded-lg border text-left text-xs transition-all flex items-center gap-2 ${btnStyle}`}
                                  >
                                    <span className="font-extrabold">
                                      {LETTERS[optIdx]})
                                    </span>
                                    <span className="flex-1">{opt}</span>
                                    {isAnswered && isCorrect && (
                                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                                    )}
                                    {isAnswered && isSelected && !isCorrect && (
                                      <XCircle className="w-4 h-4 text-red-500 shrink-0" />
                                    )}
                                  </button>
                                );
                              })}
                            </div>

                            {isAnswered && (
                              <p
                                className={`text-xs rounded-lg p-2.5 border ${
                                  selected === sq.correctIndex
                                    ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
                                    : "bg-amber-500/10 border-amber-500/30 text-amber-300"
                                }`}
                              >
                                <strong>Çözüm:</strong> {sq.explanation}
                              </p>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </main>
    </div>
  );
}










