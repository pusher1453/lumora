"use client";

import { useEffect, useState } from "react";
import { Accessibility, X, Type, Contrast, BookOpen, RotateCcw } from "lucide-react";

export default function AccessibilityWidget() {
  const [open, setOpen] = useState(false);
  const [largeText, setLargeText] = useState(false);
  const [dyslexia, setDyslexia] = useState(false);
  const [highContrast, setHighContrast] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("lumora_a11y");
      if (saved) {
        const parsed = JSON.parse(saved);
        setLargeText(Boolean(parsed.largeText));
        setDyslexia(Boolean(parsed.dyslexia));
        setHighContrast(Boolean(parsed.highContrast));
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  useEffect(() => {
    const html = document.documentElement;
    html.classList.toggle("a11y-large-text", largeText);
    html.classList.toggle("a11y-dyslexia", dyslexia);
    html.classList.toggle("a11y-high-contrast", highContrast);

    try {
      localStorage.setItem(
        "lumora_a11y",
        JSON.stringify({ largeText, dyslexia, highContrast })
      );
    } catch {
      // Ignore storage errors
    }
  }, [largeText, dyslexia, highContrast]);

  const resetAll = () => {
    setLargeText(false);
    setDyslexia(false);
    setHighContrast(false);
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 print:hidden">
      {open && (
        <div className="mb-3 w-72 rounded-2xl bg-[#1A2028] border border-[#2A323D] shadow-2xl p-4 space-y-3 text-[#E6EDF3]">
          <div className="flex items-center justify-between border-b border-[#2A323D] pb-2">
            <span className="text-sm font-extrabold flex items-center gap-2">
              <Accessibility className="w-4 h-4 text-[#60A5FA]" />
              Erişilebilirlik
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="p-1 rounded-lg text-[#8B949E] hover:text-white hover:bg-[#222933]"
              aria-label="Kapat"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setLargeText((v) => !v)}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl border text-xs font-bold transition-all ${
              largeText
                ? "bg-[#3B82F6]/20 border-[#3B82F6]/60 text-[#93C5FD]"
                : "bg-[#11151B] border-[#2A323D] text-[#C9D1D9] hover:border-[#60A5FA]/50"
            }`}
          >
            <span className="flex items-center gap-2">
              <Type className="w-4 h-4" />
              Büyük Yazı (A+)
            </span>
            <span>{largeText ? "Açık" : "Kapalı"}</span>
          </button>

          <button
            type="button"
            onClick={() => setDyslexia((v) => !v)}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl border text-xs font-bold transition-all ${
              dyslexia
                ? "bg-[#10B981]/20 border-[#10B981]/60 text-[#6EE7B7]"
                : "bg-[#11151B] border-[#2A323D] text-[#C9D1D9] hover:border-[#34D399]/50"
            }`}
          >
            <span className="flex items-center gap-2">
              <BookOpen className="w-4 h-4" />
              Disleksi Dostu Mod
            </span>
            <span>{dyslexia ? "Açık" : "Kapalı"}</span>
          </button>

          <button
            type="button"
            onClick={() => setHighContrast((v) => !v)}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl border text-xs font-bold transition-all ${
              highContrast
                ? "bg-[#F59E0B]/20 border-[#F59E0B]/60 text-[#FCD34D]"
                : "bg-[#11151B] border-[#2A323D] text-[#C9D1D9] hover:border-[#FBBF24]/50"
            }`}
          >
            <span className="flex items-center gap-2">
              <Contrast className="w-4 h-4" />
              Yüksek Kontrast
            </span>
            <span>{highContrast ? "Açık" : "Kapalı"}</span>
          </button>

          <button
            type="button"
            onClick={resetAll}
            className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-semibold text-[#8B949E] hover:text-white hover:bg-[#222933] transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Ayarları Sıfırla
          </button>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="ml-auto flex items-center gap-2 px-4 py-3 rounded-full bg-[#3B82F6] hover:bg-[#2563EB] text-white text-xs font-bold shadow-lg transition-all"
        aria-label="Erişilebilirlik Menüsü"
      >
        <Accessibility className="w-4 h-4" />
        Erişilebilirlik
      </button>
    </div>
  );
}



