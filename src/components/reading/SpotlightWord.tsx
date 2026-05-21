"use client"

import { useSpotlightStore } from "@/store/spotlight"

interface Props {
  word: string
  sourceLang: string
  targetLang: string
  spotlightOn: boolean
}

export function SpotlightWord({ word, sourceLang, targetLang, spotlightOn }: Props) {
  const activate = useSpotlightStore((s) => s.activate)
  const activeWord = useSpotlightStore((s) => s.word)
  const active = activeWord === word

  if (!spotlightOn) return <span>{word}</span>

  return (
    <span
      onMouseEnter={() => activate(word, sourceLang, targetLang)}
      className={`spotlight-word cursor-default select-none${active ? " active" : ""}`}
    >
      {word}
    </span>
  )
}
