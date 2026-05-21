"use client"

import { VocabList } from "@/components/vocabulary/VocabList"

export function VocabPageClient() {
  return (
    <div className="rounded-xl border bg-card overflow-hidden min-h-[600px]">
      <VocabList />
    </div>
  )
}
