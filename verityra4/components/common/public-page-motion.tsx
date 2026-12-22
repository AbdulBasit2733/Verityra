"use client"

import { useEffect, useRef, type ReactNode } from "react"

export function PublicPageMotion({ children }: { children: ReactNode }) {
  const contentRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = contentRef.current
    const html = document.documentElement

    if (!root) return

    html.classList.add("public-motion-enabled")

    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !("IntersectionObserver" in window)
    ) {
      return () => html.classList.remove("public-motion-enabled")
    }

    const sections = root.querySelectorAll<HTMLElement>(
      "main section[data-reveal]"
    )
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("public-scroll-revealed")
            observer.unobserve(entry.target)
          }
        })
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    )

    sections.forEach((section) => {
      section.classList.add("public-scroll-reveal")
      observer.observe(section)
    })

    return () => {
      observer.disconnect()
      html.classList.remove("public-motion-enabled")
    }
  }, [])

  return (
    <div ref={contentRef} className="public-page-content">
      {children}
    </div>
  )
}
