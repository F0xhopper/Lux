"use client"

import { useState, useCallback, useRef } from "react"
import { Translation, Definition } from "@/types"

// Browser-side translation cache
const cache = new Map<string, { translation: Translation; definition: Definition | null }>()

function cacheKey(word: string, source: string, target: string): string {
  return `${source}:${target}:${word.toLowerCase()}`
}

interface TranslationResult {
  translation: Translation | null
  definition: Definition | null
  isLoading: boolean
  error: string | null
}

export function useTranslation() {
  const [state, setState] = useState<TranslationResult>({
    translation: null,
    definition: null,
    isLoading: false,
    error: null,
  })
  const abortRef = useRef<AbortController | null>(null)

  const translate = useCallback(
    async (word: string, sourceLang: string, targetLang: string) => {
      if (!word.trim()) return

      const key = cacheKey(word, sourceLang, targetLang)
      if (cache.has(key)) {
        const cached = cache.get(key)!
        setState({ ...cached, isLoading: false, error: null })
        return
      }

      // Cancel any in-flight request
      abortRef.current?.abort()
      abortRef.current = new AbortController()

      setState((s) => ({ ...s, isLoading: true, error: null }))

      try {
        const [translateRes, defineRes] = await Promise.allSettled([
          fetch("/api/translate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ text: word, sourceLang, targetLang }),
            signal: abortRef.current.signal,
          }),
          fetch(`/api/define?word=${encodeURIComponent(word)}&lang=${sourceLang}`, {
            signal: abortRef.current.signal,
          }),
        ])

        let translation: Translation | null = null
        let definition: Definition | null = null

        if (translateRes.status === "fulfilled" && translateRes.value.ok) {
          translation = await translateRes.value.json()
        }

        if (defineRes.status === "fulfilled" && defineRes.value.ok) {
          definition = await defineRes.value.json()
        }

        if (translation) cache.set(key, { translation, definition })

        setState({ translation, definition, isLoading: false, error: null })
      } catch (err) {
        if ((err as Error).name === "AbortError") return
        setState((s) => ({
          ...s,
          isLoading: false,
          error: "Translation failed",
        }))
      }
    },
    []
  )

  const clear = useCallback(() => {
    abortRef.current?.abort()
    setState({ translation: null, definition: null, isLoading: false, error: null })
  }, [])

  return { ...state, translate, clear }
}
