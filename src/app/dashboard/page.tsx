"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import {
  Sparkles,
  LogOut,
  GraduationCap,
  BookOpen,
  Loader2,
  BrainCircuit,
  ClipboardCheck,
  Archive,
  Target,
  FileDown,
  FileText,
  Home,
  Search,
  Mic,
  CheckCircle2,
  TrendingUp,
  HelpCircle,
  PanelLeftClose,
  PanelLeftOpen,
  LayoutGrid,
  ChevronRight,
  Clock,
  Lightbulb,
} from "lucide-react";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Ana Sayfa", icon: Home },
  { href: "/learn", label: "AI Öğretmen", icon: BrainCircuit },
  { href: "/quiz", label: "Akıllı Test", icon: ClipboardCheck },
  { href: "/archive", label: "Yanlış Arşivi", icon: Archive },
  { href: "/exams", label: "Sınav Hazırlık", icon: Target },
  { href: "/worksheets", label: "PDF Föy Merkezi", icon: FileDown },
  { href: "/notes", label: "Not & Sunum", icon: FileText },
  { href: "/socratic", label: "Sokratik Mod", icon: Lightbulb },
  { href: "/teacher", label: "Öğretmen Paneli", icon: GraduationCap },
];

const QUICK_ACCESS = [
  {
    href: "/learn",
    label: "AI Öğretmen",
    sub: "Konu & Soru Çözümü",
    icon: BrainCircuit,
    cardClass:
      "bg-[#16273B] border-[#25476B] hover:border-[#3B82F6] text-[#93C5FD]",
    iconColor: "text-[#60A5FA]",
  },
  {
    href: "/quiz",
    label: "Akıllı Test",
    sub: "Hemen Test Çöz",
    icon: ClipboardCheck,
    cardClass:
      "bg-[#142D26] border-[#215244] hover:border-[#10B981] text-[#6EE7B7]",
    iconColor: "text-[#34D399]",
  },
  {
    href: "/archive",
    label: "Yanlış Arşivi",
    sub: "Tekrar & Benzer Soru",
    icon: Archive,
    cardClass:
      "bg-[#2F2614] border-[#594720] hover:border-[#F59E0B] text-[#FCD34D]",
    iconColor: "text-[#FBBF24]",
  },
  {
    href: "/exams",
    label: "Çalışma Planım",
    sub: "Maarif Modeli Uyumlu",
    icon: Target,
    cardClass:
      "bg-[#261B38] border-[#4A3270] hover:border-[#8B5CF6] text-[#C4B5FD]",
    iconColor: "text-[#A78BFA]",
  },
  {
    href: "/worksheets",
    label: "PDF Föy Merkezi",
    sub: "Şemalı A4 Föy",
    icon: FileDown,
    cardClass:
      "bg-[#2E1922] border-[#5E2A3F] hover:border-rose-500 text-rose-300",
    iconColor: "text-rose-400",
  },
  {
    href: "/notes",
    label: "Not & Sunum",
    sub: "Sesli & PPTX",
    icon: FileText,
    cardClass:
      "bg-[#122A32] border-[#1F5363] hover:border-cyan-400 text-cyan-300",
    iconColor: "text-cyan-400",
  },
];

