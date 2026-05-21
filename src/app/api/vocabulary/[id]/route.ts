import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { prisma } from "@/lib/db"
import { getAuthSession } from "@/lib/auth"

const patchSchema = z.object({
  masteryLevel: z.number().int().min(0).max(5).optional(),
  reviewedAt: z.string().datetime().optional(),
})

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getAuthSession()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const item = await prisma.vocabularyItem.findFirst({
    where: { id: params.id, userId: session.user.id },
  })
  if (!item) return NextResponse.json({ error: "Not found" }, { status: 404 })

  let body: unknown
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 })
  }

  const parsed = patchSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: "Invalid data" }, { status: 400 })

  const updated = await prisma.vocabularyItem.update({
    where: { id: params.id },
    data: {
      ...parsed.data,
      reviewedAt: parsed.data.reviewedAt ? new Date(parsed.data.reviewedAt) : new Date(),
    },
  })

  return NextResponse.json(updated)
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getAuthSession()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const item = await prisma.vocabularyItem.findFirst({
    where: { id: params.id, userId: session.user.id },
  })
  if (!item) return NextResponse.json({ error: "Not found" }, { status: 404 })

  await prisma.vocabularyItem.delete({ where: { id: params.id } })
  return new NextResponse(null, { status: 204 })
}
