import { Metadata } from "next"
import { redirect } from "next/navigation"
import { Navbar } from "@/components/layout/Navbar"
import { getAuthSession } from "@/lib/auth"
import { SettingsClient } from "./SettingsClient"

export const metadata: Metadata = { title: "Settings" }

export default async function SettingsPage() {
  const session = await getAuthSession()
  if (!session) redirect("/login")

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1 container max-w-2xl py-8 space-y-8">
        <div>
          <h1 className="text-2xl font-bold">Settings</h1>
          <p className="text-muted-foreground mt-1">Manage your reading preferences.</p>
        </div>
        <SettingsClient user={{ name: session.user.name, email: session.user.email }} />
      </main>
    </div>
  )
}
