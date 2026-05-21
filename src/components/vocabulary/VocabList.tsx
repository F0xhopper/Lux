"use client"

import { useState } from "react"
import { AnimatePresence } from "framer-motion"
import { Search, Download, BookOpen, SortAsc, SortDesc } from "lucide-react"
import { useVocabulary } from "@/hooks/useVocabulary"
import { VocabCard } from "./VocabCard"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { exportToCSV, exportToAnki } from "@/lib/utils"

type SortKey = "createdAt" | "word" | "masteryLevel"
type SortDir = "asc" | "desc"

export function VocabList() {
  const { items, isLoading, deleteWord, updateMastery } = useVocabulary()
  const [search, setSearch] = useState("")
  const [sortKey, setSortKey] = useState<SortKey>("createdAt")
  const [sortDir, setSortDir] = useState<SortDir>("desc")

  const filtered = items
    .filter(
      (i) =>
        i.word.toLowerCase().includes(search.toLowerCase()) ||
        i.translation.toLowerCase().includes(search.toLowerCase())
    )
    .sort((a, b) => {
      const dir = sortDir === "asc" ? 1 : -1
      if (sortKey === "createdAt") return new Date(a.createdAt) > new Date(b.createdAt) ? dir : -dir
      if (sortKey === "masteryLevel") return (a.masteryLevel - b.masteryLevel) * dir
      return a.word.localeCompare(b.word) * dir
    })

  function handleExportCSV() {
    exportToCSV(
      filtered.map((i) => ({
        word: i.word,
        translation: i.translation,
        definition: i.definition ?? "",
        pronunciation: i.pronunciation ?? "",
        partOfSpeech: i.partOfSpeech ?? "",
        context: i.context ?? "",
        sourceLang: i.sourceLang,
        targetLang: i.targetLang,
        masteryLevel: i.masteryLevel,
        createdAt: i.createdAt,
      })),
      "lux-vocabulary"
    )
  }

  function handleExportAnki() {
    exportToAnki(filtered, "lux-vocabulary-anki")
  }

  function toggleSort(key: SortKey) {
    if (sortKey === key) setSortDir((d) => (d === "asc" ? "desc" : "asc"))
    else { setSortKey(key); setSortDir("asc") }
  }

  if (isLoading) {
    return (
      <div className="space-y-3 p-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-24 rounded-xl skeleton" />
        ))}
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full">
      {/* Toolbar */}
      <div className="p-4 space-y-3 border-b">
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search vocabulary…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-8 h-8 text-sm"
          />
        </div>

        <div className="flex items-center justify-between">
          <div className="flex gap-1">
            {(["word", "createdAt", "masteryLevel"] as SortKey[]).map((key) => (
              <Button
                key={key}
                variant="ghost"
                size="sm"
                className="h-7 text-xs gap-1 px-2"
                onClick={() => toggleSort(key)}
              >
                {key === "word" ? "A-Z" : key === "createdAt" ? "Date" : "Level"}
                {sortKey === key &&
                  (sortDir === "asc" ? (
                    <SortAsc className="h-3 w-3" />
                  ) : (
                    <SortDesc className="h-3 w-3" />
                  ))}
              </Button>
            ))}
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="h-7 gap-1.5 text-xs px-2">
                <Download className="h-3.5 w-3.5" />
                Export
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Export vocabulary</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleExportCSV}>CSV spreadsheet</DropdownMenuItem>
              <DropdownMenuItem onClick={handleExportAnki}>Anki flashcards (.txt)</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-40 text-center">
            <BookOpen className="h-8 w-8 text-muted-foreground/40 mb-3" />
            <p className="text-sm text-muted-foreground">
              {search ? "No matching words" : "No vocabulary yet"}
            </p>
            {!search && (
              <p className="text-xs text-muted-foreground/70 mt-1">
                Hover over words while reading to save them
              </p>
            )}
          </div>
        ) : (
          <AnimatePresence initial={false}>
            {filtered.map((item) => (
              <VocabCard
                key={item.id}
                item={item}
                onDelete={deleteWord}
                onUpdateMastery={updateMastery}
              />
            ))}
          </AnimatePresence>
        )}
      </div>

      {/* Footer count */}
      {items.length > 0 && (
        <div className="px-4 py-2 border-t text-xs text-muted-foreground">
          {filtered.length} of {items.length} words
        </div>
      )}
    </div>
  )
}
