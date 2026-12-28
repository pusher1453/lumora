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

    const { topic, fileData, mimeType } = await req.json();

    if ((!topic || !topic.trim()) && !fileData) {
      return NextResponse.json(
        { error: "Lütfen bir konu yaz veya PDF/fotoğraf yükle." },
        { status: 400 }
      );
    }

    const ai = new GoogleGenAI({ apiKey });

    const prompt = `Sen LUMORA eğitim platformunun uzman ders içeriği ve sunum tasarımcısısın.
${topic ? `Konu / Not: "${topic.trim()}"` : ""}
${fileData ? "Ekte öğrencinin yüklediği ders materyali (PDF veya fotoğraf) bulunuyor. Öncelikle bu materyaldeki bilgileri esas al." : ""}

Aşağıdaki JSON formatında eksiksiz, sade, akılda kalıcı ve tamamen Türkçe bir çalışma paketi üret.
Kurallar:
- Formülleri LaTeX ($...$) ile yazma; normal Unicode kullan (H₂O, CO₂, x², √, ×, ÷, →).
- SADECE geçerli JSON döndür, başka hiçbir açıklama ekleme:
{
  "title": "Ana başlık",
  "summary": "2-3 cümlelik genel özet",
  "keyPoints": [
    { "heading": "Alt başlık 1", "detail": "Kısa ve net açıklama" }
  ],
  "infographicSteps": [
    { "step": "1", "label": "Kavram / Aşama", "desc": "Kısa açıklama" }
  ],
  "flashcards": [
    { "front": "Soru veya kavram", "back": "Kısa ve net cevap" }
  ],
  "slides": [
    { "title": "Slayt başlığı", "bullets": ["Madde 1", "Madde 2", "Madde 3"] }
  ]
}
En az 4 keyPoints, 4 infographicSteps, 5 flashcards ve 5 slides üret.`;

    const contents: unknown[] = [];
    if (fileData && mimeType) {
      const base64Part = fileData.includes(",") ? fileData.split(",")[1] : fileData;
      contents.push({
        inlineData: {
          mimeType,
          data: base64Part,
        },
      });
    }
    contents.push(prompt);

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents,
      config: {
        responseMimeType: "application/json",
      },
    });

    const rawText = (response.text || "").trim();
    const cleaned = rawText
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/\s*```$/, "");

    const result = JSON.parse(cleaned);
    return NextResponse.json({ result });
  } catch (error) {
    console.error("Notes API error:", error);
    return NextResponse.json(
      { error: "İçerik üretilirken bir hata oluştu. Lütfen tekrar dene." },
      { status: 500 }
    );
  }
}



