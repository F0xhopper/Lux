import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { scrapeUrl } from "@/lib/content-scraper"

const schema = z.object({
  url: z.string().url(),
})

export async function POST(req: NextRequest) {
  let body: unknown
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 })
  }

  const parsed = schema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid URL" }, { status: 400 })
  }

  try {
    const content = await scrapeUrl(parsed.data.url)
    return NextResponse.json(content)
  } catch (err) {
    const message = err instanceof Error ? err.message : "Import failed"
    return NextResponse.json({ error: message }, { status: 422 })
  }
}
