import Image from "next/image"
import Link from "next/link"
import { heading, body } from "@/app/fonts"
import { Account, type Mode } from "./account"
import "../../docs/specs/izone/theme.css"
import styles from "./auth.module.css"

export type AuthQuery = Promise<Record<string, string | string[] | undefined>>
export async function AuthScreen({
  mode,
  searchParams,
}: {
  mode: Mode
  searchParams: AuthQuery
}) {
  const q = await searchParams
  const get = (k: string) => (typeof q[k] === "string" ? q[k] : "")
  return (
    <main
      data-izone=""
      className={[heading.variable, body.variable, styles.screen].join(" ")}
    >
      <div className={styles.scene} aria-hidden="true">
        <div className={styles.statement}>
          Your exam.
          <br />
          Your preparation.
          <br />
          <span>
            Your progress.
            <svg viewBox="0 0 295 18" fill="none">
              <path d="M3 15Q116 -4 292 9Q131 4 4 18Z" fill="currentColor" />
            </svg>
          </span>
        </div>
        <Image
          className={styles.art}
          src="/izone/mock-exam.png"
          alt=""
          width={1254}
          height={1254}
          priority
          unoptimized
        />
      </div>
      <div className={styles.content}>
        <Link href="/" className={styles.logo} aria-label="iZONE home">
          <Image
            src="/izone-logo.png"
            alt="iZONE"
            width={180}
            height={60}
            priority
          />
        </Link>
        <Account
          mode={mode}
          token={get("token")}
          email={get("email")}
          callback={get("callbackUrl")}
          google={Boolean(
            process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
          )}
        />
      </div>
    </main>
  )
}
