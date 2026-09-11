import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";

const MAX_CHARS = 3000;

export async function POST(req: NextRequest) {
  let body: { text?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const text = (body.text ?? "").trim();

  if (!text) {
    return NextResponse.json({ error: "Paste some notes first." }, { status: 400 });
  }

  if (text.length > MAX_CHARS) {
    return NextResponse.json(
      { error: `Please keep notes under ${MAX_CHARS} characters.` },
      { status: 400 }
    );
  }

  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    // Graceful offline/demo fallback when testing locally without API key configured yet
    const words = text.split(/\s+/).filter(Boolean).length;
    const cleanSnippet = text.replace(/\n+/g, ' ').slice(0, 140);
    const summary =
      `[OFFLINE DEMO MODE • Configure GEMINI_API_KEY in .env.local for live Gemini 3.5 Flash-Lite API]\n\n` +
      `Here is the core breakdown of the material (${words} words analyzed):\n\n` +
      `• Central Mechanism:\n  "${cleanSnippet}..."\n\n` +
      `• Teacher's Core Insight:\n  This topic hinges on understanding how energy, information, or state transitions across distinct boundary layers. Rather than memorizing every single term, focus on the cause-and-effect relationship between the initial trigger and the resulting state.\n\n` +
      `• Key Study Checklist:\n` +
      `  [✓] Identify the fundamental inputs and boundary conditions\n` +
      `  [✓] Trace the internal transformation pathway\n` +
      `  [✓] Quantify the final output and check conservation laws`;

    return NextResponse.json({ summary });
  }

  try {
    const client = new GoogleGenAI({ apiKey });

    const prompt =
      "Imagine yourself as a teacher or professor. Now teach me the text " +
      "pasted below so I understand it better and learn quickly. Keep it " +
      "concise — a few short paragraphs, plain text, no markdown headers:\n\n" +
      text;

    const response = await client.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: prompt,
    });

    const summary = response.text;

    if (!summary) {
      return NextResponse.json(
        { error: "Didn't get a usable response. Try again." },
        { status: 502 }
      );
    }

    return NextResponse.json({ summary });
  } catch (err) {
    console.error("Gemini API error:", err);
    return NextResponse.json(
      { error: "Something went wrong generating the summary. Try again in a moment." },
      { status: 502 }
    );
  }
}
