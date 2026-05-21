"use client"

import { useEffect, useRef, useState } from "react"
import { LANGUAGES } from "@/types"

function chunkText(text: string, max: number): string[] {
  if (text.length <= max) return [text]
  const chunks: string[] = []
  let rest = text
  while (rest.length > max) {
    let cut = rest.lastIndexOf(". ", max)
    if (cut === -1) cut = rest.lastIndexOf("? ", max)
    if (cut === -1) cut = rest.lastIndexOf("! ", max)
    if (cut === -1) cut = rest.lastIndexOf("\n", max)
    if (cut === -1) cut = max
    else cut += 1
    chunks.push(rest.slice(0, cut).trim())
    rest = rest.slice(cut).trim()
  }
  if (rest) chunks.push(rest)
  return chunks
}

async function translateFull(text: string, targetLang: string): Promise<string> {
  const chunks = chunkText(text, 1800)
  const parts = await Promise.all(
    chunks.map((chunk) =>
      fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: chunk, sourceLang: "auto", targetLang }),
      })
        .then((r) => r.json())
        .then((d) => (d.translated as string) ?? chunk)
        .catch(() => chunk)
    )
  )
  return parts.join(" ")
}

export default function ReadPage() {
  const [draft, setDraft] = useState("")
  const [content, setContent] = useState("")
  const [targetLang, setTargetLang] = useState("en")
  const [spotlightOn, setSpotlightOn] = useState(false)
  const [translated, setTranslated] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const textRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (
        e.code === "Space" &&
        !(e.target instanceof HTMLInputElement) &&
        !(e.target instanceof HTMLTextAreaElement)
      ) {
        e.preventDefault()
        setSpotlightOn((on) => !on)
      }
    }
    document.addEventListener("keydown", onKeyDown)
    return () => document.removeEventListener("keydown", onKeyDown)
  }, [])

  useEffect(() => {
    if (!spotlightOn || !content || translated) return
    setLoading(true)
    translateFull(content, targetLang)
      .then((t) => { setTranslated(t); setLoading(false) })
      .catch(() => setLoading(false))
  }, [spotlightOn, content, translated, targetLang])

  function handleMouseMove(e: React.MouseEvent) {
    const el = textRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    el.style.setProperty("--mx", `${e.clientX - rect.left}px`)
    el.style.setProperty("--my", `${e.clientY - rect.top}px`)
  }

  if (content) {
    return (
      <main
        className="min-h-screen px-6 py-10 max-w-2xl mx-auto"
        style={{ cursor: spotlightOn ? "none" : "auto" }}
      >
        <button
          onClick={() => { setContent(""); setTranslated(null); setSpotlightOn(false) }}
          className="text-xs text-muted-foreground hover:text-foreground mb-10 block"
          style={{ cursor: "auto" }}
        >
          ← new text
        </button>

        <div
          ref={textRef}
          className="relative"
          onMouseMove={handleMouseMove}
        >
          {/* Original text — dimmed when spotlight is on */}
          <p
            className="reading-content whitespace-pre-wrap select-none transition-opacity duration-500"
            style={{ opacity: spotlightOn ? 0.25 : 1 }}
          >
            {content}
          </p>

          {/* Spotlight overlay: translating indicator */}
          {spotlightOn && loading && (
            <p className="absolute inset-0 reading-content whitespace-pre-wrap text-muted-foreground opacity-40 pointer-events-none">
              {content}
            </p>
          )}

          {/* Spotlight overlay: translated text masked to cursor circle */}
          {spotlightOn && translated && (
            <div className="spotlight-overlay absolute inset-0 pointer-events-none bg-background">
              <p className="reading-content whitespace-pre-wrap">{translated}</p>
            </div>
          )}
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-lg space-y-3">
        <p className="text-xs text-muted-foreground">paste text · press space to toggle spotlight</p>
        <textarea
          className="w-full h-52 resize-none border rounded-sm p-3 text-sm bg-background focus:outline-none focus:ring-1 focus:ring-foreground"
          placeholder="paste text in any language…"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.metaKey || e.ctrlKey) && draft.trim()) {
              setContent(draft.trim())
            }
          }}
        />
        <div className="flex gap-2">
          <select
            value={targetLang}
            onChange={(e) => setTargetLang(e.target.value)}
            className="border rounded-sm px-2 py-1.5 text-sm bg-background flex-1 focus:outline-none focus:ring-1 focus:ring-foreground"
          >
            {LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.name}
              </option>
            ))}
          </select>
          <button
            onClick={() => draft.trim() && setContent(draft.trim())}
            disabled={!draft.trim()}
            className="px-4 py-1.5 text-sm border rounded-sm hover:bg-accent disabled:opacity-30 transition-colors"
          >
            read →
          </button>
        </div>
      </div>
    </main>
  )
}
