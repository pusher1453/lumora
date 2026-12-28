"use client";

import Link from "next/link";
import { useState } from "react";
import { Sparkles, Menu, X } from "lucide-react";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-[#1A2028]/90 backdrop-blur-md border-b border-[#2A323D]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link
          href="/"
          className="flex items-center gap-2.5 group focus:outline-none"
          aria-label="LUMORA Ana Sayfa"
        >
          <span className="w-9 h-9 rounded-xl bg-[#10172A] flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
            <Sparkles className="w-5 h-5 text-[#35D6C5]" />
          </span>
          <span className="text-xl font-extrabold tracking-tight text-[#10172A]">
            LUMORA
          </span>
        </Link>

        {/* Masaüstü Menü */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
          <Link href="#moduller" className="hover:text-[#10172A] transition-colors">
            Modüller
          </Link>
          <Link href="#roller" className="hover:text-[#10172A] transition-colors">
            Öğrenci & Öğretmen
          </Link>
          <Link href="#nasil-calisir" className="hover:text-[#10172A] transition-colors">
            Nasıl Çalışır?
          </Link>
        </nav>

        <div className="hidden md:flex items-center gap-3">
          <Link
            href="/login"
            className="px-4 py-2 text-sm font-semibold text-[#10172A] hover:bg-slate-100 rounded-xl transition-colors"
          >
            Giriş Yap
          </Link>
          <Link
            href="/register"
            className="px-4 py-2.5 text-sm font-semibold bg-[#10172A] text-white hover:bg-[#1E293B] rounded-xl shadow-sm transition-all"
          >
            Ücretsiz Başla
          </Link>
        </div>

        {/* Mobil Menü Butonu */}
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          className="md:hidden p-2 rounded-xl text-[#10172A] hover:bg-slate-100 transition-colors"
          aria-label={menuOpen ? "Menüyü kapat" : "Menüyü aç"}
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobil Açılır Menü */}
      {menuOpen && (
        <div className="md:hidden bg-white border-t border-[#2A323D] px-4 py-4 space-y-3 shadow-lg">
          <Link
            href="#moduller"
            onClick={() => setMenuOpen(false)}
            className="block py-2 text-sm font-medium text-slate-700 hover:text-[#10172A]"
          >
            Modüller
          </Link>
          <Link
            href="#roller"
            onClick={() => setMenuOpen(false)}
            className="block py-2 text-sm font-medium text-slate-700 hover:text-[#10172A]"
          >
            Öğrenci & Öğretmen
          </Link>
          <Link
            href="#nasil-calisir"
            onClick={() => setMenuOpen(false)}
            className="block py-2 text-sm font-medium text-slate-700 hover:text-[#10172A]"
          >
            Nasıl Çalışır?
          </Link>
          <div className="pt-2 border-t border-slate-100 flex flex-col gap-2">
            <Link
              href="/login"
              onClick={() => setMenuOpen(false)}
              className="w-full text-center py-2.5 text-sm font-semibold text-[#10172A] border border-[#2A323D] rounded-xl"
            >
              Giriş Yap
            </Link>
            <Link
              href="/register"
              onClick={() => setMenuOpen(false)}
              className="w-full text-center py-2.5 text-sm font-semibold bg-[#10172A] text-white rounded-xl"
            >
              Ücretsiz Başla
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}


