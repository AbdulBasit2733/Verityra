"use client"
import { Button } from "@/components/ui/button"
export default function StudentError({ reset }: { reset: () => void }) {
  return (
    <section role="alert" className="rounded-lg border bg-card p-4">
      <h1>Unable to load this page</h1>
      <p className="my-3">Check your connection and try again.</p>
      <Button onClick={reset}>Try again</Button>
    </section>
  )
}
