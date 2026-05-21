import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function debounce<T extends (...args: unknown[]) => unknown>(
  fn: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timer: ReturnType<typeof setTimeout>
  return (...args: Parameters<T>) => {
    clearTimeout(timer)
    timer = setTimeout(() => fn(...args), delay)
  }
}

export function truncate(str: string, length: number): string {
  if (str.length <= length) return str
  return str.slice(0, length).trimEnd() + "…"
}

export function formatDate(date: string | Date): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(date))
}

export function getLanguageName(code: string): string {
  try {
    return new Intl.DisplayNames(["en"], { type: "language" }).of(code) ?? code
  } catch {
    return code
  }
}

export function exportToCSV(
  items: Array<Record<string, string | number | null | undefined>>,
  filename: string
): void {
  if (items.length === 0) return
  const headers = Object.keys(items[0])
  const csvRows = [
    headers.join(","),
    ...items.map((row) =>
      headers
        .map((h) => {
          const val = row[h] ?? ""
          return `"${String(val).replace(/"/g, '""')}"`
        })
        .join(",")
    ),
  ]
  const blob = new Blob([csvRows.join("\n")], { type: "text/csv;charset=utf-8;" })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = `${filename}.csv`
  a.click()
  URL.revokeObjectURL(url)
}

export function exportToAnki(
  items: Array<{ word: string; translation: string; definition?: string | null }>,
  filename: string
): void {
  const rows = items.map(({ word, translation, definition }) => {
    const front = word
    const back = [translation, definition].filter(Boolean).join("<br>")
    return `${front}\t${back}`
  })
  const blob = new Blob([rows.join("\n")], { type: "text/plain;charset=utf-8;" })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = `${filename}.txt`
  a.click()
  URL.revokeObjectURL(url)
}
