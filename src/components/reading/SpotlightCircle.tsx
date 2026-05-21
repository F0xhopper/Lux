"use client"

import { Loader2 } from "lucide-react"
import { useSpotlightStore } from "@/store/spotlight"

const SIZE = 200

export function SpotlightCircle() {
  const { word, translation, isLoading } = useSpotlightStore()

  return (
    <div
      className="pointer-events-none fixed z-50 rounded-full bg-white shadow-2xl"
      style={{
        width: SIZE,
        height: SIZE,
        bottom: 48,
        left: "50%",
        transform: "translateX(-50%)",
      }}
    >
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 px-5 text-center">
        {!word && !isLoading && (
          <span className="text-xs text-gray-300 tracking-wide">hover a word</span>
        )}
        {isLoading && (
          <Loader2 className="h-4 w-4 animate-spin text-gray-300" />
        )}
        {word && !isLoading && (
          <>
            <span className="text-[10px] uppercase tracking-widest text-gray-400 leading-none">
              {word}
            </span>
            <span className="text-lg font-semibold text-gray-900 leading-tight">
              {translation?.translated ?? "—"}
            </span>
          </>
        )}
      </div>
    </div>
  )
}
