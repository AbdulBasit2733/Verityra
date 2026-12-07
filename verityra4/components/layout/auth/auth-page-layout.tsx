import Image from "next/image"
import Link from "next/link"
import {
  ArrowLeft,
  ClipboardCheck,
  FileText,
  MessageCircleCheck,
  ShieldCheck,
} from "lucide-react"
import { BRAND_CONFIG } from "@/lib/brand"

interface AuthPageLayoutProps {
  title: string
  subtitle: string
  mode: "signin" | "signup"
  children: React.ReactNode
}

export function AuthPageLayout({
  title,
  subtitle,
  mode,
  children,
}: AuthPageLayoutProps) {
  return (
    <div
      className="auth-page-shell grid min-h-dvh w-full text-foreground lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]"
      data-mode={mode}
    >
      <aside className="auth-stage relative hidden min-h-dvh items-center justify-center overflow-hidden px-8 py-7 lg:flex">
        <div className="auth-stage-content relative z-10 flex w-full max-w-lg flex-col items-center gap-8 text-center">
          <div className="auth-stage-logo rounded-2xl p-3">
            <BrandMark />
          </div>
          <div className="flex max-w-md flex-col gap-3">
            <p className="auth-stage-eyebrow">YOUR NEXT CHAPTER STARTS HERE</p>
            <h2 className="font-heading text-3xl leading-tight font-bold tracking-tight text-balance xl:text-4xl">
              Practice with confidence.
            </h2>
            <p className="text-base leading-7 text-pretty">
              Prepare with exam-style tests, question papers, and clear
              feedback—all in one place.
            </p>
          </div>
          <ul className="auth-stage-features grid w-full grid-cols-3 gap-3 text-left">
            <li className="auth-stage-feature">
              <ClipboardCheck aria-hidden="true" className="h-5 w-5" />
              <span>Timed tests</span>
            </li>
            <li className="auth-stage-feature">
              <FileText aria-hidden="true" className="h-5 w-5" />
              <span>Question papers</span>
            </li>
            <li className="auth-stage-feature">
              <MessageCircleCheck aria-hidden="true" className="h-5 w-5" />
              <span>Clear feedback</span>
            </li>
          </ul>
        </div>
      </aside>

      <main className="flex min-h-dvh min-w-0 items-start justify-center px-4 py-5 sm:px-8 sm:py-8 lg:items-center lg:px-8 lg:py-10 xl:px-14 2xl:px-20">
        <div className="w-full max-w-[34rem]">
          <div className="auth-mobile-nav mb-5 flex items-center justify-between gap-3 lg:hidden">
            <BrandMark compact />
            <Link
              href="/"
              className="inline-flex min-h-11 items-center gap-2 rounded-md px-3 text-sm font-semibold text-slate-700 transition-colors hover:bg-white hover:text-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none dark:text-slate-200 dark:hover:bg-slate-900/50"
            >
              <ArrowLeft aria-hidden="true" className="h-4 w-4" />
              Home
            </Link>
          </div>
          <div className="auth-title-block mb-5 sm:mb-6">
            <p className="ui-eyebrow">Candidate account</p>
            <h1 className="mt-2 font-heading text-3xl font-extrabold tracking-[-0.04em] text-balance text-slate-950 sm:text-4xl dark:text-white">
              {title}
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base dark:text-slate-300">
              {subtitle}
            </p>
          </div>
          <div className="auth-form-surface p-4 sm:p-7 lg:p-8">{children}</div>
          <p className="mt-4 flex items-center justify-center gap-2 text-center text-xs leading-5 font-medium text-slate-600 sm:mt-5 dark:text-slate-400">
            <ShieldCheck
              aria-hidden="true"
              className="h-4 w-4 shrink-0 text-primary"
            />
            {BRAND_CONFIG.securityLabel}
          </p>
        </div>
      </main>
    </div>
  )
}

function BrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <Link
      href="/"
      className="group inline-flex min-h-11 items-center rounded-md focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      aria-label={`${BRAND_CONFIG.name} home`}
    >
      <Image
        src={BRAND_CONFIG.logo}
        alt={BRAND_CONFIG.name}
        width={2172}
        height={724}
        priority
        className={`w-auto object-contain ${compact ? "h-8" : "h-12"}`}
      />
    </Link>
  )
}
