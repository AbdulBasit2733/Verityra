import Image from "next/image"
import Link from "next/link"
import {
  ArrowLeft,
  Check,
  FileText,
  PenLine,
  ShieldCheck,
  UploadCloud,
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
  const isSignUp = mode === "signup"

  return (
    <div
      className="auth-page-shell grid min-h-dvh w-full text-foreground lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]"
      data-mode={mode}
    >
      <aside className="auth-stage relative hidden min-h-dvh flex-col justify-between overflow-hidden px-8 py-7 text-white sm:px-10 lg:flex xl:px-16 xl:py-10">
        <div className="auth-ledger" aria-hidden="true" />
        <div className="relative z-10 flex items-center justify-between gap-4">
          <BrandMark />
          <Link
            href="/"
            className="inline-flex min-h-11 items-center gap-2 rounded-md px-3 text-sm font-semibold text-white/85 transition-colors hover:bg-white/10 hover:text-white focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none"
          >
            <ArrowLeft aria-hidden="true" className="h-4 w-4" />
            Back to home
          </Link>
        </div>

        <div className="relative z-10 my-auto max-w-xl py-10 xl:py-14">
          <p className="inline-flex items-center gap-2 rounded-sm border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold tracking-wide text-white">
            <span className="size-2 rounded-full bg-white" aria-hidden="true" />
            {isSignUp ? "YOUR NEXT CHAPTER STARTS HERE" : "YOUR STUDY SPACE IS READY"}
          </p>
          <h2 className="mt-6 max-w-xl font-heading text-4xl leading-[1.08] font-bold tracking-[-0.04em] text-balance xl:text-5xl">
            {isSignUp ? "Make every practice count." : "Pick up where progress begins."}
          </h2>
          <p className="mt-5 max-w-lg text-base leading-7 text-white/80 xl:text-lg xl:leading-8">
            Practice with exam-style materials, write under realistic conditions,
            and use clear feedback to make your next answer stronger.
          </p>

          <div className="mt-8 grid max-w-lg grid-cols-3 border-y border-white/20">
            {[
              { icon: FileText, label: "Exam-style", detail: "booklets" },
              { icon: PenLine, label: "Written", detail: "practice" },
              { icon: UploadCloud, label: "Helpful", detail: "feedback" },
            ].map(({ icon: Icon, label, detail }) => (
              <div key={label} className="min-w-0 px-3 py-4 first:pl-0 last:pr-0 sm:px-4">
                <Icon aria-hidden="true" className="h-5 w-5 text-white" />
                <p className="mt-3 text-sm leading-5 font-bold text-white">{label}</p>
                <p className="text-sm leading-5 text-white/70">{detail}</p>
              </div>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3 text-sm font-semibold text-white/85">
            <span className="inline-flex items-center gap-2">
              <Check aria-hidden="true" className="h-4 w-4" />
              Three attempts
            </span>
            <span className="inline-flex items-center gap-2">
              <ShieldCheck aria-hidden="true" className="h-4 w-4" />
              Private workspace
            </span>
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between gap-4 border-t border-white/20 pt-4 text-xs font-medium text-white/70">
          <span>{BRAND_CONFIG.platformLabel}</span>
          <span className="font-mono">3× attempt policy</span>
        </div>
      </aside>

      <main className="flex min-h-dvh min-w-0 items-start justify-center px-4 py-5 sm:px-8 sm:py-8 lg:items-center lg:px-8 lg:py-10 xl:px-14 2xl:px-20">
        <div className="w-full max-w-[34rem]">
          <div className="mb-5 flex items-center justify-between gap-3 lg:hidden">
            <BrandMark compact />
            <Link
              href="/"
              className="inline-flex min-h-11 items-center gap-2 rounded-md px-3 text-sm font-semibold text-slate-700 transition-colors hover:bg-white hover:text-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none dark:text-slate-200 dark:hover:bg-slate-900/50"
            >
              <ArrowLeft aria-hidden="true" className="h-4 w-4" />
              Home
            </Link>
          </div>
          <div className="mb-5 sm:mb-6">
            <p className="ui-eyebrow">Candidate account</p>
            <h1 className="mt-2 font-heading text-3xl font-extrabold tracking-[-0.04em] text-slate-950 text-balance sm:text-4xl dark:text-white">
              {title}
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base dark:text-slate-300">
              {subtitle}
            </p>
          </div>
          <div className="auth-form-surface p-4 sm:p-7 lg:p-8">{children}</div>
          <p className="mt-4 flex items-center justify-center gap-2 text-center text-xs font-medium leading-5 text-slate-600 sm:mt-5 dark:text-slate-400">
            <ShieldCheck aria-hidden="true" className="h-4 w-4 shrink-0 text-primary" />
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
        className={`w-auto object-contain ${compact ? "h-8" : "h-10"}`}
      />
    </Link>
  )
}
