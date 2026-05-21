import { NextRequest, NextResponse } from "next/server"
import { getDefinition } from "@/lib/translation-service"

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const word = searchParams.get("word")?.trim()
  const lang = searchParams.get("lang") ?? "en"

  if (!word || word.length < 2) {
    return NextResponse.json(null)
  }

  try {
    const definition = await getDefinition(word, lang)
    return NextResponse.json(definition)
  } catch (err) {
    console.error("Definition error:", err)
    return NextResponse.json(null)
  }
}
