"use client"

import { useState } from "react"
import { Link2, FileText, Loader2, ArrowRight } from "lucide-react"
import { useReadingStore } from "@/store/reading"
import { detectLanguageHint } from "@/lib/text-processor"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { LANGUAGES } from "@/types"
import { useToast } from "@/components/ui/use-toast"

interface ImportPanelProps {
  onImportComplete?: () => void
}

export function ImportPanel({ onImportComplete }: ImportPanelProps) {
  const [url, setUrl] = useState("")
  const [text, setText] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const { setContent, sourceLang, targetLang, setLanguages } = useReadingStore()
  const { toast } = useToast()

  async function handleUrlImport() {
    if (!url.trim()) return
    setIsLoading(true)
    try {
      const res = await fetch("/api/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: url.trim() }),
      })
      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error || "Import failed")
      }
      const data = await res.json()
      const detected = detectLanguageHint(data.content)
      if (detected !== "auto") setLanguages(detected, targetLang)
      setContent(data.content, data.title, url.trim())
      onImportComplete?.()
    } catch (err) {
      toast({
        variant: "destructive",
        title: "Import failed",
        description: (err as Error).message,
      })
    } finally {
      setIsLoading(false)
    }
  }

  function handleTextSubmit() {
    if (!text.trim()) return
    const detected = detectLanguageHint(text)
    if (detected !== "auto") setLanguages(detected, targetLang)
    setContent(text.trim())
    onImportComplete?.()
  }

  return (
    <div className="space-y-6 p-4">
      {/* Language selectors */}
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground">Reading language</Label>
          <Select value={sourceLang} onValueChange={(v) => setLanguages(v, targetLang)}>
            <SelectTrigger className="h-8 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="auto">Auto-detect</SelectItem>
              {LANGUAGES.map((l) => (
                <SelectItem key={l.code} value={l.code}>
                  {l.flag} {l.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground">Translate to</Label>
          <Select value={targetLang} onValueChange={(v) => setLanguages(sourceLang, v)}>
            <SelectTrigger className="h-8 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {LANGUAGES.map((l) => (
                <SelectItem key={l.code} value={l.code}>
                  {l.flag} {l.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Import tabs */}
      <Tabs defaultValue="url">
        <TabsList className="w-full">
          <TabsTrigger value="url" className="flex-1 gap-1.5 text-xs">
            <Link2 className="h-3.5 w-3.5" />
            Import URL
          </TabsTrigger>
          <TabsTrigger value="text" className="flex-1 gap-1.5 text-xs">
            <FileText className="h-3.5 w-3.5" />
            Paste text
          </TabsTrigger>
        </TabsList>

        <TabsContent value="url" className="space-y-3 mt-4">
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">Article URL</Label>
            <Input
              type="url"
              placeholder="https://en.wikipedia.org/wiki/..."
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleUrlImport()}
              className="text-sm"
            />
          </div>
          <Button
            className="w-full gap-2"
            onClick={handleUrlImport}
            disabled={isLoading || !url.trim()}
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <ArrowRight className="h-4 w-4" />
            )}
            {isLoading ? "Importing…" : "Import article"}
          </Button>
          <p className="text-[11px] text-muted-foreground">
            Works best with articles, Wikipedia pages, and blog posts.
          </p>
        </TabsContent>

        <TabsContent value="text" className="space-y-3 mt-4">
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">Your text</Label>
            <Textarea
              placeholder="Paste any text here to start reading and translating…"
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="min-h-[180px] text-sm resize-none"
            />
          </div>
          <Button
            className="w-full gap-2"
            onClick={handleTextSubmit}
            disabled={!text.trim()}
          >
            <ArrowRight className="h-4 w-4" />
            Start reading
          </Button>
        </TabsContent>
      </Tabs>
    </div>
  )
}
