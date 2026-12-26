"use client"
import Link from "next/link"
import { Button } from "@/components/ui/button"
export function LibraryError({ retry }: { retry: () => void }) {
  return (
    <main className="wrap min-h-[60vh] space-y-6 py-16">
      <h1>We couldn’t load this page</h1>
      <p role="alert">Please try again in a moment.</p>
      <div className="flex flex-wrap items-center gap-4">
        <Button className="min-h-11" onClick={retry}>
          Try again
        </Button>
        <Link href="/" className="font-semibold text-primary">
          Return home
        </Link>
      </div>
    </main>
  )
}
