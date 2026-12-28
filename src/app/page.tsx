import Link from "next/link";
import Navbar from "@/components/Navbar";
import {
  BrainCircuit,
  ClipboardCheck,
  Archive,
  Target,
  Users,
  Accessibility,
  ArrowRight,
  CheckCircle2,
  GraduationCap,
  BookOpen,
} from "lucide-react";

const modules = [
  {
    icon: BrainCircuit,
    title: "AI Öğretmen",
    description:
      "Konu veya PDF yükle; seviyene göre (Başlangıç, Orta, İleri) basit, detaylı, örnekli veya adım adım anlatım al.",
  },
  {
    icon: ClipboardCheck,
    title: "Akıllı Test Sistemi",
    description:
      "Seviyene uyarlanmış çoktan seçmeli testler çöz, yanlışlarının nedenini anında öğren ve eksik konularını gör.",
  },
  {
    icon: Archive,
    title: "Yanlış Soru Arşivi",
    description:
      "Yanlış çözdüğün soruları arşivle; 1, 3, 7 ve 14 günlük akıllı tekrar aralıkları ve benzer sorularla pekiştir.",
  },
  {
    icon: Target,
    title: "Sınav Hazırlık Merkezi",
    description:
      "TYT, AYT, LGS veya okul sınavları için tarih ve hedef belirle; günlük program ve net analizlerini takip et.",
  },
  {
    icon: Users,
    title: "Öğretmen & Ödev Sistemi",
    description:
      "Sınıf oluştur, öğrencileri davet et, ödev ver ve teslimleri tek panelden inceleyip geri bildirim paylaş.",
  },
  {
    icon: Accessibility,
    title: "Erişilebilir Eğitim",
    description:
      "Sesli okuma, büyük yazı, okunabilir yazı tipi, sadeleştirilmiş anlatım ve klavye ile kolay gezinme desteği.",
  },
];

