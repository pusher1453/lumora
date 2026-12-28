import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";

function pcmToWav(pcmBuffer: Buffer, sampleRate = 24000, channels = 1, bitsPerSample = 16) {
  const byteRate = (sampleRate * channels * bitsPerSample) / 8;
  const blockAlign = (channels * bitsPerSample) / 8;
  const header = Buffer.alloc(44);

  header.write("RIFF", 0);
  header.writeUInt32LE(36 + pcmBuffer.length, 4);
  header.write("WAVE", 8);
  header.write("fmt ", 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(channels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write("data", 36);
  header.writeUInt32LE(pcmBuffer.length, 40);

  return Buffer.concat([header, pcmBuffer]);
}

export async function POST(req: Request) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "GEMINI_API_KEY bulunamadı." },
        { status: 500 }
      );
    }

    const { text } = await req.json();
    const cleanText = (text || "").trim().slice(0, 2000);

    if (!cleanText) {
      return NextResponse.json({ error: "Metin boş." }, { status: 400 });
    }

    const ai = new GoogleGenAI({ apiKey, apiVersion: "v1beta" });

    const response = await ai.models.generateContent({
      model: "gemini-3.8-flash-lite-tts",
      contents: cleanText,
      config: {
        responseModalities: ["AUDIO"],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: {
              voiceName: "Kore",
            },
          },
        },
      },
    });

    const part = response.candidates?.[0]?.content?.parts?.find(
      (p) => p.inlineData?.data
    );

    if (!part?.inlineData?.data) {
      return NextResponse.json(
        { error: "Ses verisi oluşturulamadı." },
        { status: 500 }
      );
    }

    const rawBuffer = Buffer.from(part.inlineData.data, "base64");
    const mimeType = part.inlineData.mimeType || "";
    const audioBuffer = mimeType.toLowerCase().includes("wav")
      ? rawBuffer
      : pcmToWav(rawBuffer, 24000, 1, 16);

    return new NextResponse(audioBuffer, {
      status: 200,
      headers: {
        "Content-Type": "audio/wav",
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("Gemini TTS API error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Ses üretilirken hata oluştu." },
      { status: 500 }
    );
  }
}




