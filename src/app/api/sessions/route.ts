import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { prisma } from "@/lib/db"
import { getAuthSession } from "@/lib/auth"

export async function GET() {
  const session = await getAuthSession()
  if (!session) return NextResponse.json([], { status: 200 })

  const sessions = await prisma.readingSession.findMany({
    where: { userId: session.user.id },
    orderBy: { updatedAt: "desc" },
    take: 50,
    select: { id: true, title: true, sourceUrl: true, sourceLang: true, targetLang: true, createdAt: true, updatedAt: true },
  })

  return NextResponse.json(sessions)
}

const createSchema = z.object({
  content: z.string().min(1).max(500_000),
  title: z.string().max(500).optional(),
  sourceUrl: z.string().url().optional(),
  sourceLang: z.string().min(2).max(10),
  targetLang: z.string().min(2).max(10),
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
  if (!parsed.success) return NextResponse.json({ error: "Invalid data" }, { status: 400 })

  const item = await prisma.readingSession.create({
    data: { ...parsed.data, userId: session.user.id },
  })

  return NextResponse.json(item, { status: 201 })
}
