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

    const { message, level, style } = await req.json();

    if (!message || typeof message !== "string" || !message.trim()) {
      return NextResponse.json(
        { error: "Lütfen bir soru veya konu yazın." },
        { status: 400 }
      );
    }

    const ai = new GoogleGenAI({ apiKey });

    const systemInstruction = `Sen LUMORA eğitim platformunun sabırlı, anlaşılır ve motive edici yapay zekâ öğretmenisin.
Öğrencinin seviyesi: ${level || "Orta"}
İstediği anlatım stili: ${style || "Basit ve anlaşılır"}

Kurallar:
- Her zaman Türkçe yanıt ver.
- Konuyu seçilen seviyeye ve anlatım stiline uygun şekilde açıkla.
- Gerektiğinde kısa başlıklar (###) ve maddeler (* veya 1.) kullan, gereksiz uzatma.
- Kimyasal formülleri veya matematiksel ifadeleri ASLA LaTeX ($...$) ile yazma; bunun yerine doğrudan normal Unicode kullan (örneğin: H₂O, CO₂, O₂, x², √4).
- Öğrencinin anlayıp anlamadığını kontrol eden tek bir kısa soruyla bitir.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: message.trim(),
      config: {
        systemInstruction,
      },
    });

    return NextResponse.json({
      reply: response.text || "Şu an yanıt üretilemedi, lütfen tekrar dene.",
    });
  } catch (error) {
    console.error("AI Tutor error:", error);
    return NextResponse.json(
      { error: "AI Öğretmen şu an yanıt veremedi. API anahtarını ve internetini kontrol et." },
      { status: 500 }
    );
  }
}



