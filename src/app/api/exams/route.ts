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

    const {
      examType,
      grade,
      term,
      examNumber,
      subject,
      daysLeft,
      dailyHours,
      weakTopics,
      syllabusImage,
    } = await req.json();

    const ai = new GoogleGenAI({ apiKey });
    const planDays = Math.min(Math.max(Number(daysLeft) || 7, 3), 14);
    const hasImage = typeof syllabusImage === "string" && syllabusImage.startsWith("data:image/");

    const prompt = `Sen LUMORA eğitim platformunun deneyimli Türk sınav koçu ve müfredat uzmanısın.

Öğrencinin bilgileri:
- Sınav Türü: ${examType || "Okul Sınavı"}
- Sınıf: ${grade || "9. Sınıf"}
- Dönem: ${term || "1. Dönem"}
- Yazılı: ${examNumber || "1. Yazılı"}
- Ders: ${subject || "Fizik"}
- Plan Süresi: ${planDays} gün
- Günlük Çalışma Süresi: ${dailyHours || 2} saat
- Ek Not / Eksik Konular: ${weakTopics || "Belirtilmedi"}

${
  hasImage
    ? "ÖNEMLİ: Ekteki görselde öğrencinin/öğretmenin paylaştığı sınav konu dağılımı veya kazanım tablosu var. Görseldeki konuları ve kazanımları dikkatlice oku, SADECE bu kazanımlara göre plan hazırla."
    : "ÖNEMLİ: Görsel yüklenmedi. Bu sınıf, dönem, yazılı numarası ve ders için öncelikle TÜRKİYE YÜZYILI MAARİF MODELİ (TYMM) öğretim programlarını ve MEB ortak yazılı konu-soru dağılım tablolarını esas al. Eski müfredattan (2018 programı) kaldırılmış veya sınıf değiştirmiş konuları KESİNLİKLE yazma; doğrudan Maarif Modeli tema/ünite adlarını, öğrenme çıktılarını ve süreç bileşenlerini kullanarak somut bir plan hazırla. Eğer seçilen sınıf henüz Maarif Modeli kapsamına girmemişse güncel yürürlükteki MEB programını kullan."
}

Kurallar:
- Her zaman Türkçe yaz.
- "En çok zorlandığın konuyu belirle" gibi genel ve boş görevler YAZMA; doğrudan gerçek konu ve kazanım isimlerini yaz.
- SADECE aşağıdaki JSON formatında yanıt ver, başka hiçbir metin ekleme:
{
  "title": "Somut plan başlığı",
  "summary": "1-2 cümlelik kısa strateji özeti",
  "sourceNote": "${hasImage ? "Yüklenen konu/kazanım görselinden çıkarıldı" : "Türkiye Yüzyılı Maarif Modeli (TYMM) ve MEB konu dağılımı esas alındı"}",
  "kazanimlar": [
    "Kazanım veya çıkacak konu 1",
    "Kazanım veya çıkacak konu 2"
  ],
  "days": [
    {
      "day": 1,
      "focus": "Günün gerçek konu başlığı",
      "tasks": [
        "Somut görev 1 (süreyle)",
        "Somut görev 2 (süreyle)"
      ]
    }
  ]
}`;

    const contents: unknown[] = [];
    if (hasImage) {
      const match = syllabusImage.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
      if (match) {
        contents.push({
          inlineData: {
            mimeType: match[1],
            data: match[2],
          },
        });
      }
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

    const plan = JSON.parse(cleaned);
    if (!plan || !Array.isArray(plan.days)) {
      return NextResponse.json(
        { error: "Çalışma planı oluşturulamadı, lütfen tekrar dene." },
        { status: 500 }
      );
    }

    return NextResponse.json({ plan });
  } catch (error) {
    console.error("Exams API error:", error);
    return NextResponse.json(
      { error: "Plan hazırlanırken bir hata oluştu. Tekrar dene." },
      { status: 500 }
    );
  }
}




