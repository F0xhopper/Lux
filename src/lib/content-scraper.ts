import { ParsedContent } from "@/types"

export async function scrapeUrl(url: string): Promise<ParsedContent> {
  // Validate URL
  const parsed = new URL(url)
  if (!["http:", "https:"].includes(parsed.protocol)) {
    throw new Error("Only HTTP and HTTPS URLs are supported")
  }

  const res = await fetch(url, {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (compatible; Lux/1.0; +https://lux.app/bot)",
      Accept: "text/html,application/xhtml+xml",
    },
    signal: AbortSignal.timeout(10_000),
  })

  if (!res.ok) throw new Error(`Failed to fetch URL: ${res.status} ${res.statusText}`)

  const contentType = res.headers.get("content-type") ?? ""
  if (!contentType.includes("text/html") && !contentType.includes("application/xhtml")) {
    throw new Error("URL does not point to an HTML page")
  }

  const html = await res.text()

  // Dynamic import to avoid SSR issues
  const { JSDOM } = await import("jsdom")
  const { Readability } = await import("@mozilla/readability")

  const dom = new JSDOM(html, { url })
  const reader = new Readability(dom.window.document)
  const article = reader.parse()

  if (!article || !article.textContent) {
    throw new Error("Could not extract article content from this page")
  }

  // Clean up the text content
  const content = article.textContent
    .replace(/\s{3,}/g, "\n\n")
    .replace(/\t/g, " ")
    .trim()

  return {
    title: article.title ?? undefined,
    content,
    excerpt: article.excerpt ?? undefined,
    byline: article.byline ?? undefined,
    siteName: article.siteName ?? undefined,
  }
}
