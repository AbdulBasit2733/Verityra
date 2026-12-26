import Link from "next/link"
export function ProgressSection() {
  return (
    <section className="learn-band bg-foreground text-white">
      <div className="wrap grid items-center gap-10 lg:grid-cols-[.62fr_1fr]">
        <div>
          <p className="kicker text-[var(--gold)]!">Student dashboard</p>
          <h2 className="feature-heading">Understand your performance.</h2>
          <p className="my-8 text-blue-100">
            See how your marks change over time, compare subjects and decide
            what to practise next.
          </p>
          <Link
            className="action bg-[var(--gold)]! text-foreground! hover:brightness-95"
            href="/tests"
          >
            Explore Test Series →
          </Link>
        </div>
        <div
          data-reveal=""
          className="scoreboard rounded-[28px] border-6 border-[#4b6081] bg-muted p-4 text-foreground md:p-6"
        >
          <div className="section-title mb-5">
            <h3>Class 10 · My performance</h3>
            <span className="rounded-full bg-secondary px-4 py-2 text-sm font-bold text-primary">
              Demo data
            </span>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <div>
                <b>Overall score</b>
                <strong>84/100</strong>
                <b className="text-emerald-800">↗ 6 marks since Test 4</b>
              </div>
              <div className="grid aspect-square w-[30%] place-items-center rounded-full bg-[conic-gradient(var(--primary)_84%,var(--secondary)_0)]">
                <span className="grid size-[80%] place-items-center rounded-full bg-white font-bold">
                  84%
                </span>
              </div>
            </div>
            <div>
              <div>
                <b>Accuracy</b>
                <strong>88%</strong>42 of 48 correct
              </div>
              <div className="w-[47%]">
                <b>Score trend</b>
                <svg
                  viewBox="0 0 148 60"
                  role="img"
                  aria-label="Demo scores rise overall from Test 1 to Test 5, with a small dip before the last test."
                >
                  <path
                    d="M3 48L44 37L84 41L144 10"
                    fill="none"
                    stroke="var(--primary)"
                    strokeWidth="4"
                  />
                  <circle cx="144" cy="10" r="4" fill="var(--primary)" />
                </svg>
                <span className="flex justify-between">
                  Test 1 <span>Test 5</span>
                </span>
              </div>
            </div>
            <section>
              <b>Subject scores</b>
              {["Mathematics", "Science", "English"].map((s, i) => (
                <div key={s} className="mt-4">
                  <div className="mb-2 flex justify-between">
                    {s}
                    <b>{i ? 88 : 76}%</b>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-secondary">
                    <div
                      className="subject-fill h-full bg-primary"
                      style={{ width: i ? "88%" : "76%" }}
                    />
                  </div>
                </div>
              ))}
            </section>
            <section>
              <b>Recent test results</b>
              {[84, 78, 72].map((n, i) => (
                <div
                  className="mt-5 flex justify-between border-t pt-5"
                  key={n}
                >
                  Mock test {5 - i}
                  <b>{n}/100</b>
                </div>
              ))}
            </section>
          </div>
          <div className="mt-4 flex flex-wrap justify-between gap-2 rounded-xl bg-[#fff5cb] p-5">
            <b>Recommended practice</b>Algebra · 10 questions{" "}
            <Link className="learn-link" href="/tests?q=algebra">
              Practise →
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
