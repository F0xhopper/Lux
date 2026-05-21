"use client"

import { useMemo } from "react"
import { Token } from "@/types"
import { SpotlightWord } from "./SpotlightWord"
import { tokenize } from "@/lib/text-processor"

interface Props {
  content: string
  sourceLang: string
  targetLang: string
  spotlightOn: boolean
}

export function InteractiveText({ content, sourceLang, targetLang, spotlightOn }: Props) {
  const tokens = useMemo(() => tokenize(content), [content])

  return (
    <div className="reading-content font-serif text-base leading-[1.85]">
      {tokens.map((token) => {
        if (token.type === "newline") return <br key={token.id} />
        if (!token.isInteractive) return <span key={token.id}>{token.text}</span>
        return (
          <SpotlightWord
            key={token.id}
            word={token.text}
            sourceLang={sourceLang}
            targetLang={targetLang}
            spotlightOn={spotlightOn}
          />
        )
      })}
    </div>
  )
}
