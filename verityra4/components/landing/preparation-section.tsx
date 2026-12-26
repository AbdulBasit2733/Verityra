import { Art } from "./art"

const steps = [
  "Choose your exam.",
  "Select a test series.",
  "Attempt the mock paper.",
  "Review your performance.",
]

export function PreparationSection() {
  return (
    <section id="how-it-works" className="wrap learn-band text-center">
      <h2>
        From practice to{" "}
        <span className="practice-emphasis">
          progress.
          <svg aria-hidden="true" viewBox="0 0 180 14">
            <path
              fill="currentColor"
              d="M2 10Q78 -5 169 6Q189 10 172 11Q93 4 6 14Q-3 14 2 10"
            />
          </svg>
        </span>
      </h2>
      <ol
        data-reveal=""
        className="steps learn-gap grid grid-cols-2 gap-y-8 lg:grid-cols-4"
      >
        {steps.map((label, i) => (
          <li key={label}>
            <div className="practice-art">
              <Art className="mx-auto" name={`step-${i}`} />
              {i < steps.length - 1 && (
                <svg
                  className="practice-arrow"
                  aria-hidden="true"
                  viewBox="0 0 160 56"
                  fill="none"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path
                    d="M4 42Q78 -16 153 40"
                    strokeWidth="3"
                    strokeDasharray="3 8"
                  />
                  <path
                    className="practice-trace"
                    d="M4 42Q78 -16 153 40"
                    pathLength="100"
                    strokeWidth="4"
                  />
                  <path d="M148 24L155 42L136 44" strokeWidth="3.5" />
                </svg>
              )}
            </div>
            <span aria-hidden="true" className="practice-index">
              0{i + 1}
            </span>
            <h3>{label}</h3>
          </li>
        ))}
      </ol>
    </section>
  )
}
