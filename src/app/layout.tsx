import AccessibilityWidget from "@/components/AccessibilityWidget";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "LUMORA | Yapay Zekâ Destekli Kişiselleştirilmiş Eğitim",
  description:
    "Herkes farklı öğrenir. LUMORA herkese göre öğretir. Öğrenciyi tanıyan, eksiklerini belirleyen ve gelişimini takip eden dijital öğretmen.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr" className={inter.variable}>
      <body className="font-sans bg-[#F5F7FB] text-[#10172A] min-h-screen flex flex-col">
        {children}
              <AccessibilityWidget />
      </body>
    </html>
  );
}



