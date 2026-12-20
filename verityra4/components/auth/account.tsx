"use client"
import { useState } from "react"
import Link from "next/link"
import { signIn } from "next-auth/react"
import {
  ArrowRight,
  ArrowLeft,
  Eye,
  EyeOff,
  Mail,
  LockKeyhole,
  UserRound,
  CircleCheck,
  LoaderCircle,
} from "lucide-react"
import {
  registerStudentAction,
  requestPasswordResetAction,
  resetPasswordAction,
  verifyEmailAction,
  resendVerificationEmailAction,
} from "@/actions/auth-actions"
import styles from "./auth.module.css"
const steps = {
  signin: [
    "Welcome back.",
    "Sign in to access your tests and results.",
    "Sign in",
  ],
  signup: [
    "Create your account.",
    "Register as a student to start practising.",
    "Create account",
  ],
  "forgot-password": [
    "Forgot your password?",
    "We’ll email you a link to reset your password.",
    "Send reset link",
  ],
  "reset-password": [
    "Set a new password.",
    "Choose a new password for your iZONE account.",
    "Update password",
  ],
  "verify-email": [
    "Verify your email.",
    "Confirm your address to finish setting up your account.",
    "Verify email",
  ],
} as const
export type Mode = keyof typeof steps
export function Account({
  mode,
  token,
  email,
  callback,
  google,
}: {
  mode: keyof typeof steps
  token: string
  email: string
  callback: string
  google: boolean
}) {
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [message, setMessage] = useState(""),
    [show, toggle] = useState(false)
  const [confirmVisible, reveal] = useState(false)
  const [title, info, label] = steps[mode]
  const login = mode === "signin",
    register = mode === "signup",
    reset = mode === "reset-password",
    verify = mode === "verify-email"
  const target =
    /^\/(student|tests|question-papers|admin|dashboard)(\/|$)/.test(callback) &&
    !callback.includes("\\")
      ? callback
      : "/dashboard"
  const action = verify && !token ? "Resend verification email" : label
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError("")
    setBusy(true)
    const data = new FormData(e.currentTarget)
    const value = (k: string) => String(data.get(k) || "")
    const email = value("email"),
      password = value("password"),
      confirmPassword = value("confirmPassword")
    try {
      if (login) {
        const result = await signIn("credentials", {
          email,
          password,
          redirect: false,
          callbackUrl: target,
        })
        if (result?.ok && !result.error) {
          location.assign(target)
          return
        }
        setError(
          "Sign-in failed. Check your email and password or reset your password."
        )
        return
      }
      if ((reset || register) && password !== confirmPassword) {
        setError("The passwords don’t match.")
        return
      }
      const result = register
        ? await registerStudentAction({
            name: value("name"),
            email,
            password,
            confirmPassword,
          })
        : reset
          ? await resetPasswordAction({ token, password, confirmPassword })
          : verify
            ? token
              ? await verifyEmailAction({ token, email })
              : await resendVerificationEmailAction(email)
            : await requestPasswordResetAction(email)
      if (result.success)
        setMessage(
          result.message ||
            (reset
              ? "Password updated."
              : verify && token
                ? "Email verified."
                : "Check your inbox for the next step.")
        )
      else setError(result.error || "Please check your details and try again.")
    } catch {
      setError("Unable to connect. Please try again.")
    } finally {
      setBusy(false)
    }
  }
  const needsLink = reset && !token
  const resend = verify && !token
  const passwordField = (confirm: boolean) => {
    const visible = confirm ? confirmVisible : show
    const field = confirm ? "confirmPassword" : "password"
    const text = confirm
      ? "Confirm password"
      : reset
        ? "New password"
        : "Password"
    return (
      <div>
        <div className={styles.labelLine}>
          <label htmlFor={field}>{text}</label>
          {login && <Link href="/forgot-password">Forgot password?</Link>}
        </div>
        <div className={styles.input}>
          <LockKeyhole />
          <input
            id={field}
            name={field}
            placeholder={
              confirm
                ? "Repeat your password"
                : login
                  ? "Enter your password"
                  : "Create a password"
            }
            type={visible ? "text" : "password"}
            autoComplete={login ? "current-password" : "new-password"}
            required
            aria-describedby={!login && !confirm ? "requirements" : undefined}
          />
          <button
            type="button"
            aria-label={(visible ? "Hide " : "Show ") + text.toLowerCase()}
            onClick={() => (confirm ? reveal(!visible) : toggle(!visible))}
          >
            {visible ? <EyeOff /> : <Eye />}
          </button>
        </div>
        {!login && !confirm && (
          <small id="requirements">
            Use 8+ characters with an uppercase letter, a number and a symbol.
          </small>
        )}
      </div>
    )
  }
  return (
    <form className={styles.form} onSubmit={submit} aria-busy={busy}>
      <div>
        <h1>
          {message
            ? reset
              ? "Password updated"
              : verify && token
                ? "Email verified"
                : "Check your inbox"
            : needsLink
              ? "Request a reset link"
              : resend
                ? "Verify your email."
                : title}
        </h1>
        {message ? (
          <p role="status">
            <CircleCheck /> {message}
          </p>
        ) : (
          <p>
            {needsLink
              ? "Open the link from your reset email, or request a new one."
              : resend
                ? "Enter your email to receive a new verification link."
                : info}
          </p>
        )}
      </div>
      {!message &&
        (needsLink ? (
          <Link className={styles.primary} href="/forgot-password">
            Request a new link <ArrowRight />
          </Link>
        ) : (
          <>
            {register && (
              <div>
                <label htmlFor="name">Full name</label>
                <div className={styles.input}>
                  <UserRound />
                  <input
                    id="name"
                    name="name"
                    placeholder="Enter your full name"
                    autoComplete="name"
                    required
                    minLength={2}
                  />
                </div>
              </div>
            )}
            {!reset && (
              <div>
                <label htmlFor="email">Email address</label>
                <div className={styles.input}>
                  <Mail />
                  <input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="you@example.com"
                    autoComplete="email"
                    defaultValue={email}
                    required
                  />
                </div>
              </div>
            )}
            {(login || register || reset) && passwordField(false)}
            {(register || reset) && passwordField(true)}
            {error && <p role="alert">{error}</p>}
            <button type="submit" className={styles.primary} disabled={busy}>
              {busy ? (
                <>
                  Please wait? <LoaderCircle />
                </>
              ) : (
                <>
                  {action} <ArrowRight />
                </>
              )}
            </button>
            {login && google && (
              <>
                <div className={styles.divider}>or</div>
                <button
                  type="button"
                  className={styles.google}
                  onClick={() => signIn("google", { callbackUrl: target })}
                >
                  Continue with Google
                </button>
              </>
            )}
          </>
        ))}
      <div className={styles.switcher}>
        {login ? (
          <>
            New to iZONE? <Link href="/signup">Create account</Link>
          </>
        ) : register && !message ? (
          <>
            Already have an account? <Link href="/signin">Sign in</Link>
          </>
        ) : (
          <Link href="/signin">
            <ArrowLeft /> Back to sign in
          </Link>
        )}
      </div>
      {((register && message) || (verify && token && !message)) && (
        <Link className={styles.extra} href="/verify-email">
          Request a verification email
        </Link>
      )}
    </form>
  )
}
