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

    const { grade, term, subject, topic, sheetType, difficulty } = await req.json();

    if (!topic || !topic.trim()) {
      return NextResponse.json(
        { error: "Lütfen bir ünite veya konu adı yazın." },
        { status: 400 }
      );
    }

    const ai = new GoogleGenAI({ apiKey });

    const prompt = `Sen LUMORA eğitim platformunun uzman ders kitabı ve soru yazarısın.
Aşağıdaki bilgilere göre SİTEYE ÖZGÜ, tamamen özgün ve telifsiz bir PDF çalışma föyü içeriği üret:
- Sınıf: ${grade || "9. Sınıf"}
- Dönem: ${term || "1. Dönem"}
- Ders: ${subject || "Matematik"}
- Ünite / Konu: ${topic.trim()}
- Föy Türü: ${sheetType || "Konu Föyü + Çözümlü Örnekler"}
- Zorluk: ${difficulty || "Orta"}

Kurallar:
- Türkiye Yüzyılı Maarif Modeli (TYMM) öğretim programlarını ve öğrenme çıktılarını esas al.
- Her zaman Türkçe yaz. Formülleri LaTeX ($...$) ile değil normal Unicode ile yaz (x², H₂O, Nₐ, √, ×, ÷, →).
- KESİNLİKLE SVG kodu üretme. Bunun yerine "diagram" alanını doldur: merkez kavram, 1 cümlelik açıklama ve 3 veya 4 adet düzenli alt dal (başlık, kısa formül/kural ve açıklama).
- SADECE aşağıdaki geçerli JSON formatında yanıt ver:
{
  "title": "Föy başlığı",
  "subtitle": "Alt başlık (sınıf, dönem, ünite)",
  "learningOutcomes": ["Öğrenme çıktısı / kazanım 1", "Öğrenme çıktısı / kazanım 2"],
  "diagram": {
    "centerTitle": "Merkez kavram (kısa)",
    "centerSub": "1 kısa cümlelik temel tanım veya değer",
    "caption": "Şemanın kısa açıklaması",
    "branches": [
      {
        "label": "Alt Başlık 1",
        "formula": "Formül veya kural (ör: n = m / Mₐ)",
        "desc": "Kısa açıklama"
      }
    ]
  },
  "summary": [
    { "heading": "Başlık", "content": "Net ve anlaşılır açıklama" }
  ],
  "solvedExamples": [
    { "question": "Örnek soru metni", "solution": "Adım adım çözüm" }
  ],
  "practiceQuestions": [
    {
      "question": "Soru metni",
      "options": ["A) ...", "B) ...", "C) ...", "D) ..."],
      "answer": "A",
      "explanation": "Kısa çözüm notu"
    }
  ]
}
En az 3 veya 4 diagram branch, 3 summary maddesi, 3 solvedExamples ve 5 practiceQuestions üret.`;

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

    const worksheet = JSON.parse(cleaned);
    return NextResponse.json({ worksheet });
  } catch (error) {
    console.error("Worksheets API error:", error);
    return NextResponse.json(
      { error: "Föy oluşturulurken bir hata oluştu. Lütfen tekrar dene." },
      { status: 500 }
    );
  }
}



