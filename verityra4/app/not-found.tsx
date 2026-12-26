import Link from "next/link"

export default function NotFound() {
  return (
    <main
      id="main-content"
      className="wrap grid min-h-[55vh] content-center justify-items-start gap-5 py-16"
    >
      <p className="font-bold text-primary">404</p>
      <h1>Page not found</h1>
      <p className="max-w-prose text-muted-foreground">
        Check the address or choose a practice test to continue studying.
      </p>
      <div className="flex flex-wrap gap-3">
        <Link className="action" href="/tests?pricing=FREE">
          Find free tests
        </Link>
        <Link className="action quiet" href="/">
          Return home
        </Link>
      </div>
    </main>
  )
}
