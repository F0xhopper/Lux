"use client"

import { useRef, useEffect, useCallback } from "react"

export function useSpotlight() {
  const ref = useRef<HTMLDivElement>(null)

  const handleMouseMove = useCallback((e: MouseEvent) => {
    const el = ref.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    el.style.setProperty("--mouse-x", `${e.clientX - rect.left}px`)
    el.style.setProperty("--mouse-y", `${e.clientY - rect.top}px`)
  }, [])

  useEffect(() => {
    const el = ref.current
    if (!el) return
    el.addEventListener("mousemove", handleMouseMove, { passive: true })
    return () => el.removeEventListener("mousemove", handleMouseMove)
  }, [handleMouseMove])

  return ref
}
