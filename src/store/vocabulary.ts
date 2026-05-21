import { create } from "zustand"
import { VocabularyItem } from "@/types"

interface VocabularyState {
  items: VocabularyItem[]
  savedWords: Set<string>
  isLoading: boolean
  error: string | null

  setItems: (items: VocabularyItem[]) => void
  addItem: (item: VocabularyItem) => void
  removeItem: (id: string) => void
  updateMastery: (id: string, level: number) => void
  setLoading: (loading: boolean) => void
  setError: (error: string | null) => void
}

export const useVocabularyStore = create<VocabularyState>((set) => ({
  items: [],
  savedWords: new Set(),
  isLoading: false,
  error: null,

  setItems: (items) =>
    set({ items, savedWords: new Set(items.map((i) => i.word.toLowerCase())) }),

  addItem: (item) =>
    set((s) => ({
      items: [item, ...s.items],
      savedWords: new Set([...s.savedWords, item.word.toLowerCase()]),
    })),

  removeItem: (id) =>
    set((s) => {
      const removed = s.items.find((i) => i.id === id)
      const next = new Set(s.savedWords)
      if (removed) next.delete(removed.word.toLowerCase())
      return { items: s.items.filter((i) => i.id !== id), savedWords: next }
    }),

  updateMastery: (id, level) =>
    set((s) => ({
      items: s.items.map((i) => (i.id === id ? { ...i, masteryLevel: level } : i)),
    })),

  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
}))
