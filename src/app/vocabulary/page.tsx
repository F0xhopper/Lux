import { Metadata } from "next"
import { redirect } from "next/navigation"
import { Navbar } from "@/components/layout/Navbar"
import { getAuthSession } from "@/lib/auth"
import { VocabPageClient } from "./VocabPageClient"

export const metadata: Metadata = { title: "Vocabulary" }

export default async function VocabularyPage() {
  const session = await getAuthSession()
  if (!session) redirect("/login")

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1 container max-w-4xl py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold">Your vocabulary</h1>
          <p className="text-muted-foreground mt-1">Words you&apos;ve saved while reading.</p>
        </div>
        <VocabPageClient />
      </main>
    </div>
  )
}
