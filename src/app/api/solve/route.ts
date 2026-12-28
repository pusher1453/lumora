import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";

export async function POST(req: Request) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "GEMINI_API_KEY bulunamadı. .env.local dosyasını kontrol edin." },
        { status: 500 }
      );
    }

    const { imageData, topic } = await req.json();

    if (!imageData || typeof imageData !== "string") {
      return NextResponse.json(
        { error: "Soru fotoğrafı bulunamadı." },
        { status: 400 }
      );
    }

    const match = imageData.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
    if (!match) {
      return NextResponse.json(
        { error: "Geçersiz görsel formatı." },
        { status: 400 }
      );
    }

    const mimeType = match[1];
    const base64Data = match[2];

    const ai = new GoogleGenAI({ apiKey });

    const prompt = `Sen LUMORA eğitim platformunun sabırlı ve anlaşılır yapay zekâ öğretmenisin.
Ekteki fotoğrafta öğrencinin çözemediği bir soru var.${topic ? ` Konu ipucu: ${topic}` : ""}

Lütfen bu soruyu öğrencinin kolayca anlayabileceği şekilde TANE TANE, adım adım çöz.
Kurallar:
- Her zaman Türkçe yaz.
- Matematiksel ve kimyasal ifadeleri ASLA LaTeX ($...$) ile yazma; normal Unicode kullan (örneğin: ×, ÷, ², ³, √, H₂O, CO₂).
- Önce "Verilenler"i kısaca yaz, sonra numaralı adımlarla çözümü anlat, en sonunda "Sonuç" olarak net cevabı belirt.
- Markdown kalınlık işaretleri (**) veya ### kullanma, sade ve okunaklı düz metin yaz.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: [
        {
          inlineData: {
            mimeType,
            data: base64Data,
          },
        },
        prompt,
      ],
    });

    const solution = (response.text || "").trim();
    if (!solution) {
      return NextResponse.json(
        { error: "Çözüm üretilemedi, lütfen tekrar dene." },
        { status: 500 }
      );
    }

    return NextResponse.json({ solution });
  } catch (error) {
    console.error("Solve API error:", error);
    return NextResponse.json(
      { error: "Soru çözülürken bir hata oluştu. Tekrar dene." },
      { status: 500 }
    );
  }
}



