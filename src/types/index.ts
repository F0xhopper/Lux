export type ReadingMode = "default" | "focus" | "zen"
export type FontSize = "sm" | "md" | "lg" | "xl"
export type FontFamily = "sans" | "serif" | "mono"

export interface Token {
  id: string
  text: string
  type: "word" | "punctuation" | "whitespace" | "newline"
  isInteractive: boolean
}

export interface Translation {
  original: string
  translated: string
  sourceLang: string
  targetLang: string
  pronunciation?: string
  cached?: boolean
}

export interface Definition {
  word: string
  phonetic?: string
  partOfSpeech?: string
  definition: string
  example?: string
  synonyms?: string[]
}

export interface ParsedContent {
  title?: string
  content: string
  excerpt?: string
  byline?: string
  siteName?: string
}

export interface VocabularyItem {
  id: string
  word: string
  translation: string
  definition?: string | null
  pronunciation?: string | null
  partOfSpeech?: string | null
  context?: string | null
  sourceLang: string
  targetLang: string
  masteryLevel: number
  createdAt: string
  reviewedAt?: string | null
}

export interface ReadingSession {
  id: string
  title?: string | null
  content: string
  sourceUrl?: string | null
  sourceLang: string
  targetLang: string
  createdAt: string
  updatedAt: string
}

export interface TranslationCache {
  [key: string]: Translation
}

export interface UserSettings {
  nativeLang: string
  learningLang: string
  readingMode: ReadingMode
  fontSize: FontSize
  fontFamily: FontFamily
  showPronunciation: boolean
  autoDetectLang: boolean
}

export const LANGUAGES = [
  { code: "en", name: "English", flag: "🇬🇧" },
  { code: "es", name: "Spanish", flag: "🇪🇸" },
  { code: "fr", name: "French", flag: "🇫🇷" },
  { code: "de", name: "German", flag: "🇩🇪" },
  { code: "it", name: "Italian", flag: "🇮🇹" },
  { code: "pt", name: "Portuguese", flag: "🇵🇹" },
  { code: "ru", name: "Russian", flag: "🇷🇺" },
  { code: "zh", name: "Chinese", flag: "🇨🇳" },
  { code: "ja", name: "Japanese", flag: "🇯🇵" },
  { code: "ko", name: "Korean", flag: "🇰🇷" },
  { code: "ar", name: "Arabic", flag: "🇸🇦" },
  { code: "nl", name: "Dutch", flag: "🇳🇱" },
  { code: "pl", name: "Polish", flag: "🇵🇱" },
  { code: "sv", name: "Swedish", flag: "🇸🇪" },
  { code: "tr", name: "Turkish", flag: "🇹🇷" },
  { code: "hi", name: "Hindi", flag: "🇮🇳" },
] as const

export type LanguageCode = (typeof LANGUAGES)[number]["code"]
