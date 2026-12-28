"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  FileText,
  Sparkles,
  Loader2,
  Upload,
  Presentation,
  Volume2,
  Square,
  Layers,
  GitBranch,
  BookOpen,
  X,
} from "lucide-react";

type KeyPoint = { heading: string; detail: string };
type InfoStep = { step: string; label: string; desc: string };
type Flashcard = { front: string; back: string };
type Slide = { title: string; bullets: string[] };

type NotesResult = {
  title: string;
  summary: string;
  keyPoints: KeyPoint[];
  infographicSteps: InfoStep[];
  flashcards: Flashcard[];
  slides: Slide[];
};

export default function NotesPage() {
  const [topic, setTopic] = useState("");
  const [fileName, setFileName] = useState<string | null>(null);
  const [fileData, setFileData] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<NotesResult | null>(null);
  const [tab, setTab] = useState<"notes" | "infographic" | "cards" | "slides">("notes");
  const [flipped, setFlipped] = useState<Record<number, boolean>>({});
  const [speaking, setSpeaking] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 8 * 1024 * 1024) {
      setError("Dosya boyutu en fazla 8 MB olabilir.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setFileName(file.name);
      setFileData(reader.result as string);
      setMimeType(file.type || "application/pdf");
      setError(null);
    };
    reader.readAsDataURL(file);
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if ((!topic.trim() && !fileData) || loading) return;

    setLoading(true);
    setError(null);
    setResult(null);
    setFlipped({});

    try {
      const res = await fetch("/api/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic: topic.trim(),
          fileData,
          mimeType,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "İçerik oluşturulamadı.");
        return;
      }
      setResult(data.result);
      setTab("notes");
    } catch {
      setError("Sunucuya bağlanılamadı. Tekrar dene.");
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPptx = async () => {
    if (!result) return;
    const PptxGenJS = (await import("pptxgenjs")).default;
    const pptx = new PptxGenJS();
    pptx.layout = "LAYOUT_16x9";

    const cover = pptx.addSlide();
    cover.background = { color: "0D1117" };
    cover.addText("LUMORA", {
      x: 0.7,
      y: 0.8,
      fontSize: 16,
      bold: true,
      color: "3B82F6",
    });
    cover.addText(result.title, {
      x: 0.7,
      y: 1.8,
      w: 8.6,
      fontSize: 32,
      bold: true,
      color: "E6EDF3",
    });
    cover.addText(result.summary, {
      x: 0.7,
      y: 3.3,
      w: 8.6,
      fontSize: 15,
      color: "8B949E",
    });

    result.slides.forEach((s) => {
      const slide = pptx.addSlide();
      slide.background = { color: "161B22" };
      slide.addText(s.title, {
        x: 0.7,
        y: 0.6,
        w: 8.6,
        fontSize: 24,
        bold: true,
        color: "60A5FA",
      });
      slide.addText(
        s.bullets.map((b) => ({
          text: b,
          options: { bullet: true, breakLine: true },
        })),
        {
          x: 0.7,
          y: 1.5,
          w: 8.6,
          h: 3.5,
          fontSize: 16,
          color: "E6EDF3",
          valign: "top",
        }
      );
    });

    const safeName = result.title.replace(/[^a-zA-Z0-9ğüşıöçĞÜŞİÖÇ_-]/g, "_").slice(0, 40);
    await pptx.writeFile({ fileName: `${safeName || "LUMORA_Sunum"}.pptx` });
  };

  const handleSpeak = async () => {
    if (!result || typeof window === "undefined") return;
    if (speaking) {
      audioRef.current?.pause();
      if (audioRef.current) audioRef.current.currentTime = 0;
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }

    const text = `${result.title}. ${result.summary}. ${result.keyPoints
      .map((k) => `${k.heading}: ${k.detail}`)
      .join(". ")}`;

    setSpeaking(true);
    try {
      const res = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      if (!res.ok) { const errData = await res.json().catch(() => ({})); throw new Error(errData.error || "Ses API hatası: " + res.status); }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const audio = new Audio(url);
      audioRef.current = audio;
      audio.onended = () => {
        setSpeaking(false);
        URL.revokeObjectURL(url);
      };
      audio.onerror = () => setSpeaking(false);
      await audio.play();
    } catch (err) { setSpeaking(false); alert(err instanceof Error ? err.message : "Ses oynatılamadı."); }
  };

  return (
    <div className="min-h-screen bg-[#11151B] text-[#E6EDF3] flex flex-col">
      <header className="bg-[#1A2028] border-b border-[#2A323D] px-4 sm:px-6 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link className="inline-flex items-center gap-1.5 text-sm font-medium text-[#C9D1D9] hover:text-white transition-colors" href="/dashboard">
            <ArrowLeft className="w-4 h-4"/>
            Panel
          </Link>
          <span className="h-5 w-px bg-[#2A323D]" />
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center">
              <FileText className="w-4 h-4 text-cyan-400"/>
            </span>
            <h1 className="text-base sm:text-lg font-extrabold tracking-tight">
              Not, İnfografik &amp; Sunum
            </h1>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-8 space-y-6">
        <form
          onSubmit={handleGenerate}
          className="bg-[#1A2028] border border-[#2A323D] rounded-2xl p-6 space-y-5"
        >
          <div>
            <h2 className="text-xl font-extrabold">
              PDF veya Konudan Çalışma Paketi Üret
            </h2>
            <p className="mt-1 text-sm text-[#8B949E]">
              Tamamen ücretsiz: ders notu, görsel infografik akışı, ezber kartları ve
              indirilebilir PowerPoint (.pptx) sunumu tek tıkla hazırlanır.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-cyan-400">
                Konu Adı
              </label>
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="Örn: Hücre Bölünmeleri, Osmanlı Kuruluş..."
                className="w-full px-4 py-3 rounded-xl border border-[#2A323D] bg-[#11151B] text-sm text-white placeholder:text-[#6E7681] outline-none focus:border-cyan-400"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-cyan-400">
                PDF veya Fotoğraf (İsteğe Bağlı)
              </label>
              <label className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-dashed border-[#2A323D] bg-[#11151B] text-sm font-semibold text-[#C9D1D9] cursor-pointer hover:border-cyan-400 transition-colors">
                <Upload className="w-4 h-4 text-cyan-400"/>
                {fileName ? fileName : "PDF / Görsel Seç"}
                <input
                  ref={fileRef}
                  type="file"
                  accept="application/pdf,image/*"
                  onChange={handleFile}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          {fileName && (
            <button
              type="button"
              onClick={() => {
                setFileName(null);
                setFileData(null);
                setMimeType(null);
                if (fileRef.current) fileRef.current.value = "";
              }}
              className="flex items-center gap-1 text-xs text-[#8B949E] hover:text-red-400 w-fit"
            >
              <X className="w-3.5 h-3.5"/> Dosyayı kaldır
            </button>
          )}

          {error && (
            <div className="rounded-xl bg-red-500/10 border border-red-500/30 px-4 py-3 text-sm text-red-400">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || (!topic.trim() && !fileData)}
            className="px-6 py-3 rounded-xl bg-[#3B82F6] hover:bg-[#2563EB] text-white text-sm font-bold disabled:opacity-50 inline-flex items-center gap-2 transition-colors"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin"/>
                Hazırlanıyor...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4"/>
                Paketi Oluştur
              </>
            )}
          </button>
        </form>

        {result && (
          <div className="space-y-5">
            <div className="bg-[#1A2028] border border-[#2A323D] rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-extrabold">{result.title}</h2>
                <p className="mt-1 text-sm text-[#8B949E]">{result.summary}</p>
              </div>
              <div className="flex flex-wrap gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleSpeak}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#2A323D] bg-[#222933] text-xs font-bold text-[#E6EDF3] hover:bg-[#2A323D]"
                >
                  {speaking ? (
                    <>
                      <Square className="w-3.5 h-3.5 text-red-400"/>
                      Durdur
                    </>
                  ) : (
                    <>
                      <Volume2 className="w-3.5 h-3.5 text-cyan-400"/>
                      Sesli Oku
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleDownloadPptx}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#10B981] hover:bg-[#059669] text-white text-xs font-bold transition-colors"
                >
                  <Presentation className="w-3.5 h-3.5"/>
                  Sunumu İndir (.pptx)
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {[
                { id: "notes", label: "Ders Notu", icon: BookOpen },
                { id: "infographic", label: "İnfografik Akış", icon: GitBranch },
                { id: "cards", label: "Ezber Kartları", icon: Layers },
                { id: "slides", label: "Slayt Önizleme", icon: Presentation },
              ].map((t) => {
                const Icon = t.icon;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTab(t.id as typeof tab)}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold border transition-all ${
                      tab === t.id
                        ? "bg-cyan-500/15 border-cyan-500/50 text-cyan-300"
                        : "bg-[#1A2028] border-[#2A323D] text-[#8B949E] hover:text-white"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5"/>
                    {t.label}
                  </button>
                );
              })}
            </div>

            {tab === "notes" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {result.keyPoints.map((kp, i) => (
                  <div
                    key={i}
                    className="bg-[#1A2028] border border-[#2A323D] rounded-2xl p-5 space-y-2"
                  >
                    <h3 className="text-sm font-extrabold text-cyan-400">
                      {i + 1}. {kp.heading}
                    </h3>
                    <p className="text-sm text-[#C9D1D9] leading-relaxed">
                      {kp.detail}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {tab === "infographic" && (
              <div className="bg-[#1A2028] border border-[#2A323D] rounded-2xl p-6 space-y-4">
                {result.infographicSteps.map((s, i) => (
                  <div key={i} className="flex items-start gap-4">
                    <div className="flex flex-col items-center">
                      <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 text-white text-sm font-extrabold flex items-center justify-center">
                        {s.step || i + 1}
                      </span>
                      {i < result.infographicSteps.length - 1 && (
                        <span className="w-0.5 h-8 bg-[#2A323D] mt-1" />
                      )}
                    </div>
                    <div className="flex-1 bg-[#11151B] border border-[#2A323D] rounded-xl p-4">
                      <h3 className="text-sm font-bold text-white">{s.label}</h3>
                      <p className="mt-1 text-xs text-[#8B949E]">{s.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {tab === "cards" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {result.flashcards.map((fc, i) => {
                  const isFlipped = !!flipped[i];
                  return (
                    <button
                      key={i}
                      type="button"
                      onClick={() =>
                        setFlipped((prev) => ({ ...prev, [i]: !prev[i] }))
                      }
                      className={`text-left rounded-2xl p-6 border min-h-[140px] flex flex-col justify-between transition-all ${
                        isFlipped
                          ? "bg-cyan-500/15 border-cyan-500/50"
                          : "bg-[#1A2028] border-[#2A323D] hover:border-cyan-500/40"
                      }`}
                    >
                      <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-400">
                        {isFlipped ? "Cevap" : `Kart ${i + 1} (Tıkla Çevir)`}
                      </span>
                      <p className="text-sm font-semibold text-[#E6EDF3] mt-2">
                        {isFlipped ? fc.back : fc.front}
                      </p>
                    </button>
                  );
                })}
              </div>
            )}

            {tab === "slides" && (
              <div className="space-y-4">
                {result.slides.map((sl, i) => (
                  <div
                    key={i}
                    className="bg-[#1A2028] border border-[#2A323D] rounded-2xl p-6 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="text-base font-extrabold text-[#60A5FA]">
                        {sl.title}
                      </h3>
                      <span className="text-xs text-[#6E7681]">
                        Slayt {i + 1} / {result.slides.length}
                      </span>
                    </div>
                    <ul className="space-y-1.5 text-sm text-[#C9D1D9] list-disc pl-5">
                      {sl.bullets.map((b, j) => (
                        <li key={j}>{b}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}