const steps = [
  {
    num: "01",
    title: "Öğrenme Tercihini Seç",
    text: "Seviyeni ve anlatım stilini belirle; LUMORA anlatım dilini sana göre uyarlasın.",
  },
  {
    num: "02",
    title: "Çalış, Test Çöz, Analiz Et",
    text: "AI Öğretmen ile konuyu kavra, akıllı testlerle kendini ölç ve yanlışlarını arşive ekle.",
  },
  {
    num: "03",
    title: "Gelişimini Takip Et",
    text: "Aralıklı tekrar ve kişisel çalışma planıyla eksiklerini kapat, hedefine adım adım yaklaş.",
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F5F7FB]">
      <Navbar />

      <main className="flex-1">
        {/* Hero Bölümü */}
        <section className="relative overflow-hidden bg-[#10172A] text-white">
          <div
            aria-hidden="true"
            className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-[#35D6C5]/15 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="absolute bottom-0 -left-24 w-80 h-80 rounded-full bg-[#A4F1E8]/10 blur-3xl"
          />

          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28">
            <div className="max-w-3xl">
              <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-[#35D6C5]/15 text-[#A4F1E8] border border-[#35D6C5]/30 mb-6">
                AI-Powered Learning for Everyone
              </span>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight">
                Herkes farklı öğrenir.{" "}
                <span className="text-[#35D6C5]">LUMORA herkese göre öğretir.</span>
              </h1>

              <p className="mt-6 text-lg text-slate-300 leading-relaxed max-w-2xl">
                LUMORA sıradan bir soru çözme uygulaması değildir. Öğrenme biçimini,
                seviyeni ve eksiklerini analiz eden; öğretim yöntemini sana göre
                değiştiren dijital bir öğretmendir.
              </p>

              <div className="mt-9 flex flex-col sm:flex-row gap-4">
                <Link
                  href="/register"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#35D6C5] text-[#10172A] font-bold hover:bg-[#A4F1E8] transition-colors shadow-lg shadow-[#35D6C5]/20"
                >
                  Hemen Başla
                  <ArrowRight className="w-5 h-5" />
                </Link>
                <Link
                  href="/login"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-white/10 text-white font-semibold border border-white/20 hover:bg-white/15 transition-colors"
                >
                  Hesabına Giriş Yap
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Modüller Bölümü */}
        <section id="moduller" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="max-w-2xl mb-12">
            <h2 className="text-3xl font-extrabold text-[#10172A]">
              Tek Ekosistemde Altı Güçlü Modül
            </h2>
            <p className="mt-3 text-slate-600 text-base sm:text-lg">
              Konu anlatımından sınav hazırlığına, yanlış soru arşivinden erişilebilirlik
              araçlarına kadar tüm öğrenme süreci bir arada.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {modules.map((mod) => {
              const Icon = mod.icon;
              return (
                <article
                  key={mod.title}
                  className="bg-white rounded-2xl p-6 border border-[#2A323D] shadow-sm hover:shadow-md hover:border-[#35D6C5]/60 transition-all"
                >
                  <div className="w-12 h-12 rounded-xl bg-[#A4F1E8]/35 text-[#10172A] flex items-center justify-center mb-4">
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-bold text-[#10172A]">{mod.title}</h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                    {mod.description}
                  </p>
                </article>
              );
            })}
          </div>
        </section>

        {/* Öğrenci ve Öğretmen Rolleri */}
        <section id="roller" className="bg-white border-y border-[#2A323D] py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <h2 className="text-3xl font-extrabold text-[#10172A]">
                İki Rol, Tek Platform
              </h2>
              <p className="mt-3 text-slate-600">
                Giriş yaptığında rolüne göre özel olarak hazırlanmış paneline yönlendirilirsin.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="rounded-2xl bg-[#F5F7FB] p-8 border border-[#2A323D]">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#10172A] text-[#35D6C5] text-xs font-semibold mb-4">
                  <GraduationCap className="w-4 h-4" />
                  Öğrenci Deneyimi
                </div>
                <h3 className="text-2xl font-bold text-[#10172A] mb-4">
                  Sana Özel Dijital Öğretmen
                </h3>
                <ul className="space-y-3 text-sm text-slate-700">
                  {[
                    "Kişisel gelişim paneli ve günlük hedefler",
                    "Seviye ve stile göre uyarlanan AI Öğretmen",
                    "Akıllı testler ve yanlış soru arşivi",
                    "TYT, AYT, LGS ve okul sınavları hazırlık merkezi",
                    "Erişilebilirlik ve odaklanma tercihleri",
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-5 h-5 text-[#35D6C5] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl bg-[#10172A] p-8 text-white">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#35D6C5]/20 text-[#A4F1E8] text-xs font-semibold mb-4">
                  <BookOpen className="w-4 h-4" />
                  Öğretmen Deneyimi
                </div>
                <h3 className="text-2xl font-bold mb-4">
                  Veriye Dayalı Sınıf Yönetimi
                </h3>
                <ul className="space-y-3 text-sm text-slate-200">
                  {[
                    "Sınıf oluşturma ve öğrenci davet sistemi",
                    "Dosya ve son teslim tarihi destekli ödev oluşturma",
                    "Öğrenci teslimlerini inceleme, not ve geri bildirim",
                    "Öğrenci bazlı başarı ve gelişim analizleri",
                    "Sınıf performans raporları",
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-5 h-5 text-[#35D6C5] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Nasıl Çalışır */}
        <section id="nasil-calisir" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {steps.map((step) => (
              <div
                key={step.num}
                className="bg-white rounded-2xl p-6 border border-[#2A323D] shadow-sm"
              >
                <span className="text-3xl font-extrabold text-[#35D6C5]">
                  {step.num}
                </span>
                <h3 className="mt-3 text-lg font-bold text-[#10172A]">{step.title}</h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">{step.text}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="bg-[#10172A] text-slate-400 border-t border-slate-800 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm">
          <p>
            <strong className="text-white">LUMORA</strong> — Herkes farklı öğrenir.
            LUMORA herkese göre öğretir.
          </p>
          <p>© 2026 LUMORA Eğitim Ekosistemi</p>
        </div>
      </footer>
    </div>
  );
}



