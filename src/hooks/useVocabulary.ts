"use client"

import { useCallback, useEffect } from "react"
import { useVocabularyStore } from "@/store/vocabulary"
import { VocabularyItem } from "@/types"

export function useVocabulary() {
  const store = useVocabularyStore()

  const fetchVocabulary = useCallback(async () => {
    store.setLoading(true)
    try {
      const res = await fetch("/api/vocabulary")
      if (!res.ok) throw new Error("Failed to fetch vocabulary")
      const data: VocabularyItem[] = await res.json()
      store.setItems(data)
    } catch (err) {
      store.setError((err as Error).message)
    } finally {
      store.setLoading(false)
    }
  }, [store])

  useEffect(() => {
    fetchVocabulary()
  }, [fetchVocabulary])

  const saveWord = useCallback(
    async (params: {
      word: string
      translation: string
      definition?: string | null
      pronunciation?: string | null
      partOfSpeech?: string | null
      context?: string | null
      sourceLang: string
      targetLang: string
      sessionId?: string | null
    }) => {
      // Optimistic add with temp ID
      const tempId = `temp_${Date.now()}`
      const optimistic: VocabularyItem = {
        id: tempId,
        masteryLevel: 0,
        createdAt: new Date().toISOString(),
        ...params,
        definition: params.definition ?? null,
        pronunciation: params.pronunciation ?? null,
        partOfSpeech: params.partOfSpeech ?? null,
        context: params.context ?? null,
      }
      store.addItem(optimistic)

      try {
        const res = await fetch("/api/vocabulary", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(params),
        })

        if (!res.ok) throw new Error("Failed to save word")
        const saved: VocabularyItem = await res.json()

        // Replace temp item with real one
        store.removeItem(tempId)
        store.addItem(saved)
        return saved
      } catch (err) {
        store.removeItem(tempId)
        throw err
      }
    },
    [store]
  )

  const deleteWord = useCallback(
    async (id: string) => {
      store.removeItem(id)
      await fetch(`/api/vocabulary/${id}`, { method: "DELETE" })
    },
    [store]
  )

  const updateMastery = useCallback(
    async (id: string, level: number) => {
      store.updateMastery(id, level)
      await fetch(`/api/vocabulary/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ masteryLevel: level }),
      })
    },
    [store]
  )

  return {
    items: store.items,
    savedWords: store.savedWords,
    isLoading: store.isLoading,
    error: store.error,
    saveWord,
    deleteWord,
    updateMastery,
    refresh: fetchVocabulary,
  }
}
