import { create } from "zustand"
import { Translation, Definition } from "@/types"

const cache = new Map<string, { translation: Translation; definition: Definition | null }>()

function cacheKey(word: string, source: string, target: string) {
  return `${source}:${target}:${word.toLowerCase()}`
}

interface SpotlightState {
  word: string | null
  translation: Translation | null
  isLoading: boolean
  activate: (word: string, sourceLang: string, targetLang: string) => void
  prefetchAll: (words: string[], sourceLang: string, targetLang: string) => void
  clear: () => void
  _abort: AbortController | null
}

export const useSpotlightStore = create<SpotlightState>()((set, get) => ({
  word: null,
  translation: null,
  isLoading: false,
  _abort: null,

  activate: async (word, sourceLang, targetLang) => {
    const key = cacheKey(word, sourceLang, targetLang)
    if (cache.has(key)) {
      set({ word, translation: cache.get(key)!.translation, isLoading: false })
      return
    }

    get()._abort?.abort()
    const abort = new AbortController()
    set({ word, translation: null, isLoading: true, _abort: abort })

    try {
      const res = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: word, sourceLang, targetLang }),
        signal: abort.signal,
      })
      const translation: Translation = res.ok ? await res.json() : null
      if (translation) cache.set(key, { translation, definition: null })
      set({ translation, isLoading: false, _abort: null })
    } catch (err) {
      if ((err as Error).name !== "AbortError") set({ isLoading: false, _abort: null })
    }
  },

  prefetchAll: (words, sourceLang, targetLang) => {
    const unique = Array.from(new Set(words.map((w) => w.toLowerCase()).filter((w) => w.length > 2)))
    const CONCURRENCY = 5
    let idx = 0

    async function next() {
      if (idx >= unique.length) return
      const word = unique[idx++]
      const key = cacheKey(word, sourceLang, targetLang)
      if (!cache.has(key)) {
        try {
          const res = await fetch("/api/translate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ text: word, sourceLang, targetLang }),
          })
          if (res.ok) {
            const translation: Translation = await res.json()
            cache.set(key, { translation, definition: null })
          }
        } catch {}
      }
      await next()
    }

    for (let i = 0; i < CONCURRENCY; i++) next()
  },

  clear: () => {
    get()._abort?.abort()
    set({ word: null, translation: null, isLoading: false, _abort: null })
  },
}))
