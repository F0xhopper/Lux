import { Token } from "@/types"

let tokenCounter = 0

function nextId(): string {
  return `t_${++tokenCounter}`
}

export function tokenize(text: string): Token[] {
  const tokens: Token[] = []
  // Split on word boundaries, preserving delimiters
  const parts = text.split(/(\s+|[^\wÀ-ɏЀ-ӿ一-鿿぀-ゟ゠-ヿ]+)/u)

  for (const part of parts) {
    if (!part) continue

    if (/^\s+$/.test(part)) {
      const hasNewline = part.includes("\n")
      tokens.push({
        id: nextId(),
        text: part,
        type: hasNewline ? "newline" : "whitespace",
        isInteractive: false,
      })
    } else if (/^[\wÀ-ɏЀ-ӿ一-鿿぀-ゟ゠-ヿ]+$/u.test(part)) {
      tokens.push({
        id: nextId(),
        text: part,
        type: "word",
        isInteractive: part.length > 1,
      })
    } else {
      tokens.push({
        id: nextId(),
        text: part,
        type: "punctuation",
        isInteractive: false,
      })
    }
  }

  return tokens
}

export function getSentenceContext(tokens: Token[], wordIndex: number): string {
  // Find sentence boundaries around the target word
  let start = wordIndex
  let end = wordIndex

  // Walk backward to sentence start
  while (start > 0) {
    const t = tokens[start - 1]
    if (t.type === "newline") break
    if (t.type === "punctuation" && /[.!?]/.test(t.text)) break
    start--
  }

  // Walk forward to sentence end
  while (end < tokens.length - 1) {
    const t = tokens[end]
    if (t.type === "newline") break
    if (t.type === "punctuation" && /[.!?]/.test(t.text)) {
      end++
      break
    }
    end++
  }

  return tokens
    .slice(start, end)
    .map((t) => t.text)
    .join("")
    .trim()
}

export function detectLanguageHint(text: string): string {
  // Simple heuristic detection based on character ranges
  const sample = text.slice(0, 500)

  const cyrillic = (sample.match(/[Ѐ-ӿ]/g) || []).length
  const cjk = (sample.match(/[一-鿿぀-ゟ゠-ヿ]/g) || []).length
  const arabic = (sample.match(/[؀-ۿ]/g) || []).length
  const korean = (sample.match(/[가-힯]/g) || []).length
  const total = sample.replace(/\s/g, "").length || 1

  if (cjk / total > 0.1) return "zh"
  if (cyrillic / total > 0.1) return "ru"
  if (arabic / total > 0.1) return "ar"
  if (korean / total > 0.1) return "ko"

  // For Latin scripts, return auto so the API detects
  return "auto"
}

export function cleanText(html: string): string {
  // Strip HTML tags, decode entities
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s{3,}/g, "\n\n")
    .trim()
}