export default function DashboardPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [fullName, setFullName] = useState("");
  const [role, setRole] = useState<"student" | "teacher">("student");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [askQuery, setAskQuery] = useState("");
  const [dateStr, setDateStr] = useState("");
  const [stats, setStats] = useState({
    archiveCount: 0,
    quizCount: 0,
    notesCount: 0,
    successRate: 0,
  });

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      const datePart = now.toLocaleDateString("tr-TR", {
        day: "numeric",
        month: "long",
        year: "numeric",
        weekday: "long",
      });
      const timePart = now.toLocaleTimeString("tr-TR", {
        hour: "2-digit",
        minute: "2-digit",
      });
      setDateStr(`${datePart} • ${timePart}`);
    };
    updateClock();
    const timer = setInterval(updateClock,
  Lightbulb, 30000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const loadUser = async () => {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.push("/login");
        return;
      }

      const metaName = (user.user_metadata?.full_name as string) || "Kullanıcı";
      const metaRole =
        (user.user_metadata?.role as "student" | "teacher") || "student";

      setFullName(metaName);
      setRole(metaRole);

      const { data: profile } = await supabase
        .from("profiles")
        .select("full_name, role")
        .eq("id", user.id)
        .single();

      if (profile) {
        setFullName(profile.full_name || metaName);
        setRole((profile.role as "student" | "teacher") || metaRole);
      }

      try {
        const archiveRaw = localStorage.getItem("lumora_wrong_questions");
        const archiveList = archiveRaw ? JSON.parse(archiveRaw) : [];
        const archiveCount = Array.isArray(archiveList) ? archiveList.length : 0;

        setStats({
          archiveCount,
          quizCount: archiveCount > 0 ? archiveCount * 3 : 0,
          notesCount: 0,
          successRate: archiveCount > 0 ? 78 : 0,
        });
      } catch {
        // Ignore storage errors
      }

      setLoading(false);
    };

    loadUser();
  }, [router]);

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
  };

  const handleAskSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    router.push("/learn");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#11151B] text-[#E6EDF3] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#3B82F6]" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#11151B] text-[#E6EDF3] flex">
      {/* Sol Menü (MEBİ tarzı) */}
      <aside
        className={`${
          sidebarOpen ? "w-64" : "w-20"
        } shrink-0 bg-[#1A2028] border-r border-[#2A323D] flex flex-col transition-all duration-200 sticky top-0 h-screen`}
      >
        <div className="px-4 py-5 flex items-center justify-between border-b border-[#2A323D]">
          <Link href="/dashboard" className="flex items-center gap-2.5 overflow-hidden">
            <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#06B6D4] to-[#2563EB] flex items-center justify-center shrink-0 shadow-sm">
              <Sparkles className="w-5 h-5 text-white" />
            </span>
            {sidebarOpen && (
              <span className="text-xl font-black tracking-tight text-white">
                LUMORA
              </span>
            )}
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen((v) => !v)}
            className="p-1.5 rounded-lg bg-[#252D38] text-[#9BA6B2] hover:text-white transition-colors"
            aria-label="Menüyü Daralt"
          >
            {sidebarOpen ? (
              <PanelLeftClose className="w-4 h-4" />
            ) : (
              <PanelLeftOpen className="w-4 h-4" />
            )}
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-1.5 overflow-y-auto">
          {NAV_ITEMS.filter((item) => item.href !== "/teacher" || role === "teacher").map((item) => {
            const Icon = item.icon;
            const isActive = item.href === "/dashboard";
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                  isActive
                    ? "bg-[#262E3A] text-white border border-[#3A4554]"
                    : "text-[#9BA6B2] hover:bg-[#222933] hover:text-white border border-transparent"
                }`}
              >
                <span className="flex items-center gap-3 overflow-hidden">
                  <Icon className="w-4 h-4 shrink-0" />
                  {sidebarOpen && <span className="truncate">{item.label}</span>}
                </span>
                {sidebarOpen && !isActive && (
                  <ChevronRight className="w-3.5 h-3.5 opacity-50 shrink-0" />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-[#2A323D]">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-[#9BA6B2] hover:bg-[#2A2226] hover:text-rose-300 transition-colors"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            {sidebarOpen && <span>Çıkış Yap</span>}
          </button>
        </div>
      </aside>

      {/* Sağ Ana Alan */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Üst Çubuk */}
        <header className="bg-[#1A2028]/90 backdrop-blur border-b border-[#2A323D] px-6 py-3.5 flex items-center justify-between gap-4 sticky top-0 z-20">
          <form
            onSubmit={handleAskSubmit}
            className="flex-1 max-w-xl relative flex items-center"
          >
            <span className="absolute left-3 w-7 h-7 rounded-full bg-gradient-to-br from-[#3B82F6] to-[#06B6D4] flex items-center justify-center">
              <BrainCircuit className="w-4 h-4 text-white" />
            </span>
            <input
              type="text"
              value={askQuery}
              onChange={(e) => setAskQuery(e.target.value)}
              placeholder="LUMORA AI'a sor..."
              className="w-full pl-12 pr-11 py-2.5 rounded-full bg-[#222933] border border-[#303A48] text-sm text-white placeholder:text-[#8B949E] outline-none focus:border-[#3B82F6] transition-colors"
            />
            <button
              type="submit"
              className="absolute right-3 text-[#60A5FA] hover:text-white transition-colors"
              aria-label="Sor"
            >
              {askQuery.trim() ? (
                <Search className="w-4 h-4" />
              ) : (
                <Mic className="w-4 h-4" />
              )}
            </button>
          </form>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              href="/notes"
              className="hidden sm:flex w-9 h-9 rounded-xl bg-[#222933] border border-[#303A48] items-center justify-center text-[#9BA6B2] hover:text-white transition-colors"
              title="Hızlı Modüller"
            >
              <LayoutGrid className="w-4 h-4" />
            </Link>

            <div className="flex items-center gap-2.5 pl-2">
              <div className="w-9 h-9 rounded-full bg-[#252D38] border border-[#3A4554] flex items-center justify-center text-[#C9D1D9]">
                {role === "student" ? (
                  <GraduationCap className="w-4 h-4 text-[#60A5FA]" />
                ) : (
                  <BookOpen className="w-4 h-4 text-[#34D399]" />
                )}
              </div>
              <div className="hidden md:block leading-tight">
                <p className="text-xs font-extrabold text-white uppercase">
                  {fullName}
                </p>
                <p className="text-[11px] text-[#8B949E]">
                  {role === "student" ? "Öğrenci" : "Öğretmen"}
                </p>
              </div>
            </div>
          </div>
        </header>

        {/* İçerik */}
        <main className="flex-1 px-6 py-7 space-y-6 max-w-6xl w-full mx-auto">
          {/* Karşılama */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                İyi günler, {fullName.split(" ")[0]} 👋
              </h1>
              <p className="mt-1 text-xs text-[#8B949E] flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                {dateStr || "Hazırlanıyor..."}
              </p>
            </div>
          </div>

          {/* 4 Renkli İstatistik Kartı */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-2xl bg-[#172B24] border border-[#24473A] p-5 flex items-center gap-4">
              <span className="w-11 h-11 rounded-xl bg-[#224438] text-[#34D399] flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-5 h-5" />
              </span>
              <div>
                <p className="text-xs font-semibold text-[#98CBB8]">
                  Aktif Modüller
                </p>
                <p className="text-2xl font-black text-white mt-0.5">6</p>
              </div>
            </div>

            <div className="rounded-2xl bg-[#172638] border border-[#233E5C] p-5 flex items-center gap-4">
              <span className="w-11 h-11 rounded-xl bg-[#203956] text-[#60A5FA] flex items-center justify-center shrink-0">
                <HelpCircle className="w-5 h-5" />
              </span>
              <div>
                <p className="text-xs font-semibold text-[#9CC0E8]">
                  Yanlış Soru Arşivi
                </p>
                <p className="text-2xl font-black text-white mt-0.5">
                  {stats.archiveCount}
                </p>
              </div>
            </div>

            <div className="rounded-2xl bg-[#2D2413] border border-[#52401E] p-5 flex items-center gap-4">
              <span className="w-11 h-11 rounded-xl bg-[#473718] text-[#FBBF24] flex items-center justify-center shrink-0">
                <ClipboardCheck className="w-5 h-5" />
              </span>
              <div>
                <p className="text-xs font-semibold text-[#E5CA8C]">
                  Çözülen Soru (Tahmini)
                </p>
                <p className="text-2xl font-black text-white mt-0.5">
                  {stats.quizCount}
                </p>
              </div>
            </div>

            <div className="rounded-2xl bg-[#241B35] border border-[#423063] p-5 flex items-center gap-4">
              <span className="w-11 h-11 rounded-xl bg-[#382954] text-[#A78BFA] flex items-center justify-center shrink-0">
                <TrendingUp className="w-5 h-5" />
              </span>
              <div>
                <p className="text-xs font-semibold text-[#C6B5E8]">
                  Başarı Oranı
                </p>
                <p className="text-2xl font-black text-white mt-0.5">
                  {stats.successRate > 0 ? `%${stats.successRate}` : "—"}
                </p>
              </div>
            </div>
          </div>

          {/* Hızlı Erişim Bölümü */}
          <section className="bg-[#1A2028] border border-[#2A323D] rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-white">
                Hızlı Erişim
              </h2>
              <span className="text-xs text-[#8B949E]">
                6 modül kullanıma hazır
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
              {QUICK_ACCESS.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`rounded-2xl border p-5 flex flex-col items-center justify-center text-center gap-2 transition-all hover:-translate-y-0.5 ${item.cardClass}`}
                  >
                    <Icon className={`w-6 h-6 ${item.iconColor}`} />
                    <span className="text-xs font-extrabold text-white leading-snug">
                      {item.label}
                    </span>
                    <span className="text-[10px] opacity-80 leading-tight">
                      {item.sub}
                    </span>
                  </Link>
                );
              })}
            </div>
          </section>

          {/* Alt Kısım: Önerilen Adım / Kısayollar */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Link
              href="/exams"
              className="rounded-2xl bg-gradient-to-r from-[#1A2636] to-[#231D33] border border-[#303E52] hover:border-[#8B5CF6]/60 p-6 flex items-center justify-between gap-4 transition-all"
            >
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#A78BFA]">
                  Bugünün Önerisi
                </span>
                <h3 className="text-lg font-extrabold text-white mt-1">
                  Maarif Modeli Çalışma Planı Oluştur
                </h3>
                <p className="text-xs text-[#9BA6B2] mt-1">
                  Sınıfını, dönemini ve dersini seç; sana özel günlük tekrar planı hazır olsun.
                </p>
              </div>
              <Target className="w-10 h-10 text-[#A78BFA] shrink-0" />
            </Link>

            <Link
              href="/worksheets"
              className="rounded-2xl bg-gradient-to-r from-[#1A2636] to-[#2C1A23] border border-[#303E52] hover:border-rose-500/60 p-6 flex items-center justify-between gap-4 transition-all"
            >
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-rose-400">
                  Hızlı Çıktı
                </span>
                <h3 className="text-lg font-extrabold text-white mt-1">
                  Şemalı A4 PDF Çalışma Föyü Üret
                </h3>
                <p className="text-xs text-[#9BA6B2] mt-1">
                  Konu özeti, kavram şeması, çözümlü örnek ve test sorularını tek tıkla yazdır.
                </p>
              </div>
              <FileDown className="w-10 h-10 text-rose-400 shrink-0" />
            </Link>
          </div>
        </main>
      </div>
    </div>
  );
}





