import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { translate } from "@/lib/translation-service"

const schema = z.object({
  text: z.string().min(1).max(2000),
  sourceLang: z.string().min(2).max(10),
  targetLang: z.string().min(2).max(10),
})

// Simple in-memory rate limiter: IP → [timestamps]
const rateMap = new Map<string, number[]>()
const WINDOW_MS = 60_000
const LIMIT = parseInt(process.env.TRANSLATE_RATE_LIMIT ?? "30")

function checkRateLimit(ip: string): boolean {
  const now = Date.now()
  const times = (rateMap.get(ip) ?? []).filter((t) => now - t < WINDOW_MS)
  if (times.length >= LIMIT) return false
  times.push(now)
  rateMap.set(ip, times)
  return true
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") ?? req.headers.get("x-real-ip") ?? "unknown"
  if (!checkRateLimit(ip)) {
    return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 })
  }

  let body: unknown
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 })
  }

  const parsed = schema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  }

  const { text, sourceLang, targetLang } = parsed.data

  // Don't translate if source and target are the same
  if (sourceLang === targetLang) {
    return NextResponse.json({ original: text, translated: text, sourceLang, targetLang })
  }

  try {
    const result = await translate(text, sourceLang, targetLang)
    return NextResponse.json(result)
  } catch (err) {
    console.error("Translation error:", err)
    return NextResponse.json({ error: "Translation service unavailable" }, { status: 503 })
  }
}
