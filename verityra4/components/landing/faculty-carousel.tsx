"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import { ArrowLeft, ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"

export function FacultyCarousel({ children }: { children: ReactNode }) {
  const grid = useRef<HTMLDivElement>(null)
  const [motionAllowed, setMotionAllowed] = useState(false)
  const [visible, setVisible] = useState(false)
  const [hovered, setHovered] = useState(false)

  useEffect(() => {
    const track = grid.current!
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)")
    const reset = () => setMotionAllowed(!motion.matches)
    reset()
    motion.addEventListener("change", reset)
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry.intersectionRatio >= 0.15),
      { threshold: 0.15 }
    )
    observer.observe(track)
    return () => {
      motion.removeEventListener("change", reset)
      observer.disconnect()
    }
  }, [])

  function move(direction: number) {
    const track = grid.current!
    const gap = parseFloat(getComputedStyle(track).columnGap)
    const step = track.children[0].getBoundingClientRect().width + gap
    const last = track.scrollWidth - track.clientWidth
    const next = (Math.round(track.scrollLeft / step) + direction) * step
    track.scrollTo({ left: next < 0 ? last : next > last + 1 ? 0 : next })
  }

  useEffect(() => {
    if (!motionAllowed || !visible || hovered) return
    const timer = window.setInterval(() => {
      const track = grid.current
      if (
        !track ||
        document.hidden ||
        track.matches(":active") ||
        track
          .closest(".faculty-carousel")
          ?.querySelector(":focus-visible, [aria-expanded=true]")
      )
        return
      move(1)
    }, 6000)
    return () => window.clearInterval(timer)
  }, [motionAllowed, visible, hovered])

  return (
    <div
      className="faculty-carousel"
      onPointerEnter={(e) => setHovered(e.pointerType === "mouse")}
      onPointerLeave={() => setHovered(false)}
      role="group"
      aria-roledescription="carousel"
      aria-labelledby="faculty-title"
    >
      <div className="faculty-controls">
        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-controls="faculty-track"
          aria-label="Previous faculty"
          onClick={() => move(-1)}
        >
          <ArrowLeft />
        </Button>
        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-controls="faculty-track"
          aria-label="Next faculty"
          onClick={() => move(1)}
        >
          <ArrowRight />
        </Button>
      </div>
      <div id="faculty-track" ref={grid} className="faculty-grid">
        {children}
      </div>
    </div>
  )
}
