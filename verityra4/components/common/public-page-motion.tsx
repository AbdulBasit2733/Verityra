"use client"

import { useEffect, useRef, type ReactNode } from "react"

export function PublicPageMotion({ children }: { children: ReactNode }) {
  const contentRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = contentRef.current
    if (!root || !("IntersectionObserver" in window)) return
    const targets = root.querySelectorAll("[data-reveal]")
    if (!targets.length) return
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          entry.target.setAttribute("data-played", "")
          observer.unobserve(entry.target)
        }
      },
      { threshold: 0.15 }
    )
    targets.forEach((target) => observer.observe(target))
    return () => observer.disconnect()
  }, [])

  return (
    <div
      id="public-content"
      tabIndex={-1}
      ref={contentRef}
      className="public-page-content"
    >
      {children}
    </div>
  )
}
