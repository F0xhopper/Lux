"use client"

import Link from "next/link"
import { useSession, signOut } from "next-auth/react"

export function Navbar() {
  const { data: session } = useSession()

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background">
      <div className="container flex h-11 items-center justify-between">
        <Link href="/read" className="text-sm font-medium tracking-tight">
          lux
        </Link>

        <nav className="flex items-center gap-5 text-sm text-muted-foreground">
          <Link href="/read" className="hover:text-foreground transition-colors">
            read
          </Link>
          {session && (
            <Link href="/vocabulary" className="hover:text-foreground transition-colors">
              vocabulary
            </Link>
          )}
          {session ? (
            <button
              onClick={() => signOut({ callbackUrl: "/read" })}
              className="hover:text-foreground transition-colors"
            >
              sign out
            </button>
          ) : (
            <>
              <Link href="/login" className="hover:text-foreground transition-colors">
                sign in
              </Link>
              <Link href="/signup" className="hover:text-foreground transition-colors">
                sign up
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  )
}
