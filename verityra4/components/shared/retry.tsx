"use client"
export default function Retry({ reset }: { reset: () => void }) {
  return (
    <main role="alert">
      <h1>This page couldn’t load.</h1>
      <p>Check your connection and try again.</p>
      <button onClick={reset}>Try again</button>
    </main>
  )
}
