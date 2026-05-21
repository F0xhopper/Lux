"use client"

import { BookOpen, Focus, Maximize2, PanelRight, Type, ALargeSmall } from "lucide-react"
import { useReadingStore } from "@/store/reading"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"
import type { ReadingMode, FontSize, FontFamily } from "@/types"

export function ReadingToolbar() {
  const {
    readingMode, setReadingMode,
    fontSize, setFontSize,
    fontFamily, setFontFamily,
    showSidebar, toggleSidebar,
  } = useReadingStore()

  const modes: { value: ReadingMode; label: string; icon: React.ReactNode }[] = [
    { value: "default", label: "Default", icon: <BookOpen className="h-3.5 w-3.5" /> },
    { value: "focus", label: "Focus", icon: <Focus className="h-3.5 w-3.5" /> },
    { value: "zen", label: "Zen", icon: <Maximize2 className="h-3.5 w-3.5" /> },
  ]

  return (
    <div className="sticky top-0 z-20 flex items-center justify-between px-4 py-2 border-b bg-background/80 backdrop-blur-md">
      <div className="flex items-center gap-1">
        {modes.map((m) => (
          <Button
            key={m.value}
            variant="ghost"
            size="sm"
            className={cn("h-8 gap-1.5 text-xs", readingMode === m.value && "bg-accent")}
            onClick={() => setReadingMode(m.value)}
          >
            {m.icon}
            {m.label}
          </Button>
        ))}
      </div>

      <div className="flex items-center gap-1">
        {/* Font settings */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm" className="h-8 gap-1.5 text-xs">
              <ALargeSmall className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Font</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-44">
            <DropdownMenuLabel>Size</DropdownMenuLabel>
            <DropdownMenuRadioGroup
              value={fontSize}
              onValueChange={(v) => setFontSize(v as FontSize)}
            >
              {(["sm", "md", "lg", "xl"] as FontSize[]).map((s) => (
                <DropdownMenuRadioItem key={s} value={s} className="capitalize">
                  {s === "sm" ? "Small" : s === "md" ? "Medium" : s === "lg" ? "Large" : "X-Large"}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
            <DropdownMenuSeparator />
            <DropdownMenuLabel>Family</DropdownMenuLabel>
            <DropdownMenuRadioGroup
              value={fontFamily}
              onValueChange={(v) => setFontFamily(v as FontFamily)}
            >
              {(["sans", "serif", "mono"] as FontFamily[]).map((f) => (
                <DropdownMenuRadioItem key={f} value={f} className="capitalize">
                  {f}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Sidebar toggle */}
        <Button
          variant="ghost"
          size="sm"
          className={cn("h-8", showSidebar && "bg-accent")}
          onClick={toggleSidebar}
          title="Toggle sidebar"
        >
          <PanelRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  )
}
