"use client"

import { Pause, Play } from "lucide-react"
import Link from "next/link"
import { useEffect, useRef, useState } from "react"
import { Art } from "./art"

const cycleMs = 5500
const exitMs = 180

const messages = [
  {
    title: "Big dreams.",
    accent: "Better preparation.",
    text: "Pair classroom coaching with mock tests and practice papers for each subject.",
  },
  {
    title: "Mock tests.",
    accent: "Real exam timing.",
    text: "Try a timed paper and see which questions take the longest to solve.",
  },
  {
    title: "Your marks.",
    accent: "Your next steps.",
    text: "See where you lost marks and choose what to practise next.",
  },
]

export function HeroSection() {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const [motion, setMotion] = useState<boolean | null>(null)
  const [visible, setVisible] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const hero = useRef<HTMLElement>(null)
  const message = messages[index]

  useEffect(() => {
    const preference = window.matchMedia(
      "(prefers-reduced-motion: no-preference)"
    )
    const sync = () => setMotion(preference.matches)
    sync()
    preference.addEventListener("change", sync)
    let onScreen = false
    const syncVisibility = () => setVisible(onScreen && !document.hidden)
    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting
      syncVisibility()
    })
    observer.observe(hero.current!)
    document.addEventListener("visibilitychange", syncVisibility)
    return () => {
      document.removeEventListener("visibilitychange", syncVisibility)
      preference.removeEventListener("change", sync)
      observer.disconnect()
    }
  }, [])

  useEffect(() => {
    if (!visible || !motion || paused) return
    const exit = window.setTimeout(() => setLeaving(true), cycleMs - exitMs)
    const next = window.setTimeout(() => {
      setLeaving(false)
      setIndex((current) => (current + 1) % messages.length)
    }, cycleMs)
    return () => {
      window.clearTimeout(exit)
      window.clearTimeout(next)
      setLeaving(false)
    }
  }, [index, motion, paused, visible])

  return (
    <section className="learn-hero" ref={hero} aria-label="Exam preparation">
      <div className="learn-copy" data-leaving={leaving || undefined}>
        <p className="hero-audience">
          Classes 8 to 12 <span>NEET</span> JEE
        </p>
        <h1 key={message.title}>
          {message.title}{" "}
          <span>
            {message.accent}
            <svg
              aria-hidden="true"
              viewBox="0 0 566 28"
              className="stroke-gold"
            >
              <path
                fill="currentColor"
                d="M2 24C33 6 452 -11 555 15Q579 26 547 21L463 15Q510 16 535 17C368 1 139 15 13 27Q-1 28 2 24"
              />
            </svg>
          </span>
        </h1>
        <div className="intro">
          {messages.map(({ text }, i) => (
            <p key={text} aria-hidden={i !== index}>
              {text}
            </p>
          ))}
        </div>
        <div className="hero-actions">
          <Link href="/tests?pricing=FREE" className="action">
            Start Practising
          </Link>
          <Link href="/tests" className="action quiet">
            Explore Test Series
          </Link>
        </div>
        <div
          className="hero-controls"
          role="group"
          aria-label="Preparation highlights"
          aria-hidden={motion === null}
        >
          {messages.map(({ title, accent }, i) => (
            <button
              type="button"
              key={title}
              disabled={motion === null}
              aria-label={title + " " + accent}
              aria-pressed={index === i}
              onClick={() => {
                setIndex(i)
                setPaused(true)
              }}
            />
          ))}
          {motion && (
            <button
              type="button"
              aria-label={paused ? "Play highlights" : "Pause highlights"}
              onClick={() => setPaused(!paused)}
            >
              {paused ? (
                <Play size={16} aria-hidden="true" />
              ) : (
                <Pause size={16} aria-hidden="true" />
              )}
            </button>
          )}
        </div>
      </div>
      <Art priority name="students" className="lg-students w-full" />
    </section>
  )
}
