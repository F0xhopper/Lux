"use client"

import { useReadingStore } from "@/store/reading"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { LANGUAGES, type FontSize, type FontFamily } from "@/types"
import { ThemeToggle } from "@/components/layout/ThemeToggle"

interface SettingsClientProps {
  user: { name?: string | null; email?: string | null }
}

export function SettingsClient({ user }: SettingsClientProps) {
  const { sourceLang, targetLang, fontSize, fontFamily, setLanguages, setFontSize, setFontFamily } =
    useReadingStore()

  return (
    <div className="space-y-6">
      {/* Account */}
      <div className="rounded-xl border bg-card p-6 space-y-4">
        <h2 className="font-semibold">Account</h2>
        <div className="grid gap-3">
          <div className="flex items-center justify-between py-2 border-b">
            <span className="text-sm text-muted-foreground">Name</span>
            <span className="text-sm font-medium">{user.name ?? "—"}</span>
          </div>
          <div className="flex items-center justify-between py-2">
            <span className="text-sm text-muted-foreground">Email</span>
            <span className="text-sm font-medium">{user.email}</span>
          </div>
        </div>
      </div>

      {/* Appearance */}
      <div className="rounded-xl border bg-card p-6 space-y-4">
        <h2 className="font-semibold">Appearance</h2>

        <div className="flex items-center justify-between">
          <div>
            <Label className="text-sm">Theme</Label>
            <p className="text-xs text-muted-foreground mt-0.5">Light or dark mode</p>
          </div>
          <ThemeToggle />
        </div>

        <div className="flex items-center justify-between">
          <div>
            <Label className="text-sm">Font size</Label>
            <p className="text-xs text-muted-foreground mt-0.5">Reading text size</p>
          </div>
          <Select value={fontSize} onValueChange={(v) => setFontSize(v as FontSize)}>
            <SelectTrigger className="w-32 h-8 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="sm">Small</SelectItem>
              <SelectItem value="md">Medium</SelectItem>
              <SelectItem value="lg">Large</SelectItem>
              <SelectItem value="xl">X-Large</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center justify-between">
          <div>
            <Label className="text-sm">Font family</Label>
            <p className="text-xs text-muted-foreground mt-0.5">Reading typeface</p>
          </div>
          <Select value={fontFamily} onValueChange={(v) => setFontFamily(v as FontFamily)}>
            <SelectTrigger className="w-32 h-8 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="sans">Sans-serif</SelectItem>
              <SelectItem value="serif">Serif</SelectItem>
              <SelectItem value="mono">Monospace</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Languages */}
      <div className="rounded-xl border bg-card p-6 space-y-4">
        <h2 className="font-semibold">Language defaults</h2>

        <div className="flex items-center justify-between">
          <div>
            <Label className="text-sm">Reading language</Label>
            <p className="text-xs text-muted-foreground mt-0.5">Language of the texts you read</p>
          </div>
          <Select value={sourceLang} onValueChange={(v) => setLanguages(v, targetLang)}>
            <SelectTrigger className="w-36 h-8 text-xs">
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

        <div className="flex items-center justify-between">
          <div>
            <Label className="text-sm">Translation language</Label>
            <p className="text-xs text-muted-foreground mt-0.5">Your native language</p>
          </div>
          <Select value={targetLang} onValueChange={(v) => setLanguages(sourceLang, v)}>
            <SelectTrigger className="w-36 h-8 text-xs">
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
    </div>
  )
}
