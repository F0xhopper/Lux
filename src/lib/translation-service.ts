import { Translation, Definition } from "@/types"

// In-memory cache — lives for the server process lifetime
const translationCache = new Map<string, Translation>()
const definitionCache = new Map<string, Definition | null>()

function cacheKey(text: string, source: string, target: string): string {
  return `${source}:${target}:${text.toLowerCase()}`
}

// MyMemory API — free, no key required, 1000 words/day per IP
async function translateMyMemory(
  text: string,
  sourceLang: string,
  targetLang: string
): Promise<string> {
  const langpair =
    sourceLang === "auto" ? `autodetect|${targetLang}` : `${sourceLang}|${targetLang}`
  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${langpair}`

  const res = await fetch(url, { next: { revalidate: 3600 } })
  if (!res.ok) throw new Error("MyMemory API error")

  const data = await res.json()
  if (data.responseStatus !== 200) throw new Error(data.responseDetails || "Translation failed")

  return data.responseData.translatedText as string
}

// Google Translate v2 REST API (requires API key)
async function translateGoogle(
  text: string,
  sourceLang: string,
  targetLang: string
): Promise<{ text: string; detectedLang?: string }> {
  const key = process.env.GOOGLE_TRANSLATE_API_KEY
  if (!key) throw new Error("No Google Translate API key")

  const params = new URLSearchParams({
    q: text,
    target: targetLang,
    key,
    format: "text",
  })
  if (sourceLang !== "auto") params.set("source", sourceLang)

  const res = await fetch(
    `https://translation.googleapis.com/language/translate/v2?${params}`,
    { next: { revalidate: 3600 } }
  )
  if (!res.ok) throw new Error("Google Translate API error")

  const data = await res.json()
  const translation = data.data.translations[0]
  return {
    text: translation.translatedText,
    detectedLang: translation.detectedSourceLanguage,
  }
}

export async function translate(
  text: string,
  sourceLang: string,
  targetLang: string
): Promise<Translation> {
  const key = cacheKey(text, sourceLang, targetLang)
  if (translationCache.has(key)) {
    return { ...translationCache.get(key)!, cached: true }
  }

  let translated: string
  let detectedLang = sourceLang

  if (process.env.GOOGLE_TRANSLATE_API_KEY) {
    try {
      const result = await translateGoogle(text, sourceLang, targetLang)
      translated = result.text
      if (result.detectedLang) detectedLang = result.detectedLang
    } catch {
      translated = await translateMyMemory(text, sourceLang, targetLang)
    }
  } else {
    translated = await translateMyMemory(text, sourceLang, targetLang)
  }

  const result: Translation = {
    original: text,
    translated,
    sourceLang: detectedLang,
    targetLang,
    cached: false,
  }

  translationCache.set(key, result)
  return result
}

// Free Dictionary API — English only, no key required
async function fetchDefinition(word: string): Promise<Definition | null> {
  const clean = word.toLowerCase().trim()
  const res = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(clean)}`, {
    next: { revalidate: 86400 },
  })

  if (!res.ok) return null

  const data = await res.json()
  if (!Array.isArray(data) || data.length === 0) return null

  const entry = data[0]
  const meaning = entry.meanings?.[0]
  const def = meaning?.definitions?.[0]

  if (!def) return null

  return {
    word: entry.word,
    phonetic: entry.phonetic ?? entry.phonetics?.[0]?.text,
    partOfSpeech: meaning?.partOfSpeech,
    definition: def.definition,
    example: def.example,
    synonyms: meaning?.synonyms?.slice(0, 5),
  }
}

export async function getDefinition(
  word: string,
  sourceLang: string
): Promise<Definition | null> {
  // Dictionary API only supports English source words for now
  if (sourceLang !== "en" && sourceLang !== "auto") return null

  const key = word.toLowerCase()
  if (definitionCache.has(key)) return definitionCache.get(key)!

  const result = await fetchDefinition(word)
  definitionCache.set(key, result)
  return result
}
