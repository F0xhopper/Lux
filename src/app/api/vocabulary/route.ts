import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { prisma } from "@/lib/db"
import { getAuthSession } from "@/lib/auth"

export async function GET() {
  const session = await getAuthSession()
  if (!session) return NextResponse.json([], { status: 200 })

  const items = await prisma.vocabularyItem.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
  })

  return NextResponse.json(items)
}

const createSchema = z.object({
  word: z.string().min(1).max(200),
  translation: z.string().min(1).max(500),
  definition: z.string().max(1000).nullable().optional(),
  pronunciation: z.string().max(200).nullable().optional(),
  partOfSpeech: z.string().max(50).nullable().optional(),
  context: z.string().max(500).nullable().optional(),
  sourceLang: z.string().min(2).max(10),
  targetLang: z.string().min(2).max(10),
  sessionId: z.string().nullable().optional(),
})

export async function POST(req: NextRequest) {
  const session = await getAuthSession()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  let body: unknown
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 })
  }

  const parsed = createSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  }

  const { sessionId, ...data } = parsed.data

  const item = await prisma.vocabularyItem.create({
    data: {
      ...data,
      definition: data.definition ?? null,
      pronunciation: data.pronunciation ?? null,
      partOfSpeech: data.partOfSpeech ?? null,
      context: data.context ?? null,
      userId: session.user.id,
      ...(sessionId ? { sessionId } : {}),
    },
  })

  return NextResponse.json(item, { status: 201 })
}
