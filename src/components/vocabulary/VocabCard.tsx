"use client"

import { Trash2, Star } from "lucide-react"
import { motion } from "framer-motion"
import { VocabularyItem } from "@/types"
import { formatDate, truncate } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface VocabCardProps {
  item: VocabularyItem
  onDelete: (id: string) => void
  onUpdateMastery: (id: string, level: number) => void
}

const masteryColors = [
  "text-muted-foreground",
  "text-yellow-500",
  "text-orange-500",
  "text-green-500",
  "text-primary",
  "text-purple-500",
]

export function VocabCard({ item, onDelete, onUpdateMastery }: VocabCardProps) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="group relative rounded-xl border bg-card p-4 hover:shadow-md transition-shadow"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 space-y-1.5">
          <div className="flex items-baseline gap-2 flex-wrap">
            <span className="font-semibold text-base">{item.word}</span>
            {item.pronunciation && (
              <span className="text-xs text-muted-foreground font-mono">{item.pronunciation}</span>
            )}
            {item.partOfSpeech && (
              <Badge variant="secondary" className="text-[10px] py-0 h-4">
                {item.partOfSpeech}
              </Badge>
            )}
          </div>

          <p className="text-primary text-sm font-medium">{item.translation}</p>

          {item.definition && (
            <p className="text-xs text-muted-foreground leading-relaxed">
              {truncate(item.definition, 120)}
            </p>
          )}

          {item.context && (
            <p className="text-xs italic text-muted-foreground/70 border-l-2 border-border pl-2 leading-relaxed">
              {truncate(item.context, 100)}
            </p>
          )}

          <div className="flex items-center gap-2 pt-1">
            <span className="text-[10px] text-muted-foreground">{formatDate(item.createdAt)}</span>
            <span className="text-[10px] text-muted-foreground">·</span>
            <span className="text-[10px] text-muted-foreground uppercase tracking-wide">
              {item.sourceLang} → {item.targetLang}
            </span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col items-end gap-2 shrink-0">
          {/* Mastery stars */}
          <div className="flex gap-0.5">
            {[1, 2, 3, 4, 5].map((level) => (
              <button
                key={level}
                onClick={() => onUpdateMastery(item.id, level === item.masteryLevel ? level - 1 : level)}
                className={cn(
                  "transition-colors",
                  level <= item.masteryLevel
                    ? masteryColors[item.masteryLevel] ?? "text-primary"
                    : "text-muted-foreground/30 hover:text-muted-foreground"
                )}
                title={`Mastery: ${level}`}
              >
                <Star className="h-3.5 w-3.5 fill-current" />
              </button>
            ))}
          </div>

          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive"
            onClick={() => onDelete(item.id)}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>
    </motion.div>
  )
}
