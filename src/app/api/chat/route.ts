import { NextResponse } from "next/server";
import { systemPrompt } from "@/lib/chat/knowledge";
import { quickReply } from "@/lib/chat/quick";
import { localNow } from "@/lib/time";
import type { Lang } from "@/lib/types";

export const runtime = "nodejs";

const MODELS = ["openai/gpt-oss-120b", "openai/gpt-oss-20b"];
const WINDOW_MS = 10 * 60_000;
const MAX_PER_WINDOW = 30;
const hits = new Map<string, number[]>();

type Turn = { role: "user" | "assistant"; text: string };

function allowed(key: string): boolean {
  const cutoff = Date.now() - WINDOW_MS;
  const recent = (hits.get(key) ?? []).filter((stamp) => stamp > cutoff);
  if (recent.length >= MAX_PER_WINDOW) {
    hits.set(key, recent);
    return false;
  }
  recent.push(Date.now());
  hits.set(key, recent);
  if (hits.size > 5000) hits.clear();
  return true;
}

function sameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try {
    return new URL(origin).host === request.headers.get("host");
  } catch {
    return false;
  }
}

async function askModel(turns: Turn[], key: string): Promise<{ text: string; model: string } | null> {
  const now = localNow();
  for (const model of MODELS) {
    try {
      const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
        body: JSON.stringify({
          model,
          temperature: 0.3,
          max_completion_tokens: 500,
          messages: [{ role: "system", content: systemPrompt(now) }, ...turns.map((turn) => ({ role: turn.role, content: turn.text }))],
        }),
        signal: AbortSignal.timeout(12_000),
      });
      if (!response.ok) {
        console.log(`[chat] ${model} ${response.status}`);
        continue;
      }
      const data = (await response.json()) as { choices?: { message?: { content?: string } }[] };
      const text = data.choices?.[0]?.message?.content?.trim();
      if (text) return { text, model };
    } catch (error) {
      console.log(`[chat] ${model} ${error instanceof Error ? error.name : "error"}`);
    }
  }
  return null;
}

/**
 * Menjawab pertanyaan pengunjung. Kalau GROQ_API_KEY tersedia, jawaban datang dari model
 * bahasa dengan fakta dari berkas data. Tanpa kunci, atau saat model sibuk, jawaban
 * berbasis kata kunci yang mengambil alih.
 */
export async function POST(request: Request) {
  if (!sameOrigin(request)) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!allowed(ip)) return NextResponse.json({ error: "rate" }, { status: 429 });

  let body: { lang?: unknown; turns?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "bad" }, { status: 400 });
  }
  const lang: Lang = body.lang === "en" ? "en" : "id";
  const turns: Turn[] = Array.isArray(body.turns)
    ? body.turns
        .filter((turn): turn is Turn => Boolean(turn) && typeof turn === "object" && (turn.role === "user" || turn.role === "assistant") && typeof turn.text === "string")
        .slice(-8)
        .map((turn) => ({ role: turn.role, text: turn.text.slice(0, 600) }))
    : [];
  const last = turns.at(-1);
  if (!last || last.role !== "user" || !last.text.trim()) return NextResponse.json({ error: "bad" }, { status: 400 });

  const quick = quickReply(last.text, lang, localNow());
  const key = process.env.GROQ_API_KEY;
  if (key) {
    const answer = await askModel(turns, key);
    if (answer) return NextResponse.json({ mode: "ai", text: answer.text, section: quick.section });
  }
  return NextResponse.json({ mode: "quick", text: quick.text, section: quick.section });
}
