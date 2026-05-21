"use client"

import { Loader2 } from "lucide-react"
import { Translation, Definition } from "@/types"

interface Props {
  word: string
  translation: Translation | null
  definition: Definition | null
  isLoading: boolean
  error: string | null
}

export function TranslationTooltip({ word, translation, definition, isLoading, error }: Props) {
  return (
    <span className="absolute z-50 bottom-[calc(100%+6px)] left-1/2 -translate-x-1/2 w-56 border bg-popover text-popover-foreground rounded-sm shadow-lg text-sm pointer-events-none">
      {/* arrow */}
      <span className="absolute -bottom-[5px] left-1/2 -translate-x-1/2 w-2.5 h-2.5 rotate-45 border-r border-b bg-popover" />

      <span className="block p-3 space-y-1.5">
        <span className="block font-medium">{word}</span>

        {definition?.phonetic && (
          <span className="block text-xs text-muted-foreground">{definition.phonetic}</span>
        )}

        {isLoading && (
          <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Loader2 className="h-3 w-3 animate-spin" />
            translating…
          </span>
        )}

        {error && <span className="block text-xs text-destructive">{error}</span>}

        {translation && (
          <span className="block font-medium border-t pt-1.5 mt-1.5">
            {translation.translated}
          </span>
        )}

        {definition?.definition && (
          <span className="block text-xs text-muted-foreground leading-snug">
            {definition.partOfSpeech && (
              <span className="italic mr-1">{definition.partOfSpeech}.</span>
            )}
            {definition.definition}
          </span>
        )}
      </span>
    </span>
  )
}
