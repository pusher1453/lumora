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

    const prompt = `Sen LUMORA eğitim platformunun uzman soru yazarısın.
Ekteki fotoğrafta öğrencinin denemede yanlış yaptığı bir soru var.${topic ? ` Konu ipucu: ${topic}` : ""}

Görevlerin:
1. Fotoğraftaki soruyu ve konusunu analiz et.
2. Aynı kazanımı ölçen, benzer zorlukta ve benzer mantıkta 3 adet YENİ çoktan seçmeli soru üret.

Kurallar:
- Her zaman Türkçe yaz.
- Formülleri ASLA LaTeX ($...$) ile yazma; normal Unicode kullan (H₂O, CO₂, O₂, x² gibi).
- SADECE aşağıdaki JSON formatında yanıt ver, başka açıklama ekleme:
{
  "detectedTopic": "Tespit edilen konu adı",
  "questions": [
    {
      "question": "Soru metni...",
      "options": ["A şıkkı", "B şıkkı", "C şıkkı", "D şıkkı"],
      "correctIndex": 0,
      "explanation": "Kısa çözüm açıklaması..."
    }
  ]
}`;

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
      config: {
        responseMimeType: "application/json",
      },
    });

    const rawText = (response.text || "").trim();
    const cleaned = rawText
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/\s*```$/, "");

    const parsed = JSON.parse(cleaned);
    if (!parsed || !Array.isArray(parsed.questions) || parsed.questions.length === 0) {
      return NextResponse.json(
        { error: "Benzer sorular üretilemedi, lütfen tekrar dene." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      detectedTopic: parsed.detectedTopic || topic || "Genel Konu",
      questions: parsed.questions,
    });
  } catch (error) {
    console.error("Similar API error:", error);
    return NextResponse.json(
      { error: "Fotoğraf analiz edilirken bir hata oluştu. Tekrar dene." },
      { status: 500 }
    );
  }
}



