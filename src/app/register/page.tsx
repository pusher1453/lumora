"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import {
  Sparkles,
  User,
  Mail,
  Lock,
  GraduationCap,
  BookOpen,
  Loader2,
  ArrowLeft,
  Info,
} from "lucide-react";

type UserRole = "student" | "teacher";

export default function RegisterPage() {
  const router = useRouter();
  const [role, setRole] = useState<UserRole>("student");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setStatusMessage(null);

    if (fullName.trim().length < 2) {
      setError("Lütfen adınızı ve soyadınızı girin.");
      return;
    }

    if (!email.trim() || !email.includes("@")) {
      setError("Lütfen geçerli bir e-posta adresi girin.");
      return;
    }

    if (password.length < 6) {
      setError("Şifreniz en az 6 karakter olmalıdır.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const { data, error: signUpError } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            full_name: fullName.trim(),
            role,
          },
        },
      });

      if (signUpError) {
        setError(signUpError.message);
        return;
      }

      if (data.user && data.session) {
        await supabase.from("profiles").upsert({
          id: data.user.id,
          full_name: fullName.trim(),
          email: email.trim(),
          role,
        });
        router.push("/dashboard");
        return;
      }

      setStatusMessage(
        "Hesabın oluşturuldu! Eğer e-posta onayı açıksa gelen kutunu kontrol edip onayladıktan sonra Giriş Yap sayfasından girebilirsin."
      );
    } catch {
      setError("Kayıt sırasında beklenmeyen bir hata oluştu.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F7FB] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-[#10172A] mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Ana sayfaya dön
        </Link>

        <div className="bg-white rounded-2xl shadow-sm border border-[#2A323D] p-8">
          <div className="flex items-center gap-2.5 mb-6">
            <span className="w-10 h-10 rounded-xl bg-[#10172A] flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-[#35D6C5]" />
            </span>
            <div>
              <h1 className="text-xl font-extrabold text-[#10172A]">Hesap Oluştur</h1>
              <p className="text-xs text-slate-500">LUMORA ekosistemine katıl</p>
            </div>
          </div>

          <fieldset className="mb-5">
            <legend className="block text-sm font-semibold text-[#10172A] mb-2">
              Kullanıcı Rolü
            </legend>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setRole("student")}
                className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-sm font-semibold transition-all ${
                  role === "student"
                    ? "bg-[#10172A] text-white border-[#10172A] shadow-sm"
                    : "bg-white text-slate-700 border-slate-300 hover:border-[#35D6C5]"
                }`}
              >
                <GraduationCap className="w-4 h-4" />
                Öğrenci
              </button>
              <button
                type="button"
                onClick={() => setRole("teacher")}
                className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-sm font-semibold transition-all ${
                  role === "teacher"
                    ? "bg-[#10172A] text-white border-[#10172A] shadow-sm"
                    : "bg-white text-slate-700 border-slate-300 hover:border-[#35D6C5]"
                }`}
              >
                <BookOpen className="w-4 h-4" />
                Öğretmen
              </button>
            </div>
          </fieldset>

          {error && (
            <div
              role="alert"
              className="mb-4 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          {statusMessage && (
            <div className="mb-4 rounded-xl bg-[#A4F1E8]/30 border border-[#35D6C5] px-4 py-3 text-sm text-[#10172A] flex gap-2.5">
              <Info className="w-5 h-5 shrink-0 text-[#10172A] mt-0.5" />
              <span>{statusMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label
                htmlFor="register-name"
                className="block text-sm font-semibold text-[#10172A] mb-1.5"
              >
                Ad Soyad
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="register-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Adınız Soyadınız"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-[#10172A] placeholder:text-slate-400 focus:border-[#35D6C5] focus:ring-2 focus:ring-[#35D6C5]/25 outline-none transition-all"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="register-email"
                className="block text-sm font-semibold text-[#10172A] mb-1.5"
              >
                E-posta Adresi
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="register-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ornek@lumora.edu"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-[#10172A] placeholder:text-slate-400 focus:border-[#35D6C5] focus:ring-2 focus:ring-[#35D6C5]/25 outline-none transition-all"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="register-password"
                className="block text-sm font-semibold text-[#10172A] mb-1.5"
              >
                Şifre
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="register-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="En az 6 karakter"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-[#10172A] placeholder:text-slate-400 focus:border-[#35D6C5] focus:ring-2 focus:ring-[#35D6C5]/25 outline-none transition-all"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-[#10172A] text-white font-semibold text-sm hover:bg-[#1E293B] disabled:opacity-60 transition-colors flex items-center justify-center gap-2"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              {loading ? "Hesap oluşturuluyor..." : "Kayıt Ol"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-600">
            Zaten hesabın var mı?{" "}
            <Link
              href="/login"
              className="font-semibold text-[#10172A] underline decoration-[#35D6C5] decoration-2 underline-offset-4 hover:text-slate-700"
            >
              Giriş Yap
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}




