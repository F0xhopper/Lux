import type { Metadata } from "next"
import { ThemeProvider } from "next-themes"
import "./globals.css"
import { QueryProvider } from "@/components/providers/QueryProvider"

export const metadata: Metadata = {
  title: { default: "lux", template: "%s | lux" },
  description: "Read in any language.",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-background font-sans antialiased">
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem disableTransitionOnChange>
          <QueryProvider>
            {children}
          </QueryProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
