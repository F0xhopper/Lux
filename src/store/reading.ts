import { create } from "zustand"
import { persist } from "zustand/middleware"
import { ReadingMode, FontSize, FontFamily, Token } from "@/types"

interface ReadingState {
  // Content
  sessionId: string | null
  title: string
  content: string
  tokens: Token[]
  sourceUrl: string

  // Language
  sourceLang: string
  targetLang: string

  // UI
  readingMode: ReadingMode
  fontSize: FontSize
  fontFamily: FontFamily
  showSidebar: boolean

  // Spotlight state
  activeWord: string | null
  activeTokenIndex: number | null

  // Actions
  setSession: (session: Partial<ReadingState>) => void
  setContent: (content: string, title?: string, sourceUrl?: string) => void
  setTokens: (tokens: Token[]) => void
  setLanguages: (sourceLang: string, targetLang: string) => void
  setReadingMode: (mode: ReadingMode) => void
  setFontSize: (size: FontSize) => void
  setFontFamily: (family: FontFamily) => void
  toggleSidebar: () => void
  setActiveWord: (word: string | null, index: number | null) => void
  reset: () => void
}

const defaults = {
  sessionId: null,
  title: "",
  content: "",
  tokens: [],
  sourceUrl: "",
  sourceLang: "auto",
  targetLang: "en",
  readingMode: "default" as ReadingMode,
  fontSize: "md" as FontSize,
  fontFamily: "serif" as FontFamily,
  showSidebar: true,
  activeWord: null,
  activeTokenIndex: null,
}

export const useReadingStore = create<ReadingState>()(
  persist(
    (set) => ({
      ...defaults,

      setSession: (session) => set((s) => ({ ...s, ...session })),

      setContent: (content, title = "", sourceUrl = "") =>
        set({ content, title, sourceUrl, tokens: [] }),

      setTokens: (tokens) => set({ tokens }),

      setLanguages: (sourceLang, targetLang) => set({ sourceLang, targetLang }),

      setReadingMode: (readingMode) => set({ readingMode }),

      setFontSize: (fontSize) => set({ fontSize }),

      setFontFamily: (fontFamily) => set({ fontFamily }),

      toggleSidebar: () => set((s) => ({ showSidebar: !s.showSidebar })),

      setActiveWord: (activeWord, activeTokenIndex) =>
        set({ activeWord, activeTokenIndex }),

      reset: () => set(defaults),
    }),
    {
      name: "lux-reading",
      partialize: (s) => ({
        sourceLang: s.sourceLang,
        targetLang: s.targetLang,
        readingMode: s.readingMode,
        fontSize: s.fontSize,
        fontFamily: s.fontFamily,
      }),
    }
  )
)
