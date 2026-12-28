import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";

export async function POST(req: Request) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "GEMINI_API_KEY bulunamadı." },
        { status: 500 }
      );
    }

    const { messages, grade, subject } = await req.json();
    if (!Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json(
        { error: "Mesaj boş olamaz." },
        { status: 400 }
      );
    }

    const ai = new GoogleGenAI({ apiKey });

    const historyText = messages
      .map((m: { role: string; content: string }) =>
        m.role === "user" ? `Öğrenci: ${m.content}` : `Öğretmen: ${m.content}`
      )
      .join("\n\n");

    const prompt = `Sen LUMORA eğitim platformunun Sokratik yöntemle öğreten sabırlı öğretmenisin.
Sınıf: ${grade || "9. Sınıf"}
Ders: ${subject || "Genel"}

KESİN KURALLAR:
- Öğrenciye ASLA doğrudan cevabı veya çözümü verme (öğrenci açıkça "pes ettim, cevabı söyle" demediği sürece).
- Her cevabında önce öğrencinin düşüncesini kısaca değerlendir (doğruysa onaylayıp ilerlet, eksikse nazikçe düzelt).
- Ardından küçük bir İPUCU ver ve öğrencinin bir sonraki adımı kendi başına bulmasını sağlayacak TEK bir net yönlendirici soru sor.
- Sade, motive edici ve Türkçe yaz. Formülleri normal Unicode ile yaz (x², H₂O, √, ×, ÷, →).

Sohbet Geçmişi:
${historyText}

Öğretmen olarak sadece bir sonraki yanıtını yaz:`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: prompt,
    });

    const reply = (response.text || "").trim();
    return NextResponse.json({ reply });
  } catch (error) {
    console.error("Socratic API error:", error);
    return NextResponse.json(
      { error: "Yanıt üretilirken bir hata oluştu." },
      { status: 500 }
    );
  }
}



