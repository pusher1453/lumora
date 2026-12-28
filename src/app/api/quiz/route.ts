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

    const { topic, level, count } = await req.json();

    if (!topic || typeof topic !== "string" || !topic.trim()) {
      return NextResponse.json(
        { error: "Lütfen bir konu yazın." },
        { status: 400 }
      );
    }

    const questionCount = Number(count) === 10 ? 10 : 5;
    const ai = new GoogleGenAI({ apiKey });

    const prompt = `Sen LUMORA eğitim platformunun uzman soru yazarısın.
Konu: "${topic.trim()}"
Seviye: ${level || "Orta"}
Soru sayısı: ${questionCount}

Kurallar:
- Her zaman Türkçe yaz.
- Kimyasal formülleri ve matematiksel ifadeleri ASLA LaTeX ($...$) ile yazma; normal Unicode kullan (H₂O, CO₂, O₂, x² gibi).
- SADECE aşağıdaki JSON formatında geçerli bir dizi (array) döndür. Başka hiçbir açıklama veya markdown ekleme:
[
  {
    "question": "Soru metni...",
    "options": ["A şıkkı", "B şıkkı", "C şıkkı", "D şıkkı"],
    "correctIndex": 0,
    "explanation": "Doğru cevabın kısa açıklaması..."
  }
]`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const rawText = (response.text || "").trim();
    const cleaned = rawText
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/\s*```$/, "");

    const questions = JSON.parse(cleaned);

    if (!Array.isArray(questions) || questions.length === 0) {
      return NextResponse.json(
        { error: "Sorular oluşturulamadı, lütfen tekrar dene." },
        { status: 500 }
      );
    }

    return NextResponse.json({ questions });
  } catch (error) {
    console.error("Quiz API error:", error);
    return NextResponse.json(
      { error: "Test oluşturulurken bir hata oluştu. Tekrar dene." },
      { status: 500 }
    );
  }
}



