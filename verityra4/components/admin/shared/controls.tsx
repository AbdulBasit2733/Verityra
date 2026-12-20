"use client"
import { useRef, useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { X, LoaderCircle, CheckCircle2 } from "lucide-react"
export function Modal({
  heading,
  close,
  children,
  wide = false,
}: {
  heading: string
  close: () => void
  children: React.ReactNode
  wide?: boolean
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = ref.current!
    el.showModal()
    return () => el.close()
  }, [])
  return (
    <dialog
      ref={ref}
      className={wide ? "wide" : ""}
      aria-label={heading}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
    >
      <div className="line between">
        <h2>{heading}</h2>
        <button onClick={close} aria-label="Close">
          <X />
        </button>
      </div>
      {children}
    </dialog>
  )
}
type Result = { success: boolean; error?: string; message?: string }
export function useOperation() {
  const router = useRouter(),
    running = useRef(false)
  const [busy, setBusy] = useState(false),
    [error, fail] = useState(""),
    [notice, set] = useState("")
  async function run(task: () => Promise<Result>, after?: () => void) {
    if (running.current) return
    running.current = true
    setBusy(true)
    fail("")
    set("")
    try {
      const result = await task()
      if (!result.success) {
        fail(result.error || "Could not complete this operation.")
        return
      }
      set(result.message || "Changes saved.")
      after?.()
      router.refresh()
    } catch {
      fail("Unable to confirm the change. Refresh before retrying.")
    } finally {
      running.current = false
      setBusy(false)
    }
  }
  return {
    busy,
    run,
    clear: () => {
      fail("")
      set("")
    },
    feedback: error ? (
      <p className="error" role="alert">
        {error}
      </p>
    ) : busy ? (
      <p role="status">
        <LoaderCircle /> Working…
      </p>
    ) : notice ? (
      <p className="success" role="status">
        <CheckCircle2 /> {notice}
      </p>
    ) : null,
  }
}
export function useDirty() {
  const [dirty, set] = useState(false)
  useEffect(() => {
    if (!dirty) return
    function leave(e: BeforeUnloadEvent) {
      e.preventDefault()
      e.returnValue = true
    }
    function click(e: MouseEvent) {
      if (
        e.target instanceof Element &&
        e.target.closest("a[href]") &&
        !confirm("Discard unsaved changes?")
      ) {
        e.preventDefault()
        e.stopPropagation()
      }
    }
    window.addEventListener("beforeunload", leave)
    document.addEventListener("click", click, true)
    return () => {
      window.removeEventListener("beforeunload", leave)
      document.removeEventListener("click", click, true)
    }
  }, [dirty])
  return set
}
