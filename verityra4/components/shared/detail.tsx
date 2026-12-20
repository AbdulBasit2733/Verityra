import Link from "next/link"
import { PublicShell, Crumbs } from "../common/public-shell"
import { Art } from "../ui/art"
import { type Course, type Paper, money, artwork } from "@/lib/public-learning"
import { ArrowRight, Download, CheckCircle2 } from "lucide-react"
export function Detail({
  item,
  page,
  preview,
}: {
  item?: Course | Paper
  page: string
  preview: boolean
}) {
  const path = page === "Test Series" ? "/tests" : "/question-papers"
  if (!item)
    return (
      <PublicShell>
        <section>
          <h2>This item is unavailable.</h2>
          <a className="btn" href={path}>
            Browse {page}
          </a>
        </section>
      </PublicShell>
    )
  const t = "exam" in item ? item : null,
    p = "fileUrl" in item ? item : null
  const url =
    p?.fileUrl && /^(\/[^/\\]|https:\/\/)/.test(p.fileUrl) ? p.fileUrl : ""
  return (
    <PublicShell>
      <section className="details">
        <Crumbs page={page} detail={item.title} />
        <div className="detailGrid">
          <div>
            <div className="eyebrow">
              {t?.exam || p?.category}
              {preview ? " · Sample" : ""}
            </div>
            <h1>{item.title}</h1>
            <p>{t?.about || p?.description}</p>
            <h3>{t ? "What you’ll practise" : "Before you begin"}</h3>
            {(t?.topics.length
              ? t.topics
              : t
                ? [t.subject, "Timed mock practice"]
                : [
                    "Set aside " + p?.durationMinutes + " minutes.",
                    "Keep your answer sheets ready.",
                    "Check each section’s marks before starting.",
                  ]
            ).map((s) => (
              <div className="row topic" key={s}>
                <CheckCircle2 />
                {s}
              </div>
            ))}
            <a className="link" href={path}>
              Browse all {page} <ArrowRight />
            </a>
          </div>
          <article>
            <div className="lav">
              <Art n={t?.art ?? artwork(item.subject)} />
            </div>
            <div className="row spread">
              <h3>{t ? money(t.price) : "Question paper"}</h3>
              <span>{t ? t.count + " tests" : p?.maxMarks + " marks"}</span>
            </div>
            <p>
              {t?.minutes ?? p?.durationMinutes} minutes{" "}
              {t && !preview && t.count > 1 ? "total" : ""}
            </p>
            {p ? (
              url ? (
                <>
                  <a
                    className="btn"
                    href={url + (url.includes("?") ? "&" : "?") + "download=1"}
                    download
                  >
                    Download PDF <Download />
                  </a>
                  <a
                    className="link"
                    href={url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Preview paper
                  </a>
                </>
              ) : (
                <p>PDF unavailable for this example.</p>
              )
            ) : preview ? (
              <Link className="btn" href="/#contact">
                Enquire about tests
              </Link>
            ) : (
              <a
                className="btn"
                href={
                  t?.bundleOnly && t.parent
                    ? "/tests/" + t.parent
                    : "/signin?callbackUrl=" +
                      encodeURIComponent(path + "/" + item.id)
                }
              >
                {t?.bundleOnly ? "View required bundle" : "Sign in to continue"}
              </a>
            )}
          </article>
        </div>
      </section>
    </PublicShell>
  )
}
