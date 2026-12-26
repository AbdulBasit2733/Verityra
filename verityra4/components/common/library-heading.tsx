import { ResultsIllustration } from "@/components/landing/results-illustration"

type Library = "tests" | "papers" | "rankings"

function StudySketch({ papers }: { papers: boolean }) {
  return (
    <svg
      viewBox="0 0 238 144"
      fill="none"
      stroke="var(--foreground)"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path
        fill="var(--tile-sky)"
        stroke="none"
        d="M26 108C5 51 93 9 158 24c62 14 74 90 16 103-51 12-134 12-148-19Z"
      />
      <path
        d="M4 100q37 23 56-10t-14-13q-29 16 29 32"
        stroke="var(--primary)"
        strokeDasharray="2 7"
      />
      <path
        fill="var(--gold)"
        d="m40 25 4 10 11 3-11 4-4 11-4-11-11-4 11-3Zm162 64 3 8 8 3-8 3-3 8-3-8-8-3 8-3Z"
      />
      <path
        d="m180 32 6-15m5 22 15-9m-10 19 16 1"
        stroke="var(--primary)"
        strokeWidth="4"
      />
      <g transform={papers ? "rotate(-11 115 72)" : "rotate(9 115 72)"}>
        <rect
          x="72"
          y="17"
          width="88"
          height="114"
          rx="8"
          fill="var(--primary)"
        />
        {papers && (
          <rect
            x="78"
            y="20"
            width="81"
            height="106"
            rx="4"
            fill="var(--gold)"
            transform="rotate(18 119 73)"
          />
        )}
        <path fill="var(--paper)" d="M81 26h55l15 15v81H81Z" />
        <path d="M136 26v15h15" fill="var(--tile-sky)" />
        {papers ? (
          <path d="M93 43h29m-29 11h45M93 65h45M93 76h28m-28 17h45m-45 11h35" />
        ) : (
          <>
            <rect
              x="98"
              y="12"
              width="36"
              height="19"
              rx="6"
              fill="var(--gold)"
            />
            {[49, 73, 97].map((y) => (
              <g key={y} transform={`translate(93 ${y})`}>
                <rect width="12" height="12" rx="2" fill="var(--tile-sky)" />
                <path
                  d="m3 5 4 4L16-3"
                  stroke="var(--primary)"
                  strokeWidth="3"
                />
                <path d="M22 3h23m-23 6h17" />
              </g>
            ))}
          </>
        )}
      </g>
      <g transform="rotate(32 164 90)">
        <rect x="157" y="46" width="15" height="70" rx="4" fill="var(--gold)" />
        <path
          d="M157 59h15V49q0-5-5-5h-5q-5 0-5 5Z"
          fill="var(--tile-periwinkle)"
        />
        <path d="M157 114h15l-7.5 17Z" fill="var(--paper)" />
        <path d="M164 65v44" stroke="var(--paper)" />
      </g>
    </svg>
  )
}

export function LibraryHeading({
  page,
  children,
}: {
  page: Library
  children: React.ReactNode
}) {
  return (
    <div className="library-heading">
      <div className="wrap">
        <h1>
          {page === "tests" ? (
            <>
              Test series and <span>mock tests</span>
            </>
          ) : page === "papers" ? (
            <>
              Question <span>papers</span>
            </>
          ) : (
            <span>Leaderboard</span>
          )}
        </h1>
        <p>{children}</p>
        <div className="library-sketch" aria-hidden="true">
          {page === "rankings" ? (
            <ResultsIllustration />
          ) : (
            <StudySketch papers={page === "papers"} />
          )}
        </div>
      </div>
    </div>
  )
}
