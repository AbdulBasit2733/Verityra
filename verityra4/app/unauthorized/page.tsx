import Link from "next/link"
import { buttonVariants } from "@/components/ui/button"
import { ShieldAlert, ArrowLeft, LayoutDashboard } from "lucide-react"
import { AuthPageFrame } from "@/components/layout/auth/auth-page-frame"

export default function UnauthorizedPage() {
  return (
    <AuthPageFrame className="flex min-h-dvh flex-col items-center justify-center px-4 py-10 sm:px-6 lg:px-8">
      <div className="auth-form-surface w-full max-w-md space-y-6 p-8 text-center sm:p-10">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-md border border-amber-200 bg-amber-50 text-amber-600">
          <ShieldAlert className="h-8 w-8" />
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">
            Access Restricted
          </h1>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Your account does not have access to this page.
          </p>
        </div>

        <div className="flex flex-col gap-3 pt-2">
          <Link
            data-slot="button"
            href="/dashboard"
            className={buttonVariants({
              variant: "default",
              className: "auth-primary-action h-11 w-full text-sm",
            })}
          >
            <LayoutDashboard className="mr-2 h-4 w-4" />
            Go to dashboard
          </Link>
          <Link
            data-slot="button"
            href="/"
            className={buttonVariants({
              variant: "outline",
              className:
                "h-11 w-full rounded-md border-border text-sm font-semibold",
            })}
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Home
          </Link>
        </div>
      </div>
    </AuthPageFrame>
  )
}
