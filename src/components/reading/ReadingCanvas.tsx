"use client"

import { useEffect, useRef, useState } from "react"
import { useReadingStore } from "@/store/reading"
import { InteractiveText } from "./InteractiveText"
import { SpotlightCircle } from "./SpotlightCircle"

export function ReadingCanvas() {
  const { content, title, sourceLang, targetLang } = useReadingStore()
  const canvasRef = useRef<HTMLDivElement>(null)
  const [spotlightOn, setSpotlightOn] = useState(false)
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 })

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

  if (!content) return null

  function handleMouseMove(e: React.MouseEvent) {
    setMousePos({ x: e.clientX, y: e.clientY })
    canvasRef.current?.style.setProperty("--mouse-x", `${e.clientX}px`)
    canvasRef.current?.style.setProperty("--mouse-y", `${e.clientY}px`)
  }

  return (
    <div
      ref={canvasRef}
      className={`reading-canvas relative flex-1 overflow-y-auto${spotlightOn ? " spotlight-mode" : ""}`}
      onMouseMove={handleMouseMove}
    >
      <article className="mx-auto px-6 py-12 max-w-2xl">
        {title && (
          <h1 className="text-2xl font-bold mb-8 leading-snug text-foreground">{title}</h1>
        )}
        <InteractiveText
          content={content}
          sourceLang={sourceLang}
          targetLang={targetLang}
          spotlightOn={spotlightOn}
        />
      </article>

      {spotlightOn && <SpotlightCircle />}
    </div>
  )
}
